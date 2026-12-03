// Função serverless da Vercel: mesmo proxy de auth do server.js, para o deploy estático de public/.
// Variáveis na Vercel: AUTH_MODE=identity e SESSION_SECRET (obrigatória; sem ela o login responde ERR-CONFIG).
import { createAuthProxy } from '../../auth-proxy.mjs';

const auth = process.env.AUTH_MODE === 'identity' ? createAuthProxy() : null;

export default async function handler(req, res) {
  const { pathname } = new URL(req.url, 'http://local');
  if (pathname === '/api/auth/mode') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ mode: auth ? 'identity' : 'demo' }));
  }
  if (!auth || !(await auth(req, res, pathname))) { res.statusCode = 404; res.end(); }
}
