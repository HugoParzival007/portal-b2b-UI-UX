# Entrega 4 - Relatório técnico do experimento

**Versão:** consolidada após piloto, 25/10/2026; protocolo formal 1.1 preservado. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Estado:** protocolo formal pendente; piloto exploratório implementado e testado, com resultados internos documentados.

## Resumo

Este trabalho propõe avaliar a geração de um frontend de sete telas a partir de uma especificação estruturada em Markdown. O recorte é UX, com ações de negócio simuladas. A conformidade será medida por QA independente sobre requisitos congelados. **Rodada formal: não executada. Piloto exploratório: implementado, com 33 verificações de navegador aprovadas. Conformidade: não mensurada. Conclusão empírica sobre 85%: pendente.**

## 1. Problema e pergunta

Especificações ambíguas permitem implementações e avaliações diferentes. A pergunta é se a baseline proposta permite a geração de uma aplicação demonstrativa com C >= 85% no recorte aprovado. Não se pretende comprovar o sistema distribuído inteiro nem superioridade causal do modelo de requisitos.

## 2. Objetivo e hipóteses

Objetivo: verificar o limiar numa rodada de geração controlada. H0 operacional: C < 85%; H1: C >= 85%. Medição inválida é inconclusiva. Falha crítica não altera C nem o atendimento numérico, mas bloqueia prontidão segundo a regra prévia. Parecer humano de homologação é separado.

## 3. Método e protocolo

Aplicar integralmente `../03_EXPERIMENTO/02_PROTOCOLO_E_METRICA.md`, versão 1.1. Rodada principal planejada R1; até 120 minutos e no máximo dois ciclos internos de teste/correção após primeira versão compilável. Plano sujeito a ratificação antes da baseline. Nenhum ciclo da R1 formal ocorreu. O piloto exploratório separado teve geração e duas correções, com três execuções de navegador preservadas.

Tratamento fixo: documento estruturado, inventário, rubrica, referências e contexto congelados. Resposta: C e falhas por categoria. Controles: modelo, ambiente, código inicial, ferramentas, tempo e intervenções. A LLM e versões serão registradas quando escolhidas; não são inferidas do agente que revisou a documentação.

## 4. Participantes e responsabilidades

Autores do grupo UX: **Hugo Guilherme Vaz Mesquita** e **Eduardo Souza Andrade**. A divisão concreta de autoria/revisão por requisito será registrada pela dupla. QA independente: a designar. Professor e responsáveis externos: a identificar no aceite do recorte. Não há assinaturas ou aprovações presumidas.

## 5. Instrumentos e fórmula

66 critérios candidatos, rubrica CA-A/CA-B, 66 TC, ficha em branco, configuração de rodada, manifesto de baseline, manifesto de evidências e calculadora. Os 54 cenários anteriores permanecem repertório de apoio. Os instrumentos não equivalem a testes executados.

C = 100 x soma(notas) / N. Nota 1: A+B; 0,5: A completo e B executado com falha documentada; 0: A falhou ou qualquer subaceite não foi comprovado. Antes do experimento, notas vazias. N definitivo só após aprovação. Critério ausente ao final real recebe 0, nunca exclusão posterior para elevar nota.

## 6. Registro da R1 formal - separado do piloto

| Campo | Estado atual |
|---|---|
| Aceitação docente do recorte e fonte | Pendente |
| Aprovação de requisitos/rubrica | Pendente |
| Identificador e hash da baseline | Não gerados |
| Modelo LLM, versão, modo e configuração | Não definidos |
| Ferramentas e contexto efetivo | Não registrados |
| Ambiente, runtime, SO e browser | Não registrados |
| Commit inicial / final | R1 sem commits próprios; o piloto possui histórico e commit avaliado em seção 12 |
| Início, término, duração e ciclos | Não executados |
| Prompts adicionais / intervenções | Não executados |
| Código gerado e build | Não produzidos para R1; frontend exploratório e HTML do piloto acompanham o pacote |
| Avaliadores e revisores QA | Não designados |

## 7. Resultados da R1 e da métrica dos 66 critérios - preencher após avaliação

| Indicador | Resultado |
|---|---|
| N aprovado e avaliado | Não estabelecido experimentalmente |
| Pontos totais | Não mensurados |
| C geral e por categoria | Não mensurada |
| Distribuição de notas | Não coletada |
| Críticos com nota zero | Não avaliados |
| Casos executados, aprovados e falhos | Não executados |
| Evidências auditáveis | Não produzidas |
| Limiar >=85% | Não demonstrado |
| Parecer independente de homologação | Não emitido |

Não usar os dados sintéticos das fixtures nem os testes da calculadora como resultados deste quadro. Anexar avaliação integral, provas, versão e cálculo após execução.

## 8. Análise a realizar

Identificar quais IDs falharam, se o problema é de especificação, implementação, ambiente ou instrumento e qual evidência sustenta a causa. Comparar categorias e criticidade. Reportar a rodada mesmo se build falhar ou C ficar abaixo do limiar. Melhoria futura recebe identificador e baseline próprios quando requisitos mudarem.

## 9. Ameaças à validade

Interna: intervenção humana ou contexto divergente. Construto: granularidade dos IDs, meia nota e cobertura do recorte. Externa: um frontend acadêmico e uma rodada não representam outros projetos/modelos. Conclusão: critérios dependentes, ausência de comparação e falta de replicações impedem inferência causal/estatística ampla. Registrar limitações reais do ambiente sem inventar valores indisponíveis.

## 10. Conclusão atual

A documentação foi revisada e um frontend exploratório foi produzido. O piloto registrou 24 testes de regras e sete verificações HTTP; depois, a versão 1.2.2 passou em 33 verificações de navegador (12 interações e 21 layouts). A avaliação integral dos 66 critérios ainda não ocorreu. Ainda não se pode afirmar conformidade dos 66 critérios nem que a meta de 85% foi atingida. A conclusão empírica dependerá de execução e avaliação independente após aprovação da baseline.

Após medir, informar rodada, modelo, C, evidências, falhas críticas e limites. Se C >=85% com medição válida, o limiar foi observado apenas nesse recorte; prontidão depende de regra de críticos e parecer humano. Se a medição for inválida, registrar inconclusiva sem resultado aprovado.

## 11. Anexos e referências

Anexar enunciado/fonte confirmados, quatro entregas, baseline, decisões, prompt/contexto, código inicial/final, ambiente/comandos, avaliação CSV, manifesto de evidências, arquivos de prova, saída da calculadora e parecer QA. Fontes metodológicas efetivamente consultadas constam de `../06_APRESENTACAO/REFERENCIAS.md`. Normas ISO não consultadas integralmente não são apresentadas como fundamentação verificada.

## 12. Atualização após implementação exploratória

O piloto EXP-UX-01 avançou a implementação local das sete telas e produziu evidências de testes internos. Ele não substitui a rodada formal deste relatório. Consultar `../07_IMPLEMENTACAO_E_EVIDENCIAS/RELATORIO_EXECUCAO_EXPLORATORIA.md`, manifestos, código e logs. Os quadros anteriores se referem à R1 formal, ainda pendente. Nenhuma assinatura, modelo fixado, sessão limpa ou nota dos 66 critérios foi presumida.

### Resultado real do piloto e limites

| Execução interna | Passaram | Falharam |
|---|---|---|
| Primeira rodada recebida | 19 | 14 |
| Reteste 1.2.1 | 31 | 2 |
| Reteste 1.2.2 | 33 | 0 |

A última execução ocorreu em 25/10/2026, 23:33, America/Sao_Paulo. Sete hashes coincidem com o código entregue. Os rótulos dos selects e o mínimo da grid responsiva foram corrigidos sem retirar casos. O artefato avaliado é o commit a8cd8871e357fd21092a553697f89f8972a42c02; Node v22.23.2 e navegador 151.0.7922.34 foram reportados pelo runner no computador do usuário.

Esses dados são reais e permanecem exploratórios: não há baseline previamente aprovada da R1, sessão limpa de geração, configuração completa do modelo ou QA humano independente. Não calcular C usando 33 como denominador. Consultar o resultado original, o relatório consolidado e o guia de avaliação na pasta 07. A ficha formal dos 66 IDs permanece em branco.
