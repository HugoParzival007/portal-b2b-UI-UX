// Mock do negociacao-service (issue #8) contra a ESP-NEG-001 v1.7 que as telas usam.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createNegociacaoApi, participacoes, lerValor, STATUS_NEG, FINAIS } from '../public/js/negociacao.js';
import { IDS } from '../public/js/mercado.js';
import { AGORA_REF } from '../public/js/pedidos.js';

const { P, E } = IDS;
const N = (n) => IDS.negociacao(n);
const T0 = Date.parse(AGORA_REF);
const B = '/api/v1/negociacoes';
const auth = (perfil) => ({ Authorization: `Bearer demo-${perfil}` });
const novo = (opts) => createNegociacaoApi(opts).request;
const get = (req, perfil, url) => req('GET', B + url, { headers: auth(perfil) });
const send = (req, perfil, url, corpo, headers = {}) => req('POST', B + url, { headers: { ...auth(perfil), ...headers }, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
const lance = (req, id, valor, headers) => send(req, 'comprador', `/${id}/lances`, { valor }, headers);
const relogio = () => { const r = { t: T0 }; r.now = () => r.t; return r; };
const evLeilao = (id, extra = {}) => ({
  negociacaoId: id, produtoId: P.MILHO, quantidadeTotal: 20, precoInicial: 2550, incrementoMinimo: 25.5, incrementoMinimoPercentual: 1,
  itens: [
    { fornecimentoId: IDS.fornecimento(1), fornecedorId: E.DEMO, quantidade: 5, precoUnitario: 120, valorItem: 600, participacao: 0.2353 },
    { fornecimentoId: IDS.fornecimento(4), fornecedorId: E.CER, quantidade: 15, precoUnitario: 130, valorItem: 1950, participacao: 0.7647 },
  ],
  iniciaEm: AGORA_REF, encerraEm: new Date(T0 + 3600000).toISOString(), ...extra,
});
const evDireta = (id, extra = {}) => ({ negociacaoId: id, produtoId: P.MILHO, compradorId: E.COMPRADOR, fornecimentoId: IDS.fornecimento(1), fornecedorId: E.DEMO, quantidade: 10, precoUnitario: 130, ...extra });

test('API-04: ordenada por criadoEm desc, filtros modo/status, direta invisível a terceiros', () => {
  const req = novo();
  const todos = get(req, 'comprador', '?size=100').body;
  assert.equal(todos.total, 9);
  assert.ok(!todos.items.some((i) => i.negociacaoId === N(10)));
  assert.deepEqual([todos.items[0].negociacaoId, todos.items.at(-1).negociacaoId], [N(15), N(3)]);
  const ordem = todos.items.map((i) => i.criadoEm);
  assert.deepEqual(ordem, [...ordem].sort().reverse());
  assert.equal(get(req, 'fornecedor', '?size=100').body.total, 7);
  const chaves = ['criadoEm', 'dataFim', 'dataInicio', 'expiraEm', 'modo', 'negociacaoId', 'produtoId', 'status'];
  for (const i of todos.items) {
    assert.deepEqual(Object.keys(i).sort(), chaves);
    if (i.modo === 'VENDA_DIRETA') assert.deepEqual([i.dataInicio, i.dataFim, typeof i.expiraEm], [null, null, 'string']);
    else assert.deepEqual([typeof i.dataInicio, typeof i.dataFim, i.expiraEm], ['string', 'string', null]);
  }
  const diretas = get(req, 'comprador', '?modo=VENDA_DIRETA&size=100').body;
  assert.ok(diretas.items.length === 4 && diretas.items.every((i) => i.modo === 'VENDA_DIRETA'));
  assert.deepEqual(get(req, 'comprador', '?status=DESERTO').body.items.map((i) => i.negociacaoId), [N(8)]);
  for (const url of ['?status=X', '?size=101', '?page=0', '?modo=', '?x=1']) {
    assert.equal(get(req, 'comprador', url).body.codigo, 'VALIDACAO_INVALIDA', url);
  }
  assert.deepEqual(get(req, 'comprador', '?page=2&size=5').body.items.length, 4);
});

test('escopos e contexto', () => {
  const req = novo();
  const a = get(req, 'transportadora', '');
  assert.deepEqual([a.status, a.body.codigo, a.body.title, a.body.detail], [403, 'ACESSO_NEGADO', 'Acesso negado', 'Você não tem permissão para esta operação.']);
  const b = get(req, 'sem-contexto', '');
  assert.deepEqual([b.status, b.body.codigo], [403, 'CONTEXTO_NAO_SELECIONADO']);
  const c = req('GET', B, { headers: { Authorization: 'Bearer expirado' } });
  assert.deepEqual([c.status, c.body.codigo], [401, 'TOKEN_INVALIDO']);
  assert.equal(req('GET', B, {}).body.codigo, 'TOKEN_INVALIDO');
  assert.deepEqual(send(req, 'fornecedor', `/${N(9)}/lances`, { valor: 9999 }).body.codigo, 'ACESSO_NEGADO');
  const d = get(req, 'fornecedor', `/${N(12)}`);
  assert.deepEqual([d.status, d.body.codigo], [404, 'NEGOCIACAO_NAO_ENCONTRADA']);
  assert.equal(get(req, 'comprador', `/${N(10)}`).status, 404);
  assert.equal(get(req, 'comprador', '/xyz').body.codigo, 'VALIDACAO_INVALIDA');
  assert.equal(novo({ falha: () => true })('GET', B, { headers: auth('comprador') }).body.codigo, 'DEPENDENCIA_INDISPONIVEL');
  const vazia = novo({ vazio: () => true })('GET', B, { headers: auth('comprador') }).body;
  assert.deepEqual([vazia.items, vazia.total, vazia.page, vazia.size], [[], 0, 1, 10]);
});

test('RN-09 sigilo do comprador nos lances', () => {
  const req = novo();
  const c = get(req, 'comprador', `/${N(9)}/lances`).body;
  assert.deepEqual(c.items.map((l) => [l.sequencia, l.compradorId]), [[1, 'OCULTO'], [2, E.COMPRADOR]]);
  assert.deepEqual(Object.keys(c.items[0]).sort(), ['compradorId', 'criadoEm', 'lanceId', 'negociacaoId', 'sequencia', 'valor']);
  const f = get(req, 'fornecedor', `/${N(9)}/lances`).body;
  assert.deepEqual(f.items.map((l) => l.compradorId), [E.MERC, E.COMPRADOR]);
  assert.equal(get(req, 'fornecedor', `/${N(8)}`).body.melhorLance, null);
});

test('RN-07 lance mínimo em negociacao(9)', () => {
  const req = novo();
  const d = get(req, 'comprador', `/${N(9)}`).body;
  const min = Math.round(d.melhorLance.valor * 100 + d.incrementoMinimo * 100) / 100;
  const baixo = lance(req, N(9), Math.round(min * 100 - 1) / 100);
  assert.deepEqual([baixo.status, baixo.body.codigo], [422, 'LANCE_INSUFICIENTE']);
  assert.equal(get(req, 'comprador', `/${N(9)}`).body.totalLances, d.totalLances);
  const ok = send(req, 'comprador', `/${N(9)}/lances`, { valor: min, demandaId: IDS.demanda(2) });
  assert.equal(ok.status, 201);
  assert.deepEqual(Object.keys(ok.body).sort(), ['compradorId', 'criadoEm', 'lanceId', 'negociacaoId', 'sequencia', 'valor']);
  assert.deepEqual([ok.body.compradorId, ok.body.sequencia, ok.body.valor], [E.COMPRADOR, d.totalLances + 1, min]);
  assert.equal(get(req, 'comprador', `/${N(9)}`).body.totalLances, d.totalLances + 1);
  assert.equal(lance(req, N(9), 1.234).body.codigo, 'VALIDACAO_INVALIDA');
  assert.equal(send(req, 'comprador', `/${N(9)}/lances`, { valor: min, x: 1 }).body.codigo, 'VALIDACAO_INVALIDA');
  assert.equal(send(req, 'comprador', `/${N(9)}/lances`, { valor: '9999' }).body.codigo, 'VALIDACAO_INVALIDA');
});

test('RN-08 conflito de interesse e lote recalculado em negociacao(14)', () => {
  const req = novo();
  const r = lance(req, N(14), 99999);
  assert.deepEqual([r.status, r.body.codigo, r.body.title, r.body.detail], [403, 'CONFLITO_DE_INTERESSE', 'Acesso negado', 'A empresa não pode negociar com uma oferta própria.']);
  const d = get(req, 'comprador', `/${N(14)}`).body;
  assert.deepEqual([d.status, d.acoesPermitidas, d.quantidadeTotal, d.precoInicial, d.incrementoMinimo], ['ABERTO', [], 30, 3807, 38.07]);
  assert.deepEqual(d.ofertas.map((o) => [o.situacao, o.fornecedorId]), [['CONFIRMADA', E.CER], ['RECUSADA', E.COMPRADOR]]);
  assert.equal(d.ofertas[0].participacao, 1);
  assert.equal(d.compradorId, null);
  assert.deepEqual(Object.keys(d.ofertas[0]).sort(), ['fornecedorId', 'fornecimentoId', 'negociacaoId', 'participacao', 'precoUnitario', 'quantidade', 'situacao', 'valorItem']);
});

test('detalhe do leilão: forma, agora e ações (RN-17)', () => {
  const req = novo();
  const d = get(req, 'comprador', `/${N(9)}`).body;
  assert.deepEqual(Object.keys(d).sort(), ['acoesPermitidas', 'agora', 'compradorId', 'criadoEm', 'dataFim', 'dataInicio', 'encerradoEm', 'incrementoMinimo', 'melhorLance', 'modo', 'negociacaoId', 'ofertas', 'precoInicial', 'produtoId', 'quantidadeTotal', 'status', 'totalLances']);
  assert.deepEqual([d.agora, d.acoesPermitidas, d.quantidadeTotal, d.precoInicial, d.incrementoMinimo, d.melhorLance.compradorId, d.melhorLance.sequencia], [AGORA_REF, ['DAR_LANCE'], 45, 6712.5, 67.13, E.COMPRADOR, 2]);
  assert.equal(get(req, 'fornecedor', `/${N(9)}`).body.acoesPermitidas.length, 0);
  assert.equal(get(req, 'comprador', `/${N(1)}`).body.compradorId, E.COMPRADOR);
  assert.equal(get(req, 'comprador', `/${N(1)}`).body.status, 'ENCERRADO');
});

test('RN-15 modo incompatível', () => {
  const req = novo();
  assert.equal(lance(req, N(12), 10).body.codigo, 'MODO_INCOMPATIVEL');
  assert.equal(send(req, 'comprador', `/${N(9)}/propostas`, { precoUnitario: 100 }).body.codigo, 'MODO_INCOMPATIVEL');
  assert.equal(get(req, 'comprador', `/${N(12)}/lances`).body.codigo, 'MODO_INCOMPATIVEL');
  assert.equal(get(req, 'comprador', `/${N(9)}/propostas`).body.codigo, 'MODO_INCOMPATIVEL');
  assert.equal(send(req, 'comprador', `/${N(9)}/aceitar`).body.codigo, 'MODO_INCOMPATIVEL');
  assert.equal(send(req, 'comprador', `/${N(9)}/recusar`).status, 409);
});

test('RN-05 e RN-10 pelo relógio', () => {
  const r = relogio();
  const req = novo({ now: r.now });
  const d = get(req, 'comprador', `/${N(15)}`).body;
  assert.deepEqual([d.status, d.acoesPermitidas, d.ofertas.map((o) => o.situacao)], ['AGUARDANDO_RESERVAS', [], ['PENDENTE', 'PENDENTE']]);
  assert.deepEqual([lance(req, N(15), 9999).status, lance(req, N(15), 9999).body.codigo], [409, 'LEILAO_NAO_ABERTO']);
  r.t = T0 + 31000;
  const a = get(req, 'comprador', `/${N(15)}`).body;
  assert.deepEqual([a.status, a.acoesPermitidas, a.ofertas.map((o) => o.situacao)], ['ABERTO', ['DAR_LANCE'], ['CONFIRMADA', 'CONFIRMADA']]);
  r.t = Date.parse(d.dataFim);
  assert.deepEqual([get(req, 'comprador', `/${N(15)}`).body.status, get(req, 'comprador', `/${N(15)}`).body.encerradoEm], ['DESERTO', new Date(r.t).toISOString()]);
  const r9 = relogio();
  const req9 = novo({ now: r9.now });
  const x = get(req9, 'comprador', `/${N(9)}`).body;
  r9.t = Date.parse(x.dataFim);
  const e = get(req9, 'comprador', `/${N(9)}`).body;
  assert.deepEqual([e.status, e.compradorId, e.encerradoEm, e.acoesPermitidas], ['ENCERRADO', E.COMPRADOR, x.dataFim, []]);
  assert.equal(lance(req9, N(9), 99999).body.codigo, 'LEILAO_NAO_ABERTO');
  assert.ok(FINAIS.includes(e.status) && STATUS_NEG.LEILAO_DIRETO[e.status] === 'Encerrado com venda');
});

test('RN-05: oferta recusada recalcula o lote', () => {
  const r = relogio();
  const api = createNegociacaoApi({ now: r.now });
  const ev = evLeilao(N(50));
  ev.itens[1].reservaResultado = 'RECUSADA';
  api.abrirLeilao(ev);
  const req = api.request;
  assert.equal(get(req, 'comprador', `/${N(50)}`).body.status, 'AGUARDANDO_RESERVAS');
  r.t += 10000;
  const d = get(req, 'comprador', `/${N(50)}`).body;
  assert.deepEqual([d.status, d.quantidadeTotal, d.precoInicial, d.incrementoMinimo, d.ofertas.map((o) => [o.situacao, o.participacao])], ['ABERTO', 5, 600, 6, [['CONFIRMADA', 1], ['RECUSADA', 0.7647]]]);
  const todas = relogio();
  const api2 = createNegociacaoApi({ now: todas.now });
  api2.abrirLeilao(evLeilao(N(51), { reservaResultado: 'RECUSADA' }));
  todas.t += 10000;
  assert.deepEqual([get(api2.request, 'comprador', `/${N(51)}`).body.status, get(api2.request, 'comprador', `/${N(51)}`).body.compradorId], ['DESERTO', null]);
});

test('participacoes pelo maior resto (RN-05)', () => {
  assert.deepEqual(participacoes([600, 1950]), [0.2353, 0.7647]);
  const t = participacoes([1, 1, 1]);
  assert.equal(Math.round(t.reduce((a, b) => a + b, 0) * 10000), 10000);
  assert.deepEqual(participacoes([600]), [1]);
  assert.equal(Math.round(participacoes([1, 99999]).reduce((a, b) => a + b, 0) * 10000), 10000);
  assert.ok(participacoes([1, 99999])[0] >= 0.0001);
});

test('direta: RN-12, RN-13 e RN-23 em negociacao(12)', () => {
  const req = novo();
  const d = get(req, 'comprador', `/${N(12)}`).body;
  assert.deepEqual([d.acoesPermitidas, d.vez, d.precoOferta, d.reservaSituacao], [['PROPOR', 'ACEITAR', 'RECUSAR'], 'BUYER', 126.9, 'CONFIRMADA']);
  assert.deepEqual(Object.keys(d).sort(), ['acoesPermitidas', 'agora', 'compraImediata', 'compradorId', 'criadoEm', 'encerradoEm', 'expiraEm', 'fornecedorId', 'fornecimentoId', 'modo', 'negociacaoId', 'precoAtual', 'precoOferta', 'produtoId', 'quantidade', 'reservaSituacao', 'status', 'totalPropostas', 'vez']);
  assert.deepEqual(get(req, 'fornecedor', `/${N(13)}`).body.acoesPermitidas, ['PROPOR', 'ACEITAR', 'RECUSAR']);
  const alta = send(req, 'comprador', `/${N(12)}/propostas`, { precoUnitario: 130.01 });
  assert.deepEqual([alta.status, alta.body.codigo], [422, 'PROPOSTA_ACIMA_DA_OFERTA']);
  const ok = send(req, 'comprador', `/${N(12)}/propostas`, { precoUnitario: 125 });
  assert.equal(ok.status, 201);
  assert.deepEqual(Object.keys(ok.body).sort(), ['autor', 'criadoEm', 'negociacaoId', 'precoUnitario', 'propostaId', 'sequencia']);
  assert.deepEqual([ok.body.autor, ok.body.sequencia], ['BUYER', 2]);
  const v = get(req, 'comprador', `/${N(12)}`).body;
  assert.deepEqual([v.vez, v.precoAtual, v.totalPropostas, v.expiraEm, v.acoesPermitidas], ['SUPPLIER', 125, 2, new Date(T0 + 48 * 3600000).toISOString(), ['RECUSAR']]);
  assert.deepEqual([send(req, 'comprador', `/${N(12)}/propostas`, { precoUnitario: 120 }).body.codigo, send(req, 'comprador', `/${N(12)}/aceitar`).body.codigo], ['FORA_DA_VEZ', 'FORA_DA_VEZ']);
  const lista = get(req, 'fornecedor', `/${N(13)}/propostas`).body;
  assert.deepEqual(lista.items.map((p) => [p.autor, p.precoUnitario]), [['SUPPLIER', 128.5], ['BUYER', 125]]);
  const rec = send(req, 'comprador', `/${N(12)}/recusar`);
  assert.deepEqual([rec.status, rec.body.status, rec.body.acoesPermitidas, rec.body.encerradoEm], [200, 'RECUSADO', [], AGORA_REF]);
  assert.equal(send(req, 'comprador', `/${N(12)}/recusar`).body.codigo, 'NEGOCIACAO_ENCERRADA');
});

test('aceitar e RESERVA_PENDENTE', () => {
  const api = createNegociacaoApi();
  const req = api.request;
  const ac = send(req, 'fornecedor', `/${N(13)}/aceitar`);
  assert.deepEqual([ac.status, ac.body.status, ac.body.acoesPermitidas], [200, 'ENCERRADO', []]);
  assert.equal(send(req, 'fornecedor', `/${N(13)}/aceitar`).body.codigo, 'NEGOCIACAO_ENCERRADA');
  assert.equal(send(req, 'fornecedor', `/${N(3)}/aceitar`, { x: 1 }).body.codigo, 'VALIDACAO_INVALIDA');
  assert.equal(send(req, 'comprador', `/${N(12)}/aceitar`, {}).status, 200);
  api.abrirDireta(evDireta(N(60)));
  const p = send(req, 'comprador', `/${N(60)}/aceitar`);
  assert.deepEqual([p.status, p.body.codigo, p.body.detail], [409, 'RESERVA_PENDENTE', 'A reserva do estoque ainda não foi confirmada.']);
  const d = get(req, 'comprador', `/${N(60)}`).body;
  assert.deepEqual([d.status, d.reservaSituacao, d.vez, d.precoAtual, d.totalPropostas, d.acoesPermitidas], ['ABERTO', 'PENDENTE', 'BUYER', 130, 1, ['PROPOR', 'RECUSAR']]);
});

test('RN-24 compra imediata em negociacao(11)', () => {
  const r = relogio();
  const req = novo({ now: r.now });
  const d = get(req, 'comprador', `/${N(11)}`).body;
  assert.deepEqual([d.compraImediata, d.reservaSituacao, d.acoesPermitidas], [true, 'PENDENTE', []]);
  const p = send(req, 'comprador', `/${N(11)}/propostas`, { precoUnitario: 40 });
  assert.deepEqual([p.status, p.body.codigo], [409, 'COMPRA_IMEDIATA']);
  assert.equal(send(req, 'comprador', `/${N(11)}/aceitar`).body.codigo, 'COMPRA_IMEDIATA');
  assert.equal(send(req, 'comprador', `/${N(11)}/recusar`).body.codigo, 'COMPRA_IMEDIATA');
  r.t = T0 + 21000;
  const f = get(req, 'comprador', `/${N(11)}`).body;
  assert.deepEqual([f.status, f.reservaSituacao, f.encerradoEm], ['ENCERRADO', 'CONFIRMADA', new Date(r.t).toISOString()]);
  assert.equal(send(req, 'comprador', `/${N(11)}/propostas`, { precoUnitario: 40 }).body.codigo, 'NEGOCIACAO_ENCERRADA');
});

test('reserva RECUSADA encerra a direta como RECUSADO', () => {
  const r = relogio();
  const api = createNegociacaoApi({ now: r.now });
  api.abrirDireta(evDireta(N(61), { reservaResultado: 'RECUSADA' }));
  r.t += 10000;
  assert.deepEqual([get(api.request, 'comprador', `/${N(61)}`).body.status, get(api.request, 'comprador', `/${N(61)}`).body.reservaSituacao], ['RECUSADO', 'RECUSADA']);
});

test('RN-14 expiração', () => {
  const r = relogio();
  const api = createNegociacaoApi({ now: r.now });
  api.abrirDireta(evDireta(N(62)));
  r.t += 48 * 3600000 - 1;
  assert.equal(get(api.request, 'comprador', `/${N(62)}`).body.status, 'ABERTO');
  r.t += 1;
  const d = get(api.request, 'fornecedor', `/${N(62)}`).body;
  assert.deepEqual([d.status, d.encerradoEm, d.acoesPermitidas], ['EXPIRADO', new Date(r.t).toISOString(), []]);
});

test('abertura assíncrona: 404 antes de disponivelEm e id repetido ignorado', () => {
  const r = relogio();
  const api = createNegociacaoApi({ now: r.now });
  api.abrirLeilao(evLeilao(N(70), { disponivelEm: T0 + 5000 }));
  assert.equal(get(api.request, 'comprador', `/${N(70)}`).status, 404);
  assert.ok(!get(api.request, 'comprador', '?size=100').body.items.some((i) => i.negociacaoId === N(70)));
  r.t += 5000;
  assert.equal(get(api.request, 'comprador', `/${N(70)}`).status, 200);
  api.abrirLeilao(evLeilao(N(70), { quantidadeTotal: 1 }));
  api.abrirDireta(evDireta(N(70)));
  const d = get(api.request, 'comprador', `/${N(70)}`).body;
  assert.deepEqual([d.modo, d.quantidadeTotal], ['LEILAO_DIRETO', 20]);
  api.abrirDireta(evDireta(N(71), { disponivelEm: T0 + 9000 }));
  assert.equal(get(api.request, 'comprador', `/${N(71)}`).status, 404);
  api.abrirLeilao(evLeilao(N(3)));
  assert.equal(get(api.request, 'comprador', `/${N(3)}`).body.modo, 'VENDA_DIRETA');
});

test('a reserva conta a partir de disponivelEm (Mercado abre com 15 s)', () => {
  const r = relogio();
  const api = createNegociacaoApi({ now: r.now });
  api.abrirDireta(evDireta(N(72), { disponivelEm: T0 + 15000 }));
  r.t = T0 + 16000;
  assert.equal(get(api.request, 'comprador', `/${N(72)}`).body.reservaSituacao, 'PENDENTE');
  r.t = T0 + 25000;
  assert.equal(get(api.request, 'comprador', `/${N(72)}`).body.reservaSituacao, 'CONFIRMADA');
});

test('RN-18 idempotência', () => {
  const req = novo();
  const h = { 'Idempotency-Key': 'K1' };
  const min = (() => { const d = get(req, 'comprador', `/${N(9)}`).body; return Math.round(d.melhorLance.valor * 100 + d.incrementoMinimo * 100) / 100; })();
  const a = lance(req, N(9), min, h);
  assert.equal(a.status, 201);
  assert.deepEqual(lance(req, N(9), min, h), a);
  assert.equal(get(req, 'comprador', `/${N(9)}`).body.totalLances, 3);
  const c = lance(req, N(9), min + 100, h);
  assert.deepEqual([c.status, c.body.codigo], [409, 'IDEMPOTENCIA_CONFLITO']);
  assert.equal(lance(req, N(9), min + 100, { 'Idempotency-Key': 'a b' }).body.codigo, 'VALIDACAO_INVALIDA');
  const p = send(req, 'comprador', `/${N(12)}/propostas`, { precoUnitario: 125 }, { 'Idempotency-Key': 'P1' });
  assert.deepEqual(send(req, 'comprador', `/${N(12)}/propostas`, { precoUnitario: 125 }, { 'Idempotency-Key': 'P1' }), p);
  assert.equal(get(req, 'comprador', `/${N(12)}`).body.totalPropostas, 2);
});

test('lerValor', () => {
  assert.deepEqual(lerValor('2.625,50'), { ok: true, valor: 2625.5 });
  assert.deepEqual(lerValor('2625,5'), { ok: true, valor: 2625.5 });
  for (const t of ['2625,505', '', 'abc', '0', '-3']) {
    const r = lerValor(t);
    assert.ok(r.ok === false && typeof r.erro === 'string', t);
  }
});
