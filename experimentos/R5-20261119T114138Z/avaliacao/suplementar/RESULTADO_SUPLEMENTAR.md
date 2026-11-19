# R5 — verificação técnica suplementar dos 8 critérios (2026-11-19)

**Não é homologação humana nem altera a planilha A.** Três subagentes novos reexecutaram GLB-08/09/10/11 numa cópia de execução do produto (`execucao_produto/`, igual por hash ao congelado). A sessão principal revisou as evidências de DASH-01, DASH-03, NEG-03 e RAS-06 sem nova execução. Matriz: `MATRIZ_SUPLEMENTAR_8.csv`; brief: `BRIEF_SUPLEMENTAR.md`.

## Três números, separados
| Pontuação | Σ / 66 | C | Situação |
|---|---|---|---|
| Formal (planilha A) | 57 | 86,36% | Vigente; 8 critérios `NAO_COMPROVADO` |
| Técnica suplementar | 63 | 95,45% | Só se a inspeção técnica por IA for aceita no lugar da humana; **não somada à nota oficial** |
| Homologada | — | — | Não existe: nenhuma homologação humana registrada |

## Os 8 critérios
| ID | Crít. | A | B | Nota téc. | Base |
|---|---|---|---|---|---|
| UX-GLB-08 | — | PASSOU | NAO_COMPROVADO | 0 | Mensagens com texto; `role=alert`/`role=status` na árvore AX; dados preservados nos 6 fluxos. **Anúncio efetivo por leitor de tela não verificável** (NVDA ausente; Narrador sem captura) |
| UX-GLB-09 | **sim** | PASSOU | FALHOU | 0,5 | Teclado completo nas 7 rotas. B falha por D1: na revisita, o 1º Escape não fecha o aviso visível nem devolve o foco ao gatilho (traces de revisita) |
| UX-GLB-10 | **sim** | PASSOU | FALHOU | 0,5 | axe 0 violações em 18 estados; nomes, labels, erros associados e outline 3 px em todas as paradas. B falha: salto h1→h3 em `/fretes/entregas/FR-1084` |
| UX-GLB-11 | — | PASSOU | PASSOU | 1 | 21/21 cenários; **zoom nativo 200% provado** (perfil com `default_zoom_level`, `devicePixelRatio=2`, `innerWidth=640`, controle sem zoom = 1/1280); reflow 320 px 7/7 |
| UX-DASH-01 | — | PASSOU | PASSOU | 1 | Revisão de captura/DOM |
| UX-DASH-03 | — | PASSOU | PASSOU | 1 | Revisão de captura |
| UX-NEG-03 | — | PASSOU | PASSOU | 1 | Revisão de captura; ressalva de layout da etiqueta |
| UX-RAS-06 | — | PASSOU | PASSOU | 1 | Revisão de captura |

## D2 resolvido por evidência
Nos segmentos dd/mm/aaaa o contorno de 3 px do produto existe (`:focus-visible` true, 1442–4463 px de anel azul). Só na 4ª parada (botão interno do calendário do Chrome) o contorno do produto some e resta o anel do Chrome (19×19 px, 19:1). Não reprova A de GLB-10; é ressalva.

## Pontos metodológicos que decidem a leitura técnica
1. **GLB-10 B:** o texto de B é "**textos** atendem contraste QUAL-01, status texto/ícone, semântica de página/tabela **validada manualmente**". Contraste de texto passou (mín. 4,64:1). A borda dos campos (2,58:1) é componente, não texto: fora do texto de B (registrada como achado). A falha de B se apoia no salto h1→h3. Se o salto não for aceito como falha, B fica `NAO_COMPROVADO` (exige validação manual) e a nota técnica cai para **0**, um crítico com zero.
2. **GLB-09 B:** classificar o aviso duplicado como falha de B (não de A) segue o texto do inventário: A = alcance/ativação/sem armadilha (cumpridos); B = Escape fecha e devolve foco (falha na revisita).
3. **Quatro critérios revisados** (DASH-01, DASH-03, NEG-03, RAS-06) dependem de aceitar inspeção de captura por IA onde o método pede inspeção visual/manual.
4. Os 63 estão **exatamente** no limite: qualquer rebaixamento (item 1, ou um dos quatro do item 3) leva a ≤ 62 (93,94%).

## Críticos (13)
11 com nota formal 1. GLB-09 e GLB-10: formal 0 (pendentes de humano); técnica 0,5 cada (nenhum zero técnico, sob a ressalva do item 1).

## Limitações
Só Chrome 158 no Windows; avaliadores do mesmo modelo do gerador (independência parcial); sem leitor de tela; heurísticas de DOM para corte/sobreposição com revisão de capturas por amostra.
