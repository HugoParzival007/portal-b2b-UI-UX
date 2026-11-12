# Projeto de referência: Sistema-MicServ-SD

Fonte: página inicial de <https://github.com/davicalvarenga/Sistema-MicServ-SD>, lida em 2026-11-12. **Evidência contextual de outro grupo**, não substitui enunciado nem contratos oficiais. O histórico Git desse repositório **não foi inspecionado** (NÃO VERIFICADO); a coluna "incrementos" abaixo vem do README, não dos commits.

## O que ele é
Microsserviços de Produtos e Fornecimentos do Portal B2B (backend). Kafka/Redpanda, PostgreSQL, JWT RS256 validado por JWKS do serviço de Autenticação (Equipe A), tópicos DLT.

## Práticas aproveitadas (metodologia)
| Prática dele | Adaptação aqui |
|---|---|
| README com integrantes, responsabilidades, situação atual, tecnologias, execução, estrutura | Novo [README](../../README.md) |
| `docs/` técnico vivo | [docs/](../README.md) |
| `entrega_grupo/` numerada 1–5 (processo, artefato, relatório, evidências, cenário real) | Mantido `entrega-academica/` existente, com [índice](../../entrega-academica/README.md) apontando as quatro entregas |
| Decisões como ADR com "evidência na implementação" | [REGISTRO_DECISOES](../decisoes/REGISTRO_DECISOES.md) |
| Divergências e pendências numeradas (P-26, issues) | [PENDENCIAS](../decisoes/PENDENCIAS.md) |
| Um teste por critério de aceite | Rastreabilidade requisito→teste em [MATRIZ_REQUISITOS](../requisitos/MATRIZ_REQUISITOS.md) |
| CI de testes | Proposto no Sprint 7 (não existe hoje) |

## Não aproveitado
Kafka, Redpanda, Docker, PostgreSQL, JWT/JWKS no frontend, arquitetura de serviços. Frontend não implementa backend.

## Diferenças em relação ao UX/UI
| | MicServ | Portal B2B UX/UI |
|---|---|---|
| Camada | Backend, eventos | Frontend demonstrativo, 7 telas |
| Auth | Valida JWT real | Nenhuma; seleção de perfil é demo |
| Dados | PostgreSQL | Fixtures em memória |
| Teste | Integração com BD | Domínio + navegador (Playwright/axe) |
| Aceite | Critérios por serviço | 66 critérios A/B de UX |

## Implicações para o frontend (PENDENTE DE CONFIRMAÇÃO com a turma)
- Quando houver auth real: token temporário emitido pelo serviço da Equipe A; autorização também no servidor; frontend só esconde/mostra.
- Papel administrativo: mencionado no enunciado da tarefa, **não localizado** em nenhum documento deste repositório. Não vira quarto perfil operacional por suposição.
- Cadastro de produtos por comprador/fornecedor e estoque por fornecimento pertencem a outros serviços; o frontend hoje só os simula (Fornecimentos).
