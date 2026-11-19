# ENTREGA 3 — Manual de preenchimento do documento de requisitos (v1.2, prospectivo)

**Artefato correspondente:** `02_MODELO_PADRAO_REQUISITOS_LLM_v1.2.md` (modelo 1.2.0) · **Versão do guia:** 1.2.0 · **Aplicação piloto:** Portal B2B — UX/frontend. Substitui, para rodadas futuras, o [guia v1.1](03_GUIA_DE_PREENCHIMENTO.md), que permanece intacto como registro histórico. Iteração prospectiva decidida antes de qualquer geração; não está ratificada até haver o registro da seção O do modelo.

**Três artefatos, três papéis:** o **modelo** é genérico; a **especificação preenchida** é o que a LLM recebe; o **inventário de critérios** (rubrica e pesos) é só do avaliador. A nota de conformidade **não** é requisito do software.

## 1. Para quem serve

Este guia permite que um integrante sem conhecimento prévio da implementação preencha o modelo Markdown, que outro o revise e que uma LLM receba instruções suficientes para construir um software e testá-lo. O preenchimento é trabalho de **análise de requisitos**, não simples transcrição de imagens. O documento só se torna baseline depois de revisão humana.

## 2. Antes de começar

1. Criar cópia do modelo sem alterar o original (ex.: `docs/requisitos/<projeto>-v0.1.0.md`; no estudo de caso: `05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX_v1.2.md`). O modelo guarda `modelo_versao`; a cópia guarda a própria `versao`.
2. Reunir enunciado e original do requisito, diagramas, referências visuais, backlog confirmado, regras compartilhadas com backend e decisões explícitas.
3. Classificar as fontes em `SRC-001`, `SRC-002`… e separar requisito comprovado de interpretação ou proposta.
4. Definir área de responsabilidade da equipe; não reivindicar o sistema inteiro se o grupo executará só a interface.
5. Preencher autor, revisor, versão e status `RASCUNHO` antes de qualquer item.

## 3. Guia campo a campo

| Seção | O que escrever | Exemplo correto Portal B2B | Erro a evitar |
|---|---|---|---|
| A — Objetivo | Problema, usuário e saída observável | "Comprador cadastra demanda e compara propostas simuladas" | "Criar um site bonito" |
| B — Fontes | Proveniência específica e decisão | `SRC-UX-03`: print Nova demanda, etapa 1 | Confundir screenshot com aprovação do professor |
| C — Escopo | Limites e exclusões | "Somente frontend navegável; backend simulado" | Afirmar que GPS/Kafka reais serão implementados |
| D — Perfil e navegação | Atos permitidos, tela inicial e as três regras de navegação por perfil | Transportadora pode enviar cotação simulada; troca explícita de perfil vai à tela inicial | Esconder ação e chamar isso de autorização backend; deixar a navegação implícita |
| E — Plataforma | Stack existente, navegador, mock | React + TypeScript **se** projeto vazio | Forçar tecnologia diferente da já adotada |
| F — Jornada | Gatilho → interação → saída/erro | Selecionar carga → preencher → enviar → feedback | Só listar nomes de telas |
| G — Requisito | Condição, entrada, regra e saída atômicas; Criticidade; Aceites A e B | `UX-FRT-06/A`: valor inválido impede envio | Misturar vários resultados num requisito; omitir criticidade ou aceite B |
| H — Dados | Tipo, validação, exemplos válidos/inválidos | Quantidade >0, valores em BRL | Dados inconsistentes entre prints |
| I — Interface | Componentes, referência e estados | Tabela, drawer, feedback e botão principal | Usar imagem inteira como página |
| J — Exceções | Fluxos negativos e recuperação | Erro mantém formulário preenchido | Deixar comportamento indefinido |
| K — RNF | Critério medível, ambiente, limiar | Tab percorre controles; foco visível | "Rápido e acessível" sem método |
| L — Aceite | Tabela ID→aceites→teste→evidência; resultados em branco (`NAO_AVALIADO`) | `UX-FRT-03` ↔ `TC-FRT-03` | Usar critério que não se pode observar; preencher resultado antes de avaliar |
| M — Validação | Ferramentas, evidências e cobertura | Playwright E2E + avaliação manual QA | Escrever "testado" sem executar |
| N — IA | Pasta de saída, insumos permitidos, `BLOQUEIOS.md`, `LOG_GERACAO.md`, tratamento de `PENDENTE` | Usar mock com rótulo de demonstração; bloqueio registrado em tabela | Autorizar IA a completar regras livremente; pressupor ferramentas que o modelo não exige |
| O — Baseline | Insumos permitidos com SHA256, revisor ≠ gerador, avaliador independente, contagem N e histórico de mudanças | commit `abc...`, 66 critérios candidatos (N só é definitivo após aprovação) | Alterar itens para melhorar nota depois; assinar em nome de outra pessoa |

## 4. Como escrever requisitos que LLM e QA entendem igual

### Exemplo ruim

"O formulário de frete deve ser intuitivo e ter boas validações."

### Exemplo reescrito, verificável

**EX-RF-001 - Validar valor da cotação (exemplo didático, não é ID do inventário).**

- Tipo RF, UX; prioridade MUST; criticidade NORMAL; estado PROPOSTO, a confirmar pelo responsável.
- Fonte: proposta técnica do demo, derivada dos campos visíveis na tela de cotação.
- Perfil: transportadora; rota /fretes/solicitacoes; carga FRT-01 selecionada.
- Pré-condição: formulário aberto, data estimada e validade preenchidas corretamente, sem operação em andamento.
- Entrada: valor do frete. Válido: R$8.200,00. Inválidos: vazio, texto não numérico, zero e negativo.
- Regra: aceitar valor positivo com no máximo duas casas decimais; representar moeda em centavos.
- Saída: com valor inválido, não criar cotação e manter dados; com valor válido, permitir continuação da validação dos demais campos.
- Erro: mensagem junto ao valor e foco no primeiro campo inválido. Loading/cancelamento: seguem contrato global do formulário; este exemplo testa a validação anterior ao envio.
- Dependência: contrato da carga e relógio do cenário; não depende de API real.
- Aceite A (`EX-RF-001/A`): dado valor 0 ou negativo, ao enviar, nenhuma cotação é criada e o campo informa o erro.
- Aceite B (`EX-RF-001/B`): corrigido o valor para 8200,00, o erro desaparece e os dados restantes são preservados.
- Teste: TC-EX-001; evidência: teste de componente e registro de interação com versão, entrada e resultado.
- Rubrica (igual para todo requisito): 1 se A e B `PASSOU`; 0,5 se A `PASSOU` e B `FALHOU`; 0 se A `FALHOU` ou se A ou B `NAO_COMPROVADO`. Antes da avaliação, situação `NAO_AVALIADO` e nota em branco. Criticidade `NORMAL`; se fosse `CRITICO`, nota 0 vetaria a prontidão.

Esse exemplo preenche os campos essenciais do modelo (os IDs `EX-…` são didáticos). Na instância real, a validação correspondente está em UX-FRT-06; UX-FRT-04 continua significando seleção de carga. Não reaproveitar IDs.

### Obrigatoriedade e dados incompletos

Aplicar a legenda O/C/P do modelo. Não deixar campo obrigatório implícito. Um campo condicional não aplicável recebe motivo; uma decisão desconhecida recebe responsável, impacto e estado PENDENTE. Autor e revisor só marcam CONFIRMADO após aprovação real. Exemplos são ilustrativos e não equivalem a requisito aprovado.

## 5. Regras para IDs e mudanças

IDs estáveis e únicos, no formato `PREFIXO-CATEGORIA-NN` (regra e expressão de validação na seção G do modelo). O formato é **do projeto**; `RF-001`/`RNF-001` também servem. No estudo de caso Portal B2B os IDs seguem a convenção a seguir (própria dele, não obrigatória): `UX-GLB-01` para transversal, `UX-DASH-01` para dashboard, `UX-FOR-01` para fornecimentos, `UX-DEM-01` para demanda, `UX-NEG-01` para negociação, `UX-PED-01` para pedido, `UX-FRT-01` para fretes, `UX-RAS-01` para rastreio. Categoria `GLB` nos IDs corresponde a `GLOBAL` na coluna de categoria do inventário. Requisito removido fica no histórico; não reaproveitar seu ID. Um critério deve ser testável isoladamente. Todo requisito pontuado tem Criticidade (`CRITICO` ou `NORMAL`) e o mesmo ID no inventário de critérios.

Criar histórico de mudanças: data, autor, ID, justificativa, efeito sobre testes, aprovação e versão. Ao mudar requisito após rodada, não reutilizar pontuação daquela rodada; iniciar avaliação nova com denominador explicitado.

## 6. Método de revisão por pares (dupla UX)

**Pessoa A (autor):** preenche fonte, comportamento, dependências, exceções e CA. **Pessoa B (revisor):** tenta construir testes sem pedir explicações; verifica fontes e inconsistências. Em seguida trocam os papéis para o conjunto seguinte. A revisão independe da pessoa que gerará código. Se ambos não concordarem, abrir `DEC-...`, não mascarar no prompt.

**Check de qualidade — marcar após revisar:**

- [ ] Escopo UX explícito e comparável ao que será gerado.
- [ ] O material original do professor foi identificado e anexado ou sua ausência foi declarada.
- [ ] O template está preenchido sem `{{PREENCHER}}` em seção obrigatória.
- [ ] O status `CONFIRMADO` tem aprovação, não mera observação visual.
- [ ] Requisitos `MUST` são atômicos e não contraditórios.
- [ ] Há ao menos um teste para cada `MUST` e evidência prevista.
- [ ] Todo requisito tem Criticidade, aceites A e B e teste; os `CRITICO` estão identificados.
- [ ] A pasta de saída, os comandos de instalar/iniciar/testar e os insumos permitidos (com SHA256) estão definidos.
- [ ] As três regras de navegação por perfil estão escolhidas (seção D).
- [ ] Cada formulário tem caminho de sucesso e erro.
- [ ] Existem estados de vazio, loading e falha quando pertinentes.
- [ ] Dados simulados não aparecem como informações reais.
- [ ] Critérios visuais, mobile e teclado são observáveis.
- [ ] O escopo de tecnologia foi acordado com a equipe.
- [ ] O avaliador e a LLM receberão exatamente a mesma baseline, com hash/commit.
- [ ] O inventário de avaliação foi fechado antes de gerar o código.
- [ ] O grupo de testes conhece os critérios sem precisar consultar a própria LLM.

## 7. Exemplo de preenchimento no projeto

Abra `02_ESTUDO_DE_CASO_UX/05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX_v1.2.md` (a v1.1, histórica, continua ao lado). Esse arquivo exemplifica aplicação do modelo às sete telas. As imagens de referência vêm do material de UX já criado; o **diagrama Arquitetura Portal B2B** documenta intenção ampla do produto, mas não comprova que os detalhes de cada formulário foram aprovados. A captura original dos requisitos acadêmicos mencionada em conversa anterior **não foi identificada de forma inequívoca nos materiais disponíveis nesta preparação**: obter e anexar antes do congelamento final de requisitos de origem docente.

## 8. Preparação para a IA e para a banca

Para a LLM: enviar documento preenchido, imagens, prompt versionado, `AGENTS.md` vigente e contrato de dados simulado. Para QA: enviar apenas baseline, aplicação/commit, inventário de critérios e execução, sem depender da autoavaliação da LLM. Para professor: apresentar as quatro entregas separadamente, o estudo de caso e evidências coletadas. Um template bem escrito não comprova nenhum limiar de conformidade (o enunciado fixa 85%; o grupo adota uma meta interna mais alta, ver `docs/requisitos/CRITERIO_CONCLUSAO.md`); só o experimento, com avaliação independente, dá esse resultado.

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

## Notas de versão (v1.1 → v1.2.0)
Alinhado ao modelo v1.2.0: vocabulário único (`PASSOU/FALHOU/NAO_COMPROVADO`, `NAO_AVALIADO`), criticidade e veto, aceites `ID/A` e `ID/B`, IDs genéricos × IDs do estudo de caso, navegação por perfil, insumos e pasta de saída. Nome de arquivo exemplo genérico (sem `v1.0`).
