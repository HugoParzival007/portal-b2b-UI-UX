# Meta de conformidade e critério de conclusão

Vigente desde 2026-11-12. Fonte única: os demais documentos apenas apontam para cá.

## Duas metas, dois donos
| | Valor | Origem | Papel |
|---|---|---|---|
| Enunciado do professor | **≥ 85%** | [transcrição de 20/10/2026](../../entrega-academica/01_ENTREGAS_EDI/00_ENUNCIADO_EDI_FORNECIDO.md) | Exigência acadêmica. **Não foi alterada** e não é atribuída ao professor outra meta |
| Meta interna do projeto | **≥ 95%** | Decisão do responsável pelo projeto (2026-11-12) | Mínimo operacional de todo planejamento e de qualquer entrega do grupo |
Meta ideal: 100%, só se comprovada. Resultado entre 85% e 95% cumpre o enunciado, mas **não** cumpre a meta interna.

## Conta sobre os 66 critérios históricos (pesos iguais, denominador fixo 66)
- 95% × 66 = 62,7. Com notas 1 / 0,5 / 0, a menor soma que atinge a meta é **63 → 63/66 = 95,45%**. 62/66 = 93,94% **não** atinge. Comparar com valores exatos, antes de arredondar.
- Estado histórico: R2 = 58/66 = 87,88% (exploratório). Faltam **+5 pontos**.
- UX-GLB-09 e UX-GLB-10 (críticos) precisam ser **confirmados**; nota zero em qualquer crítico bloqueia a prontidão, mesmo com percentual ≥ 95%.
- Dos oito critérios hoje com nota 0, dois são GLB-09/10; para chegar a 63 é preciso confirmar esses dois e ao menos mais três entre GLB-08, GLB-11, DASH-01, DASH-03, NEG-03 e RAS-06.
- Notas **não são transportadas** de R2/R3/R4: só valem as de uma avaliação nova com provas próprias. Pesos, rubrica e denominador não mudam sem aprovação.

## Critério de conclusão acadêmica (todos obrigatórios)
1. Produto funcional e demonstrável, no escopo UX/UI (ver [ARQUITETURA_PORTAL](../arquitetura/ARQUITETURA_PORTAL.md)).
2. Requisitos e aceites rastreáveis ([MATRIZ_REQUISITOS](MATRIZ_REQUISITOS.md)).
3. Geração por LLM documentada: especificação Markdown congelada antes, prompt e modelo registrados, código produzido a partir dela.
4. Testes reproduzíveis por terceiros (pendência P-10).
5. Avaliação independente: quem gera/corrige não avalia sozinho. R3/R4 **não** cumprem (mesmo agente corrigiu e testou).
6. Homologação humana dos critérios que a rubrica exige; não substituível por IA.
7. Conformidade **≥ 95%** comprovada nos 66, sem fórmula nova.
8. Nenhum critério crítico com nota 0.

## Procedência do código
Melhorias técnicas posteriores (R3, R4, `site/`) são **desenvolvimento assistido**. Não são geração independente a partir do Markdown e não entram como tal no relatório. O 87,88% de R2 vale apenas como resultado histórico exploratório de uma geração, e continua abaixo de 95%.

## Rodada de geração necessária (planejada, não iniciada)
Requisitos e rubrica congelados com hash → prompt e modelo registrados → geração a partir só do Markdown → testes independentes → avaliação integral dos 66 → cálculo exato → evidências preservadas → correções humanas e ciclos de melhoria registrados à parte. Lugar no plano: [Sprint 8](../planejamento/SPRINTS.md).

## Requisitos adicionais do frontend completo
Rastreados à parte (hipóteses HIP-xx em [MATRIZ_REQUISITOS](MATRIZ_REQUISITOS.md#d-requisitos-novos-do-produto-completo--rastreados-à-parte-não-entram-nos-66)). Não entram no denominador dos 66 nem inflam o percentual.
