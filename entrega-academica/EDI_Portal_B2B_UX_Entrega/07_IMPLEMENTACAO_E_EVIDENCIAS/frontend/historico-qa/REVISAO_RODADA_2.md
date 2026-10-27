# Revisão dos resultados de navegador - UX Portal B2B

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Estado atual:** revisão 1.2.2 preparada; reteste de navegador pendente. A rodada recebida avaliou a revisão 1.2.1.

## Resultado real da segunda rodada

A execução enviada por Hugo ocorreu em 25/10/2026, de 23:24:09 a 23:24:27 (America/Sao_Paulo). O JSON registra os mesmos instantes em UTC, em 26/10/2026.

| Verificação selecionada | Executadas | Passaram | Falharam |
|---|---|---|---|
| Interações | 12 | 12 | 0 |
| Layout: 7 telas x 3 resoluções | 21 | 19 | 2 |
| Total | 33 | 31 | 2 |

Status da rodada: **FALHOU**. A correção anterior dos rótulos funcionou: os controles de perfil e cenário foram encontrados, e todos os fluxos de interação selecionados passaram.

As duas falhas restantes são da tela Fornecimentos: em 768x1024, a largura rolável da página foi 946 px; em 390x844, foi 918 px. As duas ultrapassaram o viewport. A mesma tela passou em 1440x900. As outras seis telas passaram nas três resoluções.

## Histórico preservado e proveniência

| Rodada recebida | Código identificado | Passaram | Falharam |
|---|---|---|---|
| 25/10, 22:31 a 22:38 | Kit anterior; sem hashes no runner | 19 | 14 |
| 25/10, 23:24 | Revisão 1.2.1, sete hashes conferidos | 31 | 2 |

Os sete SHA256 informados na segunda rodada coincidem com os arquivos entregues: HTML, app.js, model.mjs, style.css, fixtures.json, e2e.mjs e package.json. O commit registrado é 3f509f466319d7be4faf22311b4e26aa502bbdb3. Isso identifica o artefato avaliado, sem inventar aprovação do conteúdo.

Ambiente observado: Node v22.23.2; navegador reportado pelo Playwright, versão 151.0.7922.34; Python MSYS2/UCRT64 no Windows. A versão do sistema operacional não foi informada. A execução continua classificada como teste técnico interno, sem QA humano independente registrado.

Fonte: RESULTADOS_QA_20261025_232429.zip. SHA256: d5ed29df2f13852a6ee3dda0c1600e4f34e6241b35fc68bd56688c1e474f42f7. Os dois JSON recebidos e a revisão textual anterior permanecem em historico-qa. O anexo original foi preservado. Nenhuma falha foi sobrescrita por aprovação.

## Causa provável e correção mínima 1.2.2

O desktop já usa uma trilha de grid com mínimo zero. Entretanto, a regra responsiva até 1100 px a substituía por 1fr, cujo mínimo automático pode permitir que a tabela larga aumente a largura da aplicação. Essa análise estática é coerente com as duas medidas observadas; a confirmação da correção requer reteste.

Foi alterado somente o valor da trilha responsiva da aplicação: de 1fr para minmax(0,1fr). A tabela mantém overflow:auto no seu próprio contêiner. Não foram ocultadas colunas nem aplicado overflow:hidden na página. As regras funcionais, os dados, os seletores exatos e as resoluções dos testes foram preservados.

O runner mantém os mesmos 33 casos. Agora captura cada layout antes da asserção de largura e registra medidas da grid, do contêiner da tabela e de elementos que ultrapassam a tela. Em Fornecimentos, tablet e celular, também exige que o contêiner esteja dentro das bordas do viewport e que a rolagem interna funcione quando houver conteúdo largo. As duas falhas da rodada anterior não possuem screenshot porque o runner antigo capturava somente depois da asserção; suas medidas permanecem no JSON.

## Validação e limites

- HTML independente regenerado; sintaxe do runner verificada sem erros.
- Sete rotas retornaram HTTP200 com o HTML completo da revisão 1.2.2.
- Os 24 testes de regras passaram na verificação anterior. model.mjs e app.js não mudaram na correção responsiva; não se afirma uma nova execução desses 24 testes nesta etapa.
- Revisão estática independente por outro agente não apontou enfraquecimento dos testes. Isso não equivale a QA humano independente.
- Reteste de navegador da revisão 1.2.2: **PENDENTE**. O ambiente deste agente continua sem navegador local disponível.

Os 31 passes da revisão 1.2.1 não aprovam automaticamente a revisão 1.2.2. A matriz de layout selecionada mede aspectos limitados de largura e estrutura. Não substitui avaliação completa de teclado, contraste, zoom, leitores de tela, usabilidade ou fidelidade visual.

## Próximo passo e parecer acadêmico

1. Extraia o kit 1.2.2 em uma pasta nova.
2. Execute EXECUTAR_TESTES_WINDOWS.cmd e aguarde a conclusão.
3. Preserve e envie o novo RESULTADOS_QA_...zip, mesmo se houver falhas.
4. Depois do reteste, concluir a avaliação integral dos 66 critérios com notas e evidências reais, conforme o protocolo adotado.

**Conformidade dos 66 critérios: não mensurada. Meta de 85%: não comprovada.** A contagem de testes selecionados não representa a porcentagem de conformidade do software. O frontend é uma demonstração com dados fictícios e sem backend integrado. Não extrapolar resultados do grupo UX para o produto global.

A EDI final permanece pendente da avaliação integral e de relatório experimental sustentado por dados reais. A rodada formal R1 e suas aprovações continuam separadas; este reteste não constitui aprovação retroativa do piloto.
