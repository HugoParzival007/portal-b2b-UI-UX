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

# Matriz de atendimento ao enunciado - medição real de 26/10/2026

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. Referência: transcrição fornecida pelo usuário, sem consulta ao EAD.

| Exigência | Classificação | Evidência e limite |
|---|---|---|
| A. Processo de análise | ATENDIDA | E1 descreve etapas, papéis, entradas/saídas, validação, rastreabilidade e mudanças |
| B. Modelo Markdown padronizado | ATENDIDA | E2 genérico e reutilizável, mantido editável |
| C. Instruções de preenchimento | ATENDIDA | E3 com campos, exemplos, escrita, checklist e congelamento |
| Utilizar LLM para gerar código | ATENDIDA no piloto | Código frontend gerado com assistência de LLM; configuração completa do modelo indisponível |
| Critérios e métricas | PARCIALMENTE ATENDIDA | 66 IDs, rubricas A/B e cálculo aplicados; ratificação e oito verificações manuais pendentes |
| Experimentação prática | ATENDIDA no piloto | Duas avaliações amplas, a atual com 132 rotinas e hashes verificados |
| Aplicar método científico | PARCIALMENTE ATENDIDA | Pergunta, hipóteses, variáveis, controles, evidências e limites documentados; R1 formal não executada conforme protocolo |
| D. Relatório técnico demonstrando >=85% | PARCIALMENTE ATENDIDA | E4 contém 58/66=87,88% automático exploratório; recorte/aceites, oito lacunas e homologação pendentes |
| Análise e melhorias | ATENDIDA no piloto | Tentativas preservadas, causas de produto/instrumento diferenciadas e reteste completo |
| Aprendizagem colaborativa | PARCIALMENTE ATENDIDA | Hugo e Eduardo identificados; registros específicos de contribuição/validação ainda não apresentados |
| Correspondência com EAD original | NÃO VERIFICÁVEL | Fonte original não acessada |
| Recorte UX aceito como entrega EDI | NÃO VERIFICÁVEL | Sem aceite docente registrado |
| Conformidade global do produto | NÃO VERIFICÁVEL | Backend e integrações fora da medição |

Na avaliação exploratória do produto 1.2.3 com o instrumento 2.0.1, foram executadas 132 rotinas A/B sobre 66 critérios candidatos. A pontuação automática foi de **58/66 pontos (87,88%)**, ultrapassando numericamente o limiar de 85%. Oito critérios permaneceram não comprovados e receberam zero, sem exclusão do denominador. Não foram registradas divergências automáticas. Revisão manual, aceite do recorte e homologação independente permanecem pendentes.

**Parecer documental:** DOCUMENTAÇÃO NECESSITA CORREÇÕES, restritas a registros/decisões e conclusão das provas manuais. Há evidência para apresentar o avanço real e o limiar automático observado, sem nova implementação nesta consolidação. A EDI completa não está comprovada em todos os controles/aceites. Independência, assinaturas e baseline humana são controles assumidos pelo grupo, não exigências literais adicionais atribuídas ao professor.
