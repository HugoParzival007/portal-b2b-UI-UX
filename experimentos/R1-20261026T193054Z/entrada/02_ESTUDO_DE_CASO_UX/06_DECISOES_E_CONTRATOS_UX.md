# Decisões e contrato operacional UX - v1.1

**Versão:** 1.1 - 21/10/2026. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Estado:** revisão documental pré-experimental; aprovação humana e execução pendentes.

## Autoridade desta revisão

As escolhas abaixo tornam o documento implementável e testável. São propostas técnicas de demonstração, a ratificar pela dupla UX/QA antes da baseline. Não representam regras oficiais já aprovadas pelo professor. O professor deve confirmar fonte e recorte. A rodada experimental formal permanece bloqueada até haver registros reais de aprovação. A nova solicitação do usuário autorizou um piloto exploratório separado, registrado como EXP-UX-01, sem homologar estas decisões.

## Registro de decisões

| ID | Decisão proposta / situação | Responsável pela confirmação |
|---|---|---|
| DEC-EXT-01 | Original do enunciado e fonte de requisitos do produto ainda não disponíveis; confirmar transcrição ou anexar fonte | Professor/responsável acadêmico |
| DEC-EXT-02 | Medição restrita às sete telas UX; não extrapolar ao sistema distribuído | Professor/responsável acadêmico |
| DEC-UX-01 | Adotar somente CASO, contrato, inventário e TC v1.1 como conteúdo normativo após aprovação; SPEC antiga é histórica | Dupla UX e QA |
| DEC-UX-02 | Perfil fornecedor publica ofertas; comprador consulta seus fluxos; carrier envia frete; seletor sempre rotulado demo | Dupla UX e produto |
| DEC-UX-03 | Recorrência configurada só na etapa 2; única pula essa etapa; quantidade por ocorrência | Dupla UX e produto |
| DEC-UX-04 | Persistência somente em memória da sessão; reload/reset limpa dados; fechamento com alteração pergunta Descartar/Continuar | Dupla UX |
| DEC-UX-05 | Ranking apenas por valor da proposta; selo de destaque ilustrativo, sem cálculo de custo-benefício; FOB sem frete não é custo entregue | Dupla UX e produto |
| DEC-UX-06 | Seleção explícita precede contraproposta; valor positivo, prazo inteiro positivo e mensagem até 500; não gerar pedido histórico automaticamente | Dupla UX e produto |
| DEC-UX-07 | Prazo de frete é data de entrega; coleta <= entrega <= prazo da carga; validade >= relógio do cenário | Dupla UX e logística |
| DEC-UX-08 | Pedido histórico e tracking independentes; destino do pedido Santos; atividade #4578 AgroBrasil; frete contado uma vez | Dupla UX e QA |
| DEC-UX-09 | KPIs de fornecimento calculados nas oito linhas: 5 ativos, 6900 t, 2 em negociação, 3 abaixo de 500 t | Dupla UX e produto |
| DEC-UX-10 | Fretes em ordem decrescente de coleta; empate por ID; observação no máximo 500 caracteres | Dupla UX e QA |
| DEC-UX-11 | Mapa estático demo com fallback textual; progresso de rota separado de eventos; contatos/documentos apenas avisos locais | Dupla UX |
| DEC-UX-12 | Ocorrência local com tipo, descrição 1-500 e protocolo; sem anexos nem atendimento externo no recorte | Dupla UX e produto |
| DEC-TEC-01 | Stack existente prevalece após conciliação anterior à rodada; se novo, proposta React/TS/Vite | Equipe técnica |
| DEC-TEC-02 | Matriz QUAL-01 e 66 critérios com A/B; assinatura QA anterior à geração | Dupla UX e QA |

## NAV-01 - Rotas e navegação

| Tela | Rota | Perfil demo | Entrada e retorno |
|---|---|---|---|
| Dashboard | /dashboard | Comprador | Menu Visão geral |
| Fornecimentos | /fornecimentos | Fornecedor | Menu Fornecimentos após selecionar perfil |
| Nova demanda | /demandas/nova | Comprador | Nova demanda / menu Demandas; voltar ao dashboard |
| Negociação | /negociacoes/NG-2048 | Comprador | Menu Negociações / tabela do dashboard |
| Pedido | /pedidos/PD-4578 | Comprador | Menu Pedidos / atividade compatível |
| Solicitações | /fretes/solicitacoes | Transportadora | Menu Fretes no perfil carrier |
| Rastreamento | /fretes/entregas/FR-1084 | Comprador | Menu Fretes no perfil comprador; voltar ao dashboard |

Produtos e Empresas: visíveis como fora do recorte, sem links quebrados. Busca global, sino e conta: interface demonstrativa com aviso; não há busca remota/conta real. Ações Ver todas sem lista correspondente ficam indisponíveis e explicadas. Menu contextual permite Abrir somente quando há destino incluído. URL desconhecida apresenta página local de erro com retorno. Perfil incompatível solicita troca demo explícita sem alegar autorização de servidor.

## DADOS-01 - Cenários, valores e falhas

`07_FIXTURES_DEMO.json` é fonte candidata para entradas determinísticas. Não contém evidência do experimento. Cenários de abril (dashboard, fornecimentos, demanda, negociação, pedido e cotações) não são todos a mesma operação. Tracking de setembro é independente. Mudanças de cadastro existem somente durante a sessão. IDs novos usam prefixo DEMO e contador reiniciado pelo reset.

Datas sem horário representam dia civil em America/Sao_Paulo; timestamps incluem -03:00. Cada cenário tem REFERENCE_DATE própria. Testes avançam relógio de forma explícita; não usam o dia real do computador.

Moeda: preços em centavos inteiros. Quantidade aceita até três casas, representada como inteiro de milésimos; multiplicação e arredondamento por linha half-up para o centavo. Somar subtotais arredondados de produtos e depois frete uma vez. Exemplo de fronteira: 1,005 unidade x R$1,00 = R$1,01 pela regra proposta. Essa regra é do demo, não uma política fiscal homologada.

Falhas injetáveis: loading de 800 ms; erro de leitura; erro de envio; mapa indisponível; listas vazias; proposta expirada. Cancelamento não altera dados. Na recuperação, repetir ação uma vez após usuário acionar retry. Não executar polling sem requisito. Todos os envios inválidos são bloqueados antes da mutação local.

## QUAL-01 - Design e qualidade

Tokens candidatos: fundo #FAFBFC, superfície #FFFFFF, texto #111827, secundário #667085, borda #E6E9EE, marca #9BE800 com texto escuro. Fonte system-ui/Arial; H1 32 px desktop/24 mobile; corpo 14-16; espaços 4/8/12/16/24/32; raio 8; inputs 44 px. O verde de destaque não substitui feedback textual. Alteração necessária ao contraste deve ser documentada antes do congelamento visual.

Layout: desktop com sidebar 232 px e quatro KPIs; tablet com menu recolhível e dois KPIs por linha; mobile com menu em drawer, cards e formulários de uma coluna. Tabelas podem rolar dentro do próprio contêiner identificado; página inteira não deve rolar horizontalmente. Referências antigas de outros tamanhos são exploratórias.

Matriz pontuada: Chromium, 1440x900, 768x1024 e 390x844; sete telas = 21 combinações. Zoom 200% em desktop e reflow 320 CSS px integram o complemento de UX-GLB-11. Sem teste real, nenhum desses critérios está comprovado.

Checklist candidato inspirado em WCAG 2.2: nome acessível e label, operação por teclado, foco visível, erros associados e anunciados, status além de cor, estrutura de títulos/tabelas e contraste. Limites de texto: 4,5:1 normal e 3:1 grande; componentes funcionais relevantes 3:1 conforme critério aplicável. Registrar verificação automática e manual; isso não equivale à certificação de todos os critérios WCAG. Reduzir animações quando prefers-reduced-motion estiver ativo; nenhum fluxo depende de animação.

## COB-01 - Cobertura e exclusões propostas

| Obrigação | Cobertura proposta |
|---|---|
| Quantidade inválida da demanda | UX-DEM-02 / TC-DEM-02 |
| Labels/foco/contraste/semântica | UX-GLB-09/10 e QUAL-01 |
| Zoom/reflow/responsividade | UX-GLB-11 |
| Perfis demonstrativos e ações fora do recorte | UX-GLB-02/04 e NAV-01 |
| Observações até 500 caracteres | UX-FRT-05 |
| Mapa indisponível e informação temporal | UX-RAS-02/03/04 |
| Seleção e envio duplicado | UX-NEG-07, UX-FOR-06 e UX-FRT-07 |
| Cálculo financeiro | UX-PED-04; GLB-12 confere relações entre entidades, não repontua a mesma soma |
| Feedback global | UX-GLB-08 avalia padrão textual/anúncio; itens de publicação avaliam mutação e vínculo, evitando obrigação duplicada |
| Backend, Kafka, autenticação, pagamento, emissão fiscal, GPS real | Fora do recorte, dependendo de confirmação docente |
| Busca global real, telas de catálogo/empresas, chat, upload de anexos, algoritmo de matching | Fora da demonstração proposta; pontos de entrada rotulados |
| Performance produtiva e segurança de servidor | Fora da medição UX; testes externos não substituídos por mock |

Não excluir requisito depois de observar a implementação. Se o professor exigir conteúdo adicional, revisar esta versão e congelar novo inventário antes da rodada.

## Registro de aprovação a preencher

Cada decisão deve receber nome, data, resultado (aceita/rejeitada/ajustada) e evidência. Campos ainda não preenchidos não são autorização. A aprovação conjunta deve apontar os hashes da versão final. A assinatura do grupo UX não substitui a do professor sobre o escopo nem a avaliação independente do QA.
