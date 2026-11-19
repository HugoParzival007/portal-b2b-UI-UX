// Sonda de zoom nativo do Chrome: perfil novo com partition.default_zoom_level = 200%.
// Uso: node zoom_probe.cjs <modo: emul|window> <headless|headful>
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const fs = require('fs'); const os = require('os'); const path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ZL = 3.8017840169239308; // log(2)/log(1.2)
const [mode = 'window', head = 'headful'] = process.argv.slice(2);
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'glb11-zoom-'));
  fs.mkdirSync(path.join(dir, 'Default'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'Default', 'Preferences'), JSON.stringify({ partition: { default_zoom_level: { x: ZL } } }));
  const opts = { executablePath: CHROME, headless: head === 'headless', args: ['--window-size=1280,800', '--window-position=0,0'] };
  if (mode === 'emul') opts.viewport = { width: 1280, height: 800 }; else opts.viewport = null;
  const ctx = await chromium.launchPersistentContext(dir, opts);
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto('http://127.0.0.1:4313/dashboard', { waitUntil: 'load', timeout: 20000 });
  await page.waitForTimeout(800);
  const m = await page.evaluate(() => ({ dpr: devicePixelRatio, innerWidth, innerHeight, outerWidth, outerHeight, vvScale: visualViewport.scale, vvWidth: visualViewport.width, screenW: screen.width }));
  const prefs = JSON.parse(fs.readFileSync(path.join(dir, 'Default', 'Preferences'), 'utf8'));
  console.log(JSON.stringify({ mode, head, m, prefZoom: prefs.partition && prefs.partition.default_zoom_level }));
  await ctx.close();
})().catch((e) => { console.error(e); process.exit(1); });
