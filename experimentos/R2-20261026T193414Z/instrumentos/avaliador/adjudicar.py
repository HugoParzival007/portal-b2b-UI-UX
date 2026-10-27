import csv, hashlib, json
from pathlib import Path
from datetime import datetime, timezone
ROOT=Path(__file__).resolve().parents[2]
E=ROOT/'evidencias/avaliador'
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
matrix=read(ROOT/'avaliacao/matriz_preparada.json')
runs=[];latest={};all_captures=[]
for file in sorted(E.glob('navegador_*.json')):
    data=read(file)
    if 'results' not in data:continue
    for group in data['results']:
        group['arquivo_resultado']=str(file.relative_to(ROOT)).replace('\\','/')
        group['run']=data['run']
        latest[group['name']]=group
    all_captures.extend(data.get('captures',[]));runs.append({'arquivo':str(file.relative_to(ROOT)).replace('\\','/'),'run':data['run'],'grupos':len(data['results'])})
assert len(latest)==29,len(latest)
assert all(g['status']=='PASSOU' for g in latest.values()),[(n,g['status'])for n,g in latest.items()if g['status']!='PASSOU']
domain=read(E/'dominio.json');assert domain['total']==94 and domain['passed']==94
M={}
def item(id,groups,a,b):M[id]=(groups.split(','),a,b)
item('UX-GLB-01','navegacao_shell,complementos_shell_labels_teclado','Sete rotas conservaram marca, cabeçalho, usuário e navegação; caixas de alinhamento iguais em desktop.','Reload preservou shell/item ativo, navegação de retorno e guarda de abandono foram exercitados; H1 abaixo do cabeçalho.')
item('UX-GLB-02','navegacao_shell,dashboard_dados','Links das sete rotas NAV-01 abriram seus contextos, com perfil explícito quando necessário e retorno.','Produtos/Empresas aria-disabled e explicados; registros sem detalhe indisponíveis; rota desconhecida retornou ao dashboard.')
item('UX-GLB-03','fornecimentos_filtros_paginacao,fretes_filtros_selecao,vazios_perfis_e_limpeza','Consultas locais filtraram fornecimentos/fretes sem alterar a busca global nem a rota.','Limpeza restaurou 8/12 registros e perfil; Enter na busca global apresentou aviso demonstrativo.')
item('UX-GLB-04','fornecimento_formulario,demanda_rascunho_publicacao,negociacao_contraproposta,negociacao_selecao,fretes_envio_falha_duplo,tracking_ocorrencia,tracking_mapa_documentos,complementos_shell_labels_teclado','Fluxos de oferta, demanda, contraproposta, seleção, cotação e ocorrência exibiram avisos de demonstração e confirmações locais.','Perfil sem autenticação, mapa estático e quatro documentos foram rotulados demo; nenhuma requisição externa ou download observado.')
item('UX-GLB-05','estados_globais_sete_telas,loading_falha_todos_formularios,negociacao_selecao','Loading foi observado nas sete telas com atraso de 800 ms e conteúdo apareceu depois.','Duplos cliques reais nos cinco formulários e seleção produziram um registro; campos mantiveram seus valores durante espera.')
item('UX-GLB-06','estados_globais_sete_telas,fornecimento_formulario,demanda_rascunho_publicacao,negociacao_contraproposta,negociacao_selecao,fretes_envio_falha_duplo,tracking_ocorrencia','Falhas injetadas de leitura nas sete telas e envio nos formulários mostraram erro/retry, sem ID ou confirmação de sucesso.','Desligar falha e repetir concluiu uma operação, preservando conteúdo; callbacks de envio e trace não apresentaram loop automático.')
item('UX-GLB-07','estados_globais_sete_telas,vazios_perfis_e_limpeza','Cenários vazios foram abertos em todas as telas com listas; mensagens de ausência registradas em DOM e capturas.','Limpar filtros restaurou 8/12 linhas; novo fornecimento apareceu para fornecedor e ficou ausente no gate de comprador.')
item('UX-GLB-08','fornecimento_formulario,demanda_rascunho_publicacao,negociacao_contraproposta,fretes_envio_falha_duplo,tracking_ocorrencia','Mensagens textuais dos fluxos foram observadas por automação como prova auxiliar.','Não houve humano real para confirmar padrão de anúncio/tecnologia assistiva e leitura sem depender de cor.')
item('UX-GLB-09','matriz_visual_auxiliar,complementos_shell_labels_teclado,tracking_mapa_documentos','Teclado foi exercitado em drawer, filtros de frete e documentos como prova auxiliar; não foi realizada a verificação humana integral das sete telas.','Foco inicial, Escape/retorno e abandono foram exercitados; ordem de leitura e ausência de armadilhas não foram confirmadas por humano.')
item('UX-GLB-10','matriz_visual_auxiliar,fornecimento_formulario,demanda_campos_tipos_resumo,complementos_shell_labels_teclado','Labels e erros associados foram observados em campos testados; confirmação humana integral de foco/nome acessível permaneceu ausente.','Contraste/semântica não tiveram confirmação humana; axe não foi executado. Evidência auxiliar não satisfaz o método completo.')
item('UX-GLB-11','matriz_visual_auxiliar','21 combinações de rota/resolução foram capturadas e medidas sem overflow; leitura e ações primárias não tiveram aceite humano.','Sete capturas em 320 CSS px e sete com zoom CSS 200% são auxiliares; zoom CSS não equivale a homologação de zoom do navegador, sem revisão humana.')
item('UX-GLB-12','conferencia_exata_fixtures,dashboard_dados,tracking_dados_tempo','Fixtures publicadas idênticas à entrada; IDs únicos nos cenários básicos e dados exibidos conferidos com quantidades/valores/datas/referências.','Relativos derivaram dos relógios de abril/setembro; avisos e navegação mantiveram negociação, pedido e tracking como cenários independentes.')
item('UX-DASH-01','dashboard_dados,matriz_visual_auxiliar','H1 único Visão geral e texto de apresentação foram encontrados no DOM.','Legibilidade nas três resoluções não recebeu confirmação humana.')
item('UX-DASH-02','dashboard_dados','Quatro cards exibiram 12/8/15/6 nos indicadores definidos.','Abril/2025, bases 10/7/14/4 e variações 20/14/7/50% foram verificadas, com aviso de amostra das tabelas.')
item('UX-DASH-03','dashboard_dados','Ordem e textos do fluxo foram registrados no DOM, sem confirmação visual humana.','Aviso de fluxo ilustrativo foi encontrado; não houve leitura/aceite humano previsto.')
item('UX-DASH-04','dashboard_dados,conferencia_exata_fixtures','Três linhas de negociações exibiram produto/tipo/fornecedor/valor/status/data conforme fixture.','Abrir NG-2048 navegou para detalhe correto; duas linhas sem detalhe ficaram indisponíveis e explicadas.')
item('UX-DASH-05','dashboard_dados,conferencia_exata_fixtures','Três cotações conferidas em origem/destino/carga/menor valor/status.','Amostra foi rotulada e o link abriu solicitações após troca demo explícita, sem contratação efetiva.')
item('UX-DASH-06','dashboard_dados','Eventos apareceram em ordem decrescente, com há 2/4/6 horas e há 1 dia no relógio de cenário.','PD-4578 identificou AgroBrasil; somente duas atividades com destino interno possuíam links.')
item('UX-DASH-07','navegacao_shell','Nova demanda abriu Informações sem criar registro.','Voltar, continuar editando e descartar foram executados; conteúdo não salvo permaneceu ao continuar.')
item('UX-FOR-01','fornecimentos_filtros_paginacao,fornecimento_formulario,complementos_shell_labels_teclado','KPIs 5 ativos, 6.900 t, 2 em negociação e 3 baixos conferidos no domínio e na lista.','KPIs ficaram iguais sob filtro; publicação de 2 t elevou ativos/estoque/baixo conforme regra da lista completa.')
item('UX-FOR-02','fornecimentos_filtros_paginacao,conferencia_exata_fixtures,matriz_visual_auxiliar','Oito linhas e sete células por linha conferidas literalmente com formatação esperada.','Moeda/quantidade/unidade pt-BR e nomes das ações foram verificados; tabelas utilizam região própria de rolagem nas capturas.')
item('UX-FOR-03','fornecimentos_filtros_paginacao','Busca SOJA + categoria Grãos + status Ativo retornou somente FOR-01.','Consulta inexistente exibiu vazio; limpar restaurou oito; graos e SOJA comprovaram normalização de acento/caixa.')
item('UX-FOR-04','fornecimento_formulario,complementos_shell_labels_teclado','Drawer modal abriu com título/Fechar e foco inicial no produto sobre a lista.','Escape e Fechar devolveram foco; alterações abriram Descartar/Continuar e cada escolha foi executada.')
item('UX-FOR-05','fornecimento_formulario,complementos_shell_labels_teclado','Cinco campos obrigatórios foram exercitados vazios, com labels visíveis e associados.','Domínio aceitou até três casas de quantidade e duas de preço; interface rejeitou excesso e exibiu unidade junto ao preço.')
item('UX-FOR-06','fornecimento_formulario','Campos vazios, quantidade 0/-1/excesso e preço inválido foram bloqueados; nenhuma linha criada, primeiro erro focado.','Correção para soja/2 t/150,00/Sorriso-MT publicou; duplo clique real com atraso criou somente um item.')
item('UX-FOR-07','fornecimento_formulario','Nona linha DEMO-FOR apareceu e houve mensagem Fornecimento publicado em demonstração.','Drawer fechou, KPIs mudaram, navegação preservou nona linha na sessão e reset voltou às oito originais.')
item('UX-FOR-08','fornecimentos_filtros_paginacao','FOR-PAG mostrou 10+2 linhas com 1–10/11–12 de 12 e limites anterior/próximo.','Filtro retornou à página 1; seleção explícita FOR-A + reset mostrou oito e impediu avanço.')
item('UX-DEM-01','demanda_campos_tipos_resumo,complementos_shell_labels_teclado','Stepper mostrou três etapas; dados básicos somente em Informações e frequência/fim em Recorrência.','Única pulou Recorrência/Não aplicável; voltar preservou dados; clique em etapa futura não pulou validação.')
item('UX-DEM-02','demanda_campos_tipos_resumo','Cinco obrigatórios, quantidade positiva e dia mínimo de cenário foram testados na interface e no domínio.','Inválidos mantiveram Informações/erros acessíveis sem criar demanda; t/kg/un foram preservados no resumo.')
item('UX-DEM-03','demanda_campos_tipos_resumo','Apenas um radio ficou marcado para única/recorrente.','Trocar para única dispensou frequência/fim, alterou resumo imediatamente e permitiu revisão.')
item('UX-DEM-04','demanda_campos_tipos_resumo,payload_demanda_unica_sem_recorrencia','Frequências semanal/quinzenal/mensal e fim obrigatórios foram exercitados; quantidade por ocorrência rotulada.','Após recorrente para única, observação CDP somente leitura confirmou payload real sem frequência/fim; revisão/publicação concluídas.')
item('UX-DEM-05','demanda_datas_limites,datas_fuso_dispositivo','Fim 19/04 anterior à primeira entrega 20/04 bloqueou avanço com mensagem exata.','Fim 20/04 e 21/04 permitiram revisão; Los Angeles/Tóquio conservaram datas locais iguais.')
item('UX-DEM-06','demanda_campos_tipos_resumo','Resumo vazio usou Não informado e acompanhou valores preenchidos.','Voltar/editar para Milho, 12,345 kg e 21/04 atualizou revisão sem Soja antiga.')
item('UX-DEM-07','demanda_rascunho_publicacao','Rascunho parcial reabriu na sessão com produto/quantidade preservados.','Aviso anterior ao salvamento explicou memória; reload e reset removeram rascunhos, sem alegar servidor.')
item('UX-DEM-08','demanda_rascunho_publicacao','Revisão publicou DEMO-DEM-001 e segundo envio duplo produziu somente DEMO-DEM-002.','Falha preservou resumo e não criou ID; retry concluiu e confirmou ausência de matching/envio real.')
item('UX-NEG-01','negociacao_propostas_ordenacao,negociacao_expiracao','NG-2048, fases e limite absoluto/contador foram observados no cenário NEG-A.','Relógio demonstrativo avançou até encerramento, mantendo contador zero e motivo de prazo; substituiu fake clock que não avançou o relógio monotônico do produto.')
item('UX-NEG-02','negociacao_propostas_ordenacao,conferencia_exata_fixtures','Três propostas conferidas em reputação/total/preço unitário/prazo/origem/CIF/FOB.','Rótulos de avaliações/verificação fictícias presentes; testes independentes multiplicaram 500 t por cada preço e obtiveram os totais exibidos.')
item('UX-NEG-03','negociacao_propostas_ordenacao,matriz_visual_auxiliar','Selo e preço registrados como prova auxiliar; percepção de destaque não teve confirmação humana.','CIF/FOB e aviso de ausência de custo posto foram encontrados, sem leitura/aceite humano previsto.')
item('UX-NEG-04','negociacao_propostas_ordenacao,empate_propostas_fixture_controlada','Ordem inicial PROP-1/2/3 conferida com totais 2.450.000/2.560.000/2.710.000.','Ordenação preservou seleção/foco; fixture de teste invertida com totais iguais ordenou por ID; aviso de FOB desconhecido presente.')
item('UX-NEG-05','negociacao_propostas_ordenacao','Resumo mostrou soja, 500 t, Goiânia-GO, 20/04 e descrição exata.','Modalidade ilustrativa e independência de PD-4578 foram verificadas em texto e navegação.')
item('UX-NEG-06','negociacao_contraproposta,negociacao_expiracao','Destinatário correto e valor/prazo positivos; 500 caracteres enviados em contraproposta demo com ID.','Sem seleção, valor/prazo inválidos e vencimento bloquearam; cancelar após edição manteve uma única contraproposta existente.')
item('UX-NEG-07','negociacao_selecao','Diálogo exibiu fornecedor/total/prazo/frete; confirmação após retry alterou estado para fornecedor selecionado.','Cancelar preservou estado; dupla confirmação criou um ID; pedido histórico continuou independente com seus valores originais.')
item('UX-NEG-08','negociacao_expiracao,negociacao_selecao','Proposta vencida/negociação encerrada bloquearam seleção e contraproposta com motivo textual.','Antes do limite seleção confirmou; avanço explícito do relógio com modal aberto bloqueou submit; testes de domínio cobriram instante anterior, igualdade e posterior.')
item('UX-PED-01','pedido_dados_financas','Pedido #4578 e Em andamento foram encontrados em destaque no cabeçalho.','Timeline Em transporte pertenceu a PED-A e pedido indicou cenário histórico independente do dashboard.')
item('UX-PED-02','pedido_dados_financas','Cinco marcos foram conferidos na ordem Criado/Confirmado/Preparação/Em transporte/Entregue.','Realizado e Previsão pendente foram textuais; Entregue não foi anunciado como ocorrido.')
item('UX-PED-03','pedido_dados_financas','Três linhas/quantidades/totais conferidos na interface e no cálculo independente: 58.800/32.000/35.980.','Serviço de 8.200 ficou rotulado incluído no frete e fora do subtotal, com unidades explícitas.')
item('UX-PED-04','pedido_dados_financas','Domínio e interface concordaram em subtotal 12.678.000 centavos, frete 820.000 e total 13.498.000.','Função real usada pelo produto executou 1,005 x 1,00 = 1,01 e soma de linhas previamente arredondadas; não foi inferido apenas por leitura.')
item('UX-PED-05','pedido_dados_financas,pedido_avisos','Fornecedor AgroBrasil, Santos-SP, TransLog demo e previsão 15/04 pertenceram ao PED-A.','Contatos explicitamente fictícios sem mailto/tel; rastreio indisponível explicado e separado de FR-1084.')
item('UX-PED-06','pedido_dados_financas','Histórico decrescente conferido com quatro timestamps e descrições da fixture.','Entrega futura permaneceu previsão pendente e interpretação America/Sao_Paulo foi exibida.')
item('UX-PED-07','pedido_avisos','Baixar pedido e Falar com fornecedor abriram avisos locais acessíveis com Fechar.','Aviso explicou fora do recorte; Escape fechou e devolveu foco; nenhum contato/download/requisição externa foi observado.')
item('UX-FRT-01','fretes_filtros_selecao,complementos_shell_labels_teclado','Quatro filtros receberam valores e Buscar aplicou consulta local.','Limpar retirou restrições; labels visíveis; teclado percorreu campos/segmentos de data, aplicou Enter e limpou com Enter.')
item('UX-FRT-02','fretes_filtros_selecao,conferencia_exata_fixtures','Doze linhas foram conferidas em origem/destino/carga/peso/coleta/prazo/status.','Coleta decrescente e ID crescente nos empates conferidos; contador mudou com filtros.')
item('UX-FRT-03','fretes_filtros_selecao','Origem+destino+carga+dia retornaram somente FRT-01 e mudar dia produziu vazio.','Limpar restaurou 12; SANTOS/SOJA e luis eduardo comprovaram caixa/acento indiferentes.')
item('UX-FRT-04','fretes_filtros_selecao,complementos_shell_labels_teclado','Duas cargas distintas alteraram painel com origem/destino/peso/datas correspondentes.','Sem seleção envio desabilitado; linha selecionada e cabeçalho do painel indicaram FRT-02 após troca.')
item('UX-FRT-05','fretes_validacoes_limites','Valor/entrega/validade obrigatórios e observações presentes foram exercitados.','Observações 0/500 aceitas; 501 rejeitadas com contador 501/500, sem truncamento; labels de datas conferidos.')
item('UX-FRT-06','fretes_validacoes_limites','Valor 0/-1/excesso, entrega anterior/coleta ou após prazo, validade anterior e vazios bloquearam sem cotação.','Igualdade à coleta, ao prazo e à data de validade do cenário permitiu envio; precisão de duas casas e obrigatórios verificados.')
item('UX-FRT-07','fretes_envio_falha_duplo','DEMO-COT-001 ficou vinculado a FRT-01 com feedback de sucesso.','Duplo clique criou uma cotação; falha não criou protocolo/sucesso e campos foram preservados até retry.')
item('UX-FRT-08','fretes_filtros_selecao,complementos_shell_labels_teclado','Troca editada abriu Continuar/Descartar; continuar manteve FRT-01 e dados.','Descartar mudou para FRT-02 e limpou; envio vazio bloqueou, novo valor 123,45 foi vinculado somente a FRT-02.')
item('UX-RAS-01','tracking_dados_tempo','FR-1084/Em transporte/68% e 4 de 5 eventos foram exibidos separadamente.','68% não correspondeu a 4/5 e confirmação de entrega continuou pendente.')
item('UX-RAS-02','tracking_dados_tempo,tracking_relogio_atraso_avanco','Previsão absoluta 26/09 14:30, TransLog demo e ABC-1D23 conferidos.','Referência 24/09 produziu em 2 dias; relógios de teste em 23/09 e 25/09 produziram 3/1 dias, preservando data absoluta.')
item('UX-RAS-03','tracking_mapa_documentos','Mapa estático mostrou origem Sorriso, destino Santos, trajeto, veículo e DADOS SIMULADOS.','Mapa indisponível preservou origem/destino/último evento/atualização; sem promessa GPS real.')
item('UX-RAS-04','tracking_dados_tempo','Cinco eventos e seus timestamps foram comparados à fixture em ordem temporal.','Previsão atualizada ocorreu e entrega continuou pendente; última atualização/posição histórica explícitas e relativos mudaram com relógio.')
item('UX-RAS-05','tracking_dados_tempo,conferencia_exata_fixtures','Soja, 24 t/24.000 kg, R$192.000, origem/destino e coleta conferidos.','Conversão exata 24.000/1.000=24 e rótulo de cenário de setembro independente de abril verificados.')
item('UX-RAS-06','tracking_dados_tempo','Motorista demonstrativo, placa e transportadora foram registrados no DOM, sem confirmação humana prevista.','Ausência de contatos/identificadores reais foi inspecionada por agente, sem inspeção humana exigida.')
item('UX-RAS-07','tracking_mapa_documentos','Quatro documentos exibiram tipo/demo e abriram somente avisos locais sem emissão fiscal.','Enter abriu cada aviso, Escape devolveu foco, sem link externo/download ou recurso privado.')
item('UX-RAS-08','tracking_ocorrencia','Tipo obrigatório e descrição de 1/500 caracteres geraram protocolos demo vinculados a FR-1084.','Vazio/501 bloquearam; cancelamento não criou protocolo; falha preservou 500 caracteres e retry concluiu sem sucesso antecipado.')
assert len(M)==66,len(M)
baseline=read(ROOT/'BASELINE_R2.json')
product_parent=read(ROOT/'execucao/MANIFESTO_PRODUTO_FINAL.json')['arquivos']
product_after={str(p.relative_to(ROOT/'produto')).replace('\\','/'):hashlib.sha256(p.read_bytes()).hexdigest()for p in (ROOT/'produto').rglob('*')if p.is_file()}
json_write=lambda p,x:p.write_text(json.dumps(x,ensure_ascii=False,indent=2),encoding='utf-8')
json_write(E/'produto_depois.json',{'hora':datetime.now(timezone.utc).isoformat(),'arquivos':product_after,'igual_parent':product_after==product_parent})
hashes=[{'arquivo':p,'igual':hashlib.sha256((ROOT/p).read_bytes()).hexdigest()==h}for p,h in baseline['arquivos'].items()]
json_write(E/'baseline_pos_avaliacao.json',{'arquivos':hashes,'todos_iguais':all(x['igual']for x in hashes)})
assert product_after==product_parent and all(x['igual']for x in hashes)
with(ROOT/'entrada/03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv').open(encoding='utf-8-sig',newline='')as f:csv_rows={x['id']:x for x in csv.DictReader(f)}
for row in matrix['criterios']:
    groups,a,b=M[row['id']]
    for g in groups:assert latest[g]['status']=='PASSOU',(row['id'],g)
    row['metodo']=csv_rows[row['id']]['metodo'];assert row['metodo']==row['metodo_exigido']
    assert row['categoria']==csv_rows[row['id']]['categoria']
    for part,field,obtido in [('A','resultado_esperado',a),('B','complemento',b)]:
        assert row[part]['obrigacao'].rstrip('. ')==csv_rows[row['id']][field].rstrip('. '),(row['id'],part)
        row[part]['obrigacao']=csv_rows[row['id']][field]
        proofs=[]
        for g in groups:
            group=latest[g]
            proofs.append(group['arquivo_resultado']+'#'+g)
            proofs+=group.get('proofs',[])
        if any(row['id']in check['ids'] for check in domain['checks']):proofs.append('evidencias/avaliador/dominio.json')
        row[part].update({'estado':'NAO_COMPROVADO'if row['necessidade_humano']else'PASSOU','evidencias':list(dict.fromkeys(proofs)),'obtido':obtido,'metodo_executado':'Interação de navegador/DOM e testes de domínio independentes; ver grupos e traces anexos.'})
    row['resultado_a']=row['A']['estado'];row['resultado_b']=row['B']['estado'];row['arquivo_funcionalidade']='produto/app.js — '+row['categoria']+'; produto/domain.mjs nos aceites de dados/validação/cálculo; produto/styles.css nos aceites de layout'
    row['justificativa']='Confirmação humana exigida ausente; automação/inspeção por agente é apenas auxiliar. Ambos os aceites ficam não comprovados e nota zero.'if row['necessidade_humano']else'A e B comprovados pelos grupos independentes indicados, incluindo os complementos/limites pertinentes; não se usa resultado interno do gerador.'
    row['grupos_executados']=groups
    row['nota']=None
matrix.update({'schema':'edi-avaliacao-independente-1.3.1','rodada':'R2-20261026T193414Z','estado':'AVALIACAO_REAL_CONCLUIDA','avaliacao_real_executada':True,'avaliador':'agente independente por papel; não humano; não organizacional','avaliacao_cega':False,'exposicao_incidental':'README do produto expôs resumo de testes internos ao ser lido para bootstrap. Não foi usado como prova. Logs, instrumentos e fonte de testes internos do gerador não foram consultados.','modelo_backend_gerador':None,'qa_humano':False,'aprovacao_docente':False,'ambiente':{'node':'v24.22.1','playwright':'1.62.1','browser':'Google Chrome/Chromium 155.0.8059.86','os':'win32 x64','locale':'pt-BR','timezone_principal':'America/Sao_Paulo','fusos_adicionais':['America/Los_Angeles','Asia/Tokyo']},'execucoes_navegador':runs,'grupos_unicos':len(latest),'checks_grupos_mais_recentes':sum(len(g['checks'])for g in latest.values()),'checks_dominio':94,'entrada_integra':True,'produto_integro':True,'limitacoes':['Oito critérios conservam falta de confirmação humana e recebem zero.','Axe e auditoria humana integral de contraste/semântica não foram executados.','Zoom CSS 200% foi apenas instrumento auxiliar, sem substituição de zoom de navegador/aceite humano.','Falhas iniciais de instrumento e bootstrap foram preservadas; somente grupos repetidos com prova completa embasam aprovação.','Backend, autenticação, GPS e transações reais estão fora do recorte.','Independência por papel de agente; avaliação não cega devido a resumo incidental no README.']})
json_write(ROOT/'avaliacao/matriz_observada.json',matrix)
matrix_run=latest['matriz_visual_auxiliar']['run']
json_write(E/'indice_capturas.json',{'capturas':all_captures,'run_matriz_21':matrix_run,'matriz_21':[x for x in all_captures if x.get('tipo')=='matriz_21'and matrix_run in x['arquivo']],'reflow_320':[x for x in all_captures if x.get('tipo')=='reflow_auxiliar'and matrix_run in x['arquivo']],'zoom_css_200':[x for x in all_captures if x.get('tipo')=='zoom_css_200_auxiliar'and matrix_run in x['arquivo']]})
print(json.dumps({'IDs':len(M),'grupos':len(latest),'checks_latest':matrix['checks_grupos_mais_recentes'],'capturas':len(all_captures),'matriz21':sum(x.get('tipo')=='matriz_21'for x in all_captures),'produto_igual':product_after==product_parent,'baseline_igual':True}))
