# -*- coding: utf-8 -*-
"""Design kit for the TCIS416 teaching package e-book: CSS, page helpers, SVG illustrations, QR."""
import segno, io

BASE = 'https://sjj2d.github.io/claude-tools-setup/islamic-g2/'
LINKS = {'tawheed': BASE + 'tawheed/', 'salah': BASE + 'salah/', 'jeeran': BASE + 'jeeran/', 'masjid': BASE + 'masjid/', 'book': BASE + 'book/'}

C = {'teal': '#0f5e5a', 'teal2': '#1d7f78', 'gold': '#e0a526', 'cream': '#fbf7ee', 'ink': '#1f2a2e',
     'aq': '#0f5e5a', 'ib': '#2a5d9f', 'ak': '#b5651d', 'ak2': '#5b8c2a'}
BR = {  # branch colours
    'العقيدة': ('#0f5e5a', '#e3f1ef'), 'العبادات': ('#2a5d9f', '#e6eef9'), 'الأخلاق والتهذيب': ('#b5651d', '#fbefe3'), 'الوحدة': ('#7a4b94', '#f2ebf6')}

CSS = r"""
@font-face{font-family:Tajawal;src:url(fonts/Tajawal-Regular.ttf);font-weight:400}
@font-face{font-family:Tajawal;src:url(fonts/Tajawal-Bold.ttf);font-weight:700}
@font-face{font-family:Almarai;src:url(fonts/Almarai-Regular.ttf);font-weight:400}
@font-face{font-family:Almarai;src:url(fonts/Almarai-Bold.ttf);font-weight:700}
@font-face{font-family:Almarai;src:url(fonts/Almarai-ExtraBold.ttf);font-weight:800}
@font-face{font-family:Amiri;src:url(fonts/Amiri-Regular.ttf);font-weight:400}
@font-face{font-family:Amiri;src:url(fonts/Amiri-Bold.ttf);font-weight:700}
@font-face{font-family:AmiriQuran;src:url(fonts/AmiriQuran-Regular.ttf)}
@font-face{font-family:ReemKufi;src:url(fonts/ReemKufiwght.ttf)}
@font-face{font-family:Baloo;src:url(fonts/BalooBhaijaan2wght.ttf)}
@page{size:A4;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#ddd}
body{font-family:Almarai,Tajawal,sans-serif;color:#1f2a2e;font-size:10.4pt;line-height:1.72;direction:rtl}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;background:#fffdf8;margin:0 auto 8mm;page-break-after:always;break-after:page}
@media print{body{background:none}.page{margin:0}}
.pad{position:absolute;inset:0;padding:19mm 15mm 16mm}
.band{position:absolute;top:0;left:0;right:0;height:13mm;background:var(--c,#0f5e5a);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 14mm;font-size:9.5pt;font-weight:700}
.band .geo{position:absolute;inset:0;opacity:.13}
.band span{position:relative}
.foot{position:absolute;bottom:6mm;left:16mm;right:16mm;display:flex;justify-content:space-between;align-items:center;font-size:8.5pt;color:#6b7a7d;border-top:1px solid #e6dfcc;padding-top:2mm}
.foot b{display:inline-block;min-width:9mm;text-align:center;background:var(--c,#0f5e5a);color:#fff;border-radius:99px;padding:0 2.5mm}
h1{font-family:Almarai;font-weight:800;font-size:20pt;color:var(--c,#0f5e5a);margin:0 0 3mm;line-height:1.35}
h2{font-family:Almarai;font-weight:800;font-size:13.5pt;color:var(--c,#0f5e5a);margin:4mm 0 1.5mm;line-height:1.4}
h3{font-family:Almarai;font-weight:700;font-size:12pt;color:#1f2a2e;margin:3.5mm 0 1.2mm}
p{margin:0 0 2.2mm;text-align:justify}
ul,ol{margin:0 0 2.5mm;padding:0 6mm 0 0}
li{margin:0 0 1mm}
.kick{display:inline-block;background:var(--c2,#e3f1ef);color:var(--c,#0f5e5a);font-weight:700;font-size:9.5pt;border-radius:99px;padding:.5mm 4mm;margin-bottom:2mm}
.card{background:#fff;border:1px solid #eadfc6;border-radius:4mm;padding:3.5mm 4.5mm;margin:0 0 3.5mm;box-shadow:0 1mm 2.5mm rgba(80,60,20,.06)}
.card.tint{background:var(--c2,#e3f1ef);border-color:transparent}
.card.gold{background:#fff6e0;border-color:#f1d99b}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm}
.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}
table{width:100%;border-collapse:separate;border-spacing:0;font-size:9.1pt;line-height:1.55;margin:0 0 3.5mm;border:1px solid #d8cfb8;border-radius:3mm;overflow:hidden}
th{background:var(--c,#0f5e5a);color:#fff;font-weight:700;padding:1.4mm 2.2mm;text-align:right;vertical-align:middle}
td{padding:1.2mm 2.2mm;border-top:1px solid #ece4cf;vertical-align:top;background:#fff}
tr:nth-child(even) td{background:#fdfaf2}
td+td,th+th{border-right:1px solid #ece4cf}
.ayah{font-family:AmiriQuran,Amiri,serif;font-size:16pt;line-height:2.1;color:#123e3b;text-align:center;margin:1mm 0}
.ayah small{font-family:Almarai;font-size:8.5pt;color:#6b7a7d}
.hadith{font-family:Amiri;font-size:14pt;line-height:1.9;color:#5a2d0c;text-align:center}
.src{font-size:8.8pt;color:#4a5659;text-align:center;display:block}
.pill{display:inline-block;border-radius:99px;padding:0 3mm;font-size:8.8pt;font-weight:700;background:#eee;color:#333;margin:0 0 0 1mm;line-height:1.9}
.p-aq{background:#e3f1ef;color:#0f5e5a}.p-ib{background:#e6eef9;color:#2a5d9f}.p-ak{background:#fbefe3;color:#b5651d}
.bl{font-size:8.3pt;font-weight:700;color:#fff;border-radius:2mm;padding:0 2mm;white-space:nowrap;display:inline-block;line-height:1.8}
.b1{background:#7a8b8f}.b2{background:#2a5d9f}.b3{background:#5b8c2a}.b4{background:#b5651d}.b5{background:#7a4b94}.b6{background:#c0392b}.bv{background:#c08a10}
.qr{display:flex;gap:4mm;align-items:center}
.qr svg{width:30mm;height:30mm;flex:none;background:#fff;border-radius:2mm;padding:1mm}
.url{direction:ltr;unicode-bidi:embed;font-family:Tajawal;font-size:8.5pt;color:#2a5d9f;word-break:break-all}
a{color:inherit;text-decoration:none}
.lines{border-bottom:1px dashed #b8ad92;height:9mm}
.box{border:1.4px solid #b8ad92;border-radius:2.5mm;min-height:10mm}
.ck{display:inline-block;width:5mm;height:5mm;border:1.4px solid #6b7a7d;border-radius:1mm;vertical-align:middle;margin-left:1.5mm}
.toc a{display:flex;align-items:baseline;gap:2mm;padding:1.1mm 0;border-bottom:1px dotted #d8cfb8}
.toc a .t{flex:1}.toc a .n{font-weight:700;color:var(--c,#0f5e5a);min-width:9mm;text-align:left}
.toc .sec{font-weight:800;color:#0f5e5a;margin-top:2.5mm}
.small{font-size:9pt;color:#4a5659}
.center{text-align:center}
.illus{display:block;margin:0 auto}
.note{font-size:9.3pt;color:#4a5659;border-right:3px solid var(--c,#0f5e5a);padding-right:2.5mm;margin:2mm 0}
.stars{color:#e0a526;letter-spacing:.5mm}
.ws{border:2px dashed #e0a526;border-radius:4mm;padding:3.5mm 5mm;background:#fffdf5;font-size:11.6pt;line-height:1.8}
.ws table{font-size:11pt}
.ws h3{margin-top:0}
.term b{color:var(--c,#0f5e5a)}
"""


def geo(color='#fff'):
    """Islamic 8-point star tile pattern used in bands."""
    return (f'<svg class="geo" width="100%" height="100%"><defs><pattern id="g{color[1:]}" width="26" height="26" patternUnits="userSpaceOnUse">'
            f'<path d="M13 1l3.5 8.5L25 13l-8.5 3.5L13 25l-3.5-8.5L1 13l8.5-3.5z" fill="none" stroke="{color}" stroke-width="1.2"/></pattern></defs>'
            f'<rect width="100%" height="100%" fill="url(#g{color[1:]})"/></svg>')


PAGE_NO = [0]
TOC = []  # (anchor, title, page, level)


def page(body, band_r='حقيبة تعليمية: نورٌ في يومي', band_l='التربية الإسلامية · الصف الثاني', c='#0f5e5a', c2='#e3f1ef', anchor=None, toc=None, level=1, bare=False, foot=True):
    PAGE_NO[0] += 1
    n = PAGE_NO[0]
    if toc:
        TOC.append((anchor, toc, n, level))
    aid = f' id="{anchor}"' if anchor else ''
    band = '' if bare else f'<div class="band">{geo()}<span>{band_r}</span><span>{band_l}</span></div>'
    ft = '' if (bare or not foot) else f'<div class="foot"><span>TCIS416 · طرق تدريس التربية الإسلامية</span><b>{n}</b></div>'
    pad = body if bare else f'<div class="pad">{body}</div>'
    return f'<section class="page"{aid} style="--c:{c};--c2:{c2}">{band}{pad}{ft}</section>'


def qr_svg(url, dark='#0f5e5a'):
    q = segno.make(url, error='m')
    b = io.BytesIO(); q.save(b, kind='svg', scale=4, border=1, dark=dark, light='#ffffff', xmldecl=False, svgns=True)
    s = b.getvalue().decode()
    s = s.replace('<svg ', '<svg viewBox="0 0 %d %d" ' % (q.symbol_size(scale=4, border=1)), 1)
    return s


def bloom(level):
    names = {1: ('تذكر', 'b1'), 2: ('فهم', 'b2'), 3: ('تطبيق', 'b3'), 4: ('تحليل', 'b4'), 5: ('تقويم', 'b5'), 6: ('إبداع', 'b6'), 'v': ('وجداني', 'bv')}
    t, k = names[level]
    return f'<span class="bl {k}">{t}</span>'


# ---------------- SVG illustrations (original, simple flat style) ----------------
def boy(x=0, y=0, s=1, shirt='#ffffff', cap='#ffffff', mood='smile', flip=False):
    """Yusuf: stylised boy in a thobe with a white cap."""
    sx = -s if flip else s
    mouth = 'M-6 6 Q0 11 6 6' if mood == 'smile' else 'M-5 8 L5 8'
    return (f'<g transform="translate({x} {y}) scale({sx} {s})">'
            f'<path d="M-24 40 Q-26 92 -20 118 L20 118 Q26 92 24 40 Q12 30 0 30 Q-12 30 -24 40z" fill="{shirt}" stroke="#c9c2b0" stroke-width="2"/>'
            f'<path d="M0 34 L0 70" stroke="#d9d2c0" stroke-width="2"/>'
            f'<rect x="-6" y="24" width="12" height="10" rx="3" fill="#e9b48a"/>'
            f'<circle cx="0" cy="2" r="22" fill="#f1c49b"/>'
            f'<path d="M-21 -4 Q-20 -24 0 -25 Q20 -24 21 -4 Q10 -11 0 -11 Q-10 -11 -21 -4z" fill="{cap}" stroke="#c9c2b0" stroke-width="1.5"/>'
            f'<circle cx="-8" cy="2" r="2.6" fill="#2b2b2b"/><circle cx="8" cy="2" r="2.6" fill="#2b2b2b"/>'
            f'<path d="{mouth}" stroke="#8a4b2a" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
            f'<circle cx="-13" cy="9" r="3.5" fill="#f2a58c" opacity=".55"/><circle cx="13" cy="9" r="3.5" fill="#f2a58c" opacity=".55"/>'
            f'<rect x="-15" y="118" width="11" height="6" rx="3" fill="#8a6a4a"/><rect x="4" y="118" width="11" height="6" rx="3" fill="#8a6a4a"/>'
            f'</g>')


def man(x=0, y=0, s=1, ghutra='#ffffff'):
    """Neighbour (Uncle Salman): thobe, ghutra and agal, simple beard."""
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<path d="M-30 48 Q-32 120 -26 150 L26 150 Q32 120 30 48 Q16 36 0 36 Q-16 36 -30 48z" fill="#fff" stroke="#c9c2b0" stroke-width="2"/>'
            f'<circle cx="0" cy="6" r="24" fill="#e3b38c"/>'
            f'<path d="M-18 14 Q0 36 18 14 Q12 26 0 27 Q-12 26 -18 14z" fill="#5b4636"/>'
            f'<path d="M-30 6 Q-30 -26 0 -28 Q30 -26 30 6 L34 46 Q28 30 24 6 Q22 -10 0 -12 Q-22 -10 -24 6 Q-28 30 -34 46z" fill="{ghutra}" stroke="#c9c2b0" stroke-width="1.5"/>'
            f'<rect x="-25" y="-17" width="50" height="7" rx="3.5" fill="#222"/>'
            f'<circle cx="-8" cy="4" r="2.4" fill="#2b2b2b"/><circle cx="8" cy="4" r="2.4" fill="#2b2b2b"/>'
            f'<path d="M-5 16 Q0 19 5 16" stroke="#fff" stroke-width="2" fill="none"/>'
            f'</g>')


def mosque(x=0, y=0, s=1, c='#0f5e5a', c2='#e0a526'):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<rect x="-70" y="0" width="140" height="70" rx="4" fill="#f4ead2" stroke="#d9c79a" stroke-width="2"/>'
            f'<path d="M-42 0 Q-42 -52 0 -62 Q42 -52 42 0z" fill="{c}"/>'
            f'<path d="M0 -62 L0 -76" stroke="{c2}" stroke-width="3"/><path d="M-5 -82 A7 7 0 1 0 5 -82 A5.5 5.5 0 1 1 -5 -82z" fill="{c2}"/>'
            f'<rect x="78" y="-70" width="16" height="140" rx="3" fill="#f4ead2" stroke="#d9c79a" stroke-width="2"/>'
            f'<path d="M76 -70 L86 -96 L96 -70z" fill="{c}"/><rect x="76" y="-30" width="20" height="5" fill="{c2}"/>'
            f'<path d="M-16 70 L-16 34 Q0 16 16 34 L16 70z" fill="{c}"/>'
            f'<path d="M-52 46 L-52 26 Q-44 16 -36 26 L-36 46z M36 46 L36 26 Q44 16 52 26 L52 46z" fill="{c}" opacity=".85"/>'
            f'</g>')


def house(x=0, y=0, s=1, wall='#f6e3c4', roof='#b5651d', door='#0f5e5a'):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<rect x="-50" y="-10" width="100" height="70" rx="3" fill="{wall}" stroke="#d9c79a" stroke-width="2"/>'
            f'<rect x="-54" y="-18" width="108" height="10" rx="3" fill="{roof}"/>'
            f'<rect x="-12" y="22" width="24" height="38" rx="2" fill="{door}"/><circle cx="7" cy="42" r="2" fill="#e0a526"/>'
            f'<rect x="-40" y="8" width="18" height="16" rx="2" fill="#bfe1ee" stroke="#fff" stroke-width="2"/>'
            f'<rect x="22" y="8" width="18" height="16" rx="2" fill="#bfe1ee" stroke="#fff" stroke-width="2"/>'
            f'</g>')


def palm(x=0, y=0, s=1):
    leaves = ''.join(f'<path d="M0 0 Q{dx*0.5} {dy-14} {dx} {dy}" stroke="#4f8a2b" stroke-width="7" fill="none" stroke-linecap="round"/>'
                     for dx, dy in [(-46, 14), (-36, -18), (0, -30), (36, -18), (46, 14), (-20, 22), (20, 22)])
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<path d="M-4 0 Q-8 60 -6 110 L6 110 Q8 60 4 0z" fill="#9a6b3f"/>{leaves}'
            f'<circle cx="-6" cy="6" r="4" fill="#8a4b20"/><circle cx="5" cy="7" r="4" fill="#8a4b20"/></g>')


def sun(x, y, r=22, c='#f6b93b'):
    rays = ''.join(f'<path d="M0 {-r-6} L0 {-r-14}" transform="rotate({a})" stroke="{c}" stroke-width="4" stroke-linecap="round"/>' for a in range(0, 360, 45))
    return f'<g transform="translate({x} {y})"><circle r="{r}" fill="{c}"/>{rays}</g>'


def moon(x, y, r=16):
    return f'<g transform="translate({x} {y})"><path d="M0 {-r} A{r} {r} 0 1 0 0 {r} A{r*0.78} {r*0.78} 0 1 1 0 {-r}z" fill="#f7e7a1"/></g>'


def quran(x=0, y=0, s=1):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<path d="M-40 10 L0 -4 L40 10 L40 40 L0 26 L-40 40z" fill="#0f5e5a"/>'
            f'<path d="M-36 8 L0 -2 L0 24 L-36 34z M36 8 L0 -2 L0 24 L36 34z" fill="#fbf7ee"/>'
            f'<path d="M-30 14 L-6 7 M-30 20 L-6 13 M-30 26 L-6 19 M6 7 L30 14 M6 13 L30 20 M6 19 L30 26" stroke="#b9ad8e" stroke-width="1.6"/>'
            f'<path d="M-44 44 L-8 32 M44 44 L8 32" stroke="#9a6b3f" stroke-width="5" stroke-linecap="round"/></g>')


def svg(w, h, inner, cls='illus', style=''):
    return f'<svg class="{cls}" viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="{style}">{inner}</svg>'


def reader(x=0, y=0, s=1):
    """Seated child reading the mushaf on a raised rahl at chest height (never below the feet)."""
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<ellipse cx="0" cy="112" rx="46" ry="14" fill="#ffffff" stroke="#c9c2b0" stroke-width="2"/>'
            f'<path d="M-24 40 Q-28 80 -26 108 L26 108 Q28 80 24 40 Q12 30 0 30 Q-12 30 -24 40z" fill="#ffffff" stroke="#c9c2b0" stroke-width="2"/>'
            f'<rect x="-6" y="24" width="12" height="10" rx="3" fill="#e9b48a"/><circle cx="0" cy="2" r="22" fill="#f1c49b"/>'
            f'<path d="M-21 -4 Q-20 -24 0 -25 Q20 -24 21 -4 Q10 -11 0 -11 Q-10 -11 -21 -4z" fill="#ffffff" stroke="#c9c2b0" stroke-width="1.5"/>'
            f'<path d="M-9 4 q3 2 6 0 M3 4 q3 2 6 0" stroke="#2b2b2b" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
            f'<path d="M-30 108 L30 64 M30 108 L-30 64" stroke="#9a6b3f" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M-34 62 L0 52 L34 62 L34 74 L0 64 L-34 74z" fill="#0f5e5a"/>'
            f'<path d="M-30 61 L0 53 L0 62 L-30 70z M30 61 L0 53 L0 62 L30 70z" fill="#fbf7ee"/>'
            f'</g>')


def bin_(x=0, y=0, s=1):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-14 0 L14 0 L11 30 L-11 30z" fill="#5b8c2a"/><rect x="-16" y="-5" width="32" height="6" rx="2" fill="#3d6b1a"/>'
            f'<path d="M-6 -16 q6 -6 12 0 l-2 8 h-8z" fill="#fff" stroke="#aaa"/></g>')
