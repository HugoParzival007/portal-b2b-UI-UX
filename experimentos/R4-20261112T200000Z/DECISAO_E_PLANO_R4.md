# R4 (candidata) — decisão arquitetural, perfis e plano

Data: 2026-11-12. Base: R3 (`../R3-20261112T180430Z/produto`, intacta). R2/R3 não alteradas. Sem commit/push/deploy. **Nenhum percentual atribuído.** R2 histórico 58/66 = 87,88%; R3 sem homologação.

## 1. Diagnóstico (R3)
- CONFIRMADO: SPA vanilla (`app.js` ~72 KB) + `domain.mjs` (regras puras, 37 testes) + `fixtures.json`; servidor estático read-only; sem backend, sem dependências de produção.
- CONFIRMADO: 7 telas NAV-01, cada uma com perfil dono. Seletor de perfil demonstrativo + "context gate" ao abrir tela de outro perfil. Menu mostra todas as entradas.
- CONFIRMADO: o enunciado (`R2/entrada/02_ESTUDO_DE_CASO_UX/05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX.md`) diz "Não medir backend, autenticação real". Login, cadastro, sessão e recuperação **não** são requisito. Perfil vem de NAV-01.
- CONFIRMADO: cobertura atual: Comprador (dashboard, demanda, negociação, pedido, entrega), Fornecedor (fornecimentos), Transportadora (solicitações/cotações de frete). Produtos, Empresas, histórico: fora do recorte.
- PROVÁVEL: `app.js` monolítico dificulta evolução, mas funciona, é testado e sustenta os 58 critérios.

## 2. Evoluir × reconstruir
| | Evoluir | Reconstruir |
|---|---|---|
| Risco aos 58 critérios | baixo (regressão de 94 checks existe) | alto |
| Custo | incremental | alto |
| Evidência de limite estrutural | nenhuma | nenhuma |

**DECISÃO: EVOLUIR**, em revisão isolada R4 (cópia da R3). Reconstrução rejeitada: sem prova de limitação estrutural. Modularização gradual, começando por `perfis.mjs`.

## 3. Perfis e matriz rota × permissão (demonstrativa, sem autorização real)
| Rota | Tela | Perfil dono | Outros perfis |
|---|---|---|---|
| /entrada (R4, extra) | Entrada demonstrativa | todos | — |
| /dashboard | Visão geral | Comprador | gate de troca de contexto |
| /demandas/nova | Nova demanda | Comprador | gate |
| /negociacoes/NG-2048 | Negociação | Comprador | gate |
| /pedidos/PD-4578 | Pedido | Comprador | gate |
| /fretes/entregas/FR-1084 | Entrega | Comprador | gate |
| /fornecimentos | Fornecimentos | Fornecedor | gate |
| /fretes/solicitacoes | Solicitações de frete | Transportadora | gate |

URL e estado do navegador **não** conferem privilégio real: é só contexto de demonstração.

## 4. Requisitos × hipóteses
- CONFIRMADO: 3 perfis, 7 telas, perfil demonstrativo, aviso "sem autenticação".
- NÃO VERIFICADO (hipótese, não exigida): login, cadastro, empresa do usuário, recuperação, dashboards próprios de Fornecedor e Transportadora, catálogo, histórico, atualização de status de frete.
- Extras fora da conformidade: `/entrada`, "Sair da demonstração", `perfis.mjs`.

## 5. Implementado (Fases A, B, parte de C)
- `produto/perfis.mjs`: fonte única de perfis, dono de rota, tela inicial, `canAccess`.
- `/entrada`: 3 botões "Entrar como …", texto "Isto não é login". Leva à tela inicial do perfil (Comprador→Visão geral, Fornecedor→Fornecimentos, Transportadora→Solicitações de frete).
- "Sair da demonstração" no menu lateral → `/entrada`. Não encerra sessão: não existe.
- Rótulos R3→R4. `/` e `/dashboard` seguem como antes.
- `tests/perfis.test.mjs` (4 testes).

Arquivos alterados vs R3: `produto/{perfis.mjs, app.js, server.mjs, index.html, styles.css, package.json, tests/perfis.test.mjs}`. `domain.mjs`, `fixtures.json` e testes de domínio idênticos.

## 6. Testes
| Suite | Resultado |
|---|---|
| `node --test "tests/*.test.mjs"` (37 domínio + 4 perfis) | 41/41 |
| `testes/r3-regressao.mjs` (axe, foco, Tab, layout 320/zoom400, conteúdo) contra R4 | **94/94**, 0 erros de console |
| Mesma suite, 1ª execução (botão Sair na topbar) | 80/94: 14 falhas de layout em 320 px e zoom 400. Botão movido ao menu lateral. Preservada em `avaliacao/*FALHA*` |
| Smoke no navegador (entrada → 3 perfis → sair; URL de outro perfil mostra gate) | OK (feito antes de mover o botão Sair; depois só a regressão rodou) |

| Avaliador R2 (29 grupos, `instrumentos/avaliador/navegador.r4.cjs`, único ajuste: rótulo "DEMONSTRAÇÃO R4") contra R4 | **29/29** (`avaliacao/avaliador-r2-contra-R4.stdout.txt`) |

**Não executado:** reavaliação dos 66; leitor de tela; zoom real.

## 7. Oito critérios
Sem mudança em relação a `R3/avaliacao/RELATORIO_R3.md`. Correções técnicas da R3 mantidas (regressão 94/94 na R4). **Todos aguardam homologação humana** (`ROTEIRO_HOMOLOGACAO_PERFIS_R4.md`). Nenhum declarado aprovado.

## 8. Riscos e pendências
- `/entrada` e o botão novo estão fora do instrumento; os 29 grupos R2 passam, mas não os exercitam.
- Menu ainda lista todas as telas a todos os perfis (UX-GLB-02 exige destinos abertos). Filtrar por perfil depende de decisão sobre esse critério.
- Fornecedor e Transportadora têm uma tela cada; dashboards próprios exigem confirmar requisito.
- Regressão depende de Playwright/axe fora do repositório (caminhos do R3).

## 9. Plano incremental
A ✔ · B ✔ (`perfis.mjs`) · C parcial (entrada/saída ✔; menu por perfil pendente) · D–F só se confirmados no enunciado · G fluxos compartilhados (pedido↔frete) · H a11y + 29 grupos R2 · I homologação humana e avaliação dos 66.

**Próxima etapa:** decidir com grupo/professor se dashboards de Fornecedor e Transportadora entram.
