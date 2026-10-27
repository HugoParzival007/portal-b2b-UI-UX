export const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
export const money = cents => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(cents) / 100);
export const quantity = value => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(value);
export function decimal(value, digits) {
  const text = String(value ?? '').trim().replace(',', '.');
  if (!new RegExp(`^\\d+(?:\\.\\d{1,${digits}})?$`).test(text)) return null;
  const [whole, fraction = ''] = text.split('.');
  const result = Number(whole) * 10 ** digits + Number(fraction.padEnd(digits, '0'));
  return Number.isSafeInteger(result) ? result : null;
}
export function lineTotal(milli, cents) {
  if (!Number.isSafeInteger(milli) || !Number.isSafeInteger(cents) || milli < 0 || cents < 0) throw Error('Inteiros não negativos obrigatórios');
  const rounded = (BigInt(milli) * BigInt(cents) + 500n) / 1000n;
  if (rounded > BigInt(Number.MAX_SAFE_INTEGER)) throw Error('Valor fora do limite demonstrativo');
  return Number(rounded);
}
export function orderTotals(items, freight) {
  const lines = items.map(i => lineTotal(i.qtd_milesimos, i.preco_centavos));
  const subtotal = lines.reduce((sum, cents) => sum + cents, 0);
  return { lines, subtotal, freight, total: subtotal + freight };
}
export const civilDay = timestamp => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(timestamp));
export function dateLabel(value, time = false) {
  if (!value) return 'Não informado';
  const d = value.length === 10 ? new Date(`${value}T12:00:00-03:00`) : new Date(value);
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}) }).format(d);
}
export function relative(value, now) {
  const seconds = Math.round((new Date(value) - new Date(now)) / 1000);
  const magnitude = Math.abs(seconds);
  if (magnitude < 60) return seconds === 0 ? 'agora no cenário' : new Intl.RelativeTimeFormat('pt-BR', { numeric: 'always' }).format(seconds, 'second');
  const unit = magnitude >= 86400 ? 'day' : magnitude >= 3600 ? 'hour' : 'minute';
  const divisor = unit === 'day' ? 86400 : unit === 'hour' ? 3600 : 60;
  return new Intl.RelativeTimeFormat('pt-BR', { numeric: 'always' }).format(Math.round(seconds / divisor), unit);
}
export function stockMetrics(items) {
  return { active: items.filter(i => i.status === 'Ativo').length, stock: items.reduce((s, i) => s + (i.unidade === 'kg' ? i.qtd_t / 1000 : i.unidade === 't' ? i.qtd_t : 0), 0), negotiating: items.filter(i => i.status === 'Em negociação').length, low: items.filter(i => (i.unidade === 'kg' ? i.qtd_t / 1000 : i.unidade === 't' ? i.qtd_t : Infinity) < 500).length };
}
export function filterSupplies(items, filters) {
  const q = normalize(filters.search);
  return items.filter(i => (!q || normalize(`${i.produto} ${i.categoria} ${i.origem}`).includes(q)) && (!filters.category || i.categoria === filters.category) && (!filters.status || i.status === filters.status));
}
export function filterLoads(items, filters) {
  return items.filter(i => ['origem', 'destino', 'carga'].every(k => !filters[k] || normalize(i[k]).includes(normalize(filters[k]))) && (!filters.coleta || i.coleta === filters.coleta)).sort((a, b) => b.coleta.localeCompare(a.coleta) || a.id.localeCompare(b.id));
}
export function validateSupply(data) {
  const errors = {};
  if (!data.produto?.trim()) errors.produto = 'Informe o produto.';
  if (!(decimal(data.quantidade, 3) > 0)) errors.quantidade = 'Quantidade deve ser positiva, com até três casas decimais.';
  if (!['t', 'kg', 'un'].includes(data.unidade)) errors.unidade = 'Selecione a unidade.';
  if (!(decimal(data.preco, 2) > 0)) errors.preco = 'Preço deve ser positivo, com até duas casas decimais.';
  if (!data.origem?.trim()) errors.origem = 'Informe a origem.';
  return errors;
}
export function validDate(value) { return /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(Date.parse(value)) && new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value; }
export function validateDemand(data, step, now) {
  const errors = {};
  if (step === 1 || step === 3) {
    if (!data.produto?.trim()) errors.produto = 'Informe o produto ou serviço.';
    if (!(decimal(data.quantidade, 3) > 0)) errors.quantidade = 'Quantidade deve ser positiva, com até três casas decimais.';
    if (!['t', 'kg', 'un'].includes(data.unidade)) errors.unidade = 'Selecione a unidade.';
    if (!data.local?.trim()) errors.local = 'Informe o local de entrega.';
    if (!validDate(data.data) || data.data < civilDay(now)) errors.data = 'Data necessária não pode ser anterior ao relógio do cenário.';
  }
  if ((step === 2 || step === 3) && data.tipo === 'recorrente') {
    if (!['semanal', 'quinzenal', 'mensal'].includes(data.frequencia)) errors.frequencia = 'Selecione a frequência.';
    if (!validDate(data.fim)) errors.fim = 'Informe a data final.';
    else if (data.fim < data.data) errors.fim = 'Data final não pode anteceder a primeira entrega.';
  }
  return errors;
}
export function validateQuote(data, load, now) {
  const errors = {};
  if (!load) errors.carga = 'Selecione uma carga antes de enviar.';
  if (!(decimal(data.valor, 2) > 0)) errors.valor = 'Valor deve ser positivo, com até duas casas decimais.';
  if (!validDate(data.entrega)) errors.entrega = 'Informe a data estimada de entrega.';
  else if (load && data.entrega < load.coleta) errors.entrega = 'Entrega não pode anteceder a coleta.';
  else if (load && data.entrega > load.prazo) errors.entrega = 'Entrega não pode exceder o prazo da carga.';
  if (!validDate(data.validade) || data.validade < civilDay(now)) errors.validade = 'Validade não pode ser anterior ao relógio do cenário.';
  if ((data.observacoes || '').length > 500) errors.observacoes = 'Observações devem ter no máximo 500 caracteres.';
  return errors;
}
export function validateCounter(data) {
  const errors = {};
  if (!(decimal(data.valor, 2) > 0)) errors.valor = 'Valor deve ser positivo, com até duas casas decimais.';
  if (!/^\d+$/.test(data.prazo || '') || !Number.isSafeInteger(Number(data.prazo)) || Number(data.prazo) <= 0) errors.prazo = 'Prazo deve ser um número inteiro positivo de dias.';
  if ((data.mensagem || '').length > 500) errors.mensagem = 'Mensagem deve ter no máximo 500 caracteres.';
  return errors;
}
export function validateIncident(data) {
  const errors = {};
  if (!data.tipo?.trim()) errors.tipo = 'Selecione o tipo de ocorrência.';
  if (!(data.descricao || '').trim() || (data.descricao || '').length > 500) errors.descricao = 'Descrição deve ter de 1 a 500 caracteres.';
  return errors;
}
export const isExpired = (expiresAt, now) => new Date(now).getTime() >= new Date(expiresAt).getTime();
