"""Empacota rodadas e evidências preservadas, com manifesto e verificação CRC."""
from pathlib import Path
from datetime import datetime,timezone
import hashlib,json,zipfile
ROOT=Path(__file__).resolve().parents[1]
R1=ROOT.parent/'R1-20261026T193054Z'
assert (ROOT/'avaliacao/RESUMO_VERIFICADO.json').is_file(),'Concluir avaliação e verificação antes de empacotar'
assert (ROOT/'entrega/Portal_B2B_EDI_Consolidado_R2.pptx').is_file()
assert (ROOT/'entrega/Relatorio_Tecnico_EDI_R2.pdf').is_file()
assert (ROOT/'entrega/Slides_Portal_B2B_EDI_R2.pdf').is_file()
def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def files(root):
    return sorted(p for p in root.rglob('*') if p.is_file() and not any(s in p.parts for s in ['node_modules','__pycache__','.git','browser-profile','inspection-profile']) and p.name!='MANIFESTO_ENTREGA.json')
items=[{'arquivo':str(p.relative_to(ROOT.parent)).replace('\\','/'),'bytes':p.stat().st_size,'sha256':digest(p)} for root in [R1,ROOT] for p in files(root)]
manifest={'gerado_em':datetime.now(timezone.utc).isoformat(),'rodadas':[R1.name,ROOT.name],'arquivos':items,'excluidos':['node_modules','__pycache__','.git','browser-profile','inspection-profile'],'justificativa_exclusao':'Dependências restauráveis, caches e perfis anônimos de browser não compõem provas de aceitação; logs, capturas, DOM e traces permanecem incluídos. As pastas originais não são apagadas.','limite':'Integridade de bytes não equivale a aprovação humana ou conformidade semântica.'}
mp=ROOT/'MANIFESTO_ENTREGA.json';mp.write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
target=ROOT.parent/f'ENTREGA_EDI_{ROOT.name}.zip'
with zipfile.ZipFile(target,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for r in items:z.write(ROOT.parent/r['arquivo'],r['arquivo'])
    z.write(mp,str(mp.relative_to(ROOT.parent)).replace('\\','/'))
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
    for r in items:assert hashlib.sha256(z.read(r['arquivo'])).hexdigest()==r['sha256'],r['arquivo']
receipt={'pacote':str(target),'bytes':target.stat().st_size,'sha256':digest(target),'arquivos':len(items)+1,'CRC_e_hashes_conferidos':True}
(ROOT.parent/f'COMPROVANTE_{ROOT.name}.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(receipt,ensure_ascii=True))
