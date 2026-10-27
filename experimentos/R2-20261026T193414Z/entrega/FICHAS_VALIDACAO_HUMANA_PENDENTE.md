# Fichas pendentes de validação humana

**Estado: NÃO EXECUTADO.** Estas fichas não alteram as notas congeladas da R2.
Utilizar o produto de nove arquivos identificado no manifesto final. Preencher
somente após execução real por uma pessoa. Registrar nome, data/fuso, versão,
ambiente, passos, resultado obtido e evidências antes/depois. Não converter
capturas/DOM/testes de agente em aprovação humana.

Para repetir: abrir o produto conforme seu README; preservar a rodada original.
Uma homologação posterior deve receber identificação e relatório próprios. Não
editar resultado_final.json ou apagar os oito zeros históricos da R2.

## UX-GLB-08 — Feedback de ações

**Crítico:** não. **Estado original:** NÃO COMPROVADO (nota 0).
**Método exigido:** Componente + inspeção manual.
**Rota:** todas as rotas NAV-01. **Fixture:** TODAS.

**Aceite A, literal:** Cada ação concluída apresenta mensagem textual de sucesso ou falha compatível com o estado local

**Aceite B, literal:** Mensagem é anunciável por tecnologia assistiva, não depende só de cor e não apaga dados em falha

**Procedimento previsto:** Salvar rascunho, publicar e confirmar nos fluxos do recorte. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

- Avaliador humano e data/fuso: PENDENTE.
- Manifesto/versão e ambiente (navegador, resolução, tecnologia assistiva/zoom quando aplicável): PENDENTE.
- Passos executados e obtido A: NÃO EXECUTADO.
- Passos executados e obtido B: NÃO EXECUTADO.
- Caminhos das provas originais A/B: PENDENTE.
- Decisão fundamentada A/B e nota proposta: NÃO AVALIADO.


## UX-GLB-09 — Acesso por teclado

**Crítico:** sim. **Estado original:** NÃO COMPROVADO (nota 0).
**Método exigido:** Manual + E2E teclado.
**Rota:** todas as rotas NAV-01. **Fixture:** TODAS.

**Aceite A, literal:** Tab alcança links/inputs/botões, Enter/Espaço ativa controles adequados, sem armadilha de teclado

**Aceite B, literal:** Drawers/modais recebem foco, fecham por Escape quando seguro e devolvem foco ao gatilho; ordem acompanha a leitura

**Procedimento previsto:** Executar por teclado cada ação primária nas sete telas sem mouse. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

- Avaliador humano e data/fuso: PENDENTE.
- Manifesto/versão e ambiente (navegador, resolução, tecnologia assistiva/zoom quando aplicável): PENDENTE.
- Passos executados e obtido A: NÃO EXECUTADO.
- Passos executados e obtido B: NÃO EXECUTADO.
- Caminhos das provas originais A/B: PENDENTE.
- Decisão fundamentada A/B e nota proposta: NÃO AVALIADO.


## UX-GLB-10 — Foco visível e labels

**Crítico:** sim. **Estado original:** NÃO COMPROVADO (nota 0).
**Método exigido:** axe + checklist manual + contraste.
**Rota:** todas as rotas NAV-01. **Fixture:** TODAS.

**Aceite A, literal:** Inputs têm labels associados, botões nome acessível, foco visível e erros relacionados ao campo

**Aceite B, literal:** Textos atendem os limites de contraste definidos em QUAL-01, status usam texto/ícone e semântica de página/tabela é validada manualmente

**Procedimento previsto:** Inspecionar nomes acessíveis, erros, semântica e contraste nas sete rotas. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

- Avaliador humano e data/fuso: PENDENTE.
- Manifesto/versão e ambiente (navegador, resolução, tecnologia assistiva/zoom quando aplicável): PENDENTE.
- Passos executados e obtido A: NÃO EXECUTADO.
- Passos executados e obtido B: NÃO EXECUTADO.
- Caminhos das provas originais A/B: PENDENTE.
- Decisão fundamentada A/B e nota proposta: NÃO AVALIADO.


## UX-GLB-11 — Layout em três resoluções

**Crítico:** não. **Estado original:** NÃO COMPROVADO (nota 0).
**Método exigido:** Screenshots + interação manual.
**Rota:** todas as rotas NAV-01. **Fixture:** TODAS.

**Aceite A, literal:** Todas as 21 combinações permitem ler dados e usar ações primárias sem corte nem scroll horizontal da página

**Aceite B, literal:** Zoom de 200% em desktop e reflow em 320 CSS px preservam conteúdo essencial; tabelas podem ter scroll próprio identificado

**Procedimento previsto:** Abrir sete rotas em 1440x900, 768x1024 e 390x844. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

- Avaliador humano e data/fuso: PENDENTE.
- Manifesto/versão e ambiente (navegador, resolução, tecnologia assistiva/zoom quando aplicável): PENDENTE.
- Passos executados e obtido A: NÃO EXECUTADO.
- Passos executados e obtido B: NÃO EXECUTADO.
- Caminhos das provas originais A/B: PENDENTE.
- Decisão fundamentada A/B e nota proposta: NÃO AVALIADO.


## UX-DASH-01 — Título e apresentação

**Crítico:** não. **Estado original:** NÃO COMPROVADO (nota 0).
**Método exigido:** Inspeção DOM + visual.
**Rota:** /dashboard. **Fixture:** DASH-A.

**Aceite A, literal:** H1 Visão geral e texto de contexto da página estão presentes

**Aceite B, literal:** Título sem duplicação de H1 e apresentação continuam legíveis nas três resoluções

**Procedimento previsto:** Abrir /dashboard como comprador. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

- Avaliador humano e data/fuso: PENDENTE.
- Manifesto/versão e ambiente (navegador, resolução, tecnologia assistiva/zoom quando aplicável): PENDENTE.
- Passos executados e obtido A: NÃO EXECUTADO.
- Passos executados e obtido B: NÃO EXECUTADO.
- Caminhos das provas originais A/B: PENDENTE.
- Decisão fundamentada A/B e nota proposta: NÃO AVALIADO.


## UX-DASH-03 — Fluxo operacional

**Crítico:** não. **Estado original:** NÃO COMPROVADO (nota 0).
**Método exigido:** Inspeção visual/manual.
**Rota:** /dashboard. **Fixture:** DASH-A.

**Aceite A, literal:** Demanda concluída, Negociação em andamento e Pedido/entrega pendente aparecem nessa ordem

**Aceite B, literal:** Texto informa que é visão ilustrativa de fluxo; não altera nem substitui status de pedido específico

**Procedimento previsto:** Inspecionar o bloco Fluxo operacional. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

- Avaliador humano e data/fuso: PENDENTE.
- Manifesto/versão e ambiente (navegador, resolução, tecnologia assistiva/zoom quando aplicável): PENDENTE.
- Passos executados e obtido A: NÃO EXECUTADO.
- Passos executados e obtido B: NÃO EXECUTADO.
- Caminhos das provas originais A/B: PENDENTE.
- Decisão fundamentada A/B e nota proposta: NÃO AVALIADO.


## UX-NEG-03 — Destaque de proposta

**Crítico:** não. **Estado original:** NÃO COMPROVADO (nota 0).
**Método exigido:** Inspeção + leitura manual.
**Rota:** /negociacoes/NG-2048. **Fixture:** NEG-A.

**Aceite A, literal:** Destaque visual é percebido junto do preço e informa Destaque ilustrativo; não é recomendação automática

**Aceite B, literal:** CIF e FOB permanecem explícitos; o sistema não classifica custo posto no destino sem frete conhecido

**Procedimento previsto:** Inspecionar o destaque da proposta AgroBrasil. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

- Avaliador humano e data/fuso: PENDENTE.
- Manifesto/versão e ambiente (navegador, resolução, tecnologia assistiva/zoom quando aplicável): PENDENTE.
- Passos executados e obtido A: NÃO EXECUTADO.
- Passos executados e obtido B: NÃO EXECUTADO.
- Caminhos das provas originais A/B: PENDENTE.
- Decisão fundamentada A/B e nota proposta: NÃO AVALIADO.


## UX-RAS-06 — Motorista e veículo

**Crítico:** não. **Estado original:** NÃO COMPROVADO (nota 0).
**Método exigido:** Inspeção DOM/manual.
**Rota:** /fretes/entregas/FR-1084. **Fixture:** RAS-A.

**Aceite A, literal:** Cartão mostra motorista demonstrativo, placa e transportadora da fixture

**Aceite B, literal:** Não apresenta CPF/CNH/telefone reais nem links externos ativos; rótulo de dado fictício fica visível

**Procedimento previsto:** Inspecionar motorista e veículo. Executar também o caso de limite/falha descrito em B; guardar a saída antes e depois da ação.

- Avaliador humano e data/fuso: PENDENTE.
- Manifesto/versão e ambiente (navegador, resolução, tecnologia assistiva/zoom quando aplicável): PENDENTE.
- Passos executados e obtido A: NÃO EXECUTADO.
- Passos executados e obtido B: NÃO EXECUTADO.
- Caminhos das provas originais A/B: PENDENTE.
- Decisão fundamentada A/B e nota proposta: NÃO AVALIADO.

