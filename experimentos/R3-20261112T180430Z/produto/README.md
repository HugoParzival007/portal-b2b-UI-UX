# Portal B2B UX — R3 (candidata, NÃO homologada)

Derivada byte a byte do produto R2 (`../../R2-20261026T193414Z/produto/`), preservado intacto. Mesmas 7 telas NAV-01, mesmos dados demonstrativos, mesmas regras de domínio (`domain.mjs` e `fixtures.json` inalterados). Sem backend, sem dependências de produção, sem persistência. Não é o protótipo de nove vistas de `src/`.

## Executar

Node.js 22+. Neste diretório:

```powershell
$env:PORT = '4279'; node server.mjs   # porta padrão 4178
```

Abra `http://127.0.0.1:4279/dashboard`. Rotas, perfis e controles de demonstração: iguais à R2 (ver README da R2).

## Mudanças da R3 sobre a R2 (somente `app.js`, `styles.css`, `index.html`)

| Área | Mudança |
|---|---|
| Foco | `render()`/`renderContent()` devolvem o foco ao mesmo controle (ou a `main`) quando o elemento focado é recriado (retorno após fechar modal/drawer com sucesso, paginação, perfil, controles de demonstração, reset). |
| Foco | Troca de tela e aceite de perfil levam o foco ao `h1`; etapas do wizard focam o `h2` (agora com `tabindex="-1"`); publicação de demanda foca o título; cotação enviada foca a confirmação; falha de envio foca "Tentar novamente". |
| Teclado | Menu lateral fechado (≤1000 px) deixa de entrar na ordem de Tab (`visibility:hidden`). |
| Semântica | Aviso de demonstração vira região nomeada (`section[aria-label]`); `aria-label` do seletor de perfil removido (o `label` visível dá o nome); `aria-label` do botão da carga acompanha o texto visível ("Selecionada"/"Cotar"). |
| Reflow | Fluxo de 3–5 etapas empilha em ≤480 px (em 320 px os títulos de Pedido transbordavam/sobrepunham). |
| UX | "Destaque ilustrativo" fica no bloco do preço da proposta. |
| Rótulos | Interface e título indicam "R3 (candidata)". |

## Testar

```powershell
node --check app.js; node --check domain.mjs; node --check server.mjs
node --test tests/domain.test.mjs            # 37 testes de domínio herdados
node ../testes/r3-regressao.mjs --base http://127.0.0.1:4279 --out resultado.json --shots capturas
```

`../testes/r3-regressao.mjs` usa Playwright e axe-core locais (variáveis `PLAYWRIGHT_MODULE_PATH`, `AXE_PATH`, `BROWSER_EXECUTABLE`; nada é copiado para o repositório) e só aceita rede em loopback. Resultados e limitações: `../avaliacao/`.

## Limites

Testes automatizados (incluindo axe) não comprovam conformidade WCAG nem substituem a homologação humana exigida na rubrica. Zoom de 200%/400% foi emulado por viewport reduzido + `deviceScaleFactor`, não pelo recurso de zoom do navegador. Nenhuma nota R3 foi atribuída.
