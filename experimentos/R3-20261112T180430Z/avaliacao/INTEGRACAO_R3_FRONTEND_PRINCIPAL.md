# Diferenças R3 × frontend principal e plano de integração posterior

Nada foi integrado nesta rodada. Vercel, `src/`, `index.html` da raiz, `tests/fidelity.mjs` e `docs/` ficaram intactos.

## Diferenças verificadas

| Aspecto | R3 (`experimentos/R3-…/produto`) | Frontend principal (`src/`, raiz) |
|---|---|---|
| Origem | Produto novo da R2 (7 telas NAV-01), regras e fixtures congeladas | Conversão fiel do protótipo HTML (hash em `docs/PLANO_CONVERSAO.md`), 9 vistas, 0 pixels de diferença |
| Build | Sem build, ES modules servidos por `server.mjs` | Vite 8.3.5 (`npm run build`) |
| Rotas | 7 caminhos reais (`/dashboard`, `/negociacoes/NG-2048`, …) com reload | Vistas internas por estado; reload em `/` |
| Modais | `<dialog>` nativo, foco inicial/retorno, confirmação de descarte | `div.modalbg` com `onclick`; sem `dialog`, sem gestão de foco (`src/main.js`, `index.html`) |
| Rótulos | `label`/`aria-describedby`/erro por campo, live regions | Campos com `label` envolvente; sem anúncio de erro nem live regions identificadas |
| Domínio | `domain.mjs` (centavos/BigInt, validações), 37 testes + 94 checks | Dados do protótipo; regras do protótipo |
| Testes | `testes/r3-regressao.mjs`, suite R2 (29 grupos) | `tests/fidelity.mjs`: comparação visual/DOM contra o protótipo original |
| Responsivo | Menu off-canvas sem foco quando fechado; reflow 320 px | Layout idêntico ao protótipo (não auditado em 320 px/zoom nesta rodada) |

Não foi auditado o frontend principal com axe nem teclado nesta rodada; a tabela acima vem de leitura de código e de `docs/`.

## Plano (decisão humana antes de executar)

1. **Decidir o alvo**: (a) publicar a R3 como entrega acadêmica separada (nova rota/projeto Vercel) ou (b) portar melhorias para `src/`. Recomendo (a) primeiro: a homologação humana vale para a R3 como está.
2. **Homologar a R3** com o checklist e só então congelar (tag/manifesto SHA-256 de `produto/`). Qualquer alteração depois invalida as notas.
3. **Se (b)**: portar em commits pequenos, na ordem de menor risco: (i) `visibility:hidden` do menu fechado; (ii) rótulos/`aria-label` e landmark da faixa de demonstração; (iii) foco de retorno após modal e título após troca de vista; (iv) fluxo empilhado ≤480 px; (v) `dialog` nativo no lugar de `.modalbg` (maior diff, exige novo baseline visual).
4. **Preservar fidelidade**: manter `referencias/prototipo-original.html` e o hash; antes de cada passo de (b), rodar `npm test` (`tests/fidelity.mjs`). Mudanças de foco/ARIA não alteram pixels; as de layout ≤480 px e `dialog` sim — registrar como desvio intencional, com captura antes/depois, sem regravar baselines históricas.
5. **Reaproveitar testes**: copiar `r3-regressao.mjs` para `tests/` do frontend principal adaptando seletores; manter `tests/fidelity.mjs` separado.
6. **Sem deploy** até autorização explícita e destino inequívoco.
