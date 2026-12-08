# Slide-building kit: RTL Arabic text, cards, pictures, Baloo text images, animations hooks.
import hashlib, json, os, subprocess, sys, copy
from contextlib import contextmanager
from lxml import etree
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from PIL import Image
import anim

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
W, H = 13.333, 7.5
INK, INDIGO = '1F2340', '2B2D7C'
SUB = {  # subject colours from the plan (+ teal for design, indigo for general)
    'sci': ('FF5A5F', 'العلوم', 'microscope'), 'math': ('16A34A', 'الرياضيات', 'abacus'), 'ar': ('8B5CF6', 'اللغة العربية', 'open_book'),
    'art': ('3B82F6', 'التربية الفنية', 'artist_palette'), 'cit': ('F97316', 'التربية للمواطنة', 'balance_scale'),
    'des': ('0D9488', 'التصميم والتقانة', 'triangular_ruler'), 'gen': ('4F46E5', 'هيا نبدأ', 'light_bulb')}
NS_A = anim.NS_A
TXT_DIR = 'assets/txt'; os.makedirs(TXT_DIR, exist_ok=True)
PENDING = []


def E(v): return Emu(int(v * 914400))


def fl(name): return f'assets/png/fl/{name}.png'


def art(name): return f'assets/png/{name}.png'


class Deck:
    def __init__(self):
        self.prs = Presentation(); self.prs.slide_width, self.prs.slide_height = E(W), E(H)
        self.layout = self.prs.slide_layouts[6]; self.slides = []

    def slide(self, bg='bg_light', sub=None):
        s = S(self, self.prs.slides.add_slide(self.layout), sub)
        s.pic(art(bg), 0, 0, W, H, name='bg'); self.slides.append(s); return s

    def finish(self, out):
        for s in self.slides:
            if s._trans: anim.set_transition(self.prs, s.sl, *s._trans[:2], sound=s._trans[2])
            anim.apply_timing(self.prs, s.sl, s._fx, s._trig)
            if s._notes:
                tf = s.sl.notes_slide.notes_text_frame; tf.text = s._notes
                for p in tf.paragraphs: p._p.get_or_add_pPr().set('rtl', '1')
        self.prs.save(out)


class S:
    def __init__(self, deck, sl, sub):
        self.d, self.sl, self.sub = deck, sl, sub; self.n = 0
        self._fx, self._trig, self._trans, self._notes = [], [], None, ''
        self._grp = []

    @property
    def shapes(self): return self._grp[-1].shapes if self._grp else self.sl.shapes

    @contextmanager
    def group(self, name):
        g = self.shapes.add_group_shape(); g.name = name; self._grp.append(g)
        try: yield g
        finally: self._grp.pop()

    # ---------- primitives
    def _name(self, shp, name):
        self.n += 1; shp.name = name or f'o{self.n}'; return shp

    def pic(self, path, x, y, w=None, h=None, name=None, rot=0, link=None):
        if w is None or h is None:
            iw, ih = Image.open(path).size
            if w is None and h is None: h = 1
            if w is None: w = h * iw / ih
            else: h = w * ih / iw
        p = self.shapes.add_picture(path, E(x), E(y), E(w), E(h))
        if rot: p.rotation = rot
        if link: p.click_action.hyperlink.address = link
        return self._name(p, name)

    def picc(self, path, cx, cy, w=None, h=None, **k):  # centred picture
        iw, ih = Image.open(path).size
        if w is None: w = h * iw / ih
        if h is None: h = w * ih / iw
        return self.pic(path, cx - w / 2, cy - h / 2, w, h, **k)

    def box(self, x, y, w, h, fill='FFFFFF', r=0.22, line=None, lw=2.5, shadow=True, name=None, shape=MSO_SHAPE.ROUNDED_RECTANGLE, alpha=None, rot=0):
        b = self.shapes.add_shape(shape, E(x), E(y), E(w), E(h))
        if shape == MSO_SHAPE.ROUNDED_RECTANGLE:
            b.adjustments[0] = min(0.5, r / min(w, h))
        if fill is None: b.fill.background()
        else:
            b.fill.solid(); b.fill.fore_color.rgb = RGBColor.from_string(fill)
            if alpha is not None:
                sf = b.fill._xPr.find(f'{{{NS_A}}}solidFill')[0]
                a = etree.SubElement(sf, f'{{{NS_A}}}alpha'); a.set('val', str(int(alpha * 100000)))
        if line: b.line.color.rgb = RGBColor.from_string(line); b.line.width = Pt(lw)
        else: b.line.fill.background()
        if shadow: self._shadow(b, shadow)
        if rot: b.rotation = rot
        b.text_frame.text = ''
        return self._name(b, name)

    def _shadow(self, shp, kind=True):
        spPr = shp._element.spPr
        for old in spPr.findall(f'{{{NS_A}}}effectLst'): spPr.remove(old)
        blur, dist, a = (190500, 63500, 16000) if kind is True else kind
        x = (f'<a:effectLst xmlns:a="{NS_A}"><a:outerShdw blurRad="{blur}" dist="{dist}" dir="5400000" algn="t" rotWithShape="0">'
             f'<a:srgbClr val="1F2340"><a:alpha val="{a}"/></a:srgbClr></a:outerShdw></a:effectLst>')
        el = etree.fromstring(x)
        ln = spPr.find(f'{{{NS_A}}}ln')
        (ln.addnext(el) if ln is not None else spPr.append(el))

    def text(self, x, y, w, h, paras, size=22, color=INK, bold=False, align='r', anchor='t', name=None, line=1.12, space=6, box=None, font='Tahoma'):
        """paras: str | list of (str | list of runs); run = str or (text, {'c':hex,'b':bool,'s':pt})."""
        if box is not None:
            shp = box
        else:
            shp = self.shapes.add_textbox(E(x), E(y), E(w), E(h)); self._name(shp, name)
        tf = shp.text_frame; tf.word_wrap = True
        bp = tf._txBody.find(f'{{{NS_A}}}bodyPr')
        for k in ('lIns', 'rIns', 'tIns', 'bIns'): bp.set(k, '45720')
        tf.vertical_anchor = {'t': MSO_ANCHOR.TOP, 'm': MSO_ANCHOR.MIDDLE, 'b': MSO_ANCHOR.BOTTOM}[anchor]
        if isinstance(paras, str): paras = [paras]
        for i, para in enumerate(paras):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.alignment = {'r': PP_ALIGN.RIGHT, 'c': PP_ALIGN.CENTER, 'l': PP_ALIGN.LEFT}[align]
            pPr = p._p.get_or_add_pPr(); pPr.set('rtl', '1')
            p.line_spacing = line
            if i: p.space_before = Pt(space)
            runs = para if isinstance(para, list) else [para]
            for r in runs:
                t, o = (r, {}) if isinstance(r, str) else r
                run = p.add_run(); run.text = t
                f = run.font; f.size = Pt(o.get('s', size)); f.bold = o.get('b', bold)
                f.color.rgb = RGBColor.from_string(o.get('c', color))
                rPr = run._r.get_or_add_rPr(); rPr.set('lang', 'ar-BH')
                for tag in ('latin', 'cs'):
                    el = rPr.find(f'{{{NS_A}}}{tag}')
                    if el is None: el = etree.SubElement(rPr, f'{{{NS_A}}}{tag}')
                    el.set('typeface', font)
        return shp

    # ---------- Baloo text images
    def word(self, txt, x, y, size=40, color=INDIGO, maxw=None, align='r', name=None, glow=False, anchor='tr', stroke=None):
        """Render Arabic display text as an image. (x,y) is the anchor point: 'tr' top-right, 'tc' top-centre, 'tl', 'cc'."""
        r = wpath(txt, size, color, maxw, align, glow, stroke)
        if r is None: return None
        out, w, h = r
        ax = {'tr': x - w, 'tc': x - w / 2, 'tl': x, 'cc': x - w / 2}[anchor]
        ay = y - h / 2 if anchor == 'cc' else y
        return self.pic(out, ax, ay, w, h, name=name)

    # ---------- composites
    def title(self, txt, y=0.32, size=38, color=INDIGO, x=None, maxw=9.6, name='title'):
        return self.word(txt, x if x is not None else W - 0.55, y, size=size, color=color, maxw=maxw, name=name)

    def chip(self, sub=None, label=None, y=0.38):
        sub = sub or self.sub
        if not sub: return
        col, nm, icon = SUB[sub]; label = label or nm
        b = self.box(0.5, y, 2.55, 0.62, fill=col, r=0.31, shadow=(101600, 25400, 20000), name='chip')
        self.pic(fl(icon), 0.6, y + 0.06, h=0.5, name='chipicon')
        t = self.word(label, 3.0, y + 0.07, size=18, color='FFFFFF', name='chiptxt', anchor='tr', maxw=2.0)
        return b

    def mascot(self, pose, x, y, h=2.2, name='nouri', flip=False):
        p = self.pic(art(pose), x, y, h=h, name=name)
        if flip:
            xfrm = p._element.spPr.find(f'{{{NS_A}}}xfrm'); xfrm.set('flipH', '1')
        return p

    def bubble(self, x, y, w, h, paras, size=20, fill='FFFFFF', tail='left', name=None, color=INK, line='D8E2F0', align='c'):
        shape = MSO_SHAPE.ROUNDED_RECTANGULAR_CALLOUT
        b = self.box(x, y, w, h, fill=fill, line=line, lw=2, shape=shape, name=name)
        adj = {'left': (-0.62, 0.62), 'right': (0.62, 0.62), 'down': (-0.25, 0.85), 'downr': (0.25, 0.85), 'up': (-0.2, -0.85)}[tail]
        b.adjustments[0], b.adjustments[1] = adj
        self.text(0, 0, 0, 0, paras, size=size, align=align, anchor='m', box=b, color=color)
        return b

    def card(self, x, y, w, h, fill='FFFFFF', name=None, **k):
        return self.box(x, y, w, h, fill=fill, name=name, **k)

    def num(self, n, cx, cy, d=0.62, fill='FFC83D', color=INK, name=None, size=22):
        c = self.box(cx - d / 2, cy - d / 2, d, d, fill=fill, shape=MSO_SHAPE.OVAL, shadow=(76200, 19050, 18000), name=name)
        self.text(0, 0, 0, 0, str(n), size=size, bold=True, align='c', anchor='m', box=c, color=color)
        c.text_frame._txBody.find(f'{{{NS_A}}}bodyPr').set('lIns', '0'); c.text_frame._txBody.find(f'{{{NS_A}}}bodyPr').set('rIns', '0')
        return c

    # ---------- motion / notes
    def fx(self, *effects): self._fx.extend(effects); return self
    def trig(self, on, *effects): self._trig.append({'on': on, 'effects': list(effects)}); return self
    def trans(self, kind='fade', dur=600, sound=None): self._trans = (kind, dur, sound); return self
    def notes(self, t): self._notes = t; return self


def wpath(txt, size=40, color=INDIGO, maxw=None, align='r', glow=False, stroke=None):
    """Path and size (inches) of a Baloo text image; queue it and return None when not rendered yet."""
    px = size / 0.75; mw = (maxw or W) * 96
    key = hashlib.md5(json.dumps([txt, size, color, maxw, align, glow, stroke]).encode()).hexdigest()[:12]
    out = f'{TXT_DIR}/{key}.png'
    if not os.path.exists(out):
        if any(p['out'] == out for p in PENDING): return None
        import re
        html = re.sub(r'\{([^}|]+)\|([^}]+)\}', r'<span style="color:#\1">\2</span>', txt).replace('\n', '<br>')
        sh = 'text-shadow:0 3px 10px rgba(20,20,60,.35);' if glow else ''
        st = f'-webkit-text-stroke:{stroke[1]}px #{stroke[0]};paint-order:stroke fill;' if stroke else ''
        PENDING.append({'html': f'<div id=x style="display:inline-block;font-family:\'Baloo Bhaijaan 2\';font-weight:800;font-size:{px:.1f}px;'
                                f'line-height:1.32;color:#{color};max-width:{mw:.0f}px;text-align:{ {"r": "right", "c": "center", "l": "left"}[align]};'
                                f'padding:0 6px 4px;{sh}{st}">{html}</div>', 'sel': '#x', 'out': out, 'scale': 3, 'vw': int(mw) + 60, 'vh': 1400})
        return None
    iw, ih = Image.open(out).size
    return out, iw / 288, ih / 288


def render_pending():
    if not PENDING: return False
    json.dump(PENDING, open('build/jobs_txt.json', 'w'))
    env = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g'], text=True).strip())
    subprocess.run(['node', 'build/render.js', 'build/jobs_txt.json'], check=True, env=env)
    PENDING.clear(); return True
