// TC-GLB-11: 21 cenarios (7 rotas x 3 larguras) + reflow 320 CSS px + zoom nativo 200% (perfil Chrome).
// Uso: node glb11.cjs   (servidor do produto em http://127.0.0.1:4313)
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const fs = require('fs'); const os = require('os'); const path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://127.0.0.1:4313';
const OUT = path.resolve(__dirname, '../../evidencias/UX-GLB-11');
const ZL = 3.8017840169239308; // nivel de zoom do Chrome para 200% (log 2 / log 1.2)

const ROUTES = [
  { path: '/dashboard', perfil: 'comprador', primary: 'a.btn-primary[href="/demandas/nova"]' },
  { path: '/fornecimentos', perfil: 'fornecedor', primary: '#btn-novo-for' },
  { path: '/demandas/nova', perfil: 'comprador', primary: '#dem-form button[type=submit]' },
  // Selecionar fornecedor fica desabilitado ate escolher uma proposta (comportamento previsto): escolhe PROP-1 antes.
  { path: '/negociacoes/NG-2048', perfil: 'comprador', primary: '#btn-sel', prep: 'input[name=proposta][value=PROP-1]' },
  { path: '/pedidos/PD-4578', perfil: 'comprador', primary: '.head-actions button' },
  { path: '/fretes/solicitacoes', perfil: 'transportadora', primary: '[data-sel]' },
  { path: '/fretes/entregas/FR-1084', perfil: 'comprador', primary: '#btn-ocr' },
];
const slug = (p) => p.replace(/^\//, '').replace(/\//g, '_');

// Medicoes dentro da pagina. body tem overflow-x:hidden, entao alem de scrollWidth
// procuramos elementos visiveis que saem da janela fora de um conteiner com rolagem propria.
function measure() {
  const vw = document.documentElement.clientWidth;
  const de = document.documentElement, b = document.body;
  const isScroller = (el) => { const s = getComputedStyle(el); return /(auto|scroll)/.test(s.overflowX) && el !== b && el !== de; };
  const scrollAncestor = (el) => { for (let p = el.parentElement; p && p !== b; p = p.parentElement) if (isScroller(p)) return p; return null; };
  const visible = (el) => {
    const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (s.display === 'none' || s.visibility === 'hidden' || r.width < 2 || r.height < 2) return false;
    if (el.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
    if (s.clip && s.clip !== 'auto') return false; // sr-only
    for (let p = el; p; p = p.parentElement) { const ps = getComputedStyle(p); if (ps.clipPath && ps.clipPath !== 'none') return false; if (ps.clip && ps.clip !== 'auto' && ps.position === 'absolute') return false; }
    return true;
  };
  const desc = (el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''} "${(el.innerText || el.value || '').trim().slice(0, 50)}"`;
  const all = [...document.querySelectorAll('body *')].filter(visible);
  const offscreen = []; const clipped = [];
  for (const el of all) {
    if (el.matches('.skip-link') || el.closest('.skip-link')) continue; // so aparece com foco
    const sidebar = el.closest('#sidebar');
    if (sidebar && sidebar.getBoundingClientRect().right <= 0) continue; // gaveta fechada fora da tela
    const r = el.getBoundingClientRect();
    if ((r.right > vw + 1 || r.left < -1) && !scrollAncestor(el)) offscreen.push({ el: desc(el), left: Math.round(r.left), right: Math.round(r.right) });
    const s = getComputedStyle(el);
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (hasText && !isScroller(el) && (s.overflowX !== 'visible' || s.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 1) clipped.push({ el: desc(el), sw: el.scrollWidth, cw: el.clientWidth });
    if (hasText && s.overflowY === 'hidden' && el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0) clipped.push({ el: desc(el), sh: el.scrollHeight, ch: el.clientHeight, eixo: 'y' });
  }
  const tables = [...document.querySelectorAll('main table')].filter(visible).map((t) => {
    const w = t.closest('.table-scroll'); const sa = scrollAncestor(t);
    return { caption: t.caption ? t.caption.innerText.trim().slice(0, 60) : null, wrapper: w ? { role: w.getAttribute('role'), label: w.getAttribute('aria-label'), tabindex: w.getAttribute('tabindex') } : null,
      ownScroll: sa ? sa.scrollWidth > sa.clientWidth + 1 : false, tableW: Math.round(t.getBoundingClientRect().width), containerW: sa ? sa.clientWidth : null };
  });
  const controls = [...document.querySelectorAll('main input, main select, main textarea, main button, main a.btn, dialog input, dialog select, dialog textarea, dialog button')].filter(visible).map((c) => {
    // radio/checkbox dentro de <label>: a area clicavel efetiva e o label
    const r = (c.matches('input[type=radio],input[type=checkbox]') && c.closest('label') ? c.closest('label') : c).getBoundingClientRect();
    return { el: desc(c), w: Math.round(r.width), h: Math.round(r.height), inView: r.left >= -1 && r.right <= vw + 1, inScroller: !!scrollAncestor(c) };
  });
  const badControls = controls.filter((c) => (!c.inView && !c.inScroller) || c.w < 24 || c.h < 24);
  return {
    vw, innerWidth, innerHeight, dpr: devicePixelRatio, vvScale: visualViewport.scale, vvWidth: visualViewport.width,
    docScrollWidth: de.scrollWidth, docClientWidth: de.clientWidth, bodyScrollWidth: b.scrollWidth, bodyClientWidth: b.clientWidth,
    noHScroll: de.scrollWidth <= de.clientWidth && b.scrollWidth <= b.clientWidth,
    offscreen: offscreen.slice(0, 30), offscreenCount: offscreen.length, clipped: clipped.slice(0, 30), clippedCount: clipped.length,
    tables, controlsCount: controls.length, badControls: badControls.slice(0, 30), badControlsCount: badControls.length,
    h1: (document.querySelector('h1') || {}).innerText,
  };
}

async function waitReady(page) {
  await page.waitForFunction(() => { const m = document.getElementById('main-content'); return m && document.querySelector('h1') && !/Carregando/.test(m.innerText.slice(0, 200)); }, null, { timeout: 15000 });
  await page.waitForTimeout(300);
}

async function runScenario(page, r, tag) {
  const id = `${tag}__${slug(r.path)}`;
  const res = { id, route: r.path, perfil: r.perfil, tag };
  try {
    await page.goto(BASE + r.path, { waitUntil: 'load', timeout: 20000 });
    await waitReady(page);
    res.m = await page.evaluate(measure);
    await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true });
    if (r.prep) { const pl = page.locator(r.prep).first(); await pl.scrollIntoViewIfNeeded(); await pl.check({ timeout: 5000 }); res.prep = r.prep; await page.waitForTimeout(200); }
    const loc = page.locator(r.primary).first();
    await loc.scrollIntoViewIfNeeded({ timeout: 5000 });
    const box = await loc.boundingBox();
    res.primary = { selector: r.primary, text: (await loc.innerText()).trim(), visible: await loc.isVisible(), enabled: await loc.isEnabled(), box };
    res.primary.hitTest = await loc.evaluate((el) => { const b = el.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!hit && (hit === el || el.contains(hit)); });
    res.primary.inViewportX = !!box && box.x >= 0 && box.x + box.width <= res.m.vw + 1;
    await loc.click({ trial: true, timeout: 5000 }); res.primary.trialClick = true;
    const before = page.url();
    await loc.click({ timeout: 5000 });
    await page.waitForTimeout(500);
    res.primary.after = await page.evaluate(() => ({ url: location.pathname, dialog: (document.querySelector('dialog[open] h2') || {}).innerText || null, summary: (document.querySelector('.form-summary:not([hidden])') || {}).innerText || null, selected: (document.querySelector('[data-sel][aria-pressed="true"]') || {}).innerText || null }));
    res.primary.effect = res.primary.after.url !== new URL(before).pathname || !!res.primary.after.dialog || !!res.primary.after.summary || !!res.primary.after.selected;
    res.afterAction = await page.evaluate(measure); // dialogo/painel aberto tambem sem corte
    await page.screenshot({ path: path.join(OUT, `${id}__apos_acao.png`), fullPage: true });
  } catch (e) { res.error = String(e).slice(0, 400); }
  const m = res.m || {}; const a = res.afterAction || {};
  res.ok = !res.error && m.noHScroll && m.offscreenCount === 0 && m.clippedCount === 0 && m.badControlsCount === 0
    && a.noHScroll && a.offscreenCount === 0 && a.clippedCount === 0
    && res.primary && res.primary.visible && res.primary.enabled && res.primary.hitTest && res.primary.inViewportX && res.primary.trialClick && res.primary.effect;
  console.log(`${res.ok ? 'OK  ' : 'FAIL'} ${id} hscroll=${m.docScrollWidth}/${m.docClientWidth} off=${m.offscreenCount} clip=${m.clippedCount} badCtl=${m.badControlsCount} afterOff=${a.offscreenCount} afterClip=${a.clippedCount} prim=${res.primary && res.primary.effect} ${res.error || ''}`);
  return res;
}

async function group(ctx, tag, rr) {
  const out = [];
  for (const r of rr) {
    const page = await ctx.newPage();
    await page.addInitScript((p) => { try { sessionStorage.setItem('portal-demo-perfil', p); } catch {} }, r.perfil);
    out.push(await runScenario(page, r, tag));
    await page.close();
  }
  return out;
}

function zoomProfile(withZoom) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'glb11-zoom-'));
  fs.mkdirSync(path.join(dir, 'Default'), { recursive: true });
  if (withZoom) fs.writeFileSync(path.join(dir, 'Default', 'Preferences'), JSON.stringify({ partition: { default_zoom_level: { x: ZL } } }));
  return dir;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const results = { meta: { base: BASE, chrome: CHROME, startedAt: new Date().toISOString() }, A: [], B_reflow320: [], B_zoom200: [], zoomProof: {} };
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  results.meta.browserVersion = browser.version();
  for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    await ctx.tracing.start({ snapshots: true, screenshots: false });
    results.A.push(...await group(ctx, `A_${w}x${h}`, ROUTES));
    await ctx.tracing.stop({ path: path.join(OUT, `trace_A_${w}x${h}.zip`) });
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 640 } });
    await ctx.tracing.start({ snapshots: true, screenshots: false });
    results.B_reflow320 = await group(ctx, 'B_reflow_320x640', ROUTES);
    await ctx.tracing.stop({ path: path.join(OUT, 'trace_B_reflow_320.zip') });
    await ctx.close();
  }
  await browser.close();

  // Zoom nativo: perfil novo com preferencia de zoom padrao 200%; Chrome headful; viewport 1280x800 (deviceScaleFactor 1).
  for (const withZoom of [false, true]) {
    const dir = zoomProfile(withZoom);
    const ctx = await chromium.launchPersistentContext(dir, { executablePath: CHROME, headless: false, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, args: ['--window-position=0,0'] });
    const page = ctx.pages()[0] || await ctx.newPage();
    await page.goto(BASE + '/dashboard', { waitUntil: 'load' });
    await waitReady(page);
    const probe = await page.evaluate(() => ({ dpr: devicePixelRatio, innerWidth, innerHeight, vvScale: visualViewport.scale, vvWidth: visualViewport.width, matchMinRes2: matchMedia('(min-resolution: 2dppx)').matches }));
    try { const pref = JSON.parse(fs.readFileSync(path.join(dir, 'Default', 'Preferences'), 'utf8')); probe.prefDefaultZoomLevel = (pref.partition && pref.partition.default_zoom_level) || null; } catch { probe.prefDefaultZoomLevel = null; }
    const key = withZoom ? 'zoom200' : 'controle_sem_zoom';
    await page.screenshot({ path: path.join(OUT, `B_zoom_prova_${key}.png`) });
    results.zoomProof[key] = probe;
    console.log('zoomProof', key, JSON.stringify(probe));
    if (withZoom) {
      await ctx.tracing.start({ snapshots: true, screenshots: false });
      results.B_zoom200 = await group(ctx, 'B_zoom200_1280x800', ROUTES);
      for (const r of results.B_zoom200) r.zoom = r.m ? { dpr: r.m.dpr, innerWidth: r.m.innerWidth, vvScale: r.m.vvScale } : null;
      await ctx.tracing.stop({ path: path.join(OUT, 'trace_B_zoom200.zip') });
    }
    await ctx.close();
  }
  const zp = results.zoomProof;
  results.zoomNativeProven = zp.zoom200 && Math.abs(zp.zoom200.dpr - 2) < 0.01 && zp.zoom200.innerWidth === 640 && zp.zoom200.vvScale === 1
    && zp.controle_sem_zoom && Math.abs(zp.controle_sem_zoom.dpr - 1) < 0.01 && zp.controle_sem_zoom.innerWidth === 1280
    && results.B_zoom200.every((r) => r.m && Math.abs(r.m.dpr - 2) < 0.01);
  results.summary = {
    A_total: results.A.length, A_ok: results.A.filter((r) => r.ok).length,
    reflow_ok: results.B_reflow320.filter((r) => r.ok).length, zoom_ok: results.B_zoom200.filter((r) => r.ok).length,
    zoomNativeProven: results.zoomNativeProven,
  };
  results.meta.finishedAt = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'glb11_resultados.json'), JSON.stringify(results, null, 2));
  console.log('SUMMARY', JSON.stringify(results.summary));
})().catch((e) => { console.error(e); process.exit(1); });
