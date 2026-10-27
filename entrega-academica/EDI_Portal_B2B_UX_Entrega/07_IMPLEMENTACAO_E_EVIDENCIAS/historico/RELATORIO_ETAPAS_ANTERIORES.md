> **Estado após a segunda rodada:** 31 de 33 verificações selecionadas passaram: 12 de interação e 19 de layout. Restaram duas falhas de largura em Fornecimentos, tablet e celular. Correção CSS 1.2.2 produzida; reteste no navegador pendente. Leia REVISAO_RESULTADOS_QA.md para o estado vigente; os registros seguintes preservam as etapas anteriores.

> **Atualização posterior:** a rodada enviada por Hugo executou 33 verificações de navegador: 19 passaram e 14 falharam. A revisão 1.2.1 corrige os nomes acessíveis dos selects; reteste de navegador pendente. Consulte REVISAO_RESULTADOS_QA.md. Os bloqueios e zero execuções citados abaixo registram a etapa inicial deste ambiente.

# Relatório de execução exploratória e handoff

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Atualização:** 25/10/2026. **Identificador:** EXP-UX-01.

## Resultado alcançado

Foi produzido um frontend local para as sete telas do Portal B2B, com dados sintéticos, regras de formulário e mutações na memória da sessão. A verificação interna executou **24 testes de regras, todos aprovados**, e **sete verificações HTTP, todas com resposta 200**. A sintaxe do JavaScript passou na verificação do Node.

**Testes E2E no navegador: zero executados, bloqueados. Avaliação integral dos 66 critérios: não realizada. Percentual de conformidade do software: não calculado. Meta de 85%: não comprovada.**

## Finalidade e relação com a EDI

Este piloto reduz pendências técnicas e prepara a avaliação. A instrução do usuário para terminar a atividade autorizou a implementação exploratória. Ela não foi registrada como assinatura docente ou do grupo QA. A rodada formal R1 conserva suas condições pendentes e não foi substituída por aprovação retroativa do piloto.

A transcrição do enunciado exige processo, modelo Markdown, instruções e relatório técnico com experimento e conformidade mínima. Confirmação de escopo, congelamento e QA independente são controles do processo adotado pelo projeto; não devem ser apresentados como transcrição literal adicional do professor. O original do EAD não foi consultado nesta execução.

## Procedimento efetivamente executado

1. Preservação dos documentos, fixtures, critérios e imagens de entrada com SHA256, em snapshot exploratório de 38 arquivos.
2. Consulta ao protótipo HTML existente e às regras candidatas v1.1.
3. Implementação de HTML independente, CSS e JavaScript, com modelos puros para valores, datas, filtros e validação.
4. Testes locais de regras, servidor/fallback HTTP e sintaxe.
5. Revisão estática por outro agente, seguida de correção dos problemas encontrados.
6. Registro dos bloqueios, código e handoff para o grupo avaliador.

Não houve sessão limpa de primeira geração, aprovação prévia de baseline ou avaliação humana independente. O modelo técnico não foi fixado e a versão completa do serviço não foi registrada. Esses desvios impedem tratar o piloto como R1 confirmatória ou inferir causalidade.

## Código e abertura

O arquivo `frontend/Portal_B2B_Demonstracao.html` abre diretamente no navegador, sem API. O servidor opcional `python frontend/servir.py` disponibiliza as rotas locais. O README da implementação traz os comandos completos de build e testes. Reload/reset apagam o estado. Todos os envios são simulados e não acionam serviços externos.

Stack efetiva: HTML, CSS e JavaScript, sem framework e sem dependências para abrir o HTML. A escolha preserva o protótipo disponível e evita instalação para a apresentação. A opção candidata React/TypeScript/Vite não foi tratada como requisito oficial. Essa escolha deverá ser conciliada com a equipe na integração.

## Ambiente e resultados verificáveis

| Verificação | Resultado observado | Evidência |
|---|---|---|
| Regras puras | 24 executadas, 24 passaram | evidencias/testes_modelo.tap |
| Sete URLs e fallback SPA | 7 respostas HTTP200 | evidencias/http_rotas.log |
| Sintaxe JavaScript | Comando node --check concluído sem erro | evidencias/sintaxe.log |
| Pacote Playwright | 1.62.1 disponível | RESULTADOS_TECNICOS.json |
| Browser local para Playwright | Executável ausente | frontend/evidencias-navegador/resultado.json |
| Tentativa de instalação oficial do browser | Download retornou página de indisponibilidade, instalação falhou | evidencias/instalacao_browser.log |
| Navegador em nuvem | Revisão automática bloqueou abertura do projeto privado por risco de transferência externa | evidencias/bloqueio_navegador.txt |
| Acessibilidade, responsividade, fluxos E2E e usabilidade | Não executados no navegador | Sem evidência de aprovação |

Node v24.22.1, Python 3.12.14, Linux x64. Os horários reais e hashes estão nos manifestos. O tempo é registrado como intervalo do piloto, sem alegar orçamento experimental controlado de 120 minutos. Testes de regras e HTTP não comprovam renderização, foco, modais, contraste ou fidelidade visual.

## Revisão estática e correções

Outro agente identificou descarte incompleto na troca de perfil e divergência entre URL e tela após cancelamento do botão Voltar. A implementação passou a limpar o conteúdo descartado e restaurar a URL sem criar outra entrada de histórico. Também recebeu foco explícito após renderização de sucesso, restauração da fixture base ao sair do modo de paginação e um controle de retry acessível dentro do modal com falha de envio.

A revisão estática é contribuição independente de código, mas não equivale a execução de QA humano ou aprovação dos critérios UX. As hipóteses de foco precisam de confirmação no navegador.

## Rastreabilidade e métrica

Os 66 IDs e seus TC permanecem no inventário. Nenhum foi removido, reduzido ou marcado automaticamente como aprovado. A ficha oficial continua em branco. Os testes de regras cobrem partes de dinheiro, datas, filtros e formulários, com relação parcial aos IDs UX-PED-04, UX-FOR-01/03/06, UX-DEM-02/04/05, UX-NEG-06/08, UX-FRT-03/06 e UX-RAS-02/08. Essa relação não constitui nota por ID.

A calculadora formal não foi executada com aprovações falsas nem alterada para aceitar o piloto. O snapshot exploratório não recebe o nome de baseline aprovada.

## Handoff e menor caminho para concluir

- Abrir o HTML e executar o runner E2E em um navegador disponível, preservando logs, screenshots e versão.
- Conferir os 66 TC completos, incluindo estados, cancelamento, foco, contraste, 21 layouts e zoom/reflow. Corrigir falhas reais e preservar tentativas.
- Registrar aceite do recorte/fonte e ratificação de decisões conforme o processo adotado, sem atribuir assinatura ausente ao professor.
- Designar QA independente, definir a rodada/continuação e congelar os insumos antes da avaliação formal aplicável.
- Preencher notas A/B e evidências verificadas, calcular C com N fixo e concluir E4 com resultado real. Se ficar abaixo de 85%, relatar o valor e melhorar em rodada identificada.

A revisão documental e a implementação local avançaram. A EDI completa permanece **pendente de avaliação e comprovação experimental**. Nenhum resultado científico foi inventado.
