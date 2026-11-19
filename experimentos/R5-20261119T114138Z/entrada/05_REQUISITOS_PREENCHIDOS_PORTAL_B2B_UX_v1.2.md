# Estudo de caso preenchido - Portal B2B UX/frontend

**Versão:** 1.2.0 (prospectiva, rascunho) - 2026-11-13. Segue o modelo v1.2.0. Deriva da v1.1 (21/10/2026), que permanece intacta como registro histórico; as mudanças estão em "Notas de versão" ao final. Os 66 IDs, comportamentos, A/B, criticidades e pesos da v1.1 **não** mudaram. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Estado:** requisitos candidatos; aprovação e avaliação formal pendentes; baseline não congelada.

## A. Objetivo e limite

Especificar um frontend demonstrativo para sete telas do Portal B2B. Não medir backend, autenticação real, Kafka, GPS, pagamentos ou emissão fiscal. O aceite do recorte pelo professor é uma pendência externa. Os requisitos abaixo continuam candidatos.

## B. Fontes, autoridade e aprovação

A transcrição do enunciado orienta as quatro entregas. As sete imagens demonstram aparência, não comportamento executado ou aprovação. O diagrama de arquitetura contextualiza o produto completo. A referência UX anterior é histórica: apenas o conteúdo explicitamente incorporado nesta versão poderá se tornar normativo após aprovação.

Ordem de autoridade proposta: enunciado oficial confirmado e decisões assinadas; CASO e contrato operacional v1.1; inventário/rubrica e casos TC; imagens como referência visual. Conflitos entre itens da baseline bloqueiam a geração e exigem revisão, não escolha silenciosa do agente.

Todos os requisitos continuam CANDIDATO_REVISAO. A solicitação de correção documental não foi tratada como assinatura docente ou do QA. O registro `06_DECISOES_E_CONTRATOS_UX.md` separa escolhas técnicas propostas de aprovações externas.

## C. Escopo

Sete telas, shell, navegação definida, formulários e estados simulados, dados fictícios, responsividade e acessibilidade no recorte. Produtos/Empresas e outras telas sem referência não recebem implementação produtiva por inferência. Ações indisponíveis devem ser explicadas. Não existe autorização real de servidor neste demo.

## D. Perfis

Comprador: dashboard, demanda, negociação, pedido e entrega. Fornecedor: gestão de fornecimentos. Transportadora: solicitações/cotações de frete. O seletor de perfil é demonstrativo, visível, sem senha e sem alegação de segurança. Navegar para tela de outro perfil exige troca explícita do contexto demo; não trocar silenciosamente.

**Regras de navegação por perfil** (modelo v1.2, seção D). Tela inicial: Comprador `/dashboard`; Fornecedor `/fornecimentos`; Transportadora `/fretes/solicitacoes`.
1. **Acesso direto a rota de outro perfil:** bloqueio com explicação e botão explícito de troca de contexto (NAV-01, v1.1). Estado CANDIDATO_REVISAO.
2. **Troca explícita de perfil** (seletor ou entrada demonstrativa): vai à tela inicial do novo perfil; se a tela atual já pertence ao novo perfil, permanece. Estado **PROPOSTO** (origem: defeito de UX confirmado em 2026-11-12, DEC-S2-03). Não acrescenta nem altera nenhum dos 66 critérios; se o ratificador não a aprovar, a regra 2 passa a `PERMANECER` e a v1.2 é reemitida antes do congelamento.
3. **Alterações não salvas ao trocar de perfil:** pedir confirmação (Descartar / Continuar editando) antes de descartar.
A rota `/entrada` (entrada demonstrativa com os três perfis, sem login) é opcional, estado PROPOSTO, e **não** altera a matriz de sete telas. Perfil escolhido não é segurança: o produto é demonstração.

## E. Ambiente e qualidade

Preservar a stack do repositório quando existir. Projeto novo: React/TypeScript/Vite é opção candidata, não requisito docente. Modelo LLM, versões, sistema operacional e comandos reais serão registrados antes da rodada. Matriz obrigatória proposta: Chromium em 1440x900, 768x1024 e 390x844; zoom 200% no desktop e inspeção de reflow 320 CSS px. Outros navegadores são exploratórios, salvo revisão anterior ao congelamento.

**Stack:** SUGERIDA (HTML/CSS/JavaScript sem dependências ou outra stack enxuta justificada no README do produto); não é obrigatória. **Pasta de saída:** a indicada pelo protocolo da rodada (diretório novo e isolado). **Comandos esperados** (documentados no README do produto): instalar (comando declarado pelo produto, ou nenhum se não houver dependências); iniciar servidor local (porta lida da variável `PORT`, padrão 4178; URL base `http://127.0.0.1:<PORT>`; rotas exatamente as do NAV-01; recarga em qualquer rota funciona); testar (comando declarado pelo produto). **Estrutura de saída esperada:** README do produto, código-fonte, testes do próprio produto, `BLOQUEIOS.md`, `LOG_GERACAO.md`. Estas linhas são PROPOSTAS (permitem executar e medir; não acrescentam critério).

## F. Jornadas

J1: fornecedor abre lista, filtra, cadastra oferta e recebe confirmação demo. J2: comprador registra demanda única ou recorrente, revisa e publica em memória. J3: comprador abre negociação independente, compara, contrapropõe e seleciona fornecedor. J4: consulta pedido histórico independente. J5: transportadora filtra carga, cota e recebe protocolo demo. J6: comprador acompanha entrega independente e registra ocorrência simulada. Os registros históricos não são encadeados artificialmente numa transação única.

Falha em formulário preserva conteúdo e permite retry; cancelamento não cria registro. Cenários e relações estão em DADOS-01 do contrato operacional e no JSON de fixtures.

## G. Requisitos, aceites e rastreabilidade

Cada requisito tem dois subaceites: A é o núcleo; B é complemento explícito (`<ID>/A` e `<ID>/B`). Resultado de cada subaceite: `PASSOU`, `FALHOU` ou `NAO_COMPROVADO` (só existe após avaliação real; antes é `NAO_AVALIADO`, que não vale zero). Nota 1 exige A `PASSOU` e B `PASSOU`; 0,5 exige A `PASSOU` e B `FALHOU` (executado, falha documentada); 0 quando A `FALHOU` ou A ou B `NAO_COMPROVADO`. Não atribuir 0,5 por mera impressão de atendimento parcial. Em critérios que mencionam todas as telas/combinações, A exige todas elas.

**Veto:** em requisito de Criticidade `CRITICO`, nota 0 bloqueia a prontidão mesmo com conformidade acima do limiar; meia nota em crítico não veta automaticamente (o avaliador relata o defeito). A nota e o cálculo de conformidade **não** são requisitos do produto: o produto não implementa pontuação.

IDs preservados da v1.1. Os IDs `UX-…` são próprios deste estudo de caso (o modelo permite outros formatos). Nenhuma avaliação anterior pode ser transplantada para esta versão.

### UX-GLB-01 - Shell persistente

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-01..07; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir as sete rotas da tabela NAV-01 com perfis demo indicados.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Cada rota mantém marca, cabeçalho, usuário e menu com o mesmo alinhamento e nomes.

**CA-B (complemento):** Recarregar a URL e voltar no navegador preserva o shell e o item ativo; nenhum conteúdo fica escondido pelo cabeçalho.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-01. **Evidência:** Inspeção por rota + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-02 - Navegação entre sete telas

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-01..07; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Percorrer os links das sete rotas, incluindo demanda nova, detalhe de negociação, pedido e entrega.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Todos os destinos internos definidos em NAV-01 abrem o contexto esperado e permitem retorno.

**CA-B (complemento):** Produtos/Empresas e ações fora do recorte ficam indisponíveis com explicação; URL desconhecida mostra mensagem e retorno ao dashboard.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-02. **Evidência:** E2E de navegação, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-03 - Busca contextual distinta

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-02,UX-06; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Pesquisar soja e depois texto inexistente nas listas de fornecimento e frete.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: A lista local filtra o campo previsto sem alterar a busca global nem navegar para outra tela.

**CA-B (complemento):** Limpar consulta restaura dados e preserva o perfil; campo global é demonstrativo, sem promessa de busca real.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-03. **Evidência:** Componente + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-04 - Sinalização de demonstração

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Publicar oferta, demanda, contraproposta, cotação e ocorrência no demo.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Antes e após cada ação o usuário encontra indicação visível de simulação; não há confirmação de transação real.

**CA-B (complemento):** Mapa, documentos e seletor de perfil também são identificados como demonstração, sem autenticação/GPS real.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-04. **Evidência:** Inspeção + rede mock, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-05 - Estados de carregamento

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Ativar atraso mock de 800 ms e abrir cada bloco assíncrono das sete telas.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Durante a espera existe loading identificável; o conteúdo é exibido ao terminar a espera.

**CA-B (complemento):** Enviar formulário durante loading não cria segunda operação; carregamento não elimina valores já digitados.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-05. **Evidência:** Componentes + fake timers, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-06 - Estados de erro e nova tentativa

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Ativar falha mock na carga de lista e no envio de cada formulário.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Erro informa falha e oferece Tentar novamente, sem anunciar sucesso.

**CA-B (complemento):** Desativar a falha e repetir mantém dados digitados e conclui uma única operação, sem loop automático.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-06. **Evidência:** E2E negativo/recuperação, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-07 - Estados vazios

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Ativar listas vazias e executar busca sem correspondência.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Cada lista vazia apresenta mensagem de ausência, sem tabela quebrada nem indicador de sucesso falso.

**CA-B (complemento):** Quando há filtro ativo, Limpar filtros restaura dados; quando não há dados, ação de cadastro aparece somente no contexto permitido.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-07. **Evidência:** Componente + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-08 - Feedback de ações

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Salvar rascunho, publicar e confirmar nos fluxos do recorte.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Cada ação concluída apresenta mensagem textual de sucesso ou falha compatível com o estado local.

**CA-B (complemento):** Mensagem é anunciável por tecnologia assistiva, não depende só de cor e não apaga dados em falha.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-08. **Evidência:** Componente + inspeção manual, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-09 - Acesso por teclado

**Tipo:** RNF. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Executar por teclado cada ação primária nas sete telas sem mouse.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Tab alcança links/inputs/botões, Enter/Espaço ativa controles adequados, sem armadilha de teclado.

**CA-B (complemento):** Drawers/modais recebem foco, fecham por Escape quando seguro e devolvem foco ao gatilho; ordem acompanha a leitura.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-09. **Evidência:** Manual + E2E teclado, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-10 - Foco visível e labels

**Tipo:** RNF. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Inspecionar nomes acessíveis, erros, semântica e contraste nas sete rotas.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Inputs têm labels associados, botões nome acessível, foco visível e erros relacionados ao campo.

**CA-B (complemento):** Textos atendem os limites de contraste definidos em QUAL-01, status usam texto/ícone e semântica de página/tabela é validada manualmente.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-10. **Evidência:** axe + checklist manual + contraste, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-11 - Layout em três resoluções

**Tipo:** RNF. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir sete rotas em 1440x900, 768x1024 e 390x844.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Todas as 21 combinações permitem ler dados e usar ações primárias sem corte nem scroll horizontal da página.

**CA-B (complemento):** Zoom de 200% em desktop e reflow em 320 CSS px preservam conteúdo essencial; tabelas podem ter scroll próprio identificado.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-11. **Evidência:** Screenshots + interação manual, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-GLB-12 - Coerência de fixtures

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Perfil definido em NAV-01; `todas as rotas NAV-01`. **Pré-condição:** demo resetado, fixture TODAS e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Conferir entidades e relacionamentos da fixture aprovada.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: IDs são únicos; referências existem; quantidades, valores, fornecedor, destino e datas concordam dentro de cada cenário.

**CA-B (complemento):** Eventos relativos usam o relógio do cenário e não o relógio real; cenários independentes não são ligados como a mesma operação.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-GLB-12. **Evidência:** Unitário de dados + conferência, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DASH-01 - Título e apresentação

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-01; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/dashboard`. **Pré-condição:** demo resetado, fixture DASH-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir /dashboard como comprador.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: H1 Visão geral e texto de contexto da página estão presentes.

**CA-B (complemento):** Título sem duplicação de H1 e apresentação continuam legíveis nas três resoluções.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DASH-01. **Evidência:** Inspeção DOM + visual, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DASH-02 - Quatro indicadores

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-01; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/dashboard`. **Pré-condição:** demo resetado, fixture DASH-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir dashboard com fixture DASH-A.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Quatro cards exibem 12 demandas, 8 negociações, 15 pedidos e 6 cotações com rótulos corretos.

**CA-B (complemento):** Período abril/2025, bases anteriores 10/7/14/4 e variações arredondadas 20/14/7/50% são explícitos; tabela é amostra, não total dos KPIs.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DASH-02. **Evidência:** Unitário + inspeção, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DASH-03 - Fluxo operacional

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-01; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/dashboard`. **Pré-condição:** demo resetado, fixture DASH-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Inspecionar o bloco Fluxo operacional.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Demanda concluída, Negociação em andamento e Pedido/entrega pendente aparecem nessa ordem.

**CA-B (complemento):** Texto informa que é visão ilustrativa de fluxo; não altera nem substitui status de pedido específico.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DASH-03. **Evidência:** Inspeção visual/manual, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DASH-04 - Negociações recentes

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-01; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/dashboard`. **Pré-condição:** demo resetado, fixture DASH-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir negociações recentes.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: A tabela apresenta produto/serviço, tipo, fornecedor, valor, status e atualização legíveis.

**CA-B (complemento):** A ação Abrir do cenário NG-2048 chega à negociação correspondente; ações de registros sem detalhe no recorte são indisponíveis e explicadas.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DASH-04. **Evidência:** Componente + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DASH-05 - Cotações recentes

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-01; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/dashboard`. **Pré-condição:** demo resetado, fixture DASH-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Inspecionar cotações recentes do dashboard.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Cada registro mostra origem, destino, carga, menor valor e status da fixture.

**CA-B (complemento):** Registros são amostra rotulada; acesso a Fretes abre a lista aprovada sem sugerir contratação efetiva.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DASH-05. **Evidência:** Componente + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DASH-06 - Atividades recentes

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-01; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/dashboard`. **Pré-condição:** demo resetado, fixture DASH-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir atividades recentes usando REFERENCE_DATE do dashboard.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Eventos aparecem do mais recente ao mais antigo, com tempo relativo coerente.

**CA-B (complemento):** Atividade de PD-4578 identifica AgroBrasil, igual ao pedido; eventos sem objeto do recorte não criam links quebrados.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DASH-06. **Evidência:** Unitário temporal + inspeção, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DASH-07 - Ação nova demanda

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-01; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/dashboard`. **Pré-condição:** demo resetado, fixture DASH-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Acionar Nova demanda no dashboard.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Abre /demandas/nova na etapa Informações sem submissão automática.

**CA-B (complemento):** Voltar ao dashboard funciona por navegação; alterações não salvas recebem a regra de abandono DEC-UX-04.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DASH-07. **Evidência:** E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FOR-01 - Indicadores de fornecimento

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-02; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Fornecedor; `/fornecimentos`. **Pré-condição:** demo resetado, fixture FOR-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir fornecimentos com as oito linhas de FOR-A.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: KPIs calculados exibem cinco ativos, 6900 t disponíveis, dois em negociação e três abaixo de 500 t.

**CA-B (complemento):** Contagens representam a mesma lista completa antes de filtros; publicar item válido recalcula KPIs com a regra de estoque proposta.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FOR-01. **Evidência:** Unitário + componente, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FOR-02 - Inventário em tabela

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-02; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Fornecedor; `/fornecimentos`. **Pré-condição:** demo resetado, fixture FOR-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir a lista de fornecimentos.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Oito linhas exibem produto, categoria, origem, quantidade/unidade, preço, status e atualização.

**CA-B (complemento):** Valores e unidades são formatados em pt-BR sem corte; coluna de ações tem nomes acessíveis.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FOR-02. **Evidência:** Inspeção + componente, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FOR-03 - Filtrar fornecimentos

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-02; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Fornecedor; `/fornecimentos`. **Pré-condição:** demo resetado, fixture FOR-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Aplicar busca soja, categoria Grãos e status Ativo.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Somente registros que atendem simultaneamente aos filtros ficam visíveis.

**CA-B (complemento):** Busca sem resultados mostra vazio; limpar restaura oito linhas; comparação textual ignora maiúsculas e acentos.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FOR-03. **Evidência:** Unitário de filtro + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FOR-04 - Painel de inclusão

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-02; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Fornecedor; `/fornecimentos`. **Pré-condição:** demo resetado, fixture FOR-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Acionar Novo fornecimento no perfil fornecedor.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Drawer abre sobre a lista, com título, Fechar e foco inicial previsível.

**CA-B (complemento):** Escape/Fechar devolvem foco; com alterações há escolha Descartar ou Continuar editando.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FOR-04. **Evidência:** Componente + teclado, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FOR-05 - Campos do fornecimento

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-02; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Fornecedor; `/fornecimentos`. **Pré-condição:** demo resetado, fixture FOR-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Inspecionar drawer de fornecimento.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Produto, quantidade, unidade, preço e origem são campos obrigatórios com labels visíveis.

**CA-B (complemento):** Quantidade aceita até três casas decimais e preço até duas; unidade é explicitada junto ao preço e compatível com a fixture.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FOR-05. **Evidência:** Componente + schema, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FOR-06 - Validações obrigatórias

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Fornecedor; `/fornecimentos`. **Pré-condição:** demo resetado, fixture FOR-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Tentar publicar com campo vazio, quantidade 0/-1 e preço inválido.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Nenhum item é criado; campos inválidos recebem mensagem textual e foco no primeiro erro.

**CA-B (complemento):** Corrigir para soja, 2 t, R$150,00/t e Sorriso-MT permite envio; dupla ativação não duplica registro.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FOR-06. **Evidência:** Schema + E2E negativo, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FOR-07 - Publicação demonstrativa

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Fornecedor; `/fornecimentos`. **Pré-condição:** demo resetado, fixture FOR-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Publicar os dados válidos de FOR-VALIDO.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Um registro novo aparece na lista em memória e há mensagem Fornecimento publicado em demonstração.

**CA-B (complemento):** Drawer fecha, KPIs são atualizados e mudança permanece na sessão; reset demo restaura fixture original.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FOR-07. **Evidência:** E2E positivo, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FOR-08 - Paginação coerente

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-02; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Fornecedor; `/fornecimentos`. **Pré-condição:** demo resetado, fixture FOR-PAG; trocar explicitamente para FOR-A no subcaso B com oito itens e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Usar fixture FOR-PAG com 12 registros e página de tamanho 10.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Página 1 exibe 1-10 de 12, página 2 exibe 11-12 de 12 e controles respeitam limites.

**CA-B (complemento):** Filtrar redefine página para 1 e total visível; após reset explícito com FOR-A, a base de oito itens não permite avançar.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FOR-08. **Evidência:** Componente + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DEM-01 - Wizard de três etapas

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-03; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/demandas/nova`. **Pré-condição:** demo resetado, fixture DEM-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Iniciar demanda única e depois recorrente.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Stepper contém Informações, Recorrência e Revisão; dados básicos ficam na etapa 1 e frequência/fim somente na etapa 2.

**CA-B (complemento):** Demanda única pula a etapa 2, marcada Não aplicável; voltar preserva dados e etapas futuras não pulam validações.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DEM-01. **Evidência:** E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DEM-02 - Campos iniciais

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-03; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/demandas/nova`. **Pré-condição:** demo resetado, fixture DEM-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Preencher produto, quantidade, unidade, local e data na etapa 1.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Todos os cinco campos são obrigatórios; quantidade deve ser positiva e a data não anterior ao relógio fixo.

**CA-B (complemento):** Dados inválidos impedem continuar, não geram demanda e recebem erro acessível; unidade t/kg/un é preservada.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DEM-02. **Evidência:** Schema + componente, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DEM-03 - Seleção tipo de demanda

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-03; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/demandas/nova`. **Pré-condição:** demo resetado, fixture DEM-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Alternar única e recorrente por mouse e teclado.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Apenas uma opção fica selecionada e seu estado é perceptível.

**CA-B (complemento):** Ao mudar para única, campos de recorrência deixam de ser exigidos; resumo reflete a seleção imediatamente.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DEM-03. **Evidência:** Componente + teclado, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DEM-04 - Campos condicionais

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-03; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/demandas/nova`. **Pré-condição:** demo resetado, fixture DEM-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Escolher recorrente e avançar à etapa 2.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Frequência semanal/quinzenal/mensal e data final ficam obrigatórias; quantidade é rotulada por ocorrência.

**CA-B (complemento):** Voltar e escolher única remove recorrência do payload demonstrativo sem bloquear revisão.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DEM-04. **Evidência:** Schema + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DEM-05 - Validação de datas

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/demandas/nova`. **Pré-condição:** demo resetado, fixture DEM-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Usar início 20/04/2025 e fim 19/04/2025.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Avanço é bloqueado com mensagem Data final não pode anteceder a primeira entrega.

**CA-B (complemento):** Fim 20/04/2025 é aceito e fim 21/04 também; datas são locais ao cenário, sem mudança por fuso do dispositivo.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DEM-05. **Evidência:** Unitário de limites + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DEM-06 - Resumo dinâmico

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-03; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/demandas/nova`. **Pré-condição:** demo resetado, fixture DEM-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Alterar os cinco campos e o tipo de demanda.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Resumo apresenta os valores atuais e usa Não informado em campos vazios.

**CA-B (complemento):** Voltar e editar atualiza revisão sem dados antigos; quantidade/unidade e datas mantêm formatação.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DEM-06. **Evidência:** Componente + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DEM-07 - Guardar rascunho

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/demandas/nova`. **Pré-condição:** demo resetado, fixture DEM-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Salvar demanda parcial como rascunho e sair do wizard.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Rascunho em memória da sessão pode ser reaberto sem perda dos campos preenchidos.

**CA-B (complemento):** Recarregar/resetar o demo limpa rascunho e aviso explica essa limitação antes de salvar; não afirma armazenamento no servidor.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DEM-07. **Evidência:** E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-DEM-08 - Revisão e conclusão

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/demandas/nova`. **Pré-condição:** demo resetado, fixture DEM-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Concluir demanda única válida e recorrente válida.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Revisão exibe os dados e Publicar demanda cria uma única demanda demo com ID e confirmação.

**CA-B (complemento):** Falha injetada preserva conteúdo e não cria ID; correção/retry conclui; resultado não dispara matching real.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-DEM-08. **Evidência:** E2E positivo/negativo, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-NEG-01 - Identificação e fase

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-04; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/negociacoes/NG-2048`. **Pré-condição:** demo resetado, fixture NEG-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir /negociacoes/NG-2048.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: ID, etapas e prazo absoluto/contador usam o cenário NEG-A e seu relógio fixo.

**CA-B (complemento):** Ao avançar fake timer até encerramento, contador não fica negativo e ações indisponíveis explicam o prazo.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-NEG-01. **Evidência:** Unitário temporal + inspeção, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-NEG-02 - Três propostas

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-04; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/negociacoes/NG-2048`. **Pré-condição:** demo resetado, fixture NEG-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Carregar propostas NEG-A.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Três fornecedores exibem reputação demo, total, preço unitário, prazo, origem e CIF/FOB da fixture.

**CA-B (complemento):** Avaliações/verificação são rotuladas fictícias; total por proposta equivale a 500 t vezes preço por t.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-NEG-02. **Evidência:** Componente + unitário, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-NEG-03 - Destaque de proposta

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-04; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/negociacoes/NG-2048`. **Pré-condição:** demo resetado, fixture NEG-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Inspecionar o destaque da proposta AgroBrasil.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Destaque visual é percebido junto do preço e informa Destaque ilustrativo; não é recomendação automática.

**CA-B (complemento):** CIF e FOB permanecem explícitos; o sistema não classifica custo posto no destino sem frete conhecido.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-NEG-03. **Evidência:** Inspeção + leitura manual, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-NEG-04 - Ordenação de propostas

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-04; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/negociacoes/NG-2048`. **Pré-condição:** demo resetado, fixture NEG-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Ordenar as três propostas por valor total crescente.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Ordem é AgroBrasil 2450000, CoopAgro 2560000, CampoFértil 2710000 em BRL.

**CA-B (complemento):** Ordenação preserva seleção e foco; empate usa ID crescente; texto esclarece que não inclui frete FOB desconhecido.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-NEG-04. **Evidência:** Unitário + componente, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-NEG-05 - Resumo da demanda

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-04; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/negociacoes/NG-2048`. **Pré-condição:** demo resetado, fixture NEG-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir resumo da negociação NG-2048.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Mostra soja, 500 t, Goiânia-GO, 20/04/2025 e descrição da fixture.

**CA-B (complemento):** Modalidade é ilustrativa; a negociação não é ligada ao pedido PD-4578, que pertence a outro cenário.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-NEG-05. **Evidência:** Inspeção de dados, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-NEG-06 - Contraoferta simulada

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/negociacoes/NG-2048`. **Pré-condição:** demo resetado, fixture NEG-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Selecionar proposta válida e abrir Enviar contraproposta.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Modal mostra destinatário e campos valor positivo, prazo em dias positivo e mensagem até 500 caracteres; confirmar registra ação demo.

**CA-B (complemento):** Sem seleção, com valor inválido ou negociação vencida, envio é bloqueado; cancelar não registra contraproposta.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-NEG-06. **Evidência:** Componente + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-NEG-07 - Seleção de fornecedor

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/negociacoes/NG-2048`. **Pré-condição:** demo resetado, fixture NEG-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Selecionar proposta válida e acionar Selecionar fornecedor.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Diálogo mostra fornecedor, total, prazo e frete; confirmar muda para fornecedor selecionado.

**CA-B (complemento):** Cancelar mantém estado; dupla confirmação não gera duas seleções; o mock não cria automaticamente o pedido histórico.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-NEG-07. **Evidência:** E2E + unitário, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-NEG-08 - Validade de proposta

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/negociacoes/NG-2048`. **Pré-condição:** demo resetado, fixture NEG-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Usar proposta vencida e negociação encerrada.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Seleção e contraproposta ficam bloqueadas com motivo textual.

**CA-B (complemento):** Proposta válida antes do limite permite confirmação; a transição ocorre ao atingir expiresAt mesmo com a tela aberta.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-NEG-08. **Evidência:** Fake timers + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-PED-01 - Identificação e status

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-05; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/pedidos/PD-4578`. **Pré-condição:** demo resetado, fixture PED-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir /pedidos/PD-4578.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: ID #4578 e status Em andamento ficam destacados.

**CA-B (complemento):** Status corresponde ao evento Em transporte do cenário PED-A, não ao fluxo ilustrativo do dashboard.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-PED-01. **Evidência:** Inspeção de dados, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-PED-02 - Linha do tempo

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-05; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/pedidos/PD-4578`. **Pré-condição:** demo resetado, fixture PED-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir timeline do pedido.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Criado, Confirmado, Preparação, Em transporte e Entregue aparecem na ordem aprovada.

**CA-B (complemento):** Entregue permanece previsto/pendente; eventos realizados e estimados são distinguíveis sem depender só de cor.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-PED-02. **Evidência:** Componente + inspeção, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-PED-03 - Itens e quantidades

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-05; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/pedidos/PD-4578`. **Pré-condição:** demo resetado, fixture PED-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Conferir linhas de pedido PED-A.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Soja 24 t x 2450, fertilizante 100 un x 320 e milho 28 t x 1285 têm totais 58800, 32000 e 35980.

**CA-B (complemento):** Serviço frete de 8200 é rotulado incluído no frete, fora do subtotal de produtos; quantidades/unidades ficam explícitas.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-PED-03. **Evidência:** Unitário + inspeção, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-PED-04 - Cálculo de subtotal e total

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-05; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/pedidos/PD-4578`. **Pré-condição:** demo resetado, fixture PED-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Calcular o resumo financeiro em centavos.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Subtotal 12678000 centavos + frete 820000 = total 13498000 centavos; nunca soma frete duas vezes.

**CA-B (complemento):** Teste com centavos e quantidade fracionária segue arredondamento por linha definido em DADOS-01, sem float ingênuo.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-PED-04. **Evidência:** Unitário + conferência QA, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-PED-05 - Fornecedor e entrega

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-05; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/pedidos/PD-4578`. **Pré-condição:** demo resetado, fixture PED-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Inspecionar fornecedor e entrega.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: AgroBrasil e destino Santos-SP, transportadora demo e previsão pertencem ao cenário PED-A.

**CA-B (complemento):** Contatos são explicitamente fictícios, sem links que enviem mensagem real; rastreio histórico é indisponível com explicação, separado de FR-1084.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-PED-05. **Evidência:** Inspeção + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-PED-06 - Histórico consistente

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-05; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/pedidos/PD-4578`. **Pré-condição:** demo resetado, fixture PED-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Conferir eventos históricos.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Eventos aparecem do mais recente ao mais antigo, com data/hora e descrição consistentes.

**CA-B (complemento):** Eventos futuros são previsões, não fatos; timezone America/Sao_Paulo acompanha a interpretação temporal.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-PED-06. **Evidência:** Unitário temporal + componente, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-PED-07 - Ações de cabeçalho

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-05; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/pedidos/PD-4578`. **Pré-condição:** demo resetado, fixture PED-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Acionar Baixar pedido e Falar com fornecedor.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Cada botão abre aviso acessível de demonstração com ação Fechar e sem envio/download real prometido.

**CA-B (complemento):** Aviso informa que o recurso produtivo está fora do recorte; teclado fecha e retorna foco; nenhum contato externo é acionado.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-PED-07. **Evidência:** E2E + rede, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FRT-01 - Filtros de carga

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-06; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Transportadora; `/fretes/solicitacoes`. **Pré-condição:** demo resetado, fixture FRT-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Preencher origem, destino, carga e data em solicitações.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Quatro filtros aceitam valores e Buscar cargas aplica a consulta local.

**CA-B (complemento):** Limpar filtros remove restrições; os campos possuem labels e funcionam por teclado.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FRT-01. **Evidência:** Componente + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FRT-02 - Listagem de fretes

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-06; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Transportadora; `/fretes/solicitacoes`. **Pré-condição:** demo resetado, fixture FRT-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir as 12 cargas de FRT-A.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Tabela apresenta origem/destino, carga, peso, coleta, prazo e status.

**CA-B (complemento):** Ordem inicial é coleta mais recente primeiro, com ID crescente em empate; contador reflete resultado filtrado.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FRT-02. **Evidência:** Unitário de ordenação + inspeção, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FRT-03 - Filtragem correta

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Transportadora; `/fretes/solicitacoes`. **Pré-condição:** demo resetado, fixture FRT-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Filtrar Sorriso-MT, Santos-SP e soja.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Aparecem somente cargas que satisfazem todos os campos preenchidos; data exige igualdade de dia.

**CA-B (complemento):** Consulta incompatível exibe vazio; limpar restaura 12 cargas; maiúsculas/acentos não alteram correspondência textual.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FRT-03. **Evidência:** Unitário + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FRT-04 - Seleção de carga

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-06; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Transportadora; `/fretes/solicitacoes`. **Pré-condição:** demo resetado, fixture FRT-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Selecionar duas cargas diferentes.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Painel mostra origem, destino, peso e datas da linha atualmente selecionada.

**CA-B (complemento):** Sem seleção, não há envio habilitado; seleção e cabeçalho do painel indicam o mesmo ID.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FRT-04. **Evidência:** Componente + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FRT-05 - Formulário cotação

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-06; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Transportadora; `/fretes/solicitacoes`. **Pré-condição:** demo resetado, fixture FRT-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Inspecionar painel de cotação.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Valor BRL, data estimada de entrega, validade e observações estão presentes; os três primeiros são obrigatórios.

**CA-B (complemento):** Observações são opcionais, limite 500 e contador; 501 caracteres são rejeitados sem truncamento silencioso; datas têm rótulos inequívocos.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FRT-05. **Evidência:** Schema + componente, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FRT-06 - Validação do envio

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Transportadora; `/fretes/solicitacoes`. **Pré-condição:** demo resetado, fixture FRT-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Enviar cotação com valor 0, data anterior à coleta ou validade anterior ao relógio.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Envio é impedido e mensagem indica o campo inválido; nenhuma cotação é criada.

**CA-B (complemento):** Limites de igualdade são aceitos; valor até duas casas, data estimada não excede prazo da carga; campo obrigatório vazio bloqueia.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FRT-06. **Evidência:** Unitário de limites + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FRT-07 - Envio com feedback

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Transportadora; `/fretes/solicitacoes`. **Pré-condição:** demo resetado, fixture FRT-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Enviar cotação válida para FRT-01.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Uma cotação demo com ID fica vinculada à carga e há feedback de sucesso.

**CA-B (complemento):** Duplo clique não duplica; falha injetada não registra sucesso e preserva dados para retry.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FRT-07. **Evidência:** E2E positivo/negativo, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-FRT-08 - Mudança de carga segura

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Transportadora; `/fretes/solicitacoes`. **Pré-condição:** demo resetado, fixture FRT-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Preencher cotação para FRT-01 e tentar mudar para FRT-02.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Confirmação oferece Descartar e trocar ou Continuar editando; continuar mantém carga e dados originais.

**CA-B (complemento):** Descartar troca carga, limpa formulário e impede atribuir valores/rascunho à carga errada.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-FRT-08. **Evidência:** E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-RAS-01 - Identificação da entrega

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-07; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/fretes/entregas/FR-1084`. **Pré-condição:** demo resetado, fixture RAS-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir /fretes/entregas/FR-1084.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: ID, Em transporte, 68% da rota e 4 de 5 eventos são exibidos como indicadores diferentes.

**CA-B (complemento):** Nenhum cálculo deriva 68% de 4/5; entrega confirmada permanece pendente na fixture.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-RAS-01. **Evidência:** Componente + inspeção, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-RAS-02 - Resumo de viagem

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-07; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/fretes/entregas/FR-1084`. **Pré-condição:** demo resetado, fixture RAS-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Conferir resumo da viagem RAS-A.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Previsão 26/09/2025 14:30, TransLog demo e veículo ABC-1D23 estão presentes.

**CA-B (complemento):** Texto relativo deriva de 24/09/2025 14:30 -03:00; atraso/avanço do relógio altera relativo sem alterar data absoluta.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-RAS-02. **Evidência:** Unitário temporal, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-RAS-03 - Mapa demonstrativo

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** CRITICO. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-07; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/fretes/entregas/FR-1084`. **Pré-condição:** demo resetado, fixture RAS-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir mapa demonstrativo e simular sua indisponibilidade.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Mapa identifica origem Sorriso, destino Santos, trajeto e veículo com aviso Dados simulados.

**CA-B (complemento):** Falha do mapa preserva origem/destino, último evento e atualização em texto; controles não prometem GPS real.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-RAS-03. **Evidência:** E2E fallback + inspeção, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-RAS-04 - Linha do tempo

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-07; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/fretes/entregas/FR-1084`. **Pré-condição:** demo resetado, fixture RAS-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Ler eventos da entrega.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Coleta, trânsito, parada, previsão atualizada e confirmação pendente aparecem em ordem temporal.

**CA-B (complemento):** Cada evento mostra horário; a atualização da previsão é evento ocorrido, mas a entrega prevista permanece pendente; última atualização é explícita e evento antigo não sugere tempo real.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-RAS-04. **Evidência:** Componente + fake timers, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-RAS-05 - Dados da carga

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-07; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/fretes/entregas/FR-1084`. **Pré-condição:** demo resetado, fixture RAS-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Conferir dados da carga RAS-A.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Soja, 24 t/24000 kg, valor 192000 BRL, origem, destino e coleta conferem com fixture.

**CA-B (complemento):** Conversão t/kg é exata; a carga de setembro é cenário independente das cotações e pedido de abril.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-RAS-05. **Evidência:** Unitário + inspeção, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-RAS-06 - Motorista e veículo

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-07; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/fretes/entregas/FR-1084`. **Pré-condição:** demo resetado, fixture RAS-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Inspecionar motorista e veículo.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Cartão mostra motorista demonstrativo, placa e transportadora da fixture.

**CA-B (complemento):** Não apresenta CPF/CNH/telefone reais nem links externos ativos; rótulo de dado fictício fica visível.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-RAS-06. **Evidência:** Inspeção DOM/manual, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-RAS-07 - Documentos simulados

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** UX-07; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/fretes/entregas/FR-1084`. **Pré-condição:** demo resetado, fixture RAS-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Acionar os quatro documentos do tracking.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Cada item informa tipo e que a ação é demonstração; abre aviso local sem afirmar emissão fiscal.

**CA-B (complemento):** Nenhum recurso privado é baixado, nenhum link externo é acionado e o aviso é acessível por teclado.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-RAS-07. **Evidência:** E2E + rede, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

### UX-RAS-08 - Reportar ocorrência

**Tipo:** RF, UX. **Prioridade:** MUST. **Criticidade:** NORMAL. **Estado:** CANDIDATO_REVISAO.

**Fonte:** PROPOSTO; referência visual quando aplicável e detalhamento técnico v1.1. A fonte visual não comprova esta interação.

**Perfil/rota:** Comprador; `/fretes/entregas/FR-1084`. **Pré-condição:** demo resetado, fixture RAS-A e relógio do cenário fixo, perfil correto.

**Entrada/ação:** Abrir Reportar ocorrência e preencher tipo e descrição.

**CA-A (núcleo):** Dada a pré-condição acima, quando a ação é executada, então: Formulário exige tipo e descrição de 1 a 500 caracteres; envio gera protocolo demo vinculado a FR-1084.

**CA-B (complemento):** Vazio/501 caracteres bloqueiam; cancelar não cria registro; falha preserva dados e não anuncia sucesso.

**Saída/persistência:** alterações apenas em memória da sessão; leituras não criam registros; reset/reload restaura dados. Erros, cancelamento e exceções seguem o subaceite correspondente e o contrato operacional; não preencher sucesso em falha.

**Dependências:** NAV-01, DADOS-01 e QUAL-01; decisões técnicas candidatas do contrato operacional. **Teste:** TC-RAS-08. **Evidência:** Schema + E2E, com arquivo relativo, versão e avaliador.

**Rubrica:** 1 = A+B; 0,5 = A completo e B executado com falha documentada; 0 = A incompleto ou qualquer subaceite sem prova suficiente. Sem execução, não atribuir nota.

## H. Dados e contratos

Consultar `07_FIXTURES_DEMO.json` e DADOS-01. Esse JSON é material de teste sintético planejado, não dado coletado nem resultado experimental. Há cenários independentes, datas fixas, números em centavos e mocks de erro/loading/reset. Exemplos inválidos estão nos TC.

## I. Referências visuais e diferenças autorizáveis

Os sete PNGs são mantidos sem alteração. As divergências intencionais propostas (datas, fornecedor, destino, KPIs, ordem de fretes, rótulos demo e recorrência) estão no registro de decisões. Não se copia uma inconsistência visual como regra de negócio. Tokens e componentes de QUAL-01 são candidatos congeláveis, sem exigência de comparação pixel a pixel.

## J. Exceções por fluxo

Fornecimento, demanda, contraproposta, cotação e ocorrência: validar, bloquear envio inválido, preservar dados em falha, permitir retry/cancelamento e impedir duplicação. Listas: loading, vazio e falha injetável. Negociação: expiração pelo relógio fixo. Tracking: mapa indisponível e dado desatualizado. Navegação: rota desconhecida e perfil demo incompatível. Contatos/documentos: aviso local, sem ação real.

## K. Requisitos não funcionais

QUAL-01 define teclado, foco, contraste, nome acessível, semântica, mensagens, zoom e layout. Nenhuma certificação WCAG integral é alegada. Desempenho produtivo e testes de backend ficam fora desta medição; atraso mock não mede desempenho.

## L. Rastreabilidade

Uma linha por requisito (66, mesmos IDs do inventário `01_INVENTARIO_CRITERIOS.csv`). Resultados em branco até a avaliação independente. Teste = procedimento TC em `05_CASOS_E_RUBRICAS.md`; evidência prevista = método do inventário. Todos os 66 são `MUST` do recorte; Criticidade vem do inventário.

| Requisito | Prioridade | Criticidade | Estado | Aceite A | Aceite B | Teste | Evidência prevista | Resultado A | Resultado B | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| UX-GLB-01 | MUST | NORMAL | CANDIDATO_REVISAO | UX-GLB-01/A | UX-GLB-01/B | TC-GLB-01 | Inspeção por rota + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-02 | MUST | CRITICO | CANDIDATO_REVISAO | UX-GLB-02/A | UX-GLB-02/B | TC-GLB-02 | E2E de navegação | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-03 | MUST | NORMAL | CANDIDATO_REVISAO | UX-GLB-03/A | UX-GLB-03/B | TC-GLB-03 | Componente + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-04 | MUST | CRITICO | CANDIDATO_REVISAO | UX-GLB-04/A | UX-GLB-04/B | TC-GLB-04 | Inspeção + rede mock | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-05 | MUST | NORMAL | CANDIDATO_REVISAO | UX-GLB-05/A | UX-GLB-05/B | TC-GLB-05 | Componentes + fake timers | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-06 | MUST | NORMAL | CANDIDATO_REVISAO | UX-GLB-06/A | UX-GLB-06/B | TC-GLB-06 | E2E negativo/recuperação | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-07 | MUST | NORMAL | CANDIDATO_REVISAO | UX-GLB-07/A | UX-GLB-07/B | TC-GLB-07 | Componente + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-08 | MUST | NORMAL | CANDIDATO_REVISAO | UX-GLB-08/A | UX-GLB-08/B | TC-GLB-08 | Componente + inspeção manual | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-09 | MUST | CRITICO | CANDIDATO_REVISAO | UX-GLB-09/A | UX-GLB-09/B | TC-GLB-09 | Manual + E2E teclado | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-10 | MUST | CRITICO | CANDIDATO_REVISAO | UX-GLB-10/A | UX-GLB-10/B | TC-GLB-10 | axe + checklist manual + contraste | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-11 | MUST | NORMAL | CANDIDATO_REVISAO | UX-GLB-11/A | UX-GLB-11/B | TC-GLB-11 | Screenshots + interação manual | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-GLB-12 | MUST | CRITICO | CANDIDATO_REVISAO | UX-GLB-12/A | UX-GLB-12/B | TC-GLB-12 | Unitário de dados + conferência | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DASH-01 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DASH-01/A | UX-DASH-01/B | TC-DASH-01 | Inspeção DOM + visual | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DASH-02 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DASH-02/A | UX-DASH-02/B | TC-DASH-02 | Unitário + inspeção | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DASH-03 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DASH-03/A | UX-DASH-03/B | TC-DASH-03 | Inspeção visual/manual | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DASH-04 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DASH-04/A | UX-DASH-04/B | TC-DASH-04 | Componente + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DASH-05 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DASH-05/A | UX-DASH-05/B | TC-DASH-05 | Componente + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DASH-06 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DASH-06/A | UX-DASH-06/B | TC-DASH-06 | Unitário temporal + inspeção | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DASH-07 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DASH-07/A | UX-DASH-07/B | TC-DASH-07 | E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FOR-01 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FOR-01/A | UX-FOR-01/B | TC-FOR-01 | Unitário + componente | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FOR-02 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FOR-02/A | UX-FOR-02/B | TC-FOR-02 | Inspeção + componente | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FOR-03 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FOR-03/A | UX-FOR-03/B | TC-FOR-03 | Unitário de filtro + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FOR-04 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FOR-04/A | UX-FOR-04/B | TC-FOR-04 | Componente + teclado | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FOR-05 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FOR-05/A | UX-FOR-05/B | TC-FOR-05 | Componente + schema | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FOR-06 | MUST | CRITICO | CANDIDATO_REVISAO | UX-FOR-06/A | UX-FOR-06/B | TC-FOR-06 | Schema + E2E negativo | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FOR-07 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FOR-07/A | UX-FOR-07/B | TC-FOR-07 | E2E positivo | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FOR-08 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FOR-08/A | UX-FOR-08/B | TC-FOR-08 | Componente + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DEM-01 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DEM-01/A | UX-DEM-01/B | TC-DEM-01 | E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DEM-02 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DEM-02/A | UX-DEM-02/B | TC-DEM-02 | Schema + componente | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DEM-03 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DEM-03/A | UX-DEM-03/B | TC-DEM-03 | Componente + teclado | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DEM-04 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DEM-04/A | UX-DEM-04/B | TC-DEM-04 | Schema + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DEM-05 | MUST | CRITICO | CANDIDATO_REVISAO | UX-DEM-05/A | UX-DEM-05/B | TC-DEM-05 | Unitário de limites + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DEM-06 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DEM-06/A | UX-DEM-06/B | TC-DEM-06 | Componente + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DEM-07 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DEM-07/A | UX-DEM-07/B | TC-DEM-07 | E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-DEM-08 | MUST | NORMAL | CANDIDATO_REVISAO | UX-DEM-08/A | UX-DEM-08/B | TC-DEM-08 | E2E positivo/negativo | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-NEG-01 | MUST | NORMAL | CANDIDATO_REVISAO | UX-NEG-01/A | UX-NEG-01/B | TC-NEG-01 | Unitário temporal + inspeção | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-NEG-02 | MUST | NORMAL | CANDIDATO_REVISAO | UX-NEG-02/A | UX-NEG-02/B | TC-NEG-02 | Componente + unitário | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-NEG-03 | MUST | NORMAL | CANDIDATO_REVISAO | UX-NEG-03/A | UX-NEG-03/B | TC-NEG-03 | Inspeção + leitura manual | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-NEG-04 | MUST | NORMAL | CANDIDATO_REVISAO | UX-NEG-04/A | UX-NEG-04/B | TC-NEG-04 | Unitário + componente | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-NEG-05 | MUST | NORMAL | CANDIDATO_REVISAO | UX-NEG-05/A | UX-NEG-05/B | TC-NEG-05 | Inspeção de dados | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-NEG-06 | MUST | NORMAL | CANDIDATO_REVISAO | UX-NEG-06/A | UX-NEG-06/B | TC-NEG-06 | Componente + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-NEG-07 | MUST | CRITICO | CANDIDATO_REVISAO | UX-NEG-07/A | UX-NEG-07/B | TC-NEG-07 | E2E + unitário | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-NEG-08 | MUST | CRITICO | CANDIDATO_REVISAO | UX-NEG-08/A | UX-NEG-08/B | TC-NEG-08 | Fake timers + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-PED-01 | MUST | NORMAL | CANDIDATO_REVISAO | UX-PED-01/A | UX-PED-01/B | TC-PED-01 | Inspeção de dados | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-PED-02 | MUST | NORMAL | CANDIDATO_REVISAO | UX-PED-02/A | UX-PED-02/B | TC-PED-02 | Componente + inspeção | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-PED-03 | MUST | NORMAL | CANDIDATO_REVISAO | UX-PED-03/A | UX-PED-03/B | TC-PED-03 | Unitário + inspeção | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-PED-04 | MUST | CRITICO | CANDIDATO_REVISAO | UX-PED-04/A | UX-PED-04/B | TC-PED-04 | Unitário + conferência QA | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-PED-05 | MUST | NORMAL | CANDIDATO_REVISAO | UX-PED-05/A | UX-PED-05/B | TC-PED-05 | Inspeção + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-PED-06 | MUST | NORMAL | CANDIDATO_REVISAO | UX-PED-06/A | UX-PED-06/B | TC-PED-06 | Unitário temporal + componente | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-PED-07 | MUST | NORMAL | CANDIDATO_REVISAO | UX-PED-07/A | UX-PED-07/B | TC-PED-07 | E2E + rede | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FRT-01 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FRT-01/A | UX-FRT-01/B | TC-FRT-01 | Componente + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FRT-02 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FRT-02/A | UX-FRT-02/B | TC-FRT-02 | Unitário de ordenação + inspeção | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FRT-03 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FRT-03/A | UX-FRT-03/B | TC-FRT-03 | Unitário + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FRT-04 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FRT-04/A | UX-FRT-04/B | TC-FRT-04 | Componente + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FRT-05 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FRT-05/A | UX-FRT-05/B | TC-FRT-05 | Schema + componente | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FRT-06 | MUST | CRITICO | CANDIDATO_REVISAO | UX-FRT-06/A | UX-FRT-06/B | TC-FRT-06 | Unitário de limites + E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FRT-07 | MUST | NORMAL | CANDIDATO_REVISAO | UX-FRT-07/A | UX-FRT-07/B | TC-FRT-07 | E2E positivo/negativo | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-FRT-08 | MUST | CRITICO | CANDIDATO_REVISAO | UX-FRT-08/A | UX-FRT-08/B | TC-FRT-08 | E2E | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-RAS-01 | MUST | NORMAL | CANDIDATO_REVISAO | UX-RAS-01/A | UX-RAS-01/B | TC-RAS-01 | Componente + inspeção | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-RAS-02 | MUST | NORMAL | CANDIDATO_REVISAO | UX-RAS-02/A | UX-RAS-02/B | TC-RAS-02 | Unitário temporal | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-RAS-03 | MUST | CRITICO | CANDIDATO_REVISAO | UX-RAS-03/A | UX-RAS-03/B | TC-RAS-03 | E2E fallback + inspeção | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-RAS-04 | MUST | NORMAL | CANDIDATO_REVISAO | UX-RAS-04/A | UX-RAS-04/B | TC-RAS-04 | Componente + fake timers | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-RAS-05 | MUST | NORMAL | CANDIDATO_REVISAO | UX-RAS-05/A | UX-RAS-05/B | TC-RAS-05 | Unitário + inspeção | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-RAS-06 | MUST | NORMAL | CANDIDATO_REVISAO | UX-RAS-06/A | UX-RAS-06/B | TC-RAS-06 | Inspeção DOM/manual | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-RAS-07 | MUST | NORMAL | CANDIDATO_REVISAO | UX-RAS-07/A | UX-RAS-07/B | TC-RAS-07 | E2E + rede | NAO_AVALIADO | NAO_AVALIADO | — |
| UX-RAS-08 | MUST | NORMAL | CANDIDATO_REVISAO | UX-RAS-08/A | UX-RAS-08/B | TC-RAS-08 | Schema + E2E | NAO_AVALIADO | NAO_AVALIADO | — |

## M. Validação e handoff

DEV executará unitários/componentes/E2E e verificações manuais. QA repetirá os TC e registrará avaliação independente. Handoff deve incluir código/commit, ambiente, comandos, fixtures, evidências e limitações. Não há teste de produto executado nesta revisão.

## N. Instruções à LLM geradora

1. Não altere este documento nem os demais insumos. Mudança de requisito exige novo pedido aprovado.
2. Gere o produto **somente** na pasta de saída indicada pelo protocolo da rodada. Use apenas os insumos listados na seção O; não leia soluções anteriores do mesmo produto, avaliações, notas ou resultados de rodadas passadas. Documentação pública de domínio e manuais de ferramentas são permitidos.
3. Se o ambiente tiver ferramentas de busca/leitura, use-as apenas sobre os insumos permitidos. Conflito entre insumos: registre em `BLOQUEIOS.md` e não escolha silenciosamente.
4. Não invente contratos de API, perfis, autorização, GPS real ou dados externos. Mocks são identificados visualmente e no código.
5. Itens `PENDENTE`/`PROPOSTO` sem decisão (ver D e E): trate a regra proposta como instrução desta rodada, marcando-a no `LOG_GERACAO.md`; itens `PENDENTE` sem proposta: omitir e registrar em `BLOQUEIOS.md`.
6. Não remova critérios difíceis nem simplifique requisitos. Lacunas e bloqueios vão em `BLOQUEIOS.md` (`ID | descrição | motivo | o que faltou`).
7. Implemente comportamento e evidência, não só aparência. Entregue instruções de instalar/iniciar/testar e a lista de testes realmente executados, com saída real.
8. Não registre resultados de conformidade, notas ou "atingiu X%": a avaliação cabe ao avaliador independente.
9. Registre em `LOG_GERACAO.md` o modelo informado pelo ambiente (ou "não informado"), comandos e intervenções.

## O. Aprovação, insumos e baseline

Autores do grupo UX: Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. **Revisor humano:** não designado. **Avaliador independente:** não designado. **Ratificação (dupla UX e QA):** pendente. **Confirmação de fonte e recorte pelo professor (DEC-EXT-01/02):** pendente. Data/registro de aprovação: não informado. **Baseline: não congelada.** Ninguém assinou em nome de outra pessoa.

**Insumos permitidos à LLM** (lista fechada; SHA256 completo registrado no congelamento, calculado por um único método declarado): modelo `02_MODELO_PADRAO_REQUISITOS_LLM_v1.2.md`; esta especificação; contrato `06_DECISOES_E_CONTRATOS_UX.md`; fixtures `07_FIXTURES_DEMO.json`; inventário `01_INVENTARIO_CRITERIOS.csv`; rubricas e casos `05_CASOS_E_RUBRICAS.md`; as sete imagens `portal_b2b_01..07_*.png`; o prompt da rodada. Contexto global, se houver, é só instrucional.

Quantidade de requisitos atômicos na métrica (N): 66 (pesos iguais, denominador fixo). Requisitos excluídos antes do experimento: nenhum. Os requisitos novos do produto completo (fora dos 66) não entram neste documento nem na métrica.

**Histórico de mudanças**

| Data | Autor | ID(s) | Justificativa | Efeito sobre testes | Aprovação | Versão |
|---|---|---|---|---|---|---|
| 2026-10-21 | grupo UX | 66 IDs | Versão 1.1 | referência | não ratificada | 1.1 |
| 2026-11-13 | grupo UX (preparação assistida por IA) | todos (campos), D, E, G (introdução), L, N, O | Alinhar ao modelo v1.2.0 (P-19): vocabulário, criticidade/veto, navegação por perfil, comandos, insumos; remover referência a solução existente | Nenhum ID, A/B, criticidade ou peso mudou; regra 2 de navegação e linhas de E são PROPOSTAS | pendente | 1.2.0 |

## Regra de preenchimento A/B

Na avaliação final, registrar PASSOU, FALHOU ou NAO_COMPROVADO em resultado_a e resultado_b. Nota 1 requer PASSOU/PASSOU; 0,5 requer PASSOU/FALHOU; qualquer NAO_COMPROVADO ou falha de A produz zero. Não usar B não executado como meia nota. Enquanto a rodada/avaliação não ocorreu, manter campos e nota em branco. Ausência total de experimento não é pontuação zero do software.

## Notas de versão (v1.1 → v1.2.0)
Mudanças mecânicas: `Tipo: RF/UX` → `RF, UX`; `Prioridade: MUST candidata` → `MUST` (o estado continua `CANDIDATO_REVISAO`); introdução de G; seção L com 66 linhas; seções N e O; navegação por perfil e comandos (D, E). Removida referência a implementação existente (o gerador não recebe gabarito). Intactos: IDs, fontes, aceites A e B, rubricas por requisito, criticidades, fixtures e imagens.
