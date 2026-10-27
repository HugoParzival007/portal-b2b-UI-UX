# ENTREGA 2 — Modelo padronizado de documento de requisitos Markdown para LLM

> **TEMPLATE GENÉRICO v1.1.** Este documento não descreve um produto já implementado. Substitua todos os campos `{{PREENCHER}}`, elimine exemplos indicativos após preenchimento e só marque `APROVADO` com aprovação humana. Nunca preencher automaticamente lacunas críticas com conjecturas.

```yaml
---
documento: "Especificação de requisitos para geração de software por LLM"
projeto: "{{PREENCHER_NOME}}"
identificador: "{{PREENCHER_ID}}"
versao: "1.0.0"
data: "AAAA-MM-DD"
responsaveis: ["{{AUTOR_1}}", "{{AUTOR_2}}"]
status: "RASCUNHO" # RASCUNHO | EM_REVISAO | APROVADO
baseline_commit: "{{HASH_OU_NAO_APLICAVEL}}"
idioma: "pt-BR"
---
```

## Obrigatoriedade dos campos

**O = obrigatório; C = condicional; P = opcional.** Todas as seções A-O devem existir. Um campo O sem informação confirmada deve permanecer PENDENTE e impedir aprovação quando necessário ao experimento. Campo C só pode ser N/A com condição e justificativa registradas. Campo P pode ser omitido; jamais preencher com fato inventado.

| Campos | Classe | Regra |
|---|---|---|
| Projeto, versão, autores, data, estado e fonte | O | Identificar o documento e a autoridade |
| Problema, usuários, resultado e limites | O | Permitir entender finalidade e escopo |
| Fontes, decisões, prioridades e aprovação | O | Pendente não equivale a confirmado |
| Perfil, rota, gatilho e resultado por requisito | O | Mesmo qualidade deve indicar contexto de medição |
| Pré-condição, regra, aceite, rubrica e teste | O | Especificar resultado observável |
| Erros/estados/persistência/dependências | C | Descrever se aplicável; senão registrar N/A e motivo |
| API, banco, permissões reais e integrações | C | Apenas quando pertencem ao escopo confirmado |
| Dados válidos/inválidos e limites | C | Obrigatórios em entradas e regras de transformação |
| Tokens, telas e responsividade | C | Obrigatórios em requisitos de interface |
| Ambiente, orçamento, contexto e baseline | O | Fechar antes da geração experimental |
| Observações auxiliares e alternativas rejeitadas | P | Não mudam requisito normativo |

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

**Legenda obrigatória:** `CONFIRMADO` (aprovado pelo responsável), `OBSERVADO` (aparece em fonte, sem aprovação normativa), `PROPOSTO` (opcional), `PENDENTE` (aguarda decisão), `EXCLUIDO` (fora do recorte).

**Hipóteses e perguntas abertas:**
| DEC-ID | Questão | Impacto | Responsável | Prazo | Status/decisão |
|---|---|---|---|---|---|
| DEC-001 | {{PREENCHER}} | Alto | {{PREENCHER}} | {{DATA}} | PENDENTE |

**Regra:** requisito obrigatório dependente de DEC pendente não deve ser tratado como confirmado. Se necessário, fazer mock declarado e avaliar somente o comportamento de mock previamente aprovado.

## C. Escopo, exclusões e dependências

**Dentro do escopo:** {{PREENCHER_TELAS_E_FLUXOS}}.

**Fora do escopo:** {{PREENCHER_BACKEND_E_FUNCOES}}.

**Dependências externas e contratos:** {{PREENCHER}}.

**Critério de não extrapolação:** especificar o que será implementado e o que não poderá ser apresentado como funcional real.

## D. Perfis e permissões

| Perfil | Objetivo | Pode executar | Não pode executar | Origem da regra |
|---|---|---|---|---|
| {{PAPEL}} | {{META}} | {{ACAO}} | {{ACAO}} | {{SRC-ID}} |

## E. Ambientes e restrições técnicas

- Repositório existente/novo: {{PREENCHER}}.
- Stack **obrigatória** / **apenas sugerida**: {{PREENCHER}}.
- Navegadores e dispositivos: {{PREENCHER}}.
- Banco, APIs, disponibilidade e mocks: {{PREENCHER}}.
- Componentes e ferramentas permitidos: {{PREENCHER}}.
- Regras de segurança e privacidade: {{PREENCHER}}.
- Comandos de build e testes esperados: {{PREENCHER}}.

## F. Arquitetura da informação e jornadas

| FLUXO-ID | Persona | Gatilho | Passos observáveis | Sucesso | Falha/recuperação |
|---|---|---|---|---|---|
| FLX-001 | {{PERFIL}} | {{EVENTO}} | 1. {{PASSO}} → 2. {{PASSO}} | {{RESULTADO}} | {{CONDICAO_E_FEEDBACK}} |

**Rotas:** {{TABELA_ROTA_PERMISSAO_COMPORTAMENTO}}.

## G. Requisitos atômicos

> Repetir o seguinte bloco para cada requisito. Não combinar vários comportamentos independentes sob um mesmo ID. A ordem de desenvolvimento pode mudar; o significado de IDs congelados não pode mudar silenciosamente.

### RF-001 — {{NOME_DO_COMPORTAMENTO}}

- **Tipo:** RF | RNF | UX | SEGURANCA | INTEGRACAO.
- **Prioridade:** MUST | SHOULD | COULD | OUT.
- **Estado:** CONFIRMADO | OBSERVADO | PROPOSTO | PENDENTE | EXCLUIDO.
- **Fonte:** SRC-001 (página/quadro/trecho {{PREENCHER}}).
- **Persona / perfil:** {{PREENCHER}}.
- **Rota / componente:** {{PREENCHER}}.
- **Pré-condição:** {{PREENCHER}}.
- **Entrada / gatilho:** {{PREENCHER}}.
- **Regra determinística:** {{QUANDO_X_ENTAO_Y}}.
- **Saída / persistência:** {{PREENCHER}}.
- **Erros, vazio, carregamento e cancelamento:** {{PREENCHER}}.
- **Dependências / bloqueios:** {{IDs_OU_NENHUMA}}.
- **Critério CA-001:** Dado {{ESTADO}}, quando {{ACAO}}, então {{RESULTADO_MENSURAVEL}}.
- **Rubrica:** definir condições específicas de 1, 0,5 e 0; se houver núcleo A e complemento B, explicitar ambos e exigir A integral para meia nota.
- **Teste:** TC-001; **evidência:** screenshot/log/link do teste.

### RNF-001 — {{QUALIDADE_MENSURAVEL}}

- **Métrica e limite:** {{EX.: NAVEGACAO_TECLADO_SEM_BARREIRAS_NOS_FLUXOS_PRIORITARIOS}}.
- **Método de medição:** {{FERRAMENTA_E_INSPECAO_HUMANA}}.
- **Critério CA-002:** Dado {{ESTADO}}, quando {{PROCEDIMENTO}}, então {{LIMITE_VERIFICAVEL}}.
- **Teste:** TC-002.

## H. Dados de entrada, contratos, fixtures e invariantes

**Modelo de entidades** (não substituir backend):

| Campo | Tipo | Obrigatório | Validação | Exemplo | Fonte |
|---|---|---|---|---|---|
| {{CAMPO}} | string / inteiro / decimal / data | sim/não | {{REGRA}} | {{EXEMPLO}} | SRC-001 |

**Exemplos completos:** inclua pelo menos um caso válido e um inválido para regras significativas. IDs, somas monetárias, estados e datas devem ser mutuamente coerentes.

**Invariantes:** {{PREENCHER_RELACOES_ENTRE_ENTIDADES}}.

**API externa:** especificar endpoint/contrato *somente se confirmado pela equipe proprietária*. Caso contrário usar `MOCK` com indicação visual.

## I. UX/UI e referências visuais

| Tela ID | Imagem de referência | Hierarquia, componentes e ações | Resoluções a avaliar | Diferenças autorizadas |
|---|---|---|---|---|
| UX-01 | `assets/{{ARQUIVO}}` | {{PREENCHER}} | 1440×900, 768×1024, 390×844 (proposta) | {{PREENCHER}} |

Definir tokens de cores, tipografia, espaçamento, estados hover/focus/disabled, comportamento de tabela e painel lateral. **Imagens ilustram a intenção: a entrega deve usar elementos HTML interativos e acessíveis, não PNG como tela.**

## J. Tratamento de exceções

Documentar por fluxo: dados inválidos, lista vazia, falha de carregamento, indisponibilidade de API, permissão insuficiente, envio duplicado, tempo esgotado, indisponibilidade de mapa, usuário offline se pertinente e restauração de dados após falha.

## K. Requisitos não funcionais e segurança

Acessibilidade (critério e procedimento), responsividade, idioma/moeda/data, desempenho com ambiente medido, confidencialidade, feedback e consistência de dados. Distinguir meta proposta de requisito aprovado. Não alegar conformidade WCAG sem auditoria.

## L. Critérios de aceite e rastreabilidade

| Requisito | Prioridade | Fonte | Aceite verificável | Teste(s) | Método de evidência | Status |
|---|---|---|---|---|---|---|
| RF-001 | MUST | SRC-001 | CA-001 | TC-001 | Playwright + vídeo | NÃO_EXECUTADO |

Todos os MUST do recorte aprovado devem ter aceitação testável. Os mesmos itens compõem a lista congelada da avaliação de conformidade; não criar uma lista mais fácil depois da implementação.

## M. Plano de validação, orçamento e entrega

- Testes unitários: {{LISTA}}.
- Testes de componentes/integração frontend: {{LISTA}}.
- Testes de ponta a ponta: {{LISTA}}.
- Inspeção visual/teclado/mobile: {{LISTA}}.
- Verificação pelo grupo independente: {{LISTA}}.
- Comandos e evidências: {{PREENCHER}}.
- Política de regressão: {{PREENCHER}}.
- Entrega de código: {{COMMIT}}; handoff: {{PASTA}}.

## N. Regras para a LLM

1. Não alterar este documento sem um pedido de mudança aprovado.
2. Respeitar `AGENTS.md` efetivo, código existente e escopo declarado.
3. Usar search → targeted read → dependency trace se necessário → edit → targeted validation.
4. Não inventar contratos de API, perfis, autorização, GPS real ou dados externos; mocks devem ser identificados.
5. Não remover critérios problemáticos. Declarar bloqueios e lacunas em arquivo separado.
6. Implementar comportamento e evidência, não somente aparência.
7. Não informar "atingiu 85%" sem avaliação independente completa e cálculo anexado.

## O. Baseline e aceite humano

- Versão congelada: {{PREENCHER}}.
- Revisor técnico: {{PREENCHER}}.
- Stakeholder/professor, quando necessário: {{PREENCHER}}.
- Assinatura/registro de aprovação: {{PREENCHER}}.
- Quantidade de requisitos atômicos na métrica: {{N}}.
- Registro dos requisitos excluídos *antes* do experimento: {{LISTAR_E_MOTIVAR}}.

**Créditos de preparação do modelo:** grupo UX - Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. Os campos de autoria dentro do template devem ser preenchidos por quem o aplicar em cada projeto.
