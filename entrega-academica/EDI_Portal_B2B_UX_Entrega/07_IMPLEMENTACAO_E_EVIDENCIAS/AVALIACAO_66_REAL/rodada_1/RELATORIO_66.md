# Avaliação automática exploratória - Portal B2B UX

Rodada: avaliacao66-2026-10-26T04-18-50-362Z. Código e especificação identificados no manifesto.
Autores UX: Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. Avaliador: script automático; QA humano independente não presumido.
Situação: CONCLUIDO_EXPLORATORIO.
N = 66. Pontos = 51. C automático = 77.27%.
Limiar numérico de 85%: não atingido.
Critérios críticos com zero: UX-GLB-09, UX-GLB-10, UX-FRT-08.
Conformidade formal: não mensurada. Hipótese confirmatória: inconclusiva. Homologado: não.
Pendências de prova/manual: UX-GLB-08, UX-GLB-09, UX-GLB-10, UX-GLB-11, UX-DASH-01, UX-DASH-03, UX-DEM-04, UX-NEG-03, UX-RAS-06.
Divergências observadas: UX-GLB-03, UX-NEG-01, UX-NEG-02, UX-NEG-04, UX-NEG-05, UX-PED-05, UX-FRT-04, UX-FRT-08.

## Problema, hipóteses e desenho
Pergunta: a especificação candidata permite que a implementação existente atinja o limiar de conformidade no recorte UX? H0 operacional: C <85%; H1: C >=85%. Esta avaliação é exploratória, sem grupo comparador, sem nova geração de código e sem confirmação retroativa da hipótese formal.
Variável de tratamento: especificação candidata e código existente identificados por hashes. Variáveis dependentes: notas A/B, C automático, divergências e critérios críticos com zero. Controles: fixtures, roteiros, navegador e resoluções registrados. Modelo completo e configuração da geração anterior permanecem desconhecidos. Uma execução completa de 66 IDs foi planejada antes desta rodada.
## Método e limites
Baseline exploratória copiada antes da execução; software existente e contexto herdado declarados. São verificados A/B por ID, com browser, rastros e hashes. Não houve nova geração em sessão limpa ou aprovação retroativa. Aprovações e QA independente são controles do protocolo do grupo, não exigências literais adicionais atribuídas ao professor.
Os subaceites manuais permanecem não comprovados mesmo quando verificações automáticas auxiliares passam. Zoom real de 200% não é substituído por CSS zoom. O script não certifica acessibilidade ou anuncia 85% formal sem provas e aprovações reais.
Nota 1: A e B passaram; 0,5: A passou e B foi testado com falha observada; 0: A falhou ou qualquer aceite não comprovado, após iniciar avaliação real. Bloqueio anterior ao browser mantém notas e percentual nulos. Denominador fixo 66, sem exclusão de pendências.
As aprovações, a ficha e a calculadora formal originais permanecem intactas.

## UX-GLB-01 - Shell persistente
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-GLB-01-A/final.png, UX-GLB-01-A/final.html, UX-GLB-01-A/acoes.json, UX-GLB-01-A/trace.zip, UX-GLB-01-B/final.png, UX-GLB-01-B/final.html, UX-GLB-01-B/acoes.json, UX-GLB-01-B/trace.zip

## UX-GLB-02 - Navegação entre sete telas
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-GLB-02-A/final.png, UX-GLB-02-A/final.html, UX-GLB-02-A/acoes.json, UX-GLB-02-A/trace.zip, UX-GLB-02-B/final.png, UX-GLB-02-B/final.html, UX-GLB-02-B/acoes.json, UX-GLB-02-B/trace.zip

## UX-GLB-03 - Busca contextual distinta
A: PASSOU. Assertions do subaceite concluídas
B: FALHOU. Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Limpar filtros', exact: true }) resolved to 2 elements:
    1) <button type="button" data-action="clear-filters">Limpar filtros</button> aka locator('#supply-filter').getByRole('button', { name: 'Limpar filtros' })
    2) <button type="button" data-action="clear-filters">Limpar filtros</button> aka getByRole('button', { name: 'Limpar filtros' }).nth(1)

Call log:
[2m  - waiting for getByRole('button', { name: 'Limpar filtros', exact: true })[22m

Nota: 0.5. Evidências: UX-GLB-03-A/final.png, UX-GLB-03-A/final.html, UX-GLB-03-A/acoes.json, UX-GLB-03-A/trace.zip, UX-GLB-03-B/final.png, UX-GLB-03-B/final.html, UX-GLB-03-B/acoes.json, UX-GLB-03-B/trace.zip

## UX-GLB-04 - Sinalização de demonstração
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-GLB-04-A/final.png, UX-GLB-04-A/final.html, UX-GLB-04-A/acoes.json, UX-GLB-04-A/trace.zip, UX-GLB-04-B/final.png, UX-GLB-04-B/final.html, UX-GLB-04-B/acoes.json, UX-GLB-04-B/trace.zip

## UX-GLB-05 - Estados de carregamento
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-GLB-05-A/final.png, UX-GLB-05-A/final.html, UX-GLB-05-A/acoes.json, UX-GLB-05-A/trace.zip, UX-GLB-05-B/final.png, UX-GLB-05-B/final.html, UX-GLB-05-B/acoes.json, UX-GLB-05-B/trace.zip

## UX-GLB-06 - Estados de erro e nova tentativa
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-GLB-06-A/final.png, UX-GLB-06-A/final.html, UX-GLB-06-A/acoes.json, UX-GLB-06-A/trace.zip, UX-GLB-06-B/final.png, UX-GLB-06-B/final.html, UX-GLB-06-B/acoes.json, UX-GLB-06-B/trace.zip

## UX-GLB-07 - Estados vazios
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-GLB-07-A/final.png, UX-GLB-07-A/final.html, UX-GLB-07-A/acoes.json, UX-GLB-07-A/trace.zip, UX-GLB-07-B/final.png, UX-GLB-07-B/final.html, UX-GLB-07-B/acoes.json, UX-GLB-07-B/trace.zip

## UX-GLB-08 - Feedback de ações
A: PASSOU. Assertions do subaceite concluídas
B: NAO_COMPROVADO. Assertions do subaceite concluídas; o instrumento original prevê confirmação manual não realizada nesta automação
Nota: 0. Evidências: UX-GLB-08-A/final.png, UX-GLB-08-A/final.html, UX-GLB-08-A/acoes.json, UX-GLB-08-A/trace.zip, UX-GLB-08-B/final.png, UX-GLB-08-B/final.html, UX-GLB-08-B/acoes.json, UX-GLB-08-B/trace.zip

## UX-GLB-09 - Acesso por teclado
A: NAO_COMPROVADO. Assertions do subaceite concluídas; o instrumento original prevê confirmação manual não realizada nesta automação
B: NAO_COMPROVADO. Assertions do subaceite concluídas; o instrumento original prevê confirmação manual não realizada nesta automação
Nota: 0. Evidências: UX-GLB-09-A/final.png, UX-GLB-09-A/final.html, UX-GLB-09-A/acoes.json, UX-GLB-09-A/trace.zip, UX-GLB-09-B/final.png, UX-GLB-09-B/final.html, UX-GLB-09-B/acoes.json, UX-GLB-09-B/trace.zip

## UX-GLB-10 - Foco visível e labels
A: PASSOU. Assertions do subaceite concluídas
B: NAO_COMPROVADO. Error: axe registrou itens incompletos que exigem revisão; ver arquivo bruto; o instrumento original prevê confirmação manual não realizada nesta automação
Nota: 0. Evidências: UX-GLB-10-A/A-0.axe.json, UX-GLB-10-A/A-1.axe.json, UX-GLB-10-A/A-2.axe.json, UX-GLB-10-A/A-3.axe.json, UX-GLB-10-A/A-4.axe.json, UX-GLB-10-A/A-5.axe.json, UX-GLB-10-A/A-6.axe.json, UX-GLB-10-A/final.png, UX-GLB-10-A/final.html, UX-GLB-10-A/acoes.json, UX-GLB-10-A/trace.zip, UX-GLB-10-B/contraste-0.axe.json, UX-GLB-10-B/final.png, UX-GLB-10-B/final.html, UX-GLB-10-B/acoes.json, UX-GLB-10-B/trace.zip

## UX-GLB-11 - Layout em três resoluções
A: NAO_COMPROVADO. Assertions do subaceite concluídas; o instrumento original prevê confirmação manual não realizada nesta automação
B: NAO_COMPROVADO. Assertions do subaceite concluídas; o instrumento original prevê confirmação manual não realizada nesta automação
Nota: 0. Evidências: UX-GLB-11-A/tela-0-1440.png, UX-GLB-11-A/tela-1-1440.png, UX-GLB-11-A/tela-2-1440.png, UX-GLB-11-A/tela-3-1440.png, UX-GLB-11-A/tela-4-1440.png, UX-GLB-11-A/tela-5-1440.png, UX-GLB-11-A/tela-6-1440.png, UX-GLB-11-A/tela-0-768.png, UX-GLB-11-A/tela-1-768.png, UX-GLB-11-A/tela-2-768.png, UX-GLB-11-A/tela-3-768.png, UX-GLB-11-A/tela-4-768.png, UX-GLB-11-A/tela-5-768.png, UX-GLB-11-A/tela-6-768.png, UX-GLB-11-A/tela-0-390.png, UX-GLB-11-A/tela-1-390.png, UX-GLB-11-A/tela-2-390.png, UX-GLB-11-A/tela-3-390.png, UX-GLB-11-A/tela-4-390.png, UX-GLB-11-A/tela-5-390.png, UX-GLB-11-A/tela-6-390.png, UX-GLB-11-A/final.png, UX-GLB-11-A/final.html, UX-GLB-11-A/acoes.json, UX-GLB-11-A/trace.zip, UX-GLB-11-B/reflow-0.png, UX-GLB-11-B/reflow-1.png, UX-GLB-11-B/reflow-2.png, UX-GLB-11-B/reflow-3.png, UX-GLB-11-B/reflow-4.png, UX-GLB-11-B/reflow-5.png, UX-GLB-11-B/reflow-6.png, UX-GLB-11-B/final.png, UX-GLB-11-B/final.html, UX-GLB-11-B/acoes.json, UX-GLB-11-B/trace.zip

## UX-GLB-12 - Coerência de fixtures
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-GLB-12-A/final.png, UX-GLB-12-A/final.html, UX-GLB-12-A/acoes.json, UX-GLB-12-A/trace.zip, UX-GLB-12-B/final.png, UX-GLB-12-B/final.html, UX-GLB-12-B/acoes.json, UX-GLB-12-B/trace.zip

## UX-DASH-01 - Título e apresentação
A: PASSOU. Assertions do subaceite concluídas
B: NAO_COMPROVADO. Assertions do subaceite concluídas; o instrumento original prevê confirmação manual não realizada nesta automação
Nota: 0. Evidências: UX-DASH-01-A/final.png, UX-DASH-01-A/final.html, UX-DASH-01-A/acoes.json, UX-DASH-01-A/trace.zip, UX-DASH-01-B/dashboard-1440.png, UX-DASH-01-B/dashboard-768.png, UX-DASH-01-B/dashboard-390.png, UX-DASH-01-B/final.png, UX-DASH-01-B/final.html, UX-DASH-01-B/acoes.json, UX-DASH-01-B/trace.zip

## UX-DASH-02 - Quatro indicadores
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DASH-02-A/final.png, UX-DASH-02-A/final.html, UX-DASH-02-A/acoes.json, UX-DASH-02-A/trace.zip, UX-DASH-02-B/final.png, UX-DASH-02-B/final.html, UX-DASH-02-B/acoes.json, UX-DASH-02-B/trace.zip

## UX-DASH-03 - Fluxo operacional
A: PASSOU. Assertions do subaceite concluídas
B: NAO_COMPROVADO. Assertions do subaceite concluídas; o instrumento original prevê confirmação manual não realizada nesta automação
Nota: 0. Evidências: UX-DASH-03-A/final.png, UX-DASH-03-A/final.html, UX-DASH-03-A/acoes.json, UX-DASH-03-A/trace.zip, UX-DASH-03-B/final.png, UX-DASH-03-B/final.html, UX-DASH-03-B/acoes.json, UX-DASH-03-B/trace.zip

## UX-DASH-04 - Negociações recentes
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DASH-04-A/final.png, UX-DASH-04-A/final.html, UX-DASH-04-A/acoes.json, UX-DASH-04-A/trace.zip, UX-DASH-04-B/final.png, UX-DASH-04-B/final.html, UX-DASH-04-B/acoes.json, UX-DASH-04-B/trace.zip

## UX-DASH-05 - Cotações recentes
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DASH-05-A/final.png, UX-DASH-05-A/final.html, UX-DASH-05-A/acoes.json, UX-DASH-05-A/trace.zip, UX-DASH-05-B/final.png, UX-DASH-05-B/final.html, UX-DASH-05-B/acoes.json, UX-DASH-05-B/trace.zip

## UX-DASH-06 - Atividades recentes
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DASH-06-A/final.png, UX-DASH-06-A/final.html, UX-DASH-06-A/acoes.json, UX-DASH-06-A/trace.zip, UX-DASH-06-B/final.png, UX-DASH-06-B/final.html, UX-DASH-06-B/acoes.json, UX-DASH-06-B/trace.zip

## UX-DASH-07 - Ação nova demanda
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DASH-07-A/final.png, UX-DASH-07-A/final.html, UX-DASH-07-A/acoes.json, UX-DASH-07-A/trace.zip, UX-DASH-07-B/final.png, UX-DASH-07-B/final.html, UX-DASH-07-B/acoes.json, UX-DASH-07-B/trace.zip

## UX-FOR-01 - Indicadores de fornecimento
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FOR-01-A/final.png, UX-FOR-01-A/final.html, UX-FOR-01-A/acoes.json, UX-FOR-01-A/trace.zip, UX-FOR-01-B/final.png, UX-FOR-01-B/final.html, UX-FOR-01-B/acoes.json, UX-FOR-01-B/trace.zip

## UX-FOR-02 - Inventário em tabela
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FOR-02-A/final.png, UX-FOR-02-A/final.html, UX-FOR-02-A/acoes.json, UX-FOR-02-A/trace.zip, UX-FOR-02-B/fornecimentos-formatos.png, UX-FOR-02-B/final.png, UX-FOR-02-B/final.html, UX-FOR-02-B/acoes.json, UX-FOR-02-B/trace.zip

## UX-FOR-03 - Filtrar fornecimentos
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FOR-03-A/final.png, UX-FOR-03-A/final.html, UX-FOR-03-A/acoes.json, UX-FOR-03-A/trace.zip, UX-FOR-03-B/final.png, UX-FOR-03-B/final.html, UX-FOR-03-B/acoes.json, UX-FOR-03-B/trace.zip

## UX-FOR-04 - Painel de inclusão
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FOR-04-A/final.png, UX-FOR-04-A/final.html, UX-FOR-04-A/acoes.json, UX-FOR-04-A/trace.zip, UX-FOR-04-B/final.png, UX-FOR-04-B/final.html, UX-FOR-04-B/acoes.json, UX-FOR-04-B/trace.zip

## UX-FOR-05 - Campos do fornecimento
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FOR-05-A/final.png, UX-FOR-05-A/final.html, UX-FOR-05-A/acoes.json, UX-FOR-05-A/trace.zip, UX-FOR-05-B/final.png, UX-FOR-05-B/final.html, UX-FOR-05-B/acoes.json, UX-FOR-05-B/trace.zip

## UX-FOR-06 - Validações obrigatórias
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FOR-06-A/final.png, UX-FOR-06-A/final.html, UX-FOR-06-A/acoes.json, UX-FOR-06-A/trace.zip, UX-FOR-06-B/final.png, UX-FOR-06-B/final.html, UX-FOR-06-B/acoes.json, UX-FOR-06-B/trace.zip

## UX-FOR-07 - Publicação demonstrativa
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FOR-07-A/final.png, UX-FOR-07-A/final.html, UX-FOR-07-A/acoes.json, UX-FOR-07-A/trace.zip, UX-FOR-07-B/final.png, UX-FOR-07-B/final.html, UX-FOR-07-B/acoes.json, UX-FOR-07-B/trace.zip

## UX-FOR-08 - Paginação coerente
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FOR-08-A/final.png, UX-FOR-08-A/final.html, UX-FOR-08-A/acoes.json, UX-FOR-08-A/trace.zip, UX-FOR-08-B/final.png, UX-FOR-08-B/final.html, UX-FOR-08-B/acoes.json, UX-FOR-08-B/trace.zip

## UX-DEM-01 - Wizard de três etapas
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DEM-01-A/final.png, UX-DEM-01-A/final.html, UX-DEM-01-A/acoes.json, UX-DEM-01-A/trace.zip, UX-DEM-01-B/final.png, UX-DEM-01-B/final.html, UX-DEM-01-B/acoes.json, UX-DEM-01-B/trace.zip

## UX-DEM-02 - Campos iniciais
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DEM-02-A/final.png, UX-DEM-02-A/final.html, UX-DEM-02-A/acoes.json, UX-DEM-02-A/trace.zip, UX-DEM-02-B/final.png, UX-DEM-02-B/final.html, UX-DEM-02-B/acoes.json, UX-DEM-02-B/trace.zip

## UX-DEM-03 - Seleção tipo de demanda
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DEM-03-A/final.png, UX-DEM-03-A/final.html, UX-DEM-03-A/acoes.json, UX-DEM-03-A/trace.zip, UX-DEM-03-B/final.png, UX-DEM-03-B/final.html, UX-DEM-03-B/acoes.json, UX-DEM-03-B/trace.zip

## UX-DEM-04 - Campos condicionais
A: PASSOU. Assertions do subaceite concluídas
B: NAO_COMPROVADO. Error: Não há contrato observável de payload para confirmar ausência de recorrência no objeto interno.
Nota: 0. Evidências: UX-DEM-04-A/final.png, UX-DEM-04-A/final.html, UX-DEM-04-A/acoes.json, UX-DEM-04-A/trace.zip, UX-DEM-04-B/final.png, UX-DEM-04-B/final.html, UX-DEM-04-B/acoes.json, UX-DEM-04-B/trace.zip

## UX-DEM-05 - Validação de datas
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DEM-05-A/final.png, UX-DEM-05-A/final.html, UX-DEM-05-A/acoes.json, UX-DEM-05-A/trace.zip, UX-DEM-05-B/final.png, UX-DEM-05-B/final.html, UX-DEM-05-B/acoes.json, UX-DEM-05-B/trace.zip

## UX-DEM-06 - Resumo dinâmico
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DEM-06-A/final.png, UX-DEM-06-A/final.html, UX-DEM-06-A/acoes.json, UX-DEM-06-A/trace.zip, UX-DEM-06-B/final.png, UX-DEM-06-B/final.html, UX-DEM-06-B/acoes.json, UX-DEM-06-B/trace.zip

## UX-DEM-07 - Guardar rascunho
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DEM-07-A/final.png, UX-DEM-07-A/final.html, UX-DEM-07-A/acoes.json, UX-DEM-07-A/trace.zip, UX-DEM-07-B/final.png, UX-DEM-07-B/final.html, UX-DEM-07-B/acoes.json, UX-DEM-07-B/trace.zip

## UX-DEM-08 - Revisão e conclusão
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-DEM-08-A/final.png, UX-DEM-08-A/final.html, UX-DEM-08-A/acoes.json, UX-DEM-08-A/trace.zip, UX-DEM-08-B/final.png, UX-DEM-08-B/final.html, UX-DEM-08-B/acoes.json, UX-DEM-08-B/trace.zip

## UX-NEG-01 - Identificação e fase
A: FALHOU. AssertionError [ERR_ASSERTION]: Etapas da negociação exigidas em A devem estar representadas
B: FALHOU. AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

true !== false

Nota: 0. Evidências: UX-NEG-01-A/final.png, UX-NEG-01-A/final.html, UX-NEG-01-A/acoes.json, UX-NEG-01-A/trace.zip, UX-NEG-01-B/final.png, UX-NEG-01-B/final.html, UX-NEG-01-B/acoes.json, UX-NEG-01-B/trace.zip

## UX-NEG-02 - Três propostas
A: PASSOU. Assertions do subaceite concluídas
B: FALHOU. TimeoutError: locator.innerText: Timeout 7000ms exceeded.
Call log:
[2m  - waiting for locator('.proposal:first-child')[22m

Nota: 0.5. Evidências: UX-NEG-02-A/final.png, UX-NEG-02-A/final.html, UX-NEG-02-A/acoes.json, UX-NEG-02-A/trace.zip, UX-NEG-02-B/final.png, UX-NEG-02-B/final.html, UX-NEG-02-B/acoes.json, UX-NEG-02-B/trace.zip

## UX-NEG-03 - Destaque de proposta
A: PASSOU. Assertions do subaceite concluídas
B: NAO_COMPROVADO. Assertions do subaceite concluídas; o instrumento original prevê confirmação manual não realizada nesta automação
Nota: 0. Evidências: UX-NEG-03-A/final.png, UX-NEG-03-A/final.html, UX-NEG-03-A/acoes.json, UX-NEG-03-A/trace.zip, UX-NEG-03-B/final.png, UX-NEG-03-B/final.html, UX-NEG-03-B/acoes.json, UX-NEG-03-B/trace.zip

## UX-NEG-04 - Ordenação de propostas
A: PASSOU. Assertions do subaceite concluídas
B: FALHOU. AssertionError [ERR_ASSERTION]: Seleção deve preservar foco

false !== true

Nota: 0.5. Evidências: UX-NEG-04-A/final.png, UX-NEG-04-A/final.html, UX-NEG-04-A/acoes.json, UX-NEG-04-A/trace.zip, UX-NEG-04-B/final.png, UX-NEG-04-B/final.html, UX-NEG-04-B/acoes.json, UX-NEG-04-B/trace.zip

## UX-NEG-05 - Resumo da demanda
A: PASSOU. Assertions do subaceite concluídas
B: FALHOU. AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

1 !== 0

Nota: 0.5. Evidências: UX-NEG-05-A/final.png, UX-NEG-05-A/final.html, UX-NEG-05-A/acoes.json, UX-NEG-05-A/trace.zip, UX-NEG-05-B/final.png, UX-NEG-05-B/final.html, UX-NEG-05-B/acoes.json, UX-NEG-05-B/trace.zip

## UX-NEG-06 - Contraoferta simulada
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-NEG-06-A/final.png, UX-NEG-06-A/final.html, UX-NEG-06-A/acoes.json, UX-NEG-06-A/trace.zip, UX-NEG-06-B/final.png, UX-NEG-06-B/final.html, UX-NEG-06-B/acoes.json, UX-NEG-06-B/trace.zip

## UX-NEG-07 - Seleção de fornecedor
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-NEG-07-A/final.png, UX-NEG-07-A/final.html, UX-NEG-07-A/acoes.json, UX-NEG-07-A/trace.zip, UX-NEG-07-B/final.png, UX-NEG-07-B/final.html, UX-NEG-07-B/acoes.json, UX-NEG-07-B/trace.zip

## UX-NEG-08 - Validade de proposta
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-NEG-08-A/final.png, UX-NEG-08-A/final.html, UX-NEG-08-A/acoes.json, UX-NEG-08-A/trace.zip, UX-NEG-08-B/final.png, UX-NEG-08-B/final.html, UX-NEG-08-B/acoes.json, UX-NEG-08-B/trace.zip

## UX-PED-01 - Identificação e status
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-PED-01-A/final.png, UX-PED-01-A/final.html, UX-PED-01-A/acoes.json, UX-PED-01-A/trace.zip, UX-PED-01-B/final.png, UX-PED-01-B/final.html, UX-PED-01-B/acoes.json, UX-PED-01-B/trace.zip

## UX-PED-02 - Linha do tempo
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-PED-02-A/final.png, UX-PED-02-A/final.html, UX-PED-02-A/acoes.json, UX-PED-02-A/trace.zip, UX-PED-02-B/final.png, UX-PED-02-B/final.html, UX-PED-02-B/acoes.json, UX-PED-02-B/trace.zip

## UX-PED-03 - Itens e quantidades
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-PED-03-A/final.png, UX-PED-03-A/final.html, UX-PED-03-A/acoes.json, UX-PED-03-A/trace.zip, UX-PED-03-B/final.png, UX-PED-03-B/final.html, UX-PED-03-B/acoes.json, UX-PED-03-B/trace.zip

## UX-PED-04 - Cálculo de subtotal e total
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-PED-04-A/final.png, UX-PED-04-A/final.html, UX-PED-04-A/acoes.json, UX-PED-04-A/trace.zip, UX-PED-04-B/final.png, UX-PED-04-B/final.html, UX-PED-04-B/acoes.json, UX-PED-04-B/trace.zip

## UX-PED-05 - Fornecedor e entrega
A: FALHOU. Error: locator.innerText: Error: strict mode violation: locator('aside') resolved to 2 elements:
    1) <aside class="sidebar" aria-label="Menu lateral">…</aside> aka getByRole('complementary', { name: 'Menu lateral' })
    2) <aside>…</aside> aka getByRole('complementary').filter({ hasText: 'Fornecedor e' })

Call log:
[2m  - waiting for locator('aside')[22m

B: FALHOU. Error: locator.innerText: Error: strict mode violation: locator('aside') resolved to 2 elements:
    1) <aside class="sidebar" aria-label="Menu lateral">…</aside> aka getByRole('complementary', { name: 'Menu lateral' })
    2) <aside>…</aside> aka getByRole('complementary').filter({ hasText: 'Fornecedor e' })

Call log:
[2m  - waiting for locator('aside')[22m

Nota: 0. Evidências: UX-PED-05-A/final.png, UX-PED-05-A/final.html, UX-PED-05-A/acoes.json, UX-PED-05-A/trace.zip, UX-PED-05-B/final.png, UX-PED-05-B/final.html, UX-PED-05-B/acoes.json, UX-PED-05-B/trace.zip

## UX-PED-06 - Histórico consistente
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-PED-06-A/final.png, UX-PED-06-A/final.html, UX-PED-06-A/acoes.json, UX-PED-06-A/trace.zip, UX-PED-06-B/final.png, UX-PED-06-B/final.html, UX-PED-06-B/acoes.json, UX-PED-06-B/trace.zip

## UX-PED-07 - Ações de cabeçalho
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-PED-07-A/final.png, UX-PED-07-A/final.html, UX-PED-07-A/acoes.json, UX-PED-07-A/trace.zip, UX-PED-07-B/final.png, UX-PED-07-B/final.html, UX-PED-07-B/acoes.json, UX-PED-07-B/trace.zip

## UX-FRT-01 - Filtros de carga
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FRT-01-A/final.png, UX-FRT-01-A/final.html, UX-FRT-01-A/acoes.json, UX-FRT-01-A/trace.zip, UX-FRT-01-B/final.png, UX-FRT-01-B/final.html, UX-FRT-01-B/acoes.json, UX-FRT-01-B/trace.zip

## UX-FRT-02 - Listagem de fretes
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FRT-02-A/final.png, UX-FRT-02-A/final.html, UX-FRT-02-A/acoes.json, UX-FRT-02-A/trace.zip, UX-FRT-02-B/final.png, UX-FRT-02-B/final.html, UX-FRT-02-B/acoes.json, UX-FRT-02-B/trace.zip

## UX-FRT-03 - Filtragem correta
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FRT-03-A/final.png, UX-FRT-03-A/final.html, UX-FRT-03-A/acoes.json, UX-FRT-03-A/trace.zip, UX-FRT-03-B/final.png, UX-FRT-03-B/final.html, UX-FRT-03-B/acoes.json, UX-FRT-03-B/trace.zip

## UX-FRT-04 - Seleção de carga
A: FALHOU. Error: locator.innerText: Error: strict mode violation: locator('aside') resolved to 2 elements:
    1) <aside class="sidebar" aria-label="Menu lateral">…</aside> aka getByRole('complementary', { name: 'Menu lateral' })
    2) <aside>…</aside> aka getByRole('complementary').filter({ hasText: 'Enviar cotaçãoFRT-01 · Soja' })

Call log:
[2m  - waiting for locator('aside')[22m

B: PASSOU. Assertions do subaceite concluídas
Nota: 0. Evidências: UX-FRT-04-A/final.png, UX-FRT-04-A/final.html, UX-FRT-04-A/acoes.json, UX-FRT-04-A/trace.zip, UX-FRT-04-B/final.png, UX-FRT-04-B/final.html, UX-FRT-04-B/acoes.json, UX-FRT-04-B/trace.zip

## UX-FRT-05 - Formulário cotação
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FRT-05-A/final.png, UX-FRT-05-A/final.html, UX-FRT-05-A/acoes.json, UX-FRT-05-A/trace.zip, UX-FRT-05-B/final.png, UX-FRT-05-B/final.html, UX-FRT-05-B/acoes.json, UX-FRT-05-B/trace.zip

## UX-FRT-06 - Validação do envio
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FRT-06-A/final.png, UX-FRT-06-A/final.html, UX-FRT-06-A/acoes.json, UX-FRT-06-A/trace.zip, UX-FRT-06-B/final.png, UX-FRT-06-B/final.html, UX-FRT-06-B/acoes.json, UX-FRT-06-B/trace.zip

## UX-FRT-07 - Envio com feedback
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-FRT-07-A/final.png, UX-FRT-07-A/final.html, UX-FRT-07-A/acoes.json, UX-FRT-07-A/trace.zip, UX-FRT-07-B/final.png, UX-FRT-07-B/final.html, UX-FRT-07-B/acoes.json, UX-FRT-07-B/trace.zip

## UX-FRT-08 - Mudança de carga segura
A: FALHOU. AssertionError [ERR_ASSERTION]: The input did not match the regular expression /Descartar e trocar.*Continuar editando|Continuar editando.*Descartar e trocar/. Input:

'Alterações não salvas\n' +
  '\n' +
  'Trocar a carga descarta a cotação não enviada.\n' +
  '\n' +
  'Continuar editando\n' +
  'Descartar e trocar'

B: PASSOU. Assertions do subaceite concluídas
Nota: 0. Evidências: UX-FRT-08-A/final.png, UX-FRT-08-A/final.html, UX-FRT-08-A/acoes.json, UX-FRT-08-A/trace.zip, UX-FRT-08-B/final.png, UX-FRT-08-B/final.html, UX-FRT-08-B/acoes.json, UX-FRT-08-B/trace.zip

## UX-RAS-01 - Identificação da entrega
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-RAS-01-A/final.png, UX-RAS-01-A/final.html, UX-RAS-01-A/acoes.json, UX-RAS-01-A/trace.zip, UX-RAS-01-B/final.png, UX-RAS-01-B/final.html, UX-RAS-01-B/acoes.json, UX-RAS-01-B/trace.zip

## UX-RAS-02 - Resumo de viagem
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-RAS-02-A/final.png, UX-RAS-02-A/final.html, UX-RAS-02-A/acoes.json, UX-RAS-02-A/trace.zip, UX-RAS-02-B/final.png, UX-RAS-02-B/final.html, UX-RAS-02-B/acoes.json, UX-RAS-02-B/trace.zip

## UX-RAS-03 - Mapa demonstrativo
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-RAS-03-A/final.png, UX-RAS-03-A/final.html, UX-RAS-03-A/acoes.json, UX-RAS-03-A/trace.zip, UX-RAS-03-B/final.png, UX-RAS-03-B/final.html, UX-RAS-03-B/acoes.json, UX-RAS-03-B/trace.zip

## UX-RAS-04 - Linha do tempo
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-RAS-04-A/final.png, UX-RAS-04-A/final.html, UX-RAS-04-A/acoes.json, UX-RAS-04-A/trace.zip, UX-RAS-04-B/final.png, UX-RAS-04-B/final.html, UX-RAS-04-B/acoes.json, UX-RAS-04-B/trace.zip

## UX-RAS-05 - Dados da carga
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-RAS-05-A/final.png, UX-RAS-05-A/final.html, UX-RAS-05-A/acoes.json, UX-RAS-05-A/trace.zip, UX-RAS-05-B/final.png, UX-RAS-05-B/final.html, UX-RAS-05-B/acoes.json, UX-RAS-05-B/trace.zip

## UX-RAS-06 - Motorista e veículo
A: PASSOU. Assertions do subaceite concluídas
B: NAO_COMPROVADO. Assertions do subaceite concluídas; o instrumento original prevê confirmação manual não realizada nesta automação
Nota: 0. Evidências: UX-RAS-06-A/final.png, UX-RAS-06-A/final.html, UX-RAS-06-A/acoes.json, UX-RAS-06-A/trace.zip, UX-RAS-06-B/final.png, UX-RAS-06-B/final.html, UX-RAS-06-B/acoes.json, UX-RAS-06-B/trace.zip

## UX-RAS-07 - Documentos simulados
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-RAS-07-A/final.png, UX-RAS-07-A/final.html, UX-RAS-07-A/acoes.json, UX-RAS-07-A/trace.zip, UX-RAS-07-B/final.png, UX-RAS-07-B/final.html, UX-RAS-07-B/acoes.json, UX-RAS-07-B/trace.zip

## UX-RAS-08 - Reportar ocorrência
A: PASSOU. Assertions do subaceite concluídas
B: PASSOU. Assertions do subaceite concluídas
Nota: 1. Evidências: UX-RAS-08-A/final.png, UX-RAS-08-A/final.html, UX-RAS-08-A/acoes.json, UX-RAS-08-A/trace.zip, UX-RAS-08-B/final.png, UX-RAS-08-B/final.html, UX-RAS-08-B/acoes.json, UX-RAS-08-B/trace.zip
