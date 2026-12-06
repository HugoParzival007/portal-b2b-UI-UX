// Demandas (grupo Compra e Demanda): regras e mock contra o contrato do demanda-service
// (README seção 6 e ESP-01 do repositório LuccaStuart/portal-b2b-compra-demanda).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDemandasApi, createHttpDemandasApi, validarCorpoDemanda, corpoDoFormulario, validarFormulario, mensagemDemanda,
} from '../public/js/demandas.js';

const PRODUTOS = [
  { produto_id: 'PROD-01', nome: 'Soja em grão', unidade: 'TON' },
  { produto_id: 'PROD-02', nome: 'Milho', unidade: 'TON' },
  { produto_id: 'PROD-09', nome: 'Óleo', unidade: 'L' },
];
const AGORA = Date.parse('2025-04-14T21:00:00Z');
const auth = (perfil) => ({ Authorization: `Bearer demo-${perfil}` });
const novo = (opts = {}) => createDemandasApi({ now: () => AGORA, produtos: () => PRODUTOS, ...opts }).request;
const CORPO = { produtoId: 'PROD-01', unidade: 'TON', quantidade: 500, precoMaximo: 2350.5, destino: { cidade: 'Goiânia', uf: 'GO' }, prazoDesejado: '2025-04-20T23:59:59-03:00', tipo: 'UNICA' };
const post = (req, corpo, perfil = 'comprador') => req('POST', '/api/v1/demandas', { headers: auth(perfil), body: JSON.stringify(corpo) });
const lista = (req, q = '', perfil = 'comprador') => req('GET', `/api/v1/demandas${q}`, { headers: auth(perfil) });

// ---------- regras puras ----------

test('corpo válido passa', () => assert.deepEqual(validarCorpoDemanda(CORPO), {}));

test('regras da API: quantidade inteira, preço até 2 casas, UF das 27 siglas, campos fora do contrato', () => {
  assert.ok(validarCorpoDemanda({ ...CORPO, quantidade: 10.5 }).quantidade);
  assert.ok(validarCorpoDemanda({ ...CORPO, quantidade: 0 }).quantidade);
  assert.ok(validarCorpoDemanda({ ...CORPO, precoMaximo: 4.801 }).precoMaximo);
  assert.ok(validarCorpoDemanda({ ...CORPO, precoMaximo: 0 }).precoMaximo);
  assert.deepEqual(validarCorpoDemanda({ ...CORPO, precoMaximo: null }), {});
  assert.ok(validarCorpoDemanda({ ...CORPO, destino: { cidade: 'X', uf: 'XX' } }).uf);
  assert.ok(validarCorpoDemanda({ ...CORPO, destino: { cidade: '  ', uf: 'GO' } }).cidade);
  assert.ok(validarCorpoDemanda({ ...CORPO, compradorId: 'emp-1' }).corpo); // o comprador vem do token
  assert.ok(validarCorpoDemanda({ ...CORPO, unidade: 'M3' }).unidade);
});

test('frequência conforme o tipo (RF-05.2): calendário OU segundos, nunca os dois; única sem frequência', () => {
  assert.deepEqual(validarCorpoDemanda({ ...CORPO, tipo: 'RECORRENTE', frequencia: 'SEMANAL' }), {});
  assert.deepEqual(validarCorpoDemanda({ ...CORPO, tipo: 'RECORRENTE', frequenciaSegundos: 10 }), {});
  assert.ok(validarCorpoDemanda({ ...CORPO, tipo: 'RECORRENTE' }).frequencia);
  assert.ok(validarCorpoDemanda({ ...CORPO, tipo: 'RECORRENTE', frequencia: 'SEMANAL', frequenciaSegundos: 10 }).frequencia);
  assert.ok(validarCorpoDemanda({ ...CORPO, frequencia: 'SEMANAL' }).frequencia);
  assert.ok(validarCorpoDemanda({ ...CORPO, tipo: 'RECORRENTE', frequencia: 'ANUAL' }).frequencia);
});

test('prazo no passado só é recusado quando a tela informa o dia de hoje', () => {
  const passado = { ...CORPO, prazoDesejado: '2025-04-13T23:59:59-03:00' };
  assert.deepEqual(validarCorpoDemanda(passado), {});
  assert.ok(validarCorpoDemanda(passado, '2025-04-14').prazoDesejado);
  assert.deepEqual(validarCorpoDemanda({ ...CORPO, prazoDesejado: '2025-04-14T23:59:59-03:00' }, '2025-04-14'), {});
});

test('formulário -> corpo: unidade do produto, números pt-BR, prazo no fim do dia em Brasília', () => {
  const f = { produtoId: 'PROD-09', quantidade: '1.000', precoMaximo: '4,8', cidade: ' Santos ', uf: 'SP', data: '2025-04-20', tipo: 'recorrente', frequencia: 'MENSAL' };
  assert.deepEqual(corpoDoFormulario(f, PRODUTOS), {
    produtoId: 'PROD-09', unidade: 'L', quantidade: 1000, precoMaximo: 4.8, destino: { cidade: 'Santos', uf: 'SP' },
    prazoDesejado: '2025-04-20T23:59:59-03:00', tipo: 'RECORRENTE', frequencia: 'MENSAL',
  });
  assert.equal(corpoDoFormulario({ ...f, precoMaximo: '' }, PRODUTOS).precoMaximo, null);
  assert.equal('frequencia' in corpoDoFormulario({ ...f, tipo: 'unica' }, PRODUTOS), false);
});

test('formulário vazio: erros nos campos certos', () => {
  const r = validarFormulario({ produtoId: '', quantidade: '', precoMaximo: '', cidade: '', uf: '', data: '', tipo: 'unica', frequencia: '' }, PRODUTOS, '2025-04-14');
  assert.equal(r.valid, false);
  assert.deepEqual(Object.keys(r.errors).sort(), ['cidade', 'data', 'produtoId', 'quantidade', 'uf']);
  const fracao = validarFormulario({ produtoId: 'PROD-01', quantidade: '10,5', precoMaximo: '1,234', cidade: 'X', uf: 'GO', data: '2025-04-20', tipo: 'unica' }, PRODUTOS, '2025-04-14');
  assert.match(fracao.errors.quantidade, /inteiro/);
  assert.match(fracao.errors.precoMaximo, /2 casas/);
});

// ---------- mock no contrato da API ----------

test('criar: 201, Location, comprador e criador vêm do token', () => {
  const r = post(novo(), CORPO);
  assert.equal(r.status, 201);
  assert.equal(r.headers.Location, `/api/v1/demandas/${r.body.demandaId}`);
  assert.equal(r.body.compradorId, 'b2000000-0000-4000-8000-000000000002');
  assert.deepEqual(r.body.criadoPor, { empresaId: r.body.compradorId, usuarioId: 'u-comprador' });
  assert.equal(r.body.status, 'ATIVA');
  assert.equal(r.body.prazoDesejado, '2025-04-21T02:59:59.000Z');
  assert.equal(r.body.frequenciaSegundos, null);
});

test('criar: 422 com errors por campo; produto inexistente e unidade diferente com detail próprio', () => {
  const req = novo();
  const r = post(req, { ...CORPO, quantidade: 10.5, compradorId: 'x' });
  assert.equal(r.status, 422);
  assert.deepEqual(r.body.errors.map((e) => e.campo).sort(), ['body.corpo', 'body.quantidade']);
  assert.equal(r.body.title, 'Unprocessable Entity');
  assert.match(post(req, { ...CORPO, produtoId: 'PROD-99' }).body.detail, /indisponível/);
  const un = post(req, { ...CORPO, unidade: 'KG' });
  assert.equal(un.status, 422);
  assert.match(mensagemDemanda(un), /não confere/);
  assert.equal(mensagemDemanda(r), 'Os dados enviados são inválidos. Revise os campos e tente novamente.');
});

test('401 sem token válido e 403 para quem não é comprador (401 antes de 403)', () => {
  const req = novo();
  assert.equal(req('GET', '/api/v1/demandas', { headers: { Authorization: 'Bearer expirado' } }).status, 401);
  assert.equal(req('GET', '/api/v1/demandas', {}).status, 401);
  for (const perfil of ['fornecedor', 'transportadora', 'admin']) assert.equal(lista(req, '', perfil).status, 403);
  const p = lista(req, '', 'fornecedor').body;
  assert.deepEqual(Object.keys(p).sort(), ['correlationId', 'detail', 'instance', 'status', 'title', 'type']);
});

test('lista: só as do comprador, paginação e ordenação (padrão criadoEm,desc; nulos no fim)', () => {
  const req = novo();
  const r = lista(req);
  assert.equal(r.status, 200);
  assert.equal(r.body.total, 3); // a de outra empresa não aparece
  assert.deepEqual(r.body.items.map((d) => d.demandaId.slice(-1)), ['1', '2', '3']); // mais recente primeiro
  assert.deepEqual(lista(req, '?page=2&size=2').body.items.length, 1);
  const prazo = lista(req, '?sort=prazoDesejado,asc').body.items;
  assert.equal(prazo[prazo.length - 1].prazoDesejado, null);
  assert.deepEqual(lista(req, '?sort=quantidade,desc').body.items.map((d) => d.quantidade), [500, 120, 40]);
});

test('lista: parâmetros inválidos dão 422', () => {
  const req = novo();
  for (const q of ['?size=101', '?size=0', '?page=0', '?sort=senha,asc', '?sort=quantidade,cima', '?sort=quantidade,asc,x']) {
    assert.equal(lista(req, q).status, 422, q);
  }
  assert.equal(lista(req, '?size=100').status, 200);
});

test('consultar e cancelar: 404 para a de outra empresa; cancelar é idempotente e não apaga', () => {
  const req = novo();
  const outra = '37000000-0000-4000-8000-000000000004';
  assert.equal(req('GET', `/api/v1/demandas/${outra}`, { headers: auth('comprador') }).status, 404);
  assert.equal(req('DELETE', `/api/v1/demandas/${outra}`, { headers: auth('comprador') }).status, 404);
  const id = '37000000-0000-4000-8000-000000000001';
  assert.equal(req('DELETE', `/api/v1/demandas/${id}`, { headers: auth('comprador') }).status, 204);
  const c1 = req('GET', `/api/v1/demandas/${id}`, { headers: auth('comprador') }).body;
  assert.equal(c1.status, 'CANCELADA');
  assert.equal(req('DELETE', `/api/v1/demandas/${id}`, { headers: auth('comprador') }).status, 204);
  assert.equal(req('GET', `/api/v1/demandas/${id}`, { headers: auth('comprador') }).body.canceladaEm, c1.canceladaEm);
  assert.equal(lista(req).body.total, 3);
});

test('falha simulada: 503; lista vazia simulada: total 0', () => {
  assert.equal(post(novo({ falha: (m) => m === 'POST' }), CORPO).status, 503);
  assert.equal(lista(novo({ vazio: () => true })).body.total, 0);
});

// ---------- cliente HTTP da API real ----------

test('cliente HTTP: caminho relativo, JSON, token no Authorization e mesmo retorno do mock', async () => {
  const chamadas = [];
  const fetchFn = async (url, opts) => {
    chamadas.push({ url, opts });
    return { status: 201, text: async () => JSON.stringify({ demandaId: 'd1' }), headers: { get: (h) => (h === 'Location' ? '/api/v1/demandas/d1' : null) } };
  };
  const api = createHttpDemandasApi({ fetchFn, token: () => 'tok-123' });
  const r = await api.request('POST', '/api/v1/demandas', { body: JSON.stringify(CORPO) });
  assert.deepEqual(r, { status: 201, body: { demandaId: 'd1' }, headers: { Location: '/api/v1/demandas/d1' } });
  assert.equal(chamadas[0].url, '/api/v1/demandas');
  assert.equal(chamadas[0].opts.headers.Authorization, 'Bearer tok-123');
  assert.equal(chamadas[0].opts.headers['Content-Type'], 'application/json');
  const falhou = await createHttpDemandasApi({ fetchFn: async () => { throw new TypeError('rede'); } }).request('GET', '/api/v1/demandas');
  assert.equal(falhou.status, 503);
});
