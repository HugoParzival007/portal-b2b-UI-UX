// Cliente mínimo do Chrome DevTools Protocol (sem dependências; usa WebSocket nativo do Node >= 22).
import { spawn } from 'node:child_process';
import { mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

export async function launchBrowser(port = 9333) {
  const exe = CANDIDATES.find((p) => existsSync(p));
  if (!exe) throw new Error('Chromium/Chrome não encontrado; defina CHROME_PATH.');
  const dir = mkdtempSync(path.join(tmpdir(), 'portal-e2e-'));
  const proc = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
  let info;
  for (let i = 0; i < 50; i++) {
    try { info = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await new Promise((r) => setTimeout(r, 200)); }
  }
  if (!info) throw new Error('Navegador não respondeu ao CDP.');
  const ws = new WebSocket(info.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) listeners.forEach((l) => l(msg));
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params, sessionId }));
  });
  return {
    browserName: path.basename(exe), version: info.Browser,
    async newPage() {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const s = (m, p) => send(m, p, sessionId);
      await s('Page.enable');
      await s('Runtime.enable');
      const consoleErrors = [];
      listeners.push((msg) => {
        if (msg.sessionId !== sessionId) return;
        if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
        if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') consoleErrors.push(msg.params.args.map((a) => a.value || a.description).join(' '));
      });
      const page = {
        consoleErrors,
        send: s,
        async eval(expression) {
          const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
          if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
          return r.result.value;
        },
        async waitFor(expression, timeout = 5000) {
          const t0 = Date.now();
          while (Date.now() - t0 < timeout) {
            try { if (await page.eval(expression)) return true; } catch { /* página trocando */ }
            await new Promise((r) => setTimeout(r, 50));
          }
          throw new Error(`Timeout esperando: ${expression}`);
        },
        async goto(url) {
          await s('Page.navigate', { url });
          await page.waitFor("document.readyState === 'complete' && !!window.portalDemo && !!document.querySelector('#page-title')", 10000);
        },
        async viewport(width, height) {
          await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 });
        },
        async key(key) {
          const codes = { Tab: 9, Enter: 13, Escape: 27, ' ': 32, ArrowDown: 40, ArrowUp: 38 };
          const base = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: codes[key], nativeVirtualKeyCode: codes[key] };
          await s('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...base });
          if (key === 'Enter' || key === ' ') await s('Input.dispatchKeyEvent', { type: 'char', ...base, text: key === 'Enter' ? '\r' : ' ' });
          await s('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
        },
        async typeText(text) { await s('Input.insertText', { text }); },
        click: (sel) => page.eval(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) throw new Error('não encontrado: ' + ${JSON.stringify(sel)}); el.click(); return true; })()`),
        fill: (sel, value) => page.eval(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) throw new Error('não encontrado: ' + ${JSON.stringify(sel)}); el.focus(); el.value = ${JSON.stringify(value)}; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`),
        text: (sel = 'body') => page.eval(`document.querySelector(${JSON.stringify(sel)})?.innerText ?? ''`),
        clickText: (sel, txt) => page.eval(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.textContent.includes(${JSON.stringify(txt)})); if (!el) throw new Error('não encontrado: ' + ${JSON.stringify(txt)}); el.click(); return true; })()`),
      };
      return page;
    },
    async close() { try { await send('Browser.close'); } catch { /* já fechado */ } proc.kill(); },
  };
}
