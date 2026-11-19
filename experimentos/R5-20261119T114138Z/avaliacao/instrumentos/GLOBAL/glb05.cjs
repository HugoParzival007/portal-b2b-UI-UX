// TC-GLB-05 Estados de carregamento (atraso mock 800 ms ativado pelo painel do demo)
const { ROUTES, evDir, launch, openAs, settle, makeRecorder, path } = require('./lib.cjs');
const { FLOWS, setMockUI, counters, formVals } = require('./flows.cjs');
const ID = 'UX-GLB-05';

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();
  for (const rt of ROUTES) {
    const page = await openAs(ctx, rt.path, rt.perfil);
    await setMockUI(page, 'latencia', true, true);
    await settle(page, 150);
    const during = await page.$$eval('#main-content .state-loading', (els) => els.map((e) => `${e.getAttribute('role')}:${e.textContent.trim()}`));
    await page.screenshot({ path: path.join(dir, `A_loading_${rt.path.replace(/\//g, '_')}.png`) });
    rec.ok(`A ${rt.path}: loading identificável durante espera`, during.length > 0 && during.every((t) => /^status:.*Carregando/.test(t)), JSON.stringify(during));
    await settle(page, 1200);
    const after = await page.locator('#main-content .state-loading').count();
    const busy = await page.locator('#main-content [aria-busy=true]').count();
    const errs = await page.locator('#main-content .state-error').count();
    rec.ok(`A ${rt.path}: conteúdo exibido ao terminar`, after === 0 && busy === 0 && errs === 0 && (await page.locator('#main-content h2').count()) > 0, `loading=${after} busy=${busy}`);
    await page.close();
  }
  // B1: dupla ativação durante loading do envio não cria segunda operação
  for (const [name, fl] of Object.entries(FLOWS)) {
    const page = await openAs(ctx, fl.route, fl.perfil);
    await setMockUI(page, 'latencia', true, true);
    await page.waitForFunction(() => !document.querySelector('#main-content .state-loading'));
    await settle(page, 1000);
    await fl.open(page);
    await fl.fill(page);
    const c0 = await counters(page);
    const btn = fl.submit(page);
    await btn.click();
    await settle(page, 100);
    const busyTxt = await btn.textContent().catch(() => '');
    await btn.click({ force: true }).catch(() => {});
    await btn.press('Enter').catch(() => {});
    await settle(page, 1500);
    const c1 = await counters(page);
    const toasts = await page.locator('#toasts .toast-success').count();
    rec.ok(`B ${name}: envio durante loading não cria segunda operação`, c1[fl.counter] - c0[fl.counter] === 1 && toasts === 1, `${fl.counter}: ${c0[fl.counter]}->${c1[fl.counter]}, toasts=${toasts}, botão durante espera="${(busyTxt || '').trim()}"`);
    await page.close();
  }
  // B2: carregamento não elimina valores já digitados
  let page = await openAs(ctx, '/fornecimentos', 'fornecedor');
  await setMockUI(page, 'latencia', true, true);
  await settle(page, 100);
  const loadingNow = await page.locator('#for-table .state-loading').count();
  await page.locator('#for-q').fill('milho');
  await settle(page, 1300);
  const v = await page.locator('#for-q').inputValue();
  const rows = await page.$$eval('#for-table tbody th', (t) => t.map((x) => x.textContent.trim()));
  rec.ok('B fornecimentos: valor digitado durante loading mantido e aplicado', loadingNow === 1 && v === 'milho' && rows.length > 0 && rows.every((r) => /milho/i.test(r)), `loading=${loadingNow} valor=${v} linhas=${JSON.stringify(rows)}`);
  await page.close();
  page = await openAs(ctx, '/fretes/solicitacoes', 'transportadora');
  await setMockUI(page, 'latencia', true, false);
  await page.locator('[data-sel="FRT-12"]').click();
  await FLOWS.cotacao.fill(page);
  const before = await formVals(page.locator('#quote-form'));
  await page.locator('#frt-c').fill('soja');
  await page.locator('#frt-filters button[type=submit]').click();
  await settle(page, 150);
  const ld = await page.locator('#frt-table .state-loading').count();
  await settle(page, 1200);
  const afterV = await formVals(page.locator('#quote-form'));
  rec.ok('B fretes: recarga da lista com loading não apaga cotação digitada nem filtro', ld === 1 && JSON.stringify(before) === JSON.stringify(afterV) && (await page.locator('#frt-c').inputValue()) === 'soja', JSON.stringify({ ld, before, afterV }));
  await page.screenshot({ path: path.join(dir, 'B_fretes_valores_mantidos.png') });
  await browser.close();
  const f = rec.save();
  const a = rec.checks.filter((c) => c.name.startsWith('A')), b = rec.checks.filter((c) => c.name.startsWith('B'));
  console.log('A', a.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', 'B', b.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', f);
})().catch((e) => { console.error(e); process.exit(2); });
