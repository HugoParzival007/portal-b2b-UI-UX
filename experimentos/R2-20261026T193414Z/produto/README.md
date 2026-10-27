# Portal B2B UX — R2

Produto novo desta rodada, escrito a partir dos Markdown, contrato operacional e fixtures congelados v1.1. Não é o piloto 1.2.5. A interface usa DOM interativo; nenhuma imagem de referência é usada como tela. Sem dependências de produção ou serviços externos.

## Executar

Requer Node.js 22 ou superior; runtime de geração verificado: v24.13.1. No diretório `produto/`:

```powershell
rtk proxy node server.mjs
```

Abra `http://127.0.0.1:4178/dashboard`. O servidor escuta somente em loopback e atende reload de todas as rotas. Não é necessário instalar pacotes. A porta padrão é 4178 (variável de ambiente `PORT`, se necessária).

## Rotas e perfis

| Rota | Perfil demonstrativo |
|---|---|
| `/dashboard` | Comprador |
| `/fornecimentos` | Fornecedor |
| `/demandas/nova` | Comprador |
| `/negociacoes/NG-2048` | Comprador |
| `/pedidos/PD-4578` | Comprador |
| `/fretes/solicitacoes` | Transportadora |
| `/fretes/entregas/FR-1084` | Comprador |

O perfil começa em Comprador. Acesso a outro perfil pede troca explícita do contexto demo, sem alegar autorização de servidor. O menu Fretes abre solicitações para Transportadora e rastreamento para Comprador. Rota desconhecida mostra retorno local. Produtos/Empresas e ações externas ao recorte explicam sua indisponibilidade.

## Usar a demonstração

Em **Controles de demonstração e cenários**, selecione atraso de 800 ms, erro de leitura, erro de envio, listas vazias, mapa indisponível ou PROP-1 vencida. Recarregar bloco executa a leitura novamente. O erro de envio preserva valores e oferece **Tentar novamente**; desligue a falha antes de repetir. Não há polling automático. Selecionar FOR-PAG carrega explicitamente 12 fornecimentos com páginas de 10. FOR-A restaura o cenário de oito linhas.

**Resetar demo** restaura a fixture escolhida, apaga registros e rascunhos, reinicia IDs DEMO e relógios. Reload também limpa dados da sessão, inclusive perfil e rascunhos. Não há localStorage, cookies de autenticação, backend, rede de negócio, pagamentos, GPS, matching ou emissão fiscal.

Cada cenário usa sua própria REFERENCE_DATE, acrescida do tempo monotônico decorrido desde o reset. O dia atual do computador não valida formulários. Avançar minuto/dia e Encerrar negociação movem explicitamente o relógio simulado; testes também podem avançar os timers do navegador. O contador não fica negativo e verifica expiração com a tela aberta. Datas civis são interpretadas em America/Sao_Paulo. A negociação de abril, o pedido histórico e o tracking de setembro são independentes.

Formulários aceitam vírgula ou ponto como separador decimal, sem separador de milhares: quantidade até três casas; valor BRL até duas. Cálculos financeiros usam centavos/milésimos inteiros e BigInt para arredondamento half-up por linha. Frete é acrescentado somente uma vez.

O wizard mostra frequência e fim somente na etapa 2 para demanda recorrente. Demanda única pula essa etapa e remove recorrência do payload. Rascunhos parciais podem ser reabertos na sessão. Troca de carga com cotação preenchida oferece Continuar editando ou Descartar e trocar. Modais/drawer usam o elemento dialog nativo, foco inicial e retorno de foco; Escape pede descarte quando há alterações.

## Testar

```powershell
rtk proxy node --check app.js
rtk proxy node --check domain.mjs
rtk proxy node --check server.mjs
rtk proxy node --test tests/domain.test.mjs
```

Os instrumentos de navegador e logs ficam em `../execucao/gerador/`, separados do produto. O instrumento usa Playwright do runtime local e Chrome instalado, com perfil de teste exclusivo; não é dependência do produto. O sandbox deste ambiente bloqueou loopback em tentativas iniciais; a execução local do servidor e navegador no mesmo contexto de rede foi registrada.

Execução interna registrada: 37 testes de domínio passaram em cada um dos dois ciclos. No segundo ciclo, 19 de 22 grupos de navegador passaram inicialmente; os três restantes passaram em confirmação dirigida após as correções desse ciclo. As sete telas foram exercitadas em 1440×900, 768×1024, 390×844 e 320 CSS px; esses testes verificam ausência de scroll horizontal da página e geram capturas, sem substituir aceite visual humano. O conjunto amplo não foi reexecutado integralmente após o último delta. Relatórios e limitações estão em `../execucao/gerador/HANDOFF.md`.

## Limitações e estado

Produto exclusivamente demonstrativo e sem homologação. Testes internos não substituem avaliação independente nem confirmação humana de aparência, teclado, contraste e semântica exigida na rubrica. A matriz de navegação responsiva e as verificações efetivamente executadas são registradas no handoff, incluindo falhas e lacunas. Não se declara certificação WCAG ou resultado percentual de conformidade.

O mapa é uma ilustração vetorial estática com fallback textual, e os documentos/contatos abrem avisos locais. Persiste somente o conteúdo em memória enquanto a aba está carregada. Não é apropriado para dados reais ou uso produtivo.
