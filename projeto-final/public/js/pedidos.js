// Regras puras e mensagens de erro de Pedidos (ESP-PED-001).
import { UFS_IBGE as UFS } from './logic.js';

export const STATUS = ['CRIADO', 'VENDA_CONCLUIDA', 'AGUARDANDO_FRETE', 'FRETE_SELECIONADO', 'ENTREGUE', 'CANCELADO'];
export { UFS };

export const MENSAGENS = {
  TOKEN_INVALIDO: 'Sua sessão não é válida ou expirou. Entre novamente para continuar.',
  CONTEXTO_NAO_SELECIONADO: 'Escolha a empresa com que deseja trabalhar antes de continuar.',
  ACESSO_NEGADO: 'Seu perfil não tem permissão para esta operação.',
  PEDIDO_NAO_ENCONTRADO: 'Pedido não encontrado. Ele pode ser de outra empresa ou ainda não estar disponível para você.',
  TRANSICAO_INVALIDA: 'O pedido não aceita este destino: ele já foi informado com outros dados ou o pedido não está aguardando destino.',
  IDEMPOTENCIA_CONFLITO: 'Este envio já foi registrado com outros dados. Recarregue o pedido para ver o destino gravado.',
  VALIDACAO_INVALIDA: 'Os dados enviados são inválidos. Revise os campos e tente novamente.',
  ERRO_INTERNO: 'Não foi possível concluir a operação. Tente novamente em instantes.',
  DEPENDENCIA_INDISPONIVEL: 'O serviço de Pedidos está indisponível no momento. Tente novamente em instantes.',
};

const dataValida = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s + 'T00:00:00Z').toISOString().startsWith(s);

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
