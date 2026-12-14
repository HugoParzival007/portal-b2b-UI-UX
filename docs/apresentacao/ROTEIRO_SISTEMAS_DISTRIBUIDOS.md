# Roteiro Solo — Apresentação Final de Sistemas Distribuídos

**Apresentador:** Eduardo Souza Andrade  
**Slides:** [APRESENTACAO_FINAL_SISTEMAS_DISTRIBUIDOS.pptx](APRESENTACAO_FINAL_SISTEMAS_DISTRIBUIDOS.pptx) (11 slides)  
**Ambiente em produção:** https://portal-b2b.printf-pedro.com.br  
**Tempo total estimado:** ~11 min de fala + demonstração ao vivo

---

## Visão geral dos 11 slides

| Slide | Tema | Tempo |
|---|---|---|
| 1 | Capa: Portal B2B Distribuído (Frontend, BFF e Integração Total na AWS) | 0:45 |
| 2 | Arquitetura Global: Topologia na AWS (1 Portal × 9 Microsserviços) | 1:15 |
| 3 | Engenharia do BFF: Sessão Stateless AES-256-GCM e Refresh | 1:00 |
| 4 | Identidade & RBAC: 1º Acesso, Multi-Escopo e Visibilidade | 1:00 |
| 5 | Segurança & Hardening: Barreira Pré-Login e Contratos do Proxy | 1:00 |
| 6 | Fluxo Integrado · Etapa 1: Produtos, Fornecimentos e Demandas | 1:00 |
| 7 | Fluxo Integrado · Etapa 2: Mercado e Negociação em Tempo Real | 1:00 |
| 8 | Fluxo Integrado · Etapa 3: Pedidos, Cotação de Frete e Rastreamento | 1:00 |
| 9 | Resiliência & Observabilidade: Idempotência, RFC 7807, Isolamento e Relógio | 0:50 |
| 10 | Qualidade & Demo ao Vivo (63 Testes Nativos + Fluxo na AWS) | 1:30 + Demo |
| 11 | Conclusão e Encerramento | 0:45 |

---

## Roteiro de fala (Slide a Slide)

### Slide 1 — Capa (0:45)
> Olá professor, olá colegas. Eu sou o Eduardo e, junto com o Hugo, desenvolvemos o Frontend, UX/UI e a camada BFF (`projeto-final/`) do Portal B2B Distribuído.  
> Hoje vou apresentar como o portal funciona em produção na AWS, atuando como ponto único de convergência dos 9 microsserviços desenvolvidos pelas equipes da turma — operando 100% com dados reais, sessão criptografada server-side e zero dependências externas.

### Slide 2 — Arquitetura Global (1:15)
> Começando pela arquitetura em produção em `portal-b2b.printf-pedro.com.br`.  
> Os microsserviços exigem `Authorization: Bearer` e não leem cookies. Se a SPA chamasse `/api/v1/*` direto, o JWT precisaria ficar em `localStorage`, vulnerável a XSS.  
> Com o nosso BFF no container `frontends` atrás do AWS ALB e Nginx, o navegador envia apenas um cookie `HttpOnly` para `/api/<modulo>/*`, e o `auth-proxy.mjs` decifra a sessão, injeta o Bearer JWT, filtra query params e conversa com os 9 microsserviços — apoiado por eventos Kafka no backend.

### Slide 3 — Engenharia do BFF (1:00)
> Uma decisão central de Sistemas Distribuídos foi manter o BFF 100% stateless. Se guardássemos sessão em memória local, o balanceamento entre réplicas `app1` e `app2` no ALB quebraria a sessão.  
> Selamos os tokens no próprio cookie com AES-256-GCM nativo do Node (`node:crypto`). Se 1 bit do cookie for alterado, a `AuthTag` invalida na hora. E quando o JWT expira após 15 minutos, o proxy renova no Identity via `refresh` e repete a requisição de forma transparente. Em produção, se `SESSION_SECRET` não estiver definido, o servidor falha fechado (`500 ERR-CONFIG`).

### Slide 4 — Identidade & RBAC (1:00)
> Na integração com o Identity-Service resolvemos três fluxos essenciais: primeiro, a troca de senha temporária obrigatória no primeiro acesso ao receber `403 ERR-AUTH-011`.  
> Segundo, empresas B2B frequentemente compram insumos e vendem produtos: criamos um drawer no perfil que permite trocar de escopo via `POST /api/auth/context` sem fazer login de novo, limpando caches do tenant anterior.  
> Terceiro, aplicamos filtragem RBAC no menu lateral e nas rotas para que cada perfil veja apenas os módulos permitidos ao seu papel.

### Slide 5 — Segurança & Hardening (1:00)
> A partir da auditoria de segurança na AWS, fechamos a allowlist pré-autenticação no `server.js`. Sem cookie de sessão válido, os 8 módulos JavaScript internos retornam `401` e `/api/auth/mode` não expõe quais microsserviços estão ativos.  
> No BFF (`auth-proxy.mjs`), não há proxy aberto `/api/v1/*`: cada rota tem expressão regular própria de caminho, método e whitelist exata de query parameters, além de timeout de 10 segundos e streaming sanitizado para documentos PDF.

### Slide 6 — Fluxo Integrado · Etapa 1 (1:00)
> Entrando no fluxo funcional integrado: começamos pelo catálogo real de Produtos com CRUD completo e tratamento do erro `409 PRODUTO_COM_MOVIMENTACAO` quando o item já tem movimentação.  
> Em Fornecimentos, alinhamos as validações em `logic.js` para inteiros de 32 bits sem casas decimais e tratamos o erro `422 EMPRESA_SEM_ENDERECO` quando a empresa ainda não possui endereço principal.  
> Do lado do Comprador, a publicação de Demandas únicas ou recorrentes alimenta os indicadores reais do Dashboard e dispara eventos `demanda_criada` no Kafka.

### Slide 7 — Fluxo Integrado · Etapa 2 (1:00)
> Em Mercado e Negociação aparecem os desafios clássicos de Sistemas Distribuídos. Na vitrine, o Comprador cruza sua demanda com as ofertas reais e pode fazer compra imediata ou abrir negociação; já o Fornecedor pode aderir a lotes de sugestão de leilão.  
> Como a criação da negociação ocorre via evento Kafka, tratamos a consistência eventual fazendo retry curto no `404` transitório. E durante a disputa, fazemos polling a cada 5 segundos atualizando apenas os trechos necessários do DOM sem perder o foco do input.

### Slide 8 — Fluxo Integrado · Etapa 3 (1:00)
> Concluída a venda na negociação, o Pedido é consolidado. O Comprador informa cidade e UF de destino via `PUT /destino`, acionando a Logística por evento.  
> A Transportadora cadastra sua frota e envia cotações de valor e prazo para a carga. O Comprador escolhe a melhor proposta (ou aciona a escolha automática) e acompanha a entrega no mapa Leaflet, com download seguro de CT-e e Nota Fiscal em PDF via stream do BFF e notificações no sino.

### Slide 9 — Resiliência & Observabilidade (0:50)
> Para lidar com falhas parciais em ambiente distribuído aplicamos quatro padrões: `Idempotency-Key` preservada em retries para nunca duplicar lances, destinos ou fretes; propagação e exibição do `X-Correlation-Id` dos erros RFC 7807 para busca direta no AWS CloudWatch; isolamento de falhas por card no Dashboard (`Promise.all`); e cálculo de offset pelo relógio remoto do servidor em todos os cronômetros, evitando problemas de clock skew.

### Slide 10 — Qualidade & Demo ao Vivo (1:30 + Demo)
> Toda a camada BFF e as regras de validação são verificadas por 63 testes automatizados nativos em menos de 600 ms (`node --test test/*.test.mjs`), incluindo uma varredura estática anti-mock.  
> Agora vou alternar para o navegador em `portal-b2b.printf-pedro.com.br` e executar o fluxo real completo:
> 1. **Barreira & Login:** acessar `/dashboard` sem sessão (`302 → /login`), autenticar e mostrar o cookie `HttpOnly`.
> 2. **Escopo Fornecedor:** cadastrar Produto no catálogo e publicar Fornecimento com estoque e preço.
> 3. **Troca de Escopo:** abrir o drawer do perfil → Trocar escopo → Comprador sem novo login.
> 4. **Demanda & Mercado:** publicar Nova Demanda → Vitrine (oferta Apta) → Compra Imediata / Negociação.
> 5. **Pedido & Logística:** informar Destino no Pedido → comparar Cotações e abrir Rastreamento no Mapa.

### Slide 11 — Conclusão (0:45)
> Para concluir: integrar um único portal a 9 microsserviços construídos por equipes autônomas nos ensinou na prática os desafios reais de Sistemas Distribuídos — desde proxy reverso HTTPS no ALB/Nginx e sessão stateless entre réplicas até consistência eventual via Kafka e idempotência.  
> Entregamos um portal leve, seguro por padrão, sem dependências externas e 100% integrado às APIs reais. Muito obrigado, professor! Estou à disposição para perguntas.
