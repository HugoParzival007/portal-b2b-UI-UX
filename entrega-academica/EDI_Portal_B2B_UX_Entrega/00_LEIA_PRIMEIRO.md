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

Detalhes, comandos, versões e lacunas: [relatório de continuidade](RELATORIO_CONTINUIDADE_AUTONOMA.md). Provas atuais completas e matriz dos 66: 07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA. Fontes recebidas e medições intermediárias preservadas. A conferência histórica de 609 arquivos é uma afirmação do material recebido: nesta pasta reduzida só seis dessas provas estavam disponíveis, íntegras; 603 estavam ausentes. A rodada nova contém suas próprias provas completas conferidas por SHA256.

**Entrega e reprodução:** demonstrar o HTML atual; executar `python EXECUTAR_CONTINUIDADE.py` a partir de frontend. O launcher não tem pause, faz build antes do congelamento, gera logs/manifesto/ZIP e retorna 1 quando há provas pendentes. O dossiê e slides anteriores retratam 1.2.3; usar também os suplementos de continuidade. Sem assinatura inventada, acesso ao EAD ou conformidade global.


---

**Registro anterior preservado abaixo. Valores, versões e pendências referem-se à sua data; o estado vigente é o adendo acima.**

# EDI - Portal B2B UX | Resultado exploratório de 26/10/2026

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. **Produto:** 1.2.3. **Instrumento:** 2.0.1.

Na avaliação exploratória do produto 1.2.3 com o instrumento 2.0.1, foram executadas 132 rotinas A/B sobre 66 critérios candidatos. A pontuação automática foi de **58/66 pontos (87,88%)**, ultrapassando numericamente o limiar de 85%. Oito critérios permaneceram não comprovados e receberam zero, sem exclusão do denominador. Não foram registradas divergências automáticas. Revisão manual, aceite do recorte e homologação independente permanecem pendentes.

## Arquivos para usar

Quatro entregas em 01_ENTREGAS_EDI: processo, modelo Markdown genérico, instruções e relatório técnico atualizado. Estudo de caso e sete referências originais em 02_ESTUDO_DE_CASO_UX. Inventário, rubricas e protocolo formal em 03_EXPERIMENTO. Prompt/scripts em 04_AGENTES_E_SCRIPTS. Defesa, matriz e slides em 06_APRESENTACAO. Código e medições em 07_IMPLEMENTACAO_E_EVIDENCIAS.

Abra PDF/EDI_Portal_B2B_UX_Atualizado.pdf para o dossiê, 06_APRESENTACAO/Portal_B2B_Slides_Atualizados.pptx ou .pdf para apresentar e 07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/Portal_B2B_Demonstracao.html para demonstrar. O HTML funciona com dados fictícios sem depender do backend. Recarregar apaga o estado local.

## Situação separada por evidência

| Etapa | Estado |
|---|---|
| Processo/modelo/guia | Documentação preparada e editável |
| Frontend UX | Implementado e avaliado no produto 1.2.3 |
| Avaliação automática dos 66 | Executada: 58/66 pontos = 87,88% |
| Verificações manuais | Oito critérios não comprovados, com zero |
| R1 formal do protocolo | Não executada sob todos os controles previstos |
| Homologação/aceite do professor | Não registrados |
| Produto global com backend | Não avaliado |

O limiar foi observado automaticamente no recorte UX. A EDI completa ainda não está demonstrada em todos os aceites e controles adotados. Não afirmar conformidade global ou aprovação humana. A referência docente é a transcrição fornecida; o EAD não foi acessado.

## Preservação e envio

As duas avaliações amplas e as três rodadas anteriores foram preservadas. A primeira ampla registrou 77,27% brutos e defeitos de executor; a nova avaliação não apaga esse histórico. Fontes antigas em 05 e historico são referências, não estado atual.

PDF facilita leitura; Markdown é o artefato solicitado e permanece no ZIP. O anexo original RESULTADOS_66_20261026_083352.zip contém todas as capturas/traces. Enviá-lo junto se o professor solicitar provas completas. O pacote traz resultados, CSV, manifestos e relatórios, com os caminhos originais para rastrear as provas.
