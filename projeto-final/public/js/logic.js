// Regras puras do demo (sem DOM). Usadas pela interface e pelos testes (node --test).
// Dinheiro sempre em centavos inteiros; quantidade em milésimos inteiros (DADOS-01).

export const TZ_OFFSET_MIN = -180; // America/Sao_Paulo em 2025 (sem horário de verão), -03:00

// ---------- Texto ----------
export function normalize(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '');
}

export function matchesText(haystack, needle) {
  const n = normalize(needle);
  if (!n) return true;
  return normalize(haystack).includes(n);
}

// ---------- Números ----------
// Converte texto pt-BR em inteiro escalado (10^maxDec). Retorna {ok, value} ou {ok:false, error}.
// Aceita "2", "2,5", "2.000,125", "1234.5". Vírgula é decimal; pontos em grupos de 3 são milhar.
export function parseDecimal(input, maxDec) {
  const raw = String(input ?? '').trim();
  if (raw === '') return { ok: false, error: 'vazio' };
  let s = raw.replace(/\s/g, '');
  if (/^-/.test(s)) {
    const r = parseDecimal(s.slice(1), maxDec);
    return r.ok ? { ok: true, value: -r.value } : r;
  }
  if (s.includes(',')) {
    if (!/^(\d{1,3}(\.\d{3})+|\d+),\d*$/.test(s)) return { ok: false, error: 'formato' };
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '');
  } else if (!/^\d+(\.\d*)?$/.test(s)) {
    return { ok: false, error: 'formato' };
  }
  const [int, dec = ''] = s.split('.');
  if (dec.length > maxDec) return { ok: false, error: 'casas' };
  const scale = 10 ** maxDec;
  return { ok: true, value: Number(int) * scale + Number((dec + '0'.repeat(maxDec)).slice(0, maxDec) || 0) };
}

// Total de linha: quantidade (milésimos) x preço (centavos), arredondamento half-up para o centavo.
export function lineTotalCents(qtdMilesimos, precoCentavos) {
  const p = BigInt(qtdMilesimos) * BigInt(precoCentavos);
  return Number((p + 500n) / 1000n);
}

// Soma subtotais arredondados dos produtos e depois o frete, uma única vez.
export function orderTotals(itens, freteCentavos) {
  const linhas = itens.map((i) => lineTotalCents(i.qtd_milesimos, i.preco_centavos));
  const subtotal = linhas.reduce((a, b) => a + b, 0);
  return { linhas, subtotal, frete: freteCentavos, total: subtotal + freteCentavos };
}

export function formatInt(n) {
  const neg = n < 0;
  const s = String(Math.abs(Math.trunc(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '-' : '') + s;
}

export function formatBRL(cents) {
  const neg = cents < 0;
  const abs = Math.abs(cents);
  const int = Math.floor(abs / 100);
  const dec = String(abs % 100).padStart(2, '0');
  return `${neg ? '-' : ''}R$ ${formatInt(int)},${dec}`;
}

export function formatQty(milesimos) {
  const int = Math.floor(milesimos / 1000);
  const dec = String(milesimos % 1000).padStart(3, '0').replace(/0+$/, '');
  return formatInt(int) + (dec ? ',' + dec : '');
}

// ---------- Datas (sempre no fuso do cenário) ----------
export function parseISO(iso) {
  // "YYYY-MM-DD" é dia civil em São Paulo (meia-noite -03:00); timestamps já trazem offset.
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return Date.parse(iso + 'T00:00:00-03:00');
  return Date.parse(iso);
}

function spParts(ms) {
  const d = new Date(ms + TZ_OFFSET_MIN * 60000);
  return {
    y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(),
    h: d.getUTCHours(), min: d.getUTCMinutes(), s: d.getUTCSeconds(),
  };
}
const p2 = (n) => String(n).padStart(2, '0');

export function formatDate(isoOrMs) {
  const ms = typeof isoOrMs === 'number' ? isoOrMs : parseISO(isoOrMs);
  const p = spParts(ms);
  return `${p2(p.d)}/${p2(p.m)}/${p.y}`;
}
export function formatDateTime(isoOrMs) {
  const ms = typeof isoOrMs === 'number' ? isoOrMs : parseISO(isoOrMs);
  const p = spParts(ms);
  return `${p2(p.d)}/${p2(p.m)}/${p.y} ${p2(p.h)}:${p2(p.min)}`;
}
// Dia civil (YYYY-MM-DD) em São Paulo para um instante.
export function spDay(ms) {
  const p = spParts(ms);
  return `${p.y}-${p2(p.m)}-${p2(p.d)}`;
}

export function relativeTime(targetMs, nowMs) {
  const diff = targetMs - nowMs;
  const abs = Math.abs(diff);
  const min = Math.round(abs / 60000);
  const h = Math.round(abs / 3600000);
  const d = Math.round(abs / 86400000);
  let t;
  if (min < 1) return 'agora';
  if (min < 60) t = `${min} ${min === 1 ? 'minuto' : 'minutos'}`;
  else if (h < 24) t = `${h} ${h === 1 ? 'hora' : 'horas'}`;
  else t = `${d} ${d === 1 ? 'dia' : 'dias'}`;
  return diff < 0 ? `há ${t}` : `em ${t}`;
}

export function countdown(nowMs, expMs) {
  const ms = Math.max(0, expMs - nowMs);
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return { ms, expired: nowMs >= expMs, text: `${p2(h)}h ${p2(m)}min ${p2(sec)}s` };
}

// ---------- Dashboard ----------
export function kpiVariation(atual, anterior) {
  return Math.round(((atual - anterior) / anterior) * 100);
}
export function sortByDateDesc(list, key = 'data') {
  return [...list].sort((a, b) => parseISO(b[key]) - parseISO(a[key]));
}

// ---------- Fornecimentos ----------
export const LIMITE_BAIXO_ESTOQUE_T = 500;
// Converte item para milésimos de tonelada (regra de estoque proposta: kg / 1000).
export function itemTonsMilesimos(item) {
  return item.unidade === 'kg' ? Math.round(item.qtd_milesimos / 1000) : item.qtd_milesimos;
}
export function fornecimentoFromFixture(f) {
  return { ...f, qtd_milesimos: f.qtd_t * 1000 };
}
export function fornecimentoKpis(items) {
  let ativos = 0, estoque = 0, negociacao = 0, baixo = 0;
  for (const it of items) {
    const t = itemTonsMilesimos(it);
    if (it.status === 'Ativo') ativos++;
    if (it.status === 'Em negociação') negociacao++;
    estoque += t;
    if (t < LIMITE_BAIXO_ESTOQUE_T * 1000) baixo++;
  }
  return { ativos, estoqueMilesimos: estoque, negociacao, baixo };
}
export function filterFornecimentos(items, { q = '', categoria = '', status = '' } = {}) {
  return items.filter((it) =>
    (!q || matchesText(it.produto, q) || matchesText(it.categoria, q) || matchesText(it.origem, q)) &&
    (!categoria || it.categoria === categoria) &&
    (!status || it.status === status));
}
export function paginate(list, page, size = 10) {
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const p = Math.min(Math.max(1, page), pages);
  const start = total === 0 ? 0 : (p - 1) * size + 1;
  const end = Math.min(total, p * size);
  return { page: p, pages, total, start, end, items: list.slice((p - 1) * size, p * size), hasPrev: p > 1, hasNext: p < pages };
}

const req = (v) => String(v ?? '').trim() !== '';

export function validateFornecimento(f) {
  const errors = {};
  if (!req(f.produto)) errors.produto = 'Informe o produto.';
  const q = parseDecimal(f.quantidade, 3);
  if (!q.ok) errors.quantidade = q.error === 'vazio' ? 'Informe a quantidade.' : q.error === 'casas' ? 'Quantidade aceita no máximo 3 casas decimais.' : 'Quantidade inválida. Use números, com vírgula para decimais.';
  else if (q.value <= 0) errors.quantidade = 'Quantidade deve ser maior que zero.';
  if (!['t', 'kg'].includes(f.unidade)) errors.unidade = 'Selecione a unidade.';
  const p = parseDecimal(f.preco, 2);
  if (!p.ok) errors.preco = p.error === 'vazio' ? 'Informe o preço unitário.' : p.error === 'casas' ? 'Preço aceita no máximo 2 casas decimais.' : 'Preço inválido. Use números, com vírgula para centavos.';
  else if (p.value <= 0) errors.preco = 'Preço deve ser maior que zero.';
  if (!req(f.origem)) errors.origem = 'Informe a origem.';
  return { errors, valid: Object.keys(errors).length === 0, qtd_milesimos: q.ok ? q.value : null, preco_centavos: p.ok ? p.value : null };
}

// ---------- Demanda ----------
export function validateDemandaInfo(f, refDay) {
  const errors = {};
  if (!req(f.produto)) errors.produto = 'Informe o produto ou serviço.';
  const q = parseDecimal(f.quantidade, 3);
  if (!q.ok) errors.quantidade = q.error === 'vazio' ? 'Informe a quantidade.' : q.error === 'casas' ? 'Quantidade aceita no máximo 3 casas decimais.' : 'Quantidade inválida. Use números, com vírgula para decimais.';
  else if (q.value <= 0) errors.quantidade = 'Quantidade deve ser positiva.';
  if (!['t', 'kg', 'un'].includes(f.unidade)) errors.unidade = 'Selecione a unidade (t, kg ou un).';
  if (!req(f.local)) errors.local = 'Informe o local de entrega.';
  if (!req(f.data)) errors.data = 'Informe a data necessária.';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(f.data)) errors.data = 'Data inválida.';
  else if (f.data < refDay) errors.data = `A data não pode ser anterior a ${formatDate(refDay)} (relógio do cenário).`;
  if (!['unica', 'recorrente'].includes(f.tipo)) errors.tipo = 'Escolha o tipo de demanda.';
  return { errors, valid: Object.keys(errors).length === 0, quantidade_milesimos: q.ok ? q.value : null };
}
export function validateRecorrencia(f) {
  const errors = {};
  if (!['semanal', 'quinzenal', 'mensal'].includes(f.frequencia)) errors.frequencia = 'Selecione a frequência.';
  if (!req(f.fim)) errors.fim = 'Informe a data final.';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(f.fim)) errors.fim = 'Data final inválida.';
  else if (req(f.data) && f.fim < f.data) errors.fim = 'Data final não pode anteceder a primeira entrega.';
  return { errors, valid: Object.keys(errors).length === 0 };
}
export function demandaPayload(f) {
  const q = parseDecimal(f.quantidade, 3);
  const base = { produto: f.produto.trim(), quantidade_milesimos: q.value, unidade: f.unidade, local: f.local.trim(), data: f.data, tipo: f.tipo };
  if (f.tipo === 'recorrente') base.recorrencia = { frequencia: f.frequencia, fim: f.fim, quantidade_por_ocorrencia: true };
  return base;
}

// ---------- Negociação ----------
export function sortPropostas(list, dir = 'asc') {
  return [...list].sort((a, b) => (dir === 'asc' ? a.total_centavos - b.total_centavos : b.total_centavos - a.total_centavos) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
export function validateContraproposta(f) {
  const errors = {};
  const v = parseDecimal(f.valor, 2);
  if (!v.ok) errors.valor = v.error === 'vazio' ? 'Informe o valor.' : v.error === 'casas' ? 'Valor aceita no máximo 2 casas decimais.' : 'Valor inválido.';
  else if (v.value <= 0) errors.valor = 'Valor deve ser positivo.';
  const pz = String(f.prazo ?? '').trim();
  if (pz === '') errors.prazo = 'Informe o prazo em dias.';
  else if (!/^\d+$/.test(pz) || Number(pz) <= 0) errors.prazo = 'Prazo deve ser um número inteiro de dias, maior que zero.';
  if (String(f.mensagem ?? '').length > 500) errors.mensagem = `Mensagem tem ${String(f.mensagem).length} caracteres; o limite é 500.`;
  return { errors, valid: Object.keys(errors).length === 0, valor_centavos: v.ok ? v.value : null };
}

// ---------- Fretes ----------
export function sortCargas(list) {
  return [...list].sort((a, b) => (a.coleta < b.coleta ? 1 : a.coleta > b.coleta ? -1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
export function filterCargas(list, { origem = '', destino = '', carga = '', data = '' } = {}) {
  return list.filter((c) => matchesText(c.origem, origem) && matchesText(c.destino, destino) && matchesText(c.carga, carga) && (!data || c.coleta === data));
}
export function validateCotacao(f, carga, refDay) {
  const errors = {};
  const v = parseDecimal(f.valor, 2);
  if (!v.ok) errors.valor = v.error === 'vazio' ? 'Informe o valor do frete.' : v.error === 'casas' ? 'Valor aceita no máximo 2 casas decimais.' : 'Valor inválido.';
  else if (v.value <= 0) errors.valor = 'Valor do frete deve ser maior que zero.';
  if (!req(f.entrega)) errors.entrega = 'Informe a data estimada de entrega.';
  else if (carga && f.entrega < carga.coleta) errors.entrega = `Entrega estimada não pode ser anterior à coleta (${formatDate(carga.coleta)}).`;
  else if (carga && f.entrega > carga.prazo) errors.entrega = `Entrega estimada não pode exceder o prazo da carga (${formatDate(carga.prazo)}).`;
  if (!req(f.validade)) errors.validade = 'Informe a validade da proposta.';
  else if (f.validade < refDay) errors.validade = `Validade não pode ser anterior a ${formatDate(refDay)} (relógio do cenário).`;
  const obs = String(f.observacoes ?? '');
  if (obs.length > 500) errors.observacoes = `Observações têm ${obs.length} caracteres; o limite é 500.`;
  return { errors, valid: Object.keys(errors).length === 0, valor_centavos: v.ok ? v.value : null };
}

// ---------- Ocorrência ----------
export function validateOcorrencia(f) {
  const errors = {};
  if (!req(f.tipo)) errors.tipo = 'Selecione o tipo de ocorrência.';
  const d = String(f.descricao ?? '');
  if (d.trim() === '') errors.descricao = 'Descreva a ocorrência (1 a 500 caracteres).';
  else if (d.length > 500) errors.descricao = `Descrição tem ${d.length} caracteres; o limite é 500.`;
  return { errors, valid: Object.keys(errors).length === 0 };
}

// ---------- IDs demo ----------
export function demoId(prefix, n) {
  return `DEMO-${prefix}-${String(n).padStart(3, '0')}`;
}
