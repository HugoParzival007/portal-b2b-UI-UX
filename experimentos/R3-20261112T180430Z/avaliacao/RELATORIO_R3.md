# Relatório R3 (candidata) — auditoria dos oito critérios pendentes

Data da execução: 2026-11-12 (UTC-3). Base: R2 `experimentos/R2-20261026T193414Z/` (não alterada; `git status` mostra apenas `experimentos/R3-20261112T180430Z/` como novo). Nenhum commit, push, merge ou deploy. Vercel intocada. Esta rodada não é independente nem cega: quem corrigiu também testou.

## Estado de conformidade

| Item | Valor |
|---|---|
| R2 histórico | 58/66 = 87,88%; prontidão BLOQUEADA (UX-GLB-09 e UX-GLB-10 críticos com zero) |
| R3 demonstrado | **Nenhum percentual.** Nota R3 não atribuída a nenhum ID. |
| Meta | ≥ 63/66 = 95,45% → no mínimo 5 dos 8 pendentes confirmados por humano, mantendo os 58. Prontidão exige os dois críticos. |

Os 8 pendentes têm método exigido que inclui inspeção/leitura manual ou checklist manual na rubrica. Ausência de prova humana não foi tratada como defeito; os defeitos abaixo foram medidos em navegador real.

## Diagnóstico por critério

Classificação: CONFIRMADO = reproduzido no produto R2 intacto e corrigido na R3; PROVÁVEL = indício sem reprodução do critério literal; NÃO VERIFICADO = depende só de humano.

| ID | Contrato (A / B resumidos) | Arquivos / símbolos | Achado | Estado |
|---|---|---|---|---|
| UX-GLB-08 | A: mensagem textual por ação concluída. B: anunciável, não só cor, não apaga dados em falha | `app.js`: `toast`, `announce`, `submit`, `formStatus`; `index.html` `#toast`, `#announcer` | Mensagens e regiões live existem; dados preservados em falha. **Defeito:** após falha de envio o foco caía em `body` (usuário de teclado/leitor perdia o botão "Tentar novamente"). | CONFIRMADO (foco) / NÃO VERIFICADO (anúncio real por leitor de tela) |
| UX-GLB-09 (crítico) | A: Tab alcança tudo, sem armadilha. B: modais recebem foco, Escape fecha, foco volta ao gatilho, ordem de leitura | `app.js`: `render`, `renderContent`, `navigate`, `loadPage`, `openModal`, `closeModal`, `submit`, `action('demand-back')`; `styles.css` `.sidebar` | **Defeitos:** (1) foco perdido em `body` após sucesso de modal/drawer (fornecimento, ocorrência, contraproposta, seleção), pois `renderContent()` recriava o gatilho; (2) foco perdido após trocar de tela, continuar/voltar no wizard (`h2` sem `tabindex`, `.focus()` era no-op), trocar perfil, ligar controles de demonstração, paginar, publicar demanda/cotação; (3) com ≤1000 px o menu lateral fechado ficava na ordem de Tab (foco invisível, fora da tela). Escape→retorno ao gatilho sem edição já funcionava (7/7). | CONFIRMADO |
| UX-GLB-10 (crítico) | A: labels, nomes, foco visível, erros ligados ao campo. B: contraste QUAL-01, status com texto, semântica validada | `app.js`: `field`, `applyErrors`, `shell`, `table`; `styles.css` `:focus-visible` | axe-core 4.12.1 (wcag2a/aa/21/22aa + best-practice): R2 tinha 1 violação em 15 de 16 execuções (`region`: aviso de demonstração fora de landmark). Contraste calculado: 0 falhas. `color-contrast` "incompleto" no axe refere-se apenas a ícones decorativos `aria-hidden`. Ajustes de nome acessível: `aria-label` do perfil sobrescrevia o rótulo visível; `aria-label` "Cotar carga" divergia do texto "Selecionada". | CONFIRMADO (landmark, rótulos) / NÃO VERIFICADO (leitor de tela, avaliação visual de contraste) |
| UX-GLB-11 | A: 21 combinações sem corte/scroll horizontal. B: zoom 200% e 320 px preservam conteúdo | `styles.css` `.steps`, `.flow`; `app.js` `order()`, `dashboard()`, `negotiation()` | **Defeito:** em 320 CSS px (e 400% emulado) os títulos do fluxo de 5 etapas do Pedido ("Confirmado", "Preparação", "Em transporte") transbordavam/sobrepunham — não detectado pelo teste de overflow de página da R2. Demais 40 combinações limpas. | CONFIRMADO |
| UX-DASH-01 | A: H1 "Visão geral" + contexto. B: sem H1 duplicado, legível em 3 resoluções | `app.js` `dashboard()`, `pageHead` | 1 H1, texto de contexto presente, layout sem overflow nas 6 larguras. | NÃO VERIFICADO (só humano) |
| UX-DASH-03 | A: ordem Demanda concluída → Negociação em andamento → Pedido pendente. B: texto de visão ilustrativa | `app.js` `dashboard()` bloco `.flow` | Ordem e texto corretos. Legibilidade em 320 px era ruim (3 colunas estreitas); passos agora empilham. | PROVÁVEL (apresentação) / NÃO VERIFICADO (humano) |
| UX-NEG-03 | A: destaque junto do preço, "ilustrativo, não é recomendação". B: CIF/FOB explícitos, sem custo posto | `app.js` `negotiation()`, `.proposal-values` | Selo ficava acima do bloco de valores, não no bloco do preço; texto, CIF/FOB e aviso corretos. Selo movido para junto de "Valor total". | PROVÁVEL |
| UX-RAS-06 | A: motorista demonstrativo, placa, transportadora. B: sem CPF/CNH/telefone/links externos; rótulo fictício | `app.js` `tracking()` cartão "Motorista e veículo"; `fixtures.json` | Conteúdo conforme; nenhum `tel:`/`mailto:`/`http` em `main`. Sem defeito. | NÃO VERIFICADO (só humano) |

## Correções implementadas (R3, diff mínimo)

`app.js` (+32/−17 linhas) · `styles.css` (+6 linhas) · `index.html` (rótulo). `domain.mjs`, `fixtures.json`, `server.mjs` e testes de domínio idênticos à R2 (hash).

1. `keepFocus`/`focusKey`: re-render devolve o foco ao controle equivalente ou a `main` (sem rolar).
2. `focusHeading`: foco no `h1` ao trocar de tela/aceitar perfil (`loadPage(true)`); wizard foca `h2` (`tabindex="-1"`) em avançar e voltar; demanda publicada foca o título; cotação enviada foca `#quote-sent`; falha de envio foca "Tentar novamente".
3. Menu lateral fechado com `visibility:hidden` (≤1000 px).
4. Aviso de demonstração como `section[aria-label]`; sem `aria-label` conflitante no perfil; rótulo do botão da carga igual ao texto visível.
5. Fluxo empilhado em ≤480 px; selo de destaque dentro do bloco do preço; rótulos "R3 (candidata)".

Regressão introduzida e corrigida durante a rodada: `main.focus()` rolava a página 199 px (detectado pelo avaliador R2 no grupo `complementos_shell_labels_teclado`); corrigido com `preventScroll` e coberto por `FOCO-navegacao-sem-salto-de-rolagem`.

## Testes executados

| Suite | Alvo | Resultado |
|---|---|---|
| `testes/r3-regressao.mjs` (94 verificações: axe 16, foco 22, Tab 8, layout 42, conteúdo 5, contraste 1) | R2 intacto (`baseline-R2-produto-intacto-instrumento-final-v4.json`) | 57 aprovadas / **37 reprovadas** (AXE 15, FOCO 13, TAB 6, LAYOUT 2, CONTEUDO 1) |
| idem | R3 (`resultado-R3-final.json`) | **94/94**; 0 erros de console/página, 0 requisições externas |
| `produto/tests/domain.test.mjs` | R3 | 37/37 |
| `instrumentos/avaliador/dominio.mjs` (cópia do avaliador R2) | R3 | 94/94 |
| `instrumentos/avaliador/navegador.cjs` (cópia do avaliador R2, 29 grupos) | R3, original | 28/29 — falha única é a expectativa literal "DEMONSTRAÇÃO R2" (rótulo alterado de propósito) |
| mesma suite, só a string do rótulo trocada (`navegador.r3-rotulo.cjs`) | R3 | **29/29** |

Execuções anteriores preservadas em `avaliacao/` (baseline com instrumento incompleto, runs R3 1–3). Run 1: 1 falha de instrumento (seletor do wizard). Primeira execução do avaliador R2 sobre a R3: 2 falhas (rótulo + salto de rolagem), a segunda corrigida no produto; evidência em `evidencias/avaliador` (RUN_ID `r3-regressao-r2`). `r2-navegador-contra-R3.stderr.txt` é de uma tentativa abortada antes disso (fixtures ausentes na cópia), preservada. Capturas: `avaliacao/capturas-R3/` (7 rotas × 5 larguras). Saída bruta do avaliador R2 em `R3-…/evidencias/` (ignorada pelo `.gitignore`).

## Limitações (não alegar além disto)

- Sem homologação humana, sem leitor de tela, sem zoom real do navegador (200%/400% emulados por viewport + DPR). Sem certificação WCAG: axe cobre parte dos critérios.
- Não foi executada reavaliação independente dos 66 critérios na R3; os 58 da R2 só têm regressão automatizada verde.
- Contraste: verificado por cálculo e axe; julgamento visual humano pendente.
- Cópias dos instrumentos do avaliador R2 estão em `instrumentos/avaliador/` e usam `entrada/02_ESTUDO_DE_CASO_UX/07_FIXTURES_DEMO.json` (cópia idêntica por hash ao `fixtures.json`).
- Dependências externas não versionadas: Playwright 1.62.1 (runtime local do Codex), axe-core 4.12.1 (cópia local de `glintpages/node_modules`), Chrome instalado em `C:/Program Files/Google/Chrome` (versão não registrada nesta rodada).
