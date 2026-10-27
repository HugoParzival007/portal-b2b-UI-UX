from pathlib import Path
import csv, hashlib, json
from datetime import datetime, timezone
ROOT=Path(__file__).resolve().parents[2];E=ROOT/'evidencias/avaliador';A=ROOT/'avaliacao'
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
result=read(A/'resultado_final.json')
assert result['N']==66 and len(result['criterios'])==66
functions={'GLOBAL':['shell','renderMain','loadPage','submit','applyErrors'],'DASH':['dashboard'],'FOR':['supplies','supplyForm','refreshSupplyResults'],'DEM':['demand','demandSummary','bindContent'],'NEG':['negotiation','proposalBlocked','negotiationBlocked','updateClock'],'PED':['order'],'FRT':['freight','quoteForm','quoteDirty'],'RAS':['tracking','modalBody','updateClock']}
source=(ROOT/'produto/app.js').read_text(encoding='utf-8').splitlines()
for row in result['criterios']:
    points=[]
    for symbol in functions[row['categoria']]:
        at=next((i+1 for i,line in enumerate(source)if line.startswith('function '+symbol+'(')or line.startswith('async function '+symbol+'(')),None)
        if at:points.append(f'produto/app.js:{at} ({symbol})')
    row['arquivo_funcionalidade']='; '.join(points)
    row['metodo_executado']='Grupos de navegador independentes: '+', '.join(row['grupos_executados'])+('; domínio independente importado do produto'if any('dominio.json'in x for x in row['A']['evidencias'])else'')
    row['estado_cobertura']='PROVA_HUMANA_AUSENTE'if row['necessidade_humano']else'AB_COMPROVADOS'
(A/'resultado_final.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
fields=['id','categoria','titulo','critico','peso','obrigacao_a','obrigacao_b','resultado_a','resultado_b','nota','necessidade_humano','aceite_humano','metodo_exigido','metodo_executado','obtido_a','obtido_b','evidencia_a','evidencia_b','justificativa','arquivo_funcionalidade']
with(A/'resultado_66_criterios.csv').open('w',encoding='utf-8-sig',newline='')as f:
    writer=csv.DictWriter(f,fieldnames=fields);writer.writeheader()
    for row in result['criterios']:
        record={k:row.get(k)for k in fields};record.update({'obrigacao_a':row['A']['obrigacao'],'obrigacao_b':row['B']['obrigacao'],'obtido_a':row['A']['obtido'],'obtido_b':row['B']['obtido'],'evidencia_a':' | '.join(row['A']['evidencias']),'evidencia_b':' | '.join(row['B']['evidencias'])});writer.writerow(record)
counts={str(n):sum(r['nota']==n for r in result['criterios'])for n in [0,0.5,1]}
with(A/'matriz_resumo.md').open('w',encoding='utf-8')as f:
    f.write('# Matriz de resultado R2\n\n66 IDs, pesos 1. Obrigações literais e provas completas no JSON/CSV.\n\n| ID | A | B | Nota | Humano exigido |\n|---|---|---|---:|---|\n')
    for r in result['criterios']:f.write(f"| {r['id']} | {r['A']['estado']} | {r['B']['estado']} | {r['nota']} | {'sim'if r['necessidade_humano']else'não'} |\n")
    f.write(f"\nSoma = {result['soma_notas']}; C = {result['C']:.12f}%. Prontidão: BLOQUEADA. Homologação: NÃO REALIZADA.\n")
events=[json.loads(x)for x in(E/'eventos.jsonl').read_text(encoding='utf-8').splitlines()if x.strip()]
network={'requisicoes_externas_bloqueadas':[x for x in events if x['tipo']=='rede_externa_bloqueada'],'downloads':[x for x in events if x['tipo']=='download'],'pageerrors':[x for x in events if x['tipo']=='pageerror']}
(E/'rede_e_erros.json').write_text(json.dumps(network,ensure_ascii=False,indent=2),encoding='utf-8')
index=read(E/'indice_capturas.json');assert len(index['matriz_21'])==21 and len(index['reflow_320'])==7 and len(index['zoom_css_200'])==7
with(E/'indice_capturas.csv').open('w',encoding='utf-8-sig',newline='')as f:
    fields=['nome','rota','resolucao','tipo','arquivo','dom','registro','url'];w=csv.DictWriter(f,fieldnames=fields,extrasaction='ignore');w.writeheader();w.writerows(index['capturas'])
# Audit actual DOM captures already produced, rather than inferring all empty lists from source.
empty=[]
for name,expected in [('dashboard',3),('fornecimentos',1),('negociacao',1),('pedido',2),('fretes',2),('rastreio',2)]:
    files=sorted(E.glob('*_vazio_'+name+'.html'));assert files,name
    html=files[-1].read_text(encoding='utf-8');count=html.count('class="empty"');assert count==expected,(name,count,expected)
    empty.append({'rota':name,'arquivo':str(files[-1].relative_to(ROOT)).replace('\\','/'),'mensagens_vazias':count,'esperado':expected,'passou':True})
ped=sorted(E.glob('*_pedido_dados_financas.json'))[-1];pedtext=read(ped)['texto']
for value in ['2.450,00','320,00','1.285,00']:assert value in pedtext,value
(E/'auditoria_dom_complementar.json').write_text(json.dumps({'listas_vazias':empty,'precos_unitarios_pedido':{'arquivo':str(ped.relative_to(ROOT)).replace('\\','/'),'valores':['2.450,00','320,00','1.285,00'],'passou':True}},ensure_ascii=False,indent=2),encoding='utf-8')
summary={'hora':datetime.now(timezone.utc).isoformat(),'N':66,'soma':result['soma_notas'],'C':result['C'],'notas':counts,'criticos_zero':result['criticos_zero'],'humanos_zero':[r['id']for r in result['criterios']if r['nota']==0],'grupos_unicos':result['grupos_unicos'],'checks_latest':result['checks_grupos_mais_recentes'],'dominio':94,'capturas_total':len(index['capturas']),'matriz21':21,'reflow':7,'zoom_css_auxiliar':7,'redes':network,'produto_integro':result['produto_integro'],'entrada_integra':result['entrada_integra']}
(A/'resumo_resultado.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:summary[k]for k in ['N','soma','C','notas','grupos_unicos','checks_latest','matriz21','produto_integro','entrada_integra']},ensure_ascii=False))
