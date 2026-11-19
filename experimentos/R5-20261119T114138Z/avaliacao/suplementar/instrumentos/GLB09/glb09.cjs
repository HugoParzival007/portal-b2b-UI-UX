// UX-GLB-09 (acesso por teclado) — verificação técnica suplementar R5. Só teclado nas interações.
// Uso: BASE=http://127.0.0.1:4311 node glb09.cjs   (servidor de execucao_produto já iniciado)
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE || 'http://127.0.0.1:4311';
const OUT = path.resolve(__dirname, '../../evidencias/UX-GLB-09');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
setTimeout(() => { console.error('TIMEOUT global 280s'); process.exit(2); }, 280000).unref();

const ROUTES = [
  ['/dashboard', 'comprador'], ['/fornecimentos', 'fornecedor'], ['/demandas/nova', 'comprador'],
  ['/negociacoes/NG-2048', 'comprador'], ['/pedidos/PD-4578', 'comprador'],
  ['/fretes/solicitacoes', 'transportadora'], ['/fretes/entregas/FR-1084', 'comprador'],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FOCUS_FN = () => {
  const a = document.activeElement;
  const dialogs = document.querySelectorAll('dialog[open]').length;
  if (!a || a === document.body || a === document.documentElement) return { tag: 'BODY', key: 'BODY', dialogs };
  const r = a.getBoundingClientRect();
  const text = (a.getAttribute('aria-label') || a.innerText || a.value || a.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim().slice(0, 70);
  const all = [...document.querySelectorAll('*')];
  const dlg = a.closest('dialog');
  return {
    tag: a.tagName, id: a.id || '', name: a.name || '', type: a.type || '', text, dialogs,
    inDialog: !!dlg, dialogTitle: dlg ? dlg.querySelector('h2')?.textContent : null,
    x: Math.round(r.x + scrollX), y: Math.round(r.y + scrollY), domIndex: all.indexOf(a),
    visible: r.width > 0 && r.height > 0, tabindex: a.getAttribute('tabindex'),
    key: `${a.tagName}#${a.id}|${a.name || ''}|${text}`,
  };
};
const focus = (page) => page.evaluate(FOCUS_FN);

// Focáveis esperados (visíveis, não inertes, fora de diálogos fechados, tabindex != -1).
const CANDIDATES_FN = () => {
  const sel = 'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const all = [...document.querySelectorAll('*')];
  return [...document.querySelectorAll(sel)].filter((el) => {
    if (el.getAttribute('tabindex') === '-1') return false;
    if (el.closest('[inert]')) return false;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden') return false;
    if (el.type === 'radio' && !el.checked && document.querySelector(`input[type=radio][name="${el.name}"]:checked`)) return false;
    return true;
  }).map((el) => ({ domIndex: all.indexOf(el), tag: el.tagName, id: el.id, text: (el.getAttribute('aria-label') || el.innerText || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 60), tabindex: el.getAttribute('tabindex'), radio: el.type === 'radio' ? el.name : null }));
};

async function openCtx(browser, perfil, viewport = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({ viewport });
  await ctx.addInitScript((p) => { try { if (!sessionStorage.getItem('glb09-init')) { sessionStorage.setItem('portal-demo-perfil', p); sessionStorage.setItem('glb09-init', '1'); } } catch {} }, perfil);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  return { ctx, page };
}
const errors = [];

async function load(page, route) {
  await page.goto(BASE + route);
  await page.waitForSelector('#page-title');
  await sleep(150);
}

// Pressiona Tab até o foco casar com pred(info); devolve info ou null.
async function tabTo(page, pred, max = 250, key = 'Tab') {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press(key);
    const f = await focus(page);
    if (pred(f)) return f;
  }
  return null;
}

async function tabOrder(page, route) {
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
  const seq = [];
  let first = null;
  for (let i = 0; i < 300; i++) {
    await page.keyboard.press('Tab');
    const f = await focus(page);
    if (f.key === 'BODY') { if (seq.length) break; continue; }
    if (first && f.key === first.key && f.domIndex === first.domIndex) break;
    if (!first) first = f;
    seq.push(f);
  }
  const wrapped = seq.length < 300;
  // Shift+Tab a partir do último
  const back = [];
  for (let i = 0; i < seq.length + 2; i++) {
    await page.keyboard.press('Shift+Tab');
    const f = await focus(page);
    back.push(f.key);
  }
  const candidates = await page.evaluate(CANDIDATES_FN);
  const visited = new Set(seq.map((s) => s.domIndex));
  const missing = candidates.filter((c) => !visited.has(c.domIndex));
  let domBackJumps = 0;
  for (let i = 1; i < seq.length; i++) if (seq[i].domIndex < seq[i - 1].domIndex) domBackJumps++;
  const positiveTabindex = candidates.filter((c) => c.tabindex && Number(c.tabindex) > 0);
  // Ordem reversa esperada: a partir do primeiro (onde o Tab dá a volta), Shift+Tab percorre o fim em sentido inverso
  const fwdKeys = seq.map((s) => s.key);
  const backFiltered = back.filter((k) => k !== 'BODY');
  const expectedBack = [...fwdKeys].reverse();
  let shiftMatch = true;
  for (let i = 0; i < Math.min(backFiltered.length, expectedBack.length); i++) if (backFiltered[i] !== expectedBack[i]) { shiftMatch = false; break; }
  return {
    route, count: seq.length, wrappedToStart: wrapped, order: seq.map((s) => ({ key: s.key, x: s.x, y: s.y, domIndex: s.domIndex, visible: s.visible })),
    invisibleFocused: seq.filter((s) => !s.visible).map((s) => s.key),
    missingFromTab: missing, domBackJumps, positiveTabindex, shiftTabMatchesReverse: shiftMatch,
    shiftTabFirst: backFiltered.slice(0, 8),
  };
}

// Abre diálogo/gaveta com a tecla, verifica foco interno, contenção por Tab, Escape e retorno.
async function dialogCycle(page, label, pred, key = 'Enter', { tabsInside = 12 } = {}) {
  const trig = await tabTo(page, pred);
  if (!trig) return { label, ok: false, error: 'gatilho não alcançado por Tab' };
  await page.keyboard.press(key === 'Space' ? ' ' : key);
  await sleep(250);
  const opened = await focus(page);
  const inside = [];
  for (let i = 0; i < tabsInside; i++) { await page.keyboard.press('Tab'); inside.push(await focus(page)); }
  const escapedFocus = inside.filter((f) => !f.inDialog && f.key !== 'BODY').map((f) => f.key);
  const leftToBody = inside.filter((f) => f.key === 'BODY').length;
  await page.keyboard.press('Escape');
  await sleep(250);
  const after = await focus(page);
  const res = {
    label, key, trigger: trig.key, dialogsAfterOpen: opened.dialogs, focusOnOpen: opened.key, focusInDialogOnOpen: !!opened.inDialog,
    tabStayedInDialog: escapedFocus.length === 0, focusEscapedTo: escapedFocus.slice(0, 3), tabLeftToBrowserChrome: leftToBody,
    dialogsAfterEscape: after.dialogs, focusAfterEscape: after.key, returnedToTrigger: after.key === trig.key,
  };
  res.ok = res.dialogsAfterOpen >= 1 && res.focusInDialogOnOpen && res.dialogsAfterEscape === 0 && res.returnedToTrigger;
  return res;
}

const txt = (s) => (f) => f.text && f.text.includes(s);
const idIs = (s) => (f) => f.id === s;

async function routeActions(page, route) {
  const acts = [];
  const reload = () => load(page, route);
  if (route === '/dashboard') {
    await reload();
    // skip link
    await page.keyboard.press('Tab'); const sk = await focus(page); await page.keyboard.press('Enter'); await sleep(100);
    acts.push({ label: 'skip-link Enter', first: sk.key, focusAfter: (await focus(page)).key, ok: sk.text.includes('Pular') && (await focus(page)).id === 'main-content' });
    await reload(); acts.push(await dialogCycle(page, 'Ver todas as operações (aria-disabled) -> aviso', txt('Ver todas as operações'), 'Enter'));
    await reload(); acts.push(await dialogCycle(page, 'Notificações', idIs('btn-bell'), 'Space'));
    await reload(); acts.push(await dialogCycle(page, 'Controles do demo (gaveta)', idIs('btn-demo'), 'Enter', { tabsInside: 30 }));
    await reload(); acts.push(await dialogCycle(page, 'Menu Produtos (fora do recorte)', txt('Produtos'), 'Space'));
    await reload(); acts.push(await dialogCycle(page, 'Conta', idIs('btn-account'), 'Enter'));
    await reload(); acts.push(await dialogCycle(page, 'Busca global (submit por Enter no campo)', idIs('global-q'), 'Enter'));
    await reload();
    const nd = await tabTo(page, (f) => f.tag === 'A' && f.text.includes('Nova demanda') && !f.text.includes('Demandas'));
    await page.keyboard.press('Enter'); await sleep(250);
    const f = await focus(page);
    acts.push({ label: 'Link Nova demanda Enter', trigger: nd && nd.key, url: page.url(), focusAfter: f.key, ok: !!nd && page.url().endsWith('/demandas/nova') && f.id === 'page-title' });
  }
  if (route === '/fornecimentos') {
    await reload(); acts.push(await dialogCycle(page, 'Novo fornecimento (modal)', idIs('btn-novo-for'), 'Enter', { tabsInside: 25 }));
    await reload(); acts.push(await dialogCycle(page, 'Ações da linha', (f) => f.tag === 'BUTTON' && f.text.startsWith('Ações de'), 'Space'));
    // Modal sujo: digita e tenta Escape -> confirmação empilhada
    await reload();
    const trig = await tabTo(page, idIs('btn-novo-for'));
    await page.keyboard.press('Enter'); await sleep(250);
    await page.keyboard.type('Milho teste'); await page.keyboard.press('Escape'); await sleep(250);
    const conf = await focus(page);
    await page.keyboard.press('Escape'); await sleep(250);
    const afterKeep = await focus(page);
    await page.keyboard.press('Escape'); await sleep(250);
    const conf2 = await focus(page);
    const disc = await tabTo(page, (f) => f.text === 'Descartar', 5);
    await page.keyboard.press('Enter'); await sleep(250);
    const fin = await focus(page);
    acts.push({ label: 'Modal sujo: Escape pede confirmação; Escape mantém; Descartar fecha', trigger: trig.key, confirmOpen: conf.dialogs, confirmFocus: conf.key, afterEscOnConfirm: afterKeep.key, dialogsAfterKeep: afterKeep.dialogs, confirm2: conf2.key, discReached: !!disc, final: fin.key, finalDialogs: fin.dialogs, ok: conf.dialogs === 2 && afterKeep.dialogs === 1 && afterKeep.inDialog && fin.dialogs === 0 && fin.key === trig.key });
  }
  if (route === '/demandas/nova') {
    await reload();
    const sub = await tabTo(page, (f) => f.tag === 'BUTTON' && f.text === 'Continuar');
    await page.keyboard.press('Enter'); await sleep(250);
    const err = await focus(page);
    const nErr = await page.evaluate(() => document.querySelectorAll('[aria-invalid="true"]').length);
    acts.push({ label: 'Continuar (Enter) com campos vazios', trigger: sub && sub.key, focusAfter: err.key, invalidFields: nErr, ok: !!sub && nErr > 0 && ['INPUT', 'SELECT', 'TEXTAREA'].includes(err.tag) });
    // Preenche primeiro campo de texto e tenta sair pelo link -> guarda
    await reload();
    const fld = await tabTo(page, (f) => f.tag === 'INPUT' && f.type === 'text' && f.y > 150);
    await page.keyboard.type('Soja teste');
    const back = await tabTo(page, (f) => f.tag === 'A' && f.text.includes('Voltar ao dashboard'), 250, 'Shift+Tab');
    await page.keyboard.press('Enter'); await sleep(300);
    const conf = await focus(page);
    await page.keyboard.press('Escape'); await sleep(300);
    const after = await focus(page);
    acts.push({ label: 'Guarda de saída (dados digitados): Enter no link, Escape = continuar editando', field: fld && fld.key, trigger: back && back.key, confirmDialogs: conf.dialogs, confirmFocus: conf.key, afterEsc: after.key, url: page.url(), ok: conf.dialogs === 1 && conf.inDialog && after.dialogs === 0 && back && after.key === back.key && page.url().endsWith('/demandas/nova') });
  }
  if (route === '/negociacoes/NG-2048') {
    await reload();
    const rad = await tabTo(page, (f) => f.type === 'radio');
    await page.keyboard.press(' '); await sleep(200);
    const checked = await page.evaluate(() => !!document.querySelector('input[name=proposta]:checked'));
    const fAfter = await focus(page);
    acts.push({ label: 'Radio proposta (Espaço)', trigger: rad && rad.key, checked, focusKept: fAfter.type === 'radio', ok: checked && fAfter.type === 'radio' });
    // Setas mudam a seleção
    await page.keyboard.press('ArrowDown'); await sleep(200);
    const f2 = await focus(page);
    acts.push({ label: 'Radio proposta (ArrowDown)', focus: f2.key, ok: f2.type === 'radio' && f2.key !== fAfter.key });
    acts.push(await dialogCycle(page, 'Enviar contraproposta (modal)', idIs('btn-contra'), 'Enter', { tabsInside: 10 }));
    acts.push(await dialogCycle(page, 'Selecionar fornecedor (modal)', idIs('btn-sel'), 'Space', { tabsInside: 6 }));
  }
  if (route === '/pedidos/PD-4578') {
    await reload(); acts.push(await dialogCycle(page, 'Baixar pedido', txt('Baixar pedido'), 'Enter'));
    await reload(); acts.push(await dialogCycle(page, 'Falar com fornecedor', txt('Falar com fornecedor'), 'Space'));
  }
  if (route === '/fretes/solicitacoes') {
    await reload();
    const s = await tabTo(page, (f) => f.tag === 'BUTTON' && f.text.startsWith('Selecionar'));
    await page.keyboard.press('Enter'); await sleep(250);
    const st = await page.evaluate(() => [...document.querySelectorAll('[data-sel]')].map((b) => b.getAttribute('aria-pressed')));
    const f = await focus(page);
    const hasForm = await page.evaluate(() => !!document.querySelector('form [data-submit]'));
    acts.push({ label: 'Selecionar carga (Enter)', trigger: s && s.key, pressed: st, focusAfter: f.key, formShown: hasForm, ok: !!s && st.includes('true') && hasForm && f.key !== 'BODY' });
    const sub = await tabTo(page, (f) => f.tag === 'BUTTON' && f.text.includes('Enviar cotação'));
    await page.keyboard.press(' '); await sleep(300);
    const e = await focus(page);
    acts.push({ label: 'Enviar cotação vazia (Espaço) -> foco no 1º erro', trigger: sub && sub.key, focusAfter: e.key, ok: !!sub && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.tag) });
    await reload();
    const q = await tabTo(page, (f) => f.tag === 'INPUT' && f.id !== 'global-q' && f.y > 150);
    await page.keyboard.type('zzz-inexistente'); await page.keyboard.press('Enter'); await sleep(300);
    const empty = await page.evaluate(() => /Nenhuma carga/.test(document.body.innerText));
    acts.push({ label: 'Busca de cargas (Enter no campo)', field: q && q.key, emptyStateShown: empty, ok: !!q && empty });
  }
  if (route === '/fretes/entregas/FR-1084') {
    await reload(); acts.push(await dialogCycle(page, 'Reportar ocorrência (modal)', idIs('btn-ocr'), 'Enter', { tabsInside: 10 }));
    await reload(); acts.push(await dialogCycle(page, 'Ver aviso do documento (1ª visita)', (f) => f.text.startsWith('Ver aviso'), 'Space'));
  }
  return acts;
}

// Revisita: abre aviso delegado em #main-content e fecha só com Escape, contando diálogos e foco.
async function stackProbe(page, label, pred) {
  const trig = await tabTo(page, pred);
  if (!trig) return { label, error: 'gatilho não alcançado' };
  await page.keyboard.press('Enter'); await sleep(250);
  const open = await focus(page);
  // Tab dentro do diálogo do topo: confinado?
  const tabs = [];
  for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); tabs.push(await focus(page)); }
  const escSteps = [];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Escape'); await sleep(200);
    const f = await focus(page);
    escSteps.push({ dialogs: f.dialogs, focus: f.key, inDialog: !!f.inDialog });
    if (f.dialogs === 0) break;
  }
  const last = escSteps[escSteps.length - 1];
  await page.keyboard.press('Tab');
  const next = await focus(page);
  return {
    label, trigger: trig.key, dialogsOpened: open.dialogs, focusOnOpen: open.key, focusInTop: open.inDialog,
    tabInsideStayed: tabs.every((t) => t.inDialog || t.key === 'BODY'),
    escapesNeeded: escSteps.length, firstEscapeLeftDialogs: escSteps[0].dialogs, firstEscapeFocus: escSteps[0].focus,
    escSteps, allClosed: last.dialogs === 0, returnedToTrigger: last.focus === trig.key,
    tabAfterClose: next.key, notTrapped: !next.inDialog && next.key !== trig.key,
  };
}

async function revisit(browser, which) {
  const { ctx, page } = await openCtx(browser, 'comprador');
  await ctx.tracing.start({ screenshots: true, snapshots: true, title: `GLB09 revisita ${which}` });
  const out = [];
  const isDash = which === 'dashboard';
  const home = isDash ? '/dashboard' : '/fretes/entregas/FR-1084';
  const probePred = isDash ? txt('Ver todas as operações') : (f) => f.text.startsWith('Ver aviso');
  await load(page, home);
  const navTo = async (label) => {
    const t = await tabTo(page, (f) => f.tag === 'A' && f.text.includes(label) && !f.text.includes('Portal B2B') && f.x < 300);
    if (!t) throw new Error(`item de menu ${label} não alcançado por Tab`);
    await page.keyboard.press('Enter'); await sleep(300);
    navLog.push({ menu: label, link: t.key, url: page.url() });
    return t.key;
  };
  const navLog = [];
  out.push({ visit: 1, via: 'carga inicial', url: page.url(), ...(await stackProbe(page, `${which} visita 1`, probePred)) });
  // visita 2: sai pelo menu e volta pelo menu
  await navTo('Pedidos');
  await navTo(isDash ? 'Visão geral' : 'Fretes');
  out.push({ visit: 2, via: 'menu ida e volta', url: page.url(), ...(await stackProbe(page, `${which} visita 2`, probePred)) });
  // visita 3: sai pelo menu e volta pelo voltar do navegador
  await navTo('Pedidos');
  await page.goBack(); await page.waitForSelector('#page-title'); await sleep(300);
  out.push({ visit: 3, via: 'menu + voltar do navegador', url: page.url(), ...(await stackProbe(page, `${which} visita 3`, probePred)) });
  // visita 4: voltar/avançar do navegador
  await page.goBack(); await sleep(300); await page.goForward(); await sleep(300);
  out.push({ visit: 4, via: 'voltar + avançar do navegador', url: page.url(), ...(await stackProbe(page, `${which} visita 4`, probePred)) });
  out.push({ navLog });
  await page.screenshot({ path: path.join(OUT, `revisita-${which}-final.png`) });
  await ctx.tracing.stop({ path: path.join(OUT, `trace-revisita-${which}.zip`) });
  await ctx.close();
  return out;
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const result = { base: BASE, browser: await browser.version(), viewport: '1440x900', when: new Date().toISOString(), tabOrder: [], actions: {}, mobileDrawer: null, revisits: {}, pageErrors: errors };
  for (const [route, perfil] of ROUTES) {
    const { ctx, page } = await openCtx(browser, perfil);
    await load(page, route);
    result.tabOrder.push({ perfil, ...(await tabOrder(page, route)) });
    result.actions[route] = await routeActions(page, route);
    await page.screenshot({ path: path.join(OUT, `rota${route.replace(/\//g, '_')}.png`) });
    await ctx.close();
    console.log('ok', route);
  }
  // Gaveta do menu em 390x844
  {
    const { ctx, page } = await openCtx(browser, 'comprador', { width: 390, height: 844 });
    await load(page, '/dashboard');
    const r = await dialogCycle(page, 'Menu (gaveta) 390px', idIs('menu-toggle'), 'Enter', { tabsInside: 14 });
    // dialogCycle mede inDialog; gaveta não é <dialog>: refaz medindo #sidebar
    await load(page, '/dashboard');
    await tabTo(page, idIs('menu-toggle')); await page.keyboard.press('Enter'); await sleep(250);
    const inSide = () => page.evaluate(() => !!document.activeElement.closest('#sidebar'));
    const f0 = await focus(page); const s0 = await inSide();
    const seq = [];
    for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); seq.push({ ...(await focus(page)), inSidebar: await inSide() }); }
    await page.keyboard.press('Escape'); await sleep(200);
    const fe = await focus(page);
    const open = await page.evaluate(() => document.body.classList.contains('nav-open'));
    result.mobileDrawer = { focusOnOpen: f0.key, focusInSidebarOnOpen: s0, tabSequence: seq.map((s) => `${s.inSidebar ? '[menu] ' : ''}${s.key}`), focusAfterEscape: fe.key, closed: !open, returnedToToggle: fe.id === 'menu-toggle', ok: s0 && !open && fe.id === 'menu-toggle', rawCycle: r };
    await ctx.close();
  }
  result.revisits.dashboard = await revisit(browser, 'dashboard');
  result.revisits.rastreamento = await revisit(browser, 'rastreamento');
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'glb09-resultado.json'), JSON.stringify(result, null, 2));
  console.log('gravado', path.join(OUT, 'glb09-resultado.json'));
})().catch((e) => { console.error(e); process.exit(1); });
