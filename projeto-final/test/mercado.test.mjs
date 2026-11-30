// Mock do mercado-service (issue #5) contra as regras da ESP-MRC-001 v0.13 que a interface usa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMercadoApi, lerQuantidade, IDS } from '../public/js/mercado.js';
import { AGORA_REF as AGORA_REF_TESTE } from '../public/js/pedidos.js';

const { P, E } = IDS;
const auth = (perfil) => ({ Authorization: `Bearer demo-${perfil}` });
const novo = (opts) => createMercadoApi(opts).request;
const B = '/api/v1/mercado';
const get = (req, perfil, url) => req('GET', B + url, { headers: auth(perfil) });
const send = (req, perfil, method, url, corpo, headers = {}) => req(method, B + url, { headers: { ...auth(perfil), ...headers }, body: JSON.stringify(corpo) });
const negociar = (req, corpo, headers) => send(req, 'comprador', 'POST', '/negociacoes', corpo, headers);
const aceitar = (req, s, corpo, headers) => send(req, 'fornecedor', 'POST', `/sugestoes-leilao/${s}/aceites`, corpo, headers);

test('API-05: vitrine do menor para o maior preço, apta só com demanda (RN-07)', () => {
  const req = novo();
  const sem = get(req, 'comprador', `/produtos/${P.MILHO}/ofertas?size=100`).body;
  assert.deepEqual(sem.items.map((o) => o.precoUnitario), [124, 126.9, 127, 128.5, 129.9, 135]);
  assert.ok(sem.items.every((o) => o.apta === null));
  const com = get(req, 'comprador', `/produtos/${P.MILHO}/ofertas?demandaId=${IDS.demanda(1)}&size=100`).body;
  const apta = Object.fromEntries(com.items.map((o) => [o.precoUnitario, o.apta]));
  assert.equal(apta[127], false); // oferta da própria empresa
  assert.equal(apta[135], false); // acima do máximo de 132
  assert.equal(apta[124], true);
  const encerrada = get(req, 'comprador', `/produtos/${P.MILHO}/ofertas?demandaId=${IDS.demanda(3)}&size=100`).body;
  assert.ok(encerrada.items.every((o) => o.apta === false));
  assert.equal(get(req, 'fornecedor', `/produtos/${P.MILHO}/ofertas?demandaId=${IDS.demanda(1)}`).body.codigo, 'ACESSO_NEGADO');
  assert.equal(get(req, 'comprador', `/produtos/${P.MILHO}/ofertas?demandaId=${IDS.demanda(4)}`).body.codigo, 'DEMANDA_NAO_ENCONTRADA');
  const p2 = get(req, 'comprador', `/produtos/${P.MILHO}/ofertas?page=2&size=5`).body;
  assert.deepEqual([p2.items.length, p2.total], [1, 6]);
});

test('parâmetros opcionais vazios ou desconhecidos são inválidos', () => {
  const req = novo();
  for (const url of [`/produtos/${P.MILHO}/ofertas?demandaId=`, '/negociacoes?modo=', '/negociacoes?situacao=null', '/negociacoes?page=0', '/negociacoes?size=101', '/negociacoes?x=1']) {
    assert.equal(get(req, 'comprador', url).body.codigo, 'VALIDACAO_INVALIDA', url);
  }
  const s = IDS.sugestao(1);
  assert.equal(aceitar(req, s, { fornecimentoId: IDS.fornecimento(11), quantidade: 10, duracaoLeilaoHoras: null }).body.codigo, 'VALIDACAO_INVALIDA');
  assert.equal(aceitar(req, s, { fornecimentoId: IDS.fornecimento(11), quantidade: 10, duracaoLeilaoHoras: 0 }).body.codigo, 'VALIDACAO_INVALIDA');
  assert.equal(aceitar(req, s, { fornecimentoId: IDS.fornecimento(11), quantidade: 10.123 }).body.codigo, 'VALIDACAO_INVALIDA');
});

test('API-04: balanço só com totais e situação (DG-50)', () => {
  const req = novo();
  const b = get(req, 'fornecedor', `/produtos/${P.LEITE}/balanco`).body;
  assert.deepEqual(Object.keys(b).sort(), ['demandaTotal', 'excessoDemanda', 'ofertaTotal', 'produtoId', 'situacao', 'situacaoDesde']);
  assert.deepEqual([b.ofertaTotal, b.demandaTotal, b.excessoDemanda, b.situacao], [800, 1000, 200, 'DEMANDA_EXCEDENTE']);
  assert.equal(get(req, 'comprador', `/produtos/${P.MILHO}/balanco`).body.situacao, 'OFERTA_SUFICIENTE');
});

test('API-07: abre negociação direta, com idempotência e erros de negócio', () => {
  const req = novo();
  const corpo = { demandaId: IDS.demanda(1), fornecimentoId: IDS.fornecimento(5), quantidade: 20.5, compraImediata: true };
  const a = negociar(req, corpo, { 'Idempotency-Key': 'neg-1' });
  assert.equal(a.status, 201);
  assert.deepEqual([a.body.modo, a.body.quantidadeTotal, a.body.valorReferencia, a.body.compraImediata], ['VENDA_DIRETA', 20.5, 2542, true]);
  assert.deepEqual(negociar(req, corpo, { 'Idempotency-Key': 'neg-1' }), a);
  assert.equal(negociar(req, { ...corpo, quantidade: 1 }, { 'Idempotency-Key': 'neg-1' }).body.codigo, 'IDEMPOTENCIA_CONFLITO');
  assert.equal(negociar(req, corpo).body.codigo, 'NEGOCIACAO_JA_ABERTA');
  assert.equal(get(req, 'comprador', `/demandas/${IDS.demanda(1)}`).body.saldoNegociavel, 24.5);
  const casos = [
    [{ fornecimentoId: IDS.fornecimento(6) }, 'CONFLITO_DE_INTERESSE'],
    [{ fornecimentoId: IDS.fornecimento(7) }, 'PRECO_ACIMA_DO_MAXIMO'],
    [{ fornecimentoId: IDS.fornecimento(2) }, 'PRODUTO_DIFERENTE'],
    [{ demandaId: IDS.demanda(3) }, 'DEMANDA_ENCERRADA'],
    [{ fornecimentoId: IDS.fornecimento(8), quantidade: 30 }, 'QUANTIDADE_ACIMA_DO_SALDO'],
    [{ demandaId: IDS.demanda(4) }, 'DEMANDA_NAO_ENCONTRADA'],
  ];
  for (const [mudar, codigo] of casos) assert.equal(negociar(req, { ...corpo, fornecimentoId: IDS.fornecimento(8), quantidade: 1, ...mudar }).body.codigo, codigo, codigo);
  assert.equal(send(req, 'fornecedor', 'POST', '/negociacoes', corpo).body.codigo, 'ACESSO_NEGADO');
  assert.equal(negociar(req, { ...corpo, compraImediata: null }).body.codigo, 'VALIDACAO_INVALIDA');
});

test('API-08/09: visibilidade RN-12, filtros e contexto do leilão aberto (RN-24)', () => {
  const req = novo();
  assert.equal(get(req, 'comprador', '/negociacoes?size=100').body.total, 6);
  assert.equal(get(req, 'fornecedor', '/negociacoes?size=100').body.total, 4);
  assert.equal(get(req, 'fornecedor', `/negociacoes/${IDS.negociacao(11)}`).body.codigo, 'NEGOCIACAO_NAO_ENCONTRADA');
  assert.equal(get(req, 'comprador', `/negociacoes/${IDS.negociacao(10)}`).body.codigo, 'NEGOCIACAO_NAO_ENCONTRADA');
  assert.deepEqual(get(req, 'comprador', '/negociacoes?modo=LEILAO_DIRETO&situacao=ABERTA').body.items.map((n) => n.negociacaoId), [IDS.negociacao(9)]);
  const l = get(req, 'fornecedor', `/negociacoes/${IDS.negociacao(9)}`).body;
  assert.equal(l.contextoProduto.situacao, 'DEMANDA_EXCEDENTE');
  assert.deepEqual(l.itens.map((i) => i.participacao), [0.4444, 0.5556]);
  assert.equal(get(req, 'fornecedor', `/negociacoes/${IDS.negociacao(1)}`).body.contextoProduto, null);
});

test('API-10: só sugestões ativas, sem nomes de outros fornecedores (RN-16)', () => {
  const req = novo();
  const r = get(req, 'fornecedor', '/sugestoes-leilao').body;
  assert.deepEqual(r.items.map((s) => s.situacao), ['ABERTA', 'EM_FORMACAO', 'EM_FORMACAO']);
  assert.ok(!JSON.stringify(r).includes(E.COOP) && !JSON.stringify(r).includes(E.LAT));
  const sorgo = r.items.find((s) => s.produtoId === P.SORGO);
  assert.deepEqual([sorgo.quantidadeNoLote, sorgo.fornecedoresNoLote, sorgo.minhaParticipacao.participacao], [50, 2, 0.4]);
  assert.equal(get(req, 'comprador', '/sugestoes-leilao').body.codigo, 'ACESSO_NEGADO');
});

test('API-11: primeiro aceite abre a janela com a duração; (b) todos aceitaram converte', () => {
  const req = novo();
  const a = aceitar(req, IDS.sugestao(1), { fornecimentoId: IDS.fornecimento(11), quantidade: 60, duracaoLeilaoHoras: 36 }, { 'Idempotency-Key': 'ac-1' });
  assert.equal(a.status, 201);
  assert.deepEqual([a.body.situacao, a.body.duracaoLeilaoHoras, a.body.janelaEncerraEm], ['EM_FORMACAO', 36, '2026-11-20T16:00:00.000Z']);
  assert.deepEqual(aceitar(req, IDS.sugestao(1), { fornecimentoId: IDS.fornecimento(11), quantidade: 60, duracaoLeilaoHoras: 36 }, { 'Idempotency-Key': 'ac-1' }), a);
  assert.equal(aceitar(req, IDS.sugestao(1), { fornecimentoId: IDS.fornecimento(11), quantidade: 1 }).body.codigo, 'ACEITE_JA_REGISTRADO');
  assert.equal(aceitar(req, IDS.sugestao(2), { fornecimentoId: IDS.fornecimento(12), quantidade: 1 }).body.codigo, 'OFERTA_DE_OUTRA_EMPRESA');
  assert.equal(aceitar(req, IDS.sugestao(2), { fornecimentoId: IDS.fornecimento(1), quantidade: 1 }).body.codigo, 'PRODUTO_DIFERENTE');
  assert.equal(aceitar(req, IDS.sugestao(2), { fornecimentoId: IDS.fornecimento(3), quantidade: 301 }).body.codigo, 'QUANTIDADE_INDISPONIVEL');
  // Leite: só a Laticínios e a empresa demo são elegíveis; o aceite fecha o lote e devolve a duração em vigor (48 h).
  const c = aceitar(req, IDS.sugestao(2), { fornecimentoId: IDS.fornecimento(3), quantidade: 100, duracaoLeilaoHoras: 5 });
  assert.deepEqual([c.body.situacao, c.body.duracaoLeilaoHoras], ['CONVERTIDA', 48]);
  const n = get(req, 'fornecedor', `/negociacoes/${c.body.negociacaoId}`).body;
  assert.deepEqual([n.modo, n.quantidadeTotal, n.itens.length, n.sugestaoId], ['LEILAO_DIRETO', 500, 2, IDS.sugestao(2)]);
  assert.ok(!get(req, 'fornecedor', '/sugestoes-leilao').body.items.some((s) => s.sugestaoId === IDS.sugestao(2)));
});

test('API-12/13: alterar até livre + atual (RN-19) e sair do lote', () => {
  const req = novo();
  const url = `/sugestoes-leilao/${IDS.sugestao(3)}/aceites/${IDS.fornecimento(13)}`;
  assert.equal(send(req, 'fornecedor', 'PUT', url, { quantidade: 100.01 }).body.codigo, 'QUANTIDADE_INDISPONIVEL');
  assert.equal(send(req, 'fornecedor', 'PUT', url, { quantidade: 100 }).body.minhaParticipacao.quantidade, 100);
  assert.equal(send(req, 'fornecedor', 'PUT', `/sugestoes-leilao/${IDS.sugestao(3)}/aceites/${IDS.fornecimento(14)}`, { quantidade: 1 }).body.codigo, 'ACEITE_NAO_ENCONTRADO');
  const sair = req('DELETE', B + url, { headers: auth('fornecedor') });
  assert.deepEqual(sair, { status: 204, body: null });
  assert.equal(req('DELETE', B + url, { headers: auth('fornecedor') }).body.codigo, 'ACEITE_NAO_ENCONTRADO');
  // Último aceite sai com o gatilho válido: volta a ABERTA, sem janela e com a duração padrão.
  const r2 = novo();
  aceitar(r2, IDS.sugestao(1), { fornecimentoId: IDS.fornecimento(11), quantidade: 10, duracaoLeilaoHoras: 72 });
  assert.equal(r2('DELETE', `${B}/sugestoes-leilao/${IDS.sugestao(1)}/aceites/${IDS.fornecimento(11)}`, { headers: auth('fornecedor') }).status, 204);
  const s1 = get(r2, 'fornecedor', '/sugestoes-leilao').body.items.find((s) => s.sugestaoId === IDS.sugestao(1));
  assert.deepEqual([s1.situacao, s1.janelaEncerraEm, s1.duracaoLeilaoHoras], ['ABERTA', null, 24]);
});

test('RN-21: (a) fim da janela e (c) gatilho que deixa de valer', () => {
  let t = Date.parse(AGORA_REF_TESTE);
  const req = novo({ now: () => t });
  t += 26 * 60000; // passa a janela do sorgo (25 min)
  const ativas = get(req, 'fornecedor', '/sugestoes-leilao').body.items;
  assert.ok(!ativas.some((s) => s.produtoId === P.SORGO));
  assert.equal(get(req, 'fornecedor', '/negociacoes?modo=LEILAO_DIRETO&situacao=ABERTA').body.total, 2);
  // Comprador abre direta de 250 cx de leite: a demanda cai para 750 < 800 de oferta e o lote em formação vira leilão.
  assert.equal(negociar(req, { demandaId: IDS.demanda(2), fornecimentoId: IDS.fornecimento(3), quantidade: 250 }).status, 201);
  assert.ok(!get(req, 'fornecedor', '/sugestoes-leilao').body.items.some((s) => s.produtoId === P.LEITE));
  assert.equal(get(req, 'fornecedor', '/negociacoes?modo=LEILAO_DIRETO&situacao=ABERTA').body.total, 3);
});

test('erros gerais: token, contexto, perfil e falha de dependência', () => {
  const req = createMercadoApi({ falha: (m) => m === 'POST' }).request;
  assert.equal(req('GET', `${B}/negociacoes`, { headers: { Authorization: 'Bearer expirado' } }).status, 401);
  assert.equal(req('GET', `${B}/negociacoes`, { headers: auth('sem-contexto') }).body.codigo, 'CONTEXTO_NAO_SELECIONADO');
  assert.equal(get(req, 'transportadora', '/negociacoes').body.codigo, 'ACESSO_NEGADO');
  assert.equal(negociar(req, {}).body.codigo, 'DEPENDENCIA_INDISPONIVEL');
  assert.equal(get(req, 'comprador', `/produtos/${'0'.repeat(8)}-0000-4000-8000-000000000000/ofertas`).body.codigo, 'PRODUTO_NAO_ENCONTRADO');
});

test('lerQuantidade: positiva, 2 casas, máximo 9.999.999.999,99', () => {
  assert.deepEqual(lerQuantidade('1.200,5'), { ok: true, valor: 1200.5 });
  assert.equal(lerQuantidade('9999999999,99').valor, 9999999999.99);
  for (const t of ['', '0', '1,234', '-1', '10000000000', 'abc', '1,']) assert.equal(lerQuantidade(t).ok, false, t);
});

test('aoAbrir recebe o evento da direta (API-07) e do fechamento do lote', () => {
  let t = Date.parse(AGORA_REF_TESTE);
  const eventos = [];
  const req = novo({ now: () => t, aoAbrir: (e) => eventos.push(e) });
  const r = negociar(req, { demandaId: IDS.demanda(1), fornecimentoId: IDS.fornecimento(5), quantidade: 20.5, compraImediata: true });
  assert.equal(eventos.length, 1);
  assert.deepEqual(eventos[0], { modo: 'VENDA_DIRETA', negociacaoId: r.body.negociacaoId, produtoId: r.body.produtoId, compradorId: E.COMPRADOR, fornecimentoId: IDS.fornecimento(5), fornecedorId: r.body.fornecedorId, quantidade: 20.5, precoUnitario: r.body.precoUnitario, compraImediata: true });
  t += 26 * 60000; // passa a janela do sorgo: o lote vira leilão
  get(req, 'fornecedor', '/sugestoes-leilao');
  const ev = eventos.find((e) => e.modo === 'LEILAO_DIRETO');
  const soma = ev.itens.reduce((a, i) => a + i.valorItem, 0);
  assert.equal(ev.precoInicial, Math.round(soma * 100) / 100);
  assert.equal(ev.incrementoMinimoPercentual, 1);
  assert.equal(ev.incrementoMinimo, Math.max(0.01, Math.round(ev.precoInicial) / 100));
  assert.ok(ev.itens.every((i) => i.participacao > 0 && i.fornecimentoId && i.fornecedorId));
  assert.deepEqual([ev.iniciaEm < ev.encerraEm, ev.quantidadeTotal, ev.produtoId], [true, 50, P.SORGO]);
});
