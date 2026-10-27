#!/usr/bin/env python3
"""Congela fontes e contexto somente após registros explícitos de aprovação. Não aprova em nome de pessoas."""
import argparse,json,sys
from datetime import datetime,timezone
from pathlib import Path
from integridade import OBRIGATORIOS,local,sha,validar_config,inventario

def congelar(root,config,out):
 root=Path(root).resolve();config=Path(config).resolve();out=Path(out)
 if not config.is_relative_to(root):raise ValueError('Configuração deve estar dentro da raiz')
 if out.exists():raise ValueError('Saída já existe; criar nova versão')
 c=validar_config(root,config);rows=inventario(root)
 relconfig=str(config.relative_to(root));files=list(dict.fromkeys(OBRIGATORIOS+[relconfig,c['aprovacao_evidencia']]+c['contexto_arquivos']))
 hashes={r:sha(local(root,r)) for r in files}
 m={'schema':'edi-baseline-1.1','rodada':c['rodada'],'data_utc':datetime.now(timezone.utc).isoformat(),'config_path':relconfig,'n':len(rows),'ids':[r['id'] for r in rows],'arquivos':hashes,'aviso':'Hashes preservam integridade; autenticidade de aprovações depende de verificação humana.'}
 with out.open('x',encoding='utf-8') as f:json.dump(m,f,ensure_ascii=False,indent=2)
 return m

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--raiz',type=Path,required=True);p.add_argument('--config',type=Path,required=True);p.add_argument('--saida',type=Path,required=True);a=p.parse_args()
 try:m=congelar(a.raiz,a.config,a.saida)
 except (OSError,ValueError,KeyError,TypeError) as e:print('BASELINE BLOQUEADA: '+str(e),file=sys.stderr);return 2
 print(json.dumps({'rodada':m['rodada'],'n':m['n'],'arquivos':len(m['arquivos']),'saida':str(a.saida)},ensure_ascii=False));return 0
if __name__=='__main__':raise SystemExit(main())
