// Testes do servidor HTTP, roteamento autenticado, visibilidade por escopo e ausência total de mocks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, ROUTES } from '../server.js';
import { createAuthProxy } from '../auth-proxy.mjs';
import { visibleMenu, matchRoute, routePerfis, PROFILES } from '../public/js/core.js';
import { PROFILES as AUTH_PROFILES } from '../public/js/auth.js';

const PROJ_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function fakeIdentity() {
  return async (url) => {
    if (url.endsWith('/api/v1/auth/login')) {
      return {
        status: 200,
        text: async () => JSON.stringify({
          access_token: 'tok-1', refresh_token: 'ref-1', refresh_expires_in: 600,
          user: { id: 'u1', email: 'a@b.c', name: 'Usuária Real' },
          context: { view_mode: 'SINGLE', tenant_id: 't1', active_scope: 'BUYER' },
          available_contexts: [{ tenant_id: 't1', legal_name: 'Empresa Real', available_scopes: ['BUYER'] }],
        }),
      };
    }
    return { status: 404, text: async () => '{}' };
  };
}

test('servidor: exige autenticação por padrão, serve rotas reais autenticadas e remove rotas fictícias/fixtures', async () => {
  const srv = createServer({ auth: createAuthProxy({ base: 'http://identity.test', fetchFn: fakeIdentity() }) }).listen(0, '127.0.0.1');
  await new Promise((r) => srv.once('listening', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try {
    for (const h of ['/health', '/health/live', '/health/ready']) assert.deepEqual(await (await fetch(base + h)).json(), { status: 'UP' }, h);
    assert.deepEqual(await (await fetch(base + '/api/auth/mode')).json(), { mode: 'identity' });
    assert.equal((await fetch(base + '/dashboard', { redirect: 'manual' })).status, 302);

    const loginRes = await fetch(base + '/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'a@b.c', password: 'ok' }),
    });
    assert.equal(loginRes.status, 200);
    const cookie = loginRes.headers.get('set-cookie').split(';')[0];
    const get = (p) => fetch(base + p, { redirect: 'manual', headers: { Cookie: cookie } });

    for (const r of ROUTES) {
      const res = await get(r);
      assert.equal(res.status, 200, r);
      assert.match(await res.text(), /<main id="main-content"/);
    }
    assert.equal((await get('/pedidos/')).status, 200);
    assert.equal((await get('/pedidos/32000000-0000-4000-8000-000000000001')).status, 200);
    assert.equal((await get('/pedidos/abc')).status, 404);
    assert.equal((await get('/mercado/produtos/35000000-0000-4000-8000-000000000001/ofertas?demandaId=x')).status, 200);
    assert.equal((await get('/mercado/negociacoes/31000000-0000-4000-8000-000000000009')).status, 200);
    assert.equal((await get('/negociacoes/31000000-0000-4000-8000-000000000009')).status, 200);
    assert.equal((await get('/fretes/entregas/e7a41c22-6b0d-4f3e-8a5c-1d9b2e7f4a63')).status, 200);

    // Rotas fictícias de demonstração e fixtures.json foram completamente removidas (issue #33).
    for (const removida of ['/negociacoes/NG-2048', '/pedidos/PD-4578', '/fretes/entregas/FR-1084', '/fixtures.json']) {
      assert.equal((await get(removida)).status, 404, removida);
    }
    assert.equal(matchRoute('/negociacoes/NG-2048'), null);
    assert.equal(matchRoute('/pedidos/PD-4578'), null);
    assert.equal(matchRoute('/fretes/entregas/FR-1084'), null);

    for (const a of ['/js/app.js', '/js/core.js', '/js/erros.js', '/js/pages.js', '/js/logic.js', '/js/pedidos.js', '/js/mercado.js', '/js/negociacao.js', '/js/logistica.js', '/css/app.css']) {
      assert.equal((await get(a)).status, 200, a);
    }
    assert.equal((await get('/js/nao-existe.js')).status, 404);
    assert.equal((await get('/%E0')).status, 400);
    assert.equal(PROFILES, AUTH_PROFILES);
  } finally {
    srv.close();
  }
});

test('visibleMenu: cada perfil vê apenas as abas permitidas ao seu escopo, sem links fictícios', () => {
  const keys = (perfil) => visibleMenu({ perfil }).map((m) => m.key);
  assert.deepEqual(keys('comprador'), ['dashboard', 'produtos', 'demandas', 'mercado', 'negociacoes', 'pedidos', 'fretes']);
  assert.deepEqual(keys('fornecedor'), ['produtos', 'fornecimentos', 'mercado', 'negociacoes', 'pedidos']);
  assert.deepEqual(keys('transportadora'), ['fretes']);
  assert.deepEqual(keys('admin'), ['produtos', 'fornecimentos', 'pedidos']);
  assert.deepEqual(keys('suporte'), ['pedidos']);

  for (const perfil of ['comprador', 'fornecedor', 'transportadora', 'admin', 'suporte']) {
    for (const item of visibleMenu({ perfil })) {
      assert.doesNotMatch(item.resolvedHref, /FR-1084|NG-2048|PD-4578|35000000/);
      const r = matchRoute(item.resolvedHref);
      assert.ok(r && routePerfis(r).includes(perfil), `${perfil} -> ${item.resolvedHref}`);
    }
  }
});

test('ausência total de mocks, fixtures e artefatos de demonstração no código de produção (issue #33)', () => {
  const walk = (dir) => readdirSync(dir).flatMap((f) => {
    const full = path.join(dir, f);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
  const prodFiles = [
    path.join(PROJ_DIR, 'server.js'),
    path.join(PROJ_DIR, 'auth-proxy.mjs'),
    ...walk(path.join(PROJ_DIR, 'public')),
    ...walk(path.join(PROJ_DIR, 'api')),
  ];
  const proibidos = /fixtures\.json|createMercadoApi|createNegociacaoApi|createPedidosApi|NG-2048|PD-4578|FR-1084|João Silva|demo-banner|tag-demo|MOCK_LABELS|submitDemo|scenarioNow|refDay|AGORA_REF|buildData/;
  for (const file of prodFiles) {
    const content = readFileSync(file, 'utf8');
    assert.doesNotMatch(content, proibidos, `Resíduo de mock encontrado em ${path.relative(PROJ_DIR, file)}`);
  }
});
