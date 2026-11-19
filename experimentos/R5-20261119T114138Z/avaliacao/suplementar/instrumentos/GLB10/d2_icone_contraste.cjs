// Mede a cor dos pixels que mudam no ícone do calendário (4ª parada de Tab do input date) vs linha de base, e o contraste contra o branco.
const { chromium } = require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const dir = process.argv[2];
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const p = await b.newPage(); const out = {};
  for (const [lbl, base, foc] of [['demanda', 'demandas-nova/d2/data_01.png', 'demandas-nova/d2/data_05.png'], ['filtro', 'fretes-solicitacoes/d2/filtro_01.png', 'fretes-solicitacoes/d2/filtro_05.png'], ['entrega', 'fretes-solicitacoes/d2/entrega_01.png', 'fretes-solicitacoes/d2/entrega_05.png']]) {
    out[lbl] = await p.evaluate(async ({ a, c }) => {
      const load = async (x) => { const i = new Image(); i.src = 'data:image/png;base64,' + x; await i.decode(); const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const g = cv.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
      const A = await load(a), C = await load(c); const cols = {};
      for (let i = 0; i < A.length; i += 4) { const d = Math.abs(A[i] - C[i]) + Math.abs(A[i + 1] - C[i + 1]) + Math.abs(A[i + 2] - C[i + 2]); if (d > 60) { const k = C[i] + ',' + C[i + 1] + ',' + C[i + 2]; cols[k] = (cols[k] || 0) + 1; } }
      const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const top = Object.entries(cols).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, n]) => { const [r, g, b] = k.split(',').map(Number); return { rgb: k, n, contrasteVsBranco: +((1.05) / (lum(r, g, b) + 0.05)).toFixed(2) }; });
      return { pxMudados: Object.values(cols).reduce((s, n) => s + n, 0), coresPredominantes: top };
    }, { a: fs.readFileSync(path.join(dir, base)).toString('base64'), c: fs.readFileSync(path.join(dir, foc)).toString('base64') });
  }
  fs.writeFileSync(path.join(dir, 'd2_icone_contraste.json'), JSON.stringify(out, null, 2)); console.log(JSON.stringify(out));
  await b.close();
})();
