import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const phase = process.argv[2] || 'before';
const baseline = JSON.parse(readFileSync(path.join(root, 'BASELINE_R2.json'), 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const report = { timestamp: new Date().toISOString(), phase, baseline: sha(readFileSync(path.join(root, 'BASELINE_R2.json'))), files: [] };
for (const [name, expected] of Object.entries(baseline.arquivos)) {
  const actual = sha(readFileSync(path.join(root, name)));
  report.files.push({ name, expected, actual, match: actual === expected });
}
mkdirSync(path.join(root, 'execucao/gerador'), { recursive: true });
writeFileSync(path.join(root, `execucao/gerador/baseline-${phase}.json`), JSON.stringify(report, null, 2));
if (phase === 'before') writeFileSync(path.join(root, 'produto/fixtures.json'), readFileSync(path.join(root, 'entrada/02_ESTUDO_DE_CASO_UX/07_FIXTURES_DEMO.json')));
console.log(JSON.stringify({ phase, files: report.files.length, allMatch: report.files.every(f => f.match), baselineSha256: report.baseline }));
if (report.files.some(f => !f.match)) process.exitCode = 1;
