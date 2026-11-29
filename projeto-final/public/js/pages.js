// As sete telas do recorte NAV-01. Cada página recebe (main, ctx) e usa apenas dados em memória.
import {
  state, L, esc, $, $$, loadBlock, submitDemo, sendErrorHtml, toast, openDialog, confirmDiscard,
  notice, outOfScope, showErrors, formValues, field, counter, statusTag, scenarioNow, refDay, nextId, delay, latency, isCurrent,
} from './core.js';
import { STATUS, UFS, MENSAGENS, AGORA_REF, validarDestino } from './pedidos.js';

const head = (title, lead, actions = '') => `<div class="page-head"><div><h1 id="page-title" tabindex="-1">${esc(title)}</h1>
  <p class="lead">${lead}</p></div>${actions ? `<div class="head-actions">${actions}</div>` : ''}</div>`;

const unavailable = (label, why) => `<button type="button" class="btn-link is-unavailable" aria-disabled="true" data-unavailable="${esc(why)}">${esc(label)} <span class="muted">(indisponível)</span></button>`;

function bindUnavailable(root) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-unavailable]');
    if (b) notice('Ação indisponível nesta demonstração', `<p>${esc(b.dataset.unavailable)}</p>`);
  });
}

const tableWrap = (label, inner) => `<div class="table-scroll" role="region" aria-label="${esc(label)} (rolagem horizontal se necessário)" tabindex="0">${inner}</div>`;

// =====================================================================
// Dashboard (/dashboard) - Comprador, cenário DASH-A
// =====================================================================
export function dashboard(main, ctx) {
  const fx = state.fixtures['DASH-A'];
  const labels = ['Demandas ativas', 'Negociações abertas', 'Pedidos em andamento', 'Cotações de frete'];
  main.innerHTML = `
    ${head('Visão geral', `Acompanhe suas demandas, negociações, pedidos e fretes em um só lugar. Indicadores demonstrativos do período <strong>${esc(fx.periodo)}</strong>.`,
      '<a class="btn btn-primary" href="/demandas/nova" data-link><span aria-hidden="true">+</span> Nova demanda</a>')}
    <section aria-labelledby="kpi-t"><h2 id="kpi-t" class="sr-only">Indicadores de ${esc(fx.periodo)}</h2><div id="kpis"></div></section>
    <section class="card" aria-labelledby="fluxo-t">
      <div class="card-head"><h2 id="fluxo-t">Fluxo operacional</h2>${unavailable('Ver todas as operações', 'Não existe lista de operações no recorte das sete telas.')}</div>
      <p class="muted">Visão ilustrativa do fluxo de compra. Não altera nem substitui o status de um pedido específico (o pedido #4578 tem status próprio).</p>
      <ol class="flow">
        <li class="flow-step is-done"><span class="flow-num" aria-hidden="true">1</span><div><h3>Demanda</h3><p>Registro da necessidade de compra.</p>${statusTag('Concluído', 'ok')}</div></li>
        <li class="flow-step is-current"><span class="flow-num" aria-hidden="true">2</span><div><h3>Negociação</h3><p>Recebimento e comparação de propostas.</p>${statusTag('Em andamento', 'info')}</div></li>
        <li class="flow-step"><span class="flow-num" aria-hidden="true">3</span><div><h3>Pedido e entrega</h3><p>Emissão do pedido e acompanhamento da entrega.</p>${statusTag('Pendente', 'neutral')}</div></li>
      </ol>
    </section>
    <div class="grid-2">
      <section class="card" aria-labelledby="neg-t">
        <div class="card-head"><h2 id="neg-t">Negociações recentes</h2>${unavailable('Ver todas', 'Não há lista completa de negociações no recorte; apenas NG-2048 tem detalhe.')}</div>
        <div id="neg-block"></div>
      </section>
      <div class="stack">
        <section class="card" aria-labelledby="cot-t">
          <div class="card-head"><h2 id="cot-t">Cotações de frete</h2><a href="/fretes/solicitacoes" data-link class="btn-link">Abrir solicitações de frete</a></div>
          <p class="muted small">Solicitações de frete pertencem ao perfil demonstrativo Transportadora. Consultar a lista não contrata frete.</p>
          <div id="cot-block"></div>
        </section>
        <section class="card" aria-labelledby="atv-t">
          <div class="card-head"><h2 id="atv-t">Atividade recente</h2>${unavailable('Ver todas', 'Não há histórico completo de atividades no recorte.')}</div>
          <div id="atv-block"></div>
        </section>
      </div>
    </div>`;
  bindUnavailable(main);

  loadBlock($('#kpis', main), {
    label: 'indicadores', load: () => fx.kpi_atuais.map((v, i) => ({ label: labels[i], atual: v, anterior: fx.kpi_anteriores[i] })), isEmpty: () => false,
    render(el, kpis) {
      el.innerHTML = `<div class="kpi-grid">${kpis.map((k) => {
        const v = L.kpiVariation(k.atual, k.anterior);
        return `<article class="kpi"><h3>${esc(k.label)}</h3><p class="kpi-value">${k.atual}</p>
          <p class="kpi-var"><span aria-hidden="true">${v >= 0 ? '▲' : '▼'}</span> ${v >= 0 ? '+' : ''}${v}% em relação ao mês anterior (base: ${k.anterior})</p>
          <p class="kpi-period muted">Período: ${esc(fx.periodo)}</p></article>`;
      }).join('')}</div>
      <p class="muted small">Variação = (atual − anterior) ÷ anterior, arredondada ao inteiro. As tabelas abaixo são amostras e não somam os indicadores.</p>`;
    },
  });

  loadBlock($('#neg-block', main), {
    label: 'negociações recentes', load: () => (state.mocks.listasVazias ? [] : fx.negociacoes),
    renderEmpty: (el) => { el.innerHTML = '<p class="state state-empty">Nenhuma negociação recente nesta demonstração.</p>'; },
    render(el, rows) {
      el.innerHTML = tableWrap('Negociações recentes', `<table><caption class="sr-only">Amostra de ${rows.length} negociações recentes (não é o total dos indicadores)</caption>
        <thead><tr><th scope="col">Produto / Serviço</th><th scope="col">Tipo</th><th scope="col">Fornecedor</th><th scope="col" class="num">Valor (R$)</th><th scope="col">Status</th><th scope="col">Atualizado em</th><th scope="col">Ações</th></tr></thead>
        <tbody>${rows.map((n) => `<tr><th scope="row">${esc(n.produto)}</th><td>${esc(n.tipo)}</td><td>${esc(n.fornecedor)}</td><td class="num">${L.formatBRL(n.valor_centavos)}</td>
          <td>${statusTag(n.status, n.status === 'Em negociação' ? 'ok' : 'warn')}</td><td>${L.formatDate(n.atualizado_em)}</td>
          <td>${n.rota ? `<a href="${esc(n.rota)}" data-link aria-label="Abrir negociação ${esc(n.id)} (${esc(n.produto)})">Abrir</a>` : `<button type="button" class="btn-link is-unavailable" aria-disabled="true" aria-label="Abrir ${esc(n.produto)}: indisponível" data-unavailable="O detalhe da negociação ${esc(n.id)} (${esc(n.produto)}) está fora do recorte; só NG-2048 tem tela de detalhe.">Indisponível</button>`}</td></tr>`).join('')}</tbody></table>`)
        + '<p class="muted small">Amostra ilustrativa; não representa o total de negociações dos indicadores.</p>';
    },
  });

  loadBlock($('#cot-block', main), {
    label: 'cotações de frete', load: () => (state.mocks.listasVazias ? [] : fx.cotacoes),
    renderEmpty: (el) => { el.innerHTML = '<p class="state state-empty">Nenhuma cotação de frete recente nesta demonstração.</p>'; },
    render(el, rows) {
      el.innerHTML = tableWrap('Cotações de frete', `<table><caption class="sr-only">Amostra de cotações de frete</caption>
        <thead><tr><th scope="col">Origem</th><th scope="col">Destino</th><th scope="col">Carga</th><th scope="col" class="num">Menor valor</th><th scope="col">Status</th></tr></thead>
        <tbody>${rows.map((c) => `<tr><td>${esc(c.origem)}</td><td>${esc(c.destino)}</td><td>${esc(c.carga)} (${L.formatQty(c.peso_kg)} t)</td><td class="num">${L.formatBRL(c.menor_valor_centavos)}</td>
          <td>${statusTag(c.status, c.status === 'Cotações recebidas' ? 'ok' : 'warn')}</td></tr>`).join('')}</tbody></table>`)
        + '<p class="muted small">Amostra rotulada de abril/2025; valores são cotações demonstrativas, não fretes contratados.</p>';
    },
  });

  loadBlock($('#atv-block', main), {
    label: 'atividades recentes', load: () => (state.mocks.listasVazias ? [] : L.sortByDateDesc(fx.atividades)),
    renderEmpty: (el) => { el.innerHTML = '<p class="state state-empty">Nenhuma atividade recente nesta demonstração.</p>'; },
    render(el, rows) {
      const now = scenarioNow('DASH-A');
      el.innerHTML = `<ul class="activity">${rows.map((a) => `<li>${a.rota ? `<a href="${esc(a.rota)}" data-link>${esc(a.texto)}</a>` : `<span>${esc(a.texto)}</span>`}
        <time datetime="${esc(a.data)}" title="${L.formatDateTime(a.data)}">${L.relativeTime(L.parseISO(a.data), now)}</time></li>`).join('')}</ul>
        <p class="muted small">Tempo relativo calculado pelo relógio do cenário (${L.formatDateTime(now)}), não pelo relógio do computador.</p>`;
    },
  });
}

// =====================================================================
// Fornecimentos (/fornecimentos) - Fornecedor, cenário FOR-A / FOR-PAG
// Contrato: ESP-FRN-001 (API-04 cadastrar, API-07 alterar/encerrar) e catálogo da ESP-PRD-001 (API-06).
// shortcut: grava só na aba; para integrar, enviar o `corpo` validado por fetch ao gateway e usar L.fornecimentoFromApi na resposta.
// =====================================================================
const catLabel = (c) => L.CATEGORIA_LABEL[c] || c;
const un = (u) => L.UNIDADE_LABEL[u] || u;

export function fornecimentos(main, ctx) {
  const ui = { q: '', categoria: '', page: 1, loaded: false };
  let items = [];
  const produtos = () => state.data.produtos;
  main.innerHTML = `
    ${head('Fornecimentos', 'Gerencie os produtos disponíveis para negociação. Publicações ficam só na memória desta aba (demonstração).',
      '<button type="button" class="btn btn-primary" id="btn-novo-for"><span aria-hidden="true">+</span> Novo fornecimento</button>')}
    <div id="for-msg" role="status" class="inline-status"></div>
    <section aria-labelledby="for-kpi-t"><h2 id="for-kpi-t" class="sr-only">Indicadores de fornecimento</h2><div id="for-kpis"></div></section>
    <section class="card" aria-labelledby="for-list-t">
      <div class="card-head"><div><h2 id="for-list-t">Meus fornecimentos <span id="for-total" class="muted"></span></h2>
        <p class="muted small">Dados do cenário ${esc(state.forDataset)} (relógio ${L.formatDate(refDay('FOR-A'))}).</p></div></div>
      <form class="filters" id="for-filters" role="search" aria-label="Filtros da lista de fornecimentos">
        <div class="field"><label for="for-q">Buscar na lista (produto, categoria ou origem)</label><input id="for-q" name="q" type="search" autocomplete="off"></div>
        <div class="field"><label for="for-cat">Categoria</label><select id="for-cat" name="categoria"><option value="">Todas as categorias</option>${Object.entries(L.CATEGORIA_LABEL).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>
        <div class="field field-btn"><button type="button" class="btn btn-secondary" id="for-clear">Limpar filtros</button></div>
      </form>
      <p id="for-count" class="muted" aria-live="polite"></p>
      <div id="for-table"></div>
      <nav id="for-pag" aria-label="Paginação de fornecimentos"></nav>
    </section>`;

  const tableEl = $('#for-table', main);
  const filtersForm = $('#for-filters', main);

  function renderKpis(el) {
    const k = L.fornecimentoKpis(items);
    const cards = [
      ['Ofertas com estoque', k.disponiveis, 'Disponível maior que zero'],
      ['Estoque disponível', `${L.formatQty(k.estoqueMilesimos)} t`, 'Soma dos produtos em t e kg (kg convertido para t)'],
      ['Ofertas zeradas', k.zeradas, 'Disponível zero: não aparecem para compradores'],
    ];
    el.innerHTML = `<div class="kpi-grid">${cards.map(([t, v, d]) => `<article class="kpi"><h3>${t}</h3><p class="kpi-value">${v}</p><p class="kpi-var muted">${d}</p></article>`).join('')}</div>
      <p class="muted small">Indicadores calculados sobre a lista completa (${items.length} itens), antes de filtros.</p>`;
  }

  function renderTable() {
    $('#for-total', main).textContent = `(${items.length})`;
    const pagEl = $('#for-pag', main);
    const countEl = $('#for-count', main);
    if (items.length === 0) {
      countEl.textContent = '';
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-empty"><p>Nenhum fornecimento cadastrado nesta demonstração.</p>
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
      <tbody>${pg.items.map((it) => `<tr data-id="${esc(it.id)}"><th scope="row">${esc(it.produto)}${it.id.startsWith('DEMO') ? ' <span class="tag tag-demo">Novo (demo)</span>' : ''}</th><td>${esc(catLabel(it.categoria))}</td><td>${esc(L.origemTexto(it.origem))}</td>
        <td class="num">${L.formatQty(it.qtd_milesimos)} ${esc(un(it.unidade))}${it.qtd_milesimos === 0 ? ` ${statusTag('Zerada', 'neutral')}` : ''}</td><td class="num">${L.formatBRL(it.preco_centavos)}/${esc(un(it.unidade))}</td>
        <td>${L.formatDate(it.atualizado_em)}</td>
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

  // Depois de gravar: atualiza KPIs, tabela e a mensagem da tela.
  function afterSave(msg) {
    if (!state.mocks.listasVazias) items = state.data.fornecimentos;
    renderKpis($('#for-kpis', main));
    ui.loaded = true;
    renderTable();
    $('#for-msg', main).innerHTML = `<p class="inline-ok"><span aria-hidden="true">✓</span> ${esc(msg)}</p>`;
    toast(msg);
  }
  function salvar(id, corpo) {
    const i = state.data.fornecimentos.findIndex((x) => x.id === id);
    const novo = L.aplicarAlteracao(state.data.fornecimentos[i], corpo, new Date(scenarioNow('FOR-A')).toISOString());
    state.data.fornecimentos[i] = novo;
    const j = items.findIndex((x) => x.id === id);
    if (j >= 0) items[j] = novo;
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

  function load() {
    loadBlock($('#for-kpis', main), {
      label: 'indicadores de fornecimento', load: () => (state.mocks.listasVazias ? [] : state.data.fornecimentos), isEmpty: () => false,
      render(el, data) { items = data; renderKpis(el); },
    });
    loadBlock(tableEl, {
      label: 'lista de fornecimentos', load: () => (state.mocks.listasVazias ? [] : state.data.fornecimentos), isEmpty: () => false,
      render(el, data) { items = data; ui.loaded = true; renderTable(); },
    });
  }
  load();

  function openNovo(trigger) {
    const initial = { produto_id: '', quantidade: '', preco: '', cidade: '', uf: '' };
    let form;
    const dirty = () => form && Object.entries(formValues(form)).some(([k, v]) => v !== initial[k]);
    const dlg = openDialog({
      title: 'Novo fornecimento', kind: 'drawer', returnFocus: trigger, isDirty: dirty, initialFocus: '[name="produto_id"]',
      build(body, api) {
        body.innerHTML = `<p class="muted">Publique um produto disponível para negociação. <span class="tag tag-demo">Demonstração</span> O registro existe só nesta aba.</p>
          <form novalidate id="for-form">
            <div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'produto_id', label: 'Produto', hint: 'Escolha um produto do catálogo. Categoria e unidade vêm do produto.', options: [['', 'Selecione o produto…'], ...produtos().map((p) => [p.produto_id, p.nome])] })}
            <p class="small muted" id="for-prod-info" aria-live="polite">Categoria e unidade: selecione um produto.</p>
            ${field({ name: 'quantidade', label: 'Quantidade disponível', hint: 'Até 2 casas decimais; use vírgula (ex.: 2,5).', attrs: 'inputmode="decimal" autocomplete="off"' })}
            ${field({ name: 'preco', label: 'Preço unitário (R$ por unidade)', hint: 'Até 2 casas decimais (ex.: 150,00). Preço 0 é aceito, mas a oferta não aparece para compradores.', attrs: 'inputmode="decimal" autocomplete="off"' })}
            <div class="field-row">
              ${field({ name: 'cidade', label: 'Cidade de origem', attrs: 'autocomplete="off" maxlength="255" placeholder="Ex.: Sorriso"' })}
              ${field({ name: 'uf', label: 'UF', options: [['', 'Selecione…'], ...L.UFS_IBGE.map((u) => [u, u])] })}
            </div>
            <div class="send-error state state-error" role="alert" hidden></div>
            <div class="row-actions sticky-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button>
              <button type="submit" class="btn btn-primary" data-submit>Publicar fornecimento</button></div>
          </form>`;
        form = $('#for-form', body);
        const sel = form.querySelector('[name="produto_id"]');
        sel.addEventListener('change', () => {
          const p = produtos().find((x) => x.produto_id === sel.value);
          $('#for-prod-info', form).textContent = p ? `Categoria: ${catLabel(p.categoria)} · Unidade: ${un(p.unidade)}` : 'Categoria e unidade: selecione um produto.';
          form.querySelector('[data-field="preco"] label').firstChild.textContent = `Preço unitário (R$ por ${p ? un(p.unidade) : 'unidade'})`;
        });
        $('[data-cancel]', body).addEventListener('click', () => api.requestClose());
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const sendErr = $('.send-error', form);
          const r = L.validateFornecimento(formValues(form), produtos());
          showErrors(form, r.errors, $('.form-summary', form));
          if (!r.valid) return;
          sendErr.hidden = true;
          await submitDemo({
            button: $('[data-submit]', form), busyText: 'Publicando…',
            onError() { sendErr.hidden = false; sendErr.innerHTML = sendErrorHtml('A publicação do fornecimento'); },
            onSuccess() {
              const id = nextId('FOR');
              const p = produtos().find((x) => x.produto_id === r.corpo.produto_id);
              // Mesmo formato da resposta 201 da API-04.
              const resposta = { ...r.corpo, fornecimento_id: id, unidade: p.unidade, quantidade_reservada: 0, atualizado_em: new Date(scenarioNow('FOR-A')).toISOString() };
              state.data.fornecimentos.unshift(L.fornecimentoFromApi(resposta, produtos()));
              api.close();
              if (state.mocks.listasVazias) items = [state.data.fornecimentos[0], ...items.filter((i) => i.id !== id)];
              afterSave(`Fornecimento publicado em demonstração (ID ${id}). Nenhuma oferta real foi enviada.`);
            },
          });
        });
      },
    });
    return dlg;
  }
  $('#btn-novo-for', main).addEventListener('click', (e) => openNovo(e.currentTarget));

  // API-07: novo preço e/ou reposição; encerrar zera o disponível e mantém o histórico. Não existe pausar nem excluir.
  function openAlterar(trigger, id) {
    const it = state.data.fornecimentos.find((x) => x.id === id);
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
            ${field({ name: 'repor', label: `Repor quantidade (${un(it.unidade)})`, required: false, hint: 'Somada ao disponível. Até 2 casas decimais.', attrs: 'inputmode="decimal" autocomplete="off"' })}
            <div class="send-error state state-error" role="alert" hidden></div>
            <div class="row-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button>
              <button type="submit" class="btn btn-primary" data-submit>Salvar alteração</button></div>
          </form>
          <p class="small muted">Encerrar zera o disponível e mantém o histórico. A oferta deixa de aparecer para compradores.</p>
          <div class="row-actions"><button type="button" class="btn btn-danger" data-encerrar ${it.qtd_milesimos === 0 ? 'disabled' : ''}>Encerrar oferta</button></div>`;
        form = $('#alt-form', body);
        const sendErr = $('.send-error', form);
        $('[data-cancel]', body).addEventListener('click', () => api.requestClose());
        const enviar = (button, corpo, msg) => submitDemo({
          button, busyText: 'Salvando…',
          onError() { sendErr.hidden = false; sendErr.innerHTML = sendErrorHtml('A alteração do fornecimento'); },
          onSuccess() { salvar(id, corpo); api.close(); afterSave(msg); },
        });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const r = L.validateAlteracao(formValues(form), it);
          showErrors(form, r.errors, $('.form-summary', form));
          if (r.valid) enviar($('[data-submit]', form), r.corpo, `Fornecimento ${id} alterado em demonstração. Nada foi enviado.`);
        });
        $('[data-encerrar]', body).addEventListener('click', async (e) => {
          const btn = e.currentTarget;
          const ok = await confirmDiscard({ title: 'Encerrar oferta?', message: `O disponível de ${it.produto} (${L.formatQty(it.qtd_milesimos)} ${un(it.unidade)}) vai a zero. O histórico é mantido e a oferta pode ser reposta depois.`, discardLabel: 'Encerrar oferta', keepLabel: 'Voltar' });
          if (ok) enviar(btn, { encerrar: true }, `Fornecimento ${id} encerrado em demonstração. Nada foi enviado.`);
        });
      },
    });
  }
}

// =====================================================================
// Nova demanda (/demandas/nova) - Comprador, cenário DEM-A
// =====================================================================
const UNIDADES = [['', 'Selecione…'], ['t', 'Tonelada (t)'], ['kg', 'Quilograma (kg)'], ['un', 'Unidade (un)']];
const FREQ = [['', 'Selecione…'], ['semanal', 'Semanal'], ['quinzenal', 'Quinzenal'], ['mensal', 'Mensal']];
const EMPTY_DEM = { produto: '', quantidade: '', unidade: '', local: '', data: '', tipo: 'unica', frequencia: '', fim: '' };

export function demanda(main, ctx) {
  const today = refDay('DEM-A');
  const draft = state.drafts.demanda;
  let d = { ...(draft ? draft.d : EMPTY_DEM) };
  let saved = JSON.stringify(d);
  let step = 1;
  let published = null;
  const isDirty = () => !published && JSON.stringify(d) !== saved;
  ctx.setGuard({ isDirty });

  const NI = '<em class="ni">Não informado</em>';
  const fmtQty = () => { const q = L.parseDecimal(d.quantidade, 3); return q.ok ? `${L.formatQty(q.value)}${d.unidade ? ' ' + esc(d.unidade) : ''}` : (d.quantidade ? esc(d.quantidade) : NI); };
  const fmtDate = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? L.formatDate(v) : NI);
  const unidadeTxt = () => (d.unidade ? esc(UNIDADES.find((u) => u[0] === d.unidade)[1]) : NI);
  const recorrente = () => d.tipo === 'recorrente';

  function summaryHtml() {
    const rows = [
      ['Produto ou serviço', d.produto.trim() ? esc(d.produto) : NI],
      [recorrente() ? 'Quantidade por ocorrência' : 'Quantidade', fmtQty()],
      ['Unidade', unidadeTxt()],
      ['Local de entrega', d.local.trim() ? esc(d.local) : NI],
      [recorrente() ? 'Primeira entrega' : 'Data necessária', fmtDate(d.data)],
      ['Tipo de demanda', recorrente() ? 'Demanda recorrente' : 'Demanda única'],
      ['Frequência', recorrente() ? (d.frequencia ? esc(FREQ.find((f) => f[0] === d.frequencia)[1]) : NI) : 'Não aplicável'],
      ['Data final', recorrente() ? fmtDate(d.fim) : 'Não aplicável'],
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

  const draftNote = `<p class="hint" id="draft-note"><span aria-hidden="true">ℹ</span> Salvar rascunho guarda os dados só na memória desta aba: recarregar a página ou resetar o demo apaga o rascunho. Nada é salvo em servidor.</p>`;

  function stepBody() {
    if (published) {
      return `<div class="state state-success" role="status"><h2>Demanda publicada em demonstração</h2>
        <p><strong>ID ${esc(published.id)}</strong> — registro criado apenas na memória desta aba.</p>
        <p>Nenhum fornecedor foi notificado e nenhum matching real foi executado.</p>
        <h3>Dados registrados (demo)</h3><pre class="payload">${esc(JSON.stringify(published.payload, null, 2))}</pre>
        <div class="row-actions"><button type="button" class="btn btn-secondary" data-new>Registrar outra demanda</button><a class="btn btn-primary" href="/dashboard" data-link>Voltar ao dashboard</a></div></div>`;
    }
    if (step === 1) {
      return `<form novalidate id="dem-form" aria-labelledby="dem-step-t"><h2 id="dem-step-t">Informações da demanda</h2><p class="muted">Etapa 1 de 3. Descreva o que você precisa comprar.</p>
        <div class="form-summary" role="alert" hidden></div>
        ${field({ name: 'produto', label: 'Produto ou serviço', value: d.produto, attrs: 'autocomplete="off" placeholder="Ex.: Soja em grão"' })}
        <div class="field-row">
          ${field({ name: 'quantidade', label: recorrente() ? 'Quantidade por ocorrência' : 'Quantidade', value: d.quantidade, hint: 'Maior que zero; até 3 casas decimais.', attrs: 'inputmode="decimal" autocomplete="off"' })}
          ${field({ name: 'unidade', label: 'Unidade', options: UNIDADES, value: d.unidade })}
        </div>
        ${field({ name: 'local', label: 'Local de entrega', value: d.local, attrs: 'autocomplete="off" placeholder="Cidade-UF (ex.: Goiânia-GO)"' })}
        ${field({ name: 'data', label: recorrente() ? 'Data da primeira entrega' : 'Data necessária', type: 'date', value: d.data, hint: `Não pode ser anterior a ${L.formatDate(today)} (relógio do cenário).`, attrs: `min="${today}"` })}
        <fieldset class="radio-cards"><legend>Tipo de demanda <span class="req" aria-hidden="true">*</span></legend>
          <label class="radio-card"><input type="radio" name="tipo" value="unica" ${d.tipo === 'unica' ? 'checked' : ''}><span><strong>Demanda única</strong><small>Uma única entrega, em data específica.</small></span></label>
          <label class="radio-card"><input type="radio" name="tipo" value="recorrente" ${d.tipo === 'recorrente' ? 'checked' : ''}><span><strong>Demanda recorrente</strong><small>Entregas periódicas; frequência e data final na etapa 2.</small></span></label>
          <p class="field-error" data-error-for="tipo" hidden></p></fieldset>
        ${draftNote}
        <div class="row-actions"><button type="button" class="btn btn-secondary" data-draft aria-describedby="draft-note">Salvar rascunho</button><button type="submit" class="btn btn-primary">Continuar</button></div></form>`;
    }
    if (step === 2) {
      return `<form novalidate id="dem-form" aria-labelledby="dem-step-t"><h2 id="dem-step-t">Recorrência</h2><p class="muted">Etapa 2 de 3. A quantidade informada (${fmtQty()}) vale por ocorrência.</p>
        <div class="form-summary" role="alert" hidden></div>
        ${field({ name: 'frequencia', label: 'Frequência', options: FREQ, value: d.frequencia })}
        ${field({ name: 'fim', label: 'Data final', type: 'date', value: d.fim, hint: `Não pode anteceder a primeira entrega (${fmtDate(d.data)}).`, attrs: d.data ? `min="${d.data}"` : '' })}
        ${draftNote}
        <div class="row-actions"><button type="button" class="btn btn-secondary" data-back>Voltar</button><button type="button" class="btn btn-secondary" data-draft>Salvar rascunho</button><button type="submit" class="btn btn-primary">Continuar</button></div></form>`;
    }
    return `<form novalidate id="dem-form" aria-labelledby="dem-step-t"><h2 id="dem-step-t">Revisão</h2><p class="muted">Etapa 3 de 3. Confira os dados antes de publicar. <span class="tag tag-demo">Demonstração</span> A publicação não aciona fornecedores reais.</p>
      ${summaryHtml()}
      <div class="send-error state state-error" role="alert" hidden></div>
      ${draftNote}
      <div class="row-actions"><button type="button" class="btn btn-secondary" data-back>Voltar</button><button type="button" class="btn btn-secondary" data-draft>Salvar rascunho</button><button type="submit" class="btn btn-primary" data-submit>Publicar demanda</button></div></form>`;
  }

  main.innerHTML = `
    ${head('Nova demanda', 'Informe sua necessidade de compra. Os dados ficam apenas nesta aba (demonstração).', '<a class="btn btn-secondary" href="/dashboard" data-link><span aria-hidden="true">←</span> Voltar ao dashboard</a>')}
    <div id="dem-draft-msg"></div>
    <div id="dem-stepper"></div>
    <div class="grid-main-aside">
      <section class="card" id="dem-body"></section>
      <aside class="card" aria-labelledby="dem-sum-t"><h2 id="dem-sum-t">Resumo da demanda</h2><p class="muted small">Atualizado conforme você preenche.</p><div id="dem-summary"></div>
        <p class="note"><span aria-hidden="true">ℹ</span> Demonstração: publicar não dispara busca nem matching real de fornecedores.</p></aside>
    </div>`;

  if (draft) {
    $('#dem-draft-msg', main).innerHTML = `<div class="state state-info" role="status"><p>Rascunho desta sessão restaurado (salvo na memória da aba).</p>
      <button type="button" class="btn btn-secondary" data-discard-draft>Descartar rascunho</button></div>`;
    $('[data-discard-draft]', main).addEventListener('click', () => {
      state.drafts.demanda = null; d = { ...EMPTY_DEM }; saved = JSON.stringify(d); step = 1;
      $('#dem-draft-msg', main).innerHTML = '<p class="inline-ok" role="status">Rascunho descartado.</p>';
      render();
    });
  }

  const refreshSummary = () => { $('#dem-summary', main).innerHTML = summaryHtml(); };

  function render(focusHeading = false) {
    $('#dem-stepper', main).innerHTML = stepper();
    const body = $('#dem-body', main);
    body.innerHTML = stepBody();
    refreshSummary();
    const form = $('#dem-form', body);
    if (focusHeading) { const h = $('h2', body); h.setAttribute('tabindex', '-1'); h.focus(); }
    $('[data-new]', body)?.addEventListener('click', () => { published = null; d = { ...EMPTY_DEM }; saved = JSON.stringify(d); step = 1; render(true); });
    if (!form) return;
    form.addEventListener('input', (e) => {
      const t = e.target;
      if (!t.name) return;
      d[t.name] = t.value;
      if (t.name === 'tipo') {
        // Rótulos que dependem do tipo
        const q = form.querySelector('[data-field="quantidade"] label');
        if (q) q.firstChild.textContent = recorrente() ? 'Quantidade por ocorrência' : 'Quantidade';
        const dt = form.querySelector('[data-field="data"] label');
        if (dt) dt.firstChild.textContent = recorrente() ? 'Data da primeira entrega' : 'Data necessária';
        $('#dem-stepper', main).innerHTML = stepper();
      }
      refreshSummary();
    });
    form.addEventListener('change', (e) => { if (e.target.name) { d[e.target.name] = e.target.value; refreshSummary(); } });
    $('[data-back]', form)?.addEventListener('click', () => { step = step === 3 && recorrente() ? 2 : 1; render(true); });
    $('[data-draft]', form)?.addEventListener('click', () => {
      state.drafts.demanda = { d: { ...d } };
      saved = JSON.stringify(d);
      const msg = 'Rascunho salvo apenas na memória desta aba (recarregar ou resetar o demo apaga).';
      $('#dem-draft-msg', main).innerHTML = `<p class="inline-ok" role="status"><span aria-hidden="true">✓</span> ${esc(msg)}</p>`;
      toast(msg);
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (step === 1) {
        const r = L.validateDemandaInfo(d, today);
        showErrors(form, r.errors, $('.form-summary', form));
        if (!r.valid) return;
        step = recorrente() ? 2 : 3;
        return render(true);
      }
      if (step === 2) {
        const r = L.validateRecorrencia(d);
        showErrors(form, r.errors, $('.form-summary', form));
        if (!r.valid) return;
        step = 3;
        return render(true);
      }
      // Revisão: revalida tudo antes de publicar (etapas não pulam validações)
      const r1 = L.validateDemandaInfo(d, today);
      const r2 = recorrente() ? L.validateRecorrencia(d) : { valid: true };
      if (!r1.valid || !r2.valid) { step = r1.valid ? 2 : 1; render(true); return; }
      const sendErr = $('.send-error', form);
      sendErr.hidden = true;
      await submitDemo({
        button: $('[data-submit]', form), busyText: 'Publicando…',
        onError() { sendErr.hidden = false; sendErr.innerHTML = sendErrorHtml('A publicação da demanda'); $('[data-retry-submit]', sendErr).focus(); },
        onSuccess() {
          const payload = L.demandaPayload(d);
          const id = nextId('DEM');
          state.data.demandas.push({ id, ...payload });
          state.drafts.demanda = null;
          published = { id, payload };
          $('#dem-draft-msg', main).innerHTML = '';
          render(true);
          toast(`Demanda ${id} publicada em demonstração. Nenhum fornecedor real foi acionado.`);
        },
      });
    });
  }
  // Bloco assíncrono (mock): carrega o formulário/rascunho com loading, erro e retry como as demais telas.
  loadBlock($('#dem-body', main), { label: 'formulário da demanda', load: () => true, isEmpty: () => false, render: () => render() });
}

// =====================================================================
// Negociação (/negociacoes/NG-2048) - Comprador, cenário NEG-A
// =====================================================================
export function negociacao(main, ctx) {
  const neg = state.data.negociacao;
  const negExp = L.parseISO(neg.expiresAt);
  let selectedId = neg.selecionado;
  let sortDir = 'asc';
  let lastClosed = null;
  const now = () => scenarioNow('NEG-A');
  const propExp = (p) => (state.mocks.propostaExpirada && p.id === 'PROP-3' ? L.parseISO(neg.publicada_em) : L.parseISO(p.expiresAt));
  const closed = () => now() >= negExp;
  const expired = (p) => now() >= propExp(p);
  const total = (p) => L.lineTotalCents(neg.quantidade_t * 1000, p.preco_t_centavos);
  const byId = (id) => neg.propostas.find((p) => p.id === id);

  main.innerHTML = `
    ${head(`Negociação #${neg.id}`, 'Compare propostas e escolha a condição para sua empresa. Propostas e reputações são dados fictícios de demonstração.',
      '<div class="deadline card" id="deadline"></div>')}
    <div id="neg-steps"></div>
    <div class="grid-main-aside">
      <section class="card" aria-labelledby="prop-t">
        <div class="card-head"><h2 id="prop-t">Propostas recebidas (${neg.propostas.length})</h2>
          <div class="field inline"><label for="neg-sort">Ordenar por</label><select id="neg-sort"><option value="asc">Valor total (menor primeiro)</option><option value="desc">Valor total (maior primeiro)</option></select></div></div>
        <p class="muted small" id="sort-note">A ordenação considera apenas o valor total da proposta (empate: ID crescente). Frete FOB “a combinar” não está incluído; o sistema não calcula custo posto no destino.</p>
        <div id="prop-block"></div>
      </section>
      <aside class="stack">
        <section class="card" aria-labelledby="res-t"><div class="card-head"><h2 id="res-t">Resumo da demanda</h2><span id="neg-status"></span></div>
          <dl class="summary">
            <div><dt>Produto</dt><dd>${esc(neg.produto)}</dd></div>
            <div><dt>Quantidade</dt><dd>${L.formatQty(neg.quantidade_t * 1000)} t</dd></div>
            <div><dt>Destino</dt><dd>${esc(neg.destino)}</dd></div>
            <div><dt>Data de entrega desejada</dt><dd>${L.formatDate(neg.entrega)}</dd></div>
            <div><dt>Modo de negociação</dt><dd>${esc(neg.modalidade)} <small class="muted">(modalidade ilustrativa; sem regra de leilão real)</small></dd></div>
            <div><dt>Descrição</dt><dd>${esc(neg.descricao)}</dd></div>
          </dl>
          <p class="note">Cenário NEG-A independente: esta negociação não está ligada ao pedido #4578, que pertence a outro cenário.</p>
          <div class="action-stack">
            <button type="button" class="btn btn-secondary" id="btn-contra">Enviar contraproposta</button>
            <button type="button" class="btn btn-primary" id="btn-sel">Selecionar fornecedor</button>
            <p id="action-reason" class="reason" aria-live="polite"></p>
          </div>
        </section>
        <section class="card" aria-labelledby="ctp-t"><h2 id="ctp-t">Contrapropostas enviadas (demo)</h2><div id="ctp-list"></div></section>
      </aside>
    </div>`;

  function renderDeadline() {
    const c = L.countdown(now(), negExp);
    $('#deadline', main).innerHTML = c.expired
      ? `<p class="deadline-label">${statusTag('Negociação encerrada', 'bad')}</p><p>Prazo atingido em <strong>${L.formatDateTime(negExp)}</strong>.</p>`
      : `<p class="deadline-label">Encerra em</p><p class="deadline-value"><span role="timer" aria-live="off">${c.text}</span></p><p class="small muted">Prazo: ${L.formatDateTime(negExp)} · relógio do cenário: ${L.formatDateTime(now())}</p>`;
  }

  function renderSteps() {
    const sel = neg.selecionado && byId(neg.selecionado);
    $('#neg-steps', main).innerHTML = `<ol class="stepper card" aria-label="Etapas da negociação">
      <li class="is-done"><span class="step-num" aria-hidden="true">✓</span><span>Demanda publicada<small>${L.formatDateTime(neg.publicada_em)}</small></span></li>
      <li class="${sel ? 'is-done' : 'is-current'}" ${sel ? '' : 'aria-current="step"'}><span class="step-num" aria-hidden="true">2</span><span>Propostas recebidas<small>${closed() && !sel ? 'Prazo encerrado' : 'Compare e negocie'}</small></span></li>
      <li class="${sel ? 'is-done' : ''}" ${sel ? 'aria-current="step"' : ''}><span class="step-num" aria-hidden="true">3</span><span>Fornecedor selecionado<small>${sel ? `${esc(sel.fornecedor)} (demo)` : 'Aguardando sua escolha'}</small></span></li></ol>`;
    $('#neg-status', main).innerHTML = sel ? statusTag('Fornecedor selecionado', 'ok') : closed() ? statusTag('Encerrada', 'bad') : statusTag('Em negociação', 'info');
  }

  function blockReason(kind) {
    if (closed()) return `Negociação encerrada em ${L.formatDateTime(negExp)}: o prazo terminou, por isso seleção e contraproposta estão indisponíveis.`;
    if (neg.selecionado) return `Fornecedor já selecionado (${esc(byId(neg.selecionado).fornecedor)}, demonstração). Nenhum pedido foi gerado automaticamente.`;
    if (!selectedId) return 'Selecione uma proposta válida na lista para habilitar as ações.';
    const p = byId(selectedId);
    if (expired(p)) return `A proposta de ${esc(p.fornecedor)} venceu em ${L.formatDateTime(propExp(p))}; escolha uma proposta válida.`;
    return '';
  }

  function renderActions() {
    const reason = blockReason();
    $('#btn-contra', main).disabled = !!reason;
    $('#btn-sel', main).disabled = !!reason;
    $('#action-reason', main).textContent = reason;
  }

  function renderProps(el = $('#prop-block', main)) {
    const active = document.activeElement;
    const focusId = active && active.name === 'proposta' ? active.value : null;
    const list = L.sortPropostas(neg.propostas.map((p) => ({ ...p, total_centavos: total(p) })), sortDir);
    el.innerHTML = `<ul class="proposals">${list.map((p) => {
      const exp = expired(p) || closed();
      const isSel = neg.selecionado === p.id;
      return `<li><article class="proposal ${selectedId === p.id ? 'is-selected' : ''}" aria-labelledby="pt-${p.id}">
        <div class="proposal-head">
          <label class="proposal-pick"><input type="radio" name="proposta" value="${p.id}" ${selectedId === p.id ? 'checked' : ''} ${exp || neg.selecionado ? 'disabled' : ''}>
            <span class="sr-only">Selecionar proposta de </span><span id="pt-${p.id}" class="proposal-name">${esc(p.fornecedor)}</span></label>
          <span class="muted small">${esc(p.id)}</span>
          ${isSel ? statusTag('Fornecedor selecionado (demo)', 'ok') : exp ? statusTag(closed() ? 'Negociação encerrada' : `Proposta vencida em ${L.formatDateTime(propExp(p))}`, 'bad') : statusTag(`Proposta válida até ${L.formatDateTime(propExp(p))}`, 'ok')}
        </div>
        <p class="small">${p.verificado_demo ? '<span aria-hidden="true">✔</span> Fornecedor verificado (dado fictício) · ' : ''}Reputação demo ${String(p.reputacao_demo).replace('.', ',')} <span aria-hidden="true">★</span> (${p.avaliacoes_demo} avaliações fictícias)</p>
        <dl class="proposal-data">
          <div><dt>Valor total</dt><dd class="price">${L.formatBRL(p.total_centavos)}${p.destaque_ilustrativo ? ' <span class="tag tag-highlight">Destaque ilustrativo — não é recomendação automática</span>' : ''}<small class="muted">${L.formatQty(neg.quantidade_t * 1000)} t × ${L.formatBRL(p.preco_t_centavos)}</small></dd></div>
          <div><dt>Preço unitário</dt><dd>${L.formatBRL(p.preco_t_centavos)} / t</dd></div>
          <div><dt>Prazo de entrega</dt><dd>${p.prazo_dias} dias</dd></div>
          <div><dt>Origem</dt><dd>${esc(p.origem)}</dd></div>
          <div><dt>Frete</dt><dd>${p.frete.startsWith('CIF') ? 'CIF (frete incluso no valor)' : 'FOB (frete a combinar, não incluído)'}</dd></div>
        </dl></article></li>`;
    }).join('')}</ul>`;
    if (focusId) el.querySelector(`input[value="${focusId}"]`)?.focus();
  }

  function renderCtp() {
    const el = $('#ctp-list', main);
    el.innerHTML = neg.contrapropostas.length
      ? `<ul class="plain">${neg.contrapropostas.map((c) => `<li><strong>${esc(c.id)}</strong> para ${esc(c.fornecedor)}: ${L.formatBRL(c.valor_centavos)}, ${c.prazo_dias} dias${c.mensagem ? ` — “${esc(c.mensagem)}”` : ''} <span class="tag tag-demo">Demo</span></li>`).join('')}</ul>`
      : '<p class="muted">Nenhuma contraproposta registrada nesta sessão.</p>';
  }

  function renderAll() { renderDeadline(); renderSteps(); renderActions(); renderCtp(); }

  $('#prop-block', main).addEventListener('change', (e) => {
    if (e.target.name === 'proposta') { selectedId = e.target.value; renderProps(); renderActions(); }
  });
  $('#neg-sort', main).addEventListener('change', (e) => { sortDir = e.target.value; renderProps(); });

  loadBlock($('#prop-block', main), {
    label: 'propostas', load: () => (state.mocks.listasVazias ? [] : neg.propostas),
    renderEmpty: (el) => { el.innerHTML = '<p class="state state-empty">Nenhuma proposta recebida nesta demonstração.</p>'; },
    render: (el) => renderProps(el),
  });
  renderAll();
  lastClosed = closed();
  const expiredSet = () => neg.propostas.map((p) => expired(p)).join();
  let lastExp = expiredSet();
  const timer = setInterval(() => {
    renderDeadline();
    const c = closed();
    const e = expiredSet();
    if (c !== lastClosed || e !== lastExp) {
      lastClosed = c; lastExp = e;
      renderSteps(); renderActions();
      if ($('.proposals', main)) renderProps();
    }
  }, 1000);
  ctx.onCleanup(() => clearInterval(timer));

  function guardAction(form, summary) {
    const reason = blockReason();
    if (reason) { summary.hidden = false; summary.innerHTML = `<p><strong>Envio bloqueado:</strong> ${reason}</p>`; return false; }
    return true;
  }

  $('#btn-contra', main).addEventListener('click', (e) => {
    const p = byId(selectedId);
    if (!p || blockReason()) return renderActions();
    let form;
    const dirty = () => form && Object.values(formValues(form)).some((v) => String(v).trim() !== '');
    openDialog({
      title: 'Enviar contraproposta', returnFocus: e.currentTarget, isDirty: dirty, initialFocus: '[name="valor"]',
      build(body, api) {
        body.innerHTML = `<p><strong>Destinatário:</strong> ${esc(p.fornecedor)} (proposta ${esc(p.id)}, valor atual ${L.formatBRL(total(p))}, ${p.prazo_dias} dias).</p>
          <p class="muted small"><span class="tag tag-demo">Demonstração</span> A contraproposta fica registrada só nesta aba; nada é enviado ao fornecedor.</p>
          <form novalidate id="ctp-form"><div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'valor', label: 'Valor total proposto (R$)', hint: 'Maior que zero; até 2 casas decimais.', attrs: 'inputmode="decimal" autocomplete="off"' })}
            ${field({ name: 'prazo', label: 'Prazo de entrega (dias)', hint: 'Número inteiro maior que zero.', attrs: 'inputmode="numeric" autocomplete="off"' })}
            ${field({ name: 'mensagem', label: 'Mensagem', type: 'textarea', required: false, hint: 'Até 500 caracteres.' })}
            <p class="char-count" aria-live="polite" data-count></p>
            <div class="send-error state state-error" role="alert" hidden></div>
            <div class="row-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn btn-primary" data-submit>Enviar contraproposta</button></div></form>`;
        form = $('#ctp-form', body);
        counter(form.querySelector('[name="mensagem"]'), $('[data-count]', form));
        $('[data-cancel]', body).addEventListener('click', () => api.requestClose());
        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const summary = $('.form-summary', form);
          if (!guardAction(form, summary)) return;
          const v = formValues(form);
          const r = L.validateContraproposta(v);
          showErrors(form, r.errors, summary);
          if (!r.valid) return;
          const sendErr = $('.send-error', form);
          sendErr.hidden = true;
          await submitDemo({
            button: $('[data-submit]', form),
            onError() { sendErr.hidden = false; sendErr.innerHTML = sendErrorHtml('O envio da contraproposta'); },
            onSuccess() {
              if (!guardAction(form, summary)) return;
              const id = nextId('CTP');
              neg.contrapropostas.push({ id, propostaId: p.id, fornecedor: p.fornecedor, valor_centavos: r.valor_centavos, prazo_dias: Number(v.prazo), mensagem: v.mensagem });
              api.close();
              renderCtp();
              toast(`Contraproposta ${id} registrada em demonstração para ${p.fornecedor}. Nada foi enviado ao fornecedor.`);
            },
          });
        });
      },
    });
  });

  $('#btn-sel', main).addEventListener('click', (e) => {
    const p = byId(selectedId);
    if (!p || blockReason()) return renderActions();
    openDialog({
      title: 'Confirmar seleção de fornecedor', returnFocus: e.currentTarget, initialFocus: '[data-cancel]',
      build(body, api) {
        body.innerHTML = `<dl class="summary"><div><dt>Fornecedor</dt><dd>${esc(p.fornecedor)}</dd></div><div><dt>Valor total</dt><dd>${L.formatBRL(total(p))}</dd></div>
          <div><dt>Prazo de entrega</dt><dd>${p.prazo_dias} dias</dd></div><div><dt>Frete</dt><dd>${esc(p.frete)}</dd></div></dl>
          <p class="note"><span class="tag tag-demo">Demonstração</span> A seleção é simulada e não cria pedido automaticamente.</p>
          <div class="form-summary state state-error" role="alert" hidden></div>
          <div class="send-error state state-error" role="alert" hidden></div>
          <div class="row-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button><button type="button" class="btn btn-primary" data-confirm>Confirmar seleção</button></div>`;
        $('[data-cancel]', body).addEventListener('click', () => api.close());
        const confirmBtn = $('[data-confirm]', body);
        const run = async () => {
          const summary = $('.form-summary', body);
          if (!guardAction(body, summary)) return;
          const sendErr = $('.send-error', body);
          sendErr.hidden = true;
          await submitDemo({
            button: confirmBtn, busyText: 'Confirmando…',
            onError() { sendErr.hidden = false; sendErr.innerHTML = sendErrorHtml('A seleção do fornecedor'); $('[data-retry-submit]', sendErr).addEventListener('click', run); },
            onSuccess() {
              if (neg.selecionado || !guardAction(body, summary)) return;
              neg.selecionado = p.id;
              api.close();
              renderAll(); renderProps();
              toast(`Fornecedor ${p.fornecedor} selecionado em demonstração. Nenhum pedido foi criado.`);
            },
          });
        };
        confirmBtn.addEventListener('click', run);
      },
    });
  });
}

// =====================================================================
// Pedido (/pedidos/PD-4578) - Comprador, cenário PED-A
// =====================================================================
const PED_STEPS = [['criado', 'Criado', 'Pedido registrado.'], ['confirmado', 'Confirmado', 'Fornecedor confirmou o pedido.'], ['preparacao', 'Preparação', 'Separação dos itens.'], ['em_transporte', 'Em transporte', 'Carga em trânsito para o destino.'], ['entregue', 'Entregue', '']];

export function pedido(main) {
  const p = state.fixtures['PED-A'];
  const num = p.id.replace('PD-', '');
  main.innerHTML = `
    <div class="page-head"><div><h1 id="page-title" tabindex="-1">Pedido #${esc(num)} <span class="status-pill">${statusTag('Em andamento', 'info')}</span></h1>
      <p class="lead">Pedido histórico do cenário PED-A (abril/2025), independente da negociação NG-2048 e da entrega FR-1084.</p></div>
      <div class="head-actions"><button type="button" class="btn btn-secondary" data-demo-action="Baixar pedido">Baixar pedido</button><button type="button" class="btn btn-secondary" data-demo-action="Falar com fornecedor">Falar com fornecedor</button></div></div>
    <div id="ped-main"></div>`;
  $$('[data-demo-action]', main).forEach((b) => b.addEventListener('click', () => notice(b.dataset.demoAction, `<p><span class="tag tag-demo">Demonstração</span> “${esc(b.dataset.demoAction)}” é um recurso produtivo fora do recorte. Nenhum arquivo é baixado e nenhuma mensagem é enviada; nenhum contato externo é acionado.</p>`)));

  loadBlock($('#ped-main', main), {
    label: 'dados do pedido', load: () => p, isEmpty: () => false,
    render(el) {
      const t = L.orderTotals(p.itens, p.frete_centavos);
      const evByStatus = Object.fromEntries(p.eventos.map((e) => [e.status, e]));
      const last = p.eventos[p.eventos.length - 1];
      el.innerHTML = `
        <section class="card" aria-labelledby="tl-t"><h2 id="tl-t">Linha do tempo</h2>
          <p class="muted small">Status atual: <strong>Em andamento</strong> — corresponde ao último evento realizado do PED-A (“Em transporte”, ${L.formatDateTime(last.data)}), não ao fluxo ilustrativo do dashboard.</p>
          <ol class="timeline-h">${PED_STEPS.map(([k, label]) => {
            const ev = evByStatus[k];
            if (ev) {
              const cur = ev === last;
              return `<li class="${cur ? 'is-current' : 'is-done'}"><span class="dot" aria-hidden="true">${cur ? '●' : '✓'}</span><strong>${label}</strong><span class="small">${cur ? 'Desde ' : ''}${L.formatDateTime(ev.data)}</span><span class="small">${cur ? 'Etapa atual (realizado)' : 'Realizado'}</span></li>`;
            }
            return `<li class="is-planned"><span class="dot" aria-hidden="true">○</span><strong>${label}</strong><span class="small">Previsão: ${L.formatDate(p.previsao)}</span><span class="small">Previsto — pendente</span></li>`;
          }).join('')}</ol>
        </section>
        <div class="grid-main-aside">
          <div class="stack">
            <section class="card" aria-labelledby="it-t"><h2 id="it-t">Itens do pedido</h2>
              ${tableWrap('Itens do pedido', `<table><caption class="sr-only">Produtos do pedido #${esc(num)}</caption><thead><tr><th scope="col">Produto</th><th scope="col" class="num">Quantidade</th><th scope="col" class="num">Preço unitário</th><th scope="col" class="num">Total</th></tr></thead>
                <tbody>${p.itens.map((it, i) => `<tr><th scope="row">${esc(it.produto)}</th><td class="num">${L.formatQty(it.qtd_milesimos)} ${esc(it.unidade)}</td><td class="num">${L.formatBRL(it.preco_centavos)} / ${esc(it.unidade)}</td><td class="num">${L.formatBRL(t.linhas[i])}</td></tr>`).join('')}</tbody>
                <tfoot><tr><th scope="row" colspan="3">Subtotal dos produtos</th><td class="num">${L.formatBRL(t.subtotal)}</td></tr></tfoot></table>`)}
              <div class="service-line"><p><strong>${esc(p.servico_frete.descricao)}</strong> — rota ${esc(p.servico_frete.origem)} → ${esc(p.servico_frete.destino)}: ${L.formatBRL(p.servico_frete.valor_centavos)}</p>
                <p class="muted small">Serviço incluído no frete: aparece uma única vez no resumo financeiro, fora do subtotal de produtos.</p></div>
            </section>
            <section class="card" aria-labelledby="hist-t"><h2 id="hist-t">Histórico do pedido</h2><div id="ped-hist"></div></section>
          </div>
          <aside class="stack">
            <section class="card" aria-labelledby="forn-t"><h2 id="forn-t">Fornecedor</h2><p><strong>${esc(p.fornecedor)}</strong></p>
              <p class="muted">${esc(p.contato)} <span class="tag tag-demo">Fictício</span></p><p class="small muted">Sem telefone, e-mail ou link de contato real.</p></section>
            <section class="card" aria-labelledby="ent-t"><h2 id="ent-t">Entrega</h2><dl class="summary">
              <div><dt>Destino</dt><dd>${esc(p.destino)}</dd></div>
              <div><dt>Transportadora</dt><dd>${esc(p.transportadora)}</dd></div>
              <div><dt>Data prevista de entrega</dt><dd>${L.formatDate(p.previsao)} (previsão)</dd></div>
              <div><dt>Rastreio</dt><dd>${esc(p.codigo_rastreio_historico)} — <span class="muted">rastreio histórico indisponível nesta demonstração; não corresponde à entrega FR-1084.</span></dd></div></dl></section>
            <section class="card" aria-labelledby="fin-t"><h2 id="fin-t">Resumo financeiro</h2><dl class="summary money">
              <div><dt>Subtotal dos produtos</dt><dd>${L.formatBRL(t.subtotal)}</dd></div>
              <div><dt>Frete (serviço de transporte, contado uma vez)</dt><dd>${L.formatBRL(t.frete)}</dd></div>
              <div class="total"><dt>Total do pedido</dt><dd>${L.formatBRL(t.total)}</dd></div></dl>
              <p class="muted small">Cálculo em centavos: cada linha arredonda (half-up) e o frete é somado uma única vez.</p></section>
          </aside>
        </div>`;
      const hist = [...p.eventos].sort((a, b) => L.parseISO(b.data) - L.parseISO(a.data));
      const label = Object.fromEntries(PED_STEPS.map(([k, l, d]) => [k, [l, d]]));
      $('#ped-hist', el).innerHTML = `<p class="note">Previsão (não ocorrida): entrega em ${L.formatDate(p.previsao)} — evento futuro, não é fato.</p>
        <ol class="history">${hist.map((e) => `<li><time datetime="${esc(e.data)}">${L.formatDateTime(e.data)}</time> <strong>${label[e.status][0]}</strong> <span class="muted">${label[e.status][1]}</span> ${statusTag('Realizado', 'ok')}</li>`).join('')}</ol>
        <p class="muted small">Horários em America/Sao_Paulo (-03:00), do mais recente ao mais antigo.</p>`;
    },
  });
}

// =====================================================================
// Solicitações de frete (/fretes/solicitacoes) - Transportadora, cenário FRT-A
// =====================================================================
export function fretes(main, ctx) {
  const today = refDay('FRT-A');
  const applied = { origem: '', destino: '', carga: '', data: '' };
  let selected = null;
  const cargaTipos = [...new Set(state.data.cargas.map((c) => c.carga))];
  main.innerHTML = `
    ${head('Solicitações de frete', 'Encontre cargas disponíveis e envie cotações demonstrativas. Nenhuma contratação real é feita.')}
    <form class="filters card" id="frt-filters" role="search" aria-label="Filtros de cargas">
      <div class="field"><label for="frt-o">Origem</label><input id="frt-o" name="origem" placeholder="Ex.: Sorriso-MT" autocomplete="off"></div>
      <div class="field"><label for="frt-d">Destino</label><input id="frt-d" name="destino" placeholder="Ex.: Santos-SP" autocomplete="off"></div>
      <div class="field"><label for="frt-c">Tipo de carga</label><input id="frt-c" name="carga" list="frt-c-list" placeholder="Ex.: soja" autocomplete="off"><datalist id="frt-c-list">${cargaTipos.map((c) => `<option value="${esc(c)}">`).join('')}</datalist></div>
      <div class="field"><label for="frt-dt">Data de coleta</label><input id="frt-dt" name="data" type="date"></div>
      <div class="field field-btn"><button type="submit" class="btn btn-primary">Buscar cargas</button><button type="button" class="btn btn-secondary" id="frt-clear">Limpar filtros</button></div>
    </form>
    <div class="grid-main-aside">
      <section class="card" aria-labelledby="cargas-t">
        <div class="card-head"><h2 id="cargas-t">Cargas disponíveis</h2></div>
        <p class="muted small">Ordem: data de coleta mais recente primeiro; empate por ID crescente. Busca local, apenas nesta lista.</p>
        <p id="frt-count" aria-live="polite"></p>
        <div id="frt-table"></div>
      </section>
      <aside class="card quote-panel" aria-labelledby="quote-t"><h2 id="quote-t">Enviar cotação</h2><div id="quote-panel"></div></aside>
    </div>`;

  const filters = $('#frt-filters', main);
  const tableEl = $('#frt-table', main);
  let rows = [];
  const quotesFor = (id) => state.data.cotacoes.filter((q) => q.cargaId === id);

  function renderTable(el = tableEl) {
    const countEl = $('#frt-count', main);
    if (rows.length === 0) {
      const anyFilter = Object.values(applied).some(Boolean);
      countEl.textContent = 'Mostrando 0 cargas.';
      el.innerHTML = anyFilter
        ? '<div class="state state-empty"><p>Nenhuma carga corresponde aos filtros.</p><button type="button" class="btn btn-secondary" data-clear>Limpar filtros</button></div>'
        : '<div class="state state-empty"><p>Nenhuma carga disponível nesta demonstração.</p></div>';
      $('[data-clear]', el)?.addEventListener('click', clearFilters);
      return;
    }
    countEl.textContent = `Mostrando ${rows.length} ${rows.length === 1 ? 'carga encontrada' : 'cargas encontradas'}.`;
    el.innerHTML = tableWrap('Tabela de cargas', `<table><caption class="sr-only">Cargas disponíveis para cotação</caption>
      <thead><tr><th scope="col">ID</th><th scope="col">Origem → Destino</th><th scope="col">Carga</th><th scope="col" class="num">Peso</th><th scope="col">Coleta</th><th scope="col">Prazo de entrega</th><th scope="col">Status</th><th scope="col">Ação</th></tr></thead>
      <tbody>${rows.map((c) => { const n = quotesFor(c.id).length; return `<tr class="${selected === c.id ? 'is-selected' : ''}"><th scope="row">${esc(c.id)}</th><td>${esc(c.origem)} <span aria-hidden="true">→</span><span class="sr-only"> para </span> ${esc(c.destino)}</td><td>${esc(c.carga)}</td>
        <td class="num">${L.formatQty(c.peso_kg)} t</td><td>${L.formatDate(c.coleta)}</td><td>${L.formatDate(c.prazo)}</td><td>${statusTag(c.status, 'ok')}${n ? ` <span class="tag tag-demo">${n} cotação demo</span>` : ''}</td>
        <td><button type="button" class="btn ${selected === c.id ? 'btn-primary' : 'btn-secondary'} btn-sm" data-sel="${esc(c.id)}" aria-pressed="${selected === c.id}">${selected === c.id ? 'Selecionada' : 'Selecionar'}<span class="sr-only"> carga ${esc(c.id)}</span></button></td></tr>`; }).join('')}</tbody></table>`);
  }

  function load() {
    loadBlock(tableEl, {
      label: 'cargas', load: () => (state.mocks.listasVazias ? [] : L.filterCargas(L.sortCargas(state.data.cargas), applied)),
      renderEmpty: (el, d) => { rows = d; renderTable(el); },
      render: (el, d) => { rows = d; renderTable(el); },
    });
  }
  function clearFilters() {
    filters.reset();
    Object.assign(applied, { origem: '', destino: '', carga: '', data: '' });
    load();
    $('#frt-o', main).focus();
  }
  filters.addEventListener('submit', (e) => { e.preventDefault(); Object.assign(applied, formValues(filters)); load(); });
  $('#frt-clear', main).addEventListener('click', clearFilters);

  let qform = null;
  const dirty = () => !!qform && Object.values(formValues(qform)).some((v) => String(v).trim() !== '');
  ctx.setGuard({ isDirty: dirty, message: 'A cotação em edição não foi enviada.' });

  function renderPanel(focus = false) {
    const panel = $('#quote-panel', main);
    const c = selected && state.data.cargas.find((x) => x.id === selected);
    if (!c) {
      qform = null;
      panel.innerHTML = `<p class="state state-empty">Nenhuma carga selecionada. Selecione uma carga na lista para preencher a cotação.</p>
        <button type="button" class="btn btn-primary" disabled>Enviar cotação</button>`;
      return;
    }
    const sent = quotesFor(c.id);
    panel.innerHTML = `<h3 id="quote-cargo" tabindex="-1">Cotação para a carga ${esc(c.id)}</h3>
      <dl class="summary compact"><div><dt>Origem</dt><dd>${esc(c.origem)}</dd></div><div><dt>Destino</dt><dd>${esc(c.destino)}</dd></div><div><dt>Carga</dt><dd>${esc(c.carga)}</dd></div>
        <div><dt>Peso</dt><dd>${L.formatQty(c.peso_kg)} t (${L.formatInt(c.peso_kg)} kg)</dd></div><div><dt>Data de coleta</dt><dd>${L.formatDate(c.coleta)}</dd></div><div><dt>Prazo de entrega da carga</dt><dd>${L.formatDate(c.prazo)}</dd></div></dl>
      <form novalidate id="quote-form" data-carga="${esc(c.id)}"><div class="form-summary" role="alert" hidden></div>
        ${field({ name: 'valor', label: 'Valor do frete (R$)', hint: 'Maior que zero; até 2 casas decimais.', attrs: 'inputmode="decimal" autocomplete="off"' })}
        ${field({ name: 'entrega', label: 'Data estimada de entrega', type: 'date', hint: `Entre a coleta (${L.formatDate(c.coleta)}) e o prazo da carga (${L.formatDate(c.prazo)}), inclusive.`, attrs: `min="${c.coleta}" max="${c.prazo}"` })}
        ${field({ name: 'validade', label: 'Validade da proposta (último dia)', type: 'date', hint: `A partir de ${L.formatDate(today)} (relógio do cenário).`, attrs: `min="${today}"` })}
        ${field({ name: 'observacoes', label: 'Observações', type: 'textarea', required: false, hint: 'Até 500 caracteres; texto acima do limite é rejeitado, não cortado.' })}
        <p class="char-count" aria-live="polite" data-count></p>
        <div class="send-error state state-error" role="alert" hidden></div>
        <button type="submit" class="btn btn-primary btn-block" data-submit>Enviar cotação</button></form>
      <div class="sent"><h3>Cotações enviadas para ${esc(c.id)} (demo)</h3>${sent.length ? `<ul class="plain">${sent.map((q) => `<li><strong>${esc(q.id)}</strong>: ${L.formatBRL(q.valor_centavos)}, entrega ${L.formatDate(q.entrega)}, válida até ${L.formatDate(q.validade)}</li>`).join('')}</ul>` : '<p class="muted">Nenhuma cotação enviada para esta carga.</p>'}</div>`;
    qform = $('#quote-form', panel);
    counter(qform.querySelector('[name="observacoes"]'), $('[data-count]', qform));
    if (focus) $('#quote-cargo', panel).focus();
    qform.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const carga = state.data.cargas.find((x) => x.id === form.dataset.carga);
      const v = formValues(form);
      const r = L.validateCotacao(v, carga, today);
      showErrors(form, r.errors, $('.form-summary', form));
      if (!r.valid) return;
      const sendErr = $('.send-error', form);
      sendErr.hidden = true;
      await submitDemo({
        button: $('[data-submit]', form),
        onError() { sendErr.hidden = false; sendErr.innerHTML = sendErrorHtml('O envio da cotação'); },
        onSuccess() {
          const id = nextId('COT');
          state.data.cotacoes.push({ id, cargaId: carga.id, valor_centavos: r.valor_centavos, entrega: v.entrega, validade: v.validade, observacoes: v.observacoes });
          renderPanel();
          renderTable();
          const msg = `Cotação ${id} enviada em demonstração para a carga ${carga.id}. Nenhuma contratação real foi feita.`;
          $('#quote-panel', main).insertAdjacentHTML('afterbegin', `<p class="inline-ok" role="status"><span aria-hidden="true">✓</span> ${esc(msg)}</p>`);
          toast(msg);
        },
      });
    });
  }

  tableEl.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-sel]');
    if (!b) return;
    const id = b.dataset.sel;
    if (id === selected) return;
    if (dirty()) {
      const ok = await confirmDiscard({ title: 'Trocar de carga?', message: `A cotação em edição para ${selected} não foi enviada. Descartar os dados e trocar para ${id}?`, discardLabel: 'Descartar e trocar', keepLabel: 'Continuar editando' });
      if (!ok) return;
    }
    selected = id;
    renderTable();
    renderPanel(true);
  });

  load();
  renderPanel();
}

// =====================================================================
// Rastreamento (/fretes/entregas/FR-1084) - Comprador, cenário RAS-A
// =====================================================================
const DOC_TIPO = { 'DOC-1': 'CT-e', 'DOC-2': 'Romaneio de carga', 'DOC-3': 'Nota fiscal', 'DOC-4': 'Comprovante de coleta' };
// Produto não consta na fixture RAS-A; texto da especificação (UX-RAS-05). Ver BLOQUEIOS.md.
const RAS_PRODUTO = 'Soja';

// ---------- Mapa real do rastreamento (Leaflet) ----------
// Distância em km entre dois pontos [lat, lon] (haversine), para achar o ponto do progresso na rota.
function distanciaKm([lat1, lon1], [lat2, lon2]) {
  const rad = (g) => (g * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

// Divide a rota no ponto de `fracao` (0 a 1) da distância: trecho percorrido, trecho restante e o ponto.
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

function desenharMapaReal(Leaflet, alvo, r) {
  const mapa = Leaflet.map(alvo, { scrollWheelZoom: false });
  // Créditos em texto, sem link: a tela não pode ter links externos ativos (UX-RAS-06/B).
  mapa.attributionControl.setPrefix('Leaflet');
  Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18, attribution: '&copy; colaboradores do OpenStreetMap (ODbL)',
  }).addTo(mapa);
  const { percorrida, restante, ponto } = dividirRota(r.rota, r.rota_percentual / 100);
  Leaflet.polyline(restante, { color: '#98A2B3', weight: 4, dashArray: '8 8' }).addTo(mapa);
  Leaflet.polyline(percorrida, { color: '#0E703C', weight: 5, lineCap: 'round' }).addTo(mapa);
  const pino = (classe) => Leaflet.divIcon({ className: '', html: `<div class="map-pin ${classe}"></div>`, iconSize: [16, 16], iconAnchor: [8, 8] });
  const aoLado = { permanent: true, direction: 'right', offset: [10, 0] };
  Leaflet.marker(r.rota[0], { icon: pino(''), keyboard: false }).addTo(mapa).bindTooltip(`Origem: ${esc(r.origem)}`, aoLado);
  Leaflet.marker(r.rota[r.rota.length - 1], { icon: pino('is-dest'), keyboard: false }).addTo(mapa)
    .bindTooltip(`Destino: ${esc(r.destino)}`, { ...aoLado, direction: 'left', offset: [-10, 0] });
  Leaflet.marker(ponto, {
    icon: Leaflet.divIcon({ className: '', html: '<div class="map-truck">▶</div>', iconSize: [34, 34], iconAnchor: [17, 17] }),
    keyboard: false, zIndexOffset: 1000,
  }).addTo(mapa).bindTooltip(`Veículo ${esc(r.veiculo)} · ${r.rota_percentual}% da rota`, { permanent: true, direction: 'top', offset: [0, -18] });
  mapa.fitBounds(Leaflet.latLngBounds(r.rota), { padding: [30, 30] });
}

export function rastreamento(main) {
  const r = state.fixtures['RAS-A'];
  const now = () => scenarioNow('RAS-A');
  const events = [...r.eventos].sort((a, b) => L.parseISO(a.data) - L.parseISO(b.data));
  const lastDone = [...events].reverse().find((e) => e.concluido);
  main.innerHTML = `
    <p><a href="/dashboard" data-link><span aria-hidden="true">←</span> Voltar ao dashboard</a></p>
    ${head(`Entrega #${r.id}`, 'Acompanhe o transporte e os eventos da entrega. <strong>Dados simulados</strong>: não há rastreamento em tempo real nem GPS.',
      '<button type="button" class="btn btn-primary" id="btn-ocr">Reportar ocorrência</button>')}
    <div id="ras-ind"></div>
    <div class="grid-main-aside">
      <section class="card" aria-labelledby="map-t"><h2 id="map-t">Mapa demonstrativo</h2><div id="ras-map"></div></section>
      <section class="card" aria-labelledby="tl-t"><h2 id="tl-t">Linha do tempo</h2><div id="ras-tl"></div></section>
    </div>
    <div class="grid-3">
      <section class="card" aria-labelledby="carga-t"><h2 id="carga-t">Dados da carga</h2><dl class="summary">
        <div><dt>Produto</dt><dd>${RAS_PRODUTO}</dd></div>
        <div><dt>Quantidade</dt><dd>${L.formatQty(r.quantidade_kg)} t (${L.formatInt(r.quantidade_kg)} kg)</dd></div>
        <div><dt>Valor da carga</dt><dd>${L.formatBRL(r.valor_centavos)}</dd></div>
        <div><dt>Origem</dt><dd>${esc(r.origem)}</dd></div><div><dt>Destino</dt><dd>${esc(r.destino)}</dd></div>
        <div><dt>Coleta</dt><dd>${L.formatDateTime(r.coleta)}</dd></div><div><dt>Previsão de entrega</dt><dd>${L.formatDateTime(r.previsao)}</dd></div></dl>
        <p class="muted small">Cenário de setembro/2025, independente das cotações e do pedido de abril/2025.</p></section>
      <section class="card" aria-labelledby="mot-t"><h2 id="mot-t">Motorista e veículo <span class="tag tag-demo">Dados fictícios</span></h2><dl class="summary">
        <div><dt>Motorista</dt><dd>${esc(r.motorista)}</dd></div><div><dt>Placa do veículo</dt><dd>${esc(r.veiculo)}</dd></div><div><dt>Transportadora</dt><dd>${esc(r.transportadora)}</dd></div></dl>
        <p class="muted small">Sem CPF, CNH ou telefone: contatos não existem nesta demonstração.</p></section>
      <section class="card" aria-labelledby="doc-t"><h2 id="doc-t">Documentos (demonstrativos)</h2>
        <ul class="docs">${r.documentos.map((d) => `<li><span><strong>${esc(d.nome)}</strong><small class="muted">Tipo: ${esc(DOC_TIPO[d.id] || 'Documento')} · demonstração</small></span>
          <button type="button" class="btn btn-secondary btn-sm" data-doc="${esc(d.id)}" aria-label="Ver aviso do documento ${esc(d.nome)}">Ver aviso</button></li>`).join('')}</ul></section>
    </div>
    <section class="card" aria-labelledby="ocr-t"><h2 id="ocr-t">Ocorrências registradas nesta sessão (demo)</h2><div id="ocr-list"></div></section>`;

  loadBlock($('#ras-ind', main), {
    label: 'indicadores da entrega', load: () => r, isEmpty: () => false,
    render(el) {
      el.innerHTML = `<div class="kpi-grid kpi-grid-6">
        <article class="kpi"><h3>Status da entrega</h3><p class="kpi-value small-value">${statusTag('Em transporte', 'info')}</p><p class="muted small">Confirmação de entrega pendente</p></article>
        <article class="kpi"><h3>Progresso da rota</h3><p class="kpi-value">${r.rota_percentual}%</p><progress max="100" value="${r.rota_percentual}" aria-label="Progresso da rota: ${r.rota_percentual}%"></progress><p class="muted small">Distância percorrida informada pela fixture</p></article>
        <article class="kpi"><h3>Eventos concluídos</h3><p class="kpi-value">${r.eventos_concluidos} de ${r.eventos_total}</p><p class="muted small">Indicador separado do progresso da rota</p></article>
        <article class="kpi"><h3>Previsão de chegada</h3><p class="kpi-value small-value">${L.formatDateTime(r.previsao)}</p><p class="muted small" id="ras-rel">${L.relativeTime(L.parseISO(r.previsao), now())} (relógio do cenário)</p></article>
        <article class="kpi"><h3>Transportadora</h3><p class="kpi-value small-value">${esc(r.transportadora)}</p></article>
        <article class="kpi"><h3>Veículo</h3><p class="kpi-value small-value">${esc(r.veiculo)}</p></article></div>`;
    },
  });

  loadBlock($('#ras-map', main), {
    label: 'mapa demonstrativo', load: () => r, isEmpty: () => false,
    render(el) {
      const textual = `<ul class="plain small"><li>Origem: <strong>${esc(r.origem)}</strong></li><li>Destino: <strong>${esc(r.destino)}</strong></li>
        <li>Último evento: ${esc(lastDone.nome)} — ${L.formatDateTime(lastDone.data)}</li><li>Última atualização dos dados: ${L.formatDateTime(r.ultima_atualizacao)}</li></ul>`;
      if (state.mocks.mapaIndisponivel) {
        el.innerHTML = `<div class="state state-error" role="alert"><p><strong>Mapa indisponível</strong> (falha simulada). As informações da viagem continuam em texto:</p>${textual}</div>`;
        return;
      }
      // Mapa real: rota pelas estradas (fixture RAS-A.rota, fornecida pelo grupo 5) sobre o OpenStreetMap.
      // Sem o Leaflet (CDN fora do ar) ou sem a rota, cai no texto, como no mock "mapa indisponível".
      const Leaflet = window.L; // neste arquivo, `L` é o logic.js; o Leaflet é window.L
      if (!Leaflet || !Array.isArray(r.rota) || r.rota.length < 2) {
        el.innerHTML = `<div class="state state-error" role="alert"><p><strong>Mapa indisponível.</strong> As informações da viagem continuam em texto:</p>${textual}</div>`;
        return;
      }
      el.innerHTML = `<figure class="map"><div class="map-canvas" id="ras-leaflet" role="img"
          aria-label="Mapa demonstrativo: rota de ${esc(r.origem)} a ${esc(r.destino)} pelas estradas, veículo ${esc(r.veiculo)} em trânsito (${r.rota_percentual}% da rota). Dados simulados."></div>
        <figcaption><span class="tag tag-demo">Dados simulados</span> Rota pelas estradas, sem GPS real nem atualização automática. Linha contínua: trecho percorrido; tracejada: trecho restante.</figcaption></figure>${textual}`;
      desenharMapaReal(Leaflet, $('#ras-leaflet', el), r);
    },
  });

  loadBlock($('#ras-tl', main), {
    label: 'eventos da entrega', load: () => (state.mocks.listasVazias ? [] : events),
    renderEmpty: (el) => { el.innerHTML = '<p class="state state-empty">Nenhum evento registrado nesta demonstração.</p>'; },
    render(el, evs) {
      el.innerHTML = `<ol class="timeline">${evs.map((e) => `<li class="${e.concluido ? 'is-done' : 'is-planned'}"><span class="dot" aria-hidden="true">${e.concluido ? '✓' : '○'}</span>
          <div><strong>${esc(e.nome)}</strong> ${e.concluido ? statusTag('Ocorrido', 'ok') : statusTag('Pendente (previsto)', 'neutral')}<br><time datetime="${esc(e.data)}">${L.formatDateTime(e.data)}</time>${e.descricao ? `<p class="small">${esc(e.descricao)}</p>` : ''}</div></li>`).join('')}</ol>
        <p class="note">Última atualização: <strong>${L.formatDateTime(r.ultima_atualizacao)}</strong> (${L.relativeTime(L.parseISO(r.ultima_atualizacao), now())} no relógio do cenário). Os dados não são em tempo real.</p>`;
    },
  });

  // Na lista (recriada a cada render), não no `main`, que persiste: senão cada rerender empilha um listener e abre diálogos duplicados.
  $('.docs', main).addEventListener('click', (e) => {
    const b = e.target.closest('[data-doc]');
    if (!b) return;
    const d = r.documentos.find((x) => x.id === b.dataset.doc);
    notice(d.nome, `<p><strong>Tipo:</strong> ${esc(DOC_TIPO[d.id])}.</p><p><span class="tag tag-demo">Demonstração</span> Documento ilustrativo: nenhum arquivo é baixado, nenhum link externo é aberto e nenhum documento fiscal é emitido.</p>`);
  });

  const renderOcr = () => {
    const list = state.data.ocorrencias;
    $('#ocr-list', main).innerHTML = list.length
      ? `<ul class="plain">${list.map((o) => `<li><strong>Protocolo ${esc(o.id)}</strong> — entrega ${esc(o.entregaId)} · ${esc(o.tipo)}: ${esc(o.descricao)} <span class="tag tag-demo">Demo</span></li>`).join('')}</ul>`
      : '<p class="muted">Nenhuma ocorrência registrada nesta sessão.</p>';
  };
  renderOcr();

  $('#btn-ocr', main).addEventListener('click', (e) => {
    let form;
    const dirty = () => form && Object.values(formValues(form)).some((v) => String(v).trim() !== '');
    openDialog({
      title: 'Reportar ocorrência', returnFocus: e.currentTarget, isDirty: dirty, initialFocus: '[name="tipo"]',
      build(body, api) {
        body.innerHTML = `<p>Entrega <strong>${esc(r.id)}</strong>. <span class="tag tag-demo">Demonstração</span> O registro gera protocolo local; nenhum atendimento externo é acionado e não há anexos.</p>
          <form novalidate id="ocr-form"><div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'tipo', label: 'Tipo de ocorrência', options: [['', 'Selecione…'], ['Atraso', 'Atraso'], ['Avaria na carga', 'Avaria na carga'], ['Desvio de rota', 'Desvio de rota'], ['Outro', 'Outro']] })}
            ${field({ name: 'descricao', label: 'Descrição', type: 'textarea', hint: 'De 1 a 500 caracteres; texto acima do limite é rejeitado, não cortado.' })}
            <p class="char-count" aria-live="polite" data-count></p>
            <div class="send-error state state-error" role="alert" hidden></div>
            <div class="row-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn btn-primary" data-submit>Enviar ocorrência</button></div></form>`;
        form = $('#ocr-form', body);
        counter(form.querySelector('[name="descricao"]'), $('[data-count]', form));
        $('[data-cancel]', body).addEventListener('click', () => api.requestClose());
        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const v = formValues(form);
          const res = L.validateOcorrencia(v);
          showErrors(form, res.errors, $('.form-summary', form));
          if (!res.valid) return;
          const sendErr = $('.send-error', form);
          sendErr.hidden = true;
          await submitDemo({
            button: $('[data-submit]', form),
            onError() { sendErr.hidden = false; sendErr.innerHTML = sendErrorHtml('O registro da ocorrência'); },
            onSuccess() {
              const id = nextId('OCR');
              state.data.ocorrencias.push({ id, entregaId: r.id, tipo: v.tipo, descricao: v.descricao });
              api.close();
              renderOcr();
              toast(`Ocorrência registrada em demonstração: protocolo ${id} (entrega ${r.id}). Nenhum atendimento externo foi acionado.`);
            },
          });
        });
      },
    });
  });
}

// =====================================================================
// Pedidos (/pedidos e /pedidos/{pedidoId}) - issue #1, ESP-PED-001 v2.2 (mock em memória)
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
// Etapas do pedido (issue #2, ponto 3): cada uma vem do primeiro registro do histórico que a cumpre.
const ETAPAS = [
  ['Pedido criado', (h) => h.versao === 1],
  ['Estoque reservado', (h) => h.reservaSituacao === 'CONFIRMADA'],
  ['Venda concluída', (h) => h.status === 'VENDA_CONCLUIDA'],
  ['Destino informado', (h) => h.status === 'AGUARDANDO_FRETE'],
  ['Frete selecionado', (h) => h.status === 'FRETE_SELECIONADO'],
  ['Entregue', (h) => h.status === 'ENTREGUE'],
];
function etapasHtml(p, hist) {
  let aberta = false; // primeira etapa não cumprida: atual ou interrompida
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
const curto = (id) => (id ? id.slice(-8) : ''); // final do UUID: distingue os IDs sequenciais do mock e os aleatórios
const idCurto = (id, label) => `<span title="${esc(id)}">…${esc(curto(id))}</span><span class="sr-only"> (${esc(label)} ${esc(id)})</span>`;
const reais = (v) => L.formatBRL(Math.round(v * 100));
const qtd = (p) => `${esc(String(p.quantidade).replace('.', ','))} ${esc(UNIDADE[p.unidade] || p.unidade)}`;
const local = (l) => (l ? `${esc(l.cidade)}-${esc(l.uf)}` : '<span class="ni">Não informado</span>');
const hojePedidos = () => L.spDay(Date.parse(AGORA_REF) + (Date.now() - state.clockStartReal) + state.clockOffsetMs);

function pedidosApi(method, url, { body, headers = {} } = {}) {
  const token = state.mocks.sessaoInvalida ? 'expirado' : state.mocks.semContexto ? 'demo-sem-contexto' : `demo-${state.perfil}`;
  return delay(latency()).then(() => state.data.pedidosApi.request(method, url, {
    headers: { Authorization: `Bearer ${token}`, ...headers }, body: body === undefined ? undefined : JSON.stringify(body),
  }));
}

function problemaHtml(res, retry = true) {
  const pb = res.body || {};
  const msg = MENSAGENS[pb.codigo] || 'Não foi possível concluir a operação.';
  const extra = pb.codigo === 'CONTEXTO_NAO_SELECIONADO' ? '<p class="muted small">Nesta demonstração não há seleção de empresa real: desligue “Empresa não selecionada” no painel demo.</p>'
    : pb.codigo === 'TOKEN_INVALIDO' ? '<p class="muted small">Nesta demonstração não há login: desligue “Sessão inválida” no painel demo.</p>' : '';
  return `<p><strong>Erro:</strong> ${esc(msg)}</p>${extra}${pb.correlationId ? `<p class="muted small">Código para o suporte: <code>${esc(pb.correlationId)}</code></p>` : ''}
    ${retry ? '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button><button type="button" class="btn btn-ghost" data-open-demo>Abrir painel demo</button></div>' : ''}`;
}

// Carga assíncrona com loading, erro problem+json e "tentar novamente".
async function apiBlock(el, label, call, render, token = state.renderToken) {
  el.setAttribute('aria-busy', 'true');
  el.innerHTML = `<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando ${esc(label)}…</div>`;
  const res = await call();
  if (!isCurrent(token) || !el.isConnected) return;
  el.removeAttribute('aria-busy');
  if (res.status >= 400) {
    el.innerHTML = `<div class="state state-error" role="alert">${problemaHtml(res)}</div>`;
    $('[data-retry]', el).addEventListener('click', () => apiBlock(el, label, call, render, token));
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
    apiBlock(tableEl, 'pedidos', () => pedidosApi('GET', `/api/v1/pedidos?${q}`), render);
  }

  function render(el, { items, page, total }) {
    const pages = Math.max(1, Math.ceil(total / SIZE));
    const countEl = $('#ped-count', main);
    const pagEl = $('#ped-pag', main);
    if (total === 0) {
      countEl.textContent = '';
      pagEl.innerHTML = '';
      el.innerHTML = `<div class="state state-empty"><p>${ui.status || negociacaoId ? 'Nenhum pedido corresponde ao filtro.'
        : comprador ? 'Nenhum pedido ainda. Seus pedidos aparecem aqui depois que você vence um leilão ou fecha uma negociação direta.'
          : 'Nenhum pedido das suas ofertas nesta demonstração.'}</p></div>`;
      return;
    }
    countEl.textContent = `Mostrando ${(page - 1) * SIZE + 1}–${(page - 1) * SIZE + items.length} de ${total} pedidos.`;
    el.innerHTML = tableWrap('Tabela de pedidos', `<table><caption class="sr-only">Pedidos (página ${page} de ${pages})</caption>
      <thead><tr><th scope="col">Pedido</th><th scope="col">Status</th>${comprador ? '' : '<th scope="col">Comprador</th>'}${verFornecedor ? '<th scope="col">Fornecedor</th>' : ''}<th scope="col" class="num">Valor total</th><th scope="col">Criado em</th><th scope="col">Negociação</th></tr></thead>
      <tbody>${items.map((p) => `<tr><th scope="row"><a href="/pedidos/${esc(p.pedidoId)}" data-link>Pedido ${esc(curto(p.pedidoId))}</a></th>
        <td>${pedTag(p.status)}${comprador && p.status === 'VENDA_CONCLUIDA' ? ' <span class="small">Informe o destino</span>' : ''}</td>
        ${comprador ? '' : `<td>${p.compradorId ? idCurto(p.compradorId, 'comprador') : '<span class="muted">Sem comprador (temporário)</span>'}</td>`}
        ${verFornecedor ? `<td>${idCurto(p.fornecedorId, 'fornecedor')}</td>` : ''}
        <td class="num">${reais(p.valorTotal)}</td><td>${L.formatDateTime(p.criadoEm)}</td>
        <td><a href="/pedidos?negociacaoId=${esc(p.negociacaoId)}" data-link aria-label="Ver pedidos da negociação ${esc(p.negociacaoId)}">…${esc(curto(p.negociacaoId))}</a></td></tr>`).join('')}</tbody></table>`);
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
        // shortcut: uma página de até 100 versões; paginar o histórico se algum pedido passar disso.
        pedidosApi('GET', `/api/v1/pedidos/${pedidoId}/historico?size=100`),
      ]);
      return det.status >= 400 ? det : hist.status >= 400 ? hist : { status: 200, body: { p: det.body, hist: hist.body.items } };
    }, render);
  }

  function render(el, { p, hist }) {
    const podeDestino = state.perfil === 'comprador' && p.status === 'VENDA_CONCLUIDA';
    const f = p.frete;
    const un = esc(UNIDADE[p.unidade] || p.unidade);
    el.innerHTML = `
      <div class="page-head"><div><h1 id="page-title" tabindex="-1">Pedido ${esc(curto(p.pedidoId))} <span class="status-pill">${pedTag(p.status)}</span></h1>
        <p class="lead">${esc(p.produtoNome)} · ${qtd(p)} · ${p.tipoNegociacao === 'LEILAO' ? 'Leilão' : 'Venda direta'}</p></div>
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
            <div><dt>Produto</dt><dd>${esc(p.produtoNome)}</dd></div>
            <div><dt>Quantidade</dt><dd>${qtd(p)}</dd></div>
            <div><dt>Valor unitário</dt><dd>${reais(p.valorUnitario)} / ${un}</dd></div>
            <div><dt>Peso</dt><dd>${L.formatInt(p.pesoKg)} kg</dd></div>
            <div class="total"><dt>Valor total</dt><dd>${p.status === 'CANCELADO' ? `<s>${reais(p.valorTotal)}</s> <span class="ni">sem cobrança</span>` : reais(p.valorTotal)}</dd></div></dl>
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
            <div><dt>Reserva de estoque</dt><dd>${esc(RESERVA[p.reservaSituacao] || p.reservaSituacao)}</dd></div>
            ${p.motivoCancelamento ? `<div><dt>Motivo do cancelamento</dt><dd>${esc(MOTIVO[p.motivoCancelamento] || p.motivoCancelamento)}</dd></div>` : ''}
            <div><dt>Criado em</dt><dd>${L.formatDateTime(p.criadoEm)}</dd></div>
            <div><dt>Venda concluída em</dt><dd>${p.vendidoEm ? L.formatDateTime(p.vendidoEm) : '<span class="ni">—</span>'}</dd></div>
            <div><dt>Atualizado em</dt><dd>${L.formatDateTime(p.atualizadoEm)}</dd></div></dl></section>
          <section class="card" aria-labelledby="ent-t"><h2 id="ent-t">Entrega e frete</h2><dl class="summary">
            <div><dt>Origem</dt><dd>${local(p.origem)}</dd></div>
            <div><dt>Destino</dt><dd>${local(p.destino)}</dd></div>
            <div><dt>Data desejada</dt><dd>${p.dataEntregaDesejada ? L.formatDate(p.dataEntregaDesejada) : '<span class="ni">Não informada</span>'}</dd></div>
            <div><dt>Frete</dt><dd>${f ? `${reais(f.preco)} · ${f.prazoDias} ${f.prazoDias === 1 ? 'dia' : 'dias'}` : '<span class="ni">Ainda não selecionado</span>'}</dd></div>
            ${f ? `<div><dt>Transportadora</dt><dd>${idCurto(f.transportadoraId, 'transportadora')}</dd></div>
              <div><dt>Previsão de entrega</dt><dd>${f.dataEntregaPrevista ? L.formatDate(f.dataEntregaPrevista) : '<span class="ni">Sem previsão</span>'}</dd></div>` : ''}
            <div><dt>Entregue em</dt><dd>${p.entregueEm ? L.formatDateTime(p.entregueEm) : '<span class="ni">—</span>'}</dd></div></dl>
            ${p.ocorrenciaFrete ? `<p class="note"><strong>Frete indisponível</strong> em ${L.formatDateTime(p.ocorrenciaFrete.ocorridoEm)}: ${esc(OCORRENCIA[p.ocorrenciaFrete.motivo] || p.ocorrenciaFrete.motivo)}. A logística reabre a cotação.</p>` : ''}</section>
          <section class="card" aria-labelledby="env-t"><h2 id="env-t">Empresas e negociação</h2><dl class="summary">
            <div><dt>Comprador</dt><dd>${p.compradorId ? idCurto(p.compradorId, 'comprador') : `<span class="ni">${p.status === 'CANCELADO' ? 'Nenhum: a negociação fechou sem este pedido' : 'Sem comprador (temporário)'}</span>`}</dd></div>
            <div><dt>Fornecedor</dt><dd>${idCurto(p.fornecedorId, 'fornecedor')}</dd></div>
            <div><dt>Negociação</dt><dd><a href="/pedidos?negociacaoId=${esc(p.negociacaoId)}" data-link>…${esc(curto(p.negociacaoId))}</a></dd></div></dl>
            <p class="muted small">A API de pedidos devolve só os identificadores das empresas; os nomes dependem de outro serviço.</p></section>
        </aside>
      </div>`;
    if (podeDestino) bindDestino($('#dest-form', el));
  }

  function bindDestino(f) {
    form = f;
    let chave = null; // mesma Idempotency-Key enquanto o corpo não muda: reenviar após falha não duplica.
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
        toast(`Destino ${corpo.cidade}-${corpo.uf} enviado. O pedido agora aguarda a cotação de frete.`);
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

export const PAGES = { dashboard, fornecimentos, demanda, negociacao, pedido, fretes, rastreamento, pedidos, pedidoDetalhe };
export { outOfScope };
