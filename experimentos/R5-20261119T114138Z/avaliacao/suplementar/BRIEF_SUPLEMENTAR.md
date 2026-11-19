# Brief — verificação técnica suplementar R5 (não é homologação humana)

Produto: execute **somente** a cópia `experimentos/R5-20261119T114138Z/avaliacao/suplementar/execucao_produto/` (igual por hash ao congelado). Inicie `cd` nela e `PORT=<sua porta> node server.js`. Não altere nenhum arquivo do produto, de `geracao_inicial/`, `entrada/`, das planilhas ou de `avaliacao/evidencias/`.

Critérios: leia a linha do seu ID em `entrada/01_INVENTARIO_CRITERIOS.csv` (A = `resultado_esperado`, B = `complemento`) e a seção `### TC-<ID>` em `entrada/05_CASOS_E_RUBRICAS.md`. Não use como prova as conclusões de avaliações anteriores (`avaliacao/parcial/`, planilha A, `evidencias/`): refaça as execuções.

Ferramentas: Playwright `require('C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright')` (só a biblioteca), Chrome do sistema `C:/Program Files/Google/Chrome/Application/chrome.exe`, axe-core `C:/Projetos/portal-b2b-UI-UX/site/node_modules/axe-core/axe.min.js`. Não leia nada mais em `site/` nem em `experimentos/R1*–R4*`.

Saídas: scripts em `avaliacao/suplementar/instrumentos/<BLOCO>/`, evidências (JSON, PNG, traces Playwright `.zip`) em `avaliacao/suplementar/evidencias/<ID>/`. Arquivo `avaliacao/suplementar/<BLOCO>.csv` com cabeçalho exato:
`id,resultado_a,resultado_b,nota_tecnica,evidencia,metodo,limitacoes`
Valores de resultado: `PASSOU`, `FALHOU`, `NAO_COMPROVADO`. Nota técnica pela rubrica (1 = A e B PASSOU; 0,5 = A PASSOU e B FALHOU; 0 caso contrário). PASSOU só com prova executada nesta verificação. Se a rubrica exige algo que você não pode executar (por exemplo, anúncio efetivo de leitor de tela, zoom nativo), aquele subaceite fica `NAO_COMPROVADO` e o motivo vai em `limitacoes`. Nunca escreva que houve verificação humana.

Devolva: por ID, A, B, nota técnica e motivo em uma frase; comandos executados; falhas do instrumento. Encerre o servidor que iniciou (só pela sua porta/PID).
