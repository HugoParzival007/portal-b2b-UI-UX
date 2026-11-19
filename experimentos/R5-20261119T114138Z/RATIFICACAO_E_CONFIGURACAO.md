# R5-20261119T114138Z — ratificação, papéis e ambiente (registrados antes da geração)

Registrado em 2026-11-19 (UTC 11:41), antes de qualquer código da R5. Fonte de cada decisão: resposta do usuário Hugo Guilherme Vaz Mesquita no chat desta data, declarando falar pela dupla UX (Hugo e Eduardo Souza Andrade). A IA registra, não aprova: a autenticidade da aprovação de Eduardo depende de confirmação humana dele (ver Gate G1).

## Decisões ratificadas
| Item | Decisão | Texto da resposta |
|---|---|---|
| 66 critérios, rubrica A/B, 13 críticos | Ratificados sem mudança (`01_INVENTARIO_CRITERIOS.csv` v1.1) | "Sim, ratificamos tudo" |
| Pesos | Iguais (`10_PESOS_IGUAIS_1_0_0.json`); proposta críticos=2 **não** usada | idem |
| Modelo, guia e especificação v1.2 | Ratificados como insumos congelados | idem |
| Regra de navegação 2 (P-21, DEC-P-04) | Troca explícita de perfil vai à tela inicial do novo perfil | "Ir à tela inicial (v1.2)" |
| Gerador | Sessão Claude nova e isolada | "Sessão Claude isolada" |
| Avaliação | Claude avalia; Hugo e Eduardo também avaliam | "vc mesmo avalia pf, mas tmb eu é o eduardo vamos avaliar ok?" |

## Papéis (G4)
| Papel | Quem | Observação |
|---|---|---|
| Gerador | Sessão Claude Code nova, pasta `C:\Projetos\R5-geracao-20261119T114138Z\` (fora do repositório, sem Git, sem `site/` nem R1–R4) | Recebe só `entrada/` |
| Avaliador automatizado | Sessão Claude que preparou os insumos (não gera o código da R5) | **Limitação:** mesma família de modelo e mesmo fluxo que redigiu a v1.2; não é independente no sentido forte |
| Avaliadores humanos | Hugo Guilherme Vaz Mesquita; Eduardo Souza Andrade | Homologam os critérios manuais (UX-GLB-08..11, UX-DASH-01/03, UX-NEG-03, UX-RAS-06), com leitor de tela e zoom real; revisam as notas da IA |
| Corretor | Nenhum durante a R5 | Qualquer correção posterior é identificada como correção (não geração) e não altera a nota da R5 |

## Ambiente (G5)
- Gerador: Claude Code (app desktop, Windows 11 Pro 10.0.26300), modelo `claude-opus-5-5`; temperatura e demais parâmetros: não informado (não expostos pela ferramenta). Hooks e skills globais do usuário (estilo de resposta) ativos no ambiente: não informado se afetam o código.
- Runtimes: Node v26.13.1; Python 3.14.10. Navegador para avaliação: Chrome do sistema (versão registrada na avaliação).
- Repositório: `main` em `8c80ed2` com alterações locais sem commit (Sprints 2 e posteriores).
- Orçamento: 120 min, até 2 ciclos internos de teste/correção, 1 rodada.

## Congelamento (G6)
`CONGELAMENTO.json`: 14 arquivos em `entrada/` (modelo v1.2, especificação v1.2, contrato, fixtures, inventário, casos e rubricas, 7 imagens, prompt preenchido). Método único: SHA-256 dos bytes copiados, texto normalizado CRLF→LF, PNG byte a byte. A cópia do gerador foi conferida contra os mesmos hashes. `congelar_baseline.py` **não** foi usado: exige `fonte_ead_confirmada` e `recorte_ux_aceito` do professor (G2), que não existem; marcar `true` seria fabricar aprovação.

## Gates
| Gate | Estado |
|---|---|
| G1 ratificação pelo projeto | Registrada pela fala de Hugo pela dupla; **Eduardo deve confirmar** por escrito (assinatura abaixo) |
| G2 professor (fonte e recorte) | **Ausência de confirmação registrada** (permitido pelo protocolo). O usuário reenviou o texto do enunciado em 19/11; não é confirmação do professor |
| G3 insumos v1.2 iguais ao congelado | OK (validador 74/0 antes de copiar; hashes gravados) |
| G4 papéis distintos | OK, com a limitação do avaliador automatizado acima |
| G5 ambiente | OK (campos indisponíveis = "não informado") |
| G6 hash | OK (método próprio declarado; ver acima) |
| G7 homologação humana | Comprometida por Hugo e Eduardo; **data não definida** |

## Assinaturas humanas (preencher à mão)
- Hugo Guilherme Vaz Mesquita: ____________________ data: ________
- Eduardo Souza Andrade: ____________________ data: ________

**Registro de confirmação (2026-11-19, depois da avaliação):** Hugo declarou no chat que Eduardo confirmou a ratificação ("Sim, pode registrar") e que os dois fizeram a homologação humana. A IA registra a declaração, não assina por eles. As linhas acima continuam para assinatura manuscrita, se o professor exigir.
