"""Supervisiona uma sessão nova e preserva integralmente suas saídas."""
from pathlib import Path
from datetime import datetime,timezone
import hashlib,json,subprocess,sys

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'execucao/gerador'
OUT.mkdir(parents=True,exist_ok=True)
existing=list(OUT.glob('tentativa-*'))
ATT=OUT/f'tentativa-{len(existing)+1:02d}'
ATT.mkdir(exist_ok=False)
cmd=['rtk','proxy','codex.cmd','exec','--ignore-user-config','--disable','memories','--skip-git-repo-check','--sandbox','workspace-write','--ephemeral','--model','gpt-6.1-sol','-c','model_reasoning_effort="high"','--json','--output-last-message',str(ATT/'mensagem_final.md'),'-']
baseline=json.loads((ROOT/'BASELINE_R1.json').read_text(encoding='utf-8'))
def check():
    return [name for name,h in baseline['arquivos'].items() if hashlib.sha256((ROOT/name).read_bytes()).hexdigest()!=h]
if check():raise RuntimeError('Baseline alterada antes da geração')
start=datetime.now(timezone.utc)
record={'inicio':start.isoformat(),'comando':cmd,'cwd':str(ROOT),'prompt':'PROMPT_GERACAO.txt','prompt_sha256':hashlib.sha256((ROOT/'PROMPT_GERACAO.txt').read_bytes()).hexdigest(),'limite_segundos':7200,'modelo_solicitado':'gpt-6.1-sol','memories':False,'config_usuario_carregada':False,'sessao_efemera':True,'intervencao_produto_parent':False}
(ATT/'EXECUCAO.json').write_text(json.dumps(record,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'estado':'INICIANDO','tentativa':str(ATT)},ensure_ascii=True),flush=True)
try:
    with (ATT/'eventos.jsonl').open('xb') as stdout,(ATT/'stderr.log').open('xb') as stderr:
        proc=subprocess.Popen(cmd,cwd=ROOT,stdin=subprocess.PIPE,stdout=stdout,stderr=stderr)
        try:
            proc.communicate((ROOT/'PROMPT_GERACAO.txt').read_bytes(),timeout=7200)
        except subprocess.TimeoutExpired:
            proc.kill();proc.communicate();record['limite_excedido']=True
        record['codigo_saida']=proc.returncode
except Exception as exc:
    record.update(codigo_saida=None,erro_supervisor=repr(exc))
record.update(fim=datetime.now(timezone.utc).isoformat(),baseline_divergencias=check())
product=[p for p in (ROOT/'produto').rglob('*') if p.is_file() and 'node_modules' not in p.parts]
record['arquivos_produto']={str(p.relative_to(ROOT/'produto')).replace('\\','/'):hashlib.sha256(p.read_bytes()).hexdigest() for p in product}
record['estado']='CONCLUIDA_AGUARDANDO_AVALIACAO' if record.get('codigo_saida')==0 and product and not record['baseline_divergencias'] else 'BLOQUEADA_OU_FALHA'
(ATT/'EXECUCAO.json').write_text(json.dumps(record,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'estado':record['estado'],'codigo_saida':record.get('codigo_saida'),'arquivos_produto':len(product),'tentativa':str(ATT)},ensure_ascii=True),flush=True)
sys.exit(0 if record['estado']=='CONCLUIDA_AGUARDANDO_AVALIACAO' else 1)
