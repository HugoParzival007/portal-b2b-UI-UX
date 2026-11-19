# ENTREGA 2 — Modelo padronizado de documento de requisitos Markdown para LLM (v1.2, prospectiva)

> **TEMPLATE GENÉRICO, modelo v1.2.0.** Substitui, para rodadas **futuras**, o [modelo v1.1](02_MODELO_PADRAO_REQUISITOS_LLM.md), que permanece intacto como registro histórico. Este documento não descreve nenhum produto: substitua todos os `{{PREENCHER}}`, elimine exemplos indicativos e só marque `APROVADO` com aprovação humana registrada. Nunca preencha lacunas críticas com conjecturas. v1.2 é uma iteração **prospectiva decidida antes de qualquer geração**, sem reutilizar resultados de rodadas anteriores; não está ratificada até constar o registro da seção O.

## 0. Três artefatos distintos (não misturar)

| Artefato | O que é | Quem o consome | Exemplo no estudo de caso Portal B2B |
|---|---|---|---|
| **Modelo** (este arquivo) | Estrutura genérica, reutilizável em qualquer projeto | Quem escreve requisitos | `02_MODELO_PADRAO_REQUISITOS_LLM_v1.2.md` |
| **Especificação preenchida** | O modelo aplicado a um produto; é o que a LLM recebe | LLM geradora e avaliadores | `05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX_v1.2.md` |
| **Inventário de critérios do experimento** | Lista congelada de critérios medidos, com rubrica e pesos | Avaliadores (não o produto) | `01_INVENTARIO_CRITERIOS.csv` |

Regra: **a nota de conformidade e o cálculo de C não são requisitos do software gerado.** O produto não implementa pontuação, rubrica nem inventário. Requisitos descrevem o que o produto faz; critérios de avaliação medem se o produto o faz.

**IDs.** Os IDs dos requisitos são **do projeto**: formato livre, mas estável e único, conforme a regra da seção G (`{{PREFIXO}}-{{CATEGORIA}}-{{NN}}`, ex.: `RF-001` ou `UX-GLB-01`). Os IDs `UX-GLB-01`… são próprios do estudo de caso Portal B2B; **não são formato obrigatório** para outros projetos. Cada requisito pontuado no experimento tem o mesmo ID no inventário.

```yaml
---
documento: "Especificação de requisitos para geração de software por LLM"
modelo_versao: "1.2.0"          # versão deste modelo (não muda ao preencher)
projeto: "{{PREENCHER_NOME}}"
identificador: "{{PREENCHER_ID}}"
versao: "0.1.0"                 # versão DESTA especificação preenchida (SemVer)
data: "AAAA-MM-DD"
responsaveis: ["{{AUTOR_1}}", "{{AUTOR_2}}"]
status: "RASCUNHO"              # RASCUNHO | EM_REVISAO | APROVADO
baseline_commit: "{{HASH_OU_NAO_APLICAVEL}}"
idioma: "pt-BR"
---
```

## Obrigatoriedade dos campos

**O = obrigatório; C = condicional; P = opcional.** Todas as seções A–O devem existir. Um campo O sem informação confirmada permanece `PENDENTE` e impede aprovação quando necessário ao experimento. Campo C só pode ser `N/A` com condição e justificativa registradas. Campo P pode ser omitido; jamais preencher com fato inventado. **Aprovação** (`status: APROVADO`) exige: nenhuma seção O com `{{PREENCHER}}` ou `PENDENTE` que afete um requisito `MUST`; todos os `MUST` com A, B e teste; seção O assinada.

| Campos | Classe | Regra |
|---|---|---|
| Projeto, versão, autores, data, estado e fonte | O | Identificar o documento e a autoridade |
| Problema, usuários, resultado e limites | O | Permitir entender finalidade e escopo |
| Fontes, decisões, prioridades e aprovação | O | Pendente não equivale a confirmado |
| Perfil, rota, gatilho e resultado por requisito | O | Requisito de qualidade também deve indicar o contexto de medição |
| Pré-condição, regra, aceites A e B, rubrica e teste | O | Especificar resultado observável |
| Erros, estados, persistência, dependências | C | Descrever se aplicável; senão `N/A` e motivo |
| API, banco, permissões reais e integrações | C | Apenas quando pertencem ao escopo confirmado |
| Dados válidos/inválidos e limites | C | Obrigatórios em entradas e regras de transformação |
| Tokens, telas e responsividade | C | Obrigatórios em requisitos de interface |
| Ambiente, orçamento, contexto e baseline | O | Fechar antes da geração experimental |
| Observações auxiliares e alternativas rejeitadas | P | Não mudam requisito normativo |

## Vocabulário controlado (único; vale para todas as seções)

| Campo | Valores permitidos | Observação |
|---|---|---|
| Tipo | `RF`, `RNF`, `UX`, `SEGURANCA`, `INTEGRACAO` (um ou mais, separados por vírgula) | |
| Prioridade | `MUST`, `SHOULD`, `COULD`, `OUT` | `OUT` = fora do recorte, registrado antes do experimento |
| Criticidade | `CRITICO`, `NORMAL` | Obrigatória em todo requisito pontuado |
| Estado | `CONFIRMADO`, `OBSERVADO`, `PROPOSTO`, `PENDENTE`, `EXCLUIDO`, `CANDIDATO_REVISAO` | `CANDIDATO_REVISAO` = proposto, aguardando revisão para entrar na baseline |
| Resultado de um aceite (A ou B) | `PASSOU`, `FALHOU`, `NAO_COMPROVADO` | Só existe após avaliação real |
| Situação antes da avaliação | `NAO_AVALIADO` | **Não é resultado** e não vale zero; é ausência de avaliação |
| Status do documento | `RASCUNHO`, `EM_REVISAO`, `APROVADO` | |

Correspondência com inventários que usem rótulos compostos: `MUST_CANDIDATO` ≡ Prioridade `MUST` + Estado `CANDIDATO_REVISAO`. Um inventário externo **não** acrescenta valores a esta tabela sem versão nova do modelo.

## A. Resumo do problema e objetivo

**Problema real:** {{PREENCHER}}.

**Usuários e necessidade:** {{PREENCHER}}.

**Resultado mínimo demonstrável:** {{PREENCHER}}.

**Limite da responsabilidade deste grupo:** {{PREENCHER}}.

## B. Fontes, aprovações e pressupostos

| Fonte ID | Tipo | Origem/link/caminho | Data | O que sustenta | Validado por |
|---|---|---|---|---|---|
| SRC-001 | Enunciado oficial | {{PREENCHER}} | {{DATA}} | {{REQUISITO}} | {{PESSOA}} |
| SRC-002 | Tela/mockup | {{PREENCHER}} | {{DATA}} | {{ELEMENTOS_VISUAIS}} | {{PESSOA}} |

**Legenda obrigatória dos estados:** `CONFIRMADO` (aprovado pelo responsável), `OBSERVADO` (aparece em fonte, sem aprovação normativa), `PROPOSTO` (opcional), `PENDENTE` (aguarda decisão), `EXCLUIDO` (fora do recorte), `CANDIDATO_REVISAO` (aguarda revisão para a baseline).

**Hipóteses e perguntas abertas:**
| DEC-ID | Questão | Impacto | Responsável | Prazo | Status/decisão |
|---|---|---|---|---|---|
| DEC-001 | {{PREENCHER}} | Alto | {{PREENCHER}} | {{DATA}} | PENDENTE |

**Regra:** requisito obrigatório dependente de DEC pendente não é tratado como confirmado. Se necessário, usar mock declarado e avaliar somente o comportamento de mock previamente aprovado.

## C. Escopo, exclusões e dependências

**Dentro do escopo:** {{PREENCHER_TELAS_E_FLUXOS}}.

**Fora do escopo:** {{PREENCHER_BACKEND_E_FUNCOES}}.

**Dependências externas e contratos:** {{PREENCHER}}.

**Critério de não extrapolação:** especificar o que será implementado e o que não poderá ser apresentado como funcional real.

## D. Perfis, permissões e navegação

| Perfil | Objetivo | Pode executar | Não pode executar | Tela inicial | Origem da regra |
|---|---|---|---|---|---|
| {{PAPEL}} | {{META}} | {{ACAO}} | {{ACAO}} | {{ROTA}} | {{SRC-ID}} |

**Regras de navegação por perfil** (preencher; escolher uma opção por linha e não deixar implícito): (1) acesso direto a rota de outro perfil: {{BLOQUEIO_COM_EXPLICACAO | REDIRECIONAMENTO}}; (2) troca explícita de perfil: {{IR_A_TELA_INICIAL | PERMANECER}}; (3) alterações não salvas ao trocar: {{CONFIRMAR_DESCARTE}}. Perfil escolhido sem autenticação real **não** é segurança: se não houver servidor, declarar "demonstração".

## E. Ambientes e restrições técnicas

- Repositório: {{EXISTENTE | NOVO}}; local da saída: {{PASTA}}.
- Stack: {{OBRIGATORIA | SUGERIDA | LIVRE}}, valor: {{PREENCHER}}.
- Navegadores e dispositivos (**obrigatórios** para a avaliação): {{PREENCHER}}.
- Banco, APIs, disponibilidade e mocks: {{PREENCHER}}.
- Componentes e ferramentas permitidos: {{PREENCHER}}.
- Regras de segurança e privacidade: {{PREENCHER}}.
- **Comandos esperados** (obrigatórios): instalar `{{CMD}}`; iniciar `{{CMD}}`; testar `{{CMD}}`; build `{{CMD_OU_N/A}}`.
- **Estrutura de saída esperada:** {{PASTAS_E_ARQUIVOS_PRINCIPAIS}}.

## F. Arquitetura da informação e jornadas

| FLUXO-ID | Persona | Gatilho | Passos observáveis | Sucesso | Falha/recuperação |
|---|---|---|---|---|---|
| FLX-001 | {{PERFIL}} | {{EVENTO}} | 1. {{PASSO}} → 2. {{PASSO}} | {{RESULTADO}} | {{CONDICAO_E_FEEDBACK}} |

**Rotas:** {{TABELA_ROTA_PERFIL_COMPORTAMENTO}}.

## G. Requisitos atômicos

> Repetir o bloco para cada requisito. Não combinar comportamentos independentes sob um ID. A ordem de desenvolvimento pode mudar; o significado de um ID congelado não muda silenciosamente.

**Regra de ID:** `{{PREFIXO}}-{{CATEGORIA}}-{{NN}}`, em maiúsculas, dígitos finais com 2 ou 3 posições; único e estável no documento; ID removido não é reutilizado. Expressão de validação sugerida: `^[A-Z][A-Z0-9]*(-[A-Z0-9]+)*-[0-9]{2,3}$`. Aceites usam o ID do requisito: `{{ID}}/A` e `{{ID}}/B`.

### {{ID}} — {{NOME_DO_COMPORTAMENTO}}

- **Tipo:** {{RF | RNF | UX | SEGURANCA | INTEGRACAO}}.
- **Prioridade:** {{MUST | SHOULD | COULD | OUT}}.
- **Criticidade:** {{CRITICO | NORMAL}}.
- **Estado:** {{CONFIRMADO | OBSERVADO | PROPOSTO | PENDENTE | EXCLUIDO | CANDIDATO_REVISAO}}.
- **Fonte:** SRC-001 (página/quadro/trecho {{PREENCHER}}).
- **Persona / perfil:** {{PREENCHER}}.
- **Rota / componente:** {{PREENCHER}}.
- **Pré-condição:** {{PREENCHER}}.
- **Entrada / gatilho:** {{PREENCHER}}.
- **Regra determinística:** {{QUANDO_X_ENTAO_Y}}.
- **Saída / persistência:** {{PREENCHER}}.
- **Erros, vazio, carregamento e cancelamento:** {{PREENCHER}}.
- **Dependências / bloqueios:** {{IDs_OU_NENHUMA}}.
- **Aceite A (núcleo) — `{{ID}}/A`:** Dado {{ESTADO}}, quando {{ACAO}}, então {{RESULTADO_MENSURAVEL}}.
- **Aceite B (complemento) — `{{ID}}/B`:** Dado {{ESTADO}}, quando {{ACAO}}, então {{RESULTADO_MENSURAVEL}}. (Se não houver complemento, `B` repete uma verificação de erro ou fronteira do mesmo comportamento; não deixar vazio.)
- **Rubrica (igual para todos os requisitos):** nota **1** = A `PASSOU` e B `PASSOU`; nota **0,5** = A `PASSOU` e B `FALHOU` (executado e falha documentada); nota **0** = A `FALHOU`, ou A ou B `NAO_COMPROVADO`. Detalhes específicos de aceite ficam no próprio A/B, não na regra de nota.
- **Veto:** se a Criticidade é `CRITICO`, nota **0** bloqueia a prontidão do produto **mesmo com C acima do limiar**. Meia nota em requisito crítico não vetar automaticamente; o avaliador relata o defeito e o parecer é registrado, sem mudar a regra depois.
- **Teste:** `{{TC-ID}}`; **evidência prevista:** {{screenshot | vídeo | log | relatório}}; **evidência obtida:** só preencher após execução, com caminho relativo e SHA256.

### Requisito de qualidade (RNF/UX mensurável)

Usar o mesmo bloco, com **Tipo** `RNF` ou `UX` e, além dos campos acima, **Métrica e limite** ({{EX.: NAVEGACAO_POR_TECLADO_SEM_BARREIRAS_NOS_FLUXOS_PRIORITARIOS}}) e **Método de medição** ({{FERRAMENTA_E_INSPECAO_HUMANA}}). Aceites A e B continuam obrigatórios.

## H. Dados de entrada, contratos, fixtures e invariantes

**Modelo de entidades** (não substituir backend):

| Campo | Tipo | Obrigatório | Validação | Exemplo | Fonte |
|---|---|---|---|---|---|
| {{CAMPO}} | string / inteiro / decimal / data | sim/não | {{REGRA}} | {{EXEMPLO}} | SRC-001 |

**Exemplos completos:** ao menos um caso válido e um inválido para cada regra significativa. IDs, somas monetárias, estados e datas devem ser mutuamente coerentes.

**Invariantes:** {{PREENCHER_RELACOES_ENTRE_ENTIDADES}}.

**API externa:** especificar endpoint/contrato *somente se confirmado pela equipe proprietária*. Caso contrário usar `MOCK` com indicação visual.

## I. UX/UI e referências visuais

| Tela ID | Imagem de referência | Hierarquia, componentes e ações | Resoluções a avaliar (obrigatórias) | Diferenças autorizadas |
|---|---|---|---|---|
| {{TELA}} | `{{ARQUIVO}}` | {{PREENCHER}} | {{LISTA_DE_RESOLUCOES}} | {{PREENCHER}} |

Definir tokens de cores, tipografia, espaçamento, estados hover/focus/disabled, comportamento de tabela e painel lateral. **Imagens ilustram a intenção: a entrega deve usar elementos interativos e acessíveis, não imagem como tela.**

## J. Tratamento de exceções

Documentar por fluxo: dados inválidos, lista vazia, falha de carregamento, indisponibilidade de API, permissão insuficiente, envio duplicado, tempo esgotado, indisponibilidade de mapa, usuário offline se pertinente e restauração de dados após falha. Cada fluxo informa os três estados: **normal**, **vazio** e **erro**.

## K. Requisitos não funcionais e segurança

Acessibilidade (critério e procedimento), responsividade, idioma/moeda/data, desempenho com ambiente medido, confidencialidade, feedback e consistência de dados. Distinguir meta proposta de requisito aprovado. Não alegar conformidade WCAG sem auditoria.

## L. Critérios de aceite e rastreabilidade

Uma linha por requisito; todos os `MUST` do recorte aprovado têm A, B e teste. Os mesmos itens compõem a lista congelada da avaliação de conformidade; não criar uma lista mais fácil depois da implementação. Colunas de resultado ficam em branco (`NAO_AVALIADO`) até a avaliação.

| Requisito | Prioridade | Criticidade | Estado | Fonte | Aceite A | Aceite B | Teste(s) | Evidência prevista | Resultado A | Resultado B | Nota |
|---|---|---|---|---|---|---|---|---|---|---|---|
| {{ID}} | MUST | NORMAL | PROPOSTO | SRC-001 | {{ID}}/A | {{ID}}/B | {{TC-ID}} | vídeo | NAO_AVALIADO | NAO_AVALIADO | — |

## M. Plano de validação, orçamento e entrega

- Testes unitários: {{LISTA}}.
- Testes de componentes/integração frontend: {{LISTA}}.
- Testes de ponta a ponta: {{LISTA}}.
- Inspeção visual/teclado/mobile: {{LISTA}}.
- Verificação por avaliador independente (não é quem gera nem quem corrige): {{LISTA}}.
- Comandos e evidências: {{PREENCHER}}.
- Política de regressão: {{PREENCHER}}.
- Entrega de código: {{COMMIT}}; handoff: {{PASTA}}.

## N. Regras para a LLM geradora

1. Não alterar este documento. Mudança de requisito exige novo pedido aprovado e nova versão.
2. Gerar o produto **somente** na pasta de saída indicada em E. Não ler soluções anteriores do mesmo produto nem resultados de avaliações; usar apenas os insumos listados na seção O. Documentação de domínio pública legítima (padrões web, manuais de ferramentas) é permitida.
3. Se o ambiente tiver ferramentas de busca e leitura, use-as para consultar apenas os insumos permitidos; se tiver arquivo de instruções do ambiente, respeite-o desde que não contradiga este documento. Conflito: registrar em `BLOQUEIOS.md` e parar o ponto em conflito.
4. Não inventar contratos de API, perfis, autorização, GPS real ou dados externos. Mocks são identificados visualmente e no código.
5. Itens `PENDENTE` ou `CANDIDATO_REVISAO` sem decisão: não implementar como funcionalidade real; implementar mock rotulado se o recorte aprovado o prevê, ou omitir e registrar em `BLOQUEIOS.md`.
6. Não remover critérios difíceis nem simplificar requisitos. Lacunas e bloqueios vão em **`BLOQUEIOS.md`** na raiz da saída, em tabela `ID | descrição | motivo | o que faltou`.
7. Implementar comportamento e evidência, não somente aparência. Entregar na raiz: instruções de instalação, de execução e de teste (comandos de E) e a lista de testes executados com saída real.
8. Não registrar resultados de conformidade, notas nem "atingiu X%": a avaliação cabe ao avaliador independente.
9. Registrar, em `LOG_GERACAO.md`, modelo informado pelo ambiente, comandos executados e intervenções.

## O. Baseline, insumos e aceite humano

- **Insumos permitidos à LLM** (lista fechada, com SHA256 de cada): {{LISTAR}}.
- Versão congelada e hash do conjunto: {{PREENCHER}}.
- Revisor técnico (≠ gerador): {{PREENCHER}}.
- Avaliador independente (≠ gerador e ≠ quem corrige): {{PREENCHER}}.
- Stakeholder/professor, quando necessário: {{PREENCHER}}.
- Assinatura/registro de aprovação: {{PREENCHER}} (ninguém assina em nome de outra pessoa).
- Quantidade de requisitos atômicos na métrica (N): {{N}}.
- Registro dos requisitos excluídos *antes* do experimento: {{LISTAR_E_MOTIVAR}}.
- **Histórico de mudanças:**

| Data | Autor | ID(s) | Justificativa | Efeito sobre testes | Aprovação | Versão |
|---|---|---|---|---|---|---|
| AAAA-MM-DD | {{AUTOR}} | {{ID}} | {{MOTIVO}} | {{EFEITO}} | {{REGISTRO}} | {{VERSAO}} |

Ao mudar um requisito depois de uma rodada, a pontuação daquela rodada **não** é reaproveitada: inicia-se avaliação nova com o denominador explícito.

**Créditos de preparação do modelo:** grupo UX — Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. Os campos de autoria dentro do template devem ser preenchidos por quem o aplicar em cada projeto.

## Notas de versão (v1.1 → v1.2.0)
1. Meia nota passa a exigir A `PASSOU` e B `FALHOU` (alinhado ao protocolo); vocabulário único `PASSOU/FALHOU/NAO_COMPROVADO`, com `NAO_AVALIADO` antes da avaliação.
2. Criticidade e veto passam a ser campos do requisito.
3. Enumerações unificadas, incluindo `CANDIDATO_REVISAO`; mapeamento de `MUST_CANDIDATO`.
4. IDs genéricos e IDs do estudo de caso explicitados; aceites `{{ID}}/A` e `{{ID}}/B` (A/B por requisito).
5. Versão do modelo (`modelo_versao`) separada da versão da especificação (`versao`).
6. Texto truncado corrigido; resoluções e comandos de build/teste passam a obrigatórios; stack classificada (obrigatória/sugerida/livre).
7. Seção N reescrita sem pressupor ferramentas, com saídas definidas (`BLOQUEIOS.md`, `LOG_GERACAO.md`) e tratamento de `PENDENTE`.
8. Separação explícita entre modelo, especificação preenchida e inventário de critérios; nota de conformidade não é requisito do produto.
