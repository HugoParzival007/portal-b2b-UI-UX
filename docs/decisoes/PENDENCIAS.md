# Pendências e riscos

| ID | Pendência | Responsável provável | Bloqueia |
|---|---|---|---|
| P-01 | Enunciado oficial do EAD e rubrica | Professor / grupo | Declarar conformidade acadêmica |
| P-02 | Contratos de autenticação, empresas, escopos, papéis e APIs da turma. **Sprint 1: aberta**, nenhum contrato no repositório; só impede auth real (Sprint 2+); `services/fixtures.mjs` é o ponto de troca | Equipes da turma / professor | Qualquer login real |
| P-03 | Papel administrativo: existe? É perfil do frontend? | Professor / Equipe de autenticação | HIP-03 |
| P-04 | Ratificação dos 66 critérios e dos pesos (iguais vs críticos=2). Controle do projeto (DEC-TEC-02: dupla UX e QA); o professor só confirma fonte e recorte (DEC-EXT-01/02) | Dupla UX e QA | Nota oficial |
| P-05 | Homologação humana dos oito critérios (GLB-08..11, DASH-01/03, NEG-03, RAS-06). **Sprint 2: preparada** ([guia](../testes/GUIA_HOMOLOGACAO.md), [fichas](../testes/FICHAS_8_CRITERIOS.md)); não executada | Pessoa humana, não IA | Nota R3 |
| P-06 | Leitor de tela e zoom real nunca executados (instruções no guia, seção 6) | Humano | UX-GLB-09/10 |
| P-07 | Definir se Fornecedor e Transportadora ganham dashboards. **Sprint 1: aberta**, não bloqueia (as 7 telas atuais foram preservadas) | Grupo + professor | Sprints 4–5 |
| P-08 | **RESOLVIDA (commits de 2026-11-12, sem push):** R3, R4 e `site/` estavam **untracked**: existem e conferem (R3: 6 hashes OK), mas sem commit não aparecem no GitHub. **Sprint 1: aberta**, não bloqueia o trabalho local | Usuário | Links relativos no GitHub |
| P-09 | Repositório sem remote/CI/licença; deploy Vercel não feito | Usuário | Publicação |
| P-10 | Dependências de teste: **mitigada em 2026-11-12** (Playwright 1.62.1 e axe-core 4.12.1 fixados em `site/package.json` e `package-lock.json`; caminhos pessoais removidos). Resta um navegador: Chrome local ou `npm run e2e:install`. Não validado em outra máquina (NÃO VERIFICADO) | Grupo | Reprodutibilidade por terceiros |
| P-11 | Histórico Git do MicServ não inspecionado | Grupo | Só afeta a metodologia citada |
| P-12 | Manifesto citado de 609 provas, só 6 presentes no pacote reduzido | Grupo | Auditoria completa de R2 |
| P-13 (investigado 2026-11-12) | `core.autocrlf=true` converte o HTML original para CRLF na cópia de trabalho do Windows (hash local `a6756de0…`; o blob do Git mantém `b46715dc…`). Sugestão: `.gitattributes` com `referencias/* -text` e `entrega-academica/** -text` (não aplicado) | Usuário | Verificação de hash na cópia local |
| P-14 (investigado 2026-11-12) | `npm test` da raiz (fidelidade do protótipo de nove vistas) falha na cópia Windows por P-13. Em cópia LF-exata de `HEAD`, 3 execuções (sem alterar nada): Chrome do sistema = 4 de 74 comparações visuais diferentes (≤ 100 px; `vista-empresas`, outras); Chromium do Playwright = 1 e depois 2 diferenças de 6 px, ambas em `frete-enviar`; 0 diferenças funcionais e 0 erros em todas. As diferenças **variam entre execuções e entre navegadores**, logo não se atribuem só ao Chrome local; causa NÃO VERIFICADA (não-determinismo de captura é possível). Raiz e testes não foram alterados | Grupo | Reprodutibilidade do protótipo histórico |
| P-15 | Avaliação independente inexistente: R2–R4 foram corrigidas e testadas pelo mesmo agente | Grupo (avaliador distinto) | Meta ≥ 95% |
| P-16 | Rodada de geração controlada (Sprint 8) não iniciada; exige 66 e pesos aprovados (P-04), prompt/modelo registrados | Grupo | Meta ≥ 95% |
| P-17 | Fronteira do papel Admin: a arquitetura lista Admins como cliente; nenhum requisito UX (ver P-03, HIP-03) | Professor / Equipe de autenticação | HIP-03 |
| P-18 | Há 13 críticos (não 2); o gate "nenhum crítico com nota 0" cobre todos. Avaliação independente deve reexaminá-los, não só GLB-09/10 | Avaliador independente | Meta ≥ 95% |
| P-19 (corrigido em v1.2, 2026-11-13) | Defeitos do modelo v1.1: **corrigidos prospectivamente** em `02_MODELO_PADRAO_REQUISITOS_LLM_v1.2.md`, guia e especificação v1.2 (tabela em [RODADA_GERACAO §3](../testes/RODADA_GERACAO.md)); validado por script (74/0). **Falta ratificação** da dupla UX e QA | Dupla UX e QA | Rodada de geração |
| P-20 (errata escrita, 2026-11-13) | Inconsistências históricas do relatório e do processo: registradas em [ERRATA_E1_E4](../../entrega-academica/ERRATA_E1_E4.md) (E-01 a E-08), **sem editar os históricos**. Pendente do grupo: localizar o ZIP de provas (603 indisponíveis na cópia), confirmar qual execução (produto 1.2.3 ou 1.2.5) sustenta o 58/66 oficial, decidir se o rótulo "R2" do README da entrega se corrige | Grupo | Entrega 4 fiel à execução |
| P-21 | Regra de navegação 2 (troca explícita vai à tela inicial) entrou na especificação v1.2 como PROPOSTA; o avaliador histórico codifica a regra v1.1 em `vazios_perfis_e_limpeza`. Decidir a regra ao ratificar e adaptar o instrumento em arquivo novo | Dupla UX e QA | Avaliação da R5 |
| P-23 (2026-11-19) | R5 iniciada após ratificação registrada ([RATIFICACAO_E_CONFIGURACAO](../../experimentos/R5-20261119T114138Z/RATIFICACAO_E_CONFIGURACAO.md)): 66 critérios, pesos iguais, v1.2 e regra de navegação 2 ratificados pela dupla (fala de Hugo; **Eduardo confirmar por escrito**); G2 = ausência de confirmação do professor registrada; G7 sem data. Pendente: avaliação dos 66 e homologação humana dos 8 | Hugo, Eduardo | Nota da R5 |
| P-22 | Gates G1–G7 do protocolo R5 proposto (ver estado real em P-23), todos pendentes até 2026-11-19: [12_PROTOCOLO_R5_PROPOSTA](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/03_EXPERIMENTO/12_PROTOCOLO_R5_PROPOSTA.md) | Grupo e professor | Início da R5 |

## Atualização de 2026-11-19 — fechamento da R5
| ID | Situação |
|---|---|
| P-04 | **Resolvida para a R5:** 66 critérios e pesos iguais ratificados; confirmação de Eduardo registrada por declaração de Hugo (sem assinatura manuscrita) |
| P-05 | **Resolvida para a R5:** Hugo e Eduardo homologaram os 8 critérios ([RESULTADO_C](../../experimentos/R5-20261119T114138Z/avaliacao/RESULTADO_C.md)); registro resumido, fichas manuscritas em branco |
| P-06 | **Parcial:** zoom 200% provado na verificação técnica; ferramenta de leitor de tela usada pelos humanos não informada |
| P-15 | **Parcial:** avaliação automatizada por subagentes novos (mesma família de modelo) + homologação humana; independência parcial registrada |
| P-16, P-22, P-23 | **Concluídas:** R5 executada, avaliada e homologada: 64,5/66 = 97,73% |
| P-24 (nova) | D1 (listeners duplicados em revisitas) existe no produto R5 e não é corrigido nele; a R6 proposta trata como requisito de qualidade |
| P-25 (nova) | Professor ainda não confirmou fonte do enunciado, recorte nem aceitou as entregas |
| P-26 (nova) | Traces Playwright da R5 (20 `.zip`, 54 MB) e `execucao_produto/` fora do Git; estão no `R5_AUDITORIA_INDEPENDENTE_v2.zip` (Downloads de Hugo), com hash em `MANIFESTO_AVALIACAO.json` |
