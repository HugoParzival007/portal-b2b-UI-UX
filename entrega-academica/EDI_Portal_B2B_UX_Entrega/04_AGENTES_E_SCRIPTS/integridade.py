"""Integridade estrutural dos instrumentos EDI. Não certifica aprovação humana."""
import csv,hashlib,json
from pathlib import Path
IMAGENS=[f'02_ESTUDO_DE_CASO_UX/portal_b2b_{x}.png' for x in ['01_dashboard','02_fornecimentos','03_demanda','04_negociacao','05_pedido','06_fretes','07_rastreamento']]
OBRIGATORIOS=['01_ENTREGAS_EDI/'+x for x in ['00_ENUNCIADO_EDI_FORNECIDO.md','01_PROCESSO_ANALISE_DE_REQUISITOS.md','02_MODELO_PADRAO_REQUISITOS_LLM.md','03_GUIA_DE_PREENCHIMENTO.md','04_RELATORIO_TECNICO_EXPERIMENTO.md']]+['02_ESTUDO_DE_CASO_UX/'+x for x in ['05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX.md','06_DECISOES_E_CONTRATOS_UX.md','07_FIXTURES_DEMO.json']]+['03_EXPERIMENTO/'+x for x in ['01_INVENTARIO_CRITERIOS.csv','02_PROTOCOLO_E_METRICA.md','04_INSTRUCOES_PARA_GRUPO_QA.md','05_CASOS_E_RUBRICAS.md','06_MATRIZ_RASTREABILIDADE.md','09_HANDOFF_E_RETESTE.md']]+['04_AGENTES_E_SCRIPTS/'+x for x in ['PROMPT_EXECUCAO_LLM_UX.md','integridade.py','congelar_baseline.py','calcular_conformidade.py']]+['06_APRESENTACAO/REFERENCIAS.md']+IMAGENS
INV='03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv'
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def local(root,rel):
 root=Path(root).resolve()
 if not isinstance(rel,str) or not rel.strip() or Path(rel).is_absolute():raise ValueError('Caminho deve ser relativo e não vazio')
 p=(root/rel).resolve()
 if not p.is_relative_to(root):raise ValueError('Caminho fora da raiz')
 if not p.is_file() or p.stat().st_size==0:raise ValueError(f'Arquivo ausente/vazio: {rel}')
 return p

def preenchido(v):return isinstance(v,str) and bool(v.strip()) and not any(x in v.upper() for x in ['PREENCHER','PENDENTE','{{'])
def inventario(root):
 with local(root,INV).open(encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
 if not rows:raise ValueError('Inventário vazio')
 ids=[]
 for r in rows:
  for key in ['id','categoria','resultado_esperado','complemento','teste_base','criticidade','rubrica_1','rubrica_05','rubrica_0']:
   if not r.get(key,'').strip():raise ValueError('Campo obrigatório no inventário: '+key)
  if r['id']!=r['id'].strip():raise ValueError('Espaço indevido em ID')
  if r['criticidade'] not in ('NORMAL','CRITICO'):raise ValueError('Criticidade inválida')
  ids.append(r['id'])
 if len(ids)!=len(set(ids)):raise ValueError('ID duplicado no inventário')
 return rows

def validar_config(root,config):
 c=json.loads(Path(config).read_text(encoding='utf-8'))
 for key in ['aprovado','fonte_ead_confirmada','recorte_ux_aceito','decisoes_ratificadas','revisao_rubrica_registrada']:
  if c.get(key) is not True:raise ValueError('Aprovação/condição ainda pendente: '+key)
 for key in ['rodada','llm','llm_versao','configuracao_modelo','ambiente','commit_inicial','browser_versao']:
  if not preenchido(c.get(key)):raise ValueError('Configuração não preenchida: '+key)
 for key in ['aprovadores','autores_codigo','qa_independente']:
  if not isinstance(c.get(key),list) or not c[key] or not all(preenchido(x) for x in c[key]):raise ValueError('Lista não preenchida: '+key)
  if len({x.strip().casefold() for x in c[key]})!=len(c[key]):raise ValueError('Nomes duplicados: '+key)
 if {x.strip().casefold() for x in c['autores_codigo']}&{x.strip().casefold() for x in c['qa_independente']}:raise ValueError('QA não independente dos autores declarados')
 for k in ['limite_minutos','max_ciclos_correcao','numero_rodadas']:
  if type(c.get(k)) is not int or c[k]<1:raise ValueError('Orçamento inválido: '+k)
 if c.get('memoria_experimental')!='desativada':raise ValueError('Memória experimental deve estar desativada')
 local(root,c.get('aprovacao_evidencia'))
 if not isinstance(c.get('contexto_arquivos'),list) or not c['contexto_arquivos']:raise ValueError('Snapshot/declaração do contexto efetivo obrigatório')
 for f in c['contexto_arquivos']:local(root,f)
 return c

def validar_baseline(root,baseline):
 root=Path(root).resolve();m=json.loads(Path(baseline).read_text(encoding='utf-8'))
 if m.get('schema')!='edi-baseline-1.1' or not isinstance(m.get('arquivos'),dict):raise ValueError('Manifesto incompatível')
 required=set(OBRIGATORIOS)|{m.get('config_path','')}
 if not required.issubset(m['arquivos']):raise ValueError('Manifesto incompleto')
 for rel,d in m['arquivos'].items():
  if sha(local(root,rel))!=d:raise ValueError('Baseline alterada: '+rel)
 c=validar_config(root,local(root,m['config_path']))
 if not ({c['aprovacao_evidencia']}|set(c['contexto_arquivos'])).issubset(m['arquivos']):raise ValueError('Aprovação/contexto não congelados')
 rows=inventario(root)
 if [r['id'] for r in rows]!=m.get('ids') or len(rows)!=m.get('n'):raise ValueError('N/IDs diferentes da baseline')
 if m.get('rodada')!=c['rodada']:raise ValueError('Rodada divergente')
 return m,c,rows
