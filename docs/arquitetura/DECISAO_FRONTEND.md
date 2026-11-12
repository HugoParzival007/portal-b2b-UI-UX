# Decisão: evoluir a R3/R4 ou construir app novo (Etapa 6)

Estado: **aplicada no Sprint 1** (`site/` criado da R4; ver [SPRINTS](../planejamento/SPRINTS.md)). A UI (`src/app.js`) ainda é um arquivo único; a divisão por tela vem nos Sprints 3–5.

## Fatos (verificados no código)
- R3/R4: SPA vanilla (`produto/app.js` ~72 KB, ~460 linhas densas, sem módulos de UI) + `domain.mjs` (regras puras, 37 testes) + `fixtures.json` + `perfis.mjs` (R4) + servidor estático. 7 telas, perfil demonstrativo, 0 dependências de produção.
- Testes que existem hoje: 41 unitários, regressão de navegador (94 verificações: axe, foco, Tab, layout 320/zoom400), avaliador de 29 grupos (R4: 29/29).
- Raiz do repositório: protótipo Vite de **nove vistas** (outra base visual; ver [README](../../README.md)). Não é a R3.
- Backend/auth da turma: contrato ausente (ver [INVENTARIO_FONTES](../INVENTARIO_FONTES.md)).

## Comparação
| Critério | A. Evoluir R3/R4 no lugar | B. App novo em `site/` reaproveitando domínio, fixtures e testes |
|---|---|---|
| Manutenção | `app.js` monolítico cresce | Módulos por tela/perfil desde o início |
| Complexidade | Baixa agora, alta ao somar dashboards | Média no início |
| Reaproveitamento | Total | `domain.mjs`, `fixtures.json`, `perfis.mjs`, testes e avaliador copiados |
| Risco de regressão | Baixo, mas legado e novo se misturam em `experimentos/` | Médio, mitigado pelos 94 + 29 grupos rodando contra `site/` |
| Contratos futuros | Serviços acoplados ao DOM | Camada `services/` (demo → HTTP) isolada |
| Testabilidade | Boa | Boa e mais fácil de apontar no GitHub (`site/`) |
| Três perfis | Possível | Possível, módulos por perfil |
| Evidência de bloqueio estrutural | **Nenhuma** | **Nenhuma** |

## Decisão proposta
**Não reescrever.** Sem evidência de limite estrutural, a reconstrução não se justifica. Adotar caminho intermediário:
1. `site/` nasce como **cópia** de `experimentos/R4-…/produto` (histórico intacto), mantendo o comportamento aprovado.
2. Extrair módulos aos poucos (shell, telas, serviços demo), sempre com os 94 + 29 grupos verdes antes de cada commit.
3. Sem framework novo: só se um sprint demonstrar benefício medido (DEC-TEC-01 já aponta React/TS/Vite apenas "se novo"; não exigido).
4. Camada `services/` demonstrativa com contrato explícito, pronta para trocar por HTTP quando o contrato da turma existir. Nenhuma integração falsa.
5. Seleção de perfil continua rotulada "demonstração, sem autenticação".

Revisão da decisão se aparecer prova de bloqueio (ex.: impossível testar uma tela sem reescrever). Registro: [DEC-S0-02](../decisoes/REGISTRO_DECISOES.md).

## Efeito sobre publicação
Vercel hoje aponta para a raiz (Vite). `site/` só vira alvo de deploy por decisão explícita e `vercel.json`/Root Directory próprios. **Não alterado.**
