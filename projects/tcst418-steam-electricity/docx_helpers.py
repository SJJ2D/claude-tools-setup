import re
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import docx.opc.constants

FONT = "Arial"
BODY = 14
TBL = 12.5

COLORS = {
    "sci": "C62828", "math": "2E7D32", "ar": "6A1B9A", "dt": "1565C0",
    "cit": "B85C00", "gen": "37474F", "head": "0D3B66",
}
SHADES = {
    "sci": "FDECEA", "math": "E8F5E9", "ar": "F3E5F5", "dt": "E3F2FD",
    "cit": "FFF3E0", "gen": "ECEFF1", "head": "DCE6F0",
}

LATIN = re.compile(r"[A-Za-z0-9][A-Za-z0-9 .,:;/&()\-–'’%+=_?!#]*[A-Za-z0-9).%]|[A-Za-z0-9]")


def _rfonts(rpr):
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts")
        rpr.insert(0, rf)
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(a), FONT)


def style_run(run, size=BODY, bold=False, color=None, rtl=True, italic=False):
    run.font.name = FONT
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    rpr = run._element.get_or_add_rPr()
    _rfonts(rpr)
    szcs = OxmlElement("w:szCs")
    szcs.set(qn("w:val"), str(int(size * 2)))
    rpr.append(szcs)
    if bold:
        bcs = OxmlElement("w:bCs")
        rpr.append(bcs)
    if color:
        run.font.color.rgb = RGBColor.from_string(color)
    if rtl:
        r = OxmlElement("w:rtl")
        rpr.append(r)
    lang = OxmlElement("w:lang")
    lang.set(qn("w:bidi"), "ar-SA")
    rpr.append(lang)


def set_bidi(p, align="justify", space_after=4, line=1.0):
    ppr = p._element.get_or_add_pPr()
    b = OxmlElement("w:bidi")
    ppr.insert(0, b)
    p.alignment = {
        "justify": WD_ALIGN_PARAGRAPH.JUSTIFY, "right": WD_ALIGN_PARAGRAPH.RIGHT,
        "center": WD_ALIGN_PARAGRAPH.CENTER, "left": WD_ALIGN_PARAGRAPH.LEFT,
    }[align]
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.line_spacing = line


def add_text(p, text, size=BODY, bold=False, color=None, italic=False):
    """Add mixed Arabic/Latin text: Latin segments get LTR runs."""
    pos = 0
    for m in LATIN.finditer(text):
        if m.start() > pos:
            style_run(p.add_run(text[pos:m.start()]), size, bold, color, True, italic)
        style_run(p.add_run(m.group(0)), size, bold, color, False, italic)
        pos = m.end()
    if pos < len(text):
        style_run(p.add_run(text[pos:]), size, bold, color, True, italic)


def rich(p, parts, size=BODY, color=None):
    """parts: str with **bold** markers."""
    segs = re.split(r"(\*\*.+?\*\*)", parts)
    for s in segs:
        if not s:
            continue
        if s.startswith("**") and s.endswith("**"):
            add_text(p, s[2:-2], size, True, color)
        else:
            add_text(p, s, size, False, color)


def para(doc_or_cell, text="", size=BODY, bold=False, color=None, align="justify",
         space_after=4, line=1.0):
    p = doc_or_cell.add_paragraph()
    set_bidi(p, align, space_after, line)
    if text:
        rich(p, text if not bold else f"**{text}**", size, color)
    return p


def heading(doc, text, level=1):
    size = {1: 16, 2: 14.5, 3: 14}[level]
    color = COLORS["head"]
    p = doc.add_paragraph(style=f"Heading {level}")
    set_bidi(p, "right", 4)
    p.paragraph_format.space_before = Pt(6 if level == 1 else 3)
    p.paragraph_format.keep_with_next = True
    add_text(p, text, size, True, color)
    return p


def shade(cell, hexcolor):
    tcpr = cell._element.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hexcolor)
    tcpr.append(shd)


def cell_margins(table, top=40, bottom=40, start=70, end=70):
    tblpr = table._element.tblPr
    mar = OxmlElement("w:tblCellMar")
    for k, v in (("top", top), ("bottom", bottom), ("start", start), ("end", end),
                 ("left", start), ("right", end)):
        e = OxmlElement(f"w:{k}")
        e.set(qn("w:w"), str(v))
        e.set(qn("w:type"), "dxa")
        mar.append(e)
    tblpr.append(mar)


def table(doc, rows, widths, header=True, head_shade="head", size=TBL,
          shades=None, bold_first_col=False):
    """rows: list of lists of str (may contain **bold** and '\n' for new paragraphs).
    widths in cm, listed right-to-left (first = rightmost column)."""
    ncols = len(widths)
    t = doc.add_table(rows=len(rows), cols=ncols)
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    tblpr = t._element.tblPr
    bv = OxmlElement("w:bidiVisual")
    tblpr.append(bv)
    cell_margins(t)
    t.autofit = False
    grid = t._element.tblGrid
    for gc, wcm in zip(grid.findall(qn("w:gridCol")), widths):
        gc.set(qn("w:w"), str(int(wcm * 567)))
    tw = OxmlElement("w:tblW"); tw.set(qn("w:w"), str(int(sum(widths) * 567))); tw.set(qn("w:type"), "dxa")
    old_tw = tblpr.find(qn("w:tblW"))
    if old_tw is not None:
        tblpr.remove(old_tw)
    tblpr.append(tw)
    lay = OxmlElement("w:tblLayout"); lay.set(qn("w:type"), "fixed"); tblpr.append(lay)
    for ri, row in enumerate(rows):
        tr = t.rows[ri]._tr
        if ri == 0 and header:
            trpr = tr.get_or_add_trPr()
            th = OxmlElement("w:tblHeader")
            trpr.append(th)
        ci = 0
        for c in range(ncols):
            cell = t.cell(ri, c)
            cell.width = Cm(widths[c])
            txt = row[c] if c < len(row) else ""
            cell.paragraphs[0]._element.getparent().remove(cell.paragraphs[0]._element)
            lines = txt.split("\n") if txt else [""]
            for ln in lines:
                p = cell.add_paragraph()
                set_bidi(p, "right" if not (ri == 0 and header) else "center", 1)
                isbold = (ri == 0 and header) or (bold_first_col and c == 0)
                if ln:
                    rich(p, f"**{ln}**" if isbold and not ln.startswith("**") else ln, size)
            if ri == 0 and header:
                shade(cell, SHADES[head_shade])
            elif shades and shades.get((ri, c)):
                shade(cell, shades[(ri, c)])
            elif bold_first_col and c == 0:
                shade(cell, "F5F7FA")
    return t


def merge_row(t, ri, text, key="gen", size=TBL):
    row = t.rows[ri]
    a = row.cells[0].merge(row.cells[-1])
    for p in list(a.paragraphs):
        p._element.getparent().remove(p._element)
    p = a.add_paragraph()
    set_bidi(p, "right", 1)
    rich(p, text, size, COLORS[key])
    shade(a, SHADES[key])
    return a


def page_break(doc):
    p = doc.add_paragraph()
    p.add_run().add_break(WD_BREAK.PAGE)
    return p


def add_hyperlink(p, url, text, size=TBL):
    part = p.part
    r_id = part.relate_to(url, docx.opc.constants.RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    h = OxmlElement("w:hyperlink")
    h.set(qn("r:id"), r_id)
    r = OxmlElement("w:r")
    rpr = OxmlElement("w:rPr")
    rf = OxmlElement("w:rFonts")
    for a in ("w:ascii", "w:hAnsi", "w:cs"):
        rf.set(qn(a), FONT)
    rpr.append(rf)
    c = OxmlElement("w:color"); c.set(qn("w:val"), "1155CC"); rpr.append(c)
    u = OxmlElement("w:u"); u.set(qn("w:val"), "single"); rpr.append(u)
    sz = OxmlElement("w:sz"); sz.set(qn("w:val"), str(int(size * 2))); rpr.append(sz)
    szc = OxmlElement("w:szCs"); szc.set(qn("w:val"), str(int(size * 2))); rpr.append(szc)
    r.append(rpr)
    t = OxmlElement("w:t"); t.text = text
    t.set(qn("xml:space"), "preserve")
    r.append(t)
    h.append(r)
    p._p.append(h)


def toc(doc):
    p = doc.add_paragraph()
    set_bidi(p, "right")
    r = p.add_run()
    f1 = OxmlElement("w:fldChar"); f1.set(qn("w:fldCharType"), "begin")
    it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve")
    it.text = 'TOC \\o "1-2" \\h \\z \\u'
    f2 = OxmlElement("w:fldChar"); f2.set(qn("w:fldCharType"), "separate")
    t = OxmlElement("w:t"); t.text = "انقر بزر الفأرة الأيمن هنا واختر «تحديث الحقل» لإظهار الفهرس."
    f3 = OxmlElement("w:fldChar"); f3.set(qn("w:fldCharType"), "end")
    for e in (f1, it, f2, t, f3):
        r._r.append(e)
    style_run(r, 12, False, "777777")


def page_numbers(section):
    footer = section.footer
    p = footer.paragraphs[0]
    set_bidi(p, "center")
    r = p.add_run()
    f1 = OxmlElement("w:fldChar"); f1.set(qn("w:fldCharType"), "begin")
    it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve"); it.text = "PAGE"
    f2 = OxmlElement("w:fldChar"); f2.set(qn("w:fldCharType"), "end")
    for e in (f1, it, f2):
        r._r.append(e)
    style_run(r, 11, False, "555555", rtl=False)


def setup(doc):
    s = doc.sections[0]
    s.page_height = Cm(29.7); s.page_width = Cm(21.0)
    for m in ("top_margin", "bottom_margin", "left_margin", "right_margin"):
        setattr(s, m, Cm(2.54))
    st = doc.styles["Normal"]
    st.font.name = FONT
    st.font.size = Pt(BODY)
    rpr = st.element.get_or_add_rPr()
    _rfonts(rpr)
    szcs = OxmlElement("w:szCs"); szcs.set(qn("w:val"), str(BODY * 2)); rpr.append(szcs)
    for lvl in (1, 2, 3):
        hs = doc.styles[f"Heading {lvl}"]
        hs.font.name = FONT
        _rfonts(hs.element.get_or_add_rPr())
        hs.font.color.rgb = RGBColor.from_string(COLORS["head"])
    # section RTL
    sectpr = s._sectPr
    bidi = OxmlElement("w:bidi")
    sectpr.append(bidi)
    page_numbers(s)
