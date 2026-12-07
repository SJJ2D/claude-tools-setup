# -*- coding: utf-8 -*-
"""Delivery guide: per slide thumbnail + what is shown + what I say + duration; also writes notes.json for the PPTX."""
import sys, json, base64
sys.path.insert(0, '/home/user/work/tchl418v2')
import script
D = '/home/user/work/tchl418v2/deck'
S = script.SLIDES
TITLES = {'title': 'العنوان', 'why': 'لماذا الفطور؟', 'overview': 'الخطة في لمحة', 'model': 'نموذج الفطور المتوازن', 'objectives': 'الأهداف ومعاييرها', 'strategy': 'استراتيجية التدريس وخطواتها',
          'opening': 'الاستهلال والمقدمة', 'act1': 'النشاط 1: سفرة الفطور', 'act2': 'النشاط 2: سوق الفريج', 'act3': 'النشاط 3 والختام', 'aids': 'الوسائل والمرفقات',
          'safety': 'السلامة وتصميم البيئة', 'support': 'دعم المتأثرين والأسرة والمجتمع', 'assess': 'التقييم والنتائج المتوقعة', 'reflect1': 'تأملي المهني (1): أدوار المعلم',
          'reflect2': 'تأملي المهني (2): التحدي والتعلم والميدان', 'close': 'الختام والمراجع'}

notes = [f'ما يُعرض: {s[2]}\n\nما أقوله ({s[1]} ث): {s[3]}' for s in S]
json.dump(notes, open(f'{D}/notes.json', 'w', encoding='utf-8'), ensure_ascii=False)


def b64(p):
    return 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()


total = sum(s[1] for s in S)
words = sum(len(s[3].split()) for s in S)
blocks = []
t = 0
for i, (k, sec, shown, say) in enumerate(S):
    blocks.append(f'<div class="blk"><div class="top"><span class="n">{i + 1}</span><b>{TITLES.get(k, k)}</b><span class="tm">من {t // 60}:{t % 60:02d} إلى {(t + sec) // 60}:{(t + sec) % 60:02d} · {sec} ثانية</span></div>'
                  f'<div class="row"><img src="{b64(f"{D}/thumb/s{i + 1:02d}.jpg")}"><div><div class="lb" style="background:#F2A93B">ما يُعرض على الشريحة</div><p>{shown}</p></div></div>'
                  f'<div class="lb">ما أقوله</div><p class="say">{say}</p></div>')
    t += sec

pages = []
for j in range(0, len(blocks), 2):
    pages.append('<section class="page"><div class="hd"><span>TCHL418 · سوق الفريج · دليل الإلقاء</span><span>صفحة ' + str(j // 2 + 2) + '</span></div>' + ''.join(blocks[j:j + 2]) + '</section>')

cover = (f'<section class="page"><div class="hd"><span>TCHL418 · المشروع 4 · الجزء (ج)</span><span>صفحة 1</span></div>'
         '<h1>دليل الإلقاء</h1><h2>عرض سوق الفريج: فطوري يصنع يومي (10 دقائق)</h2>'
         f'<p class="lead">هذا الدليل يرافق العرض شريحةً شريحة: صورة الشريحة، وما يظهر عليها، والنص المقترح للإلقاء مع توقيته. مجموع الإلقاء نحو <b>{total // 60}:{total % 60:02d}</b> دقيقة ({words} كلمة) ضمن حد العشر دقائق. إذا ضاق الوقت فاختصر الشريحتين 3 و11، ولا تختصر التأمل.</p>'
         '<table><tr><th>المحور في سلّم التقدير</th><th>الشرائح</th><th>الدرجة</th></tr>'
         '<tr><td>المحتوى ووضوح العرض (ومنه دعم التلاميذ المتأثرين)</td><td>من 2 إلى 14</td><td>2</td></tr>'
         '<tr><td>التواصل</td><td>كل الشرائح: تواصل بصري، وإيقاع، وأسئلة للجمهور في الشريحتين 2 و7</td><td>2</td></tr>'
         '<tr><td>الوسائل</td><td>العرض المتحرك، وعرض حي للعبة في الشريحتين 10 و11، والملحقات المطبوعة</td><td>2</td></tr>'
         '<tr><td>التأمل المهني في دور المعلم في تعزيز الصحة والسلامة والتغذية</td><td>15 و16</td><td>4</td></tr></table>'
         '<h3>نصائح الإلقاء</h3><ul>'
         '<li>التنقل بالأسهم أو بالنقر؛ مفتاح <b>N</b> يُظهر الملاحظات، و<b>F</b> ملء الشاشة.</li>'
         '<li>في الشريحة 2 اطلب من الحضور تمثيل البطارية بأذرعهم لثوانٍ، فهذا نموذج حي للاستهلال.</li>'
         '<li>في الشريحة 11 افتح اللعبة من الرمز وأجرِ جولة واحدة سريعة (30 ثانية) إن سمح الوقت.</li>'
         '<li>أعطِ التأمل (الشريحتان 15 و16) وقته كاملًا، فعليه 4 درجات. خصّص نصه بكلماتك وتجربتك الحقيقية في التدريب الميداني.</li>'
         '<li>أحضر نسخة مطبوعة من بطاقات الطلب وبطاقة ميزان الفطور لتمريرها على اللجنة.</li></ul></section>')

CSS = """@font-face{font-family:Marhey;src:url(fonts/Marhey-Bold.ttf);font-weight:700}
@font-face{font-family:Plex;src:url(fonts/PlexArabic-Regular.ttf);font-weight:400}
@font-face{font-family:Plex;src:url(fonts/PlexArabic-Bold.ttf);font-weight:700}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Plex;direction:rtl;color:#13262B;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;padding:12mm 13mm;page-break-after:always;overflow:hidden;background:#FBF6EE}
.hd{display:flex;justify-content:space-between;font:400 9pt Plex;color:#8b7d63;margin-bottom:4mm}
h1{font:700 34pt Marhey;color:#0E5E6F;margin-top:10mm}h2{font:700 15pt Marhey;color:#D9483B;margin:2mm 0 6mm}h3{font:700 14pt Marhey;color:#0E5E6F;margin:7mm 0 2mm}
.lead{font-size:12pt;line-height:1.8;margin-bottom:6mm}
table{width:100%;border-collapse:collapse;background:#fff}th{background:#0E5E6F;color:#fff;padding:2mm}td{border:.3mm solid #d9cfbd;padding:2mm;font-size:10.5pt}
ul{padding-right:6mm}li{font-size:11pt;line-height:1.8}
.blk{background:#fff;border-radius:4mm;padding:4mm 5mm;margin-bottom:4mm;height:131mm;overflow:hidden}
.top{display:flex;align-items:center;gap:3mm;margin-bottom:3mm}.top b{font:700 14pt Marhey;color:#0E5E6F;flex:1}
.n{background:#13262B;color:#fff;font:700 12pt Marhey;border-radius:2mm;padding:.5mm 3mm}.tm{font-size:9.5pt;color:#6b6152}
.row{display:flex;gap:4mm;margin-bottom:2mm}.row img{width:82mm;border-radius:2mm;border:.3mm solid #ddd;flex:none}
.lb{display:inline-block;background:#0E5E6F;color:#fff;border-radius:99px;padding:.3mm 3mm;font:700 9pt Plex;margin-bottom:1mm}
p{font-size:10pt;line-height:1.65}.say{font-size:10.5pt;line-height:1.75}"""
open(f'{D}/guide.html', 'w', encoding='utf-8').write(f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{cover}{"".join(pages)}</body></html>')
print('total', total, 'words', words)
