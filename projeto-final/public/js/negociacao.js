// Regras puras, constantes e mensagens de erro de Negociação (ESP-NEG-001).
import * as L from './logic.js';

const DINHEIRO_MAX = 9999999999999.99;

export const STATUS_NEG = {
  LEILAO_DIRETO: { AGUARDANDO_RESERVAS: 'Aguardando reservas', ABERTO: 'Aberto para lances', ENCERRADO: 'Encerrado com venda', DESERTO: 'Deserto' },
  VENDA_DIRETA: { ABERTO: 'Aberta', ENCERRADO: 'Venda fechada', RECUSADO: 'Recusada', EXPIRADO: 'Expirada' },
};
export const FINAIS = ['ENCERRADO', 'DESERTO', 'RECUSADO', 'EXPIRADO'];

export const MENSAGENS = {
  TOKEN_INVALIDO: 'Sua sessão não é válida ou expirou. Entre novamente para continuar.',
  CONTEXTO_NAO_SELECIONADO: 'Escolha a empresa com que deseja trabalhar antes de continuar.',
  ACESSO_NEGADO: 'Seu perfil não tem permissão para esta operação.',
  CONFLITO_DE_INTERESSE: 'A empresa não pode negociar com uma oferta própria.',
  NEGOCIACAO_NAO_ENCONTRADA: 'Negociação não encontrada ou não visível para a sua empresa.',
  LEILAO_NAO_ABERTO: 'O leilão não está aceitando lances no momento.',
  NEGOCIACAO_ENCERRADA: 'Esta negociação já foi encerrada.',
  FORA_DA_VEZ: 'Aguarde a resposta da outra parte antes de enviar nova proposta.',
  COMPRA_IMEDIATA: 'A compra pelo preço anunciado fecha automaticamente quando o estoque é reservado.',
  RESERVA_PENDENTE: 'A reserva de estoque ainda não foi confirmada.',
  MODO_INCOMPATIVEL: 'Operação não disponível para o modo desta negociação.',
  IDEMPOTENCIA_CONFLITO: 'Este envio já foi registrado com outros dados. Recarregue os valores.',
  VALIDACAO_INVALIDA: 'Os dados enviados são inválidos. Revise os campos e tente novamente.',
  LANCE_INSUFICIENTE: 'O lance deve atingir ao menos o próximo lance mínimo.',
  PROPOSTA_ACIMA_DA_OFERTA: 'A contraproposta não pode superar o preço anunciado da oferta.',
  ERRO_INTERNO: 'Não foi possível concluir a operação. Tente novamente em instantes.',
  DEPENDENCIA_INDISPONIVEL: 'O serviço de Negociação está indisponível no momento. Tente novamente em instantes.',
};

const cents = (v) => Math.round(v * 100);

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

// Texto pt-BR do campo ("2.625,50") -> { ok, valor } ou { ok: false, erro }.
export function lerValor(texto) {
  const r = L.parseDecimal(texto, 2);
  if (!r.ok) return { ok: false, erro: { vazio: 'Informe o valor.', casas: 'Use no máximo 2 casas decimais.' }[r.error] || 'Use só números, com vírgula para os decimais (ex.: 2.625,50).' };
  if (!(r.value > 0)) return { ok: false, erro: 'O valor deve ser maior que zero.' };
  if (r.value / 100 > DINHEIRO_MAX) return { ok: false, erro: 'O valor passa do máximo permitido.' };
  return { ok: true, valor: r.value / 100 };
}
