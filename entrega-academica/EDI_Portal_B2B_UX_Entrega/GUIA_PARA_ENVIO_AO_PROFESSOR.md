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

# Arquivos para o professor

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. Atualização: 26/10/2026.

## Envio recomendado

1. Portal_B2B_UX_Pacote_Atualizado.zip: quatro entregas Markdown, PDFs, estudo de caso, sete imagens originais, instrumentos, código frontend e resultados reais.
2. RESULTADOS_66_20261026_083352.zip: anexo original de provas completas da rodada avaliada. Mantê-lo sem alterações.
3. Portal_B2B_Slides_Atualizados.pptx para apresentar e PDF dos slides como alternativa de leitura; ambos já constam no pacote principal.

O dossiê PDF e o relatório técnico podem ser enviados separados para facilitar a correção, mas não substituem o modelo Markdown. O formato obrigatório de submissão depende do EAD, não consultado diretamente.

## Frase de apresentação correta

Na avaliação exploratória do produto 1.2.3 com o instrumento 2.0.1, foram executadas 132 rotinas A/B sobre 66 critérios candidatos. A pontuação automática foi de **58/66 pontos (87,88%)**, ultrapassando numericamente o limiar de 85%. Oito critérios permaneceram não comprovados e receberam zero, sem exclusão do denominador. Não foram registradas divergências automáticas. Revisão manual, aceite do recorte e homologação independente permanecem pendentes.

A interface roda localmente com dados simulados; não depende das equipes de backend para a demonstração. Integração e conformidade global não foram avaliadas. Os críticos GLB-09/10 seguem sem comprovação e bloqueiam prontidão pela regra adotada no protocolo do grupo. O professor precisa decidir o aceite do recorte e a suficiência dos resultados para a atividade.
