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
| Fornecimentos | `/fornecimentos` | Fornecedor |
| Nova demanda | `/demandas/nova` | Comprador |
| Negociação | `/negociacoes/NG-2048` | Comprador |
| Pedido (histórico PED-A, fora do menu) | `/pedidos/PD-4578` | Comprador |
| Pedidos (issue #1) | `/pedidos` | Comprador ou Fornecedor |
| Detalhe do pedido, destino e histórico (issue #1) | `/pedidos/{pedidoId}` | Comprador ou Fornecedor |
| Solicitações de frete | `/fretes/solicitacoes` | Transportadora |
| Rastreamento | `/fretes/entregas/FR-1084` | Comprador |

### Pedidos (issue #1, ESP-PED-001 v2.2)

As telas de pedidos chamam `public/js/pedidos.js`, um **mock em memória** do `pedidos-service`. Ele segue o contrato das API-04 a API-07: formato JSON, paginação, visibilidade (RN-16, RN-17), destino (RN-14, RN-15), `Idempotency-Key` (RN-24) e erros `problem+json` do §10. O perfil demo vira um token fictício (`BUYER`, `SUPPLIER` ou `CARRIER`). No painel demo, “Sessão inválida” simula `401`, e “Empresa não selecionada” simula `403 CONTEXTO_NAO_SELECIONADO`. Para integrar, troque `request()` por `fetch` ao gateway, mantendo o retorno `{ status, body }`.

Pendências com o grupo de Pedidos:
- Endereço do gateway, CORS e emissão do token.
- A API devolve só IDs de empresas, sem nomes.
- A lista (API-04) não traz `produtoNome`.

`/` vai à tela inicial do perfil atual. Rota desconhecida: servidor responde 404 e o app mostra página local de erro com retorno ao dashboard.

## Testar

```powershell
cd produto
npm test
```

Executa `test/logic.test.mjs` (regras de dinheiro, datas, filtros, ordenação, validações e coerência das fixtures) e `test/server.test.mjs` (rotas, recarga e 404).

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
