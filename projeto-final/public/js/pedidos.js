// Pedidos (issue #1, ESP-PED-001 v2.2 §7.2 e §10): mock em memória do pedidos-service e regras puras
// compartilhadas pelo mock e pelo formulário de destino.
// shortcut: mock na aba no lugar do gateway real; para integrar, trocar request() por fetch(BASE + url, {method, headers, body})
// mantendo o mesmo retorno { status, body } quando houver gateway, CORS e token do Identity-Service.
import { spDay, UFS_IBGE as UFS } from './logic.js';

export const STATUS = ['CRIADO', 'VENDA_CONCLUIDA', 'AGUARDANDO_FRETE', 'FRETE_SELECIONADO', 'ENTREGUE', 'CANCELADO'];
export { UFS };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CHAVE = /^[A-Za-z0-9._-]{1,128}$/;

// §10: title e detail byte a byte.
const ERROS = {
  TOKEN_INVALIDO: [401, 'Não autenticado', 'Token de acesso ausente ou inválido.'],
  CONTEXTO_NAO_SELECIONADO: [403, 'Acesso negado', 'Selecione um contexto de empresa válido.'],
  ACESSO_NEGADO: [403, 'Acesso negado', 'Você não tem permissão para esta operação.'],
  PEDIDO_NAO_ENCONTRADO: [404, 'Não encontrado', 'Pedido não encontrado.'],
  TRANSICAO_INVALIDA: [409, 'Conflito', 'O estado atual do pedido não permite essa transição.'],
  IDEMPOTENCIA_CONFLITO: [409, 'Conflito', 'A chave de idempotência já foi usada com outro corpo.'],
  VALIDACAO_INVALIDA: [422, 'Entrada inválida', 'Os dados da requisição são inválidos.'],
  ERRO_INTERNO: [500, 'Erro interno', 'Não foi possível processar a requisição.'],
  DEPENDENCIA_INDISPONIVEL: [503, 'Serviço indisponível', 'Uma dependência necessária está indisponível.'],
};

// Texto para a pessoa usuária, por código do problem+json.
export const MENSAGENS = {
  TOKEN_INVALIDO: 'Sua sessão não é válida ou expirou. Entre novamente para continuar.',
  CONTEXTO_NAO_SELECIONADO: 'Escolha a empresa com que deseja trabalhar antes de continuar.',
  ACESSO_NEGADO: 'Seu perfil não tem permissão para esta operação.',
  PEDIDO_NAO_ENCONTRADO: 'Pedido não encontrado. Ele pode ser de outra empresa ou ainda não estar disponível para você.',
  TRANSICAO_INVALIDA: 'O pedido não aceita este destino: ele já foi informado com outros dados ou o pedido não está aguardando destino.',
  IDEMPOTENCIA_CONFLITO: 'Este envio já foi registrado com outros dados. Recarregue o pedido para ver o destino gravado.',
  VALIDACAO_INVALIDA: 'Os dados enviados são inválidos. Revise os campos e tente novamente.',
  ERRO_INTERNO: 'Não foi possível concluir a operação. Tente novamente em instantes.',
  DEPENDENCIA_INDISPONIVEL: 'O serviço de pedidos está indisponível no momento. Tente novamente em instantes.',
};

const dataValida = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s + 'T00:00:00Z').toISOString().startsWith(s);

// Destino (Local do §4 + RN-15). Devolve { campo: mensagem }; vazio = válido.
export function validarDestino(corpo, hoje) {
  const e = {};
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return { corpo: 'Corpo inválido.' };
  if (Object.keys(corpo).some((k) => !['cidade', 'uf', 'dataEntregaDesejada'].includes(k))) e.corpo = 'Campos fora do contrato.';
  const cidade = typeof corpo.cidade === 'string' ? corpo.cidade.trim() : '';
  if (!cidade) e.cidade = 'Informe a cidade de entrega.';
  else if (cidade.length > 255) e.cidade = 'A cidade deve ter até 255 caracteres.';
  if (!UFS.includes(corpo.uf)) e.uf = 'Selecione a UF.';
  const d = corpo.dataEntregaDesejada;
  if (d != null && !dataValida(d)) e.dataEntregaDesejada = 'Informe uma data válida (dd/mm/aaaa).';
  else if (d != null && hoje && d < hoje) e.dataEntregaDesejada = 'A data desejada não pode estar no passado.';
  return e;
}

// ---------- Massa de demonstração (forma do detalhe da API-05) ----------
export const COMPRADOR = 'b2000000-0000-4000-8000-000000000002';
export const FORNECEDOR = 'a1000000-0000-4000-8000-000000000001';
const OUTRO_COMPRADOR = 'b3000000-0000-4000-8000-000000000003';
const uuid = (pre, n) => `${pre}000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
export const AGORA_REF = '2026-11-20T15:00:00.000Z'; // "hoje" do mock = 2026-11-20 em Brasília

const MILHO = { produtoId: uuid(35, 1), produtoNome: 'Milho em grão', unidade: 'TON', tipoTransporte: 'GRANEL', origem: { cidade: 'Rio Verde', uf: 'GO' }, fornecimentoId: uuid(34, 1) };
const SOJA = { produtoId: uuid(35, 2), produtoNome: 'Soja em grão', unidade: 'TON', tipoTransporte: 'GRANEL', origem: { cidade: 'Sorriso', uf: 'MT' }, fornecimentoId: uuid(34, 2) };
const LEITE = { produtoId: uuid(35, 3), produtoNome: 'Leite UHT integral', unidade: 'CX', tipoTransporte: 'REFRIGERADO', origem: { cidade: 'Uberlândia', uf: 'MG' }, fornecimentoId: uuid(34, 3) };

// passos: [status, reservaSituacao, origem, ocorridoEm, motivo?] → versões 1..n do histórico.
function montar(n, { produto, quantidade, valorUnitario, pesoKg, compradorId = COMPRADOR, fornecedorId = FORNECEDOR, negociacao = n, tipoNegociacao = 'LEILAO', extra = {} }, passos) {
  const historico = passos.map(([status, reservaSituacao, origem, ocorridoEm, motivo = null], i) => ({
    versao: i + 1, statusAnterior: i ? passos[i - 1][0] : null, status, reservaSituacao, origem, motivo, ocorridoEm,
  }));
  const ultimo = historico[historico.length - 1];
  const venda = historico.find((h) => h.status === 'VENDA_CONCLUIDA');
  const pedido = {
    pedidoId: uuid(32, n), negociacaoId: uuid(31, negociacao), tipoNegociacao, compradorId, fornecedorId,
    ...produto, quantidade, valorUnitario, valorTotal: Math.round(quantidade * valorUnitario * 100) / 100, pesoKg,
    destino: null, dataEntregaDesejada: null, status: ultimo.status, reservaSituacao: ultimo.reservaSituacao,
    motivoCancelamento: ultimo.status === 'CANCELADO' ? ultimo.motivo : null, frete: null, ocorrenciaFrete: null,
    versao: ultimo.versao, criadoEm: historico[0].ocorridoEm, atualizadoEm: ultimo.ocorridoEm,
    vendidoEm: venda ? venda.ocorridoEm : null, entregueEm: null, ...extra,
  };
  return { pedido, historico };
}

const vendido = (dia) => [
  ['CRIADO', 'PENDENTE', 'pedido_temporario_solicitado', `2026-11-${dia}T12:00:00.000Z`],
  ['CRIADO', 'CONFIRMADA', 'estoque_atualizado', `2026-11-${dia}T12:00:05.000Z`],
  ['VENDA_CONCLUIDA', 'CONFIRMADA', 'negociacao_fechada', `2026-11-${dia}T15:00:00.000Z`],
];
const anapolis = { destino: { cidade: 'Anápolis', uf: 'GO' }, dataEntregaDesejada: '2026-11-27' };
const frete = { solicitacaoFreteId: 'sol-go-21', entregaId: 'ent-go-21', cotacaoId: 'cot-go-21', transportadoraId: 'c1000000-0000-4000-8000-000000000001', tentativa: 1, preco: 480.0, prazoDias: 3, dataEntregaPrevista: '2026-11-24' };

export function massaPedidos() {
  return [
    montar(1, { produto: MILHO, quantidade: 5, valorUnitario: 130, pesoKg: 5000 }, vendido('20')),
    montar(2, { produto: SOJA, quantidade: 12, valorUnitario: 152, pesoKg: 12000, extra: { ...anapolis, ocorrenciaFrete: { motivo: 'SEM_COTACAO', ocorridoEm: '2026-11-19T02:00:00.000Z' } } },
      [...vendido('17'), ['AGUARDANDO_FRETE', 'CONFIRMADA', 'http_destino', '2026-11-17T18:00:00.000Z']]),
    montar(3, { produto: MILHO, quantidade: 8, valorUnitario: 128.5, pesoKg: 8000, tipoNegociacao: 'VENDA_DIRETA', extra: { ...anapolis, dataEntregaDesejada: null, frete } },
      [...vendido('15'), ['AGUARDANDO_FRETE', 'CONFIRMADA', 'http_destino', '2026-11-15T17:00:00.000Z'], ['FRETE_SELECIONADO', 'CONFIRMADA', 'frete_selecionado', '2026-11-16T10:00:00.000Z']]),
    montar(4, { produto: LEITE, quantidade: 300, valorUnitario: 42.9, pesoKg: 3600, extra: { destino: { cidade: 'Goiânia', uf: 'GO' }, dataEntregaDesejada: '2026-11-12', frete: { ...frete, solicitacaoFreteId: 'sol-go-09', entregaId: 'ent-go-09', cotacaoId: 'cot-go-09', preco: 690.0, prazoDias: 2, dataEntregaPrevista: '2026-11-12' }, entregueEm: '2026-11-12T16:30:00.000Z' } },
      [...vendido('09'), ['AGUARDANDO_FRETE', 'CONFIRMADA', 'http_destino', '2026-11-09T17:00:00.000Z'], ['FRETE_SELECIONADO', 'CONFIRMADA', 'frete_selecionado', '2026-11-10T09:00:00.000Z'], ['ENTREGUE', 'CONFIRMADA', 'entrega_concluida', '2026-11-12T16:30:00.000Z']]),
    // Temporários e cancelado: sem comprador, só o fornecedor vê (RN-16, RN-17).
    montar(5, { produto: SOJA, quantidade: 20, valorUnitario: 150, pesoKg: 20000, compradorId: null, negociacao: 9 },
      [['CRIADO', 'PENDENTE', 'pedido_temporario_solicitado', '2026-11-20T13:00:00.000Z']]),
    montar(6, { produto: MILHO, quantidade: 10, valorUnitario: 125, pesoKg: 10000, compradorId: null, negociacao: 8 },
      [['CRIADO', 'PENDENTE', 'pedido_temporario_solicitado', '2026-11-18T12:00:00.000Z'], ['CRIADO', 'CONFIRMADA', 'estoque_atualizado', '2026-11-18T12:00:05.000Z'], ['CANCELADO', 'ENCERRADA', 'negociacao_fechada', '2026-11-19T12:00:00.000Z', 'NEGOCIACAO_SEM_VENDA']]),
    // Vendido a outra empresa: o fornecedor vê, o comprador demo não.
    montar(7, { produto: MILHO, quantidade: 3, valorUnitario: 131, pesoKg: 3000, compradorId: OUTRO_COMPRADOR, negociacao: 1 }, vendido('20')),
    // A empresa do comprador demo também vende: só o administrador dela (TENANT_ADMIN) e o suporte veem.
    montar(8, { produto: LEITE, quantidade: 120, valorUnitario: 41.5, pesoKg: 1440, compradorId: OUTRO_COMPRADOR, fornecedorId: COMPRADOR, negociacao: 10 }, vendido('19')),
  ];
}

// Tokens demo (o perfil demo NÃO é autenticação; só escolhe o contexto que o mock simula).
const TOKENS = {
  'demo-comprador': { sub: 'u-comprador', tenant: COMPRADOR, scope: 'BUYER' },
  'demo-fornecedor': { sub: 'u-fornecedor', tenant: FORNECEDOR, scope: 'SUPPLIER' },
  'demo-transportadora': { sub: 'u-transportadora', tenant: 'c1000000-0000-4000-8000-000000000001', scope: 'CARRIER' },
  'demo-sem-contexto': { sub: 'u-comprador', tenant: null, scope: null },
  'demo-admin': { sub: 'u-admin', tenant: COMPRADOR, scope: 'TENANT_ADMIN' }, // vê os dois lados da empresa
  'demo-suporte': { sub: 'u-suporte', platform: true }, // PLATFORM_ADMIN: vê tudo, só leitura
};

const iso = (ms) => new Date(ms).toISOString();
const canonico = (o) => JSON.stringify(o, Object.keys(o).sort());
const copia = (o) => JSON.parse(JSON.stringify(o));

// now(): ms do relógio do cenário; falha(metodo): simula RepositorioIndisponivel; vazio(): lista sem itens.
export function createPedidosApi({ now = () => Date.parse(AGORA_REF), falha = () => false, vazio = () => false } = {}) {
  const pedidos = new Map();
  const historicos = new Map();
  for (const { pedido, historico } of massaPedidos()) { pedidos.set(pedido.pedidoId, pedido); historicos.set(pedido.pedidoId, historico); }
  const idem = new Map();

  function request(method, url, { headers = {}, body } = {}) {
    const u = new URL(url, 'http://mock');
    const instance = u.pathname;
    const cid = /^[A-Za-z0-9._-]{1,128}$/.test(headers['X-Correlation-Id'] || '') ? headers['X-Correlation-Id'] : globalThis.crypto.randomUUID();
    const erro = (codigo) => {
      const [status, title, detail] = ERROS[codigo];
      return { status, body: { type: 'about:blank', title, status, codigo, detail, instance, correlationId: cid, timestamp: iso(now()) } };
    };
    const ok = (b) => ({ status: 200, body: b });

    // §7.1, na ordem: token → contexto → escopo.
    const ctx = TOKENS[(headers.Authorization || '').replace(/^Bearer\s+/i, '')];
    if (!ctx) return erro('TOKEN_INVALIDO');
    if (falha(method)) return erro('DEPENDENCIA_INDISPONIVEL');
    if (!ctx.platform && (!ctx.tenant || !ctx.scope)) return erro('CONTEXTO_NAO_SELECIONADO');
    if (ctx.scope === 'CARRIER') return erro('ACESSO_NEGADO');

    const m = instance.match(/^\/api\/v1\/pedidos(?:\/([^/]+)(\/historico|\/destino)?)?$/);
    if (!m) return { status: 404, body: null };
    const [, idUrl, sub] = m;
    const rota = !idUrl ? 'lista' : !sub ? 'detalhe' : sub.slice(1);
    const esperado = { lista: 'GET', detalhe: 'GET', historico: 'GET', destino: 'PUT' }[rota];
    if (method !== esperado) return { status: 405, body: null };
    if (rota === 'destino' && ctx.scope !== 'BUYER') return erro('ACESSO_NEGADO');

    // Validação de URL e query (§7.2).
    if (idUrl && !UUID.test(idUrl)) return erro('VALIDACAO_INVALIDA');
    const aceitos = { lista: ['status', 'negociacaoId', 'page', 'size'], historico: ['page', 'size'], detalhe: [], destino: [] }[rota];
    const q = {};
    for (const k of new Set(u.searchParams.keys())) {
      const vals = u.searchParams.getAll(k);
      if (!aceitos.includes(k) || vals.length > 1) return erro('VALIDACAO_INVALIDA');
      q[k] = vals[0];
    }
    const page = q.page === undefined ? 1 : /^\d+$/.test(q.page) ? Number(q.page) : 0;
    const size = q.size === undefined ? 10 : /^\d+$/.test(q.size) ? Number(q.size) : 0;
    if (page < 1 || size < 1 || size > 100) return erro('VALIDACAO_INVALIDA');
    if (q.status !== undefined && !STATUS.includes(q.status)) return erro('VALIDACAO_INVALIDA');
    if (q.negociacaoId !== undefined && (q.negociacaoId.length < 1 || q.negociacaoId.length > 64)) return erro('VALIDACAO_INVALIDA');

    // RN-17: visibilidade antes da paginação.
    const visivel = (p) => ctx.platform
      || (ctx.scope !== 'SUPPLIER' && p.compradorId === ctx.tenant)
      || (ctx.scope !== 'BUYER' && p.fornecedorId === ctx.tenant);
    const pagina = (lista) => ({ items: lista.slice((page - 1) * size, page * size), page, size, total: lista.length });

    if (rota === 'lista') {
      const lista = vazio() ? [] : [...pedidos.values()]
        .filter((p) => visivel(p) && (!q.status || p.status === q.status) && (!q.negociacaoId || p.negociacaoId === q.negociacaoId))
        .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm) || b.pedidoId.localeCompare(a.pedidoId))
        .map(({ pedidoId, negociacaoId, fornecimentoId, compradorId, fornecedorId, produtoNome, status, valorTotal, criadoEm }) => ({ pedidoId, negociacaoId, fornecimentoId, compradorId, fornecedorId, produtoNome, status, valorTotal, criadoEm }));
      return ok(pagina(lista));
    }

    // Corpo da API-07 validado antes do 404 (ordem do §7.2); a data no passado fica para o fim (RN-15).
    let corpo;
    const chave = headers['Idempotency-Key'] || '';
    if (rota === 'destino') {
      if (chave && !CHAVE.test(chave)) return erro('VALIDACAO_INVALIDA');
      try { corpo = JSON.parse(body); } catch { return erro('VALIDACAO_INVALIDA'); }
      if (Object.keys(validarDestino(corpo, null)).length) return erro('VALIDACAO_INVALIDA');
    }

    const p = pedidos.get(idUrl.toLowerCase());
    if (!p || !visivel(p)) return erro('PEDIDO_NAO_ENCONTRADO');
    if (rota === 'detalhe') return ok(copia(p));
    if (rota === 'historico') return ok(pagina(copia(historicos.get(p.pedidoId))));

    const escopo = [ctx.sub, ctx.tenant, ctx.scope, 'PUT', instance.toLowerCase(), chave].join('|');
    const hash = canonico(corpo);
    if (chave && idem.has(escopo)) {
      const salvo = idem.get(escopo);
      return salvo.hash === hash ? copia(salvo.resposta) : erro('IDEMPOTENCIA_CONFLITO');
    }
    const destino = { cidade: corpo.cidade.trim(), uf: corpo.uf };
    const data = corpo.dataEntregaDesejada ?? null;
    let resposta;
    if (['AGUARDANDO_FRETE', 'FRETE_SELECIONADO', 'ENTREGUE'].includes(p.status)) {
      // RN-14: repetição idêntica → 200 sem versão nova; diferente → 409.
      const igual = p.destino && p.destino.cidade === destino.cidade && p.destino.uf === destino.uf && p.dataEntregaDesejada === data;
      if (!igual) return erro('TRANSICAO_INVALIDA');
      resposta = ok(copia(p));
    } else if (p.status !== 'VENDA_CONCLUIDA') {
      return erro('TRANSICAO_INVALIDA');
    } else {
      if (data && data < spDay(now())) return erro('VALIDACAO_INVALIDA');
      const quando = iso(now());
      Object.assign(p, { destino, dataEntregaDesejada: data, status: 'AGUARDANDO_FRETE', versao: p.versao + 1, atualizadoEm: quando });
      historicos.get(p.pedidoId).push({ versao: p.versao, statusAnterior: 'VENDA_CONCLUIDA', status: 'AGUARDANDO_FRETE', reservaSituacao: p.reservaSituacao, origem: 'http_destino', motivo: null, ocorridoEm: quando });
      resposta = ok(copia(p));
    }
    if (chave) idem.set(escopo, { hash, resposta: copia(resposta) });
    return resposta;
  }

  return { request };
}
