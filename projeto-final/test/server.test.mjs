// Teste do servidor local: rotas NAV-01 respondem 200 (recarga), desconhecida responde 404 com o app.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer, ROUTES } from '../server.js';
import { visibleMenu, matchRoute, routePerfis } from '../public/js/core.js';

test('servidor: rotas NAV-01, assets e rota desconhecida', async () => {
  const srv = createServer().listen(0, '127.0.0.1');
  await new Promise((r) => srv.once('listening', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try {
    for (const r of ROUTES) {
      const res = await fetch(base + r);
      assert.equal(res.status, 200, r);
      assert.match(await res.text(), /<main id="main-content"/);
    }
    assert.equal((await fetch(base + '/pedidos', { redirect: 'manual' })).status, 200);
    assert.equal((await fetch(base + '/pedidos/', { redirect: 'manual' })).status, 200);
    assert.equal((await fetch(base + '/pedidos/32000000-0000-4000-8000-000000000001')).status, 200);
    assert.equal((await fetch(base + '/pedidos/abc')).status, 404);
    assert.equal((await fetch(base + '/mercado/produtos/35000000-0000-4000-8000-000000000001/ofertas?demandaId=x')).status, 200);
    assert.equal((await fetch(base + '/mercado/negociacoes/31000000-0000-4000-8000-000000000009')).status, 200);
    assert.equal((await fetch(base + '/mercado/produtos/milho/ofertas')).status, 404);
    assert.equal((await fetch(base + '/negociacoes')).status, 200);
    assert.equal((await fetch(base + '/negociacoes/31000000-0000-4000-8000-000000000009')).status, 200);
    assert.equal((await fetch(base + '/negociacoes/abc')).status, 404);
    assert.equal((await fetch(base + '/negociacoes/NG-2048')).status, 200);
    assert.equal((await fetch(base + '/fretes/entregas/e7a41c22-6b0d-4f3e-8a5c-1d9b2e7f4a63')).status, 200);
    assert.equal((await fetch(base + '/fretes/entregas/FR-9999')).status, 404);
    const nf = await fetch(base + '/rota/inexistente');
    assert.equal(nf.status, 404);
    assert.match(await nf.text(), /\/js\/app\.js/);
    for (const a of ['/js/app.js', '/js/core.js', '/js/pages.js', '/js/logic.js', '/js/pedidos.js', '/js/mercado.js', '/js/negociacao.js', '/js/logistica.js', '/css/app.css', '/fixtures.json']) {
      assert.equal((await fetch(base + a)).status, 200, a);
    }
    assert.equal((await fetch(base + '/js/nao-existe.js')).status, 404);
    for (const h of ['/health', '/health/live', '/health/ready']) assert.deepEqual(await (await fetch(base + h)).json(), { status: 'UP' }, h);
    assert.equal((await fetch(base + '/%E0')).status, 400); // URL malformada não derruba o servidor
    assert.equal((await fetch(base + '/dashboard')).status, 200);
    // Modo de autenticação: sem AUTH_MODE o servidor segue como demo (200 JSON, sem erro no console do navegador).
    const mode = await fetch(base + '/api/auth/mode');
    assert.equal(mode.status, 200);
    assert.deepEqual(await mode.json(), {
      mode: process.env.AUTH_MODE === 'identity' ? 'identity' : 'demo',
      logistica: process.env.AUTH_MODE === 'identity' && !!process.env.LOGISTICA_BASE_URL,
      demandas: process.env.AUTH_MODE === 'identity' && !!process.env.DEMANDA_BASE_URL,
      pedidos: process.env.AUTH_MODE === 'identity' && !!process.env.PEDIDOS_BASE_URL,
      produtos: process.env.AUTH_MODE === 'identity' && !!process.env.PRODUTOS_BASE_URL,
      fornecimentos: process.env.AUTH_MODE === 'identity' && !!process.env.FORNECIMENTOS_BASE_URL,
      mercado: process.env.AUTH_MODE === 'identity' && !!(process.env.MERCADO_BASE_URL || process.env.NODE_ENV === 'production'),
      negociacoes: process.env.AUTH_MODE === 'identity' && !!(process.env.NEGOCIACAO_BASE_URL || process.env.NEGOCIACOES_BASE_URL || process.env.NODE_ENV === 'production'),
    });
  } finally {
    srv.close();
  }
});

test('visibleMenu: cada perfil vê apenas as abas permitidas ao seu escopo', () => {
  const keys = (perfil) => visibleMenu({ perfil, demandas: true, logistica: true }).map((m) => m.key);
  assert.deepEqual(keys('comprador'), ['dashboard', 'produtos', 'demandas', 'mercado', 'negociacoes', 'pedidos', 'fretes']);
  assert.deepEqual(keys('fornecedor'), ['produtos', 'fornecimentos', 'mercado', 'negociacoes', 'pedidos']);
  assert.deepEqual(keys('transportadora'), ['fretes']);
  assert.deepEqual(keys('admin'), ['produtos', 'fornecimentos', 'pedidos']);
  assert.deepEqual(keys('suporte'), ['pedidos']);

  for (const perfil of ['comprador', 'fornecedor', 'transportadora', 'admin', 'suporte']) {
    for (const item of visibleMenu({ perfil, demandas: true, logistica: true })) {
      const r = matchRoute(item.resolvedHref);
      assert.ok(r && routePerfis(r).includes(perfil), `${perfil} -> ${item.resolvedHref}`);
    }
  }
});
