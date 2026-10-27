"""Exporta relatório Markdown e PDF dos slides realmente renderizados."""
from pathlib import Path
import html,json,re
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle,Preformatted
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'entrega'
pdfmetrics.registerFont(TTFont('ArialLocal',r'C:\Windows\Fonts\arial.ttf'))
pdfmetrics.registerFont(TTFont('ArialLocalBold',r'C:\Windows\Fonts\arialbd.ttf'))
pdfmetrics.registerFontFamily('ArialLocal',normal='ArialLocal',bold='ArialLocalBold',italic='ArialLocal',boldItalic='ArialLocalBold')
styles=getSampleStyleSheet()
for n in ['Normal','BodyText','Title','Heading1','Heading2','Heading3']:
    styles[n].fontName='ArialLocal';styles[n].wordWrap='LTR'
styles['Normal'].fontSize=10.5;styles['Normal'].leading=15;styles['Normal'].spaceAfter=6
for n,size in [('Title',20),('Heading1',16),('Heading2',13),('Heading3',11)]:
    styles[n].fontName='ArialLocalBold';styles[n].fontSize=size;styles[n].leading=size+5;styles[n].textColor=colors.HexColor('#166151');styles[n].spaceBefore=10;styles[n].spaceAfter=6
cellstyle=ParagraphStyle('cell',parent=styles['Normal'],fontSize=8,leading=11,spaceAfter=1)
def markup(t):
    t=html.escape(t)
    t=re.sub(r'\*\*(.*?)\*\*',r'<b>\1</b>',t)
    t=re.sub(r'`([^`]+)`',r'<font color="#334444">\1</font>',t)
    return t
lines=(OUT/'04_RELATORIO_TECNICO_EXPERIMENTO.md').read_text(encoding='utf-8').splitlines()
story=[];i=0
while i<len(lines):
    line=lines[i]
    if not line.strip():i+=1;continue
    if line.startswith('|'):
        rows=[]
        while i<len(lines) and lines[i].startswith('|'):
            vals=[x.strip() for x in lines[i].strip().strip('|').split('|')]
            if not all(re.fullmatch(r':?-+:?',v) for v in vals):rows.append(vals)
            i+=1
        n=max(map(len,rows));rows=[r+['']*(n-len(r)) for r in rows]
        width=A4[0]-84
        widths=([72,28,115,width-215] if n==4 else [width/n]*n)
        cells=[[Paragraph(markup(v),cellstyle) for v in r] for r in rows]
        t=Table(cells,colWidths=widths,repeatRows=1,hAlign='LEFT')
        t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#DDEBE7')),('VALIGN',(0,0),(-1,-1),'TOP'),('GRID',(0,0),(-1,-1),.4,colors.HexColor('#C4CFCC')),('LEFTPADDING',(0,0),(-1,-1),5),('RIGHTPADDING',(0,0),(-1,-1),5),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)]))
        story.extend([t,Spacer(1,8)]);continue
    if line.startswith('#'):
        level=len(line)-len(line.lstrip('#'));value=line[level:].strip();style='Title' if level==1 else 'Heading1' if level==2 else 'Heading2'
        story.append(Paragraph(markup(value),styles[style]));i+=1;continue
    block=[line];i+=1
    while i<len(lines) and lines[i].strip() and not lines[i].startswith(('#','|')):block.append(lines[i]);i+=1
    story.append(Paragraph(markup(' '.join(block)),styles['Normal']))
def footer(canvas,doc):
    canvas.setFont('ArialLocal',8);canvas.setFillColor(colors.HexColor('#647477'))
    canvas.drawString(42,24,'Portal B2B UX — experimento R2 — 26/10/2026')
    canvas.drawRightString(A4[0]-42,24,str(doc.page))
report=OUT/'Relatorio_Tecnico_EDI_R2.pdf'
SimpleDocTemplate(str(report),pagesize=A4,rightMargin=42,leftMargin=42,topMargin=38,bottomMargin=42,title='Relatório técnico EDI — R2',author='Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade').build(story,onFirstPage=footer,onLaterPages=footer)
imgs=sorted((ROOT/'evidencias/slides-renderizados').glob('slide-*.png'),key=lambda p:int(p.stem.split('-')[-1]))
assert len(imgs)==20,'Renderizar e revisar a apresentação antes do PDF de slides'
slides=OUT/'Slides_Portal_B2B_EDI_R2.pdf'
c=Canvas(str(slides),pagesize=(960,540));c.setTitle('Portal B2B EDI — apresentação consolidada R2');c.setAuthor('Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade')
for img in imgs:c.drawImage(str(img),0,0,width=960,height=540,preserveAspectRatio=True,anchor='c');c.showPage()
c.save()
print(json.dumps({'relatorio':str(report),'slides_pdf':str(slides),'paginas_slides':len(imgs)},ensure_ascii=True))
