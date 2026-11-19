# Roteiro de fala, demonstração e perguntas (≈ 11 min + perguntas)

Slides: [APRESENTACAO_PORTAL_B2B_UX.pptx](APRESENTACAO_PORTAL_B2B_UX.pptx) · [PDF](APRESENTACAO_PORTAL_B2B_UX.pdf). As notas de cada slide trazem a fala resumida. Substitui, para a R5, o roteiro histórico da R2 (`entrega-academica/EDI_Portal_B2B_UX_Entrega/06_APRESENTACAO/ROTEIRO_DE_DEFESA_EDI.md`, mantido intacto).

## Divisão da fala
| Slide | Quem | Tempo | Mensagem |
|---|---|---|---|
| 1 Título | Hugo | 0:30 | Pergunta do trabalho |
| 2 Problema e objetivo | Hugo | 1:00 | 85% do enunciado; 95% é meta nossa |
| 3 Portal B2B | Hugo | 1:00 | Três perfis; backend é de outras equipes |
| 4 Responsabilidade UX/UI | Eduardo | 1:00 | O que é e o que não é nosso |
| 5 Processo (Entrega 1) | Eduardo | 1:00 | 7 fases com gates |
| 6 Modelo (Entrega 2) | Eduardo | 1:00 | Seções A–O; G, L, N, O são o núcleo |
| 7 Insumos (Entrega 3) | Hugo | 0:45 | 14 insumos congelados, hash conferido |
| 8 Fluxo R5 | Hugo | 0:45 | Geração autônoma em 31 min |
| 9 Sete telas + **demo ao vivo** | Hugo | 2:00 | Produto gerado funcionando |
| 10 Avaliação | Eduardo | 1:00 | Rubrica 1 / 0,5 / 0 e fórmula de C |
| 11 Resultados (Entrega 4) | Hugo | 0:45 | 97,73% homologado; três leituras |
| 12 Perdas e limitações | Eduardo | 0:45 | D1 e ameaças à validade |
| 13 Conclusão | Eduardo | 0:30 | H1 aceita; o que não afirmamos |
| 14 Perguntas | Ambos | — | — |

## Demonstração ao vivo (2 min, produto R5)
Antes da aula, em um terminal:
```powershell
cd C:\Projetos\portal-b2b-UI-UX\experimentos\R5-20261119T114138Z\geracao_inicial\produto
node server.js
```
Abrir `http://127.0.0.1:4178/dashboard` no Chrome. Sequência:
1. **Visão geral (comprador):** indicadores e tabelas.
2. **Nova demanda:** enviar vazio para mostrar a validação; depois preencher e enviar.
3. **Negociação NG-2048:** ordenar propostas e selecionar um fornecedor.
4. **Pedido PD-4578:** linha do tempo e status.
5. Trocar o perfil no seletor para **Fornecedor** e depois **Transportadora**: cada troca leva à tela inicial do perfil.
6. **Rastreamento FR-1084:** mapa simulado e documentos.
7. Teclado: Tab até um botão, Enter abre o aviso, Escape fecha.

**Ensaiar antes** a sequência no próprio computador da apresentação.
**Não fazer na demo:** voltar ao rastreamento ou ao dashboard e abrir avisos de novo (o D1 abre avisos repetidos). Se acontecer, explicar: é o defeito D1, já descontado na nota.
**Plano B** (sem Node ou sem projetor no navegador): slide 9, com capturas reais, e o PDF.

O `site/` (frontend demonstrativo em evolução) roda com `cd site; npm start` na mesma porta 4178. Não é o produto do experimento: rode um de cada vez.

## Perguntas prováveis e respostas
**"A IA não escreveu o código com ajuda de vocês?"**
Não na R5. A sessão geradora começou sem histórico, em pasta fora do repositório, só com os 14 insumos. A auditoria da transcrição registrou 92 chamadas de ferramenta e nenhum acesso ao repositório, às rodadas anteriores ou à web (`experimentos/R5-.../ENCERRAMENTO_GERACAO.md`).

**"Por que três números (86,36%, 95,45%, 97,73%)?"**
São três leituras do mesmo produto. A planilha A conta os 8 critérios manuais como 0 porque exigem pessoa. A leitura técnica é a IA tentando avaliá-los sem leitor de tela. A homologada é a oficial: 58 notas automatizadas mais os 8 avaliados por nós.

**"E se o professor questionar os 95,45%?"**
Os 95,45% não são o resultado oficial. É a leitura técnica por IA, registrada à parte e não somada à nota. O resultado oficial é a planilha C, 97,73%, com os 8 manuais homologados por pessoas, como o protocolo exige. Mesmo a leitura mais conservadora (A, 86,36%) já passa dos 85% do enunciado.

**"Quem garante que a avaliação automatizada é independente?"**
A independência é parcial, e isso está registrado. Os avaliadores foram sessões novas, sem acesso ao histórico da geração, mas do mesmo modelo. Por isso a proposta R6 pede avaliador de outra família de modelo e instrumentos congelados antes da geração.

**"Por que pesos iguais?"**
Decisão ratificada pelo grupo antes da geração (`RATIFICACAO_E_CONFIGURACAO.md`). Os 13 críticos não pesam mais, mas a meta exige que nenhum fique com 0.

**"Uma rodada prova a hipótese?"**
Prova para esta rodada, neste domínio, com este modelo. Não há teste estatístico (os critérios não são amostras independentes) e não generalizamos.

**"O que deu errado?"**
O defeito D1: listeners que não são removidos ao revisitar a tela. Custou 1,5 ponto (RAS-07 inteiro e metade de GLB-09). A especificação não pedia isso explicitamente; virou requisito de qualidade na proposta v1.3.

**"Como vocês homologaram GLB-08 (leitor de tela)?"**
Responder com o que vocês de fato usaram. O registro atual não informa a ferramenta; se possível, anotem na ficha do roteiro de homologação antes da aula.

**"E o `site/`?"**
É desenvolvimento assistido (trilha A), derivado da R4. Serve para evolução e demonstração; melhorias nele não alteram a nota da R5.

## O que não afirmar
- Que 95,45% é o resultado oficial.
- Que o professor aprovou fonte, recorte ou entregas (não houve confirmação).
- Que o resultado vale para outros projetos, modelos ou navegadores.
- Que o produto não tem defeitos (D1 existe e está documentado).
- Que o avaliador automatizado é totalmente independente.
- Que existe autenticação, backend ou integração real.
