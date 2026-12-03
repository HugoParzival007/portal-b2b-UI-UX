import { randomBytes } from 'node:crypto';

// Proxy de autenticação para o Identity-Service da outra equipe. Só ativo com AUTH_MODE=identity.
// Fica fora de src/ e public/ de propósito: o servidor estático só serve esses dois diretórios.
// Tokens ficam em memória no servidor; o navegador recebe apenas o cookie httpOnly `sid`.
// shortcut: sessões em Map (somem ao reiniciar, sem expurgo), ok para demo local; trocar por store externo em produção.
const MAX_BODY = 8 * 1024;
const TIMEOUT_MS = 10_000;

export function createAuthProxy({ base, fetchFn = fetch }) {
  const sessions = new Map(); // sid -> { access, refresh, user }

  const send = (res, status, body, headers = {}) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
    res.end(status === 204 ? undefined : JSON.stringify(body));
  };
  const problem = (res, status, code, detail) => send(res, status, { status, code, detail });

  async function readJson(req) {
    if (!(req.headers['content-type'] || '').startsWith('application/json')) return undefined;
    let size = 0; const chunks = [];
    for await (const c of req) { size += c.length; if (size > MAX_BODY) return undefined; chunks.push(c); }
    try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return undefined; }
  }

  async function upstream(path, { method = 'GET', token, body } = {}) {
    const headers = { Accept: 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body) headers['Content-Type'] = 'application/json';
    const r = await fetchFn(base + path, { method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(TIMEOUT_MS) });
    const text = await r.text();
    let data = null; try { data = text ? JSON.parse(text) : null; } catch { /* corpo não-JSON do upstream */ }
    return { status: r.status, data };
  }

  // Chama o upstream com o token da sessão; em 401 renova uma vez com o refresh token e repete.
  async function authed(session, path, opts = {}) {
    let r = await upstream(path, { ...opts, token: session.access });
    if (r.status !== 401 || !session.refresh) return r;
    const rf = await upstream('/api/v1/auth/refresh', { method: 'POST', body: { refresh_token: session.refresh } });
    if (rf.status !== 200 || !rf.data?.access_token) return r;
    session.access = rf.data.access_token; session.refresh = rf.data.refresh_token ?? session.refresh;
    return upstream(path, { ...opts, token: session.access });
  }

  const sidOf = req => /(?:^|;\s*)sid=([0-9a-f]{64})/.exec(req.headers.cookie || '')?.[1];
  const cookie = (sid, maxAge) => `sid=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
  const relay = (res, r) => send(res, r.status, r.data ?? { status: r.status, code: 'ERR-UPSTREAM', detail: 'Resposta inválida do Identity-Service' });

  // Devolve true quando tratou a requisição.
  return async function handle(req, res, pathname) {
    try {
      const route = `${req.method} ${pathname}`;
      if (route === 'POST /api/auth/login') {
        const b = await readJson(req);
        if (!b || typeof b.email !== 'string' || typeof b.password !== 'string') { problem(res, 400, 'ERR-BAD-REQUEST', 'Envie JSON com email e password'); return true; }
        const body = { email: b.email, password: b.password };
        if (b.target_tenant_id && b.target_scope) { body.target_tenant_id = b.target_tenant_id; body.target_scope = b.target_scope; } else body.auto_context = true;
        const r = await upstream('/api/v1/auth/login', { method: 'POST', body });
        if (r.status !== 200 || !r.data?.access_token) { relay(res, r); return true; }
        const sid = randomBytes(32).toString('hex');
        sessions.set(sid, { access: r.data.access_token, refresh: r.data.refresh_token, user: r.data.user });
        send(res, 200, { user: r.data.user, contexts: r.data.available_contexts, context: r.data.context ?? null }, { 'Set-Cookie': cookie(sid, r.data.refresh_expires_in ?? 900) });
        return true;
      }
      const sid = sidOf(req), session = sid && sessions.get(sid);
      if (!['POST /api/auth/context', 'GET /api/auth/me', 'POST /api/auth/logout'].includes(route)) return false;
      if (!session) { problem(res, 401, 'ERR-AUTH-002', 'Sem sessão'); return true; }
      if (route === 'POST /api/auth/context') {
        const b = await readJson(req);
        if (!b || !b.tenant_id || !b.scope) { problem(res, 400, 'ERR-BAD-REQUEST', 'Envie JSON com tenant_id e scope'); return true; }
        const r = await authed(session, '/api/v1/auth/switch-context', { method: 'POST', body: { view_mode: 'SINGLE', target_scope: b.scope, target_tenant_id: b.tenant_id } });
        if (r.status === 200 && r.data?.access_token) { session.access = r.data.access_token; send(res, 200, { context: r.data.context }); } else relay(res, r);
      } else if (route === 'GET /api/auth/me') {
        const r = await authed(session, '/api/v1/auth/me');
        if (r.status === 200 && r.data) send(res, 200, { ...r.data, user: session.user }); else relay(res, r);
      } else {
        await authed(session, '/api/v1/auth/logout', { method: 'POST' }).catch(() => {}); // sessão local cai mesmo se o upstream falhar
        sessions.delete(sid);
        send(res, 204, null, { 'Set-Cookie': cookie('', 0) });
      }
      return true;
    } catch {
      problem(res, 502, 'ERR-UPSTREAM', 'Identity-Service indisponível'); return true;
    }
  };
}
