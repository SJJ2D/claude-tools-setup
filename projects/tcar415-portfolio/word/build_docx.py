#!/usr/bin/env python3
"""نسخة وورد كلاسيكية جامعية للحقيبة: يعيد استخدام مجموعات build.py (HTML) ويحوّلها إلى docx عربي أصيل الاتجاه.
الاستعمال: python3 build_docx.py out.docx [toc.json]
"""
import sys, json, re, pathlib, runpy, copy
from bs4 import BeautifulSoup, NavigableString, Tag
from docx import Document
from docx.shared import Pt, Cm, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
ART = HERE / "art"
FONT = "Simplified Arabic"
OUTF = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else HERE / "out.docx")
TOCNUM = json.loads(pathlib.Path(sys.argv[2]).read_text()) if len(sys.argv) > 2 else {}

# ---------- المحتوى من build.py (يكتب deck.html أيضاً، لا ضرر)
sys_argv = sys.argv
sys.argv = ["build.py"]
B = runpy.run_path(str(ROOT / "build" / "build.py"))
sys.argv = sys_argv
groups = B["groups"]

# ---------- الألوان (نفس ألوان الشرائح)
PAL = {
    "front": dict(ac="22305E", dk="22305E", soft="DCE4F2", bg="EEF3FB", gold="D9A426"),
    "back":  dict(ac="22305E", dk="22305E", soft="DCE4F2", bg="EEF3FB", gold="D9A426"),
    "g1":    dict(ac="E8871A", dk="6E3F06", soft="FFE1A3", bg="FFF5DC", gold="E8871A"),
    "g2":    dict(ac="DF5345", dk="7A221B", soft="FFCDC2", bg="FFECE6", gold="DF5345"),
    "g3":    dict(ac="0E88B5", dk="0A4560", soft="BFE5F4", bg="E2F3FA", gold="0E88B5"),
    "folk":  dict(ac="2F3175", dk="1B1C47", soft="D6D9F1", bg="ECEEFA", gold="D4A02A"),
}
GREY = "555555"

# ---------- أدوات XML
def el(tag, **attrs):
    e = OxmlElement(tag)
    for k, v in attrs.items():
        e.set(qn("w:" + k), str(v))
    return e

def rtl_par(p, align="both"):
    pPr = p._p.get_or_add_pPr()
    if pPr.find(qn("w:bidi")) is None:
        pPr.append(el("w:bidi"))
    p.alignment = {"both": WD_ALIGN_PARAGRAPH.JUSTIFY, "center": WD_ALIGN_PARAGRAPH.CENTER,
                   "start": WD_ALIGN_PARAGRAPH.RIGHT}[align]
    return p

def fmt_run(r, size=None, bold=None, color=None, italic=None, font=FONT):
    rPr = r._r.get_or_add_rPr()
    f = rPr.find(qn("w:rFonts"))
    if f is None:
        f = el("w:rFonts"); rPr.insert(0, f)
    for a in ("ascii", "hAnsi", "cs"):
        f.set(qn("w:" + a), font)
    if bold is not None:
        r.bold = bold
        if bold:
            rPr.append(el("w:bCs"))
    if italic:
        r.italic = True
        rPr.append(el("w:iCs"))
    if color:
        r.font.color.rgb = RGBColor.from_string(color)
    if size:
        r.font.size = Pt(size)
        rPr.append(el("w:szCs", val=int(size * 2)))
    rPr.append(el("w:rtl"))
    rPr.append(el("w:lang", val="en-US", bidi="ar-SA"))
    return r

def shade(target, fill):
    """تظليل خلية أو فقرة."""
    if hasattr(target, "_tc"):
        pr = target._tc.get_or_add_tcPr()
    else:
        pr = target._p.get_or_add_pPr()
    pr.append(el("w:shd", val="clear", color="auto", fill=fill))

def cell_borders(cell, color, sz=6, style="single", sides=("top", "bottom", "start", "end")):
    tcPr = cell._tc.get_or_add_tcPr()
    b = el("w:tcBorders")
    for s in ("top", "start", "bottom", "end"):
        if s in sides:
            b.append(el("w:" + s, val=style, sz=sz, space=0, color=color))
        else:
            b.append(el("w:" + s, val="nil"))
    tcPr.append(b)

def cell_margins(cell, top=80, bottom=80, start=140, end=140):
    tcPr = cell._tc.get_or_add_tcPr()
    m = el("w:tcMar")
    for k, v in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        m.append(el("w:" + k, w=v, type="dxa"))
    tcPr.append(m)

def table_rtl(t, borders=True, color="BFBFBF"):
    tblPr = t._tbl.tblPr
    tblPr.append(el("w:bidiVisual"))
    if borders:
        b = el("w:tblBorders")
        for s in ("top", "start", "bottom", "end", "insideH", "insideV"):
            b.append(el("w:" + s, val="single", sz=4, space=0, color=color))
        tblPr.append(b)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER

def no_split_row(row, header=False):
    trPr = row._tr.get_or_add_trPr()
    trPr.append(el("w:cantSplit"))
    if header:
        trPr.append(el("w:tblHeader"))

def set_widths(t, cms):
    t.autofit = False
    grid = t._tbl.tblGrid
    for gc, w in zip(grid.findall(qn("w:gridCol")), cms):
        gc.set(qn("w:w"), str(int(w * 567)))
    for row in t.rows:
        for c, w in zip(row.cells, cms):
            c.width = Cm(w)

def keep_next(p):
    p.paragraph_format.keep_with_next = True

# ---------- المستند والأنماط
doc = Document()
sec = doc.sections[0]
sec.page_height, sec.page_width = Cm(29.7), Cm(21.0)
sec.top_margin = sec.bottom_margin = Cm(2.3)
sec.left_margin = sec.right_margin = Cm(2.3)
sec.header_distance = sec.footer_distance = Cm(1.1)
sectPr = sec._sectPr
sectPr.append(el("w:bidi"))

st = doc.styles["Normal"]
st.font.name = FONT
st.font.size = Pt(13)
rPr = st.element.get_or_add_rPr()
rf = rPr.find(qn("w:rFonts"))
for a in ("ascii", "hAnsi", "cs", "eastAsia"):
    rf.set(qn("w:" + a), FONT)
rPr.append(el("w:szCs", val=26))
rPr.append(el("w:lang", val="en-US", bidi="ar-SA"))
pf = st.paragraph_format
pf.space_after = Pt(4); pf.space_before = Pt(0); pf.line_spacing = 1.15
st.element.get_or_add_pPr().append(el("w:bidi"))

for name, size, lvl in (("Heading 1", 22, 0), ("Heading 2", 17, 1), ("Heading 3", 14, 2)):
    h = doc.styles[name]
    h.font.name = FONT; h.font.size = Pt(size); h.font.bold = True; h.font.italic = False
    hr = h.element.get_or_add_rPr()
    f = hr.find(qn("w:rFonts"))
    if f is None:
        f = el("w:rFonts"); hr.insert(0, f)
    for a in ("ascii", "hAnsi", "cs", "eastAsia"):
        f.set(qn("w:" + a), FONT)
    for t in ("w:rFonts",):
        pass
    hr.append(el("w:szCs", val=size * 2)); hr.append(el("w:bCs"))
    h.paragraph_format.keep_with_next = True
    h.paragraph_format.space_before = Pt(14 if lvl else 0)
    h.paragraph_format.space_after = Pt(6)
    hp = h.element.get_or_add_pPr()
    hp.append(el("w:bidi"))

# إعداد: تحديث الحقول عند الفتح (الفهرس)
settings = doc.settings.element
settings.append(el("w:updateFields", val="true"))

# ---------- الترويسة والتذييل
sec.different_first_page_header_footer = True
hp = sec.header.paragraphs[0]
rtl_par(hp, "center")
fmt_run(hp.add_run("الحقيبة التعليمية في ترقية اللسان العربيّ المعياري  •  TCAR415"), size=9.5, color="22305E")
hpPr = hp._p.get_or_add_pPr()
pb = el("w:pBdr"); pb.append(el("w:bottom", val="single", sz=6, space=4, color="D9A426")); hpPr.append(pb)

fp = sec.footer.paragraphs[0]
rtl_par(fp, "center")
def field(p, instr, size=10, color="22305E"):
    r = p.add_run(); fmt_run(r, size=size, color=color); r._r.append(el("w:fldChar", fldCharType="begin"))
    r = p.add_run(); fmt_run(r, size=size, color=color)
    it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve"); it.text = instr; r._r.append(it)
    r = p.add_run(); fmt_run(r, size=size, color=color); r._r.append(el("w:fldChar", fldCharType="separate"))
    r = p.add_run("1"); fmt_run(r, size=size, color=color)
    r = p.add_run(); fmt_run(r, size=size, color=color); r._r.append(el("w:fldChar", fldCharType="end"))
fmt_run(fp.add_run("— "), size=10, color="22305E")
field(fp, "PAGE")
fmt_run(fp.add_run(" —"), size=10, color="22305E")

# ---------- مساعدات المحتوى
def para(text="", size=None, bold=None, color=None, align="both", after=None, before=None, italic=None):
    p = rtl_par(doc.add_paragraph(), align)
    if text:
        fmt_run(p.add_run(text), size=size, bold=bold, color=color, italic=italic)
    if after is not None: p.paragraph_format.space_after = Pt(after)
    if before is not None: p.paragraph_format.space_before = Pt(before)
    return p

def page_break():
    p = doc.add_paragraph()
    p.add_run().add_break(WD_BREAK.PAGE)
    p.paragraph_format.space_after = Pt(0)

def heading(text, level, pal, page=False):
    h = doc.add_heading(level=level)
    rtl_par(h, "start" if level > 1 else "start")
    if page:
        h.paragraph_format.page_break_before = True
    fmt_run(h.add_run(text), size={1: 22, 2: 17, 3: 14}[level], bold=True,
            color=pal["ac"] if level < 3 else pal["dk"])
    pPr = h._p.get_or_add_pPr()
    if level == 1:
        b = el("w:pBdr"); b.append(el("w:bottom", val="thickThinSmallGap", sz=18, space=4, color=pal["ac"])); pPr.append(b)
    elif level == 2:
        b = el("w:pBdr"); b.append(el("w:start", val="single", sz=36, space=8, color=pal["ac"])); pPr.append(b)
        shade(h, pal["bg"])
    return h

def add_inline(p, node, pal, size=None, bold=False, italic=False, color=None):
    """يضيف محتوى عنصر inline إلى فقرة مع الحفاظ على الغامق والمائل."""
    for ch in node.children:
        if isinstance(ch, NavigableString):
            t = str(ch).replace("\n", "")
            if t:
                fmt_run(p.add_run(t), size=size, bold=bold or None, italic=italic or None,
                        color=(color or (pal["dk"] if bold else None)))
        elif ch.name == "br":
            p.add_run().add_break()
        elif ch.name in ("strong", "b"):
            add_inline(p, ch, pal, size, True, italic, color)
        elif ch.name in ("em", "i"):
            add_inline(p, ch, pal, size, bold, True, color)
        else:
            add_inline(p, ch, pal, size, bold, italic, color)

def is_kwn(p):
    kids = [c for c in p.children if not (isinstance(c, NavigableString) and not c.strip())]
    return len(kids) == 1 and getattr(kids[0], "name", None) == "strong"

class Box:
    """حاوية: الجسم الرئيسي أو خلية جدول (صندوق)."""
    def __init__(self, cell=None):
        self.cell = cell
        self.first = True
    def p(self, align="both"):
        if self.cell is not None:
            if self.first:
                self.first = False
                q = self.cell.paragraphs[0]
            else:
                q = self.cell.add_paragraph()
            return rtl_par(q, align)
        return rtl_par(doc.add_paragraph(), align)
    def table(self, rows, cols):
        if self.cell is not None:
            if self.first:  # خلية فارغة: فقرة صغيرة قبل الجدول
                self.first = False
            return self.cell.add_table(rows, cols)
        return doc.add_table(rows, cols)

def box(pal, fill=None, border=None, width=16.4, style="single", sz=8):
    t = doc.add_table(1, 1)
    table_rtl(t, borders=False)
    c = t.rows[0].cells[0]
    c.width = Cm(width)
    if fill: shade(c, fill)
    cell_borders(c, border or pal["ac"], sz=sz, style=style)
    cell_margins(c, 140, 140, 220, 220)
    return Box(c), t

def after_table_gap():
    p = doc.add_paragraph(); p.paragraph_format.space_after = Pt(2)
    r = p.add_run(); r.font.size = Pt(4)
    rtl_par(p)

def render_list(tag, pal, target, level=0, size=None, start=0):
    ordered = tag.name == "ol"
    n = start
    for li in tag.find_all("li", recursive=False):
        n += 1
    count = n
    n = start
    for li in tag.find_all("li", recursive=False):
        n += 1
        q = target.p("both")
        q.paragraph_format.left_indent = Cm(0.75 + 0.7 * level)
        q.paragraph_format.first_line_indent = Cm(-0.6)
        q.paragraph_format.space_after = Pt(2)
        bullet = f"{n}. " if ordered else ("•  " if level == 0 else "◦  ")
        fmt_run(q.add_run(bullet), size=size, bold=True, color=pal["ac"])
        inner = copy.copy(li)
        for sub in inner.find_all(["ul", "ol"], recursive=False):
            sub.extract()
        # فقرات داخل li
        ps = inner.find_all("p", recursive=False)
        if ps:
            for i, pp in enumerate(ps):
                if i: q = target.p("both"); q.paragraph_format.left_indent = Cm(0.75 + 0.7 * level)
                add_inline(q, pp, pal, size)
        else:
            add_inline(q, inner, pal, size)
        for sub in li.find_all(["ul", "ol"], recursive=False):
            render_list(sub, pal, target, level + 1, size)
    return count

def cell_text(cell, node, pal, size=11, bold=None, color=None, align="both"):
    first = True
    blocks = node.find_all(["p", "ul", "ol"], recursive=False)
    if not blocks:
        q = cell.paragraphs[0]; rtl_par(q, align)
        q.paragraph_format.space_after = Pt(0)
        add_inline(q, node, pal, size, bool(bold), False, color)
        return
    tgt = Box(cell)
    for b in blocks:
        if b.name == "p":
            q = tgt.p(align); q.paragraph_format.space_after = Pt(1)
            add_inline(q, b, pal, size, bool(bold), False, color)
        else:
            render_list(b, pal, tgt, 0, size)

def render_table(tbl, pal, target):
    head = [th for th in tbl.select("thead th")]
    rows = tbl.select("tbody tr") or tbl.find_all("tr")[1:]
    ncol = max(len(head), max((len(r.find_all(["td", "th"])) for r in rows), default=0))
    card = ncol == 2 and all(not th.get_text(strip=True) for th in head)
    numbered = head and head[0].get_text(strip=True) == "#"
    use_head = head and not card
    t = target.table(len(rows) + (1 if use_head else 0), ncol)
    table_rtl(t, color="C9C9C9" if not card else pal["soft"])
    # عرض الأعمدة
    total = 16.4 if target.cell is None else 15.0
    if card:
        widths = [3.6, total - 3.6]
    else:
        allrows = [head] + [r.find_all(["td", "th"]) for r in rows]
        lens = []
        for ci in range(ncol):
            L = [len(r[ci].get_text(strip=True)) for r in allrows if ci < len(r)]
            lens.append(max(sum(L) / max(len(L), 1), 6) ** 0.75)
        if numbered:
            lens[0] = 0
        fixed = 1.0 if numbered else 0
        tot = sum(lens)
        widths = [max((total - fixed) * x / tot, 2.8 if ncol <= 4 else 2.0) if x else 1.0 for x in lens]
        sc = (total - fixed) / sum(w for w, x in zip(widths, lens) if x)
        widths = [w * sc if x else w for w, x in zip(widths, lens)]
    size = 11 if ncol <= 3 else (10 if ncol <= 5 else 9)
    ri = 0
    if use_head:
        row = t.rows[0]; no_split_row(row, header=True)
        for i, th in enumerate(head):
            c = row.cells[i]; shade(c, pal["ac"])
            c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            cell_text(c, th, pal, size, True, "FFFFFF", "center")
        ri = 1
    for k, tr in enumerate(rows):
        row = t.rows[ri + k]; no_split_row(row)
        cells = tr.find_all(["td", "th"])
        for i in range(ncol):
            c = row.cells[i]
            c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            node = cells[i] if i < len(cells) else BeautifulSoup("<td></td>", "html.parser").td
            if card and i == 0:
                shade(c, pal["soft"])
                cell_text(c, node, pal, 11, True, pal["dk"], "start")
            elif numbered and i == 0:
                shade(c, pal["bg"])
                cell_text(c, node, pal, size, True, pal["ac"], "center")
            else:
                if not card and k % 2 == 1:
                    shade(c, pal["bg"])
                latin = not re.search(r"[\u0600-\u06FF]", node.get_text())
                short = len(node.get_text(strip=True)) < 30
                cell_text(c, node, pal, size, align="center" if latin else ("start" if short else "both"))
    set_widths(t, widths)
    if target.cell is None:
        after_table_gap()

def render_html(html, pal, target=None, size=None, kind=None):
    target = target or Box()
    soup = BeautifulSoup(html, "html.parser")
    nodes = [n for n in soup.children if isinstance(n, Tag)]
    i = 0
    last_ol, since = 0, []
    while i < len(nodes):
        n = nodes[i]
        cls = n.get("class") or []
        if n.name == "p" and "src" in cls:
            q = target.p("both"); add_inline(q, n, pal, 11, False, True, GREY)
        elif n.name == "div" and "foot" in cls:
            q = target.p("both"); add_inline(q, n, pal, 10, False, True, GREY)
        elif n.name == "div" and "tale" in cls:
            fusha = "fusha" in cls
            bx, _ = box(pal, fill=pal["bg"] if not fusha else "FFFFFF", border=pal["gold"] if not fusha else pal["ac"],
                        style="single" if fusha else "double", sz=12 if fusha else 6)
            render_html(n.decode_contents(), pal, bx, size=14 if fusha else 13)
            after_table_gap()
        elif n.name == "div" and "refs" in cls:
            for p in n.find_all("p"):
                q = target.p("both")
                q.paragraph_format.left_indent = Cm(1.25); q.paragraph_format.first_line_indent = Cm(-1.25)
                q.paragraph_format.space_after = Pt(10); q.paragraph_format.line_spacing = 1.5
                add_inline(q, p, pal, 13)
        elif n.name == "p" and is_kwn(n) and re.search(r"الإطار النظري", n.get_text()):
            # صندوق الإطار النظري: العنوان وما يليه من قوائم
            bx, _ = box(pal, fill=pal["bg"], border=pal["soft"], sz=12)
            q = bx.p("start"); q.paragraph_format.space_after = Pt(3)
            fmt_run(q.add_run("◆ " + n.get_text(strip=True)), size=12.5, bold=True, color=pal["ac"])
            while i + 1 < len(nodes) and nodes[i + 1].name in ("ul", "ol"):
                i += 1
                render_list(nodes[i], pal, bx, 0, 11.5)
            after_table_gap()
        elif n.name == "p" and is_kwn(n):
            q = target.p("start"); q.paragraph_format.space_before = Pt(6)
            keep_next(q)
            fmt_run(q.add_run(n.get_text(strip=True)), size=(size or 13) + 0.5, bold=True, color=pal["ac"])
        elif n.name == "p":
            q = target.p("start" if n.find("br") else "both"); add_inline(q, n, pal, size)
            if kind == "text" and i == 0:
                pass
        elif n.name in ("ul", "ol"):
            cont = n.name == "ol" and last_ol and since and all(x in ("table", "blockquote") for x in since)
            c = render_list(n, pal, target, 0, size, start=last_ol if cont else 0)
            if n.name == "ol":
                last_ol, since = c, []
                i += 1; continue
        elif n.name == "table":
            render_table(n, pal, target)
        elif n.name == "blockquote":
            bx, _ = box(pal, fill="FFFFFF", border=pal["ac"], style="dashed", sz=10)
            render_html(n.decode_contents(), pal, bx, size=12)
            after_table_gap()
        elif n.name in ("h3", "h4", "h5"):
            q = target.p("start"); keep_next(q)
            fmt_run(q.add_run(n.get_text(strip=True)), size=13, bold=True, color=pal["dk"])
        elif n.name == "hr":
            pass
        else:
            q = target.p("both"); add_inline(q, n, pal, size)
        since.append(n.name)
        i += 1

def reading_text(html, pal, strip=None):
    """نصّ القراءة: النص الأوّل في إطار مزخرف بخط أكبر، ثم البقية."""
    soup = BeautifulSoup(html, "html.parser")
    first = soup.find("p")
    bx, _ = box(pal, fill=pal["bg"], border=pal["ac"], style="thinThickSmallGap", sz=18)
    q = bx.p("both"); q.paragraph_format.line_spacing = 1.6
    add_inline(q, first, pal, 15.5)
    after_table_gap()
    first.extract()
    if strip: picture_strip(strip[1], pal, strip[0], img_cm=2.3)
    render_html(str(soup), pal)

def picture_strip(items, pal, title=None, img_cm=2.6):
    if title:
        q = para(title, size=12, bold=True, color=pal["ac"], align="center", before=6, after=3)
        keep_next(q)
    t = doc.add_table(2, len(items))
    table_rtl(t, borders=False)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    w = 16.4 / max(len(items), 4)
    for i, (img, cap) in enumerate(items):
        c = t.rows[0].cells[i]; c.width = Cm(w)
        shade(c, pal["bg"]); cell_borders(c, pal["soft"], 8, sides=("top", "start", "end"))
        q = c.paragraphs[0]; rtl_par(q, "center"); q.paragraph_format.space_after = Pt(0)
        q.add_run().add_picture(str(ART / f"{img}.png"), width=Cm(img_cm))
        c2 = t.rows[1].cells[i]; c2.width = Cm(w)
        shade(c2, pal["soft"]); cell_borders(c2, pal["soft"], 8, sides=("bottom", "start", "end"))
        q = c2.paragraphs[0]; rtl_par(q, "center"); q.paragraph_format.space_after = Pt(0)
        fmt_run(q.add_run(cap), size=12, bold=True, color=pal["dk"])
    for row in t.rows: no_split_row(row)
    keep_rows_together(t)
    after_table_gap()

def keep_rows_together(t):
    for row in t.rows[:-1]:
        for c in row.cells:
            for p in c.paragraphs:
                p.paragraph_format.keep_with_next = True

# ---------- صور كل قسم
STRIPS = {
    ("g1", "text"): ("بطاقات مصوّرة لمفردات النصّ", [("bird", "عُصْفُور"), ("tree", "شَجَرَة"), ("water", "مَاء"), ("birds2", "أُمُّ الْعُصْفُورِ"), ("fly", "طَارَ")]),
    ("g2", "text"): ("بطاقات مصوّرة لمفردات النصّ", [("cat", "قِطَّة"), ("door", "الْمَنْزِل"), ("plate", "طَبَق"), ("water", "مَاء"), ("heart", "الرِّفْق")]),
    ("g3", "text"): ("بطاقات مصوّرة لمفردات النصّ", [("beach", "الشَّاطِئ"), ("turtle", "سُلَحْفَاة"), ("can", "عُلْبَة"), ("sea", "الْبَحْر")]),
    ("g3", "marine"): ("نماذج من صور كائنات البحر في النشاط", [("fish", "سَمَكَة"), ("dolphin", "دُلْفِين"), ("crab", "سَرَطَان"), ("octopus", "أُخْطُبُوط")]),
    ("folk", "التاجر البخيل"): ("من عالم الحكاية", [("dates", "التَّمْر"), ("qirba", "الْقِرْبَة"), ("treasure", "الْخَيْر وَالْمَال")]),
    ("folk", "الرجل الأحمق"): ("من عالم الحكاية", [("fish", "السَّمَك"), ("pearl", "اللُّؤْلُؤ"), ("thorn", "الشَّوْك"), ("treasure", "الْكَنْز")]),
    ("folk", "راعي الغنم الشلّاخ"): ("من عالم الحكاية", [("sheep", "الْغَنَم"), ("wolf", "الذِّئْب")]),
}
MASCOT = {"g1": "bird", "g2": "cat", "g3": "turtle", "folk": "dhow"}
SECNUM = {"g1": "القسم الأوّل", "g2": "القسم الثاني", "g3": "القسم الثالث", "folk": "القسم الرابع"}

# ---------- الغلاف
P = PAL["front"]
sectPr.append(el("w:pgBorders"))
pgb = sectPr.find(qn("w:pgBorders"))
pgb.set(qn("w:offsetFrom"), "page")
for s in ("top", "left", "bottom", "right"):
    pgb.append(el("w:" + s, val="thinThickSmallGap", sz=18, space=24, color="22305E"))
# الإطار للصفحة الأولى فقط

# ترتيب sectPr: pgBorders يجب أن يأتي بعد pgMar
pgMar = sectPr.find(qn("w:pgMar"))
sectPr.remove(pgb); pgMar.addnext(pgb)

para("مملكة البحرين", size=14, bold=True, color="22305E", align="center", after=0, before=10)
para("جامعة البحرين  •  كلية المعلمين", size=15, bold=True, color="22305E", align="center", after=0)
para("برنامج بكالوريوس التعليم  —  الحلقة الأولى", size=12.5, color=GREY, align="center", after=18)
q = para(align="center", after=10); q.add_run().add_picture(str(ART / "book.png"), width=Cm(3.6))
para("الحقيبة التعليمية", size=30, bold=True, color="22305E", align="center", after=0)
para("في ترقية اللسان العربيّ المعياري", size=22, bold=True, color="22305E", align="center", after=10)
q = para(align="center", after=14)
pPr = q._p.get_or_add_pPr(); b = el("w:pBdr"); b.append(el("w:top", val="single", sz=12, space=6, color="D9A426")); pPr.append(b)
fmt_run(q.add_run("أنشطة الترقية اللغوية-اللسانية لتلاميذ الحلقة الأولى (الصفوف 1–3)\nومعالجة ثلاث حكايات شعبية بحرينية"), size=14, color="333333")
# صف الصور
t = doc.add_table(1, 4); table_rtl(t, borders=False)
for i, (img, th) in enumerate([("bird", "g1"), ("cat", "g2"), ("turtle", "g3"), ("dhow", "folk")]):
    c = t.rows[0].cells[i]; c.width = Cm(3.6); shade(c, PAL[th]["soft"])
    cell_borders(c, "FFFFFF", 24)
    q = c.paragraphs[0]; rtl_par(q, "center"); q.add_run().add_picture(str(ART / f"{img}.png"), width=Cm(2.6))
    q2 = c.add_paragraph(); rtl_par(q2, "center"); q2.paragraph_format.space_after = Pt(2)
    fmt_run(q2.add_run({"g1": "الصف الأوّل", "g2": "الصف الثاني", "g3": "الصف الثالث", "folk": "الحكايات"}[th]), size=11, bold=True, color=PAL[th]["dk"])
after_table_gap()
para(after=10)
meta = [("المقرّر", "تطوير اللسان العربيّ المعياري (TCAR415)"), ("إشراف", "د. محمد المومني"),
        ("إعداد الطالب", "[الاسم الكامل]"), ("الرقم الجامعي", "[الرقم الجامعي]"), ("الفصل الدراسي", "الأوّل 2026–2027")]
t = doc.add_table(len(meta), 2); table_rtl(t, color="DCE4F2")
for r, (k, v) in enumerate(meta):
    c0, c1 = t.rows[r].cells
    shade(c0, "22305E")
    q = c0.paragraphs[0]; rtl_par(q, "center"); q.paragraph_format.space_after = Pt(0)
    fmt_run(q.add_run(k), size=12.5, bold=True, color="FFFFFF")
    q = c1.paragraphs[0]; rtl_par(q, "start"); q.paragraph_format.space_after = Pt(0)
    fmt_run(q.add_run(v), size=13, bold=r < 2, color="22305E")
set_widths(t, [4.2, 9.4])
t.alignment = WD_TABLE_ALIGNMENT.CENTER

# ---------- الفهرس
h = para("فهرس المحتويات", size=22, bold=True, color="22305E", align="start", after=10)
h.paragraph_format.page_break_before = True
_b = el("w:pBdr"); _b.append(el("w:bottom", val="thickThinSmallGap", sz=18, space=4, color="22305E")); h._p.get_or_add_pPr().append(_b)
def toc_field():
    p = rtl_par(doc.add_paragraph())
    r = p.add_run(); r._r.append(el("w:fldChar", fldCharType="begin", dirty="true"))
    r = p.add_run(); it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve")
    it.text = ' TOC \\o "1-2" \\h \\z \\u '; r._r.append(it)
    r = p.add_run(); r._r.append(el("w:fldChar", fldCharType="separate"))
    return p
toc_p = toc_field()
TOC_ENTRIES = []   # (level, text) تُملأ بعد البناء

# ---------- بناء الجسم
cur_h2 = None
marine_done = False
for g in groups:
    th, kind, title, sub = g["theme"], g["kind"], g["title"], g.get("sub")
    pal = PAL[th]
    if kind == "divider":
        heading(f"{SECNUM[th]}: {title}", 1, pal, page=True)
        TOC_ENTRIES.append((1, f"{SECNUM[th]}: {title}"))
        q = para(align="center", before=30, after=16)
        q.add_run().add_picture(str(ART / f"{MASCOT[th]}.png"), width=Cm(7))
        items = [x["title"] for x in groups if x["theme"] == th and x["kind"] != "divider" and not x.get("sub")]
        bx, tb = box(pal, fill=pal["bg"], border=pal["ac"], sz=10, width=12)
        tb.alignment = WD_TABLE_ALIGNMENT.CENTER
        q = bx.p("center"); fmt_run(q.add_run("محتويات القسم"), size=14, bold=True, color=pal["ac"])
        for k, it in enumerate(items, 1):
            q = bx.p("start"); q.paragraph_format.space_after = Pt(3)
            fmt_run(q.add_run(f"{k}.  "), size=13, bold=True, color=pal["ac"])
            fmt_run(q.add_run(it), size=13, color=pal["dk"])
        cur_h2 = None
        continue
    if th in ("front", "back"):
        if title != cur_h2:
            heading(title, 1, pal, page=True)
            TOC_ENTRIES.append((1, title))
            cur_h2 = title
        render_html(g["html"], pal)
        continue
    # الصفوف والحكايات
    if not sub:
        heading(title, 2, pal, page=True)
        TOC_ENTRIES.append((2, title))
        cur_h2 = title
        if kind == "text" and th != "folk":
            reading_text(g["html"], pal, STRIPS.get((th, "text")))
        else:
            render_html(g["html"], pal)
        if th == "folk":
            for name in ("التاجر البخيل", "الرجل الأحمق", "راعي الغنم الشلّاخ"):
                if name in title:
                    s = STRIPS[("folk", name)]; picture_strip(s[1], pal, s[0], img_cm=2.4)
        if th == "g3" and title.startswith("النشاط") and not marine_done and \
                "دلفين" in "".join(x["html"] for x in groups if x["title"] == title and x["theme"] == th):
            marine_done = True
            s = STRIPS[("g3", "marine")]; picture_strip(s[1], pal, s[0], img_cm=2.3)
    else:
        h3 = heading(sub, 3, pal, page=kind == "text")
        render_html(g["html"], pal, size=None)

# ---------- ملء الفهرس (نص مسبق مع أرقام صفحات من تمريرة LibreOffice إن وُجدت)
anchor = toc_p
for k, (lvl, text) in enumerate(TOC_ENTRIES):
    p = doc.add_paragraph()
    rtl_par(p, "both")
    p.style = doc.styles["TOC 1" if lvl == 1 else "TOC 2"] if ("TOC 1" in [s.name for s in doc.styles]) else p.style
    pf = p.paragraph_format
    pf.left_indent = Cm(0 if lvl == 1 else 0.8); pf.space_after = Pt(2 if lvl == 2 else 4)
    if lvl == 1: pf.space_before = Pt(6)
    pPr = p._p.get_or_add_pPr()
    tabs = el("w:tabs"); tabs.append(el("w:tab", val="end", leader="dot", pos=9300)); pPr.append(tabs)
    fmt_run(p.add_run(text), size=13 if lvl == 1 else 12, bold=lvl == 1, color="22305E" if lvl == 1 else "333333")
    num = TOCNUM[k][1] if k < len(TOCNUM) and TOCNUM[k][0] == text else ""
    fmt_run(p.add_run("\t" + str(num)), size=12, bold=lvl == 1, color="22305E")
    anchor._p.addnext(p._p); anchor = p
end = doc.add_paragraph(); rtl_par(end)
end.add_run()._r.append(el("w:fldChar", fldCharType="end"))
anchor._p.addnext(end._p)

doc.core_properties.title = "الحقيبة التعليمية في ترقية اللسان العربيّ المعياري (TCAR415)"
doc.core_properties.language = "ar-SA"
doc.save(OUTF)
json.dump(TOC_ENTRIES, open(OUTF.with_suffix(".toc.json"), "w"), ensure_ascii=False)
print("saved", OUTF, len(TOC_ENTRIES), "toc entries")
