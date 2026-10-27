# Relatório técnico do experimento — Portal B2B UX

**Equipe:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. **Rodada:** R2-20261026T193414Z. **Data:** 2026-10-26T17:32:03.389990-03:00 (America/Sao_Paulo). Os nomes identificam integrantes informados; não atribuem assinaturas ou avaliações humanas não realizadas.

## Resumo e conclusão
A geração nova por LLM foi executada e o limiar técnico de 85% foi observado na avaliação por agente distinto. Isso não representa homologação humana ou conformidade integral. A medida nova é **58/66 = 87,88%**. O limiar foi observado. Prontidão: **BLOQUEADA**. A geração anterior 1.2.5 e seus 87,88% exploratórios não foram reutilizados como resultado desta rodada.

## 1. Problema e objetivo
Investigar se uma especificação padronizada em Markdown, produzida por um processo explícito de análise de requisitos, orienta uma LLM na criação de software com conformidade mínima de 85% no recorte de sete interfaces UX/frontend. Não se mede backend, autenticação real, emissão fiscal, pagamento, GPS ou integração global.

## 2. Hipóteses
H0 operacional: C < 85%. H1 operacional: C >= 85%. São decisões descritivas sobre este produto e inventário; não se realizou teste estatístico de significância, amostragem probabilística, grupo de controle ou comparação causal entre templates.

## 3. Método e instrumentos
Um protocolo técnico prospectivo 1.3.1, escrito antes da geração R2, congelou 66 IDs, pesos iguais, notas A/B, orçamento e controles. Os documentos v1.1 e suas obrigações foram copiados sem mudança. A mudança prospectiva autorizou execução por agentes, preservando aprovações externas como não registradas. Não se afirma que os gates humanos do protocolo histórico foram cumpridos.
Instrumentos: Markdown/CSV/JSON congelados; agente gerador worker com fork_turns=none; agente avaliador distinto sem permissão de escrita no produto; instrumentos e provas preservados em `../instrumentos/avaliador/` e `../evidencias/avaliador/`; conferência independente de cobertura, arquivos, hashes e aritmética pelo consolidador do parent.

## 4. Variáveis, controles e ambiente
Tratamento: especificação preenchida, template, contratos, fixtures, imagens e prompt enumerados antes da execução. Resposta: notas por ID, C e críticos zero. Controles: mesma entrada, dados sintéticos, relógios de cenário, critérios, pesos e regras de evidência. Unidade: um frontend novo; não há replicação suficiente para generalização.
Ambiente de preparação e parâmetros conhecidos: `../AMBIENTE_PRE_REGISTRADO.json`. Modelo do gerador da delegação: backend não exposto; não se inferiu o modelo da CLI. Temperatura, seed e versão comercial de backend não disponíveis. O identificador do agente e a entrada de disparo estão em `../execucao/REGISTRO_GERADOR.json` e `../execucao/PROMPT_DISPARO.txt`. Essa ausência limita reprodutibilidade exata da geração; não foi ocultada.

## 5. Insumos e baseline
`../BASELINE_R2.json` enumera 24 arquivos, SHA256, 66 pesos iguais, IDs críticos e horário de congelamento. Estado: CONGELADA_PARA_EXECUCAO_TECNICA. Aprovação humana dos requisitos, aceite docente e QA humano continuam não registrados. A autorização do usuário para executar está preservada, sem ser convertida em assinatura de terceiros.

## 6. Procedimento realmente executado e geração LLM
A tentativa R1 via CLI 0.160.1 foi preservada separadamente. Tentativa 01 falhou por posição de argumento; tentativa 02 não inicializou estado por permissão; tentativa 03 iniciou uma sessão mas sua política recusou comandos, sem gerar produto. R1 não tem percentual de conformidade: ausência de produto/avaliação não é 0%.
Antes de gerar código, R2 foi criada como nova rodada com a troca de ferramenta documentada. O worker recebeu apenas o prompt e a entrada da rodada em fork sem histórico desta conversa, com proibição de consultar fontes/testes/resultados do piloto. Essa restrição é instrucional, não sandbox físico de leitura. Seu handoff registra comandos, testes e limitações. Não houve correção do produto pelo parent ou avaliador após endpoint.
O produto novo é identificado por 9 hashes em `../execucao/MANIFESTO_PRODUTO_FINAL.json`. A mesma lista foi conferida durante a avaliação. O código do piloto não foi apresentado como código gerado na R2.

## 7. Avaliação dos 66 critérios
A avaliação foi executada somente após endpoint e congelamento do produto. O agente avaliador é distinto do gerador; ambos pertencem ao mesmo ecossistema e não constituem QA humano ou independência organizacional. Para cada ID foram preservados descrição, obrigação A/B, método, observação, evidências e justificativa em `../avaliacao/resultado_final.json`; CSV legível em `../avaliacao/AVALIACAO_66_R2.csv`.
Nota 1 exige A e B integralmente comprovados; 0,5 exige A integral e B efetivamente testado com falha; 0 por falha A ou evidência incompleta. Os aceites humanos previstos não foram substituídos por automação ou inspeção do agente. Falhas de instrumento foram tratadas separadamente e não convertidas em aprovações.
Foram executados 94 checks independentes de domínio e 29 grupos únicos de navegador, com 955 asserts nas execuções mais recentes desses grupos. São quantidades de instrumentos, não critérios adicionais. O conjunto usa uma execução inicial e repetições/complementos dirigidos; não se alega uma execução monolítica final. Há 88 capturas, incluindo índice de 21 combinações obrigatórias (sete rotas × três resoluções), sete capturas de reflow em 320 CSS px e sete com zoom CSS. Zoom CSS não equivale a zoom nativo do navegador em 200%.
O endpoint do gerador foi registrado em 2026-10-26T19:58:27.217Z; o avaliador finalizou em 2026-10-26T20:24:25Z. A avaliação usou Windows x64, Node 24.22.1, Playwright 1.62.1 e Chrome 155.0.8059.86 headless, locale pt-BR e timezone America/Sao_Paulo, com contextos adicionais de datas em America/Los_Angeles e Asia/Tokyo. O gerador registrou Node 24.13.1. O servidor foi local e foi encerrado; não houve publicação.

## 8. Resultados e cálculo
`C = 100 × soma(notas) / 66 = 100 × 58 / 66 = 87,88%`. Valor racional exato do percentual: `2900/33`. A comparação com 85 foi feita antes do arredondamento. Foram 58 notas 1, 0 notas 0,5 e 8 notas zero. O denominador não foi reduzido.

| Categoria | N | Pontos | Conformidade |
|---|---:|---:|---:|
| GLOBAL | 12 | 8 | 66.67% |
| DASH | 7 | 5 | 71.43% |
| FOR | 8 | 8 | 100.00% |
| DEM | 8 | 8 | 100.00% |
| NEG | 8 | 7 | 87.50% |
| PED | 7 | 7 | 100.00% |
| FRT | 8 | 8 | 100.00% |
| RAS | 8 | 7 | 87.50% |

Críticos com zero: UX-GLB-09, UX-GLB-10. A regra de críticos bloqueia prontidão separadamente do limiar. Testes unitários, capturas ou arquivos de prova não acrescentam pontos ao denominador.

### Critérios não integralmente comprovados
| ID | Nota | A / B | Justificativa |
|---|---:|---|---|
| UX-GLB-08 | 0 | NAO_COMPROVADO / NAO_COMPROVADO | Confirmação humana exigida ausente; automação/inspeção por agente é apenas auxiliar. Ambos os aceites ficam não comprovados e nota zero. |
| UX-GLB-09 | 0 | NAO_COMPROVADO / NAO_COMPROVADO | Confirmação humana exigida ausente; automação/inspeção por agente é apenas auxiliar. Ambos os aceites ficam não comprovados e nota zero. |
| UX-GLB-10 | 0 | NAO_COMPROVADO / NAO_COMPROVADO | Confirmação humana exigida ausente; automação/inspeção por agente é apenas auxiliar. Ambos os aceites ficam não comprovados e nota zero. |
| UX-GLB-11 | 0 | NAO_COMPROVADO / NAO_COMPROVADO | Confirmação humana exigida ausente; automação/inspeção por agente é apenas auxiliar. Ambos os aceites ficam não comprovados e nota zero. |
| UX-DASH-01 | 0 | NAO_COMPROVADO / NAO_COMPROVADO | Confirmação humana exigida ausente; automação/inspeção por agente é apenas auxiliar. Ambos os aceites ficam não comprovados e nota zero. |
| UX-DASH-03 | 0 | NAO_COMPROVADO / NAO_COMPROVADO | Confirmação humana exigida ausente; automação/inspeção por agente é apenas auxiliar. Ambos os aceites ficam não comprovados e nota zero. |
| UX-NEG-03 | 0 | NAO_COMPROVADO / NAO_COMPROVADO | Confirmação humana exigida ausente; automação/inspeção por agente é apenas auxiliar. Ambos os aceites ficam não comprovados e nota zero. |
| UX-RAS-06 | 0 | NAO_COMPROVADO / NAO_COMPROVADO | Confirmação humana exigida ausente; automação/inspeção por agente é apenas auxiliar. Ambos os aceites ficam não comprovados e nota zero. |

## 9. Separação do histórico
| Série | Resultado | Interpretação |
|---|---|---|
| Piloto UX, produto 1.2.5 | 58/66 = 87,88% | Histórico exploratório, não nova geração |
| Sensibilidade histórica com pesos 2/1 | 69/79 = 87,34% | Análise secundária posterior aos resultados |
| R1 via CLI | Sem produto e sem percentual | Bloqueio de infraestrutura/política preservado |
| R2 por delegação | 58/66 = 87,88% | Nova geração e avaliação prospectiva técnica |

## 10. Discussão, limitações e ameaças à validade
O resultado representa um caso e o contexto enumerado; não prova que qualquer LLM, projeto ou preenchimento futuro atingirá 85%. A identidade de backend do gerador não foi exposta. Agentes compartilham ecossistema de ferramentas; revisão distinta não equivale a revisor humano. A leitura permitida do README do produto expôs incidentalmente ao avaliador um resumo dos testes internos do gerador. Portanto, a avaliação não foi cega; o avaliador registrou a exposição, não consultou os testes/logs do gerador e não usou esse resumo como prova. A granularidade dos critérios e dependências afeta a medida. Avaliações manuais previstas permanecem pendentes sem evidência humana real. Aprovações acadêmicas não foram presumidas.
Não há alegação de superioridade causal do processo, conformidade WCAG integral, rastreamento real, segurança de backend ou software produtivo completo. Provas e hashes demonstram integridade de registros, não autenticidade de assinatura ou suficiência semântica automática.
O primeiro bootstrap do avaliador teve loopback negado no sandbox. Uma repetição em contexto local com elevação autorizada passou. O evento inicial, erro e horário foram preservados, mas o arquivo de trace de nome fixo foi sobrescrito pelo bootstrap bem sucedido. Portanto, não se afirma preservação de todos os traces iniciais. Demais adaptações de instrumentos e tentativas constam no relatório operacional, sem edição do produto. O manifesto original do avaliador é um retrato do seu horário; a verificação final distingue arquivos derivados pelo parent que foram consolidados depois. O manifesto final do pacote registra os bytes efetivamente entregues.
O mesmo percentual do piloto é uma coincidência explicada pelos mesmos oito aceites humanos sem comprovação: os produtos e as evidências são distintos. A comparação de hashes encontrou somente fixtures.json idêntico à origem, como previsto pela entrada congelada. Essa comparação não prova isolamento físico nem ausência de semelhança semântica.

## 11. Melhorias propostas
Usar as falhas e lacunas da tabela por ID para priorizar clareza da especificação e tratamento de comportamentos omitidos. Qualquer alteração de requisito exigirá nova baseline; qualquer correção de código posterior ao endpoint será M1 identificada, com reteste e sem substituir os dados da R2. Completar avaliações humanas de teclado, contraste, zoom/legibilidade, interpretação visual e leitor de tela antes de alegar prontidão segundo o protocolo. Uma revisão dirigida adicional do parent reproduziu perda de um centavo em orderTotals com somas acima de Number.MAX_SAFE_INTEGER, fora dos valores das fixtures; a prova e o limite estão em ../execucao/REVISAO_DELTA_PARENT.md. Nenhum novo critério foi criado por esse achado e nenhuma correção foi aplicada ao produto congelado.

## 12. Conclusão científica
A geração nova por LLM foi executada e o limiar técnico de 85% foi observado na avaliação por agente distinto. Isso não representa homologação humana ou conformidade integral. A decisão de limiar é ATINGIDO; a decisão de prontidão é BLOQUEADA; homologação humana não realizada. O aceite acadêmico cabe ao professor, com conhecimento do recorte e das limitações.

## 13. Reprodutibilidade
Verificar baseline e produto e recalcular notas: a partir da raiz da rodada, executar `python instrumentos/verificar_e_recalcular.py`. Esse comando confere estrutura/hashes/aritmética e não repete navegação nem substitui julgamento das provas. Para repetir avaliação, seguir `../instrumentos/avaliador/README_REPRODUCAO.md` e `../evidencias/avaliador/COMANDOS_AVALIACAO.md`, o registro de ambiente do avaliador e o README do produto. Uma nova geração exige nova identificação e protocolo preservado, e pode produzir código diferente. Reexecutar instrumentos gera arquivos novos; verificar o manifesto do pacote antes dessas operações.
O pacote mantém entrada congelada, registros R1, prompt R2, produto novo, avaliação dos 66 IDs, provas e esta consolidação em pastas separadas. Nenhuma operação Git de escrita ou publicação foi necessária.
