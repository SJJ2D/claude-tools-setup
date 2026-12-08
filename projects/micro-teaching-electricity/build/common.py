# Shared helpers for the pupil-facing deck.
import json
from kit import *
from kit import wpath
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.util import Pt
from pptx.dml.color import RGBColor

DARK = {'sci': 'D9363E', 'math': '15803D', 'ar': '7C3AED', 'art': '2563EB', 'cit': 'EA580C', 'des': '0F766E', 'gen': '3730A3'}
TINT = {'sci': 'FFECEC', 'math': 'E6F8EC', 'ar': 'F1ECFF', 'art': 'E6EFFF', 'cit': 'FFF1E3', 'des': 'DFF7F3', 'gen': 'EAEDFF'}
GREEN, GREEN_L, RED, RED_L, YEL, YEL_L = '16A34A', 'E8F9EE', 'EF4444', 'FFF1F2', 'FFC83D', 'FFF6D5'
GREY, SLATE, WHITE = '94A3B8', '64748B', 'FFFFFF'
LAB = json.load(open('assets/png/lab/info.json'))
MAT = {  # key: (image path, label, conducts?)
    'clip': ('assets/png/lab/clip.png', 'مشبكُ ورقٍ معدني', True), 'foil': ('assets/png/lab/foil.png', 'ورقُ ألمنيوم', True),
    'paper': ('assets/png/lab/paper.png', 'ورقة', False), 'ruler': ('assets/png/lab/ruler.png', 'مسطرةٌ بلاستيكية', False),
    'pencil': ('assets/png/lab/pencil.png', 'قلمٌ خشبي', False), 'eraser': ('assets/png/lab/eraser.png', 'ممحاة', False),
    'key': ('assets/png/lab/key.png', 'مفتاحٌ معدني', True), 'cloth': ('assets/png/lab/cloth.png', 'قطعةُ قماش', False)}


def lab(k): return f'assets/png/lab/{k}.png'


def has(s, name): return any(x.name == name for x in s.sl.shapes)


def F(t, fx, start='click', frm=None, **k):
    d = dict(target=t, fx=fx, start=start)
    if frm: d['from'] = frm
    d.update(k); return d


def fit(path, mw, mh):
    iw, ih = Image.open(path).size
    sc = min(mw / iw, mh / ih); return iw * sc, ih * sc


def chip(s, sub, label=None, inv=False, y=0.36):
    col, nm, icon = SUB[sub]; label = label or nm
    r = wpath(label, 18, col if inv else WHITE, 3.2)
    tw = r[1] if r else 1.6; w = tw + 0.92
    s.box(0.5, y, w, 0.62, fill=WHITE if inv else col, r=0.31, shadow=(101600, 25400, 20000), name='chip')
    s.pic(fl(icon), 0.6, y + 0.07, 0.48, 0.48, name='chipicon')
    if r: s.pic(r[0], 0.5 + w - 0.16 - r[1], y + (0.62 - r[2]) / 2 + 0.01, r[1], r[2], name='chiptxt')
    return 0.5 + w


def page(D, title, sub='gen', icon=None, bg='bg_light', size=38, trans='fade', tdur=500, tsound=None, label=None,
         inv=False, tcolor=None, nochip=False, maxw=9.0):
    s = D.slide(bg, sub)
    right = 0.5 if nochip else chip(s, sub, label, inv)
    t = s.title(title, size=size, color=tcolor or (WHITE if inv else DARK[sub]), maxw=maxw)
    if icon and t is not None:
        x = t.left / 914400 - 0.8
        if x > right + 0.15: s.pic(fl(icon), x, 0.36, 0.68, 0.68, name='ticon')
    s.trans(trans, tdur, tsound)
    return s


def pad(shp, l=0.18, t=0.1):
    bp = shp.text_frame._txBody.find(f'{{{NS_A}}}bodyPr')
    for k, v in (('lIns', l), ('rIns', l), ('tIns', t), ('bIns', t)): bp.set(k, str(int(v * 914400)))


def card(s, x, y, w, h, paras, size=22, fill=WHITE, name=None, align='r', anchor='m', color=INK, line=None, lw=2.5,
         bold=False, r=0.22, p=0.18, shadow=True, alpha=None):
    b = s.box(x, y, w, h, fill=fill, line=line, lw=lw, name=name, r=r, shadow=shadow, alpha=alpha)
    s.text(0, 0, 0, 0, paras, size=size, align=align, anchor=anchor, box=b, color=color, bold=bold)
    pad(b, p, min(p, 0.1)); return b


def irow(s, x, y, w, h, icon, paras, name, size=22, fill=WHITE, line=None, ic=None, color=INK, disc=None, bold=False, lw=2.5):
    """Card with an icon on the right (RTL) and text to its left; returns the group."""
    with s.group(name) as g:
        s.box(x, y, w, h, fill=fill, line=line, lw=lw)
        ih = ic or min(h - 0.26, 0.86)
        if disc: s.box(x + w - ih - 0.33, y + (h - ih) / 2 - 0.09, ih + 0.18, ih + 0.18, fill=disc, shape=MSO_SHAPE.OVAL, shadow=False)
        if icon:
            iw2, ih2 = fit(icon, ih, ih)
            s.pic(icon, x + w - 0.24 - ih / 2 - iw2 / 2, y + (h - ih2) / 2, iw2, ih2)
        tb = s.text(x + 0.12, y, w - ih - 0.5, h, paras, size=size, anchor='m', color=color, bold=bold)
        pad(tb, 0.06, 0.03)
    return g


def ln(s, x1, y1, x2, y2, color=SLATE, w=3, name=None, dash=None, arrow=False):
    c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, E(x1), E(y1), E(x2), E(y2))
    c.line.color.rgb = RGBColor.from_string(color); c.line.width = Pt(w)
    lnx = c.line._get_or_add_ln()
    if dash:
        d = etree.SubElement(lnx, f'{{{NS_A}}}prstDash'); d.set('val', dash)
    if arrow:
        t = etree.SubElement(lnx, f'{{{NS_A}}}tailEnd'); t.set('type', 'triangle'); t.set('w', 'med'); t.set('len', 'med')
    s._name(c, name); return c


def badge(s, ok, cx, cy, d=0.5, name=None):
    return s.pic(fl('check_mark_button' if ok else 'cross_mark'), cx - d / 2, cy - d / 2, d, d, name=name)


def timer(s, ms, y=6.88, x1=0.75, x2=11.9, name='tbar', label=None):
    """Stopwatch (click it) + a bar that empties over `ms`; returns nothing (adds the trigger)."""
    s.box(x1, y, x2 - x1, 0.26, fill='E2E8F0', r=0.13, shadow=False, name=name + 'bg')
    s.box(x1, y, x2 - x1, 0.26, fill=YEL, r=0.13, shadow=False, name=name)
    s.pic(fl('stopwatch'), x2 + 0.12, y - 0.3, 0.8, 0.8, name=name + 'w')
    if label: s.word(label, x2 - 0.05, y - 0.52, size=15, color=SLATE, name=name + 'l')
    s.trig(name + 'w', F(name, 'wipe_out', frm='left', dur=ms, ease=''), F(name + 'w', 'teeter', 'after', sound='timer'))


def tile(s, x, y, w, h, k, name, label=True, fill=WHITE, size=15, mw=None, mh=None):
    """A material tile (group): picture + label."""
    path, lab_, _ = MAT[k]
    with s.group(name) as g:
        s.box(x, y, w, h, fill=fill, r=0.2)
        iw, ih = fit(path, mw or w - 0.3, mh or (h - (0.5 if label else 0.2)))
        top = y + 0.12 + ((h - (0.48 if label else 0.12)) - 0.12 - ih) / 2
        s.pic(path, x + (w - iw) / 2, top, iw, ih)
        if label:
            tb = s.text(x + 0.05, y + h - 0.45, w - 0.1, 0.4, lab_, size=size, align='c', anchor='m', bold=True)
            pad(tb, 0.02, 0.0)
    return g


def divider(D, sub, big, small, icon, mascot=None, trans='ripple', sound='whoosh', label=None):
    s = D.slide(f'bg_{sub}', sub)
    chip(s, sub, label, inv=True)
    s.box(0.95, 1.75, 3.7, 3.7, fill=WHITE, shape=MSO_SHAPE.OVAL, alpha=0.2, shadow=False, name='disc')
    s.pic(fl(icon), 1.3, 2.1, 3.0, 3.0, name='ic')
    s.word(big, 12.65, 1.75, size=70, color=WHITE, maxw=7.9, glow=True, name='big')
    s.word(small, 12.65, 3.55, size=42, color='FFF6D5', maxw=7.9, glow=True, name='small')
    eff = [F('disc', 'zoom', 'with'), F('ic', 'spin_in', 'with', sound='sparkle'), F('big', 'rise', 'after'), F('small', 'zoom', 'after')]
    if mascot:
        s.mascot(mascot, 9.6, 4.65, h=2.6, name='nouri'); eff.append(F('nouri', 'bounce', 'after'))
    s.fx(*eff); s.trans(trans, 1200, sound)
    return s


def tally(s, cx, cy, n, h=0.9, name='t', gap=0.3, color=INK, wbar=0.1):
    """Draw n tally marks centred at (cx, cy); the 5th is a diagonal. Returns shape names in drawing order."""
    names = []; k = min(n, 4)
    x0 = cx - (k - 1) * gap / 2
    for j in range(k):
        nm = f'{name}{j}'; s.box(x0 + j * gap - wbar / 2, cy - h / 2, wbar, h, fill=color, r=0.05, shadow=False, name=nm); names.append(nm)
    if n >= 5:
        nm = f'{name}d'; ln(s, x0 - 0.22, cy + h * 0.32, x0 + (k - 1) * gap + 0.22, cy - h * 0.32, color=RED, w=6, name=nm); names.append(nm)
    return names


def alpha_pic(p, a):
    blip = p._element.find('.//' + f'{{{NS_A}}}blip')
    el = etree.Element(f'{{{NS_A}}}alphaModFix'); el.set('amt', str(int(a * 100000))); blip.insert(0, el)
    return p


def glow(s, X0, Y0, sc, name='glow'):
    b = LAB['glow']['box']
    return s.pic(lab('glow'), X0 + b[0] * sc, Y0 + b[1] * sc, (b[2] - b[0]) * sc, (b[3] - b[1]) * sc, name=name)


def clock(s, cx, cy, d, mrot, hrot, pre='c'):
    s.pic(art('clock_face'), cx - d / 2, cy - d / 2, d, d, name=pre + 'face')
    h = s.pic(art('hand_hour'), cx - d / 2, cy - d / 2, d, d, name=pre + 'h'); h.rotation = hrot
    m = s.pic(art('hand_min'), cx - d / 2, cy - d / 2, d, d, name=pre + 'm'); m.rotation = mrot
