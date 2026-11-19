// Instrumento R3: teclado, foco, axe, layout/reflow, console e checagens de conteúdo.
// Uso: node regressao.mjs --base http://127.0.0.1:4178 --out resultado.json [--shots pasta] (após npm ci em site/)
// Dependências: playwright e axe-core (npm ci em site/); Chrome local ou `npx playwright install chromium`. Variáveis opcionais: PLAYWRIGHT_MODULE_PATH, AXE_PATH, BROWSER_EXECUTABLE.
// Resultado automatizado NÃO substitui homologação humana.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const base = arg('base', 'http://127.0.0.1:4279');
const outFile = arg('out', 'resultado.json');
const shots = arg('shots', '');
const only = arg('only', '');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const axeSource = readFileSync(process.env.AXE_PATH || require.resolve('axe-core/axe.min.js'), 'utf8');
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const executablePath = process.env.BROWSER_EXECUTABLE || (existsSync(chrome) ? chrome : undefined); // sem Chrome: Chromium do Playwright (npx playwright install chromium)
if (shots) mkdirSync(shots, { recursive: true });

const routes = { dashboard: '/dashboard', supplies: '/fornecimentos', demand: '/demandas/nova', negotiation: '/negociacoes/NG-2048', order: '/pedidos/PD-4578', freight: '/fretes/solicitacoes', tracking: '/fretes/entregas/FR-1084' };
const viewports = { '1440x900': { width: 1440, height: 900 }, '768x1024': { width: 768, height: 1024 }, '390x844': { width: 390, height: 844 }, '320x568': { width: 320, height: 568 }, 'zoom200-1440': { width: 720, height: 450, deviceScaleFactor: 2 }, 'zoom400-1280': { width: 320, height: 200, deviceScaleFactor: 4 } };

const browser = await chromium.launch({ executablePath, headless: true });
const runtimeLog = [];
const results = [];

async function ctx(vp = viewports['1440x900']) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor || 1, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', reducedMotion: 'reduce' });
  await context.route('**/*', route => {
    if (route.request().url().startsWith(base)) return route.continue();
    runtimeLog.push({ tipo: 'requisicao_externa_bloqueada', url: route.request().url() });
    return route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', e => runtimeLog.push({ tipo: 'pageerror', msg: String(e.message || e) }));
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) runtimeLog.push({ tipo: `console.${m.type()}`, msg: m.text() }); });
  page.on('requestfailed', r => { if (r.url().startsWith(base)) runtimeLog.push({ tipo: 'requestfailed', url: r.url() }); });
  return { context, page };
}
async function open(page, name) {
  await page.goto(base + routes[name]);
  await page.waitForSelector('#main h1');
  const gate = page.locator('[data-action="accept-profile"]');
  if (await gate.count()) { await gate.click(); await page.waitForSelector('[data-action="accept-profile"]', { state: 'detached' }); await page.waitForSelector('#main h1'); }
  await page.waitForTimeout(150);
}
const active = page => page.evaluate(() => {
  const e = document.activeElement;
  return { tag: e.tagName, id: e.id || '', action: e.dataset?.action || '', text: (e.innerText || e.getAttribute('aria-label') || '').slice(0, 40), inMain: !!e.closest('main'), inDialog: !!e.closest('dialog'), body: e === document.body };
});
const sameTrigger = (a, b) => !a.body && a.tag === b.tag && a.id === b.id && a.action === b.action && a.text === b.text;
async function record(id, criterio, fn) {
  if (only && !id.startsWith(only)) return;
  try { const r = await fn(); results.push({ id, criterio, ok: r.ok, detalhe: r.detalhe ?? null }); }
  catch (e) { results.push({ id, criterio, ok: false, detalhe: `EXCECAO: ${String(e.message || e).split('\n')[0]}` }); }
}

// ---------- T1 axe ----------
async function runAxe(page, scope = 'document') {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }, resultTypes: ['violations', 'incomplete'] });
    const slim = list => list.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, ex: v.nodes.slice(0, 2).map(n => n.target.join(' ')) }));
    return { v: slim(r.violations), inc: slim(r.incomplete), ver: axe.version };
  });
}
for (const name of Object.keys(routes)) {
  for (const vpName of ['1440x900', '390x844']) {
    await record(`AXE-${name}-${vpName}`, 'UX-GLB-10', async () => {
      const { context, page } = await ctx(viewports[vpName]); await open(page, name);
      const r = await runAxe(page); await context.close();
      return { ok: r.v.length === 0, detalhe: { violacoes: r.v, incompletos: r.inc.map(i => i.id), axe: r.ver } };
    });
  }
}
await record('AXE-drawer-fornecimento', 'UX-GLB-10', async () => {
  const { context, page } = await ctx(); await open(page, 'supplies'); await page.click('[data-action="new-supply"]'); await page.waitForSelector('dialog[open]');
  const r = await runAxe(page); await context.close();
  return { ok: r.v.length === 0, detalhe: { violacoes: r.v, incompletos: r.inc.map(i => i.id) } };
});
await record('AXE-menu-mobile-aberto', 'UX-GLB-10', async () => {
  const { context, page } = await ctx(viewports['390x844']); await open(page, 'dashboard'); await page.click('[data-action="toggle-menu"]'); await page.waitForTimeout(200);
  const r = await runAxe(page); await context.close();
  return { ok: r.v.length === 0, detalhe: { violacoes: r.v, incompletos: r.inc.map(i => i.id) } };
});

// ---------- T2 foco: abrir, Escape, retorno ----------
const modalTriggers = [
  ['fornecimento', 'supplies', '[data-action="new-supply"]'],
  ['detalhes', 'supplies', '[data-action="supply-details"]'],
  ['ocorrencia', 'tracking', '[data-action="incident"]'],
  ['documento', 'tracking', '[data-action="document"]'],
  ['notificacoes', 'dashboard', '[data-action="notifications"]'],
  ['baixar-pedido', 'order', '[data-action="download-order"]'],
];
for (const [label, route, selector] of modalTriggers) {
  await record(`FOCO-escape-retorno-${label}`, 'UX-GLB-09', async () => {
    const { context, page } = await ctx(); await open(page, route);
    const trigger = page.locator(selector).first(); await trigger.focus(); const before = await active(page);
    await page.keyboard.press('Enter'); await page.waitForSelector('dialog[open]');
    const inside = await active(page);
    await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('dialog[open]'));
    const after = await active(page); await context.close();
    return { ok: inside.inDialog && sameTrigger(before, after), detalhe: { foco_inicial_no_dialog: inside.inDialog, antes: before, depois: after } };
  });
}
await record('FOCO-escape-retorno-contraproposta', 'UX-GLB-09', async () => {
  const { context, page } = await ctx(); await open(page, 'negotiation');
  await page.check('#PROP-2'); const t = page.locator('#counteroffer-btn'); await t.focus(); const before = await active(page);
  await page.keyboard.press('Enter'); await page.waitForSelector('dialog[open]'); const inside = await active(page);
  await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  const after = await active(page); await context.close();
  return { ok: inside.inDialog && sameTrigger(before, after), detalhe: { foco_inicial_no_dialog: inside.inDialog, antes: before, depois: after } };
});
await record('FOCO-escape-confirmacao-descarte', 'UX-GLB-09', async () => {
  const { context, page } = await ctx(); await open(page, 'tracking');
  await page.focus('[data-action="incident"]'); await page.keyboard.press('Enter'); await page.waitForSelector('dialog[open]');
  await page.fill('#incident-descricao', 'digitado'); await page.keyboard.press('Escape'); await page.waitForSelector('#confirm-dialog');
  const confirmFocus = await active(page);
  await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('#confirm-dialog'));
  const afterConfirm = await active(page);
  await context.close();
  return { ok: confirmFocus.inDialog && afterConfirm.inDialog && !afterConfirm.body, detalhe: { confirmFocus, afterConfirm } };
});

// ---------- T3 foco após sucesso de modal ----------
const successFlows = [
  ['fornecimento', 'supplies', async page => {
    await page.focus('[data-action="new-supply"]'); await page.keyboard.press('Enter'); await page.waitForSelector('dialog[open]');
    await page.fill('#supply-produto', 'Soja em grão'); await page.fill('#supply-quantidade', '10'); await page.selectOption('#supply-unidade', 't'); await page.fill('#supply-preco', '100,50'); await page.fill('#supply-origem', 'Sorriso-MT');
    await page.focus('#supply-form button[type="submit"]'); await page.keyboard.press('Enter');
  }],
  ['ocorrencia', 'tracking', async page => {
    await page.focus('[data-action="incident"]'); await page.keyboard.press('Enter'); await page.waitForSelector('dialog[open]');
    await page.selectOption('#incident-tipo', 'Atraso'); await page.fill('#incident-descricao', 'Atraso teste');
    await page.focus('#incident-form button[type="submit"]'); await page.keyboard.press('Enter');
  }],
  ['contraproposta', 'negotiation', async page => {
    await page.check('#PROP-2'); await page.focus('#counteroffer-btn'); await page.keyboard.press('Enter'); await page.waitForSelector('dialog[open]');
    await page.fill('#counter-valor', '1000,00'); await page.fill('#counter-prazo', '5');
    await page.focus('#counter-form button[type="submit"]'); await page.keyboard.press('Enter');
  }],
  ['demanda', 'demand', async page => {
    await page.fill('#demand-produto', 'Soja'); await page.fill('#demand-quantidade', '10'); await page.selectOption('#demand-unidade', 't'); await page.fill('#demand-local', 'Sorriso-MT'); await page.fill('#demand-data', '2030-01-15');
    await page.focus('#demand-form button[type="submit"]'); await page.keyboard.press('Enter'); await page.waitForSelector('#main h2:has-text("Revisão da demanda")');
    await page.focus('#demand-form button[type="submit"]'); await page.keyboard.press('Enter'); await page.waitForSelector('.success-box');
  }],
  ['cotacao', 'freight', async page => {
    await page.focus('[data-action="choose-load"]'); await page.keyboard.press('Enter'); await page.waitForSelector('#quote-valor');
    const c = await page.evaluate(async () => { const f = await (await fetch('/fixtures.json')).json(); const id = document.querySelector('[data-action="choose-load"]').dataset.id; return f['FRT-A'].cargas.find(x => x.id === id); });
    await page.fill('#quote-valor', '100,00'); await page.fill('#quote-entrega', String(c.coleta).slice(0, 10)); await page.fill('#quote-validade', '2030-01-15');
    await page.focus('#quote-form button[type="submit"]'); await page.keyboard.press('Enter'); await page.waitForSelector('#quote-sent, .success-box');
  }],
  ['selecionar-fornecedor', 'negotiation', async page => {
    await page.check('#PROP-2'); await page.focus('#select-supplier-btn'); await page.keyboard.press('Enter'); await page.waitForSelector('dialog[open]');
    await page.focus('#select-form button[type="submit"]'); await page.keyboard.press('Enter');
  }],
];
for (const [label, route, flow] of successFlows) {
  await record(`FOCO-pos-sucesso-${label}`, 'UX-GLB-09/GLB-08', async () => {
    const { context, page } = await ctx(); await open(page, route);
    await flow(page); await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 4000 }); await page.waitForTimeout(400);
    const after = await active(page); const toast = await page.textContent('#toast'); await context.close();
    return { ok: !after.body && after.inMain && toast.trim().length > 0, detalhe: { foco_depois: after, toast: toast.trim().slice(0, 80) } };
  });
}

// ---------- T4 foco em navegação/etapas/perfil/controles ----------
await record('FOCO-navegacao-por-link-lateral', 'UX-GLB-09', async () => {
  const { context, page } = await ctx(); await open(page, 'dashboard');
  await page.focus('.navlinks a[href="/fornecimentos"]'); await page.keyboard.press('Enter'); await page.waitForSelector('[data-action="accept-profile"]');
  const after = await active(page); await context.close();
  return { ok: !after.body, detalhe: after };
});
await record('FOCO-navegacao-sem-salto-de-rolagem', 'UX-GLB-09/GLB-11', async () => {
  const { context, page } = await ctx(); await open(page, 'dashboard');
  await page.click('.navlinks a[href="/fornecimentos"]'); await page.waitForSelector('[data-action="accept-profile"]');
  await page.click('[data-action="accept-profile"]'); await page.waitForSelector('[data-action="accept-profile"]', { state: 'detached' }); await page.waitForTimeout(300);
  const m = await page.evaluate(() => ({ scrollY, topbarY: document.querySelector('.topbar').getBoundingClientRect().y, h1Foco: document.activeElement.tagName }));
  await context.close();
  return { ok: m.scrollY === 0 && m.topbarY === 0 && m.h1Foco === 'H1', detalhe: m };
});
await record('FOCO-wizard-continuar', 'UX-GLB-09', async () => {
  const { context, page } = await ctx(); await open(page, 'demand');
  await page.fill('#demand-produto', 'Soja'); await page.fill('#demand-quantidade', '10'); await page.selectOption('#demand-unidade', 't'); await page.fill('#demand-local', 'Sorriso-MT');
  const d = await page.evaluate(() => { const x = new Date(); x.setFullYear(2030); return '2030-01-15'; }); await page.fill('#demand-data', d);
  await page.focus('#demand-form button[type="submit"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  const after = await active(page); const h2 = await page.textContent('#main h2'); const sy = await page.evaluate(() => scrollY); await context.close();
  return { ok: !after.body && after.inMain, detalhe: { foco: after, h2, scrollY: sy } };
});
await record('FOCO-troca-perfil-select', 'UX-GLB-09', async () => {
  const { context, page } = await ctx(); await open(page, 'dashboard');
  await page.focus('#profile'); await page.selectOption('#profile', 'Fornecedor'); await page.waitForTimeout(200);
  const after = await active(page); await context.close();
  return { ok: after.id === 'profile', detalhe: after };
});
await record('FOCO-checkbox-controle-demo', 'UX-GLB-09', async () => {
  const { context, page } = await ctx(); await open(page, 'dashboard');
  await page.evaluate(() => { document.querySelector('.demo-tools').open = true; });
  const cb = page.locator('[data-mock="delay"]'); await cb.focus(); await page.keyboard.press('Space'); await page.waitForTimeout(1100);
  const after = await active(page); await context.close();
  return { ok: !after.body, detalhe: after };
});
await record('FOCO-paginacao-proxima', 'UX-GLB-09', async () => {
  const { context, page } = await ctx(); await open(page, 'supplies');
  await page.evaluate(() => { document.querySelector('.demo-tools').open = true; });
  await page.selectOption('#supply-fixture', 'FOR-PAG'); await page.waitForTimeout(200);
  await page.focus('[data-action="next-page"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  const after = await active(page); await context.close();
  return { ok: !after.body, detalhe: after };
});
await record('FOCO-falha-envio-mantem-foco', 'UX-GLB-08/GLB-09', async () => {
  const { context, page } = await ctx(); await open(page, 'tracking');
  await page.evaluate(() => { document.querySelector('.demo-tools').open = true; });
  await page.check('[data-mock="sendError"]');
  await page.focus('[data-action="incident"]'); await page.keyboard.press('Enter'); await page.waitForSelector('dialog[open]');
  await page.selectOption('#incident-tipo', 'Atraso'); await page.fill('#incident-descricao', 'preservar');
  await page.focus('#incident-form button[type="submit"]'); await page.keyboard.press('Enter'); await page.waitForSelector('.error-box button');
  await page.waitForTimeout(150);
  const after = await active(page);
  const preserved = await page.inputValue('#incident-descricao'); const role = await page.getAttribute('dialog .form-status', 'role'); const txt = await page.textContent('dialog .form-status');
  await context.close();
  return { ok: !after.body && after.inDialog && preserved === 'preservar' && role === 'alert' && /Falha/.test(txt), detalhe: { foco: after, dados_preservados: preserved === 'preservar', role, texto: txt.slice(0, 60) } };
});
await record('FOCO-menu-mobile-escape', 'UX-GLB-09', async () => {
  const { context, page } = await ctx(viewports['390x844']); await open(page, 'dashboard');
  await page.focus('[data-action="toggle-menu"]'); await page.keyboard.press('Enter'); const aberto = await active(page);
  await page.keyboard.press('Escape'); const fechado = await active(page); await context.close();
  return { ok: aberto.action === 'close-menu' && fechado.action === 'toggle-menu', detalhe: { aberto, fechado } };
});

// ---------- T5 ordem de Tab: foco fora da tela e indicador visível ----------
for (const vpName of ['1440x900', '768x1024', '390x844', '320x568']) {
  for (const route of ['dashboard', 'negotiation']) {
    await record(`TAB-${route}-${vpName}`, 'UX-GLB-09/GLB-10', async () => {
      const { context, page } = await ctx(viewports[vpName]); await open(page, route);
      const seen = []; let wrapped = false; let first = null;
      for (let i = 0; i < 90; i++) {
        await page.keyboard.press('Tab');
        const info = await page.evaluate(() => {
          const e = document.activeElement; if (e === document.body) return { body: true };
          const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
          const outlined = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2;
          return { body: false, key: `${e.tagName}#${e.id}.${e.dataset.action || ''}|${(e.innerText || e.getAttribute('aria-label') || e.name || '').slice(0, 24)}`, offscreen: r.right <= 0 || r.left >= innerWidth, hidden: r.width === 0 || r.height === 0, vis: cs.visibility, outlined, shadow: cs.boxShadow !== 'none' };
        });
        if (info.body) { wrapped = true; break; }
        if (first === null) first = info.key; else if (info.key === first) { wrapped = true; break; }
        seen.push(info);
      }
      await context.close();
      const offscreen = seen.filter(s => s.offscreen || s.hidden).map(s => s.key);
      const noIndicator = seen.filter(s => !s.outlined && !s.shadow).map(s => s.key);
      return { ok: offscreen.length === 0 && noIndicator.length === 0, detalhe: { foco_visitados: seen.length, voltou_ao_inicio_sem_armadilha: wrapped, foco_fora_da_tela_ou_oculto: offscreen, sem_indicador: noIndicator } };
    });
  }
}

// ---------- T6 layout / reflow / zoom ----------
for (const name of Object.keys(routes)) {
  for (const [vpName, vp] of Object.entries(viewports)) {
    await record(`LAYOUT-${name}-${vpName}`, 'UX-GLB-11', async () => {
      const { context, page } = await ctx(vp); await open(page, name);
      const m = await page.evaluate(() => {
        const doc = document.documentElement; const vw = doc.clientWidth;
        const scrolls = doc.scrollWidth > vw + 1;
        const outside = [];
        for (const e of document.querySelectorAll('body *')) {
          if (e.closest('.table-wrap, .sr-only, dialog:not([open]), .sidebar:not(.open), .skip, #toast, .map svg')) continue;
          const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
          const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
          if (r.right > vw + 1 || r.left < -1) outside.push(`${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${String(e.className).split(' ')[0]}`);
        }
        const clipped = [...document.querySelectorAll('main :is(h1,h2,h3,p,small,strong,button,a,label,td,th,dt,dd,li)')].filter(e => { if (e.closest('.table-wrap,.sr-only')) return false; const cs = getComputedStyle(e); return e.scrollWidth > e.clientWidth + 1 && cs.display !== 'inline' && ['hidden', 'clip'].includes(cs.overflowX); }).map(e => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]);
        const sobreposicao = [];
        document.querySelectorAll('ol.steps').forEach(ol => {
          const rs = [...ol.querySelectorAll(':scope > li .step-title, :scope > li small, :scope > li .badge')].map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width && r.height);
          for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const a = rs[i][1], b = rs[j][1]; const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 1 && h > 1) sobreposicao.push(`${rs[i][0].textContent.trim().slice(0, 14)} x ${rs[j][0].textContent.trim().slice(0, 14)}`); }
          [...ol.querySelectorAll(':scope > li .step-title')].forEach(t => { if (t.scrollWidth > t.parentElement.clientWidth + 1) sobreposicao.push(`transborda:${t.textContent.trim()}`); });
        });
        const tableScroll = [...document.querySelectorAll('.table-wrap')].map(w => ({ rolagem_propria: w.scrollWidth > w.clientWidth, identificado: !!w.getAttribute('aria-label') && w.tabIndex === 0 }));
        return { vw, scrollWidth: doc.scrollWidth, scrolls, fora_da_viewport: [...new Set(outside)].slice(0, 8), cortados: clipped.slice(0, 8), sobreposicao_em_passos: sobreposicao.slice(0, 8), tabelas: tableScroll };
      });
      if (shots && ['1440x900', '768x1024', '390x844', '320x568', 'zoom200-1440'].includes(vpName)) await page.screenshot({ path: path.join(shots, `${name}-${vpName}.png`), fullPage: true });
      await context.close();
      return { ok: !m.scrolls && m.fora_da_viewport.length === 0 && m.cortados.length === 0 && m.sobreposicao_em_passos.length === 0 && m.tabelas.every(t => !t.rolagem_propria || t.identificado), detalhe: m };
    });
  }
}

// ---------- T7 conteúdo dos critérios auxiliares ----------
await record('CONTEUDO-DASH-01', 'UX-DASH-01', async () => {
  const { context, page } = await ctx(); await open(page, 'dashboard');
  const r = await page.evaluate(() => ({ h1: [...document.querySelectorAll('h1')].map(h => h.textContent.trim()), contexto: document.querySelector('.page-head p')?.textContent.trim() }));
  await context.close();
  return { ok: r.h1.length === 1 && r.h1[0] === 'Visão geral' && r.contexto?.length > 20, detalhe: r };
});
await record('CONTEUDO-DASH-03', 'UX-DASH-03', async () => {
  const { context, page } = await ctx(); await open(page, 'dashboard');
  const r = await page.evaluate(() => { const sec = document.querySelector('section.flow'); return { passos: [...sec.querySelectorAll('ol.steps > li')].map(li => li.innerText.replace(/\s+/g, ' ').trim()), texto: sec.querySelector('.muted')?.textContent.trim() }; });
  await context.close();
  const [a, b, c] = r.passos;
  return { ok: /Demanda.*Conclu/.test(a) && /Negocia.*Em andamento/.test(b) && /Pedido.*Pendente/.test(c) && /ilustrativ/i.test(r.texto) && /não substitui/i.test(r.texto), detalhe: r };
});
await record('CONTEUDO-NEG-03', 'UX-NEG-03', async () => {
  const { context, page } = await ctx(); await open(page, 'negotiation');
  const r = await page.evaluate(() => {
    const art = document.querySelector('[data-proposal="PROP-1"]'); const badge = [...art.querySelectorAll('.badge')].find(b => /Destaque ilustrativo/.test(b.textContent));
    const price = art.querySelector('.proposal-values strong');
    const valuesBox = art.querySelector('.proposal-values');
    return { badge: badge?.textContent.trim(), badgeNoBlocoDoPreco: !!badge && valuesBox.contains(badge), fretes: [...document.querySelectorAll('[data-proposal]')].map(a => a.querySelector('.proposal-values > div:last-child')?.innerText.replace(/\s+/g, ' ')), preco: price?.textContent, avisoCusto: /não calcula custo posto/i.test(document.querySelector('main').innerText) };
  });
  await context.close();
  return { ok: !!r.badge && r.badgeNoBlocoDoPreco && r.fretes.every(f => /CIF|FOB/.test(f)) && r.avisoCusto, detalhe: r };
});
await record('CONTEUDO-RAS-06', 'UX-RAS-06', async () => {
  const { context, page } = await ctx(); await open(page, 'tracking');
  const r = await page.evaluate(() => {
    const card = [...document.querySelectorAll('section.card')].find(s => s.querySelector('h2')?.textContent === 'Motorista e veículo');
    return { texto: card.innerText.replace(/\s+/g, ' '), links: [...card.querySelectorAll('a[href]')].map(a => a.href), externos: [...document.querySelectorAll('main a[href^="tel:"],main a[href^="mailto:"],main a[href^="http"]')].length };
  });
  await context.close();
  return { ok: /Motorista demonstrativo/.test(r.texto) && /ABC-1D23/.test(r.texto) && /TransLog demo/.test(r.texto) && /fictício/i.test(r.texto) && !/\d{3}\.\d{3}\.\d{3}-\d{2}|\(\d{2}\)\s?\d{4,5}-\d{4}/.test(r.texto) && r.externos === 0, detalhe: r };
});
await record('CONTEUDO-GLB-08-feedback-textual', 'UX-GLB-08', async () => {
  const { context, page } = await ctx(); await open(page, 'dashboard');
  const r = await page.evaluate(() => ({ toast: { role: document.querySelector('#toast').getAttribute('role'), live: document.querySelector('#toast').getAttribute('aria-live') }, announcer: { role: document.querySelector('#announcer').getAttribute('role'), live: document.querySelector('#announcer').getAttribute('aria-live') } }));
  await context.close();
  return { ok: r.toast.role === 'status' && r.announcer.live === 'polite', detalhe: r };
});

// ---------- T8 contraste calculado de pares usados ----------
await record('CONTRASTE-texto-computado', 'UX-GLB-10', async () => {
  const { context, page } = await ctx(); const falhas = [];
  for (const name of Object.keys(routes)) {
    await open(page, name);
    const f = await page.evaluate(() => {
      const parse = c => c.match(/[\d.]+/g).map(Number);
      const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; const p = parse(c); if (p.length === 3 || p[3] > 0.99) return p.slice(0, 3); } return [255, 255, 255]; };
      const out = [];
      for (const el of document.querySelectorAll('main *, header *, aside *, .demo-bar *, .demo-tools *')) {
        if (el.closest('.sr-only,dialog:not([open])') || !el.childNodes.length) continue;
        if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || el.disabled) continue;
        const fg = parse(cs.color).slice(0, 3), bg = bgOf(el); const l1 = L(fg), l2 = L(bg); const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700; const limit = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5;
        if (ratio < limit) out.push({ el: el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0], texto: el.textContent.trim().slice(0, 30), ratio: +ratio.toFixed(2), limite: limit });
      }
      return out;
    });
    f.forEach(x => falhas.push({ rota: name, ...x }));
  }
  await context.close();
  return { ok: falhas.length === 0, detalhe: { falhas: falhas.slice(0, 20), total: falhas.length } };
});

await browser.close();
const resumo = { base, data: new Date().toISOString(), total: results.length, aprovados: results.filter(r => r.ok).length, reprovados: results.filter(r => !r.ok).map(r => r.id), log_execucao: runtimeLog };
writeFileSync(outFile, JSON.stringify({ resumo, resultados: results }, null, 2));
console.log(JSON.stringify({ total: resumo.total, aprovados: resumo.aprovados, reprovados: resumo.reprovados, erros_runtime: runtimeLog.length }, null, 1));

