// TC-GLB-11 Layout em três resoluções + 200% + 320 px (verificação automática; exige humano)
const { ROUTES, evDir, launch, settle, makeRecorder, path, BASE } = require('./lib.cjs');
const ID = 'UX-GLB-11';
const VPS = [
  { n: '1440x900', w: 1440, h: 900, s: 1, grp: 'A' },
  { n: '768x1024', w: 768, h: 1024, s: 1, grp: 'A' },
  { n: '390x844', w: 390, h: 844, s: 1, grp: 'A' },
  { n: 'zoom200_1440x900', w: 720, h: 450, s: 2, grp: 'B' },
  { n: 'reflow320', w: 320, h: 640, s: 1, grp: 'B' },
];

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  for (const vp of VPS) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.s });
    for (const rt of ROUTES) {
      const page = await ctx.newPage();
      await page.addInitScript((p) => { try { sessionStorage.setItem('portal-demo-perfil', p); } catch {} }, rt.perfil);
      await page.goto(BASE + rt.path);
      await page.waitForFunction(() => window.portalDemo && !document.querySelector('#main-content .state-loading'));
      await settle(page, 300);
      const m = await page.evaluate(() => {
        const W = document.documentElement.clientWidth;
        const sw = document.documentElement.scrollWidth;
        const clipped = [...document.querySelectorAll('#main-content *, header *')].filter((e) => {
          if (e.closest('.table-scroll') || e.closest('svg') || e.closest('[hidden]') || e.closest('.sr-only') || e.classList.contains('sr-only')) return false;
          const r = e.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.right > W + 1 || r.left < -1) && getComputedStyle(e).visibility !== 'hidden' && !e.closest('#sidebar');
        }).map((e) => `${e.tagName}.${e.className}`.slice(0, 60));
        const scrollers = [...document.querySelectorAll('.table-scroll')].filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.getAttribute('aria-label'));
        const prim = [...document.querySelectorAll('#main-content .btn-primary, #main-content h1')].map((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= -1 && r.right <= W + 1; });
        const menuBtn = getComputedStyle(document.querySelector('#menu-toggle')).display !== 'none';
        const sidebarVis = document.querySelector('#sidebar').getBoundingClientRect().right > 0;
        return { W, sw, clipped: [...new Set(clipped)].slice(0, 10), scrollers, primOk: prim.every(Boolean), nPrim: prim.length, menuBtn, sidebarVis };
      });
      const tag = `${vp.grp} ${vp.n} ${rt.path}`;
      rec.ok(`${tag}: sem scroll horizontal da página`, m.sw <= m.W, `scrollWidth=${m.sw} clientWidth=${m.W}`);
      rec.ok(`${tag}: sem corte de conteúdo fora de contêineres de rolagem; título/ações primárias visíveis`, m.clipped.length === 0 && m.primOk, JSON.stringify({ clipped: m.clipped, nPrim: m.nPrim, tabelasComScrollProprio: m.scrollers, menuRecolhivel: m.menuBtn }));
      await page.screenshot({ path: path.join(dir, `${vp.n}_${rt.path.replace(/\//g, '_')}.png`), fullPage: true });
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  const f = rec.save();
  const fails = rec.checks.filter((c) => !c.pass);
  console.log('auto', fails.length ? 'COM FALHA' : 'SEM FALHA AUTOMATICA', fails.length, f);
})().catch((e) => { console.error(e); process.exit(2); });
