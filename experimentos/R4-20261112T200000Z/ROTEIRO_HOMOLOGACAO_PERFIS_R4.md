# Roteiro de homologação humana — R4 (NÃO preenchido)

Preencher por pessoa: Resultado observado, Evidência, Status (APROVADO/REPROVADO/N-A), Responsável, Data.
Servidor: em `produto/`, definir `PORT=4279` e rodar `node server.mjs`; abrir http://127.0.0.1:4279/entrada

| ID | Perfil | Tela | Ação | Resultado esperado | Observado | Evid. | Status | Resp. | Data |
|---|---|---|---|---|---|---|---|---|---|
| P-01 | Comprador | /entrada | "Entrar como Comprador" | Abre Visão geral; foco no H1; seletor = Comprador | | | | | |
| P-02 | Fornecedor | /entrada | "Entrar como Fornecedor" | Abre Fornecimentos | | | | | |
| P-03 | Transportadora | /entrada | "Entrar como Transportadora" | Abre Solicitações de frete | | | | | |
| P-04 | todos | /entrada | Ler texto | Diz que não é login nem prova identidade | | | | | |
| P-05 | Fornecedor | /dashboard (URL direta) | Digitar URL | "Trocar contexto demonstrativo", sem dados do Comprador | | | | | |
| P-06 | todos | menu lateral | "Sair da demonstração" | Volta a /entrada | | | | | |
| P-07 | todos | qualquer | F5 | Mantém a URL; dados voltam ao inicial | | | | | |
| P-08 | todos | todas | Só teclado | Sem armadilha; foco visível; modal devolve foco | | | | | |
| P-09 | todos | todas | Leitor de tela | Título, aviso de demonstração e erros anunciados | | | | | |
| P-10 | todos | todas | Zoom real 200% e 400%; 320 px | Sem corte nem scroll horizontal | | | | | |
| P-11 | todos | todas | Legibilidade e contraste | Texto legível | | | | | |
| UX-GLB-08 | Comprador | Demanda / Negociação | Concluir ação e provocar falha | Mensagem textual; dados preservados; foco em "Tentar novamente" | | | | | |
| UX-GLB-09 (crítico) | todos | modais | Abrir e fechar com Esc | Foco entra no modal e volta ao gatilho | | | | | |
| UX-GLB-10 (crítico) | todos | formulários | Enviar vazio | Erros ligados ao campo; foco visível | | | | | |
| UX-GLB-11 | todos | 21 combinações | 320 px e zoom | Sem corte | | | | | |
| UX-DASH-01 | Comprador | Visão geral | Inspecionar | 1 H1 "Visão geral" + contexto | | | | | |
| UX-DASH-03 | Comprador | Visão geral | Ler fluxo | Demanda concluída → Negociação → Pedido; texto "ilustrativa" | | | | | |
| UX-NEG-03 | Comprador | Negociação | Ver destaque | Junto ao preço; "ilustrativo, não é recomendação"; CIF/FOB | | | | | |
| UX-RAS-06 | Comprador | Entrega | Ver motorista | Fictício; sem CPF, CNH, telefone ou links | | | | | |
