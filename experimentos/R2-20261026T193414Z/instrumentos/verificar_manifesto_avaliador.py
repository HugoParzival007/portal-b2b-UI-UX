"""Preserva manifesto do avaliador e distingue consolidação posterior do parent."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib, json
ROOT = Path(__file__).resolve().parents[1]
source = ROOT / 'avaliacao/MANIFESTO_AVALIACAO.json'
manifest = json.loads(source.read_text(encoding='utf-8'))
derived = {'avaliacao/AVALIACAO_66_R2.csv', 'avaliacao/RESUMO_VERIFICADO.json'}
changed = []
missing = []
valid = []
for row in manifest['arquivos']:
    p = ROOT / row['arquivo']
    if not p.is_file():
        missing.append(row['arquivo'])
        continue
    actual = hashlib.sha256(p.read_bytes()).hexdigest()
    if actual == row['sha256']:
        valid.append(row['arquivo'])
    else:
        changed.append({'arquivo': row['arquivo'], 'sha256_manifesto': row['sha256'],
                        'sha256_atual': actual, 'derivado_parent': row['arquivo'] in derived})
record = {'verificado_em': datetime.now(timezone.utc).isoformat(),
          'manifesto_original_sha256': hashlib.sha256(source.read_bytes()).hexdigest(),
          'arquivos_manifestados': len(manifest['arquivos']), 'coincidentes': len(valid),
          'ausentes': missing, 'divergencias': changed,
          'explicacao': 'O manifesto do avaliador foi preservado no estado original. CSV e resumo derivados pelo parent foram consolidados depois; as fontes brutas do avaliador não foram alteradas. O manifesto do pacote será calculado sobre os bytes finais.'}
(ROOT / 'execucao/VERIFICACAO_MANIFESTO_AVALIADOR.json').write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding='utf-8')
assert not missing, missing
assert all(row['derivado_parent'] for row in changed), changed
print(json.dumps(record, ensure_ascii=True))
