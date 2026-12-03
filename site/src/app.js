import { normalize, money, quantity, decimal, lineTotal, orderTotals, civilDay, dateLabel, relative, stockMetrics, filterSupplies, filterLoads, validateSupply, validateDemand, validateQuote, validateCounter, validateIncident, isExpired } from './domain/domain.mjs';
import { PROFILES, ROUTE_ROLE as roles, LANDING, SCOPE_TO_PROFILE, canAccess } from './domain/perfis.mjs';
import { paths, titles, scenarios } from './routes.mjs';
import { loadFixtures } from './services/fixtures.mjs';
import * as auth from './services/auth.mjs';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const copy = value => structuredClone(value);
const blankDemand = () => ({ produto: '', quantidade: '', unidade: '', local: '', data: '', tipo: 'unica', frequencia: '', fim: '' });
const blankQuote = () => ({ valor: '', entrega: '', validade: '', observacoes: '' });
let fixtures;
const state = {
  profile: 'Comprador', route: location.pathname, supplyFixture: 'FOR-A', supplies: [], supplyFilters: { search: '', category: '', status: '' }, page: 1,
  demand: blankDemand(), demandStep: 1, draft: null, demandDirty: false, demandPublished: null, demands: [],
  loadFilters: { origem: '', destino: '', carga: '', coleta: '' }, appliedLoads: { origem: '', destino: '', carga: '', coleta: '' }, loadId: null, quote: blankQuote(), quotes: [], quoteSent: null,
  selectedProposal: null, supplier: null, counters: [], incidents: [], sort: 'asc',
  mock: { delay: false, readError: false, sendError: false, empty: false, mapError: false, expired: false }, offset: {},
  loading: false, readFailed: false, sending: new Set(), id: 0, menu: false, tools: false,
  auth: null, // null = modo demonstração; { user, contexts } = servidor com AUTH_MODE=identity (contexts preenchido só entre o login e a escolha do contexto)
};
let modal = null, modalTrigger = null, readToken = 0;
let toastTimer;
const dialog = $('#dialog');
const key = () => Object.keys(paths).find(k => paths[k] === state.route);
const now = (page = key()) => new Date(new Date(fixtures[scenarios[page] || 'DASH-A'].REFERENCE_DATE).getTime() + (state.offset[page] || 0) + Math.max(0, performance.now() - (state.clockAnchor || 0)));
const newId = type => `DEMO-${type}-${String(++state.id).padStart(3, '0')}`;
const badge = (text, color = '') => `<span class="badge ${color}"><span class="status-dot" aria-hidden="true"></span>${esc(text)}</span>`;
const link = (text, route, css = '') => `<a class="${css}" href="${route}" data-nav="${route}">${text}</a>`;
const button = (text, action, css = '', attrs = '') => `<button type="button" class="${css}" data-action="${action}" ${attrs}>${text}</button>`;
const unavailable = text => `<span><button type="button" disabled>${text}</button><small class="muted"> Fora do recorte</small></span>`;
const loadingHTML = '<div class="loading" role="status"><span class="spinner" aria-hidden="true"></span>Carregando dados simulados…</div>';
function announce(message) { $('#announcer').textContent = ''; setTimeout(() => { $('#announcer').textContent = message; }, 10); }
function toast(message) {
  clearTimeout(toastTimer); $('#toast').textContent = message;
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 9000);
}
function field(prefix, name, label, value = '', options = {}) {
  const id = `${prefix}-${name}`;
  const required = options.required ? '<span class="required" aria-hidden="true"> *</span>' : '';
  const shared = `id="${id}" name="${name}" ${options.required ? 'aria-required="true"' : ''} aria-describedby="${id}-error${options.hint ? ` ${id}-hint` : ''}"`;
  const choices = options.options?.map(o => typeof o === 'string' ? [o, o] : o);
  const input = choices ? `<select ${shared}>${choices.map(([v, t]) => `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>` : options.textarea ? `<textarea ${shared} rows="4" ${options.attrs || ''}>${esc(value)}</textarea>` : `<input ${shared} type="${options.type || 'text'}" value="${esc(value)}" ${options.attrs || ''}>`;
  return `<div class="field ${options.full ? 'full' : ''}"><label for="${id}">${label}${required}</label>${input}${options.hint ? `<p class="field-hint" id="${id}-hint">${esc(options.hint)}</p>` : ''}<p class="field-error" id="${id}-error"></p></div>`;
}
function applyErrors(form, errors) {
  $$('[aria-invalid]', form).forEach(el => el.removeAttribute('aria-invalid'));
  $$('.field-error', form).forEach(el => { el.textContent = ''; });
  for (const [name, error] of Object.entries(errors)) {
    const input = form.elements.namedItem(name);
    if (input?.id) { input.setAttribute('aria-invalid', 'true'); $(`#${input.id}-error`).textContent = error; }
  }
  const names = Object.keys(errors);
  if (names.length) {
    const status = $('.form-status', form);
    if (status) { status.className = 'form-status error-box'; status.setAttribute('role', 'alert'); status.textContent = `Revise os campos: ${Object.values(errors).join(' ')}`; }
    const input = form.elements.namedItem(names[0]);
    if (input?.focus) input.focus();
    announce(Object.values(errors).join(' '));
    return false;
  }
  const status = $('.form-status', form); if (status) { status.textContent = ''; status.className = 'form-status'; }
  return true;
}
const formStatus = '<div class="form-status" aria-live="polite" aria-atomic="true"></div>';
const units = [['', 'Selecione…'], ['t', 'Tonelada (t)'], ['kg', 'Quilograma (kg)'], ['un', 'Unidade (un)']];
function summaryList(entries, css = '') { return `<dl class="summary-list ${css}">${entries.map(([label, value, rowClass = '']) => `<div class="${rowClass}"><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`; }
function table(headers, rows, caption) { return `<div class="table-wrap" role="region" aria-label="${esc(caption)} — tabela com rolagem horizontal" tabindex="0"><table><caption class="sr-only">${esc(caption)}</caption><thead><tr>${headers.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`; }
function emptyHTML(text = 'Nenhum registro encontrado.', extra = '') { return `<div class="empty" role="status"><strong>${text}</strong><p>Altere os filtros ou restaure os dados da demonstração.</p>${extra}</div>`; }
function shell() {
  if (state.auth && key() === 'entry') return `<div class="auth-screen"><main id="main" class="card auth-card" tabindex="-1">${renderMain()}</main></div>`;
  const active = key();
  const nav = [ ['⌂', 'Visão geral', paths.dashboard, 'dashboard'], ['◇', 'Produtos', null], ['▣', 'Fornecimentos', paths.supplies, 'supplies'], ['▤', 'Demandas', paths.demand, 'demand'], ['⇄', 'Negociações', paths.negotiation, 'negotiation'], ['▧', 'Pedidos', paths.order, 'order'], ['♧', 'Fretes', state.profile === 'Transportadora' ? paths.freight : paths.tracking, active === 'freight' ? 'freight' : 'tracking'], ['▦', 'Empresas', null] ];
  return `<aside class="sidebar ${state.menu ? 'open' : ''}" id="sidebar" aria-label="Navegação principal">${button('×', 'close-menu', 'sidebar-close', 'aria-label="Fechar menu"')}<a class="brand" href="/dashboard" data-nav="/dashboard"><span class="brand-mark" aria-hidden="true"></span>Portal B2B</a><nav class="navlinks">${nav.map(([icon, text, route, navKey]) => route ? `<a href="${route}" data-nav="${route}" ${navKey === active ? 'aria-current="page"' : ''} class="${navKey === active ? 'active' : ''}"><span class="nav-icon" aria-hidden="true">${icon}</span>${text}</a>` : `<button type="button" aria-disabled="true" data-action="outside"><span class="nav-icon" aria-hidden="true">${icon}</span>${text}<span class="sr-only"> — fora do recorte</span></button><span class="nav-note">Fora do recorte demonstrativo</span>`).join('')}</nav>${button(state.auth ? 'Sair' : 'Sair da demonstração', 'logout', 'link-button')}<div class="sidebar-foot">Portal B2B UX • demonstração<br>Dados sintéticos • sessão local</div></aside><div class="mobile-nav-backdrop" data-action="close-menu"></div>
  <header class="topbar">${button('☰ Menu', 'toggle-menu', 'menu-toggle', `aria-controls="sidebar" aria-expanded="${state.menu}"`)}<div class="global-search"><label class="sr-only" for="global-search">Busca global demonstrativa</label><input id="global-search" placeholder="Buscar produtos, empresas, demandas… (demo)" aria-describedby="global-search-help"><span id="global-search-help" class="sr-only">A busca global é demonstrativa e não consulta dados remotos. Use os filtros da tela.</span></div><div class="account">${button('♧', 'notifications', 'icon-button', 'aria-label="Notificações demonstrativas"')}<span class="avatar" aria-hidden="true">${esc(initials(who()))}</span><div><strong class="user-name">${esc(who())}</strong><div class="profile"><label for="profile">${state.auth ? 'Perfil • definido pelo Identity-Service' : 'Perfil demonstrativo • sem autenticação'}</label><select id="profile" ${state.auth ? 'disabled' : ''}>${PROFILES.map(p => `<option ${state.profile === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div></div>${button('⌄', 'account', 'icon-button', 'aria-label="Conta demonstrativa"')}</div></header>
  <section class="demo-bar" aria-label="Aviso de demonstração"><span>${state.auth ? '<strong>SITE (Sprint 1)</strong> • Identidade real via Identity-Service. Dados de negócio fictícios, somente em memória. Sem transações nem GPS reais.' : '<strong>DEMONSTRAÇÃO SITE (Sprint 1)</strong> • Dados fictícios, somente em memória. Sem transações, GPS ou autenticação reais.'}</span>${button('Resetar demo', 'reset')}</section>
  <details class="demo-tools" ${state.tools ? 'open' : ''}><summary>Controles de demonstração e cenários</summary><div class="tool-grid">${[['delay', 'Atraso de 800 ms'], ['readError', 'Erro de leitura'], ['sendError', 'Erro de envio'], ['empty', 'Listas vazias'], ['mapError', 'Mapa indisponível'], ['expired', 'PROP-1 vencida']].map(([name, label]) => `<label><input type="checkbox" data-mock="${name}" ${state.mock[name] ? 'checked' : ''}>${label}</label>`).join('')}<label for="supply-fixture">Fornecimentos <select id="supply-fixture"><option ${state.supplyFixture === 'FOR-A' ? 'selected' : ''}>FOR-A</option><option ${state.supplyFixture === 'FOR-PAG' ? 'selected' : ''}>FOR-PAG</option></select></label>${button('Recarregar bloco', 'reload-block')}${button('Avançar 1 minuto', 'advance-minute')}${button('Avançar 1 dia', 'advance-day')}${button('Encerrar negociação', 'expire-negotiation')}</div><span class="clock" id="scenario-clock">${active ? `Cenário ${scenarios[active]} • relógio ${dateLabel(now(), true)} • America/Sao_Paulo • avanço somente pelos controles` : 'Rota sem cenário'}</span></details>
  <main id="main" tabindex="-1">${renderMain()}</main>`;
}
function renderMain() {
  const page = key();
  if (page === 'entry') return entry();
  if (!page) return `<section class="card context-gate"><h1>Página não encontrada</h1><p>A URL não faz parte das sete telas desta demonstração.</p>${link('Voltar à visão geral', paths.dashboard)}</section>`;
  if (state.profile !== roles[page]) return `<section class="card context-gate"><h1>Trocar contexto demonstrativo</h1><p>A tela <strong>${titles[page]}</strong> pertence ao perfil <strong>${roles[page]}</strong>. Seu perfil atual é ${state.profile}.</p><p>${state.auth ? 'Seu papel vem do Identity-Service. Saia e entre com outro contexto para acessar esta tela.' : 'Esta escolha é somente uma simulação de perfil, sem autorização de servidor.'}</p><div class="actions">${state.auth ? '' : button(`Usar perfil ${roles[page]}`, 'accept-profile', 'primary')}${link('Voltar à visão geral', paths.dashboard)}</div></section>`;
  if (state.loading) return `<div class="read-state" aria-busy="true">${loadingHTML}</div>`;
  if (state.readFailed) return `<section class="card"><h1>${titles[page]}</h1><div class="error-box" role="alert">Falha ao carregar os dados simulados. Nenhuma alteração foi realizada.<br>${button('Tentar novamente', 'retry-read')}</div></section>`;
  return ({ dashboard, supplies, demand, negotiation, order, freight, tracking })[page]();
}
// R3: re-render destrói o elemento focado; devolve o foco ao mesmo controle (ou ao conteúdo principal se ele sumiu/foi desabilitado).
function focusKey() {
  const e = document.activeElement; if (!e || e === document.body) return null;
  if (e.id) return `#${CSS.escape(e.id)}`;
  if (e.dataset.mock) return `[data-mock="${e.dataset.mock}"]`;
  if (e.dataset.action) return `[data-action="${e.dataset.action}"]${e.dataset.id ? `[data-id="${e.dataset.id}"]` : ''}`;
  if (e.matches('.navlinks a')) return `.navlinks a[href="${e.getAttribute('href')}"]`;
  return null;
}
function keepFocus(rerender) {
  const k = focusKey(); rerender();
  if (k && document.activeElement === document.body) { const el = $(k); if (el && !el.disabled) el.focus({ preventScroll: true }); else $('#main')?.focus({ preventScroll: true }); }
}
function focusHeading(selector = '#main h1') { const h = $(selector) || $('#main'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } // título já está no topo; sem salto de rolagem
function render() { keepFocus(() => { $('#app').innerHTML = shell(); document.title = `${state.auth && key() === 'entry' ? 'Entrar' : titles[key()] || 'Página não encontrada'} — Portal B2B`; bind(); }); }
function renderContent() { keepFocus(() => { $('#main').innerHTML = renderMain(); bindContent(); }); }
const who = () => state.auth ? (state.auth.user?.name || 'Usuário autenticado') : 'João Silva';
const initials = name => name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
// Tela de acesso própria do portal (sem sidebar/topbar): login e, se a conta tiver mais de um vínculo, escolha de contexto.
function identityEntry() {
  const contexts = state.auth.contexts;
  const brand = '<div class="brand"><span class="brand-mark" aria-hidden="true"></span>Portal B2B</div>';
  if (contexts) { // login feito; falta escolher empresa e papel
    const options = contexts.flatMap(c => c.available_scopes.filter(s => SCOPE_TO_PROFILE[s]).map(s => [c, s]));
    return `${brand}<h1>Escolha o contexto</h1><p class="auth-sub">Selecione a empresa e o papel desta sessão.</p><div class="actions">${options.map(([c, s]) => button(`${esc(c.legal_name)} — ${SCOPE_TO_PROFILE[s]}`, 'pick-context', 'primary', `data-id="${esc(c.tenant_id)}|${s}"`)).join('') || '<p class="auth-sub">Nenhum papel desta conta tem tela no portal.</p>'}</div><p class="auth-foot">${button('Entrar com outra conta', 'logout', 'link-button')}</p>`;
  }
  return `${brand}<h1>Entrar</h1><p class="auth-sub">Acesse o portal com a sua conta.</p><form id="login-form" novalidate><div class="field"><label for="login-email">E-mail</label><input id="login-email" type="email" autocomplete="username" required></div><div class="field"><label for="login-password">Senha</label><input id="login-password" type="password" autocomplete="current-password" required></div>${formStatus}<button type="submit" class="primary">Entrar</button></form><p class="auth-foot">Acesso protegido pelo Identity-Service.</p>`;
}
// Escolhido o contexto, o papel do Identity define o perfil do portal; papel sem tela (ex.: TENANT_ADMIN) encerra a sessão.
function enterContext(context) {
  const profile = auth.profileOf(context);
  if (!profile) { auth.logout().catch(() => {}); state.auth = { user: null, contexts: null }; render(); toast(`O papel ${context.active_scope} não tem tela neste portal.`); return; }
  state.auth.contexts = null; state.profile = profile; navigate(paths[LANDING[profile]]);
}
async function submitLogin(form) {
  const status = $('.form-status', form), submit = $('button[type="submit"]', form);
  submit.disabled = true; status.className = 'form-status'; status.textContent = '';
  try {
    const r = await auth.login($('#login-email').value.trim(), $('#login-password').value);
    state.auth = { user: r.user, contexts: r.context ? null : r.contexts };
    if (r.context) enterContext(r.context); else render();
  } catch (error) {
    status.className = 'form-status error-box'; status.textContent = error.status === 502 ? 'Identity-Service indisponível. Tente novamente.' : error.message;
    submit.disabled = false;
  }
}
function entry() {
  if (state.auth) return identityEntry();
  return `<section class="card context-gate"><h1>Entrada demonstrativa</h1><p>Escolha o perfil para explorar o portal. <strong>Isto não é login:</strong> não há senha, conta, sessão ou servidor, e a escolha não prova identidade nem concede permissões reais.</p><div class="actions">${PROFILES.map(p => button(`Entrar como ${p}`, 'enter-profile', 'primary', `data-id="${p}"`)).join('')}</div></section>`;
}
function pageHead(title, subtitle, actions = '') { return `<div class="page-head"><div><h1>${title}</h1><p>${subtitle}</p></div>${actions}</div>`; }
function kpi(title, value, icon, detail = '') { return `<div class="card kpi"><span class="kpi-icon" aria-hidden="true">${icon}</span><div>${title}<br><strong>${value}</strong>${detail}</div></div>`; }
function dashboard() {
  const data = fixtures['DASH-A'];
  const negotiations = state.mock.empty ? [] : data.negociacoes;
  const quotes = state.mock.empty ? [] : data.cotacoes;
  const activities = state.mock.empty ? [] : data.atividades;
  return `${pageHead('Visão geral', 'Acompanhe suas demandas, negociações, pedidos e fretes em um só lugar.', `<div class="actions">${link('+ Nova demanda', paths.demand, 'button-link primary-link')}</div>`)}<div class="kpis">${['Demandas ativas', 'Negociações abertas', 'Pedidos em andamento', 'Cotações de frete'].map((name, i) => kpi(name, data.kpi_atuais[i], ['▤', '⇄', '▣', '♧'][i], `<span class="trend">↑ ${Math.round((data.kpi_atuais[i] / data.kpi_anteriores[i] - 1) * 100)}%</span><small>Base anterior: ${data.kpi_anteriores[i]} • ${data.periodo}</small>`)).join('')}</div>
  <section class="card flow"><div class="section-head"><div><h2>Fluxo operacional</h2><p class="muted">Visão ilustrativa do fluxo; não substitui o status de um pedido específico.</p></div>${unavailable('Ver todas as operações')}</div><ol class="steps"><li class="done"><span class="step-circle">1</span><span class="step-title">Demanda</span>${badge('Concluído')}<small>Registro da necessidade de compra.</small></li><li class="current"><span class="step-circle">2</span><span class="step-title">Negociação</span>${badge('Em andamento')}<small>Comparação e recebimento de propostas.</small></li><li><span class="step-circle">3</span><span class="step-title">Pedido e entrega</span>${badge('Pendente', 'gray')}<small>Emissão e acompanhamento ilustrativos.</small></li></ol></section>
  <div class="grid-2"><section class="card"><div class="section-head"><div><h2>Negociações recentes</h2><small>Amostra ilustrativa; não representa o total dos KPIs.</small></div>${unavailable('Ver todas')}</div>${negotiations.length ? table(['Produto / Serviço', 'Tipo', 'Fornecedor', 'Valor', 'Status', 'Atualizado em', 'Ações'], negotiations.map(n => `<tr><td>${esc(n.produto)}</td><td>${n.tipo}</td><td>${n.fornecedor}</td><td>${money(n.valor_centavos)}</td><td>${badge(n.status)}</td><td>${dateLabel(n.atualizado_em)}</td><td>${n.rota ? link(`Abrir <span class="sr-only">${n.id}</span>`, n.rota) : '<button disabled title="Detalhe fora do recorte">Abrir — fora do recorte</button>'}</td></tr>`), 'Negociações recentes') : emptyHTML()}</section>
  <div class="stack"><section class="card"><div class="section-head"><div><h2>Cotações de frete</h2><small>Amostra independente, sem contratação efetiva.</small></div>${link('Solicitações de frete →', paths.freight)}</div>${quotes.length ? table(['Origem', 'Destino', 'Carga', 'Menor valor', 'Status'], quotes.map(q => `<tr><td>${q.origem}</td><td>${q.destino}</td><td>${q.carga} (${quantity(q.peso_kg / 1000)} t)</td><td>${money(q.menor_valor_centavos)}</td><td>${badge(q.status)}</td></tr>`), 'Cotações recentes') : emptyHTML()}</section>
  <section class="card"><div class="section-head"><h2>Atividades recentes</h2>${unavailable('Ver todas')}</div>${activities.length ? `<ol class="activity">${[...activities].sort((a, b) => b.data.localeCompare(a.data)).map(a => `<li><span class="activity-icon" aria-hidden="true">✓</span><span>${a.rota ? link(esc(a.texto), a.rota) : esc(a.texto)}</span><time datetime="${a.data}" title="${dateLabel(a.data, true)}">${relative(a.data, now())}</time></li>`).join('')}</ol>` : emptyHTML()}</section></div></div><p class="screen-reader-time spaced">${data.aviso} Relógio: ${dateLabel(now(), true)} (America/Sao_Paulo).</p>${state.draft ? `<div class="notice">Há um rascunho de demanda nesta sessão. ${link('Reabrir rascunho', paths.demand)}</div>` : ''}`;
}
function supplyRows() { return filterSupplies(state.mock.empty ? [] : state.supplies, state.supplyFilters); }
function supplies() {
  const m = stockMetrics(state.supplies), all = supplyRows(), pages = Math.max(1, Math.ceil(all.length / 10));
  state.page = Math.min(state.page, pages);
  const from = (state.page - 1) * 10, rows = all.slice(from, from + 10);
  return `${pageHead('Fornecimentos', 'Gerencie os produtos disponíveis para negociação.', `<div class="actions">${button('+ Novo fornecimento', 'new-supply', 'primary')}</div>`)}<div class="kpis">${kpi('Ofertas ativas', m.active, '▣', '<small>Calculado na lista completa</small>')}${kpi('Estoque disponível', `${quantity(m.stock)} t`, '▱', '<small>Soma de todos os status</small>')}${kpi('Em negociação', m.negotiating, '⇄', '<small>Calculado na lista completa</small>')}${kpi('Baixo estoque', m.low, '△', '<small>Quantidade inferior a 500 t</small>')}</div>
  <section class="card"><div class="section-head"><div><h2>Meus fornecimentos (${all.length})</h2><p class="muted">Acompanhe e gerencie seus produtos disponíveis.</p></div></div><form id="supply-filters" class="filters" role="search" aria-label="Filtrar fornecimentos"><div class="field search-field"><label for="supply-search">Buscar produto, categoria ou origem</label><input id="supply-search" name="search" value="${esc(state.supplyFilters.search)}" placeholder="Ex.: soja"></div>${field('sfilter', 'category', 'Categoria', state.supplyFilters.category, { options: [['', 'Todas as categorias'], 'Grãos', 'Insumos', 'Subprodutos'] })}${field('sfilter', 'status', 'Status', state.supplyFilters.status, { options: [['', 'Todos os status'], 'Ativo', 'Em negociação', 'Pausado'] })}${button('Limpar filtros', 'clear-supply-filters')}</form><div id="supply-results">${supplyTableHTML(rows, all, from)}</div></section>`;
}
function supplyTableHTML(rows, all, from) {
  return `${rows.length ? table(['Produto', 'Categoria', 'Origem', 'Quantidade', 'Preço unitário', 'Status', 'Atualizado em', 'Ações'], rows.map(i => `<tr data-id="${i.id}"><td>${esc(i.produto)}</td><td>${esc(i.categoria)}</td><td>${esc(i.origem)}</td><td>${quantity(i.qtd_t)} ${i.unidade}</td><td>${money(i.preco_centavos)} / ${i.unidade}</td><td>${badge(i.status, i.status === 'Em negociação' ? 'blue' : i.status === 'Pausado' ? 'warn' : '')}</td><td>${dateLabel(i.atualizado_em)}</td><td><button data-action="supply-details" data-id="${i.id}" aria-label="Detalhes de ${esc(i.produto)} ${i.id}">Detalhes</button></td></tr>`), 'Meus fornecimentos') : emptyHTML('Nenhum fornecimento encontrado.', button('Limpar filtros', 'clear-supply-filters'))}<div class="pagination"><span>Mostrando ${all.length ? from + 1 : 0}–${Math.min(from + 10, all.length)} de ${all.length} fornecimentos</span><div class="controls">${button('‹', 'prev-page', '', `aria-label="Página anterior" ${state.page <= 1 ? 'disabled' : ''}`)}<span>Página ${state.page} de ${Math.max(1, Math.ceil(all.length / 10))}</span>${button('›', 'next-page', '', `aria-label="Próxima página" ${from + 10 >= all.length ? 'disabled' : ''}`)}</div></div>`;
}
function refreshSupplyResults() { const all = supplyRows(); state.page = 1; $('#supply-results').innerHTML = supplyTableHTML(all.slice(0, 10), all, 0); bindActions($('#supply-results')); const h = $('#main h2'); if (h) h.textContent = `Meus fornecimentos (${all.length})`; }
function supplyForm() {
  const d = modal.data;
  return `<p>Publique um produto nesta sessão. Operação somente demonstrativa.</p><form id="supply-form" novalidate>${formStatus}${field('supply', 'produto', 'Produto', d.produto, { required: true, full: true, attrs: 'list="product-options"' })}<datalist id="product-options"><option>Soja em grão</option><option>Milho</option><option>Fertilizante NPK</option></datalist><div class="form-grid">${field('supply', 'quantidade', 'Quantidade', d.quantidade, { required: true, attrs: 'inputmode="decimal"', hint: 'Até três casas decimais; sem separador de milhares.' })}${field('supply', 'unidade', 'Unidade', d.unidade, { required: true, options: units })}</div>${field('supply', 'preco', `Preço unitário (R$ / ${d.unidade || 'unidade'})`, d.preco, { required: true, attrs: 'inputmode="decimal"', hint: 'Até duas casas decimais; por unidade selecionada.' })}${field('supply', 'categoria', 'Categoria', d.categoria, { options: ['Grãos', 'Insumos', 'Subprodutos'] })}${field('supply', 'origem', 'Origem', d.origem, { required: true, attrs: 'placeholder="Cidade-UF, ex.: Sorriso-MT"' })}<div class="notice">Demonstração: não publica no servidor. Reload ou reset restaura a lista original.</div><div class="dialog-actions"><button class="primary" type="submit">Publicar fornecimento</button>${button('Cancelar', 'close-dialog')}</div></form>`;
}
function demandSummary() {
  const d = state.demand, value = decimal(d.quantidade, 3);
  return `<h2>Resumo da demanda</h2><p class="muted">Confira as informações antes de continuar.</p>${summaryList([['Produto ou serviço', esc(d.produto.trim() || 'Não informado')], ['Quantidade' + (d.tipo === 'recorrente' ? ' por ocorrência' : ''), value === null ? 'Não informado' : `${quantity(value / 1000)} ${esc(d.unidade)}`], ['Unidade', esc(d.unidade || 'Não informado')], ['Local de entrega', esc(d.local.trim() || 'Não informado')], ['Data necessária', dateLabel(d.data)], ['Tipo de demanda', d.tipo === 'recorrente' ? 'Demanda recorrente' : 'Demanda única'], ...(d.tipo === 'recorrente' ? [['Frequência', esc(d.frequencia || 'Não informado')], ['Data final', dateLabel(d.fim)]] : [])])}<div class="notice">Publicação simulada, sem matching real. Cenário DEM-A independente da negociação histórica.</div>`;
}
function demand() {
  const d = state.demand, step = state.demandStep;
  if (state.demandPublished) return `${link('← Voltar à visão geral', paths.dashboard, 'back')}${pageHead('Demanda publicada em demonstração', 'Registro mantido somente na memória desta sessão.')}<div class="success-box" role="status"><strong>${state.demandPublished.id}</strong> • Demanda criada uma única vez. Não houve matching ou envio real.</div><div class="grid-2"><section class="card">${demandSummary()}</section><section class="card"><h2>Próxima ação</h2>${button('Criar outra demanda', 'another-demand', 'primary')}<p class="muted spaced">Reset ou reload limpa todos os registros demo.</p></section></div>`;
  return `${link('← Voltar à visão geral', paths.dashboard, 'back')}${pageHead('Nova demanda', 'Informe sua necessidade de compra para esta demonstração.')}<ol class="steps wizard-steps" aria-label="Etapas da demanda">${['Informações', 'Recorrência', 'Revisão'].map((name, i) => `<li class="${i + 1 === step ? 'current' : i + 1 < step ? 'done' : ''}" ${i + 1 === step ? 'aria-current="step"' : ''}><span class="step-circle">${i + 1}</span><span class="step-title">${name}${i === 1 && d.tipo === 'unica' ? ' — Não aplicável' : ''}</span></li>`).join('')}</ol><div class="grid-2"><section class="card"><h2 tabindex="-1">${['Informações da demanda', 'Detalhes da recorrência', 'Revisão da demanda'][step - 1]}</h2><form id="demand-form" novalidate>${formStatus}${step === 1 ? `<p class="muted">Descreva o que você precisa comprar.</p>${field('demand', 'produto', 'Produto ou serviço', d.produto, { required: true, attrs: 'placeholder="Ex.: Soja em grão"' })}<div class="form-grid">${field('demand', 'quantidade', d.tipo === 'recorrente' ? 'Quantidade por ocorrência' : 'Quantidade', d.quantidade, { required: true, attrs: 'inputmode="decimal"', hint: 'Positiva, até três casas decimais.' })}${field('demand', 'unidade', 'Unidade', d.unidade, { required: true, options: units })}</div>${field('demand', 'local', 'Local de entrega', d.local, { required: true, attrs: 'placeholder="Cidade-UF"' })}${field('demand', 'data', 'Data necessária / primeira entrega', d.data, { required: true, type: 'date', hint: `Data mínima do cenário: ${dateLabel(civilDay(now()))}.` })}<fieldset><legend>Tipo de demanda</legend><div class="radio-options"><label class="radio-card"><input type="radio" name="tipo" value="unica" ${d.tipo === 'unica' ? 'checked' : ''}><span><strong>Demanda única</strong><small>Uma única entrega em data específica.</small></span></label><label class="radio-card"><input type="radio" name="tipo" value="recorrente" ${d.tipo === 'recorrente' ? 'checked' : ''}><span><strong>Demanda recorrente</strong><small>Quantidade por ocorrência.</small></span></label></div></fieldset>` : step === 2 ? `<p class="muted">Quantidade informada: ${esc(d.quantidade)} ${esc(d.unidade)} por ocorrência. Frequência e fim são configurados somente nesta etapa.</p>${field('demand', 'frequencia', 'Frequência', d.frequencia, { required: true, options: [['', 'Selecione…'], ['semanal', 'Semanal'], ['quinzenal', 'Quinzenal'], ['mensal', 'Mensal']] })}${field('demand', 'fim', 'Data final', d.fim, { required: true, type: 'date', hint: `Igual ou posterior à primeira entrega (${dateLabel(d.data)}).` })}` : `${demandSummary()}<p class="muted spaced">Revise os dados. Publicar cria um ID demonstrativo nesta sessão.</p>`}<div class="form-footer">${step > 1 ? button('← Voltar', 'demand-back') : button('Cancelar', 'cancel-demand')}<button type="submit" class="primary">${step === 3 ? 'Publicar demanda' : 'Continuar →'}</button></div></form></section><aside class="stack"><section class="card" id="demand-summary">${demandSummary()}</section><section class="card"><h2>Rascunho local</h2><p class="muted">Antes de salvar: o rascunho existe somente na memória da sessão. Recarregar ou resetar apaga os dados; não há armazenamento em servidor.</p>${button('Salvar rascunho', 'save-draft')}${state.draft ? button('Reabrir rascunho', 'reopen-draft') : ''}</section></aside></div>`;
}
function proposalBlocked(p) { return state.mock.expired && p.id === 'PROP-1' || isExpired(p.expiresAt, now('negotiation')) || isExpired(fixtures['NEG-A'].expiresAt, now('negotiation')); }
function negotiationBlocked() { const p = fixtures['NEG-A'].propostas.find(p => p.id === state.selectedProposal); return !p ? 'Selecione uma proposta para continuar.' : state.supplier ? 'Fornecedor já selecionado nesta demonstração.' : proposalBlocked(p) ? 'Prazo encerrado ou proposta vencida. Seleção e contraproposta indisponíveis.' : ''; }
function timerText() {
  const seconds = Math.max(0, Math.ceil((new Date(fixtures['NEG-A'].expiresAt) - now('negotiation')) / 1000));
  return `${String(Math.floor(seconds / 3600)).padStart(2, '0')}h ${String(Math.floor(seconds / 60) % 60).padStart(2, '0')}min ${String(seconds % 60).padStart(2, '0')}s`;
}
function negotiation() {
  const data = fixtures['NEG-A'];
  const proposals = state.mock.empty ? [] : [...data.propostas].sort((a, b) => (state.sort === 'asc' ? a.total_centavos - b.total_centavos : b.total_centavos - a.total_centavos) || a.id.localeCompare(b.id));
  return `${link('← Voltar à visão geral', paths.dashboard, 'back')}${pageHead('Negociação #NG-2048', 'Compare propostas e escolha as condições para sua empresa.', `<div class="counter">Encerra em <strong id="neg-countdown">${timerText()}</strong><small>Limite: ${dateLabel(data.expiresAt, true)} (America/Sao_Paulo)</small></div>`)}<section class="card flow"><ol class="steps"><li class="done"><span class="step-circle">✓</span><span class="step-title">Demanda publicada</span><small>${dateLabel(data.publicada_em, true)}</small></li><li class="current"><span class="step-circle">2</span><span class="step-title">Propostas recebidas</span><small>Compare e negocie.</small></li><li class="${state.supplier ? 'done' : ''}"><span class="step-circle">${state.supplier ? '✓' : '3'}</span><span class="step-title">Fornecedor selecionado</span><small>${state.supplier ? esc(state.supplier.fornecedor) : 'Aguardando sua escolha'}</small></li></ol></section><div class="grid-2"><section class="card"><div class="section-head"><h2>Propostas recebidas (${proposals.length})</h2><div class="field"><label for="proposal-sort">Ordenar por valor da proposta</label><select id="proposal-sort"><option value="asc" ${state.sort === 'asc' ? 'selected' : ''}>Valor total (menor primeiro)</option><option value="desc" ${state.sort === 'desc' ? 'selected' : ''}>Valor total (maior primeiro)</option></select></div></div><p class="muted">Ordenação por valor total. Não inclui frete FOB desconhecido e não calcula custo posto no destino.</p><div role="radiogroup" aria-label="Escolha uma proposta">${proposals.length ? proposals.map(p => `<article class="proposal ${p.destaque_ilustrativo ? 'featured' : ''}" data-proposal="${p.id}"><div class="proposal-header"><input type="radio" id="${p.id}" name="proposal" value="${p.id}" aria-label="Selecionar proposta ${p.fornecedor}" ${state.selectedProposal === p.id ? 'checked' : ''} ${proposalBlocked(p) || state.supplier ? 'disabled' : ''}><div><label for="${p.id}"><h3>${p.fornecedor}</h3></label><small>★ ${quantity(p.reputacao_demo)} (${p.avaliacoes_demo} avaliações fictícias)</small><br><small>${p.verificado_demo ? '✓ Verificação demonstrativa • ' : ''}Reputação demo</small></div><div class="validity"><span class="proposal-state">${badge(proposalBlocked(p) ? 'Proposta vencida' : 'Proposta válida', proposalBlocked(p) ? 'error' : '')}</span><small>Válida até ${dateLabel(p.expiresAt, true)}</small></div></div><div class="proposal-values"><div><small>Valor total</small><strong>${money(p.total_centavos)}</strong>${p.destaque_ilustrativo ? '<span class="badge featured-note">★ Destaque ilustrativo — sem recomendação automática</span>' : ''}</div><div><small>Preço unitário</small>${money(p.preco_t_centavos)} / t</div><div><small>Prazo de entrega</small>${p.prazo_dias} dias</div><div><small>Origem</small>${p.origem}</div><div><small>Frete</small>${p.frete}</div></div></article>`).join('') : emptyHTML('Nenhuma proposta disponível.')}</div></section><aside class="card"><h2>Resumo da demanda</h2>${summaryList([['Produto', data.produto], ['Quantidade', `${quantity(data.quantidade_t)} t`], ['Destino', data.destino], ['Data de entrega desejada', dateLabel(data.entrega)], ['Modalidade', data.modalidade], ['Descrição', data.descricao]])}<div class="notice">NG-2048 é um cenário independente de PD-4578. Selecionar fornecedor não cria o pedido histórico.</div><div class="neg-actions"><p id="neg-reason" class="muted">${negotiationBlocked()}</p>${button('Enviar contraproposta', 'counteroffer', '', `id="counteroffer-btn" ${negotiationBlocked() ? 'disabled' : ''}`)}${button('Selecionar fornecedor', 'select-supplier', 'primary', `id="select-supplier-btn" ${negotiationBlocked() ? 'disabled' : ''}`)}</div>${state.supplier ? `<div class="success-box" role="status">Fornecedor selecionado em demonstração: ${state.supplier.fornecedor}. ID ${state.supplier.id}.</div>` : ''}${state.counters.length ? `<div class="published-list"><h3>Contrapropostas demo</h3><ul>${state.counters.map(c => `<li>${c.id} • ${esc(c.fornecedor)} • ${money(c.valor_centavos)} • ${c.prazo} dias</li>`).join('')}</ul></div>` : ''}</aside></div>`;
}
function order() {
  const data = fixtures['PED-A'], total = orderTotals(data.itens, data.frete_centavos);
  const labels = { criado: 'Criado', confirmado: 'Confirmado', preparacao: 'Preparação', em_transporte: 'Em transporte' };
  const events = state.mock.empty ? [] : data.eventos;
  return `${link('← Voltar à visão geral', paths.dashboard, 'back')}${pageHead(`Pedido #4578 ${badge('Em andamento')}`, 'Acompanhe todas as etapas da operação histórica independente.', `<div class="actions">${button('↓ Baixar pedido', 'download-order')}${button('Falar com fornecedor', 'contact-supplier')}</div>`)}<section class="card flow"><ol class="steps">${data.eventos.map((e, i) => `<li class="${i === 3 ? 'current' : 'done'}"><span class="step-circle">${i < 3 ? '✓' : '4'}</span><span class="step-title">${labels[e.status]}</span><small>Realizado: ${dateLabel(e.data, true)}</small></li>`).join('')}<li><span class="step-circle">5</span><span class="step-title">Entregue</span><small>Previsão pendente: ${dateLabel(data.previsao)}</small></li></ol></section><div class="grid-2"><div class="stack"><section class="card"><h2>Itens do pedido</h2>${state.mock.empty ? emptyHTML('Nenhum item disponível neste cenário de lista vazia.') : table(['Produto', 'Quantidade', 'Preço unitário', 'Total'], data.itens.map((i, ix) => `<tr><td>${i.produto}</td><td>${quantity(i.qtd_milesimos / 1000)} ${i.unidade}</td><td>${money(i.preco_centavos)} / ${i.unidade}</td><td>${money(total.lines[ix])}</td></tr>`).concat(`<tr><td>${data.servico_frete.descricao}<small>${data.servico_frete.origem} → ${data.servico_frete.destino}</small></td><td>1 serviço</td><td>${money(data.servico_frete.valor_centavos)}</td><td>Incluído no frete; fora do subtotal</td></tr>`), 'Itens do pedido PD-4578')}</section><section class="card"><h2>Histórico do pedido</h2><p class="muted">America/Sao_Paulo • do evento mais recente ao mais antigo.</p>${events.length ? `<ol class="timeline">${[...events].sort((a, b) => b.data.localeCompare(a.data)).map(e => `<li><strong>${labels[e.status]}</strong><time datetime="${e.data}">${dateLabel(e.data, true)} • realizado</time><small>${({ criado: 'Pedido registrado na demonstração histórica.', confirmado: 'Fornecedor confirmou o pedido.', preparacao: 'Separação dos itens concluída.', em_transporte: 'Carga coletada e em trânsito para Santos-SP.' })[e.status]}</small></li>`).join('')}</ol>` : emptyHTML('Nenhum evento disponível.')}</section></div><div class="stack"><section class="card"><h2>Fornecedor</h2><h3>${data.fornecedor}</h3><p>${data.contato}</p><div class="notice">Dados fictícios. Não há telefone, e-mail ou canal externo ativo.</div></section><section class="card"><h2>Entrega</h2>${summaryList([['Destino', data.destino], ['Transportadora', data.transportadora], ['Previsão', `${dateLabel(data.previsao)} • pendente`], ['Rastreio histórico', data.codigo_rastreio_historico]])}<p class="muted spaced">Rastreio histórico indisponível neste recorte. Não corresponde à entrega FR-1084 de setembro.</p></section><section class="card"><h2>Resumo financeiro</h2>${summaryList([['Subtotal dos produtos', money(total.subtotal)], ['Frete (somado uma vez)', money(total.freight)], ['Total do pedido', money(total.total), 'total']])}<small>Arredondamento por linha em centavos (half-up). Valores demonstrativos.</small></section></div></div>`;
}
function freight() {
  const rows = filterLoads(state.mock.empty ? [] : fixtures['FRT-A'].cargas, state.appliedLoads);
  const selected = fixtures['FRT-A'].cargas.find(c => c.id === state.loadId);
  return `${pageHead('Solicitações de frete', 'Encontre cargas disponíveis e envie suas cotações demonstrativas.')}<div class="grid-2 quote-layout"><div class="stack"><section class="card"><form id="load-filters" class="filters" role="search" aria-label="Filtrar cargas">${field('load-filter', 'origem', 'Origem', state.loadFilters.origem, { attrs: 'placeholder="Ex.: Sorriso-MT"' })}${field('load-filter', 'destino', 'Destino', state.loadFilters.destino, { attrs: 'placeholder="Ex.: Santos-SP"' })}${field('load-filter', 'carga', 'Tipo de carga', state.loadFilters.carga, { attrs: 'placeholder="Ex.: soja" list="cargo-types"' })}<datalist id="cargo-types"><option>Soja</option><option>Milho</option><option>Fertilizante</option><option>Açúcar</option></datalist>${field('load-filter', 'coleta', 'Data de coleta', state.loadFilters.coleta, { type: 'date' })}<button type="submit" class="primary">Buscar cargas</button>${button('Limpar filtros', 'clear-load-filters')}</form></section><section class="card"><div class="section-head"><div><h2>Cargas disponíveis</h2><p class="muted">Mostrando ${rows.length} cargas encontradas</p></div><small>Coleta mais recente primeiro; empate por ID crescente.</small></div>${rows.length ? table(['Origem → Destino', 'Carga', 'Peso', 'Data de coleta', 'Prazo de entrega', 'Status', 'Ações'], rows.map(c => `<tr class="${c.id === state.loadId ? 'selected' : ''}" data-id="${c.id}"><td>${c.origem} → ${c.destino}<small>${c.id}${c.id === state.loadId ? ' • selecionada' : ''}</small></td><td>${c.carga}</td><td>${quantity(c.peso_kg / 1000)} t</td><td>${dateLabel(c.coleta)}</td><td>${dateLabel(c.prazo)}</td><td>${badge(c.status)}</td><td>${button(c.id === state.loadId ? 'Selecionada' : 'Cotar', 'choose-load', '', `data-id="${c.id}" aria-label="${c.id === state.loadId ? 'Selecionada' : 'Cotar'} carga ${c.id}" aria-pressed="${c.id === state.loadId}"`)}</td></tr>`), 'Cargas disponíveis') : emptyHTML('Nenhuma carga encontrada.', button('Limpar filtros', 'clear-load-filters'))}</section>${state.quotes.length ? `<section class="card"><h2>Cotações enviadas em demonstração</h2><ul>${state.quotes.map(q => `<li>${q.id} • carga ${q.carga_id} • ${money(q.valor_centavos)} • entrega ${dateLabel(q.entrega)}</li>`).join('')}</ul></section>` : ''}</div><aside class="card quote-panel" id="quote-panel"><h2>Enviar cotação</h2><p class="muted">Operação simulada, sem contratação real.</p>${selected ? quoteForm(selected) : `<div class="empty"><strong>Selecione uma carga para cotar.</strong><p>O painel exibirá o ID e os dados da linha escolhida.</p></div><button disabled>Enviar cotação — selecione uma carga</button>`}</aside></div>`;
}
function quoteForm(load) {
  const d = state.quote;
  return `<h3>Detalhes da carga ${load.id}</h3>${summaryList([['Origem', load.origem], ['Destino', load.destino], ['Carga', load.carga], ['Peso', `${quantity(load.peso_kg / 1000)} t (${quantity(load.peso_kg)} kg)`], ['Data de coleta', dateLabel(load.coleta)], ['Prazo de entrega', dateLabel(load.prazo)], ['Status', badge(load.status)]])}<form id="quote-form" novalidate class="spaced">${formStatus}${state.quoteSent ? `<div class="success-box" id="quote-sent" tabindex="-1" role="status">Cotação enviada em demonstração: ${state.quoteSent.id} • vinculada a ${state.quoteSent.carga_id}.</div>` : ''}${field('quote', 'valor', 'Valor do frete (R$)', d.valor, { required: true, attrs: 'inputmode="decimal"', hint: 'Valor positivo, até duas casas decimais.' })}${field('quote', 'entrega', 'Data estimada de entrega', d.entrega, { required: true, type: 'date', hint: `Entre ${dateLabel(load.coleta)} e ${dateLabel(load.prazo)}, inclusive.` })}${field('quote', 'validade', 'Validade da proposta', d.validade, { required: true, type: 'date', hint: `Igual ou posterior a ${dateLabel(civilDay(now()))}.` })}${field('quote', 'observacoes', 'Observações (opcional)', d.observacoes, { textarea: true, hint: 'Até 500 caracteres, sem truncamento automático.' })}<p class="muted" id="quote-count" aria-live="polite">${d.observacoes.length}/500 caracteres</p><div class="notice">DEMONSTRAÇÃO • Os dados ficam somente nesta sessão.</div><div class="dialog-actions"><button type="submit" class="primary" ${state.quoteSent ? 'disabled' : ''}>Enviar cotação</button></div></form>`;
}
function tracking() {
  const d = fixtures['RAS-A'];
  const events = state.mock.empty ? [] : d.eventos, docs = state.mock.empty ? [] : d.documentos;
  return `${link('← Voltar à visão geral', paths.dashboard, 'back')}${pageHead('Entrega #FR-1084', 'Acompanhe eventos e dados simulados; não há GPS ou acompanhamento em tempo real.', `<div class="actions">${button('△ Reportar ocorrência', 'incident', 'primary')}${button('Mais ações', 'tracking-actions')}</div>`)}<section class="card tracking-metrics"><div><small>Status da entrega</small><strong>${badge('Em transporte')}</strong></div><div><small>Progresso da rota</small><strong>${d.rota_percentual}%</strong><progress value="${d.rota_percentual}" max="100" aria-label="Progresso da rota: 68 por cento"></progress><small>${d.eventos_concluidos} de ${d.eventos_total} eventos concluídos (indicador separado)</small></div><div><small>Previsão de chegada</small><strong>${dateLabel(d.previsao, true)}</strong><small id="tracking-relative">${relative(d.previsao, now())}</small></div><div><small>Transportadora</small><strong>${d.transportadora}</strong><small>Dados fictícios</small></div><div><small>Veículo</small><strong>${d.veiculo}</strong><small>Demonstração</small></div></section><div class="grid-2"><section class="card"><h2>Mapa demonstrativo</h2>${state.mock.mapError ? `<div class="error-box" role="status">Mapa indisponível na simulação. Os dados da viagem continuam disponíveis abaixo.</div>` : `<div class="map" role="img" aria-label="Mapa estático demonstrativo: trajeto de Sorriso-MT a Santos-SP, veículo ABC-1D23 no percurso. Dados simulados, sem GPS real."><span class="map-note">DADOS SIMULADOS • mapa estático, sem GPS</span><svg viewBox="0 0 700 290" aria-hidden="true"><path d="M0 70L120 100L180 30L290 50L360 120L470 65L550 140L700 130M0 230L120 200L260 240L390 195L470 260L700 220M80 0L120 100L100 210L180 290M370 0L360 120L390 195L360 290M550 0L550 140L620 290" stroke="#c5d3d7" fill="none" stroke-width="2"/><path d="M150 65L190 100L220 120L260 150L310 178L360 190L420 218" fill="none" stroke="#689d0e" stroke-width="6"/><path d="M420 218L500 235L570 265" fill="none" stroke="#707d8b" stroke-width="4" stroke-dasharray="7 6"/><circle cx="150" cy="65" r="9" fill="#4b7800" stroke="white" stroke-width="4"/><circle cx="360" cy="190" r="14" fill="#497500" stroke="white" stroke-width="4"/><circle cx="570" cy="265" r="9" fill="#667085" stroke="white" stroke-width="4"/><text x="165" y="60" fill="#172615" font-size="15">Sorriso-MT • Origem</text><text x="360" y="166" fill="#172615" font-size="13">Veículo ABC-1D23</text><text x="485" y="285" fill="#172615" font-size="14">Santos-SP</text></svg><div class="map-legend">━ Rota percorrida • ┄ Rota restante • ● Veículo ilustrativo</div></div>`}<div class="map-labels"><strong>Origem: ${d.origem}</strong><strong>Destino: ${d.destino}</strong></div><p class="muted spaced">Último evento ocorrido: Previsão atualizada — ${dateLabel(d.eventos[3].data, true)}.</p><p class="muted">Última atualização: ${dateLabel(d.ultima_atualizacao, true)} • <span id="last-update-relative">${relative(d.ultima_atualizacao, now())}</span>. Posição histórica, sem tempo real.</p></section><section class="card"><h2>Linha do tempo</h2><p class="muted">Ordem temporal dos eventos • America/Sao_Paulo</p>${events.length ? `<ol class="timeline">${events.map(e => `<li class="${e.concluido ? '' : 'pending'}"><strong>${e.nome}</strong><small> — ${e.concluido ? 'Ocorrido' : 'Pendente / previsão'}</small><time datetime="${e.data}">${dateLabel(e.data, true)}</time>${e.descricao ? `<small>${e.descricao}</small>` : ''}</li>`).join('')}</ol>` : emptyHTML('Nenhum evento disponível.')}</section></div><div class="grid-3 spaced"><section class="card"><h2>Dados da carga</h2>${summaryList([['Produto', 'Soja'], ['Quantidade', `${quantity(d.quantidade_kg / 1000)} t / ${quantity(d.quantidade_kg)} kg`], ['Valor da carga', money(d.valor_centavos)], ['Origem', d.origem], ['Destino', d.destino], ['Data de coleta', dateLabel(d.coleta, true)]])}<p class="muted spaced">Cenário de setembro independente do pedido e cotações de abril.</p></section><section class="card"><h2>Motorista e veículo</h2>${summaryList([['Motorista', d.motorista], ['Placa', d.veiculo], ['Transportadora', d.transportadora]])}<div class="notice">Dados fictícios. Sem CPF, CNH, telefone real ou contatos externos.</div></section><section class="card"><h2>Documentos simulados</h2><div class="documents">${docs.length ? docs.map(doc => button(`▤ ${doc.nome}`, 'document', '', `data-id="${doc.id}"`)).join('') : emptyHTML('Nenhum documento disponível.')}</div><small>Somente avisos locais; não há emissão fiscal ou download privado.</small></section></div>${state.incidents.length ? `<section class="card spaced"><h2>Ocorrências demo • FR-1084</h2><ul>${state.incidents.map(i => `<li>${i.id} • ${esc(i.tipo)} • ${esc(i.descricao)}</li>`).join('')}</ul></section>` : ''}`;
}

function resetData() {
  state.supplies = copy(fixtures[state.supplyFixture].itens); state.supplyFilters = { search: '', category: '', status: '' }; state.page = 1;
  state.demand = blankDemand(); state.demandStep = 1; state.draft = null; state.demandDirty = false; state.demandPublished = null; state.demands = [];
  state.loadFilters = { origem: '', destino: '', carga: '', coleta: '' }; state.appliedLoads = copy(state.loadFilters); state.loadId = null; state.quote = blankQuote(); state.quotes = []; state.quoteSent = null;
  state.selectedProposal = null; state.supplier = null; state.counters = []; state.incidents = []; state.id = 0; state.offset = {}; state.clockAnchor = performance.now();
  state.mock = { delay: false, readError: false, sendError: false, empty: false, mapError: false, expired: false }; state.readFailed = false; state.loading = false; state.sending.clear();
}
function dirtyPage() { return key() === 'demand' && state.demandDirty || key() === 'freight' && quoteDirty(); }
function quoteDirty() { return !state.quoteSent && Object.values(state.quote).some(v => String(v).trim()); }
function navigate(route, { replace = false, skipGuard = false } = {}) {
  if (state.sending.size) { announce('Aguarde a conclusão do envio demonstrativo antes de navegar.'); return; }
  if (!skipGuard && dirtyPage()) { confirmDiscard(() => navigate(route, { replace, skipGuard: true }), 'Há alterações não salvas nesta tela.', 'Descartar e sair'); return; }
  if (key() === 'demand' && state.demandDirty) { state.demand = state.draft ? copy(state.draft.data) : blankDemand(); state.demandStep = state.draft?.step || 1; state.demandDirty = false; }
  if (key() === 'freight' && quoteDirty()) { state.quote = blankQuote(); state.quoteSent = null; }
  state.route = route; state.menu = false;
  if (replace) history.replaceState({}, '', route); else if (location.pathname !== route) history.pushState({}, '', route);
  loadPage(true); window.scrollTo({ top: 0 });
}
async function loadPage(moveFocus = false) {
  const token = ++readToken;
  state.readFailed = false; state.loading = state.mock.delay; render();
  if (state.mock.delay) await new Promise(resolve => setTimeout(resolve, 800));
  if (token !== readToken) return;
  state.loading = false; state.readFailed = state.mock.readError; render();
  if (moveFocus) focusHeading(); // R3: troca de tela leva o foco ao título (anunciado por leitores de tela)
}
function confirmDiscard(onDiscard, message = 'Há alterações não salvas.', discardText = 'Descartar', continueText = 'Continuar editando') {
  if ($('#confirm-dialog')) return;
  const previous = document.activeElement;
  const confirm = document.createElement('dialog'); confirm.id = 'confirm-dialog'; confirm.setAttribute('aria-labelledby', 'confirm-title');
  confirm.innerHTML = `<h2 id="confirm-title">Descartar alterações?</h2><p>${esc(message)}</p><p class="muted">Cancelar não cria registros.</p><div class="dialog-actions"><button type="button" data-confirm="continue">${continueText}</button><button type="button" class="danger" data-confirm="discard">${discardText}</button></div>`;
  document.body.append(confirm);
  const close = () => { confirm.close(); confirm.remove(); if (previous?.isConnected) previous.focus(); };
  $('[data-confirm="continue"]', confirm).onclick = close;
  $('[data-confirm="discard"]', confirm).onclick = () => { close(); onDiscard(); };
  confirm.addEventListener('cancel', e => { e.preventDefault(); close(); });
  confirm.showModal(); $('[data-confirm="continue"]', confirm).focus();
}
function openModal(kind, title, data = {}, drawer = false) {
  modalTrigger = document.activeElement; modal = { kind, title, data, dirty: false };
  dialog.className = drawer ? 'drawer' : '';
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2>${button('×', 'close-dialog', '', 'aria-label="Fechar"')}</div>${kind !== 'notice' ? `<label class="modal-mock"><input type="checkbox" id="modal-send-error" ${state.mock.sendError ? 'checked' : ''}>Simular erro de envio neste formulário</label>` : ''}<div class="dialog-content">${modalBody()}</div>`;
  if ($('#modal-send-error')) $('#modal-send-error').onchange = e => { state.mock.sendError = e.target.checked; const global = $('[data-mock="sendError"]'); if (global) global.checked = e.target.checked; };
  bindActions(dialog); bindModal(); dialog.showModal();
  const initial = $('form input, form select, form textarea', dialog) || $('button', dialog); initial?.focus();
}
function modalBody() {
  if (modal.kind === 'supply') return supplyForm();
  if (modal.kind === 'notice') return `<p>${esc(modal.data.text)}</p><div class="notice">Demonstração local • recurso produtivo fora do recorte. Sem envio, emissão fiscal ou download real.</div><div class="dialog-actions">${button('Fechar', 'close-dialog')}</div>`;
  if (modal.kind === 'select') {
    const p = modal.data.proposal;
    return `<p>Confirme a seleção do fornecedor nesta demonstração.</p>${summaryList([['Fornecedor', p.fornecedor], ['Valor total', money(p.total_centavos)], ['Prazo', `${p.prazo_dias} dias`], ['Frete', p.frete]])}<form id="select-form" novalidate>${formStatus}<div class="notice">Não cria PD-4578 nem realiza contratação real.</div><div class="dialog-actions">${button('Cancelar', 'close-dialog')}<button type="submit" class="primary">Confirmar seleção</button></div></form>`;
  }
  if (modal.kind === 'counter') return `<p>Destinatário: <strong>${modal.data.proposal.fornecedor}</strong> • ${modal.data.proposal.id}</p><form id="counter-form" novalidate>${formStatus}${field('counter', 'valor', 'Valor total da contraproposta (R$)', '', { required: true, attrs: 'inputmode="decimal"' })}${field('counter', 'prazo', 'Prazo de entrega (dias)', '', { required: true, attrs: 'inputmode="numeric"' })}${field('counter', 'mensagem', 'Mensagem (opcional)', '', { textarea: true, hint: 'Até 500 caracteres.' })}<p id="counter-count" class="muted">0/500 caracteres</p><div class="notice">Envio somente demonstrativo.</div><div class="dialog-actions">${button('Cancelar', 'close-dialog')}<button type="submit" class="primary">Confirmar contraproposta</button></div></form>`;
  if (modal.kind === 'incident') return `<p>Entrega <strong>FR-1084</strong> • ocorrência demonstrativa, sem atendimento externo.</p><form id="incident-form" novalidate>${formStatus}${field('incident', 'tipo', 'Tipo de ocorrência', '', { required: true, options: [['', 'Selecione…'], 'Atraso', 'Avaria', 'Divergência de carga', 'Outro'] })}${field('incident', 'descricao', 'Descrição', '', { required: true, textarea: true, hint: 'De 1 a 500 caracteres; sem truncamento automático.' })}<p class="muted" id="incident-count">0/500 caracteres</p><div class="notice">Protocolo local fictício, vinculado a FR-1084.</div><div class="dialog-actions">${button('Cancelar', 'close-dialog')}<button type="submit" class="primary">Enviar ocorrência</button></div></form>`;
  return '';
}
function closeModal(force = false) {
  if (!modal) return;
  if (state.sending.size && !force) { announce('Aguarde a conclusão do envio demonstrativo.'); return; }
  if (modal.dirty && !force) { confirmDiscard(() => closeModal(true)); return; }
  dialog.close(); modal = null; dialog.innerHTML = '';
  if (modalTrigger?.isConnected) modalTrigger.focus();
}
function notice(title, text) { openModal('notice', title, { text }); }
dialog.addEventListener('cancel', e => { e.preventDefault(); closeModal(); });
// Troca explícita de perfil: fica na tela se o novo perfil a possui; senão vai à tela inicial dele (a URL direta incompatível continua protegida por renderMain).
// O foco permanece no seletor (setas do teclado continuam percorrendo os perfis); a nova tela é anunciada em #announcer.
function selectProfile(profile) {
  state.profile = profile;
  if (canAccess(profile, key())) { render(); return; }
  state.route = paths[LANDING[profile]]; state.menu = false;
  history.pushState({}, '', state.route); loadPage(); window.scrollTo({ top: 0 });
  announce(`Perfil ${profile}: ${titles[key()]}`);
}
function bind() {
  bindActions($('#app')); bindContent();
  if (state.auth && key() === 'entry') return; // tela de acesso não tem topbar, seletor de perfil nem controles de demo
  $('#profile').onchange = e => {
    const profile = e.target.value;
    if (state.sending.size) { e.target.value = state.profile; announce('Aguarde a conclusão do envio demonstrativo antes de trocar de perfil.'); return; }
    if (dirtyPage()) { e.target.value = state.profile; confirmDiscard(() => { state.demand = state.draft ? copy(state.draft.data) : blankDemand(); state.demandStep = state.draft?.step || 1; state.demandDirty = false; state.quote = blankQuote(); selectProfile(profile); }, 'Trocar o contexto descarta alterações não salvas.'); }
    else selectProfile(profile);
  };
  $('.demo-tools').ontoggle = e => { state.tools = e.target.open; };
  $$('[data-mock]').forEach(control => { control.onchange = () => {
    state.mock[control.dataset.mock] = control.checked;
    if (['readError', 'delay'].includes(control.dataset.mock)) loadPage();
    else if (control.dataset.mock === 'expired') updateClock();
    else if (control.dataset.mock === 'sendError') { /* A falha não recarrega a tela nem remove feedback/dados para retry. */ }
    else renderContent();
  }; });
  $('#supply-fixture').onchange = e => { state.supplyFixture = e.target.value; state.supplies = copy(fixtures[state.supplyFixture].itens); state.page = 1; renderContent(); toast(`Cenário ${state.supplyFixture} carregado explicitamente.`); };
  const global = $('#global-search');
  global.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); notice('Busca global demonstrativa', 'A busca global não consulta serviços ou altera os filtros da tela. Use a busca contextual local.'); } };
}
function bindContent() {
  bindActions($('#main'));
  const loginForm = $('#login-form');
  if (loginForm) loginForm.onsubmit = e => { e.preventDefault(); submitLogin(loginForm); };
  const supplyFilters = $('#supply-filters');
  if (supplyFilters) {
    supplyFilters.onsubmit = e => e.preventDefault();
    $$('input, select', supplyFilters).forEach(el => { el.oninput = () => { state.supplyFilters[el.name] = el.value; refreshSupplyResults(); }; });
  }
  const demandForm = $('#demand-form');
  if (demandForm) {
    $$('input, select, textarea', demandForm).forEach(el => { el.oninput = () => {
      state.demand[el.name] = el.value; state.demandDirty = true;
      if (el.name === 'tipo') {
        if (el.value === 'unica') { state.demand.frequencia = ''; state.demand.fim = ''; }
        renderContent(); $(`input[name="tipo"][value="${el.value}"]`)?.focus();
      } else $('#demand-summary').innerHTML = demandSummary();
    }; });
    demandForm.onsubmit = async e => {
      e.preventDefault();
      const errors = validateDemand(state.demand, state.demandStep, now('demand'));
      if (!applyErrors(demandForm, errors)) return;
      if (state.demandStep < 3) { state.demandStep = state.demandStep === 1 && state.demand.tipo === 'unica' ? 3 : state.demandStep + 1; renderContent(); $('#main h2')?.focus(); announce(`Etapa ${state.demandStep}: ${state.demandStep === 2 ? 'Recorrência' : 'Revisão'}`); return; }
      if (state.demandPublished) return;
      await submit('demand', demandForm, () => {
        const d = state.demand;
        const payload = { id: newId('DEM'), produto: d.produto.trim(), quantidade_milesimos: decimal(d.quantidade, 3), unidade: d.unidade, local: d.local.trim(), data: d.data, tipo: d.tipo, ...(d.tipo === 'recorrente' ? { frequencia: d.frequencia, fim: d.fim } : {}) };
        state.demands.push(payload); state.demandPublished = payload; state.demandDirty = false; state.draft = null; renderContent(); focusHeading(); toast(`Demanda ${payload.id} publicada em demonstração. Sem matching real.`);
      });
    };
  }
  const sort = $('#proposal-sort');
  if (sort) sort.onchange = () => { state.sort = sort.value; renderContent(); $('#proposal-sort').focus(); };
  $$('input[name="proposal"]').forEach(el => { el.onchange = () => { state.selectedProposal = el.value; updateClock(); }; });
  const filters = $('#load-filters');
  if (filters) {
    $$('input', filters).forEach(el => { el.oninput = () => { state.loadFilters[el.name] = el.value; }; });
    filters.onsubmit = e => { e.preventDefault(); state.appliedLoads = copy(state.loadFilters); renderContent(); announce(`${filterLoads(fixtures['FRT-A'].cargas, state.appliedLoads).length} cargas encontradas.`); };
  }
  const quote = $('#quote-form');
  if (quote) {
    $$('input, textarea', quote).forEach(el => { el.oninput = () => { state.quote[el.name] = el.value; state.quoteSent = null; $('button[type="submit"]', quote).disabled = false; if (el.name === 'observacoes') $('#quote-count').textContent = `${el.value.length}/500 caracteres`; }; });
    quote.onsubmit = async e => {
      e.preventDefault(); if (state.quoteSent) return;
      const load = fixtures['FRT-A'].cargas.find(c => c.id === state.loadId), loadId = state.loadId;
      if (!applyErrors(quote, validateQuote(state.quote, load, now('freight')))) return;
      const snapshot = copy(state.quote);
      await submit('quote', quote, () => {
        const result = { id: newId('COT'), carga_id: loadId, valor_centavos: decimal(snapshot.valor, 2), entrega: snapshot.entrega, validade: snapshot.validade, observacoes: snapshot.observacoes };
        state.quotes.push(result); state.quoteSent = result; renderContent(); $('#quote-sent')?.focus(); toast(`Cotação ${result.id} enviada em demonstração para ${loadId}.`);
      });
    };
  }
}
function bindModal() {
  const form = $('form', dialog); if (!form) return;
  $$('input, select, textarea', form).forEach(el => { el.oninput = () => {
    modal.dirty = true; modal.data[el.name] = el.value;
    if (modal.kind === 'supply' && el.name === 'unidade') $('label[for="supply-preco"]', form).innerHTML = `Preço unitário (R$ / ${esc(el.value || 'unidade')})<span class="required" aria-hidden="true"> *</span>`;
    if (modal.kind === 'counter' && el.name === 'mensagem') $('#counter-count').textContent = `${el.value.length}/500 caracteres`;
    if (modal.kind === 'incident' && el.name === 'descricao') $('#incident-count').textContent = `${el.value.length}/500 caracteres`;
  }; });
  form.onsubmit = async e => {
    e.preventDefault(); if (!modal) return;
    const kind = modal.kind;
    const data = Object.fromEntries(new FormData(form));
    if ((kind === 'select' || kind === 'counter') && negotiationBlocked()) { $('.form-status', form).className = 'form-status error-box'; $('.form-status', form).textContent = negotiationBlocked(); return; }
    const errors = kind === 'supply' ? validateSupply(data) : kind === 'counter' ? validateCounter(data) : kind === 'incident' ? validateIncident(data) : {};
    if (!applyErrors(form, errors)) return;
    const proposal = modal.data.proposal;
    await submit(kind, form, () => {
      if ((kind === 'select' || kind === 'counter') && (proposalBlocked(proposal) || state.supplier)) throw Error('Prazo encerrado ou seleção já concluída. Nenhuma ação foi registrada.');
      if (kind === 'supply') {
        const supply = { id: newId('FOR'), produto: data.produto.trim(), categoria: data.categoria, qtd_t: decimal(data.quantidade, 3) / 1000, unidade: data.unidade, preco_centavos: decimal(data.preco, 2), origem: data.origem.trim(), status: 'Ativo', atualizado_em: civilDay(now('supplies')) };
        state.supplies.push(supply); state.supplyFilters = { search: '', category: '', status: '' }; state.page = Math.ceil(state.supplies.length / 10);
        closeModal(true); renderContent(); toast(`Fornecimento publicado em demonstração. ID ${supply.id}.`);
      } else if (kind === 'counter') {
        const counter = { id: newId('CONTRA'), proposta_id: proposal.id, fornecedor: proposal.fornecedor, valor_centavos: decimal(data.valor, 2), prazo: Number(data.prazo), mensagem: data.mensagem };
        state.counters.push(counter); closeModal(true); renderContent(); toast(`Contraproposta ${counter.id} registrada em demonstração para ${proposal.fornecedor}.`);
      } else if (kind === 'select') {
        state.supplier = { ...proposal, id: newId('SEL'), proposta_id: proposal.id }; closeModal(true); renderContent(); toast(`Fornecedor ${proposal.fornecedor} selecionado em demonstração. Não foi criado pedido histórico.`);
      } else if (kind === 'incident') {
        const incident = { id: newId('OCOR'), entrega_id: 'FR-1084', tipo: data.tipo, descricao: data.descricao.trim() };
        state.incidents.push(incident); closeModal(true); renderContent(); toast(`Ocorrência ${incident.id} registrada em demonstração para FR-1084.`);
      }
    });
  };
}
async function submit(id, form, onSuccess) {
  if (state.sending.has(id)) return;
  state.sending.add(id);
  const status = $('.form-status', form), fields = $$('input,select,textarea,button[type="submit"]', form);
  fields.forEach(el => { el.disabled = true; });
  form.setAttribute('aria-busy', 'true'); status.className = 'form-status notice'; status.textContent = 'Enviando em demonstração…';
  try {
    await new Promise(resolve => setTimeout(resolve, state.mock.delay ? 800 : 180));
    if (state.mock.sendError) throw Error('Falha no envio simulado. Os dados foram preservados; nenhuma operação foi criada.');
    onSuccess();
  } catch (error) {
    status.className = 'form-status error-box'; status.setAttribute('role', 'alert'); status.textContent = error.message;
    const retry = document.createElement('button'); retry.type = 'button'; retry.textContent = 'Tentar novamente'; retry.onclick = () => form.requestSubmit(); status.append(document.createElement('br'), retry); retry.focus();
    announce(error.message);
  } finally {
    state.sending.delete(id); fields.forEach(el => { if (el.isConnected) el.disabled = false; }); form.removeAttribute('aria-busy');
  }
}
function bindActions(root) {
  $$('[data-nav]', root).forEach(el => { el.onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); navigate(el.dataset.nav); }; });
  $$('[data-action]', root).forEach(el => { el.onclick = () => action(el.dataset.action, el); });
}
function action(name, el) {
  switch (name) {
    case 'outside': notice('Fora do recorte', 'Produtos e Empresas não possuem telas implementadas nesta demonstração.'); break;
    case 'notifications': notice('Notificações demonstrativas', 'Não há consulta remota de notificações.'); break;
    case 'account': notice('Conta demonstrativa', 'João Silva é um usuário fictício. O seletor troca apenas o contexto de demonstração.'); break;
    case 'toggle-menu': state.menu = !state.menu; render(); if (state.menu) $('.sidebar-close').focus(); break;
    case 'close-menu': state.menu = false; render(); $('.menu-toggle').focus(); break;
    case 'enter-profile': if (PROFILES.includes(el.dataset.id)) { state.profile = el.dataset.id; navigate(paths[LANDING[state.profile]]); } break;
    case 'logout':
      if (!state.auth) { navigate(paths.entry); break; }
      auth.logout().catch(() => {}).finally(() => { state.auth = { user: null, contexts: null }; navigate(paths.entry); }); break;
    case 'pick-context': { const [tenant, scope] = el.dataset.id.split('|'); auth.switchContext(tenant, scope).then(r => enterContext(r.context)).catch(error => toast(error.message)); break; }
    case 'accept-profile': if (state.auth) break; state.profile = roles[key()]; loadPage(true); break;
    case 'reset': {
      if (state.sending.size) { announce('Aguarde a conclusão do envio demonstrativo antes de resetar.'); return; }
      const run = () => { closeModal(true); resetData(); render(); toast(`Demo resetado. Fixture ${state.supplyFixture}, registros e contador restaurados.`); };
      if (dirtyPage() || modal?.dirty) confirmDiscard(run, 'Resetar apaga todos os dados e rascunhos da sessão.', 'Descartar e resetar'); else run(); break;
    }
    case 'reload-block': case 'retry-read': loadPage(); break;
    case 'advance-minute': state.offset[key()] = (state.offset[key()] || 0) + 60000; updateClock(); break;
    case 'advance-day': state.offset[key()] = (state.offset[key()] || 0) + 86400000; updateClock(); break;
    case 'expire-negotiation': state.offset.negotiation = new Date(fixtures['NEG-A'].expiresAt) - new Date(fixtures['NEG-A'].REFERENCE_DATE); updateClock(); toast('Relógio da negociação avançado explicitamente até o encerramento.'); break;
    case 'clear-supply-filters': state.supplyFilters = { search: '', category: '', status: '' }; state.page = 1; renderContent(); break;
    case 'prev-page': if (state.page > 1) { state.page--; renderContent(); } break;
    case 'next-page': if (state.page * 10 < supplyRows().length) { state.page++; renderContent(); } break;
    case 'new-supply': openModal('supply', 'Novo fornecimento', { produto: '', quantidade: '', unidade: '', preco: '', categoria: 'Grãos', origem: '' }, true); break;
    case 'supply-details': { const s = state.supplies.find(s => s.id === el.dataset.id); notice(`Fornecimento ${s.id}`, `${s.produto}, ${quantity(s.qtd_t)} ${s.unidade}, ${money(s.preco_centavos)} / ${s.unidade}, ${s.origem}. Edição produtiva fora do recorte.`); break; }
    case 'close-dialog': closeModal(); break;
    case 'cancel-demand': navigate(paths.dashboard); break;
    case 'demand-back': state.demandStep = state.demandStep === 3 && state.demand.tipo === 'unica' ? 1 : state.demandStep - 1; renderContent(); $('#main h2')?.focus(); break;
    case 'save-draft': state.draft = { data: copy(state.demand), step: state.demandStep }; state.demandDirty = false; renderContent(); toast('Rascunho salvo em demonstração, somente em memória. Reload/reset apaga os dados.'); break;
    case 'reopen-draft': if (state.draft) { state.demand = copy(state.draft.data); state.demandStep = state.draft.step; state.demandDirty = false; state.demandPublished = null; renderContent(); toast('Rascunho reaberto nesta sessão.'); } break;
    case 'another-demand': state.demand = blankDemand(); state.demandPublished = null; state.demandStep = 1; state.demandDirty = false; renderContent(); break;
    case 'counteroffer': case 'select-supplier': {
      if (negotiationBlocked()) { announce(negotiationBlocked()); return; }
      const proposal = fixtures['NEG-A'].propostas.find(p => p.id === state.selectedProposal);
      openModal(name === 'counteroffer' ? 'counter' : 'select', name === 'counteroffer' ? 'Enviar contraproposta' : 'Confirmar fornecedor', { proposal }); break;
    }
    case 'download-order': notice('Baixar pedido — demonstração', 'O pedido PD-4578 não será baixado. Exportação produtiva está fora do recorte.'); break;
    case 'contact-supplier': notice('Falar com fornecedor — demonstração', 'Contato comercial fictício. Nenhuma mensagem será enviada para AgroBrasil.'); break;
    case 'clear-load-filters': state.loadFilters = { origem: '', destino: '', carga: '', coleta: '' }; state.appliedLoads = copy(state.loadFilters); renderContent(); break;
    case 'choose-load': {
      if (state.sending.has('quote')) { announce('Aguarde o envio da cotação antes de trocar de carga.'); return; }
      const id = el.dataset.id; if (id === state.loadId) return;
      const choose = () => { state.loadId = id; state.quote = blankQuote(); state.quoteSent = null; renderContent(); $('#quote-valor')?.focus(); announce(`Carga ${id} selecionada.`); };
      if (quoteDirty()) confirmDiscard(choose, `O rascunho pertence à carga ${state.loadId}. A troca limpa os campos.`, 'Descartar e trocar'); else choose(); break;
    }
    case 'incident': openModal('incident', 'Reportar ocorrência'); break;
    case 'document': { const doc = fixtures['RAS-A'].documentos.find(d => d.id === el.dataset.id); notice(doc.nome, `${doc.nome}: visualização apenas demonstrativa, sem arquivo real, emissão fiscal ou link externo.`); break; }
    case 'tracking-actions': notice('Ações da entrega — demonstração', 'Recursos produtivos de GPS, contato externo e downloads estão fora do recorte.'); break;
  }
}
function updateClock() {
  const page = key();
  if ($('#scenario-clock') && page) $('#scenario-clock').textContent = `Cenário ${scenarios[page]} • relógio ${dateLabel(now(), true)} • America/Sao_Paulo • avanço explícito`;
  if (page === 'negotiation') {
    if ($('#neg-countdown')) $('#neg-countdown').textContent = timerText();
    $$('[data-proposal]').forEach(article => {
      const p = fixtures['NEG-A'].propostas.find(p => p.id === article.dataset.proposal);
      $('.proposal-state', article).innerHTML = badge(proposalBlocked(p) ? 'Proposta vencida' : 'Proposta válida', proposalBlocked(p) ? 'error' : '');
      $('input', article).disabled = proposalBlocked(p) || Boolean(state.supplier);
    });
    const reason = negotiationBlocked();
    if ($('#neg-reason')) $('#neg-reason').textContent = reason;
    if ($('#counteroffer-btn')) $('#counteroffer-btn').disabled = Boolean(reason);
    if ($('#select-supplier-btn')) $('#select-supplier-btn').disabled = Boolean(reason);
    if (modal && ['select', 'counter'].includes(modal.kind) && reason) {
      const status = $('.form-status', dialog); status.className = 'form-status error-box'; status.textContent = reason;
      $('button[type="submit"]', dialog).disabled = true;
    }
  }
  if (page === 'tracking') {
    if ($('#tracking-relative')) $('#tracking-relative').textContent = relative(fixtures['RAS-A'].previsao, now());
    if ($('#last-update-relative')) $('#last-update-relative').textContent = relative(fixtures['RAS-A'].ultima_atualizacao, now());
  }
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && state.menu && !dialog.open && !$('#confirm-dialog')) { e.preventDefault(); state.menu = false; render(); $('.menu-toggle').focus(); }
  if (state.menu && !dialog.open && !$('#confirm-dialog') && e.key === 'Tab') {
    const list = $$('a[href],button:not(:disabled)', $('#sidebar')).filter(el => el.offsetParent !== null);
    const first = list[0], last = list.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
window.addEventListener('popstate', () => {
  const target = location.pathname;
  if (dirtyPage()) {
    history.pushState({}, '', state.route);
    confirmDiscard(() => navigate(target, { replace: true, skipGuard: true }), 'Voltar no navegador descarta alterações não salvas.', 'Descartar e voltar');
  } else { state.route = target; state.menu = false; loadPage(true); }
});
try {
  fixtures = await loadFixtures(); resetData();
  if (location.pathname === '/') { state.route = paths.dashboard; history.replaceState({}, '', paths.dashboard); }
  const det = await auth.detect(); // undefined = servidor sem AUTH_MODE: segue o modo demonstração
  if (det) {
    state.auth = { user: null, contexts: null };
    const profile = det.me?.view_mode === 'SINGLE' && auth.profileOf(det.me);
    if (profile) { state.profile = profile; if (key() && !canAccess(profile, key())) { state.route = paths[LANDING[profile]]; history.replaceState({}, '', state.route); } }
    else { if (det.me) await auth.logout().catch(() => {}); state.route = paths.entry; history.replaceState({}, '', paths.entry); }
  }
  render(); setInterval(updateClock, 1000);
} catch { $('#app').innerHTML = '<main><h1>Falha ao iniciar demonstração</h1><p>Não foi possível carregar as fixtures locais. Recarregue a página ou verifique o servidor.</p><button id="startup-retry">Tentar novamente</button></main>'; $('#startup-retry').onclick = () => location.reload(); }
