/** Zoom nativo via chrome.tabs.setZoom; não usa CSS zoom nem emulação de escala. */
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {routes} from './avaliacao66/cases.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.resolve(process.argv[2]);await fs.mkdir(out,{recursive:false});
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'b2b-zoom-'));
const extension=path.join(temp,'extension');await fs.mkdir(extension);
await fs.writeFile(path.join(extension,'manifest.json'),JSON.stringify({manifest_version:3,name:'Verificação local de zoom B2B',version:'1.0',permissions:['tabs'],host_permissions:['http://127.0.0.1/*'],background:{service_worker:'worker.js'}}));
await fs.writeFile(path.join(extension,'worker.js'),'chrome.runtime.onInstalled.addListener(()=>{});');
let server,context;const result={inicio:new Date().toISOString(),metodo:'chrome.tabs.setZoom(2) + chrome.tabs.getZoom, Chromium real, perfil temporário próprio',qa_humano:false,rotas:[]};
try{
 server=spawn(process.env.B2B_PYTHON||'python',['servir.py','--porta','0'],{cwd:root,env:{...process.env,PYTHONUTF8:'1'},stdio:['ignore','pipe','pipe']});
 const base=await new Promise((resolve,reject)=>{let text='';const timer=setTimeout(()=>reject(Error('Servidor não iniciou')),10000);server.stdout.on('data',b=>{text+=b;const m=text.match(/http:\/\/127\.0\.0\.1:\d+/);if(m){clearTimeout(timer);resolve(m[0]);}});server.once('error',e=>{clearTimeout(timer);reject(e);});server.once('exit',n=>{clearTimeout(timer);reject(Error('Servidor encerrou: '+n));});});
 context=await chromium.launchPersistentContext(path.join(temp,'profile'),{headless:true,viewport:null,executablePath:process.env.B2B_CHROMIUM_EXECUTABLE||chromium.executablePath(),args:['--disable-extensions-except='+extension,'--load-extension='+extension,'--window-size=1440,1000'],locale:'pt-BR',timezoneId:'America/Sao_Paulo'});
 result.browser=context.browser()?.version();
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker',{timeout:10000});
 await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
 const p=await context.newPage();await p.goto(base+'/dashboard');
 const before=await p.evaluate(()=>({innerWidth,outerWidth,dpr:devicePixelRatio}));
 const tabId=await worker.evaluate(async prefix=>(await chrome.tabs.query({})).find(t=>t.url.startsWith(prefix)).id,base);
 const zoom=await worker.evaluate(async id=>{await chrome.tabs.setZoom(id,2);return await chrome.tabs.getZoom(id);},tabId);
 assert.equal(zoom,2);
 for(let i=0;i<7;i++){
  await p.goto(base+routes[i][0]);if(routes[i][1]!=='Comprador')await p.getByLabel('Perfil demonstrativo',{exact:true}).selectOption(routes[i][1]);
  const measured=await p.evaluate(()=>({innerWidth,outerWidth,dpr:devicePixelRatio,scroll:document.documentElement.scrollWidth,h1:document.querySelector('h1').innerText,cssZoom:getComputedStyle(document.documentElement).zoom}));
  const actual=await worker.evaluate(id=>chrome.tabs.getZoom(id),tabId);
  const file='zoom-200-rota-'+i+'.png';await p.screenshot({path:path.join(out,file),fullPage:true});
  result.rotas.push({rota:routes[i][0],zoom:actual,antes:before,depois:measured,captura:file});
  assert.equal(actual,2);assert.equal(measured.cssZoom,'1');assert.ok(measured.innerWidth<=before.innerWidth/2+1);assert.ok(measured.scroll<=measured.innerWidth+1);
 }
 result.status='PASSOU';result.limite='Prova técnica de zoom nativo e layout; inspeção humana e ações primárias completas continuam pendentes.';
}catch(e){result.status='NAO_COMPROVADO';result.erro=String(e);}
finally{if(context)await context.close();if(server)server.kill();await fs.rm(temp,{recursive:true,force:true});result.fim=new Date().toISOString();await fs.writeFile(path.join(out,'ZOOM_REAL.json'),JSON.stringify(result,null,2));}
console.log(JSON.stringify(result));process.exitCode=result.status==='PASSOU'?0:2;
