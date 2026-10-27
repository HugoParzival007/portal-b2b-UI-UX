"""Exporta suplemento a partir do relatório; preserva PDFs recebidos."""
from pathlib import Path
import re
from xml.sax.saxutils import escape
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen.canvas import Canvas
import pypdfium2 as pdfium

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "PDF/REANALISE_PONDERADA_1_0_0"
PREVIEW = ROOT / "07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA/previas_pdf_ponderada"
OUT.mkdir(parents=True, exist_ok=True)
PREVIEW.mkdir(parents=True, exist_ok=True)
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="Texto", fontName="Helvetica", fontSize=10, leading=14, spaceAfter=7, splitLongWords=True))
styles.add(ParagraphStyle(name="Celula", fontName="Helvetica", fontSize=8, leading=10, spaceAfter=2, splitLongWords=True))
styles["Title"].fontName = "Helvetica-Bold"
styles["Title"].fontSize = 23
styles["Title"].leading = 28
styles["Heading2"].keepWithNext = True


def rich(text):
    text = escape(text.replace("`", ""))
    text = re.sub(r"\*\*(.*?)\*\*", r"<b>\1</b>", text)
    return text


def footer(canvas, doc):
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#475569"))
    canvas.drawString(42, 25, "Portal B2B UX - Reanálise ponderada 1.0.0 - Proposta sem aprovação")
    canvas.drawRightString(A4[0] - 42, 25, str(doc.page))


source = (ROOT / "RELATORIO_REANALISE_PONDERADA.md").read_text(encoding="utf-8")
lines = source.splitlines()
story = []
i = 0
while i < len(lines):
    line = lines[i].strip()
    if not line:
        i += 1
        continue
    if line.startswith("|"):
        rows = []
        while i < len(lines) and lines[i].strip().startswith("|"):
            cells = [x.strip() for x in lines[i].strip().strip("|").split("|")]
            if not all(re.fullmatch(r"[-: ]+", x) for x in cells):
                rows.append([Paragraph(rich(x), styles["Celula"]) for x in cells])
            i += 1
        widths = [67, 110, 161, 173] if len(rows[0]) == 4 else [68, 75, 50, 70, 130, 118] if len(rows[0]) == 6 else None
        table = Table(rows, colWidths=widths, repeatRows=1, hAlign="LEFT")
        table.setStyle(TableStyle([("BACKGROUND", (0,0), (-1,0), colors.HexColor("#EAF2DB")),
                                   ("VALIGN", (0,0), (-1,-1), "TOP"),
                                   ("GRID", (0,0), (-1,-1), .4, colors.HexColor("#CDD4DD")),
                                   ("LEFTPADDING", (0,0), (-1,-1), 6),
                                   ("RIGHTPADDING", (0,0), (-1,-1), 6),
                                   ("TOPPADDING", (0,0), (-1,-1), 6),
                                   ("BOTTOMPADDING", (0,0), (-1,-1), 6)]))
        story += [table, Spacer(1, 12)]
        continue
    if line.startswith("# "):
        story.append(Paragraph(rich(line[2:]), styles["Title"]))
    elif line.startswith("## "):
        story.append(Paragraph(rich(line[3:]), styles["Heading2"]))
    else:
        story.append(Paragraph(rich(line), styles["Texto"]))
    i += 1
report = OUT / "Relatorio_Reanalise_Ponderada_1_0_0.pdf"
assert not report.exists()
SimpleDocTemplate(str(report), pagesize=A4, rightMargin=42, leftMargin=42,
                  topMargin=42, bottomMargin=42, title="Portal B2B - Continuidade 1.2.5",
                  author="Grupo UX - Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade").build(story, onFirstPage=footer, onLaterPages=footer)
slides = ROOT / "07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA/apresentacao/fontes-ponderada"
pngs = sorted(slides.glob("slide-*.png"))
if len(pngs) == 5:
    target = OUT / "Slides_Reanalise_Ponderada_1_0_0.pdf"
    assert not target.exists()
    c = Canvas(str(target), pagesize=(960,540))
    c.setTitle("Portal B2B - Slides de continuidade 1.2.5")
    for p in pngs:
        c.drawImage(str(p), 0, 0, width=960, height=540)
        c.showPage()
    c.save()
for path in OUT.glob("*.pdf"):
    pdf = pdfium.PdfDocument(str(path))
    for n in range(len(pdf)):
        page = pdf[n]
        image = page.render(scale=1.2).to_pil()
        image.save(PREVIEW / (path.stem + "-" + str(n+1) + ".png"))
    print(path.name, len(pdf), "paginas")
