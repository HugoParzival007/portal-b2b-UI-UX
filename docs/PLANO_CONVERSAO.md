# Plano de conversão fiel - 26/10/2026

Fonte exclusiva: referencias/prototipo-original.html, SHA256 b46715dc4af8c6219ff2a69fe0dc93181c209515d45f47b052e22bf35f597488.

- Preservar bytes do HTML original; extrair um bloco CSS e um bloco JavaScript sem alterar conteúdo.
- Substituir somente referências de carregamento no index. Executar JavaScript original como script clássico via asset URL do Vite, após DOM existente, preservando handlers e bindings globais.
- Fixar Vite compatível e dependências de teste no lockfile. Executar instalação, npm run build, dev e preview.
- Comparar nove vistas internas e interações reais em Chromium, nas mesmas dimensões e estado. Guardar capturas, diferenças de pixels, DOM, console, assets e resultados; testar reload em /.
- Revisão read-only delimitada da fidelidade após implementação; parent único escritor.
- Documentar limitações do original separadamente, sem adotar contratos ou métricas do frontend acadêmico anterior.
- Preparar README, registro, hashes e ZIP. Publicar somente com destino inequívoco GitHub/Vercel e acesso disponível. Não criar destinos, licença ou credenciais por suposição.
