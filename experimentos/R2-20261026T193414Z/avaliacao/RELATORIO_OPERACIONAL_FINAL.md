# Avaliação independente R2 — resultado técnico

Resultado: **58/66 pontos, C = 87,87878787878788%**. Há 58 notas 1, nenhuma nota 0,5 e oito notas zero por prova humana exigida ausente. O limiar numérico de 85% foi atingido neste caso. **Prontidão BLOQUEADA**, pois UX-GLB-09 e UX-GLB-10 são críticos com zero. Homologação, QA humano independente e aprovação docente não foram realizados.

Os oito zeros são UX-GLB-08, UX-GLB-09, UX-GLB-10, UX-GLB-11, UX-DASH-01, UX-DASH-03, UX-NEG-03 e UX-RAS-06. Seus A/B permanecem NAO_COMPROVADO; automação e inspeção por agente são somente provas auxiliares. Não se tratou inspeção por agente como inspeção humana. Nenhum ID foi removido e nenhum peso, obrigação ou rubrica foi alterado.

## Autoridade, independência e integridade

A avaliação ocorreu somente após liberação expressa do parent, que informou endpoint do gerador em 2026-10-26T19:58:27.217Z. O avaliador não escreveu produto, entrada, baseline ou protocolo. Não acessou o piloto, suas fontes, testes ou resultados; não consultou memória, histórico do gerador ou execucao/gerador. O README do produto, lido para descobrir execução, **expôs incidentalmente resumos de testes internos**. Esses resumos não foram usados como prova. A avaliação é independente por papel de agente e **não é cega, humana ou organizacional**.

R1 teve preparação documental pelo avaliador e foi interrompida pelo parent antes da geração. A preparação R1 não foi pontuada; após a transferência, seus arquivos não foram alterados pelo avaliador. Somente o instrumento genérico preparar.py, escrito por este avaliador, foi copiado para R2 e adaptado para BASELINE_R2.json. Nenhum produto/teste de outro gerador foi copiado.

Os 24 hashes da baseline coincidiram antes/depois. Os nove arquivos do produto coincidiram antes/depois com o manifesto congelado pelo parent, incluindo 129.792 bytes. A existência e hash do arquivo de testes do produto foram manifestados; seu conteúdo e execução não foram usados na avaliação.

## Ambiente efetivamente usado

- Windows win32 x64, Node v24.22.1, Playwright 1.62.1.
- Google Chrome 155.0.8059.86, motor Chromium, headless; não foi usado o Chromium baixado do Playwright.
- Locale pt-BR; timezone principal America/Sao_Paulo. Foram criados contextos adicionais America/Los_Angeles e Asia/Tokyo para datas da demanda.
- Servidor do produto: node server.mjs, somente http://127.0.0.1:4178. Nenhum backend real, contato externo ou publicação.
- Primeira tentativa no sandbox recebeu ERR_NETWORK_ACCESS_DENIED. Servidor e navegador foram executados com require_escalated, autorizado pela revisão automática, no mesmo contexto local. Não houve bypass de sandbox.
- O modelo de backend do gerador permanece não informado. A versão Node da avaliação não foi inferida da versão mencionada no README de geração.

## Método e cobertura real

Foram executados **94 checks de domínio independentes** sobre exports reais do produto e **29 grupos únicos de navegador**, com **955 asserts nas execuções mais recentes desses grupos**. Esses números descrevem instrumentos, não novos critérios ou denominadores. As execuções anteriores e seus problemas foram conservados separadamente. Não se afirmou uma execução monolítica final de todos os grupos: o resultado usa a execução completa inicial e repetições/complementos dirigidos de grupos independentes.

Os testes cobriram navegação nas sete rotas, perfis explícitos, reload/back, desconhecida/fora do recorte, dados e relógios, filtros AND/caixa/acento/dia, paginação 10+2, drawers/modais/abandono, obrigatórios, zero/negativos/precisão, datas menor/igual/maior, 0/1/500/501 caracteres, rascunho/reload/reset, publicação local/IDs, duplos cliques reais, falha/retry, seleção/expiração, cálculo half-up em centavos, mapa indisponível, documentos e contatos locais e vínculo seguro da cotação/ocorrência.

A ausência de recorrência no payload de demanda única foi observada em runtime por CDP, apenas lendo o valor lexical `payload` em breakpoint antes da inserção. Não se alterou fonte ou estado. O empate de propostas foi testado com fixture derivada controlada, invertida e com valores iguais coerentes, entregue somente pela interceptação local de teste; arquivo do produto permaneceu intacto. Relógios de tracking anterior/posterior também usaram cenários de teste controlados e foram documentados.

Há **88 capturas** entre tentativas e complementos. O índice inclui exatamente **21 combinações obrigatórias** (sete rotas × 1440x900, 768x1024 e 390x844), sete capturas em 320 CSS px e sete em zoom CSS de 200%. As medidas automatizadas não detectaram overflow horizontal da página nessas combinações. Isso não comprova por si só legibilidade/ações em todos os tamanhos, nem substitui confirmação humana. Zoom CSS não foi apresentado como prova integral de zoom do navegador.

As obrigações A/B, categoria e método exigido foram comparados ao CSV congelado; preservam seu texto literal. Cada ID tem método executado, arquivo/símbolos, resultado A/B, observações, provas locais e justificativa no JSON/CSV. Referências `#nome_do_grupo` apontam para o grupo nomeado no arquivo JSON indicado. As provas de DOM/capturas possuem antes/depois nos traces de navegador.

## Adaptações e tentativas preservadas

1. Bootstrap: loopback negado no sandbox; repetido em contexto local autorizado e passou. Erro/stack estão em eventos.jsonl. O nome fixo bootstrap_trace.zip foi reutilizado pelo bootstrap bem sucedido; o trace inicial não foi conservado individualmente, mas o evento de falha e seu horário permanecem. Essa limitação não foi convertida em nota do produto.
2. Domínio: primeira expectativa de ordenação de fretes ignorava empates reais de datas e falhou em um dos 94 checks. A expectativa foi corrigida para coleta decrescente/ID crescente, conforme contrato; domínio_tentativa01.json mantém resultado anterior. A segunda execução passou 94/94.
3. Navegação: Back de dashboard sem entrada anterior levou a about:blank; a adaptação passou a voltar apenas quando havia navegação interna anterior. Seletores genéricos de linha Milho encontravam dashboard e frete; foram limitados à tabela pertinente. Nenhum desses erros virou aprovação.
4. Produtos/Empresas são aria-disabled. A tentativa Playwright de clicar controles indisponíveis foi substituída por prova de indisponibilidade e explicação visível, que é a obrigação B.
5. Duplo requestSubmit programático em formulário já desabilitado provocou revalidação/limpeza do estado textual de loading; esse estímulo ultrapassava a interação por clique no botão desabilitado. A prova de dupla ativação foi repetida por duplo clique real, com atraso de 800 ms, e verificou um registro e valores preservados. O comportamento programático anterior permanece nos registros; não foi usado como aprovação nem apresentado como falha de clique real.
6. O fake clock inicial não avançou o relógio monotônico usado pelo produto: o contador permaneceu 02h18 no artefato. O teste passou a avançar os controles explícitos do relógio demonstrativo, inclusive com modal aberto, e executou limites anterior/igual/posterior também no domínio. Não foi declarado sucesso da tentativa fake clock.
7. O input date nativo tem segmentos internos que podem consumir Tab. A expectativa de chegar a Buscar com um único Tab foi corrigida para percorrer esses segmentos e depois ativar Buscar/Limpar por Enter. A tentativa anterior foi preservada.

Versões anteriores dos instrumentos de navegador estão em instrumentos/avaliador/versoes/. Cada execução gravou JSON e trace próprio por timestamp. Falhas instrumentais são separadas de julgamento do produto. Não foi realizada correção do produto.

Um comando inicial `rtk rg` gerou o artefato externo conhecido `C:\Users\Hugo_eonix\AppData\Local\rtk\tee\1793044780_grep_0__20261026T193414Z_produto_app_js.log`. O avaliador passou a `rtk proxy` para evitar novos tees; não realizou busca ampla por outros artefatos nem os excluiu.

## Comandos e reprodução

Os comandos de runtime foram executados com prefixo rtk, usando os executáveis bundled. A sequência de avaliação e os filtros exatos dos grupos estão em instrumentos/avaliador/README_REPRODUCAO.md e evidencias/avaliador/COMANDOS_AVALIACAO.md. Instrumentos completos e expectativas estão na mesma pasta; não dependem dos testes do gerador. package.json fixa Playwright 1.62.1 e o harness resolve variável explícita quando informada, pacote local e então fallback do ambiente documentado. O servidor iniciado pelo avaliador foi encerrado ao finalizar; navegadores foram encerrados pelos finally dos instrumentos.

## Resultado e limites

O cálculo fixo 100 × 58 / 66 atinge o limiar operacional desta rodada, mas os críticos sem prova humana bloqueiam prontidão. Não há p-valor, inferência populacional, demonstração causal, certificação WCAG ou homologação. Não foi usado resultado histórico do piloto como resultado desta geração. Ausência de erros nas verificações executadas não prova ausência de defeitos fora delas.

Axe e auditoria humana integral de contraste/semântica não foram executados; os critérios relacionados conservaram zero. Backend, autenticação de servidor, logística/GPS real, emissão fiscal e transações produtivas ficam fora da medição. Aprovação docente, aprovação humana dos requisitos e QA humano não foram fabricados.

Arquivos principais: resultado_final.json, resultado_66_criterios.csv, matriz_resumo.md, resumo_resultado.json; evidencias/avaliador/indice_capturas.json e .csv; baseline_pre_avaliacao.json, baseline_pos_avaliacao.json, produto_antes.json e produto_depois.json. Manifesto das provas/instrumentos acompanha a entrega.
