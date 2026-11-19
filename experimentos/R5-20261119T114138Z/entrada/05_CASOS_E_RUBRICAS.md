# Casos de teste e rubrica por requisito - versão 1.1

**Versão:** 1.1 - 21/10/2026. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Estado:** revisão documental pré-experimental; aprovação humana e execução pendentes.

## Como executar e pontuar

66 procedimentos TC vinculam diretamente os 66 critérios. Os 34 FE e 20 HQA anteriores são repertório histórico, não evidência e não nova contagem de critérios. Cada TC abaixo deve ser repetível por QA independente. Registrar versão, perfil, cenário, viewport, passos, obtido e prova. Todos estão NÃO EXECUTADOS.

A= núcleo; B=complemento. Resultado A/B é PASSOU, FALHOU ou NÃO EXECUTADO. Nota 1: ambos passam; 0,5: A passa e B falha; 0: A falha ou não há prova suficiente ao encerrar uma avaliação real. Enquanto a avaliação não ocorre, manter nota vazia. Evidência estática não comprova interação; anexar teste/vídeo para ações. O revisor deve conferir cada subaceite, não apenas o status do comando.

Fluxos com resultado monetário incorreto ou envio inválido não podem receber nota parcial se seu núcleo falhar. O conjunto de erros/casos de fronteira de cada TC é parte da prova, e não uma sugestão opcional.

### TC-GLB-01 - Shell persistente

**Requisito:** UX-GLB-01. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Abrir as sete rotas da tabela NAV-01 com perfis demo indicados. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Cada rota mantém marca, cabeçalho, usuário e menu com o mesmo alinhamento e nomes.

**Esperado B:** Recarregar a URL e voltar no navegador preserva o shell e o item ativo; nenhum conteúdo fica escondido pelo cabeçalho.

**Instrumento/evidência:** Inspeção por rota + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-02 - Navegação entre sete telas

**Requisito:** UX-GLB-02. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Percorrer os links das sete rotas, incluindo demanda nova, detalhe de negociação, pedido e entrega. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Todos os destinos internos definidos em NAV-01 abrem o contexto esperado e permitem retorno.

**Esperado B:** Produtos/Empresas e ações fora do recorte ficam indisponíveis com explicação; URL desconhecida mostra mensagem e retorno ao dashboard.

**Instrumento/evidência:** E2E de navegação; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-05.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-03 - Busca contextual distinta

**Requisito:** UX-GLB-03. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Pesquisar soja e depois texto inexistente nas listas de fornecimento e frete. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** A lista local filtra o campo previsto sem alterar a busca global nem navegar para outra tela.

**Esperado B:** Limpar consulta restaura dados e preserva o perfil; campo global é demonstrativo, sem promessa de busca real.

**Instrumento/evidência:** Componente + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-02-03;FE-06-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-04 - Sinalização de demonstração

**Requisito:** UX-GLB-04. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Publicar oferta, demanda, contraproposta, cotação e ocorrência no demo. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Antes e após cada ação o usuário encontra indicação visível de simulação; não há confirmação de transação real.

**Esperado B:** Mapa, documentos e seletor de perfil também são identificados como demonstração, sem autenticação/GPS real.

**Instrumento/evidência:** Inspeção + rede mock; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-05 - Estados de carregamento

**Requisito:** UX-GLB-05. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Ativar atraso mock de 800 ms e abrir cada bloco assíncrono das sete telas. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Durante a espera existe loading identificável; o conteúdo é exibido ao terminar a espera.

**Esperado B:** Enviar formulário durante loading não cria segunda operação; carregamento não elimina valores já digitados.

**Instrumento/evidência:** Componentes + fake timers; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-04.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-06 - Estados de erro e nova tentativa

**Requisito:** UX-GLB-06. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Ativar falha mock na carga de lista e no envio de cada formulário. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Erro informa falha e oferece Tentar novamente, sem anunciar sucesso.

**Esperado B:** Desativar a falha e repetir mantém dados digitados e conclui uma única operação, sem loop automático.

**Instrumento/evidência:** E2E negativo/recuperação; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-04.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-07 - Estados vazios

**Requisito:** UX-GLB-07. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Ativar listas vazias e executar busca sem correspondência. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Cada lista vazia apresenta mensagem de ausência, sem tabela quebrada nem indicador de sucesso falso.

**Esperado B:** Quando há filtro ativo, Limpar filtros restaura dados; quando não há dados, ação de cadastro aparece somente no contexto permitido.

**Instrumento/evidência:** Componente + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** HQA-03.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-08 - Feedback de ações

**Requisito:** UX-GLB-08. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Salvar rascunho, publicar e confirmar nos fluxos do recorte. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Cada ação concluída apresenta mensagem textual de sucesso ou falha compatível com o estado local.

**Esperado B:** Mensagem é anunciável por tecnologia assistiva, não depende só de cor e não apaga dados em falha.

**Instrumento/evidência:** Componente + inspeção manual; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-04.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-09 - Acesso por teclado

**Requisito:** UX-GLB-09. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Executar por teclado cada ação primária nas sete telas sem mouse. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Tab alcança links/inputs/botões, Enter/Espaço ativa controles adequados, sem armadilha de teclado.

**Esperado B:** Drawers/modais recebem foco, fecham por Escape quando seguro e devolvem foco ao gatilho; ordem acompanha a leitura.

**Instrumento/evidência:** Manual + E2E teclado; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-03;HQA-16.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-10 - Foco visível e labels

**Requisito:** UX-GLB-10. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Inspecionar nomes acessíveis, erros, semântica e contraste nas sete rotas. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Inputs têm labels associados, botões nome acessível, foco visível e erros relacionados ao campo.

**Esperado B:** Textos atendem os limites de contraste definidos em QUAL-01, status usam texto/ícone e semântica de página/tabela é validada manualmente.

**Instrumento/evidência:** axe + checklist manual + contraste; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-03;HQA-16.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-11 - Layout em três resoluções

**Requisito:** UX-GLB-11. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Abrir sete rotas em 1440x900, 768x1024 e 390x844. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Todas as 21 combinações permitem ler dados e usar ações primárias sem corte nem scroll horizontal da página.

**Esperado B:** Zoom de 200% em desktop e reflow em 320 CSS px preservam conteúdo essencial; tabelas podem ter scroll próprio identificado.

**Instrumento/evidência:** Screenshots + interação manual; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-02;HQA-15;HQA-18.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-GLB-12 - Coerência de fixtures

**Requisito:** UX-GLB-12. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Perfil definido em NAV-01; fixture TODAS; relógio fixo do cenário; rota `todas as rotas NAV-01`; condições QUAL-01.

**Procedimento:** Conferir entidades e relacionamentos da fixture aprovada. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** IDs são únicos; referências existem; quantidades, valores, fornecedor, destino e datas concordam dentro de cada cenário.

**Esperado B:** Eventos relativos usam o relógio do cenário e não o relógio real; cenários independentes não são ligados como a mesma operação.

**Instrumento/evidência:** Unitário de dados + conferência; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-06.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DASH-01 - Título e apresentação

**Requisito:** UX-DASH-01. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DASH-A; relógio fixo do cenário; rota `/dashboard`; condições QUAL-01.

**Procedimento:** Abrir /dashboard como comprador. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** H1 Visão geral e texto de contexto da página estão presentes.

**Esperado B:** Título sem duplicação de H1 e apresentação continuam legíveis nas três resoluções.

**Instrumento/evidência:** Inspeção DOM + visual; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-01-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DASH-02 - Quatro indicadores

**Requisito:** UX-DASH-02. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DASH-A; relógio fixo do cenário; rota `/dashboard`; condições QUAL-01.

**Procedimento:** Abrir dashboard com fixture DASH-A. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Quatro cards exibem 12 demandas, 8 negociações, 15 pedidos e 6 cotações com rótulos corretos.

**Esperado B:** Período abril/2025, bases anteriores 10/7/14/4 e variações arredondadas 20/14/7/50% são explícitos; tabela é amostra, não total dos KPIs.

**Instrumento/evidência:** Unitário + inspeção; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-01-02.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DASH-03 - Fluxo operacional

**Requisito:** UX-DASH-03. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DASH-A; relógio fixo do cenário; rota `/dashboard`; condições QUAL-01.

**Procedimento:** Inspecionar o bloco Fluxo operacional. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Demanda concluída, Negociação em andamento e Pedido/entrega pendente aparecem nessa ordem.

**Esperado B:** Texto informa que é visão ilustrativa de fluxo; não altera nem substitui status de pedido específico.

**Instrumento/evidência:** Inspeção visual/manual; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-01-02.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DASH-04 - Negociações recentes

**Requisito:** UX-DASH-04. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DASH-A; relógio fixo do cenário; rota `/dashboard`; condições QUAL-01.

**Procedimento:** Abrir negociações recentes. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** A tabela apresenta produto/serviço, tipo, fornecedor, valor, status e atualização legíveis.

**Esperado B:** A ação Abrir do cenário NG-2048 chega à negociação correspondente; ações de registros sem detalhe no recorte são indisponíveis e explicadas.

**Instrumento/evidência:** Componente + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-01-02.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DASH-05 - Cotações recentes

**Requisito:** UX-DASH-05. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DASH-A; relógio fixo do cenário; rota `/dashboard`; condições QUAL-01.

**Procedimento:** Inspecionar cotações recentes do dashboard. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Cada registro mostra origem, destino, carga, menor valor e status da fixture.

**Esperado B:** Registros são amostra rotulada; acesso a Fretes abre a lista aprovada sem sugerir contratação efetiva.

**Instrumento/evidência:** Componente + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-01-03.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DASH-06 - Atividades recentes

**Requisito:** UX-DASH-06. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DASH-A; relógio fixo do cenário; rota `/dashboard`; condições QUAL-01.

**Procedimento:** Abrir atividades recentes usando REFERENCE_DATE do dashboard. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Eventos aparecem do mais recente ao mais antigo, com tempo relativo coerente.

**Esperado B:** Atividade de PD-4578 identifica AgroBrasil, igual ao pedido; eventos sem objeto do recorte não criam links quebrados.

**Instrumento/evidência:** Unitário temporal + inspeção; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-01-03.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DASH-07 - Ação nova demanda

**Requisito:** UX-DASH-07. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DASH-A; relógio fixo do cenário; rota `/dashboard`; condições QUAL-01.

**Procedimento:** Acionar Nova demanda no dashboard. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Abre /demandas/nova na etapa Informações sem submissão automática.

**Esperado B:** Voltar ao dashboard funciona por navegação; alterações não salvas recebem a regra de abandono DEC-UX-04.

**Instrumento/evidência:** E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-01-01;HQA-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FOR-01 - Indicadores de fornecimento

**Requisito:** UX-FOR-01. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Fornecedor; fixture FOR-A; relógio fixo do cenário; rota `/fornecimentos`; condições QUAL-01.

**Procedimento:** Abrir fornecimentos com as oito linhas de FOR-A. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** KPIs calculados exibem cinco ativos, 6900 t disponíveis, dois em negociação e três abaixo de 500 t.

**Esperado B:** Contagens representam a mesma lista completa antes de filtros; publicar item válido recalcula KPIs com a regra de estoque proposta.

**Instrumento/evidência:** Unitário + componente; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-02-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FOR-02 - Inventário em tabela

**Requisito:** UX-FOR-02. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Fornecedor; fixture FOR-A; relógio fixo do cenário; rota `/fornecimentos`; condições QUAL-01.

**Procedimento:** Abrir a lista de fornecimentos. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Oito linhas exibem produto, categoria, origem, quantidade/unidade, preço, status e atualização.

**Esperado B:** Valores e unidades são formatados em pt-BR sem corte; coluna de ações tem nomes acessíveis.

**Instrumento/evidência:** Inspeção + componente; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-02-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FOR-03 - Filtrar fornecimentos

**Requisito:** UX-FOR-03. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Fornecedor; fixture FOR-A; relógio fixo do cenário; rota `/fornecimentos`; condições QUAL-01.

**Procedimento:** Aplicar busca soja, categoria Grãos e status Ativo. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Somente registros que atendem simultaneamente aos filtros ficam visíveis.

**Esperado B:** Busca sem resultados mostra vazio; limpar restaura oito linhas; comparação textual ignora maiúsculas e acentos.

**Instrumento/evidência:** Unitário de filtro + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-02-03;HQA-03.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FOR-04 - Painel de inclusão

**Requisito:** UX-FOR-04. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Fornecedor; fixture FOR-A; relógio fixo do cenário; rota `/fornecimentos`; condições QUAL-01.

**Procedimento:** Acionar Novo fornecimento no perfil fornecedor. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Drawer abre sobre a lista, com título, Fechar e foco inicial previsível.

**Esperado B:** Escape/Fechar devolvem foco; com alterações há escolha Descartar ou Continuar editando.

**Instrumento/evidência:** Componente + teclado; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-02-04.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FOR-05 - Campos do fornecimento

**Requisito:** UX-FOR-05. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Fornecedor; fixture FOR-A; relógio fixo do cenário; rota `/fornecimentos`; condições QUAL-01.

**Procedimento:** Inspecionar drawer de fornecimento. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Produto, quantidade, unidade, preço e origem são campos obrigatórios com labels visíveis.

**Esperado B:** Quantidade aceita até três casas decimais e preço até duas; unidade é explicitada junto ao preço e compatível com a fixture.

**Instrumento/evidência:** Componente + schema; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-02-02.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FOR-06 - Validações obrigatórias

**Requisito:** UX-FOR-06. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Fornecedor; fixture FOR-A; relógio fixo do cenário; rota `/fornecimentos`; condições QUAL-01.

**Procedimento:** Tentar publicar com campo vazio, quantidade 0/-1 e preço inválido. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Nenhum item é criado; campos inválidos recebem mensagem textual e foco no primeiro erro.

**Esperado B:** Corrigir para soja, 2 t, R$150,00/t e Sorriso-MT permite envio; dupla ativação não duplica registro.

**Instrumento/evidência:** Schema + E2E negativo; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-02-02.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FOR-07 - Publicação demonstrativa

**Requisito:** UX-FOR-07. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Fornecedor; fixture FOR-A; relógio fixo do cenário; rota `/fornecimentos`; condições QUAL-01.

**Procedimento:** Publicar os dados válidos de FOR-VALIDO. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Um registro novo aparece na lista em memória e há mensagem Fornecimento publicado em demonstração.

**Esperado B:** Drawer fecha, KPIs são atualizados e mudança permanece na sessão; reset demo restaura fixture original.

**Instrumento/evidência:** E2E positivo; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-02-01;HQA-02.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FOR-08 - Paginação coerente

**Requisito:** UX-FOR-08. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Fornecedor; fixture FOR-PAG; trocar explicitamente para FOR-A no subcaso B com oito itens; relógio fixo do cenário; rota `/fornecimentos`; condições QUAL-01.

**Procedimento:** Usar fixture FOR-PAG com 12 registros e página de tamanho 10. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Página 1 exibe 1-10 de 12, página 2 exibe 11-12 de 12 e controles respeitam limites.

**Esperado B:** Filtrar redefine página para 1 e total visível; após reset explícito com FOR-A, a base de oito itens não permite avançar.

**Instrumento/evidência:** Componente + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-02-03.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DEM-01 - Wizard de três etapas

**Requisito:** UX-DEM-01. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DEM-A; relógio fixo do cenário; rota `/demandas/nova`; condições QUAL-01.

**Procedimento:** Iniciar demanda única e depois recorrente. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Stepper contém Informações, Recorrência e Revisão; dados básicos ficam na etapa 1 e frequência/fim somente na etapa 2.

**Esperado B:** Demanda única pula a etapa 2, marcada Não aplicável; voltar preserva dados e etapas futuras não pulam validações.

**Instrumento/evidência:** E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-03-01;FE-03-05.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DEM-02 - Campos iniciais

**Requisito:** UX-DEM-02. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DEM-A; relógio fixo do cenário; rota `/demandas/nova`; condições QUAL-01.

**Procedimento:** Preencher produto, quantidade, unidade, local e data na etapa 1. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Todos os cinco campos são obrigatórios; quantidade deve ser positiva e a data não anterior ao relógio fixo.

**Esperado B:** Dados inválidos impedem continuar, não geram demanda e recebem erro acessível; unidade t/kg/un é preservada.

**Instrumento/evidência:** Schema + componente; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-03-04.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DEM-03 - Seleção tipo de demanda

**Requisito:** UX-DEM-03. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DEM-A; relógio fixo do cenário; rota `/demandas/nova`; condições QUAL-01.

**Procedimento:** Alternar única e recorrente por mouse e teclado. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Apenas uma opção fica selecionada e seu estado é perceptível.

**Esperado B:** Ao mudar para única, campos de recorrência deixam de ser exigidos; resumo reflete a seleção imediatamente.

**Instrumento/evidência:** Componente + teclado; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-03-01;FE-03-02.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DEM-04 - Campos condicionais

**Requisito:** UX-DEM-04. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DEM-A; relógio fixo do cenário; rota `/demandas/nova`; condições QUAL-01.

**Procedimento:** Escolher recorrente e avançar à etapa 2. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Frequência semanal/quinzenal/mensal e data final ficam obrigatórias; quantidade é rotulada por ocorrência.

**Esperado B:** Voltar e escolher única remove recorrência do payload demonstrativo sem bloquear revisão.

**Instrumento/evidência:** Schema + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-03-02;FE-03-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DEM-05 - Validação de datas

**Requisito:** UX-DEM-05. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DEM-A; relógio fixo do cenário; rota `/demandas/nova`; condições QUAL-01.

**Procedimento:** Usar início 20/04/2025 e fim 19/04/2025. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Avanço é bloqueado com mensagem Data final não pode anteceder a primeira entrega.

**Esperado B:** Fim 20/04/2025 é aceito e fim 21/04 também; datas são locais ao cenário, sem mudança por fuso do dispositivo.

**Instrumento/evidência:** Unitário de limites + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-03-03;HQA-05.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DEM-06 - Resumo dinâmico

**Requisito:** UX-DEM-06. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DEM-A; relógio fixo do cenário; rota `/demandas/nova`; condições QUAL-01.

**Procedimento:** Alterar os cinco campos e o tipo de demanda. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Resumo apresenta os valores atuais e usa Não informado em campos vazios.

**Esperado B:** Voltar e editar atualiza revisão sem dados antigos; quantidade/unidade e datas mantêm formatação.

**Instrumento/evidência:** Componente + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-03-05.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DEM-07 - Guardar rascunho

**Requisito:** UX-DEM-07. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DEM-A; relógio fixo do cenário; rota `/demandas/nova`; condições QUAL-01.

**Procedimento:** Salvar demanda parcial como rascunho e sair do wizard. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Rascunho em memória da sessão pode ser reaberto sem perda dos campos preenchidos.

**Esperado B:** Recarregar/resetar o demo limpa rascunho e aviso explica essa limitação antes de salvar; não afirma armazenamento no servidor.

**Instrumento/evidência:** E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-03-06.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-DEM-08 - Revisão e conclusão

**Requisito:** UX-DEM-08. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture DEM-A; relógio fixo do cenário; rota `/demandas/nova`; condições QUAL-01.

**Procedimento:** Concluir demanda única válida e recorrente válida. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Revisão exibe os dados e Publicar demanda cria uma única demanda demo com ID e confirmação.

**Esperado B:** Falha injetada preserva conteúdo e não cria ID; correção/retry conclui; resultado não dispara matching real.

**Instrumento/evidência:** E2E positivo/negativo; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** HQA-04;HQA-06.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-NEG-01 - Identificação e fase

**Requisito:** UX-NEG-01. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture NEG-A; relógio fixo do cenário; rota `/negociacoes/NG-2048`; condições QUAL-01.

**Procedimento:** Abrir /negociacoes/NG-2048. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** ID, etapas e prazo absoluto/contador usam o cenário NEG-A e seu relógio fixo.

**Esperado B:** Ao avançar fake timer até encerramento, contador não fica negativo e ações indisponíveis explicam o prazo.

**Instrumento/evidência:** Unitário temporal + inspeção; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-04-03;HQA-08.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-NEG-02 - Três propostas

**Requisito:** UX-NEG-02. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture NEG-A; relógio fixo do cenário; rota `/negociacoes/NG-2048`; condições QUAL-01.

**Procedimento:** Carregar propostas NEG-A. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Três fornecedores exibem reputação demo, total, preço unitário, prazo, origem e CIF/FOB da fixture.

**Esperado B:** Avaliações/verificação são rotuladas fictícias; total por proposta equivale a 500 t vezes preço por t.

**Instrumento/evidência:** Componente + unitário; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** HQA-07.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-NEG-03 - Destaque de proposta

**Requisito:** UX-NEG-03. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture NEG-A; relógio fixo do cenário; rota `/negociacoes/NG-2048`; condições QUAL-01.

**Procedimento:** Inspecionar o destaque da proposta AgroBrasil. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Destaque visual é percebido junto do preço e informa Destaque ilustrativo; não é recomendação automática.

**Esperado B:** CIF e FOB permanecem explícitos; o sistema não classifica custo posto no destino sem frete conhecido.

**Instrumento/evidência:** Inspeção + leitura manual; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** HQA-07.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-NEG-04 - Ordenação de propostas

**Requisito:** UX-NEG-04. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture NEG-A; relógio fixo do cenário; rota `/negociacoes/NG-2048`; condições QUAL-01.

**Procedimento:** Ordenar as três propostas por valor total crescente. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Ordem é AgroBrasil 2450000, CoopAgro 2560000, CampoFértil 2710000 em BRL.

**Esperado B:** Ordenação preserva seleção e foco; empate usa ID crescente; texto esclarece que não inclui frete FOB desconhecido.

**Instrumento/evidência:** Unitário + componente; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-04-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-NEG-05 - Resumo da demanda

**Requisito:** UX-NEG-05. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture NEG-A; relógio fixo do cenário; rota `/negociacoes/NG-2048`; condições QUAL-01.

**Procedimento:** Abrir resumo da negociação NG-2048. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Mostra soja, 500 t, Goiânia-GO, 20/04/2025 e descrição da fixture.

**Esperado B:** Modalidade é ilustrativa; a negociação não é ligada ao pedido PD-4578, que pertence a outro cenário.

**Instrumento/evidência:** Inspeção de dados; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-06.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-NEG-06 - Contraoferta simulada

**Requisito:** UX-NEG-06. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture NEG-A; relógio fixo do cenário; rota `/negociacoes/NG-2048`; condições QUAL-01.

**Procedimento:** Selecionar proposta válida e abrir Enviar contraproposta. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Modal mostra destinatário e campos valor positivo, prazo em dias positivo e mensagem até 500 caracteres; confirmar registra ação demo.

**Esperado B:** Sem seleção, com valor inválido ou negociação vencida, envio é bloqueado; cancelar não registra contraproposta.

**Instrumento/evidência:** Componente + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-04-04;FE-04-03.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-NEG-07 - Seleção de fornecedor

**Requisito:** UX-NEG-07. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture NEG-A; relógio fixo do cenário; rota `/negociacoes/NG-2048`; condições QUAL-01.

**Procedimento:** Selecionar proposta válida e acionar Selecionar fornecedor. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Diálogo mostra fornecedor, total, prazo e frete; confirmar muda para fornecedor selecionado.

**Esperado B:** Cancelar mantém estado; dupla confirmação não gera duas seleções; o mock não cria automaticamente o pedido histórico.

**Instrumento/evidência:** E2E + unitário; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-04-02.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-NEG-08 - Validade de proposta

**Requisito:** UX-NEG-08. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture NEG-A; relógio fixo do cenário; rota `/negociacoes/NG-2048`; condições QUAL-01.

**Procedimento:** Usar proposta vencida e negociação encerrada. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Seleção e contraproposta ficam bloqueadas com motivo textual.

**Esperado B:** Proposta válida antes do limite permite confirmação; a transição ocorre ao atingir expiresAt mesmo com a tela aberta.

**Instrumento/evidência:** Fake timers + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-04-03;HQA-08.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-PED-01 - Identificação e status

**Requisito:** UX-PED-01. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture PED-A; relógio fixo do cenário; rota `/pedidos/PD-4578`; condições QUAL-01.

**Procedimento:** Abrir /pedidos/PD-4578. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** ID #4578 e status Em andamento ficam destacados.

**Esperado B:** Status corresponde ao evento Em transporte do cenário PED-A, não ao fluxo ilustrativo do dashboard.

**Instrumento/evidência:** Inspeção de dados; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** HQA-10.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-PED-02 - Linha do tempo

**Requisito:** UX-PED-02. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture PED-A; relógio fixo do cenário; rota `/pedidos/PD-4578`; condições QUAL-01.

**Procedimento:** Abrir timeline do pedido. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Criado, Confirmado, Preparação, Em transporte e Entregue aparecem na ordem aprovada.

**Esperado B:** Entregue permanece previsto/pendente; eventos realizados e estimados são distinguíveis sem depender só de cor.

**Instrumento/evidência:** Componente + inspeção; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-05-02.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-PED-03 - Itens e quantidades

**Requisito:** UX-PED-03. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture PED-A; relógio fixo do cenário; rota `/pedidos/PD-4578`; condições QUAL-01.

**Procedimento:** Conferir linhas de pedido PED-A. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Soja 24 t x 2450, fertilizante 100 un x 320 e milho 28 t x 1285 têm totais 58800, 32000 e 35980.

**Esperado B:** Serviço frete de 8200 é rotulado incluído no frete, fora do subtotal de produtos; quantidades/unidades ficam explícitas.

**Instrumento/evidência:** Unitário + inspeção; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-05-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-PED-04 - Cálculo de subtotal e total

**Requisito:** UX-PED-04. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture PED-A; relógio fixo do cenário; rota `/pedidos/PD-4578`; condições QUAL-01.

**Procedimento:** Calcular o resumo financeiro em centavos. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Subtotal 12678000 centavos + frete 820000 = total 13498000 centavos; nunca soma frete duas vezes.

**Esperado B:** Teste com centavos e quantidade fracionária segue arredondamento por linha definido em DADOS-01, sem float ingênuo.

**Instrumento/evidência:** Unitário + conferência QA; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-05-01;HQA-09.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-PED-05 - Fornecedor e entrega

**Requisito:** UX-PED-05. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture PED-A; relógio fixo do cenário; rota `/pedidos/PD-4578`; condições QUAL-01.

**Procedimento:** Inspecionar fornecedor e entrega. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** AgroBrasil e destino Santos-SP, transportadora demo e previsão pertencem ao cenário PED-A.

**Esperado B:** Contatos são explicitamente fictícios, sem links que enviem mensagem real; rastreio histórico é indisponível com explicação, separado de FR-1084.

**Instrumento/evidência:** Inspeção + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** HQA-10.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-PED-06 - Histórico consistente

**Requisito:** UX-PED-06. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture PED-A; relógio fixo do cenário; rota `/pedidos/PD-4578`; condições QUAL-01.

**Procedimento:** Conferir eventos históricos. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Eventos aparecem do mais recente ao mais antigo, com data/hora e descrição consistentes.

**Esperado B:** Eventos futuros são previsões, não fatos; timezone America/Sao_Paulo acompanha a interpretação temporal.

**Instrumento/evidência:** Unitário temporal + componente; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-05-02.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-PED-07 - Ações de cabeçalho

**Requisito:** UX-PED-07. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture PED-A; relógio fixo do cenário; rota `/pedidos/PD-4578`; condições QUAL-01.

**Procedimento:** Acionar Baixar pedido e Falar com fornecedor. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Cada botão abre aviso acessível de demonstração com ação Fechar e sem envio/download real prometido.

**Esperado B:** Aviso informa que o recurso produtivo está fora do recorte; teclado fecha e retorna foco; nenhum contato externo é acionado.

**Instrumento/evidência:** E2E + rede; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-05-03.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FRT-01 - Filtros de carga

**Requisito:** UX-FRT-01. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Transportadora; fixture FRT-A; relógio fixo do cenário; rota `/fretes/solicitacoes`; condições QUAL-01.

**Procedimento:** Preencher origem, destino, carga e data em solicitações. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Quatro filtros aceitam valores e Buscar cargas aplica a consulta local.

**Esperado B:** Limpar filtros remove restrições; os campos possuem labels e funcionam por teclado.

**Instrumento/evidência:** Componente + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-06-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FRT-02 - Listagem de fretes

**Requisito:** UX-FRT-02. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Transportadora; fixture FRT-A; relógio fixo do cenário; rota `/fretes/solicitacoes`; condições QUAL-01.

**Procedimento:** Abrir as 12 cargas de FRT-A. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Tabela apresenta origem/destino, carga, peso, coleta, prazo e status.

**Esperado B:** Ordem inicial é coleta mais recente primeiro, com ID crescente em empate; contador reflete resultado filtrado.

**Instrumento/evidência:** Unitário de ordenação + inspeção; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-06-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FRT-03 - Filtragem correta

**Requisito:** UX-FRT-03. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Transportadora; fixture FRT-A; relógio fixo do cenário; rota `/fretes/solicitacoes`; condições QUAL-01.

**Procedimento:** Filtrar Sorriso-MT, Santos-SP e soja. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Aparecem somente cargas que satisfazem todos os campos preenchidos; data exige igualdade de dia.

**Esperado B:** Consulta incompatível exibe vazio; limpar restaura 12 cargas; maiúsculas/acentos não alteram correspondência textual.

**Instrumento/evidência:** Unitário + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-06-01.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FRT-04 - Seleção de carga

**Requisito:** UX-FRT-04. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Transportadora; fixture FRT-A; relógio fixo do cenário; rota `/fretes/solicitacoes`; condições QUAL-01.

**Procedimento:** Selecionar duas cargas diferentes. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Painel mostra origem, destino, peso e datas da linha atualmente selecionada.

**Esperado B:** Sem seleção, não há envio habilitado; seleção e cabeçalho do painel indicam o mesmo ID.

**Instrumento/evidência:** Componente + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-06-03.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FRT-05 - Formulário cotação

**Requisito:** UX-FRT-05. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Transportadora; fixture FRT-A; relógio fixo do cenário; rota `/fretes/solicitacoes`; condições QUAL-01.

**Procedimento:** Inspecionar painel de cotação. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Valor BRL, data estimada de entrega, validade e observações estão presentes; os três primeiros são obrigatórios.

**Esperado B:** Observações são opcionais, limite 500 e contador; 501 caracteres são rejeitados sem truncamento silencioso; datas têm rótulos inequívocos.

**Instrumento/evidência:** Schema + componente; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-06-03.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FRT-06 - Validação do envio

**Requisito:** UX-FRT-06. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Transportadora; fixture FRT-A; relógio fixo do cenário; rota `/fretes/solicitacoes`; condições QUAL-01.

**Procedimento:** Enviar cotação com valor 0, data anterior à coleta ou validade anterior ao relógio. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Envio é impedido e mensagem indica o campo inválido; nenhuma cotação é criada.

**Esperado B:** Limites de igualdade são aceitos; valor até duas casas, data estimada não excede prazo da carga; campo obrigatório vazio bloqueia.

**Instrumento/evidência:** Unitário de limites + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-06-04;HQA-12.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FRT-07 - Envio com feedback

**Requisito:** UX-FRT-07. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Transportadora; fixture FRT-A; relógio fixo do cenário; rota `/fretes/solicitacoes`; condições QUAL-01.

**Procedimento:** Enviar cotação válida para FRT-01. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Uma cotação demo com ID fica vinculada à carga e há feedback de sucesso.

**Esperado B:** Duplo clique não duplica; falha injetada não registra sucesso e preserva dados para retry.

**Instrumento/evidência:** E2E positivo/negativo; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-06-02;HQA-11.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-FRT-08 - Mudança de carga segura

**Requisito:** UX-FRT-08. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Transportadora; fixture FRT-A; relógio fixo do cenário; rota `/fretes/solicitacoes`; condições QUAL-01.

**Procedimento:** Preencher cotação para FRT-01 e tentar mudar para FRT-02. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Confirmação oferece Descartar e trocar ou Continuar editando; continuar mantém carga e dados originais.

**Esperado B:** Descartar troca carga, limpa formulário e impede atribuir valores/rascunho à carga errada.

**Instrumento/evidência:** E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** HQA-11.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-RAS-01 - Identificação da entrega

**Requisito:** UX-RAS-01. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture RAS-A; relógio fixo do cenário; rota `/fretes/entregas/FR-1084`; condições QUAL-01.

**Procedimento:** Abrir /fretes/entregas/FR-1084. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** ID, Em transporte, 68% da rota e 4 de 5 eventos são exibidos como indicadores diferentes.

**Esperado B:** Nenhum cálculo deriva 68% de 4/5; entrega confirmada permanece pendente na fixture.

**Instrumento/evidência:** Componente + inspeção; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-07-03.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-RAS-02 - Resumo de viagem

**Requisito:** UX-RAS-02. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture RAS-A; relógio fixo do cenário; rota `/fretes/entregas/FR-1084`; condições QUAL-01.

**Procedimento:** Conferir resumo da viagem RAS-A. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Previsão 26/09/2025 14:30, TransLog demo e veículo ABC-1D23 estão presentes.

**Esperado B:** Texto relativo deriva de 24/09/2025 14:30 -03:00; atraso/avanço do relógio altera relativo sem alterar data absoluta.

**Instrumento/evidência:** Unitário temporal; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** HQA-14.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-RAS-03 - Mapa demonstrativo

**Requisito:** UX-RAS-03. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture RAS-A; relógio fixo do cenário; rota `/fretes/entregas/FR-1084`; condições QUAL-01.

**Procedimento:** Abrir mapa demonstrativo e simular sua indisponibilidade. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Mapa identifica origem Sorriso, destino Santos, trajeto e veículo com aviso Dados simulados.

**Esperado B:** Falha do mapa preserva origem/destino, último evento e atualização em texto; controles não prometem GPS real.

**Instrumento/evidência:** E2E fallback + inspeção; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-07-01;HQA-13.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-RAS-04 - Linha do tempo

**Requisito:** UX-RAS-04. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture RAS-A; relógio fixo do cenário; rota `/fretes/entregas/FR-1084`; condições QUAL-01.

**Procedimento:** Ler eventos da entrega. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Coleta, trânsito, parada, previsão atualizada e confirmação pendente aparecem em ordem temporal.

**Esperado B:** Cada evento mostra horário; a atualização da previsão é evento ocorrido, mas a entrega prevista permanece pendente; última atualização é explícita e evento antigo não sugere tempo real.

**Instrumento/evidência:** Componente + fake timers; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-07-02;HQA-14.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-RAS-05 - Dados da carga

**Requisito:** UX-RAS-05. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture RAS-A; relógio fixo do cenário; rota `/fretes/entregas/FR-1084`; condições QUAL-01.

**Procedimento:** Conferir dados da carga RAS-A. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Soja, 24 t/24000 kg, valor 192000 BRL, origem, destino e coleta conferem com fixture.

**Esperado B:** Conversão t/kg é exata; a carga de setembro é cenário independente das cotações e pedido de abril.

**Instrumento/evidência:** Unitário + inspeção; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-X-06.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-RAS-06 - Motorista e veículo

**Requisito:** UX-RAS-06. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture RAS-A; relógio fixo do cenário; rota `/fretes/entregas/FR-1084`; condições QUAL-01.

**Procedimento:** Inspecionar motorista e veículo. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Cartão mostra motorista demonstrativo, placa e transportadora da fixture.

**Esperado B:** Não apresenta CPF/CNH/telefone reais nem links externos ativos; rótulo de dado fictício fica visível.

**Instrumento/evidência:** Inspeção DOM/manual; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-07-04.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-RAS-07 - Documentos simulados

**Requisito:** UX-RAS-07. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture RAS-A; relógio fixo do cenário; rota `/fretes/entregas/FR-1084`; condições QUAL-01.

**Procedimento:** Acionar os quatro documentos do tracking. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Cada item informa tipo e que a ação é demonstração; abre aviso local sem afirmar emissão fiscal.

**Esperado B:** Nenhum recurso privado é baixado, nenhum link externo é acionado e o aviso é acessível por teclado.

**Instrumento/evidência:** E2E + rede; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** FE-07-04.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

### TC-RAS-08 - Reportar ocorrência

**Requisito:** UX-RAS-08. **Responsável de avaliação:** QA independente a designar. **Estado:** NÃO EXECUTADO.

**Preparação:** resetar demo; perfil Comprador; fixture RAS-A; relógio fixo do cenário; rota `/fretes/entregas/FR-1084`; condições QUAL-01.

**Procedimento:** Abrir Reportar ocorrência e preencher tipo e descrição. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

**Esperado A:** Formulário exige tipo e descrição de 1 a 500 caracteres; envio gera protocolo demo vinculado a FR-1084.

**Esperado B:** Vazio/501 caracteres bloqueiam; cancelar não cria registro; falha preserva dados e não anuncia sucesso.

**Instrumento/evidência:** Schema + E2E; anexar prova para A e B, commit, browser/viewport, observação e responsável. **Referências anteriores auxiliares:** NOVO.

**Registro a preencher após executar:** A: não executado; B: não executado; nota: em branco; obtido: não coletado; evidência: não produzida. Reteste cria registro de versão próprio.

## Regra de preenchimento A/B

Na avaliação final, registrar PASSOU, FALHOU ou NAO_COMPROVADO em resultado_a e resultado_b. Nota 1 requer PASSOU/PASSOU; 0,5 requer PASSOU/FALHOU; qualquer NAO_COMPROVADO ou falha de A produz zero. Não usar B não executado como meia nota. Enquanto a rodada/avaliação não ocorreu, manter campos e nota em branco. Ausência total de experimento não é pontuação zero do software.
