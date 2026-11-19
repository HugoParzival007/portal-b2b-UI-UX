// Avaliador RAS (UX-RAS-01..08) - R5 planilha A. Uso: node avaliar_ras.cjs <porta>
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const PORT = process.argv[2] || '4305';
const BASE = `http://127.0.0.1:${PORT}`;
const ROUTE = '/fretes/entregas/FR-1084';
const EVID = path.resolve(__dirname, '../../evidencias');
const out = {};
const rec = (id, k, v) => { (out[id] ||= {})[k] = v; };
const dir = (id) => { const d = path.join(EVID, id); fs.mkdirSync(d, { recursive: true }); return d; };
const shot = (page, id, name) => page.screenshot({ path: path.join(dir(id), name), fullPage: true });

async function fresh(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE + ROUTE);
  await page.waitForSelector('#ras-tl .timeline');
  return { ctx, page, errors };
}
const txt = (page, sel) => page.locator(sel).innerText();
const openDialogs = (page) => page.evaluate(() => document.querySelectorAll('dialog[open]').length);

async function demoPanel(page, fn) {
  await page.click('#btn-demo');
  const dlg = page.locator('dialog[open]').last();
  await fn(dlg);
}
async function setMockUI(page, key, on) {
  await demoPanel(page, async (dlg) => {
    const cb = dlg.locator(`[data-mock="${key}"]`);
    if ((await cb.isChecked()) !== on) await cb.click();
    await dlg.locator('[data-rerender]').click();
  });
  await page.waitForTimeout(100);
}

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  try {
    // ---------- RAS-01 ----------
    {
      const { ctx, page, errors } = await fresh(browser);
      const kpis = await page.$$eval('#ras-ind .kpi', (els) => els.map((e) => ({ h: e.querySelector('h3').innerText, v: e.querySelector('.kpi-value').innerText, note: (e.querySelector('.muted') || {}).innerText || '' })));
      const h1 = await txt(page, '#page-title');
      const ev5 = await page.locator('#ras-tl li').last().innerText();
      const progressVal = await page.getAttribute('#ras-ind progress', 'value');
      rec('UX-RAS-01', 'h1', h1);
      rec('UX-RAS-01', 'kpis', kpis);
      rec('UX-RAS-01', 'progress_value', progressVal);
      rec('UX-RAS-01', 'ultimo_evento', ev5);
      rec('UX-RAS-01', 'body_tem_Entregue', /\bEntregue\b/.test(await page.locator('main').innerText()));
      rec('UX-RAS-01', 'errors', errors);
      await shot(page, 'UX-RAS-01', 'tela_inicial.png');
      await ctx.close();
    }
    // ---------- RAS-02 ----------
    {
      const { ctx, page } = await fresh(browser);
      const kpiPrev = async () => page.locator('#ras-ind .kpi', { hasText: 'Previsão de chegada' }).innerText();
      rec('UX-RAS-02', 'kpi_t0', await kpiPrev());
      rec('UX-RAS-02', 'kpis_transp_veic', await page.$$eval('#ras-ind .kpi', (els) => els.slice(4).map((e) => e.innerText)));
      // avanço de 1 dia pelo painel demo (UI) e recarga da tela
      await demoPanel(page, async (dlg) => { await dlg.locator('[data-adv="86400000"]').click(); await dlg.locator('[data-rerender]').click(); });
      await page.waitForTimeout(100);
      rec('UX-RAS-02', 'kpi_mais_1dia', await kpiPrev());
      await shot(page, 'UX-RAS-02', 'mais_1_dia.png');
      // atraso: relógio 2 dias para trás (gancho window.portalDemo.advanceClock, sem controle de UI para atrasar)
      await page.evaluate(() => { window.portalDemo.advanceClock(-2 * 86400000); window.portalDemo.rerender(); });
      await page.waitForTimeout(100);
      rec('UX-RAS-02', 'kpi_menos_1dia', await kpiPrev());
      // avanço além da previsão
      await page.evaluate(() => { window.portalDemo.advanceClock(4 * 86400000); window.portalDemo.rerender(); });
      await page.waitForTimeout(100);
      rec('UX-RAS-02', 'kpi_mais_3dias', await kpiPrev());
      await shot(page, 'UX-RAS-02', 'mais_3_dias.png');
      await ctx.close();
    }
    // ---------- RAS-03 ----------
    {
      const { ctx, page } = await fresh(browser);
      rec('UX-RAS-03', 'svg_title', await page.locator('#ras-map svg title').textContent());
      rec('UX-RAS-03', 'svg_texts', await page.$$eval('#ras-map svg text', (t) => t.map((x) => x.textContent)));
      rec('UX-RAS-03', 'svg_paths', await page.locator('#ras-map svg path').count());
      rec('UX-RAS-03', 'figcaption', await txt(page, '#ras-map figcaption'));
      rec('UX-RAS-03', 'mapa_texto', await txt(page, '#ras-map ul'));
      rec('UX-RAS-03', 'controles_no_mapa', await page.locator('#ras-map button, #ras-map a, #ras-map input').count());
      await page.locator('#ras-map').screenshot({ path: path.join(dir('UX-RAS-03'), 'mapa_ok.png') });
      await setMockUI(page, 'mapaIndisponivel', true);
      rec('UX-RAS-03', 'falha_html_tem_svg', await page.locator('#ras-map svg').count());
      rec('UX-RAS-03', 'falha_texto', await txt(page, '#ras-map'));
      rec('UX-RAS-03', 'falha_role', await page.getAttribute('#ras-map .state', 'role'));
      rec('UX-RAS-03', 'controles_falha', await page.locator('#ras-map button, #ras-map a').count());
      const all = await page.locator('main').innerText();
      rec('UX-RAS-03', 'frases_gps', all.split('\n').filter((l) => /GPS|tempo real/i.test(l)));
      await shot(page, 'UX-RAS-03', 'mapa_indisponivel.png');
      await ctx.close();
    }
    // ---------- RAS-04 ----------
    {
      const { ctx, page } = await fresh(browser);
      const items = await page.$$eval('#ras-tl li', (lis) => lis.map((li) => ({ nome: li.querySelector('strong').innerText, status: li.querySelector('.tag').innerText.trim(), time: li.querySelector('time') && li.querySelector('time').getAttribute('datetime'), shown: li.querySelector('time') && li.querySelector('time').innerText, cls: li.className, desc: (li.querySelector('p') || {}).innerText || '' })));
      rec('UX-RAS-04', 'eventos', items);
      const ts = items.map((i) => Date.parse(i.time));
      rec('UX-RAS-04', 'ordenado', ts.every((t, i) => i === 0 || t >= ts[i - 1]));
      rec('UX-RAS-04', 'nota', await txt(page, '#ras-tl .note'));
      await page.locator('#ras-tl').screenshot({ path: path.join(dir('UX-RAS-04'), 'timeline.png') });
      // relógio avançado: evento antigo continua sem sugerir tempo real
      await page.evaluate(() => { window.portalDemo.advanceClock(10 * 86400000); window.portalDemo.rerender(); });
      await page.waitForTimeout(100);
      rec('UX-RAS-04', 'nota_mais_10dias', await txt(page, '#ras-tl .note'));
      rec('UX-RAS-04', 'ev5_mais_10dias', await page.locator('#ras-tl li').last().innerText());
      await ctx.close();
    }
    // ---------- RAS-05 ----------
    {
      const { ctx, page } = await fresh(browser);
      rec('UX-RAS-05', 'carga', await page.$$eval('#carga-t + dl > div', (d) => d.map((x) => x.innerText.replace(/\n/g, ': '))));
      rec('UX-RAS-05', 'nota', await page.locator('section[aria-labelledby="carga-t"] p').innerText());
      await page.locator('section[aria-labelledby="carga-t"]').screenshot({ path: path.join(dir('UX-RAS-05'), 'carga.png') });
      await ctx.close();
    }
    // ---------- RAS-06 (automático; humano decide) ----------
    {
      const { ctx, page } = await fresh(browser);
      const card = page.locator('section[aria-labelledby="mot-t"]');
      const t = await card.innerText();
      rec('UX-RAS-06', 'card', t);
      rec('UX-RAS-06', 'links_no_cartao', await card.locator('a').count());
      rec('UX-RAS-06', 'links_externos_pagina', await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')).filter((h) => /^(https?:|tel:|mailto:|\/\/)/i.test(h))));
      rec('UX-RAS-06', 'padroes_cpf_tel_cnh', (t.match(/\d{3}\.\d{3}\.\d{3}-\d{2}|\(\d{2}\)\s?\d{4,5}-\d{4}|\d{11}/g) || []));
      rec('UX-RAS-06', 'tag_ficticio_visivel', await card.locator('.tag-demo').isVisible());
      await card.screenshot({ path: path.join(dir('UX-RAS-06'), 'cartao.png') });
      await ctx.close();
    }
    // ---------- RAS-07 ----------
    {
      const { ctx, page } = await fresh(browser);
      const reqs = []; const downloads = []; const popups = [];
      page.on('request', (r) => reqs.push(r.url()));
      page.on('download', (d) => downloads.push(d.suggestedFilename()));
      ctx.on('page', (p) => popups.push(p.url()));
      rec('UX-RAS-07', 'itens', await page.$$eval('ul.docs li', (l) => l.map((x) => x.innerText.replace(/\n/g, ' | '))));
      const docs = [];
      for (const id of ['DOC-1', 'DOC-2', 'DOC-3', 'DOC-4']) {
        await page.click(`[data-doc="${id}"]`);
        await page.waitForTimeout(100);
        const n = await openDialogs(page);
        const d = page.locator('dialog[open]').last();
        docs.push({ id, dialogs_abertos: n, titulo: await d.locator('h2').innerText(), texto: await d.locator('.notice-text').innerText() });
        if (id === 'DOC-1') await shot(page, 'UX-RAS-07', 'aviso_doc1_primeira_visita.png');
        await d.locator('[data-ok]').click();
        await page.waitForTimeout(50);
      }
      rec('UX-RAS-07', 'docs_primeira_visita', docs);
      rec('UX-RAS-07', 'fiscal_afirmado', docs.map((d) => /emitid[oa]|emissão/i.test(d.texto.replace(/nenhum documento fiscal é emitido/i, ''))));
      // teclado
      await page.locator('[data-doc="DOC-2"]').focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
      const kb = { abertos_apos_enter: await openDialogs(page), foco: await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80)) };
      await page.keyboard.press('Escape');
      await page.waitForTimeout(100);
      kb.abertos_apos_esc = await openDialogs(page);
      kb.foco_apos_esc = await page.evaluate(() => document.activeElement.getAttribute('data-doc'));
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
      kb.foco_ao_abrir_2 = await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80));
      await page.keyboard.press('Enter'); // foco inicial no botão Fechar [data-ok]
      await page.waitForTimeout(100);
      kb.abertos_apos_enter_fechar = await openDialogs(page);
      kb.foco_apos_enter_fechar = await page.evaluate(() => document.activeElement.getAttribute('data-doc'));
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
      await page.keyboard.press('Shift+Tab');
      kb.foco_shift_tab_dentro = await page.evaluate(() => !!document.activeElement.closest('dialog') && document.activeElement.outerHTML.slice(0, 80));
      while ((await openDialogs(page)) > 0) { await page.keyboard.press('Escape'); await page.waitForTimeout(80); }
      rec('UX-RAS-07', 'teclado_primeira_visita', kb);
      // revisita: voltar ao dashboard, voltar no navegador, abrir de novo
      const revisit = [];
      await page.click('a[href="/dashboard"][data-link] >> text=Voltar ao dashboard');
      await page.waitForURL('**/dashboard');
      await page.goBack();
      await page.waitForSelector('#ras-tl .timeline');
      await page.click('[data-doc="DOC-1"]');
      await page.waitForTimeout(150);
      revisit.push({ via: 'voltar ao dashboard + history.back (2a visita)', dialogs_abertos: await openDialogs(page) });
      await shot(page, 'UX-RAS-07', 'aviso_doc1_segunda_visita.png');
      // fechar com teclado: quantas vezes Escape?
      let esc = 0;
      while ((await openDialogs(page)) > 0 && esc < 6) { await page.keyboard.press('Escape'); await page.waitForTimeout(80); esc++; }
      revisit.push({ escapes_para_fechar: esc });
      // 3a visita pelo menu Fretes
      await page.click('a[href="/dashboard"][data-link] >> text=Voltar ao dashboard');
      await page.waitForURL('**/dashboard');
      await page.click('#nav-list a[href="/fretes/entregas/FR-1084"]');
      await page.waitForSelector('#ras-tl .timeline');
      await page.click('[data-doc="DOC-3"]');
      await page.waitForTimeout(150);
      revisit.push({ via: 'menu Fretes (3a visita)', dialogs_abertos: await openDialogs(page) });
      await shot(page, 'UX-RAS-07', 'aviso_doc3_terceira_visita.png');
      rec('UX-RAS-07', 'revisita', revisit);
      rec('UX-RAS-07', 'requests_apos_load', reqs);
      rec('UX-RAS-07', 'downloads', downloads);
      rec('UX-RAS-07', 'popups', popups);
      await ctx.close();
    }
    // ---------- RAS-08 ----------
    {
      const { ctx, page } = await fresh(browser);
      const R = {};
      const list = () => txt(page, '#ocr-list');
      const toasts = () => page.locator('#toasts').innerText();
      const dlg = () => page.locator('dialog[open]').last();
      await page.click('#btn-ocr');
      R.dialog_titulo = await dlg().locator('h2').innerText();
      R.foco_inicial = await page.evaluate(() => document.activeElement.name);
      // vazio
      await dlg().locator('[data-submit]').click();
      R.vazio_erros = await dlg().locator('.field-error:not([hidden])').allInnerTexts();
      R.vazio_lista = await list();
      // só tipo, descrição vazia (espaços)
      await dlg().locator('[name="tipo"]').selectOption('Atraso');
      await dlg().locator('[name="descricao"]').fill('   ');
      await dlg().locator('[data-submit]').click();
      R.espacos_erros = await dlg().locator('.field-error:not([hidden])').allInnerTexts();
      // 501
      await dlg().locator('[name="descricao"]').fill('x'.repeat(501));
      await dlg().locator('[data-submit]').click();
      R.c501_erros = await dlg().locator('.field-error:not([hidden])').allInnerTexts();
      R.c501_valor_len = (await dlg().locator('[name="descricao"]').inputValue()).length;
      R.c501_contador = await dlg().locator('[data-count]').innerText();
      R.c501_lista = await list();
      await shot(page, 'UX-RAS-08', 'erro_501.png');
      // sem tipo, descrição válida
      await dlg().locator('[name="tipo"]').selectOption('');
      await dlg().locator('[name="descricao"]').fill('ok');
      await dlg().locator('[data-submit]').click();
      R.semtipo_erros = await dlg().locator('.field-error:not([hidden])').allInnerTexts();
      // cancelar com dados -> confirmação -> descartar
      await dlg().locator('[data-cancel]').click();
      R.cancel_confirm = await dlg().locator('h2').innerText();
      await dlg().locator('[data-discard]').click();
      await page.waitForTimeout(100);
      R.cancel_dialogs = await openDialogs(page);
      R.cancel_lista = await list();
      R.cancel_toasts = await toasts();
      // falha de envio via painel demo
      await setMockUI(page, 'falhaEnvio', true);
      await page.click('#btn-ocr');
      await dlg().locator('[name="tipo"]').selectOption('Avaria na carga');
      await dlg().locator('[name="descricao"]').fill('Lona rasgada no km 300');
      const toastsAntes = await toasts();
      await dlg().locator('[data-submit]').click();
      await page.waitForTimeout(150);
      R.falha_msg = await dlg().locator('.send-error').innerText();
      R.falha_tipo_preservado = await dlg().locator('[name="tipo"]').inputValue();
      R.falha_desc_preservada = await dlg().locator('[name="descricao"]').inputValue();
      R.falha_toast_novo = (await toasts()) !== toastsAntes ? await toasts() : '';
      R.falha_lista = await list();
      R.falha_dialogo_aberto = await openDialogs(page);
      await shot(page, 'UX-RAS-08', 'falha_envio.png');
      // desliga falha (painel abre sobre o diálogo) e tenta novamente
      await page.evaluate(() => window.portalDemo.setMock('falhaEnvio', false));
      await dlg().locator('[data-retry-submit]').click();
      await page.waitForTimeout(150);
      R.retry_dialogs = await openDialogs(page);
      R.retry_lista = await list();
      R.retry_toast = await toasts();
      // 500 exatos e 1 caractere
      await page.click('#btn-ocr');
      await dlg().locator('[name="tipo"]').selectOption('Outro');
      await dlg().locator('[name="descricao"]').fill('y'.repeat(500));
      await dlg().locator('[data-submit]').click();
      await page.waitForTimeout(150);
      R.c500_dialogs = await openDialogs(page);
      await page.click('#btn-ocr');
      await dlg().locator('[name="tipo"]').selectOption('Desvio de rota');
      await dlg().locator('[name="descricao"]').fill('z');
      await dlg().locator('[data-submit]').click();
      await page.waitForTimeout(150);
      R.c1_dialogs = await openDialogs(page);
      R.lista_final = await list();
      await shot(page, 'UX-RAS-08', 'sucesso.png');
      // revisita: sair e voltar, lista e diálogo
      await page.click('text=Voltar ao dashboard');
      await page.waitForURL('**/dashboard');
      await page.goBack();
      await page.waitForSelector('#ras-tl .timeline');
      R.revisita_lista = await list();
      await page.click('#btn-ocr');
      R.revisita_dialogs = await openDialogs(page);
      await dlg().locator('[data-close]').click();
      rec('UX-RAS-08', 'r', R);
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  for (const [id, v] of Object.entries(out)) fs.writeFileSync(path.join(dir(id), 'saida.json'), JSON.stringify(v, null, 2));
  console.log(JSON.stringify(out, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
