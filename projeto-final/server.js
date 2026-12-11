// Servidor local estático do demo (sem backend real). PORT padrão 4178, host 127.0.0.1.
// Qualquer rota NAV-01 devolve index.html (recarga funciona); rota desconhecida devolve
// index.html com status 404 para que o app mostre a página local de erro.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAuthProxy } from './auth-proxy.mjs';
import { loginUrl } from './public/js/auth.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
export const ROUTES = ['/', '/dashboard', '/produtos', '/fornecimentos', '/demandas', '/demandas/nova', '/negociacoes/NG-2048',
  '/pedidos/PD-4578', '/fretes/solicitacoes', '/fretes/entregas', '/fretes/entregas/FR-1084', '/fretes/cotacoes', '/fretes/ranking', '/fretes/frota', '/pedidos', '/mercado/fornecedor', '/mercado/negociacoes', '/negociacoes'];
const ID = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';
const ROTA_COM_ID = new RegExp(`^/(pedidos/${ID}|negociacoes/${ID}|mercado/produtos/${ID}/ofertas|mercado/negociacoes/${ID}|fretes/entregas/${ID}|fretes/cotacoes/${ID})$`);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };

// Identidade real só com AUTH_MODE=identity; sem isso o servidor segue como demo estático. `auth` injetável nos testes.
export function createServer({ auth = process.env.AUTH_MODE === 'identity' ? createAuthProxy() : null } = {}) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://local');
    // Saúde para o ALB e o rolling update da Infra (RFI-15).
    if (/^\/health(\/live|\/ready)?$/.test(url.pathname)) {
      res.writeHead(200, { 'Content-Type': TYPES['.json'], 'Cache-Control': 'no-store' });
      return res.end('{"status":"UP"}');
    }
    if (url.pathname === '/api/auth/mode') {
      res.writeHead(200, { 'Content-Type': TYPES['.json'], 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({
        mode: auth ? 'identity' : 'demo',
        logistica: !!auth?.logistica,
        demandas: !!auth?.demandas,
        pedidos: !!auth?.pedidos,
        produtos: !!auth?.produtos,
        fornecimentos: !!auth?.fornecimentos,
        mercado: !!auth?.mercado,
        negociacoes: !!auth?.negociacoes,
      }));
    }
    if (auth && /^\/api\/(auth\/|logistica\/|transportadoras\/|demandas(\/|$)|pedidos(\/|$)|produtos(\/|$)|fornecimentos(\/|$)|mercado(\/|$)|negociacoes(\/|$))/.test(url.pathname) && await auth(req, res, url.pathname)) return;
    let p;
    // URL malformada (ex.: /%E0) lançaria dentro do handler async e derrubaria o processo.
    try { p = decodeURIComponent(url.pathname); } catch { res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('URL inválida'); }
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
    const ext = path.extname(p);
    if (auth) { // issue #22: sem sessão, nem a shell do portal nem as fixtures; páginas vão para a tela de acesso.
      if (p === '/login') {
        res.writeHead(200, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-store' });
        return res.end(await readFile(path.join(ROOT, 'login.html')));
      }
      // Sem sessão, lista de permitidos: só o que a tela de acesso carrega (/js/*, /css/*). /index.html, fixtures
      // e qualquer outro arquivo respondem 401 (vale também para maiúsculas em disco que não as diferencia).
      if (!/^\/(js|css)\//.test(p) && !auth.hasSession(req)) {
        if (ext) {
          res.writeHead(401, { 'Content-Type': TYPES['.json'], 'Cache-Control': 'no-store' });
          return res.end('{"status":401,"code":"ERR-AUTH-002","detail":"Sem sessão"}');
        }
        res.writeHead(302, { Location: loginUrl(p + url.search), 'Cache-Control': 'no-store' });
        return res.end();
      }
    }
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
  const host = process.env.HOST || '127.0.0.1'; // no container: HOST=0.0.0.0 (Dockerfile)
  createServer().listen(port, host, () => {
    console.log(`Portal B2B UX demo (R5) em http://${host}:${port}/dashboard`);
  });
}
