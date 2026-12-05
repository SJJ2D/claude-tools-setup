# -*- coding: utf-8 -*-
"""Builds the 10-minute presentation as an animated HTML deck (1920x1080 slides) with speaker notes."""
import sys, json
sys.path.insert(0, '/home/user/work/tchl418'); sys.path.insert(0, '/home/user/work/tchl418/deck')
from icons import *
import script
NOTES = dict(script.SLIDES)
GAME = 'https://sjj2d.github.io/claude-tools-setup/nutrition-g2/'

CSS = r"""
@font-face{font-family:Lalezar;src:url(fonts/Lalezar-Regular.ttf)}
@font-face{font-family:Almarai;src:url(fonts/Almarai-Regular.ttf);font-weight:400}
@font-face{font-family:Almarai;src:url(fonts/Almarai-Bold.ttf);font-weight:700}
@font-face{font-family:Almarai;src:url(fonts/Almarai-ExtraBold.ttf);font-weight:800}
@font-face{font-family:ReemKufi;src:url(fonts/ReemKufiwght.ttf)}
:root{--g:#2e9e5b;--r:#e8553d;--y:#f5b82e;--b:#3a8fd8;--p:#7b4fa0;--o:#f08a24;--ink:#1d2b24;--cream:#fff8ec}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:100%;height:100%;background:#16201b;overflow:hidden;font-family:Almarai,sans-serif;color:var(--ink)}
#stage{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform-origin:center;}
.slide{position:absolute;inset:0;background:var(--cream);direction:rtl;overflow:hidden;opacity:0;pointer-events:none;transition:opacity .5s}
.slide.on{opacity:1;pointer-events:auto}
.slide .grain{position:absolute;inset:0;opacity:.35;background-image:radial-gradient(#e9dcc2 1px,transparent 1.4px);background-size:22px 22px}
.blob{position:absolute;border-radius:50%;filter:blur(2px);opacity:.9}
.tag{position:absolute;top:44px;right:70px;font:700 22px Almarai;color:#8a7a5c;letter-spacing:1px}
.num{position:absolute;top:36px;left:70px;width:58px;height:58px;border-radius:50%;background:var(--ink);color:#fff;font:800 24px Almarai;display:flex;align-items:center;justify-content:center}
h1{font-family:Lalezar;font-weight:400;font-size:92px;line-height:1.15;color:var(--ink)}
h2{font-family:Lalezar;font-weight:400;font-size:74px;line-height:1.15}
.kick{display:inline-block;font:800 26px Almarai;padding:8px 26px;border-radius:999px;background:var(--ink);color:#fff;margin-bottom:22px}
.lead{font:400 34px/1.6 Almarai;color:#3c4a42}
.card{background:#fff;border-radius:34px;box-shadow:0 18px 0 rgba(29,43,36,.08),0 30px 60px rgba(29,43,36,.10);padding:34px 38px}
.chip{display:inline-flex;align-items:center;gap:12px;background:#fff;border-radius:999px;padding:12px 26px;font:700 26px Almarai;box-shadow:0 8px 0 rgba(0,0,0,.06)}
.big{font-family:Lalezar;font-size:150px;line-height:1}
.svg{position:absolute}
.a{opacity:0;transform:translateY(40px)}
.slide.on .a{animation:up .8s cubic-bezier(.2,.8,.2,1) forwards}
.slide.on .a.pop{animation:pop .7s cubic-bezier(.3,1.6,.4,1) forwards}
.slide.on .a.left{animation:fromleft .8s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes up{to{opacity:1;transform:none}}
@keyframes pop{0%{opacity:0;transform:scale(.6)}100%{opacity:1;transform:none}}
@keyframes fromleft{0%{opacity:0;transform:translateX(-80px)}100%{opacity:1;transform:none}}
.d1{animation-delay:.15s!important}.d2{animation-delay:.35s!important}.d3{animation-delay:.55s!important}.d4{animation-delay:.75s!important}.d5{animation-delay:.95s!important}.d6{animation-delay:1.15s!important}.d7{animation-delay:1.35s!important}.d8{animation-delay:1.55s!important}.d9{animation-delay:1.75s!important}.d10{animation-delay:1.95s!important}
.slide.on .float{animation:float 5s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-14px)}}
.foot{position:absolute;bottom:34px;right:70px;left:70px;display:flex;justify-content:space-between;font:400 19px Almarai;color:#9a8b6c}
#notes{position:fixed;bottom:0;left:0;right:0;max-height:36vh;overflow:auto;background:rgba(10,16,13,.94);color:#eaf2ec;font:400 20px/1.7 Almarai;direction:rtl;padding:18px 30px;display:none;z-index:9}
#notes b{color:#f5b82e}
#hud{position:fixed;bottom:14px;left:18px;color:#8fa596;font:12px monospace;z-index:10}
.print .slide{position:relative;opacity:1;page-break-after:always}
"""

CHROME_DEFAULT = '<div class="grain"></div><div class="tag">TCHL418 · الصحة والسلامة والتغذية للأطفال</div>'


def slide(key, n, inner, bg=''):
    return f'<section class="slide" data-key="{key}" data-n="{n}" style="{bg}">{CHROME_DEFAULT}<div class="num">{n}</div>{inner}<div class="foot"><span>صحني الملوّن: رحلة أبطال الغذاء الصحي</span><span>سجاد مهدي عبدالله الصياد</span></div></section>'


def svgbox(x, y, w, h, inner, cls='', vb=None):
    vb = vb or f'0 0 {w} {h}'
    return f'<svg class="svg {cls}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px" viewBox="{vb}">{inner}</svg>'


S = []
# 1 TITLE
foods = [apple(0, 0, 1.3), banana(0, 0, 1.2), carrot(0, 0, 1.2), broccoli(0, 0, 1.3), dates(0, 0, 1.4), bread(0, 0, 1.1), milk(0, 0, 1.1), fish(0, 0, 1.2), egg(0, 0, 1.1), grapes(0, 0, 1.3), water(0, 0, 1.0), cheese(0, 0, 1.0)]
ring = ''
import math
for i, f in enumerate(foods):
    a = math.radians(i * 30 - 90)
    ring += f'<g transform="translate({330 + 285 * math.cos(a):.0f} {330 + 285 * math.sin(a):.0f})">{f}</g>'
S.append(slide('title', 1,
               '<div class="blob" style="width:900px;height:900px;left:-160px;top:120px;background:#ffe7b3"></div>'
               f'{svgbox(60, 190, 660, 660, ring + plate(330, 330, 1.9), "a pop d2")}'
               '<div style="position:absolute;right:110px;top:220px;width:1000px">'
               '<div class="kick a d1">الخطة المحددة الفردية · جانب التغذية الصحية</div>'
               '<h1 class="a d2" style="font-size:150px;line-height:1.05;color:var(--g)">صحني الملوّن</h1>'
               '<h1 class="a d3" style="font-size:78px;color:var(--ink);margin-top:6px">رحلة أبطال الغذاء الصحي</h1>'
               '<p class="lead a d4" style="margin-top:28px">خطة لتعزيز التغذية الصحية لدى تلاميذ <b>الصف الثاني الابتدائي</b> (7–8 سنوات)</p>'
               '<div class="a d5" style="margin-top:44px;display:flex;gap:16px;flex-wrap:wrap">'
               '<span class="chip">🎓 سجاد مهدي عبدالله الصياد · 202102571</span><span class="chip">TCHL418 · المشروع 4 (ب، ج)</span></div></div>'))

# 2 HOOK: sugar tower
tower = ''.join('<g class="cubeA" style="animation-delay:%.2fs">%s</g>' % (1.2 + i * .22, cube(120, 760 - i * 62, 2.1)) for i in range(9))
S.append(slide('hook', 2,
               '<div class="blob" style="width:700px;height:700px;left:-120px;top:240px;background:#ffd9d1"></div>'
               f'{svgbox(60, 150, 440, 760, soda(220, 400, 4.6), "a left d1")}'
               f'{svgbox(470, 120, 240, 820, tower)}'
               '<div style="position:absolute;right:120px;top:200px;width:980px">'
               '<div class="kick a d1" style="background:var(--r)">سؤال قبل أن نبدأ</div>'
               '<h2 class="a d2">كم مكعب سكر في علبة مشروب غازي واحدة؟</h2>'
               '<div class="a pop d6" style="display:flex;align-items:baseline;gap:22px;margin-top:30px"><span class="big" style="color:var(--r)">≈ 9</span><span style="font:800 46px Almarai">مكعبات</span></div>'
               '<p class="lead a d7" style="margin-top:10px">35 غرامًا تقريبًا ÷ 4 غرامات لكل مكعب</p>'
               '<div class="card a d8" style="margin-top:40px;font:400 28px/1.6 Almarai"><b style="color:var(--r)">منظمة الصحة العالمية:</b> السكريات الحرة أقل من 10% من الطاقة اليومية، والأفضل أقل من 5% <span style="color:#9a8b6c;font-size:22px">(WHO, 2015)</span></div></div>'
               '<style>.slide.on .cubeA{opacity:0;animation:drop .5s cubic-bezier(.3,1.4,.5,1) forwards}@keyframes drop{0%{opacity:0;transform:translateY(-120px)}100%{opacity:1;transform:none}}</style>'))

# 3 OVERVIEW + journey
stops = [('1', 'الصحن الملوّن', 'نصنّف', G, plate(0, 0, .42, False)), ('2', 'محقق السكر', 'نحسب', R, magnifier(0, 0, 1.2)),
         ('3', 'مطبخ الأبطال', 'نحضّر بأمان', O, chefhat(0, 0, 1.3)), ('4', 'صندوق الغداء', 'نصمّم', B, lunchbox(0, 0, .75)), ('★', 'تحدي الأسرة', 'أسبوعان', P, passport(0, 0, 1.1))]
jr = '<path d="M1660 200 C1400 60 1200 340 940 200 S480 60 260 200" stroke="#d8c7a4" stroke-width="10" stroke-dasharray="4 22" stroke-linecap="round" fill="none"/>'
for i, (n, t, v, c, ic) in enumerate(stops):
    x = 1660 - i * 350
    jr += (f'<g class="a pop d{i + 4}"><circle cx="{x}" cy="200" r="104" fill="#fff"/><circle cx="{x}" cy="200" r="104" fill="none" stroke="{c}" stroke-width="10"/>'
           f'<g transform="translate({x} 196)">{ic}</g><circle cx="{x + 74}" cy="122" r="30" fill="{c}"/><text x="{x + 74}" y="134" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="30" fill="#fff">{n}</text>'
           f'<text x="{x}" y="356" text-anchor="middle" font-family="Lalezar" font-size="46" fill="{c}">{t}</text><text x="{x}" y="400" text-anchor="middle" font-family="Almarai" font-size="28" fill="#6b5f48">{v}</text></g>')
S.append(slide('overview', 3,
               '<div style="position:absolute;right:110px;top:120px;left:110px">'
               '<div class="kick a d1">الخطة في لمحة</div><h2 class="a d2">أربع جلسات × 40 دقيقة + تحدٍّ أسري لأسبوعين</h2>'
               '<div class="a d3" style="display:flex;gap:18px;margin-top:26px;flex-wrap:wrap">'
               '<span class="chip">👧🏻 الصف الثاني (7–8 سنوات)</span><span class="chip">👥 صف من نحو 25 تلميذًا</span><span class="chip">🥗 الجانب: التغذية الصحية</span><span class="chip">🍽️ البطل: «صحّون»</span></div></div>'
               f'{svgbox(0, 470, 1920, 470, jr)}'))

# 4 OBJECTIVES
cols = [('معرفية', G, ['يصنّف الأطعمة إلى مجموعات الصحن الخمس (8 من 10)', 'يميّز «أطعمة كل يوم» من «أطعمة أحيانًا» (6 من 8)', 'يحسب السكر من الملصق ويبرّر اختيار الماء', 'يصمّم صندوق غداء متوازنًا']),
        ('مهارية', B, ['يغسل يديه بالخطوات الست لـ 20 ثانية', 'يحضّر سيخ فواكه بأدوات آمنة وقواعد المحطة']),
        ('سلوكية', O, ['يُحضر صندوقًا متوازنًا 3 أيام على الأقل أسبوعيًا']),
        ('وجدانية', P, ['يتذوّق طعامًا جديدًا بإرادته دون إجبار'])]
cards = ''
for i, (t, c, items) in enumerate(cols):
    li = ''.join(f'<li style="margin:0 0 14px">{x}</li>' for x in items)
    cards += (f'<div class="card a d{i + 3}" style="flex:{len(items) + 1.2};border-top:16px solid {c}">'
              f'<div style="font-family:Lalezar;font-size:54px;color:{c}">{t}</div><ul style="font:400 31px/1.55 Almarai;padding-right:30px;margin-top:10px">{li}</ul></div>')
S.append(slide('objectives', 4,
               '<div style="position:absolute;right:110px;left:110px;top:120px"><div class="kick a d1">ماذا سيتعلم الطفل؟</div>'
               '<h2 class="a d2">ثمانية أهداف في أربعة مجالات، لكل هدف أداة قياس ومعيار</h2>'
               f'<div style="display:flex;gap:28px;margin-top:44px;align-items:stretch">{cards}</div></div>'))


def session(key, n, num, title, color, art, steps, ev, quote):
    st = ''.join(f'<div class="a d{i + 3}" style="display:flex;gap:22px;align-items:flex-start;margin-bottom:22px"><div style="flex:none;width:62px;height:62px;border-radius:18px;background:{color};color:#fff;font:800 28px Almarai;display:flex;align-items:center;justify-content:center">{i + 1}</div>'
                 f'<div><div style="font:800 32px Almarai">{a}</div><div style="font:400 26px/1.5 Almarai;color:#55604f">{b}</div></div></div>' for i, (a, b) in enumerate(steps))
    return slide(key, n,
                 f'<div class="blob" style="width:820px;height:820px;left:-170px;top:180px;background:{color};opacity:.16"></div>'
                 f'{svgbox(60, 190, 740, 700, art, "a pop d2")}'
                 f'<div style="position:absolute;right:110px;top:110px;width:1020px"><div class="kick a d1" style="background:{color}">الجلسة {num} · 40 دقيقة</div>'
                 f'<h2 class="a d2" style="color:{color};font-size:86px">{title}</h2><div style="margin-top:30px">{st}</div>'
                 f'<div class="a d7" style="display:flex;gap:16px;margin-top:10px;flex-wrap:wrap"><span class="chip" style="background:{color};color:#fff">📏 {ev}</span><span class="chip" style="font-weight:400;font-size:22px">📚 {quote}</span></div></div>')


# 5 S1
art1 = ('<circle cx="370" cy="380" r="300" fill="#fff"/>' + plate(370, 380, 2.6) + apple(130, 130, 1.1) + broccoli(620, 140, 1.1) + bread(110, 620, 1.0) + milk(640, 610, 1.0) + fish(370, 690, 1.0)
        + '<rect x="190" y="30" width="360" height="110" rx="20" fill="#7b4fa0"/><text x="370" y="110" text-anchor="middle" font-family="Lalezar" font-size="46" fill="#fff">صندوق الغموض ؟</text>')
S.append(session('s1', 5, 1, 'الصحن الملوّن', G, art1,
                 [('صندوق الغموض', 'يلمس الطفل ثمرة ويخمّن اسمها، فيبدأ الفضول قبل الشرح.'), ('صحن أرضي بخمسة ألوان', 'تقف المجموعات عليه وتضع بطاقات الأطعمة وتبرّر.'),
                  ('«كل يوم» و«أحيانًا»', 'لا نصف أي طعام بأنه «سيئ»؛ نبني علاقة إيجابية بالأكل.')], 'الاختبار المصور القبلي + رصد التصنيف', 'التعلم الحسي الحركي (Dudley et al., 2015)'))
# 6 S2
art2 = (''.join(f'<g transform="translate({x} 250)">{f}</g><g transform="translate({x} 470)">{cup(0, 0, 1.7, n)}</g><text x="{x}" y="620" text-anchor="middle" font-family="Lalezar" font-size="44" fill="#1d2b24">{t}</text>'
                for x, f, n, t in [(620, water(0, 0, 1.5), 0, '0'), (440, milk(0, 0, 1.45, 'لبن'), 2, '≈ 2'), (260, juice(0, 0, 1.45), 5, '≈ 5'), (90, soda(0, 0, 1.4), 9, '≈ 9')])
        + magnifier(620, 80, 1.3))
S.append(session('s2', 6, 2, 'محقّق السكر', R, art2,
                 [('توقّع أولًا', 'يسجل كل طفل: أي مشروب فيه سكر أكثر؟'), ('اقرأ واقسم على 4', 'غرامات السكر على العبوة الحقيقية ÷ 4 = عدد المكعبات.'),
                  ('ابنِ البرج وقارن', 'ثم يزيّن قارورة «ماء البطل» ويكتب سبب اختياره.')], 'ورقة «محقق السكر» + اللعبة', 'سكر اللبن طبيعي ومعه الكالسيوم'))
# 7 S3
art3 = ('<rect x="60" y="80" width="620" height="620" rx="60" fill="#fff"/>' + hands(300, 330, 3.4) + chefhat(560, 190, 1.9)
        + ''.join(f'<g transform="translate({x} 560)"><path d="M-70 0 H70" stroke="#c9a46a" stroke-width="8" stroke-linecap="round"/>{f}</g>' for x, f in [(370, '')])
        + '<g transform="translate(370 560)">' + ''.join(f'<circle cx="{-60 + i * 30}" cy="0" r="16" fill="{c}"/>' for i, c in enumerate([R, Y, G, P, O])) + '</g>'
        + '<text x="370" y="650" text-anchor="middle" font-family="Lalezar" font-size="40" fill="#f08a24">سيخ الألوان</text>')
S.append(session('s3', 7, 3, 'مطبخ الأبطال الصغير', O, art3,
                 [('اليد المضيئة', 'مستحضر آمن يتوهّج تحت الضوء البنفسجي يكشف «الجراثيم الخفية».'), ('غسل اليدين: 6 خطوات × 20 ثانية', 'مع مؤقت رملي وملصق الخطوات عند المحطة.'),
                  ('سيخ ملوّن + «جربتها»', 'أدوات بلاستيكية وفواكه مقطعة مسبقًا، وتذوّق دون إجبار.')], 'قائمتا رصد + مقياس «جربتها»', 'التعرض المتكرر يزيد التقبّل (Cooke, 2007)'))
# 8 S4 (game screenshot placeholder image if exists)
S.append(slide('s4', 8,
               '<div class="blob" style="width:820px;height:820px;left:-170px;top:180px;background:#3a8fd8;opacity:.14"></div>'
               '<div class="a pop d2" style="position:absolute;left:90px;top:200px;width:760px;height:470px;border-radius:36px;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.25);background:#fff">'
               '<img src="img/game_lunchbox.png" style="width:100%;height:100%;object-fit:cover;object-position:top" onerror="this.style.display=\'none\'"></div>'
               f'<div class="a d6" style="position:absolute;left:600px;top:620px;background:#fff;border-radius:24px;padding:14px;box-shadow:0 12px 30px rgba(0,0,0,.15)"><img src="img/qr_game.png" style="width:190px;height:190px;display:block"><div style="font:700 18px Almarai;text-align:center;margin-top:6px">امسح وجرّب اللعبة</div></div>'
               '<div style="position:absolute;right:110px;top:110px;width:980px"><div class="kick a d1" style="background:var(--b)">الجلسة 4 · 40 دقيقة + أسبوعان</div>'
               '<h2 class="a d2" style="color:var(--b);font-size:86px">صندوق الغداء البطل</h2>'
               + ''.join(f'<div class="a d{i + 3}" style="display:flex;gap:22px;align-items:flex-start;margin:26px 0 0"><div style="flex:none;width:62px;height:62px;border-radius:18px;background:var(--b);color:#fff;font:800 28px Almarai;display:flex;align-items:center;justify-content:center">{i + 1}</div><div><div style="font:800 32px Almarai">{a}</div><div style="font:400 26px/1.5 Almarai;color:#55604f">{b}</div></div></div>'
                         for i, (a, b) in enumerate([('لعبة «صحّون» الرقمية', 'من تصميمي: الصحن، ومحقق السكر، وصندوق الغداء، مع رسائل سلامة.'), ('جواز السفر الغذائي', 'ختم لكل يوم يأتي فيه الطفل بصندوق متوازن.'), ('رسالة الأسرة', 'أفكار محلية قليلة التكلفة: خبز أسمر وجبن وخيار، تمر ولبن.'), ('مهرجان الصحن الملوّن', 'بمشاركة الممرضة المدرسية ومشرف المقصف.')])) +
               '</div>'))
# 9 SAFETY: classroom plan
plan = ('<rect x="20" y="20" width="700" height="560" rx="30" fill="#fff" stroke="#d8c7a4" stroke-width="6"/>'
        + ''.join(f'<g transform="translate({x} {y})"><rect x="-70" y="-46" width="140" height="92" rx="18" fill="{c}" opacity=".9"/><text x="0" y="10" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="24" fill="#fff">محطة {i}</text>'
                  + ''.join(f'<circle cx="{dx}" cy="{dy}" r="13" fill="#ffe2b8" stroke="#fff" stroke-width="3"/>' for dx, dy in [(-80, -30), (80, -30), (-80, 30), (80, 30)]) + '</g>'
                  for i, (x, y, c) in enumerate([(170, 140, G), (370, 140, R), (570, 140, O), (270, 330, B), (470, 330, P)], 1))
        + '<rect x="600" y="440" width="110" height="130" rx="14" fill="#cfe9fb"/><text x="655" y="512" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="20" fill="#1d5f93">غسل اليدين</text>'
        + firstaid(110, 500, 1.2) + '<text x="110" y="560" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="18" fill="#e8553d">إسعافات</text>'
        + '<path d="M300 470 H560" stroke="#2e9e5b" stroke-width="8" stroke-dasharray="14 10" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#2e9e5b"/></marker></defs>'
        + '<text x="430" y="455" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="20" fill="#2e9e5b">ممر الطوارئ (1 م)</text><rect x="700" y="470" width="20" height="90" fill="#2e9e5b"/><text x="690" y="440" text-anchor="end" font-family="Almarai" font-size="18" fill="#2e9e5b">الباب</text>')
chips = [('📝', 'نموذج حساسية وموافقة قبل أسبوع'), ('🥜', 'بلا مكسرات · حلال · طازج وبارد'), ('🧼', 'غسل 20 ثانية · مفرش لكل محطة'), ('🔪', 'أدوات بلاستيكية فقط · بلا حرارة'),
         ('🍇', 'العنب يُقطع أرباعًا طوليًا · الأكل جلوسًا'), ('💚', 'لا إجبار · لا تعليق على الوزن · لا مقارنة')]
S.append(slide('safety', 9,
               f'{svgbox(80, 230, 740, 600, plan, "a pop d2")}'
               '<div style="position:absolute;right:110px;top:110px;width:960px"><div class="kick a d1" style="background:var(--g)">السلامة وتصميم البيئة</div>'
               '<h2 class="a d2">السلامة تُصمَّم قبل النشاط، لا بعده</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:40px">'
               + ''.join(f'<div class="card a d{i + 3}" style="padding:24px 28px;font:700 27px/1.45 Almarai;display:flex;gap:16px;align-items:center"><span style="font-size:42px">{e}</span><span>{t}</span></div>' for i, (e, t) in enumerate(chips))
               + '</div><p class="a d9" style="font:400 22px Almarai;color:#9a8b6c;margin-top:22px">العنب من أشهر أسباب الاختناق عند الأطفال (Lumsden &amp; Cooper, 2017)</p></div>'))
# 10 SUPPORT
sup = [('🩺', 'حساسية غذائية', 'بديل آمن، وقائمة سرية، ومكان معروف للدواء، وتنسيق مع الممرضة.', R),
       ('🥕', 'طفل انتقائي الأكل', 'تذوّق صغير متدرج، وقدوة الأقران، وتشجيع بلا ضغط ولا حلوى مكافأة.', O),
       ('🏠', 'أسرة محدودة الدخل', 'أفكار صناديق بسيطة من مطبخ البيت، ولا مقارنة بين الصناديق.', B),
       ('💬', 'جوع متكرر أو تعب ملحوظ', 'رصد في سجل الملاحظة، وإحالة سرية للمرشد والممرضة، وتواصل محترم مع الأسرة.', P)]
S.append(slide('support', 10,
               '<div style="position:absolute;right:110px;left:110px;top:120px"><div class="kick a d1">لا أحد يُترك خلف الصحن</div>'
               '<h2 class="a d2">دعم الطلبة المتأثرين جسديًا ونفسيًا</h2><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:50px">'
               + ''.join(f'<div class="card a d{i + 3}" style="border-bottom:16px solid {c};min-height:440px"><div style="font-size:84px">{e}</div><div style="font-family:Lalezar;font-size:46px;color:{c};margin:10px 0">{t}</div><div style="font:400 27px/1.6 Almarai">{d}</div></div>' for i, (e, t, d, c) in enumerate(sup))
               + '</div><p class="a d8 lead" style="margin-top:34px;font-size:28px">المسار: <b>رصد</b> ← <b>دعم داخل الصف</b> ← <b>إحالة سرية</b> ← <b>تواصل مع الأسرة</b> ← <b>متابعة</b></p></div>'))
# 11 ASSESS + RESULTS
tools = ['🖼️ اختبار مصور قبلي وبعدي', '✅ قائمتا رصد', '🔍 ورقة محقق السكر', '🎮 تقرير اللعبة', '🍱 سلم تقدير الصندوق', '🛂 جواز السفر', '😋 مقياس «جربتها»', '👨‍👩‍👧 بطاقة الأسرة']
nums = [('80%', 'يصنّفون الأطعمة صحيحًا', G), ('70%', 'صندوق متوازن 3 أيام أسبوعيًا', B), ('20 ث', 'غسل اليدين قبل الأكل دون تذكير', O)]
S.append(slide('assess', 11,
               '<div style="position:absolute;right:110px;left:110px;top:110px"><div class="kick a d1">كيف نعرف أن الخطة نجحت؟</div><h2 class="a d2">التقييم والمتابعة والنتائج المتوقعة</h2>'
               '<div style="display:flex;flex-wrap:wrap;gap:16px;margin-top:34px">' + ''.join(f'<span class="chip a d{3 + i // 3}" style="font-size:25px">{t}</span>' for i, t in enumerate(tools)) + '</div>'
               '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:30px;margin-top:56px">'
               + ''.join(f'<div class="card a pop d{6 + i}" style="text-align:center;padding:40px"><div class="big" style="color:{c}">{n}</div><div style="font:800 30px Almarai;margin-top:8px">{t}</div></div>' for i, (n, t, c) in enumerate(nums))
               + '</div><p class="a d9" style="font:400 22px Almarai;color:#9a8b6c;margin-top:20px">النسب نتائج متوقعة (أهداف أداء) تقاس بالاختبار البعدي وجواز السفر وقوائم الرصد، وليست نتائج تطبيق فعلي.</p></div>'))
# 12 REFLECTION 1: five roles
roles = [('القدوة', 'يأكل أمامهم ما يدعوهم إليه', G, heart(0, 0, 1.1, G)), ('مصمّم البيئة', 'الترتيب يصنع السلوك قبل الكلام', B, lunchbox(0, 0, .6)),
         ('حارس السلامة', 'الجسدية والنفسية معًا', R, shield(0, 0, 1.0, R)), ('شريك الأسرة', 'العادة تُبنى في البيت', P, house(0, 0, 1.0)), ('المدافع', 'عن مقصف وبيئة مدرسية صحية', O, star(0, 0, 1.2, O))]
rs = ''
for i, (t, d, c, ic) in enumerate(roles):
    a = math.radians(-90 + i * 72); x, y = 450 + 300 * math.cos(a), 410 + 300 * math.sin(a)
    rs += (f'<g class="a pop d{i + 3}"><circle cx="{x:.0f}" cy="{y:.0f}" r="92" fill="#fff" stroke="{c}" stroke-width="9"/><g transform="translate({x:.0f} {y - 14:.0f})">{ic}</g>'
           f'<text x="{x:.0f}" y="{y + 52:.0f}" text-anchor="middle" font-family="Lalezar" font-size="32" fill="{c}">{t}</text></g>')
rs = mascot(450, 400, .85) + rs
S.append(slide('reflect1', 12,
               f'{svgbox(40, 150, 900, 840, rs)}'
               '<div style="position:absolute;right:110px;top:140px;width:900px"><div class="kick a d1" style="background:var(--p)">تأملي المهني (1)</div>'
               '<h2 class="a d2">المعلم ليس ناقل معلومة… له خمسة أدوار</h2>'
               + ''.join(f'<div class="a d{i + 3}" style="margin-top:22px;font:400 30px/1.5 Almarai"><b style="color:{c};font-family:Lalezar;font-size:40px">{t}:</b> {d}</div>' for i, (t, d, c, _) in enumerate(roles))
               + '</div>'))
# 13 REFLECTION 2
gib = [('ما الذي تحدّاني؟', 'نشاط جذاب دون فخ «الحلوى مكافأة» ودون تخويف الطفل من الطعام.', R),
       ('ماذا تعلّمت؟', 'السلامة تُصمَّم قبل النشاط، والطفل يتعلّم بالتجربة أكثر من التحذير.', G),
       ('ماذا سأفعل في الميدان؟', 'نموذج الحساسية أول كل عام، وغسل اليدين روتين يومي، والأسرة شريك من الأسبوع الأول.', B)]
S.append(slide('reflect2', 13,
               '<div style="position:absolute;right:110px;left:110px;top:120px"><div class="kick a d1" style="background:var(--p)">تأملي المهني (2)</div><h2 class="a d2">من التصميم إلى الميدان</h2>'
               '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:34px;margin-top:56px">'
               + ''.join(f'<div class="card a d{3 + i * 2}" style="min-height:520px;position:relative;padding-top:120px"><div style="position:absolute;top:-44px;right:38px;width:120px;height:120px;border-radius:50%;background:{c};color:#fff;font-family:Lalezar;font-size:64px;display:flex;align-items:center;justify-content:center">{i + 1}</div>'
                         f'<div style="font-family:Lalezar;font-size:52px;color:{c}">{t}</div><p style="font:400 32px/1.6 Almarai;margin-top:18px">{d}</p></div>' for i, (t, d, c) in enumerate(gib))
               + '</div></div>'))
# 14 CLOSE + refs
refs = ['Birch, L. L. (1999). Development of food preferences. <i>Annual Review of Nutrition, 19</i>, 41–62.', 'Cooke, L. (2007). The importance of exposure for healthy eating in childhood. <i>J. Hum. Nutr. Diet., 20</i>(4), 294–301.',
        'Dudley, D. A., et al. (2015). Teaching approaches… healthy eating in primary school children. <i>IJBNPA, 12</i>, Article 28.', 'Horne, P. J., et al. (2004). Increasing children\'s fruit and vegetable consumption. <i>EJCN, 58</i>(12), 1649–1660.',
        'Lumsden, A. J., &amp; Cooper, J. G. (2017). The choking hazard of grapes. <i>Arch. Dis. Child., 102</i>(5), 473–474.', 'Marotz, L. R. (2020). <i>Health, safety, and nutrition for the young child</i> (10th ed.). Cengage.',
        'Wardle, J., et al. (2003). Modifying children\'s food preferences. <i>EJCN, 57</i>(2), 341–348.', 'World Health Organization. (2015). <i>Guideline: Sugars intake for adults and children</i>.']
S.append(slide('close', 14,
               '<div class="blob" style="width:1300px;height:1300px;left:310px;top:-300px;background:#e9f6ee"></div>'
               f'{svgbox(760, 90, 400, 420, mascot(200, 200, 1.0), "a pop d1 float")}'
               '<h1 class="a d2" style="position:absolute;width:100%;text-align:center;top:520px;font-size:110px;color:var(--g)">صحن ملوّن اليوم… طفل بطل غدًا</h1>'
               '<p class="a d3 lead" style="position:absolute;width:100%;text-align:center;top:680px">شكرًا لحسن استماعكم · أسعد بأسئلتكم</p>'
               '<div class="a d4" dir="ltr" style="position:absolute;left:110px;right:110px;bottom:84px;columns:2;column-gap:60px;font:400 17px/1.5 Almarai;color:#7d715a;text-align:left">'
               + ''.join(f'<p style="margin:0 0 4px">{r}</p>' for r in refs) + '</div>'))

notes_js = json.dumps({k: v for k, v in NOTES.items()}, ensure_ascii=False)
JS = r"""
const slides=[...document.querySelectorAll('.slide')];let i=0;const stage=document.getElementById('stage');const notes=document.getElementById('notes');const N=%NOTES%;
function fit(){const s=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`translate(-50%,-50%) scale(${s})`}
function show(k){i=Math.max(0,Math.min(slides.length-1,k));slides.forEach((s,j)=>{s.classList.toggle('on',j===i);if(j===i){s.querySelectorAll('.a,.cubeA').forEach(e=>{e.style.animation='none';e.offsetHeight;e.style.animation=''})}});
 notes.innerHTML='<b>الشريحة '+(i+1)+' من '+slides.length+'</b> · '+(N[slides[i].dataset.key]||'');document.getElementById('hud').textContent=(i+1)+'/'+slides.length;location.hash=i+1}
addEventListener('keydown',e=>{if(['ArrowLeft','PageDown',' ','Enter'].includes(e.key))show(i+1);else if(['ArrowRight','PageUp','Backspace'].includes(e.key))show(i-1);else if(e.key==='n'||e.key==='N')notes.style.display=notes.style.display==='block'?'none':'block';else if(e.key==='f'||e.key==='F')document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();else if(e.key==='Home')show(0);else if(e.key==='End')show(slides.length-1)});
addEventListener('click',e=>{if(e.target.closest('#notes'))return;show(e.clientX<innerWidth/2?i+1:i-1)});
addEventListener('resize',fit);fit();show((parseInt(location.hash.slice(1))||1)-1);
""".replace('%NOTES%', notes_js)

html = (f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>صحني الملوّن: عرض الخطة</title><style>{CSS}</style></head>'
        f'<body><div id="stage">{"".join(S)}</div><div id="notes"></div><div id="hud"></div><script>{JS}</script></body></html>')
open('/home/user/work/tchl418/deck/index.html', 'w', encoding='utf-8').write(html)
print('slides', len(S))
