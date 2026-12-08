# -*- coding: utf-8 -*-
"""Fills the student's own lesson-plan template (خطة درس) with the v2 nutrition plan."""
import copy, sys, subprocess, os
import docx
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
sys.path.insert(0, '/home/user/work/tchl418v2')
import plan_content as C

ROOT = '/home/user/work/tchl418v2'
OUT = f'{ROOT}/out/الخطة_المحددة_سوق_الفريج_TCHL418.docx'
d = docx.Document(f'{ROOT}/in/template.docx')
T = d.tables
GEN, LES, OPEN, INTRO, CONT, CLOSE, SKILL = T


def mk_run(text, b=False, i=False, size=10, color=None):
    r = OxmlElement('w:r'); rPr = OxmlElement('w:rPr')
    f = OxmlElement('w:rFonts')
    for k in ('w:asciiTheme', 'w:hAnsiTheme', 'w:cstheme'):
        f.set(qn(k), 'minorBidi')
    rPr.append(f)
    if b:
        rPr.append(OxmlElement('w:b')); rPr.append(OxmlElement('w:bCs'))
    if i:
        rPr.append(OxmlElement('w:i')); rPr.append(OxmlElement('w:iCs'))
    if color:
        c = OxmlElement('w:color'); c.set(qn('w:val'), color); rPr.append(c)
    for k in ('w:sz', 'w:szCs'):
        s = OxmlElement(k); s.set(qn('w:val'), str(int(size * 2))); rPr.append(s)
    rPr.append(OxmlElement('w:rtl'))
    r.append(rPr)
    t = OxmlElement('w:t'); t.set(qn('xml:space'), 'preserve'); t.text = text; r.append(t)
    return r


def write(cell, items, size=10, center=False, color=None, bold=False, after=40):
    """items: str | (style, str) ; '\n' starts new paragraph. style: b, i, bi, bullet."""
    if isinstance(items, str):
        items = [items]
    tc = cell._tc
    ps = tc.findall(qn('w:p'))
    proto = copy.deepcopy(ps[0])
    for ch in list(proto):
        if ch.tag != qn('w:pPr'):
            proto.remove(ch)
    pPr = proto.find(qn('w:pPr'))
    if pPr is None:
        pPr = OxmlElement('w:pPr'); proto.insert(0, pPr)
    for tag in ('w:numPr', 'w:jc', 'w:spacing', 'w:ind'):
        for e in pPr.findall(qn(tag)):
            pPr.remove(e)
    if pPr.find(qn('w:bidi')) is None:
        pPr.insert(0, OxmlElement('w:bidi'))
    sp = OxmlElement('w:spacing'); sp.set(qn('w:before'), '0'); sp.set(qn('w:after'), str(after)); sp.set(qn('w:line'), '252'); sp.set(qn('w:lineRule'), 'auto')
    pPr.append(sp)
    if center:
        jc = OxmlElement('w:jc'); jc.set(qn('w:val'), 'center'); pPr.append(jc)
    for p in ps:
        tc.remove(p)
    cur = copy.deepcopy(proto); tc.append(cur)
    for it in items:
        if it == '\n' or it == '\n\n':
            cur = copy.deepcopy(proto); tc.append(cur)
            continue
        st, tx = (it if isinstance(it, tuple) else ('', it))
        if st == 'bullet':
            if len(cur.findall(qn('w:r'))):
                cur = copy.deepcopy(proto); tc.append(cur)
            cur.append(mk_run('• ' + tx, size=size, color=color)); cur = copy.deepcopy(proto); tc.append(cur)
            continue
        if '*' in tx and st == 'ref':  # APA italics with *...*
            for k, seg in enumerate(tx.split('*')):
                if seg:
                    cur.append(mk_run(seg, i=bool(k % 2), size=size))
            continue
        cur.append(mk_run(tx, b=bold or 'b' in st, i='i' in st, size=size, color=color))
    # drop trailing empty paragraph
    last = tc.findall(qn('w:p'))[-1]
    if not last.findall(qn('w:r')) and len(tc.findall(qn('w:p'))) > 1:
        tc.remove(last)


def uniq(row):
    out, prev = [], None
    for c in row.cells:
        if c._tc is not prev:
            out.append(c); prev = c._tc
    return out


# ---------- معلومات عامة
for r, vals in zip(GEN.rows[1:], C.GENERAL):
    for c, v in zip(uniq(r), vals):
        lab = v in ('رقم الشعبة', 'الرقم الجامعي', 'الاسم', 'التاريخ', 'الفصل', 'السنة', 'اليوم/ الوقت', 'المدة', 'المادة/ المرحلة', 'الحصة/ الصف*', 'اسم المعلم المتعاون*', 'المدرسة*')
        write(c, v, size=10, center=False, bold=lab, after=0)

# ---------- معلومات الدرس (rebuild rows from prototype row 1)
proto_row = copy.deepcopy(LES.rows[1]._tr)
for r in list(LES.rows[1:]):
    LES._tbl.remove(r._tr)
for label, val in C.LESSON:
    tr = copy.deepcopy(proto_row); LES._tbl.append(tr)
    row = LES.rows[-1]
    cs = uniq(row)
    write(cs[0], label, size=10, bold=True, after=0)
    write(cs[1], val, size=10)


# ---------- استهلالي / مقدمة / ختامي
def fill_box(tb, spec):
    cs = uniq(tb.rows[1])  # [purpose, 'الغرض', time, 'المدة']
    write(cs[0], spec['purpose'], size=10)
    write(cs[2], spec['time'], size=10)
    write(uniq(tb.rows[2])[0], spec['body'], size=10)


fill_box(OPEN, C.OPENING); fill_box(INTRO, C.INTRO); fill_box(CLOSE, C.CLOSING)

# ---------- المحتوى
proto = copy.deepcopy(CONT.rows[3]._tr)
for r in list(CONT.rows[2:]):
    CONT._tbl.remove(r._tr)
for spec in C.ROWS:
    tr = copy.deepcopy(proto); CONT._tbl.append(tr)
    cs = uniq(CONT.rows[-1])  # [ev, proc, mat, obj, time]
    write(cs[0], spec['ev'], size=9.5)
    write(cs[1], spec['proc'], size=9.5)
    write(cs[2], spec['mat'], size=9.5)
    write(cs[3], spec['obj'], size=9.5)
    write(cs[4], spec['time'], size=9.5, center=True, bold=True)
# allow rows to break across pages
for tr in CONT._tbl.findall(qn('w:tr')):
    trPr = tr.find(qn('w:trPr'))
    if trPr is not None:
        for e in trPr.findall(qn('w:cantSplit')):
            trPr.remove(e)

# ---------- مهارات القرن 21
names = [c.text.strip() for c in uniq(SKILL.rows[2])]
for c, n in zip(uniq(SKILL.rows[3]), names):
    on = n in C.SKILLS_ON
    write(c, '☑' if on else '☐', size=12, center=True, bold=on, color='0E5E6F' if on else None, after=0)
    tcPr = c._tc.find(qn('w:tcPr')); shd = tcPr.find(qn('w:shd'))
    shd.set(qn('w:fill'), 'FFE699' if on else 'FFFFFF')
    for k in ('w:themeFill',):
        if shd.get(qn(k)):
            del shd.attrib[qn(k)]

# ---------- added sections, inserted after the skills table
anchor = SKILL._tbl
spacer_p = copy.deepcopy(d.element.body.findall(qn('w:p'))[1])


def insert_after(el):
    global anchor
    sp = copy.deepcopy(spacer_p)
    anchor.addnext(sp); sp.addnext(el); anchor = el


def set_header(tbl_el, text):
    tb = docx.table.Table(tbl_el, d)
    write(uniq(tb.rows[0])[0], text, size=11, center=True, color='FFFFFF', bold=True, after=0)
    return tb


def label_value_section(title, rows):
    el = copy.deepcopy(LES._tbl)
    tb = docx.table.Table(el, d)
    proto_r = copy.deepcopy(tb.rows[1]._tr)
    for r in list(tb.rows[1:]):
        el.remove(r._tr)
    set_header(el, title)
    for lab, val in rows:
        tr = copy.deepcopy(proto_r); el.append(tr)
        cs = uniq(tb.rows[-1])
        write(cs[0], lab, size=10, bold=True, after=0)
        write(cs[1], val if isinstance(val, list) else [val], size=10)
    insert_after(el)


def body_section(title, items, size=10):
    el = copy.deepcopy(CLOSE._tbl)
    tb = docx.table.Table(el, d)
    el.remove(tb.rows[1]._tr)
    set_header(el, title)
    write(uniq(tb.rows[1])[0], items, size=size)
    insert_after(el)
    return el


def grid_section(title, hdr, rows, widths):
    el = copy.deepcopy(CONT._tbl)
    tb = docx.table.Table(el, d)
    proto_r = copy.deepcopy(tb.rows[2]._tr)
    for r in list(tb.rows[2:]):
        el.remove(r._tr)
    set_header(el, title)
    # visual order of CONT is right-to-left = XML order reversed
    for c, h in zip(uniq(tb.rows[1]), list(reversed(hdr))):
        write(c, h, size=10, center=True, bold=True, after=0)
    for row in rows:
        tr = copy.deepcopy(proto_r); el.append(tr)
        for k, (c, v) in enumerate(zip(uniq(tb.rows[-1]), list(reversed(row)))):
            write(c, v, size=9.5, bold=(k == len(row) - 1), after=0)
    # widths (XML order)
    ws = list(reversed(widths))
    for gc, w in zip(el.find(qn('w:tblGrid')).findall(qn('w:gridCol')), ws):
        gc.set(qn('w:w'), str(w))
    for tr in el.findall(qn('w:tr'))[1:]:
        for tc, w in zip(tr.findall(qn('w:tc')), ws):
            tc.find(qn('w:tcPr')).find(qn('w:tcW')).set(qn('w:w'), str(w))
    insert_after(el)


label_value_section('أدوار المعلم والتلميذ والأسرة والمجتمع', C.ROLES)
label_value_section('إجراءات السلامة وتصميم البيئة', C.SAFETY)
label_value_section('دعم التلاميذ المتأثرين جسديًا ونفسيًا', C.SUPPORT)
grid_section('أدوات التقييم والمتابعة', C.ASSESS_HDR, C.ASSESS, [3300, 1700, 3700, 3000, 3037])
res = []
for k, r in enumerate(C.RESULTS, 1):
    res += [f'{k}. {r}', '\n']
res += [('i', C.RESULTS_NOTE)]
body_section('النتائج المتوقعة', res)
body_section('الأساس العلمي للخطة', [C.WHY])
refs = []
for r in C.REFS:
    refs += [('ref', r), '\n']
ref_tbl = body_section('المراجع (APA 7th Edition)', refs[:-1], size=10)
att = []
for a in C.ATTACH:
    att += [a, '\n']
body_section('الملحقات والوسائل التعليمية (ملف مستقل)', att[:-1])

# صور اللعبة الرقمية: صورتان في كل سطر مع تعليق تحت كل سطر
g_el = body_section('صور من اللعبة الرقمية (الملحق 12)', [C.GAME_NOTE])
g_cell = uniq(docx.table.Table(g_el, d).rows[1])[0]
from docx.shared import Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
gt = g_cell.add_table(rows=len(C.GAME_SHOTS) // 2, cols=2)
for k, (img, cap) in enumerate(C.GAME_SHOTS):
    c = gt.cell(k // 2, 1 - k % 2)  # الصورة الأولى في اليمين
    pp = c.paragraphs[0]; pp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pp.add_run().add_picture(f'/home/user/work/tchl418v2/{img}', width=Cm(9.4))
    cp = c.add_paragraph(); cp.alignment = WD_ALIGN_PARAGRAPH.CENTER; cp.paragraph_format.bidi = True
    cp.paragraph_format.space_after = docx.shared.Pt(6)
    r = cp.add_run(f'الصورة {k + 1}: {cap}'); r.font.size = docx.shared.Pt(9.5); r.font.rtl = True; r.font.name = 'Arial'
    r._r.get_or_add_rPr().append(OxmlElement('w:rtl'))
_e = g_cell.add_paragraph(); _e.paragraph_format.space_after = 0; _e.add_run('').font.size = docx.shared.Pt(1)

# English refs paragraphs should be LTR: flip bidi/jc for the reference cell paragraphs
for p in docx.table.Table(ref_tbl, d).rows[1].cells[0]._tc.findall(qn('w:p')):
    pPr = p.find(qn('w:pPr'))
    for e in pPr.findall(qn('w:bidi')):
        pPr.remove(e)
    jc = OxmlElement('w:jc'); jc.set(qn('w:val'), 'left'); pPr.append(jc)
    ind = OxmlElement('w:ind'); ind.set(qn('w:left'), '567'); ind.set(qn('w:hanging'), '567'); pPr.append(ind)
    for r in p.findall(qn('w:r')):
        rtl = r.find(qn('w:rPr')).find(qn('w:rtl'))
        if rtl is not None:
            r.find(qn('w:rPr')).remove(rtl)

def set_widths(el, ws):
    for gc, w in zip(el.find(qn('w:tblGrid')).findall(qn('w:gridCol')), ws):
        gc.set(qn('w:w'), str(w))
    for tr in el.findall(qn('w:tr')):
        tcs = tr.findall(qn('w:tc'))
        if len(tcs) == len(ws):
            for tc, w in zip(tcs, ws):
                tc.find(qn('w:tcPr')).find(qn('w:tcW')).set(qn('w:w'), str(w))


set_widths(CONT._tbl, [2600, 5650, 2700, 2900, 926])


def keep(el, upto):
    trs = el.findall(qn('w:tr'))
    for tr in trs[:upto]:
        trPr = tr.find(qn('w:trPr'))
        if trPr is None:
            trPr = OxmlElement('w:trPr'); tr.insert(0, trPr)
        if trPr.find(qn('w:cantSplit')) is None:
            trPr.append(OxmlElement('w:cantSplit'))
        for p in tr.iter(qn('w:p')):
            pPr = p.find(qn('w:pPr'))
            if pPr is None:
                pPr = OxmlElement('w:pPr'); p.insert(0, pPr)
            if pPr.find(qn('w:keepNext')) is None:
                pPr.insert(0, OxmlElement('w:keepNext'))


for el in d.element.body.findall(qn('w:tbl')):  # floating template tables overlap when text grows: make them inline
    tp = el.find(qn('w:tblPr'))
    for e in tp.findall(qn('w:tblpPr')) + tp.findall(qn('w:tblOverlap')):
        tp.remove(e)
    if tp.find(qn('w:jc')) is None:
        jc = OxmlElement('w:jc'); jc.set(qn('w:val'), 'center')
        tw = tp.find(qn('w:tblW'))
        tw.addnext(jc) if tw is not None else tp.append(jc)

for el in d.element.body.findall(qn('w:tbl')):
    n = len(el.findall(qn('w:tr')))
    keep(el, n - 1 if n <= 4 else 2)
keep(SKILL._tbl, 3)


def page_break_before(el):
    p = el.find(qn('w:tr')).find('.//' + qn('w:p'))
    pPr = p.find(qn('w:pPr'))
    pPr.insert(0, OxmlElement('w:pageBreakBefore'))


page_break_before(CONT._tbl)
page_break_before(SKILL._tbl)
page_break_before(g_el)
page_break_before(ref_tbl)

os.makedirs(f'{ROOT}/out', exist_ok=True)
d.save(OUT)
subprocess.run(['python3', '/root/.claude/skills/pptx/scripts/office/soffice.py', '--headless', '--convert-to', 'pdf', '--outdir', f'{ROOT}/out', OUT], capture_output=True)
print('saved', OUT)
