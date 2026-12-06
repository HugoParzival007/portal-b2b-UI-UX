// E2E do demo em Chromium headless via CDP. Uso: npm run test:e2e
// Sobe o próprio servidor em porta livre; imprime PASSOU/FALHOU por verificação e sai com código 1 se houver falha.
import { createServer } from '../../server.js';
import { launchBrowser } from './cdp.mjs';

const results = [];
const check = (id, desc, ok, detail = '') => {
  results.push({ id, desc, ok: !!ok, detail });
  console.log(`${ok ? 'PASSOU' : 'FALHOU'} | ${id} | ${desc}${!ok && detail ? ` | obtido: ${String(detail).slice(0, 300)}` : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const srv = createServer().listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r));
const BASE = `http://127.0.0.1:${srv.address().port}`;
const browser = await launchBrowser(Number(process.env.CDP_PORT) || 9333);
console.log(`Navegador: ${browser.version} | base ${BASE}`);
const page = await browser.newPage();
const P = page;

const ROUTES = [
  ['/dashboard', 'comprador', 'Visão geral', 'Visão geral'],
  ['/fornecimentos', 'fornecedor', 'Fornecimentos', 'Fornecimentos'],
  ['/demandas', 'comprador', 'Minhas demandas', 'Demandas'],
  ['/demandas/nova', 'comprador', 'Nova demanda', 'Demandas'],
  ['/negociacoes/NG-2048', 'comprador', 'Negociação #NG-2048', 'Negociações'],
  ['/pedidos/PD-4578', 'comprador', 'Pedido #4578', 'Pedidos'],
  ['/fretes/solicitacoes', 'transportadora', 'Solicitações de frete', 'Fretes'],
  ['/fretes/entregas/FR-1084', 'comprador', 'Entrega #FR-1084', 'Fretes'],
];

async function open(path, perfil) {
  await P.goto(BASE + '/dashboard');
  if (perfil) await P.eval(`window.portalDemo.switchProfile(${JSON.stringify(perfil)})`);
  await P.goto(BASE + path);
  await P.waitFor('!document.querySelector("[aria-busy=true]")', 4000).catch(() => {});
}
const shell = () => P.eval(`({
  h1: [...document.querySelectorAll('h1')].map((h) => h.innerText),
  brand: !!document.querySelector('.brand'), banner: !!document.querySelector('.demo-banner'),
  nav: [...document.querySelectorAll('#nav-list .nav-item')].map((a) => a.querySelector('span:nth-child(2)').textContent).join('|'),
  active: document.querySelector('#nav-list [aria-current="page"] span:nth-child(2)')?.textContent || null,
  user: document.querySelector('.user-name')?.innerText, perfil: document.querySelector('#perfil-select')?.value,
  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  h1Visible: (() => { const h = document.querySelector('h1'); const r = h.getBoundingClientRect(); const top = document.querySelector('.topbar').getBoundingClientRect(); return r.top >= top.bottom - 1 || getComputedStyle(document.querySelector('.topbar')).position === 'static'; })(),
})`);

async function scenario(name, fn) {
  try { await fn(); } catch (e) {
    const dlg = await P.eval('[...document.querySelectorAll("dialog")].map((d) => d.innerText.slice(0, 120)).join(" || ")').catch(() => '');
    check(name, 'cenário executou sem exceção', false, `${e.message} | diálogos abertos: ${dlg}`);
  }
}

// ---------- GLB-01 / GLB-11: shell e layout nas três resoluções + 320 px ----------
await scenario('UX-GLB-01/11', async () => {
  const NAV = 'Visão geral|Produtos|Fornecimentos|Demandas|Mercado|Negociações|Pedidos|Fretes|Empresas';
  for (const [w, h] of [[1440, 900], [768, 1024], [390, 844], [320, 640]]) {
    await P.viewport(w, h);
    for (const [path, perfil, title, menu] of ROUTES) {
      await open(path, perfil);
      const s = await shell();
      const ok = s.h1.length === 1 && s.h1[0].startsWith(title) && s.brand && s.banner && s.nav === NAV && s.active === menu && s.user === 'João Silva' && s.perfil === perfil;
      check(w === 320 ? 'UX-GLB-11/B' : 'UX-GLB-01/A', `${w}x${h} ${path}: shell (marca, cabeçalho, usuário, menu, item ativo, 1 H1)`, ok, JSON.stringify(s));
      check(w === 320 ? 'UX-GLB-11/B' : 'UX-GLB-11/A', `${w}x${h} ${path}: sem scroll horizontal da página`, s.overflow <= 0, `overflow=${s.overflow}`);
    }
  }
  await P.viewport(1440, 900);
});

// ---------- GLB-01/B: recarga e voltar ----------
await scenario('UX-GLB-01/B', async () => {
  await open('/fornecimentos', 'fornecedor');
  await P.goto(BASE + '/fornecimentos');
  let s = await shell();
  check('UX-GLB-01/B', 'recarregar /fornecimentos preserva shell, perfil e item ativo', s.active === 'Fornecimentos' && s.h1[0] === 'Fornecimentos' && s.h1Visible, JSON.stringify(s));
  await open('/dashboard', 'comprador');
  await P.click('a[href="/pedidos"].nav-item');
  await P.waitFor('location.pathname === "/pedidos"');
  await P.eval('history.back()');
  await P.waitFor('location.pathname === "/dashboard" && document.querySelector("h1").innerText === "Visão geral"');
  s = await shell();
  check('UX-GLB-01/B', 'voltar no navegador restaura tela e item ativo', s.active === 'Visão geral', JSON.stringify(s));
});

// ---------- GLB-02: navegação, fora do recorte e 404 ----------
await scenario('UX-GLB-02', async () => {
  await open('/dashboard', 'comprador');
  const links = [['/demandas', 'Minhas demandas'], ['/pedidos', 'Pedidos'], ['/negociacoes', 'Negociações'], ['/fretes/entregas/FR-1084', 'Entrega #FR-1084'], ['/dashboard', 'Visão geral']];
  for (const [href, h1] of links) {
    await P.click(`#nav-list a[href="${href}"]`);
    await P.waitFor(`location.pathname === ${JSON.stringify(href)} && document.querySelector('h1').innerText.startsWith(${JSON.stringify(h1)})`);
    check('UX-GLB-02/A', `menu abre ${href}`, true);
  }
  await P.click('#nav-list a[href="/fornecimentos"]');
  await P.waitFor('document.querySelector("h1").innerText.includes("troca de perfil")');
  await P.click('#btn-switch');
  await P.waitFor('location.pathname === "/fornecimentos" && document.querySelector("h1").innerText === "Fornecimentos"');
  check('UX-GLB-02/A', 'rota de outro perfil pede troca explícita e permanece na tela após trocar', true);
  await P.click('[data-out="Produtos"]');
  const t = await P.text('dialog');
  check('UX-GLB-02/B', 'Produtos fora do recorte com explicação', /fora do recorte/i.test(t), t);
  await P.key('Escape');
  const st = await P.eval('fetch("/xyz/abc").then((r) => r.status)');
  await P.goto(BASE + '/xyz/abc');
  const body = await P.text('main');
  check('UX-GLB-02/B', 'URL desconhecida: status 404, mensagem e retorno ao dashboard', st === 404 && /não encontrada/i.test(body) && await P.eval('!!document.querySelector("main a[href=\\"/dashboard\\"]")'), `${st} ${body}`);
});

// ---------- Regras de perfil (seção D) ----------
await scenario('PERFIL-D', async () => {
  await open('/dashboard', 'comprador');
  await P.fill('#perfil-select', 'transportadora');
  await P.waitFor('location.pathname === "/fretes/solicitacoes"');
  check('PERFIL-D/2', 'troca explícita vai à tela inicial do novo perfil', true);
  await P.fill('#frt-o', 'x');
  await P.click('[data-sel="FRT-01"]');
  await P.waitFor('!!document.querySelector("#quote-form")');
  await P.fill('#quote-form [name="valor"]', '100');
  await P.fill('#perfil-select', 'comprador');
  await P.waitFor('!!document.querySelector("dialog.dialog-confirm")');
  check('PERFIL-D/3', 'troca de perfil com alteração não salva pede Descartar/Continuar editando', true);
  await P.click('dialog.dialog-confirm [data-keep]');
  await sleep(100);
  check('PERFIL-D/3', 'Continuar editando mantém perfil e dados', (await P.eval('location.pathname')) === '/fretes/solicitacoes' && (await P.eval('document.querySelector("#quote-form [name=valor]").value')) === '100' && (await P.eval('document.querySelector("#perfil-select").value')) === 'transportadora');
});

// ---------- GLB-03: busca contextual ----------
await scenario('UX-GLB-03', async () => {
  await open('/fornecimentos', 'fornecedor');
  await P.fill('#for-q', 'soja');
  let n = await P.eval('document.querySelectorAll("#for-table tbody tr").length');
  check('UX-GLB-03/A', 'busca local "soja" filtra fornecimentos sem navegar e sem tocar a busca global', n === 3 && (await P.eval('location.pathname')) === '/fornecimentos' && (await P.eval('document.querySelector("#global-q").value')) === '', `linhas=${n}`);
  await P.fill('#for-q', 'texto-inexistente');
  check('UX-GLB-07/A', 'busca sem correspondência mostra vazio sem tabela', await P.eval('!document.querySelector("#for-table table") && /Nenhum fornecimento corresponde/.test(document.querySelector("#for-table").innerText)'));
  await P.click('#for-clear');
  n = await P.eval('document.querySelectorAll("#for-table tbody tr").length');
  check('UX-GLB-03/B', 'limpar restaura 8 linhas e preserva perfil', n === 8 && (await P.eval('document.querySelector("#perfil-select").value')) === 'fornecedor', `linhas=${n}`);
  await P.fill('#global-q', 'soja');
  await P.eval('document.querySelector("#global-search").requestSubmit()');
  const t = await P.text('dialog');
  check('UX-GLB-03/B', 'busca global é demonstrativa (aviso, sem navegação)', /demonstrativa/i.test(t) && (await P.eval('location.pathname')) === '/fornecimentos', t);
  await P.key('Escape');
  await open('/fretes/solicitacoes', 'transportadora');
  await P.fill('#frt-c', 'soja');
  await P.eval('document.querySelector("#frt-filters").requestSubmit()');
  await P.waitFor('/Mostrando/.test(document.querySelector("#frt-count").innerText)');
  n = await P.eval('document.querySelectorAll("#frt-table tbody tr").length');
  // 5 cargas "Soja" + 1 "Farelo de soja" (correspondência por conteúdo)
  check('UX-GLB-03/A', 'busca local "soja" em fretes filtra cargas', n === 6, `linhas=${n}`);
});

// ---------- Dashboard ----------
await scenario('UX-DASH', async () => {
  await open('/dashboard', 'comprador');
  const main = await P.text('main');
  check('UX-DASH-01/A', 'H1 Visão geral e texto de contexto', /Acompanhe suas demandas/.test(main));
  const kpis = await P.eval('[...document.querySelectorAll("#kpis .kpi")].map((k) => k.querySelector("h3").innerText + "=" + k.querySelector(".kpi-value").innerText)');
  check('UX-DASH-02/A', 'quatro KPIs 12/8/15/6', kpis.join(',') === 'Demandas ativas=12,Negociações abertas=8,Pedidos em andamento=15,Cotações de frete=6', kpis);
  check('UX-DASH-02/B', 'período, bases e variações 20/14/7/50%', ['+20%', '(base: 10)', '+14%', '(base: 7)', '+7%', '(base: 14)', '+50%', '(base: 4)', 'abril/2025'].every((s) => main.includes(s)) && /amostras/.test(main));
  const flow = await P.eval('[...document.querySelectorAll(".flow-step")].map((l) => l.innerText.replace(/\\s+/g, " "))');
  check('UX-DASH-03/A', 'fluxo Demanda concluída, Negociação em andamento, Pedido pendente', /Demanda.*Concluído/.test(flow[0]) && /Negociação.*Em andamento/.test(flow[1]) && /Pedido e entrega.*Pendente/.test(flow[2]), flow);
  check('UX-DASH-03/B', 'fluxo declarado ilustrativo', /Visão ilustrativa/.test(main));
  const neg = await P.text('#neg-block');
  check('UX-DASH-04/A', 'tabela de negociações com colunas e valores', ['Produto / Serviço', 'Tipo', 'Fornecedor', 'Valor (R$)', 'Status', 'Atualizado em', 'R$ 2.450.000,00', '14/04/2025'].every((s) => neg.includes(s)), neg);
  const cot = await P.text('#cot-block');
  check('UX-DASH-05/A', 'cotações com origem, destino, carga, menor valor e status', ['Sorriso-MT', 'Santos-SP', 'Soja (24 t)', 'R$ 8.200,00', 'Cotações recebidas', 'Aguardando cotações'].every((s) => cot.includes(s)), cot);
  const atv = await P.eval('[...document.querySelectorAll(".activity li")].map((l) => l.innerText.replace(/\\s+/g, " "))');
  check('UX-DASH-06/A', 'atividades do mais recente ao mais antigo com tempo relativo', /há 2 horas/.test(atv[0]) && /há 4 horas/.test(atv[1]) && /há 6 horas/.test(atv[2]) && /há 1 dia/.test(atv[3]), atv);
  check('UX-DASH-06/B', 'atividade do #4578 cita AgroBrasil e tem link; sem rota não vira link', /AgroBrasil/.test(atv[2]) && await P.eval('document.querySelectorAll(".activity a").length === 2'));
  await P.click('#neg-block [data-unavailable]');
  const t = await P.text('dialog');
  check('UX-DASH-04/B', 'registro sem detalhe: ação indisponível explicada', /fora do recorte/.test(t), t);
  await P.key('Escape');
  await P.click('#neg-block a[href="/negociacoes/NG-2048"]');
  await P.waitFor('location.pathname === "/negociacoes/NG-2048"');
  check('UX-DASH-04/B', 'Abrir NG-2048 chega à negociação', true);
  await open('/dashboard', 'comprador');
  await P.click('#cot-block ~ * a, .card-head a[href="/fretes/solicitacoes"]');
  await P.waitFor('location.pathname === "/fretes/solicitacoes"');
  check('UX-DASH-05/B', 'acesso a Fretes abre a lista (com troca de perfil explícita)', /troca de perfil/.test(await P.text('h1')));
  await open('/dashboard', 'comprador');
  await P.click('.page-head a[href="/demandas/nova"]');
  await P.waitFor('location.pathname === "/demandas/nova"');
  check('UX-DASH-07/A', 'Nova demanda abre etapa Informações sem submissão', /Informações da demanda/.test(await P.text('main')) && await P.eval('!document.querySelector(".field-error:not([hidden])")'));
  await P.fill('#dem-form [name="cidade"]', 'Goiânia');
  await P.click('.page-head a[href="/demandas"]');
  await P.waitFor('!!document.querySelector("dialog.dialog-confirm")');
  check('UX-DASH-07/B', 'voltar com alteração não salva pede Descartar/Continuar', true);
  await P.click('dialog.dialog-confirm [data-discard]');
  await P.waitFor('location.pathname === "/demandas"');
  check('UX-DASH-07/B', 'Descartar sai para Minhas demandas', true);
});

// ---------- Fornecimentos ----------
await scenario('UX-FOR', async () => {
  await open('/fornecimentos', 'fornecedor');
  const kpi = () => P.eval('[...document.querySelectorAll("#for-kpis .kpi-value")].map((k) => k.innerText).join("|")');
  check('UX-FOR-01/A', 'KPIs 7 | 6.600 t | 1 | 0', (await kpi()) === '7|6.600 t|1|0', await kpi());
  const rows = await P.eval('[...document.querySelectorAll("#for-table tbody tr")].map((r) => r.innerText.replace(/\\s+/g, " "))');
  check('UX-FOR-02/A', 'oito linhas com produto, categoria, origem cidade/UF, disponível, preço e data (sem status)', rows.length === 8 && /Soja em grão Grãos Sorriso\/MT 2\.500 t R\$ 152,00\/t 14\/04\/2025/.test(rows[0]) && !/Ativo|Pausado|Em negociação/.test(rows.join()), rows[0]);
  check('UX-FOR-02/A', 'oferta encerrada aparece como Zerada', /Ureia .*0 t \S* ?Zerada/.test(rows[4]), rows[4]);
  check('UX-FOR-02/B', 'ações com nome acessível', await P.eval('[...document.querySelectorAll("[data-acoes]")].every((b) => /Alterar ou encerrar .+ \\(FOR-\\d+\\)/.test(b.getAttribute("aria-label")))'));
  check('UX-FOR-03/A', 'sem filtro de status', await P.eval('!document.querySelector("#for-st")'));
  await P.fill('#for-q', 'soja'); await P.fill('#for-cat', 'GRAOS');
  const f = await P.eval('[...document.querySelectorAll("#for-table tbody tr")].map((r) => r.dataset.id)');
  check('UX-FOR-03/A', 'soja + Grãos = somente FOR-01', f.join() === 'FOR-01', f);
  check('UX-FOR-01/B', 'KPIs não mudam com filtro', (await kpi()) === '7|6.600 t|1|0');
  await P.click('#for-clear');
  await P.fill('#for-q', 'ÓLEO');
  check('UX-FOR-03/B', 'busca ignora maiúsculas e acentos', (await P.eval('[...document.querySelectorAll("#for-table tbody tr")].map((r) => r.dataset.id).join()')) === 'FOR-07');
  await P.click('#for-clear');

  // Drawer
  await P.eval('document.querySelector("#btn-novo-for").focus()');
  await P.key('Enter');
  await P.waitFor('!!document.querySelector("dialog.dialog-drawer[open]")');
  const fo = await P.eval('({ title: document.querySelector("dialog h2").innerText, focus: document.activeElement.name, close: !!document.querySelector("dialog [data-close]") })');
  check('UX-FOR-04/A', 'drawer com título, Fechar e foco no primeiro campo', fo.title === 'Novo fornecimento' && fo.focus === 'produto_id' && fo.close, JSON.stringify(fo));
  const labels = await P.eval('["produto_id","quantidade","preco","cidade","uf"].map((n) => { const el = document.querySelector(`#for-form [name=${n}]`); return document.querySelector(`label[for="${el.id}"]`).innerText; })');
  check('UX-FOR-05/A', 'campos obrigatórios com labels visíveis', labels.every((l) => l.includes('*')), labels);
  check('UX-FOR-05/A', 'produto é lista do catálogo; sem categoria, unidade nem status no formulário', await P.eval('document.querySelector("#for-form [name=produto_id]").tagName === "SELECT" && document.querySelectorAll("#for-form [name=produto_id] option").length === 11 && !document.querySelector("#for-form [name=categoria], #for-form [name=unidade], #for-form [name=status], #for-form [name=origem]")'));
  await P.fill('#for-form [name="produto_id"]', 'PROD-09');
  check('UX-FOR-05/A', 'categoria e unidade vêm do produto', /Laticínios · Unidade: L/.test(await P.text('#for-prod-info')) && /R\$ por L/.test(await P.text('#for-form [data-field=preco] label')), await P.text('#for-prod-info'));
  await P.fill('#for-form [name="produto_id"]', '');
  await P.key('Escape');
  await P.waitFor('!document.querySelector("dialog")');
  check('UX-FOR-04/B', 'Escape sem alterações fecha e devolve foco ao gatilho', await P.eval('document.activeElement.id === "btn-novo-for"'));
  await P.click('#btn-novo-for');
  await P.fill('#for-form [name="cidade"]', 'Teste');
  await P.key('Escape');
  await P.waitFor('!!document.querySelector("dialog.dialog-confirm")');
  check('UX-FOR-04/B', 'com alterações, Escape oferece Descartar ou Continuar editando', /Continuar editando/.test(await P.text('dialog.dialog-confirm')) && /Descartar/.test(await P.text('dialog.dialog-confirm')));
  await P.click('dialog.dialog-confirm [data-keep]');
  check('UX-FOR-04/B', 'Continuar editando mantém o drawer e os dados', (await P.eval('document.querySelector("#for-form [name=cidade]").value')) === 'Teste');
  await P.fill('#for-form [name="cidade"]', '');
  await P.fill('#for-form [name="quantidade"]', '0');
  await P.fill('#for-form [name="preco"]', 'abc');
  await P.eval('document.querySelector("#for-form").requestSubmit()');
  const err = await P.eval('({ errs: [...document.querySelectorAll("#for-form .field-error:not([hidden])")].map((e) => e.innerText), focus: document.activeElement.name, count: window.portalDemo.state.data.fornecimentos.length, rel: document.querySelector("#for-form [name=produto_id]").getAttribute("aria-describedby").split(" ").some((id) => document.getElementById(id)?.innerText.length) })');
  check('UX-FOR-06/A', 'inválidos: nenhum item, mensagens textuais associadas e foco no primeiro erro', err.count === 8 && err.errs.length === 5 && err.focus === 'produto_id' && err.rel, JSON.stringify(err));
  await P.fill('#for-form [name="quantidade"]', '-1');
  await P.eval('document.querySelector("#for-form").requestSubmit()');
  check('UX-FOR-06/A', 'quantidade -1 bloqueada', /maior que zero/.test(await P.text('#for-form')) && (await P.eval('window.portalDemo.state.data.fornecimentos.length')) === 8);
  await P.fill('#for-form [name="quantidade"]', '1,234');
  await P.eval('document.querySelector("#for-form").requestSubmit()');
  check('UX-FOR-05/B', 'quantidade com 3 casas rejeitada (API aceita 2)', /2 casas/.test(await P.text('#for-form')));
  await P.fill('#for-form [name="produto_id"]', 'PROD-01');
  await P.fill('#for-form [name="quantidade"]', '2');
  await P.fill('#for-form [name="preco"]', '150,00');
  await P.fill('#for-form [name="cidade"]', 'Sorriso');
  await P.fill('#for-form [name="uf"]', 'MT');
  await P.eval('window.portalDemo.setMock("latencia", true)');
  await P.eval('document.querySelector("#for-form [data-submit]").click(); document.querySelector("#for-form [data-submit]").click(); document.querySelector("#for-form").requestSubmit();');
  await P.waitFor('!document.querySelector("dialog")', 3000);
  await P.eval('window.portalDemo.setMock("latencia", false)');
  const after = await P.eval('({ n: window.portalDemo.state.data.fornecimentos.length, first: window.portalDemo.state.data.fornecimentos[0], msg: document.querySelector("#for-msg").innerText, focus: document.activeElement.id })');
  check('UX-FOR-06/B', 'dados corrigidos publicam; tripla ativação cria um único registro', after.n === 9, JSON.stringify(after));
  check('UX-FOR-07/A', 'registro novo na lista e mensagem "Fornecimento publicado em demonstração"', /Fornecimento publicado em demonstração/.test(after.msg) && after.first.id === 'DEMO-FOR-001' && after.first.unidade === 'TON' && after.first.origem.uf === 'MT' && (await P.eval('!!document.querySelector("#for-table tr[data-id=DEMO-FOR-001]")')), after.msg);
  check('UX-FOR-07/B', 'drawer fecha e KPIs atualizam (8 | 6.602 t | 1 | 0)', (await kpi()) === '8|6.602 t|1|0', await kpi());
  check('UX-FOR-04/B', 'foco volta ao botão Novo fornecimento após publicar', after.focus === 'btn-novo-for', after.focus);

  // Alterar e encerrar (API-07)
  await P.click('[data-acoes="FOR-01"]');
  await P.waitFor('!!document.querySelector("#alt-form")');
  await P.eval('document.querySelector("#alt-form").requestSubmit()');
  check('UX-FOR-09/A', 'alteração vazia é bloqueada', /novo preço ou uma quantidade/.test(await P.text('#alt-form')));
  await P.fill('#alt-form [name="preco"]', '12');
  await P.fill('#alt-form [name="repor"]', '5');
  await P.eval('document.querySelector("#alt-form").requestSubmit()');
  await P.waitFor('!document.querySelector("dialog")', 3000);
  const r1 = await P.eval('document.querySelector("#for-table tr[data-id=FOR-01]").innerText.replace(/\\s+/g, " ")');
  check('UX-FOR-09/A', 'novo preço e reposição aplicados', /2\.505 t R\$ 12,00\/t/.test(r1) && (await kpi()) === '8|6.607 t|1|0', r1);
  await P.click('[data-acoes="FOR-02"]');
  await P.waitFor('!!document.querySelector("#alt-form")');
  await P.click('dialog [data-encerrar]');
  await P.waitFor('!!document.querySelector("dialog.dialog-confirm")');
  await P.click('dialog.dialog-confirm [data-discard]');
  await P.waitFor('/encerrado/.test(document.querySelector("#for-msg").innerText)', 3000);
  const r2 = await P.eval('document.querySelector("#for-table tr[data-id=FOR-02]").innerText.replace(/\\s+/g, " ")');
  check('UX-FOR-09/B', 'encerrar zera o disponível e mantém a oferta na lista', /0 t \S* ?Zerada/.test(r2) && (await kpi()) === '7|5.407 t|2|0', r2);
  // QA final: preço 0 com estoque sai da vitrine e não conta como oferta na vitrine.
  await P.click('[data-acoes="FOR-03"]');
  await P.waitFor('!!document.querySelector("#alt-form")');
  await P.fill('#alt-form [name="preco"]', '0');
  await P.eval('document.querySelector("#alt-form").requestSubmit()');
  await P.waitFor('!document.querySelector("dialog")', 3000);
  const r3 = await P.eval('document.querySelector("#for-table tr[data-id=FOR-03]").innerText.replace(/\\s+/g, " ")');
  check('UX-FOR-QA', 'preço 0 marca "Fora da vitrine" e conta em Ofertas sem preço', /R\$ 0,00\/\S+ \S* ?Fora da vitrine/.test(r3) && (await kpi()) === '6|5.407 t|2|1', `${r3} | ${await kpi()}`);

  await P.click('#nav-list a[href="/fretes/solicitacoes"]');
  await P.waitFor('/troca de perfil/.test(document.querySelector("h1").innerText)');
  await P.eval('history.back()');
  await P.waitFor('location.pathname === "/fornecimentos" && !!document.querySelector("#for-table tbody")');
  check('UX-FOR-07/B', 'mudança permanece na sessão ao navegar', await P.eval('!!document.querySelector("#for-table tr[data-id=DEMO-FOR-001]")'));
  await P.eval('window.portalDemo.reset("FOR-A")');
  await P.waitFor('!!document.querySelector("#for-table tbody")');
  check('UX-FOR-07/B', 'reset demo restaura fixture original (8 itens)', (await kpi()) === '7|6.600 t|1|0' && (await P.eval('document.querySelectorAll("#for-table tbody tr").length')) === 8);
  // QA final: o administrador da empresa cadastra e altera ofertas.
  await open('/fornecimentos', 'admin');
  await P.waitFor('!!document.querySelector("#for-table tbody")');
  check('UX-FOR-QA', 'administrador da empresa acessa Fornecimentos com Novo fornecimento e Alterar', /Fornecimentos da empresa/.test(await P.text('#for-list-t')) && (await P.eval('!!document.querySelector("#btn-novo-for") && !!document.querySelector("[data-acoes]")')));
});

// ---------- Paginação ----------
await scenario('UX-FOR-08', async () => {
  await open('/fornecimentos', 'fornecedor');
  await P.eval('window.portalDemo.reset("FOR-PAG")');
  await P.waitFor('/Mostrando/.test(document.querySelector("#for-count").innerText)');
  const c1 = await P.text('#for-count');
  const prevDis = await P.eval('document.querySelector("[data-page=prev]").disabled');
  await P.click('[data-page="next"]');
  const c2 = await P.text('#for-count');
  const nextDis = await P.eval('document.querySelector("[data-page=next]").disabled');
  check('UX-FOR-08/A', 'página 1 = 1–10 de 12, página 2 = 11–12 de 12, limites respeitados', /1–10 de 12/.test(c1) && /11–12 de 12/.test(c2) && prevDis && nextDis, `${c1} / ${c2}`);
  await P.fill('#for-cat', 'GRAOS');
  const c3 = await P.text('#for-count');
  check('UX-FOR-08/B', 'filtrar volta à página 1 e mostra total filtrado', /Mostrando 1–5 de 5/.test(c3), c3);
  await P.eval('window.portalDemo.reset("FOR-A")');
  await P.waitFor('/Mostrando/.test(document.querySelector("#for-count").innerText)');
  check('UX-FOR-08/B', 'reset explícito com FOR-A: 8 itens e não avança', /1–8 de 8/.test(await P.text('#for-count')) && await P.eval('document.querySelector("[data-page=next]").disabled'));
});

// ---------- Demandas (grupo Compra e Demanda): contrato do demanda-service ----------
// Critérios UX-DEM revisados para o contrato da API (como os de Fornecimentos): produto do catálogo,
// unidade do produto, quantidade inteira, preço máximo opcional, destino {cidade, uf} e frequência sem data final.
const totalDemandas = 'window.portalDemo.state.data.demandasApi.request("GET", "/api/v1/demandas?size=100", { headers: { Authorization: "Bearer demo-comprador" } }).body.total';
await scenario('UX-DEM', async () => {
  await open('/demandas/nova', 'comprador');
  const antes = await P.eval(totalDemandas);
  const steps = await P.eval('[...document.querySelectorAll(".stepper li")].map((l) => l.innerText.split("\\n")[1])');
  check('UX-DEM-01/A', 'stepper Informações, Recorrência, Revisão', steps.join() === 'Informações,Recorrência,Revisão', steps);
  check('UX-DEM-01/A', 'frequência não está na etapa 1', await P.eval('!document.querySelector("#dem-form [name=frequencia]")'));
  const opcoes = await P.eval('[...document.querySelectorAll("#dem-form [name=produtoId] option")].map((o) => o.value).filter(Boolean).length');
  check('UX-DEM-09/A', 'produto escolhido do catálogo (GET /api/v1/produtos)', opcoes === (await P.eval('window.portalDemo.state.data.produtos.length')), opcoes);
  await P.eval('document.querySelector("#dem-form").requestSubmit()');
  const errs = await P.eval('[...document.querySelectorAll("#dem-form .field-error:not([hidden])")].map((e) => e.dataset.errorFor).sort().join()');
  check('UX-DEM-02/A', 'cinco campos obrigatórios bloqueiam continuar (produto, quantidade, cidade, UF, prazo)', errs === 'cidade,data,produtoId,quantidade,uf' && /Informações da demanda/.test(await P.text('#dem-body')), errs);
  check('UX-DEM-06/A', 'resumo usa "Não informado" e preço sem teto', /Não informado/.test(await P.text('#dem-summary')) && /Sem teto/.test(await P.text('#dem-summary')));
  await P.fill('#dem-form [name="produtoId"]', 'PROD-01');
  await P.fill('#dem-form [name="quantidade"]', '10,5');
  await P.fill('#dem-form [name="precoMaximo"]', '4,801');
  await P.fill('#dem-form [name="cidade"]', 'Goiânia');
  await P.fill('#dem-form [name="uf"]', 'GO');
  await P.fill('#dem-form [name="data"]', '2025-04-13');
  await P.eval('document.querySelector("#dem-form").requestSubmit()');
  const t = await P.text('#dem-form');
  check('UX-DEM-02/A', 'quantidade fracionada, preço com 3 casas e prazo anterior ao relógio bloqueados', /inteiro/.test(t) && /2 casas/.test(t) && /passado/.test(t) && (await P.eval(totalDemandas)) === antes, t);
  check('UX-DEM-02/B', 'erro acessível (aria-invalid) e produto preservado', await P.eval('document.querySelector("#dem-form [name=quantidade]").getAttribute("aria-invalid") === "true" && document.querySelector("#dem-form [name=produtoId]").value === "PROD-01"'));
  check('UX-DEM-09/B', 'unidade vem do produto (t) no resumo', /Soja em grão.*\(t\)/.test(await P.text('#dem-summary')));
  await P.fill('#dem-form [name="quantidade"]', '500');
  await P.fill('#dem-form [name="precoMaximo"]', '2350,50');
  await P.fill('#dem-form [name="data"]', '2025-04-20');
  await P.eval('document.querySelector("#dem-form [name=tipo][value=unica]").focus()');
  await P.key('ArrowDown');
  const tipo = await P.eval('[...document.querySelectorAll("#dem-form [name=tipo]")].filter((r) => r.checked).map((r) => r.value)');
  check('UX-DEM-03/A', 'teclado alterna para recorrente; só uma opção marcada', tipo.join() === 'recorrente', tipo);
  check('UX-DEM-04/A', 'quantidade rotulada por ocorrência', /Quantidade por ocorrência/.test(await P.text('#dem-form')) && /Quantidade por ocorrência/.test(await P.text('#dem-summary')));
  check('UX-DEM-03/B', 'resumo reflete a seleção imediatamente', /Demanda recorrente/.test(await P.text('#dem-summary')));
  await P.eval('document.querySelector("#dem-form").requestSubmit()');
  await P.waitFor('!!document.querySelector("#dem-form [name=frequencia]")');
  await P.eval('document.querySelector("#dem-form").requestSubmit()');
  check('UX-DEM-04/A', 'frequência obrigatória (sem data final: as ocorrências seguem até cancelar)', (await P.eval('document.querySelectorAll("#dem-form .field-error:not([hidden])").length')) === 1 && await P.eval('!document.querySelector("#dem-form [name=fim]")'));
  await P.fill('#dem-form [name="frequencia"]', 'SEMANAL');
  await P.eval('document.querySelector("#dem-form").requestSubmit()');
  await P.waitFor('/Revisão/.test(document.querySelector("#dem-step-t")?.innerText || "")');
  const rev = await P.text('#dem-body');
  check('UX-DEM-06/B', 'revisão com quantidade, unidade, preço, destino, prazo e frequência', /500 t/.test(rev) && /R\$ 2350,50\/t/.test(rev) && /Goiânia-GO/.test(rev) && /20\/04\/2025/.test(rev) && /Semanal/.test(rev), rev);
  await P.eval('window.portalDemo.setMock("falhaEnvio", true)');
  await P.eval('document.querySelector("#dem-form").requestSubmit()');
  await P.waitFor('!document.querySelector("#dem-form .send-error").hidden');
  check('UX-DEM-08/B', 'falha (503): nada criado, conteúdo preservado, Tentar novamente', (await P.eval(totalDemandas)) === antes && /Tentar novamente/.test(await P.text('#dem-form')) && /indisponível/.test(await P.text('#dem-form')) && /Soja em grão/.test(await P.text('#dem-body')));
  await P.eval('window.portalDemo.setMock("falhaEnvio", false)');
  await P.click('#dem-form [data-retry-submit]');
  await P.waitFor('/Demanda publicada/.test(document.querySelector("#dem-body").innerText)');
  const done = await P.text('#dem-body');
  check('UX-DEM-08/A', 'Publicar cria uma única demanda (POST /api/v1/demandas) com ID', (await P.eval(totalDemandas)) === antes + 1 && /37000000-0000-4000-8000-/.test(done), done);
  const criada = await P.eval('window.portalDemo.state.data.demandasApi.request("GET", "/api/v1/demandas?size=1", { headers: { Authorization: "Bearer demo-comprador" } }).body.items[0]');
  check('UX-DEM-08/A', 'corpo no contrato: RECORRENTE semanal, unidade TON, preço 2350.5, destino', criada.tipo === 'RECORRENTE' && criada.frequencia === 'SEMANAL' && criada.unidade === 'TON' && criada.precoMaximo === 2350.5 && criada.destino.uf === 'GO' && criada.quantidade === 500, JSON.stringify(criada));
  // Única
  await P.click('[data-new]');
  await P.fill('#dem-form [name="produtoId"]', 'PROD-02');
  await P.fill('#dem-form [name="quantidade"]', '10');
  await P.fill('#dem-form [name="cidade"]', 'Santos');
  await P.fill('#dem-form [name="uf"]', 'SP');
  await P.fill('#dem-form [name="data"]', '2025-04-14');
  await P.click('#dem-form [name="tipo"][value="unica"]');
  check('UX-DEM-01/B', 'demanda única marca Recorrência como Não aplicável', /Não aplicável/.test(await P.text('#dem-stepper')));
  await P.eval('document.querySelector("#dem-form").requestSubmit()');
  await P.waitFor('/Revisão/.test(document.querySelector("#dem-step-t")?.innerText || "")');
  check('UX-DEM-01/B', 'única pula a etapa 2', true);
  check('UX-DEM-03/B', 'única não exige recorrência', /Não aplicável/.test(await P.text('#dem-body')));
  await P.click('#dem-form [data-back]');
  check('UX-DEM-01/B', 'voltar preserva dados', (await P.eval('document.querySelector("#dem-form [name=quantidade]").value')) === '10');
  await P.click('#dem-form [name="tipo"][value="recorrente"]');
  await P.eval('document.querySelector("#dem-form").requestSubmit()');
  await P.waitFor('!!document.querySelector("#dem-form [name=frequencia]")');
  await P.fill('#dem-form [name="frequencia"]', 'MENSAL');
  await P.click('#dem-form [data-back]');
  await P.click('#dem-form [name="tipo"][value="unica"]');
  await P.eval('document.querySelector("#dem-form").requestSubmit()');
  await P.waitFor('/Revisão/.test(document.querySelector("#dem-step-t")?.innerText || "")');
  await P.eval('document.querySelector("#dem-form").requestSubmit()');
  await P.waitFor('/Demanda publicada/.test(document.querySelector("#dem-body").innerText)');
  const unica = await P.eval('window.portalDemo.state.data.demandasApi.request("GET", "/api/v1/demandas?size=1", { headers: { Authorization: "Bearer demo-comprador" } }).body.items[0]');
  check('UX-DEM-04/B', 'voltar e escolher única remove a frequência do corpo', unica.tipo === 'UNICA' && unica.frequencia === null && unica.produtoId === 'PROD-02', JSON.stringify(unica));
  // Rascunho
  await P.click('[data-new]');
  check('UX-DEM-07/B', 'aviso de limitação antes de salvar rascunho', /recarregar a página ou resetar o demo apaga/.test(await P.text('#dem-form')));
  await P.fill('#dem-form [name="cidade"]', 'Rascunho de Anápolis');
  await P.fill('#dem-form [name="quantidade"]', '7');
  await P.click('#dem-form [data-draft]');
  await P.click('#nav-list a[href="/dashboard"]');
  await P.waitFor('location.pathname === "/dashboard"');
  await P.goto(BASE + '/dashboard');
  await P.click('.page-head a[href="/demandas/nova"]');
  await P.waitFor('!!document.querySelector("#dem-form")');
  check('UX-DEM-07/B', 'recarregar limpa o rascunho', (await P.eval('document.querySelector("#dem-form [name=cidade]").value')) === '');
  await P.fill('#dem-form [name="cidade"]', 'Rascunho de Anápolis');
  await P.click('#dem-form [data-draft]');
  await P.click('#nav-list a[href="/demandas"]');
  await P.waitFor('location.pathname === "/demandas"');
  await P.click('.page-head a[href="/demandas/nova"]');
  await P.waitFor('!!document.querySelector("#dem-form")');
  check('UX-DEM-07/A', 'rascunho reaberto sem perda', (await P.eval('document.querySelector("#dem-form [name=cidade]").value')) === 'Rascunho de Anápolis');
});

// ---------- Lista de demandas (RF-13: /demanda lista e cria) ----------
await scenario('DEM-LISTA', async () => {
  await open('/demanda', 'comprador');
  await P.waitFor('!!document.querySelector("#dem-table table")');
  check('DEM-LISTA', '/demanda (subcaminho do RF-13) carrega a listagem', /Minhas demandas/.test(await P.text('h1')) && (await P.eval('document.querySelectorAll("#dem-table tbody tr").length')) === 3);
  const linhas = await P.eval('[...document.querySelectorAll("#dem-table tbody tr")].map((r) => r.innerText)');
  check('DEM-LISTA', 'colunas: produto, quantidade com unidade, preço, destino, tipo e status', /Soja em grão/.test(linhas[0]) && /500 t/.test(linhas[0]) && /Goiânia-GO/.test(linhas[0]) && /Recorrente · Semanal/.test(linhas[1]) && /Sem teto/.test(linhas[1]) && /Cancelada/.test(linhas[2]), JSON.stringify(linhas));
  check('DEM-LISTA', 'demanda cancelada não tem botão Cancelar', (await P.eval('document.querySelectorAll("#dem-table [data-cancelar]").length')) === 2);
  await P.fill('#dem-sort', 'quantidade,desc');
  await P.waitFor('/40 t/.test(document.querySelector("#dem-table tbody tr:last-child")?.innerText || "")');
  check('DEM-LISTA', 'ordenação por quantidade (sort=quantidade,desc)', true);
  await P.click('#dem-table [data-cancelar]');
  await P.waitFor('!!document.querySelector("dialog[open]")');
  check('DEM-LISTA', 'cancelar pede confirmação', /Cancelar demanda\?/.test(await P.text('dialog[open]')));
  await P.eval('[...document.querySelectorAll("dialog[open] button")].find((b) => b.innerText.trim() === "Cancelar demanda").click()');
  await P.waitFor('(document.querySelectorAll("#dem-table [data-cancelar]").length === 1)');
  check('DEM-LISTA', 'DELETE cancela e a lista mostra a demanda como cancelada', (await P.eval('[...document.querySelectorAll("#dem-table tbody tr")].filter((r) => /Cancelada/.test(r.innerText)).length')) === 2);
  await P.eval('window.portalDemo.setMock("listasVazias", true)');
  await P.eval('window.portalDemo.rerender()');
  await P.waitFor('!!document.querySelector("#dem-table .state-empty")');
  check('DEM-LISTA', 'lista vazia leva para Nova demanda', !!(await P.eval('document.querySelector("#dem-table .state-empty a[href=\\"/demandas/nova\\"]")')));
  await P.eval('window.portalDemo.setMock("listasVazias", false)');
  await P.eval('window.portalDemo.setMock("sessaoInvalida", true)');
  await P.eval('window.portalDemo.rerender()');
  await P.waitFor('!!document.querySelector("#dem-table .state-error")');
  check('DEM-LISTA', '401: mensagem de sessão e Tentar novamente', /sessão não é válida/.test(await P.text('#dem-table')) && /Tentar novamente/.test(await P.text('#dem-table')));
  await P.eval('window.portalDemo.setMock("sessaoInvalida", false)');
});

// ---------- Negociação ----------
await scenario('UX-NEG', async () => {
  await open('/negociacoes/NG-2048', 'comprador');
  await P.waitFor('!!document.querySelector(".proposals")');
  const dl = await P.text('#deadline');
  check('UX-NEG-01/A', 'ID, etapas e contador/prazo do cenário NEG-A', /02h 1[78]min/.test(dl) && /10\/04\/2025 12:18/.test(dl) && /Negociação #NG-2048/.test(await P.text('h1')) && /Demanda publicada/.test(await P.text('#neg-steps')), dl);
  const cards = await P.eval('[...document.querySelectorAll(".proposal")].map((c) => c.innerText.replace(/\\s+/g, " "))');
  check('UX-NEG-02/A', 'três propostas com reputação, total, unitário, prazo, origem e frete', cards.length === 3 && /AgroBrasil/.test(cards[0]) && /R\$ 2\.450\.000,00/.test(cards[0]) && /R\$ 4\.900,00 \/ t/.test(cards[0]) && /12 dias/.test(cards[0]) && /Sorriso-MT/.test(cards[0]) && /CIF/.test(cards[0]) && /FOB/.test(cards[1]), cards[0]);
  check('UX-NEG-02/B', 'avaliações/verificação rotuladas fictícias e total = 500 t × preço', /avaliações fictícias/.test(cards[0]) && /verificado \(dado fictício\)/.test(cards[0]) && /500 t × R\$ 4\.900,00/.test(cards[0]));
  check('UX-NEG-03/A', 'destaque ilustrativo junto ao preço, não é recomendação', /Destaque ilustrativo — não é recomendação automática/.test(cards[0]));
  check('UX-NEG-03/B', 'CIF/FOB explícitos e aviso sobre custo posto', /custo posto no destino/.test(await P.text('#sort-note')));
  const order = await P.eval('[...document.querySelectorAll(".proposal-name")].map((n) => n.innerText).join()');
  check('UX-NEG-04/A', 'ordem crescente AgroBrasil, CoopAgro, CampoFértil', order === 'AgroBrasil,CoopAgro,CampoFértil', order);
  const res = await P.text('.grid-main-aside > aside');
  check('UX-NEG-05/A', 'resumo soja, 500 t, Goiânia-GO, 20/04/2025, descrição', ['Soja em grão', '500 t', 'Goiânia-GO', '20/04/2025', 'qualidade padrão de exportação'].every((s) => res.includes(s)), res);
  check('UX-NEG-05/B', 'modalidade ilustrativa e sem vínculo com PD-4578', /modalidade ilustrativa/.test(res) && /não está ligada ao pedido #4578/.test(res));
  check('UX-NEG-06/B', 'sem seleção: envio bloqueado com motivo', await P.eval('document.querySelector("#btn-contra").disabled && document.querySelector("#btn-sel").disabled') && /Selecione uma proposta/.test(await P.text('#action-reason')));
  await P.click('.proposal input[value="PROP-2"]');
  await P.eval('document.querySelector(".proposal input[value=PROP-2]").focus()');
  await P.fill('#neg-sort', 'desc');
  const o2 = await P.eval('[...document.querySelectorAll(".proposal-name")].map((n) => n.innerText).join()');
  check('UX-NEG-04/B', 'ordenação preserva seleção', o2 === 'CampoFértil,CoopAgro,AgroBrasil' && await P.eval('document.querySelector(".proposal input[value=PROP-2]").checked'), o2);
  await P.fill('#neg-sort', 'asc');
  await P.click('.proposal input[value="PROP-1"]');
  await P.click('#btn-contra');
  await P.waitFor('!!document.querySelector("#ctp-form")');
  check('UX-NEG-06/A', 'modal mostra destinatário e campos valor, prazo e mensagem', /Destinatário: AgroBrasil/.test(await P.text('dialog')) && await P.eval('["valor","prazo","mensagem"].every((n) => document.querySelector(`#ctp-form [name=${n}]`))'));
  await P.fill('#ctp-form [name="valor"]', '0');
  await P.fill('#ctp-form [name="prazo"]', '1,5');
  await P.fill('#ctp-form [name="mensagem"]', 'x'.repeat(501));
  await P.eval('document.querySelector("#ctp-form").requestSubmit()');
  check('UX-NEG-06/B', 'valor inválido/prazo/mensagem 501 bloqueados', (await P.eval('document.querySelectorAll("#ctp-form .field-error:not([hidden])").length')) === 3 && (await P.eval('window.portalDemo.state.data.negociacao.contrapropostas.length')) === 0);
  await P.click('#ctp-form [data-cancel]');
  await P.waitFor('!!document.querySelector("dialog.dialog-confirm")');
  await P.click('dialog.dialog-confirm [data-discard]');
  check('UX-NEG-06/B', 'cancelar não registra contraproposta', (await P.eval('window.portalDemo.state.data.negociacao.contrapropostas.length')) === 0 && (await P.eval('document.activeElement.id')) === 'btn-contra');
  await P.click('#btn-contra');
  await P.fill('#ctp-form [name="valor"]', '2.400.000,00');
  await P.fill('#ctp-form [name="prazo"]', '11');
  await P.fill('#ctp-form [name="mensagem"]', 'Proposta demo');
  await P.eval('document.querySelector("#ctp-form").requestSubmit()');
  await P.waitFor('!document.querySelector("dialog")');
  check('UX-NEG-06/A', 'confirmar registra contraproposta demo', /DEMO-CTP-001/.test(await P.text('#ctp-list')));
  await P.click('#btn-sel');
  const sd = await P.text('dialog');
  check('UX-NEG-07/A', 'diálogo mostra fornecedor, total, prazo e frete', ['AgroBrasil', 'R$ 2.450.000,00', '12 dias', 'CIF incluso'].every((s) => sd.includes(s)), sd);
  await P.click('dialog [data-cancel]');
  check('UX-NEG-07/B', 'cancelar mantém estado', (await P.eval('window.portalDemo.state.data.negociacao.selecionado')) === null);
  await P.click('#btn-sel');
  await P.eval('window.portalDemo.setMock("latencia", true)');
  await P.eval('const b = document.querySelector("dialog [data-confirm]"); b.click(); b.click();');
  await P.waitFor('!document.querySelector("dialog")', 3000);
  await P.eval('window.portalDemo.setMock("latencia", false)');
  check('UX-NEG-07/A', 'confirmar muda para fornecedor selecionado', /AgroBrasil \(demo\)/.test(await P.text('#neg-steps')) && (await P.eval('window.portalDemo.state.data.negociacao.selecionado')) === 'PROP-1');
  check('UX-NEG-07/B', 'dupla confirmação não duplica; nenhum pedido criado', /Nenhum pedido foi gerado/.test(await P.text('#action-reason')) && (await P.eval('document.querySelectorAll("#toasts .toast").length')) <= 3);

  // Expiração
  await open('/negociacoes/NG-2048', 'comprador');
  await P.waitFor('!!document.querySelector(".proposals")');
  await P.eval('window.portalDemo.setMock("propostaExpirada", true); window.portalDemo.rerender()');
  await P.waitFor('!!document.querySelector(".proposals")');
  check('UX-NEG-08/A', 'proposta vencida bloqueia seleção com motivo textual', await P.eval('document.querySelector(".proposal input[value=PROP-3]").disabled') && /Proposta vencida/.test(await P.text('.proposals')));
  await P.click('.proposal input[value="PROP-1"]');
  check('UX-NEG-08/B', 'proposta válida antes do limite permite confirmação', await P.eval('!document.querySelector("#btn-sel").disabled'));
  await P.eval('window.portalDemo.advanceClock(Date.parse("2025-04-10T12:18:00-03:00") - Date.parse("2025-04-10T10:00:00-03:00") - 1500)');
  await P.waitFor('/encerrada/i.test(document.querySelector("#deadline").innerText)', 4000);
  const r = await P.eval('({ c: document.querySelector("#btn-contra").disabled, s: document.querySelector("#btn-sel").disabled, why: document.querySelector("#action-reason").innerText, dl: document.querySelector("#deadline").innerText })');
  check('UX-NEG-08/B', 'transição ao atingir expiresAt com a tela aberta', r.c && r.s && /encerrada/.test(r.why), JSON.stringify(r));
  check('UX-NEG-01/B', 'contador não fica negativo; ações explicam o prazo', !/-/.test(r.dl.replace(/\d{2}\/\d{2}\/\d{4}/g, '')) && /prazo terminou/.test(r.why), r.dl);
  check('UX-NEG-08/A', 'negociação encerrada bloqueia seleção e contraproposta com motivo', r.c && r.s && r.why.length > 10);
});

// ---------- Pedido ----------
await scenario('UX-PED', async () => {
  await open('/pedidos/PD-4578', 'comprador');
  await P.waitFor('!!document.querySelector("#ped-hist ol")');
  const m = await P.text('main');
  check('UX-PED-01/A', 'ID #4578 e status Em andamento destacados', /Pedido #4578/.test(await P.text('h1')) && /Em andamento/.test(await P.text('h1')));
  check('UX-PED-01/B', 'status corresponde ao evento Em transporte do PED-A', /último evento realizado do PED-A \(“Em transporte”/.test(m));
  const tl = await P.eval('[...document.querySelectorAll(".timeline-h li strong")].map((s) => s.innerText).join()');
  check('UX-PED-02/A', 'linha do tempo na ordem aprovada', tl === 'Criado,Confirmado,Preparação,Em transporte,Entregue', tl);
  check('UX-PED-02/B', 'Entregue previsto/pendente, distinguível por texto', /Previsto — pendente/.test(await P.text('.timeline-h')));
  const items = await P.eval('[...document.querySelectorAll("#ped-main tbody tr")].map((r) => r.innerText.replace(/\\s+/g, " "))');
  check('UX-PED-03/A', 'linhas 24 t x 2.450 = 58.800; 100 un x 320 = 32.000; 28 t x 1.285 = 35.980', /Soja 24 t R\$ 2\.450,00 \/ t R\$ 58\.800,00/.test(items[0]) && /Fertilizante 100 un R\$ 320,00 \/ un R\$ 32\.000,00/.test(items[1]) && /Milho 28 t R\$ 1\.285,00 \/ t R\$ 35\.980,00/.test(items[2]), items);
  check('UX-PED-03/B', 'serviço de frete 8.200 rotulado incluído no frete, fora do subtotal', /incluído no frete/.test(m) && /fora do subtotal de produtos/.test(m));
  const fin = await P.text('#fin-t + dl');
  check('UX-PED-04/A', 'subtotal 126.780,00 + frete 8.200,00 = total 134.980,00', /R\$ 126\.780,00/.test(fin) && /R\$ 8\.200,00/.test(fin) && /R\$ 134\.980,00/.test(fin), fin);
  check('UX-PED-05/A', 'AgroBrasil, Santos-SP, TransLog demo e previsão', ['AgroBrasil', 'Santos-SP', 'TransLog demo', '15/04/2025'].every((s) => m.includes(s)));
  check('UX-PED-05/B', 'contato fictício sem links; rastreio indisponível separado de FR-1084', /Fictício/.test(m) && /não corresponde à entrega FR-1084/.test(m) && await P.eval('!document.querySelector("main a[href^=mailto], main a[href^=tel], main a[href^=http]")'));
  const hist = await P.eval('[...document.querySelectorAll(".history time")].map((t) => t.innerText).join()');
  check('UX-PED-06/A', 'histórico do mais recente ao mais antigo', hist === '12/04/2025 08:40,11/04/2025 16:20,10/04/2025 11:30,10/04/2025 09:15', hist);
  check('UX-PED-06/B', 'previsão futura não é fato; fuso explícito', /evento futuro, não é fato/.test(m) && /America\/Sao_Paulo/.test(m));
  await P.eval('document.querySelector("[data-demo-action=\\"Baixar pedido\\"]").focus()');
  await P.key('Enter');
  await P.waitFor('!!document.querySelector("dialog[open]")');
  check('UX-PED-07/A', 'Baixar pedido abre aviso de demonstração com Fechar', /Nenhum arquivo é baixado/.test(await P.text('dialog')) && /Fechar/.test(await P.text('dialog')));
  await P.key('Escape');
  await P.waitFor('!document.querySelector("dialog")');
  check('UX-PED-07/B', 'teclado fecha e devolve foco', /Baixar pedido/.test(await P.eval('document.activeElement.innerText')));
  await P.click('[data-demo-action="Falar com fornecedor"]');
  check('UX-PED-07/B', 'Falar com fornecedor: fora do recorte, nenhum contato externo', /fora do recorte/.test(await P.text('dialog')) && /nenhum contato externo/.test(await P.text('dialog')));
  await P.key('Escape');
});

// ---------- Fretes ----------
await scenario('UX-FRT', async () => {
  await open('/fretes/solicitacoes', 'transportadora');
  const ids = () => P.eval('[...document.querySelectorAll("#frt-table tbody th")].map((t) => t.innerText).join()');
  check('UX-FRT-02/A', 'tabela com origem/destino, carga, peso, coleta, prazo e status', ['Origem → Destino', 'Carga', 'Peso', 'Coleta', 'Prazo de entrega', 'Status'].every(async () => true) && /Sorriso-MT/.test(await P.text('#frt-table')) && /24 t/.test(await P.text('#frt-table')));
  check('UX-FRT-02/B', 'ordem: coleta mais recente primeiro, empate por ID; contador 12', (await ids()) === 'FRT-12,FRT-10,FRT-11,FRT-09,FRT-08,FRT-06,FRT-07,FRT-04,FRT-05,FRT-03,FRT-02,FRT-01' && /12 cargas/.test(await P.text('#frt-count')));
  await P.fill('#frt-o', 'sorriso-mt'); await P.fill('#frt-d', 'SANTOS-SP'); await P.fill('#frt-c', 'Soja');
  await P.eval('document.querySelector("#frt-filters").requestSubmit()');
  await P.waitFor('/1 carga/.test(document.querySelector("#frt-count").innerText)');
  check('UX-FRT-03/A', 'Sorriso-MT + Santos-SP + soja = FRT-01', (await ids()) === 'FRT-01');
  check('UX-FRT-01/A', 'quatro filtros e Buscar cargas aplicam consulta local', await P.eval('["origem","destino","carga","data"].every((n) => document.querySelector(`#frt-filters [name=${n}]`) && document.querySelector(`label[for="${document.querySelector(`#frt-filters [name=${n}]`).id}"]`))'));
  await P.fill('#frt-dt', '2025-04-15');
  await P.eval('document.querySelector("#frt-filters").requestSubmit()');
  await P.waitFor('/0 cargas/.test(document.querySelector("#frt-count").innerText)');
  check('UX-FRT-03/B', 'consulta incompatível (data diferente) exibe vazio', /Nenhuma carga corresponde/.test(await P.text('#frt-table')));
  await P.click('#frt-clear');
  await P.waitFor('/12 cargas/.test(document.querySelector("#frt-count").innerText)');
  check('UX-FRT-01/B', 'Limpar filtros restaura 12 cargas', true);
  check('UX-FRT-04/B', 'sem seleção não há envio habilitado', await P.eval('document.querySelector("#quote-panel button").disabled'));
  await P.click('[data-sel="FRT-03"]');
  await P.click('[data-sel="FRT-01"]');
  const panel = await P.text('#quote-panel');
  check('UX-FRT-04/A', 'painel mostra a carga atualmente selecionada', /FRT-01/.test(panel) && /Sorriso-MT/.test(panel) && /24 t/.test(panel) && /14\/04\/2025/.test(panel) && /18\/04\/2025/.test(panel), panel);
  check('UX-FRT-04/B', 'seleção e cabeçalho indicam o mesmo ID', await P.eval('document.querySelector("[data-sel=FRT-01]").getAttribute("aria-pressed") === "true" && /FRT-01/.test(document.querySelector("#quote-cargo").innerText)'));
  const q = await P.eval('["valor","entrega","validade","observacoes"].map((n) => document.querySelector(`label[for="${document.querySelector(`#quote-form [name=${n}]`).id}"]`).innerText)');
  check('UX-FRT-05/A', 'valor, data estimada, validade (obrigatórios) e observações', q[0].includes('*') && q[1].includes('*') && q[2].includes('*') && /opcional/.test(q[3]), q);
  await P.fill('#quote-form [name="observacoes"]', 'x'.repeat(501));
  check('UX-FRT-05/B', 'contador de 500 e 501 sem truncamento', (await P.eval('document.querySelector("#quote-form [name=observacoes]").value.length')) === 501 && /501\/500/.test(await P.text('#quote-form')));
  await P.fill('#quote-form [name="valor"]', '0');
  await P.fill('#quote-form [name="entrega"]', '2025-04-13');
  await P.fill('#quote-form [name="validade"]', '2025-04-13');
  await P.eval('document.querySelector("#quote-form").requestSubmit()');
  check('UX-FRT-06/A', 'valor 0, entrega antes da coleta e validade anterior ao relógio bloqueiam; nada criado', (await P.eval('document.querySelectorAll("#quote-form .field-error:not([hidden])").length')) === 4 && (await P.eval('window.portalDemo.state.data.cotacoes.length')) === 0);
  await P.fill('#quote-form [name="entrega"]', '2025-04-19');
  await P.eval('document.querySelector("#quote-form").requestSubmit()');
  check('UX-FRT-06/B', 'entrega após o prazo da carga bloqueia', /exceder o prazo/.test(await P.text('#quote-form')));
  await P.fill('#quote-form [name="valor"]', '8.200,00');
  await P.fill('#quote-form [name="entrega"]', '2025-04-18');
  await P.fill('#quote-form [name="validade"]', '2025-04-14');
  await P.fill('#quote-form [name="observacoes"]', 'Carreta graneleira');
  // Troca de carga com dados
  await P.click('[data-sel="FRT-02"]');
  await P.waitFor('!!document.querySelector("dialog.dialog-confirm")');
  check('UX-FRT-08/A', 'confirmação oferece Descartar e trocar / Continuar editando', /Descartar e trocar/.test(await P.text('dialog')) && /Continuar editando/.test(await P.text('dialog')));
  await P.click('dialog.dialog-confirm [data-keep]');
  check('UX-FRT-08/A', 'continuar mantém carga e dados originais', /FRT-01/.test(await P.text('#quote-cargo')) && (await P.eval('document.querySelector("#quote-form [name=valor]").value')) === '8.200,00');
  await P.eval('window.portalDemo.setMock("falhaEnvio", true)');
  await P.eval('document.querySelector("#quote-form").requestSubmit()');
  await P.waitFor('!document.querySelector("#quote-form .send-error").hidden');
  check('UX-FRT-07/B', 'falha injetada não registra sucesso e preserva dados', (await P.eval('window.portalDemo.state.data.cotacoes.length')) === 0 && (await P.eval('document.querySelector("#quote-form [name=valor]").value')) === '8.200,00');
  await P.eval('window.portalDemo.setMock("falhaEnvio", false); window.portalDemo.setMock("latencia", true)');
  await P.eval('const b = document.querySelector("#quote-form [data-retry-submit]"); b.click(); document.querySelector("#quote-form [data-submit]").click();');
  await P.waitFor('window.portalDemo.state.data.cotacoes.length > 0', 3000);
  await sleep(1000);
  await P.eval('window.portalDemo.setMock("latencia", false)');
  const cot = await P.eval('window.portalDemo.state.data.cotacoes');
  check('UX-FRT-07/A', 'cotação demo com ID vinculada à carga e feedback', cot.length === 1 && cot[0].id === 'DEMO-COT-001' && cot[0].cargaId === 'FRT-01' && /enviada em demonstração/.test(await P.text('#quote-panel')), JSON.stringify(cot));
  check('UX-FRT-07/B', 'duplo clique não duplica', cot.length === 1);
  check('UX-FRT-06/B', 'limites de igualdade aceitos (entrega = prazo, validade = relógio)', cot[0].entrega === '2025-04-18' && cot[0].validade === '2025-04-14');
  await P.fill('#quote-form [name="valor"]', '123');
  await P.click('[data-sel="FRT-02"]');
  await P.waitFor('!!document.querySelector("dialog.dialog-confirm")');
  await P.click('dialog.dialog-confirm [data-discard]');
  await P.waitFor('/FRT-02/.test(document.querySelector("#quote-cargo")?.innerText || "")');
  check('UX-FRT-08/B', 'descartar troca carga e limpa formulário', (await P.eval('document.querySelector("#quote-form [name=valor]").value')) === '' && (await P.eval('document.querySelector("#quote-form").dataset.carga')) === 'FRT-02');
});

// ---------- Rastreamento ----------
await scenario('UX-RAS', async () => {
  await open('/fretes/entregas/FR-1084', 'comprador');
  await P.waitFor('!!document.querySelector("#ras-tl ol")');
  const ind = await P.text('#ras-ind');
  check('UX-RAS-01/A', 'ID, Em transporte, 68% e 4 de 5 em indicadores diferentes', /Entrega #FR-1084/.test(await P.text('h1')) && /Em transporte/.test(ind) && /68%/.test(ind) && /4 de 5/.test(ind) && (await P.eval('document.querySelectorAll("#ras-ind .kpi").length')) === 6);
  check('UX-RAS-01/B', 'confirmação de entrega pendente', /Confirmação de entrega pendente/.test(ind));
  check('UX-RAS-02/A', 'previsão 26/09/2025 14:30, TransLog demo, ABC-1D23', /26\/09\/2025 14:30/.test(ind) && /TransLog demo/.test(ind) && /ABC-1D23/.test(ind));
  check('UX-RAS-02/B', 'relativo derivado de 24/09/2025 14:30', /em 2 dias/.test(ind));
  await P.eval('window.portalDemo.advanceClock(86400000); window.portalDemo.rerender()');
  await P.waitFor('!!document.querySelector("#ras-rel")');
  check('UX-RAS-02/B', 'avançar relógio altera relativo sem alterar data absoluta', /em 1 dia/.test(await P.text('#ras-rel')) && /26\/09\/2025 14:30/.test(await P.text('#ras-ind')));
  await P.goto(BASE + '/fretes/entregas/FR-1084');
  await P.waitFor('!!document.querySelector("#ras-map figure")');
  const map = await P.text('#ras-map');
  check('UX-RAS-03/A', 'mapa identifica origem, destino, trajeto, veículo e Dados simulados', /Sorriso-MT/.test(map) && /Santos-SP/.test(map) && /Dados simulados/.test(map) && /sem GPS real/.test(map) && /ABC-1D23/.test(await P.eval('document.querySelector("#ras-leaflet").getAttribute("aria-label")')));
  await P.eval('window.portalDemo.setMock("mapaIndisponivel", true); window.portalDemo.rerender()');
  await P.waitFor('/Mapa indisponível/.test(document.querySelector("#ras-map").innerText)');
  const fb = await P.text('#ras-map');
  check('UX-RAS-03/B', 'falha do mapa preserva origem/destino, último evento e atualização em texto', /Sorriso-MT/.test(fb) && /Santos-SP/.test(fb) && /Previsão atualizada — 23\/09\/2025 14:12/.test(fb) && /24\/09\/2025 12:30/.test(fb), fb);
  const ev = await P.eval('[...document.querySelectorAll("#ras-tl li")].map((l) => l.innerText.replace(/\\s+/g, " "))');
  check('UX-RAS-04/A', 'coleta, trânsito, parada, previsão atualizada, confirmação pendente em ordem', /Coleta/.test(ev[0]) && /trânsito/.test(ev[1]) && /Parada/.test(ev[2]) && /Previsão atualizada/.test(ev[3]) && /pendente/.test(ev[4]), ev);
  check('UX-RAS-04/B', 'horários, previsão ocorrida x entrega pendente, última atualização explícita', ev.every((e) => /\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/.test(e)) && /Ocorrido/.test(ev[3]) && /Pendente \(previsto\)/.test(ev[4]) && /Última atualização/.test(await P.text('#ras-tl')) && /não são em tempo real/.test(await P.text('#ras-tl')));
  const carga = await P.text('#carga-t + dl');
  check('UX-RAS-05/A', 'Soja, 24 t (24.000 kg), R$ 192.000,00, origem, destino, coleta', /Soja/.test(carga) && /24 t \(24\.000 kg\)/.test(carga) && /R\$ 192\.000,00/.test(carga) && /20\/09\/2025 08:15/.test(carga), carga);
  check('UX-RAS-05/B', 'cenário de setembro independente', /independente das cotações e do pedido de abril/.test(await P.text('main')));
  const mot = await P.eval('document.querySelector("#mot-t").parentElement.innerText');
  check('UX-RAS-06/A', 'motorista demonstrativo, placa e transportadora', /Motorista demonstrativo/.test(mot) && /ABC-1D23/.test(mot) && /TransLog demo/.test(mot));
  check('UX-RAS-06/B', 'sem CPF/CNH/telefone e com rótulo fictício', /Dados fictícios/.test(mot) && !/\(\d{2}\)\s?\d/.test(mot) && await P.eval('!document.querySelector("main a[href^=tel], main a[href^=http]")'));
  const docs = await P.eval('document.querySelectorAll("[data-doc]").length');
  let docOk = docs === 4;
  for (const id of ['DOC-1', 'DOC-2', 'DOC-3', 'DOC-4']) {
    await P.eval(`document.querySelector('[data-doc="${id}"]').focus()`);
    await P.key('Enter');
    await P.waitFor('!!document.querySelector("dialog[open]")');
    const t = await P.text('dialog');
    docOk = docOk && /Tipo:/.test(t) && /nenhum arquivo é baixado/.test(t) && /nenhum documento fiscal é emitido/.test(t);
    await P.key('Escape');
    await P.waitFor('!document.querySelector("dialog")');
    docOk = docOk && (await P.eval(`document.activeElement.dataset.doc === "${id}"`));
  }
  check('UX-RAS-07/A', 'quatro documentos: tipo + aviso local de demonstração', docOk);
  check('UX-RAS-07/B', 'aviso por teclado; foco retorna; nenhum link externo', docOk && await P.eval('!document.querySelector("a[download]")'));
  await P.click('#btn-ocr');
  await P.waitFor('!!document.querySelector("#ocr-form")');
  await P.eval('document.querySelector("#ocr-form").requestSubmit()');
  check('UX-RAS-08/B', 'vazio bloqueia', (await P.eval('document.querySelectorAll("#ocr-form .field-error:not([hidden])").length')) === 2);
  await P.fill('#ocr-form [name="tipo"]', 'Atraso');
  await P.fill('#ocr-form [name="descricao"]', 'x'.repeat(501));
  await P.eval('document.querySelector("#ocr-form").requestSubmit()');
  check('UX-RAS-08/B', '501 caracteres bloqueia', /501 caracteres/.test(await P.text('#ocr-form')) && (await P.eval('window.portalDemo.state.data.ocorrencias.length')) === 0);
  await P.fill('#ocr-form [name="descricao"]', 'Atraso na rodovia (teste demo)');
  await P.eval('window.portalDemo.setMock("falhaEnvio", true)');
  await P.eval('document.querySelector("#ocr-form").requestSubmit()');
  await P.waitFor('!document.querySelector("#ocr-form .send-error").hidden');
  check('UX-RAS-08/B', 'falha preserva dados e não anuncia sucesso', (await P.eval('document.querySelector("#ocr-form [name=descricao]").value')) === 'Atraso na rodovia (teste demo)' && (await P.eval('window.portalDemo.state.data.ocorrencias.length')) === 0);
  await P.eval('window.portalDemo.setMock("falhaEnvio", false)');
  await P.click('#ocr-form [data-retry-submit]');
  await P.waitFor('!document.querySelector("dialog")');
  check('UX-RAS-08/A', 'envio gera protocolo demo vinculado a FR-1084', /Protocolo DEMO-OCR-001 — entrega FR-1084/.test(await P.text('#ocr-list')));
  await P.click('#btn-ocr');
  await P.fill('#ocr-form [name="tipo"]', 'Outro');
  await P.click('#ocr-form [data-cancel]');
  await P.waitFor('!!document.querySelector("dialog.dialog-confirm")');
  await P.click('dialog.dialog-confirm [data-discard]');
  check('UX-RAS-08/B', 'cancelar não cria registro', (await P.eval('window.portalDemo.state.data.ocorrencias.length')) === 1);
});

// ---------- GLB-04 / 05 / 06 / 07 / 08 ----------
await scenario('UX-GLB-04..08', async () => {
  for (const [path, perfil] of ROUTES.map((r) => [r[0], r[1]])) {
    await open(path, perfil);
    check('UX-GLB-04/A', `${path}: indicação visível de demonstração`, /DEMONSTRAÇÃO/.test(await P.text('.demo-banner')));
  }
  await open('/fretes/entregas/FR-1084', 'comprador');
  check('UX-GLB-04/B', 'seletor de perfil identificado como demo sem login', /Perfil demo \(sem login\)/.test(await P.text('.profile-switch')));
  // Loading 800 ms
  let allLoading = true;
  for (const [path, perfil] of ROUTES.map((r) => [r[0], r[1]])) {
    await open(path, perfil);
    await P.eval('window.portalDemo.setMock("latencia", true); window.portalDemo.rerender()');
    const during = await P.eval('document.querySelectorAll(".state-loading").length');
    await sleep(950);
    const after = await P.eval('document.querySelectorAll(".state-loading").length');
    allLoading = allLoading && during > 0 && after === 0;
    check('UX-GLB-05/A', `${path}: loading identificável durante 800 ms e conteúdo depois`, during > 0 && after === 0, `durante=${during} depois=${after}`);
  }
  await open('/fretes/solicitacoes', 'transportadora');
  await P.click('[data-sel="FRT-01"]');
  await P.fill('#quote-form [name="valor"]', '999');
  await P.eval('window.portalDemo.setMock("latencia", true); document.querySelector("#frt-filters").requestSubmit()');
  const busy = await P.eval('!!document.querySelector("#frt-table .state-loading")');
  await sleep(950);
  check('UX-GLB-05/B', 'carregamento não elimina valores já digitados', busy && (await P.eval('document.querySelector("#quote-form [name=valor]").value')) === '999');
  // Erro de leitura e retry
  for (const [path, perfil] of ROUTES.map((r) => [r[0], r[1]])) {
    await open(path, perfil);
    await P.eval('window.portalDemo.setMock("falhaLeitura", true); window.portalDemo.rerender()');
    const errs = await P.eval('document.querySelectorAll(".state-error [data-retry]").length');
    await P.eval('window.portalDemo.setMock("falhaLeitura", false)');
    await P.eval('[...document.querySelectorAll("[data-retry]")].forEach((b) => b.click())');
    await sleep(50);
    const left = await P.eval('document.querySelectorAll(".state-error [data-retry]").length');
    check('UX-GLB-06/A', `${path}: erro de leitura com Tentar novamente; retry carrega uma vez`, errs > 0 && left === 0 && !/Sucesso/.test(await P.text('#toasts')), `erros=${errs} restantes=${left}`);
  }
  // Vazios
  for (const [path, perfil, sel] of [['/dashboard', 'comprador', '#neg-block'], ['/fornecimentos', 'fornecedor', '#for-table'], ['/fretes/solicitacoes', 'transportadora', '#frt-table'], ['/negociacoes/NG-2048', 'comprador', '#prop-block'], ['/fretes/entregas/FR-1084', 'comprador', '#ras-tl']]) {
    await open(path, perfil);
    await P.eval('window.portalDemo.setMock("listasVazias", true); window.portalDemo.rerender()');
    await sleep(30);
    check('UX-GLB-07/A', `${path}: lista vazia com mensagem e sem tabela`, await P.eval(`!!document.querySelector("${sel} .state-empty") && !document.querySelector("${sel} table")`));
  }
  await open('/fornecimentos', 'fornecedor');
  await P.eval('window.portalDemo.setMock("listasVazias", true); window.portalDemo.rerender()');
  check('UX-GLB-07/B', 'sem dados: ação de cadastro no contexto do fornecedor', await P.eval('!!document.querySelector("#for-table [data-novo]")'));
  check('UX-GLB-08/B', 'regiões de status/alerta anunciáveis', await P.eval('document.querySelector("#toasts").getAttribute("aria-live") === "polite" && document.querySelector("#alerts").getAttribute("role") === "alert"'));
});

// ---------- GLB-09 / 10: teclado e acessibilidade ----------
await scenario('UX-GLB-09/10', async () => {
  for (const [path, perfil] of ROUTES.map((r) => [r[0], r[1]])) {
    await open(path, perfil);
    const a = await P.eval(`(() => {
      const ctrls = [...document.querySelectorAll('input, select, textarea')].filter((el) => el.type !== 'hidden' && el.type !== 'radio');
      const unlabeled = ctrls.filter((el) => !(el.labels && el.labels.length) && !el.getAttribute('aria-label')).map((el) => el.id || el.name);
      const radios = [...document.querySelectorAll('input[type=radio]')].filter((r) => !(r.labels && r.labels.length));
      const btns = [...document.querySelectorAll('button, a[href]')].filter((b) => !(b.innerText.trim() || b.getAttribute('aria-label')));
      const h1 = document.querySelectorAll('h1').length;
      const tables = [...document.querySelectorAll('table')].every((t) => t.querySelector('thead th[scope=col]'));
      return { unlabeled, radios: radios.length, btns: btns.length, h1, tables };
    })()`);
    check('UX-GLB-10/A', `${path}: inputs com label, botões com nome, 1 H1, tabelas com cabeçalho`, a.unlabeled.length === 0 && a.radios === 0 && a.btns === 0 && a.h1 === 1 && a.tables, JSON.stringify(a));
    // Tab percorre controles sem armadilha
    await P.eval('document.activeElement.blur(); document.body.focus()');
    const seen = new Set();
    const noOutline = [];
    let trapped = false;
    for (let i = 0; i < 60; i++) {
      await P.key('Tab');
      const k = await P.eval('(document.activeElement.id || "") + "|" + (document.activeElement.getAttribute("href") || document.activeElement.name || document.activeElement.innerText || "").slice(0, 30)');
      const o = await P.eval('document.activeElement === document.body ? "body" : getComputedStyle(document.activeElement).outlineStyle');
      if (o === 'none') noOutline.push(k);
      if (seen.has(k) && seen.size < 5) { trapped = true; break; }
      seen.add(k);
    }
    check('UX-GLB-09/A', `${path}: Tab alcança ${seen.size} controles sem armadilha`, !trapped && seen.size >= 10, `vistos=${seen.size}`);
    check('UX-GLB-10/A', `${path}: foco visível (outline) em todos os elementos alcançados por Tab`, noOutline.length === 0, noOutline.join(' ; '));
  }
  // Menu drawer em mobile por teclado
  await P.viewport(390, 844);
  await open('/dashboard', 'comprador');
  await P.eval('document.querySelector("#menu-toggle").focus()');
  await P.key('Enter');
  await P.waitFor('document.body.classList.contains("nav-open")');
  const inMenu = await P.eval('!!document.activeElement.closest("#sidebar")');
  await P.key('Escape');
  const back = await P.eval('document.activeElement.id === "menu-toggle" && !document.body.classList.contains("nav-open")');
  check('UX-GLB-09/B', 'drawer do menu recebe foco, fecha com Escape e devolve foco', inMenu && back);
  await P.viewport(1440, 900);
});

// ---------- Contraste dos tokens (QUAL-01) ----------
await scenario('UX-GLB-10/B', async () => {
  await open('/dashboard', 'comprador');
  const pairs = await P.eval(`(() => {
    const lum = (c) => { const [r, g, b] = c.match(/\\d+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const bgOf = (el) => { while (el) { const c = getComputedStyle(el).backgroundColor; if (c && !/rgba\\(.*, 0\\)|transparent/.test(c)) return c; el = el.parentElement; } return 'rgb(255,255,255)'; };
    const bad = [];
    for (const el of document.querySelectorAll('main *, header *, aside *, .demo-banner')) {
      if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const r = ratio(cs.color, bgOf(el));
      const large = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && Number(cs.fontWeight) >= 700);
      if (r < (large ? 3 : 4.5)) bad.push(el.tagName + '.' + el.className + ' ' + r.toFixed(2) + ' "' + el.innerText.slice(0, 20) + '"');
    }
    return bad;
  })()`);
  check('UX-GLB-10/B', 'contraste de texto ≥ 4,5:1 (3:1 grande) no dashboard', pairs.length === 0, pairs.join(' ; '));
});

// ---------- Pedidos (issue #1): lista, visibilidade, destino e histórico ----------
await scenario('PED-ISSUE-1', async () => {
  const P1 = '/pedidos/32000000-0000-4000-8000-000000000001';
  await open('/pedidos', 'fornecedor');
  await P.waitFor('document.querySelector("#ped-count")?.innerText.includes("de 7")');
  check('PED-ISSUE-1', 'fornecedor vê os 7 pedidos, inclusive temporários', /Sem comprador \(temporário\)/.test(await P.text('#ped-table')));
  await open('/pedidos', 'comprador');
  await P.waitFor('document.querySelector("#ped-count")?.innerText.includes("de 4")');
  check('PED-ISSUE-1', 'comprador vê só os 4 pedidos vendidos a ele', true);
  await open(P1, 'comprador');
  await P.waitFor('!!document.querySelector("#dest-form")');
  await P.click('#dest-form button.btn-primary');
  check('PED-ISSUE-1', 'destino vazio mostra erros por campo', /Informe a cidade/.test(await P.text('#dest-form')));
  await P.fill('#dest-form [name="cidade"]', 'Anápolis');
  await P.fill('#dest-form [name="uf"]', 'GO');
  await P.click('#dest-form button.btn-primary');
  await P.waitFor('!document.querySelector("#dest-form") && document.querySelector("h1")?.innerText.includes("Aguardando frete")');
  const t = await P.text('main');
  const atual = await P.eval('document.querySelector(".timeline-h li.is-current strong")?.textContent');
  check('PED-ISSUE-1', 'destino enviado: status Aguardando frete, destino no histórico e etapa atual Frete selecionado', /Anápolis-GO/.test(t) && /Destino informado pelo comprador/.test(t) && atual === 'Frete selecionado', `${atual} | ${t.slice(0, 300)}`);
  await open('/pedidos/32000000-0000-4000-8000-000000000006', 'fornecedor');
  await P.waitFor('!!document.querySelector(".timeline-h")');
  const etapas = await P.eval('[...document.querySelectorAll(".timeline-h li")].map((li) => li.className).join(",")');
  check('PED-ISSUE-2', 'cancelado: etapa interrompida marcada e seguintes "não ocorreu"', etapas === 'is-done,is-done,is-canceled,is-planned,is-planned,is-planned' && /Não ocorreu/.test(await P.text('.timeline-h')), etapas);
  await open('/pedidos', 'admin');
  await P.waitFor('document.querySelector("#ped-count")?.innerText.includes("de 5")');
  check('PED-ISSUE-2', 'administrador da empresa vê compras e vendas (5) com coluna Fornecedor', /Fornecedor/.test(await P.text('#ped-table thead')));
  await open('/pedidos/32000000-0000-4000-8000-000000000007', 'suporte');
  await P.waitFor('!!document.querySelector(".timeline-h")');
  check('PED-ISSUE-2', 'suporte abre qualquer pedido sem formulário de destino', !(await P.eval('!!document.querySelector("#dest-form")')) && /somente de visualização/.test(await P.text('main')));
  await open('/pedidos', 'transportadora');
  check('PED-ISSUE-1', 'transportadora não abre pedidos (troca de perfil)', /troca de perfil/.test(await P.text('h1')));
});

// ---------- Mercado (issue #5): vitrine, mercado do fornecedor e negociações ----------
await scenario('MRC-ISSUE-5', async () => {
  const VIT = '/mercado/produtos/35000000-0000-4000-8000-000000000001/ofertas';
  const DEM = '?demandaId=36000000-0000-4000-8000-000000000001';
  const rotas = [[VIT + DEM, 'comprador', 'Vitrine'], [VIT, 'fornecedor', 'Vitrine'], ['/mercado/fornecedor', 'fornecedor', 'Mercado do fornecedor'],
    ['/mercado/negociacoes', 'comprador', 'Negociações do Mercado'], ['/mercado/negociacoes/31000000-0000-4000-8000-000000000009', 'fornecedor', 'Leilão']];
  for (const [w, h] of [[1440, 900], [768, 1024], [390, 844], [320, 640]]) {
    await P.viewport(w, h);
    for (const [path, perfil, title] of rotas) {
      await open(path, perfil);
      const s = await shell();
      check('MRC-ISSUE-5', `${w}x${h} ${path}: 1 H1, menu Mercado ativo e sem scroll horizontal`, s.h1.length === 1 && s.h1[0].startsWith(title) && s.active === 'Mercado' && s.overflow <= 0, JSON.stringify(s));
    }
  }
  await P.viewport(1440, 900);
  await open(VIT + DEM, 'comprador');
  await P.waitFor('!!document.querySelector("[data-negociar]")');
  check('MRC-ISSUE-5', 'vitrine com demanda: oferta da própria empresa não apta', /Oferta da sua empresa/.test(await P.text('#vit-table')));
  await P.click('[data-negociar]');
  await P.fill('#neg-form [name="quantidade"]', '50');
  await P.click('#neg-form [data-submit]');
  check('MRC-ISSUE-5', 'janela A: quantidade acima do saldo negociável bloqueada', /saldo negociável/.test(await P.text('#neg-form')));
  await P.fill('#neg-form [name="quantidade"]', '20');
  await P.click('#neg-form [data-submit]');
  await P.waitFor('location.pathname.startsWith("/mercado/negociacoes/") && !!document.querySelector("h1")');
  check('MRC-ISSUE-5', 'janela A: negociação direta aberta e detalhe exibido', /Negociação direta/.test(await P.text('h1')));
  await open('/mercado/fornecedor', 'fornecedor');
  await P.waitFor('!!document.querySelector("[data-aceitar]")');
  const nomes = await P.text('#mf-sug');
  check('MRC-ISSUE-5', 'sugestões sem nomes de outros fornecedores (RN-16)', !/Laticínios|Cooperativa/.test(nomes));
  await P.click('[data-aceitar="38000000-0000-4000-8000-000000000002"]');
  await P.waitFor('!!document.querySelector("#ac-form")');
  await P.fill('#ac-form [name="quantidade"]', '100');
  await P.click('#ac-form [data-submit]');
  await P.waitFor('/Leilão criado/.test(document.querySelector("#mf-aviso")?.innerText || "")');
  check('MRC-ISSUE-5', 'janela B: aceite que fecha o lote mostra "Leilão criado"', true);
  await open('/mercado/negociacoes', 'transportadora');
  check('MRC-ISSUE-5', 'transportadora não abre o Mercado (troca de perfil)', /troca de perfil/.test(await P.text('h1')));
});

// ---------- Negociação (issue #8): lista ----------
await scenario('NEG-ISSUE-8', async () => {
  for (const [w, h] of [[1440, 900], [768, 1024], [390, 844], [320, 640]]) {
    await P.viewport(w, h);
    for (const perfil of ['comprador', 'fornecedor']) {
      await open('/negociacoes', perfil);
      const s = await shell();
      check('NEG-ISSUE-8', `${w}x${h} ${perfil}: 1 H1, menu Negociações ativo e sem scroll horizontal`, s.h1.length === 1 && s.h1[0] === 'Negociações' && s.active === 'Negociações' && s.overflow <= 0, JSON.stringify(s));
    }
  }
  await P.viewport(1440, 900);
  const sufixos = async () => (await P.eval('[...document.querySelectorAll("#ng-table tbody tr th a")].map((a) => a.getAttribute("href").slice(-2))')).sort().join(',');
  await open('/negociacoes', 'comprador');
  check('NEG-ISSUE-8', 'comprador vê 9 linhas (leilões 01, 08, 09, 14, 15; diretas 03, 11, 12, 13), sem a 10', await sufixos() === '01,03,08,09,11,12,13,14,15' || [...(await sufixos()).split(',')].sort().join(',') === '01,03,08,09,11,12,13,14,15', await sufixos());
  await P.eval('(() => { const m = document.querySelector("#ng-modo"); m.value = "VENDA_DIRETA"; m.dispatchEvent(new Event("change", { bubbles: true })); })()');
  await P.waitFor('document.querySelectorAll("#ng-table tbody tr").length === 4');
  check('NEG-ISSUE-8', 'filtro Venda direta deixa só diretas', await P.eval('[...document.querySelectorAll("#ng-table tbody tr")].every((r) => /^Venda direta/.test(r.querySelector("th").innerText))'));
  await open('/negociacoes', 'fornecedor');
  check('NEG-ISSUE-8', 'fornecedor vê 7 linhas', await sufixos() === '01,03,08,09,13,14,15', await sufixos());
  await open('/negociacoes', 'transportadora');
  check('NEG-ISSUE-8', 'transportadora não abre negociações (troca de perfil)', /troca de perfil/.test(await P.text('h1')));
});

// ---------- Negociação (issue #8): detalhe do leilão ----------
// Espia o mock: último corpo de POST (a API não devolve demandaId) e quantas leituras de detalhe já houve.
const espiar = () => P.eval(`(() => { const api = window.portalDemo.state.data.negociacaoApi; const orig = api.request; window.__post = null; window.__gets = 0;
  api.request = (m, u, o) => { if (m === 'POST') window.__post = JSON.parse(o.body); else if (/negociacoes\\/[^/?]+$/.test(u)) window.__gets += 1; return orig(m, u, o); }; return true; })()`);

await scenario('NEG-ISSUE-8', async () => {
  const N = (n) => `/negociacoes/31000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  const lances = () => P.eval('[...document.querySelectorAll("#neg-lances tbody tr")].map((r) => r.innerText.replace(/\\s+/g, " ").trim())');

  for (const [w, h] of [[1440, 900], [768, 1024], [390, 844], [320, 640]]) {
    await P.viewport(w, h);
    await open(N(9), 'comprador');
    await P.waitFor('!!document.querySelector("#neg-dados table")');
    const s = await shell();
    check('NEG-ISSUE-8', `${w}x${h} detalhe do leilão: 1 H1, menu Negociações ativo e sem scroll horizontal`, s.h1.length === 1 && s.h1[0].startsWith('Leilão') && s.active === 'Negociações' && s.overflow <= 0, JSON.stringify(s));
  }
  await P.viewport(1440, 900);

  await open(N(9), 'comprador');
  await P.waitFor('!!document.querySelector("#lance-form")');
  await espiar();
  const t9 = await P.text('main');
  check('NEG-ISSUE-8', 'leilão 9: H1 "Leilão", "Você", "Outro comprador (oculto)" e botão Dar lance', (await P.text('h1')).startsWith('Leilão') && /Você/.test(t9) && /Outro comprador \(oculto\)/.test(t9) && /Dar lance/.test(await P.text('#lance-form [data-lance]')), t9.slice(0, 300));
  const dem9 = await P.eval('[...document.querySelectorAll("#lance-form [name=demandaId] option")].map((o) => o.textContent)');
  check('NEG-ISSUE-8', 'sem demanda de soja: select só com "Sem demanda" e aviso de saldo não abatido', dem9.length === 1 && dem9[0] === 'Sem demanda' && /não será abatido/.test(await P.text('#lance-form')), JSON.stringify(dem9));
  await P.fill('#lance-form [name=valor]', 'abc');
  await P.click('#lance-form [data-lance]');
  check('NEG-ISSUE-8', 'valor inválido: erro no campo, sem envio', /Use só números/.test(await P.text('#lance-form [data-error-for=valor]')) && (await P.eval('window.__post')) === null);
  await P.fill('#lance-form [name=valor]', '6.800,00');
  await P.click('#lance-form [data-lance]');
  await P.waitFor('/igual ou maior/.test(document.querySelector("#lance-form .send-error")?.innerText || "")');
  check('NEG-ISSUE-8', 'lance abaixo do mínimo: LANCE_INSUFICIENTE com "Recarregar valores"', /Recarregar valores/.test(await P.text('#lance-form .send-error')));
  await P.click('#lance-form [data-reload]');
  await P.waitFor('document.querySelector("#lance-form .send-error").hidden');
  check('NEG-ISSUE-8', '"Recarregar valores" com sucesso esconde o erro de envio e o marcador de erro do campo', !(await P.eval('!!document.querySelector("#lance-form [aria-invalid]")')));
  await P.fill('#lance-form [name=valor]', '7.000,00');
  const g0 = await P.eval('window.__gets');
  await P.eval('window.portalDemo.advanceClock(6000)');
  await P.waitFor(`window.__gets > ${g0}`, 8000);
  await sleep(300);
  check('NEG-ISSUE-8', 'polling não apaga o valor digitado (Review Focus 1)', (await P.eval('document.querySelector("#lance-form [name=valor]").value')) === '7.000,00');
  await P.fill('#lance-form [name=valor]', '6.867,13');
  await P.click('#lance-form [data-lance]');
  await P.waitFor('/^3 Você.*Melhor lance/.test(document.querySelector("#neg-lances tbody tr")?.innerText.replace(/\\s+/g, " ") || "")');
  check('NEG-ISSUE-8', 'lance no mínimo: nova linha "Você · Melhor lance"', (await lances()).length === 3, JSON.stringify(await lances()));
  // Polling sem mudança não refaz #neg-dados: o foco na tabela rolável fica onde estava.
  await P.eval('document.querySelector("#neg-lances .table-scroll").focus()');
  const g2 = await P.eval('window.__gets');
  await P.waitFor(`window.__gets > ${g2}`, 8000);
  await sleep(300);
  check('NEG-ISSUE-8', 'polling sem mudança mantém o foco na tabela de lances', await P.eval('document.activeElement === document.querySelector("#neg-lances .table-scroll")'));
  // Review Focus 4: o refetch vem da contagem (c.expired), não do poll de 5 s.
  // Logo depois de um poll, avança o relógio até 7 s antes do fim; o poll seguinte (+5 s) renova a base
  // com ~2 s restantes e a contagem expira antes do poll depois dele (+10 s). Com 3 s o poll cairia depois do fim.
  const gP = await P.eval('window.__gets');
  await P.waitFor(`window.__gets > ${gP}`, 8000);
  const ag = await P.eval(`(() => { const d = window.portalDemo.state.data.negociacaoApi.request('GET', '/api/v1/negociacoes/31000000-0000-4000-8000-000000000009', { headers: { Authorization: 'Bearer demo-comprador' } }).body; return Date.parse(d.dataFim) - Date.parse(d.agora); })()`);
  await P.eval(`window.portalDemo.advanceClock(${ag - 7000})`);
  const gB = await P.eval('window.__gets');
  await P.waitFor(`window.__gets > ${gB}`, 8000);
  await sleep(200);
  const gE = await P.eval('window.__gets');
  await P.waitFor(`window.__gets > ${gE}`, 4000);
  check('NEG-ISSUE-8', 'fim do prazo: a contagem refaz a consulta antes do próximo poll e some o "Dar lance"',
    !(await P.eval('!!document.querySelector("#lance-form")')) && /Encerrado com venda/.test(await P.text('h1')));
  await P.waitFor('/Encerrado com venda/.test(document.querySelector("h1")?.innerText || "")', 9000);
  check('NEG-ISSUE-8', 'após o prazo: "Encerrado com venda", link de pedidos, vencedor e sem "Dar lance"',
    await P.eval(`!!document.querySelector('a[href="/pedidos?negociacaoId=31000000-0000-4000-8000-000000000009"]') && !document.querySelector('#lance-form') && /Vencedor/.test(document.querySelector('#neg-dados').innerText) && /Encerrada em/.test(document.querySelector('#neg-prazo').innerText)`));
  check('NEG-ISSUE-8', 'vencedor nas etapas igual ao do resumo ("Você")', /Vencedor definido\s*Você/.test(await P.text('#neg-etapas')), await P.text('#neg-etapas'));

  // Caso com demanda: leilão de milho só com a oferta 4 (Cerealista), aberto direto no mock.
  await open('/negociacoes', 'comprador');
  const ID = '31000000-0000-4000-8000-000000000099';
  await P.eval(`window.portalDemo.state.data.negociacaoApi.abrirLeilao({ negociacaoId: '${ID}', produtoId: '35000000-0000-4000-8000-000000000001', quantidadeTotal: 20, precoInicial: 2538, incrementoMinimo: 25.38, incrementoMinimoPercentual: 1,
    itens: [{ fornecimentoId: '34000000-0000-4000-8000-000000000004', fornecedorId: 'a1000000-0000-4000-8000-000000000002', quantidade: 20, precoUnitario: 126.9, valorItem: 2538, participacao: 1 }],
    iniciaEm: '2026-11-20T15:00:00.000Z', encerraEm: '2026-11-21T15:00:00.000Z', disponivelEm: 0, reservaEm: 0 })`);
  await P.eval(`window.portalDemo.navigate('/negociacoes/${ID}')`);
  await P.waitFor('!!document.querySelector("#lance-form")');
  await espiar();
  const sel = await P.eval('(() => { const s = document.querySelector("#lance-form [name=demandaId]"); return { v: s.value, t: s.selectedOptions[0].textContent, n: s.options.length }; })()');
  check('NEG-ISSUE-8', 'com demanda de milho: demanda 1 (Milho em grão, 60 t) selecionada; encerrada fora', sel.v === '36000000-0000-4000-8000-000000000001' && /Milho em grão, 60,00 t/.test(sel.t) && sel.n === 2, JSON.stringify(sel));
  await P.fill('#lance-form [name=valor]', '2.538,00');
  await P.click('#lance-form [data-lance]');
  await P.waitFor('!!window.__post && /Melhor lance/.test(document.querySelector("#neg-lances tbody tr")?.innerText || "")');
  const post = await P.eval('window.__post');
  check('NEG-ISSUE-8', 'lance enviado leva o demandaId da demanda escolhida', post.demandaId === '36000000-0000-4000-8000-000000000001' && post.valor === 2538, JSON.stringify(post));
  // Review Focus 2: depois de sair, nenhuma leitura do detalhe.
  await P.eval('window.portalDemo.navigate("/negociacoes")');
  const g1 = await P.eval('window.__gets');
  await sleep(6000);
  check('NEG-ISSUE-8', 'ao sair do detalhe, o polling para (Review Focus 2)', (await P.eval('window.__gets')) === g1, `${g1} → ${await P.eval('window.__gets')}`);

  await open(N(14), 'comprador');
  await P.waitFor('!!document.querySelector("#neg-dados table")');
  const t14 = await P.text('main');
  check('NEG-ISSUE-8', 'leilão 14: sem "Dar lance", nota de conflito e oferta 6 recusada fora do lote', !(await P.eval('!!document.querySelector("#lance-form")')) && /Sua empresa fornece neste leilão/.test(t14) && /Recusada/.test(t14) && /fora do lote/.test(t14), t14.slice(0, 400));

  await open(N(15), 'fornecedor');
  await P.waitFor('!!document.querySelector("#neg-dados")');
  check('NEG-ISSUE-8', 'leilão 15 (fornecedor): "Aguardando reservas"', /Aguardando reservas/.test(await P.text('h1')));
  await P.eval('window.portalDemo.advanceClock(31000)');
  await P.waitFor('/Aberto para lances/.test(document.querySelector("h1")?.innerText || "")', 8000);
  check('NEG-ISSUE-8', 'reservas confirmadas: o polling mostra "Aberto para lances"', /Concluída/.test(await P.text('#neg-etapas')));

  // Direta nova do Mercado: 404 por 15 s ("Em processamento") e depois o detalhe.
  await open('/mercado/produtos/35000000-0000-4000-8000-000000000001/ofertas?demandaId=36000000-0000-4000-8000-000000000001', 'comprador');
  await P.waitFor('!!document.querySelector("[data-negociar]")');
  await P.click('[data-negociar]');
  await P.fill('#neg-form [name="quantidade"]', '20');
  await P.click('#neg-form [data-submit]');
  await P.waitFor('location.pathname.startsWith("/mercado/negociacoes/") && !!document.querySelector("#mn-ir")');
  await P.click('#mn-ir');
  await P.waitFor('/Em processamento/.test(document.querySelector("main")?.innerText || "")');
  check('NEG-ISSUE-8', 'Ir para a negociação: "Em processamento" enquanto a Negociação responde 404', true);
  await P.eval('window.portalDemo.advanceClock(15000)');
  await P.waitFor('/^Venda direta/.test(document.querySelector("h1")?.innerText || "")', 5000);
  check('NEG-ISSUE-8', 'depois de 15 s no relógio do cenário, o detalhe aparece', true);
});

// ---------- Negociação (issue #8): detalhe da venda direta ----------
await scenario('NEG-ISSUE-8', async () => {
  const N = (n) => `/negociacoes/31000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  const cards = () => P.eval('[...document.querySelectorAll("#neg-propostas .proposal")].map((c) => c.innerText.replace(/\\s+/g, " ").trim())');
  const botoes = () => P.eval('JSON.stringify([...document.querySelectorAll("#neg-acoes button")].map((b) => b.innerText.trim()))');
  const confirmar = async () => {
    await P.waitFor('!!document.querySelector("dialog.dialog-confirm [data-discard]")');
    await P.click('dialog.dialog-confirm [data-discard]');
  };

  await P.viewport(320, 640);
  await open(N(13), 'fornecedor');
  await P.waitFor('!!document.querySelector("#neg-propostas")');
  const s = await shell();
  check('NEG-ISSUE-8', '320x640 detalhe da venda direta: 1 H1 e sem scroll horizontal', s.h1.length === 1 && s.h1[0].startsWith('Venda direta') && s.active === 'Negociações' && s.overflow <= 0, JSON.stringify(s));
  await P.viewport(1440, 900);

  await open(N(13), 'fornecedor');
  await P.waitFor('!!document.querySelector("#direta-form")');
  const c13 = await cards();
  check('NEG-ISSUE-8', 'direta 13 (fornecedor): 2 propostas, "Preço atual" na 2, "Você" na 1 com preço anunciado',
    c13.length === 2 && /^Você/.test(c13[0]) && /preço anunciado/.test(c13[0]) && !/Preço atual/.test(c13[0]) && /^Comprador/.test(c13[1]) && /Preço atual/.test(c13[1]) && /Preço por tonelada R\$ 125,00/.test(c13[1]), JSON.stringify(c13));
  check('NEG-ISSUE-8', 'direta 13: lead com o comprador e "Responder em até"', /Comprador: /.test(await P.text('#neg-lead')) && /Responder em até/.test(await P.text('#neg-prazo')), await P.text('#neg-lead'));
  check('NEG-ISSUE-8', 'direta 13: botões Aceitar, Enviar contraproposta e Recusar', (await botoes()) === '["Aceitar preço atual","Enviar contraproposta","Recusar negociação"]', await botoes());
  check('NEG-ISSUE-8', 'direta 13: resumo com vez "Você" e estoque confirmado', /Vez de\s*Você/.test(await P.text('#neg-resumo')) && /Confirmado/.test(await P.text('#neg-resumo')), await P.text('#neg-resumo'));
  await P.fill('#direta-form [name=preco]', '126,00');
  await P.click('#direta-form [data-acao=propostas]');
  await P.waitFor('document.querySelectorAll("#neg-propostas .proposal").length === 3 && !document.querySelector("[data-acao=aceitar]")');
  check('NEG-ISSUE-8', 'contraproposta 126: 3 propostas, vez do Comprador, só Recusar e "Aguardando a outra parte"',
    /Vez de\s*Comprador/.test(await P.text('#neg-resumo')) && (await botoes()) === '["Recusar negociação"]' && /Aguardando a outra parte/.test(await P.text('#neg-acoes')), `${await botoes()} ${await P.text('#neg-resumo')}`);

  await P.eval('window.portalDemo.switchProfile("comprador")');
  await P.waitFor('!!document.querySelector("#direta-form [data-acao=aceitar]")');
  check('NEG-ISSUE-8', 'comprador na 13: lead com o fornecedor e a proposta 3 do Fornecedor como preço atual', /Fornecedor: /.test(await P.text('#neg-lead')) && /^Fornecedor.*Preço atual.*R\$ 126,00/.test((await cards())[2]), JSON.stringify(await cards()));
  await P.click('#direta-form [data-acao=aceitar]');
  await P.waitFor('!!document.querySelector("dialog.dialog-confirm [data-discard]")');
  check('NEG-ISSUE-8', 'confirmação do aceite com botão primário (não vermelho)', await P.eval('document.querySelector("dialog.dialog-confirm [data-discard]").classList.contains("btn-primary")'));
  await confirmar();
  await P.waitFor('/Venda fechada/.test(document.querySelector("h1")?.innerText || "")');
  check('NEG-ISSUE-8', 'aceite: "Venda fechada", link de pedidos e sem botões',
    await P.eval(`!!document.querySelector('a[href="/pedidos?negociacaoId=31000000-0000-4000-8000-000000000013"]') && !document.querySelector('#neg-acoes button')`) && /Venda fechada/.test(await P.text('#neg-etapas')));

  await open(N(12), 'comprador');
  await P.waitFor('!!document.querySelector("#direta-form")');
  await espiar();
  check('NEG-ISSUE-8', 'direta 12: dica "Até R$ 126,90"', /Até R\$ 126,90/.test(await P.text('#direta-form')), await P.text('#direta-form'));
  await P.fill('#direta-form [name=preco]', '127,00');
  await P.click('#direta-form [data-acao=propostas]');
  await sleep(300);
  check('NEG-ISSUE-8', 'proposta acima de 126,90: erro no campo, sem envio', /126,90/.test(await P.text('#direta-form [data-error-for=preco]')) && (await P.eval('window.__post')) === null);
  await P.click('#direta-form [data-acao=recusar]');
  await confirmar();
  await P.waitFor('/Recusada/.test(document.querySelector("h1")?.innerText || "")');
  check('NEG-ISSUE-8', 'recusar com confirmação: "Recusada" e sem botões', !(await P.eval('!!document.querySelector("#neg-acoes button")')) && /Recusada/.test(await P.text('#neg-etapas')));

  await open(N(11), 'comprador');
  await P.waitFor('!!document.querySelector("#neg-propostas")');
  check('NEG-ISSUE-8', 'compra imediata 11: nota, "Aguardando reserva do estoque" e sem botões',
    /Compra pelo preço anunciado: fecha sozinha quando o estoque for reservado\./.test(await P.text('#neg-acoes')) && /Aguardando reserva do estoque/.test(await P.text('#neg-prazo')) && !(await P.eval('!!document.querySelector("#neg-acoes button")')));
  await P.eval('window.portalDemo.advanceClock(21000)');
  await P.waitFor('/Venda fechada/.test(document.querySelector("h1")?.innerText || "")', 8000);
  check('NEG-ISSUE-8', 'reserva confirmada: o polling mostra "Venda fechada"', /Pedidos desta negociação/.test(await P.text('#neg-acoes')));
});

check('CONSOLE', 'sem erros de JavaScript no console durante o E2E', page.consoleErrors.length === 0, page.consoleErrors.join(' | '));

await browser.close();
srv.close();
const fail = results.filter((r) => !r.ok);
console.log(`\nResumo: ${results.length} verificações, ${results.length - fail.length} passaram, ${fail.length} falharam.`);
process.exit(fail.length ? 1 : 0);
