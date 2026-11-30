// Servidor local estático do demo (sem backend real). PORT padrão 4178, host 127.0.0.1.
// Qualquer rota NAV-01 devolve index.html (recarga funciona); rota desconhecida devolve
// index.html com status 404 para que o app mostre a página local de erro.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
export const ROUTES = ['/', '/login', '/dashboard', '/fornecimentos', '/demandas/nova', '/negociacoes/NG-2048',
  '/pedidos/PD-4578', '/fretes/solicitacoes', '/fretes/entregas/FR-1084', '/pedidos', '/mercado/fornecedor', '/mercado/negociacoes', '/negociacoes'];
const ID = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';
const ROTA_COM_ID = new RegExp(`^/(pedidos/${ID}|negociacoes/${ID}|mercado/produtos/${ID}/ofertas|mercado/negociacoes/${ID})$`);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };

export function createServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://local');
    let p = decodeURIComponent(url.pathname);
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
    const ext = path.extname(p);
    if (ext && !p.includes('..')) {
      try {
        const body = await readFile(path.join(ROOT, p));
        res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        return res.end(body);
      } catch {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Arquivo não encontrado');
      }
    }
    const html = await readFile(path.join(ROOT, 'index.html'));
    res.writeHead(ROUTES.includes(p) || ROTA_COM_ID.test(p) ? 200 : 404, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-store' });
    res.end(html);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4178;
  createServer().listen(port, '127.0.0.1', () => {
    console.log(`Portal B2B UX demo (R5) em http://127.0.0.1:${port}/dashboard`);
  });
}
