# Procedimento de avaliação independente dos 66 critérios

Revisado em 2026-11-12 contra o pacote congelado em [03_EXPERIMENTO](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/03_EXPERIMENTO/) e o [protocolo](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/03_EXPERIMENTO/02_PROTOCOLO_E_METRICA.md). Nada foi avaliado nesta etapa; nenhum percentual de R3, R4 ou `site/` existe.

## 1. O que foi conferido (CONFIRMADO)
| Item | Achado |
|---|---|
| IDs | 66 únicos (GLOBAL 12, DASH 7, FOR 8, DEM 8, NEG 8, PED 7, FRT 8, RAS 8). SHA256 do inventário: `17fce127ecdcd029b2a0fa03faeb642a8cf7b9178924add42b595e960267864e` (igual ao registrado em `10_PESOS_IGUAIS_1_0_0.json`) |
| Obrigações | Cada ID tem A e B; nota 1 = ambas integralmente comprovadas; 0,5 = A ok e B executado com falha documentada; 0 = demais |
| Pesos | Peso 1 em todos (soma 66). `aprovado: false`, "ratificação pendente", definidos depois de conhecer resultados. Proposta críticos = 2: **não aprovada**, não usar |
| Criticidade | **13** críticos: UX-GLB-02, 04, 09, 10, 12; UX-FOR-06; UX-DEM-05; UX-NEG-07, 08; UX-PED-04; UX-FRT-06, 08; UX-RAS-03. Nota 0 em qualquer um bloqueia prontidão. Dos 13, só GLB-09 e GLB-10 estavam com 0 na R2 |
| Fórmula | `C = 100 × soma(notas) / 66`, comparação exata antes de arredondar, sem remover N/A |
| Limiar | Protocolo congelado cita **85%** (enunciado). A meta interna **≥ 95%** (63/66 = 95,45%) vale por [CRITERIO_CONCLUSAO](../requisitos/CRITERIO_CONCLUSAO.md); o protocolo histórico **não** é editado |
| Cálculo | `04_AGENTES_E_SCRIPTS/calcular_conformidade.py` (pesos iguais) confere baseline, IDs, notas, avaliadores, manifesto e hashes. Saída é cálculo estrutural, não homologação |

## 2. Duas trilhas diferentes (não misturar)
| Trilha | O que prova | Estado |
|---|---|---|
| **A. Homologação do `site/`** | Que o frontend atual cumpre os critérios (desenvolvimento assistido) | Preparada: [guia](GUIA_HOMOLOGACAO.md) e [fichas](FICHAS_8_CRITERIOS.md). Não executada |
| **B. Rodada de geração por LLM** | Efeito da especificação Markdown (exigência da disciplina) | Não iniciada. Sprint 8 |
A trilha A pode sustentar a prontidão do produto, mas **não** é geração independente a partir do Markdown. O relatório da disciplina só pode afirmar conformidade da geração com a trilha B.

## 3. Condições da avaliação independente
1. **Avaliador ≠ autor do código** e ≠ quem corrigiu defeitos (hoje o mesmo agente escreveu e testou: [P-15](../decisoes/PENDENCIAS.md)).
2. **Revisor da evidência ≠ autor do código** (protocolo §7).
3. Notas **novas**: nada é copiado de R2/R3/R4; R2 serve só de histórico.
4. Os oito critérios com exigência manual passam por **humano** com identificação, data e evidência; IA pode apoiar, não decidir.
5. Provas são arquivos locais existentes (captura, vídeo, log), cada uma com SHA256 e IDs que sustenta; "a existência do arquivo não prova o conteúdo": o revisor abre e confere.
6. Defeito ou falha entra no registro; não descartar. Correção de código = **novo commit e reteste**; mudança de requisito = nova baseline. Não misturar medições.
7. Os 66 critérios e os pesos devem estar ratificados **pelo projeto** (dupla UX e QA, assinatura anterior à geração: DEC-TEC-02) antes de uma nota ser oficial ([P-04](../decisoes/PENDENCIAS.md)). Ao professor cabe só confirmar fonte e recorte (DEC-EXT-01/02); a exigência de independência é controle adotado pelo projeto, não do enunciado ([relatório](../../entrega-academica/01_ENTREGAS_EDI/04_RELATORIO_TECNICO_EXPERIMENTO.md)). Até lá, o percentual é "com pesos iguais, não ratificado".

## 4. Congelamento por hash (antes de avaliar)
Registrar, em um arquivo da rodada, os SHA256 de: inventário (`01_INVENTARIO_CRITERIOS.csv`), `05_CASOS_E_RUBRICAS.md`, `10_PESOS_IGUAIS_1_0_0.json`, `02_PROTOCOLO_E_METRICA.md`, a especificação Markdown usada, o prompt, e a árvore do produto (`git rev-parse HEAD:site`). Para uma rodada formal usar `04_AGENTES_E_SCRIPTS/congelar_baseline.py` (descrito no protocolo §6; ele **recusa** congelar enquanto aprovações reais faltarem) e **não** sobrescrever arquivos existentes. PowerShell: `Get-FileHash -Algorithm SHA256 <arquivo>`.

## 5. Critério de aprovação (conjunto)
Aprovado só se **todos**: C ≥ 95% (≥ 63/66), exatos; nenhum dos 13 críticos com 0 (e GLB-09/10 confirmados); medição íntegra; avaliação independente; homologação humana registrada. Caso contrário: "não atingiu a meta interna", mesmo com C ≥ 85%.

## 6. Bloqueios atuais
P-04 (66 e pesos sem aprovação), P-05/P-06 (humano, leitor de tela, zoom real), P-10 (ferramentas fora do repositório), P-15 (sem avaliador independente), P-16 (sem rodada de geração). Detalhes: [PENDENCIAS](../decisoes/PENDENCIAS.md).
