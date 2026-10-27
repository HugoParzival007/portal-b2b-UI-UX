from pathlib import Path
import json
r=Path(__file__).resolve().parent
css=(r/'src/style.css').read_text()
model=(r/'src/model.mjs').read_text().replace('export ','')
app=(r/'src/app.js').read_text()
fixtures=json.dumps(json.loads((r/'src/fixtures.json').read_text()),ensure_ascii=False)
code='(()=>{\nconst FIX='+fixtures+';\n'+model+'\n'+app+'\n})();'
assert '</script' not in code.lower()
html='<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Portal B2B - demonstração UX</title><style>'+css+'</style></head><body><noscript>Esta demonstração necessita JavaScript para a navegação e os formulários.</noscript><script>'+code+'</script></body></html>'
(r/'Portal_B2B_Demonstracao.html').write_text(html)
print('HTML independente gerado:',len(html.encode()),'bytes')
