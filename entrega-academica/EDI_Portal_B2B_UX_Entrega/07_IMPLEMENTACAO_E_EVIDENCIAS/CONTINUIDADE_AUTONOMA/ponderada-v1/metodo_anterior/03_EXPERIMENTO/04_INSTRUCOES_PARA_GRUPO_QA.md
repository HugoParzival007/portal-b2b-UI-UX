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
