"""يبني قالب Word نظيفاً (RTL) لكتاب EPUB 3 «دورة الماء» من content.txt."""
import sys
from docx import Document
from docx.shared import Cm, Pt
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

SRC, OUT = sys.argv[1], sys.argv[2]
doc = Document()

# إعداد الصفحة: هوامش ضيقة (1.27 سم) واتجاه القسم من اليمين، بلا رأس/تذييل
sec = doc.sections[0]
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
for side in ("top_margin", "bottom_margin", "left_margin", "right_margin"):
    setattr(sec, side, Cm(1.27))
sec.header_distance = sec.footer_distance = Cm(0)
sec._sectPr.append(OxmlElement("w:bidi"))

def set_rtl_style(style, size=None):
    """RTL وخط عربي داخل تعريف النمط نفسه (لا تنسيق يدوي على النص)."""
    style.font.name = "Arial"
    if size: style.font.size = Pt(size)
    style.font.color.rgb = None
    rpr = style.element.get_or_add_rPr()
    fonts = rpr.find(qn("w:rFonts"))
    for a in list(fonts.attrib):
        if "Theme" in a: del fonts.attrib[a]
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        fonts.set(qn(a), "Arial")
    for tag in ("w:color",):
        el = rpr.find(qn(tag))
        if el is not None: rpr.remove(el)
    rpr.append(OxmlElement("w:rtl"))
    if size:
        szcs = OxmlElement("w:szCs"); szcs.set(qn("w:val"), str(size * 2)); rpr.append(szcs)
    lang = OxmlElement("w:lang"); lang.set(qn("w:val"), "en-US"); lang.set(qn("w:bidi"), "ar-BH")
    rpr.append(lang)
    ppr = style.element.get_or_add_pPr()
    ppr.insert(0, OxmlElement("w:bidi"))

set_rtl_style(doc.styles["Normal"], 14)
for name, size in (("Heading 1", 20), ("Heading 2", 16), ("Heading 3", 14)):
    set_rtl_style(doc.styles[name], size)
for name in ("Heading 1", "Heading 2", "Heading 3"):
    doc.styles[name].font.bold = True
    rpr = doc.styles[name].element.get_or_add_rPr()
    rpr.append(OxmlElement("w:bCs"))

def add_table(rows):
    t = doc.add_table(rows=len(rows), cols=len(rows[0]))
    t.style = "Table Grid"
    t.autofit = True
    tblPr = t._tbl.tblPr
    tblPr.append(OxmlElement("w:bidiVisual"))
    w = tblPr.find(qn("w:tblW"))
    if w is None: w = OxmlElement("w:tblW"); tblPr.append(w)
    w.set(qn("w:w"), "0"); w.set(qn("w:type"), "auto")
    for r_i, row in enumerate(rows):
        for c_i, txt in enumerate(row):
            cell = t.cell(r_i, c_i)
            tcPr = cell._tc.get_or_add_tcPr()
            for tcw in tcPr.findall(qn("w:tcW")): tcPr.remove(tcw)
            cell.paragraphs[0].text = txt
    # صف العناوين يتكرر، ولا ارتفاع ثابت لأي صف
    trPr = t.rows[0]._tr.get_or_add_trPr()
    trPr.append(OxmlElement("w:tblHeader"))
    for gc in t._tbl.tblGrid.findall(qn("w:gridCol")):
        gc.set(qn("w:w"), str(int(10466 / len(rows[0]))))

lines = open(SRC, encoding="utf-8").read().splitlines()
styles = {"H1": "Heading 1", "H2": "Heading 2", "H3": "Heading 3", "N": "Normal"}
table = []
for line in lines + [""]:
    if line.startswith("|"):
        table.append([c.strip() for c in line.strip().strip("|").split("|")]); continue
    if table:
        add_table(table); table = []
        doc.add_paragraph("", style="Normal")
    if line == "---PAGE---":
        doc.add_page_break()
    elif ":" in line[:3]:
        key, text = line.split(":", 1)
        doc.add_paragraph(text.strip(), style=styles[key])

cp = doc.core_properties
cp.title = "الدرس الرقمي التفاعلي: الطقس (مراحل دورة الماء)"
cp.language = "ar-BH"
cp.subject = "TCIT419"
doc.save(OUT)
print("saved", OUT)
