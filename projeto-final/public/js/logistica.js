// Rastreamento real: leituras do módulo de Logística (grupo 5) pelo proxy same-origin /api/logistica/*.
// O token fica no servidor (cookie httpOnly); este módulo só vê os dados da entrega.
// Contrato: ESP-LOG-001 §7.2 (API-08, API-09, API-10 e API-12) do repositório do grupo 5.
// Sem dependências do DOM: os testes importam as funções puras em Node.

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

async function get(path) {
  let r;
  try { r = await fetch(`/api/logistica${path}`, { headers: { Accept: 'application/json' }, cache: 'no-store' }); } catch { throw new ErroLogistica(0, null); }
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new ErroLogistica(r.status, data);
  return data;
}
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
