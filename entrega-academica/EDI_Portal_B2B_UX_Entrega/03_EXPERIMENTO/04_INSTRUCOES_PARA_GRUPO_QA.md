# Adendo metodológico - média ponderada - 26/10/2026

**Versão metodológica 1.2, exploratória e posterior ao conhecimento dos resultados.** Fórmula vigente da reanálise: **C_ponderado = 100 × soma(peso_i × nota_i) / soma(peso_i)**. As notas 1/0,5/0, criticidades e os 66 IDs permanecem.

O protocolo anterior já definia pesos iguais. A configuração explícita 10_PESOS_IGUAIS_1_0_0.json mantém peso 1 em todos os IDs: **58/66 = 87,878787...%**. A configuração 11_PROPOSTA_PESOS_CRITICOS_1_0_0.json é somente proposta CRITICO=2/NORMAL=1: **69/79 = 87,341772...%**, pendente de confirmação. Não há aprovação de pesos, homologação ou definição prospectiva presumidas.

Todos os critérios, inclusive não comprovados, mantêm peso no denominador. A comparação do limiar usa valores exatos, antes de arredondar. Bloqueio/interrupção não produz percentual. Críticos GLB-09/10 com zero continuam bloqueando prontidão separadamente do percentual. A nova análise reutiliza notas da rodada 1.2.5; não houve nova execução do navegador pela mudança da fórmula.

Calculadora atual da reanálise: **04_AGENTES_E_SCRIPTS/calcular_conformidade_ponderada.py**. Um comando em frontend: **python EXECUTAR_REANALISE_PONDERADA.py**. O instrumento/browser 2.0.1 e a calculadora formal simples anteriores são históricos preservados. Consulte RELATORIO_REANALISE_PONDERADA.md e ponderada-v1 para configuração, resultados e validação.

**Registro anterior preservado abaixo; fórmulas/percentuais simples são históricos.**

---

# Orientações ao QA independente

**Versão:** 1.1 - 21/10/2026. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Estado:** revisão documental pré-experimental; aprovação humana e execução pendentes.

A dupla UX é Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. Os responsáveis pelo QA ainda devem ser designados; nenhum nome foi presumido. Autor do código não atribui sozinho a nota final.

## Entrada

Receber baseline aprovada, código/commit final, ambiente, comandos reais, fixtures, casos TC e limites. Conferir integridade antes de avaliar. 66 TC atuais são obrigatórios na medição; FE/HQA históricos podem auxiliar exploração, mas não substituem TC nem aumentam N.

## Coleta

Para cada TC, registrar A/B separadamente, obtido, evidências e notas conforme rubrica. Testes de interação exigem execução, não apenas screenshot. Nota vazia enquanto não avaliado. Ao concluir uma avaliação real, item sem prova recebe zero com justificativa. N/A pós-geração é proibido.

Arquivos de prova locais devem constar de manifesto com hash, rodada, commit e IDs sustentados. Revisão humana confirma conteúdo e independência; o script apenas confere estrutura/existência/hashes. Testar positivos, negativos, recuperação, teclado, layout e casos de fronteira previstos. Não marcar PASSOU por aceitar relato do agente.

## Cálculo e parecer

Usar os comandos do protocolo v1.1. Saída da calculadora é preliminar. Assinar registro que separa validade da medição, C>=85, críticos e homologação. Não confundir UX com o produto integral. Reportar todos os defeitos, inclusive em critérios com nota parcial. Reteste identifica novo commit e preserva avaliação anterior.

## Registro do avaliador

Nome/função: a designar. Data: a registrar. Build: a produzir. Estado: NÃO EXECUTADO. Evidências: não coletadas. Parecer: não emitido.

## Handoff após os testes internos

O piloto 1.2.2 já possui 33 verificações de navegador aprovadas (12 interações e 21 layouts), identificadas por hash e rodada. Isso não preenche automaticamente a ficha dos 66 IDs. Consultar o guia na pasta 07 e reutilizar somente provas suficientes para cada A/B. O registro de avaliador acima se refere ao QA humano independente, ainda pendente.
