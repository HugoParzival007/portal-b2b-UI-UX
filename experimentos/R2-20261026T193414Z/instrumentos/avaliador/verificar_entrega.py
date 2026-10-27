import csv, hashlib, json
from pathlib import Path
from datetime import datetime, timezone
ROOT=Path(__file__).resolve().parents[2]
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
r=read(ROOT/'avaliacao/resultado_final.json')
with(ROOT/'entrada/03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv').open(encoding='utf-8-sig',newline='')as f:expected={x['id']:x for x in csv.DictReader(f)}
assert len(r['criterios'])==66 and set(x['id']for x in r['criterios'])==set(expected)
for row in r['criterios']:
    origin=expected[row['id']]
    assert row['A']['obrigacao']==origin['resultado_esperado'] and row['B']['obrigacao']==origin['complemento']
    assert row['categoria']==origin['categoria'] and row['metodo_exigido']==origin['metodo']
    for part in ['A','B']:
        assert row[part]['evidencias']
        for file in row[part]['evidencias']:assert (ROOT/file.split('#')[0]).is_file(),file
    note=0 if row['A']['estado']!='PASSOU' or row['B']['estado']=='NAO_COMPROVADO' else .5 if row['B']['estado']=='FALHOU' else 1
    assert note==row['nota']
assert r['soma_notas']==sum(x['nota']for x in r['criterios'])==58
assert r['C']==100*58/66 and r['prontidao']=='BLOQUEADA'
assert r['criticos_zero']==['UX-GLB-09','UX-GLB-10']
product=ROOT/'produto';files=[x for x in product.rglob('*')if x.is_file()]
assert len(files)==9 and sum(x.stat().st_size for x in files)==129792
parent=read(ROOT/'execucao/MANIFESTO_PRODUTO_FINAL.json')['arquivos']
assert all(hashlib.sha256(x.read_bytes()).hexdigest()==parent[str(x.relative_to(product)).replace('\\','/')]for x in files)
protected=read(ROOT/'BASELINE_R2.json')['arquivos'];assert all(hashlib.sha256((ROOT/x).read_bytes()).hexdigest()==h for x,h in protected.items())
with(ROOT/'avaliacao/resultado_66_criterios.csv').open(encoding='utf-8-sig',newline='')as f:assert len(list(csv.DictReader(f)))==66
evidence=ROOT/'evidencias/avaliador'
status={'hora':datetime.now(timezone.utc).isoformat(),'IDs':66,'obrigacoes_literais_iguais':True,'categorias_metodos_iguais':True,'evidencias_existentes':True,'recalculo_independente_script':r['C'],'produto_arquivos':9,'produto_bytes':129792,'produto_igual_manifesto_parent':True,'baseline_arquivos_iguais':24,'processos_avaliador':'Servidor próprio session 22068 encerrado por Ctrl-C com exit_code 1; contextos e browsers encerrados nos finally. Nenhum processo alheio foi terminado.'}
(evidence/'VERIFICACAO_ENTREGA.json').write_text(json.dumps(status,ensure_ascii=False,indent=2),encoding='utf-8')
manifest=[]
for folder in [ROOT/'instrumentos/avaliador',ROOT/'avaliacao',evidence]:
    for p in folder.rglob('*'):
        if p.is_file()and p.name!='MANIFESTO_AVALIACAO.json':manifest.append({'arquivo':str(p.relative_to(ROOT)).replace('\\','/'),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
manifest.sort(key=lambda x:x['arquivo'])
(ROOT/'avaliacao/MANIFESTO_AVALIACAO.json').write_text(json.dumps({'hora':datetime.now(timezone.utc).isoformat(),'arquivos':manifest,'total':len(manifest),'total_bytes':sum(x['bytes']for x in manifest),'nota':'Manifesto não inclui a si próprio. Produto e entrada possuem manifestos próprios conferidos.'},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(status,ensure_ascii=False));print(json.dumps({'manifesto_arquivos':len(manifest),'bytes':sum(x['bytes']for x in manifest)}))
