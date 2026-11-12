# Checklist de homologação humana — R3 candidata (oito critérios pendentes)

**Estado: NÃO EXECUTADO.** Nenhum item foi preenchido por pessoa. Resultados automatizados ajudam, mas não valem como aprovação. Cada ficha vira nota 1 somente se A e B forem marcados "OK" por um avaliador humano com identificação, data/fuso e evidência. Não editar a matriz R2; registrar o resultado em arquivo novo da homologação.

## Preparação (uma vez)

1. `cd experimentos/R3-20261112T180430Z/produto`; `$env:PORT='4279'; node server.mjs`; abrir `http://127.0.0.1:4279/dashboard`. Confirmar o texto "DEMONSTRAÇÃO R3 (candidata)" na faixa verde.
2. Registrar: nome, data/fuso, navegador e versão, sistema, leitor de tela (se usado), SHA-256 de `produto/app.js` conforme `avaliacao/HASHES_R3.sha256`.
3. Perfis: Comprador (padrão). Telas `/fornecimentos` (Fornecedor) e `/fretes/solicitacoes` (Transportadora) pedem "Usar perfil …": ativar pelo teclado.
4. Resoluções: 1440×900, 768×1024, 390×844, 320 CSS px; zoom real do navegador a 200% em 1440 de largura (Ctrl +).

Campos por ficha: Resultado A (OK/FALHA), Resultado B (OK/FALHA), observações, caminho da evidência (captura/vídeo), nota proposta (1, 0,5 ou 0).

## Críticos (fazer primeiro)

### UX-GLB-09 — Acesso por teclado (crítico)

Sem mouse, nas 7 telas (NAV-01).
- [ ] A1. De cada tela, Tab percorre todos os links, campos e botões na ordem de leitura; Shift+Tab volta; nunca fica preso. Com 768/390/320 px, o menu lateral fechado **não** recebe foco (só o botão "Menu").
- [ ] A2. Enter ativa links e botões; Espaço ativa botões, caixas e opções. Cada ação primária (nova demanda, novo fornecimento, cotar, selecionar fornecedor, contraproposta, reportar ocorrência, resetar) funciona só com teclado.
- [ ] B1. Abrir cada drawer/modal: foco entra nele; Tab/Shift+Tab não escapam; Escape fecha (com edição, pede confirmação e Escape volta a editar).
- [ ] B2. Ao fechar (Escape, Cancelar, ou sucesso), o foco volta ao botão que abriu (ou, se o botão deixou de existir, ao conteúdo principal) — nunca ao topo do documento.
- [ ] B3. Trocar de tela pelo menu leva o foco ao título da tela; "Continuar"/"Voltar" do wizard leva ao título da etapa; falha de envio leva ao botão "Tentar novamente".
- [ ] B4. Ordem de Tab acompanha a ordem visual de leitura (esquerda→direita, cima→baixo).

Já medido automaticamente (não substitui): `FOCO-*`, `TAB-*` em `resultado-R3-final.json`.

### UX-GLB-10 — Foco visível e labels (crítico)

- [ ] A1. Todo campo tem rótulo visível associado (clicar no rótulo foca o campo). Erros aparecem junto ao campo e são lidos ao focá-lo.
- [ ] A2. Todo botão/ícone (☰, ×, ♧, ⌄) tem nome acessível compreensível (leitor de tela ou inspetor de acessibilidade do navegador).
- [ ] A3. O indicador de foco (anel azul) é visível em todos os controles, inclusive sobre fundos coloridos e dentro de drawer/modal.
- [ ] B1. Contraste de textos, bordas de campo e ícones atende o limite QUAL-01 (conferir com ferramenta de contraste os pares duvidosos que o avaliador escolher; texto pequeno ≥ 4,5:1).
- [ ] B2. Status usam texto/ícone, não só cor (badges, proposta vencida, erros).
- [ ] B3. Semântica: 1 `h1` por tela, ordem de títulos coerente, tabelas com cabeçalhos, região de rolagem identificada, landmarks (banner, navegação, principal).

Já medido automaticamente: axe-core 4.12.1, 16 execuções, 0 violações; cálculo de contraste 0 falhas (`AXE-*`, `CONTRASTE-*`). axe cobre só parte dos critérios.

## Demais critérios

### UX-GLB-08 — Feedback de ações
- [ ] A. Salvar rascunho, publicar demanda/fornecimento, enviar cotação, contraproposta, selecionar fornecedor e ocorrência exibem mensagem textual de sucesso coerente.
- [ ] B. Ligar "Erro de envio": a mensagem de falha é textual (não só vermelho), é anunciada pelo leitor de tela, e os dados digitados permanecem; "Tentar novamente" funciona depois de desligar a falha.

### UX-GLB-11 — Layout em três resoluções
- [ ] A. Nas 21 combinações (7 telas × 1440×900, 768×1024, 390×844): dados legíveis, ações primárias utilizáveis, sem corte e sem scroll horizontal da página.
- [ ] B. Zoom 200% em desktop e 320 CSS px: conteúdo essencial preservado; só tabelas rolam, e a rolagem é identificada. Em Pedido (320 px) os cinco passos do fluxo ficam legíveis e empilhados.

### UX-DASH-01 — Título e apresentação (`/dashboard`)
- [ ] A. H1 "Visão geral" e frase de contexto visíveis.
- [ ] B. Sem H1 duplicado; título e cartões legíveis em 1440, 768 e 390.

### UX-DASH-03 — Fluxo operacional (`/dashboard`)
- [ ] A. Ordem: Demanda (Concluído) → Negociação (Em andamento) → Pedido e entrega (Pendente).
- [ ] B. Texto informa que é visão ilustrativa e não substitui o status de pedido específico.

### UX-NEG-03 — Destaque de proposta (`/negociacoes/NG-2048`)
- [ ] A. O selo "★ Destaque ilustrativo — sem recomendação automática" da AgroBrasil aparece junto do valor total.
- [ ] B. Cada proposta mostra CIF ou FOB; o texto "não calcula custo posto no destino" está visível; nenhuma proposta é classificada como "melhor".

### UX-RAS-06 — Motorista e veículo (`/fretes/entregas/FR-1084`)
- [ ] A. Cartão mostra motorista demonstrativo, placa ABC-1D23 e transportadora TransLog demo.
- [ ] B. Sem CPF, CNH, telefone real ou link externo ativo; "Dados fictícios" visível.

## Fechamento

Preencher o resumo: critérios OK, critérios com falha (com evidência), nota proposta por ID, soma. Para superar 95% (≥ 63/66) é preciso, no mínimo, 5 dos 8 em nota 1 com os 58 anteriores mantidos; para liberar prontidão, UX-GLB-09 e UX-GLB-10 também.
