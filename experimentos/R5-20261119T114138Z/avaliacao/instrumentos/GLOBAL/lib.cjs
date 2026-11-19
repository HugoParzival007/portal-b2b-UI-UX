// Helpers do avaliador GLOBAL (R5). Somente leitura do produto; evidências em avaliacao/evidencias/<ID>/.
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE || 'http://127.0.0.1:4301';
const AVAL = path.resolve(__dirname, '..', '..');
const ROUTES = [
  { path: '/dashboard', perfil: 'comprador', menu: 'Visão geral', h1: 'Visão geral' },
  { path: '/fornecimentos', perfil: 'fornecedor', menu: 'Fornecimentos', h1: 'Fornecimentos' },
  { path: '/demandas/nova', perfil: 'comprador', menu: 'Demandas', h1: 'Nova demanda' },
  { path: '/negociacoes/NG-2048', perfil: 'comprador', menu: 'Negociações', h1: 'Negociação #NG-2048' },
  { path: '/pedidos/PD-4578', perfil: 'comprador', menu: 'Pedidos', h1: 'Pedido #4578' },
  { path: '/fretes/solicitacoes', perfil: 'transportadora', menu: 'Fretes', h1: 'Solicitações de frete' },
  { path: '/fretes/entregas/FR-1084', perfil: 'comprador', menu: 'Fretes', h1: 'Entrega #FR-1084' },
];

function evDir(id) {
  const d = path.join(AVAL, 'evidencias', id);
  fs.mkdirSync(d, { recursive: true });
  return d;
}

async function launch() {
  return chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
}

// Abre a rota já no perfil indicado (sessionStorage é o mecanismo do próprio produto para recarga).
async function openAs(ctx, route, perfil, viewport = { width: 1440, height: 900 }) {
  const page = await ctx.newPage();
  await page.setViewportSize(viewport);
  await page.addInitScript((p) => { try { sessionStorage.setItem('portal-demo-perfil', p); } catch {} }, perfil);
  await page.goto(BASE + route);
  await page.waitForFunction(() => window.portalDemo && !document.querySelector('#main-content .state-loading'));
  return page;
}

// Navegação in-app (preserva mocks em memória).
async function appGo(page, route, perfil) {
  await page.evaluate(async ({ route, perfil }) => {
    if (perfil && window.portalDemo.state.perfil !== perfil) await window.portalDemo.switchProfile(perfil);
    await window.portalDemo.navigate(route);
  }, { route, perfil });
}

async function settle(page, ms = 1200) {
  await page.waitForTimeout(ms);
}

function makeRecorder(id) {
  const checks = [];
  return {
    checks,
    ok(name, cond, detail = '') { checks.push({ name, pass: !!cond, detail }); if (!cond) console.log('FALHOU:', name, detail); else console.log('PASSOU:', name); return !!cond; },
    save(extra = {}) {
      const f = path.join(evDir(id), 'resultado.json');
      fs.writeFileSync(f, JSON.stringify({ id, base: BASE, quando: new Date().toISOString(), navegador: 'Chrome (executablePath) via Playwright 1.62.1', checks, ...extra }, null, 2));
      return f;
    },
  };
}

module.exports = { BASE, AVAL, ROUTES, evDir, launch, openAs, appGo, settle, makeRecorder, fs, path };
