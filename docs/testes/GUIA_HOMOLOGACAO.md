# Guia de homologação humana do `site/`

Para o avaliador executar no próprio computador. **Nada aqui está preenchido**: resultados humanos só entram nas [fichas](FICHAS_8_CRITERIOS.md). Contexto: [meta ≥ 95%](../requisitos/CRITERIO_CONCLUSAO.md), [pendências P-05/P-06](../decisoes/PENDENCIAS.md). O [roteiro genérico por perfil](../../experimentos/R4-20261112T200000Z/ROTEIRO_HOMOLOGACAO_PERFIS_R4.md) (R4) continua válido para os itens P-01 a P-11.

## 1. Iniciar o site
Node ≥ 22. No PowerShell, na raiz do repositório (PowerShell 5.1 não aceita `&&`; use `;`):
```powershell
cd site
$env:PORT = '4279'; node server.mjs
```
Abra http://127.0.0.1:4279/entrada. A faixa verde deve dizer **"DEMONSTRAÇÃO SITE (Sprint 1)"**. Encerre com Ctrl+C. Sem `npm install`.

## 2. Identificar a versão examinada
Rode e anote na ficha (cabeçalho):
```powershell
git rev-parse HEAD            # commit
git rev-parse HEAD:site       # hash da pasta site/ no commit
git status --short site       # deve vir vazio (nada alterado localmente)
```
Referência no momento do preparo: commit `8c80ed2`, `site/` = `0083f95c85aa17096b68fa4e76dadc36f63a0601`. **A correção de perfil alterou `site/` (sem commit): depois de commitar, o hash será outro; registre o hash real.** Se o hash for outro, **registre o novo** e diga que a versão difere. Anote também: nome do avaliador, data e fuso, navegador e versão, sistema, leitor de tela e versão (se houver), resolução e escala do monitor.

## 3. Onde registrar
Crie uma pasta **nova** `experimentos/HOMOLOGACAO-AAAAMMDD/` (não existe ainda; não use pastas chamadas `evidencias/`, o Git as ignora). Dentro:
- `FICHAS.md`: cópia de [FICHAS_8_CRITERIOS.md](FICHAS_8_CRITERIOS.md) preenchida. **Não preencha o original.**
- `capturas/`: `<ID>_<passo>_<perfil>_<largura>.png` (ex.: `UX-GLB-11_pedido_comprador_320.png`). Windows: Win+Shift+S. Vídeos curtos para teclado e leitor de tela: Win+G.
- `FALHAS.md`: um bloco por falha: ID do critério, perfil, rota, passos, esperado, observado, captura, severidade (bloqueante/maior/menor), versão.
Não edite capturas nem invente resultado. Item não executado = "NÃO EXECUTADO" com o motivo.

## 4. Como preencher cada ficha
Marque A e B separadamente: **OK**, **FALHA** ou **NÃO EXECUTADO**. Nota proposta: **1** só se A e B forem OK; **0,5** se houver falha parcial documentada; **0** caso contrário. A nota oficial só vale após [avaliação independente](AVALIACAO_INDEPENDENTE.md). Quem escreveu ou corrigiu o código não deve ser o avaliador.

## 5. Perfis e rotas
Escolher perfil é **demonstração, não autenticação**. Duas regras (comportamento desde 2026-11-12, [DEC-S2-03](../decisoes/REGISTRO_DECISOES.md)):
- **URL direta** de tela de outro perfil → "Trocar contexto demonstrativo" com explicação; use "Usar perfil …" (também por teclado).
- **Troca explícita** (seletor de perfil ou "Entrar como …") → vai à tela inicial do novo perfil (Comprador `/dashboard`, Fornecedor `/fornecimentos`, Transportadora `/fretes/solicitacoes`); se a tela atual já pertence ao novo perfil, permanece nela. Com alterações não salvas aparece "Descartar / Continuar editando". No seletor o foco **fica no seletor** (setas continuam percorrendo os perfis) e a nova tela é anunciada ("Perfil X: título").

**Reteste manual desta correção:** (1) `/entrada` → cada "Entrar como …"; (2) em `/fornecimentos` como Fornecedor, trocar pelo seletor para Comprador e Transportadora e ver as telas iniciais; (3) digitar a URL `/fornecimentos` direto como Comprador e ver o aviso; (4) Voltar/Avançar do navegador e F5 (F5 volta ao perfil padrão Comprador, esperado); (5) em `/demandas/nova` digitar um produto e trocar de perfil: confirmar e testar "Continuar editando" e "Descartar"; (6) com o teclado, focar o seletor e usar as setas; com NVDA ouvir o anúncio.

| Rota | Tela | Perfil | Fluxos previstos |
|---|---|---|---|
| `/entrada` | Entrada demonstrativa | todos | Três botões "Entrar como …"; leva à tela inicial do perfil |
| `/dashboard` | Visão geral | Comprador | KPIs, fluxo operacional, atividade |
| `/demandas/nova` | Nova demanda | Comprador | Wizard (dados, recorrência, revisão), rascunho, publicar, validações |
| `/negociacoes/NG-2048` | Negociação | Comprador | 3 propostas, selecionar, contraproposta, expiração |
| `/pedidos/PD-4578` | Pedido | Comprador | Itens, totais, fluxo de 5 etapas |
| `/fretes/entregas/FR-1084` | Entrega | Comprador | Mapa demo, motorista e veículo, ocorrência |
| `/fornecimentos` | Fornecimentos | Fornecedor | KPIs, filtros, tabela paginada, novo fornecimento |
| `/fretes/solicitacoes` | Solicitações de frete | Transportadora | Filtros origem/destino/carga/coleta, selecionar carga, enviar cotação |
Menu "Produtos" e "Empresas": fora do recorte (mensagem de indisponibilidade). **Não há funções administrativas** e não devem ser procuradas. Controles de demonstração (painel "Controles de demonstração e cenários"): atraso, erro de leitura, erro de envio, listas vazias, mapa indisponível, proposta vencida; "Resetar demo".

## 6. Acessibilidade: como testar (humano)
Use **Chrome ou Edge atualizado**; repita o essencial em um segundo navegador se puder.
1. **Tab / Shift+Tab:** parta do topo; anote ordem; nada deve prender o foco; com a janela estreita (≤ 1000 px) o menu lateral fechado não recebe foco, só o botão "Menu".
2. **Enter / Espaço:** ativam links, botões, caixas de seleção. Execute cada ação principal só com teclado.
3. **Escape:** fecha modal/drawer; com edição pendente pede confirmação.
4. **Foco visível:** em todo controle deve haver anel nítido, inclusive dentro de modais e sobre fundos coloridos.
5. **Retorno de foco:** após fechar modal/drawer (Escape, Cancelar, sucesso) o foco volta ao botão que o abriu, ou ao conteúdo principal; nunca ao topo.
6. **NVDA** (gratuito, se disponível): NVDA+Espaço desativa modo de foco quando necessário; ouça título da página ao trocar de tela, rótulos de campos, mensagens de erro/sucesso, aviso de demonstração. Anote versão do NVDA e do navegador. Sem NVDA: marque NÃO EXECUTADO, não substitua por IA.
7. **Contraste:** inspetor do navegador (Elementos → seletor de cor mostra a razão) ou ferramenta de contraste; texto normal ≥ 4,5:1, texto grande e componentes ≥ 3:1. Verifique os pares que parecerem fracos (cinza claro, badges, placeholders, ícones).
8. **Formulários:** envie vazios e com valores inválidos em Nova demanda, Novo fornecimento e cotação; o erro aparece junto do campo e é compreensível; anote para onde o foco vai. Ligue "Erro de envio" e confirme que os dados digitados permanecem.
9. **Zoom real a 200%:** em 1440×900, Ctrl + (ou Ctrl+rolagem) até 200% (indicador no navegador). Não é emulação. Percorra as sete telas.
10. **Reflow em 320 CSS px:** DevTools (F12) → modo dispositivo → largura 320; ou zoom a 400% em janela de 1280. Sem rolagem horizontal da página; só tabelas podem rolar e devem ser identificadas.
11. **Legibilidade:** as sete telas em 1440, 768, 390 e 320: textos legíveis, ações utilizáveis, nada cortado ou sobreposto (atenção ao fluxo de 5 etapas do Pedido).

## 7. Testes automatizados (auxiliares, não substituem o humano)
Reexecutados em 2026-11-12 no checkout atual: **HEAD `8c80ed2` + alterações locais sem commit** (inclui a correção de troca de perfil). O resultado vale só para esse estado; qualquer mudança em `site/` exige repetir.

| Teste | Comando (a partir de `site/`) | Resultado |
|---|---|---|
| Sintaxe | `npm run check` | OK |
| Unitários (domínio 37, perfis 4, rotas 1) | `npm test` | 42/42 |
| Navegação entre perfis (20 verificações) | `npm run e2e:perfis` | 20/20 |
| Regressão de navegador (axe, foco, Tab, layout 320/zoom 400 emulado, conteúdo; 94 verificações) | `npm run e2e:regressao` | 94/94, 0 erros de console |
| Avaliador de 29 grupos | `npm run e2e:avaliador` | 29/29 |

Instalação reproduzível (Node ≥ 22): `cd site; npm ci` instala Playwright 1.62.1 e axe-core 4.12.1 (fixados em `package-lock.json`). Os testes usam o Chrome do Windows em `C:/Program Files/Google/Chrome/Application/chrome.exe` ou `BROWSER_EXECUTABLE`; sem Chrome, `npm run e2e:install` baixa o Chromium do Playwright. Em um terminal: `$env:PORT='4178'; node server.mjs`; em outro, os `npm run e2e:*`. Saída em `site/tests/e2e/evidencias/` (ignorada pelo Git). Estes testes **não** geram nota nem percentual.

## 8. Limites conhecidos
- axe e o avaliador não verificam leitor de tela, ordem de leitura real nem julgamento visual de contraste.
- O "zoom 200%/400%" dos testes automáticos é emulado; só o seu teste é zoom real.
- Reload apaga o estado; é esperado (sem persistência).
- O instrumento automático foi escrito junto com o código: não é independente.
- Os resultados da seção 7 pertencem ao checkout descrito ali; código alterado depois invalida a prova (repetir os testes e o que a mudança afetar).
