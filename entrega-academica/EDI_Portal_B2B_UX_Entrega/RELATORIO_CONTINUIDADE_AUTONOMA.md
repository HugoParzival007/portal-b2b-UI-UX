# Adendo metodológico - média ponderada - 26/10/2026

**Versão metodológica 1.2, exploratória e posterior ao conhecimento dos resultados.** Fórmula vigente da reanálise: **C_ponderado = 100 × soma(peso_i × nota_i) / soma(peso_i)**. As notas 1/0,5/0, criticidades e os 66 IDs permanecem.

O protocolo anterior já definia pesos iguais. A configuração explícita 10_PESOS_IGUAIS_1_0_0.json mantém peso 1 em todos os IDs: **58/66 = 87,878787...%**. A configuração 11_PROPOSTA_PESOS_CRITICOS_1_0_0.json é somente proposta CRITICO=2/NORMAL=1: **69/79 = 87,341772...%**, pendente de confirmação. Não há aprovação de pesos, homologação ou definição prospectiva presumidas.

Todos os critérios, inclusive não comprovados, mantêm peso no denominador. A comparação do limiar usa valores exatos, antes de arredondar. Bloqueio/interrupção não produz percentual. Críticos GLB-09/10 com zero continuam bloqueando prontidão separadamente do percentual. A nova análise reutiliza notas da rodada 1.2.5; não houve nova execução do navegador pela mudança da fórmula.

Calculadora atual da reanálise: **04_AGENTES_E_SCRIPTS/calcular_conformidade_ponderada.py**. Um comando em frontend: **python EXECUTAR_REANALISE_PONDERADA.py**. O instrumento/browser 2.0.1 e a calculadora formal simples anteriores são históricos preservados. Consulte RELATORIO_REANALISE_PONDERADA.md e ponderada-v1 para configuração, resultados e validação.

**Registro anterior preservado abaixo; fórmulas/percentuais simples são históricos.**

---

# Relatório de continuidade autônoma - Portal B2B UX

**Data:** 2026-10-26T09:29:52-03:00. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. **Operação técnica:** Codex; não representa pessoa QA nem assinatura dos integrantes. **Diretório:** C:\Portal_B2B. Pasta recebida sem checkout Git; sem staging, commit, push ou alterações de histórico Git.

## Resultado vigente

Produto **1.2.5**, instrumento **2.0.1**, rodada `avaliacao66-2026-10-26T12-25-13-533Z`. Início 2026-10-26T12:25:13.537Z, fim 2026-10-26T12:26:57.965Z, em UTC (America/Sao_Paulo = UTC-03). **132 rotinas executadas, 58 notas 1, oito notas 0, nenhuma meia nota; C = 100 × 58/66 = 87,878787...%.** Sem divergências automáticas; insumos congelados permaneceram iguais. 609 arquivos do manifesto atual conferidos por SHA256 sem divergência.

O limiar numérico de 85% foi observado. Críticos UX-GLB-09 e UX-GLB-10 com zero bloqueiam prontidão no protocolo do grupo. Homologação formal, QA humano independente, aceite docente e conformidade global não comprovados. A nota não foi aumentada com a evidência complementar.

## Preservação e proveniência

Antes de escrever, foi criado e conferido o ZIP externo Portal_B2B_Recebido_Preservado.zip: 267 arquivos, SHA256 7f4ef24cb7a04154305e36ab299480c309afbfc8f13b59517657f073d39592d1. Fontes atuais de entrada recebidas: 27 iguais à baseline histórica; package-lock.json ausente no recebimento. Após npm install das versões fixadas, o lock gerado também coincidiu com o hash histórico, completando 28 entradas iguais antes dos reparos.

Dos 609 itens do manifesto histórico da rodada 1.2.3, só seis arquivos estavam presentes, sem divergências. Não foi repetida a conferência integral histórica; 603 provas estavam ausentes. O anexo RESULTADOS_66_20261026_083352.zip citado nos documentos não foi fornecido nesta pasta. Não foi fabricado nem substituído por arquivo homônimo. A nova rodada tem suas próprias provas, sem reconstruir o anexo antigo.

Documentos recebidos substituídos por adendos têm cópias em CONTINUIDADE_AUTONOMA/documentos_recebidos. Originais das sete imagens, quatro entregas acadêmicas, inventário, rubricas, protocolo, fixture e instrumento foram preservados.

## Investigação e reparos

BUG-MENU-01, reproduzido no produto 1.2.3: em 390×844, Tab alcançava links fora da tela no menu fechado e saía do menu aberto para controles sob a sobreposição. Causa comprovada: posicionamento CSS fora da tela mantinha elementos focáveis; abertura não isolava o fundo nem continha Tab. Correção em src/style.css e src/app.js: visibility no menu recolhido; fundo inert; role dialog temporário; Tab/Shift+Tab circulam; Escape retorna ao gatilho; mudança de breakpoint restaura estado.

Revisão técnica separada encontrou BUG-MENU-02 no reparo intermediário 1.2.4: com demanda alterada e confirmação de navegação aberta, Escape era consumido pelo menu e deixava a confirmação aberta. Reproduzido em revisao-confirmacao-antes; corrigido em 1.2.5 dando prioridade ao dialog aberto. Teste específico passou na execução final. Revisão posterior estática: zero novos achados; não equivale a QA humano.

Funções monetárias, model.mjs, fixtures, IDs, datas e demais fluxos de negócio não foram alterados. Nenhuma correção foi reaplicada ao instrumento 2.0.1, à ordenação de propostas ou ao payload de demanda.

## Oito lacunas investigadas

Cada linha combina rubrica A/B original, implementação/callback, prova possível e limite. Notas mantidas em zero no CSV automático; matriz complementar dos 66 disponível separadamente.

| ID | Implementação/callback | Evidência técnica adicional | Ainda sem comprovação |
|---|---|---|---|
| UX-GLB-08 | toast/errors; cases.mjs:38 | DOM/aria-live e árvore AX coletados | Anúncio efetivo por leitor de tela e confirmação manual não executados |
| UX-GLB-09 | shell/closeMenu/keydown; cases.mjs:39 | Menu mobile e modal por teclado; regressões antes/depois documentadas | Percurso completo e ordem de leitura ainda sem QA humano independente |
| UX-GLB-10 | field/errors/table/CSS; cases.mjs:40 | Labels/foco/semântica automáticos e axe nas sete rotas | Contraste com 16 nós inconclusivos e inspeção manual pendente |
| UX-GLB-11 | CSS responsivo; cases.mjs:41 | 21 capturas/árvores, reflow do instrumento e zoom NATIVO 200% nas sete rotas | Legibilidade e ações completas com inspeção humana pendentes |
| UX-DASH-01 | dashboard/header; cases.mjs:43 | H1 único, contexto e capturas em três resoluções | Aceite visual manual do título/contexto pendente |
| UX-DASH-03 | dashboard/flow; cases.mjs:45 | Texto ilustrativo e status do pedido independentes observados | Interpretação visual/manual pendente |
| UX-NEG-03 | negotiation/ordenarPropostas; cases.mjs:68 | Selo ilustrativo, CIF/FOB e limite de custo posto observados | Confirmação visual/manual pendente |
| UX-RAS-06 | tracking; cases.mjs:94 | Dados fictícios visíveis e nenhum link de contato externo | Confirmação manual de dados pessoais/rotulagem pendente |

## Comandos e resultados reais

- `node --test tests/avaliacao66/scoring.test.mjs`: 5/5 passaram.
- `npm test`: 26/26 passaram.
- `npm install --ignore-scripts --no-audit --no-fund`: primeira tentativa sem avanço no sandbox, cancelada; tentativa offline retornou ENOTCACHED para axe-core. Repetição autorizada com --fetch-retries=0 --fetch-timeout=20000 instalou três pacotes; versões Playwright 1.62.1 e axe 4.10.3 confirmadas.
- `npx playwright install chromium`: tentativa no sandbox retornou ENOTFOUND cdn.playwright.dev; repetição autorizada reutilizou o Chromium 151.0.7922.34 instalado.
- Chromium no sandbox encerrou com erro de permissão; coleta real executada pelo mecanismo autorizado de execução ampliada. Resultado sem início de navegador foi registrado como infraestrutura, sem 0% inventado.
- `python build.py`: executado com PYTHONUTF8=1 antes do congelamento. HTML independente gerado.
- `npm run avaliar:66`: produto 1.2.4 e depois 1.2.5, 132 rotinas cada, retorno 1 por provas pendentes; 58/66 em ambas. Mudança de fonte justificou reteste final; a rodada 1.2.4 continua preservada.
- `python EXECUTAR_CONTINUIDADE.py`: launcher executado. Primeira tentativa teve TypeError na checagem escrita para o browser, corrigido e preservado. Execução intermediária válida também foi reutilizada uma vez com conferência de hashes; a execução final 1.2.5 gerou provas novas.
- `node tests/continuidade.mjs`: dez verificações finais passaram, inclusive confirmação de formulário; 21 capturas e árvores acessíveis.
- `node tests/zoom-real.mjs`: zoom NATIVO 200% nas sete rotas, chrome.tabs.getZoom = 2; largura CSS 1422 para 711 com janela 1440, CSS zoom = 1. Não houve CSS zoom nem emulação de deviceScaleFactor. O perfil/extensão temporários foram próprios e removidos.

Axe registrou 16 nós inconclusivos no desktop, nas sete rotas, sem violações automáticas nas regras executadas. Coleta complementar inicial em viewport mobile produziu mais nós inconclusivos; não foi comparada como se tivesse o mesmo viewport. Não são defeitos confirmados nem certificação WCAG. Árvore AX/aria-live comprova exposição técnica, não anúncio efetivo por leitor de tela.

## Histórico preservado e interpretação

Suíte selecionada: 19/33, 31/33, 33/33 no produto 1.2.2. Avaliação ampla 1.2.2/2.0.0: 51/66 (77,27% bruto), com defeitos de instrumento e dois defeitos reais de produto. Reteste 1.2.3/2.0.1: 58/66 histórico. Continuidade 1.2.4 e final 1.2.5: 58/66, com reparo real de teclado sem inflação da nota.

A melhora histórica 51 para 58 não é atribuída apenas ao produto: o instrumento também mudou. Nesta continuidade o instrumento não mudou. Uma execução corrigida não se transforma em R1 formal, réplica independente ou evidência causal da eficácia do template.

## Entrega e reprodução

Arquivo demonstrável: frontend/Portal_B2B_Demonstracao.html. Um comando a partir de frontend: `python EXECUTAR_CONTINUIDADE.py`. Logs e códigos: `07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA/execucao-20261026T122511500122Z/EXECUCAO.json`. Provas completas finais: `07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/evidencias-66/avaliacao66-2026-10-26T12-25-13-533Z`. Matriz: CONTINUIDADE_AUTONOMA/AVALIACAO_66_CONTINUIDADE.csv. Resumo conferido: CONSOLIDACAO_VERIFICADA.json.

Launcher preserva CMD e instrumento originais, não contém caminho pessoal fixo e só encerra árvore de processo própria quando necessário. Produz ZIP com teste CRC e hashes; manifestos não se incluem a si mesmos para evitar dependência circular. Pacote final acadêmico contém fontes, documentos, provas novas e suplementos; node_modules e ZIPs internos duplicados são omitidos do pacote final. npm restaura dependências fixadas.

PDFs/slides recebidos continuam identificados pela versão original. Suplementos datados de continuidade devem acompanhá-los. O modelo Markdown permanece obrigatório e editável.

## Limites e pendências externas

Anúncio efetivo por leitor de tela; revisão humana das rubricas, semântica/contraste e legibilidade; identificação de QA independente e parecer; aprovação real do recorte/decisões; contribuições da dupla com atribuição verificável; fonte original/EAD; anexo histórico ausente. Não foram inventadas assinaturas, participação ou acesso ao professor. Não foram implementados backend, autenticação, pagamentos, GPS ou integrações.

Skills subagent-orchestration, caveman, writing-plans, systematic-debugging e verification-before-completion aplicadas. token-economy, memory-management e context-mode não localizadas; busca/leitura direcionadas aplicadas como equivalente possível. Memória específica deste projeto não localizada; nenhuma decisão de FULL/MINI/Eonix transferida. Revisão por subagente foi técnica, não humana.
