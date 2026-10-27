# Reanálise por média aritmética ponderada - versão 1.0.0

**Data:** 26/10/2026. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. **Produto preservado:** 1.2.5. **Coleta original:** instrumento 2.0.1, 132 rotinas; rodada avaliacao66-2026-10-26T12-25-13-533Z. **Calculadora de reanálise:** 1.0.0. **Situação:** exploratória, sem aprovação humana ou homologação.

## Fórmula e autoridade dos pesos

C_ponderado = 100 × soma(peso_i × nota_i) / soma(peso_i).

A busca documental encontrou pesos já definidos: o protocolo v1.1, seção 4, declara **pesos iguais**. Foram explicitados 66 pesos de valor 1, preservando essa distribuição. A configuração 10_PESOS_IGUAIS_1_0_0.json é a referência documentada para a reanálise; a ratificação do protocolo continua pendente.

O cenário CRITICO=2 e NORMAL=1 foi preparado separadamente em 11_PROPOSTA_PESOS_CRITICOS_1_0_0.json como **PROPOSTA PENDENTE DE CONFIRMAÇÃO**, sem substituir automaticamente os pesos existentes. Justificativa: analisar sensibilidade à criticidade original, sem excluir critérios. São 13 CRITICO e 53 NORMAL; nenhuma criticidade foi criada ou modificada.

**A mudança metodológica e a configuração explícita ocorreram depois de conhecer os resultados anteriores.** Não houve definição prospectiva, cegamento, nova geração, nova coleta ou aprovação retroativa. Nenhum peso ou nota foi ajustado para alcançar 85%.

## Comparação dos resultados

| Cenário | Pesos | Soma dos pesos | Soma dos pontos ponderados | Percentual exato | Situação |
|---|---|---|---|---|---|
| Média simples histórica | Todos iguais | 66 critérios | 58 pontos | 2900/33 = 87,878787...% | Resultado exploratório histórico |
| Reanálise ponderada com distribuição documentada | 66 pesos 1 | 66 | 58 | 2900/33 = 87,878787...% | Ratificação do protocolo pendente |
| Simulação da proposta | 13 críticos ×2; 53 normais ×1 | 79 | 69 | 6900/79 = 87,341772151898734...% | Proposta não aprovada |

Na proposta, 11 críticos comprovados somam 22 pontos; 47 normais comprovados somam 47. Dois críticos não comprovados conservam quatro unidades de peso no denominador; seis normais não comprovados conservam seis. Total: 69/79, com os 66 IDs mantidos.

O limiar numérico de 85% é observado nos dois cenários, com comparação exata antes do arredondamento. Isso não é resultado oficial aprovado. **UX-GLB-09 e UX-GLB-10 permanecem críticos com zero e bloqueiam prontidão independentemente do percentual.**

## Notas e validação

As notas originais permanecem: 1 quando A/B comprovados; 0,5 somente com A comprovado e B executado com falha documentada; 0 por falha em A ou comprovação incompleta. Oito zeros e 58 notas 1 foram preservados byte a byte no resultado original. Nenhum ID foi removido e não há meia nota nesta rodada.

A calculadora exige 66 IDs únicos em inventário, pesos e notas, cobertura exata, duas classes originais, pesos finitos e estritamente positivos, criticidade idêntica à original e nota coerente com A/B. Usa frações racionais exatas para somas e comparação do limiar. Notas não comprovadas continuam com zero e peso integral no denominador. Bloqueio anterior ao navegador, execução interrompida ou insumos alterados produzem percentual nulo, sem fabricar 0%.

Passaram **16 testes ponderados**, cobrindo pesos iguais, maior penalização de falha com peso maior, manutenção dos zeros no denominador, meia nota, cobertura/duplicação/IDs extras, pesos zero/negativos/não finitos, caso que arredonda para 85 mas permanece abaixo do limiar, bloqueio e interrupção, preservação de notas/criticidade e barreira de críticos. A primeira execução encontrou falha interna na serialização de meia nota; corrigida e retestada. A suíte formal anterior também passou: **14 testes**. A primeira tentativa dessa suíte foi impedida por permissão na pasta temporária do sandbox; o reteste usou diretório temporário do workspace sem alterar os testes.

Checagem independente por agente, somente leitura: nenhum defeito concreto encontrado nos pontos delimitados. O preset reviewer ficou indisponível por capacidade; a checagem foi feita pelo investigator disponível. Não representa QA humano.

## Preservação e execução

Instrumento 2.0.1, resultados, fórmula e calculadora simples anteriores foram preservados. Cópias do protocolo/calculadora/instruções anteriores estão em ponderada-v1/metodo_anterior. As cópias congeladas usadas no navegador permanecem intactas. A calculadora nova é calcular_conformidade_ponderada.py, separada da calculadora formal v1.1.

Um comando a partir de frontend:

python EXECUTAR_REANALISE_PONDERADA.py

O launcher novo confere os 609 arquivos de prova e hashes das fontes da rodada, executa testes ponderados, calcula ambos os cenários em pasta nova e gera ZIP/manifesto. Não inicia navegador. Foi executado e retornou 1 por pesos/aceites pendentes; isso não é falha de infraestrutura. O launcher de coleta EXECUTAR_CONTINUIDADE.py permanece disponível para alterações futuras do produto, mas a nova métrica deve ser calculada pelo launcher de reanálise após a coleta.

Arquivos: configurações 10 e 11 em 03_EXPERIMENTO; resultados JSON e logs em ponderada-v1 e reanalise-*; relatório de continuidade técnica preservado; relatório ponderado, matriz, instruções e suplementos atuais de apresentação.

## Limitações e impedimentos externos

Mesmas oito lacunas: UX-GLB-08/09/10/11, UX-DASH-01/03, UX-NEG-03 e UX-RAS-06. Anúncio efetivo por leitor de tela e inspeções humanas continuam sem comprovação. Há 16 nós de contraste inconclusivo no desktop, sem equivaler a 16 defeitos. QA independente, aceite docente, ratificação dos pesos/protocolo e fonte original do EAD permanecem pendentes. O anexo histórico completo citado no pacote não foi fornecido; as provas atuais foram coletadas localmente e estão completas.

Frontend demonstrável com dados fictícios, sem backend. Não há conformidade global ou homologação formal. Aprovar a proposta 2/1 é decisão externa; esta execução não presume aprovação.

## Exportação e entrega

Slides novos e PDF ponderados acompanham o pacote. Os suplementos simples anteriores permanecem históricos. A exportação anterior de slides precisou corrigir a propriedade de fonte e o ambiente do runtime; a validação final de layout/integridade/importação passou. A publicação local por hardlink exigiu execução autorizada fora do sandbox. PDFs e slides foram renderizados e inspecionados visualmente.
