/** Evidência técnica complementar. Não altera notas ou confirmações manuais. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {routes} from './avaliacao66/cases.mjs';
const require=createRequire(import.meta.url);
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.resolve(process.argv[2]||path.join(root,'evidencias-complementares',new Date().toISOString().replace(/[:.]/g,'-')));
await fs.mkdir(out,{recursive:false});
const result={inicio:new Date().toISOString(),tipo:'COMPLEMENTO_TECNICO_SEM_HOMOLOGACAO',verificacoes:[],matriz:[],limites:['Não executa leitor de tela nem confirma anúncio audível.','Não substitui confirmação manual das rubricas.','Reflow não comprova zoom real de 200%.']};
let browser,server;
async function save(name,data){await fs.writeFile(path.join(out,name),JSON.stringify(data,null,2));}
async function check(id,name,fn){try{const evidence=await fn();result.verificacoes.push({id,nome:name,status:'PASSOU',evidencia:evidence});}catch(e){result.verificacoes.push({id,nome:name,status:'FALHOU',erro:String(e)});}}
try{
 server=spawn(process.env.B2B_PYTHON||'python',['servir.py','--porta','0'],{cwd:root,env:{...process.env,PYTHONUTF8:'1'},stdio:['ignore','pipe','pipe']});
 const base=await new Promise((resolve,reject)=>{let text='';const timer=setTimeout(()=>reject(Error('Servidor não iniciou')),10000);server.stdout.on('data',b=>{text+=b;const m=text.match(/http:\/\/127\.0\.0\.1:\d+/);if(m){clearTimeout(timer);resolve(m[0]);}});server.once('error',e=>{clearTimeout(timer);reject(e);});server.once('exit',n=>{clearTimeout(timer);reject(Error('Servidor encerrou: '+n));});});
 browser=await chromium.launch({headless:true,...(process.env.B2B_CHROMIUM_EXECUTABLE?{executablePath:process.env.B2B_CHROMIUM_EXECUTABLE}:{})});
 result.browser=browser.version();
 const context=await browser.newContext({viewport:{width:1440,height:900},locale:'pt-BR',timezoneId:'America/Sao_Paulo',reducedMotion:'reduce'});
 await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
 await context.tracing.start({screenshots:true,snapshots:true,sources:true});
 const p=await context.newPage();p.setDefaultTimeout(5000);
 async function open(i){await p.goto(base+routes[i][0]);if(routes[i][1]!=='Comprador')await p.getByLabel('Perfil demonstrativo',{exact:true}).selectOption(routes[i][1]);}
 async function tabTo(target){for(let j=0;j<180;j++){await p.keyboard.press('Tab');if(await target.evaluate(el=>el===document.activeElement))return;}throw Error('Não alcançado por Tab');}
 // Regressão objetiva: foco não pode alcançar controles invisíveis do menu fechado.
 await check('UX-GLB-09','menu fechado mobile não recebe foco fora da tela',async()=>{
  await p.setViewportSize({width:390,height:844});await open(0);const steps=[];
  for(let j=0;j<12;j++){await p.keyboard.press('Tab');steps.push(await p.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return {tag:e.tagName,nome:e.textContent.trim().slice(0,90),id:e.id,x:r.x,direita:r.right,menu:!!e.closest('.sidebar')};}));}
  await save('tab-menu-fechado.json',steps);await p.screenshot({path:path.join(out,'menu-fechado.png')});
  assert.equal(steps.some(s=>s.menu&&s.direita<=0),false,'Tab alcançou menu fechado fora da tela');return steps;
 });
 await check('UX-GLB-09','menu aberto contém Tab e Escape devolve foco',async()=>{
  await open(0);await tabTo(p.locator('#menu-button'));await p.keyboard.press('Enter');const steps=[];
  for(let j=0;j<13;j++){steps.push(await p.evaluate(()=>({nome:document.activeElement.textContent.trim(),menu:!!document.activeElement.closest('.sidebar')})));await p.keyboard.press('Tab');}
  await save('tab-menu-aberto.json',steps);await p.screenshot({path:path.join(out,'menu-aberto.png')});
  await p.keyboard.press('Escape');const restored=await p.locator('#menu-button').evaluate(e=>e===document.activeElement);
  assert.ok(steps.every(s=>s.menu),'Tab saiu do menu sob sobreposição');assert.ok(restored);return {steps,retorno:restored};
 });
 await check('UX-GLB-09','Escape prioriza confirmação de formulário sob menu mobile',async()=>{
  await open(2);await p.locator('#dem-produto').fill('Manter ao cancelar navegação');
  await p.locator('#menu-button').press('Enter');await tabTo(p.locator('nav a[data-route="/dashboard"]'));await p.keyboard.press('Enter');
  await p.locator('#confirmation[open]').waitFor();await p.keyboard.press('Escape');
  assert.equal(await p.locator('#confirmation').evaluate(e=>e.open),false,'Escape não cancelou confirmação');
  assert.equal(await p.locator('#dem-produto').inputValue(),'Manter ao cancelar navegação');
  await p.keyboard.press('Escape');return 'Confirmação recebe Escape antes do menu; dados preservados';
 });
 await check('UX-GLB-09','modal, confirmação aninhada e retorno por teclado',async()=>{
  await p.setViewportSize({width:1440,height:900});await open(1);await tabTo(p.getByRole('button',{name:'Novo fornecimento',exact:true}));await p.keyboard.press('Space');await p.locator('#modal[open]').waitFor();
  await p.keyboard.press('Escape');assert.ok(await p.getByRole('button',{name:'Novo fornecimento',exact:true}).evaluate(e=>e===document.activeElement));
  await p.keyboard.press('Enter');await p.locator('#sup-produto').fill('Não perder');await p.keyboard.press('Escape');await p.locator('#confirmation[open]').waitFor();await p.keyboard.press('Escape');
  assert.ok(await p.locator('#modal').evaluate(e=>e.open&&e.contains(document.activeElement)));await p.keyboard.press('Escape');await p.locator('#confirmation-yes').press('Enter');await p.locator('#modal').waitFor({state:'hidden'});return 'Escape seguro, cancelamento preserva formulário, descarte fecha e retorna';
 });
 for(const [width,height]of [[1440,900],[768,1024],[390,844]]){
  await p.setViewportSize({width,height});
  for(let i=0;i<7;i++){
   await open(i);const name='rota-'+i+'-'+width;
   const measure=await p.evaluate(()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth,h1:[...document.querySelectorAll('h1')].map(e=>({texto:e.innerText,tamanho:getComputedStyle(e).fontSize})),tabelas:[...document.querySelectorAll('.tablewrap')].map(e=>({nome:e.getAttribute('aria-label'),largura:e.clientWidth,conteudo:e.scrollWidth,overflow:getComputedStyle(e).overflowX}))}));
   await p.screenshot({path:path.join(out,name+'.png'),fullPage:true});await fs.writeFile(path.join(out,name+'.aria.txt'),await p.locator('body').ariaSnapshot());
   result.matriz.push({rota:routes[i][0],width,height,...measure,sem_overflow:measure.scroll<=width+1,captura:name+'.png'});
  }
 }
 await check('UX-GLB-11','21 combinações sem overflow global e H1 único',async()=>{assert.equal(result.matriz.length,21);assert.ok(result.matriz.every(x=>x.sem_overflow&&x.h1.length===1));return '21 capturas e árvores acessíveis';});
 await check('UX-DASH-01','título e contexto em três resoluções',async()=>{for(const width of [1440,768,390]){const row=result.matriz.find(x=>x.width===width&&x.rota==='/dashboard');assert.equal(row.h1[0].texto,'Visão geral');}return result.matriz.filter(x=>x.rota==='/dashboard');});
 await check('UX-DASH-03','fluxo ilustrativo separado do pedido',async()=>{await open(0);assert.match(await p.locator('.flow').innerText(),/Demanda[\s\S]*Negociação[\s\S]*Pedido e entrega/);assert.match(await p.locator('main').innerText(),/Visão ilustrativa.*independente do status/);await open(4);assert.match(await p.locator('.pagehead').innerText(),/Em andamento[\s\S]*Em transporte/);return 'Textos e status independentes observados; interpretação humana pendente';});
 await check('UX-NEG-03','destaque e limites de CIF/FOB',async()=>{await open(3);assert.match(await p.locator('.tag').innerText(),/Destaque ilustrativo.*Não é recomendação automática/);assert.match(await p.locator('main').innerText(),/Frete FOB desconhecido não integra/);const cards=await p.locator('.proposal').allTextContents();assert.ok(cards.some(x=>x.includes('CIF'))&&cards.some(x=>x.includes('FOB')));return cards;});
 await check('UX-RAS-06','dados demonstrativos e ausência de links externos',async()=>{await open(6);const text=await p.locator('main').innerText();assert.match(text,/Motorista demonstrativo.*Dados fictícios/);assert.match(text,/ABC-1D23.*TransLog demo/);assert.equal(await p.locator('a[href^="tel:"],a[href^="mailto:"],a[href^="https:"]').count(),0);return 'Rótulo fictício visível nas capturas; sem links de contato externo';});
 await check('UX-GLB-08','região de feedback exposta na árvore acessível',async()=>{await open(0);await p.locator('#global-search').press('Enter');const cdp=await context.newCDPSession(p);await cdp.send('Accessibility.enable');const tree=await cdp.send('Accessibility.getFullAXTree');await save('feedback-AX.json',tree);assert.equal(await p.locator('#feedback').getAttribute('aria-live'),'polite');assert.match(await p.locator('#feedback').innerText(),/Busca global demonstrativa/);return 'DOM e árvore AX coletados; anúncio efetivo por leitor de tela NÃO EXECUTADO';});
 await p.setViewportSize({width:1440,height:900});
 for(let i=0;i<7;i++){await open(i);await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const scan=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'rule',values:['color-contrast']}});return {viewport:{width:innerWidth,height:innerHeight},violations:r.violations,incomplete:r.incomplete};});await save('contraste-'+i+'.json',scan);}
 await context.tracing.stop({path:path.join(out,'trace.zip')});
}catch(e){result.erro_infraestrutura=String(e);}
finally{if(browser)await browser.close();if(server){server.kill();await new Promise(resolve=>{if(server.exitCode!==null)resolve();else{server.once('exit',resolve);setTimeout(resolve,5000);}});}result.fim=new Date().toISOString();await save('RESULTADO_COMPLEMENTAR.json',result);}
console.log(JSON.stringify({out,verificacoes:result.verificacoes.map(x=>({id:x.id,nome:x.nome,status:x.status,erro:x.erro})),erro:result.erro_infraestrutura}));
process.exitCode=result.erro_infraestrutura?2:result.verificacoes.some(x=>x.status==='FALHOU')?1:0;
