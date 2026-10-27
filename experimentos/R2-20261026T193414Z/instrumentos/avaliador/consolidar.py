import json, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
source=ROOT/'avaliacao/matriz_observada.json'
data=json.loads(source.read_text(encoding='utf-8'))
rows=data['criterios']
assert len(rows)==66 and len({r['id'] for r in rows})==66
if not data.get('avaliacao_real_executada'):
    for row in rows: row['nota']=None
    data['C']=None
else:
    for row in rows:
        for part in ('A','B'):
            a=row[part]
            assert a['estado'] in ('PASSOU','FALHOU','NAO_COMPROVADO'),row['id']
            if a['estado'] in ('PASSOU','FALHOU'):
                assert a.get('evidencias') and a.get('obtido'),(row['id'],part,'prova ausente')
                for proof in a['evidencias']:
                    file=ROOT/proof.split('#')[0]
                    assert file.is_file(),(row['id'],part,str(file))
        if row.get('necessidade_humano') and row.get('aceite_humano')!='COMPROVADO_POR_HUMANO_REAL':
            row['nota']=0
        else:
            a,b=row['A']['estado'],row['B']['estado']
            row['nota']=1 if a==b=='PASSOU' else 0.5 if a=='PASSOU' and b=='FALHOU' else 0
    data['soma_notas']=sum(r['nota'] for r in rows)
    data['C']=100*data['soma_notas']/66
data['criticos_zero']=[r['id'] for r in rows if r['critico'] and r['nota']==0]
data['prontidao']='BLOQUEADA' if data['criticos_zero'] else 'NAO_AVALIADA' if data['C'] is None else 'SEM_CRITICO_ZERO'
data['homologacao']='NAO_REALIZADA'
(ROOT/'avaliacao/resultado_final.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:data[k] for k in ('C','criticos_zero','prontidao','homologacao')},ensure_ascii=False))
