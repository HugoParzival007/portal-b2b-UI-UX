// Regras puras, constantes e mensagens de erro do Mercado (ESP-MRC-001).

export const QTD_MAX = 9999999999.99;
export const JANELA_ADESAO_MIN = 60;
export const DURACAO_PADRAO_H = 24;

export const MODOS = { VENDA_DIRETA: 'Direta', LEILAO_DIRETO: 'Leilão' };
export const SITUACOES_NEG = { ABERTA: 'Aberta', CONCLUIDA: 'Concluída', SEM_ACORDO: 'Sem acordo' };
export const SITUACOES_BALANCO = {
  SEM_DEMANDA: 'Sem demanda',
  SEM_OFERTA: 'Sem oferta',
  OFERTA_SUFICIENTE: 'Oferta suficiente',
  DEMANDA_EXCEDENTE: 'Demanda acima da oferta',
};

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

export function quantidadeValida(q) {
  return typeof q === 'number' && Number.isFinite(q) && q > 0 && q <= QTD_MAX && Math.abs(q * 100 - Math.round(q * 100)) < 1e-6;
}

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

export const valorDe = (q, preco) => Math.round(Math.round(q * 100) * Math.round(preco * 100) / 100) / 100;

// API-06: demanda aberta = situacao AGUARDANDO (AGUARDANDO, ATENDIDA, CANCELADA) e prazo não vencido.
export const demandaAberta = (d) => d.situacao === 'AGUARDANDO' && !d.prazoVencido;

// RN-07: só o texto do motivo de "não apta"; quem decide se a oferta é apta é a API (campo apta da API-05).
export function motivoNaoApta(oferta, demanda, tenant) {
  if (!demanda) return null;
  if (!demandaAberta(demanda)) return 'Demanda encerrada';
  if (tenant && oferta.fornecedorId === tenant) return 'Oferta da sua empresa';
  if (demanda.precoMaximo != null && oferta.preco > demanda.precoMaximo) return 'Acima do seu preço máximo';
  if (!(demanda.saldoNegociavel > 0)) return 'Demanda sem saldo negociável';
  return null;
}
