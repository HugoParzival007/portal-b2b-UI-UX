# Matriz consolidada de requisitos

Estado: 2026-11-12. Meta mínima de conformidade: **≥ 95%** ([CRITERIO_CONCLUSAO](CRITERIO_CONCLUSAO.md)); enunciado: 85%. **Não altera o instrumento histórico.** O denominador permanece **66** (peso 1 cada). R2 histórico: **58/66 = 87,88%** (exploratório). R3/R4: **sem percentual**.

Campos por requisito (esquema): ID estável · origem · descrição · perfil · prioridade · aprovação · critérios A/B · tela/módulo · teste · evidência · dependências. Fonte completa dos campos A/B: [01_INVENTARIO_CRITERIOS.csv](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv) e [05_CASOS_E_RUBRICAS.md](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/03_EXPERIMENTO/05_CASOS_E_RUBRICAS.md). Evidência por ID: [AVALIACAO_66_R2.csv](../../experimentos/R2-20261026T193414Z/avaliacao/AVALIACAO_66_R2.csv) e [MATRIZ_R3_CANDIDATA.csv](../../experimentos/R3-20261112T180430Z/avaliacao/MATRIZ_R3_CANDIDATA.csv).

Aprovação de todos os 66: **CANDIDATO_REVISAO** (nenhum ratificado; assinatura QA pendente, DEC-TEC-02). Origem de todos: contrato UX 1.1 + referências visuais (classe PROPOSTA/EQUIPE em [INVENTARIO_FONTES](../INVENTARIO_FONTES.md)).

## A. Requisitos históricos (66) — preservados

Perfis por rota (NAV-01): Comprador (`/dashboard`, `/demandas/nova`, `/negociacoes/NG-2048`, `/pedidos/PD-4578`, `/fretes/entregas/FR-1084`), Fornecedor (`/fornecimentos`), Transportadora (`/fretes/solicitacoes`). Critérios GLOBAL valem para todas as rotas.

| ID | Cat. | Título | Crítico | Rota | Teste base | Nota R2 | Estado R3 (candidata) |
|---|---|---|---|---|---|---|---|
| UX-GLB-01 | GLOBAL | Shell persistente | não | `todas as rotas NAV-01` | TC-GLB-01 | 1 | regressão verde, sem reavaliação |
| UX-GLB-02 | GLOBAL | Navegação entre sete telas | sim | `todas as rotas NAV-01` | TC-GLB-02 | 1 | regressão verde, sem reavaliação |
| UX-GLB-03 | GLOBAL | Busca contextual distinta | não | `todas as rotas NAV-01` | TC-GLB-03 | 1 | regressão verde, sem reavaliação |
| UX-GLB-04 | GLOBAL | Sinalização de demonstração | sim | `todas as rotas NAV-01` | TC-GLB-04 | 1 | regressão verde, sem reavaliação |
| UX-GLB-05 | GLOBAL | Estados de carregamento | não | `todas as rotas NAV-01` | TC-GLB-05 | 1 | regressão verde, sem reavaliação |
| UX-GLB-06 | GLOBAL | Estados de erro e nova tentativa | não | `todas as rotas NAV-01` | TC-GLB-06 | 1 | regressão verde, sem reavaliação |
| UX-GLB-07 | GLOBAL | Estados vazios | não | `todas as rotas NAV-01` | TC-GLB-07 | 1 | regressão verde, sem reavaliação |
| UX-GLB-08 | GLOBAL | Feedback de ações | não | `todas as rotas NAV-01` | TC-GLB-08 | 0 | pendente homologacao humana |
| UX-GLB-09 | GLOBAL | Acesso por teclado | sim | `todas as rotas NAV-01` | TC-GLB-09 | 0 | pendente homologacao humana |
| UX-GLB-10 | GLOBAL | Foco visível e labels | sim | `todas as rotas NAV-01` | TC-GLB-10 | 0 | pendente homologacao humana |
| UX-GLB-11 | GLOBAL | Layout em três resoluções | não | `todas as rotas NAV-01` | TC-GLB-11 | 0 | pendente homologacao humana |
| UX-GLB-12 | GLOBAL | Coerência de fixtures | sim | `todas as rotas NAV-01` | TC-GLB-12 | 1 | regressão verde, sem reavaliação |
| UX-DASH-01 | DASH | Título e apresentação | não | `/dashboard` | TC-DASH-01 | 0 | pendente homologacao humana |
| UX-DASH-02 | DASH | Quatro indicadores | não | `/dashboard` | TC-DASH-02 | 1 | regressão verde, sem reavaliação |
| UX-DASH-03 | DASH | Fluxo operacional | não | `/dashboard` | TC-DASH-03 | 0 | pendente homologacao humana |
| UX-DASH-04 | DASH | Negociações recentes | não | `/dashboard` | TC-DASH-04 | 1 | regressão verde, sem reavaliação |
| UX-DASH-05 | DASH | Cotações recentes | não | `/dashboard` | TC-DASH-05 | 1 | regressão verde, sem reavaliação |
| UX-DASH-06 | DASH | Atividades recentes | não | `/dashboard` | TC-DASH-06 | 1 | regressão verde, sem reavaliação |
| UX-DASH-07 | DASH | Ação nova demanda | não | `/dashboard` | TC-DASH-07 | 1 | regressão verde, sem reavaliação |
| UX-FOR-01 | FOR | Indicadores de fornecimento | não | `/fornecimentos` | TC-FOR-01 | 1 | regressão verde, sem reavaliação |
| UX-FOR-02 | FOR | Inventário em tabela | não | `/fornecimentos` | TC-FOR-02 | 1 | regressão verde, sem reavaliação |
| UX-FOR-03 | FOR | Filtrar fornecimentos | não | `/fornecimentos` | TC-FOR-03 | 1 | regressão verde, sem reavaliação |
| UX-FOR-04 | FOR | Painel de inclusão | não | `/fornecimentos` | TC-FOR-04 | 1 | regressão verde, sem reavaliação |
| UX-FOR-05 | FOR | Campos do fornecimento | não | `/fornecimentos` | TC-FOR-05 | 1 | regressão verde, sem reavaliação |
| UX-FOR-06 | FOR | Validações obrigatórias | sim | `/fornecimentos` | TC-FOR-06 | 1 | regressão verde, sem reavaliação |
| UX-FOR-07 | FOR | Publicação demonstrativa | não | `/fornecimentos` | TC-FOR-07 | 1 | regressão verde, sem reavaliação |
| UX-FOR-08 | FOR | Paginação coerente | não | `/fornecimentos` | TC-FOR-08 | 1 | regressão verde, sem reavaliação |
| UX-DEM-01 | DEM | Wizard de três etapas | não | `/demandas/nova` | TC-DEM-01 | 1 | regressão verde, sem reavaliação |
| UX-DEM-02 | DEM | Campos iniciais | não | `/demandas/nova` | TC-DEM-02 | 1 | regressão verde, sem reavaliação |
| UX-DEM-03 | DEM | Seleção tipo de demanda | não | `/demandas/nova` | TC-DEM-03 | 1 | regressão verde, sem reavaliação |
| UX-DEM-04 | DEM | Campos condicionais | não | `/demandas/nova` | TC-DEM-04 | 1 | regressão verde, sem reavaliação |
| UX-DEM-05 | DEM | Validação de datas | sim | `/demandas/nova` | TC-DEM-05 | 1 | regressão verde, sem reavaliação |
| UX-DEM-06 | DEM | Resumo dinâmico | não | `/demandas/nova` | TC-DEM-06 | 1 | regressão verde, sem reavaliação |
| UX-DEM-07 | DEM | Guardar rascunho | não | `/demandas/nova` | TC-DEM-07 | 1 | regressão verde, sem reavaliação |
| UX-DEM-08 | DEM | Revisão e conclusão | não | `/demandas/nova` | TC-DEM-08 | 1 | regressão verde, sem reavaliação |
| UX-NEG-01 | NEG | Identificação e fase | não | `/negociacoes/NG-2048` | TC-NEG-01 | 1 | regressão verde, sem reavaliação |
| UX-NEG-02 | NEG | Três propostas | não | `/negociacoes/NG-2048` | TC-NEG-02 | 1 | regressão verde, sem reavaliação |
| UX-NEG-03 | NEG | Destaque de proposta | não | `/negociacoes/NG-2048` | TC-NEG-03 | 0 | pendente homologacao humana |
| UX-NEG-04 | NEG | Ordenação de propostas | não | `/negociacoes/NG-2048` | TC-NEG-04 | 1 | regressão verde, sem reavaliação |
| UX-NEG-05 | NEG | Resumo da demanda | não | `/negociacoes/NG-2048` | TC-NEG-05 | 1 | regressão verde, sem reavaliação |
| UX-NEG-06 | NEG | Contraoferta simulada | não | `/negociacoes/NG-2048` | TC-NEG-06 | 1 | regressão verde, sem reavaliação |
| UX-NEG-07 | NEG | Seleção de fornecedor | sim | `/negociacoes/NG-2048` | TC-NEG-07 | 1 | regressão verde, sem reavaliação |
| UX-NEG-08 | NEG | Validade de proposta | sim | `/negociacoes/NG-2048` | TC-NEG-08 | 1 | regressão verde, sem reavaliação |
| UX-PED-01 | PED | Identificação e status | não | `/pedidos/PD-4578` | TC-PED-01 | 1 | regressão verde, sem reavaliação |
| UX-PED-02 | PED | Linha do tempo | não | `/pedidos/PD-4578` | TC-PED-02 | 1 | regressão verde, sem reavaliação |
| UX-PED-03 | PED | Itens e quantidades | não | `/pedidos/PD-4578` | TC-PED-03 | 1 | regressão verde, sem reavaliação |
| UX-PED-04 | PED | Cálculo de subtotal e total | sim | `/pedidos/PD-4578` | TC-PED-04 | 1 | regressão verde, sem reavaliação |
| UX-PED-05 | PED | Fornecedor e entrega | não | `/pedidos/PD-4578` | TC-PED-05 | 1 | regressão verde, sem reavaliação |
| UX-PED-06 | PED | Histórico consistente | não | `/pedidos/PD-4578` | TC-PED-06 | 1 | regressão verde, sem reavaliação |
| UX-PED-07 | PED | Ações de cabeçalho | não | `/pedidos/PD-4578` | TC-PED-07 | 1 | regressão verde, sem reavaliação |
| UX-FRT-01 | FRT | Filtros de carga | não | `/fretes/solicitacoes` | TC-FRT-01 | 1 | regressão verde, sem reavaliação |
| UX-FRT-02 | FRT | Listagem de fretes | não | `/fretes/solicitacoes` | TC-FRT-02 | 1 | regressão verde, sem reavaliação |
| UX-FRT-03 | FRT | Filtragem correta | não | `/fretes/solicitacoes` | TC-FRT-03 | 1 | regressão verde, sem reavaliação |
| UX-FRT-04 | FRT | Seleção de carga | não | `/fretes/solicitacoes` | TC-FRT-04 | 1 | regressão verde, sem reavaliação |
| UX-FRT-05 | FRT | Formulário cotação | não | `/fretes/solicitacoes` | TC-FRT-05 | 1 | regressão verde, sem reavaliação |
| UX-FRT-06 | FRT | Validação do envio | sim | `/fretes/solicitacoes` | TC-FRT-06 | 1 | regressão verde, sem reavaliação |
| UX-FRT-07 | FRT | Envio com feedback | não | `/fretes/solicitacoes` | TC-FRT-07 | 1 | regressão verde, sem reavaliação |
| UX-FRT-08 | FRT | Mudança de carga segura | sim | `/fretes/solicitacoes` | TC-FRT-08 | 1 | regressão verde, sem reavaliação |
| UX-RAS-01 | RAS | Identificação da entrega | não | `/fretes/entregas/FR-1084` | TC-RAS-01 | 1 | regressão verde, sem reavaliação |
| UX-RAS-02 | RAS | Resumo de viagem | não | `/fretes/entregas/FR-1084` | TC-RAS-02 | 1 | regressão verde, sem reavaliação |
| UX-RAS-03 | RAS | Mapa demonstrativo | sim | `/fretes/entregas/FR-1084` | TC-RAS-03 | 1 | regressão verde, sem reavaliação |
| UX-RAS-04 | RAS | Linha do tempo | não | `/fretes/entregas/FR-1084` | TC-RAS-04 | 1 | regressão verde, sem reavaliação |
| UX-RAS-05 | RAS | Dados da carga | não | `/fretes/entregas/FR-1084` | TC-RAS-05 | 1 | regressão verde, sem reavaliação |
| UX-RAS-06 | RAS | Motorista e veículo | não | `/fretes/entregas/FR-1084` | TC-RAS-06 | 0 | pendente homologacao humana |
| UX-RAS-07 | RAS | Documentos simulados | não | `/fretes/entregas/FR-1084` | TC-RAS-07 | 1 | regressão verde, sem reavaliação |
| UX-RAS-08 | RAS | Reportar ocorrência | não | `/fretes/entregas/FR-1084` | TC-RAS-08 | 1 | regressão verde, sem reavaliação |

Notas R2 = 1 em 58 IDs; 0 em oito: UX-GLB-08, 09, 10, 11, UX-DASH-01, 03, UX-NEG-03, UX-RAS-06. Os críticos GLB-09/10 bloqueiam prontidão independentemente do percentual. Dependências: todos dependem do contrato NAV-01 e das fixtures (`07_FIXTURES_DEMO.json`).

## B. Cenários negativos e exceções
Cobertos pelos critérios A/B de cada ID (ex.: falha de leitura/envio, listas vazias, proposta vencida, duplo envio) e pelo avaliador de 29 grupos (R4: 29/29). Não há lista separada: evita duplicação.

## C. Regras de negócio e decisões (HISTÓRICAS, propostas)
DEC-UX-01…12, DEC-TEC-01/02, DEC-EXT-01/02 em [06_DECISOES_E_CONTRATOS_UX.md](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/02_ESTUDO_DE_CASO_UX/06_DECISOES_E_CONTRATOS_UX.md). Todas "a ratificar".

## D. Requisitos novos do produto completo — rastreados à parte, NÃO entram nos 66

Nenhum é requisito confirmado. Cada um precisa de fonte (enunciado, contrato da turma ou aceite da equipe) antes de virar RF.

| ID | Hipótese | Perfil | Estado | Pendência |
|---|---|---|---|---|
| HIP-01 | Entrada demonstrativa por perfil (`/entrada`) | todos | Implementada na R4 (extra), PROPOSTA | Aceite da equipe |
| HIP-02 | Autenticação real via serviço da turma (token temporário) | todos | PENDENTE | Contrato do serviço de autenticação não disponível aqui |
| HIP-03 | Papel administrativo | admin? | PENDENTE | Não localizado em documento; não criar perfil |
| HIP-04 | Dashboard próprio do Fornecedor | Fornecedor | PENDENTE | Não consta nas 7 telas |
| HIP-05 | Dashboard próprio da Transportadora | Transportadora | PENDENTE | Idem |
| HIP-06 | Catálogo de produtos (cadastro por comprador/fornecedor) | Comprador, Fornecedor | PENDENTE | "Produtos" está fora do recorte (NAV-01) |
| HIP-07 | Histórico de operações por perfil | todos | PENDENTE | — |
| HIP-08 | Atualização de status de frete pela transportadora | Transportadora | PENDENTE | Hoje só cotação e ocorrência local |
| HIP-09 | Menu filtrado por perfil | todos | PENDENTE | Conflita com UX-GLB-02 (destinos abertos) |
| HIP-10 | Estoque por fornecimento integrado | Fornecedor | PENDENTE | Pertence a outro serviço |
| HIP-11 | Leilão, lances e exibição do modo de negociação (venda direta, leilão direto/reverso) | Comprador, Fornecedor | PENDENTE | Existe na arquitetura (serviços 5–6); não nas sete telas |
| HIP-12 | Cadastro de transportadoras e histórico de cotações | Transportadora | PENDENTE | Serviço 9 da arquitetura; sem tela |

## E. Lacuna para a meta ≥ 95% (sobre os 66; sem alterar denominador nem pesos)
| Item | Valor |
|---|---|
| Necessário | 63/66 = 95,45% (62/66 = 93,94% não basta) |
| Histórico R2 | 58/66 = 87,88% |
| Faltam | +5 pontos, com UX-GLB-09 e UX-GLB-10 (críticos) confirmados |
| Candidatos | GLB-08, GLB-09, GLB-10, GLB-11, DASH-01, DASH-03, NEG-03, RAS-06 (oito com nota 0 na R2) |
| Prova exigida | Avaliação independente + homologação humana + rodada de geração controlada; notas anteriores não são transportadas |

