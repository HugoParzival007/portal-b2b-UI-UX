# Plano incremental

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
Antes: hipótese, requisitos e critérios congelados (hash), modelo/ambiente registrados, casos de teste e entradas de geração preservados. Depois: geração controlada, código gerado guardado, testes, avaliação dos critérios, conformidade, falhas, ciclos de melhoria. Separar sempre: **geração inicial**, **correção humana**, **desenvolvimento assistido**, **reavaliação**. Um projeto desenvolvido livremente não é apresentado como geração independente só a partir do Markdown. R2 = histórico exploratório; R3/R4 = sem percentual; meta futura > 95% só com prova real e homologação humana (não substituível por IA).

## Próxima ação concreta
Sprint 2. P-08 (commit de R3/R4) e P-02 (contrato de auth) continuam abertos.
