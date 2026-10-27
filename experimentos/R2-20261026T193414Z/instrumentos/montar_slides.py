"""Atualiza cópia da apresentação somente após avaliação R2 verificada."""
from pathlib import Path
import csv,json
from pptx import Presentation
from pptx.util import Inches,Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT.parents[1]/'entrega-academica/EDI_Portal_B2B_UX_Entrega/06_APRESENTACAO/Portal_B2B_Slides_Atualizados.pptx'
OUT=ROOT/'entrega'
data=json.loads((ROOT/'avaliacao/RESUMO_VERIFICADO.json').read_text(encoding='utf-8'))
assert data['N']==66
with (ROOT/'entrada/03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv').open(encoding='utf-8-sig',newline='') as f:inv=list(csv.DictReader(f))
prs=Presentation(SOURCE)
assert len(prs.slides)==20
GREEN='166151';DARK='183B38';GRAY='647477';FONT='Bitstream Charter'
def color(v):return RGBColor.from_string(v)
def text(slide,x,y,w,h,value,size=21,bold=False,fill=DARK,align=None):
    sh=slide.shapes.add_textbox(Inches(x),Inches(y),Inches(w),Inches(h))
    tf=sh.text_frame;tf.clear();tf.word_wrap=True
    tf.margin_left=tf.margin_right=0;tf.margin_top=tf.margin_bottom=0
    for i,line in enumerate(value.split('\n')):
        p=tf.paragraphs[0] if i==0 else tf.add_paragraph();p.text=line
        p.font.name=FONT;p.font.size=Pt(size);p.font.bold=bold;p.font.color.rgb=color(fill)
        p.space_after=Pt(9)
        if align is not None:p.alignment=align
    return sh
def init(i,title,cover=False):
    s=prs.slides[i]
    for sh in list(s.shapes):sh._element.getparent().remove(sh._element)
    s.background.fill.solid();s.background.fill.fore_color.rgb=color(GREEN if cover else 'FFFFFF')
    if not cover:text(s,.58,.40,12.1,.80,title,size=29,bold=True,fill=GREEN)
    text(s,12.35,7.02,.45,.25,f'{i+1:02}',size=12,fill='D9E8E5' if cover else GRAY)
    s.notes_slide.notes_text_frame.text='Fontes: entrada congelada v1.1; PROTOCOLO_R2.md; avaliacao/RESUMO_VERIFICADO.json; resultado_final.json. Rodadas e limites explicitados no relatório 04. Nenhuma assinatura humana ou modelo de backend foi presumido.'
    return s
def two(i,title,left_head,left,right_head,right,foot=None):
    s=init(i,title)
    for x,head,body in [(.66,left_head,left),(6.95,right_head,right)]:
        text(s,x,1.55,5.65,.6,head,22,True,GREEN)
        text(s,x,2.23,5.65,4.10,body,20)
    if foot:text(s,.66,6.43,11.65,.55,foot,14,False,GRAY)
    return s
def rows(i,title,items,foot=None):
    s=init(i,title)
    step=min(.83,4.95/max(len(items),1))
    for k,(label,body) in enumerate(items):
        y=1.40+k*step
        text(s,.67,y,2.4,step-.06,label,20,True,GREEN)
        text(s,3.15,y,9.3,step-.06,body,20)
    if foot:text(s,.67,6.48,11.65,.52,foot,13,False,GRAY)
    return s
def table(i,title,headers,body,widths=None,foot=None):
    s=init(i,title)
    n=len(body)+1;shape=s.shapes.add_table(n,len(headers),Inches(.65),Inches(1.55),Inches(12.0),Inches(min(4.6,n*.59)))
    t=shape.table
    if widths:
        for j,w in enumerate(widths):t.columns[j].width=Inches(w)
    for r,values in enumerate([headers]+body):
        for j,value in enumerate(values):
            cell=t.cell(r,j);cell.text=str(value);cell.fill.solid();cell.fill.fore_color.rgb=color(GREEN if r==0 else ('F2F6F5' if r%2 else 'FFFFFF'))
            cell.margin_left=Inches(.10);cell.margin_top=Inches(.08)
            for p in cell.text_frame.paragraphs:
                p.font.name=FONT;p.font.size=Pt(18 if n<9 else 16);p.font.bold=r==0;p.font.color.rgb=color('FFFFFF' if r==0 else DARK)
    if foot:text(s,.67,6.47,11.65,.53,foot,14,False,GRAY)
    return s

s=init(0,'',True)
text(s,.68,.9,11.9,.5,'ENGENHARIA E DESENVOLVIMENTO INTEGRADO',18,True,'D8E7E4')
text(s,.68,2.05,11.9,1.0,'Portal B2B — requisitos e geração por LLM',39,True,'FFFFFF')
text(s,.68,3.35,11.4,1.0,'Processo, modelo Markdown e experimento prospectivo R2',25,False,'FFFFFF')
text(s,.68,5.25,11.5,1.2,'Hugo Guilherme Vaz Mesquita\nEduardo Souza Andrade',23,True,'FFFFFF')
rows(1,'O que a atividade exige',[
('Processo','Descrever análise, especificação, validação e melhoria dos requisitos.'),
('Modelo','Entregar um documento reutilizável em Markdown.'),
('Instruções','Explicar como preencher e revisar o documento.'),
('Experimento','Gerar software com LLM e medir conformidade mínima de 85%.')],
'Referência: enunciado transcrito e preservado na entrada; aceite acadêmico cabe ao professor.')
two(2,'Escopo e versões do estudo','Sete interfaces UX','Dashboard, fornecimentos, demanda, negociação, pedido, fretes e rastreamento.\nDados fictícios; backend e integrações reais fora da medição.','Separação das execuções','Piloto 1.2.5 preservado como histórico.\nR1 via CLI bloqueada, sem produto.\nR2: produto novo gerado e avaliado nesta execução.','O resultado UX não representa conformidade global do sistema distribuído.')
rows(3,'Processo de análise de requisitos',[
('1–2','Definir contexto e escopo; elicitar comportamentos e fontes.'),
('3','Analisar, decompor, priorizar e resolver conflitos.'),
('4','Especificar em Markdown e revisar critérios observáveis.'),
('5','Congelar entradas e gerar software sob protocolo.'),
('6–7','Avaliar, medir conformidade, discutir falhas e melhorar.')],
'Entradas, saídas, responsáveis, rastreabilidade e gates detalhados na entrega 01.')
two(4,'Modelo Markdown reutilizável','Contexto e comportamento','Identificação e fontes.\nEscopo, perfis e jornadas.\nRequisitos funcionais e não funcionais.\nEntradas, regras, saídas e exceções.','Validação e controle','Dados e fixtures.\nUX e referências visuais.\nAceites A/B, testes e evidências.\nBaseline e regras para a LLM.','Entrega 02 contém seções A–O; o arquivo Markdown acompanha esta apresentação.')
rows(5,'Como preencher e revisar o documento',[
('1','Copiar o template e identificar projeto, fontes e responsáveis.'),
('2','Definir escopo, perfis e dados; declarar dúvidas reais.'),
('3','Escrever um comportamento verificável por ID.'),
('4','Definir Dado/Quando/Então, limites, negativos e rubrica.'),
('5','Revisar por pares, resolver conflitos e congelar a versão.')],
'Guia completo na entrega 03. Exemplo ilustrativo não equivale a aprovação humana.')
r=next(r for r in inv if r['id']=='UX-FRT-06')
two(6,'Exemplo real: requisito UX-FRT-06','Comportamento especificado',r['resultado_esperado']+'\n\nComplemento: '+r['complemento'],'Rastreabilidade e nota','Mesmo ID na especificação, caso de teste, CSV e arquivos de prova.\n1: A e B comprovados.\n0,5: A passa e B falha em teste real.\n0: falha A ou prova incompleta.','Exemplo extraído da instância preenchida e do inventário congelado, sem mudar a obrigação.')
two(7,'Dados, decisões e fronteiras','Contratos determinísticos','Fixtures com IDs, datas e valores coerentes.\nCenários históricos independentes.\nMoeda em centavos e regra de arredondamento.\nRelógio de referência explícito.','Demonstração delimitada','Persistência em memória.\nPerfis demonstrativos explícitos.\nFalhas e estados simuláveis.\nSem alegação de autorização, GPS ou transação real.')
two(8,'Pergunta, hipóteses e variáveis','Hipóteses operacionais','Pergunta: o Markdown orienta uma LLM a gerar o frontend com C ≥ 85%?\nH0: C < 85%.\nH1: C ≥ 85%.','Desenho do experimento','Tratamento: especificação e contexto congelados.\nResposta: notas dos 66 critérios.\nUma aplicação; avaliação descritiva.\nSem teste estatístico ou inferência causal.')
rows(9,'Protocolo registrado antes da geração',[
('Baseline','24 arquivos com SHA256 e 66 IDs fixos.'),
('Métrica','Pesos iguais; denominador 66; comparação sem arredondar.'),
('Orçamento','Até 120 minutos e dois ciclos internos de correção.'),
('Papéis','Gerador separado do avaliador; produto congelado no endpoint.'),
('Estados','Sem prova, sem aprovação. QA humano e docente não presumidos.')],
'Protocolo técnico 1.3.1. Revisão prospectiva preserva controles humanos históricos como pendentes.')
two(10,'Geração real e rastreabilidade','R1: tentativa preservada','CLI 0.160.1 disponível.\nInicialização e comandos bloqueados pela política do ambiente.\nNenhum produto; nenhum percentual.','R2: nova execução','Agente gerador com fork sem histórico.\nEntrada e prompt exatos preservados.\nCódigo novo, handoff e manifesto final.\nBackend do modelo não exposto.','A troca de ferramenta foi registrada antes do código R2; não foi reutilizado o software do piloto.')
s=init(11,'Software novo gerado na R2')
captures=[('Dashboard','2026-10-26T20-06-45-154Z_dashboard_1440x900.png'),('Nova demanda','2026-10-26T20-06-45-154Z_demanda_1440x900.png')]
for x,(label,name) in zip([.65,6.90],captures):
    text(s,x,1.40,5.8,.50,label,21,True,GREEN)
    pic=s.shapes.add_picture(str(ROOT/'evidencias/avaliador'/name),Inches(x),Inches(2.02),width=Inches(5.8),height=Inches(3.625))
    width,height=pic.image.size
    assert width==1440 and height>=900
    pic.crop_bottom=(height-900)/height
text(s,.67,6.05,11.9,.85,'Capturas da avaliação real, enquadradas no viewport 1440 × 900. Arquivos completos, código e provas de interação acompanham o pacote.',17,False,GRAY)
s.notes_slide.notes_text_frame.text+=' Imagens: '+', '.join('evidencias/avaliador/'+name for _,name in captures)+'. A apresentação enquadra o viewport superior; capturas integrais permanecem inalteradas.'
two(12,'Avaliação independente entre agentes','Procedimento','Avaliador distinto após endpoint.\n94 checks de domínio; 29 grupos de navegador.\n955 asserts nas execuções recentes dos grupos.\nNenhuma edição no código avaliado.','Limites da independência','Mesmo ecossistema de agentes.\nREADME expôs resumo interno: avaliação não cega.\nSem QA humano.\nAceites humanos sem prova mantêm zero.','Execução inicial e retestes dirigidos; não se alega uma execução monolítica final.')
table(13,'Como a conformidade é calculada',['Nota','Condição'],[
['1','A e B comprovados integralmente'],['0,5','A passa; B executado com falha documentada'],['0','Falha em A ou algum aceite sem prova']],widths=[1.3,10.7],foot='C = 100 × soma(notas) / 66. Crítico com zero bloqueia prontidão separadamente do percentual.')
table(14,'Resultados históricos e resultado novo',['Execução','Resultado','Interpretação'],[
['Piloto 1.2.5','58/66 = 87,88%','Exploratório histórico'],['Sensibilidade 2/1','69/79 = 87,34%','Análise secundária posterior'],['R1 via CLI','Sem percentual','Bloqueio sem produto'],['R2 por delegação',f"{data['numerador']}/66 = {data['percentual_formatado']}",'Nova geração e avaliação técnica']],widths=[3.0,3.2,5.8],foot='Nenhum número histórico foi transferido para o produto gerado na R2.')
table(15,'Conformidade R2 por categoria',['Categoria','N','Pontos','Conformidade'],[[k,v['N'],v['pontos'],f"{v['percentual']:.2f}%"] for k,v in data['categorias'].items()],widths=[5.2,1.7,2.0,3.1],foot='A unidade pontuada é o critério; quantidade de testes e capturas não aumenta o denominador.')
two(16,'Falhas, lacunas e regra de criticidade','Resultado por critério',f"{len(data['aprovados'])} aprovados integralmente.\n{len(data['parciais'])} parciais.\n{len(data['reprovados'])} reprovados.\n{len(data['nao_comprovados'])} não comprovados.",'Prontidão e provas humanas',f"Prontidão: {data['prontidao']}.\nCríticos zero: {', '.join(data['criticos_zero'])}.\nTeclado, contraste, zoom, leitor de tela e demais aceites humanos exigem prova real.",'Todos os 66 IDs e motivos estão no CSV; lacunas não foram excluídas do cálculo.')
rows(17,'Onde conferir as evidências',[
('Entrada','BASELINE_R2.json e documentos Markdown/CSV congelados.'),
('Geração','Prompt exato, identificador do agente, handoff e manifesto do produto.'),
('Avaliação','66 registros A/B, método, justificativa e caminhos de provas.'),
('Integridade','Hashes conferidos antes/depois; produto preservado.'),
('Reprodução','README do produto, instrumentos e verificador de cálculo.')],
'Consultar relatório técnico e pacote completo; esta apresentação não substitui os artefatos editáveis.')
two(18,'Limitações e melhorias propostas','Limitações reais','Um produto e uma geração efetiva.\nModelo de backend da delegação não identificado.\nContexto isolado por instrução.\nSem homologação humana ou global.','Próxima iteração','Analisar falhas por ID e sua origem.\nAprimorar especificação quando necessário.\nRegistrar correções como M1 separada.\nCompletar avaliações humanas e retestar.')
s=init(19,'',True)
text(s,.68,.65,11.9,.8,'Conclusão do experimento',33,True,'FFFFFF')
text(s,.68,1.9,11.8,1.2,f"R2: {data['numerador']}/66 = {data['percentual_formatado']}",40,True,'FFFFFF')
verdict='Limiar técnico de 85% observado nesta rodada.' if data['limiar_85_observado'] else 'Geração com conformidade mínima de 85% não comprovada nesta rodada.'
text(s,.68,3.30,11.7,1.35,verdict,27,True,'FFFFFF')
text(s,.68,5.0,11.5,1.1,'Produto gerado por LLM; avaliação por agente distinto.\nProntidão e homologação humana permanecem separadas do percentual.',21,False,'FFFFFF')
text(s,.68,6.57,11.6,.45,'Hugo Guilherme Vaz Mesquita · Eduardo Souza Andrade',16,False,'D8E7E4')
target=OUT/'Portal_B2B_EDI_Consolidado_R2.pptx'
prs.save(target)
(OUT/'DADOS_DOS_SLIDES.json').write_text(json.dumps({'fonte_design':str(SOURCE),'slides':20,'resultado':data,'font':FONT,'nota':'Cópia consolidada mantendo dimensões, masters, tema e família visual; textos e layouts de conteúdo atualizados.'},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'pptx':str(target),'slides':20,'dimensoes_emu':[prs.slide_width,prs.slide_height]},ensure_ascii=True))
