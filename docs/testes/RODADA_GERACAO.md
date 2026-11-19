# Rodada de geração por LLM (trilha B): preparação e bloqueios

Estado em 2026-11-13: **PREPARADA (insumos v1.2 redigidos e validados), NÃO INICIADA, BLOQUEADA por ratificação.** Nenhuma geração foi feita e nenhum percentual desta trilha existe. Meta interna ≥ 95% (63/66) em [CRITERIO_CONCLUSAO](../requisitos/CRITERIO_CONCLUSAO.md); o enunciado pede ≥ 85%.

## 1. Três coisas que não se misturam
| Trilha | O que é | Onde | Prova a hipótese da disciplina? |
|---|---|---|---|
| A. Desenvolvimento assistido | R3, R4 e `site/`: código construído e corrigido ao longo dos sprints | [experimentos/R3](../../experimentos/R3-20261112T180430Z/), [R4](../../experimentos/R4-20261112T200000Z/), [site/](../../site/) | **Não.** Corrigir um projeto existente não demonstra que o Markdown basta |
| B. Geração controlada | Código gerado por LLM só a partir de especificação Markdown congelada, em pasta nova | **Nenhuma rodada nova.** Precedente: R2 | Sim, quando medida de forma independente |
| C. Avaliação independente | Medição dos 66 critérios por quem não gerou nem corrigiu | [AVALIACAO_INDEPENDENTE](AVALIACAO_INDEPENDENTE.md) | Condição para valer como resultado |

**R2 é o precedente da trilha B, não uma prova.** Fatos registrados em `experimentos/R2-20261026T193414Z/`: gerador iniciado com `spawn_agent` (agent `worker`), sem herdar histórico, instruído a gerar só a partir dos Markdown congelados (`PROMPT_GERACAO.txt`, `AGENTS.md`); porém `modelo_backend`, versão, temperatura e seed ficaram **nulos** (`AMBIENTE_PRE_REGISTRADO.json`), a avaliação foi feita pelo mesmo fluxo orquestrador, a medição foi exploratória e posterior ao conhecimento dos resultados, e o produto de R2 teve correções ao longo da continuidade. Resultado histórico: 58/66 = 87,88%. Fica abaixo da meta interna e **não** é transportado para R3, R4 ou `site/`.

## 2. Pré-requisitos antes de gerar
| # | Pré-requisito | Estado | Evidência | Responsável |
|---|---|---|---|---|
| 1 | Especificação Markdown sem ambiguidade (modelo + guia + especificação preenchida) | **PREPARADA, NÃO RATIFICADA:** modelo, guia e especificação v1.2 redigidos (seção 3) e validados por `validar_especificacao.py` (74 verificações, 0 falhas); falta aprovação humana | `entrega-academica/` (arquivos `_v1.2`) | Dupla UX e QA |
| 2 | 66 critérios e pesos ratificados pelo projeto (DEC-TEC-02) | NÃO ATENDIDO (`aprovado: false` em `10_PESOS_IGUAIS_1_0_0.json`) | [P-04](../decisoes/PENDENCIAS.md) | Dupla UX e QA |
| 3 | Fonte e recorte confirmados pelo professor (DEC-EXT-01/02) | NÃO ATENDIDO | `06_DECISOES_E_CONTRATOS_UX.md` | Professor |
| 4 | Avaliador independente identificado (≠ gerador, ≠ quem corrige) | NÃO ATENDIDO | [P-15](../decisoes/PENDENCIAS.md) | Grupo |
| 5 | Modelo, versão, parâmetros e ambiente registrados antes | NÃO ATENDIDO (campos nulos em R2) | — | Grupo |
| 6 | Homologação humana disponível para os critérios manuais | NÃO ATENDIDO | [P-05/P-06](../decisoes/PENDENCIAS.md) | Humano |
| 7 | Ferramentas de teste reproduzíveis | **ATENDIDO** em `site/` (Playwright 1.62.1 e axe-core 4.12.1 fixados em `site/package-lock.json`); falta apenas um Chrome/Chromium local | [GUIA_HOMOLOGACAO](GUIA_HOMOLOGACAO.md) | — |
| 8 | Hashes de baseline gravados | Candidatos na seção 4; **não congelados** | `congelar_baseline.py` recusa sem aprovações reais (protocolo §6) | Grupo |
| 9 | Protocolo e prompt da R5 | **PROPOSTOS, não ratificados:** [protocolo](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/03_EXPERIMENTO/12_PROTOCOLO_R5_PROPOSTA.md), [prompt](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/04_AGENTES_E_SCRIPTS/PROMPT_GERACAO_R5.md) | arquivos citados | Dupla UX e QA |
| 10 | Instrumento de avaliação para a R5 | Os atuais ficam congelados; adaptação (ex.: navegação por perfil) é arquivo novo, escrito antes da geração | protocolo §6 | Avaliador |
Enquanto 1 a 6 e 9 não forem ratificados **não se executa** a geração. Condição exata para iniciar: G1–G7 do protocolo R5.

## 3. Defeitos do modelo v1.1 e correção prospectiva v1.2 (P-19)
Achados da revisão de 2026-11-12 (subagente do mesmo fluxo: **não é QA independente**; itens conferidos por mim nas linhas citadas). As entregas históricas **não foram editadas**: a correção está em arquivos novos `_v1.2`, decididos antes de qualquer geração e sem olhar resultados de rodada futura. v1.2 **não está ratificada**.
| # | Defeito (v1.1) | Correção (v1.2) | Onde |
|---|---|---|---|
| 1 | Meia nota só com "A integral" (`02_MODELO:117`) e vocabulário "NÃO_EXECUTADO" fora do protocolo | Meia nota = A `PASSOU` e B `FALHOU`; vocabulário único `PASSOU/FALHOU/NAO_COMPROVADO`; `NAO_AVALIADO` antes da avaliação | modelo §Vocabulário, §G |
| 2 | Sem criticidade nem veto; sem aceites A/B por requisito | Campo `Criticidade`, regra de veto, aceites `ID/A` e `ID/B` | modelo §G, §L |
| 3 | Enums do modelo × inventário (`MUST_CANDIDATO`, `CANDIDATO_REVISAO`) | Vocabulário controlado com `CANDIDATO_REVISAO` e mapeamento de `MUST_CANDIDATO` | modelo §Vocabulário |
| 4 | IDs `RF-001` × `UX-GLB-01`; `GLB` × `GLOBAL` | ID do projeto com regra e regex; os `UX-…` são do estudo de caso, não obrigatórios; `GLB` ≡ `GLOBAL` no guia | modelo §0 e §G; guia §5 |
| 5 | `versao: "1.0.0"` com título "v1.1"; guia cita `portal-b2b-ux-v1.0.md` | `modelo_versao` separada de `versao`; nome genérico | modelo front matter; guia §2 |
| 6 | Instruções a agente com ferramentas e arquivos não definidos | Seção N reescrita: pasta de saída, insumos permitidos, `BLOQUEIOS.md`, `LOG_GERACAO.md`, tratamento de `PENDENTE` | modelo §N |
| 7 | Texto truncado (`:28`); resoluções "(proposta)"; stack placeholder; sem comandos | Corrigidos; resoluções, comandos e estrutura de saída obrigatórios; stack `OBRIGATORIA/SUGERIDA/LIVRE` | modelo §Obrigatoriedade, §D, §E, §I |
| 8 | Modelo, especificação e inventário misturados; nota podia parecer requisito | Seção 0: três artefatos; nota de conformidade não é requisito do produto | modelo §0 |
Na especificação preenchida v1.2: mudanças mecânicas listadas em "Notas de versão" (Tipo, Prioridade, seção L com 66 linhas, N, O, navegação por perfil, comandos). **Nenhum** ID, A/B, criticidade ou peso mudou; removida a referência a solução existente (o gerador não recebe gabarito). Validação: `python entrega-academica/EDI_Portal_B2B_UX_Entrega/04_AGENTES_E_SCRIPTS/validar_especificacao.py` (só leitura). A regra de navegação 2 (troca explícita vai à tela inicial) e as linhas de comandos são **PROPOSTAS** (ver especificação, seção D e E).
Inconsistências do relatório e do processo históricos: [ERRATA_E1_E4](../../entrega-academica/ERRATA_E1_E4.md) (P-20).

## 4. Candidatos a congelamento (SHA256 do conteúdo no Git, sem conversão de fim de linha)
Calculados em 2026-11-12 com `git -c core.autocrlf=false show HEAD:<arquivo> | sha256sum` (prefixo de 16 hex; usar o hash completo ao congelar). Base: `entrega-academica/EDI_Portal_B2B_UX_Entrega/`. **Não são um congelamento**: pode haver v1.2 do modelo e requisitos antes.

| Arquivo | SHA256 (16) |
|---|---|
| `01_ENTREGAS_EDI/01_PROCESSO_ANALISE_DE_REQUISITOS.md` | `f3f350d176db3b74` |
| `01_ENTREGAS_EDI/02_MODELO_PADRAO_REQUISITOS_LLM.md` | `255119d46484dce4` |
| `01_ENTREGAS_EDI/03_GUIA_DE_PREENCHIMENTO.md` | `b6989c93d04c3d56` |
| `02_ESTUDO_DE_CASO_UX/05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX.md` | `016b96508edabaa1` |
| `02_ESTUDO_DE_CASO_UX/06_DECISOES_E_CONTRATOS_UX.md` | `5b27efd3286492e9` |
| `02_ESTUDO_DE_CASO_UX/07_FIXTURES_DEMO.json` | `44100c8d3027584a` |
| `03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv` | `2d8a51d3ee613257` |
| `03_EXPERIMENTO/02_PROTOCOLO_E_METRICA.md` | `3ac8e019ec6f0d1c` |
| `03_EXPERIMENTO/05_CASOS_E_RUBRICAS.md` | `2757e11d17fd7f3a` |
| `03_EXPERIMENTO/10_PESOS_IGUAIS_1_0_0.json` | `c14001a5c1c74714` |
| `04_AGENTES_E_SCRIPTS/PROMPT_EXECUCAO_LLM_UX.md` | `bf2b362e8cc99199` |
| `01_ENTREGAS_EDI/02_MODELO_PADRAO_REQUISITOS_LLM_v1.2.md` (NOVO, v1.2/R5; pode mudar antes do congelamento) | `fd2c66503de3aaac` |
| `01_ENTREGAS_EDI/03_GUIA_DE_PREENCHIMENTO_v1.2.md` (NOVO, v1.2/R5; pode mudar antes do congelamento) | `64964a6d4356a42f` |
| `02_ESTUDO_DE_CASO_UX/05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX_v1.2.md` (NOVO, v1.2/R5; pode mudar antes do congelamento) | `1b5903d534e94c42` |
| `03_EXPERIMENTO/12_PROTOCOLO_R5_PROPOSTA.md` (NOVO, v1.2/R5; pode mudar antes do congelamento) | `71b05d770c9ac034` |
| `04_AGENTES_E_SCRIPTS/PROMPT_GERACAO_R5.md` (NOVO, v1.2/R5; pode mudar antes do congelamento) | `96a0ec9c36617c27` |
Hashes dos arquivos novos: SHA256 do conteúdo com fim de linha normalizado para LF (equivale ao blob Git após commit); os arquivos `_v1.2` e R5 ainda **não estão commitados**.
Observação (CONFIRMADO, 2026-11-12): o hash do inventário registrado em `10_PESOS_IGUAIS_1_0_0.json` (`17fce127…`) coincide com a cópia **em disco, com CRLF** (Windows); o blob Git (LF) tem outro hash (`2d8a51d3…`). Já o HTML original (`b46715dc…`) coincide com o blob LF e **não** com a cópia em disco. Ou seja, nenhum método único reproduz todos os hashes históricos. Ao congelar, **escolher um método único** (recomendado: o do Git acima, ou `git archive` com `core.autocrlf=false`), recalcular os hashes por ele e registrar a mudança de método, em vez de reutilizar os registrados ([P-13](../decisoes/PENDENCIAS.md)). Também congelar: as 7 imagens `portal_b2b_*.png` e o commit da rodada.

## 5. Procedimento da rodada (quando os pré-requisitos estiverem atendidos)
1. Registrar o modelo e a versão, o modo, os parâmetros disponíveis (temperatura, seed, se existirem), ferramenta e plugins, sistema e runtime. Campo indisponível = "não disponível", nunca vazio.
2. Gravar os hashes (seção 4) em arquivo novo da rodada; `congelar_baseline.py` para a baseline formal; o avaliador e o revisor assinam antes da geração.
3. Criar pasta **nova e isolada** `experimentos/R5-<UTC>/` (R2, R3 e R4 ficam intactos) com `produto/` e `execucao/gerador/`.
4. Gerador (agente sem histórico, ≠ avaliador) recebe **só** os insumos listados e o prompt congelado. Não recebe `site/`, R2, R3, R4, resultados ou notas. Não copia código existente. Requisitos não mudam durante a execução.
5. Guardar transcript, comandos, código e falhas da **primeira** execução. Falha de build é resultado.
6. Handoff ao avaliador independente (≠ gerador): aplicação, limites conhecidos, comandos.
7. Avaliador executa os 66 critérios A/B, preenche cópia em branco da ficha, anexa provas locais com SHA256; critérios manuais passam por humano.
8. `calcular_conformidade.py` (pesos iguais) → resultado estrutural; QA assina o parecer. C = 100 × Σnotas / 66, comparação exata.
9. Resultado < 95%: registrar o valor real e as falhas; mudar especificação gera **nova baseline e nova rodada** (R6…), nunca reescrever R5. Proibido repetir a mesma rodada para escolher a maior nota.
10. Relatório identifica rodada, snapshot, modelo, hashes e quem fez o quê (geração inicial, correção humana, desenvolvimento assistido, reavaliação).

## 6. Lacuna honesta
Mesmo atendidos todos os pré-requisitos, um avaliador independente real e a homologação humana dependem de pessoas fora deste fluxo. IA pode apoiar o procedimento, mas **não** os substitui. Até lá o estado da meta ≥ 95% é **BLOQUEADO**.
