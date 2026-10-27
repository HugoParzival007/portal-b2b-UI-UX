const {ROOT,json,manifest,launch,capture,log}=require('./harness.cjs');
const fs=require('node:fs'); const path=require('node:path');
(async()=>{
  const before=manifest(path.join(ROOT,'produto'));
  const parent=JSON.parse(fs.readFileSync(path.join(ROOT,'execucao/MANIFESTO_PRODUTO_FINAL.json'),'utf8')).arquivos;
  json('produto_antes.json',{arquivos:before,igual_parent:before.every(x=>parent[x.arquivo]===x.sha256)&&before.length===Object.keys(parent).length});
  const {browser,context,page}=await launch('http://127.0.0.1:4178');
  try {await page.goto('http://127.0.0.1:4178/dashboard'); await page.locator('h1').waitFor(); await capture(page,'bootstrap'); console.log(await page.locator('h1').innerText());}
  finally{await context.tracing.stop({path:path.join(ROOT,'evidencias/avaliador/bootstrap_trace.zip')}); await browser.close();}
})().catch(e=>{log({tipo:'bootstrap_falhou',erro:e.stack});console.error(e.stack);process.exitCode=1});
