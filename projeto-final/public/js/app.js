// Shell e roteador (History API) — Portal B2B autenticado.
import { state, PROFILES, matchRoute, routePerfis, visibleMenu, esc, $, toast, openDialog, confirmDiscard, L } from './core.js';
import { PAGES } from './pages.js';
import * as auth from './auth.js';
import * as LOG from './logistica.js';

let currentPath = null;
let identity = null;
let cleanups = [];

const ctxFor = (params = []) => ({
  params,
  setGuard: (g) => { state.guard = g; },
  onCleanup: (fn) => cleanups.push(fn),
});

function normPath(p) {
  return p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p;
}

// ---------- Shell ----------
function renderNav(activeKey) {
  const nav = $('#nav-list');
  nav.innerHTML = visibleMenu(state).map((m) =>
    `<li><a class="nav-item${m.key === activeKey ? ' is-active' : ''}" href="${m.resolvedHref}" data-link ${m.key === activeKey ? 'aria-current="page"' : ''}><span class="nav-icon" aria-hidden="true">${m.icon}</span><span>${esc(m.label)}</span></a></li>`,
  ).join('');
}

function renderUser() {
  const home = PROFILES[state.perfil]?.home || '/';
  const brand = $('a.brand');
  if (brand) {
    brand.setAttribute('href', home);
    brand.setAttribute('aria-label', `Portal B2B - ${PROFILES[state.perfil].label}`);
  }
  const name = identity?.user?.name || identity?.user?.email || 'Usuário';
  $('#user-role').textContent = PROFILES[state.perfil].label;
  $('.user-name').textContent = name;
  $('.avatar').textContent = name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'U';
  $('#btn-account').setAttribute('aria-label', `Conta de ${name}`);
  const bell = $('#btn-bell');
  if (bell) bell.hidden = !sinoAtivo();
}

function closeAccountMenu() {
  const menu = $('#account-menu');
  const btn = $('#btn-account');
  if (!menu || menu.hidden) return;
  menu.hidden = true;
  btn?.setAttribute('aria-expanded', 'false');
}

function renderAccountMenu() {
  const menu = $('#account-menu');
  if (!menu || !identity) return;
  const opts = auth.availableContextOptions(identity.contexts, identity.context);
  const current = opts.find((o) => o.current);
  const others = opts.filter((o) => !o.current);
  const name = identity.user?.name || identity.user?.email || 'Usuário';
  const roleLabel = PROFILES[state.perfil].label;
  const empresa = current?.legal_name || identity.context?.legal_name || '';

  menu.innerHTML = `
    <div class="account-menu-head">
      <strong>${esc(name)}</strong>
      <span>${esc(roleLabel)}${empresa ? ` · ${esc(empresa)}` : ''}</span>
    </div>
    ${others.length ? `<div class="account-scope-wrap">
      <button type="button" class="account-menu-item" id="btn-scope-toggle" aria-haspopup="menu" aria-expanded="false">
        <span aria-hidden="true">‹</span><span>Trocar escopo</span>
      </button>
      <div class="scope-flyout" id="scope-flyout" hidden>
        <div class="scope-flyout-title">Escopos disponíveis</div>
        ${others.map((o) => `<button type="button" class="scope-option" data-tenant="${esc(o.tenant_id)}" data-scope="${esc(o.scope)}">
          <strong>${esc(PROFILES[o.perfil].label)}</strong>
          ${o.legal_name ? `<small>${esc(o.legal_name)}</small>` : ''}
        </button>`).join('')}
        <div class="scope-flyout-err" id="scope-err" role="alert" hidden></div>
      </div>
    </div>` : ''}
    <button type="button" class="account-menu-item is-danger" id="btn-menu-logout">Sair</button>`;

  const flyout = $('#scope-flyout', menu);
  const scopeBtn = $('#btn-scope-toggle', menu);
  scopeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = flyout.hidden;
    flyout.hidden = !open;
    scopeBtn.setAttribute('aria-expanded', String(open));
    if (open) flyout.querySelector('.scope-option')?.focus();
  });

  menu.querySelectorAll('.scope-option').forEach((b) => {
    b.addEventListener('click', async () => {
      if (b.getAttribute('aria-disabled') === 'true') return;
      const tenantId = b.dataset.tenant;
      const scope = b.dataset.scope;
      if (!(await guardOk())) return;
      const errEl = $('#scope-err', menu);
      errEl.hidden = true;
      menu.querySelectorAll('.scope-option').forEach((x) => x.setAttribute('aria-disabled', 'true'));
      try {
        const r = await auth.switchContext(tenantId, scope);
        const newCtx = r.context || { tenant_id: tenantId, active_scope: scope };
        const newPerfil = auth.perfilOf(newCtx);
        if (!newPerfil) throw new Error(`O papel ${newCtx.active_scope} não tem tela neste portal.`);
        identity.context = {
          tenant_id: newCtx.tenant_id ?? tenantId,
          active_scope: newCtx.active_scope ?? scope,
          legal_name: newCtx.legal_name || b.querySelector('small')?.textContent || '',
        };
        state.tenantId = identity.context.tenant_id || null;
        state.legalName = identity.context.legal_name || '';
        state.perfil = newPerfil;
        state.catalogoProdutos = [];
        state.catalogoCarregado = false;
        state.fornecimentosLista = [];
        state.guard = null;
        closeAccountMenu();
        const route = matchRoute(currentPath.split('?')[0]);
        if (route && routePerfis(route).includes(newPerfil)) render(currentPath);
        else { history.pushState({}, '', PROFILES[newPerfil].home); render(PROFILES[newPerfil].home); }
        if (sinoAtivo()) atualizarSino().catch(() => { }); else mostrarContador(0);
        toast(`Escopo alterado para ${PROFILES[newPerfil].label}.`, 'info');
      } catch (err) {
        menu.querySelectorAll('.scope-option').forEach((x) => x.removeAttribute('aria-disabled'));
        errEl.textContent = err?.message || 'Não foi possível trocar o escopo.';
        errEl.hidden = false;
      }
    });
  });

  $('#btn-menu-logout', menu).addEventListener('click', async () => {
    closeAccountMenu();
    if (!(await guardOk())) return;
    await auth.logout().catch(() => { });
    location.assign('/');
  });
}

function bindAccountDismiss() {
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#account-wrap')) closeAccountMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const menu = $('#account-menu');
    if (!menu || menu.hidden) return;
    const flyout = $('#scope-flyout', menu);
    if (flyout && !flyout.hidden) {
      flyout.hidden = true;
      $('#btn-scope-toggle', menu)?.setAttribute('aria-expanded', 'false');
      $('#btn-scope-toggle', menu)?.focus();
    } else {
      closeAccountMenu();
      $('#btn-account')?.focus();
    }
  });
}

// ---------- Sino de notificações (ESP-LOG-001 API-17 a API-19) ----------
const sinoAtivo = () => LOG.temSinoReal(state.perfil);
function mostrarContador(naoLidas) {
  const b = $('#btn-bell');
  b.setAttribute('aria-label', LOG.rotuloSino(naoLidas));
  let c = b.querySelector('.bell-count');
  if (!c) { c = document.createElement('span'); c.className = 'bell-count'; c.setAttribute('aria-hidden', 'true'); b.append(c); }
  c.textContent = LOG.contadorSino(naoLidas);
  c.hidden = !naoLidas;
}
const atualizarSino = () => LOG.listarNotificacoes().then((r) => { mostrarContador(r.naoLidas); return r; });

function abrirNotificacoes() {
  openDialog({
    title: 'Notificações', className: 'dialog-notif',
    build(body, api) {
      const titulo = api.el.querySelector('h2');
      const carregar = (foco = false) => {
        body.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando as notificações…</div>';
        atualizarSino().then((r) => { if (api.el.isConnected) renderLista(r, foco); }).catch((e) => {
          if (!api.el.isConnected) return;
          body.innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(LOG.mensagemFrete(e))}</p>${e.status === 401 ? '' : '<button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button>'}</div>`;
          body.querySelector('[data-retry]')?.addEventListener('click', () => carregar());
        });
      };
      const renderLista = (r, foco) => {
        body.innerHTML = `<div class="notif-head"><p class="muted small">${r.naoLidas ? `${r.naoLidas} não ${r.naoLidas === 1 ? 'lida' : 'lidas'}` : 'Nenhuma notificação não lida.'}</p>
            ${r.naoLidas ? '<button type="button" class="btn btn-secondary btn-sm" data-todas>Marcar todas como lidas</button>' : ''}</div>
          ${r.items.length ? `<ul class="notif-list">${r.items.map((n) => `<li class="notif${n.lida ? '' : ' is-unread'}">
            <p><strong>${esc(n.titulo)}</strong>${n.lida ? '' : ' <span class="tag tag-info">Nova</span>'} <span class="muted small">${L.formatDateTime(n.criada_em)}</span></p>
            <p>${esc(n.mensagem)}</p>
            <div class="row-actions">${state.perfil === 'comprador' && n.solicitacao_id ? `<a class="btn-link" href="/fretes/cotacoes/${esc(n.solicitacao_id)}" data-link>Ver o frete<span class="sr-only"> de ${esc(n.titulo)}</span></a>` : ''}
              ${n.lida ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-lida="${esc(n.id)}">Marcar como lida<span class="sr-only">: ${esc(n.titulo)}</span></button>`}</div></li>`).join('')}</ul>`
            : '<p class="state state-empty">Nenhuma notificação.</p>'}
          <div class="state state-error" role="alert" data-err hidden></div>`;
        if (foco) titulo.focus();
        const falhou = (e) => { const el = body.querySelector('[data-err]'); if (el) { el.textContent = `Não foi possível marcar: ${LOG.mensagemFrete(e)}`; el.hidden = false; } };
        body.querySelector('[data-todas]')?.addEventListener('click', () => LOG.marcarTodasLidas().then(() => carregar(true), falhou));
        body.querySelectorAll('[data-lida]').forEach((b) => b.addEventListener('click', () => LOG.marcarNotificacao(b.dataset.lida).then(() => carregar(true), falhou)));
        body.querySelectorAll('a[data-link]').forEach((a) => a.addEventListener('click', () => api.close()));
      };
      carregar();
    },
  });
}

// ---------- Rotas ----------
function blockedPage(main, route) {
  const perfis = routePerfis(route);
  main.innerHTML = `<div class="page-head"><div><h1 id="page-title" tabindex="-1">${esc(route.title)}: acesso restrito</h1>
    <p class="lead">Esta tela pertence ao perfil <strong>${perfis.map((p) => esc(PROFILES[p].label)).join('</strong> ou <strong>')}</strong>. Seu perfil atual é <strong>${esc(PROFILES[state.perfil].label)}</strong>.</p></div></div>
    <div class="card state state-info"><p>Caso sua conta possua outro escopo, altere-o no menu do perfil no canto superior direito.</p>
    <div class="row-actions"><a class="btn btn-primary" href="${PROFILES[state.perfil].home}" data-link>Ir para a tela inicial (${esc(PROFILES[state.perfil].label)})</a></div></div>`;
}

function notFoundPage(main, path) {
  main.innerHTML = `<div class="page-head"><div><h1 id="page-title" tabindex="-1">Página não encontrada</h1>
    <p class="lead">O endereço <code>${esc(path)}</code> não existe.</p></div></div>
    <div class="card state state-info"><p>As telas disponíveis para o seu perfil estão no menu lateral.</p><a class="btn btn-primary" href="${PROFILES[state.perfil].home}" data-link>Voltar à tela inicial</a></div>`;
}

export function refreshNav() {
  const pathname = currentPath ? currentPath.split('?')[0] : normPath(location.pathname);
  const route = matchRoute(pathname);
  renderNav(route ? route.menu : null);
}

function render(path, { focus = true } = {}) {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  state.guard = null;
  state.renderToken += 1;
  let [pathname, query] = path.split('?');
  pathname = normPath(pathname);
  if (pathname === '/' || pathname === '') {
    pathname = PROFILES[state.perfil].home;
    query = undefined;
    history.replaceState({}, '', pathname);
  }
  path = pathname;
  currentPath = query ? `${pathname}?${query}` : pathname;
  const main = $('#main-content');
  const route = matchRoute(pathname);
  if (!route) {
    renderNav(null);
    notFoundPage(main, path);
    document.title = 'Página não encontrada · Portal B2B';
  } else {
    renderNav(route.menu);
    if (!routePerfis(route).includes(state.perfil)) blockedPage(main, route);
    else PAGES[route.page](main, ctxFor(route.params));
    document.title = `${route.title} · Portal B2B`;
  }
  renderUser();
  closeSidebar(false);
  window.scrollTo(0, 0);
  if (focus) $('#page-title')?.focus();
}

async function guardOk() {
  if (state.guard && state.guard.isDirty()) {
    return confirmDiscard({ message: `${state.guard.message || 'Há alterações não salvas nesta tela.'} Se sair, os dados digitados serão perdidos.`, discardLabel: 'Descartar e sair', keepLabel: 'Continuar editando' });
  }
  return true;
}

export async function navigate(path, { replace = false } = {}) {
  if (normPath(path) === currentPath) return;
  if (!(await guardOk())) return;
  history[replace ? 'replaceState' : 'pushState']({}, '', path);
  render(path);
}

// ---------- Sidebar (drawer em telas menores) ----------
const mq = window.matchMedia('(max-width: 1099px)');
function openSidebar() {
  document.body.classList.add('nav-open');
  $('#menu-toggle').setAttribute('aria-expanded', 'true');
  $('#app-main').inert = true;
  $('#topbar-tools').inert = true;
  $('#sidebar a, #sidebar button')?.focus();
}
function closeSidebar(returnFocus = true) {
  if (!document.body.classList.contains('nav-open')) return;
  document.body.classList.remove('nav-open');
  $('#menu-toggle').setAttribute('aria-expanded', 'false');
  $('#app-main').inert = false;
  $('#topbar-tools').inert = false;
  if (returnFocus) $('#menu-toggle').focus();
}

// ---------- Inicialização ----------
async function boot() {
  let det;
  try {
    det = await auth.detect();
  } catch {
    const root = $('#auth-root');
    root.hidden = false;
    root.innerHTML = '<main class="card auth-card"><div class="state state-error" role="alert"><p><strong>Erro:</strong> não foi possível confirmar o acesso ao portal.</p><button type="button" class="btn btn-secondary" onclick="location.reload()">Tentar novamente</button></div></main>';
    return;
  }
  const perfilReal = det?.me?.view_mode === 'SINGLE' && auth.perfilOf(det.me);
  if (!perfilReal) {
    if (det?.me) await auth.logout().catch(() => { });
    location.replace(auth.loginUrl(location.pathname + location.search));
    return;
  }
  document.body.classList.remove('booting');

  const ctxInfo = det.me.context ?? det.me;
  const contexts = det.me.available_contexts || [];
  const matchedOpt = contexts.find((c) => c.tenant_id === ctxInfo.tenant_id);
  identity = {
    user: det.me.user,
    context: { tenant_id: ctxInfo.tenant_id, active_scope: ctxInfo.active_scope, legal_name: ctxInfo.legal_name || matchedOpt?.legal_name || '' },
    contexts,
  };
  state.logistica = det.logistica;
  state.demandas = det.demandas;
  state.pedidos = det.pedidos;
  state.produtos = det.produtos;
  state.fornecimentos = det.fornecimentos;
  state.mercado = det.mercado;
  state.negociacoes = det.negociacoes;
  state.tenantId = identity.context.tenant_id || null;
  state.legalName = identity.context.legal_name || '';
  state.availableContexts = contexts;
  state.perfil = perfilReal;
  bindAccountDismiss();

  if (sinoAtivo()) {
    const falhou = (e) => { if (e.status === 401) { clearInterval(iv); mostrarContador(0); } };
    const iv = setInterval(() => { if (!document.hidden) atualizarSino().catch(falhou); }, 60_000);
    atualizarSino().catch(falhou);
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-link]');
    if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      navigate(a.getAttribute('href'));
    }
  });
  window.addEventListener('popstate', async () => {
    const target = normPath(location.pathname) + location.search;
    if (state.guard && state.guard.isDirty()) {
      history.pushState({}, '', currentPath);
      if (!(await guardOk())) return;
      history.pushState({}, '', target);
    }
    render(target);
  });

  $('#menu-toggle').addEventListener('click', () => (document.body.classList.contains('nav-open') ? closeSidebar() : openSidebar()));
  $('#nav-close').addEventListener('click', () => closeSidebar());
  $('#nav-overlay').addEventListener('click', () => closeSidebar());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) closeSidebar(); });
  mq.addEventListener('change', () => closeSidebar(false));
  $('#btn-bell').addEventListener('click', () => { if (sinoAtivo()) abrirNotificacoes(); });
  $('#btn-account').addEventListener('click', (e) => {
    e.stopPropagation();
    const menu = $('#account-menu');
    if (menu.hidden) {
      renderAccountMenu();
      menu.hidden = false;
      $('#btn-account').setAttribute('aria-expanded', 'true');
    } else {
      closeAccountMenu();
    }
  });

  render(location.pathname + location.search, { focus: false });
}

boot();
