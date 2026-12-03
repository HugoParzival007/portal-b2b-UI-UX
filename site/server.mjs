import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createAuthProxy } from './auth-proxy.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 4178);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };
// URL -> arquivo. Qualquer outra rota cai no index (SPA); só estes diretórios são servidos.
function resolveFile(pathname) {
  const rel = decodeURIComponent(pathname).slice(1);
  const dir = rel.startsWith('src/') ? '' : 'public';
  const file = path.resolve(root, dir, rel);
  const allowed = [path.join(root, 'src') + path.sep, path.join(root, 'public') + path.sep];
  return allowed.some(a => file.startsWith(a)) ? file : path.join(root, 'public', 'index.html');
}
// Autenticação real só com AUTH_MODE=identity; sem isso o servidor continua somente leitura (modo demonstração).
const auth = process.env.AUTH_MODE === 'identity'
  ? createAuthProxy({ base: process.env.IDENTITY_BASE_URL || 'https://identity.matheus-alves.dev' }) : null;
http.createServer(async (req, res) => {
  if (auth && req.url.startsWith('/api/auth/') && await auth(req, res, new URL(req.url, 'http://localhost').pathname)) return;
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end('Somente leitura local'); return; }
  try {
    const url = new URL(req.url, 'http://localhost');
    let file = resolveFile(url.pathname);
    let data; try { data = await readFile(file); } catch { file = path.join(root, 'public', 'index.html'); data = await readFile(file); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'" });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch { res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Falha no servidor local'); }
}).listen(port, '127.0.0.1', () => console.log(`Portal B2B site: http://127.0.0.1:${port}/entrada (somente demonstração)`));
