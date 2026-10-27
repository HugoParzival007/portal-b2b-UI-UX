# Portal B2B - protótipo original em Vite

Autores do grupo UX: **Hugo Guilherme Vaz Mesquita** e **Eduardo Souza Andrade**.

Projeto HTML, CSS e JavaScript com Vite, preparado para GitHub e Vercel. Dados fictícios e estado somente em memória. Sem backend, login real, banco, APIs de negócio, cookies ou persistência adicionada.

## Fonte preservada

O arquivo original está em [referencias/prototipo-original.html](referencias/prototipo-original.html), preservado byte a byte.

SHA256: `b46715dc4af8c6219ff2a69fe0dc93181c209515d45f47b052e22bf35f597488`.

Esta conversão parte exclusivamente desse HTML aprovado visualmente. Não usa a implementação acadêmica 1.2.5 como interface nem transfere suas notas de conformidade. O registro da conversão e suas evidências estão em [docs/CONVERSAO_E_VALIDACAO.md](docs/CONVERSAO_E_VALIDACAO.md).

## Pré-requisitos e comandos

Node compatível com `^20.19.0 || >=22.12.0`, npm e, para os testes visuais, Chromium do Playwright. Ambiente de execução registrado: Node 24.13.1 e Vite 8.3.5. Dependências diretas têm versões fixadas no package.json; o lockfile inclui versões transitivas e integridade.

```powershell
npm ci
npm run dev
```

O endereço local é exibido pelo Vite. Para produzir e testar os arquivos de publicação:

```powershell
npm run build
npm run preview
```

O build gera `dist/`. Publique esse diretório pela integração Vite da Vercel. O HTML de referência pode continuar sendo aberto diretamente; o projeto convertido usa servidor Vite ou HTTP para carregar os arquivos separados.

## Testes comparativos

```powershell
npx playwright install chromium
npm run build
npm test
```

O teste inicia os scripts reais dev/preview em portas locais livres e abre original, dev e dist no mesmo Chromium, com viewport, idioma, relógio e estado equivalentes. Compara nove vistas, três resoluções, DOM/estado, pixels, formulários, feedback e recarregamento. Somente encerra processos de teste que iniciou. Capturas e JSON são gravados em nova pasta `evidencias/`, ignorada pelo Git. Os resultados observados estão documentados no registro; o teste não certifica WCAG, QA humano ou conformidade acadêmica.

Se necessário, `B2B_CHROMIUM_EXECUTABLE` pode indicar um Chromium já disponível. Nenhum caminho pessoal de executável está fixado nos testes.

## Estrutura e compatibilidade

- `index.html`: markup original; somente os blocos CSS/JS foram substituídos por referências.
- `src/styles.css`: bloco CSS original, sem reescrita.
- `src/main.js`: bloco JavaScript original, sem reescrita.
- `src/bootstrap.js`: importa a URL do asset e carrega main.js como script clássico após o DOM.
- `referencias/`: HTML original e hashes de origem.
- `tests/fidelity.mjs`: comparações reais de fidelidade.

O JavaScript do protótipo mantém funções e bindings globais utilizados por onclick/onsubmit; não foi convertido em módulo. Apenas o bootstrap usa o módulo exigido pelo pipeline Vite. Há SVGs e símbolos Unicode embutidos; o original não referencia imagens, fontes web ou bibliotecas externas. A fonte Inter continua na mesma pilha CSS, com os mesmos fallbacks do sistema; nenhum arquivo de fonte foi acrescentado.

## Navegação e escopo real

Nove vistas renderizadas: visão geral, produtos, fornecimentos, demanda, negociação, pedido, fretes, rastreamento e empresas. O menu contém oito entradas; rastreamento é acessível por pedido/fretes.

A navegação troca estado JavaScript e DOM, sem hash ou History API. A URL continua em `/`; recarregar retorna à visão geral e limpa dados. Por isso não há `vercel.json`, rewrite de SPA ou rotas HTTP artificiais por vista.

O protótipo inclui ações demonstrativas e limitações preservadas, descritas no registro. Não se afirma que suas telas sejam fluxos produtivos completos.

## GitHub

Fontes e lockfile estão prontos para um repositório. `.gitignore` exclui node_modules, dist, .vercel, evidências locais e arquivos sensíveis comuns. Não foi adicionada licença.

Não há checkout ou remote Git configurado neste projeto. A integração GitHub disponível foi consultada somente para confirmar acesso autenticado; nenhum repositório de destino foi informado. Nenhum repositório, commit, branch ou push foi criado.

## Vercel

Importe o repositório correto com:

| Campo | Valor |
|---|---|
| Framework preset | Vite |
| Root Directory | A pasta raiz deste projeto no repositório |
| Build Command | npm run build |
| Output Directory | dist |
| Install Command | npm ci |

Sem variáveis de ambiente obrigatórias. Nenhum projeto Vercel ou destino de publicação foi vinculado; CLI Vercel e conector autenticado de deploy não estavam disponíveis nesta execução. **Publicação pendente; nenhuma URL foi obtida.**

Referências oficiais consultadas em 26/10/2026: [assets e importação por URL no Vite](https://vite.dev/guide/assets.html), [Vite na Vercel](https://vercel.com/docs/frameworks/frontend/vite). A documentação acadêmica anterior contextualiza o projeto, mas não altera esta referência visual.
