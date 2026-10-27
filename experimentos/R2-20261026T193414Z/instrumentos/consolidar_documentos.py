"""Consolida a entrega somente depois de existir avaliação real verificada."""
from pathlib import Path
from datetime import datetime,timezone,timedelta
import csv,hashlib,json,shutil
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'entrega';OUT.mkdir(exist_ok=True)
summary=json.loads((ROOT/'avaliacao/RESUMO_VERIFICADO.json').read_text(encoding='utf-8'))
result=json.loads((ROOT/'avaliacao/resultado_final.json').read_text(encoding='utf-8'))
baseline=json.loads((ROOT/'BASELINE_R2.json').read_text(encoding='utf-8'))
product=json.loads((ROOT/'execucao/MANIFESTO_PRODUTO_FINAL.json').read_text(encoding='utf-8'))
for name in ['01_PROCESSO_ANALISE_DE_REQUISITOS.md','02_MODELO_PADRAO_REQUISITOS_LLM.md','03_GUIA_DE_PREENCHIMENTO.md']:
    shutil.copy2(ROOT/'entrada/01_ENTREGAS_EDI'/name,OUT/name)
process=OUT/'01_PROCESSO_ANALISE_DE_REQUISITOS.md'
prefix='''> Atualização desta entrega: o texto original v1.1 abaixo foi preservado. A execução técnica prospectiva corrente segue o protocolo 1.3.1 em `../PROTOCOLO_R2.md`, com geração e avaliação por agentes distintos, sem aprovação humana presumida. Estado e resultados atuais estão no relatório 04 desta pasta. As declarações pré-experimentais do texto original retratam sua data; não anulam a execução nova nem ratificam decisões externas.

'''
process.write_text(prefix+process.read_text(encoding='utf-8'),encoding='utf-8')
threshold='foi observado' if summary['limiar_85_observado'] else 'não foi observado'
conclusion=('A geração nova por LLM foi executada e o limiar técnico de 85% foi observado na avaliação por agente distinto. Isso não representa homologação humana ou conformidade integral.' if summary['limiar_85_observado'] else 'A geração nova por LLM foi executada, mas não foi comprovada geração com conformidade mínima de 85% nesta rodada. A hipótese operacional H1 não foi sustentada pelos dados da R2.')
cat='\n'.join(f"| {k} | {v['N']} | {v['pontos']} | {v['percentual']:.2f}% |" for k,v in summary['categorias'].items())
flat=lambda value:' '.join(str(value).split()).replace('|','/')
bad='\n'.join(f"| {r['id']} | {r['nota']} | {r['A']['estado']} / {r['B']['estado']} | {flat(r['justificativa'])} |" for r in result['criterios'] if r['nota']!=1)
report=f'''# Relatório técnico do experimento — Portal B2B UX

**Equipe:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. **Rodada:** {baseline['rodada']}. **Data:** {datetime.now(timezone(timedelta(hours=-3))).isoformat()} (America/Sao_Paulo). Os nomes identificam integrantes informados; não atribuem assinaturas ou avaliações humanas não realizadas.

## Resumo e conclusão
{conclusion} A medida nova é **{summary['numerador']}/66 = {summary['percentual_formatado']}**. O limiar {threshold}. Prontidão: **{summary['prontidao']}**. A geração anterior 1.2.5 e seus 87,88% exploratórios não foram reutilizados como resultado desta rodada.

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
`../BASELINE_R2.json` enumera {len(baseline['arquivos'])} arquivos, SHA256, 66 pesos iguais, IDs críticos e horário de congelamento. Estado: CONGELADA_PARA_EXECUCAO_TECNICA. Aprovação humana dos requisitos, aceite docente e QA humano continuam não registrados. A autorização do usuário para executar está preservada, sem ser convertida em assinatura de terceiros.

## 6. Procedimento realmente executado e geração LLM
A tentativa R1 via CLI 0.160.1 foi preservada separadamente. Tentativa 01 falhou por posição de argumento; tentativa 02 não inicializou estado por permissão; tentativa 03 iniciou uma sessão mas sua política recusou comandos, sem gerar produto. R1 não tem percentual de conformidade: ausência de produto/avaliação não é 0%.
Antes de gerar código, R2 foi criada como nova rodada com a troca de ferramenta documentada. O worker recebeu apenas o prompt e a entrada da rodada em fork sem histórico desta conversa, com proibição de consultar fontes/testes/resultados do piloto. Essa restrição é instrucional, não sandbox físico de leitura. Seu handoff registra comandos, testes e limitações. Não houve correção do produto pelo parent ou avaliador após endpoint.
O produto novo é identificado por {len(product['arquivos'])} hashes em `../execucao/MANIFESTO_PRODUTO_FINAL.json`. A mesma lista foi conferida durante a avaliação. O código do piloto não foi apresentado como código gerado na R2.

## 7. Avaliação dos 66 critérios
A avaliação foi executada somente após endpoint e congelamento do produto. O agente avaliador é distinto do gerador; ambos pertencem ao mesmo ecossistema e não constituem QA humano ou independência organizacional. Para cada ID foram preservados descrição, obrigação A/B, método, observação, evidências e justificativa em `../avaliacao/resultado_final.json`; CSV legível em `../avaliacao/AVALIACAO_66_R2.csv`.
Nota 1 exige A e B integralmente comprovados; 0,5 exige A integral e B efetivamente testado com falha; 0 por falha A ou evidência incompleta. Os aceites humanos previstos não foram substituídos por automação ou inspeção do agente. Falhas de instrumento foram tratadas separadamente e não convertidas em aprovações.
Foram executados 94 checks independentes de domínio e 29 grupos únicos de navegador, com 955 asserts nas execuções mais recentes desses grupos. São quantidades de instrumentos, não critérios adicionais. O conjunto usa uma execução inicial e repetições/complementos dirigidos; não se alega uma execução monolítica final. Há 88 capturas, incluindo índice de 21 combinações obrigatórias (sete rotas × três resoluções), sete capturas de reflow em 320 CSS px e sete com zoom CSS. Zoom CSS não equivale a zoom nativo do navegador em 200%.
O endpoint do gerador foi registrado em 2026-10-26T19:58:27.217Z; o avaliador finalizou em 2026-10-26T20:24:25Z. A avaliação usou Windows x64, Node 24.22.1, Playwright 1.62.1 e Chrome 155.0.8059.86 headless, locale pt-BR e timezone America/Sao_Paulo, com contextos adicionais de datas em America/Los_Angeles e Asia/Tokyo. O gerador registrou Node 24.13.1. O servidor foi local e foi encerrado; não houve publicação.

## 8. Resultados e cálculo
`C = 100 × soma(notas) / 66 = 100 × {summary['numerador']} / 66 = {summary['percentual_formatado']}`. Valor racional exato do percentual: `{summary['percentual_fracao']}`. A comparação com 85 foi feita antes do arredondamento. Foram {len(summary['aprovados'])} notas 1, {len(summary['parciais'])} notas 0,5 e {len(summary['reprovados'])+len(summary['nao_comprovados'])} notas zero. O denominador não foi reduzido.

| Categoria | N | Pontos | Conformidade |
|---|---:|---:|---:|
{cat}

Críticos com zero: {', '.join(summary['criticos_zero']) or 'nenhum'}. A regra de críticos bloqueia prontidão separadamente do limiar. Testes unitários, capturas ou arquivos de prova não acrescentam pontos ao denominador.

### Critérios não integralmente comprovados
| ID | Nota | A / B | Justificativa |
|---|---:|---|---|
{bad or '| — | — | — | Nenhum identificado |'}

## 9. Separação do histórico
| Série | Resultado | Interpretação |
|---|---|---|
| Piloto UX, produto 1.2.5 | 58/66 = 87,88% | Histórico exploratório, não nova geração |
| Sensibilidade histórica com pesos 2/1 | 69/79 = 87,34% | Análise secundária posterior aos resultados |
| R1 via CLI | Sem produto e sem percentual | Bloqueio de infraestrutura/política preservado |
| R2 por delegação | {summary['numerador']}/66 = {summary['percentual_formatado']} | Nova geração e avaliação prospectiva técnica |

## 10. Discussão, limitações e ameaças à validade
O resultado representa um caso e o contexto enumerado; não prova que qualquer LLM, projeto ou preenchimento futuro atingirá 85%. A identidade de backend do gerador não foi exposta. Agentes compartilham ecossistema de ferramentas; revisão distinta não equivale a revisor humano. A leitura permitida do README do produto expôs incidentalmente ao avaliador um resumo dos testes internos do gerador. Portanto, a avaliação não foi cega; o avaliador registrou a exposição, não consultou os testes/logs do gerador e não usou esse resumo como prova. A granularidade dos critérios e dependências afeta a medida. Avaliações manuais previstas permanecem pendentes sem evidência humana real. Aprovações acadêmicas não foram presumidas.
Não há alegação de superioridade causal do processo, conformidade WCAG integral, rastreamento real, segurança de backend ou software produtivo completo. Provas e hashes demonstram integridade de registros, não autenticidade de assinatura ou suficiência semântica automática.
O primeiro bootstrap do avaliador teve loopback negado no sandbox. Uma repetição em contexto local com elevação autorizada passou. O evento inicial, erro e horário foram preservados, mas o arquivo de trace de nome fixo foi sobrescrito pelo bootstrap bem sucedido. Portanto, não se afirma preservação de todos os traces iniciais. Demais adaptações de instrumentos e tentativas constam no relatório operacional, sem edição do produto. O manifesto original do avaliador é um retrato do seu horário; a verificação final distingue arquivos derivados pelo parent que foram consolidados depois. O manifesto final do pacote registra os bytes efetivamente entregues.
O mesmo percentual do piloto é uma coincidência explicada pelos mesmos oito aceites humanos sem comprovação: os produtos e as evidências são distintos. A comparação de hashes encontrou somente fixtures.json idêntico à origem, como previsto pela entrada congelada. Essa comparação não prova isolamento físico nem ausência de semelhança semântica.

## 11. Melhorias propostas
Usar as falhas e lacunas da tabela por ID para priorizar clareza da especificação e tratamento de comportamentos omitidos. Qualquer alteração de requisito exigirá nova baseline; qualquer correção de código posterior ao endpoint será M1 identificada, com reteste e sem substituir os dados da R2. Completar avaliações humanas de teclado, contraste, zoom/legibilidade, interpretação visual e leitor de tela antes de alegar prontidão segundo o protocolo. Uma revisão dirigida adicional do parent reproduziu perda de um centavo em orderTotals com somas acima de Number.MAX_SAFE_INTEGER, fora dos valores das fixtures; a prova e o limite estão em ../execucao/REVISAO_DELTA_PARENT.md. Nenhum novo critério foi criado por esse achado e nenhuma correção foi aplicada ao produto congelado.

## 12. Conclusão científica
{conclusion} A decisão de limiar é {'ATINGIDO' if summary['limiar_85_observado'] else 'NÃO ATINGIDO'}; a decisão de prontidão é {summary['prontidao']}; homologação humana não realizada. O aceite acadêmico cabe ao professor, com conhecimento do recorte e das limitações.

## 13. Reprodutibilidade
Verificar baseline e produto e recalcular notas: a partir da raiz da rodada, executar `python instrumentos/verificar_e_recalcular.py`. Esse comando confere estrutura/hashes/aritmética e não repete navegação nem substitui julgamento das provas. Para repetir avaliação, seguir `../instrumentos/avaliador/README_REPRODUCAO.md` e `../evidencias/avaliador/COMANDOS_AVALIACAO.md`, o registro de ambiente do avaliador e o README do produto. Uma nova geração exige nova identificação e protocolo preservado, e pode produzir código diferente. Reexecutar instrumentos gera arquivos novos; verificar o manifesto do pacote antes dessas operações.
O pacote mantém entrada congelada, registros R1, prompt R2, produto novo, avaliação dos 66 IDs, provas e esta consolidação em pastas separadas. Nenhuma operação Git de escrita ou publicação foi necessária.
'''
(OUT/'04_RELATORIO_TECNICO_EXPERIMENTO.md').write_text(report,encoding='utf-8')
check=f'''# Atendimento ao enunciado e pendências

| Item | Classificação | Evidência e limite |
|---|---|---|
| Processo de análise | ATENDIDO | Entrega 01, sete fases e gates |
| Modelo Markdown | ATENDIDO | Entrega 02, genérico e editável |
| Instruções de preenchimento | ATENDIDO | Entrega 03, campos, exemplos e revisão |
| Geração real por LLM | ATENDIDO NA EXECUÇÃO TÉCNICA | Produto R2 e handoff; backend não exposto |
| Método científico aplicado | ATENDIDO NO EXPERIMENTO TÉCNICO | Protocolo prospectivo, geração, medição e conclusão; limites explicitados |
| Reprodutibilidade exata da geração | PARCIALMENTE ATENDIDO | Backend do modelo não exposto; entradas e avaliação preservadas |
| Conformidade mínima 85% na nova geração | {'ATENDIDO NUMERICAMENTE NO RECORTE TÉCNICO' if summary['limiar_85_observado'] else 'NÃO COMPROVADO'} | R2: {summary['numerador']}/66 = {summary['percentual_formatado']} |
| Prontidão pelo protocolo do grupo | {summary['prontidao']} | Críticos zero: {', '.join(summary['criticos_zero']) or 'nenhum'} |
| Homologação humana/docente | NÃO COMPROVADO | Nenhuma assinatura ou aceite inventado |

Na transcrição fornecida não constam exigências literais de grupo de controle, p-valor, 100%, deploy ou todos os serviços backend. QA independente humano, ratificação e barreira de críticos são controles do grupo; foram distinguidos das exigências transcritas. A transcrição não foi confirmada em fonte oficial e o formato final de submissão no EAD não foi consultado.

## Verificações humanas remanescentes
Para GLB-08, registrar pessoa/data/versão/leitor de tela, sequência e anúncio realmente ouvido; DOM aria-live sozinho não comprova. Para GLB-09, percorrer rotas/formulários/modais por Tab/Shift+Tab/Enter/Space/Escape, registrar ordem, contenção e retorno ao gatilho. Para GLB-10, conferir semântica/foco e cada nó de contraste inconclusivo, preservando medidas. Para GLB-11, revisar as 21 combinações e zoom nativo 200%/reflow. Para DASH-01/03, NEG-03 e RAS-06, registrar leitura/entendimento dos conteúdos nas condições literais A/B. Cada aprovação deve ter nome, data, versão, passos, obtido e prova. Sem execução, não marcar aprovado.

## Declaração final
{conclusion}
'''
(OUT/'CHECKLIST_PROFESSOR.md').write_text(check,encoding='utf-8')
(OUT/'LEIA_PRIMEIRO.md').write_text(f'''# Entrega consolidada EDI — Portal B2B UX

Integrantes: Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

As quatro entregas acadêmicas são os arquivos 01, 02, 03 e 04 desta pasta. O modelo 02 deve ser entregue em Markdown; PDF não o substitui. Consulte CHECKLIST_PROFESSOR.md para situação e limites.

Resultado novo: **{summary['numerador']}/66 = {summary['percentual_formatado']}**. {conclusion}

Produto R2 novo em ../produto, com instruções próprias. Piloto 1.2.5 permanece no pacote original; seu resultado histórico 87,88% não foi transferido para R2. R1 bloqueada está preservada como pasta irmã. Entrada congelada, logs, evidências, avaliação e instrumentos estão separados na raiz desta rodada.

Recalcular/verificar: `python instrumentos/verificar_e_recalcular.py` a partir da raiz R2. Não confundir esse recálculo com nova geração ou nova execução de navegador. A apresentação final desta entrega deve ser lida junto do relatório, sem substituir o modelo Markdown.

Os caminhos históricos mencionados nos textos originais 01–03 referem-se ao pacote de origem. Nesta entrega, a [instância preenchida](../entrada/02_ESTUDO_DE_CASO_UX/05_REQUISITOS_PREENCHIDOS_PORTAL_B2B_UX.md), o [contrato operacional](../entrada/02_ESTUDO_DE_CASO_UX/06_DECISOES_E_CONTRATOS_UX.md), o [inventário](../entrada/03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv) e as [rubricas](../entrada/03_EXPERIMENTO/05_CASOS_E_RUBRICAS.md) estão nas cópias congeladas de entrada. Consultar esses links para aplicar os exemplos sem depender da pasta antiga.
''',encoding='utf-8')
print(json.dumps({'relatorio':str(OUT/'04_RELATORIO_TECNICO_EXPERIMENTO.md'),'resultado':summary['percentual_formatado'],'limiar':summary['limiar_85_observado']},ensure_ascii=True))
