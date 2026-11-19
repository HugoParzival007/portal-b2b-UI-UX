// TC-GLB-10 (UX-GLB-10) — verificação técnica suplementar R5. Não é verificação humana.
// Uso: node glb10.cjs <baseURL> <dirEvidencias>
// axe-core (wcag2a/2aa/21aa/22aa) em estado base, diálogo aberto e erro de formulário; árvore AX via CDP;
// labels, associação de erro, landmarks/cabeçalhos, tabelas, contraste de texto/bordas/foco;
// caminhada de Tab com estilo computado e recorte PNG por parada; investigação D2 (input[type=date]).
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const AXE = fs.readFileSync('C:/Projetos/portal-b2b-UI-UX/site/node_modules/axe-core/axe.min.js', 'utf8');
const BASE = process.argv[2] || 'http://127.0.0.1:4312';
const OUT = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const ROUTES = [
  ['dashboard', '/dashboard', 'comprador'],
  ['fornecimentos', '/fornecimentos', 'fornecedor'],
  ['demandas-nova', '/demandas/nova', 'comprador'],
  ['negociacao', '/negociacoes/NG-2048', 'comprador'],
  ['pedido', '/pedidos/PD-4578', 'comprador'],
  ['fretes-solicitacoes', '/fretes/solicitacoes', 'transportadora'],
  ['rastreamento', '/fretes/entregas/FR-1084', 'comprador'],
];
const save = (rel, obj) => { const p = path.join(OUT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2)); return rel; };

// ---------- código injetado ----------
const PAGE_HELPERS = `
window.__g = (() => {
  const parse = (c) => { const m = c && c.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const L1 = lum(a), L2 = lum(b); return +((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)).toFixed(2); };
  const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  // fundo efetivo a partir de el (inclusive): compõe camadas até opaco; marca imagem de fundo como desconhecido
  const bgOf = (el) => { const layers = []; let unknown = false; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.backgroundImage && cs.backgroundImage !== 'none') unknown = true; const c = parse(cs.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } } let acc = { r: 255, g: 255, b: 255, a: 1 }; for (let i = layers.length - 1; i >= 0; i--) acc = blend(layers[i], acc); return { color: acc, unknown }; };
  const hex = (c) => c ? '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('') : null;
  const desc = (el) => { if (!el) return null; if (el === document.body) return 'body'; let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; if (el.getAttribute('name')) s += '[name=' + el.getAttribute('name') + ']'; if (el.type && el.tagName === 'INPUT') s += '[type=' + el.type + ']'; const cls = (el.className && typeof el.className === 'string') ? el.className.trim().split(/\\s+/).slice(0, 2).join('.') : ''; if (cls) s += '.' + cls; return s; };
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const focusInfo = (el) => {
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    const oc = parse(cs.outlineColor); const ow = parseFloat(cs.outlineWidth) || 0;
    const outer = bgOf(el.parentElement || el); const inner = bgOf(el);
    const hasOutline = cs.outlineStyle !== 'none' && ow > 0 && oc && oc.a > 0;
    const hasShadow = cs.boxShadow && cs.boxShadow !== 'none';
    return { el: desc(el), text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 60),
      focus: el.matches(':focus'), focusVisible: el.matches(':focus-visible'),
      outline: cs.outline, outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor, outlineOffset: cs.outlineOffset,
      boxShadow: cs.boxShadow, rect: { x: r.x, y: r.y, w: r.width, h: r.height },
      bgAdjacenteOutline: hex(outer.color), bgDesconhecido: outer.unknown,
      contrasteOutlineVsFundo: hasOutline ? ratio(oc.a < 1 ? blend(oc, outer.color) : oc, outer.color) : null,
      contrasteOutlineVsElemento: hasOutline ? ratio(oc.a < 1 ? blend(oc, inner.color) : oc, inner.color) : null,
      indicador: hasOutline ? 'outline' : (hasShadow ? 'box-shadow' : 'NENHUM') };
  };
  const textContrast = () => {
    const out = []; const seen = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (!t.nodeValue.trim()) continue; const el = t.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
      if (!visible(el) || el.closest('[aria-hidden="true"]') || el.closest('.sr-only') || el.closest('script,style,noscript,option,datalist')) continue;
      const cs = getComputedStyle(el); const fg = parse(cs.color); if (!fg) continue;
      const bg = bgOf(el); const fs = parseFloat(cs.fontSize); const bold = +cs.fontWeight >= 700;
      const large = fs >= 24 || (bold && fs >= 18.66);
      const ratioV = ratio(fg.a < 1 ? blend(fg, bg.color) : fg, bg.color); const min = large ? 3 : 4.5;
      const disabled = !!el.closest(':disabled, [aria-disabled="true"]');
      out.push({ el: desc(el), text: t.nodeValue.trim().slice(0, 50), fg: hex(fg), bg: hex(bg.color), bgDesconhecido: bg.unknown, fontSize: fs, bold, large, ratio: ratioV, min, ok: ratioV >= min, disabled });
    }
    return out;
  };
  const controlBorders = () => [...document.querySelectorAll('input:not([type=hidden]), select, textarea')].filter(visible).map((el) => {
    const target = (el.type === 'radio' || el.type === 'checkbox') ? el : el; const cs = getComputedStyle(target);
    const bc = parse(cs.borderTopColor); const bw = parseFloat(cs.borderTopWidth) || 0; const outer = bgOf(el.parentElement);
    return { el: desc(el), borderColor: hex(bc), borderWidth: bw, bgFora: hex(outer.color), appearance: cs.appearance,
      ratio: bc && bw > 0 ? ratio(bc.a < 1 ? blend(bc, outer.color) : bc, outer.color) : null, ok: bc && bw > 0 ? ratio(bc, outer.color) >= 3 : null };
  });
  const labels = () => [...document.querySelectorAll('input:not([type=hidden]), select, textarea')].map((el) => {
    const lab = el.labels ? [...el.labels].map((l) => l.innerText.trim()) : [];
    const al = el.getAttribute('aria-label'); const alb = el.getAttribute('aria-labelledby');
    const lbt = alb ? alb.split(/\\s+/).map((id) => document.getElementById(id)?.innerText.trim() || '').join(' ') : '';
    return { el: desc(el), visivel: visible(el), labels: lab, ariaLabel: al, ariaLabelledby: lbt || null, placeholderSomente: !lab.length && !al && !lbt && !!el.placeholder, ok: lab.some(Boolean) || !!al || !!lbt };
  });
  const errorAssoc = () => [...document.querySelectorAll('[aria-invalid="true"]')].map((el) => {
    const ids = (el.getAttribute('aria-describedby') || '').split(/\\s+/).filter(Boolean);
    const refs = ids.map((id) => { const n = document.getElementById(id); return { id, existe: !!n, hidden: n ? n.hidden || !visible(n) : null, texto: n ? n.textContent.trim() : null, classe: n?.className }; });
    const err = refs.find((r) => r.classe && String(r.classe).includes('field-error') && r.texto && !r.hidden);
    return { el: desc(el), describedby: ids, refs, erroAssociado: !!err, textoErro: err ? err.texto : null };
  });
  const orphanErrors = () => [...document.querySelectorAll('.field-error')].filter((n) => !n.hidden && n.textContent.trim()).map((n) => {
    const referenced = n.id && document.querySelector('[aria-describedby~="' + n.id + '"]');
    return { erro: n.textContent.trim(), id: n.id || null, referenciadoPorCampo: !!referenced, dataErrorFor: n.getAttribute('data-error-for') };
  });
  const structure = () => {
    const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]')].filter(visible).map((h) => ({ nivel: +(h.getAttribute('aria-level') || h.tagName[1]), texto: h.innerText.trim().slice(0, 70) }));
    const saltos = []; for (let i = 1; i < hs.length; i++) if (hs[i].nivel > hs[i - 1].nivel + 1) saltos.push(hs[i - 1].nivel + '->' + hs[i].nivel + ' em "' + hs[i].texto + '"');
    const lm = [...document.querySelectorAll('header,nav,main,aside,footer,form[aria-label],section[aria-labelledby],[role=banner],[role=navigation],[role=main],[role=complementary],[role=search],[role=region],[role=contentinfo]')].map((n) => ({ tag: n.tagName.toLowerCase(), role: n.getAttribute('role'), nome: n.getAttribute('aria-label') || (n.getAttribute('aria-labelledby') && document.getElementById(n.getAttribute('aria-labelledby'))?.innerText.trim()) || null }));
    const tables = [...document.querySelectorAll('table')].map((t) => ({ caption: t.caption ? t.caption.textContent.trim() : null, th: t.querySelectorAll('th').length, thSemScope: [...t.querySelectorAll('th')].filter((th) => !th.getAttribute('scope')).length, theadThScope: [...t.querySelectorAll('thead th')].map((th) => th.getAttribute('scope')), linhasThRow: t.querySelectorAll('tbody th[scope=row]').length, linhasTbody: t.querySelectorAll('tbody tr').length }));
    const status = [...document.querySelectorAll('.tag')].filter(visible).map((s) => ({ texto: s.innerText.trim(), icone: !!s.querySelector('[aria-hidden="true"]'), classe: s.className }));
    return { h1: hs.filter((h) => h.nivel === 1).length, cabecalhos: hs, saltos, landmarks: lm, mainUnico: document.querySelectorAll('main,[role=main]').length, lang: document.documentElement.lang, title: document.title, tabelas: tables, status, statusSemTexto: status.filter((s) => !s.texto.replace(/[●▲◆○✕]/g, '').trim()).length };
  };
  return { focusInfo, textContrast, controlBorders, labels, errorAssoc, orphanErrors, structure, desc, ratio, parse };
})();`;

async function axe(page) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE });
  return page.evaluate(async (tags) => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete'] });
    const m = (x) => ({ id: x.id, impact: x.impact, help: x.help, nodes: x.nodes.map((n) => ({ target: n.target.join(' '), summary: (n.failureSummary || '').slice(0, 300) })) });
    return { violations: r.violations.map(m), incomplete: r.incomplete.map(m), passes: r.passes.length, testEngine: r.testEngine.version };
  }, TAGS);
}

async function helpers(page) { if (!(await page.evaluate(() => !!window.__g))) await page.addScriptTag({ content: PAGE_HELPERS }); }

// árvore AX completa via CDP: controles interativos sem nome
async function axTree(page) {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  await cdp.detach();
  const ROLES = new Set(['button', 'link', 'textbox', 'combobox', 'searchbox', 'checkbox', 'radio', 'spinbutton', 'listbox', 'menuitem', 'tab', 'switch', 'slider', 'dialog', 'alertdialog', 'table', 'navigation', 'main', 'banner', 'complementary', 'search', 'form', 'region']);
  const items = nodes.filter((n) => !n.ignored && ROLES.has(n.role?.value)).map((n) => ({ role: n.role.value, name: n.name?.value || '', invalid: (n.properties || []).find((p) => p.name === 'invalid')?.value?.value, required: (n.properties || []).find((p) => p.name === 'required')?.value?.value, describedBy: n.description?.value || '' }));
  const INTERACT = new Set(['button', 'link', 'textbox', 'combobox', 'searchbox', 'checkbox', 'radio', 'spinbutton', 'listbox', 'switch', 'slider', 'dialog', 'alertdialog']);
  return { total: items.length, semNome: items.filter((i) => INTERACT.has(i.role) && !i.name.trim()), itens: items };
}

// conta pixels da cor do indicador num anel ao redor do elemento (fora da caixa, até 7px) — feito em página auxiliar
async function ringPixels(aux, pngBuf, elRect, clip, colorHex) {
  return aux.evaluate(async ({ b64, er, clip, colorHex }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data; const sx = img.width / clip.width;
    const tr = parseInt(colorHex.slice(1, 3), 16), tg = parseInt(colorHex.slice(3, 5), 16), tb = parseInt(colorHex.slice(5, 7), 16);
    const x0 = (er.x - clip.x), y0 = (er.y - clip.y), x1 = x0 + er.w, y1 = y0 + er.h; let ring = 0, inside = 0;
    for (let py = 0; py < c.height; py++) for (let px = 0; px < c.width; px++) {
      const X = px / sx, Y = py / sx; const i = (py * c.width + px) * 4;
      const near = Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) < 90;
      if (!near) continue;
      const out = X < x0 || X > x1 || Y < y0 || Y > y1; const within = X >= x0 - 7 && X <= x1 + 7 && Y >= y0 - 7 && Y <= y1 + 7;
      if (out && within) ring++; else if (!out) inside++;
    }
    return { pxAnel: ring, pxInterno: inside };
  }, { b64: pngBuf.toString('base64'), er: elRect, clip, colorHex });
}

async function diffPixels(aux, a, b) {
  return aux.evaluate(async ({ a, b }) => {
    const load = async (x) => { const i = new Image(); i.src = 'data:image/png;base64,' + x; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
    const A = await load(a), B = await load(b); if (A.width !== B.width || A.height !== B.height) return { tamanhoDiferente: true };
    let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let i = 0; i < A.data.length; i += 4) { const d = Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]); if (d > 60) { n++; const p = i / 4, x = p % A.width, y = (p / A.width) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }
    return { pxDiferentesDaBase: n, caixaDiferenca: n ? { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } : null };
  }, { a: a.toString('base64'), b: b.toString('base64') });
}

async function cropFocused(page, aux, relPng) {
  const info = await page.evaluate(() => { const el = document.activeElement; return el && el !== document.body ? window.__g.focusInfo(el) : null; });
  if (!info) return { info: null };
  const vp = page.viewportSize(); const r = info.rect; const pad = 12;
  const clip = { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad) };
  clip.width = Math.max(1, Math.min(vp.width, r.x + r.w + pad) - clip.x); clip.height = Math.max(1, Math.min(vp.height, r.y + r.h + pad) - clip.y);
  let px = null;
  if (r.w > 0 && r.h > 0 && clip.width > 2 && clip.height > 2) {
    const buf = await page.screenshot({ clip });
    fs.mkdirSync(path.dirname(path.join(OUT, relPng)), { recursive: true }); fs.writeFileSync(path.join(OUT, relPng), buf);
    px = await ringPixels(aux, buf, r, clip, '#1d4ed8');
  }
  return { info, png: px ? relPng : null, clip, pixels: px };
}

async function tabWalk(page, aux, dir, max = 90, scopeSel = null) {
  const stops = []; let firstKey = null;
  for (let i = 1; i <= max; i++) {
    await page.keyboard.press('Tab'); await page.waitForTimeout(40);
    const key = await page.evaluate(() => { const a = document.activeElement; return a ? window.__g.desc(a) + '|' + Math.round(a.getBoundingClientRect().y + scrollY) + '|' + Math.round(a.getBoundingClientRect().x) : 'null'; });
    if (i > 1 && key === firstKey && !key.includes('type=date')) break;
    if (i === 1) firstKey = key;
    const c = await cropFocused(page, aux, `${dir}/tab_${String(i).padStart(3, '0')}.png`);
    const inScope = scopeSel ? await page.evaluate((s) => !!document.activeElement.closest(s), scopeSel) : null;
    stops.push({ n: i, ...c.info, png: c.png, pixels: c.pixels, dentroDoEscopo: inScope });
    if (key.startsWith('body')) break;
  }
  return stops;
}

const summarize = (stops) => {
  const semIndicador = stops.filter((s) => s.el && s.indicador === 'NENHUM');
  const semPixel = stops.filter((s) => s.pixels && s.pixels.pxAnel < 10);
  const baixoContraste = stops.filter((s) => s.contrasteOutlineVsFundo != null && s.contrasteOutlineVsFundo < 3);
  const naoFocusVisible = stops.filter((s) => s.el && s.focusVisible === false);
  return { paradas: stops.length, semIndicador: semIndicador.map((s) => s.n + ':' + s.el), semPixelNoAnel: semPixel.map((s) => s.n + ':' + s.el + ' (' + s.pixels.pxAnel + 'px)'), outlineContraste_lt3: baixoContraste.map((s) => s.n + ':' + s.el + ' ' + s.contrasteOutlineVsFundo), naoFocusVisible: naoFocusVisible.map((s) => s.n + ':' + s.el), minContrasteOutline: Math.min(...stops.filter((s) => s.contrasteOutlineVsFundo != null).map((s) => s.contrasteOutlineVsFundo)) };
};

async function snapshotState(page, aux, slug, state, opts = {}) {
  await helpers(page);
  const res = { estado: state };
  res.axe = await axe(page);
  res.ax = await axTree(page);
  res.labels = await page.evaluate(() => window.__g.labels());
  res.errosAssociados = await page.evaluate(() => window.__g.errorAssoc());
  res.errosOrfaos = await page.evaluate(() => window.__g.orphanErrors());
  res.estrutura = await page.evaluate(() => window.__g.structure());
  res.contrasteTexto = await page.evaluate(() => window.__g.textContrast());
  res.bordasControles = await page.evaluate(() => window.__g.controlBorders());
  res.ariaSnapshot = await page.locator('body').ariaSnapshot().catch((e) => 'erro: ' + e.message);
  await page.screenshot({ path: path.join(OUT, slug, `${state}.png`), fullPage: !opts.dialog });
  save(`${slug}/${state}.json`, res);
  const falhasTexto = res.contrasteTexto.filter((t) => !t.ok && !t.disabled);
  return {
    estado: state,
    axeViolacoes: res.axe.violations.map((v) => `${v.id}(${v.impact}) x${v.nodes.length}: ${v.nodes.map((n) => n.target).slice(0, 4).join(' ; ')}`),
    axeIncompletos: res.axe.incomplete.map((v) => `${v.id} x${v.nodes.length}`),
    axSemNome: res.ax.semNome,
    camposSemLabel: res.labels.filter((l) => l.visivel && !l.ok).map((l) => l.el),
    camposSoPlaceholder: res.labels.filter((l) => l.placeholderSomente).map((l) => l.el),
    errosAssociados: res.errosAssociados.map((e) => `${e.el}: ${e.erroAssociado ? 'OK "' + e.textoErro + '"' : 'SEM ERRO VISÍVEL REFERENCIADO'}`),
    errosOrfaos: res.errosOrfaos.filter((o) => !o.referenciadoPorCampo),
    h1: res.estrutura.h1, saltosCabecalho: res.estrutura.saltos, mainUnico: res.estrutura.mainUnico,
    tabelas: res.estrutura.tabelas, statusSemTexto: res.estrutura.statusSemTexto, statusTotal: res.estrutura.status.length,
    textoContrasteFalhas: falhasTexto.map((t) => `${t.el} "${t.text}" ${t.fg}/${t.bg} ${t.ratio}<${t.min}${t.bgDesconhecido ? ' (fundo c/ imagem)' : ''}`),
    textoContrasteMin: Math.min(...res.contrasteTexto.filter((t) => !t.disabled).map((t) => t.ratio)),
    textosAvaliados: res.contrasteTexto.length,
    bordasControles_lt3: res.bordasControles.filter((b) => b.ok === false).map((b) => `${b.el} ${b.borderColor}/${b.bgFora} ${b.ratio}`),
    bordasControlesMin: Math.min(...res.bordasControles.filter((b) => b.ratio != null).map((b) => b.ratio)),
  };
}

async function setup(browser, perfil) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR', reducedMotion: 'reduce' });
  await ctx.addInitScript((p) => { try { if (!sessionStorage.getItem('__glb10')) { sessionStorage.setItem('portal-demo-perfil', p); sessionStorage.setItem('__glb10', '1'); } } catch {} }, perfil);
  return ctx;
}

async function openRoute(ctx, url) {
  const page = await ctx.newPage();
  await page.goto(BASE + url, { waitUntil: 'networkidle' });
  await page.waitForSelector('#page-title', { timeout: 10000 });
  await page.waitForTimeout(300);
  await page.addScriptTag({ content: PAGE_HELPERS });
  return page;
}

async function submitEmpty(page, formSel, submitSel) {
  await page.click(`${formSel} ${submitSel || '[type=submit]'}`);
  await page.waitForTimeout(400);
}

// ---------- D2: input[type=date] ----------
async function dateProbe(page, aux, dir, inputSel, label) {
  const steps = []; let baseBuf = null;
  await page.locator(inputSel).scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, 150));
  const rec = async (acao) => {
    const st = await page.evaluate((s) => { const el = document.querySelector(s); const a = document.activeElement; return { activeElement: window.__g.desc(a), ativoEhOCampo: a === el, focus: el.matches(':focus'), focusWithin: el.matches(':focus-within'), focusVisible: el.matches(':focus-visible'), documentHasFocus: document.hasFocus(), valor: el.value, outline: getComputedStyle(el).outline, outlineOffset: getComputedStyle(el).outlineOffset, boxShadow: getComputedStyle(el).boxShadow }; }, inputSel);
    const r = await page.locator(inputSel).boundingBox();
    const pad = 16; const clip = { x: r.x - pad, y: r.y - pad, width: r.width + 2 * pad, height: r.height + 2 * pad };
    const buf = await page.screenshot({ clip }); const rel = `${dir}/${label}_${String(steps.length + 1).padStart(2, '0')}.png`;
    fs.mkdirSync(path.dirname(path.join(OUT, rel)), { recursive: true }); fs.writeFileSync(path.join(OUT, rel), buf);
    const px = await ringPixels(aux, buf, { x: r.x, y: r.y, w: r.width, h: r.height }, clip, '#1d4ed8');
    if (!baseBuf) baseBuf = buf; const df = await diffPixels(aux, buf, baseBuf);
    steps.push({ passo: steps.length + 1, acao, ...st, png: rel, clip, ...px, ...df, contornoPresentePixels: px.pxAnel >= 10 });
  };
  // linha de base sem foco
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await rec('sem foco (linha de base)');
  // entrar por Tab a partir do elemento focável anterior
  await page.evaluate((s) => { const el = document.querySelector(s); const all = [...document.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter((n) => n.getBoundingClientRect().width > 0); const i = all.indexOf(el); (all[i - 1] || document.body).focus(); }, inputSel);
  await page.keyboard.press('Tab'); await rec('Tab para dentro (segmento 1)');
  await page.keyboard.press('Tab'); await rec('Tab (segmento 2?)');
  await page.keyboard.press('Tab'); await rec('Tab (segmento 3?)');
  await page.keyboard.press('Tab'); await rec('Tab (sai do campo?)');
  { const r = await page.locator(inputSel).boundingBox(); const z = { x: r.x + r.width - 48, y: r.y - 6, width: 54, height: r.height + 12 };
    fs.writeFileSync(path.join(OUT, dir, label + '_icone_4a_parada.png'), await page.screenshot({ clip: z, scale: 'device' })); }
  await page.keyboard.press('Shift+Tab'); await rec('Shift+Tab (volta ao último segmento)');
  await page.keyboard.press('Shift+Tab'); await rec('Shift+Tab (segmento anterior)');
  await page.keyboard.press('Shift+Tab'); await rec('Shift+Tab (primeiro segmento)');
  await page.keyboard.press('ArrowRight'); await rec('ArrowRight');
  await page.keyboard.press('ArrowRight'); await rec('ArrowRight');
  await page.keyboard.press('ArrowLeft'); await rec('ArrowLeft');
  await page.keyboard.press('ArrowLeft'); await rec('ArrowLeft (primeiro segmento)');
  await page.keyboard.press('ArrowUp'); await rec('ArrowUp no segmento dia');
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); await rec('re-entrada por Tab');
  await page.keyboard.type('15'); await rec('digita dia 15 (avança p/ mês)');
  await page.keyboard.type('12'); await rec('digita mês 12 (avança p/ ano)');
  await page.keyboard.type('2026'); await rec('digita ano 2026');
  await page.keyboard.press('Tab'); await rec('Tab (após preencher)');
  // por clique do mouse (comparação: :focus-visible esperado false para não-texto? input aceita teclado => true)
  const box = await page.locator(inputSel).boundingBox();
  await page.mouse.click(box.x + 12, box.y + box.height / 2); await rec('clique no segmento dia');
  return steps;
}

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const auxCtx = await browser.newContext(); const aux = await auxCtx.newPage(); await aux.setContent('<html><body></body></html>');
  const resumo = { inicio: new Date().toISOString(), base: BASE, navegador: browser.version(), viewport: '1440x900', axeTags: TAGS, rotas: {} };
  const ONLY = process.env.GLB10_ONLY ? process.env.GLB10_ONLY.split(',') : null;
  if (ONLY && fs.existsSync(path.join(OUT, 'resumo.json'))) Object.assign(resumo, { rotas: JSON.parse(fs.readFileSync(path.join(OUT, 'resumo.json'), 'utf8')).rotas, reexecucaoParcial: ONLY });
  for (const [slug, url, perfil] of ROUTES) {
    if (ONLY && !ONLY.includes(slug)) continue;
    const ctx = await setup(browser, perfil);
    await ctx.tracing.start({ screenshots: true, snapshots: true, title: slug });
    const R = { url, perfil, estados: [], tab: {} };
    try {
      let page = await openRoute(ctx, url);
      R.perfilAtivo = await page.$eval('#perfil-select', (s) => s.value);
      R.h1 = await page.$eval('#page-title', (h) => h.innerText);
      R.estados.push(await snapshotState(page, aux, slug, 'base'));
      // caminhada de Tab no estado base, a partir do início do documento
      await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
      const stops = await tabWalk(page, aux, `${slug}/tab_base`);
      save(`${slug}/tab_base.json`, stops); R.tab.base = summarize(stops);

      // estados com diálogo e erro
      if (slug === 'dashboard' || slug === 'pedido') {
        await page.click('#btn-demo'); await page.waitForSelector('dialog[open]');
        R.estados.push(await snapshotState(page, aux, slug, 'dialogo_controles_demo', { dialog: true }));
        const st = await tabWalk(page, aux, `${slug}/tab_dialogo`, 40, 'dialog'); save(`${slug}/tab_dialogo.json`, st); R.tab.dialogo = summarize(st);
        R.tab.dialogo.focoPresoNoDialogo = st.every((s) => s.dentroDoEscopo);
        await page.keyboard.press('Escape'); await page.waitForTimeout(300);
      }
      if (slug === 'fornecimentos') {
        await page.click('#btn-novo-for'); await page.waitForSelector('dialog[open] #for-form');
        R.estados.push(await snapshotState(page, aux, slug, 'drawer_novo', { dialog: true }));
        await submitEmpty(page, '#for-form');
        R.estados.push(await snapshotState(page, aux, slug, 'drawer_erros', { dialog: true }));
        const st = await tabWalk(page, aux, `${slug}/tab_drawer_erros`, 40, 'dialog'); save(`${slug}/tab_drawer_erros.json`, st); R.tab.drawerErros = summarize(st);
        R.tab.drawerErros.focoPresoNoDialogo = st.every((s) => s.dentroDoEscopo);
        await page.fill('#for-form [name=produto]', 'x'); await page.keyboard.press('Escape'); await page.waitForTimeout(300);
        if (await page.$('dialog.dialog-confirm[open]')) R.estados.push(await snapshotState(page, aux, slug, 'confirmar_descartar', { dialog: true }));
      }
      if (slug === 'demandas-nova') {
        await page.fill('#dem-form [name=data]', '2000-01-01').catch(() => {});
        await submitEmpty(page, '#dem-form');
        R.estados.push(await snapshotState(page, aux, slug, 'erros_etapa1'));
        const st = await tabWalk(page, aux, `${slug}/tab_erros`, 90); save(`${slug}/tab_erros.json`, st); R.tab.erros = summarize(st);
        // erro de tipo (radio) — desmarca e envia para ver se o erro do fieldset é associado
        await page.evaluate(() => document.querySelectorAll('#dem-form [name=tipo]').forEach((r) => { r.checked = false; }));
        await submitEmpty(page, '#dem-form');
        R.estados.push(await snapshotState(page, aux, slug, 'erros_tipo_sem_selecao'));
        page = await openRoute(ctx, url);
        R.d2_demanda_data = await dateProbe(page, aux, `${slug}/d2`, '#dem-form [name=data]', 'data');
      }
      if (slug === 'negociacao') {
        const radio = page.locator('[name=proposta]:not([disabled])').first();
        if (await radio.count()) { await radio.click(); await page.waitForTimeout(300); }
        R.botoesHabilitados = await page.evaluate(() => ({ contra: !document.querySelector('#btn-contra').disabled, sel: !document.querySelector('#btn-sel').disabled }));
        if (R.botoesHabilitados.contra) {
          await page.click('#btn-contra'); await page.waitForSelector('dialog[open] #ctp-form');
          R.estados.push(await snapshotState(page, aux, slug, 'dialogo_contraproposta', { dialog: true }));
          await submitEmpty(page, '#ctp-form');
          R.estados.push(await snapshotState(page, aux, slug, 'contraproposta_erros', { dialog: true }));
          const st = await tabWalk(page, aux, `${slug}/tab_ctp_erros`, 40, 'dialog'); save(`${slug}/tab_ctp_erros.json`, st); R.tab.ctpErros = summarize(st);
          R.tab.ctpErros.focoPresoNoDialogo = st.every((s) => s.dentroDoEscopo);
          await page.keyboard.press('Escape'); await page.waitForTimeout(300);
          if (await page.$('dialog.dialog-confirm[open]')) { await page.click('dialog.dialog-confirm [data-discard]'); await page.waitForTimeout(300); }
        }
        if (R.botoesHabilitados.sel) {
          await page.click('#btn-sel'); await page.waitForSelector('dialog[open]');
          R.estados.push(await snapshotState(page, aux, slug, 'dialogo_selecao', { dialog: true }));
          await page.keyboard.press('Escape'); await page.waitForTimeout(300);
        }
      }
      if (slug === 'fretes-solicitacoes') {
        R.d2_filtro_data = await dateProbe(page, aux, `${slug}/d2`, '#frt-dt', 'filtro');
        page = await openRoute(ctx, url);
        await page.click('[data-sel]'); await page.waitForSelector('#quote-form');
        R.estados.push(await snapshotState(page, aux, slug, 'cotacao_aberta'));
        R.d2_cotacao_entrega = await dateProbe(page, aux, `${slug}/d2`, '#quote-form [name=entrega]', 'entrega');
        await page.fill('#quote-form [name=entrega]', '');
        await submitEmpty(page, '#quote-form');
        R.estados.push(await snapshotState(page, aux, slug, 'cotacao_erros'));
        const st = await tabWalk(page, aux, `${slug}/tab_cotacao_erros`, 120); save(`${slug}/tab_cotacao_erros.json`, st); R.tab.cotacaoErros = summarize(st);
      }
      if (slug === 'rastreamento') {
        await page.click('#btn-ocr'); await page.waitForSelector('dialog[open] #ocr-form');
        R.estados.push(await snapshotState(page, aux, slug, 'dialogo_ocorrencia', { dialog: true }));
        await submitEmpty(page, '#ocr-form');
        R.estados.push(await snapshotState(page, aux, slug, 'ocorrencia_erros', { dialog: true }));
        const st = await tabWalk(page, aux, `${slug}/tab_ocr_erros`, 40, 'dialog'); save(`${slug}/tab_ocr_erros.json`, st); R.tab.ocrErros = summarize(st);
        R.tab.ocrErros.focoPresoNoDialogo = st.every((s) => s.dentroDoEscopo);
      }
    } catch (e) { R.erroInstrumento = String(e && e.stack || e); }
    await ctx.tracing.stop({ path: path.join(OUT, slug, 'trace.zip') });
    await ctx.close();
    resumo.rotas[slug] = R;
    save('resumo.json', resumo);
    console.log(slug, 'ok', R.erroInstrumento ? 'ERRO ' + R.erroInstrumento.split('\n')[0] : '');
  }
  resumo.fim = new Date().toISOString();
  save('resumo.json', resumo);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
