> REFERÊNCIA HISTÓRICA v1.0/v1.1 anterior. Não é baseline normativa desta revisão. Em caso de diferença, usar CASO/contrato, protocolo e casos TC atuais. Caminhos antigos são exemplos de organização futura; arquivos ausentes não devem ser presumidos.

---
title: "Portal B2B | Especificação Completa de UX/UI"
subtitle: "Blueprint de experiência, interface, componentes, jornadas e critérios de aceite"
version: "1.1"
date: "2026-10-19"
lang: "pt-BR"
---

# Portal B2B — Especificação completa de UX/UI

**Versão:** 1.1 · **Data:** 19/10/2026 · **Tipo:** documentação de produto e design para prototipação e desenvolvimento web responsivo · **Idioma:** português do Brasil.

> **Natureza do documento:** especificação derivada das sete capturas de tela anexadas pelo solicitante. A marca **[OBSERVADO]** identifica elementos efetivamente presentes nas imagens; **[PROPOSTO]** identifica uma decisão sugerida para viabilizar o produto, ainda não aprovada. **[VALIDAR]** indica uma regra de negócio que depende de confirmação. As imagens são referências estáticas, não prova de que existam telas funcionais ou backend.

## 1. Visão executiva

O **Portal B2B** é uma plataforma empresarial que reúne oferta de produtos, demandas de compra, negociação entre empresas, formação de pedidos, solicitação/cotação de fretes e acompanhamento de entregas. A experiência deve permitir que usuários de empresas diferentes encontrem informações, tomem decisões e acompanhem o ciclo operacional em um único ambiente, sem depender de processos dispersos em planilhas e conversas.

**Promessa de valor:** “Da necessidade de compra à entrega, tudo acompanhado em um só lugar”. A interface observada privilegia um painel administrativo limpo, fundo branco, verde-lima como cor de ação, tipografia escura, navegação lateral e cartões com bastante espaço em branco.

**Objetivos de UX:** (1) tornar o próximo passo de cada operação evidente; (2) dar rastreabilidade ao ciclo demanda → negociação → pedido → frete → entrega; (3) reduzir retrabalho em cadastros e cotações; (4) evidenciar status e prazos; (5) impedir erros com validação contextual; (6) apoiar compradores, fornecedores e transportadoras com interfaces adequadas ao papel.

**Critérios macro de sucesso [PROPOSTO]:** fluxo principal demonstrável sem bloqueios; acessibilidade WCAG 2.2 nível AA nas funcionalidades essenciais; todas as ações com feedback; experiência responsiva em desktop/tablet/mobile; dados apresentados de forma consistente entre páginas; testes automatizados dos principais percursos. Métricas reais de conversão e tempo só poderão ser definidas após pesquisa com usuários.

## 2. Escopo, evidências e premissas

### 2.1 Inventário das sete referências visuais

| Ref. | Imagem | Tela observada | O que comprova |
|---|---|---|---|
| UX-01 | `assets/01-dashboard.png` | Visão geral | Shell, KPIs, fluxo operacional, tabelas, atividades |
| UX-02 | `assets/02-fornecimentos.png` | Fornecimentos | Inventário, filtros, formulário lateral de novo fornecimento |
| UX-03 | `assets/03-nova-demanda.png` | Nova demanda | Wizard, recorrência, formulário, resumo contextual |
| UX-04 | `assets/04-negociacao.png` | Negociação NG-2048 | Comparação de propostas, prazo, contraproposta, seleção |
| UX-05 | `assets/05-pedido.png` | Pedido 4578 | Linha do tempo, itens, fornecedor, entrega, valores |
| UX-06 | `assets/06-fretes.png` | Solicitações de frete | Busca de cargas, listagem, painel lateral de cotação |
| UX-07 | `assets/07-rastreamento.png` | Entrega FR-1084 | Mapa, status, ETA, linha do tempo e documentação |

**Atenção à ordem:** as imagens recebidas traziam a tela de rastreamento antes da de cotações; este documento organiza o fluxo na ordem operacional (cotação → rastreamento).

### 2.2 Incluído nesta especificação

- Arquitetura da informação; jornadas; inventário de telas e navegação; regras de visibilidade por papel.
- Design system inicial: cores, tipografia, espaçamento, componentes, estados, acessibilidade.
- Requisitos funcionais e não funcionais de UX por cada uma das sete telas.
- Padrões transversais: tabelas, formulários, feedback, datas, moedas, responsividade, loading, empty e erro.
- Recomendação de stack **opcional** para implementação web, estrutura de pastas, tipagem e contrato de dados do protótipo.
- Backlog em fases, critérios de aceite e plano de testes.

### 2.3 Fora do escopo inicial [PROPOSTO]

Integrações reais com ERP, bancos, assinatura eletrônica, emissão fiscal, pagamento, roteirização otimizada, telemetria GPS, chat em tempo real e precificação automatizada. Pode-se desenhar pontos de entrada e estados de mock; nenhuma dessas capacidades deve ser apresentada como funcional sem integração homologada. Autenticação, cadastro de empresa, onboarding e recuperação de senha são **telas necessárias para produto real**, porém não aparecem nas referências.

### 2.4 Premissas e limites

- **[OBSERVADO]** Nome exibido da marca: Portal B2B; usuário fictício João Silva; perfis mostrados: Comprador e Transportadora.
- **[OBSERVADO]** Navegação: Visão geral, Produtos, Fornecimentos, Demandas, Negociações, Pedidos, Fretes e Empresas.
- **[PROPOSTO]** Existe um contexto de empresa ativa que determina permissões; cada operação pertence a empresas identificáveis.
- **[VALIDAR]** Quais papéis existem efetivamente, se há multiempresa por pessoa, como funcionam leilão reverso, vigência de propostas, recorrência e documentos.
- **[OBSERVADO]** Os registros, valores, datas, CNPJs e contatos das imagens são dados de exemplo; não convertê-los em informações verificadas de empresas reais.

## 3. Públicos, trabalhos e permissões

### 3.1 Perfis / personas provisórias [PROPOSTO]

**Comprador — analista de suprimentos:** precisa registrar demandas, encontrar fornecedores, comparar preço/frete/prazo, emitir pedidos e verificar entrega. Sucesso = pedido correto, dentro do prazo, com rastreabilidade e sem surpresas.

**Fornecedor — comercial/gestor de estoque:** precisa publicar itens, controlar disponibilidade, responder a solicitações e negociar preços e prazos. Sucesso = propostas relevantes e pedidos viáveis, sem vender estoque indisponível.

**Transportadora — operações/comercial:** precisa encontrar cargas, avaliar origem/destino/peso/datas, enviar cotação e monitorar fretes atribuídos. Sucesso = cotações completas e deslocamento visível.

**Administrador da organização — gestor de acesso:** precisa controlar empresas, usuários, permissões e visão consolidada. Sucesso = segurança e clareza de responsabilidades.

> As personas são hipóteses para design, não resultado de entrevistas. Validar vocabulário e fluxo com ao menos um representante real de cada papel antes de implementação produtiva.

### 3.2 Matriz de visibilidade inicial [PROPOSTO]

| Área/ação | Comprador | Fornecedor | Transportadora | Admin |
|---|---|---|---|---|
| Dashboard | Dados próprios | Dados próprios | Dados próprios | Conforme escopo |
| Produtos (catálogo) | Consultar | Consultar/gerir próprios | Consultar relevantes | Administrar |
| Fornecimentos | Consultar | CRUD próprios | Não padrão | Auditar |
| Demandas | CRUD próprias | Consultar elegíveis | Ver cargas liberadas | Auditar |
| Negociações | Negociar/selecionar | Propor/contrapropor | Apenas fretes atribuídos | Auditar |
| Pedidos | Consultar próprios | Consultar atribuídos | Consultar transporte vinculado | Auditar |
| Fretes | Solicitar/acompanhar | Acompanhar vinculados | Cotar/acompanhar atribuídos | Auditar |
| Empresas | Buscar/consultar | Buscar/consultar | Buscar/consultar | Gerir cadastros |

**Regra importante:** a UI oculta/indisponibiliza ações não autorizadas, mas permissões **sempre** devem ser verificadas no servidor. Não usar botão escondido como controle de segurança. A navegação deve preservar item ativo e nunca expor dados de outra organização por ID no URL.

## 4. Arquitetura da informação (IA)

### 4.1 Mapa de navegação

```text
Portal B2B
├─ Visão geral /dashboard
├─ Produtos /produtos                      [PROPOSTO: listagem/catálogo]
├─ Fornecimentos /fornecimentos
│  ├─ Lista / filtros / paginação
│  └─ Novo/editar fornecimento (painel lateral)
├─ Demandas /demandas                     [PROPOSTO: listagem]
│  └─ /demandas/nova (wizard em 3 etapas)
├─ Negociações /negociacoes               [PROPOSTO: listagem]
│  └─ /negociacoes/:id (propostas/contraproposta/seleção)
├─ Pedidos /pedidos                       [PROPOSTO: listagem]
│  └─ /pedidos/:id (detalhe/histórico/documentos)
├─ Fretes /fretes
│  ├─ /fretes/solicitacoes (cargas/cotação)
│  └─ /fretes/entregas/:id (rastreamento)
├─ Empresas /empresas                     [PROPOSTO: catálogo/perfil]
├─ Notificações /notificacoes             [PROPOSTO]
└─ Minha conta /configuracoes             [PROPOSTO]
```

### 4.2 Hierarquia visual

1. **Shell persistente [OBSERVADO]:** menu lateral esquerdo, cabeçalho superior com pesquisa, notificações e usuário ativo. Ocupa o espaço mínimo que permita reconhecer a área atual.
2. **Contexto da página [OBSERVADO]:** H1, descrição curta, ação primária no canto superior direito; breadcrumbs quando houver profundidade.
3. **Síntese [OBSERVADO]:** cards de KPI e passos operacionais; números grandes, rótulo pequeno, variação contextual.
4. **Área de trabalho [OBSERVADO]:** tabelas e listas em superfície branca com borda delicada; seleção destacada discretamente.
5. **Painel contextual [OBSERVADO]:** formulários laterais para ação sem perder listagem; largura responsiva.
6. **Feedback [PROPOSTO]:** erro inline, alertas, aviso de sucesso, carregamento e confirmação para operações irreversíveis.

### 4.3 Busca e navegação cruzada

**Busca global [PROPOSTO]:** pesquisar produtos, empresas e demandas (texto do placeholder visto nas telas), com resultados separados por tipo, teclado `/` para abrir somente se não interceptar campos, `Esc` para fechar, estado sem resultado, indicadores de permissão. Debounce 250–400 ms; pesquisar via API apenas itens autorizados. Pesquisas de listas são **locais ao contexto da página** e independentes da busca global.

**Links operacionais [PROPOSTO]:** clicar numa negociação abre seu detalhe; num pedido, seu histórico; numa cotação aceita, o transporte; no rastreio, o pedido vinculado. Preservar filtros ao retornar por navegação.

### 4.4 Fluxo macro

```mermaid
flowchart LR
    A[Fornecedor publica fornecimento] --> B[Comprador cria demanda]
    B --> C[Compatibilidade e convite a propostas]
    C --> D[Comparar e negociar]
    D --> E{Fornecedor escolhido?}
    E -- Não --> D
    E -- Sim --> F[Pedido confirmado]
    F --> G[Cotação de frete]
    G --> H[Transportadora selecionada]
    H --> I[Coleta e transporte]
    I --> J[Entrega confirmada]
```

Esse fluxo define uma **proposta de produto**, não um contrato validado. Em especial, o pedido pode estar condicionado a frete e contrato; a ordem real precisa ser confirmada com o professor/equipe.

## 5. Design system — fundamentos

### 5.1 Identidade e direção de arte

**[OBSERVADO]** Estética B2B moderna: muito branco, verde-lima vivo, cinzas frios, ícones lineares, badges de status suaves, cartões com borda fina, cantos pouco arredondados e fonte sans-serif. Não copiar irregularidades dos mockups, manter consistência.

**[PROPOSTO]** Família tipográfica `Inter, system-ui, sans-serif` (fallback: Arial). Logomarca provisória: símbolo verde + “Portal B2B” em semibold. Caso a marca real tenha arquivo vetorial, substituí-lo e preservar seus direitos.

### 5.2 Tokens semânticos de cor (proposta aproximada; não extração exata)

| Token | Valor inicial | Uso |
|---|---|---|
| `color.brand.500` | `#9BE800` | Ação primária com texto preto; ícones ilustrativos |
| `color.brand.600` | `#72B500` | Hover, bordas de destaque |
| `color.brand.050` | `#F3FBE5` | Menu ativo, badge suave, fundo de ícone |
| `color.text.primary` | `#111827` | Corpo principal, títulos |
| `color.text.secondary` | `#667085` | Descrições, metadados |
| `color.surface` | `#FFFFFF` | Base |
| `color.canvas` | `#FAFBFC` | Canvas ligeiramente cinza |
| `color.border` | `#E6E9EE` | Bordas de cartão/input |
| `color.success` | `#168A35` | Feedback positivo com semântica textual |
| `color.warning` | `#A86A00` | Aguardando/alerta |
| `color.info` | `#1474C8` | Informação/em negociação quando apropriado |
| `color.danger` | `#C82E36` | Erro/ação destrutiva |

**Regra crítica:** nunca usar branco sobre o verde-lima do botão principal sem verificar contraste. Texto dos botões de lima deve ser escuro. Contraste mínimo alvo: 4,5:1 para texto comum e 3:1 para texto grande/elementos essenciais não textuais, conforme critérios WCAG aplicáveis. Não depender apenas de cor para status: usar texto e/ou ícone.

### 5.3 Tipografia, escala e espaçamento [PROPOSTO]

| Elemento | Desktop | Mobile | Peso |
|---|---|---|---|
| H1 | 30–32 px / 38 px | 24 px / 32 px | 700 |
| H2/card principal | 20–22 px / 28 px | 18–20 px / 26 px | 650 |
| H3/seção | 16–18 px / 24 px | 16 px / 24 px | 600 |
| Corpo | 14–16 px / 22 px | 14–16 px / 22 px | 400 |
| Rótulo de campo | 13–14 px / 20 px | 14 px / 20 px | 500 |
| Metadados | 12–13 px / 18 px | 12–13 px / 18 px | 400 |
| Valor de KPI | 26–30 px / 36 px | 24–26 px / 32 px | 700 |

**Escala espacial:** 4, 8, 12, 16, 20, 24, 32, 40, 48 e 64 px. Densidade de tabela compacta com altura de linha 52–60 px em desktop; em mobile, preferir cartões de linhas críticas. Inputs de 40–44 px e áreas de toque com alvo de ao menos 24 × 24 CSS px (preferir 40–44 px).

**Bordas:** 1 px neutra; radius 8–12 px para cards, 8 px para inputs, 6–8 px para badges; sombra muito discreta apenas em overlays. Animações 120–240 ms com `prefers-reduced-motion` respeitado.

### 5.4 Grid e layout

- **Desktop ≥ 1280 px:** sidebar 224–240 px, header 60–64 px, área de conteúdo flexível com padding 24–32 px; cards KPI em quatro colunas; conteúdo em proporção aproximada 2:1 quando houver área de detalhe.
- **Tablet 768–1279 px:** sidebar colapsável (72 px ou drawer), cards em duas colunas; tabelas com scroll horizontal **somente** quando indispensável; painel contextual até 420 px.
- **Mobile 320–767 px:** menu via botão/drawer, cards KPI em coluna ou duas em telas largas, listas convertidas em cards, ações fixas inferiores com área segura, formulários full-screen, mapa acima da linha do tempo.
- **Breakpoints:** 640, 768, 1024 e 1280 px sugeridos; ajustar ao conteúdo antes de fixar comportamentos. Evitar largura fixa da tabela que force scroll da página inteira.

### 5.5 Catálogo de componentes reutilizáveis

| Componente | Variantes | Estados/contratos |
|---|---|---|
| `AppShell` | desktop/mobile | sidebar recolhida, foco, sessão expirada |
| `SidebarNav` | ícone+texto, compacta | atual, hover, foco, indisponível |
| `PageHeader` | com/sem ação | título H1, subtítulo, breadcrumb |
| `StatCard` | compacto/detalhado | valor, variação, indicador, loading |
| `StatusBadge` | sucesso/atenção/info/neutro/erro | texto sempre visível |
| `ProgressTimeline` | horizontal/vertical | concluído, atual, futuro, bloqueado |
| `DataTable` | listagem, resumo | ordenação, filtros, paginação, empty |
| `SearchField` | global/contextual | debounce, clear, atalhos, erros |
| `FilterBar` | chips, selects | reset, filtros ativos, URL state |
| `SidePanel` | create/edit/detail | fechar, salvar rascunho, confirmação |
| `StepperForm` | 3 etapas | current, completed, bloqueado, review |
| `MoneyInput` | pt-BR | min, máscara display, número canônico |
| `QuantityInput` | unidade/tonelada | positivo, casas e unidade, validação |
| `DatePicker` | única/intervalo | min, timezone, calendário teclado |
| `ConfirmationDialog` | padrão/perigoso | confirmação explícita, foco |
| `Toast/Alert` | sucesso/erro/aviso | mensagem acionável e legível |
| `ProposalCard` | recomendada/normal/expirada | preço, prazo, frete, validade, ações |
| `RouteMap` | ativo/indisponível | rota, legenda, ETA e fallback textual |
| `DocumentList` | download/previsualização | nome, formato, acesso, loading |

### 5.6 Interações globais

- Todas as ações disparam resultado visível: estado carregando no botão, toast após sucesso, mensagem inline após falha.
- **Salvar rascunho [PROPOSTO]** para formularios extensos; ao tentar sair com alterações não salvas, perguntar se deseja descartar ou continuar.
- Todo `Dialog`, `Drawer`, `Popover` e `Menu` fecha com `Esc` quando apropriado, recebe foco inicial e devolve foco ao gatilho ao fechar.
- Em tabelas, navegação por teclado para ações; linhas não devem virar controles clicáveis ambíguos quando contiverem botões internos.
- Datas, valores e pesos têm formatação local `pt-BR`. IDs não são quebrados; exibir ícone copiar se necessário.

## 6. UX-01 — Dashboard / Visão geral

![Referência — Dashboard](assets/01-dashboard.png)

**[OBSERVADO]** Sidebar “Visão geral” ativa; cabeçalho com busca, notificações e perfil; H1 “Visão geral” e descrição; botão “Nova demanda”; quatro KPIs; bloco “Fluxo operacional”; tabelas de negociações recentes e cotações de frete; atividade recente.

### 6.1 Finalidade e usuário

**Finalidade:** dar um retrato do andamento das operações e acesso direto ao próximo passo. **Público primário:** comprador (o mockup explicita esse papel). **[PROPOSTO]** Ajustar widgets para fornecedor e transportadora, não apresentar KPIs sem contexto de permissão.

### 6.2 Estrutura e conteúdo

1. **PageHeader:** título, subtítulo, CTA “Nova demanda” → `/demandas/nova`.
2. **KPI Demanda ativas:** 12, variação +20%; **Negociações abertas:** 8, +14%; **Pedidos em andamento:** 15, +7%; **Cotações de frete:** 6, +50%. Esses números são fixtures.
3. **Fluxo operacional:** três macroetapas: Demanda (Concluído), Negociação (Em andamento), Pedido e entrega (Pendente). A escala temporal e o agrupamento são conceituais; não confundir com status de um pedido específico.
4. **Negociações recentes:** Produto/Serviço, Tipo, Fornecedor, Valor, Status, Atualizado em e menu de ações. Exemplos: soja em grão, fertilizante NPK, milho, serviço de transporte, farelo de soja.
5. **Cotações de frete:** Origem, Destino, Carga, Menor valor, Status e ações; exemplo rota Sorriso–Santos.
6. **Atividade recente:** mensagens curtas e tempo relativo (há 2h, 4h, 6h, 1 dia).

### 6.3 Comportamento [PROPOSTO]

- KPI clicável → lista filtrada relacionada; valor exibido e total da lista devem concordar. Se a métrica não permitir detalhamento, não simulá-la como link.
- “Ver todas as operações” → visão consolidada filtrável por status/data; widget dá somente amostra.
- “Ver todas” em Negociações → `/negociacoes`; em Fretes → `/fretes/solicitacoes` ou listagem de cotações da organização.
- Cada linha possui menu de ações apropriadas (“Abrir”, “Copiar ID”, etc.) e o texto do status.
- Atividades com navegação semântica, mas apenas quando houver objeto vinculado.
- Exibir período de referência dos KPIs e descrição da comparação (“em relação ao mês anterior”); não exibir percentuais de crescimento sem base comparável.
- **Empty:** “Ainda não há demandas ativas” + CTA. **Erro:** “Não foi possível carregar a visão geral” + Tentar novamente. **Loading:** skeleton mantendo dimensões.

### 6.4 Critérios de aceite

- D01: CTA abre o wizard de nova demanda.
- D02: cada status aparece com texto e cor consistente em lista e detalhe.
- D03: usuário não vê operação de outra empresa.
- D04: KPI e tabela representam mesmo escopo/intervalo; comparação usa dados válidos.
- D05: layouts 375, 768, 1280 e 1536 px sem clipping.

## 7. UX-02 — Gestão de Fornecimentos

![Referência — Fornecimentos](assets/02-fornecimentos.png)

**[OBSERVADO]** H1 “Fornecimentos”, CTA “Novo fornecimento”; quatro KPIs (28 ofertas, 12.450 t de estoque, 6 em negociação, 3 com baixo estoque), tabela “Meus fornecimentos (8)” com busca, filtros por categoria/status e painel lateral “Novo fornecimento”.

### 7.1 Objetivo e permissões

Permitir que fornecedor publique produtos disponíveis e monitore disponibilidade. **[PROPOSTO]** Ação de publicar disponível somente à organização com permissão de fornecedor; comprador pode ver catálogo e detalhes, mas não editar estoque alheio.

### 7.2 Tabela e ordenação

Colunas observadas: Produto, Categoria, Origem, Quantidade, Preço unitário, Status, Atualizado em, Ações. Exemplos: Soja em grão, Milho, Fertilizante NPK, Farelo de soja, Ureia, Trigo em grão, Óleo de soja, Semente de milho.

**[PROPOSTO]** Busca por nome, SKU/categoria/origem; filtros “Todas as categorias” e “Todos os status”; ordenação por atualizado, nome, quantidade e preço, com indicador de direção; paginação após 10/20/50 itens. O contador “Meus fornecimentos (8)” refere-se ao total não filtrado; mostrar `8 resultados` e `X filtrados` conforme consulta. Linhas não podem mostrar “ativo” com quantidade zero sem regra justificada.

### 7.3 Painel lateral “Novo fornecimento”

Campos **[OBSERVADO]**: Produto*, Quantidade*, Unidade*, Preço unitário (R$)*, Origem*; CTA “Publicar fornecimento” e botão Fechar. Exemplo de rascunho: Soja em grão, quantidade 2.000, tonelada, R$ 150,00, origem Sorriso–MT.

**Regras propostas:**

| Campo | Tipo | Validação | Erro legível |
|---|---|---|---|
| Produto | autocomplete/catálogo | obrigatório e elegível | “Selecione um produto.” |
| Quantidade | decimal locale | `> 0`, até 3 casas conforme unidade | “Informe quantidade maior que zero.” |
| Unidade | select | uma unidade compatível com produto | “Selecione uma unidade.” |
| Preço unitário | moeda BRL | `> 0`, no máximo 2 casas | “Informe um preço válido.” |
| Origem | cidade/UF | obrigatório | “Informe a cidade e o estado de origem.” |

- Ao abrir: foco no título ou primeiro campo com label correto; manter listagem por trás sem modificá-la.
- Ao publicar: validar inline, desabilitar duplo envio, mostrar loading; em sucesso, fechar e atualizar lista/KPIs, avisar “Fornecimento publicado”.
- Se falhar API: manter dados preenchidos; mensagem com causa recuperável e “Tentar novamente”.
- Se tentar fechar com alterações: oferecer “Descartar alterações” e “Continuar editando”.
- **[VALIDAR]** Regra de estoque reservado, publicação pendente de revisão, preço por tonelada ou por outra unidade, edição/desativação, prazos e impostos.

### 7.4 Estados e aceite

Estados: `ativo`, `em_negociacao`, `pausado`, `esgotado`, `rascunho`, `arquivado` (os três últimos são propostos). Low stock é um **alerta derivado** por limiar configurável, não um status exclusivo. **Aceite:** F01 filtro combina corretamente categoria+status; F02 formulário bloqueia inválidos; F03 persistência atualiza lista; F04 valores no detalhe mantêm unidade; F05 permissão aplicada em ações; F06 confirmação de abandono evita perda acidental.

## 8. UX-03 — Criar Demanda

![Referência — Nova demanda](assets/03-nova-demanda.png)

**[OBSERVADO]** Título “Nova demanda”; stepper com “1 Informações”, “2 Recorrência”, “3 Revisão”; painel de informações à esquerda; resumo dinâmico à direita; opções “Demanda única” e “Demanda recorrente”; campos específicos de recorrência, botões “Salvar rascunho” e “Continuar”.

### 8.1 Meta

Registrar uma necessidade de compra de forma guiada, evitando omissão de quantidade, prazo e destino. O wizard deve tornar explícita a diferença entre solicitação pontual e programa de entregas periódicas.

### 8.2 Etapas sugeridas

**Etapa 1 — Informações:** Produto/serviço, Quantidade, Unidade, Local de entrega, Data necessária, Tipo de demanda. Se “única”, avançar diretamente à revisão ou mostrar etapa 2 como “Agendamento” ignorável; se “recorrente”, etapa 2 solicita frequência e data final. **Nota de UX:** a imagem mostra campos de recorrência já na etapa 1, mas o stepper reserva etapa 2 para recorrência; decidir uma única distribuição coerente, evitando pedir o mesmo dado duas vezes. **Recomendação:** mover configuração específica para etapa 2 e mostrar resumo na etapa 1.

**Etapa 2 — Recorrência (somente se recorrente):** Frequência (`semanal`, `quinzenal`, `mensal`, outra aprovada), início, data final ou número de ocorrências; exibir prévia das datas previstas e quantidade total acumulada. Definir se “quantidade” é **por ocorrência** ou **total do período** e deixar isso escrito.

**Etapa 3 — Revisão:** resumo completo, custo estimado apenas se houver fonte real, declaração de condições, edição por seção e CTA “Publicar demanda”. Pedido de confirmação somente quando publicação possuir efeito irreversível.

### 8.3 Matriz de campos/validação

| Campo | Obrigatório | Regra sugerida |
|---|---|---|
| Produto ou serviço | Sim | escolher do catálogo ou cadastrar categoria mediante regra |
| Quantidade | Sim | decimal positivo, unidade coerente |
| Unidade | Sim | t, kg, un etc. conforme item |
| Local de entrega | Sim | cidade/UF; endereço completo posterior se exigido |
| Data necessária | Sim | data de hoje ou posterior; considerar fuso local do negócio |
| Tipo | Sim | única ou recorrente, exclusivas |
| Frequência | Se recorrente | opção suportada pela API |
| Data final | Se recorrente | maior/igual ao início; não anterior à entrega inicial |
| Observações | Não [PROPOSTO] | tamanho máximo configurado; nunca inserir HTML não sanitizado |

### 8.4 Resumo lateral

**[OBSERVADO]** Produto/serviço, Quantidade, Unidade, Local de entrega, Data necessária e dados de recorrência; inicialmente alguns campos mostram traço. **[PROPOSTO]** Atualização imediata por estado do formulário e texto acessível. Placeholder “Não informado” é mais explícito do que um traço isolado. Após publicar, exibir ID da demanda e opção “Ver demanda”.

### 8.5 Erros e navegação

- Validar ao sair do campo (blur) e ao avançar; mover foco ao primeiro erro e oferecer resumo de erro quando necessário.
- Animações curtas entre etapas; botão “Voltar” preserva dados; etapa futura não abre se campos anteriores inválidos.
- Rascunho salva conteúdo parcial com versão; se houver conflito, comunicar “Atualizado em outro dispositivo” e oferecer recuperação.
- Campos escondidos da demanda única não podem ficar marcados como requeridos no schema.
- **[VALIDAR]** Quem recebe a demanda, critério de compatibilidade, se proposta é aberta/convite, prazos e modo de negociação.

### 8.6 Aceite

DM01: demanda única não exige recorrência. DM02: recorrente exige frequência + fim. DM03: revisões exibem exatamente os dados digitados. DM04: rascunho reabre sem perda. DM05: publicação retorna feedback com ID. DM06: tabulação e leitores de tela anunciam passos e erros.

## 9. UX-04 — Negociação e propostas

![Referência — Negociação](assets/04-negociacao.png)

**[OBSERVADO]** “Negociação #NG-2048”, descrição comparativa, contador regressivo “Encerra em 02h 18min”, progresso com etapas “Demanda publicada”, “Propostas recebidas” e “Fornecedor selecionado”; três propostas; destaque de “Melhor custo-benefício”; painel lateral de resumo; CTA “Enviar contraproposta” e “Selecionar fornecedor”.

### 9.1 Objetivo

Possibilitar comparação justa, consciente e rastreável de propostas de fornecimento. **[OBSERVADO]** Informações de cada proposta: fornecedor, nota/avaliações, selo verificado, validade, preço total, preço unitário, prazo de entrega, origem e condição de frete (CIF/FOB).

### 9.2 Modelo de comparação [PROPOSTO]

- Ordenação inicial por **menor valor total comparável**; permitir “Menor preço”, “Menor prazo”, “Melhor avaliação” e “Mais recente”.
- Comparar custo posto no destino quando dados CIF/FOB permitirem. **Não** destacar “melhor custo-benefício” automaticamente sem critério explícito. Se custo de frete estiver ausente, apresentar “Frete a combinar” e não inferir valor.
- Permitir selecionar até 3 propostas para comparação em tabela por critérios equivalentes; oferecer explicação de diferenças entre prazo, preço e frete.
- Selos “Fornecedor verificado” exigem regra de verificação documentada. Avaliações são demonstrativas até existir origem confiável.
- Ao mudar ordenação, preservar foco e anunciar nova ordem para tecnologia assistiva.

### 9.3 Seleção e contraproposta

**Selecionar fornecedor [PROPOSTO]:** habilitado apenas quando proposta válida, período aberto, permissão suficiente e nenhuma seleção concorrente irreversível. Exibir diálogo: fornecedor, total, prazos, frete, aviso sobre criação do pedido e “Confirmar seleção”. Enviar com idempotency key; tratar conflito (outra pessoa selecionou antes) com atualização e explicação, nunca criar pedido duplicado.

**Enviar contraproposta [PROPOSTO]:** abrir modal com valor proposto, prazo, mensagem; indicar destinatário, não permitir envio após expiração; mostrar histórico das rodadas e status “Aguardando resposta”. **[VALIDAR]** Quais campos são negociáveis e se contraproposta substitui proposta anterior.

### 9.4 Contagem regressiva e urgência

Tempo de encerramento deve derivar de `expiresAt` emitido pelo servidor; recalcular com offset de relógio ao retomar aba. Quando expirar: desabilitar ações e explicar “Prazo de negociação encerrado”; não manter botão operante enquanto o contador mostra zero. Contador não pode ser a única forma de compreender prazo: exibir data/hora absoluta com fuso. Animação não deve induzir pressão desnecessária.

### 9.5 Resumo lateral e estados

**[OBSERVADO]** Exemplo de demanda: soja em grão, 500 t, destino Goiânia–GO, entrega desejada 20/04/2025, modalidade leilão reverso, descrição. **Estados propostos:** `aberta`, `recebendo_propostas`, `em_negociacao`, `fornecedor_selecionado`, `encerrada`, `cancelada`. **Aceite:** NG01 filtros ordenam corretamente; NG02 status e disponibilidade das ações respeitam expiração; NG03 escolha exige confirmação e é única; NG04 custos CIF/FOB não são comparados de forma enganosa; NG05 historização registra autor, hora e alterações.

## 10. UX-05 — Pedido e acompanhamento

![Referência — Pedido](assets/05-pedido.png)

**[OBSERVADO]** Pedido #4578 “Em andamento”, botões “Baixar pedido” e “Falar com fornecedor”, linha horizontal com Pedido criado → Confirmado → Preparação → Em transporte → Entregue; tabela com itens, contatos do fornecedor, bloco de entrega, histórico e resumo financeiro.

### 10.1 Finalidade

Oferecer visão completa e auditável do que foi comprado, com quem, quanto, quando e qual a próxima etapa. Perfis comprador/fornecedor veem detalhes diferentes conforme autorização; transportadora acessa somente dados de transporte a ela atribuídos.

### 10.2 Conteúdo da tela

**Topo:** ID, status, ações e eventos datados. **Itens:** produto, descrição/unidade, quantidade, preço unitário e total; exemplo com soja, fertilizante, milho e serviço de transporte. **Fornecedor:** razão social, CNPJ ilustrativo, contato, telefone e e-mail. **Entrega:** endereço, previsão, transportadora e código de rastreio. **Histórico:** eventos cronológicos com horário e descrição. **Resumo financeiro:** subtotal de produtos R$ 126.780,00, frete R$ 8.200,00, total R$ 134.980,00 (valores observados no mockup).

### 10.3 Regras propostas

- Timeline reflete eventos de backend; “entregue” só após confirmação autorizada e auditada. Passos ausentes não devem ser marcados por inferência.
- “Falar com fornecedor” abre canal existente e autorizado; **não** sugerir chat interno implementado se não houver backend.
- “Baixar pedido” gera documento em PDF ou abre documento já gerado; sucesso só após arquivo disponível. O documento deve indicar código, data, itens, totais e dados autorizados.
- Máscaras de CNPJ/telefone e links com semântica adequada; dados fictícios não devem ser enviados a contatos reais.
- Exibir diferença entre data prometida, estimativa e hora real; não confundir previsão com confirmação.
- Cálculo financeiro: `totalPedido = soma(qtd * precoUnitario) + frete + taxas - descontos` **somente** com precisão decimal e regra fiscal definida. Não somar frete duas vezes se já estiver em linhas de serviço.
- **[VALIDAR]** Política de cancelamento, devolução, impostos, unidades, pagamento, comprovante e atualização de dados do fornecedor.

### 10.4 Estados e aceite

Estados possíveis: `criado`, `confirmado`, `em_preparacao`, `em_transporte`, `entregue`, `cancelado`, `disputa` (os dois últimos propostos). **Aceite:** PD01 todos os valores reconciliam; PD02 histórico ordenado com timezone; PD03 ação de PDF disponível/erro tratado; PD04 telefone e e-mail só quando autorizados; PD05 rastreio aponta frete correto.

## 11. UX-06 — Solicitações e cotação de frete

![Referência — Solicitações de frete](assets/06-fretes.png)

**[OBSERVADO]** Página “Solicitações de frete”, filtros Origem, Destino, Tipo de carga, Data de coleta e botão “Buscar cargas”. Tabela com 12 cargas disponíveis, incluindo rota/peso/coleta/prazo/status; painel lateral “Enviar cotação” com detalhes da carga, Valor do frete, Prazo estimado, Validade da proposta e Observações; botão “Enviar cotação”. Perfil no header: Transportadora.

### 11.1 Objetivo e jornada

Transportadora encontra fretes elegíveis, avalia capacidade e apresenta valor/prazo. A cotação deve evitar ambiguidade de unidade/prazo e impedir proposta para carga já encerrada.

**Jornada:** abrir Solicitações → definir filtros → examinar cargas → escolher carga → ler resumo (origem, destino, peso, datas) → informar valor e prazo → revisar → enviar → obter protocolo e ver status.

### 11.2 Filtros e tabela

- **[OBSERVADO]** Filtros superiores por origem/destino/tipo/data. Status nas linhas: “Aceitando cotações”.
- **[PROPOSTO]** Combinação AND de filtros; limpar filtros individualmente; manter filtros na URL; ordenar coleta mais recente, prazo ou peso; seleção de linha destaca item selecionado e popula painel; no mobile abrir página de detalhe.
- Datas de coleta/entrega devem ser claras; “Prazo estimado” em formulário pode significar dias ou data: **preferir data/hora de entrega** ou deixar campo explicitamente “Prazo em dias”.
- Unidade de peso: toneladas na lista, armazenar unidade padrão no domínio ou converter com precisão. Não usar `kg` e `t` sem legenda.

### 11.3 Formulário de cotação

| Campo | Regra proposta |
|---|---|
| Carga selecionada | obrigatória e em status aceitável |
| Valor do frete (R$)* | decimal positivo, 2 casas, esclarecer impostos/pedágios |
| Prazo estimado* | data ≥ coleta ou dias positivos, conforme regra escolhida |
| Validade da proposta* | não anterior a hoje e ao momento de envio |
| Observações | opcional, limite 500 caracteres (observado contador 0/500) |

- Painel à direita pode fechar; ao reabrir deve esclarecer se rascunho ainda existe.
- CTA indica carregamento/erro/sucesso; impedir múltiplo envio; tratar cotação vencida por concorrência.
- **[VALIDAR]** Se transportadora pode editar proposta depois de enviada; como o comprador aceita o preço; regulamentação do transporte, tipo de caminhão, seguro, pedágio, RNTRC/documentos.

### 11.4 Aceite

FR01 filtro combina sem inconsistência e mantém seleção. FR02 sem carga selecionada a cotação não é enviada. FR03 prazo incompatível com coleta gera erro claro. FR04 sucesso registra protocolo. FR05 dados do painel e linha são a mesma carga. FR06 filtros funcionam pelo teclado. FR07 usuário sem perfil autorizado não envia cotação.

## 12. UX-07 — Rastreamento de entrega

![Referência — Rastreamento](assets/07-rastreamento.png)

**[OBSERVADO]** Entrega #FR-1084, status “Em transporte”, indicador circular 68%, previsão de chegada “26 set, 14:30”, transportadora TransLog Ltda., veículo ABC-1D23; mapa Sorriso–MT → Santos–SP com trajeto percorrido/restante, marcador de veículo; linha do tempo; cartões Dados da carga, Motorista e veículo, Documentos.

### 12.1 Objetivo

Responder rapidamente “onde está a carga, o que aconteceu e quando chega?”, com evidência temporal e sem prometer tempo real sem conexão de telemetria. A mesma tela deve continuar útil quando o mapa, GPS ou rede estiverem indisponíveis.

### 12.2 Hierarquia de informação

1. **Resumo superior:** status, percentual de progresso, ETA (data, hora, fuso), transportadora, placa/veículo.
2. **Mapa:** origem, destino, rota prevista, rota percorrida, posição mais recente, legenda e horário “Última atualização às HH:mm”.
3. **Linha do tempo:** coleta, em trânsito, parada, revisão de previsão, entrega confirmada; eventos por ordem cronológica.
4. **Detalhes:** carga, peso, valor, datas, contato autorizado do motorista/transportadora, anexos (CT-e, romaneio, nota fiscal, comprovante).
5. **Ações:** “Reportar ocorrência” e menu de ações condicionais; “Ver em mapa ampliado”.

### 12.3 Regras importantes [PROPOSTO]

- **Progresso:** separar `percentualDeRota` (ex. 68% da distância) de `etapasConcluidas` (ex. 4 de 5 etapas). A referência mostra “68%” e “4 de 5 etapas” simultaneamente; não derivar um do outro. Exibir rótulo explícito para cada indicador.
- **Posição:** mostrar marcador e hora da última leitura; se desatualizada, badge “Posição desatualizada há X h”, sem afirmar veículo parado. Em modo de demonstração, aviso “Dados simulados”.
- **ETA:** exibir data absoluta e texto relativo condicional, gerado a partir da mesma fonte; “Em 2 dias” só enquanto coerente com data de hoje.
- **Mapa:** usar geocodificação e rota fornecidas por serviço licenciado; não inventar rota ou traçar linha reta como rota real. Se faltarem tiles/sem WebGL, mostrar origens/destino e linha do tempo textual.
- **Contato do motorista:** dados pessoais protegidos, visíveis apenas a usuários autorizados, não indexados ou expostos na URL; usar links `tel:` com confirmação quando adequado.
- **Documentos:** cada anexo exige verificação de permissão e URL temporária autorizada; downloads com estados de erro; não confiar na extensão.
- **Ocorrência:** formulário com tipo, descrição, data, anexos e protocolo, com permissões; estados propostos `aberta`, `em_analise`, `resolvida`.
- **Entrega concluída:** exigir evento de confirmação confiável e atualização de status; não aceitar “entregue” apenas por posição aproximada ao destino.

### 12.4 Casos críticos

- Sem GPS: “Localização indisponível no momento”; manter status e último evento.
- Sem mapa: lista de origem/destino + link de detalhes; nunca tela em branco.
- ETA atrasada: badge “Previsão revisada”, motivo se conhecido; exibir antiga apenas se for relevante à auditoria.
- Veículo alterado: rastreabilidade no histórico; não trocar sem evento.
- Entrega com ocorrência: exibir status da ocorrência e próximos passos sem esconder timeline.

### 12.5 Aceite

RT01 percentuais possuem definição consistente; RT02 localização mostra hora e fonte; RT03 mapa possui alternativa textual completa; RT04 arquivos somente autorizados; RT05 alterações de ETA são registradas; RT06 interface sem rede apresenta último estado explicitamente como desatualizado, sem fingir atualidade.

## 13. Páginas complementares necessárias [PROPOSTO]

As sete referências cobrem o núcleo operacional, mas **não** todo o produto. Para transformar as capturas em um software navegável, planejar as seguintes telas antes de declarar o fluxo completo:

| ID | Rota | Função mínima | Prioridade |
|---|---|---|---|
| C-01 | `/login` | entrar, recuperar acesso, escolher organização | P1 para produto real; mock em demo |
| C-02 | `/produtos` | catálogo de produtos/categorias e detalhes | P1 |
| C-03 | `/demandas` | histórico e filtros de demandas criadas | P1 |
| C-04 | `/demandas/:id` | dados, propostas e progresso de demanda | P1 |
| C-05 | `/negociacoes` | listagem por estágio/prazo | P1 |
| C-06 | `/pedidos` | lista com filtros e entrada para pedido | P1 |
| C-07 | `/fretes` | hub com solicitados, cotados, aceitos e entregas | P1 |
| C-08 | `/empresas` | perfis públicos de parceiros/fornecedores | P2 |
| C-09 | `/notificacoes` | central de notificações e preferências | P2 |
| C-10 | `/configuracoes` | usuário, organização, privacidade | P2 |
| C-11 | `/sem-acesso` e `/*` | acesso negado e página não encontrada | P1 |

Para protótipo visual, C-01 pode ser substituída por um **seletor de perfil demonstrativo** claramente identificado; jamais usar esse seletor como autenticação de produção.

## 14. Jornadas ponta a ponta e histórias de usuário

### 14.1 Jornada A — Comprador (principal)

**Cenário:** precisa adquirir 500 t de soja com entrega em Goiânia.

1. Entra como comprador e vê operações recentes no dashboard.
2. Clica “Nova demanda”; escolhe produto, quantidade, unidade, cidade e data.
3. Escolhe única ou recorrente, revisa e publica.
4. Recebe propostas; abre negociação, avalia preço total, prazo, reputação e frete.
5. Faz contraproposta ou seleciona fornecedor com confirmação.
6. Acompanha pedido gerado e preparação.
7. Contrata ou acompanha frete, verifica localização e previsão de chegada.
8. Confirma recebimento quando permitido e consulta documentos/histórico.

**Riscos:** informações duplicadas, comparação indevida CIF/FOB, seleção acidental, rastreio defasado. **Mitigações:** resumo, confirmação, comparador, fonte/horário de atualização.

### 14.2 Jornada B — Fornecedor

1. Acessa aba Fornecimentos e verifica estoque e ofertas.
2. Abre “Novo fornecimento”, informa quantidade/preço/origem e publica.
3. Recebe correspondências com demandas aplicáveis.
4. Examina negociação, envia proposta e responde contraproposta.
5. Confirma pedido e registra eventos de preparação.
6. Acompanha expedição e conclusão.

**[VALIDAR]** A imagem não mostra a tela de enviar proposta pelo fornecedor; essa interação deverá ser projetada como complemento, não presumida pronta.

### 14.3 Jornada C — Transportadora

1. Abre Solicitações de frete como Transportadora.
2. Filtra cargas por origem, destino, data e tipo.
3. Seleciona carga e verifica detalhes.
4. Preenche valor, prazo e validade; envia cotação.
5. Recebe status de aceitação, agenda coleta e acompanha operação.
6. Registra ocorrência, prova de entrega e documentação quando permitido.

**[VALIDAR]** Quais eventos são automáticos (GPS/ERP) e quais a transportadora registra manualmente.

### 14.4 Histórias de usuário com aceite abreviado

| ID | História | Condição de pronto |
|---|---|---|
| US-01 | Como comprador, quero iniciar demanda pelo dashboard. | CTA e wizard integrados |
| US-02 | Como comprador, quero visualizar minhas operações por status. | KPIs clicáveis e filtros coerentes |
| US-03 | Como fornecedor, quero publicar oferta com preço, quantidade e origem. | Validação e feedback persistentes |
| US-04 | Como fornecedor, quero localizar rapidamente uma oferta. | Busca/filtros combináveis |
| US-05 | Como comprador, quero guardar rascunho da demanda. | Recuperação sem perda de dados |
| US-06 | Como comprador, quero registrar demanda recorrente. | Frequência e datas consistentes |
| US-07 | Como comprador, quero comparar propostas de forma justa. | Custo final e condição CIF/FOB explicados |
| US-08 | Como comprador, quero escolher um fornecedor sem engano. | Confirmação e prevenção de duplicata |
| US-09 | Como comprador, quero ver itens e total do pedido. | Totais exatos e origem verificável |
| US-10 | Como transportadora, quero pesquisar cargas por rota/data. | Filtros eficazes e estados claros |
| US-11 | Como transportadora, quero enviar uma cotação. | Campos válidos, protocolo, sem duplo envio |
| US-12 | Como cliente, quero entender situação e ETA da entrega. | Data/fuso/fonte e fallback textual |
| US-13 | Como usuário, quero recuperar-me de erros de rede. | Retry seguro e dados preservados |
| US-14 | Como usuário de teclado, quero completar fluxos. | Foco visível e navegação completa |
| US-15 | Como administrador, quero proteger dados por empresa. | Autorização server-side, sem vazamento |

## 15. Estados globais, feedback, exceções e microcopy

### 15.1 Estados por bloco de dados

| Estado | Exibição | Ação permitida |
|---|---|---|
| `idle` | UI estável | controles ativos |
| `loading` | skeleton no conteúdo, sem jump | só ações independentes |
| `empty` | ilustração opcional, texto específico | criar ou limpar filtros |
| `success` | conteúdo novo + confirmação discreta | próximo passo claro |
| `error` | explicação objetiva sem culpar usuário | tentar novamente, voltar |
| `forbidden` | “Você não tem acesso a esta operação” | retornar |
| `expired` | status e prazo explícitos | consulta, sem mutação |
| `offline` | última atualização e o que é apenas cache | consultar dados cacheados se permitido |
| `conflict` | “Este registro mudou; atualize para continuar” | recarregar ou comparar alterações |

### 15.2 Redação recomendada

- Formulário inválido: **“Revise os campos destacados para continuar.”**
- Erro em preço: **“Informe um valor maior que zero.”**
- Erro em data: **“A data final deve ser posterior à data inicial.”**
- Operação duplicada: **“Essa operação já foi concluída. Atualizamos as informações.”**
- Proposta vencida: **“O prazo para enviar esta proposta terminou.”**
- Sem resultados: **“Nenhuma carga corresponde aos filtros selecionados.”** + “Limpar filtros”.
- Posição antiga: **“Última posição recebida há 3 horas.”**
- Sem acesso: **“Você não tem permissão para visualizar este item.”**
- Sucesso: **“Cotação enviada. Protocolo #XXXX.”**

**Princípios de texto:** voz clara e objetiva; frases curtas; unidades visíveis; rótulos consistentes; evitar “Oops!” e promessas que não podem ser verificadas. Nunca mostrar mensagens técnicas brutas (stack trace, SQL, token) no UI.

### 15.3 Notificações e atividades [PROPOSTO]

Tipos: proposta recebida, cotação aceita/recusada, pedido confirmado, status de entrega alterado, ocorrência registrada, documento disponível, prazo prestes a encerrar. Eventos devem conter `id`, `type`, `entityId`, `createdAt`, `readAt` e `actionUrl` validada. Contador de notificações não deve incluir itens invisíveis ao usuário.

## 16. Responsividade detalhada por tela

| Tela | Desktop | Tablet | Mobile |
|---|---|---|---|
| Dashboard | 4 KPIs; negociação + frete em colunas | 2 KPIs por linha; widgets empilhados | KPIs em 1–2 colunas; tabelas como cards |
| Fornecimentos | tabela + drawer de edição à direita | tabela com colunas reduzidas | cards; edição em tela cheia |
| Nova demanda | formulário 2/3 + resumo 1/3 | resumo sob formulário/colapsável | uma coluna; resumo na revisão |
| Negociação | lista 2/3 + resumo 1/3 | resumo abaixo ou drawer | propostas em cards verticais; CTA visível |
| Pedido | grid 2/3 + 1/3; timeline horizontal | seções empilhadas | timeline vertical, itens em cards |
| Solicitações frete | tabela + drawer de cotação | painel sobreposto | filtros colapsáveis; cotação full-screen |
| Rastreamento | mapa 2/3 + timeline 1/3 | mapa acima da timeline | mapa 280–360 px; texto alternativo e eventos |

**Regras de overflow:** nunca cortar valor monetário; definir `min-width: 0` em filhos flex; expandir card em vez de truncar datas críticas; títulos de tabela podem abreviar visualmente mas preservam label acessível. Manter ações primárias próximas ao conteúdo que confirmam.

## 17. Acessibilidade e usabilidade

**Referência:** WCAG 2.2 nível AA como meta inicial; cumprimento precisa ser verificado em interface final, não inferido dos screenshots. Fonte: https://www.w3.org/TR/WCAG22/.

- **Contraste:** ≥ 4,5:1 texto normal e ≥ 3:1 texto grande; campos, foco, bordas críticas e ícones funcionais com contraste adequado.
- **Teclado:** todos os botões, menus, stepper, filtros, calendários, ordenação e downloads acionáveis sem mouse. Ordem do foco segue estrutura visual. Indicador de foco visível e não recortado.
- **Semântica:** único H1 por página; landmarks `header`, `nav`, `main`; tabelas com `caption`, `th`, cabeçalhos com escopo; links para navegar e botões para agir.
- **Formulários:** `label` conectado a input; `required` comunicado; erro com `aria-describedby`; mensagens de sucesso adequadas a `aria-live` sem spam.
- **Overlays:** foco aprisionado em modal real; fechamento com `Esc` seguro; restauro do foco; título e descrição do painel anunciados.
- **Mapas:** acompanhar informação geográfica por lista textual, horário da última leitura e status; funcionalidade não depende de cores ou hover.
- **Animações:** respeitar `prefers-reduced-motion`; evitar contadores/alterações que pisquem sem necessidade.
- **Zoom:** usabilidade até zoom de 200% e reflow 320 CSS px, sem perda de informação/funcionalidade essencial.
- **Idioma e formatos:** `<html lang="pt-BR">`; números/datas em formato brasileiro, com semântica por trás. Não usar somente placeholder como label.
- **Tamanho de alvo:** satisfazer WCAG 2.2 Target Size (Minimum) quando aplicável; alvos de 40–44 px recomendados em dispositivos touch.

**Checklist de validação:** axe-core, navegação manual por teclado, leitura com NVDA/VoiceOver/TalkBack, teste de contraste e teste de zoom/reflow. Um resultado automático “sem violações” não garante acessibilidade completa.

## 18. Modelo de dados conceitual para UX (não é schema final do backend)

A implementação deve distinguir **fixture** de dado persistido real e centralizar tipos, formatos e status.

| Entidade | Campos visíveis recomendados | Relacionamentos |
|---|---|---|
| `Organization` | id, name, role, verificationStatus | usuários, propostas |
| `User` | id, displayName, organizationId, permissions | notificações, autor de evento |
| `Product` | id, name, category, units | fornecimentos, itens |
| `Supply` | id, productId, quantity, unit, unitPrice, origin, status | fornecedor |
| `Demand` | id, productId, quantity, unit, destination, neededAt, recurrence, status | comprador, negociação |
| `Negotiation` | id, demandId, status, expiresAt, mode | propostas |
| `Proposal` | id, negotiationId, supplierId, unitPrice, total, deliveryDays, freightTerms, expiresAt | negociação |
| `Order` | id, buyerId, supplierId, items, subtotal, freightTotal, grandTotal, status | demanda, frete |
| `FreightRequest` | id, orderId, origin, destination, weight, pickupAt, expectedDeliveryAt, status | cotações |
| `FreightQuote` | id, requestId, carrierId, amount, expectedDeliveryAt, expiresAt, status | carga |
| `Shipment` | id, orderId, freightRequestId, carrierId, vehicle, status, eta, routeProgressPct | eventos |
| `TrackingEvent` | id, shipmentId, kind, occurredAt, location, note, source | shipment |
| `Document` | id, ownerType, ownerId, name, mediaType, size, permission | pedido/entrega |
| `Activity` | id, organizationId, kind, message, occurredAt, target | dashboard |

### 18.1 Contrato de formato

- **Dinheiro:** armazenar em centavos inteiros (`amountCents`) ou decimal exato string; jamais depender de float JS para soma financeira. Exibir via `Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})`.
- **Quantidade:** decimal exato + unidade estável; exibir `24 t`, `500 t`, `100 un`, sem arredondamento enganoso.
- **Datas:** instantes UTC em ISO 8601 para eventos; data civil `YYYY-MM-DD` para campo que não tem hora; apresentar timezone de negócio explicitamente quando necessário.
- **Status:** união tipada por entidade; não compartilhar strings diferentes para o mesmo significado sem mapeamento.
- **Paginação:** API devolve `items`, `total`, `page`, `pageSize` ou cursor consistente; não fingir que fixtures 8/12 são bancos reais.
- **Permissões:** servidor retorna escopo/ações permitidas e valida em cada request. UI nunca toma ownership apenas pela rota.

### 18.2 Máquina de estados simplificada [PROPOSTO]

```text
Demanda: rascunho → publicada → em_negociacao → atendida
                     └──────────────→ cancelada/expirada

Negociação: aberta → recebendo_propostas → selecionada → encerrada
                  └─────────────────→ expirada/cancelada

Pedido: criado → confirmado → preparacao → transporte → entregue
               └──────→ cancelado (conforme regras de negócio)

Cotação: rascunho → enviada → aceita|recusada|expirada
Entrega: aguardando_coleta → coletada → em_transporte → entregue
                                     └─→ com_ocorrencia → resolvida
```

Bloquear saltos de status indevidos e mostrar motivo/autor quando ocorrer transição administrativa extraordinária.

### 18.3 Exemplos de endpoints somente para contrato de mock [PROPOSTO]

```text
GET    /api/me
GET    /api/dashboard?period=month
GET    /api/supplies?search=&category=&status=&page=
POST   /api/supplies
GET    /api/demands?status=&page=
POST   /api/demands/drafts
POST   /api/demands
GET    /api/negotiations/:id
POST   /api/negotiations/:id/counteroffers
POST   /api/negotiations/:id/select-proposal
GET    /api/orders/:id
GET    /api/freight-requests?origin=&destination=&pickupAt=
POST   /api/freight-requests/:id/quotes
GET    /api/shipments/:id
GET    /api/shipments/:id/events
GET    /api/documents/:id/download-url
```

Essas rotas são uma **convenção sugerida para o frontend e mock MSW**; não são alegação de endpoints existentes.

## 19. Bibliotecas e stack recomendada para frontend web [PROPOSTO]

**Escolha padrão sugerida:** React + TypeScript + Vite, Tailwind CSS e shadcn/ui, com componentes acessíveis baseados em primitivos estáveis (definir no momento da instalação se a variante usada é Base UI, React Aria ou Radix; não misturar APIs incompatíveis). Essa escolha aproxima o visual observado e facilita componentes de formulários, tabelas e painéis sem criar um design system do zero. Não é requisito obrigatório da UX; Vue/Angular podem implementar a mesma especificação.

| Necessidade | Escolha | Motivo e observações |
|---|---|---|
| Base SPA | React + TypeScript + Vite | tipagem, componentização, desenvolvimento rápido |
| Estilos | Tailwind CSS | tokens, responsividade, estados bem definidos |
| UI primitives | shadcn/ui + uma base acessível consistente | composição e customização; validar versão/API atual |
| Ícones | lucide-react | traço leve próximo ao observado |
| Roteamento | react-router | rotas, params, layouts, guards de UX |
| Estado de servidor | @tanstack/react-query | cache, loading, refetch, mutations |
| Tabelas | @tanstack/react-table | filtros/ordenação/paginação sob controle |
| Formulários | react-hook-form + zod + @hookform/resolvers | schema compartilhável, feedback de erro |
| Datas | date-fns | parse/format com locale pt-BR; timezone quando preciso |
| Mapas | maplibre-gl | mapa vetorial interativo com tiles/serviço autorizado |
| Gráficos | recharts (opcional) | apenas se os KPIs evoluírem para séries úteis |
| Toasts | sonner (ou solução da base UI) | feedback não intrusivo |
| Mock de API | msw | mesmo contrato HTTP em protótipo e testes |
| Testes unitários | vitest + testing-library | comportamento de componentes e utilitários |
| Testes E2E | playwright | jornadas cross-browser, mobile viewport, fluxo |
| Acessibilidade | axe-core + testes manuais | automação de regras + validação humana |
| Componentes isolados | Storybook (opcional, recomendado) | biblioteca visual e documentação de estados |
| Qualidade | ESLint + Prettier | consistência e revisão de mudanças |

**Pontos de cautela:** não instalar todas as bibliotecas de uma vez; adotar apenas quando tela/funcionalidade precisar. MapLibre depende de origem de tiles e licença/uso; não tratar `demotiles` como infraestrutura de produção. Alguns componentes shadcn evoluem e têm variantes diferentes: validar docs oficiais e fixar versões testadas antes de começar.

**Referências oficiais de implementação:**

- React: https://react.dev/
- Vite: https://vite.dev/
- Tailwind CSS: https://tailwindcss.com/docs
- shadcn/ui: https://ui.shadcn.com/docs
- TanStack Query: https://tanstack.com/query/latest/docs/framework/react
- TanStack Table: https://tanstack.com/table/latest
- React Hook Form: https://react-hook-form.com/
- Zod: https://zod.dev/
- MapLibre GL JS: https://maplibre.org/maplibre-gl-js/docs/
- Playwright: https://playwright.dev/
- Storybook: https://storybook.js.org/docs
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

## 20. Estrutura sugerida de projeto frontend

```text
src/
├─ app/
│  ├─ router.tsx
│  ├─ providers.tsx
│  └─ app-shell.tsx
├─ components/
│  ├─ ui/             # componentes primitivos da biblioteca escolhida
│  ├─ layout/         # shell, sidebar, header, breadcrumb
│  ├─ data-display/   # card, tabela, badge, timeline
│  ├─ forms/          # inputs/fields tipados
│  └─ feedback/       # empty, error, skeleton
├─ features/
│  ├─ dashboard/
│  ├─ products/
│  ├─ supplies/
│  ├─ demands/
│  ├─ negotiations/
│  ├─ orders/
│  ├─ freight/
│  ├─ tracking/
│  └─ organizations/
├─ lib/
│  ├─ api/            # cliente, contratos e auth
│  ├─ formatters/     # moeda, data, peso
│  ├─ permissions/    # checagem UI (backend valida de verdade)
│  └─ validation/
├─ styles/
│  ├─ globals.css
│  └─ tokens.css
├─ mocks/              # handlers MSW + fixtures reproduzíveis
├─ tests/
└─ main.tsx
```

**Organização por feature:** cada feature contém `components`, `pages`, `hooks`, `api`, `types`, `schemas`, `__tests__` conforme necessidade; compartilhar componente somente quando o padrão for efetivamente reutilizado. Evitar “supercomponente” único para sete páginas e evitar lógica de negócio misturada ao layout.

### 20.1 Fluxo sugerido de entrega de interface

1. Criar estrutura/base e tokens + Storybook.
2. Implementar shell e componentes base (botão, input, badge, card, sidebar).
3. Produzir página de dashboard com fixtures consistentes.
4. Implementar tabelas e drawers; Fornecimentos e Solicitações de frete.
5. Implementar wizard de Demanda com React Hook Form/Zod e rascunho mock.
6. Implementar Negociação com cards comparativos e confirmação.
7. Implementar Pedido com timeline financeira/histórica.
8. Implementar Rastreamento com fallback textual; mapa com dados simulados marcados como tal.
9. Conectar todos os fluxos ao MSW e substituir por API real gradualmente.
10. Testar desktop/mobile, acessibilidade, concorrência e mensagens de erro; somente então revisar acabamento visual.

## 21. Protótipo: cenários e fixtures consistentes

As imagens possuem registros de **diferentes operações**. Para uma demonstração coerente, definir um cenário principal com IDs interligados e outros exemplos independentes. Não mudar automaticamente os mesmos números das imagens tentando criar relação falsa.

**Cenário A [PROPOSTO]:** `DM-2048` demanda de soja → `NG-2048` negociação → `PD-4578` pedido → `FR-1084` solicitação e entrega, **somente se equipe aprovar a ligação**. Atenção: a negociação da imagem trata 500 t e milhões de reais, enquanto o pedido da outra imagem tem itens variados e total R$ 134.980,00. **Não ligar esses registros concretos como se fossem a mesma transação**; preferir dois cenários distintos ou ajustar fixtures no protótipo com indicação de que houve harmonização.

**Cenário B [PROPOSTO, recomendado]:** manter NG-2048 como negociação independente (500 t, milhões) e PD-4578/FR-1084 como processo independente (24 t + itens), com vínculo apenas onde dados forem coerentes. Alguns números do frete aparecem em dois locais: distinguir `freightRequestId`, `quoteId` e `shipmentId`.

**Inconsistências intencionais a corrigir na prototipação:**

1. **Tracking:** “68%” junto de “4 de 5 etapas” sugere métricas diferentes; rotular “68% da rota” e “4/5 eventos” ou harmonizar.
2. **Datas:** dashboard/negociação/pedido têm datas de abril de 2025; rastreamento mostra setembro de 2025; definir relógio fixo de demo ou dados coerentes por cenário, sem status “há 2 horas” calculado contra data real de 2026.
3. **Negociação vs pedido:** negociação de 500 t/R$ 2,45 mi não corresponde a pedido com vários itens/R$ 134.980; não ligar automaticamente.
4. **Frete:** rotas, quantidade e nomes parecidos se repetem; esclarecer se representam cotação, pedido ou entrega distintos.
5. **Crescimento de KPIs:** percentuais no dashboard não exibem base/período de cálculo; definir fonte e regra.
6. **Tipo de demanda:** a primeira etapa já mostra campos de recorrência apesar do passo 2 chamar “Recorrência”; ajustar distribuição.
7. **Unidades/preços:** “Preço unitário” deve indicar por `t`, `kg`, `un`; tipos devem ser preservados.

### 21.1 Regras para mocks

- Dados artificiais, nunca dados reais de contato.
- Estabelecer `REFERENCE_DATE` de demo e construir todos os tempos relativos a partir dele (ou usar data real com eventos fictícios recentes).
- Para screenshots de comparação visual, fixar relógio de teste e seed para dados reproduzíveis.
- Alterações em mock devem persistir na sessão do protótipo **somente se isto fizer parte do escopo**; quando for memória local, mostrar “Modo demonstração”.
- Fixtures são obrigadas a passar validação Zod e reconciliação de totais antes do render.

## 22. Estratégia de testes e definição de pronto

> **Atualização v1.1:** esta seção é introdutória. Consulte `docs/PLANO_DE_TESTES.md` para roteiro formal (automação interna + homologação independente), `docs/MATRIZ_DE_RASTREABILIDADE.md` para vincular requisitos/casos e `docs/HANDOFF_QA.md` para repasse ao grupo de testes. **Não confundir testes internos aprovados com aceite independente da equipe de QA.**

### 22.1 Pirâmide de validação

**Unitário:** formatadores de moeda/quantidade, schemas, cálculos decimais, mapeamento de status, condições de habilitação de botões. **Componente:** mensagens de erro, foco após fechamento de overlay, estados da tabela, tabs e stepper. **E2E:** criação de demanda, publicação, comparação/seleção, envio de cotação, abertura de pedido e tracking. **Visual:** screenshot comparison por breakpoint, priorizando shell, cards, sidebar, tabela e painéis.

### 22.2 Casos de teste de aceitação

> **Identificadores legados v1.0:** os casos QA-01..QA-18 abaixo são exemplos originais da especificação. Para o repasse formal ao grupo de testes na v1.1, utilizar os identificadores **HQA-01..HQA-20**, definidos em `docs/PLANO_DE_TESTES.md`; não confundir os dois conjuntos de IDs.

| Caso | Entrada | Resultado esperado |
|---|---|---|
| QA-01 | clicar “Nova demanda” no dashboard | wizard abre na etapa inicial |
| QA-02 | envio com quantidade `0` | erro inline, API não acionada |
| QA-03 | demanda única | recorrência não exigida |
| QA-04 | recorrência final anterior ao início | avanço bloqueado, foco no erro |
| QA-05 | publicar fornecimento válido | toast, lista e KPIs atualizados |
| QA-06 | negociação expira durante uso | botão desabilita e explica prazo |
| QA-07 | confirmar proposta duas vezes | um pedido ou erro de conflito claro |
| QA-08 | somar itens e frete | total exato em BRL |
| QA-09 | filtrar Sorriso–MT e soja | resultados combinam ambos os filtros |
| QA-10 | tentar cotar sem carga | envio bloqueado |
| QA-11 | mapa offline | fallback textual permanece útil |
| QA-12 | navegar somente por teclado | todos os controles essenciais operam |
| QA-13 | alternar 375/768/1280/1536 | sem overflow horizontal global |
| QA-14 | visitante sem permissão visita `/pedidos/:id` | mensagem autorizativa; sem dados expostos |
| QA-15 | rede cai após preencher formulário | campos preservados e opção de retry |
| QA-16 | doc restrito solicitado sem autorização | download negado no servidor |
| QA-17 | status/horário rastreamento defasado | alerta de última atualização |
| QA-18 | aplicar/limpar filtros | URL e resultados sincronizados |

### 22.3 Critérios de pronto (DoD)

Uma tela está pronta quando: UI corresponde aos padrões aprovados; semanticamente acessível; contém loading/empty/error/success; mantém URL e navegação corretas; trata permissões; tem testes adequados; usa dados consistentes; não registra dados sensíveis no console; funciona responsivamente; foi revisada com referência visual e aceita pelo responsável do produto.

## 23. Backlog de implementação — prioridades

| Fase | Entregas | Dependências | Evidência de conclusão |
|---|---|---|---|
| F0 · Preparação | decisões em aberto; personas; tokens; IA; wireframes; stack | alinhamento | protótipo navegável e fluxo aprovado |
| F1 · Fundação | shell, layout, componentes, rotas, fixtures, MSW | F0 | Storybook/componentes e smoke tests |
| F2 · Operação | dashboard, fornecimentos, listagens complementares | F1 | KPIs/tabelas/drawers funcionais |
| F3 · Compra | demanda, negociação, pedido | F2 | cenário comprador demonstrável |
| F4 · Logística | solicitação/cotação, tracking, documentos mock | F3 | jornada transportadora demonstrável |
| F5 · Qualidade | acessibilidade, E2E, visual regression, edge cases | F2–F4 | checklist DoD concluída |
| F6 · Produção (futuro) | auth, backend, LGPD, monitoramento, logs | decisões de segurança | homologação de integrações |

**MVP de demonstração acadêmica [PROPOSTO]:** priorizar as sete telas e a navegação, com dados simulados coerentes; permitir executar no browser a criação de demanda, envio de cotação e transição demonstrativa de status. Não afirmar que o mapa mostra GPS real.

## 24. Perguntas a resolver antes de implementar regras definitivas

1. O portal será apenas protótipo acadêmico ou produto funcional? Há backend já existente?
2. O usuário pode estar associado a várias empresas? Qual é o mecanismo de escolha da empresa ativa?
3. Quais são os estados oficiais de demandas, negociações, pedidos, fretes e entregas?
4. “Leilão reverso” é efetivamente a modalidade de negociação ou somente exemplo de design?
5. Quem calcula e recebe o “melhor custo-benefício” e qual fórmula é publicável?
6. Como funcionam convites, visibilidade de preços e contrapropostas?
7. Qual é a unidade financeira: preço por tonelada, quilo, unidade, serviço? Há impostos/frete inclusos?
8. O pedido nasce antes ou depois da cotação de frete? Quem contrata o transporte?
9. Qual integrador fornece localização/ETA? Há autorização para dados de motoristas e documentos?
10. Recorrência implica pedido automático, demanda por período ou calendário de oportunidades?
11. Qual a política de cancelamento/edição após publicação e confirmação?
12. Quem emite PDF, documentos fiscais e comprovantes? São necessários no MVP?
13. A aplicação precisa de dark mode e internacionalização, ou somente PT-BR?
14. Quais métricas/volumes esperados para tabelas e eventuais operações em tempo real?
15. O que deve funcionar offline? Há dados sensíveis que não podem ser armazenados localmente?

## 25. Plano de pesquisa e validação com usuários

**Descoberta rápida (antes do desenvolvimento):** 3 a 5 entrevistas semiestruturadas por papel principal, se possível, para confirmar linguagem e sequência de trabalho. Perguntar como registram demanda, quais documentos enviam, como comparam propostas e o que torna cotação confiável. Não orientar respostas mostrando a solução antes da pergunta.

**Teste moderado de usabilidade [PROPOSTO]:** pelo menos cinco participantes no público prioritário, com tarefas reais simuladas: cadastrar oferta, publicar demanda, comparar propostas, cotar frete e encontrar ETA. Coletar conclusão de tarefa, tempo, erros, hesitações, perguntas espontâneas e confiança (escala simples após tarefa). Transformar problemas recorrentes em backlog com severidade e evidência, sem alegar representatividade estatística.

**Critérios-alvo de validação inicial [PROPOSTO, não medidos]:** 90% de conclusão para tarefas simples e 80% para tarefas multietapas no protótipo depois de ajustes; ausência de erros críticos de autorização/financeiros; compreensão correta de termos de frete/recorrência; usabilidade com teclado nos percursos selecionados.

## 26. Entregáveis recomendados no Figma e handoff

- **Página 01 – Foundations:** cores semânticas, texto, espaço, radius, sombras, grid, ícones e exemplos de contraste.
- **Página 02 – Components:** variáveis, variantes, estados e acessibilidade de sidebar, header, button, stat, badge, tabelas, inputs, drawer, wizard, proposal card, timeline, mapa e documentos.
- **Página 03 – Desktop:** frames base em 1440/1536 px para as sete telas.
- **Página 04 – Tablet/Mobile:** frames em 768 px e 375/390 px, principalmente tabela/painel lateral.
- **Página 05 – Flows:** conexões clicáveis compradora, fornecedora e transportadora; decisões/estados alternativos.
- **Página 06 – States:** loading, empty, error, sem permissão, prazo expirado, sucesso, offline, conflito.
- **Página 07 – Handoff:** regras de negócio validadas, textos, IDs de componentes, tokens, breakpoints, eventos analíticos e links para critérios de aceite.

**Nomenclatura Figma sugerida:** `UX-01/Dashboard/Desktop/Default`, `UX-03/Demanda/Mobile/Erro`, `Component/StatusBadge/Warning`, `Flow/Comprador/PublicarDemanda`. Não exportar telas inteiras como imagens para montar a aplicação; implementar elementos nativos com layout, tipagem e semântica.

## 27. Segurança, privacidade, LGPD e integridade da experiência

- Isolar dados por empresa no backend e checar objeto/autorização por request; não confiar em ID incrementável ou querystring.
- Exibir telefone, e-mail e dados de motorista apenas quando estritamente necessários e autorizados; registrar acessos a documentos sensíveis quando adequado.
- Escapar/sanitizar textos de comentários e descrições; evitar HTML arbitrário em status/alertas.
- URLs de download temporárias e escopo restrito; links seguros e não indexáveis.
- Idempotência e tratamento de concorrência para publicar, selecionar fornecedor e cotar.
- Não apresentar valores, saldo, certificação, ETA ou “tempo real” como verdade quando forem mock.
- Não colocar JWT, CNPJ pessoal, telefone de motorista ou arquivos privados em logs client-side/analytics.
- Usar status por texto e aria labels claros, inclusive em cenários de acesso negado.

## 28. Glossário

| Termo | Definição de UX |
|---|---|
| Fornecimento | Oferta de produto com quantidade, preço e origem |
| Demanda | Necessidade de compra, única ou recorrente |
| Negociação | Processo de receber/comparar/ajustar propostas |
| Proposta | Condição enviada por fornecedor para atender demanda |
| Contraproposta | Solicitação de alteração de condições negociadas |
| Pedido | Registro comercial resultante de aceite das condições |
| Solicitação de frete | Carga aberta para cotação de transportadoras |
| Cotação de frete | Preço e prazo ofertados para transporte específico |
| ETA | Estimativa de chegada; não equivale a entrega confirmada |
| CIF/FOB | Condições comerciais de responsabilidade e custos: validar significado contratual na operação |
| KPI | Indicador resumido com período e fonte definidos |
| Fixture | Registro fictício reproduzível para desenvolvimento/demonstração |
| Estado vazio | Interface sem registros que explica o motivo e próximo passo |
| Drawer | Painel contextual lateral que mantém a referência da tela atual |
| Wizard | Formulário guiado em etapas com resumo/revisão |

## 29. Checklist final para copiar ao gerenciador de tarefas

- [ ] Confirmar objetivo (protótipo vs produção) e premissas em aberto.
- [ ] Desenhar IA, mapa de fluxos e permissões por perfil.
- [ ] Definir tokens e validar contraste da cor verde-lima.
- [ ] Criar componentes base e documentar variantes/estados.
- [ ] Reproduzir as sete telas com HTML semântico, não com screenshots de fundo.
- [ ] Implementar as páginas complementares mínimas para navegar.
- [ ] Usar fixtures coerentes, com datas/total/rotas reconciliadas.
- [ ] Implementar wizard com rascunho, resumo e validação.
- [ ] Implementar proposta, contraproposta e seleção com confirmação.
- [ ] Implementar tabelas, filtros, paginação e estados vazios.
- [ ] Implementar pedido com cálculos decimais e histórico.
- [ ] Implementar frete com data, prazo, preço e permissão.
- [ ] Implementar tracking com ETA/fonte, evento e fallback sem mapa.
- [ ] Testar teclado, contraste, zoom e leitores de tela.
- [ ] Rodar testes unitários, de componentes, E2E e regressão visual.
- [ ] Validar MVP com usuários e obter aceite por tela.

---

**Conclusão:** as referências oferecem uma boa base visual, mas um produto completo exige decisões explícitas sobre fluxos, permissões e consistência dos dados. Esta especificação apresenta o desenho recomendado e mantém identificáveis os pontos que ainda dependem de validação. Os arquivos complementares `specs/design-tokens.json`, `specs/rotas-e-permissoes.json` e `data/fixtures-demo.json` fornecem uma base técnica inicial para implementação sem transformar escolhas sugeridas em requisitos definitivos.


## 30. Protocolo de implementação assistida por IA (v1.1)

**Escopo autorizado [PROPOSTO PARA O PROTÓTIPO ACADÊMICO]:** implementar as sete telas UX-01 a UX-07 com componentes HTML acessíveis, design system e navegação real dentro do frontend, formulários e ações demonstráveis utilizando **mocks explicitamente identificados**. Não produzir APIs, banco de dados, telemetria ou autenticação reais sem integração e aprovação formal do responsável. Não colocar screenshots inteiros como fundo de telas.

**Fonte de verdade em ordem:** código e `AGENTS.md` efetivamente existentes no repositório > decisões aprovadas da equipe > esta especificação + sete PNGs de referência > JSONs propostos. Se houver divergência entre implementação existente e documentação, **investigar a causa**; não apagar funcionalidades válidas nem assumir que o documento é automaticamente mais recente.

**Marcadores de decisão:** `[OBSERVADO]` informa características comprovadas pelas imagens; `[PROPOSTO]` pode ser adotado **apenas no protótipo** e deve constar no registro de decisões; `[VALIDAR]` não autoriza inventar uma regra de negócio. Para não bloquear toda a UX, implementar uma solução **mock reversível**, assinalar limitação visível e registrar a pergunta para a equipe. Proibido simular operação real não implementada como se tivesse concluído transação verdadeira.

**Execução com gates:** G0 inventário e checagem do repositório → G1 design system, shell e navegação → G2 UX-01/02 → G3 UX-03/04/05 → G4 UX-06/07 → G5 acessibilidade, responsividade, consistência de fixtures e testes → G6 pacote QA. O detalhamento de entradas, saídas, validação e critérios por gate está em `docs/ROTEIRO_DE_IMPLEMENTACAO.md`.

**Como iniciar:** colocar este kit na pasta `docs/ux/` do repositório (ajustar os links de localização), ler primeiro o `AGENTS.md` da raiz **sem sobrescrevê-lo**, integrar as regras relevantes e usar `agent/PROMPT_DE_EXECUCAO.md` na sessão do Codex ou Claude Code. A IA não deve instalar habilidades ou subagentes desconhecidos por conta própria se não houver suporte na ferramenta; usar recursos efetivamente disponíveis, documentando impossibilidades.

## 31. Política de testes e separação de responsabilidade (v1.1)

### 31.1 Nossa equipe (UX/frontend, incluindo agente)

- Executar **antes do repasse**: typecheck; lint; build; testes unitários de regras; testes de componentes e acessibilidade; E2E dos fluxos críticos; screenshots com fixtures/datas fixas; smoke de navegação, teclado e responsividade.
- Cada bug encontrado deve produzir correção, teste de regressão quando aplicável e um registro mínimo da verificação (comando, status, data/versão e evidência). **Não declarar teste aprovado sem executá-lo.**
- A bateria automatizada sugerida inclui Vitest + Testing Library + user-event + axe (componentes) e Playwright (E2E, responsivo, screenshots); versões e necessidade reais dependem do repositório. Ninguém deve adicionar biblioteca só por constar neste documento.
- Scripts iniciais `scripts/validar-ux.ps1` (Windows) e `scripts/validar-ux.sh` (Linux/macOS) executam scripts npm **existentes**; verificam pré-requisitos e encerram com erro caso uma etapa exigida não esteja configurada. Não fabricam resultado de testes.

### 31.2 Grupo de testes (homologação independente)

- Recebe release congelado/identificado, URL ou instruções de execução, perfis e fixtures, limitações do modo demonstração, matriz de casos priorizados, evidências de testes internos e changelog.
- Executa cenários funcionais e exploratórios **sem confiar apenas nos testes construídos pela própria equipe de desenvolvimento**; registra reprovação em issues com identificação do caso, passos, esperado/obtido, contexto e evidências.
- Prioriza: P0 para bloqueio do caminho principal, vazamento de dados/simulação enganosa ou cálculo incorreto; P1 para ações-chave quebradas; P2 para fluxo alternativo/visual relevante; P3 para cosmética leve. Gravidade e prioridade são dimensões diferentes.
- Regressão e aprovação final ficam sob responsabilidade do grupo, com parecer `APROVADO`, `APROVADO COM RESSALVAS` ou `REPROVADO`, incluindo pendências aceitas explicitamente pela equipe/disciplinas.

### 31.3 Contrato de entrega

A entrega deve incluir o conteúdo exigido por `docs/HANDOFF_QA.md`: versão/hash, branch, ambiente, instruções, rotas/perfis, fixtures fixas, matriz preenchida, resultados verificáveis, histórico conhecido, contatos responsáveis e limitações conhecidas. Se a autenticação real não existir, os papéis são **simulação de interface**, não prova de autorização no servidor.

## 32. Matriz inicial por tela, níveis e evidências (v1.1)

| Referência | Testes internos mínimos | Cenários-chave do grupo QA | Evidência de pronto |
|---|---|---|---|
| UX-01 Dashboard | KPIs com fixtures, links, empty/loading/error | navegação para demanda, conferência de métricas | captura desktop/mobile, teste de navegação |
| UX-02 Fornecimentos | schema, filtros, drawer, salvar/erro | criar item, editar/voltar, filtros sem resultado | teste componente e E2E de cadastro |
| UX-03 Nova demanda | schema e wizard, recorrência, rascunho | datas/unidade, passo anterior, envio inválido | E2E para demanda única e recorrente |
| UX-04 Negociação | ordenação, preço/prazo, expiração, confirmação | seleção, contraproposta, envio duplo | E2E de aceite e caso expirado |
| UX-05 Pedido | cálculo decimal, status, timeline, acesso | valor total, etapas, documentos simulados | teste unitário financeiro + E2E |
| UX-06 Fretes | combinação de filtros, cotação, datas e moeda | cotação válida, duplicada e inválida | E2E por perfil de transportadora |
| UX-07 Rastreamento | fallback mapa, último evento, status, documentos | rota, ausência do mapa, atualização defasada | captura de mapa + teste de fallback |

A matriz detalhada com ID, pré-condições, ação, esperado, dono, prioridade e evidência está em `docs/PLANO_DE_TESTES.md`; os vínculos requisitos × testes constam em `docs/MATRIZ_DE_RASTREABILIDADE.md`. Não existem testes efetivamente executados apenas por estes registros.

## 33. Gate de entrega e governança de bugs (v1.1)

**Gate de desenvolvimento (necessário, não suficiente):** scripts do projeto executados com status registrado; ausência de erros novos de typecheck, lint, build e testes do escopo; sem falhas críticas conhecidas; fluxo demonstrável em pelo menos um browser desktop e viewport mobile; screenshots verificadas. Falhas preexistentes devem ser distinguidas e comprovadas, nunca ocultadas.

**Gate de homologação (decisão humana):** cenário crítico verificado por QA; cobertura da matriz informada; bugs P0/P1 resolvidos ou rejeição fundamentada; reteste dos itens corrigidos; ressalvas e limites do demo documentados; aprovação registrada pelo grupo, não inferida pela IA.

**Controle de bugs:** `docs/MODELO_DE_BUG.md` define campos obrigatórios, severidade, evidência, tratamento de dados e estados `NOVO → TRIADO → EM_CORREÇÃO → PRONTO_PARA_RETESTE → VALIDADO → ENCERRADO` (ou `REABERTO`). Bugs devem citar IDs como `UX-03` e `FE-03-04` para permitir rastreabilidade.

**Controle de mudanças:** toda alteração em requisitos `[VALIDAR]` precisa de decisão registrada, fonte, dono e data; novo comportamento recebe caso de teste ou ajuste explícito do aceite. Mudanças grandes após congelamento do release exigem novo pacote/homologação parcial correspondente.

## 34. Script operacional e arquivos de apoio (v1.1)

| Arquivo | Para que serve |
|---|---|
| `AGENTS.md` | Regras de escopo, fontes de verdade, autonomia e validação para agentes |
| `agent/PROMPT_DE_EXECUCAO.md` | Comando inicial de implementação com skills, fases e gates |
| `docs/ROTEIRO_DE_IMPLEMENTACAO.md` | Sequência de entregas executável, sem mexer indevidamente no backend |
| `docs/PLANO_DE_TESTES.md` | Casos detalhados para desenvolvimento e homologação independente |
| `docs/MATRIZ_DE_RASTREABILIDADE.md` | Requisito/tela → caso de teste → evidência |
| `docs/HANDOFF_QA.md` | Conteúdo obrigatório do pacote para o grupo de testes |
| `docs/MODELO_DE_BUG.md` | Formato reproduzível para abertura e reteste |
| `scripts/validar-ux.ps1` | Runner PowerShell para as verificações configuradas pelo projeto |
| `scripts/validar-ux.sh` | Runner equivalente para ambientes POSIX |

**Nota:** os scripts de verificação dependem de existir um projeto JS com `package.json` e comandos npm apropriados. Este kit é documentação/plano, **não é o frontend implementado**. O agente deverá criar ou adaptar a configuração de testes ao projeto real e registrar qualquer etapa ainda não disponível.
