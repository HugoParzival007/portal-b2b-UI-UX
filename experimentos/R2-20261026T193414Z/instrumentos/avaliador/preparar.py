import csv, hashlib, json, re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'avaliacao'
EVID = ROOT / 'evidencias' / 'avaliador'
OUT.mkdir(exist_ok=True)
EVID.mkdir(exist_ok=True)
HUMAN = {'UX-GLB-08','UX-GLB-09','UX-GLB-10','UX-GLB-11','UX-DASH-01','UX-DASH-03','UX-NEG-03','UX-RAS-06'}
baseline = json.loads((ROOT/'BASELINE_R2.json').read_text(encoding='utf-8-sig'))
hashes = []
for rel, expected in baseline['arquivos'].items():
    p = ROOT/rel
    observed = hashlib.sha256(p.read_bytes()).hexdigest()
    hashes.append({'arquivo':rel,'esperado':expected,'observado':observed,'igual':expected == observed})
(EVID/'baseline_pre_avaliacao.json').write_text(json.dumps({'hora':datetime.now(timezone.utc).isoformat(),'arquivos':hashes},ensure_ascii=False,indent=2),encoding='utf-8')
with (ROOT/'entrada/03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv').open(encoding='utf-8-sig',newline='') as f:
    criteria=list(csv.DictReader(f))
cases=(ROOT/'entrada/03_EXPERIMENTO/05_CASOS_E_RUBRICAS.md').read_text(encoding='utf-8-sig')
matrix=[]
for c in criteria:
    tc=c['teste_base']
    m=re.search(r'^### '+re.escape(tc)+r' - .*?(?=^### |\Z)',cases,re.M|re.S)
    assert m, tc
    section=m.group(0)
    def field(name):
        found=re.search(r'\*\*'+re.escape(name)+r':\*\* (.*?)(?=\n\n|\Z)',section,re.S)
        assert found,(tc,name)
        return found.group(1).strip()
    matrix.append({'id':c['id'],'titulo':c['titulo'],'categoria':c['categoria'],'critico':c['criticidade']=='CRITICO','peso':baseline['pesos'][c['id']],
        'rota':c['rota'],'fixture':c['fixture'],'metodo_exigido':c['metodo'],'procedimento':field('Procedimento'),
        'A':{'obrigacao':field('Esperado A'),'estado':'NAO_EXECUTADO','evidencias':[],'obtido':None},
        'B':{'obrigacao':field('Esperado B'),'estado':'NAO_EXECUTADO','evidencias':[],'obtido':None},
        'necessidade_humano':c['id'] in HUMAN,'aceite_humano':'NAO_COMPROVADO' if c['id'] in HUMAN else 'NAO_APLICAVEL_OU_A_VERIFICAR',
        'nota':None,'justificativa':'Aguardando endpoint; produto não aberto.','arquivo_funcionalidade':None})
assert len(matrix)==66
assert set(x['id'] for x in matrix)==set(baseline['pesos'])
(OUT/'matriz_preparada.json').write_text(json.dumps({'estado':'PREPARACAO_SEM_AVALIACAO','N':66,'C':None,'criterios':matrix},ensure_ascii=False,indent=2),encoding='utf-8')
fixture=json.loads((ROOT/'entrada/02_ESTUDO_DE_CASO_UX/07_FIXTURES_DEMO.json').read_text(encoding='utf-8-sig'))
print(json.dumps({'criterios':len(matrix),'hashes_verificados':len(hashes),'hashes_divergentes':[x['arquivo'] for x in hashes if not x['igual']],'fixture_chaves':list(fixture),'criterios_humanos':sorted(HUMAN)},ensure_ascii=False))
