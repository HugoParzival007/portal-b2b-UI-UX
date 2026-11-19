// Navegação entre perfis demonstrativos. Uso: node perfis.mjs --base http://127.0.0.1:4178
// Dependências: playwright (npm ci em site/); Chrome local ou Chromium do Playwright. Auxiliar: não substitui homologação humana.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const i = process.argv.indexOf('--base');
const base = i > 0 ? process.argv[i + 1] : 'http://127.0.0.1:4178';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || (existsSync(chrome) ? chrome : undefined), headless: true });
const home = { Comprador: ['/dashboard', 'Visão geral', 'Visão geral'], Fornecedor: ['/fornecimentos', 'Fornecimentos', 'Fornecimentos'], Transportadora: ['/fretes/solicitacoes', 'Solicitações de frete', 'Solicitações de frete'] };
const gate = 'Trocar contexto demonstrativo';
const results = [], errors = [];
const check = (name, ok, got) => results.push({ name, ok: Boolean(ok), ...(ok ? {} : { got }) });
const state = page => page.evaluate(() => ({ path: location.pathname, profile: document.querySelector('#profile')?.value, h1: document.querySelector('#main h1')?.textContent, focus: document.activeElement.tagName + (document.activeElement.id ? '#' + document.activeElement.id : '') }));
async function fresh() {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' })).newPage();
  page.on('pageerror', e => errors.push(String(e.message))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  return page;
}
const go = async (page, path) => { await page.goto(base + path); await page.locator('#main h1').waitFor(); };
const pick = async (page, p) => { await page.focus('#profile'); await page.selectOption('#profile', p); await page.waitForTimeout(250); };

for (const p of Object.keys(home)) { // entrada inicial
  const page = await fresh(); await go(page, '/entrada'); await page.getByRole('button', { name: `Entrar como ${p}` }).click(); await page.waitForTimeout(250);
  const s = await state(page); check(`entrada ${p} -> ${home[p][0]}`, s.path === home[p][0] && s.profile === p && s.h1 === home[p][1] && s.focus === 'H1', s);
}
for (const from of Object.keys(home)) for (const to of Object.keys(home)) if (from !== to) { // troca pelo seletor
  const page = await fresh(); await go(page, '/entrada'); await page.getByRole('button', { name: `Entrar como ${from}` }).click(); await page.waitForTimeout(200);
  await pick(page, to); const s = await state(page);
  const say = await page.locator('#announcer').innerText();
  check(`seletor ${from} -> ${to}`, s.path === home[to][0] && s.profile === to && s.h1 === home[to][1] && s.focus === 'SELECT#profile' && say === `Perfil ${to}: ${home[to][2]}`, { ...s, say });
  if (from === 'Comprador' && to === 'Fornecedor') { // back/forward e reload
    await page.goBack(); await page.waitForTimeout(250); const b = await state(page); check('back volta ao /dashboard com gate/perfil Fornecedor protegido', b.path === '/dashboard' && b.h1 === gate, b);
    await page.goForward(); await page.waitForTimeout(250); const f = await state(page); check('forward volta a /fornecimentos', f.path === '/fornecimentos' && f.h1 === 'Fornecimentos', f);
    await page.reload(); await page.waitForTimeout(400); const r = await state(page); check('reload em /fornecimentos mantém a URL (perfil volta ao padrão: gate)', r.path === '/fornecimentos' && r.h1 === gate, r);
  }
}
{ // o caso observado: Comprador/Transportadora em /fornecimentos
  for (const p of ['Comprador', 'Transportadora']) {
    const page = await fresh(); await go(page, '/fornecimentos'); await pick(page, 'Fornecedor'); await pick(page, p);
    const s = await state(page); check(`/fornecimentos como Fornecedor -> ${p} vai à tela inicial`, s.path === home[p][0] && s.h1 === home[p][1], s);
  }
  const page = await fresh(); await go(page, '/fornecimentos'); // URL direta incompatível mantém proteção
  const s = await state(page); const txt = await page.locator('#main').innerText();
  check('URL direta incompatível mostra gate com explicação', s.h1 === gate && txt.includes('pertence ao perfil') && txt.includes('sem autorização de servidor'), txt.slice(0, 200));
  await page.getByRole('button', { name: 'Usar perfil Fornecedor' }).click(); await page.waitForTimeout(250);
  check('botão do gate libera a tela do perfil dono', (await state(page)).h1 === 'Fornecimentos');
}
{ // perfil permanece quando a tela atual já é do novo perfil
  const page = await fresh(); await go(page, '/pedidos/PD-4578'); await pick(page, 'Fornecedor'); await pick(page, 'Comprador'); await go(page, '/fornecimentos'); await pick(page, 'Fornecedor');
  const s = await state(page); check('selecionar o dono da tela atual não navega', s.path === '/fornecimentos' && s.h1 === 'Fornecimentos', s);
}
{ // dados não salvos
  const page = await fresh(); await go(page, '/demandas/nova'); await page.waitForTimeout(300); await page.fill('#demand-produto', 'Soja teste');
  await pick(page, 'Fornecedor'); const d = page.locator('dialog[open]');
  check('troca com dados não salvos pede confirmação e não navega', await d.count() === 1 && (await state(page)).path === '/demandas/nova', await state(page));
  await page.getByRole('button', { name: 'Continuar editando' }).click(); await page.waitForTimeout(250);
  const k = await state(page); check('continuar editando mantém perfil, rota e valor', k.path === '/demandas/nova' && k.profile === 'Comprador' && await page.inputValue('#demand-produto') === 'Soja teste', k);
  await pick(page, 'Fornecedor'); await page.getByRole('button', { name: 'Descartar' }).click(); await page.waitForTimeout(300);
  const x = await state(page); check('descartar troca de perfil e vai a /fornecimentos', x.path === '/fornecimentos' && x.profile === 'Fornecedor' && x.h1 === 'Fornecimentos', x);
}
await browser.close();
const failed = results.filter(r => !r.ok);
console.log(JSON.stringify({ total: results.length, aprovados: results.length - failed.length, reprovados: failed, errosConsole: errors }, null, 1));
process.exitCode = failed.length || errors.length ? 1 : 0;
