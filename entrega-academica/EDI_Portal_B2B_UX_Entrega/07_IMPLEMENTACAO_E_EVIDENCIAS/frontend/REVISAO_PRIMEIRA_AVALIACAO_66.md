# Revisão crítica da primeira avaliação automática dos 66 critérios

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

## Resultado real recebido

A rodada avaliacao66-2026-10-26T04-18-50-362Z ocorreu em 26/10/2026, de 01:18:50 a 01:20:39, America/Sao_Paulo. Foram iniciados os 132 subaceites A/B. A saída bruta do instrumento 2.0.0 foi 51 de 66 pontos, ou 77,27%: 49 notas 1, quatro notas 0,5 e 13 notas zero. Nove critérios ficaram não comprovados, incluindo oito com etapas manuais pendentes.

Foram conferidos os hashes das 603 provas listadas no manifesto, sem divergências. Código, instrumento e entradas correspondem aos arquivos enviados. O package-lock.json foi produzido pelo npm no computador do aluno e está identificado no snapshot recebido; sua ausência no ambiente original do agente não constitui divergência do produto.

**77,27% é a pontuação bruta desta tentativa, não uma conformidade validada do software.** A revisão encontrou erros do próprio instrumento que causaram falhas falsas. Não houve substituição retroativa das notas, remoção de critérios ou aprovação automática de etapas manuais. O original permanece preservado e deve acompanhar a interpretação histórica.

## Separação das causas

| Critério / parte | Evidência da tentativa | Classificação e correção mínima |
|---|---|---|
| GLB-03 B | Limpar filtros encontrou dois botões | Instrumento: restringir a busca ao formulário de filtros |
| NEG-01 A | Não existiam etapas na negociação | Produto: acrescentar as três etapas da imagem de referência, usando o relógio e os dados do cenário |
| NEG-01 B | O teste procurava hífen no cabeçalho inteiro | Instrumento: o ID NG-2048 contém hífen; verificar o status Encerrada e a fase correta |
| NEG-02 B | .proposal:first-child não encontrou elemento | Instrumento: localizar a proposta pelo heading AgroBrasil, sem depender da posição entre irmãos de outros tipos |
| NEG-04 B | A escolha removia o botão focado ao renderizar | Produto: devolver foco ao botão substituto da proposta selecionada |
| NEG-05 B | Contou o link de pedidos do menu lateral | Instrumento: verificar somente o resumo da negociação em main aside |
| PED-05 A/B e FRT-04 A | aside encontrou menu e painel de conteúdo | Instrumento: escopo main aside, preservando todas as condições esperadas |
| FRT-08 A | Regex não atravessava quebras de linha | Instrumento: verificar os dois botões pelos nomes acessíveis, dentro da confirmação |
| DEM-04 B | Payload não observável pela UI | Testabilidade: extrair a preparação do payload para função pura realmente usada pelo handler e testar seus limites, além do wizard |
| NEG-04 B, empate | Fixture-base não tinha empate | Testabilidade: extrair a mesma ordenação usada pela UI e verificar empate por ID sem mutação, mantendo o teste real de seleção/foco |
| GLB-10 B | axe registrou casos incompletos na primeira rota | Instrumento: coletar as sete rotas antes de concluir; violações continuam falhas, incompletos continuam sem comprovação |

A lista de etapas vem da referência original: Demanda publicada, Propostas recebidas e Fornecedor selecionado. O estado atual é Propostas recebidas enquanto a negociação está aberta; após encerramento sem escolha, não há etapa ativa de seleção, e o status explica o encerramento. Após confirmação, a etapa atual passa a fornecedor selecionado.

## Revisão preparada

Produto: **1.2.3**. Instrumento: **2.0.1**. As correções de produto e de instrumento foram registradas em commits separados. As funções ordenarPropostas e prepararPayloadDemanda são utilizadas pelo frontend, sem expor estado interno na interface ou alterar os contratos de negócio.

Os 26 testes de regras passaram, incluindo os novos limites de ordenação/payload; os cinco testes da métrica passaram. O HTML foi regenerado, a sintaxe foi validada e as sete rotas HTTP retornaram o HTML completo. O reteste de navegador da combinação 1.2.3/2.0.1 **ainda não foi executado**.

A alteração simultânea de instrumento e produto impede atribuir eventual aumento de pontuação somente à melhoria do software. A nova rodada deve identificar esses dois fatores e manter o histórico original. Nenhum resultado acima de 85% foi antecipado.

## Pendências preservadas

Os métodos e rubricas originais continuam iguais, inclusive as inspeções manuais. A avaliação automática não cria assinaturas do professor, nomes de QA, aceite de recorte, aprovação de baseline ou certificação WCAG. Os critérios críticos com prova insuficiente continuam impedindo prontidão segundo o protocolo adotado.

As pendências manuais da primeira rodada incluíram anúncio por tecnologia assistiva, ordem de leitura, semântica/contraste, legibilidade e zoom real de 200%. O novo executor amplia a coleta automática, mas não converte verificações auxiliares em revisão humana. Aprovações e independência humana são controles do processo do grupo, não novas exigências literais atribuídas ao professor.

## Próxima execução

Extrair o kit corrigido em pasta nova e abrir EXECUTAR_AVALIACAO_COMPLETA_WINDOWS.cmd. O comando executa novamente os 132 subaceites com snapshot prospectivo, preserva A/B, calcula as notas com N=66 e produz PDF/CSV/evidências. Enviar o novo RESULTADOS_66 para consolidação do relatório e dos slides com fatos.

Fonte original: RESULTADOS_66_20261026_011843.zip, SHA256 18beaf7af417fded5cf9d12b853d6fdfa692d6abba7f2cbf283daa8f342eb0ce. Os JSON de resultado e manifesto inalterados acompanham tests/avaliacao66/historico; capturas e traces completos continuam no anexo original enviado pelo aluno.
