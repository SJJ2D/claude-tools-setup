import copy, glob, re, sys
from docx import Document
from docx.shared import Pt, Cm, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

SP = '/tmp/claude-0/s/768824161586/scratchpad/'
SRC = glob.glob('/root/.claude/uploads/4098fe5c-4831-5e72-9c04-aba87cf1a918/0043a3a7-*.docx')[0]
TXT = '/home/user/claude-tools-setup/projects/tcst418-energy-ambassadors/reflection.md'
OUT = sys.argv[1]
BODY_PT = float(sys.argv[2]) if len(sys.argv) > 2 else 13
MARG_LR = 2.0; MARG_TB = 2.0
AFTER = 4

doc = Document(SRC)
body = doc.element.body
first = body[0]  # existing "." paragraph before rubric table


def bidi(p, align='both'):
    pPr = p._p.get_or_add_pPr()
    b = OxmlElement('w:bidi'); pPr.insert(0, b)
    jc = OxmlElement('w:jc'); jc.set(qn('w:val'), align); pPr.append(jc)


def run(p, text, font='Arial', size=13, bold=False, color=None, underline=False):
    r = p.add_run(text)
    rPr = r._r.get_or_add_rPr()
    f = OxmlElement('w:rFonts')
    for k in ('ascii', 'hAnsi', 'cs', 'eastAsia'):
        f.set(qn('w:' + k), font)
    rPr.insert(0, f)
    if bold:
        rPr.append(OxmlElement('w:b')); rPr.append(OxmlElement('w:bCs'))
    if underline:
        u = OxmlElement('w:u'); u.set(qn('w:val'), 'single'); rPr.append(u)
    if color:
        c = OxmlElement('w:color'); c.set(qn('w:val'), color); rPr.append(c)
    for tag in ('w:sz', 'w:szCs'):
        s = OxmlElement(tag); s.set(qn('w:val'), str(int(size * 2))); rPr.append(s)
    rPr.append(OxmlElement('w:rtl'))
    return r


def spacing(p, before=0, after=0, line=None):
    pf = p.paragraph_format
    pf.space_before = Pt(before); pf.space_after = Pt(after)
    if line: pf.line_spacing = line


def newp(align='center'):
    p = doc.add_paragraph()
    body.remove(p._p)
    first.addprevious(p._p)
    bidi(p, align)
    return p


def shade(el_pr, fill):
    shd = OxmlElement('w:shd'); shd.set(qn('w:val'), 'clear'); shd.set(qn('w:color'), 'auto'); shd.set(qn('w:fill'), fill)
    el_pr.append(shd)

# ---------- page 1: cover ----------
p = newp(); spacing(p, 0, 6)
p.add_run().add_picture(SP + 'img/col-002.png', width=Cm(16))
p = newp(); spacing(p, 18, 6); run(p, 'المشروع النهائي: درس سفراء الطاقة', 'Calibri', 22, True)
p = newp(); spacing(p, 0, 6); run(p, '(التأمل البعدي)', 'Calibri', 20, True, '385723', underline=True)
p = newp(); spacing(p, 0, 12); run(p, 'TCST418', 'Calibri', 26, True, 'C00000')
p = newp(); spacing(p, 0, 18)
p.add_run().add_picture(SP + 'img/cover.png', width=Cm(9.5))

# info box (one-cell table)
tbl = doc.add_table(rows=1, cols=1)
body.remove(tbl._tbl); first.addprevious(tbl._tbl)
tblPr = tbl._tbl.tblPr
bv = OxmlElement('w:bidiVisual'); tblPr.append(bv)
jc = OxmlElement('w:jc'); jc.set(qn('w:val'), 'center'); tblPr.append(jc)
w = OxmlElement('w:tblW'); w.set(qn('w:w'), str(int(Cm(11).twips))); w.set(qn('w:type'), 'dxa')
for old in tblPr.findall(qn('w:tblW')): tblPr.remove(old)
tblPr.append(w)
borders = OxmlElement('w:tblBorders')
for side in ('top', 'left', 'bottom', 'right'):
    b = OxmlElement('w:' + side); b.set(qn('w:val'), 'single'); b.set(qn('w:sz'), '18'); b.set(qn('w:color'), '404040')
    borders.append(b)
tblPr.append(borders)
cell = tbl.rows[0].cells[0]
cell.width = Cm(11)
shade(cell._tc.get_or_add_tcPr(), 'DCE6F2')
info = [('الاسم: ', 'سجاد مهدي عبد الله الصياد'), ('الرقم الأكاديمي: ', '202102571'),
        ('الشعبة: ', 'الأولى'), ('إشراف: ', 'أ. شيماء العم')]
cp = cell.paragraphs[0]
for i, (k, v) in enumerate(info):
    pp = cp if i == 0 else cell.add_paragraph()
    bidi(pp, 'center'); spacing(pp, 6 if i == 0 else 0, 6 if i == 3 else 4)
    run(pp, k + v, 'Calibri', 15, True)

# page break
p = newp(); run(p, '', 'Arial', 2).add_break(WD_BREAK.PAGE); spacing(p, 0, 0)

# ---------- page 2: reflection ----------
p = newp('center'); spacing(p, 0, 8)
r = run(p, ' التأمل: ', 'Calibri', 16, True)
shade(r._r.get_or_add_rPr(), 'F8CBAD')

paras = [x.strip() for x in open(TXT, encoding='utf8').read().split('\n\n') if x.strip()]
for para in paras:
    p = newp('both'); spacing(p, 0, AFTER, 1.0)
    for i, seg in enumerate(re.split(r'\*\*', para)):
        if not seg: continue
        if i % 2:
            run(p, seg, 'Arial', BODY_PT, True, 'C00000')
        else:
            run(p, seg, 'Arial', BODY_PT)

# rubric page: replace the floating text-box paragraph with an inline heading
p = newp('center'); spacing(p, 0, 0)
run(p, '', 'Arial', 2).add_break(WD_BREAK.PAGE)
p = newp('center'); spacing(p, 0, 10)
r = run(p, ' الروبرك: ', 'Calibri', 16, True)
shade(r._r.get_or_add_rPr(), 'F8CBAD')
body.remove(first)
for el in list(body):
    if el.tag == qn('w:p') and el.xpath('.//*[local-name()="txbxContent"]'):
        body.remove(el)
tbl = body.findall(qn('w:tbl'))[-1]
prev = tbl.getprevious()
while prev is not None and prev.tag == qn('w:p') and not ''.join(prev.itertext()).strip().startswith('الروبرك') and ''.join(prev.itertext()).strip() in ('', '...'):
    nxt = prev.getprevious(); body.remove(prev); prev = nxt

# page border on section
sectPr = body.find(qn('w:sectPr'))
pb = OxmlElement('w:pgBorders'); pb.set(qn('w:offsetFrom'), 'page')
for side in ('top', 'left', 'bottom', 'right'):
    b = OxmlElement('w:' + side); b.set(qn('w:val'), 'dashSmallGap'); b.set(qn('w:sz'), '12'); b.set(qn('w:space'), '20'); b.set(qn('w:color'), 'C0504D')
    pb.append(b)
pgMar = sectPr.find(qn('w:pgMar'))
for k,v in (('left',MARG_LR),('right',MARG_LR),('top',MARG_TB),('bottom',MARG_TB)): pgMar.set(qn('w:'+k), str(int(Cm(v).twips)))
pgMar.addnext(pb)
doc.save(OUT)
print('saved', OUT)
