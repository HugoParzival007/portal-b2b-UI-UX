// TC-GLB-07 Estados vazios
const { evDir, launch, openAs, settle, makeRecorder, path } = require('./lib.cjs');
const { setMockUI } = require('./flows.cjs');
const ID = 'UX-GLB-07';

const LISTS = [
  { route: '/dashboard', perfil: 'comprador', blocks: ['#neg-block', '#cot-block', '#atv-block'] },
  { route: '/fornecimentos', perfil: 'fornecedor', blocks: ['#for-table'] },
  { route: '/negociacoes/NG-2048', perfil: 'comprador', blocks: ['#prop-block'] },
  { route: '/fretes/solicitacoes', perfil: 'transportadora', blocks: ['#frt-table'] },
  { route: '/fretes/entregas/FR-1084', perfil: 'comprador', blocks: ['#ras-tl'] },
];

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();
  const obs = [];
  for (const L of LISTS) {
    const page = await openAs(ctx, L.route, L.perfil);
    await setMockUI(page, 'listasVazias', true, true);
    await settle(page, 400);
    for (const b of L.blocks) {
      const info = await page.$eval(b, (el) => ({ t: el.textContent.replace(/\s+/g, ' ').trim(), tables: el.querySelectorAll('table, tr').length, empty: el.querySelectorAll('.state-empty').length, ok: el.querySelectorAll('.state-success, .inline-ok, .toast-success').length, btns: [...el.querySelectorAll('button')].map((x) => x.textContent.trim()) }));
      rec.ok(`A ${L.route} ${b}: mensagem de ausência sem tabela quebrada nem sucesso falso`, info.empty > 0 && /Nenhum|Nenhuma/.test(info.t) && info.tables === 0 && info.ok === 0, JSON.stringify(info));
      // B: ação de cadastro somente no contexto permitido
      const hasCreate = info.btns.some((x) => /Novo|Nova|Cadastr/i.test(x));
      const allowed = L.route === '/fornecimentos';
      rec.ok(`B ${L.route} ${b}: ação de cadastro ${allowed ? 'presente (Fornecedor publica oferta)' : 'ausente'}`, hasCreate === allowed, JSON.stringify(info.btns));
    }
    if (L.route === '/negociacoes/NG-2048') obs.push('Cabeçalho mantém "' + (await page.locator('#prop-t').textContent()) + '" com lista vazia');
    await page.screenshot({ path: path.join(dir, `A_vazio_${L.route.replace(/\//g, '_')}.png`), fullPage: true });
    await page.close();
  }
  // Busca sem correspondência + Limpar filtros restaura
  let page = await openAs(ctx, '/fornecimentos', 'fornecedor');
  const n0 = await page.locator('#for-table tbody tr').count();
  await page.locator('#for-q').fill('zzinexistente');
  await settle(page, 300);
  let t = (await page.locator('#for-table').textContent()).replace(/\s+/g, ' ');
  rec.ok('A fornecimentos busca sem correspondência mostra ausência sem tabela', (await page.locator('#for-table table').count()) === 0 && /Nenhum fornecimento corresponde/.test(t), t);
  const createInFilter = await page.locator('#for-table button', { hasText: /Novo/ }).count();
  await page.screenshot({ path: path.join(dir, 'A_fornecimentos_sem_correspondencia.png') });
  await page.locator('#for-table [data-clear]').click();
  await settle(page, 300);
  rec.ok('B fornecimentos: Limpar filtros (no estado vazio) restaura dados', (await page.locator('#for-table tbody tr').count()) === n0 && createInFilter === 0, `${n0} linhas`);
  await page.close();
  page = await openAs(ctx, '/fretes/solicitacoes', 'transportadora');
  const f0 = await page.locator('#frt-table tbody tr').count();
  await page.locator('#frt-o').fill('zzinexistente');
  await page.locator('#frt-filters button[type=submit]').click();
  await settle(page, 400);
  t = (await page.locator('#frt-table').textContent()).replace(/\s+/g, ' ');
  rec.ok('A fretes busca sem correspondência mostra ausência sem tabela', (await page.locator('#frt-table table').count()) === 0 && /Nenhuma carga corresponde/.test(t), t);
  await page.screenshot({ path: path.join(dir, 'A_fretes_sem_correspondencia.png') });
  await page.locator('#frt-table [data-clear]').click();
  await settle(page, 400);
  rec.ok('B fretes: Limpar filtros (no estado vazio) restaura dados', (await page.locator('#frt-table tbody tr').count()) === f0 && f0 === 12, `${f0} linhas`);
  await browser.close();
  console.log('OBS', JSON.stringify(obs));
  const f = rec.save({ obs });
  const a = rec.checks.filter((c) => c.name.startsWith('A')), b = rec.checks.filter((c) => c.name.startsWith('B'));
  console.log('A', a.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', 'B', b.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', f);
})().catch((e) => { console.error(e); process.exit(2); });
