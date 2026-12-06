// Demandas (demanda-service, grupo Compra e Demanda): contrato da API, mock em memória e cliente HTTP.
// Contrato: README do LuccaStuart/portal-b2b-compra-demanda (seção 6) e ESP-01-demanda-service.md.
//   POST   /api/v1/demandas                 cria (201 + Location)
//   GET    /api/v1/demandas?page&size&sort  lista as demandas do comprador do token
//   GET    /api/v1/demandas/{id}            consulta (404 se for de outro comprador)
//   DELETE /api/v1/demandas/{id}            cancela (204, idempotente)
// Erros em RFC 7807 (application/problem+json): type, title, status, detail, instance, correlationId e,
// em validação, `errors: [{ campo, mensagem }]`. O comprador vem do token (tenant_id), nunca do corpo.
// shortcut: as telas usam o mock (createDemandasApi) como as de Pedidos e Mercado; para a API real,
// trocar por createHttpDemandasApi() quando o token do Identity chegar às chamadas /api/v1/*.
import { UFS_IBGE as UFS, spDay, parseDecimal } from './logic.js';
import { COMPRADOR } from './pedidos.js';

export { UFS };
export const UNIDADES = ['KG', 'TON', 'UN', 'CX', 'L'];
export const FREQUENCIAS = ['DIARIA', 'SEMANAL', 'QUINZENAL', 'MENSAL'];
export const STATUS_DEMANDA = ['ATIVA', 'CANCELADA'];
export const CAMPOS_ORDENACAO = ['criadoEm', 'prazoDesejado', 'quantidade', 'precoMaximo', 'status', 'tipo', 'produtoId'];
const CAMPOS_CORPO = ['produtoId', 'unidade', 'quantidade', 'precoMaximo', 'destino', 'prazoDesejado', 'tipo', 'frequencia', 'frequenciaSegundos'];
const MAX_PAGINA = 100;

// Texto para a pessoa usuária, por status HTTP da API de Demanda.
export const MENSAGENS_DEMANDA = {
  401: 'Sua sessão não é válida ou expirou. Entre novamente para continuar.',
  403: 'Só o perfil Comprador pode registrar e consultar demandas.',
  404: 'Demanda não encontrada. Ela pode ser de outra empresa.',
  422: 'Os dados enviados são inválidos. Revise os campos e tente novamente.',
  500: 'Não foi possível concluir a operação. Tente novamente em instantes.',
  503: 'O serviço de demandas está indisponível no momento. Tente novamente em instantes.',
};
// 422 com detail próprio (produto excluído, unidade diferente) é mais útil que o genérico.
export function mensagemDemanda(res) {
  const pb = res?.body || {};
  if (res?.status === 422 && pb.detail && pb.detail !== 'Requisição inválida') return pb.detail;
  return MENSAGENS_DEMANDA[res?.status] || MENSAGENS_DEMANDA[500];
}

// ---------- Regras puras (iguais às da API) ----------
const casas = (n) => (String(n).split('.')[1] || '').length;
const numero = (v) => typeof v === 'number' && Number.isFinite(v);

// Valida o corpo do POST como a API. Devolve { campo: mensagem }; vazio = válido.
// `hoje` (YYYY-MM-DD) é opcional: a API aceita prazo no passado; o formulário não.
export function validarCorpoDemanda(c, hoje) {
  const e = {};
  if (!c || typeof c !== 'object' || Array.isArray(c)) return { corpo: 'Corpo inválido.' };
  const extras = Object.keys(c).filter((k) => !CAMPOS_CORPO.includes(k));
  if (extras.length) e.corpo = `Campos fora do contrato: ${extras.join(', ')}.`; // inclui compradorId
  if (typeof c.produtoId !== 'string' || !c.produtoId.trim() || c.produtoId.trim().length > 64) e.produtoId = 'Escolha o produto.';
  if (!UNIDADES.includes(c.unidade)) e.unidade = 'Unidade inválida.';
  if (!numero(c.quantidade) || c.quantidade <= 0) e.quantidade = 'Informe uma quantidade maior que zero.';
  else if (!Number.isInteger(c.quantidade)) e.quantidade = 'A quantidade deve ser um número inteiro.';
  if (c.precoMaximo != null) {
    if (!numero(c.precoMaximo) || c.precoMaximo <= 0) e.precoMaximo = 'O preço máximo deve ser maior que zero.';
    else if (casas(c.precoMaximo) > 2) e.precoMaximo = 'O preço máximo aceita no máximo 2 casas decimais.';
  }
  const d = c.destino;
  const cidade = typeof d?.cidade === 'string' ? d.cidade.trim() : '';
  if (!cidade) e.cidade = 'Informe a cidade de entrega.';
  else if (cidade.length > 255) e.cidade = 'A cidade deve ter até 255 caracteres.';
  const uf = typeof d?.uf === 'string' ? d.uf.trim().toUpperCase() : '';
  if (!UFS.includes(uf)) e.uf = 'Selecione a UF.';
  if (c.prazoDesejado != null) {
    const ms = Date.parse(c.prazoDesejado);
    if (typeof c.prazoDesejado !== 'string' || Number.isNaN(ms)) e.prazoDesejado = 'Informe uma data válida.';
    else if (hoje && spDay(ms) < hoje) e.prazoDesejado = 'O prazo não pode estar no passado.';
  }
  if (!['UNICA', 'RECORRENTE'].includes(c.tipo ?? 'UNICA')) e.tipo = 'Escolha o tipo de demanda.';
  const temFreq = c.frequencia != null, temSeg = c.frequenciaSegundos != null;
  if (temFreq && !FREQUENCIAS.includes(c.frequencia)) e.frequencia = 'Selecione a frequência.';
  if (temSeg && (!Number.isInteger(c.frequenciaSegundos) || c.frequenciaSegundos < 1)) e.frequencia = 'A frequência em segundos deve ser um inteiro maior que zero.';
  if (c.tipo === 'RECORRENTE' && !temFreq && !temSeg) e.frequencia = 'Selecione a frequência.';
  if (c.tipo === 'RECORRENTE' && temFreq && temSeg) e.frequencia = 'Informe a frequência OU a frequência em segundos, não as duas.';
  if (c.tipo !== 'RECORRENTE' && (temFreq || temSeg)) e.frequencia = 'Demanda única não tem frequência.';
  return e;
}

// Campos do formulário (texto) -> corpo do POST. `produtos` = catálogo no formato do GET /api/v1/produtos.
// O prazo vai como fim do dia em Brasília; a unidade vem do produto.
export function corpoDoFormulario(f, produtos = []) {
  const p = produtos.find((x) => x.produto_id === f.produtoId);
  // parseDecimal (pt-BR): "1.000" = mil, "10,5" = dez e meio. Fração na quantidade fica para o validador recusar.
  const q = parseDecimal(f.quantidade, 6);
  const preco = String(f.precoMaximo ?? '').trim();
  const pr = parseDecimal(preco, 6);
  const corpo = {
    produtoId: f.produtoId || '',
    unidade: p ? p.unidade : '',
    quantidade: q.ok ? q.value / 1e6 : NaN,
    precoMaximo: preco === '' ? null : pr.ok ? pr.value / 1e6 : NaN,
    destino: { cidade: String(f.cidade ?? '').trim(), uf: f.uf || '' },
    prazoDesejado: f.data ? `${f.data}T23:59:59-03:00` : null,
    tipo: f.tipo === 'recorrente' ? 'RECORRENTE' : 'UNICA',
  };
  if (corpo.tipo === 'RECORRENTE') corpo.frequencia = f.frequencia || null;
  return corpo;
}

// Erros do validador -> nomes dos campos do formulário.
export const CAMPO_DO_FORMULARIO = { produtoId: 'produtoId', unidade: 'produtoId', quantidade: 'quantidade', precoMaximo: 'precoMaximo', cidade: 'cidade', uf: 'uf', prazoDesejado: 'data', tipo: 'tipo', frequencia: 'frequencia' };

// ---------- Mock em memória (mesmo contrato da API) ----------
const OUTRO_COMPRADOR = 'b3000000-0000-4000-8000-000000000003';
const TOKENS = {
  'demo-comprador': { sub: 'u-comprador', tenant: COMPRADOR, scope: 'BUYER' },
  'demo-fornecedor': { sub: 'u-fornecedor', tenant: 'a1000000-0000-4000-8000-000000000001', scope: 'SUPPLIER' },
  'demo-transportadora': { sub: 'u-transportadora', tenant: 'c1000000-0000-4000-8000-000000000001', scope: 'CARRIER' },
  'demo-admin': { sub: 'u-admin', tenant: COMPRADOR, scope: 'TENANT_ADMIN' },
  'demo-suporte': { sub: 'u-suporte', tenant: null, scope: 'PLATFORM_ADMIN' },
};
const iso = (ms) => new Date(ms).toISOString();
const copia = (o) => JSON.parse(JSON.stringify(o));
const uuidDemanda = (n) => `37000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

// Massa: 3 demandas do comprador demo (uma recorrente, uma cancelada) e 1 de outra empresa.
function massaDemandas(agora) {
  const dia = 86400000;
  const base = (n, extra) => ({
    demandaId: uuidDemanda(n), compradorId: COMPRADOR, produtoId: 'PROD-01', unidade: 'TON', quantidade: 500, precoMaximo: 2350,
    destino: { cidade: 'Goiânia', uf: 'GO' }, prazoDesejado: iso(agora + 10 * dia), tipo: 'UNICA', frequencia: null, frequenciaSegundos: null,
    status: 'ATIVA', criadoPor: { empresaId: COMPRADOR, usuarioId: 'u-comprador' }, criadoEm: iso(agora - n * dia), canceladaEm: null, ...extra,
  });
  return [
    base(1),
    base(2, { produtoId: 'PROD-02', quantidade: 120, precoMaximo: null, destino: { cidade: 'Rio Verde', uf: 'GO' }, tipo: 'RECORRENTE', frequencia: 'SEMANAL', prazoDesejado: null }),
    base(3, { produtoId: 'PROD-03', quantidade: 40, status: 'CANCELADA', canceladaEm: iso(agora - 2 * dia) }),
    base(4, { compradorId: OUTRO_COMPRADOR, criadoPor: { empresaId: OUTRO_COMPRADOR, usuarioId: 'u-outro' } }),
  ];
}

const ordenar = (lista, campo, desc) => {
  const com = lista.filter((d) => d[campo] != null), sem = lista.filter((d) => d[campo] == null);
  com.sort((a, b) => (a[campo] < b[campo] ? -1 : a[campo] > b[campo] ? 1 : 0) || (a.demandaId < b.demandaId ? -1 : 1));
  if (desc) com.reverse();
  return [...com, ...sem.sort((a, b) => (a.demandaId < b.demandaId ? -1 : 1))];
};

// now(): ms do relógio do cenário; falha(metodo): simula 503; vazio(): lista sem itens; produtos(): catálogo.
export function createDemandasApi({ now = () => Date.now(), falha = () => false, vazio = () => false, produtos = () => [] } = {}) {
  const demandas = new Map(massaDemandas(now()).map((d) => [d.demandaId, d]));
  let seq = 100;

  function request(method, url, { headers = {}, body } = {}) {
    const u = new URL(url, 'http://mock');
    const instance = u.pathname;
    const cid = /^[A-Za-z0-9._:-]{1,128}$/.test(headers['X-Correlation-Id'] || '') ? headers['X-Correlation-Id'] : globalThis.crypto.randomUUID().replace(/-/g, '');
    const problema = (status, title, detail, extra = {}) => ({ status, body: { type: 'about:blank', title, status, detail, instance, correlationId: cid, ...extra } });

    // Autenticação e escopo, nesta ordem (401 antes de 403), como a API.
    const ctx = TOKENS[(headers.Authorization || '').replace(/^Bearer\s+/i, '')];
    if (!ctx) return problema(401, 'Unauthorized', 'Token inválido');
    if (ctx.scope !== 'BUYER') return problema(403, 'Forbidden', 'Escopo BUYER exigido');
    if (falha(method)) return problema(503, 'Service Unavailable', 'Serviço indisponível');

    const m = instance.match(/^\/api\/v1\/demandas(?:\/([^/]+))?$/);
    if (!m) return problema(404, 'Not Found', 'Not Found');
    const id = m[1];
    const doComprador = (d) => d && d.compradorId === ctx.tenant;

    if (!id && method === 'GET') {
      const p = u.searchParams.get('page') ?? '1', s = u.searchParams.get('size') ?? '10';
      const [campo, dir = 'asc', ...resto] = (u.searchParams.get('sort') ?? 'criadoEm,desc').split(',').map((x) => x.trim());
      const page = /^\d+$/.test(p) ? Number(p) : 0, size = /^\d+$/.test(s) ? Number(s) : 0;
      const erros = [];
      if (page < 1) erros.push({ campo: 'query.page', mensagem: 'Input should be greater than or equal to 1' });
      if (size < 1 || size > MAX_PAGINA) erros.push({ campo: 'query.size', mensagem: `Input should be between 1 and ${MAX_PAGINA}` });
      if (erros.length) return problema(422, 'Unprocessable Entity', 'Requisição inválida', { errors: erros });
      if (resto.length || !CAMPOS_ORDENACAO.includes(campo) || !['asc', 'desc'].includes(dir.toLowerCase())) {
        return problema(422, 'Unprocessable Entity', `sort inválido: use campo,asc|desc com campo em ${CAMPOS_ORDENACAO.join(', ')}`);
      }
      const minhas = vazio() ? [] : ordenar([...demandas.values()].filter(doComprador), campo, dir.toLowerCase() === 'desc');
      return { status: 200, body: { items: copia(minhas.slice((page - 1) * size, page * size)), page, size, total: minhas.length } };
    }
    if (!id && method === 'POST') {
      let c;
      try { c = JSON.parse(body); } catch { return problema(422, 'Unprocessable Entity', 'Requisição inválida', { errors: [{ campo: 'body', mensagem: 'JSON inválido' }] }); }
      const e = validarCorpoDemanda(c);
      if (Object.keys(e).length) {
        return problema(422, 'Unprocessable Entity', 'Requisição inválida', { errors: Object.entries(e).map(([campo, mensagem]) => ({ campo: `body.${campo}`, mensagem })) });
      }
      const produto = produtos().find((x) => x.produto_id === c.produtoId.trim());
      if (!produto) return problema(422, 'Unprocessable Entity', `Produto ${c.produtoId} indisponível (excluído)`);
      if (produto.unidade !== c.unidade) return problema(422, 'Unprocessable Entity', `unidade ${c.unidade} não confere com a do produto ${c.produtoId} (${produto.unidade})`);
      seq += 1;
      const d = {
        demandaId: uuidDemanda(seq), compradorId: ctx.tenant, produtoId: c.produtoId.trim(), unidade: c.unidade, quantidade: c.quantidade,
        precoMaximo: c.precoMaximo ?? null, destino: { cidade: c.destino.cidade.trim(), uf: c.destino.uf.trim().toUpperCase() },
        prazoDesejado: c.prazoDesejado ? iso(Date.parse(c.prazoDesejado)) : null, tipo: c.tipo ?? 'UNICA',
        frequencia: c.frequencia ?? null, frequenciaSegundos: c.frequenciaSegundos ?? null, status: 'ATIVA',
        criadoPor: { empresaId: ctx.tenant, usuarioId: ctx.sub }, criadoEm: iso(now()), canceladaEm: null,
      };
      demandas.set(d.demandaId, d);
      return { status: 201, body: copia(d), headers: { Location: `/api/v1/demandas/${d.demandaId}` } };
    }
    if (id && method === 'GET') {
      const d = demandas.get(id);
      return doComprador(d) ? { status: 200, body: copia(d) } : problema(404, 'Not Found', 'Demanda não encontrada');
    }
    if (id && method === 'DELETE') {
      const d = demandas.get(id);
      if (!doComprador(d)) return problema(404, 'Not Found', 'Demanda não encontrada');
      if (d.status !== 'CANCELADA') Object.assign(d, { status: 'CANCELADA', canceladaEm: iso(now()) });
      return { status: 204, body: null };
    }
    return problema(405, 'Method Not Allowed', 'Method Not Allowed');
  }

  return { request };
}

// ---------- Cliente da API real ----------
// Mesmo retorno do mock: { status, body, headers }. `token()` devolve o access token (ou null).
// Caminho relativo: no ALB o front e as APIs ficam no mesmo domínio (sem CORS).
export function createHttpDemandasApi({ base = '', fetchFn = (...a) => globalThis.fetch(...a), token = () => null } = {}) {
  async function request(method, url, { headers = {}, body } = {}) {
    const h = { Accept: 'application/json', ...headers };
    if (body !== undefined) h['Content-Type'] = 'application/json';
    const t = token();
    if (t) h.Authorization = `Bearer ${t}`;
    try {
      const r = await fetchFn(base + url, { method, headers: h, body, credentials: 'same-origin' });
      const texto = r.status === 204 ? '' : await r.text();
      let json = null; try { json = texto ? JSON.parse(texto) : null; } catch { /* corpo não-JSON */ }
      return { status: r.status, body: json, headers: { Location: r.headers.get('Location') } };
    } catch {
      return { status: 503, body: { status: 503, detail: 'Falha de rede', instance: url } };
    }
  }
  return { request };
}

// Formulário -> { errors (nomes dos campos do formulário), corpo, valid }. O prazo é obrigatório na tela.
export function validarFormulario(f, produtos, hoje) {
  const corpo = corpoDoFormulario(f, produtos);
  const errors = {};
  for (const [k, msg] of Object.entries(validarCorpoDemanda(corpo, hoje))) {
    const campo = CAMPO_DO_FORMULARIO[k];
    if (campo && !errors[campo]) errors[campo] = msg;
  }
  if (!f.data) errors.data = 'Informe o prazo desejado.';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(f.data)) errors.data = 'Informe uma data válida.';
  return { errors, corpo, valid: Object.keys(errors).length === 0 };
}
