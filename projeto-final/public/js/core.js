// Núcleo da interface: estado em memória, mocks injetáveis, relógio dos cenários,
// diálogos acessíveis, avisos (toasts) e guarda de alterações não salvas.
// MOCK: nenhum dado sai do navegador; não há backend, autenticação nem GPS.
import * as L from './logic.js';
import { createPedidosApi, AGORA_REF } from './pedidos.js';
import { createMercadoApi, PRODUTOS } from './mercado.js';
import { createNegociacaoApi } from './negociacao.js';

export const PROFILES = {
  comprador: { label: 'Comprador', home: '/dashboard' },
  fornecedor: { label: 'Fornecedor', home: '/fornecimentos' },
  transportadora: { label: 'Transportadora', home: '/fretes/solicitacoes' },
  // Suporte só visualiza Pedidos (issue #2, ponto 8). O admin da empresa também cadastra e altera ofertas (regra nova do professor).
  admin: { label: 'Administrador da empresa', home: '/pedidos' },
  suporte: { label: 'Suporte (somente leitura)', home: '/pedidos' },
};

export const ROUTES = {
  '/dashboard': { page: 'dashboard', perfil: 'comprador', menu: 'dashboard', title: 'Visão geral' },
  '/produtos': { page: 'produtos', perfis: ['comprador', 'fornecedor', 'admin'], menu: 'produtos', title: 'Produtos' },
  '/fornecimentos': { page: 'fornecimentos', perfis: ['fornecedor', 'admin'], menu: 'fornecimentos', title: 'Fornecimentos' },
  '/demandas': { page: 'demandas', perfil: 'comprador', menu: 'demandas', title: 'Demandas' },
  '/demandas/nova': { page: 'demanda', perfil: 'comprador', menu: 'demandas', title: 'Nova demanda' },
  '/negociacoes/NG-2048': { page: 'negociacao', perfil: 'comprador', menu: 'negociacoes', title: 'Negociação #NG-2048' },
  '/pedidos/PD-4578': { page: 'pedido', perfil: 'comprador', menu: 'pedidos', title: 'Pedido #4578' },
  '/fretes/solicitacoes': { page: 'fretes', perfil: 'transportadora', menu: 'fretes', title: 'Solicitações de frete' },
  '/fretes/entregas/FR-1084': { page: 'rastreamento', perfil: 'comprador', menu: 'fretes', title: 'Entrega #FR-1084' },
  // Entregas reais do módulo de Logística (grupo 5); sem ele, a lista só aponta para a FR-1084.
  '/fretes/entregas': { page: 'entregas', perfil: 'comprador', menu: 'fretes', title: 'Entregas' },
  // Cotações de frete reais (issue #20): lista das solicitações e comparação/escolha em /fretes/cotacoes/{id}.
  '/fretes/cotacoes': { page: 'cotacoesFrete', perfil: 'comprador', menu: 'fretes', title: 'Cotações de frete' },
  // Ranking das transportadoras (issue #20, item 6): ESP-TRP-001 API-06, aberto a todos os perfis no grupo 5.
  '/fretes/ranking': { page: 'rankingFrete', perfis: ['comprador', 'transportadora'], menu: 'fretes', title: 'Ranking de transportadoras' },
  // Frota da transportadora (issue #20, item 6): motoristas e veículos, ESP-TRP-001 API-05 e API-10 a API-17.
  '/fretes/frota': { page: 'frotaTransportadora', perfil: 'transportadora', menu: 'fretes', title: 'Minha frota' },
  '/pedidos': { page: 'pedidos', perfis: ['comprador', 'fornecedor', 'admin', 'suporte'], menu: 'pedidos', title: 'Pedidos' },
  // Mercado (issue #5): página 2 e lista da página 3.
  '/mercado/fornecedor': { page: 'mercadoFornecedor', perfil: 'fornecedor', menu: 'mercado', title: 'Mercado do fornecedor' },
  '/negociacoes': { page: 'negociacoes', perfis: ['comprador', 'fornecedor'], menu: 'negociacoes', title: 'Negociações' },
  '/mercado/negociacoes': { page: 'mercadoNegociacoes', perfis: ['comprador', 'fornecedor'], menu: 'mercado', title: 'Negociações do Mercado' },
};
// Rotas com parâmetro (issue #1): /pedidos/{pedidoId UUID}.
const PEDIDO_DETALHE = { page: 'pedidoDetalhe', perfis: ['comprador', 'fornecedor', 'admin', 'suporte'], menu: 'pedidos', title: 'Detalhe do pedido' };

const UUID_RE = '([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})';
const ROTAS_PARAM = [
  [new RegExp(`^/pedidos/${UUID_RE}$`), PEDIDO_DETALHE],
  [new RegExp(`^/mercado/produtos/${UUID_RE}/ofertas$`), { page: 'mercadoVitrine', perfis: ['comprador', 'fornecedor'], menu: 'mercado', title: 'Vitrine do produto' }],
  [new RegExp(`^/mercado/negociacoes/${UUID_RE}$`), { page: 'mercadoNegociacao', perfis: ['comprador', 'fornecedor'], menu: 'mercado', title: 'Negociação do Mercado' }],
  [new RegExp(`^/negociacoes/${UUID_RE}$`), { page: 'negociacaoDetalhe', perfis: ['comprador', 'fornecedor'], menu: 'negociacoes', title: 'Negociação' }],
  [new RegExp(`^/fretes/entregas/${UUID_RE}$`), { page: 'rastreamento', perfil: 'comprador', menu: 'fretes', title: 'Rastreamento da entrega' }],
  [new RegExp(`^/fretes/cotacoes/${UUID_RE}$`), { page: 'comparacaoFrete', perfil: 'comprador', menu: 'fretes', title: 'Comparação de cotações' }],
];

export function matchRoute(path) {
  if (ROUTES[path]) return { ...ROUTES[path], params: [] };
  for (const [re, route] of ROTAS_PARAM) {
    const m = path.match(re);
    if (m) return { ...route, params: [m[1]] };
  }
  return null;
}
export const routePerfis = (route) => route.perfis || [route.perfil];

const firstMercadoProdutoId = (s) => {
  const first = s.produtos && s.data?.produtos?._realLoaded && s.data.produtos.find((p) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.produto_id ?? p.id ?? ''));
  return first ? (first.produto_id ?? first.id) : PRODUTOS[0].produtoId;
};

export const MENU = [
  { key: 'dashboard', label: 'Visão geral', href: () => '/dashboard', icon: '⌂' },
  { key: 'produtos', label: 'Produtos', href: () => '/produtos', icon: '◇' },
  { key: 'fornecimentos', label: 'Fornecimentos', href: () => '/fornecimentos', icon: '▣' },
  { key: 'demandas', label: 'Demandas', href: (s) => (s.demandas ? '/demandas' : '/demandas/nova'), icon: '▤' },
  // Mercado (issue #5): fica entre a Demanda e a Negociação. Comprador entra pela vitrine; fornecedor, pelo próprio mercado.
  { key: 'mercado', label: 'Mercado', href: (s) => (s.perfil === 'fornecedor' ? '/mercado/fornecedor' : `/mercado/produtos/${firstMercadoProdutoId(s)}/ofertas`), icon: '◈', perfis: ['comprador', 'fornecedor'] },
  { key: 'negociacoes', label: 'Negociações', href: () => '/negociacoes', icon: '⇄' },
  { key: 'pedidos', label: 'Pedidos', href: () => '/pedidos', icon: '☰' },
  { key: 'fretes', label: 'Fretes', href: (s) => (s.perfil === 'comprador' ? (s.logistica ? '/fretes/entregas' : '/fretes/entregas/FR-1084') : '/fretes/solicitacoes'), icon: '⛟', perfis: ['comprador', 'transportadora'] },
];

export function visibleMenu(s = state) {
  return MENU.flatMap((m) => {
    const href = m.href(s);
    const r = matchRoute(href);
    const allowed = m.perfis || (r ? routePerfis(r) : []);
    return allowed.includes(s.perfil) ? [{ ...m, resolvedHref: href }] : [];
  });
}

export const MOCK_LABELS = {
  latencia: 'Atraso de 800 ms nas leituras e envios',
  falhaLeitura: 'Falha de leitura (carga de listas e blocos)',
  falhaEnvio: 'Falha de envio (formulários)',
  mapaIndisponivel: 'Mapa indisponível',
  listasVazias: 'Listas vazias',
  propostaExpirada: 'Proposta expirada (PROP-3 vencida)',
  sessaoInvalida: 'Sessão inválida (pedidos, mercado e negociação respondem 401)',
  semContexto: 'Empresa não selecionada (pedidos, mercado e negociação respondem 403)',
};

export const state = {
  fixtures: null,
  perfil: 'comprador',
  logistica: false, // true quando o servidor repassa /api/logistica/* ao módulo do grupo 5 (identidade real + LOGISTICA_BASE_URL)
  demandas: false, // true quando o servidor repassa /api/demandas/* ao demanda-service (identidade real + DEMANDA_BASE_URL)
  pedidos: false, // true quando o servidor repassa /api/pedidos/* ao pedidos-service (identidade real + PEDIDOS_BASE_URL)
  produtos: false, // true quando o servidor repassa /api/produtos/* ao produtos-service (identidade real + PRODUTOS_BASE_URL)
  fornecimentos: false, // true quando o servidor repassa /api/fornecimentos/* ao fornecimentos-service (identidade real + FORNECIMENTOS_BASE_URL)
  mercado: false, // true quando o servidor repassa /api/mercado/* ao mercado-service (identidade real + MERCADO_BASE_URL)
  negociacoes: false, // true quando o servidor repassa /api/negociacoes/* ao negociacao-service (identidade real + NEGOCIACAO_BASE_URL)
  tenantId: null,
  legalName: '',
  forDataset: 'FOR-A',
  data: null,
  counters: null,
  drafts: null,
  mocks: { latencia: false, falhaLeitura: false, falhaEnvio: false, mapaIndisponivel: false, listasVazias: false, propostaExpirada: false, sessaoInvalida: false, semContexto: false },
  clockStartReal: Date.now(),
  clockOffsetMs: 0,
  guard: null, // { isDirty: () => bool }
  renderToken: 0,
};

const clone = (o) => JSON.parse(JSON.stringify(o));

export function buildData() {
  const f = state.fixtures;
  const now = () => Date.parse(AGORA_REF) + (Date.now() - state.clockStartReal) + state.clockOffsetMs;
  const falha = (metodo) => (metodo === 'GET' ? state.mocks.falhaLeitura : state.mocks.falhaEnvio);
  const vazio = () => state.mocks.listasVazias;
  const negociacaoApi = createNegociacaoApi({ now, falha, vazio });
  state.data = {
    // Catálogo no formato do GET /api/v1/produtos; fornecimentos no formato da API-06 de Fornecimentos.
    produtos: clone(f['PRD-A'].itens),
    fornecimentos: f[state.forDataset].itens.map((i) => L.fornecimentoFromApi(i, f['PRD-A'].itens)),
    demandas: [],
    negociacao: { ...clone(f['NEG-A']), selecionado: null, contrapropostas: [] },
    cargas: clone(f['FRT-A'].cargas),
    cotacoes: [],
    ocorrencias: [],
    pedidosApi: createPedidosApi({
      now: () => Date.parse(AGORA_REF) + (Date.now() - state.clockStartReal) + state.clockOffsetMs,
      falha: (metodo) => (metodo === 'GET' ? state.mocks.falhaLeitura : state.mocks.falhaEnvio),
      vazio: () => state.mocks.listasVazias,
    }),
    negociacaoApi,
    mercadoApi: createMercadoApi({
      now,
      falha,
      vazio,
      // A Negociação cria a dela de forma assíncrona: 15 s de 404 depois da abertura no Mercado.
      aoAbrir: (e) => (e.modo === 'LEILAO_DIRETO' ? negociacaoApi.abrirLeilao({ ...e, disponivelEm: now() + 15000 }) : negociacaoApi.abrirDireta({ ...e, disponivelEm: now() + 15000 })),
    }),
  };
  state.counters = { FOR: 0, PRD: 0, DEM: 0, CTP: 0, COT: 0, OCR: 0 };
  state.drafts = { demanda: null };
}

export function nextId(prefix) {
  state.counters[prefix] += 1;
  return L.demoId(prefix, state.counters[prefix]);
}

// ---------- Relógio dos cenários ----------
// Cada cenário tem REFERENCE_DATE própria; o relógio avança a partir dela pelo tempo decorrido
// (Date.now, compatível com fake timers) mais avanços explícitos do painel demo.
export function scenarioNow(key) {
  const ref = Date.parse(state.fixtures[key].REFERENCE_DATE);
  return ref + (Date.now() - state.clockStartReal) + state.clockOffsetMs;
}
export function refDay(key) {
  return state.fixtures[key].REFERENCE_DATE.slice(0, 10);
}

// ---------- Utilitários DOM ----------
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const delay = (ms) => new Promise((r) => setTimeout(r, ms));
export const latency = () => (state.mocks.latencia ? 800 : 0);

export function isCurrent(token) {
  return token === state.renderToken;
}

// ---------- Bloco assíncrono (loading / erro / vazio) ----------
export async function loadBlock(el, { label, load, render, isEmpty = (d) => Array.isArray(d) && d.length === 0, renderEmpty, token = state.renderToken }) {
  el.setAttribute('aria-busy', 'true');
  el.innerHTML = `<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando ${esc(label)}…</div>`;
  await delay(latency());
  if (!isCurrent(token) || !el.isConnected) return;
  el.removeAttribute('aria-busy');
  if (state.mocks.falhaLeitura) {
    el.innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> não foi possível carregar ${esc(label)} (falha simulada). Nenhum dado foi alterado.</p>
      <div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div></div>`;
    el.querySelector('[data-retry]').addEventListener('click', () => loadBlock(el, { label, load, render, isEmpty, renderEmpty, token }));
    return;
  }
  const data = load();
  if (isEmpty(data) && renderEmpty) return renderEmpty(el, data);
  render(el, data);
}

// ---------- Envio simulado (sem duplicação) ----------
export async function submitDemo({ button, busyText = 'Enviando…', onSuccess, onError }) {
  if (button.dataset.busy === '1') return false;
  button.dataset.busy = '1';
  const original = button.innerHTML;
  button.setAttribute('aria-disabled', 'true');
  button.innerHTML = `<span class="spinner" aria-hidden="true"></span> ${esc(busyText)}`;
  await delay(latency());
  const fail = state.mocks.falhaEnvio;
  button.dataset.busy = '0';
  button.removeAttribute('aria-disabled');
  if (button.isConnected) button.innerHTML = original;
  if (fail) { onError(); return false; }
  onSuccess();
  return true;
}

export function sendErrorHtml(what) {
  return `<p><strong>Erro:</strong> ${esc(what)} não foi concluído (falha simulada de envio). Seus dados foram mantidos; nenhum registro foi criado.</p>
    <div class="row-actions"><button type="submit" class="btn btn-secondary" data-retry-submit>Tentar novamente</button></div>`;
}

// ---------- Avisos ----------
// demo = false em ações reais (ex.: cotação enviada ao grupo 5): sem o "(demo)" no rótulo.
export function toast(message, kind = 'success', demo = true) {
  const region = document.getElementById(kind === 'error' ? 'alerts' : 'toasts');
  const div = document.createElement('div');
  div.className = `toast toast-${kind}`;
  const icon = kind === 'error' ? '✕' : kind === 'info' ? 'ℹ' : '✓';
  const prefix = kind === 'error' ? 'Erro' : kind === 'info' ? 'Aviso' : 'Sucesso';
  div.innerHTML = `<span class="toast-icon" aria-hidden="true">${icon}</span><p><strong>${prefix}${demo ? ' (demo)' : ''}:</strong> ${esc(message)}</p><button type="button" class="btn-icon" aria-label="Fechar aviso">✕</button>`;
  div.querySelector('button').addEventListener('click', () => div.remove());
  region.append(div);
  while (region.children.length > 3) region.firstElementChild.remove();
}

// ---------- Diálogos ----------
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function openDialog({ title, describedBy, kind = 'modal', className = '', build, isDirty, onClosed, returnFocus = document.activeElement, initialFocus }) {
  const dlg = document.createElement('dialog');
  const id = 'dlg-' + Math.random().toString(36).slice(2, 8);
  dlg.className = `dialog dialog-${kind} ${className}`;
  dlg.setAttribute('aria-labelledby', id + '-t');
  dlg.innerHTML = `<div class="dialog-head"><h2 id="${id}-t" tabindex="-1">${esc(title)}</h2>
    <button type="button" class="btn btn-ghost btn-close" data-close>Fechar</button></div><div class="dialog-body"></div>`;
  document.body.append(dlg);
  const api = {
    el: dlg,
    body: dlg.querySelector('.dialog-body'),
    async requestClose() {
      if (isDirty && isDirty()) {
        const ok = await confirmDiscard({});
        if (!ok) return false;
      }
      api.close();
      return true;
    },
    close() {
      if (!dlg.isConnected) return;
      if (dlg.open) dlg.close();
      dlg.remove();
      if (returnFocus && returnFocus.isConnected) returnFocus.focus();
      onClosed && onClosed();
    },
  };
  if (describedBy) dlg.setAttribute('aria-describedby', describedBy);
  build(api.body, api);
  dlg.querySelector('[data-close]').addEventListener('click', () => api.requestClose());
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); api.requestClose(); });
  // O navegador pode fechar o modal por Escape sem disparar 'cancel' (proteção anti-abuso do Chromium);
  // nesse caso remove o elemento e devolve o foco ao gatilho.
  dlg.addEventListener('close', () => api.close());
  dlg.showModal();
  const target = initialFocus ? dlg.querySelector(initialFocus) : dlg.querySelector('.dialog-body ' + FOCUSABLE) || dlg.querySelector('h2');
  (target || dlg.querySelector('h2')).focus();
  return api;
}

export function confirmDiscard({ title = 'Descartar alterações?', message = 'Há alterações não salvas. Se descartar, os dados digitados serão perdidos.', discardLabel = 'Descartar', keepLabel = 'Continuar editando', discardClass = 'btn-danger' }) {
  return new Promise((resolve) => {
    let result = false;
    const d = openDialog({
      title, kind: 'modal', className: 'dialog-confirm', initialFocus: '[data-keep]',
      build(body, api) {
        body.innerHTML = `<p>${esc(message)}</p><div class="row-actions">
          <button type="button" class="btn btn-secondary" data-keep>${esc(keepLabel)}</button>
          <button type="button" class="btn ${discardClass}" data-discard>${esc(discardLabel)}</button></div>`;
        body.querySelector('[data-keep]').addEventListener('click', () => { result = false; api.close(); });
        body.querySelector('[data-discard]').addEventListener('click', () => { result = true; api.close(); });
      },
      onClosed: () => resolve(result),
    });
    return d;
  });
}

export function notice(title, html) {
  return openDialog({
    title, className: 'dialog-notice', initialFocus: '[data-ok]',
    build(body, api) {
      body.innerHTML = `<div class="notice-text">${html}</div><div class="row-actions"><button type="button" class="btn btn-primary" data-ok>Fechar</button></div>`;
      body.querySelector('[data-ok]').addEventListener('click', () => api.close());
    },
  });
}

export function outOfScope(name) {
  notice(`${name}: fora do recorte`, `<p><span class="tag tag-demo">Demonstração</span> “${esc(name)}” não faz parte das sete telas desta demonstração. Nenhuma ação real é executada.</p>`);
}

// ---------- Formulários ----------
// Mostra erros associados a cada campo (aria-invalid + aria-describedby) e foca o primeiro.
export function showErrors(form, errors, summaryEl) {
  const fields = Object.keys(errors);
  $$('[data-error-for]', form).forEach((el) => { el.textContent = ''; el.hidden = true; });
  $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
  for (const [name, msg] of Object.entries(errors)) {
    const errEl = form.querySelector(`[data-error-for="${name}"]`);
    const input = form.querySelector(`[name="${name}"]`);
    if (errEl) { errEl.textContent = msg; errEl.hidden = false; }
    if (input) input.setAttribute('aria-invalid', 'true');
  }
  if (summaryEl) {
    if (fields.length) {
      summaryEl.hidden = false;
      summaryEl.innerHTML = `<p><strong>Corrija ${fields.length} ${fields.length === 1 ? 'campo' : 'campos'}:</strong> ${fields.map((f) => esc(errors[f])).join(' ')}</p>`;
    } else { summaryEl.hidden = true; summaryEl.innerHTML = ''; }
  }
  if (fields.length) {
    const order = $$('[name]', form).map((el) => el.name);
    const first = order.find((n) => errors[n]) || fields[0];
    const el = form.querySelector(`[name="${first}"]`);
    if (el) el.focus();
  }
}

export function formValues(form) {
  const out = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'radio') { if (el.checked) out[el.name] = el.value; else if (!(el.name in out)) out[el.name] = ''; }
    else if (el.type === 'checkbox') out[el.name] = el.checked;
    else out[el.name] = el.value;
  }
  return out;
}

export function field({ name, label, type = 'text', required = true, hint = '', attrs = '', options = null, value = '' }) {
  const id = 'f-' + name + '-' + Math.random().toString(36).slice(2, 6);
  const describedby = `${id}-err${hint ? ` ${id}-hint` : ''}`;
  const req = required ? ' <span class="req" aria-hidden="true">*</span><span class="sr-only"> (obrigatório)</span>' : ' <span class="opt">(opcional)</span>';
  let control;
  if (options) {
    control = `<select id="${id}" name="${name}" aria-describedby="${describedby}" ${required ? 'aria-required="true"' : ''} ${attrs}>${options.map(([v, t]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  } else if (type === 'textarea') {
    control = `<textarea id="${id}" name="${name}" rows="4" aria-describedby="${describedby}" ${attrs}>${esc(value)}</textarea>`;
  } else {
    control = `<input id="${id}" name="${name}" type="${type}" value="${esc(value)}" aria-describedby="${describedby}" ${required ? 'aria-required="true"' : ''} ${attrs}>`;
  }
  return `<div class="field" data-field="${name}"><label for="${id}">${esc(label)}${req}</label>${hint ? `<p class="hint" id="${id}-hint">${hint}</p>` : ''}${control}<p class="field-error" id="${id}-err" data-error-for="${name}" hidden></p></div>`;
}

export function counter(textarea, out, max = 500) {
  const upd = () => {
    const n = textarea.value.length;
    out.textContent = `${n}/${max} caracteres${n > max ? ' — acima do limite' : ''}`;
    out.classList.toggle('over', n > max);
  };
  textarea.addEventListener('input', upd);
  upd();
}

export function statusTag(text, tone = 'neutral') {
  const icon = { ok: '●', warn: '▲', info: '◆', neutral: '○', bad: '✕' }[tone] || '○';
  return `<span class="tag tag-${tone}"><span aria-hidden="true">${icon}</span> ${esc(text)}</span>`;
}

export { L };
