> REFERÊNCIA HISTÓRICA v1.0/v1.1 anterior. Não é baseline normativa desta revisão. Em caso de diferença, usar CASO/contrato, protocolo e casos TC atuais. Caminhos antigos são exemplos de organização futura; arquivos ausentes não devem ser presumidos.

# AGENTS.md — Portal B2B (modelo para integrar ao repositório)

> **Importante:** este arquivo é um MODELO. Se já existir `AGENTS.md` no projeto, **não sobrescrever**; mesclar de forma revisada, priorizando o existente e instruções específicas de pasta. Aplicar apenas ao Portal B2B, sem importar decisões de projetos de outras equipes.

## Missão e limites

Construir o frontend/UX acadêmico do Portal B2B com fidelidade às sete imagens `assets/01-dashboard.png` a `assets/07-rastreamento.png`, comportamento acessível e dados simulados coerentes. As referências não são código-fonte. Priorizar resultados em componentes HTML acessíveis, não screenshots como página.

**Não implementar** backend de produção, autenticação real, telemetria real, pagamentos, Kafka, banco de dados ou downloads de documentos privados sem aprovação explícita, contrato e ownership da equipe correspondente. Mocks e simulações devem estar rotulados; nunca confundir com acesso autorizado ou transação efetiva.

## Ordem de leitura

1. `AGENTS.md` efetivo do repositório e de pastas relevantes (se existirem).
2. `Portal_B2B_Especificacao_UX_UI.md`, seções 1–5, 6–12, 16–18, 22, 30–34.
3. Sete PNGs em `assets/` (não usar arquivos como DOM).
4. `specs/design-tokens.json`, `specs/rotas-e-permissoes.json` e `data/fixtures-demo.json`.
5. `docs/ROTEIRO_DE_IMPLEMENTACAO.md`, `docs/PLANO_DE_TESTES.md`, `docs/MATRIZ_DE_RASTREABILIDADE.md`.

## Hierarquia, decisões e conflitos

Código atual + AGENTS efetivo e decisões aprovadas prevalecem; memória auxiliar não sobrepõe repositório. `[OBSERVADO]` refere-se às capturas, `[PROPOSTO]` é hipótese e `[VALIDAR]` é uma pergunta em aberto. Se faltar regra de negócio, bloquear a integração real, adotar apenas comportamento mock reversível quando necessário e registrar pendência; não inventar dados/fonte ou afirmar que fluxo está em produção.

## Forma de execução

- `search -> targeted read -> dependency trace se necessário -> smallest safe diff -> targeted validation`.
- Não vasculhar o monorepo inteiro sem motivo; não eliminar componentes existentes sem análise de referência.
- Implementar em gates G0–G6; aguardar a conclusão real de cada gate antes de declarar progresso no próximo.
- Manter arquitetura por feature; escolher ferramentas com base nas dependências já existentes antes de instalar novas.
- Entregar tipos, validação, feedback loading/empty/error/success, responsividade e acesso por teclado.
- Não mexer no backend nem assumir que papéis no frontend protegem informações sem autorização no servidor.
- Subagentes apenas quando trazem ganho real: leitura/auditoria independente ou revisão concisa. Evitar escritas paralelas nos mesmos arquivos.

## Testes obrigatórios

- Implementar unitários, componentes, E2E críticos, acessibilidade e screenshots de referência apropriados ao projeto.
- Executar somente comandos existentes; se faltarem, criar configuração mínima justificada e informar que não era preexistente.
- Verificar dados monetários com representação decimal segura, sem float ingênuo em somas monetárias.
- Separar `testes internos EXECUTADOS` de `cenários para QA AINDA NÃO EXECUTADOS`.
- Registrar comando, status, versão/commit, ambiente, evidência e limitações em relatório de entrega.
- `scripts/validar-ux.ps1` / `scripts/validar-ux.sh` são runners auxiliares: sem testes configurados, devem sinalizar erro e **nunca** fingir sucesso.

## Política de entrega

Produzir resumo compacto com paths, decisões/restrições, testes executados e resultado. Preencher `docs/HANDOFF_QA.md` para o grupo de testes; entregar versão identificada e cenários reproduzíveis. Nunca declarar homologação feita sem parecer do grupo.
