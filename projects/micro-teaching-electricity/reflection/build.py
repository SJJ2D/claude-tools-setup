from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
import sys

OUT = sys.argv[1]
d = Document()
sec = d.sections[0]
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
for m in ('left_margin', 'right_margin', 'top_margin', 'bottom_margin'):
    setattr(sec, m, Cm(2.54))
bidi = OxmlElement('w:bidi'); sec._sectPr.append(bidi)

st = d.styles['Normal']
st.font.name = 'Arial'; st.font.size = Pt(13)
rpr = st.element.get_or_add_rPr()
rf = rpr.find(qn('w:rFonts'))
for a in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'):
    rf.set(qn(a), 'Arial')
sz = OxmlElement('w:szCs'); sz.set(qn('w:val'), '26'); rpr.append(sz)


def par(text='', b=False, size=None, align=WD_ALIGN_PARAGRAPH.JUSTIFY, after=0, before=0, color=None, line=None):
    p = d.add_paragraph()
    p.paragraph_format.space_after = Pt(after); p.paragraph_format.space_before = Pt(before)
    if line: p.paragraph_format.line_spacing = line
    p.alignment = align
    p._p.get_or_add_pPr().insert(0, OxmlElement('w:bidi'))
    if text:
        r = p.add_run(text); r.bold = b
        rp = r._r.get_or_add_rPr(); rp.append(OxmlElement('w:rtl'))
        if b: rp.append(OxmlElement('w:bCs'))
        if size:
            r.font.size = Pt(size); e = OxmlElement('w:szCs'); e.set(qn('w:val'), str(int(size * 2))); rp.append(e)
        if color: r.font.color.rgb = RGBColor.from_string(color)
    return p


C = WD_ALIGN_PARAGRAPH.CENTER
# ---------- الغلاف ----------
par('جامعة البحرين', True, 18, C, before=40)
par('كلية محمد جابر الأنصاري للمعلمين', True, 15, C)
par('قسم الرياضيات والعلوم وتكنولوجيا المعلومات والاتصال', False, 14, C, after=60)
par('تعليم STEAM لمعلمي المرحلة الابتدائية', True, 17, C)
par('STEAM Education for Primary Teachers  (TCST418)', False, 14, C, after=50)
par('التأمل البعدي الفردي في التدريس المصغر', True, 22, C, color='1F4E79')
par('درس «الموصلات والعوازل» – الصف الثالث الابتدائي', False, 15, C)
par('الجزئية المعروضة: التكامل مع التربية للمواطنة (قيمة الاعتدال)', False, 15, C, after=90)
for k, v in [('إعداد الطالب:', 'سجاد مهدي عبدالله الصياد'), ('الرقم الجامعي:', '202102571'), ('الشعبة:', '2'),
             ('مدرّسة المقرر:', 'د. شيماء العم'), ('الفصل الدراسي:', 'الأول 2026/2027')]:
    p = par('', align=C, after=6)
    r = p.add_run(k + ' '); r.bold = True; r.font.size = Pt(15)
    rp = r._r.get_or_add_rPr(); rp.append(OxmlElement('w:rtl')); rp.append(OxmlElement('w:bCs'))
    e = OxmlElement('w:szCs'); e.set(qn('w:val'), '30'); rp.append(e)
    r = p.add_run(v); r.font.size = Pt(15)
    rp = r._r.get_or_add_rPr(); rp.append(OxmlElement('w:rtl'))
    e = OxmlElement('w:szCs'); e.set(qn('w:val'), '30'); rp.append(e)
p = par(); p.add_run().add_break(WD_BREAK.PAGE)

# ---------- التأمل ----------
par('التأمل البعدي: جزئية التربية للمواطنة (قيمة الاعتدال)', True, 14, C, after=6)
for t in open(sys.argv[2], encoding='utf-8').read().strip().split('\n\n'):
    par(t.strip(), after=5, line=1.0)
p = par(); p.add_run().add_break(WD_BREAK.PAGE)

# ---------- المعايير ----------
p = par(align=C)
p.add_run().add_picture(sys.argv[3], width=Cm(15.9))
d.core_properties.title = 'التأمل البعدي الفردي'
d.core_properties.author = 'سجاد مهدي عبدالله الصياد'
d.save(OUT)
