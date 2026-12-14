// Telas do Portal B2B integradas exclusivamente às APIs reais via proxy BFF (/api/*).
import {
  state, L, esc, $, $$, toast, openDialog, confirmDiscard,
  showErrors, formValues, field, counter, statusTag, delay, isCurrent,
} from './core.js';
import { STATUS_NEG, FINAIS, MENSAGENS as MENSAGENS_NEG, lerValor } from './negociacao.js';
import { navigate, refreshNav } from './app.js';
import { STATUS, UFS, MENSAGENS as MENSAGENS_PED, validarDestino } from './pedidos.js';
import * as LOG from './logistica.js';
import { loginSe401 } from './auth.js';
import {
  MENSAGENS as MENSAGENS_MERCADO, motivoNaoApta, demandaAberta, lerQuantidade, valorDe,
  MODOS, SITUACOES_NEG, SITUACOES_BALANCO, DURACAO_PADRAO_H,
} from './mercado.js';

const head = (title, lead, actions = '') => `<div class="page-head"><div><h1 id="page-title" tabindex="-1">${esc(title)}</h1>
  <p class="lead">${lead}</p></div>${actions ? `<div class="head-actions">${actions}</div>` : ''}</div>`;

const tableWrap = (label, inner) => `<div class="table-scroll" role="region" aria-label="${esc(label)} (rolagem horizontal se necessário)" tabindex="0">${inner}</div>`;

const catLabel = (c) => L.CATEGORIA_LABEL[c] || c;
// Filtro de categorias montado com o que veio da API (F-22, issue #36): o catálogo real tem categorias fora das 8 do cadastro.
// Só refaz as opções quando o conjunto muda; devolve a categoria escolhida, ou '' se ela sumiu da lista.
function opcoesCategoria(sel, lista, atual) {
  const cats = [...new Set(lista.map((x) => x.categoria).filter(Boolean))].sort((a, b) => catLabel(a).localeCompare(catLabel(b), 'pt-BR'));
  const chave = JSON.stringify(cats);
  if (sel.dataset.cats !== chave) {
    sel.dataset.cats = chave;
    sel.innerHTML = `<option value="">Todas as categorias</option>${cats.map((c) => `<option value="${esc(c)}">${esc(catLabel(c))}</option>`).join('')}`;
  }
  sel.value = cats.includes(atual) ? atual : '';
  return sel.value;
}
const un = (u) => L.UNIDADE_LABEL[u] || u;
const transpLabel = (t) => L.TIPO_TRANSPORTE_LABEL[t] || t;
const extrairLista = (d) => (Array.isArray(d) ? d : Array.isArray(d?.itens) ? d.itens : Array.isArray(d?.items) ? d.items : []);
const normProduto = (p) => (p ? { ...p, produto_id: p.produto_id ?? p.id } : p);

async function apiJson(path, { method = 'GET', body } = {}) {
  try {
    const r = await fetch(path, {
      method, cache: 'no-store',
      headers: { Accept: 'application/json', ...(body !== undefined && { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = r.status === 204 ? null : await r.json().catch(() => null);
    loginSe401(r.status);
    const correlationId = data?.correlationId || r.headers?.get('x-correlation-id') || null;
    return { ok: r.ok, status: r.status, data, correlationId };
  } catch {
    return { ok: false, status: 0, data: null, correlationId: null };
  }
}

async function submitReal({ button, busyText = 'Enviando…', run }) {
  if (button.dataset.busy === '1') return false;
  button.dataset.busy = '1';
  const original = button.innerHTML;
  button.setAttribute('aria-disabled', 'true');
  button.innerHTML = `<span class="spinner" aria-hidden="true"></span> ${esc(busyText)}`;
  try {
    return await run();
  } finally {
    button.dataset.busy = '0';
    button.removeAttribute('aria-disabled');
    if (button.isConnected) button.innerHTML = original;
  }
}

function realErrorHtml(msg, retry = true, cid = null) {
  return `<p><strong>Erro:</strong> ${esc(msg)}</p>${cid ? `<p class="muted small">Código para suporte (correlationId): <code>${esc(cid)}</code></p>` : ''}${retry ? '<div class="row-actions"><button type="submit" class="btn btn-secondary" data-retry-submit>Tentar novamente</button></div>' : ''}`;
}

function retryErrorBlock(msg, cid = null, allowRetry = true) {
  return `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(msg)}</p>${cid ? `<p class="muted small">Código para suporte (correlationId): <code>${esc(cid)}</code></p>` : ''}${allowRetry ? '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>' : ''}</div>`;
}

async function carregarCatalogoProdutos() {
  const res = await apiJson('/api/produtos?page=1&size=100');
  if (res.ok) {
    state.catalogoProdutos = extrairLista(res.data).map(normProduto);
    state.catalogoCarregado = true;
    refreshNav();
  }
  return res;
}

const nomeProdutoCatalogo = (id) => {
  const low = String(id || '').toLowerCase();
  return state.catalogoProdutos.find((p) => String(p.produto_id ?? p.id).toLowerCase() === low)?.nome || null;
};

// =====================================================================
// Dashboard (/dashboard) - Comprador
// =====================================================================
export function dashboard(main) {
  const token = state.renderToken;
  main.innerHTML = `
    ${head('Visão geral', 'Acompanhe suas demandas, negociações, pedidos e fretes em tempo real nos serviços integrados.',
    '<button type="button" class="btn btn-ghost" id="dash-reload">Atualizar</button><a class="btn btn-secondary" href="/mercado" data-link>Ir ao Mercado</a><a class="btn btn-secondary" href="/demandas" data-link>Ver demandas</a><a class="btn btn-primary" href="/demandas/nova" data-link><span aria-hidden="true">+</span> Nova demanda</a>')}
    <section aria-labelledby="kpi-t"><h2 id="kpi-t" class="sr-only">Indicadores operacionais</h2><div id="kpis"><div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando indicadores…</div></div></section>
    <div class="grid-2">
      <div class="stack">
        <section class="card" aria-labelledby="dash-dem-t">
          <div class="card-head"><h2 id="dash-dem-t">Demandas recentes</h2><a href="/demandas" data-link class="btn-link">Ver todas</a></div>
          <div id="dash-dem-block"></div>
        </section>
        <section class="card" aria-labelledby="dash-neg-t">
          <div class="card-head"><h2 id="dash-neg-t">Negociações recentes</h2><div class="row-actions" style="margin-top:0"><a href="/mercado/negociacoes" data-link class="btn-link">No Mercado</a> · <a href="/negociacoes" data-link class="btn-link">Ver todas</a></div></div>
          <div id="dash-neg-block"></div>
        </section>
      </div>
      <div class="stack">
        <section class="card" aria-labelledby="dash-ped-t">
          <div class="card-head"><h2 id="dash-ped-t">Pedidos recentes</h2><a href="/pedidos" data-link class="btn-link">Ver todos</a></div>
          <div id="dash-ped-block"></div>
        </section>
        <section class="card" aria-labelledby="dash-frt-t">
          <div class="card-head"><h2 id="dash-frt-t">Solicitações de frete</h2><a href="/fretes/cotacoes" data-link class="btn-link">Abrir cotações</a></div>
          <div id="dash-frt-block"></div>
        </section>
      </div>
    </div>`;

  const nomeProd = (id) => nomeProdutoCatalogo(id) || (id ? `Produto …${curto(id)}` : '—');

  async function carregar() {
    const loadingHtml = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando…</div>';
    for (const sel of ['#dash-dem-block', '#dash-neg-block', '#dash-ped-block', '#dash-frt-block']) $(sel, main).innerHTML = loadingHtml;
    $('#kpis', main).innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando indicadores…</div>';

    const [, demRes, negRes, pedRes, frtRes] = await Promise.all([
      carregarCatalogoProdutos(),
      apiJson('/api/demandas?page=1&size=100&sort=criadoEm,desc'),
      apiJson('/api/negociacoes?page=1&size=50'),
      apiJson('/api/pedidos?page=1&size=100'),
      apiJson('/api/logistica/solicitacoes?page=1&size=50'),
    ]);
    if (!isCurrent(token) || !main.isConnected) return;

    const demItems = demRes.ok ? extrairLista(demRes.data) : null;
    const negItems = negRes.ok ? extrairLista(negRes.data) : null;
    const pedItems = pedRes.ok ? extrairLista(pedRes.data) : null;
    const frtItems = frtRes.ok ? extrairLista(frtRes.data) : null;

    const demAtivas = demItems ? demItems.filter((d) => !['CANCELADA', 'ENCERRADA', 'CONCLUIDA', 'ATENDIDA'].includes(d.status)).length : null;
    const negAbertas = negItems ? negItems.filter((n) => !FINAIS.includes(n.status)).length : null;
    const pedAndamento = pedItems ? pedItems.filter((p) => !['ENTREGUE', 'CANCELADO'].includes(p.status)).length : null;
    const kpiCards = [
      ['Demandas ativas', demAtivas != null ? String(demAtivas) : '—', demRes.ok ? `Total retornado: ${demRes.data?.total ?? demItems.length}` : 'Falha ao consultar Demandas'],
      ['Negociações abertas', negAbertas != null ? String(negAbertas) : '—', negRes.ok ? `Total: ${negRes.data?.total ?? negItems.length}` : 'Falha ao consultar Negociação'],
      ['Pedidos em andamento', pedAndamento != null ? String(pedAndamento) : '—', pedRes.ok ? `Total: ${pedRes.data?.total ?? pedItems.length}` : 'Falha ao consultar Pedidos'],
      ['Cotações de frete', frtItems ? String(frtItems.length) : '—', frtRes.ok ? 'Solicitações abertas/recentes' : 'Falha ao consultar Logística'],
    ];
    $('#kpis', main).innerHTML = `<div class="kpi-grid">${kpiCards.map(([t, v, d]) => `<article class="kpi"><h3>${esc(t)}</h3><p class="kpi-value">${esc(v)}</p><p class="kpi-var muted">${esc(d)}</p></article>`).join('')}</div>`;

    const bindRetry = (el) => $('[data-retry]', el)?.addEventListener('click', carregar);

    const demEl = $('#dash-dem-block', main);
    if (!demRes.ok) {
      demEl.innerHTML = retryErrorBlock(L.mensagemErroApi(demRes.status, demRes.data, 'o serviço de Demandas'), demRes.correlationId, demRes.status !== 401);
      bindRetry(demEl);
    } else if (!demItems.length) {
      demEl.innerHTML = '<p class="state state-empty">Nenhuma demanda cadastrada ainda. <a href="/demandas/nova" data-link>Criar primeira demanda</a>.</p>';
    } else {
      demEl.innerHTML = tableWrap('Demandas recentes', `<table><thead><tr><th scope="col">Produto</th><th scope="col" class="num">Qtd</th><th scope="col">Destino</th><th scope="col">Status</th></tr></thead>
        <tbody>${demItems.slice(0, 5).map((x) => `<tr><th scope="row">${esc(nomeProd(x.produtoId))}</th><td class="num">${esc(x.quantidade)} ${esc(un(x.unidade))}</td><td>${x.destino ? `${esc(x.destino.cidade)}/${esc(x.destino.uf)}` : '—'}</td><td>${statusTag(x.status || 'ABERTA', DEM_STATUS_TONE[x.status] || 'info')}</td></tr>`).join('')}</tbody></table>`);
    }

    const negEl = $('#dash-neg-block', main);
    if (!negRes.ok) {
      negEl.innerHTML = retryErrorBlock(L.mensagemErroApi(negRes.status, negRes.data, 'o serviço de Negociação'), negRes.correlationId, negRes.status !== 401);
      bindRetry(negEl);
    } else if (!negItems.length) {
      negEl.innerHTML = '<p class="state state-empty">Nenhuma negociação encontrada. <a href="/mercado" data-link>Explorar ofertas no Mercado</a>.</p>';
    } else {
      negEl.innerHTML = tableWrap('Negociações recentes', `<table><thead><tr><th scope="col">Negociação</th><th scope="col">Produto</th><th scope="col">Modo</th><th scope="col">Situação</th></tr></thead>
        <tbody>${negItems.slice(0, 5).map((n) => `<tr><th scope="row"><a href="/negociacoes/${esc(n.negociacaoId)}" data-link>…${esc(curto(n.negociacaoId))}</a></th><td>${esc(nomeProd(n.produtoId))}</td><td>${esc(MODO_NEG[n.modo] || n.modo)}</td><td>${statusNegTag(n.modo, n.status)}</td></tr>`).join('')}</tbody></table>`);
    }

    const pedEl = $('#dash-ped-block', main);
    if (!pedRes.ok) {
      pedEl.innerHTML = retryErrorBlock(L.mensagemErroApi(pedRes.status, pedRes.data, 'o serviço de Pedidos'), pedRes.correlationId, pedRes.status !== 401);
      bindRetry(pedEl);
    } else if (!pedItems.length) {
      pedEl.innerHTML = '<p class="state state-empty">Nenhum pedido encontrado.</p>';
    } else {
      pedEl.innerHTML = tableWrap('Pedidos recentes', `<table><thead><tr><th scope="col">Pedido</th><th scope="col">Produto</th><th scope="col" class="num">Total</th><th scope="col">Status</th></tr></thead>
        <tbody>${pedItems.slice(0, 5).map((p) => `<tr><th scope="row"><a href="/pedidos/${esc(p.pedidoId)}" data-link>Pedido ${esc(curto(p.pedidoId))}</a></th><td>${esc(p.produtoNome || nomeProd(p.produtoId))}</td><td class="num">${L.formatBRL(Math.round((p.valorTotal || 0) * 100))}</td><td>${pedTag(p.status || 'CRIADO')}</td></tr>`).join('')}</tbody></table>`);
    }

    const frtEl = $('#dash-frt-block', main);
    if (!frtRes.ok) {
      frtEl.innerHTML = retryErrorBlock(L.mensagemErroApi(frtRes.status, frtRes.data, 'o módulo de Logística'), frtRes.correlationId, frtRes.status !== 401);
      bindRetry(frtEl);
    } else if (!frtItems.length) {
      frtEl.innerHTML = '<p class="state state-empty">Nenhuma solicitação de frete aberta.</p>';
    } else {
      frtEl.innerHTML = tableWrap('Solicitações de frete', `<table><thead><tr><th scope="col">Solicitação</th><th scope="col">Status</th></tr></thead>
        <tbody>${frtItems.slice(0, 5).map((s) => `<tr><th scope="row"><a href="/fretes/cotacoes/${esc(s.id || s.solicitacaoId)}" data-link>…${esc(curto(s.id || s.solicitacaoId))}</a></th><td>${statusTag(s.status || 'ABERTA', 'info')}</td></tr>`).join('')}</tbody></table>`);
    }
  }

  $('#dash-reload', main).addEventListener('click', carregar);
  carregar();
}

// =====================================================================
// Produtos (/produtos) e diálogo de cadastro/edição - ESP-PRD-001
// =====================================================================
function openProdutoDialog({ produto = null, trigger = null, onSaved } = {}) {
  const isEdit = !!produto;
  const pid = produto ? (produto.produto_id ?? produto.id) : null;
  const initial = {
    nome: produto?.nome || '',
    categoria: produto?.categoria || '',
    unidade: produto?.unidade || '',
    tipo_transporte: produto?.tipo_transporte || '',
    peso_unitario_kg: produto?.peso_unitario_kg != null ? String(produto.peso_unitario_kg).replace('.', ',') : '',
  };
  let form;
  const dirty = () => form && Object.entries(formValues(form)).some(([k, v]) => v !== initial[k]);
  return openDialog({
    title: isEdit ? 'Editar produto' : 'Novo produto', kind: 'drawer', returnFocus: trigger, isDirty: dirty, initialFocus: '[name="nome"]',
    build(body, api) {
      body.innerHTML = `<p class="muted">Os dados serão salvos no catálogo de Produtos.</p>
        <form novalidate id="prod-form">
          <div class="form-summary" role="alert" hidden></div>
          ${field({ name: 'nome', label: 'Nome do produto', value: initial.nome, hint: 'Entre 2 e 150 caracteres.', attrs: 'maxlength="150" autocomplete="off" placeholder="Ex.: Soja em grão"' })}
          <div class="field-row">
            ${field({ name: 'categoria', label: 'Categoria', options: [['', 'Selecione…'], ...Object.entries(L.CATEGORIA_LABEL)], value: initial.categoria })}
            ${field({ name: 'unidade', label: 'Unidade', options: [['', 'Selecione…'], ...Object.entries(L.UNIDADE_LABEL).map(([k, v]) => [k, `${k} (${v})`])], value: initial.unidade })}
          </div>
          <div class="field-row">
            ${field({ name: 'tipo_transporte', label: 'Tipo de transporte', options: [['', 'Selecione…'], ...Object.entries(L.TIPO_TRANSPORTE_LABEL)], value: initial.tipo_transporte })}
            ${field({ name: 'peso_unitario_kg', label: 'Peso unitário (kg)', required: false, value: initial.peso_unitario_kg, hint: 'Opcional. Maior que zero, até 3 casas decimais.', attrs: 'inputmode="decimal" autocomplete="off" placeholder="Ex.: 60"' })}
          </div>
          <div class="send-error state state-error" role="alert" hidden></div>
          <div class="row-actions sticky-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button>
            <button type="submit" class="btn btn-primary" data-submit>${isEdit ? 'Salvar alterações' : 'Cadastrar produto'}</button></div>
        </form>`;
      form = $('#prod-form', body);
      $('[data-cancel]', body).addEventListener('click', () => api.requestClose());
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const sendErr = $('.send-error', form);
        const r = L.validateProduto(formValues(form));
        showErrors(form, r.errors, $('.form-summary', form));
        if (!r.valid) return;
        sendErr.hidden = true;
        await submitReal({
          button: $('[data-submit]', form), busyText: isEdit ? 'Salvando…' : 'Cadastrando…',
          async run() {
            const res = await apiJson(isEdit ? `/api/produtos/${encodeURIComponent(pid)}` : '/api/produtos', {
              method: isEdit ? 'PUT' : 'POST', body: r.corpo,
            });
            if (!res.ok) {
              const msg = L.mensagemErroApi(res.status, res.data, 'o serviço de Produtos');
              sendErr.hidden = false;
              sendErr.innerHTML = realErrorHtml(msg, res.status !== 401 && res.status !== 403 && res.status !== 409, res.correlationId);
              return false;
            }
            const salvo = normProduto(res.data?.produto_id || res.data?.id ? res.data : { ...r.corpo, produto_id: pid });
            if (isEdit) {
              const idx = state.catalogoProdutos.findIndex((x) => (x.produto_id ?? x.id) === (salvo.produto_id ?? pid));
              if (idx >= 0) state.catalogoProdutos[idx] = salvo; else state.catalogoProdutos.unshift(salvo);
            } else {
              state.catalogoProdutos.unshift(salvo);
            }
            state.catalogoCarregado = true;
            refreshNav();
            api.close();
            toast(`Produto "${salvo.nome}" ${isEdit ? 'atualizado' : 'cadastrado'}.`, 'success');
            onSaved && onSaved(salvo);
            return true;
          },
        });
      });
    },
  });
}

export function produtos(main) {
  const ui = { q: '', categoria: '', page: 1, loaded: false };
  let items = [];
  const podeOfertar = state.perfil === 'fornecedor' || state.perfil === 'admin';
  main.innerHTML = `
    ${head('Produtos', 'Consulte e cadastre os produtos do catálogo para ofertas e negociações.',
    `${podeOfertar ? '<a class="btn btn-secondary" href="/fornecimentos" data-link>Ir para Fornecimentos</a>' : ''}<button type="button" class="btn btn-primary" id="btn-novo-prod"><span aria-hidden="true">+</span> Novo produto</button>`)}
    <div id="prod-msg" role="status" class="inline-status"></div>
    <section class="card" aria-labelledby="prod-list-t">
      <div class="card-head"><div><h2 id="prod-list-t">Catálogo de produtos <span id="prod-total" class="muted"></span></h2>
        <p class="muted small">Produtos cadastrados no serviço de Produtos.</p></div></div>
      <form class="filters" id="prod-filters" role="search" aria-label="Filtros do catálogo de produtos">
        <div class="field"><label for="prod-q">Buscar na lista (nome, categoria ou transporte)</label><input id="prod-q" name="q" type="search" autocomplete="off"></div>
        <div class="field"><label for="prod-cat">Categoria</label><select id="prod-cat" name="categoria"><option value="">Todas as categorias</option></select></div>
        <div class="field field-btn"><button type="button" class="btn btn-secondary" id="prod-clear">Limpar filtros</button></div>
      </form>
      <p id="prod-count" class="muted" aria-live="polite"></p>
      <div id="prod-table"></div>
      <nav id="prod-pag" aria-label="Paginação de produtos"></nav>
    </section>`;

  const tableEl = $('#prod-table', main);
  const filtersForm = $('#prod-filters', main);

  function renderTable() {
    $('#prod-total', main).textContent = `(${items.length})`;
    ui.categoria = opcoesCategoria($('#prod-cat', main), items, ui.categoria);
    const pagEl = $('#prod-pag', main);
    const countEl = $('#prod-count', main);
    if (items.length === 0) {
      countEl.textContent = '';
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-empty"><p>Nenhum produto cadastrado ainda.</p>
        <button type="button" class="btn btn-primary" data-novo-prod>Novo produto</button></div>`;
      $('[data-novo-prod]', tableEl)?.addEventListener('click', (e) => openNovo(e.currentTarget));
      return;
    }
    const filtered = items.filter((p) =>
      (!ui.q || L.matchesText(p.nome, ui.q) || L.matchesText(catLabel(p.categoria), ui.q) || L.matchesText(transpLabel(p.tipo_transporte || ''), ui.q)) &&
      (!ui.categoria || p.categoria === ui.categoria));
    const pg = L.paginate(filtered, ui.page, 10);
    ui.page = pg.page;
    if (filtered.length === 0) {
      countEl.textContent = `Nenhum resultado (0 de ${items.length}).`;
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-empty"><p>Nenhum produto corresponde aos filtros aplicados.</p>
        <button type="button" class="btn btn-secondary" data-clear>Limpar filtros</button></div>`;
      $('[data-clear]', tableEl)?.addEventListener('click', clearFilters);
      return;
    }
    countEl.textContent = `Mostrando ${pg.start}–${pg.end} de ${pg.total} produtos.`;
    tableEl.innerHTML = tableWrap('Tabela de produtos', `<table><caption class="sr-only">Produtos (página ${pg.page} de ${pg.pages})</caption>
      <thead><tr><th scope="col">Nome</th><th scope="col">Categoria</th><th scope="col">Unidade</th><th scope="col">Transporte</th><th scope="col" class="num">Peso unit. (kg)</th><th scope="col">Ações</th></tr></thead>
      <tbody>${pg.items.map((p) => {
        const pid = p.produto_id ?? p.id;
        return `<tr data-id="${esc(pid)}"><th scope="row">${esc(p.nome)}</th><td>${esc(catLabel(p.categoria))}</td><td>${esc(p.unidade)} (${esc(un(p.unidade))})</td>
          <td>${esc(transpLabel(p.tipo_transporte || '—'))}</td>
          <td class="num">${p.peso_unitario_kg != null ? esc(String(p.peso_unitario_kg).replace('.', ',')) : '—'}</td>
          <td class="row-actions"><button type="button" class="btn-link" data-edit="${esc(pid)}">Editar</button> <button type="button" class="btn-link" data-del="${esc(pid)}">Excluir</button></td></tr>`;
      }).join('')}</tbody></table>`);
    pagEl.innerHTML = `<div class="pager"><button type="button" class="btn btn-secondary" data-page="prev" ${pg.hasPrev ? '' : 'disabled'}>Anterior</button>
      <span>Página ${pg.page} de ${pg.pages}</span>
      <button type="button" class="btn btn-secondary" data-page="next" ${pg.hasNext ? '' : 'disabled'}>Próxima</button></div>`;
    $$('[data-page]', pagEl).forEach((b) => b.addEventListener('click', () => {
      ui.page += b.dataset.page === 'next' ? 1 : -1;
      renderTable();
    }));
  }

  function clearFilters() {
    filtersForm.reset();
    Object.assign(ui, { q: '', categoria: '', page: 1 });
    renderTable();
    $('#prod-q', main).focus();
  }
  filtersForm.addEventListener('input', () => {
    const v = formValues(filtersForm);
    Object.assign(ui, { q: v.q, categoria: v.categoria, page: 1 });
    if (ui.loaded) renderTable();
  });
  filtersForm.addEventListener('submit', (e) => e.preventDefault());
  $('#prod-clear', main).addEventListener('click', clearFilters);

  function openNovo(trigger) {
    openProdutoDialog({
      trigger,
      onSaved(salvo) {
        items = state.catalogoProdutos;
        renderTable();
        $('#prod-msg', main).innerHTML = `<p class="inline-ok"><span aria-hidden="true">✓</span> Produto "${esc(salvo.nome)}" cadastrado com sucesso.</p>`;
      },
    });
  }
  $('#btn-novo-prod', main).addEventListener('click', (e) => openNovo(e.currentTarget));

  tableEl.addEventListener('click', async (e) => {
    const edit = e.target.closest('[data-edit]');
    if (edit) {
      const p = items.find((x) => (x.produto_id ?? x.id) === edit.dataset.edit);
      if (p) openProdutoDialog({
        produto: p, trigger: edit,
        onSaved(salvo) {
          items = state.catalogoProdutos;
          renderTable();
          $('#prod-msg', main).innerHTML = `<p class="inline-ok"><span aria-hidden="true">✓</span> Produto "${esc(salvo.nome)}" atualizado.</p>`;
        },
      });
      return;
    }
    const del = e.target.closest('[data-del]');
    if (!del) return;
    const id = del.dataset.del;
    const p = items.find((x) => (x.produto_id ?? x.id) === id);
    const ok = await confirmDiscard({
      title: 'Excluir produto?',
      message: `Excluir "${p ? p.nome : id}" do catálogo? Produtos com oferta ou movimentação vinculada não podem ser excluídos.`,
      discardLabel: 'Excluir produto', keepLabel: 'Cancelar',
    });
    if (!ok) return;
    const res = await apiJson(`/api/produtos/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!res.ok) {
      const msg = L.mensagemErroApi(res.status, res.data, 'o serviço de Produtos');
      $('#prod-msg', main).innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(msg)}</p></div>`;
      toast(msg, 'error');
      return;
    }
    state.catalogoProdutos = state.catalogoProdutos.filter((x) => (x.produto_id ?? x.id) !== id);
    refreshNav();
    items = state.catalogoProdutos;
    renderTable();
    $('#prod-msg', main).innerHTML = `<p class="inline-ok"><span aria-hidden="true">✓</span> Produto "${esc(p?.nome || id)}" excluído.</p>`;
    toast(`Produto "${p?.nome || id}" excluído.`, 'success');
  });

  async function load() {
    const token = state.renderToken;
    tableEl.setAttribute('aria-busy', 'true');
    tableEl.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando catálogo de produtos…</div>';
    const res = await carregarCatalogoProdutos();
    if (!isCurrent(token) || !tableEl.isConnected) return;
    tableEl.removeAttribute('aria-busy');
    if (!res.ok) {
      const msg = L.mensagemErroApi(res.status, res.data, 'o serviço de Produtos');
      tableEl.innerHTML = retryErrorBlock(msg, res.correlationId, res.status !== 401);
      $('[data-retry]', tableEl)?.addEventListener('click', load);
      return;
    }
    items = state.catalogoProdutos;
    ui.loaded = true;
    renderTable();
  }
  load();
}

// =====================================================================
// Fornecimentos (/fornecimentos) - Fornecedor e Administrador, ESP-FRN-001
// =====================================================================
// Demandas abertas do mercado (issue #36): GET /api/demandas/abertas, sem comprador nem preço máximo, para o fornecedor ver o que ofertar.
function demandasAbertas(sec) {
  const SIZE = 10;
  const ui = { page: 1, produtoId: '' };
  const produtos = [...state.catalogoProdutos].sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  sec.innerHTML = `<div class="card-head"><div><h2 id="dab-t">Demandas abertas <span id="dab-total" class="muted"></span></h2>
      <p class="muted small">O que os compradores procuram agora, para orientar suas ofertas. Comprador e preço máximo não são exibidos.</p></div></div>
    <form class="filters" id="dab-filters" role="search" aria-label="Filtro de demandas abertas">
      <div class="field"><label for="dab-prod">Produto</label><select id="dab-prod" name="produtoId"><option value="">Todos os produtos</option>${produtos.map((p) => `<option value="${esc(p.produto_id)}">${esc(p.nome)}</option>`).join('')}</select></div>
    </form>
    <p id="dab-resumo" class="muted" aria-live="polite"></p>
    <div id="dab-table"></div>
    <nav id="dab-pag" aria-label="Paginação de demandas abertas"></nav>`;
  const tableEl = $('#dab-table', sec);
  const pagEl = $('#dab-pag', sec);
  const resumoEl = $('#dab-resumo', sec);
  const nomeProd = (id) => nomeProdutoCatalogo(id) || id;

  async function load() {
    const token = state.renderToken;
    const qs = new URLSearchParams({ page: ui.page, size: SIZE, sort: 'criadoEm,desc', ...(ui.produtoId && { produtoId: ui.produtoId }) });
    tableEl.setAttribute('aria-busy', 'true');
    tableEl.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando demandas abertas…</div>';
    const [res, resumo] = await Promise.all([
      apiJson(`/api/demandas/abertas?${qs}`),
      ui.produtoId ? apiJson(`/api/demandas/abertas/resumo?produtoId=${encodeURIComponent(ui.produtoId)}`) : null,
    ]);
    if (!isCurrent(token) || !tableEl.isConnected) return;
    tableEl.removeAttribute('aria-busy');
    resumoEl.textContent = resumo?.ok && resumo.data?.totalDemandas != null
      ? `${nomeProd(ui.produtoId)}: ${resumo.data.totalDemandas} demanda(s) aberta(s), ${resumo.data.quantidadeTotal ?? '—'} ${un(resumo.data.unidade) || ''} no total.`
      : '';
    if (!res.ok) {
      $('#dab-total', sec).textContent = '';
      pagEl.innerHTML = '';
      tableEl.innerHTML = retryErrorBlock(L.mensagemErroApi(res.status, res.data, 'o serviço de Demandas'), res.correlationId, ![401, 403].includes(res.status));
      $('[data-retry]', tableEl)?.addEventListener('click', load);
      return;
    }
    const items = extrairLista(res.data);
    const total = Number(res.data?.total ?? items.length);
    const page = Number(res.data?.page ?? ui.page);
    const pages = Math.max(1, Math.ceil(total / SIZE));
    $('#dab-total', sec).textContent = `(${total})`;
    if (!items.length) {
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-empty"><p>${ui.produtoId ? 'Nenhuma demanda aberta para este produto.' : 'Nenhuma demanda aberta no momento.'}</p></div>`;
      return;
    }
    tableEl.innerHTML = tableWrap('Tabela de demandas abertas', `<table><caption class="sr-only">Demandas abertas (página ${page} de ${pages})</caption>
      <thead><tr><th scope="col">Produto</th><th scope="col">Tipo</th><th scope="col" class="num">Quantidade</th><th scope="col">Destino</th><th scope="col">Prazo desejado</th><th scope="col">Publicada em</th></tr></thead>
      <tbody>${items.map((x) => `<tr><th scope="row">${esc(nomeProd(x.produtoId))}</th>
        <td>${esc(x.tipo === 'RECORRENTE' ? `Recorrente${x.frequencia ? ` (${L.DEMANDA_FREQ_LABEL[x.frequencia] || x.frequencia})` : ''}` : 'Única')}</td>
        <td class="num">${esc(x.quantidade)} ${esc(un(x.unidade) || '')}</td>
        <td>${x.destino ? `${esc(x.destino.cidade)}/${esc(x.destino.uf)}` : '—'}</td>
        <td>${x.prazoDesejado ? L.formatDate(x.prazoDesejado) : '<span class="muted">—</span>'}</td>
        <td>${x.criadoEm ? L.formatDateTime(x.criadoEm) : '—'}</td></tr>`).join('')}</tbody></table>`);
    pagEl.innerHTML = pages > 1 ? `<div class="pager"><button type="button" class="btn btn-secondary" data-page="prev" ${page > 1 ? '' : 'disabled'}>Anterior</button>
      <span>Página ${page} de ${pages}</span><button type="button" class="btn btn-secondary" data-page="next" ${page < pages ? '' : 'disabled'}>Próxima</button></div>` : '';
    $$('[data-page]', pagEl).forEach((b) => b.addEventListener('click', () => { ui.page = page + (b.dataset.page === 'next' ? 1 : -1); load(); }));
  }

  $('#dab-prod', sec).addEventListener('change', (e) => { ui.produtoId = e.target.value; ui.page = 1; load(); });
  $('#dab-filters', sec).addEventListener('submit', (e) => e.preventDefault());
  load();
}

export function fornecimentos(main) {
  const ui = { q: '', categoria: '', page: 1, loaded: false };
  let items = [];
  const catalogo = () => state.catalogoProdutos;
  main.innerHTML = `
    ${head('Fornecimentos', 'Gerencie suas ofertas publicadas e o catálogo de produtos.',
    '<button type="button" class="btn btn-secondary" id="btn-novo-prod"><span aria-hidden="true">+</span> Novo produto</button><button type="button" class="btn btn-primary" id="btn-novo-for"><span aria-hidden="true">+</span> Novo fornecimento</button>')}
    <div id="for-msg" role="status" class="inline-status"></div>
    <section aria-labelledby="for-kpi-t"><h2 id="for-kpi-t" class="sr-only">Indicadores de fornecimento</h2><div id="for-kpis"></div></section>
    <section class="card" aria-labelledby="for-list-t">
      <div class="card-head"><div><h2 id="for-list-t">${state.perfil === 'admin' ? 'Fornecimentos da empresa' : 'Meus fornecimentos'} <span id="for-total" class="muted"></span></h2>
        <p class="muted small">Dados em tempo real do serviço de Fornecimentos.</p></div></div>
      <form class="filters" id="for-filters" role="search" aria-label="Filtros da lista de fornecimentos">
        <div class="field"><label for="for-q">Buscar na lista (produto, categoria ou origem)</label><input id="for-q" name="q" type="search" autocomplete="off"></div>
        <div class="field"><label for="for-cat">Categoria</label><select id="for-cat" name="categoria"><option value="">Todas as categorias</option></select></div>
        <div class="field field-btn"><button type="button" class="btn btn-secondary" id="for-clear">Limpar filtros</button></div>
      </form>
      <p id="for-count" class="muted" aria-live="polite"></p>
      <div id="for-table"></div>
      <nav id="for-pag" aria-label="Paginação de fornecimentos"></nav>
    </section>
    ${state.demandas ? '<section class="card" id="for-abertas" aria-labelledby="dab-t"></section>' : ''}`;

  const tableEl = $('#for-table', main);
  const kpiEl = $('#for-kpis', main);
  let abertasIniciada = false;
  const filtersForm = $('#for-filters', main);

  function renderKpis(el) {
    const k = L.fornecimentoKpis(items);
    const cards = [
      ['Ofertas na vitrine', k.disponiveis, 'Disponível e preço maiores que zero'],
      ['Estoque disponível', `${L.formatQty(k.estoqueMilesimos)} t`, 'Soma dos produtos em t e kg (kg convertido para t)'],
      ['Ofertas zeradas', k.zeradas, 'Disponível zero: não aparecem para compradores'],
      ['Ofertas sem preço', k.semPreco, 'Preço zero: fora da vitrine, compradores não veem'],
    ];
    el.innerHTML = `<div class="kpi-grid">${cards.map(([t, v, d]) => `<article class="kpi"><h3>${t}</h3><p class="kpi-value">${v}</p><p class="kpi-var muted">${d}</p></article>`).join('')}</div>
      <p class="muted small">Indicadores calculados sobre a lista completa (${items.length} itens), antes de filtros.</p>`;
  }

  function renderTable() {
    $('#for-total', main).textContent = `(${items.length})`;
    ui.categoria = opcoesCategoria($('#for-cat', main), items, ui.categoria);
    const pagEl = $('#for-pag', main);
    const countEl = $('#for-count', main);
    if (items.length === 0) {
      countEl.textContent = '';
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-empty"><p>Nenhum fornecimento cadastrado ainda.</p>
        <button type="button" class="btn btn-primary" data-novo>Novo fornecimento</button></div>`;
      $('[data-novo]', tableEl).addEventListener('click', (e) => openNovo(e.currentTarget));
      return;
    }
    const filtered = L.filterFornecimentos(items, ui);
    const pg = L.paginate(filtered, ui.page, 10);
    ui.page = pg.page;
    if (filtered.length === 0) {
      countEl.textContent = `Nenhum resultado (0 de ${items.length}).`;
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-empty"><p>Nenhum fornecimento corresponde aos filtros aplicados.</p>
        <button type="button" class="btn btn-secondary" data-clear>Limpar filtros</button></div>`;
      $('[data-clear]', tableEl).addEventListener('click', clearFilters);
      return;
    }
    countEl.textContent = `Mostrando ${pg.start}–${pg.end} de ${pg.total} fornecimentos.`;
    tableEl.innerHTML = tableWrap('Tabela de fornecimentos', `<table><caption class="sr-only">Fornecimentos (página ${pg.page} de ${pg.pages})</caption>
      <thead><tr><th scope="col">Produto</th><th scope="col">Categoria</th><th scope="col">Origem</th><th scope="col" class="num">Disponível</th><th scope="col" class="num">Preço unitário</th><th scope="col">Atualizado em</th><th scope="col">Ações</th></tr></thead>
      <tbody>${pg.items.map((it) => `<tr data-id="${esc(it.id)}"><th scope="row">${esc(it.produto)}</th><td>${esc(catLabel(it.categoria))}</td><td>${esc(L.origemTexto(it.origem))}</td>
        <td class="num">${L.formatQty(it.qtd_milesimos)} ${esc(un(it.unidade))}${it.qtd_milesimos === 0 ? ` ${statusTag('Zerada', 'neutral')}` : ''}</td><td class="num">${L.formatBRL(it.preco_centavos)}/${esc(un(it.unidade))}${it.preco_centavos === 0 && it.qtd_milesimos > 0 ? ` ${statusTag('Fora da vitrine', 'warn')}` : ''}</td>
        <td>${it.atualizado_em ? L.formatDate(it.atualizado_em) : '—'}</td>
        <td><button type="button" class="btn-link" data-acoes="${esc(it.id)}" aria-label="Alterar ou encerrar ${esc(it.produto)} (${esc(it.id)})">Alterar</button></td></tr>`).join('')}</tbody></table>`);
    pagEl.innerHTML = `<div class="pager"><button type="button" class="btn btn-secondary" data-page="prev" ${pg.hasPrev ? '' : 'disabled'}>Anterior</button>
      <span>Página ${pg.page} de ${pg.pages}</span>
      <button type="button" class="btn btn-secondary" data-page="next" ${pg.hasNext ? '' : 'disabled'}>Próxima</button></div>`;
    $$('[data-page]', pagEl).forEach((b) => b.addEventListener('click', () => {
      ui.page += b.dataset.page === 'next' ? 1 : -1;
      renderTable();
      const again = $(`[data-page="${b.dataset.page}"]`, pagEl);
      (again && !again.disabled ? again : $('[data-page]:not([disabled])', pagEl) || $('#for-count', main)).focus();
    }));
  }

  function afterSave(msg) {
    items = state.fornecimentosLista;
    renderKpis(kpiEl);
    ui.loaded = true;
    renderTable();
    $('#for-msg', main).innerHTML = `<p class="inline-ok"><span aria-hidden="true">✓</span> ${esc(msg)}</p>`;
    toast(msg, 'success');
  }

  tableEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-acoes]');
    if (b) openAlterar(b, b.dataset.acoes);
  });

  function clearFilters() {
    filtersForm.reset();
    Object.assign(ui, { q: '', categoria: '', page: 1 });
    renderTable();
    $('#for-q', main).focus();
  }
  filtersForm.addEventListener('input', () => {
    const v = formValues(filtersForm);
    Object.assign(ui, { q: v.q, categoria: v.categoria, page: 1 });
    if (ui.loaded) renderTable();
  });
  filtersForm.addEventListener('submit', (e) => e.preventDefault());
  $('#for-clear', main).addEventListener('click', clearFilters);

  async function load() {
    const token = state.renderToken;
    kpiEl.setAttribute('aria-busy', 'true');
    tableEl.setAttribute('aria-busy', 'true');
    kpiEl.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando indicadores de fornecimento…</div>';
    tableEl.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando lista de fornecimentos…</div>';
    const [prdRes, forRes] = await Promise.all([
      carregarCatalogoProdutos(),
      apiJson('/api/fornecimentos?page=1&size=100'),
    ]);
    if (!isCurrent(token) || !tableEl.isConnected) return;
    kpiEl.removeAttribute('aria-busy');
    tableEl.removeAttribute('aria-busy');
    const secAbertas = $('#for-abertas', main);
    if (secAbertas && !abertasIniciada) { abertasIniciada = true; demandasAbertas(secAbertas); }

    if (!forRes.ok) {
      const msg = L.mensagemErroApi(forRes.status, forRes.data, 'o serviço de Fornecimentos');
      kpiEl.innerHTML = '';
      tableEl.innerHTML = retryErrorBlock(msg, forRes.correlationId, forRes.status !== 401);
      $('[data-retry]', tableEl)?.addEventListener('click', load);
      return;
    }
    if (!prdRes.ok) {
      const msg = L.mensagemErroApi(prdRes.status, prdRes.data, 'o serviço de Produtos');
      $('#for-msg', main).innerHTML = `<div class="state state-error" role="alert"><p><strong>Aviso:</strong> não foi possível carregar o catálogo de produtos (${esc(msg)}).</p></div>`;
    }
    state.fornecimentosLista = extrairLista(forRes.data).map((f) => L.fornecimentoFromApi(f, catalogo()));
    items = state.fornecimentosLista;
    renderKpis(kpiEl);
    ui.loaded = true;
    renderTable();
  }
  load();

  $('#btn-novo-prod', main).addEventListener('click', (e) => openProdutoDialog({
    trigger: e.currentTarget,
    onSaved(salvo) {
      $('#for-msg', main).innerHTML = `<p class="inline-ok"><span aria-hidden="true">✓</span> Produto "${esc(salvo.nome)}" cadastrado no catálogo. Agora você pode publicá-lo em "Novo fornecimento".</p>`;
    },
  }));

  function openNovo(trigger) {
    const initial = { produto_id: '', quantidade: '', preco: '', cidade: '', uf: '' };
    let form;
    const dirty = () => form && Object.entries(formValues(form)).some(([k, v]) => v !== initial[k]);
    return openDialog({
      title: 'Novo fornecimento', kind: 'drawer', returnFocus: trigger, isDirty: dirty, initialFocus: '[name="produto_id"]',
      build(body, api) {
        const prodOptions = () => [['', 'Selecione o produto…'], ...catalogo().map((p) => [p.produto_id ?? p.id, p.nome])];
        body.innerHTML = `<p class="muted">Publique um produto do catálogo para negociação.</p>
          <form novalidate id="for-form">
            <div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'produto_id', label: 'Produto', hint: 'Escolha um produto do catálogo. Categoria e unidade vêm do produto.', options: prodOptions() })}
            <p class="small muted" id="for-prod-info" aria-live="polite">Categoria e unidade: selecione um produto.</p>
            <div class="row-actions"><button type="button" class="btn btn-secondary btn-sm" id="btn-inline-prod">+ Cadastrar novo produto</button></div>
            ${field({ name: 'quantidade', label: 'Quantidade disponível', hint: 'Número inteiro de 0 a 2.147.483.647 (sem casas decimais). Quantidade 0 não aparece na vitrine.', attrs: 'inputmode="numeric" autocomplete="off"' })}
            ${field({ name: 'preco', label: 'Preço unitário (R$ por unidade)', hint: 'Até 2 casas decimais (ex.: 150,00). Preço 0 é aceito, mas a oferta não aparece para compradores.', attrs: 'inputmode="decimal" autocomplete="off"' })}
            <p class="small muted">Origem: obrigatória apenas na primeira oferta se a empresa ainda não tiver endereço principal; depois disso a API ignora.</p>
            <div class="field-row">
              ${field({ name: 'cidade', label: 'Cidade de origem', required: false, attrs: 'autocomplete="off" maxlength="100" placeholder="Ex.: Sorriso"' })}
              ${field({ name: 'uf', label: 'UF', required: false, options: [['', 'Selecione…'], ...L.UFS_IBGE.map((u) => [u, u])] })}
            </div>
            <div class="send-error state state-error" role="alert" hidden></div>
            <div class="row-actions sticky-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button>
              <button type="submit" class="btn btn-primary" data-submit>Publicar fornecimento</button></div>
          </form>`;
        form = $('#for-form', body);
        const sel = form.querySelector('[name="produto_id"]');
        const syncProdInfo = () => {
          const p = catalogo().find((x) => (x.produto_id ?? x.id) === sel.value);
          $('#for-prod-info', form).textContent = p ? `Categoria: ${catLabel(p.categoria)} · Unidade: ${un(p.unidade)}` : 'Categoria e unidade: selecione um produto.';
          form.querySelector('[data-field="preco"] label').firstChild.textContent = `Preço unitário (R$ por ${p ? un(p.unidade) : 'unidade'})`;
        };
        sel.addEventListener('change', syncProdInfo);
        $('#btn-inline-prod', form).addEventListener('click', (ev) => {
          openProdutoDialog({
            trigger: ev.currentTarget,
            onSaved(salvo) {
              const idSalvo = salvo.produto_id ?? salvo.id;
              sel.innerHTML = prodOptions().map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
              sel.value = idSalvo;
              syncProdInfo();
              sel.focus();
            },
          });
        });
        $('[data-cancel]', body).addEventListener('click', () => api.requestClose());
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const sendErr = $('.send-error', form);
          const r = L.validateFornecimento(formValues(form), catalogo(), { origemOpcional: true });
          showErrors(form, r.errors, $('.form-summary', form));
          if (!r.valid) return;
          sendErr.hidden = true;
          await submitReal({
            button: $('[data-submit]', form), busyText: 'Publicando…',
            async run() {
              const res = await apiJson('/api/fornecimentos', { method: 'POST', body: r.corpo });
              if (!res.ok) {
                const codigo = L.codigoProblema(res.data);
                const msg = L.mensagemErroApi(res.status, res.data, 'o serviço de Fornecimentos');
                if (codigo === 'EMPRESA_SEM_ENDERECO') {
                  showErrors(form, { cidade: msg, uf: 'Selecione a UF de origem.' }, $('.form-summary', form));
                  return false;
                }
                if (codigo === 'PRODUTO_INEXISTENTE') {
                  showErrors(form, { produto_id: msg }, $('.form-summary', form));
                  carregarCatalogoProdutos();
                  return false;
                }
                sendErr.hidden = false;
                sendErr.innerHTML = realErrorHtml(msg, res.status !== 401 && res.status !== 403 && codigo !== 'EMPRESA_NAO_CADASTRADA', res.correlationId);
                return false;
              }
              const p = catalogo().find((x) => (x.produto_id ?? x.id) === r.corpo.produto_id);
              const payload = res.data?.fornecimento_id || res.data?.id ? res.data : {
                ...r.corpo, origem: r.corpo.origem || { cidade: '', uf: '' },
                fornecimento_id: res.data?.id || '', unidade: p?.unidade || '', atualizado_em: new Date().toISOString(),
              };
              const novoItem = L.fornecimentoFromApi(payload, catalogo());
              state.fornecimentosLista.unshift(novoItem);
              api.close();
              afterSave(`Fornecimento publicado para "${novoItem.produto}".`);
              return true;
            },
          });
        });
      },
    });
  }
  $('#btn-novo-for', main).addEventListener('click', (e) => openNovo(e.currentTarget));

  function openAlterar(trigger, id) {
    const it = state.fornecimentosLista.find((x) => x.id === id);
    let form;
    const dirty = () => form && Object.values(formValues(form)).some((v) => v !== '');
    openDialog({
      title: 'Alterar fornecimento', returnFocus: trigger, isDirty: dirty, initialFocus: '[name="preco"]',
      build(body, api) {
        body.innerHTML = `<dl class="summary"><div><dt>Produto</dt><dd>${esc(it.produto)} (${esc(it.id)})</dd></div>
            <div><dt>Disponível</dt><dd>${L.formatQty(it.qtd_milesimos)} ${esc(un(it.unidade))}</dd></div>
            <div><dt>Preço atual</dt><dd>${L.formatBRL(it.preco_centavos)}/${esc(un(it.unidade))}</dd></div></dl>
          <form novalidate id="alt-form">
            <div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'preco', label: `Novo preço (R$ por ${un(it.unidade)})`, required: false, hint: 'Vale para todo o estoque da oferta. Até 2 casas decimais.', attrs: 'inputmode="decimal" autocomplete="off"' })}
            ${field({ name: 'repor', label: `Repor quantidade (${un(it.unidade)})`, required: false, hint: 'Somada ao disponível. Número inteiro de 1 a 2.147.483.647 (sem casas decimais).', attrs: 'inputmode="numeric" autocomplete="off"' })}
            <div class="send-error state state-error" role="alert" hidden></div>
            <div class="row-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button>
              <button type="submit" class="btn btn-primary" data-submit>Salvar alteração</button></div>
          </form>
          <p class="small muted">Encerrar zera o disponível e mantém o histórico. A oferta deixa de aparecer para compradores.</p>
          <div class="row-actions"><button type="button" class="btn btn-danger" data-encerrar ${it.qtd_milesimos === 0 ? 'disabled' : ''}>Encerrar oferta</button></div>`;
        form = $('#alt-form', body);
        const sendErr = $('.send-error', form);
        $('[data-cancel]', body).addEventListener('click', () => api.requestClose());
        const enviar = (button, corpo, msg) => submitReal({
          button, busyText: 'Salvando…',
          async run() {
            const res = await apiJson(`/api/fornecimentos/${encodeURIComponent(id)}`, { method: 'PATCH', body: corpo });
            if (!res.ok) {
              const errMsg = L.mensagemErroApi(res.status, res.data, 'o serviço de Fornecimentos');
              sendErr.hidden = false;
              sendErr.innerHTML = realErrorHtml(errMsg, res.status !== 401 && res.status !== 403, res.correlationId);
              return false;
            }
            const idx = state.fornecimentosLista.findIndex((x) => x.id === id);
            const atualizado = res.data?.fornecimento_id || res.data?.id
              ? L.fornecimentoFromApi(res.data, catalogo())
              : L.aplicarAlteracao(state.fornecimentosLista[idx], corpo, new Date().toISOString());
            if (idx >= 0) state.fornecimentosLista[idx] = atualizado;
            const j = items.findIndex((x) => x.id === id);
            if (j >= 0) items[j] = atualizado;
            api.close();
            afterSave(msg);
            return true;
          },
        });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const r = L.validateAlteracao(formValues(form), it);
          showErrors(form, r.errors, $('.form-summary', form));
          if (r.valid) enviar($('[data-submit]', form), r.corpo, `Fornecimento de "${it.produto}" atualizado.`);
        });
        $('[data-encerrar]', body).addEventListener('click', async (e) => {
          const btn = e.currentTarget;
          const ok = await confirmDiscard({ title: 'Encerrar oferta?', message: `O disponível de ${it.produto} (${L.formatQty(it.qtd_milesimos)} ${un(it.unidade)}) vai a zero. O histórico é mantido e a oferta pode ser reposta depois.`, discardLabel: 'Encerrar oferta', keepLabel: 'Voltar' });
          if (ok) enviar(btn, { encerrar: true }, `Oferta de "${it.produto}" encerrada.`);
        });
      },
    });
  }
}

// =====================================================================
// Demandas (/demandas e /demandas/nova) - Comprador, ESP-DEM-001
// =====================================================================
const DEM_STATUS_TONE = { ABERTA: 'info', ATIVA: 'info', EM_NEGOCIACAO: 'warn', CONCLUIDA: 'ok', ATENDIDA: 'ok', CANCELADA: 'bad', ENCERRADA: 'neutral' };
const DEM_SORTS = [
  ['criadoEm,desc', 'Mais recentes primeiro'],
  ['criadoEm,asc', 'Mais antigas primeiro'],
  ['prazoDesejado,asc', 'Menor prazo desejado'],
  ['quantidade,desc', 'Maior quantidade'],
  ['status,asc', 'Status'],
  ['tipo,asc', 'Tipo'],
];

export function demandas(main) {
  const ui = { page: 1, sort: 'criadoEm,desc', items: [] };
  const nomeProd = (id) => nomeProdutoCatalogo(id) || id;
  main.innerHTML = `
    ${head('Demandas', 'Acompanhe, consulte detalhes ou cancele suas demandas de compra.',
    '<a class="btn btn-primary" href="/demandas/nova" data-link><span aria-hidden="true">+</span> Nova demanda</a>')}
    <div id="dems-msg" role="status" class="inline-status"></div>
    <section class="card" aria-labelledby="dems-list-t">
      <div class="card-head"><div><h2 id="dems-list-t">Minhas demandas <span id="dems-total" class="muted"></span></h2>
        <p class="muted small">Dados em tempo real do serviço de Demandas.</p></div></div>
      <form class="filters" id="dems-filters" role="search" aria-label="Ordenação de demandas">
        <div class="field"><label for="dems-sort">Ordenar por</label><select id="dems-sort" name="sort">${DEM_SORTS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>
      </form>
      <p id="dems-count" class="muted" aria-live="polite"></p>
      <div id="dems-table"></div>
      <nav id="dems-pag" aria-label="Paginação de demandas"></nav>
    </section>`;

  const tableEl = $('#dems-table', main);
  const pagEl = $('#dems-pag', main);
  const countEl = $('#dems-count', main);
  const SIZE = 10;

  async function load() {
    const token = state.renderToken;
    tableEl.setAttribute('aria-busy', 'true');
    tableEl.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando demandas…</div>';
    const [res] = await Promise.all([
      apiJson(`/api/demandas?page=${ui.page}&size=${SIZE}&sort=${encodeURIComponent(ui.sort)}`),
      !state.catalogoCarregado ? carregarCatalogoProdutos() : Promise.resolve(),
    ]);
    if (!isCurrent(token) || !tableEl.isConnected) return;
    tableEl.removeAttribute('aria-busy');
    if (!res.ok) {
      countEl.textContent = '';
      pagEl.innerHTML = '';
      tableEl.innerHTML = retryErrorBlock(L.mensagemErroApi(res.status, res.data, 'o serviço de Demandas'), res.correlationId, res.status !== 401);
      $('[data-retry]', tableEl)?.addEventListener('click', load);
      return;
    }
    render(res.data || { items: [], page: ui.page, total: 0 });
  }

  function render(data) {
    const items = extrairLista(data);
    const total = Number(data?.total ?? items.length);
    const page = Number(data?.page ?? ui.page);
    const pages = Math.max(1, Math.ceil(total / SIZE));
    ui.items = items;
    $('#dems-total', main).textContent = `(${total})`;
    if (!items.length) {
      countEl.textContent = '';
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-empty"><p>Nenhuma demanda cadastrada ainda.</p>
        <a class="btn btn-primary" href="/demandas/nova" data-link>Nova demanda</a></div>`;
      return;
    }
    countEl.textContent = `Mostrando ${(page - 1) * SIZE + 1}–${(page - 1) * SIZE + items.length} de ${total} demandas.`;
    tableEl.innerHTML = tableWrap('Tabela de demandas', `<table><caption class="sr-only">Demandas (página ${page} de ${pages})</caption>
      <thead><tr><th scope="col">Produto</th><th scope="col">Tipo</th><th scope="col" class="num">Quantidade</th><th scope="col" class="num">Preço máximo</th><th scope="col">Destino</th><th scope="col">Prazo desejado</th><th scope="col">Status</th><th scope="col">Criado em</th><th scope="col">Ações</th></tr></thead>
      <tbody>${items.map((x) => {
        const id = x.demandaId || x.id;
        const st = x.status || 'ABERTA';
        const cancelavel = !['CANCELADA', 'ENCERRADA', 'CONCLUIDA', 'ATENDIDA'].includes(st);
        return `<tr data-id="${esc(id)}"><th scope="row">${esc(nomeProd(x.produtoId))}</th>
          <td>${esc(x.tipo === 'RECORRENTE' ? `Recorrente${x.frequencia ? ` (${L.DEMANDA_FREQ_LABEL[x.frequencia] || x.frequencia})` : x.frequenciaSegundos ? ` (${x.frequenciaSegundos}s)` : ''}` : 'Única')}</td>
          <td class="num">${esc(x.quantidade)} ${esc(un(x.unidade) || x.unidade)}</td>
          <td class="num">${x.precoMaximo != null ? L.formatBRL(Math.round(Number(x.precoMaximo) * 100)) : '<span class="muted">—</span>'}</td>
          <td>${x.destino ? `${esc(x.destino.cidade)}/${esc(x.destino.uf)}` : '—'}</td>
          <td>${x.prazoDesejado ? L.formatDate(x.prazoDesejado) : '<span class="muted">—</span>'}</td>
          <td>${statusTag(st, DEM_STATUS_TONE[st] || 'info')}</td>
          <td>${x.criadoEm ? L.formatDateTime(x.criadoEm) : '—'}</td>
          <td class="row-actions"><button type="button" class="btn-link" data-det="${esc(id)}">Detalhes</button>${cancelavel ? ` <button type="button" class="btn-link" data-cancel-dem="${esc(id)}">Cancelar</button>` : ''}</td></tr>`;
      }).join('')}</tbody></table>`);
    pagEl.innerHTML = pages > 1 ? `<div class="pager"><button type="button" class="btn btn-secondary" data-page="prev" ${page > 1 ? '' : 'disabled'}>Anterior</button>
      <span>Página ${page} de ${pages}</span><button type="button" class="btn btn-secondary" data-page="next" ${page < pages ? '' : 'disabled'}>Próxima</button></div>` : '';
    $$('[data-page]', pagEl).forEach((b) => b.addEventListener('click', () => { ui.page += b.dataset.page === 'next' ? 1 : -1; load(); }));
  }

  $('#dems-sort', main).addEventListener('change', (e) => { ui.sort = e.target.value; ui.page = 1; load(); });

  tableEl.addEventListener('click', async (e) => {
    const det = e.target.closest('[data-det]');
    if (det) {
      const id = det.dataset.det;
      openDialog({
        title: 'Detalhe da demanda', returnFocus: det,
        build(body) {
          body.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando demanda…</div>';
          apiJson(`/api/demandas/${encodeURIComponent(id)}`).then((res) => {
            if (!body.isConnected) return;
            if (!res.ok || !res.data) {
              body.innerHTML = `<div class="state state-error" role="alert">${realErrorHtml(L.mensagemErroApi(res.status, res.data, 'o serviço de Demandas'), false, res.correlationId)}</div>`;
              return;
            }
            const x = res.data;
            body.innerHTML = `<dl class="summary">
              <div><dt>ID</dt><dd><code>${esc(x.demandaId || x.id)}</code></dd></div>
              <div><dt>Produto</dt><dd>${esc(nomeProd(x.produtoId))}</dd></div>
              <div><dt>Quantidade</dt><dd>${esc(x.quantidade)} ${esc(un(x.unidade) || x.unidade)}</dd></div>
              <div><dt>Preço máximo</dt><dd>${x.precoMaximo != null ? L.formatBRL(Math.round(Number(x.precoMaximo) * 100)) : 'Não informado'}</dd></div>
              <div><dt>Destino</dt><dd>${x.destino ? `${esc(x.destino.cidade)}/${esc(x.destino.uf)}` : '—'}</dd></div>
              <div><dt>Prazo desejado</dt><dd>${x.prazoDesejado ? L.formatDateTime(x.prazoDesejado) : 'Não informado'}</dd></div>
              <div><dt>Tipo</dt><dd>${esc(x.tipo)}</dd></div>
              ${x.frequencia || x.frequenciaSegundos ? `<div><dt>Frequência</dt><dd>${esc(x.frequencia ? (L.DEMANDA_FREQ_LABEL[x.frequencia] || x.frequencia) : `${x.frequenciaSegundos} segundos`)}</dd></div>` : ''}
              <div><dt>Status</dt><dd>${statusTag(x.status || 'ABERTA', DEM_STATUS_TONE[x.status] || 'info')}</dd></div>
              ${x.criadoEm ? `<div><dt>Criado em</dt><dd>${L.formatDateTime(x.criadoEm)}</dd></div>` : ''}
            </dl>`;
          });
        },
      });
      return;
    }
    const can = e.target.closest('[data-cancel-dem]');
    if (!can) return;
    const id = can.dataset.cancelDem;
    const ok = await confirmDiscard({
      title: 'Cancelar demanda?',
      message: 'Deseja realmente cancelar esta demanda? Ela deixará de aceitar novas ofertas.',
      discardLabel: 'Cancelar demanda', keepLabel: 'Voltar',
    });
    if (!ok) return;
    const res = await apiJson(`/api/demandas/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!res.ok) {
      const msg = L.mensagemErroApi(res.status, res.data, 'o serviço de Demandas');
      $('#dems-msg', main).innerHTML = `<div class="state state-error" role="alert">${realErrorHtml(msg, false, res.correlationId)}</div>`;
      toast(msg, 'error');
      return;
    }
    $('#dems-msg', main).innerHTML = '<p class="inline-ok"><span aria-hidden="true">✓</span> Demanda cancelada com sucesso.</p>';
    toast('Demanda cancelada.', 'success');
    load();
  });

  load();
}

const UNIDADES_API = [['', 'Selecione…'], ...Object.entries(L.UNIDADE_LABEL).map(([k, v]) => [k, `${k} (${v})`])];
const FREQ_API = [['', 'Selecione…'], ...Object.entries(L.DEMANDA_FREQ_LABEL), ['SEGUNDOS', 'Personalizado (segundos)']];
const EMPTY_DEM = { produtoId: '', quantidade: '', unidade: '', precoMaximo: '', cidade: '', uf: '', prazoDesejado: '', tipo: 'UNICA', frequencia: '', frequenciaSegundos: '' };

export function demanda(main, ctx) {
  const today = L.spDay(Date.now());
  let d = { ...EMPTY_DEM };
  let step = 1;
  let published = null;
  const isDirty = () => !published && JSON.stringify(d) !== JSON.stringify(EMPTY_DEM);
  ctx.setGuard({ isDirty });

  const NI = '<em class="ni">Não informado</em>';
  const nomeProd = (id) => nomeProdutoCatalogo(id) || id;
  const fmtQty = () => (d.quantidade ? `${esc(d.quantidade)}${d.unidade ? ' ' + esc(un(d.unidade)) : ''}` : NI);
  const recorrente = () => d.tipo === 'RECORRENTE';

  function summaryHtml() {
    const freqTxt = !recorrente() ? 'Não aplicável'
      : d.frequencia === 'SEGUNDOS' ? (d.frequenciaSegundos ? `${esc(d.frequenciaSegundos)} s` : NI)
        : (L.DEMANDA_FREQ_LABEL[d.frequencia] || NI);
    const rows = [
      ['Produto', d.produtoId ? esc(nomeProd(d.produtoId)) : NI],
      [recorrente() ? 'Quantidade por ocorrência' : 'Quantidade', fmtQty()],
      ['Unidade', d.unidade ? esc(d.unidade) : NI],
      ['Preço máximo', d.precoMaximo ? `R$ ${esc(d.precoMaximo)}` : NI],
      ['Destino', d.cidade || d.uf ? `${esc(d.cidade || '—')}/${esc(d.uf || '—')}` : NI],
      ['Prazo desejado', d.prazoDesejado ? L.formatDate(d.prazoDesejado) : NI],
      ['Tipo de demanda', recorrente() ? 'Demanda recorrente' : 'Demanda única'],
      ['Frequência', freqTxt],
    ];
    return `<dl class="summary">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }

  function stepper() {
    const st = (n) => (published || step > n ? 'is-done' : step === n ? 'is-current' : '');
    const s2 = recorrente() ? st(2) : 'is-na';
    const s2txt = recorrente() ? (published || step > 2 ? 'Concluída' : step === 2 ? 'Etapa atual' : 'Pendente') : 'Não aplicável (demanda única)';
    const txt = (n) => (published || step > n ? 'Concluída' : step === n ? 'Etapa atual' : 'Pendente');
    return `<ol class="stepper" aria-label="Etapas da nova demanda">
      <li class="${st(1)}" ${step === 1 && !published ? 'aria-current="step"' : ''}><span class="step-num" aria-hidden="true">1</span><span>Informações<small>${txt(1)}</small></span></li>
      <li class="${s2}" ${step === 2 && !published ? 'aria-current="step"' : ''}><span class="step-num" aria-hidden="true">2</span><span>Recorrência<small>${s2txt}</small></span></li>
      <li class="${st(3)}" ${step === 3 && !published ? 'aria-current="step"' : ''}><span class="step-num" aria-hidden="true">3</span><span>Revisão<small>${txt(3)}</small></span></li></ol>`;
  }

  function stepBody() {
    if (published) {
      return `<div class="state state-success" role="status"><h2>Demanda publicada com sucesso</h2>
        <p><strong>ID <code>${esc(published.id)}</code></strong> — registrada no serviço de Demandas.</p>
        <h3>Dados enviados</h3><pre class="payload">${esc(JSON.stringify(published.payload, null, 2))}</pre>
        <div class="row-actions"><button type="button" class="btn btn-secondary" data-new>Registrar outra demanda</button>
          <a class="btn btn-primary" href="/demandas" data-link>Ver minhas demandas</a></div></div>`;
    }
    if (step === 1) {
      const prods = state.catalogoProdutos;
      const prodControl = prods.length
        ? field({ name: 'produtoId', label: 'Produto', value: d.produtoId, options: [['', 'Selecione o produto…'], ...prods.map((p) => [p.produto_id ?? p.id, p.nome])] })
        : field({ name: 'produtoId', label: 'ID do produto (UUID)', value: d.produtoId, hint: 'Cadastre um produto abaixo ou informe o UUID do produto.', attrs: 'autocomplete="off"' });
      return `<form novalidate id="dem-form" aria-labelledby="dem-step-t"><h2 id="dem-step-t">Informações da demanda</h2><p class="muted">Etapa 1 de 3. Descreva o que você precisa comprar.</p>
        <div class="form-summary" role="alert" hidden></div>
        ${prodControl}
        <div class="row-actions"><button type="button" class="btn btn-secondary btn-sm" id="btn-dem-prod">+ Cadastrar novo produto</button></div>
        <div class="field-row">
          ${field({ name: 'quantidade', label: recorrente() ? 'Quantidade por ocorrência' : 'Quantidade', value: d.quantidade, hint: 'Número inteiro maior que zero.', attrs: 'inputmode="numeric" autocomplete="off"' })}
          ${field({ name: 'unidade', label: 'Unidade', options: UNIDADES_API, value: d.unidade })}
        </div>
        <div class="field-row">
          ${field({ name: 'precoMaximo', label: 'Preço máximo (R$)', required: false, value: d.precoMaximo, hint: 'Opcional. Até 2 casas decimais.', attrs: 'inputmode="decimal" autocomplete="off" placeholder="Ex.: 150,00"' })}
          ${field({ name: 'prazoDesejado', label: 'Prazo desejado', type: 'date', required: false, value: d.prazoDesejado, hint: 'Opcional.', attrs: `min="${today}"` })}
        </div>
        <div class="field-row">
          ${field({ name: 'cidade', label: 'Cidade de entrega', value: d.cidade, attrs: 'autocomplete="off" maxlength="100" placeholder="Ex.: Goiânia"' })}
          ${field({ name: 'uf', label: 'UF', options: [['', 'Selecione…'], ...L.UFS_IBGE.map((u) => [u, u])], value: d.uf })}
        </div>
        <fieldset class="radio-cards"><legend>Tipo de demanda <span class="req" aria-hidden="true">*</span></legend>
          <label class="radio-card"><input type="radio" name="tipo" value="UNICA" ${d.tipo === 'UNICA' ? 'checked' : ''}><span><strong>Demanda única</strong><small>Uma única entrega, em data específica.</small></span></label>
          <label class="radio-card"><input type="radio" name="tipo" value="RECORRENTE" ${d.tipo === 'RECORRENTE' ? 'checked' : ''}><span><strong>Demanda recorrente</strong><small>Entregas periódicas; frequência configurada na etapa 2.</small></span></label>
          <p class="field-error" data-error-for="tipo" hidden></p></fieldset>
        <div class="row-actions"><button type="submit" class="btn btn-primary">Continuar</button></div></form>`;
    }
    if (step === 2) {
      return `<form novalidate id="dem-form" aria-labelledby="dem-step-t"><h2 id="dem-step-t">Recorrência</h2><p class="muted">Etapa 2 de 3. A quantidade informada (${fmtQty()}) vale por ocorrência.</p>
        <div class="form-summary" role="alert" hidden></div>
        ${field({ name: 'frequencia', label: 'Frequência', options: FREQ_API, value: d.frequencia })}
        <div id="dem-freq-seg" ${d.frequencia === 'SEGUNDOS' ? '' : 'hidden'}>
          ${field({ name: 'frequenciaSegundos', label: 'Intervalo em segundos', required: d.frequencia === 'SEGUNDOS', value: d.frequenciaSegundos, hint: 'Número inteiro de segundos (ex.: 60).', attrs: 'inputmode="numeric" autocomplete="off"' })}
        </div>
        <div class="row-actions"><button type="button" class="btn btn-secondary" data-back>Voltar</button><button type="submit" class="btn btn-primary">Continuar</button></div></form>`;
    }
    return `<form novalidate id="dem-form" aria-labelledby="dem-step-t"><h2 id="dem-step-t">Revisão</h2><p class="muted">Etapa 3 de 3. Confira os dados antes de publicar.</p>
      ${summaryHtml()}
      <div class="send-error state state-error" role="alert" hidden></div>
      <div class="row-actions"><button type="button" class="btn btn-secondary" data-back>Voltar</button><button type="submit" class="btn btn-primary" data-submit>Publicar demanda</button></div></form>`;
  }

  main.innerHTML = `
    ${head('Nova demanda', 'Informe sua necessidade de compra para publicação no serviço de Demandas.',
    '<a class="btn btn-secondary" href="/demandas" data-link><span aria-hidden="true">←</span> Voltar às demandas</a>')}
    <div id="dem-stepper"></div>
    <div class="grid-main-aside">
      <section class="card" id="dem-body"><div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando formulário…</div></section>
      <aside class="card" aria-labelledby="dem-sum-t"><h2 id="dem-sum-t">Resumo da demanda</h2><p class="muted small">Atualizado conforme você preenche.</p><div id="dem-summary"></div></aside>
    </div>`;

  const refreshSummary = () => { $('#dem-summary', main).innerHTML = summaryHtml(); };

  function render(focusHeading = false) {
    $('#dem-stepper', main).innerHTML = stepper();
    const body = $('#dem-body', main);
    body.innerHTML = stepBody();
    refreshSummary();
    const form = $('#dem-form', body);
    if (focusHeading) { const h = $('h2', body); h?.setAttribute('tabindex', '-1'); h?.focus(); }
    $('[data-new]', body)?.addEventListener('click', () => { published = null; d = { ...EMPTY_DEM }; step = 1; render(true); });
    if (!form) return;

    $('#btn-dem-prod', form)?.addEventListener('click', (ev) => {
      openProdutoDialog({
        trigger: ev.currentTarget,
        onSaved(salvo) {
          d.produtoId = salvo.produto_id ?? salvo.id;
          d.unidade = salvo.unidade || d.unidade;
          render();
        },
      });
    });

    form.addEventListener('input', (e) => {
      const t = e.target;
      if (!t.name) return;
      d[t.name] = t.value;
      if (t.name === 'tipo') $('#dem-stepper', main).innerHTML = stepper();
      refreshSummary();
    });
    form.addEventListener('change', (e) => {
      const t = e.target;
      if (!t.name) return;
      d[t.name] = t.value;
      if (t.name === 'produtoId') {
        const p = state.catalogoProdutos.find((x) => (x.produto_id ?? x.id) === t.value);
        if (p?.unidade && Object.hasOwn(L.UNIDADE_LABEL, p.unidade)) {
          d.unidade = p.unidade;
          const uEl = form.querySelector('[name="unidade"]');
          if (uEl) uEl.value = p.unidade;
        }
      }
      if (t.name === 'frequencia') {
        const segBox = $('#dem-freq-seg', form);
        if (segBox) segBox.hidden = t.value !== 'SEGUNDOS';
      }
      refreshSummary();
    });
    $('[data-back]', form)?.addEventListener('click', () => { step = step === 3 && recorrente() ? 2 : 1; render(true); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (step === 1) {
        const r = L.validateDemandaReal(d, today);
        showErrors(form, r.errors, $('.form-summary', form));
        if (!r.valid) return;
        step = recorrente() ? 2 : 3;
        return render(true);
      }
      if (step === 2) {
        const r = L.validateDemandaRecorrenciaReal(d);
        showErrors(form, r.errors, $('.form-summary', form));
        if (!r.valid) return;
        step = 3;
        return render(true);
      }
      const r1 = L.validateDemandaReal(d, today);
      const r2 = recorrente() ? L.validateDemandaRecorrenciaReal(d) : { valid: true };
      if (!r1.valid || !r2.valid) { step = r1.valid ? 2 : 1; render(true); return; }
      const sendErr = $('.send-error', form);
      sendErr.hidden = true;
      await submitReal({
        button: $('[data-submit]', form), busyText: 'Publicando…',
        async run() {
          const payload = L.demandaRealPayload(d);
          const res = await apiJson('/api/demandas', { method: 'POST', body: payload });
          if (!res.ok) {
            const msg = L.mensagemErroApi(res.status, res.data, 'o serviço de Demandas');
            sendErr.hidden = false;
            sendErr.innerHTML = realErrorHtml(msg, res.status !== 401 && res.status !== 403, res.correlationId);
            return false;
          }
          const id = res.data?.demandaId || res.data?.id || 'criada';
          published = { id, payload: res.data || payload };
          render(true);
          toast(`Demanda ${id} publicada com sucesso.`, 'success');
          return true;
        },
      });
    });
  }

  (async () => {
    const token = state.renderToken;
    await carregarCatalogoProdutos();
    if (!isCurrent(token) || !main.isConnected) return;
    render();
  })();
}

// =====================================================================
// Logística e Transportadoras (/fretes/*) - ESP-LOG-001 e ESP-TRP-001
// =====================================================================
const OCR_TIPO = { ATRASO: 'Atraso', AVARIA: 'Avaria na carga', DESVIO_ROTA: 'Desvio de rota', OUTRO: 'Outro' };
const lugar = (cidade, uf) => (cidade ? `${cidade}/${uf}` : '—');
const carregando = (label) => `<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando ${esc(label)}…</div>`;
const erroLogistica = (msg, retry = true) => `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(msg)}</p>
  ${retry ? '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>' : ''}</div>`;

export function fretes(main, ctx) {
  main.innerHTML = `${head('Solicitações de frete', 'Cargas compatíveis com a sua transportadora no serviço de Transportadoras. Envie sua cotação para o comprador.',
    '<a class="btn btn-secondary" href="/fretes/frota" data-link>Minha frota</a><a class="btn btn-ghost" href="/fretes/ranking" data-link>Ranking de transportadoras</a>')}
    <div class="grid-main-aside">
      <section class="card" aria-labelledby="cargas-t">
        <div class="card-head"><h2 id="cargas-t">Cargas</h2><button type="button" class="btn btn-secondary btn-sm" id="frt-reload">Atualizar</button></div>
        <p class="muted small" id="frt-hora" aria-live="polite"></p>
        <div id="frt-table"></div>
      </section>
      <aside class="card quote-panel" aria-labelledby="quote-t"><h2 id="quote-t">Enviar cotação</h2><div id="quote-panel"></div></aside>
    </div>`;
  const tableEl = $('#frt-table', main), panel = $('#quote-panel', main), token = state.renderToken;
  let cargas = [], hoje = '', selected = null, qform = null;
  const dirty = () => !!qform && Object.values(formValues(qform)).some((v) => String(v).trim() !== '');
  ctx.setGuard({ isDirty: dirty, message: 'A cotação em edição não foi enviada.' });
  const descartar = (titulo) => !dirty() || confirmDiscard({ title: titulo, message: 'A cotação em edição não foi enviada. Descartar os dados digitados?', discardLabel: 'Descartar', keepLabel: 'Continuar editando' });

  function carregar() {
    tableEl.setAttribute('aria-busy', 'true'); tableEl.innerHTML = carregando('as cargas');
    LOG.listarCargas().then((r) => {
      if (!isCurrent(token)) return;
      tableEl.removeAttribute('aria-busy');
      cargas = r.items; hoje = L.spDay(Date.parse(r.horaDoModulo));
      $('#frt-hora', main).textContent = `Hora do módulo: ${L.formatDateTime(r.horaDoModulo)}. ${r.total > cargas.length ? `Mostrando ${cargas.length} de ${r.total} cargas.` : `${r.total} ${r.total === 1 ? 'carga' : 'cargas'}.`}`;
      if (!cargas.some((c) => c.id === selected)) selected = null;
      renderTable(); renderPanel();
    }).catch((e) => {
      if (!isCurrent(token)) return;
      tableEl.removeAttribute('aria-busy');
      tableEl.innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(LOG.mensagemTransportadora(e))}</p>
        ${e.status === 401 ? '' : '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>'}</div>`;
      $('[data-retry]', tableEl)?.addEventListener('click', carregar);
    });
  }

  function renderTable() {
    if (!cargas.length) { tableEl.innerHTML = '<p class="state state-empty">Nenhuma carga aberta compatível com a sua transportadora agora. Use Atualizar para ver novas cargas.</p>'; return; }
    tableEl.innerHTML = tableWrap('Tabela de cargas', `<table><caption class="sr-only">Cargas compatíveis com a sua transportadora</caption>
      <thead><tr><th scope="col">Produto</th><th scope="col">Rota</th><th scope="col" class="num">Peso</th><th scope="col">Coleta prevista</th><th scope="col">Cotar até</th><th scope="col">Situação</th><th scope="col">Ação</th></tr></thead>
      <tbody>${cargas.map((c) => {
        const [txt, tom] = LOG.SITUACAO_CARGA[c.situacao] || [c.situacao, 'neutral'];
        const sel = selected === c.id;
        return `<tr class="${sel ? 'is-selected' : ''}"><th scope="row">${esc(c.produto_nome)}<br><span class="muted small">${esc(LOG.TIPO_CARGA[c.tipo_carga] || c.tipo_carga)} · pedido ${esc(curto(c.pedido_id))}</span></th>
          <td>${esc(lugar(c.origem_cidade, c.origem_uf))} <span aria-hidden="true">→</span><span class="sr-only"> para </span> ${esc(lugar(c.destino_cidade, c.destino_uf))}</td>
          <td class="num">${L.formatQty(Math.round(c.peso_kg))} t</td><td>${L.formatDate(c.data_coleta_prevista)}</td><td>${L.formatDateTime(c.prazo_decisao_em)}</td><td>${statusTag(txt, tom)}</td>
          <td><button type="button" class="btn ${sel ? 'btn-primary' : 'btn-secondary'} btn-sm" data-sel="${esc(c.id)}" aria-pressed="${sel}">${sel ? 'Selecionada' : 'Selecionar'}<span class="sr-only"> carga de ${esc(c.produto_nome)}, pedido ${esc(curto(c.pedido_id))}</span></button></td></tr>`;
      }).join('')}</tbody></table>`);
  }

  function renderPanel(focus = false) {
    qform = null;
    const c = cargas.find((x) => x.id === selected);
    if (!c) { panel.innerHTML = '<p class="state state-empty">Nenhuma carga selecionada. Selecione uma carga na lista para ver os dados e cotar.</p>'; return; }
    const [, , motivo] = LOG.SITUACAO_CARGA[c.situacao] || [];
    panel.innerHTML = `<h3 id="quote-cargo" tabindex="-1">${esc(c.produto_nome)} · pedido ${esc(curto(c.pedido_id))}</h3>
      <dl class="summary compact"><div><dt>Origem</dt><dd>${esc(lugar(c.origem_cidade, c.origem_uf))}</dd></div><div><dt>Destino</dt><dd>${esc(lugar(c.destino_cidade, c.destino_uf))}</dd></div>
        <div><dt>Tipo de carga</dt><dd>${esc(LOG.TIPO_CARGA[c.tipo_carga] || c.tipo_carga)}</dd></div><div><dt>Peso</dt><dd>${L.formatQty(Math.round(c.peso_kg))} t</dd></div>
        <div><dt>Distância</dt><dd>${L.formatInt(Math.round(c.distancia_km))} km</dd></div><div><dt>Coleta prevista</dt><dd>${L.formatDate(c.data_coleta_prevista)}</dd></div>
        <div><dt>Entrega desejada</dt><dd>${c.data_entrega_desejada ? L.formatDate(c.data_entrega_desejada) : '<span class="ni">Não informada</span>'}</dd></div>
        <div><dt>Cotar até</dt><dd>${L.formatDateTime(c.prazo_decisao_em)}</dd></div></dl>
      ${c.minha_cotacao_id ? `<div class="sent"><h3>Sua cotação</h3><dl class="summary compact"><div><dt>Valor</dt><dd>${reais(c.minha_cotacao_preco)}</dd></div>
        <div><dt>Prazo</dt><dd>${esc(c.minha_cotacao_prazo)} dias úteis</dd></div><div><dt>Entrega prevista</dt><dd>${c.minha_cotacao_entrega ? L.formatDate(c.minha_cotacao_entrega) : '—'}</dd></div>
        <div><dt>Origem</dt><dd>${c.minha_cotacao_origem === 'DIGITADA' ? 'Digitada' : 'Automática'}</dd></div></dl></div>` : ''}
      ${c.pode_cotar ? `<form novalidate id="quote-form"><div class="form-summary" role="alert" hidden></div>
        ${field({ name: 'valor', label: 'Valor do frete (R$)', hint: 'De R$ 0,01 a R$ 10.000.000,00; até 2 casas decimais.', attrs: 'inputmode="decimal" autocomplete="off"' })}
        ${field({ name: 'entrega', label: 'Data prevista de entrega', type: 'date', hint: `Pelo menos 1 dia útil depois da coleta (${L.formatDate(c.data_coleta_prevista)}).${c.data_entrega_desejada ? ` O comprador deseja receber até ${L.formatDate(c.data_entrega_desejada)}.` : ''}`, attrs: `min="${LOG.diaSeguinte(c.data_coleta_prevista)}"` })}
        ${field({ name: 'validade', label: 'Validade da proposta (último dia)', type: 'date', hint: `A partir de ${L.formatDate(hoje)} (hora do módulo).`, attrs: `min="${hoje}"` })}
        ${field({ name: 'observacoes', label: 'Observações', type: 'textarea', required: false, hint: `Até ${LOG.OBS_MAX} caracteres.` })}
        <p class="char-count" aria-live="polite" data-count></p>
        <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div>
        <button type="submit" class="btn btn-primary btn-block" data-submit>Enviar cotação</button></form>` : `<p class="muted">${esc(motivo || 'Esta carga não aceita cotação agora.')}</p>`}`;
    if (focus) $('#quote-cargo', panel).focus();
    if (!c.pode_cotar) return;
    qform = $('#quote-form', panel);
    counter(qform.querySelector('[name="observacoes"]'), $('[data-count]', qform), LOG.OBS_MAX);
    qform.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.currentTarget, btn = $('[data-submit]', f), sendErr = $('.send-error', f);
      if (btn.dataset.busy === '1') return;
      const r = LOG.validarCotacao(formValues(f), c, hoje);
      showErrors(f, r.errors, $('.form-summary', f));
      sendErr.hidden = true;
      if (!r.valid) return;
      if (r.aposDesejada && !(await confirmDiscard({
        title: 'Entregar depois da data desejada?', discardClass: 'btn-primary', discardLabel: 'Enviar mesmo assim', keepLabel: 'Revisar a data',
        message: `A entrega prevista (${L.formatDate(r.corpo.dataEntregaPrevista)}) passa da data desejada pelo comprador (${L.formatDate(c.data_entrega_desejada)}). O comprador decide ao comparar as cotações.`,
      }))) return;
      btn.dataset.busy = '1'; btn.setAttribute('aria-disabled', 'true');
      const original = btn.innerHTML;
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Enviando…';
      try {
        const res = await LOG.enviarCotacao(c.id, r.corpo);
        if (!isCurrent(token)) return;
        qform = null;
        toast(`Cotação de ${reais(res.preco)} enviada para ${c.produto_nome}, pedido ${curto(c.pedido_id)} (${res.prazoDias} dias úteis).`, 'success');
        carregar();
      } catch (err) {
        if (!f.isConnected) return;
        btn.dataset.busy = '0'; btn.removeAttribute('aria-disabled'); btn.innerHTML = original;
        sendErr.innerHTML = `<p><strong>Cotação não enviada:</strong> ${esc(LOG.mensagemCotacao(err))}</p>${err.status === 409 || err.status === 404
          ? '<div class="row-actions"><button type="button" class="btn btn-secondary" data-reload>Atualizar cargas</button></div>' : ''}`;
        sendErr.hidden = false;
        $('[data-reload]', sendErr)?.addEventListener('click', carregar);
        sendErr.focus();
      }
    });
  }

  tableEl.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-sel]');
    if (!b || b.dataset.sel === selected || !(await descartar('Trocar de carga?'))) return;
    selected = b.dataset.sel;
    renderTable(); renderPanel(true);
  });
  $('#frt-reload', main).addEventListener('click', async () => { if (await descartar('Atualizar as cargas?')) carregar(); });
  carregar();
}

const precoTKm = (v) => (v == null ? '—' : `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`);
const situacaoFrota = (x) => (x.em_viagem ? statusTag('Em viagem', 'info') : x.ativo ? statusTag('Ativo', 'ok') : statusTag('Desativado', 'neutral'));
const CNH_OPCOES = [['', 'Selecione…'], ...LOG.CATEGORIAS_CNH.map((c) => [c, c])];
const FROTA = {
  motoristas: {
    titulo: 'Motoristas', um: 'motorista', novo: 'Cadastrar motorista', validar: LOG.validarMotorista, nome: (m) => m.nome, rotulo: (m) => m.nome,
    cabecalho: '<th scope="col">Nome</th><th scope="col">CNH</th><th scope="col">Validade da CNH</th><th scope="col">Telefone</th>',
    linha: (m) => `<th scope="row">${esc(m.nome)}</th><td>${esc(m.cnh_numero)} · categoria ${esc(m.cnh_categoria)}</td><td>${L.formatDate(m.cnh_validade)}</td><td>${esc(m.telefone || '—')}</td>`,
    campos: (m = {}) => `${field({ name: 'nome', label: 'Nome', value: m.nome || '', attrs: 'maxlength="200" autocomplete="off"' })}
      ${field({ name: 'telefone', label: 'Telefone', required: false, value: m.telefone || '', attrs: 'maxlength="30" inputmode="tel" autocomplete="off"' })}
      ${field({ name: 'cnhNumero', label: 'Número da CNH', hint: '11 dígitos, só números. Única na sua transportadora.', value: m.cnh_numero || '', attrs: 'maxlength="11" inputmode="numeric" autocomplete="off"' })}
      ${field({ name: 'cnhCategoria', label: 'Categoria da CNH', options: CNH_OPCOES, value: m.cnh_categoria || '' })}
      ${field({ name: 'cnhValidade', label: 'Validade da CNH', type: 'date', hint: 'CNH vencida impede a escala do motorista.', value: m.cnh_validade || '' })}`,
  },
  veiculos: {
    titulo: 'Veículos', um: 'veículo', novo: 'Cadastrar veículo', validar: LOG.validarVeiculo, nome: (v) => `o veículo ${v.placa}`, rotulo: (v) => v.placa,
    cabecalho: '<th scope="col">Placa</th><th scope="col">Tipo</th><th scope="col" class="num">Capacidade</th><th scope="col">Tipos de carga</th><th scope="col">CNH exigida</th>',
    linha: (v) => `<th scope="row">${esc(v.placa)}</th><td>${esc(v.tipo)}</td><td class="num">${L.formatInt(v.capacidade_kg)} kg</td>
      <td>${v.tipos_carga.map((c) => esc(LOG.TIPO_CARGA[c] || c)).join(', ')}</td><td>${esc(v.categoria_cnh_exigida)}</td>`,
    campos: (v = {}) => `${field({ name: 'placa', label: 'Placa', hint: 'Padrão Mercosul (ABC1D23) ou antigo (ABC1234). Única no módulo.', value: v.placa || '', attrs: 'maxlength="8" autocomplete="off" style="text-transform:uppercase"' })}
      ${field({ name: 'tipo', label: 'Tipo do veículo', hint: 'Ex.: CARRETA_GRANELEIRA.', value: v.tipo || '', attrs: 'maxlength="30" autocomplete="off"' })}
      ${field({ name: 'capacidadeKg', label: 'Capacidade (kg)', hint: 'Maior que zero e até 80.000 kg.', value: v.capacidade_kg != null ? String(v.capacidade_kg) : '', attrs: 'inputmode="decimal" autocomplete="off"' })}
      <fieldset class="field" data-field="tiposCarga"><legend>Tipos de carga <span class="req" aria-hidden="true">*</span><span class="sr-only"> (obrigatório)</span></legend>
        ${Object.entries(LOG.TIPO_CARGA).map(([c, t]) => `<label class="check"><input type="checkbox" name="carga_${c}" ${(v.tipos_carga || []).includes(c) ? 'checked' : ''}> ${t}</label>`).join('')}
        <p class="field-error" data-error-for="tiposCarga" hidden></p></fieldset>
      ${field({ name: 'categoriaCnhExigida', label: 'Categoria de CNH exigida', options: CNH_OPCOES, value: v.categoria_cnh_exigida || 'E' })}`,
  },
};

export function frotaTransportadora(main) {
  main.innerHTML = `${head('Minha frota', 'Motoristas e veículos da sua transportadora no serviço de Transportadoras. A viagem é escalada com eles quando o comprador escolhe o seu frete.',
    '<a class="btn btn-secondary" href="/fretes/solicitacoes" data-link>Solicitações de frete</a>')}<div id="frota" aria-busy="true">${carregando('a sua frota')}</div>`;
  const box = $('#frota', main), token = state.renderToken;
  let tid = null;
  const seq = {};
  const erroHtml = (e, retry = true) => `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(LOG.mensagemFrota(e))}</p>${retry && e.status !== 401 ? '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>' : ''}</div>`;

  function iniciar() {
    box.setAttribute('aria-busy', 'true'); box.innerHTML = carregando('a sua frota');
    LOG.minhaTransportadora().then((t) => {
      if (!isCurrent(token)) return;
      tid = t.id;
      box.removeAttribute('aria-busy');
      box.innerHTML = `<p class="muted">${esc(t.nome)}${t.ativa ? '' : ' · transportadora inativa'}. Item desativado continua na lista e no histórico, mas não é mais escalado.</p>
        ${Object.entries(FROTA).map(([tipo, c]) => `<section class="card" aria-labelledby="fr-${tipo}-t"><div class="card-head"><h2 id="fr-${tipo}-t">${c.titulo}</h2>
          <button type="button" class="btn btn-primary btn-sm" data-novo="${tipo}">${c.novo}</button></div><div data-erro="${tipo}"></div><div data-lista="${tipo}"></div></section>`).join('')}`;
      box.querySelectorAll('[data-novo]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.novo, null, b)));
      Object.keys(FROTA).forEach(listar);
    }).catch((e) => {
      if (!isCurrent(token)) return;
      box.removeAttribute('aria-busy'); box.innerHTML = erroHtml(e);
      $('[data-retry]', box)?.addEventListener('click', iniciar);
    });
  }

  function listar(tipo) {
    const c = FROTA[tipo], el = $(`[data-lista="${tipo}"]`, box), n = seq[tipo] = (seq[tipo] || 0) + 1;
    const atual = () => isCurrent(token) && n === seq[tipo];
    el.setAttribute('aria-busy', 'true'); el.innerHTML = carregando(`os ${c.titulo.toLowerCase()}`);
    LOG.listarFrota(tid, tipo).then((r) => {
      if (!atual()) return;
      const itens = r.items;
      el.removeAttribute('aria-busy');
      if (!itens.length) { el.innerHTML = `<p class="state state-empty">Nenhum ${c.um} cadastrado.</p>`; return; }
      el.innerHTML = tableWrap(c.titulo, `<table><caption class="sr-only">${itens.length} ${c.titulo.toLowerCase()}</caption>
        <thead><tr>${c.cabecalho}<th scope="col">Situação</th><th scope="col"><span class="sr-only">Ações</span></th></tr></thead>
        <tbody>${itens.map((x, i) => `<tr>${c.linha(x)}<td>${situacaoFrota(x)}</td><td><div class="row-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-editar="${i}">Alterar<span class="sr-only"> ${esc(c.nome(x))}</span></button>
          ${x.ativo ? `<button type="button" class="btn btn-ghost btn-sm" data-desativar="${i}">Desativar<span class="sr-only"> ${esc(c.nome(x))}</span></button>` : ''}</div></td></tr>`).join('')}</tbody></table>`);
      el.querySelectorAll('[data-editar]').forEach((b) => b.addEventListener('click', () => abrir(tipo, itens[b.dataset.editar], b)));
      el.querySelectorAll('[data-desativar]').forEach((b) => b.addEventListener('click', () => desativar(tipo, itens[b.dataset.desativar])));
    }).catch((e) => {
      if (!atual()) return;
      el.removeAttribute('aria-busy'); el.innerHTML = erroHtml(e);
      $('[data-retry]', el)?.addEventListener('click', () => listar(tipo));
    });
  }

  async function desativar(tipo, x) {
    const c = FROTA[tipo], erro = $(`[data-erro="${tipo}"]`, box);
    const ok = await confirmDiscard({ title: `Desativar ${c.um}?`, message: `${c.nome(x)} deixa de ser escalado em novas viagens. O histórico é mantido, mas esta tela não reativa o cadastro.`, discardLabel: 'Desativar', keepLabel: 'Manter ativo' });
    if (!ok || !isCurrent(token)) return;
    erro.innerHTML = '';
    try {
      await LOG.desativarFrota(tid, tipo, x.id);
      toast(`${c.um[0].toUpperCase()}${c.um.slice(1)} desativado: ${c.rotulo(x)}.`, 'success');
      listar(tipo);
    } catch (e) { if (isCurrent(token)) { erro.innerHTML = erroHtml(e, false); $(`#fr-${tipo}-t`, box).scrollIntoView({ block: 'nearest' }); } }
  }

  function abrir(tipo, x, gatilho) {
    const c = FROTA[tipo];
    let sujo = false;
    openDialog({
      title: x ? `Alterar ${c.um}` : c.novo, returnFocus: gatilho, isDirty: () => sujo,
      build(body, api) {
        body.innerHTML = `<form novalidate id="frota-form"><div class="form-summary" role="alert" hidden></div>${c.campos(x || {})}
          <div class="send-error state state-error" role="alert" hidden></div>
          <div class="row-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn btn-primary" data-submit>${x ? 'Salvar alterações' : 'Cadastrar'}</button></div></form>`;
        const form = $('#frota-form', body);
        form.addEventListener('input', () => { sujo = true; });
        $('[data-cancel]', body).addEventListener('click', () => api.requestClose());
        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const r = c.validar(formValues(form)), btn = $('[data-submit]', form), sendErr = $('.send-error', form);
          showErrors(form, r.errors, $('.form-summary', form));
          if (!r.valid || btn.disabled) return;
          sendErr.hidden = true; btn.disabled = true;
          try {
            await LOG.salvarFrota(tid, tipo, x?.id, r.corpo);
            sujo = false; api.close();
            toast(x ? `Cadastro alterado: ${c.rotulo(r.corpo)}.` : `${c.um[0].toUpperCase()}${c.um.slice(1)} cadastrado: ${c.rotulo(r.corpo)}.`, 'success');
            listar(tipo);
          } catch (e) {
            sendErr.hidden = false; sendErr.innerHTML = `<p><strong>Não foi possível salvar:</strong> ${esc(LOG.mensagemFrota(e))}</p>`;
            btn.disabled = false;
          }
        });
      },
    });
  }
  iniciar();
}

export function rankingFrete(main) {
  main.innerHTML = `${head('Ranking de transportadoras', 'Transportadoras ativas por pontualidade e número de entregas no serviço de Transportadoras.')}
    <section class="card" aria-labelledby="rk-t"><div class="card-head"><h2 id="rk-t">Ranking</h2>
      <div class="field field-inline"><label for="rk-tipo">Tipo de carga</label><select id="rk-tipo"><option value="">Todos</option>${Object.entries(LOG.TIPO_CARGA).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div></div>
      <div id="rk-list"></div></section>`;
  const el = $('#rk-list', main), sel = $('#rk-tipo', main), token = state.renderToken;
  let seq = 0;
  const carregar = () => {
    const tipo = sel.value, n = ++seq, atual = () => isCurrent(token) && n === seq;
    el.setAttribute('aria-busy', 'true'); el.innerHTML = carregando('o ranking');
    LOG.listarRanking(tipo).then((r) => {
      if (!atual()) return;
      el.removeAttribute('aria-busy');
      if (!r.items.length) { el.innerHTML = '<p class="state state-empty">Nenhuma transportadora ativa.</p>'; return; }
      el.innerHTML = tableWrap('Ranking de transportadoras', `<table><caption class="sr-only">${r.total} transportadoras ativas${tipo ? `, carga ${esc(LOG.TIPO_CARGA[tipo])}` : ''}</caption>
        <thead><tr><th scope="col" class="num">Posição</th><th scope="col">Transportadora</th><th scope="col">Tipos de carga</th><th scope="col" class="num">Entregas</th><th scope="col">Pontualidade</th><th scope="col" class="num">Vezes escolhida</th><th scope="col" class="num">Cotações</th><th scope="col" class="num">Preço médio R$/t·km</th></tr></thead>
        <tbody>${r.items.map((t) => `<tr><td class="num">${t.posicao}º</td><th scope="row">${esc(t.nome)}</th>
          <td>${t.tipos_carga.map((c) => esc(LOG.TIPO_CARGA[c] || c)).join(', ')}</td><td class="num">${t.entregas}</td><td>${esc(LOG.textoDesempenho(t))}</td>
          <td class="num">${t.vezes_escolhida}</td><td class="num">${t.cotacoes}</td><td class="num">${precoTKm(t.preco_medio_t_km)}</td></tr>`).join('')}</tbody></table>`);
    }).catch((e) => {
      if (!atual()) return;
      el.removeAttribute('aria-busy');
      el.innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(LOG.mensagemTransportadora(e))}</p>${e.status === 401 ? '' : '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>'}</div>`;
      $('[data-retry]', el)?.addEventListener('click', carregar);
    });
  };
  sel.addEventListener('change', carregar);
  carregar();
}

export function cotacoesFrete(main) {
  main.innerHTML = `${head('Cotações de frete', 'Solicitações de frete dos seus pedidos no serviço de Logística. Compare as cotações das transportadoras e escolha o frete.',
    '<a class="btn btn-secondary" href="/fretes/entregas" data-link>Ver entregas</a>')}
    <section class="card" aria-labelledby="sol-t"><div class="card-head"><h2 id="sol-t">Solicitações de frete</h2><button type="button" class="btn btn-secondary btn-sm" id="sol-reload">Atualizar</button></div><div id="sol-list"></div></section>`;
  const el = $('#sol-list', main), token = state.renderToken;
  const carregar = () => {
    el.setAttribute('aria-busy', 'true'); el.innerHTML = carregando('as solicitações de frete');
    LOG.listarSolicitacoes().then((r) => {
      if (!isCurrent(token)) return;
      el.removeAttribute('aria-busy');
      if (!r.items.length) { el.innerHTML = '<p class="state state-empty">Nenhuma solicitação de frete ainda. Ela aparece quando um pedido seu recebe o destino da entrega.</p>'; return; }
      el.innerHTML = tableWrap('Solicitações de frete', `<table><caption class="sr-only">${r.total} solicitações de frete</caption>
        <thead><tr><th scope="col">Produto</th><th scope="col">Rota</th><th scope="col" class="num">Peso</th><th scope="col">Coleta prevista</th><th scope="col">Escolher até</th><th scope="col">Situação</th><th scope="col"><span class="sr-only">Ação</span></th></tr></thead>
        <tbody>${r.items.map((s) => {
          const [txt, tom] = LOG.STATUS_SOLICITACAO[s.status] || [s.status, 'neutral'];
          return `<tr><th scope="row">${esc(s.produto_nome)}<br><span class="muted small">pedido ${esc(curto(s.pedido_id))}</span></th>
            <td>${esc(lugar(s.origem_cidade, s.origem_uf))} <span aria-hidden="true">→</span><span class="sr-only"> para </span> ${esc(lugar(s.destino_cidade, s.destino_uf))}</td>
            <td class="num">${L.formatQty(Math.round(s.peso_kg))} t</td><td>${L.formatDate(s.data_coleta_prevista)}</td><td>${L.formatDateTime(s.prazo_decisao_em)}</td><td>${statusTag(txt, tom)}</td>
            <td><a href="/fretes/cotacoes/${esc(s.id)}" data-link>${s.status === 'COTADA' ? 'Comparar e escolher' : 'Ver cotações'}<span class="sr-only"> do pedido ${esc(curto(s.pedido_id))}</span></a></td></tr>`;
        }).join('')}</tbody></table>`);
    }).catch((e) => {
      if (!isCurrent(token)) return;
      el.removeAttribute('aria-busy');
      el.innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(LOG.mensagemFrete(e))}</p>${e.status === 401 ? '' : '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>'}</div>`;
      $('[data-retry]', el)?.addEventListener('click', carregar);
    });
  };
  $('#sol-reload', main).addEventListener('click', carregar);
  carregar();
}

export function comparacaoFrete(main, ctx) {
  const id = ctx.params[0], token = state.renderToken;
  main.innerHTML = `<p><a href="/fretes/cotacoes" data-link><span aria-hidden="true">←</span> Voltar às cotações de frete</a></p>
    ${head('Comparação de cotações', 'Cotações das transportadoras para o frete deste pedido no serviço de Logística.')}
    <div id="cmp" aria-busy="true">${carregando('as cotações')}</div>`;
  const box = $('#cmp', main);
  const chaves = {};

  function ler() {
    LOG.lerComparacao(id).then((r) => { if (isCurrent(token)) render(r); }).catch((e) => {
      if (!isCurrent(token)) return;
      box.removeAttribute('aria-busy');
      box.innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(LOG.mensagemFrete(e))}</p>${e.status === 401 || e.status === 404 ? '' : '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>'}</div>`;
      $('[data-retry]', box)?.addEventListener('click', () => { box.setAttribute('aria-busy', 'true'); box.innerHTML = carregando('as cotações'); ler(); });
    });
  }

  function render(r) {
    const s = r.solicitacao, [txt, tom, explica] = LOG.STATUS_SOLICITACAO[s.status] || [s.status, 'neutral', ''];
    const escolhida = r.cotacoes.find((c) => c.escolhida);
    box.removeAttribute('aria-busy');
    box.innerHTML = `<section class="card" aria-labelledby="cmp-sol-t"><div class="card-head"><h2 id="cmp-sol-t">${esc(s.produto_nome)} · pedido ${esc(curto(s.pedido_id))}</h2>${statusTag(txt, tom)}</div>
        <dl class="summary compact"><div><dt>Rota</dt><dd>${esc(lugar(s.origem_cidade, s.origem_uf))} → ${esc(lugar(s.destino_cidade, s.destino_uf))} (${L.formatInt(Math.round(s.distancia_km))} km)</dd></div>
          <div><dt>Carga</dt><dd>${esc(LOG.TIPO_CARGA[s.tipo_carga] || s.tipo_carga)}, ${L.formatQty(Math.round(s.peso_kg))} t</dd></div>
          <div><dt>Coleta prevista</dt><dd>${L.formatDate(s.data_coleta_prevista)}</dd></div>
          <div><dt>Entrega desejada</dt><dd>${s.data_entrega_desejada ? L.formatDate(s.data_entrega_desejada) : '<span class="ni">Não informada</span>'}</dd></div>
          <div><dt>Escolher até</dt><dd>${L.formatDateTime(s.prazo_decisao_em)} <span class="muted small">(hora do módulo: ${L.formatDateTime(r.horaDoModulo)})</span></dd></div></dl>
        ${explica ? `<p class="muted">${esc(explica)}</p>` : ''}
        ${escolhida ? `<p class="inline-ok" role="status"><span aria-hidden="true">✓</span> Frete ${esc(LOG.CRITERIO[s.criterio] || 'escolhido')}: <strong>${esc(escolhida.transportadora_nome || 'transportadora')}</strong>, ${reais(escolhida.preco)}, ${esc(escolhida.prazo_dias)} dias úteis.</p>` : ''}
        <div class="row-actions">${r.entregaId ? `<a class="btn btn-primary" href="/fretes/entregas/${esc(r.entregaId)}" data-link>Acompanhar a entrega</a>` : ''}
          ${r.podeEscolher ? '<button type="button" class="btn btn-secondary" data-auto>Escolher pela regra automática</button>' : ''}
          <button type="button" class="btn btn-ghost" data-reload>Atualizar</button></div>
        ${r.podeEscolher ? '<p class="muted small">A regra automática escolhe o menor preço; no empate, o menor prazo e depois a transportadora mais pontual. Se você não escolher até o prazo, o módulo escolhe por ela.</p>' : ''}
        <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div></section>
      <section class="card" aria-labelledby="cmp-cot-t"><h2 id="cmp-cot-t">Cotações (${r.cotacoes.length})</h2>
        ${r.cotacoes.length ? tableWrap('Cotações', `<table><caption class="sr-only">Cotações lado a lado, da mais barata para a mais cara</caption>
          <thead><tr><th scope="col">Transportadora</th><th scope="col" class="num">Preço</th><th scope="col" class="num">R$/t·km</th><th scope="col" class="num">Prazo</th><th scope="col">Entrega prevista</th><th scope="col">Pontualidade</th><th scope="col">Destaques</th><th scope="col"><span class="sr-only">Ação</span></th></tr></thead>
          <tbody>${r.cotacoes.map((c) => {
            const nome = c.transportadora_nome || 'Transportadora';
            const acao = c.escolhida ? statusTag('Escolhida', 'ok')
              : c.status !== 'VALIDA' ? statusTag(LOG.COTACAO_INVALIDA[c.status] || c.status, 'neutral')
              : r.podeEscolher ? `<button type="button" class="btn btn-primary btn-sm" data-cot="${esc(c.id)}">Escolher<span class="sr-only"> ${esc(nome)}, ${reais(c.preco)}</span></button>` : '';
            return `<tr class="${c.escolhida ? 'is-selected' : ''}"><th scope="row">${esc(nome)}${c.origem_cotacao === 'DIGITADA' ? '<br><span class="muted small">cotação digitada</span>' : ''}${c.observacoes ? `<br><span class="muted small">${esc(c.observacoes)}</span>` : ''}</th>
              <td class="num">${reais(c.preco)}</td><td class="num">${precoTKm(c.preco_t_km)}</td><td class="num">${esc(c.prazo_dias)} dias úteis</td>
              <td>${c.data_entrega_prevista ? L.formatDate(c.data_entrega_prevista) : '—'}</td><td>${esc(LOG.textoDesempenho(c.desempenho))}</td>
              <td>${(c.selos || []).map((x) => `<span class="tag tag-highlight">${esc(LOG.SELO[x] || x)}</span>`).join(' ') || '—'}</td><td>${acao}</td></tr>`;
          }).join('')}</tbody></table>`) : '<p class="state state-empty">Nenhuma cotação recebida.</p>'}</section>`;
    $('[data-reload]', box).addEventListener('click', ler);
    $('[data-auto]', box)?.addEventListener('click', (e) => escolher(e.currentTarget, { modo: 'AUTOMATICO' },
      'Escolher pela regra automática?', 'O módulo escolhe a cotação recomendada pela regra (menor preço, depois menor prazo e maior pontualidade). A escolha não pode ser desfeita.'));
    box.querySelectorAll('[data-cot]').forEach((b) => b.addEventListener('click', () => {
      const c = r.cotacoes.find((x) => x.id === b.dataset.cot);
      escolher(b, { cotacaoId: c.id }, 'Escolher este frete?', `${c.transportadora_nome || 'Transportadora'}: ${reais(c.preco)}, ${c.prazo_dias} dias úteis${c.data_entrega_prevista ? `, entrega prevista em ${L.formatDate(c.data_entrega_prevista)}` : ''}. A escolha não pode ser desfeita.`);
    }));
  }

  async function escolher(btn, escolha, title, message) {
    if (btn.dataset.busy === '1' || !(await confirmDiscard({ title, message, discardLabel: 'Escolher frete', keepLabel: 'Voltar', discardClass: 'btn-primary' }))) return;
    const sendErr = $('.send-error', box), k = JSON.stringify(escolha);
    sendErr.hidden = true;
    btn.dataset.busy = '1'; btn.setAttribute('aria-disabled', 'true');
    const original = btn.innerHTML;
    btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Escolhendo…';
    chaves[k] ||= globalThis.crypto.randomUUID();
    try {
      const res = await LOG.escolherFrete(id, escolha, chaves[k]);
      if (!isCurrent(token)) return;
      toast(`Frete escolhido: ${res.transportadoraNome || 'transportadora'}, ${reais(res.preco)}, ${res.prazoDias} dias úteis.`, 'success');
      ler();
    } catch (err) {
      if (!btn.isConnected) return;
      btn.dataset.busy = '0'; btn.removeAttribute('aria-disabled'); btn.innerHTML = original;
      sendErr.innerHTML = `<p><strong>Frete não escolhido:</strong> ${esc(LOG.mensagemEscolha(err))}</p>`;
      sendErr.hidden = false; sendErr.focus();
      if (err.status === 409) delete chaves[k];
    }
  }
  ler();
}

export function entregas(main) {
  main.innerHTML = `${head('Entregas', 'Entregas dos seus pedidos no serviço de Logística.',
    '<a class="btn btn-secondary" href="/fretes/cotacoes" data-link>Cotações de frete</a><a class="btn btn-ghost" href="/fretes/ranking" data-link>Ranking de transportadoras</a>')}
    <section class="card" aria-labelledby="ent-t"><h2 id="ent-t">Suas entregas</h2><div id="ent-list"></div></section>`;
  const el = $('#ent-list', main);
  const token = state.renderToken;
  const carregar = () => {
    el.setAttribute('aria-busy', 'true'); el.innerHTML = carregando('as entregas');
    LOG.listarEntregas().then((r) => {
      if (!isCurrent(token)) return;
      el.removeAttribute('aria-busy');
      if (!r.items.length) { el.innerHTML = '<p class="state state-empty">Nenhuma entrega para a sua empresa ainda.</p>'; return; }
      el.innerHTML = tableWrap('Entregas', `<table><caption class="sr-only">${r.total} entregas</caption>
        <thead><tr><th scope="col">Pedido</th><th scope="col">Rota</th><th scope="col">Transportadora</th><th scope="col">Status</th><th scope="col" class="num">Progresso</th><th scope="col">Previsão de chegada</th><th scope="col"><span class="sr-only">Ação</span></th></tr></thead>
        <tbody>${r.items.map((e) => {
          const [txt, tom] = LOG.STATUS_ENTREGA[e.status] || [e.status, 'neutral'];
          return `<tr><td>${esc(e.pedido_id)}</td><td>${esc(lugar(e.origem_cidade, e.origem_uf))} → ${esc(lugar(e.destino_cidade, e.destino_uf))}</td>
            <td>${esc(e.transportadora_nome || '—')}</td><td>${statusTag(txt, tom)}</td><td class="num">${LOG.percentual(LOG.progressoEstimado(e, 0))}%</td>
            <td>${e.previsao_chegada ? L.formatDateTime(e.previsao_chegada) : '—'}</td>
            <td><a href="/fretes/entregas/${esc(e.id)}" data-link>Acompanhar<span class="sr-only"> a entrega do pedido ${esc(e.pedido_id)}</span></a></td></tr>`;
        }).join('')}</tbody></table>`);
    }).catch((e) => {
      if (!isCurrent(token)) return;
      el.removeAttribute('aria-busy'); el.innerHTML = erroLogistica(LOG.mensagemErro(e), e.status !== 401);
      $('[data-retry]', el)?.addEventListener('click', carregar);
    });
  };
  carregar();
}

function distanciaKm([lat1, lon1], [lat2, lon2]) {
  const rad = (g) => (g * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

function dividirRota(rota, fracao) {
  const trechos = rota.slice(1).map((p, i) => distanciaKm(rota[i], p));
  const alvo = trechos.reduce((s, d) => s + d, 0) * Math.min(Math.max(fracao, 0), 1);
  let andado = 0;
  for (let i = 0; i < trechos.length; i += 1) {
    if (andado + trechos[i] >= alvo) {
      const f = trechos[i] ? (alvo - andado) / trechos[i] : 0;
      const ponto = [rota[i][0] + (rota[i + 1][0] - rota[i][0]) * f, rota[i][1] + (rota[i + 1][1] - rota[i][1]) * f];
      return { percorrida: [...rota.slice(0, i + 1), ponto], restante: [ponto, ...rota.slice(i + 1)], ponto };
    }
    andado += trechos[i];
  }
  return { percorrida: rota, restante: [rota[rota.length - 1]], ponto: rota[rota.length - 1] };
}

function desenharMapaReal(Leaflet, alvo, { rota, fracao, origem, destino, rotulo }) {
  const mapa = Leaflet.map(alvo, { scrollWheelZoom: false });
  mapa.attributionControl.setPrefix('Leaflet');
  Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18, attribution: '&copy; colaboradores do OpenStreetMap (ODbL)',
  }).addTo(mapa);
  const { percorrida, restante, ponto } = dividirRota(rota, fracao);
  const linhaRestante = Leaflet.polyline(restante, { color: '#98A2B3', weight: 4, dashArray: '8 8' }).addTo(mapa);
  const linhaPercorrida = Leaflet.polyline(percorrida, { color: '#0E703C', weight: 5, lineCap: 'round' }).addTo(mapa);
  const pino = (classe) => Leaflet.divIcon({ className: '', html: `<div class="map-pin ${classe}"></div>`, iconSize: [16, 16], iconAnchor: [8, 8] });
  const aoLado = { permanent: true, direction: 'right', offset: [10, 0] };
  Leaflet.marker(rota[0], { icon: pino(''), keyboard: false }).addTo(mapa).bindTooltip(`Origem: ${esc(origem)}`, aoLado);
  Leaflet.marker(rota[rota.length - 1], { icon: pino('is-dest'), keyboard: false }).addTo(mapa)
    .bindTooltip(`Destino: ${esc(destino)}`, { ...aoLado, direction: 'left', offset: [-10, 0] });
  const caminhao = Leaflet.marker(ponto, {
    icon: Leaflet.divIcon({ className: '', html: '<div class="map-truck">▶</div>', iconSize: [34, 34], iconAnchor: [17, 17] }),
    keyboard: false, zIndexOffset: 1000,
  }).addTo(mapa).bindTooltip(esc(rotulo), { permanent: true, direction: 'top', offset: [0, -18] });
  mapa.fitBounds(Leaflet.latLngBounds(rota), { padding: [30, 30] });
  return (novaFracao, novoRotulo) => {
    const d = dividirRota(rota, novaFracao);
    linhaPercorrida.setLatLngs(d.percorrida); linhaRestante.setLatLngs(d.restante);
    caminhao.setLatLng(d.ponto).setTooltipContent(esc(novoRotulo));
  };
}

export function rastreamento(main, ctx) {
  const id = ctx.params[0];
  const token = state.renderToken;
  const vivo = () => isCurrent(token) && main.isConnected;
  let relogio = null, ent = null, ras = null, mover = null, timer = null, ticker = null, leituras = 0;
  main.innerHTML = `<p><a href="/fretes/entregas" data-link><span aria-hidden="true">←</span> Voltar às entregas</a></p>
    ${head('Rastreamento da entrega', '<span id="ras-lead">Acompanhamento em tempo real no serviço de Logística.</span>')}
    <div id="ras-real" aria-busy="true">${carregando('a entrega')}</div>`;
  const box = $('#ras-real', main);
  const parar = () => { clearTimeout(timer); clearInterval(ticker); };
  ctx.onCleanup(parar);

  const atualizarProgresso = () => {
    if (!vivo()) return parar();
    const prog = LOG.progressoEstimado(ras, LOG.horaDoModulo(relogio));
    const pctVal = LOG.percentual(prog);
    $('#ras-pct', main).textContent = `${pctVal}%`;
    const bar = $('#ras-bar', main); bar.value = pctVal; bar.setAttribute('aria-label', `Progresso da rota: ${pctVal}%`);
    mover?.(prog, `Veículo ${ent.veiculo_placa || ''} · ${pctVal}% da rota`);
  };

  function montar() {
    box.removeAttribute('aria-busy');
    box.innerHTML = `<div id="ras-aviso"></div><div id="ras-ind"></div>
      <div class="grid-main-aside">
        <section class="card" aria-labelledby="map-t"><h2 id="map-t">Mapa da viagem</h2><div id="ras-map"></div></section>
        <section class="card" aria-labelledby="tl-t"><h2 id="tl-t">Linha do tempo</h2><div id="ras-tl"></div></section>
      </div>
      <div class="grid-3">
        <section class="card" aria-labelledby="carga-t"><h2 id="carga-t">Dados da carga</h2><div id="ras-carga"></div></section>
        <section class="card" aria-labelledby="mot-t"><h2 id="mot-t">Motorista e veículo</h2><div id="ras-mot"></div></section>
        <section class="card" aria-labelledby="ocr-t"><h2 id="ocr-t">Ocorrências</h2><div id="ras-ocr"></div>
          <div id="ras-ocr-acao" class="row-actions"><button type="button" class="btn btn-secondary" id="btn-ocr-real">Reportar ocorrência</button></div></section>
      </div>
      <section class="card" aria-labelledby="docr-t"><h2 id="docr-t">Documentos</h2>
        <ul class="docs">${LOG.DOCUMENTOS.map(([tipo, nome]) => `<li><span><strong>${nome}</strong><small class="muted">PDF emitido pelo serviço de Logística</small></span>
          <button type="button" class="btn btn-secondary btn-sm" data-docr="${tipo}">Abrir<span class="sr-only"> ${nome} em PDF</span></button></li>`).join('')}</ul>
        <div id="ras-doc-err" role="alert"></div></section>`;
    ticker = setInterval(atualizarProgresso, 1000);
    main.querySelectorAll('[data-docr]').forEach((b) => b.addEventListener('click', () => abrirDocumento(b)));
    $('#btn-ocr-real', main).addEventListener('click', (e) => reportar(e.currentTarget));
  }

  function pintar() {
    const agora = LOG.horaDoModulo(relogio);
    const [txt, tom] = LOG.STATUS_ENTREGA[ras.status] || [ras.status, 'neutral'];
    const origem = lugar(ent.origem_cidade, ent.origem_uf), destino = lugar(ent.destino_cidade, ent.destino_uf);
    $('#ras-lead', main).innerHTML = `Pedido <strong>${esc(ras.pedidoId)}</strong>. Dados em tempo real do serviço de Logística, consultados a cada ${LOG.intervaloPolling(relogio.fator) / 1000} s.
      Datas na hora do módulo${relogio.fator !== 1 ? ` (relógio acelerado ${relogio.fator}×)` : ''}.`;
    $('#ras-ind', main).innerHTML = `<div class="kpi-grid kpi-grid-6">
      <article class="kpi"><h3>Status da entrega</h3><p class="kpi-value small-value">${statusTag(txt, tom)}</p></article>
      <article class="kpi"><h3>Progresso da rota</h3><p class="kpi-value" id="ras-pct"></p><progress max="100" id="ras-bar"></progress><p class="muted small">Estimado entre as leituras; 100% só na entrega</p></article>
      <article class="kpi"><h3>Eventos concluídos</h3><p class="kpi-value">${LOG.etapasConcluidas(ras.eventos)} de ${LOG.ETAPAS.length}</p><p class="muted small">Indicador separado do progresso da rota</p></article>
      <article class="kpi"><h3>${ent.entregue_em ? 'Entregue em' : 'Previsão de chegada'}</h3><p class="kpi-value small-value">${(ent.entregue_em || ras.previsaoChegada) ? L.formatDateTime(ent.entregue_em || ras.previsaoChegada) : '—'}</p>
        <p class="muted small">${ent.entregue_em ? '' : ras.previsaoChegada ? `${L.relativeTime(Date.parse(ras.previsaoChegada), agora)} (hora do módulo)` : 'Sem previsão antes da primeira posição'}</p></article>
      <article class="kpi"><h3>Transportadora</h3><p class="kpi-value small-value">${esc(ent.transportadora_nome || '—')}</p></article>
      <article class="kpi"><h3>Veículo</h3><p class="kpi-value small-value">${esc(ent.veiculo_placa || '—')}</p></article></div>`;

    const mapa = $('#ras-map', main), Leaflet = window.L;
    if (!mover) {
      const temRota = Array.isArray(ras.rota) && ras.rota.length >= 2;
      if (Leaflet && temRota) {
        mapa.innerHTML = `<figure class="map"><div class="map-canvas" id="ras-leaflet" role="img"
            aria-label="Mapa: rota de ${esc(origem)} a ${esc(destino)} pelas estradas, com a posição do veículo informada pelo serviço de Logística."></div>
          <figcaption>Rota pelas estradas e posição informada pelo serviço de Logística. Linha contínua: trecho percorrido; tracejada: trecho restante.</figcaption></figure><div id="ras-map-txt"></div>`;
        mover = desenharMapaReal(Leaflet, $('#ras-leaflet', mapa), { rota: ras.rota, fracao: LOG.progressoEstimado(ras, agora), origem, destino, rotulo: `Veículo ${ent.veiculo_placa || ''}` });
      } else {
        mapa.innerHTML = `<div class="state ${temRota ? 'state-error" role="alert' : 'state-info'}"><p>${temRota ? '<strong>Mapa indisponível.</strong> As informações da viagem continuam em texto:' : 'A rota aparece quando a transportadora alocar o veículo.'}</p></div><div id="ras-map-txt"></div>`;
      }
    }
    $('#ras-map-txt', mapa).innerHTML = `<ul class="plain small"><li>Origem: <strong>${esc(origem)}</strong></li><li>Destino: <strong>${esc(destino)}</strong></li>
      <li>Última posição: ${ras.posicaoEm ? `${L.formatDateTime(ras.posicaoEm)} (${L.relativeTime(Date.parse(ras.posicaoEm), agora)})` : 'ainda não recebida'}</li></ul>`;

    const evs = ras.eventos.filter((e) => e.tipo !== 'POSICAO'), posicoes = ras.eventos.length - evs.length;
    $('#ras-tl', main).innerHTML = (evs.length
      ? `<ol class="timeline">${evs.map((e) => `<li class="is-done"><span class="dot" aria-hidden="true">✓</span>
          <div><strong>${esc(LOG.EVENTO_LABEL[e.tipo] || e.tipo)}</strong><br><time datetime="${esc(e.ocorrido_em)}">${L.formatDateTime(e.ocorrido_em)}</time>${e.descricao ? `<p class="small">${esc(e.descricao)}</p>` : ''}</div></li>`).join('')}</ol>`
      : '<p class="state state-empty">Nenhum evento ainda: a viagem começa quando a transportadora alocar o veículo.</p>')
      + `<p class="note">${posicoes} ${posicoes === 1 ? 'posição recebida' : 'posições recebidas'} pelo serviço de Logística.</p>`;

    const coleta = ent.coletada_em || ent.coleta_prevista;
    $('#ras-carga', main).innerHTML = `<dl class="summary">
      <div><dt>Produto</dt><dd>${esc(ent.produto_nome || '—')}</dd></div>
      <div><dt>Quantidade</dt><dd>${ent.peso_kg != null ? `${L.formatQty(Math.round(ent.peso_kg))} t (${L.formatInt(ent.peso_kg)} kg)` : '—'}</dd></div>
      <div><dt>Valor da carga</dt><dd>${ent.valor_carga != null ? L.formatBRL(Math.round(ent.valor_carga * 100)) : '—'}</dd></div>
      <div><dt>Origem</dt><dd>${esc(origem)}</dd></div><div><dt>Destino</dt><dd>${esc(destino)}</dd></div>
      <div><dt>${ent.coletada_em ? 'Coleta' : 'Coleta prevista'}</dt><dd>${coleta ? L.formatDateTime(coleta) : '—'}</dd></div>
      <div><dt>Prazo prometido</dt><dd>${ent.prazo_prometido ? L.formatDate(ent.prazo_prometido) : '—'}</dd></div></dl>`;

    const opcional = (label, v) => (v ? `<div><dt>${label}</dt><dd>${esc(v)}</dd></div>` : '');
    $('#ras-mot', main).innerHTML = `<dl class="summary">
      <div><dt>Motorista</dt><dd>${esc(ent.motorista_nome || 'Ainda não alocado')}</dd></div>
      <div><dt>Placa do veículo</dt><dd>${esc(ent.veiculo_placa || '—')}</dd></div>
      <div><dt>Transportadora</dt><dd>${esc(ent.transportadora_nome || '—')}</dd></div>
      ${opcional('Telefone da transportadora', ent.transportadora_telefone)}${opcional('Telefone do motorista', ent.motorista_telefone)}${opcional('CNH', ent.motorista_cnh_mascarada)}</dl>`;

    $('#ras-ocr', main).innerHTML = ras.ocorrencias.length
      ? `<ul class="plain">${ras.ocorrencias.map((o) => `<li><strong>${esc(OCR_TIPO[o.tipo] || o.tipo)}</strong> — ${esc(o.descricao)} <span class="muted small">(${L.formatDateTime(o.ocorrida_em)}, ${esc(o.autor_papel)})</span></li>`).join('')}</ul>`
      : '<p class="muted">Nenhuma ocorrência registrada nesta entrega.</p>';
    $('#ras-ocr-acao', main).hidden = ['CANCELADA', 'RECUSADA'].includes(ras.status);
    atualizarProgresso();
  }

  async function abrirDocumento(b) {
    if (b.dataset.busy === '1') return;
    const err = $('#ras-doc-err', main);
    err.innerHTML = '';
    const janela = window.open('', '_blank');
    b.dataset.busy = '1'; b.setAttribute('aria-disabled', 'true');
    try {
      const url = URL.createObjectURL(await LOG.baixarDocumento(id, b.dataset.docr));
      if (janela) janela.location.href = url;
      else Object.assign(document.createElement('a'), { href: url, download: `${b.dataset.docr}.pdf` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      janela?.close();
      err.innerHTML = `<p class="state state-error"><strong>Documento indisponível:</strong> ${esc(LOG.mensagemDocumento(e))}</p>`;
    } finally { b.dataset.busy = '0'; b.removeAttribute('aria-disabled'); }
  }

  function reportar(gatilho) {
    let form;
    const dirty = () => form && Object.values(formValues(form)).some((v) => String(v).trim() !== '');
    openDialog({
      title: 'Reportar ocorrência', returnFocus: gatilho, isDirty: dirty, initialFocus: '[name="tipo"]',
      build(body, api) {
        body.innerHTML = `<p>Pedido <strong>${esc(ras.pedidoId)}</strong>. A ocorrência fica registrada no serviço de Logística e a outra parte recebe uma notificação.</p>
          <form novalidate id="ocr-real"><div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'tipo', label: 'Tipo de ocorrência', options: [['', 'Selecione…'], ...Object.entries(OCR_TIPO)] })}
            ${field({ name: 'descricao', label: 'Descrição', type: 'textarea', hint: 'De 1 a 500 caracteres; texto acima do limite é rejeitado, não cortado.' })}
            <p class="char-count" aria-live="polite" data-count></p>
            <div class="send-error state state-error" role="alert" hidden></div>
            <div class="row-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn btn-primary" data-submit>Enviar ocorrência</button></div></form>`;
        form = $('#ocr-real', body);
        counter(form.querySelector('[name="descricao"]'), $('[data-count]', form));
        $('[data-cancel]', body).addEventListener('click', () => api.requestClose());
        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const v = formValues(form), res = L.validateOcorrencia(v);
          showErrors(form, res.errors, $('.form-summary', form));
          const btn = $('[data-submit]', form), sendErr = $('.send-error', form);
          if (!res.valid || btn.disabled) return;
          sendErr.hidden = true; btn.disabled = true; btn.textContent = 'Enviando…';
          try {
            await LOG.reportarOcorrencia(id, { tipo: v.tipo, descricao: v.descricao.trim() });
            form = null; api.close();
            toast('Ocorrência registrada no serviço de Logística. A outra parte foi notificada.', 'success');
            clearTimeout(timer); ler();
          } catch (e) {
            sendErr.hidden = false; sendErr.innerHTML = `<p><strong>Não foi possível registrar:</strong> ${esc(LOG.mensagemOcorrencia(e))}</p>`;
            btn.disabled = false; btn.textContent = 'Enviar ocorrência';
          }
        });
      },
    });
  }

  async function ler() {
    try {
      if (!relogio || leituras % 10 === 0) relogio = await LOG.lerRelogio();
      const r = await LOG.lerRastreio(id);
      if (!ent || ent.status !== r.status || leituras % 10 === 0) ent = await LOG.lerEntrega(id);
      if (!vivo()) return;
      ras = r; leituras += 1;
      if (leituras === 1) montar();
      $('#ras-aviso', main).innerHTML = '';
      pintar();
      if (['ENTREGUE', 'RECUSADA', 'CANCELADA'].includes(ras.status)) return parar();
    } catch (e) {
      if (!vivo()) return;
      if (!ras) {
        box.removeAttribute('aria-busy'); box.innerHTML = erroLogistica(LOG.mensagemErro(e), e.status !== 401);
        $('[data-retry]', box)?.addEventListener('click', () => { box.setAttribute('aria-busy', 'true'); box.innerHTML = carregando('a entrega'); ler(); });
        return;
      }
      $('#ras-aviso', main).innerHTML = `<div class="state state-error" role="alert"><p><strong>Atualização falhou:</strong> ${esc(LOG.mensagemErro(e))} Os dados abaixo são da última leitura${e.status === 401 ? '.' : '; nova tentativa em instantes.'}</p></div>`;
      if (e.status === 401) return parar();
    }
    clearTimeout(timer); timer = setTimeout(ler, LOG.intervaloPolling(relogio?.fator ?? 1));
  }
  ler();
}

// =====================================================================
// Pedidos (/pedidos e /pedidos/{pedidoId}) - ESP-PED-001
// =====================================================================
const STATUS_PED = {
  CRIADO: ['Criado (aguardando fechamento)', 'neutral'], VENDA_CONCLUIDA: ['Venda concluída', 'warn'],
  AGUARDANDO_FRETE: ['Aguardando frete', 'info'], FRETE_SELECIONADO: ['Frete selecionado', 'info'],
  ENTREGUE: ['Entregue', 'ok'], CANCELADO: ['Cancelado', 'bad'],
};
const RESERVA = { PENDENTE: 'Pendente', CONFIRMADA: 'Confirmada', RECUSADA: 'Recusada', ENCERRADA: 'Encerrada' };
const MOTIVO = { ESTOQUE_INSUFICIENTE: 'Estoque insuficiente', FORNECIMENTO_INEXISTENTE: 'Fornecimento inexistente', FORA_DO_LOTE: 'Fora do lote vendido', NEGOCIACAO_SEM_VENDA: 'Negociação encerrada sem venda' };
const OCORRENCIA = { SEM_COTACAO: 'nenhuma cotação recebida', SEM_TRANSPORTADORA_DISPONIVEL: 'nenhuma transportadora disponível' };
const ORIGEM_HIST = {
  pedido_temporario_solicitado: 'Pedido temporário criado na abertura da negociação', estoque_atualizado: 'Reserva de estoque atualizada',
  reserva_estoque_recusada: 'Reserva de estoque recusada', negociacao_fechada: 'Fechamento da negociação',
  http_destino: 'Destino informado pelo comprador', frete_selecionado: 'Frete selecionado pela logística', entrega_concluida: 'Entrega concluída',
};
const UNIDADE = L.UNIDADE_LABEL;
const ETAPAS = [
  ['Pedido criado', (h) => h.versao === 1],
  ['Estoque reservado', (h) => h.reservaSituacao === 'CONFIRMADA'],
  ['Venda concluída', (h) => h.status === 'VENDA_CONCLUIDA'],
  ['Destino informado', (h) => h.status === 'AGUARDANDO_FRETE'],
  ['Frete selecionado', (h) => h.status === 'FRETE_SELECIONADO'],
  ['Entregue', (h) => h.status === 'ENTREGUE'],
];

function etapasHtml(p, hist) {
  let aberta = false;
  const itens = ETAPAS.map(([titulo, cumpre]) => {
    const h = hist.find(cumpre);
    if (h) return `<li class="is-done"><span class="dot" aria-hidden="true">✓</span><strong>${titulo}</strong><span class="small">${L.formatDateTime(h.ocorridoEm)}</span><span class="sr-only">Concluída.</span></li>`;
    const primeira = !aberta;
    aberta = true;
    if (p.status === 'CANCELADO') {
      return primeira ? `<li class="is-canceled"><span class="dot" aria-hidden="true">✕</span><strong>${titulo}</strong><span class="small">Interrompida: pedido cancelado</span></li>`
        : `<li class="is-planned"><span class="dot" aria-hidden="true">–</span><strong>${titulo}</strong><span class="small">Não ocorreu</span></li>`;
    }
    return primeira ? `<li class="is-current"><span class="dot" aria-hidden="true">●</span><strong>${titulo}</strong><span class="small">Etapa atual</span></li>`
      : `<li class="is-planned"><span class="dot" aria-hidden="true">○</span><strong>${titulo}</strong><span class="small">Pendente</span></li>`;
  });
  return `<section class="card" aria-labelledby="etp-t"><h2 id="etp-t">Etapas</h2><ol class="timeline-h" style="--cols: 6">${itens.join('')}</ol></section>`;
}

const pedTag = (s) => statusTag(...(STATUS_PED[s] || [s, 'neutral']));
const curto = (id) => (id ? String(id).slice(-8) : '');
const idCurto = (id, label) => `<span title="${esc(id)}">…${esc(curto(id))}</span><span class="sr-only"> (${esc(label)} ${esc(id)})</span>`;
const reais = (v) => L.formatBRL(Math.round(v * 100));
const qtd = (p) => `${esc(String(p.quantidade).replace('.', ','))} ${esc(UNIDADE[p.unidade] || p.unidade)}`;
const local = (l) => (l ? `${esc(l.cidade)}-${esc(l.uf)}` : '<span class="ni">Não informado</span>');
const hojePedidos = () => L.spDay(Date.now());

async function servicoReal(proxyPrefix, apiPrefix, naoEncontrado, method, pathAfterPrefix, { body, headers } = {}) {
  const instance = `${apiPrefix}${pathAfterPrefix.split('?')[0]}`;
  try {
    const r = await fetch(`${proxyPrefix}${pathAfterPrefix}`, {
      method, cache: 'no-store', body: body === undefined ? undefined : JSON.stringify(body),
      headers: { Accept: 'application/json', ...(body !== undefined && { 'Content-Type': 'application/json' }), ...headers },
    });
    const b = r.status === 204 ? null : await r.json().catch(() => null);
    loginSe401(r.status);
    const cid = b?.correlationId || r.headers?.get('x-correlation-id') || undefined;
    const rawCodigo = b?.codigo || b?.code;
    if (r.status >= 400 && !rawCodigo) {
      return {
        status: r.status,
        body: {
          instance,
          ...(cid && { correlationId: cid }),
          ...(b?.detail && { detail: b.detail }),
          codigo: { 401: 'TOKEN_INVALIDO', 403: 'ACESSO_NEGADO', 404: naoEncontrado, 422: 'VALIDACAO_INVALIDA' }[r.status] || 'DEPENDENCIA_INDISPONIVEL',
        },
      };
    }
    if (r.status >= 400 && !b?.codigo && rawCodigo) {
      return {
        status: r.status,
        body: {
          ...b, instance, ...(cid && { correlationId: cid }),
          codigo: rawCodigo === 'ERR-AUTH-002' ? 'TOKEN_INVALIDO' : rawCodigo === 'ERR-NOT-FOUND' ? 'DEPENDENCIA_INDISPONIVEL' : rawCodigo,
        },
      };
    }
    if (r.status >= 400 && b) {
      if (!b.instance) b.instance = instance;
      if (cid && !b.correlationId) b.correlationId = cid;
    }
    return { status: r.status, body: b };
  } catch {
    return { status: 503, body: { instance, codigo: 'DEPENDENCIA_INDISPONIVEL' } };
  }
}

const pedidosApi = (method, url, opts) =>
  servicoReal('/api/pedidos', '/api/v1/pedidos', 'PEDIDO_NAO_ENCONTRADO', method, url.slice('/api/v1/pedidos'.length), opts);

const mercadoApi = (method, url, opts) =>
  servicoReal('/api/mercado', '/api/v1/mercado', 'PRODUTO_NAO_ENCONTRADO', method, url, opts);

const negociacaoApi = (method, url, opts) =>
  servicoReal('/api/negociacoes', '/api/v1/negociacoes', 'NEGOCIACAO_NAO_ENCONTRADA', method, url, opts);

function problemaHtml(res, retry = true) {
  const pb = res.body || {};
  const inst = String(pb.instance || '');
  const msgs = inst.startsWith('/api/v1/mercado') ? MENSAGENS_MERCADO
    : inst.startsWith('/api/v1/negociacoes') ? MENSAGENS_NEG : MENSAGENS_PED;
  const msg = pb.detail || msgs[pb.codigo] || 'Não foi possível concluir a operação.';
  return `<p><strong>Erro:</strong> ${esc(msg)}</p>${pb.correlationId ? `<p class="muted small">Código para o suporte: <code>${esc(pb.correlationId)}</code></p>` : ''}
    ${retry ? '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>' : ''}`;
}

async function apiBlock(el, label, call, render, token = state.renderToken) {
  el.setAttribute('aria-busy', 'true');
  el.innerHTML = `<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando ${esc(label)}…</div>`;
  const res = await call();
  if (!isCurrent(token) || !el.isConnected) return;
  el.removeAttribute('aria-busy');
  if (res.status >= 400) {
    el.innerHTML = `<div class="state state-error" role="alert">${problemaHtml(res, res.status !== 401)}</div>`;
    $('[data-retry]', el)?.addEventListener('click', () => apiBlock(el, label, call, render, token));
    return;
  }
  render(el, res.body);
}

const LEAD_PEDIDOS = {
  comprador: 'Pedidos das compras concluídas pela sua empresa. Um pedido aparece aqui depois que a negociação fecha com venda.',
  fornecedor: 'Pedidos das suas ofertas, inclusive os temporários, criados na abertura de leilões e negociações diretas.',
  admin: 'Pedidos da sua empresa como compradora e como fornecedora. Somente visualização: o destino é informado pelo comprador.',
  suporte: 'Todos os pedidos da plataforma, para atendimento. Somente visualização.',
};

export function pedidos(main) {
  const comprador = state.perfil === 'comprador';
  const verFornecedor = state.perfil === 'admin' || state.perfil === 'suporte';
  const negociacaoId = new URLSearchParams(location.search).get('negociacaoId');
  const ui = { status: '', page: 1 };
  const SIZE = 5;
  main.innerHTML = `
    ${head('Pedidos', LEAD_PEDIDOS[state.perfil])}
    <section class="card" aria-labelledby="ped-list-t">
      <h2 id="ped-list-t">${{ comprador: 'Meus pedidos', fornecedor: 'Pedidos das minhas ofertas', admin: 'Pedidos da empresa', suporte: 'Pedidos da plataforma' }[state.perfil]}</h2>
      <form class="filters" id="ped-filters" role="search" aria-label="Filtros da lista de pedidos">
        <div class="field"><label for="ped-st">Status</label><select id="ped-st" name="status"><option value="">Todos os status</option>${STATUS.map((s) => `<option value="${s}">${esc(STATUS_PED[s][0])}</option>`).join('')}</select></div>
        ${negociacaoId ? `<div class="field field-btn"><p class="note">Filtrado pela negociação <code>…${esc(curto(negociacaoId))}</code> <a href="/pedidos" data-link>Remover filtro</a></p></div>` : ''}
      </form>
      <p id="ped-count" class="muted" aria-live="polite"></p>
      <div id="ped-table"></div>
      <nav id="ped-pag" aria-label="Paginação de pedidos"></nav>
    </section>`;
  const tableEl = $('#ped-table', main);

  function load() {
    const q = new URLSearchParams({ page: ui.page, size: SIZE });
    if (ui.status) q.set('status', ui.status);
    if (negociacaoId) q.set('negociacaoId', negociacaoId);
    apiBlock(tableEl, 'pedidos', async () => {
      const [res] = await Promise.all([
        pedidosApi('GET', `/api/v1/pedidos?${q}`),
        !state.catalogoCarregado ? carregarCatalogoProdutos() : Promise.resolve(),
      ]);
      return res;
    }, render);
  }

  function render(el, body) {
    const items = body?.items || body?.itens || [];
    const total = Number(body?.total ?? items.length);
    const page = Number(body?.page ?? ui.page);
    const pages = Math.max(1, Math.ceil(total / SIZE));
    const countEl = $('#ped-count', main);
    const pagEl = $('#ped-pag', main);
    if (total === 0) {
      countEl.textContent = '';
      pagEl.innerHTML = '';
      el.innerHTML = `<div class="state state-empty"><p>${ui.status || negociacaoId ? 'Nenhum pedido corresponde ao filtro.'
        : comprador ? 'Nenhum pedido ainda. Seus pedidos aparecem aqui depois que você vence um leilão ou fecha uma negociação direta.'
          : 'Nenhum pedido das suas ofertas ainda.'}</p></div>`;
      return;
    }
    countEl.textContent = `Mostrando ${(page - 1) * SIZE + 1}–${(page - 1) * SIZE + items.length} de ${total} pedidos.`;
    el.innerHTML = tableWrap('Tabela de pedidos', `<table><caption class="sr-only">Pedidos (página ${page} de ${pages})</caption>
      <thead><tr><th scope="col">Pedido</th><th scope="col">Produto</th><th scope="col">Status</th>${comprador ? '' : '<th scope="col">Comprador</th>'}${verFornecedor ? '<th scope="col">Fornecedor</th>' : ''}<th scope="col" class="num">Valor total</th><th scope="col">Criado em</th><th scope="col">Negociação</th></tr></thead>
      <tbody>${items.map((p) => {
        const pNome = p.produtoNome || nomeProdutoCatalogo(p.produtoId);
        return `<tr><th scope="row"><a href="/pedidos/${esc(p.pedidoId)}" data-link>Pedido ${esc(curto(p.pedidoId))}</a></th>
        <td>${pNome ? esc(pNome) : '<span class="ni">Não informado</span>'}</td>
        <td>${pedTag(p.status)}${comprador && p.status === 'VENDA_CONCLUIDA' ? ' <span class="small">Informe o destino</span>' : ''}</td>
        ${comprador ? '' : `<td>${p.compradorId ? idCurto(p.compradorId, 'comprador') : '<span class="muted">Sem comprador (temporário)</span>'}</td>`}
        ${verFornecedor ? `<td>${idCurto(p.fornecedorId, 'fornecedor')}</td>` : ''}
        <td class="num">${reais(Number(p.valorTotal || 0))}</td><td>${p.criadoEm ? L.formatDateTime(p.criadoEm) : '—'}</td>
        <td>${p.negociacaoId ? `<a href="/pedidos?negociacaoId=${esc(p.negociacaoId)}" data-link aria-label="Ver pedidos da negociação ${esc(p.negociacaoId)}">…${esc(curto(p.negociacaoId))}</a>` : '<span class="muted">—</span>'}</td></tr>`;
      }).join('')}</tbody></table>`);
    pagEl.innerHTML = pages > 1 ? `<div class="pager"><button type="button" class="btn btn-secondary" data-page="prev" ${page > 1 ? '' : 'disabled'}>Anterior</button>
      <span>Página ${page} de ${pages}</span><button type="button" class="btn btn-secondary" data-page="next" ${page < pages ? '' : 'disabled'}>Próxima</button></div>` : '';
    $$('[data-page]', pagEl).forEach((b) => b.addEventListener('click', () => { ui.page += b.dataset.page === 'next' ? 1 : -1; load(); }));
  }

  $('#ped-st', main).addEventListener('change', (e) => { ui.status = e.target.value; ui.page = 1; load(); });
  load();
}

export function pedidoDetalhe(main, ctx) {
  const [pedidoId] = ctx.params;
  main.innerHTML = '<div id="ped-det"></div>';
  const root = $('#ped-det', main);
  let form = null;
  ctx.setGuard({ isDirty: () => !!form && [...form.elements].some((el) => el.name && el.value), message: 'O destino digitado ainda não foi enviado.' });

  function load() {
    form = null;
    apiBlock(root, 'pedido', async () => {
      const [det, hist] = await Promise.all([
        pedidosApi('GET', `/api/v1/pedidos/${pedidoId}`),
        pedidosApi('GET', `/api/v1/pedidos/${pedidoId}/historico?size=100`),
        !state.catalogoCarregado ? carregarCatalogoProdutos() : Promise.resolve(),
      ]);
      const histList = hist.body?.items || hist.body?.itens || (Array.isArray(hist.body) ? hist.body : []);
      return det.status >= 400 ? det : hist.status >= 400 ? hist : { status: 200, body: { p: det.body, hist: histList } };
    }, render);
  }

  function render(el, { p, hist }) {
    const podeDestino = state.perfil === 'comprador' && p.status === 'VENDA_CONCLUIDA';
    const consultarEntrega = state.perfil === 'comprador' && !['CRIADO', 'CANCELADO'].includes(p.status);
    const f = p.frete;
    const unTxt = esc(UNIDADE[p.unidade] || p.unidade || '');
    const prodNome = p.produtoNome || nomeProdutoCatalogo(p.produtoId) || p.produtoId || 'Produto';
    const tipoNeg = p.tipoNegociacao === 'LEILAO' ? 'Leilão' : p.tipoNegociacao ? 'Venda direta' : '';
    el.innerHTML = `
      <div class="page-head"><div><h1 id="page-title" tabindex="-1">Pedido ${esc(curto(p.pedidoId))} <span class="status-pill">${pedTag(p.status)}</span></h1>
        <p class="lead">${esc(prodNome)} · ${qtd(p)}${tipoNeg ? ` · ${tipoNeg}` : ''}</p></div>
        <div class="head-actions"><a class="btn btn-secondary" href="/pedidos" data-link>Voltar aos pedidos</a></div></div>
      ${(state.perfil === 'admin' || state.perfil === 'suporte') && p.status === 'VENDA_CONCLUIDA' ? '<div class="card state state-info"><p>Aguardando o comprador informar o destino. Este perfil é somente de visualização.</p></div>' : ''}
      ${podeDestino ? `<section class="card" aria-labelledby="dest-t"><h2 id="dest-t">Informe o destino da entrega</h2>
        <p>Você venceu esta negociação. A logística só cota o frete depois que você informa para onde entregar. Depois de enviado, o destino não pode ser alterado.</p>
        <form id="dest-form" novalidate><div class="form-summary" role="alert" hidden></div>
          ${field({ name: 'cidade', label: 'Cidade', attrs: 'autocomplete="address-level2" maxlength="255"' })}
          ${field({ name: 'uf', label: 'UF', options: [['', 'Selecione'], ...UFS.map((u) => [u, u])] })}
          ${field({ name: 'dataEntregaDesejada', label: 'Data de entrega desejada', type: 'date', required: false, hint: 'Opcional. Não pode ser anterior a hoje.', attrs: `min="${hojePedidos()}"` })}
          <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div>
          <div class="row-actions"><button type="submit" class="btn btn-primary">Enviar destino</button></div>
        </form></section>` : ''}
      ${p.status === 'CANCELADO' ? `<div class="card state state-error"><p><strong>Pedido cancelado:</strong> ${esc(MOTIVO[p.motivoCancelamento] || p.motivoCancelamento || 'motivo não informado')}.</p></div>` : ''}
      ${p.status === 'CRIADO' ? '<div class="card state state-info"><p>Pedido temporário: reserva a oferta enquanto a negociação está aberta. Só vira venda no fechamento.</p></div>' : ''}
      ${etapasHtml(p, hist)}
      <div class="grid-main-aside">
        <div class="stack">
          <section class="card" aria-labelledby="val-t"><h2 id="val-t">Produto e valores</h2><dl class="summary money">
            <div><dt>Produto</dt><dd>${esc(prodNome)}</dd></div>
            <div><dt>Quantidade</dt><dd>${qtd(p)}</dd></div>
            <div><dt>Valor unitário</dt><dd>${reais(Number(p.valorUnitario || 0))} / ${unTxt}</dd></div>
            <div><dt>Peso</dt><dd>${p.pesoKg != null ? `${L.formatInt(p.pesoKg)} kg` : '<span class="ni">—</span>'}</dd></div>
            <div class="total"><dt>Valor total</dt><dd>${p.status === 'CANCELADO' ? `<s>${reais(Number(p.valorTotal || 0))}</s> <span class="ni">sem cobrança</span>` : reais(Number(p.valorTotal || 0))}</dd></div></dl>
            <p class="muted small">Frete cobrado à parte, conforme a cotação selecionada.</p></section>
          <section class="card" aria-labelledby="hist-t"><h2 id="hist-t">Histórico do pedido</h2>
            <ol class="history">${hist.map((h) => `<li><time datetime="${esc(h.ocorridoEm)}">${L.formatDateTime(h.ocorridoEm)}</time> ${pedTag(h.status)}
              <span>${esc(ORIGEM_HIST[h.origem] || h.origem)}${h.motivo ? ` — ${esc(MOTIVO[h.motivo] || h.motivo)}` : ''}</span>
              <span class="muted small">Reserva ${esc((RESERVA[h.reservaSituacao] || h.reservaSituacao).toLowerCase())}</span></li>`).join('')}</ol>
            <p class="muted small">Do mais antigo ao mais recente, em America/Sao_Paulo (-03:00).</p></section>
        </div>
        <aside class="stack">
          <section class="card" aria-labelledby="sit-t"><h2 id="sit-t">Situação</h2><dl class="summary">
            <div><dt>Status</dt><dd>${pedTag(p.status)}</dd></div>
            <div><dt>Reserva de estoque</dt><dd>${esc(RESERVA[p.reservaSituacao] || p.reservaSituacao || '—')}</dd></div>
            ${p.motivoCancelamento ? `<div><dt>Motivo do cancelamento</dt><dd>${esc(MOTIVO[p.motivoCancelamento] || p.motivoCancelamento)}</dd></div>` : ''}
            <div><dt>Criado em</dt><dd>${p.criadoEm ? L.formatDateTime(p.criadoEm) : '<span class="ni">—</span>'}</dd></div>
            <div><dt>Venda concluída em</dt><dd>${p.vendidoEm ? L.formatDateTime(p.vendidoEm) : '<span class="ni">—</span>'}</dd></div>
            <div><dt>Atualizado em</dt><dd>${p.atualizadoEm ? L.formatDateTime(p.atualizadoEm) : '<span class="ni">—</span>'}</dd></div></dl></section>
          <section class="card" aria-labelledby="ent-t"><h2 id="ent-t">Entrega e frete</h2><dl class="summary">
            <div><dt>Origem</dt><dd>${local(p.origem)}</dd></div>
            <div><dt>Destino</dt><dd>${local(p.destino)}</dd></div>
            <div><dt>Data desejada</dt><dd>${p.dataEntregaDesejada ? L.formatDate(p.dataEntregaDesejada) : '<span class="ni">Não informada</span>'}</dd></div>
            <div><dt>Frete</dt><dd>${f ? `${reais(f.preco)} · ${f.prazoDias} ${f.prazoDias === 1 ? 'dia' : 'dias'}` : '<span class="ni">Ainda não selecionado</span>'}</dd></div>
            ${f ? `<div><dt>Transportadora</dt><dd>${idCurto(f.transportadoraId, 'transportadora')}</dd></div>
              <div><dt>Previsão de entrega</dt><dd>${f.dataEntregaPrevista ? L.formatDate(f.dataEntregaPrevista) : '<span class="ni">Sem previsão</span>'}</dd></div>` : ''}
            <div><dt>Entregue em</dt><dd>${p.entregueEm ? L.formatDateTime(p.entregueEm) : '<span class="ni">—</span>'}</dd></div></dl>
            ${p.ocorrenciaFrete ? `<p class="note"><strong>Frete indisponível</strong> em ${L.formatDateTime(p.ocorrenciaFrete.ocorridoEm)}: ${esc(OCORRENCIA[p.ocorrenciaFrete.motivo] || p.ocorrenciaFrete.motivo)}. A logística reabre a cotação.</p>` : ''}
            ${consultarEntrega ? '<div data-entrega-g5 aria-live="polite"><p class="muted small">Consultando a entrega no serviço de Logística…</p></div>' : ''}</section>
          <section class="card" aria-labelledby="env-t"><h2 id="env-t">Empresas e negociação</h2><dl class="summary">
            <div><dt>Comprador</dt><dd>${p.compradorId ? idCurto(p.compradorId, 'comprador') : `<span class="ni">${p.status === 'CANCELADO' ? 'Nenhum: a negociação fechou sem este pedido' : 'Sem comprador (temporário)'}</span>`}</dd></div>
            <div><dt>Fornecedor</dt><dd>${idCurto(p.fornecedorId, 'fornecedor')}</dd></div>
            <div><dt>Negociação</dt><dd><a href="/pedidos?negociacaoId=${esc(p.negociacaoId)}" data-link>…${esc(curto(p.negociacaoId))}</a></dd></div></dl>
            <p class="muted small">A API de pedidos devolve os identificadores das empresas participantes.</p></section>
        </aside>
      </div>`;
    if (podeDestino) bindDestino($('#dest-form', el));
    if (consultarEntrega) mostrarEntregaReal($('[data-entrega-g5]', el), p.pedidoId);
  }

  function mostrarEntregaReal(slot, id) {
    LOG.lerEntregaDoPedido(id).then((e) => {
      if (!slot.isConnected) return;
      const [txt, tom] = LOG.STATUS_ENTREGA[e.status] || [e.status, 'neutral'];
      slot.innerHTML = `<p>Entrega no serviço de Logística: ${statusTag(txt, tom)}</p>
        <a class="btn btn-primary" href="/fretes/entregas/${esc(e.id)}" data-link>Acompanhar a entrega</a>`;
    }, (err) => { if (slot.isConnected) slot.innerHTML = `<p class="muted small">${esc(LOG.situacaoEntregaPedido(err))}</p>`; });
  }

  function bindDestino(f) {
    form = f;
    let chave = null;
    f.addEventListener('input', () => { chave = null; });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = $('button.btn-primary[type=submit]', f);
      if (btn.dataset.busy === '1') return;
      const v = formValues(f);
      const corpo = { cidade: v.cidade.trim(), uf: v.uf, ...(v.dataEntregaDesejada ? { dataEntregaDesejada: v.dataEntregaDesejada } : {}) };
      const erros = validarDestino(corpo, hojePedidos());
      showErrors(f, erros, $('.form-summary', f));
      const sendErr = $('.send-error', f);
      sendErr.hidden = true;
      if (Object.keys(erros).length) return;
      btn.dataset.busy = '1';
      btn.setAttribute('aria-disabled', 'true');
      const original = btn.innerHTML;
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Enviando…';
      chave = chave || globalThis.crypto.randomUUID();
      const res = await pedidosApi('PUT', `/api/v1/pedidos/${pedidoId}/destino`, { body: corpo, headers: { 'Idempotency-Key': chave } });
      btn.dataset.busy = '0';
      btn.removeAttribute('aria-disabled');
      btn.innerHTML = original;
      if (!f.isConnected) return;
      if (res.status === 200) {
        toast(`Destino ${corpo.cidade}-${corpo.uf} enviado. O pedido agora aguarda a cotação de frete.`, 'success');
        load();
        return;
      }
      sendErr.innerHTML = problemaHtml(res, false) + (res.status === 409
        ? '<div class="row-actions"><button type="button" class="btn btn-secondary" data-reload>Recarregar pedido</button></div>'
        : '<div class="row-actions"><button type="submit" class="btn btn-secondary">Tentar novamente</button></div>');
      sendErr.hidden = false;
      $('[data-reload]', sendErr)?.addEventListener('click', load);
      sendErr.focus();
    });
  }

  load();
}

// =====================================================================
// Mercado (/mercado, /mercado/produtos/{id}/ofertas, /mercado/fornecedor, /mercado/negociacoes[/{id}])
// e Negociação (/negociacoes[/{id}]) - ESP-MRC-001 e ESP-NEG-001
// =====================================================================
const fmt2 = (n) => {
  const c = Math.round(Number(n || 0) * 100);
  return `${c < 0 ? '-' : ''}${L.formatInt(Math.floor(Math.abs(c) / 100))},${String(Math.abs(c) % 100).padStart(2, '0')}`;
};
const catalogoMercado = () =>
  state.catalogoProdutos.map((p) => ({ produtoId: String(p.produto_id ?? p.id).toLowerCase(), nome: p.nome, unidade: p.unidade }));

const prodMercado = (id) => {
  const low = String(id || '').toLowerCase();
  const realP = state.catalogoProdutos.find((p) => String(p.produto_id ?? p.id).toLowerCase() === low);
  return realP ? { produtoId: low, nome: realP.nome, unidade: realP.unidade } : null;
};
const unLabel = (produtoId) => UNIDADE[prodMercado(produtoId)?.unidade] || '';
const unProd = (produtoId) => esc(unLabel(produtoId));
const qtdM = (q, produtoId) => {
  const u = unProd(produtoId);
  return u ? `${fmt2(q)} ${u}` : fmt2(q);
};
const pct = (p) => `${fmt2(p * 100)}%`;
const nomeProd = (id) => esc(prodMercado(id)?.nome || `Produto …${curto(id)}`);
const tenant = () => state.tenantId;
const nomeEmpresaExibicao = (id) => {
  if (!id) return '—';
  if (state.tenantId && id === state.tenantId && state.legalName) return state.legalName;
  const ctxMatch = (state.availableContexts || []).find((c) => c.tenant_id === id && c.legal_name);
  if (ctxMatch) return ctxMatch.legal_name;
  return `Empresa …${curto(id)}`;
};
const empresa = (id) => `${esc(nomeEmpresaExibicao(id))}${tenant() && id === tenant() ? ' <span class="muted small">(sua empresa)</span>' : ''}`;
const origemTxt = (o) => (o ? `${esc(o.cidade)}-${esc(o.uf)}` : '—');
const MODO_TAG = { VENDA_DIRETA: ['Direta', 'info'], LEILAO_DIRETO: ['Leilão', 'warn'] };
const SIT_NEG_TAG = { ABERTA: ['Aberta', 'info'], CONCLUIDA: ['Concluída', 'ok'], SEM_ACORDO: ['Sem acordo', 'bad'] };
const SIT_SUG_TAG = { ABERTA: ['Aberta', 'info'], EM_FORMACAO: ['Em formação', 'warn'] };
const SIT_BAL_TOM = { SEM_DEMANDA: 'neutral', SEM_OFERTA: 'warn', OFERTA_SUFICIENTE: 'ok', DEMANDA_EXCEDENTE: 'warn' };
const tagDe = (mapa, k) => statusTag(...(mapa[k] || [k, 'neutral']));
// API-11: com minutos, duracaoLeilaoHoras vem null.
const duracaoTxt = (x) => (x.duracaoLeilaoMinutos ? `${x.duracaoLeilaoMinutos} min` : `${x.duracaoLeilaoHoras} h`);
const balTag = (s) => statusTag(SITUACOES_BALANCO[s] || s, SIT_BAL_TOM[s] || 'neutral');
// situacaoDesde vem null em produto sem oferta nem demanda (API-04): sem data, sem "desde".
const desde = (iso) => (iso ? ` desde ${L.formatDateTime(iso)}` : '');

async function carregarDemandasComprador() {
  const res = await apiJson('/api/demandas?page=1&size=100&sort=criadoEm,desc');
  if (!res.ok) return [];
  return extrairLista(res.data).map((d) => ({
    demandaId: String(d.demandaId || d.id).toLowerCase(),
    produtoId: String(d.produtoId || '').toLowerCase(),
    quantidade: d.quantidade,
    prazo: d.prazo || d.prazoDesejado || null,
    situacao: ['CANCELADA', 'ENCERRADA', 'CONCLUIDA', 'ATENDIDA'].includes(d.status || d.situacao) ? 'ENCERRADA' : 'ABERTA',
  }));
}

const NEG_TOM = { ABERTO: 'info', AGUARDANDO_RESERVAS: 'info', ENCERRADO: 'ok', RECUSADO: 'bad' };
const statusNegTag = (modo, status) => statusTag(STATUS_NEG[modo]?.[status] || status, NEG_TOM[status] || 'neutral');
const MODO_NEG = { LEILAO_DIRETO: 'Leilão', VENDA_DIRETA: 'Venda direta' };

function chaveIdempotente() {
  let chave = null;
  let ultimo = null;
  return (corpo) => {
    const h = JSON.stringify(corpo);
    if (h !== ultimo) { chave = globalThis.crypto.randomUUID(); ultimo = h; }
    return chave;
  };
}

async function ocupado(btn, texto, fn) {
  if (btn.dataset.busy === '1') return null;
  btn.dataset.busy = '1';
  btn.setAttribute('aria-disabled', 'true');
  const original = btn.innerHTML;
  btn.innerHTML = `<span class="spinner" aria-hidden="true"></span> ${esc(texto)}`;
  try { return await fn(); } finally {
    btn.dataset.busy = '0';
    btn.removeAttribute('aria-disabled');
    btn.innerHTML = original;
  }
}

function erroEnvio(el, res, recarregar) {
  el.innerHTML = problemaHtml(res, false) + (res.status >= 500
    ? '<div class="row-actions"><button type="submit" class="btn btn-secondary">Tentar novamente</button></div>'
    : recarregar ? `<div class="row-actions"><button type="button" class="btn btn-secondary" data-reload>${esc(recarregar[0])}</button></div>` : '');
  el.hidden = false;
  if (recarregar) $('[data-reload]', el)?.addEventListener('click', recarregar[1]);
  el.focus();
}

function paginador(el, { page, size, total }, ir) {
  const pages = Math.max(1, Math.ceil(total / size));
  el.innerHTML = pages > 1 ? `<div class="pager"><button type="button" class="btn btn-secondary" data-page="-1" ${page > 1 ? '' : 'disabled'}>Anterior</button>
    <span>Página ${page} de ${pages}</span><button type="button" class="btn btn-secondary" data-page="1" ${page < pages ? '' : 'disabled'}>Próxima</button></div>` : '';
  $$('[data-page]', el).forEach((b) => b.addEventListener('click', () => ir(page + Number(b.dataset.page))));
}

const contagem = (el, { page, size, total, items }, nome) => {
  el.textContent = total ? `Mostrando ${(page - 1) * size + 1}–${(page - 1) * size + items.length} de ${total} ${nome}.` : '';
};

function subnavMercado(atual) {
  const firstId = catalogoMercado()[0]?.produtoId;
  const vitrineHref = firstId ? `/mercado/produtos/${firstId}/ofertas` : '/mercado';
  const links = [['vitrine', 'Vitrine', vitrineHref],
    ...(state.perfil === 'fornecedor' ? [['fornecedor', 'Mercado do fornecedor', '/mercado/fornecedor']] : []),
    ['negociacoes', 'Negociações do Mercado', '/mercado/negociacoes']];
  return `<nav aria-label="Seções do Mercado" class="row-actions subnav">${links.map(([k, t, h]) => `<a class="btn btn-sm ${k === atual ? 'btn-primary' : 'btn-secondary'}" href="${h}" data-link${k === atual ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
}

export function mercadoVitrine(main, ctx) {
  const token = state.renderToken;
  const produtoId = ctx.params[0] ? ctx.params[0].toLowerCase() : null;
  const comprador = state.perfil === 'comprador';
  const demandaId = comprador ? new URLSearchParams(location.search).get('demandaId') : null;
  let demandasList = [];
  const SIZE = 5;
  let page = 1;
  let demandaCtx = null;

  function iniciar() {
    const prods = catalogoMercado();
    const produto = prodMercado(produtoId);
    main.innerHTML = `
      ${head(`Vitrine${produto ? `: ${produto.nome}` : ' do produto'}`, comprador
      ? 'Ofertas do produto do menor para o maior preço. Escolha uma demanda sua para ver quais ofertas estão aptas e abrir uma negociação direta.'
      : 'Ofertas do produto do menor para o maior preço. Preço e fornecedor são públicos; as demandas dos compradores não aparecem.')}
      ${subnavMercado('vitrine')}
      <section class="card" aria-labelledby="vit-sel-t"><h2 id="vit-sel-t">${comprador ? 'Produto e demanda' : 'Produto'}</h2>
        <form class="filters" id="vit-filtros" aria-label="Escolha do produto${comprador ? ' e da demanda' : ''}">
          <div class="field"><label for="vit-prod">Produto</label><select id="vit-prod">${prods.map((p) => `<option value="${p.produtoId}"${p.produtoId === produtoId ? ' selected' : ''}>${esc(p.nome)}</option>`).join('')}${!prods.some((p) => p.produtoId === produtoId) ? `<option value="${esc(produtoId)}" selected>Produto …${esc(curto(produtoId))}</option>` : ''}</select></div>
          ${comprador ? `<div class="field"><label for="vit-dem">Sua demanda</label><select id="vit-dem"><option value="">Sem demanda (só consultar)</option>${demandasList.map((d) => `<option value="${d.demandaId}"${d.demandaId === demandaId ? ' selected' : ''}>${nomeProd(d.produtoId)} · ${qtdM(d.quantidade, d.produtoId)}${d.prazo ? ` · até ${L.formatDate(d.prazo)}` : ''}${d.situacao === 'ABERTA' ? '' : ' (encerrada)'}</option>`).join('')}</select></div>` : ''}
        </form>
        ${comprador && !demandaId ? '<p class="note">Sem demanda selecionada, a vitrine não indica se a oferta é apta. Para negociar, escolha uma demanda sua deste produto ou <a href="/demandas/nova" data-link>crie uma nova demanda</a>.</p>' : ''}
      </section>
      ${demandaId ? '<div id="vit-ctx"></div>' : ''}
      <section class="card" aria-labelledby="vit-of-t"><h2 id="vit-of-t">Ofertas${produto ? ` de ${esc(produto.nome)}` : ''}</h2>
        <p id="vit-count" class="muted" aria-live="polite"></p><div id="vit-table"></div><nav id="vit-pag" aria-label="Paginação das ofertas"></nav></section>`;

    $('#vit-prod', main).addEventListener('change', (e) => {
      const d = demandasList.find((x) => x.demandaId === demandaId);
      navigate(`/mercado/produtos/${e.target.value}/ofertas${d && d.produtoId === e.target.value ? `?demandaId=${d.demandaId}` : ''}`);
    });
    $('#vit-dem', main)?.addEventListener('change', (e) => {
      const d = demandasList.find((x) => x.demandaId === e.target.value);
      navigate(d ? `/mercado/produtos/${d.produtoId}/ofertas?demandaId=${d.demandaId}` : `/mercado/produtos/${produtoId}/ofertas`);
    });
    if (demandaId) loadCtx();
    load();
  }

  async function carregarDemanda() {
    if (demandaCtx) return { status: 200, body: demandaCtx };
    const r = await mercadoApi('GET', `/demandas/${demandaId}`);
    if (r.status < 400) demandaCtx = r.body;
    return r;
  }

  function loadCtx() {
    apiBlock($('#vit-ctx', main), 'demanda e balanço', async () => {
      const [d, b] = await Promise.all([carregarDemanda(), mercadoApi('GET', `/produtos/${produtoId}/balanco`)]);
      return d.status >= 400 ? d : b.status >= 400 ? b : { status: 200, body: { d: d.body, b: b.body } };
    }, (el, { d, b }) => {
      const u = unProd(produtoId);
      el.innerHTML = `<p class="note"><strong>Balanço do produto:</strong> ${balTag(b.situacao)}${desde(b.situacaoDesde)} · oferta ${qtdM(b.ofertaTotal, produtoId)} · demanda ${qtdM(b.demandaTotal, produtoId)}${b.excessoDemanda ? ` · excesso de demanda ${qtdM(b.excessoDemanda, produtoId)}` : ''}</p>
        <section class="card" aria-labelledby="vit-dem-t"><h2 id="vit-dem-t">Sua demanda</h2><dl class="summary compact">
          <div><dt>Quantidade</dt><dd>${qtdM(d.quantidade, produtoId)}</dd></div>
          <div><dt>Saldo</dt><dd>${qtdM(d.saldo, produtoId)}</dd></div>
          <div><dt>Em negociação</dt><dd>${qtdM(d.emNegociacao, produtoId)}</dd></div>
          <div><dt>Saldo negociável</dt><dd>${qtdM(d.saldoNegociavel, produtoId)}</dd></div>
          <div><dt>Preço máximo</dt><dd>${d.precoMaximo != null ? `${reais(d.precoMaximo)}${u ? ` / ${u}` : ''}` : 'Sem limite'}</dd></div>
          <div><dt>Destino</dt><dd>${local(d.destino)}</dd></div>
          <div><dt>Prazo</dt><dd>${d.prazo || d.prazoDesejado ? L.formatDate(d.prazo || d.prazoDesejado) : 'Não informado'}</dd></div>
          <div><dt>Situação</dt><dd>${demandaAberta(d) ? statusTag('Aberta', 'info') : statusTag('Encerrada', 'neutral')}</dd></div></dl></section>`;
    });
  }

  function load() {
    const q = new URLSearchParams({ page, size: SIZE });
    if (demandaId) q.set('demandaId', demandaId);
    apiBlock($('#vit-table', main), 'ofertas', async () => {
      const r = await mercadoApi('GET', `/produtos/${produtoId}/ofertas?${q}`);
      if (r.status >= 400 || !demandaId) return r;
      const d = await carregarDemanda();
      return d.status >= 400 ? d : r;
    }, render);
  }

  function render(el, r) {
    const { items, total } = r;
    const u = unProd(produtoId);
    contagem($('#vit-count', main), r, 'ofertas, do menor para o maior preço');
    paginador($('#vit-pag', main), r, (n) => { page = n; load(); });
    if (!total) { el.innerHTML = '<div class="state state-empty"><p>Nenhuma oferta disponível deste produto no momento.</p></div>'; return; }
    const comApta = !!demandaId;
    el.innerHTML = tableWrap('Tabela de ofertas', `<table><caption class="sr-only">Ofertas de ${nomeProd(produtoId)} (página ${r.page})</caption>
      <thead><tr><th scope="col">Fornecedor</th><th scope="col" class="num">Preço unitário</th><th scope="col" class="num">Disponível</th><th scope="col">Origem</th>${comApta ? '<th scope="col">Para sua demanda</th><th scope="col">Ação</th>' : ''}</tr></thead>
      <tbody>${items.map((o) => `<tr><th scope="row">${empresa(o.fornecedorId)}</th><td class="num">${reais(o.preco)}${u ? ` / ${u}` : ''}</td><td class="num">${qtdM(o.quantidadeDisponivel, produtoId)}</td><td>${origemTxt(o.origem)}</td>
        ${comApta ? `<td>${o.apta ? statusTag('Apta', 'ok') : `${statusTag('Não apta', 'bad')} <span class="small">${esc(motivoNaoApta(o, demandaCtx, tenant()) || '')}</span>`}</td>
        <td>${o.apta ? `<div class="row-actions cell-actions"><button type="button" class="btn btn-primary btn-sm" data-comprar="${o.fornecimentoId}">Comprar<span class="sr-only"> de ${esc(nomeEmpresaExibicao(o.fornecedorId))}</span></button><button type="button" class="btn btn-secondary btn-sm" data-negociar="${o.fornecimentoId}">Negociar<span class="sr-only"> com ${esc(nomeEmpresaExibicao(o.fornecedorId))}</span></button></div>` : '<span class="muted small">—</span>'}</td>` : ''}</tr>`).join('')}</tbody></table>`);
    $$('[data-negociar]', el).forEach((b) => b.addEventListener('click', () => abrirNegociacao(b, items.find((o) => o.fornecimentoId === b.dataset.negociar))));
    $$('[data-comprar]', el).forEach((b) => b.addEventListener('click', () => abrirNegociacao(b, items.find((o) => o.fornecimentoId === b.dataset.comprar), true)));
  }

  // compra = true: "Comprar" pelo preço anunciado (compraImediata, ESP-NEG-001 D34), sem troca de propostas.
  function abrirNegociacao(trigger, o, compra = false) {
    const d = demandaCtx;
    const u = unProd(produtoId);
    const uRaw = unLabel(produtoId) || 'un.';
    const limite = Math.min(d.saldoNegociavel, o.quantidadeDisponivel);
    const chaveDe = chaveIdempotente();
    const inicial = String(limite).replace('.', ',');
    const totalTxt = (q) => (compra ? reais(valorDe(q, o.preco)) : `Valor de referência: ${reais(valorDe(q, o.preco))} (${fmt2(q)} × ${reais(o.preco)})`);
    const semQtd = compra ? '—' : 'Valor de referência: informe a quantidade.';
    let form = null;
    openDialog({
      title: compra ? `Comprar ${prodMercado(produtoId)?.nome || `Produto …${curto(produtoId)}`}` : `Negociar com ${nomeEmpresaExibicao(o.fornecedorId)}`, returnFocus: trigger, initialFocus: '[name="quantidade"]',
      isDirty: () => !!form && form.isConnected && form.quantidade.value.trim() !== inicial,
      build(body, api) {
        body.innerHTML = `<div class="grid-2">
            <dl class="summary"><div><dt>Fornecedor</dt><dd>${empresa(o.fornecedorId)}</dd></div><div><dt>${compra ? 'Preço' : 'Preço anunciado'}</dt><dd>${reais(o.preco)}${u ? ` / ${u}` : ''}</dd></div>
              <div><dt>Disponível</dt><dd>${qtdM(o.quantidadeDisponivel, produtoId)}</dd></div><div><dt>Origem</dt><dd>${origemTxt(o.origem)}</dd></div></dl>
            <dl class="summary"><div><dt>Sua demanda</dt><dd>${qtdM(d.quantidade, produtoId)}</dd></div><div><dt>Saldo negociável</dt><dd>${qtdM(d.saldoNegociavel, produtoId)}</dd></div>
              <div><dt>Preço máximo</dt><dd>${d.precoMaximo != null ? `${reais(d.precoMaximo)}${u ? ` / ${u}` : ''}` : 'Sem limite'}</dd></div><div><dt>Destino</dt><dd>${local(d.destino)}</dd></div></dl></div>
          <form novalidate id="neg-form"><div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'quantidade', label: `Quantidade (${uRaw})`, hint: `Até ${qtdM(limite, produtoId)}: o menor entre o saldo negociável e o disponível da oferta. Pode ser menor que a demanda (atendimento parcial).`, value: inicial, attrs: 'inputmode="decimal" autocomplete="off"' })}
            ${compra ? `<dl class="summary money"><div class="total"><dt>Total da compra</dt><dd id="neg-valor" aria-live="polite">${totalTxt(limite)}</dd></div></dl>
            <p class="note">A compra fecha sozinha assim que o fornecedor confirmar a reserva do estoque. Não há troca de propostas.</p>`
    : `<p class="note"><span id="neg-valor" aria-live="polite">${totalTxt(limite)}</span><br>Você faz a primeira proposta. O fornecedor tem 48 h para responder a cada rodada.</p>`}
            <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div>
            <div class="row-actions sticky-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn btn-primary" data-submit>${compra ? 'Confirmar compra' : 'Abrir negociação'}</button></div>
          </form>`;
        form = $('#neg-form', body);
        const qEl = form.quantidade;
        qEl.addEventListener('input', () => {
          const r = lerQuantidade(qEl.value);
          $('#neg-valor', form).textContent = r.ok ? totalTxt(r.valor) : semQtd;
        });
        $('[data-cancel]', body).addEventListener('click', () => api.requestClose());
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const r = lerQuantidade(qEl.value);
          const erros = {};
          if (!r.ok) erros.quantidade = r.erro;
          else if (r.valor > d.saldoNegociavel) erros.quantidade = `A quantidade passa do saldo negociável da demanda (${fmt2(d.saldoNegociavel)}).`;
          else if (r.valor > o.quantidadeDisponivel) erros.quantidade = `A quantidade passa do disponível da oferta (${fmt2(o.quantidadeDisponivel)}).`;
          showErrors(form, erros, $('.form-summary', form));
          const sendErr = $('.send-error', form);
          sendErr.hidden = true;
          if (Object.keys(erros).length) return;
          const corpo = { demandaId: d.demandaId, fornecimentoId: o.fornecimentoId, quantidade: r.valor, ...(compra ? { compraImediata: true } : {}) };
          const res = await ocupado($('[data-submit]', form), compra ? 'Comprando…' : 'Abrindo…', () => mercadoApi('POST', '/negociacoes', { body: corpo, headers: { 'Idempotency-Key': chaveDe(corpo) } }));
          if (!res || !form.isConnected) return;
          if (res.status === 201) {
            api.close();
            toast(compra ? `Compra enviada a ${nomeEmpresaExibicao(o.fornecedorId)}: ${fmt2(r.valor)} ${uRaw} por ${reais(valorDe(r.valor, o.preco))}. Fecha quando o estoque for reservado.`
              : `Negociação direta aberta com ${nomeEmpresaExibicao(o.fornecedorId)}: ${fmt2(r.valor)} ${uRaw}.`, 'success');
            navigate(`/mercado/negociacoes/${res.body.negociacaoId}`);
            return;
          }
          erroEnvio(sendErr, res, ['Recarregar a vitrine', () => { api.close(); demandaCtx = null; loadCtx(); load(); }]);
        });
      },
    });
  }

  async function preparar() {
    main.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando vitrine…</div>';
    const [prdRes] = await Promise.all([
      !state.catalogoCarregado ? carregarCatalogoProdutos() : Promise.resolve({ ok: true }),
      comprador ? carregarDemandasComprador().then((l) => { demandasList = l; }) : Promise.resolve(),
    ]);
    if (!isCurrent(token) || !main.isConnected) return;
    const prods = catalogoMercado();
    if (!produtoId) {
      if (!state.catalogoCarregado && !prdRes.ok) {
        main.innerHTML = `${head('Vitrine do produto', 'Ofertas do produto do menor para o maior preço.')}${subnavMercado('vitrine')}
          <section class="card">${retryErrorBlock(L.mensagemErroApi(prdRes.status, prdRes.data, 'o serviço de Produtos'), prdRes.correlationId, prdRes.status !== 401)}</section>`;
        $('[data-retry]', main)?.addEventListener('click', preparar);
        return;
      }
      const realFirst = prods.find((p) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.produtoId));
      if (realFirst) {
        navigate(`/mercado/produtos/${realFirst.produtoId}/ofertas${demandaId ? `?demandaId=${encodeURIComponent(demandaId)}` : ''}`, { replace: true });
        return;
      }
      main.innerHTML = `${head('Vitrine do produto', 'Ofertas do produto do menor para o maior preço.')}${subnavMercado('vitrine')}
        <section class="card"><div class="state state-empty"><p>Nenhum produto cadastrado no catálogo ainda.</p><a class="btn btn-primary" href="/produtos" data-link>Ir para Produtos</a></div></section>`;
      return;
    }
    iniciar();
  }

  preparar();
}

export function mercadoFornecedor(main, ctx) {
  const token = state.renderToken;
  const ui = { produtoId: null, page: 1 };
  const SIZE = 5;
  let timer = null;
  ctx.onCleanup(() => clearInterval(timer));
  main.innerHTML = `
    ${head('Mercado do fornecedor', 'Balanço dos produtos e sugestões de leilão quando a demanda supera a oferta. Propostas, lances e encerramento ficam na Negociação.')}
    ${subnavMercado('fornecedor')}
    <div id="mf-aviso" tabindex="-1"></div>
    <section class="card" aria-labelledby="mf-sug-t"><h2 id="mf-sug-t">Sugestões de leilão</h2>
      <p class="muted">Só sugestões ativas. Quando o lote fecha (fim da janela de adesão, todos os fornecedores elegíveis no lote ou mudança no balanço), a sugestão sai da lista: vira leilão ou é encerrada.</p>
      <p id="mf-count" class="muted" aria-live="polite"></p><div id="mf-sug"></div><nav id="mf-pag" aria-label="Paginação das sugestões"></nav></section>
    <section class="card" aria-labelledby="mf-bal-t"><div class="card-head"><h2 id="mf-bal-t">Balanço do produto</h2><a class="btn-link" id="mf-vitrine" href="/mercado" data-link>Ver a vitrine deste produto</a></div>
      <form class="filters" aria-label="Produto do balanço"><div class="field"><label for="mf-prod">Produto</label><select id="mf-prod"></select></div></form>
      <div id="mf-bal"></div>
      <p class="muted small">Só totais: nenhuma demanda nem comprador aparece.</p></section>`;

  function loadBal() {
    if (!ui.produtoId) return;
    $('#mf-prod', main).value = ui.produtoId;
    $('#mf-vitrine', main).setAttribute('href', `/mercado/produtos/${ui.produtoId}/ofertas`);
    apiBlock($('#mf-bal', main), 'balanço', () => mercadoApi('GET', `/produtos/${ui.produtoId}/balanco`), (el, b) => {
      el.innerHTML = `<div class="kpi-grid">
        <div class="kpi"><h3>Oferta total</h3><p class="kpi-value small-value">${qtdM(b.ofertaTotal, b.produtoId)}</p></div>
        <div class="kpi"><h3>Demanda total</h3><p class="kpi-value small-value">${qtdM(b.demandaTotal, b.produtoId)}</p></div>
        <div class="kpi"><h3>Excesso de demanda</h3><p class="kpi-value small-value">${qtdM(b.excessoDemanda, b.produtoId)}</p></div>
        <div class="kpi"><h3>Situação</h3><p class="kpi-value small-value">${balTag(b.situacao)}</p>${b.situacaoDesde ? `<p class="kpi-var muted">desde ${L.formatDateTime(b.situacaoDesde)}</p>` : ''}</div></div>`;
    });
  }
  $('#mf-prod', main).addEventListener('change', (e) => { ui.produtoId = e.target.value; loadBal(); });

  function loadSug() {
    clearInterval(timer);
    apiBlock($('#mf-sug', main), 'sugestões de leilão', () => mercadoApi('GET', `/sugestoes-leilao?${new URLSearchParams({ page: ui.page, size: SIZE })}`), renderSug);
  }

  function renderSug(el, r) {
    const recebidaEm = Date.now();
    const restante = (s) => Date.parse(s.janelaEncerraEm) - Date.parse(r.agora) - (Date.now() - recebidaEm);
    contagem($('#mf-count', main), r, 'sugestões');
    paginador($('#mf-pag', main), r, (n) => { ui.page = n; loadSug(); });
    if (!ui.produtoId) {
      const cat = catalogoMercado();
      ui.produtoId = r.items[0]?.produtoId || cat[0]?.produtoId || null;
      $('#mf-prod', main).innerHTML = cat.length
        ? cat.map((p) => `<option value="${p.produtoId}">${esc(p.nome)}</option>`).join('')
        : '<option value="">Nenhum produto no catálogo</option>';
      if (ui.produtoId) loadBal();
      else $('#mf-bal', main).innerHTML = '<div class="state state-empty"><p>Nenhum produto cadastrado no catálogo ainda. <a href="/produtos" data-link>Ir para Produtos</a>.</p></div>';
    }
    if (!r.total) { el.innerHTML = '<div class="state state-empty"><p>Nenhuma sugestão de leilão ativa para a sua empresa. Elas aparecem quando a demanda de um produto que você oferta passa da oferta.</p></div>'; return; }
    el.innerHTML = tableWrap('Tabela de sugestões de leilão', `<table><caption class="sr-only">Sugestões de leilão ativas</caption>
      <thead><tr><th scope="col">Produto</th><th scope="col">Situação</th><th scope="col" class="num">Excesso de demanda</th><th scope="col">No lote</th><th scope="col">Duração do leilão</th><th scope="col">Sua participação</th><th scope="col">Ações</th></tr></thead>
      <tbody>${r.items.map((s) => {
        const minha = s.minhaParticipacao;
        const nome = nomeProd(s.produtoId);
        return `<tr><th scope="row">${nome}</th>
          <td>${tagDe(SIT_SUG_TAG, s.situacao)}<br><span class="small">${s.situacao === 'ABERTA' ? 'Demanda acima da oferta: entre no lote' : `Adesão termina em <span data-fim="${s.sugestaoId}">${L.countdown(0, Math.max(0, restante(s))).text}</span>`}</span></td>
          <td class="num">${qtdM(s.excessoDemanda, s.produtoId)}</td>
          <td>${s.fornecedoresNoLote ? `${qtdM(s.quantidadeNoLote, s.produtoId)}<br><span class="small">${s.fornecedoresNoLote} ${s.fornecedoresNoLote === 1 ? 'fornecedor' : 'fornecedores'}</span>` : '<span class="muted">Vazio</span>'}</td>
          <td>${duracaoTxt(s)}${s.situacao === 'ABERTA' ? '<br><span class="small">padrão; o primeiro aceite pode mudar</span>' : ''}</td>
          <td>${minha ? `Você está no lote com ${qtdM(minha.quantidade, s.produtoId)} (${pct(minha.participacao)})` : '<span class="muted">—</span>'}</td>
          <td><div class="action-stack">${minha
            ? `<button type="button" class="btn btn-secondary btn-sm" data-alterar="${s.sugestaoId}">Alterar quantidade<span class="sr-only"> no lote de ${nome}</span></button><button type="button" class="btn btn-ghost btn-sm" data-sair="${s.sugestaoId}">Sair<span class="sr-only"> do lote de ${nome}</span></button>`
            : `<button type="button" class="btn btn-primary btn-sm" data-aceitar="${s.sugestaoId}">Aceitar<span class="sr-only"> sugestão de ${nome}</span></button>`}</div></td></tr>`;
      }).join('')}</tbody></table>`);
    const sug = (id) => r.items.find((s) => s.sugestaoId === id);
    $$('[data-aceitar]', el).forEach((b) => b.addEventListener('click', () => abrirAceite(b, sug(b.dataset.aceitar))));
    $$('[data-alterar]', el).forEach((b) => b.addEventListener('click', () => abrirAlterar(b, sug(b.dataset.alterar))));
    $$('[data-sair]', el).forEach((b) => b.addEventListener('click', () => sair(b, sug(b.dataset.sair))));
    const emFormacao = r.items.filter((s) => s.situacao === 'EM_FORMACAO');
    if (!emFormacao.length) return;
    timer = setInterval(() => {
      if (!el.isConnected) { clearInterval(timer); return; }
      let acabou = false;
      for (const s of emFormacao) {
        const ms = restante(s);
        const span = el.querySelector(`[data-fim="${s.sugestaoId}"]`);
        if (span) span.textContent = L.countdown(0, Math.max(0, ms)).text;
        if (ms <= 0) acabou = true;
      }
      if (acabou) {
        clearInterval(timer);
        toast('A janela de adesão de um lote terminou. Lista recarregada: a sugestão pode ter virado leilão ou ter sido encerrada.', 'info');
        loadSug();
      }
    }, 1000);
  }

  function aposEnvio(s, mensagem) {
    if (s.situacao === 'CONVERTIDA') {
      const av = $('#mf-aviso', main);
      av.innerHTML = `<div class="card state state-success" role="status"><p><strong>Leilão criado:</strong> o lote de ${nomeProd(s.produtoId)} fechou e virou leilão, com duração de ${duracaoTxt(s)}.</p>
        <div class="row-actions"><a class="btn btn-primary" href="/mercado/negociacoes/${esc(s.negociacaoId)}" data-link>Ver o leilão</a></div></div>`;
      av.focus();
    } else toast(mensagem, 'success');
    loadSug();
    loadBal();
  }

  async function minhasOfertas(produtoId) {
    const meuTenant = tenant();
    const minhas = [];
    for (let page = 1; ; page += 1) {
      const r = await mercadoApi('GET', `/produtos/${produtoId}/ofertas?page=${page}&size=100`);
      if (r.status >= 400) return r;
      minhas.push(...r.body.items.filter((o) => o.fornecedorId === meuTenant));
      if (page * r.body.size >= r.body.total) return { status: 200, body: minhas };
    }
  }

  function abrirAceite(trigger, s) {
    const primeiro = s.situacao === 'ABERTA';
    const u = unLabel(s.produtoId) || 'un.';
    const chaveDe = chaveIdempotente();
    let form = null;
    openDialog({
      title: `Aceitar sugestão de leilão: ${prodMercado(s.produtoId)?.nome || ''}`, returnFocus: trigger,
      isDirty: () => !!form && form.isConnected && (form.quantidade.value.trim() !== '' || (form.duracao?.value || '').trim() !== ''),
      build(body, api) {
        body.innerHTML = `<p>Excesso de demanda: <strong>${qtdM(s.excessoDemanda, s.produtoId)}</strong>. ${s.fornecedoresNoLote ? `No lote: ${qtdM(s.quantidadeNoLote, s.produtoId)} de ${s.fornecedoresNoLote} ${s.fornecedoresNoLote === 1 ? 'fornecedor' : 'fornecedores'}.` : 'Você será o primeiro do lote: a janela de adesão começa no seu aceite.'}</p><div id="ac-corpo"></div>`;
        apiBlock($('#ac-corpo', body), 'suas ofertas', () => minhasOfertas(s.produtoId), (el, ofertas) => {
          if (!ofertas.length) { el.innerHTML = '<div class="state state-empty"><p>Sua empresa não tem oferta com quantidade livre deste produto. Cadastre ou reponha a oferta na tela Fornecimentos.</p></div>'; return; }
          const opcoes = ofertas.map((o) => [o.fornecimentoId, `${o.origem ? `${o.origem.cidade}-${o.origem.uf}` : 'Origem'} · ${reais(o.preco)}/${u} · livre ${fmt2(o.quantidadeDisponivel)} ${u}`]);
          el.innerHTML = `<form novalidate id="ac-form"><div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'fornecimentoId', label: 'Sua oferta', options: ofertas.length > 1 ? [['', 'Selecione…'], ...opcoes] : opcoes })}
            ${field({ name: 'quantidade', label: `Quantidade para o lote (${u})`, hint: 'Até o disponível livre da oferta escolhida, com até 2 casas decimais.', attrs: 'inputmode="decimal" autocomplete="off"' })}
            ${primeiro ? `${field({ name: 'duracaoUnidade', label: 'Unidade da duração do leilão', options: [['h', 'Horas'], ['min', 'Minutos']], value: 'h' })}
              ${field({ name: 'duracao', label: 'Duração do leilão', required: false, hint: `Só no primeiro aceite. Horas: número inteiro de 1 a 999.999; vazio vale o padrão de ${DURACAO_PADRAO_H} h. Minutos: número inteiro de 1 a 59, aceito só quando o seu aceite já fecha o lote (a API confirma).`, attrs: 'inputmode="numeric" autocomplete="off"' })}`
    : `<p class="note">Duração do leilão em vigor: <strong>${duracaoTxt(s)}</strong>, definida no primeiro aceite.</p>`}
            <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div>
            <div class="row-actions sticky-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn btn-primary" data-submit>Entrar no lote</button></div></form>`;
          form = $('#ac-form', el);
          $('[data-cancel]', form).addEventListener('click', () => api.requestClose());
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const v = formValues(form);
            const o = ofertas.find((x) => x.fornecimentoId === v.fornecimentoId);
            const r = lerQuantidade(v.quantidade);
            const dur = (v.duracao || '').trim();
            const emMin = primeiro && v.duracaoUnidade === 'min';
            const erros = {};
            if (!o) erros.fornecimentoId = 'Selecione uma oferta sua.';
            if (!r.ok) erros.quantidade = r.erro;
            else if (o && r.valor > o.quantidadeDisponivel) erros.quantidade = `A quantidade passa do disponível livre da oferta (${fmt2(o.quantidadeDisponivel)}).`;
            if (emMin && !(/^\d+$/.test(dur) && Number(dur) >= 1 && Number(dur) <= 59)) erros.duracao = 'Informe um número inteiro de minutos, de 1 a 59, ou escolha horas.';
            else if (!emMin && dur && !(/^\d+$/.test(dur) && Number(dur) >= 1 && Number(dur) <= 999999)) erros.duracao = 'Informe um número inteiro de horas, de 1 a 999.999, ou deixe vazio.';
            showErrors(form, erros, $('.form-summary', form));
            const sendErr = $('.send-error', form);
            sendErr.hidden = true;
            if (Object.keys(erros).length) return;
            const corpo = { fornecimentoId: o.fornecimentoId, quantidade: r.valor, ...(primeiro && dur ? { [emMin ? 'duracaoLeilaoMinutos' : 'duracaoLeilaoHoras']: Number(dur) } : {}) };
            const res = await ocupado($('[data-submit]', form), 'Enviando…', () => mercadoApi('POST', `/sugestoes-leilao/${s.sugestaoId}/aceites`, { body: corpo, headers: { 'Idempotency-Key': chaveDe(corpo) } }));
            if (!res || !form.isConnected) return;
            if (res.status === 201) {
              api.close();
              aposEnvio(res.body, `Você entrou no lote com ${fmt2(r.valor)} ${u}. Duração do leilão: ${duracaoTxt(res.body)}.`);
              return;
            }
            erroEnvio(sendErr, res, ['Recarregar a lista', () => { api.close(); loadSug(); }]);
          });
        });
      },
    });
  }

  function abrirAlterar(trigger, s) {
    const minha = s.minhaParticipacao;
    const u = unLabel(s.produtoId) || 'un.';
    let form = null;
    openDialog({
      title: `Alterar quantidade no lote: ${prodMercado(s.produtoId)?.nome || ''}`, returnFocus: trigger,
      isDirty: () => !!form && form.isConnected && form.quantidade.value.trim() !== fmt2(minha.quantidade),
      build(body, api) {
        body.innerHTML = '<div id="alt-corpo"></div>';
        apiBlock($('#alt-corpo', body), 'sua oferta', () => minhasOfertas(s.produtoId), (el, ofertas) => {
          const livre = ofertas.find((o) => o.fornecimentoId === minha.fornecimentoId)?.quantidadeDisponivel || 0;
          const limite = Math.round((livre + minha.quantidade) * 100) / 100;
          el.innerHTML = `<form novalidate id="alt-form"><div class="form-summary" role="alert" hidden></div>
            <p>Hoje você está no lote com <strong>${fmt2(minha.quantidade)} ${esc(u)}</strong> (${pct(minha.participacao)}).</p>
            ${field({ name: 'quantidade', label: `Nova quantidade (${u})`, value: fmt2(minha.quantidade), hint: `Até ${fmt2(limite)} ${esc(u)}: o disponível livre da oferta mais a quantidade atual.`, attrs: 'inputmode="decimal" autocomplete="off"' })}
            <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div>
            <div class="row-actions sticky-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn btn-primary" data-submit>Salvar quantidade</button></div></form>`;
          form = $('#alt-form', el);
          $('[data-cancel]', form).addEventListener('click', () => api.requestClose());
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const r = lerQuantidade(form.quantidade.value);
            const erros = {};
            if (!r.ok) erros.quantidade = r.erro;
            else if (r.valor > limite) erros.quantidade = `A quantidade passa do limite de ${fmt2(limite)}.`;
            showErrors(form, erros, $('.form-summary', form));
            const sendErr = $('.send-error', form);
            sendErr.hidden = true;
            if (Object.keys(erros).length) return;
            const res = await ocupado($('[data-submit]', form), 'Salvando…', () => mercadoApi('PUT', `/sugestoes-leilao/${s.sugestaoId}/aceites/${minha.fornecimentoId}`, { body: { quantidade: r.valor } }));
            if (!res || !form.isConnected) return;
            if (res.status === 200) {
              api.close();
              aposEnvio(res.body, `Quantidade no lote alterada para ${fmt2(r.valor)} ${u}.`);
              return;
            }
            erroEnvio(sendErr, res, ['Recarregar a lista', () => { api.close(); loadSug(); }]);
          });
        });
      },
    });
  }

  async function sair(trigger, s) {
    const minha = s.minhaParticipacao;
    const ok = await confirmDiscard({
      title: 'Sair do lote?', discardLabel: 'Sair do lote', keepLabel: 'Continuar no lote',
      message: `Sua oferta de ${fmt2(minha.quantidade)} ${unLabel(s.produtoId)} sai do lote de ${prodMercado(s.produtoId)?.nome || 'produto'}. Se for o último aceite, a sugestão volta a ficar aberta ou é encerrada, se a demanda não passar mais da oferta.`,
    });
    if (!ok) return;
    const res = await ocupado(trigger, 'Saindo…', () => mercadoApi('DELETE', `/sugestoes-leilao/${s.sugestaoId}/aceites/${minha.fornecimentoId}`));
    if (!res) return;
    if (res.status === 204) toast(`Você saiu do lote de ${prodMercado(s.produtoId)?.nome || 'produto'}.`, 'success');
    else toast(res.body?.detail || MENSAGENS_MERCADO[res.body?.codigo] || 'Não foi possível sair do lote.', 'error');
    loadSug();
    loadBal();
  }

  if (!state.catalogoCarregado) {
    carregarCatalogoProdutos().then(() => { if (isCurrent(token) && main.isConnected) loadSug(); });
  } else {
    loadSug();
  }
}

export function mercadoNegociacoes(main) {
  const ui = { modo: '', situacao: '', page: 1 };
  const SIZE = 5;
  main.innerHTML = `
    ${head('Negociações do Mercado', state.perfil === 'comprador'
    ? 'Negociações diretas que sua empresa abriu e os leilões do Mercado, com a formação original. Propostas, lances e resultado ficam na Negociação.'
    : 'Negociações diretas com as suas ofertas e os leilões do Mercado, com a formação original. Propostas, lances e resultado ficam na Negociação.')}
    ${subnavMercado('negociacoes')}
    <section class="card" aria-labelledby="mn-t"><h2 id="mn-t">Negociações</h2>
      <form class="filters" id="mn-filtros" role="search" aria-label="Filtros das negociações do Mercado">
        <div class="field"><label for="mn-modo">Modo</label><select id="mn-modo"><option value="">Todos os modos</option>${Object.entries(MODOS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></div>
        <div class="field"><label for="mn-sit">Situação</label><select id="mn-sit"><option value="">Todas as situações</option>${Object.entries(SITUACOES_NEG).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></div>
      </form>
      <p id="mn-count" class="muted" aria-live="polite"></p><div id="mn-table"></div><nav id="mn-pag" aria-label="Paginação das negociações"></nav></section>`;

  function load() {
    const q = new URLSearchParams({ page: ui.page, size: SIZE });
    if (ui.modo) q.set('modo', ui.modo);
    if (ui.situacao) q.set('situacao', ui.situacao);
    apiBlock($('#mn-table', main), 'negociações', async () => {
      const [res] = await Promise.all([
        mercadoApi('GET', `/negociacoes?${q}`),
        !state.catalogoCarregado ? carregarCatalogoProdutos() : Promise.resolve(),
      ]);
      return res;
    }, (el, r) => {
      contagem($('#mn-count', main), r, 'negociações');
      paginador($('#mn-pag', main), r, (n) => { ui.page = n; load(); });
      if (!r.total) {
        el.innerHTML = `<div class="state state-empty"><p>${ui.modo || ui.situacao ? 'Nenhuma negociação corresponde ao filtro.' : 'Nenhuma negociação do Mercado visível para a sua empresa.'}</p></div>`;
        return;
      }
      el.innerHTML = tableWrap('Tabela de negociações do Mercado', `<table><caption class="sr-only">Negociações do Mercado (página ${r.page})</caption>
        <thead><tr><th scope="col">Negociação</th><th scope="col">Modo</th><th scope="col">Produto</th><th scope="col" class="num">Quantidade total</th><th scope="col" class="num">Valor de referência</th><th scope="col">Situação</th><th scope="col">Criada em</th></tr></thead>
        <tbody>${r.items.map((n) => `<tr><th scope="row"><a href="/mercado/negociacoes/${esc(n.negociacaoId)}" data-link>…${esc(curto(n.negociacaoId))}</a></th>
          <td>${tagDe(MODO_TAG, n.modo)}</td><td>${nomeProd(n.produtoId)}</td><td class="num">${qtdM(n.quantidadeTotal, n.produtoId)}</td><td class="num">${reais(n.valorReferencia)}</td>
          <td>${tagDe(SIT_NEG_TAG, n.situacao)}</td><td>${L.formatDateTime(n.definidaEm)}</td></tr>`).join('')}</tbody></table>`);
    });
  }
  $('#mn-modo', main).addEventListener('change', (e) => { ui.modo = e.target.value; ui.page = 1; load(); });
  $('#mn-sit', main).addEventListener('change', (e) => { ui.situacao = e.target.value; ui.page = 1; load(); });
  load();
}

export function negociacoes(main) {
  const ui = { modo: '', status: '', page: 1 };
  const SIT = { AGUARDANDO_RESERVAS: 'Aguardando reservas', ABERTO: 'Aberto', ENCERRADO: 'Encerrado', DESERTO: 'Deserto', RECUSADO: 'Recusado', EXPIRADO: 'Expirado' };
  const opcoes = (o) => Object.entries(o).map(([k, t]) => `<option value="${k}">${t}</option>`).join('');
  main.innerHTML = `
    ${head('Negociações', 'Leilões abertos a todos os compradores e fornecedores, e as vendas diretas da sua empresa.')}
    <section class="card" aria-labelledby="ng-t"><h2 id="ng-t">Lista</h2>
      <form class="filters" id="ng-filtros" role="search" aria-label="Filtros das negociações">
        <div class="field"><label for="ng-modo">Modo</label><select id="ng-modo"><option value="">Todos os modos</option>${opcoes(MODO_NEG)}</select></div>
        <div class="field"><label for="ng-sit">Situação</label><select id="ng-sit"><option value="">Todas as situações</option>${opcoes(SIT)}</select></div>
      </form>
      <p id="ng-count" class="muted" aria-live="polite"></p><div id="ng-table"></div><nav id="ng-pag" aria-label="Paginação das negociações"></nav></section>`;

  function load() {
    const q = new URLSearchParams({ page: ui.page, size: 10 });
    if (ui.modo) q.set('modo', ui.modo);
    if (ui.status) q.set('status', ui.status);
    apiBlock($('#ng-table', main), 'negociações', async () => {
      const [res] = await Promise.all([
        negociacaoApi('GET', `?${q}`),
        !state.catalogoCarregado ? carregarCatalogoProdutos() : Promise.resolve(),
      ]);
      return res;
    }, (el, r) => {
      contagem($('#ng-count', main), r, 'negociações');
      paginador($('#ng-pag', main), r, (n) => { ui.page = n; load(); });
      if (!r.total) {
        el.innerHTML = `<div class="state state-empty"><p>${ui.modo || ui.status ? 'Nenhuma negociação corresponde ao filtro.' : 'Nenhuma negociação visível para a sua empresa.'}</p></div>`;
        return;
      }
      el.innerHTML = tableWrap('Tabela de negociações', `<table><caption class="sr-only">Negociações (página ${r.page})</caption>
        <thead><tr><th scope="col">Negociação</th><th scope="col">Modo</th><th scope="col">Situação</th><th scope="col">Produto</th><th scope="col">Prazo</th><th scope="col">Criada em</th></tr></thead>
        <tbody>${r.items.map((n) => `<tr><th scope="row"><a href="/negociacoes/${esc(n.negociacaoId)}" data-link>${MODO_NEG[n.modo]} …${esc(curto(n.negociacaoId))}</a></th>
          <td>${esc(MODO_NEG[n.modo])}</td><td>${statusNegTag(n.modo, n.status)}</td><td>${nomeProd(n.produtoId)}</td>
          <td>${n.dataFim || n.expiraEm ? L.formatDateTime(n.dataFim ?? n.expiraEm) : '—'}</td><td>${L.formatDateTime(n.criadoEm)}</td></tr>`).join('')}</tbody></table>`);
    });
  }
  $('#ng-modo', main).addEventListener('change', (e) => { ui.modo = e.target.value; ui.page = 1; load(); });
  $('#ng-sit', main).addEventListener('change', (e) => { ui.status = e.target.value; ui.page = 1; load(); });
  load();
}

const RES_TOM = { CONFIRMADA: 'ok', PENDENTE: 'warn', RECUSADA: 'bad' };
const centavos = (v) => Math.round(v * 100);
const quemLance = (id) => (state.perfil === 'comprador' && tenant() && id === tenant() ? 'Você' : id === 'OCULTO' ? 'Outro comprador (oculto)' : esc(nomeEmpresaExibicao(id)));
const proximoMinimo = (n) => (n.melhorLance ? centavos(n.melhorLance.valor) + centavos(n.incrementoMinimo) : centavos(n.precoInicial));
const dicaDemanda = (v) => (v ? 'Se você vencer, a quantidade é abatida desta demanda.' : 'Sem demanda: se você vencer, o saldo das suas demandas não será abatido.');

const passo = (cls, num, titulo, sub) => `<li class="${cls}"${cls === 'is-current' ? ' aria-current="step"' : ''}><span class="step-num" aria-hidden="true">${cls === 'is-done' ? '✓' : num}</span><span>${titulo}<small>${sub}</small></span></li>`;
const linkPedidos = (n) => `<a class="btn btn-secondary btn-block" href="/pedidos?negociacaoId=${esc(n.negociacaoId)}" data-link>Pedidos desta negociação</a>`;

function etapasLeilao(n) {
  const reservando = n.status === 'AGUARDANDO_RESERVAS';
  const fim = FINAIS.includes(n.status);
  return `<ol class="stepper card" aria-label="Etapas do leilão">
    ${passo(reservando ? 'is-current' : 'is-done', 1, 'Reserva das ofertas', reservando ? 'Aguardando' : 'Concluída')}
    ${passo(fim ? 'is-done' : reservando ? '' : 'is-current', 2, 'Lances', `${n.totalLances} ${n.totalLances === 1 ? 'lance' : 'lances'}`)}
    ${n.status === 'ENCERRADO' ? passo('is-done', 3, 'Vencedor definido', quemLance(n.compradorId))
    : n.status === 'DESERTO' ? passo('is-done', 3, 'Deserto', `Sem venda em ${L.formatDateTime(n.encerradoEm)}`)
      : passo('', 3, 'Encerramento', L.formatDateTime(n.dataFim))}</ol>`;
}

function dadosLeilao(n, lances) {
  const u = unProd(n.produtoId);
  const linhas = [...lances].reverse().map((l) => {
    const melhor = n.melhorLance?.lanceId === l.lanceId;
    return `<tr${melhor ? ' class="is-selected"' : ''}><th scope="row">${l.sequencia}</th><td>${quemLance(l.compradorId)}${melhor ? ` ${statusTag(n.status === 'ENCERRADO' ? 'Vencedor' : 'Melhor lance', 'ok')}` : ''}</td>
      <td class="num">${reais(l.valor)}</td><td>${L.formatDateTime(l.criadoEm)}</td></tr>`;
  }).join('');
  const ofertas = n.ofertas.map((o) => `<tr><th scope="row">${empresa(o.fornecedorId)}</th>
    <td class="num">${qtdM(o.quantidade, n.produtoId)}<br><small class="muted">${reais(o.precoUnitario)}${u ? ` / ${u}` : ''}</small></td>
    <td class="num">${reais(o.valorItem)}<br><small class="muted">${o.situacao === 'RECUSADA' ? 'fora do lote' : `${pct(o.participacao)} do lote`}</small></td>
    <td>${statusTag(RESERVA[o.situacao] || o.situacao, RES_TOM[o.situacao])}</td></tr>`).join('');
  return `<section class="card" id="neg-lances" aria-labelledby="nd-l-t"><h2 id="nd-l-t">Lances</h2>${lances.length ? tableWrap('Lances', `<table><caption class="sr-only">Lances do leilão, do mais recente ao mais antigo</caption>
      <thead><tr><th scope="col">Lance</th><th scope="col">Comprador</th><th scope="col" class="num">Valor do lote</th><th scope="col">Quando</th></tr></thead><tbody>${linhas}</tbody></table>`)
    : '<p class="state state-empty">Nenhum lance ainda.</p>'}</section>
    <section class="card" aria-labelledby="nd-o-t"><h2 id="nd-o-t">Ofertas do lote</h2>${tableWrap('Ofertas do lote', `<table><caption class="sr-only">Ofertas do lote e situação da reserva de estoque</caption>
      <thead><tr><th scope="col">Fornecedor</th><th scope="col" class="num">Quantidade</th><th scope="col" class="num">Valor no lote</th><th scope="col">Reserva</th></tr></thead><tbody>${ofertas}</tbody></table>`)}</section>`;
}

function resumoLeilao(n) {
  const fim = FINAIS.includes(n.status);
  return `<dl class="summary">
    <div><dt>Preço inicial</dt><dd>${reais(n.precoInicial)}</dd></div>
    <div><dt>Incremento mínimo</dt><dd>${reais(n.incrementoMinimo)}</dd></div>
    <div><dt>Melhor lance</dt><dd>${n.melhorLance ? reais(n.melhorLance.valor) : '<span class="ni">Nenhum</span>'}</dd></div>
    ${fim ? '' : `<div><dt>Próximo lance mínimo</dt><dd>${L.formatBRL(proximoMinimo(n))}</dd></div>`}
    ${n.status === 'ENCERRADO' ? `<div><dt>Vencedor</dt><dd>${quemLance(n.compradorId)}</dd></div>` : ''}</dl>
    ${!fim && state.perfil === 'comprador' ? '<p class="note">Os outros compradores aparecem como ocultos. Os valores são sempre visíveis.</p>' : ''}`;
}

function acoesLeilao(n, demandasComprador = []) {
  if (n.status === 'ENCERRADO') return linkPedidos(n);
  if (!n.acoesPermitidas.includes('DAR_LANCE')) {
    const motivo = FINAIS.includes(n.status) ? '' : n.status === 'AGUARDANDO_RESERVAS' ? 'Os lances abrem quando os fornecedores confirmarem a reserva do estoque.'
      : tenant() && n.ofertas.some((o) => o.fornecedorId === tenant()) ? 'Sua empresa fornece neste leilão, por isso não pode dar lances nele.'
        : state.perfil === 'fornecedor' ? 'Só compradores dão lances.' : '';
    return motivo ? `<p class="note">${motivo}</p>` : '';
  }
  const abertas = demandasComprador.filter((d) => String(d.produtoId).toLowerCase() === String(n.produtoId).toLowerCase() && d.situacao === 'ABERTA');
  const inicial = abertas[0]?.demandaId ?? '';
  return `<form id="lance-form" novalidate>
    ${field({ name: 'demandaId', label: 'Demanda atendida', required: false, hint: dicaDemanda(inicial), value: inicial,
    options: [...abertas.map((d) => [d.demandaId, `${prodMercado(d.produtoId)?.nome || 'Produto'}, ${fmt2(d.quantidade)} ${unLabel(d.produtoId)}`]), ['', 'Sem demanda']] })}
    ${field({ name: 'valor', label: 'Seu lance (valor total pelo lote)', hint: 'Mínimo agora:', attrs: 'inputmode="decimal" autocomplete="off"' })}
    <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div>
    <button type="submit" class="btn btn-primary btn-block" data-lance>Dar lance</button></form>`;
}

const UN_NOME = { KG: 'quilo', TON: 'tonelada', UN: 'unidade', CX: 'caixa', L: 'litro' };
const unNome = (produtoId) => UN_NOME[prodMercado(produtoId)?.unidade] || 'unidade';
const escopo = () => (state.perfil === 'fornecedor' ? 'SUPPLIER' : 'BUYER');
const parte = (autor) => (autor === escopo() ? 'Você' : autor === 'BUYER' ? 'Comprador' : 'Fornecedor');
const ESTOQUE_TAG = { PENDENTE: ['Aguardando reserva', 'warn'], CONFIRMADA: ['Confirmado', 'ok'], RECUSADA: ['Recusado', 'bad'] };

// A proposta 1 é o preço anunciado da oferta (ESP-NEG-001 D34, RN-02): a tela a mostra como ponto de partida, não como proposta.
const rodadas = (n) => Math.max(0, n.totalPropostas - 1);
const porUn = (n, preco) => `${reais(preco)}${unProd(n.produtoId) ? ` / ${unProd(n.produtoId)}` : ''}`;
const rotuloAceite = (n) => (rodadas(n) ? `Aceitar ${porUn(n, n.precoAtual)}` : 'Fechar pelo preço anunciado');

function etapasDireta(n) {
  const fim = FINAIS.includes(n.status);
  const k = rodadas(n);
  return `<ol class="stepper card" aria-label="Etapas da venda direta">
    ${passo('is-done', 1, 'Negociação aberta', L.formatDateTime(n.criadoEm))}
    ${passo(fim ? 'is-done' : 'is-current', 2, 'Propostas', k ? `${k} ${k === 1 ? 'proposta' : 'propostas'}` : 'Nenhuma ainda')}
    ${passo(fim ? 'is-done' : '', 3, 'Fechamento', fim ? STATUS_NEG.VENDA_DIRETA[n.status] : 'Aguardando acordo')}</ol>`;
}

function diretaNegHtml(n, propostas) {
  const lista = propostas.filter((p) => p.sequencia > 1).sort((a, b) => a.sequencia - b.sequencia);
  const un = unNome(n.produtoId);
  const anunciado = `<div class="proposal proposal-base" role="group" aria-labelledby="pp-base"><p class="eyebrow" id="pp-base">Preço anunciado na vitrine</p>
    <dl class="proposal-data proposal-data-3">
      <div><dt>Preço por ${un}</dt><dd>${reais(n.precoOferta)}</dd></div>
      <div><dt>Total (${qtdM(n.quantidade, n.produtoId)})</dt><dd>${reais(valorDe(n.quantidade, n.precoOferta))}</dd></div>
      <div><dt>Fornecedor</dt><dd>${state.perfil === 'fornecedor' ? 'Você' : esc(nomeEmpresaExibicao(n.fornecedorId))}</dd></div></dl></div>`;
  const vazio = n.compraImediata ? 'Compra pelo preço anunciado, sem troca de propostas.'
    : n.status === 'ENCERRADO' ? 'Fechada pelo preço anunciado, sem propostas.'
      : FINAIS.includes(n.status) ? 'Nenhuma proposta foi enviada.'
        : escopo() === 'BUYER' ? 'Nenhuma proposta ainda. Você pode fechar pelo preço anunciado ou enviar uma contraproposta. O fornecedor responde em até 48 h.'
          : 'Nenhuma proposta ainda. O comprador pode fechar pelo preço anunciado ou enviar uma contraproposta.';
  if (!lista.length) return `<section class="card" id="neg-propostas" aria-labelledby="nd-p-t"><h2 id="nd-p-t">Propostas</h2>${anunciado}<div class="state state-empty"><p>${vazio}</p></div></section>`;
  const cards = lista.map((p, i) => {
    const atual = i === lista.length - 1;
    return `<li><article class="proposal${atual ? ' is-selected' : ''}" aria-labelledby="pp-${p.sequencia} pp-${p.sequencia}-n">
      <div class="proposal-head"><strong id="pp-${p.sequencia}">${parte(p.autor)}</strong><span class="muted small" id="pp-${p.sequencia}-n">Proposta ${p.sequencia - 1}</span>${atual ? statusTag('Preço atual', 'info') : ''}</div>
      <dl class="proposal-data proposal-data-3">
        <div><dt>Preço por ${unNome(n.produtoId)}</dt><dd>${reais(p.precoUnitario)}</dd></div>
        <div><dt>Total (${qtdM(n.quantidade, n.produtoId)})</dt><dd>${reais(valorDe(n.quantidade, p.precoUnitario))}</dd></div>
        <div><dt>Enviada em</dt><dd>${L.formatDateTime(p.criadoEm)}</dd></div></dl></article></li>`;
  }).join('');
  return `<section class="card" id="neg-propostas" aria-labelledby="nd-p-t"><h2 id="nd-p-t">Propostas</h2>${anunciado}<ol class="proposals">${cards}</ol></section>`;
}

function resumoDireta(n) {
  const u = unProd(n.produtoId);
  return `<dl class="summary">
    <div><dt>Preço anunciado</dt><dd>${reais(n.precoOferta)}${u ? ` / ${u}` : ''}</dd></div>
    ${rodadas(n) ? `<div><dt>Preço atual</dt><dd>${reais(n.precoAtual)}${u ? ` / ${u}` : ''}</dd></div>
    <div><dt>Total atual</dt><dd>${reais(valorDe(n.quantidade, n.precoAtual))}</dd></div>` : `<div><dt>Total</dt><dd>${reais(valorDe(n.quantidade, n.precoAtual))}</dd></div>`}
    ${FINAIS.includes(n.status) || n.compraImediata ? '' : `<div><dt>Vez de</dt><dd>${parte(n.vez)}</dd></div>`}
    <div><dt>Estoque</dt><dd>${tagDe(ESTOQUE_TAG, n.reservaSituacao)}</dd></div></dl>`;
}

function formDireta(n) {
  if (n.status === 'ENCERRADO') return linkPedidos(n);
  if (FINAIS.includes(n.status)) return '';
  const a = n.acoesPermitidas;
  const nota = n.compraImediata ? 'Compra pelo preço anunciado: fecha sozinha quando o estoque for reservado.'
    : n.vez !== escopo() ? 'Aguardando a outra parte.'
      : !a.includes('ACEITAR') && n.reservaSituacao === 'PENDENTE' ? 'Estoque ainda não confirmado: o aceite libera quando a reserva for confirmada.' : '';
  const notaHtml = nota ? `<p class="note">${nota}</p>` : '';
  if (!a.length) return notaHtml;
  return `<form id="direta-form" novalidate>
    ${a.includes('PROPOR') ? field({ name: 'preco', label: `Sua contraproposta (R$ por ${unNome(n.produtoId)})`, hint: `Até ${reais(n.precoOferta)}, o preço anunciado`, attrs: `inputmode="decimal" autocomplete="off" placeholder="Ex.: ${fmt2(Math.round(n.precoAtual * 90) / 100)}"` }) : ''}
    ${notaHtml}<div class="action-stack">
      ${a.includes('ACEITAR') ? `<button type="button" class="btn btn-primary btn-block" data-acao="aceitar">${rotuloAceite(n)}</button>` : ''}
      ${a.includes('PROPOR') ? '<button type="submit" class="btn btn-secondary btn-block" data-acao="propostas">Enviar contraproposta</button>' : ''}
      ${a.includes('RECUSAR') ? '<button type="button" class="btn btn-ghost btn-block" data-acao="recusar">Recusar negociação</button>' : ''}</div>
    <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div></form>`;
}

export function negociacaoDetalhe(main, ctx) {
  const id = ctx.params[0].toLowerCase();
  const token = state.renderToken;
  const vivo = () => isCurrent(token) && main.isConnected;
  const chave = chaveIdempotente();
  let n = null;
  let base = 0;
  let chaveAcoes = null;
  let ultima = 0;
  let pediuFim = false;
  let demandasComprador = [];
  let demandasCarregadas = false;
  main.innerHTML = '<div id="neg-det"></div>';
  const root = $('#neg-det', main);
  const pintado = new WeakMap();
  const pintar = (sel, html) => {
    const el = $(sel, root);
    if (pintado.get(el) !== html) { pintado.set(el, html); el.innerHTML = html; }
  };

  async function buscar() {
    const [det] = await Promise.all([
      negociacaoApi('GET', `/${id}`),
      !state.catalogoCarregado ? carregarCatalogoProdutos() : Promise.resolve(),
      state.perfil === 'comprador' && !demandasCarregadas
        ? carregarDemandasComprador().then((l) => { demandasCarregadas = true; demandasComprador = l; })
        : Promise.resolve(),
    ]);
    if (det.status >= 400) return det;
    const l = await negociacaoApi('GET', `/${id}/${det.body.modo === 'LEILAO_DIRETO' ? 'lances' : 'propostas'}?size=100`);
    return l.status >= 400 ? l : { status: 200, body: { n: det.body, itens: l.body.items || l.body.itens || [] } };
  }

  async function atualizar() {
    const minha = ++ultima;
    const r = await buscar();
    const ok = minha === ultima && vivo() && r.status < 400;
    if (ok) aplicar(r.body);
    return ok;
  }

  const recarregar = (f, campo) => async () => {
    if (!(await atualizar()) || !f.isConnected) return;
    $('.send-error', f).hidden = true;
    showErrors(f, {});
    f.elements[campo]?.focus();
  };

  function contar() {
    if (FINAIS.includes(n.status)) {
      pintar('#neg-prazo', `<p class="deadline-label">Encerrada em</p><p><strong>${L.formatDateTime(n.encerradoEm)}</strong></p>`);
      return;
    }
    if (n.compraImediata) {
      pintar('#neg-prazo', '<p class="deadline-label">Compra imediata</p><p><strong>Aguardando reserva do estoque</strong></p>');
      return;
    }
    const fim = Date.parse(n.dataFim ?? n.expiraEm);
    const c = L.countdown(Date.now() + base, fim);
    pintar('#neg-prazo', `<p class="deadline-label">${n.modo === 'LEILAO_DIRETO' ? 'Encerra em' : 'Responder em até'}</p><p class="deadline-value"><span role="timer" aria-live="off">${c.text}</span></p><p class="small muted">Prazo: ${L.formatDateTime(fim)}</p>`);
    if (c.expired && !pediuFim) { pediuFim = true; atualizar(); }
  }

  function aplicar({ n: novo, itens }) {
    const antes = n?.status;
    n = novo;
    base = Date.parse(n.agora) - Date.now();
    const leilao = n.modo === 'LEILAO_DIRETO';
    const k = leilao ? n.ofertas.filter((o) => o.situacao !== 'RECUSADA').length : 0;
    const outra = state.perfil === 'fornecedor' ? `Comprador: ${esc(nomeEmpresaExibicao(n.compradorId))}` : `Fornecedor: ${esc(nomeEmpresaExibicao(n.fornecedorId))}`;
    pintar('#neg-status', statusNegTag(n.modo, n.status));
    pintar('#neg-lead', leilao ? `${nomeProd(n.produtoId)} · lote de ${qtdM(n.quantidadeTotal, n.produtoId)} · ${k} ${k === 1 ? 'oferta' : 'ofertas'}` : `${nomeProd(n.produtoId)} · ${qtdM(n.quantidade, n.produtoId)} · ${outra}`);
    pintar('#neg-etapas', leilao ? etapasLeilao(n) : etapasDireta(n));
    pintar('#neg-dados', leilao ? dadosLeilao(n, itens) : diretaNegHtml(n, itens));
    pintar('#neg-resumo', leilao ? resumoLeilao(n) : resumoDireta(n));
    contar();
    if (antes && antes !== n.status) $('#neg-live', root).textContent = `Situação atualizada: ${STATUS_NEG[n.modo][n.status]}.`;
    if (`${n.status}|${n.acoesPermitidas}` !== chaveAcoes) {
      chaveAcoes = `${n.status}|${n.acoesPermitidas}`;
      $('#neg-acoes', root).innerHTML = leilao ? acoesLeilao(n, demandasComprador) : formDireta(n);
      bindLance($('#lance-form', root));
      bindDireta($('#direta-form', root));
    }
    const f = $('#lance-form', root);
    if (f) {
      const min = proximoMinimo(n);
      $('[data-field="valor"] .hint', f).textContent = `Mínimo agora: ${L.formatBRL(min)}`;
      f.elements.valor.placeholder = fmt2(min / 100);
    }
  }

  function bindLance(f) {
    if (!f) return;
    const sel = f.elements.demandaId;
    sel.addEventListener('change', () => { $('[data-field="demandaId"] .hint', f).textContent = dicaDemanda(sel.value); });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = lerValor(f.elements.valor.value);
      showErrors(f, v.ok ? {} : { valor: v.erro });
      const sendErr = $('.send-error', f);
      sendErr.hidden = true;
      if (!v.ok) return;
      const corpo = { valor: v.valor, ...(sel.value ? { demandaId: sel.value } : {}) };
      const res = await ocupado($('[data-lance]', f), 'Enviando…', () => negociacaoApi('POST', `/${id}/lances`, { body: corpo, headers: { 'Idempotency-Key': chave({ ...corpo, apos: n.totalLances }) } }));
      if (!res || !f.isConnected) return;
      if (res.status === 201) {
        f.elements.valor.value = '';
        toast(`Lance registrado: ${reais(res.body.valor)}.`, 'success');
        atualizar();
        return;
      }
      erroEnvio(sendErr, res, ['Recarregar valores', recarregar(f, 'valor')]);
    });
  }

  function bindDireta(f) {
    if (!f) return;
    const sendErr = $('.send-error', f);
    const ESPERA = { propostas: 'Enviando…', aceitar: 'Aceitando…', recusar: 'Recusando…' };
    let ultimaAcao = 'propostas';
    async function enviar(acao, btn) {
      if ($('[data-busy="1"]', f)) return;
      ultimaAcao = acao;
      sendErr.hidden = true;
      let corpo = {};
      if (acao === 'propostas') {
        const v = lerValor(f.elements.preco.value);
        const erro = !v.ok ? v.erro : centavos(v.valor) > centavos(n.precoOferta) ? `A contraproposta não pode passar de ${reais(n.precoOferta)}, o preço anunciado.` : null;
        showErrors(f, erro ? { preco: erro } : {});
        if (erro) return;
        corpo = { precoUnitario: v.valor };
      }
      const res = await ocupado(btn, ESPERA[acao], () => negociacaoApi('POST', `/${id}/${acao}`, { body: corpo, headers: { 'Idempotency-Key': chave({ acao, apos: n.totalPropostas, ...corpo }) } }));
      if (!res) return;
      if (res.status < 300) {
        const u = unLabel(n.produtoId);
        toast(acao === 'propostas' ? `Contraproposta enviada: ${reais(corpo.precoUnitario)}${u ? ` / ${u}` : ''}.` : acao === 'aceitar' ? 'Venda fechada pelo preço atual.' : 'Negociação recusada.', 'success');
        atualizar();
        return;
      }
      if (f.isConnected) erroEnvio(sendErr, res, ['Recarregar valores', recarregar(f, 'preco')]);
    }
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      enviar(e.submitter?.dataset.acao || ultimaAcao, e.submitter || $('[data-acao=propostas]', f));
    });
    const confirmar = {
      aceitar: () => confirmDiscard({ title: `${rotuloAceite(n)}?`, message: `A venda fecha por ${reais(n.precoAtual)}${unLabel(n.produtoId) ? ` / ${unLabel(n.produtoId)}` : ''}, total de ${reais(valorDe(n.quantidade, n.precoAtual))}. Depois do aceite não há mais propostas.`, discardLabel: rotuloAceite(n), keepLabel: 'Voltar', discardClass: 'btn-primary' }),
      recusar: () => confirmDiscard({ title: 'Recusar a negociação?', message: 'A negociação termina sem venda e não pode ser reaberta.', discardLabel: 'Recusar negociação', keepLabel: 'Voltar' }),
    };
    $$('[data-acao=aceitar], [data-acao=recusar]', f).forEach((b) => b.addEventListener('click', async () => {
      if (b.dataset.busy === '1') return;
      if (await confirmar[b.dataset.acao]() && f.isConnected) enviar(b.dataset.acao, b);
    }));
  }

  function montar(el, r) {
    const leilao = r.n.modo === 'LEILAO_DIRETO';
    el.innerHTML = `<div class="page-head"><div><h1 id="page-title" tabindex="-1">${leilao ? 'Leilão' : 'Venda direta'} …${esc(curto(id))} <span class="status-pill" id="neg-status"></span></h1>
        <p class="lead" id="neg-lead"></p></div><div class="head-actions"><div class="deadline card" id="neg-prazo"></div></div></div>
      <p class="sr-only" aria-live="polite" id="neg-live"></p>
      <div id="neg-etapas"></div>
      <div class="grid-main-aside"><div class="stack" id="neg-dados"></div>
        <aside class="stack"><section class="card" aria-labelledby="neg-res-t"><h2 id="neg-res-t">${leilao ? 'Resumo do lote' : 'Resumo'}</h2>
          <div id="neg-resumo"></div><div id="neg-acoes" class="action-stack"></div></section></aside></div>`;
    chaveAcoes = null;
    aplicar(r);
  }

  const tick = setInterval(() => { if (n && !FINAIS.includes(n.status)) contar(); }, 1000);
  const poll = setInterval(() => { if (n && !FINAIS.includes(n.status)) atualizar(); }, 5000);
  ctx.onCleanup(() => { clearInterval(tick); clearInterval(poll); });

  apiBlock(root, 'negociação', async () => {
    for (let i = 0; ; i += 1) {
      const r = await buscar();
      if (r.status !== 404 || i === 10 || !vivo()) return r;
      root.removeAttribute('aria-busy');
      if (!$('[data-processando]', root)) root.innerHTML = '<div class="state state-loading" role="status" data-processando><span class="spinner" aria-hidden="true"></span> Em processamento: a Negociação ainda está criando esta negociação.</div>';
      await delay(3000);
      if (!vivo()) return r;
    }
  }, montar);
}

const diretaHtml = (n) => {
  const u = unProd(n.produtoId);
  const item = n.itens?.[0] || {};
  return `<div class="grid-2">
    <section class="card" aria-labelledby="nd-of-t"><h2 id="nd-of-t">Oferta e valores</h2><dl class="summary money">
      <div><dt>Fornecedor</dt><dd>${empresa(item.fornecedorId)}</dd></div>
      <div><dt>Oferta</dt><dd>${idCurto(item.fornecimentoId, 'oferta')}</dd></div>
      <div><dt>Quantidade</dt><dd>${qtdM(n.quantidadeTotal, n.produtoId)}</dd></div>
      <div><dt>Preço unitário</dt><dd>${reais(item.precoUnitario)}${u ? ` / ${u}` : ''}</dd></div>
      <div class="total"><dt>Valor</dt><dd>${reais(n.valorReferencia)}</dd></div></dl></section>
    <section class="card" aria-labelledby="nd-ab-t"><h2 id="nd-ab-t">Abertura</h2><dl class="summary">
      <div><dt>Comprador</dt><dd>${empresa(n.compradorId)}</dd></div>
      <div><dt>Demanda</dt><dd>${idCurto(n.demandaId, 'demanda')}</dd></div>
      <div><dt>Compra imediata</dt><dd>${n.compraImediata ? 'Sim: fecha pelo preço da oferta quando a reserva de estoque for confirmada' : 'Não: segue com propostas na Negociação'}</dd></div>
      <div><dt>Aberta em</dt><dd>${L.formatDateTime(n.definidaEm)}</dd></div></dl></section></div>`;
};

const leilaoHtml = (n) => {
  const u = unProd(n.produtoId);
  return `<section class="card" aria-labelledby="nl-it-t"><h2 id="nl-it-t">Itens do lote</h2>${tableWrap('Itens do lote', `<table><caption class="sr-only">Itens do lote do leilão</caption>
      <thead><tr><th scope="col">Fornecedor</th><th scope="col" class="num">Quantidade</th><th scope="col" class="num">Preço unitário</th><th scope="col" class="num">Valor do item</th><th scope="col" class="num">Participação</th></tr></thead>
      <tbody>${n.itens.map((i) => `<tr><th scope="row">${empresa(i.fornecedorId)}</th><td class="num">${qtdM(i.quantidade, n.produtoId)}</td><td class="num">${reais(i.precoUnitario)}</td><td class="num">${reais(i.valorItem)}</td><td class="num">${pct(i.participacao)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Total</th><td class="num">${qtdM(n.quantidadeTotal, n.produtoId)}</td><td></td><td class="num">${reais(n.valorReferencia)}</td><td></td></tr></tfoot></table>`)}</section>
    <div class="grid-2">
      <section class="card" aria-labelledby="nl-reg-t"><h2 id="nl-reg-t">Regras do leilão</h2><dl class="summary">
        <div><dt>Preço inicial</dt><dd>${reais(n.precoInicial)}${u ? ` / ${u}` : ''}</dd></div>
        <div><dt>Incremento mínimo</dt><dd>${reais(n.incrementoMinimo)}</dd></div>
        <div><dt>Início</dt><dd>${L.formatDateTime(n.iniciaEm)}</dd></div>
        <div><dt>Fim</dt><dd>${L.formatDateTime(n.encerraEm)}</dd></div></dl></section>
      ${n.contextoProduto ? `<section class="card" aria-labelledby="nl-ctx-t"><h2 id="nl-ctx-t">Contexto do produto agora</h2><dl class="summary">
        <div><dt>Situação</dt><dd>${balTag(n.contextoProduto.situacao)}<span class="small">${desde(n.contextoProduto.desde)}</span></dd></div></dl></section>` : ''}
    </div>`;
};

export function mercadoNegociacao(main, ctx) {
  const id = ctx.params[0].toLowerCase();
  main.innerHTML = '<div id="mn-det"></div>';
  apiBlock($('#mn-det', main), 'negociação', async () => {
    const [res] = await Promise.all([
      mercadoApi('GET', `/negociacoes/${id}`),
      !state.catalogoCarregado ? carregarCatalogoProdutos() : Promise.resolve(),
    ]);
    return res;
  }, (el, n) => {
    const leilao = n.modo === 'LEILAO_DIRETO';
    el.innerHTML = `<div class="page-head"><div><h1 id="page-title" tabindex="-1">${leilao ? 'Leilão' : 'Negociação direta'} ${esc(curto(n.negociacaoId))} <span class="status-pill">${tagDe(SIT_NEG_TAG, n.situacao)}</span></h1>
        <p class="lead">${nomeProd(n.produtoId)} · ${qtdM(n.quantidadeTotal, n.produtoId)} · valor de referência ${reais(n.valorReferencia)}</p></div>
        <div class="head-actions"><a class="btn btn-secondary" href="/mercado/negociacoes" data-link>Voltar às negociações</a><button type="button" class="btn btn-primary" id="mn-ir">Ir para a negociação</button></div></div>
      ${subnavMercado('negociacoes')}
      <div class="card state state-info"><p>Esta é a <strong>formação original</strong> da negociação no Mercado. Reservas recusadas podem mudar o lote depois: lote vigente, propostas, lances e resultado ficam na tela da Negociação.</p></div>
      ${leilao ? leilaoHtml(n) : diretaHtml(n)}`;
    $('#mn-ir', el).addEventListener('click', () => navigate('/negociacoes/' + n.negociacaoId));
  });
}

export const PAGES = {
  dashboard, produtos, fornecimentos, demandas, demanda,
  fretes, rastreamento, entregas, cotacoesFrete, comparacaoFrete, rankingFrete, frotaTransportadora,
  pedidos, pedidoDetalhe, mercadoVitrine, mercadoFornecedor, mercadoNegociacoes, mercadoNegociacao,
  negociacoes, negociacaoDetalhe,
};
