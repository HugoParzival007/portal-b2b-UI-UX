// Opcional: LOGISTICA_BASE_URL liga o rastreamento real (só com HTTPS de certificado válido; senão a tela fica simulada).
// Opcional: DEMANDA_BASE_URL liga o repasse /api/demandas/* ao demanda-service (mesma regra de HTTPS).
// Opcional: PEDIDOS_BASE_URL liga o repasse /api/pedidos/* ao pedidos-service (mesma regra de HTTPS).
// Opcional: PRODUTOS_BASE_URL e FORNECIMENTOS_BASE_URL ligam /api/produtos/* e /api/fornecimentos/*.
import { createAuthProxy } from '../../auth-proxy.mjs';

const auth = process.env.AUTH_MODE === 'identity' ? createAuthProxy() : null;

export default async function handler(req, res) {
  const { pathname } = new URL(req.url, 'http://local');
  if (pathname === '/api/auth/mode') {
    const body = !auth ? { mode: 'demo' } : !auth.hasSession(req) ? { mode: 'identity' } : {
      mode: 'identity',
      logistica: !!auth.logistica,
      demandas: !!auth.demandas,
      pedidos: !!auth.pedidos,
      produtos: !!auth.produtos,
      fornecimentos: !!auth.fornecimentos,
      mercado: !!auth.mercado,
      negociacoes: !!auth.negociacoes,
    };
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(body));
  }
  if (!auth || !(await auth(req, res, pathname))) { res.statusCode = 404; res.end(); }
}
