# -*- coding: utf-8 -*-
"""Souq al-Freej presentation, 17 animated slides (1920x1080), souq visual identity, explanatory slides + speaker notes."""
import sys, json, math
sys.path.insert(0, '/home/user/work/tchl418v2')
import script
NOTES = {s[0]: s[3] for s in script.SLIDES}
GAME = 'https://sjj2d.github.io/claude-tools-setup/breakfast-market/'

TEAL, INK, PAPER = '#0E5E6F', '#13262B', '#FBF6EE'
SAF, POM, GRN, SKY, VIO = '#F2A93B', '#D9483B', '#3FA35B', '#3BA7D9', '#8E7CC3'
PART = {'طاقة': SAF, 'بناء': POM, 'وقاية': GRN, 'ماء': SKY, 'أحيانًا': VIO}


def F(k, s=110, extra=''):
    """food sticker placeholder, filled client-side from the game's art module"""
    return f'<span class="fd" data-k="{k}" style="width:{s}px;height:{s}px;{extra}"></span>'


def awning(w=1920, h=120, n=16, c1=TEAL, c2='#FFFFFF', y=0):
    sw = w / n
    stripes = ''.join(f'<rect x="{i * sw:.1f}" y="0" width="{sw:.1f}" height="{h - 30}" fill="{c1 if i % 2 == 0 else c2}"/>' for i in range(n))
    sc = ''.join(f'<path d="M{i * sw:.1f} {h - 31} a{sw / 2:.1f} {32} 0 0 0 {sw:.1f} 0z" fill="{c1 if i % 2 == 0 else c2}"/>' for i in range(n))
    return (f'<svg class="awning" viewBox="0 0 {w} {h}" style="position:absolute;left:0;top:{y}px;width:{w}px;height:{h}px;filter:drop-shadow(0 10px 12px rgba(19,38,43,.18))">'
            f'<rect width="{w}" height="14" fill="{INK}"/>{stripes}{sc}</svg>')


def tag(text, color=TEAL, cls=''):
    return f'<span class="ptag {cls}" style="--c:{color}">{text}</span>'


def battery(pct, color, w=170, h=300, cls=''):
    fill = h - 40
    lvl = fill * pct / 100
    return (f'<svg class="{cls}" viewBox="0 0 {w} {h + 30}" style="width:{w}px;height:{h + 30}px;overflow:visible">'
            f'<rect x="{w / 2 - 28}" y="0" width="56" height="26" rx="8" fill="{INK}"/>'
            f'<rect x="8" y="22" width="{w - 16}" height="{h}" rx="30" fill="#fff" stroke="{INK}" stroke-width="10"/>'
            f'<rect class="lvl" x="26" y="{22 + 20 + fill - lvl:.0f}" width="{w - 52}" height="{lvl:.0f}" rx="16" fill="{color}" style="--h:{lvl:.0f}px"/>'
            '</svg>')


CSS = r"""
@font-face{font-family:Marhey;src:url(fonts/Marhey-Bold.ttf);font-weight:700}
@font-face{font-family:Marhey;src:url(fonts/Marhey-Regular.ttf);font-weight:400}
@font-face{font-family:Plex;src:url(fonts/PlexArabic-Regular.ttf);font-weight:400}
@font-face{font-family:Plex;src:url(fonts/PlexArabic-SemiBold.ttf);font-weight:600}
@font-face{font-family:Plex;src:url(fonts/PlexArabic-Bold.ttf);font-weight:700}
:root{--teal:#0E5E6F;--ink:#13262B;--paper:#FBF6EE;--saf:#F2A93B;--pom:#D9483B;--grn:#3FA35B;--sky:#3BA7D9;--vio:#8E7CC3}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:100%;height:100%;background:#0b1d21;overflow:hidden;font-family:Plex,sans-serif;color:var(--ink)}
#stage{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform-origin:center}
.slide{position:absolute;inset:0;background:var(--paper);direction:rtl;overflow:hidden;opacity:0;pointer-events:none;transition:opacity .45s}
.slide.on{opacity:1;pointer-events:auto}
.slide::before{content:"";position:absolute;inset:0;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .35 0 0 0 0 .2 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E");pointer-events:none}
.slide.dark{background:var(--teal);color:#fff}
.chrome{position:absolute;top:34px;left:70px;right:70px;display:flex;justify-content:space-between;align-items:center;z-index:5;font:600 21px Plex;color:#8b7d63}
.dark .chrome{color:#a9d3d8}
.num{position:relative;background:var(--ink);color:#fff;font:700 26px Marhey;padding:6px 26px 8px 40px;border-radius:10px 26px 26px 10px}
.num::after{content:"";position:absolute;left:12px;top:50%;width:12px;height:12px;margin-top:-6px;border-radius:50%;background:var(--paper)}
.dark .num{background:var(--saf);color:var(--ink)}
.ptag{position:relative;display:inline-block;background:var(--c);color:#fff;font:700 27px Marhey;padding:8px 30px 12px 46px;border-radius:10px 30px 30px 10px;white-space:nowrap}
.ptag::after{content:"";position:absolute;left:14px;top:50%;width:13px;height:13px;margin-top:-6.5px;border-radius:50%;background:var(--paper);box-shadow:inset 0 0 0 3px rgba(0,0,0,.12)}
h1{font:700 104px/1.2 Marhey;color:var(--teal)}
h2{font:700 68px/1.25 Marhey;color:var(--teal)}
.dark h1,.dark h2{color:#fff}
.lead{font:400 32px/1.65 Plex;color:#3d4b4e}
.dark .lead{color:#d9eef0}
.card{background:#fff;border-radius:30px;box-shadow:0 3px 0 rgba(19,38,43,.06),0 22px 50px rgba(19,38,43,.10);padding:30px 34px;position:relative}
.card h3{font:700 36px/1.3 Marhey;margin-bottom:8px}
.card p,.card li{font:400 26px/1.6 Plex;color:#33423f}
.card b{font-weight:700;color:var(--ink)}
.lbl{display:inline-block;font:700 21px Plex;color:#fff;background:var(--c,var(--teal));border-radius:999px;padding:4px 18px;margin-bottom:10px}
.fd{display:inline-block;vertical-align:middle;filter:drop-shadow(0 6px 8px rgba(19,38,43,.18))}
.fd svg{width:100%;height:100%;display:block;overflow:visible}
.foot{position:absolute;bottom:26px;right:70px;left:70px;display:flex;justify-content:space-between;font:400 18px Plex;color:#a1927a;z-index:5}
.dark .foot{color:#86b9bf}
.a{opacity:0;transform:translateY(34px)}
.slide.on .a{animation:up .75s cubic-bezier(.2,.8,.2,1) forwards}
.slide.on .a.pop{animation:pop .7s cubic-bezier(.3,1.5,.4,1) forwards}
.slide.on .a.sway{animation:sway .9s cubic-bezier(.3,1.4,.4,1) forwards}
@keyframes up{to{opacity:1;transform:none}}
@keyframes pop{0%{opacity:0;transform:scale(.55) rotate(-6deg)}100%{opacity:1;transform:none}}
@keyframes sway{0%{opacity:0;transform:translateY(-60px) rotate(-8deg)}70%{transform:rotate(3deg)}100%{opacity:1;transform:none}}
.slide.on .awning{animation:drop .8s cubic-bezier(.3,1.3,.5,1) both}
@keyframes drop{0%{transform:translateY(-140px)}100%{transform:none}}
.slide.on .lvl{animation:fill 1.6s .5s cubic-bezier(.3,.9,.3,1) both;transform-box:fill-box;transform-origin:bottom}
@keyframes fill{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}
.slide.on .bob{animation:bob 4s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-12px)}}
""" + ''.join(f'.d{i}{{animation-delay:{.12 + i * .16:.2f}s!important}}' for i in range(1, 16)) + r"""
#notes{position:fixed;bottom:0;left:0;right:0;max-height:38vh;overflow:auto;background:rgba(8,22,25,.95);color:#eaf4f2;font:400 19px/1.75 Plex;direction:rtl;padding:16px 28px;display:none;z-index:9}
#notes b{color:#F2A93B}
#hud{position:fixed;bottom:10px;left:14px;color:#6f9aa0;font:12px monospace;z-index:10}
"""


def chrome(n, dark=False):
    return (f'<div class="chrome"><span>TCHL418 · الصحة والسلامة والتغذية للأطفال · الخطة المحددة (التغذية الصحية)</span><span class="num">{n}</span></div>'
            f'<div class="foot"><span>سوق الفريج: فطوري يصنع يومي</span><span>سجاد مهدي عبدالله الصياد</span></div>')


S = []


def slide(key, inner, dark=False, awn=False):
    n = len(S) + 1
    S.append(f'<section class="slide{" dark" if dark else ""}" data-key="{key}">{awning() if awn else ""}{chrome(n, dark).replace('<span>TCHL418', '<span style="visibility:hidden">TCHL418') if (awn or key in ('title','close')) else chrome(n, dark)}{inner}</section>')


def head(kicker, title, color=TEAL, top=120, right=110, width=1700, size=None):
    st = f'font-size:{size}px;' if size else ''
    return (f'<div style="position:absolute;right:{right}px;top:{top}px;width:{width}px">'
            f'<div class="a d1">{tag(kicker, color)}</div><h2 class="a d2" style="margin-top:14px;{st}">{title}</h2></div>')


# ───────── 1 TITLE
stall = (f'<svg viewBox="0 0 760 640" style="width:760px;height:640px;overflow:visible">'
         f'<rect x="60" y="150" width="20" height="420" fill="#8a5a33"/><rect x="680" y="150" width="20" height="420" fill="#8a5a33"/>'
         + ''.join(f'<rect x="{30 + i * 70}" y="90" width="70" height="90" fill="{POM if i % 2 == 0 else "#fff"}"/><path d="M{30 + i * 70} 179 a35 26 0 0 0 70 0z" fill="{POM if i % 2 == 0 else "#fff"}"/>' for i in range(10))
         + f'<rect x="20" y="70" width="720" height="24" rx="8" fill="{INK}"/>'
         f'<rect x="20" y="420" width="720" height="150" rx="16" fill="#c98c4f"/><rect x="20" y="420" width="720" height="30" rx="10" fill="#b3763c"/>'
         + ''.join(f'<rect x="{50 + i * 18}" y="460" width="6" height="100" fill="#b3763c" opacity=".5"/>' for i in range(0, 38, 3))
         + f'<rect x="230" y="215" width="300" height="70" rx="14" fill="{PAPER}" stroke="{INK}" stroke-width="5"/><text x="380" y="263" text-anchor="middle" font-family="Marhey" font-weight="700" font-size="38" fill="{TEAL}">سوق الفريج</text>'
         '</svg>')
S_items = ''.join(f'<div class="a pop d{4 + i}" style="position:absolute;left:{x}px;top:{y}px">{F(k, s)}</div>' for i, (k, x, y, s) in enumerate(
    [('tannour', 120, 600, 130), ('bajilla', 260, 585, 140), ('laban', 410, 590, 120), ('dates', 530, 610, 110), ('cucumber', 640, 600, 120), ('water', 755, 585, 110), ('orange', 205, 420, 0), ]))
slide('title',
      awning()
      + f'<div class="a d2" style="position:absolute;left:80px;top:250px">{stall}</div>'
      + ''.join(f'<div class="a pop d{4 + i}" style="position:absolute;left:{x}px;top:{y}px">{F(k, s)}</div>' for i, (k, x, y, s) in enumerate(
          [('tannour', 140, 600, 130), ('bajilla', 285, 590, 135), ('laban', 430, 595, 115), ('dates', 545, 612, 105), ('cucumber', 655, 600, 120)]))
      + '<div style="position:absolute;right:110px;top:250px;width:980px">'
        f'<div class="a d1">{tag("الخطة المحددة، جانب التغذية الصحية", SAF)}</div>'
        '<h1 class="a d2" style="font-size:150px;line-height:1.15;margin-top:22px">سوق الفريج</h1>'
        f'<h1 class="a d3" style="font-size:78px;color:{POM};margin-top:-6px">فطوري يصنع يومي</h1>'
        '<p class="lead a d4" style="margin-top:24px">حصة لتلاميذ <b>الصف الثالث الابتدائي</b> يتعلمون فيها بناء فطور مدرسي متوازن عبر سوق صفي يحاكي سوق الحي البحريني، ثم ينقلون القاعدة إلى البيت بأسبوع متابعة مع الأسرة.</p>'
        '<div class="a d5" style="margin-top:34px;display:flex;gap:16px;flex-wrap:wrap">'
        '<span class="card" style="padding:12px 26px;font:600 24px Plex">سجاد مهدي عبدالله الصياد · 202102571</span>'
        '<span class="card" style="padding:12px 26px;font:600 24px Plex">TCHL418 · المشروع 4 (ب + ج)</span></div></div>')

# ───────── 2 WHY
slide('why',
      head('لماذا الفطور؟', 'لماذا اخترت الفطور مدخلًا للتغذية الصحية؟', POM)
      + f'<div style="position:absolute;left:110px;top:300px;display:flex;gap:70px;align-items:flex-end">'
        f'<div class="a d3" style="text-align:center">{battery(10, POM, cls="")}<div style="font:700 40px Marhey;margin-top:10px">سلمان</div><div style="font:400 24px Plex;color:#6b6152">خرج دون فطور (10%)</div></div>'
        f'<div class="a d4" style="text-align:center">{battery(100, GRN)}<div style="font:700 40px Marhey;margin-top:10px">نورة</div><div style="font:400 24px Plex;color:#6b6152">فطور متوازن (100%)</div></div></div>'
      + '<div style="position:absolute;right:110px;top:330px;width:960px">'
        '<div class="card a d5"><span class="lbl" style="--c:#D9483B">القصة</span><p>طفلان من قصة خيالية في الحصة الثالثة. أسأل الحضور: من منهما سينتبه ويشارك أكثر؟</p></div>'
        '<div class="card a d6" style="margin-top:24px"><span class="lbl">ماذا تقول الدراسات؟</span><p>الأطفال الذين يتناولون الفطور ينتبهون أكثر ويؤدون مهام الصباح أداءً أفضل <span dir="ltr" style="color:#8b7d63;display:inline-block">(Adolphus et al., 2013; Hoyland et al., 2009)</span>.</p></div>'
        '<div class="card a d7" style="margin-top:24px"><span class="lbl" style="--c:#3FA35B">لماذا اخترته؟</span><p>الفطور قرار يومي يتخذه الطفل وأسرته، ويظهر أثره في الصف في اليوم نفسه.</p></div></div>')

# ───────── 3 OVERVIEW
segs = [(3, 'استهلال', '#6b8f96'), (2, 'مقدمة', '#9bb6bb'), (10, 'سفرة الفطور', SAF), (17, 'سوق الفريج', POM), (8, 'الصواني والتذوق', GRN), (5, 'الختام', SKY)]
bar = ''
for i, (m, t, c) in enumerate(segs):
    bar += (f'<div class="a d{5 + i}" style="flex:{m};background:{c};height:150px;border-radius:18px;margin-left:8px;color:#fff;padding:14px 16px;display:flex;flex-direction:column;justify-content:space-between;min-width:0">'
            f'<b style="font:700 {44 if m > 4 else 30}px Marhey">{m} د</b><span style="font:600 {23 if m > 4 else 17}px/1.2 Plex">{t}</span></div>')
info = [('الفئة المستهدفة', 'تلاميذ الصف الثالث (من 8 إلى 9 سنوات)، نحو 24 تلميذًا في 6 مجموعات رباعية.', TEAL),
        ('المدة', 'حصة واحدة مدتها 45 دقيقة، ثم أسبوع متابعة مع الأسرة.', SAF),
        ('الفكرة', 'يبني التلاميذ فطورًا متوازنًا في سوق صغير داخل الصف، بنقود ورقية وبطاقات طلب.', POM)]
slide('overview',
      head('الخطة باختصار', 'حصة من 45 دقيقة وأسبوع متابعة في البيت')
      + '<div style="position:absolute;right:110px;left:110px;top:330px;display:grid;grid-template-columns:repeat(3,1fr);gap:30px">'
      + ''.join(f'<div class="card a d{3 + i}"><span class="lbl" style="--c:{c}">{t}</span><p style="font-size:28px">{d}</p></div>' for i, (t, d, c) in enumerate(info)) + '</div>'
      + f'<div style="position:absolute;right:110px;left:110px;top:640px"><div class="a d4" style="font:700 30px Marhey;margin-bottom:14px;color:{TEAL}">توزيع وقت الحصة (45 دقيقة)</div>'
        f'<div style="display:flex;direction:rtl">{bar}<div class="a d11" style="flex:9;background:repeating-linear-gradient(-45deg,{VIO},{VIO} 14px,#9f8fd0 14px,#9f8fd0 28px);height:150px;border-radius:18px;color:#fff;padding:14px 18px;display:flex;flex-direction:column;justify-content:space-between"><b style="font:700 40px Marhey">أسبوع</b><span style="font:600 22px Plex">متابعة في البيت</span></div></div></div>')

# ───────── 4 MODEL
parts = [('طاقة', 'الخبز والحبوب', 'تعطيني قوة للعب والتعلم', ['tannour', 'brown_bread', 'oats']),
         ('بناء', 'البيض والألبان والبقول', 'تبني عضلاتي وعظامي', ['egg', 'laban', 'bajilla']),
         ('وقاية', 'الخضار والفواكه', 'تحمي جسمي من المرض', ['cucumber', 'dates', 'orange']),
         ('ماء', 'أفضل مشروب', 'يروي جسمي', ['water'])]
cols = ''
for i, (p, g, job, foods) in enumerate(parts):
    c = PART[p]
    cols += (f'<div class="card a d{3 + i}" style="padding:0;overflow:hidden;text-align:center">'
             f'<div style="background:{c};color:#fff;padding:18px 10px 16px"><div style="font:700 62px Marhey;line-height:1.1">{p}</div><div style="font:600 24px Plex;opacity:.95">{g}</div></div>'
             f'<div style="padding:22px 14px 26px"><div style="display:flex;justify-content:center;gap:4px;height:130px;align-items:center">{"".join(F(k, 118 if len(foods) > 1 else 140) for k in foods)}</div>'
             f'<p style="font:600 27px/1.45 Plex;margin-top:14px;color:{INK}">{job}</p></div></div>')
slide('model',
      head('أساس الخطة', 'نموذج الفطور المتوازن: أربعة أجزاء لكل جزء وظيفة')
      + f'<div style="position:absolute;right:110px;left:110px;top:315px;display:grid;grid-template-columns:repeat(4,1fr);gap:26px">{cols}</div>'
      + f'<div class="a d8" style="position:absolute;right:110px;left:110px;top:800px;display:flex;gap:26px">'
        f'<div class="card" style="flex:1.25;display:flex;align-items:center;gap:20px;padding:22px 30px"><span style="font:700 34px Marhey;color:{TEAL};white-space:nowrap">القاعدة:</span><p style="font-size:27px">الفطور المتوازن فيه الأجزاء الأربعة. بسّطته من مجموعات طبق MyPlate.<br><span dir="ltr" style="color:#8b7d63;font-size:22px;display:inline-block">(U.S. Department of Agriculture, n.d.)</span></p></div>'
        f'<div class="card" style="flex:1;display:flex;align-items:center;gap:14px;padding:18px 26px;border:4px dashed {VIO}">{F("soda", 76)}{F("donut", 76)}<p style="font-size:25px"><b style="color:{VIO}">أطعمة أحيانًا:</b> نأكلها قليلًا، ولا نسميها سيئة.</p></div></div>')

# ───────── 5 OBJECTIVES
objs = [('الهدف 1', 'معرفي: الفهم', 'أن يصنّف التلميذ خمسة أطعمة فطور مصوّرة إلى أجزاء الفطور المتوازن الأربعة بعد مشاهدة نموذج المعلم.', '4 إجابات صحيحة من 5', '10 دقائق', SAF),
        ('الهدف 2', 'معرفي: التطبيق', 'أن يطبّق التلميذ قاعدة الفطور المتوازن، فيشتري مع مجموعته من السوق الصفي صينية فطور تضم الأجزاء الأربعة.', 'دون تجاوز الميزانية، مع تحقيق شرط بطاقة الطلب', '17 دقيقة', POM),
        ('الهدف 3', 'وجداني: الاستجابة', 'أن يتذوّق التلميذ صنفًا صحيًا واحدًا على الأقل برغبته، ويعبّر عن رأيه فيه بتلوين مقياس (جربتها).', 'صنف واحد على الأقل دون إجبار', '8 دقائق', GRN)]
slide('objectives',
      head('الأهداف', 'هدف عام وثلاثة أهداف سلوكية مرتبطة بمستويات بلوم')
      + f'<div class="card a d3" style="position:absolute;right:110px;left:110px;top:300px;padding:20px 34px;display:flex;align-items:center;gap:24px"><span class="lbl" style="--c:{INK};margin:0;font-size:24px">الهدف العام</span><p style="font:600 28px Plex;color:{INK}">أن يتعرّف التلميذ أجزاء الفطور المتوازن، ويستخدم هذه المعرفة في اختيار فطوره المدرسي كل يوم.</p></div>'
      + '<div style="position:absolute;right:110px;left:110px;top:450px;display:grid;grid-template-columns:repeat(3,1fr);gap:30px">'
      + ''.join(f'<div class="card a d{4 + i}" style="min-height:470px;padding:30px 34px;display:flex;flex-direction:column"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font:700 40px Marhey;color:{c}">{t}</span><span class="lbl" style="--c:{c};margin:0;font-size:22px">{b}</span></div>'
                f'<p style="font:600 32px/1.6 Plex;color:{INK};margin:20px 0 22px;flex:1">{d}</p>'
                f'<div style="border-top:2px dashed #e3d8c4;padding-top:14px;font:400 24px/1.5 Plex;color:#4d5a5c"><b style="color:{c}">المعيار:</b> {m}<br><b style="color:{c}">الزمن:</b> {z}</div></div>' for i, (t, b, d, m, z, c) in enumerate(objs))
      + '</div>')

# ───────── 6 STRATEGY
stps = [('1', 'التمهيد', 'أشرح قاعدة الفطور المتوازن، وأتأكد من فهمها في النشاط الأول.', SAF),
        ('2', 'عرض الموقف', 'تأخذ كل مجموعة بطاقة طلب فيها موقف من الحياة وميزانية.', POM),
        ('3', 'توزيع الأدوار', 'المشتري، وأمين الصندوق، ومدقق الطاقة، والمتحدث.', VIO),
        ('4', 'النمذجة', 'أشتري صنفًا واحدًا أمام الصف ليرى التلاميذ الطريقة.', TEAL),
        ('5', 'التنفيذ', 'تخطط المجموعة، ثم تشتري، ثم تدقق صينيتها.', GRN),
        ('6', 'المناقشة', 'تعرض كل مجموعة صينيتها، ونناقش هل حققت القاعدة والشرط.', SKY)]
flow = ''
for i, (n, t, d, c) in enumerate(stps):
    flow += (f'<div class="a pop d{4 + i}" style="text-align:center;position:relative">'
             f'<div style="width:96px;height:96px;margin:0 auto;border-radius:50%;background:{c};color:#fff;font:700 50px/96px Marhey;box-shadow:0 10px 22px rgba(19,38,43,.2)">{n}</div>'
             f'<div style="font:700 30px Marhey;color:{c};margin:14px 0 8px">{t}</div><p style="font:400 23px/1.5 Plex;color:#33423f">{d}</p></div>')
slide('strategy',
      head('استراتيجية التدريس', 'المحاكاة ولعب الأدوار: الصف يصبح سوقًا صغيرًا', TEAL)
      + '<div class="card a d3" style="position:absolute;right:110px;left:110px;top:300px;padding:22px 34px"><p style="font-size:27px">'
        '<b>ما هي؟</b> يتحول الصف إلى سوق يشبه سوق الحي، فيه بسطات وأسعار ونقود ورقية، ويؤدي كل تلميذ في مجموعته دورًا محددًا. '
        '<b>لماذا اخترتها؟</b> لأن الطفل يتخذ قرار الفطور بنفسه في موقف قريب من حياته، بدل أن يسمع عنه فقط.</p></div>'
      + f'<div style="position:absolute;right:110px;left:110px;top:480px"><div class="a d3" style="position:absolute;top:48px;right:120px;left:120px;height:6px;background:repeating-linear-gradient(90deg,#cfc6b4 0 16px,transparent 16px 28px)"></div>'
        f'<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:26px;position:relative">{flow}</div></div>'
      + '<div style="position:absolute;right:110px;left:110px;top:850px;display:grid;grid-template-columns:1fr 1fr;gap:26px">'
        f'<div class="card a d10" style="padding:18px 28px"><span class="lbl" style="--c:{SAF}">استراتيجية مساندة: النمذجة</span><p style="font-size:23px">أنفذ الخطوة أمام التلاميذ أولًا وأنا أفكر بصوت مسموع، ثم ينفذونها هم.</p></div>'
        f'<div class="card a d11" style="padding:18px 28px"><span class="lbl" style="--c:{POM}">استراتيجية مساندة: التعلم التعاوني بالأدوار</span><p style="font-size:23px">لكل عضو في المجموعة مهمة واضحة، فلا يبقى تلميذ دون عمل.</p></div></div>')


def steps_block(items, top, right=110, width=980, d0=3):
    out = f'<div style="position:absolute;right:{right}px;top:{top}px;width:{width}px">'
    for i, (lab, c, txt) in enumerate(items):
        out += f'<div class="card a d{d0 + i}" style="margin-bottom:20px;padding:22px 30px"><span class="lbl" style="--c:{c}">{lab}</span><p>{txt}</p></div>'
    return out + '</div>'


def numbered(items, top, right=110, width=1000, d0=3, fs=24, title=None):
    rows = ''.join(f'<div class="a d{d0 + i}" style="display:flex;gap:18px;align-items:flex-start;margin-bottom:16px">'
                   f'<span style="flex:none;width:52px;height:52px;border-radius:50%;background:{c};color:#fff;font:700 28px/52px Marhey;text-align:center">{n}</span>'
                   f'<div style="font:400 {fs}px/1.5 Plex;color:#33423f;padding-top:4px"><b style="color:{c}">{who} </b>{txt}</div></div>' for i, (n, who, c, txt) in enumerate(items))
    t = f'<div style="font:700 30px Marhey;color:{TEAL};margin-bottom:14px">{title}</div>' if title else ''
    return f'<div class="card" style="position:absolute;right:{right}px;top:{top}px;width:{width}px;padding:26px 30px 12px">{t}{rows}</div>'


# ───────── 7 OPENING + INTRO
rules = [('🚶', 'نمشي ولا نركض'), ('🛒', 'المشتري وحده يتحرك'), ('🤫', 'نتكلم بصوت هادئ'), ('🃏', 'لا نلمس بطاقات غيرنا')]
slide('opening',
      head('الاستهلال (3 دقائق) والمقدمة (دقيقتان)', 'الاستهلال: بطارية جسمي', TEAL)
      + f'<div class="card a d3" style="position:absolute;left:110px;top:320px;width:640px;text-align:center;padding:30px">'
        f'<div style="display:flex;justify-content:center;gap:60px;align-items:flex-end">{battery(10, POM, 120, 210)}{battery(100, GRN, 120, 210)}</div>'
        f'<div style="font:700 34px Marhey;margin-top:14px">بطارية جسمي</div><p>رفع الذراعين يعني بطارية ممتلئة، وإنزالهما يعني بطارية فارغة</p></div>'
        f'<div class="card a d6" style="position:absolute;left:110px;top:760px;width:640px;padding:22px 28px"><span class="lbl" style="--c:{SAF}">قوانين السوق (يقرؤها مراقب السوق)</span>'
        f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 18px;font:600 24px Plex">{"".join(f"<span>{e} {t}</span>" for e, t in rules)}</div></div>'
      + numbered([('1', 'المعلم:', TEAL, 'يعرض صورة هاتف بطاريته ممتلئة وأخرى شبه فارغة، ويسأل: أي الهاتفين سيعمل وقتًا أطول؟'),
                  ('2', 'المعلم:', TEAL, 'يعرض بطاقتي سلمان (خرج دون فطور) ونورة (تناولت فطورًا متوازنًا).'),
                  ('3', 'التلميذ:', POM, 'يمثل بذراعيه بطارية كل طفل عند الساعة العاشرة، ثم يجيب: من سيتعلم بنشاط أكبر؟ ولماذا؟'),
                  ('4', 'المقدمة:', SAF, 'يقرأ مراقب السوق القوانين، ويكتب المؤقت التاريخ والعنوان، ويعرض المعلم الأهداف بالصور.')], 320, width=960)
      + f'<p class="a d8" style="position:absolute;right:110px;top:730px;width:960px;font:400 23px/1.5 Plex;color:#6b6152">لا يسأل المعلم أي طفل عمّا أكله في بيته، فالقصة عن شخصيتين خياليتين حتى لا يُحرَج أحد.</p>')

# ───────── 8 ACTIVITY 1
zones = [(PART['طاقة'], 'طاقة', ['tannour', 'oats']), (PART['بناء'], 'بناء', ['egg', 'bajilla']), (PART['وقاية'], 'وقاية', ['dates', 'tomato']), (PART['ماء'], 'ماء', ['water'])]
sofra = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;background:#e9d9bd;border-radius:30px;padding:16px;transform:perspective(1400px) rotateX(18deg);box-shadow:0 30px 40px rgba(19,38,43,.18)">'
for c, t, fs in zones:
    sofra += f'<div style="background:{c};border-radius:22px;height:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px"><div style="display:flex">{"".join(F(k, 104) for k in fs)}</div><b style="font:700 34px Marhey;color:#fff">{t}</b></div>'
sofra += '</div>'
slide('act1',
      head('النشاط 1 (10 دقائق)، الهدف 1', 'سفرة الفطور: تصنيف الأطعمة', SAF)
      + f'<div class="a pop d3" style="position:absolute;left:110px;top:320px;width:620px">{sofra}'
        f'<div class="card" style="margin:26px auto 0;width:480px;display:flex;align-items:center;gap:16px;padding:12px 22px;border:4px dashed {VIO}">{F("chips", 64)}{F("candy", 64)}<b style="font:700 27px Marhey;color:{VIO}">سلة أطعمة أحيانًا</b></div>'
        f'<p style="font:400 22px/1.5 Plex;color:#6b6152;margin-top:18px;text-align:center">الاستراتيجية: النمذجة، ثم (فكّر، زاوج، شارك)</p></div>'
      + numbered([('1', 'المعلم (دقيقتان):', TEAL, 'يجلس التلاميذ حول السفرة، ويشرح المعلم الأجزاء الأربعة بجملة قصيرة لكل جزء.'),
                  ('2', 'المعلم (دقيقة):', TEAL, 'يمسك بطاقة خبز التنور ويفكر بصوت مسموع: ماذا يعطيني الخبز؟ قوة، إذن مكانه الطاقة.'),
                  ('3', 'التلميذ (4 دقائق):', POM, 'يأخذ بطاقة، ويفكر وحده، ثم يناقش زميله، ثم يضعها ويقول: أضع ... في ... لأنه ...'),
                  ('4', 'المعلم (دقيقة):', TEAL, 'يعرّف سلة أطعمة أحيانًا، ولا يصف أي طعام بأنه سيئ.'),
                  ('5', 'التحقق (دقيقتان):', GRN, 'يعرض المعلم أربع صور، ويكتب كل تلميذ الجزء على لوحه. إذا أخطأ ربع الصف يعيد المعلم الشرح بمثال جديد.')], 300, width=1030)
      )

# ───────── 9 ACTIVITY 2 – market
stalls = [('المخبز', SAF, ['tannour', 'croissant']), ('البروتين والألبان', POM, ['egg', 'labneh']), ('الخضار والفواكه', GRN, ['cucumber', 'banana']), ('المشروبات', SKY, ['water', 'milk']), ('أحيانًا', VIO, ['soda', 'donut'])]
st = ''
for i, (t, c, fs) in enumerate(stalls):
    aw = ''.join(f'<rect x="{k * 30}" y="0" width="30" height="44" fill="{c if k % 2 == 0 else "#fff"}"/><path d="M{k * 30} 43 a15 13 0 0 0 30 0z" fill="{c if k % 2 == 0 else "#fff"}"/>' for k in range(10))
    st += (f'<div class="a sway d{3 + i}" style="width:300px;text-align:center"><svg viewBox="0 0 300 60" style="width:300px;height:60px;display:block">{aw}</svg>'
           f'<div style="background:#fff;border-radius:0 0 20px 20px;box-shadow:0 18px 30px rgba(19,38,43,.12);padding:6px 8px 10px;margin-top:-4px"><div style="display:flex;justify-content:center;height:96px;align-items:center">{"".join(F(k, 90) for k in fs)}</div>'
           f'<b style="font:700 26px Marhey;color:{c}">{t}</b></div></div>')
roles = [('المشتري', 'الوحيد الذي يذهب إلى البسطات'), ('أمين الصندوق', 'يكتب الأسعار ويجمعها'), ('مدقق الطاقة', 'يتأكد من الأجزاء الأربعة'), ('المتحدث', 'يعرض الصينية ويذكر سببين')]
slide('act2',
      head('النشاط 2 (17 دقيقة)، الهدف 2', 'سوق الفريج: شراء فطور متوازن', POM, top=110)
      + f'<div style="position:absolute;right:110px;left:110px;top:280px;display:flex;justify-content:space-between">{st}</div>'
      + '<div style="position:absolute;right:110px;top:530px;width:560px">'
        f'<div class="a d8" style="font:700 30px Marhey;color:{TEAL};margin-bottom:12px">أدوار التلاميذ في المجموعة</div>'
      + ''.join(f'<div class="card a d{9 + i}" style="padding:12px 22px;margin-bottom:12px"><b style="font:700 26px Marhey;color:{POM}">{a}:</b> <span style="font:400 23px Plex">{b}</span></div>' for i, (a, b) in enumerate(roles))
      + f'<p class="a d13" style="font:400 22px/1.5 Plex;color:#5b5446;margin-top:6px">مثال لبطاقة طلب: صديقي عنده حساسية من البيض، والميزانية 500 فلس.</p></div>'
      + numbered([('1', 'المعلم (دقيقتان):', TEAL, 'يوزع بطاقات الطلب والنقود والأدوار، ويشتري صنفًا واحدًا أمام الصف.'),
                  ('2', 'التخطيط (4 دقائق):', SAF, 'تختار المجموعة صنفًا لكل جزء، ويجمع أمين الصندوق الأسعار.'),
                  ('3', 'الشراء (6 دقائق):', POM, 'يذهب مشترو مجموعتين فقط في كل دورة عند قرع الجرس.'),
                  ('4', 'التدقيق (5 دقائق):', GRN, 'تطابق المجموعة صينيتها مع بطاقة ميزان الفطور: الأجزاء والميزانية والشرط.'),
                  ('م', 'المعلم طوال النشاط:', INK, 'يتنقل ويسأل: أي جزء ينقصكم؟ كم بقي معكم؟')], 530, right=720, width=1090, fs=23, title='خطوات النشاط'))

# ───────── 10 ACTIVITY 3 + CLOSING
cups = ''.join(f'<div style="text-align:center">{F(k, 110)}<div style="font:600 21px Plex">{t}</div></div>' for k, t in [('cucumber', 'أصابع خيار'), ('dates', 'تمر منزوع النوى'), ('brown_bread', 'خبز أسمر بلبنة')])
faces = ''.join(f'<span style="display:inline-flex;flex-direction:column;align-items:center;font:600 20px Plex;margin:0 10px"><span style="font-size:50px">{e}</span>{t}</span>' for e, t in [('😐', 'لم أجرب'), ('🙂', 'جربت'), ('😋', 'أحببته')])
slide('act3',
      head('النشاط 3 (8 دقائق) والختام (5 دقائق)، الهدف 3', 'جولة الصواني ولقمة التذوق والختام', GRN)
      + '<div style="position:absolute;right:110px;top:310px;width:850px">'
        f'<div class="card a d3"><span class="lbl" style="--c:{GRN}">الخطوة 1: جولة الصواني (4 دقائق)</span><p>يعرض متحدث كل مجموعة صينيتها في نصف دقيقة: ما الأصناف؟ وكم ثمنها؟ ولماذا اخترناها؟ وتعطيه مجموعة أخرى <b>نجمة</b> لشيء أعجبها و<b>أمنية</b> لاقتراح تحسين.</p></div>'
        f'<div class="card a d4" style="margin-top:20px"><span class="lbl" style="--c:{SAF}">الخطوة 2: لقمة التذوق (4 دقائق، اختيارية)</span><div style="display:flex;justify-content:space-around;margin:4px 0">{cups}</div>'
        f'<p>يوزع المعلم الأكواب المغطاة والتلاميذ جالسون، بحسب قائمة الحساسية، ثم يلوّن كل طفل مقياس جربتها:</p><div style="text-align:center;margin-top:6px">{faces}</div></div></div>'
      + '<div style="position:absolute;left:110px;top:310px;width:780px">'
        f'<div class="card a d6" style="padding:20px"><span class="lbl" style="--c:{SKY}">الختام: لعبة سوق الفطور على السبورة (دقيقتان)</span>'
        f'<img src="img/game_market.png" style="width:100%;border-radius:18px;margin-top:6px;display:block;aspect-ratio:16/7.6;object-fit:cover;object-position:top" onerror="this.style.display=\'none\'"></div>'
        f'<div class="card a d7" style="margin-top:20px"><span class="lbl" style="--c:{POM}">بطاقة الخروج والتكليف البيتي (3 دقائق)</span><p>يرسم كل تلميذ فطوره المتوازن ليوم غد، ويأخذ تقويم أسبوع الفطور البطل ورسالة الأسرة.</p></div></div>')

# ───────── 11 AIDS
aids = [('1', 'ملصق الفطور المتوازن'), ('2', '24 بطاقة أطعمة'), ('3', 'لافتات البسطات والأسعار والنقود'), ('4', 'بطاقات الطلب الست'), ('5', 'قائمة التسوق وميزان الفطور'), ('6', 'مقياس جربتها'),
        ('7', 'بطاقة الخروج'), ('8', 'رسالة الأسرة والتقويم'), ('9', 'أدوات التقييم'), ('10', 'نموذج الحساسية'), ('11', 'مخطط الصف والطوارئ'), ('12', 'اللعبة الرقمية')]
slide('aids',
      head('الوسائل التعليمية', 'الوسائل التعليمية والملحقات (12 ملحقًا)')
      + '<div style="position:absolute;right:110px;top:310px;width:1240px;display:grid;grid-template-columns:repeat(6,1fr);gap:18px">'
      + ''.join(f'<div class="a pop d{2 + i}" style="text-align:center"><div style="background:#fff;border-radius:14px;box-shadow:0 12px 26px rgba(19,38,43,.14);overflow:hidden;aspect-ratio:210/297"><img src="img/appx_{n}.png" style="width:100%;height:100%;object-fit:cover;object-position:top" onerror="this.style.display=\'none\'"></div>'
                f'<div style="font:600 19px/1.3 Plex;margin-top:8px">{n}. {t}</div></div>' for i, (n, t) in enumerate(aids))
      + '</div>'
      + f'<div class="card a d14" style="position:absolute;left:110px;top:330px;width:400px;text-align:center"><img src="img/qr_game.png" style="width:300px;height:300px"><div style="font:700 30px Marhey;color:{TEAL};margin-top:8px">جرّب اللعبة الآن</div>'
        '<p style="font-size:20px;direction:ltr">sjj2d.github.io/claude-tools-setup/breakfast-market</p></div>')

# ───────── 12 SAFETY – classroom map
mp = '<rect x="10" y="10" width="760" height="560" rx="26" fill="#fff" stroke="#13262B" stroke-width="6"/>'
for i, (x, y, w, h, c, t) in enumerate([(40, 40, 220, 64, SAF, 'المخبز'), (290, 40, 220, 64, POM, 'البروتين والألبان'), (540, 40, 200, 64, GRN, 'الخضار والفواكه'),
                                        (40, 160, 64, 230, SKY, 'المشروبات'), (676, 160, 64, 230, VIO, 'أحيانًا')]):
    rot = f' transform="rotate(-90 {x + w / 2} {y + h / 2})"' if h > w else ''
    mp += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{c}"/><text x="{x + w / 2}" y="{y + h / 2 + 8}" text-anchor="middle" font-family="Plex" font-weight="700" font-size="22" fill="#fff"{rot}>{t}</text>'
for gx in (230, 420):
    for gy in (200, 330):
        mp += f'<rect x="{gx}" y="{gy}" width="130" height="80" rx="12" fill="#e9d9bd"/>' + ''.join(f'<circle cx="{gx + dx}" cy="{gy + dy}" r="13" fill="#fff" stroke="#c9a46a" stroke-width="3"/>' for dx, dy in [(-14, 20), (-14, 60), (144, 20), (144, 60)])
mp += (f'<path d="M150 130 H630 M150 130 V470 M630 130 V470 M150 470 H630" stroke="{GRN}" stroke-width="5" stroke-dasharray="14 10" fill="none"/>'
       f'<text x="390" y="160" text-anchor="middle" font-family="Plex" font-weight="700" font-size="19" fill="{GRN}">ممر 1.5 م</text>'
       f'<rect x="520" y="480" width="110" height="70" rx="12" fill="#fff" stroke="{POM}" stroke-width="5"/><path d="M563 500 h24 v12 h12 v14 h-12 v12 h-24 v-12 h-12 v-14 h12z" fill="{POM}"/>'
       f'<rect x="40" y="480" width="170" height="70" rx="12" fill="#cfeaf6"/><text x="125" y="522" text-anchor="middle" font-family="Plex" font-weight="700" font-size="20" fill="#1d5f93">غسل اليدين</text>'
       f'<rect x="752" y="420" width="18" height="130" fill="{GRN}"/><path d="M640 515 H740" stroke="{GRN}" stroke-width="7" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="{GRN}"/></marker></defs>'
       f'<text x="690" y="490" text-anchor="middle" font-family="Plex" font-weight="700" font-size="18" fill="{GRN}">الإخلاء</text>'
       f'<circle cx="390" cy="300" r="22" fill="{TEAL}"/><text x="390" y="307" text-anchor="middle" font-family="Plex" font-weight="700" font-size="18" fill="#fff">م</text>')
chips = [('قبل الحصة', 'نموذج الحساسية والموافقة قبل أسبوع، وتنسيق مع الممرضة، وأصناف خالية من المكسرات والبيض.'),
         ('سلامة الغذاء', 'غسل اليدين عند الدخول، وأكواب فردية مغطاة تُحفظ باردة، ويحضّرها المعلم بقفازين.'),
         ('الاختناق', 'تمر منزوع النوى مقطّع، وخيار طولي، ونأكل جالسين دون كلام في أثناء المضغ.'),
         ('الحركة', 'البسطات على الجوانب، وممر عرضه 1.5 م، والمشتري وحده يتحرك.'),
         ('الطوارئ', 'إسعافات ظاهرة، وأرقام الطوارئ معلقة، وطريق الإخلاء خالٍ.'),
         ('السلامة النفسية', 'التذوق اختياري، ولا تعليق على الوزن، ولا مقارنة بين بيوت الأطفال.')]
slide('safety',
      head('السلامة وتصميم البيئة', 'إجراءات السلامة وترتيب الصف', GRN)
      + f'<div class="a pop d3" style="position:absolute;left:100px;top:310px"><svg viewBox="0 0 780 580" style="width:780px;height:580px">{mp}</svg></div>'
      + '<div style="position:absolute;right:110px;top:310px;width:930px;display:grid;grid-template-columns:1fr 1fr;gap:18px">'
      + ''.join(f'<div class="card a d{4 + i}" style="padding:18px 24px"><span class="lbl" style="--c:{[SAF, POM, SKY, TEAL, GRN, VIO][i]}">{t}</span><p style="font-size:23px;line-height:1.5">{d}</p></div>' for i, (t, d) in enumerate(chips))
      + '</div>')

# ───────── 13 SUPPORT + FAMILY
sup = [('حساسية غذائية', 'بديل آمن في كوب مميز، وخطة الطوارئ الفردية مع الممرضة.'), ('السكري من النوع الأول', 'تنسيق مسبق مع الممرضة والأسرة بشأن التذوق ومواعيد الأكل.'),
       ('جوع متكرر', 'رصد هادئ، وإحالة سرية إلى الأخصائي الاجتماعي، وتواصل محترم مع الأسرة.'), ('انتقائي في الأكل', 'قطعة صغيرة، ورؤية زملائه يتذوقون، ولا نكافئ بالحلوى.'),
       ('صعوبة في الحساب', 'بطاقة أسعار مصورة، وخط أعداد، وتقسيم الجمع على خطوتين.')]
path = ['رصد', 'دعم في الصف', 'إحالة سرية', 'تواصل مع الأسرة', 'متابعة']
cal = '<div style="display:grid;grid-template-columns:110px repeat(4,1fr);gap:6px;font:600 19px Plex;text-align:center">' + '<span></span>' + ''.join(f'<span style="color:{PART[p]}">{p}</span>' for p in ['طاقة', 'بناء', 'وقاية', 'ماء'])
for di, dname in enumerate(['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس']):
    cal += f'<span style="text-align:right">{dname}</span>' + ''.join(f'<span style="height:38px;border-radius:10px;border:3px solid {PART[p]};background:{PART[p] if (di * 4 + k) % 5 not in (3,) and di < 3 else "#fff"}"></span>' for k, p in enumerate(['طاقة', 'بناء', 'وقاية', 'ماء']))
cal += '</div>'
slide('support',
      head('دعم التلاميذ المتأثرين', 'دعم المتأثرين، ودور الأسرة والمجتمع المدرسي', VIO)
      + '<div style="position:absolute;right:110px;top:300px;width:1000px;display:grid;grid-template-columns:1fr 1fr;gap:16px">'
      + ''.join(f'<div class="card a d{3 + i}" style="padding:16px 24px{";grid-column:span 2" if i == 4 else ""}"><b style="font:700 28px Marhey;color:{VIO}">{t}</b><p style="font-size:23px">{d}</p></div>' for i, (t, d) in enumerate(sup))
      + '</div>'
      + '<div class="a d9" style="position:absolute;right:110px;top:890px;width:1000px;display:flex;align-items:center;gap:8px"><b style="font:700 24px Plex;color:#6b6152;margin-left:8px">مسار الدعم:</b>'
      + ''.join(f'<span style="background:{TEAL if i % 2 == 0 else SAF};color:#fff;font:700 21px Plex;padding:9px 14px;border-radius:12px;white-space:nowrap">{p}</span>' + ('<span style="flex:none;width:22px;height:4px;background:#c9bfa9;border-radius:2px"></span>' if i < 4 else '') for i, p in enumerate(path))
      + '</div>'
      + f'<div class="card a d8" style="position:absolute;left:110px;top:300px;width:640px"><span class="lbl" style="--c:{TEAL}">الأسرة: تقويم أسبوع الفطور البطل</span>{cal}'
        '<p style="font-size:22px;margin-top:12px">يلوّن الطفل أجزاء فطوره كل يوم وتوقّع الأسرة، ومعه رسالة فيها أفكار فطور محلية قليلة التكلفة. لا ترتيب بين التلاميذ ولا مقارنة.</p></div>'
      + f'<div class="card a d10" style="position:absolute;left:110px;top:820px;width:640px;padding:18px 26px"><span class="lbl" style="--c:{SAF}">المجتمع المدرسي</span><p style="font-size:22px">الممرضة تراجع الحساسية، والأخصائي يتابع، ومشرف المقصف يخصص ركنًا للفطور المتوازن.</p></div>')

# ───────── 14 ASSESS + RESULTS
tools = [('قائمة الرصد والألواح', 'الهدف 1'), ('قائمة التسوق وميزان الفطور', 'الهدف 2'), ('سلّم تقدير الصينية', 'الهدف 2'), ('مقياس جربتها', 'الهدف 3'), ('بطاقة الخروج', 'الهدفان 1 و2'), ('تقويم الأسبوع وبطاقة الأسرة', 'المتابعة')]
nums = [('80%', 'يصنفون 4 أطعمة من 5 تصنيفًا صحيحًا', SAF), ('6 من 6', 'مجموعات تبني صواني متوازنة ضمن الميزانية', POM), ('75%', 'يختارون فطورًا متوازنًا في بطاقة الخروج', GRN), ('70%', 'يلوّنون 3 أجزاء في 3 أيام من أسبوع المتابعة', VIO)]
slide('assess',
      head('التقييم والنتائج المتوقعة', 'لكل هدف أداة تقيسه ومعيار نجاح')
      + '<div style="position:absolute;right:110px;left:110px;top:310px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px">'
      + ''.join(f'<div class="card a d{3 + i}" style="padding:16px 24px;display:flex;justify-content:space-between;align-items:center"><b style="font:700 25px Plex">{t}</b><span class="lbl" style="margin:0;--c:{TEAL}">{h}</span></div>' for i, (t, h) in enumerate(tools))
      + '</div>'
      + '<div style="position:absolute;right:110px;left:110px;top:560px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">'
      + ''.join(f'<div class="card a pop d{9 + i}" style="text-align:center;padding:30px 20px"><div style="font:700 {104 if len(n) < 5 else 80}px/1.2 Marhey;color:{c}">{n}</div><p style="font:600 25px/1.4 Plex;margin-top:12px">{t}</p></div>' for i, (n, t, c) in enumerate(nums))
      + '</div><p class="a d13" style="position:absolute;right:110px;left:110px;top:900px;font:400 21px Plex;color:#8b7d63">هذه نتائج أتوقعها عند تطبيق الخطة، وتقاس بالأدوات أعلاه، وليست نتائج تطبيق فعلي.</p>')

# ───────── 15 REFLECTION 1
rl = [('القدوة', 'الطفل يلاحظ ماذا آكل وأشرب أمامه'), ('مصمّم البيئة', 'ترتيب الصف يضبط السلوك قبل الكلام'), ('حارس السلامة', 'أحمي جسد الطفل ونفسيته معًا'), ('شريك الأسرة', 'لأن الفطور يحدث في البيت'), ('المطالب بالتغيير', 'بمقصف يسهّل الخيار الصحي')]
ring = ''
for i, (t, d) in enumerate(rl):
    a = math.radians(-90 + i * 72); x, y = 360 + 270 * math.cos(a), 330 + 270 * math.sin(a)
    c = [SAF, TEAL, GRN, VIO, POM][i]
    ring += f'<div class="a pop d{3 + i}" style="position:absolute;left:{x - 95:.0f}px;top:{y - 95:.0f}px;width:190px;height:190px;border-radius:50%;background:#fff;border:8px solid {c};display:flex;align-items:center;justify-content:center;text-align:center;font:700 27px/1.2 Marhey;color:{c};box-shadow:0 14px 30px rgba(0,0,0,.18);padding:10px">{t}</div>'
slide('reflect1',
      f'<div style="position:absolute;left:120px;top:250px;width:720px;height:660px">{ring}<div class="a d2" style="position:absolute;left:250px;top:220px;width:220px;height:220px;border-radius:50%;background:{SAF};display:flex;align-items:center;justify-content:center;gap:0">{F("egg", 90)}{F("orange", 90)}</div></div>'
      + '<div style="position:absolute;right:110px;top:170px;width:880px">'
        f'<div class="a d1">{tag("تأملي المهني (1)", SAF)}</div><h2 class="a d2" style="margin:14px 0 20px;color:#fff;font-size:58px">دور المعلم في تعزيز الصحة والسلامة والتغذية</h2>'
        '<p class="a d3" style="font:400 27px/1.6 Plex;color:#bfe0e2;margin-bottom:18px">قبل هذا المشروع كنت أرى أن دوري أن أشرح المعلومة الغذائية فقط، ثم غيّر تصميم الخطة نظرتي:</p>'
      + ''.join(f'<p class="a d{4 + i}" style="font:400 29px/1.5 Plex;color:#e6f3f2;margin-bottom:12px"><b style="font:700 32px Marhey;color:{[SAF, "#7fd3e0", "#8fdc9f", "#c9b9f2", "#f59b8f"][i]}">{t}:</b> {d}</p>' for i, (t, d) in enumerate(rl))
      + '</div>', dark=True)

# ───────── 16 REFLECTION 2
gb = [('ما الذي صعب علي؟', 'أن أتحدث عن الفطور دون أن أحرج طفلًا لا يجد فطورًا في بيته. لذلك جعلت القصة عن شخصيات خيالية، ووضعت بين بطاقات الطلب بطاقة بميزانية صغيرة.', POM),
      ('ماذا تعلمت؟', 'أن الطفل يتعلم من قرار يتخذه بيده أكثر مما يتعلم من تحذير يسمعه، وأن التفكير في السلامة يأتي قبل النشاط.', GRN),
      ('ماذا سأفعل في الميدان؟', 'سأبدأ كل سنة بنموذج الحساسية، وسأسأل تلاميذي كل صباح بهدوء: ماذا أعطاك فطورك اليوم؟ وسأشرك الأسرة من الأسبوع الأول.', SKY)]
slide('reflect2',
      head('تأملي المهني (2)', 'ما تعلمته من تصميم الخطة', SAF)
      + '<div style="position:absolute;right:110px;left:110px;top:340px;display:grid;grid-template-columns:repeat(3,1fr);gap:34px">'
      + ''.join(f'<div class="card a d{3 + i * 2}" style="padding-top:96px;min-height:440px"><div style="position:absolute;top:-46px;right:36px;width:116px;height:116px;border-radius:50%;background:{c};color:#fff;font:700 60px Marhey;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px rgba(0,0,0,.2)">{i + 1}</div>'
                f'<h3 style="color:{c};font-size:42px">{t}</h3><p style="font-size:30px;line-height:1.7;margin-top:10px">{d}</p></div>' for i, (t, d, c) in enumerate(gb))
      + '</div>')

# ───────── 16 CLOSE
refs = ['Adolphus, K., Lawton, C. L., & Dye, L. (2013). <i>Frontiers in Human Neuroscience, 7</i>, Article 425.', 'Birch, L. L. (1999). <i>Annual Review of Nutrition, 19</i>, 41–62.',
        'Centers for Disease Control and Prevention. (n.d.). <i>About handwashing</i>.', 'Cooke, L. (2007). <i>J. Human Nutrition and Dietetics, 20</i>(4), 294–301.',
        'Dudley, D. A., et al. (2015). <i>IJBNPA, 12</i>, Article 28.', 'Hoyland, A., Dye, L., & Lawton, C. L. (2009). <i>Nutrition Research Reviews, 22</i>(2), 220–243.',
        'Lumsden, A. J., & Cooper, J. G. (2017). <i>Archives of Disease in Childhood, 102</i>(5), 473–474.', 'Marotz, L. R. (2020). <i>Health, safety, and nutrition for the young child</i> (10th ed.).',
        'U.S. Department of Agriculture. (n.d.). <i>MyPlate</i>.', 'World Health Organization. (2015). <i>Guideline: Sugars intake for adults and children</i>.']
slide('close',
      awning(c1=SAF)
      + ''.join(f'<div class="a pop d{2 + i} bob" style="position:absolute;left:{x}px;top:{y}px;animation-delay:{i * .3}s">{F(k, s)}</div>' for i, (k, x, y, s) in enumerate(
          [('tannour', 260, 200, 150), ('egg', 520, 170, 130), ('dates', 1300, 180, 130), ('water', 1560, 200, 140), ('laban', 900, 160, 130)]))
      + '<h1 class="a d3" style="position:absolute;width:100%;text-align:center;top:390px;font-size:112px;color:#fff">شكرًا لحسن استماعكم</h1>'
        '<p class="a d4 lead" style="position:absolute;width:100%;text-align:center;top:560px;font-size:36px">يسعدني أن أسمع أسئلتكم وملاحظاتكم</p>'
        '<div class="a d5" dir="ltr" style="position:absolute;left:110px;right:110px;top:680px;columns:2;column-gap:60px;font:400 18px/1.55 Plex;color:#bfe0e2;text-align:left">'
      + ''.join(f'<p style="margin:0 0 6px;padding-left:24px;text-indent:-24px">{r}</p>' for r in refs) + '</div>', dark=True)

JS = r"""
const slides=[...document.querySelectorAll('.slide')];let i=0;const stage=document.getElementById('stage');const notes=document.getElementById('notes');const N=%NOTES%;
function fit(){const s=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`translate(-50%,-50%) scale(${s})`}
function show(k){i=Math.max(0,Math.min(slides.length-1,k));slides.forEach((s,j)=>{s.classList.toggle('on',j===i);if(j===i){s.querySelectorAll('.a,.awning,.lvl').forEach(e=>{e.style.animation='none';e.offsetHeight;e.style.animation=''})}});
 notes.innerHTML='<b>الشريحة '+(i+1)+' من '+slides.length+'</b> · '+(N[slides[i].dataset.key]||'');document.getElementById('hud').textContent=(i+1)+'/'+slides.length;history.replaceState(null,'','#'+(i+1))}
addEventListener('keydown',e=>{if(['ArrowLeft','PageDown',' ','Enter'].includes(e.key))show(i+1);else if(['ArrowRight','PageUp','Backspace'].includes(e.key))show(i-1);else if(e.key==='n'||e.key==='N')notes.style.display=notes.style.display==='block'?'none':'block';else if(e.key==='f'||e.key==='F')document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();else if(e.key==='Home')show(0);else if(e.key==='End')show(slides.length-1)});
addEventListener('click',e=>{if(e.target.closest('#notes'))return;show(e.clientX<innerWidth/2?i+1:i-1)});
addEventListener('resize',fit);fit();
function paint(){if(!window.FOOD_SVG)return;document.querySelectorAll('.fd').forEach(el=>{const s=FOOD_SVG(el.dataset.k);if(s)el.innerHTML=s;})}
paint();show((parseInt(location.hash.slice(1))||1)-1);
""".replace('%NOTES%', json.dumps(NOTES, ensure_ascii=False))

html = (f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>سوق الفريج: عرض الخطة</title><style>{CSS}</style></head>'
        f'<body><div id="stage">{"".join(S)}</div><div id="notes"></div><div id="hud"></div><script src="art.js"></script><script src="foods.js"></script><script>{JS}</script></body></html>')
html = html.replace('«', '(').replace('»', ')').replace('…', '...')
open('/home/user/work/tchl418v2/deck/index.html', 'w', encoding='utf-8').write(html)
print('slides', len(S))
