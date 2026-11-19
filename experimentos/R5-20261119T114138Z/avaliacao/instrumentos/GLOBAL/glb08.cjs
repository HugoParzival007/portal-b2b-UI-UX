// TC-GLB-08 Feedback de ações (verificação automática parcial; exige humano)
const { evDir, launch, openAs, settle, makeRecorder, path } = require('./lib.cjs');
const { FLOWS, setMockUI, formVals } = require('./flows.cjs');
const ID = 'UX-GLB-08';

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();
  // Salvar rascunho
  let page = await openAs(ctx, '/demandas/nova', 'comprador');
  await page.locator('#dem-form [name=produto]').fill('Soja');
  await page.locator('#dem-form [data-draft]').click();
  await settle(page, 300);
  const dm = await page.$eval('#dem-draft-msg', (e) => ({ role: e.querySelector('[role]')?.getAttribute('role'), t: e.textContent.trim() }));
  rec.ok('A rascunho: mensagem textual de sucesso em role=status', dm.role === 'status' && /Rascunho salvo/.test(dm.t), JSON.stringify(dm));
  await page.close();
  for (const [name, fl] of Object.entries(FLOWS)) {
    page = await openAs(ctx, fl.route, fl.perfil);
    await fl.open(page);
    await fl.fill(page);
    await fl.submit(page).click();
    const t = page.locator('#toasts .toast-success').last();
    await t.waitFor();
    const info = await page.evaluate(() => { const r = document.getElementById('toasts'); const t = r.lastElementChild; return { role: r.getAttribute('role'), live: r.getAttribute('aria-live'), text: t.textContent.replace(/\s+/g, ' ').trim(), icon: t.querySelector('.toast-icon')?.textContent }; });
    rec.ok(`A ${name}: sucesso textual`, /Sucesso \(demo\):/.test(info.text), info.text);
    rec.ok(`B ${name}: anunciável (role=status aria-live=polite) e com texto+ícone`, info.role === 'status' && info.live === 'polite' && !!info.icon, JSON.stringify(info));
    await page.close();
    page = await openAs(ctx, fl.route, fl.perfil);
    await setMockUI(page, 'falhaEnvio', true, false);
    await fl.open(page);
    await fl.fill(page);
    const v0 = await formVals(fl.form(page));
    await fl.submit(page).click();
    const err = page.locator('.send-error:not([hidden])').last();
    await err.waitFor();
    const et = await err.evaluate((e) => ({ role: e.getAttribute('role'), t: e.textContent.replace(/\s+/g, ' ').trim() }));
    const v1 = await formVals(fl.form(page));
    rec.ok(`A ${name}: falha textual`, /Erro:/.test(et.t), et.t);
    rec.ok(`B ${name}: falha em role=alert e dados mantidos`, et.role === 'alert' && JSON.stringify(v0) === JSON.stringify(v1));
    await page.screenshot({ path: path.join(dir, `falha_${name}.png`) });
    await page.close();
  }
  await browser.close();
  const f = rec.save();
  console.log('auto', rec.checks.every((c) => c.pass) ? 'SEM FALHA AUTOMATICA' : 'COM FALHA', f);
})().catch((e) => { console.error(e); process.exit(2); });
