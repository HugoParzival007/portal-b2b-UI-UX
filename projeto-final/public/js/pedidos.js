// Regras puras e mensagens de erro de Pedidos (ESP-PED-001).
import { UFS_IBGE as UFS } from './logic.js';

export const STATUS = ['CRIADO', 'VENDA_CONCLUIDA', 'AGUARDANDO_FRETE', 'FRETE_SELECIONADO', 'ENTREGUE', 'CANCELADO'];
export { UFS };

export const MENSAGENS = {
  TOKEN_INVALIDO: 'Não é possível continuar porque sua sessão expirou ou é inválida. Entre novamente para prosseguir.',
  CONTEXTO_NAO_SELECIONADO: 'Não é possível continuar porque nenhuma empresa foi escolhida para esta sessão.',
  ACESSO_NEGADO: 'Não é possível executar esta ação porque seu perfil não tem permissão para esta operação.',
  PEDIDO_NAO_ENCONTRADO: 'Não foi possível encontrar este pedido para a sua empresa. Ele pode ser de outra empresa ou ainda não estar disponível.',
  TRANSICAO_INVALIDA: 'Não é possível informar este destino porque o pedido já possui destino gravado ou não está aguardando essa etapa.',
  IDEMPOTENCIA_CONFLITO: 'Não é possível repetir este envio porque ele já foi registrado com outros dados. Recarregue o pedido para conferir.',
  VALIDACAO_INVALIDA: 'Não foi possível concluir a ação porque os dados enviados são inválidos. Revise os campos e tente novamente.',
  ERRO_INTERNO: 'Não foi possível concluir a operação devido a uma instabilidade interna. Tente novamente em instantes.',
  DEPENDENCIA_INDISPONIVEL: 'Não foi possível concluir a operação porque o serviço de Pedidos está indisponível no momento. Tente novamente em instantes.',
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
