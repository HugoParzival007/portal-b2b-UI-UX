import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createAuthProxy } from '../auth-proxy.mjs';
import { perfilOf, availableContextOptions, problemaSenha, detect, loginUrl, destinoSeguro, loginSe401 } from '../public/js/auth.js';
import { createServer } from '../server.js';

// Identity-Service falso: mesmo formato observado na instância real (login, switch-context, me, refresh, logout).
function fakeIdentity({ expireFirstAccess = false } = {}) {
  const calls = [];
  let access = 'tmp-1', expired = expireFirstAccess, revoked = false;
  const fetchFn = async (url, { method, headers, body }) => {
    const p = new URL(url).pathname, b = body && JSON.parse(body);
    calls.push({ p, method, auth: headers.Authorization, body: b });
    const json = (status, data) => ({ status, text: async () => JSON.stringify(data) });
    if (p === '/api/v1/auth/login') {
      if (b.password === 'Temporaria#123') return json(403, { code: 'ERR-AUTH-011', detail: 'Troca de palavra-passe obrigatória' });
      if (b.password !== 'ok') return json(422, { code: 'ERR-VAL-003', detail: 'Política violada' });
      return json(200, { access_token: access, refresh_token: 'rt-1', refresh_expires_in: 604800, user: { id: 'u1' }, available_contexts: [{ tenant_id: 't1', available_scopes: ['BUYER'] }, { tenant_id: 't2', available_scopes: ['BUYER'] }] });
    }
    if (p === '/api/v1/auth/change-password') {
      if (b.current_password !== 'Temporaria#123') return json(401, { code: 'ERR-AUTH-001', detail: 'Credenciais inválidas' });
      if (b.new_password.length < 12) return json(422, { code: 'ERR-VAL-003', detail: 'Política violada' });
      return { status: 204, text: async () => '' };
    }
    if (p === '/api/v1/auth/refresh') { if (revoked) return json(401, { code: 'ERR-AUTH-002' }); access = 'tmp-2'; expired = false; return json(200, { access_token: access, refresh_token: 'rt-2' }); }
    if (headers.Authorization !== `Bearer ${access}` || expired || revoked) return json(401, { code: 'ERR-AUTH-002' });
    if (p === '/api/v1/auth/switch-context') { access = 'ctx-1'; return json(200, { access_token: 'ctx-1', context: { tenant_id: b.target_tenant_id, active_scope: b.target_scope } }); }
    if (p === '/api/v1/auth/me') return json(200, { active_scope: 'BUYER', tenant_id: 't2' });
    if (p === '/api/v1/auth/logout') { revoked = true; return { status: 204, text: async () => '' }; }
    return json(404, {});
  };
  return { fetchFn, calls, revoke: () => { revoked = true; } };
}

async function withProxy(opts, fn) {
  const id = fakeIdentity(opts);
  const handle = createAuthProxy({ base: 'http://identity.test', fetchFn: id.fetchFn });
  const srv = http.createServer(async (req, res) => { if (!(await handle(req, res, new URL(req.url, 'http://x').pathname))) { res.writeHead(404); res.end(); } });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try { await fn(base, id); } finally { srv.close(); }
}
const post = (base, path, body, cookie) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) }, body: JSON.stringify(body) });
const sidFrom = r => r.headers.get('set-cookie').split(';')[0];

test('login define cookie httpOnly e não expõe token ao navegador', () => withProxy({}, async base => {
  const r = await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' });
  assert.equal(r.status, 200);
  const sc = r.headers.get('set-cookie');
  assert.match(sc, /^s=[A-Za-z0-9_-]{40,};/); assert.match(sc, /HttpOnly/); assert.match(sc, /SameSite=Strict/);
  const body = await r.json();
  assert.equal(body.contexts.length, 2);
  assert.ok(!JSON.stringify(body).includes('tmp-1') && !JSON.stringify(body).includes('rt-1'));
  assert.ok(!sc.includes('tmp-1'), 'cookie não carrega o token em texto claro');
}));

test('login com senha inválida repassa o erro do Identity e não cria sessão', () => withProxy({}, async base => {
  const r = await post(base, '/api/auth/login', { email: 'a@b.c', password: 'x' });
  assert.equal(r.status, 422); assert.equal((await r.json()).code, 'ERR-VAL-003');
  assert.equal(r.headers.get('set-cookie'), null);
}));

test('primeiro acesso: login com senha temporária repassa 403 ERR-AUTH-011 sem criar sessão', () => withProxy({}, async base => {
  const r = await post(base, '/api/auth/login', { email: 'a@b.c', password: 'Temporaria#123' });
  assert.equal(r.status, 403); assert.equal((await r.json()).code, 'ERR-AUTH-011');
  assert.equal(r.headers.get('set-cookie'), null);
}));

test('change-password: anônima, só as 3 chaves, 204 sem cookie; erros do Identity passam; corpo inválido dá 400', () => withProxy({}, async (base, id) => {
  const ok = await post(base, '/api/auth/change-password', { email: 'a@b.c', current_password: 'Temporaria#123', new_password: 'Nova#Senha2026', extra: 1 });
  assert.equal(ok.status, 204); assert.equal(await ok.text(), ''); assert.equal(ok.headers.get('set-cookie'), null);
  const call = id.calls.at(-1);
  assert.equal(call.p, '/api/v1/auth/change-password'); assert.equal(call.method, 'POST'); assert.equal(call.auth, undefined);
  assert.deepEqual(call.body, { email: 'a@b.c', current_password: 'Temporaria#123', new_password: 'Nova#Senha2026' });
  const r401 = await post(base, '/api/auth/change-password', { email: 'a@b.c', current_password: 'errada', new_password: 'Nova#Senha2026' });
  assert.equal(r401.status, 401); assert.equal((await r401.json()).code, 'ERR-AUTH-001');
  const r422 = await post(base, '/api/auth/change-password', { email: 'a@b.c', current_password: 'Temporaria#123', new_password: 'curta' });
  assert.equal(r422.status, 422); assert.equal((await r422.json()).code, 'ERR-VAL-003');
  assert.equal((await post(base, '/api/auth/change-password', { email: 'a@b.c', new_password: 'x' })).status, 400);
  assert.equal(id.calls.length, 3, 'corpo inválido não chega ao Identity');
}));

test('política da senha nova no navegador espelha a do Identity', () => {
  assert.equal(problemaSenha('Nova#Senha2026', 'Temporaria#123'), '');
  assert.equal(problemaSenha('Ção#senha2026', 'x'), '', 'maiúscula acentuada vale, como no char.IsUpper do Identity');
  for (const s of ['Senhaé2026abc', 'Curta#1a', 'semmaiuscula#2026', 'SEMMINUSCULA#2026', 'SemNumero#Aqui', 'SemEspecial2026', 'A1#' + 'a'.repeat(126)]) assert.match(problemaSenha(s, 'x'), /política/, s);
  assert.match(problemaSenha('Nova#Senha2026', 'Nova#Senha2026'), /diferente/);
});

test('login sem JSON válido responde 400', () => withProxy({}, async base => {
  const r = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: 'x' });
  assert.equal(r.status, 400);
}));

test('context, me e logout exigem sessão', () => withProxy({}, async base => {
  assert.equal((await post(base, '/api/auth/context', { tenant_id: 't1', scope: 'BUYER' })).status, 401);
  assert.equal((await fetch(base + '/api/auth/me')).status, 401);
  assert.equal((await post(base, '/api/auth/logout', {})).status, 401);
}));

test('fluxo login -> context -> me -> logout usa o token certo e encerra a sessão', () => withProxy({}, async (base, id) => {
  const login = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
  const ctx = await post(base, '/api/auth/context', { tenant_id: 't2', scope: 'BUYER' }, login);
  const cookie = sidFrom(ctx); // o cookie novo carrega o token já contextualizado
  assert.deepEqual((await ctx.json()).context, { tenant_id: 't2', active_scope: 'BUYER' });
  const meRes = await fetch(base + '/api/auth/me', { headers: { Cookie: cookie } });
  assert.equal(meRes.status, 200); assert.equal((await meRes.json()).user.id, 'u1');
  assert.equal(id.calls.at(-1).auth, 'Bearer ctx-1');
  const out = await post(base, '/api/auth/logout', {}, cookie);
  assert.equal(out.status, 204); assert.match(out.headers.get('set-cookie'), /Max-Age=0/);
  assert.equal((await fetch(base + '/api/auth/me', { headers: { Cookie: cookie } })).status, 401);
}));

test('access token expirado é renovado uma vez com o refresh token', () => withProxy({ expireFirstAccess: true }, async (base, id) => {
  const cookie = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
  const r = await fetch(base + '/api/auth/me', { headers: { Cookie: cookie } });
  assert.equal(r.status, 200);
  assert.deepEqual(id.calls.map(c => c.p).slice(1), ['/api/v1/auth/me', '/api/v1/auth/refresh', '/api/v1/auth/me']);
  assert.match(r.headers.get('set-cookie'), /^s=/, 'tokens renovados voltam no cookie');
}));

test('sessão revogada no Identity (refresh 401) apaga o cookie (issue #37)', () => withProxy({}, async (base, id) => {
  const cookie = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
  id.revoke();
  const r = await fetch(base + '/api/auth/me', { headers: { Cookie: cookie } });
  assert.equal(r.status, 401);
  assert.deepEqual(id.calls.map(c => c.p).slice(1), ['/api/v1/auth/me', '/api/v1/auth/refresh']);
  assert.match(r.headers.get('set-cookie'), /^s=; .*Max-Age=0/);
}));

test('loginSe401 leva ao login com a rota de volta só no 401 (issue #37)', () => {
  const ida = [];
  globalThis.location = { pathname: '/pedidos', search: '?page=2', replace: (u) => ida.push(u) };
  try {
    loginSe401(403); loginSe401(200);
    assert.deepEqual(ida, []);
    loginSe401(401);
    assert.deepEqual(ida, ['/login?next=%2Fpedidos%3Fpage%3D2']);
  } finally { delete globalThis.location; }
  loginSe401(401); // sem location (Node): não quebra
});

test('cookie adulterado ou de outro segredo é recusado; sem SESSION_SECRET responde ERR-CONFIG', () => withProxy({}, async base => {
  const cookie = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
  const bad = cookie.slice(0, -4) + 'AAAA';
  assert.equal((await fetch(base + '/api/auth/me', { headers: { Cookie: bad } })).status, 401);
  // Em produção (AWS: NODE_ENV=production) sem SESSION_SECRET não há segredo aleatório por instância.
  const { NODE_ENV, SESSION_SECRET } = process.env;
  process.env.NODE_ENV = 'production'; delete process.env.SESSION_SECRET;
  const handle = createAuthProxy({ base: 'http://x', fetchFn: async () => { throw Error('nunca chamado'); } });
  Object.assign(process.env, { NODE_ENV, SESSION_SECRET });
  if (NODE_ENV === undefined) delete process.env.NODE_ENV;
  if (SESSION_SECRET === undefined) delete process.env.SESSION_SECRET;
  const srv = http.createServer((req, res) => handle(req, res, new URL(req.url, 'http://x').pathname));
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  try {
    const r = await post(`http://127.0.0.1:${srv.address().port}`, '/api/auth/login', { email: 'a', password: 'b' });
    assert.equal(r.status, 500); assert.equal((await r.json()).code, 'ERR-CONFIG');
  } finally { srv.close(); }
}));

test('Identity fora do ar vira 502 sem derrubar o servidor', async () => {
  const handle = createAuthProxy({ base: 'http://x', fetchFn: async () => { throw Error('down'); } });
  const srv = http.createServer((req, res) => handle(req, res, new URL(req.url, 'http://x').pathname));
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  try { assert.equal((await post(`http://127.0.0.1:${srv.address().port}`, '/api/auth/login', { email: 'a', password: 'b' })).status, 502); } finally { srv.close(); }
});

test('sem IDENTITY_BASE_URL, usa o Identity da AWS por padrão (issue #27/#29)', async () => {
  const { IDENTITY_BASE_URL } = process.env;
  delete process.env.IDENTITY_BASE_URL;
  const urls = [];
  const handle = createAuthProxy({
    fetchFn: async (url) => { urls.push(url); return { status: 401, text: async () => '{"code":"ERR-AUTH-001"}' }; },
  });
  if (IDENTITY_BASE_URL !== undefined) process.env.IDENTITY_BASE_URL = IDENTITY_BASE_URL;
  const srv = http.createServer((req, res) => handle(req, res, new URL(req.url, 'http://x').pathname));
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  try {
    const r = await post(`http://127.0.0.1:${srv.address().port}`, '/api/auth/login', { email: 'a@b.c', password: 'x' });
    assert.equal(r.status, 401);
    assert.deepEqual(urls, ['https://portal-b2b.printf-pedro.com.br/api/v1/auth/login']);
  } finally { srv.close(); }
});

test('escopos do Identity viram perfis do portal (inclui administrador da empresa); papel sem tela fica sem perfil', () => {
  assert.equal(perfilOf({ active_scope: 'BUYER' }), 'comprador');
  assert.equal(perfilOf({ active_scope: 'SUPPLIER' }), 'fornecedor');
  assert.equal(perfilOf({ active_scope: 'CARRIER' }), 'transportadora');
  assert.equal(perfilOf({ active_scope: 'TENANT_ADMIN' }), 'admin');
  assert.equal(perfilOf({ active_scope: 'SUPPORT' }), undefined);
  assert.equal(perfilOf(null), undefined);

  const opts = availableContextOptions(
    [{ tenant_id: 't1', legal_name: 'Agro SA', available_scopes: ['BUYER', 'SUPPLIER', 'SUPPORT'] }],
    { tenant_id: 't1', active_scope: 'BUYER' },
  );
  assert.deepEqual(opts, [
    { tenant_id: 't1', legal_name: 'Agro SA', scope: 'BUYER', perfil: 'comprador', current: true },
    { tenant_id: 't1', legal_name: 'Agro SA', scope: 'SUPPLIER', perfil: 'fornecedor', current: false },
  ]);
});

test('GET /api/auth/me inclui available_contexts salvos no login mesmo após switch-context', () => withProxy({}, async (base) => {
  const login = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
  const ctx = await post(base, '/api/auth/context', { tenant_id: 't2', scope: 'BUYER' }, login);
  const cookie = sidFrom(ctx);
  const me = await (await fetch(base + '/api/auth/me', { headers: { Cookie: cookie } })).json();
  assert.deepEqual(me.available_contexts, [
    { tenant_id: 't1', available_scopes: ['BUYER'] },
    { tenant_id: 't2', available_scopes: ['BUYER'] },
  ]);
}));

// Proxy de leitura do módulo de Logística (grupo 5): mesmo cookie de sessão, origem LOGISTICA_BASE_URL.
async function withLogistica(logFetch, fn) {
  const id = fakeIdentity();
  const fetchFn = (url, opts) => (url.startsWith('http://log.test') ? logFetch(url, opts) : id.fetchFn(url, opts));
  const handle = createAuthProxy({ base: 'http://identity.test', logisticaBase: 'http://log.test', fetchFn });
  const srv = http.createServer(async (req, res) => { if (!(await handle(req, res, new URL(req.url, 'http://x').pathname))) { res.writeHead(404); res.end(); } });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try { await fn(base, handle); } finally { srv.close(); }
}
const ENTREGA = '/api/logistica/entregas/e7a41c22-6b0d-4f3e-8a5c-1d9b2e7f4a63';

test('logística: repassa só as leituras permitidas, com o token da sessão, sem expor o token', async () => {
  const calls = [];
  await withLogistica(async (url, { headers }) => { calls.push({ url, auth: headers.Authorization }); return { status: 200, text: async () => '{"items":[]}' }; }, async (base, handle) => {
    assert.equal(handle.logistica, true);
    assert.equal((await fetch(base + '/api/logistica/relogio')).status, 401, 'sem sessão');
    const login = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const sid = sidFrom(await post(base, '/api/auth/context', { tenant_id: 't1', scope: 'BUYER' }, login)); // cookie regravado com o token de contexto
    const get = (p, method = 'GET') => fetch(base + p, { method, headers: { Cookie: sid } });
    const r = await get('/api/logistica/entregas?page=1&size=20&x=<script>');
    assert.equal(r.status, 200); assert.deepEqual(await r.json(), { items: [] });
    assert.equal((await get(`${ENTREGA}/rastreio`)).status, 200);
    assert.equal((await get(ENTREGA)).status, 200);
    for (const p of ['/api/logistica/admin/relogio', '/api/logistica/entregas/x/rastreio', `${ENTREGA}/documentos/xml`]) assert.equal((await get(p)).status, 404, p);
    assert.equal((await get('/api/logistica/relogio', 'POST')).status, 404);
    assert.deepEqual(calls.map(c => c.url), [
      'http://log.test/api/v1/logistica/entregas?page=1&size=20',
      `http://log.test/api/v1/logistica/entregas/e7a41c22-6b0d-4f3e-8a5c-1d9b2e7f4a63/rastreio`,
      'http://log.test/api/v1/logistica/entregas/e7a41c22-6b0d-4f3e-8a5c-1d9b2e7f4a63',
    ]);
    assert.ok(calls.every(c => c.auth === 'Bearer ctx-1'), 'usa o token com contexto');
  });
});

test('logística: erro do grupo 5 é repassado; fora do ar vira 502; sem LOGISTICA_BASE_URL a rota não existe', async () => {
  let down = false;
  await withLogistica(async () => { if (down) throw Error('down'); return { status: 403, text: async () => '{"codigo":"CONTEXTO_NAO_SELECIONADO"}' }; }, async base => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const r = await fetch(base + '/api/logistica/relogio', { headers: { Cookie: sid } });
    assert.equal(r.status, 403); assert.equal((await r.json()).codigo, 'CONTEXTO_NAO_SELECIONADO');
    down = true;
    assert.equal((await fetch(base + '/api/logistica/relogio', { headers: { Cookie: sid } })).status, 502);
  });
  const handle = createAuthProxy({ base: 'http://identity.test', logisticaBase: '', fetchFn: async () => { throw Error('não deve chamar'); } });
  assert.equal(handle.logistica, false);
  assert.equal(await handle({ method: 'GET', headers: {}, url: '/api/logistica/relogio' }, null, '/api/logistica/relogio'), false);
  assert.equal(await handle({ method: 'GET', headers: {}, url: '/api/transportadoras/solicitacoes' }, null, '/api/transportadoras/solicitacoes'), false);
});

// Na AWS o transportadoras-service tem outro endereço (TRANSPORTADORAS_BASE_URL); a logística segue no seu.
test('transportadoras: com transportadorasBase, só /api/transportadoras/* vai para lá', async () => {
  const id = fakeIdentity(), urls = [];
  const fetchFn = (url, opts) => (url.startsWith('http://identity.test') ? id.fetchFn(url, opts) : (urls.push(url), { status: 200, text: async () => '{}' }));
  const handle = createAuthProxy({ base: 'http://identity.test', logisticaBase: 'http://log.test', transportadorasBase: 'http://trp.test', fetchFn });
  const srv = http.createServer(async (req, res) => { if (!(await handle(req, res, new URL(req.url, 'http://x').pathname))) { res.writeHead(404); res.end(); } });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try {
    const Cookie = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    for (const p of ['/api/transportadoras/ranking', '/api/logistica/relogio']) assert.equal((await fetch(base + p, { headers: { Cookie } })).status, 200);
    assert.deepEqual(urls, ['http://trp.test/api/v1/transportadoras/ranking', 'http://log.test/api/v1/logistica/relogio']);
  } finally { srv.close(); }
});

// Issue #20, item 6: ocorrência (POST com corpo) e documento em PDF passado como bytes, sem virar JSON.
test('logística: ocorrência segue com corpo; PDF passa como bytes com nome saneado; erro do PDF continua JSON', async () => {
  const calls = [];
  const pdf = Buffer.from('%PDF-1.4 demo');
  await withLogistica(async (url, { method, headers, body }) => {
    calls.push({ url, method, accept: headers.Accept, body: body && JSON.parse(body) });
    const h = (ct, cd) => ({ get: (k) => ({ 'content-type': ct, 'content-disposition': cd })[k.toLowerCase()] });
    if (url.endsWith('/documentos/cte')) return { status: 200, headers: h('application/pdf', 'inline; filename="cte-PED-1001.pdf"'), arrayBuffer: async () => pdf };
    if (url.endsWith('/documentos/romaneio')) return { status: 200, headers: h('application/pdf', 'attachment; filename="x\r\ny.pdf"'), arrayBuffer: async () => pdf };
    if (url.endsWith('/comprovante-coleta')) return { status: 409, headers: h('application/problem+json'), text: async () => '{"codigo":"DOCUMENTO_INDISPONIVEL"}' };
    return { status: 201, text: async () => '{"id":"o1"}' };
  }, async (base) => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const r = await post(base, `${ENTREGA}/ocorrencias`, { tipo: 'AVARIA', descricao: 'Lona rasgada' }, sid);
    assert.equal(r.status, 201); assert.deepEqual(calls[0].body, { tipo: 'AVARIA', descricao: 'Lona rasgada' });
    const d = await fetch(base + `${ENTREGA}/documentos/cte`, { headers: { Cookie: sid } });
    assert.equal(d.status, 200); assert.equal(d.headers.get('content-type'), 'application/pdf');
    assert.equal(d.headers.get('content-disposition'), 'inline; filename="cte-PED-1001.pdf"');
    assert.deepEqual(Buffer.from(await d.arrayBuffer()), pdf);
    assert.equal(calls[1].accept, 'application/pdf');
    const rom = await fetch(base + `${ENTREGA}/documentos/romaneio`, { headers: { Cookie: sid } });
    assert.equal(rom.headers.get('content-disposition'), 'inline', 'nome fora do padrão não passa');
    const c = await fetch(base + `${ENTREGA}/documentos/comprovante-coleta`, { headers: { Cookie: sid } });
    assert.equal(c.status, 409); assert.equal((await c.json()).codigo, 'DOCUMENTO_INDISPONIVEL');
  });
});

// Issue #20: telas de Fretes. Escritas (POST/PATCH) com corpo e Idempotency-Key, e /api/transportadoras/* na mesma origem.
const SOL = 'e4914b16-7f69-5c4b-ada6-0250677f823a';
test('fretes: escolha, notificações e cotação seguem com método, corpo, query filtrada e Idempotency-Key', async () => {
  const calls = [];
  await withLogistica(async (url, { method, headers, body }) => { calls.push({ url, method, idem: headers['Idempotency-Key'], body, auth: headers.Authorization }); return { status: 200, text: async () => '{"ok":true}' }; }, async base => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const req = (p, method = 'GET', body, headers = {}) => fetch(base + p, { method, headers: { Cookie: sid, ...(body && { 'Content-Type': 'application/json' }), ...headers }, body: body && JSON.stringify(body) });
    const ok = async (r) => { assert.equal(r.status, 200); assert.deepEqual(await r.json(), { ok: true }); };
    await ok(await req(`/api/logistica/solicitacoes/${SOL}/selecionar-frete`, 'POST', { modo: 'AUTOMATICO' }, { 'Idempotency-Key': 'k-1' }));
    await ok(await req(`/api/logistica/solicitacoes/${SOL}/selecionar-frete`, 'POST', { modo: 'AUTOMATICO' }, { 'Idempotency-Key': 'x'.repeat(101) }));
    await ok(await req('/api/logistica/solicitacoes?status=COTADA&pedido_id=PED-1&x=1'));
    await ok(await req(`/api/logistica/solicitacoes/${SOL}/comparacao`));
    await ok(await req('/api/logistica/pedidos/PED-1001/entrega'));
    await ok(await req('/api/logistica/notificacoes?lida=false&page=1'));
    await ok(await req(`/api/logistica/notificacoes/${SOL}`, 'PATCH', { lida: true }));
    await ok(await req('/api/logistica/notificacoes/marcar-todas-lidas', 'POST', {}));
    await ok(await req('/api/transportadoras/solicitacoes?todas=true&status=X'));
    await ok(await req(`/api/transportadoras/solicitacoes/${SOL}/cotacoes`, 'POST', { valor: 5000, dataEntregaPrevista: '2026-11-17', validaAte: '2026-11-10' }));
    await ok(await req('/api/transportadoras/ranking?tipoCarga=GRANEL&size=50&x=1'));
    await ok(await req('/api/transportadoras/minha'));
    await ok(await req('/api/transportadoras/transp-rodovia/veiculos'));
    await ok(await req(`/api/transportadoras/transp-rodovia/motoristas/${SOL}`, 'PUT', { nome: 'Roberto' }));
    await ok(await req(`/api/transportadoras/transp-rodovia/veiculos/${SOL}`, 'DELETE'));
    const n = calls.length;
    assert.equal((await req('/api/logistica/notificacoes/marcar-todas-lidas', 'POST')).status, 400, 'POST sem JSON');
    for (const [p, m] of [[`/api/logistica/solicitacoes/${SOL}/selecionar-frete`, 'GET'], [`/api/logistica/notificacoes/${SOL}`, 'DELETE'], ['/api/logistica/notificacoes/x', 'PATCH'],
      ['/api/logistica/pedidos/a%2F..%2Fadmin/entrega', 'GET'], ['/api/transportadoras/transp-1', 'GET'], ['/api/transportadoras/transp-1/motoristas/x', 'PUT'], ['/api/transportadoras/transp-1/frota', 'GET'], ['/api/transportadoras/transp-1/motoristas', 'DELETE'], ['/api/transportadoras/solicitacoes/x/cotacoes', 'POST'], [`/api/transportadoras/solicitacoes/${SOL}/cotacoes`, 'PUT']]) {
      assert.equal((await req(p, m, m === 'GET' || m === 'DELETE' ? undefined : {})).status, 404, `${m} ${p}`);
    }
    assert.equal(calls.length, n, 'nada fora da lista chega ao grupo 5');
    const L = 'http://log.test/api/v1/logistica', T = 'http://log.test/api/v1/transportadoras';
    assert.deepEqual(calls.map(c => [c.method, c.url, c.idem ?? null, c.body ?? null]), [
      ['POST', `${L}/solicitacoes/${SOL}/selecionar-frete`, 'k-1', '{"modo":"AUTOMATICO"}'],
      ['POST', `${L}/solicitacoes/${SOL}/selecionar-frete`, null, '{"modo":"AUTOMATICO"}'],
      ['GET', `${L}/solicitacoes?status=COTADA&pedido_id=PED-1`, null, null],
      ['GET', `${L}/solicitacoes/${SOL}/comparacao`, null, null],
      ['GET', `${L}/pedidos/PED-1001/entrega`, null, null],
      ['GET', `${L}/notificacoes?lida=false&page=1`, null, null],
      ['PATCH', `${L}/notificacoes/${SOL}`, null, '{"lida":true}'],
      ['POST', `${L}/notificacoes/marcar-todas-lidas`, null, '{}'],
      ['GET', `${T}/solicitacoes?todas=true`, null, null],
      ['POST', `${T}/solicitacoes/${SOL}/cotacoes`, null, '{"valor":5000,"dataEntregaPrevista":"2026-11-17","validaAte":"2026-11-10"}'],
      ['GET', `${T}/ranking?tipoCarga=GRANEL&size=50`, null, null],
      ['GET', `${T}/minha`, null, null],
      ['GET', `${T}/transp-rodovia/veiculos`, null, null],
      ['PUT', `${T}/transp-rodovia/motoristas/${SOL}`, null, '{"nome":"Roberto"}'],
      ['DELETE', `${T}/transp-rodovia/veiculos/${SOL}`, null, null],
    ]);
    assert.ok(calls.every(c => c.auth === 'Bearer tmp-1'), 'usa o token da sessão');
  });
});

// Repasse de Demandas (issue #14): lista fechada GET/POST /api/demandas e GET/DELETE /api/demandas/{id}, origem DEMANDA_BASE_URL.
const DEM_ID = '37000000-0000-4000-8000-000000000101';
async function withDemandas(demFetch, fn, opts = {}) {
  const id = fakeIdentity(opts);
  const fetchFn = (url, o) => (url.startsWith('http://dem.test') ? demFetch(url, o, id) : id.fetchFn(url, o));
  const handle = createAuthProxy({ base: 'http://identity.test', demandaBase: 'http://dem.test', fetchFn });
  const srv = http.createServer(async (req, res) => { if (!(await handle(req, res, new URL(req.url, 'http://x').pathname))) { res.writeHead(404); res.end(); } });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try { await fn(base, handle); } finally { srv.close(); }
}

test('demandas: repassa as 4 rotas com o token da sessão, corpo, query filtrada e Location reescrito', async () => {
  const calls = [];
  await withDemandas(async (url, { method, headers, body }) => {
    calls.push({ url, method, auth: headers.Authorization, body: body && JSON.parse(body) });
    if (method === 'POST') return { status: 201, headers: new Headers({ Location: `http://dem.test/api/v1/demandas/${DEM_ID}` }), text: async () => JSON.stringify({ demandaId: DEM_ID }) };
    if (method === 'DELETE') return { status: 204, text: async () => '' };
    return { status: 200, text: async () => '{"items":[],"page":1,"size":10,"total":0}' };
  }, async (base, handle) => {
    assert.equal(handle.demandas, true);
    assert.equal((await fetch(base + '/api/demandas')).status, 401, 'sem sessão');
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const req = (p, method = 'GET', body) => fetch(base + p, { method, headers: { Cookie: sid, ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) });
    assert.equal((await req('/api/demandas?page=2&size=10&sort=criadoEm,desc&compradorId=x')).status, 200);
    const criada = await req('/api/demandas', 'POST', { produtoId: 'PROD-01', quantidade: 5 });
    assert.equal(criada.status, 201);
    assert.equal(criada.headers.get('location'), `/api/demandas/${DEM_ID}`);
    assert.deepEqual(await criada.json(), { demandaId: DEM_ID });
    assert.equal((await req(`/api/demandas/${DEM_ID}`)).status, 200);
    const cancel = await req(`/api/demandas/${DEM_ID}`, 'DELETE');
    assert.equal(cancel.status, 204); assert.equal(await cancel.text(), '');
    assert.deepEqual(calls.map(c => `${c.method} ${c.url}`), [
      'GET http://dem.test/api/v1/demandas?page=2&size=10&sort=criadoEm%2Cdesc',
      'POST http://dem.test/api/v1/demandas',
      `GET http://dem.test/api/v1/demandas/${DEM_ID}`,
      `DELETE http://dem.test/api/v1/demandas/${DEM_ID}`,
    ]);
    assert.deepEqual(calls[1].body, { produtoId: 'PROD-01', quantidade: 5 });
    assert.ok(calls.every(c => c.auth === 'Bearer tmp-1'), 'usa o token da sessão');
  });
});

test('demandas abertas (issue #36): repassa só GET de /abertas e /abertas/resumo com a query filtrada', async () => {
  const calls = [];
  await withDemandas(async (url, { method, headers }) => {
    calls.push({ url: `${method} ${url}`, auth: headers.Authorization });
    return { status: 200, text: async () => '{"items":[],"page":1,"size":10,"total":0}' };
  }, async base => {
    assert.equal((await fetch(base + '/api/demandas/abertas')).status, 401, 'sem sessão');
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const req = (p, method = 'GET') => fetch(base + p, { method, headers: { Cookie: sid } });
    assert.equal((await req('/api/demandas/abertas?produtoId=P1&uf=MG&tipo=UNICA&page=1&size=10&sort=criadoEm,desc&compradorId=x')).status, 200);
    assert.equal((await req('/api/demandas/abertas/resumo?produtoId=P1&uf=MG')).status, 200);
    for (const [p, m] of [['/api/demandas/abertas', 'POST'], ['/api/demandas/abertas', 'DELETE'], ['/api/demandas/abertas/resumo', 'PUT'],
      ['/api/demandas/abertas/x', 'GET'], ['/api/demandas/abertas/resumo/x', 'GET']]) {
      assert.equal((await req(p, m)).status, 404, `${m} ${p}`);
    }
    assert.deepEqual(calls.map(c => c.url), [
      'GET http://dem.test/api/v1/demandas/abertas?produtoId=P1&uf=MG&tipo=UNICA&page=1&size=10&sort=criadoEm%2Cdesc',
      'GET http://dem.test/api/v1/demandas/abertas/resumo?produtoId=P1',
    ]);
    assert.ok(calls.every(c => c.auth === 'Bearer tmp-1'), 'usa o token da sessão');
  });
});

test('demandas: fora da lista não é tratado; POST sem JSON dá 400; erro do serviço passa; fora do ar vira 502', async () => {
  let down = false;
  const calls = [];
  await withDemandas(async (url, { method }) => {
    calls.push(`${method} ${url}`);
    if (down) throw Error('down');
    return { status: 422, text: async () => JSON.stringify({ status: 422, detail: 'Requisição inválida', errors: [{ campo: 'body.quantidade', mensagem: 'x' }] }) };
  }, async base => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const req = (p, method = 'GET') => fetch(base + p, { method, headers: { Cookie: sid } });
    for (const [p, m] of [['/api/demandas', 'DELETE'], ['/api/demandas', 'PUT'], [`/api/demandas/${DEM_ID}`, 'POST'], [`/api/demandas/${DEM_ID}`, 'PATCH'],
      ['/api/demandas/abc', 'GET'], [`/api/demandas/${DEM_ID}/itens`, 'GET'], ['/api/demandasx', 'GET'], ['/api/demandas/../pedidos', 'GET']]) {
      assert.equal((await req(p, m)).status, 404, `${m} ${p}`);
    }
    assert.equal((await fetch(base + '/api/demandas', { method: 'POST', headers: { Cookie: sid, 'Content-Type': 'text/plain' }, body: 'x' })).status, 400);
    assert.equal(calls.length, 0, 'nada fora da lista chega ao serviço');
    const r = await post(base, '/api/demandas', { quantidade: 0 }, sid);
    assert.equal(r.status, 422); assert.equal((await r.json()).errors[0].campo, 'body.quantidade');
    down = true;
    assert.equal((await req('/api/demandas')).status, 502);
  });
  const handle = createAuthProxy({ base: 'http://identity.test', demandaBase: '', fetchFn: async () => { throw Error('não deve chamar'); } });
  assert.equal(handle.demandas, false);
  assert.equal(await handle({ method: 'GET', headers: {}, url: '/api/demandas' }, null, '/api/demandas'), false);
});

test('demandas: token expirado é renovado uma vez e o cookie é regravado', async () => {
  let tentativas = 0;
  await withDemandas(async (url, { headers }) => {
    tentativas++;
    return headers.Authorization === 'Bearer tmp-2' ? { status: 200, text: async () => '{"items":[]}' } : { status: 401, text: async () => '{"status":401}' };
  }, async base => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const r = await fetch(base + '/api/demandas', { headers: { Cookie: sid } });
    assert.equal(r.status, 200);
    assert.equal(tentativas, 2);
    assert.match(r.headers.get('set-cookie'), /^s=/, 'tokens renovados voltam no cookie');
  });
});

test('demandas: refresh recusado devolve 401 e apaga o cookie (issue #37)', async () => {
  await withDemandas(async (url, o, id) => { id.revoke(); return { status: 401, text: async () => '{"status":401}' }; }, async base => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const r = await fetch(base + '/api/demandas', { headers: { Cookie: sid } });
    assert.equal(r.status, 401);
    assert.match(r.headers.get('set-cookie'), /^s=; .*Max-Age=0/);
  });
});

// Repasse de Pedidos (issue #24): 4 rotas fechadas, query por rota, origem PEDIDOS_BASE_URL. Pelo server.js inteiro,
// para cobrir também o desvio de /api/pedidos ao proxy e o /api/auth/mode.
const PED_ID = '0ae0a84f-4d62-43de-9b48-71978a47fd48';
async function withPedidos(pedFetch, fn, { pedidosBase = 'http://ped.test' } = {}) {
  const id = fakeIdentity();
  const fetchFn = (url, o) => (url.startsWith('http://ped.test') ? pedFetch(url, o) : id.fetchFn(url, o));
  const srv = createServer({ auth: createAuthProxy({ base: 'http://identity.test', pedidosBase, fetchFn }) }).listen(0, '127.0.0.1');
  await new Promise((r) => srv.once('listening', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try { await fn(base); } finally { srv.close(); }
}

test('pedidos: repassa as 4 rotas com o token da sessão, a query como veio, corpo e Idempotency-Key', async () => {
  const calls = [];
  await withPedidos(async (url, { method, headers, body }) => {
    calls.push({ url, method, auth: headers.Authorization, idem: headers['Idempotency-Key'], body: body && JSON.parse(body) });
    return { status: 200, text: async () => (method === 'PUT' ? JSON.stringify({ pedidoId: PED_ID, status: 'AGUARDANDO_FRETE' }) : '{"items":[],"page":1,"size":5,"total":0}') };
  }, async (base) => {
    assert.deepEqual(await (await fetch(base + '/api/auth/mode')).json(), { mode: 'identity' });
    const semSessao = await fetch(base + '/api/pedidos', { redirect: 'manual' });
    assert.equal(semSessao.status, 401); assert.equal((await semSessao.json()).code, 'ERR-AUTH-002');
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const req = (p, method = 'GET', body, headers = {}) => fetch(base + p, { method, headers: { Cookie: sid, ...headers, ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) });
    assert.equal((await (await req('/api/auth/mode')).json()).pedidos, true);
    assert.equal((await req(`/api/pedidos?page=2&size=5&status=VENDA_CONCLUIDA&negociacaoId=${PED_ID}&compradorId=x`)).status, 200);
    assert.equal((await req(`/api/pedidos/${PED_ID}?size=1`)).status, 200);
    assert.equal((await req(`/api/pedidos/${PED_ID}/historico?size=100&status=x`)).status, 200);
    const destino = { cidade: 'Anápolis', uf: 'GO', dataEntregaDesejada: '2026-12-20' };
    const put = await req(`/api/pedidos/${PED_ID}/destino?x=1`, 'PUT', destino, { 'Idempotency-Key': 'b7c1e2d4-0000-4000-8000-000000000001' });
    assert.equal(put.status, 200); assert.equal((await put.json()).status, 'AGUARDANDO_FRETE');
    assert.deepEqual(calls.map((c) => `${c.method} ${c.url}`), [
      `GET http://ped.test/api/v1/pedidos?page=2&size=5&status=VENDA_CONCLUIDA&negociacaoId=${PED_ID}&compradorId=x`,
      `GET http://ped.test/api/v1/pedidos/${PED_ID}?size=1`,
      `GET http://ped.test/api/v1/pedidos/${PED_ID}/historico?size=100&status=x`,
      `PUT http://ped.test/api/v1/pedidos/${PED_ID}/destino?x=1`,
    ]);
    assert.deepEqual(calls[3].body, destino);
    assert.equal(calls[3].idem, 'b7c1e2d4-0000-4000-8000-000000000001');
    assert.ok(calls.every((c) => c.auth === 'Bearer tmp-1'), 'usa o token da sessão');
  });
});

test('pedidos: fora da lista não chega ao serviço; ID fora do UUID e problem+json passam; fora do ar vira 502; sem PEDIDOS_BASE_URL fica desligado', async () => {
  let down = false;
  const calls = [];
  await withPedidos(async (url) => {
    calls.push(url);
    if (down) throw Error('down');
    return { status: 422, text: async () => JSON.stringify({ status: 422, codigo: 'VALIDACAO_INVALIDA', detail: 'UF inválida', instance: `/api/v1/pedidos/${PED_ID}/destino` }) };
  }, async (base) => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const req = (p, method = 'GET') => fetch(base + p, { method, redirect: 'manual', headers: { Cookie: sid } });
    for (const [p, m] of [['/api/pedidos', 'POST'], [`/api/pedidos/${PED_ID}`, 'PUT'], [`/api/pedidos/${PED_ID}`, 'DELETE'], [`/api/pedidos/${PED_ID}/destino`, 'GET'],
      [`/api/pedidos/${PED_ID}/frete`, 'GET'], ['/api/pedidosx', 'GET'], ['/api/pedidos/../demandas', 'GET']]) {
      assert.notEqual((await req(p, m)).status, 200, `${m} ${p}`);
    }
    assert.equal(calls.length, 0, 'nada fora da lista chega ao serviço');
    const fora = await req('/api/pedidos/PD-4578');
    assert.equal(fora.status, 422, 'ID fora do UUID vai ao serviço, que responde 422 (issue #35)');
    assert.equal(calls.pop(), 'http://ped.test/api/v1/pedidos/PD-4578');
    const put = await fetch(`${base}/api/pedidos/${PED_ID}/destino`, { method: 'PUT', headers: { Cookie: sid, 'Content-Type': 'text/plain' }, body: 'x' });
    assert.equal(put.status, 400);
    const r = await fetch(`${base}/api/pedidos/${PED_ID}/destino`, { method: 'PUT', headers: { Cookie: sid, 'Content-Type': 'application/json' }, body: '{"cidade":"X","uf":"ZZ"}' });
    assert.equal(r.status, 422); assert.equal((await r.json()).codigo, 'VALIDACAO_INVALIDA');
    down = true;
    assert.equal((await req('/api/pedidos')).status, 502);
  });
  await withPedidos(async () => { throw Error('não deve chamar'); }, async (base) => {
    assert.deepEqual(await (await fetch(base + '/api/auth/mode')).json(), { mode: 'identity' });
    assert.equal((await fetch(base + '/api/pedidos', { redirect: 'manual' })).status, 401, 'sem sessão em /api/* responde 401 JSON');
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    assert.equal((await (await fetch(base + '/api/auth/mode', { headers: { Cookie: sid } })).json()).pedidos, false);
    assert.equal((await fetch(base + '/api/pedidos', { redirect: 'manual', headers: { Cookie: sid } })).status, 404, 'sem o serviço configurado responde 404 JSON');
  }, { pedidosBase: '' });
});

test('pedidos: barra final em PEDIDOS_BASE_URL não gera barra dupla na rota upstream', async () => {
  const urls = [];
  await withPedidos(async (url) => { urls.push(url); return { status: 200, text: async () => '{"items":[]}' }; }, async (base) => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    assert.equal((await fetch(base + '/api/pedidos?page=1&size=5', { headers: { Cookie: sid } })).status, 200);
    assert.deepEqual(urls, ['http://ped.test/api/v1/pedidos?page=1&size=5']);
  }, { pedidosBase: 'http://ped.test/' });
});

// Issues #22 e #32: com AUTH_MODE=identity, sem sessão o servidor não entrega a shell, as fixtures, os JS internos nem as flags de módulos.
test('identity: páginas sem sessão vão para /login; JS internos, flags de módulos, shell e fixtures só com sessão', async () => {
  const id = fakeIdentity();
  const srv = createServer({ auth: createAuthProxy({ base: 'http://identity.test', logisticaBase: 'http://log.test', fetchFn: id.fetchFn }) }).listen(0, '127.0.0.1');
  await new Promise((r) => srv.once('listening', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const get = (p, cookie) => fetch(base + p, { redirect: 'manual', headers: cookie ? { Cookie: cookie } : {} });
  const jsInternos = ['/js/core.js', '/js/app.js', '/js/erros.js', '/js/pages.js', '/js/logic.js', '/js/logistica.js', '/js/mercado.js', '/js/negociacao.js', '/js/pedidos.js'];
  try {
    assert.deepEqual(await (await get('/api/auth/mode')).json(), { mode: 'identity' }, 'sem sessão, /api/auth/mode não expõe flags');
    assert.deepEqual(await (await get('/api/auth/mode', 's=forjado123')).json(), { mode: 'identity' }, 'cookie adulterado não expõe flags');
    for (const [p, loc] of [['/', '/login'], ['/dashboard', '/login?next=%2Fdashboard'], ['/pedidos?x=1', '/login?next=%2Fpedidos%3Fx%3D1'], ['/rota/inexistente', '/login?next=%2Frota%2Finexistente']]) {
      const r = await get(p);
      assert.equal(r.status, 302, p); assert.equal(r.headers.get('location'), loc, p);
      assert.doesNotMatch(await r.text(), /perfil-select/, p);
    }
    const fx = await get('/fixtures.json');
    assert.equal(fx.status, 401); assert.equal((await fx.json()).code, 'ERR-AUTH-002');
    // Lista fechada sem sessão: nem JS internos nem outros arquivos saem antes do login.
    for (const p of [...jsInternos, '/js/core.js/', '/%6As/core.js', '/js/nao-existe.js', '/index.html', '/%69ndex.html', '/FIXTURES.json', '/fixtures%2Ejson', '/login.html', '/JS/app.js', '/JS/auth.js']) {
      const r = await get(p);
      assert.equal(r.status, 401, p);
      assert.deepEqual(await r.json(), { status: 401, code: 'ERR-AUTH-002', detail: 'Sem sessão' }, p);
    }
    assert.equal((await get('/js/core.js', 's=forjado123')).status, 401, 'cookie adulterado não libera JS interno');
    const lg = await get('/login?next=%2Fpedidos');
    assert.equal(lg.status, 200);
    const html = await lg.text();
    assert.match(html, /id="auth-root"/); assert.match(html, /\/js\/login\.js/);
    assert.doesNotMatch(html, /perfil-select|class="topbar"|id="sidebar"|fixtures\.json/);
    for (const a of ['/js/login.js', '/js/auth.js', '/css/app.css']) assert.equal((await get(a)).status, 200, a);
    assert.doesNotMatch(await (await get('/js/login.js')).text(), /core\.js/, 'login.js não importa core.js');
    assert.equal((await get('/dashboard', 's=forjado123')).status, 302, 'cookie adulterado não abre a shell');
    const cookie = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const dash = await get('/dashboard', cookie);
    assert.equal(dash.status, 200); assert.match(await dash.text(), /<main id="main-content"/);
    assert.equal((await get('/fixtures.json', cookie)).status, 404, 'fixtures.json removido');
    for (const a of jsInternos) assert.equal((await get(a, cookie)).status, 200, `com sessão: ${a}`);
    const modeAuthed = await (await get('/api/auth/mode', cookie)).json();
    assert.equal(modeAuthed.mode, 'identity');
    assert.equal(modeAuthed.logistica, true);
    assert.equal(modeAuthed.demandas, false);
  } finally { srv.close(); }
});

test('detect é fail-closed: exige {"mode":"identity"} explícito e recusa modo demo ou desconhecido', async () => {
  const real = globalThis.fetch;
  const resp = (status, body, type = 'application/json') => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'Content-Type': type } });
  const com = (fn) => { globalThis.fetch = async (u) => fn(String(u)); return detect(); };
  try {
    await assert.rejects(com(() => { throw new TypeError('bloqueado'); }), 'falha de rede');
    await assert.rejects(com(() => resp(500, { erro: 1 })), 'status de erro');
    await assert.rejects(com(() => resp(200, '<!doctype html>', 'text/html')), 'HTML no lugar do JSON');
    await assert.rejects(com(() => resp(200, { mode: 'outro' })), 'modo desconhecido');
    await assert.rejects(com(() => resp(200, { mode: 'demo' })), 'modo demo não existe mais');
    assert.deepEqual(await com((u) => (u.endsWith('/mode') ? resp(200, { mode: 'identity' }) : resp(401, { code: 'ERR-AUTH-002' }))), { me: null, logistica: false, demandas: false, pedidos: false, produtos: false, fornecimentos: false, mercado: false, negociacoes: false });
    assert.deepEqual(await com((u) => (u.endsWith('/mode') ? resp(200, { mode: 'identity', logistica: true }) : resp(401, { code: 'ERR-AUTH-002' }))), { me: null, logistica: true, demandas: false, pedidos: false, produtos: false, fornecimentos: false, mercado: false, negociacoes: false });
    assert.equal((await com((u) => (u.endsWith('/mode') ? resp(200, { mode: 'identity', pedidos: true }) : resp(401, {})))).pedidos, true);
    assert.equal((await com((u) => (u.endsWith('/mode') ? resp(200, { mode: 'identity', demandas: true }) : resp(401, {})))).demandas, true);
    assert.equal((await com((u) => (u.endsWith('/mode') ? resp(200, { mode: 'identity', produtos: true, fornecimentos: true }) : resp(401, {})))).produtos, true);
    assert.equal((await com((u) => (u.endsWith('/mode') ? resp(200, { mode: 'identity', mercado: true, negociacoes: true }) : resp(401, {})))).mercado, true);
    assert.equal((await com((u) => (u.endsWith('/mode') ? resp(200, { mode: 'identity', mercado: true, negociacoes: true }) : resp(401, {})))).negociacoes, true);
  } finally { globalThis.fetch = real; }
});

// Repasse de Produtos e Fornecimentos (issue #30): /api/produtos/* (GET, POST, PUT, DELETE) e /api/fornecimentos/* (GET, POST, PATCH).
const PRD_ID = '35000000-0000-4000-8000-000000000001';
const FOR_ID = '34000000-0000-4000-8000-000000000001';
async function withProdutosFornecimentos(upFetch, fn, { produtosBase = 'http://prd.test', fornecimentosBase = 'http://for.test' } = {}) {
  const id = fakeIdentity();
  const fetchFn = (url, o) => (url.startsWith('http://prd.test') || url.startsWith('http://for.test') ? upFetch(url, o) : id.fetchFn(url, o));
  const srv = createServer({ auth: createAuthProxy({ base: 'http://identity.test', produtosBase, fornecimentosBase, fetchFn }) }).listen(0, '127.0.0.1');
  await new Promise((r) => srv.once('listening', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try { await fn(base); } finally { srv.close(); }
}

test('produtos e fornecimentos: repassa métodos permitidos com token da sessão, Location reescrito e erros RFC 7807', async () => {
  const calls = [];
  await withProdutosFornecimentos(async (url, { method, headers, body }) => {
    calls.push({ url, method, auth: headers.Authorization, body: body && JSON.parse(body) });
    if (url.includes('/produtos') && method === 'POST') return { status: 201, headers: new Headers({ Location: `http://prd.test/api/v1/produtos/${PRD_ID}` }), text: async () => JSON.stringify({ produto_id: PRD_ID }) };
    if (url.includes('/produtos') && method === 'DELETE') return { status: 409, text: async () => JSON.stringify({ status: 409, codigo: 'PRODUTO_COM_MOVIMENTACAO', detail: 'Produto em uso' }) };
    if (url.includes('/fornecimentos') && method === 'POST') return { status: 422, text: async () => JSON.stringify({ status: 422, codigo: 'EMPRESA_SEM_ENDERECO' }) };
    return { status: 200, text: async () => '{"itens":[]}' };
  }, async (base) => {
    assert.deepEqual(await (await fetch(base + '/api/auth/mode')).json(), { mode: 'identity' });
    assert.equal((await fetch(base + '/api/produtos', { redirect: 'manual' })).status, 401);
    assert.equal((await fetch(base + '/api/fornecimentos', { redirect: 'manual' })).status, 401);
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const req = (p, method = 'GET', body) => fetch(base + p, { method, headers: { Cookie: sid, ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) });
    const mode = await (await req('/api/auth/mode')).json();
    assert.equal(mode.produtos, true);
    assert.equal(mode.fornecimentos, true);
    assert.equal((await req('/api/produtos?page=1&size=100&x=1')).status, 200);
    const prdPost = await req('/api/produtos', 'POST', { nome: 'Soja', categoria: 'GRAOS', unidade: 'TON', tipo_transporte: 'GRANEL', peso_unitario_kg: null });
    assert.equal(prdPost.status, 201);
    assert.equal(prdPost.headers.get('location'), `/api/produtos/${PRD_ID}`);
    assert.equal((await req(`/api/produtos/${PRD_ID}`, 'PUT', { nome: 'Soja 2', categoria: 'GRAOS', unidade: 'TON', tipo_transporte: 'GRANEL', peso_unitario_kg: null })).status, 200);
    const prdDel = await req(`/api/produtos/${PRD_ID}`, 'DELETE');
    assert.equal(prdDel.status, 409);
    assert.equal((await prdDel.json()).codigo, 'PRODUTO_COM_MOVIMENTACAO');
    assert.equal((await req('/api/fornecimentos?page=1&size=100&x=1')).status, 200);
    const forPost = await req('/api/fornecimentos', 'POST', { produto_id: PRD_ID, preco: 100, quantidade_disponivel: 0 });
    assert.equal(forPost.status, 422);
    assert.equal((await forPost.json()).codigo, 'EMPRESA_SEM_ENDERECO');
    assert.equal((await req(`/api/fornecimentos/${FOR_ID}`, 'PATCH', { repor: 10 })).status, 200);
    // Métodos e caminhos fora da lista não chegam aos serviços.
    const n = calls.length;
    for (const [p, m] of [['/api/produtos', 'DELETE'], [`/api/produtos/${PRD_ID}`, 'PATCH'], ['/api/fornecimentos', 'PATCH'], [`/api/fornecimentos/${FOR_ID}`, 'DELETE'], [`/api/fornecimentos/${FOR_ID}`, 'PUT'], ['/api/produtos/a/b', 'GET']]) {
      assert.notEqual((await req(p, m, m === 'GET' || m === 'DELETE' ? undefined : {})).status, 200, `${m} ${p}`);
    }
    assert.equal(calls.length, n);
    assert.deepEqual(calls.map((c) => `${c.method} ${c.url}`), [
      'GET http://prd.test/api/v1/produtos?page=1&size=100',
      'POST http://prd.test/api/v1/produtos',
      `PUT http://prd.test/api/v1/produtos/${PRD_ID}`,
      `DELETE http://prd.test/api/v1/produtos/${PRD_ID}`,
      'GET http://for.test/api/v1/fornecimentos?page=1&size=100',
      'POST http://for.test/api/v1/fornecimentos',
      `PATCH http://for.test/api/v1/fornecimentos/${FOR_ID}`,
    ]);
    assert.ok(calls.every((c) => c.auth === 'Bearer tmp-1'));
  });
});

test('produtos e fornecimentos: sem base URLs ficam desligados e fora do ar vira 502', async () => {
  await withProdutosFornecimentos(async () => { throw Error('down'); }, async (base) => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    assert.equal((await fetch(base + '/api/produtos', { headers: { Cookie: sid } })).status, 502);
    assert.equal((await fetch(base + '/api/fornecimentos', { headers: { Cookie: sid } })).status, 502);
  });
  await withProdutosFornecimentos(async () => { throw Error('não deve chamar'); }, async (base) => {
    assert.deepEqual(await (await fetch(base + '/api/auth/mode')).json(), { mode: 'identity' });
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const mode = await (await fetch(base + '/api/auth/mode', { headers: { Cookie: sid } })).json();
    assert.equal(mode.produtos, false);
    assert.equal(mode.fornecimentos, false);
  }, { produtosBase: '', fornecimentosBase: '' });
});

test('loginUrl e destinoSeguro: volta só para caminho do próprio portal', () => {
  assert.equal(loginUrl('/'), '/login');
  assert.equal(loginUrl('/pedidos?x=1'), '/login?next=%2Fpedidos%3Fx%3D1');
  assert.equal(destinoSeguro('/pedidos?x=1', '/d'), '/pedidos?x=1');
  for (const ruim of [null, '', 'https://mal.example', '//mal.example', '/\\mal.example', '/\t/mal.example', 'javascript:alert(1)', 'pedidos']) assert.equal(destinoSeguro(ruim, '/d'), '/d', String(ruim));
});

// Repasse de Mercado e Negociação (issue #24): ESP-MRC-001 (10 rotas) e ESP-NEG-001 (8 rotas).
const NEG_ID = '31000000-0000-4000-8000-000000000009';
const SUG_ID = '36000000-0000-4000-8000-000000000001';
async function withMercadoNegociacao(upFetch, fn, { mercadoBase = 'http://mrc.test', negociacaoBase = 'http://neg.test' } = {}) {
  const id = fakeIdentity();
  const fetchFn = (url, o) => (url.startsWith('http://mrc.test') || url.startsWith('http://neg.test') ? upFetch(url, o) : id.fetchFn(url, o));
  const srv = createServer({ auth: createAuthProxy({ base: 'http://identity.test', mercadoBase, negociacaoBase, fetchFn }) }).listen(0, '127.0.0.1');
  await new Promise((r) => srv.once('listening', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try { await fn(base); } finally { srv.close(); }
}

test('mercado e negociação: repassa todas as rotas com token da sessão, queries filtradas, Idempotency-Key (até 128 chars) e 204', async () => {
  const calls = [];
  const idem128 = 'k'.repeat(128);
  await withMercadoNegociacao(async (url, { method, headers, body }) => {
    calls.push({ url, method, auth: headers.Authorization, idem: headers['Idempotency-Key'], body: body && JSON.parse(body) });
    if (method === 'DELETE') return { status: 204, text: async () => '' };
    if (url.endsWith('/api/v1/mercado/negociacoes') && method === 'POST') {
      return { status: 201, headers: new Headers({ Location: `http://mrc.test/api/v1/mercado/negociacoes/${NEG_ID}`, 'X-Correlation-Id': 'cid-mrc-1' }), text: async () => JSON.stringify({ negociacaoId: NEG_ID }) };
    }
    return { status: 200, text: async () => '{"items":[],"page":1,"size":5,"total":0}' };
  }, async (base) => {
    assert.deepEqual(await (await fetch(base + '/api/auth/mode')).json(), { mode: 'identity' });
    assert.equal((await fetch(base + `/api/mercado/produtos/${PRD_ID}/ofertas`, { redirect: 'manual' })).status, 401);
    assert.equal((await fetch(base + '/api/negociacoes', { redirect: 'manual' })).status, 401);
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const req = (p, method = 'GET', body, headers = {}) => fetch(base + p, {
      method, headers: { Cookie: sid, ...headers, ...(body !== undefined && { 'Content-Type': 'application/json' }) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const mode = await (await req('/api/auth/mode')).json();
    assert.equal(mode.mercado, true);
    assert.equal(mode.negociacoes, true);

    // 10 rotas do Mercado
    assert.equal((await req(`/api/mercado/produtos/${PRD_ID}/balanco?x=1`)).status, 200);
    assert.equal((await req(`/api/mercado/produtos/${PRD_ID}/ofertas?demandaId=${PED_ID}&page=1&size=5&extra=x`)).status, 200);
    assert.equal((await req(`/api/mercado/demandas/${PED_ID}?x=1`)).status, 200);
    const mrcPost = await req('/api/mercado/negociacoes', 'POST', { demandaId: PED_ID, fornecimentoId: FOR_ID, quantidade: 10 }, { 'Idempotency-Key': idem128 });
    assert.equal(mrcPost.status, 201);
    assert.equal(mrcPost.headers.get('location'), `/api/mercado/negociacoes/${NEG_ID}`);
    assert.equal(mrcPost.headers.get('x-correlation-id'), 'cid-mrc-1');
    assert.equal((await req('/api/mercado/negociacoes?modo=VENDA_DIRETA&situacao=ABERTA&page=1&size=5&status=ignorado')).status, 200);
    assert.equal((await req(`/api/mercado/negociacoes/${NEG_ID}?x=1`)).status, 200);
    assert.equal((await req('/api/mercado/sugestoes-leilao?page=1&size=5&extra=1')).status, 200);
    assert.equal((await req(`/api/mercado/sugestoes-leilao/${SUG_ID}/aceites`, 'POST', { fornecimentoId: FOR_ID, quantidade: 5 }, { 'Idempotency-Key': 'aceite-1' })).status, 200);
    assert.equal((await req(`/api/mercado/sugestoes-leilao/${SUG_ID}/aceites/${FOR_ID}`, 'PUT', { quantidade: 8 })).status, 200);
    assert.equal((await req(`/api/mercado/sugestoes-leilao/${SUG_ID}/aceites/${FOR_ID}`, 'DELETE')).status, 204);

    // 8 rotas de Negociação
    assert.equal((await req('/api/negociacoes?modo=LEILAO_DIRETO&status=ABERTO&page=1&size=10&situacao=ignorada')).status, 200);
    assert.equal((await req(`/api/negociacoes/${NEG_ID}?x=1`)).status, 200);
    assert.equal((await req(`/api/negociacoes/${NEG_ID}/lances?page=1&size=100&x=1`)).status, 200);
    assert.equal((await req(`/api/negociacoes/${NEG_ID}/lances`, 'POST', { valor: 1500 }, { 'Idempotency-Key': 'lance-1' })).status, 200);
    assert.equal((await req(`/api/negociacoes/${NEG_ID}/propostas?size=100&x=1`)).status, 200);
    assert.equal((await req(`/api/negociacoes/${NEG_ID}/propostas`, 'POST', { precoUnitario: 120 }, { 'Idempotency-Key': 'prop-1' })).status, 200);
    assert.equal((await req(`/api/negociacoes/${NEG_ID}/aceitar`, 'POST', {}, { 'Idempotency-Key': 'ac-1' })).status, 200);
    assert.equal((await req(`/api/negociacoes/${NEG_ID}/recusar`, 'POST', {}, { 'Idempotency-Key': 'rec-1' })).status, 200);

    // Rotas e métodos fora da lista não chegam aos serviços.
    const n = calls.length;
    for (const [p, m] of [
      ['/api/mercado', 'GET'], ['/api/mercado/negociacoes', 'DELETE'], [`/api/mercado/produtos/${PRD_ID}/ofertas`, 'POST'],
      [`/api/negociacoes/${NEG_ID}`, 'DELETE'], ['/api/negociacoes', 'POST'], [`/api/negociacoes/${NEG_ID}/outro`, 'GET'],
    ]) {
      assert.notEqual((await req(p, m, m === 'GET' || m === 'DELETE' ? undefined : {})).status, 200, `${m} ${p}`);
    }
    assert.equal(calls.length, n, 'nada fora da lista chega ao serviço');

    assert.deepEqual(calls.map((c) => `${c.method} ${c.url}`), [
      `GET http://mrc.test/api/v1/mercado/produtos/${PRD_ID}/balanco`,
      `GET http://mrc.test/api/v1/mercado/produtos/${PRD_ID}/ofertas?demandaId=${PED_ID}&page=1&size=5`,
      `GET http://mrc.test/api/v1/mercado/demandas/${PED_ID}`,
      'POST http://mrc.test/api/v1/mercado/negociacoes',
      'GET http://mrc.test/api/v1/mercado/negociacoes?modo=VENDA_DIRETA&situacao=ABERTA&page=1&size=5',
      `GET http://mrc.test/api/v1/mercado/negociacoes/${NEG_ID}`,
      'GET http://mrc.test/api/v1/mercado/sugestoes-leilao?page=1&size=5',
      `POST http://mrc.test/api/v1/mercado/sugestoes-leilao/${SUG_ID}/aceites`,
      `PUT http://mrc.test/api/v1/mercado/sugestoes-leilao/${SUG_ID}/aceites/${FOR_ID}`,
      `DELETE http://mrc.test/api/v1/mercado/sugestoes-leilao/${SUG_ID}/aceites/${FOR_ID}`,
      'GET http://neg.test/api/v1/negociacoes?modo=LEILAO_DIRETO&status=ABERTO&page=1&size=10',
      `GET http://neg.test/api/v1/negociacoes/${NEG_ID}`,
      `GET http://neg.test/api/v1/negociacoes/${NEG_ID}/lances?page=1&size=100`,
      `POST http://neg.test/api/v1/negociacoes/${NEG_ID}/lances`,
      `GET http://neg.test/api/v1/negociacoes/${NEG_ID}/propostas?size=100`,
      `POST http://neg.test/api/v1/negociacoes/${NEG_ID}/propostas`,
      `POST http://neg.test/api/v1/negociacoes/${NEG_ID}/aceitar`,
      `POST http://neg.test/api/v1/negociacoes/${NEG_ID}/recusar`,
    ]);
    assert.equal(calls[3].idem, idem128);
    assert.ok(calls.every((c) => c.auth === 'Bearer tmp-1'));
  });
});

test('mercado e negociação: problem+json passa, fora do ar vira 502 e sem base URLs ficam desligados', async () => {
  let down = false;
  await withMercadoNegociacao(async () => {
    if (down) throw Error('down');
    return { status: 409, text: async () => JSON.stringify({ status: 409, codigo: 'LANCE_ABAIXO_DO_MINIMO', detail: 'Lance menor que o mínimo' }) };
  }, async (base) => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const r = await fetch(`${base}/api/negociacoes/${NEG_ID}/lances`, { method: 'POST', headers: { Cookie: sid, 'Content-Type': 'application/json' }, body: '{"valor":1}' });
    assert.equal(r.status, 409);
    assert.equal((await r.json()).codigo, 'LANCE_ABAIXO_DO_MINIMO');
    down = true;
    assert.equal((await fetch(base + '/api/negociacoes', { headers: { Cookie: sid } })).status, 502);
    assert.equal((await fetch(base + `/api/mercado/produtos/${PRD_ID}/balanco`, { headers: { Cookie: sid } })).status, 502);
  });

  await withMercadoNegociacao(async () => { throw Error('não deve chamar'); }, async (base) => {
    const sid = sidFrom(await post(base, '/api/auth/login', { email: 'a@b.c', password: 'ok' }));
    const mode = await (await fetch(base + '/api/auth/mode', { headers: { Cookie: sid } })).json();
    assert.equal(mode.mercado, false);
    assert.equal(mode.negociacoes, false);
  }, { mercadoBase: '', negociacaoBase: '' });
});
