# ENTREGA 3 — Manual de preenchimento do documento de requisitos

**Artefato correspondente:** `02_MODELO_PADRAO_REQUISITOS_LLM.md` · **Versão:** 1.1 · **Aplicação piloto:** Portal B2B — UX/frontend.

## 1. Para quem serve

Este guia permite que um integrante sem conhecimento prévio da implementação preencha o modelo Markdown, que outro o revise e que uma LLM receba instruções suficientes para construir um software e testá-lo. O preenchimento é trabalho de **análise de requisitos**, não simples transcrição de imagens. O documento só se torna baseline depois de revisão humana.

## 2. Antes de começar

1. Criar cópia do modelo sem alterar o original (`docs/requisitos/portal-b2b-ux-v1.0.md`).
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
| D — Perfil | Atos permitidos e restrições | Transportadora pode enviar cotação simulada | Esconder ação e chamar isso de autorização backend |
| E — Plataforma | Stack existente, navegador, mock | React + TypeScript **se** projeto vazio | Forçar tecnologia diferente da já adotada |
| F — Jornada | Gatilho → interação → saída/erro | Selecionar carga → preencher → enviar → feedback | Só listar nomes de telas |
| G — Requisito | Condição, entrada, regra e saída atômicas | CA: campo valor inválido impede envio | Misturar vários resultados num único requisito |
| H — Dados | Tipo, validação, exemplos válidos/inválidos | Quantidade >0, valores em BRL | Dados inconsistentes entre prints |
| I — Interface | Componentes, referência e estados | Tabela, drawer, feedback e botão principal | Usar imagem inteira como página |
| J — Exceções | Fluxos negativos e recuperação | Erro mantém formulário preenchido | Deixar comportamento indefinido |
| K — RNF | Critério medível, ambiente, limiar | Tab percorre controles; foco visível | "Rápido e acessível" sem método |
| L — Aceite | Tabela ID→teste→resultado | `UX-FRT-03` ↔ `TC-FRT-03` | Usar critério que não se pode observar |
| M — Validação | Ferramentas, evidências e cobertura | Playwright E2E + avaliação manual QA | Escrever "testado" sem executar |
| N — IA | Não inventar e registrar pendências | Usar mock com rótulo de demonstração | Autorizar IA a completar regras livremente |
| O — Baseline | Revisão, congelamento e contagem | v1.0 commit `abc...`, 66 critérios candidatos no estudo v1.1 (N só é definitivo após aprovação) | Alterar itens para melhorar nota depois |

## 4. Como escrever requisitos que LLM e QA entendem igual

### Exemplo ruim

"O formulário de frete deve ser intuitivo e ter boas validações."

### Exemplo reescrito, verificável

**EX-RF-001 - Validar valor da cotação (exemplo didático, não é ID do inventário).**

- Tipo RF/UX; prioridade MUST candidata; estado PROPOSTO, a confirmar pelo responsável.
- Fonte: proposta técnica do demo, derivada dos campos visíveis na tela de cotação.
- Perfil: transportadora; rota /fretes/solicitacoes; carga FRT-01 selecionada.
- Pré-condição: formulário aberto, data estimada e validade preenchidas corretamente, sem operação em andamento.
- Entrada: valor do frete. Válido: R$8.200,00. Inválidos: vazio, texto não numérico, zero e negativo.
- Regra: aceitar valor positivo com no máximo duas casas decimais; representar moeda em centavos.
- Saída: com valor inválido, não criar cotação e manter dados; com valor válido, permitir continuação da validação dos demais campos.
- Erro: mensagem junto ao valor e foco no primeiro campo inválido. Loading/cancelamento: seguem contrato global do formulário; este exemplo testa a validação anterior ao envio.
- Dependência: contrato da carga e relógio do cenário; não depende de API real.
- CA-A: dado valor 0 ou negativo, ao enviar, nenhuma cotação é criada e o campo informa o erro.
- CA-B: corrigido o valor para 8200,00, o erro desaparece e os dados restantes são preservados.
- Teste: TC-EX-001; evidência: teste de componente e registro de interação com versão, entrada e resultado.
- Rubrica: 1 se A e B passam; 0,5 se A passa e B falha; 0 se A falha ou não há prova suficiente. Sem execução, nota em branco.

Esse exemplo preenche os campos essenciais do modelo. Na instância real, a validação correspondente está em UX-FRT-06; UX-FRT-04 continua significando seleção de carga. Não reaproveitar IDs.

### Obrigatoriedade e dados incompletos

Aplicar a legenda O/C/P do modelo. Não deixar campo obrigatório implícito. Um campo condicional não aplicável recebe motivo; uma decisão desconhecida recebe responsável, impacto e estado PENDENTE. Autor e revisor só marcam CONFIRMADO após aprovação real. Exemplos são ilustrativos e não equivalem a requisito aprovado.

## 5. Regras para IDs e mudanças

IDs estáveis e únicos: `UX-GLB-01` para transversal, `UX-DASH-01` para dashboard, `UX-FOR-01` para fornecimentos, `UX-DEM-01` para demanda, `UX-NEG-01` para negociação, `UX-PED-01` para pedido, `UX-FRT-01` para fretes, `UX-RAS-01` para rastreio. Requisito removido fica no histórico; não reaproveitar seu ID. Um critério deve ser testável isoladamente.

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
- [ ] Cada formulário tem caminho de sucesso e erro.
- [ ] Existem estados de vazio, loading e falha quando pertinentes.
- [ ] Dados simulados não aparecem como informações reais.
- [ ] Critérios visuais, mobile e teclado são observáveis.
- [ ] O escopo de tecnologia foi acordado com a equipe.
- [ ] O avaliador e a LLM receberão exatamente a mesma baseline, com hash/commit.
- [ ] O inventário de avaliação foi fechado antes de gerar o código.
- [ ] O grupo de testes conhece os critérios sem precisar consultar a própria LLM.

## 7. Exemplo de preenchimento no projeto

Abra `02_ESTUDO_DE_CASO_UX/05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX.md`. Esse arquivo exemplifica aplicação do modelo às sete telas. As imagens de referência vêm do material de UX já criado; o **diagrama Arquitetura Portal B2B** documenta intenção ampla do produto, mas não comprova que os detalhes de cada formulário foram aprovados. A captura original dos requisitos acadêmicos mencionada em conversa anterior **não foi identificada de forma inequívoca nos materiais disponíveis nesta preparação**: obter e anexar antes do congelamento final de requisitos de origem docente.

## 8. Preparação para a IA e para a banca

Para a LLM: enviar documento preenchido, imagens, prompt versionado, `AGENTS.md` vigente e contrato de dados simulado. Para QA: enviar apenas baseline, aplicação/commit, inventário de critérios e execução, sem depender da autoavaliação da LLM. Para professor: apresentar as quatro entregas separadamente, o estudo de caso e evidências coletadas. Um template bem escrito ainda não comprova 85%; só o experimento dá esse resultado.

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.
