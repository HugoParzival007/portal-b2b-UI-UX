// TC-GLB-09 Acesso por teclado (verificação automática parcial; exige humano)
const { ROUTES, evDir, launch, openAs, settle, makeRecorder, path } = require('./lib.cjs');
const ID = 'UX-GLB-09';

const desc = (page) => page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return 'BODY'; return `${e.tagName}${e.id ? '#' + e.id : ''}|${(e.getAttribute('aria-label') || e.textContent || e.name || '').replace(/\s+/g, ' ').trim().slice(0, 40)}`; });

(async () => {
  const rec = makeRecorder(ID);
  const dir = evDir(ID);
  const browser = await launch();
  const ctx = await browser.newContext();
  const seqs = {};
  for (const rt of ROUTES) {
    const page = await openAs(ctx, rt.path, rt.perfil);
    await page.locator('body').click({ position: { x: 1, y: 899 } }).catch(() => {});
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    const seq = [];
    let cycled = false;
    for (let i = 0; i < 200; i++) {
      await page.keyboard.press('Tab');
      const d = await desc(page);
      if (seq.length > 3 && d === seq[0]) { cycled = true; break; }
      seq.push(d);
    }
    seqs[rt.path] = seq;
    const tabbable = await page.evaluate(() => [...document.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')].filter((e) => e.offsetParent !== null && !e.closest('[inert]')).length);
    rec.ok(`A ${rt.path}: Tab percorre a página e volta ao início (sem armadilha)`, cycled && seq.length >= tabbable - 2, `${seq.length} paradas / ${tabbable} focáveis`);
    rec.ok(`A ${rt.path}: Tab alcança menu, busca e conteúdo`, seq.some((s) => s.startsWith("A|") && s.includes("Visão geral")) && seq.some((s) => s.startsWith('INPUT#global-q')) && seq.some((s) => /Pular para o conteúdo/.test(s)), seq.slice(0, 6).join(' > '));
    await page.close();
  }
  // Enter ativa link de menu
  let page = await openAs(ctx, '/dashboard', 'comprador');
  await page.locator('#nav-list a', { hasText: 'Pedidos' }).focus();
  await page.keyboard.press('Enter');
  await page.waitForURL('**/pedidos/PD-4578');
  rec.ok('A Enter em link do menu navega', true);
  await page.close();
  // Drawer Novo fornecimento: foco, Escape, retorno
  page = await openAs(ctx, '/fornecimentos', 'fornecedor');
  await page.locator('#btn-novo-for').focus();
  await page.keyboard.press('Enter');
  await page.locator('dialog[open]').waitFor();
  const inD = await page.evaluate(() => !!document.activeElement.closest('dialog[open]') && document.activeElement.name);
  await page.keyboard.press('Escape');
  await settle(page, 300);
  const closed = (await page.locator('dialog[open]').count()) === 0;
  const back = await page.evaluate(() => document.activeElement.id);
  rec.ok('B drawer Novo fornecimento: recebe foco, Escape fecha, foco volta ao gatilho', inD === 'produto' && closed && back === 'btn-novo-for', JSON.stringify({ inD, closed, back }));
  // Escape com dados: pergunta antes de fechar
  await page.keyboard.press('Space');
  await page.locator('dialog[open]').waitFor();
  await page.keyboard.type('Soja');
  await page.keyboard.press('Escape');
  await settle(page, 300);
  const confirmOpen = await page.locator('dialog[open].dialog-confirm').count();
  rec.ok('B drawer com dados: Escape não descarta sem confirmação', confirmOpen === 1);
  await page.screenshot({ path: path.join(dir, 'B_escape_confirmacao.png') });
  await page.close();
  // Modal contraproposta via Espaço
  page = await openAs(ctx, '/negociacoes/NG-2048', 'comprador');
  await page.locator('input[name=proposta][value="PROP-1"]').focus();
  await page.keyboard.press('Space');
  await page.locator('#btn-contra').focus();
  await page.keyboard.press('Space');
  await page.locator('dialog[open]').waitFor();
  const inM = await page.evaluate(() => document.activeElement.name);
  // armadilha controlada dentro do modal: Tab não sai do diálogo
  let outside = 0;
  for (let i = 0; i < 15; i++) { await page.keyboard.press('Tab'); if (!(await page.evaluate(() => !!document.activeElement.closest('dialog[open]')))) outside++; }
  await page.keyboard.press('Escape');
  await settle(page, 300);
  const back2 = await page.evaluate(() => document.activeElement.id);
  rec.ok('B modal contraproposta: Espaço abre, foco inicial no campo, Escape fecha e devolve foco', inM === 'valor' && back2 === 'btn-contra', JSON.stringify({ inM, back2, focoForaDoModal: outside }));
  await page.close();
  // Menu em gaveta (390 px)
  page = await openAs(ctx, '/dashboard', 'comprador', { width: 390, height: 844 });
  await page.locator('#menu-toggle').focus();
  await page.keyboard.press('Enter');
  await settle(page, 300);
  const inSide = await page.evaluate(() => !!document.activeElement.closest('#sidebar'));
  await page.keyboard.press('Escape');
  await settle(page, 300);
  const back3 = await page.evaluate(() => document.activeElement.id);
  rec.ok('B gaveta de menu (390 px): recebe foco, Escape fecha e devolve foco', inSide && back3 === 'menu-toggle', JSON.stringify({ inSide, back3 }));
  await page.close();
  await browser.close();
  const f = rec.save({ seqs });
  console.log('auto', rec.checks.every((c) => c.pass) ? 'SEM FALHA AUTOMATICA' : 'COM FALHA', f);
})().catch((e) => { console.error(e); process.exit(2); });
