// Mock do pedidos-service (issue #1) contra os critérios da ESP-PED-001 v2.2 que a interface usa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPedidosApi, validarDestino, AGORA_REF } from '../public/js/pedidos.js';

const P1 = '32000000-0000-4000-8000-000000000001'; // VENDA_CONCLUIDA, do comprador demo
const P5 = '32000000-0000-4000-8000-000000000005'; // temporário, sem comprador
const P6 = '32000000-0000-4000-8000-000000000006'; // cancelado, sem comprador
const P2 = '32000000-0000-4000-8000-000000000002'; // AGUARDANDO_FRETE
const auth = (perfil) => ({ Authorization: `Bearer demo-${perfil}` });
const novo = (opts) => createPedidosApi(opts).request;
const put = (req, id, corpo, headers = {}) => req('PUT', `/api/v1/pedidos/${id}/destino`, { headers: { ...auth('comprador'), ...headers }, body: JSON.stringify(corpo) });

test('CA-20: destino informado e repetido', () => {
  const req = novo();
  const r1 = put(req, P1, { cidade: 'Anápolis', uf: 'GO', dataEntregaDesejada: '2026-11-27' });
  assert.equal(r1.status, 200);
  assert.equal(r1.body.status, 'AGUARDANDO_FRETE');
  assert.deepEqual(r1.body.destino, { cidade: 'Anápolis', uf: 'GO' });
  assert.equal(r1.body.versao, 4);
  const r2 = put(req, P1, { cidade: ' Anápolis ', uf: 'GO', dataEntregaDesejada: '2026-11-27' });
  assert.equal(r2.status, 200);
  assert.equal(r2.body.versao, 4);
  const hist = req('GET', `/api/v1/pedidos/${P1}/historico`, { headers: auth('comprador') }).body;
  assert.deepEqual(hist.items.map((h) => h.versao), [1, 2, 3, 4]);
  assert.equal(hist.items[3].origem, 'http_destino');
});

test('CA-21: quem não pode informar o destino', () => {
  const req = novo();
  const corpo = { cidade: 'Anápolis', uf: 'GO', dataEntregaDesejada: '2026-11-27' };
  assert.equal(req('PUT', `/api/v1/pedidos/${P1}/destino`, { headers: auth('fornecedor'), body: JSON.stringify(corpo) }).body.codigo, 'ACESSO_NEGADO');
  assert.equal(put(req, P6, corpo).body.codigo, 'PEDIDO_NAO_ENCONTRADO');
  assert.equal(put(req, P1, corpo).status, 200);
  const r = put(req, P1, { cidade: 'Goiânia', uf: 'GO' });
  assert.equal(r.status, 409);
  assert.equal(r.body.codigo, 'TRANSICAO_INVALIDA');
});

test('CA-22: destino inválido não muda o pedido', () => {
  const req = novo();
  for (const corpo of [
    { cidade: 'Anápolis', uf: 'GO', dataEntregaDesejada: '2026-11-19' },
    { cidade: 'Anápolis', uf: 'go' },
    { cidade: '   ', uf: 'GO' },
    { cidade: 'Anápolis', uf: 'GO', frete: 1 },
  ]) assert.equal(put(req, P1, corpo).body.codigo, 'VALIDACAO_INVALIDA', JSON.stringify(corpo));
  assert.equal(req('PUT', `/api/v1/pedidos/${P1}/destino`, { headers: auth('comprador'), body: '{' }).status, 422);
  const det = req('GET', `/api/v1/pedidos/${P1}`, { headers: auth('comprador') }).body;
  assert.equal(det.status, 'VENDA_CONCLUIDA');
  assert.equal(det.versao, 3);
});

test('CA-23: chave de idempotência', () => {
  const req = novo();
  const a = put(req, P1, { cidade: 'Anápolis', uf: 'GO' }, { 'Idempotency-Key': 'dest-1' });
  const b = put(req, P1, { cidade: 'Anápolis', uf: 'GO' }, { 'Idempotency-Key': 'dest-1' });
  assert.equal(a.status, 200);
  assert.deepEqual(b, a);
  assert.equal(put(req, P1, { cidade: 'Goiânia', uf: 'GO' }, { 'Idempotency-Key': 'dest-1' }).body.codigo, 'IDEMPOTENCIA_CONFLITO');
  assert.equal(put(req, P1, { cidade: 'Anápolis', uf: 'GO' }, { 'Idempotency-Key': 'chave inválida' }).status, 422);
});

test('CA-29 / RN-16 / RN-17: visibilidade do fornecedor e do comprador', () => {
  const req = novo();
  const forn = req('GET', '/api/v1/pedidos?size=100', { headers: auth('fornecedor') }).body;
  const comp = req('GET', '/api/v1/pedidos?size=100', { headers: auth('comprador') }).body;
  assert.equal(forn.total, 7);
  assert.ok(forn.items.some((p) => p.pedidoId === P5 && p.compradorId === null));
  assert.equal(comp.total, 4);
  assert.ok(comp.items.every((p) => p.compradorId === 'b2000000-0000-4000-8000-000000000002'));
  assert.equal(req('GET', `/api/v1/pedidos/${P5}`, { headers: auth('comprador') }).body.codigo, 'PEDIDO_NAO_ENCONTRADO');
  // ordem: criadoEm decrescente
  const datas = forn.items.map((p) => p.criadoEm);
  assert.deepEqual(datas, [...datas].sort().reverse());
  assert.deepEqual(Object.keys(comp.items[0]).sort(), ['compradorId', 'criadoEm', 'fornecedorId', 'fornecimentoId', 'negociacaoId', 'pedidoId', 'produtoNome', 'status', 'valorTotal']);
});

test('CA-30: paginação, filtros e parâmetros inválidos', () => {
  const req = novo();
  const h = { headers: auth('fornecedor') };
  const p2 = req('GET', '/api/v1/pedidos?page=2&size=5', h).body;
  assert.deepEqual([p2.page, p2.size, p2.total, p2.items.length], [2, 5, 7, 2]);
  assert.deepEqual(req('GET', '/api/v1/pedidos?page=9', h).body.items, []);
  assert.equal(req('GET', '/api/v1/pedidos?status=CANCELADO', h).body.total, 1);
  assert.equal(req('GET', '/api/v1/pedidos?negociacaoId=31000000-0000-4000-8000-000000000001', h).body.total, 2);
  for (const url of ['/api/v1/pedidos?page=1&size=101', '/api/v1/pedidos?status=CRIADO&status=CANCELADO', '/api/v1/pedidos?x=1',
    '/api/v1/pedidos?page=0', '/api/v1/pedidos?status=criado', '/api/v1/pedidos/abc', `/api/v1/pedidos/${P1}?page=1`]) {
    const r = req('GET', url, h);
    assert.equal(r.status, 422, url);
    assert.equal(r.body.codigo, 'VALIDACAO_INVALIDA', url);
  }
});

test('CA-32 / CA-33: token, contexto, escopo e formato do erro', () => {
  const req = novo();
  const r = req('GET', '/api/v1/pedidos', {});
  assert.equal(r.status, 401);
  assert.deepEqual(Object.keys(r.body).sort(), ['codigo', 'correlationId', 'detail', 'instance', 'status', 'timestamp', 'title', 'type']);
  assert.equal(r.body.instance, '/api/v1/pedidos');
  assert.equal(req('GET', '/api/v1/pedidos', { headers: { Authorization: 'Bearer demo-sem-contexto' } }).body.codigo, 'CONTEXTO_NAO_SELECIONADO');
  assert.equal(req('GET', '/api/v1/pedidos', { headers: auth('transportadora') }).body.codigo, 'ACESSO_NEGADO');
  const cid = req('GET', '/api/v1/pedidos', { headers: { 'X-Correlation-Id': 'teste-ped-01' } }).body.correlationId;
  assert.equal(cid, 'teste-ped-01');
});

test('RN-17: administrador da empresa e suporte só visualizam', () => {
  const req = novo();
  const admin = req('GET', '/api/v1/pedidos?size=100', { headers: auth('admin') }).body;
  assert.equal(admin.total, 5); // 4 comprados + 1 vendido pela empresa do comprador demo
  assert.ok(admin.items.some((p) => p.fornecedorId === 'b2000000-0000-4000-8000-000000000002'));
  assert.equal(req('GET', '/api/v1/pedidos?size=100', { headers: auth('suporte') }).body.total, 8);
  assert.equal(req('GET', `/api/v1/pedidos/${P5}`, { headers: auth('suporte') }).status, 200);
  assert.equal(req('GET', `/api/v1/pedidos/${P5}`, { headers: auth('admin') }).body.codigo, 'PEDIDO_NAO_ENCONTRADO');
  for (const perfil of ['admin', 'suporte']) {
    const r = req('PUT', `/api/v1/pedidos/${P1}/destino`, { headers: auth(perfil), body: JSON.stringify({ cidade: 'Anápolis', uf: 'GO' }) });
    assert.equal(r.body.codigo, 'ACESSO_NEGADO', perfil);
  }
  assert.equal(req('GET', `/api/v1/pedidos/${P1}`, { headers: auth('comprador') }).body.versao, 3);
});

test('falhas simuladas: 503 e lista vazia', () => {
  const req = novo({ falha: (m) => m === 'PUT', vazio: () => true });
  assert.equal(req('GET', '/api/v1/pedidos', { headers: auth('comprador') }).body.total, 0);
  assert.equal(put(req, P1, { cidade: 'Anápolis', uf: 'GO' }).body.codigo, 'DEPENDENCIA_INDISPONIVEL');
});

test('RN-14: repetir destino em pedido aguardando frete; data de hoje é aceita', () => {
  const req = novo();
  assert.equal(put(req, P2, { cidade: 'Anápolis', uf: 'GO', dataEntregaDesejada: '2026-11-27' }).status, 200);
  assert.equal(put(req, P2, { cidade: 'Anápolis', uf: 'GO' }).body.codigo, 'TRANSICAO_INVALIDA');
  assert.equal(put(req, P1, { cidade: 'Anápolis', uf: 'GO', dataEntregaDesejada: AGORA_REF.slice(0, 10) }).status, 200);
});

test('validarDestino: mensagens por campo', () => {
  assert.deepEqual(validarDestino({ cidade: 'Anápolis', uf: 'GO' }, '2026-11-20'), {});
  const e = validarDestino({ cidade: '', uf: '', dataEntregaDesejada: '2026-02-30' }, '2026-11-20');
  assert.deepEqual(Object.keys(e).sort(), ['cidade', 'dataEntregaDesejada', 'uf']);
  assert.ok(validarDestino({ cidade: 'X', uf: 'GO', dataEntregaDesejada: '2026-11-19' }, '2026-11-20').dataEntregaDesejada);
  assert.ok(validarDestino({ cidade: 'x'.repeat(256), uf: 'GO' }, null).cidade);
});
