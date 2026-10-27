# Registro de conversão e validação - versão 1.0.0

Data: 26/10/2026. Grupo UX: Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

## Fonte exclusiva e preservação

Fonte encontrada: C:/Portal_B2B/Portal_B2B_UX_Pacote_Atualizado/EDI_Portal_B2B_UX_Entrega/07_IMPLEMENTACAO_E_EVIDENCIAS/PROTOTIPO_ANTERIOR_PRESERVADO.html.

Tamanho: 32.837 bytes. SHA256: b46715dc4af8c6219ff2a69fe0dc93181c209515d45f47b052e22bf35f597488.

O nome alternativo com (1) não foi encontrado. A cópia referencias/prototipo-original.html preserva todos os bytes. O arquivo de origem não foi modificado. AGENTS fornecido na conversa aplicado; não havia AGENTS local aplicável encontrado no novo diretório. O AGENTS existente em 05_REFERENCIAS_ANTERIORES pertence à referência histórica.

## Alterações necessárias à extração

Um bloco style foi extraído para src/styles.css, sem qualquer alteração no conteúdo. Um bloco script foi extraído para src/main.js, também sem alteração no conteúdo. ORIGEM.json contém os hashes separados. O restante de index.html é idêntico ao HTML fornecido, exceto pela substituição desses dois blocos por referências.

src/bootstrap.js importa a URL do JavaScript como asset Vite e acrescenta um elemento script clássico com async=false depois do DOM. Dessa forma, as 23 funções originais e os bindings lexicais globais, inclusive state, continuam resolvidos por onclick/onsubmit. O conteúdo do asset main-*.js de dist foi conferido e é idêntico ao bloco original.

A inicialização agora aguarda o carregamento HTTP do asset separado. Os testes aguardam #content h1, e não apenas DOMContentLoaded. Não havia no original listeners de DOMContentLoaded/load, document.write, currentScript ou dependências entre múltiplos scripts.

Nenhuma mudança em regra, texto, valor mockado, ícone, fonte, espaçamento, dimensão, estilo inline, persistência ou vista foi necessária. Não há iframe, captura de tela como interface ou biblioteca de UI. O DOM interativo permanece real.

## Estrutura e decisões de publicação

Vite 8.3.5 fixado, Node executado 24.13.1; package-lock.json v3 inclui versões transitivas/integridade. Instalação real e reinstalação npm ci foram executadas com scripts de instalação desativados, seguidas de build real. O build foi validado no preview do próprio projeto.

Não foi necessário vite.config.js. A importação ?url&no-inline preserva o JavaScript como asset externo clássico. Também não foi necessário vercel.json: navigate() apenas muda state.page e renderiza DOM; não há hash, History API ou rota HTTP por vista. Acesso direto e reload aplicáveis são em /. Recarregar limpa os registros e retorna à visão geral, como na fonte.

Vercel: Framework Vite, npm run build, saída dist, instalação npm ci. Sem variáveis obrigatórias, backend ou serviços externos. Fontes web, imagens externas e pacotes de ícones não existiam no HTML; SVGs e símbolos Unicode continuam embutidos. A fonte Inter é uma preferência da pilha CSS, sem download de arquivo de fonte.

## Execuções observadas

- npm install --ignore-scripts --no-audit --no-fund --fetch-retries=0 --fetch-timeout=20000: 18 pacotes instalados.
- npm run build: executado, retorno 0; gerou index.html, CSS e dois arquivos JS em dist.
- npm test: executou os scripts reais npm run dev e npm run preview em portas locais livres e Chromium 151.0.7922.34.
- npm ci --ignore-scripts --no-audit --no-fund --fetch-retries=0 --fetch-timeout=20000: reinstalação real pelo lock; build posterior também passou.
- Primeiro teste interrompeu por seletor ambíguo entre formulário ativo e modal fechado; o teste foi restringido a #content.
- Segundo teste demonstrou submit implícito de Salvar rascunho no original; o oráculo foi corrigido para preservar a fonte, sem editar produto.
- Terceiro teste escolhia a segunda das duas propostas não selecionadas, mas esperava a primeira; seletor corrigido no teste.
- Quarta execução completa passou: evidencias/2026-10-26T13-04-46-721Z/RESULTADO.json.

Tentativas anteriores foram preservadas. Não houve mudança no código de produto durante esses ajustes do teste.

## Fidelidade comprovada neste recorte

Mesmo Chromium, locale pt-BR, America/Sao_Paulo, relógio estabilizado e estado equivalente. Três resoluções: 1440×900, 768×1024 e 390×844. Nove vistas: home, produtos, fornecimentos, demandas, negociações, pedidos, fretes, rastreamento e empresas. Há oito botões no menu; rastreamento é acessado pelas vistas de pedido/fretes.

**74 comparações visuais**, original contra dev e preview, com **zero pixels RGBA diferentes**. As 27 combinações de vista/resolução fazem parte desse total, além dos estados interativos capturados. **114 comparações de DOM/estado idênticas**. Capturas, logs e JSON completos estão na pasta da execução e no ZIP separado de evidências.

Interações: publicação e validação nativa de fornecimento; editar demonstrativo; cancelamento e fundo de modal; alternância de demanda; rascunho/submit herdado; demanda inválida/válida; escolha de proposta; contraproposta e confirmação; avisos de download/contato; navegação pedido/rastreamento; ocorrência demonstrativa; seleção de carga e cotação inválida/válida com reset; cadastro demonstrativo de produto; sete buscas por palavra-chave e busca sem correspondência; reload com estado limpo.

Zero pageerror/erros de console e zero assets HTTP com falha nas capturas registradas. Favicon implícito do navegador é desconsiderado; o original não fornece favicon. Não houve solicitações de assets externos. Nenhum storage foi criado: localStorage/sessionStorage permaneceram vazios em contextos novos.

Revisão independente read-only: zero defeitos introduzidos identificados; fonte, CSS/JS, duas substituições do index, asset em dist, bootstrap, package e lock conferidos. O revisor alertou corretamente sobre esperar render antes de comparar e confirmou os defeitos herdados de botões sem type. Não executou navegador e não representa QA humano.

Inspeção visual do parent em capturas representativas complementa a comparação automática; não constitui certificação WCAG, homologação humana ou teste exaustivo de todo estado possível.

## Limitações do original preservadas

- Salvar rascunho é button sem type dentro do formulário. Com valores válidos, também submete e registra a demanda, volta a home e substitui o toast inicial.
- Cancelar do modal de fornecimento também é button sem type. Com defaults válidos, pode fechar e publicar a oferta. O clique no fundo apenas fecha.
- Alterar demanda única/recorrente chama render e recria valores padrão, perdendo edições anteriores.
- Busca global apenas roteia palavras-chave; não filtra linhas de tabelas. As tabelas não tinham filtros adicionais.
- Cadastro de produto, edição, contraproposta, download, contato e ocorrência são avisos demonstrativos. Não foi presumido que realizem operações reais.
- KPIs, prazo de negociação, histórico de pedido e tracking são mockados/estáticos. Selecionar fornecedor navega para pedido ilustrativo preexistente.
- Opções clicáveis, modal e responsividade mantêm as limitações de acessibilidade do original; não foram aplicados reparos do outro frontend.

Esses comportamentos não impedem a execução equivalente em Vite/Vercel. Corrigi-los exigiria outra autorização por alterar a referência que o usuário pediu para preservar.

## Divergências da documentação acadêmica

A implementação acadêmica anterior usa sete telas e contratos corrigidos; esta fonte possui nove vistas e sua própria lógica. Por exemplo, mantém o rótulo Melhor custo-benefício e ações demonstrativas mais simples. As avaliações 66/ponderada anteriores não foram atribuídas à conversão. A versão da conversão é 1.0.0 e possui as evidências próprias descritas aqui.

## GitHub e Vercel

Não existia checkout Git na raiz de trabalho e o novo diretório não recebeu init/commit/remote/push. A integração GitHub confirmou autenticação disponível, mas falta o identificador owner/repo de destino; não houve tentativa de escolher repositório por suposição.

Nenhum .vercel/project.json, CLI Vercel ou conector de deploy estava disponível. Faltam projeto/equipe de destino e acesso autenticado de publicação. Projeto pronto para importação, mas **deploy pendente e nenhuma URL publicada obtida**. Nenhuma licença foi adicionada.

## Referências técnicas

Documentação oficial consultada, seguindo a leitura de agent-reach para obtenção de fontes: https://vite.dev/guide/assets.html e https://vercel.com/docs/frameworks/frontend/vite. A rota nativa de navegação existente determinou a ausência de rewrite.

Skills subagent-orchestration e caveman aplicadas. token-economy e context-mode não localizadas; aplicadas busca, leituras direcionadas e extração compacta como equivalentes possíveis. Memória específica deste projeto não localizada; nenhuma decisão de FULL/MINI/Eonix transportada. Parent foi único implementador.
