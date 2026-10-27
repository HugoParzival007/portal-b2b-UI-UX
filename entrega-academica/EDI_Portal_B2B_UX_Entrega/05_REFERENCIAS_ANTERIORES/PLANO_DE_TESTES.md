> REFERÊNCIA HISTÓRICA v1.0/v1.1 anterior. Não é baseline normativa desta revisão. Em caso de diferença, usar CASO/contrato, protocolo e casos TC atuais. Caminhos antigos são exemplos de organização futura; arquivos ausentes não devem ser presumidos.

# Plano de testes e homologação — Portal B2B v1.1

**Versão de planejamento:** 1.1 | **Estado:** a executar. Nenhum caso listado neste arquivo significa que tenha sido executado. **Fontes:** sete imagens UX-01..07, especificação principal, fixtures e contratos propostos.

## 1. Objetivo e fronteiras

Validar que o protótipo/frontend atende aos fluxos visuais e funcionais observados e aos comportamentos de mock aprovados, sem confundir uma simulação com serviços reais. A equipe de desenvolvimento realiza validações automatizadas; o grupo de QA faz homologação independente. Segurança/autorização servidor, Kafka e transações reais exigem validação do backend fora deste pacote.

## 2. Matriz de responsabilidades

| Entrega/atividade | DEV/UX + agente | Grupo QA | Equipe Backend / produto |
|---|---|---|---|
| Unitários e testes de componente | Implementa, executa e mantém | consulta evidências | revisa contratos se necessário |
| E2E crítico e visual | Implementa e executa internamente | pode repetir | dá suporte a dados/ambiente |
| Teste exploratório/usabilidade e homologação | presta suporte, corrige | executa e registra parecer | aprova regras duvidosas |
| Defeitos de UX/frontend | corrige + regressão | retesta | consulta se envolver contrato |
| Segurança/permite acesso real | não afirma autorização backend | aponta exposição visual | valida servidor por endpoint e organização |
| Publicação/homologação | não publica sem autorização | propõe aceite | responsável libera |

## 3. Ambientes de teste e dados

- **DEV:** desenvolvimento local, dados mock. **QA:** build identificado (hash/branch/tag), URL local/ambiente estável ou passo a passo para executar; não trocar fixtures sem atualizar evidência.
- **Relógio:** usar `REFERENCE_DATE` ou fake timers no teste; não usar “há 2 horas” real quando os fixtures são de 2025.
- **Perfis:** comprador, fornecedor, transportadora e admin são simulações para testes de UI até haver autenticação real; dados de outros usuários não devem ser importados ou exibidos.
- **Cenários:** NG-2048 não corresponde financeiramente ao pedido PD-4578. Não inventar relacionamento. FR-1084 pode ser demo de tracking independente.
- **Suíte técnica sugerida:** Vitest para schemas/formatadores, Testing Library + user-event para interações, Playwright para E2E/screenshot e axe-core para varredura acessibilidade. Testes manuais continuam necessários.
- **Viewports:** 375×812, 390×844, 768×1024, 1280×800, 1536×864; quando relevante testar zoom 200%.
- **Browsers:** Chromium obrigatório para baseline; Firefox/WebKit conforme disponibilidade e escopo aprovado, anotando quando não executados.

## 4. Regras de execução, evidência e estados

Cada teste contém ID, UX, papel dono (`DEV` ou `QA`), prioridade P0–P3, pré-condições, passos e resultado. Adicionar estado `NÃO EXECUTADO`, `PASSOU`, `FALHOU`, `BLOQUEADO` ou `N/A` (motivo obrigatório); link para commit/build/ambiente e evidência no relatório. **Não preencher PASSOU automaticamente.**

Para `FALHOU`, abrir issue com ID, passos, esperado, obtido, ambiente, severidade, mídia e versão. Após correção, repetir caso original e regressão no fluxo afetado. O grupo de QA emite parecer independente.

**Severidades sugeridas:** S0 (exposição sensível ou funcionamento enganoso grave), S1 (bloqueio do fluxo principal, valor incorreto), S2 (falha de fluxo alternativo/usabilidade relevante), S3 (desvio visual/cosmético). **Prioridade** de correção pode diferir da gravidade conforme escopo acadêmico.

## 5. Casos detalhados para desenvolvimento (antes do repasse)

### FE-01-01 · CTA nova demanda · UX-01 · P1
- **Pré-condição:** usuário demo comprador e dashboard
- **Passos:** clicar Nova demanda
- **Esperado:** abre /demandas/nova na etapa Informações
- **Evidência mínima:** E2E + screenshot
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-01-02 · KPI consistente · UX-01 · P1
- **Pré-condição:** fixtures fixas e REFERENCE_DATE
- **Passos:** abrir dashboard e comparar contagens às fixtures
- **Esperado:** KPI, tabelas e período de referência conciliados
- **Evidência mínima:** unitário + integração
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-01-03 · Estados do dashboard · UX-01 · P2
- **Pré-condição:** handlers MSW para vazio/lento/erro
- **Passos:** alternar dataset vazio, carregamento e falha
- **Esperado:** cada bloco comunica estado e oferece recuperação
- **Evidência mínima:** componente
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-02-01 · Publicar fornecimento válido · UX-02 · P1
- **Pré-condição:** fornecedor demo, drawer disponível
- **Passos:** preencher obrigatórios e publicar
- **Esperado:** item aparece na lista e KPI atualiza; confirmação mock
- **Evidência mínima:** componente + E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-02-02 · Quantidade e preço inválidos · UX-02 · P1
- **Pré-condição:** form aberto
- **Passos:** informar quantidade 0, preço negativo, campos em branco
- **Esperado:** mensagens específicas, sem envio e foco no primeiro erro
- **Evidência mínima:** componente
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-02-03 · Filtros combinados · UX-02 · P2
- **Pré-condição:** itens de categorias/status distintos
- **Passos:** filtrar categoria e status, depois limpar
- **Esperado:** resultado é interseção; limpar restaura lista
- **Evidência mínima:** E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-02-04 · Drawer acessível · UX-02 · P2
- **Pré-condição:** drawer fechado
- **Passos:** abrir, navegar com Tab, fechar com Escape
- **Esperado:** foco inicial correto, foco retorna, tela atrás não é operável
- **Evidência mínima:** a11y componente
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-03-01 · Demanda única não exige frequência · UX-03 · P1
- **Pré-condição:** comprador no wizard
- **Passos:** selecionar única, completar campos válidos
- **Esperado:** passagem possível sem dados de recorrência
- **Evidência mínima:** E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-03-02 · Recorrente exige frequência/fim · UX-03 · P1
- **Pré-condição:** wizard recorrente
- **Passos:** omitir frequência/data fim, tentar avançar
- **Esperado:** bloqueio e erro nos campos pertinentes
- **Evidência mínima:** componente/E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-03-03 · Intervalo de datas inválido · UX-03 · P1
- **Pré-condição:** recorrência selecionada
- **Passos:** data final anterior à inicial
- **Esperado:** erro e avanço bloqueado
- **Evidência mínima:** unitário esquema
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-03-04 · Quantidade zero/inválida · UX-03 · P1
- **Pré-condição:** wizard etapa 1
- **Passos:** quantidade 0 ou texto não numérico
- **Esperado:** erro inline e sem criação de mock
- **Evidência mínima:** componente
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-03-05 · Retornar preserva dados · UX-03 · P2
- **Pré-condição:** etapa 2 preenchida
- **Passos:** voltar etapa e avançar novamente
- **Esperado:** campos mantidos sem duplicações
- **Evidência mínima:** E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-03-06 · Rascunho explicitamente demo · UX-03 · P2
- **Pré-condição:** form parcialmente preenchido
- **Passos:** salvar rascunho e reabrir
- **Esperado:** persistência conforme escopo; rótulo modo demo visível
- **Evidência mínima:** E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-04-01 · Ordenação das propostas · UX-04 · P1
- **Pré-condição:** NG-2048 com 3 propostas
- **Passos:** ordenar por menor total, depois prazo
- **Esperado:** ordem correta e unidades explícitas
- **Evidência mínima:** unitário + E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-04-02 · Selecionar fornecedor uma única vez · UX-04 · P0
- **Pré-condição:** negociação válida, fixture
- **Passos:** confirmar seleção e repetir clique
- **Esperado:** uma seleção apenas, segunda tentativa bloqueada/explicada
- **Evidência mínima:** E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-04-03 · Negociação expirada · UX-04 · P1
- **Pré-condição:** relógio demo após data limite
- **Passos:** abrir e tentar selecionar
- **Esperado:** ações de aceite indisponíveis + mensagem clara
- **Evidência mínima:** unitário + E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-04-04 · Contraproposta inválida · UX-04 · P2
- **Pré-condição:** proposta recebida
- **Passos:** enviar valores/data fora das regras simuladas
- **Esperado:** erro contextual e nenhuma mutação
- **Evidência mínima:** componente
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-05-01 · Total monetário exato · UX-05 · P0
- **Pré-condição:** pedido com múltiplos itens e frete
- **Passos:** somar valores esperados usando representação decimal segura
- **Esperado:** subtotal + frete = total exato, BRL formatado
- **Evidência mínima:** unitário
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-05-02 · Ordem da timeline · UX-05 · P1
- **Pré-condição:** eventos do pedido em ordem irregular
- **Passos:** abrir detalhe
- **Esperado:** etapas cronológicas e status coerentes
- **Evidência mínima:** unitário + componente
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-05-03 · Documento não real · UX-05 · P1
- **Pré-condição:** modo demo
- **Passos:** clicar baixar pedido/documento
- **Esperado:** exibição/arquivo fictício identificado; não afirmar documento fiscal real
- **Evidência mínima:** E2E + inspeção
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-06-01 · Filtros de cargas combinados · UX-06 · P1
- **Pré-condição:** 12 cargas demo
- **Passos:** origem Sorriso-MT, destino Santos-SP, soja
- **Esperado:** resultados atendem TODOS os filtros
- **Evidência mínima:** E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-06-02 · Cotação válida · UX-06 · P1
- **Pré-condição:** perfil transportadora, carga selecionada
- **Passos:** informar valor/prazo/validade e enviar
- **Esperado:** confirmação mock e registro sem duplicação
- **Evidência mínima:** E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-06-03 · Cotação sem carga/valor · UX-06 · P1
- **Pré-condição:** drawer aberto sem seleção
- **Passos:** tentar envio sem carga e preço
- **Esperado:** bloqueado com campo em erro
- **Evidência mínima:** componente
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-06-04 · Datas invertidas · UX-06 · P1
- **Pré-condição:** carga com data definida
- **Passos:** validade anterior à data aplicável, estimativa inválida
- **Esperado:** erro e não envia
- **Evidência mínima:** unitário esquema
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-07-01 · Mapa indisponível · UX-07 · P1
- **Pré-condição:** simular falha no provedor de mapa
- **Passos:** abrir tracking
- **Esperado:** status, origem/destino, ETA e eventos acessíveis em texto
- **Evidência mínima:** E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-07-02 · Atualização defasada · UX-07 · P1
- **Pré-condição:** fixture com tracking antigo
- **Passos:** abrir rastreamento
- **Esperado:** mostra última atualização e aviso de defasagem
- **Evidência mínima:** componente
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-07-03 · Rótulo progresso inteligível · UX-07 · P2
- **Pré-condição:** fixture 68% de rota, quatro de cinco eventos
- **Passos:** abrir rastreamento
- **Esperado:** progresso da rota separado do progresso dos eventos
- **Evidência mínima:** componente + inspeção
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-07-04 · Documentos e dados pessoais demo · UX-07 · P1
- **Pré-condição:** tracking demonstrativo
- **Passos:** abrir painel documentos/motorista
- **Esperado:** conteúdo fictício identificado e nenhum dado real exposto
- **Evidência mínima:** inspeção + E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-X-01 · Permissões visuais não autorizam backend · GLOBAL · P0
- **Pré-condição:** perfil demo sem acesso ao recurso
- **Passos:** navegar diretamente por URL
- **Esperado:** UI bloqueia vista e não finge segurança de backend
- **Evidência mínima:** E2E + revisão
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-X-02 · Sem overflow global · GLOBAL · P1
- **Pré-condição:** viewports 375, 768, 1280, 1536
- **Passos:** visitar todas as sete telas e abrir drawers
- **Esperado:** sem rolagem horizontal global e ações acessíveis
- **Evidência mínima:** Playwright screenshots
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-X-03 · Teclado/foco · GLOBAL · P1
- **Pré-condição:** sem mouse
- **Passos:** operar links, formulário, modal/drawer
- **Esperado:** foco visível, ordem lógica, Escape e retorno
- **Evidência mínima:** a11y + manual
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-X-04 · Erros e carregamentos · GLOBAL · P1
- **Pré-condição:** rede mock lenta, offline e 500
- **Passos:** abrir listagem, enviar formulário
- **Esperado:** mensagem clara, retry, dados preservados quando cabível
- **Evidência mínima:** MSW E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-X-05 · URL e filtros · GLOBAL · P1
- **Pré-condição:** lista filtrável
- **Passos:** abrir URL direto, aplicar/limpar filtro, voltar navegador
- **Esperado:** navegação e query coerentes com resultado
- **Evidência mínima:** E2E
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

### FE-X-06 · Integridade de fixtures · GLOBAL · P1
- **Pré-condição:** fixtures com IDs e moedas
- **Passos:** rodar validação dos dados
- **Esperado:** sem ID duplicado, totais inválidos ou referência órfã
- **Evidência mínima:** unitário
- **Execução:** NÃO EXECUTADO — preencher no relatório de build.

## 6. Casos para o grupo de testes (homologação independente)

### HQA-01 · Dashboard encontra novo cadastro · UX-01 · P1
- **Pré-condição:** release e perfil comprador documentados
- **Passos:** localizar botão, iniciar demanda, voltar
- **Esperado:** caminho compreensível sem instrução extra
- **Evidência mínima:** captura + observação
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-02 · Fornecedor cadastra oferta · UX-02 · P1
- **Pré-condição:** fixture limpa, papel fornecedor
- **Passos:** publicar fornecimento fictício e verificar lista
- **Esperado:** registro consistente, mensagens claras
- **Evidência mínima:** vídeo/print + dados
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-03 · Filtro sem resultados · UX-02 · P2
- **Pré-condição:** ofertas demo
- **Passos:** buscar texto inexistente, limpar
- **Esperado:** estado vazio orienta próxima ação e retorno
- **Evidência mínima:** print
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-04 · Demanda pontual · UX-03 · P1
- **Pré-condição:** perfil comprador
- **Passos:** completar wizard único, revisar e publicar mock
- **Esperado:** revisão compreensível, confirmação demo
- **Evidência mínima:** vídeo passos
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-05 · Recorrência inválida · UX-03 · P1
- **Pré-condição:** perfil comprador
- **Passos:** data fim antes do começo; corrigir
- **Esperado:** erro acessível e correção possível
- **Evidência mínima:** print validação
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-06 · Erro sem perda de dados · UX-03 · P2
- **Pré-condição:** conectividade simulada indisponível
- **Passos:** preencher e simular falha ao avançar
- **Esperado:** dados preservados e retry claro
- **Evidência mínima:** vídeo/reprodução
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-07 · Comparação transparente · UX-04 · P1
- **Pré-condição:** três propostas fixture NG-2048
- **Passos:** comparar preço, prazo, CIF/FOB, selecionar
- **Esperado:** informação de comparação clara, confirmação explícita
- **Evidência mínima:** captura + critérios
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-08 · Negociação encerrada · UX-04 · P1
- **Pré-condição:** fixture expirada
- **Passos:** tentar envio de contraproposta/seleção
- **Esperado:** ação desabilitada com motivo
- **Evidência mínima:** print
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-09 · Conferência dos valores · UX-05 · P0
- **Pré-condição:** PD-4578 consistente
- **Passos:** calcular itens, frete e total por fonte de fixture
- **Esperado:** total e taxas batem
- **Evidência mínima:** planilha de cálculo manual/print
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-10 · Status compreensível · UX-05 · P2
- **Pré-condição:** pedido em transporte
- **Passos:** localizar último evento e ação seguinte
- **Esperado:** usuário consegue dizer em que etapa está
- **Evidência mínima:** roteiro observacional
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-11 · Transportadora envia frete · UX-06 · P1
- **Pré-condição:** perfil carrier, carga aberta
- **Passos:** filtrar, selecionar, cotar e confirmar
- **Esperado:** sem ambiguidade de unidade/valor/data
- **Evidência mínima:** vídeo + dados
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-12 · Cotação inválida · UX-06 · P1
- **Pré-condição:** cotação aberta
- **Passos:** preço em branco e data inválida
- **Esperado:** envio não ocorre, feedback específico
- **Evidência mínima:** print
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-13 · Mapa sem conexão · UX-07 · P1
- **Pré-condição:** simulação de provedor mapa offline
- **Passos:** abrir entrega
- **Esperado:** informações essenciais ainda disponíveis
- **Evidência mínima:** print cenário offline
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-14 · Tracking com última atualização · UX-07 · P2
- **Pré-condição:** evento antigo
- **Passos:** localizar status, ETA e horário atualização
- **Esperado:** não transmite falso tempo real
- **Evidência mínima:** print + relato
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-15 · Navegação mobile · GLOBAL · P1
- **Pré-condição:** viewport 375/390 e toque
- **Passos:** acessar 7 telas e ações primárias
- **Esperado:** menu, cards, tables e formulários utilizáveis
- **Evidência mínima:** vídeo mobile
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-16 · Navegação por teclado · GLOBAL · P1
- **Pré-condição:** desktop, leitor de tela se disponível
- **Passos:** executar cadastro e fechar drawer sem mouse
- **Esperado:** foco visível, nomes claros, operação possível
- **Evidência mínima:** checklist acessibilidade
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-17 · Barreira entre papéis no demo · GLOBAL · P0
- **Pré-condição:** comprador e transportadora demo
- **Passos:** trocar perfil e abrir URL indevida
- **Esperado:** dados inadequados não aparecem na interface; anotação de que backend não foi testado
- **Evidência mínima:** capturas por papel
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-18 · Zoom e textos longos · GLOBAL · P2
- **Pré-condição:** zoom 200%, nome produto extenso
- **Passos:** percorrer navegação e cards
- **Esperado:** texto não sobrepõe nem desaparece
- **Evidência mínima:** capturas
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-19 · Regressão após correção · GLOBAL · P1
- **Pré-condição:** issue marcada pronta para reteste
- **Passos:** reexecutar passo do bug + caso relacionado
- **Esperado:** bug resolvido sem quebrar fluxo vizinho
- **Evidência mínima:** issue vinculada + evidência
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

### HQA-20 · Usabilidade com usuário não desenvolvedor · GLOBAL · P1
- **Pré-condição:** participante sem treinamento
- **Passos:** executar uma jornada de comprador ou carrier
- **Esperado:** registrar êxito, erros, hesitações, melhorias
- **Evidência mínima:** roteiro observacional sem dados pessoais
- **Execução:** NÃO EXECUTADO — resultado a registrar pela equipe QA.

## 7. Estratégia de seleção, cobertura e gate

- P0 obrigatórios antes de qualquer repasse para QA; P1 obrigatórios no fluxo principal; P2/P3 conforme janela da disciplina, com risco documentado.
- Teste positivo, negativo e recuperação em cada formulário principal; testes cruzados para quantidades, datas, moedas e permissões por papel.
- Para screenshots, usar fixtures e viewport determinísticas. Alterações intencionais no baseline têm revisão humana; não atualizar snapshots para esconder divergências.
- Aprovação interna: typecheck/lint/build + testes configurados, críticos passam, relatório reproduzível; falhas preexistentes demonstradas e segregadas.
- Homologação: grupo QA reexecuta críticos, registra cobertura/pendências, emite parecer com data, versão e responsáveis.

## 8. Checklist de acessibilidade e responsividade

- [ ] Todos os botões/links com nome acessível; foco visível, ordem lógica e nenhum bloqueio de teclado.
- [ ] Erros relacionados a campos e anunciados, sem depender somente de cor; aviso de sucesso legível.
- [ ] Tabelas com cabeçalhos corretos, alternativas mobile e sem corte de conteúdo.
- [ ] Drawers/modais com foco inicial, trap de foco quando modal, retorno de foco após fechamento e Escape.
- [ ] Layout usable em 375/390/768/1280/1536 sem scroll horizontal global.
- [ ] Contraste verificado no texto verde, ícones e status; zoom 200%; prefers-reduced-motion quando animação existir.
- [ ] Loading/empty/error/retry, status desatualizado e mapa indisponível tratados.

## 9. Registro recomendado de execução

| ID | Build/commit | Browser + viewport | Data | Status | Issue | Evidência | Responsável |
|---|---|---|---|---|---|---|---|
| FE-01-01 | PREENCHER | PREENCHER | PREENCHER | NÃO EXECUTADO | — | — | PREENCHER |
| HQA-01 | PREENCHER | PREENCHER | PREENCHER | NÃO EXECUTADO | — | — | PREENCHER |

## 10. Referências internas

- `../Portal_B2B_Especificacao_UX_UI.md`: seções UX-01..07 e 30–34.
- `MATRIZ_DE_RASTREABILIDADE.md`: cobertura por requisito.
- `HANDOFF_QA.md`: pacote/ambiente/parecer do grupo.
- `MODELO_DE_BUG.md`: template de bug e reteste.
- `../scripts/validar-ux.ps1`: execução local dos scripts npm quando configurados.
