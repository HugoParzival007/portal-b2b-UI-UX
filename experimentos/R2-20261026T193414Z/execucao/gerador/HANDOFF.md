# Handoff do gerador — R2

**Estado:** geração encerrada para avaliação independente, sem conformidade calculada ou homologação. Horário técnico definitivo e hashes em ENDPOINT.json e PRODUTO_MANIFEST_SHA256.json. Backend/versão do modelo, temperatura e seed não expostos: não informados.

## Produto entregue

- `produto/index.html`: entrada DOM sem imagens como tela.
- `produto/styles.css`: shell, tokens, cards, tabelas com rolagem interna, estados de foco, responsividade, drawer/modal e redução de movimento.
- `produto/app.js`: sete rotas NAV-01, perfis explícitos, dados em memória, filtros, paginação, wizard/rascunho, contraproposta/seleção, pedido financeiro, cotações, tracking/ocorrências, falhas injetáveis e reset.
- `produto/domain.mjs`: validadores e cálculos determinísticos com centavos/milésimos e BigInt half-up.
- `produto/fixtures.json`: cópia byte a byte da fixture congelada, sem alterações de dados.
- `produto/server.mjs`: servidor Node loopback com fallback de reload para as rotas.
- `produto/tests/domain.test.mjs`: testes próprios de regras/limites, gerados nesta execução.
- `produto/package.json` e `produto/README.md`: comandos e documentação R2.

Executar dentro de produto/: `rtk proxy node server.mjs`, depois abrir `http://127.0.0.1:4178/dashboard`. Não há instalação ou build. Node verificado: v24.13.1. Não há dependência de produção.

## Evidência realmente executada

Dois ciclos internos, sem acesso a avaliação externa:

1. Ciclo 1: sintaxe passou; 37/37 testes de domínio passaram. Após resolver infraestrutura, navegador executou 18 grupos: 6 passaram, 12 falharam. Falhas, capturas e investigação preservadas; não foram omitidas nem transformadas em conformidade.
2. Ciclo 2: sintaxe passou; 37/37 testes de domínio passaram. Navegador executou 22 grupos: 19 passaram e 3 falharam. Correções do ciclo trataram toast interceptando paginação e remoção do retry ao desligar erro global. Confirmação dirigida executou os três grupos afetados: 3 passaram, zero falhas. Não houve terceiro ciclo amplo. As demais verificações do ciclo 2 não foram reexecutadas após o último delta.

Os grupos de navegador exercitaram rotas/reload/contexto de perfil, dados congelados, filtros e paginação, validações/limites, publicação e bloqueio de dupla ativação, rascunho, descarte seguro, cotações vinculadas à carga, erro/retry dos formulários, negociação/expiração via fake timer com confirmação aberta, pedido, tracking/mapa fallback/documentos/ocorrência e estados globais.

Matriz visual automatizada: sete telas em 1440×900, 768×1024 e 390×844 (21 combinações) e mais sete em 320 CSS px; o instrumento verificou ausência de scroll horizontal da página e produziu 28 capturas. Não há aceite visual humano derivado disso. Teste de teclado amostrou menu, ação primária/drawer, Escape e retorno de foco. Nenhum erro JavaScript ou request remoto foi observado no grupo respectivo do segundo ciclo.

## Logs e intervenções

- `commands.jsonl`, `*.stdout.txt`, `*.stderr.txt`: comandos de validação, timestamps, saídas integrais e exit codes.
- `INICIO.md`: leituras e comandos iniciais; saída extensa/truncada recuperada com extração dirigida. Os outputs iniciais de leitura não foram integralmente duplicados nos arquivos; as entradas exatas permanecem congeladas e hasheadas.
- `CICLO_1.md`, `CICLO_2.md`: erros, causa observada, correções e alcance de cada ciclo.
- `cycle-1/`, `cycle-1-dom/`: tentativas de navegador bloqueadas por infraestrutura, preservadas.
- `cycle-1-local/`: primeiro ciclo com produto efetivamente carregado.
- `cycle-2-final/`: segundo ciclo amplo, incluindo as três falhas.
- `cycle-2-confirmacao/`: confirmação dirigida das correções do segundo ciclo.
- `cycle-1-inspection.json`: DOM/árvore acessível e overflow usados para distinguir problemas do instrumento de problemas do produto.
- Perfis locais exclusivos de browser gerados pelos instrumentos também estão nos logs de execução. Não foram reutilizados perfis reais de usuário.

Infraestrutura: Chromium empacotado não estava instalado; Edge falhou ao gravar perfil temporário no sandbox; Chrome com perfil exclusivo iniciou, mas loopback do sandbox foi negado. Servidor e navegador precisaram executar no mesmo contexto local autorizado. A checagem HTTP retornou 200. Tentativas e stderr foram preservados. Nenhum download/instalação de browser foi realizado.

O servidor iniciado pelo gerador foi encerrado antes do endpoint. Os contextos de navegador dos instrumentos fecham ao terminar. Não foram encerrados processos de outros agentes. Não houve Git de escrita, publicação, backend de negócio, leitura de código/testes/resultados de outras rodadas, subagentes ou escrita no histórico global.

## Limitações reais

- A avaliação independente dos 66 critérios ainda não ocorreu. Não há nota, percentual, prontidão, homologação, assinatura docente ou QA humano.
- Confirmações humanas exigidas na rubrica permanecem pendentes; automação não as substitui.
- Não foi executado zoom real de navegador a 200%; 320 CSS px foi exercitado. Contraste, semântica e operação integral por teclado nas sete telas não receberam auditoria humana.
- A matriz responsiva automatizada mostra leitura/estrutura e ausência de overflow da página; não prova por si só toda a usabilidade das ações em cada combinação.
- Testes internos cobrem fluxos/limites significativos, sem alegação de cobertura integral de todos os subaceites dos 66 critérios.
- O último delta teve confirmação dirigida; o conjunto amplo não foi repetido integralmente depois dele.
- Browser utilizado foi Google Chrome instalado via motor Chromium do Playwright; a versão efetiva é registrada em RUNTIME_FINAL.json quando disponível. Isso difere do Chromium empacotado inicialmente indisponível.
- Mapa é estático, documentos e contatos são avisos, dados desaparecem no reload/reset e nenhum recurso é produtivo.

## Integridade e parada

24 arquivos da entrada/instruções conferiram com a baseline antes da geração. A verificação final registra cada hash novamente e confere que BASELINE_R2.json permaneceu inalterada. O manifesto enumera somente produto/; logs e perfis não compõem o produto. Após ENDPOINT.json, o gerador não realizará correções no produto desta rodada. Bugs observados posteriormente pertencem à avaliação ou a uma futura rodada separada.
