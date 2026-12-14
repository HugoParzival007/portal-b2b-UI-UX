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
| Solicitações de frete (reais com `LOGISTICA_BASE_URL`: cargas e cotação do módulo de Transportadoras) | `/fretes/solicitacoes` | Transportadora |
| Rastreamento | `/fretes/entregas/FR-1084` | Comprador |
| Entregas reais, lista e rastreamento (grupo 5) | `/fretes/entregas` e `/fretes/entregas/{entregaId}` | Comprador |
| Cotações de frete reais: lista, comparação e escolha (grupo 5) | `/fretes/cotacoes` e `/fretes/cotacoes/{solicitacaoId}` | Comprador |
| Sino de notificações reais (grupo 5) | ícone 🔔 no topo | Comprador e fornecedor |
| Link do pedido para a entrega real (grupo 5) | card “Entrega e frete” de `/pedidos/{pedidoId}` | Comprador |
| Ranking de transportadoras (grupo 5) | `/fretes/ranking` | Comprador e transportadora |
| Frota da transportadora: motoristas e veículos (grupo 5) | `/fretes/frota` | Transportadora |

### Acesso com login real (issue #22)

Só com `AUTH_MODE=identity` no servidor Node (AWS). Sem cookie de sessão válido, toda página responde `302` para `/login?next=<rota>`, uma página só com a tela de acesso: sem topbar, menu nem seletor de perfil. Arquivos fora de `/js/` e `/css/` (como `/index.html` e `/fixtures.json`) respondem `401`. Depois do login, o portal volta à rota de `next`, aceita só se for um caminho do próprio portal. O navegador é fail-closed: o modo demo só abre quando `/api/auth/mode` responde `{"mode":"demo"}`. Falha de rede, timeout, erro ou resposta inesperada mostram "não foi possível confirmar o acesso" com "Tentar novamente". A shell fica escondida até o modo ser confirmado. Na Vercel as páginas saem estáticas (o `vercel.json` reescreve `/login` para `/login.html`), sem a barreira `302`; lá vale só o fail-closed do navegador.

### Primeiro acesso com senha temporária (issue #21)

Só com login real (`AUTH_MODE=identity`). Quando o login responde `403 ERR-AUTH-011`, a tela de acesso abre "Defina sua nova senha" com o e-mail preenchido; a senha temporária digitada no login segue só na memória da página. O servidor repassa `POST /api/auth/change-password` para `POST /api/v1/auth/change-password` do Identity, anônima, só com `email`, `current_password` e `new_password`. Depois do `204`, o portal entra de novo com a senha nova. Erros: `422 ERR-VAL-003` (política ou igual à atual), `401 ERR-AUTH-001` (temporária errada ou vencida: pedir outra ao administrador da empresa), `403 ERR-AUTH-004` (conta suspensa). A política (12 a 128 caracteres, maiúscula, minúscula, número e especial) também é conferida no navegador antes do envio.

### Rastreamento real (módulo de Logística do grupo 5)

Só com login real: o servidor sobe com `AUTH_MODE=identity` e `LOGISTICA_BASE_URL` (a origem da API, sem `/api/v1/logistica`). O servidor repassa ao grupo 5, com o token da sessão (o navegador não vê o token), só estas rotas (issue #20):

| Proxy | Métodos e rotas |
|---|---|
| `/api/logistica/*` → `/api/v1/logistica/*` | `GET` `relogio`, `entregas`, `entregas/{id}`, `entregas/{id}/rastreio`, `entregas/{id}/ocorrencias`, `entregas/{id}/documentos/{cte,romaneio,nota-fiscal,comprovante-coleta}` (PDF), `solicitacoes`, `solicitacoes/{id}/comparacao`, `pedidos/{pedidoId}/entrega`, `notificacoes`; `POST` `solicitacoes/{id}/selecionar-frete`, `notificacoes/marcar-todas-lidas` (corpo `{}`), `entregas/{id}/ocorrencias`; `PATCH` `notificacoes/{id}` |
| `/api/transportadoras/*` → `/api/v1/transportadoras/*` | `GET` `solicitacoes`, `ranking`, `minha`, `{transportadoraId}/motoristas`, `{transportadoraId}/veiculos`; `POST` `solicitacoes/{id}/cotacoes`, `{transportadoraId}/motoristas`, `{transportadoraId}/veiculos`; `PUT` e `DELETE` `{transportadoraId}/motoristas/{id}`, `{transportadoraId}/veiculos/{id}` |

`POST`, `PATCH` e `PUT` exigem corpo JSON. Os documentos em PDF passam como bytes, com `Cache-Control: no-store`. O cabeçalho `Idempotency-Key` (obrigatório na escolha do frete) segue para o grupo 5. `/api/transportadoras/*` vai para `TRANSPORTADORAS_BASE_URL` (na AWS, `http://transportadoras-service:8109`, que o kit de infraestrutura já injeta no contêiner `frontends`); sem ela, vai para o `LOGISTICA_BASE_URL`, como no ambiente local do grupo 5, onde um endereço só responde os dois. Sem `LOGISTICA_BASE_URL`, o menu Fretes leva à entrega simulada FR-1084, como antes.

- A tela consulta a cada 5 s (2 s com o relógio do módulo acelerado). Entre as consultas, o caminhão anda pela estimativa do grupo 5. A tela só mostra 100% com o status `ENTREGUE`. Num status final, a consulta para.
- Se a API cair no meio, a tela mantém a última leitura com um aviso e tenta de novo. Se falhar na primeira leitura, a tela mostra o erro e um link para a entrega simulada.
- AWS: o certificado HTTPS do ALB não vale para o endereço `*.elb.amazonaws.com`, e a AWS desliga das 00:00 às 10:00. O servidor **não** desliga a verificação de certificado. Na Vercel, a tela fica simulada até haver HTTPS válido.
- Desenvolvimento: suba o ambiente local do grupo 5 (`docker compose up -d --build` no repositório deles) e rode este servidor apontando os dois serviços para o gateway local:

```powershell
$env:AUTH_MODE='identity'; $env:IDENTITY_BASE_URL='http://localhost:8088'; $env:LOGISTICA_BASE_URL='http://localhost:8088'; npm start
```

Entre como `comprador@demo.grupo5` (senha de demonstração do grupo 5). Para ter uma entrega em trânsito, crie um pedido de teste como admin e acelere o relógio (`POST /api/v1/logistica/admin/relogio` com `{"fator": 360}`). O Identity falso do grupo 5 não tem `/api/v1/auth/me`, então recarregar a página pede login de novo.

### Repasse de Demandas (demanda-service, issue #14)

Só com login real e `DEMANDA_BASE_URL` (a origem do demanda-service, sem `/api/v1/demandas`). O servidor repassa, com o token da sessão, só estas rotas:

| Navegador | demanda-service |
|---|---|
| `GET /api/demandas?page&size&sort` | `GET /api/v1/demandas` (outros parâmetros são descartados) |
| `POST /api/demandas` (JSON, até 8 KB) | `POST /api/v1/demandas`; o `Location` volta como `/api/demandas/{id}` |
| `GET /api/demandas/{uuid}` | `GET /api/v1/demandas/{uuid}` |
| `DELETE /api/demandas/{uuid}` | `DELETE /api/v1/demandas/{uuid}` |

Qualquer outro método ou caminho não é repassado. Status e corpo do serviço (incluindo `problem+json`) passam como vieram; sem sessão, 401 `ERR-AUTH-002`; serviço fora do ar, 502 `ERR-UPSTREAM`. `/api/auth/mode` informa `demandas: true` quando o repasse está ligado.

### Repasse de Pedidos (pedidos-service, issue #24)

Só com login real e `PEDIDOS_BASE_URL` (a origem do pedidos-service, sem `/api/v1/pedidos`). Com ele, a tela de Pedidos sai do mock da aba e chama `/api/pedidos/*` na mesma origem; o servidor põe o token da sessão. O prefixo não é `/api/v1/*` porque o nginx da frente, na AWS, leva `/api/v1/*` direto aos serviços, sem o token do cookie.

| Navegador | pedidos-service |
|---|---|
| `GET /api/pedidos?page&size&status&negociacaoId` | `GET /api/v1/pedidos` |
| `GET /api/pedidos/{uuid}` | `GET /api/v1/pedidos/{uuid}` |
| `GET /api/pedidos/{uuid}/historico?page&size` | `GET /api/v1/pedidos/{uuid}/historico` |
| `PUT /api/pedidos/{uuid}/destino` (JSON e `Idempotency-Key`) | `PUT /api/v1/pedidos/{uuid}/destino` |

Cada rota leva só a sua query (o serviço responde 422 a qualquer outra); o resto não é repassado. Erros do serviço passam como vieram; sem sessão, 401; fora do ar, 502. `/api/auth/mode` informa `pedidos: true` quando o repasse está ligado.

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

### Pedidos (issue #1, ESP-PED-001 v2.2)

As telas de pedidos chamam `public/js/pedidos.js`, um **mock em memória** do `pedidos-service`. Ele segue o contrato das API-04 a API-07: formato JSON, paginação, visibilidade (RN-16, RN-17), destino (RN-14, RN-15), `Idempotency-Key` (RN-24) e erros `problem+json` do §10. O perfil demo vira um token fictício (`BUYER`, `SUPPLIER` ou `CARRIER`). No painel demo, “Sessão inválida” simula `401`, e “Empresa não selecionada” simula `403 CONTEXTO_NAO_SELECIONADO`. Com login real e `PEDIDOS_BASE_URL`, as telas usam o serviço real (ver “Repasse de Pedidos”), com o mesmo retorno `{ status, body }`.

Pendência com o grupo de Pedidos: a API devolve só IDs de empresas, sem nomes.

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
- Preço anunciado (issue #38): a API grava o preço da oferta como proposta 1 (ESP-NEG-001 D34, RN-02). A tela o mostra num quadro “Preço anunciado na vitrine”, fora da lista. As demais propostas são numeradas a partir de 1, e a etapa “Propostas” não conta a 1. Sem rodada, o aceite diz “Fechar pelo preço anunciado”; depois, “Aceitar R$ X / un”.
- Vitrine (issue #38): cada oferta apta tem “Comprar” (confirmação curta com o total; envia `compraImediata: true`) e “Negociar” (abre a negociação, sem a opção de compra).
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
  public/login.html        tela de acesso do modo identity (/login, issue #22)
  public/js/auth.js        login, troca de senha e detecção do modo (fail-closed)
  public/js/login.js       página /login: login e volta à rota pedida
  public/css/app.css       tokens QUAL-01 e layout responsivo
  public/js/logic.js       regras puras (centavos, milésimos, datas, filtros, validações)
  public/js/core.js        estado em memória, mocks, relógio, diálogos, avisos
  public/js/pages.js       as sete telas
  public/js/app.js         roteador, perfis, painel de controles do demo
  public/js/pedidos.js     mock do pedidos-service (issue #1/#2)
  public/js/mercado.js     mock do mercado-service (issue #5)
  public/js/negociacao.js  mock do negociacao-service (issue #8)
  public/js/logistica.js   leituras reais do módulo de Logística (grupo 5) e progresso estimado
  public/fixtures.json     cópia byte a byte de entrada/07_FIXTURES_DEMO.json
  test/                    testes unitários, de servidor e E2E
```

## Limitações conhecidas

1. **Diálogos duplicados ao revisitar telas (defeito conhecido, não corrigido)**: os tratadores de clique delegados do dashboard (“Ver todas”, ações indisponíveis) e do rastreamento (documentos) são registrados no elemento `#main-content`, que persiste entre renderizações. Depois de a mesma tela ser renderizada mais de uma vez na sessão (navegar de volta a ela ou usar “Recarregar tela”), um clique abre um aviso por renderização. Fechar os avisos funciona. Uma recarga da página zera o problema.
2. **Foco em campos de data**: no Chrome 158 headless, `input[type=date]` (Data necessária, Data final, Data de coleta, datas da cotação) reportou `outline: none` ao receber foco por Tab. O indicador de foco desses campos não foi comprovado.
3. Persistência só em memória da aba: recarregar ou resetar apaga demandas, rascunhos, cotações, contrapropostas e ocorrências (DEC-UX-04).
4. Mapa da entrega simulada FR-1084: rota fixa da fixture, sem GPS nem atualização automática. A entrega real (grupo 5) atualiza sozinha.
5. Produto da carga do rastreamento (“Soja”) e status “Em transporte” vêm do texto da especificação: a fixture RAS-A não tem esses campos.
6. Rota opcional `/entrada` não implementada.
7. Tablet usa o mesmo menu em gaveta do celular (menu recolhível).
8. Verificação de contraste é automática e limitada ao dashboard em 1440×900; não houve auditoria axe nem WCAG completa.
9. Testado apenas em Chrome 158 (Windows). Outros navegadores não foram verificados.
