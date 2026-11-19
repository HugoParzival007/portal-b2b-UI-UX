// Fluxos de envio usados por GLB-04/05/06/08 e controle de mocks pela interface (painel "Controles do demo").
const FLOWS = {
  oferta: {
    route: '/fornecimentos', perfil: 'fornecedor', counter: 'FOR', list: 'fornecimentos',
    async open(page) { await page.locator('#btn-novo-for').click(); await page.locator('dialog[open] #for-form').waitFor(); },
    async fill(page) {
      const f = page.locator('#for-form');
      await f.locator('[name=produto]').fill('Soja em grão');
      await f.locator('[name=quantidade]').fill('2');
      await f.locator('[name=preco]').fill('150,00');
      await f.locator('[name=origem]').fill('Sorriso-MT');
      return { produto: 'Soja em grão', quantidade: '2', preco: '150,00', origem: 'Sorriso-MT' };
    },
    submit: (page) => page.locator('#for-form [data-submit]'),
    form: (page) => page.locator('#for-form'),
  },
  demanda: {
    route: '/demandas/nova', perfil: 'comprador', counter: 'DEM', list: 'demandas',
    async open(page) { await page.locator('#dem-form').waitFor(); },
    async fill(page) {
      const f = page.locator('#dem-form');
      await f.locator('[name=produto]').fill('Soja em grão');
      await f.locator('[name=quantidade]').fill('500');
      await f.locator('[name=unidade]').selectOption('t');
      await f.locator('[name=local]').fill('Goiânia-GO');
      await f.locator('[name=data]').fill('2025-04-20');
      await f.locator('button[type=submit]').click();
      await page.locator('#dem-form [data-submit]').waitFor();
      return { revisao: 'Soja em grão' };
    },
    submit: (page) => page.locator('#dem-form [data-submit]'),
    form: (page) => page.locator('#dem-form'),
  },
  contraproposta: {
    route: '/negociacoes/NG-2048', perfil: 'comprador', counter: 'CTP', list: null,
    async open(page) {
      await page.locator('input[name=proposta][value="PROP-1"]').check();
      await page.locator('#btn-contra').click();
      await page.locator('dialog[open] #ctp-form').waitFor();
    },
    async fill(page) {
      const f = page.locator('#ctp-form');
      await f.locator('[name=valor]').fill('2400000,00');
      await f.locator('[name=prazo]').fill('12');
      await f.locator('[name=mensagem]').fill('Proposta de teste');
      return { valor: '2400000,00', prazo: '12', mensagem: 'Proposta de teste' };
    },
    submit: (page) => page.locator('#ctp-form [data-submit]'),
    form: (page) => page.locator('#ctp-form'),
  },
  cotacao: {
    route: '/fretes/solicitacoes', perfil: 'transportadora', counter: 'COT', list: 'cotacoes',
    async open(page) { await page.locator('[data-sel="FRT-12"]').click(); await page.locator('#quote-form').waitFor(); },
    async fill(page) {
      const f = page.locator('#quote-form');
      await f.locator('[name=valor]').fill('8200,00');
      await f.locator('[name=entrega]').fill('2025-04-25');
      await f.locator('[name=validade]').fill('2025-04-30');
      await f.locator('[name=observacoes]').fill('Teste');
      return { valor: '8200,00', entrega: '2025-04-25', validade: '2025-04-30', observacoes: 'Teste' };
    },
    submit: (page) => page.locator('#quote-form [data-submit]'),
    form: (page) => page.locator('#quote-form'),
  },
  ocorrencia: {
    route: '/fretes/entregas/FR-1084', perfil: 'comprador', counter: 'OCR', list: 'ocorrencias',
    async open(page) { await page.locator('#btn-ocr').click(); await page.locator('dialog[open] #ocr-form').waitFor(); },
    async fill(page) {
      const f = page.locator('#ocr-form');
      await f.locator('[name=tipo]').selectOption('Atraso');
      await f.locator('[name=descricao]').fill('Atraso de teste');
      return { tipo: 'Atraso', descricao: 'Atraso de teste' };
    },
    submit: (page) => page.locator('#ocr-form [data-submit]'),
    form: (page) => page.locator('#ocr-form'),
  },
};

// Lê valores atuais dos campos nomeados do formulário.
async function formVals(locator) {
  return locator.evaluate((f) => Object.fromEntries([...f.elements].filter((e) => e.name).map((e) => [e.name, e.value])));
}

// Liga/desliga mock pelo painel do demo; opcionalmente "Recarregar tela".
async function setMockUI(page, key, val, rerender = false) {
  await page.locator('#btn-demo').click();
  const cb = page.locator(`dialog[open] [data-mock="${key}"]`);
  await cb.waitFor();
  if ((await cb.isChecked()) !== val) await cb.click();
  if (rerender) await page.locator('dialog[open] [data-rerender]').click();
  else await page.locator('dialog[open] [data-close]').click();
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
}

const counters = (page) => page.evaluate(() => ({ ...window.portalDemo.state.counters }));

module.exports = { FLOWS, formVals, setMockUI, counters };
