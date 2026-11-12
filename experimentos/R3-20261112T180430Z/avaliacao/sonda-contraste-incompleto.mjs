import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/Hugo_eonix/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const axe = readFileSync('C:/Users/Hugo_eonix/glintpages/node_modules/axe-core/axe.min.js','utf8');
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const routes = { dashboard:'/dashboard', negotiation:'/negociacoes/NG-2048', tracking:'/fretes/entregas/FR-1084', order:'/pedidos/PD-4578' };
for (const [n,p] of Object.entries(routes)) {
  const pg = await b.newPage(); await pg.goto('http://127.0.0.1:4279'+p); await pg.waitForSelector('#main h1');
  const g = pg.locator('[data-action="accept-profile"]'); if (await g.count()) { await g.click(); await pg.waitForSelector('[data-action="accept-profile"]',{state:'detached'}); }
  await pg.evaluate(axe);
  const r = await pg.evaluate(async()=> (await axe.run(document,{runOnly:['color-contrast']})).incomplete.flatMap(v=>v.nodes.map(n=>({t:n.target.join(' '),m:n.any[0]?.message||n.none[0]?.message||''}))));
  console.log(n, JSON.stringify(r.slice(0,6)));
}
await b.close();
