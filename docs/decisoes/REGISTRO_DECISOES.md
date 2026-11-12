# Registro cronológico de decisões

Formato: ID · data · decisão · motivo · evidência · estado. Decisões históricas "DEC-UX/TEC/EXT" estão em [06_DECISOES_E_CONTRATOS_UX.md](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/02_ESTUDO_DE_CASO_UX/06_DECISOES_E_CONTRATOS_UX.md) e seguem "a ratificar".

| ID | Data | Decisão | Motivo / evidência | Estado |
|---|---|---|---|---|
| H-01 | 2026-10-20 | Usar a transcrição como enunciado | EAD não acessado | Ativa, limitação registrada |
| H-02 | 2026-10-26 | Converter protótipo HTML em Vite (nove vistas) | [PLANO_CONVERSAO](../PLANO_CONVERSAO.md), [CONVERSAO_E_VALIDACAO](../CONVERSAO_E_VALIDACAO.md) | Concluída; publicação pendente |
| H-03 | 2026-10-26 | R2: 58/66 = 87,88%, pesos iguais | [AVALIACAO_66_R2.csv](../../experimentos/R2-20261026T193414Z/avaliacao/AVALIACAO_66_R2.csv) | Histórico exploratório |
| H-04 | 2026-11-12 | R3: corrigir foco, landmark, reflow; sem nota | [RELATORIO_R3](../../experimentos/R3-20261112T180430Z/avaliacao/RELATORIO_R3.md) | Candidata, 94/94 regressão |
| H-05 | 2026-11-12 | R4: evoluir (não reconstruir); `perfis.mjs`, `/entrada` | [DECISAO_E_PLANO_R4](../../experimentos/R4-20261112T200000Z/DECISAO_E_PLANO_R4.md); 41/41, 94/94, 29/29 | Candidata, sem nota |
| DEC-S0-01 | 2026-11-12 | Sprint 0 só documenta; **nada de `entrega-academica/`, `referencias/`, R1–R3 é movido** | Hashes em `SHA256SUMS.json`, `MANIFESTO_PACOTE*.json` fixam caminhos | Ativa |
| DEC-S0-02 | 2026-11-12 | Frontend novo = `site/` seedado da R4, sem reescrita | [DECISAO_FRONTEND](../arquitetura/DECISAO_FRONTEND.md) | Proposta para Sprint 1 |
| DEC-S0-03 | 2026-11-12 | Requisitos novos do produto (HIP-xx) separados dos 66 | Evitar contaminar nota histórica | Ativa |
| DEC-S0-04 | 2026-11-12 | MicServ é só referência de metodologia | [REFERENCIA_MICSERV](../arquitetura/REFERENCIA_MICSERV.md) | Ativa |
| DEC-S1-01 | 2026-11-12 | Base do `site/` = R4 | R3 intacta (6 hashes OK); `diff` R3×R4 = só `perfis.mjs`, `/entrada`, rótulos, 1 teste; R4 tem 94/94 e 29/29. R2 não tem correções de foco/reflow; raiz Vite é outro produto (9 vistas, sem os 66 critérios) | Ativa |
| DEC-S1-02 | 2026-11-12 | Sem framework nem dependências; módulos só onde há fronteira (`src/routes.mjs`, `src/services/fixtures.mjs`, `src/domain/`) | `app.js` fica inteiro para não mexer em foco/regressão; o avaliador usa o número de linha de `state.demands.push(payload)` em `src/app.js` | Ativa |
| DEC-S1-03 | 2026-11-12 | `services/fixtures.mjs` é o único ponto de dados | Ponto de troca futura por HTTP; sem contrato (P-02) não há integração | Ativa |
| DEC-S1-04 | 2026-11-12 | Rótulo "DEMONSTRAÇÃO SITE (Sprint 1)" no lugar de "R4 (candidata)"; asserção do avaliador ajustada só nessa string | `site/` não é a candidata R4; ver `site/tests/e2e/avaliador/navegador.cjs` | Ativa |
