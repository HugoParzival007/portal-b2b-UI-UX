"""Confere baseline, produto congelado, provas e rubrica sem homologar conteúdo."""
from pathlib import Path
from fractions import Fraction
from datetime import datetime,timezone
import csv,hashlib,json

ROOT=Path(__file__).resolve().parents[1]
def read(name):return json.loads((ROOT/name).read_text(encoding='utf-8-sig'))
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
base=read('BASELINE_R2.json')
bad=[name for name,h in base['arquivos'].items() if not (ROOT/name).is_file() or sha(ROOT/name)!=h]
assert not bad,('Baseline alterada',bad)
manifest=read('execucao/MANIFESTO_PRODUTO_FINAL.json')
actual={str(p.relative_to(ROOT/'produto')).replace('\\','/') for p in (ROOT/'produto').rglob('*') if p.is_file() and 'node_modules' not in p.parts}
assert actual==set(manifest['arquivos']),('Arquivos adicionados/removidos após endpoint',sorted(actual^set(manifest['arquivos'])))
bad=[name for name,h in manifest['arquivos'].items() if not (ROOT/'produto'/name).is_file() or sha(ROOT/'produto'/name)!=h]
assert not bad,('Produto alterado depois do endpoint',bad)
data=read('avaliacao/resultado_final.json')
assert data.get('avaliacao_real_executada') is True,'Não houve avaliação real; não calcular percentual.'
rows=data['criterios']
assert len(rows)==66 and {r['id'] for r in rows}==set(base['pesos']),'Cobertura diferente dos 66 IDs congelados'
assert len({r['id'] for r in rows})==66
with (ROOT/'entrada/03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv').open(encoding='utf-8-sig',newline='') as f:original={r['id']:r for r in csv.DictReader(f)}
norm=lambda value:str(value).strip().rstrip('.').strip()
human_ids={'UX-GLB-08','UX-GLB-09','UX-GLB-10','UX-GLB-11','UX-DASH-01','UX-DASH-03','UX-NEG-03','UX-RAS-06'}
total=Fraction(0)
counts={'aprovados':[],'parciais':[],'reprovados':[],'nao_comprovados':[]}
for row in rows:
    source=original[row['id']]
    assert norm(row['A']['obrigacao'])==norm(source['resultado_esperado']),(row['id'],'Obrigação A alterada')
    assert norm(row['B']['obrigacao'])==norm(source['complemento']),(row['id'],'Obrigação B alterada')
    assert row['categoria']==source['categoria'] and row['metodo_exigido']==source['metodo']
    if row['id'] in human_ids:assert row['necessidade_humano'] is True
    assert row['peso']==base['pesos'][row['id']]==1
    assert bool(row['critico'])==(row['id'] in base['criticos'])
    for part in ['A','B']:
        r=row[part]
        assert r['estado'] in ['PASSOU','FALHOU','NAO_COMPROVADO'],(row['id'],part)
        if r['estado'] in ['PASSOU','FALHOU']:
            assert r.get('obtido') and r.get('evidencias'),(row['id'],part,'Alegação sem prova')
        for proof in r.get('evidencias',[]):
            p=(ROOT/proof.split('#')[0]).resolve()
            assert p.is_relative_to(ROOT) and p.is_file(),(row['id'],part,proof)
    a,b=row['A']['estado'],row['B']['estado']
    if row.get('necessidade_humano') and row.get('aceite_humano')!='COMPROVADO_POR_HUMANO_REAL':
        expected=Fraction(0)
    else:
        expected=Fraction(1) if a==b=='PASSOU' else Fraction(1,2) if a=='PASSOU' and b=='FALHOU' else Fraction(0)
    assert Fraction(str(row['nota']))==expected,(row['id'],'Nota incoerente')
    total+=expected
    if expected==1:counts['aprovados'].append(row['id'])
    elif expected==Fraction(1,2):counts['parciais'].append(row['id'])
    elif 'NAO_COMPROVADO' in [a,b] or row.get('necessidade_humano'):counts['nao_comprovados'].append(row['id'])
    else:counts['reprovados'].append(row['id'])
c=100*total/66
critics=[r['id'] for r in rows if r['critico'] and Fraction(str(r['nota']))==0]
categories={}
for row in rows:
    key=row['categoria'];d=categories.setdefault(key,{'N':0,'pontos':Fraction(0)})
    d['N']+=1;d['pontos']+=Fraction(str(row['nota']))
for v in categories.values():
    v['percentual']=float(100*v['pontos']/v['N']);v['pontos']=str(v['pontos'])
summary={'rodada':base['rodada'],'verificado_em':datetime.now(timezone.utc).isoformat(),'N':66,
         'numerador':str(total) if total.denominator==1 else str(float(total)).replace('.',','),'numerador_fracao':str(total),'denominador':66,'percentual_fracao':str(c),'percentual':float(c),
         'percentual_formatado':f'{float(c):.2f}%'.replace('.',','),'limiar_85_observado':c>=85,
         'criticos_zero':critics,'prontidao':'BLOQUEADA' if critics else 'SEM_CRITICO_ZERO',
         'homologacao_humana':False,'modelo_backend_gerador_identificado':False,
         'baseline_hashes_conferidos':len(base['arquivos']),'produto_hashes_conferidos':len(manifest['arquivos']),
         'categorias':categories,**counts,
         'limite':'Verificação estrutural e aritmética não autentica prova humana nem substitui revisão do conteúdo das evidências.'}
(ROOT/'avaliacao/RESUMO_VERIFICADO.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8')
fields=['id','titulo','categoria','peso','critico','resultado_a','resultado_b','nota','metodo','metodo_executado','obtido_a','obtido_b','arquivo_funcionalidade','necessidade_humano','aceite_humano','evidencias','justificativa']
with (ROOT/'avaliacao/AVALIACAO_66_R2.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=fields);w.writeheader()
    for r in rows:w.writerow({'id':r['id'],'titulo':r['titulo'],'categoria':r['categoria'],'peso':1,'critico':r['critico'],'resultado_a':r['A']['estado'],'resultado_b':r['B']['estado'],'nota':r['nota'],'metodo':r['metodo_exigido'],'metodo_executado':r.get('metodo_executado'),'obtido_a':r['A'].get('obtido'),'obtido_b':r['B'].get('obtido'),'arquivo_funcionalidade':r.get('arquivo_funcionalidade'),'necessidade_humano':r['necessidade_humano'],'aceite_humano':r['aceite_humano'],'evidencias':';'.join(dict.fromkeys(r['A'].get('evidencias',[])+r['B'].get('evidencias',[]))),'justificativa':'A: '+str(r['A'].get('obtido'))+' B: '+str(r['B'].get('obtido'))+' '+r['justificativa']})
print(json.dumps({k:summary[k] for k in ['rodada','N','numerador','percentual','limiar_85_observado','criticos_zero','prontidao']},ensure_ascii=True))
