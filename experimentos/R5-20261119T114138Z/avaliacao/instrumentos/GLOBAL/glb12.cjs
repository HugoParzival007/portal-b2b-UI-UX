// TC-GLB-12 Coerência de fixtures (dados servidos + conferência na interface + relógio do cenário)
const { evDir, launch, openAs, settle, makeRecorder, path, BASE, fs } = require('./lib.cjs');
const ID = 'UX-GLB-12';
const APROVADA = 'C:/Projetos/portal-b2b-UI-UX/experimentos/R5-20261119T114138Z/entrada/07_FIXTURES_DEMO.json';
const ROUTES = ['/dashboard', '/fornecimentos', '/demandas/nova', '/negociacoes/NG-2048', '/pedidos/PD-4578', '/fretes/solicitacoes', '/fretes/entregas/FR-1084'];
const brl = (c) => 'R$ ' + (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 }).replace(/\s/g, ' ');

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();
  let page = await openAs(ctx, '/dashboard', 'comprador');
  const served = await page.evaluate(async () => (await fetch('/fixtures.json')).text());
  rec.ok('A fixture servida é idêntica à aprovada', served === fs.readFileSync(APROVADA, 'utf8'));
  const f = JSON.parse(served);
  // IDs únicos por cenário
  const dup = [];
  const uniq = (name, arr) => { const ids = arr.map((x) => x.id); if (new Set(ids).size !== ids.length) dup.push(name); };
  uniq('DASH.negociacoes', f['DASH-A'].negociacoes); uniq('DASH.cotacoes', f['DASH-A'].cotacoes); uniq('DASH.atividades', f['DASH-A'].atividades);
  uniq('FOR-A', f['FOR-A'].itens); uniq('FOR-PAG', f['FOR-PAG'].itens); uniq('NEG.propostas', f['NEG-A'].propostas);
  uniq('FRT', f['FRT-A'].cargas); uniq('RAS.eventos', f['RAS-A'].eventos); uniq('RAS.docs', f['RAS-A'].documentos);
  rec.ok('A IDs únicos dentro de cada cenário', dup.length === 0, JSON.stringify(dup));
  // referências
  const refs = [...f['DASH-A'].negociacoes, ...f['DASH-A'].atividades].map((x) => x.rota).filter(Boolean);
  rec.ok('A referências (rotas) existem em NAV-01', refs.every((r) => ROUTES.includes(r)), JSON.stringify(refs));
  // relações numéricas
  const N = f['NEG-A'];
  const negTot = N.propostas.every((p) => p.preco_t_centavos * N.quantidade_t === p.total_centavos);
  const dashNg = f['DASH-A'].negociacoes.find((x) => x.id === 'NG-2048');
  const P = f['PED-A'];
  const linhas = P.itens.map((i) => Math.floor((i.qtd_milesimos * i.preco_centavos + 500) / 1000));
  const sub = linhas.reduce((a, b) => a + b, 0);
  rec.ok('A NEG-A: total = quantidade × preço em cada proposta', negTot);
  rec.ok('A DASH NG-2048 concorda com NEG-A (produto, fornecedor, valor)', dashNg.produto === N.produto && dashNg.fornecedor === N.propostas[0].fornecedor && dashNg.valor_centavos === N.propostas[0].total_centavos, JSON.stringify(dashNg));
  rec.ok('A PED-A: subtotal e total concordam (frete uma vez)', sub === P.subtotal_centavos && sub + P.frete_centavos === P.total_centavos && P.servico_frete.valor_centavos === P.frete_centavos, `${sub}/${P.subtotal_centavos}`);
  rec.ok('A atividade do pedido: PD-4578 / AgroBrasil concorda com PED-A', f['DASH-A'].atividade_pedido.id === P.id && f['DASH-A'].atividade_pedido.fornecedor === P.fornecedor);
  rec.ok('A RAS-A: eventos concluídos e total concordam', f['RAS-A'].eventos.filter((e) => e.concluido).length === f['RAS-A'].eventos_concluidos && f['RAS-A'].eventos.length === f['RAS-A'].eventos_total);
  rec.ok('A FRT-A: coleta <= prazo em todas as cargas', f['FRT-A'].cargas.every((c) => c.coleta <= c.prazo));
  // UI exibe os mesmos valores
  const dashTxt = (await page.locator('#main-content').textContent()).replace(/\s+/g, ' ');
  rec.ok('A UI dashboard mostra NG-2048 com valor da fixture', dashTxt.includes(brl(dashNg.valor_centavos)), brl(dashNg.valor_centavos));
  const atv = await page.$$eval('.activity li', (l) => l.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  await page.close();
  page = await openAs(ctx, '/negociacoes/NG-2048', 'comprador');
  const negTxt = (await page.locator('#main-content').textContent()).replace(/\s+/g, ' ');
  rec.ok('A UI negociação: totais das propostas = fixture; quantidade e destino', N.propostas.every((p) => negTxt.includes(brl(p.total_centavos))) && negTxt.includes('500 t') && negTxt.includes(N.destino) && negTxt.includes('20/04/2025'));
  const deadline = await page.locator('#deadline').textContent();
  await page.close();
  page = await openAs(ctx, '/pedidos/PD-4578', 'comprador');
  const pedTxt = (await page.locator('#main-content').textContent()).replace(/\s+/g, ' ');
  rec.ok('A UI pedido: subtotal, frete, total, fornecedor e destino = fixture', [brl(P.subtotal_centavos), brl(P.frete_centavos), brl(P.total_centavos), P.fornecedor, P.destino].every((s) => pedTxt.includes(s)), [brl(P.subtotal_centavos), brl(P.total_centavos)].join(' '));
  const linkPed = await page.locator('#main-content a[href*="FR-1084"], #main-content a[href*="NG-2048"]').count();
  await page.close();
  page = await openAs(ctx, '/fretes/entregas/FR-1084', 'comprador');
  const rasTxt = (await page.locator('#main-content').textContent()).replace(/\s+/g, ' ');
  const R = f['RAS-A'];
  rec.ok('A UI rastreamento: quantidade, valor, origem, destino = fixture', rasTxt.includes('24 t') && rasTxt.includes(brl(R.valor_centavos)) && rasTxt.includes(R.origem) && rasTxt.includes(R.destino));
  const rasRel = await page.locator('#ras-tl .note').textContent();
  const linkRas = await page.locator('#main-content a[href*="PD-4578"], #main-content a[href*="NG-2048"]').count();
  await page.close();
  page = await openAs(ctx, '/negociacoes/NG-2048', 'comprador');
  const negLinks = await page.locator('#main-content a[href*="PD-4578"], #main-content a[href*="FR-1084"]').count();
  await page.close();
  // B: relógio do cenário vs relógio real (data real ≠ REFERENCE_DATE)
  rec.ok('B dashboard: tempo relativo pelo relógio do cenário (ACT-01 16:00 vs ref 18:00 = 2 h)', /há 2 h/.test(atv[0]) && atv.some((a) => /pedido #4578/.test(a) && /há 6 h/.test(a)), JSON.stringify(atv));
  rec.ok('B negociação: contagem até 12:18 a partir de 10:00 do cenário', /0?2h 1[78]min/.test(deadline.replace(/\s+/g, ' ')), deadline.replace(/\s+/g, ' '));
  rec.ok('B rastreamento: última atualização relativa ao relógio do cenário (2 h)', /há 2 h/.test(rasRel), rasRel.replace(/\s+/g, ' '));
  // Mesmo resultado com relógio do sistema deslocado (+400 dias)
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await p2.clock.install({ time: new Date('2028-01-01T10:00:00-03:00') });
  await p2.goto(BASE + '/dashboard');
  await p2.waitForFunction(() => window.portalDemo && !document.querySelector('#main-content .state-loading'));
  const atv2 = await p2.$$eval('.activity li', (l) => l.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  rec.ok('B relógio do sistema em 2028 não altera tempos relativos do cenário', JSON.stringify(atv2) === JSON.stringify(atv), JSON.stringify(atv2));
  await ctx2.close();
  rec.ok('B cenários independentes não ligados como mesma operação', linkPed === 0 && linkRas === 0 && negLinks === 0 && /independente/.test(pedTxt) && /independente/.test(rasTxt), JSON.stringify({ linkPed, linkRas, negLinks }));
  await browser.close();
  const out = rec.save();
  const a = rec.checks.filter((c) => c.name.startsWith('A')), b = rec.checks.filter((c) => c.name.startsWith('B'));
  console.log('A', a.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', 'B', b.every((c) => c.pass) ? 'PASSOU' : 'FALHOU', out);
})().catch((e) => { console.error(e); process.exit(2); });
