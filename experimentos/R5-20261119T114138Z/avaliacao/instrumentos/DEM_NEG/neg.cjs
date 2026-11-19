// TC-NEG-01..08 em Chromium (Chrome do sistema), 1440x900, perfil Comprador, cenário NEG-A.
const { startServer, launch, Registro, novaPagina, painel } = require('./comum.cjs');

const nomes = (page) => page.$$eval('#prop-block .proposal-name', (e) => e.map((x) => x.textContent.trim()));
const card = (page, nome) => page.locator('#prop-block article.proposal', { hasText: nome });
const pick = async (page, nome) => { await card(page, nome).locator('input[name="proposta"]').check(); await page.waitForTimeout(100); };
const reason = (page) => page.locator('#action-reason').innerText();
const est = (page) => page.evaluate(() => ({ sel: window.portalDemo.state.data.negociacao.selecionado, ctp: window.portalDemo.state.data.negociacao.contrapropostas.length }));
const irAoPrazo = (page) => painel(page, async (dlg) => { await dlg.locator('[data-adv="neg"]').click(); });
const BRL = (s) => Number(s.replace(/[^\d,]/g, '').replace(',', '.'));

async function main() {
  const srv = await startServer();
  const browser = await launch();
  const R = new Registro();
  const run = async (id, fn, opts) => {
    const { ctx, page } = await novaPagina(browser, '/negociacoes/NG-2048', opts);
    try { await fn(page); } catch (e) { R.erro(id, 'A', e); } finally { await R.shot(page, id, 'final').catch(() => {}); await ctx.close(); }
  };
  try {
    // ---------------- NEG-01 ----------------
    await run('UX-NEG-01', async (page) => {
      const id = 'UX-NEG-01';
      const h1 = await page.locator('#main-content h1').innerText();
      const steps = await page.locator('#neg-steps').innerText();
      const dl = await page.locator('#deadline').innerText();
      R.check(id, 'A', 'ID NG-2048 no título', /NG-2048/.test(h1), h1);
      R.check(id, 'A', 'etapas da negociação (publicada 10/04/2025 09:00, propostas, seleção)', /Demanda publicada[\s\S]*10\/04\/2025[\s\S]*09:00[\s\S]*Propostas recebidas[\s\S]*Fornecedor selecionado/.test(steps), steps);
      const m = dl.match(/(\d{2})h (\d{2})min (\d{2})s/);
      const restante = m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : -1;
      R.check(id, 'A', 'prazo absoluto 10/04/2025 12:18 e contador ~2h18 a partir do relógio fixo 10:00', /Prazo: 10\/04\/2025.*12:18/.test(dl) && /relógio do cenário: 10\/04\/2025.*10:0[0-1]/.test(dl) && restante > 8200 && restante <= 8280, { dl, restante });
      await R.shot(page, id, 'inicial');
      // B: avançar até encerramento (painel), depois +1 dia
      await irAoPrazo(page);
      await page.waitForTimeout(1300);
      const dl2 = await page.locator('#deadline').innerText();
      await painel(page, async (dlg) => { await dlg.locator('[data-adv="86400000"]').click(); });
      await page.waitForTimeout(1300);
      const dl3 = await page.locator('#deadline').innerText();
      R.check(id, 'B', 'contador não fica negativo após prazo (+1 dia)', /Negociação encerrada/.test(dl2) && /Prazo atingido em/.test(dl3) && !/-\s*\d/.test(dl3) && !/\d{2}h \d{2}min/.test(dl3), { dl2, dl3 });
      const r = await reason(page);
      const dis = { c: await page.locator('#btn-contra').isDisabled(), s: await page.locator('#btn-sel').isDisabled() };
      R.check(id, 'B', 'ações indisponíveis explicam o prazo', dis.c && dis.s && /prazo terminou/.test(r) && /12:18/.test(r), { dis, r });
      await R.shot(page, id, 'encerrada');
    });
    // NEG-01 B com fake timer (Playwright clock) sem painel
    await run('UX-NEG-01', async (page) => {
      const id = 'UX-NEG-01';
      await page.clock.runFor(2 * 3600 * 1000 + 18 * 60 * 1000 + 5000);
      await page.waitForTimeout(200);
      const dl = await page.locator('#deadline').innerText();
      R.check(id, 'B', 'fake timer (clock.runFor 2h18m05s): encerra sem contador negativo', /Negociação encerrada/.test(dl) && !/-\s*\d/.test(dl), dl);
      await R.shot(page, id, 'fake_timer');
    }, { clock: true });

    // ---------------- NEG-02 ----------------
    await run('UX-NEG-02', async (page) => {
      const id = 'UX-NEG-02';
      const fx = await page.evaluate(() => window.portalDemo.state.fixtures['NEG-A'].propostas);
      const n = await page.locator('#prop-block article.proposal').count();
      R.check(id, 'A', 'três propostas', n === 3, n);
      for (const p of fx) {
        const t = await card(page, p.fornecedor).innerText();
        const rep = String(p.reputacao_demo).replace('.', ',');
        const ok = t.includes(`Reputação demo ${rep}`) && t.includes(`${p.prazo_dias} dias`) && t.includes(p.origem) && (p.frete.startsWith('CIF') ? /CIF/.test(t) : /FOB/.test(t)) && /Preço unitário/.test(t) && /Valor total/.test(t);
        R.check(id, 'A', `${p.fornecedor}: reputação, total, unitário, prazo, origem, frete da fixture`, ok, t);
        const total = BRL(await card(page, p.fornecedor).locator('dd.price').evaluate((e) => e.firstChild.textContent));
        const unit = BRL(await card(page, p.fornecedor).locator('dt:text("Preço unitário") + dd').innerText());
        R.check(id, 'A', `${p.fornecedor}: valores iguais à fixture`, Math.round(total * 100) === p.total_centavos && Math.round(unit * 100) === p.preco_t_centavos, { total, unit });
        R.check(id, 'B', `${p.fornecedor}: total = 500 t × preço/t`, Math.round(total * 100) === 500 * Math.round(unit * 100), { total, unit });
        const fict = /avaliações fictícias/.test(t) && (!p.verificado_demo || /verificado \(dado fictício\)/.test(t));
        R.check(id, 'B', `${p.fornecedor}: avaliações/verificação rotuladas fictícias`, fict, t);
      }
      await R.shot(page, id, 'propostas');
    });

    // ---------------- NEG-03 (humano) ----------------
    await run('UX-NEG-03', async (page) => {
      const id = 'UX-NEG-03';
      const price = await card(page, 'AgroBrasil').locator('dd.price').innerText();
      R.check(id, 'A', 'destaque junto ao preço da AgroBrasil com texto Destaque ilustrativo / não é recomendação automática', /Destaque ilustrativo/.test(price) && /não é recomendação automática/.test(price), price);
      const outros = await page.locator('#prop-block .tag-highlight').count();
      R.check(id, 'A', 'só uma proposta destacada', outros === 1, outros);
      const st = await card(page, 'AgroBrasil').locator('.tag-highlight').evaluate((e) => { const s = getComputedStyle(e); return { bg: s.backgroundColor, c: s.color, fw: s.fontWeight }; });
      R.check(id, 'A', 'estilo do destaque (registro para humano)', true, st);
      const fretes = await page.$$eval('#prop-block article.proposal', (a) => a.map((x) => x.querySelector('dt:nth-of-type(1)') && [...x.querySelectorAll('dt')].find((d) => d.textContent === 'Frete').nextElementSibling.textContent));
      R.check(id, 'B', 'CIF e FOB explícitos em cada proposta', fretes.every((f) => /^(CIF|FOB) /.test(f)), fretes);
      const nota = await page.locator('#sort-note').innerText();
      R.check(id, 'B', 'sistema declara não calcular custo posto no destino', /não calcula custo posto no destino/.test(nota), nota);
      await card(page, 'AgroBrasil').screenshot({ path: R.dir(id) + '/destaque_agrobrasil.png' });
      await R.shot(page, id, 'pagina');
    });

    // ---------------- NEG-04 ----------------
    await run('UX-NEG-04', async (page) => {
      const id = 'UX-NEG-04';
      const totais = () => page.$$eval('#prop-block dd.price', (e) => e.map((x) => x.firstChild.textContent.trim()));
      const o1 = await nomes(page); const t1 = await totais();
      R.check(id, 'A', 'ordem crescente AgroBrasil 2.450.000, CoopAgro 2.560.000, CampoFértil 2.710.000 (BRL)',
        o1.join() === 'AgroBrasil,CoopAgro,CampoFértil' && t1.map((t) => t.replace(/\s/g, ' ')).join('|') === 'R$ 2.450.000,00|R$ 2.560.000,00|R$ 2.710.000,00', { o1, t1 });
      await page.selectOption('#neg-sort', 'desc');
      const o2 = await nomes(page);
      await page.selectOption('#neg-sort', 'asc');
      const o3 = await nomes(page);
      R.check(id, 'A', 'reordenar desc e voltar a crescente reproduz a ordem', o2.join() === 'CampoFértil,CoopAgro,AgroBrasil' && o3.join() === o1.join(), { o2, o3 });
      await R.shot(page, id, 'crescente');
      // B: seleção e foco
      await pick(page, 'CoopAgro');
      await page.focus('#neg-sort');
      await page.selectOption('#neg-sort', 'desc');
      await page.waitForTimeout(100);
      const s1 = { checked: await card(page, 'CoopAgro').locator('input').isChecked(), foco: await page.evaluate(() => document.activeElement.id) };
      R.check(id, 'B', 'ordenar pelo select preserva seleção e foco (no select)', s1.checked && s1.foco === 'neg-sort', s1);
      // foco num radio e reordenação por teclado sem mouse: foco fica no radio selecionado
      await card(page, 'CoopAgro').locator('input').focus();
      await page.evaluate(() => { const s = document.querySelector('#neg-sort'); s.value = 'asc'; s.dispatchEvent(new Event('change', { bubbles: true })); });
      await page.waitForTimeout(100);
      const s2 = await page.evaluate(() => ({ foco: document.activeElement.value, checked: document.querySelector('input[name=proposta]:checked')?.value }));
      R.check(id, 'B', 'reordenar com foco no radio mantém foco e seleção em PROP-2', s2.foco === 'PROP-2' && s2.checked === 'PROP-2', s2);
      await R.shot(page, id, 'selecao_preservada');
      // empate por ID crescente (função de ordenação servida ao navegador)
      const emp = await page.evaluate(async () => {
        const L = await import('/js/logic.js');
        const l = [{ id: 'PROP-9', total_centavos: 100 }, { id: 'PROP-2', total_centavos: 100 }, { id: 'PROP-5', total_centavos: 50 }];
        return { asc: L.sortPropostas(l, 'asc').map((p) => p.id), desc: L.sortPropostas(l, 'desc').map((p) => p.id) };
      });
      R.check(id, 'B', 'empate usa ID crescente', emp.asc.join() === 'PROP-5,PROP-2,PROP-9' && emp.desc.join() === 'PROP-2,PROP-9,PROP-5', emp);
      const nota = await page.locator('#sort-note').innerText();
      R.check(id, 'B', 'texto esclarece que não inclui frete FOB desconhecido', /Frete FOB/.test(nota) && /não está incluído/.test(nota), nota);
    });

    // ---------------- NEG-05 ----------------
    await run('UX-NEG-05', async (page) => {
      const id = 'UX-NEG-05';
      const r = await page.locator('section[aria-labelledby="res-t"]').innerText();
      R.check(id, 'A', 'resumo: soja, 500 t, Goiânia-GO, 20/04/2025, descrição', /Soja em grão/.test(r) && /500 t/.test(r) && /Goiânia-GO/.test(r) && /20\/04\/2025/.test(r) && r.includes('Fornecimento demonstrativo de soja em grão, qualidade padrão de exportação.'), r);
      R.check(id, 'B', 'modalidade rotulada ilustrativa', /Leilão reverso ilustrativo/.test(r) && /modalidade ilustrativa/.test(r), r);
      const links = await page.locator('#main-content a[href*="PD-4578"], #main-content a[href*="pedidos"]').count();
      R.check(id, 'B', 'sem vínculo ao pedido PD-4578 (texto declara e não há link)', /não está ligada ao pedido #4578/.test(r) && links === 0, { links });
      await R.shot(page, id, 'resumo');
    });

    // ---------------- NEG-06 ----------------
    await run('UX-NEG-06', async (page) => {
      const id = 'UX-NEG-06';
      // B: sem seleção
      const sem = { d: await page.locator('#btn-contra').isDisabled(), r: await reason(page) };
      R.check(id, 'B', 'sem seleção: contraproposta bloqueada com motivo', sem.d && /Selecione uma proposta/.test(sem.r), sem);
      await pick(page, 'AgroBrasil');
      await page.click('#btn-contra');
      const dlg = page.locator('dialog[open]');
      await dlg.waitFor();
      const body = await dlg.innerText();
      const campos = await dlg.locator('[name]').evaluateAll((e) => e.map((x) => x.name));
      R.check(id, 'A', 'modal mostra destinatário e campos valor, prazo, mensagem (até 500)', /Destinatário:\s*AgroBrasil/.test(body) && campos.join() === 'valor,prazo,mensagem' && /Até 500 caracteres/.test(body), { body, campos });
      await R.shot(page, id, 'modal');
      const c0 = (await est(page)).ctp;
      // inválidos
      const tenta = async (valor, prazo, msg) => {
        await dlg.locator('[name="valor"]').fill(valor); await dlg.locator('[name="prazo"]').fill(prazo); await dlg.locator('[name="mensagem"]').fill(msg);
        await dlg.locator('[data-submit]').click(); await page.waitForTimeout(150);
        return { aberto: await dlg.isVisible(), ctp: (await est(page)).ctp, erros: await dlg.locator('.form-summary').innerText().catch(() => '') };
      };
      const i1 = await tenta('0', '10', '');
      const i2 = await tenta('-100', '10', '');
      const i3 = await tenta('2400000', '0', '');
      const i4 = await tenta('2400000', '2,5', '');
      const i5 = await tenta('2400000', '10', 'x'.repeat(501));
      R.check(id, 'A', 'valor positivo, prazo inteiro positivo e mensagem ≤500 validados', [i1, i2, i3, i4, i5].every((x) => x.aberto && x.ctp === c0 && x.erros), { i1, i2, i3, i4, i5 });
      R.check(id, 'B', 'valor inválido bloqueia envio', i1.ctp === c0 && i2.ctp === c0 && /Valor/.test(i1.erros), { i1, i2 });
      await R.shot(page, id, 'invalido');
      // cancelar não registra
      await dlg.locator('[name="valor"]').fill('2400000'); await dlg.locator('[name="prazo"]').fill('10'); await dlg.locator('[name="mensagem"]').fill('');
      await dlg.locator('[data-cancel]').click();
      await page.waitForTimeout(150);
      const conf = page.locator('dialog.dialog-confirm');
      if (await conf.isVisible().catch(() => false)) await conf.locator('[data-discard]').click();
      await page.waitForTimeout(150);
      const cc = { ctp: (await est(page)).ctp, lista: await page.locator('#ctp-list').innerText(), dialogs: await page.locator('dialog[open]').count() };
      R.check(id, 'B', 'cancelar não registra contraproposta', cc.ctp === c0 && cc.dialogs === 0 && /Nenhuma contraproposta/.test(cc.lista), cc);
      // válido
      await page.click('#btn-contra');
      const d2 = page.locator('dialog[open]');
      await d2.locator('[name="valor"]').fill('2400000,50'); await d2.locator('[name="prazo"]').fill('11'); await d2.locator('[name="mensagem"]').fill('x'.repeat(500));
      await d2.locator('[data-submit]').click();
      await page.waitForTimeout(200);
      const lista = await page.locator('#ctp-list').innerText();
      const toasts = await page.locator('#toasts').innerText();
      R.check(id, 'A', 'confirmar (mensagem com 500 caracteres) registra ação demo', (await est(page)).ctp === c0 + 1 && /DEMO-CTP-001 para AgroBrasil: R\$\s2\.400\.000,50, 11 dias/.test(lista) && /Contraproposta DEMO-CTP-001 registrada em demonstração/.test(toasts), { lista, toasts });
      await R.shot(page, id, 'registrada');
      // negociação vencida com modal aberto
      await page.click('#btn-contra');
      const d3 = page.locator('dialog[open]');
      await d3.locator('[name="valor"]').fill('2300000'); await d3.locator('[name="prazo"]').fill('9');
      await page.evaluate(() => window.portalDemo.advanceClock(3 * 3600 * 1000));
      await d3.locator('[data-submit]').click();
      await page.waitForTimeout(200);
      const bl = await d3.locator('.form-summary').innerText().catch(() => '');
      R.check(id, 'B', 'negociação vencida: envio bloqueado com motivo (modal aberto)', /Envio bloqueado/.test(bl) && /prazo terminou/.test(bl) && (await est(page)).ctp === c0 + 1, bl);
      await R.shot(page, id, 'vencida_modal');
      await d3.locator('[data-cancel]').click();
      const conf2 = page.locator('dialog.dialog-confirm');
      await page.waitForTimeout(150);
      if (await conf2.isVisible().catch(() => false)) await conf2.locator('[data-discard]').click();
      await page.waitForTimeout(1200);
      R.check(id, 'B', 'negociação vencida: botão Enviar contraproposta desabilitado', await page.locator('#btn-contra').isDisabled(), await reason(page));
    });

    // ---------------- NEG-07 ----------------
    await run('UX-NEG-07', async (page) => {
      const id = 'UX-NEG-07';
      const pedAntes = await page.evaluate(() => JSON.stringify(window.portalDemo.state.data.pedido ?? null) + '|' + Object.keys(window.portalDemo.state.data).join());
      await pick(page, 'CoopAgro');
      const stepsAntes = await page.locator('#neg-steps').innerText();
      await page.click('#btn-sel');
      const dlg = page.locator('dialog[open]');
      await dlg.waitFor();
      const t = await dlg.innerText();
      R.check(id, 'A', 'diálogo mostra fornecedor, total, prazo e frete', /Fornecedor\s*CoopAgro/.test(t) && /R\$\s2\.560\.000,00/.test(t) && /14 dias/.test(t) && /FOB a combinar/.test(t), t);
      await R.shot(page, id, 'dialogo');
      await dlg.locator('[data-cancel]').click();
      await page.waitForTimeout(150);
      const c = { sel: (await est(page)).sel, steps: await page.locator('#neg-steps').innerText(), checked: await card(page, 'CoopAgro').locator('input').isChecked(), dlg: await page.locator('dialog[open]').count() };
      R.check(id, 'B', 'cancelar mantém estado', c.sel === null && c.steps === stepsAntes && c.checked && c.dlg === 0, c);
      // dupla confirmação com latência
      await page.evaluate(() => window.portalDemo.setMock('latencia', true));
      await page.click('#btn-sel');
      const d2 = page.locator('dialog[open]');
      await d2.waitFor();
      await d2.locator('[data-confirm]').dblclick();
      await d2.locator('[data-confirm]').click().catch(() => {});
      await page.waitForTimeout(1300);
      const toastsN = await page.locator('#toasts .toast', { hasText: 'selecionado em demonstração' }).count();
      const s = { sel: (await est(page)).sel, steps: await page.locator('#neg-steps').innerText(), status: await page.locator('#neg-status').innerText() };
      R.check(id, 'A', 'confirmar muda para fornecedor selecionado', s.sel === 'PROP-2' && /Fornecedor selecionado\s*CoopAgro \(demo\)/.test(s.steps) && /Fornecedor selecionado/.test(s.status), s);
      R.check(id, 'B', 'dupla confirmação gera uma única seleção', toastsN === 1 && s.sel === 'PROP-2', { toastsN });
      const pedDepois = await page.evaluate(() => JSON.stringify(window.portalDemo.state.data.pedido ?? null) + '|' + Object.keys(window.portalDemo.state.data).join());
      const r = await reason(page);
      R.check(id, 'B', 'mock não cria pedido automaticamente', pedAntes === pedDepois && /Nenhum pedido foi gerado/.test(r) && (await page.evaluate(() => location.pathname)) === '/negociacoes/NG-2048', { r });
      await R.shot(page, id, 'selecionado');
    });

    // ---------------- NEG-08 ----------------
    await run('UX-NEG-08', async (page) => {
      const id = 'UX-NEG-08';
      // proposta vencida (painel: PROP-3 expirada)
      await painel(page, async (dlg) => { await dlg.locator('[data-mock="propostaExpirada"]').check(); await dlg.locator('[data-rerender]').click(); });
      await page.waitForTimeout(300);
      const c3 = card(page, 'CampoFértil');
      const v = { dis: await c3.locator('input').isDisabled(), txt: await c3.innerText() };
      R.check(id, 'A', 'proposta vencida (PROP-3): seleção bloqueada com motivo textual', v.dis && /Proposta vencida em/.test(v.txt), v);
      await R.shot(page, id, 'proposta_vencida');
      // forçar seleção da vencida via DOM não deve permitir ação
      await page.evaluate(() => { const i = [...document.querySelectorAll('input[name=proposta]')].find((x) => x.value === 'PROP-3'); i.disabled = false; i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); });
      await page.waitForTimeout(150);
      const forc = { c: await page.locator('#btn-contra').isDisabled(), s: await page.locator('#btn-sel').isDisabled(), r: await reason(page) };
      R.check(id, 'A', 'vencida forçada: seleção e contraproposta bloqueadas com motivo', forc.c && forc.s && /venceu em/.test(forc.r), forc);
      // B: válida antes do limite permite confirmação (abrir diálogos)
      await pick(page, 'AgroBrasil');
      const ok = { c: await page.locator('#btn-contra').isDisabled(), s: await page.locator('#btn-sel').isDisabled() };
      await page.click('#btn-sel');
      const temConfirm = await page.locator('dialog[open] [data-confirm]').isVisible();
      await page.locator('dialog[open] [data-cancel]').click();
      R.check(id, 'B', 'proposta válida antes do limite permite confirmação', !ok.c && !ok.s && temConfirm, { ok, temConfirm });
      // negociação encerrada
      await irAoPrazo(page);
      await page.waitForTimeout(1300);
      const enc = { c: await page.locator('#btn-contra').isDisabled(), s: await page.locator('#btn-sel').isDisabled(), r: await reason(page), radios: await page.$$eval('input[name=proposta]', (e) => e.every((x) => x.disabled)) };
      R.check(id, 'A', 'negociação encerrada: seleção e contraproposta bloqueadas com motivo', enc.c && enc.s && enc.radios && /encerrada/.test(enc.r) && /prazo terminou/.test(enc.r), enc);
      await R.shot(page, id, 'negociacao_encerrada');
    });
    // NEG-08 B: transição ao atingir expiresAt com tela aberta (fake timer)
    await run('UX-NEG-08', async (page) => {
      const id = 'UX-NEG-08';
      await pick(page, 'AgroBrasil');
      const antes = await page.locator('#btn-sel').isEnabled();
      await page.clock.runFor(2 * 3600 * 1000 + 17 * 60 * 1000 + 50 * 1000); // ~10s antes do limite
      await page.waitForTimeout(150);
      const quase = { en: await page.locator('#btn-sel').isEnabled(), dl: await page.locator('#deadline').innerText() };
      await page.clock.runFor(15 * 1000);
      await page.waitForTimeout(200);
      const depois = { dis: await page.locator('#btn-sel').isDisabled(), dc: await page.locator('#btn-contra').isDisabled(), r: await reason(page), tag: await card(page, 'AgroBrasil').innerText() };
      R.check(id, 'B', 'transição ocorre ao atingir expiresAt com a tela aberta (sem recarregar)', antes && quase.en && depois.dis && depois.dc && /encerrada/i.test(depois.r) && /Negociação encerrada/.test(depois.tag), { antes, quase, depois });
      await R.shot(page, id, 'transicao_fake_timer');
    }, { clock: true });
  } finally {
    R.salvar();
    await browser.close();
    srv.kill();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
