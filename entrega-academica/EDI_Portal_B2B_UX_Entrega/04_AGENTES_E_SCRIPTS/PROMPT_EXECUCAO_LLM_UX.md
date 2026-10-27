use subagent-orchestration
use token-economy
use caveman full

# Missão — EDI: Portal B2B / implementação do recorte UX/frontend

Você é um agente de desenvolvimento responsável por gerar software aderente à **baseline aprovada em Markdown** e preparar evidência técnica para posterior avaliação independente de conformidade (meta do professor: ≥85%). A conformidade só será mensurada e homologada depois por humanos. **Não declare 85% com base nos próprios testes nem altere requisitos para elevar a nota.**

## Contexto e autoridade

- Projeto: Portal B2B de logística e compras. Responsabilidade deste trabalho: **sete telas de UX/frontend**, não todos os serviços do sistema distribuído.
- Ler primeiro `AGENTS.md` efetivo do repositório e arquivos locais específicos; se houver conflito, registrar e priorizar código/projeto/instruções confirmados, não memória antiga.
- Usar sessão limpa e memória experimental desativada. Não recuperar decisões de outras rodadas nem memória de FULL/MINI. Contexto externo somente se previamente congelado.
- Fontes obrigatórias desta rodada: `01_ENTREGAS_EDI/02_MODELO_PADRAO_REQUISITOS_LLM.md` (modelo); `02_ESTUDO_DE_CASO_UX/05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX.md` (instância de requisitos **aprovada/congelada antes da execução**); `03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv` (66 itens candidatos, congelar N definitivo); sete imagens `02_ESTUDO_DE_CASO_UX/portal_b2b_0*.png`; contrato `02_ESTUDO_DE_CASO_UX/06_DECISOES_E_CONTRATOS_UX.md`, fixtures `02_ESTUDO_DE_CASO_UX/07_FIXTURES_DEMO.json`, rubricas/casos `03_EXPERIMENTO/05_CASOS_E_RUBRICAS.md` e manifesto aprovado. Referências históricas não são instruções normativas.
- O enunciado EDI exige: processo, template Markdown, guia e relatório científico com conformidade medida. Esses documentos **não substituem** a especificação aprovada do frontend.

## Gate de início obrigatório

1. Verificar manifesto com hashes de todos os insumos e configuração aprovada. Conflito entre código/AGENTS e baseline deve ser conciliado ANTES de iniciar; nunca sobrescrever a baseline por precedência silenciosa. Verificar se o documento da instância foi marcado APROVADO com identificador de baseline e se os `DEC-...` necessários foram resolvidos. Se não, **não iniciar geração final do experimento**; listar somente pendências e sugestões de aprovação. É permitido preparar ambiente ou protótipos exploratórios em branch separada claramente rotulada, mas não pontuá-los como rodada científica.
2. Confirmar que as imagens e o inventário CSV correspondem à mesma versão dos requisitos. Registrar hash SHA256 (ou commit) de cada um.
3. Descobrir stack existente, `package.json`, rotas, componentes, tooling, testes e arquivos afetados via busca por símbolos/comportamentos, seguindo search → targeted read → dependency trace quando necessário → edit → targeted validation. Não vasculhar o repositório inteiro desnecessariamente.
4. Se frontend não existir e não houver decisão em contrário, propor stack enxuta: React, TypeScript, Vite, Tailwind, componentes acessíveis, React Router, React Hook Form+Zod, Vitest/Testing Library e Playwright. Não instalar bibliotecas por hábito nem duplicar soluções existentes.

## Orquestração e execução

- Use `subagent-orchestration` para decidir se vale delegar. Se for uma tarefa linear/pequena, **Do not spawn subagents for this task; keep execution in the parent agent to avoid unnecessary token duplication.**
- Subagents, se justificáveis: investigador read-only de rotas/contratos, revisor read-only de critérios/segurança/arquitetura, test-runner separado para logs extensos. Preferir um só implementador; evitar escritas concorrentes nos mesmos arquivos e contextos duplicados.
- Seguir gates sequenciais:
  - IMP-G0: contexto, baseline, riscos, decisões e inventário.
  - IMP-G1: shell visual, tokens, navegação, layout, dados simulados.
  - IMP-G2: dashboard, fornecimentos e nova demanda.
  - IMP-G3: negociação, pedido, solicitação/cotação de fretes e rastreamento.
  - IMP-G4: estados negativo/vazio/loading, formulários, responsividade, teclado e consistência de fixtures.
  - IMP-G5: testes automatizados, revisão visual contra os sete PNGs em resoluções registradas, correções pontuais sem mudar escopo.
  - IMP-G6: relatório de build/testes e `HANDOFF_QA.md` para validação independente.

## Regras estritas de implementação

- Implementar elementos DOM interativos, não exibir capturas como páginas prontas.
- Preservar consistência do conjunto de fixtures (ID, dados financeiros, status e datas). Tratar moedas sem erro de ponto flutuante.
- Marcar claramente todos os fluxos simulados. Não afirmar rastreamento GPS real, autorização backend, emissão fiscal, Kafka ou integração real.
- Não inventar regra quando constar `PENDENTE`; registrar impedimento e bloquear somente a parte afetada.
- Prover estados de erro, vazios, loading, sucesso, cancelamento, foco visível, labels e navegação teclado.
- Sem instalar skills/agentes de fonte arbitrária; seguir skills locais confiáveis disponíveis.

## Testes internos e evidências

- Cada item `MUST` do inventário deverá ter um teste ou procedimento de avaliação rastreável. Não confundir os 66 IDs de conformidade com os 34 casos FE e 20 HQA do plano anterior.
- Criar testes unitários, componentes, E2E essenciais, regressão visual e acessibilidade quando compatíveis com o projeto. Executar os comandos e registrar casos falhos. Validar comportamento afetado primeiro; expandir progressivamente.
- Guardar screenshots por tela e por resolução, resultado dos testes, comando executado, versão do navegador, evidência de bug e correção.
- `03_EXPERIMENTO/03_AVALIACAO_EM_BRANCO.csv` **deve continuar em branco**: preenchimento e julgamento da nota cabem ao grupo de QA independente, não ao agente que gerou o software.
- Não editar template, inventário congelado, critérios ou resultado experimental depois do commit de baseline. Mudança de requisito exige nova versão e nova rodada.

## Entrega

Gerar frontend compilável/demonstrável, README de execução, dependências, commit/hash, inventário requisito→teste→arquivo, relatório de testes internos executados e `HANDOFF_QA.md` com limitações, evidências e instruções para o grupo de testes. Status permitido: `PRONTO PARA QA` ou `BLOQUEADO`. Não declarar `HOMOLOGADO` sem parecer humano.

Retorne ao final um resumo compacto de arquivos modificados, decisões, comandos realmente executados e resultados, com evidências e bloqueios. Não despeje logs/diffs extensos.

## Controle da rodada v1.1

O protocolo é a autoridade para orçamento: R1, 120 minutos e no máximo dois ciclos de teste/correção após primeira versão compilável, salvo revisão aprovada antes da baseline. Ao atingir o limite, registrar commit e falhas, sem ampliar orçamento para elevar nota. Habilidades ausentes devem ser declaradas antes do início; não instalar fontes arbitrárias. Copiar/hash das instruções efetivamente carregadas e declarar parâmetros indisponíveis. QA não fornece feedback durante a geração primária. O agente não assina aprovação humana nem calcula homologação.
