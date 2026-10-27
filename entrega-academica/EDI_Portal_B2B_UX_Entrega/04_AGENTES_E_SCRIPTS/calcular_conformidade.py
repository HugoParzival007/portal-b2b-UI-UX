#!/usr/bin/env python3
"""Cálculo estrutural preliminar. Não interpreta evidência nem emite homologação humana."""
import argparse,csv,json,sys
from pathlib import Path
from collections import Counter,defaultdict
from decimal import Decimal
from integridade import local,sha,validar_baseline,preenchido

def avaliar(root,baseline,avaliacao,evidencias):
 root=Path(root).resolve();m,c,rows=validar_baseline(root,baseline)
 ev=json.loads(Path(evidencias).read_text(encoding='utf-8'))
 qa={x.strip().casefold() for x in c['qa_independente']}
 if ev.get('rodada')!=m['rodada'] or not preenchido(ev.get('commit_final')):raise ValueError('Rodada/commit de evidências inválido')
 if ev.get('revisao_humana_realizada') is not True or str(ev.get('revisor','')).strip().casefold() not in qa:raise ValueError('Revisão humana independente não registrada')
 if not isinstance(ev.get('arquivos'),list):raise ValueError('Manifesto de evidências inválido')
 proofs={}
 for x in ev['arquivos']:
  path=x.get('path');p=local(root,path)
  if path in proofs:raise ValueError('Evidência duplicada no manifesto')
  if sha(p)!=x.get('sha256'):raise ValueError('Hash de evidência divergente: '+str(path))
  if not isinstance(x.get('criterios'),list) or not x['criterios'] or not set(x['criterios']).issubset(set(m['ids'])):raise ValueError('IDs inválidos na evidência')
  proofs[path]=x
 with Path(avaliacao).open(encoding='utf-8-sig',newline='') as f:answers=list(csv.DictReader(f))
 ids=[r.get('id','').strip() for r in answers]
 if len(ids)!=len(set(ids)) or set(ids)!=set(m['ids']):raise ValueError('IDs ausentes, extras ou duplicados na avaliação')
 byid={r['id'].strip():r for r in answers};graded=[]
 for item in rows:
  r=byid[item['id']];score=r.get('nota','').strip().replace(',','.')
  if score not in ('0','0.0','0.5','1','1.0'):raise ValueError(item['id']+': nota ausente/inválida')
  score=Decimal(score)
  a=r.get('resultado_a','').strip();b=r.get('resultado_b','').strip()
  if a not in ('PASSOU','FALHOU','NAO_COMPROVADO') or b not in ('PASSOU','FALHOU','NAO_COMPROVADO'):raise ValueError(item['id']+': subaceites não avaliados')
  expected=Decimal(0) if 'NAO_COMPROVADO' in (a,b) or a=='FALHOU' else Decimal(1) if b=='PASSOU' else Decimal('0.5')
  if score!=expected:raise ValueError(item['id']+': nota divergente dos subaceites A/B')
  if str(r.get('avaliador','')).strip().casefold() not in qa or not r.get('observacao','').strip():raise ValueError(item['id']+': avaliador/observação inválidos')
  paths=[x.strip() for x in r.get('evidencia','').split(';') if x.strip()]
  if score>0 and not paths:raise ValueError(item['id']+': nota positiva sem prova')
  for path in paths:
   if path not in proofs or item['id'] not in proofs[path]['criterios']:raise ValueError(item['id']+': prova ausente/não vinculada')
  graded.append((item,score))
 total=sum((x[1] for x in graded),Decimal(0));n=len(graded);pct=100*total/n
 critical=[r['id'] for r,s in graded if r['criticidade']=='CRITICO' and s==0]
 groups=defaultdict(list)
 for r,s in graded:groups[r['categoria']].append(s)
 return {'schema':'edi-calculo-1.1','rodada':m['rodada'],'commit_final':ev['commit_final'],'baseline_sha256':sha(baseline),'avaliacao_sha256':sha(avaliacao),'manifesto_evidencias_sha256':sha(evidencias),'escopo':'UX/frontend; não produto integral','n':n,'pontos':str(total),'conformidade_percentual':str(pct.quantize(Decimal('0.01'))),'limiar_numerico_85':pct>=85,'criticos_nota_zero':critical,'barreira_criticos_satisfeita':not critical,'integridade_estrutural_validada':True,'conteudo_provas_validado_pelo_script':False,'homologacao_humana':'PENDENTE_PARECER_ASSINADO','distribuicao':dict(Counter(str(s) for _,s in graded)),'por_categoria':{k:{'n':len(v),'pontos':str(sum(v)),'percentual':str((100*sum(v)/len(v)).quantize(Decimal('0.01')))} for k,v in groups.items()}},graded

def main():
 p=argparse.ArgumentParser(description=__doc__)
 for x in ['raiz','baseline','avaliacao','evidencias']:p.add_argument('--'+x,required=True,type=Path)
 p.add_argument('--saida',type=Path);a=p.parse_args()
 try:
  if a.saida and a.saida.exists():raise ValueError('Saída existe; preservar resultados anteriores')
  result,_=avaliar(a.raiz,a.baseline,a.avaliacao,a.evidencias)
  if a.saida:
   with a.saida.open('x',encoding='utf-8') as f:json.dump(result,f,ensure_ascii=False,indent=2)
 except (OSError,ValueError,KeyError,TypeError) as e:print('AVALIAÇÃO INVÁLIDA: '+str(e),file=sys.stderr);return 2
 print(json.dumps(result,ensure_ascii=False,indent=2));return 0 if result['limiar_numerico_85'] and result['barreira_criticos_satisfeita'] else 1
if __name__=='__main__':raise SystemExit(main())
