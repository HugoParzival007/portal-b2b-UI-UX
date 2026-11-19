// Utilitários do avaliador DEM_NEG: servidor, navegador, registro de verificações e evidências.
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 4303;
const BASE = `http://127.0.0.1:${PORT}`;
const PRODUTO = 'C:/Projetos/portal-b2b-UI-UX/experimentos/R5-20261119T114138Z/geracao_inicial/produto';
const AVAL = 'C:/Projetos/portal-b2b-UI-UX/experimentos/R5-20261119T114138Z/avaliacao';

async function startServer() {
  const srv = spawn(process.execPath, ['server.js'], { cwd: PRODUTO, env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(BASE + '/dashboard'); if (r.ok) return srv; } catch { /* aguarda */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  srv.kill();
  throw new Error('servidor não subiu na porta ' + PORT);
}

async function launch() {
  return chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
}

// Registro por critério: cada verificação vira linha no JSON de evidência.
class Registro {
  constructor() { this.dados = {}; }
  check(id, sub, nome, ok, obtido) {
    (this.dados[id] ||= { A: [], B: [] })[sub].push({ nome, ok: !!ok, obtido });
    console.log(`${id} ${sub} ${ok ? 'OK ' : 'FAIL'} ${nome}${ok ? '' : ' :: ' + JSON.stringify(obtido)}`);
  }
  erro(id, sub, e) { this.check(id, sub, 'execução sem exceção', false, String(e && e.stack || e).slice(0, 600)); }
  dir(id) { const d = path.join(AVAL, 'evidencias', id); fs.mkdirSync(d, { recursive: true }); return d; }
  async shot(page, id, nome) { await page.screenshot({ path: path.join(this.dir(id), nome + '.png'), fullPage: true }); }
  salvar() {
    for (const [id, v] of Object.entries(this.dados)) {
      fs.writeFileSync(path.join(this.dir(id), 'verificacoes.json'), JSON.stringify(v, null, 2));
    }
  }
}

async function novaPagina(browser, rota, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR', ...opts });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  if (opts.clock) await page.clock.install({ time: new Date() });
  await page.goto(BASE + rota);
  await page.waitForFunction(() => window.portalDemo && document.querySelector('#main-content h1'));
  await page.waitForTimeout(150);
  return { ctx, page };
}

// Controles do demo pela interface (painel "Controles da demonstração").
async function painel(page, fn) {
  await page.click('#btn-demo');
  const dlg = page.locator('dialog.dialog-drawer');
  await dlg.waitFor();
  await fn(dlg);
  if (await dlg.isVisible().catch(() => false)) await dlg.locator('[data-close]').first().click();
}

const texto = (page, sel) => page.locator(sel).innerText();

module.exports = { startServer, launch, Registro, novaPagina, painel, texto, BASE, AVAL };
