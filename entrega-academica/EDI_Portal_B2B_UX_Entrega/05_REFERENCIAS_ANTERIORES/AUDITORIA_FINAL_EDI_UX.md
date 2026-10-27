> AUDITORIA HISTÓRICA DA VERSÃO ANTERIOR. Para situação após correções, consultar 06_APRESENTACAO/REGISTRO_DE_CORRECOES.md.

# AUDITORIA FINAL DA EDI — PORTAL B2B / UX

**Data:** 20/10/2026 (America/Sao_Paulo)  
**Objeto:** pacote `EDI_Portal_B2B_Entrega_Academica_Completa.zip`, versão documental 1.0, com referências UX v1.1.  
**Natureza:** auditoria acadêmica, documental e dos instrumentos de avaliação; sem implementação e sem alteração dos originais.  
**Parecer:** **DOCUMENTAÇÃO NECESSITA CORREÇÕES.**  
**Entrega final da EDI:** **NÃO satisfeita pelo pacote apresentado. Não há experimento executado nem evidência de conformidade ≥85%.**

## 1. Resumo executivo

O pacote contém uma base documental consistente para desenvolver a EDI: processo de análise, template Markdown reutilizável, guia de preenchimento, estudo de caso das sete telas, protocolo científico, inventário de avaliação, plano de testes e orientações ao QA. A distinção entre planejamento e execução é explicitamente respeitada nos documentos, inclusive na apresentação.

Isso não significa que a baseline esteja pronta. O estudo preenchido permanece candidato, contém decisões abertas e não reproduz integralmente o nível de detalhe exigido pelo próprio template. Há vínculos requisito→teste semanticamente incorretos, rubrica parcial insuficientemente operacionalizada e lacunas na cobertura dos comportamentos descritos nas referências. Os scripts têm proteções úteis, mas não certificam a integridade da baseline nem a existência das evidências.

A correção recomendada é pontual: consolidar decisões, detalhar os critérios problemáticos, corrigir a rastreabilidade, fixar o protocolo efetivo e tornar explícitas as limitações dos instrumentos. Não é necessário reescrever o projeto nem ampliar automaticamente o recorte para backend.

### 1.1 O que foi efetivamente encontrado

| Item | Constatação |
|---|---|
| Arquivos no pacote | 36 arquivos |
| Referências de interface | 7 PNGs presentes e inspecionados visualmente |
| Arquitetura original | PDF de uma página, inspecionado visualmente; descreve produto distribuído com frontend, microsserviços e Kafka |
| Enunciado EDI | Transcrição organizada fornecida pelo estudante; não é captura/exportação autenticada do EAD |
| Critérios candidatos | 66 IDs únicos, iguais no estudo, inventário e ficha em branco |
| Origem declarada dos critérios | 44 OBSERVADO e 22 PROPOSTO; nenhum desses rótulos comprova aprovação normativa |
| Critérios críticos | 13 |
| Cenários planejados | 34 FE internos + 20 HQA independentes = 54 |
| Ficha experimental | 66 linhas sem notas reais |
| Código do Portal B2B | Não incluído; o README declara que ainda não existe neste experimento |
| Baseline aprovada | Não incluída; aprovação e hash permanecem pendentes |
| Resultado experimental | Não mensurado |

**Não foi atribuído percentual de conformidade ao software.** As contagens acima são inventário documental; não são métricas de qualidade do produto.

### 1.2 Estado da entrega

| Dimensão | Estado comprovado no material |
|---|---|
| Documentação preparada | Sim, em versão pré-experimental, com correções necessárias |
| Implementação realizada | Não demonstrada; declarada pendente neste experimento |
| Testes do produto executados | Não demonstrados; os 54 cenários são planejamento |
| Experimento executado | Não |
| Resultados ≥85% comprovados | Não |
| Testes dos instrumentos nesta auditoria | Sim, apenas da calculadora e do congelador, com dados artificiais e arquivos temporários |
| Homologação independente | Não realizada |

### 1.3 Base de evidências e limites

Os caminhos deste relatório são relativos à pasta `EDI_Portal_B2B_UX_Entrega/` do ZIP. As abreviações abaixo identificam arquivos exatos:

| Sigla | Documento |
|---|---|
| LEIA | `00_LEIA_PRIMEIRO.md` |
| E0 | `01_ENTREGAS_EDI/00_ENUNCIADO_EDI_FORNECIDO.md` |
| E1 | `01_ENTREGAS_EDI/01_PROCESSO_ANALISE_DE_REQUISITOS.md` |
| E2 | `01_ENTREGAS_EDI/02_MODELO_PADRAO_REQUISITOS_LLM.md` |
| E3 | `01_ENTREGAS_EDI/03_GUIA_DE_PREENCHIMENTO.md` |
| E4 | `01_ENTREGAS_EDI/04_RELATORIO_TECNICO_EXPERIMENTO.md` |
| CASO | `02_ESTUDO_DE_CASO_UX/05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX.md` |
| INV | `03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv` |
| PROT | `03_EXPERIMENTO/02_PROTOCOLO_E_METRICA.md` |
| FICHA | `03_EXPERIMENTO/03_AVALIACAO_EM_BRANCO.csv` |
| QA | `03_EXPERIMENTO/04_INSTRUCOES_PARA_GRUPO_QA.md` |
| PROMPT | `04_AGENTES_E_SCRIPTS/PROMPT_EXECUCAO_LLM_UX.md` |
| CALC | `04_AGENTES_E_SCRIPTS/calcular_conformidade.py` |
| FREEZE | `04_AGENTES_E_SCRIPTS/congelar_baseline.py` |
| GERADOR | `04_AGENTES_E_SCRIPTS/gerar_inventario_e_modelo.py` |
| SPEC | `05_REFERENCIAS_ANTERIORES/Portal_B2B_Especificacao_UX_UI.md` |
| TESTES | `05_REFERENCIAS_ANTERIORES/PLANO_DE_TESTES.md` |
| MATRIZ | `05_REFERENCIAS_ANTERIORES/MATRIZ_DE_RASTREABILIDADE.md` |
| HANDOFF | `05_REFERENCIAS_ANTERIORES/HANDOFF_QA.md` |

Também foram examinados `05_REFERENCIAS_ANTERIORES/AGENTS.md`, `MODELO_DE_BUG.md` dessa mesma pasta, o roteiro de defesa, a matriz de atendimento e o dossiê de apresentação. O AGENTS é explicitamente um modelo para integração futura, não um arquivo que autorize implementação nesta auditoria.

As quatro entregas foram lidas; as referências extensas foram consultadas por seção e cruzadas com as sete imagens. O diagrama de arquitetura foi renderizado porque não contém texto extraível. Os PDFs de especificação e apresentação foram conferidos por extração textual nos pontos relevantes; não se afirma revisão tipográfica exaustiva de cada página nem equivalência binária entre PDF, DOCX e Markdown.

**EAD:** não houve acesso ao ambiente oficial da disciplina. Não foi identificada divergência material entre E0 e as exigências transcritas na solicitação atual. Isso confirma consistência entre duas transcrições disponíveis, não autenticidade perante o EAD. A captura original de requisitos do produto citada em LEIA e CASO continua ausente; o diagrama não a substitui.

**Preservação:** os 36 arquivos extraídos foram comparados byte a byte com as entradas do ZIP, sem diferenças. SHA-256 do ZIP:  
`b730d695fba57bd187536a9f2d0942f25db1eac316f76bd791056c32347ba520`.

A revisão contou com duas frentes auxiliares somente de leitura: entregas documentais e metodologia científica. As conclusões foram consolidadas com a inspeção de interfaces, referências e instrumentos. Skills ausentes neste ambiente não foram tratadas como instaladas; memória de outros projetos não foi usada como evidência.

## 2. Matriz de atendimento ao enunciado

Os estados abaixo avaliam a evidência atual. “ATENDIDA” em um documento significa que a exigência documental correspondente está descrita; não comprova aplicação ou eficácia experimental.

| Exigência | Estado | Evidência e limite |
|---|---|---|
| Desenvolver e descrever um processo de análise de requisitos | ATENDIDA | E1 descreve sete fases, papéis, gates, revisão e mudanças; eficácia ainda não testada |
| Produzir um modelo padronizado em Markdown a partir do processo | ATENDIDA | E2 apresenta estrutura reutilizável A–O e ligação explícita com E1 |
| Fornecer instruções de preenchimento | PARCIALMENTE ATENDIDA | E3 cobre A–O, revisão e exemplos; falta classificação uniforme de obrigatoriedade e o exemplo reutiliza ID com outro significado |
| Demonstrar que a especificação permite gerar software conforme | NÃO ATENDIDA | Não há geração experimental nem produto avaliado |
| Demonstrar conformidade ≥85% | NÃO ATENDIDA | FICHA vazia; E4 conserva resultados pendentes |
| Entregar relatório técnico de experimento executado | NÃO ATENDIDA | E4 é modelo/protocolo pré-experimental, não relatório de resultados |
| Definir critérios e métricas de conformidade | PARCIALMENTE ATENDIDA | Fórmula e N definidos; precisam de rubrica específica, cobertura e vínculos corretos |
| Aplicar teste de hipótese | PARCIALMENTE ATENDIDA | Hipóteses operacionais e decisão planejadas; execução ausente e regra de críticos divergente |
| Utilizar LLM para geração de código | NÃO ATENDIDA | PROMPT preparado; modelo, execução e commits pendentes |
| Analisar resultados e propor melhorias baseadas no experimento | NÃO ATENDIDA | Procedimento de melhoria existe; resultados reais ainda não existem |
| Estruturar requisitos funcionais, não funcionais e aceitação | PARCIALMENTE ATENDIDA | Template adequado; CASO reduz campos e mistura naturezas sem classificação por requisito |
| Engenharia de prompts e controle de contexto | PARCIALMENTE ATENDIDA | PROMPT define limites e gates; skills/memória/AGENTS efetivos não estão congelados |
| Testes e análise quantitativa | PARCIALMENTE ATENDIDA | Instrumentos preparados; testes do produto e avaliação quantitativa não executados |
| Aprendizagem baseada em projetos e problemas | PARCIALMENTE ATENDIDA | Caso e problema estão definidos; implementação e verificação prática permanecem pendentes |
| Aprendizagem colaborativa | PARCIALMENTE ATENDIDA | Dupla UX, QA e equipes externas têm papéis; não há identificação completa nem registros de participação/revisão |
| Experimentação prática e design iterativo | NÃO ATENDIDA | Rodadas e melhorias planejadas, sem registros de execução |
| Competências técnicas de requisitos e Markdown | ATENDIDA | Demonstradas na estrutura dos artefatos, sem inferir domínio individual dos alunos |
| Conformidade do pacote com o original do EAD | NÃO VERIFICÁVEL | Original do EAD não acessado |
| Aceitação docente do recorte UX como unidade dos 85% | NÃO VERIFICÁVEL | Documentos condicionam o recorte à aceitação; não há registro dessa decisão |
| Conformidade global do produto distribuído | NÃO VERIFICÁVEL | Não há baseline integral, código ou avaliação conjunta dos demais grupos |

**Distinção essencial:** o professor exige resultado final, enquanto o pacote declara corretamente uma preparação pré-experimental. A ausência da quarta entrega executada bloqueia a entrega final, sem tornar inúteis as entregas 1–3.

## 3. Avaliação das quatro entregas

### 3.1 Entrega 1 — Processo

**Avaliação:** estrutura documental atendida; aplicação não comprovada.

| Aspecto | Avaliação |
|---|---|
| Levantamento, stakeholders e elicitação | E1 seções 2–3 identifica papéis e propõe entrevistas, análise de telas e caminhada de cenário; impede inventar entrevistas |
| Análise, classificação e priorização | Fase 3 separa RF/RNF/UX/integração e MUST/SHOULD/COULD/OUT |
| Ambiguidades e conflitos | Exige decisões escritas e não permite MUST dependente de pendência não resolvida |
| Validação e revisão | Fase 4 prevê autor/revisor e gate de qualidade |
| Rastreabilidade | Exige requisito, origem, aceite, teste e evidência |
| Versões e mudanças | seção 5 exige análise de impacto, aprovação e nova baseline |
| Aprovação documental | G3 define critérios claros; CASO ainda não os cumpre |
| Entradas, atividades, responsáveis e saídas | Entradas/saídas e papéis estão em `2; atividades e gates por fase em `3. Não existe tabela única de entrada/dono/saída para cada fase, mas as relações são recuperáveis |
| Reutilização | Processo não depende dos sete PNGs; o Portal B2B é o piloto. Papéis UX/backend devem ser adaptados em outro domínio |
| Execução real | Não há atas, revisão assinada ou aprovação de gates; não presumir sua ocorrência |

Melhoria pequena recomendada: consolidar por fase a entrada, responsável e saída já descritos. Isso facilita a aplicação por outra equipe, mas não exige reinventar o processo.

### 3.2 Entrega 2 — Artefato Markdown

**Avaliação:** template genérico adequado como estrutura; instância preenchida parcialmente aderente.

E2 separa problema, fontes, escopo, perfis, ambiente, jornadas, requisitos, dados, UI, exceções, RNF, testes, regras à LLM e aprovação. O bloco de requisito oferece ID, tipo, prioridade, estado, fonte, perfil, componente, pré-condição, gatilho, regra, persistência, exceções, dependências e aceite. Regras de negócio podem ser documentadas nesses campos; um prefixo específico “RN” não é indispensável.

O modelo prevê exemplos válidos e inválidos, fluxos alternativos, erros, restrições e rastreabilidade. Distingue CONFIRMADO de OBSERVADO e PROPOSTO, o que é um ponto forte.

O CASO, porém, não é uma demonstração integral do preenchimento: os 66 blocos omitem vários campos previstos e repetem um Dado/Quando/Então genérico. As seções H e J–K são diretrizes breves, sem fixtures completas nem uma matriz de exceções por fluxo. Isso exige correção na instância, não reconstrução do template.

### 3.3 Entrega 3 — Instruções

**Avaliação:** parcialmente atendida.

O guia explica cada seção, apresenta formulação ruim versus verificável, define IDs, revisão por pares, tratamento de pendências, qualidade e baseline.

Faltam:

- classificação explícita dos campos obrigatórios, condicionais e opcionais;
- um exemplo integral que siga todos os campos essenciais do template;
- coerência do exemplo da seção 4: “CONFIRMADO” aparece junto de “a confirmar”, e UX-FRT-04 significa validação no guia, mas seleção de carga no inventário;
- alinhamento entre exemplos e IDs realmente usados.

O exemplo de validação é útil e verificável, mas não deve ensinar status ou identidade contraditórios.

### 3.4 Entrega 4 — Relatório experimental

**Avaliação:** protocolo parcialmente preparado; entrega final não atendida.

E4 contém pergunta, hipóteses, variáveis, instrumentos, proposta de três rodadas, coleta, fórmula, resultados a preencher, ameaças, limitações e anexos. Não há resultados fictícios apresentados como reais.

Ainda não foram realizados ou documentados:

1. aprovação do escopo e da baseline;
2. fechamento das decisões e rubricas;
3. identificação do modelo/configuração e contexto efetivos;
4. geração experimental do frontend;
5. registro dos commits e intervenções;
6. execução dos testes do produto;
7. avaliação independente completa;
8. cálculo baseado em evidências reais;
9. análise de falhas e melhoria experimental;
10. conclusão empírica e bibliografia final.

Completar campos com números simulados não resolveria a falta. A próxima etapa deve seguir um protocolo corrigido e congelado.

## 4. Avaliação específica do grupo UX e das sete interfaces

A responsabilidade UX está adequadamente delimitada: frontend, navegação, layout, estados, validações e demonstrações locais. Integração real, autorização de servidor, Kafka, banco, pagamentos e GPS não devem ser exigidos da dupla por inferência desta auditoria.

### 4.1 Comparação visual e textual

Todos os PNGs abaixo estão em `02_ESTUDO_DE_CASO_UX/`.

| Tela / arquivo | Correspondência encontrada | Divergências e decisões necessárias |
|---|---|---|
| Dashboard — `portal_b2b_01_dashboard.png` | CASO UX-DASH-01…07 cobre título, quatro KPIs, fluxo, negociações, fretes, atividades e nova demanda; SPEC seção 6 detalha estrutura | “Ver todas”, menus de linha, busca global e destinos de navegação não têm fechamento inequívoco no recorte; KPIs e variações precisam de base/intervalo de fixture. Atividade do pedido #4578 cita CampoFértil, mas a tela de pedido mostra AgroBrasil: se for o mesmo ID, harmonizar; se forem cenários independentes, explicitar |
| Fornecimentos — `portal_b2b_02_fornecimentos.png` | CASO UX-FOR-01…08 e SPEC seção 7 cobrem KPIs, tabela, busca/filtros, drawer e cinco campos obrigatórios | Header mostra Comprador com ação de publicar, enquanto a matriz proposta atribui publicação a Fornecedor. Há oito linhas e KPI de 28 ofertas; quantidades visíveis somam 6.900 t, enquanto KPI indica 12.450 t. Pode haver escopos diferentes, mas essa diferença precisa de definição, não de correção presumida |
| Demanda — `portal_b2b_03_demanda.png` | CASO UX-DEM-01…08 e SPEC seção 8 cobrem wizard, dados, única/recorrente, resumo e rascunho | Recorrência aparece na etapa 1, embora haja etapa 2 própria; SPEC já identifica o conflito. Falta decisão definitiva sobre distribuição, salto da etapa para demanda única, quantidade por ocorrência/total, frequência e persistência do rascunho. As etapas 2/3 não têm imagens próprias |
| Negociação — `portal_b2b_04_negociacao.png` | CASO UX-NEG-01…08 e SPEC seção 9 cobrem três propostas, preço/prazo, destaque, seleção e contraproposta | “Melhor custo-benefício” não tem regra de cálculo aprovada; CIF/FOB não permite inferir custo comparável. Definir seleção da proposta alvo, campos/limites da contraproposta, relógio e expiração. NG-2048 de 500 t/R$2,45 milhões não deve ser ligada automaticamente ao pedido ilustrado |
| Pedido — `portal_b2b_05_pedido.png` | CASO UX-PED-01…07 e SPEC seção 10 cobrem itens, timeline, fornecedor, entrega e total | O subtotal dos produtos é aritmeticamente consistente: 58.800 + 32.000 + 35.980 = 126.780; com frete de 8.200, total 134.980. Não foi detectado erro nessa soma. Como o frete também aparece na tabela, é necessário classificá-lo como serviço e somá-lo uma única vez. SPEC já alerta isso. Destino Sorriso no cartão e rota Sorriso→Santos do serviço precisam de interpretação aprovada |
| Fretes — `portal_b2b_06_fretes.png` | CASO UX-FRT-01…08 e SPEC seção 11 cobrem filtros, 12 cargas, seleção e cotação | Controle diz “Data de coleta (mais recente)”, mas linhas exibidas vão de 14/04 a 22/04 em ordem crescente. Definir ordenação correta. “Prazo estimado” ainda admite data ou dias na SPEC; decidir contrato. Limite de 500 caracteres está visível e descrito na referência, mas não explicitamente testado no inventário |
| Rastreamento — `portal_b2b_07_rastreamento.png` | CASO UX-RAS-01…08 e SPEC seção 12 cobrem entrega, mapa, eventos, carga, motorista, documentos e ocorrência | 68% e 4/5 são grandezas distintas; SPEC já orienta rotular rota versus etapas. Datas de setembro não se alinham automaticamente às telas de abril. Texto “em tempo real” requer substituição/qualificação no demo. Definir mock de ocorrência, fallback do mapa, última atualização e documentos sem envio a contatos reais |

As inconsistências reconhecidas em SPEC seções 8.2 e 21 não são descobertas inéditas desta auditoria: a lacuna é sua resolução aprovada e materialização na baseline. Também não se deve ligar registros apenas por compartilhar empresa, produto ou rota.

### 4.2 Design system, responsividade e acessibilidade

A SPEC seções 5, 16 e 17 contém cores propostas, tipografia, espaçamento, grids, componentes, estados, foco, labels, semântica, modais e orientações por dispositivo. O CASO seção I simplifica isso a sugestões de identidade, deixando valores exatos a decidir.

Consequências:

- A direção visual é suficiente para orientar um protótipo exploratório.
- Para avaliação reproduzível, é necessário declarar quais tokens e diferenças visuais são obrigatórios, tolerados ou apenas ilustrativos.
- O inventário mede teclado e labels/foco, mas não assegura, por si, toda a meta de acessibilidade descrita na SPEC.
- Não há interface executável para verificar DOM, contraste real, leitores de tela, foco, zoom ou comportamento responsivo. As imagens não comprovam esses aspectos.
- O CASO adota 1440×900, 768×1024 e 390×844; TESTES inclui 375×812, 390×844, 768×1024, 1280×800 e 1536×864; a SPEC também menciona reflow em 320 CSS px. Podem ser conjuntos complementares, mas falta declarar qual é obrigatório para a pontuação.

### 4.3 Estados e dados

Loading, empty, erro, retry e sucesso estão previstos nos critérios globais e nas referências. Falta tornar determinísticos os estados por fluxo: como injetar a falha, qual dado permanece, qual ação fica bloqueada e qual resultado confirma recuperação.

As fixtures ainda não são um conjunto de dados aprovado. CASO seção H determina IDs estáveis, precisão monetária, atrasos/erros e dados fictícios, mas não fornece exemplos completos. A escolha de cenários conectados versus independentes e o relógio de referência precisam preceder a geração experimental.

**Resposta à pergunta prática:** um agente consegue construir uma aproximação visual com esse material, mas ainda precisaria decidir arbitrariamente comportamentos relevantes para completar o frontend e ser avaliado de forma uniforme.

## 5. Avaliação da preparação para LLM

**Pontos positivos:**

- PROMPT proíbe alterar a baseline para elevar a nota e proíbe preencher a avaliação do QA.
- Exige elementos interativos, dados coerentes, mocks declarados, testes e evidências.
- Prevê leitura de AGENTS vigente, busca direcionada e preservação da stack existente.
- Impede declarar homologação com base somente nos testes internos.
- Gate de início bloqueia geração experimental sem aprovação.

**Pendências:**

| Tema | Problema e consequência |
|---|---|
| Autoridade dos documentos | O prompt inclui template, CASO, inventário e SPEC anterior; falta uma lista explícita das seções antigas incorporadas como normativas versus referências |
| Instruções externas | Skills, memória e AGENTS efetivos podem mudar o comportamento mesmo com o mesmo prompt |
| Dependências do pacote | Caminhos históricos `assets/`, `docs/`, `specs/` e `data/` não correspondem integralmente aos arquivos presentes |
| Decisões de interação | Persistência, navegação, ranking, prazos e cenários ainda dependem de escolha humana |
| Orçamento experimental | Não estão fixados número de execuções, tempo, limite de correções e ponto de captura do resultado |
| Nomenclatura de gates | G0–G6 do processo acadêmico e G0–G6 da implementação têm significados diferentes; citar “G3” isoladamente pode ser ambíguo |

Correção mínima: um registro curto de baseline e protocolo efetivo, com hierarquia de fontes, decisões, contexto carregado e condições de término. Não é necessário acrescentar novas tecnologias.

## 6. Avaliação da metodologia científica

### 6.1 Elementos presentes e faltantes

| Elemento | Estado | Fundamentação |
|---|---|---|
| Problema de pesquisa | ATENDIDA | E4 seções 1–2 delimita geração de frontend conforme a especificação |
| H0/H1 | PARCIALMENTE ATENDIDA | Complementares para decisão operacional; regra de críticos diverge entre `3 e `8 |
| Objetivo e escopo | ATENDIDA como descrição | Recorte UX explícito; aceitação docente ainda não demonstrada |
| Variáveis | PARCIALMENTE ATENDIDA | Resultado e controles definidos; especificação é fator fixo no desenho proposto |
| Ambiente, modelo e versão | NÃO ATENDIDA como registro concreto | Campos pendentes, apropriados a um protocolo ainda não executado |
| Prompt | PARCIALMENTE ATENDIDA | Arquivo existe; prompt efetivo e instruções auxiliares não estão congelados |
| Requisitos congelados | NÃO ATENDIDA | CASO é candidato, sem aprovação nem manifesto |
| Método de geração | PARCIALMENTE ATENDIDA | Etapas existem; orçamento, intervenções e término precisam ser fechados |
| Número de execuções e justificativa | PARCIALMENTE ATENDIDA | E4 recomenda três; PROT torna R2/R3 opcionais; não há decisão final |
| Métrica e coleta | PARCIALMENTE ATENDIDA | Fórmula correta; rubrica e cobertura insuficientes |
| Testes, evidências e resultados reais | NÃO ATENDIDA | Não produzidos |
| Reprodutibilidade | PARCIALMENTE ATENDIDA | Anexos e hashes planejados; freeze parcial e contexto externo aberto |
| Ameaças à validade | ATENDIDA como planejamento | E4 seção 11 e PROT abordam vieses, dependência, generalização e contaminação |
| Interpretação e conclusão | NÃO ATENDIDA como resultado | Modelos honestamente vazios |
| Referências metodológicas | PARCIALMENTE ATENDIDA | Normas e princípios citados; bibliografia final pendente |

### 6.2 O que não é necessário inventar ou exigir

A hipótese está formulada como verificação operacional do censo de critérios. A ausência de p-valor não invalida automaticamente esse desenho. Não seria correto transformar os 66 critérios dependentes entre si em 66 repetições estatísticas independentes.

Três rodadas são recomendação do pacote, não obrigação identificada no enunciado transcrito. Uma rodada pode demonstrar o resultado daquela rodada, com limitações explícitas. Não demonstra confiabilidade universal do método.

Não há grupo de comparação capaz de provar que o template é melhor que uma especificação não estruturada. O estudo pode testar viabilidade/atendimento do limiar; alegações causais de superioridade exigiriam outro desenho, que não deve ser acrescentado sem necessidade.

### 6.3 Decisões que devem anteceder a primeira execução

Definir número de rodadas, justificativa, ambiente, modelo, ferramentas, contexto, duração, limite de intervenções humanas e momento de congelamento do código entregue ao QA.

Distinguir:

- **replicação independente:** parte do mesmo estado inicial, sem feedback/código de outra rodada;
- **correção do mesmo produto:** gera novo commit e reteste identificado;
- **melhoria da especificação:** cria nova baseline e nova rodada.

Essas categorias estão conceitualmente presentes, mas precisam virar condições operacionais documentadas.

## 7. Avaliação da medição de 85%

### 7.1 Integridade e distribuição do inventário

| Categoria | Critérios |
|---|---:|
| GLOBAL | 12 |
| DASH | 7 |
| FOR | 8 |
| DEM | 8 |
| NEG | 8 |
| PED | 7 |
| FRT | 8 |
| RAS | 8 |
| **Total** | **66** |

Verificações realizadas:

- 66 IDs únicos e não vazios;
- conjunto de IDs idêntico em INV, CASO e FICHA;
- todos os `teste_base` citados existem no plano de 54 cenários;
- nenhum `resultado_esperado` exatamente duplicado;
- 13 itens marcados CRITICO;
- a existência de IDs válidos não implica correspondência semântica correta.

Há sobreposição potencial, não duplicação automática: feedback global versus publicação/cotação específica; consistência global de fixtures versus total financeiro. Essas combinações podem ser legítimas se avaliarem obrigações distintas. A rubrica deve explicar essa distinção para evitar peso involuntário do mesmo resultado.

Também há diferenças grandes de granularidade: “Título e apresentação” ocupa um ponto; “Layout em três resoluções” engloba sete telas em três tamanhos e também ocupa um ponto. Pesos iguais são permitidos, mas exigem justificativa e decomposição/rubrica coerente antes da baseline.

### 7.2 Fórmula

A fórmula implementada é:

`C = 100 × (soma das notas) / N`, com `nota ∈ {0; 0,5; 1}`.

O script calcula N a partir do inventário fornecido, soma as notas e compara o valor não arredondado a 85. A aritmética central está correta. A saída exibe quatro casas, enquanto o protocolo pede duas para apresentação; essa diferença é editorial e não altera a decisão.

**Propriedade matemática do inventário atual, não resultado do produto:** com N=66 e passos de meio ponto, 56 pontos representam aproximadamente 84,8485%; o primeiro total possível acima do limiar é 56,5 pontos, aproximadamente 85,6061%. Não se pode arredondar 56/66 para declarar atendimento.

### 7.3 Rubrica, cobertura e críticos

A escala geral está documentada, mas “parte atendida” não especifica quais partes ou tolerâncias determinam 0,5. É preciso congelar critérios por ID, especialmente nos itens compostos e visuais.

Não se deve acrescentar automaticamente toda a SPEC antiga ao denominador. Deve-se decidir, antes da geração, quais obrigações são aprovadas, propostas ou excluídas. Exemplos hoje sem cobertura pontuada inequívoca incluem:

- validação de quantidade não positiva na demanda;
- contraste, zoom/reflow, redução de movimento e detalhes de foco modal;
- comportamento de perfis simulados;
- limite de 500 caracteres da cotação;
- fallback textual de mapa e sinalização temporal;
- regra de ranking de propostas e prevenção de envio duplicado;
- ações dos menus e destinos fora das sete telas.

Parte disso está em testes/referências, mas não aparece como obrigação autônoma ou subaceite explícito no inventário. Não é lícito presumir que um teste executado já inclua esses comportamentos na pontuação.

O protocolo impede prontidão com crítico=0; não exige crítico=1. Portanto, aceitar 0,5 em crítico não é, por si só, erro de implementação da calculadora. A equipe deve decidir antecipadamente se a barreira atual é suficiente para os comportamentos críticos que aprovar.

### 7.4 Casos não avaliados

A ficha em branco é rejeitada pelo script, corretamente. Ao encerrar uma avaliação real, o protocolo permite nota 0 para ausência de comprovação, sem excluir o item do denominador.

É necessário distinguir “não avaliado porque a rodada ainda não começou” de “avaliado e sem evidência suficiente ao final”. Preencher zeros em uma ficha não transforma planejamento em experimento. Neste pacote, nenhum percentual do software deve ser calculado.

### 7.5 Verificação dos scripts nesta auditoria

Foram usados Python com geração de bytecode desativada, dados artificiais e diretórios temporários. Nenhum frontend foi implementado, nenhuma nota oficial foi preenchida e nenhuma baseline de produção foi aprovada.

| Verificação | Resultado observado | Interpretação |
|---|---|---|
| `python3 -m unittest discover -s …/04_AGENTES_E_SCRIPTS -p testar_calculadora.py -v` | 6 testes passaram | Verifica casos básicos da calculadora, não o Portal B2B |
| CALC com INV e FICHA reais, sem `--saida` | Exit 2; nota ausente de UX-GLB-01 | Barreira de ficha incompleta funciona |
| ID duplicado ou extra na avaliação sintética | Rejeitado | Integridade de IDs protegida |
| Nota 0,7, avaliador vazio, observação vazia ou evidência positiva vazia | Rejeitado | Validação de campos funciona |
| Evidência `arquivo-que-nao-existe.png`, com notas positivas sintéticas | Aceita; `apto_para_homologacao=true` | Verifica preenchimento textual, não existência/conteúdo da prova |
| Total sintético acima do limiar e um crítico=0 | Limiar verdadeiro; prontidão falsa | Separação aritmética e barreira funciona no código |
| FREEZE sobre cópia temporária apenas dos três documentos, sem PNGs | Exit 0; manifesto com três arquivos | Ausência das sete imagens não é detectada |
| Repetir FREEZE com o mesmo arquivo de saída | Exit 1 | Proteção contra sobrescrita do manifesto funciona |

As provas sintéticas não são resultados científicos do produto e não integram o inventário oficial.

**Limites adicionais confirmados por leitura:**

- CALC registra o hash do arquivo recebido, mas não o compara a um manifesto aprovado. Dois CSVs reduzidos e consistentes entre si não seriam detectados como redução indevida da baseline.
- A independência do avaliador não é verificada pelo texto do nome; depende de designação/assinatura e processo humano.
- FREEZE inclui apenas CASO, INV, PROMPT e PNGs encontrados por glob. Não cobre todos os documentos normativos, rubrica, contexto, scripts, fixtures e ambiente.
- FREEZE não aprova decisões: o próprio aviso informa que a aprovação humana exige evidência externa.
- GERADOR regrava inventário, ficha em branco e CASO diretamente, sem proteção de baseline. Não foi executado.
- `gerar_dossie_docx.py` regrava o DOCX de apresentação. Não foi executado.
- Os runners `validar-ux.sh` e `validar-ux.ps1` são mencionados, mas não estão no ZIP. Seu comportamento seguro é **NÃO VERIFICÁVEL**, não “aprovado”.

### 7.6 Recorte UX versus produto global

**A — UX:** ainda não mensurado. O inventário pode servir após correção e aprovação.

**B — Produto global:** não mensurado e não coberto por este inventário. O diagrama inclui serviços e integrações fora da responsabilidade da dupla. Um eventual resultado UX não deve ser transferido ao sistema integral nem combinado por média simples de percentuais de grupos com denominadores diferentes.

Se o professor exigir medição global, será necessário um inventário conjunto e uma regra aprovada para integração dos resultados, sob responsabilidade das equipes pertinentes.

## 8. Avaliação da estratégia de testes e handoff

### 8.1 Separação de responsabilidades

| Camada | Planejamento encontrado | Estado |
|---|---|---|
| Unitários e componentes | Responsabilidade DEV/UX; schemas, valores, formulários | Planejados |
| E2E e regressão visual | DEV implementa/executa; QA pode repetir | Planejados |
| Usabilidade/exploratório | QA independente; HQA-20 com usuário não desenvolvedor | Planejado, sem resultados |
| Acessibilidade | Automação e revisão manual; teclado/foco/zoom/contraste | Planejada; cobertura pontuada precisa ser fechada |
| Responsividade | Múltiplos viewports, screenshots e interação | Planejada; matriz normativa divergente |
| Integração frontend com mocks | Contratos e erros simulados | Planejada, sem fixtures executáveis incluídas |
| Backend e integração real | Responsabilidade externa; não declarados validados pela UX | Corretamente delimitados |
| Defeitos e reteste | MODELO_DE_BUG e HQA-19 registram versão, prova, correção e regressão | Modelo adequado, não preenchido |

Há testes positivos, negativos, recuperação e regressão. TESTES seções 7–9 e SPEC seção 33 definem entrada/saída, falhas e reteste. HANDOFF é claramente um modelo não preenchido; não é parecer de QA.

### 8.2 Rastreabilidade incorreta: exemplos confirmados

| Requisito | Vínculo atual | O que o caso realmente verifica | Correção mínima candidata |
|---|---|---|---|
| UX-GLB-03 — busca contextual | FE-X-06 | Integridade de fixtures | Associar casos de busca/filtros e distinguir busca global |
| UX-FOR-03 — filtrar | FE-02-02 | Quantidade/preço inválidos | FE-02-03 trata filtros; complementar condições |
| UX-FOR-06 — validar publicação | FE-02-04 | Drawer acessível | FE-02-02 trata quantidade/preço |
| UX-FOR-07 — publicação válida | HQA-03 | Filtro sem resultados | HQA-02 trata cadastro |
| UX-DEM-05 — datas | FE-03-04 | Quantidade zero/inválida | FE-03-03 e HQA-05 tratam datas |
| UX-DEM-08 — revisão/conclusão | HQA-06 | Erro sem perda de dados | HQA-04 cobre jornada pontual; acrescentar recorrente |
| UX-NEG-04 — ordenação | FE-04-02 | Seleção única de fornecedor | FE-04-01 trata ordenação |
| UX-NEG-07 — seleção | FE-04-04 | Contraproposta inválida | FE-04-02 trata seleção |
| UX-PED-06 — histórico | FE-05-03 | Documento não real | FE-05-02 trata timeline |
| UX-FRT-07 — cotação válida | HQA-12 | Cotação inválida | FE-06-02/HQA-11 cobrem envio válido |
| UX-RAS-08 — ocorrência | HQA-14 | Última atualização do tracking | Criar caso específico aprovado |

Esses ajustes são sugestões de associação, não afirmação de cobertura completa dos casos existentes. O “teste inicial a estender” declarado no CASO reconhece a incompletude, mas não corrige o significado errado do vínculo.

A MATRIZ anterior agrupa UX-01…UX-07 e GLOBAL, sem detalhar os 66 IDs novos. O INV referencia 42 dos 54 casos; os outros 12 não aparecem como `teste_base`, incluindo HQA-09, HQA-13 e HQA-17. Isso não prova que sejam dispensados pelo plano, mas confirma que a ponte entre os dois instrumentos está incompleta.

### 8.3 Handoff mínimo para uma rodada válida

Deve conter release/commit, baseline e hashes verificados, ambiente, comandos efetivamente executados, fixtures/relógio, matriz de cobertura por ID, resultados internos, defeitos conhecidos e limites do demo. QA recebe a aplicação e evidências, aplica a rubrica e assina seu próprio parecer.

Critérios de entrada e saída devem separar: aptidão para iniciar QA, conformidade numérica, bloqueios críticos e homologação humana. Reteste não apaga a avaliação inicial.

## 9. Lista priorizada de problemas

**P0:** impede a entrega final ou invalida a medição.  
**P1:** compromete implementação, conformidade ou reprodução.  
**P2:** melhoria relevante, sem inviabilizar isoladamente o conjunto.  
**P3:** ajuste editorial ou recomendação opcional.

O P0 abaixo refere-se à conclusão da EDI, não a uma acusação de falsificação: o pacote é transparente sobre seu estágio.

### EDI-A01 — P0 — Ausência do experimento e da evidência ≥85%

- **Exigência:** geração por LLM, experimentação prática e entrega 4 com resultado comprovado.
- **Documento/seção:** LEIA, “Antes da aplicação”; E4, status e seções 9–10; FICHA.
- **Evidência:** experimento declarado não executado; resultados e conclusão pendentes; CSV sem notas.
- **Problema:** o conjunto não constitui entrega final completa.
- **Risco:** entregar protocolo como se fosse relatório de experimento.
- **Correção mínima:** após resolver bloqueios pré-experimentais, gerar software e executar avaliação real; preservar falhas e preencher E4 com resultados.
- **Verificação:** código/commit, registro de execução, CSV completo, evidências por ID, cálculo reproduzível e parecer independente. Se não atingir o limiar, registrar e realizar melhoria identificada; não fabricar aprovação.

### EDI-A02 — P1 — Autoridade das fontes e aceitação do recorte pendentes

- **Exigência:** análise de requisitos e conformidade com o enunciado oficial.
- **Documento/seção:** E0, abertura; LEIA, pendências e último parágrafo; CASO seções B e O.
- **Evidência:** fonte original do produto pendente; recorte UX condicionado à aceitação; aprovadores/hash vazios.
- **Problema:** não se comprova que o professor aceitou essa unidade de avaliação nem aprovou as regras candidatas.
- **Risco:** medir corretamente um recorte que não atende à entrega esperada.
- **Correção mínima:** obter enunciado/fonte original ou registrar formalmente a fonte substituta aceita; confirmar recorte e responsáveis, sem presumir expansão para backend.
- **Verificação:** registro de decisão com fonte, data, responsável, limites e documentos aprovados.

### EDI-A03 — P1 — Estudo preenchido não atende ao próprio contrato de especificação

- **Exigência:** artefato apto à LLM e critérios verificáveis.
- **Documento/seção:** E1, Fase 4, linhas 75–87; E2 seção G; CASO seção G, por exemplo linhas 50–68.
- **Evidência:** repetição de “quando o usuário aciona os controles associados”; pré-condições, entradas, dependências e resultados específicos ausentes em vários blocos.
- **Problema:** o texto genérico não define um procedimento de teste específico nem substitui os campos do modelo.
- **Risco:** decisões arbitrárias da LLM e avaliações inconsistentes.
- **Correção mínima:** preencher os campos essenciais dos requisitos que precisam deles; remover texto repetitivo sem valor e escrever aceites específicos.
- **Verificação:** revisor consegue derivar caso válido, inválido e resultado esperado de cada MUST sem perguntar ao autor.

### EDI-A04 — P1 — Rubrica 0/0,5/1 insuficiente para itens compostos

- **Exigência:** critérios objetivos, análise quantitativa e teste de hipótese.
- **Documento/seção:** PROT, “Critérios de pontuação”; E4 seção 8; CASO UX-GLB-10/11.
- **Evidência:** meia nota significa apenas “parte demonstrada”; um ID pode abranger sete telas e três resoluções.
- **Problema:** faltam condições específicas para atribuição das três notas.
- **Risco:** variações de julgamento alteram o atendimento do limiar.
- **Correção mínima:** congelar subaceites/tolerâncias e condições de 0/0,5/1 por ID; decompor somente onde necessário, antes da geração.
- **Verificação:** dois avaliadores aplicam a rubrica a exemplos completos/parciais/falhos e obtêm decisões justificáveis iguais.

### EDI-A05 — P1 — Ligações requisito→teste semanticamente erradas

- **Exigência:** rastreabilidade, testes e evidência objetiva.
- **Documento/seção:** INV, coluna `teste_base`; CASO, “Caso inicial de teste”; TESTES seções 5–6.
- **Evidência:** UX-FOR-03→FE-02-02, UX-DEM-05→FE-03-04 e UX-FRT-07→HQA-12, entre outros exemplos da seção 8.2.
- **Problema:** os IDs existem, mas verificam comportamentos diferentes.
- **Risco:** aceitar evidência irrelevante como cobertura.
- **Correção mínima:** revisar associações por conteúdo; admitir múltiplos testes por critério e complementar casos ausentes.
- **Verificação:** matriz por ID identifica passos, resultado e evidência que de fato demonstram aquele critério.

### EDI-A06 — P1 — Fronteira normativa e cobertura incompletas

- **Exigência:** avaliar requisitos relevantes sem seleção oportunista.
- **Documento/seção:** INV; PROMPT, fontes obrigatórias; SPEC seções 5, 8, 11–12 e 17; CASO seções G e L.
- **Evidência:** referências descrevem comportamentos sem cobertura inequívoca no inventário; 44 itens estão rotulados OBSERVADO, incluindo comportamentos não demonstráveis por uma imagem estática.
- **Problema:** não está fechado o que é norma do experimento, proposta ou mera referência; observação visual é usada junto de inferências comportamentais.
- **Risco:** omissão de requisitos ou cobrança de propostas não aprovadas; percentuais sobre conjunto enviesado.
- **Correção mínima:** classificar cada obrigação relevante como incluída, subaceite de ID existente, proposta ou exclusão aprovada. Separar origem visual de regra proposta e registrar aprovação.
- **Verificação:** nenhuma obrigação normativa sem teste/pontuação; nenhuma proposta medida sem aprovação; sobreposições justificadas.

### EDI-A07 — P1 — Decisões de UX, fixtures e navegação ainda abertas

- **Exigência:** requisitos sem ambiguidades relevantes para geração e teste.
- **Documento/seção:** CASO seção B, DEC-01…08; seções F/H/I; SPEC seções 4, 8.2, 9.2, 11.3, 12.3 e 21; sete PNGs.
- **Evidência:** wizard, ranking, prazo de frete, perfis, IDs/datas, ações de contato, tokens e destinos de menu ainda dependem de escolha.
- **Problema:** as referências não formam um cenário único e fechado; algumas inconsistências já estão diagnosticadas, mas não resolvidas.
- **Risco:** frontend visualmente próximo, porém funcionalmente arbitrário ou contraditório.
- **Correção mínima:** registrar decisões do quadro da seção 10 e fixtures mínimas coerentes; permitir cenários independentes rotulados.
- **Verificação:** todas as DEC relevantes fechadas, ações com destino definido e dados reconciliados; nenhuma nova regra introduzida sem aprovação.

### EDI-A08 — P1 — Congelador não garante completude dos insumos

- **Exigência:** requisitos congelados antes da geração e reprodutibilidade.
- **Documento/seção:** FREEZE, linhas 7–12; PROT, “Congelamento”.
- **Evidência:** glob aceita zero PNGs; teste temporário gerou manifesto com três documentos e nenhuma imagem. Enunciado, SPEC normativa, rubrica, protocolo e contexto não entram automaticamente.
- **Problema:** manifesto pode parecer completo sem conter insumos indispensáveis.
- **Risco:** rodadas não reproduzíveis e mudanças não detectadas.
- **Correção mínima:** lista explícita de insumos obrigatórios, sete imagens exatas e conteúdo normativo/controlado; aprovação externa continua necessária.
- **Verificação:** ausência de qualquer item obrigatório bloqueia o freeze; alteração de qualquer insumo controlado muda a verificação da baseline.

### EDI-A09 — P1 — Calculadora não confere a baseline autorizada

- **Exigência:** denominador fixo e imutabilidade dos critérios.
- **Documento/seção:** CALC, linhas 17–30 e 43–48.
- **Evidência:** verifica igualdade entre os dois CSVs recebidos e calcula hashes, mas não recebe manifesto esperado.
- **Problema:** integridade entre arquivos não é integridade com a versão aprovada.
- **Risco:** conjunto reduzido ou alterado pode produzir resultado numericamente válido.
- **Correção mínima:** incluir verificação obrigatória de hash/N/IDs contra a baseline antes do cálculo, por script ou etapa formal bloqueante registrada.
- **Verificação:** modificação de nota no CSV de avaliação é permitida conforme processo; alteração do inventário congelado ou redução coordenada dos dois arquivos é rejeitada.

### EDI-A10 — P1 — Evidência preenchida é confundida com evidência verificável na saída automática

- **Exigência:** testes reais, provas auditáveis e prevenção de falsos positivos.
- **Documento/seção:** CALC, linhas 38–48; PROT, “Instrumentos”.
- **Evidência:** `arquivo-que-nao-existe.png` foi aceito como evidência positiva em prova sintética, gerando aptidão automática.
- **Problema:** a validação é textual e não verifica arquivo/link, conteúdo, associação à rodada ou autoria.
- **Risco:** tratar o JSON/exit 0 como aprovação científica ou homologação.
- **Correção mínima:** declarar a saída como cálculo preliminar; exigir verificação humana registrada das evidências e da independência. Se arquivos locais forem o formato adotado, verificar existência e vínculo a um manifesto de evidências.
- **Verificação:** evidência ausente/falsa impede aprovação final; o cálculo isolado não produz parecer humano. Não é necessário que o script interprete sozinho vídeos ou screenshots.

### EDI-A11 — P1 — Protocolo efetivo de execução e contexto não fechado

- **Exigência:** controle experimental, geração por LLM e reprodutibilidade.
- **Documento/seção:** E4 seções 4–7; PROT, “Procedimento de rodadas”; PROMPT, linhas 1–4 e contexto/orquestração.
- **Evidência:** três rodadas propostas versus duas adicionais recomendadas; tempo/intervenções não fixados; memória, skills e AGENTS externos podem entrar.
- **Problema:** “primeira geração” e tratamento experimental não têm definição operacional final.
- **Risco:** escolher quando parar após ver o resultado; contaminar replicações com memória ou feedback.
- **Correção mínima:** pré-registrar número de rodadas, orçamento, intervenções, código inicial, ponto final e snapshots/versões das instruções; sessão limpa e memória desativada ou contexto congelado.
- **Verificação:** outro grupo reconstrói insumos e condições; replicações não reutilizam feedback; tentativas falhas permanecem registradas.

### EDI-A12 — P2 — Regra de hipótese conflita com barreira de críticos

- **Exigência:** conclusão coerente e interpretação da métrica.
- **Documento/seção:** E4 seção 3, linha 25, versus seção 8; PROT, hipótese e prontidão; QA, linhas 36 e 45–46.
- **Evidência:** a seção 3 condiciona “limiar observado” à ausência de falha crítica; outros trechos e CALC separam as saídas.
- **Problema:** mesma rodada pode receber conclusões diferentes.
- **Risco:** relatório inconsistente mesmo com cálculo correto.
- **Correção mínima:** separar validade da medição, atendimento numérico do limiar e prontidão/homologação.
- **Verificação:** cenários sintéticos acima do limiar com crítico=0, abaixo do limiar sem crítico=0 e avaliação incompleta produzem a mesma interpretação em todos os documentos.

### EDI-A13 — P2 — Obrigatoriedade dos campos e exemplo do guia inconsistentes

- **Exigência:** instruções claras, exemplos corretos e redução de ambiguidade.
- **Documento/seção:** E3 seções 3–6, especialmente linhas 45–47 e 63; E2 seção G; INV UX-FRT-04.
- **Evidência:** não há legenda uniforme obrigatório/condicional/opcional; exemplo usa CONFIRMADO “a confirmar”; UX-FRT-04 é validação no guia e seleção no inventário.
- **Problema:** o guia ensina estado e ID incompatíveis com o restante do pacote.
- **Risco:** preencher lacunas importantes ou reutilizar identificadores.
- **Correção mínima:** marcar classes de campos; corrigir estado; usar ID ilustrativo fora do namespace real ou alinhá-lo ao inventário; demonstrar um bloco completo.
- **Verificação:** leitor consegue decidir se uma instância está completa e nenhum ID possui dois significados normativos.

### EDI-A14 — P2 — Referências históricas apontam para arquivos ausentes

- **Exigência:** instruções executáveis e handoff reproduzível.
- **Documento/seção:** `05_REFERENCIAS_ANTERIORES/AGENTS.md`, ordem de leitura; SPEC seções 20, 30 e 34; TESTES seção 10.
- **Evidência:** não há `specs/design-tokens.json`, `specs/rotas-e-permissoes.json`, `data/fixtures-demo.json`, `docs/ROTEIRO_DE_IMPLEMENTACAO.md` nem runners `validar-ux`. Imagens existem com outros caminhos.
- **Problema:** parte das referências descreve organização futura/antiga sem mapa de correspondência suficiente.
- **Risco:** agente procura insumos inexistentes ou presume runners prontos.
- **Correção mínima:** mapear caminhos atuais e marcar ausências como “a produzir”, sem criar código nesta auditoria; anexar os originais somente se realmente existirem.
- **Verificação:** cada leitura obrigatória resolve a arquivo incluído ou é explicitamente uma atividade futura; nenhum runner ausente é declarado testado.

### EDI-A15 — P2 — Gerador documental pode sobrescrever baseline revisada

- **Exigência:** versões, mudanças e preservação de evidências.
- **Documento/seção:** GERADOR, linhas 98–103 e 147; `gerar_dossie_docx.py`, definição OUT e `doc.save(OUT)`.
- **Evidência:** escrita direta de inventário, ficha e CASO sem recusa de destino existente ou checagem de manifesto.
- **Problema:** execução posterior pode apagar ajustes humanos e recriar documentos a partir de conteúdo embutido antigo.
- **Risco:** perda de revisão/aprovação ou divergência entre Markdown e apresentação.
- **Correção mínima:** impedir uso sobre baseline congelada e gerar nova versão/diretório; documentar que esses scripts não são validadores.
- **Verificação:** tentativa de regenerar baseline aprovada é recusada ou produz cópia versionada; fontes originais permanecem intactas.

### EDI-A16 — P2 — Matriz obrigatória de dispositivos e qualidade não unificada

- **Exigência:** RNF mensuráveis e testes reproduzíveis.
- **Documento/seção:** CASO seção E e UX-GLB-11; TESTES seções 3/8; SPEC seções 5.4/16/17.
- **Evidência:** diferentes conjuntos de viewports; meta ampla de acessibilidade na referência versus critérios mais estreitos.
- **Problema:** não há distinção final entre conjunto pontuado, exploratório e recomendação.
- **Risco:** QA e LLM usam condições diferentes ou afirmam cobertura maior que a realizada.
- **Correção mínima:** uma tabela normativa de browser, resolução, zoom, procedimentos e evidência; demais condições explicitamente opcionais.
- **Verificação:** mesma tabela orienta implementação e QA; não se declara certificação de acessibilidade a partir de automação isolada.

### EDI-A17 — P2 — Identificação, aprovações e bibliografia final incompletas

- **Exigência:** relatório técnico, colaboração e fundamentação metodológica.
- **Documento/seção:** E1, cabeçalho; E4 seções 5/9 e referências; CASO seção O; HANDOFF.
- **Evidência:** integrantes, QA e aprovadores pendentes; bibliografia marcada para pesquisar/preencher.
- **Problema:** autoria, responsabilidade e fontes finais não estão completas.
- **Risco:** entrega acadêmica sem atribuição e sem rastreabilidade das decisões metodológicas.
- **Correção mínima:** preencher nomes/funções, registros reais de revisão e referências efetivamente consultadas, com edição/URL/data quando aplicável.
- **Verificação:** não restam placeholders essenciais na versão final; nenhuma referência é apresentada como consultada sem ter sido.

### EDI-A18 — P3 — “Variável independente” não varia no desenho proposto

- **Exigência:** precisão metodológica e limites de inferência.
- **Documento/seção:** E4 seções 4 e 6.
- **Evidência:** forma da especificação é chamada de independente, mas as replicações usam o mesmo tratamento.
- **Problema:** terminologia pode sugerir comparação causal inexistente.
- **Risco:** defesa alegar superioridade do template sem comparação.
- **Correção mínima:** descrever a especificação como tratamento/fator fixo e limitar a conclusão ao atendimento observado.
- **Verificação:** resumo e defesa não atribuem ganho causal sem desenho comparativo.

### EDI-A19 — P3 — Termos e gates merecem padronização editorial

- **Exigência:** clareza das instruções e comunicação técnica.
- **Documento/seção:** E1, fases G0–G6; PROMPT, gates G0–G6; INV UX-FOR-03; E2 seção M.
- **Evidência:** G3 é freeze documental em E1 e etapa de telas no PROMPT; “Filtrar fornecedores” descreve filtro de fornecimentos; a seção M usa “orçamento e entregue”.
- **Problema:** rótulos facilitam referências ambíguas.
- **Risco:** interpretação equivocada em execução e defesa.
- **Correção mínima:** prefixar gates por processo/implementação e corrigir rótulos, sem alterar conteúdo de requisitos.
- **Verificação:** referências a gates e títulos são unívocas.

## 10. Decisões pendentes de aprovação

As opções abaixo são questões para os responsáveis, não requisitos adicionados pela auditoria.

| Decisão | Quem deve confirmar | Resultado necessário |
|---|---|---|
| Recorte UX satisfaz a avaliação da dupla? | Professor/responsável acadêmico | Aceite explícito do escopo dos 85%, ou definição do que depende de outros grupos |
| Qual fonte original rege o produto? | Professor/equipe | Documento identificado ou substituição aceita |
| Quais partes da SPEC antiga são normativas? | Dupla UX + stakeholder/QA | Lista de inclusão, referência e exclusão |
| Qual stack/repositório e modelo LLM serão usados? | Equipe técnica | Ambiente, dependências e versão/configuração registráveis |
| Quais rotas do menu funcionam no recorte? | UX + produto | Destino ou indisponibilidade explícita; sete telas não equivalem aos oito itens do menu |
| Quem pode publicar fornecimento no demo? | Produto + UX | Matriz coerente com perfil mostrado e comportamento testado |
| Como funciona a recorrência? | Produto + UX | Etapas, salto, frequência, datas e significado da quantidade |
| Como rascunhos persistem e são recuperados? | UX | Sessão/local/reload e comportamento de abandono definidos |
| Como ordenar/destacar e selecionar propostas? | Produto + UX | Alvo, comparação CIF/FOB, critério de destaque, relógio e validade |
| O que fazem contato/download/ocorrência? | UX + equipes responsáveis | Simulação explícita, campos/saídas e limites; sem envio real presumido |
| Prazo estimado do frete é data ou duração? | Produto/logística + UX | Tipo, unidade, validação e ordenação definidos |
| Quais registros pertencem ao mesmo cenário? | UX + QA | IDs, fornecedor, destino, datas, totais e relógio coerentes |
| Quais tokens e condições de qualidade serão pontuados? | UX + QA | Referência visual, tolerâncias, browsers/viewports e a11y |
| Qual rubrica por critério e barreira crítica? | QA + responsáveis | Condições de nota e de prontidão aprovadas antes de gerar |
| Quantas rodadas e quais intervenções são permitidas? | Equipe + orientação acadêmica | Plano pré-registrado e ponto final por execução |
| Quem revisa, testa e assina? | Dupla UX + grupo QA | Nomes, funções e independência documentados |

## 11. Correções mínimas necessárias

### Antes de iniciar a geração experimental

1. **Fechar escopo e autoridade:** resolver EDI-A02 e a hierarquia de fontes de EDI-A06.
2. **Completar a instância:** resolver os comportamentos de EDI-A03/A07, com dados válidos/inválidos e fixtures aprovadas.
3. **Corrigir mensuração:** ajustar rubrica, cobertura e vínculos de EDI-A04/A05/A06; fixar o N resultante antes da geração.
4. **Fechar protocolo:** resolver EDI-A11/A12/A16, identificando contexto, orçamento e decisões.
5. **Garantir integridade:** resolver EDI-A08/A09 e o uso indevido da saída automática de EDI-A10.
6. **Sanear o pacote:** corrigir guia, caminhos e proteção de regeneração; atualizar a apresentação a partir da versão documental aprovada.

Não é necessário manter 66 critérios por conveniência. Se a análise prévia justificar divisão, união ou exclusão, criar nova versão aprovada e documentar o motivo. Depois da geração, não mudar o denominador daquela rodada.

### Depois da baseline

Gerar o frontend no ambiente aprovado, registrar execução e código, realizar testes internos, entregar ao QA, avaliar todos os IDs e calcular o resultado com evidências verificadas. Preencher E4 e preservar qualquer rodada malsucedida. Esse trabalho é necessário para resolver EDI-A01, mas **não foi realizado nesta auditoria**, conforme o escopo solicitado.

## 12. Checklist final antes da entrega

### Documentação e baseline

- [ ] Enunciado/fonte do produto identificados ou substituição formalmente aceita.
- [ ] Recorte UX aprovado para a finalidade acadêmica.
- [ ] Quatro entregas claramente identificadas.
- [ ] Modelo genérico preservado separado do caso preenchido.
- [ ] Campos obrigatórios/condicionais/opcionais explicados.
- [ ] Exemplo do guia sem conflito de ID/estado.
- [ ] DEC relevantes encerradas com responsável, data e evidência.
- [ ] Requisitos normativos distinguidos de propostas e referências.
- [ ] Cada MUST tem entrada, resultado, exceções e aceite específico.
- [ ] Fixtures, relacionamentos e relógio definidos.
- [ ] Rubrica por ID e cobertura aprovadas.
- [ ] Vínculos requisito→teste corrigidos e revisão independente concluída.
- [ ] Browsers, viewports, acessibilidade e tolerâncias visuais fixados.
- [ ] Baseline inclui todos os insumos e sete imagens.
- [ ] Integridade conferida contra hashes aprovados.
- [ ] Contexto efetivo da LLM e limites de execução congelados.

### Execução e testes

- [ ] Modelo/configuração, início/fim e intervenções registrados.
- [ ] Código inicial/final identificados.
- [ ] Build e comandos realmente executados registrados, inclusive falhas.
- [ ] Testes unitários, componentes, E2E e verificações manuais realizados conforme escopo.
- [ ] QA independente executou os casos pertinentes e complementos dos IDs.
- [ ] Evidências existem, são acessíveis e correspondem à versão avaliada.
- [ ] CSV completo sem remoção oportunista de critérios.
- [ ] Nenhum resultado sintético foi incorporado à avaliação.
- [ ] Retestes identificam novos commits sem apagar resultados anteriores.

### Relatório e defesa

- [ ] Resultado recalculável a partir da baseline e avaliação arquivadas.
- [ ] Validade da medição, C≥85 e prontidão apresentados separadamente.
- [ ] Ausência de falhas críticas verificada segundo a regra aprovada.
- [ ] E4 contém resultados reais, falhas, análise, limitações e conclusão.
- [ ] Se o limiar não foi atingido, a falha e eventual nova rodada estão explícitas.
- [ ] Nenhuma inferência do recorte UX é transferida ao sistema completo.
- [ ] Identificação da dupla, QA e aprovações preenchida.
- [ ] Bibliografia final corresponde a fontes efetivamente consultadas.
- [ ] PDF/DOCX de apresentação correspondem à versão final dos documentos.
- [ ] Parecer humano de QA anexado.

Os itens estão intencionalmente desmarcados: são verificações para a versão final, não declarações de execução.

## 13. Parecer técnico e acadêmico

**DOCUMENTAÇÃO NECESSITA CORREÇÕES.**

O pacote não é insuficiente a ponto de exigir reconstrução. Processo, modelo, guia e planejamento científico formam uma base aproveitável. A honestidade sobre a ausência de resultados e a delimitação do recorte UX são adequadas.

Entretanto, não se recomenda congelar a baseline atual nem iniciar a rodada experimental definitiva sem corrigir os aceites, a rastreabilidade, a rubrica, as decisões de UX e os controles de integridade/contexto. A documentação permite preparação e revisão; ainda não permite uma avaliação suficientemente uniforme e reproduzível sem decisões adicionais.

**A EDI completa ainda não satisfaz as exigências de entrega final.** Faltam geração e avaliação reais, evidências auditáveis e relatório técnico preenchido com resultados. Nenhum percentual de conformidade do software foi demonstrado.

Uma futura avaliação do frontend poderá demonstrar atendimento dos requisitos UX aprovados. Não demonstrará, por si só, conformidade do Portal B2B distribuído. Essa distinção deve permanecer no relatório e na defesa.

**Produto desta etapa:** somente este relatório de auditoria. Os documentos e imagens originais foram preservados, nenhum frontend foi implementado e nenhuma nota experimental foi criada.

