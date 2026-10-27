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

# Handoff UX, QA e reteste

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Revisão:** 1.1 - 21/10/2026. **Situação:** pré-experimental; sem conformidade de software comprovada.

## Responsabilidades

A dupla UX prepara e revisa requisitos, referências visuais, fixtures e testes internos. Autores da geração e intervenções serão identificados antes da rodada; não se presume que ambos os alunos produziram código. O grupo QA, a designar, executa avaliação independente e assina evidências. Backend, contratos reais, autenticação, integrações e testes entre serviços dependem das equipes externas, fora da conformidade UX.

## Entrada no QA

- Fonte e recorte confirmados; decisões ratificadas; baseline com hashes válida.
- Código do frontend e commit final real, instruções de ambiente e execução reproduzíveis.
- Histórico da sessão, prompts, contexto, tempo e correções internas registrados.
- Inventário de 66 critérios e 66 TC revisados antes da geração; modelo de avaliação copiado para a rodada.
- Evidência de build e testes internos, inclusive falhas; lista de defeitos conhecidos.

Sem código ou execução, a entrega ao QA é preparação documental, não teste realizado. Falha de build não deve ser apagada da rodada; o QA registra o impedimento e os critérios não comprovados.

## Camadas de teste previstas

| Camada | Responsável | Verificação e registro |
|---|---|---|
| Unitário | Autores do frontend | Cálculo monetário, filtros, datas e validadores; logs ligados aos TC pertinentes |
| Componente | Autores do frontend | Estados, campos, foco e mensagens; exemplos positivos, negativos e limites |
| E2E | UX interno e QA independente | Sete fluxos no navegador; ações, persistência de sessão, cancelamento, recuperação e evidência de execução |
| Responsividade | QA | 21 combinações de tela/resolução da QUAL-01, mais zoom/reflow especificados |
| Acessibilidade | QA | Teclado, foco, nomes, contraste, erros e semântica; automático e manual, sem declarar certificação WCAG integral |
| Usabilidade exploratória | UX com participantes a definir | Tarefas, consentimento, dificuldades e tempo observados; complementar, sem criar nota extra ou alegar validação com usuários inexistentes |
| Integração real | Equipes externas | Contratos e serviços reais; relatório separado, sem extrapolar mocks do frontend |
| Regressão | Autores e QA | Reexecutar casos afetados e fluxos críticos relacionados, com novo commit |

Esta lista não declara ferramentas ou suítes já implementadas. Os testes Python do pacote verificam os instrumentos de medição, não essas camadas do produto.

## Defeitos e reteste

Registrar BUG-ID, TC/critério, versão/commit, ambiente, pré-condição, passos, esperado, obtido, severidade, evidências e responsável. Fluxo: ABERTO → EM_CORRECAO → PRONTO_PARA_RETESTE → FECHADO ou REABERTO. Fechar somente após evidência de reteste no novo commit.

Reteste preserva avaliação inicial, relaciona os bugs resolvidos e identifica regressões. Mudança de requisito exige revisão e nova baseline. Mudança de código após o ponto final pertence a M1 ou rodada identificada; não substituir silenciosamente R1.

## Saída

Todos os critérios com A/B e nota final, incluindo zeros justificados quando não comprovados; evidências revisadas; cálculo estrutural válido; relatório de defeitos; parecer independente sobre limiar e críticos. A conclusão do experimento pode ser negativa: saída de avaliação não equivale a aprovação do software.

**Estado atual:** nenhuma dessas camadas de teste do produto foi executada nesta revisão. QA independente e integração externa ainda não designados/comprovados.
