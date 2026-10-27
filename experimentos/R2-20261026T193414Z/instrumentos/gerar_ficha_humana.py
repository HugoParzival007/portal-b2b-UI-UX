"""Prepara fichas vazias sem atribuir avaliação ou aprovação humana."""
from pathlib import Path
import json
ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT/'avaliacao/resultado_final.json').read_text(encoding='utf-8'))
parts = ['''# Fichas pendentes de validação humana

**Estado: NÃO EXECUTADO.** Estas fichas não alteram as notas congeladas da R2.
Utilizar o produto de nove arquivos identificado no manifesto final. Preencher
somente após execução real por uma pessoa. Registrar nome, data/fuso, versão,
ambiente, passos, resultado obtido e evidências antes/depois. Não converter
capturas/DOM/testes de agente em aprovação humana.

Para repetir: abrir o produto conforme seu README; preservar a rodada original.
Uma homologação posterior deve receber identificação e relatório próprios. Não
editar resultado_final.json ou apagar os oito zeros históricos da R2.
''']
for row in data['criterios']:
    if not row['necessidade_humano']:
        continue
    parts.append(f'''## {row['id']} — {row['titulo']}

**Crítico:** {'sim' if row['critico'] else 'não'}. **Estado original:** NÃO COMPROVADO (nota 0).
**Método exigido:** {row['metodo_exigido']}.
**Rota:** {row['rota']}. **Fixture:** {row['fixture']}.

**Aceite A, literal:** {row['A']['obrigacao']}

**Aceite B, literal:** {row['B']['obrigacao']}

**Procedimento previsto:** {row['procedimento']}

- Avaliador humano e data/fuso: PENDENTE.
- Manifesto/versão e ambiente (navegador, resolução, tecnologia assistiva/zoom quando aplicável): PENDENTE.
- Passos executados e obtido A: NÃO EXECUTADO.
- Passos executados e obtido B: NÃO EXECUTADO.
- Caminhos das provas originais A/B: PENDENTE.
- Decisão fundamentada A/B e nota proposta: NÃO AVALIADO.

''')
target=ROOT/'entrega/FICHAS_VALIDACAO_HUMANA_PENDENTE.md'
target.write_text('\n'.join(parts),encoding='utf-8')
assert len(parts)==9, 'Esperadas exatamente oito fichas pendentes'
print(json.dumps({'arquivo':str(target),'fichas_pendentes':len(parts)-1},ensure_ascii=True))
