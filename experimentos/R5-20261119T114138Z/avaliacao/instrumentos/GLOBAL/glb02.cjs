// TC-GLB-02 Navegação entre sete telas
const { evDir, launch, openAs, settle, makeRecorder, path, BASE } = require('./lib.cjs');
const ID = 'UX-GLB-02';

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();
  const page = await openAs(ctx, '/dashboard', 'comprador');
  const h1 = async () => (await page.locator('h1').first().textContent()).trim();
  const waitReady = async () => { await page.waitForFunction(() => !document.querySelector('#main-content .state-loading')); await settle(page, 200); };
  const step = async (name, action, url, expH1) => {
    await action();
    await page.waitForURL('**' + url);
    await waitReady();
    const t = await h1();
    rec.ok(`A ${name}: abre ${url} com "${expH1}"`, t.startsWith(expH1), t);
  };
  const back = async (expUrl, expH1) => {
    await page.goBack();
    await page.waitForURL('**' + expUrl);
    await waitReady();
    const t = await h1();
    rec.ok(`A retorno (voltar) -> ${expUrl}`, t.startsWith(expH1), t);
  };
  // Comprador
  await step('Botão Nova demanda (dashboard)', () => page.locator('#main-content a', { hasText: 'Nova demanda' }).click(), '/demandas/nova', 'Nova demanda');
  await step('Voltar ao dashboard (demanda)', () => page.locator('#main-content a', { hasText: 'Voltar ao dashboard' }).click(), '/dashboard', 'Visão geral');
  await step('Menu Demandas', () => page.locator('#nav-list a', { hasText: 'Demandas' }).click(), '/demandas/nova', 'Nova demanda');
  await back('/dashboard', 'Visão geral');
  await step('Tabela do dashboard: Abrir NG-2048', () => page.locator('a[aria-label^="Abrir negociação NG-2048"]').click(), '/negociacoes/NG-2048', 'Negociação #NG-2048');
  await back('/dashboard', 'Visão geral');
  await step('Menu Negociações', () => page.locator('#nav-list a', { hasText: 'Negociações' }).click(), '/negociacoes/NG-2048', 'Negociação #NG-2048');
  await step('Menu Visão geral', () => page.locator('#nav-list a', { hasText: 'Visão geral' }).click(), '/dashboard', 'Visão geral');
  await step('Atividade compatível: pedido #4578', () => page.locator('.activity a', { hasText: 'pedido #4578' }).click(), '/pedidos/PD-4578', 'Pedido #4578');
  await back('/dashboard', 'Visão geral');
  await step('Menu Pedidos', () => page.locator('#nav-list a', { hasText: 'Pedidos' }).click(), '/pedidos/PD-4578', 'Pedido #4578');
  await step('Menu Fretes (comprador)', () => page.locator('#nav-list a', { hasText: 'Fretes' }).click(), '/fretes/entregas/FR-1084', 'Entrega #FR-1084');
  await page.screenshot({ path: path.join(dir, 'A_rastreamento.png') });
  await step('Voltar ao dashboard (rastreamento)', () => page.locator('#main-content a', { hasText: 'Voltar ao dashboard' }).click(), '/dashboard', 'Visão geral');
  // Fornecedor: menu Fornecimentos (pede troca explícita), depois menu
  await page.locator('#nav-list a', { hasText: 'Fornecimentos' }).click();
  await page.waitForURL('**/fornecimentos');
  await waitReady();
  const blocked = await h1();
  rec.ok('A Menu Fornecimentos em perfil Comprador explica e oferece troca explícita', /troca de perfil necessária/.test(blocked), blocked);
  await page.screenshot({ path: path.join(dir, 'A_fornecimentos_troca_perfil.png') });
  await step('Botão trocar para Fornecedor', () => page.locator('#btn-switch').click(), '/fornecimentos', 'Fornecimentos');
  rec.ok('A perfil passou a Fornecedor', (await page.locator('#perfil-select').inputValue()) === 'fornecedor');
  // Transportadora via seletor de perfil (vai à tela inicial do novo perfil)
  await page.locator('#perfil-select').selectOption('transportadora');
  await page.waitForURL('**/fretes/solicitacoes');
  await waitReady();
  rec.ok('A seletor -> Transportadora abre /fretes/solicitacoes', (await h1()).startsWith('Solicitações de frete'), await h1());
  await step('Menu Fretes (transportadora)', async () => { await page.locator('#nav-list a', { hasText: 'Visão geral' }).click(); await page.waitForURL('**/dashboard'); await waitReady(); await page.locator('#nav-list a', { hasText: 'Fretes' }).click(); }, '/fretes/solicitacoes', 'Solicitações de frete');
  await back('/dashboard', 'Visão geral');

  // B: Produtos/Empresas e ações fora do recorte
  await page.locator('#perfil-select').selectOption('comprador');
  await page.waitForURL('**/dashboard');
  await waitReady();
  for (const label of ['Produtos', 'Empresas']) {
    const item = page.locator('#nav-list .nav-item', { hasText: label });
    const tag = await item.evaluate((e) => e.tagName);
    const href = await item.getAttribute('href');
    await item.click();
    const dlg = page.locator('dialog[open]').first();
    await dlg.waitFor();
    const t = (await dlg.textContent()).replace(/\s+/g, ' ');
    rec.ok(`B ${label}: indisponível com explicação e sem link quebrado`, tag === 'BUTTON' && !href && /fora do recorte/i.test(t) && page.url().endsWith('/dashboard'), `${tag} ${t.slice(0, 160)}`);
    await page.screenshot({ path: path.join(dir, `B_${label}.png`) });
    await dlg.locator('[data-ok]').click();
  }
  const un = page.locator('[data-unavailable]');
  const nUn = await un.count();
  for (let i = 0; i < nUn; i++) {
    const b = un.nth(i);
    const lbl = (await b.textContent()).trim();
    await b.focus(); await page.keyboard.press('Enter'); // aria-disabled bloqueia click() do Playwright; ativação real por teclado
    const dlg = page.locator('dialog[open]').first();
    await dlg.waitFor();
    const t = (await dlg.textContent()).replace(/\s+/g, ' ');
    const nOpen = await page.locator('dialog[open]').count();
    console.log('OBS dialogs abertos por 1 clique:', nOpen); rec.ok(`B ação fora do recorte "${lbl}" explica indisponibilidade`, /Ação indisponível/.test(t) && (await b.getAttribute('aria-disabled')) === 'true' && page.url().endsWith('/dashboard'), `${t.slice(0, 160)} (dialogs abertos: ${nOpen})`);
    await page.locator('dialog[open] [data-ok]').last().click();
    while (await page.locator('dialog[open]').count()) await page.locator('dialog[open] [data-ok]').last().click();
  }
  // Busca global, sino e conta: demonstrativos
  for (const sel of ['#btn-bell', '#btn-account']) {
    await page.locator(sel).click();
    const dlg = page.locator('dialog[open]').first();
    await dlg.waitFor();
    const t = (await dlg.textContent()).replace(/\s+/g, ' ');
    rec.ok(`B ${sel} demonstrativo com aviso`, /demonstra/i.test(t), t.slice(0, 140));
    await dlg.locator('[data-ok]').click();
  }
  // URL desconhecida
  const resp = await page.goto(BASE + '/rota-inexistente-xyz');
  await waitReady();
  const t404 = await h1();
  const body = (await page.locator('#main-content').textContent()).replace(/\s+/g, ' ');
  await page.screenshot({ path: path.join(dir, 'B_url_desconhecida.png') });
  rec.ok('B URL desconhecida mostra mensagem', /Página não encontrada/.test(t404) && /não existe/.test(body), `HTTP ${resp.status()} | ${body.slice(0, 160)}`);
  await page.locator('#main-content a', { hasText: 'Voltar ao dashboard' }).click();
  await page.waitForURL('**/dashboard');
  await waitReady();
  rec.ok('B retorno ao dashboard a partir da página de erro', (await h1()).startsWith('Visão geral'));
  await browser.close();
  const f = rec.save();
  const a = rec.checks.filter((c) => c.name.startsWith('A')), b = rec.checks.filter((c) => c.name.startsWith('B'));
  console.log('A', a.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', 'B', b.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', f);
})().catch((e) => { console.error(e); process.exit(2); });
