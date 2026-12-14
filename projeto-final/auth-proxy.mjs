import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

// Proxy BFF de autenticação e microsserviços do Portal B2B.
// Fica fora de public/ de propósito: o servidor estático só serve esse diretório.
// Sem estado no servidor (funciona em função serverless): a sessão vai num cookie httpOnly cifrado com
// AES-256-GCM. O navegador não consegue ler nem alterar os tokens; o JavaScript da página nunca os vê.
// shortcut: o logout revoga os tokens no Identity, mas não dá para invalidar um cookie copiado antes disso
// pelo lado deste servidor; o access token vale 15 min e o refresh é revogado no Identity.
const MAX_BODY = 8 * 1024;
const TIMEOUT_MS = 10_000;
const DEFAULT_BASE = 'https://portal-b2b.printf-pedro.com.br';
const U = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';
// Módulos do grupo 5 (ESP-LOG-001 e ESP-TRP-001, issue #20), cada um na sua origem: só as rotas que as telas de Fretes
// usam, por método. Lista fechada, nunca um repasse genérico de /api/v1/*.
const GRUPO5 = {
  '/api/logistica': {
    nome: 'Módulo de Logística', query: ['page', 'size', 'status', 'pedido_id', 'lida', 'incluir_recusadas'],
    rotas: {
      GET: new RegExp(`^/(relogio|entregas|entregas/${U}(/rastreio|/ocorrencias|/documentos/(cte|romaneio|nota-fiscal|comprovante-coleta))?|solicitacoes|solicitacoes/${U}/comparacao|pedidos/[A-Za-z0-9-]{1,64}/entrega|notificacoes)$`),
      // marcar-todas-lidas ignora o corpo; o navegador manda {} porque o repasse só aceita POST com JSON.
      POST: new RegExp(`^/(solicitacoes/${U}/selecionar-frete|notificacoes/marcar-todas-lidas|entregas/${U}/ocorrencias)$`),
      PATCH: new RegExp(`^/notificacoes/${U}$`),
    },
  },
  '/api/transportadoras': {
    nome: 'Módulo de Transportadoras', query: ['page', 'size', 'todas', 'tipoCarga'],
    // Frota (API-10 a API-17): o id da transportadora vem da API-05 (/minha); motorista e veículo são UUID.
    rotas: {
      GET: /^\/(solicitacoes|ranking|minha|[A-Za-z0-9-]{1,64}\/(motoristas|veiculos))$/,
      POST: new RegExp(`^/(solicitacoes/${U}/cotacoes|[A-Za-z0-9-]{1,64}/(motoristas|veiculos))$`),
      PUT: new RegExp(`^/[A-Za-z0-9-]{1,64}/(motoristas|veiculos)/${U}$`),
      DELETE: new RegExp(`^/[A-Za-z0-9-]{1,64}/(motoristas|veiculos)/${U}$`),
    },
  },
};
// Idempotency-Key (ESP-LOG-001 RN-15: até 100; Pedidos, Mercado e Negociação: até 128): o navegador gera, o proxy só repassa.
const IDEMPOTENCY_KEY = /^[\w.:-]{1,100}$/;
const IDEMPOTENCY_KEY_128 = /^[\w.:-]{1,128}$/;
// Demandas (grupo Compra e Demanda, issue #14): só o que a tela usa. Lista fechada, nunca um repasse genérico de /api/v1/*.
const UUID = new RegExp(`^/${U}$`);
const DEMANDAS_METODOS = { '': ['GET', 'POST'], id: ['GET', 'DELETE'] };
// Pedidos (grupo Mercado, Negociação e Pedidos, issues #24 e #35): só as 4 rotas da tela, mas o ID e a query
// seguem como vieram, para o serviço validar e responder 422 do jeito dele. [método, rota depois de /api/pedidos].
const PED_ID = '[A-Za-z0-9_-]{1,64}';
const PEDIDOS = [
  ['GET', /^$/],
  ['GET', new RegExp(`^/${PED_ID}$`)],
  ['GET', new RegExp(`^/${PED_ID}/historico$`)],
  ['PUT', new RegExp(`^/${PED_ID}/destino$`)],
];
// Produtos e Fornecimentos (issue #30): segmento único de ID (UUID ou identificador alfanumérico sem barras).
const ID_SEG = /^\/[A-Za-z0-9_-]{1,64}$/;
const PRODUTOS_ROTAS = [
  ['GET', /^$/, ['page', 'size', 'categoria', 'tipo_transporte', 'nome', 'q', 'sort']],
  ['POST', /^$/, []],
  ['GET', ID_SEG, []],
  ['PUT', ID_SEG, []],
  ['DELETE', ID_SEG, []],
];
const FORNECIMENTOS_ROTAS = [
  ['GET', /^$/, ['page', 'size', 'produto_id', 'categoria', 'sort']],
  ['POST', /^$/, []],
  ['GET', ID_SEG, []],
  ['PATCH', ID_SEG, []],
];
// Mercado (ESP-MRC-001 API-04 a API-13, issue #24): lista fechada de rotas e queries aceitas por rota.
const SEG = '[A-Za-z0-9_-]{1,64}';
const MERCADO_ROTAS = [
  ['GET', new RegExp(`^/produtos/${SEG}/balanco$`), []],
  ['GET', new RegExp(`^/produtos/${SEG}/ofertas$`), ['demandaId', 'page', 'size']],
  ['GET', new RegExp(`^/demandas/${SEG}$`), []],
  ['POST', /^\/negociacoes$/, []],
  ['GET', /^\/negociacoes$/, ['modo', 'situacao', 'page', 'size']],
  ['GET', new RegExp(`^/negociacoes/${SEG}$`), []],
  ['GET', /^\/sugestoes-leilao$/, ['page', 'size']],
  ['POST', new RegExp(`^/sugestoes-leilao/${SEG}/aceites$`), []],
  ['PUT', new RegExp(`^/sugestoes-leilao/${SEG}/aceites/${SEG}$`), []],
  ['DELETE', new RegExp(`^/sugestoes-leilao/${SEG}/aceites/${SEG}$`), []],
];
// Negociação (ESP-NEG-001 API-04 a API-11, issue #24): lista fechada de rotas e queries aceitas por rota.
const NEGOCIACOES_ROTAS = [
  ['GET', /^$/, ['modo', 'status', 'page', 'size']],
  ['GET', new RegExp(`^/${SEG}$`), []],
  ['GET', new RegExp(`^/${SEG}/lances$`), ['page', 'size']],
  ['POST', new RegExp(`^/${SEG}/lances$`), []],
  ['GET', new RegExp(`^/${SEG}/propostas$`), ['page', 'size']],
  ['POST', new RegExp(`^/${SEG}/propostas$`), []],
  ['POST', new RegExp(`^/${SEG}/aceitar$`), []],
  ['POST', new RegExp(`^/${SEG}/recusar$`), []],
];

// logisticaBase (LOGISTICA_BASE_URL): origem do logistica-service, sem /api/v1/logistica.
// transportadorasBase (TRANSPORTADORAS_BASE_URL): origem do transportadoras-service, sem /api/v1/transportadoras (sem ela, usa logisticaBase).
// demandaBase (DEMANDA_BASE_URL): origem do demanda-service, sem /api/v1/demandas.
// pedidosBase (PEDIDOS_BASE_URL): origem do pedidos-service, sem /api/v1/pedidos.
// produtosBase (PRODUTOS_BASE_URL): origem do produtos-service, sem /api/v1/produtos.
// fornecimentosBase (FORNECIMENTOS_BASE_URL): origem do fornecimentos-service, sem /api/v1/fornecimentos.
// mercadoBase (MERCADO_BASE_URL): origem do mercado-service, sem /api/v1/mercado.
// negociacaoBase (NEGOCIACAO_BASE_URL): origem do negociacao-service, sem /api/v1/negociacoes.
// O fetch do Node verifica o certificado TLS; nunca desligar isso para alcançar um host com certificado inválido.
// Segredo aleatório só no uso local. Na Vercel e na AWS (NODE_ENV=production) cada instância teria o seu e o cookie
// de uma não abriria na outra (app1/app2 atrás do ALB); sem SESSION_SECRET, o login responde ERR-CONFIG.
export function createAuthProxy({
  base = process.env.IDENTITY_BASE_URL || DEFAULT_BASE,
  logisticaBase = process.env.LOGISTICA_BASE_URL || '',
  transportadorasBase = process.env.TRANSPORTADORAS_BASE_URL || '',
  demandaBase = process.env.DEMANDA_BASE_URL || '',
  pedidosBase = process.env.PEDIDOS_BASE_URL || '',
  produtosBase = process.env.PRODUTOS_BASE_URL || '',
  fornecimentosBase = process.env.FORNECIMENTOS_BASE_URL || '',
  mercadoBase = process.env.MERCADO_BASE_URL || '',
  negociacaoBase = process.env.NEGOCIACAO_BASE_URL || process.env.NEGOCIACOES_BASE_URL || '',
  fetchFn = fetch,
  secret = process.env.SESSION_SECRET || (process.env.VERCEL || process.env.NODE_ENV === 'production' ? '' : randomBytes(32).toString('hex')),
} = {}) {
  const cleanOrigin = (u) => String(u || '').replace(/\/+$/, '');
  const idOrigin = cleanOrigin(base);
  const logOrigin = cleanOrigin(logisticaBase);
  const trpOrigin = cleanOrigin(transportadorasBase);
  const demOrigin = cleanOrigin(demandaBase);
  const pedOrigin = cleanOrigin(pedidosBase);
  const produtosOrigin = cleanOrigin(produtosBase);
  const fornecimentosOrigin = cleanOrigin(fornecimentosBase);
  const mercadoOrigin = cleanOrigin(mercadoBase);
  const negociacaoOrigin = cleanOrigin(negociacaoBase);
  const key = secret && createHash('sha256').update(secret).digest();
  const seal = (o) => {
    const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv);
    const enc = Buffer.concat([c.update(JSON.stringify(o)), c.final()]);
    return Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64url');
  };
  const unseal = (s) => {
    try {
      const b = Buffer.from(s, 'base64url'), d = createDecipheriv('aes-256-gcm', key, b.subarray(0, 12));
      d.setAuthTag(b.subarray(12, 28));
      return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
    } catch { return null; } // cookie adulterado, de outro segredo ou malformado
  };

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

  async function upstream(path, { method = 'GET', token, body, origin = idOrigin, idem } = {}) {
    const headers = { Accept: path.includes('/documentos/') ? 'application/pdf' : 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (idem) headers['Idempotency-Key'] = idem;
    if (body) headers['Content-Type'] = 'application/json';
    const r = await fetchFn(origin + path, { method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(TIMEOUT_MS) });
    // Documentos da entrega (API-16 do grupo 5) vêm em PDF: passam como bytes, sem virar JSON.
    if (r.status === 200 && /^application\/pdf\b/.test(r.headers?.get('content-type') || '')) {
      return { status: 200, pdf: Buffer.from(await r.arrayBuffer()), disposition: r.headers.get('content-disposition') };
    }
    const text = await r.text();
    let data = null; try { data = text ? JSON.parse(text) : null; } catch { /* corpo não-JSON do upstream */ }
    return { status: r.status, data, location: r.headers?.get('location'), cid: r.headers?.get('x-correlation-id') };
  }

  // Chama o upstream com o token da sessão; em 401 renova uma vez com o refresh token e repete.
  async function authed(session, path, opts = {}) {
    const r = await upstream(path, { ...opts, token: session.access });
    if (r.status !== 401 || !session.refresh) return r;
    const rf = await upstream('/api/v1/auth/refresh', { method: 'POST', body: { refresh_token: session.refresh } });
    // Refresh recusado (sessão revogada no Identity, issue #37): a sessão acabou e persist() apaga o cookie.
    if (rf.status !== 200 || !rf.data?.access_token) { if (rf.status === 401) session.ended = true; return r; }
    session.access = rf.data.access_token; session.refresh = rf.data.refresh_token ?? session.refresh;
    return upstream(path, { ...opts, token: session.access });
  }

  const secure = (req) => (req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '');
  const cookie = (req, value, maxAge) => `s=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure(req)}`;
  const sessionOf = (req) => { const v = /(?:^|;\s*)s=([A-Za-z0-9_-]+)/.exec(req.headers.cookie || '')?.[1]; return v && unseal(v); };
  const relay = (res, r) => send(res, r.status, r.data ?? { status: r.status, code: 'ERR-UPSTREAM', detail: 'Resposta inválida do Identity-Service' });
  // O refresh pode ter trocado os tokens no meio da chamada: regrava o cookie para a próxima requisição.
  const persist = (req, res, session, before) => {
    if (session.ended) res.setHeader('Set-Cookie', cookie(req, '', 0));
    else if (session.access !== before.access || session.refresh !== before.refresh) res.setHeader('Set-Cookie', cookie(req, seal(session), 604800));
  };

  // Repassa <path> ao módulo em <origin> com o token da sessão (o navegador nunca o vê). Status e corpo do módulo passam como vieram.
  // Só os parâmetros de `query` seguem (null: todos); em POST e PATCH, o corpo JSON (até MAX_BODY); o Idempotency-Key, se bem formado.
  // `local` reescreve o Location para o caminho do proxy.
  async function repasse(req, res, { origin, path, query, nome, local, idemRe = IDEMPOTENCY_KEY }) {
    if (!key) return problem(res, 500, 'ERR-CONFIG', 'SESSION_SECRET não configurado no servidor');
    const session = sessionOf(req);
    if (!session) return problem(res, 401, 'ERR-AUTH-002', 'Sem sessão');
    let body;
    if (['POST', 'PATCH', 'PUT'].includes(req.method) && (body = await readJson(req)) === undefined) return problem(res, 400, 'ERR-BAD-REQUEST', 'Envie um corpo JSON');
    const before = { access: session.access, refresh: session.refresh };
    const q = new URLSearchParams([...new URL(req.url, 'http://local').searchParams].filter(([k]) => !query || query.includes(k)));
    const idem = idemRe.test(req.headers['idempotency-key'] || '') ? req.headers['idempotency-key'] : undefined;
    try {
      const r = await authed(session, `${path}${q.size ? `?${q}` : ''}`, { origin, method: req.method, body, idem });
      persist(req, res, session, before);
      if (r.pdf) {
        const nomeOk = /^inline; filename="[\w.-]{1,120}"$/.test(r.disposition || '') ? r.disposition : 'inline';
        res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Disposition': nomeOk, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
        return res.end(r.pdf);
      }
      const loc = r.location && local?.(r.location);
      const extra = { ...(loc && { Location: loc }), ...(/^[\w.-]{1,128}$/.test(r.cid || '') && { 'X-Correlation-Id': r.cid }) };
      send(res, r.status, r.data ?? { status: r.status, code: 'ERR-UPSTREAM', detail: `Resposta inválida do ${nome}` }, extra);
    } catch {
      problem(res, 502, 'ERR-UPSTREAM', `${nome} indisponível`);
    }
  }

  // Devolve true quando tratou a requisição.
  async function handle(req, res, pathname) {
    // /api/logistica/<rota> -> <logOrigin>/api/v1/logistica/<rota>; /api/transportadoras/<rota> -> <trpOrigin>/api/v1/transportadoras/<rota>
    const modulo = logOrigin && Object.keys(GRUPO5).find((p) => pathname.startsWith(`${p}/`));
    if (modulo) {
      const { nome, query, rotas } = GRUPO5[modulo];
      const rota = pathname.slice(modulo.length);
      if (!Object.hasOwn(rotas, req.method) || !rotas[req.method].test(rota)) return false;
      const origin = modulo === '/api/transportadoras' ? trpOrigin || logOrigin : logOrigin;
      await repasse(req, res, { origin, path: `/api/v1${modulo.slice('/api'.length)}${rota}`, query, nome });
      return true;
    }
    // GET|POST /api/demandas e GET|DELETE /api/demandas/{id} -> <demOrigin>/api/v1/demandas[/{id}]
    if (demOrigin && /^\/api\/demandas(\/|$)/.test(pathname)) {
      const id = pathname.slice('/api/demandas'.length);
      // GET /api/demandas/abertas[/resumo] (issue #36): consulta só leitura do fornecedor; o serviço confere o escopo.
      if (id === '/abertas' || id === '/abertas/resumo') {
        if (req.method !== 'GET') return false;
        await repasse(req, res, {
          origin: demOrigin, path: `/api/v1/demandas${id}`, nome: 'serviço de Demandas',
          query: id === '/abertas' ? ['produtoId', 'uf', 'tipo', 'page', 'size', 'sort'] : ['produtoId'],
        });
        return true;
      }
      const metodos = id === '' ? DEMANDAS_METODOS[''] : UUID.test(id) ? DEMANDAS_METODOS.id : [];
      if (!metodos.includes(req.method)) return false;
      await repasse(req, res, {
        origin: demOrigin, path: `/api/v1/demandas${id}`, query: ['page', 'size', 'sort'], nome: 'serviço de Demandas',
        local: (l) => { const m = /\/api\/v1\/demandas(\/[^/?#]+)$/.exec(l); return m && `/api/demandas${m[1]}`; },
      });
      return true;
    }
    // /api/pedidos[/{uuid}[/historico|/destino]] -> <pedOrigin>/api/v1/pedidos/... (o nginx da frente já leva /api/v1/* direto aos serviços)
    if (pedOrigin && /^\/api\/pedidos(\/|$)/.test(pathname)) {
      const rota = pathname.slice('/api/pedidos'.length);
      const r = PEDIDOS.find(([m, re]) => m === req.method && re.test(rota));
      if (!r) return false;
      await repasse(req, res, { origin: pedOrigin, path: `/api/v1/pedidos${rota}`, query: null, nome: 'serviço de Pedidos', idemRe: IDEMPOTENCY_KEY_128 });
      return true;
    }
    // /api/produtos[/{id}] -> <produtosOrigin>/api/v1/produtos[/{id}] (issue #30)
    if (produtosOrigin && /^\/api\/produtos(\/|$)/.test(pathname)) {
      const rota = pathname.slice('/api/produtos'.length);
      const r = PRODUTOS_ROTAS.find(([m, re]) => m === req.method && re.test(rota));
      if (!r) return false;
      await repasse(req, res, {
        origin: produtosOrigin, path: `/api/v1/produtos${rota}`, query: r[2], nome: 'serviço de Produtos',
        local: (l) => { const m = /\/api\/v1\/produtos(\/[^/?#]+)$/.exec(l); return m && `/api/produtos${m[1]}`; },
      });
      return true;
    }
    // /api/fornecimentos[/{id}] -> <fornecimentosOrigin>/api/v1/fornecimentos[/{id}] (issue #30)
    if (fornecimentosOrigin && /^\/api\/fornecimentos(\/|$)/.test(pathname)) {
      const rota = pathname.slice('/api/fornecimentos'.length);
      const r = FORNECIMENTOS_ROTAS.find(([m, re]) => m === req.method && re.test(rota));
      if (!r) return false;
      await repasse(req, res, {
        origin: fornecimentosOrigin, path: `/api/v1/fornecimentos${rota}`, query: r[2], nome: 'serviço de Fornecimentos',
        local: (l) => { const m = /\/api\/v1\/fornecimentos(\/[^/?#]+)$/.exec(l); return m && `/api/fornecimentos${m[1]}`; },
      });
      return true;
    }
    // /api/mercado/* -> <mercadoOrigin>/api/v1/mercado/* (issue #24)
    if (mercadoOrigin && /^\/api\/mercado(\/|$)/.test(pathname)) {
      const rota = pathname.slice('/api/mercado'.length);
      const r = MERCADO_ROTAS.find(([m, re]) => m === req.method && re.test(rota));
      if (!r) return false;
      await repasse(req, res, {
        origin: mercadoOrigin, path: `/api/v1/mercado${rota}`, query: r[2], nome: 'serviço de Mercado', idemRe: IDEMPOTENCY_KEY_128,
        local: (l) => { const m = /\/api\/v1\/mercado(\/[^?#]+)$/.exec(l); return m && `/api/mercado${m[1]}`; },
      });
      return true;
    }
    // /api/negociacoes[/*] -> <negociacaoOrigin>/api/v1/negociacoes[/*] (issue #24)
    if (negociacaoOrigin && /^\/api\/negociacoes(\/|$)/.test(pathname)) {
      const rota = pathname.slice('/api/negociacoes'.length);
      const r = NEGOCIACOES_ROTAS.find(([m, re]) => m === req.method && re.test(rota));
      if (!r) return false;
      await repasse(req, res, {
        origin: negociacaoOrigin, path: `/api/v1/negociacoes${rota}`, query: r[2], nome: 'serviço de Negociação', idemRe: IDEMPOTENCY_KEY_128,
        local: (l) => { const m = /\/api\/v1\/negociacoes(\/[^?#]+)$/.exec(l); return m && `/api/negociacoes${m[1]}`; },
      });
      return true;
    }
    try {
      const route = `${req.method} ${pathname}`;
      if (!['POST /api/auth/login', 'POST /api/auth/change-password', 'POST /api/auth/context', 'GET /api/auth/me', 'POST /api/auth/logout'].includes(route)) return false;
      // Primeiro acesso (issue #21): troca a senha temporária. Rota anônima no Identity, sem sessão nem cookie aqui.
      if (route === 'POST /api/auth/change-password') {
        const b = await readJson(req);
        if (!b || !['email', 'current_password', 'new_password'].every((k) => typeof b[k] === 'string')) { problem(res, 400, 'ERR-BAD-REQUEST', 'Envie JSON com email, current_password e new_password'); return true; }
        relay(res, await upstream('/api/v1/auth/change-password', { method: 'POST', body: { email: b.email, current_password: b.current_password, new_password: b.new_password } }));
        return true;
      }
      if (!key) { problem(res, 500, 'ERR-CONFIG', 'SESSION_SECRET não configurado no servidor'); return true; }
      if (route === 'POST /api/auth/login') {
        const b = await readJson(req);
        if (!b || typeof b.email !== 'string' || typeof b.password !== 'string') { problem(res, 400, 'ERR-BAD-REQUEST', 'Envie JSON com email e password'); return true; }
        const body = { email: b.email, password: b.password };
        if (b.target_tenant_id && b.target_scope) { body.target_tenant_id = b.target_tenant_id; body.target_scope = b.target_scope; } else body.auto_context = true;
        const r = await upstream('/api/v1/auth/login', { method: 'POST', body });
        if (r.status !== 200 || !r.data?.access_token) { relay(res, r); return true; }
        const { id, email, name } = r.data.user ?? {};
        const contexts = Array.isArray(r.data.available_contexts)
          ? r.data.available_contexts.map((c) => ({
            tenant_id: c.tenant_id,
            ...(c.legal_name && { legal_name: c.legal_name }),
            available_scopes: Array.isArray(c.available_scopes) ? c.available_scopes : [],
          }))
          : [];
        const session = { access: r.data.access_token, refresh: r.data.refresh_token, user: { id, email, name }, contexts };
        send(res, 200, { user: session.user, contexts: r.data.available_contexts, context: r.data.context ?? null }, { 'Set-Cookie': cookie(req, seal(session), r.data.refresh_expires_in ?? 900) });
        return true;
      }
      const session = sessionOf(req);
      if (!session) { problem(res, 401, 'ERR-AUTH-002', 'Sem sessão'); return true; }
      const before = { access: session.access, refresh: session.refresh };
      if (route === 'POST /api/auth/context') {
        const b = await readJson(req);
        if (!b || !b.tenant_id || !b.scope) { problem(res, 400, 'ERR-BAD-REQUEST', 'Envie JSON com tenant_id e scope'); return true; }
        const r = await authed(session, '/api/v1/auth/switch-context', { method: 'POST', body: { view_mode: 'SINGLE', target_scope: b.scope, target_tenant_id: b.tenant_id } });
        if (r.status === 200 && r.data?.access_token) {
          session.access = r.data.access_token;
          if (r.data.refresh_token) session.refresh = r.data.refresh_token;
          persist(req, res, session, before);
          send(res, 200, { context: r.data.context });
        } else { persist(req, res, session, before); relay(res, r); }
      } else if (route === 'GET /api/auth/me') {
        const r = await authed(session, '/api/v1/auth/me');
        persist(req, res, session, before);
        if (r.status === 200 && r.data) {
          send(res, 200, { ...(session.contexts?.length ? { available_contexts: session.contexts } : {}), ...r.data, user: session.user });
        } else relay(res, r);
      } else {
        await authed(session, '/api/v1/auth/logout', { method: 'POST' }).catch(() => { }); // o cookie cai mesmo se o upstream falhar
        send(res, 204, null, { 'Set-Cookie': cookie(req, '', 0) });
      }
      return true;
    } catch {
      problem(res, 502, 'ERR-UPSTREAM', 'Identity-Service indisponível'); return true;
    }
  }
  // Barreira das páginas (issue #22): cookie íntegro e deste segredo. Não consulta o Identity; quem valida o token é o /api/auth/me.
  handle.hasSession = (req) => !!(key && sessionOf(req));
  handle.logistica = !!logisticaBase;
  handle.demandas = !!demandaBase;
  handle.pedidos = !!pedidosBase;
  handle.produtos = !!produtosOrigin;
  handle.fornecimentos = !!fornecimentosOrigin;
  handle.mercado = !!mercadoOrigin;
  handle.negociacoes = !!negociacaoOrigin;
  return handle;
}
