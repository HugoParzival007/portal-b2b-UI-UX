# Portal B2B — frontend UX/UI

Frontend demonstrativo do Portal B2B (compradores, fornecedores e transportadoras) e material da disciplina EDI. Dados fictícios, estado em memória. **Não há backend, login real, banco, deploy publicado nem integração com outros serviços.**

> Estado em 2026-11-12: Sprint 0 (documentação) e Sprint 1 (`site/`) concluídos; nada commitado. Ver [situação](#situação-atual-e-pendências).

## 1. Objetivos
- **Acadêmico (EDI):** processo de análise de requisitos → modelo Markdown → instruções → experimento mostrando conformidade ≥ 85% entre documento e software gerado por LLM (exigência do enunciado). **Meta interna do projeto: ≥ 95%**, decidida pelo responsável e não atribuída ao professor ([critério de conclusão](docs/requisitos/CRITERIO_CONCLUSAO.md)). Fonte: [transcrição do enunciado](entrega-academica/01_ENTREGAS_EDI/00_ENUNCIADO_EDI_FORNECIDO.md) (o EAD oficial não foi acessado).
- **Software:** frontend das sete telas do Portal B2B para três perfis, simples de entender, testar e evoluir.

## 2. Grupo UX/UI
Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. Responsabilidade real: **interface, UX, acessibilidade e experimento de conformidade do frontend**. Backend, API Gateway, autenticação, Kafka, bancos e demais serviços pertencem a outras equipes ([arquitetura](docs/arquitetura/ARQUITETURA_PORTAL.md), [referência MicServ](docs/arquitetura/REFERENCIA_MICSERV.md)).

## 3. Perfis (demonstrativos)
| Perfil | Telas hoje |
|---|---|
| Comprador | Visão geral, nova demanda, negociação, pedido, entrega |
| Fornecedor | Fornecimentos |
| Transportadora | Solicitações e cotações de frete |

Escolher perfil **não é autenticação**. Papel administrativo: não localizado nos documentos ([P-03](docs/decisoes/PENDENCIAS.md)), não implementado.

## 4. O que existe (quatro partes, todas preservadas)
| Base | Local | Natureza |
|---|---|---|
| **Frontend atual (7 telas, 3 perfis)** | [site/](site/) | Fundação do Sprint 1, derivada da R4; é onde o desenvolvimento continua |
| Protótipo convertido (nove vistas) | raiz: `index.html`, `src/`, `tests/` | **Site atual** (Vite). Fiel ao [HTML original](referencias/prototipo-original.html) |
| Implementação das 7 telas NAV-01 | [experimentos/R2](experimentos/R2-20261026T193414Z/), [R3](experimentos/R3-20261112T180430Z/), [R4](experimentos/R4-20261112T200000Z/) | Produto avaliado nos 66 critérios; R4 é a mais recente (candidata) |
| Pacote acadêmico | [entrega-academica/](entrega-academica/README.md) | Entregas, protocolo, evidências históricas |

O protótipo de nove vistas (raiz) é histórico; R3/R4 e `site/` não o usam. Funcionalidades comprovadas: ver [matriz de requisitos](docs/requisitos/MATRIZ_REQUISITOS.md). Novas ideias (dashboards por perfil, login, catálogo…) estão como **hipóteses**, não como funcionalidades.

## 5. Tecnologias
HTML, CSS e JavaScript (Vite 8.3.5 no site da raiz; Node sem dependências nas R2–R4). Testes: `node:test`, Playwright 1.62.1, pngjs, axe-core.

## 6. Estrutura
```
site/            frontend atual (Sprint 1): public/, src/ (app, routes, domain/, services/), tests/{unit,e2e}, server.mjs
README.md  index.html  src/  tests/  package.json     protótipo Vite de nove vistas (raiz, intacto)
docs/            documentação viva (índice em docs/README.md)
entrega-academica/   quatro entregas EDI + pacote histórico (hashes: não mover)
experimentos/    R1–R4 (provas e candidatas; não editar R1–R3)
referencias/     protótipo HTML original + SHA256
```
Decisão: [DECISAO_FRONTEND](docs/arquitetura/DECISAO_FRONTEND.md). Nenhuma pasta vazia foi criada.

## 7. Executar o frontend atual (`site/`)
Node ≥ 22, sem `npm install` (sem dependências).
```powershell
cd site
$env:PORT = '4279'; node server.mjs      # ou: npm start (porta 4178)
# http://127.0.0.1:4279/entrada
```

### Protótipo histórico de nove vistas (raiz)
Node `^20.19.0 || >=22.12.0` e npm.
```powershell
npm ci
npm run dev        # desenvolvimento
npm run build      # gera dist/
npm run preview
```

A candidata R4 original continua executável em `experimentos/R4-20261112T200000Z/produto` (`node server.mjs`).

## 8. Testes
`site/` (Node ≥ 22; `npm ci` instala Playwright 1.62.1 e axe-core 4.12.1 fixados no lockfile):
```powershell
cd site
npm ci
npm run check            # sintaxe
npm test                 # 42 testes unitários (domínio, perfis, rotas)
# E2E: precisa de Chrome local ou `npm run e2e:install` (Chromium do Playwright)
$env:PORT = '4178'; node server.mjs     # deixe rodando em um terminal; no outro:
npm run e2e:perfis       # 20 verificações de troca e entrada de perfil
npm run e2e:regressao    # 94 verificações (axe, foco, Tab, layout 320/zoom 400 emulado)
npm run e2e:avaliador    # 29 grupos de navegador
```
Estes testes foram escritos junto com o produto: auxiliares, **não** são avaliação independente nem geram nota. Homologação humana: [guia](docs/testes/GUIA_HOMOLOGACAO.md). Protótipo da raiz: `npm ci; npm run build; npm test` (hoje falha na cópia Windows: [P-13/P-14](docs/decisoes/PENDENCIAS.md)).

**Experimento acadêmico** (separado do site): a rodada R5 está em [experimentos/R5-20261119T114138Z/](experimentos/R5-20261119T114138Z/RELATORIO_TECNICO_R5.md). Executar o produto gerado: `cd experimentos/R5-20261119T114138Z/geracao_inicial/produto; node server.js` e abrir `http://127.0.0.1:4178/dashboard` (porta igual à do site: rode um de cada vez). Procedimento genérico: [RODADA_GERACAO](docs/testes/RODADA_GERACAO.md). Validar os insumos: `python entrega-academica/EDI_Portal_B2B_UX_Entrega/04_AGENTES_E_SCRIPTS/validar_especificacao.py`. Inconsistências históricas: [errata](entrega-academica/ERRATA_E1_E4.md). O histórico R2 está em [00_LEIA_PRIMEIRO](entrega-academica/EDI_Portal_B2B_UX_Entrega/00_LEIA_PRIMEIRO.md).

## 9. Resultados experimentais comprovados
| Rodada | Resultado | Valor |
|---|---|---|
| R2 | 58/66 = **87,88%** | Histórico **exploratório**, posterior ao conhecimento dos resultados, pesos iguais, sem homologação humana |
| R3 | — | Candidata: regressão automatizada 94/94; **sem percentual** |
| R4 | — | Candidata: 41/41 unitários, 94/94 regressão, 29/29 grupos; **sem percentual** |
| `site/` | — | Reexecutado em 2026-11-19: 42/42 unitários, 20/20 perfis, 94/94 regressão (avaliador: ver [VALIDACAO_FINAL](docs/testes/VALIDACAO_FINAL.md)); desenvolvimento assistido, **sem percentual** |
| **R5** | **64,5/66 = 97,73%** | **Geração autônoma** a partir da especificação v1.2 congelada; planilha A 57/66 (86,36%); leitura técnica por IA 63/66 (95,45%); **homologada** por Hugo e Eduardo ([resultado C](experimentos/R5-20261119T114138Z/avaliacao/RESULTADO_C.md)); nenhum dos 13 críticos com 0 |

A R5 atinge a exigência do enunciado (≥ 85%) e a meta interna (≥ 95%). O número vale para esta rodada, com as limitações da [seção 10 do relatório](experimentos/R5-20261119T114138Z/RELATORIO_TECNICO_R5.md). Melhorias feitas no `site/` não alteram a nota da R5.

## 10. Documentação
[docs/](docs/README.md) · [inventário de fontes](docs/INVENTARIO_FONTES.md) · [homologação humana](docs/testes/GUIA_HOMOLOGACAO.md) · [fichas dos 8 critérios](docs/testes/FICHAS_8_CRITERIOS.md) · [avaliação independente](docs/testes/AVALIACAO_INDEPENDENTE.md) · [meta ≥ 95% e critério de conclusão](docs/requisitos/CRITERIO_CONCLUSAO.md) · [arquitetura do Portal e fronteira UX/UI](docs/arquitetura/ARQUITETURA_PORTAL.md) · [matriz de requisitos](docs/requisitos/MATRIZ_REQUISITOS.md) · [decisões](docs/decisoes/REGISTRO_DECISOES.md) · [pendências](docs/decisoes/PENDENCIAS.md) · [sprints](docs/planejamento/SPRINTS.md) · [conversão Vite](docs/CONVERSAO_E_VALIDACAO.md).

## Situação atual e pendências
Remote: GitHub (`origin`). Sem CI, licença ou deploy. Contratos de autenticação/APIs da turma e enunciado oficial indisponíveis. Lista completa: [PENDENCIAS](docs/decisoes/PENDENCIAS.md).

## Limitações do protótipo
Recarregar apaga o estado; sem persistência; sem GPS, pagamento, e-mail ou integração; mapa e documentos simulados; busca global demonstrativa; Produtos e Empresas fora do recorte; testes automáticos não certificam WCAG.

## Próximas etapas
Apresentar ao professor ([material](docs/apresentacao/README.md)). Opcional: R6 com especificação v1.3 ([proposta](entrega-academica/EDI_Portal_B2B_UX_Entrega/03_EXPERIMENTO/13_PROTOCOLO_R6_PROPOSTA.md), não ratificada). Roteiro em [SPRINTS](docs/planejamento/SPRINTS.md).

## Publicação (Vercel)
Não publicada. Quando for, usar Framework Vite, Root Directory = raiz, Build `npm run build`, Output `dist`, Install `npm ci`; sem variáveis obrigatórias.
