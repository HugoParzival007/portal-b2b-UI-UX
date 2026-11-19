// TC-GLB-06 Estados de erro e nova tentativa
const { ROUTES, evDir, launch, openAs, settle, makeRecorder, path } = require('./lib.cjs');
const { FLOWS, setMockUI, counters, formVals } = require('./flows.cjs');
const ID = 'UX-GLB-06';

// Desliga um mock pelo botão "Abrir painel demo" presente na mensagem de erro (top-most).
async function disableViaErrorPanel(page, scope, key) {
  await page.locator(`${scope} [data-open-demo]`).last().click();
  const cb = page.locator(`dialog[open] [data-mock="${key}"]`).last();
  await cb.waitFor();
  if (await cb.isChecked()) await cb.click();
  await page.locator('dialog[open]').last().locator('[data-close]').click();
  await settle(page, 200);
}

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();
  // Falha de leitura nas sete rotas
  for (const rt of ROUTES) {
    const page = await openAs(ctx, rt.path, rt.perfil);
    await setMockUI(page, 'falhaLeitura', true, true);
    await settle(page, 300);
    const errs = await page.$$eval('#main-content .state-error', (els) => els.map((e) => ({ role: e.getAttribute('role'), t: e.textContent.replace(/\s+/g, ' ').trim(), retry: !!e.querySelector('[data-retry]') })));
    const okToasts = await page.locator('#toasts .toast-success').count();
    const succ = await page.locator('#main-content .state-success, #main-content .inline-ok').count();
    await page.screenshot({ path: path.join(dir, `A_leitura_${rt.path.replace(/\//g, '_')}.png`) });
    rec.ok(`A leitura ${rt.path}: erro informa falha e oferece Tentar novamente, sem sucesso`, errs.length > 0 && errs.every((e) => e.role === 'alert' && /Erro/.test(e.t) && /Tentar novamente/.test(e.t) && e.retry) && okToasts === 0 && succ === 0, JSON.stringify(errs.map((e) => e.t.slice(0, 90))));
    // B: sem loop automático
    const html1 = await page.$$eval('#main-content .state-error', (els) => els.map((e) => e.outerHTML).join(''));
    await settle(page, 2500);
    const html2 = await page.$$eval('#main-content .state-error', (els) => els.map((e) => e.outerHTML).join(''));
    rec.ok(`B leitura ${rt.path}: sem nova tentativa automática (2,5 s)`, html1 === html2 && (await page.locator('#main-content .state-error').count()) === errs.length);
    await disableViaErrorPanel(page, '#main-content', 'falhaLeitura');
    const n = await page.locator('#main-content [data-retry]').count();
    for (let i = 0; i < n; i++) await page.locator('#main-content [data-retry]').first().click();
    await settle(page, 400);
    rec.ok(`B leitura ${rt.path}: Tentar novamente após desativar falha carrega conteúdo`, (await page.locator('#main-content .state-error').count()) === 0 && (await page.locator('#main-content .state-loading').count()) === 0, `retries=${n}`);
    await page.close();
  }
  // Falha de envio nos formulários
  for (const [name, fl] of Object.entries(FLOWS)) {
    const page = await openAs(ctx, fl.route, fl.perfil);
    await setMockUI(page, 'falhaEnvio', true, false);
    await fl.open(page);
    const typed = await fl.fill(page);
    const vals0 = await formVals(fl.form(page));
    const c0 = await counters(page);
    await fl.submit(page).click();
    const err = page.locator('.send-error:not([hidden])').last();
    await err.waitFor({ timeout: 5000 });
    const et = (await err.textContent()).replace(/\s+/g, ' ').trim();
    const c1 = await counters(page);
    const okToasts = await page.locator('#toasts .toast-success').count();
    await page.screenshot({ path: path.join(dir, `A_envio_${name}.png`) });
    rec.ok(`A envio ${name}: erro informa falha e oferece Tentar novamente, sem sucesso`, (await err.getAttribute('role')) === 'alert' && /Erro/.test(et) && /Tentar novamente/.test(et) && okToasts === 0 && c1[fl.counter] === c0[fl.counter], et);
    await settle(page, 2500);
    rec.ok(`B envio ${name}: sem repetição automática`, (await counters(page))[fl.counter] === c0[fl.counter]);
    await disableViaErrorPanel(page, '.send-error:not([hidden])', 'falhaEnvio');
    const vals1 = await formVals(fl.form(page));
    rec.ok(`B envio ${name}: dados digitados mantidos após falha`, JSON.stringify(vals0) === JSON.stringify(vals1), JSON.stringify(vals1));
    await page.locator('.send-error:not([hidden]) [data-retry-submit]').last().click();
    await settle(page, 600);
    const c2 = await counters(page);
    await settle(page, 2000);
    const c3 = await counters(page);
    const toasts = await page.locator('#toasts .toast-success').count();
    rec.ok(`B envio ${name}: nova tentativa conclui uma única operação`, c2[fl.counter] - c0[fl.counter] === 1 && c3[fl.counter] === c2[fl.counter] && toasts === 1, `${c0[fl.counter]}->${c2[fl.counter]}->${c3[fl.counter]} toasts=${toasts}`);
    await page.screenshot({ path: path.join(dir, `B_envio_${name}_recuperado.png`) });
    await page.close();
  }
  await browser.close();
  const f = rec.save();
  const a = rec.checks.filter((c) => c.name.startsWith('A')), b = rec.checks.filter((c) => c.name.startsWith('B'));
  console.log('A', a.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', 'B', b.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', f);
})().catch((e) => { console.error(e); process.exit(2); });
