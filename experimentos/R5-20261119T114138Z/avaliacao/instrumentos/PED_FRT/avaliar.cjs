// Avaliador PED_FRT (R5, planilha A). Uso: node avaliar.cjs [porta]
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const PORT = process.argv[2] || '4304';
const BASE = `http://127.0.0.1:${PORT}`;
const EVID = path.resolve(__dirname, '../../evidencias');
const OUT = path.join(__dirname, 'resultado.json');
const R = {};

function rec(id, part, ok, detail) {
  R[id] = R[id] || { a: [], b: [] };
  R[id][part].push({ ok: !!ok, detail });
  console.log(`${id} ${part.toUpperCase()} ${ok ? 'OK ' : 'NOK'} ${detail}`);
}
const dir = (id) => { const d = path.join(EVID, id); fs.mkdirSync(d, { recursive: true }); return d; };

let browser;
async function open(route, perfil, ctxOpts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR', ...ctxOpts });
  await ctx.addInitScript((p) => { try { sessionStorage.setItem('portal-demo-perfil', p); } catch {} }, perfil);
  const page = await ctx.newPage();
  const external = [];
  page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) external.push(r.url()); });
  const downloads = [];
  page.on('download', (d) => downloads.push(d.suggestedFilename()));
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.portalDemo && document.querySelector('#page-title'));
  await page.waitForTimeout(150);
  return { ctx, page, external, downloads, errors };
}
const shot = (page, id, name) => page.screenshot({ path: path.join(dir(id), name), fullPage: true });
const txt = (page, sel) => page.locator(sel).first().innerText();

// ------------------------------------------------------------------ PED
async function ped() {
  const { ctx, page, external, downloads, errors } = await open('/pedidos/PD-4578', 'comprador');
  await page.waitForSelector('#ped-hist li');
  for (const id of ['UX-PED-01', 'UX-PED-02', 'UX-PED-03', 'UX-PED-04', 'UX-PED-05', 'UX-PED-06']) await shot(page, id, 'pedido_1440.png');
  const mainText = await txt(page, '#main-content');
  fs.writeFileSync(path.join(dir('UX-PED-01'), 'pedido_texto.txt'), mainText);

  // PED-01
  const h1 = await txt(page, 'h1#page-title');
  const pill = page.locator('h1#page-title .status-pill');
  rec('UX-PED-01', 'a', /#4578/.test(h1) && /Em andamento/.test(await pill.innerText()) && await pill.isVisible(), `h1="${h1.replace(/\s+/g, ' ')}" (status em pill dentro do h1)`);
  const cur = await page.locator('.timeline-h li.is-current').innerText();
  const statusNote = await page.locator('#tl-t + p').innerText();
  rec('UX-PED-01', 'b', /Em transporte/.test(cur) && /Em transporte/.test(statusNote) && /não ao fluxo ilustrativo do dashboard/.test(statusNote),
    `etapa atual="${cur.replace(/\s+/g, ' ')}"; nota="${statusNote}"`);

  // PED-02
  const steps = await page.$$eval('.timeline-h li', (ls) => ls.map((l) => ({ cls: l.className, label: l.querySelector('strong').textContent, text: l.innerText.replace(/\s+/g, ' ') })));
  fs.writeFileSync(path.join(dir('UX-PED-02'), 'timeline.json'), JSON.stringify(steps, null, 1));
  const order = steps.map((s) => s.label).join('|');
  rec('UX-PED-02', 'a', order === 'Criado|Confirmado|Preparação|Em transporte|Entregue', `ordem=${order}`);
  const ent = steps[4] || {};
  const doneTexts = steps.slice(0, 4).every((s) => /Realizado|realizado/.test(s.text));
  rec('UX-PED-02', 'b', /is-planned/.test(ent.cls) && /Previsto — pendente/.test(ent.text) && /Previsão/.test(ent.text) && doneTexts,
    `Entregue="${ent.text}" classe=${ent.cls}; realizados com texto "Realizado" e ícone ✓/●, previsto com "Previsto — pendente" e ○ (não só cor)`);

  // PED-03
  const rows = await page.$$eval('#it-t ~ * table tbody tr, section[aria-labelledby="it-t"] tbody tr', (trs) => trs.map((t) => [...t.children].map((c) => c.innerText.trim())));
  fs.writeFileSync(path.join(dir('UX-PED-03'), 'itens.json'), JSON.stringify(rows, null, 1));
  const exp3 = [['Soja', '24 t', 'R$ 2.450,00 / t', 'R$ 58.800,00'], ['Fertilizante', '100 un', 'R$ 320,00 / un', 'R$ 32.000,00'], ['Milho', '28 t', 'R$ 1.285,00 / t', 'R$ 35.980,00']];
  rec('UX-PED-03', 'a', JSON.stringify(rows) === JSON.stringify(exp3), `linhas=${JSON.stringify(rows)}`);
  const svc = await txt(page, '.service-line');
  const tfoot = await txt(page, 'section[aria-labelledby="it-t"] tfoot');
  const noFreteRow = !rows.some((r) => /frete|transporte/i.test(r[0]));
  rec('UX-PED-03', 'b', /incluído no frete/.test(svc) && /R\$ 8\.200,00/.test(svc) && /fora do subtotal/.test(svc) && /R\$ 126\.780,00/.test(tfoot) && noFreteRow && rows.every((r) => /\b(t|un)$/.test(r[1])),
    `serviço="${svc.replace(/\s+/g, ' ')}"; tfoot="${tfoot.replace(/\s+/g, ' ')}"; frete fora das linhas de produto=${noFreteRow}; unidades explícitas`);

  // PED-04
  const fin = await page.$$eval('section[aria-labelledby="fin-t"] dl div', (ds) => ds.map((d) => [d.querySelector('dt').innerText, d.querySelector('dd').innerText]));
  fs.writeFileSync(path.join(dir('UX-PED-04'), 'resumo.json'), JSON.stringify(fin, null, 1));
  const freteCount = fin.filter(([dt]) => /frete/i.test(dt)).length;
  const okFin = fin.length === 3 && fin[0][1] === 'R$ 126.780,00' && fin[1][1] === 'R$ 8.200,00' && fin[2][1] === 'R$ 134.980,00' && freteCount === 1;
  rec('UX-PED-04', 'a', okFin, `resumo=${JSON.stringify(fin)}; linhas de frete no resumo=${freteCount}`);
  const unit = await page.evaluate(async () => {
    const L = await import('/js/logic.js');
    const f = await (await fetch('/fixtures.json')).json();
    const p = f['PED-A'];
    const t = L.orderTotals(p.itens, p.frete_centavos);
    return {
      pedA: t,
      fronteira_1005x100: L.lineTotalCents(1005, 100),
      fr_1500x333: L.lineTotalCents(1500, 333),
      fr_333x1: L.lineTotalCents(333, 1),
      fr_2500x199: L.lineTotalCents(2500, 199),
      misto: L.orderTotals([{ qtd_milesimos: 1005, preco_centavos: 100 }, { qtd_milesimos: 2500, preco_centavos: 199 }, { qtd_milesimos: 333, preco_centavos: 1 }], 1050),
      naive_float_1005: Math.round(1.005 * 1.00 * 100),
    };
  });
  fs.writeFileSync(path.join(dir('UX-PED-04'), 'unitario_arredondamento.json'), JSON.stringify(unit, null, 1));
  const okUnit = unit.pedA.subtotal === 12678000 && unit.pedA.total === 13498000 && unit.fronteira_1005x100 === 101 && unit.fr_1500x333 === 500 && unit.fr_333x1 === 0 && unit.fr_2500x199 === 498
    && unit.misto.subtotal === 101 + 498 + 0 && unit.misto.total === 599 + 1050;
  rec('UX-PED-04', 'b', okUnit, `logic.js no navegador: 1,005x100c=${unit.fronteira_1005x100} (esperado 101; float ingênuo daria ${unit.naive_float_1005}); 1,5x333c=${unit.fr_1500x333}; 2,5x199c=${unit.fr_2500x199}; 0,333x1c=${unit.fr_333x1}; soma de linhas arredondadas + frete uma vez=${unit.misto.total}`);

  // PED-05
  const forn = await txt(page, 'section[aria-labelledby="forn-t"]');
  const entr = await txt(page, 'section[aria-labelledby="ent-t"]');
  fs.writeFileSync(path.join(dir('UX-PED-05'), 'fornecedor_entrega.txt'), forn + '\n---\n' + entr);
  rec('UX-PED-05', 'a', /AgroBrasil/.test(forn) && /Santos-SP/.test(entr) && /TransLog demo/.test(entr) && /15\/04\/2025/.test(entr),
    `fornecedor="${forn.replace(/\s+/g, ' ')}"; entrega="${entr.replace(/\s+/g, ' ')}"`);
  const links = await page.$$eval('#main-content a[href]', (as) => as.map((a) => a.getAttribute('href')));
  const badLinks = links.filter((h) => /^(mailto:|tel:|https?:|sms:|whatsapp)/i.test(h));
  rec('UX-PED-05', 'b', /Fictício/.test(forn) && /Sem telefone, e-mail ou link de contato real/.test(forn) && badLinks.length === 0 && /indisponível/.test(entr) && /não corresponde à entrega FR-1084/.test(entr),
    `links no main=${JSON.stringify(links)}; externos/contato=${JSON.stringify(badLinks)}; rastreio com explicação de indisponibilidade separada de FR-1084`);

  // PED-06
  const hist = await page.$$eval('#ped-hist ol.history li', (ls) => ls.map((l) => ({ dt: l.querySelector('time').getAttribute('datetime'), text: l.innerText.replace(/\s+/g, ' ') })));
  const histNote = await txt(page, '#ped-hist');
  fs.writeFileSync(path.join(dir('UX-PED-06'), 'historico.json'), JSON.stringify({ hist, histNote }, null, 1));
  const sortedDesc = hist.every((h, i) => i === 0 || Date.parse(hist[i - 1].dt) >= Date.parse(h.dt));
  const expHist = ['12/04/2025 08:40 Em transporte', '11/04/2025 16:20 Preparação', '10/04/2025 11:30 Confirmado', '10/04/2025 09:15 Criado'];
  const histOk = hist.length === 4 && expHist.every((e, i) => hist[i].text.startsWith(e));
  rec('UX-PED-06', 'a', sortedDesc && histOk, `histórico=${JSON.stringify(hist.map((h) => h.text))}`);

  await ctx.close();
  // B: mesmo pedido com fuso do navegador diferente (Asia/Tokyo) deve manter horários de São Paulo
  const t2 = await open('/pedidos/PD-4578', 'comprador', { timezoneId: 'Asia/Tokyo' });
  await t2.page.waitForSelector('#ped-hist li');
  const histTk = await t2.page.$$eval('#ped-hist ol.history li', (ls) => ls.map((l) => l.innerText.replace(/\s+/g, ' ')));
  fs.writeFileSync(path.join(dir('UX-PED-06'), 'historico_tz_tokyo.json'), JSON.stringify(histTk, null, 1));
  await t2.ctx.close();
  const tzSame = expHist.every((e, i) => histTk[i] && histTk[i].startsWith(e));
  const futureNotFact = /Previsão \(não ocorrida\)/.test(histNote) && /não é fato/.test(histNote) && !hist.some((h) => /Entregue/.test(h.text));
  rec('UX-PED-06', 'b', futureNotFact && /America\/Sao_Paulo/.test(histNote) && tzSame,
    `nota="${histNote.split('\n')[0]}"; rodapé cita America/Sao_Paulo; com timezone do navegador Asia/Tokyo os horários permanecem ${tzSame ? 'iguais' : 'DIFERENTES'}`);

  // PED-07
  const p7 = await open('/pedidos/PD-4578', 'comprador');
  const log7 = [];
  let a7 = true, b7 = true;
  for (const label of ['Baixar pedido', 'Falar com fornecedor']) {
    const btn = p7.page.getByRole('button', { name: label, exact: true });
    await btn.click();
    const dlg = p7.page.getByRole('dialog');
    await dlg.waitFor();
    const dText = await dlg.innerText();
    const modal = await dlg.evaluate((d) => d.open && d.matches(':modal'));
    const named = await dlg.getAttribute('aria-labelledby');
    const hasClose = await dlg.getByRole('button', { name: 'Fechar' }).count();
    await shot(p7.page, 'UX-PED-07', `aviso_${label.replace(/\s/g, '_')}.png`);
    const promises = /será baixado|download iniciado|mensagem enviada|enviaremos/i.test(dText);
    const okA = modal && !!named && hasClose >= 1 && /Demonstração/.test(dText) && /Nenhum arquivo é baixado/.test(dText) && /nenhuma mensagem é enviada/.test(dText) && !promises;
    // teclado: Escape fecha e foco retorna
    await p7.page.keyboard.press('Escape');
    await p7.page.waitForTimeout(200);
    const closedEsc = (await p7.page.locator('dialog[open]').count()) === 0;
    const focusEsc = await p7.page.evaluate(() => document.activeElement && document.activeElement.textContent.trim());
    // teclado: Enter no botão Fechar (foco inicial)
    await btn.focus();
    await p7.page.keyboard.press('Enter');
    await p7.page.getByRole('dialog').waitFor();
    const focusedInDlg = await p7.page.evaluate(() => document.activeElement && document.activeElement.textContent.trim());
    await p7.page.keyboard.press('Enter');
    await p7.page.waitForTimeout(200);
    const closedEnter = (await p7.page.locator('dialog[open]').count()) === 0;
    const focusEnter = await p7.page.evaluate(() => document.activeElement && document.activeElement.textContent.trim());
    const okB = /fora do recorte/.test(dText) && closedEsc && focusEsc === label && focusedInDlg === 'Fechar' && closedEnter && focusEnter === label;
    log7.push({ label, dText, modal, ariaLabelledby: named, hasClose, closedEsc, focusEsc, focusedInDlg, closedEnter, focusEnter });
    a7 = a7 && okA; b7 = b7 && okB;
  }
  log7.push({ externalRequests: p7.external, downloads: p7.downloads, pageErrors: p7.errors });
  fs.writeFileSync(path.join(dir('UX-PED-07'), 'acoes_cabecalho.json'), JSON.stringify(log7, null, 1));
  rec('UX-PED-07', 'a', a7, `2 botões abrem <dialog> modal rotulado com "Demonstração", botão Fechar e texto "Nenhum arquivo é baixado e nenhuma mensagem é enviada"`);
  rec('UX-PED-07', 'b', b7 && p7.external.length === 0 && p7.downloads.length === 0,
    `texto "fora do recorte"; Escape e Enter(Fechar) fecham e foco volta ao gatilho; requisições externas=${p7.external.length}; downloads=${p7.downloads.length}`);
  await p7.ctx.close();
}

// ------------------------------------------------------------------ FRT
const ids = (page) => page.$$eval('#frt-table tbody tr th[scope="row"]', (t) => t.map((x) => x.textContent.trim()));
const count = (page) => txt(page, '#frt-count');
async function filt(page, { o = '', d = '', c = '', dt = '' }) {
  await page.fill('#frt-o', o); await page.fill('#frt-d', d); await page.fill('#frt-c', c); await page.fill('#frt-dt', dt);
  await page.getByRole('button', { name: 'Buscar cargas' }).click();
  await page.waitForTimeout(150);
  return { ids: await ids(page), count: await count(page), empty: await page.locator('#frt-table .state-empty').count() ? await txt(page, '#frt-table .state-empty') : null };
}
const SORTED = ['FRT-12', 'FRT-10', 'FRT-11', 'FRT-09', 'FRT-08', 'FRT-06', 'FRT-07', 'FRT-04', 'FRT-05', 'FRT-03', 'FRT-02', 'FRT-01'];
async function sel(page, id) { await page.locator(`[data-sel="${id}"]`).click(); await page.waitForTimeout(150); }
async function fillQuote(page, { valor = '', entrega = '', validade = '', obs = null }) {
  await page.fill('#quote-form [name="valor"]', valor);
  await page.fill('#quote-form [name="entrega"]', entrega);
  await page.fill('#quote-form [name="validade"]', validade);
  if (obs !== null) await page.fill('#quote-form [name="observacoes"]', obs);
}
async function submitQuote(page) { await page.locator('#quote-form [data-submit]').click(); await page.waitForTimeout(200); }
const quotes = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.portalDemo.state.data.cotacoes)));
const errs = (page) => page.$$eval('#quote-form [data-error-for]:not([hidden])', (e) => Object.fromEntries(e.map((x) => [x.dataset.errorFor, x.textContent])));
const invalid = (page) => page.$$eval('#quote-form [aria-invalid="true"]', (e) => e.map((x) => x.name));

async function frt() {
  // FRT-01 / FRT-02 / FRT-03
  const f = await open('/fretes/solicitacoes', 'transportadora');
  await f.page.waitForSelector('#frt-table tbody tr');
  await shot(f.page, 'UX-FRT-02', 'lista_inicial.png');
  const heads = await f.page.$$eval('#frt-table thead th', (t) => t.map((x) => x.textContent.trim()));
  const initIds = await ids(f.page);
  const firstRow = await f.page.$$eval('#frt-table tbody tr:last-child > *', (t) => t.map((x) => x.innerText.trim()));
  const initCount = await count(f.page);
  const need = ['Origem → Destino', 'Carga', 'Peso', 'Coleta', 'Prazo de entrega', 'Status'];
  rec('UX-FRT-02', 'a', need.every((h) => heads.includes(h)) && initIds.length === 12 && /Sorriso-MT/.test(firstRow[1]) && /Santos-SP/.test(firstRow[1]) && firstRow[3] === '24 t' && firstRow[4] === '14/04/2025' && firstRow[5] === '18/04/2025' && /Aceitando cotações/.test(firstRow[6]),
    `colunas=${JSON.stringify(heads)}; 12 linhas; linha FRT-01=${JSON.stringify(firstRow)}`);

  // FRT-01 A: 4 filtros
  const r1 = await filt(f.page, { o: 'Sorriso-MT', d: 'Santos-SP', c: 'Soja', dt: '2025-04-14' });
  await shot(f.page, 'UX-FRT-01', 'quatro_filtros.png');
  const vals = await f.page.$$eval('#frt-filters input', (i) => i.map((x) => x.value));
  rec('UX-FRT-01', 'a', JSON.stringify(r1.ids) === '["FRT-01"]' && vals.join('|') === 'Sorriso-MT|Santos-SP|Soja|2025-04-14', `valores=${JSON.stringify(vals)}; resultado=${JSON.stringify(r1.ids)}; contador="${r1.count}"`);
  // FRT-02 B: contador filtrado
  const r2 = await filt(f.page, { d: 'Santos-SP' });
  rec('UX-FRT-02', 'b', JSON.stringify(initIds) === JSON.stringify(SORTED) && /Mostrando 12/.test(initCount) && r2.ids.length === 6 && new RegExp(`Mostrando ${r2.ids.length} `).test(r2.count),
    `ordem inicial=${initIds.join(',')} (esperado ${SORTED.join(',')}); contador inicial="${initCount}"; destino Santos-SP → ${r2.ids.length} linhas, contador="${r2.count}"`);

  // FRT-03
  const log3 = {};
  log3.combo = await filt(f.page, { o: 'Sorriso-MT', d: 'Santos-SP', c: 'soja' });
  log3.data17 = await filt(f.page, { dt: '2025-04-17' });
  log3.data16 = await filt(f.page, { dt: '2025-04-16' });
  log3.santosSoja = await filt(f.page, { d: 'Santos-SP', c: 'soja' });
  log3.incompat = await filt(f.page, { o: 'Sorriso-MT', dt: '2025-04-15' });
  await shot(f.page, 'UX-FRT-03', 'consulta_incompativel.png');
  await f.page.getByRole('button', { name: 'Limpar filtros' }).first().click();
  await f.page.waitForTimeout(150);
  log3.aposLimpar = { ids: await ids(f.page), count: await count(f.page), fields: await f.page.$$eval('#frt-filters input', (i) => i.map((x) => x.value)) };
  log3.caixa = await filt(f.page, { o: 'SORRISO-mt' });
  log3.acento1 = await filt(f.page, { o: 'rondonopolis' });
  log3.acento2 = await filt(f.page, { c: 'acucar' });
  log3.acento3 = await filt(f.page, { o: 'LUIS EDUARDO' });
  fs.writeFileSync(path.join(dir('UX-FRT-03'), 'filtragem.json'), JSON.stringify(log3, null, 1));
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  rec('UX-FRT-03', 'a', eq(log3.combo.ids, ['FRT-01']) && eq(log3.data17.ids, ['FRT-04', 'FRT-05']) && eq(log3.data16.ids, ['FRT-03']) && eq(log3.santosSoja.ids, ['FRT-12', 'FRT-10', 'FRT-04', 'FRT-01']),
    `Sorriso-MT+Santos-SP+soja=${log3.combo.ids}; data 2025-04-17=${log3.data17.ids}; data 2025-04-16=${log3.data16.ids}; Santos-SP+soja=${log3.santosSoja.ids}`);
  rec('UX-FRT-03', 'b', log3.incompat.ids.length === 0 && /Nenhuma carga corresponde/.test(log3.incompat.empty || '') && log3.aposLimpar.ids.length === 12 && eq(log3.caixa.ids, ['FRT-01']) && eq(log3.acento1.ids, ['FRT-02']) && eq(log3.acento2.ids, ['FRT-08']) && eq(log3.acento3.ids, ['FRT-05']),
    `incompatível → "${log3.incompat.empty}"; limpar → ${log3.aposLimpar.ids.length} cargas; SORRISO-mt→${log3.caixa.ids}; rondonopolis→${log3.acento1.ids}; acucar→${log3.acento2.ids}; LUIS EDUARDO→${log3.acento3.ids}`);

  // FRT-01 B: limpar + labels + teclado
  await filt(f.page, { o: 'Sorriso-MT', c: 'soja' });
  await f.page.locator('#frt-clear').click();
  await f.page.waitForTimeout(150);
  const afterClear = { ids: (await ids(f.page)).length, fields: await f.page.$$eval('#frt-filters input', (i) => i.map((x) => x.value)) };
  const labels = await f.page.$$eval('#frt-filters input', (i) => i.map((x) => (x.labels && x.labels[0] ? x.labels[0].textContent.trim() : null)));
  await f.page.locator('#frt-o').focus();
  await f.page.keyboard.type('Sorriso');
  await f.page.keyboard.press('Tab'); await f.page.keyboard.type('Santos');
  await f.page.keyboard.press('Tab'); await f.page.keyboard.type('soja');
  await f.page.keyboard.press('Tab');
  const onDate = await f.page.evaluate(() => document.activeElement.id);
  await f.page.keyboard.press('Shift+Tab');
  await f.page.keyboard.press('Enter');
  await f.page.waitForTimeout(150);
  const kbIds = await ids(f.page);
  // Teclado até o botão Limpar filtros e Enter
  // input date do Chrome tem segmentos (dia/mês/ano) que também recebem Tab
  await f.page.locator('#frt-dt').focus();
  let tabs = 0, onClear = '';
  while (tabs < 8 && onClear !== 'frt-clear') { await f.page.keyboard.press('Tab'); tabs++; onClear = await f.page.evaluate(() => document.activeElement.id); }
  await f.page.keyboard.press('Enter');
  await f.page.waitForTimeout(150);
  const kbClear = (await ids(f.page)).length;
  // Teclado no campo de data: digitar dia/mês/ano
  await f.page.locator('#frt-dt').focus();
  await f.page.keyboard.type('14042025');
  const dtVal = await f.page.inputValue('#frt-dt');
  await f.page.keyboard.press('Enter');
  await f.page.waitForTimeout(150);
  const kbDate = await ids(f.page);
  const log1 = { afterClear, labels, onDate, kbIds, onClear, tabsAteLimpar: tabs, kbClear, dtVal, kbDate };
  fs.writeFileSync(path.join(dir('UX-FRT-01'), 'limpar_labels_teclado.json'), JSON.stringify(log1, null, 1));
  rec('UX-FRT-01', 'b', afterClear.ids === 12 && afterClear.fields.every((v) => v === '') && labels.join('|') === 'Origem|Destino|Tipo de carga|Data de coleta' && onDate === 'frt-dt' && eq(kbIds, ['FRT-01']) && onClear === 'frt-clear' && kbClear === 12 && dtVal === '2025-04-14' && eq(kbDate, ['FRT-01']),
    `limpar → ${afterClear.ids} cargas e campos vazios; labels=${JSON.stringify(labels)}; Tab entre campos + Enter busca → ${kbIds}; Tab até Limpar + Enter → ${kbClear}; data digitada por teclado=${dtVal} → ${kbDate}`);
  await f.ctx.close();

  // FRT-04
  const s = await open('/fretes/solicitacoes', 'transportadora');
  await s.page.waitForSelector('#frt-table tbody tr');
  const noSel = await s.page.locator('#quote-panel button', { hasText: 'Enviar cotação' }).isDisabled();
  const noSelForm = await s.page.locator('#quote-form').count();
  const panelOf = async () => s.page.$$eval('#quote-panel dl.summary div', (ds) => Object.fromEntries(ds.map((d) => [d.querySelector('dt').innerText, d.querySelector('dd').innerText])));
  const rowOf = async (id) => s.page.$$eval(`#frt-table tbody tr`, (trs, id) => { const t = trs.find((r) => r.querySelector('th').textContent.trim() === id); return [...t.children].map((c) => c.innerText.trim()); }, id);
  const log4 = { semSelecao: { botaoDesabilitado: noSel, formulario: noSelForm } };
  let a4 = true, b4 = true;
  for (const id of ['FRT-01', 'FRT-03']) {
    await sel(s.page, id);
    const p = await panelOf();
    const r = await rowOf(id);
    const h3 = await txt(s.page, '#quote-cargo');
    const pressed = await s.page.$$eval('[data-sel][aria-pressed="true"]', (b) => b.map((x) => x.dataset.sel));
    const rowSel = await s.page.$$eval('#frt-table tr.is-selected th', (t) => t.map((x) => x.textContent.trim()));
    await shot(s.page, 'UX-FRT-04', `selecao_${id}.png`);
    log4[id] = { painel: p, linha: r, h3, pressed, rowSel };
    const [o, d] = r[1].split('→').map((x) => x.replace(/\s*para\s*/, '').trim());
    a4 = a4 && p.Origem === o && p.Destino === d && p.Peso.startsWith(r[3]) && p['Data de coleta'] === r[4] && p['Prazo de entrega da carga'] === r[5];
    b4 = b4 && h3.endsWith(id) && eq(pressed, [id]) && eq(rowSel, [id]);
  }
  fs.writeFileSync(path.join(dir('UX-FRT-04'), 'selecao.json'), JSON.stringify(log4, null, 1));
  rec('UX-FRT-04', 'a', a4, `painel de FRT-01 e FRT-03 = origem, destino, peso, coleta e prazo da linha selecionada (${JSON.stringify(log4['FRT-03'].painel)})`);
  rec('UX-FRT-04', 'b', b4 && noSel && noSelForm === 0, `sem seleção: botão Enviar desabilitado e sem formulário; cabeçalho "${log4['FRT-03'].h3}", aria-pressed e linha destacada indicam o mesmo ID`);
  await s.ctx.close();

  // FRT-05
  const q = await open('/fretes/solicitacoes', 'transportadora');
  await q.page.waitForSelector('#frt-table tbody tr');
  await sel(q.page, 'FRT-01');
  const fieldsInfo = await q.page.$$eval('#quote-form [name]', (els) => els.map((e) => ({ name: e.name, type: e.type, label: e.labels[0] && e.labels[0].innerText.replace(/\s+/g, ' ').trim(), ariaRequired: e.getAttribute('aria-required'), maxlength: e.getAttribute('maxlength') })));
  await submitQuote(q.page);
  const emptyErrs = await errs(q.page);
  await shot(q.page, 'UX-FRT-05', 'envio_vazio.png');
  const qn0 = (await quotes(q.page)).length;
  const counter0 = await txt(q.page, '#quote-form [data-count]');
  const s501 = 'x'.repeat(501);
  await fillQuote(q.page, { valor: '5000', entrega: '2025-04-16', validade: '2025-04-20', obs: s501 });
  const len501 = (await q.page.inputValue('#quote-form [name="observacoes"]')).length;
  const counter501 = await txt(q.page, '#quote-form [data-count]');
  await submitQuote(q.page);
  const errs501 = await errs(q.page);
  const len501after = (await q.page.inputValue('#quote-form [name="observacoes"]')).length;
  const qn501 = (await quotes(q.page)).length;
  await shot(q.page, 'UX-FRT-05', 'observacoes_501.png');
  await q.page.fill('#quote-form [name="observacoes"]', 'y'.repeat(500));
  const counter500 = await txt(q.page, '#quote-form [data-count]');
  await submitQuote(q.page);
  const q500 = await quotes(q.page);
  // observações vazias (opcional) — nova carga
  await sel(q.page, 'FRT-03');
  await fillQuote(q.page, { valor: '3000', entrega: '2025-04-17', validade: '2025-04-15' });
  await submitQuote(q.page);
  const qEmptyObs = await quotes(q.page);
  const log5 = { fieldsInfo, emptyErrs, qn0, counter0, len501, counter501, errs501, len501after, qn501, counter500, q500, qEmptyObs };
  fs.writeFileSync(path.join(dir('UX-FRT-05'), 'formulario.json'), JSON.stringify(log5, null, 1));
  const byName = Object.fromEntries(fieldsInfo.map((x) => [x.name, x]));
  rec('UX-FRT-05', 'a', ['valor', 'entrega', 'validade', 'observacoes'].every((n) => byName[n]) && ['valor', 'entrega', 'validade'].every((n) => byName[n].ariaRequired === 'true' && emptyErrs[n]) && !emptyErrs.observacoes && qn0 === 0 && /R\$/.test(byName.valor.label),
    `campos=${JSON.stringify(fieldsInfo.map((x) => `${x.name}:${x.label}`))}; envio vazio → erros em ${Object.keys(emptyErrs).join(',')}; cotações criadas=${qn0}`);
  rec('UX-FRT-05', 'b', /opcional/.test(byName.observacoes.label) && !byName.observacoes.maxlength && /^0\/500/.test(counter0) && len501 === 501 && len501after === 501 && /501\/500.*acima do limite/.test(counter501) && errs501.observacoes && qn501 === 0 && q500.length === 1 && q500[0].observacoes.length === 500 && qEmptyObs.length === 2 && /Data estimada de entrega/.test(byName.entrega.label) && /Validade da proposta/.test(byName.validade.label),
    `contador "${counter0}"→"${counter501}"; 501 caracteres mantidos (${len501after}) e rejeitados: "${errs501.observacoes}", 0 cotações; 500 aceitos (${q500.length}); vazio aceito (total ${qEmptyObs.length}); rótulos de data: "${byName.entrega.label}" / "${byName.validade.label}"`);
  await q.ctx.close();

  // FRT-06
  const v = await open('/fretes/solicitacoes', 'transportadora');
  await v.page.waitForSelector('#frt-table tbody tr');
  const log6 = { negativos: [], limites: [] };
  await sel(v.page, 'FRT-02'); // coleta 2025-04-15, prazo 2025-04-20; relógio 2025-04-14
  const neg = [
    ['valor 0', { valor: '0', entrega: '2025-04-16', validade: '2025-04-20' }, 'valor'],
    ['valor 0,00', { valor: '0,00', entrega: '2025-04-16', validade: '2025-04-20' }, 'valor'],
    ['entrega anterior à coleta', { valor: '5000', entrega: '2025-04-14', validade: '2025-04-20' }, 'entrega'],
    ['validade anterior ao relógio', { valor: '5000', entrega: '2025-04-16', validade: '2025-04-13' }, 'validade'],
  ];
  let a6 = true;
  for (const [nome, vals, campo] of neg) {
    await fillQuote(v.page, vals); await submitQuote(v.page);
    const e = await errs(v.page); const inv = await invalid(v.page); const n = (await quotes(v.page)).length;
    const summary = await v.page.locator('#quote-form .form-summary').innerText();
    const focused = await v.page.evaluate(() => document.activeElement.name);
    log6.negativos.push({ nome, vals, erros: e, invalid: inv, cotacoes: n, summary, focused });
    a6 = a6 && Object.keys(e).length === 1 && e[campo] && eq(inv, [campo]) && n === 0 && focused === campo;
  }
  await shot(v.page, 'UX-FRT-06', 'validade_invalida.png');
  rec('UX-FRT-06', 'a', a6, log6.negativos.map((x) => `${x.nome} → ${JSON.stringify(x.erros)} cotações=${x.cotacoes}`).join('; '));
  const lim = [
    ['vazio: valor', { valor: '', entrega: '2025-04-16', validade: '2025-04-20' }, false, 'valor'],
    ['vazio: entrega', { valor: '5000', entrega: '', validade: '2025-04-20' }, false, 'entrega'],
    ['vazio: validade', { valor: '5000', entrega: '2025-04-16', validade: '' }, false, 'validade'],
    ['valor 3 casas 10,555', { valor: '10,555', entrega: '2025-04-16', validade: '2025-04-20' }, false, 'valor'],
    ['entrega > prazo', { valor: '5000', entrega: '2025-04-21', validade: '2025-04-20' }, false, 'entrega'],
    ['entrega = coleta, validade = relógio, valor 2 casas', { valor: '1234,56', entrega: '2025-04-15', validade: '2025-04-14' }, true, null],
    ['entrega = prazo', { valor: '0,01', entrega: '2025-04-20', validade: '2025-04-14' }, true, null],
  ];
  let b6 = true;
  for (const [nome, vals, deveAceitar, campo] of lim) {
    if (!(await v.page.locator('#quote-form').count())) break;
    const before = (await quotes(v.page)).length;
    await fillQuote(v.page, vals); await submitQuote(v.page);
    const after = await quotes(v.page);
    const e = await errs(v.page).catch(() => ({}));
    const ok = deveAceitar ? after.length === before + 1 : after.length === before && e[campo];
    log6.limites.push({ nome, vals, deveAceitar, erros: e, antes: before, depois: after.length, ultima: after[after.length - 1] || null, ok });
    b6 = b6 && !!ok;
  }
  const qs6 = await quotes(v.page);
  b6 = b6 && qs6.length === 2 && qs6[0].valor_centavos === 123456 && qs6[1].valor_centavos === 1 && qs6.every((x) => x.cargaId === 'FRT-02');
  fs.writeFileSync(path.join(dir('UX-FRT-06'), 'validacao.json'), JSON.stringify(log6, null, 1));
  rec('UX-FRT-06', 'b', b6, log6.limites.map((x) => `${x.nome} → ${x.deveAceitar ? 'aceito' : 'bloqueado'}=${x.ok ? 'sim' : 'NÃO'}`).join('; ') + `; valores gravados em centavos=${qs6.map((x) => x.valor_centavos)}`);
  await v.ctx.close();

  // FRT-07
  const e7 = await open('/fretes/solicitacoes', 'transportadora');
  await e7.page.waitForSelector('#frt-table tbody tr');
  await sel(e7.page, 'FRT-01');
  await fillQuote(e7.page, { valor: '4.500,00', entrega: '2025-04-17', validade: '2025-04-16', obs: 'Teste avaliador' });
  await submitQuote(e7.page);
  const q7 = await quotes(e7.page);
  const ok7 = await e7.page.locator('#quote-panel .inline-ok[role="status"]').count() ? await txt(e7.page, '#quote-panel .inline-ok') : null;
  const toast7 = await e7.page.locator('#toasts .toast').count() ? await txt(e7.page, '#toasts .toast') : null;
  const sentList = await txt(e7.page, '#quote-panel .sent');
  const tag7 = await e7.page.$$eval('#frt-table tbody tr', (trs) => trs.filter((r) => /cotação demo/.test(r.innerText)).map((r) => r.querySelector('th').textContent.trim()));
  await shot(e7.page, 'UX-FRT-07', 'envio_sucesso.png');
  rec('UX-FRT-07', 'a', q7.length === 1 && /^DEMO-COT-001$/.test(q7[0].id) && q7[0].cargaId === 'FRT-01' && q7[0].valor_centavos === 450000 && /DEMO-COT-001/.test(ok7 || '') && /FRT-01/.test(ok7 || '') && /DEMO-COT-001/.test(sentList) && eq(tag7, ['FRT-01']),
    `cotação=${JSON.stringify(q7[0])}; feedback="${ok7}"; toast="${(toast7 || '').replace(/\s+/g, ' ')}"; tabela marca ${tag7}`);
  // B1: duplo clique (sem atraso e com atraso de 800 ms)
  // o toast de sucesso não some sozinho e cobre o botão Enviar em 1440x900; fecha-o como um usuário faria
  const closeToasts = async () => { for (const b of await e7.page.locator('#toasts .toast button').all()) await b.click().catch(() => {}); };
  const toastCovers = await e7.page.evaluate(() => { const b = document.querySelector('#quote-form [data-submit]'); if (!b) return null; const r = b.getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!(el && el.closest('#toasts')); });
  await sel(e7.page, 'FRT-03');
  await closeToasts();
  await fillQuote(e7.page, { valor: '3000', entrega: '2025-04-17', validade: '2025-04-16' });
  await e7.page.locator('#quote-form [data-submit]').dblclick();
  await e7.page.waitForTimeout(400);
  const dbl0 = (await quotes(e7.page)).filter((x) => x.cargaId === 'FRT-03').length;
  await e7.page.evaluate(() => window.portalDemo.setMock('latencia', true));
  await sel(e7.page, 'FRT-04');
  await fillQuote(e7.page, { valor: '3100', entrega: '2025-04-18', validade: '2025-04-16' });
  await closeToasts();
  await e7.page.locator('#quote-form [data-submit]').dblclick();
  await e7.page.locator('#quote-form [data-submit]').click({ force: true }).catch(() => {});
  await e7.page.waitForTimeout(1500);
  const dbl800 = (await quotes(e7.page)).filter((x) => x.cargaId === 'FRT-04').length;
  await e7.page.evaluate(() => window.portalDemo.setMock('latencia', false));
  await closeToasts();
  // B2: falha injetada
  await sel(e7.page, 'FRT-05');
  await e7.page.evaluate(() => window.portalDemo.setMock('falhaEnvio', true));
  const vals7 = { valor: '2222,22', entrega: '2025-04-19', validade: '2025-04-15', obs: 'retry' };
  await fillQuote(e7.page, vals7);
  const toastsBefore = await e7.page.locator('#toasts .toast').count();
  await submitQuote(e7.page);
  const failQuotes = (await quotes(e7.page)).filter((x) => x.cargaId === 'FRT-05').length;
  const failMsg = await e7.page.locator('#quote-form .send-error').isVisible() ? await txt(e7.page, '#quote-form .send-error') : null;
  const okAfterFail = await e7.page.locator('#quote-panel .inline-ok').count();
  const toastsAfter = await e7.page.locator('#toasts .toast-success').count();
  const kept = await e7.page.$$eval('#quote-form [name]', (els) => Object.fromEntries(els.map((x) => [x.name, x.value])));
  await shot(e7.page, 'UX-FRT-07', 'falha_injetada.png');
  await e7.page.evaluate(() => window.portalDemo.setMock('falhaEnvio', false));
  await e7.page.locator('#quote-form [data-retry-submit]').click();
  await e7.page.waitForTimeout(250);
  const retryQuotes = (await quotes(e7.page)).filter((x) => x.cargaId === 'FRT-05');
  await shot(e7.page, 'UX-FRT-07', 'retry_sucesso.png');
  const log7 = { toastCobreBotaoAposSucesso: toastCovers, q7, ok7, toast7, sentList, tag7, dbl0, dbl800, failQuotes, failMsg, okAfterFail, toastsBefore, toastsAfter, kept, retryQuotes, all: await quotes(e7.page) };
  fs.writeFileSync(path.join(dir('UX-FRT-07'), 'envio.json'), JSON.stringify(log7, null, 1));
  const keptOk = kept.valor === vals7.valor && kept.entrega === vals7.entrega && kept.validade === vals7.validade && kept.observacoes === vals7.obs;
  rec('UX-FRT-07', 'b', dbl0 === 1 && dbl800 === 1 && failQuotes === 0 && /falha simulada/.test(failMsg || '') && okAfterFail === 0 && keptOk && retryQuotes.length === 1 && retryQuotes[0].valor_centavos === 222222,
    `duplo clique: ${dbl0} cotação (sem atraso) e ${dbl800} (com atraso 800 ms); falha injetada: cotações=${failQuotes}, mensagem="${(failMsg || '').split('\n')[0]}", sucesso inline=${okAfterFail}, dados preservados=${keptOk}; retry → ${retryQuotes.length} cotação ${retryQuotes[0] && retryQuotes[0].id}`);
  await e7.ctx.close();

  // FRT-08
  const m = await open('/fretes/solicitacoes', 'transportadora');
  await m.page.waitForSelector('#frt-table tbody tr');
  await sel(m.page, 'FRT-01');
  const v8 = { valor: '7777,77', entrega: '2025-04-17', validade: '2025-04-16', obs: 'rascunho FRT-01' };
  await fillQuote(m.page, v8);
  await m.page.locator('[data-sel="FRT-02"]').click();
  const dlg = m.page.getByRole('dialog');
  await dlg.waitFor();
  const dlgText = await dlg.innerText();
  const btns = await dlg.locator('.dialog-body button').allInnerTexts();
  await shot(m.page, 'UX-FRT-08', 'confirmacao.png');
  await dlg.getByRole('button', { name: 'Continuar editando' }).click();
  await m.page.waitForTimeout(200);
  const afterKeep = { h3: await txt(m.page, '#quote-cargo'), pressed: await m.page.$$eval('[data-sel][aria-pressed="true"]', (b) => b.map((x) => x.dataset.sel)), vals: await m.page.$$eval('#quote-form [name]', (els) => Object.fromEntries(els.map((x) => [x.name, x.value]))), dataCarga: await m.page.getAttribute('#quote-form', 'data-carga') };
  const keepOk = afterKeep.h3.endsWith('FRT-01') && eq(afterKeep.pressed, ['FRT-01']) && afterKeep.dataCarga === 'FRT-01' && afterKeep.vals.valor === v8.valor && afterKeep.vals.entrega === v8.entrega && afterKeep.vals.validade === v8.validade && afterKeep.vals.observacoes === v8.obs;
  rec('UX-FRT-08', 'a', /Descartar e trocar/.test(btns.join('|')) && /Continuar editando/.test(btns.join('|')) && keepOk,
    `diálogo="${dlgText.replace(/\s+/g, ' ')}"; botões=${JSON.stringify(btns)}; após Continuar: ${JSON.stringify(afterKeep)}`);
  // B: descartar
  await m.page.locator('[data-sel="FRT-02"]').click();
  await m.page.getByRole('dialog').getByRole('button', { name: 'Descartar e trocar' }).click();
  await m.page.waitForTimeout(200);
  const afterDiscard = { h3: await txt(m.page, '#quote-cargo'), pressed: await m.page.$$eval('[data-sel][aria-pressed="true"]', (b) => b.map((x) => x.dataset.sel)), vals: await m.page.$$eval('#quote-form [name]', (els) => Object.fromEntries(els.map((x) => [x.name, x.value]))), dataCarga: await m.page.getAttribute('#quote-form', 'data-carga') };
  await shot(m.page, 'UX-FRT-08', 'apos_descartar.png');
  // Envia para FRT-02 e verifica que nada foi atribuído a FRT-01
  await fillQuote(m.page, { valor: '6000', entrega: '2025-04-18', validade: '2025-04-16' });
  await submitQuote(m.page);
  const q8 = await quotes(m.page);
  // Caso extra: Escape no diálogo equivale a continuar (não troca)
  await sel(m.page, 'FRT-03');
  await fillQuote(m.page, { valor: '1' });
  await m.page.locator('[data-sel="FRT-04"]').click();
  await m.page.getByRole('dialog').waitFor();
  await m.page.keyboard.press('Escape');
  await m.page.waitForTimeout(250);
  const afterEsc = { h3: await txt(m.page, '#quote-cargo'), valor: await m.page.inputValue('#quote-form [name="valor"]') };
  const log8 = { dlgText, btns, afterKeep, afterDiscard, q8, afterEsc, pageErrors: m.errors };
  fs.writeFileSync(path.join(dir('UX-FRT-08'), 'troca_carga.json'), JSON.stringify(log8, null, 1));
  rec('UX-FRT-08', 'b', afterDiscard.h3.endsWith('FRT-02') && eq(afterDiscard.pressed, ['FRT-02']) && afterDiscard.dataCarga === 'FRT-02' && Object.values(afterDiscard.vals).every((x) => x === '') && q8.length === 1 && q8[0].cargaId === 'FRT-02' && q8[0].valor_centavos === 600000,
    `após Descartar: painel ${afterDiscard.h3}, form data-carga=${afterDiscard.dataCarga}, campos=${JSON.stringify(afterDiscard.vals)}; cotações=${JSON.stringify(q8.map((x) => [x.id, x.cargaId, x.valor_centavos]))}; Escape no diálogo mantém ${afterEsc.h3} valor=${afterEsc.valor}`);
  await m.ctx.close();
}

(async () => {
  browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  try {
    try { await ped(); } catch (e) { console.error('ERRO PED', e); R._erroPED = String(e.stack || e); }
    try { await frt(); } catch (e) { console.error('ERRO FRT', e); R._erroFRT = String(e.stack || e); }
  } finally {
    await browser.close();
    fs.writeFileSync(OUT, JSON.stringify({ base: BASE, quando: new Date().toISOString(), navegador: 'Chrome (executablePath) headless 1440x900', R }, null, 1));
  }
})();
