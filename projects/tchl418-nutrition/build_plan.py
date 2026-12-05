# -*- coding: utf-8 -*-
"""Lesson plan (Word) in the shape of the college template: landscape, logos, red section bars, RTL tables."""
import sys
sys.path.insert(0, '/home/user/work/tchl418')
import plan_content as C
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import docx.opc.constants as OC

RED = 'E00000'
FONT = 'Arial'
D = Document()
s = D.sections[0]
s.orientation = WD_ORIENT.LANDSCAPE
s.page_width, s.page_height = Cm(29.7), Cm(21)
for m in ('left_margin', 'right_margin'): setattr(s, m, Cm(1.5))
s.top_margin, s.bottom_margin = Cm(1.2), Cm(1.2)
W = qn


def p_rtl(p, center=False, after=2):
    pPr = p._p.get_or_add_pPr()
    b = OxmlElement('w:bidi'); b.set(W('w:val'), '1'); pPr.insert(0, b)
    if center:
        jc = OxmlElement('w:jc'); jc.set(W('w:val'), 'center'); pPr.append(jc)
    p.paragraph_format.space_after = Pt(after); p.paragraph_format.space_before = Pt(0)


def run(p, text, bold=False, color=None, size=10.5, underline=False):
    r = p.add_run(text)
    rPr = r._r.get_or_add_rPr()
    f = OxmlElement('w:rFonts')
    for a in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'): f.set(W(a), FONT)
    rPr.insert(0, f)
    if bold: r.bold = True; r.font.cs_bold = True
    if underline: r.underline = True
    if color: r.font.color.rgb = RGBColor.from_string(color)
    r.font.size = Pt(size)
    sz = OxmlElement('w:szCs'); sz.set(W('w:val'), str(int(size * 2))); rPr.append(sz)
    x = OxmlElement('w:rtl'); x.set(W('w:val'), '1'); rPr.append(x)
    return r


def link(p, url, size=10):
    rid = p.part.relate_to(url, OC.RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    h = OxmlElement('w:hyperlink'); h.set(qn('r:id'), rid)
    r = OxmlElement('w:r'); rPr = OxmlElement('w:rPr')
    f = OxmlElement('w:rFonts')
    for a in ('w:ascii', 'w:hAnsi', 'w:cs'): f.set(W(a), FONT)
    rPr.append(f)
    c = OxmlElement('w:color'); c.set(W('w:val'), '1155CC'); rPr.append(c)
    u = OxmlElement('w:u'); u.set(W('w:val'), 'single'); rPr.append(u)
    sz = OxmlElement('w:sz'); sz.set(W('w:val'), str(size * 2)); rPr.append(sz)
    r.append(rPr); t = OxmlElement('w:t'); t.text = '\u200e' + url + '\u200e'; r.append(t); h.append(r); p._p.append(h)


def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement('w:shd'); sh.set(W('w:val'), 'clear'); sh.set(W('w:color'), 'auto'); sh.set(W('w:fill'), fill); tcPr.append(sh)


def cell_text(cell, items, size=10.5):
    """items: str | list of str | list of (kind,text)"""
    cell.text = ''
    first = True
    if isinstance(items, str): items = [items]
    for it in items:
        kind, txt = it if isinstance(it, tuple) else ('p', it)
        p = cell.paragraphs[0] if first else cell.add_paragraph(); first = False
        p_rtl(p)
        if kind == 'h':
            run(p, txt, True, None, size, True)
        elif kind == 'role':
            run(p, '• ' + txt, True, None, size)
        elif kind == 'li':
            run(p, '- ' + txt, size=size)
        elif kind == 'link' or (kind == 'p' and txt.startswith('http')):
            link(p, txt, 9)
        elif kind == 'b':
            run(p, txt, True, None, size)
        else:
            run(p, txt, size=size)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP


def table(cols_cm):
    t = D.add_table(rows=0, cols=len(cols_cm)); t.style = 'Table Grid'; t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for gc, w in zip(t._tbl.tblGrid.findall(W('w:gridCol')), cols_cm): gc.set(W('w:w'), str(int(w * 567)))
    tblPr = t._tbl.tblPr
    tw = tblPr.find(W('w:tblW')); tw.set(W('w:w'), str(int(sum(cols_cm) * 567))); tw.set(W('w:type'), 'dxa')
    lay = OxmlElement('w:tblLayout'); lay.set(W('w:type'), 'fixed'); tw.addnext(lay)
    return t


def fix_widths(t, cols_cm):
    for r in t.rows:
        for c, w in zip(r.cells, cols_cm): c.width = Cm(w)


def bar(t, title):
    r = t.add_row(); c = r.cells[0].merge(r.cells[-1])
    shade(c, RED); cell_text(c, [])
    p = c.paragraphs[0]; p_rtl(p, center=True); run(p, title, True, 'FFFFFF', 11)


def spacer(h=4):
    p = D.add_paragraph(); p.paragraph_format.space_after = Pt(h)


# ---------- header ----------
hdr = s.header; hdr.is_linked_to_previous = False
ht = hdr.add_table(rows=1, cols=3, width=Cm(26.7))
for gc, w in zip(ht._tbl.tblGrid.findall(W('w:gridCol')), (8, 10.7, 8)): gc.set(W('w:w'), str(int(w * 567)))
c0, c1, c2 = ht.rows[0].cells
c0.paragraphs[0].add_run().add_picture('/home/user/work/tchl418/in/logo_moe.png', height=Cm(1.4))
p = c1.paragraphs[0]; p_rtl(p, center=True); run(p, 'خطة درس', False, None, 14)
p = c2.paragraphs[0]; p.alignment = 2; p.add_run().add_picture('/home/user/work/tchl418/in/logo_btc.png', height=Cm(1.4))
hdr.paragraphs[0].text = ''
fp = s.footer.paragraphs[0]; p_rtl(fp, center=True)
fr = fp.add_run(); fc = OxmlElement('w:fldSimple'); fc.set(W('w:instr'), 'PAGE'); fp._p.append(fc)

# ---------- معلومات عامة ----------
GW = [4.2, 2.4, 5.3, 2.4, 9.8, 2.6]   # physical left→right: v3 l3 v2 l2 v1 l1
t = table(GW); bar(t, 'معلومات عامة')
for row in C.GENERAL:
    cc = t.add_row().cells
    (l1, v1), (l2, v2), (l3, v3) = row
    for cell, txt in zip(cc, [v3, l3, v2, l2, v1, l1]):
        cell_text(cell, txt)
fix_widths(t, GW)
spacer()

# ---------- معلومات الدرس ----------
LW = [19.7, 7.0]
t = table(LW); bar(t, 'معلومات الدرس')
for lab, val in C.LESSON:
    cc = t.add_row().cells
    if lab.startswith('المواد'):
        txt = val.split('الأدوات:')
        cell_text(cc[0], [('b', 'المصادر:'), txt[0].replace('المصادر:', '').strip(), ('b', 'الأدوات:'), txt[1].strip()])
    else:
        cell_text(cc[0], val)
    cell_text(cc[1], lab)
fix_widths(t, LW)
spacer()

# ---------- الأهداف ----------
OW = [6.0, 3.6, 17.1]
t = table(OW); bar(t, 'الأهداف التعليمية والسلوكية')
hc = t.add_row().cells
for cell, txt in zip(hc, ['أداة القياس', 'المجال', 'الهدف']):
    shade(cell, 'F2F2F2'); cell_text(cell, [('b', txt)])
for i, (o, d, m) in enumerate(C.OBJECTIVES, 1):
    cc = t.add_row().cells
    cell_text(cc[2], f'{i}) {o}'); cell_text(cc[1], d); cell_text(cc[0], m)
fix_widths(t, OW)
spacer()

# ---------- المحتوى ----------
CW = [5.0, 9.7, 3.6, 5.6, 2.8]  # تقييم | الإجراءات | المواد | الأهداف | الزمن  (left→right)
t = table(CW); bar(t, 'المحتوى')
hc = t.add_row().cells
for cell, txt in zip(hc, ['تقييم التعلم/ التقويم من أجل التعلم', 'الإجراءات والأنشطة', 'المواد التعليمية/ الاستراتيجيات التعليمية', 'هدف الجلسة', 'الجلسة والزمن']):
    shade(cell, 'F2F2F2'); cell_text(cell, [('b', txt)])
for row in C.ROWS:
    cc = t.add_row().cells
    cell_text(cc[4], row['time'])
    cell_text(cc[3], [('b', row['obj'])])
    cell_text(cc[2], [y for x in row['mat'] for y in (('b', x.split(':', 1)[0] + ':'), x.split(':', 1)[1].strip())], 9.5)
    cell_text(cc[1], row['proc'])
    cell_text(cc[0], row['eval'])
fix_widths(t, CW)
spacer()


def section(title, cols_cm, header, rows):
    t = table(cols_cm); bar(t, title)
    if header:
        hc = t.add_row().cells
        for cell, txt in zip(hc, header):
            shade(cell, 'F2F2F2'); cell_text(cell, [('b', txt)])
    for r in rows:
        cc = t.add_row().cells
        for cell, txt in zip(cc, r): cell_text(cell, txt)
    fix_widths(t, cols_cm); spacer()

section('إجراءات السلامة وتصميم البيئة', [20.7, 6.0], None, [(b, [('b', a)]) for a, b in C.SAFETY])
section('أدوات التقييم والمتابعة', [6.4, 5.4, 9.0, 5.9], ['القرار الناتج', 'التوقيت', 'الوصف', 'الأداة'], [(d, c, b, [('b', a)]) for a, b, c, d in C.ASSESS])

FW = [26.7]
t = table(FW); bar(t, 'النتائج المتوقعة، والأساس العلمي، والمراجع، والملاحق')
c = t.add_row().cells[0]; c.text = ''
items = [('H', 'النتائج المتوقعة:')] + [('li', x) for x in C.RESULTS] + [('H', 'الأساس العلمي للخطة:'), ('p', C.WHY), ('H', 'المراجع (APA 7):')] + [('ref', x) for x in C.REFS] + [('H', 'ملاحق الخطة (في ملف الملاحق المرفق):')] + [('li', x) for x in C.ATTACH]
first = True
for kind, val in items:
    p = c.paragraphs[0] if first else c.add_paragraph(); first = False
    if kind == 'ref':
        p.paragraph_format.left_indent = Cm(1); p.paragraph_format.first_line_indent = Cm(-1); p.paragraph_format.space_after = Pt(2)
        for k, seg in enumerate(val.split('*')):
            if not seg: continue
            r = p.add_run(seg); r.font.size = Pt(10); r.font.name = FONT; r.italic = bool(k % 2)
        continue
    p_rtl(p, after=2)
    if kind == 'H': run(p, val, True, RED, 11.5, True)
    elif kind == 'li': run(p, '- ' + val, size=10.5)
    else: run(p, val, size=10.5)
fix_widths(t, FW)

out = '/home/user/work/tchl418/out/الخطة_المحددة_التغذية_الصحية_TCHL418.docx'
import os; os.makedirs('/home/user/work/tchl418/out', exist_ok=True)
D.save(out); print('saved', out)
