// TC-GLB-08: feedback de sucesso/falha nos fluxos de envio, semantica de anuncio (role/aria-live),
// texto + icone e preservacao dos dados apos falha (falha de envio ligada pelo painel "Controles do demo").
// Uso: node glb08.cjs   (servidor do produto em http://127.0.0.1:4313)
// A arvore de acessibilidade do CDP e evidencia tecnica, NAO prova de anuncio efetivo por leitor de tela.
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://127.0.0.1:4313';
const OUT = path.resolve(__dirname, '../../evidencias/UX-GLB-08');

const FLOWS = [
  { id: 'oferta_fornecimento', route: '/fornecimentos', perfil: 'fornecedor', open: async (p) => p.click('#btn-novo-for'), formSel: '#for-form',
    fill: { produto: 'Soja teste GLB08', quantidade: '10,5', preco: '150,00', origem: 'Sorriso-MT' }, submit: 'Publicar fornecimento', count: () => window.portalDemo.state.data.fornecimentos.length },
  { id: 'demanda_publicar', route: '/demandas/nova', perfil: 'comprador', formSel: '#dem-form', demanda: true,
    fill: { produto: 'Milho teste GLB08', quantidade: '250', unidade: 't', local: 'Goiânia-GO', data: '2025-04-20' }, submit: 'Publicar demanda', count: () => window.portalDemo.state.data.demandas.length },
  { id: 'contraproposta', route: '/negociacoes/NG-2048', perfil: 'comprador', formSel: '#ctp-form',
    open: async (p) => { await p.check('input[name=proposta][value=PROP-1]'); await p.click('#btn-contra'); },
    fill: { valor: '2400000,00', prazo: '12', mensagem: 'Contraproposta de teste GLB08' }, submit: 'Enviar contraproposta', count: () => window.portalDemo.state.fixtures['NEG-A'].contrapropostas ? window.portalDemo.state.fixtures['NEG-A'].contrapropostas.length : document.querySelectorAll('#ctp-list li').length },
  { id: 'selecionar_fornecedor_confirmar', route: '/negociacoes/NG-2048', perfil: 'comprador', confirmOnly: true,
    open: async (p) => { await p.check('input[name=proposta][value=PROP-2]'); await p.click('#btn-sel'); }, submit: 'Confirmar seleção', count: () => document.querySelectorAll('input[name=proposta]:disabled').length },
  { id: 'cotacao_frete', route: '/fretes/solicitacoes', perfil: 'transportadora', formSel: '#quote-form', inline: true,
    open: async (p) => p.click('[data-sel="FRT-01"]'),
    fill: { valor: '3500,00', entrega: '2025-04-16', validade: '2025-04-20', observacoes: 'Cotação teste GLB08' }, submit: 'Enviar cotação', count: () => window.portalDemo.state.data.cotacoes.length },
  { id: 'ocorrencia', route: '/fretes/entregas/FR-1084', perfil: 'comprador', formSel: '#ocr-form', open: async (p) => p.click('#btn-ocr'),
    fill: { tipo: 'Atraso', descricao: 'Ocorrência teste GLB08' }, submit: 'Enviar ocorrência', count: () => window.portalDemo.state.data.ocorrencias.length },
];

// Liga/desliga "falha de envio" pelo painel do demo (interface), nao pelo gancho window.portalDemo.
async function setFalhaEnvio(page, on, viaErrorButton) {
  if (viaErrorButton) await page.locator('.send-error:not([hidden]) [data-open-demo]').first().click();
  else await page.click('#btn-demo');
  const panel = page.locator('dialog[open]', { has: page.locator('h2', { hasText: 'Controles da demonstração' }) });
  await panel.waitFor();
  const cb = panel.locator('[data-mock="falhaEnvio"]');
  if (on) await cb.check(); else await cb.uncheck();
  const label = (await cb.evaluate((e) => e.closest('label').innerText)).trim();
  await panel.locator('[data-close]').click();
  await panel.waitFor({ state: 'detached' });
  return { on, label, mock: await page.evaluate(() => window.portalDemo.state.mocks.falhaEnvio) };
}

async function readValues(page, sel) {
  return page.evaluate((s) => { const f = document.querySelector(s); if (!f) return null; const o = {}; for (const el of f.elements) if (el.name) { if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; } else o[el.name] = el.value; } return o; }, sel);
}

// Mensagens visiveis com semantica de anuncio: role, aria-live efetivo, texto, icone, cores.
async function liveSnapshot(page) {
  return page.evaluate(() => {
    const vis = (el) => !el.closest('[hidden]') && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
    const regions = [...document.querySelectorAll('[role=alert],[role=status],[aria-live]')].filter(vis).filter((el) => el.innerText.trim());
    return regions.map((el) => {
      const s = getComputedStyle(el);
      const iconEl = el.querySelector('.toast-icon,[aria-hidden="true"]');
      return { tag: el.tagName.toLowerCase(), id: el.id || null, cls: el.className, role: el.getAttribute('role'), ariaLive: el.getAttribute('aria-live'),
        implicitLive: el.getAttribute('role') === 'alert' ? 'assertive' : el.getAttribute('role') === 'status' ? 'polite' : null,
        text: el.innerText.trim().replace(/\s+/g, ' ').slice(0, 300), icon: iconEl ? iconEl.textContent.trim() : null,
        textPrefix: (el.innerText.match(/^(.{0,12}?)(Erro|Sucesso|Aviso|Rascunho|Demanda publicada|Cotação)/) || [])[2] || null,
        color: s.color, bg: s.backgroundColor, inDialog: !!el.closest('dialog') };
    });
  });
}

// Arvore de acessibilidade (CDP): nos com papel alert/status ou propriedade live.
async function axLive(cdp) {
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const byId = new Map(nodes.map((n) => [n.nodeId, n]));
  const textOf = (n, d = 0) => (d > 8 || !n) ? '' : [n.role && n.role.value === 'StaticText' ? (n.name && n.name.value) || '' : '', ...(n.childIds || []).map((c) => textOf(byId.get(c), d + 1))].join(' ');
  return nodes.filter((n) => !n.ignored && ((n.role && ['alert', 'status'].includes(n.role.value)) || (n.properties || []).some((p) => p.name === 'live')))
    .map((n) => ({ role: n.role && n.role.value, props: Object.fromEntries((n.properties || []).filter((p) => ['live', 'atomic', 'relevant', 'busy'].includes(p.name)).map((p) => [p.name, p.value.value])),
      text: textOf(n).replace(/\s+/g, ' ').trim().slice(0, 300) }))
    .filter((n) => n.text);
}

async function fillForm(page, sel, values) {
  const f = page.locator(sel);
  for (const [k, v] of Object.entries(values)) {
    const el = f.locator(`[name="${k}"]`).first();
    const tag = await el.evaluate((e) => e.tagName.toLowerCase());
    if (tag === 'select') await el.selectOption(v); else await el.fill(v);
  }
}

async function runFlow(browser, flow) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.tracing.start({ snapshots: true, screenshots: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  await page.addInitScript((p) => { try { sessionStorage.setItem('portal-demo-perfil', p); } catch {} }, flow.perfil);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Accessibility.enable');
  const shot = (n) => page.screenshot({ path: path.join(OUT, `${flow.id}__${n}.png`), fullPage: true });
  const r = { id: flow.id, route: flow.route, perfil: flow.perfil };
  try {
    await page.goto(BASE + flow.route, { waitUntil: 'load' });
    await page.waitForFunction(() => window.portalDemo && document.querySelector('h1'));
    // Regioes vivas globais existem desde o carregamento (pre-requisito para anuncio de insercoes)
    r.globalRegions = await page.evaluate(() => ['toasts', 'alerts'].map((id) => { const e = document.getElementById(id); return e && { id, role: e.getAttribute('role'), ariaLive: e.getAttribute('aria-live'), presentAtLoad: true }; }));
    // Observa mutacoes em regioes vivas
    await page.evaluate(() => { window.__liveLog = []; new MutationObserver((ms) => { for (const m of ms) { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; const reg = t && t.closest('[role=alert],[role=status],[aria-live]'); if (reg) window.__liveLog.push({ t: performance.now() | 0, type: m.type, attr: m.attributeName, region: (reg.id || reg.className), role: reg.getAttribute('role'), text: reg.innerText.trim().slice(0, 120) }); } }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'], characterData: true }); });
    r.countStart = await page.evaluate(flow.count);

    if (flow.demanda) {
      // Etapa 1 + Salvar rascunho (sucesso local), depois Continuar ate Revisao
      await fillForm(page, flow.formSel, flow.fill);
      await page.check('input[name=tipo][value=unica]');
      await page.click('#dem-form [data-draft]');
      await page.waitForSelector('#dem-draft-msg [role=status]');
      r.rascunho = { live: await liveSnapshot(page), ax: await axLive(cdp) };
      await shot('rascunho_sucesso');
      await page.click('#dem-form button[type=submit]');
      await page.waitForSelector('#dem-form [data-submit]');
    }

    r.falhaOn = await setFalhaEnvio(page, true, false);
    if (flow.open) await flow.open(page);
    if (flow.formSel && !flow.demanda) { await page.waitForSelector(flow.formSel); await fillForm(page, flow.formSel, flow.fill); }
    const valuesSel = flow.demanda ? null : flow.formSel;
    r.before = valuesSel ? await readValues(page, valuesSel) : (flow.demanda ? await page.evaluate(() => document.querySelector('#dem-summary').innerText) : null);
    await shot('1_antes_envio');

    // botao de envio do proprio formulario/dialogo (o gatilho da pagina tem o mesmo nome)
    await page.locator(flow.formSel ? `${flow.formSel} [data-submit]` : 'dialog[open] [data-confirm]').filter({ hasText: flow.submit }).click();
    await page.waitForSelector('.send-error:not([hidden])', { timeout: 5000 });
    await page.waitForTimeout(300);
    r.failure = { live: await liveSnapshot(page), ax: await axLive(cdp) };
    r.failure.sendError = await page.evaluate(() => { const e = document.querySelector('.send-error:not([hidden])'); const s = getComputedStyle(e); const st = getComputedStyle(e.querySelector('strong') || e, '::before');
      return { role: e.getAttribute('role'), text: e.innerText.trim().replace(/\s+/g, ' '), hasErroWord: /\bErro:/.test(e.innerText), hasIconGlyph: /[✕⚠✗×!]/.test(e.innerText), pseudoIcon: st.content, color: s.color, bg: s.backgroundColor, focused: document.activeElement && document.activeElement.innerText }; });
    r.failure.errorToast = await page.evaluate(() => document.getElementById('alerts').innerText.trim() || null);
    r.afterFailure = valuesSel ? await readValues(page, valuesSel) : (flow.demanda ? await page.evaluate(() => document.querySelector('#dem-summary').innerText) : null);
    r.countAfterFailure = await page.evaluate(flow.count);
    r.dataPreserved = JSON.stringify(r.before) === JSON.stringify(r.afterFailure);
    await shot('2_apos_falha');
    if (flow.demanda) {
      // Volta para a etapa 1 e confere campos preservados
      await page.click('#dem-form [data-back]');
      await page.waitForSelector('#dem-form [name=produto]');
      r.demandaStep1AfterFailure = await readValues(page, '#dem-form');
      r.dataPreserved = r.dataPreserved && Object.entries(flow.fill).every(([k, v]) => r.demandaStep1AfterFailure[k] === v);
      await shot('2b_etapa1_apos_falha');
      await page.click('#dem-form button[type=submit]');
      await page.waitForSelector('#dem-form [data-submit]');
      // Repete a falha para usar o botao "Abrir painel demo" da mensagem de erro
      await page.click('#dem-form [data-submit]');
      await page.waitForSelector('.send-error:not([hidden])');
    }

    r.falhaOff = await setFalhaEnvio(page, false, true);
    r.afterPanelClose = valuesSel ? await readValues(page, valuesSel) : null;
    if (valuesSel) r.dataPreserved = r.dataPreserved && JSON.stringify(r.before) === JSON.stringify(r.afterPanelClose);
    await page.locator('.send-error:not([hidden]) [data-retry-submit]').click();
    await page.waitForFunction(() => document.getElementById('toasts').innerText.includes('Sucesso'), null, { timeout: 5000 });
    await page.waitForTimeout(300);
    r.success = { live: await liveSnapshot(page), ax: await axLive(cdp) };
    r.success.toast = await page.evaluate(() => { const t = document.querySelector('#toasts .toast-success:last-child'); return t && { text: t.innerText.trim().replace(/\s+/g, ' '), icon: t.querySelector('.toast-icon').textContent, iconAriaHidden: t.querySelector('.toast-icon').getAttribute('aria-hidden'), region: { role: t.parentElement.getAttribute('role'), ariaLive: t.parentElement.getAttribute('aria-live') } }; });
    r.countAfterSuccess = await page.evaluate(flow.count);
    r.liveLog = await page.evaluate(() => window.__liveLog);
    await shot('3_apos_sucesso');
  } catch (e) { r.error = String(e).slice(0, 500); await shot('erro_instrumento').catch(() => {}); }
  await ctx.tracing.stop({ path: path.join(OUT, `trace_${flow.id}.zip`) });
  await ctx.close();
  const f = r.failure || {}; const s = r.success || {};
  r.checks = {
    falha_msg_textual: !!(f.sendError && f.sendError.hasErroWord),
    falha_role_alert: !!(f.sendError && f.sendError.role === 'alert'),
    falha_no_AX_como_alert: !!(f.ax && f.ax.some((n) => n.role === 'alert' && /Erro/.test(n.text))),
    falha_icone: !!(f.sendError && (f.sendError.hasIconGlyph || (f.sendError.pseudoIcon && f.sendError.pseudoIcon !== 'none'))),
    falha_sem_registro: r.countAfterFailure === r.countStart,
    dados_preservados: !!r.dataPreserved,
    sucesso_toast_status_polite: !!(s.toast && s.toast.region.role === 'status' && s.toast.region.ariaLive === 'polite'),
    sucesso_texto: !!(s.toast && /Sucesso \(demo\):/.test(s.toast.text)),
    sucesso_icone: !!(s.toast && s.toast.icon === '✓'),
    sucesso_no_AX_status: !!(s.ax && s.ax.some((n) => n.role === 'status' && /Sucesso/.test(n.text))),
    registro_criado: r.countAfterSuccess !== r.countAfterFailure,
  };
  console.log(`${flow.id}: ${r.error ? 'ERRO ' + r.error : JSON.stringify(r.checks)}`);
  return r;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const out = { meta: { base: BASE, browserVersion: browser.version(), startedAt: new Date().toISOString(), nota: 'Arvore AX via CDP = evidencia tecnica; nao e anuncio efetivo por leitor de tela.' }, flows: [] };
  for (const f of FLOWS) out.flows.push(await runFlow(browser, f));
  await browser.close();
  out.meta.finishedAt = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'glb08_resultados.json'), JSON.stringify(out, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
