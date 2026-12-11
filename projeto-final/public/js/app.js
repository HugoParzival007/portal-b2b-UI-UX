// Shell e roteador (History API).
import { state, PROFILES, matchRoute, routePerfis, buildData, esc, $, toast, openDialog, confirmDiscard, notice, outOfScope, L } from './core.js';
import { PAGES } from './pages.js';
import { PRODUTOS } from './mercado.js';
import * as auth from './auth.js';
import * as LOG from './logistica.js';

const MENU = [
  { key: 'dashboard', label: 'Visão geral', href: () => '/dashboard', icon: '⌂' },
  { key: 'produtos', label: 'Produtos', out: true, icon: '◇' },
  { key: 'fornecimentos', label: 'Fornecimentos', href: () => '/fornecimentos', icon: '▣' },
  { key: 'demandas', label: 'Demandas', href: () => (state.demandas ? '/demandas' : '/demandas/nova'), icon: '▤' },
  // Mercado (issue #5): fica entre a Demanda e a Negociação. Comprador entra pela vitrine; fornecedor, pelo próprio mercado.
  { key: 'mercado', label: 'Mercado', href: () => (state.perfil === 'fornecedor' ? '/mercado/fornecedor' : state.perfil === 'comprador' ? `/mercado/produtos/${PRODUTOS[0].produtoId}/ofertas` : '/mercado/negociacoes'), icon: '◈' },
  { key: 'negociacoes', label: 'Negociações', href: () => '/negociacoes', icon: '⇄' },
  { key: 'pedidos', label: 'Pedidos', href: () => '/pedidos', icon: '☰' },
  { key: 'fretes', label: 'Fretes', href: () => (state.perfil === 'comprador' ? (state.logistica ? '/fretes/entregas' : '/fretes/entregas/FR-1084') : '/fretes/solicitacoes'), icon: '⛟' },
  { key: 'empresas', label: 'Empresas', out: true, icon: '▦' },
];

let currentPath = null;
let identity = null; // null = demonstração; { user } = servidor com AUTH_MODE=identity (perfil vem do Identity-Service)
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
  nav.innerHTML = MENU.map((m) => {
    const out = m.out && !(m.key === 'produtos' && state.produtos);
    if (out) {
      return `<li><button type="button" class="nav-item is-out" data-out="${esc(m.label)}"><span class="nav-icon" aria-hidden="true">${m.icon}</span><span>${esc(m.label)}</span><span class="nav-badge">fora do recorte</span></button></li>`;
    }
    const href = m.key === 'produtos' ? '/produtos' : m.href();
    const r = matchRoute(href);
    const owner = r && !routePerfis(r).includes(state.perfil) ? routePerfis(r)[0] : null;
    const hint = owner ? `<span class="nav-badge">perfil ${esc(PROFILES[owner].label)}</span>` : '';
    return `<li><a class="nav-item${m.key === activeKey ? ' is-active' : ''}" href="${href}" data-link ${m.key === activeKey ? 'aria-current="page"' : ''}><span class="nav-icon" aria-hidden="true">${m.icon}</span><span>${esc(m.label)}</span>${hint}</a></li>`;
  }).join('');
}

function renderUser() {
  if (identity) {
    const name = identity.user?.name || 'Usuário autenticado';
    $('#user-role').textContent = PROFILES[state.perfil].label;
    $('.user-name').textContent = name;
    $('.avatar').textContent = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    $('#btn-account').setAttribute('aria-label', `Conta de ${name}`);
  } else $('#user-role').textContent = `${PROFILES[state.perfil].label} (perfil demo)`;
}

// Com identidade real o perfil vem do token: aviso e drawer do perfil (Trocar escopo + Sair).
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
  const name = identity.user?.name || 'Usuário autenticado';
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
        state.perfil = newPerfil;
        state.guard = null;
        closeAccountMenu();
        const route = matchRoute(currentPath.split('?')[0]);
        if (route && routePerfis(route).includes(newPerfil)) render(currentPath);
        else { history.pushState({}, '', PROFILES[newPerfil].home); render(PROFILES[newPerfil].home); }
        if (sinoReal()) atualizarSino().catch(() => {}); else mostrarContador(0);
        toast(`Escopo alterado para ${PROFILES[newPerfil].label}.`, 'info', false);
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
    await auth.logout().catch(() => {});
    location.assign('/');
  });
}

function setupIdentityShell() {
  $('.demo-banner').innerHTML = '<strong>PORTAL B2B</strong> — identidade real via Identity-Service. Dados de negócio fictícios, guardados só na memória desta aba. Nenhuma transação, envio ou GPS real.';
  const out = $('#btn-logout');
  if (out) out.hidden = true;
  const btn = $('#btn-account');
  btn.setAttribute('aria-haspopup', 'menu');
  btn.setAttribute('aria-expanded', 'false');
  const caret = btn.querySelector('.user-caret');
  if (caret) caret.hidden = false;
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

// ---------- Sino (issue #20) ----------
// Notificações reais do módulo de Logística (ESP-LOG-001 API-17 a API-19) para comprador e fornecedor com o módulo ligado;
// nos demais casos o sino segue com o aviso de demonstração.
const sinoReal = () => state.logistica && LOG.temSinoReal(state.perfil);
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
        atualizarSino().then((r) => { if (api.el.isConnected) render(r, foco); }).catch((e) => {
          if (!api.el.isConnected) return;
          body.innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(LOG.mensagemFrete(e))}</p>${e.status === 401 ? '' : '<button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button>'}</div>`;
          body.querySelector('[data-retry]')?.addEventListener('click', () => carregar());
        });
      };
      const render = (r, foco) => {
        body.innerHTML = `<div class="notif-head"><p class="muted small">${r.naoLidas ? `${r.naoLidas} não ${r.naoLidas === 1 ? 'lida' : 'lidas'}` : 'Nenhuma notificação não lida.'}</p>
            ${r.naoLidas ? '<button type="button" class="btn btn-secondary btn-sm" data-todas>Marcar todas como lidas</button>' : ''}</div>
          ${r.items.length ? `<ul class="notif-list">${r.items.map((n) => `<li class="notif${n.lida ? '' : ' is-unread'}">
            <p><strong>${esc(n.titulo)}</strong>${n.lida ? '' : ' <span class="tag tag-info">Nova</span>'} <span class="muted small">${L.formatDateTime(n.criada_em)}</span></p>
            <p>${esc(n.mensagem)}</p>
            <div class="row-actions">${state.perfil === 'comprador' && n.solicitacao_id ? `<a class="btn-link" href="/fretes/cotacoes/${esc(n.solicitacao_id)}" data-link>Ver o frete<span class="sr-only"> de ${esc(n.titulo)}</span></a>` : ''}
              ${n.lida ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-lida="${esc(n.id)}">Marcar como lida<span class="sr-only">: ${esc(n.titulo)}</span></button>`}</div></li>`).join('')}</ul>`
            : '<p class="state state-empty">Nenhuma notificação.</p>'}
          <div class="state state-error" role="alert" data-err hidden></div>`;
        if (foco) titulo.focus(); // o botão clicado sumiu com a nova lista: o foco volta ao título do diálogo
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
function blockedPage(main, route, path) {
  const perfis = routePerfis(route);
  const owner = PROFILES[perfis[0]];
  main.innerHTML = `<div class="page-head"><div><h1 id="page-title" tabindex="-1">${esc(route.title)}: troca de perfil necessária</h1>
    <p class="lead">Esta tela pertence ao perfil ${identity ? '' : 'demonstrativo '}<strong>${perfis.map((p) => esc(PROFILES[p].label)).join('</strong> ou <strong>')}</strong>. O perfil ${identity ? '' : 'demo '}atual é <strong>${esc(PROFILES[state.perfil].label)}</strong>.</p></div></div>
    <div class="card state state-info"><p>${identity ? 'Seu papel vem do Identity-Service. Saia e entre com outro contexto para acessar esta tela.' : 'Para continuar, troque explicitamente o contexto da demonstração. Isto não é controle de acesso nem autorização de servidor: o seletor de perfil é apenas demonstrativo, sem login.'}</p>
    <div class="row-actions">${identity ? '' : `<button type="button" class="btn btn-primary" id="btn-switch">Trocar para perfil ${esc(owner.label)} (demo)</button>`}
    <a class="btn btn-secondary" href="${PROFILES[state.perfil].home}" data-link>Ir para a tela inicial do perfil ${esc(PROFILES[state.perfil].label)}</a></div></div>`;
  $('#btn-switch', main)?.addEventListener('click', () => switchProfile(perfis[0], { skipGuard: true }));
}

function notFoundPage(main, path) {
  main.innerHTML = `<div class="page-head"><div><h1 id="page-title" tabindex="-1">Página não encontrada</h1>
    <p class="lead">O endereço <code>${esc(path)}</code> não existe nesta demonstração.</p></div></div>
    <div class="card state state-info"><p>As telas disponíveis estão no menu lateral.</p><a class="btn btn-primary" href="/dashboard" data-link>Voltar ao dashboard</a></div>`;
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
    document.title = 'Página não encontrada · Portal B2B (demo)';
  } else {
    renderNav(route.menu);
    if (!routePerfis(route).includes(state.perfil)) blockedPage(main, route, path);
    else PAGES[route.page](main, ctxFor(route.params));
    document.title = `${route.title} · Portal B2B (demo)`;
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

async function switchProfile(perfil, { skipGuard = false } = {}) {
  if (perfil === state.perfil) return;
  if (!skipGuard && !(await guardOk())) { renderUser(); return; }
  state.perfil = perfil;
  try { sessionStorage.setItem('portal-demo-perfil', perfil); } catch { /* sem storage: perfil só em memória */ }
  const route = matchRoute(currentPath.split('?')[0]);
  const p = PROFILES[perfil];
  toast(`Perfil demonstrativo alterado para ${p.label}. Nenhuma autenticação foi realizada.`, 'info');
  state.guard = null;
  if (route && routePerfis(route).includes(perfil)) render(currentPath);
  else { history.pushState({}, '', p.home); render(p.home); }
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
  // Modo de acesso antes de tudo (issue #22): a shell fica escondida (body.booting) até aqui.
  let det;
  try {
    det = await auth.detect(); // undefined = servidor sem AUTH_MODE: segue o modo demonstração
  } catch {
    const root = $('#auth-root');
    root.hidden = false;
    root.innerHTML = '<main class="card auth-card"><div class="state state-error" role="alert"><p><strong>Erro:</strong> não foi possível confirmar o acesso ao portal.</p><button type="button" class="btn btn-secondary" onclick="location.reload()">Tentar novamente</button></div></main>';
    return;
  }
  const perfilReal = det && det.me?.view_mode === 'SINGLE' && auth.perfilOf(det.me);
  if (det && !perfilReal) { // sem sessão válida, ou sessão sem contexto com tela: volta à tela de acesso
    if (det.me) await auth.logout().catch(() => {});
    location.replace(auth.loginUrl(location.pathname + location.search));
    return;
  }
  document.body.classList.remove('booting');

  try {
    const res = await fetch('/fixtures.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`fixtures ${res.status}`);
    state.fixtures = await res.json();
  } catch {
    $('#main-content').innerHTML = '<div class="state state-error" role="alert"><p><strong>Erro:</strong> não foi possível carregar as fixtures locais do demo.</p><button type="button" class="btn btn-secondary" onclick="location.reload()">Tentar novamente</button></div>';
    return;
  }
  try { const p = sessionStorage.getItem('portal-demo-perfil'); if (PROFILES[p]) state.perfil = p; } catch { /* ignora */ }
  buildData();

  if (det) {
    const ctxInfo = det.me.context ?? det.me;
    identity = {
      user: det.me.user,
      context: { tenant_id: ctxInfo.tenant_id, active_scope: ctxInfo.active_scope, legal_name: ctxInfo.legal_name || '' },
      contexts: det.me.available_contexts || [],
    };
    state.logistica = det.logistica;
    state.demandas = det.demandas;
    state.pedidos = det.pedidos;
    state.produtos = det.produtos;
    state.fornecimentos = det.fornecimentos;
    state.perfil = perfilReal;
    setupIdentityShell();
    if (sinoReal()) { // contador do sino: na entrada e a cada minuto com a aba visível
      // Sessão expirada (401): para de consultar e esconde o contador, que ficaria parado num valor antigo.
      const falhou = (e) => { if (e.status === 401) { clearInterval(iv); mostrarContador(0); } };
      const iv = setInterval(() => { if (!document.hidden) atualizarSino().catch(falhou); }, 60_000);
      atualizarSino().catch(falhou);
    }
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-link]');
    if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      navigate(a.getAttribute('href'));
      return;
    }
    const out = e.target.closest('[data-out]');
    if (out) outOfScope(out.dataset.out);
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
  $('#global-search').addEventListener('submit', (e) => {
    e.preventDefault();
    notice('Busca global demonstrativa', '<p>A busca global é apenas ilustrativa: não há busca remota nesta demonstração e nenhuma tela foi alterada. Use os campos de busca locais das listas de Fornecimentos e Fretes.</p>');
  });
  $('#btn-bell').addEventListener('click', () => (sinoReal() ? abrirNotificacoes()
    : notice('Notificações (demonstração)', '<p>Não há central de notificações real nesta demonstração.</p>')));
  $('#btn-account').addEventListener('click', (e) => {
    if (!identity) {
      notice('Conta (demonstração)', '<p>Usuário fictício “João Silva”. Não há login, senha nem conta real.</p>');
      return;
    }
    e.stopPropagation();
    const menu = $('#account-menu');
    const open = menu.hidden;
    if (open) {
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