// TC-GLB-10 Foco visível e labels (axe + foco + erros; exige humano)
const { ROUTES, evDir, launch, openAs, settle, makeRecorder, path, fs } = require('./lib.cjs');
const ID = 'UX-GLB-10';
const AXE = 'C:/Projetos/portal-b2b-UI-UX/site/node_modules/axe-core/axe.min.js';

async function axe(page) {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, nodes: v.nodes.slice(0, 5).map((n) => n.target.join(' ') + ' :: ' + (n.failureSummary || '').slice(0, 160)) }));
  });
}

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();
  const axeAll = {};
  for (const rt of ROUTES) {
    const page = await openAs(ctx, rt.path, rt.perfil);
    await settle(page, 300);
    const v = await axe(page);
    axeAll[rt.path] = v;
    rec.ok(`axe ${rt.path}: sem violações WCAG A/AA`, v.length === 0, JSON.stringify(v.map((x) => `${x.id}(${x.impact})x${x.n}`)));
    // labels / nomes
    const unl = await page.evaluate(() => [...document.querySelectorAll('input, select, textarea, button, a[href]')].filter((e) => e.offsetParent !== null).filter((e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.tagName)) return !(e.labels && e.labels.length) && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby');
      return !(e.getAttribute('aria-label') || e.textContent.trim());
    }).map((e) => e.outerHTML.slice(0, 100)));
    rec.ok(`labels ${rt.path}: inputs com label e botões/links com nome`, unl.length === 0, JSON.stringify(unl));
    // foco visível por teclado em cada parada
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    const noFocus = [];
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      const r = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e); const vis = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none'); return { d: `${e.tagName}${e.id ? '#' + e.id : ''}${e.name ? '[' + e.name + ']' : ''} ${e.type || ''}`, vis }; });
      if (r && !r.vis) noFocus.push(r.d);
    }
    rec.ok(`foco ${rt.path}: indicador visível (outline/box-shadow) em todas as paradas de Tab`, noFocus.length === 0, JSON.stringify([...new Set(noFocus)]));
    await page.close();
  }
  // erros relacionados ao campo
  const page = await openAs(ctx, '/fornecimentos', 'fornecedor');
  await page.locator('#btn-novo-for').click();
  await page.locator('#for-form [data-submit]').click();
  await settle(page, 300);
  const rel = await page.evaluate(() => [...document.querySelectorAll('#for-form [aria-invalid=true]')].map((e) => { const ids = (e.getAttribute('aria-describedby') || '').split(' '); const err = ids.map((i) => document.getElementById(i)).find((x) => x && x.classList.contains('field-error')); return { name: e.name, err: err && !err.hidden ? err.textContent : null }; }));
  rec.ok('erros: campos inválidos com mensagem associada via aria-describedby', rel.length > 0 && rel.every((r) => r.err), JSON.stringify(rel));
  await page.screenshot({ path: path.join(dir, 'erros_campos.png') });
  const v = await axe(page);
  rec.ok('axe formulário com erros aberto: sem violações', v.length === 0, JSON.stringify(v.map((x) => `${x.id}(${x.impact})x${x.n}`)));
  axeAll['drawer-erros'] = v;
  await browser.close();
  fs.writeFileSync(path.join(dir, 'axe.json'), JSON.stringify(axeAll, null, 2));
  const f = rec.save();
  console.log('auto', rec.checks.every((c) => c.pass) ? 'SEM FALHA AUTOMATICA' : 'COM FALHA', f);
})().catch((e) => { console.error(e); process.exit(2); });
