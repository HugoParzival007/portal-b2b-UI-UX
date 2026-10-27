# Adendo metodológico - média ponderada - 26/10/2026

**Versão metodológica 1.2, exploratória e posterior ao conhecimento dos resultados.** Fórmula vigente da reanálise: **C_ponderado = 100 × soma(peso_i × nota_i) / soma(peso_i)**. As notas 1/0,5/0, criticidades e os 66 IDs permanecem.

O protocolo anterior já definia pesos iguais. A configuração explícita 10_PESOS_IGUAIS_1_0_0.json mantém peso 1 em todos os IDs: **58/66 = 87,878787...%**. A configuração 11_PROPOSTA_PESOS_CRITICOS_1_0_0.json é somente proposta CRITICO=2/NORMAL=1: **69/79 = 87,341772...%**, pendente de confirmação. Não há aprovação de pesos, homologação ou definição prospectiva presumidas.

Todos os critérios, inclusive não comprovados, mantêm peso no denominador. A comparação do limiar usa valores exatos, antes de arredondar. Bloqueio/interrupção não produz percentual. Críticos GLB-09/10 com zero continuam bloqueando prontidão separadamente do percentual. A nova análise reutiliza notas da rodada 1.2.5; não houve nova execução do navegador pela mudança da fórmula.

Calculadora atual da reanálise: **04_AGENTES_E_SCRIPTS/calcular_conformidade_ponderada.py**. Um comando em frontend: **python EXECUTAR_REANALISE_PONDERADA.py**. O instrumento/browser 2.0.1 e a calculadora formal simples anteriores são históricos preservados. Consulte RELATORIO_REANALISE_PONDERADA.md e ponderada-v1 para configuração, resultados e validação.

**Registro anterior preservado abaixo; fórmulas/percentuais simples são históricos.**

---

# Portal B2B - frontend 1.2.5 / instrumento 2.0.1

Grupo UX: Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

Abra Portal_B2B_Demonstracao.html para demonstrar as sete telas com dados fictícios e estado em memória. Recarregar apaga os registros. Sem backend.

## Um comando, sem pause

```powershell
python EXECUTAR_CONTINUIDADE.py
```

Pré-requisitos: Python 3 e Node/npm no PATH. O launcher resolve executáveis, verifica versões fixadas de Playwright/axe, reutiliza dependências válidas, prepara Chromium quando necessário, executa os 26 testes de modelo e cinco de pontuação, faz build e só então executa os 132 callbacks em cópia congelada. Acrescenta dez verificações complementares e zoom nativo por extensão local temporária. Gera logs, códigos de saída, manifesto SHA256 e ZIP com CRC e hashes conferidos. Só encerra processos da própria execução. Não envia dados.

Saída 0: sem pendências; 1: avaliação concluída com falhas/provas pendentes; 2: impedimento de infraestrutura. Leia EXECUCAO.json e RESULTADO_66.json. Não interpretar retorno 1 como erro de instalação.

Para reutilizar uma rodada idêntica: `python EXECUTAR_CONTINUIDADE.py --reutilizar-rodada evidencias-66/NOME_DA_RODADA`. O launcher exige todos os hashes de fontes e provas iguais e 132 rotinas completas. Pasta nova de logs/provas complementares é criada. B2B_PYTHON e B2B_CHROMIUM_EXECUTABLE podem indicar executáveis já existentes; nenhum caminho pessoal está fixado no launcher.

## Resultado vigente

Produto 1.2.5 / instrumento 2.0.1: 58/66 pontos = 87,878787...%, 132 rotinas, sem divergências automáticas. Dez verificações complementares passaram. Zoom nativo 200% e 21 combinações coletados. Oito critérios seguem com zero por confirmação manual pendente; GLB-09/10 críticos bloqueiam prontidão no protocolo. Sem QA humano ou homologação formal.

Reparo do menu mobile e regressão intermediária documentados no [relatório](../../RELATORIO_CONTINUIDADE_AUTONOMA.md). JSON/CSV/capturas/traces atuais estão em evidencias-66; resumo e tentativas em ../CONTINUIDADE_AUTONOMA. O CMD original foi preservado como instrumento histórico e contém pause; use o launcher Python para execução autônoma.

Resultados 1.2.3 e 1.2.4 permanecem históricos. Os 609 arquivos da prova recebida não vieram integralmente nesta pasta reduzida. A rodada atual foi coletada localmente com provas completas. Os quatro artefatos acadêmicos e as fontes Markdown permanecem disponíveis. Backend, integrações e conformidade global não foram avaliados.
