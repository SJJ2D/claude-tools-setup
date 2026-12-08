# -*- coding: utf-8 -*-
"""v2 appendices booklet (A4), «سوق الفريج» souq identity, data shared with SPEC.md / game."""
import base64, os
ROOT = '/home/user/work/tchl418v2'
GAME = 'https://sjj2d.github.io/claude-tools-setup/breakfast-market/'
TEAL, INK, PAPER = '#0E5E6F', '#13262B', '#FBF6EE'
PC = {'طاقة': '#F2A93B', 'بناء': '#D9483B', 'وقاية': '#3FA35B', 'ماء': '#3BA7D9', 'أحيانًا': '#8E7CC3'}
JOB = {'طاقة': 'تعطيني قوة للعب والتعلم', 'بناء': 'تبني عضلاتي وعظامي', 'وقاية': 'تحميني وتقوّي مناعتي', 'ماء': 'يروي جسمي وينشّط تركيزي'}

# (art key, name, part, price, stall)
ITEMS = [('khubz_asmar', 'خبز أسمر', 'طاقة', 100, 'المخبز'), ('tannour', 'خبز تنّور', 'طاقة', 100, 'المخبز'), ('shofan', 'شوفان', 'طاقة', 150, 'المخبز'),
         ('croissant', 'كرواسون بالشوكولاتة', 'أحيانًا', 250, 'المخبز'),
         ('bayda', 'بيضة مسلوقة', 'بناء', 100, 'البروتين والألبان'), ('jibn', 'جبن', 'بناء', 150, 'البروتين والألبان'), ('labna', 'لبنة', 'بناء', 150, 'البروتين والألبان'),
         ('laban', 'لبن', 'بناء', 100, 'البروتين والألبان'), ('bajilla', 'باجلا', 'بناء', 200, 'البروتين والألبان'), ('nakhi', 'نخي', 'بناء', 200, 'البروتين والألبان'),
         ('khiyar', 'خيار', 'وقاية', 50, 'الخضار والفواكه'), ('tamatim', 'طماطم', 'وقاية', 50, 'الخضار والفواكه'), ('tamr', 'تمر', 'وقاية', 100, 'الخضار والفواكه'),
         ('mawz', 'موز', 'وقاية', 100, 'الخضار والفواكه'), ('burtuqala', 'برتقالة', 'وقاية', 100, 'الخضار والفواكه'), ('tuffaha', 'تفاحة', 'وقاية', 100, 'الخضار والفواكه'),
         ('maa', 'ماء', 'ماء', 50, 'المشروبات'), ('haleeb', 'حليب', 'بناء', 150, 'المشروبات'), ('aseer', 'عصير معلّب', 'أحيانًا', 200, 'المشروبات'),
         ('ghazi', 'مشروب غازي', 'أحيانًا', 250, 'المشروبات'),
         ('chips', 'شيبس', 'أحيانًا', 200, 'بسطة «أحيانًا»'), ('halwa', 'حلوى', 'أحيانًا', 150, 'بسطة «أحيانًا»'), ('donut', 'دونات', 'أحيانًا', 250, 'بسطة «أحيانًا»')]
STALLS = [('المخبز', '#F2A93B'), ('البروتين والألبان', '#D9483B'), ('الخضار والفواكه', '#3FA35B'), ('المشروبات', '#3BA7D9'), ('بسطة «أحيانًا»', '#8E7CC3')]
ORDERS = [('فطور يوم الرياضة', 'عندي سباق اليوم! أريد صنفين من «طاقة».', 'صنفان من الطاقة', 500, 'ball'),
          ('صديقي عنده حساسية من البيض', 'اختاروا فطورًا آمنًا لصديقي.', 'بلا بيض', 500, 'noegg'),
          ('فطور بميزانية صغيرة', 'معي 400 فلس فقط.', 'الميزانية 400 فلس', 400, 'purse'),
          ('فطور بلا سكر مضاف', 'لا عصير معلّب ولا مشروب غازي ولا حلويات.', 'بلا سكر مضاف', 500, 'nosugar'),
          ('فطور سريع للحافلة', 'آكله بيدي في الطريق.', 'بلا باجلا ولا نخي ولا شوفان', 500, 'bus'),
          ('أخي لا يحب الخضار', 'جزء «وقاية» يكون فاكهة.', 'الوقاية من الفاكهة', 500, 'fruit')]


def F(k, s=90, extra=''):
    return f'<span class="fd" data-k="{k}" style="width:{s}px;height:{s}px;{extra}"></span>'


def b64(p):
    return 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode() if os.path.exists(p) else ''


def awn(c, n=14, h=46, w=600):
    sw = w / n
    return (f'<svg viewBox="0 0 {w} {h}" preserveAspectRatio="none" style="width:100%;height:{h}px;display:block">'
            + ''.join(f'<rect x="{i * sw:.1f}" y="0" width="{sw + .5:.1f}" height="{h - 14}" fill="{c if i % 2 == 0 else "#fff"}"/><path d="M{i * sw:.1f} {h - 15} a{sw / 2:.1f} 14 0 0 0 {sw:.1f} 0z" fill="{c if i % 2 == 0 else "#fff"}"/>' for i in range(n))
            + '</svg>')


CSS = """
@font-face{font-family:Marhey;src:url(../fonts/Marhey-Bold.ttf);font-weight:700}
@font-face{font-family:Plex;src:url(../fonts/PlexArabic-Regular.ttf);font-weight:400}
@font-face{font-family:Plex;src:url(../fonts/PlexArabic-SemiBold.ttf);font-weight:600}
@font-face{font-family:Plex;src:url(../fonts/PlexArabic-Bold.ttf);font-weight:700}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Plex;color:#13262B;direction:rtl;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;padding:13mm 13mm 15mm;position:relative;overflow:hidden;page-break-after:always;background:#fff}
.page.cream{background:#FBF6EE}
.hd{display:flex;justify-content:space-between;align-items:center;font:600 9.5pt Plex;color:#8b7d63;margin-bottom:5mm}
.hd .n{position:relative;background:#0E5E6F;color:#fff;font:700 11pt Marhey;padding:1.2mm 5mm 1.6mm 8mm;border-radius:2mm 5mm 5mm 2mm}
.hd .n::after{content:"";position:absolute;left:2.4mm;top:50%;width:2.2mm;height:2.2mm;margin-top:-1.1mm;border-radius:50%;background:#fff}
.ft{position:absolute;bottom:7mm;left:13mm;right:13mm;display:flex;justify-content:space-between;font:400 8pt Plex;color:#a1927a}
h1{font:700 27pt/1.25 Marhey;color:#0E5E6F}
h2{font:700 15pt/1.3 Marhey;color:#0E5E6F;margin:3mm 0 1.5mm}
p,li,td,th{font-size:10.5pt;line-height:1.6}
.sub{font-size:11pt;color:#4d5a5c;margin:1.5mm 0 4mm}
.use{background:#eef6f6;border-radius:3mm;padding:2.5mm 4mm;font-size:9.5pt;line-height:1.55;margin-bottom:4mm}
.use b{color:#0E5E6F}
.fd{display:inline-block;vertical-align:middle}
.icon svg{width:100%;height:100%;display:block}
.fd svg{width:100%;height:100%;display:block;overflow:visible}
table{border-collapse:collapse;width:100%}
th{background:#0E5E6F;color:#fff;font-weight:700;padding:1.6mm 2mm;border:.3mm solid #0E5E6F}
td{border:.3mm solid #cfc6b4;padding:1.4mm 2mm;vertical-align:top}
.cut{border:.5mm dashed #b9ad97}
.lbl{display:inline-block;color:#fff;border-radius:99px;padding:.6mm 3.5mm;font:700 9pt Plex}
.box{display:inline-block;width:5mm;height:5mm;border:.4mm solid #13262B;border-radius:1mm;vertical-align:middle}
.tight td{padding:0 2mm;line-height:1.3}
.line{border-bottom:.35mm dotted #8b7d63;display:inline-block;min-width:40mm;height:6mm}
"""

P = []


def page(n, title, sub, body, use='', cream=False, label=None):
    P.append(f'<section class="page{" cream" if cream else ""}"><div class="hd"><span>TCHL418 · سوق الفريج: فطوري يصنع يومي · الملحقات والوسائل</span><span class="n">{label or "الملحق " + str(n)}</span></div>'
             f'<h1>{title}</h1>' + (f'<p class="sub">{sub}</p>' if sub else '') + (f'<div class="use">{use}</div>' if use else '') + body
             + '<div class="ft"><span>إعداد: سجاد مهدي عبدالله الصياد</span><span>للطباعة على A4 · يُقصّ على الخط المتقطع</span></div></section>')


# ───── cover / index
idx = ['ملصق «الفطور المتوازن» وأجزاؤه الأربعة', 'بطاقات أطعمة الفطور المصورة (24 بطاقة)', 'لافتات البسطات وبطاقات الأسعار والنقود الورقية', 'بطاقات الطلب الست',
       'قائمة التسوق وبطاقة «ميزان الفطور»', 'مقياس «جربتها»', 'بطاقة الخروج «صينيتي للغد»', 'رسالة الأسرة وتقويم «أسبوع الفطور البطل» وبطاقة الأسرة',
       'أدوات التقييم: قائمة الرصد، سلّم تقدير الصينية، سجل الملاحظة', 'نموذج الحساسية والموافقة', 'مخطط ترتيب الصف ومسار الطوارئ', 'لعبة «سوق الفطور» الرقمية']
used = ['الاستهلال والنشاط 1', 'النشاط 1', 'النشاط 2', 'النشاط 2', 'النشاط 2', 'النشاط 3', 'الختام', 'الختام والمتابعة', 'كل الأنشطة', 'قبل الحصة', 'قبل الحصة', 'الختام والمتابعة']
P.append('<section class="page cream" style="padding:0">'
         + f'<div style="position:absolute;top:0;left:0;right:0">{awn(TEAL, 16, 70)}</div>'
         + '<div style="padding:34mm 16mm 0">'
         + '<span class="lbl" style="background:#F2A93B;font-size:11pt">الخطة المحددة · التغذية الصحية · الصف الثالث</span>'
         + '<h1 style="font-size:46pt;margin-top:4mm">سوق الفريج</h1><h1 style="font-size:24pt;color:#D9483B;margin-top:-1mm">الملحقات والوسائل التعليمية</h1>'
         + f'<div style="display:flex;gap:3mm;margin:6mm 0 7mm">{"".join(F(k, 64) for k in ["tannour", "bayda", "laban", "tamr", "khiyar", "maa"])}</div>'
         + '<table style="background:#fff"><tr><th style="width:12%">الملحق</th><th>المحتوى</th><th style="width:26%">يُستخدم في</th></tr>'
         + ''.join(f'<tr><td style="text-align:center;font-weight:700">{i + 1}</td><td>{t}</td><td>{u}</td></tr>' for i, (t, u) in enumerate(zip(idx, used))) + '</table>'
         + '<p style="font-size:9.5pt;color:#6b6152;margin-top:4mm">الأسعار بالفلس (لعب تعليمي). الميزانية 500 فلس ما لم تحدد بطاقة الطلب غير ذلك. جميع الرسوم أصلية أُعدّت لهذه الخطة.</p>'
         + '<p style="font-size:10pt;margin-top:3mm"><b>إعداد:</b> سجاد مهدي عبدالله الصياد · 202102571 · مقرر TCHL418</p></div></section>')

# ───── A1 poster
quad = ''
for p, ks in [('طاقة', ['tannour', 'khubz_asmar', 'shofan']), ('بناء', ['bayda', 'laban', 'bajilla']), ('وقاية', ['khiyar', 'tamr', 'burtuqala']), ('ماء', ['maa'])]:
    quad += (f'<div style="background:{PC[p]};border-radius:7mm;padding:5mm;color:#fff;text-align:center;height:76mm;display:flex;flex-direction:column;justify-content:space-between">'
             f'<div style="font:700 30pt/1.1 Marhey">{p}</div><div style="background:#fff;border-radius:5mm;padding:2mm;display:flex;justify-content:center;gap:1mm">{"".join(F(k, 78 if len(ks) > 1 else 92) for k in ks)}</div>'
             f'<div style="font:700 13pt Plex">{JOB[p]}</div></div>')
page(1, 'فطوري المتوازن', 'الفطور المتوازن يجمع الأجزاء الأربعة: طاقة + بناء + وقاية + ماء.',
     f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:5mm">{quad}</div>'
     f'<div style="margin-top:5mm;border:.8mm dashed #8E7CC3;border-radius:6mm;padding:4mm 6mm;display:flex;align-items:center;gap:4mm;background:#f5f2fb">'
     f'{F("ghazi", 62)}{F("donut", 62)}{F("chips", 62)}<div><div style="font:700 17pt Marhey;color:#8E7CC3">«أحيانًا»</div><p style="font-size:12pt">نستمتع بها قليلًا، لا كل صباح. ليست «سيئة»، لكنها لا تبني فطورًا متوازنًا.</p></div></div>'
     '<p style="text-align:center;font:700 13pt Plex;margin-top:5mm;color:#0E5E6F">سؤال الصباح: «ماذا أعطاك فطورك اليوم؟»</p>',
     use='<b>الاستخدام:</b> يُطبع بحجم A3 ويعلّق قرب السفرة طوال الحصة وأسبوع المتابعة. الألوان ثابتة في كل الوسائل والتقويم واللعبة. النموذج مبسّط ومقتبس من مجموعات MyPlate (U.S. Department of Agriculture, n.d.).')

# ───── A2 food cards (23 items + 1 blank)
cards = ITEMS + [(None, 'ارسم طعامًا من فطور بيتك', None, None, None)]
for half, title in [(cards[:12], 'بطاقات أطعمة الفطور (1 من 2)'), (cards[12:], 'بطاقات أطعمة الفطور (2 من 2)')]:
    grid = ''.join(f'<div class="cut" style="height:54mm;border-radius:4mm;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff">'
                   + (F(k, 120) if k else '<div style="width:110px;height:110px;border:.6mm dashed #b9ad97;border-radius:4mm"></div>')
                   + f'<div style="font:700 {13 if k else 10.5}pt Plex;margin-top:2mm;text-align:center;padding:0 2mm">{nm}</div></div>' for k, nm, *_ in half)
    page(2, title, '', f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4mm">{grid}</div>',
         use='<b>الاستخدام:</b> تُطبع على ورق مقوّى وتُغلّف وتُقص. لا تحمل البطاقة لون جزئها حتى يفكر التلميذ ويبرر بنفسه؛ مفتاح الإجابة في الملحق 9-أ. البطاقة الأخيرة فارغة ليرسم التلميذ طعامًا من بيته (اختياريًا).' if half is cards[:12] else '')

# ───── A3 stall signs + money, then price tags
signs = ''.join(f'<div style="border-radius:0 0 5mm 5mm;overflow:hidden;box-shadow:0 1mm 3mm rgba(0,0,0,.12);background:#fff;{"grid-column:span 2;" if i == 4 else ""}">{awn(c, 12, 40)}'
                f'<div style="text-align:center;padding:2mm 0 4mm;font:700 21pt Marhey;color:{c}">{t}</div></div>' for i, (t, c) in enumerate(STALLS))


def note(v, c):
    return (f'<div class="cut" style="height:25mm;border-radius:3mm;background:{c};color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 4mm">'
            f'<span style="font:700 22pt Marhey">{v}</span><span style="font:600 9pt Plex;text-align:center">بنك<br>سوق الفريج</span><span style="font:700 12pt Plex">فلس</span></div>')


page(3, 'لافتات البسطات والنقود الورقية', '',
     f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm">{signs}</div>'
     '<h2>النقود الورقية (لكل مجموعة: 4 × 100 + 2 × 50 = 500 فلس)</h2>'
     f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3mm">{"".join(note(100, "#0E5E6F") for _ in range(4))}{"".join(note(50, "#3FA35B") for _ in range(2))}</div>'
     '<p style="font-size:9.5pt;color:#6b6152;margin-top:2mm">تُطبع النقود 6 مرات (مجموعة لكل فريق). مجموعة «الميزانية الصغيرة» تُسلّم 400 فلس فقط.</p>',
     use='<b>الاستخدام:</b> تُعلّق اللافتات فوق البسطات على جوانب الصف (انظر الملحق 11). ألوان اللافتات تطابق الأجزاء، عدا المشروبات: فيها الماء (ماء) والحليب (بناء) والعصير والغازي («أحيانًا»).')

tags = ''.join(f'<div class="cut" style="height:27mm;border-radius:2.5mm 7mm 7mm 2.5mm;background:#fff;display:flex;align-items:center;gap:2mm;padding:0 3mm 0 6mm;position:relative">'
               f'<span style="position:absolute;left:2.4mm;top:50%;width:3mm;height:3mm;margin-top:-1.5mm;border-radius:50%;border:.4mm solid #8b7d63"></span>'
               f'{F(k, 50)}<div style="flex:1"><div style="font:700 9.5pt/1.3 Plex">{nm}</div><div style="font:700 17pt Marhey;color:{TEAL}">{pr} <span style="font:600 9pt Plex">فلس</span></div></div></div>' for k, nm, part, pr, st in ITEMS)
page(3, 'بطاقات الأسعار (23 صنفًا)', '', f'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:2.5mm">{tags}</div>',
     use='<b>الاستخدام:</b> تُثبّت كل بطاقة أمام صنفها في البسطة. الأسعار أعداد مكوّنة من مئات وخمسينات ليجمعها تلميذ الصف الثالث ذهنيًا أو بخط الأعداد.')

# ───── A4 order cards
oc = ''
for i, (t, d, cond, bud, ic) in enumerate(ORDERS):
    oc += (f'<div class="cut" style="height:64mm;border-radius:5mm;background:#fff;padding:5mm;display:flex;flex-direction:column;justify-content:space-between">'
           f'<div style="display:flex;justify-content:space-between;align-items:center"><span class="lbl" style="background:{TEAL}">بطاقة طلب {i + 1}</span><span class="icon" data-i="{ic}" style="width:15mm;height:15mm;color:#D9483B"></span></div>'
           f'<div style="font:700 15pt/1.35 Marhey;color:{INK}">{t}</div><p style="font-size:11pt">«{d}»</p>'
           f'<div style="display:flex;justify-content:space-between;border-top:.4mm dashed #cfc6b4;padding-top:2mm;font:700 10pt Plex"><span>الشرط: {cond}</span><span style="color:{TEAL}">الميزانية: {bud} فلس</span></div></div>')
page(4, 'بطاقات الطلب الست', 'لكل مجموعة بطاقة واحدة. كل بطاقة تطلب فطورًا متوازنًا (الأجزاء الأربعة، بلا «أحيانًا») مع شرط خاص.',
     f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:5mm">{oc}</div>',
     use='<b>الاستخدام:</b> تُسحب البطاقة عشوائيًا. تمايز الشروط في الصعوبة: البطاقتان 3 و6 أبسط، والبطاقتان 4 و5 تتطلبان استبعادًا أكثر. تُعطى بطاقة 3 أو 6 لمجموعة تحتاج دعمًا.')

# ───── A5 shopping list + balance card
rows = ''.join(f'<tr><td style="height:10mm;text-align:center">{i}</td><td></td><td></td><td></td></tr>' for i in range(1, 7))
bal = ''.join(f'<div style="border:.6mm solid {PC[p]};border-radius:4mm;padding:2.5mm 3mm;display:flex;align-items:center;gap:3mm"><span class="box" style="width:7mm;height:7mm;border-color:{PC[p]}"></span>'
              f'<span style="font:700 14pt Marhey;color:{PC[p]}">{p}</span><span style="font-size:9.5pt">{JOB[p]}</span></div>' for p in ['طاقة', 'بناء', 'وقاية', 'ماء'])
page(5, 'قائمة التسوق و«ميزان الفطور»', '',
     '<div class="cut" style="border-radius:5mm;padding:5mm;background:#fff">'
     '<div style="display:flex;justify-content:space-between;font:700 11pt Plex"><span>مجموعة: <span class="line" style="min-width:30mm"></span></span><span>بطاقة الطلب رقم: <span class="line" style="min-width:12mm"></span></span><span>الميزانية: <span class="line" style="min-width:18mm"></span> فلس</span></div>'
     '<h2>قائمة التسوق (نخطط قبل الشراء)</h2><table><tr><th style="width:8%">#</th><th>الصنف</th><th style="width:22%">الجزء</th><th style="width:20%">السعر (فلس)</th></tr>' + rows
     + '<tr><td colspan="3" style="text-align:left;font-weight:700">المجموع</td><td></td></tr><tr><td colspan="3" style="text-align:left;font-weight:700">الباقي من الميزانية</td><td></td></tr></table>'
     '<p style="font-size:10pt;margin-top:2mm">أمين الصندوق يجمع: <span class="line" style="min-width:20mm"></span> + <span class="line" style="min-width:20mm"></span> + <span class="line" style="min-width:20mm"></span> + <span class="line" style="min-width:20mm"></span> = <span class="line" style="min-width:24mm"></span></p></div>'
     '<div class="cut" style="border-radius:5mm;padding:5mm;background:#FBF6EE;margin-top:5mm">'
     '<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">بطاقة «ميزان الفطور» (لمدقق الطاقة)</h2><span class="lbl" style="background:#D9483B">ضع ✓</span></div>'
     f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin:3mm 0">{bal}</div>'
     '<p><span class="box"></span> لا يوجد صنف «أحيانًا» &nbsp;&nbsp; <span class="box"></span> المجموع ضمن الميزانية &nbsp;&nbsp; <span class="box"></span> حققنا الشرط الخاص</p>'
     '<p style="margin-top:2mm"><b>المتحدث:</b> (اخترنا ... لأنه ...، واخترنا ... لأنه ...).</p></div>',
     use='<b>الاستخدام:</b> ورقة لكل مجموعة. أمين الصندوق يكتب الأسعار ويجمعها قبل خروج المشتري، ومدقق الطاقة يطابق الصينية مع البطاقة. الورقة دليل على الهدف 2: الأجزاء الأربعة، والميزانية، والشرط الخاص.')

# ───── A6 + A7 on one page
faces = ''.join(f'<div style="text-align:center"><svg viewBox="-40 -40 80 80" style="width:30mm;height:30mm"><circle r="34" fill="#fff" stroke="{c}" stroke-width="5"/><circle cx="-11" cy="-8" r="4" fill="#13262B"/><circle cx="11" cy="-8" r="4" fill="#13262B"/><path d="{m}" stroke="#13262B" stroke-width="4" fill="none" stroke-linecap="round"/></svg><div style="font:700 12pt Plex">{t}</div></div>'
                for c, m, t in [('#8b7d63', 'M-14 14 H14', 'لم أجرب بعد'), ('#F2A93B', 'M-14 10 Q0 20 14 10', 'جربت'), ('#3FA35B', 'M-16 8 Q0 26 16 8', 'أحببته!')])
tray = ''.join(f'<div style="border:.6mm dashed {PC[p]};border-radius:4mm;height:30mm;display:flex;align-items:flex-start;justify-content:center;padding-top:1.5mm;font:700 11pt Marhey;color:{PC[p]}">{p}</div>' for p in ['طاقة', 'بناء', 'وقاية', 'ماء'])
page(6, 'مقياس «جربتها» · بطاقة الخروج', '',
     '<div class="cut" style="border-radius:5mm;padding:5mm;background:#fff">'
     '<div style="display:flex;justify-content:space-between"><h2 style="margin:0">الملحق 6: «جربتها»</h2><span>اسمي: <span class="line"></span></span></div>'
     f'<p style="margin:2mm 0">ضع دائرة حول الطعام الذي جربته اليوم، ثم لوّن الوجه الذي يعبّر عنك.</p><div style="display:flex;justify-content:space-around;margin:2mm 0">{F("khiyar", 80)}{F("tamr", 80)}{F("khubz_asmar", 80)}</div>'
     f'<div style="display:flex;justify-content:space-around">{faces}</div><p style="font-size:9.5pt;color:#6b6152;margin-top:2mm">التذوق اختياري دائمًا. «لم أجرب بعد» إجابة مقبولة ولا تُخصم.</p></div>'
     '<div class="cut" style="border-radius:5mm;padding:5mm;background:#FBF6EE;margin-top:6mm">'
     '<div style="display:flex;justify-content:space-between"><h2 style="margin:0">الملحق 7: بطاقة الخروج «صينيتي للغد»</h2><span>اسمي: <span class="line"></span></span></div>'
     f'<p style="margin:2mm 0">ارسم أو اكتب فطورك المتوازن لغد في الصينية.</p><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:3mm">{tray}</div>'
     '<p style="margin-top:3mm">أهم جزء في صينيتي هو <span class="line"></span> لأنه <span class="line" style="min-width:70mm"></span></p></div>',
     use='<b>الاستخدام:</b> مقياس جربتها بعد لقمة التذوق (الهدف 3). بطاقة الخروج فردية في الختام (الهدفان 1 و2): المعيار أربعة أجزاء دون صنف من أطعمة أحيانًا، ومن لا يحققه يُدعم فرديًا في اليوم التالي.',
     label='الملحقان 6 و7')

# ───── A8 family letter
page(8, 'رسالة إلى الأسرة الكريمة', '',
     '<div style="background:#fff;border-radius:5mm;padding:6mm 7mm;font-size:11pt;line-height:1.9">'
     '<p>ولي الأمر الكريم، السلام عليكم ورحمة الله وبركاته،</p>'
     '<p>تعلّم طفلكم اليوم في حصة «سوق الفريج» أن الفطور المتوازن يجمع أربعة أجزاء: <b style="color:#F2A93B">طاقة</b> (خبز، شوفان)، و<b style="color:#D9483B">بناء</b> (بيض، لبن، جبن، باجلا)، و<b style="color:#3FA35B">وقاية</b> (خضار وفواكه وتمر)، و<b style="color:#3BA7D9">ماء</b>. ونسعد بمشاركتكم في «أسبوع الفطور البطل»:</p>'
     '<ul style="padding-right:6mm"><li>يلوّن طفلكم كل صباح في التقويم المرفق الأجزاء التي تناولها، وتوقّعون أسفل اليوم.</li><li>لا نطلب أطعمة محددة أو مكلفة؛ أي فطور بسيط من البيت يكفي.</li><li>لا يوجد ترتيب أو مقارنة بين الأطفال، ولا تُعرض التقاويم أمام الصف.</li></ul>'
     '<h2>أفكار سريعة قليلة التكلفة</h2>'
     '<table><tr><th>الفكرة</th><th>الأجزاء</th></tr>'
     '<tr><td>خبز تنّور + لبنة + خيار + ماء</td><td>طاقة · بناء · وقاية · ماء</td></tr>'
     '<tr><td>بيضة مسلوقة + خبز أسمر + تمرتان + ماء</td><td>طاقة · بناء · وقاية · ماء</td></tr>'
     '<tr><td>باجلا + خبز + طماطم + ماء</td><td>طاقة · بناء · وقاية · ماء</td></tr>'
     '<tr><td>شوفان بالحليب + موز + ماء</td><td>طاقة · بناء · وقاية · ماء</td></tr></table>'
     '<p style="margin-top:3mm">إذا كان لدى طفلكم حساسية غذائية أو حالة صحية، أو كان الفطور في البيت صعبًا لأي سبب، يسعدنا التواصل معكم بسرية تامة عبر منصة التواصل المدرسية أو الأخصائي الاجتماعي.</p>'
     '<p style="margin-top:3mm">مع خالص الشكر،<br>معلم الصف · <span class="line"></span></p></div>',
     use='<b>الاستخدام:</b> تُرسل مع التقويم في ختام الحصة وتنشر عبر منصة التواصل المدرسية. صيغت بلغة غير لائمة، دون أطعمة مكلفة، مع باب سري للدعم.')

cal = '<table style="background:#fff;text-align:center"><tr><th style="width:16%">اليوم</th>' + ''.join(f'<th style="background:{PC[p]};border-color:{PC[p]}">{p}</th>' for p in ['طاقة', 'بناء', 'وقاية', 'ماء']) + '<th style="width:18%">توقيع الأسرة</th></tr>'
for d in ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس']:
    cal += f'<tr><td style="font-weight:700;height:15mm;vertical-align:middle">{d}</td>' + ''.join(f'<td style="vertical-align:middle"><span class="icon" data-p="{p}" style="width:9mm;height:9mm;color:{PC[q]}"></span></td>' for p, q in [('taqa', 'طاقة'), ('bina', 'بناء'), ('wiqaya', 'وقاية'), ('maa', 'ماء')]) + '<td></td></tr>'
cal += '</table>'
page(8, 'تقويم «أسبوع الفطور البطل»', 'اسمي: <span class="line"></span> &nbsp; لوّن أيقونة كل جزء تناولته في فطورك اليوم.',
     cal + '<p style="margin:2mm 0 4mm;font-size:10pt"><b>هدفي:</b> 3 أجزاء على الأقل في 3 أيام من 5، وأختار الماء أو الحليب بدل المشروبات السكرية.</p>'
     '<div class="cut" style="border-radius:5mm;padding:4mm 5mm;background:#FBF6EE"><h2 style="margin-top:0">بطاقة ملاحظات الأسرة (تُعاد مع التقويم)</h2>'
     '<p>1. أي جزء كان الأسهل في فطور طفلكم هذا الأسبوع؟ <span class="line" style="min-width:50mm"></span></p>'
     '<p>2. هل لاحظتم تغيّرًا في اختيار طفلكم للمشروب؟ <span class="box"></span> نعم <span class="box"></span> قليلًا <span class="box"></span> لا</p>'
     '<p>3. ما الذي يساعدكم لتسهيل الفطور المتوازن؟ <span class="line" style="min-width:60mm"></span></p></div>',
     use='<b>الاستخدام:</b> أداة متابعة نقل التعلم إلى البيت. يُعاد التقويم يوم الخميس، و يحسب المعلم الأيام التي فيها 3 أجزاء فأكثر، ويتواصل بلطف دون لوم مع من يحتاج.')

# ───── A9 assessment
key = ' · '.join(f'{nm}: {p}' for k, nm, p, *_ in ITEMS)
ck = '<table class="tight" style="font-size:9pt"><tr><th style="width:6%">#</th><th style="width:26%">اسم التلميذ</th><th>التصنيف على السفرة (من 1)</th><th>التبرير (أضع ... لأنه ...)</th><th>الألواح (من 4)</th><th>القرار</th></tr>' + ''.join(f'<tr><td style="text-align:center;height:5.9mm">{i}</td><td></td><td></td><td></td><td></td><td></td></tr>' for i in range(1, 25)) + '</table>'
page(9, 'قائمة رصد «سفرة الفطور» والتحقق بالألواح', '',
     ck + f'<p style="font-size:8.5pt;line-height:1.5;margin-top:2mm"><b>مفتاح التصنيف:</b> {key}. (الحليب «بناء» لا «ماء»، والتمر «وقاية».)</p>',
     use='<b>الهدف 1.</b> المعيار: 4 إجابات صحيحة من 5 (بطاقة السفرة والألواح الأربعة معًا). <b>القرار:</b> إذا أخطأ ربع الصف في جزء ما، يُعاد شرحه فورًا بمثال جديد قبل النشاط 2.', label='الملحق 9-أ')

crit = [('الأجزاء الأربعة', 'الأجزاء الأربعة كاملة دون «أحيانًا»', 'ثلاثة أجزاء، أو أربعة مع صنف «أحيانًا»', 'جزءان أو أقل'),
        ('الحساب والميزانية', 'جمع صحيح ضمن الميزانية', 'خطأ بسيط في الجمع مع البقاء ضمن الميزانية', 'تجاوز الميزانية أو جمع غير مكتمل'),
        ('الشرط الخاص', 'الشرط محقق كاملًا', 'الشرط محقق جزئيًا', 'الشرط غير محقق'),
        ('التبرير الشفهي', 'سببان صحيحان يربطان الصنف بوظيفته', 'سبب واحد صحيح', 'لا تبرير أو تبرير غير صحيح')]
rub = '<table><tr><th style="width:18%">المعيار</th><th>3 (متقن)</th><th>2 (نامٍ)</th><th>1 (بادئ)</th></tr>' + ''.join(f'<tr><td style="font-weight:700">{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in crit) + '</table>'
grp = '<table style="margin-top:3mm;text-align:center"><tr><th>المجموعة</th>' + ''.join(f'<th>{c[0]}</th>' for c in crit) + '<th>المجموع /12</th><th>القرار</th></tr>' + ''.join(f'<tr><td style="height:8mm">{i}</td>' + '<td></td>' * 6 + '</tr>' for i in range(1, 7)) + '</table>'
log = '<table style="margin-top:2mm;font-size:9pt"><tr><th style="width:14%">التاريخ</th><th style="width:20%">التلميذ (رمز)</th><th>الملاحظة (جوع، تعب، رفض متكرر وغيرها)</th><th style="width:24%">الإجراء / الإحالة</th></tr>' + ''.join('<tr><td style="height:8mm"></td><td></td><td></td><td></td></tr>' for _ in range(5)) + '</table>'
page(9, 'سلّم تقدير الصينية · سجل الملاحظة', '', rub + grp
     + '<p style="font-size:9.5pt;margin-top:2mm"><b>المعيار:</b> 9 من 12 فأكثر وسببان صحيحان. <b>القرار:</b> المجموعة دون المعيار تراجع جزءًا واحدًا بسؤال موجّه: «أي جزء ينقص صينيتكم؟».</p>'
     '<h2>9-ج سجل الملاحظة والمتابعة (سري، لا يُعرض)</h2>' + log
     + '<p style="font-size:9pt;color:#6b6152;margin-top:2mm">يُكتب رمز لا اسم. المسار: يرصد المعلم، ثم يدعم الطفل في الصف، ثم يحيله بسرية إلى الأخصائي أو الممرضة، ثم يتواصل مع الأسرة ويتابع.</p>',
     use='<b>الهدف 2.</b> يستخدمه المعلم أثناء جولة الصواني، ويعطي كل مجموعة تغذية راجعة من المعيار الأضعف لديها.', label='الملحقان 9-ب و9-ج')

# ───── A10 allergy form
page(10, 'نموذج الحساسية والموافقة على التذوق', 'يُرسل قبل الحصة بأسبوع ويعاد قبلها بثلاثة أيام على الأقل.',
     '<div style="background:#fff;border-radius:5mm;padding:6mm 7mm;font-size:11pt;line-height:2.1">'
     '<p>اسم التلميذ: <span class="line" style="min-width:70mm"></span> الصف: <span class="line" style="min-width:20mm"></span></p>'
     '<p>ستتضمن الحصة <b>تذوقًا اختياريًا</b> لكميات صغيرة جدًا في أكواب فردية مغطاة: أصابع خيار، تمر منزوع النوى مقطّع، خبز أسمر بلبنة. لا تُستخدم مكسرات أو بيض في التذوق.</p>'
     '<p>1. هل لدى طفلكم حساسية غذائية؟ <span class="box"></span> لا <span class="box"></span> نعم، من: <span class="line" style="min-width:60mm"></span></p>'
     '<p>2. هل لديه حالة صحية تتعلق بالأكل (مثل السكري أو حساسية القمح أو اللاكتوز)؟ <span class="box"></span> لا <span class="box"></span> نعم: <span class="line" style="min-width:45mm"></span></p>'
     '<p>3. هل لديه خطة طوارئ أو دواء في المدرسة؟ <span class="box"></span> لا <span class="box"></span> نعم (مع الممرضة)</p>'
     '<p>4. الموافقة على التذوق: <span class="box"></span> أوافق <span class="box"></span> أوافق عدا: <span class="line" style="min-width:35mm"></span> <span class="box"></span> لا أوافق</p>'
     '<p>اسم ولي الأمر: <span class="line" style="min-width:55mm"></span> التوقيع: <span class="line" style="min-width:35mm"></span></p>'
     '<p>رقم التواصل: <span class="line" style="min-width:45mm"></span> التاريخ: <span class="line" style="min-width:30mm"></span></p></div>'
     '<div style="margin-top:5mm;background:#fdecea;border-radius:4mm;padding:4mm 5mm;font-size:10pt;line-height:1.7"><b style="color:#D9483B">للمعلم:</b> تُنقل الإجابات إلى قائمة سرية مع الممرضة. من لم يُعد النموذج لا يتذوق ويشارك بالمقياس فقط. الطفل المصاب بالحساسية يأخذ بديلًا آمنًا في كوب بلون مميز يجهّزه البالغ.</div>',
     use='<b>الاستخدام:</b> إجراء سلامة قبل الحصة؛ أساس قرار من يتذوق وماذا.')

# ───── A11 classroom layout
mp = '<rect x="10" y="10" width="760" height="560" rx="26" fill="#fff" stroke="#13262B" stroke-width="6"/>'
for x, y, w, h, c, t in [(40, 40, 220, 64, '#F2A93B', 'المخبز'), (290, 40, 220, 64, '#D9483B', 'البروتين والألبان'), (540, 40, 200, 64, '#3FA35B', 'الخضار والفواكه'),
                         (40, 160, 64, 230, '#3BA7D9', 'المشروبات'), (676, 160, 64, 230, '#8E7CC3', 'أحيانًا')]:
    rot = f' transform="rotate(-90 {x + w / 2} {y + h / 2})"' if h > w else ''
    mp += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{c}"/><text x="{x + w / 2}" y="{y + h / 2 + 8}" text-anchor="middle" font-family="Plex" font-weight="700" font-size="22" fill="#fff"{rot}>{t}</text>'
gi = 1
for gy in (190, 320):
    for gx in (200, 330, 460):
        mp += f'<rect x="{gx}" y="{gy}" width="110" height="80" rx="12" fill="#e9d9bd"/><text x="{gx + 55}" y="{gy + 48}" text-anchor="middle" font-family="Plex" font-weight="700" font-size="20" fill="#7a5c34">م{gi}</text>'
        gi += 1
mp += ('<path d="M150 130 H630 M150 130 V430 M630 130 V430 M150 430 H630" stroke="#3FA35B" stroke-width="5" stroke-dasharray="14 10" fill="none"/>'
       '<text x="390" y="122" text-anchor="middle" font-family="Plex" font-weight="700" font-size="18" fill="#3FA35B">ممر حركة 1.5 م (المشتري فقط)</text>'
       '<rect x="290" y="460" width="200" height="60" rx="12" fill="#e9d9bd" stroke="#c9a46a" stroke-width="3"/><text x="390" y="497" text-anchor="middle" font-family="Plex" font-weight="700" font-size="19" fill="#7a5c34">السفرة الأرضية</text>'
       '<rect x="520" y="470" width="90" height="70" rx="12" fill="#fff" stroke="#D9483B" stroke-width="5"/><path d="M553 487 h24 v12 h12 v14 h-12 v12 h-24 v-12 h-12 v-14 h12z" fill="#D9483B"/>'
       '<rect x="40" y="470" width="200" height="70" rx="12" fill="#cfeaf6"/><text x="140" y="512" text-anchor="middle" font-family="Plex" font-weight="700" font-size="19" fill="#1d5f93">غسل اليدين / معقّم</text>'
       '<rect x="752" y="420" width="18" height="130" fill="#3FA35B"/><path d="M620 505 H735" stroke="#3FA35B" stroke-width="7" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="#3FA35B"/></marker></defs>'
       '<text x="690" y="560" text-anchor="middle" font-family="Plex" font-weight="700" font-size="17" fill="#3FA35B">باب الإخلاء</text>')
page(11, 'مخطط ترتيب الصف ومسار الطوارئ', '',
     f'<svg viewBox="0 0 780 580" style="width:100%;height:auto">{mp}</svg>'
     '<table style="margin-top:4mm;font-size:10pt"><tr><th style="width:24%">العنصر</th><th>الإجراء</th></tr>'
     '<tr><td>البسطات</td><td>على الجوانب بعيدًا عن الباب، والأصناف الحقيقية فقط في منطقة التذوق المغطاة.</td></tr>'
     '<tr><td>الحركة</td><td>المشتري وحده يتحرك، مجموعتان في كل دورة بإشارة «المؤقت»، ولا ركض.</td></tr>'
     '<tr><td>النظافة</td><td>غسل اليدين عند الدخول وقبل التذوق؛ التحضير بقفازين وأكواب فردية مغطاة باردة.</td></tr>'
     '<tr><td>الطوارئ</td><td>حقيبة الإسعافات ظاهرة، وأرقام الممرضة والإدارة معلّقة، وأدوية الحساسية في مكان معروف، والممر إلى باب الإخلاء خالٍ.</td></tr></table>',
     use='<b>الاستخدام:</b> يُرتّب الصف قبل الحصة وفق المخطط (م1 إلى م6 طاولات المجموعات). المخطط إرشادي ويُكيّف مع مساحة الصف الفعلية.')

# ───── A12 game
qr = b64(f'{ROOT}/deck/img/qr_game.png')
shots = [b64(f'{ROOT}/qa/game2/{n}.png') for n in ('sort', 'market', 'win')]
page(12, 'لعبة «سوق الفطور» الرقمية', 'لعبة ويب أصلية تعمل على السبورة الذكية أو الجهاز اللوحي دون تسجيل أو جمع بيانات.',
     '<div style="display:flex;gap:6mm;align-items:center;background:#fff;border-radius:5mm;padding:5mm">'
     + (f'<img src="{qr}" style="width:45mm;height:45mm">' if qr else '')
     + f'<div><p style="font:700 13pt Plex;color:{TEAL}">امسح الرمز أو افتح الرابط:</p><p dir="ltr" style="font-size:10.5pt;text-align:right">{GAME}</p>'
       '<ul style="padding-right:5mm;margin-top:2mm;font-size:10pt"><li>مرحلة 1: صنّف الأطعمة إلى الأجزاء الأربعة.</li><li>مرحلة 2: اشترِ من السوق وفق بطاقة طلب وميزانية.</li><li>بطارية شحنة الطاقة تمتلئ كلما اكتمل جزء من الصينية.</li><li>مؤثرات تشجع الطفل: نجوم عند التصنيف الصحيح، ونقود تقفز عند الشراء، وقصاصات ملونة عند الفوز، وصوت مضحك خفيف عند الخطأ.</li><li>زر للصوت وزر مستقل للموسيقى أعلى الشاشة.</li></ul></div></div>'
     + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm;margin-top:5mm">'
     + ''.join(f'<img src="{s}" style="width:100%;border-radius:3mm;border:.3mm solid #ddd;aspect-ratio:16/10;object-fit:cover;object-position:top">' for s in shots if s) + '</div>'
     '<table style="margin-top:5mm;font-size:10pt"><tr><th style="width:24%">متى؟</th><th>كيف؟</th></tr>'
     '<tr><td>الختام (5 د)</td><td>جولتان على السبورة الذكية: يقترح الصف الصنف ويبرر، ويسحبه متطوع.</td></tr>'
     '<tr><td>أسبوع المتابعة</td><td>رابط اختياري للأسرة؛ يلعب الطفل مع أحد والديه ويختار فطور الغد.</td></tr>'
     '<tr><td>إمكانية الوصول</td><td>أزرار كبيرة، ونصوص مقروءة صوتيًا اختياريًا، وتعمل باللمس والفأرة، وتراعي تقليل الحركة.</td></tr></table>',
     use='<b>الاستخدام:</b> تعزيز وتقويم تكويني سريع للهدفين 1 و2 بأسلوب لعب، لا بديل عن النشاط المحسوس.')

html = (f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(P)}'
        '<script src="../deck/art.js"></script><script>'
        "document.body.insertAdjacentHTML('afterbegin',(document.currentScript&&'')||'');"
        '</script><script src="../deck/foods.js"></script><script>'
        "document.querySelectorAll('.fd').forEach(e=>{e.innerHTML=SOUQ_ART.food(e.dataset.k)});"
        "document.querySelectorAll('.icon[data-i]').forEach(e=>{e.style.display='inline-block';e.innerHTML=SOUQ_ART.orderIcon?SOUQ_ART.orderIcon(e.dataset.i):''});"
        "document.querySelectorAll('.icon[data-p]').forEach(e=>{e.style.display='inline-block';e.innerHTML=SOUQ_ART.icon(e.dataset.p)});"
        '</script></body></html>')
html = html.replace('«', '(').replace('»', ')').replace('…', '...').replace(' ← ', '، ثم ')
open(f'{ROOT}/appx/appx.html', 'w', encoding='utf-8').write(html)
print('pages', len(P))
