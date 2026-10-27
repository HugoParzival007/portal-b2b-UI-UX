> Registro histórico da suíte de 33 verificações, versão1.2.2. Resultado atual dos66 critérios em Entrega4 e AVALIACAO_66_REAL/rodada_2.

# Resultado consolidado dos testes internos - Portal B2B UX

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Versão de código avaliada:** 1.2.2, commit a8cd8871e357fd21092a553697f89f8972a42c02.

## Resultado comprovado na suíte selecionada

A terceira execução enviada por Hugo ocorreu em 25/10/2026, entre 23:33:04 e 23:33:20, no fuso America/Sao_Paulo. O JSON original registra os mesmos instantes em UTC, em 26/10/2026.

| Verificação | Executadas | Passaram | Falharam |
|---|---|---|---|
| Interações selecionadas | 12 | 12 | 0 |
| Sete telas em três resoluções | 21 | 21 | 0 |
| Total desta suíte | 33 | 33 | 0 |

Status original: **PASSOU_TESTES_EXECUTADOS**. As 21 medições de largura são coerentes com o resultado e os sete SHA256 registrados coincidem com o código entregue: HTML, app.js, model.mjs, style.css, fixtures.json, e2e.mjs e package.json. O resultado identifica o artefato efetivamente testado.

## Evolução observada

| Rodada de 25/10 | Revisão | Passaram | Falharam | Achado e resposta |
|---|---|---|---|---|
| 22:31 a 22:38 | Kit anterior | 19 | 14 | Locators exatos de perfil/cenário falhavam; nomes acessíveis corrigidos |
| 23:24 | 1.2.1 | 31 | 2 | Todos os fluxos passaram; fornecimentos excedia a largura em tablet e celular |
| 23:33 | 1.2.2 | 33 | 0 | Grid responsiva corrigida; rolagem interna da tabela preservada |

As rodadas anteriores e as revisões de análise foram preservadas em historico-qa. As falhas anteriores não foram apagadas ou transformadas retroativamente em aprovações. Não houve alteração de requisitos ou remoção de casos para obter o resultado final. O teste responsivo ficou mais exigente, verificando também a contenção e a rolagem interna da tabela.

## Confirmação do reparo responsivo

| Fornecimentos | Largura da página | Largura do viewport | Área visível da tabela | Conteúdo da tabela |
|---|---|---|---|---|
| Desktop | 1440 px | 1440 px | 1112 px | 1112 px |
| Tablet | 768 px | 768 px | 672 px | 850 px |
| Celular | 390 px | 390 px | 322 px | 850 px |

Em tablet e celular, a página passou a respeitar o viewport, enquanto as colunas adicionais continuam acessíveis pela rolagem interna. Os elementos da tabela listados além da borda nos diagnósticos pertencem ao conteúdo rolável; não representam overflow da página, cuja largura foi medida separadamente.

## Ambiente e evidências

Node v22.23.2; navegador reportado pelo Playwright, versão 151.0.7922.34; Python MSYS2/UCRT64 no Windows. A versão do sistema operacional não foi informada. A execução foi local, com dados fictícios. O campo qa_humano_independente permanece false.

Fonte original: RESULTADOS_QA_20261025_233322.zip. SHA256: 98e96c75a4414980700ab487d52c56fd99c8d73227a5d06c59b7f56255a23c48. O anexo original contém o JSON e as 21 capturas; foi preservado como recebido. O JSON inalterado acompanha historico-qa/resultado_recebido_20261025_233322.json. Os horários, medidas e hashes vêm da execução, não de simulação do relatório.

As verificações anteriores do ambiente de desenvolvimento também registraram 24 testes de regras aprovados e sete rotas HTTP200 com o HTML completo. Esses testes não são somados aos 33 para formar uma porcentagem de conformidade dos requisitos. Nenhuma nova execução foi necessária para consolidar esta documentação, pois o código avaliado foi preservado.

## O que o resultado permite afirmar

A versão 1.2.2 passou em todas as verificações desta suíte interna: navegação/perfis, oferta e filtros, paginação, demandas, recuperação de falha de envio, parte do fluxo de negociação, cotações, troca protegida de carga, ocorrência e as 21 combinações de layout selecionadas. A interface pode ser demonstrada localmente com dados fictícios e sem backend.

O teste de layout confere largura global, um H1, campos em labels e, em fornecimentos menor, rolagem interna. Ele não comprova sozinho fidelidade visual, usabilidade ou acessibilidade completa. Capturas de tela não substituem testes de interação que não foram executados.

## Pendências reais para a conclusão acadêmica

- Conferir os 66 TC e subaceites A/B com evidências por requisito; a ficha oficial permanece em branco.
- Completar teclado, foco dos modais e retorno, contraste, anúncios de erro, zoom de 200%, reflow de 320 CSS px e ações essenciais nos layouts menores.
- Cobrir lacunas da matriz: detalhes financeiros e timeline do pedido; confirmação efetiva e contraproposta na negociação; vencimento por passagem do tempo; rascunho da demanda; fallback do mapa/documentos e demais negativos previstos.
- Registrar decisões de fonte e recorte, baseline e responsáveis conforme o protocolo adotado, sem retroagir aprovações à geração exploratória.
- Designar avaliação humana independente, preencher notas e provas, aplicar a calculadora com N fixo e concluir E4 com o resultado efetivo.

As provas existentes podem ser reaproveitadas quando sustentarem integralmente o subaceite aplicável. Não atribuir automaticamente nota 1 a um ID apenas por existir um teste relacionado. Não repetir esta mesma suíte sem mudança de código, falha nova ou outra razão de validação.

## Parecer

**Suíte interna selecionada: aprovada na versão 1.2.2. Conformidade integral dos 66 critérios: não mensurada. Meta acadêmica de 85%: não comprovada.**

O resultado é evidência real de teste e melhoria iterativa do frontend UX. A EDI final ainda depende da avaliação integral e do relatório experimental correspondente. Não extrapolar UX para conformidade global do produto; backend e integração externa não foram avaliados. A rodada formal R1 não foi executada nem aprovada retroativamente.
