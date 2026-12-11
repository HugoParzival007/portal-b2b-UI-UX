// Mercado (issue #5, ESP-MRC-001 v0.13 §7.2, API-04 a API-13): mock em memória do mercado-service,
// no mesmo formato do pedidos.js. Devolve { status, body } com erros problem+json (RFC 7807).
// shortcut: mock na aba no lugar do gateway; para integrar, trocar request() por fetch('/api/v1/mercado' + url, {method, headers, body})
// mantendo o mesmo retorno { status, body } quando houver gateway e token do Identity-Service.
import { COMPRADOR, FORNECEDOR, AGORA_REF } from './pedidos.js';

const uuid = (pre, n) => `${pre}000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CHAVE = /^[A-Za-z0-9._-]{1,128}$/;
export const QTD_MAX = 9999999999.99;
export const JANELA_ADESAO_MIN = 60; // janela de adesão padrão a partir do primeiro aceite
export const DURACAO_PADRAO_H = 24; // duração padrão do leilão
const PCT_MIN_EXCESSO = 0; // percentual mínimo de demanda acima da oferta para o gatilho (RN-21 c)

export const MODOS = { VENDA_DIRETA: 'Direta', LEILAO_DIRETO: 'Leilão' };
export const SITUACOES_NEG = { ABERTA: 'Aberta', CONCLUIDA: 'Concluída', SEM_ACORDO: 'Sem acordo' };
export const SITUACOES_BALANCO = {
  SEM_DEMANDA: 'Sem demanda', SEM_OFERTA: 'Sem oferta', OFERTA_SUFICIENTE: 'Oferta suficiente', DEMANDA_EXCEDENTE: 'Demanda acima da oferta',
};

// ---------- Nomes fictícios fixos por ID (no real: Produtos e Identity; o Mercado só devolve IDs) ----------
const P = { MILHO: uuid(35, 1), SOJA: uuid(35, 2), LEITE: uuid(35, 3), FARELO: uuid(35, 4), SORGO: uuid(35, 5) };
export const PRODUTOS = [
  { produtoId: P.MILHO, nome: 'Milho em grão', unidade: 'TON' },
  { produtoId: P.SOJA, nome: 'Soja em grão', unidade: 'TON' },
  { produtoId: P.LEITE, nome: 'Leite UHT integral', unidade: 'CX' },
  { produtoId: P.FARELO, nome: 'Farelo de soja', unidade: 'TON' },
  { produtoId: P.SORGO, nome: 'Sorgo em grão', unidade: 'TON' },
];
const E = {
  DEMO: FORNECEDOR, CER: uuid('a1', 2), LAT: uuid('a1', 3), COOP: uuid('a1', 4), GRA: uuid('a1', 5), ARM: uuid('a1', 6),
  COMPRADOR, MERC: 'b3000000-0000-4000-8000-000000000003', RAC: uuid('b4', 4),
};
const EMPRESAS = {
  [E.DEMO]: 'Agro Cerrado Ltda.', [E.CER]: 'Cerealista Rio Verde', [E.LAT]: 'Laticínios Serra Azul', [E.COOP]: 'Cooperativa Vale do Araguaia',
  [E.GRA]: 'Granja Boa Safra', [E.ARM]: 'Armazéns Paranaíba', [E.COMPRADOR]: 'Alimentos Planalto S.A.', [E.MERC]: 'Mercantil Centro-Oeste', [E.RAC]: 'Rações Bom Pasto',
};
export const nomeEmpresa = (id) => EMPRESAS[id] || `Empresa …${String(id).slice(-8)}`;
export const produtoPorId = (id) => PRODUTOS.find((p) => p.produtoId === id) || null;

// ---------- Erros (§7.2 / RFC 7807) ----------
// shortcut: a issue não fixa o status HTTP dos erros de negócio; usei 409. Conferir na ESP-MRC-001 §7.2 antes de integrar.
const ERROS = {
  TOKEN_INVALIDO: [401, 'Não autenticado', 'Token de acesso ausente ou inválido.'],
  CONTEXTO_NAO_SELECIONADO: [403, 'Acesso negado', 'Selecione um contexto de empresa válido.'],
  ACESSO_NEGADO: [403, 'Acesso negado', 'Você não tem permissão para esta operação.'],
  VALIDACAO_INVALIDA: [422, 'Entrada inválida', 'Os dados da requisição são inválidos.'],
  PRODUTO_NAO_ENCONTRADO: [404, 'Não encontrado', 'Produto não encontrado.'],
  DEMANDA_NAO_ENCONTRADA: [404, 'Não encontrado', 'Demanda não encontrada.'],
  FORNECIMENTO_NAO_ENCONTRADO: [404, 'Não encontrado', 'Fornecimento não encontrado.'],
  NEGOCIACAO_NAO_ENCONTRADA: [404, 'Não encontrado', 'Negociação não encontrada.'],
  SUGESTAO_NAO_ENCONTRADA: [404, 'Não encontrado', 'Sugestão de leilão não encontrada.'],
  ACEITE_NAO_ENCONTRADO: [404, 'Não encontrado', 'Aceite não encontrado.'],
  IDEMPOTENCIA_CONFLITO: [409, 'Conflito', 'A chave de idempotência já foi usada com outro corpo.'],
  DEMANDA_ENCERRADA: [409, 'Conflito', 'A demanda está encerrada.'],
  OFERTA_INDISPONIVEL: [409, 'Conflito', 'A oferta não tem quantidade disponível.'],
  PRECO_ACIMA_DO_MAXIMO: [409, 'Conflito', 'O preço da oferta está acima do máximo da demanda.'],
  NEGOCIACAO_JA_ABERTA: [409, 'Conflito', 'Já existe negociação aberta para esta demanda e esta oferta.'],
  QUANTIDADE_ACIMA_DO_SALDO: [409, 'Conflito', 'A quantidade supera o saldo negociável da demanda.'],
  QUANTIDADE_INDISPONIVEL: [409, 'Conflito', 'A quantidade supera o disponível da oferta.'],
  CONFLITO_DE_INTERESSE: [409, 'Conflito', 'A oferta é da própria empresa compradora.'],
  PRODUTO_DIFERENTE: [409, 'Conflito', 'A oferta é de outro produto.'],
  SUGESTAO_ENCERRADA: [409, 'Conflito', 'A sugestão de leilão não está mais ativa.'],
  OFERTA_DE_OUTRA_EMPRESA: [409, 'Conflito', 'A oferta pertence a outra empresa.'],
  FORNECEDOR_EM_LEILAO: [409, 'Conflito', 'O fornecedor já participa de um leilão aberto deste produto.'],
  ACEITE_JA_REGISTRADO: [409, 'Conflito', 'A empresa já aceitou esta sugestão.'],
  ERRO_INTERNO: [500, 'Erro interno', 'Não foi possível processar a requisição.'],
  DEPENDENCIA_INDISPONIVEL: [503, 'Serviço indisponível', 'Uma dependência necessária está indisponível.'],
};

// Texto para a pessoa usuária, por código do problem+json.
export const MENSAGENS = {
  TOKEN_INVALIDO: 'Sua sessão não é válida ou expirou. Entre novamente para continuar.',
  CONTEXTO_NAO_SELECIONADO: 'Escolha a empresa com que deseja trabalhar antes de continuar.',
  ACESSO_NEGADO: 'Seu perfil ou empresa não pode fazer esta operação no Mercado.',
  VALIDACAO_INVALIDA: 'Os dados enviados são inválidos. Revise os campos e tente novamente.',
  PRODUTO_NAO_ENCONTRADO: 'Produto não encontrado.',
  DEMANDA_NAO_ENCONTRADA: 'Demanda não encontrada. Ela pode ser de outra empresa.',
  FORNECIMENTO_NAO_ENCONTRADO: 'Oferta não encontrada. Ela pode ter sido retirada.',
  NEGOCIACAO_NAO_ENCONTRADA: 'Negociação não encontrada ou não visível para a sua empresa.',
  SUGESTAO_NAO_ENCONTRADA: 'Sugestão de leilão não encontrada ou não visível para a sua empresa.',
  ACEITE_NAO_ENCONTRADO: 'Sua empresa não tem aceite nesta sugestão com esta oferta. Recarregue a lista.',
  IDEMPOTENCIA_CONFLITO: 'Este envio já foi registrado com outros dados. Recarregue a tela para ver o que foi gravado.',
  DEMANDA_ENCERRADA: 'A demanda está encerrada: não é possível abrir negociação com ela.',
  OFERTA_INDISPONIVEL: 'A oferta não tem mais quantidade disponível.',
  PRECO_ACIMA_DO_MAXIMO: 'O preço da oferta está acima do preço máximo da sua demanda.',
  NEGOCIACAO_JA_ABERTA: 'Já existe uma negociação aberta entre esta demanda e esta oferta.',
  QUANTIDADE_ACIMA_DO_SALDO: 'A quantidade passa do saldo negociável da demanda.',
  QUANTIDADE_INDISPONIVEL: 'A quantidade passa do disponível da oferta.',
  CONFLITO_DE_INTERESSE: 'A oferta é da sua própria empresa: não é possível negociar com ela.',
  PRODUTO_DIFERENTE: 'A oferta é de outro produto.',
  SUGESTAO_ENCERRADA: 'A sugestão não está mais ativa: o lote fechou ou ela foi encerrada. Recarregue a lista.',
  OFERTA_DE_OUTRA_EMPRESA: 'A oferta escolhida não é da sua empresa.',
  FORNECEDOR_EM_LEILAO: 'Sua empresa já participa de um leilão aberto deste produto.',
  ACEITE_JA_REGISTRADO: 'Sua empresa já está no lote desta sugestão. Use “Alterar quantidade”.',
  ERRO_INTERNO: 'Não foi possível concluir a operação. Tente novamente em instantes.',
  DEPENDENCIA_INDISPONIVEL: 'O serviço do Mercado está indisponível no momento. Tente novamente em instantes.',
};

// ---------- Regras puras (mock e formulários) ----------
// Quantidade: positiva, até 2 casas e até 9.999.999.999,99.
export function quantidadeValida(q) {
  return typeof q === 'number' && Number.isFinite(q) && q > 0 && q <= QTD_MAX && Math.abs(q * 100 - Math.round(q * 100)) < 1e-6;
}
// Texto pt-BR do campo ("12,5", "1.200") → { ok, valor } ou { ok: false, erro }.
export function lerQuantidade(texto) {
  const raw = String(texto ?? '').trim().replace(/\s/g, '');
  if (!raw) return { ok: false, erro: 'Informe a quantidade.' };
  let s = raw;
  if (s.includes(',')) {
    if (!/^(\d{1,3}(\.\d{3})+|\d+),\d+$/.test(s)) return { ok: false, erro: 'Use só números, com vírgula para os decimais (ex.: 12,5).' };
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  else if (!/^\d+$/.test(s)) return { ok: false, erro: 'Use só números, com vírgula para os decimais (ex.: 12,5).' };
  if ((s.split('.')[1] || '').length > 2) return { ok: false, erro: 'Use no máximo 2 casas decimais.' };
  const valor = Number(s);
  if (!(valor > 0)) return { ok: false, erro: 'A quantidade deve ser maior que zero.' };
  if (valor > QTD_MAX) return { ok: false, erro: 'A quantidade passa do máximo de 9.999.999.999,99.' };
  return { ok: true, valor };
}
// Valor com 2 casas, calculado em centavos para não acumular erro de ponto flutuante.
export const valorDe = (q, preco) => Math.round(Math.round(q * 100) * Math.round(preco * 100) / 100) / 100;
const participacao = (q, total) => Math.round((q / total) * 10000) / 10000;
const soma = (l) => Math.round(l.reduce((a, b) => a + Math.round(b * 100), 0)) / 100;

// RN-07: motivo de "não apta" de uma oferta para uma demanda (null = apta).
export function motivoNaoApta(oferta, demanda, tenant) {
  if (demanda.situacao && demanda.situacao !== 'ABERTA') return 'Demanda encerrada';
  if (oferta.fornecedorId === tenant) return 'Oferta da sua empresa';
  if (demanda.precoMaximo != null && oferta.precoUnitario > demanda.precoMaximo) return 'Preço acima do máximo';
  return null;
}

// ---------- Massa de demonstração (§7.2, nomes fixos por ID) ----------
const ofertasIniciais = () => [
  // [n, produto, empresa, preço, disponível, cidade, uf] → fornecimentoId uuid(34, n), mesmos IDs do pedidos.js para 1 a 3.
  [1, P.MILHO, E.DEMO, 128.5, 120, 'Rio Verde', 'GO'], [2, P.SOJA, E.DEMO, 150, 60, 'Sorriso', 'MT'], [3, P.LEITE, E.DEMO, 41.5, 300, 'Rio Verde', 'GO'],
  [4, P.MILHO, E.CER, 126.9, 80, 'Jataí', 'GO'], [5, P.MILHO, E.COOP, 124, 200, 'Barra do Garças', 'MT'], [6, P.MILHO, E.COMPRADOR, 127, 40, 'Goiânia', 'GO'],
  [7, P.MILHO, E.GRA, 135, 60, 'Uberlândia', 'MG'], [8, P.MILHO, E.ARM, 129.9, 35, 'Itumbiara', 'GO'], [9, P.SOJA, E.COOP, 148.5, 90, 'Canarana', 'MT'],
  [10, P.LEITE, E.LAT, 42.9, 500, 'Uberlândia', 'MG'], [11, P.FARELO, E.DEMO, 98, 150, 'Rio Verde', 'GO'], [12, P.FARELO, E.CER, 97.5, 100, 'Jataí', 'GO'],
  [13, P.SORGO, E.DEMO, 72, 100, 'Rio Verde', 'GO'], [14, P.SORGO, E.COOP, 70.5, 120, 'Barra do Garças', 'MT'], [15, P.SORGO, E.GRA, 74, 50, 'Uberlândia', 'MG'],
].map(([n, produtoId, fornecedorId, precoUnitario, quantidadeDisponivel, cidade, uf]) => ({ fornecimentoId: uuid(34, n), produtoId, fornecedorId, precoUnitario, quantidadeDisponivel, origem: { cidade, uf } }));

const demandasIniciais = () => [
  // [n, comprador, produto, quantidade, saldo, emNegociacao, preçoMáximo, cidade, uf, prazo, situação] → demandaId uuid(36, n)
  [1, E.COMPRADOR, P.MILHO, 60, 60, 15, 132, 'Anápolis', 'GO', '2026-12-10', 'ABERTA'],
  [2, E.COMPRADOR, P.LEITE, 1200, 1200, 200, 44, 'Goiânia', 'GO', '2026-12-05', 'ABERTA'],
  [3, E.COMPRADOR, P.MILHO, 30, 30, 0, 130, 'Anápolis', 'GO', '2026-11-15', 'ENCERRADA'],
  [4, E.MERC, P.MILHO, 100, 100, 0, 130, 'Brasília', 'DF', '2026-12-20', 'ABERTA'],
  [5, E.MERC, P.SOJA, 300, 300, 45, 152, 'Rondonópolis', 'MT', '2026-12-15', 'ABERTA'],
  [6, E.RAC, P.FARELO, 400, 400, 0, 101, 'Uberaba', 'MG', '2026-12-12', 'ABERTA'],
  [7, E.RAC, P.SORGO, 350, 350, 0, 76, 'Uberaba', 'MG', '2026-12-12', 'ABERTA'],
].map(([n, compradorId, produtoId, quantidade, saldo, emNegociacao, precoMaximo, cidade, uf, prazo, situacao]) => ({
  demandaId: uuid(36, n), compradorId, produtoId, quantidade, saldo, emNegociacao, precoMaximo, destino: { cidade, uf }, prazo, situacao,
}));

export function createMercadoApi({ now = () => Date.parse(AGORA_REF), falha = () => false, vazio = () => false, aoAbrir = () => {} } = {}) {
  const iso = (ms) => new Date(ms).toISOString();
  const em = (min) => iso(Date.parse(AGORA_REF) + min * 60000);
  const copia = (o) => JSON.parse(JSON.stringify(o));
  const ofertas = ofertasIniciais();
  const demandas = demandasIniciais();
  const oferta = (id) => ofertas.find((o) => o.fornecimentoId === id);
  const item = (n, q, preco = oferta(uuid(34, n)).precoUnitario) => {
    const o = oferta(uuid(34, n));
    return { fornecedorId: o.fornecedorId, fornecimentoId: o.fornecimentoId, quantidade: q, precoUnitario: preco };
  };

  // Negociações (forma da API-09). Os IDs uuid(31, n) são os mesmos do pedidos.js.
  const negociacoes = [];
  function leilao({ id, produtoId, situacao, itens, inicioEm, horas, sugestaoId = null }) {
    const total = soma(itens.map((i) => i.quantidade));
    const its = itens.map((i) => ({ ...i, valorItem: valorDe(i.quantidade, i.precoUnitario), participacao: participacao(i.quantidade, total) }));
    const valorReferencia = soma(its.map((i) => i.valorItem));
    const precoInicial = Math.round((valorReferencia / total) * 100) / 100;
    return {
      negociacaoId: id, modo: 'LEILAO_DIRETO', produtoId, situacao, quantidadeTotal: total, valorReferencia, criadaEm: inicioEm, sugestaoId,
      itens: its, precoInicial, incrementoMinimo: Math.max(0.01, Math.round(precoInicial) / 100), inicioEm, fimEm: iso(Date.parse(inicioEm) + horas * 3600000),
    };
  }
  function direta({ id, demandaId, fornecimentoId, quantidade, compraImediata = false, situacao = 'ABERTA', criadaEm }) {
    const o = oferta(fornecimentoId);
    const d = demandas.find((x) => x.demandaId === demandaId);
    return {
      negociacaoId: id, modo: 'VENDA_DIRETA', produtoId: o.produtoId, situacao, quantidadeTotal: quantidade, valorReferencia: valorDe(quantidade, o.precoUnitario), criadaEm,
      compradorId: d ? d.compradorId : E.MERC, fornecedorId: o.fornecedorId, demandaId, fornecimentoId, precoUnitario: o.precoUnitario, compraImediata,
    };
  }
  negociacoes.push(
    leilao({ id: uuid(31, 1), produtoId: P.MILHO, situacao: 'CONCLUIDA', itens: [item(1, 8)], inicioEm: '2026-11-19T12:00:00.000Z', horas: 24 }),
    direta({ id: uuid(31, 3), demandaId: uuid(36, 1), fornecimentoId: uuid(34, 1), quantidade: 8, situacao: 'CONCLUIDA', criadaEm: '2026-11-15T11:00:00.000Z' }),
    leilao({ id: uuid(31, 8), produtoId: P.MILHO, situacao: 'SEM_ACORDO', itens: [item(1, 10, 125)], inicioEm: '2026-11-18T12:00:00.000Z', horas: 24 }),
    leilao({ id: uuid(31, 9), produtoId: P.SOJA, situacao: 'ABERTA', itens: [item(2, 20), item(9, 25)], inicioEm: '2026-11-20T13:00:00.000Z', horas: 24, sugestaoId: uuid(38, 9) }),
    // Direta entre outras empresas: invisível ao comprador e ao fornecedor demo (RN-12).
    direta({ id: uuid(31, 10), demandaId: uuid(36, 4), fornecimentoId: uuid(34, 5), quantidade: 40, situacao: 'CONCLUIDA', criadaEm: '2026-11-19T10:00:00.000Z' }),
    direta({ id: uuid(31, 11), demandaId: uuid(36, 2), fornecimentoId: uuid(34, 10), quantidade: 200, compraImediata: true, criadaEm: '2026-11-20T14:20:00.000Z' }),
    direta({ id: uuid(31, 12), demandaId: uuid(36, 1), fornecimentoId: uuid(34, 4), quantidade: 15, criadaEm: '2026-11-20T10:00:00.000Z' }),
  );
  let seqNeg = 100;

  // Sugestões de leilão. aceites: [{ fornecimentoId, fornecedorId, quantidade, aceitoEm }].
  const sugestoes = [
    { sugestaoId: uuid(38, 1), produtoId: P.FARELO, situacao: 'ABERTA', aceites: [], janelaEncerraEm: null, duracaoLeilaoHoras: DURACAO_PADRAO_H, negociacaoId: null },
    { sugestaoId: uuid(38, 2), produtoId: P.LEITE, situacao: 'EM_FORMACAO', aceites: [{ fornecimentoId: uuid(34, 10), fornecedorId: E.LAT, quantidade: 400, aceitoEm: em(-18) }], janelaEncerraEm: em(42), duracaoLeilaoHoras: 48, negociacaoId: null },
    { sugestaoId: uuid(38, 3), produtoId: P.SORGO, situacao: 'EM_FORMACAO', aceites: [{ fornecimentoId: uuid(34, 13), fornecedorId: E.DEMO, quantidade: 20, aceitoEm: em(-35) }, { fornecimentoId: uuid(34, 14), fornecedorId: E.COOP, quantidade: 30, aceitoEm: em(-30) }], janelaEncerraEm: em(25), duracaoLeilaoHoras: DURACAO_PADRAO_H, negociacaoId: null },
    // Inativas: nunca aparecem na lista.
    { sugestaoId: uuid(38, 9), produtoId: P.SOJA, situacao: 'CONVERTIDA', aceites: [], janelaEncerraEm: null, duracaoLeilaoHoras: 24, negociacaoId: uuid(31, 9) },
    { sugestaoId: uuid(38, 8), produtoId: P.MILHO, situacao: 'ENCERRADA', aceites: [], janelaEncerraEm: null, duracaoLeilaoHoras: 24, negociacaoId: null },
  ];
  const ativa = (s) => s.situacao === 'ABERTA' || s.situacao === 'EM_FORMACAO';
  const desde = { [P.MILHO]: ['OFERTA_SUFICIENTE', '2026-11-18T09:00:00.000Z'], [P.SOJA]: ['DEMANDA_EXCEDENTE', '2026-11-19T11:00:00.000Z'], [P.LEITE]: ['DEMANDA_EXCEDENTE', '2026-11-20T13:30:00.000Z'], [P.FARELO]: ['DEMANDA_EXCEDENTE', '2026-11-20T14:10:00.000Z'], [P.SORGO]: ['DEMANDA_EXCEDENTE', '2026-11-20T12:00:00.000Z'] };

  // Disponível livre: disponível menos o que está em lote ativo ou em leilão aberto.
  function livre(o) {
    const emLote = sugestoes.filter(ativa).flatMap((s) => s.aceites).filter((a) => a.fornecimentoId === o.fornecimentoId).reduce((t, a) => t + a.quantidade, 0);
    const emLeilao = negociacoes.filter((n) => n.modo === 'LEILAO_DIRETO' && n.situacao === 'ABERTA').flatMap((n) => n.itens).filter((i) => i.fornecimentoId === o.fornecimentoId).reduce((t, i) => t + i.quantidade, 0);
    return Math.round((o.quantidadeDisponivel - emLote - emLeilao) * 100) / 100;
  }
  const saldoNegociavel = (d) => Math.round((d.saldo - d.emNegociacao) * 100) / 100;
  const demandaApi = (d) => ({ ...copia(d), saldoNegociavel: saldoNegociavel(d) });

  // API-04: só totais (DG-50).
  function balanco(produtoId) {
    const ofertaTotal = soma(ofertas.filter((o) => o.produtoId === produtoId && o.precoUnitario > 0).map((o) => o.quantidadeDisponivel));
    const demandaTotal = soma(demandas.filter((d) => d.produtoId === produtoId && d.situacao === 'ABERTA').map(saldoNegociavel));
    const situacao = demandaTotal === 0 ? 'SEM_DEMANDA' : ofertaTotal === 0 ? 'SEM_OFERTA' : demandaTotal > ofertaTotal ? 'DEMANDA_EXCEDENTE' : 'OFERTA_SUFICIENTE';
    if (!desde[produtoId] || desde[produtoId][0] !== situacao) desde[produtoId] = [situacao, iso(now())];
    return { produtoId, ofertaTotal, demandaTotal, excessoDemanda: Math.max(0, Math.round((demandaTotal - ofertaTotal) * 100) / 100), situacao, situacaoDesde: desde[produtoId][1] };
  }
  const gatilho = (produtoId) => {
    const b = balanco(produtoId);
    return b.ofertaTotal > 0 && b.demandaTotal > b.ofertaTotal * (1 + PCT_MIN_EXCESSO / 100);
  };
  const emLeilaoAberto = (empresa, produtoId) => negociacoes.some((n) => n.modo === 'LEILAO_DIRETO' && n.situacao === 'ABERTA' && n.produtoId === produtoId && n.itens.some((i) => i.fornecedorId === empresa));
  const elegiveis = (produtoId) => new Set(ofertas.filter((o) => o.produtoId === produtoId && o.precoUnitario > 0 && o.quantidadeDisponivel > 0 && !emLeilaoAberto(o.fornecedorId, produtoId)).map((o) => o.fornecedorId));

  // RN-21: fecha o lote. Com itens válidos vira leilão; sem itens, encerra.
  function fecharLote(s) {
    const itens = s.aceites.filter((a) => oferta(a.fornecimentoId));
    if (!itens.length) { s.situacao = 'ENCERRADA'; return; }
    seqNeg += 1;
    const n = leilao({ id: uuid(31, seqNeg), produtoId: s.produtoId, situacao: 'ABERTA', itens: itens.map((a) => ({ fornecedorId: a.fornecedorId, fornecimentoId: a.fornecimentoId, quantidade: a.quantidade, precoUnitario: oferta(a.fornecimentoId).precoUnitario })), inicioEm: iso(now()), horas: s.duracaoLeilaoHoras, sugestaoId: s.sugestaoId });
    negociacoes.push(n);
    // ESP-NEG: precoInicial do evento é o total do lote (Σ valorItem); o do Mercado segue por unidade.
    aoAbrir({ modo: 'LEILAO_DIRETO', negociacaoId: n.negociacaoId, produtoId: n.produtoId, quantidadeTotal: n.quantidadeTotal, precoInicial: n.valorReferencia, incrementoMinimo: Math.max(0.01, Math.round(n.valorReferencia) / 100), incrementoMinimoPercentual: 1,
      itens: n.itens.map(({ fornecimentoId, fornecedorId, quantidade, precoUnitario, valorItem, participacao }) => ({ fornecimentoId, fornecedorId, quantidade, precoUnitario, valorItem, participacao })), iniciaEm: n.inicioEm, encerraEm: n.fimEm });
    Object.assign(s, { situacao: 'CONVERTIDA', negociacaoId: n.negociacaoId });
  }
  // Recalcula antes de cada requisição: (a) fim da janela; (c) gatilho que deixou de valer.
  function recalcular() {
    for (const s of sugestoes.filter(ativa)) {
      if (s.situacao === 'EM_FORMACAO' && now() >= Date.parse(s.janelaEncerraEm)) fecharLote(s);
      else if (!gatilho(s.produtoId)) fecharLote(s);
    }
  }
  // (b): todos os fornecedores elegíveis aceitaram.
  function todosAceitaram(s) {
    const aceitaram = new Set(s.aceites.map((a) => a.fornecedorId));
    return [...elegiveis(s.produtoId)].every((f) => aceitaram.has(f));
  }

  // Visão da sugestão para uma empresa (RN-16: número de fornecedores, nunca os nomes).
  function sugestaoApi(s, empresa) {
    const noLote = soma(s.aceites.map((a) => a.quantidade));
    const minha = s.aceites.find((a) => a.fornecedorId === empresa);
    return {
      sugestaoId: s.sugestaoId, produtoId: s.produtoId, situacao: s.situacao, excessoDemanda: balanco(s.produtoId).excessoDemanda,
      quantidadeNoLote: noLote, fornecedoresNoLote: new Set(s.aceites.map((a) => a.fornecedorId)).size, duracaoLeilaoHoras: s.duracaoLeilaoHoras,
      janelaEncerraEm: s.janelaEncerraEm, negociacaoId: s.negociacaoId,
      minhaParticipacao: minha ? { fornecimentoId: minha.fornecimentoId, quantidade: minha.quantidade, participacao: participacao(minha.quantidade, noLote) } : null,
      agora: iso(now()),
    };
  }
  const visivelSugestao = (s, empresa) => ofertas.some((o) => o.produtoId === s.produtoId && o.fornecedorId === empresa) || s.aceites.some((a) => a.fornecedorId === empresa);

  const TOKENS = {
    'demo-comprador': { sub: 'u-comprador', tenant: E.COMPRADOR, scope: 'BUYER' },
    'demo-fornecedor': { sub: 'u-fornecedor', tenant: E.DEMO, scope: 'SUPPLIER' },
    'demo-sem-contexto': { sub: 'u-comprador', tenant: null, scope: null },
  };
  const idem = new Map();

  function request(method, url, { headers = {}, body } = {}) {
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

    const R = '/api/v1/mercado';
    const rotas = [
      ['API-04', 'GET', /^\/produtos\/([^/]+)\/balanco$/, 'ambos', []],
      ['API-05', 'GET', /^\/produtos\/([^/]+)\/ofertas$/, 'ambos', ['demandaId', 'page', 'size']],
      ['API-06', 'GET', /^\/demandas\/([^/]+)$/, 'BUYER', []],
      ['API-07', 'POST', /^\/negociacoes$/, 'BUYER', []],
      ['API-08', 'GET', /^\/negociacoes$/, 'ambos', ['modo', 'situacao', 'page', 'size']],
      ['API-09', 'GET', /^\/negociacoes\/([^/]+)$/, 'ambos', []],
      ['API-10', 'GET', /^\/sugestoes-leilao$/, 'SUPPLIER', ['page', 'size']],
      ['API-11', 'POST', /^\/sugestoes-leilao\/([^/]+)\/aceites$/, 'SUPPLIER', []],
      ['API-12', 'PUT', /^\/sugestoes-leilao\/([^/]+)\/aceites\/([^/]+)$/, 'SUPPLIER', []],
      ['API-13', 'DELETE', /^\/sugestoes-leilao\/([^/]+)\/aceites\/([^/]+)$/, 'SUPPLIER', []],
    ];
    if (!instance.startsWith(R)) return { status: 404, body: null };
    const caminho = instance.slice(R.length);
    const achadas = rotas.map((r) => [r, caminho.match(r[2])]).filter(([, m]) => m);
    if (!achadas.length) return { status: 404, body: null };
    const achada = achadas.find(([r]) => r[1] === method);
    if (!achada) return { status: 405, body: null };
    const [[api, , , escopo, aceitos], m] = achada;
    const ids = m.slice(1);
    if (escopo !== 'ambos' && ctx.scope !== escopo) return erro('ACESSO_NEGADO');

    // Query: só parâmetros conhecidos, sem repetição e sem valor vazio (opcionais vazios são omitidos).
    const q = {};
    for (const k of new Set(u.searchParams.keys())) {
      const vals = u.searchParams.getAll(k);
      if (!aceitos.includes(k) || vals.length > 1 || vals[0] === '') return erro('VALIDACAO_INVALIDA');
      q[k] = vals[0];
    }
    const page = q.page === undefined ? 1 : /^\d+$/.test(q.page) ? Number(q.page) : 0;
    const size = q.size === undefined ? 10 : /^\d+$/.test(q.size) ? Number(q.size) : 0;
    if (page < 1 || size < 1 || size > 100) return erro('VALIDACAO_INVALIDA');
    if (ids.some((id) => !UUID.test(id)) || (q.demandaId !== undefined && !UUID.test(q.demandaId))) return erro('VALIDACAO_INVALIDA');
    if (q.modo !== undefined && !MODOS[q.modo]) return erro('VALIDACAO_INVALIDA');
    if (q.situacao !== undefined && !SITUACOES_NEG[q.situacao]) return erro('VALIDACAO_INVALIDA');
    const pagina = (lista) => ({ items: vazio() ? [] : lista.slice((page - 1) * size, page * size), page, size, total: vazio() ? 0 : lista.length });

    // Corpo dos POST/PUT: validado antes de qualquer consulta.
    let corpo = null;
    const chave = headers['Idempotency-Key'] || '';
    if (method === 'POST' || method === 'PUT') {
      if (chave && !CHAVE.test(chave)) return erro('VALIDACAO_INVALIDA');
      try { corpo = JSON.parse(body); } catch { return erro('VALIDACAO_INVALIDA'); }
      if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return erro('VALIDACAO_INVALIDA');
      const campos = { 'API-07': ['demandaId', 'fornecimentoId', 'quantidade', 'compraImediata'], 'API-11': ['fornecimentoId', 'quantidade', 'duracaoLeilaoHoras'], 'API-12': ['quantidade'] }[api];
      if (Object.keys(corpo).some((k) => !campos.includes(k))) return erro('VALIDACAO_INVALIDA');
      if (!quantidadeValida(corpo.quantidade)) return erro('VALIDACAO_INVALIDA');
      if (api === 'API-07' && (!UUID.test(corpo.demandaId || '') || !UUID.test(corpo.fornecimentoId || '') || ('compraImediata' in corpo && typeof corpo.compraImediata !== 'boolean'))) return erro('VALIDACAO_INVALIDA');
      if (api === 'API-11' && (!UUID.test(corpo.fornecimentoId || '') || ('duracaoLeilaoHoras' in corpo && !(Number.isInteger(corpo.duracaoLeilaoHoras) && corpo.duracaoLeilaoHoras >= 1 && corpo.duracaoLeilaoHoras <= 999999)))) return erro('VALIDACAO_INVALIDA');
    }
    // Idempotency-Key (API-07 e API-11): mesma chave e mesmo corpo devolvem a mesma resposta; corpo diferente é conflito.
    const escopoIdem = [ctx.sub, ctx.tenant, ctx.scope, method, instance.toLowerCase(), chave].join('|');
    const hash = corpo ? JSON.stringify(corpo, Object.keys(corpo).sort()) : '';
    if (chave && (api === 'API-07' || api === 'API-11') && idem.has(escopoIdem)) {
      const salvo = idem.get(escopoIdem);
      return salvo.hash === hash ? copia(salvo.resposta) : erro('IDEMPOTENCIA_CONFLITO');
    }
    const guardar = (resposta) => {
      if (chave) idem.set(escopoIdem, { hash, resposta: copia(resposta) });
      return resposta;
    };

    recalcular();
    const empresa = ctx.tenant;
    const minhaDemanda = (id) => demandas.find((d) => d.demandaId === id.toLowerCase() && d.compradorId === empresa);

    if (api === 'API-04' || api === 'API-05') {
      const produtoId = ids[0].toLowerCase();
      if (!produtoPorId(produtoId)) return erro('PRODUTO_NAO_ENCONTRADO');
      if (api === 'API-04') return { status: 200, body: balanco(produtoId) };
      let d = null;
      if (q.demandaId !== undefined) {
        if (ctx.scope !== 'BUYER') return erro('ACESSO_NEGADO');
        d = minhaDemanda(q.demandaId);
        if (!d) return erro('DEMANDA_NAO_ENCONTRADA');
        if (d.produtoId !== produtoId) return erro('PRODUTO_DIFERENTE');
      }
      const lista = ofertas.filter((o) => o.produtoId === produtoId && o.precoUnitario > 0 && livre(o) > 0)
        .sort((a, b) => a.precoUnitario - b.precoUnitario || a.fornecimentoId.localeCompare(b.fornecimentoId))
        .map((o) => ({ fornecimentoId: o.fornecimentoId, fornecedorId: o.fornecedorId, precoUnitario: o.precoUnitario, quantidadeDisponivel: livre(o), origem: copia(o.origem), apta: d ? !motivoNaoApta(o, d, empresa) : null }));
      return { status: 200, body: { produtoId, demandaId: d ? d.demandaId : null, ...pagina(lista) } };
    }
    if (api === 'API-06') {
      const d = minhaDemanda(ids[0]);
      return d ? { status: 200, body: demandaApi(d) } : erro('DEMANDA_NAO_ENCONTRADA');
    }

    // RN-12: direta só para o comprador e o fornecedor dela; leilão para todos.
    const visivel = (n) => n.modo === 'LEILAO_DIRETO' || (ctx.scope === 'BUYER' ? n.compradorId === empresa : n.fornecedorId === empresa);
    const detalhe = (n) => (n.modo === 'LEILAO_DIRETO' ? { ...copia(n), contextoProduto: n.situacao === 'ABERTA' ? balanco(n.produtoId) : null } : copia(n));
    if (api === 'API-08') {
      const lista = negociacoes.filter((n) => visivel(n) && (!q.modo || n.modo === q.modo) && (!q.situacao || n.situacao === q.situacao))
        .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm) || b.negociacaoId.localeCompare(a.negociacaoId))
        .map(({ negociacaoId, modo, produtoId, situacao, quantidadeTotal, valorReferencia, criadaEm }) => ({ negociacaoId, modo, produtoId, situacao, quantidadeTotal, valorReferencia, criadaEm }));
      return { status: 200, body: pagina(lista) };
    }
    if (api === 'API-09') {
      const n = negociacoes.find((x) => x.negociacaoId === ids[0].toLowerCase());
      return n && visivel(n) ? { status: 200, body: detalhe(n) } : erro('NEGOCIACAO_NAO_ENCONTRADA');
    }
    if (api === 'API-07') {
      const d = minhaDemanda(corpo.demandaId);
      if (!d) return erro('DEMANDA_NAO_ENCONTRADA');
      const o = oferta(corpo.fornecimentoId.toLowerCase());
      if (!o) return erro('FORNECIMENTO_NAO_ENCONTRADO');
      if (d.situacao !== 'ABERTA') return erro('DEMANDA_ENCERRADA');
      if (o.produtoId !== d.produtoId) return erro('PRODUTO_DIFERENTE');
      if (o.fornecedorId === empresa) return erro('CONFLITO_DE_INTERESSE');
      if (livre(o) <= 0) return erro('OFERTA_INDISPONIVEL');
      if (o.precoUnitario > d.precoMaximo) return erro('PRECO_ACIMA_DO_MAXIMO');
      if (negociacoes.some((n) => n.modo === 'VENDA_DIRETA' && n.situacao === 'ABERTA' && n.demandaId === d.demandaId && n.fornecimentoId === o.fornecimentoId)) return erro('NEGOCIACAO_JA_ABERTA');
      if (corpo.quantidade > saldoNegociavel(d)) return erro('QUANTIDADE_ACIMA_DO_SALDO');
      if (corpo.quantidade > livre(o)) return erro('QUANTIDADE_INDISPONIVEL');
      seqNeg += 1;
      const n = direta({ id: uuid(31, seqNeg), demandaId: d.demandaId, fornecimentoId: o.fornecimentoId, quantidade: corpo.quantidade, compraImediata: corpo.compraImediata === true, criadaEm: iso(now()) });
      negociacoes.push(n);
      aoAbrir({ modo: 'VENDA_DIRETA', negociacaoId: n.negociacaoId, produtoId: n.produtoId, compradorId: n.compradorId, fornecimentoId: n.fornecimentoId, fornecedorId: n.fornecedorId, quantidade: n.quantidadeTotal, precoUnitario: n.precoUnitario, compraImediata: n.compraImediata });
      d.emNegociacao = Math.round((d.emNegociacao + corpo.quantidade) * 100) / 100;
      recalcular(); // a demanda menor pode fazer o gatilho de uma sugestão deixar de valer (RN-21 c)
      return guardar({ status: 201, body: detalhe(n) });
    }

    // API-10 a API-13: sugestões de leilão (fornecedor).
    if (api === 'API-10') {
      const lista = sugestoes.filter((s) => ativa(s) && visivelSugestao(s, empresa)).map((s) => sugestaoApi(s, empresa));
      return { status: 200, body: { ...pagina(lista), agora: iso(now()) } };
    }
    const s = sugestoes.find((x) => x.sugestaoId === ids[0].toLowerCase());
    if (!s || !visivelSugestao(s, empresa)) return erro('SUGESTAO_NAO_ENCONTRADA');
    if (!ativa(s)) return erro('SUGESTAO_ENCERRADA');
    if (api === 'API-11') {
      const o = oferta(corpo.fornecimentoId.toLowerCase());
      if (!o) return erro('FORNECIMENTO_NAO_ENCONTRADO');
      if (o.fornecedorId !== empresa) return erro('OFERTA_DE_OUTRA_EMPRESA');
      if (o.produtoId !== s.produtoId) return erro('PRODUTO_DIFERENTE');
      if (s.aceites.some((a) => a.fornecedorId === empresa)) return erro('ACEITE_JA_REGISTRADO');
      if (emLeilaoAberto(empresa, s.produtoId)) return erro('FORNECEDOR_EM_LEILAO');
      if (livre(o) <= 0) return erro('OFERTA_INDISPONIVEL');
      if (corpo.quantidade > livre(o)) return erro('QUANTIDADE_INDISPONIVEL');
      if (s.situacao === 'ABERTA') {
        // Só o primeiro aceite define a duração; nos seguintes o campo é ignorado e vale a duração em vigor.
        Object.assign(s, { situacao: 'EM_FORMACAO', janelaEncerraEm: iso(now() + JANELA_ADESAO_MIN * 60000), duracaoLeilaoHoras: corpo.duracaoLeilaoHoras ?? DURACAO_PADRAO_H });
      }
      s.aceites.push({ fornecimentoId: o.fornecimentoId, fornecedorId: empresa, quantidade: corpo.quantidade, aceitoEm: iso(now()) });
      if (todosAceitaram(s)) fecharLote(s);
      return guardar({ status: 201, body: sugestaoApi(s, empresa) });
    }
    const a = s.aceites.find((x) => x.fornecimentoId === ids[1].toLowerCase() && x.fornecedorId === empresa);
    if (!a) return erro('ACEITE_NAO_ENCONTRADO');
    if (api === 'API-12') {
      // RN-19: até o disponível livre mais a quantidade atual do aceite.
      if (corpo.quantidade > livre(oferta(a.fornecimentoId)) + a.quantidade) return erro('QUANTIDADE_INDISPONIVEL');
      a.quantidade = corpo.quantidade;
      return { status: 200, body: sugestaoApi(s, empresa) };
    }
    // API-13: sair do lote.
    s.aceites.splice(s.aceites.indexOf(a), 1);
    if (!s.aceites.length) {
      if (gatilho(s.produtoId)) Object.assign(s, { situacao: 'ABERTA', janelaEncerraEm: null, duracaoLeilaoHoras: DURACAO_PADRAO_H });
      else s.situacao = 'ENCERRADA';
    }
    return { status: 204, body: null };
  }

  return {
    request,
    // Fora do Mercado (stand-ins): a lista de demandas vem do serviço de Demanda.
    demandasDoComprador: (empresa) => demandas.filter((d) => d.compradorId === empresa).map(({ demandaId, produtoId, quantidade, prazo, situacao }) => ({ demandaId, produtoId, quantidade, prazo, situacao })),
  };
}

export const IDS = { P, E, COMPRADOR, FORNECEDOR, demanda: (n) => uuid(36, n), fornecimento: (n) => uuid(34, n), sugestao: (n) => uuid(38, n), negociacao: (n) => uuid(31, n) };
