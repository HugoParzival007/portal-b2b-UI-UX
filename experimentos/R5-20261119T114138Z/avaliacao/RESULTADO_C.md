# R5 — resultado homologado (planilha C), 2026-11-19

**C = 64,5 / 66 = 97,73%.** Nenhum dos 13 critérios críticos com nota 0. Meta interna (≥ 95%, 63/66) e exigência do enunciado (≥ 85%) atingidas.

## Origem das notas
- **58 critérios automatizáveis:** copiados sem mudança da planilha A (`AVALIACAO_66_R5_A_GERACAO_INICIAL.csv`), avaliada por subagentes com Playwright/Chrome.
- **8 critérios manuais:** veredito humano de Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade, declarado por Hugo no chat em 2026-11-19. Os dois avaliaram e concordaram. Usaram `ROTEIRO_HOMOLOGACAO_R5.md` e o produto servido de `suplementar/execucao_produto/` (igual por hash ao congelado).
- Não houve correção do produto: a planilha B continua em branco e C se apoia em A.

| ID | A | B | Nota | Observação |
|---|---|---|---|---|
| UX-GLB-08 | PASSOU | PASSOU | 1 | Leitor de tela usado não informado |
| UX-GLB-09 (crítico) | PASSOU | FALHOU | 0,5 | B falha na revisita (D1), confirmado pelos humanos |
| UX-GLB-10 (crítico) | PASSOU | PASSOU | 1 | Humanos não consideraram o salto h1→h3 reprovação de B |
| UX-GLB-11 | PASSOU | PASSOU | 1 | — |
| UX-DASH-01 | PASSOU | PASSOU | 1 | — |
| UX-DASH-03 | PASSOU | PASSOU | 1 | — |
| UX-NEG-03 | PASSOU | PASSOU | 1 | — |
| UX-RAS-06 | PASSOU | PASSOU | 1 | — |

UX-RAS-07 continua 0 (A FALHOU por D1, planilha A).

## Por categoria
| GLB | DASH | FOR | DEM | NEG | PED | FRT | RAS | Total |
|---|---|---|---|---|---|---|---|---|
| 11,5/12 | 7/7 | 8/8 | 8/8 | 8/8 | 7/7 | 8/8 | 7/8 | **64,5/66** |

## Comparação das três leituras
| Leitura | Σ | C |
|---|---|---|
| Formal inicial (A, 8 manuais = 0) | 57 | 86,36% |
| Técnica suplementar por IA | 63 | 95,45% |
| **Homologada (C)** | **64,5** | **97,73%** |

A diferença entre técnica e homologada está em GLB-08 (os humanos aprovaram o anúncio; a IA não tinha leitor de tela) e GLB-10 (os humanos não reprovaram o salto de cabeçalho).

## Limitações do registro
- O veredito chegou como declaração resumida ("tudo ok", com GLB-09 falhando na revisita), não como ficha preenchida por critério. As fichas de `ROTEIRO_HOMOLOGACAO_R5.md` e as linhas de assinatura continuam em branco para preenchimento manuscrito.
- O `MANIFESTO_AVALIACAO.json` foi gerado antes da homologação e registra a planilha C em branco. O hash da C preenchida está em `MANIFESTO_HOMOLOGACAO.json`.
- A margem acima de 95% é 1,5 critério. A ressalva do GLB-10 (salto h1→h3) é decisão humana registrada; outro avaliador poderia dar 0,5 e o resultado seria 64/66 = 96,97%.
