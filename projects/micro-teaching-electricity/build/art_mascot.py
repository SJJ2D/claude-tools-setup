# Mascot "نوري": a friendly light bulb in the Fluent-like soft-gradient style. Returns SVG text.
def mascot(pose='wave', expr='happy', on=True, hat=False, W=460, H=580):
    cx = 230
    glass = ('<radialGradient id="g" cx="0.40" cy="0.33" r="0.75"><stop offset="0" stop-color="#FFFCE0"/>'
             '<stop offset="0.38" stop-color="#FFE868"/><stop offset="0.78" stop-color="#FFC21C"/><stop offset="1" stop-color="#F2A100"/></radialGradient>'
             if on else
             '<radialGradient id="g" cx="0.40" cy="0.33" r="0.75"><stop offset="0" stop-color="#FFFFFF"/>'
             '<stop offset="0.45" stop-color="#EEF3FA"/><stop offset="0.85" stop-color="#D3DDEB"/><stop offset="1" stop-color="#BAC7D9"/></radialGradient>')
    arm = '#F29A00' if on else '#9EABBF'; hand = '#FFB21E' if on else '#B7C3D4'
    brow = '#9A5B00' if on else '#6E7E95'; ink = '#2A2350'
    d = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>{glass}',
         '<linearGradient id="m" x1="0" x2="1"><stop offset="0" stop-color="#EEF2F7"/><stop offset="0.45" stop-color="#C3CCD9"/><stop offset="1" stop-color="#7F8BA0"/></linearGradient>',
         '<radialGradient id="glow"><stop offset="0" stop-color="#FFE45C" stop-opacity="0.85"/><stop offset="0.55" stop-color="#FFD43B" stop-opacity="0.28"/><stop offset="1" stop-color="#FFD43B" stop-opacity="0"/></radialGradient>',
         '<linearGradient id="hat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD25A"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>',
         '<radialGradient id="hand" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="0.4" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>',
         '</defs>']
    if on:
        d.append(f'<circle cx="{cx}" cy="205" r="225" fill="url(#glow)"/>')
        for a in (-160, -130, -100, -80, -50, -20):
            import math
            r1, r2 = 168, 200; t = math.radians(a)
            d.append(f'<line x1="{cx+r1*math.cos(t):.0f}" y1="{205+r1*math.sin(t):.0f}" x2="{cx+r2*math.cos(t):.0f}" y2="{205+r2*math.sin(t):.0f}" stroke="#FFC83D" stroke-width="13" stroke-linecap="round"/>')
    # arms (behind glass)
    A = {'wave':  [('M96 262 Q56 300 70 350', (70, 356)), ('M364 248 Q410 214 410 150', (410, 142))],
         'point': [('M96 262 Q56 300 70 350', (70, 356)), ('M364 256 Q412 250 440 236', (442, 234))],
         'cheer': [('M96 248 Q48 210 52 148', (52, 140)), ('M364 248 Q412 210 408 148', (408, 140))],
         'think': [('M96 262 Q56 300 70 350', (70, 356)), ('M364 262 Q404 330 292 326', (284, 324))],
         'rest':  [('M96 266 Q58 306 74 352', (74, 358)), ('M364 266 Q402 306 386 352', (386, 358))],
         'present': [('M96 256 Q44 236 26 196', (24, 188)), ('M364 262 Q404 300 390 350', (390, 356))]}[pose]
    for p, (hx, hy) in A:
        d.append(f'<path d="{p}" fill="none" stroke="{arm}" stroke-width="16" stroke-linecap="round"/>')
    # base
    d.append('<rect x="166" y="372" width="128" height="28" rx="14" fill="url(#m)"/>')
    d.append('<rect x="174" y="394" width="112" height="72" rx="18" fill="url(#m)"/>')
    for y in (409, 427, 445):
        d.append(f'<rect x="170" y="{y}" width="120" height="8" rx="4" fill="#6F7B90" opacity="0.45"/>')
    d.append('<path d="M198 464 L262 464 Q264 488 246 496 L214 496 Q196 488 198 464 Z" fill="#46506A"/>')
    # glass
    d.append(f'<path d="M168 384 C168 338 90 300 90 210 A140 140 0 1 1 370 210 C370 300 292 338 292 384 Z" fill="url(#g)"/>')
    d.append('<ellipse cx="166" cy="140" rx="24" ry="44" transform="rotate(32 166 140)" fill="#FFFFFF" opacity="0.75"/>')
    d.append('<circle cx="146" cy="206" r="9" fill="#FFFFFF" opacity="0.6"/>')
    # hands on top of glass edges
    for p, (hx, hy) in A:
        d.append(f'<circle cx="{hx}" cy="{hy}" r="19" fill="{hand}"/><circle cx="{hx}" cy="{hy}" r="19" fill="url(#hand)"/>')
    # face
    ex, ey = 192, 218; ex2 = 268
    if expr == 'sleep':
        for x in (ex, ex2):
            d.append(f'<path d="M{x-22} {ey} Q{x} {ey+20} {x+22} {ey}" fill="none" stroke="{ink}" stroke-width="7" stroke-linecap="round"/>')
        d.append(f'<ellipse cx="{cx}" cy="282" rx="12" ry="9" fill="#7A1E3A" opacity="0.85"/>')
        d.append(f'<text x="330" y="118" font-family="Arial" font-weight="700" font-size="44" fill="#7C8CA8">Z</text><text x="362" y="84" font-family="Arial" font-weight="700" font-size="30" fill="#9AA8C0">z</text>')
    else:
        look = {'happy': (0, 4), 'think': (-6, -9), 'worried': (0, 2), 'wow': (0, 0)}[expr]
        for x in (ex, ex2):
            d.append(f'<ellipse cx="{x}" cy="{ey}" rx="25" ry="31" fill="#FFFFFF"/>')
            d.append(f'<ellipse cx="{x+look[0]}" cy="{ey+look[1]}" rx="16" ry="20" fill="{ink}"/>')
            d.append(f'<circle cx="{x+look[0]-6}" cy="{ey+look[1]-8}" r="6" fill="#FFFFFF"/><circle cx="{x+look[0]+6}" cy="{ey+look[1]+7}" r="3" fill="#FFFFFF"/>')
        if expr == 'worried':
            d.append(f'<path d="M{ex-24} {ey-40} Q{ex} {ey-48} {ex+18} {ey-34}" fill="none" stroke="{brow}" stroke-width="7" stroke-linecap="round"/>')
            d.append(f'<path d="M{ex2-18} {ey-34} Q{ex2} {ey-48} {ex2+24} {ey-40}" fill="none" stroke="{brow}" stroke-width="7" stroke-linecap="round"/>')
            d.append(f'<path d="M200 288 Q215 276 230 288 Q245 300 260 288" fill="none" stroke="#7A1E3A" stroke-width="7" stroke-linecap="round"/>')
        elif expr == 'think':
            d.append(f'<path d="M{ex-22} {ey-44} Q{ex} {ey-54} {ex+20} {ey-46}" fill="none" stroke="{brow}" stroke-width="7" stroke-linecap="round"/>')
            d.append(f'<path d="M{ex2-20} {ey-40} Q{ex2} {ey-44} {ex2+22} {ey-38}" fill="none" stroke="{brow}" stroke-width="7" stroke-linecap="round"/>')
            d.append(f'<path d="M210 290 Q232 282 254 292" fill="none" stroke="#7A1E3A" stroke-width="7" stroke-linecap="round"/>')
        elif expr == 'wow':
            for x in (ex, ex2):
                d.append(f'<path d="M{x-20} {ey-44} Q{x} {ey-56} {x+20} {ey-44}" fill="none" stroke="{brow}" stroke-width="7" stroke-linecap="round"/>')
            d.append(f'<ellipse cx="{cx}" cy="290" rx="18" ry="22" fill="#7A1E3A"/><ellipse cx="{cx}" cy="300" rx="11" ry="7" fill="#FF7A93"/>')
        else:  # happy
            for x in (ex, ex2):
                d.append(f'<path d="M{x-20} {ey-44} Q{x} {ey-54} {x+20} {ey-44}" fill="none" stroke="{brow}" stroke-width="7" stroke-linecap="round"/>')
            d.append('<clipPath id="mc"><path d="M196 266 C204 312 256 312 264 266 C240 276 220 276 196 266 Z"/></clipPath>')
            d.append('<path d="M196 266 C204 312 256 312 264 266 C240 276 220 276 196 266 Z" fill="#7A1E3A"/>')
            d.append(f'<ellipse cx="{cx}" cy="302" rx="20" ry="11" fill="#FF7A93" clip-path="url(#mc)"/>')
        d.append(f'<ellipse cx="158" cy="268" rx="20" ry="12" fill="#FF8FA3" opacity="0.55"/><ellipse cx="302" cy="268" rx="20" ry="12" fill="#FF8FA3" opacity="0.55"/>')
    if hat:
        d.append('<path d="M150 118 C152 30 308 30 310 118 Z" fill="url(#hat)"/>')
        d.append('<rect x="218" y="34" width="24" height="80" rx="11" fill="#FFE08A" opacity="0.9"/>')
        d.append('<rect x="124" y="106" width="212" height="24" rx="12" fill="#F08C00"/>')
    d.append('</svg>')
    return ''.join(d)
