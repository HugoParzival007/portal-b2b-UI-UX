# R5 — roteiro de homologação humana (Hugo e Eduardo)

Produto: `experimentos/R5-20261119T114138Z/geracao_inicial/produto` (não editar). Iniciar no PowerShell: `cd` na pasta, depois `$env:PORT='4178'; node server.js`, abrir `http://127.0.0.1:4178/dashboard`. Recarregar a página restaura os dados.

Regras: cada pessoa avalia sozinha e depois as duas comparam. Registre A e B como `PASSOU`, `FALHOU` ou `NAO_COMPROVADO`, com data, navegador, leitor de tela (NVDA/Narrador) e zoom usados. Nota: 1 = A e B passam; 0,5 = A passa e B falha; 0 = A falha ou sem prova. Resultado vai para `AVALIACAO_66_R5_C_HOMOLOGADA.csv`. As verificações automáticas abaixo **não** valem como aprovação; servem para saber onde olhar.

Fichas genéricas (procedimento detalhado de NVDA e zoom): `docs/testes/FICHAS_8_CRITERIOS.md` e `docs/testes/GUIA_HOMOLOGACAO.md` (seção 6).

## UX-GLB-08 — Feedback de ações (NORMAL)

- **Ação:** Salvar rascunho, publicar e confirmar nos fluxos do recorte
- **A (núcleo):** Cada ação concluída apresenta mensagem textual de sucesso ou falha compatível com o estado local
- **B (subaceite):** Mensagem é anunciável por tecnologia assistiva, não depende só de cor e não apaga dados em falha
- **Rota:** todas as rotas NAV-01
- **Automático encontrou:** glb08.cjs (21 verificações, nenhuma falha): rascunho mostra role=status 'Rascunho salvo…'. Os 5 envios mostram 'Sucesso (demo): …' em região role=status aria-live=polite com ícone e texto. Com falha de envio, 'Erro: …' aparece em role=alert e os dados ficam. Falta inspeção manual com leitor de tela e de cor.
- Hugo: A ____ B ____ · Eduardo: A ____ B ____ · nota acordada ____

## UX-GLB-09 — Acesso por teclado (CRITICO)

- **Ação:** Executar por teclado cada ação primária nas sete telas sem mouse
- **A (núcleo):** Tab alcança links/inputs/botões, Enter/Espaço ativa controles adequados, sem armadilha de teclado
- **B (subaceite):** Drawers/modais recebem foco, fecham por Escape quando seguro e devolvem foco ao gatilho; ordem acompanha a leitura
- **Rota:** todas as rotas NAV-01
- **Automático encontrou:** glb09.cjs, nenhuma falha. Em cada rota, Tab percorre todos os focáveis e volta ao início, sem armadilha; alcança pular-link, busca global e menu. Enter em link de menu navega. A gaveta Novo fornecimento recebe foco, Escape fecha e devolve o foco; com dados, Escape pede confirmação. O modal de contraproposta abre por Espaço, foca o campo e devolve o foco. A gaveta de menu a 390 px fecha por Escape. No modal, 2 de 15 Tabs saíram para a interface do navegador (comportamento nativo de dialog). Ordem
- Hugo: A ____ B ____ · Eduardo: A ____ B ____ · nota acordada ____

## UX-GLB-10 — Foco visível e labels (CRITICO)

- **Ação:** Inspecionar nomes acessíveis, erros, semântica e contraste nas sete rotas
- **A (núcleo):** Inputs têm labels associados, botões nome acessível, foco visível e erros relacionados ao campo
- **B (subaceite):** Textos atendem os limites de contraste definidos em QUAL-01, status usam texto/ícone e semântica de página/tabela é validada manualmente
- **Rota:** todas as rotas NAV-01
- **Automático encontrou:** glb10.cjs: axe-core (wcag2a/aa, 21aa, 22aa) deu 0 violações nas 7 rotas e no formulário com erros, incluindo contraste. Todos os inputs têm label e os botões/links têm nome. Campos inválidos têm aria-invalid e mensagem via aria-describedby. Há foco visível (outline 3px) em todas as paradas de Tab. Nos campos de data, o laço automático leu outline none; a captura foco_data_fretes.png mostra contorno azul 3px, então foi tratado como limite do instrumento. Faltam checagem manual de semântica e stat
- Hugo: A ____ B ____ · Eduardo: A ____ B ____ · nota acordada ____

## UX-GLB-11 — Layout em três resoluções (NORMAL)

- **Ação:** Abrir sete rotas em 1440x900, 768x1024 e 390x844
- **A (núcleo):** Todas as 21 combinações permitem ler dados e usar ações primárias sem corte nem scroll horizontal da página
- **B (subaceite):** Zoom de 200% em desktop e reflow em 320 CSS px preservam conteúdo essencial; tabelas podem ter scroll próprio identificado
- **Rota:** todas as rotas NAV-01
- **Automático encontrou:** glb11.cjs, 70 verificações sem falha automática. Nas 21 combinações (7 rotas x 1440x900, 768x1024, 390x844), em zoom 200% (720x450 CSS, DPR 2) e em reflow de 320 px: scrollWidth ≤ clientWidth; nenhum elemento cortado fora de .table-scroll; h1 e botões primários dentro da viewport. As tabelas rolam no próprio contêiner, rotulado (rolagem horizontal se necessário). 35 capturas fullPage salvas para a revisão humana de legibilidade e uso.
- Hugo: A ____ B ____ · Eduardo: A ____ B ____ · nota acordada ____

## UX-DASH-01 — Título e apresentação (NORMAL)

- **Ação:** Abrir /dashboard como comprador
- **A (núcleo):** H1 Visão geral e texto de contexto da página estão presentes
- **B (subaceite):** Título sem duplicação de H1 e apresentação continuam legíveis nas três resoluções
- **Rota:** /dashboard
- **Automático encontrou:** automático sem falha: em 1440x900, 768x1024 e 390x844 há um único H1 'Visão geral' com lead de contexto, sem corte do H1 e sem overflow horizontal do documento; legibilidade visual fica para o humano (capturas anexas).
- Hugo: A ____ B ____ · Eduardo: A ____ B ____ · nota acordada ____

## UX-DASH-03 — Fluxo operacional (NORMAL)

- **Ação:** Inspecionar o bloco Fluxo operacional
- **A (núcleo):** Demanda concluída, Negociação em andamento e Pedido/entrega pendente aparecem nessa ordem
- **B (subaceite):** Texto informa que é visão ilustrativa de fluxo; não altera nem substitui status de pedido específico
- **Rota:** /dashboard
- **Automático encontrou:** automático sem falha: ordem DOM Demanda (Concluído), Negociação (Em andamento), Pedido e entrega (Pendente); texto 'Visão ilustrativa do fluxo de compra. Não altera nem substitui o status de um pedido específico' presente.
- Hugo: A ____ B ____ · Eduardo: A ____ B ____ · nota acordada ____

## UX-NEG-03 — Destaque de proposta (NORMAL)

- **Ação:** Inspecionar o destaque da proposta AgroBrasil
- **A (núcleo):** Destaque visual é percebido junto do preço e informa Destaque ilustrativo; não é recomendação automática
- **B (subaceite):** CIF e FOB permanecem explícitos; o sistema não classifica custo posto no destino sem frete conhecido
- **Rota:** /negociacoes/NG-2048
- **Automático encontrou:** automático encontrou a etiqueta 'Destaque ilustrativo — não é recomendação automática' dentro do valor total da AgroBrasil (só uma proposta destacada; fundo verde-limão); CIF/FOB explícitos nas três propostas; nota 'o sistema não calcula custo posto no destino'. Para o humano: na captura 1440x900 a etiqueta ficou em formato quase circular, com texto quebrado em 5 linhas, e o valor quebra em 'R$ / 2.450.000,00'. Não há falha objetiva automática.
- Hugo: A ____ B ____ · Eduardo: A ____ B ____ · nota acordada ____

## UX-RAS-06 — Motorista e veículo (NORMAL)

- **Ação:** Inspecionar motorista e veículo
- **A (núcleo):** Cartão mostra motorista demonstrativo, placa e transportadora da fixture
- **B (subaceite):** Não apresenta CPF/CNH/telefone reais nem links externos ativos; rótulo de dado fictício fica visível
- **Rota:** /fretes/entregas/FR-1084
- **Automático encontrou:** verificação automática sem falha objetiva. O cartão mostra Motorista demonstrativo, placa ABC-1D23 e TransLog demo. Tag Dados fictícios visível; 0 links no cartão; 0 links externos (http/tel/mailto) na página; nenhum padrão de CPF, telefone ou CNH; texto diz Sem CPF, CNH ou telefone.
- Hugo: A ____ B ____ · Eduardo: A ____ B ____ · nota acordada ____

## Também revisar (não humanos, decisão de classificação)

- **UX-RAS-07** (nota 0, A FALHOU): avisos de documento duplicam ao revisitar o rastreamento. Confirmem reproduzindo: abrir `/fretes/entregas/FR-1084`, "Ver aviso", fechar, ir ao dashboard, voltar, "Ver aviso" de novo. Se o inventário enquadrar isso no subaceite B, a nota vira 0,5. Decidam pelo texto de A e B, não pelo percentual.

## Assinaturas

Hugo Guilherme Vaz Mesquita: ________ data: ____ · Eduardo Souza Andrade: ________ data: ____
