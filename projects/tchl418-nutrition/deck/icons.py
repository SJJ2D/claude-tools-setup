# -*- coding: utf-8 -*-
"""Flat food & classroom icons (original SVG), each drawn in a 100x100 box centred at (0,0) after translate."""

G, R, Y, B, P, O, K = '#2e9e5b', '#e8553d', '#f5b82e', '#3a8fd8', '#7b4fa0', '#f08a24', '#2b2b2b'


def g(x, y, s, inner):
    return f'<g transform="translate({x} {y}) scale({s})">{inner}</g>'


def apple(x=0, y=0, s=1, c=R):
    return g(x, y, s, f'<path d="M0 -18 C-14 -30 -40 -22 -38 4 C-36 30 -16 42 0 34 C16 42 36 30 38 4 C40 -22 14 -30 0 -18z" fill="{c}"/>'
             f'<path d="M0 -18 Q2 -32 10 -38" stroke="#6b4a2b" stroke-width="5" fill="none" stroke-linecap="round"/>'
             f'<path d="M6 -28 Q20 -40 30 -30 Q18 -20 6 -28z" fill="{G}"/><ellipse cx="-18" cy="-4" rx="6" ry="10" fill="#fff" opacity=".35"/>')


def banana(x=0, y=0, s=1):
    return g(x, y, s, f'<path d="M-38 -8 Q-20 34 36 20 Q40 16 34 12 Q-8 20 -26 -16 Q-32 -22 -38 -8z" fill="{Y}"/>'
             f'<path d="M-38 -8 l-4 -6 6 -2z M36 20 l6 0 -2 -6z" fill="#6b4a2b"/>')


def carrot(x=0, y=0, s=1):
    return g(x, y, s, f'<path d="M-10 -22 L10 -22 L2 40 Q0 44 -2 40z" fill="{O}"/>'
             f'<path d="M-4 -6 h8 M-3 8 h6 M-2 22 h4" stroke="#c96a12" stroke-width="2.5"/>'
             f'<path d="M0 -22 Q-14 -40 -20 -38 Q-10 -30 0 -22 Q4 -44 0 -46 Q8 -38 0 -22 Q14 -40 20 -36 Q10 -30 0 -22z" fill="{G}"/>')


def broccoli(x=0, y=0, s=1):
    return g(x, y, s, f'<path d="M-8 8 L-10 36 L10 36 L8 8z" fill="#8bc34a"/>'
             + ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{G}"/>' for cx, cy, r in [(-18, -4, 14), (0, -16, 16), (18, -4, 14), (-8, 6, 12), (10, 6, 12)]))


def grapes(x=0, y=0, s=1):
    pts = [(-16, -8), (0, -8), (16, -8), (-8, 6), (8, 6), (0, 20)]
    return g(x, y, s, ''.join(f'<circle cx="{cx}" cy="{cy}" r="9" fill="{P}"/>' for cx, cy in pts)
             + '<path d="M0 -18 Q4 -32 12 -34" stroke="#6b4a2b" stroke-width="4" fill="none"/>')


def dates(x=0, y=0, s=1):
    return g(x, y, s, ''.join(f'<ellipse cx="{cx}" cy="{cy}" rx="10" ry="16" transform="rotate({r} {cx} {cy})" fill="#7a3e1d"/><ellipse cx="{cx-3}" cy="{cy-5}" rx="3" ry="6" fill="#fff" opacity=".25" transform="rotate({r} {cx} {cy})"/>'
                             for cx, cy, r in [(-14, 4, -20), (0, -4, 0), (14, 4, 20)]))


def bread(x=0, y=0, s=1):
    return g(x, y, s, f'<path d="M-34 -2 Q-36 -28 0 -28 Q36 -28 34 -2 L30 30 L-30 30z" fill="#b97a3f"/>'
             f'<path d="M-26 0 Q-26 -18 0 -18 Q26 -18 26 0 L24 22 L-24 22z" fill="#e2b47a"/>'
             + ''.join(f'<circle cx="{cx}" cy="{cy}" r="1.8" fill="#8a5a2b"/>' for cx, cy in [(-10, -4), (6, 2), (-4, 12), (12, 12), (14, -8)]))


def milk(x=0, y=0, s=1, label='لبن'):
    return g(x, y, s, f'<path d="M-20 -24 L20 -24 L24 -10 L24 40 L-24 40 L-24 -10z" fill="#fff" stroke="#cfd8e3" stroke-width="3"/>'
             f'<path d="M-20 -24 L-12 -38 L12 -38 L20 -24z" fill="{B}"/><rect x="-24" y="2" width="48" height="20" fill="{B}"/>'
             f'<text x="0" y="17" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="13" fill="#fff">{label}</text>')


def cheese(x=0, y=0, s=1):
    return g(x, y, s, f'<path d="M-36 20 L36 20 L36 -6 L-20 -24z" fill="{Y}"/><path d="M-36 20 L-20 -24 L-20 -2z" fill="#e0a21e"/>'
             + ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#e0a21e"/>' for cx, cy, r in [(4, 4, 6), (22, 10, 4), (-8, 12, 3)]))


def egg(x=0, y=0, s=1):
    return g(x, y, s, '<ellipse cx="0" cy="4" rx="28" ry="34" fill="#fff" stroke="#e4dccb" stroke-width="3"/><circle cx="0" cy="8" r="14" fill="#f5b82e"/>')


def fish(x=0, y=0, s=1):
    return g(x, y, s, f'<path d="M-36 0 Q-6 -30 26 0 Q-6 30 -36 0z" fill="{B}"/><path d="M26 0 L44 -16 L44 16z" fill="{B}"/>'
             f'<circle cx="-18" cy="-4" r="4" fill="#fff"/><circle cx="-18" cy="-4" r="2" fill="{K}"/><path d="M-2 -10 Q4 0 -2 10" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>')


def water(x=0, y=0, s=1):
    return g(x, y, s, f'<rect x="-8" y="-46" width="16" height="10" rx="3" fill="{B}"/><path d="M-18 -36 L18 -36 L22 -24 L22 42 Q22 46 18 46 L-18 46 Q-22 46 -22 42 L-22 -24z" fill="#cfe9fb" stroke="#8cc8ef" stroke-width="3"/>'
             f'<path d="M-22 4 L22 -2 L22 42 Q22 46 18 46 L-18 46 Q-22 46 -22 42z" fill="#7cc1f0" opacity=".7"/><path d="M-12 -20 L-12 30" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/>')


def soda(x=0, y=0, s=1):
    return g(x, y, s, f'<rect x="-22" y="-38" width="44" height="80" rx="8" fill="{R}"/><rect x="-18" y="-44" width="36" height="8" rx="3" fill="#bfc6cf"/>'
             f'<path d="M-22 -8 Q0 6 22 -8 L22 10 Q0 24 -22 10z" fill="#fff" opacity=".9"/><circle cx="0" cy="26" r="6" fill="#fff" opacity=".5"/>')


def juice(x=0, y=0, s=1):
    return g(x, y, s, f'<rect x="-22" y="-30" width="44" height="70" rx="4" fill="{O}"/><path d="M-22 -30 L-14 -40 L22 -40 L22 -30z" fill="#d06d10"/>'
             f'<path d="M10 -40 L16 -58" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="8" r="13" fill="{Y}"/><circle cx="0" cy="8" r="13" fill="none" stroke="#fff" stroke-width="2"/>')


def cube(x=0, y=0, s=1):
    return g(x, y, s, '<path d="M-14 -6 L0 -14 L14 -6 L0 2z" fill="#ffffff"/><path d="M-14 -6 L0 2 L0 18 L-14 10z" fill="#e9eef5"/><path d="M14 -6 L0 2 L0 18 L14 10z" fill="#d5dde8"/>'
                     '<path d="M-14 -6 L0 -14 L14 -6 L14 10 L0 18 L-14 10z" fill="none" stroke="#b8c3d1" stroke-width="1.5"/>')


def plate(x=0, y=0, s=1, face=True):
    segs = ''
    import math
    cols = [R, G, Y, B, P]
    for i, c in enumerate(cols):
        a0, a1 = math.radians(-90 + i * 72), math.radians(-90 + (i + 1) * 72)
        x0, y0, x1, y1 = 70 * math.cos(a0), 70 * math.sin(a0), 70 * math.cos(a1), 70 * math.sin(a1)
        segs += f'<path d="M0 0 L{x0:.1f} {y0:.1f} A70 70 0 0 1 {x1:.1f} {y1:.1f}z" fill="{c}"/>'
    f = ('<circle cx="-20" cy="-8" r="7" fill="#fff"/><circle cx="20" cy="-8" r="7" fill="#fff"/><circle cx="-18" cy="-6" r="3.5" fill="#2b2b2b"/><circle cx="22" cy="-6" r="3.5" fill="#2b2b2b"/>'
         '<path d="M-22 16 Q0 36 22 16" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>') if face else ''
    return g(x, y, s, f'<circle r="96" fill="#ffffff" stroke="#e8e0cf" stroke-width="4"/><circle r="84" fill="#fbf7ee"/>{segs}<circle r="70" fill="none" stroke="#fff" stroke-width="6"/>{f}')


def lunchbox(x=0, y=0, s=1):
    return g(x, y, s, f'<rect x="-60" y="-34" width="120" height="74" rx="14" fill="{G}"/><rect x="-52" y="-26" width="104" height="58" rx="9" fill="#fbf7ee"/>'
             f'<path d="M0 -26 V32 M0 4 H52" stroke="#d8cfb8" stroke-width="3"/><path d="M-22 -34 Q-22 -50 0 -50 Q22 -50 22 -34" stroke="{G}" stroke-width="8" fill="none"/>'
             + apple(26, -12, .32) + carrot(26, 18, .3) + bread(-26, 2, .5))


def hands(x=0, y=0, s=1):
    bub = ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#ffffff" stroke="#8cc8ef" stroke-width="2"/>' for cx, cy, r in [(-30, -30, 8), (-10, -44, 6), (24, -36, 10), (34, -10, 5)])
    return g(x, y, s, f'<path d="M-30 30 Q-40 -10 -18 -14 L-6 -14 Q4 -26 12 -14 L22 -12 Q36 -8 30 30z" fill="#f1c49b"/><path d="M-18 -14 L-20 -34 M-6 -14 L-6 -38 M6 -14 L8 -36" stroke="#f1c49b" stroke-width="10" stroke-linecap="round"/>{bub}')


def magnifier(x=0, y=0, s=1):
    return g(x, y, s, f'<circle cx="-8" cy="-8" r="26" fill="#e8f4fd" stroke="{K}" stroke-width="8"/><path d="M12 12 L36 36" stroke="{K}" stroke-width="12" stroke-linecap="round"/><path d="M-20 -16 Q-14 -24 -4 -26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>')


def chefhat(x=0, y=0, s=1):
    return g(x, y, s, '<path d="M-30 10 Q-46 -6 -30 -20 Q-26 -40 -6 -34 Q6 -48 22 -34 Q44 -36 36 -12 Q44 2 30 10z" fill="#fff" stroke="#e4dccb" stroke-width="3"/><rect x="-28" y="8" width="56" height="22" rx="4" fill="#f08a24" stroke="#c96a12" stroke-width="3"/>').replace('stroke="#e4dccb"','stroke="#c9b98f"')


def passport(x=0, y=0, s=1):
    return g(x, y, s, f'<rect x="-30" y="-40" width="60" height="80" rx="6" fill="{P}"/><circle cx="0" cy="-8" r="16" fill="none" stroke="{Y}" stroke-width="4"/>'
             f'<path d="M-16 -8 H16 M0 -24 Q10 -8 0 8 Q-10 -8 0 -24" stroke="{Y}" stroke-width="3" fill="none"/><rect x="-18" y="18" width="36" height="5" rx="2" fill="{Y}"/>')


def shield(x=0, y=0, s=1, c=G):
    return g(x, y, s, f'<path d="M0 -40 L34 -28 Q34 16 0 40 Q-34 16 -34 -28z" fill="{c}"/><path d="M-14 0 L-4 12 L16 -12" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')


def heart(x=0, y=0, s=1, c=R):
    return g(x, y, s, f'<path d="M0 30 C-40 4 -36 -30 -12 -30 C-4 -30 0 -22 0 -18 C0 -22 4 -30 12 -30 C36 -30 40 4 0 30z" fill="{c}"/>')


def house(x=0, y=0, s=1):
    return g(x, y, s, f'<path d="M-36 -4 L0 -36 L36 -4z" fill="{R}"/><rect x="-28" y="-6" width="56" height="44" fill="#fbe3c3"/><rect x="-8" y="12" width="16" height="26" fill="{B}"/>'
             + heart(0, -8, .22, R))


def firstaid(x=0, y=0, s=1):
    return g(x, y, s, '<rect x="-34" y="-24" width="68" height="50" rx="8" fill="#ffffff" stroke="#e8553d" stroke-width="5"/><path d="M-12 -24 V-32 H12 V-24" stroke="#e8553d" stroke-width="5" fill="none"/>'
                      '<path d="M-6 -12 H6 V-2 H16 V10 H6 V20 H-6 V10 H-16 V-2 H-6z" fill="#e8553d"/>')


def star(x=0, y=0, s=1, c=Y):
    return g(x, y, s, f'<path d="M0 -30 L9 -9 L31 -9 L13 5 L20 27 L0 14 L-20 27 L-13 5 L-31 -9 L-9 -9z" fill="{c}"/>')


def cup(x=0, y=0, s=1, n=0):
    cubes = ''.join(cube(((i % 2) * 18 - 9), 30 - (i // 2) * 19, .7) for i in range(n))
    return g(x, y, s, f'<path d="M-24 -40 L24 -40 L18 44 L-18 44z" fill="#ffffff" fill-opacity=".55" stroke="#9fb3c8" stroke-width="3"/>{cubes}')


def mascot(x=0, y=0, s=1):
    """«صحّون»: plate mascot with arms."""
    return g(x, y, s, f'<path d="M-92 20 Q-130 0 -124 -36" stroke="#e8e0cf" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="-124" cy="-40" r="12" fill="#fff" stroke="#e8e0cf" stroke-width="4"/>'
             f'<path d="M92 20 Q130 30 132 60" stroke="#e8e0cf" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="132" cy="64" r="12" fill="#fff" stroke="#e8e0cf" stroke-width="4"/>'
             + plate(0, 0, 1) + f'<path d="M-40 92 L-44 128 M40 92 L44 128" stroke="#e8e0cf" stroke-width="12" stroke-linecap="round"/>'
             f'<ellipse cx="-50" cy="132" rx="18" ry="8" fill="{R}"/><ellipse cx="50" cy="132" rx="18" ry="8" fill="{R}"/>')
