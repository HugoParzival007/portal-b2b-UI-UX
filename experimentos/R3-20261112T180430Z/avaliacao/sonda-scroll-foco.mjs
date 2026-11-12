import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/Hugo_eonix/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
for (const base of ['http://127.0.0.1:4278','http://127.0.0.1:4279']) {
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(base + '/dashboard'); await pg.waitForSelector('#main h1');
  const y = async l => console.log(base.slice(-4), l, await pg.evaluate(() => ({ y: scrollY, ae: document.activeElement.tagName + '.' + document.activeElement.className, top: document.querySelector('.topbar').getBoundingClientRect().y, h1: document.querySelector('#main h1').getBoundingClientRect().y })));
  await y('dashboard');
  await pg.click('.navlinks a[href="/fornecimentos"]'); await pg.waitForSelector('[data-action="accept-profile"]'); await y('gate');
  await pg.click('[data-action="accept-profile"]'); await pg.waitForTimeout(500); await y('fornecimentos');
  await pg.close();
}
await b.close();
