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
  TOKEN_INVALIDO: 'Não é possível continuar porque sua sessão expirou ou é inválida. Entre novamente para prosseguir.',
  CONTEXTO_NAO_SELECIONADO: 'Não é possível continuar porque nenhuma empresa foi escolhida para esta sessão.',
  ACESSO_NEGADO: 'Não é possível executar esta ação no Mercado com o perfil ou empresa atual.',
  VALIDACAO_INVALIDA: 'Não foi possível concluir a ação porque os dados enviados são inválidos. Revise os campos e tente novamente.',
  PRODUTO_NAO_ENCONTRADO: 'Não foi possível encontrar este produto no catálogo.',
  DEMANDA_NAO_ENCONTRADA: 'Não foi possível encontrar esta demanda para a sua empresa.',
  FORNECIMENTO_NAO_ENCONTRADO: 'Não foi possível encontrar esta oferta. Ela pode ter sido encerrada ou retirada.',
  NEGOCIACAO_NAO_ENCONTRADA: 'Não foi possível encontrar esta negociação para a sua empresa.',
  SUGESTAO_NAO_ENCONTRADA: 'Não foi possível encontrar esta sugestão de leilão para a sua empresa.',
  ACEITE_NAO_ENCONTRADO: 'Não foi possível localizar sua participação neste lote. Recarregue a lista.',
  IDEMPOTENCIA_CONFLITO: 'Não é possível repetir este envio porque ele já foi registrado com outros dados. Recarregue a tela para conferir.',
  DEMANDA_ENCERRADA: 'Não é possível abrir negociação porque esta demanda já está encerrada.',
  OFERTA_INDISPONIVEL: 'Não é possível abrir negociação porque a oferta não tem mais quantidade disponível.',
  PRECO_ACIMA_DO_MAXIMO: 'Não é possível negociar esta oferta porque o preço está acima do preço máximo da sua demanda.',
  NEGOCIACAO_JA_ABERTA: 'Não é possível abrir outra negociação porque já existe uma negociação aberta entre esta demanda e esta oferta.',
  QUANTIDADE_ACIMA_DO_SALDO: 'Não é possível continuar porque a quantidade informada ultrapassa o saldo negociável da demanda.',
  QUANTIDADE_INDISPONIVEL: 'Não é possível continuar porque a quantidade informada ultrapassa o disponível da oferta.',
  CONFLITO_DE_INTERESSE: 'Não é possível negociar esta oferta porque ela pertence à sua própria empresa.',
  PRODUTO_DIFERENTE: 'Não é possível continuar porque a oferta selecionada é de outro produto.',
  SUGESTAO_ENCERRADA: 'Não é possível participar porque esta sugestão não está mais ativa. Recarregue a lista.',
  OFERTA_DE_OUTRA_EMPRESA: 'Não é possível usar esta oferta porque ela não pertence à sua empresa.',
  FORNECEDOR_EM_LEILAO: 'Não é possível aderir ao lote porque sua empresa já participa de um leilão aberto deste produto.',
  ACEITE_JA_REGISTRADO: 'Não é possível entrar novamente porque sua empresa já está no lote desta sugestão. Use "Alterar quantidade".',
  ERRO_INTERNO: 'Não foi possível concluir a operação devido a uma instabilidade interna. Tente novamente em instantes.',
  DEPENDENCIA_INDISPONIVEL: 'Não foi possível concluir a operação porque o serviço do Mercado está indisponível no momento. Tente novamente em instantes.',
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
