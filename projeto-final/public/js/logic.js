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

// ---------- Fornecimentos (ESP-FRN-001 API-04/06/07; catálogo da ESP-PRD-001 API-06) ----------
export const CATEGORIA_LABEL = { GRAOS: 'Grãos', INSUMOS: 'Insumos', SUBPRODUTOS: 'Subprodutos', LATICINIOS: 'Laticínios', CARNES: 'Carnes', HORTIFRUTI: 'Hortifrúti', BEBIDAS: 'Bebidas', OUTROS: 'Outros' };
export const UNIDADE_LABEL = { KG: 'kg', TON: 't', UN: 'un', CX: 'cx', L: 'L' };
export const TIPO_TRANSPORTE_LABEL = { GRANEL: 'Granel', REFRIGERADO: 'Refrigerado', CARGA_SECA: 'Carga seca', PERIGOSO: 'Perigoso' };
export const UFS_IBGE = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];
const MAX_DECIMAL_CENT = 999999999999; // 9999999999.99 da API, em centésimos
export const MAX_INT32 = 2147483647;

// Item da API (resposta da API-04/05/06) -> item da tela (centavos, milésimos e dados do produto do catálogo).
export function fornecimentoFromApi(f, produtos) {
  const pid = f.produto_id;
  const p = produtos.find((x) => (x.produto_id ?? x.id) === pid);
  return {
    id: f.fornecimento_id ?? f.id, produto_id: pid, produto: p ? p.nome : (f.produto_nome || pid), categoria: p ? p.categoria : (f.categoria || ''),
    unidade: f.unidade ?? p?.unidade ?? '', preco_centavos: Math.round(Number(f.preco ?? 0) * 100), qtd_milesimos: Math.round(Number(f.quantidade_disponivel ?? 0) * 1000),
    origem: { cidade: f.origem?.cidade || '', uf: f.origem?.uf || '' }, atualizado_em: f.atualizado_em,
  };
}
export const origemTexto = (o) => (o?.cidade && o?.uf ? `${o.cidade}/${o.uf}` : '—');
// Estoque em toneladas só soma produtos em TON e KG; UN, CX e L não convertem para peso aqui.
// Na vitrine = disponível e preço maiores que zero (mesma regra do Mercado); preço 0 com estoque conta em semPreco.
export function fornecimentoKpis(items) {
  let disponiveis = 0, semPreco = 0, zeradas = 0, estoque = 0;
  for (const it of items) {
    if (it.qtd_milesimos <= 0) zeradas++; else if (it.preco_centavos > 0) disponiveis++; else semPreco++;
    if (it.unidade === 'TON') estoque += it.qtd_milesimos;
    if (it.unidade === 'KG') estoque += Math.round(it.qtd_milesimos / 1000);
  }
  return { disponiveis, semPreco, zeradas, estoqueMilesimos: estoque };
}
export function filterFornecimentos(items, { q = '', categoria = '' } = {}) {
  return items.filter((it) =>
    (!q || matchesText(it.produto, q) || matchesText(CATEGORIA_LABEL[it.categoria] || '', q) || matchesText(origemTexto(it.origem), q)) &&
    (!categoria || it.categoria === categoria));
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

// Decimal da API: até 2 casas, de 0 a 9999999999.99. Devolve { cent } ou { error }.
function decimalApi(input, nome, { min = 0, vazio } = {}) {
  const r = parseDecimal(input, 2);
  if (!r.ok) return { error: r.error === 'vazio' ? vazio : r.error === 'casas' ? `${nome} aceita no máximo 2 casas decimais.` : `${nome} inválido(a). Use números, com vírgula para decimais.` };
  if (r.value < min) return { error: min > 0 ? `${nome} deve ser maior que zero.` : `${nome} não pode ser negativo(a).` };
  if (r.value > MAX_DECIMAL_CENT) return { error: `${nome} aceita no máximo 9.999.999.999,99.` };
  return { cent: r.value };
}

// Inteiro da API: 0 casas decimais, entre min e max (padrão 2147483647). Devolve { value } ou { error }.
function intApi(input, nome, { min = 0, max = MAX_INT32, vazio } = {}) {
  const r = parseDecimal(input, 0);
  if (!r.ok) return { error: r.error === 'vazio' ? vazio : r.error === 'casas' ? `${nome} deve ser um número inteiro (sem casas decimais).` : `${nome} inválido(a). Use apenas números inteiros.` };
  if (r.value < min) return { error: min >= 1 ? `${nome} deve ser um inteiro maior ou igual a ${min}.` : `${nome} não pode ser negativo(a).` };
  if (r.value > max) return { error: `${nome} aceita no máximo ${formatInt(max)}.` };
  return { value: r.value };
}

// Formulário de produto (ESP-PRD-001 POST/PUT /api/v1/produtos).
export function validateProduto(f) {
  const errors = {};
  const nome = String(f.nome ?? '').trim();
  if (nome.length < 2 || nome.length > 150) errors.nome = 'Informe o nome do produto (2 a 150 caracteres).';
  if (!Object.hasOwn(CATEGORIA_LABEL, f.categoria)) errors.categoria = 'Selecione a categoria.';
  if (!Object.hasOwn(UNIDADE_LABEL, f.unidade)) errors.unidade = 'Selecione a unidade.';
  if (!Object.hasOwn(TIPO_TRANSPORTE_LABEL, f.tipo_transporte)) errors.tipo_transporte = 'Selecione o tipo de transporte.';
  let peso = null;
  if (req(f.peso_unitario_kg)) {
    const p = parseDecimal(f.peso_unitario_kg, 3);
    if (!p.ok) errors.peso_unitario_kg = p.error === 'casas' ? 'Peso unitário aceita no máximo 3 casas decimais.' : 'Peso unitário inválido. Use números, com vírgula para decimais.';
    else if (p.value <= 0) errors.peso_unitario_kg = 'Peso unitário deve ser maior que zero.';
    else peso = p.value / 1000;
  }
  const valid = Object.keys(errors).length === 0;
  return {
    errors, valid,
    corpo: valid ? { nome, categoria: f.categoria, unidade: f.unidade, tipo_transporte: f.tipo_transporte, peso_unitario_kg: peso } : null,
  };
}

// Formulário de novo fornecimento -> { errors, valid, corpo } com o corpo exato da API-04.
// Quantidade disponível é inteiro 0..2147483647 (0 é aceito no cadastro; apenas não aparece na vitrine).
// Cidade aceita 1..100 caracteres. Com origemOpcional=true, origem vazia é omitida (API usa o endereço da empresa ou responde 422 EMPRESA_SEM_ENDERECO).
export function validateFornecimento(f, produtos, { origemOpcional = false } = {}) {
  const errors = {};
  const produto = produtos.find((p) => (p.produto_id ?? p.id) === f.produto_id);
  if (!produto) errors.produto_id = 'Selecione o produto na lista.';
  const q = intApi(f.quantidade, 'Quantidade', { min: 0, vazio: 'Informe a quantidade.' });
  if (q.error) errors.quantidade = q.error;
  const p = decimalApi(f.preco, 'Preço', { vazio: 'Informe o preço unitário.' });
  if (p.error) errors.preco = p.error;
  const cidade = String(f.cidade ?? '').trim();
  const uf = String(f.uf ?? '').trim();
  const temOrigem = cidade !== '' || uf !== '';
  if (!origemOpcional || temOrigem) {
    if (!cidade) errors.cidade = 'Informe a cidade de origem.';
    else if (cidade.length > 100) errors.cidade = 'A cidade deve ter até 100 caracteres.';
    if (!UFS_IBGE.includes(uf)) errors.uf = 'Selecione a UF.';
  }
  const valid = Object.keys(errors).length === 0;
  return {
    errors, valid,
    corpo: valid ? {
      produto_id: produto.produto_id ?? produto.id,
      preco: p.cent / 100,
      quantidade_disponivel: q.value,
      ...(temOrigem ? { origem: { cidade, uf } } : {}),
    } : null,
  };
}

// Alteração da oferta (API-07): novo preço e/ou reposição (inteiro 1..2147483647). Encerrar vai sozinho como { encerrar: true }.
export function validateAlteracao(f, item) {
  const errors = {};
  const corpo = {};
  if (req(f.preco)) {
    const p = decimalApi(f.preco, 'Preço');
    if (p.error) errors.preco = p.error; else corpo.preco = p.cent / 100;
  }
  if (req(f.repor)) {
    const r = intApi(f.repor, 'Reposição', { min: 1 });
    if (r.error) errors.repor = r.error;
    else if (Math.round((item?.qtd_milesimos || 0) / 1000) + r.value > MAX_INT32) errors.repor = `Com a reposição, o disponível passaria de ${formatInt(MAX_INT32)}.`;
    else corpo.repor = r.value;
  }
  if (!Object.keys(errors).length && !Object.keys(corpo).length) errors.preco = 'Informe um novo preço ou uma quantidade para repor.';
  const valid = Object.keys(errors).length === 0;
  return { errors, valid, corpo: valid ? corpo : null };
}

// Aplica o corpo da API-07 ao item da tela (mesmo efeito da resposta 200).
export function aplicarAlteracao(item, corpo, atualizadoEm) {
  const n = { ...item, atualizado_em: atualizadoEm };
  if (corpo.encerrar) n.qtd_milesimos = 0;
  if (corpo.preco != null) n.preco_centavos = Math.round(corpo.preco * 100);
  if (corpo.repor != null) n.qtd_milesimos += Math.round(corpo.repor * 1000);
  return n;
}

// Extração e mensagens amigáveis para erros RFC 7807 de Produtos e Fornecimentos.
export function codigoProblema(data) {
  if (!data || typeof data !== 'object') return '';
  if (data.codigo) return String(data.codigo);
  if (data.code) return String(data.code);
  if (typeof data.type === 'string' && data.type !== 'about:blank') {
    const seg = data.type.split(/[/:]/).pop();
    if (seg) return seg;
  }
  return '';
}

const ERROS_RFC7807 = {
  PRODUTO_COM_MOVIMENTACAO: 'Este produto já possui movimentação ou oferta vinculada e não pode ser excluído ou alterado.',
  EMPRESA_NAO_CADASTRADA: 'Sua empresa ainda não está cadastrada para esta operação. Conclua o cadastro da empresa antes de continuar.',
  EMPRESA_SEM_ENDERECO: 'Sua empresa ainda não possui endereço principal cadastrado. Informe a cidade e a UF de origem para esta oferta.',
  PRODUTO_INEXISTENTE: 'O produto selecionado não existe no catálogo. Atualize a lista e tente novamente.',
  CONTEXTO_NAO_SELECIONADO: 'Nenhuma empresa selecionada nesta sessão. Saia e entre escolhendo uma empresa.',
  TOKEN_INVALIDO: 'Sua sessão expirou ou é inválida. Saia e entre novamente para continuar.',
  'ERR-AUTH-002': 'Sua sessão expirou ou é inválida. Saia e entre novamente para continuar.',
};

export function mensagemErroApi(status, data, servico = 'o serviço') {
  const codigo = codigoProblema(data);
  if (status === 401 || codigo === 'TOKEN_INVALIDO' || codigo === 'ERR-AUTH-002') return ERROS_RFC7807.TOKEN_INVALIDO;
  if (codigo && ERROS_RFC7807[codigo]) return ERROS_RFC7807[codigo];
  if (status === 403) return 'Seu perfil ou empresa não tem permissão para executar esta operação.';
  if (status === 404) return data?.detail || 'Registro não encontrado. Atualize a lista e tente novamente.';
  if (status === 409) return data?.detail || 'Conflito ao processar a operação. Atualize os dados e tente novamente.';
  if (status === 422) {
    if (Array.isArray(data?.errors) && data.errors.length) {
      return data.errors.map((e) => e.mensagem || e.message || e.detail).filter(Boolean).join(' ') || data?.detail || 'Dados inválidos. Revise os campos e tente novamente.';
    }
    return data?.detail || 'Os dados enviados foram recusados pelo serviço. Revise os campos e tente novamente.';
  }
  if (status === 503 || status === 502 || status === 0) return `${servico} está temporariamente indisponível. Tente novamente em instantes.`;
  return data?.detail || `Não foi possível concluir a operação em ${servico}.`;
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

export const DEMANDA_FREQ_LABEL = { DIARIA: 'Diária', SEMANAL: 'Semanal', QUINZENAL: 'Quinzenal', MENSAL: 'Mensal' };

export function validateDemandaReal(f, today) {
  const errors = {};
  const produtoId = String(f.produtoId ?? '').trim();
  if (!produtoId) errors.produtoId = 'Selecione ou informe o produto.';
  const q = intApi(f.quantidade, 'Quantidade', { min: 1, vazio: 'Informe a quantidade.' });
  if (q.error) errors.quantidade = q.error;
  if (!Object.hasOwn(UNIDADE_LABEL, f.unidade)) errors.unidade = 'Selecione a unidade (KG, TON, UN, CX ou L).';
  if (req(f.precoMaximo)) {
    const pm = decimalApi(f.precoMaximo, 'Preço máximo', { min: 1 });
    if (pm.error) errors.precoMaximo = pm.error;
  }
  const cidade = String(f.cidade ?? '').trim();
  if (!cidade) errors.cidade = 'Informe a cidade de entrega.';
  else if (cidade.length > 100) errors.cidade = 'A cidade deve ter até 100 caracteres.';
  if (!UFS_IBGE.includes(f.uf)) errors.uf = 'Selecione a UF.';
  if (req(f.prazoDesejado)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.prazoDesejado)) errors.prazoDesejado = 'Data inválida.';
    else if (today && f.prazoDesejado < today) errors.prazoDesejado = `O prazo não pode ser anterior a ${formatDate(today)}.`;
  }
  if (!['UNICA', 'RECORRENTE'].includes(f.tipo)) errors.tipo = 'Escolha o tipo de demanda.';
  return { errors, valid: Object.keys(errors).length === 0 };
}

export function validateDemandaRecorrenciaReal(f) {
  const errors = {};
  if (f.frequencia === 'SEGUNDOS') {
    const s = intApi(f.frequenciaSegundos, 'Intervalo em segundos', { min: 1, vazio: 'Informe o intervalo em segundos.' });
    if (s.error) errors.frequenciaSegundos = s.error;
  } else if (!Object.hasOwn(DEMANDA_FREQ_LABEL, f.frequencia)) {
    errors.frequencia = 'Selecione a frequência.';
  }
  return { errors, valid: Object.keys(errors).length === 0 };
}

export function demandaRealPayload(f) {
  const q = intApi(f.quantidade, 'Quantidade', { min: 1 });
  const corpo = {
    produtoId: String(f.produtoId ?? '').trim(),
    unidade: f.unidade,
    quantidade: q.value,
    destino: { cidade: String(f.cidade ?? '').trim(), uf: f.uf },
    tipo: f.tipo,
  };
  if (req(f.precoMaximo)) corpo.precoMaximo = decimalApi(f.precoMaximo, 'Preço máximo', { min: 1 }).cent / 100;
  if (req(f.prazoDesejado)) corpo.prazoDesejado = new Date(`${f.prazoDesejado}T23:59:59-03:00`).toISOString();
  if (f.tipo === 'RECORRENTE') {
    if (f.frequencia === 'SEGUNDOS') corpo.frequenciaSegundos = intApi(f.frequenciaSegundos, 'Intervalo', { min: 1 }).value;
    else corpo.frequencia = f.frequencia;
  }
  return corpo;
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
