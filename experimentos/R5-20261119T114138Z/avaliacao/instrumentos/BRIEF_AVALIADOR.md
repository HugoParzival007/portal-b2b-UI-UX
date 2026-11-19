# Brief do avaliador automatizado — R5-20261119T114138Z, planilha A

Você avalia um frontend gerado por LLM contra critérios ratificados. Não corrige o produto, não pondera, não arredonda e não aproveita notas antigas.

## Fontes (somente estas)
- Critérios: `experimentos/R5-20261119T114138Z/entrada/01_INVENTARIO_CRITERIOS.csv` (colunas `resultado_esperado` = aceite A, `complemento` = aceite B, `acao`, `metodo`, `fixture`, `rota`, rubricas).
- Casos de teste: `entrada/05_CASOS_E_RUBRICAS.md` (seção `### TC-<ID>` de cada critério). A seção "Como executar e pontuar" vale para todos.
- Especificação e contrato, para dúvidas: `entrada/05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX_v1.2.md`, `entrada/06_DECISOES_E_CONTRATOS_UX.md`, `entrada/07_FIXTURES_DEMO.json`. Regra de navegação 2 da seção D foi ratificada: troca explícita de perfil vai à tela inicial do novo perfil.
- Produto (somente leitura): `experimentos/R5-20261119T114138Z/geracao_inicial/produto/`. Inicie com `cd` nessa pasta e `PORT=<sua porta> node server.js` em segundo plano. Pode ler o código-fonte para entender, mas o veredito vem do comportamento observado no navegador.

## Proibido
Ler ou executar `site/`, `experimentos/R1*`–`R4*`, `entrega-academica/**/07_IMPLEMENTACAO_E_EVIDENCIAS`, qualquer avaliação, nota ou relatório anterior, e os testes do gerador (`geracao_inicial/produto/test/`, `geracao_inicial/execucao/`) como base de veredito. Alterar qualquer arquivo fora da sua área de saída. Exceção única: importar Playwright de `C:/Projetos/portal-b2b-UI-UX/site/node_modules/playwright` (só a biblioteca; não abra outros arquivos de `site/`). Navegador: `chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })`. axe-core: `C:/Projetos/portal-b2b-UI-UX/site/node_modules/axe-core/axe.min.js`.

## Como julgar cada critério
1. Execute o TC: preparação, passos, A e B. Escreva scripts Playwright próprios em `avaliacao/instrumentos/<BLOCO>/` (CommonJS `.cjs`, `require` com caminho absoluto acima).
2. `resultado_a` e `resultado_b` ∈ `PASSOU`, `FALHOU`, `NAO_COMPROVADO`. PASSOU só com prova observada (asserção executada, captura ou saída). Dúvida sem prova = `NAO_COMPROVADO`.
3. `nota`: 1 se A e B PASSOU; 0.5 se A PASSOU e B FALHOU; 0 se A FALHOU ou se A ou B estiver NAO_COMPROVADO (B NAO_COMPROVADO com A PASSOU → 0, porque subaceite sem prova = 0).
4. Critérios que **exigem humano** (`UX-GLB-08`, `UX-GLB-09`, `UX-GLB-10`, `UX-GLB-11`, `UX-DASH-01`, `UX-DASH-03`, `UX-NEG-03`, `UX-RAS-06`): rode as verificações automáticas possíveis e descreva-as em `observacao`, mas registre `resultado_a` e `resultado_b` = `NAO_COMPROVADO`, nota 0, e `observacao` começando com `PENDENTE_HUMANO:`. Se a verificação automática achar uma falha objetiva, registre-a como `FALHA_AUTOMATICA: ...` na observação (o humano decide).
5. Evidência: salve saídas/capturas em `avaliacao/evidencias/<ID>/` e cite os arquivos na coluna `evidencia` (caminhos relativos a `avaliacao/`).
6. `avaliador`: `claude-subagente-<BLOCO>`.

## Saída
Arquivo `avaliacao/parcial/<BLOCO>.csv`, UTF-8, cabeçalho exato:
`id,nota,resultado_a,resultado_b,evidencia,avaliador,observacao`
Uma linha por critério do seu bloco, na ordem do inventário. Use aspas CSV quando houver vírgula. Ao final, devolva um resumo curto: por ID, nota e motivo em uma frase; comandos executados; falhas do instrumento. Encerre o servidor que iniciou.
