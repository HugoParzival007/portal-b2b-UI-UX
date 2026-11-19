# Relatório técnico do experimento — rodada R5-20261119T114138Z

Portal B2B, recorte UX/UI. Grupo: Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. Disciplina EDI. Data: 2026-11-19.
Documento novo; o relatório histórico `entrega-academica/01_ENTREGAS_EDI/04_RELATORIO_TECNICO_EXPERIMENTO.md` (R2, 58/66) não foi alterado. **Resultado homologado (planilha C): 64,5/66 = 97,73%** (ver seção 9).

## 0. Introdução e problema de pesquisa
O Portal B2B é um sistema distribuído com três perfis (comprador, fornecedor, transportadora). Gateway, Kafka, bancos e autenticação são de outras equipes; o grupo UX/UI responde pela interface de sete telas, pela especificação de requisitos de UX e pela acessibilidade e responsividade.
**Problema:** uma especificação Markdown padronizada basta para que uma LLM gere, sem intervenção humana, um frontend conforme aos requisitos? O enunciado da disciplina pede demonstrar conformidade ≥ 85%.
**Objetivos:** (1) definir processo, modelo e guia de requisitos (entregas 1–3); (2) gerar o frontend por LLM a partir só desses insumos congelados; (3) medir a conformidade aos 66 critérios com avaliação automatizada e homologação humana; (4) registrar limitações e melhorias.

### Rodadas anteriores (contexto, sem comparação estatística)
| Rodada | Natureza | Nota |
|---|---|---|
| R1 | Execução técnica com agentes (v1.1); só a matriz de avaliação foi preparada | sem nota |
| R2 | Exploratória (modelo v1.1) | 58/66 = 87,88%, sem homologação humana |
| R3, R4 | Candidatas de desenvolvimento assistido | sem nota formal |
| `site/` | Frontend demonstrativo derivado da R4 (trilha A, assistido) | não entra no experimento |
| **R5** | **Geração autônoma a partir da especificação v1.2 congelada (trilha B)** | **este relatório** |

## 1. Hipótese e objetivo
**H1:** uma LLM que recebe apenas a especificação Markdown padronizada (modelo v1.2 preenchido) e seus anexos gera um frontend com conformidade C ≥ 85% aos 66 critérios do recorte UX/UI (exigência do enunciado). **Meta interna do projeto:** C ≥ 95% (63/66) sem nenhum dos 13 críticos com nota 0, com homologação humana dos critérios manuais.
**H0:** C < 85%.
Métrica: C = 100 × Σ notas / 66, pesos iguais; nota por critério 1 (A e B PASSOU), 0,5 (A PASSOU e B FALHOU), 0 (A FALHOU ou não comprovado). Uma rodada, sem teste estatístico (critérios não são amostras independentes).

## 2. Processo de análise de requisitos e artefatos
- Processo: `entrega-academica/01_ENTREGAS_EDI/01_PROCESSO_ANALISE_DE_REQUISITOS.md` (E1).
- Modelo Markdown v1.2 e guia de preenchimento v1.2: `02_MODELO_PADRAO_REQUISITOS_LLM_v1.2.md`, `03_GUIA_DE_PREENCHIMENTO_v1.2.md`. A v1.2 corrigiu, de forma prospectiva, defeitos da v1.1 (P-19) e passa no validador `validar_especificacao.py` (74 verificações, 0 falhas). Erros dos relatórios antigos: `ERRATA_E1_E4.md`.
- Especificação preenchida v1.2 com os 66 IDs (GLOBAL 12, DASH 7, FOR 8, DEM 8, NEG 8, PED 7, FRT 8, RAS 8; 13 críticos).
- Ratificação (critérios, pesos iguais, v1.2, regra de navegação 2): `RATIFICACAO_E_CONFIGURACAO.md`, registrada pela fala de Hugo; **assinatura de Eduardo pendente**. Professor: ausência de confirmação de fonte e recorte registrada (G2).

## 3. Insumos congelados
14 arquivos em `entrada/` (modelo, especificação, contrato `06_DECISOES_E_CONTRATOS_UX.md`, fixtures, inventário, casos e rubricas, 7 imagens, prompt). SHA-256 em `CONGELAMENTO.json` (texto normalizado para LF). Reconferidos antes e depois da geração e no empacotamento: 14/14 iguais.

## 4. Modelo e ambiente
Gerador: Claude Code (app desktop), `claude-opus-5-5`, esforço medium, modo de permissão auto; Windows 11 Pro 10.0.26300; Node v26.13.1; npm 11.16.0; Chrome 158.0.8127.37. Temperatura e parâmetros: não informados (não expostos pela ferramenta).

## 5. Geração autônoma
Sessão nova, sem histórico, em pasta fora do repositório (`C:\Projetos\R5-geracao-20261119T114138Z`), que continha só `entrada/`. Duração: 11:45:00 → 12:16:11 UTC (≈ 31 min de 120). Nenhuma intervenção humana. Auditoria da transcrição: 92 chamadas de ferramenta; 0 acessos a `site/`, R1–R4, avaliações ou web. Detalhes: `ENCERRAMENTO_GERACAO.md`.
**Ciclos internos (dentro do orçamento de 2):** primeira execução completa com unitários 21/21 e E2E 220/262; correção 1 levou o E2E a 259/262; correção 2 não alterou o resultado (259/262). Esses testes são do próprio gerador: auxiliares, não avaliação. Só o código final foi preservado; dos ciclos anteriores restam as saídas de teste (limitação).
Saída congelada: `geracao_inicial/` com `MANIFESTO_PRODUTO.json` (23 arquivos).

## 6. Avaliação inicial (formal, planilha A): 57/66 = 86,36%
Cinco subagentes novos executaram os 66 casos de teste com Playwright/Chrome e scripts próprios (`avaliacao/instrumentos/`). Os 8 critérios que o protocolo reserva a humanos foram registrados como `NAO_COMPROVADO` (nota 0), sem aprovação presumida.

| Categoria | GLB | DASH | FOR | DEM | NEG | PED | FRT | RAS | Total |
|---|---|---|---|---|---|---|---|---|---|
| Nota | 8/12 | 5/7 | 8/8 | 8/8 | 7/8 | 7/7 | 8/8 | 6/8 | **57/66** |

Único critério reprovado: UX-RAS-07 (A FALHOU por D1). 11 dos 13 críticos com nota 1; GLB-09 e GLB-10 com 0 por pendência humana.

## 7. Avaliação suplementar (técnica, não formal): 63/66 = 95,45%
Três subagentes novos reexecutaram GLB-08/09/10/11 com instrumentos novos. A sessão principal revisou as evidências de DASH-01, DASH-03, NEG-03 e RAS-06. Resultado: GLB-08 = 0 (anúncio por leitor de tela não verificável), GLB-09 = 0,5, GLB-10 = 0,5, GLB-11 = 1 (zoom nativo de 200% provado por `devicePixelRatio=2`), quatro revisados = 1. `avaliacao/suplementar/RESULTADO_SUPLEMENTAR.md`.

## 8. Defeitos
- **D1:** em `pages.js`, os listeners de clique são adicionados ao `#main-content`, que persiste entre telas, e nunca são removidos. Ao revisitar o dashboard ou o rastreamento, cada aviso abre N vezes, um por visita. Causa a reprovação de UX-RAS-07, a falha do B de GLB-09 e diálogos empilhados em GLB-02 (sem efeito na nota).
- **D2:** relatado pelo gerador como "campo de data sem contorno de foco". A evidência mostra o contorno de 3 px em todos os segmentos de dia, mês e ano. Só na parada do botão de calendário, que é interno ao Chrome, resta o anel do próprio navegador. Não reprova o núcleo de GLB-10; fica como ressalva.
- **Outros achados:**
  - salto de cabeçalho h1→h3 em `/fretes/entregas/FR-1084` (base da falha do B de GLB-10);
  - borda dos campos com contraste 2,58:1 (componente, fora do texto do B de GLB-10);
  - toasts que não somem e cobrem botões;
  - etiqueta de NEG-03 quebrada em 5 linhas;
  - título "(3)" exibido com a lista vazia.

## 9. Resultado e decisão sobre as hipóteses
| Leitura | Valor | Admissível pelo protocolo? |
|---|---|---|
| Formal conservadora (pré-homologação) | **57/66 = 86,36%** | Sim, como C provisório. Os 8 critérios manuais estão contados como 0 |
| Técnica suplementar | 63/66 = 95,45% | **Não** para a conclusão. O protocolo diz que "IA não substitui" nos critérios manuais (§6.3) e exige homologação humana para a meta interna (§2) |
| **Homologada (planilha C)** | **64,5/66 = 97,73%** | **Sim.** 58 notas da A + 8 manuais homologadas por Hugo e Eduardo |

- **Limiar do enunciado (85%):** atingido. Rejeita-se H0 (C = 97,73% ≥ 85%), dentro das limitações da seção 10.
- **Meta interna (95%):** **atingida** na planilha C (64,5 ≥ 63), sem nenhum crítico com nota 0 (GLB-09 = 0,5; os outros 12 = 1). Detalhes: `avaliacao/RESULTADO_C.md`.

**Atualização de 2026-11-19 (homologação humana):** Hugo declarou no chat que ele e Eduardo homologaram os 8 critérios manuais. Aprovaram A e B em sete; em GLB-09 confirmaram a falha de B na revisita (D1), nota 0,5. Hugo registrou também a confirmação de Eduardo à ratificação. O veredito veio como declaração resumida, sem ficha detalhada por critério (limitação registrada em `RESULTADO_C.md`).

**Divergência registrada, sem alterar o protocolo:** o pedido do projeto é usar a avaliação automatizada como conclusão, mas o protocolo da R5 (`12_PROTOCOLO_R5_PROPOSTA.md` §2, §6.3) exige pessoa nos critérios manuais. A proposta prospectiva para a R6 está em `13_PROTOCOLO_R6_PROPOSTA.md`.

## 10. Limitações e ameaças à validade
- **Independência:**
  - o gerador, os avaliadores e quem redigiu a v1.2 são o mesmo modelo;
  - a sessão avaliadora também preparou os insumos;
  - os subagentes podiam ler o código do produto;
  - por isso a independência é parcial.
- **Isolamento:** é por instrução, não por sistema de arquivos. Hooks globais de estilo, um hook de verificação e instruções de memória chegaram ao gerador; a influência deles não foi medida.
- **Construto:**
  - os 8 critérios manuais medem percepção humana e anúncio por leitor de tela, que a automação não captura;
  - a detecção de corte usa heurística de DOM;
  - as capturas foram revisadas por amostragem.
- **Externa:** testado em uma rodada, um navegador (Chrome 158 no Windows) e um domínio. Uma rodada não prova confiabilidade.
- **Preservação:** o código da primeira execução e dos ciclos intermediários não foi guardado.
- **Ratificação e protocolo:**
  - a confirmação de Eduardo foi registrada por declaração de Hugo, sem assinatura manuscrita;
  - a homologação veio como declaração resumida, sem ficha por critério;
  - o professor não confirmou fonte e recorte;
  - o protocolo R5 foi seguido, mas está registrado como proposta.

## 11. Rastreabilidade e reprodução
- `MATRIZ_RASTREABILIDADE_66_R5.csv`: uma linha por critério, com criticidade, caso de teste, rota, resultados formal e técnico, evidências, defeitos e estado da homologação.
- `avaliacao/MANIFESTO_AVALIACAO.json`: SHA-256 de 868 arquivos de avaliação.
- Pacote para auditoria independente: `R5_AUDITORIA_INDEPENDENTE_v2.zip`, em Downloads.
- Para executar o produto:
  - `cd geracao_inicial/produto` e depois `node server.js` (porta 4178, Node ≥ 22, sem dependências);
  - endereço: `http://127.0.0.1:4178/dashboard`.

## 12. Melhorias propostas para o processo e o artefato
1. **Especificação:**
   - exigir ciclo de vida de listeners e diálogos ("ao revisitar uma tela, nenhuma ação abre mais de um diálogo"), o que evita o D1;
   - exigir hierarquia de cabeçalhos sem saltos;
   - exigir contraste ≥ 3:1 para bordas de controles;
   - exigir que toasts sumam sozinhos ou possam ser dispensados sem cobrir ações.
2. **Protocolo:** guardar uma cópia do código a cada ciclo do gerador.
3. **Avaliação:**
   - instrumentos congelados antes da geração;
   - avaliador de outra família de modelo;
   - leitor de tela automatizável;
   - proposta R6.

## 13. Discussão
- A especificação v1.2 levou a LLM a um produto que passou em 57 dos 58 critérios automatizáveis na primeira avaliação. Os critérios de dados, fluxos e perfis (FOR, DEM, NEG, PED, FRT) ficaram com nota máxima.
- As perdas estão em comportamento que a especificação não descrevia de forma explícita: ciclo de vida de listeners ao revisitar telas (D1, que custou RAS-07 inteiro e metade de GLB-09). É uma lacuna da especificação, não um erro de interpretação, e vira requisito de qualidade na proposta v1.3.
- A leitura técnica por IA (95,45%) e a homologada (97,73%) divergem em dois critérios manuais: anúncio por leitor de tela (a IA não tinha leitor) e semântica de cabeçalhos (julgamento). Isso mostra por que o protocolo reserva esses critérios a pessoas.
- O resultado vale para esta rodada, este domínio e este modelo. Não prova que qualquer especificação no modelo gera ≥ 95%, nem que o modelo é superior a outro método.

## 14. Conclusão
Com a especificação Markdown v1.2 e seus anexos congelados, a LLM gerou de forma autônoma, em cerca de 31 minutos, um frontend com **C = 97,73%** (64,5/66) após homologação humana, sem crítico com nota 0. A hipótese H1 (C ≥ 85%) é aceita para esta rodada, e a meta interna de 95% foi atingida. As limitações da seção 10, principalmente a independência parcial do avaliador e o registro resumido da homologação, devem acompanhar qualquer citação deste número.
