# Arquitetura do Portal B2B distribuído e fronteira do UX/UI

Fonte: diagrama "Arquitetura do Portal B2B Distribuído — Microsserviços + Kafka (event-driven)". Dois arquivos PDF o contêm: [Portal_B2B_Arquitetura_Original.pdf](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/05_REFERENCIAS_ANTERIORES/Portal_B2B_Arquitetura_Original.pdf) (no repositório) e `Arquitetura Portal B2B.pdf` (enviado em 2026-11-12). Bytes diferentes, **imagem idêntica** (verificado). Autoria do professor: informada pelo responsável, não confirmada por documento (NÃO VERIFICADO).

## O que o diagrama mostra
- Clientes: Compradores, Fornecedores, Transportadoras, **Admins** → **Frontend (Web/App)** → **API Gateway** (roteamento, autenticação, limite de requisições, transformação).
- Nove serviços, cada um com banco próprio: 1 Usuários/Acesso (empresas CNPJ, perfis, autenticação/autorização) · 2 Produtos · 3 Fornecimentos · 4 Demanda (única/recorrente) · 5 Mercado/Matching (oferta × demanda; define modo: venda direta, leilão direto ou reverso) · 6 Negociação/Leilão (lances, propostas, vencedor) · 7 Pedidos · 8 Logística/Frete (solicitação, orquestração de cotações, seleção) · 9 Transportadoras (cadastro, cotações).
- Kafka entre serviços; REST síncrono entre frontend, gateway e serviços; sistemas externos (ERP, pagamentos, BI, notificações) marcados como **futuro**.
- Fluxo principal em 10 passos: fornecedor publica fornecimento → comprador registra demanda → eventos → matching → modo de negociação → negociação e vencedor → pedido → logística → cotações → frete selecionado e entrega.

## Fronteira do grupo UX/UI
| Elemento | Dono | O que o UX/UI faz |
|---|---|---|
| Frontend (Web/App) | **UX/UI** | Interface, navegação, formulários, estados, acessibilidade, responsividade |
| API Gateway, autenticação, autorização, tokens | Outras equipes | Nada. Só consumir via REST quando houver contrato (P-02) |
| Serviços 1–9, bancos, Kafka, schema, Docker, monitoramento | Outras equipes | Nada. Não implementar backend |
| Sistemas externos (futuro) | Fora do escopo | Nada |

`site/` está coerente: servidor apenas estático (`site/server.mjs`), dados em `public/fixtures.json`, um único ponto de dados (`src/services/fixtures.mjs`), nenhuma autenticação real, nenhum Kafka/banco.

## Cobertura das telas atuais frente ao fluxo
| Passo | Tela atual | Situação |
|---|---|---|
| 1 Fornecedor publica fornecimento | Fornecimentos | Coberto |
| 2 Comprador registra demanda | Nova demanda | Coberto |
| 3–5 Eventos, matching, modo de negociação | — | Backend. A UI não exibe modo (venda direta/leilão); NÃO VERIFICADO se deve |
| 6 Negociação e vencedor | Negociação (propostas, contraproposta, seleção) | Parcial: sem lances/leilão |
| 7 Pedido | Pedido | Coberto |
| 8–9 Frete e cotações | Solicitações de frete | Coberto (transportadora cota) |
| 10 Entrega | Rastreamento | Coberto |

## Divergências e lacunas frente ao diagrama (viram HIP, não requisito)
- **Admins** aparecem como cliente; nenhum requisito, tela ou critério (HIP-03).
- **Produtos** (catálogo) e **Empresas/Usuários** são serviços; no `site/` estão "fora do recorte" (HIP-06).
- **Leilão/lances e modo de negociação** existem na arquitetura e não nas sete telas (HIP-11).
- **Cadastro de transportadoras** e **histórico** sem tela (HIP-07, HIP-12).
Nenhuma é obrigação do UX/UI até haver requisito ou contrato confirmado; registrar, não implementar.
