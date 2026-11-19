# HANDOFF — rodada R5-20261119T114138Z (gerador → avaliador independente)

Este documento descreve o que foi produzido e o que foi executado. Não contém nota, conformidade nem homologação: o julgamento cabe ao avaliador.

## Arquivos produzidos

Produto (`produto/`):

| Arquivo | Conteúdo | SHA256 (prefixo, versão final) |
|---|---|---|
| `README.md` | instalar, iniciar, testar, uso do demo, limitações, versão R5 | — |
| `package.json` | scripts `start`, `test`, `test:e2e`; sem dependências | — |
| `server.js` | servidor estático, `PORT` (padrão 4178), 127.0.0.1, recarga nas rotas NAV-01, 404 para rota desconhecida | 8f927075bc8c59c9 |
| `public/index.html` | shell: marca, busca global demo, perfil demo, usuário, menu, faixa “DEMONSTRAÇÃO”, regiões de aviso | 8e2628d99b63221f |
| `public/css/app.css` | tokens QUAL-01, layout 1440/768/390/320, foco, estados | c0cc404543adf277 |
| `public/js/logic.js` | regras puras: centavos, milésimos, half-up por linha, datas no fuso do cenário, filtros, ordenação, paginação, validações | b0e164358974ccfa |
| `public/js/core.js` | estado em memória, mocks, relógio dos cenários, diálogos, avisos, formulários acessíveis | 516918978dd38c22 |
| `public/js/pages.js` | as sete telas | 05b2afaeabb19a94 |
| `public/js/app.js` | roteador, perfis demo, página de troca de perfil, 404, painel de controles do demo | d60e6c593db84d40 |
| `public/fixtures.json` | cópia byte a byte de `entrada/07_FIXTURES_DEMO.json` | 44100c8d3027584a… (igual à entrada) |
| `test/logic.test.mjs` | 20 testes unitários (dinheiro, datas, filtros, validações, coerência das fixtures) | — |
| `test/server.test.mjs` | rotas NAV-01 = 200, desconhecida = 404, assets | — |
| `test/e2e/cdp.mjs` | cliente CDP mínimo (WebSocket nativo do Node) | — |
| `test/e2e/run-e2e.mjs` | 262 verificações E2E em Chromium headless | — |

Registros (`execucao/gerador/`): `LOG_GERACAO.md`, `BLOQUEIOS.md`, `HANDOFF.md` e `evidencias/` com as saídas reais dos testes.

Observação sobre hashes: prefixos de `sha256sum` às 09:12:52, depois da última edição do código. Não houve edição de código depois disso; o avaliador deve recalcular os hashes completos ao congelar.

## Como executar

```powershell
cd produto
npm start
npm test
npm run test:e2e
```

## Testes realmente executados (saída real em `evidencias/`)

| Momento | Comando | Resultado | Arquivo |
|---|---|---|---|
| Ciclo 0 (antes do E2E) | `npm test` | 21 testes, 20 passaram, 1 falhou (o próprio teste contava NG-2048 do dashboard como ID duplicado) | `evidencias/ciclo0_npm_test.txt` (saída completa) |
| Primeira execução completa, 09:07:32 | `npm test` | 21/21 passaram | `evidencias/ciclo1_npm_test.txt` (somente as 9 linhas finais foram gravadas) |
| Primeira execução completa, 09:07:32 | `node test/e2e/run-e2e.mjs` | 262 verificações: 220 passaram, 42 falharam | `evidencias/ciclo1_e2e_primeira_execucao.txt` (preservada, inclusive falhas) |
| Após correção 1, 09:10:03 | `node test/e2e/run-e2e.mjs` | 262: 259 passaram, 3 falharam | `evidencias/ciclo2_e2e_apos_correcao1.txt` |
| Após correção 2 (final), 09:11:17 | `npm test` | 21/21 passaram | `evidencias/ciclo3_npm_test_final.txt` (9 linhas finais) |
| Após correção 2 (final), 09:11:17 | `node test/e2e/run-e2e.mjs` | 262: 259 passaram, 3 falharam | `evidencias/ciclo3_e2e_apos_correcao2.txt` |

Trecho literal do final de `ciclo3_e2e_apos_correcao2.txt`:

```
Navegador: Chrome/158.0.8127.37 | base http://127.0.0.1:60156
FALHOU | UX-RAS | cenário executou sem exceção | obtido: Timeout esperando: !document.querySelector("dialog") | diálogos abertos: CT-e demonstrativo
FALHOU | UX-GLB-10/A | /demandas/nova: foco visível (outline) em todos os elementos alcançados por Tab | obtido: f-data-hlr5|data ; f-data-hlr5|data
FALHOU | UX-GLB-10/A | /fretes/solicitacoes: foco visível (outline) em todos os elementos alcançados por Tab | obtido: frt-dt|data ; frt-dt|data
Resumo: 262 verificações, 259 passaram, 3 falharam.
```

### O que as 42 falhas da primeira execução eram

- 39 falhas do próprio instrumento E2E: rótulo do item ativo lido com o ícone; menu oculto lido com `innerText` (vazio) no tablet/celular; contagem esperada errada (“soja” em fretes = 6, não 5); regex sem o ícone de status; seletor `aside` pegando o menu lateral; verificação de foco feita só no último elemento.
- Defeitos reais do produto corrigidos no ciclo 1: estouro horizontal da página em `/fretes/solicitacoes` (768, 390 e 320 px) causado por `.sr-only` absoluto dentro da tabela; `/demandas/nova` sem estado de carregamento/erro (agora usa o mesmo bloco assíncrono).
- O cenário de rastreamento abortou (ver D1 abaixo).

### Cobertura do E2E final

Verificações executadas, por ID: todos os IDs UX-GLB-01..12 (exceto GLB-12, coberto pelo teste unitário), UX-DASH-01..07, UX-FOR-01..08, UX-DEM-01..08, UX-NEG-01..08, UX-PED-01..07, UX-FRT-01..08 e UX-RAS-01..06, mais regras de perfil (seção D) e ausência de erros de console.

**Não executado no E2E final:** UX-RAS-07 (a partir do 2º documento) e UX-RAS-08. O cenário de rastreamento abortou no primeiro documento por causa do defeito D1, e as verificações seguintes não rodaram.

Verificação manual complementar (navegador do app, 390×844, 09:09, via JavaScript na página): aviso do DOC-1 abriu e fechou; ocorrência com falha de envio mostrou erro e não criou registro; após desligar a falha, “Tentar novamente” gerou `Protocolo DEMO-OCR-001 — entrega FR-1084`. Essa verificação não usou teclado nem avaliou 501 caracteres na interface.

## Defeitos e lacunas conhecidos (não corrigidos)

O orçamento de dois ciclos de correção após a primeira versão executável foi usado. Não apliquei terceira correção.

- **D1 — avisos duplicados ao revisitar telas.** `bindUnavailable(main)` (dashboard) e o listener de documentos (rastreamento) são adicionados a `#main-content`, que não é recriado entre renderizações. Cada nova renderização da mesma tela soma um listener; um clique abre um aviso por listener. Reproduzido por script: após `rerender()`, Enter em “Ver aviso” abriu 2 diálogos. Efeito: ações indisponíveis do dashboard e documentos do rastreamento abrem avisos repetidos depois da segunda visita à tela na sessão. Correção sugerida: registrar os listeners num contêiner criado a cada render ou removê-los no `onCleanup`.
- **D2 — foco sem contorno em campos de data.** Em Chrome 158 headless, `input[type=date]` focado por Tab reporta `outline-style: none`. A regra `input:focus` adicionada no ciclo 2 não resolveu. Não verificado visualmente.
- Demais lacunas e conflitos de insumos: ver `BLOQUEIOS.md`.

## Intervenções

Nenhuma intervenção humana. Intervenções do ambiente (hooks) estão no `LOG_GERACAO.md`.

## Itens não verificados

- Zoom real de 200% no desktop (somente reflow em 320×640).
- Leitores de tela reais e auditoria axe.
- Contraste fora do dashboard em 1440×900.
- Outros navegadores além do Chrome 158.
- Fake timers do avaliador: o relógio usa `Date.now()` e `setInterval`; não foi testado com ferramenta externa de fake timers.
