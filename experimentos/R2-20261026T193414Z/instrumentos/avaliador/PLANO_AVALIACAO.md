# Plano independente de avaliação R2

Preparado a partir dos insumos congelados, antes de abrir o produto. A avaliação pertence a agente distinto do gerador; não constitui QA humano ou organizacional. Nenhum teste, resultado ou código do piloto foi consultado.

## Autoridade e integridade

- Protocolo R2 1.3.1 prevalece sobre estados históricos dos documentos candidatos. Inventário fixo: 66 IDs, pesos 1, obrigações A/B inalteradas.
- Conferir 24 hashes da baseline antes da avaliação. Manifestar produto antes/depois, excluindo apenas artefatos de runtime explicitamente documentados. Não editar produto, entrada, protocolo ou baseline.
- Aguardar mensagem expressa de endpoint/congelamento do parent. Nunca fornecer feedback ao gerador durante a geração.
- Reutilização registrada: somente `preparar.py`, instrumento genérico escrito por este avaliador para R1, foi copiado para R2; alterou-se o nome da baseline. Não foram copiados produto, resultados ou testes de outro gerador.

## Instrumentação e registro

Adaptar somente seletores e mecanismo de acesso ao runtime observado. Registrar cada adaptação. Executar Chromium em contexto isolado com timezone America/Sao_Paulo; rejeitar requisições externas, registrar erros de console/rede e downloads. Manter evidência JSON/DOM, screenshots por cenário e traces dos fluxos.

Para cada subaceite registrar obrigação literal, estado PASSOU/FALHOU/NAO_COMPROVADO, resultado observado, evidências locais existentes, método e arquivo/funcionalidade. Exceções de instrumento ficam em arquivo separado e não viram falha ou aprovação automática do produto. Se seletor falhar, investigar DOM e repetir instrumento adaptado preservando tentativa anterior.

## Sequência

1. Inspeção de bootstrap e instruções de execução, sem modificar código. Preparar servidor/harness fora do produto quando necessário.
2. Abrir sete rotas com perfis NAV-01; validar shell, reload/back, links internos, perfil incompatível, rota desconhecida e destinos fora do recorte.
3. Dashboard: quatro KPIs/base/período, tabelas/amostras, histórico ordenado e relógio, ação Nova demanda e abandono.
4. Fornecimentos: oito registros, KPIs, filtros cumulativos/acento/caixa/vazio/reset, drawer/foco/abandono, obrigatórios e 0/-1/precisões, publicação e duplicação, sessão/reset, FOR-PAG 10+2 e retorno à FOR-A.
5. Demanda: cinco campos, quantidade/data, tipos exclusivos, salto de recorrência, semanal/quinzenal/mensal, fim menor/igual/maior à primeira entrega, resumo antes/depois, rascunho/reload/reset, revisão/publicação, erro/retry/duplicação.
6. Negociação: dados e três propostas, matemática e CIF/FOB, ordenação/empate/seleção/foco, contraproposta sem seleção/valor/prazo/500/501/cancelamento, seleção explícita/cancelamento/duplo envio, expiração antes/no limite/após com tela aberta e encerramento.
7. Pedido: identificação/status/timeline, linhas e centavos, cálculo half-up com 1,005 x 1,00, frete uma vez, fornecedor/destino/cenário, eventos futuros/timezone, avisos de download/contato e rede.
8. Fretes: 12 cargas/ordem/empate/contador, quatro filtros AND e dia/acento/vazio/limpeza, seleção de duas cargas, limites valor/datas/validade/observação 500 e 501, sucesso/ID/vínculo/duplo envio/falha/retry, troca com edição continuar/descartar.
9. Tracking: indicadores separados, relógio relativo antes/depois, mapa/fallback, eventos e última atualização, carga/conversão/cenário, motorista fictício, quatro avisos de documentos/teclado/rede, ocorrência vazio/1/500/501/cancelamento/falha/retry/vínculo.
10. Estados globais: loading 800ms, falha de leitura/envio, retry uma vez sem loop, vazios e formulário preservado. Cada obrigação que diz todas as telas exige todas.
11. Capturar 21 combinações de sete rotas x 1440x900/768x1024/390x844, mais 320 CSS px e zoom 200%; examinar overflow, ações e teclado como evidência auxiliar. Verificações humanas exigidas continuam pendentes.
12. Consolidar 66 linhas, validar arquivos de prova, recalcular notas e C, identificar críticos zero. Verificar integridade final de produto e baseline.

## Rubrica fixa

Nota 1: A e B completos e comprovados. Nota 0,5: A completo e B efetivamente executado com falha documentada. Nota 0: falha A ou qualquer prova insuficiente. Sem avaliação real: notas e C nulos.

Ausência de humano real mantém NAO_COMPROVADO e zero nos critérios UX-GLB-08/09/10/11, UX-DASH-01/03, UX-NEG-03 e UX-RAS-06. Outros métodos com conferência humana necessária também serão preservados como tal. Inspeção pelo agente não substitui humano.

C = 100 * soma(notas) / 66. Crítico zero bloqueia prontidão independentemente do percentual. Atingir 85% não equivale a homologação ou certificação WCAG. Não alterar critérios após observar produto.

## Ocorrências de preparação

- R1: preparação inicial executada; baseline 24/24 hashes íntegros. Parent comunicou bloqueio da CLI antes de produzir código e transferiu avaliação para R2. Produto R1 não foi aberto pelo avaliador.
- R1: um comando de extração PowerShell perdeu `$_` por expansão da shell externa e produziu erros de instrumento; leitura corrigida com Python. Não houve execução de produto nem pontuação associada.
- R2: baseline 24/24 hashes íntegros; matriz com 66 IDs, A/B e notas nulas preparada. Modelo de backend do agente gerador não foi inferido a partir da CLI.
