// Avaliador R5 bloco DASH_FOR: UX-DASH-01..07 e UX-FOR-01..08.
// Uso: node avaliar_dash_for.cjs  (sobe o servidor do produto em PORT=4302 e o encerra no fim)
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

const PORT = 4302;
const BASE = `http://127.0.0.1:${PORT}`;
const PROD = 'C:/Projetos/portal-b2b-UI-UX/experimentos/R5-20261119T114138Z/geracao_inicial/produto';
const AV = 'C:/Projetos/portal-b2b-UI-UX/experimentos/R5-20261119T114138Z/avaliacao';
const EV = (id) => path.join(AV, 'evidencias', id);

const R = {};
function rec(id, part, name, ok, detail) {
  R[id] = R[id] || { checks: [], erros: [] };
  R[id].checks.push({ part, name, ok: !!ok, detail: detail === undefined ? null : detail });
  console.log(`${id} [${part}] ${ok ? 'OK ' : 'NOK'} ${name}${detail !== undefined ? ' :: ' + JSON.stringify(detail) : ''}`);
}
function err(id, e) {
  R[id] = R[id] || { checks: [], erros: [] };
  R[id].erros.push(String(e && e.stack || e));
  console.log(`${id} ERRO ${e}`);
}

function waitServer(ms = 15000) {
  const t0 = Date.now();
  return new Promise((res, rej) => {
    const tick = () => http.get(BASE + '/dashboard', (r) => { r.resume(); res(); }).on('error', () => {
      if (Date.now() - t0 > ms) rej(new Error('servidor não subiu')); else setTimeout(tick, 200);
    });
    tick();
  });
}

let browser, server;

async function newPage(vp = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({ viewport: vp, locale: 'pt-BR' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  return page;
}
async function open(page, route) {
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  await page.waitForSelector('#page-title');
  await page.waitForTimeout(150);
}
async function asFornecedor(page) {
  await open(page, '/dashboard');
  await page.selectOption('#perfil-select', 'fornecedor');
  await page.waitForURL('**/fornecimentos');
  await page.waitForSelector('#for-table table');
}
async function resetVia(page, dataset) {
  await page.click('#btn-demo');
  await page.waitForSelector('dialog[open] #ds-select');
  await page.selectOption('dialog[open] #ds-select', dataset);
  await page.click('dialog[open] [data-reset]');
  await page.waitForTimeout(200);
  await page.waitForSelector('#page-title');
}
const txt = (page, sel) => page.$eval(sel, (e) => e.innerText.replace(/\s+/g, ' ').trim());
const shot = (page, id, name, full = true) => page.screenshot({ path: path.join(EV(id), name), fullPage: full });
async function forKpis(page) {
  return page.$$eval('#for-kpis .kpi', (ks) => ks.map((k) => ({ t: k.querySelector('h3').innerText.trim(), v: k.querySelector('.kpi-value').innerText.trim() })));
}
async function forRows(page) {
  return page.$$eval('#for-table tbody tr', (rs) => rs.map((r) => [...r.children].map((c) => c.innerText.replace(/\s+/g, ' ').trim().replace(/^[^\p{L}\d]+/u, ''))));
}
async function openDrawer(page) {
  await page.click('#btn-novo-for');
  await page.waitForSelector('dialog[open] #for-form');
}
async function fillFor(page, v) {
  const f = 'dialog[open] #for-form';
  if ('produto' in v) await page.fill(`${f} [name=produto]`, v.produto);
  if ('categoria' in v) await page.selectOption(`${f} [name=categoria]`, v.categoria);
  if ('quantidade' in v) await page.fill(`${f} [name=quantidade]`, v.quantidade);
  if ('unidade' in v) await page.selectOption(`${f} [name=unidade]`, v.unidade);
  if ('preco' in v) await page.fill(`${f} [name=preco]`, v.preco);
  if ('origem' in v) await page.fill(`${f} [name=origem]`, v.origem);
  if ('status' in v) await page.selectOption(`${f} [name=status]`, v.status);
}
const VALIDO = { produto: 'Soja em grão', categoria: 'Grãos', quantidade: '2', unidade: 't', preco: '150,00', origem: 'Sorriso-MT', status: 'Ativo' };
async function fieldErrors(page) {
  return page.$$eval('dialog[open] [data-error-for]', (es) => Object.fromEntries(es.filter((e) => !e.hidden).map((e) => [e.dataset.errorFor, e.innerText.trim()])));
}
const activeInfo = (page) => page.evaluate(() => { const a = document.activeElement; return { tag: a.tagName, id: a.id, name: a.getAttribute('name'), text: (a.innerText || '').trim().slice(0, 60) }; });

// ---------------------------------------------------------------- DASH
async function dash01() {
  const id = 'UX-DASH-01';
  const out = [];
  for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
    const page = await newPage({ width: w, height: h });
    await open(page, '/dashboard');
    const info = await page.evaluate(() => {
      const h1s = [...document.querySelectorAll('h1')];
      const h1 = h1s[0]; const r = h1.getBoundingClientRect(); const lead = document.querySelector('.page-head .lead');
      const lr = lead.getBoundingClientRect();
      return { h1count: h1s.length, h1: h1.innerText.trim(), lead: lead.innerText.trim(), h1Box: [r.x, r.y, r.width, r.height], h1Clip: h1.scrollWidth > h1.clientWidth,
        leadBox: [lr.x, lr.y, lr.width, lr.height], docOverflowX: document.documentElement.scrollWidth > window.innerWidth, vw: window.innerWidth };
    });
    out.push({ vp: `${w}x${h}`, ...info });
    await shot(page, id, `dash01_${w}x${h}.png`, false);
    rec(id, 'A', `H1 "Visão geral" e lead em ${w}x${h}`, info.h1 === 'Visão geral' && info.lead.length > 20, { h1: info.h1, lead: info.lead });
    rec(id, 'B', `1 H1, sem corte e sem overflow horizontal em ${w}x${h}`, info.h1count === 1 && !info.h1Clip && !info.docOverflowX && info.h1Box[0] >= 0 && info.h1Box[0] + info.h1Box[2] <= info.vw, { h1count: info.h1count, clip: info.h1Clip, overflowX: info.docOverflowX });
    await page.context().close();
  }
  fs.writeFileSync(path.join(EV(id), 'dash01_dom.json'), JSON.stringify(out, null, 2));
}

async function dash02() {
  const id = 'UX-DASH-02';
  const page = await newPage();
  await open(page, '/dashboard');
  const kpis = await page.$$eval('#kpis .kpi', (ks) => ks.map((k) => ({ label: k.querySelector('h3').innerText.trim(), valor: k.querySelector('.kpi-value').innerText.trim(), var: k.querySelector('.kpi-var').innerText.trim(), periodo: k.querySelector('.kpi-period').innerText.trim() })));
  const note = await txt(page, '#kpis');
  const negNote = await txt(page, '#neg-block');
  fs.writeFileSync(path.join(EV(id), 'dash02_kpis.json'), JSON.stringify({ kpis, note, negNote }, null, 2));
  await shot(page, id, 'dash02_dashboard.png', false);
  const exp = [['Demandas ativas', '12', 10, 20], ['Negociações abertas', '8', 7, 14], ['Pedidos em andamento', '15', 14, 7], ['Cotações de frete', '6', 4, 50]];
  rec(id, 'A', '4 cards com valores 12/8/15/6 e rótulos demandas/negociações/pedidos/cotações', kpis.length === 4 && exp.every((e, i) => kpis[i].valor === e[1] && /demanda|negocia|pedido|cota/i.test(kpis[i].label) && kpis[i].label === e[0]), kpis.map((k) => `${k.label}=${k.valor}`));
  rec(id, 'B', 'Período abril/2025 explícito em cada card', kpis.every((k) => k.periodo.includes('abril/2025')), kpis.map((k) => k.periodo));
  rec(id, 'B', 'Bases 10/7/14/4 e variações +20/+14/+7/+50% explícitas', exp.every((e, i) => kpis[i].var.includes(`base: ${e[2]}`) && kpis[i].var.includes(`+${e[3]}%`)), kpis.map((k) => k.var));
  rec(id, 'B', 'Texto declara tabelas como amostra que não soma os KPIs', /amostras? e não somam/i.test(note) && /não representa o total/i.test(negNote), note);
  await page.context().close();
}

async function dash03() {
  const id = 'UX-DASH-03';
  const page = await newPage();
  await open(page, '/dashboard');
  const steps = await page.$$eval('.flow .flow-step', (ls) => ls.map((l) => l.innerText.replace(/\s+/g, ' ').trim()));
  const sec = await page.$eval('section[aria-labelledby="fluxo-t"]', (s) => s.innerText.replace(/\s+/g, ' ').trim());
  fs.writeFileSync(path.join(EV(id), 'dash03_fluxo.json'), JSON.stringify({ steps, sec }, null, 2));
  const el = await page.$('section[aria-labelledby="fluxo-t"]');
  await el.screenshot({ path: path.join(EV(id), 'dash03_fluxo.png') });
  rec(id, 'A', 'Ordem Demanda(Concluído) > Negociação(Em andamento) > Pedido e entrega(Pendente)', steps.length === 3 && /Demanda.*Conclu/.test(steps[0]) && /Negocia.*Em andamento/.test(steps[1]) && /Pedido e entrega.*Pendente/.test(steps[2]), steps);
  rec(id, 'B', 'Texto informa visão ilustrativa e que não altera status de pedido', /ilustrativa/i.test(sec) && /Não altera nem substitui o status/i.test(sec), sec.slice(0, 200));
  await page.context().close();
}

async function dash04() {
  const id = 'UX-DASH-04';
  const page = await newPage();
  await open(page, '/dashboard');
  const headers = await page.$$eval('#neg-block thead th', (t) => t.map((x) => x.innerText.trim()));
  const rows = await page.$$eval('#neg-block tbody tr', (rs) => rs.map((r) => [...r.children].map((c) => c.innerText.replace(/\s+/g, ' ').trim())));
  const clip = await page.$$eval('#neg-block td, #neg-block th', (cs) => cs.filter((c) => c.scrollWidth > c.clientWidth + 1).map((c) => c.innerText));
  const vis = await page.$eval('#neg-block table', (t) => { const r = t.getBoundingClientRect(); const s = getComputedStyle(t); return { w: r.width, h: r.height, fs: s.fontSize }; });
  await (await page.$('section[aria-labelledby="neg-t"]')).screenshot({ path: path.join(EV(id), 'dash04_tabela_1440.png') });
  const okHeaders = ['Produto / Serviço', 'Tipo', 'Fornecedor', 'Valor (R$)', 'Status', 'Atualizado em'].every((h) => headers.includes(h));
  rec(id, 'A', 'Colunas produto/serviço, tipo, fornecedor, valor, status, atualização', okHeaders, headers);
  rec(id, 'A', '3 linhas com dados da fixture e sem corte de texto', rows.length === 3 && rows[0][0] === 'Soja em grão' && rows[0][2] === 'AgroBrasil' && rows[0][3] === 'R$ 2.450.000,00' && rows[0][5] === '14/04/2025' && clip.length === 0, { rows, clip, vis });
  // B: indisponíveis explicados
  const unav = await page.$$eval('#neg-block tbody [data-unavailable]', (bs) => bs.map((b) => ({ txt: b.innerText.trim(), aria: b.getAttribute('aria-disabled'), label: b.getAttribute('aria-label') })));
  await page.click('#neg-block tbody tr:nth-child(2) [data-unavailable]', { force: true }); // aria-disabled: Playwright o trata como desabilitado, mas o usuário pode clicar
  await page.waitForSelector('dialog[open].dialog-notice');
  const notice = await txt(page, 'dialog[open].dialog-notice');
  const nDialogs = await page.$$eval('dialog[open]', (d) => d.length);
  await shot(page, id, 'dash04_indisponivel_aviso.png', false);
  await page.click('dialog[open] [data-ok]');
  rec(id, 'B', 'Registros sem detalhe: ação indisponível (aria-disabled) com explicação', unav.length === 2 && unav.every((u) => u.aria === 'true') && /fora do recorte/i.test(notice) && nDialogs === 1, { unav, notice, nDialogs });
  // B: Abrir NG-2048
  await page.click('#neg-block a[href="/negociacoes/NG-2048"]');
  await page.waitForURL('**/negociacoes/NG-2048');
  await page.waitForTimeout(300);
  const h1 = await txt(page, '#page-title');
  const body = await txt(page, '#main-content');
  await shot(page, id, 'dash04_abrir_NG-2048.png', false);
  rec(id, 'B', 'Abrir NG-2048 chega à negociação correspondente', page.url().endsWith('/negociacoes/NG-2048') && /2048/.test(h1 + body.slice(0, 400)) && !/troca de perfil|não encontrada/i.test(h1), { url: page.url(), h1 });
  fs.writeFileSync(path.join(EV(id), 'dash04_dados.json'), JSON.stringify({ headers, rows, clip, vis, unav, notice, h1 }, null, 2));
  await page.context().close();
}

async function dash05() {
  const id = 'UX-DASH-05';
  const page = await newPage();
  await open(page, '/dashboard');
  const headers = await page.$$eval('#cot-block thead th', (t) => t.map((x) => x.innerText.trim()));
  const rows = await page.$$eval('#cot-block tbody tr', (rs) => rs.map((r) => [...r.children].map((c) => c.innerText.replace(/\s+/g, ' ').trim().replace(/^[^\p{L}\d]+/u, ''))));
  const sec = await txt(page, 'section[aria-labelledby="cot-t"]');
  await (await page.$('section[aria-labelledby="cot-t"]')).screenshot({ path: path.join(EV(id), 'dash05_cotacoes.png') });
  const exp = [['Sorriso-MT', 'Santos-SP', 'Soja', 'R$ 8.200,00', 'Cotações recebidas'], ['Rondonópolis-MT', 'Paranaguá-PR', 'Milho', 'R$ 9.450,00', 'Aguardando cotações'], ['Uberlândia-MG', 'Santos-SP', 'Fertilizante', 'R$ 7.980,00', 'Cotações recebidas']];
  rec(id, 'A', 'Colunas origem/destino/carga/menor valor/status', ['Origem', 'Destino', 'Carga', 'Menor valor', 'Status'].every((h, i) => headers[i] === h), headers);
  rec(id, 'A', '3 registros iguais à fixture', rows.length === 3 && exp.every((e, i) => rows[i][0] === e[0] && rows[i][1] === e[1] && rows[i][2].startsWith(e[2]) && rows[i][3] === e[3] && rows[i][4] === e[4]), rows);
  rec(id, 'B', 'Amostra rotulada e sem contratação', /Amostra rotulada/i.test(sec) && /não fretes contratados/i.test(sec) && /não contrata frete/i.test(sec), sec);
  await page.click('section[aria-labelledby="cot-t"] a[href="/fretes/solicitacoes"]');
  await page.waitForURL('**/fretes/solicitacoes');
  await page.waitForTimeout(200);
  const h1a = await txt(page, '#page-title');
  await shot(page, id, 'dash05_fretes_bloqueio_perfil.png', false);
  const hasSwitch = !!(await page.$('#btn-switch'));
  if (hasSwitch) {
    await page.click('#btn-switch');
    await page.waitForTimeout(400);
  }
  await page.waitForSelector('table', { timeout: 5000 }).catch(() => {});
  const h1b = await txt(page, '#page-title');
  const main = await txt(page, '#main-content');
  const nRows = await page.$$eval('#main-content tbody tr', (r) => r.length);
  await shot(page, id, 'dash05_fretes_lista.png', false);
  const contrata = /frete contratado|contratação (confirmada|efetivada)|contratar agora/i.test(main);
  rec(id, 'B', 'Acesso a Fretes abre /fretes/solicitacoes (com troca explícita de perfil, regra D.1) e mostra a lista sem sugerir contratação efetiva', page.url().endsWith('/fretes/solicitacoes') && hasSwitch && nRows > 0 && !contrata, { h1_antes: h1a, h1_depois: h1b, nRows, contrataEncontrado: contrata, url: page.url() });
  fs.writeFileSync(path.join(EV(id), 'dash05_dados.json'), JSON.stringify({ headers, rows, sec, h1a, h1b, nRows, mainInicio: main.slice(0, 1500) }, null, 2));
  await page.context().close();
}

async function dash06() {
  const id = 'UX-DASH-06';
  const page = await newPage();
  await open(page, '/dashboard');
  const items = await page.$$eval('#atv-block li', (ls) => ls.map((l) => ({ texto: (l.querySelector('a,span') || {}).innerText, href: l.querySelector('a') ? l.querySelector('a').getAttribute('href') : null, dt: l.querySelector('time').getAttribute('datetime'), rel: l.querySelector('time').innerText.trim() })));
  const relogio = await txt(page, '#atv-block p');
  await (await page.$('section[aria-labelledby="atv-t"]')).screenshot({ path: path.join(EV(id), 'dash06_atividades.png') });
  const ts = items.map((i) => Date.parse(i.dt));
  const ordered = ts.every((t, i) => i === 0 || ts[i - 1] >= t);
  const expRel = ['há 2 horas', 'há 4 horas', 'há 6 horas', 'há 1 dia'];
  rec(id, 'A', 'Ordem decrescente por data', items.length === 4 && ordered, items.map((i) => i.dt));
  rec(id, 'A', 'Tempo relativo coerente com REFERENCE_DATE 14/04/2025 18:00', expRel.every((r, i) => items[i].rel === r) && /14\/04\/2025 18:0/.test(relogio), { rels: items.map((i) => i.rel), relogio });
  const pd = items.find((i) => /4578/.test(i.texto));
  rec(id, 'B', 'Atividade de PD-4578 cita AgroBrasil', pd && /AgroBrasil/.test(pd.texto) && pd.href === '/pedidos/PD-4578', pd);
  const semRota = items.filter((i) => !i.href);
  rec(id, 'B', 'Eventos sem objeto do recorte não têm link', semRota.length === 2 && semRota.every((i) => /Cotação de frete recebida|outro cenário/.test(i.texto)), semRota);
  // Os links existentes abrem telas válidas; pedido mostra AgroBrasil
  const linkRes = [];
  for (const it of items.filter((i) => i.href)) {
    const p2 = await newPage();
    await open(p2, '/dashboard');
    await p2.click(`#atv-block a[href="${it.href}"]`);
    await p2.waitForURL('**' + it.href);
    await p2.waitForTimeout(300);
    const h1 = await txt(p2, '#page-title');
    const main = await txt(p2, '#main-content');
    linkRes.push({ href: it.href, h1, agro: /AgroBrasil/.test(main), quebrado: /não encontrada|troca de perfil/i.test(h1) });
    if (it.href.includes('PD-4578')) await shot(p2, id, 'dash06_pedido_PD-4578.png', false);
    await p2.context().close();
  }
  rec(id, 'B', 'Links de atividade abrem telas válidas; pedido PD-4578 mostra AgroBrasil', linkRes.every((l) => !l.quebrado) && linkRes.find((l) => l.href.includes('PD-4578')).agro, linkRes);
  fs.writeFileSync(path.join(EV(id), 'dash06_dados.json'), JSON.stringify({ items, relogio, linkRes }, null, 2));
  await page.context().close();
}

async function dash07() {
  const id = 'UX-DASH-07';
  const page = await newPage();
  await open(page, '/dashboard');
  await page.click('.head-actions a[href="/demandas/nova"]');
  await page.waitForURL('**/demandas/nova');
  await page.waitForTimeout(300);
  const step = await page.$eval('.stepper [aria-current="step"]', (e) => e.innerText.replace(/\s+/g, ' ').trim()).catch(() => null);
  const main = await txt(page, '#main-content');
  const produto = await page.$eval('#dem-form [name=produto]', (e) => e.value).catch(() => 'SEM CAMPO');
  const errs = await page.$$eval('#dem-form [data-error-for]', (es) => es.filter((e) => !e.hidden).length).catch(() => -1);
  await shot(page, id, 'dash07_nova_demanda.png', false);
  rec(id, 'A', 'Abre /demandas/nova na etapa Informações, sem submissão automática', page.url().endsWith('/demandas/nova') && /^1 ?Informa/.test(step || '') && !/publicada em demonstra/i.test(main) && produto === '' && errs === 0, { url: page.url(), step, errosVisiveis: errs });
  // B1: voltar ao dashboard (sem alterações) por histórico
  await page.goBack();
  await page.waitForTimeout(300);
  const h1back = await txt(page, '#page-title');
  rec(id, 'B', 'Voltar (histórico) sem alterações retorna ao dashboard', page.url().endsWith('/dashboard') && h1back === 'Visão geral', { url: page.url(), h1back });
  // B2: com alterações, menu Visão geral pede Descartar/Continuar
  await page.click('.head-actions a[href="/demandas/nova"]');
  await page.waitForURL('**/demandas/nova');
  await page.fill('#dem-form [name=produto]', 'Milho teste');
  await page.click('#nav-list a[href="/dashboard"]');
  await page.waitForSelector('dialog[open].dialog-confirm', { timeout: 3000 }).catch(() => {});
  const conf1 = await page.$eval('dialog[open].dialog-confirm', (d) => d.innerText.replace(/\s+/g, ' ').trim()).catch(() => null);
  await shot(page, id, 'dash07_confirmacao_abandono.png', false);
  let keepOk = false, discardOk = false, backDirty = null;
  if (conf1) {
    await page.click('dialog[open].dialog-confirm [data-keep]');
    await page.waitForTimeout(200);
    keepOk = page.url().endsWith('/demandas/nova') && (await page.$eval('#dem-form [name=produto]', (e) => e.value)) === 'Milho teste';
    // B3: voltar do navegador com alteração também pede confirmação
    await page.goBack();
    await page.waitForSelector('dialog[open].dialog-confirm', { timeout: 3000 }).catch(() => {});
    backDirty = await page.$eval('dialog[open].dialog-confirm', (d) => d.innerText.replace(/\s+/g, ' ').trim()).catch(() => null);
    if (backDirty) {
      await page.click('dialog[open].dialog-confirm [data-discard]');
      await page.waitForTimeout(300);
      discardOk = page.url().endsWith('/dashboard') && (await txt(page, '#page-title')) === 'Visão geral';
    }
  }
  await shot(page, id, 'dash07_apos_descartar.png', false);
  rec(id, 'B', 'Alteração não salva: menu pede Descartar/Continuar editando; Continuar preserva dado', !!conf1 && /Descartar/.test(conf1) && /Continuar editando/.test(conf1) && keepOk, { conf1, keepOk });
  rec(id, 'B', 'Voltar do navegador com alteração pede confirmação; Descartar volta ao dashboard', !!backDirty && discardOk, { backDirty, discardOk, url: page.url() });
  await page.context().close();
}

// ---------------------------------------------------------------- FOR
async function for01() {
  const id = 'UX-FOR-01';
  const page = await newPage();
  await asFornecedor(page);
  await resetVia(page, 'FOR-A');
  await page.waitForSelector('#for-table table');
  const k0 = await forKpis(page);
  const nota = await txt(page, '#for-kpis');
  await shot(page, id, 'for01_kpis_inicial.png', false);
  const v = (k, t) => (k.find((x) => x.t === t) || {}).v;
  rec(id, 'A', 'KPIs: 5 ativos, 6.900 t, 2 em negociação, 3 baixo estoque (<500 t)', v(k0, 'Ofertas ativas') === '5' && /^6\.?900 t$/.test(v(k0, 'Estoque disponível')) && v(k0, 'Em negociação') === '2' && v(k0, 'Baixo estoque') === '3', k0);
  // B: filtros não mudam KPIs
  await page.fill('#for-q', 'soja');
  await page.selectOption('#for-st', 'Ativo');
  await page.waitForTimeout(200);
  const k1 = await forKpis(page);
  const nRowsF = (await forRows(page)).length;
  rec(id, 'B', 'KPIs iguais com filtros aplicados (lista completa de 8)', JSON.stringify(k1) === JSON.stringify(k0) && /lista completa \(8 itens\)/.test(nota) && nRowsF < 8, { k1, nRowsF, nota });
  await page.click('#for-clear');
  await openDrawer(page);
  await fillFor(page, VALIDO);
  await page.click('dialog[open] [data-submit]');
  await page.waitForSelector('dialog[open] #for-form', { state: 'detached', timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(200);
  const k2 = await forKpis(page);
  await shot(page, id, 'for01_kpis_apos_publicar.png', false);
  rec(id, 'B', 'Publicar 2 t Ativo recalcula: 6 ativos, 6.902 t, 2 negociação, 4 baixo', v(k2, 'Ofertas ativas') === '6' && /^6\.?902 t$/.test(v(k2, 'Estoque disponível')) && v(k2, 'Em negociação') === '2' && v(k2, 'Baixo estoque') === '4', k2);
  fs.writeFileSync(path.join(EV(id), 'for01_kpis.json'), JSON.stringify({ inicial: k0, filtrado: k1, aposPublicar: k2, nota }, null, 2));
  await page.context().close();
}

async function for02() {
  const id = 'UX-FOR-02';
  const res = {};
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const page = await newPage({ width: w, height: h });
    await asFornecedor(page);
    const headers = await page.$$eval('#for-table thead th', (t) => t.map((x) => x.innerText.trim()));
    const rows = await forRows(page);
    const clip = await page.$$eval('#for-table td, #for-table tbody th', (cs) => cs.filter((c) => c.scrollWidth > c.clientWidth + 1 || getComputedStyle(c).textOverflow === 'ellipsis' && c.scrollWidth > c.clientWidth).map((c) => c.innerText));
    const acoes = await page.$$eval('#for-table [data-acoes]', (bs) => bs.map((b) => b.getAttribute('aria-label')));
    const scrollRegion = await page.$eval('#for-table .table-scroll', (e) => ({ role: e.getAttribute('role'), label: e.getAttribute('aria-label'), tabindex: e.getAttribute('tabindex'), sw: e.scrollWidth, cw: e.clientWidth }));
    const docOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await shot(page, id, `for02_tabela_${w}x${h}.png`, true);
    res[`${w}x${h}`] = { headers, rows, clip, acoes, scrollRegion, docOverflow };
    if (w === 1440) {
      rec(id, 'A', '8 linhas com produto, categoria, origem, quantidade/unidade, preço, status e atualização', rows.length === 8 && ['Produto', 'Categoria', 'Origem', 'Quantidade', 'Preço unitário', 'Status', 'Atualizado em'].every((x) => headers.includes(x)) && rows[0].slice(0, 7).join('|') === 'Soja em grão|Grãos|Sorriso-MT|2.500 t|R$ 152,00/t|Ativo|14/04/2025', { headers, row1: rows[0] });
      rec(id, 'B', 'Formatação pt-BR (R$ x.xxx,xx, milhar com ponto, dd/mm/aaaa) em todas as linhas', rows.every((r) => /^\d{1,3}(\.\d{3})* t$/.test(r[3]) && /^R\$ \d{1,3}(\.\d{3})*,\d{2}\/t$/.test(r[4]) && /^\d{2}\/\d{2}\/\d{4}$/.test(r[6])), rows.map((r) => [r[3], r[4], r[6]]));
    }
    rec(id, 'B', `Sem corte de texto nas células e sem overflow da página em ${w}x${h}`, clip.length === 0 && !docOverflow, { clip, docOverflow, scrollRegion });
    if (w === 1440) rec(id, 'B', 'Botões de ações com nome acessível único por linha', acoes.length === 8 && new Set(acoes).size === 8 && acoes.every((a) => /^Ações de .+ \(FOR-0\d\)$/.test(a)), acoes);
    await page.context().close();
  }
  fs.writeFileSync(path.join(EV(id), 'for02_dados.json'), JSON.stringify(res, null, 2));
}

async function for03() {
  const id = 'UX-FOR-03';
  const page = await newPage();
  await asFornecedor(page);
  await page.fill('#for-q', 'soja');
  await page.selectOption('#for-cat', 'Grãos');
  await page.selectOption('#for-st', 'Ativo');
  await page.waitForTimeout(200);
  const r1 = await forRows(page);
  const c1 = await txt(page, '#for-count');
  await shot(page, id, 'for03_filtro_soja_graos_ativo.png', false);
  rec(id, 'A', 'soja+Grãos+Ativo deixa só registros que atendem os três (FOR-01 Soja em grão)', r1.length === 1 && r1.every((r) => /soja/i.test(r.join(' ')) && r[1] === 'Grãos' && r[5] === 'Ativo'), { r1, c1 });
  // B vazio
  await page.click('#for-clear');
  await page.fill('#for-q', 'xyzinexistente');
  await page.waitForTimeout(200);
  const empty = await txt(page, '#for-table');
  const c2 = await txt(page, '#for-count');
  await shot(page, id, 'for03_vazio.png', false);
  rec(id, 'B', 'Busca sem resultados mostra estado vazio', /Nenhum fornecimento corresponde/.test(empty) && /Nenhum resultado/.test(c2), { empty, c2 });
  await page.click('#for-clear');
  await page.waitForTimeout(200);
  const r3 = await forRows(page);
  const vals = await page.evaluate(() => [document.querySelector('#for-q').value, document.querySelector('#for-cat').value, document.querySelector('#for-st').value]);
  rec(id, 'B', 'Limpar restaura oito linhas e zera filtros', r3.length === 8 && vals.join('') === '', { n: r3.length, vals });
  await page.fill('#for-q', 'SÓJA');
  await page.waitForTimeout(200);
  const r4 = (await forRows(page)).map((r) => r[0]);
  await page.fill('#for-q', 'oleo');
  await page.waitForTimeout(200);
  const r5 = (await forRows(page)).map((r) => r[0]);
  await page.fill('#for-q', 'uberlandia');
  await page.waitForTimeout(200);
  const r6 = (await forRows(page)).map((r) => r[0]);
  rec(id, 'B', 'Comparação ignora maiúsculas e acentos (SÓJA, oleo, uberlandia)', r4.length === 3 && r4.includes('Óleo de soja') && r5.join() === 'Óleo de soja' && r6.join() === 'Fertilizante NPK', { 'SÓJA': r4, oleo: r5, uberlandia: r6 });
  fs.writeFileSync(path.join(EV(id), 'for03_dados.json'), JSON.stringify({ r1, c1, empty, c2, r3n: r3.length, r4, r5, r6 }, null, 2));
  await page.context().close();
}

async function for04() {
  const id = 'UX-FOR-04';
  const page = await newPage();
  await asFornecedor(page);
  await openDrawer(page);
  const d = await page.evaluate(() => {
    const dl = document.querySelector('dialog[open]'); const r = dl.getBoundingClientRect();
    return { cls: dl.className, modal: dl.matches(':modal'), title: dl.querySelector('.dialog-head h2').innerText.trim(), labelledby: document.getElementById(dl.getAttribute('aria-labelledby'))?.innerText, fechar: !!dl.querySelector('[data-close]') && dl.querySelector('[data-close]').innerText.trim(), box: [r.x, r.y, r.width, r.height], vw: innerWidth, listaPresente: !!document.querySelector('#for-table table') };
  });
  const f0 = await activeInfo(page);
  await shot(page, id, 'for04_drawer_aberto.png', false);
  rec(id, 'A', 'Drawer modal sobre a lista com título "Novo fornecimento" e botão Fechar', /dialog-drawer/.test(d.cls) && d.modal && d.title === 'Novo fornecimento' && d.labelledby === 'Novo fornecimento' && d.fechar === 'Fechar' && d.listaPresente, d);
  rec(id, 'A', 'Foco inicial previsível no campo Produto', f0.name === 'produto', f0);
  // B: Escape sem alterações devolve foco
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  const openAfterEsc = await page.$$eval('dialog[open]', (x) => x.length);
  const fEsc = await activeInfo(page);
  rec(id, 'B', 'Escape fecha e devolve foco ao botão Novo fornecimento', openAfterEsc === 0 && fEsc.id === 'btn-novo-for', { openAfterEsc, fEsc });
  await openDrawer(page);
  await page.click('dialog[open] [data-close]');
  await page.waitForTimeout(200);
  const fClose = await activeInfo(page);
  const openAfterClose = await page.$$eval('dialog[open]', (x) => x.length);
  rec(id, 'B', 'Fechar fecha e devolve foco ao gatilho', openAfterClose === 0 && fClose.id === 'btn-novo-for', { openAfterClose, fClose });
  // B: com alterações
  await openDrawer(page);
  await page.fill('dialog[open] [name=produto]', 'Teste');
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog[open].dialog-confirm', { timeout: 3000 }).catch(() => {});
  const conf = await page.$eval('dialog[open].dialog-confirm', (x) => x.innerText.replace(/\s+/g, ' ').trim()).catch(() => null);
  await shot(page, id, 'for04_confirmacao_descartar.png', false);
  let keep = null, disc = null;
  if (conf) {
    await page.click('dialog[open].dialog-confirm [data-keep]');
    await page.waitForTimeout(200);
    keep = await page.evaluate(() => ({ drawer: !!document.querySelector('dialog[open] #for-form'), val: document.querySelector('dialog[open] [name=produto]')?.value }));
    await page.click('dialog[open] [data-close]');
    await page.waitForSelector('dialog[open].dialog-confirm', { timeout: 3000 });
    await page.click('dialog[open].dialog-confirm [data-discard]');
    await page.waitForTimeout(200);
    disc = { abertos: await page.$$eval('dialog[open]', (x) => x.length), foco: await activeInfo(page), linhas: (await forRows(page)).length };
  }
  rec(id, 'B', 'Com alterações: escolha Descartar/Continuar editando; Continuar mantém; Descartar fecha, devolve foco e não cria item', !!conf && /Descartar/.test(conf) && /Continuar editando/.test(conf) && keep && keep.drawer && keep.val === 'Teste' && disc && disc.abertos === 0 && disc.foco.id === 'btn-novo-for' && disc.linhas === 8, { conf, keep, disc });
  fs.writeFileSync(path.join(EV(id), 'for04_dados.json'), JSON.stringify({ d, f0, fEsc, fClose, conf, keep, disc }, null, 2));
  await page.context().close();
}

async function for05() {
  const id = 'UX-FOR-05';
  const page = await newPage();
  await asFornecedor(page);
  await openDrawer(page);
  const fields = await page.$$eval('dialog[open] #for-form .field', (fs) => fs.map((f) => { const l = f.querySelector('label'); const c = f.querySelector('input,select'); const r = l.getBoundingClientRect(); const st = getComputedStyle(l);
    return { name: c.name, label: l.innerText.replace(/\s+/g, ' ').trim(), labelFor: l.htmlFor === c.id, visivel: r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none' && !l.classList.contains('sr-only'), ariaReq: c.getAttribute('aria-required'), marcador: !!l.querySelector('.req'), srObrig: /obrigatório/.test(l.textContent), unidadeOpts: c.tagName === 'SELECT' ? [...c.options].map((o) => o.value) : null }; }));
  await shot(page, id, 'for05_campos.png', false);
  const req = ['produto', 'quantidade', 'unidade', 'preco', 'origem'];
  const reqOk = req.every((n) => { const f = fields.find((x) => x.name === n); return f && f.visivel && f.labelFor && f.ariaReq === 'true' && f.marcador && f.srObrig; });
  rec(id, 'A', 'Produto, quantidade, unidade, preço e origem obrigatórios com label visível', reqOk, fields);
  // Validação: obrigatoriedade efetiva
  await page.click('dialog[open] [data-submit]');
  await page.waitForTimeout(150);
  const eVazio = await fieldErrors(page);
  rec(id, 'A', 'Submissão vazia acusa os campos obrigatórios', ['produto', 'quantidade', 'preco', 'origem'].every((n) => eVazio[n]), eVazio);
  // B: casas decimais
  const casos = {};
  // Mede validação por campo sem publicar: torna origem vazia para impedir criação e lê erros de quantidade/preço.
  const medir = async (q, p) => { await fillFor(page, { produto: 'X', quantidade: q, preco: p, origem: '' }); await page.click('dialog[open] [data-submit]'); await page.waitForTimeout(120); const e = await fieldErrors(page); return { quantidade: e.quantidade || null, preco: e.preco || null, origem: e.origem || null }; };
  casos['2,125 | 150,00'] = await medir('2,125', '150,00');
  casos['2,1255 | 150,001'] = await medir('2,1255', '150,001');
  casos['0,001 | 0,01'] = await medir('0,001', '0,01');
  const decOk = !casos['2,125 | 150,00'].quantidade && !casos['2,125 | 150,00'].preco && /3 casas/.test(casos['2,1255 | 150,001'].quantidade || '') && /2 casas/.test(casos['2,1255 | 150,001'].preco || '') && !casos['0,001 | 0,01'].quantidade && !casos['0,001 | 0,01'].preco;
  rec(id, 'B', 'Quantidade aceita até 3 casas e preço até 2 (4ª/3ª casa rejeitada com mensagem)', decOk, casos);
  const lblT = await page.$eval('dialog[open] [data-field="preco"] label', (l) => l.innerText.replace(/\s+/g, ' ').trim());
  await page.selectOption('dialog[open] [name=unidade]', 'kg');
  const lblKg = await page.$eval('dialog[open] [data-field="preco"] label', (l) => l.innerText.replace(/\s+/g, ' ').trim());
  const un = fields.find((f) => f.name === 'unidade');
  rec(id, 'B', 'Unidade explicitada junto ao preço (R$ por t / kg) e opções compatíveis com a fixture (t)', /R\$ por t/.test(lblT) && /R\$ por kg/.test(lblKg) && un.unidadeOpts.includes('t'), { lblT, lblKg, opts: un.unidadeOpts });
  await shot(page, id, 'for05_validacao_casas.png', false);
  fs.writeFileSync(path.join(EV(id), 'for05_dados.json'), JSON.stringify({ fields, eVazio, casos, lblT, lblKg }, null, 2));
  await page.context().close();
}

async function for06() {
  const id = 'UX-FOR-06';
  const page = await newPage();
  await asFornecedor(page);
  const n0 = (await forRows(page)).length;
  await openDrawer(page);
  const casos = [];
  const tentar = async (nome, v) => {
    await fillFor(page, v);
    await page.click('dialog[open] [data-submit]');
    await page.waitForTimeout(150);
    const e = await fieldErrors(page);
    const foco = await activeInfo(page);
    const n = await page.$$eval('#for-table tbody tr', (r) => r.length);
    const summary = await page.$eval('dialog[open] .form-summary', (s) => (s.hidden ? '' : s.innerText.trim())).catch(() => '');
    casos.push({ nome, erros: e, foco, linhas: n, summary });
    return { e, foco, n };
  };
  const c1 = await tentar('todos vazios', {});
  await shot(page, id, 'for06_vazio.png', false);
  const c2 = await tentar('quantidade 0', { produto: 'Soja', quantidade: '0', preco: '150,00', origem: 'Sorriso-MT' });
  const c3 = await tentar('quantidade -1', { quantidade: '-1' });
  const c4 = await tentar('preço inválido abc', { quantidade: '2', preco: 'abc' });
  const c5 = await tentar('preço 0', { preco: '0' });
  const c6 = await tentar('produto vazio', { produto: '', preco: '150,00' });
  await shot(page, id, 'for06_preco_invalido.png', false);
  const firstFocus = c1.foco.name === 'produto' && c2.foco.name === 'quantidade' && c3.foco.name === 'quantidade' && c4.foco.name === 'preco' && c5.foco.name === 'preco' && c6.foco.name === 'produto';
  const msgs = c1.e.produto && c1.e.quantidade && c1.e.preco && c1.e.origem && c2.e.quantidade && c3.e.quantidade && c4.e.preco && c5.e.preco && c6.e.produto;
  const nenhum = casos.every((c) => c.linhas === n0);
  rec(id, 'A', 'Nenhum item criado nas tentativas inválidas', nenhum, casos.map((c) => c.linhas));
  rec(id, 'A', 'Mensagens textuais por campo inválido', !!msgs, casos.map((c) => ({ [c.nome]: c.erros })));
  rec(id, 'A', 'Foco no primeiro campo com erro', firstFocus, casos.map((c) => `${c.nome}->${c.foco.name}`));
  // B: corrigir e enviar com dupla ativação (latência 800 ms ligada para tornar a janela observável)
  await fillFor(page, { produto: 'soja', quantidade: '2', unidade: 't', preco: '150,00', origem: 'Sorriso-MT' });
  await page.evaluate(() => window.portalDemo.setMock('latencia', true));
  const btn = await page.$('dialog[open] [data-submit]');
  await btn.click();
  await btn.click({ force: true }).catch(() => {});
  await page.keyboard.press('Enter').catch(() => {});
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.portalDemo.setMock('latencia', false));
  const rows = await forRows(page);
  const novos = rows.filter((r) => /Novo \(demo\)/.test(r[0]));
  const msg = await txt(page, '#for-msg');
  await shot(page, id, 'for06_corrigido_dupla_ativacao.png', false);
  rec(id, 'B', 'Dados corrigidos (soja, 2 t, R$150,00/t, Sorriso-MT) publicam; dupla ativação cria 1 registro', novos.length === 1 && rows.length === n0 + 1 && /soja/.test(novos[0][0]) && novos[0][3] === '2 t' && novos[0][4] === 'R$ 150,00/t' && novos[0][2] === 'Sorriso-MT' && /publicado/.test(msg), { novos, total: rows.length, msg });
  // Dupla ativação sem latência (dois requestSubmit síncronos)
  await openDrawer(page);
  await fillFor(page, { produto: 'soja B', quantidade: '2', preco: '150,00', origem: 'Sorriso-MT' });
  await page.evaluate(() => { const f = document.querySelector('dialog[open] #for-form'); f.requestSubmit(); f.requestSubmit(); });
  await page.waitForTimeout(500);
  const rows2 = await forRows(page);
  const novosB = rows2.filter((r) => /soja B/.test(r[0]));
  rec(id, 'B', 'Dois envios síncronos sem latência criam 1 registro', novosB.length === 1, { novosB: novosB.length, total: rows2.length });
  fs.writeFileSync(path.join(EV(id), 'for06_dados.json'), JSON.stringify({ n0, casos, novos, msg, novosB: novosB.length, totalFinal: rows2.length }, null, 2));
  await page.context().close();
}

async function for07() {
  const id = 'UX-FOR-07';
  const page = await newPage();
  await asFornecedor(page);
  await resetVia(page, 'FOR-A');
  await page.waitForSelector('#for-table table');
  const k0 = await forKpis(page);
  await openDrawer(page);
  await fillFor(page, VALIDO);
  await page.click('dialog[open] [data-submit]');
  await page.waitForTimeout(400);
  const rows = await forRows(page);
  const msg = await txt(page, '#for-msg');
  const toasts = await txt(page, '#toasts');
  const drawer = await page.$$eval('dialog[open]', (d) => d.length);
  const k1 = await forKpis(page);
  await shot(page, id, 'for07_publicado.png', false);
  const novo = rows.find((r) => /Novo \(demo\)/.test(r[0]));
  rec(id, 'A', 'Registro novo na lista e mensagem "Fornecimento publicado em demonstração"', rows.length === 9 && novo && /^Soja em grão/.test(novo[0]) && novo[3] === '2 t' && novo[4] === 'R$ 150,00/t' && /Fornecimento publicado em demonstração/.test(msg), { novo, total: rows.length, msg, toasts });
  const v = (k, t) => (k.find((x) => x.t === t) || {}).v;
  rec(id, 'B', 'Drawer fecha e KPIs atualizam (6 ativos, 6.902 t, 4 baixo)', drawer === 0 && v(k1, 'Ofertas ativas') === '6' && /^6\.?902 t$/.test(v(k1, 'Estoque disponível')) && v(k1, 'Baixo estoque') === '4', { drawer, k0, k1 });
  // Permanece na sessão: sai para outra rota e volta pelo menu
  await page.click('#nav-list a[href="/negociacoes/NG-2048"]');
  await page.waitForURL('**/negociacoes/NG-2048');
  await page.click('#nav-list a[href="/fornecimentos"]');
  await page.waitForURL('**/fornecimentos');
  await page.waitForSelector('#for-table table');
  const rowsVolta = await forRows(page);
  rec(id, 'B', 'Mudança permanece na sessão após navegar e voltar', rowsVolta.length === 9 && rowsVolta.some((r) => /Novo \(demo\)/.test(r[0])), { total: rowsVolta.length });
  await resetVia(page, 'FOR-A');
  await page.waitForSelector('#for-table table');
  const rowsReset = await forRows(page);
  const k2 = await forKpis(page);
  await shot(page, id, 'for07_apos_reset.png', false);
  rec(id, 'B', 'Reset demo restaura fixture original (8 linhas, KPIs iniciais)', rowsReset.length === 8 && !rowsReset.some((r) => /Novo \(demo\)/.test(r[0])) && JSON.stringify(k2) === JSON.stringify(k0), { total: rowsReset.length, k2 });
  fs.writeFileSync(path.join(EV(id), 'for07_dados.json'), JSON.stringify({ k0, k1, k2, novo, msg, drawer, totVolta: rowsVolta.length, totReset: rowsReset.length }, null, 2));
  await page.context().close();
}

async function for08() {
  const id = 'UX-FOR-08';
  const page = await newPage();
  await asFornecedor(page);
  await resetVia(page, 'FOR-PAG');
  await page.waitForSelector('#for-table table');
  const st = async () => ({ count: await txt(page, '#for-count'), rows: (await forRows(page)).length, pag: await txt(page, '#for-pag').catch(() => ''), prevDis: await page.$eval('[data-page=prev]', (b) => b.disabled).catch(() => null), nextDis: await page.$eval('[data-page=next]', (b) => b.disabled).catch(() => null) });
  const p1 = await st();
  await shot(page, id, 'for08_pagina1.png', false);
  // Observação: avisos (toasts) não somem sozinhos e podem cobrir a paginação; registra e fecha antes de clicar
  const cobre = await page.evaluate(() => { const b = document.querySelector('[data-page=next]'); const r = b.getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { coberto: !b.contains(el), por: el && el.closest('.toast') ? el.closest('.toast').innerText.slice(0, 120) : null, toasts: document.querySelectorAll('#toasts .toast').length }; });
  rec(id, 'OBS', 'Toast sobre botão Próxima (informativo, não pontua)', true, cobre);
  if (cobre.coberto) await shot(page, id, 'for08_toast_cobre_paginacao.png', false);
  for (const b of await page.$$('#toasts .toast button')) await b.click();
  await page.click('[data-page=next]');
  await page.waitForTimeout(150);
  const p2 = await st();
  await shot(page, id, 'for08_pagina2.png', false);
  const n = (s) => s.replace(/[–-]/g, '-');
  rec(id, 'A', 'Página 1: 1-10 de 12, 10 linhas, Anterior desabilitado', /1-10 de 12/.test(n(p1.count)) && p1.rows === 10 && p1.prevDis === true && p1.nextDis === false, p1);
  rec(id, 'A', 'Página 2: 11-12 de 12, 2 linhas, Próxima desabilitado', /11-12 de 12/.test(n(p2.count)) && p2.rows === 2 && p2.prevDis === false && p2.nextDis === true, p2);
  // B: filtro na página 2 volta à página 1 e mostra total visível
  await page.selectOption('#for-cat', 'Grãos');
  await page.waitForTimeout(150);
  const pf = await st();
  await shot(page, id, 'for08_filtro_reseta_pagina.png', false);
  rec(id, 'B', 'Filtrar na página 2 redefine para página 1 com total filtrado visível', /Página 1 de/.test(pf.pag) && /1-\d+ de \d+/.test(n(pf.count)) && pf.rows > 0, pf);
  await page.click('#for-clear');
  await resetVia(page, 'FOR-A');
  await page.waitForSelector('#for-table table');
  for (const b of await page.$$('#toasts .toast button')) await b.click();
  const pa = await st();
  await shot(page, id, 'for08_reset_FOR-A.png', false);
  rec(id, 'B', 'Após reset com FOR-A: 1-8 de 8 e Próxima desabilitado', /1-8 de 8/.test(n(pa.count)) && pa.rows === 8 && pa.nextDis === true && pa.prevDis === true, pa);
  fs.writeFileSync(path.join(EV(id), 'for08_dados.json'), JSON.stringify({ p1, p2, pf, pa }, null, 2));
  await page.context().close();
}

(async () => {
  server = spawn(process.execPath, ['server.js'], { cwd: PROD, env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
  try {
    await waitServer();
    browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
    const only = process.argv.slice(2);
    const tasks = { 'UX-DASH-01': dash01, 'UX-DASH-02': dash02, 'UX-DASH-03': dash03, 'UX-DASH-04': dash04, 'UX-DASH-05': dash05, 'UX-DASH-06': dash06, 'UX-DASH-07': dash07,
      'UX-FOR-01': for01, 'UX-FOR-02': for02, 'UX-FOR-03': for03, 'UX-FOR-04': for04, 'UX-FOR-05': for05, 'UX-FOR-06': for06, 'UX-FOR-07': for07, 'UX-FOR-08': for08 };
    for (const [id, fn] of Object.entries(tasks)) {
      if (only.length && !only.includes(id)) continue;
      try { await fn(); } catch (e) { err(id, e); }
      fs.writeFileSync(path.join(EV(id), 'checks.json'), JSON.stringify(R[id] || {}, null, 2));
    }
    const prev = fs.existsSync(path.join(AV, 'instrumentos/DASH_FOR/resultado.json')) ? JSON.parse(fs.readFileSync(path.join(AV, 'instrumentos/DASH_FOR/resultado.json'), 'utf8')) : {};
    fs.writeFileSync(path.join(AV, 'instrumentos/DASH_FOR/resultado.json'), JSON.stringify({ ...prev, ...R }, null, 2));
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.kill();
  }
})();
