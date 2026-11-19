# Avaliação R5 — três resultados separados

Planilhas criadas em 2026-11-19 **antes** de olhar o produto da R5, a partir de `03_AVALIACAO_EM_BRANCO.csv` (66 IDs), com `criticidade` (13 CRITICO) e `exige_humano` (8 SIM) copiados do inventário ratificado. Rubrica: 1 = A e B PASSOU; 0,5 = A PASSOU e B FALHOU; 0 = A FALHOU ou NAO_COMPROVADO. C = 100 × Σnotas / 66. Pesos iguais.

| Arquivo | Avalia | Fonte do produto |
|---|---|---|
| `AVALIACAO_66_R5_A_GERACAO_INICIAL.csv` | Primeira geração, sem correção externa | `../geracao_inicial/` (cópia congelada da saída do gerador) |
| `AVALIACAO_66_R5_B_APOS_CORRECOES.csv` | Só se houver correção; cada correção registrada em `../correcoes/` | `../correcoes/` |
| `AVALIACAO_66_R5_C_HOMOLOGADA.csv` | Notas revistas e assinadas por Hugo e Eduardo | A ou B, indicado na coluna `observacao` |

Regras: critério com `exige_humano=SIM` fica `NAO_COMPROVADO` até pessoa registrar o resultado; IA não marca PASSOU nele. Meta de 95% só é declarada na planilha C, com C ≥ 95% (63/66) e nenhum CRITICO com nota 0. Nenhuma planilha preenchida é sobrescrita: revisão = novo arquivo.

**Estado em 2026-11-19:** A = 57/66 (86,36%); B não usada (sem correções); **C = 64,5/66 = 97,73%**, homologada por Hugo e Eduardo, sem crítico com 0. Ver `RESULTADO_A.md` e `RESULTADO_C.md`. Hashes da C preenchida: `MANIFESTO_HOMOLOGACAO.json`.
