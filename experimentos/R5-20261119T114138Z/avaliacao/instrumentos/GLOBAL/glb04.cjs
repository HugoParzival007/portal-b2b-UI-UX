// TC-GLB-04 Sinalização de demonstração
const { evDir, launch, openAs, settle, makeRecorder, path, BASE } = require('./lib.cjs');
const { FLOWS } = require('./flows.cjs');
const ID = 'UX-GLB-04';

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();
  const nonGet = [];
  const external = [];
  ctx.on('request', (r) => {
    if (r.method() !== 'GET') nonGet.push(`${r.method()} ${r.url()}`);
    if (!r.url().startsWith(BASE)) external.push(r.url());
  });
  const banner = async (page) => page.locator('.demo-banner').isVisible() && /DEMONSTRAÇÃO/.test(await page.locator('.demo-banner').textContent());
  for (const [name, fl] of Object.entries(FLOWS)) {
    const page = await openAs(ctx, fl.route, fl.perfil);
    await fl.open(page);
    const dlgTxt = (await page.locator('#main-content, dialog[open]').allTextContents()).join(' ');
    rec.ok(`A ${name}: antes da ação há indicação visível de simulação`, (await banner(page)) && /demonstra/i.test(dlgTxt), '');
    await fl.fill(page);
    await page.screenshot({ path: path.join(dir, `A_${name}_antes.png`) });
    await fl.submit(page).click();
    await page.locator('#toasts .toast-success').last().waitFor({ timeout: 5000 });
    await settle(page, 300);
    const toast = (await page.locator('#toasts .toast-success').last().textContent()).replace(/\s+/g, ' ');
    const all = (await page.locator('body').textContent()).replace(/\s+/g, ' ');
    rec.ok(`A ${name}: após a ação mensagem indica demonstração`, /\(demo\)/.test(toast) && /demonstração/i.test(toast) && (await banner(page)), toast);
    rec.ok(`A ${name}: sem confirmação de transação real`, /Nenhum|Nada foi enviado|não aciona/i.test(toast) && !/pagamento (aprovado|confirmado)|transação (realizada|confirmada)/i.test(all), toast);
    await page.screenshot({ path: path.join(dir, `A_${name}_depois.png`) });
    await page.close();
  }
  rec.ok('A rede: nenhuma requisição não-GET (sem envio real)', nonGet.length === 0, JSON.stringify(nonGet));
  rec.ok('A rede: nenhuma requisição externa', external.length === 0, JSON.stringify(external));

  // B: mapa, documentos, seletor de perfil
  const page = await openAs(ctx, '/fretes/entregas/FR-1084', 'comprador');
  const cap = (await page.locator('figure.map figcaption').textContent()).replace(/\s+/g, ' ');
  rec.ok('B mapa identificado como demonstração sem GPS real', /Dados simulados/.test(cap) && /sem GPS real/.test(cap), cap);
  const docH = await page.locator('#doc-t').textContent();
  await page.locator('[data-doc="DOC-1"]').click();
  const dt = (await page.locator('dialog[open]').first().textContent()).replace(/\s+/g, ' ');
  rec.ok('B documentos identificados como demonstração (sem download)', /demonstrativos/.test(docH) && /Demonstração/.test(dt) && /nenhum arquivo é baixado/.test(dt), dt.slice(0, 200));
  await page.screenshot({ path: path.join(dir, 'B_documento.png') });
  await page.locator('dialog[open] [data-ok]').last().click();
  const lbl = (await page.locator('label[for=perfil-select]').textContent()).replace(/\s+/g, ' ');
  rec.ok('B seletor de perfil identificado como demo sem login', /Perfil demo/.test(lbl) && /sem login/.test(lbl), lbl);
  await page.locator('#perfil-select').selectOption('fornecedor');
  await page.locator('#toasts .toast-info').last().waitFor();
  const pt = await page.locator('#toasts .toast-info').last().textContent();
  rec.ok('B troca de perfil sem autenticação', /Nenhuma autenticação/.test(pt), pt);
  rec.ok('B nenhum campo de senha/login no produto', (await page.locator('input[type=password]').count()) === 0);
  await page.screenshot({ path: path.join(dir, 'B_troca_perfil.png') });
  await browser.close();
  const f = rec.save({ nonGet, external });
  const a = rec.checks.filter((c) => c.name.startsWith('A')), b = rec.checks.filter((c) => c.name.startsWith('B'));
  console.log('A', a.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', 'B', b.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', f);
})().catch((e) => { console.error(e); process.exit(2); });
