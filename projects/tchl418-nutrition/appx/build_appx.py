# -*- coding: utf-8 -*-
"""Appendices booklet (A4) for the TCHL418 nutrition plan."""
import sys, base64, os
sys.path.insert(0, '/home/user/work/tchl418/deck')
from icons import *
ROOT = '/home/user/work/tchl418'
GAME = 'https://sjj2d.github.io/claude-tools-setup/nutrition-g2/'


def svg(w, h, inner, style=''):
    return f'<svg viewBox="0 0 {w} {h}" style="width:{w}px;height:{h}px;{style}">{inner}</svg>'


def ic(fn, s=1, box=120):
    return svg(box, box, fn(box / 2, box / 2, s))


def b64(p):
    return 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()


# extra "sometimes" foods
def chips(x=0, y=0, s=1):
    return g(x, y, s, f'<path d="M-30 -40 L30 -40 L26 40 L-26 40z" fill="{O}"/><path d="M-30 -40 L30 -40 L28 -30 L-28 -30z" fill="#c96a12"/><ellipse cx="0" cy="4" rx="16" ry="11" fill="{Y}"/><text x="0" y="32" text-anchor="middle" font-size="12" font-family="Almarai" font-weight="800" fill="#fff">شيبس</text>')


def candy(x=0, y=0, s=1):
    return g(x, y, s, f'<path d="M-40 -14 L-22 0 L-40 14z M40 -14 L22 0 L40 14z" fill="{P}"/><circle r="22" fill="{R}"/><path d="M-14 -10 Q0 0 -14 10 M0 -18 Q14 0 0 18" stroke="#fff" stroke-width="4" fill="none"/>')


def donut(x=0, y=0, s=1):
    return g(x, y, s, '<circle r="36" fill="#d99a5b"/><circle r="30" fill="#f2a3c2"/><circle r="11" fill="#fff8ec"/>'
             + ''.join(f'<rect x="{a}" y="{b}" width="8" height="3" rx="1.5" fill="{c}" transform="rotate({r} {a} {b})"/>' for a, b, c, r in [(-20, -14, Y, 30), (8, -22, B, -20), (14, 6, G, 60), (-16, 10, P, -40), (0, 16, Y, 10)]))


def cake(x=0, y=0, s=1):
    return g(x, y, s, f'<rect x="-34" y="-6" width="68" height="40" rx="6" fill="#f6d7a7"/><path d="M-34 -6 Q-26 8 -17 -6 Q-8 8 0 -6 Q8 8 17 -6 Q26 8 34 -6 V-16 H-34z" fill="#fff"/><rect x="-3" y="-38" width="6" height="22" fill="{B}"/><path d="M0 -48 Q6 -42 0 -38 Q-6 -42 0 -48" fill="{O}"/>')


def face(kind, c, x=0, y=0, s=1):
    mouth = {'sad': 'M-14 18 Q0 6 14 18', 'mid': 'M-14 14 H14', 'happy': 'M-16 8 Q0 26 16 8'}[kind]
    return g(x, y, s, f'<circle r="34" fill="#fff" stroke="{c}" stroke-width="5"/><circle cx="-11" cy="-8" r="4" fill="#1d2b24"/><circle cx="11" cy="-8" r="4" fill="#1d2b24"/><path d="{mouth}" stroke="#1d2b24" stroke-width="4" fill="none" stroke-linecap="round"/>')


CSS = """
@font-face{font-family:Lalezar;src:url(../deck/fonts/Lalezar-Regular.ttf)}
@font-face{font-family:Almarai;src:url(../deck/fonts/Almarai-Regular.ttf);font-weight:400}
@font-face{font-family:Almarai;src:url(../deck/fonts/Almarai-Bold.ttf);font-weight:700}
@font-face{font-family:Almarai;src:url(../deck/fonts/Almarai-ExtraBold.ttf);font-weight:800}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Almarai;color:#1d2b24;direction:rtl;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;padding:14mm 14mm 16mm;position:relative;overflow:hidden;page-break-after:always;background:#fff}
.page.cream{background:#fff8ec}
.hd{display:flex;justify-content:space-between;align-items:center;font:700 10pt Almarai;color:#8a7a5c;margin-bottom:6mm}
.hd .n{background:#1d2b24;color:#fff;border-radius:99px;padding:1.5mm 5mm;font-weight:800}
h1{font-family:Lalezar;font-weight:400;font-size:34pt;line-height:1.1}
h2{font-family:Lalezar;font-weight:400;font-size:19pt;margin:3mm 0 1.5mm}
p,li,td,th{font-size:11.5pt;line-height:1.55}
.sub{font-size:12pt;color:#55604f;margin:2mm 0 5mm}
.ft{position:absolute;bottom:7mm;left:14mm;right:14mm;display:flex;justify-content:space-between;font-size:8.5pt;color:#9a8b6c}
table{border-collapse:collapse;width:100%}
th{background:#1d2b24;color:#fff;font-weight:800;padding:2.2mm 2mm;font-size:11pt}
td{border:1.2px solid #d8cfb8;padding:2.2mm 2.5mm;vertical-align:middle}
.box{border:2px dashed #c9b98f;border-radius:4mm;padding:4mm 5mm;margin:3mm 0}
.grid{display:grid;gap:4mm}
.card{border-radius:5mm;border:2.5px solid #e8e0cf;background:#fff;text-align:center;padding:2mm 1mm 3mm;position:relative}
.card b{display:block;font-size:13pt;font-weight:800}
.line{display:inline-block;border-bottom:1.5px solid #8a7a5c;min-width:50mm;height:6mm}
.chk{display:inline-block;width:5mm;height:5mm;border:1.6px solid #1d2b24;border-radius:1mm;vertical-align:middle;margin-left:2mm}
.pill{display:inline-block;border-radius:99px;padding:1mm 4mm;color:#fff;font-weight:800;font-size:10.5pt}
.cut{border:1.5px dashed #b8a985}
.note{font-size:9.5pt;color:#7d715a}
"""

PAGES = []


def page(n, title, body, cream=False, sub=''):
    PAGES.append(f'<section class="page{" cream" if cream else ""}"><div class="hd"><span>صحني الملوّن · ملحقات الخطة المحددة · TCHL418</span>'
                 f'<span class="n">الملحق {n}</span></div><h1>{title}</h1>{f"<p class=sub>{sub}</p>" if sub else ""}{body}'
                 f'<div class="ft"><span>رحلة أبطال الغذاء الصحي · الصف الثاني الابتدائي</span><span>{n}</span></div></section>')


# ---- cover
cov = ''.join(f'<g transform="translate({300 + 230 * __import__("math").cos(__import__("math").radians(i * 45 - 90)):.0f} {300 + 230 * __import__("math").sin(__import__("math").radians(i * 45 - 90)):.0f})">{f}</g>'
              for i, f in enumerate([apple(0, 0, 1.1), carrot(0, 0, 1.1), milk(0, 0, 1), bread(0, 0, 1), fish(0, 0, 1.1), broccoli(0, 0, 1.1), dates(0, 0, 1.2), water(0, 0, .9)]))
toc = ''.join(f'<tr><td style="width:18mm;text-align:center;font-weight:800">{i}</td><td>{t}</td></tr>' for i, t in enumerate(
    ['ملصق «الصحن الملوّن» ومجموعاته الخمس', 'بطاقات الأطعمة المصورة', 'ورقة «محقق السكر»', 'ملصق غسل اليدين وقواعد المطبخ الصغير', 'مخطط ترتيب الصف ومحطاته ومسار الطوارئ',
     'نموذج الحساسية والموافقة', 'رسالة الأسرة وأفكار صناديق الغداء', 'جواز السفر الغذائي ومقياس «جربتها»', 'أدوات التقييم والمتابعة', 'لعبة «صحّون» الرقمية'], 1))
PAGES.append('<section class="page cream" style="text-align:center"><div class="hd"><span>TCHL418 · الصحة والسلامة والتغذية للأطفال</span><span class="n">المشروع 4 · الجزء الفردي</span></div>'
             f'{svg(600, 600, cov + mascot(300, 290, 1.25), "width:105mm;height:105mm;margin:0 auto;display:block")}'
             '<h1 style="font-size:46pt;color:#2e9e5b;margin-top:2mm">ملحقات الخطة المحددة</h1><h1 style="font-size:24pt">صحني الملوّن: رحلة أبطال الغذاء الصحي</h1>'
             '<p class="sub">أدوات جاهزة للطباعة والاستخدام في الصف: ملصقات، وبطاقات، وأوراق عمل، ونماذج، وأدوات تقييم</p>'
             f'<table style="width:150mm;margin:4mm auto 0;text-align:right;background:#fff">{toc}</table></section>')

# ---- 1 plate poster
groups = [('الخضراوات', G, 'تمنحنا الألياف والفيتامينات', [broccoli, carrot]), ('الفواكه', R, 'حلوة طبيعيًا ومنعشة', [apple, banana, dates]),
          ('الحبوب', Y, 'طاقة للعب والتعلم', [bread]), ('البروتين', P, 'تبني العضلات', [fish, egg]), ('الألبان', B, 'تقوّي العظام والأسنان', [milk, cheese])]
gl = ''
for t, c, d, fs in groups:
    icons_ = ''.join(svg(90, 90, f(45, 45, .9), 'width:17mm;height:17mm') for f in fs)
    gl += f'<div style="display:flex;align-items:center;gap:4mm;background:#fff;border-radius:5mm;padding:1mm 4mm;border-right:9mm solid {c}"><div style="flex:1"><b style="font-family:Lalezar;font-size:20pt;color:{c};font-weight:400">{t}</b><div style="font-size:11pt">{d}</div></div>{icons_}</div>'
page(1, 'الصحن الملوّن', f'<div style="display:flex;gap:8mm;align-items:center">{svg(520, 520, plate(260, 260, 2.4), "width:78mm;height:78mm;flex:none")}<div class="grid" style="flex:1">{gl}</div></div>'
     '<div class="box" style="margin-top:6mm;background:#fff"><h2 style="margin-top:0">أربع قواعد للبطل</h2><ul style="padding-right:6mm;columns:2">'
     '<li>نصف الصحن خضراوات وفواكه.</li><li>ربع الصحن حبوب، والأفضل الكاملة.</li><li>ربع الصحن بروتين.</li><li>كوب حليب أو لبن، والماء أفضل مشروب.</li></ul></div>'
     '<div style="display:flex;gap:5mm;margin-top:3mm"><div class="box" style="flex:1;border-color:#2e9e5b"><span class="pill" style="background:#2e9e5b">أطعمة كل يوم</span><p style="margin-top:2mm">تقوّي جسمي كل يوم: خضار، فواكه، خبز أسمر، تمر، لبن، بيض، سمك، ماء.</p></div>'
     '<div class="box" style="flex:1;border-color:#f08a24"><span class="pill" style="background:#f08a24">أطعمة أحيانًا</span><p style="margin-top:2mm">نأكلها قليلًا وفي المناسبات: حلوى، مشروبات غازية، عصائر معلبة، رقائق البطاطس.</p></div></div>'
     '<p class="note" style="margin-top:3mm">مقتبس بتصرف عن نموذج MyPlate (U.S. Department of Agriculture, n.d.). لا نصف أي طعام بأنه «سيئ»؛ نستخدم لغة «كل يوم» و«أحيانًا».</p>',
     cream=True, sub='ملصق بحجم A3 للصف، يُستخدم في الجلسة الأولى ويبقى معلقًا طوال الخطة.')

# ---- 2 food cards
every = [('تفاحة', apple, R), ('موز', banana, R), ('تمر', dates, R), ('عنب (مقطّع)', grapes, R), ('جزر', carrot, G), ('بروكلي', broccoli, G), ('خبز أسمر', bread, Y), ('سمك', fish, P),
         ('بيض', egg, P), ('لبن', milk, B), ('جبن', cheese, B), ('ماء', water, B)]
some = [('مشروب غازي', soda, O), ('عصير معلّب', juice, O), ('شيبس', chips, O), ('حلوى', candy, O), ('دونات', donut, O), ('كعكة', cake, O)]
cards = ''.join(f'<div class="card cut" style="border-color:{c}">{svg(130, 120, f(65, 60, 1.05), "width:24mm;height:22mm")}<b>{t}</b>'
                f'<span class="pill" style="background:{"#2e9e5b" if c != O else "#f08a24"};font-size:8.5pt;margin-top:1mm">{"كل يوم" if c != O else "أحيانًا"}</span></div>' for t, f, c in every + some)
page(2, 'بطاقات الأطعمة المصورة', f'<div class="grid" style="grid-template-columns:repeat(4,1fr);gap:2.5mm">{cards}</div>'
     '<p class="note" style="margin-top:3mm">تُطبع على ورق مقوّى وتُقص على الخط المتقطع. لون الإطار يدل على المجموعة: أحمر فواكه، أخضر خضراوات، أصفر حبوب، بنفسجي بروتين، أزرق ألبان وماء، برتقالي أطعمة أحيانًا. '
     'نسخة «اللعب» تُطبع دون شارة التصنيف ليصنّف التلاميذ بأنفسهم.</p>', sub='18 بطاقة للجلسة الأولى (الصحن الأرضي) وللاختبار المصور.')

# ---- 3 sugar detective
drinks = [('مشروب غازي', soda), ('عصير معلّب', juice), ('لبن', milk), ('ماء', water)]
rows = ''.join(f'<tr><td style="text-align:center">{svg(110, 110, f(55, 55, 1.0), "width:14mm;height:14mm")}<div style="font-weight:800">{t}</div></td>'
               '<td style="text-align:center"><span class="chk"></span>قليل <span class="chk"></span>كثير</td><td style="text-align:center;font-size:14pt">____ غ</td>'
               '<td style="text-align:center;font-size:14pt">____ ÷ 4 = ____</td><td>' + ''.join('<span style="display:inline-block;width:6mm;height:6mm;border:1.4px dashed #b8c3d1;margin:.4mm"></span>' for _ in range(10)) + '</td></tr>' for t, f in drinks)
page(3, 'ورقة «محقق السكر» 🔍', f'<div style="display:flex;gap:5mm;align-items:center">{svg(150, 150, magnifier(75, 75, 1.8), "width:28mm;height:28mm")}'
     '<div><p>اسم المحقق: <span class="line"></span></p><p style="margin-top:2mm">مهمتي: أكتشف كم مكعب سكر في كل مشروب.</p></div></div>'
     '<div class="box" style="background:#fff8ec"><b>طريقة الحل:</b> 1) أتوقع: قليل أم كثير؟ 2) أقرأ «السكريات» على الملصق بالغرامات. 3) أقسم على 4 (المكعب ≈ 4 غرامات). 4) ألوّن المكعبات.</div>'
     f'<table style="margin-top:3mm"><tr><th>المشروب</th><th>توقّعي</th><th>السكر على الملصق</th><th>عدد المكعبات</th><th>ألوّن المكعبات</th></tr>{rows}</table>'
     '<div style="display:flex;gap:5mm;margin-top:4mm"><div class="box" style="flex:1"><b>رتّب من الأقل سكرًا إلى الأكثر:</b><br><br>1) ________ 2) ________ 3) ________ 4) ________</div>'
     '<div class="box" style="flex:1"><b>كان توقّعي:</b> <span class="chk"></span>صحيحًا <span class="chk"></span>مختلفًا<br><br><b>أختار «ماء البطل» لأن:</b> ______________________</div></div>'
     '<p class="note">ملاحظة للمعلم: تُستخدم عبوات فارغة حقيقية فتختلف الأرقام بحسب العلامة التجارية والحجم؛ لذلك تُترك الخانات للتلميذ. سكر اللبن غير المحلّى طبيعي (لاكتوز) ويأتي مع الكالسيوم، '
     'وتوصي منظمة الصحة العالمية بأن تقل السكريات الحرة عن 10% من الطاقة اليومية (World Health Organization, 2015).</p>', sub='الجلسة الثانية · يُقيس الهدف المعرفي الثالث.')

# ---- 4 handwashing + kitchen rules
steps = [('بلّل يديك بالماء', '💧'), ('ضع الصابون', '🧼'), ('افرك الكفّين وظهر اليدين', '👐'), ('بين الأصابع والإبهام والأظافر', '🖐️'), ('اشطف جيدًا', '🚿'), ('جفّف بمنديل نظيف', '🧻')]
st = ''.join(f'<div class="card" style="border-color:{c}"><div style="position:absolute;top:-4mm;right:-2mm;width:11mm;height:11mm;border-radius:50%;background:{c};color:#fff;font:800 15pt Almarai;line-height:11mm">{i + 1}</div>'
             f'<div style="font-size:34pt">{e}</div><b>{t}</b></div>' for i, ((t, e), c) in enumerate(zip(steps, [B, G, O, P, B, R])))
rules = ['أغسل يديّ قبل لمس الطعام وبعده.', 'أستخدم أدوات محطتي البلاستيكية فقط.', 'آكل وأنا جالس، وأمضغ ببطء.', 'لا أتذوق طعامًا سقط على الأرض.', 'أسأل صديقي قبل أن أشاركه طعامي، فقد تكون عنده حساسية.']
page(4, 'يدان نظيفتان… مطبخ آمن', f'<h2>غسل اليدين في 6 خطوات (20 ثانية على الأقل)</h2><div class="grid" style="grid-template-columns:repeat(3,1fr);gap:6mm 4mm;margin-top:5mm">{st}</div>'
     '<div class="box" style="margin-top:5mm;background:#fff;text-align:center"><b style="font-size:14pt">⏳ 20 ثانية = غناء «سنة حلوة يا جميل» مرتين، أو مؤقت الرمل</b></div>'
     '<h2>قواعد مطبخ الأبطال الصغير</h2><ol style="padding-right:7mm">' + ''.join(f'<li style="font-size:13pt;margin-bottom:1.5mm">{r}</li>' for r in rules) + '</ol>'
     '<p class="note" style="margin-top:2mm">مبني على إرشادات غسل اليدين (Centers for Disease Control and Prevention, n.d.). يُعلّق عند محطة الغسل بحجم A3.</p>', cream=True,
     sub='الجلسة الثالثة · مرتبط بقائمة الرصد في الملحق 9.')

# ---- 5 classroom layout (big)
stx = [(200, 170, G, 'الصحن الملوّن'), (460, 170, R, 'محقق السكر'), (720, 170, O, 'المطبخ'), (330, 400, B, 'صندوق الغداء'), (590, 400, P, 'التذوق')]
lay = '<rect x="20" y="20" width="900" height="640" rx="24" fill="#fffdf8" stroke="#8a7a5c" stroke-width="6"/>'
lay += '<rect x="230" y="30" width="480" height="40" rx="8" fill="#1d2b24"/><text x="470" y="58" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="20" fill="#fff">السبورة ومكتب المعلم (قائمة الحساسية السرية)</text>'
for i, (x, y, c, t) in enumerate(stx, 1):
    lay += (f'<rect x="{x - 95}" y="{y - 50}" width="190" height="100" rx="18" fill="{c}"/><text x="{x}" y="{y - 6}" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="22" fill="#fff">محطة {i}</text>'
            f'<text x="{x}" y="{y + 24}" text-anchor="middle" font-family="Almarai" font-size="19" fill="#fff">{t}</text>'
            + ''.join(f'<circle cx="{x + dx}" cy="{y + dy}" r="17" fill="#ffe2b8" stroke="#c9a46a" stroke-width="2"/>' for dx, dy in [(-115, -25), (115, -25), (-115, 25), (115, 25)]))
lay += ('<rect x="780" y="520" width="130" height="130" rx="14" fill="#cfe9fb" stroke="#3a8fd8" stroke-width="3"/><text x="845" y="580" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="20" fill="#1d5f93">محطة الغسل</text><text x="845" y="606" text-anchor="middle" font-family="Almarai" font-size="16" fill="#1d5f93">صابون ومناديل</text>'
        + firstaid(100, 560, 1.4) + '<text x="100" y="625" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="18" fill="#e8553d">إسعافات + أرقام الطوارئ</text>'
        + '<rect x="200" y="520" width="150" height="70" rx="10" fill="#fff" stroke="#7b4fa0" stroke-width="3"/><text x="275" y="552" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="16" fill="#7b4fa0">ثلاجة صغيرة</text><text x="275" y="575" text-anchor="middle" font-family="Almarai" font-size="14" fill="#7b4fa0">طعام بارد + دواء الحساسية</text>'
        + '<defs><marker id="a2" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#2e9e5b"/></marker></defs>'
        + '<path d="M80 290 H880 M470 490 V630 H760" stroke="#2e9e5b" stroke-width="6" stroke-dasharray="16 10" fill="none" marker-end="url(#a2)"/>'
        + '<text x="470" y="282" text-anchor="middle" font-family="Almarai" font-weight="800" font-size="18" fill="#2e9e5b">ممر حركة بعرض متر</text>'
        + '<rect x="912" y="560" width="14" height="90" fill="#2e9e5b"/><text x="890" y="510" text-anchor="end" font-family="Almarai" font-weight="800" font-size="18" fill="#2e9e5b">الباب: مسار الإخلاء</text>')
page(5, 'ترتيب الصف ومسار الطوارئ', svg(940, 680, lay, 'width:182mm;height:132mm') +
     '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:4mm">'
     '<div class="box"><b>التنظيم:</b> 5 محطات × 4 تلاميذ، والتدوير كل 7 دقائق بإشارة صوتية، ومفرش وأدوات لكل محطة، والأرضية جافة.</div>'
     '<div class="box"><b>الحركة:</b> ممر بعرض متر يبقى خاليًا من الحقائب، ومحطة الغسل قرب الباب، والطريق إلى الباب واضح دائمًا.</div>'
     '<div class="box"><b>الطوارئ:</b> صندوق إسعافات ظاهر، وأرقام الممرضة والإدارة والإسعاف معلّقة، ومكان معروف لأدوية الحساسية.</div>'
     '<div class="box"><b>الأدوار:</b> قائد محطة يذكّر بالقواعد، ومسؤول نظافة، ومسؤول وقت؛ والمعلم يتنقّل ويراقب محطة المطبخ عن قرب.</div></div>',
     sub='مخطط للجلستين الثالثة والرابعة (المحطات) قابل للتعديل حسب مساحة الصف.')

# ---- 6 allergy + consent form
alg = ['الحليب ومشتقاته', 'البيض', 'القمح / الجلوتين', 'السمسم', 'السمك', 'الفراولة أو الكيوي', 'المكسرات (مستبعدة من الأنشطة)', 'أخرى: ____________']
page(6, 'نموذج الحساسية والموافقة',
     '<p>ولي الأمر الكريم، تتضمن وحدة «صحني الملوّن» تذوقًا خفيفًا لفواكه وخضراوات وأطعمة صحية داخل الصف. نرجو تعبئة النموذج وإعادته <b>قبل موعد الجلسة الأولى بأسبوع</b>. '
     'تُحفظ المعلومات بسرية لدى المعلم والممرضة المدرسية فقط.</p>'
     '<table style="margin-top:4mm"><tr><td style="width:45mm"><b>اسم التلميذ</b></td><td></td><td style="width:25mm"><b>الصف</b></td><td style="width:30mm"></td></tr></table>'
     '<h2>هل لدى طفلكم حساسية أو عدم تحمّل لأي مما يلي؟</h2><div style="columns:2;font-size:12pt;line-height:2.1">' + ''.join(f'<div><span class="chk"></span>{a}</div>' for a in alg) + '</div>'
     '<p style="margin-top:2mm"><span class="chk"></span>لا توجد حساسية معروفة.</p>'
     '<table style="margin-top:4mm"><tr><td style="width:60mm"><b>ما الأعراض المتوقعة؟</b></td><td></td></tr><tr><td><b>الدواء ومكان حفظه (إن وُجد)</b></td><td></td></tr>'
     '<tr><td><b>أطعمة لا يتناولها الطفل لأسباب صحية أو أسرية</b></td><td></td></tr><tr><td><b>هاتف التواصل في الطوارئ</b></td><td></td></tr></table>'
     '<h2>الموافقة</h2><p><span class="chk"></span>أوافق على مشاركة طفلي في تذوق الأطعمة المذكورة في رسالة الأسرة، مع العلم أن التذوق اختياري ولا يُجبر عليه الطفل.</p>'
     '<p><span class="chk"></span>أوافق على المشاركة مع تقديم بديل آمن لطفلي، وهو: ______________________</p>'
     '<p><span class="chk"></span>لا أوافق على التذوق، ويشارك طفلي في بقية الأنشطة.</p>'
     '<div style="display:flex;gap:10mm;margin-top:6mm"><p>اسم ولي الأمر: <span class="line"></span></p><p>التوقيع: <span class="line" style="min-width:35mm"></span></p><p>التاريخ: <span class="line" style="min-width:25mm"></span></p></div>'
     '<div class="box" style="margin-top:5mm;background:#fff3f0;border-color:#e8553d"><b>إجراء المعلم:</b> تُنقل الحالات إلى «قائمة الحساسية السرية» على مكتب المعلم، وتُراجع مع الممرضة، وتُجهّز البدائل قبل كل جلسة تذوق. '
     'الأطعمة جميعها حلال وطازجة، وخالية من المكسرات.</div>', sub='يُرسل للأسر قبل الخطة بأسبوع · شرط للمشاركة في التذوق.')

# ---- 7 family letter + lunchbox ideas
ideas = [('الأحد', 'خبز أسمر مع جبن وخيار', 'تفاحة', 'ماء'), ('الإثنين', 'بيضة مسلوقة وخبز', 'تمر (3 حبات)', 'لبن'), ('الثلاثاء', 'ساندويتش لبنة وطماطم', 'موز', 'ماء'),
         ('الأربعاء', 'خبز مع حمّص وجزر', 'عنب مقطّع أرباعًا', 'ماء'), ('الخميس', 'تونة مع خبز أسمر', 'برتقالة', 'حليب')]
page(7, 'رسالة إلى الأسرة',
     '<div style="display:flex;gap:6mm;align-items:flex-start">' + svg(260, 230, mascot(130, 100, .7), 'width:40mm;height:36mm;flex:none') +
     '<div><p>ولي الأمر الكريم، السلام عليكم ورحمة الله،</p><p>يبدأ طفلكم مع زملائه رحلة «صحني الملوّن» لتعلّم التغذية الصحية بطريقة ممتعة. وفي نهاية الأسبوع الأول نطلق <b>تحدي الأسرة لمدة أسبوعين</b>: '
     'يحصل طفلكم على ختم في «جواز السفر الغذائي» كل يوم يأتي فيه بصندوق غداء متوازن يحتوي على: <b>حبوب + بروتين أو ألبان + فاكهة أو خضار + ماء</b>.</p></div></div>'
     '<h2>أفكار بسيطة من مطبخ البيت</h2><table><tr><th>اليوم</th><th>الأساسي</th><th>فاكهة / خضار</th><th>المشروب</th></tr>' +
     ''.join(f'<tr><td style="font-weight:800">{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in ideas) + '</table>'
     '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:4mm">'
     '<div class="box"><b>نصائح:</b><ul style="padding-right:5mm"><li>دعوا طفلكم يختار الفاكهة بنفسه.</li><li>قدّموا الماء بدل العصير المعلّب.</li><li>كرّروا الطعام الجديد بلطف ودون إجبار.</li></ul></div>'
     '<div class="box"><b>للسلامة:</b><ul style="padding-right:5mm"><li>يُقطّع العنب أرباعًا طوليًا.</li><li>يُحفظ الصندوق باردًا قدر الإمكان.</li><li>لا مكسرات في صناديق الصف.</li></ul></div></div>'
     '<p style="margin-top:3mm">ولا يُشترط شراء أي شيء خاص؛ المهم التوازن لا التكلفة. ونسعد بمشاركتكم في <b>مهرجان الصحن الملوّن</b> نهاية التحدي.</p><p style="margin-top:2mm">مع خالص التقدير، معلم الصف</p>',
     cream=True, sub='تُرسل في الجلسة الرابعة مع جواز السفر الغذائي.')

# ---- 8 passport + tasting scale
days = ''.join(f'<div class="card" style="height:25mm;border-color:#7b4fa0"><b style="font-size:11pt">اليوم {i}</b><div style="width:14mm;height:14mm;border-radius:50%;border:2px dashed #c9b98f;margin:1.5mm auto 0"></div></div>' for i in range(1, 11))
foods = [('جزر', carrot), ('بروكلي', broccoli), ('خيار', None), ('تمر', dates), ('عنب مقطّع', grapes)]
taste = ''.join(f'<tr><td style="text-align:center">{svg(100, 100, f(50, 50, .9), "width:11mm;height:11mm") if f else "🥒"} <b style="vertical-align:middle">{t}</b></td>'
                + ''.join(f'<td style="text-align:center">{svg(90, 90, face(k, c, 45, 45, 1.1), "width:11mm;height:11mm")}</td>' for k, c in [('sad', '#9a8b6c'), ('mid', '#f5b82e'), ('happy', '#2e9e5b')]) + '</tr>' for t, f in foods)
page(8, 'جواز السفر الغذائي', '<div style="display:flex;gap:5mm;align-items:center">' + svg(120, 120, passport(60, 60, 1.3), 'width:22mm;height:22mm') +
     '<p>اسم البطل: <span class="line"></span> &nbsp; الصف: <span class="line" style="min-width:20mm"></span></p></div>'
     '<p style="margin:2mm 0">أحصل على ختم كل يوم أُحضر فيه صندوقًا متوازنًا: حبوب + بروتين أو ألبان + فاكهة أو خضار + ماء.</p>'
     f'<div class="grid" style="grid-template-columns:repeat(5,1fr);gap:3mm">{days}</div>'
     '<p class="note" style="margin-top:2mm">الهدف: 6 أختام على الأقل من 10 (3 أيام أسبوعيًا). الختم للصندوق المتوازن لا لكلفته.</p>'
     '<h2>مقياس «جربتها» 😋 · ألوّن الوجه الذي يعبّر عني</h2><table><tr><th>الطعام</th><th>لم أجرّبها</th><th>جربتها</th><th>أحببتها</th></tr>'
     + taste + '</table><p class="note" style="margin-top:2mm">التذوق اختياري دائمًا؛ تلوين «لم أجربها» إجابة مقبولة ولا يُعلّق عليها. يُعاد التقديم بلطف في المهرجان (Cooke, 2007).</p>',
     sub='الجلسة الرابعة وأسبوعا التحدي · الجلسة الثالثة والمهرجان.')

# ---- 9 assessment tools (2 pages)
pt = [(apple, 'تفاحة'), (soda, 'مشروب غازي'), (bread, 'خبز أسمر'), (candy, 'حلوى'), (milk, 'لبن'), (chips, 'شيبس'), (broccoli, 'بروكلي'), (fish, 'سمك')]
ptc = ''.join(f'<div class="card">{svg(110, 100, f(55, 50, .95), "width:22mm;height:20mm")}<b style="font-size:11pt">{t}</b>'
              f'<div style="font-size:9.5pt;margin-top:1mm"><span class="chk"></span>كل يوم <span class="chk"></span>أحيانًا</div>'
              '<div style="display:flex;gap:1.2mm;justify-content:center;margin-top:1.5mm">' + ''.join(f'<span style="width:4.5mm;height:4.5mm;border-radius:50%;border:1.5px solid {c}"></span>' for c in [R, G, Y, P, B]) + '</div></div>' for f, t in pt)
hw = ['يبلّل يديه', 'يضع الصابون', 'يفرك الكفين وظهر اليدين', 'بين الأصابع والإبهام والأظافر', 'يفرك 20 ثانية', 'يشطف ويجفف بمنديل']
kr = ['يغسل يديه قبل لمس الطعام', 'يستخدم أدوات محطته فقط', 'يأكل جالسًا', 'لا يتذوق ما سقط', 'يسأل قبل مشاركة الطعام']
chk = lambda items, title: (f'<table style="font-size:10pt"><tr><th style="text-align:right">{title}</th>' + ''.join(f'<th style="width:15mm;font-size:9pt">تلميذ {i}</th>' for i in range(1, 6)) + '</tr>'
                            + ''.join(f'<tr><td style="font-size:10.5pt;padding:1.4mm 2mm">{x}</td>' + '<td></td>' * 5 + '</tr>' for x in items) + '</table>')
rub = [('التنوع', 'لون واحد أو لونان', '3 ألوان', '4 ألوان فأكثر'), ('المجموعات', 'مجموعة أو مجموعتان', '3 مجموعات', 'حبوب + بروتين/ألبان + فاكهة/خضار'),
       ('المشروب', 'مشروب غازي أو عصير معلب', 'عصير طبيعي', 'ماء أو حليب/لبن'), ('السلامة', 'لا يذكر أي قاعدة', 'يذكر قاعدة واحدة', 'يذكر غسل اليدين وسؤال الحساسية')]
page(9, 'أدوات التقييم والمتابعة (1)', '<h2>أ) الاختبار المصور القبلي والبعدي</h2><p style="font-size:10.5pt">ضع ✓ في «كل يوم» أو «أحيانًا»، ثم لوّن دائرة مجموعة الصحن (أحمر فواكه، أخضر خضراوات، أصفر حبوب، بنفسجي بروتين، أزرق ألبان). '
     'الطعام «أحيانًا» لا يُلوَّن له مجموعة.</p>'
     f'<div class="grid" style="grid-template-columns:repeat(4,1fr);gap:3mm;margin-top:2mm">{ptc}</div>'
     '<p class="note" style="margin-top:1.5mm">المعيار: 8 من 10 للتصنيف و6 من 8 للتمييز. يطبق في الجلسة الأولى ونهاية الأسبوع الثاني، ويقارن الأداء لقياس التغير.</p>'
     '<h2>ب) تقرير اللعبة الرقمية</h2><table><tr><th>التلميذ</th><th>الصحن الملوّن ⭐</th><th>محقق السكر ⭐</th><th>صندوق الغداء ⭐</th><th>يحتاج دعمًا في</th></tr>' + '<tr><td style="height:9mm"></td><td></td><td></td><td></td><td></td></tr>' * 5 + '</table>',
     sub='تقيس الأهداف المعرفية (الأهداف 1 إلى 4).')
page('9 (تابع)', 'أدوات التقييم والمتابعة (2)', '<h2>ج) قائمتا الرصد (✓ أدّى · ○ يحتاج تدريبًا)</h2><div class="grid" style="grid-template-columns:1fr;gap:4mm">' + chk(hw, 'غسل اليدين') + chk(kr, 'قواعد المطبخ الصغير') + '</div>'
     '<h2>د) سلّم تقدير صندوق الغداء</h2><table><tr><th>المعيار</th><th>1 · بداية</th><th>2 · يقترب</th><th>3 · بطل</th></tr>'
     + ''.join(f'<tr><td style="font-weight:800">{a}</td><td>{b}</td><td>{c}</td><td style="background:#eef8f1">{d}</td></tr>' for a, b, c, d in rub) + '</table>'
     '<p class="note" style="margin-top:1.5mm">الدرجة من 12؛ والصندوق «متوازن» عند 9 فأكثر. يُطبّق على رسم الصندوق في الجلسة الرابعة وعلى صور الصناديق الحقيقية خلال التحدي.</p>',
     sub='تقيس الأهداف المهارية والسلوكية (الأهداف 4 إلى 7).')
page('9 (تابع)', 'أدوات التقييم والمتابعة (3)', '<h2>هـ) بطاقة ملاحظات الأسرة</h2><div class="box cut" style="background:#fff8ec"><p>1. هل طلب طفلك طعامًا صحيًا جديدًا في البيت؟ <span class="chk"></span>نعم <span class="chk"></span>أحيانًا <span class="chk"></span>لا</p>'
     '<p>2. هل يغسل طفلك يديه قبل الأكل دون تذكير؟ <span class="chk"></span>نعم <span class="chk"></span>أحيانًا <span class="chk"></span>لا</p>'
     '<p>3. هل قلّ طلب طفلك للمشروبات الغازية والعصائر المعلبة؟ <span class="chk"></span>نعم <span class="chk"></span>قليلًا <span class="chk"></span>لا</p><p>تعليق: ____________________________________________</p></div>'
     '<h2>و) سجل الملاحظة والمتابعة</h2><table><tr><th>التاريخ</th><th>التلميذ</th><th>الملاحظة (جوع، تعب، رفض متكرر…)</th><th>الإجراء</th></tr>' + '<tr><td style="height:10mm"></td><td></td><td></td><td></td></tr>' * 6 + '</table>'
     '<p class="note" style="margin-top:1.5mm">يُحفظ السجل بسرية، والإحالة إلى المرشد والممرضة تتم بهدوء ودون إحراج الطفل.</p>'
     '<h2>ز) ملخص المتابعة بعد الخطة</h2><table><tr><th>المؤشر</th><th>قبل</th><th>بعد</th><th>النتيجة المتوقعة</th></tr>'
     '<tr><td>نسبة من صنّفوا 8 من 10 فأكثر</td><td></td><td></td><td>80%</td></tr><tr><td>نسبة من جمعوا 6 أختام فأكثر</td><td>—</td><td></td><td>70%</td></tr>'
     '<tr><td>نسبة من أدّوا خطوات الغسل كاملة</td><td></td><td></td><td>دون تذكير نهاية الأسبوع 2</td></tr><tr><td>نسبة من جربوا طعامًا جديدًا</td><td>—</td><td></td><td>أغلب التلاميذ</td></tr></table>',
     sub='تقيس الأثر في البيت والهدف الوجداني، وتدعم المتابعة الفردية.')

# ---- 10 game
qr = b64(f'{ROOT}/deck/img/qr_game.png')
shots = [p for p in ['home.png', 'plate.png', 'sugar.png', 'lunchbox.png', 'certificate.png'] if os.path.exists(f'{ROOT}/qa/game/{p}')]
shots_html = ''.join(f'<img src="{b64(f"{ROOT}/qa/game/{p}")}" style="width:100%;border-radius:3mm;border:1.5px solid #e8e0cf">' for p in shots[:4])
page(10, 'لعبة «صحّون» الرقمية 🎮', f'<div style="display:flex;gap:8mm;align-items:center"><img src="{qr}" style="width:48mm;height:48mm">'
     f'<div><p style="font-size:13pt">امسح الرمز أو افتح الرابط:</p><p dir="ltr" style="font:800 11pt monospace;text-align:left;margin:2mm 0">{GAME}</p>'
     '<p>تعمل على المتصفح في الحاسوب واللوحي والهاتف، دون تسجيل أو جمع بيانات. صُممت خصيصًا لهذه الخطة.</p></div></div>'
     '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:5mm">'
     '<div class="box"><b style="color:#2e9e5b">المهمة 1: الصحن الملوّن</b><p>يسحب الطفل الأطعمة إلى مجموعاتها، ويميّز «كل يوم» من «أحيانًا».</p></div>'
     '<div class="box"><b style="color:#e8553d">المهمة 2: محقق السكر</b><p>يقسم غرامات السكر على 4 ويبني برج المكعبات ويرتب المشروبات.</p></div>'
     '<div class="box"><b style="color:#3a8fd8">المهمة 3: صندوق الغداء</b><p>يبني صندوقًا ويراقب مقياس التوازن، مع رسائل سلامة وشهادة بطل.</p></div></div>'
     f'<div class="grid" style="grid-template-columns:1fr 1fr;gap:3mm;margin-top:4mm;width:150mm;margin-inline:auto">{shots_html}</div>'
     '<p class="note" style="margin-top:3mm">طريقة الاستخدام: أزواج على جهاز واحد في الجلسة الرابعة (15 دقيقة)، ويسجل المعلم النجوم في تقرير اللعبة (الملحق 9-د).</p>',
     cream=True, sub='الجلستان الثانية والرابعة · تغذية راجعة فورية.')

html = f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(PAGES)}</body></html>'
open(f'{ROOT}/appx/appx.html', 'w', encoding='utf-8').write(html)
print('pages', len(PAGES))
