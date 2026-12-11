// As sete telas do recorte NAV-01. Cada página recebe (main, ctx) e usa apenas dados em memória.
import {
  state, L, esc, $, $$, loadBlock, submitDemo, sendErrorHtml, toast, openDialog, confirmDiscard,
  notice, outOfScope, showErrors, formValues, field, counter, statusTag, scenarioNow, refDay, nextId, delay, latency, isCurrent,
} from './core.js';
import { STATUS_NEG, FINAIS, lerValor } from './negociacao.js';
import { navigate } from './app.js'; // ciclo intencional: usado só em tempo de execução, depois do boot
import { STATUS, UFS, MENSAGENS, AGORA_REF, validarDestino, COMPRADOR, FORNECEDOR } from './pedidos.js';
import * as LOG from './logistica.js';
import { MENSAGENS as MENSAGENS_MERCADO, PRODUTOS, produtoPorId, nomeEmpresa, motivoNaoApta, lerQuantidade, valorDe, MODOS, SITUACOES_NEG, SITUACOES_BALANCO, DURACAO_PADRAO_H } from './mercado.js';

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
  const real = state.demandas || state.pedidos || state.logistica || state.mercado || state.negociacoes;
  if (real) return dashboardReal(main);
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
// Produtos (/produtos) e Fornecimentos (/fornecimentos)
// Contrato: ESP-PRD-001 (/api/v1/produtos) e ESP-FRN-001 (/api/v1/fornecimentos).
// Sem FORNECIMENTOS_BASE_URL / PRODUTOS_BASE_URL, segue com os dados em memória (fixtures PRD-A / FOR-A).
// =====================================================================
const catLabel = (c) => L.CATEGORIA_LABEL[c] || c;
const un = (u) => L.UNIDADE_LABEL[u] || u;
const transpLabel = (t) => L.TIPO_TRANSPORTE_LABEL[t] || t;

async function apiJson(path, { method = 'GET', body } = {}) {
  try {
    const r = await fetch(path, {
      method, cache: 'no-store',
      headers: { Accept: 'application/json', ...(body !== undefined && { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = r.status === 204 ? null : await r.json().catch(() => null);
    const correlationId = data?.correlationId || r.headers?.get('x-correlation-id') || null;
    return { ok: r.ok, status: r.status, data, correlationId };
  } catch {
    return { ok: false, status: 0, data: null, correlationId: null };
  }
}

const extrairLista = (d) => (Array.isArray(d) ? d : Array.isArray(d?.itens) ? d.itens : Array.isArray(d?.items) ? d.items : []);
const normProduto = (p) => (p ? { ...p, produto_id: p.produto_id ?? p.id } : p);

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

function dashboardReal(main) {
  const token = state.renderToken;
  main.innerHTML = `
    ${head('Visão geral', 'Acompanhe suas demandas, pedidos e fretes em tempo real nos serviços integrados.',
      `${state.demandas ? '<a class="btn btn-secondary" href="/demandas" data-link>Ver demandas</a>' : ''}<a class="btn btn-primary" href="/demandas/nova" data-link><span aria-hidden="true">+</span> Nova demanda</a>`)}
    <section aria-labelledby="kpi-t"><h2 id="kpi-t" class="sr-only">Indicadores operacionais</h2><div id="kpis"><div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando indicadores…</div></div></section>
    <div class="grid-2">
      <section class="card" aria-labelledby="dash-dem-t">
        <div class="card-head"><h2 id="dash-dem-t">Demandas recentes</h2>${state.demandas ? '<a href="/demandas" data-link class="btn-link">Ver todas</a>' : ''}</div>
        <div id="dash-dem-block"></div>
      </section>
      <div class="stack">
        <section class="card" aria-labelledby="dash-ped-t">
          <div class="card-head"><h2 id="dash-ped-t">Pedidos recentes</h2>${state.pedidos ? '<a href="/pedidos" data-link class="btn-link">Ver todos</a>' : ''}</div>
          <div id="dash-ped-block"></div>
        </section>
        <section class="card" aria-labelledby="dash-frt-t">
          <div class="card-head"><h2 id="dash-frt-t">Solicitações de frete</h2>${state.logistica ? '<a href="/fretes/cotacoes" data-link class="btn-link">Abrir cotações</a>' : ''}</div>
          <div id="dash-frt-block"></div>
        </section>
      </div>
    </div>`;

  const nomeProd = (id) => state.data.produtos.find((p) => (p.produto_id ?? p.id) === id)?.nome || id;

  (async () => {
    const [prdRes, demRes, pedRes, negRes, frtRes] = await Promise.all([
      state.produtos ? carregarCatalogoProdutos() : Promise.resolve({ ok: true }),
      state.demandas ? apiJson('/api/demandas?page=1&size=100&sort=criadoEm,desc') : Promise.resolve(null),
      state.pedidos ? apiJson('/api/pedidos?page=1&size=100') : Promise.resolve(null),
      state.negociacoes ? apiJson('/api/negociacoes?page=1&size=50') : Promise.resolve(null),
      state.logistica ? apiJson('/api/logistica/solicitacoes?page=1&size=50') : Promise.resolve(null),
    ]);
    if (!isCurrent(token) || !main.isConnected) return;

    const demItems = demRes?.ok ? extrairLista(demRes.data) : null;
    const pedItems = pedRes?.ok ? extrairLista(pedRes.data) : null;
    const negItems = negRes?.ok ? extrairLista(negRes.data) : null;
    const frtItems = frtRes?.ok ? extrairLista(frtRes.data) : null;

    const demAtivas = demItems ? demItems.filter((d) => !['CANCELADA', 'ENCERRADA', 'CONCLUIDA'].includes(d.status)).length : null;
    const negAbertas = negItems ? negItems.filter((n) => !FINAIS.includes(n.status)).length : null;
    const pedAndamento = pedItems ? pedItems.filter((p) => !['ENTREGUE', 'CANCELADO'].includes(p.status)).length : null;
    const kpiCards = [
      ['Demandas ativas', demAtivas != null ? String(demAtivas) : '—', state.demandas ? (demRes.ok ? `Total retornado: ${demRes.data?.total ?? demItems.length}` : 'Falha ao consultar Demandas') : 'Serviço de Demandas não conectado'],
      ['Negociações abertas', negAbertas != null ? String(negAbertas) : '—', state.negociacoes ? (negRes.ok ? `Total: ${negRes.data?.total ?? negItems.length}` : 'Falha ao consultar Negociação') : 'Serviço de Negociação não conectado'],
      ['Pedidos em andamento', pedAndamento != null ? String(pedAndamento) : '—', state.pedidos ? (pedRes.ok ? `Total: ${pedRes.data?.total ?? pedItems.length}` : 'Falha ao consultar Pedidos') : 'Serviço de Pedidos não conectado'],
      ['Cotações de frete', frtItems ? String(frtItems.length) : '—', state.logistica ? (frtRes.ok ? 'Solicitações abertas/recentes' : 'Falha ao consultar Logística') : 'Serviço de Logística não conectado'],
    ];
    $('#kpis', main).innerHTML = `<div class="kpi-grid">${kpiCards.map(([t, v, d]) => `<article class="kpi"><h3>${esc(t)}</h3><p class="kpi-value">${esc(v)}</p><p class="kpi-var muted">${esc(d)}</p></article>`).join('')}</div>`;

    const demEl = $('#dash-dem-block', main);
    if (!state.demandas) {
      demEl.innerHTML = '<p class="state state-empty">Serviço de Demandas não configurado neste ambiente.</p>';
    } else if (!demRes.ok) {
      demEl.innerHTML = `<div class="state state-error" role="alert">${realErrorHtml(L.mensagemErroApi(demRes.status, demRes.data, 'o serviço de Demandas'), false, demRes.correlationId)}</div>`;
    } else if (!demItems.length) {
      demEl.innerHTML = '<p class="state state-empty">Nenhuma demanda cadastrada ainda. <a href="/demandas/nova" data-link>Criar primeira demanda</a>.</p>';
    } else {
      const top = demItems.slice(0, 5);
      demEl.innerHTML = tableWrap('Demandas recentes', `<table><thead><tr><th scope="col">Produto</th><th scope="col" class="num">Qtd</th><th scope="col">Destino</th><th scope="col">Status</th></tr></thead>
        <tbody>${top.map((x) => `<tr><th scope="row">${esc(nomeProd(x.produtoId))}</th><td class="num">${esc(x.quantidade)} ${esc(un(x.unidade))}</td><td>${x.destino ? `${esc(x.destino.cidade)}/${esc(x.destino.uf)}` : '—'}</td><td>${statusTag(x.status || 'ABERTA', x.status === 'CANCELADA' ? 'bad' : 'info')}</td></tr>`).join('')}</tbody></table>`);
    }

    const pedEl = $('#dash-ped-block', main);
    if (!state.pedidos) {
      pedEl.innerHTML = '<p class="state state-empty">Serviço de Pedidos não configurado neste ambiente.</p>';
    } else if (!pedRes.ok) {
      pedEl.innerHTML = `<div class="state state-error" role="alert">${realErrorHtml(L.mensagemErroApi(pedRes.status, pedRes.data, 'o serviço de Pedidos'), false, pedRes.correlationId)}</div>`;
    } else if (!pedItems.length) {
      pedEl.innerHTML = '<p class="state state-empty">Nenhum pedido encontrado.</p>';
    } else {
      pedEl.innerHTML = tableWrap('Pedidos recentes', `<table><thead><tr><th scope="col">Pedido</th><th scope="col" class="num">Total</th><th scope="col">Status</th></tr></thead>
        <tbody>${pedItems.slice(0, 5).map((p) => `<tr><th scope="row"><a href="/pedidos/${esc(p.pedidoId)}" data-link>Pedido ${esc(String(p.pedidoId).slice(-8))}</a></th><td class="num">${L.formatBRL(Math.round((p.valorTotal || 0) * 100))}</td><td>${pedTag(p.status || 'CRIADO')}</td></tr>`).join('')}</tbody></table>`);
    }

    const frtEl = $('#dash-frt-block', main);
    if (!state.logistica) {
      frtEl.innerHTML = '<p class="state state-empty">Serviço de Logística não configurado neste ambiente.</p>';
    } else if (!frtRes.ok) {
      frtEl.innerHTML = `<div class="state state-error" role="alert">${realErrorHtml(L.mensagemErroApi(frtRes.status, frtRes.data, 'o módulo de Logística'), false, frtRes.correlationId)}</div>`;
    } else if (!frtItems.length) {
      frtEl.innerHTML = '<p class="state state-empty">Nenhuma solicitação de frete aberta.</p>';
    } else {
      frtEl.innerHTML = tableWrap('Solicitações de frete', `<table><thead><tr><th scope="col">Solicitação</th><th scope="col">Status</th></tr></thead>
        <tbody>${frtItems.slice(0, 5).map((s) => `<tr><th scope="row"><a href="/fretes/cotacoes/${esc(s.id || s.solicitacaoId)}" data-link>…${esc(String(s.id || s.solicitacaoId).slice(-8))}</a></th><td>${statusTag(s.status || 'ABERTA', 'info')}</td></tr>`).join('')}</tbody></table>`);
    }
    void prdRes;
  })();
}

async function carregarCatalogoProdutos() {
  const res = await apiJson('/api/produtos?page=1&size=100');
  if (res.ok) {
    state.data.produtos = extrairLista(res.data).map(normProduto);
    state.data.produtos._realLoaded = true;
  }
  return res;
}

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
      body.innerHTML = `${state.produtos ? '<p class="muted">Os dados serão salvos no catálogo real de Produtos.</p>' : '<p class="muted"><span class="tag tag-demo">Demonstração</span> O produto fica apenas na memória desta aba.</p>'}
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
        if (!state.produtos) {
          await submitDemo({
            button: $('[data-submit]', form), busyText: isEdit ? 'Salvando…' : 'Cadastrando…',
            onError() { sendErr.hidden = false; sendErr.innerHTML = sendErrorHtml(isEdit ? 'A edição do produto' : 'O cadastro do produto'); },
            onSuccess() {
              const salvo = normProduto(isEdit ? { ...produto, ...r.corpo, produto_id: pid } : { ...r.corpo, produto_id: nextId('PRD') });
              if (isEdit) {
                const idx = state.data.produtos.findIndex((x) => (x.produto_id ?? x.id) === pid);
                if (idx >= 0) state.data.produtos[idx] = salvo;
              } else state.data.produtos.unshift(salvo);
              api.close();
              toast(`Produto "${salvo.nome}" ${isEdit ? 'atualizado' : 'cadastrado'} em demonstração.`);
              onSaved && onSaved(salvo);
            },
          });
          return;
        }
        await submitReal({
          button: $('[data-submit]', form), busyText: isEdit ? 'Salvando…' : 'Cadastrando…',
          async run() {
            const res = await apiJson(isEdit ? `/api/produtos/${encodeURIComponent(pid)}` : '/api/produtos', {
              method: isEdit ? 'PUT' : 'POST', body: r.corpo,
            });
            if (!res.ok) {
              const msg = L.mensagemErroApi(res.status, res.data, 'o serviço de Produtos');
              sendErr.hidden = false;
              sendErr.innerHTML = realErrorHtml(msg, res.status !== 401 && res.status !== 403 && res.status !== 409);
              return false;
            }
            const salvo = normProduto(res.data?.produto_id || res.data?.id ? res.data : { ...r.corpo, produto_id: pid });
            if (isEdit) {
              const idx = state.data.produtos.findIndex((x) => (x.produto_id ?? x.id) === (salvo.produto_id ?? pid));
              if (idx >= 0) state.data.produtos[idx] = salvo; else state.data.produtos.unshift(salvo);
            } else {
              state.data.produtos.unshift(salvo);
            }
            api.close();
            toast(`Produto "${salvo.nome}" ${isEdit ? 'atualizado' : 'cadastrado'}.`, 'success', false);
            onSaved && onSaved(salvo);
            return true;
          },
        });
      });
    },
  });
}

export function produtos(main, ctx) {
  const ui = { q: '', categoria: '', page: 1, loaded: false };
  let items = [];
  const podeOfertar = state.perfil === 'fornecedor' || state.perfil === 'admin';
  main.innerHTML = `
    ${head('Produtos', 'Consulte e cadastre os produtos do catálogo para ofertas e negociações.',
      `${podeOfertar ? '<a class="btn btn-secondary" href="/fornecimentos" data-link>Ir para Fornecimentos</a>' : ''}<button type="button" class="btn btn-primary" id="btn-novo-prod"><span aria-hidden="true">+</span> Novo produto</button>`)}
    <div id="prod-msg" role="status" class="inline-status"></div>
    <section class="card" aria-labelledby="prod-list-t">
      <div class="card-head"><div><h2 id="prod-list-t">Catálogo de produtos <span id="prod-total" class="muted"></span></h2>
        <p class="muted small">${state.produtos ? 'Produtos cadastrados no serviço de Produtos.' : 'Dados demonstrativos em memória.'}</p></div></div>
      <form class="filters" id="prod-filters" role="search" aria-label="Filtros do catálogo de produtos">
        <div class="field"><label for="prod-q">Buscar produto (nome, categoria ou transporte)</label><input id="prod-q" name="q" type="search" autocomplete="off"></div>
        <div class="field"><label for="prod-cat">Categoria</label><select id="prod-cat" name="categoria"><option value="">Todas as categorias</option>${Object.entries(L.CATEGORIA_LABEL).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>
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
    const pagEl = $('#prod-pag', main);
    const countEl = $('#prod-count', main);
    if (items.length === 0) {
      countEl.textContent = '';
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-empty"><p>Nenhum produto cadastrado.</p>
        <button type="button" class="btn btn-primary" data-novo>Novo produto</button></div>`;
      $('[data-novo]', tableEl).addEventListener('click', (e) => abrirNovo(e.currentTarget));
      return;
    }
    const filtered = items.filter((p) =>
      (!ui.q || L.matchesText(p.nome, ui.q) || L.matchesText(catLabel(p.categoria), ui.q) || L.matchesText(transpLabel(p.tipo_transporte), ui.q)) &&
      (!ui.categoria || p.categoria === ui.categoria));
    const pg = L.paginate(filtered, ui.page, 10);
    ui.page = pg.page;
    if (filtered.length === 0) {
      countEl.textContent = `Nenhum resultado (0 de ${items.length}).`;
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-empty"><p>Nenhum produto corresponde aos filtros aplicados.</p>
        <button type="button" class="btn btn-secondary" data-clear>Limpar filtros</button></div>`;
      $('[data-clear]', tableEl).addEventListener('click', clearFilters);
      return;
    }
    countEl.textContent = `Mostrando ${pg.start}–${pg.end} de ${pg.total} produtos.`;
    tableEl.innerHTML = tableWrap('Tabela de produtos', `<table><caption class="sr-only">Produtos (página ${pg.page} de ${pg.pages})</caption>
      <thead><tr><th scope="col">Nome</th><th scope="col">Categoria</th><th scope="col">Unidade</th><th scope="col">Transporte</th><th scope="col" class="num">Peso unitário</th><th scope="col">Ações</th></tr></thead>
      <tbody>${pg.items.map((p) => {
        const id = p.produto_id ?? p.id;
        const peso = p.peso_unitario_kg != null ? `${L.formatQty(Math.round(Number(p.peso_unitario_kg) * 1000))} kg` : '<span class="muted">—</span>';
        return `<tr data-id="${esc(id)}"><th scope="row">${esc(p.nome)}</th><td>${esc(catLabel(p.categoria))}</td><td>${esc(p.unidade)} (${esc(un(p.unidade))})</td>
          <td>${esc(transpLabel(p.tipo_transporte))}</td><td class="num">${peso}</td>
          <td class="row-actions"><button type="button" class="btn-link" data-edit="${esc(id)}">Editar</button> <button type="button" class="btn-link" data-del="${esc(id)}">Excluir</button></td></tr>`;
      }).join('')}</tbody></table>`);
    pagEl.innerHTML = `<div class="pager"><button type="button" class="btn btn-secondary" data-page="prev" ${pg.hasPrev ? '' : 'disabled'}>Anterior</button>
      <span>Página ${pg.page} de ${pg.pages}</span>
      <button type="button" class="btn btn-secondary" data-page="next" ${pg.hasNext ? '' : 'disabled'}>Próxima</button></div>`;
    $$('[data-page]', pagEl).forEach((b) => b.addEventListener('click', () => {
      ui.page += b.dataset.page === 'next' ? 1 : -1;
      renderTable();
      const again = $(`[data-page="${b.dataset.page}"]`, pagEl);
      (again && !again.disabled ? again : $('[data-page]:not([disabled])', pagEl) || $('#prod-count', main)).focus();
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

  const abrirNovo = (trigger) => openProdutoDialog({
    trigger,
    onSaved(salvo) {
      items = state.data.produtos;
      ui.loaded = true;
      renderTable();
      $('#prod-msg', main).innerHTML = `<p class="inline-ok"><span aria-hidden="true">✓</span> Produto "${esc(salvo.nome)}" cadastrado.</p>`;
    },
  });
  $('#btn-novo-prod', main).addEventListener('click', (e) => abrirNovo(e.currentTarget));

  tableEl.addEventListener('click', async (e) => {
    const ed = e.target.closest('[data-edit]');
    if (ed) {
      const p = items.find((x) => (x.produto_id ?? x.id) === ed.dataset.edit);
      if (p) openProdutoDialog({
        produto: p, trigger: ed,
        onSaved(salvo) {
          items = state.data.produtos;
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
    if (!state.produtos) {
      state.data.produtos = state.data.produtos.filter((x) => (x.produto_id ?? x.id) !== id);
      items = state.data.produtos;
      renderTable();
      toast(`Produto "${p?.nome || id}" excluído em demonstração.`);
      return;
    }
    const res = await apiJson(`/api/produtos/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!res.ok) {
      const msg = L.mensagemErroApi(res.status, res.data, 'o serviço de Produtos');
      $('#prod-msg', main).innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(msg)}</p></div>`;
      toast(msg, 'error', false);
      return;
    }
    state.data.produtos = state.data.produtos.filter((x) => (x.produto_id ?? x.id) !== id);
    items = state.data.produtos;
    renderTable();
    $('#prod-msg', main).innerHTML = `<p class="inline-ok"><span aria-hidden="true">✓</span> Produto "${esc(p?.nome || id)}" excluído.</p>`;
    toast(`Produto "${p?.nome || id}" excluído.`, 'success', false);
  });

  async function load() {
    if (!state.produtos) {
      loadBlock(tableEl, {
        label: 'catálogo de produtos', load: () => (state.mocks.listasVazias ? [] : state.data.produtos), isEmpty: () => false,
        render(el, data) { items = data; ui.loaded = true; renderTable(); },
      });
      return;
    }
    const token = state.renderToken;
    tableEl.setAttribute('aria-busy', 'true');
    tableEl.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando catálogo de produtos…</div>';
    const res = await carregarCatalogoProdutos();
    if (!isCurrent(token) || !tableEl.isConnected) return;
    tableEl.removeAttribute('aria-busy');
    if (!res.ok) {
      const msg = L.mensagemErroApi(res.status, res.data, 'o serviço de Produtos');
      tableEl.innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(msg)}</p>
        ${res.status === 401 ? '' : '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>'}</div>`;
      $('[data-retry]', tableEl)?.addEventListener('click', load);
      return;
    }
    items = state.data.produtos;
    ui.loaded = true;
    renderTable();
  }
  load();
}

export function fornecimentos(main, ctx) {
  const ui = { q: '', categoria: '', page: 1, loaded: false };
  let items = [];
  const produtos = () => state.data.produtos;
  const real = state.fornecimentos;
  main.innerHTML = `
    ${head('Fornecimentos', real ? 'Gerencie suas ofertas publicadas e o catálogo de produtos.' : 'Gerencie os produtos disponíveis para negociação. Publicações ficam só na memória desta aba (demonstração).',
      `${state.produtos ? '<button type="button" class="btn btn-secondary" id="btn-novo-prod"><span aria-hidden="true">+</span> Novo produto</button>' : ''}<button type="button" class="btn btn-primary" id="btn-novo-for"><span aria-hidden="true">+</span> Novo fornecimento</button>`)}
    <div id="for-msg" role="status" class="inline-status"></div>
    <section aria-labelledby="for-kpi-t"><h2 id="for-kpi-t" class="sr-only">Indicadores de fornecimento</h2><div id="for-kpis"></div></section>
    <section class="card" aria-labelledby="for-list-t">
      <div class="card-head"><div><h2 id="for-list-t">${state.perfil === 'admin' ? 'Fornecimentos da empresa' : 'Meus fornecimentos'} <span id="for-total" class="muted"></span></h2>
        <p class="muted small">${real ? 'Dados reais do serviço de Fornecimentos.' : `Dados do cenário ${esc(state.forDataset)} (relógio ${L.formatDate(refDay('FOR-A'))}).`}</p></div></div>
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
  const kpiEl = $('#for-kpis', main);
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
    const pagEl = $('#for-pag', main);
    const countEl = $('#for-count', main);
    if (items.length === 0) {
      countEl.textContent = '';
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-empty"><p>${real ? 'Nenhum fornecimento cadastrado ainda.' : 'Nenhum fornecimento cadastrado nesta demonstração.'}</p>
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

  // Depois de gravar: atualiza KPIs, tabela e a mensagem da tela.
  function afterSave(msg, isDemo = !real) {
    if (real || !state.mocks.listasVazias) items = state.data.fornecimentos;
    renderKpis(kpiEl);
    ui.loaded = true;
    renderTable();
    $('#for-msg', main).innerHTML = `<p class="inline-ok"><span aria-hidden="true">✓</span> ${esc(msg)}</p>`;
    toast(msg, 'success', isDemo);
  }
  function salvarDemo(id, corpo) {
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

  async function load() {
    if (!real && !state.produtos) {
      loadBlock(kpiEl, {
        label: 'indicadores de fornecimento', load: () => (state.mocks.listasVazias ? [] : state.data.fornecimentos), isEmpty: () => false,
        render(el, data) { items = data; renderKpis(el); },
      });
      loadBlock(tableEl, {
        label: 'lista de fornecimentos', load: () => (state.mocks.listasVazias ? [] : state.data.fornecimentos), isEmpty: () => false,
        render(el, data) { items = data; ui.loaded = true; renderTable(); },
      });
      return;
    }
    const token = state.renderToken;
    kpiEl.setAttribute('aria-busy', 'true');
    tableEl.setAttribute('aria-busy', 'true');
    kpiEl.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando indicadores de fornecimento…</div>';
    tableEl.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando lista de fornecimentos…</div>';
    const [prdRes, forRes] = await Promise.all([
      state.produtos ? carregarCatalogoProdutos() : Promise.resolve({ ok: true }),
      real ? apiJson('/api/fornecimentos?page=1&size=100') : Promise.resolve({ ok: true, data: null }),
    ]);
    if (!isCurrent(token) || !tableEl.isConnected) return;
    kpiEl.removeAttribute('aria-busy');
    tableEl.removeAttribute('aria-busy');

    if (real && !forRes.ok) {
      const msg = L.mensagemErroApi(forRes.status, forRes.data, 'o serviço de Fornecimentos');
      kpiEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(msg)}</p>
        ${forRes.status === 401 ? '' : '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>'}</div>`;
      $('[data-retry]', tableEl)?.addEventListener('click', load);
      return;
    }
    if (!prdRes.ok) {
      const msg = L.mensagemErroApi(prdRes.status, prdRes.data, 'o serviço de Produtos');
      $('#for-msg', main).innerHTML = `<div class="state state-error" role="alert"><p><strong>Aviso:</strong> não foi possível carregar o catálogo de produtos (${esc(msg)}).</p></div>`;
    }
    if (real) {
      state.data.fornecimentos = extrairLista(forRes.data).map((f) => L.fornecimentoFromApi(f, produtos()));
    } else if (!state.mocks.listasVazias) {
      state.data.fornecimentos = state.data.fornecimentos.map((it) => {
        const p = produtos().find((x) => (x.produto_id ?? x.id) === it.produto_id);
        return p ? { ...it, produto: p.nome, categoria: p.categoria } : it;
      });
    }
    items = !real && state.mocks.listasVazias ? [] : state.data.fornecimentos;
    renderKpis(kpiEl);
    ui.loaded = true;
    renderTable();
  }
  load();

  $('#btn-novo-prod', main)?.addEventListener('click', (e) => openProdutoDialog({
    trigger: e.currentTarget,
    onSaved(salvo) {
      $('#for-msg', main).innerHTML = `<p class="inline-ok"><span aria-hidden="true">✓</span> Produto "${esc(salvo.nome)}" cadastrado no catálogo. Agora você pode publicá-lo em "Novo fornecimento".</p>`;
    },
  }));

  function openNovo(trigger) {
    const initial = { produto_id: '', quantidade: '', preco: '', cidade: '', uf: '' };
    let form;
    const dirty = () => form && Object.entries(formValues(form)).some(([k, v]) => v !== initial[k]);
    const dlg = openDialog({
      title: 'Novo fornecimento', kind: 'drawer', returnFocus: trigger, isDirty: dirty, initialFocus: '[name="produto_id"]',
      build(body, api) {
        const prodOptions = () => [['', 'Selecione o produto…'], ...produtos().map((p) => [p.produto_id ?? p.id, p.nome])];
        body.innerHTML = `<p class="muted">${real ? 'Publique um produto do catálogo para negociação.' : 'Publique um produto disponível para negociação. <span class="tag tag-demo">Demonstração</span> O registro existe só nesta aba.'}</p>
          <form novalidate id="for-form">
            <div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'produto_id', label: 'Produto', hint: 'Escolha um produto do catálogo. Categoria e unidade vêm do produto.', options: prodOptions() })}
            <p class="small muted" id="for-prod-info" aria-live="polite">Categoria e unidade: selecione um produto.</p>
            ${state.produtos ? '<div class="row-actions"><button type="button" class="btn btn-secondary btn-sm" id="btn-inline-prod">+ Cadastrar novo produto</button></div>' : ''}
            ${field({ name: 'quantidade', label: 'Quantidade disponível', hint: 'Número inteiro de 0 a 2.147.483.647 (sem casas decimais). Quantidade 0 não aparece na vitrine.', attrs: 'inputmode="numeric" autocomplete="off"' })}
            ${field({ name: 'preco', label: 'Preço unitário (R$ por unidade)', hint: 'Até 2 casas decimais (ex.: 150,00). Preço 0 é aceito, mas a oferta não aparece para compradores.', attrs: 'inputmode="decimal" autocomplete="off"' })}
            ${real ? '<p class="small muted">Origem: obrigatória apenas na primeira oferta se a empresa ainda não tiver endereço principal; depois disso a API ignora.</p>' : ''}
            <div class="field-row">
              ${field({ name: 'cidade', label: 'Cidade de origem', required: !real, attrs: 'autocomplete="off" maxlength="100" placeholder="Ex.: Sorriso"' })}
              ${field({ name: 'uf', label: 'UF', required: !real, options: [['', 'Selecione…'], ...L.UFS_IBGE.map((u) => [u, u])] })}
            </div>
            <div class="send-error state state-error" role="alert" hidden></div>
            <div class="row-actions sticky-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button>
              <button type="submit" class="btn btn-primary" data-submit>Publicar fornecimento</button></div>
          </form>`;
        form = $('#for-form', body);
        const sel = form.querySelector('[name="produto_id"]');
        const syncProdInfo = () => {
          const p = produtos().find((x) => (x.produto_id ?? x.id) === sel.value);
          $('#for-prod-info', form).textContent = p ? `Categoria: ${catLabel(p.categoria)} · Unidade: ${un(p.unidade)}` : 'Categoria e unidade: selecione um produto.';
          form.querySelector('[data-field="preco"] label').firstChild.textContent = `Preço unitário (R$ por ${p ? un(p.unidade) : 'unidade'})`;
        };
        sel.addEventListener('change', syncProdInfo);
        $('#btn-inline-prod', form)?.addEventListener('click', (ev) => {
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
          const r = L.validateFornecimento(formValues(form), produtos(), { origemOpcional: real });
          showErrors(form, r.errors, $('.form-summary', form));
          if (!r.valid) return;
          sendErr.hidden = true;
          if (!real) {
            await submitDemo({
              button: $('[data-submit]', form), busyText: 'Publicando…',
              onError() { sendErr.hidden = false; sendErr.innerHTML = sendErrorHtml('A publicação do fornecimento'); },
              onSuccess() {
                const id = nextId('FOR');
                const p = produtos().find((x) => (x.produto_id ?? x.id) === r.corpo.produto_id);
                const resposta = { ...r.corpo, origem: r.corpo.origem || { cidade: '', uf: '' }, fornecimento_id: id, unidade: p.unidade, quantidade_reservada: 0, atualizado_em: new Date(scenarioNow('FOR-A')).toISOString() };
                state.data.fornecimentos.unshift(L.fornecimentoFromApi(resposta, produtos()));
                api.close();
                if (state.mocks.listasVazias) items = [state.data.fornecimentos[0], ...items.filter((i) => i.id !== id)];
                afterSave(`Fornecimento publicado em demonstração (ID ${id}). Nenhuma oferta real foi enviada.`, true);
              },
            });
            return;
          }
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
                  if (state.produtos) carregarCatalogoProdutos();
                  return false;
                }
                sendErr.hidden = false;
                sendErr.innerHTML = realErrorHtml(msg, res.status !== 401 && res.status !== 403 && codigo !== 'EMPRESA_NAO_CADASTRADA');
                return false;
              }
              const p = produtos().find((x) => (x.produto_id ?? x.id) === r.corpo.produto_id);
              const payload = res.data?.fornecimento_id || res.data?.id ? res.data : {
                ...r.corpo, origem: r.corpo.origem || { cidade: '', uf: '' },
                fornecimento_id: res.data?.id || '', unidade: p?.unidade || '', atualizado_em: new Date().toISOString(),
              };
              const novoItem = L.fornecimentoFromApi(payload, produtos());
              state.data.fornecimentos.unshift(novoItem);
              api.close();
              afterSave(`Fornecimento publicado para "${novoItem.produto}".`, false);
              return true;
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
        const enviar = async (button, corpo, msg) => {
          if (!real) {
            return submitDemo({
              button, busyText: 'Salvando…',
              onError() { sendErr.hidden = false; sendErr.innerHTML = sendErrorHtml('A alteração do fornecimento'); },
              onSuccess() { salvarDemo(id, corpo); api.close(); afterSave(msg, true); },
            });
          }
          return submitReal({
            button, busyText: 'Salvando…',
            async run() {
              const res = await apiJson(`/api/fornecimentos/${encodeURIComponent(id)}`, { method: 'PATCH', body: corpo });
              if (!res.ok) {
                const errMsg = L.mensagemErroApi(res.status, res.data, 'o serviço de Fornecimentos');
                sendErr.hidden = false;
                sendErr.innerHTML = realErrorHtml(errMsg, res.status !== 401 && res.status !== 403);
                return false;
              }
              const idx = state.data.fornecimentos.findIndex((x) => x.id === id);
              const atualizado = res.data?.fornecimento_id || res.data?.id
                ? L.fornecimentoFromApi(res.data, produtos())
                : L.aplicarAlteracao(state.data.fornecimentos[idx], corpo, new Date().toISOString());
              if (idx >= 0) state.data.fornecimentos[idx] = atualizado;
              const j = items.findIndex((x) => x.id === id);
              if (j >= 0) items[j] = atualizado;
              api.close();
              afterSave(msg, false);
              return true;
            },
          });
        };
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const r = L.validateAlteracao(formValues(form), it);
          showErrors(form, r.errors, $('.form-summary', form));
          if (r.valid) enviar($('[data-submit]', form), r.corpo, real ? `Fornecimento de "${it.produto}" atualizado.` : `Fornecimento ${id} alterado em demonstração. Nada foi enviado.`);
        });
        $('[data-encerrar]', body).addEventListener('click', async (e) => {
          const btn = e.currentTarget;
          const ok = await confirmDiscard({ title: 'Encerrar oferta?', message: `O disponível de ${it.produto} (${L.formatQty(it.qtd_milesimos)} ${un(it.unidade)}) vai a zero. O histórico é mantido e a oferta pode ser reposta depois.`, discardLabel: 'Encerrar oferta', keepLabel: 'Voltar' });
          if (ok) enviar(btn, { encerrar: true }, real ? `Oferta de "${it.produto}" encerrada.` : `Fornecimento ${id} encerrado em demonstração. Nada foi enviado.`);
        });
      },
    });
  }
}

// =====================================================================
// Nova demanda (/demandas/nova) - Comprador, cenário DEM-A
// =====================================================================
// =====================================================================
// Demandas (/demandas e /demandas/nova) - Comprador
// Com DEMANDA_BASE_URL (state.demandas=true), usa /api/demandas/*; sem ela, segue o demo (DEM-A).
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

export function demandas(main, ctx) {
  const ui = { page: 1, sort: 'criadoEm,desc', total: 0, items: [] };
  const nomeProd = (id) => state.data.produtos.find((p) => (p.produto_id ?? p.id) === id)?.nome || id;
  main.innerHTML = `
    ${head('Demandas', 'Acompanhe, consulte detalhes ou cancele suas demandas de compra.',
      '<a class="btn btn-primary" href="/demandas/nova" data-link><span aria-hidden="true">+</span> Nova demanda</a>')}
    <div id="dems-msg" role="status" class="inline-status"></div>
    <section class="card" aria-labelledby="dems-list-t">
      <div class="card-head"><div><h2 id="dems-list-t">Minhas demandas <span id="dems-total" class="muted"></span></h2>
        <p class="muted small">${state.demandas ? 'Dados reais do serviço de Demandas.' : 'Modo demonstração.'}</p></div></div>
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
    if (!state.demandas) {
      const list = state.data.demandas;
      render({ items: list, page: 1, total: list.length });
      return;
    }
    const token = state.renderToken;
    tableEl.setAttribute('aria-busy', 'true');
    tableEl.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando demandas…</div>';
    const [res] = await Promise.all([
      apiJson(`/api/demandas?page=${ui.page}&size=${SIZE}&sort=${encodeURIComponent(ui.sort)}`),
      state.produtos && !state.data.produtos._realLoaded ? carregarCatalogoProdutos().then((r) => { if (r.ok) state.data.produtos._realLoaded = true; }) : Promise.resolve(),
    ]);
    if (!isCurrent(token) || !tableEl.isConnected) return;
    tableEl.removeAttribute('aria-busy');
    if (!res.ok) {
      countEl.textContent = '';
      pagEl.innerHTML = '';
      tableEl.innerHTML = `<div class="state state-error" role="alert">${realErrorHtml(L.mensagemErroApi(res.status, res.data, 'o serviço de Demandas'), false, res.correlationId)}
        ${res.status === 401 ? '' : '<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>'}</div>`;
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
        const cancelavel = state.demandas && !['CANCELADA', 'ENCERRADA', 'CONCLUIDA', 'ATENDIDA'].includes(st);
        return `<tr data-id="${esc(id)}"><th scope="row">${esc(nomeProd(x.produtoId || x.produto))}</th>
          <td>${esc(x.tipo === 'RECORRENTE' || x.tipo === 'recorrente' ? `Recorrente${x.frequencia ? ` (${L.DEMANDA_FREQ_LABEL[x.frequencia] || x.frequencia})` : x.frequenciaSegundos ? ` (${x.frequenciaSegundos}s)` : ''}` : 'Única')}</td>
          <td class="num">${esc(x.quantidade ?? L.formatQty(x.quantidade_milesimos || 0))} ${esc(un(x.unidade) || x.unidade)}</td>
          <td class="num">${x.precoMaximo != null ? L.formatBRL(Math.round(Number(x.precoMaximo) * 100)) : '<span class="muted">—</span>'}</td>
          <td>${x.destino ? `${esc(x.destino.cidade)}/${esc(x.destino.uf)}` : esc(x.local || '—')}</td>
          <td>${x.prazoDesejado ? L.formatDate(x.prazoDesejado) : x.data ? L.formatDate(x.data) : '<span class="muted">—</span>'}</td>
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
          (state.demandas ? apiJson(`/api/demandas/${encodeURIComponent(id)}`) : Promise.resolve({ ok: true, data: ui.items.find((x) => (x.demandaId || x.id) === id) })).then((res) => {
            if (!body.isConnected) return;
            if (!res.ok || !res.data) {
              body.innerHTML = `<div class="state state-error" role="alert">${realErrorHtml(L.mensagemErroApi(res.status, res.data, 'o serviço de Demandas'), false, res.correlationId)}</div>`;
              return;
            }
            const x = res.data;
            body.innerHTML = `<dl class="summary">
              <div><dt>ID</dt><dd><code>${esc(x.demandaId || x.id)}</code></dd></div>
              <div><dt>Produto</dt><dd>${esc(nomeProd(x.produtoId || x.produto))}</dd></div>
              <div><dt>Quantidade</dt><dd>${esc(x.quantidade ?? L.formatQty(x.quantidade_milesimos || 0))} ${esc(un(x.unidade) || x.unidade)}</dd></div>
              <div><dt>Preço máximo</dt><dd>${x.precoMaximo != null ? L.formatBRL(Math.round(Number(x.precoMaximo) * 100)) : 'Não informado'}</dd></div>
              <div><dt>Destino</dt><dd>${x.destino ? `${esc(x.destino.cidade)}/${esc(x.destino.uf)}` : esc(x.local || '—')}</dd></div>
              <div><dt>Prazo desejado</dt><dd>${x.prazoDesejado ? L.formatDateTime(x.prazoDesejado) : x.data ? L.formatDate(x.data) : 'Não informado'}</dd></div>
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
      toast(msg, 'error', false);
      return;
    }
    $('#dems-msg', main).innerHTML = '<p class="inline-ok"><span aria-hidden="true">✓</span> Demanda cancelada com sucesso.</p>';
    toast('Demanda cancelada.', 'success', false);
    load();
  });

  load();
}

const UNIDADES = [['', 'Selecione…'], ['t', 'Tonelada (t)'], ['kg', 'Quilograma (kg)'], ['un', 'Unidade (un)']];
const UNIDADES_API = [['', 'Selecione…'], ...Object.entries(L.UNIDADE_LABEL).map(([k, v]) => [k, `${k} (${v})`])];
const FREQ = [['', 'Selecione…'], ['semanal', 'Semanal'], ['quinzenal', 'Quinzenal'], ['mensal', 'Mensal']];
const FREQ_API = [['', 'Selecione…'], ...Object.entries(L.DEMANDA_FREQ_LABEL), ['SEGUNDOS', 'Personalizado (segundos)']];
const EMPTY_DEM = { produto: '', quantidade: '', unidade: '', local: '', data: '', tipo: 'unica', frequencia: '', fim: '' };
const EMPTY_DEM_REAL = { produtoId: '', quantidade: '', unidade: '', precoMaximo: '', cidade: '', uf: '', prazoDesejado: '', tipo: 'UNICA', frequencia: '', frequenciaSegundos: '' };

function demandaReal(main, ctx) {
  const today = L.spDay(Date.now());
  let d = { ...EMPTY_DEM_REAL };
  let step = 1;
  let published = null;
  const isDirty = () => !published && JSON.stringify(d) !== JSON.stringify(EMPTY_DEM_REAL);
  ctx.setGuard({ isDirty });

  const NI = '<em class="ni">Não informado</em>';
  const nomeProd = (id) => state.data.produtos.find((p) => (p.produto_id ?? p.id) === id)?.nome || id;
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
      const prods = state.data.produtos;
      const prodControl = state.produtos && prods.length
        ? field({ name: 'produtoId', label: 'Produto', value: d.produtoId, options: [['', 'Selecione o produto…'], ...prods.map((p) => [p.produto_id ?? p.id, p.nome])] })
        : field({ name: 'produtoId', label: 'ID do produto (UUID)', value: d.produtoId, hint: state.produtos ? 'Carregue ou cadastre produtos no catálogo, ou informe o UUID do produto.' : 'Informe o identificador do produto.', attrs: 'autocomplete="off"' });
      return `<form novalidate id="dem-form" aria-labelledby="dem-step-t"><h2 id="dem-step-t">Informações da demanda</h2><p class="muted">Etapa 1 de 3. Descreva o que você precisa comprar.</p>
        <div class="form-summary" role="alert" hidden></div>
        ${prodControl}
        ${state.produtos ? '<div class="row-actions"><button type="button" class="btn btn-secondary btn-sm" id="btn-dem-prod">+ Cadastrar novo produto</button></div>' : ''}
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
    $('[data-new]', body)?.addEventListener('click', () => { published = null; d = { ...EMPTY_DEM_REAL }; step = 1; render(true); });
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
        const p = state.data.produtos.find((x) => (x.produto_id ?? x.id) === t.value);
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
          toast(`Demanda ${id} publicada com sucesso.`, 'success', false);
          return true;
        },
      });
    });
  }

  (async () => {
    const token = state.renderToken;
    if (state.produtos) await carregarCatalogoProdutos();
    if (!isCurrent(token) || !main.isConnected) return;
    render();
  })();
}

export function demanda(main, ctx) {
  if (state.demandas) return demandaReal(main, ctx);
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
// Com o módulo do grupo 5 ligado (state.logistica), a tela lê e cota de verdade: fretesReal.
// =====================================================================
export function fretes(main, ctx) {
  if (state.logistica) return fretesReal(main, ctx);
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
// Entregas reais (/fretes/entregas e /fretes/entregas/{id}) - Comprador, módulo de Logística do grupo 5
// Só com o servidor em AUTH_MODE=identity e LOGISTICA_BASE_URL; sem isso, a lista aponta para a entrega simulada FR-1084.
// =====================================================================
const OCR_TIPO = { ATRASO: 'Atraso', AVARIA: 'Avaria na carga', DESVIO_ROTA: 'Desvio de rota', OUTRO: 'Outro' };
const lugar = (cidade, uf) => (cidade ? `${cidade}/${uf}` : '—');
const carregando = (label) => `<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando ${esc(label)}…</div>`;
const erroLogistica = (msg, retry = true) => `<div class="state state-error" role="alert"><p><strong>Erro:</strong> ${esc(msg)}</p>
  <div class="row-actions">${retry ? '<button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button>' : ''}
  <a class="btn btn-ghost" href="/fretes/entregas/FR-1084" data-link>Ver a entrega simulada #FR-1084</a></div></div>`;

// Solicitações de frete reais (transportadora): ESP-TRP-001 API-07 (lista) e API-08 (cotação digitada), issue #20.
// A lista traz horaDoModulo: as datas da cotação seguem o relógio do módulo, não o do computador.
function fretesReal(main, ctx) {
  main.innerHTML = `${head('Solicitações de frete', 'Cargas compatíveis com a sua transportadora, lidas do módulo de Transportadoras (grupo 5). A cotação enviada aqui é real e vai para o comprador.',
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
        qform = null; // enviada: sair da tela não pede mais confirmação
        toast(`Cotação de ${reais(res.preco)} enviada para ${c.produto_nome}, pedido ${curto(c.pedido_id)} (${res.prazoDias} dias úteis).`, 'success', false);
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

// Cotações de frete do comprador (/fretes/cotacoes e /fretes/cotacoes/{id}): ESP-LOG-001 API-04, API-07 e API-06, issue #20.
const semModulo = (el) => { el.innerHTML = '<p class="state state-empty">O módulo de Logística não está ligado neste servidor: não há cotações reais de frete.</p>'; };
const precoTKm = (v) => (v == null ? '—' : `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`);

// Frota (/fretes/frota) - Transportadora, ESP-TRP-001 API-05 e API-10 a API-17 (issue #20, item 6)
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
  main.innerHTML = `${head('Minha frota', 'Motoristas e veículos da sua transportadora no módulo de Transportadoras (grupo 5). O módulo escala a viagem com eles quando o comprador escolhe o seu frete.',
    '<a class="btn btn-secondary" href="/fretes/solicitacoes" data-link>Solicitações de frete</a>')}<div id="frota" aria-busy="true">${carregando('a sua frota')}</div>`;
  const box = $('#frota', main), token = state.renderToken;
  if (!state.logistica) { box.removeAttribute('aria-busy'); semModulo(box); return; }
  let tid = null;
  const seq = {}; // por lista: só a leitura mais recente pinta (salvar ou desativar relê enquanto outra leitura pode estar a caminho)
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
      toast(`${c.um[0].toUpperCase()}${c.um.slice(1)} desativado: ${c.rotulo(x)}.`, 'success', false);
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
            toast(x ? `Cadastro alterado: ${c.rotulo(r.corpo)}.` : `${c.um[0].toUpperCase()}${c.um.slice(1)} cadastrado: ${c.rotulo(r.corpo)}.`, 'success', false);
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

// Ranking (/fretes/ranking) - ESP-TRP-001 API-06 (issue #20, item 6). Ordem e posição vêm do módulo (RN-17).
export function rankingFrete(main) {
  main.innerHTML = `${head('Ranking de transportadoras', 'Transportadoras ativas por pontualidade e número de entregas, do módulo de Transportadoras (grupo 5). Sem histórico, ficam por último, em ordem de nome.')}
    <section class="card" aria-labelledby="rk-t"><div class="card-head"><h2 id="rk-t">Ranking</h2>
      <div class="field field-inline"><label for="rk-tipo">Tipo de carga</label><select id="rk-tipo"><option value="">Todos</option>${Object.entries(LOG.TIPO_CARGA).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div></div>
      <div id="rk-list"></div></section>`;
  const el = $('#rk-list', main), sel = $('#rk-tipo', main), token = state.renderToken;
  if (!state.logistica) { semModulo(el); sel.disabled = true; return; }
  let seq = 0; // trocar o filtro rápido deixa leituras a caminho: só a mais recente pinta
  const carregar = () => {
    const tipo = sel.value, n = ++seq, atual = () => isCurrent(token) && n === seq;
    el.setAttribute('aria-busy', 'true'); el.innerHTML = carregando('o ranking');
    LOG.listarRanking(tipo).then((r) => {
      if (!atual()) return;
      el.removeAttribute('aria-busy');
      if (!r.items.length) { el.innerHTML = '<p class="state state-empty">Nenhuma transportadora ativa.</p>'; return; }
      el.innerHTML = tableWrap('Ranking de transportadoras', `<table><caption class="sr-only">${r.total} transportadoras ativas${tipo ? `, carga ${esc(LOG.TIPO_CARGA[tipo])}` : ''}</caption>
        <thead><tr><th scope="col" class="num">Posição</th><th scope="col">Transportadora</th><th scope="col">Tipos de carga</th><th scope="col" class="num">Entregas</th><th scope="col">Pontualidade</th><th scope="col" class="num">Vezes escolhida</th><th scope="col" class="num">Cotações</th><th scope="col" class="num">Preço médio R$/t·km</th></tr></thead>
        <tbody>${r.items.map((t) => `<tr><td class="num">${t.posicao}º</td><th scope="row">${esc(t.nome)}${t.simulada ? ' <span class="tag tag-neutral">simulada</span>' : ''}</th>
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
  main.innerHTML = `${head('Cotações de frete', 'Solicitações de frete dos seus pedidos, lidas do módulo de Logística (grupo 5). Compare as cotações das transportadoras e escolha o frete.',
    '<a class="btn btn-secondary" href="/fretes/entregas" data-link>Ver entregas</a>')}
    <section class="card" aria-labelledby="sol-t"><div class="card-head"><h2 id="sol-t">Solicitações de frete</h2><button type="button" class="btn btn-secondary btn-sm" id="sol-reload">Atualizar</button></div><div id="sol-list"></div></section>`;
  const el = $('#sol-list', main), token = state.renderToken;
  if (!state.logistica) { semModulo(el); $('#sol-reload', main).hidden = true; return; }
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
    ${head('Comparação de cotações', 'Cotações das transportadoras para o frete deste pedido, lidas do módulo de Logística (grupo 5).')}
    <div id="cmp" aria-busy="true">${carregando('as cotações')}</div>`;
  const box = $('#cmp', main);
  if (!state.logistica) { box.removeAttribute('aria-busy'); semModulo(box); return; }
  const chaves = {}; // uma Idempotency-Key por escolha: repetir a mesma escolha reaproveita a chave (RN-15)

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
      toast(`Frete escolhido: ${res.transportadoraNome || 'transportadora'}, ${reais(res.preco)}, ${res.prazoDias} dias úteis.`, 'success', false);
      ler();
    } catch (err) {
      if (!btn.isConnected) return;
      btn.dataset.busy = '0'; btn.removeAttribute('aria-disabled'); btn.innerHTML = original;
      sendErr.innerHTML = `<p><strong>Frete não escolhido:</strong> ${esc(LOG.mensagemEscolha(err))}</p>`;
      sendErr.hidden = false; sendErr.focus();
      if (err.status === 409) delete chaves[k]; // a situação mudou: uma nova tentativa é uma nova escolha
    }
  }
  ler();
}

export function entregas(main) {
  main.innerHTML = `${head('Entregas', state.logistica
    ? 'Entregas dos seus pedidos, lidas do módulo de Logística (grupo 5).'
    : 'O módulo de Logística não está ligado neste servidor: só a entrega simulada está disponível.',
  state.logistica ? '<a class="btn btn-secondary" href="/fretes/cotacoes" data-link>Cotações de frete</a><a class="btn btn-ghost" href="/fretes/ranking" data-link>Ranking de transportadoras</a>' : '')}
    <section class="card" aria-labelledby="ent-t"><h2 id="ent-t">Suas entregas</h2><div id="ent-list"></div>
      <p class="small"><a href="/fretes/entregas/FR-1084" data-link>Ver a entrega simulada #FR-1084</a> (dados fictícios).</p></section>`;
  const el = $('#ent-list', main);
  if (!state.logistica) { el.innerHTML = '<p class="state state-empty">Sem dados reais de entrega nesta demonstração.</p>'; return; }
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
      el.removeAttribute('aria-busy'); el.innerHTML = erroLogistica(LOG.mensagemErro(e));
      $('[data-retry]', el)?.addEventListener('click', carregar);
    });
  };
  carregar();
}

// Lê relógio, rastreio e detalhe; repete a cada 5 s (2 s com o relógio acelerado). Entre as leituras,
// o caminhão anda pela estimativa do grupo 5, a cada segundo. Status final (entregue, recusada, cancelada) para a consulta.
function rastreamentoReal(main, id, ctx) {
  const token = state.renderToken;
  const vivo = () => isCurrent(token) && main.isConnected;
  let relogio = null, ent = null, ras = null, mover = null, timer = null, ticker = null, leituras = 0;
  main.innerHTML = `<p><a href="/fretes/entregas" data-link><span aria-hidden="true">←</span> Voltar às entregas</a></p>
    ${head('Rastreamento da entrega', '<span id="ras-lead">Dados reais do módulo de Logística (grupo 5).</span>')}
    <div id="ras-real" aria-busy="true">${carregando('a entrega')}</div>`;
  const box = $('#ras-real', main);
  const parar = () => { clearTimeout(timer); clearInterval(ticker); };
  ctx.onCleanup(parar);

  const atualizarProgresso = () => {
    if (!vivo()) return parar();
    const prog = LOG.progressoEstimado(ras, LOG.horaDoModulo(relogio));
    const pct = LOG.percentual(prog);
    $('#ras-pct', main).textContent = `${pct}%`;
    const bar = $('#ras-bar', main); bar.value = pct; bar.setAttribute('aria-label', `Progresso da rota: ${pct}%`);
    mover?.(prog, `Veículo ${ent.veiculo_placa || ''} · ${pct}% da rota`);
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
        <ul class="docs">${LOG.DOCUMENTOS.map(([tipo, nome]) => `<li><span><strong>${nome}</strong><small class="muted">PDF demonstrativo do módulo, sem valor fiscal</small></span>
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
    $('#ras-lead', main).innerHTML = `Pedido <strong>${esc(ras.pedidoId)}</strong>. Dados reais do módulo de Logística (grupo 5), consultados a cada ${LOG.intervaloPolling(relogio.fator) / 1000} s.
      Datas na hora do módulo${relogio.fator !== 1 ? ` (relógio acelerado ${relogio.fator}×)` : ''}.`;
    $('#ras-ind', main).innerHTML = `<div class="kpi-grid kpi-grid-6">
      <article class="kpi"><h3>Status da entrega</h3><p class="kpi-value small-value">${statusTag(txt, tom)}</p></article>
      <article class="kpi"><h3>Progresso da rota</h3><p class="kpi-value" id="ras-pct"></p><progress max="100" id="ras-bar"></progress><p class="muted small">Estimado entre as leituras; 100% só na entrega</p></article>
      <article class="kpi"><h3>Eventos concluídos</h3><p class="kpi-value">${LOG.etapasConcluidas(ras.eventos)} de ${LOG.ETAPAS.length}</p><p class="muted small">Indicador separado do progresso da rota</p></article>
      <article class="kpi"><h3>${ent.entregue_em ? 'Entregue em' : 'Previsão de chegada'}</h3><p class="kpi-value small-value">${(ent.entregue_em || ras.previsaoChegada) ? L.formatDateTime(ent.entregue_em || ras.previsaoChegada) : '—'}</p>
        <p class="muted small">${ent.entregue_em ? '' : ras.previsaoChegada ? `${L.relativeTime(Date.parse(ras.previsaoChegada), agora)} (hora do módulo)` : 'Sem previsão antes da primeira posição'}</p></article>
      <article class="kpi"><h3>Transportadora</h3><p class="kpi-value small-value">${esc(ent.transportadora_nome || '—')}</p></article>
      <article class="kpi"><h3>Veículo</h3><p class="kpi-value small-value">${esc(ent.veiculo_placa || '—')}</p></article></div>`;

    const mapa = $('#ras-map', main), Leaflet = window.L; // neste arquivo, `L` é o logic.js
    if (!mover) {
      const temRota = Array.isArray(ras.rota) && ras.rota.length >= 2;
      if (Leaflet && temRota) {
        mapa.innerHTML = `<figure class="map"><div class="map-canvas" id="ras-leaflet" role="img"
            aria-label="Mapa: rota de ${esc(origem)} a ${esc(destino)} pelas estradas, com a posição do veículo informada pelo módulo de Logística."></div>
          <figcaption>Rota pelas estradas e posição do módulo de Logística. Linha contínua: trecho percorrido; tracejada: trecho restante.</figcaption></figure><div id="ras-map-txt"></div>`;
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
      + `<p class="note">${posicoes} ${posicoes === 1 ? 'posição recebida' : 'posições recebidas'} pelo módulo de Logística.</p>`;

    const coleta = ent.coletada_em || ent.coleta_prevista;
    $('#ras-carga', main).innerHTML = `<dl class="summary">
      <div><dt>Produto</dt><dd>${esc(ent.produto_nome || '—')}</dd></div>
      <div><dt>Quantidade</dt><dd>${ent.peso_kg != null ? `${L.formatQty(Math.round(ent.peso_kg))} t (${L.formatInt(ent.peso_kg)} kg)` : '—'}</dd></div>
      <div><dt>Valor da carga</dt><dd>${ent.valor_carga != null ? L.formatBRL(Math.round(ent.valor_carga * 100)) : '—'}</dd></div>
      <div><dt>Origem</dt><dd>${esc(origem)}</dd></div><div><dt>Destino</dt><dd>${esc(destino)}</dd></div>
      <div><dt>${ent.coletada_em ? 'Coleta' : 'Coleta prevista'}</dt><dd>${coleta ? L.formatDateTime(coleta) : '—'}</dd></div>
      <div><dt>Prazo prometido</dt><dd>${ent.prazo_prometido ? L.formatDate(ent.prazo_prometido) : '—'}</dd></div></dl>`;

    // Telefone e CNH do motorista vêm null para o comprador (RN-37 do grupo 5): só aparecem se vierem.
    const opcional = (label, v) => (v ? `<div><dt>${label}</dt><dd>${esc(v)}</dd></div>` : '');
    $('#ras-mot', main).innerHTML = `<dl class="summary">
      <div><dt>Motorista</dt><dd>${esc(ent.motorista_nome || 'Ainda não alocado')}</dd></div>
      <div><dt>Placa do veículo</dt><dd>${esc(ent.veiculo_placa || '—')}</dd></div>
      <div><dt>Transportadora</dt><dd>${esc(ent.transportadora_nome || '—')}</dd></div>
      ${opcional('Telefone da transportadora', ent.transportadora_telefone)}${opcional('Telefone do motorista', ent.motorista_telefone)}${opcional('CNH', ent.motorista_cnh_mascarada)}</dl>`;

    $('#ras-ocr', main).innerHTML = ras.ocorrencias.length
      ? `<ul class="plain">${ras.ocorrencias.map((o) => `<li><strong>${esc(OCR_TIPO[o.tipo] || o.tipo)}</strong> — ${esc(o.descricao)} <span class="muted small">(${L.formatDateTime(o.ocorrida_em)}, ${esc(o.autor_papel)})</span></li>`).join('')}</ul>`
      : '<p class="muted">Nenhuma ocorrência registrada nesta entrega.</p>';
    $('#ras-ocr-acao', main).hidden = ['CANCELADA', 'RECUSADA'].includes(ras.status); // o módulo responde 409 ENTREGA_ENCERRADA
    atualizarProgresso();
  }

  // API-16: a janela abre no clique (sem bloqueio de pop-up) e recebe o PDF quando ele chega; erro fica na página.
  async function abrirDocumento(b) {
    if (b.dataset.busy === '1') return;
    const err = $('#ras-doc-err', main);
    err.innerHTML = '';
    const janela = window.open('', '_blank');
    b.dataset.busy = '1'; b.setAttribute('aria-disabled', 'true'); // aria-disabled, não disabled: o foco do teclado fica no botão
    try {
      const url = URL.createObjectURL(await LOG.baixarDocumento(id, b.dataset.docr));
      if (janela) janela.location.href = url;
      else Object.assign(document.createElement('a'), { href: url, download: `${b.dataset.docr}.pdf` }).click(); // pop-up bloqueado: baixa sem sair da página
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      janela?.close();
      err.innerHTML = `<p class="state state-error"><strong>Documento indisponível:</strong> ${esc(LOG.mensagemDocumento(e))}</p>`;
    } finally { b.dataset.busy = '0'; b.removeAttribute('aria-disabled'); }
  }

  // API-15: grava a ocorrência no módulo, que notifica a outra parte; a lista vem na próxima leitura do rastreio.
  function reportar(gatilho) {
    let form;
    const dirty = () => form && Object.values(formValues(form)).some((v) => String(v).trim() !== '');
    openDialog({
      title: 'Reportar ocorrência', returnFocus: gatilho, isDirty: dirty, initialFocus: '[name="tipo"]',
      build(body, api) {
        body.innerHTML = `<p>Pedido <strong>${esc(ras.pedidoId)}</strong>. A ocorrência fica registrada no módulo de Logística e a outra parte recebe uma notificação.</p>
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
            toast('Ocorrência registrada no módulo de Logística. A outra parte foi notificada.', 'success', false);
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
      // O fator do relógio só muda quando o admin ajusta: relê a cada 10 consultas. O detalhe, quando o status muda.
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
      if (!ras) { // primeira leitura: sem dados reais para mostrar
        box.removeAttribute('aria-busy'); box.innerHTML = erroLogistica(LOG.mensagemErro(e), e.status !== 401);
        $('[data-retry]', box)?.addEventListener('click', () => { box.setAttribute('aria-busy', 'true'); box.innerHTML = carregando('a entrega'); ler(); });
        return;
      }
      $('#ras-aviso', main).innerHTML = `<div class="state state-error" role="alert"><p><strong>Atualização falhou:</strong> ${esc(LOG.mensagemErro(e))} Os dados abaixo são da última leitura${e.status === 401 ? '.' : '; nova tentativa em instantes.'}</p></div>`;
      if (e.status === 401) return parar();
    }
    // Reportar ocorrência relê fora do ciclo: se outra leitura estava a caminho, só um agendamento sobra.
    clearTimeout(timer); timer = setTimeout(ler, LOG.intervaloPolling(relogio?.fator ?? 1));
  }
  ler();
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

// Desenha a rota e devolve uma função que move o caminhão: (fracao, rotulo) => void.
function desenharMapaReal(Leaflet, alvo, { rota, fracao, origem, destino, rotulo }) {
  const mapa = Leaflet.map(alvo, { scrollWheelZoom: false });
  // Créditos em texto, sem link: a tela não pode ter links externos ativos (UX-RAS-06/B).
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
  if (ctx?.params?.[0]) return rastreamentoReal(main, ctx.params[0], ctx);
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
      desenharMapaReal(Leaflet, $('#ras-leaflet', el), {
        rota: r.rota, fracao: r.rota_percentual / 100, origem: r.origem, destino: r.destino, rotulo: `Veículo ${r.veiculo} · ${r.rota_percentual}% da rota`,
      });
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
// Com o serviço real, "hoje" é o relógio de verdade: o relógio do mock parte de AGORA_REF e aceitaria datas já passadas.
const hojePedidos = () => L.spDay(state.pedidos ? Date.now() : Date.parse(AGORA_REF) + (Date.now() - state.clockStartReal) + state.clockOffsetMs);

// Token fictício do perfil demo (não é autenticação); os interruptores do painel simulam 401 e 403.
const tokenDemo = () => (state.mocks.sessaoInvalida ? 'expirado' : state.mocks.semContexto ? 'demo-sem-contexto' : `demo-${state.perfil}`);

// Serviço real (issue #24): mesma origem /api/pedidos/*; o servidor põe o token da sessão, que fica no cookie httpOnly.
// Mesma interface do mock ({status, body}); nunca cai para dados fictícios.
async function servicoReal(proxyPrefix, apiPrefix, naoEncontrado, method, pathAfterPrefix, { body, headers }) {
  const instance = `${apiPrefix}${pathAfterPrefix.split('?')[0]}`;
  try {
    const r = await fetch(`${proxyPrefix}${pathAfterPrefix}`, {
      method, cache: 'no-store', body: body === undefined ? undefined : JSON.stringify(body),
      headers: { Accept: 'application/json', ...(body !== undefined && { 'Content-Type': 'application/json' }), ...headers },
    });
    const b = r.status === 204 ? null : await r.json().catch(() => null);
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
      return { status: r.status, body: { ...b, instance, ...(cid && { correlationId: cid }), codigo: rawCodigo === 'ERR-AUTH-002' ? 'TOKEN_INVALIDO' : rawCodigo } };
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

function pedidosReal(method, url, opts) {
  return servicoReal('/api/pedidos', '/api/v1/pedidos', 'PEDIDO_NAO_ENCONTRADO', method, url.slice('/api/v1/pedidos'.length), opts);
}

function pedidosApi(method, url, { body, headers = {} } = {}) {
  if (state.pedidos) return pedidosReal(method, url, { body, headers });
  return delay(latency()).then(() => state.data.pedidosApi.request(method, url, {
    headers: { Authorization: `Bearer ${tokenDemo()}`, ...headers }, body: body === undefined ? undefined : JSON.stringify(body),
  }));
}

function problemaHtml(res, retry = true) {
  const pb = res.body || {};
  const inst = String(pb.instance || '');
  const msgs = inst.startsWith('/api/v1/mercado') ? MENSAGENS_MERCADO : MENSAGENS;
  const real = (state.pedidos && inst.startsWith('/api/v1/pedidos'))
    || (state.mercado && inst.startsWith('/api/v1/mercado'))
    || (state.negociacoes && inst.startsWith('/api/v1/negociacoes'));
  const msg = real && pb.detail ? pb.detail
    : ((inst.startsWith('/api/v1/negociacoes') && pb.detail) || msgs[pb.codigo] || pb.detail || 'Não foi possível concluir a operação.');
  const extra = real ? '' : pb.codigo === 'CONTEXTO_NAO_SELECIONADO' ? '<p class="muted small">Nesta demonstração não há seleção de empresa real: desligue “Empresa não selecionada” no painel demo.</p>'
    : pb.codigo === 'TOKEN_INVALIDO' ? '<p class="muted small">Nesta demonstração não há login: desligue “Sessão inválida” no painel demo.</p>' : '';
  return `<p><strong>Erro:</strong> ${esc(msg)}</p>${extra}${pb.correlationId ? `<p class="muted small">Código para o suporte: <code>${esc(pb.correlationId)}</code></p>` : ''}
    ${retry ? `<div class="row-actions"><button type="button" class="btn btn-secondary" data-retry>Tentar novamente</button></div>` : ''}`;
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
          : state.pedidos ? 'Nenhum pedido das suas ofertas ainda.' : 'Nenhum pedido das suas ofertas nesta demonstração.'}</p></div>`;
      return;
    }
    countEl.textContent = `Mostrando ${(page - 1) * SIZE + 1}–${(page - 1) * SIZE + items.length} de ${total} pedidos.`;
    el.innerHTML = tableWrap('Tabela de pedidos', `<table><caption class="sr-only">Pedidos (página ${page} de ${pages})</caption>
      <thead><tr><th scope="col">Pedido</th><th scope="col">Produto</th><th scope="col">Status</th>${comprador ? '' : '<th scope="col">Comprador</th>'}${verFornecedor ? '<th scope="col">Fornecedor</th>' : ''}<th scope="col" class="num">Valor total</th><th scope="col">Criado em</th><th scope="col">Negociação</th></tr></thead>
      <tbody>${items.map((p) => `<tr><th scope="row"><a href="/pedidos/${esc(p.pedidoId)}" data-link>Pedido ${esc(curto(p.pedidoId))}</a></th>
        <td>${p.produtoNome ? esc(p.produtoNome) : '<span class="ni">Não informado</span>'}</td>
        <td>${pedTag(p.status)}${comprador && p.status === 'VENDA_CONCLUIDA' ? ' <span class="small">Informe o destino</span>' : ''}</td>
        ${comprador ? '' : `<td>${p.compradorId ? idCurto(p.compradorId, 'comprador') : '<span class="muted">Sem comprador (temporário)</span>'}</td>`}
        ${verFornecedor ? `<td>${idCurto(p.fornecedorId, 'fornecedor')}</td>` : ''}
        <td class="num">${reais(Number(p.valorTotal || 0))}</td><td>${p.criadoEm ? L.formatDateTime(p.criadoEm) : '—'}</td>
        <td>${p.negociacaoId ? `<a href="/pedidos?negociacaoId=${esc(p.negociacaoId)}" data-link aria-label="Ver pedidos da negociação ${esc(p.negociacaoId)}">…${esc(curto(p.negociacaoId))}</a>` : '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table>`);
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
        state.pedidos && state.produtos && !state.data.produtos._realLoaded ? carregarCatalogoProdutos().then((r) => { if (r.ok) state.data.produtos._realLoaded = true; }) : Promise.resolve(),
      ]);
      const histList = hist.body?.items || hist.body?.itens || (Array.isArray(hist.body) ? hist.body : []);
      return det.status >= 400 ? det : hist.status >= 400 ? hist : { status: 200, body: { p: det.body, hist: histList } };
    }, render);
  }

  function render(el, { p, hist }) {
    const podeDestino = state.perfil === 'comprador' && p.status === 'VENDA_CONCLUIDA';
    // O rastreio real só abre para o comprador; pedido temporário ou cancelado não tem entrega.
    const entregaReal = state.logistica && state.perfil === 'comprador' && !['CRIADO', 'CANCELADO'].includes(p.status);
    const f = p.frete;
    const un = esc(UNIDADE[p.unidade] || p.unidade || '');
    const prodNome = p.produtoNome || state.data.produtos.find((x) => (x.produto_id ?? x.id) === p.produtoId)?.nome || p.produtoId || 'Produto';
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
            <div><dt>Valor unitário</dt><dd>${reais(Number(p.valorUnitario || 0))} / ${un}</dd></div>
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
            ${entregaReal ? '<div data-entrega-g5 aria-live="polite"><p class="muted small">Consultando a entrega no módulo de Logística…</p></div>' : ''}</section>
          <section class="card" aria-labelledby="env-t"><h2 id="env-t">Empresas e negociação</h2><dl class="summary">
            <div><dt>Comprador</dt><dd>${p.compradorId ? idCurto(p.compradorId, 'comprador') : `<span class="ni">${p.status === 'CANCELADO' ? 'Nenhum: a negociação fechou sem este pedido' : 'Sem comprador (temporário)'}</span>`}</dd></div>
            <div><dt>Fornecedor</dt><dd>${idCurto(p.fornecedorId, 'fornecedor')}</dd></div>
            <div><dt>Negociação</dt><dd><a href="/pedidos?negociacaoId=${esc(p.negociacaoId)}" data-link>…${esc(curto(p.negociacaoId))}</a></dd></div></dl>
            <p class="muted small">A API de pedidos devolve só os identificadores das empresas; os nomes dependem de outro serviço.</p></section>
        </aside>
      </div>`;
    if (podeDestino) bindDestino($('#dest-form', el));
    if (entregaReal) mostrarEntregaReal($('[data-entrega-g5]', el), p.pedidoId);
  }

  // Item 5 da issue #20: o pedido aponta para o rastreio real (ESP-LOG-001 API-11).
  function mostrarEntregaReal(slot, id) {
    LOG.lerEntregaDoPedido(id).then((e) => {
      if (!slot.isConnected) return;
      const [txt, tom] = LOG.STATUS_ENTREGA[e.status] || [e.status, 'neutral'];
      slot.innerHTML = `<p>Entrega no módulo de Logística: ${statusTag(txt, tom)}</p>
        <a class="btn btn-primary" href="/fretes/entregas/${esc(e.id)}" data-link>Acompanhar a entrega</a>`;
    }, (err) => { if (slot.isConnected) slot.innerHTML = `<p class="muted small">${esc(LOG.situacaoEntregaPedido(err))}</p>`; });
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
        toast(`Destino ${corpo.cidade}-${corpo.uf} enviado. O pedido agora aguarda a cotação de frete.`, 'success', !state.pedidos);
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
// Mercado (issue #5 / #24, ESP-MRC-001 v0.13): vitrine do produto, mercado do fornecedor e negociações do Mercado.
// Com state.mercado=true usa /api/mercado/*; sem ela, segue o mock em memória (public/js/mercado.js).
// =====================================================================
const fmt2 = (n) => {
  const c = Math.round(Number(n || 0) * 100);
  return `${c < 0 ? '-' : ''}${L.formatInt(Math.floor(Math.abs(c) / 100))},${String(Math.abs(c) % 100).padStart(2, '0')}`;
};
const catalogoMercado = () => {
  if (state.produtos && state.data?.produtos?._realLoaded) {
    return state.data.produtos.map((p) => ({ produtoId: String(p.produto_id ?? p.id).toLowerCase(), nome: p.nome, unidade: p.unidade }));
  }
  return PRODUTOS;
};
const prodMercado = (id) => {
  const low = String(id || '').toLowerCase();
  const realP = state.data?.produtos?.find((p) => String(p.produto_id ?? p.id).toLowerCase() === low);
  if (realP) return { produtoId: low, nome: realP.nome, unidade: realP.unidade };
  return produtoPorId(low);
};
const unLabel = (produtoId) => UNIDADE[prodMercado(produtoId)?.unidade] || '';
const unProd = (produtoId) => esc(unLabel(produtoId));
const qtdM = (q, produtoId) => `${fmt2(q)} ${unProd(produtoId)}`;
const pct = (p) => `${fmt2(p * 100)}%`;
const nomeProd = (id) => esc(prodMercado(id)?.nome || `Produto …${curto(id)}`);
const tenant = () => state.tenantId || (state.perfil === 'fornecedor' ? FORNECEDOR : COMPRADOR);
const nomeEmpresaExibicao = (id) => {
  if (state.tenantId && id === state.tenantId && state.legalName) return state.legalName;
  if (state.mercado || state.negociacoes) return `Empresa …${curto(id)}`;
  return nomeEmpresa(id);
};
const empresa = (id) => `${esc(nomeEmpresaExibicao(id))}${id === tenant() ? ' <span class="muted small">(sua empresa)</span>' : ''}`;
const origemTxt = (o) => (o ? `${esc(o.cidade)}-${esc(o.uf)}` : '—');
const MODO_TAG = { VENDA_DIRETA: ['Direta', 'info'], LEILAO_DIRETO: ['Leilão', 'warn'] };
const SIT_NEG_TAG = { ABERTA: ['Aberta', 'info'], CONCLUIDA: ['Concluída', 'ok'], SEM_ACORDO: ['Sem acordo', 'bad'] };
const SIT_SUG_TAG = { ABERTA: ['Aberta', 'info'], EM_FORMACAO: ['Em formação', 'warn'] };
const SIT_BAL_TOM = { SEM_DEMANDA: 'neutral', SEM_OFERTA: 'warn', OFERTA_SUFICIENTE: 'ok', DEMANDA_EXCEDENTE: 'warn' };
const tagDe = (mapa, k) => statusTag(...(mapa[k] || [k, 'neutral']));
const balTag = (s) => statusTag(SITUACOES_BALANCO[s] || s, SIT_BAL_TOM[s] || 'neutral');

function mercadoApi(method, url, { body, headers = {} } = {}) {
  if (state.mercado) return servicoReal('/api/mercado', '/api/v1/mercado', 'PRODUTO_NAO_ENCONTRADO', method, url, { body, headers });
  return delay(latency()).then(() => state.data.mercadoApi.request(method, `/api/v1/mercado${url}`, {
    headers: { Authorization: `Bearer ${tokenDemo()}`, ...headers }, body: body === undefined ? undefined : JSON.stringify(body),
  }));
}

function negociacaoApi(method, url, { body, headers = {} } = {}) {
  if (state.negociacoes) return servicoReal('/api/negociacoes', '/api/v1/negociacoes', 'NEGOCIACAO_NAO_ENCONTRADA', method, url, { body, headers });
  return delay(latency()).then(() => state.data.negociacaoApi.request(method, `/api/v1/negociacoes${url}`, {
    headers: { Authorization: `Bearer ${tokenDemo()}`, ...headers }, body: body === undefined ? undefined : JSON.stringify(body),
  }));
}

async function carregarDemandasComprador() {
  if (!state.demandas) return state.data.mercadoApi.demandasDoComprador(COMPRADOR);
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

// Mesma Idempotency-Key enquanto o corpo não muda: repetir após falha de comunicação não duplica.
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

// Erro de envio: 5xx repete o mesmo envio (mesma chave); erro de negócio oferece recarregar.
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
  const firstId = catalogoMercado()[0]?.produtoId || PRODUTOS[0].produtoId;
  const links = [['vitrine', 'Vitrine', `/mercado/produtos/${firstId}/ofertas`],
    ...(state.perfil === 'fornecedor' ? [['fornecedor', 'Mercado do fornecedor', '/mercado/fornecedor']] : []),
    ['negociacoes', 'Negociações do Mercado', '/mercado/negociacoes']];
  return `<nav aria-label="Seções do Mercado" class="row-actions subnav">${links.map(([k, t, h]) => `<a class="btn btn-sm ${k === atual ? 'btn-primary' : 'btn-secondary'}" href="${h}" data-link${k === atual ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
}

// ---------- Página 1: vitrine do produto (API-05, com API-06 e API-04 de apoio) ----------
export function mercadoVitrine(main, ctx) {
  const token = state.renderToken;
  const produtoId = ctx.params[0].toLowerCase();
  const comprador = state.perfil === 'comprador';
  const demandaId = comprador ? new URLSearchParams(location.search).get('demandaId') : null;
  let demandas = comprador && !state.demandas ? state.data.mercadoApi.demandasDoComprador(COMPRADOR) : [];
  const SIZE = 5;
  let page = 1;
  let demanda = null; // API-06, guardada só depois de uma resposta 200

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
          ${comprador ? `<div class="field"><label for="vit-dem">Sua demanda</label><select id="vit-dem"><option value="">Sem demanda (só consultar)</option>${demandas.map((d) => `<option value="${d.demandaId}"${d.demandaId === demandaId ? ' selected' : ''}>${nomeProd(d.produtoId)} · ${qtdM(d.quantidade, d.produtoId)}${d.prazo ? ` · até ${L.formatDate(d.prazo)}` : ''}${d.situacao === 'ABERTA' ? '' : ' (encerrada)'}</option>`).join('')}</select></div>` : ''}
        </form>
        ${comprador && !demandaId ? '<p class="note">Sem demanda selecionada, a vitrine não indica se a oferta é apta. Para negociar, escolha uma demanda sua deste produto ou <a href="/demandas/nova" data-link>crie uma nova demanda</a>.</p>' : ''}
      </section>
      ${demandaId ? '<div id="vit-ctx"></div>' : ''}
      <section class="card" aria-labelledby="vit-of-t"><h2 id="vit-of-t">Ofertas${produto ? ` de ${esc(produto.nome)}` : ''}</h2>
        <p id="vit-count" class="muted" aria-live="polite"></p><div id="vit-table"></div><nav id="vit-pag" aria-label="Paginação das ofertas"></nav></section>`;

    $('#vit-prod', main).addEventListener('change', (e) => {
      const d = demandas.find((x) => x.demandaId === demandaId);
      navigate(`/mercado/produtos/${e.target.value}/ofertas${d && d.produtoId === e.target.value ? `?demandaId=${d.demandaId}` : ''}`);
    });
    $('#vit-dem', main)?.addEventListener('change', (e) => {
      const d = demandas.find((x) => x.demandaId === e.target.value);
      navigate(d ? `/mercado/produtos/${d.produtoId}/ofertas?demandaId=${d.demandaId}` : `/mercado/produtos/${produtoId}/ofertas`);
    });
    if (demandaId) loadCtx();
    load();
  }

  async function carregarDemanda() {
    if (demanda) return { status: 200, body: demanda };
    const r = await mercadoApi('GET', `/demandas/${demandaId}`);
    if (r.status < 400) demanda = r.body;
    return r;
  }

  function loadCtx() {
    apiBlock($('#vit-ctx', main), 'demanda e balanço', async () => {
      const [d, b] = await Promise.all([carregarDemanda(), mercadoApi('GET', `/produtos/${produtoId}/balanco`)]);
      return d.status >= 400 ? d : b.status >= 400 ? b : { status: 200, body: { d: d.body, b: b.body } };
    }, (el, { d, b }) => {
      el.innerHTML = `<p class="note"><strong>Balanço do produto:</strong> ${balTag(b.situacao)} desde ${L.formatDateTime(b.situacaoDesde)} · oferta ${qtdM(b.ofertaTotal, produtoId)} · demanda ${qtdM(b.demandaTotal, produtoId)}${b.excessoDemanda ? ` · excesso de demanda ${qtdM(b.excessoDemanda, produtoId)}` : ''}</p>
        <section class="card" aria-labelledby="vit-dem-t"><h2 id="vit-dem-t">Sua demanda</h2><dl class="summary compact">
          <div><dt>Quantidade</dt><dd>${qtdM(d.quantidade, produtoId)}</dd></div>
          <div><dt>Saldo</dt><dd>${qtdM(d.saldo, produtoId)}</dd></div>
          <div><dt>Em negociação</dt><dd>${qtdM(d.emNegociacao, produtoId)}</dd></div>
          <div><dt>Saldo negociável</dt><dd>${qtdM(d.saldoNegociavel, produtoId)}</dd></div>
          <div><dt>Preço máximo</dt><dd>${d.precoMaximo != null ? `${reais(d.precoMaximo)} / ${unProd(produtoId)}` : 'Sem limite'}</dd></div>
          <div><dt>Destino</dt><dd>${local(d.destino)}</dd></div>
          <div><dt>Prazo</dt><dd>${d.prazo || d.prazoDesejado ? L.formatDate(d.prazo || d.prazoDesejado) : 'Não informado'}</dd></div>
          <div><dt>Situação</dt><dd>${d.situacao === 'ABERTA' ? statusTag('Aberta', 'info') : statusTag('Encerrada', 'neutral')}</dd></div></dl></section>`;
    });
  }

  function load() {
    const q = new URLSearchParams({ page, size: SIZE });
    if (demandaId) q.set('demandaId', demandaId);
    apiBlock($('#vit-table', main), 'ofertas', async () => {
      const r = await mercadoApi('GET', `/produtos/${produtoId}/ofertas?${q}`);
      if (r.status >= 400 || !demandaId) return r;
      const d = await carregarDemanda(); // o motivo de "não apta" e a janela A precisam da demanda
      return d.status >= 400 ? d : r;
    }, render);
  }

  function render(el, r) {
    const { items, total } = r;
    contagem($('#vit-count', main), r, 'ofertas, do menor para o maior preço');
    paginador($('#vit-pag', main), r, (n) => { page = n; load(); });
    if (!total) { el.innerHTML = '<div class="state state-empty"><p>Nenhuma oferta disponível deste produto no momento.</p></div>'; return; }
    const comApta = !!demandaId;
    el.innerHTML = tableWrap('Tabela de ofertas', `<table><caption class="sr-only">Ofertas de ${nomeProd(produtoId)} (página ${r.page})</caption>
      <thead><tr><th scope="col">Fornecedor</th><th scope="col" class="num">Preço unitário</th><th scope="col" class="num">Disponível</th><th scope="col">Origem</th>${comApta ? '<th scope="col">Para sua demanda</th><th scope="col">Ação</th>' : ''}</tr></thead>
      <tbody>${items.map((o) => `<tr><th scope="row">${empresa(o.fornecedorId)}</th><td class="num">${reais(o.precoUnitario)} / ${unProd(produtoId)}</td><td class="num">${qtdM(o.quantidadeDisponivel, produtoId)}</td><td>${origemTxt(o.origem)}</td>
        ${comApta ? `<td>${o.apta ? statusTag('Apta', 'ok') : `${statusTag('Não apta', 'bad')} <span class="small">${esc(motivoNaoApta(o, demanda, tenant()) || '')}</span>`}</td>
        <td>${o.apta ? `<button type="button" class="btn btn-primary btn-sm" data-negociar="${o.fornecimentoId}">Negociar<span class="sr-only"> com ${esc(nomeEmpresaExibicao(o.fornecedorId))}</span></button>` : '<span class="muted small">—</span>'}</td>` : ''}</tr>`).join('')}</tbody></table>`);
    $$('[data-negociar]', el).forEach((b) => b.addEventListener('click', () => abrirNegociacao(b, items.find((o) => o.fornecimentoId === b.dataset.negociar))));
  }

  // Janela A: abrir negociação direta (API-07).
  function abrirNegociacao(trigger, o) {
    const d = demanda;
    const un = unProd(produtoId);
    const limite = Math.min(d.saldoNegociavel, o.quantidadeDisponivel);
    const chaveDe = chaveIdempotente();
    let form = null;
    openDialog({
      title: 'Abrir negociação direta', returnFocus: trigger, initialFocus: '[name="quantidade"]',
      isDirty: () => !!form && form.isConnected && form.quantidade.value.trim() !== '',
      build(body, api) {
        body.innerHTML = `<div class="grid-2">
            <dl class="summary"><div><dt>Fornecedor</dt><dd>${empresa(o.fornecedorId)}</dd></div><div><dt>Preço da oferta</dt><dd>${reais(o.precoUnitario)} / ${un}</dd></div>
              <div><dt>Disponível</dt><dd>${qtdM(o.quantidadeDisponivel, produtoId)}</dd></div><div><dt>Origem</dt><dd>${origemTxt(o.origem)}</dd></div></dl>
            <dl class="summary"><div><dt>Sua demanda</dt><dd>${qtdM(d.quantidade, produtoId)}</dd></div><div><dt>Saldo negociável</dt><dd>${qtdM(d.saldoNegociavel, produtoId)}</dd></div>
              <div><dt>Preço máximo</dt><dd>${d.precoMaximo != null ? `${reais(d.precoMaximo)} / ${un}` : 'Sem limite'}</dd></div><div><dt>Destino</dt><dd>${local(d.destino)}</dd></div></dl></div>
          <form novalidate id="neg-form"><div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'quantidade', label: `Quantidade (${unLabel(produtoId)})`, hint: `Até ${qtdM(limite, produtoId)}: o menor entre o saldo negociável e o disponível da oferta. Pode ser menor que a demanda (atendimento parcial).`, attrs: 'inputmode="decimal" autocomplete="off"' })}
            <label class="check"><input type="checkbox" name="compraImediata"> Comprar pelo preço da oferta</label>
            <p class="hint">Fecha sem troca de propostas assim que o fornecedor confirmar a reserva de estoque.</p>
            <p class="note" id="neg-valor" aria-live="polite">Valor estimado: informe a quantidade.</p>
            <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div>
            <div class="row-actions sticky-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn btn-primary" data-submit>Abrir negociação</button></div>
          </form>`;
        form = $('#neg-form', body);
        const qEl = form.quantidade;
        qEl.addEventListener('input', () => {
          const r = lerQuantidade(qEl.value);
          $('#neg-valor', form).textContent = r.ok ? `Valor estimado: ${reais(valorDe(r.valor, o.precoUnitario))} (${fmt2(r.valor)} × ${reais(o.precoUnitario)})` : 'Valor estimado: informe a quantidade.';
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
          const corpo = { demandaId: d.demandaId, fornecimentoId: o.fornecimentoId, quantidade: r.valor, ...(form.compraImediata.checked ? { compraImediata: true } : {}) };
          const res = await ocupado($('[data-submit]', form), 'Abrindo…', () => mercadoApi('POST', '/negociacoes', { body: corpo, headers: { 'Idempotency-Key': chaveDe(corpo) } }));
          if (!res || !form.isConnected) return;
          if (res.status === 201) {
            api.close();
            toast(`Negociação direta aberta com ${nomeEmpresaExibicao(o.fornecedorId)}: ${fmt2(r.valor)} ${unLabel(produtoId)}${corpo.compraImediata ? ', compra pelo preço da oferta' : ''}.`, 'success', !state.mercado);
            navigate(`/mercado/negociacoes/${res.body.negociacaoId}`);
            return;
          }
          erroEnvio(sendErr, res, ['Recarregar a vitrine', () => { api.close(); demanda = null; loadCtx(); load(); }]);
        });
      },
    });
  }

  if (!state.produtos && !(comprador && state.demandas)) {
    iniciar();
    return;
  }
  main.innerHTML = '<div class="state state-loading" role="status"><span class="spinner" aria-hidden="true"></span> Carregando vitrine…</div>';
  Promise.all([
    state.produtos && !state.data.produtos._realLoaded ? carregarCatalogoProdutos() : Promise.resolve(),
    comprador && state.demandas ? carregarDemandasComprador().then((l) => { demandas = l; }) : Promise.resolve(),
  ]).then(() => {
    if (!isCurrent(token) || !main.isConnected) return;
    const prods = catalogoMercado();
    if (state.produtos && !prods.some((p) => p.produtoId === produtoId) && !demandaId && produtoId === PRODUTOS[0].produtoId) {
      const realFirst = prods.find((p) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.produtoId));
      if (realFirst) { navigate(`/mercado/produtos/${realFirst.produtoId}/ofertas`, { replace: true }); return; }
      if (state.mercado && !prods.length) {
        main.innerHTML = `${head('Vitrine do produto', 'Ofertas do produto do menor para o maior preço.')}${subnavMercado('vitrine')}
          <section class="card"><div class="state state-empty"><p>Nenhum produto cadastrado no catálogo ainda.</p><a class="btn btn-primary" href="/produtos" data-link>Ir para Produtos</a></div></section>`;
        return;
      }
    }
    iniciar();
  });
}

// ---------- Página 2: mercado do fornecedor (API-04 e API-10; janela B, API-11 a API-13) ----------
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
    <section class="card" aria-labelledby="mf-bal-t"><div class="card-head"><h2 id="mf-bal-t">Balanço do produto</h2><a class="btn-link" id="mf-vitrine" href="/mercado/produtos/${PRODUTOS[0].produtoId}/ofertas" data-link>Ver a vitrine deste produto</a></div>
      <form class="filters" aria-label="Produto do balanço"><div class="field"><label for="mf-prod">Produto</label><select id="mf-prod">${catalogoMercado().map((p) => `<option value="${p.produtoId}">${esc(p.nome)}</option>`).join('')}</select></div></form>
      <div id="mf-bal"></div>
      <p class="muted small">Só totais: nenhuma demanda nem comprador aparece.</p></section>`;

  function loadBal() {
    $('#mf-prod', main).value = ui.produtoId;
    $('#mf-vitrine', main).setAttribute('href', `/mercado/produtos/${ui.produtoId}/ofertas`);
    apiBlock($('#mf-bal', main), 'balanço', () => mercadoApi('GET', `/produtos/${ui.produtoId}/balanco`), (el, b) => {
      el.innerHTML = `<div class="kpi-grid">
        <div class="kpi"><h3>Oferta total</h3><p class="kpi-value small-value">${qtdM(b.ofertaTotal, b.produtoId)}</p></div>
        <div class="kpi"><h3>Demanda total</h3><p class="kpi-value small-value">${qtdM(b.demandaTotal, b.produtoId)}</p></div>
        <div class="kpi"><h3>Excesso de demanda</h3><p class="kpi-value small-value">${qtdM(b.excessoDemanda, b.produtoId)}</p></div>
        <div class="kpi"><h3>Situação</h3><p class="kpi-value small-value">${balTag(b.situacao)}</p><p class="kpi-var muted">desde ${L.formatDateTime(b.situacaoDesde)}</p></div></div>`;
    });
  }
  $('#mf-prod', main).addEventListener('change', (e) => { ui.produtoId = e.target.value; loadBal(); });

  function loadSug() {
    clearInterval(timer);
    apiBlock($('#mf-sug', main), 'sugestões de leilão', () => mercadoApi('GET', `/sugestoes-leilao?${new URLSearchParams({ page: ui.page, size: SIZE })}`), renderSug);
  }

  function renderSug(el, r) {
    const recebidaEm = Date.now();
    // Contagem a partir de "agora" e "janelaEncerraEm" da resposta, não do relógio do computador.
    const restante = (s) => Date.parse(s.janelaEncerraEm) - Date.parse(r.agora) - (Date.now() - recebidaEm);
    contagem($('#mf-count', main), r, 'sugestões');
    paginador($('#mf-pag', main), r, (n) => { ui.page = n; loadSug(); });
    if (!ui.produtoId) {
      const cat = catalogoMercado();
      ui.produtoId = r.items[0]?.produtoId || cat[0]?.produtoId || (state.produtos ? null : PRODUTOS[0].produtoId);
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
          <td>${s.duracaoLeilaoHoras} h${s.situacao === 'ABERTA' ? '<br><span class="small">padrão; o primeiro aceite pode mudar</span>' : ''}</td>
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
      // Fim da janela: recarrega sem presumir que o lote virou leilão.
      if (acabou) {
        clearInterval(timer);
        toast('A janela de adesão de um lote terminou. Lista recarregada: a sugestão pode ter virado leilão ou ter sido encerrada.', 'info', !state.mercado);
        loadSug();
      }
    }, 1000);
  }

  // Resposta de aceite ou alteração: CONVERTIDA mostra "Leilão criado" com o negociacaoId devolvido.
  function aposEnvio(s, mensagem) {
    if (s.situacao === 'CONVERTIDA') {
      const av = $('#mf-aviso', main);
      av.innerHTML = `<div class="card state state-success" role="status"><p><strong>Leilão criado:</strong> o lote de ${nomeProd(s.produtoId)} fechou e virou leilão, com duração de ${s.duracaoLeilaoHoras} h.</p>
        <div class="row-actions"><a class="btn btn-primary" href="/mercado/negociacoes/${esc(s.negociacaoId)}" data-link>Ver o leilão</a></div></div>`;
      av.focus();
    } else toast(mensagem, 'success', !state.mercado);
    loadSug();
    loadBal();
  }

  // Ofertas da empresa: vitrine (API-05) filtrada pelo tenant do token, percorrendo todas as páginas.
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

  // Janela B: aceitar sugestão (API-11).
  function abrirAceite(trigger, s) {
    const primeiro = s.situacao === 'ABERTA';
    const un = unLabel(s.produtoId);
    const chaveDe = chaveIdempotente();
    let form = null;
    openDialog({
      title: `Aceitar sugestão de leilão: ${prodMercado(s.produtoId)?.nome || ''}`, returnFocus: trigger,
      isDirty: () => !!form && form.isConnected && (form.quantidade.value.trim() !== '' || (form.duracaoLeilaoHoras?.value || '').trim() !== ''),
      build(body, api) {
        body.innerHTML = `<p>Excesso de demanda: <strong>${qtdM(s.excessoDemanda, s.produtoId)}</strong>. ${s.fornecedoresNoLote ? `No lote: ${qtdM(s.quantidadeNoLote, s.produtoId)} de ${s.fornecedoresNoLote} ${s.fornecedoresNoLote === 1 ? 'fornecedor' : 'fornecedores'}.` : 'Você será o primeiro do lote: a janela de adesão começa no seu aceite.'}</p><div id="ac-corpo"></div>`;
        apiBlock($('#ac-corpo', body), 'suas ofertas', () => minhasOfertas(s.produtoId), (el, ofertas) => {
          if (!ofertas.length) { el.innerHTML = '<div class="state state-empty"><p>Sua empresa não tem oferta com quantidade livre deste produto. Cadastre ou reponha a oferta na tela Fornecimentos.</p></div>'; return; }
          const opcoes = ofertas.map((o) => [o.fornecimentoId, `${o.origem.cidade}-${o.origem.uf} · ${reais(o.precoUnitario)}/${un} · livre ${fmt2(o.quantidadeDisponivel)} ${un}`]);
          el.innerHTML = `<form novalidate id="ac-form"><div class="form-summary" role="alert" hidden></div>
            ${field({ name: 'fornecimentoId', label: 'Sua oferta', options: ofertas.length > 1 ? [['', 'Selecione…'], ...opcoes] : opcoes })}
            ${field({ name: 'quantidade', label: `Quantidade para o lote (${un})`, hint: 'Até o disponível livre da oferta escolhida, com até 2 casas decimais.', attrs: 'inputmode="decimal" autocomplete="off"' })}
            ${primeiro ? field({ name: 'duracaoLeilaoHoras', label: 'Duração do leilão (horas)', required: false, hint: `Só no primeiro aceite. Número inteiro de 1 a 999.999. Vazio: vale o padrão de ${DURACAO_PADRAO_H} h.`, attrs: 'inputmode="numeric" autocomplete="off"' })
    : `<p class="note">Duração do leilão em vigor: <strong>${s.duracaoLeilaoHoras} h</strong>, definida no primeiro aceite.</p>`}
            <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div>
            <div class="row-actions sticky-actions"><button type="button" class="btn btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn btn-primary" data-submit>Entrar no lote</button></div></form>`;
          form = $('#ac-form', el);
          $('[data-cancel]', form).addEventListener('click', () => api.requestClose());
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const v = formValues(form);
            const o = ofertas.find((x) => x.fornecimentoId === v.fornecimentoId);
            const r = lerQuantidade(v.quantidade);
            const dur = (v.duracaoLeilaoHoras || '').trim();
            const erros = {};
            if (!o) erros.fornecimentoId = 'Selecione uma oferta sua.';
            if (!r.ok) erros.quantidade = r.erro;
            else if (o && r.valor > o.quantidadeDisponivel) erros.quantidade = `A quantidade passa do disponível livre da oferta (${fmt2(o.quantidadeDisponivel)}).`;
            if (dur && !(/^\d+$/.test(dur) && Number(dur) >= 1 && Number(dur) <= 999999)) erros.duracaoLeilaoHoras = 'Informe um número inteiro de horas, de 1 a 999.999, ou deixe vazio.';
            showErrors(form, erros, $('.form-summary', form));
            const sendErr = $('.send-error', form);
            sendErr.hidden = true;
            if (Object.keys(erros).length) return;
            // Opcional vazio não vai na requisição (nem como null).
            const corpo = { fornecimentoId: o.fornecimentoId, quantidade: r.valor, ...(primeiro && dur ? { duracaoLeilaoHoras: Number(dur) } : {}) };
            const res = await ocupado($('[data-submit]', form), 'Enviando…', () => mercadoApi('POST', `/sugestoes-leilao/${s.sugestaoId}/aceites`, { body: corpo, headers: { 'Idempotency-Key': chaveDe(corpo) } }));
            if (!res || !form.isConnected) return;
            if (res.status === 201) {
              api.close();
              aposEnvio(res.body, `Você entrou no lote com ${fmt2(r.valor)} ${un}. Duração do leilão: ${res.body.duracaoLeilaoHoras} h.`);
              return;
            }
            erroEnvio(sendErr, res, ['Recarregar a lista', () => { api.close(); loadSug(); }]);
          });
        });
      },
    });
  }

  // Alterar quantidade (API-12): até o disponível livre + a quantidade atual do aceite (RN-19).
  function abrirAlterar(trigger, s) {
    const minha = s.minhaParticipacao;
    const un = unLabel(s.produtoId);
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
            <p>Hoje você está no lote com <strong>${fmt2(minha.quantidade)} ${esc(un)}</strong> (${pct(minha.participacao)}).</p>
            ${field({ name: 'quantidade', label: `Nova quantidade (${un})`, value: fmt2(minha.quantidade), hint: `Até ${fmt2(limite)} ${esc(un)}: o disponível livre da oferta mais a quantidade atual.`, attrs: 'inputmode="decimal" autocomplete="off"' })}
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
              aposEnvio(res.body, `Quantidade no lote alterada para ${fmt2(r.valor)} ${un}.`);
              return;
            }
            erroEnvio(sendErr, res, ['Recarregar a lista', () => { api.close(); loadSug(); }]);
          });
        });
      },
    });
  }

  // Sair do lote (API-13, 204 sem corpo).
  async function sair(trigger, s) {
    const minha = s.minhaParticipacao;
    const ok = await confirmDiscard({
      title: 'Sair do lote?', discardLabel: 'Sair do lote', keepLabel: 'Continuar no lote',
      message: `Sua oferta de ${fmt2(minha.quantidade)} ${unLabel(s.produtoId)} sai do lote de ${prodMercado(s.produtoId)?.nome || 'produto'}. Se for o último aceite, a sugestão volta a ficar aberta ou é encerrada, se a demanda não passar mais da oferta.`,
    });
    if (!ok) return;
    const res = await ocupado(trigger, 'Saindo…', () => mercadoApi('DELETE', `/sugestoes-leilao/${s.sugestaoId}/aceites/${minha.fornecimentoId}`));
    if (!res) return;
    if (res.status === 204) toast(`Você saiu do lote de ${prodMercado(s.produtoId)?.nome || 'produto'}.`, 'success', !state.mercado);
    else toast(res.body?.detail || MENSAGENS_MERCADO[res.body?.codigo] || 'Não foi possível sair do lote.', 'error', !state.mercado);
    loadSug();
    loadBal();
  }

  if (state.produtos && !state.data.produtos._realLoaded) {
    carregarCatalogoProdutos().then(() => { if (isCurrent(token) && main.isConnected) loadSug(); });
  } else {
    loadSug();
  }
}

// ---------- Página 3: negociações do Mercado (API-08 e API-09) ----------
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
        state.produtos && !state.data.produtos._realLoaded ? carregarCatalogoProdutos() : Promise.resolve(),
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
          <td>${tagDe(SIT_NEG_TAG, n.situacao)}</td><td>${L.formatDateTime(n.criadaEm)}</td></tr>`).join('')}</tbody></table>`);
    });
  }
  $('#mn-modo', main).addEventListener('change', (e) => { ui.modo = e.target.value; ui.page = 1; load(); });
  $('#mn-sit', main).addEventListener('change', (e) => { ui.situacao = e.target.value; ui.page = 1; load(); });
  load();
}

// ---------- Negociação (issue #8): lista ----------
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
        state.produtos && !state.data.produtos._realLoaded ? carregarCatalogoProdutos() : Promise.resolve(),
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

// ---------- Negociação (issue #8): detalhe (esqueleto comum ao leilão e à venda direta) ----------
const RES_TOM = { CONFIRMADA: 'ok', PENDENTE: 'warn', RECUSADA: 'bad' };
const centavos = (v) => Math.round(v * 100);
// RN-09: o serviço já mascara os outros compradores como 'OCULTO'.
const quemLance = (id) => (state.perfil === 'comprador' && id === tenant() ? 'Você' : id === 'OCULTO' ? 'Outro comprador (oculto)' : esc(nomeEmpresaExibicao(id)));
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
  const linhas = [...lances].reverse().map((l) => {
    const melhor = n.melhorLance?.lanceId === l.lanceId;
    return `<tr${melhor ? ' class="is-selected"' : ''}><th scope="row">${l.sequencia}</th><td>${quemLance(l.compradorId)}${melhor ? ` ${statusTag(n.status === 'ENCERRADO' ? 'Vencedor' : 'Melhor lance', 'ok')}` : ''}</td>
      <td class="num">${reais(l.valor)}</td><td>${L.formatDateTime(l.criadoEm)}</td></tr>`;
  }).join('');
  const ofertas = n.ofertas.map((o) => `<tr><th scope="row">${empresa(o.fornecedorId)}</th>
    <td class="num">${qtdM(o.quantidade, n.produtoId)}<br><small class="muted">${reais(o.precoUnitario)} / ${unProd(n.produtoId)}</small></td>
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

// Só o que está em acoesPermitidas vira botão; o motivo é apenas explicação.
function acoesLeilao(n, demandasComprador = null) {
  if (n.status === 'ENCERRADO') return linkPedidos(n);
  if (!n.acoesPermitidas.includes('DAR_LANCE')) {
    const motivo = FINAIS.includes(n.status) ? '' : n.status === 'AGUARDANDO_RESERVAS' ? 'Os lances abrem quando os fornecedores confirmarem a reserva do estoque.'
      : n.ofertas.some((o) => o.fornecedorId === tenant()) ? 'Sua empresa fornece neste leilão, por isso não pode dar lances nele.'
        : state.perfil === 'fornecedor' ? 'Só compradores dão lances.' : '';
    return motivo ? `<p class="note">${motivo}</p>` : '';
  }
  const baseDemandas = demandasComprador ?? state.data.mercadoApi.demandasDoComprador(COMPRADOR);
  const demandas = baseDemandas.filter((d) => String(d.produtoId).toLowerCase() === String(n.produtoId).toLowerCase() && d.situacao === 'ABERTA');
  const inicial = demandas[0]?.demandaId ?? '';
  return `<form id="lance-form" novalidate>
    ${field({ name: 'demandaId', label: 'Demanda atendida', required: false, hint: dicaDemanda(inicial), value: inicial,
    options: [...demandas.map((d) => [d.demandaId, `${prodMercado(d.produtoId)?.nome || 'Produto'}, ${fmt2(d.quantidade)} ${unLabel(d.produtoId)}`]), ['', 'Sem demanda']] })}
    ${field({ name: 'valor', label: 'Seu lance (valor total pelo lote)', hint: 'Mínimo agora:', attrs: 'inputmode="decimal" autocomplete="off"' })}
    <div class="send-error state state-error" role="alert" tabindex="-1" hidden></div>
    <button type="submit" class="btn btn-primary btn-block" data-lance>Dar lance</button></form>`;
}

// Venda direta: preço por unidade do produto; "Você" é o escopo do perfil atual.
const UN_NOME = { KG: 'quilo', TON: 'tonelada', UN: 'unidade', CX: 'caixa', L: 'litro' };
const unNome = (produtoId) => UN_NOME[prodMercado(produtoId)?.unidade] || 'unidade';
const escopo = () => (state.perfil === 'fornecedor' ? 'SUPPLIER' : 'BUYER');
const parte = (autor) => (autor === escopo() ? 'Você' : autor === 'BUYER' ? 'Comprador' : 'Fornecedor');
const ESTOQUE_TAG = { PENDENTE: ['Aguardando reserva', 'warn'], CONFIRMADA: ['Confirmado', 'ok'], RECUSADA: ['Recusado', 'bad'] };

function etapasDireta(n) {
  const fim = FINAIS.includes(n.status);
  return `<ol class="stepper card" aria-label="Etapas da venda direta">
    ${passo('is-done', 1, 'Negociação aberta', L.formatDateTime(n.criadoEm))}
    ${passo(fim ? 'is-done' : 'is-current', 2, 'Propostas', `${n.totalPropostas} ${n.totalPropostas === 1 ? 'proposta' : 'propostas'}`)}
    ${passo(fim ? 'is-done' : '', 3, 'Fechamento', fim ? STATUS_NEG.VENDA_DIRETA[n.status] : 'Aguardando acordo')}</ol>`;
}

function diretaNegHtml(n, propostas) {
  const lista = [...propostas].sort((a, b) => a.sequencia - b.sequencia);
  const cards = lista.map((p, i) => {
    const atual = i === lista.length - 1;
    return `<li><article class="proposal${atual ? ' is-selected' : ''}" aria-labelledby="pp-${p.sequencia} pp-${p.sequencia}-n">
      <div class="proposal-head"><strong id="pp-${p.sequencia}">${parte(p.autor)}</strong><span class="muted small" id="pp-${p.sequencia}-n">Proposta ${p.sequencia}${i === 0 ? ' · preço anunciado' : ''}</span>${atual ? statusTag('Preço atual', 'info') : ''}</div>
      <dl class="proposal-data proposal-data-3">
        <div><dt>Preço por ${unNome(n.produtoId)}</dt><dd>${reais(p.precoUnitario)}</dd></div>
        <div><dt>Total (${qtdM(n.quantidade, n.produtoId)})</dt><dd>${reais(valorDe(n.quantidade, p.precoUnitario))}</dd></div>
        <div><dt>Enviada em</dt><dd>${L.formatDateTime(p.criadoEm)}</dd></div></dl></article></li>`;
  }).join('');
  return `<section class="card" id="neg-propostas" aria-labelledby="nd-p-t"><h2 id="nd-p-t">Propostas</h2><ol class="proposals">${cards}</ol></section>`;
}

function resumoDireta(n) {
  const un = unProd(n.produtoId);
  return `<dl class="summary">
    <div><dt>Preço anunciado</dt><dd>${reais(n.precoOferta)} / ${un}</dd></div>
    <div><dt>Preço atual</dt><dd>${reais(n.precoAtual)} / ${un}</dd></div>
    <div><dt>Total atual</dt><dd>${reais(valorDe(n.quantidade, n.precoAtual))}</dd></div>
    ${FINAIS.includes(n.status) || n.compraImediata ? '' : `<div><dt>Vez de</dt><dd>${parte(n.vez)}</dd></div>`}
    <div><dt>Estoque</dt><dd>${tagDe(ESTOQUE_TAG, n.reservaSituacao)}</dd></div></dl>`;
}

// Só o que está em acoesPermitidas vira botão; as notas apenas explicam.
function formDireta(n) {
  if (n.status === 'ENCERRADO') return linkPedidos(n);
  if (FINAIS.includes(n.status)) return '';
  const a = n.acoesPermitidas;
  const nota = n.compraImediata ? 'Compra pelo preço anunciado: fecha sozinha quando o estoque for reservado.'
    : n.vez !== escopo() ? 'Aguardando a outra parte.'
      : !a.includes('ACEITAR') && n.reservaSituacao === 'PENDENTE' ? 'Estoque ainda não confirmado: o aceite libera quando a reserva for confirmada.' : '';
  const notaHtml = nota ? `<p class="note">${nota}</p>` : '';
  if (!a.length) return notaHtml;
  // O erro de envio fica depois dos botões: Enter no campo envia a contraproposta, não o "Tentar novamente".
  return `<form id="direta-form" novalidate>
    ${a.includes('PROPOR') ? field({ name: 'preco', label: `Sua contraproposta (R$ por ${unNome(n.produtoId)})`, hint: `Até ${reais(n.precoOferta)}`, attrs: `inputmode="decimal" autocomplete="off" placeholder="${fmt2(n.precoAtual)}"` }) : ''}
    ${notaHtml}<div class="action-stack">
      ${a.includes('ACEITAR') ? '<button type="button" class="btn btn-primary btn-block" data-acao="aceitar">Aceitar preço atual</button>' : ''}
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
  let base = 0; // agora da resposta menos o relógio local: a contagem segue o relógio do serviço
  let chaveAcoes = null;
  let ultima = 0;
  let pediuFim = false;
  let demandasComprador = state.perfil === 'comprador' && !state.demandas ? state.data.mercadoApi.demandasDoComprador(COMPRADOR) : [];
  main.innerHTML = '<div id="neg-det"></div>';
  const root = $('#neg-det', main);
  // Só troca o HTML de uma região quando ele muda: o polling não derruba o foco nem o cursor do leitor de tela.
  const pintado = new WeakMap();
  const pintar = (sel, html) => {
    const el = $(sel, root);
    if (pintado.get(el) !== html) { pintado.set(el, html); el.innerHTML = html; }
  };

  async function buscar() {
    const [det] = await Promise.all([
      negociacaoApi('GET', `/${id}`),
      state.produtos && !state.data.produtos._realLoaded ? carregarCatalogoProdutos() : Promise.resolve(),
      state.perfil === 'comprador' && state.demandas && !demandasComprador._loaded
        ? carregarDemandasComprador().then((l) => { l._loaded = true; demandasComprador = l; })
        : Promise.resolve(),
    ]);
    if (det.status >= 400) return det;
    // shortcut: uma página de até 100 lances ou propostas; paginar se alguma negociação passar disso.
    const l = await negociacaoApi('GET', `/${id}/${det.body.modo === 'LEILAO_DIRETO' ? 'lances' : 'propostas'}?size=100`);
    return l.status >= 400 ? l : { status: 200, body: { n: det.body, itens: l.body.items || l.body.itens || [] } };
  }

  async function atualizar() {
    const minha = ++ultima;
    const r = await buscar();
    // shortcut: falha no polling mantém os últimos dados na tela; o próximo ciclo tenta de novo.
    const ok = minha === ultima && vivo() && r.status < 400;
    if (ok) aplicar(r.body);
    return ok;
  }

  // Depois de "Recarregar valores" bem-sucedido, o erro antigo some.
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
    if (c.expired && !pediuFim) { pediuFim = true; atualizar(); } // Review Focus 4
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
    // Review Focus 1: o formulário só é refeito quando status ou ações mudam; o polling não apaga o que foi digitado.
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
        toast(`Lance registrado: ${reais(res.body.valor)}.`, 'success', !state.negociacoes);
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
      if ($('[data-busy="1"]', f)) return; // uma ação por vez no formulário
      ultimaAcao = acao;
      sendErr.hidden = true;
      let corpo = {};
      if (acao === 'propostas') {
        const v = lerValor(f.elements.preco.value);
        // RN-23: acima do preço anunciado nem vai ao serviço (comparação em centavos).
        const erro = !v.ok ? v.erro : centavos(v.valor) > centavos(n.precoOferta) ? `A contraproposta não pode passar de ${reais(n.precoOferta)}, o preço anunciado.` : null;
        showErrors(f, erro ? { preco: erro } : {});
        if (erro) return;
        corpo = { precoUnitario: v.valor };
      }
      // A chave muda por ação e por rodada: a mesma contraproposta numa rodada futura é um envio novo.
      const res = await ocupado(btn, ESPERA[acao], () => negociacaoApi('POST', `/${id}/${acao}`, { body: corpo, headers: { 'Idempotency-Key': chave({ acao, apos: n.totalPropostas, ...corpo }) } }));
      if (!res) return;
      if (res.status < 300) {
        toast(acao === 'propostas' ? `Contraproposta enviada: ${reais(corpo.precoUnitario)} / ${unLabel(n.produtoId)}.` : acao === 'aceitar' ? 'Venda fechada pelo preço atual.' : 'Negociação recusada.', 'success', !state.negociacoes);
        atualizar();
        return;
      }
      if (f.isConnected) erroEnvio(sendErr, res, ['Recarregar valores', recarregar(f, 'preco')]);
    }
    // "Tentar novamente" (erro 5xx) não tem data-acao: repete a última ação.
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      enviar(e.submitter?.dataset.acao || ultimaAcao, e.submitter || $('[data-acao=propostas]', f));
    });
    const confirmar = {
      aceitar: () => confirmDiscard({ title: 'Aceitar o preço atual?', message: `A venda fecha por ${reais(n.precoAtual)} / ${unLabel(n.produtoId)}, total de ${reais(valorDe(n.quantidade, n.precoAtual))}. Depois do aceite não há mais propostas.`, discardLabel: 'Aceitar preço atual', keepLabel: 'Voltar', discardClass: 'btn-primary' }),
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

  // Polling a cada 5 s (sem WebSocket) e contagem a cada 1 s; os dois param ao sair da tela (Review Focus 2).
  const tick = setInterval(() => { if (n && !FINAIS.includes(n.status)) contar(); }, 1000);
  const poll = setInterval(() => { if (n && !FINAIS.includes(n.status)) atualizar(); }, 5000);
  ctx.onCleanup(() => { clearInterval(tick); clearInterval(poll); });

  // Decisão 3: logo após a abertura no Mercado a Negociação ainda pode responder 404; tenta de novo a cada 3 s, até 10 vezes.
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

const diretaHtml = (n) => `<div class="grid-2">
  <section class="card" aria-labelledby="nd-of-t"><h2 id="nd-of-t">Oferta e valores</h2><dl class="summary money">
    <div><dt>Fornecedor</dt><dd>${empresa(n.fornecedorId)}</dd></div>
    <div><dt>Oferta</dt><dd>${idCurto(n.fornecimentoId, 'oferta')}</dd></div>
    <div><dt>Quantidade</dt><dd>${qtdM(n.quantidadeTotal, n.produtoId)}</dd></div>
    <div><dt>Preço unitário</dt><dd>${reais(n.precoUnitario)} / ${unProd(n.produtoId)}</dd></div>
    <div class="total"><dt>Valor</dt><dd>${reais(n.valorReferencia)}</dd></div></dl></section>
  <section class="card" aria-labelledby="nd-ab-t"><h2 id="nd-ab-t">Abertura</h2><dl class="summary">
    <div><dt>Comprador</dt><dd>${empresa(n.compradorId)}</dd></div>
    <div><dt>Demanda</dt><dd>${idCurto(n.demandaId, 'demanda')}</dd></div>
    <div><dt>Compra imediata</dt><dd>${n.compraImediata ? 'Sim: fecha pelo preço da oferta quando a reserva de estoque for confirmada' : 'Não: segue com propostas na Negociação'}</dd></div>
    <div><dt>Aberta em</dt><dd>${L.formatDateTime(n.criadaEm)}</dd></div></dl></section></div>`;

const leilaoHtml = (n) => `<section class="card" aria-labelledby="nl-it-t"><h2 id="nl-it-t">Itens do lote</h2>${tableWrap('Itens do lote', `<table><caption class="sr-only">Itens do lote do leilão</caption>
    <thead><tr><th scope="col">Fornecedor</th><th scope="col" class="num">Quantidade</th><th scope="col" class="num">Preço unitário</th><th scope="col" class="num">Valor do item</th><th scope="col" class="num">Participação</th></tr></thead>
    <tbody>${n.itens.map((i) => `<tr><th scope="row">${empresa(i.fornecedorId)}</th><td class="num">${qtdM(i.quantidade, n.produtoId)}</td><td class="num">${reais(i.precoUnitario)}</td><td class="num">${reais(i.valorItem)}</td><td class="num">${pct(i.participacao)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><th scope="row">Total</th><td class="num">${qtdM(n.quantidadeTotal, n.produtoId)}</td><td></td><td class="num">${reais(n.valorReferencia)}</td><td></td></tr></tfoot></table>`)}</section>
  <div class="grid-2">
    <section class="card" aria-labelledby="nl-reg-t"><h2 id="nl-reg-t">Regras do leilão</h2><dl class="summary">
      <div><dt>Preço inicial</dt><dd>${reais(n.precoInicial)} / ${unProd(n.produtoId)}</dd></div>
      <div><dt>Incremento mínimo</dt><dd>${reais(n.incrementoMinimo)}</dd></div>
      <div><dt>Início</dt><dd>${L.formatDateTime(n.inicioEm)}</dd></div>
      <div><dt>Fim</dt><dd>${L.formatDateTime(n.fimEm)}</dd></div></dl></section>
    ${n.contextoProduto ? `<section class="card" aria-labelledby="nl-ctx-t"><h2 id="nl-ctx-t">Contexto do produto agora</h2><dl class="summary">
      <div><dt>Situação</dt><dd>${balTag(n.contextoProduto.situacao)} <span class="small">desde ${L.formatDateTime(n.contextoProduto.situacaoDesde)}</span></dd></div>
      <div><dt>Oferta total</dt><dd>${qtdM(n.contextoProduto.ofertaTotal, n.produtoId)}</dd></div>
      <div><dt>Demanda total</dt><dd>${qtdM(n.contextoProduto.demandaTotal, n.produtoId)}</dd></div>
      <div><dt>Excesso de demanda</dt><dd>${qtdM(n.contextoProduto.excessoDemanda, n.produtoId)}</dd></div></dl></section>` : ''}
  </div>`;

export function mercadoNegociacao(main, ctx) {
  const id = ctx.params[0].toLowerCase();
  main.innerHTML = '<div id="mn-det"></div>';
  apiBlock($('#mn-det', main), 'negociação', async () => {
    const [res] = await Promise.all([
      mercadoApi('GET', `/negociacoes/${id}`),
      state.produtos && !state.data.produtos._realLoaded ? carregarCatalogoProdutos() : Promise.resolve(),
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

export const PAGES = { dashboard, produtos, fornecimentos, demandas, demanda, negociacao, pedido, fretes, rastreamento, entregas, cotacoesFrete, comparacaoFrete, rankingFrete, frotaTransportadora, pedidos, pedidoDetalhe, mercadoVitrine, mercadoFornecedor, mercadoNegociacoes, mercadoNegociacao, negociacoes, negociacaoDetalhe };
export { outOfScope };
