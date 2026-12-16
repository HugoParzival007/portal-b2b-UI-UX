// Núcleo da interface: estado da sessão autenticada, rotas, diálogos acessíveis, avisos (toasts) e formulários.
import * as L from './logic.js';
import { PROFILES } from './auth.js';

export { PROFILES, L };

export const ROUTES = {
  '/dashboard': { page: 'dashboard', perfil: 'comprador', menu: 'dashboard', title: 'Visão geral' },
  '/produtos': { page: 'produtos', perfis: ['comprador', 'fornecedor', 'admin'], menu: 'produtos', title: 'Produtos' },
  '/fornecimentos': { page: 'fornecimentos', perfis: ['fornecedor', 'admin'], menu: 'fornecimentos', title: 'Fornecimentos' },
  '/demandas': { page: 'demandas', perfil: 'comprador', menu: 'demandas', title: 'Demandas' },
  '/demandas/nova': { page: 'demanda', perfil: 'comprador', menu: 'demandas', title: 'Nova demanda' },
  '/fretes/solicitacoes': { page: 'fretes', perfil: 'transportadora', menu: 'fretes', title: 'Solicitações de frete' },
  '/fretes/entregas': { page: 'entregas', perfil: 'comprador', menu: 'fretes', title: 'Entregas' },
  '/fretes/cotacoes': { page: 'cotacoesFrete', perfil: 'comprador', menu: 'fretes', title: 'Cotações de frete' },
  '/fretes/ranking': { page: 'rankingFrete', perfis: ['comprador', 'transportadora'], menu: 'fretes', title: 'Ranking de transportadoras' },
  '/fretes/frota': { page: 'frotaTransportadora', perfil: 'transportadora', menu: 'fretes', title: 'Minha frota' },
  '/pedidos': { page: 'pedidos', perfis: ['comprador', 'fornecedor', 'admin', 'suporte'], menu: 'pedidos', title: 'Pedidos' },
  '/mercado': { page: 'mercadoVitrine', perfis: ['comprador', 'fornecedor'], menu: 'mercado', title: 'Vitrine do Mercado' },
  '/mercado/fornecedor': { page: 'mercadoFornecedor', perfil: 'fornecedor', menu: 'mercado', title: 'Mercado do fornecedor' },
  '/negociacoes': { page: 'negociacoes', perfis: ['comprador', 'fornecedor'], menu: 'negociacoes', title: 'Negociações' },
  '/mercado/negociacoes': { page: 'mercadoNegociacoes', perfis: ['comprador', 'fornecedor'], menu: 'mercado', title: 'Negociações do Mercado' },
};

const PEDIDO_DETALHE = { page: 'pedidoDetalhe', perfis: ['comprador', 'fornecedor', 'admin', 'suporte'], menu: 'pedidos', title: 'Detalhe do pedido' };
const UUID_RE = '([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})';
const UUID_ONLY = new RegExp(`^${UUID_RE}$`);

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

const firstMercadoHref = (s) => {
  const first = s.catalogoCarregado && Array.isArray(s.catalogoProdutos)
    && s.catalogoProdutos.find((p) => UUID_ONLY.test(p.produto_id ?? p.id ?? ''));
  return first ? `/mercado/produtos/${first.produto_id ?? first.id}/ofertas` : '/mercado';
};

export const MENU = [
  { key: 'dashboard', label: 'Visão geral', href: () => '/dashboard', icon: '⌂' },
  { key: 'produtos', label: 'Produtos', href: () => '/produtos', icon: '◇' },
  { key: 'fornecimentos', label: 'Fornecimentos', href: () => '/fornecimentos', icon: '▣' },
  { key: 'demandas', label: 'Demandas', href: () => '/demandas', icon: '▤' },
  { key: 'mercado', label: 'Mercado', href: (s) => (s.perfil === 'fornecedor' ? '/mercado/fornecedor' : firstMercadoHref(s)), icon: '◈', perfis: ['comprador', 'fornecedor'] },
  { key: 'negociacoes', label: 'Negociações', href: () => '/negociacoes', icon: '⇄' },
  { key: 'pedidos', label: 'Pedidos', href: () => '/pedidos', icon: '☰' },
  { key: 'fretes', label: 'Fretes', href: (s) => (s.perfil === 'comprador' ? '/fretes/entregas' : '/fretes/solicitacoes'), icon: '⛟', perfis: ['comprador', 'transportadora'] },
];

export function visibleMenu(s = state) {
  return MENU.flatMap((m) => {
    const href = m.href(s);
    const r = matchRoute(href);
    const allowed = m.perfis || (r ? routePerfis(r) : []);
    return allowed.includes(s.perfil) ? [{ ...m, resolvedHref: href }] : [];
  });
}

export const state = {
  perfil: 'comprador',
  logistica: false,
  demandas: false,
  pedidos: false,
  produtos: false,
  fornecimentos: false,
  mercado: false,
  negociacoes: false,
  tenantId: null,
  legalName: '',
  availableContexts: [],
  catalogoProdutos: [],
  catalogoCarregado: false,
  fornecimentosLista: [],
  guard: null,
  renderToken: 0,
};

// ---------- Utilitários DOM ----------
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export function isCurrent(token) {
  return token === state.renderToken;
}

// ---------- Avisos ----------
export function toast(message, kind = 'success') {
  const region = document.getElementById(kind === 'error' ? 'alerts' : 'toasts');
  const div = document.createElement('div');
  div.className = `toast toast-${kind}`;
  const icon = kind === 'error' ? '⚠' : kind === 'info' ? 'ℹ' : '✓';
  const prefix = kind === 'error' ? 'Aviso' : kind === 'info' ? 'Aviso' : 'Sucesso';
  div.innerHTML = `<span class="toast-icon" aria-hidden="true">${icon}</span><p><strong>${prefix}:</strong> ${esc(message)}</p><button type="button" class="btn-icon" aria-label="Fechar aviso">✕</button>`;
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

// ---------- Formulários ----------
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
