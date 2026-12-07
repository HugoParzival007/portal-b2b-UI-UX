# Frontend do Portal B2B (projeto-final/public) servido por Nginx na porta 80. Ver GUIA-DEPLOY-FRONTEND.md da Infra.
FROM nginx:1.30-alpine
# Atualiza pacotes do Alpine para o Trivy do workflow passar com 0 CRITICAL (RNF-26).
RUN apk upgrade --no-cache
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY projeto-final/public/ /usr/share/nginx/html/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
