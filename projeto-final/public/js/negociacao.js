// Negociação (issue #8, ESP-NEG-001 v1.7 §7.2, API-04 a API-11): mock em memória do negociacao-service,
// no mesmo formato do mercado.js. Devolve { status, body } com erros problem+json (RFC 7807).
// shortcut: mock na aba no lugar do gateway; para integrar, trocar request() por fetch('/api/v1/negociacoes' + url, {method, headers, body})
// mantendo o mesmo retorno { status, body } quando houver gateway e token do Identity-Service.
// shortcut: sem rateio (RN-11), eventos/outbox nem pedidos; o Mercado e os Pedidos entram só como abrirLeilao/abrirDireta.
import { COMPRADOR, FORNECEDOR, AGORA_REF } from './pedidos.js';
import { IDS, valorDe } from './mercado.js';
import * as L from './logic.js';

const uuid = (pre, n) => `${pre}000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CHAVE = /^[A-Za-z0-9._-]{1,128}$/;
const DEMANDA = /^[A-Za-z0-9._-]{1,64}$/;
const PRAZO_DIRETA_MS = 48 * 3600000; // RN-12: cada proposta renova o prazo
const RESERVA_MS = 10000; // padrão do mock: a reserva responde em 10 s
const DINHEIRO_MAX = 9999999999999.99;

export const STATUS_NEG = {
  LEILAO_DIRETO: { AGUARDANDO_RESERVAS: 'Aguardando reservas', ABERTO: 'Aberto para lances', ENCERRADO: 'Encerrado com venda', DESERTO: 'Deserto' },
  VENDA_DIRETA: { ABERTO: 'Aberta', ENCERRADO: 'Venda fechada', RECUSADO: 'Recusada', EXPIRADO: 'Expirada' },
};
export const FINAIS = ['ENCERRADO', 'DESERTO', 'RECUSADO', 'EXPIRADO'];
const MODOS = ['LEILAO_DIRETO', 'VENDA_DIRETA'];
const STATUS = Object.keys({ ...STATUS_NEG.LEILAO_DIRETO, ...STATUS_NEG.VENDA_DIRETA });

// §10: title, status e detail byte a byte.
const ERROS = {
  TOKEN_INVALIDO: [401, 'Não autenticado', 'Token de acesso ausente ou inválido.'],
  CONTEXTO_NAO_SELECIONADO: [403, 'Acesso negado', 'Selecione um contexto de empresa válido.'],
  ACESSO_NEGADO: [403, 'Acesso negado', 'Você não tem permissão para esta operação.'],
  CONFLITO_DE_INTERESSE: [403, 'Acesso negado', 'A empresa não pode negociar com uma oferta própria.'],
  NEGOCIACAO_NAO_ENCONTRADA: [404, 'Não encontrado', 'Negociação não encontrada.'],
  LEILAO_NAO_ABERTO: [409, 'Conflito', 'O leilão não está aceitando lances.'],
  NEGOCIACAO_ENCERRADA: [409, 'Conflito', 'A negociação não está aberta.'],
  FORA_DA_VEZ: [409, 'Conflito', 'Aguarde a resposta da outra parte.'],
  COMPRA_IMEDIATA: [409, 'Conflito', 'A compra pelo preço anunciado fecha sozinha quando o estoque é reservado.'],
  RESERVA_PENDENTE: [409, 'Conflito', 'A reserva do estoque ainda não foi confirmada.'],
  MODO_INCOMPATIVEL: [409, 'Conflito', 'Operação não disponível para o modo desta negociação.'],
  IDEMPOTENCIA_CONFLITO: [409, 'Conflito', 'A chave de idempotência já foi usada com outro corpo.'],
  VALIDACAO_INVALIDA: [422, 'Entrada inválida', 'Os dados da requisição são inválidos.'],
  LANCE_INSUFICIENTE: [422, 'Entrada inválida', 'O lance deve ser igual ou maior que o preço inicial e, havendo lances, igual ou maior que o melhor lance mais o incremento mínimo.'],
  PROPOSTA_ACIMA_DA_OFERTA: [422, 'Entrada inválida', 'A proposta não pode ser maior que o preço da oferta.'],
  ERRO_INTERNO: [500, 'Erro interno', 'Não foi possível processar a requisição.'],
  DEPENDENCIA_INDISPONIVEL: [503, 'Serviço indisponível', 'Uma dependência necessária está indisponível.'],
};

// ---------- Regras puras (mock e formulários) ----------
const cents = (v) => Math.round(v * 100);
const soma = (l) => l.reduce((a, b) => a + cents(b), 0) / 100;
const dinheiroValido = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= DINHEIRO_MAX && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
// RN-05: max(0,01, preço × percentual / 100), 2 casas, meio para cima.
// shortcut: percentual fracionário passa por ponto flutuante; para integrar, calcular em decimal exato.
const incremento = (preco, pct) => Math.max(1, Math.round((cents(preco) * pct) / 100)) / 100;

// RN-05: participação pelo maior resto, em 4 casas (inteiros de 0,0001 para não acumular erro).
export function participacoes(valores) {
  const c = valores.map(cents);
  const tot = c.reduce((a, b) => a + b, 0);
  const resto = c.map((v) => (v * 10000) % tot);
  const u = c.map((v, i) => Math.max(1, (v * 10000 - resto[i]) / tot));
  let d = 10000 - u.reduce((a, b) => a + b, 0);
  const idx = u.map((_, i) => i);
  for (const i of [...idx].sort((a, b) => resto[b] - resto[a] || a - b)) if (d > 0) { u[i] += 1; d -= 1; }
  for (const i of [...idx].sort((a, b) => u[b] - u[a] || a - b)) { const t = Math.min(-d, u[i] - 1); if (t > 0) { u[i] -= t; d += t; } }
  return u.map((x) => x / 10000);
}

// Texto pt-BR do campo ("2.625,50") → { ok, valor } ou { ok: false, erro }.
export function lerValor(texto) {
  const r = L.parseDecimal(texto, 2);
  if (!r.ok) return { ok: false, erro: { vazio: 'Informe o valor.', casas: 'Use no máximo 2 casas decimais.' }[r.error] || 'Use só números, com vírgula para os decimais (ex.: 2.625,50).' };
  if (!(r.value > 0)) return { ok: false, erro: 'O valor deve ser maior que zero.' };
  if (r.value / 100 > DINHEIRO_MAX) return { ok: false, erro: 'O valor passa do máximo permitido.' };
  return { ok: true, valor: r.value / 100 };
}

// ---------- Massa de demonstração: [fornecedor, preço] das ofertas do mercado.js usadas aqui ----------
const REF = Date.parse(AGORA_REF);
const { P, E } = IDS;
const OF = { 1: [E.DEMO, 128.5], 2: [FORNECEDOR, 150], 4: [E.CER, 126.9], 5: [E.COOP, 124], 6: [COMPRADOR, 127], 9: [E.COOP, 148.5], 10: [E.LAT, 42.9], 13: [FORNECEDOR, 72], 15: [E.GRA, 74] };

export function createNegociacaoApi({ now = () => REF, falha = () => false, vazio = () => false } = {}) {
  const iso = (ms) => new Date(ms).toISOString();
  const copia = (o) => JSON.parse(JSON.stringify(o));
  const negociacoes = [];
  let seq = 0;

  const encerrar = (n, status, extra = {}) => Object.assign(n, { status, encerradoEm: iso(now()), ...extra });
  const aceitaLances = (n) => n.status === 'ABERTO' && now() < Date.parse(n.dataFim);
  const aceitaAcoes = (n) => n.status === 'ABERTO' && now() < Date.parse(n.expiraEm);

  // RN-01: abre o leilão em AGUARDANDO_RESERVAS. criadoEm/disponivelEm só existem no mock (relógio do consumo do evento).
  function criarLeilao(ev) {
    const t = now();
    const n = {
      negociacaoId: ev.negociacaoId, modo: 'LEILAO_DIRETO', status: 'AGUARDANDO_RESERVAS', produtoId: ev.produtoId, dataInicio: iso(new Date(ev.iniciaEm)), dataFim: iso(new Date(ev.encerraEm)),
      quantidadeTotal: ev.quantidadeTotal, precoInicial: ev.precoInicial, incrementoMinimo: ev.incrementoMinimo, incrementoMinimoPercentual: ev.incrementoMinimoPercentual,
      melhorLanceId: null, totalLances: 0, compradorId: null, compraImediata: false, criadoEm: ev.criadoEm ?? iso(t), encerradoEm: null, lances: [], disponivelEm: ev.disponivelEm ?? t,
      ofertas: ev.itens.map((i) => ({
        negociacaoId: ev.negociacaoId, fornecimentoId: i.fornecimentoId, fornecedorId: i.fornecedorId, quantidade: i.quantidade, precoUnitario: i.precoUnitario, valorItem: i.valorItem,
        participacao: i.participacao, situacao: 'PENDENTE', reservaEm: ev.reservaEm ?? (ev.disponivelEm ?? t) + RESERVA_MS, reservaResultado: i.reservaResultado ?? ev.reservaResultado ?? 'CONFIRMADA',
      })),
    };
    negociacoes.push(n);
    return n;
  }
  // RN-05: sem oferta PENDENTE, libera os lances (recalculando o lote se houve recusa) ou declara deserto.
  function liberar(n) {
    if (n.status !== 'AGUARDANDO_RESERVAS' || n.ofertas.some((o) => o.situacao === 'PENDENTE')) return;
    const ok = n.ofertas.filter((o) => o.situacao === 'CONFIRMADA');
    if (!ok.length) return encerrar(n, 'DESERTO');
    n.status = 'ABERTO';
    if (ok.length < n.ofertas.length) {
      n.precoInicial = soma(ok.map((o) => o.valorItem));
      Object.assign(n, { quantidadeTotal: soma(ok.map((o) => o.quantidade)), incrementoMinimo: incremento(n.precoInicial, n.incrementoMinimoPercentual) });
      participacoes(ok.map((o) => o.valorItem)).forEach((p, i) => { ok[i].participacao = p; });
    }
  }
  function lancar(n, compradorId, valor, criadoEm) {
    const l = { lanceId: uuid(33, ++seq), negociacaoId: n.negociacaoId, compradorId, valor, sequencia: n.lances.length + 1, criadoEm };
    n.lances.push(l);
    Object.assign(n, { totalLances: n.lances.length, melhorLanceId: l.lanceId });
    return l;
  }
  // RN-02: abre a direta com a proposta 1 do fornecedor e a vez do comprador.
  function criarDireta(ev) {
    const t = now();
    const criado = ev.criadoEm ? Date.parse(ev.criadoEm) : t;
    const n = {
      negociacaoId: ev.negociacaoId, modo: 'VENDA_DIRETA', status: 'ABERTO', produtoId: ev.produtoId, fornecimentoId: ev.fornecimentoId, fornecedorId: ev.fornecedorId, compradorId: ev.compradorId,
      quantidade: ev.quantidade, precoOferta: ev.precoUnitario, precoAtual: ev.precoUnitario, vez: 'BUYER', compraImediata: ev.compraImediata === true, expiraEm: null, reservaSituacao: 'PENDENTE',
      totalPropostas: 0, criadoEm: iso(criado), encerradoEm: null, propostas: [], disponivelEm: ev.disponivelEm ?? t, reservaEm: ev.reservaEm ?? (ev.disponivelEm ?? t) + RESERVA_MS, reservaResultado: ev.reservaResultado ?? 'CONFIRMADA',
    };
    propor(n, 'SUPPLIER', ev.precoUnitario, criado);
    negociacoes.push(n);
    return n;
  }
  // RN-12: a proposta inverte a vez, grava o preço e renova o prazo.
  function propor(n, autor, precoUnitario, quando) {
    const p = { propostaId: uuid(39, ++seq), negociacaoId: n.negociacaoId, autor, precoUnitario, sequencia: n.propostas.length + 1, criadoEm: iso(quando) };
    n.propostas.push(p);
    Object.assign(n, { totalPropostas: n.propostas.length, precoAtual: precoUnitario, vez: autor === 'BUYER' ? 'SUPPLIER' : 'BUYER', expiraEm: iso(quando + PRAZO_DIRETA_MS) });
    return p;
  }

  // Eventos do Mercado (RN-01, RN-02): id já existente, em qualquer modo, é ignorado.
  const abrirLeilao = (ev) => !negociacoes.some((n) => n.negociacaoId === ev.negociacaoId) && !!criarLeilao(ev);
  const abrirDireta = (ev) => !negociacoes.some((n) => n.negociacaoId === ev.negociacaoId) && !!criarDireta(ev);

  // ---------- Massa inicial (as de 1 a 12 espelham o mercado.js; 13 a 15 só existem aqui) ----------
  const item = (n, quantidade, precoUnitario = OF[n][1], reservaResultado) => ({ fornecimentoId: IDS.fornecimento(n), fornecedorId: OF[n][0], quantidade, precoUnitario, valorItem: valorDe(quantidade, precoUnitario), ...(reservaResultado && { reservaResultado }) });
  function evLeilao(id, produtoId, itens, iniciaEm, horas, extra = {}) {
    const vals = itens.map((i) => i.valorItem);
    const parts = participacoes(vals);
    const precoInicial = soma(vals);
    return {
      negociacaoId: id, produtoId, quantidadeTotal: soma(itens.map((i) => i.quantidade)), precoInicial, incrementoMinimo: incremento(precoInicial, 1), incrementoMinimoPercentual: 1,
      itens: itens.map((i, k) => ({ ...i, participacao: parts[k] })), iniciaEm, encerraEm: iso(Date.parse(iniciaEm) + horas * 3600000), criadoEm: iniciaEm, disponivelEm: 0, reservaEm: 0, ...extra,
    };
  }
  // Leilão da massa: reservas já resolvidas, com os lances e o estado final dados.
  function semear(ev, lances = [], final) {
    const n = criarLeilao(ev);
    n.ofertas.forEach((o) => { o.situacao = o.reservaResultado; });
    liberar(n);
    lances.forEach(([empresa, valor, quando]) => lancar(n, empresa, valor, quando));
    Object.assign(n, final);
  }
  const dir = (id, produtoId, compradorId, f, quantidade, criadoEm, extra = {}) => criarDireta({
    negociacaoId: id, produtoId, compradorId, fornecimentoId: IDS.fornecimento(f), fornecedorId: OF[f][0], quantidade, precoUnitario: OF[f][1], criadoEm, disponivelEm: 0, reservaEm: 0, ...extra,
  });
  const N = IDS.negociacao;
  semear(evLeilao(N(1), P.MILHO, [item(1, 8)], '2026-11-19T12:00:00.000Z', 24), [[E.MERC, 1030, '2026-11-19T14:00:00.000Z'], [COMPRADOR, 1045, '2026-11-19T18:30:00.000Z']], { status: 'ENCERRADO', compradorId: COMPRADOR, encerradoEm: '2026-11-20T12:00:00.000Z' });
  Object.assign(dir(N(3), P.MILHO, COMPRADOR, 1, 8, '2026-11-15T11:00:00.000Z'), { reservaSituacao: 'CONFIRMADA' });
  propor(negociacoes.at(-1), 'BUYER', 125, Date.parse('2026-11-15T15:00:00.000Z'));
  Object.assign(negociacoes.at(-1), { status: 'ENCERRADO', encerradoEm: '2026-11-16T09:00:00.000Z' });
  semear(evLeilao(N(8), P.MILHO, [item(1, 10, 125)], '2026-11-18T12:00:00.000Z', 24), [], { status: 'DESERTO', encerradoEm: '2026-11-19T12:00:00.000Z' });
  semear(evLeilao(N(9), P.SOJA, [item(2, 20), item(9, 25)], '2026-11-20T13:00:00.000Z', 24), [[E.MERC, 6720, '2026-11-20T13:20:00.000Z'], [COMPRADOR, 6800, '2026-11-20T14:10:00.000Z']]);
  // Direta entre outras empresas: invisível ao comprador e ao fornecedor demo (RN-16).
  Object.assign(dir(N(10), P.MILHO, E.MERC, 5, 40, '2026-11-19T10:00:00.000Z'), { reservaSituacao: 'CONFIRMADA', status: 'ENCERRADO', encerradoEm: '2026-11-19T12:00:00.000Z' });
  dir(N(11), P.LEITE, COMPRADOR, 10, 200, '2026-11-20T14:20:00.000Z', { compraImediata: true, reservaEm: REF + 20000 });
  Object.assign(dir(N(12), P.MILHO, COMPRADOR, 4, 15, '2026-11-20T10:00:00.000Z'), { reservaSituacao: 'CONFIRMADA' });
  Object.assign(dir(N(13), P.MILHO, COMPRADOR, 1, 12, '2026-11-19T16:00:00.000Z'), { reservaSituacao: 'CONFIRMADA' });
  propor(negociacoes.at(-1), 'BUYER', 125, Date.parse('2026-11-20T09:00:00.000Z'));
  semear(evLeilao(N(14), P.MILHO, [item(4, 30), item(6, 20, undefined, 'RECUSADA')], '2026-11-20T12:00:00.000Z', 24));
  criarLeilao(evLeilao(N(15), P.SORGO, [item(13, 20), item(15, 30)], '2026-11-20T14:55:00.000Z', 24, { reservaEm: REF + 30000, encerraEm: '2026-11-21T15:00:00.000Z' }));
  seq = 100;

  // Recalcula antes de cada requisição (RN-04, RN-05, RN-10, RN-14, RN-24); estados finais não mudam mais (RN-21).
  function aplicarPrazos() {
    const t = now();
    for (const n of negociacoes.filter((x) => !FINAIS.includes(x.status))) {
      if (n.modo === 'LEILAO_DIRETO') {
        for (const o of n.ofertas) if (o.situacao === 'PENDENTE' && t >= o.reservaEm) o.situacao = o.reservaResultado;
        liberar(n);
        if (!FINAIS.includes(n.status) && t >= Date.parse(n.dataFim)) {
          if (n.status === 'ABERTO' && n.totalLances) encerrar(n, 'ENCERRADO', { compradorId: n.lances.at(-1).compradorId });
          else encerrar(n, 'DESERTO');
        }
        continue;
      }
      if (n.reservaSituacao === 'PENDENTE' && t >= n.reservaEm) {
        n.reservaSituacao = n.reservaResultado;
        if (n.reservaSituacao === 'RECUSADA') encerrar(n, 'RECUSADO');
        else if (n.compraImediata) encerrar(n, 'ENCERRADO');
      }
      if (n.status === 'ABERTO' && t >= Date.parse(n.expiraEm)) encerrar(n, 'EXPIRADO');
    }
  }

  const TOKENS = {
    'demo-comprador': { sub: 'u-comprador', tenant: COMPRADOR, scope: 'BUYER' },
    'demo-fornecedor': { sub: 'u-fornecedor', tenant: FORNECEDOR, scope: 'SUPPLIER' },
    'demo-sem-contexto': { sub: 'u-comprador', tenant: null, scope: null },
  };
  const idem = new Map();
  const ofertaOut = ({ negociacaoId, fornecimentoId, fornecedorId, quantidade, precoUnitario, valorItem, participacao, situacao }) => ({ negociacaoId, fornecimentoId, fornecedorId, quantidade, precoUnitario, valorItem, participacao, situacao });

  function request(method, url, { headers = {}, body } = {}) {
    aplicarPrazos();
    const u = new URL(url, 'http://mock');
    const instance = u.pathname;
    const erro = (codigo) => {
      const [status, title, detail] = ERROS[codigo];
      return { status, body: { type: 'about:blank', title, status, codigo, detail, instance, correlationId: globalThis.crypto.randomUUID(), timestamp: iso(now()) } };
    };
    const tok = (headers.Authorization || '').replace(/^Bearer\s+/i, '');
    const ctx = TOKENS[tok] || (/^demo-/.test(tok) ? { sub: tok, tenant: 'x', scope: 'OUTRO' } : null);
    if (!ctx) return erro('TOKEN_INVALIDO');
    if (falha(method)) return erro('DEPENDENCIA_INDISPONIVEL');
    if (!ctx.tenant || !ctx.scope) return erro('CONTEXTO_NAO_SELECIONADO');
    if (ctx.scope !== 'BUYER' && ctx.scope !== 'SUPPLIER') return erro('ACESSO_NEGADO');

    const R = '/api/v1/negociacoes';
    const rotas = [
      ['API-04', 'GET', /^$/, 'ambos', ['modo', 'status', 'page', 'size']],
      ['API-05', 'GET', /^\/([^/]+)$/, 'ambos', []],
      ['API-06', 'GET', /^\/([^/]+)\/lances$/, 'ambos', ['page', 'size']],
      ['API-07', 'POST', /^\/([^/]+)\/lances$/, 'BUYER', []],
      ['API-08', 'GET', /^\/([^/]+)\/propostas$/, 'ambos', ['page', 'size']],
      ['API-09', 'POST', /^\/([^/]+)\/propostas$/, 'ambos', []],
      ['API-10', 'POST', /^\/([^/]+)\/aceitar$/, 'ambos', []],
      ['API-11', 'POST', /^\/([^/]+)\/recusar$/, 'ambos', []],
    ];
    if (!instance.startsWith(R)) return { status: 404, body: null };
    const achadas = rotas.map((r) => [r, instance.slice(R.length).match(r[2])]).filter(([, m]) => m);
    if (!achadas.length) return { status: 404, body: null };
    const achada = achadas.find(([r]) => r[1] === method);
    if (!achada) return { status: 405, body: null };
    const [[api, , , escopo, aceitos], m] = achada;
    const ids = m.slice(1);
    if (escopo !== 'ambos' && ctx.scope !== escopo) return erro('ACESSO_NEGADO');

    // Query: só parâmetros conhecidos, sem repetição e sem valor vazio.
    const q = {};
    for (const k of new Set(u.searchParams.keys())) {
      const vals = u.searchParams.getAll(k);
      if (!aceitos.includes(k) || vals.length > 1 || vals[0] === '') return erro('VALIDACAO_INVALIDA');
      q[k] = vals[0];
    }
    const page = q.page === undefined ? 1 : /^\d+$/.test(q.page) ? Number(q.page) : 0;
    const size = q.size === undefined ? 10 : /^\d+$/.test(q.size) ? Number(q.size) : 0;
    if (page < 1 || size < 1 || size > 100) return erro('VALIDACAO_INVALIDA');
    if (ids.some((id) => !UUID.test(id)) || (q.modo !== undefined && !MODOS.includes(q.modo)) || (q.status !== undefined && !STATUS.includes(q.status))) return erro('VALIDACAO_INVALIDA');
    const pagina = (lista) => ({ items: vazio() ? [] : lista.slice((page - 1) * size, page * size), page, size, total: vazio() ? 0 : lista.length });

    // Corpo dos POST: validado antes de qualquer consulta. Aceitar e recusar aceitam corpo ausente ou {}.
    let corpo = null;
    const chave = headers['Idempotency-Key'] || '';
    if (method === 'POST') {
      if (chave && !CHAVE.test(chave)) return erro('VALIDACAO_INVALIDA');
      if (api === 'API-10' || api === 'API-11') {
        try { corpo = body == null || String(body).trim() === '' ? {} : JSON.parse(body); } catch { return erro('VALIDACAO_INVALIDA'); }
        if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo) || Object.keys(corpo).length) return erro('VALIDACAO_INVALIDA');
      } else {
        try { corpo = JSON.parse(body); } catch { return erro('VALIDACAO_INVALIDA'); }
        if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return erro('VALIDACAO_INVALIDA');
        const campo = api === 'API-07' ? 'valor' : 'precoUnitario';
        if (Object.keys(corpo).some((k) => k !== campo && !(api === 'API-07' && k === 'demandaId')) || !dinheiroValido(corpo[campo])) return erro('VALIDACAO_INVALIDA');
        if (api === 'API-07' && corpo.demandaId != null && !(typeof corpo.demandaId === 'string' && DEMANDA.test(corpo.demandaId))) return erro('VALIDACAO_INVALIDA');
      }
    }

    const empresa = ctx.tenant;
    const ehFornecedor = (n) => n.ofertas.some((o) => o.fornecedorId === empresa);
    // RN-16: leilão visível a todos; direta só aos participantes; a abertura assíncrona ainda pode não ter chegado.
    const visivel = (n) => now() >= n.disponivelEm && (n.modo === 'LEILAO_DIRETO' || (ctx.scope === 'BUYER' ? n.compradorId === empresa : n.fornecedorId === empresa));
    // RN-09: o comprador aparece à própria empresa e aos fornecedores do leilão.
    const mascara = (n, id) => (id === null || id === empresa || ehFornecedor(n) ? id : 'OCULTO');
    const lanceOut = (n, l, mascarar = true) => ({ ...l, compradorId: mascarar ? mascara(n, l.compradorId) : l.compradorId });
    // RN-17
    const acoes = (n) => {
      if (n.modo === 'LEILAO_DIRETO') return ctx.scope === 'BUYER' && aceitaLances(n) && !ehFornecedor(n) ? ['DAR_LANCE'] : [];
      if (n.compraImediata || !aceitaAcoes(n)) return [];
      const minha = n.vez === ctx.scope;
      return [...(minha ? ['PROPOR'] : []), ...(minha && n.reservaSituacao === 'CONFIRMADA' ? ['ACEITAR'] : []), 'RECUSAR'];
    };
    const detalhe = (n) => {
      const base = { negociacaoId: n.negociacaoId, modo: n.modo, status: n.status, produtoId: n.produtoId };
      const fim = { criadoEm: n.criadoEm, encerradoEm: n.encerradoEm, agora: iso(now()), acoesPermitidas: acoes(n) };
      if (n.modo === 'VENDA_DIRETA') {
        const { fornecimentoId, fornecedorId, compradorId, quantidade, precoOferta, precoAtual, vez, compraImediata, expiraEm, reservaSituacao, totalPropostas } = n;
        return { ...base, fornecimentoId, fornecedorId, compradorId, quantidade, precoOferta, precoAtual, vez, compraImediata, expiraEm, reservaSituacao, totalPropostas, ...fim };
      }
      const melhor = n.lances.find((l) => l.lanceId === n.melhorLanceId);
      return {
        ...base, dataInicio: n.dataInicio, dataFim: n.dataFim, quantidadeTotal: n.quantidadeTotal, precoInicial: n.precoInicial, incrementoMinimo: n.incrementoMinimo,
        melhorLance: melhor ? lanceOut(n, melhor) : null, totalLances: n.totalLances, compradorId: mascara(n, n.compradorId), ofertas: n.ofertas.map(ofertaOut), ...fim,
      };
    };
    const resumo = (n) => ({
      negociacaoId: n.negociacaoId, modo: n.modo, status: n.status, produtoId: n.produtoId, dataInicio: n.dataInicio ?? null, dataFim: n.dataFim ?? null, expiraEm: n.expiraEm ?? null, criadoEm: n.criadoEm,
    });

    if (api === 'API-04') {
      const lista = negociacoes.filter((n) => visivel(n) && (!q.modo || n.modo === q.modo) && (!q.status || n.status === q.status))
        .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm) || b.negociacaoId.localeCompare(a.negociacaoId)).map(resumo);
      return { status: 200, body: pagina(lista) };
    }
    const n = negociacoes.find((x) => x.negociacaoId === ids[0].toLowerCase());
    if (!n || !visivel(n)) return erro('NEGOCIACAO_NAO_ENCONTRADA');
    if ((api === 'API-06' || api === 'API-07') !== (n.modo === 'LEILAO_DIRETO') && api !== 'API-05') return erro('MODO_INCOMPATIVEL');
    if (api === 'API-05') return { status: 200, body: detalhe(n) };
    if (api === 'API-06') return { status: 200, body: pagina(n.lances.map((l) => lanceOut(n, l))) };
    if (api === 'API-08') return { status: 200, body: pagina(n.propostas.map(copia)) };

    // RN-18: mesma chave e mesmo corpo devolvem a mesma resposta; corpo diferente é conflito. Só 2xx é memorizado.
    const escopoIdem = [ctx.sub, ctx.tenant, ctx.scope, method, instance.toLowerCase(), chave].join('|');
    const hash = JSON.stringify(corpo, Object.keys(corpo).sort());
    if (chave && idem.has(escopoIdem)) {
      const salvo = idem.get(escopoIdem);
      return salvo.hash === hash ? copia(salvo.resposta) : erro('IDEMPOTENCIA_CONFLITO');
    }
    const guardar = (resposta) => {
      if (chave) idem.set(escopoIdem, { hash, resposta: copia(resposta) });
      return resposta;
    };

    if (api === 'API-07') {
      if (ehFornecedor(n)) return erro('CONFLITO_DE_INTERESSE'); // RN-08
      if (!aceitaLances(n)) return erro('LEILAO_NAO_ABERTO'); // RN-06
      const minimo = n.totalLances ? cents(n.lances.at(-1).valor) + cents(n.incrementoMinimo) : cents(n.precoInicial);
      if (cents(corpo.valor) < minimo) return erro('LANCE_INSUFICIENTE'); // RN-07
      return guardar({ status: 201, body: lanceOut(n, lancar(n, empresa, corpo.valor, iso(now())), false) });
    }
    // API-09 a API-11: direta.
    if (!aceitaAcoes(n)) return erro('NEGOCIACAO_ENCERRADA');
    if (n.compraImediata) return erro('COMPRA_IMEDIATA');
    if (api === 'API-11') return guardar({ status: 200, body: detalhe(encerrar(n, 'RECUSADO')) });
    if (n.vez !== ctx.scope) return erro('FORA_DA_VEZ');
    if (api === 'API-09') {
      if (cents(corpo.precoUnitario) > cents(n.precoOferta)) return erro('PROPOSTA_ACIMA_DA_OFERTA'); // RN-23
      return guardar({ status: 201, body: propor(n, ctx.scope, corpo.precoUnitario, now()) });
    }
    if (n.reservaSituacao !== 'CONFIRMADA') return erro('RESERVA_PENDENTE'); // RN-13
    return guardar({ status: 200, body: detalhe(encerrar(n, 'ENCERRADO')) });
  }

  return { request, abrirLeilao, abrirDireta };
}
