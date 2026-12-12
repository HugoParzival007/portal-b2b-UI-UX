// Handler serverless BFF: autenticação via Identity-Service e proxy para os microsserviços configurados.
import { createAuthProxy } from '../../auth-proxy.mjs';

const auth = createAuthProxy();

export default async function handler(req, res) {
  const { pathname } = new URL(req.url, 'http://local');
  if (pathname === '/api/auth/mode') {
    const body = !auth.hasSession(req) ? { mode: 'identity' } : {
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
  if (await auth(req, res, pathname)) return;
  const semSessao = !auth.hasSession(req);
  res.writeHead(semSessao ? 401 : 404, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(semSessao
    ? '{"status":401,"code":"ERR-AUTH-002","detail":"Sem sessão"}'
    : '{"status":404,"code":"ERR-NOT-FOUND","detail":"Rota ou serviço de API não disponível neste servidor."}');
}
