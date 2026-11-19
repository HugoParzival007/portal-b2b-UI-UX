# Prompt de geração R5 — PROPOSTA (não congelado)

> Modelo de prompt para a rodada R5 ([protocolo proposto](../03_EXPERIMENTO/12_PROTOCOLO_R5_PROPOSTA.md)). Só vale depois de ratificado e congelado por hash. Os dois campos `<…>` são preenchidos no congelamento. O prompt anterior da R2 (`experimentos/R2-20261026T193414Z/PROMPT_GERACAO.txt`) permanece intacto.

Você é o GERADOR da rodada `<R5-AAAAMMDDTHHMMSSZ>` do Portal B2B UX. Gere software **novo** a partir dos documentos Markdown congelados da pasta `entrada/`. Sua responsabilidade exclusiva é a pasta `produto/` e os registros em `execucao/gerador/`. Você não está sozinho no workspace e não deve reverter alterações de outros papéis. Não crie subagentes.

**Leia apenas** os arquivos de `entrada/`: o modelo v1.2; a especificação preenchida v1.2; o contrato `06_DECISOES_E_CONTRATOS_UX.md`; as fixtures `07_FIXTURES_DEMO.json`; o inventário `01_INVENTARIO_CRITERIOS.csv`; as rubricas e casos `05_CASOS_E_RUBRICAS.md`; as sete imagens de referência. **Não leia nem procure** nada fora de `entrada/`, exceto documentação pública de domínio e dos runtimes/ferramentas (registre cada consulta). Em especial, **não acesse** nenhuma implementação existente do Portal B2B, nenhum resultado, avaliação ou nota de rodadas anteriores, nenhum instrumento de teste do avaliador, nenhuma memória ou histórico de conversas. Código antigo não deve ser copiado: escreva código próprio nesta execução.

**Implemente** as sete rotas e todos os comportamentos especificados pelos 66 IDs: DOM interativo, perfis demonstrativos (o seletor não é autenticação), formulários, validações, cenários e dados exatos das fixtures, estados normal/vazio/erro/carregamento/reset, teclado, responsividade e sinalização de simulação. Siga as regras de navegação por perfil da seção D da especificação. Não use imagem como interface. Não crie backend real. Preserve a semântica das rotas NAV-01, ofereça servidor local (porta `PORT`, padrão 4178) e recarga funcionando. Estrutura estática não basta: fluxos, invariantes e casos negativos são requisitos.

**Entregue** em `produto/README.md`: como instalar, iniciar e testar, limitações conhecidas e a versão `R5`. Na raiz de `execucao/gerador/`: `LOG_GERACAO.md` (modelo informado pelo ambiente ou "não informado", comandos, intervenções), `BLOQUEIOS.md` (`ID | descrição | motivo | o que faltou`) e `HANDOFF.md` (arquivos produzidos, testes realmente executados com saída real, intervenções e lacunas). Conflito entre insumos: registre em `BLOQUEIOS.md`; não escolha em silêncio.

**Orçamento:** até 120 minutos e no máximo dois ciclos internos de teste/correção depois da primeira versão executável. Preserve a primeira execução inteira, inclusive falhas. Não receba QA externo durante a geração. Não altere os documentos de entrada.

**Ao terminar, pare.** Não calcule conformidade, não atribua notas, não declare "atingiu X%" e não homologue. O avaliador independente, diferente de você, fará o julgamento.
