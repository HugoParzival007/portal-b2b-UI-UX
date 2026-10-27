# Roteiro de apresentação da dupla UX

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Revisão:** 1.1 - 21/10/2026. **Situação:** pré-experimental; sem conformidade de software comprovada.

## 1. Apresentação e recorte

Somos Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade, do grupo de UX. Usamos sete telas do Portal B2B como estudo de caso para um processo de requisitos e um documento padronizado em Markdown. O recorte frontend precisa ser aceito pelo professor; não representa a implementação integral de backend e logística.

## 2. Quatro entregas

Apresentar o processo E1, o modelo genérico E2, o guia E3 e o relatório pré-experimental E4. Mostrar a passagem de uma fonte para um requisito, seu critério A/B, caso TC e evidência ainda a coletar. Explicar os gates documentais DOC e os gates de implementação IMP, sem tratá-los como aprovação já obtida.

## 3. Revisão realizada

Os 66 IDs foram preservados, com especificações e rubricas individualizadas. Há 66 TC diretamente associados; os 54 cenários históricos são auxiliares, não resultados nem itens adicionais do denominador. As propostas de navegação, datas, perfis e dados sintéticos estão registradas para ratificação.

## 4. Experimento proposto

Uma rodada R1, contexto congelado, memória desativada, até 120 minutos ativos e dois ciclos internos após a primeira versão compilável, com orçamento a ratificar. Separar geração, QA independente e homologação. A fórmula é C = 100 x soma(notas) / N. Não alterar N depois de observar o software.

## 5. Evidências e limitações

Na revisão documental foram testados os instrumentos Python. Depois, o piloto produziu código local e passou em 24 testes de regras e sete verificações HTTP. No computador do usuário, a última rodada de navegador passou em 33 verificações: 12 de interação e 21 de layout. Não há percentual de conformidade do software. Uma rodada permitirá observar o recorte naquela execução, sem demonstrar superioridade causal do método nem confiabilidade geral da LLM.

## 6. Encerramento antes do experimento

A documentação foi corrigida para reduzir ambiguidades e tornar a avaliação auditável. Faltam confirmação do enunciado e do recorte, ratificação das decisões, configuração formal e avaliação independente integral. Só depois apresentaremos resultados e conclusão científica.

## Perguntas prováveis

- **PDF substitui Markdown?** Não. O pacote mantém o modelo e a instância em Markdown, conforme a atividade; PDF facilita leitura e apresentação.
- **Os 85% já foram atingidos?** Não há experimento real que permita essa afirmação.
- **Quem avalia?** QA independente a designar, com critérios congelados e provas verificáveis.
- **O que fazer se ficar abaixo?** Registrar a tentativa, analisar falhas e conduzir melhoria identificada, preservando o resultado inicial.
- **Quem aprovou as novas escolhas?** Ninguém foi presumido como aprovador. O registro de decisões explicita o que exige ratificação.

## Demonstração atual

Abrir o HTML do diretório 07 e mostrar as telas e os controles locais. Explicar que há implementação exploratória, e que a suíte selecionada de interação e layout passou; a avaliação integral dos 66 critérios ainda precisa ser concluída. O roteiro não deve afirmar que os 24 testes de regras cobrem os 66 critérios completos.
