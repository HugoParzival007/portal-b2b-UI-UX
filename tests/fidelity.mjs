/** Compara a fonte preservada com dev e dist, sem adotar contratos de outro frontend. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {spawn,spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import pngjs from 'pngjs';
const {PNG}=pngjs;
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'evidencias',new Date().toISOString().replace(/[:.]/g,'-'));
await fs.mkdir(out,{recursive:true});
const result={inicio:new Date().toISOString(),browser:null,comparacoes:[],funcional:[],erros:[],assets:[],persistencia:[],infraestrutura:null};
const children=[];let browser;const hash=b=>createHash('sha256').update(b).digest('hex');
async function server(name){
 const command=process.platform==='win32'
  ?[process.env.ComSpec||'cmd.exe',['/d','/s','/c',`npm.cmd run ${name} -- --host 127.0.0.1 --port 0`]]
  :['npm',['run',name,'--','--host','127.0.0.1','--port','0']];
 const child=spawn(...command,{cwd:root,stdio:['ignore','pipe','pipe'],env:{...process.env,NO_COLOR:'1'}});
 children.push(child);const logs=[];child.stdout.on('data',b=>logs.push(b.toString()));child.stderr.on('data',b=>logs.push(b.toString()));
 const url=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error(name+': servidor não iniciou')),20000);
  child.stdout.on('data',b=>{const m=b.toString().match(/http:\/\/127\.0\.0\.1:\d+/);if(m){clearTimeout(timer);resolve(m[0]);}});
  child.once('error',e=>{clearTimeout(timer);reject(e);});child.once('exit',code=>{clearTimeout(timer);reject(Error(name+': encerrou '+code));});
 });
 return {url,logs,name};
}
const views=['home','produtos','fornecimentos','demandas','negociacoes','pedidos','fretes','rastreamento','empresas'];
const titles=['Visão geral','Produtos','Fornecimentos','Nova demanda','Negociação #NG-2048','Pedido #4578','Solicitações de frete','Entrega #FR-1084','Empresas'];
async function view(p,key){
 if(key==='rastreamento'){await view(p,'fretes');await p.getByRole('button',{name:/Ver rastreamento/}).click();}
 else await p.locator(`#sidenav button[onclick="navigate('${key}')"]`).click();
 assert.equal(await p.locator('h1').innerText(),titles[views.indexOf(key)]);
}
async function snapshot(p){return await p.evaluate(()=>({
 app:document.querySelector('.app').outerHTML,
 modal:document.querySelector('#modalbg').outerHTML,
 toast:document.querySelector('#toast').outerHTML,
 state:JSON.parse(JSON.stringify(state)),
 layout:{width:innerWidth,scroll:document.documentElement.scrollWidth},
 storage:{local:localStorage.length,session:sessionStorage.length}
}));}
async function compare(pages,label,{screenshots=true}={}){
 const states=await Promise.all(pages.map(async x=>({name:x.name,data:await snapshot(x.p)})));
 for(const other of states.slice(1)){
  const original=states[0].data;
  const pass=JSON.stringify(original)===JSON.stringify(other.data);
  result.funcional.push({caso:label,alvo:other.name,igual:pass});
  if(!pass)await fs.writeFile(path.join(out,label+'-'+other.name+'-DOM.json'),JSON.stringify({original,convertido:other.data},null,2));
 }
 if(!screenshots)return;
 const shots=[];
 for(const x of pages){await x.p.mouse.move(0,0);const buf=await x.p.screenshot({fullPage:true,animations:'disabled'});await fs.writeFile(path.join(out,label+'-'+x.name+'.png'),buf);shots.push({name:x.name,png:PNG.sync.read(buf)});}
 const base=shots[0].png;
 for(const x of shots.slice(1)){
  let pixels=0;
  if(x.png.width!==base.width||x.png.height!==base.height)pixels=null;
  else{
   const diff=new PNG({width:base.width,height:base.height});
   for(let i=0;i<base.data.length;i+=4){let different=false;for(let c=0;c<4;c++)if(base.data[i+c]!==x.png.data[i+c])different=true;if(different){pixels++;diff.data[i]=255;diff.data[i+3]=255;}}
   if(pixels)await fs.writeFile(path.join(out,label+'-'+x.name+'-diff.png'),PNG.sync.write(diff));
  }
  result.comparacoes.push({caso:label,alvo:x.name,width:base.width,height:base.height,pixels_diferentes:pixels,igual:pixels===0});
 }
}
try{
 const original=await fs.readFile(path.join(root,'referencias/prototipo-original.html'));
 const origin=JSON.parse(await fs.readFile(path.join(root,'referencias/ORIGEM.json'),'utf8'));
 assert.equal(hash(original),origin.sha256_original);
 const css=original.toString().match(/<style>([\s\S]*?)<\/style>/)[1];
 const js=original.toString().match(/<script>([\s\S]*?)<\/script>/)[1];
 assert.equal(hash(Buffer.from(css)),hash(await fs.readFile(path.join(root,'src/styles.css'))));
 assert.equal(hash(Buffer.from(js)),hash(await fs.readFile(path.join(root,'src/main.js'))));
 const assets=await fs.readdir(path.join(root,'dist/assets'));
 assert.ok((await Promise.all(assets.filter(n=>n.startsWith('main-')&&n.endsWith('.js')).map(n=>fs.readFile(path.join(root,'dist/assets',n))))).some(b=>hash(b)===hash(Buffer.from(js))),'Build deve preservar o script clássico');
 const dev=await server('dev'),preview=await server('preview');
 browser=await chromium.launch({headless:true,...(process.env.B2B_CHROMIUM_EXECUTABLE?{executablePath:process.env.B2B_CHROMIUM_EXECUTABLE}:{})});
 result.browser=browser.version();
 const pages=[];
 for(const [name,url]of [['original',pathToFileURL(path.join(root,'referencias/prototipo-original.html')).href],['dev',dev.url],['preview',preview.url]]){
  const ctx=await browser.newContext({viewport:{width:1440,height:900},locale:'pt-BR',timezoneId:'America/Sao_Paulo',reducedMotion:'reduce'});
  await ctx.route('**/*',route=>{const u=new URL(route.request().url());return ['file:','data:'].includes(u.protocol)||u.hostname==='127.0.0.1'?route.continue():route.abort('blockedbyclient');});
  const p=await ctx.newPage();p.setDefaultTimeout(7000);
  await p.clock.install({time:new Date('2026-10-26T15:00:00Z')});await p.clock.pauseAt(new Date('2026-10-26T15:00:01Z'));
  p.on('pageerror',e=>result.erros.push({alvo:name,tipo:'pageerror',mensagem:String(e)}));
  p.on('console',m=>{if(m.type()==='error'&&!m.location().url?.includes('favicon.ico'))result.erros.push({alvo:name,tipo:'console',mensagem:m.text()});});
  p.on('response',r=>{if(!r.url().includes('favicon.ico'))result.assets.push({alvo:name,url:r.url(),status:r.status()});});
  p.on('requestfailed',r=>result.erros.push({alvo:name,tipo:'requestfailed',url:r.url(),erro:r.failure()?.errorText}));
  await p.goto(url);await p.locator('#content h1').waitFor();assert.equal(await p.evaluate(()=>typeof window.navigate),'function');pages.push({name,p,url});
 }
 for(const [width,height]of [[1440,900],[768,1024],[390,844]]){
  for(const x of pages)await x.p.setViewportSize({width,height});
  for(const key of views){for(const x of pages)await view(x.p,key);await compare(pages,`vista-${key}-${width}`);}
 }
 for(const x of pages)await x.p.setViewportSize({width:1440,height:900});
 async function act(label,fn,options){for(const x of pages)await fn(x.p);await compare(pages,label,options);}
 await act('fornecimento-abrir',async p=>{await view(p,'fornecimentos');await p.getByRole('button',{name:/Novo fornecimento/}).click();});
 await act('fornecimento-invalido',async p=>{await p.locator('#modalfields input[name="produto"]').fill('');await p.getByRole('button',{name:'Publicar fornecimento',exact:true}).click();assert.equal(await p.locator('#modalfields form').evaluate(e=>e.checkValidity()),false);},{screenshots:false});
 await act('fornecimento-publicar',async p=>{await p.locator('#modalfields input[name="produto"]').fill('Oferta de verificação');await p.locator('#modalfields input[name="qtd"]').fill('125');await p.getByRole('button',{name:'Publicar fornecimento',exact:true}).click();assert.equal(await p.locator('#content tbody tr').count(),6);assert.match(await p.locator('#toast').innerText(),/publicado/);});
 await act('fornecimento-editar-aviso',async p=>{await p.getByRole('button',{name:'Editar',exact:true}).first().click();assert.match(await p.locator('#toast').innerText(),/Edição demonstrativa/);},{screenshots:false});
 await act('modal-cancelar-comportamento-herdado',async p=>{const before=await p.evaluate(()=>state.suppliers.length);await p.getByRole('button',{name:/Novo fornecimento/}).click();await p.getByRole('button',{name:'Cancelar',exact:true}).click();assert.equal(await p.locator('#modalbg').evaluate(e=>e.classList.contains('show')),false);assert.equal(await p.evaluate(()=>state.suppliers.length),before+1);},{screenshots:false});
 await act('modal-fundo',async p=>{await p.getByRole('button',{name:/Novo fornecimento/}).click();await p.locator('#modalbg').click({position:{x:5,y:5}});assert.equal(await p.locator('#modalbg').evaluate(e=>e.classList.contains('show')),false);},{screenshots:false});
 await act('demanda-unica-reset-herdado',async p=>{await view(p,'demandas');await p.locator('#content input[name="produto"]').fill('Edição antes da troca');await p.locator('.option').filter({hasText:'Demanda única'}).click();assert.equal(await p.locator('#content input[name="produto"]').inputValue(),'Soja em grão');assert.equal(await p.locator('#content select[name="freq"]').count(),0);});
 await act('demanda-rascunho-comportamento-herdado',async p=>{await p.getByRole('button',{name:'Salvar rascunho',exact:true}).click();assert.match(await p.locator('#toast').innerText(),/Demanda registrada/);assert.equal(await p.locator('h1').innerText(),'Visão geral');},{screenshots:false});
 await act('demanda-invalida',async p=>{await view(p,'demandas');await p.locator('#content input[name="quantidade"]').fill('0');await p.getByRole('button',{name:/Criar demanda/}).click();assert.equal(await p.locator('#content form').evaluate(e=>e.checkValidity()),false);},{screenshots:false});
 await act('demanda-criar',async p=>{const before=await p.evaluate(()=>state.newDemands.length);await p.locator('#content input[name="quantidade"]').fill('50');await p.getByRole('button',{name:/Criar demanda/}).click();assert.equal(await p.evaluate(()=>state.newDemands.length),before+1);assert.equal(await p.locator('h1').innerText(),'Visão geral');});
 await act('negociacao-selecao',async p=>{await view(p,'negociacoes');await p.getByRole('button',{name:'Selecionar',exact:true}).first().click();assert.equal(await p.evaluate(()=>state.sup),'CoopAgro');});
 await act('negociacao-contraproposta',async p=>{await p.getByRole('button',{name:'Enviar contraproposta',exact:true}).click();assert.match(await p.locator('#toast').innerText(),/Contraproposta demonstrativa/);},{screenshots:false});
 await act('negociacao-confirmacao',async p=>{await p.getByRole('button',{name:/Selecionar fornecedor/}).click();assert.equal(await p.locator('h1').innerText(),'Pedido #4578');});
 await act('pedido-download-aviso',async p=>{await p.getByRole('button',{name:'Baixar pedido',exact:true}).click();assert.match(await p.locator('#toast').innerText(),/não implementada/);},{screenshots:false});
 await act('pedido-contato-aviso',async p=>{await p.getByRole('button',{name:'Falar com fornecedor',exact:true}).click();assert.equal(await p.locator('#toast').innerText(),'Contato ilustrativo');},{screenshots:false});
 await act('pedido-rastreamento',async p=>{await p.getByRole('button',{name:/Ver rastreamento/}).click();assert.equal(await p.locator('h1').innerText(),'Entrega #FR-1084');});
 await act('ocorrencia-aviso',async p=>{await p.getByRole('button',{name:'Reportar ocorrência',exact:true}).click();assert.match(await p.locator('#toast').innerText(),/demonstrativa registrada/);},{screenshots:false});
 await act('frete-carga-selecionada',async p=>{await view(p,'fretes');await p.getByRole('button',{name:'Cotar',exact:true}).nth(2).click();assert.equal(await p.evaluate(()=>state.activeFreight),2);assert.match(await p.locator('form .summarybox').innerText(),/Fertilizante NPK/);});
 await act('frete-invalido',async p=>{await p.getByRole('button',{name:/Enviar cotação/}).click();assert.equal(await p.locator('#content form').evaluate(e=>e.checkValidity()),false);},{screenshots:false});
 await act('frete-enviar',async p=>{await p.locator('input[name="valor"]').fill('1500');await p.locator('input[name="prazo"]').fill('5');await p.locator('textarea[name="obs"]').fill('Cotação somente de teste');await p.getByRole('button',{name:/Enviar cotação/}).click();assert.equal(await p.locator('input[name="valor"]').inputValue(),'');assert.match(await p.locator('#toast').innerText(),/Cotação simulada enviada/);});
 await act('produto-cadastro-aviso',async p=>{await view(p,'produtos');await p.getByRole('button',{name:/Novo produto/}).click();assert.match(await p.locator('#toast').innerText(),/demonstração visual/);},{screenshots:false});
 for(const [term,target]of [['produto','Produtos'],['empresa','Empresas'],['fornecimento','Fornecimentos'],['demanda','Nova demanda'],['negociacao','Negociação #NG-2048'],['pedido','Pedido #4578'],['carga','Solicitações de frete']]){
  await act('busca-'+term,async p=>{await p.locator('#globalsearch').fill(term);await p.locator('#globalsearch').press('Enter');assert.equal(await p.locator('h1').innerText(),target);},{screenshots:false});
 }
 await act('busca-sem-resultado',async p=>{await p.locator('#globalsearch').fill('xyz');await p.locator('#globalsearch').press('Enter');assert.match(await p.locator('#toast').innerText(),/Busca demonstrativa/);},{screenshots:false});
 for(const x of pages){await x.p.reload();await x.p.locator('#content h1').waitFor();assert.equal(await x.p.locator('h1').innerText(),'Visão geral');assert.deepEqual(await x.p.evaluate(()=>({offers:state.suppliers.length,demands:state.newDemands.length})),{offers:0,demands:0});result.persistencia.push({alvo:x.name,url:await x.p.url(),recarregar_retorna_home:true,estado_em_memoria_limpo:true});}
 await compare(pages,'reload-raiz');
 result.fonte_sha256=origin.sha256_original;result.css_js_extraidos_iguais=true;result.script_classico_dist_igual=true;
 result.assets_falhos=result.assets.filter(x=>x.status>=400);
 result.aprovado=result.comparacoes.every(x=>x.igual)&&result.funcional.every(x=>x.igual)&&!result.erros.length&&!result.assets_falhos.length;
 for(const s of [dev,preview])await fs.writeFile(path.join(out,s.name+'.log'),s.logs.join(''));
}catch(e){result.infraestrutura=String(e.stack||e);result.aprovado=false;}
finally{
 if(browser)await browser.close();
 for(const child of children){if(child.exitCode===null){if(process.platform==='win32')spawnSync('taskkill',['/PID',String(child.pid),'/T','/F'],{stdio:'ignore'});else child.kill();}}
 result.fim=new Date().toISOString();await fs.writeFile(path.join(out,'RESULTADO.json'),JSON.stringify(result,null,2));
}
console.log(JSON.stringify({out,aprovado:result.aprovado,comparacoes_visuais:result.comparacoes.length,comparacoes_DOM_estado:result.funcional.length,diferencas_visuais:result.comparacoes.filter(x=>!x.igual),diferencas_funcionais:result.funcional.filter(x=>!x.igual),erros:result.erros,infraestrutura:result.infraestrutura}));
process.exitCode=result.aprovado?0:result.infraestrutura?2:1;
