"""Renderiza a apresentação real pelo runtime fornecido pelo aplicativo."""
from pathlib import Path
import json,os,subprocess,sys
from PIL import Image
runtime=Path(r'C:\Users\Hugo_eonix\.cache\codex-runtimes\codex-primary-runtime\dependencies')
script=Path(r'C:\Users\Hugo_eonix\.codex\plugins\cache\openai-primary-runtime\presentations\26.1025.11240\skills\presentations\container_tools\render_presentation.mjs')
source=Path(sys.argv[1]).resolve();target=Path(sys.argv[2]).resolve();target.mkdir(parents=True,exist_ok=True)
cmd=['rtk','proxy',str(runtime/'node/bin/node.exe'),str(script),'--input',str(source),'--output_dir',str(target),'--scale','1']
env=os.environ.copy();env['RUNTIME_NODE_MODULES']=str(runtime/'node/node_modules')
result=subprocess.run(cmd,env=env,capture_output=True)
(target/'render.stdout.log').write_bytes(result.stdout);(target/'render.stderr.log').write_bytes(result.stderr)
try:
    data=json.loads(result.stdout)
    assert data['slideCount']>0
    for name in data['paths']:
        with Image.open(name) as img:
            assert img.width>=640 and img.height>=360
            img.verify()
except Exception:
    print(result.stderr.decode('utf-8',errors='replace')[-2500:]);raise
metadata={'input':str(source),'slideCount':data['slideCount'],'outputDir':str(target),'codigo_saida_renderer':result.returncode,'todas_imagens_decodificadas_e_dimensoes_conferidas':True,'aviso':'Renderer retornou código não zero após produzir todas as imagens; validação das imagens realizada separadamente.' if result.returncode else None}
(target/'VALIDACAO_RENDER.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(metadata,ensure_ascii=True))
