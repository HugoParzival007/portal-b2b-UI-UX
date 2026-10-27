"""Compara apenas os arquivos históricos inventariados na auditoria anterior."""
from pathlib import Path
from datetime import datetime,timezone
import hashlib,json
ROOT=Path(__file__).resolve().parents[1]
PROJECT=ROOT.parents[1]
inventory_path=Path(r'C:\Users\Hugo_eonix\.codex\visualizations\2026\10\26\01a17989-bc36-7092-8682-40c30e90a139\auditoria-edi\inventario.json')
inventory=json.loads(inventory_path.read_text(encoding='utf-8'))
bad=[]
for item in inventory:
    p=PROJECT/item['arquivo']
    if not p.is_file():bad.append({'arquivo':item['arquivo'],'erro':'ausente'});continue
    with p.open('rb') as f:h=hashlib.file_digest(f,'sha256').hexdigest()
    if h!=item['sha256']:bad.append({'arquivo':item['arquivo'],'erro':'hash divergente'})
result={'verificado_em':datetime.now(timezone.utc).isoformat(),'arquivos_historicos':len(inventory),'divergencias':bad,'novo_trabalho':'somente novas pastas em experimentos','limite':'Novos arquivos não são tratados como alterações nos históricos; a lista de origem foi extraída do RAR auditado.'}
(ROOT/'execucao/PRESERVACAO_ORIGINAIS.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(result,ensure_ascii=True))
if bad:raise SystemExit(1)
