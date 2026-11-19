// TC-GLB-03 Busca contextual distinta
const { evDir, launch, openAs, settle, makeRecorder, path } = require('./lib.cjs');
const ID = 'UX-GLB-03';

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();

  // Fornecimentos (Fornecedor)
  let page = await openAs(ctx, '/fornecimentos', 'fornecedor');
  const forRows = () => page.$$eval('#for-table tbody tr', (trs) => trs.map((tr) => [...tr.children].slice(0, 3).map((c) => c.textContent.trim()).join(' | ')));
  const before = await forRows();
  await page.locator('#for-q').fill('soja');
  await settle(page, 300);
  let rows = await forRows();
  rec.ok('A fornecimentos: "soja" filtra pelo campo previsto (produto/categoria/origem)', rows.length > 0 && rows.length < before.length && rows.every((r) => /soja/i.test(r)), JSON.stringify(rows));
  rec.ok('A fornecimentos: busca global inalterada', (await page.locator('#global-q').inputValue()) === '');
  rec.ok('A fornecimentos: não navega', page.url().endsWith('/fornecimentos'), page.url());
  await page.screenshot({ path: path.join(dir, 'A_fornecimentos_soja.png') });
  await page.locator('#for-q').fill('zzinexistente');
  await settle(page, 300);
  const emptyTxt = (await page.locator('#for-table').textContent()).replace(/\s+/g, ' ').trim();
  rec.ok('A fornecimentos: texto inexistente mostra lista sem resultados', (await page.locator('#for-table tbody tr').count()) === 0 && /Nenhum fornecimento corresponde/.test(emptyTxt), emptyTxt);
  await page.screenshot({ path: path.join(dir, 'A_fornecimentos_inexistente.png') });
  // B limpar
  await page.locator('#for-clear').click();
  await settle(page, 300);
  rows = await forRows();
  rec.ok('B fornecimentos: Limpar restaura dados', JSON.stringify(rows) === JSON.stringify(before) && (await page.locator('#for-q').inputValue()) === '', `${rows.length}/${before.length}`);
  rec.ok('B fornecimentos: perfil preservado', (await page.locator('#perfil-select').inputValue()) === 'fornecedor');
  // Campo global demonstrativo
  await page.locator('#global-q').fill('soja');
  await page.locator('#global-q').press('Enter');
  const dlg = page.locator('dialog[open]').first();
  await dlg.waitFor();
  const gt = (await dlg.textContent()).replace(/\s+/g, ' ');
  rec.ok('B busca global é demonstrativa, sem promessa de busca real', /apenas ilustrativa|não há busca remota/.test(gt) && page.url().endsWith('/fornecimentos') && (await page.locator('#global-q').getAttribute('placeholder')).includes('demonstrativa'), gt.slice(0, 200));
  await page.screenshot({ path: path.join(dir, 'B_busca_global.png') });
  await dlg.locator('[data-ok]').click();
  rec.ok('B busca global não alterou a lista local', JSON.stringify(await forRows()) === JSON.stringify(before));
  await page.close();

  // Fretes (Transportadora)
  page = await openAs(ctx, '/fretes/solicitacoes', 'transportadora');
  const frRows = () => page.$$eval('#frt-table tbody tr', (trs) => trs.map((tr) => [...tr.children].slice(0, 3).map((c) => c.textContent.trim()).join(' | ')));
  const fBefore = await frRows();
  await page.locator('#frt-c').fill('soja');
  await page.locator('#frt-filters button[type=submit]').click();
  await settle(page, 400);
  let fr = await frRows();
  rec.ok('A fretes: "soja" filtra o tipo de carga', fr.length > 0 && fr.length < fBefore.length && fr.every((r) => /soja/i.test(r.split(" | ")[2])), JSON.stringify(fr));
  rec.ok('A fretes: busca global inalterada e sem navegação', (await page.locator('#global-q').inputValue()) === '' && page.url().endsWith('/fretes/solicitacoes'));
  await page.screenshot({ path: path.join(dir, 'A_fretes_soja.png') });
  await page.locator('#frt-c').fill('zzinexistente');
  await page.locator('#frt-filters button[type=submit]').click();
  await settle(page, 400);
  const fe = (await page.locator('#frt-table').textContent()).replace(/\s+/g, ' ').trim();
  rec.ok('A fretes: texto inexistente mostra lista sem resultados', (await page.locator('#frt-table tbody tr').count()) === 0 && /Nenhuma carga corresponde/.test(fe), fe);
  await page.screenshot({ path: path.join(dir, 'A_fretes_inexistente.png') });
  await page.locator('#frt-clear').click();
  await settle(page, 400);
  fr = await frRows();
  rec.ok('B fretes: Limpar restaura dados', JSON.stringify(fr) === JSON.stringify(fBefore) && (await page.locator('#frt-c').inputValue()) === '', `${fr.length}/${fBefore.length}`);
  rec.ok('B fretes: perfil preservado', (await page.locator('#perfil-select').inputValue()) === 'transportadora');
  await browser.close();
  const f = rec.save();
  const a = rec.checks.filter((c) => c.name.startsWith('A')), b = rec.checks.filter((c) => c.name.startsWith('B'));
  console.log('A', a.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', 'B', b.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', f);
})().catch((e) => { console.error(e); process.exit(2); });
