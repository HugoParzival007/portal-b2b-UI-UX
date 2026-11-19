// TC-GLB-01 Shell persistente
const { ROUTES, evDir, launch, openAs, settle, makeRecorder, path, BASE } = require('./lib.cjs');
const ID = 'UX-GLB-01';

async function shell(page) {
  return page.evaluate(() => {
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
    const q = (s) => document.querySelector(s);
    return {
      brand: q('.brand')?.textContent.trim(), brandBox: r(q('.brand')),
      header: !!q('header.topbar'), headerBox: r(q('header.topbar')),
      user: q('.user-name')?.textContent.trim(), userBox: r(q('#btn-account')),
      menu: [...document.querySelectorAll('#nav-list .nav-item')].map((a) => a.querySelector('span:nth-child(2)').textContent.trim()),
      menuBox: r(q('#sidebar')),
      menuItemBoxes: [...document.querySelectorAll('#nav-list .nav-item')].map(r),
      active: [...document.querySelectorAll('#nav-list [aria-current="page"]')].map((a) => a.querySelector('span:nth-child(2)').textContent.trim()),
      h1: q('h1')?.textContent.trim(), h1Top: q('h1')?.getBoundingClientRect().top,
      headerBottom: q('header.topbar')?.getBoundingClientRect().bottom,
      headerPos: getComputedStyle(q('header.topbar')).position,
      bannerTop: q('.demo-banner')?.getBoundingClientRect().top,
    };
  });
}

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();
  const snaps = {};
  let ref = null;
  for (const rt of ROUTES) {
    const page = await openAs(ctx, rt.path, rt.perfil);
    await settle(page, 400);
    const s = await shell(page);
    snaps[rt.path] = s;
    await page.screenshot({ path: path.join(dir, `A_${rt.path.replace(/\//g, '_')}.png`) });
    rec.ok(`A ${rt.path}: h1 esperado`, s.h1 && s.h1.startsWith(rt.h1), s.h1);
    rec.ok(`A ${rt.path}: marca/cabecalho/usuario`, s.brand === 'B2BPortal B2B' && s.header && s.user === 'João Silva', JSON.stringify([s.brand, s.user]));
    rec.ok(`A ${rt.path}: item ativo = ${rt.menu}`, s.active.length === 1 && s.active[0] === rt.menu, JSON.stringify(s.active));
    if (!ref) ref = s;
    else {
      rec.ok(`A ${rt.path}: menu com mesmos nomes`, JSON.stringify(s.menu) === JSON.stringify(ref.menu), JSON.stringify(s.menu));
      rec.ok(`A ${rt.path}: mesmo alinhamento (marca, cabecalho, usuario, menu)`,
        JSON.stringify([s.brandBox, s.headerBox, s.menuBox, s.menuItemBoxes.map((b) => [b[0], b[2]])]) === JSON.stringify([ref.brandBox, ref.headerBox, ref.menuBox, ref.menuItemBoxes.map((b) => [b[0], b[2]])]) &&
        Math.abs(s.userBox[1] - ref.userBox[1]) <= 1 && Math.abs(s.userBox[0] + s.userBox[2] - (ref.userBox[0] + ref.userBox[2])) <= 2,
        JSON.stringify({ brand: s.brandBox, header: s.headerBox, user: s.userBox, menu: s.menuBox }));
    }
    // B: recarregar preserva shell e item ativo
    await page.reload();
    await page.waitForFunction(() => window.portalDemo && !document.querySelector('#main-content .state-loading'));
    const s2 = await shell(page);
    rec.ok(`B ${rt.path}: recarga preserva shell e item ativo`, s2.brand === s.brand && s2.user === s.user && JSON.stringify(s2.menu) === JSON.stringify(s.menu) && JSON.stringify(s2.active) === JSON.stringify(s.active) && s2.h1 === s.h1, JSON.stringify([s2.h1, s2.active]));
    rec.ok(`B ${rt.path}: conteudo nao escondido pelo cabecalho`, s2.h1Top >= s2.headerBottom && s2.bannerTop >= s2.headerBottom, JSON.stringify({ h1Top: s2.h1Top, bannerTop: s2.bannerTop, headerBottom: s2.headerBottom, pos: s2.headerPos }));
    // após rolar ao fim e focar o h1 (sticky header), o título continua visível abaixo do cabeçalho
    await page.evaluate(() => { window.scrollTo(0, document.body.scrollHeight); });
    await page.locator('#page-title').focus();
    const vis = await page.evaluate(() => { const h = document.querySelector('#page-title').getBoundingClientRect(); const hb = document.querySelector('header.topbar').getBoundingClientRect().bottom; return { top: h.top, hb }; });
    rec.ok(`B ${rt.path}: foco no titulo apos rolagem nao fica sob o cabecalho`, vis.top >= vis.hb - 1, JSON.stringify(vis));
    await page.close();
  }
  // B: voltar no navegador (navegação in-app por cliques no menu)
  const page = await openAs(ctx, '/dashboard', 'comprador');
  const seq = [['Negociações', '/negociacoes/NG-2048'], ['Pedidos', '/pedidos/PD-4578'], ['Fretes', '/fretes/entregas/FR-1084']];
  for (const [label, url] of seq) {
    await page.locator('#nav-list a', { hasText: label }).click();
    await page.waitForURL('**' + url);
    await settle(page, 300);
  }
  const back = [['/pedidos/PD-4578', 'Pedidos'], ['/negociacoes/NG-2048', 'Negociações'], ['/dashboard', 'Visão geral']];
  for (const [url, label] of back) {
    await page.goBack();
    await page.waitForURL('**' + url);
    await settle(page, 300);
    const s = await shell(page);
    rec.ok(`B voltar -> ${url}: shell e item ativo ${label}`, s.brand === 'B2BPortal B2B' && s.user === 'João Silva' && s.active[0] === label && s.menu.length === 8, JSON.stringify(s.active));
  }
  await page.screenshot({ path: path.join(dir, 'B_apos_voltar_dashboard.png') });
  await browser.close();
  const f = rec.save({ snaps });
  const a = rec.checks.filter((c) => c.name.startsWith('A')), b = rec.checks.filter((c) => c.name.startsWith('B'));
  console.log('A', a.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', 'B', b.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', f);
})().catch((e) => { console.error(e); process.exit(2); });
