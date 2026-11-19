// TC-DEM-01..08 em Chromium (Chrome do sistema), 1440x900, perfil Comprador, cenário DEM-A.
const { startServer, launch, Registro, novaPagina, painel } = require('./comum.cjs');

const F = (n) => `#dem-form [name="${n}"]`;
const h2 = (page) => page.locator('#dem-body h2').first().innerText();
const resumo = (page) => page.locator('#dem-summary').innerText();
const stepper = (page) => page.locator('#dem-stepper').innerText();
const nDem = (page) => page.evaluate(() => window.portalDemo.state.data.demandas.length);
const erroDe = (page, n) => page.locator(`#dem-form [data-error-for="${n}"]`).innerText().catch(() => '');

async function etapa1(page, v) {
  const base = { produto: 'Soja em grão', quantidade: '500', unidade: 't', local: 'Goiânia-GO', data: '2025-04-20', tipo: 'unica', ...v };
  await page.click(`#dem-form input[name="tipo"][value="${base.tipo}"]`);
  await page.fill(F('produto'), base.produto);
  await page.fill(F('quantidade'), base.quantidade);
  await page.selectOption(F('unidade'), base.unidade);
  await page.fill(F('local'), base.local);
  await page.fill(F('data'), base.data);
}
const continuar = async (page) => { await page.click('#dem-form button[type="submit"]'); await page.waitForTimeout(150); };
const voltar = async (page) => { await page.click('#dem-form [data-back]'); await page.waitForTimeout(150); };

async function main() {
  const srv = await startServer();
  const browser = await launch();
  const R = new Registro();
  const run = async (id, fn) => {
    const { ctx, page } = await novaPagina(browser, '/demandas/nova');
    try { await fn(page); } catch (e) { R.erro(id, 'A', e); } finally { await R.shot(page, id, 'final').catch(() => {}); await ctx.close(); }
  };
  try {
    // ---------------- DEM-01 ----------------
    await run('UX-DEM-01', async (page) => {
      const id = 'UX-DEM-01';
      const st = await stepper(page);
      R.check(id, 'A', 'stepper contém Informações, Recorrência, Revisão em ordem', /Informações[\s\S]*Recorrência[\s\S]*Revisão/.test(st), st);
      const names1 = await page.$$eval('#dem-form [name]', (els) => [...new Set(els.map((e) => e.name))]);
      R.check(id, 'A', 'etapa 1 tem os 5 dados básicos + tipo e não tem frequência/fim',
        ['produto', 'quantidade', 'unidade', 'local', 'data', 'tipo'].every((n) => names1.includes(n)) && !names1.includes('frequencia') && !names1.includes('fim'), names1);
      await R.shot(page, id, 'etapa1');
      // Recorrente: etapa 2 só com frequência/fim
      await etapa1(page, { tipo: 'recorrente' });
      await continuar(page);
      const names2 = await page.$$eval('#dem-form [name]', (els) => [...new Set(els.map((e) => e.name))]);
      R.check(id, 'A', 'recorrente: etapa 2 (Recorrência) contém só frequência e fim', (await h2(page)) === 'Recorrência' && names2.sort().join() === 'fim,frequencia', { h2: await h2(page), names2 });
      await R.shot(page, id, 'etapa2_recorrente');
      // B: futuras não pulam validações (etapa 2 vazia bloqueia)
      await continuar(page);
      R.check(id, 'B', 'etapa 2 vazia não avança para Revisão', (await h2(page)) === 'Recorrência', await h2(page));
      const interativos = await page.$$eval('#dem-stepper a, #dem-stepper button, #dem-stepper [tabindex]', (e) => e.length);
      R.check(id, 'B', 'stepper não oferece atalho clicável para etapas futuras', interativos === 0, interativos);
      // voltar preserva dados (recorrente)
      await page.selectOption(F('frequencia'), 'mensal');
      await page.fill(F('fim'), '2025-05-20');
      await voltar(page);
      const v1 = { p: await page.inputValue(F('produto')), q: await page.inputValue(F('quantidade')), u: await page.inputValue(F('unidade')), l: await page.inputValue(F('local')), d: await page.inputValue(F('data')) };
      R.check(id, 'B', 'voltar da etapa 2 preserva etapa 1', JSON.stringify(v1) === JSON.stringify({ p: 'Soja em grão', q: '500', u: 't', l: 'Goiânia-GO', d: '2025-04-20' }), v1);
      await continuar(page);
      const v2 = { f: await page.inputValue(F('frequencia')), fim: await page.inputValue(F('fim')) };
      R.check(id, 'B', 'reavançar preserva frequência/fim', v2.f === 'mensal' && v2.fim === '2025-05-20', v2);
      // Única: pula etapa 2 marcada Não aplicável
      await voltar(page);
      await page.click('#dem-form input[name="tipo"][value="unica"]');
      await continuar(page);
      const st2 = await stepper(page);
      R.check(id, 'B', 'única: vai direto à Revisão', (await h2(page)) === 'Revisão', await h2(page));
      R.check(id, 'B', 'única: etapa 2 marcada Não aplicável', /Recorrência\s*Não aplicável/.test(st2), st2);
      await R.shot(page, id, 'unica_revisao');
      await voltar(page);
      const v3 = { h: await h2(page), p: await page.inputValue(F('produto')), d: await page.inputValue(F('data')) };
      R.check(id, 'B', 'única: voltar da Revisão vai à etapa 1 com dados', v3.h === 'Informações da demanda' && v3.p === 'Soja em grão' && v3.d === '2025-04-20', v3);
      // Revisão revalida: apagar produto e tentar publicar via revisão (limpa e volta)
      await page.fill(F('produto'), '');
      await continuar(page);
      R.check(id, 'B', 'etapa 1 inválida não avança à Revisão', (await h2(page)) === 'Informações da demanda', await h2(page));
    });

    // ---------------- DEM-02 ----------------
    await run('UX-DEM-02', async (page) => {
      const id = 'UX-DEM-02';
      const n0 = await nDem(page);
      await continuar(page);
      const errs = {};
      for (const n of ['produto', 'quantidade', 'unidade', 'local', 'data']) errs[n] = await erroDe(page, n);
      R.check(id, 'A', 'os cinco campos vazios geram erro', Object.values(errs).every((t) => t.trim().length > 0), errs);
      R.check(id, 'B', 'dados vazios não avançam', (await h2(page)) === 'Informações da demanda', await h2(page));
      await R.shot(page, id, 'vazio_erros');
      // acessibilidade do erro
      const a11y = await page.evaluate(() => {
        const out = {};
        for (const n of ['produto', 'quantidade', 'unidade', 'local', 'data']) {
          const el = document.querySelector(`#dem-form [name="${n}"]`);
          const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/);
          const err = document.querySelector(`#dem-form [data-error-for="${n}"]`);
          out[n] = { invalid: el.getAttribute('aria-invalid'), descrito: ids.includes(err.id), label: !!document.querySelector(`label[for="${el.id}"]`), req: el.getAttribute('aria-required') };
        }
        const sum = document.querySelector('#dem-form .form-summary');
        out.resumo = { role: sum.getAttribute('role'), visivel: !sum.hidden, texto: sum.innerText };
        out.foco = document.activeElement && document.activeElement.name;
        return out;
      });
      const okA11y = ['produto', 'quantidade', 'unidade', 'local', 'data'].every((n) => a11y[n].invalid === 'true' && a11y[n].descrito && a11y[n].label) && a11y.resumo.role === 'alert' && a11y.resumo.visivel;
      R.check(id, 'B', 'erro acessível: aria-invalid, aria-describedby, resumo role=alert, foco no 1º inválido', okA11y && a11y.foco === 'produto', a11y);
      // quantidade positiva
      await etapa1(page, { quantidade: '0' });
      await continuar(page);
      const eq0 = await erroDe(page, 'quantidade');
      R.check(id, 'A', 'quantidade 0 rejeitada', /positiva/i.test(eq0) && (await h2(page)) === 'Informações da demanda', eq0);
      await page.fill(F('quantidade'), '-5');
      await continuar(page);
      const eqn = await erroDe(page, 'quantidade');
      R.check(id, 'A', 'quantidade -5 rejeitada', eqn.trim().length > 0 && (await h2(page)) === 'Informações da demanda', eqn);
      // data anterior ao relógio fixo (DEM-A = 14/04/2025)
      await page.fill(F('quantidade'), '500');
      await page.fill(F('data'), '2025-04-13');
      await continuar(page);
      const ed = await erroDe(page, 'data');
      R.check(id, 'A', 'data 13/04/2025 (< relógio 14/04/2025) rejeitada', /14\/04\/2025/.test(ed) && (await h2(page)) === 'Informações da demanda', ed);
      R.check(id, 'B', 'inválidos não geram demanda', (await nDem(page)) === n0, await nDem(page));
      await R.shot(page, id, 'data_anterior');
      await page.fill(F('data'), '2025-04-14');
      await page.selectOption(F('unidade'), 'kg');
      await continuar(page);
      R.check(id, 'A', 'data igual ao relógio (14/04/2025) aceita', (await h2(page)) === 'Revisão', await h2(page));
      const rs = await resumo(page);
      R.check(id, 'B', 'unidade kg preservada na revisão', /500 kg/.test(rs) && /Quilograma \(kg\)/.test(rs), rs);
      await voltar(page);
      R.check(id, 'B', 'unidade kg preservada ao voltar', (await page.inputValue(F('unidade'))) === 'kg', await page.inputValue(F('unidade')));
      for (const u of ['t', 'un']) {
        await page.selectOption(F('unidade'), u);
        await continuar(page);
        const r2 = await resumo(page);
        R.check(id, 'B', `unidade ${u} preservada na revisão`, new RegExp(`500 ${u}\\b`).test(r2), r2);
        await voltar(page);
      }
      await page.selectOption(F('unidade'), 'kg');
      await continuar(page);
      await page.click('#dem-form [data-submit]');
      await page.waitForTimeout(200);
      const payload = await page.evaluate(() => window.portalDemo.state.data.demandas.at(-1));
      R.check(id, 'B', 'payload publicado mantém unidade kg', payload && payload.unidade === 'kg', payload);
    });

    // ---------------- DEM-03 ----------------
    await run('UX-DEM-03', async (page) => {
      const id = 'UX-DEM-03';
      const estado = () => page.evaluate(() => [...document.querySelectorAll('#dem-form input[name="tipo"]')].map((r) => ({ v: r.value, c: r.checked, bg: getComputedStyle(r.closest('label')).backgroundColor, bd: getComputedStyle(r.closest('label')).borderColor })));
      const e0 = await estado();
      R.check(id, 'A', 'inicial: exatamente uma opção marcada', e0.filter((x) => x.c).length === 1, e0);
      await page.click('#dem-form label.radio-card:has(input[value="recorrente"])');
      const e1 = await estado();
      R.check(id, 'A', 'mouse em recorrente: só recorrente marcada', e1.filter((x) => x.c).map((x) => x.v).join() === 'recorrente', e1);
      const dif = e1[0].bg !== e1[1].bg || e1[0].bd !== e1[1].bd;
      R.check(id, 'A', 'estado selecionado perceptível (estilo do cartão difere)', dif, e1);
      await R.shot(page, id, 'recorrente_mouse');
      const rs1 = await resumo(page);
      R.check(id, 'B', 'resumo reflete recorrente imediatamente', /Demanda recorrente/.test(rs1), rs1);
      // teclado
      await page.focus('#dem-form input[value="recorrente"]');
      await page.keyboard.press('ArrowUp');
      const e2 = await estado();
      R.check(id, 'A', 'teclado (seta) muda para única, só uma marcada', e2.filter((x) => x.c).map((x) => x.v).join() === 'unica', e2);
      const rs2 = await resumo(page);
      R.check(id, 'B', 'resumo reflete única imediatamente (frequência Não aplicável)', /Demanda única/.test(rs2) && /Frequência\s*Não aplicável/.test(rs2), rs2);
      await page.keyboard.press('ArrowDown');
      const e3 = await estado();
      R.check(id, 'A', 'teclado (seta) volta a recorrente', e3.filter((x) => x.c).map((x) => x.v).join() === 'recorrente', e3);
      const focoVis = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); const l = getComputedStyle(document.activeElement.closest('label')); return { o: s.outlineStyle + ' ' + s.outlineWidth, lo: l.outlineStyle, ls: l.boxShadow }; });
      R.check(id, 'A', 'foco do radio por teclado tem indicação (outline/box-shadow)', !/^none/.test(focoVis.o) || focoVis.lo !== 'none' || focoVis.ls !== 'none', focoVis);
      await R.shot(page, id, 'recorrente_teclado');
      // B: mudar para única deixa de exigir recorrência
      await etapa1(page, { tipo: 'recorrente' });
      await continuar(page);
      await continuar(page); // etapa 2 vazia
      await voltar(page);
      await page.click('#dem-form input[name="tipo"][value="unica"]');
      await continuar(page);
      R.check(id, 'B', 'após mudar para única, recorrência vazia não bloqueia (vai à Revisão)', (await h2(page)) === 'Revisão', await h2(page));
    });

    // ---------------- DEM-04 ----------------
    await run('UX-DEM-04', async (page) => {
      const id = 'UX-DEM-04';
      await page.click('#dem-form input[name="tipo"][value="recorrente"]');
      const lblQ = await page.locator('#dem-form [data-field="quantidade"] label').innerText();
      R.check(id, 'A', 'etapa 1: quantidade rotulada por ocorrência', /por ocorrência/i.test(lblQ), lblQ);
      await etapa1(page, { tipo: 'recorrente' });
      await continuar(page);
      const opts = await page.$$eval(F('frequencia') + ' option', (o) => o.map((x) => x.value).filter(Boolean));
      R.check(id, 'A', 'frequência oferece semanal/quinzenal/mensal', opts.join() === 'semanal,quinzenal,mensal', opts);
      const intro = await page.locator('#dem-form p.muted').first().innerText();
      R.check(id, 'A', 'etapa 2 informa quantidade por ocorrência', /por ocorrência/i.test(intro), intro);
      await continuar(page);
      const ef = await erroDe(page, 'frequencia'); const efim = await erroDe(page, 'fim');
      R.check(id, 'A', 'frequência e data final obrigatórias (vazias bloqueiam)', ef.trim() && efim.trim() && (await h2(page)) === 'Recorrência', { ef, efim });
      await page.selectOption(F('frequencia'), 'semanal');
      await continuar(page);
      R.check(id, 'A', 'só frequência (sem data final) ainda bloqueia', (await h2(page)) === 'Recorrência' && (await erroDe(page, 'fim')).trim().length > 0, await erroDe(page, 'fim'));
      await page.selectOption(F('frequencia'), '');
      await page.fill(F('fim'), '2025-05-20');
      await continuar(page);
      R.check(id, 'A', 'só data final (sem frequência) ainda bloqueia', (await h2(page)) === 'Recorrência', await h2(page));
      await R.shot(page, id, 'etapa2_obrigatorios');
      for (const fq of ['quinzenal', 'mensal', 'semanal']) {
        await page.selectOption(F('frequencia'), fq);
        await continuar(page);
        const rs = await resumo(page);
        R.check(id, 'A', `frequência ${fq} aceita e exibida na revisão com quantidade por ocorrência`, (await h2(page)) === 'Revisão' && new RegExp(fq, 'i').test(rs) && /Quantidade por ocorrência/.test(rs), rs);
        await voltar(page);
      }
      // B: voltar (etapa 2 -> 1), escolher única: payload sem recorrência
      await voltar(page);
      await page.click('#dem-form input[name="tipo"][value="unica"]');
      await continuar(page);
      R.check(id, 'B', 'única após recorrente: revisão não bloqueada', (await h2(page)) === 'Revisão', await h2(page));
      await page.click('#dem-form [data-submit]');
      await page.waitForTimeout(200);
      const pl = await page.locator('pre.payload').innerText().catch(() => '');
      const obj = await page.evaluate(() => window.portalDemo.state.data.demandas.at(-1));
      R.check(id, 'B', 'payload demonstrativo sem recorrência', obj && !('recorrencia' in obj) && obj.tipo === 'unica' && !/frequencia|recorrencia/.test(pl), { obj, pl });
      await R.shot(page, id, 'payload_unica');
    });

    // ---------------- DEM-05 ----------------
    await run('UX-DEM-05', async (page) => {
      const id = 'UX-DEM-05';
      await etapa1(page, { tipo: 'recorrente', data: '2025-04-20' });
      await continuar(page);
      await page.selectOption(F('frequencia'), 'semanal');
      await page.fill(F('fim'), '2025-04-19');
      await continuar(page);
      const e = await erroDe(page, 'fim');
      R.check(id, 'A', 'fim 19/04 bloqueia com mensagem exata', (await h2(page)) === 'Recorrência' && e.trim() === 'Data final não pode anteceder a primeira entrega.', e);
      await R.shot(page, id, 'fim_19_04');
      for (const fim of ['2025-04-20', '2025-04-21']) {
        await page.fill(F('fim'), fim);
        await continuar(page);
        const rs = await resumo(page);
        const br = fim.split('-').reverse().join('/');
        R.check(id, 'B', `fim ${br} aceito`, (await h2(page)) === 'Revisão' && rs.includes(br), rs);
        await voltar(page);
      }
    });
    // DEM-05 B: fuso do dispositivo
    for (const tz of ['Asia/Tokyo', 'America/Los_Angeles', 'Pacific/Kiritimati']) {
      const { ctx, page } = await novaPagina(browser, '/demandas/nova', { timezoneId: tz });
      const id = 'UX-DEM-05';
      try {
        const hint = await page.locator('#dem-form [data-field="data"] .hint').innerText();
        await etapa1(page, { tipo: 'recorrente', data: '2025-04-14' });
        await continuar(page);
        const passou14 = (await h2(page)) === 'Recorrência';
        await page.selectOption(F('frequencia'), 'semanal');
        await page.fill(F('fim'), '2025-04-14');
        await continuar(page);
        const rs = await resumo(page);
        const okRev = (await h2(page)) === 'Revisão' && /Primeira entrega\s*14\/04\/2025/.test(rs) && /Data final\s*14\/04\/2025/.test(rs);
        await voltar(page); await voltar(page);
        await page.fill(F('data'), '2025-04-13');
        await continuar(page);
        const bloqueia13 = (await h2(page)) === 'Informações da demanda';
        R.check(id, 'B', `fuso ${tz}: limite 14/04/2025 aceito, 13/04 rejeitado, datas exibidas sem deslocamento`, /14\/04\/2025/.test(hint) && passou14 && okRev && bloqueia13, { hint, passou14, okRev, bloqueia13, rs });
        if (tz === 'Pacific/Kiritimati') await R.shot(page, id, 'fuso_kiritimati');
      } catch (e) { R.erro(id, 'B', e); } finally { await ctx.close(); }
    }

    // ---------------- DEM-06 ----------------
    await run('UX-DEM-06', async (page) => {
      const id = 'UX-DEM-06';
      const r0 = await resumo(page);
      const ni = (r0.match(/Não informado/g) || []).length;
      R.check(id, 'A', 'resumo inicial usa Não informado nos 5 campos', ni >= 5 && /Produto ou serviço\s*Não informado/.test(r0) && /Local de entrega\s*Não informado/.test(r0), r0);
      await R.shot(page, id, 'resumo_vazio');
      await page.fill(F('produto'), 'Milho');
      R.check(id, 'A', 'produto aparece no resumo ao digitar', /Produto ou serviço\s*Milho/.test(await resumo(page)), await resumo(page));
      await page.fill(F('quantidade'), '1234,5');
      await page.selectOption(F('unidade'), 't');
      await page.fill(F('local'), 'Rio Verde-GO');
      await page.fill(F('data'), '2025-04-25');
      await page.click('#dem-form input[name="tipo"][value="recorrente"]');
      const r1 = await resumo(page);
      R.check(id, 'A', 'resumo mostra os 5 valores atuais e o tipo', /Milho/.test(r1) && /1\.234,5 t/.test(r1) && /Tonelada/.test(r1) && /Rio Verde-GO/.test(r1) && /25\/04\/2025/.test(r1) && /Demanda recorrente/.test(r1), r1);
      await page.fill(F('produto'), '');
      R.check(id, 'A', 'campo esvaziado volta a Não informado', /Produto ou serviço\s*Não informado/.test(await resumo(page)), await resumo(page));
      await R.shot(page, id, 'resumo_preenchido');
      // B: voltar e editar
      await page.fill(F('produto'), 'Milho');
      await continuar(page);
      await page.selectOption(F('frequencia'), 'mensal');
      await page.fill(F('fim'), '2025-06-30');
      await continuar(page);
      await voltar(page); await voltar(page);
      await page.fill(F('produto'), 'Sorgo');
      await page.fill(F('quantidade'), '20');
      await page.selectOption(F('unidade'), 'un');
      await page.click('#dem-form input[name="tipo"][value="unica"]');
      await continuar(page);
      const rv = await page.locator('#dem-body .summary').innerText();
      R.check(id, 'B', 'revisão atualizada sem dados antigos', /Sorgo/.test(rv) && !/Milho/.test(rv) && /20 un/.test(rv) && !/1\.234,5/.test(rv) && /Demanda única/.test(rv) && !/Mensal|30\/06\/2025/.test(rv), rv);
      R.check(id, 'B', 'datas em dd/mm/aaaa e quantidade com separador pt-BR', /25\/04\/2025/.test(rv), rv);
      await R.shot(page, id, 'revisao_editada');
    });

    // ---------------- DEM-07 ----------------
    await run('UX-DEM-07', async (page) => {
      const id = 'UX-DEM-07';
      const nota = await page.locator('#draft-note').innerText();
      R.check(id, 'B', 'aviso antes de salvar explica limitação (recarregar/resetar apaga, sem servidor)', /recarregar/i.test(nota) && /resetar/i.test(nota) && /Nada é salvo em servidor/i.test(nota), nota);
      await page.fill(F('produto'), 'Café');
      await page.fill(F('quantidade'), '12,5');
      await page.selectOption(F('unidade'), 'kg');
      await page.click('#dem-form input[name="tipo"][value="recorrente"]');
      await page.click('#dem-form [data-draft]');
      await page.waitForTimeout(150);
      const msg = await page.locator('#dem-draft-msg').innerText();
      R.check(id, 'B', 'confirmação de rascunho não afirma servidor', /memória desta aba/.test(msg) && !/salvo (no|em) servidor/i.test(msg.replace(/Nada é salvo em servidor/, '')), msg);
      await R.shot(page, id, 'rascunho_salvo');
      // sair do wizard e reabrir
      await page.click('a[href="/dashboard"][data-link] >> nth=0');
      await page.waitForTimeout(300);
      const saiu = await page.evaluate(() => location.pathname);
      await page.click('nav a[href="/demandas/nova"]');
      await page.waitForTimeout(300);
      const vals = { p: await page.inputValue(F('produto')), q: await page.inputValue(F('quantidade')), u: await page.inputValue(F('unidade')), t: await page.locator('#dem-form input[value="recorrente"]').isChecked() };
      R.check(id, 'A', 'reaberto após sair (dashboard) sem perda', saiu === '/dashboard' && vals.p === 'Café' && vals.q === '12,5' && vals.u === 'kg' && vals.t, { saiu, vals });
      R.check(id, 'A', 'mensagem de rascunho restaurado', /Rascunho desta sessão restaurado/.test(await page.locator('#dem-draft-msg').innerText()), await page.locator('#dem-draft-msg').innerText());
      await R.shot(page, id, 'rascunho_reaberto');
      // recarregar limpa
      await page.reload();
      await page.waitForFunction(() => window.portalDemo && document.querySelector('#dem-form'));
      const pr = await page.inputValue(F('produto'));
      R.check(id, 'B', 'recarregar limpa rascunho', pr === '' && !(await page.locator('#dem-draft-msg').innerText()).includes('restaurado'), pr);
      // resetar pelo painel limpa
      await page.fill(F('produto'), 'Trigo');
      await page.click('#dem-form [data-draft]');
      await painel(page, async (dlg) => { await dlg.locator('[data-reset]').click(); });
      await page.waitForTimeout(300);
      const pr2 = await page.inputValue(F('produto'));
      R.check(id, 'B', 'resetar demo limpa rascunho', pr2 === '', pr2);
      await R.shot(page, id, 'apos_reset');
    });

    // ---------------- DEM-08 ----------------
    await run('UX-DEM-08', async (page) => {
      const id = 'UX-DEM-08';
      const reqs = [];
      page.on('request', (r) => reqs.push(r.url()));
      const n0 = await nDem(page);
      await etapa1(page, { tipo: 'unica' });
      await continuar(page);
      const rv = await page.locator('#dem-body .summary').innerText();
      R.check(id, 'A', 'revisão exibe dados (única)', /Soja em grão/.test(rv) && /500 t/.test(rv) && /Goiânia-GO/.test(rv) && /20\/04\/2025/.test(rv) && /Demanda única/.test(rv), rv);
      const btn = await page.locator('#dem-form [data-submit]').innerText();
      R.check(id, 'A', 'botão Publicar demanda', btn.trim() === 'Publicar demanda', btn);
      // B: falha injetada (painel)
      await painel(page, async (dlg) => { await dlg.locator('[data-mock="falhaEnvio"]').check(); });
      await page.click('#dem-form [data-submit]');
      await page.waitForTimeout(200);
      const errTxt = await page.locator('#dem-form .send-error').innerText().catch(() => '');
      const rvErr = await page.locator('#dem-body .summary').innerText().catch(() => '');
      R.check(id, 'B', 'falha injetada: erro exibido, conteúdo preservado, sem ID', /falha simulada/.test(errTxt) && rvErr === rv && (await nDem(page)) === n0 && !(await page.locator('.state-success').count()), { errTxt, n: await nDem(page) });
      await R.shot(page, id, 'falha_envio');
      await painel(page, async (dlg) => { await dlg.locator('[data-mock="falhaEnvio"]').uncheck(); });
      await page.click('#dem-form [data-retry-submit]');
      await page.waitForTimeout(200);
      const ok = await page.locator('#dem-body .state-success').innerText().catch(() => '');
      R.check(id, 'B', 'retry conclui após correção', /DEMO-DEM-001/.test(ok), ok);
      R.check(id, 'A', 'única publicada: 1 demanda com ID e confirmação', /Demanda publicada/.test(ok) && /ID DEMO-DEM-001/.test(ok) && (await nDem(page)) === n0 + 1, { ok, n: await nDem(page) });
      R.check(id, 'B', 'confirmação declara ausência de matching real', /nenhum matching real/i.test(ok), ok);
      await R.shot(page, id, 'publicada_unica');
      // recorrente com duplo clique e latência
      await page.click('#dem-body [data-new]');
      await page.waitForTimeout(150);
      await etapa1(page, { tipo: 'recorrente' });
      await continuar(page);
      await page.selectOption(F('frequencia'), 'semanal');
      await page.fill(F('fim'), '2025-05-20');
      await continuar(page);
      const rv2 = await page.locator('#dem-body .summary').innerText();
      await page.evaluate(() => window.portalDemo.setMock('latencia', true));
      await page.dblclick('#dem-form [data-submit]');
      await page.click('#dem-form [data-submit]').catch(() => {});
      await page.waitForTimeout(1300);
      const ok2 = await page.locator('#dem-body .state-success').innerText().catch(() => '');
      const n2 = await nDem(page);
      R.check(id, 'A', 'recorrente: revisão com dados e publicação única mesmo com cliques repetidos', /Semanal/.test(rv2) && /20\/05\/2025/.test(rv2) && /DEMO-DEM-002/.test(ok2) && n2 === n0 + 2, { rv2, ok2, n2 });
      const ext = reqs.filter((u) => !u.startsWith('http://127.0.0.1:4303'));
      R.check(id, 'B', 'nenhuma requisição externa (sem matching real)', ext.length === 0, ext);
      await R.shot(page, id, 'publicada_recorrente');
    });
  } finally {
    R.salvar();
    await browser.close();
    srv.kill();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
