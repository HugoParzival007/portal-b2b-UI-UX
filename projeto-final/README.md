# Portal B2B UX — demonstração frontend (versão R5)

**Versão:** `R5` (rodada `R5-20261119T114138Z`; `package.json` 0.5.0-R5). Produto **demonstrativo**: sete telas, dados fictícios das fixtures, tudo em memória da aba. Não há backend, autenticação, envio, download, emissão fiscal nem GPS reais.

## Stack e justificativa

HTML + CSS + JavaScript (módulos ES) **sem dependências**, servido por um servidor Node mínimo (`server.js`). Escolha enxuta sugerida pela especificação (seção E): nada para instalar, recarga em qualquer rota e testes com o executor nativo do Node.

## Requisitos

- Node.js ≥ 22 (testado com Node 26.13.1).
- Para o E2E: Google Chrome ou Microsoft Edge instalado (ou `CHROME_PATH` apontando para um Chromium).

## Instalar

Nenhuma dependência: não há `npm install` necessário.

## Iniciar

```powershell
cd produto
npm start
```

Porta lida de `PORT` (padrão **4178**), host `127.0.0.1`. Exemplo com outra porta (PowerShell): `$env:PORT=5000; npm start`.

URL base: `http://127.0.0.1:4178`. Rotas (NAV-01), todas recarregáveis:

| Tela | Rota | Perfil demo |
|---|---|---|
| Dashboard | `/dashboard` | Comprador |
| Fornecimentos | `/fornecimentos` | Fornecedor ou Administrador da empresa |
| Minhas demandas (RF-13) | `/demandas` e `/demanda` | Comprador |
| Nova demanda | `/demandas/nova` | Comprador |
| Negociação (histórico NEG-A, fora do menu) | `/negociacoes/NG-2048` | Comprador |
| Negociações, lista (issue #8) | `/negociacoes` | Comprador ou Fornecedor |
| Negociação, detalhe de leilão e venda direta (issue #8) | `/negociacoes/{negociacaoId}` | Comprador ou Fornecedor |
| Pedido (histórico PED-A, fora do menu) | `/pedidos/PD-4578` | Comprador |
| Pedidos (issue #1) | `/pedidos` | Comprador ou Fornecedor |
| Detalhe do pedido, destino e histórico (issue #1) | `/pedidos/{pedidoId}` | Comprador ou Fornecedor |
| Mercado: vitrine do produto (issue #5) | `/mercado/produtos/{produtoId}/ofertas` (opcional `?demandaId=`) | Comprador ou Fornecedor |
| Mercado do fornecedor (issue #5) | `/mercado/fornecedor` | Fornecedor |
| Negociações do Mercado, lista e detalhe (issue #5) | `/mercado/negociacoes` e `/mercado/negociacoes/{negociacaoId}` | Comprador ou Fornecedor |
| Solicitações de frete | `/fretes/solicitacoes` | Transportadora |
| Rastreamento | `/fretes/entregas/FR-1084` | Comprador |

### Fornecimentos (ESP-FRN-001 e ESP-PRD-001, issue #22 do grupo de Fornecimento)

As fixtures `PRD-A`, `FOR-A` e `FOR-PAG` seguem o formato das APIs. `PRD-A` imita o `GET /api/v1/produtos`. `FOR-A` e `FOR-PAG` imitam o `GET /api/v1/fornecimentos`. A tela segue o contrato destas formas:
- O produto é escolhido na lista do catálogo. Categoria e unidade (`KG`, `TON`, `UN`, `CX`, `L`) vêm do produto.
- A origem é enviada como `{"cidade", "uf"}`, e a UF é escolhida entre as 27 siglas do IBGE.
- Quantidade e preço aceitam até 2 casas decimais e no máximo 9.999.999.999,99. O preço 0 é aceito.
- O fornecimento não tem status. “Alterar” monta o corpo do `PATCH` (`preco`, `repor` ou `encerrar: true`). Encerrar zera o disponível e mantém a oferta na lista como “Zerada”.
- Oferta com preço 0 e disponível maior que zero não aparece na vitrine do Mercado. A lista marca essa oferta como “Fora da vitrine” e o KPI “Ofertas sem preço” a conta à parte.
- O Administrador da empresa também cadastra e altera ofertas (regra nova do professor). A lista dele se chama “Fornecimentos da empresa”.

#### Critérios de Fornecimentos revisados (QA da versão final)

O inventário em `entrega-academica/.../03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv` faz parte do pacote congelado por SHA-256 e descreve a versão anterior à API. Para avaliar o `projeto-final`, estes três critérios substituem os do inventário:

| ID | Resultado esperado revisado | Motivo |
|---|---|---|
| UX-FOR-01 | Com FOR-A, os KPIs mostram 7 ofertas na vitrine, 0 sem preço, 1 zerada e 6.600 t disponíveis. As contagens usam a lista completa, antes dos filtros. Publicar um item válido recalcula os KPIs. | A API não tem status “em negociação”. A vitrine exige disponível e preço maiores que zero. |
| UX-FOR-02 | Oito linhas mostram produto, categoria, origem, disponível com unidade, preço unitário por unidade, atualização e ação “Alterar”. Oferta com disponível 0 mostra “Zerada”. Oferta com preço 0 mostra “Fora da vitrine”. | O fornecimento da ESP-FRN-001 não tem status. |
| UX-FOR-05 | Produto, quantidade, preço e origem (cidade e UF) são obrigatórios e têm labels visíveis. A unidade vem do produto e aparece junto do preço. Quantidade e preço aceitam até 2 casas decimais. | A API aceita 2 casas decimais, não 3. |

`L.validateFornecimento` e `L.validateAlteracao` (`public/js/logic.js`) devolvem o `corpo` exato do `POST` e do `PATCH`. A tela ainda grava só na aba. Para integrar, envie esse `corpo` com `fetch` e converta a resposta com `L.fornecimentoFromApi`. Os erros 401, 403 e 422 por campo ainda não têm tratamento próprio. A falha simulada de envio cobre o caso 503 (tentar de novo).

### Demandas (grupo Compra e Demanda, demanda-service)

As telas chamam `public/js/demandas.js`, um **mock em memória** no mesmo contrato do `demanda-service`
([README seção 6 e ESP-01](https://github.com/LuccaStuart/portal-b2b-compra-demanda)), no formato do `pedidos.js`:
`POST`, `GET` (lista com `page`, `size` até 100 e `sort=campo,asc|desc`), `GET /{id}` e `DELETE /{id}` (cancela, 204 idempotente),
erros `problem+json` com `errors: [{campo, mensagem}]` na validação, 401 antes de 403, e 404 para demanda de outra empresa.
O comprador vem do token (`tenant_id`); `compradorId` no corpo é recusado.

- **`/demandas` e `/demanda`** (subcaminho oficial do RF-13): lista as demandas da empresa com ordenação, paginação e
  "Cancelar" (com confirmação). Item "Demandas" do menu aponta para a lista.
- **`/demandas/nova`**: mesmo fluxo de 3 etapas, com rascunho e resumo, alinhado ao contrato. Produto do catálogo
  (`GET /api/v1/produtos`), unidade vinda do produto, quantidade inteira, preço máximo opcional (até 2 casas),
  destino `{cidade, uf}` com as 27 UFs, prazo e tipo. Recorrência: Diária, Semanal, Quinzenal ou Mensal, sem data
  final (as ocorrências seguem até a demanda ser cancelada). Publicar faz `POST /api/v1/demandas`.
- `validarFormulario` e `corpoDoFormulario` devolvem o corpo exato do `POST`. Para a API real, troque
  `state.data.demandasApi` por `createHttpDemandasApi({ token })` (mesmo retorno `{ status, body, headers }`). Para
  isso, o token do Identity precisa chegar às chamadas `/api/v1/*`.

#### Critérios de Demandas revisados (contrato da API)

Como nos critérios de Fornecimentos, estes substituem os do inventário congelado para avaliar o `projeto-final`:

| ID | Resultado esperado revisado | Motivo |
|---|---|---|
| UX-DEM-02 | Produto, quantidade, cidade, UF e prazo são obrigatórios. Quantidade fracionada, preço com mais de 2 casas e prazo anterior ao relógio são recusados. | A API grava quantidade inteira, aceita 2 casas no preço e exige destino `{cidade, uf}`. |
| UX-DEM-04 | Recorrente exige só a frequência; não há data final. | A API não tem data final: a recorrência para no cancelamento. |
| UX-DEM-05 | Removido (data final). | Idem. |
| UX-DEM-06 | O resumo mostra produto com unidade, quantidade, preço máximo ("Sem teto" se vazio), destino, prazo, tipo e frequência. | Campos do contrato. |
| UX-DEM-08 | Publicar faz `POST /api/v1/demandas`; a falha 503 mantém os dados e oferece "Tentar novamente". | Integração com a API. |
| UX-DEM-09 (novo) | O produto vem do catálogo e a unidade, do produto. | A API recusa unidade diferente da do produto. |
| DEM-LISTA (novo) | `/demanda` lista as demandas (RF-13), ordena, cancela com confirmação e trata lista vazia e 401. | RF-13 e RFI-05. |

### Pedidos (issue #1, ESP-PED-001 v2.2)

As telas de pedidos chamam `public/js/pedidos.js`, um **mock em memória** do `pedidos-service`. Ele segue o contrato das API-04 a API-07: formato JSON, paginação, visibilidade (RN-16, RN-17), destino (RN-14, RN-15), `Idempotency-Key` (RN-24) e erros `problem+json` do §10. O perfil demo vira um token fictício (`BUYER`, `SUPPLIER` ou `CARRIER`). No painel demo, “Sessão inválida” simula `401`, e “Empresa não selecionada” simula `403 CONTEXTO_NAO_SELECIONADO`. Para integrar, troque `request()` por `fetch` ao gateway, mantendo o retorno `{ status, body }`.

Pendências com o grupo de Pedidos:
- Endereço do gateway, CORS e emissão do token.
- A API devolve só IDs de empresas, sem nomes.
- A lista (API-04) não traz `produtoNome`.

### Mercado (issue #5, ESP-MRC-001 v0.13)

As telas do Mercado chamam `public/js/mercado.js`, um **mock em memória** do `mercado-service` no mesmo formato do `pedidos.js`. Ele segue as API-04 a API-13: paginação, visibilidade (RN-12, RN-16), `Idempotency-Key` na API-07 e na API-11, fechamento do lote (RN-21: fim da janela, todos os elegíveis no lote ou gatilho que deixa de valer) e erros `problem+json`. Parâmetros opcionais vazios são omitidos, e o mock recusa os que chegam vazios. Para integrar, troque `request()` por `fetch` ao gateway (`/api/v1/mercado`), mantendo o retorno `{ status, body }`.
- Item “Mercado” no menu, entre Demandas e Negociações. O comprador entra pela vitrine e escolhe a demanda ali. O fornecedor entra pelo próprio mercado. Os três pontos “a confirmar com o UX/UI” da issue continuam em aberto.
- A API devolve só IDs. Os nomes de produtos e empresas são fictícios e fixos por ID (`PRODUTOS` e `nomeEmpresa` em `mercado.js`). A lista de demandas do comprador (`demandasDoComprador`) faz o papel do serviço de Demanda.
- “Ir para a negociação” abre `/negociacoes/{negociacaoId}`. A tela mostra “em processamento” enquanto a Negociação ainda cria a negociação (ver issue #8).
- O status HTTP dos erros de negócio (409) é suposição: a issue não o fixa. Conferir na especificação antes de integrar.

### Negociação (issue #8, ESP-NEG-001 v1.7)

As telas de negociação chamam `public/js/negociacao.js`, um **mock em memória** do `negociacao-service` no mesmo formato `{ status, body }` do `mercado.js`. Ele segue as API-04 a API-11. Para integrar, troque `request()` por `fetch` ao gateway (`/api/v1/negociacoes`).
- Lista `/negociacoes` com filtros Modo e Situação.
- Detalhe do leilão: lances com sigilo (outro comprador aparece como “Outro comprador (oculto)”), ofertas do lote, demanda atendida. O lance é o valor total do lote.
- Detalhe da venda direta: propostas, contraproposta (no máximo o preço da oferta), aceitar e recusar. A compra imediata fecha sozinha quando a reserva do estoque é confirmada.
- Os botões vêm só de `acoesPermitidas`. A contagem regressiva parte do `agora` da resposta. A tela consulta a cada 5 s e mostra “em processamento” no 404.

Decisões:
1. `/negociacoes/NG-2048` (cenário NEG-A) continua, fora do menu, como `/pedidos/PD-4578`.
2. O item “Mercado” já é separado desde a issue #5.
3. “Em processamento”: o mock deixa a negociação disponível 15 s (relógio do cenário) depois de o Mercado abri-la. O detalhe tenta de novo a cada 3 s, até 10 vezes.
4. As reservas são simuladas pelo relógio: negociações novas confirmam 10 s depois de abertas.
5. Sem rateio (RN-11) e sem pedidos novos ao encerrar. “Pedidos desta negociação” mostra só o que o `pedidos.js` já tem.
6. A demanda do lance vem de `demandasDoComprador` (`mercado.js`, fictícias). A opção “Sem demanda” avisa que o saldo não é abatido.
7. **A conferir:** a ESP-NEG usa `precoInicial` como total do lote. O `mercado.js` guarda o `precoInicial` do leilão por unidade (“/ un” na tela do Mercado), e o evento enviado à Negociação converte (`precoInicial = valorReferencia`, incremento de 1%). Conferir a ESP-MRC-001 antes de integrar.

Pendências:
- A API devolve só IDs. Os nomes são fictícios e fixos por ID, como na issue #5.
- Endereço do gateway, CORS e emissão do token (as mesmas da issue #1).

Limitações: se a consulta periódica falha, a tela mantém os últimos dados sem avisar. Lances e propostas são lidos como uma página de até 100. Não há aviso ao sair da tela com um lance digitado e não enviado. Todo 404 no detalhe mostra cerca de 30 s de “Em processamento” antes do erro, inclusive IDs que não existem e diretas que o usuário não pode ver.

`/` vai à tela inicial do perfil atual. Rota desconhecida: servidor responde 404 e o app mostra página local de erro com retorno ao dashboard.

## Testar

```powershell
cd produto
npm test
```

Executa `test/logic.test.mjs` (regras de dinheiro, datas, filtros, ordenação, validações e coerência das fixtures), `test/pedidos.test.mjs`, `test/mercado.test.mjs` e `test/negociacao.test.mjs` (mocks dos serviços) e `test/server.test.mjs` (rotas, recarga e 404).

```powershell
cd produto
npm run test:e2e
```

E2E em Chromium headless via Chrome DevTools Protocol (cliente próprio em `test/e2e/cdp.mjs`, sem dependências). Sobe o servidor em porta livre, percorre as sete rotas em 1440×900, 768×1024, 390×844 e 320×640 e executa os fluxos positivos e negativos. Imprime `PASSOU`/`FALHOU` por verificação e termina com código 1 se alguma falhar. Variáveis opcionais: `CHROME_PATH`, `CDP_PORT` (padrão 9333).

## Como usar o demo

- **Perfil demo (sem login)**: seletor no cabeçalho. Não é autenticação. Ao trocar, vai à tela inicial do novo perfil; se a tela atual já pertence ao novo perfil, permanece. Com alterações não salvas, pede “Descartar” ou “Continuar editando”. Abrir rota de outro perfil mostra explicação e botão explícito de troca. O perfil escolhido fica em `sessionStorage` só para sobreviver à recarga; os dados não.
- **Controles do demo** (botão no cabeçalho): interruptores de atraso de 800 ms, falha de leitura, falha de envio, mapa indisponível, listas vazias e proposta expirada (PROP-3); avanço do relógio dos cenários (+1 min, +1 h, +1 dia, “ir ao prazo da negociação”); reset com base FOR-A (8 itens) ou FOR-PAG (12 itens).
- **Relógio dos cenários**: cada cenário usa sua `REFERENCE_DATE` e avança só com o tempo decorrido desde o carregamento/reset mais os avanços explícitos. O relógio do computador não é usado como data.
- **IDs novos**: prefixo `DEMO-` com contador reiniciado no reset (`DEMO-FOR-001`, `DEMO-DEM-001`, `DEMO-CTP-001`, `DEMO-COT-001`, `DEMO-OCR-001`).
- **Gancho de automação**: `window.portalDemo` (`setMock`, `advanceClock`, `reset`, `switchProfile`, `navigate`, `rerender`, `state`). Usado pelo E2E; não faz parte da interface.

## Estrutura

```
produto/
  server.js                servidor estático local (PORT, padrão 4178)
  package.json             scripts start / test / test:e2e
  public/index.html        shell (cabeçalho, menu, faixa de demonstração)
  public/css/app.css       tokens QUAL-01 e layout responsivo
  public/js/logic.js       regras puras (centavos, milésimos, datas, filtros, validações)
  public/js/core.js        estado em memória, mocks, relógio, diálogos, avisos
  public/js/pages.js       as sete telas
  public/js/app.js         roteador, perfis, painel de controles do demo
  public/js/pedidos.js     mock do pedidos-service (issue #1/#2)
  public/js/mercado.js     mock do mercado-service (issue #5)
  public/js/negociacao.js  mock do negociacao-service (issue #8)
  public/fixtures.json     cópia byte a byte de entrada/07_FIXTURES_DEMO.json
  test/                    testes unitários, de servidor e E2E
```

## Limitações conhecidas

1. **Diálogos duplicados ao revisitar telas (defeito conhecido, não corrigido)**: os tratadores de clique delegados do dashboard (“Ver todas”, ações indisponíveis) e do rastreamento (documentos) são registrados no elemento `#main-content`, que persiste entre renderizações. Depois de a mesma tela ser renderizada mais de uma vez na sessão (navegar de volta a ela ou usar “Recarregar tela”), um clique abre um aviso por renderização. Fechar os avisos funciona. Uma recarga da página zera o problema.
2. **Foco em campos de data**: no Chrome 158 headless, `input[type=date]` (Data necessária, Data final, Data de coleta, datas da cotação) reportou `outline: none` ao receber foco por Tab. O indicador de foco desses campos não foi comprovado.
3. Persistência só em memória da aba: recarregar ou resetar apaga demandas, rascunhos, cotações, contrapropostas e ocorrências (DEC-UX-04).
4. Mapa: SVG estático ilustrativo, sem zoom, GPS nem atualização automática.
5. Produto da carga do rastreamento (“Soja”) e status “Em transporte” vêm do texto da especificação: a fixture RAS-A não tem esses campos.
6. Rota opcional `/entrada` não implementada.
7. Tablet usa o mesmo menu em gaveta do celular (menu recolhível).
8. Verificação de contraste é automática e limitada ao dashboard em 1440×900; não houve auditoria axe nem WCAG completa.
9. Testado apenas em Chrome 158 (Windows). Outros navegadores não foram verificados.
