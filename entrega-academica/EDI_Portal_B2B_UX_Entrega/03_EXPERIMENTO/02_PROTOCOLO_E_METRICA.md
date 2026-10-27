# Adendo metodológico - média ponderada - 26/10/2026

**Versão metodológica 1.2, exploratória e posterior ao conhecimento dos resultados.** Fórmula vigente da reanálise: **C_ponderado = 100 × soma(peso_i × nota_i) / soma(peso_i)**. As notas 1/0,5/0, criticidades e os 66 IDs permanecem.

O protocolo anterior já definia pesos iguais. A configuração explícita 10_PESOS_IGUAIS_1_0_0.json mantém peso 1 em todos os IDs: **58/66 = 87,878787...%**. A configuração 11_PROPOSTA_PESOS_CRITICOS_1_0_0.json é somente proposta CRITICO=2/NORMAL=1: **69/79 = 87,341772...%**, pendente de confirmação. Não há aprovação de pesos, homologação ou definição prospectiva presumidas.

Todos os critérios, inclusive não comprovados, mantêm peso no denominador. A comparação do limiar usa valores exatos, antes de arredondar. Bloqueio/interrupção não produz percentual. Críticos GLB-09/10 com zero continuam bloqueando prontidão separadamente do percentual. A nova análise reutiliza notas da rodada 1.2.5; não houve nova execução do navegador pela mudança da fórmula.

Calculadora atual da reanálise: **04_AGENTES_E_SCRIPTS/calcular_conformidade_ponderada.py**. Um comando em frontend: **python EXECUTAR_REANALISE_PONDERADA.py**. O instrumento/browser 2.0.1 e a calculadora formal simples anteriores são históricos preservados. Consulte RELATORIO_REANALISE_PONDERADA.md e ponderada-v1 para configuração, resultados e validação.

**Registro anterior preservado abaixo; fórmulas/percentuais simples são históricos.**

---

# Protocolo experimental e métrica v1.1

**Versão:** 1.1 - 21/10/2026. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Estado:** revisão documental pré-experimental; aprovação humana e execução pendentes.

## 1. Pergunta e escopo

Uma geração assistida de frontend, alimentada pela baseline Markdown e referências aprovadas, atende a pelo menos 85% dos critérios do recorte UX? A aprovação docente desse recorte ainda precisa ser registrada. A rodada formal ainda não contém código e resultados próprios. O pacote inclui o piloto exploratório EXP-UX-01, com código e verificações internas, descrito separadamente em 07_IMPLEMENTACAO_E_EVIDENCIAS.

## 2. Desenho proposto e ponto final

Uma rodada principal R1, como demonstração restrita de viabilidade. A escolha reduz custo para a dupla e não permite generalização estatística. Replicações independentes R2/R3 não estão incluídas no plano inicial: se desejadas, devem ser pré-registradas antes da primeira rodada, preservando todas as tentativas. Uma melhoria M1 após R1 é outra rodada, claramente separada, e não substitui o resultado inicial.

Orçamento candidato: até 120 minutos de execução ativa da sessão, no máximo dois ciclos internos completos de teste/correção após a primeira versão compilável. Registrar ambas as restrições e parar quando a primeira for alcançada. Não reiniciar contador para obter resultado melhor. Ao terminar, fixar commit final mesmo se build falhar. Intervenção humana permitida: configuração de ambiente e esclarecimentos já documentados; alteração manual de código/requisito exige registrar desvio e classificar a rodada como assistida ou inválida conforme o que mudou. QA só entrega feedback após esse ponto final.

Essas escolhas devem ser ratificadas antes de R1. Modelo, versão, ferramenta, sistema, navegador e commit inicial não foram inventados; são campos obrigatórios no arquivo de configuração da rodada.

## 3. Hipóteses e decisões separadas

H0 operacional: C < 85%. H1 operacional: C >= 85%, para esta rodada e somente o inventário congelado.

Três decisões distintas:

1. Integridade da medição: baseline, execução e evidências válidas? Sem isso, resultado INCONCLUSIVO, sem percentual aprovado.
2. Limiar numérico: com medição válida, C >= 85% indica limiar observado; C < 85% indica não observado.
3. Prontidão/homologação: adicionalmente verificar críticos e parecer humano. Um crítico com nota 0 bloqueia prontidão, mesmo acima de 85%. Meia nota em crítico não é veto automático nesta proposta; o QA relata o defeito e decide o parecer, sem mudar a regra depois.

## 4. Métrica e rubrica

C = 100 x soma(notas) / N. Pesos iguais. N é o conjunto aprovado e congelado; atualmente existem 66 critérios candidatos. Não remover N/A após geração. Não arredondar antes de comparar o limiar; apresentar duas casas decimais.

Cada ID possui CA-A e CA-B. Nota 1 exige ambos completos; 0,5 exige A inteiro e B executado com falha documentada; 0 quando A não está inteiro ou não existe prova suficiente ao encerrar avaliação real. Antes da avaliação, deixar nota vazia. Se A inclui 21 combinações de tela/resolução, todas são necessárias para A. Rubrica específica e casos estão em 05_CASOS_E_RUBRICAS.md. Dois revisores devem discutir exemplos de pontuação antes da geração e registrar divergências resolvidas.

A unidade pontuada é a obrigação definida pelo ID, não linhas de código, quantidade de screenshots nem número de testes. Granularidade e pesos são limites de construto; informar resultados por categoria e falhas críticas junto de C.

## 5. Tratamento, resposta e controles

Tratamento/fator fixo: especificação estruturada v1.1 e contexto aprovado. Resposta: conformidade do produto gerado. Não há grupo comparador; não se alega superioridade causal do template.

Controlar e registrar: modelo/versão, modo, configuração disponível, data, ferramenta e plugins, sistema/runtime/dependências, commit inicial, tempo, prompts complementares e intervenções. Habilidades e AGENTS efetivamente carregados devem ser copiados para contexto congelado ou documentados como ausentes. Memória experimental desativada; sessão limpa, sem histórico de outras rodadas. Ferramenta que não permite fixar um parâmetro deve ter essa limitação registrada.

## 6. Antes da geração

Preencher 07_CONFIGURACAO_RODADA.json com fatos e aprovações. Anexar registro de aprovação do escopo/fonte, decisões e assinatura de QA, além dos snapshots de contexto efetivo. O congelador inclui todos os insumos especificados e exige as sete imagens. Manifesto não substitui aprovação humana.

Comando, a partir da raiz do pacote: `python 04_AGENTES_E_SCRIPTS/congelar_baseline.py --raiz . --config 03_EXPERIMENTO/07_CONFIGURACAO_RODADA.json --saida 03_EXPERIMENTO/BASELINE_R1.json`.

A configuração distribuída está pendente, por isso o comando deve recusar o congelamento agora. Só completar aprovações com evidência real.

## 7. Geração, testes e coleta

Executar o prompt da baseline, guardar transcript e commits. Falha de build é resultado da tentativa e não é descartada. Rodar testes internos e registrar saída, comando, ambiente e evidência. Handoff ao QA independente inclui aplicação e limites conhecidos, não somente resumo do agente.

QA executa os 66 TC, registra A/B, bugs, notas e caminhos relativos de provas existentes. Copiar a ficha em branco por rodada; não preencher o modelo original. Provas positivas precisam de arquivos locais existentes: vídeo, imagem, log ou relatório. Links externos podem ser referenciados num arquivo local com verificação humana registrada; existência do arquivo não prova a verdade do conteúdo.

Guardar manifesto de evidências, com rodada, commit, SHA256 e IDs de critérios sustentados por cada arquivo. O avaliador e o revisor independente da evidência não podem ser os autores do código declarados. A função de avaliação científica do QA não se confunde com o responsável por elaborar os documentos UX.

## 8. Cálculo e parecer

`python 04_AGENTES_E_SCRIPTS/calcular_conformidade.py --raiz . --baseline 03_EXPERIMENTO/BASELINE_R1.json --avaliacao caminho/avaliacao_R1.csv --evidencias caminho/evidencias_R1.json --saida caminho/calculo_R1.json`

A calculadora confere baseline, N, IDs, notas, avaliadores, manifesto e hashes dos arquivos de prova. Saída é cálculo estrutural preliminar, não homologação automática nem validação do conteúdo de vídeos. O QA revisa provas e assina o parecer final no relatório. Nenhum arquivo de saída existente é sobrescrito.

## 9. Ameaças e limitações

Uma rodada não demonstra confiabilidade geral. Critérios não são amostras estatísticas independentes. Não produzir p-valor a partir da contagem de IDs. Limitações: julgamento de subaceites, escolhas de escopo, influência de contexto, ambiente, iterações internas e ausência de comparação causal. Manter falhas, dados brutos e intervenções para permitir auditoria. A bibliografia em REFERENCIAS.md apoia os conceitos; não valida o resultado ainda inexistente.

## 10. Melhoria

Se C ficar abaixo de 85%, relatar falhas reais e sua causa provável/confirmada. Ajuste de código gera novo commit e reteste; ajuste de requisito gera nova baseline. Não misturar medições. M1 deve registrar o que mudou e não ser apresentada como repetição independente de R1.

## Regra de preenchimento A/B

Na avaliação final, registrar PASSOU, FALHOU ou NAO_COMPROVADO em resultado_a e resultado_b. Nota 1 requer PASSOU/PASSOU; 0,5 requer PASSOU/FALHOU; qualquer NAO_COMPROVADO ou falha de A produz zero. Não usar B não executado como meia nota. Enquanto a rodada/avaliação não ocorreu, manter campos e nota em branco. Ausência total de experimento não é pontuação zero do software.
