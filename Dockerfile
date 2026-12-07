# Frontend do Portal B2B (projeto-final) servido pelo server.js na porta 80. Ver GUIA-DEPLOY-FRONTEND.md da Infra.
# Node em vez de Nginx: o server.js faz o login real (proxy do Identity-Service, sessão em cookie cifrado).
# Variáveis de execução (Infra): AUTH_MODE=identity e SESSION_SECRET (o mesmo valor em app1 e app2). Sem elas, modo demo.
FROM node:22-alpine
# Atualiza pacotes do Alpine para o Trivy do workflow passar com 0 CRITICAL (RNF-26).
# O app não tem dependências: sem npm/npx na imagem, sem as vulnerabilidades deles.
RUN apk upgrade --no-cache && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
ENV NODE_ENV=production HOST=0.0.0.0 PORT=80
WORKDIR /app
COPY projeto-final/package.json projeto-final/server.js projeto-final/auth-proxy.mjs ./
COPY projeto-final/public/ ./public/
# Docker 20.10+ libera portas < 1024 para usuário sem root dentro do container.
USER node
EXPOSE 80
CMD ["node", "server.js"]
