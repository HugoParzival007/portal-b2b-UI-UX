// Rastreamento real: leituras do módulo de Logística (grupo 5) pelo proxy same-origin /api/logistica/*.
// O token fica no servidor (cookie httpOnly); este módulo só vê os dados da entrega.
// Contrato: ESP-LOG-001 §7.2 (API-08, API-09, API-10 e API-12) do repositório do grupo 5.
// Também as solicitações de frete da transportadora (/api/transportadoras/*, ESP-TRP-001), no fim do arquivo.
// Sem dependências do DOM: os testes importam as funções puras em Node.
import { parseDecimal, formatDate } from './logic.js';

export const STATUS_ENTREGA = {
  AGUARDANDO_ALOCACAO: ['Aguardando alocação', 'neutral'],
  AGUARDANDO_COLETA: ['Aguardando coleta', 'warn'],
  EM_TRANSITO: ['Em transporte', 'info'],
  ENTREGUE: ['Entregue', 'ok'],
  RECUSADA: ['Recusada', 'bad'],
  CANCELADA: ['Cancelada', 'bad'],
};

// As 5 etapas da linha do tempo (guia do grupo 5, seção 4): "eventos concluídos" conta quantas já aconteceram.
export const ETAPAS = ['VIAGEM_ALOCADA', 'COLETA_REALIZADA', 'POSICAO', 'PARADA', 'ENTREGA_REALIZADA'];
export const EVENTO_LABEL = {
  VIAGEM_ALOCADA: 'Veículo e motorista alocados', COLETA_REALIZADA: 'Coleta realizada', POSICAO: 'Posição recebida',
  PARADA: 'Parada', ENTREGA_REALIZADA: 'Entrega realizada', OCORRENCIA: 'Ocorrência',
};
export const etapasConcluidas = (eventos) => ETAPAS.filter((t) => eventos.some((e) => e.tipo === t)).length;

// Relógio do módulo: a hora avança `fator` vezes mais rápido que a real, a partir da última leitura.
export const horaDoModulo = (base, agoraReal = Date.now()) => Date.parse(base.horaDoModulo) + (agoraReal - base.lidoEm) * base.fator;

// Intervalo de consulta pedido pelo grupo 5: 5 s; 2 s com o relógio acelerado.
export const intervaloPolling = (fator) => (fator > 1 ? 2000 : 5000);

// Progresso entre duas leituras, para o caminhão andar sem pulos (fórmula do grupo 5):
// progresso + (1 - progresso) × (agora - posicaoEm) / (previsaoChegada - posicaoEm), com "agora" na hora do módulo.
// 100% só com ENTREGUE (antes disso, no máximo 99,9%); fora do trânsito, o progresso informado.
export function progressoEstimado(r, agoraModulo) {
  if (r.status === 'ENTREGUE') return 1;
  const p = Math.min(Math.max(Number(r.progresso) || 0, 0), 0.999);
  if (r.status !== 'EM_TRANSITO' || !r.posicaoEm || !r.previsaoChegada) return p;
  const desde = Date.parse(r.posicaoEm), ate = Date.parse(r.previsaoChegada);
  if (!(ate > desde)) return p;
  const f = Math.min(Math.max((agoraModulo - desde) / (ate - desde), 0), 1);
  return Math.min(p + (1 - p) * f, 0.999);
}
// Percentual mostrado: arredonda para baixo, para não mostrar 100% antes do ENTREGUE.
export const percentual = (progresso) => Math.floor(progresso * 100);

// Erro de leitura com o código do grupo 5 (`codigo`) ou do proxy (`code`), e o status HTTP.
export class ErroLogistica extends Error {
  constructor(status, data) {
    super(data?.detail || 'Falha ao consultar o módulo de Logística');
    this.status = status; this.codigo = data?.codigo || data?.code || null;
  }
}

async function pedir(path, { method = 'GET', body } = {}) {
  let r;
  try {
    r = await fetch(path, { method, headers: { Accept: 'application/json', ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body), cache: 'no-store' });
  } catch { throw new ErroLogistica(0, null); }
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new ErroLogistica(r.status, data);
  return data;
}
const get = (path) => pedir(`/api/logistica${path}`);
export const listarEntregas = () => get('/entregas?page=1&size=20');
export const lerEntrega = (id) => get(`/entregas/${encodeURIComponent(id)}`);
export const lerRastreio = (id) => get(`/entregas/${encodeURIComponent(id)}/rastreio`);
export async function lerRelogio() {
  const lidoEm = Date.now();
  const r = await get('/relogio');
  return { horaDoModulo: r.horaDoModulo, fator: Number(r.fator) || 1, lidoEm };
}

// Mensagem para o usuário conforme o erro (§7.1 e §7.2 da ESP-LOG-001).
export function mensagemErro(e) {
  if (e.status === 401) return 'Sua sessão expirou. Saia e entre de novo.';
  if (e.codigo === 'CONTEXTO_NAO_SELECIONADO') return 'Nenhuma empresa selecionada nesta sessão. Saia e entre escolhendo a empresa.';
  if (e.status === 403) return 'Seu perfil não pode ver esta entrega.';
  if (e.status === 404) return 'Entrega não encontrada para a sua empresa.';
  return 'O módulo de Logística não respondeu. Os dados reais estão indisponíveis agora.';
}

// ---------- Solicitações de frete da transportadora (ESP-TRP-001 API-07 e API-08, issue #20) ----------
// shortcut: lê só a primeira página (50 cargas); paginar quando uma transportadora tiver mais cargas abertas que isso.
export const listarCargas = () => pedir('/api/transportadoras/solicitacoes?page=1&size=50');
export const enviarCotacao = (id, corpo) => pedir(`/api/transportadoras/solicitacoes/${encodeURIComponent(id)}/cotacoes`, { method: 'POST', body: corpo });

export const TIPO_CARGA = { GRANEL: 'Granel', REFRIGERADO: 'Refrigerada', CARGA_SECA: 'Carga seca', PERIGOSO: 'Perigosa' };
// situacao da RN-16: [texto, tom da etiqueta, por que não dá para cotar].
export const SITUACAO_CARGA = {
  ACEITANDO_COTACOES: ['Aceitando cotações', 'info', ''],
  COTACAO_ENVIADA: ['Cotação enviada', 'ok', 'Sua transportadora já cotou esta carga. O comprador escolhe o frete até o fim do prazo.'],
  VENCEU: ['Sua cotação venceu', 'ok', 'O comprador escolheu a sua cotação.'],
  OUTRA_VENCEU: ['Outra venceu', 'neutral', 'O comprador escolheu a cotação de outra transportadora.'],
  ENCERRADA: ['Encerrada', 'neutral', 'O prazo de cotação desta carga terminou.'],
  CANCELADA: ['Cancelada', 'bad', 'O pedido desta carga foi cancelado.'],
};

// Observações até 255: coluna de public.cotacao_frete (ESP-TRP-001 1.10). A issue #20 fala em 500; vale a especificação.
export const OBS_MAX = 255;
export const diaSeguinte = (dia) => new Date(Date.parse(`${dia}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

// Confere o formulário antes do envio. `hoje` é o dia da hora do módulo (horaDoModulo da lista), não o relógio do computador.
// Entrega: ao menos 1 dia útil depois da coleta (RN-08); aqui só o dia seguinte, o módulo confere os dias úteis (PRAZO_INVALIDO).
// Entrega depois da data desejada é aceita (RN-08), mas a tela pede confirmação: `aposDesejada`.
export function validarCotacao(f, carga, hoje) {
  const errors = {};
  const v = parseDecimal(f.valor, 2);
  if (!v.ok) errors.valor = v.error === 'vazio' ? 'Informe o valor do frete.' : v.error === 'casas' ? 'O valor aceita no máximo 2 casas decimais.' : 'Valor inválido.';
  else if (v.value < 1 || v.value > 1_000_000_000) errors.valor = 'O valor deve ficar entre R$ 0,01 e R$ 10.000.000,00.';
  if (!f.entrega) errors.entrega = 'Informe a data prevista de entrega.';
  else if (f.entrega < diaSeguinte(carga.data_coleta_prevista)) errors.entrega = `A entrega precisa ser depois da coleta (${formatDate(carga.data_coleta_prevista)}).`;
  if (!f.validade) errors.validade = 'Informe a validade da proposta.';
  else if (f.validade < hoje) errors.validade = `A validade não pode ser anterior a ${formatDate(hoje)} (hora do módulo).`;
  const obs = String(f.observacoes ?? '').trim();
  if (obs.length > OBS_MAX) errors.observacoes = `Observações têm ${obs.length} caracteres; o limite é ${OBS_MAX}.`;
  const valid = Object.keys(errors).length === 0;
  return {
    errors, valid,
    aposDesejada: valid && !!carga.data_entrega_desejada && f.entrega > carga.data_entrega_desejada,
    corpo: valid ? { valor: v.value / 100, dataEntregaPrevista: f.entrega, validaAte: f.validade, ...(obs && { observacoes: obs }) } : null,
  };
}

// Mensagens dos erros da lista e da cotação (§7.1 e RN-07/RN-08 da ESP-TRP-001).
const ERROS_COTACAO = {
  SOLICITACAO_ENCERRADA: 'O prazo de cotação desta carga terminou.',
  COTACAO_JA_ENVIADA: 'Sua transportadora já cotou esta carga.',
  CARGA_INCOMPATIVEL: 'Sua transportadora não atende esta carga (tipo de carga ou UF).',
  PRAZO_INVALIDO: 'A entrega precisa ficar pelo menos 1 dia útil depois da coleta.',
  VALIDADE_INVALIDA: 'A validade já passou na hora do módulo. Escolha um dia a partir de hoje.',
  SEM_FROTA_LIVRE: 'Sua transportadora não tem veículo livre compatível com esta carga.',
  SOLICITACAO_NAO_ENCONTRADA: 'Esta carga não existe mais no módulo. Atualize a lista.',
};
export function mensagemTransportadora(e) {
  if (e.status === 401) return 'Sua sessão expirou. Saia e entre de novo.';
  if (e.codigo === 'CONTEXTO_NAO_SELECIONADO') return 'Nenhuma empresa selecionada nesta sessão. Saia e entre escolhendo a empresa.';
  if (e.codigo === 'SEM_TRANSPORTADORA') return 'Sua empresa não tem transportadora cadastrada no módulo de Transportadoras.';
  if (e.status === 403) return 'Seu perfil não pode ver as cargas de frete.';
  return 'O módulo de Transportadoras não respondeu. Os dados reais estão indisponíveis agora.';
}
export const mensagemCotacao = (e) => ERROS_COTACAO[e.codigo] || (e.codigo === 'DADOS_INVALIDOS' && e.message) || mensagemTransportadora(e);
