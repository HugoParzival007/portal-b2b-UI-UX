#!/usr/bin/env python3
"""Valida os insumos prospectivos v1.2 (modelo, guia, especificação preenchida) contra o inventário congelado.

Uso (a partir da raiz do repositório): python entrega-academica/EDI_Portal_B2B_UX_Entrega/04_AGENTES_E_SCRIPTS/validar_especificacao.py
Só leitura; não altera arquivos; não calcula nota. Saída 0 = nenhuma FALHA; 1 = há FALHA. Avisos (AVISO) não reprovam.
Verifica estrutura, campos, IDs, criticidade, uniformidade da rubrica, links relativos e hashes citados. NÃO valida o conteúdo dos requisitos.
"""
import csv, hashlib, json, os, re, sys
from urllib.parse import unquote

PKG = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ENT = os.path.normpath(os.path.join(PKG, '..'))
MODELO = os.path.join(ENT, '01_ENTREGAS_EDI', '02_MODELO_PADRAO_REQUISITOS_LLM_v1.2.md')
GUIA = os.path.join(ENT, '01_ENTREGAS_EDI', '03_GUIA_DE_PREENCHIMENTO_v1.2.md')
SPEC = os.path.join(PKG, '02_ESTUDO_DE_CASO_UX', '05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX_v1.2.md')
INV = os.path.join(PKG, '03_EXPERIMENTO', '01_INVENTARIO_CRITERIOS.csv')
CASOS = os.path.join(PKG, '03_EXPERIMENTO', '05_CASOS_E_RUBRICAS.md')
PESOS = os.path.join(PKG, '03_EXPERIMENTO', '10_PESOS_IGUAIS_1_0_0.json')
IMGS = [f for f in os.listdir(os.path.join(PKG, '02_ESTUDO_DE_CASO_UX')) if f.startswith('portal_b2b_') and f.endswith('.png')]

res = []  # (nivel, texto)


def ok(c, msg, warn=False):
    res.append(('OK' if c else ('AVISO' if warn else 'FALHA'), msg))


def read(p):
    return open(p, encoding='utf-8').read()


def sha(p, norm=None):
    b = open(p, 'rb').read()
    if norm == 'lf':
        b = b.replace(b'\r\n', b'\n')
    if norm == 'crlf':
        b = b.replace(b'\r\n', b'\n').replace(b'\n', b'\r\n')
    return hashlib.sha256(b).hexdigest()


# --- inventário e pesos
inv = list(csv.DictReader(open(INV, encoding='utf-8-sig')))
ids = [x['id'] for x in inv]
ok(len(ids) == 66 and len(set(ids)) == 66, 'inventário: 66 IDs únicos (%d)' % len(set(ids)))
crit = {x['id'] for x in inv if x['criticidade'] == 'CRITICO'}
ok(len(crit) == 13, 'inventário: 13 críticos (%d)' % len(crit))
pj = json.load(open(PESOS, encoding='utf-8'))
w = {c['id']: c.get('peso') for c in pj['criterios']}
ok(set(w) == set(ids) and sum(w.values()) == 66 and set(w.values()) == {1}, 'pesos: 66 IDs, todos com peso 1, soma 66')
vs = {sha(INV, n): n for n in (None, 'lf', 'crlf')}
reg = pj.get('inventario_sha256')
ok(reg in vs, 'hash do inventário registrado nos pesos confere com a cópia em disco (%s)' % (vs.get(reg, 'nenhuma variante de fim de linha')), warn=True)

# --- modelo v1.2
m = read(MODELO)
for L in 'ABCDEFGHIJKLMNO':
    ok(re.search(r'^## %s\. ' % L, m, re.M) is not None, 'modelo: seção %s presente' % L)
ok('modelo_versao: "1.2.0"' in m, 'modelo: modelo_versao 1.2.0')
for v in ['MUST', 'SHOULD', 'COULD', 'OUT', 'CRITICO', 'NORMAL', 'CANDIDATO_REVISAO', 'PASSOU', 'FALHOU', 'NAO_COMPROVADO', 'NAO_AVALIADO', 'MUST_CANDIDATO']:
    ok(v in m, 'modelo: vocabulário contém %s' % v)
ok('NÃO_EXECUTADO' not in m and 'Mesmo qualidade' not in m, 'modelo: sem vocabulário fora do protocolo nem texto truncado')
ok('A `PASSOU` e B `FALHOU`' in m, 'modelo: meia nota = A PASSOU e B FALHOU')
ok('Veto' in m and 'CRITICO' in m, 'modelo: regra de veto presente')
ok('BLOQUEIOS.md' in m and 'LOG_GERACAO.md' in m, 'modelo: saídas BLOQUEIOS.md e LOG_GERACAO.md definidas')
ok('não são requisitos do software' in m.replace('**', '') or 'não são requisitos do software gerado' in m.replace('**', ''), 'modelo: nota de conformidade não é requisito do produto')
ok(m.count('modelo v1.2') >= 1 and 'v1.1' in m, 'modelo: relaciona v1.2 com v1.1 histórica')

# --- guia v1.2
g = read(GUIA)
ok('02_MODELO_PADRAO_REQUISITOS_LLM_v1.2.md' in g and '1.2.0' in g, 'guia: aponta ao modelo v1.2.0')
ok('portal-b2b-ux-v1.0' not in g and 'comprova 85%' not in g, 'guia: sem nome v1.0 nem "comprova 85%"')
ok('NAO_AVALIADO' in g and 'CRITICO' in g, 'guia: vocabulário e criticidade')

# --- especificação preenchida v1.2
s = read(SPEC)
for L in 'ABCDEFGHIJKLMNO':
    ok(re.search(r'^## %s\. ' % L, s, re.M) is not None, 'spec: seção %s presente' % L)
ok('{' + '{' not in s and 'PREENCHER' not in s, 'spec: sem placeholders')
blocks = re.split(r'^### ', s, flags=re.M)[1:]
blocks = [b for b in blocks if re.match(r'UX-[A-Z]+-\d+ - ', b)]
bid = [re.match(r'(UX-[A-Z]+-\d+)', b).group(1) for b in blocks]
ok(len(bid) == 66 and set(bid) == set(ids), 'spec: 66 blocos com os mesmos IDs do inventário (%d)' % len(set(bid)))
rub = set(); bad = []
tcs = {m2 for m2 in re.findall(r'^### (TC-[A-Z]+-\d+)', read(CASOS), re.M)}
byid = {x['id']: x for x in inv}
for b in blocks:
    i = re.match(r'(UX-[A-Z]+-\d+)', b).group(1)
    x = byid.get(i)
    if not x:
        bad.append((i, 'ID fora do inventário')); continue
    for need, rx in [('Tipo', r'\*\*Tipo:\*\* (RF|RNF|UX|SEGURANCA|INTEGRACAO)(, (RF|RNF|UX|SEGURANCA|INTEGRACAO))*\.'),
                     ('Prioridade', r'\*\*Prioridade:\*\* MUST\.'),
                     ('Criticidade', r'\*\*Criticidade:\*\* %s\.' % x['criticidade']),
                     ('Estado', r'\*\*Estado:\*\* CANDIDATO_REVISAO'),
                     ('CA-A', r'\*\*CA-A \(núcleo\):\*\*'), ('CA-B', r'\*\*CA-B \(complemento\):\*\*'),
                     ('Teste', r'\*\*Teste:\*\* %s\.' % re.escape(x['teste_base'])), ('Rubrica', r'\*\*Rubrica:\*\*')]:
        if not re.search(rx, b):
            bad.append((i, need))
    if x['teste_base'] not in tcs:
        bad.append((i, 'TC inexistente em 05_CASOS'))
    mm = re.search(r'\*\*Rubrica:\*\*[^\n]*', b)
    if mm:
        rub.add(mm.group(0))
ok(not bad, 'spec: campos obrigatórios, criticidade, teste e TC por requisito conferem (%s)' % (bad[:5] if bad else 'todos'))
ok(len(rub) == 1, 'spec: rubrica uniforme em todos os requisitos (%d variante(s))' % len(rub))
ok(sum(1 for i in bid if i in crit) == 13, 'spec: 13 críticos marcados como no inventário')
rowsL = re.findall(r'^\| (UX-[A-Z]+-\d+) \| MUST \| (CRITICO|NORMAL) \| CANDIDATO_REVISAO \| \1/A \| \1/B \| (TC-[A-Z]+-\d+) \|', s, re.M)
ok(len(rowsL) == 66 and {r[0] for r in rowsL} == set(ids) and all(byid[r[0]]['criticidade'] == r[1] and byid[r[0]]['teste_base'] == r[2] for r in rowsL), 'spec: tabela L com 66 linhas coerentes com o inventário')
ok('NAO_AVALIADO | NAO_AVALIADO | —' in s and 'PASSOU | PASSOU' not in s, 'spec: resultados em branco (NAO_AVALIADO), sem notas')
ok('1.2.0' in s and 'Baseline: não congelada' in s.replace('**', ''), 'spec: versão 1.2.0 e baseline não congelada')
ok(not re.search(r'07_IMPLEMENTACAO|experimentos/R[0-9]|\b1\.2\.[1-9]\b|\bsite/', s), 'spec: sem referência a implementação, rodadas ou versões do produto existente')
ok(len(IMGS) == 7, 'insumos: 7 imagens de referência (%d)' % len(IMGS))
ok(os.path.exists(os.path.join(PKG, '02_ESTUDO_DE_CASO_UX', '07_FIXTURES_DEMO.json')) and os.path.exists(os.path.join(PKG, '02_ESTUDO_DE_CASO_UX', '06_DECISOES_E_CONTRATOS_UX.md')), 'insumos: contrato 06 e fixtures existem')

# --- links relativos nos documentos novos
for p in [MODELO, GUIA, SPEC, os.path.join(ENT, 'ERRATA_E1_E4.md'), os.path.join(ENT, 'README.md')]:
    if not os.path.exists(p):
        ok(False, 'arquivo ausente: %s' % os.path.relpath(p, ENT)); continue
    t = read(p); badl = []
    for mm in re.finditer(r'\]\(([^)#\s]+)(#[^)]*)?\)', t):
        u = mm.group(1)
        if u.startswith(('http', 'mailto')):
            continue
        if not os.path.exists(os.path.normpath(os.path.join(os.path.dirname(p), unquote(u)))):
            badl.append(u)
    ok(not badl, 'links relativos em %s: %s' % (os.path.relpath(p, ENT), badl or 'ok'))

# --- versões nunca atribuídas por engano: históricos intactos?
for h in ['02_MODELO_PADRAO_REQUISITOS_LLM.md', '03_GUIA_DE_PREENCHIMENTO.md']:
    ok(os.path.exists(os.path.join(ENT, '01_ENTREGAS_EDI', h)), 'histórico preservado: %s' % h)

nf = sum(1 for n, _ in res if n == 'FALHA'); na = sum(1 for n, _ in res if n == 'AVISO')
for n, t in res:
    if n != 'OK':
        print('%s %s' % (n, t))
print('verificações: %d, FALHA: %d, AVISO: %d' % (len(res), nf, na))
sys.exit(1 if nf else 0)
