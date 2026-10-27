# Adendo metodológico - média ponderada - 26/10/2026

**Versão metodológica 1.2, exploratória e posterior ao conhecimento dos resultados.** Fórmula vigente da reanálise: **C_ponderado = 100 × soma(peso_i × nota_i) / soma(peso_i)**. As notas 1/0,5/0, criticidades e os 66 IDs permanecem.

O protocolo anterior já definia pesos iguais. A configuração explícita 10_PESOS_IGUAIS_1_0_0.json mantém peso 1 em todos os IDs: **58/66 = 87,878787...%**. A configuração 11_PROPOSTA_PESOS_CRITICOS_1_0_0.json é somente proposta CRITICO=2/NORMAL=1: **69/79 = 87,341772...%**, pendente de confirmação. Não há aprovação de pesos, homologação ou definição prospectiva presumidas.

Todos os critérios, inclusive não comprovados, mantêm peso no denominador. A comparação do limiar usa valores exatos, antes de arredondar. Bloqueio/interrupção não produz percentual. Críticos GLB-09/10 com zero continuam bloqueando prontidão separadamente do percentual. A nova análise reutiliza notas da rodada 1.2.5; não houve nova execução do navegador pela mudança da fórmula.

Calculadora atual da reanálise: **04_AGENTES_E_SCRIPTS/calcular_conformidade_ponderada.py**. Um comando em frontend: **python EXECUTAR_REANALISE_PONDERADA.py**. O instrumento/browser 2.0.1 e a calculadora formal simples anteriores são históricos preservados. Consulte RELATORIO_REANALISE_PONDERADA.md e ponderada-v1 para configuração, resultados e validação.

**Registro anterior preservado abaixo; fórmulas/percentuais simples são históricos.**

---

# Adendo de continuidade - 26/10/2026

**Estado vigente da continuidade:** produto **1.2.5**, instrumento **2.0.1**. Nova avaliação exploratória local: **132 rotinas A/B, 58/66 pontos = 87,878787...%**, sem divergências automáticas e com insumos congelados intactos. Oito notas zero e críticos UX-GLB-09/10 permanecem: provas adicionais não substituem confirmações manuais nem homologação.

Reparo comprovado: menu mobile fechado recebia Tab fora da tela; menu aberto deixava foco sair para o fundo. Corrigidos visibilidade, foco e isolamento do fundo. Revisão apontou uma regressão intermediária de Escape na confirmação de formulário; foi reproduzida, corrigida e retestada na versão 1.2.5.

Passaram 26 testes do modelo, cinco da pontuação e dez verificações complementares. Foram coletadas 21 combinações de tela/resolução e zoom **nativo de 200%** nas sete rotas, com chrome.tabs.setZoom/getZoom, sem CSS zoom ou deviceScaleFactor. Axe manteve 16 nós de contraste inconclusivo; não são 16 defeitos confirmados. Anúncio efetivo por leitor de tela e QA humano não foram executados.

Detalhes, comandos, versões e lacunas: [relatório de continuidade](../RELATORIO_CONTINUIDADE_AUTONOMA.md). Provas atuais completas e matriz dos 66: ../07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA. Fontes recebidas e medições intermediárias preservadas. A conferência histórica de 609 arquivos é uma afirmação do material recebido: nesta pasta reduzida só seis dessas provas estavam disponíveis, íntegras; 603 estavam ausentes. A rodada nova contém suas próprias provas completas conferidas por SHA256.

**Entrega e reprodução:** demonstrar o HTML atual; executar `python EXECUTAR_CONTINUIDADE.py` a partir de frontend. O launcher não tem pause, faz build antes do congelamento, gera logs/manifesto/ZIP e retorna 1 quando há provas pendentes. O dossiê e slides anteriores retratam 1.2.3; usar também os suplementos de continuidade. Sem assinatura inventada, acesso ao EAD ou conformidade global.


---

**Registro anterior preservado abaixo. Valores, versões e pendências referem-se à sua data; o estado vigente é o adendo acima.**

# Entrega 4 - Relatório técnico do experimento

**Atualização:** 26/10/2026. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. Produto 1.2.3, instrumento 2.0.1.

## Resumo e conclusão observada

Na avaliação exploratória do produto 1.2.3 com o instrumento 2.0.1, foram executadas 132 rotinas A/B sobre 66 critérios candidatos. A pontuação automática foi de **58/66 pontos (87,88%)**, ultrapassando numericamente o limiar de 85%. Oito critérios permaneceram não comprovados e receberam zero, sem exclusão do denominador. Não foram registradas divergências automáticas. Revisão manual, aceite do recorte e homologação independente permanecem pendentes.

Esse resultado é empírico e exploratório. A R1 confirmatória do protocolo original continua não executada nos controles nele definidos. Não foram presumidos baseline aprovada por humano, configuração completa da LLM, sessão limpa ou avaliador QA humano independente. O frontend usa dados fictícios e não mede backend, segurança de autenticação ou integração global.

## 1. Problema, objetivo e hipóteses

Problema: especificações ambíguas permitem diferentes interpretações pela LLM. Pergunta: o frontend gerado a partir do documento Markdown atende pelo menos 85% do inventário UX candidato? Objetivo desta etapa: observar uma medida rastreável desse frontend por critérios A/B predefinidos.

H0 operacional: C < 85%. H1 operacional: C >= 85%. Não se realizou teste estatístico de significância, amostragem aleatória ou comparação com um template de controle. O limiar numérico foi observado nesta rodada exploratória. A hipótese confirmatória da R1 permanece inconclusiva, conforme os controles originais não satisfeitos; o resultado não prova superioridade causal do método.

## 2. Método realmente executado

O piloto EXP-UX-01 preservou documentos, protótipo, fixtures e imagens antes da implementação. A geração assistida por Codex/LLM usou o documento preenchido, decisões, referências e prompt registrado em `07_IMPLEMENTACAO_E_EVIDENCIAS/PROMPT_E_CONTEXTO_DO_PILOTO.md`. A sessão teve contexto anterior e correções. Modelo comercial completo, versão de backend, temperatura e todos os parâmetros não foram exportados e não serão inferidos. Linguagens: HTML, CSS e JavaScript, estado em memória, sem backend.

O modelo genérico e o prompt reutilizável estão em E2 e na pasta 04. Eles são artefatos do processo; não se afirma que o prompt genérico foi o único contexto da geração exploratória. Código e história Git permitem inspecionar intervenções, não reconstruir parâmetros indisponíveis.

Após três rodadas da suíte selecionada de 33 verificações, foram realizadas duas avaliações amplas de 132 rotinas A/B, uma por subaceite dos 66 IDs. A primeira identificou também defeitos do executor. Produto e instrumento foram corrigidos e o inventário, denominador, rubricas e regras de nota foram preservados. A segunda rodada reexecutou todos os 132 callbacks, não apenas as falhas. Não são replicações independentes de primeira geração nem repetição formal da R1.

Antes da rodada atual, o executor copiou os insumos e registrou hashes; serviu a cópia congelada. Ao final, verificou que os arquivos não mudaram durante a avaliação. Esse congelamento técnico anterior à medição não equivale a aprovação humana ou congelamento da geração inicial.

## 3. Variáveis e controles

| Elemento | Definição efetivamente observável |
|---|---|
| Tratamento | Especificação Markdown, decisões, fixtures, referências e contexto assistido do piloto |
| Variável dependente | Pontos A/B, C automático, divergências e não comprovados por ID |
| Controles da avaliação | Mesmo produto 1.2.3, instrumento 2.0.1, inventário de 66 IDs, dados sintéticos, rubricas e cópia congelada |
| Controles ausentes | Aprovação prévia humana, geração limpa, registro completo do modelo, avaliação humana independente |
| Intervenções | Correções registradas de produto e executor, sem alterar requisitos/rubricas para elevar nota |
| Unidade e número | Um frontend de sete telas. Duas avaliações amplas em versões sucessivas, caráter diagnóstico e reteste completo |
| Justificativa | Cobrir o inventário integral e verificar reparos; não estimar confiabilidade entre gerações ou projetos |

## 4. Ambiente e versões reais

Execução recebida: **26/10/2026, 08:34:10-08:36:00, America/Sao_Paulo** (11:34:10.033Z-11:36:00.060Z), duração aproximada de 110 segundos da avaliação A/B, sem representar o tempo de geração. Rodada `avaliacao66-2026-10-26T11-34-10-029Z`.

Windows win32 x64, release 10.0.26300; Node v24.13.1; Chromium reportado 151.0.7922.34; Playwright 1.62.1; axe-core 4.10.3; executável local Python314 reportado pelo ambiente, sem versão detalhada coletada por comando. Valores extraídos do resultado original, não preenchidos por expectativa.

O código e o instrumento avaliados correspondem aos hashes da baseline técnica. Os 609 arquivos listados no manifesto de provas foram conferidos após o recebimento, sem divergência. Todos os arquivos de entrada disponíveis localmente coincidiram com o snapshot recebido. Isso demonstra integridade dos bytes auditados, não autenticação independente do computador ou identidade do operador.

## 5. Critérios, instrumentos e cálculo

Inventário fixo de 66 IDs e duas rubricas por critério. Nota 1: A e B comprovados; 0,5: A completo e B realmente executado com falha documentada; 0: A falhou ou qualquer subaceite não foi comprovado. Antes de iniciar, notas vazias. Nenhum ID foi excluído depois de observar o resultado.

`C = 100 × soma(notas) / N = 100 × 58 / 66 = 87,878787...%`.

São 58 notas 1, zero notas 0,5 e oito notas 0. O limiar é comparado antes do arredondamento. Partes técnicas automatizadas: 131 PASSOU e uma NAO_COMPROVADO por contraste incompleto; isso não equivale a 131 aprovações finais, pois há confirmação manual exigida por subaceites. Não foram detectadas falhas automáticas. As oito lacunas manuais mantiveram zero no cálculo conservador.

Instrumentos: runner Playwright/axe, oráculos de fixture, funções puras utilizadas pelo produto, scoring com cinco testes, CSV por ID, logs de ações, HTML, capturas e traces, relatório por rodada e manifesto SHA256. Passaram também 26 testes de regras no computador do aluno. Esses 26 e cinco testes não entram no denominador 66 nem são resultados adicionais de requisitos.

## 6. Resultados por categoria

| Categoria | N | Pontos | C automático |
|---|---|---|---|
| GLB | 12 | 8 | 66,67% |
| DASH | 7 | 5 | 71,43% |
| FOR | 8 | 8 | 100,00% |
| DEM | 8 | 8 | 100,00% |
| NEG | 8 | 7 | 87,50% |
| PED | 7 | 7 | 100,00% |
| FRT | 8 | 8 | 100,00% |
| RAS | 8 | 7 | 87,50% |

## 7. Critérios ainda não comprovados

| Critério | Nota mantida | Verificação restante |
|---|---|---|
| UX-GLB-08 | 0 | Confirmar anúncio do feedback com tecnologia assistiva; parte automática passou. |
| UX-GLB-09 | 0 | Validar percurso integral de teclado, ordem, foco em modais e retorno ao gatilho; crítico. |
| UX-GLB-10 | 0 | Conferir foco, semântica e contraste manual. Axe reportou 16 nós inconclusivos nas sete rotas, sem violações automáticas; crítico. |
| UX-GLB-11 | 0 | Conferir legibilidade nas 21 combinações e zoom real de 200%; reflow automatizado não substitui zoom. |
| UX-DASH-01 | 0 | Conferir legibilidade do título/contexto nas três resoluções. |
| UX-DASH-03 | 0 | Conferir interpretação ilustrativa do fluxo e distinção dos status de pedidos. |
| UX-NEG-03 | 0 | Conferir destaque ilustrativo, CIF/FOB e ausência de recomendação de custo posto sem frete conhecido. |
| UX-RAS-06 | 0 | Conferir indicação visível de dados fictícios e ausência de dados pessoais/links reais. |


GLB-09 e GLB-10 são críticos. Pelo protocolo do próprio grupo, nota zero nesses IDs bloqueia prontidão/homologação mesmo com C acima de 85%. As exigências de independência e assinaturas são controles adotados pelo projeto; não foram atribuídas literalmente ao professor.

Axe: nenhuma violação registrada nas regras executadas. Os sete relatórios de contraste apresentam 16 nós inconclusivos no total. Isso não confirma 16 defeitos e tampouco aprova contraste/acessibilidade integral. Zoom real e leitura por tecnologia assistiva não foram substituídos por inferências do DOM.

## 8. Histórico e interpretação das mudanças

| Série | Resultado real | Interpretação |
|---|---|---|
| Suíte selecionada, rodada 1 | 19/33 verificações | Falhas de localização de controles |
| Suíte selecionada, produto 1.2.1 | 31/33 | Duas falhas responsivas remanescentes |
| Suíte selecionada, produto 1.2.2 | 33/33 | Suíte selecionada aprovada, sem medir C |
| Avaliação ampla 1, produto 1.2.2 / instrumento 2.0.0 | 51/66 = 77,27% bruto | Defeitos de seletores/oráculos invalidam uso como conformidade final |
| Avaliação ampla 2, produto 1.2.3 / instrumento 2.0.1 | 58/66 = 87,88% automático | Resultado exploratório real com oito lacunas zeradas |

Foram corrigidas duas falhas reais da negociação: etapas ausentes e foco perdido após seleção. Também se corrigiram localizadores ambíguos e oráculos do executor. Os detalhes estão em `frontend/REVISAO_PRIMEIRA_AVALIACAO_66.md`. O aumento não pode ser atribuído apenas à melhoria do software, porque o instrumento também mudou. Notas originais foram preservadas; não foram corrigidas retrospectivamente nem misturadas entre versões.

## 9. Evidências e reprodutibilidade

Em `07_IMPLEMENTACAO_E_EVIDENCIAS/AVALIACAO_66_REAL/rodada_2`: RESULTADO_66.json, AVALIACAO_66.csv, MANIFESTO_PROVAS.json, baseline técnica, logs e saídas axe. A avaliação CSV registra todos os 66 IDs, notas e caminhos das provas A/B. O manifesto referencia os caminhos completos do anexo original, não todos presentes na cópia reduzida do pacote.

Anexo completo recebido: `RESULTADOS_66_20261026_083352.zip`, SHA256 `7ce4acdc77f0376a6ad2a284acbb9f7f1bebfe01402a472a8f4a82d68c042ed9`. Preservar e enviar esse ZIP junto do pacote se forem necessárias todas as capturas e traces. O pacote acadêmico inclui a proveniência e os dados tabulares, sem duplicar esses arquivos de navegador.

Reprodução: extrair frontend em pasta nova, instalar Node e Python compatíveis, executar `EXECUTAR_AVALIACAO_COMPLETA_WINDOWS.cmd`. O script verifica testes, instala versões fixadas de Playwright/axe, prepara Chromium, congela entradas, avalia e cria ZIP local. Não envia resultados automaticamente. Não é necessário repetir a rodada apenas para mudar o texto dos relatórios. Geração idêntica não é garantida pela ausência de parâmetros completos da LLM.

## 10. Independência, aprovações e limitações

Operação local e envio do anexo: usuário Hugo, conforme a conversa. Medição: script automático. Consolidação: assistência de LLM. Revisão metodológica adicional: outro agente read-only, sem substituir humano QA. Eduardo consta como integrante informado, sem atribuição inventada de tarefas executadas ou assinatura. Avaliador humano independente: não registrado. Recorte UX, decisões candidatas e aprovações formais: não ratificados documentalmente.

Acesso direto ao EAD não ocorreu; a referência é a transcrição fornecida. Aceite final pelo professor e suficiência do recorte frontend não podem ser presumidos. Backend, microsserviços, persistência real, transações, segurança integrada, logística real e conformidade global não foram avaliados.

Ameaças: mesmo ecossistema de agentes gerou e mediu; automação cobre aspectos observáveis limitados; critérios têm granularidade e dependências; intervenção exploratória e correções introduzem aprendizado; uma aplicação e uma sequência não representam outros projetos. Sem grupo de controle, não se mede efeito causal do template. Sem amostragem probabilística, não se fazem intervalos de confiança ou generalizações estatísticas.

## 11. Parecer e próximos registros mínimos

**O limiar numérico de 85% foi observado na avaliação automática exploratória do recorte UX.** A medição conservadora é 87,88%, com oito não comprovados zerados. Esse avanço já pode ser apresentado com as evidências originais.

**Homologação formal do protocolo: pendente. EDI completa: não demonstrada em todos os controles/aceites adotados.** Completar manualmente as oito lacunas com evidências datadas e revisor identificado, registrar aceite do recorte e decisões; obter parecer independente se mantido esse protocolo. Não produzir aprovações retroativas. Se o grupo mantiver a R1 confirmatória, executá-la prospectivamente sob seus controles; eventual revisão do protocolo deve ser justificada e datada, sem rebatizar este piloto como R1.

A versão anterior deste relatório permanece em historico/documentacao_antes_avaliacao66. A avaliação formal em branco é um instrumento para a rodada futura; não substitui o CSV exploratório realmente preenchido.
