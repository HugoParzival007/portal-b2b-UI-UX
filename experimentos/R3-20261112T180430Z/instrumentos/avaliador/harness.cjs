// Generic evaluation support prepared before endpoint. Does not open product by itself.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
let playwright, playwrightResolved;
for (const candidate of [process.env.PLAYWRIGHT_MODULE_PATH, 'playwright', 'C:/Users/Hugo_eonix/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'].filter(Boolean)) {
  try { playwright = require(candidate); playwrightResolved=require.resolve(candidate); break; } catch {}
}
if (!playwright) throw new Error('Instale playwright@1.62.1 ou defina PLAYWRIGHT_MODULE_PATH.');
const { chromium } = playwright;
const ROOT = path.resolve(__dirname, '../..');
const EVID = path.join(ROOT, 'evidencias', 'avaliador');
fs.mkdirSync(EVID, {recursive:true});
const events = path.join(EVID, 'eventos.jsonl');
function log(data) { fs.appendFileSync(events, JSON.stringify({hora:new Date().toISOString(),...data})+'\n'); }
function json(name, data) { fs.writeFileSync(path.join(EVID,name),JSON.stringify(data,null,2)); return `evidencias/avaliador/${name}`; }
function manifest(dir) {
  let out=[];
  function visit(p) { for(const d of fs.readdirSync(p,{withFileTypes:true})) { const f=path.join(p,d.name); if(d.isDirectory())visit(f);else out.push({arquivo:path.relative(dir,f).replaceAll('\\','/'),sha256:crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')}); } }
  visit(dir); return out.sort((a,b)=>a.arquivo.localeCompare(b.arquivo));
}
async function launch(baseURL) {
  if(!process.env.ENDPOINT_LIBERADO && !process.argv.includes('--endpoint-liberado')) throw new Error('Endpoint não liberado expressamente.');
  const endpoint = new URL(baseURL);
  if(!['127.0.0.1','localhost'].includes(endpoint.hostname)) throw new Error('Somente servidor local autorizado.');
  const browserPath = process.env.BROWSER_EXECUTABLE || (fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined);
  const browser = await chromium.launch({...(browserPath?{executablePath:browserPath}:{}),headless:true});
  const context = await browser.newContext({viewport:{width:1440,height:900},locale:'pt-BR',timezoneId:'America/Sao_Paulo',acceptDownloads:false});
  await context.route('**/*', async route => {
    const url=route.request().url();
    if(url.startsWith('data:') || url.startsWith('blob:') || new URL(url).origin === endpoint.origin) return route.continue();
    log({tipo:'rede_externa_bloqueada',url}); return route.abort('blockedbyclient');
  });
  await context.tracing.start({screenshots:true,snapshots:true,sources:false});
  const page=await context.newPage();
  page.on('pageerror',e=>log({tipo:'pageerror',mensagem:e.message}));
  page.on('console',m=>{if(m.type()==='error')log({tipo:'console_error',mensagem:m.text()});});
  page.on('download',d=>log({tipo:'download',arquivo:d.suggestedFilename()}));
  log({tipo:'browser',versao:browser.version(),baseURL,node:process.version,plataforma:process.platform,arquitetura:process.arch,playwrightResolved,browserPath});
  return {browser,context,page};
}
async function capture(page,name) {
  const text=await page.locator('body').innerText();
  await page.screenshot({path:path.join(EVID,name+'.png'),fullPage:true});
  const dom=await page.content(); fs.writeFileSync(path.join(EVID,name+'.html'),dom);
  return json(name+'.json',{url:page.url(),viewport:page.viewportSize(),texto:text,overflow:await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})),foco:await page.evaluate(()=>({tag:document.activeElement?.tagName,text:document.activeElement?.textContent,label:document.activeElement?.getAttribute('aria-label')}))});
}
async function attempt(name,run) {
  try { const result=await run(); log({tipo:'caso',nome:name,resultado:'EXECUTADO',detalhes:result}); return {estado:'EXECUTADO',resultado:result}; }
  catch(e) {log({tipo:'falha_instrumental_ou_assertiva',nome:name,erro:e.message,stack:e.stack}); return {estado:'INVESTIGAR',erro:e.message};}
}
module.exports={ROOT,EVID,log,json,manifest,launch,capture,attempt};
