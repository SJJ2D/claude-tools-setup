# Custom illustrations (soft-gradient flat style matching Fluent emoji). Each function returns SVG text.
import math, random

GAP = (1050, 675)      # circuit gap centre in the 1400x800 circuit canvas
BULB = (700, 200)      # bulb glass centre (after 1.3x scale about (700,250))
PIVOT = (980, 685)     # switch lever pivot in the switch canvas


def svg(w, h, body, defs=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{defs}</defs>{body}</svg>'


COMMON_DEFS = '''
<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F6FA"/><stop offset="0.5" stop-color="#BCC6D3"/><stop offset="1" stop-color="#7D899C"/></linearGradient>
<linearGradient id="metalH" x1="0" x2="1"><stop offset="0" stop-color="#EEF2F7"/><stop offset="0.5" stop-color="#C3CCD9"/><stop offset="1" stop-color="#7F8BA0"/></linearGradient>
<linearGradient id="plastic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B7489"/><stop offset="1" stop-color="#3E4558"/></linearGradient>
<linearGradient id="batt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7DBBFF"/><stop offset="0.45" stop-color="#2F80ED"/><stop offset="1" stop-color="#1A56B8"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="0.5" stop-color="#F7B733"/><stop offset="1" stop-color="#C98A12"/></linearGradient>
<radialGradient id="glassOff" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.5" stop-color="#EAF0F8"/><stop offset="1" stop-color="#C4D0E0"/></radialGradient>
<radialGradient id="glassOn" cx="0.4" cy="0.34" r="0.8"><stop offset="0" stop-color="#FFFDE8"/><stop offset="0.4" stop-color="#FFEB70"/><stop offset="0.85" stop-color="#FFC21C"/><stop offset="1" stop-color="#F5A300"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#FFE45C" stop-opacity="0.9"/><stop offset="0.5" stop-color="#FFD43B" stop-opacity="0.32"/><stop offset="1" stop-color="#FFD43B" stop-opacity="0"/></radialGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2D3A0"/><stop offset="1" stop-color="#CF9A5C"/></linearGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#1F2340" flood-opacity="0.18"/></filter>
'''


def bulb_shape(cx, cy, r=72):
    # small torch bulb: round glass + neck
    return (f'M{cx-30} {cy+78} C{cx-30} {cy+50} {cx-r} {cy+40} {cx-r} {cy} A{r} {r} 0 1 1 {cx+r} {cy} '
            f'C{cx+r} {cy+40} {cx+30} {cy+50} {cx+30} {cy+78} Z')


def bulb_off(cx=700, cy=150):
    b = ['<g transform="translate(700 250) scale(1.3) translate(-700 -250)">',f'<rect x="{cx-34}" y="{cy+74}" width="68" height="34" rx="8" fill="url(#metalH)"/>']
    for y in (cy + 82, cy + 92):
        b.append(f'<rect x="{cx-36}" y="{y}" width="72" height="5" rx="2.5" fill="#6F7B90" opacity="0.45"/>')
    b.append(f'<path d="{bulb_shape(cx, cy)}" fill="url(#glassOff)" opacity="0.97"/>')
    b.append(f'<path d="M{cx-12} {cy+76} L{cx-16} {cy+6} M{cx+12} {cy+76} L{cx+16} {cy+6}" stroke="#7C6A55" stroke-width="4" fill="none"/>')
    b.append(f'<path d="M{cx-16} {cy+6} L{cx-10} {cy-8} L{cx-4} {cy+6} L{cx+2} {cy-8} L{cx+8} {cy+6} L{cx+16} {cy+6}" stroke="#8A6A3A" stroke-width="4" fill="none" stroke-linejoin="round"/>')
    b.append(f'<ellipse cx="{cx-26}" cy="{cy-28}" rx="13" ry="24" transform="rotate(30 {cx-26} {cy-28})" fill="#FFFFFF" opacity="0.85"/>')
    b.append('</g>')
    return ''.join(b)


def bulb_lit_overlay(W, H, cx=700, cy=150):
    b = [f'<circle cx="{cx}" cy="{250-(250-cy)*1.3:.0f}" r="300" fill="url(#glow)"/>', '<g transform="translate(700 250) scale(1.3) translate(-700 -250)">']
    for k in range(9):
        a = math.radians(-180 + k * 22.5); r1, r2 = 102, 140
        b.append(f'<line x1="{cx+r1*math.cos(a):.0f}" y1="{cy+r1*math.sin(a):.0f}" x2="{cx+r2*math.cos(a):.0f}" y2="{cy+r2*math.sin(a):.0f}" stroke="#FFC83D" stroke-width="12" stroke-linecap="round"/>')
    b.append(f'<path d="{bulb_shape(cx, cy)}" fill="url(#glassOn)"/>')
    b.append(f'<path d="M{cx-16} {cy+6} L{cx-10} {cy-8} L{cx-4} {cy+6} L{cx+2} {cy-8} L{cx+8} {cy+6} L{cx+16} {cy+6}" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linejoin="round"/>')
    b.append(f'<ellipse cx="{cx-26}" cy="{cy-28}" rx="13" ry="24" transform="rotate(30 {cx-26} {cy-28})" fill="#FFFFFF" opacity="0.85"/>')
    b.append('</g>')
    return svg(W, H, '<g transform="translate(0 80)">' + ''.join(b) + '</g>', COMMON_DEFS)


def holder(cx=700, y=250):
    return (f'<rect x="{cx-100}" y="{y}" width="200" height="68" rx="18" fill="url(#plastic)" filter="url(#sh)"/>'
            f'<rect x="{cx-92}" y="{y+6}" width="184" height="14" rx="7" fill="#FFFFFF" opacity="0.12"/>'
            f'<circle cx="{cx-60}" cy="{y+34}" r="15" fill="url(#metal)"/><circle cx="{cx+60}" cy="{y+34}" r="15" fill="url(#metal)"/>'
            f'<path d="M{cx-68} {y+34} h16 M{cx+52} {y+34} h16" stroke="#5B6478" stroke-width="4"/>')


def battery(x0=170, y0=560):
    b = [f'<rect x="{x0}" y="{y0}" width="460" height="130" rx="24" fill="url(#plastic)" filter="url(#sh)"/>',
         f'<rect x="{x0-22}" y="{y0+45}" width="30" height="40" rx="6" fill="url(#metal)"/><rect x="{x0+452}" y="{y0+45}" width="30" height="40" rx="6" fill="url(#metal)"/>',
         f'<rect x="{x0+40}" y="{y0+25}" width="380" height="80" rx="16" fill="url(#batt)"/>',
         f'<rect x="{x0+340}" y="{y0+25}" width="80" height="80" rx="10" fill="url(#gold)"/>',
         f'<rect x="{x0+420}" y="{y0+45}" width="18" height="40" rx="6" fill="url(#metal)"/>',
         f'<rect x="{x0+30}" y="{y0+35}" width="12" height="60" rx="4" fill="url(#metal)"/>',
         f'<rect x="{x0+46}" y="{y0+32}" width="368" height="12" rx="6" fill="#FFFFFF" opacity="0.35"/>',
         f'<path d="M{x0+380} {y0+52} v26 M{x0+367} {y0+65} h26" stroke="#7A4B00" stroke-width="7" stroke-linecap="round"/>',
         f'<path d="M{x0+78} {y0+65} h26" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>']
    return ''.join(b)


def wire(d, col, dark):
    return (f'<path d="{d}" fill="none" stroke="{dark}" stroke-width="25" stroke-linecap="round"/>'
            f'<path d="{d}" fill="none" stroke="{col}" stroke-width="17" stroke-linecap="round"/>'
            f'<path d="{d}" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.35"/>')


def copper(x1, y1, x2, y2):
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#B86B25" stroke-width="12" stroke-linecap="round"/>'
            f'<line x1="{x1}" y1="{y1-2}" x2="{x2}" y2="{y2-2}" stroke="#F2B36B" stroke-width="4" stroke-linecap="round"/>')


RED, RED_D = '#EF4444', '#9B1C1C'
BLK, BLK_D = '#3A3F55', '#151826'
BLU, BLU_D = '#3B82F6', '#1E3A8A'


def circuit(closed=False):
    W, H = 1400, 880
    b = []
    # test card
    b.append('<rect x="830" y="500" width="440" height="200" rx="20" fill="#FFFFFF" stroke="#D5DFEC" stroke-width="3" filter="url(#sh)"/>')
    if not closed:
        b.append('<line x1="965" y1="560" x2="965" y2="632" stroke="#1F2340" stroke-width="6" stroke-linecap="round"/>')
        b.append('<line x1="1135" y1="560" x2="1135" y2="632" stroke="#1F2340" stroke-width="6" stroke-linecap="round"/>')
        b.append('<path d="M980 668 H1120 M980 668 l12 -8 M980 668 l12 8 M1120 668 l-12 -8 M1120 668 l-12 8" stroke="#94A3B8" stroke-width="4" fill="none" stroke-linecap="round"/>')
    b.append(holder())
    b.append(battery())
    b.append(wire('M640 625 C600 520 690 400 640 284', RED, RED_D))
    b.append(wire('M160 625 C90 760 520 770 760 700 C850 670 860 595 905 595', BLU, BLU_D))
    if closed:
        b.append(wire('M760 284 C980 230 1330 330 1240 470 C1180 560 1080 595 1000 595', BLK, BLK_D))
        b.append(copper(905, 595, 965, 595)); b.append(copper(1000, 591, 945, 591))
    else:
        b.append(wire('M760 284 C980 230 1330 330 1290 470 C1270 560 1250 595 1195 595', BLK, BLK_D))
        b.append(copper(905, 595, 965, 595)); b.append(copper(1195, 595, 1135, 595))
    b.append(bulb_off())
    return svg(W, H, '<g transform="translate(0 80)">' + ''.join(b) + '</g>', COMMON_DEFS)


def switch_base():
    W, H = 1400, 880
    b = [holder(), battery()]
    b.append('<rect x="930" y="560" width="370" height="130" rx="18" fill="url(#wood)" filter="url(#sh)"/>')
    b.append('<path d="M950 600 Q1100 590 1280 604 M950 640 Q1120 628 1280 646" stroke="#B9844A" stroke-width="3" fill="none" opacity="0.6"/>')
    b.append(wire('M640 625 C600 520 690 400 640 284', RED, RED_D))
    b.append(wire('M160 625 C90 770 700 790 980 660', BLU, BLU_D))
    b.append(wire('M760 284 C1000 250 1330 420 1240 655', BLK, BLK_D))
    b.append('<rect x="960" y="588" width="40" height="64" rx="8" fill="url(#metalH)"/>')
    b.append('<rect x="1224" y="572" width="10" height="76" rx="4" fill="url(#metalH)"/><rect x="1248" y="572" width="10" height="76" rx="4" fill="url(#metalH)"/>')
    b.append('<rect x="1218" y="636" width="46" height="18" rx="6" fill="url(#metal)"/>')
    b.append(bulb_off())
    return svg(W, H, '<g transform="translate(0 80)">' + ''.join(b) + '</g>', COMMON_DEFS)


def switch_lever():
    # 800x800 canvas; pivot at the centre (400,400) so PowerPoint rotation turns it about the hinge
    b = ['<rect x="392" y="392" width="270" height="18" rx="8" fill="url(#metal)"/>',
         '<rect x="652" y="380" width="96" height="40" rx="18" fill="#EF4444"/><rect x="660" y="384" width="80" height="10" rx="5" fill="#FFFFFF" opacity="0.4"/>',
         '<circle cx="400" cy="400" r="17" fill="url(#metalH)" stroke="#6F7B90" stroke-width="3"/>']
    return svg(800, 800, ''.join(b), COMMON_DEFS)


def wire_cut():
    W, H = 1400, 440
    d = ('<linearGradient id="ins" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A93"/><stop offset="0.45" stop-color="#E63946"/><stop offset="1" stop-color="#9E1B29"/></linearGradient>'
         '<linearGradient id="cu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7B977"/><stop offset="0.5" stop-color="#C97A32"/><stop offset="1" stop-color="#8A4B16"/></linearGradient>')
    b = ['<rect x="40" y="150" width="880" height="140" rx="70" fill="url(#ins)" filter="url(#sh)"/>',
         '<rect x="80" y="168" width="800" height="16" rx="8" fill="#FFFFFF" opacity="0.35"/>']
    for k, (dy, spread) in enumerate([(-36, -30), (-24, -18), (-12, -8), (0, 0), (12, 8), (24, 18), (36, 30)]):
        b.append(f'<path d="M880 {220+dy*0.8} C1000 {220+dy} 1080 {220+dy+spread*0.4} 1190 {220+dy+spread}" stroke="#8A4B16" stroke-width="15" fill="none" stroke-linecap="round"/>')
        b.append(f'<path d="M880 {220+dy*0.8} C1000 {220+dy} 1080 {220+dy+spread*0.4} 1190 {220+dy+spread}" stroke="url(#cu)" stroke-width="11" fill="none" stroke-linecap="round"/>')
    b.append('<ellipse cx="920" cy="220" rx="26" ry="70" fill="#C62E3B"/><ellipse cx="922" cy="220" rx="17" ry="50" fill="#B86B25"/>')
    return svg(W, H, ''.join(b), COMMON_DEFS + d)


def material(kind):
    W = H = 400; b = []; d = ''
    if kind == 'foil':
        d = '<linearGradient id="fo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.5" stop-color="#D9E0EA"/><stop offset="1" stop-color="#A9B4C3"/></linearGradient>'
        pts = [(70, 140), (140, 100), (210, 118), (300, 92), (338, 150), (318, 215), (342, 280), (260, 312), (190, 292), (110, 318), (62, 258), (84, 200)]
        b.append('<polygon points="' + ' '.join(f'{x},{y}' for x, y in pts) + '" fill="url(#fo)" stroke="#9AA5B5" stroke-width="3" filter="url(#sh)"/>')
        facets = [((140, 100), (210, 118), (170, 190), '#FFFFFF', .8), ((210, 118), (300, 92), (250, 200), '#C7CFDA', .8), ((300, 92), (338, 150), (250, 200), '#EEF2F7', .9),
                  ((84, 200), (170, 190), (110, 318), '#BAC4D1', .7), ((170, 190), (250, 200), (190, 292), '#F7F9FC', .9), ((250, 200), (318, 215), (260, 312), '#AEB9C7', .7),
                  ((70, 140), (140, 100), (84, 200), '#E3E8EF', .8), ((318, 215), (342, 280), (260, 312), '#D3DAE4', .8)]
        for p1, p2, p3, c, o in facets:
            b.append(f'<polygon points="{p1[0]},{p1[1]} {p2[0]},{p2[1]} {p3[0]},{p3[1]}" fill="{c}" opacity="{o}"/>')
    elif kind == 'ruler':
        b.append('<g transform="rotate(-18 200 200)"><rect x="30" y="150" width="340" height="100" rx="16" fill="#2DD4BF" opacity="0.9" filter="url(#sh)"/>'
                 '<rect x="42" y="160" width="316" height="18" rx="9" fill="#FFFFFF" opacity="0.45"/>'
                 + ''.join(f'<line x1="{52+i*10}" y1="250" x2="{52+i*10}" y2="{250-(26 if i % 5 == 0 else 14)}" stroke="#0F766E" stroke-width="3.5"/>' for i in range(30))
                 + '<circle cx="345" cy="195" r="11" fill="#FFFFFF" opacity="0.65"/></g>')
    elif kind == 'eraser':
        b.append('<g transform="rotate(-14 200 200)" filter="url(#sh)"><rect x="80" y="150" width="240" height="110" rx="22" fill="#60A5FA"/>'
                 '<rect x="80" y="150" width="125" height="110" rx="22" fill="#FF8FB1"/><rect x="180" y="150" width="30" height="110" fill="#FF8FB1"/>'
                 '<rect x="92" y="160" width="216" height="18" rx="9" fill="#FFFFFF" opacity="0.5"/></g>')
    elif kind == 'cloth':
        d = '<pattern id="dots" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="6" fill="#FFFFFF" opacity="0.8"/><circle cx="26" cy="26" r="6" fill="#FFFFFF" opacity="0.8"/></pattern>'
        p = 'M80 120 Q140 100 200 118 Q260 100 320 120 Q300 200 322 280 Q260 300 200 282 Q140 300 80 282 Q100 200 80 120 Z'
        b.append(f'<path d="{p}" fill="#F472B6" filter="url(#sh)"/><path d="{p}" fill="url(#dots)"/>')
        b.append('<path d="M96 134 Q140 118 200 132 Q260 118 306 134 Q290 200 306 268 Q260 284 200 268 Q140 284 96 268 Q112 200 96 134 Z" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="12 9" opacity="0.9"/>')
        b.append('<path d="M322 280 Q300 236 276 236 Q290 262 260 300 Z" fill="#DB2777" opacity="0.6"/>')
    elif kind == 'nail':
        b.append('<g transform="rotate(-38 200 200)" filter="url(#sh)"><rect x="188" y="70" width="24" height="230" rx="5" fill="url(#metalH)"/>'
                 '<polygon points="188,298 212,298 200,350" fill="#8D98AA"/><ellipse cx="200" cy="68" rx="46" ry="14" fill="url(#metal)"/>'
                 '<rect x="192" y="80" width="6" height="200" rx="3" fill="#FFFFFF" opacity="0.6"/></g>')
    elif kind == 'stick':
        b.append('<g transform="rotate(-22 200 200)" filter="url(#sh)"><rect x="40" y="170" width="320" height="60" rx="30" fill="url(#wood)"/>'
                 '<path d="M80 188 Q200 182 330 192 M70 210 Q190 204 320 214" stroke="#B9844A" stroke-width="3" fill="none" opacity="0.55"/></g>')
    elif kind == 'pspoon':
        d = '<linearGradient id="ps" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9B9B"/><stop offset="1" stop-color="#E63946"/></linearGradient>'
        b.append('<g transform="rotate(-35 200 200)" filter="url(#sh)"><ellipse cx="200" cy="110" rx="62" ry="82" fill="url(#ps)"/>'
                 '<rect x="183" y="180" width="34" height="200" rx="17" fill="url(#ps)"/><ellipse cx="180" cy="90" rx="18" ry="34" fill="#FFFFFF" opacity="0.5"/></g>')
    return svg(W, H, ''.join(b), COMMON_DEFS + d)


def balloon(col, hi):
    d = f'<radialGradient id="bl" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="{hi}"/><stop offset="1" stop-color="{col}"/></radialGradient>'
    b = ('<path d="M150 345 C140 400 165 430 148 470 C132 510 158 530 150 556" stroke="#8A8FA3" stroke-width="4" fill="none"/>'
         '<ellipse cx="150" cy="190" rx="112" ry="138" fill="url(#bl)"/><polygon points="150,322 136,346 164,346" fill="' + col + '"/>'
         '<ellipse cx="108" cy="128" rx="22" ry="42" transform="rotate(25 108 128)" fill="#FFFFFF" opacity="0.5"/>')
    return svg(300, 560, b, d)


def color_wheel():
    cols = ['#FFE500', '#FFB000', '#FF7A00', '#FF4B1F', '#E8202A', '#C2185B', '#7B2FBE', '#4B3FBF', '#1F5FD1', '#0FA3A3', '#22B14C', '#9BD11E']
    b = []; R1, R2, c = 375, 175, 400
    for i, col in enumerate(cols):
        a1 = math.radians(i * 30 - 90 - 14); a2 = math.radians(i * 30 - 90 + 14)
        p = (f'M{c+R2*math.cos(a1):.1f} {c+R2*math.sin(a1):.1f} L{c+R1*math.cos(a1):.1f} {c+R1*math.sin(a1):.1f} '
             f'A{R1} {R1} 0 0 1 {c+R1*math.cos(a2):.1f} {c+R1*math.sin(a2):.1f} L{c+R2*math.cos(a2):.1f} {c+R2*math.sin(a2):.1f} '
             f'A{R2} {R2} 0 0 0 {c+R2*math.cos(a1):.1f} {c+R2*math.sin(a1):.1f} Z')
        b.append(f'<path d="{p}" fill="{col}"/>')
    b.append('<circle cx="400" cy="400" r="160" fill="#FFFFFF"/>')
    return svg(800, 800, ''.join(b), COMMON_DEFS)


def clock_face(rim='#22C55E'):
    b = [f'<circle cx="400" cy="400" r="392" fill="{rim}"/><circle cx="400" cy="400" r="352" fill="#FFFFFF"/>']
    for i in range(60):
        a = math.radians(i * 6 - 90); big = i % 5 == 0
        r1 = 322 if big else 334; w = 9 if big else 4
        b.append(f'<line x1="{400+r1*math.cos(a):.1f}" y1="{400+r1*math.sin(a):.1f}" x2="{400+346*math.cos(a):.1f}" y2="{400+346*math.sin(a):.1f}" stroke="#334155" stroke-width="{w}" stroke-linecap="round"/>')
    for n in range(1, 13):
        a = math.radians(n * 30 - 90)
        b.append(f'<text x="{400+262*math.cos(a):.1f}" y="{400+262*math.sin(a)+26:.1f}" text-anchor="middle" font-family="&apos;Baloo Bhaijaan 2&apos;" font-weight="800" font-size="76" fill="#1F2340">{n}</text>')
    return svg(800, 800, ''.join(b))


def clock_hand(kind):
    if kind == 'min':
        b = ('<path d="M400 440 L400 112" stroke="#2B2D7C" stroke-width="20" stroke-linecap="round"/>'
             '<circle cx="400" cy="400" r="26" fill="#FF8A00"/><circle cx="400" cy="400" r="9" fill="#FFFFFF"/>')
    else:
        b = '<path d="M400 430 L400 222" stroke="#FF5A5F" stroke-width="30" stroke-linecap="round"/>'
    return svg(800, 800, b)


def pylon():
    b = ['<g stroke="#7C8798" stroke-linecap="round" fill="none">',
         '<path d="M60 490 L128 70 M240 490 L172 70" stroke-width="10"/>',
         '<path d="M128 70 L172 70 M20 120 H280 M44 200 H256" stroke-width="10"/>']
    ys = [70, 150, 230, 320, 410, 490]
    for i in range(len(ys) - 1):
        y1, y2 = ys[i], ys[i + 1]
        xl1 = 128 - (y1 - 70) * 68 / 420; xr1 = 172 + (y1 - 70) * 68 / 420
        xl2 = 128 - (y2 - 70) * 68 / 420; xr2 = 172 + (y2 - 70) * 68 / 420
        b.append(f'<path d="M{xl1:.0f} {y1} L{xr2:.0f} {y2} M{xr1:.0f} {y1} L{xl2:.0f} {y2}" stroke-width="6"/>')
    b.append('</g>')
    for x in (30, 270, 54, 246):
        y = 120 if x in (30, 270) else 200
        b.append(f'<rect x="{x-7}" y="{y}" width="14" height="26" rx="5" fill="#60A5FA"/>')
    return svg(300, 500, ''.join(b))


def classroom():
    W, H = 1600, 900
    d = COMMON_DEFS + ('<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4F6F1"/><stop offset="1" stop-color="#CDEDE5"/></linearGradient>'
                       '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CC6FF"/><stop offset="1" stop-color="#CDEBFF"/></linearGradient>'
                       '<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9C99B"/><stop offset="1" stop-color="#D3A86E"/></linearGradient>')
    b = ['<rect width="1600" height="900" fill="url(#wall)"/>', '<rect y="560" width="1600" height="90" fill="#B7E1D6"/>',
         '<rect y="650" width="1600" height="250" fill="url(#floor)"/>']
    for x in range(0, 1600, 160):
        b.append(f'<line x1="{x}" y1="650" x2="{x-120}" y2="900" stroke="#C08F55" stroke-width="3" opacity="0.5"/>')
    b.append('<rect x="0" y="0" width="1600" height="34" fill="#F5FBF9"/>')
    # window with palm and sun
    b.append('<rect x="70" y="150" width="330" height="330" rx="14" fill="#FFFFFF"/><rect x="86" y="166" width="298" height="298" rx="8" fill="url(#sky)"/>'
             '<circle cx="320" cy="225" r="38" fill="#FFD43B"/><path d="M180 464 C188 380 196 330 210 286" stroke="#8B5A2B" stroke-width="16" fill="none" stroke-linecap="round"/>'
             '<path d="M210 286 C170 262 130 270 104 300 M210 286 C250 258 300 268 324 300 M210 286 C198 246 170 226 140 224 M210 286 C226 246 256 232 286 236 M210 286 C210 250 214 230 226 210" stroke="#2F9E44" stroke-width="20" fill="none" stroke-linecap="round"/>'
             '<rect x="86" y="410" width="298" height="54" fill="#E8D5A9"/>'
             '<line x1="235" y1="166" x2="235" y2="464" stroke="#FFFFFF" stroke-width="12"/><line x1="86" y1="315" x2="384" y2="315" stroke="#FFFFFF" stroke-width="12"/>')
    # board
    b.append('<rect x="520" y="150" width="600" height="300" rx="14" fill="#94A3B8"/><rect x="534" y="164" width="572" height="272" rx="8" fill="#FFFFFF"/>'
             '<rect x="560" y="448" width="520" height="14" rx="7" fill="#94A3B8"/>'
             '<path d="M600 250 q30 -60 60 0 q-14 20 -16 40 h-28 q-2 -20 -16 -40 Z" fill="none" stroke="#F59E0B" stroke-width="6"/>'
             '<path d="M720 220 h300 M720 260 h240 M720 300 h270" stroke="#93C5FD" stroke-width="8" stroke-linecap="round"/>')
    # wall clock 9:35
    b.append('<circle cx="1210" cy="120" r="56" fill="#FFFFFF" stroke="#22C55E" stroke-width="10"/>')
    ha = math.radians(9.58 * 30 - 90); ma = math.radians(35 * 6 - 90)
    b.append(f'<line x1="1210" y1="120" x2="{1210+28*math.cos(ha):.0f}" y2="{120+28*math.sin(ha):.0f}" stroke="#FF5A5F" stroke-width="8" stroke-linecap="round"/>'
             f'<line x1="1210" y1="120" x2="{1210+42*math.cos(ma):.0f}" y2="{120+42*math.sin(ma):.0f}" stroke="#2B2D7C" stroke-width="6" stroke-linecap="round"/><circle cx="1210" cy="120" r="6" fill="#FF8A00"/>')
    # door with sign (sign text is added on the slide)
    b.append('<rect x="1300" y="210" width="220" height="440" rx="10" fill="#C98A4B"/><rect x="1316" y="226" width="188" height="410" rx="6" fill="#D99A5A"/>'
             '<circle cx="1340" cy="450" r="10" fill="#F7B733"/><rect x="1330" y="270" width="160" height="70" rx="12" fill="#FFFFFF" stroke="#FF8A00" stroke-width="6"/>')
    # light switch on the wall (ON)
    b.append('<rect x="1240" y="380" width="44" height="66" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/><rect x="1252" y="390" width="20" height="26" rx="4" fill="#94A3B8"/>')
    # desks & chairs
    def desk(x, y, s, seat):
        return (f'<rect x="{x}" y="{y}" width="{190*s}" height="{20*s}" rx="{6*s}" fill="#F0B35A"/>'
                f'<rect x="{x+12*s}" y="{y+20*s}" width="{10*s}" height="{80*s}" fill="#8B95A7"/><rect x="{x+168*s}" y="{y+20*s}" width="{10*s}" height="{80*s}" fill="#8B95A7"/>'
                f'<rect x="{x+55*s}" y="{y-60*s}" width="{80*s}" height="{52*s}" rx="{10*s}" fill="{seat}"/>')
    for i, x in enumerate((180, 640, 1100)):
        b.append(desk(x + 40, 610, 0.8, ['#60A5FA', '#F472B6', '#34D399'][i]))
    for i, x in enumerate((90, 600, 1110)):
        b.append(desk(x, 730, 1.15, ['#F472B6', '#34D399', '#60A5FA'][i]))
    # ceiling lamps (fixtures)
    for x in (230, 650, 1070):
        b.append(f'<rect x="{x}" y="34" width="300" height="34" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="3"/>')
    return svg(W, H, ''.join(b), d)


def classroom_light():
    W, H = 1600, 900
    d = ('<linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE45C" stop-opacity="0.65"/><stop offset="1" stop-color="#FFE45C" stop-opacity="0"/></linearGradient>'
         '<radialGradient id="g2"><stop offset="0" stop-color="#FFF3A0" stop-opacity="0.95"/><stop offset="1" stop-color="#FFE45C" stop-opacity="0"/></radialGradient>')
    b = []
    for x in (230, 650, 1070):
        b.append(f'<polygon points="{x+20},68 {x+280},68 {x+400},640 {x-100},640" fill="url(#cone)"/>')
        b.append(f'<ellipse cx="{x+150}" cy="52" rx="210" ry="60" fill="url(#g2)"/>')
        b.append(f'<rect x="{x+8}" y="40" width="284" height="22" rx="8" fill="#FFF7C2"/>')
    return svg(W, H, ''.join(b), d)


def bg_light(seed=3):
    random.seed(seed); W, H = 1920, 1080
    d = ('<linearGradient id="bgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAF4FF"/><stop offset="1" stop-color="#FBFDFF"/></linearGradient>')
    b = ['<rect width="1920" height="1080" fill="url(#bgg)"/>',
         '<circle cx="-40" cy="-60" r="320" fill="#FFE39A" opacity="0.6"/>', '<circle cx="1990" cy="1150" r="400" fill="#BFDEFF" opacity="0.7"/>',
         '<circle cx="1960" cy="-40" r="190" fill="#FFD0E5" opacity="0.5"/>', '<circle cx="-60" cy="1120" r="220" fill="#C9F5D8" opacity="0.55"/>',
         '<circle cx="250" cy="120" r="34" fill="none" stroke="#FFB4C8" stroke-width="7" opacity="0.6"/>', '<circle cx="1700" cy="960" r="28" fill="none" stroke="#9FD3FF" stroke-width="7" opacity="0.7"/>']
    cols = ['#FFD166', '#8ECAE6', '#FFAFCC', '#B9FBC0', '#CDB4DB']
    for _ in range(46):
        x = random.choice([random.uniform(10, 260), random.uniform(1660, 1910)]) if random.random() < 0.7 else random.uniform(10, 1910)
        y = random.uniform(10, 1070) if x < 260 or x > 1660 else random.choice([random.uniform(8, 60), random.uniform(1020, 1072)])
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{random.uniform(4, 9):.1f}" fill="{random.choice(cols)}" opacity="0.6"/>')
    for x, y, s, r in [(120, 980, 1.1, -12), (1810, 150, 0.9, 14), (1760, 900, 0.7, -8), (70, 300, 0.6, 10)]:
        b.append(f'<path transform="translate({x} {y}) rotate({r}) scale({s})" d="M10 -40 L-18 6 H4 L-8 44 L22 -6 H0 Z" fill="#FFD43B" opacity="0.4"/>')
    return svg(W, H, ''.join(b), d)


def bg_color(c1, c2, seed=5):
    random.seed(seed); W, H = 1920, 1080
    d = f'<linearGradient id="bc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>'
    b = ['<rect width="1920" height="1080" fill="url(#bc)"/>',
         '<circle cx="1700" cy="160" r="420" fill="#FFFFFF" opacity="0.08"/>', '<circle cx="180" cy="980" r="360" fill="#FFFFFF" opacity="0.08"/>',
         '<circle cx="1500" cy="980" r="200" fill="#FFFFFF" opacity="0.06"/>']
    for _ in range(26):
        x, y, s = random.uniform(0, 1920), random.uniform(0, 1080), random.uniform(0.4, 1.1)
        b.append(f'<path transform="translate({x:.0f} {y:.0f}) scale({s:.2f})" d="M0 -20 Q2 -2 20 0 Q2 2 0 20 Q-2 2 -20 0 Q-2 -2 0 -20 Z" fill="#FFFFFF" opacity="{random.uniform(0.25, 0.6):.2f}"/>')
    return svg(W, H, ''.join(b), d)


def bg_night(seed=7):
    random.seed(seed); W, H = 1920, 1080
    d = ('<radialGradient id="bn" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#3E3BA8"/><stop offset="0.6" stop-color="#26236E"/><stop offset="1" stop-color="#15134A"/></radialGradient>'
         '<radialGradient id="gl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFD43B" stop-opacity="0.35"/><stop offset="1" stop-color="#FFD43B" stop-opacity="0"/></radialGradient>')
    b = ['<rect width="1920" height="1080" fill="url(#bn)"/>', '<circle cx="480" cy="560" r="520" fill="url(#gl)"/>']
    for _ in range(110):
        b.append(f'<circle cx="{random.uniform(0, 1920):.0f}" cy="{random.uniform(0, 1080):.0f}" r="{random.uniform(1.2, 3.4):.1f}" fill="#FFFFFF" opacity="{random.uniform(0.3, 0.95):.2f}"/>')
    for _ in range(14):
        x, y, s = random.uniform(0, 1920), random.uniform(0, 1080), random.uniform(0.5, 1.3)
        b.append(f'<path transform="translate({x:.0f} {y:.0f}) scale({s:.2f})" d="M0 -22 Q2 -2 22 0 Q2 2 0 22 Q-2 2 -22 0 Q-2 -2 0 -22 Z" fill="#FFE58A" opacity="0.85"/>')
    return svg(W, H, ''.join(b), d)


def wall_switch(on=True):
    b = ['<rect x="40" y="20" width="220" height="320" rx="36" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="6" filter="url(#sh)"/>',
         '<rect x="100" y="80" width="100" height="200" rx="18" fill="#E2E8F0"/>']
    if on:
        b.append('<rect x="108" y="88" width="84" height="104" rx="14" fill="#94A3B8"/><rect x="108" y="190" width="84" height="82" rx="14" fill="#CBD5E1"/>')
    else:
        b.append('<rect x="108" y="88" width="84" height="82" rx="14" fill="#CBD5E1"/><rect x="108" y="168" width="84" height="104" rx="14" fill="#94A3B8"/>')
    return svg(300, 360, ''.join(b), COMMON_DEFS)


def all_art():
    A = {'circuit_open': (circuit(False), 1400, 880), 'circuit_closed': (circuit(True), 1400, 880),
         'bulb_lit': (bulb_lit_overlay(1400, 880), 1400, 880), 'switch_base': (switch_base(), 1400, 880),
         'switch_lever': (switch_lever(), 800, 800), 'wire_cut': (wire_cut(), 1400, 440),
         'classroom': (classroom(), 1600, 900), 'classroom_light': (classroom_light(), 1600, 900),
         'clock_face': (clock_face(), 800, 800), 'hand_min': (clock_hand('min'), 800, 800), 'hand_hour': (clock_hand('hour'), 800, 800),
         'wheel': (color_wheel(), 800, 800), 'pylon': (pylon(), 300, 500),
         'sw_on': (wall_switch(True), 300, 360), 'sw_off': (wall_switch(False), 300, 360),
         'bg_light': (bg_light(), 1920, 1080), 'bg_night': (bg_night(), 1920, 1080)}
    for k in ('foil', 'ruler', 'eraser', 'cloth', 'nail', 'stick', 'pspoon'):
        A['m_' + k] = (material(k), 400, 400)
    for k, (c, h) in {'red': ('#EF4444', '#FF9A9A'), 'yellow': ('#FACC15', '#FFF3A3'), 'blue': ('#3B82F6', '#A9CCFF'), 'green': ('#22C55E', '#A7F3C0')}.items():
        A['balloon_' + k] = (balloon(c, h), 300, 560)
    for k, (c1, c2) in {'sci': ('#FF6B6B', '#E63946'), 'math': ('#34D399', '#16A34A'), 'ar': ('#A78BFA', '#7C3AED'), 'art': ('#60A5FA', '#2563EB'),
                        'cit': ('#FFB347', '#F97316'), 'des': ('#2DD4BF', '#0D9488'), 'gen': ('#4F46E5', '#312E81')}.items():
        A['bg_' + k] = (bg_color(c1, c2), 1920, 1080)
    return A
