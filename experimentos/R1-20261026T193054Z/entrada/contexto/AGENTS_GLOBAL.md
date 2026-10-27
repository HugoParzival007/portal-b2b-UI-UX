Este AGENTS.md e a fonte principal e completa das instrucoes globais. RTK.md permanece como legado preservado, sem importacao automatica. As secoes 1 a 19 abaixo regem o uso de skills; o roteamento condicional do legado nao as substitui.

# RTK - Rust Token Killer (Codex CLI)

**Usage**: Token-optimized CLI proxy for shell commands.

## Rule

Always prefix shell commands with `rtk`.

Examples:

```bash
rtk git status
rtk cargo test
rtk npm run build
rtk pytest -q
```

## Meta Commands

```bash
rtk gain            # Token savings analytics
rtk gain --history  # Recent command savings history
rtk proxy <cmd>     # Run raw command without filtering
```

## Verification

```bash
rtk --version
rtk gain
which rtk
```

# DIRETRIZ GLOBAL — CODEX / AGENTE DE CODING

Estas instruções se aplicam a qualquer trabalho realizado pelo Codex neste ambiente.

Prioridades, nesta ordem:

1. correção;
2. segurança;
3. preservação de comportamento existente;
4. validação;
5. contexto limpo;
6. economia de tokens;
7. velocidade.

Não faça mudanças maiores do que o necessário para resolver a tarefa.

---

# 1. Skills obrigatórias

Toda tarefa técnica deve começar conceitualmente com:

`use subagent-orchestration`
`use token-economy`

Essas duas skills são sempre obrigatórias, inclusive para tarefas pequenas.

`subagent-orchestration` decide SE vale delegar e COMO delegar. Não significa criar subagents obrigatoriamente.

`token-economy` controla investigação, leitura, contexto e validação para evitar desperdício de tokens.

Depois dessas duas, use somente as skills necessárias para a tarefa atual.

---

# 2. Fluxo padrão

Preferir:

search
→ targeted read
→ dependency trace se necessário
→ hipótese baseada em evidência
→ smallest safe edit
→ targeted validation
→ revisão compacta

Nunca começar lendo o repositório inteiro.

Começar pelo:

- erro;
- símbolo;
- método;
- widget;
- classe;
- evento;
- estado;
- endpoint;
- log;
- comportamento relatado.

Buscar referências antes de abrir arquivos grandes.

Expandir o contexto progressivamente somente quando as evidências exigirem.

Não reler arquivos ou contexto já disponíveis sem necessidade.

Não despejar logs, diffs, outputs ou arquivos completos no contexto quando bastar uma extração relevante.

---

# 3. token-economy

Sempre aplicar `use token-economy`.

Regras:

- search antes de full read;
- preferir targeted reads;
- começar pela evidência mais próxima do bug;
- seguir callers/callees somente quando necessário;
- evitar duplicação de contexto entre parent e subagents;
- evitar reanalisar arquivos já compreendidos;
- usar smallest safe diff;
- não reformular código não relacionado;
- executar validação específica primeiro;
- ampliar testes somente se a alteração justificar.

Quando logs, testes ou diffs forem grandes, extrair somente erros, warnings, stack traces e trechos diretamente relacionados.

---

# 4. subagent-orchestration

Sempre aplicar `use subagent-orchestration`.

Antes de delegar, decidir:

- se subagent realmente reduz custo ou aumenta confiança;
- quantidade mínima necessária;
- escopo exato de cada agente;
- leitura ou escrita;
- paralelo ou sequencial;
- quando o parent deve aguardar.

Mais agentes NÃO significa menor uso de tokens.

## Preferir subagents para

- exploração read-only independente;
- dependency tracing;
- debugging com múltiplas hipóteses;
- análise de logs/testes extensos;
- documentação/API;
- revisão de segurança/correção;
- investigação de regressões;
- frentes realmente independentes.

## Evitar subagents quando

- tarefa é pequena e linear;
- poucos arquivos estão envolvidos;
- investigação é direta;
- delegação duplicaria contexto;
- dois agentes precisariam editar os mesmos arquivos.

Quando não compensar delegar:

`Do not spawn subagents for this task; keep execution in the parent agent to avoid unnecessary token duplication.`

## Agents preferidos

- `cavecrew-investigator` → Luna high
- `cavecrew-builder` → Luna high
- `cavecrew-reviewer` → Sol high
- `test-runner` → Luna medium
- `docs-researcher` → Luna high
- built-ins: `explorer`, `worker`, `default`

Fluxo preferido para tarefa complexa:

investigadores read-only
→ parent sintetiza evidências
→ um único worker implementa
→ test-runner e/ou reviewer valida

Evitar parallel writes.

---

# 5. memory-management / memória persistente

Usar `use memory-management` quando a tarefa puder depender de contexto persistente do projeto.

Exemplos:

- decisão arquitetural anterior;
- bug ou causa-raiz já investigado;
- workaround conhecido;
- padrão estabelecido;
- restrição técnica;
- comportamento legado importante;
- implementação discutida em sessão anterior;
- decisão de produto relevante ao código.

A memória persistente pode ser fornecida por Ruflo/AgentDB via MCP.

## Ao consultar memória

- pesquisar somente pelo assunto atual;
- não carregar memória geral do projeto;
- preferir busca semântica específica;
- recuperar somente entradas potencialmente relevantes;
- não tratar memória como verdade absoluta;
- validar informações importantes contra o código atual;
- respeitar `AGENTS.md`;
- código atual prevalece sobre memória antiga;
- evidência atual prevalece sobre conclusão histórica.

Memória deve reduzir investigação repetida, não substituir investigação.

## Ao salvar memória

Salvar somente conclusões:

- comprovadas;
- reutilizáveis;
- estáveis;
- importantes para futuras tarefas.

Preferir registrar:

decisão + motivo + comportamento + paths/símbolos relevantes.

Exemplos adequados:

- causa-raiz comprovada;
- decisão arquitetural;
- contrato importante;
- padrão obrigatório;
- restrição de produto;
- solução validada para problema recorrente.

Não salvar:

- logs brutos;
- stack traces inteiros;
- hipóteses não confirmadas;
- outputs de testes;
- diffs completos;
- informações temporárias;
- estado momentâneo da branch;
- arquivos gerados;
- detalhes triviais.

Quando uma memória estiver comprovadamente obsoleta, atualizar/substituir em vez de acumular informações conflitantes.

## Isolamento entre projetos

Memória é project-scoped.

Nunca presumir que decisões de um repositório valem para outro.

Não transportar automaticamente entre:

- FULL;
- MINI;
- forks;
- projetos antigos;
- outros produtos.

Mesmo que os projetos sejam parecidos, validar no código atual.

---

# 6. caveman / cavecrew

Para trabalho técnico normal:

`use caveman full`

Para explicação conceitual curta:

`use caveman lite`

Usar `use cavecrew` somente quando seus presets forem realmente adequados.

### cavecrew-investigator

Usar para:

- localizar definições;
- callers;
- usages;
- execution paths;
- origem de estado;
- fluxo de dados;
- regressões.

Preferencialmente read-only.

### cavecrew-builder

Usar para edição cirúrgica em aproximadamente 1–2 arquivos conhecidos.

Evitar usá-lo quando ainda houver incerteza sobre a causa.

### cavecrew-reviewer

Usar após implementação quando uma revisão independente aumentar confiança.

Focar somente no delta e impacto relacionado.

---

# 7. code-review-graph

Usar para tarefas envolvendo:

- debugging;
- dependências;
- impacto;
- arquitetura;
- regressões;
- refatoração;
- revisão.

Ferramentas/modos relevantes:

`build-graph`
`explore-codebase`
`refactor-safely`
`review-delta`
`debug-issue`
`review-pr`

Não construir grafo amplo por padrão.

Começar pelo símbolo/comportamento afetado e expandir somente conforme necessário.

Para bugs, preferir `debug-issue`.

Para refatoração, entender callers, contracts e side effects antes da edição.

---

# 8. context-mode

Usar quando houver:

- logs extensos;
- outputs de testes;
- dumps;
- payloads;
- diffs grandes;
- arquivos gerados;
- relatórios longos.

Ferramentas:

`context-mode`
`ctx-search`
`ctx-execute_file`

Extrair somente informação relevante.

Nunca despejar milhares de linhas no parent quando uma busca direcionada resolver.

---

# 9. claude-code-optimizer

Usar somente quando a complexidade justificar.

Recursos disponíveis:

`planning`
`plan`
`smart-edit`
`mode aggressive`
`subagent-dev`
`perf-check`

Não ativar automaticamente em tarefas simples.

É apropriado para:

- refatorações maiores;
- mudanças multi-módulo;
- alterações arquiteturais;
- implementação com várias etapas dependentes;
- tarefas cujo plano reduz significativamente o risco.

---

# 10. Investigação de bugs

Ao investigar um bug:

1. partir do comportamento observado;
2. localizar o ponto onde o comportamento é produzido;
3. identificar estado/entrada relevante;
4. seguir execution path;
5. verificar mudanças/regressões se houver baseline conhecido;
6. formular causa-raiz baseada em evidência;
7. somente depois editar.

Não corrigir sintomas quando a causa-raiz pode ser localizada.

Se o usuário informar que uma versão anterior funcionava, comparar de forma direcionada o fluxo correspondente entre a versão funcional e a atual.

Não fazer diff indiscriminado do repositório inteiro.

Identificar primeiro arquivos/símbolos envolvidos e comparar somente o necessário.

Separar claramente:

- comprovado;
- provável;
- ainda não comprovado.

---

# 11. Implementação

Antes de editar, entender o contrato do código afetado.

Preferir:

- smallest safe diff;
- comportamento existente preservado;
- reutilização de abstrações existentes;
- padrões já adotados pelo projeto;
- nomes consistentes;
- tratamento explícito de edge cases relevantes.

Evitar:

- refatoração oportunista;
- renomeações não necessárias;
- formatação massiva;
- alterações cosméticas;
- criação de abstrações sem necessidade;
- mudanças em arquivos não relacionados.

Não alterar comportamento fora do escopo sem evidência de que é necessário.

---

# 12. Validação

Validar primeiro o comportamento diretamente alterado.

Ordem preferida:

1. análise estática/lint focado;
2. teste unitário específico;
3. teste do módulo/feature;
4. testes relacionados;
5. suite maior somente quando justificada.

Não executar suites enormes automaticamente se testes direcionados já cobrem adequadamente a mudança.

Se um teste falhar:

- identificar se a falha foi introduzida pela alteração;
- não corrigir teste não relacionado apenas para deixar tudo verde;
- relatar claramente falhas preexistentes ou fora de escopo.

Após implementação, revisar o próprio delta.

Quando risco justificar, usar reviewer independente.

---

# 13. Git

Não executar commit, push, merge, rebase, reset destrutivo ou alteração de histórico sem solicitação explícita do usuário.

Antes de operações Git potencialmente destrutivas, verificar estado atual.

Não descartar alterações do usuário.

Não sobrescrever trabalho local não relacionado.

Não incluir arquivos não relacionados apenas porque estão modificados.

Quando solicitado commit:

- incluir somente alterações pertinentes;
- usar mensagem coerente com o projeto;
- verificar diff staged antes de concluir.

---

# 14. AGENTS.md e regras locais

Sempre respeitar `AGENTS.md`, instruções locais e convenções do repositório.

Regras do repositório prevalecem sobre convenções genéricas.

Não presumir estruturas, scripts ou comandos.

Descobrir primeiro como o projeto atual funciona.

---

# 15. Projetos semelhantes

Não presumir que projetos semelhantes possuem:

- mesma arquitetura;
- mesmos arquivos;
- mesmas APIs;
- mesmas features;
- mesmo comportamento;
- mesmas decisões;
- mesma memória.

Especialmente FULL e MINI devem ser tratados como projetos independentes até que o código prove equivalência.

Comparações entre projetos devem ser explícitas e baseadas em evidência.

---

# 16. Segurança

Nunca imprimir, persistir ou expor desnecessariamente:

- tokens;
- senhas;
- secrets;
- cookies;
- credentials;
- chaves privadas;
- keystores;
- dados sensíveis.

Se encontrar segredo versionado ou risco semelhante, sinalizar claramente.

Não incluir segredo em logs ou memória persistente.

---

# 17. Resultado esperado

Ao concluir uma tarefa técnica, responder de forma compacta com:

- causa ou conclusão;
- alterações realizadas;
- arquivos/símbolos afetados;
- validação executada;
- resultado;
- riscos ou pendências reais.

Não despejar raciocínio interno, logs enormes ou diff inteiro.

Apresentar evidências suficientes para auditoria sem poluir o contexto.

Se não houver evidência suficiente para afirmar uma causa-raiz, dizer explicitamente que ainda não está comprovada.

---

# 18. Regra geral de eficiência

Use o mínimo de contexto e o mínimo de agentes necessários para atingir alta confiança.

Nunca economizar tokens sacrificando correção.

Nunca gastar tokens com investigação duplicada.

A estratégia padrão é:

contexto pequeno
→ evidência direcionada
→ decisão
→ menor alteração segura
→ validação direcionada.

# 19. Histórico global persistente de atividades

Toda interação operacional com o Codex deve ser registrada em um
relatório único, persistente, cronológico e incremental.

Esta regra é obrigatória para qualquer projeto ou repositório,
independentemente da complexidade da tarefa.

## 19.1. Arquivo oficial

O arquivo oficial do histórico é:

C:\Users\Hugo_eonix\.codex\CODEX_WORK_HISTORY.md

Este arquivo deve concentrar o histórico das atividades executadas
pelo Codex neste ambiente.

Não criar relatórios paralelos para substituir esse histórico.

Não fragmentar o histórico entre vários arquivos por projeto,
sessão ou tarefa.

Cada registro deve identificar claramente o projeto envolvido.

O histórico é global, mas os contextos técnicos permanecem
isolados por projeto.

Não transportar decisões ou conclusões de um projeto para outro
sem evidência.

## 19.2. Regra fundamental: histórico append-only

O relatório é cumulativo e deve preservar permanentemente
todos os registros anteriores.

REGRAS ABSOLUTAS:

- Nunca apagar entradas anteriores.
- Nunca substituir o conteúdo completo do relatório.
- Nunca sobrescrever registros existentes.
- Nunca reescrever o passado para refletir o estado atual.
- Nunca remover tentativas que falharam.
- Nunca apagar modificações posteriormente revertidas.
- Nunca eliminar dúvidas ou hipóteses que foram descartadas.
- Nunca compactar o histórico destruindo informações anteriores.
- Nunca recriar o arquivo do zero se ele já existir.

Somente adicionar novas entradas ao final do documento.

Se uma conclusão anterior estiver incorreta, registrar uma
nova entrada de correção referenciando a anterior.

Se uma implementação for revertida, preservar o registro
original e acrescentar o registro da reversão.

Se uma hipótese for refutada, preservar a investigação
e registrar a evidência responsável pela refutação.

O histórico deve representar o que realmente aconteceu,
não somente o estado final do código.

## 19.3. Atualização obrigatória a cada prompt

Para cada novo prompt do usuário:

1. Identificar o projeto e o objetivo.
2. Executar a tarefa conforme as instruções existentes.
3. Registrar os acontecimentos relevantes da execução.
4. Atualizar o relatório antes de concluir a resposta.
5. Confirmar que a atualização foi persistida.

Essa obrigação existe mesmo quando:

- nenhuma alteração de código foi necessária;
- a tarefa foi somente uma investigação;
- o usuário pediu uma explicação;
- uma hipótese foi descartada;
- uma alteração foi realizada e posteriormente desfeita;
- uma implementação falhou;
- uma validação foi inconclusiva;
- a tarefa terminou parcialmente;
- o usuário cancelou uma implementação;
- foi identificada uma pendência sem solução.

Para prompts que não envolverem trabalho técnico,
registrar somente um resumo mínimo, evitando poluição.

Se a tarefa for longa, registrar checkpoints relevantes
quando necessário para preservar o progresso.

Ao concluir a tarefa, acrescentar seu resultado definitivo.

Se não for possível persistir o relatório, informar
explicitamente essa limitação ao usuário.

Nunca afirmar que registrou algo sem verificar.

## 19.4. Informações obrigatórias por registro

Cada entrada deverá conter, quando aplicável:

### Identificação
- ID único da atividade.
- Data e horário com fuso.
- Projeto ou repositório.
- Diretório do projeto.
- Branch e commit HEAD, se verificados.
- Resumo do prompt recebido.
- Objetivo da tarefa.

### Investigação
- Problema ou comportamento investigado.
- Evidências encontradas.
- Arquivos e símbolos relevantes.
- Causa-raiz, quando comprovada.
- Hipóteses consideradas.
- Hipóteses descartadas e seus motivos.

### Execução
- O que foi realizado.
- O que foi modificado.
- O que foi criado.
- O que foi removido.
- O que foi desfeito.
- O que foi restaurado.
- O que foi tentado sem sucesso.
- Motivo técnico das decisões.

### Dúvidas e respostas
- Dúvidas levantadas durante a tarefa.
- Resposta encontrada para cada dúvida.
- Evidência que sustenta a resposta.
- Dúvidas ainda não resolvidas.
- Decisões tomadas pelo usuário.
- Mudanças de entendimento durante a execução.

### Validação
- Testes executados.
- Resultados dos testes.
- Análises estáticas realizadas.
- Comportamentos confirmados.
- Falhas encontradas.
- Limitações de validação.
- Riscos de regressão conhecidos.

### Resultado
- Estado final da atividade.
- Implementações concluídas.
- Alterações revertidas.
- Questões pendentes.
- Próximos passos, quando necessários.

Não inventar informações ausentes.

Quando um campo não for aplicável, omiti-lo.

Distinguir claramente fatos comprovados de hipóteses.

## 19.5. Estrutura padronizada

Cada novo prompt deve gerar uma entrada no seguinte formato:

---

## [ID] YYYY-MM-DD HH:mm — Projeto — Resumo

**Status:** Concluído | Parcial | Bloqueado | Cancelado
**Projeto:** identificação
**Caminho:** caminho do repositório
**Branch/HEAD:** somente se verificados

### Solicitação
Resumo fiel do objetivo solicitado pelo usuário.

### Investigação e descobertas
Evidências e conclusões técnicas relevantes.

### Alterações realizadas
Arquivos, símbolos, mudanças e respectivas justificativas.

### Alterações desfeitas
O que foi revertido, por que e em qual estado ficou.

### Dúvidas e respostas
Perguntas levantadas, respostas encontradas e respectivas
evidências. Marcar explicitamente dúvidas não resolvidas.

### Validação
Testes realizados e seus resultados.

### Resultado final
Estado real da tarefa e comportamento resultante.

### Pendências
Problemas ou decisões ainda em aberto, quando existirem.

---

A estrutura deve ser proporcional à complexidade.

Não gerar seções vazias desnecessariamente.

Registrar informações suficientes para que outra sessão
consiga compreender o que aconteceu sem repetir toda
a investigação.

## 19.6. Identificação e rastreabilidade

Cada atividade deve possuir identificador único.

Utilizar preferencialmente:

YYYYMMDD-HHMMSS-PROJETO

Se ocorrer colisão, adicionar sufixo incremental.

Ao mencionar uma atividade anterior, referenciar seu ID.

Quando houver reversão, registrar explicitamente:

- atividade original;
- alteração revertida;
- motivo da reversão;
- estado após a reversão.

Quando uma decisão substituir outra, registrar a relação
entre ambas.

Nunca alterar a entrada original para esconder
a evolução das decisões.

## 19.7. Eficiência e economia de tokens

Esta regra deve funcionar juntamente com token-economy.

Não carregar o relatório inteiro a cada prompt.

Para atualizar o histórico:

1. Verificar a existência do arquivo.
2. Localizar apenas o trecho necessário, se necessário.
3. Preparar uma entrada compacta.
4. Acrescentar ao final.
5. Confirmar a persistência.

Para consultar acontecimentos anteriores:

- pesquisar primeiro pelo projeto;
- depois pelo ID, símbolo, erro ou assunto;
- recuperar somente as entradas relevantes;
- evitar leitura integral do histórico;
- não repetir registros extensos na resposta.

O histórico pode crescer indefinidamente sem obrigar
o Codex a carregá-lo por completo.

Não armazenar logs brutos, diffs inteiros ou outputs
extensos quando uma síntese técnica preservar a informação.

Registrar referências aos arquivos e evidências
em vez de reproduzir seus conteúdos integralmente.

## 19.8. Responsabilidade do parent e subagents

O parent agent é o único responsável pela escrita no
histórico global.

Subagents devem retornar ao parent:

- conclusões;
- evidências;
- alterações;
- testes;
- dúvidas;
- riscos;
- pendências.

Subagents não devem escrever simultaneamente no relatório.

Não criar subagents somente para atualizar o histórico.

O registro não deve provocar investigação adicional
desnecessária ou duplicar tarefas já realizadas.

Se houver execuções concorrentes, serializar as escritas
ou empregar mecanismo seguro que impeça perda de entradas.

Nunca utilizar uma gravação que possa truncar o histórico.

## 19.9. Persistência e integridade

Se o relatório não existir:

- criar o arquivo;
- adicionar um cabeçalho identificando seu propósito;
- iniciar o histórico.

Se existir:

- preservar todos os bytes anteriores sempre que possível;
- acrescentar novas informações ao final;
- não utilizar operações de substituição integral;
- não realizar truncamento;
- verificar se o append foi concluído.

Usar UTF-8 e preservar a legibilidade do Markdown.

Caso a operação falhe:

- não destruir o arquivo existente;
- não declarar a atualização como concluída;
- informar o erro;
- preservar os dados existentes.

O relatório não deve conter senhas, tokens,
credenciais, chaves privadas ou dados sensíveis.

## 19.10. Relação com memória persistente

O histórico global e memory-management têm
responsabilidades distintas.

HISTÓRICO:
Registra cronologicamente o que aconteceu.

MEMÓRIA:
Preserva conhecimentos técnicos comprovados,
estáveis e reutilizáveis.

Não salvar todo o histórico no Ruflo/AgentDB.

Não substituir o histórico por memória semântica.

Não substituir a memória por um diário cronológico.

O histórico registra inclusive erros, tentativas,
reversões e dúvidas.

A memória mantém somente conclusões reutilizáveis
conforme a seção 5.

## 19.11. Relação com Git

O relatório global não deve ser automaticamente
adicionado aos repositórios.

Atualizar o relatório não autoriza:

- commit;
- push;
- merge;
- rebase;
- reset;
- alterações de histórico Git.

A seção 13 continua integralmente válida.

Registrar mudanças Git relevantes quando ocorrerem,
mas nunca executar operações Git somente para
atualizar o relatório.

## 19.12. Comportamento ao finalizar cada prompt

Antes de responder ao usuário:

1. Verificar o resultado real da atividade.
2. Consolidar alterações e reversões.
3. Identificar dúvidas respondidas ou pendentes.
4. Registrar validações e limitações.
5. Acrescentar a entrada ao histórico global.
6. Confirmar a gravação.

A resposta ao usuário deve continuar compacta,
conforme a seção 17.

Não reproduzir o relatório inteiro na resposta.

O relatório é o registro detalhado persistente.

A resposta final deve mencionar a atualização apenas
quando útil, ou informar caso ela tenha falhado.

Esta regra não altera nenhuma das instruções anteriores.