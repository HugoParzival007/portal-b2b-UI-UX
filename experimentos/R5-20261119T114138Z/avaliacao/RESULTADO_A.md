# R5 — planilha A (avaliação automatizada da geração), 2026-11-19

**Não é o resultado final.** Oito critérios exigem homologação humana e estão `NAO_COMPROVADO` (nota 0) até Hugo e Eduardo registrarem. Conformidade oficial só na planilha C.

## Números
- Σ notas = **57 / 66** → C provisório = 100 × 57 / 66 = **86,36%** (comparação exata).
- 57 critérios com nota 1; 0 com 0,5; 9 com 0.
- Os 9 zeros: 8 `PENDENTE_HUMANO` (UX-GLB-08, **UX-GLB-09 crítico**, **UX-GLB-10 crítico**, UX-GLB-11, UX-DASH-01, UX-DASH-03, UX-NEG-03, UX-RAS-06) + **UX-RAS-07** (A FALHOU: avisos duplicados ao revisitar o rastreamento, defeito D1 do gerador).
- Nenhum crítico com 0 por falha; os dois críticos com 0 estão só pendentes de humano.

## O que decide a meta de 95% (63/66)
| Cenário após homologação | Σ | C |
|---|---|---|
| Os 8 humanos passam | 65 | 98,48% |
| 6 passam (GLB-09 e GLB-10 entre eles) | 63 | 95,45% |
| 5 passam | 62 | 93,94% (abaixo) |
GLB-09 e GLB-10 precisam passar (críticos). Isto é projeção, não resultado.

## Pontos para revisão humana (decisões que os avaliadores deixaram abertas)
- **UX-RAS-07:** o subagente classificou o aviso duplicado na revisita como falha do aceite A. Se a dupla julgar que é falha do subaceite B, a nota passa a 0,5. Decidir pela leitura do inventário, não pelo resultado desejado.
- **UX-GLB-10 e D2:** axe sem violações A/AA. Conferência do parent: `evidencias/UX-GLB-10/foco_data_saida.txt` registra `frt-dt` com `outline: solid 3px` e `focus: true`, a captura `foco_data_fretes.png` mostra o contorno, e a CSS do produto aplica `input:focus { outline: 3px solid }`. D2 (relatado pelo gerador) é **provável falso negativo** do instrumento dele, não falha comprovada do núcleo A. Não foi convertido em PASSOU: GLB-10 é crítico e humano; confirmar à mão com Tab em `/demandas/nova` e `/fretes/solicitacoes`.
- **Soma RAS:** o subagente relatou 5/8, mas o CSV soma 6/8 (só RAS-06 pendente e RAS-07 falho; RAS-08 rodou completo e passou). Vale o CSV.
- Roteiro humano: [ROTEIRO_HOMOLOGACAO_R5.md](ROTEIRO_HOMOLOGACAO_R5.md).
- **UX-GLB-02:** passou, mas ações indisponíveis do dashboard empilham até 8 diálogos depois de várias renderizações (D1).
- **UX-GLB-07:** com lista vazia, o título ainda mostra "Propostas recebidas (3)".
- **UX-NEG-03:** etiqueta "Destaque ilustrativo" quebrada em 5 linhas e valor "R$ / 2.450.000,00" quebrado a 1440 px.
- **Toasts** de sucesso não somem sozinhos e cobrem botões (FRT-07, FOR-08), observado sem efeito na nota.

## Método
Cinco subagentes novos (sessões sem histórico, mesmo modelo `claude-opus-5-5`), um por bloco, com o brief `instrumentos/BRIEF_AVALIADOR.md`, scripts Playwright próprios em `instrumentos/<BLOCO>/` e evidências em `evidencias/<ID>/`. Navegador: Chrome do sistema. Os blocos GLOBAL, DASH_FOR e DEM_NEG foram interrompidos por limite de API e retomados do ponto em que pararam. Consolidação conferida por script: 66 IDs, nota coerente com A/B em todos, regra humana respeitada, todas as evidências citadas existem.

## Limitações
- Avaliadores são o mesmo modelo do gerador e da redação da v1.2: independência **parcial**.
- Viewports: a maioria dos blocos testou só 1440×900; GLOBAL cobriu 320 px e zoom 200% emulado.
- Testes dos subagentes são instrumentos novos, escritos depois da geração e com acesso ao código-fonte do produto (permitido pelo brief); não foram revisados por humano.
