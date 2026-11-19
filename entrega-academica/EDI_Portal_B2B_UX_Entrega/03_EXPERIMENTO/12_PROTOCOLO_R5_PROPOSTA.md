# Protocolo prospectivo R5 — PROPOSTA (não ratificado, não congelado)

**Estado:** proposta redigida em 2026-11-13, antes de qualquer geração. Ninguém a aprovou: ratificação da dupla UX e QA pendente; confirmação de fonte e recorte pelo professor pendente. O protocolo [02_PROTOCOLO_E_METRICA.md](02_PROTOCOLO_E_METRICA.md) (v1.1) e o protocolo da R2 (`experimentos/R2-20261026T193414Z/PROTOCOLO_R2.md`, v1.3.1) permanecem **intactos**; este é um documento novo para uma rodada nova.

## 1. Identificação
Rodada **R5**, identificador final `R5-<AAAAMMDDTHHMMSSZ>` definido no congelamento (não inventado antes). Pasta nova e isolada `experimentos/R5-<UTC>/`; R1–R4 não são tocadas. Esta rodada é **prospectiva**: não usa nem otimiza a especificação à luz de resultados de R5.

## 2. Pergunta e regras de decisão
Pergunta: uma LLM, recebendo **apenas** os insumos listados na seção 4, gera um frontend UX conforme os 66 critérios?
Duas leituras do mesmo C, sem teste estatístico: **limiar do enunciado** (≥ 85%, exigência do professor) e **meta interna do projeto** (≥ 95% = 63/66, decisão do responsável do projeto). O relatório informa C exato e as duas leituras separadas. Meta interna atingida só com: C ≥ 95%, nenhum dos 13 críticos com nota 0, avaliação independente, homologação humana dos critérios manuais e medição íntegra. C = 100 × Σnotas / 66, comparação exata antes de arredondar. Pesos iguais.

## 3. Gates (todos obrigatórios; ninguém assina por outra pessoa)
| Gate | Condição | Estado em 2026-11-13 |
|---|---|---|
| G1 | 66 critérios, rubrica e pesos ratificados pelo projeto (dupla UX e QA, DEC-TEC-02) | **pendente** |
| G2 | Fonte e recorte confirmados pelo professor (DEC-EXT-01/02), ou ausência de confirmação registrada | **pendente** |
| G3 | Modelo v1.2, guia v1.2 e especificação v1.2 aprovados e iguais ao congelado | **pendente** |
| G4 | Gerador, avaliador e quem corrige são três papéis distintos, designados por nome | **pendente** |
| G5 | Modelo/versão/parâmetros/ferramentas/ambiente registrados antes (campo indisponível = "não informado") | **pendente** |
| G6 | SHA256 de todos os insumos gravados com método único declarado; `congelar_baseline.py` aceita | **pendente** |
| G7 | Homologação humana agendada para os critérios manuais (inclui leitor de tela e zoom real) | **pendente** |
Diferença em relação à R2: a R2 permitiu gerar sem ratificação externa (protocolo v1.3.1). Na R5 isso **não** vale: sem G1–G7 não se gera.

## 4. Insumos permitidos ao gerador (lista fechada)
Modelo `01_ENTREGAS_EDI/02_MODELO_PADRAO_REQUISITOS_LLM_v1.2.md`; especificação `02_ESTUDO_DE_CASO_UX/05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX_v1.2.md`; contrato `06_DECISOES_E_CONTRATOS_UX.md`; fixtures `07_FIXTURES_DEMO.json`; inventário `03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv`; casos e rubricas `05_CASOS_E_RUBRICAS.md`; sete imagens `portal_b2b_01..07_*.png`; prompt `04_AGENTES_E_SCRIPTS/PROMPT_GERACAO_R5.md`. Cópia para `experimentos/R5-<UTC>/entrada/`.
**Proibido ao gerador** (instrucional, auditado nos eventos; não é isolamento de filesystem): `site/`, `experimentos/R1`–`R4`, `docs/testes/`, relatórios, notas, resultados, o avaliador e suas fixtures de teste, memórias e histórico de conversas, soluções existentes. Documentação de domínio pública e dos runtimes é permitida; comandos registrados.

## 5. Geração
Agente novo, sem histórico, com identidade técnica registrada. Orçamento sugerido (a ratificar): até 120 min e 2 ciclos internos de teste/correção após a primeira versão executável, como na R2, para comparabilidade. Sem QA externo e sem feedback do avaliador durante a geração. Guardar a **primeira** execução inteira, inclusive falhas e build quebrado. Saídas: `produto/`, `execucao/gerador/` (`LOG_GERACAO.md`, `BLOQUEIOS.md`, `HANDOFF.md`, eventos, stdout/stderr, hashes antes e depois). O gerador não calcula conformidade nem homologa.

## 6. Avaliação (separada do gerador)
1. Avaliador independente executa os 66 TC e registra A/B (`PASSOU/FALHOU/NAO_COMPROVADO`), notas e provas locais com SHA256 e IDs sustentados. Revisor da evidência ≠ gerador.
2. Instrumentos automáticos auxiliam, não decidem. Os instrumentos históricos (`site/tests/e2e/*`, avaliador de 29 grupos) permanecem **congelados**; qualquer versão adaptada à R5 é arquivo novo, escrito antes da geração e sem olhar o produto de R5. Atenção: o grupo `vazios_perfis_e_limpeza` do avaliador atual codifica a regra 2 de navegação da especificação v1.2 (troca explícita de perfil vai à tela inicial); sem ratificação dessa regra, o instrumento tem de ser coerente com a regra ratificada.
3. Critérios com exigência humana (os oito sem prova na R2, mais os que o inventário marcar): homologação por pessoa, com guia e fichas. IA não substitui.
4. `calcular_conformidade.py` → cálculo estrutural; o QA assina o parecer. Nenhum arquivo existente é sobrescrito.

## 7. Resultado e iteração
Registrar C real, por categoria, com os 13 críticos à parte. C < 95%: registrar falhas e causas; mudança de código gera novo commit e reteste **identificados como correção, não como geração**; mudança de requisito gera nova baseline e nova rodada (R6…). Proibido repetir a R5 para escolher a maior nota; o resultado anterior nunca é alterado.

## 8. Limitações
Uma rodada não prova confiabilidade geral. Critérios não são amostras independentes. Julgamento de subaceites e escolhas de escopo influenciam o resultado. Sem comparação causal.
