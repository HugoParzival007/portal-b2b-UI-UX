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

async function pedir(path, { method = 'GET', body, headers } = {}) {
  let r;
  try {
    r = await fetch(path, { method, headers: { Accept: 'application/json', ...(body && { 'Content-Type': 'application/json' }), ...headers }, body: body && JSON.stringify(body), cache: 'no-store' });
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

// ---------- Frete do comprador: solicitações, comparação e escolha (ESP-LOG-001 API-04, API-06 e API-07, issue #20) ----------
// shortcut: lê só a primeira página (50 solicitações); paginar quando um comprador tiver mais que isso.
export const listarSolicitacoes = () => get('/solicitacoes?page=1&size=50');
export const lerComparacao = (id) => get(`/solicitacoes/${encodeURIComponent(id)}/comparacao`);
// `escolha`: { cotacaoId } ou { modo: 'AUTOMATICO' }. A chave de idempotência (RN-15) é da tentativa: repetir a mesma
// escolha depois de uma falha de rede usa a mesma chave, e o módulo devolve a resposta memorizada em vez de escolher de novo.
export const escolherFrete = (id, escolha, chave) => pedir(`/api/logistica/solicitacoes/${encodeURIComponent(id)}/selecionar-frete`,
  { method: 'POST', body: escolha, headers: { 'Idempotency-Key': chave } });

// Status da solicitação (§6.2): [texto, tom, explicação para o comprador].
export const STATUS_SOLICITACAO = {
  ABERTA: ['Aguardando cotações', 'info', 'As transportadoras estão cotando este frete. Atualize em alguns segundos.'],
  COTADA: ['Escolha o frete', 'warn', ''],
  SEM_COTACAO: ['Sem cotação', 'neutral', 'Nenhuma transportadora cotou este frete até agora.'],
  SELECIONADA: ['Frete escolhido', 'ok', ''],
  INDISPONIVEL: ['Frete indisponível', 'bad', 'Não houve transportadora para este frete. O módulo abre uma nova rodada de cotação.'],
  CANCELADA: ['Cancelada', 'bad', 'O pedido foi cancelado.'],
};
export const SELO = { MAIS_BARATA: 'Mais barata', MAIS_RAPIDA: 'Mais rápida', MAIS_PONTUAL: 'Mais pontual', RECOMENDADA_PELA_REGRA: 'Recomendada pela regra' };
// Cotação fora do status VALIDA aparece na comparação, mas não pode ser escolhida.
export const COTACAO_INVALIDA = { RECUSADA_TARDE: 'Chegou depois do prazo', VIAGEM_RECUSADA: 'A transportadora recusou a viagem' };
export const CRITERIO = { ESCOLHA_COMPRADOR: 'escolhida por você', AUTOMATICO_MENOR_PRECO: 'escolhida pela regra automática' };

// Pontualidade da transportadora (RN-26): sem entregas concluídas, sem histórico.
export function textoDesempenho(d) {
  if (!d?.entregas) return 'Sem histórico';
  const pct = d.pct_no_prazo == null ? '' : `${Math.round(d.pct_no_prazo * 100)}% no prazo em `;
  const atraso = d.atraso_medio_horas ? `; atraso médio de ${String(d.atraso_medio_horas).replace('.', ',')} h` : '';
  return `${pct}${d.entregas} ${d.entregas === 1 ? 'entrega' : 'entregas'}${atraso}`;
}

// Mensagens da lista, da comparação e da escolha (§7.1 e RN-12, RN-14, RN-15 e RN-16).
const ERROS_ESCOLHA = {
  FRETE_JA_ESCOLHIDO: 'O frete deste pedido já foi escolhido.',
  SEM_COTACAO_PARA_ESCOLHER: 'Ainda não há cotação para escolher.',
  SOLICITACAO_ENCERRADA: 'Esta solicitação de frete foi encerrada.',
  PRAZO_DE_ESCOLHA_ENCERRADO: 'O prazo para escolher terminou. O módulo escolhe pela regra automática.',
  COTACAO_NAO_ENCONTRADA: 'Esta cotação não existe mais. Atualize as cotações.',
};
export function mensagemFrete(e) {
  if (e.status === 401) return 'Sua sessão expirou. Saia e entre de novo.';
  if (e.codigo === 'CONTEXTO_NAO_SELECIONADO') return 'Nenhuma empresa selecionada nesta sessão. Saia e entre escolhendo a empresa.';
  if (e.status === 403) return 'Seu perfil não pode ver nem escolher fretes.';
  if (e.status === 404) return 'Solicitação de frete não encontrada para a sua empresa.';
  return 'O módulo de Logística não respondeu. Os dados reais estão indisponíveis agora.';
}
export const mensagemEscolha = (e) => ERROS_ESCOLHA[e.codigo] || mensagemFrete(e);

// ---------- Sino de notificações (ESP-LOG-001 API-17 a API-19, issue #20) ----------
// Só comprador e fornecedor têm notificações no módulo; a transportadora e o admin ficam com o sino de demonstração.
export const temSinoReal = (perfil) => perfil === 'comprador' || perfil === 'fornecedor';
// shortcut: lê só as 20 mais recentes; paginar se a central precisar mostrar o histórico inteiro.
export const listarNotificacoes = () => get('/notificacoes?page=1&size=20');
export const marcarNotificacao = (id, lida = true) => pedir(`/api/logistica/notificacoes/${encodeURIComponent(id)}`, { method: 'PATCH', body: { lida } });
// O módulo ignora o corpo; o repasse só aceita POST com JSON, então vai {}.
export const marcarTodasLidas = () => pedir('/api/logistica/notificacoes/marcar-todas-lidas', { method: 'POST', body: {} });
export const rotuloSino = (naoLidas) => (naoLidas > 0 ? `Notificações, ${naoLidas} não ${naoLidas === 1 ? 'lida' : 'lidas'}` : 'Notificações');
export const contadorSino = (naoLidas) => (naoLidas > 99 ? '99+' : naoLidas > 0 ? String(naoLidas) : '');

// ---------- Pedido → entrega (ESP-LOG-001 API-11, issue #20) ----------
export const lerEntregaDoPedido = (pedidoId) => get(`/pedidos/${encodeURIComponent(pedidoId)}/entrega`);
export function situacaoEntregaPedido(e) {
  if (e.codigo === 'ENTREGA_NAO_ENCONTRADA' || e.status === 404) return 'Ainda não há entrega deste pedido no módulo de Logística: o frete não foi escolhido.';
  return mensagemFrete(e);
}

// ---------- Ocorrências e documentos da entrega (ESP-LOG-001 API-15 e API-16, issue #20 item 6) ----------
export const reportarOcorrencia = (id, corpo) => pedir(`/api/logistica/entregas/${encodeURIComponent(id)}/ocorrencias`, { method: 'POST', body: corpo });
export function mensagemOcorrencia(e) {
  if (e.codigo === 'ENTREGA_ENCERRADA') return 'Esta entrega foi cancelada ou recusada: não aceita mais ocorrências.';
  if (e.codigo === 'DADOS_INVALIDOS') return 'O módulo recusou os dados da ocorrência. Confira o tipo e a descrição (1 a 500 caracteres).';
  return mensagemErro(e);
}
export const DOCUMENTOS = [['cte', 'CT-e'], ['romaneio', 'Romaneio de carga'], ['nota-fiscal', 'Nota fiscal'], ['comprovante-coleta', 'Comprovante de coleta']];
// O PDF vem pelo repasse com o cookie de sessão; erro chega em JSON e vira ErroLogistica.
export async function baixarDocumento(id, tipo) {
  let r;
  try { r = await fetch(`/api/logistica/entregas/${encodeURIComponent(id)}/documentos/${tipo}`, { cache: 'no-store' }); } catch { throw new ErroLogistica(0, null); }
  if (!r.ok) throw new ErroLogistica(r.status, await r.json().catch(() => null));
  return r.blob();
}
export function mensagemDocumento(e) {
  if (e.codigo === 'DOCUMENTO_INDISPONIVEL') return 'O comprovante de coleta só existe depois que a carga é coletada.';
  return mensagemErro(e);
}

// ---------- Ranking (ESP-TRP-001 API-06, issue #20 item 6) ----------
// shortcut: lê só as 50 primeiras; o grupo 5 tem 6 transportadoras. Paginar se passar disso.
export const listarRanking = (tipo) => pedir(`/api/transportadoras/ranking?page=1&size=50${tipo ? `&tipoCarga=${encodeURIComponent(tipo)}` : ''}`);

// ---------- Frota da transportadora (ESP-TRP-001 API-05 e API-10 a API-17, issue #20 item 6) ----------
const frota = (tid, tipo, id) => `/api/transportadoras/${encodeURIComponent(tid)}/${tipo}${id ? `/${encodeURIComponent(id)}` : ''}`;
export const minhaTransportadora = () => pedir('/api/transportadoras/minha');
// tipo: 'motoristas' ou 'veiculos'. Lista paginada (ESP-TRP-001 1.11), padrão 10 por página.
// shortcut: lê só a primeira página de 100 (o máximo); paginar quando uma frota passar disso.
export const listarFrota = (tid, tipo) => pedir(`${frota(tid, tipo)}?page=1&size=100`);
export const salvarFrota = (tid, tipo, id, corpo) => pedir(frota(tid, tipo, id), { method: id ? 'PUT' : 'POST', body: corpo });
export const desativarFrota = (tid, tipo, id) => pedir(frota(tid, tipo, id), { method: 'DELETE' });
export const CATEGORIAS_CNH = ['B', 'C', 'D', 'E'];

// Regras da §5 da ESP-TRP-001 (Motorista e Veiculo); o módulo valida de novo e responde 422.
export function validarMotorista(f) {
  const errors = {}, nome = String(f.nome ?? '').trim(), tel = String(f.telefone ?? '').trim(), cnh = String(f.cnhNumero ?? '').trim();
  if (nome.length < 3 || nome.length > 200) errors.nome = 'Informe o nome (3 a 200 caracteres).';
  if (tel.length > 30) errors.telefone = 'O telefone tem no máximo 30 caracteres.';
  if (!/^\d{11}$/.test(cnh)) errors.cnhNumero = 'A CNH tem 11 dígitos, só números.';
  if (!CATEGORIAS_CNH.includes(f.cnhCategoria)) errors.cnhCategoria = 'Escolha a categoria da CNH (B, C, D ou E).';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.cnhValidade || '')) errors.cnhValidade = 'Informe a validade da CNH.';
  const valid = !Object.keys(errors).length;
  return { errors, valid, corpo: valid ? { nome, telefone: tel || null, cnhNumero: cnh, cnhCategoria: f.cnhCategoria, cnhValidade: f.cnhValidade } : null };
}
export function validarVeiculo(f) {
  const errors = {}, placa = String(f.placa ?? '').trim().toUpperCase().replace('-', ''), tipo = String(f.tipo ?? '').trim();
  const c = parseDecimal(f.capacidadeKg, 3), cap = c.ok ? c.value / 1000 : NaN, tiposCarga = Object.keys(TIPO_CARGA).filter((t) => f[`carga_${t}`]);
  if (!/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(placa)) errors.placa = 'Placa no padrão ABC1D23 ou ABC1234.';
  if (tipo.length < 2 || tipo.length > 30) errors.tipo = 'Informe o tipo do veículo (2 a 30 caracteres).';
  if (!(cap > 0 && cap <= 80000)) errors.capacidadeKg = 'Capacidade maior que zero e até 80.000 kg.';
  if (!tiposCarga.length) errors.tiposCarga = 'Marque ao menos um tipo de carga.';
  if (!CATEGORIAS_CNH.includes(f.categoriaCnhExigida)) errors.categoriaCnhExigida = 'Escolha a categoria de CNH exigida.';
  const valid = !Object.keys(errors).length;
  return { errors, valid, corpo: valid ? { placa, tipo, capacidadeKg: cap, tiposCarga, categoriaCnhExigida: f.categoriaCnhExigida } : null };
}
const ERROS_FROTA = {
  MOTORISTA_DUPLICADO: 'Já existe um motorista com esta CNH na sua transportadora (contando os desativados).',
  PLACA_DUPLICADA: 'Esta placa já está cadastrada no módulo (contando veículos desativados e de outras transportadoras).',
  MOTORISTA_EM_VIAGEM: 'Este motorista está em viagem: desative depois da entrega.',
  VEICULO_EM_VIAGEM: 'Este veículo está em viagem: desative depois da entrega.',
  OUTRA_TRANSPORTADORA: 'Esta frota é de outra transportadora.',
  MOTORISTA_NAO_ENCONTRADO: 'Motorista não encontrado. Atualize a lista.',
  VEICULO_NAO_ENCONTRADO: 'Veículo não encontrado. Atualize a lista.',
  DADOS_INVALIDOS: 'O módulo recusou os dados. Confira os campos.',
};
export const mensagemFrota = (e) => ERROS_FROTA[e.codigo] || mensagemTransportadora(e);
