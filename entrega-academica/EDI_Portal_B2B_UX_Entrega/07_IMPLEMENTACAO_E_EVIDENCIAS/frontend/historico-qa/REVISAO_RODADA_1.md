# Revisão dos resultados de navegador - UX Portal B2B

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Rodada recebida:** 25/10/2026, de 22:31:19 a 22:38:29 (America/Sao_Paulo). O JSON original registra os mesmos instantes em UTC, em 26/10/2026.

## Resultado real recebido

| Verificação selecionada | Executadas | Passaram | Falharam |
|---|---|---|---|
| Interações | 12 | 4 | 8 |
| Layout: 7 telas x 3 resoluções | 21 | 15 | 6 |
| Total | 33 | 19 | 14 |

Status da rodada: **FALHOU**. Os 14 erros são timeouts ao localizar os controles de nome exato “Perfil demonstrativo” ou “Cenário”. Não demonstram que os comportamentos posteriores desses fluxos tenham sido executados. Os resultados não foram convertidos em notas dos 66 critérios.

As interações aprovadas foram: dashboard; demanda recorrente; demanda única com cancelamento da navegação; registro de ocorrência. Os layouts aprovados foram dashboard, demanda, negociação, pedido e rastreamento, em 1440x900, 768x1024 e 390x844. Fornecimentos e fretes não chegaram à inspeção de layout porque a troca de perfil falhou no locator.

O runner mede ausência de overflow da página, um H1 e contagem de campos em labels. As capturas recebidas demonstram renderização, mas essas verificações não cobrem integralmente contraste, teclado, zoom, leitores de tela, usabilidade ou fidelidade visual. Não houve avaliação humana independente registrada.

## Ambiente observado e proveniência

Node v22.23.2; navegador reportado pelo Playwright: 151.0.7922.34; Python reportado: instalação MSYS2/UCRT64 no Windows. A versão do sistema operacional não foi informada. O runner anterior não registrou hashes do código do computador; a correspondência exata com o kit enviado não pode ser comprovada apenas pelo JSON.

Fonte: RESULTADOS_QA_20261025_223831.zip. SHA256: 1780b750637be7c5d6ea98a2442f0b2b3b1e61569a3bd8fc88fcbb0a4669ee5e. O resultado original permanece em historico-qa/resultado_recebido_20261025.json. O anexo original foi preservado. As capturas foram usadas na inspeção, sem alteração.

## Causa e menor correção

O rótulo envolvia o select e seu conteúdo. O locator por texto exato podia incorporar as opções, em vez de encontrar apenas o nome pretendido do controle. A revisão estática localizou essa estrutura na função select() e no seletor #profile.

A revisão 1.2.1 põe o texto visível em um span próprio e associa o select por aria-labelledby. O nome passa a referenciar apenas esse texto. Os nomes e IDs dos controles, opções, regras de negócio e locators exatos foram preservados. A correção é compatível com a estrutura visual existente; sua eficácia no navegador ainda precisa de reteste.

O runner atualizado registra versão e SHA256 dos arquivos efetivamente utilizados. A verificação do dashboard passa a conferir também os nomes exatos de perfil e cenário. Nenhum caso foi removido e nenhum resultado foi marcado como aprovado artificialmente.

A verificação HTTP também passou a consumir e comparar o HTML completo, evitando o encerramento prematuro da conexão pelo próprio teste. O servidor do produto não precisou ser alterado.

## Validação da revisão 1.2.1

- Build do HTML independente: concluído.
- Sintaxe de app.js e e2e.mjs: verificada pelo Node, sem erros.
- Regras puras: 24 testes executados, 24 passaram.
- HTTP: sete rotas retornaram 200 e o HTML completo esperado.
- Reteste no navegador da revisão 1.2.1: **PENDENTE**. O navegador deste ambiente continua indisponível; resultados da rodada anterior não aprovam o código corrigido.

## Como concluir o reteste

1. Extraia o kit corrigido em uma pasta nova para evitar misturar versões.
2. Execute EXECUTAR_TESTES_WINDOWS.cmd e aguarde a conclusão.
3. Preserve e envie o novo RESULTADOS_QA_...zip, mesmo se houver falhas.
4. Após o reteste, corrigir apenas falhas efetivas e registrar nova rodada quando necessário.

## Parecer acadêmico

Há agora uma rodada real de testes internos em navegador, com resultados positivos e falhas registradas. A correção foi produzida e verificada parcialmente. O frontend segue como demonstração com dados fictícios, sem backend integrado.

**Conformidade dos 66 critérios: não mensurada. Meta de 85%: não comprovada. EDI final: ainda pendente da avaliação integral e do relatório experimental coerente com os dados.** Não extrapolar resultados de UX para conformidade global do produto. A rodada formal R1 e suas aprovações continuam separadas; este resultado não homologa o piloto retroativamente.
