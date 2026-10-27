> Atualização desta entrega: o texto original v1.1 abaixo foi preservado. A execução técnica prospectiva corrente segue o protocolo 1.3.1 em `../PROTOCOLO_R2.md`, com geração e avaliação por agentes distintos, sem aprovação humana presumida. Estado e resultados atuais estão no relatório 04 desta pasta. As declarações pré-experimentais do texto original retratam sua data; não anulam a execução nova nem ratificam decisões externas.

# ENTREGA 1 — Processo estruturado de análise e especificação de requisitos para geração de software por LLM

**Projeto-piloto:** Portal B2B — recorte UX/frontend. **Disciplina:** EDI. **Equipe:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade (grupo UX). **Versão do método:** 1.1. **Data:** 20/10/2026. **Status:** método especificado, ainda não validado experimentalmente.

## 1. Problema e finalidade

Requisitos registrados de maneira ambígua ou fragmentada são interpretados de formas diferentes por pessoas e LLMs, resultando em código funcionalmente incompleto. Nosso processo produz uma especificação padronizada em Markdown, verificável antes de gerar código e rastreável até testes, evidências e decisões. **A qualidade do documento é uma hipótese a ser testada, não uma garantia automática de 85%.**

A unidade principal de avaliação será uma **obrigação de comportamento da interface** identificada por ID, observável e testável. Documentos específicos do Portal B2B são exemplos do método; o modelo Markdown é genérico e pode ser preenchido para qualquer produto.

## 2. Entradas, saídas e responsáveis

**Entradas:** enunciado do professor, material de contexto/negócio, restrições do projeto, evidências visuais, dúvidas dos stakeholders, contrato da equipe de backend quando existir, versão da stack e limites de tempo.

**Saídas:** escopo congelado, lista de requisitos atômicos, Markdown preenchido, checklist de qualidade, matriz requisito→teste→evidência, prompt controlado para LLM e relatório de conformidade reproduzível.

| Papel | Responsabilidade | Aprovação |
|---|---|---|
| Dupla UX | Elicitar e especificar UX, prototipar, criar critérios e implementar/testar frontend | Aprova conteúdo UX e registra restrições |
| Professor/stakeholder | Esclarecer requisitos do enunciado e limites de escopo | Aprova decisões de negócio aplicáveis |
| Grupo de testes | Definir evidência independente, executar casos sem aceitar somente o parecer da IA | Assina o parecer de QA |
| Equipe backend | Definir e aprovar contratos de dados/integração, quando aplicável | Aprova integração e autorização |
| LLM/agente | Gerar software e testes com base na especificação congelada | Não pode homologar o próprio produto |

> Se a atividade for executada apenas com a dupla UX, declarar expressamente que a conformidade quantificada abrange **o recorte UX/frontend**. Não extrapolar o percentual ao backend, Kafka ou ao software integral.

## 3. Fluxo do processo (7 fases e gates)

```mermaid
flowchart LR
 A[1. Contexto e escopo] --> B[2. Elicitação e evidências]
 B --> C[3. Análise e negociação]
 C --> D[4. Especificação Markdown]
 D --> E{Gate de qualidade}
 E -- Reprova --> C
 E -- Aprova --> F[5. Baseline e execução da LLM]
 F --> G[6. Testes e medição]
 G --> H{Conformidade e críticos}
 H -- Abaixo do limite --> I[7. Análise e melhoria]
 I --> B
 H -- Satisfatório --> J[Entrega com evidências]
```

### Fase 1 — Definir contexto, responsabilidade e fronteiras (DOC-G0)

1. Reunir enunciado oficial, artefatos de UX, requisitos de origem e dependências externas.
2. Registrar quem usará, objetivo, funcionalidades internas e externas, interfaces com outras equipes, exclusões e pressupostos.
3. Decidir ambiente de implementação, navegador alvo, idioma, situação do repositório e disponibilidade da API.
4. Distinguir **demanda do professor**, **evidência observada**, **proposta da equipe** e **regra pendente**.
5. Saída: `ESCOPO_E_FONTES.md`, com cada afirmação ligada à fonte e seu estado.

**Gate DOC-G0:** o que será medido está delimitado, e lacunas relevantes têm dono/decisão. Não passar uma proposta para status obrigatório sem validação.

### Fase 2 — Elicitar comportamentos e cenários (DOC-G1)

Para cada persona: identificar tarefa, disparador, entradas, estados, saída desejada, obstáculos, recuperação de erros e restrições. Métodos: entrevista estruturada com stakeholder, análise das telas/diagramas, caminhada de cenário com usuário, observação de produto existente quando disponível. Os métodos **não utilizados** devem ser registrados como não realizados; não criar entrevistas fictícias.

Perguntas básicas: Quem pode executar a ação? Qual informação entra? O que muda? O que acontece se o dado é inválido, não existe, está carregando ou falha? Como o usuário volta, cancela ou tenta novamente? Como isso pode ser testado?

**Gate DOC-G1:** cada tela/jornada tem cenário normal + negativo + exceções pertinentes; cada dado de referência possui proveniência.

### Fase 3 — Analisar, decompor, priorizar e resolver conflitos (DOC-G2)

1. Separar requisitos **funcionais** (RF), **não funcionais** (RNF), **UX** e **integração/dados**.
2. Converter intenções vagas em obrigações observáveis. Ex.: "fácil de usar" → "formulário informa erros junto aos campos e preserva valores inseridos ao falhar".
3. Decompor requisitos compostos até que cada item possa receber nota independente 0, 0,5 ou 1.
4. Tratar contradições por decisão escrita; exemplos: data demonstrativa vs. atual, leilão reverso vs. simples comparação, cotação de frete anterior/posterior ao pedido.
5. Classificar `MUST/SHOULD/COULD/OUT`; registrar dependências e riscos.
6. Não incorporar detalhes da arquitetura de outras equipes como requisitos de UX sem contrato confirmado.

**Gate DOC-G2:** sem requisitos contraditórios no conjunto obrigatório; nenhum MUST permanece em estado `[VALIDAR]` sem decisão ou comportamento demonstrativo explicitamente aceito.

### Fase 4 — Redigir e revisar o artefato Markdown (DOC-G3)

Preencher o documento da Entrega 2 na ordem: cabeçalho e versão; escopo; personas; ambiente; RF/RNF; jornada; contratos; regras de dados; estados; design; critérios de aceite; exemplos; testes; exclusões. Cada ID deve ter:

- título e prioridade;
- evidência/fonte e status de aprovação;
- pré-condição e entrada;
- regra determinística;
- resultado verificável, inclusive ao ocorrer erro;
- critérios de aceite no padrão Dado/Quando/Então;
- caso(s) de teste e requisito(s) dependentes.

Fazer revisão em dois papéis: **autor** (redigiu) e **revisor** (encontra ambiguidade, inconsistência, lacunas, dependência circular e requisito não testável). Confrontar conteúdo com a fonte original, não apenas com a imagem gerada por IA.

**Gate DOC-G3:** checklist de qualidade aprovado; cada MUST está rastreado a pelo menos um teste; documento marcado com commit/hash e data; versão congelada para o experimento.

### Fase 5 — Gerar o software sob protocolo controlado (DOC-G4)

1. Registrar nome/versão exatos da LLM, modo, data, configuração disponível, ferramentas, ambiente, instruções fornecidas e commit inicial.
2. Entregar à IA apenas documentos previamente estabelecidos para essa rodada, imagens e dependências necessárias.
3. Usar o prompt versionado, impedir que o agente altere a especificação durante a rodada e exigir identificação de bloqueios em vez de suposições silenciosas.
4. Congelar código gerado no commit final. Salvar interações, comandos de teste e evidências de execução.
5. Se ocorrer correção manual, registrar; um resultado assistido por humano **não é** um resultado de geração autônoma pura.

**Gate DOC-G4:** artefato executável ou falha registrada. Falha de build conta como resultado insatisfatório, não se abandona uma rodada para selecionar outra melhor.

### Fase 6 — Testar e calcular conformidade (DOC-G5)

O grupo de testes executa casos definidos *antes de ver o resultado da implementação*. Cada item do inventário recebe `0` (não atende), `0.5` (atende parcialmente) ou `1` (atende por completo), com justificativa e evidência. Um requisito sem evidência de funcionamento recebe `0` quando a avaliação for concluída. Nenhum item pré-congelado pode ser removido do denominador porque a IA não o implementou.

**Métrica primária:** `C = (Σ pontuação_i / N) × 100`, com cada requisito elegível igualmente ponderado e `N` fixado na baseline. `C ≥ 85%` atende ao limiar **somente para o escopo avaliado**. Reportar também cobertura por tela, bloqueios críticos, taxa de aprovação dos testes automatizados e limitações da avaliação. Métrica e julgamento completo estão no arquivo `03_EXPERIMENTO/02_PROTOCOLO_E_METRICA.md`.

**Gate DOC-G5:** resultado válido requer total de N itens avaliados, evidências, versão/ambiente e revisão independente.

### Fase 7 — Interpretar, melhorar e repetir (DOC-G6)

Agrupar falhas por causa: requisito ambíguo, incompleto, contraditório, ausente, erro de interpretação da LLM, erro de código ou erro de ambiente. Revisar somente o que a evidência justificar, versionar o documento como `v1.1`, `v1.2` etc., e executar **nova rodada identificada**. Não misturar resultados de versões diferentes. Relatar todas as rodadas — inclusive as falhas — e distinguir exploração de confirmação da hipótese.

**Gate DOC-G6:** relatório inclui método, inventário congelado, execução, fórmula, evidências, resultado real, decisão sobre hipótese, ameaças à validade e próximos ajustes.

## 3.1 Entradas, responsáveis e saídas por fase

| Fase | Entrada | Responsável | Saída / gate |
|---|---|---|---|
| Contexto | Enunciado, fontes e limites | Dupla UX + professor | Escopo, fontes e decisões / DOC-G0 |
| Elicitação | Escopo e stakeholders | Dupla UX | Cenários, dados e dúvidas / DOC-G1 |
| Análise | Cenários e dúvidas | Autor + revisor UX | Requisitos classificados e conflitos resolvidos / DOC-G2 |
| Especificação | Requisitos candidatos | Dupla UX + QA | Markdown, rubrica e testes revisados / DOC-G3 |
| Geração | Baseline aprovada e contexto fixo | Operador da LLM | Código/commit ou falha registrada / DOC-G4 |
| Medição | Código e casos congelados | QA independente | Evidências, CSV e cálculo / DOC-G5 |
| Melhoria | Resultados e defeitos reais | Dupla UX + QA | Relatório e nova versão, quando necessária / DOC-G6 |

Esses papéis são funções do processo e podem ser adaptados em outro projeto. Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade são os integrantes do grupo UX; autor/revisor de cada conjunto devem ser registrados quando a revisão humana ocorrer. Não houve atribuição fictícia de assinatura individual.

## 4. Padrões mínimos de qualidade

| Propriedade | Pergunta de revisão | Critério de aprovação |
|---|---|---|
| Completo | Entradas, saídas, erros e estados estão descritos? | Nenhum MUST com campo essencial vazio |
| Consistente | Exemplo, fluxo, IDs e regras não se contradizem? | Zero conflito não resolvido |
| Claro | Duas pessoas interpretariam o mesmo comportamento? | Termos definidos ou exemplos |
| Verificável | É possível escrever um teste para cada MUST? | ≥ 1 teste por MUST |
| Rastreável | Há fonte, ID e evidência esperada? | 100% dos itens avaliados têm ID estável |
| Viável | Cabe no tempo e nas dependências disponibilizadas? | Dependências bloqueadoras explicitadas |
| Reprodutível | Outro grupo consegue repetir o experimento? | Ambiente, arquivos, comandos e versões registrados |

## 5. Gestão de mudanças e responsabilidades

Mudanças após a baseline exigem: solicitação, motivo, item afetado, análise de impacto, aprovação, nova versão e atualização dos testes. A baseline original permanece arquivada para comparação. O grupo de QA não aprova requisitos de negócio em nome do professor e o agente não cria critérios novos depois de visualizar o próprio desempenho.

## 6. Conexão com os quatro entregáveis exigidos

1. **Processo:** este arquivo é o roteiro de análise e validação, com fases e gates.
2. **Artefato:** `02_MODELO_PADRAO_REQUISITOS_LLM.md` é o modelo **reutilizável**.
3. **Instruções:** `03_GUIA_DE_PREENCHIMENTO.md` orienta o preenchimento, exemplos e aprovação.
4. **Relatório técnico:** `04_RELATORIO_TECNICO_EXPERIMENTO.md` é o relatório científico **pré-preparado**, que deverá receber dados reais; complementado pelo protocolo, matriz e script de cálculo.

**Situação nesta entrega:** método, modelo, instruções, estudo de caso e protocolo prontos. Código gerado, avaliação do grupo de testes, conformidade real e conclusão da hipótese permanecem **pendentes de execução**.

## Referências de fundamentação

Consultar `../06_APRESENTACAO/REFERENCIAS.md`. NASA SWE-050 fundamenta a necessidade de requisitos claros, verificáveis e rastreáveis; a adaptação de fases e gates é do método proposto para esta EDI.
