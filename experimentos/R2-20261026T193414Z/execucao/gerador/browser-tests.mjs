import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/Hugo_eonix/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root = path.dirname(fileURLToPath(import.meta.url));
const cycle = process.argv[2] || 'cycle-1';
const filter = new RegExp(process.argv[3] || '.*');
const directory = path.join(root, cycle); mkdirSync(directory, { recursive: true });
const results = [], errors = [], requests = [];
const context = await chromium.launchPersistentContext(path.join(directory, 'browser-profile'), { headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', viewport: { width: 1440, height: 900 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', args: ['--disable-crash-reporter'] });
const browser = { close: () => context.close() };
const page = await context.newPage();
page.setDefaultTimeout(6000);
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4178/')) requests.push(r.url()); });
const b = (name, exact = true) => page.getByRole('button', { name, exact });
const label = name => name === 'Fornecimentos' ? page.locator('#supply-fixture') : page.getByLabel(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\s*\\*)?$`));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function goto(route, role) {
  await page.goto(`http://127.0.0.1:4178${route}`);
  await page.getByRole('heading', { level: 1 }).waitFor();
  if (role && await b(`Usar perfil ${role}`).isVisible()) await b(`Usar perfil ${role}`).click();
  await page.getByRole('heading', { level: 1 }).waitFor();
}
async function tools() { if (!await page.locator('.demo-tools').getAttribute('open')) { if (!await page.locator('.tool-grid').isVisible()) await page.getByText('Controles de demonstração e cenários', { exact: true }).click(); } }
async function mock(name, checked = true) { await tools(); await label(name).setChecked(checked); }
async function test(name, fn) {
  if (!filter.test(name)) return;
  const started = new Date().toISOString();
  try { await fn(); results.push({ name, started, status: 'PASS' }); console.log(`PASS ${name}`); }
  catch (e) { results.push({ name, started, status: 'FAIL', error: e.message, stack: e.stack }); console.log(`FAIL ${name}: ${e.message.split('\n')[0]}`); await page.screenshot({ path: path.join(directory, `failure-${results.length}.png`), fullPage: true }).catch(() => {}); }
}
async function fillSupply() {
  await label('Produto', true).fill('Soja em grão'); await label('Quantidade').fill('2'); await label('Unidade').selectOption('t'); await label('Preço unitário (R$ / t)').fill('150,00'); await label('Origem').fill('Sorriso-MT');
}
async function demandBasic(type = 'unica') {
  await label('Produto ou serviço').fill('Soja em grão'); await label(type === 'recorrente' ? 'Quantidade por ocorrência' : 'Quantidade').fill('500'); await label('Unidade').selectOption('t'); await label('Local de entrega').fill('Goiânia-GO'); await label('Data necessária / primeira entrega').fill('2025-04-20');
}
await test('sete rotas: DOM, perfis explícitos e reload', async () => {
  for (const [route, role, title] of [['/dashboard', 'Comprador', 'Visão geral'], ['/fornecimentos', 'Fornecedor', 'Fornecimentos'], ['/demandas/nova', 'Comprador', 'Nova demanda'], ['/negociacoes/NG-2048', 'Comprador', 'Negociação #NG-2048'], ['/pedidos/PD-4578', 'Comprador', 'Pedido #4578'], ['/fretes/solicitacoes', 'Transportadora', 'Solicitações de frete'], ['/fretes/entregas/FR-1084', 'Comprador', 'Entrega #FR-1084']]) {
    await goto(route, role); assert.match(await page.locator('h1').innerText(), new RegExp(title)); assert.equal(await page.locator('h1').count(), 1); assert.equal(await page.locator('.sidebar .brand').count(), 1); await page.reload(); if (role !== 'Comprador') { await b(`Usar perfil ${role}`).click(); } assert.match(await page.locator('h1').innerText(), new RegExp(title));
  }
});
await test('dashboard: KPIs, atividades relativas e navegação', async () => {
  await goto('/dashboard'); const cards = await page.locator('.kpi strong').allTextContents(); assert.deepEqual(cards, ['12', '8', '15', '6']); assert.match(await page.locator('.activity').innerText(), /há 2 horas/); assert.match(await page.locator('.activity').innerText(), /AgroBrasil/); await page.getByRole('link', { name: '+ Nova demanda', exact: true }).click(); assert.equal(new URL(page.url()).pathname, '/demandas/nova'); assert.match(await page.locator('#demand-form').innerText(), /Informações|Produto/);
});
await test('fornecimentos: filtros, vazio, paginação 12/10 e reset', async () => {
  await goto('/fornecimentos', 'Fornecedor'); assert.deepEqual(await page.locator('.kpi strong').allTextContents(), ['5', '6.900 t', '2', '3']);
  await label('Buscar produto, categoria ou origem').fill('SOJA'); await label('Categoria').selectOption('Grãos'); await label('Status').selectOption('Ativo'); assert.equal(await page.locator('#supply-results tbody tr').count(), 1);
  await label('Buscar produto, categoria ou origem').fill('inexistente'); assert.match(await page.locator('#supply-results').innerText(), /Nenhum fornecimento/); await b('Limpar filtros').first().click(); assert.equal(await page.locator('#supply-results tbody tr').count(), 8);
  await tools(); await label('Fornecimentos', true).selectOption('FOR-PAG'); assert.equal(await page.locator('#supply-results tbody tr').count(), 10); await b('Próxima página').click(); assert.equal(await page.locator('#supply-results tbody tr').count(), 2); assert.match(await page.locator('.pagination').innerText(), /11–12 de 12/); await label('Buscar produto, categoria ou origem').fill('soja'); assert.match(await page.locator('.pagination').innerText(), /Página 1/); await label('Fornecimentos').selectOption('FOR-A'); await b('Resetar demo').click(); assert.equal(await page.locator('#supply-results tbody tr').count(), 8); assert.equal(await b('Próxima página').isDisabled(), true);
});
await test('fornecimento: validação e duplo envio', async () => {
  await goto('/fornecimentos', 'Fornecedor'); await b('+ Novo fornecimento').click(); await b('Publicar fornecimento').click(); assert.match(await page.locator('#supply-form .form-status').innerText(), /Informe o produto/); assert.equal(await page.locator('#supply-produto').evaluate(el => document.activeElement === el), true);
  await fillSupply(); await label('Quantidade').fill('0'); await b('Publicar fornecimento').click(); assert.match(await page.locator('#supply-quantidade-error').innerText(), /positiva/); await label('Quantidade').fill('2'); await b('Publicar fornecimento').dblclick(); await page.locator('dialog[open]').waitFor({ state: 'hidden' }); assert.equal(await page.locator('#supply-results tbody tr').count(), 9); assert.deepEqual(await page.locator('.kpi strong').allTextContents(), ['6', '6.902 t', '2', '4']);
});
await test('drawer: Escape, abandono seguro e foco', async () => {
  await goto('/fornecimentos', 'Fornecedor'); await b('+ Novo fornecimento').click(); await label('Produto').fill('Soja'); await page.keyboard.press('Escape'); await page.locator('#confirm-dialog').waitFor(); await b('Continuar editando').click(); assert.equal(await label('Produto').inputValue(), 'Soja'); await page.keyboard.press('Escape'); await b('Descartar').click(); assert.equal(await b('+ Novo fornecimento').evaluate(el => el === document.activeElement), true);
});
await test('oferta: erro envio preserva e retry recupera sem fechar drawer', async () => {
  await goto('/fornecimentos', 'Fornecedor'); await mock('Erro de envio'); await b('+ Novo fornecimento').click(); await fillSupply(); await b('Publicar fornecimento').click(); await b('Tentar novamente').waitFor(); assert.equal(await label('Produto').inputValue(), 'Soja em grão');
  await page.getByLabel('Simular erro de envio neste formulário', { exact: true }).uncheck(); await b('Tentar novamente').click(); await page.locator('dialog[open]').waitFor({ state: 'hidden' }); assert.equal(await page.locator('#supply-results tbody tr').count(), 9);
});
await test('demanda única: pula recorrência e publica uma vez', async () => {
  await goto('/demandas/nova'); await b('Continuar →').click(); assert.match(await page.locator('#demand-form .form-status').innerText(), /Revise/); await demandBasic(); await b('Continuar →').click(); assert.match(await page.locator('#demand-form').innerText(), /Publicar demanda/); assert.match(await page.locator('.wizard-steps').innerText(), /Não aplicável/); assert.equal(await page.locator('#demand-frequencia').count(), 0); await b('Publicar demanda').dblclick(); await page.getByRole('heading', { name: 'Demanda publicada em demonstração' }).waitFor(); assert.match(await page.locator('.success-box').innerText(), /DEMO-DEM-001/);
});
await test('demanda recorrente: fim anterior bloqueia, igualdade aceita, voltar preserva', async () => {
  await goto('/demandas/nova'); await page.getByRole('radio', { name: 'Demanda recorrente' }).check(); await demandBasic('recorrente'); assert.equal(await page.locator('#demand-frequencia').count(), 0); await b('Continuar →').click(); await label('Frequência').selectOption('semanal'); await label('Data final').fill('2025-04-19'); await b('Continuar →').click(); assert.match(await page.locator('#demand-fim-error').innerText(), /Data final não pode anteceder/); await label('Data final').fill('2025-04-20'); await b('Continuar →').click(); assert.match(await page.locator('#demand-form').innerText(), /20\/04\/2025/); await b('← Voltar').click(); assert.equal(await label('Data final').inputValue(), '2025-04-20'); await b('← Voltar').click(); await page.getByRole('radio', { name: 'Demanda única' }).check(); await b('Continuar →').click(); assert.equal(await page.locator('#demand-frequencia').count(), 0); await b('Publicar demanda').click(); await page.getByRole('heading', { name: 'Demanda publicada em demonstração' }).waitFor();
});
await test('rascunho parcial em memória, abandono e reload', async () => {
  await goto('/demandas/nova'); await label('Produto ou serviço').fill('rascunho'); await b('Salvar rascunho').click(); await page.getByRole('link', { name: '← Voltar à visão geral', exact: true }).click(); await page.getByRole('link', { name: 'Reabrir rascunho', exact: true }).click(); assert.equal(await label('Produto ou serviço').inputValue(), 'rascunho'); await label('Produto ou serviço').fill('alterado'); await page.getByRole('link', { name: '← Voltar à visão geral', exact: true }).click(); await b('Continuar editando').click(); assert.equal(await label('Produto ou serviço').inputValue(), 'alterado'); await page.reload(); assert.equal(await label('Produto ou serviço').inputValue(), '');
});
await test('negociação: seleção explícita, cancelar, contraproposta e expiração aberta', async () => {
  await goto('/negociacoes/NG-2048'); assert.equal(await b('Selecionar fornecedor').isDisabled(), true); assert.equal(await page.locator('.proposal').count(), 3); await page.getByRole('radio', { name: 'Selecionar proposta AgroBrasil' }).check(); await b('Enviar contraproposta').click(); await label('Valor total da contraproposta (R$)').fill('2400000'); await label('Prazo de entrega (dias)').fill('10'); await b('Confirmar contraproposta').click(); await page.locator('dialog[open]').waitFor({ state: 'hidden' }); assert.match(await page.locator('.published-list').innerText(), /AgroBrasil/); await b('Selecionar fornecedor').click(); assert.match(await page.locator('#dialog').innerText(), /CIF incluso/); await b('Cancelar').click(); await b('Selecionar fornecedor').click(); await b('Confirmar seleção').dblclick(); await page.locator('dialog[open]').waitFor({ state: 'hidden' }); assert.match(await page.locator('.success-box').innerText(), /AgroBrasil/); assert.equal(new URL(page.url()).pathname, '/negociacoes/NG-2048');
  await goto('/negociacoes/NG-2048'); await page.getByRole('radio', { name: 'Selecionar proposta AgroBrasil' }).check(); await tools(); await b('Encerrar negociação').click(); assert.equal(await b('Selecionar fornecedor').isDisabled(), true); assert.equal(await b('Enviar contraproposta').isDisabled(), true); assert.match(await page.locator('#neg-countdown').innerText(), /00h 00min 00s/); assert.match(await page.locator('#neg-reason').innerText(), /Prazo encerrado/);
});
await test('pedido: total financeiro, histórico e avisos locais com Escape', async () => {
  await goto('/pedidos/PD-4578'); assert.match(await page.locator('#main').innerText(), /134\.980,00/); assert.match(await page.locator('#main').innerText(), /Santos-SP/); await b('↓ Baixar pedido').click(); assert.match(await page.locator('#dialog').innerText(), /fora do recorte/); await page.keyboard.press('Escape'); assert.equal(await b('↓ Baixar pedido').evaluate(el => document.activeElement === el), true); await b('Falar com fornecedor').click(); await b('Fechar', true).last().click();
});
await test('fretes: ordem, filtros AND, seleção e troca segura', async () => {
  await goto('/fretes/solicitacoes', 'Transportadora'); assert.equal(await page.locator('tbody tr').count(), 12); assert.match(await page.locator('tbody tr').first().innerText(), /FRT-12/); await label('Origem').fill('sorriso'); await label('Destino').fill('santos'); await label('Tipo de carga').fill('SOJA'); await label('Data de coleta').fill('2025-04-14'); await b('Buscar cargas').click(); assert.equal(await page.locator('tbody tr').count(), 1); await b('Cotar carga FRT-01').click(); await label('Valor do frete (R$)').fill('8200'); await b('Limpar filtros').click(); await b('Cotar carga FRT-02').click(); await b('Continuar editando').click(); assert.equal(await label('Valor do frete (R$)').inputValue(), '8200'); assert.match(await page.locator('#quote-panel h3').innerText(), /FRT-01/); await b('Cotar carga FRT-02').click(); await b('Descartar e trocar').click(); assert.equal(await label('Valor do frete (R$)').inputValue(), ''); assert.match(await page.locator('#quote-panel h3').innerText(), /FRT-02/);
});
await test('frete: negativos, limite 501, erro/retry e vínculo', async () => {
  await goto('/fretes/solicitacoes', 'Transportadora'); await b('Cotar carga FRT-01').click(); await label('Valor do frete (R$)').fill('0'); await label('Data estimada de entrega').fill('2025-04-13'); await label('Validade da proposta').fill('2025-04-13'); await label('Observações (opcional)').fill('a'.repeat(501)); await b('Enviar cotação').click(); assert.match(await page.locator('#quote-form .form-status').innerText(), /Revise/); assert.match(await page.locator('#quote-observacoes-error').innerText(), /500/); await label('Valor do frete (R$)').fill('8200,00'); await label('Data estimada de entrega').fill('2025-04-14'); await label('Validade da proposta').fill('2025-04-14'); await label('Observações (opcional)').fill('a'.repeat(500)); await mock('Erro de envio'); await b('Enviar cotação').click(); await b('Tentar novamente').waitFor(); await mock('Erro de envio', false); await b('Tentar novamente').click(); await page.locator('#quote-form .success-box').waitFor(); assert.match(await page.locator('#quote-form .success-box').innerText(), /FRT-01/); assert.equal(await b('Enviar cotação').isDisabled(), true);
});
await test('tracking: mapa fallback, indicador separado, documentos e ocorrência', async () => {
  await goto('/fretes/entregas/FR-1084'); assert.match(await page.locator('.tracking-metrics').innerText(), /68%/); assert.match(await page.locator('.tracking-metrics').innerText(), /4 de 5/); assert.match(await page.locator('#tracking-relative').innerText(), /2 dias/); await mock('Mapa indisponível'); assert.match(await page.locator('#main').innerText(), /Mapa indisponível/); assert.match(await page.locator('#main').innerText(), /Última atualização/); await b('▤ CT-e demonstrativo').click(); assert.match(await page.locator('#dialog').innerText(), /sem arquivo real/); await page.keyboard.press('Escape'); await b('△ Reportar ocorrência').click(); await b('Enviar ocorrência').click(); assert.match(await page.locator('#incident-descricao-error').innerText(), /1 a 500/); await label('Tipo de ocorrência').selectOption('Atraso'); await label('Descrição').fill('a'.repeat(501)); await b('Enviar ocorrência').click(); assert.match(await page.locator('#incident-descricao-error').innerText(), /1 a 500/); await label('Descrição').fill('Ocorrência fictícia'); await b('Enviar ocorrência').click(); await page.locator('dialog[open]').waitFor({ state: 'hidden' }); assert.match(await page.locator('#main').innerText(), /DEMO-OCOR-001/);
});
await test('estados: loading 800ms, leitura falha/retry e listas vazias', async () => {
  await goto('/dashboard'); await mock('Atraso de 800 ms'); await page.getByRole('status').filter({ hasText: 'Carregando dados simulados' }).waitFor(); await sleep(850); assert.equal(await page.locator('.kpi').count(), 4); await mock('Erro de leitura'); await sleep(850); assert.match(await page.locator('#main').innerText(), /Falha ao carregar/); await mock('Erro de leitura', false); await b('Tentar novamente').click().catch(() => {}); await sleep(850); assert.equal(await page.locator('.kpi').count(), 4); await mock('Listas vazias'); assert.equal(await page.locator('tbody tr').count(), 0);
});
await test('rota desconhecida e perfil não trocado silenciosamente', async () => {
  await goto('/fornecimentos'); assert.match(await page.locator('h1').innerText(), /Trocar contexto/); assert.equal(await label('Perfil demonstrativo').inputValue(), 'Comprador'); await goto('/nao-existe'); assert.match(await page.locator('h1').innerText(), /Página não encontrada/); await page.getByRole('link', { name: 'Voltar à visão geral' }).click(); assert.equal(new URL(page.url()).pathname, '/dashboard');
});
await test('21 combinações responsivas e reflow 320 CSS px', async () => {
  const routes = [['dashboard', '/dashboard', 'Comprador'], ['fornecimentos', '/fornecimentos', 'Fornecedor'], ['demanda', '/demandas/nova', 'Comprador'], ['negociacao', '/negociacoes/NG-2048', 'Comprador'], ['pedido', '/pedidos/PD-4578', 'Comprador'], ['fretes', '/fretes/solicitacoes', 'Transportadora'], ['rastreamento', '/fretes/entregas/FR-1084', 'Comprador']];
  for (const [width, height] of [[1440, 900], [768, 1024], [390, 844], [320, 844]]) {
    await page.setViewportSize({ width, height });
    for (const [name, route, role] of routes) {
      await goto(route, role); const sizes = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth })); assert.ok(sizes.scroll <= sizes.client, `${name} ${width}: horizontal page scroll ${JSON.stringify(sizes)}`); await page.screenshot({ path: path.join(directory, `${name}-${width}.png`), fullPage: true });
    }
  }
});
await test('teclado: menu drawer, Escape, foco e ação primária', async () => {
  await page.setViewportSize({ width: 390, height: 844 }); await goto('/dashboard'); await b('☰ Menu').focus(); await page.keyboard.press('Enter'); assert.equal(await b('Fechar menu').evaluate(el => document.activeElement === el), true); await page.keyboard.press('Escape'); assert.equal(await b('☰ Menu').evaluate(el => document.activeElement === el), true);
  await goto('/fornecimentos', 'Fornecedor'); await b('+ Novo fornecimento').focus(); await page.keyboard.press('Enter'); assert.equal(await page.locator('#supply-produto').evaluate(el => document.activeElement === el), true); await page.keyboard.press('Escape'); assert.equal(await b('+ Novo fornecimento').evaluate(el => document.activeElement === el), true); await page.setViewportSize({ width: 1440, height: 900 });
});
await test('expiração com fake timer e confirmação aberta', async () => {
  await page.clock.install(); await goto('/negociacoes/NG-2048'); await page.getByRole('radio', { name: 'Selecionar proposta AgroBrasil' }).check(); await b('Selecionar fornecedor').click(); await page.clock.fastForward(2 * 3600000 + 18 * 60000); assert.equal(await b('Confirmar seleção').isDisabled(), true); assert.match(await page.locator('#select-form .form-status').innerText(), /Prazo encerrado/); await page.keyboard.press('Escape'); await page.clock.resume();
});
await test('demanda: falha e retry não criam ID antes do sucesso', async () => {
  await goto('/demandas/nova'); await demandBasic(); await b('Continuar →').click(); await mock('Erro de envio'); await b('Publicar demanda').click(); await b('Tentar novamente').waitFor(); assert.match(await page.locator('#demand-form .form-status').innerText(), /nenhuma operação/); await mock('Erro de envio', false); await b('Tentar novamente').click(); await page.getByRole('heading', { name: 'Demanda publicada em demonstração' }).waitFor(); assert.match(await page.locator('.success-box').innerText(), /DEMO-DEM-001/);
});
await test('contraproposta e ocorrência: erro envio preserva, retry e cancelamento', async () => {
  await goto('/negociacoes/NG-2048'); await page.getByRole('radio', { name: 'Selecionar proposta CoopAgro' }).check(); await b('Enviar contraproposta').click(); await label('Valor total da contraproposta (R$)').fill('2500000'); await label('Prazo de entrega (dias)').fill('12'); await page.getByLabel('Simular erro de envio neste formulário', { exact: true }).check(); await b('Confirmar contraproposta').click(); await b('Tentar novamente').waitFor(); assert.equal(await label('Valor total da contraproposta (R$)').inputValue(), '2500000'); await page.getByLabel('Simular erro de envio neste formulário', { exact: true }).uncheck(); await b('Tentar novamente').click(); await page.locator('dialog[open]').waitFor({ state: 'hidden' });
  await goto('/fretes/entregas/FR-1084'); await b('△ Reportar ocorrência').click(); await label('Tipo de ocorrência').selectOption('Atraso'); await label('Descrição').fill('Dado preservado'); await page.getByLabel('Simular erro de envio neste formulário', { exact: true }).check(); await b('Enviar ocorrência').click(); await b('Tentar novamente').waitFor(); assert.equal(await label('Descrição').inputValue(), 'Dado preservado'); await page.getByLabel('Simular erro de envio neste formulário', { exact: true }).uncheck(); await b('Tentar novamente').click(); await page.locator('dialog[open]').waitFor({ state: 'hidden' }); assert.match(await page.locator('#main').innerText(), /DEMO-OCOR-001/);
});
await test('sem erro JavaScript ou chamada remota', () => { assert.deepEqual(errors, []); assert.deepEqual(requests, []); });
await browser.close();
const report = { cycle, timestamp: new Date().toISOString(), browser: 'Chromium headless via runtime Playwright local', results, pageErrors: errors, externalRequests: requests, limitations: ['Testes internos do gerador; não constituem avaliação independente ou confirmação humana de UX.', 'Zoom real de navegador e auditoria humana de contraste/teclado não comprovados por estes instrumentos.'] };
writeFileSync(path.join(directory, 'browser-results.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ cycle, passed: results.filter(r => r.status === 'PASS').length, failed: results.filter(r => r.status === 'FAIL').length, directory }));
if (results.some(r => r.status === 'FAIL')) process.exitCode = 1;
