# Portal B2B — frontend UX/UI

Frontend demonstrativo do Portal B2B (compradores, fornecedores e transportadoras) e material da disciplina EDI. Dados fictícios, estado em memória. **Não há backend, login real, banco, deploy publicado nem integração com outros serviços.**

> Estado em 2026-11-12: Sprint 0 (documentação) e Sprint 1 (`site/`) concluídos; nada commitado. Ver [situação](#situação-atual-e-pendências).

## 1. Objetivos
- **Acadêmico (EDI):** processo de análise de requisitos → modelo Markdown → instruções → experimento mostrando conformidade ≥ 85% entre documento e software gerado por LLM. Fonte: [transcrição do enunciado](entrega-academica/01_ENTREGAS_EDI/00_ENUNCIADO_EDI_FORNECIDO.md) (o EAD oficial não foi acessado).
- **Software:** frontend das sete telas do Portal B2B para três perfis, simples de entender, testar e evoluir.

## 2. Grupo UX/UI
Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. Responsabilidade real: **interface, UX, acessibilidade e experimento de conformidade do frontend**. Backend, autenticação, eventos e dados pertencem a outros grupos da turma (ver [referência MicServ](docs/arquitetura/REFERENCIA_MICSERV.md)).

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
`site/` (a partir de `site/`):
```powershell
npm run check        # sintaxe
npm test             # 42 testes unitários (domínio, perfis, rotas)
# com servidor rodando em 4178 (npm start) e Playwright/axe/Chrome locais:
npm run e2e:regressao   # 94 verificações (axe, foco, Tab, layout 320/zoom 400)
npm run e2e:avaliador   # 29 grupos de navegador
```
E2E exige Playwright 1.62.1, axe-core e Chrome fora do repositório (variáveis `PLAYWRIGHT_MODULE_PATH`, `AXE_PATH`, `BROWSER_EXECUTABLE`); ver [P-10](docs/decisoes/PENDENCIAS.md). Protótipo da raiz: `npx playwright install chromium; npm run build; npm test` (hoje falha na cópia Windows: [P-13/P-14](docs/decisoes/PENDENCIAS.md)). Reproduzir o **experimento acadêmico** (R2) é outro procedimento: [00_LEIA_PRIMEIRO](entrega-academica/EDI_Portal_B2B_UX_Entrega/00_LEIA_PRIMEIRO.md).

## 9. Resultados experimentais comprovados
| Rodada | Resultado | Valor |
|---|---|---|
| R2 | 58/66 = **87,88%** | Histórico **exploratório**, posterior ao conhecimento dos resultados, pesos iguais, sem homologação humana |
| R3 | — | Candidata: regressão automatizada 94/94; **sem percentual** |
| R4 | — | Candidata: 41/41 unitários, 94/94 regressão, 29/29 grupos; **sem percentual** |
| `site/` (Sprint 1) | — | 42/42 unitários, 94/94 regressão, 29/29 grupos (avaliador com 4 adaptações de caminho/rótulo); **sem percentual** |

Nada disso é homologação nem conformidade global. Oito critérios seguem pendentes de humano (UX-GLB-08..11, UX-DASH-01/03, UX-NEG-03, UX-RAS-06). Meta futura > 95%, só com prova real.

## 10. Documentação
[docs/](docs/README.md) · [inventário de fontes](docs/INVENTARIO_FONTES.md) · [matriz de requisitos](docs/requisitos/MATRIZ_REQUISITOS.md) · [decisões](docs/decisoes/REGISTRO_DECISOES.md) · [pendências](docs/decisoes/PENDENCIAS.md) · [sprints](docs/planejamento/SPRINTS.md) · [conversão Vite](docs/CONVERSAO_E_VALIDACAO.md).

## Situação atual e pendências
Sem remote Git, CI, licença ou deploy. R3, R4 e `site/` ainda sem commit. Contratos de autenticação/APIs da turma e enunciado oficial indisponíveis. Lista completa: [PENDENCIAS](docs/decisoes/PENDENCIAS.md).

## Limitações do protótipo
Recarregar apaga o estado; sem persistência; sem GPS, pagamento, e-mail ou integração; mapa e documentos simulados; busca global demonstrativa; Produtos e Empresas fora do recorte; testes automáticos não certificam WCAG.

## Próximas etapas
Sprint 2: guarda de rotas e matriz de perfis no `site/`. Roteiro completo em [SPRINTS](docs/planejamento/SPRINTS.md).

## Publicação (Vercel)
Não publicada. Quando for, usar Framework Vite, Root Directory = raiz, Build `npm run build`, Output `dist`, Install `npm ci`; sem variáveis obrigatórias.
