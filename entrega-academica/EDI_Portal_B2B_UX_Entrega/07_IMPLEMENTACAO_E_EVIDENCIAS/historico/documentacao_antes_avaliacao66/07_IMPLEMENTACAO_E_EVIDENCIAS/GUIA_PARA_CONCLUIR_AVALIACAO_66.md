# Como concluir a avaliação acadêmica dos 66 critérios

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

## O que já existe

Código 1.2.2, sete telas, 24 testes de regras aprovados, sete rotas HTTP200 e 33 verificações de navegador aprovadas. As três rodadas e suas falhas/correções estão registradas. Não é preciso repetir a mesma suíte sem mudança, falha ou outra razão de validação.

## O que apresentar agora

Abrir 07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/Portal_B2B_Demonstracao.html. Explicar que as ações e os dados são fictícios e não dependem do backend. Mostrar as sete telas, um cadastro, uma validação e a tabela de resultados nos slides. Dizer: “A versão testada passou nas 33 verificações internas selecionadas. A medição completa dos 66 critérios ainda será concluída.”

## Menor caminho para concluir

1. Confirmar com o professor o recorte UX e a referência oficial, bem como o tratamento acadêmico do piloto já executado. Registrar o que foi aceito. Não presumir acesso ao EAD ou aprovação retroativa.
2. Aplicar o protocolo adotado de forma prospectiva na rodada que couber. Se a implementação existente for usada como ponto de partida, declará-la, identificar seu hash e registrar o contexto herdado. Não apresentá-la como geração inicial em sessão limpa.
3. Designar avaliador humano independente da geração. Usar 03_EXPERIMENTO/04_INSTRUCOES_PARA_GRUPO_QA.md, os 66 TC e subaceites em 05_CASOS_E_RUBRICAS.md e a ficha 03_AVALIACAO_EM_BRANCO.csv.
4. Para cada ID, registrar resultado A, resultado B, prova correspondente e avaliador. Reaproveitar testes existentes apenas quando a prova cobrir integralmente o comportamento exigido.
5. Executar as lacunas: teclado/foco e retorno de modais, contraste e anúncios, zoom de 200%, reflow de 320 CSS px, ações essenciais nos layouts menores, regras financeiras/timeline de pedido, confirmação e contraproposta de negociação, passagem do prazo, rascunho, mapa/documentos e os demais casos da rubrica ainda sem prova suficiente.
6. Preservar defeitos e retestes. Não reduzir N ou retirar critérios depois de observar os resultados. Requisitos e rubricas continuam candidatos enquanto não houver aprovação registrada.
7. Usar a calculadora com avaliação e manifesto reais conforme 03_EXPERIMENTO/02_PROTOCOLO_E_METRICA.md. As condições do script devem ser satisfeitas com fatos; não modificar o instrumento para aceitar aprovações inexistentes.
8. Atualizar E4 com N, notas, C, críticos, ambiente, modelo/configuração efetivamente conhecidos, contexto, intervenções, provas, limitações e parecer. Se o resultado ficar abaixo de 85%, declarar o resultado e registrar melhorias em nova rodada identificada.

## Regra de pontuação adotada

Nota 1: A e B comprovados. Nota 0,5: A integralmente comprovado e B executado com falha documentada. Nota 0: A falhou ou algum subaceite permaneceu sem prova suficiente ao encerrar a avaliação real. Antes da avaliação, deixar a nota vazia. C = 100 x soma(notas) / N, com N aprovado e fixo. Crítico com nota zero bloqueia prontidão segundo o protocolo, mesmo se o valor numérico atingir o limiar.

## Checklist antes de declarar a EDI concluída

- [ ] Fonte e recorte registrados, sem extrapolar UX para o produto global.
- [ ] Rodada e método compatíveis com o aceite acadêmico; nenhuma aprovação retroagida ou assinatura inventada.
- [ ] Ambiente, código e insumos identificados e preservados.
- [ ] Todos os 66 IDs avaliados, com A/B, nota e prova.
- [ ] QA humano independente identificado.
- [ ] Manifesto e cálculo válidos com N fixo.
- [ ] Resultado observado e falhas críticas relatados, inclusive se C ficar abaixo de 85%.
- [ ] E4 e slides coerentes com o resultado e seus limites.

Esses registros ainda precisam ser produzidos pelos responsáveis. Os nomes de Hugo e Eduardo identificam os autores do grupo UX; não substituem assinaturas do professor ou do QA. Aprovações, baseline e QA independente são controles do protocolo adotado pelo projeto; o enunciado fornecido exige o processo, os artefatos e a demonstração experimental dos 85%.
