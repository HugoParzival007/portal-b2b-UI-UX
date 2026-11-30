// Shell, roteador (History API), perfis demonstrativos e painel de controles do demo.
import { state, PROFILES, matchRoute, routePerfis, MOCK_LABELS, buildData, esc, $, $$, toast, openDialog, confirmDiscard, notice, outOfScope, L } from './core.js';
import { PAGES } from './pages.js';
import { PRODUTOS } from './mercado.js';

const MENU = [
  { key: 'dashboard', label: 'Visão geral', href: () => '/dashboard', icon: '⌂' },
  { key: 'produtos', label: 'Produtos', out: true, icon: '◇' },
  { key: 'fornecimentos', label: 'Fornecimentos', href: () => '/fornecimentos', icon: '▣' },
  { key: 'demandas', label: 'Demandas', href: () => '/demandas/nova', icon: '▤' },
  // Mercado (issue #5): fica entre a Demanda e a Negociação. Comprador entra pela vitrine; fornecedor, pelo próprio mercado.
  { key: 'mercado', label: 'Mercado', href: () => (state.perfil === 'fornecedor' ? '/mercado/fornecedor' : state.perfil === 'comprador' ? `/mercado/produtos/${PRODUTOS[0].produtoId}/ofertas` : '/mercado/negociacoes'), icon: '◈' },
  { key: 'negociacoes', label: 'Negociações', href: () => '/negociacoes', icon: '⇄' },
  { key: 'pedidos', label: 'Pedidos', href: () => '/pedidos', icon: '☰' },
  { key: 'fretes', label: 'Fretes', href: () => (state.perfil === 'comprador' ? '/fretes/entregas/FR-1084' : '/fretes/solicitacoes'), icon: '⛟' },
  { key: 'empresas', label: 'Empresas', out: true, icon: '▦' },
];

let currentPath = null;
// Login demonstrativo (P-02 aberta): senha conferida só no navegador, não é segurança.
// Sessão = perfil salvo em sessionStorage; para integrar, troque a conferência por fetch ao serviço de autenticação.
const SESSAO = 'portal-demo-perfil';
const SENHA_DEMO = 'demo123';
const CONTAS = { 'comprador@demo.com.br': 'comprador', 'fornecedor@demo.com.br': 'fornecedor', 'transportadora@demo.com.br': 'transportadora', 'admin@demo.com.br': 'admin', 'suporte@demo.com.br': 'suporte' };
let logado = false;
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
    if (m.out) {
      return `<li><button type="button" class="nav-item is-out" data-out="${esc(m.label)}"><span class="nav-icon" aria-hidden="true">${m.icon}</span><span>${esc(m.label)}</span><span class="nav-badge">fora do recorte</span></button></li>`;
    }
    const href = m.href();
    const r = matchRoute(href);
    const owner = r && !routePerfis(r).includes(state.perfil) ? routePerfis(r)[0] : null;
    const hint = owner ? `<span class="nav-badge">perfil ${esc(PROFILES[owner].label)}</span>` : '';
    return `<li><a class="nav-item${m.key === activeKey ? ' is-active' : ''}" href="${href}" data-link ${m.key === activeKey ? 'aria-current="page"' : ''}><span class="nav-icon" aria-hidden="true">${m.icon}</span><span>${esc(m.label)}</span>${hint}</a></li>`;
  }).join('');
}

function renderUser() {
  $('#user-role').textContent = `${PROFILES[state.perfil].label} (perfil demo)`;
  $('#perfil-select').value = state.perfil;
}

// ---------- Rotas ----------
function blockedPage(main, route, path) {
  const perfis = routePerfis(route);
  const owner = PROFILES[perfis[0]];
  main.innerHTML = `<div class="page-head"><div><h1 id="page-title" tabindex="-1">${esc(route.title)}: troca de perfil necessária</h1>
    <p class="lead">Esta tela pertence ao perfil demonstrativo <strong>${perfis.map((p) => esc(PROFILES[p].label)).join('</strong> ou <strong>')}</strong>. O perfil demo atual é <strong>${esc(PROFILES[state.perfil].label)}</strong>.</p></div></div>
    <div class="card state state-info"><p>Para continuar, troque explicitamente o contexto da demonstração. Isto não é controle de acesso nem autorização de servidor: o login e o seletor de perfil são apenas demonstrativos.</p>
    <div class="row-actions"><button type="button" class="btn btn-primary" id="btn-switch">Trocar para perfil ${esc(owner.label)} (demo)</button>
    <a class="btn btn-secondary" href="${PROFILES[state.perfil].home}" data-link>Ir para a tela inicial do perfil ${esc(PROFILES[state.perfil].label)}</a></div></div>`;
  $('#btn-switch', main).addEventListener('click', () => switchProfile(perfis[0], { skipGuard: true }));
}

function notFoundPage(main, path) {
  main.innerHTML = `<div class="page-head"><div><h1 id="page-title" tabindex="-1">Página não encontrada</h1>
    <p class="lead">O endereço <code>${esc(path)}</code> não existe nesta demonstração.</p></div></div>
    <div class="card state state-info"><p>As telas disponíveis estão no menu lateral.</p><a class="btn btn-primary" href="/dashboard" data-link>Voltar ao dashboard</a></div>`;
}

function loginPage(main, next) {
  main.innerHTML = `<div class="page-head"><div><h1 id="page-title" tabindex="-1">Entrar no Portal B2B</h1>
    <p class="lead">Login demonstrativo: as contas são fictícias e a senha é conferida só no navegador.</p></div></div>
    <section class="card login-card" aria-label="Formulário de login">
      <form id="login-form" novalidate>
        <div id="login-erro"></div>
        <div class="field"><label for="login-email">E-mail</label><input id="login-email" name="email" type="email" autocomplete="username" required></div>
        <div class="field"><label for="login-senha">Senha</label><input id="login-senha" name="senha" type="password" autocomplete="current-password" required></div>
        <button type="submit" class="btn btn-primary">Entrar</button>
      </form>
    </section>
    <section class="card login-card" aria-labelledby="contas-t"><h2 id="contas-t">Contas de demonstração (senha <code>${SENHA_DEMO}</code>)</h2>
      <ul>${Object.entries(CONTAS).map(([email, p]) => `<li><code>${email}</code>: ${esc(PROFILES[p].label)}</li>`).join('')}</ul>
    </section>`;
  $('#login-form', main).addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#login-email', main);
    const senha = $('#login-senha', main);
    const perfil = CONTAS[email.value.trim().toLowerCase()];
    if (!perfil || senha.value !== SENHA_DEMO) {
      $('#login-erro', main).innerHTML = '<p class="form-summary" role="alert">E-mail ou senha inválidos. Use uma das contas de demonstração abaixo.</p>';
      email.setAttribute('aria-invalid', 'true');
      senha.setAttribute('aria-invalid', 'true');
      email.focus();
      return;
    }
    state.perfil = perfil;
    logado = true;
    try { sessionStorage.setItem(SESSAO, perfil); } catch { /* sem storage: sessão só em memória */ }
    toast(`Login demonstrativo como ${PROFILES[perfil].label}.`, 'info');
    // Só caminhos internos: evita redirecionar para outro site via ?next=
    navigate(next && next.startsWith('/') && !next.startsWith('//') ? next : PROFILES[perfil].home, { replace: true });
  });
}

async function sair() {
  if (!(await guardOk())) return;
  state.guard = null;
  logado = false;
  try { sessionStorage.removeItem(SESSAO); } catch { /* ignora */ }
  await navigate('/login');
  toast('Sessão demonstrativa encerrada.', 'info');
}

function render(path, { focus = true } = {}) {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  state.guard = null;
  state.renderToken += 1;
  let [pathname, query] = path.split('?');
  pathname = normPath(pathname) || '/';
  if ((pathname === '/login') === logado) {
    const dest = logado ? PROFILES[state.perfil].home : pathname === '/' ? '/login' : `/login?next=${encodeURIComponent(path)}`;
    history.replaceState({}, '', dest);
    return render(dest, { focus });
  }
  document.body.classList.toggle('sem-sessao', !logado);
  if (pathname === '/') {
    pathname = PROFILES[state.perfil].home;
    query = undefined;
    history.replaceState({}, '', pathname);
  }
  path = pathname;
  currentPath = query ? `${pathname}?${query}` : pathname;
  const main = $('#main-content');
  const route = matchRoute(pathname);
  if (pathname === '/login') {
    loginPage(main, new URLSearchParams(query).get('next'));
    document.title = 'Entrar · Portal B2B (demo)';
  } else if (!route) {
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
  try { sessionStorage.setItem(SESSAO, perfil); } catch { /* sem storage: perfil só em memória */ }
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

// ---------- Painel demo ----------
function openDemoPanel(trigger) {
  openDialog({
    title: 'Controles da demonstração', kind: 'drawer', returnFocus: trigger,
    build(body, api) {
      const offMin = Math.round(state.clockOffsetMs / 60000);
      body.innerHTML = `<p class="muted">Ferramentas de teste do demo (mocks locais). Nada aqui conecta a servidor.</p>
        <fieldset><legend>Falhas e estados simulados</legend>
          ${Object.entries(MOCK_LABELS).map(([k, label]) => `<label class="check"><input type="checkbox" data-mock="${k}" ${state.mocks[k] ? 'checked' : ''}> ${esc(label)}</label>`).join('')}
          <p class="hint">Mudanças valem para as próximas cargas e envios. Use “Recarregar tela” ou “Tentar novamente” para repetir uma leitura.</p>
          <button type="button" class="btn btn-secondary" data-rerender>Recarregar tela (sem apagar dados)</button>
        </fieldset>
        <fieldset><legend>Relógio dos cenários</legend>
          <p>Cada cenário usa sua REFERENCE_DATE e avança só com o tempo decorrido desde o reset e os avanços abaixo. Deslocamento manual atual: <strong data-off>${offMin} min</strong>.</p>
          <div class="row-actions wrap"><button type="button" class="btn btn-secondary btn-sm" data-adv="60000">+1 min</button><button type="button" class="btn btn-secondary btn-sm" data-adv="3600000">+1 h</button>
          <button type="button" class="btn btn-secondary btn-sm" data-adv="86400000">+1 dia</button><button type="button" class="btn btn-secondary btn-sm" data-adv="neg">Ir ao prazo da negociação NG-2048</button>
          <button type="button" class="btn btn-ghost btn-sm" data-adv="0">Zerar relógio</button></div>
        </fieldset>
        <fieldset><legend>Reset da demonstração</legend>
          <label for="ds-select">Base de fornecimentos</label>
          <select id="ds-select"><option value="FOR-A" ${state.forDataset === 'FOR-A' ? 'selected' : ''}>FOR-A (8 itens)</option><option value="FOR-PAG" ${state.forDataset === 'FOR-PAG' ? 'selected' : ''}>FOR-PAG (12 itens, paginação)</option></select>
          <p class="hint">Resetar restaura as fixtures, apaga registros DEMO, rascunhos e o relógio. Os interruptores de falha são mantidos.</p>
          <button type="button" class="btn btn-danger" data-reset>Resetar demo</button>
        </fieldset>`;
      $$('[data-mock]', body).forEach((cb) => cb.addEventListener('change', () => { state.mocks[cb.dataset.mock] = cb.checked; }));
      $('[data-rerender]', body).addEventListener('click', () => { api.close(); render(currentPath); });
      $$('[data-adv]', body).forEach((b) => b.addEventListener('click', () => {
        const v = b.dataset.adv;
        if (v === '0') { state.clockOffsetMs = 0; state.clockStartReal = Date.now(); }
        else if (v === 'neg') {
          const target = L.parseISO(state.fixtures['NEG-A'].expiresAt);
          const nowNeg = Date.parse(state.fixtures['NEG-A'].REFERENCE_DATE) + (Date.now() - state.clockStartReal) + state.clockOffsetMs;
          if (target > nowNeg) state.clockOffsetMs += target - nowNeg;
        } else state.clockOffsetMs += Number(v);
        $('[data-off]', body).textContent = `${Math.round(state.clockOffsetMs / 60000)} min`;
        toast('Relógio dos cenários avançado (demonstração).', 'info');
      }));
      $('[data-reset]', body).addEventListener('click', () => {
        resetDemo($('#ds-select', body).value);
        api.close();
      });
    },
  });
}

export function resetDemo(dataset = state.forDataset) {
  state.forDataset = dataset;
  buildData();
  state.clockOffsetMs = 0;
  state.clockStartReal = Date.now();
  state.guard = null;
  render(currentPath);
  toast(`Demonstração resetada (base ${dataset}). Dados restaurados das fixtures.`, 'info');
}

// ---------- Inicialização ----------
async function boot() {
  try {
    const res = await fetch('/fixtures.json', { cache: 'no-store' });
    state.fixtures = await res.json();
  } catch {
    $('#main-content').innerHTML = '<div class="state state-error" role="alert"><p><strong>Erro:</strong> não foi possível carregar as fixtures locais do demo.</p><button type="button" class="btn btn-secondary" onclick="location.reload()">Tentar novamente</button></div>';
    return;
  }
  try { const p = sessionStorage.getItem(SESSAO); if (PROFILES[p]) { state.perfil = p; logado = true; } } catch { /* ignora */ }
  buildData();

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-link]');
    if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      navigate(a.getAttribute('href'));
      return;
    }
    const out = e.target.closest('[data-out]');
    if (out) outOfScope(out.dataset.out);
    if (e.target.closest('[data-open-demo]')) openDemoPanel(e.target.closest('[data-open-demo]'));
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

  $('#perfil-select').addEventListener('change', (e) => switchProfile(e.target.value));
  $('#menu-toggle').addEventListener('click', () => (document.body.classList.contains('nav-open') ? closeSidebar() : openSidebar()));
  $('#nav-close').addEventListener('click', () => closeSidebar());
  $('#nav-overlay').addEventListener('click', () => closeSidebar());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) closeSidebar(); });
  mq.addEventListener('change', () => closeSidebar(false));
  $('#global-search').addEventListener('submit', (e) => {
    e.preventDefault();
    notice('Busca global demonstrativa', '<p>A busca global é apenas ilustrativa: não há busca remota nesta demonstração e nenhuma tela foi alterada. Use os campos de busca locais das listas de Fornecimentos e Fretes.</p>');
  });
  $('#btn-bell').addEventListener('click', () => notice('Notificações (demonstração)', '<p>Não há central de notificações real nesta demonstração.</p>'));
  $('#btn-account').addEventListener('click', () => notice('Conta (demonstração)', '<p>Usuário fictício “João Silva”. O login é demonstrativo e não há conta real. Use “Sair” para voltar à tela de login.</p>'));
  $('#btn-demo').addEventListener('click', (e) => openDemoPanel(e.currentTarget));
  $('#btn-sair').addEventListener('click', sair);

  // Gancho de teste: permite que automações acionem os mocks sem depender da interface.
  window.portalDemo = {
    state, navigate, reset: resetDemo, switchProfile: (p) => switchProfile(p, { skipGuard: true }),
    setMock: (k, v) => { if (k in state.mocks) state.mocks[k] = !!v; },
    advanceClock: (ms) => { state.clockOffsetMs += ms; },
    rerender: () => render(currentPath),
  };
  render(location.pathname + location.search, { focus: false });
}

boot();
