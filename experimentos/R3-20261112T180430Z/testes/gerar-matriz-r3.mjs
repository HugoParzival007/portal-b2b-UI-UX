// Gera a matriz candidata R3 a partir do CSV congelado da R2 (somente leitura). Não altera a R2.
// Mantém os mesmos 66 IDs, pesos e obrigações A/B; confere por hash e por contagem.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const r2csv = path.resolve(here, '../../R2-20261026T193414Z/avaliacao/resultado_66_criterios.csv');
const out = path.resolve(here, '../avaliacao');

function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const csvCell = v => `"${String(v ?? '').replaceAll('"', '""')}"`;

const rows = parseCsv(readFileSync(r2csv, 'utf8').replace(/^\uFEFF/, '')).filter(r => r.length > 1);
const head = rows.shift(); const col = n => head.indexOf(n);
const recs = rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
if (recs.length !== 66) throw new Error(`esperado 66 critérios, obtido ${recs.length}`);
const pesoTotal = recs.reduce((s, r) => s + Number(r.peso), 0);
if (pesoTotal !== 66) throw new Error(`soma dos pesos ${pesoTotal} != 66`);
const r2Soma = recs.reduce((s, r) => s + Number(r.nota) * Number(r.peso), 0);
if (r2Soma !== 58) throw new Error(`soma R2 ${r2Soma} != 58`);

const pendentes = {
  'UX-GLB-08': { auto: 'FOCO-pos-sucesso-* (6 fluxos: toast role=status não vazio), FOCO-falha-envio-mantem-foco (role=alert, texto, dados preservados), CONTEUDO-GLB-08-feedback-textual', humano: 'Ficha 1' },
  'UX-GLB-09': { auto: 'FOCO-escape-retorno-* (7), FOCO-escape-confirmacao-descarte, FOCO-pos-sucesso-* (6), FOCO-navegacao-*, FOCO-wizard-continuar, FOCO-troca-perfil-select, FOCO-checkbox-controle-demo, FOCO-paginacao-proxima, FOCO-menu-mobile-escape, TAB-* (8: sem foco fora da tela, indicador presente, sem armadilha)', humano: 'Ficha 2 (crítico)' },
  'UX-GLB-10': { auto: 'AXE-* (16 execuções, axe-core 4.12.1, 0 violações), CONTRASTE-texto-computado (0 falhas), TAB-* (indicador de foco)', humano: 'Ficha 3 (crítico)' },
  'UX-GLB-11': { auto: 'LAYOUT-* (42 combinações: 7 rotas x 1440x900, 768x1024, 390x844, 320x568, zoom200 e zoom400 emulados)', humano: 'Ficha 4' },
  'UX-DASH-01': { auto: 'CONTEUDO-DASH-01, LAYOUT-dashboard-*', humano: 'Ficha 5' },
  'UX-DASH-03': { auto: 'CONTEUDO-DASH-03, LAYOUT-dashboard-* (fluxo empilhado em <=480 px)', humano: 'Ficha 6' },
  'UX-NEG-03': { auto: 'CONTEUDO-NEG-03 (destaque no bloco do preço; CIF/FOB explícitos; aviso de custo posto)', humano: 'Ficha 7' },
  'UX-RAS-06': { auto: 'CONTEUDO-RAS-06 (motorista/placa/transportadora; rótulo fictício; sem CPF/CNH/telefone/links externos)', humano: 'Ficha 8' },
};

const header = ['id', 'categoria', 'titulo', 'critico', 'peso', 'obrigacao_a', 'obrigacao_b', 'nota_R2_historica', 'estado_R3_candidata', 'evidencia_automatizada_R3', 'homologacao_humana_R3', 'nota_R3_demonstrada'];
const lines = [header.join(',')];
const md = ['| ID | Crít. | Nota R2 (histórica) | Estado R3 candidata | Nota R3 demonstrada |', '|---|---|---:|---|---|'];
for (const r of recs) {
  const p = pendentes[r.id];
  const estado = p ? 'PENDENTE_HOMOLOGACAO_HUMANA' : 'REGRESSAO_AUTOMATIZADA_VERDE_SEM_REAVALIACAO_INDEPENDENTE_R3';
  const auto = p ? p.auto : 'Suite de navegador R2 (29 grupos) e domínio (94 checks) verdes sobre a R3; R2 PASSOU com prova independente (histórica)';
  const humano = p ? `PENDENTE — ${p.humano}` : 'não exigida na R2';
  lines.push([r.id, r.categoria, r.titulo, r.critico, r.peso, r.obrigacao_a, r.obrigacao_b, r.nota, estado, auto, humano, 'NAO_ATRIBUIDA'].map(csvCell).join(','));
  md.push(`| ${r.id} | ${String(r.critico).toLowerCase() === 'true' ? 'sim' : 'não'} | ${r.nota} | ${p ? 'pendente de humano' : 'regressão verde'} | não atribuída |`);
}
writeFileSync(path.join(out, 'MATRIZ_R3_CANDIDATA.csv'), '\uFEFF' + lines.join('\r\n') + '\r\n');
const hash = createHash('sha256').update(JSON.stringify(recs.map(r => [r.id, r.peso, r.obrigacao_a, r.obrigacao_b]))).digest('hex');
writeFileSync(path.join(out, 'MATRIZ_R3_CANDIDATA.md'), `# Matriz candidata R3 — 66 critérios\n\nMesmos 66 IDs, pesos (soma 66) e obrigações A/B literais da R2. Hash dos (id, peso, A, B): \`${hash}\`.\n\n- R2 histórico: 58/66 = 87,88% (prontidão BLOQUEADA; UX-GLB-09 e UX-GLB-10 críticos com zero).\n- R3 demonstrado: **nenhum percentual** — as oito notas pendentes exigem homologação humana e nenhuma nota R3 foi atribuída.\n- Meta: pelo menos 63/66 = 95,45%, ou seja, no mínimo cinco dos oito pendentes confirmados por humano, mantendo os 58 já comprovados; liberar prontidão exige também os dois críticos.\n\n${md.join('\n')}\n`);
console.log(JSON.stringify({ ids: recs.length, pesoTotal, r2Soma, pendentes: Object.keys(pendentes).filter(id => recs.some(r => r.id === id)).length, hash }));

