# Handoff UX, QA e reteste

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Revisão:** 1.1 - 21/10/2026. **Situação:** pré-experimental; sem conformidade de software comprovada.

## Responsabilidades

A dupla UX prepara e revisa requisitos, referências visuais, fixtures e testes internos. Autores da geração e intervenções serão identificados antes da rodada; não se presume que ambos os alunos produziram código. O grupo QA, a designar, executa avaliação independente e assina evidências. Backend, contratos reais, autenticação, integrações e testes entre serviços dependem das equipes externas, fora da conformidade UX.

## Entrada no QA

- Fonte e recorte confirmados; decisões ratificadas; baseline com hashes válida.
- Código do frontend e commit final real, instruções de ambiente e execução reproduzíveis.
- Histórico da sessão, prompts, contexto, tempo e correções internas registrados.
- Inventário de 66 critérios e 66 TC revisados antes da geração; modelo de avaliação copiado para a rodada.
- Evidência de build e testes internos, inclusive falhas; lista de defeitos conhecidos.

Sem código ou execução, a entrega ao QA é preparação documental, não teste realizado. Falha de build não deve ser apagada da rodada; o QA registra o impedimento e os critérios não comprovados.

## Camadas de teste previstas

| Camada | Responsável | Verificação e registro |
|---|---|---|
| Unitário | Autores do frontend | Cálculo monetário, filtros, datas e validadores; logs ligados aos TC pertinentes |
| Componente | Autores do frontend | Estados, campos, foco e mensagens; exemplos positivos, negativos e limites |
| E2E | UX interno e QA independente | Sete fluxos no navegador; ações, persistência de sessão, cancelamento, recuperação e evidência de execução |
| Responsividade | QA | 21 combinações de tela/resolução da QUAL-01, mais zoom/reflow especificados |
| Acessibilidade | QA | Teclado, foco, nomes, contraste, erros e semântica; automático e manual, sem declarar certificação WCAG integral |
| Usabilidade exploratória | UX com participantes a definir | Tarefas, consentimento, dificuldades e tempo observados; complementar, sem criar nota extra ou alegar validação com usuários inexistentes |
| Integração real | Equipes externas | Contratos e serviços reais; relatório separado, sem extrapolar mocks do frontend |
| Regressão | Autores e QA | Reexecutar casos afetados e fluxos críticos relacionados, com novo commit |

Esta lista não declara ferramentas ou suítes já implementadas. Os testes Python do pacote verificam os instrumentos de medição, não essas camadas do produto.

## Defeitos e reteste

Registrar BUG-ID, TC/critério, versão/commit, ambiente, pré-condição, passos, esperado, obtido, severidade, evidências e responsável. Fluxo: ABERTO → EM_CORRECAO → PRONTO_PARA_RETESTE → FECHADO ou REABERTO. Fechar somente após evidência de reteste no novo commit.

Reteste preserva avaliação inicial, relaciona os bugs resolvidos e identifica regressões. Mudança de requisito exige revisão e nova baseline. Mudança de código após o ponto final pertence a M1 ou rodada identificada; não substituir silenciosamente R1.

## Saída

Todos os critérios com A/B e nota final, incluindo zeros justificados quando não comprovados; evidências revisadas; cálculo estrutural válido; relatório de defeitos; parecer independente sobre limiar e críticos. A conclusão do experimento pode ser negativa: saída de avaliação não equivale a aprovação do software.

**Estado atual:** nenhuma dessas camadas de teste do produto foi executada nesta revisão. QA independente e integração externa ainda não designados/comprovados.
