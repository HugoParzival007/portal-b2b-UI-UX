# Plano incremental

**Meta mínima de conformidade: ≥ 95%** (63/66; [critério de conclusão](../requisitos/CRITERIO_CONCLUSAO.md)). O enunciado exige 85%; os 95% são meta interna.

Cada sprint entrega: objetivo, requisitos, arquivos, funcionalidades demonstráveis, testes, evidências, pendências, próxima etapa e **sugestão** de commits (nada é commitado sem pedido). Ordem ajustável; dependências indicadas.

| Sprint | Objetivo | Requisitos | Entregáveis principais | Testes de aceite | Depende de | Commit sugerido |
|---|---|---|---|---|---|---|
| **0** (feito) | Documentação, rastreabilidade, README, organização | — | `docs/*`, `entrega-academica/README.md`, README raiz | Links e caminhos válidos | — | `docs: sprint 0 — inventário, matriz, decisões, README` |
| 1 ✔ | `site/`: cópia da R4 + módulos (shell, telas, `services/` demo), design tokens | 66 históricos (regressão) | `site/{src,tests,public,package.json}` | 41 unit + 94 regressão + 29 grupos contra `site/` | P-10 | `feat(site): base do frontend a partir da R4` |
| 2 | Entrada/sessão demonstrativa; auth real **só** se P-02 resolver | HIP-01/02 | Tela de entrada, guarda por perfil, teste de matriz de perfis | Matriz 14 itens (entrada, URL direta, reload, logout) | P-02 | `feat(site): entrada demonstrativa e guarda de rotas` |
| 3 | Comprador: dashboard, demanda, negociação, pedido, entrega | UX-DASH/DEM/NEG/PED/RAS | Módulos por tela | Grupos correspondentes | 1 | por tela |
| 4 | Fornecedor: fornecimentos (+ dashboard se P-07 aprovar) | UX-FOR, HIP-04 | Módulo fornecedor | Grupos FOR | 1, P-07 | por tela |
| 5 | Transportadora: solicitações/cotações (+ dashboard, status se aprovado) | UX-FRT, HIP-05/08 | Módulo transportadora | Grupos FRT | 1, P-07 | por tela |
| 6 | Fluxos compartilhados pedido↔frete↔rastreamento | UX-PED/RAS | Integração demonstrativa | Grupos pedido/tracking | 3, 5 | `feat(site): fluxo pedido-frete` |
| 7 | Acessibilidade, responsividade, regressão, CI | UX-GLB-* | Workflow de testes | axe, foco, Tab, 320/zoom 400 | 1–6 | `ci: testes do site` |
| 8 | Experimento acadêmico com baseline congelada | Entrega 4 | Hipótese, requisitos e rubrica congelados, protocolo, ambiente, entradas | Ver abaixo | P-04 | `docs(exp): baseline R5` |
| 9 | Homologação humana, relatório técnico, apresentação | P-05, P-06 | [Roteiro](../../experimentos/R4-20261112T200000Z/ROTEIRO_HOMOLOGACAO_PERFIS_R4.md) preenchido por humanos | — | 1–8 | `docs: homologação e relatório` |

## Sprint 1 — resultado real (2026-11-12)
- **Objetivo cumprido:** `site/` criado a partir da R4 (hashes R3 conferidos; R4 = R3 + só `perfis.mjs`, `/entrada`, rótulos e `tests/perfis.test.mjs`). Comportamento preservado: `app.js` mantido inteiro (a UI ainda é monolítica; dividir por tela fica para Sprints 3–5).
- **Estrutura:** `src/{app.js, routes.mjs, domain/, services/fixtures.mjs}`, `public/`, `tests/{unit,e2e}`, `server.mjs`. Extraídos só o que tinha fronteira clara: rotas/títulos/cenários e acesso a fixtures.
- **Requisitos:** nenhum novo; regressão dos 66 históricos (sem recalcular nota).
- **Testes executados:** `npm test` no site 42/42 (37 domínio + 4 perfis + 1 rotas); regressão de navegador 94/94; avaliador 29/29 (4 adaptações: raiz do harness, caminhos de fixtures e `app.js`, rótulo; asserções iguais); `npm ci` + `npm run build` da raiz OK; `npm test` da raiz **não aprova** (ver P-13/P-14).
- **Não feito:** CI, camada de componentes, dashboards extras, auth, avaliação percentual.
- **Evidências:** `site/tests/e2e/evidencias/` (ignorada pelo Git; reproduzível com os comandos do README).
- **Commits sugeridos:** `docs: sprint 0`; `feat(site): base do frontend a partir da R4` (inclui `site/` e, separadamente, `experimentos/R3` e `R4`).
- **Próxima etapa (Sprint 2):** entrada/guarda de rotas no `site/` com matriz de perfis (14 itens); auth real só com P-02.

## Sprint 8 — regras do experimento
Antes: hipótese, requisitos e critérios congelados (hash), modelo/ambiente registrados, casos de teste e entradas de geração preservados. Depois: geração controlada, código gerado guardado, testes, avaliação dos critérios, conformidade, falhas, ciclos de melhoria. Separar sempre: **geração inicial**, **correção humana**, **desenvolvimento assistido**, **reavaliação**. Um projeto desenvolvido livremente não é apresentado como geração independente só a partir do Markdown. R2 = histórico exploratório; R3/R4 = sem percentual; meta mínima ≥ 95% (63/66 nos 66 critérios, críticos GLB-09/10 confirmados) só com avaliação independente e homologação humana, que IA não substitui. A rodada parte de especificação Markdown congelada; correções feitas no `site/` não contam como geração independente.

## Sprint 2 — preparação da homologação (2026-11-12, feito; execução humana pendente)
- **Objetivo:** deixar pronta a homologação humana dos oito critérios e o procedimento de avaliação independente. Frontend, 66 critérios e pesos **não** foram alterados.
- **Entregues:** [GUIA_HOMOLOGACAO](../testes/GUIA_HOMOLOGACAO.md) (iniciar, versão, registro, acessibilidade, perfis×rotas), [FICHAS_8_CRITERIOS](../testes/FICHAS_8_CRITERIOS.md) (em branco), [AVALIACAO_INDEPENDENTE](../testes/AVALIACAO_INDEPENDENTE.md).
- **Testes executados contra o commit `8c80ed2`:** `npm run check` OK; `npm test` 42/42; regressão 94/94; avaliador 29/29. Auxiliares, não geram nota.
- **Achado:** são 13 critérios críticos (não 2); o gate "nenhum crítico com nota 0" vale para todos.
- **Correção posterior (2026-11-12, achada na homologação):** troca de perfil pelo seletor agora leva à tela inicial do perfil ([DEC-S2-03](../decisoes/REGISTRO_DECISOES.md)); suítes repetidas: 42/42, 94/94, 29/29, perfis 20/20. Sem commit.
- **Pendente (humano):** executar as fichas (P-05/P-06), avaliador independente (P-15), aprovação dos 66 e pesos (P-04). **Nenhuma nota foi atribuída.**
- **Commit sugerido:** `docs(testes): guia, fichas e avaliação independente (sprint 2)`.

## Consolidação (2026-11-12)
- **Estado Git:** `main` = `origin/main` = `8c80ed2`; as alterações dos Sprints 2 e posteriores e a consolidação estão **locais, sem commit**.
- **Reconfirmado no checkout atual:** correção de perfis presente (`selectProfile`), 42/42, 20/20, 94/94, 29/29.
- **P-10 mitigada:** Playwright/axe fixados em `site/package-lock.json`; caminhos pessoais removidos dos scripts e2e (DEC-F-01).
- **P-13/P-14 investigadas:** ver [PENDENCIAS](../decisoes/PENDENCIAS.md).
- **Revisão das quatro entregas** (subagente do mesmo fluxo, não independente): 15 achados, resumidos em P-19/P-20 e em [RODADA_GERACAO §3](../testes/RODADA_GERACAO.md). Entregas históricas não editadas.
- **Rodada de geração:** preparada (pré-requisitos, hashes candidatos, procedimento); **não executada**; bloqueada por P-04, P-05/P-06, P-15 e pela v1.2 do modelo (P-19).
- **Meta ≥ 95%:** **BLOQUEADO**. Nenhum percentual foi atribuído.

## Preparação da R5 (2026-11-13)
- **Feito (documental):** modelo, guia e especificação v1.2; errata E1–E4; protocolo e prompt R5 propostos; validador `validar_especificacao.py` (74 verificações, 0 falhas). Frontend não alterado; suítes de navegador não repetidas (só documentos mudaram).
- **Bloqueado:** G1–G7 (ratificação, avaliador independente, ambiente do gerador, congelamento por hash, homologação humana). R5 **não executada**. Meta ≥ 95%: **BLOQUEADO**, sem percentual.

## R5 (2026-11-19)
- Dupla UX ratificou 66 critérios, pesos iguais, v1.2 e regra de navegação 2 (registro e limites em [RATIFICACAO_E_CONFIGURACAO](../../experimentos/R5-20261119T114138Z/RATIFICACAO_E_CONFIGURACAO.md)).
- Insumos congelados (14 arquivos, `CONGELAMENTO.json`); geração em sessão Claude isolada fora do repositório (`C:\Projetos\R5-geracao-20261119T114138Z`).
- Geração concluída (≈ 31 min, 2 ciclos internos); saída congelada em `geracao_inicial/` com `MANIFESTO_PRODUTO.json`; auditoria e limitações em [ENCERRAMENTO_GERACAO](../../experimentos/R5-20261119T114138Z/ENCERRAMENTO_GERACAO.md). Testes do gerador (auxiliares): 21/21 e 259/262, reproduzidos.
- Planilha A (automatizada, 5 subagentes): **57/66 = 86,36% provisório**; 8 pendentes de humano + UX-RAS-07 falhou (D1). Meta ≥ 95% depende da homologação: ≥ 6 dos 8, com GLB-09 e GLB-10. Ver [RESULTADO_A](../../experimentos/R5-20261119T114138Z/avaliacao/RESULTADO_A.md).
- Verificação suplementar por IA dos 8 manuais: 63/66 = 95,45% **técnico**, não formal (protocolo R5 §6.3). Relatório: [RELATORIO_TECNICO_R5](../../experimentos/R5-20261119T114138Z/RELATORIO_TECNICO_R5.md); proposta R6: [13_PROTOCOLO_R6_PROPOSTA](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/03_EXPERIMENTO/13_PROTOCOLO_R6_PROPOSTA.md).
- **Homologação humana (Hugo e Eduardo):** planilha C = **64,5/66 = 97,73%**, nenhum crítico com 0 (GLB-09 = 0,5 por D1). Ver [RESULTADO_C](../../experimentos/R5-20261119T114138Z/avaliacao/RESULTADO_C.md).
- **Fechamento:** entregas finais indexadas em `entrega-academica/README.md`; apresentação em `docs/apresentacao/`; validação em `docs/testes/VALIDACAO_FINAL.md`.

## Próximo passo recomendado
Apresentar ao professor. Depois, se houver tempo: R6 (proposta não ratificada), guarda de rotas e perfis extras (P-07). Auth real depende de P-02.

## Próxima ação concreta
Ensaiar a apresentação com o roteiro de `docs/apresentacao/`; decidir P-02/P-07 depois da entrega.
