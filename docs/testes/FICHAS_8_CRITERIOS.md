# Fichas de homologação — oito critérios pendentes (EM BRANCO)

**Não preencher este arquivo.** Copie para `experimentos/HOMOLOGACAO-AAAAMMDD/FICHAS.md` ([guia](GUIA_HOMOLOGACAO.md)). Texto A/B copiado do [inventário congelado](../../entrega-academica/EDI_Portal_B2B_UX_Entrega/03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv) (peso 1 cada; rubrica: nota 1 = A e B integralmente comprovados). Sobre R2, nota 0 nestes oito. Defeitos conhecidos vêm de [RELATORIO_R3](../../experimentos/R3-20261112T180430Z/avaliacao/RELATORIO_R3.md) e eram da R2; já corrigidos na R3/`site/`, **não comprovados por humano**.

Cabeçalho de cada rodada: avaliador · data/fuso · commit · hash de `site/` · navegador+versão · SO · leitor de tela+versão.

Total necessário (meta ≥ 95%): 63/66, ou seja, +5 sobre os 58 históricos, com **UX-GLB-09 e UX-GLB-10 = 1**. Nenhuma nota vale sem avaliação independente.

---

## UX-GLB-09 — Acesso por teclado (CRÍTICO)
- **Perfis/rotas:** todos; as 7 telas (`/dashboard`, `/fornecimentos`, `/demandas/nova`, `/negociacoes/NG-2048`, `/pedidos/PD-4578`, `/fretes/solicitacoes`, `/fretes/entregas/FR-1084`).
- **A:** Tab alcança links/inputs/botões, Enter/Espaço ativa controles adequados, sem armadilha de teclado.
- **B:** Drawers/modais recebem foco, fecham por Escape quando seguro e devolvem foco ao gatilho; ordem acompanha a leitura.
- **Passos:** sem mouse, em cada tela: (1) percorrer com Tab/Shift+Tab; (2) executar a ação primária (nova demanda, novo fornecimento, cotar, selecionar fornecedor, contraproposta, ocorrência, resetar); (3) abrir cada modal/drawer, Tab dentro dele, Escape; (4) conferir onde o foco cai após fechar e após trocar de tela; (5) com janela ≤ 1000 px, menu lateral fechado fora da ordem de Tab.
- **Esperado:** sem armadilha; foco entra no modal e volta ao gatilho (ou ao conteúdo principal); título recebe foco ao trocar de tela.
- **Evidência necessária:** vídeo curto por tela (ou captura por passo) mostrando o foco; lista de ordem de Tab de pelo menos 3 telas.
- **Defeitos/limites a procurar:** foco no `body` após fechar; menu fechado focável em tela estreita; Escape sem efeito; ordem de Tab ≠ ordem visual. Automação já mede foco/Tab (94/94) mas não é julgamento humano.

| | Resultado real |
|---|---|
| A (OK/FALHA/NÃO EXECUTADO) | |
| B | |
| Observações | |
| Evidência (caminho) | |
| Nota proposta (1 / 0,5 / 0) | |
| Avaliador · data | |

## UX-GLB-10 — Foco visível e labels (CRÍTICO)
- **Perfis/rotas:** todos; as 7 telas.
- **A:** Inputs têm labels associados, botões nome acessível, foco visível e erros relacionados ao campo.
- **B:** Textos atendem os limites de contraste definidos em QUAL-01, status usam texto/ícone e semântica de página/tabela é validada manualmente.
- **Passos:** (1) clicar em cada rótulo e ver o campo focar; (2) enviar formulários vazios e ver erro junto do campo; (3) botões só de ícone (☰, ×, ♧, ⌄): nome acessível pelo inspetor de acessibilidade ou NVDA; (4) foco visível em todos os controles, inclusive em modal; (5) contraste dos pares duvidosos; (6) badges/status/erros têm texto, não só cor; (7) um `h1` por tela, ordem de títulos, cabeçalhos de tabela, landmarks.
- **Esperado:** tudo associado e visível; contraste ≥ 4,5:1 (texto normal) / 3:1 (grande e componentes); semântica coerente.
- **Evidência necessária:** capturas do foco em ≥ 5 controles; valores de contraste medidos; captura do inspetor de acessibilidade; notas de NVDA.
- **Defeitos/limites:** região "Aviso de demonstração" deve ser landmark nomeado; `aria-label` divergente do texto visível; julgamento visual do contraste e do leitor de tela são humanos. axe: 0 violações (não cobre tudo).

| | Resultado real |
|---|---|
| A | |
| B | |
| Observações | |
| Evidência | |
| Nota proposta | |
| Avaliador · data | |

## UX-GLB-08 — Feedback de ações
- **Perfis/rotas:** Comprador (`/demandas/nova`, `/negociacoes/NG-2048`, `/fretes/entregas/FR-1084`), Fornecedor (`/fornecimentos`), Transportadora (`/fretes/solicitacoes`).
- **A:** Cada ação concluída apresenta mensagem textual de sucesso ou falha compatível com o estado local.
- **B:** Mensagem é anunciável por tecnologia assistiva, não depende só de cor e não apaga dados em falha.
- **Passos:** salvar rascunho, publicar demanda, criar fornecimento, enviar cotação, contraproposta, selecionar fornecedor, registrar ocorrência; depois ligar "Erro de envio", repetir um envio, desligar e usar "Tentar novamente".
- **Esperado:** mensagem textual clara em cada caso; falha textual com dados preservados; foco no botão "Tentar novamente"; NVDA anuncia.
- **Evidência:** captura de cada mensagem; vídeo da falha e recuperação; nota do NVDA.
- **Defeitos/limites:** foco perdido após falha (corrigido na R3); anúncio real só com leitor de tela.

| | Resultado real |
|---|---|
| A | |
| B | |
| Observações | |
| Evidência | |
| Nota proposta | |
| Avaliador · data | |

## UX-GLB-11 — Layout em três resoluções
- **Perfis/rotas:** todos; as 7 telas.
- **A:** Todas as 21 combinações permitem ler dados e usar ações primárias sem corte nem scroll horizontal da página.
- **B:** Zoom de 200% em desktop e reflow em 320 CSS px preservam conteúdo essencial; tabelas podem ter scroll próprio identificado.
- **Passos:** abrir as 7 rotas em 1440×900, 768×1024 e 390×844 (21 combinações); depois zoom real 200% a 1440 e largura 320 CSS px nas 7 telas; atenção ao Pedido (fluxo de 5 etapas) e ao Dashboard.
- **Esperado:** sem corte nem rolagem horizontal da página; só tabelas rolam, identificadas.
- **Evidência:** 21 capturas + capturas de zoom 200% e de 320 px por tela (nome: `UX-GLB-11_<tela>_<perfil>_<largura>.png`).
- **Defeitos/limites:** títulos do fluxo do Pedido transbordavam a 320 px (corrigido na R3); automação usa zoom emulado.

| | Resultado real |
|---|---|
| A | |
| B | |
| Observações | |
| Evidência | |
| Nota proposta | |
| Avaliador · data | |

## UX-DASH-01 — Título e apresentação
- **Perfil/rota:** Comprador, `/dashboard` (fixture DASH-A).
- **A:** H1 "Visão geral" e texto de contexto da página estão presentes.
- **B:** Título sem duplicação de H1 e apresentação continuam legíveis nas três resoluções.
- **Passos:** abrir `/dashboard`; inspecionar (F12) quantos `h1` existem; ver o texto de contexto; repetir em 1440, 768 e 390.
- **Esperado:** exatamente 1 `h1` "Visão geral" e frase de contexto, legíveis.
- **Evidência:** captura do dashboard por largura + captura da contagem de `h1` (console: `document.querySelectorAll('h1').length`).
- **Defeitos/limites:** apenas julgamento humano da legibilidade.

| | Resultado real |
|---|---|
| A | |
| B | |
| Observações | |
| Evidência | |
| Nota proposta | |
| Avaliador · data | |

## UX-DASH-03 — Fluxo operacional
- **Perfil/rota:** Comprador, `/dashboard` (DASH-A).
- **A:** Demanda concluída, Negociação em andamento e Pedido/entrega pendente aparecem nessa ordem.
- **B:** Texto informa que é visão ilustrativa de fluxo; não altera nem substitui status de pedido específico.
- **Passos:** localizar o bloco "Fluxo operacional"; conferir ordem e status; ler o texto; reduzir a janela a 390 e 320 px.
- **Esperado:** ordem Demanda (Concluído) → Negociação (Em andamento) → Pedido e entrega (Pendente); texto "Visão ilustrativa do fluxo; não substitui o status de um pedido específico."
- **Evidência:** captura do bloco em 1440 e 320 px.
- **Defeitos/limites:** a 320 px os passos empilham (mudança da R3).

| | Resultado real |
|---|---|
| A | |
| B | |
| Observações | |
| Evidência | |
| Nota proposta | |
| Avaliador · data | |

## UX-NEG-03 — Destaque de proposta
- **Perfil/rota:** Comprador, `/negociacoes/NG-2048` (NEG-A).
- **A:** Destaque visual é percebido junto do preço e informa "Destaque ilustrativo"; não é recomendação automática.
- **B:** CIF e FOB permanecem explícitos; o sistema não classifica custo posto no destino sem frete conhecido.
- **Passos:** abrir a negociação; localizar o destaque da proposta AgroBrasil e conferir que está junto do valor total; ler CIF/FOB de cada proposta e o aviso sobre custo posto; verificar que nenhuma proposta é chamada "melhor".
- **Esperado:** selo "Destaque ilustrativo" ao lado do preço, aviso de não recomendação, CIF/FOB em todas, sem classificação de custo posto.
- **Evidência:** captura ampliada das três propostas.
- **Defeitos/limites:** selo estava fora do bloco do preço (ajustado na R3); julgamento de "percebido junto do preço" é humano.

| | Resultado real |
|---|---|
| A | |
| B | |
| Observações | |
| Evidência | |
| Nota proposta | |
| Avaliador · data | |

## UX-RAS-06 — Motorista e veículo
- **Perfil/rota:** Comprador, `/fretes/entregas/FR-1084` (RAS-A).
- **A:** Cartão mostra motorista demonstrativo, placa e transportadora da fixture.
- **B:** Não apresenta CPF/CNH/telefone reais nem links externos ativos; rótulo de dado fictício fica visível.
- **Passos:** abrir a entrega; ler o cartão "Motorista e veículo" (placa ABC-1D23, transportadora TransLog demo na fixture); procurar CPF, CNH, telefone e links (inspecionar `a[href^="http"]`, `tel:`, `mailto:` em `main`); ver rótulo "Dados fictícios".
- **Esperado:** dados fictícios rotulados; nenhum dado pessoal real nem link externo.
- **Evidência:** captura do cartão e do resultado da inspeção de links.
- **Defeitos/limites:** apenas verificação humana de conteúdo.

| | Resultado real |
|---|---|
| A | |
| B | |
| Observações | |
| Evidência | |
| Nota proposta | |
| Avaliador · data | |

---

## Fechamento (preencher)
| ID | A | B | Nota proposta |
|---|---|---|---|
| UX-GLB-08 | | | |
| UX-GLB-09 (crítico) | | | |
| UX-GLB-10 (crítico) | | | |
| UX-GLB-11 | | | |
| UX-DASH-01 | | | |
| UX-DASH-03 | | | |
| UX-NEG-03 | | | |
| UX-RAS-06 | | | |
| **Soma dos 8** | | | |
