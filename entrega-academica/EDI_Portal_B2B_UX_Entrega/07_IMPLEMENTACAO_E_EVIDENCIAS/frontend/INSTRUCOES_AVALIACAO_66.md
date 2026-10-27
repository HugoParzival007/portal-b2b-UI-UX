# Executor dos 66 critérios UX - revisão 2.0.1

Autores do grupo UX: Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

## Executar

Extraia todo o ZIP em uma pasta nova e abra **EXECUTAR_AVALIACAO_COMPLETA_WINDOWS.cmd**. Node.js/npm e Python 3 são os mesmos pré-requisitos do kit anterior. O comando prepara Playwright e axe-core em versões fixadas, valida o instrumento, executa os testes e reúne o resultado em RESULTADOS_66_<horário>.zip. Nenhum resultado é enviado automaticamente.

O arquivo EXECUTAR_TESTES_WINDOWS.cmd anterior continua sendo a suíte selecionada de 33 verificações; o novo executor é o de A/B dos 66 IDs. Não é preciso executar os dois manualmente. O novo processo pode levar alguns minutos. Código 1 significa divergências ou provas pendentes, e não necessariamente erro na preparação; código 2 significa bloqueio/interrupção.

## O que o novo executor faz

- Confere correspondência exata dos 66 IDs e prepara 132 rotinas, uma para A e outra para B de cada requisito.
- Copia e identifica por SHA256 o HTML, código, fixtures-oráculo, referências, inventário, rubricas e instrumento antes de avaliar. O servidor usa essa cópia prospectiva.
- Isola cada subaceite em um contexto de navegador, registra ações, erros, rede, downloads, screenshot final, HTML e trace Playwright. Preserva a execução em pasta própria.
- Executa os fluxos adicionais de demanda, rascunho, negociação, pedido, cotação e rastreamento, incluindo positivos, negativos, recuperação, prazos e valores fracionários.
- Faz verificações de teclado, foco, nomes, labels, mensagens de erro, estrutura, reflow de 320 CSS px e axe-core nas sete rotas. Os limites de acessibilidade que exigem inspeção manual não são declarados aprovados automaticamente.
- Gera RESULTADO_66.json, AVALIACAO_66.csv, MANIFESTO_PROVAS.json, RELATORIO_66.md/.html e, com o navegador iniciado, RELATORIO_66.pdf.
- Calcula C automático = 100 x soma(notas)/66, sem excluir pendências ou críticos. Registra separadamente o limiar numérico, os críticos com zero e a situação formal.

## Regras de nota e honestidade

Nota 1: A e B comprovados. Nota 0,5: A comprovado e B efetivamente executado com falha documentada. Nota 0: A falhou ou algum aceite permaneceu sem comprovação ao encerrar uma avaliação iniciada. Se o navegador nem iniciar, notas e porcentagem ficam nulas. Interrupção global ou alteração de insumos invalida a conclusão de limiar.

Cada subaceite conserva o resultado técnico e seu estado final. Se a rubrica exige etapa manual não realizada, o estado permanece NAO_COMPROVADO, mesmo que verificações automáticas auxiliares passem. Uma falha técnica observada continua registrada separadamente e não é apagada pela pendência manual.

Exemplos de limites: anúncio efetivo por leitor de tela, ordem de leitura e legibilidade visual, inspeção manual de semântica, zoom real de 200% e um payload interno que não tenha contrato observável. CSS zoom, deviceScaleFactor, screenshot ou simples presença de botão não substituem essas provas. Tampouco se considera toda a WCAG certificada por um scan axe.

Este instrumento explora o código existente; não representa geração inicial em sessão limpa ou aprovação retroativa da R1. A configuração completa da LLM permanece desconhecida.

Os critérios, as rubricas, o denominador e a calculadora formal foram preservados. A revisão 1.2.3 corrige os defeitos de UI documentados e extrai duas funções para testes. O instrumento 2.0.1 corrige seletores e completa a coleta; não remove condições para obter notas maiores.

O avaliador registrado é SCRIPT_AUTOMATICO. O script não atribui a Hugo, Eduardo, professor ou grupo QA uma assinatura, independência ou aprovação que não ocorreu. As formalidades de QA e baseline decorrem do protocolo adotado pelo projeto; não são apresentadas como novas exigências literais do professor. Mesmo C automático >=85% não gera homologação ou confirmação científica formal automática.

## Primeira avaliação e reteste

A primeira rodada real executou 132 subaceites e produziu 51/66 pontos brutos (77,27%). A revisão identificou erros de seletores/regex do instrumento e dois defeitos de UI. Por isso, esse valor não foi aceito como conformidade validada final. Os 603 hashes de provas foram conferidos e o original foi preservado.

Este kit contém o produto 1.2.3 e o instrumento 2.0.1 corrigidos. Há 26 testes de regras e cinco testes da métrica aprovados; o reteste de navegador desta revisão está pendente. Leia REVISAO_PRIMEIRA_AVALIACAO_66.md para causas e mudanças. O frontend e o instrumento mudaram; não se atribuirá eventual variação numérica somente ao código.

Extraia em pasta nova, execute o mesmo comando completo e envie o novo RESULTADOS_66. Não copie a pasta evidencias-66 da rodada anterior para a nova pasta; o histórico original já foi preservado separadamente. Os 66 IDs, rubricas, denominador e pendências manuais permanecem iguais.

## Ferramentas e fontes

Playwright 1.62.1; axe-core 4.10.3, fixado para reprodutibilidade. A inclusão do axe não significa execução prévia. Referência oficial do projeto axe: https://github.com/dequelabs/axe-core e https://github.com/dequelabs/axe-core/releases/tag/v4.10.3 . O enunciado original do EAD não foi consultado; a referência acadêmica permanece a transcrição fornecida pelo aluno.
