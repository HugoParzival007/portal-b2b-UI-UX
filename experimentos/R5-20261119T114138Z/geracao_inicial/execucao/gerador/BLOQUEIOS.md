# BLOQUEIOS — rodada R5-20261119T114138Z (gerador)

Conflitos entre insumos, lacunas e itens não implementados. Nenhum conflito foi resolvido em silêncio: cada linha diz o que foi feito.

ID | descrição | motivo | o que faltou
---|---|---|---
DEC-EXT-01/02, O | Baseline não congelada; ratificação UX/QA, confirmação docente e assinaturas pendentes; todos os 66 requisitos em CANDIDATO_REVISAO | Estado declarado na spec (B, O) e no contrato 06 | Aprovação humana registrada. A geração seguiu o prompt da rodada, que manda implementar os 66 IDs
Modelo §N.5 × Spec §N.5 | Modelo: itens CANDIDATO_REVISAO sem decisão “não implementar como funcionalidade real; implementar mock rotulado se o recorte prevê, ou omitir”. Spec: tratar regra PROPOSTA como instrução da rodada | Instruções diferentes para o mesmo caso | Decisão normativa única. Feito: tudo implementado como mock rotulado “Demonstração”, compatível com as duas leituras; nada foi omitido por este motivo
UX-NEG-03 × imagem 04 | Imagem mostra selo “Melhor custo-benefício”; DEC-UX-05/UX-NEG-03 pedem “Destaque ilustrativo”, sem recomendação | Conflito imagem × requisito | Nada; seguida a ordem de autoridade (imagens são a fonte mais baixa): rótulo “Destaque ilustrativo — não é recomendação automática”
UX-DASH-06 × imagem 01 | Imagem: “Pedido #4578 emitido para o fornecedor CampoFértil”; DEC-UX-08/fixture: AgroBrasil | Conflito imagem × requisito/fixture | Nada; usado AgroBrasil (fixture)
UX-FOR-01 × imagem 02 | Imagem: KPIs 28 / 12.450 t / 6 / 3 e variações; DEC-UX-09: 5 / 6900 t / 2 / 3 calculados | Conflito imagem × requisito | Nada; KPIs calculados das 8 linhas, sem variação mensal inventada
UX-PED-05, UX-RAS-02/06 × imagens 05/07 | Imagens mostram “TransLog Ltda.”, CNPJ, telefone, e-mail, nome “Carlos Mendes”, CNH; fixture/spec: “TransLog demo”, “Motorista demonstrativo”, sem CPF/CNH/telefone | Conflito imagem × requisito | Nada; seguidos fixture e spec
UX-NEG-01 × imagem 04 | Imagem: demanda publicada “10/04/2025 às 14:22” e propostas válidas até 11/04; fixture: publicada 09:00 e expiresAt 10/04 12:18 | Conflito imagem × fixture | Nada; usada a fixture
UX-RAS-05 | Produto da carga (“Soja”) exigido no aceite A, mas ausente na fixture RAS-A | Lacuna de dado na fixture | Campo `produto` em RAS-A. Feito: texto “Soja” vindo da spec, marcado no código (`RAS_PRODUTO`)
UX-RAS-01 | Status “Em transporte” exigido, sem campo de status em RAS-A | Lacuna de dado na fixture | Campo de status. Feito: texto fixo da spec
UX-FOR-01/B | “Regra de estoque proposta” citada mas não definida em nenhum insumo | Regra não especificada | Definição oficial. Feito: estoque = soma de todas as quantidades (kg → t); baixo estoque = < 500 t (reproduz 6900 t e 3)
UX-DASH-05/B | “Acesso a Fretes abre a lista aprovada”, mas a lista `/fretes/solicitacoes` é do perfil Transportadora e o dashboard é do Comprador | Regra de perfil (D.1) × ação do dashboard | Definição de qual tela o comprador deve abrir. Feito: link para `/fretes/solicitacoes`, que pede troca explícita de perfil
NAV-01 | Destino do menu “Fretes” no perfil Fornecedor não definido | Lacuna | Regra. Feito: `/fretes/solicitacoes` (página de troca de perfil)
D (rota `/entrada`) | Rota opcional PROPOSTA | Opcional, fora da matriz de sete telas | Não implementada
QUAL-01 (tablet) | “Menu recolhível” no tablet × “drawer” no mobile, sem diferença definida | Lacuna de especificação | Feito: mesma gaveta em tablet e mobile
UX-GLB-10/B | Instrumento previsto “axe + checklist manual + contraste” | axe exige dependência externa; não há verificação manual humana neste papel | Auditoria axe e checklist manual. Feito: verificação automática própria de contraste (somente dashboard 1440×900)
UX-GLB-11/B | Zoom 200% no desktop | Não executado como zoom do navegador | Teste de zoom real. Feito apenas reflow 320×640 (equivalente aproximado a 1280 px a 400%, não a 200%)
Defeito D1 | Listeners de clique acumulam em `#main-content` (dashboard e rastreamento) a cada renderização da mesma tela; avisos duplicados | Encontrado no 2º ciclo de correção; orçamento de dois ciclos esgotado | Correção (registrar os listeners em elemento recriado a cada render). Afeta UX-DASH-04/B, UX-GLB-02/B e UX-RAS-07 após revisitar a tela
Defeito D2 | `input[type=date]` sem outline ao receber foco por Tab no Chrome 158 | Encontrado no 2º ciclo; a tentativa de correção (`input:focus`) não resolveu e o orçamento acabou | Correção (p. ex. `:focus-within` ou estilo próprio). Afeta UX-GLB-10/A em `/demandas/nova` e `/fretes/solicitacoes`
