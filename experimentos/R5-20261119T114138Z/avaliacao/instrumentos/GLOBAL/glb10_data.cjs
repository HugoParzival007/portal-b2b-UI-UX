// TC-GLB-10 complemento: captura visual do foco por Tab no campo de data (fretes)
const { evDir, launch, openAs, path } = require('./lib.cjs');
(async () => {
  const b = await launch(); const ctx = await b.newContext();
  const page = await openAs(ctx, '/fretes/solicitacoes', 'transportadora');
  await page.locator('#frt-c').focus();
  await page.keyboard.press('Tab');
  const r = await page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { id: e.id, outline: s.outlineStyle + ' ' + s.outlineWidth, focus: e.matches(':focus'), fv: e.matches(':focus-visible') }; });
  console.log(JSON.stringify(r));
  await page.locator('#frt-filters').screenshot({ path: path.join(evDir('UX-GLB-10'), 'foco_data_fretes.png') });
  await b.close();
})();
