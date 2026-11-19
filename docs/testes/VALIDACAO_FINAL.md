# Validação final (2026-11-19)

Ambiente: Windows 11 Pro 10.0.26300, Node v26.13.1, Chrome 158.0.8127.37, Playwright 1.62.1, axe-core 4.12.1. Os testes do `site/` são auxiliares do desenvolvimento: **não** são os 66 critérios acadêmicos nem geram nota.

| Verificação | Comando | Resultado |
|---|---|---|
| Sintaxe do site | `cd site; npm run check` | PASSOU |
| Unitários (domínio, perfis, rotas) | `npm test` | PASSOU 42/42 |
| Regressão de navegador (axe, foco, Tab, layout) | `npm run e2e:regressao` (servidor em 4178) | PASSOU 94/94, 0 erros de runtime |
| Perfis (troca e entrada) | `npm run e2e:perfis` | PASSOU 20/20, 0 erros de console |
| Avaliador de navegador | `npm run e2e:avaliador` | PASSOU 29/29 grupos |
| Servidor do site inicia | `npm start` + `GET /dashboard` | PASSOU (HTTP 200) |
| Validador da especificação | `python entrega-academica/EDI_Portal_B2B_UX_Entrega/04_AGENTES_E_SCRIPTS/validar_especificacao.py` | PASSOU 74/74 (inclui links relativos dos READMEs) |
| Hashes R5: insumos | `CONGELAMENTO.json` | PASSOU 14/14 |
| Hashes R5: produto | `MANIFESTO_PRODUTO.json` | PASSOU 23/23 |
| Hashes R5: avaliação pré-homologação | `avaliacao/MANIFESTO_AVALIACAO.json` | PASSOU 868/868 |
| PPTX da apresentação | `validate.py` da ferramenta de slides | PASSOU |
| Protótipo da raiz (`npm test`) | — | NÃO EXECUTADO (falha conhecida no Windows: P-13/P-14) |
| Leitor de tela automatizado | — | NÃO EXECUTADO (NVDA ausente; GLB-08 foi homologado por pessoas) |

Nenhuma alteração foi feita no código do `site/` nesta etapa: os testes passaram sem defeito novo. O produto da R5 não foi modificado (hash 23/23).
