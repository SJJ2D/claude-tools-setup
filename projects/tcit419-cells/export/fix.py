import re
import sys
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_BREAK, WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
FONT='Arial'
d=Document(sys.argv[1])
def el(tag,**a):
    e=OxmlElement(tag)
    for k,v in a.items(): e.set(qn('w:'+k),v)
    return e
def setfont(rpr):
    for t in ('w:rFonts','w:lang','w:rtl'):
        for x in rpr.findall(qn(t)): rpr.remove(x)
    rpr.insert(0,el('w:rFonts',ascii=FONT,hAnsi=FONT,cs=FONT,eastAsia=FONT))
    rpr.append(el('w:lang',val='en-US',bidi='ar-SA'))
# styles
for st in d.styles:
    try: rpr=st.element.get_or_add_rPr()
    except Exception: continue
    setfont(rpr)
    if st.type==1:
        ppr=st.element.get_or_add_pPr()
        if ppr.find(qn('w:bidi')) is None: ppr.append(el('w:bidi'))
        ppr.append(el('w:jc',val='right')) if ppr.find(qn('w:jc')) is None else None
for name,size,col in [('Normal',12,None),('Body Text',12,None),('First Paragraph',12,None),('Compact',12,None),('Heading 1',20,'22543D'),('Heading 2',16,'2F855A'),('Heading 3',13,'1A202C')]:
    try: st=d.styles[name]
    except KeyError: continue
    st.font.size=Pt(size); st.element.rPr.append(el('w:szCs',val=str(size*2)))
    if col:
        for c in st.element.rPr.findall(qn('w:color')): st.element.rPr.remove(c)
        st.font.color.rgb=RGBColor.from_string(col); st.font.bold=True; st.element.rPr.append(el('w:bCs'))
for s in d.sections:
    s.page_width,s.page_height=Cm(21),Cm(29.7)
    s.left_margin=s.right_margin=Cm(2.2); s.top_margin=s.bottom_margin=Cm(2)
def fixp(p):
    ppr=p._p.get_or_add_pPr()
    if ppr.find(qn('w:bidi')) is None: ppr.append(el('w:bidi'))
    for r in p._p.iter(qn('w:r')):
        rpr=r.find(qn('w:rPr'))
        if rpr is None: rpr=el('w:rPr'); r.insert(0,rpr)
        txt=''.join(t.text or '' for t in r.iter(qn('w:t')))
        st=rpr.find(qn('w:rStyle'))
        isen=(st is not None and st.get(qn('w:val'))=='EN') or not re.search('[\u0600-\u06FF]',txt)
        if not isen and rpr.find(qn('w:rtl')) is None: rpr.append(el('w:rtl'))
        if isen:
            for x in rpr.findall(qn('w:rtl')): rpr.remove(x)
        if rpr.find(qn('w:b')) is not None and rpr.find(qn('w:bCs')) is None: rpr.append(el('w:bCs'))
# page breaks
for p in list(d.paragraphs):
    if p.text.strip()=='PAGEBREAK':
        for r in p.runs: r.text=''
        p.runs[0].add_break(WD_BREAK.PAGE) if p.runs else p.add_run().add_break(WD_BREAK.PAGE)
        p.paragraph_format.space_after=Pt(0)
for p in d.paragraphs: fixp(p)
for t in d.tables:
    tp=t._tbl.tblPr
    if tp.find(qn('w:bidiVisual')) is None: tp.append(el('w:bidiVisual'))
    b=el('w:tblBorders')
    for side in ('top','left','bottom','right','insideH','insideV'): b.append(el('w:'+side,val='single',sz='4',space='0',color='CBD5E0'))
    for x in tp.findall(qn('w:tblBorders')): tp.remove(x)
    tp.append(b)
    for x in tp.findall(qn('w:tblW')): tp.remove(x)
    tp.append(el('w:tblW',w='5000',type='pct'))
    for ri,row in enumerate(t.rows):
        for c in row.cells:
            for p in c.paragraphs:
                fixp(p)
                if ri==0 and t._tbl.find('.//'+qn('w:b')) is not None: pass
            # header shading for rows whose runs are all bold
            if ri==0 and all(r.bold for p in c.paragraphs for r in p.runs if r.text.strip()) and c.text.strip():
                tcp=c._tc.get_or_add_tcPr(); tcp.append(el('w:shd',val='clear',color='auto',fill='D9EFE2'))
d.save(sys.argv[2])
