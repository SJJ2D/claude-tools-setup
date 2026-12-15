import re
# يحوّل الكتاب الإلكتروني (epub_src) إلى ملفي Word:
#   python3 epub2docx.py full  -> الكتاب كاملًا بالصور ورموز QR والروابط
#   python3 epub2docx.py text  -> نص الكتاب فقط (بلا صور ولا روابط ولا عناصر تنقل)
import sys, os, re
from lxml import etree
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import docx.opc.constants as OC

MODE = sys.argv[1] if len(sys.argv) > 1 else 'full'
FULL = MODE == 'full'
ROOT = os.path.dirname(os.path.abspath(__file__))
OE = ROOT + '/epub_src/OEBPS'
OUT = ROOT + '/out/' + ('الكتاب_الإلكتروني_كاملًا_الخلية_النباتية_والحيوانية.docx' if FULL else 'نص_الكتاب_الإلكتروني_الخلية_النباتية_والحيوانية.docx')
NS = {'h': 'http://www.w3.org/1999/xhtml'}
FONT = 'Arial'
BOXC = {'blue': 'EBF4FB', 'amber': 'FEF3C7', 'purple': 'F1EDFB', '': 'F2F7F4'}

D = Document()
sec = D.sections[0]
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
for a in ('left_margin', 'right_margin'): setattr(sec, a, Cm(2.2))
sec.top_margin = sec.bottom_margin = Cm(2)
# اتجاه الصفحة من اليمين
sp = sec._sectPr; b = OxmlElement('w:bidi'); sp.append(b)

def style_font(st, size, bold=False, color=None):
    st.font.name = FONT; st.font.size = Pt(size); st.font.bold = bold
    rpr = st.element.get_or_add_rPr()
    rf = rpr.find(qn('w:rFonts'))
    if rf is None: rf = OxmlElement('w:rFonts'); rpr.append(rf)
    for k in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'): rf.set(qn(k), FONT)
    for tag in ('w:szCs',):
        e = OxmlElement(tag); e.set(qn('w:val'), str(int(size * 2))); rpr.append(e)
    if bold: rpr.append(OxmlElement('w:bCs'))
    if color: st.font.color.rgb = RGBColor.from_string(color)
    ppr = st.element.get_or_add_pPr(); ppr.append(OxmlElement('w:bidi'))
style_font(D.styles['Normal'], 12)
D.styles['Normal'].paragraph_format.space_after = Pt(5)
D.styles['Normal'].paragraph_format.line_spacing = 1.15
for n, sz, col in (('Heading 1', 20, '1C4532'), ('Heading 2', 15, '22543D'), ('Heading 3', 13, '2D3748')):
    style_font(D.styles[n], sz, True, col)
    D.styles[n].paragraph_format.space_before = Pt(12 if n != 'Heading 3' else 8)
    D.styles[n].paragraph_format.space_after = Pt(5)
    D.styles[n].paragraph_format.keep_with_next = True
for n in ('List Bullet', 'List Number'): style_font(D.styles[n], 12)

def rtl_par(p, align=WD_ALIGN_PARAGRAPH.RIGHT):
    ppr = p._p.get_or_add_pPr()
    if ppr.find(qn('w:bidi')) is None: ppr.insert(0, OxmlElement('w:bidi'))
    p.alignment = align
    return p

def add_run(p, text, b=False, i=False, u=False, ltr=False, color=None, size=None):
    if not FULL:   # نسخة النص: لا روابط إطلاقًا (حتى DOI في المراجع)
        text = re.sub(r'\s*https?://\S+', '', text)
    if not text: return
    r = p.add_run(text); r.bold = b or None; r.italic = i or None; r.underline = u or None
    rpr = r._r.get_or_add_rPr()
    if b: rpr.append(OxmlElement('w:bCs'))
    if not ltr: rpr.append(OxmlElement('w:rtl'))
    if color: r.font.color.rgb = RGBColor.from_string(color)
    if size: r.font.size = Pt(size); e = OxmlElement('w:szCs'); e.set(qn('w:val'), str(int(size * 2))); rpr.append(e)
    return r

def add_link(p, text, url):
    rid = p.part.relate_to(url, OC.RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    h = OxmlElement('w:hyperlink'); h.set(qn('r:id'), rid)
    r = OxmlElement('w:r'); rpr = OxmlElement('w:rPr')
    c = OxmlElement('w:color'); c.set(qn('w:val'), '2B6CB0'); rpr.append(c)
    uu = OxmlElement('w:u'); uu.set(qn('w:val'), 'single'); rpr.append(uu)
    if re.search('[؀-ۿ]', text): rpr.append(OxmlElement('w:rtl'))
    r.append(rpr); t = OxmlElement('w:t'); t.text = text; t.set(qn('xml:space'), 'preserve'); r.append(t)
    h.append(r); p._p.append(h)

def shade(cell, hexc):
    tcPr = cell._tc.get_or_add_tcPr(); s = OxmlElement('w:shd')
    s.set(qn('w:val'), 'clear'); s.set(qn('w:color'), 'auto'); s.set(qn('w:fill'), hexc); tcPr.append(s)

def table_rtl(t):
    tblPr = t._tbl.tblPr; tblPr.append(OxmlElement('w:bidiVisual'))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER

def clean(s): return re.sub(r'\s+', ' ', s or '')

def cls(e): return (e.get('class') or '').split()

def tag(e): return etree.QName(e).localname if isinstance(e.tag, str) else None

def is_url(s): return bool(re.match(r'\s*https?://', s or ''))

# ---------- النص داخل الفقرة ----------
def inline(p, e, fmt=None):
    fmt = dict(fmt or {})
    t = tag(e)
    if t in ('b', 'strong'): fmt['b'] = True
    if t in ('i', 'em'): fmt['i'] = True
    if t == 'u': fmt['u'] = True
    if t == 'br': p.add_run().add_break(); return
    if t == 'img':
        if FULL: picture_inline(p, e)
        return
    if t == 'span' and 'pill' in cls(e):
        fmt['color'] = '2F855A'; fmt['b'] = True
    if t == 'a':
        href = e.get('href') or ''
        txt = clean(''.join(e.itertext()))
        if href.startswith('http'):
            if FULL: add_link(p, txt, href)
            elif not is_url(txt) and 'btn' not in cls(e): add_run(p, txt, **fmt)
            return
        # روابط داخلية بين صفحات الكتاب: نص عادي
        if not FULL and ('btn' in cls(e)): return
        fmt_ = dict(fmt)
        add_run(p, txt, **fmt_); return
    if e.text: add_run(p, clean(e.text), ltr=(e.get('dir') == 'ltr' and not re.search('[؀-ۿ]', e.text)), **{k: v for k, v in fmt.items()})
    for c in e:
        inline(p, c, fmt)
        if c.tail: add_run(p, clean(c.tail), **fmt)

def picture_inline(p, e, w=None):
    src = e.get('src', '')
    path = os.path.normpath(os.path.join(OE, 'text', src))
    if not os.path.exists(path): return
    from PIL import Image
    iw, ih = Image.open(path).size
    name = os.path.basename(path)
    if w is None:
        w = 3.2 if name.startswith('qr_') else 2.6 if name.startswith('logo_') else min(15.5, iw / 96 * 2.54)
        if name == 'cover.jpg': w = 15.5
    try:
        p.add_run().add_picture(path, width=Cm(w))
    except Exception:   # صيغة لا يقرؤها Word مباشرة: نحوّلها إلى PNG
        tmp = '/tmp/claude-0/s/034407629127/scratchpad/conv_' + name + '.png'
        Image.open(path).convert('RGB').save(tmp)
        p.add_run().add_picture(tmp, width=Cm(w))

def has_block(e): return any(tag(c) in BLOCK for c in e)

BLOCK = {'p', 'div', 'h1', 'h2', 'h3', 'ul', 'ol', 'table', 'details', 'summary', 'audio', 'video', 'nav', 'img', 'li'}

def para(container, style=None):
    p = container.add_paragraph(style=style) if style else container.add_paragraph()
    return rtl_par(p)

# ---------- الكتل ----------
def block(e, C, depth=0, list_style=None):
    t = tag(e)
    if t is None: return
    c = cls(e)
    if t in ('h1', 'h2', 'h3'):
        lvl = int(t[1])
        if C is not D: lvl = 3  # العنوان داخل صندوق
        p = para(C, 'Heading %d' % lvl); inline(p, e); return
    if t == 'p':
        if 'url' in c:
            if FULL:
                p = para(C); u = clean(''.join(e.itertext())); add_link(p, u, u); rtl_par(p, WD_ALIGN_PARAGRAPH.LEFT)
            return
        if not FULL and not clean(''.join(e.itertext())).strip(): return
        txt = clean(''.join(e.itertext())).strip()
        if not FULL and e.find('.//h:a[@class]', NS) is not None and all('btn' in cls(a) for a in e.findall('.//h:a', NS)) and not clean(''.join(x.tail or '' for x in e.findall('.//h:a', NS))).strip():
            return  # فقرة أزرار فقط
        if FULL and txt and e.findall('.//h:a', NS) and all('btn' in cls(a) for a in e.findall('.//h:a', NS)):
            p = para(C)
            for a in e.findall('.//h:a', NS):
                href = a.get('href', ''); tx = clean(''.join(a.itertext()))
                if href.startswith('http'): add_link(p, tx, href)
                else: add_run(p, '« ' + tx + ' »', color='2F855A', b=True)
                add_run(p, '   ')
            return
        p = para(C)
        if 'bar' in c:
            add_run(p, txt, b=True, color='FFFFFF'); shade_par(p, '2F855A'); return
        if 'cap' in c:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            add_run(p, txt, i=True, color='4A5568', size=10.5); return
        if e.get('dir') == 'ltr': rtl_par(p, WD_ALIGN_PARAGRAPH.LEFT)
        inline(p, e); return
    if t in ('ul', 'ol'):
        st = 'List Bullet' if t == 'ul' else 'List Number'
        n = 0
        for li in e:
            if tag(li) != 'li': continue
            n += 1
            if C is D:
                p = para(C, st)
            else:
                p = para(C); add_run(p, ('• ' if t == 'ul' else '%d. ' % n))
            if t == 'ol' and C is D:
                p.style = D.styles['Normal']; add_run(p, '%d. ' % n, b=True)
            # النص وعناصر القائمة الداخلية
            inner_blocks = [x for x in li if tag(x) in ('ul', 'ol', 'table', 'div', 'p')]
            if li.text: add_run(p, clean(li.text))
            for x in li:
                if tag(x) in ('ul', 'ol', 'table', 'div', 'p'): block(x, C, depth + 1)
                else: inline(p, x)
                if x.tail: add_run(p, clean(x.tail))
            if depth: p.paragraph_format.right_indent = Cm(0.8 * depth)
        return
    if t == 'table':
        if 'planhead' in c:
            if FULL:
                p = para(C); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                for td in e.iter('{%s}td' % NS['h']):
                    img = td.find('.//h:img', NS)
                    if img is not None: picture_inline(p, img, 2.6)
                    else: add_run(p, '      ' + clean(''.join(td.itertext())) + '      ', b=True, size=16)
            else:
                p = para(C); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; add_run(p, 'خطة درس', b=True, size=16)
            return
        rows = [r for r in e.iter('{%s}tr' % NS['h'])]
        if not rows: return
        ncols = max(sum(int(cc.get('colspan', 1)) for cc in r if tag(cc) in ('td', 'th')) for r in rows)
        T = C.add_table(rows=0, cols=ncols); T.style = D.styles['Table Grid']; table_rtl(T)
        for r in rows:
            cells = [cc for cc in r if tag(cc) in ('td', 'th')]
            row = T.add_row().cells; k = 0
            for cc in cells:
                span = int(cc.get('colspan', 1))
                cell = row[k]
                if span > 1: cell = cell.merge(row[k + span - 1])
                k += span
                cell.paragraphs[0]._p.getparent().remove(cell.paragraphs[0]._p)
                if tag(cc) == 'th': shade(cell, 'E6F4EC')
                if 'url' in cls(cc):
                    if FULL:
                        p = rtl_par(cell.add_paragraph(), WD_ALIGN_PARAGRAPH.LEFT)
                        a = cc.find('.//h:a', NS); u = clean(''.join(cc.itertext()))
                        add_link(p, u, a.get('href') if a is not None else u)
                    else:
                        rtl_par(cell.add_paragraph())
                    continue
                if has_block(cc):
                    if cc.text and cc.text.strip():
                        p = rtl_par(cell.add_paragraph()); add_run(p, clean(cc.text))
                    for x in cc:
                        if tag(x) in BLOCK: block(x, cell, depth)
                        else:
                            p = rtl_par(cell.add_paragraph()); inline(p, x)
                        if x.tail and x.tail.strip():
                            p = rtl_par(cell.add_paragraph()); add_run(p, clean(x.tail))
                else:
                    p = rtl_par(cell.add_paragraph())
                    if tag(cc) == 'th': add_run(p, clean(''.join(cc.itertext())), b=True)
                    else: inline(p, cc)
                if not cell.paragraphs: rtl_par(cell.add_paragraph())
            # الجداول بلا عمود الروابط في نسخة النص
        if not FULL and any('url' in cls(cc) for r in rows for cc in r):
            # احذف عمود الروابط كله
            for r in T.rows:
                last = r.cells[-1]._tc; last.getparent().remove(last)
            grid = T._tbl.tblGrid; gc = grid.findall(qn('w:gridCol'))
            if gc: grid.remove(gc[-1])
        para(C)  # مسافة بعد الجدول
        return
    if t == 'img':
        if FULL:
            p = para(C); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; picture_inline(p, e)
        return
    if t in ('audio', 'video'):
        if FULL:
            p = para(C)
            kind = 'تسجيل صوتي' if t == 'audio' else 'فيديو'
            add_run(p, '[%s داخل الكتاب الإلكتروني، ويُشغَّل من ملف epub]' % kind, i=True, color='4A5568', size=10.5)
            if t == 'video' and e.get('poster'):
                p2 = para(C); p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
                fake = etree.Element('img'); fake.set('src', e.get('poster')); picture_inline(p2, fake, 12)
        return
    if t == 'details':
        s = e.find('h:summary', NS)
        p = para(C); add_run(p, clean(''.join(s.itertext())) if s is not None else '', b=True, color='6B46C1')
        for x in e:
            if tag(x) != 'summary': block(x, C, depth)
        return
    if t == 'nav':
        if not FULL and 'nav' in c: return
        for x in e: block(x, C, depth)
        return
    if t == 'div':
        if 'nav' in c:
            return  # شريط التنقل بين الصفحات لا معنى له في Word
        if 'qr' in c:
            if FULL:
                img = e.find('.//h:img', NS)
                p = para(C); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                if img is not None: picture_inline(p, img)
                p2 = para(C); p2.alignment = WD_ALIGN_PARAGRAPH.CENTER; add_run(p2, 'امسح الرمز بالهاتف', size=10, color='4A5568')
            return
        if 'fig' in c:
            if FULL:
                for x in e: block(x, C, depth)
            return
        if 'cover' in c:
            if FULL:
                for x in e: block(x, C, depth)
            return
        if 'box' in c and C is D:
            color = BOXC.get(next((k for k in c if k in BOXC and k), ''), BOXC[''])
            T = D.add_table(rows=1, cols=1); T.style = D.styles['Table Grid']; table_rtl(T)
            cell = T.rows[0].cells[0]; shade(cell, color)
            cell.paragraphs[0]._p.getparent().remove(cell.paragraphs[0]._p)
            for x in e:
                if tag(x) in BLOCK: block(x, cell, depth)
                elif tag(x):
                    p = rtl_par(cell.add_paragraph()); inline(p, x)
            # احذف الفقرات الفارغة الزائدة
            for p in list(cell.paragraphs):
                if not p.text.strip() and not p._p.findall('.//' + qn('w:drawing')) and len(cell.paragraphs) > 1:
                    p._p.getparent().remove(p._p)
            if not cell.paragraphs: rtl_par(cell.add_paragraph())
            para(D)
            return
        # div عادية
        if not has_block(e) and clean(''.join(e.itertext())).strip():
            p = para(C); inline(p, e); return
        for x in e: block(x, C, depth)
        return
    if t == 'summary': return
    # عناصر نصية مفردة على مستوى الكتلة
    if clean(''.join(e.itertext())).strip():
        p = para(C); inline(p, e)

def shade_par(p, hexc):
    ppr = p._p.get_or_add_pPr(); s = OxmlElement('w:shd')
    s.set(qn('w:val'), 'clear'); s.set(qn('w:color'), 'auto'); s.set(qn('w:fill'), hexc); ppr.append(s)

opf = open(OE + '/content.opf', encoding='utf-8').read()
ids = re.findall(r'itemref idref="([^"]+)"', opf)
hrefs = dict(re.findall(r'<item id="([^"]+)" href="([^"]+)"', opf))
first = True
for i in ids:
    f = OE + '/' + hrefs[i]
    name = os.path.basename(f)
    if not FULL and name == '01_cover.xhtml':
        # صفحة عنوان نصية بدل صورة الغلاف
        p = para(D); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; add_run(p, 'الخلية النباتية والخلية الحيوانية', b=True, size=24, color='1C4532')
        p = para(D); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; add_run(p, 'درس رقمي تفاعلي وفق نظام التدريس الذكي، العلوم للصف السادس', size=14)
        p = para(D); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; add_run(p, 'المقرر TCIT419، إعداد الطالب: سجاد مهدي عبدالله الصياد', size=13)
        first = False
        continue
    if not FULL and name == '05_toc.xhtml':
        continue  # الفهرس روابط فقط
    tree = etree.parse(f)
    body = tree.find('.//h:body', NS)
    if not first:
        D.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
    first = False
    for x in body: block(x, D)

# إزالة فقرة الصفحة الفارغة الأولى إن وُجدت
D.core_properties.title = 'الخلية النباتية والخلية الحيوانية'
D.core_properties.author = 'سجاد مهدي عبدالله الصياد'
D.save(OUT); print('saved', OUT)
