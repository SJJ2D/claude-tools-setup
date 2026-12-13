# -*- coding: utf-8 -*-
"""Build the interactive EPUB3 book for the TCIT419 final project."""
import os, sys, shutil, zipfile, uuid, datetime, html, json
sys.path.insert(0, '/home/user/work/tcit419')
import plan_content as C
import qrcode

ROOT = '/home/user/work/tcit419'
SRC = ROOT + '/epub_src'
OUT = ROOT + '/out'
B = SRC + '/OEBPS'
L = C.L
E = html.escape

PUBLIC = '--public' in sys.argv  # نسخة القارئ المنشور: بلا الرقم الجامعي وبلا صور كتاب الوزارة
STUDENT = {'name': 'سجاد مهدي عبدالله الصياد', 'id': '202102571', 'sec': '1', 'major': 'نظام فصل', 'dr': 'د. فؤاد إكسيل'}

CSS = """
@font-face{font-family:'Tajawal';src:url(../fonts/Tajawal-Regular.ttf);font-weight:normal}
@font-face{font-family:'Tajawal';src:url(../fonts/Tajawal-Bold.ttf);font-weight:bold}
body{font-family:'Tajawal',sans-serif;color:#1a202c;line-height:1.75;margin:0 4%;font-size:1em}
h1{font-size:1.6em;color:#22543d;margin:.4em 0 .3em;border-bottom:3px solid #c6e6d3;padding-bottom:.2em}
h2{font-size:1.25em;color:#2f855a;margin:1em 0 .3em}
h3{font-size:1.08em;color:#1a202c;margin:.8em 0 .2em}
p{margin:.35em 0}
.kicker{color:#2f855a;font-weight:bold;font-size:.9em;margin-top:.6em}
.box{border:1px solid #d5e8dc;border-right:6px solid #2f855a;background:#f3faf6;border-radius:10px;padding:.6em .9em;margin:.7em 0}
.box.amber{border-right-color:#d97706;background:#fffbeb;border-color:#f6e1b0}
.box.blue{border-right-color:#2b6cb0;background:#f1f7fd;border-color:#cfe1f3}
.box.purple{border-right-color:#2f855a;background:#eef8f2;border-color:#c6e6d3}
.box.red{border-right-color:#c53030;background:#fff5f5;border-color:#f5cccc}
table{border-collapse:collapse;width:100%;margin:.6em 0;font-size:.92em}
th,td{border:1px solid #cbd5e0;padding:.35em .5em;vertical-align:top;text-align:right}
th{background:#2f855a;color:#fff}
tr.alt td{background:#f7faf8}
.qr{float:left;width:10em;margin:0 0 .4em .8em;text-align:center;font-size:.75em;color:#4a5568}
.qr img{width:10em;height:10em}
.btn{display:inline-block;background:#2f855a;color:#fff;text-decoration:none;border-radius:8px;padding:.3em .9em;margin:.2em 0 .2em .4em;font-weight:bold}
.btn.alt{background:#fff;color:#2f855a;border:2px solid #2f855a}
.btn.amber{background:#d97706}
.nav{clear:both;margin-top:1em;padding-top:.6em;border-top:1px dashed #cbd5e0;font-size:.95em}
.url{font-size:.78em;color:#4a5568;word-break:break-all;text-align:left}
.fig{text-align:center;margin:.6em 0}
.fig img{max-width:100%;border:1px solid #e2e8f0;border-radius:8px}
.cap{font-size:.82em;color:#4a5568;text-align:center}
ul,ol{margin:.3em 1.4em .3em 0;padding:0}
li{margin:.15em 0}
.pill{display:inline-block;border-radius:999px;padding:0 .7em;font-size:.85em;font-weight:bold;color:#fff;background:#2f855a}
.pill.low{background:#d97706}.pill.mid{background:#2b6cb0}.pill.high{background:#6b46c1}.pill.goal{background:#2f855a}
details{border:1px solid #cbd5e0;border-radius:8px;padding:.4em .7em;margin:.5em 0;background:#fff}
summary{font-weight:bold;color:#2f855a;cursor:pointer}
.cover{margin:0;padding:0;text-align:center}
.cover img{max-width:100%;max-height:100%}
.small{font-size:.85em;color:#4a5568}
.tpack td:first-child{font-weight:bold;width:24%}
.tpack tr.x td{background:#f3f7fb}
.planhead{width:100%;border:0;margin:0 0 .4em}
.planhead td{border:0;vertical-align:middle;text-align:center}
.planhead img{height:3.2em}
.bar{background:#e00000;color:#fff;text-align:center;font-weight:bold;padding:.2em;margin:.8em 0 0;border-radius:4px}
.ctab{table-layout:fixed;font-size:.78em}
.ctab td,.ctab th{padding:.25em .3em;word-wrap:break-word;overflow-wrap:break-word}
a{color:#22663f}
.nav a{color:#22663f}
h2.crit{color:#e00000;font-size:1.08em;margin:.8em 0 .2em}
.box>h2{font-size:1.08em;color:#1a202c;margin:.2em 0}
"""


def qr(name, url):
    img = qrcode.make(url, box_size=8, border=2)
    img.save(f'{B}/img/qr_{name}.png')
    return f'../img/qr_{name}.png'


import re
def page(fname, title, body, extra_head=''):
    body = re.sub(r'&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)', '&amp;', body)
    body = re.sub(r'class="(en|url)"', r'class="\1" dir="ltr"', body)
    doc = f'''<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="ar" lang="ar" dir="rtl">
<head><meta charset="utf-8"/><title>{E(title)}</title><link rel="stylesheet" type="text/css" href="../css/book.css"/>{extra_head}</head>
<body dir="rtl">
{body}
</body></html>'''
    open(f'{B}/text/{fname}', 'w', encoding='utf-8').write(doc)


def linkbox(key, label, url, note='', cls='', h=3):
    q = qr(key, url)
    return (f'<div class="box {cls}"><div class="qr"><img src="{q}" alt="رمز QR: {E(label)}"/><br/>امسح الرمز بالهاتف</div>'
            f'<h{h}>{E(label)}</h{h}>{note}<p><a class="btn" href="{E(url)}">افتح الرابط</a></p><p class="url">{E(url)}</p><div style="clear:both"></div></div>')


def tpack(t, p, c, tpk='', tck='', pck='', all_='', head='النشاط وفق نموذج TPACK'):
    rows = [('التقنية (T)', t, ''), ('طريقة التدريس (P)', p, 'alt'), ('المحتوى (C)', c, ''),
            ('التقنية والتدريس (TPK)', tpk, 'x'), ('التقنية والمحتوى (TCK)', tck, 'x'), ('التدريس والمحتوى (PCK)', pck, 'x'),
            ('التكامل بين العناصر (TPACK)', all_, 'alt')]
    body = ''.join(f'<tr class="{k}"><td>{a}</td><td>{b}</td></tr>' for a, b, k in rows if b)
    return f'<table class="tpack"><tr><th colspan="2">{head}</th></tr>{body}</table>' 


def roles(teacher, student):
    tl = ''.join(f'<li>{x}</li>' for x in teacher)
    sl = ''.join(f'<li>{x}</li>' for x in student)
    return (f'<table><tr><th>دور المعلم</th><th>دور التلميذ</th></tr><tr><td><ul>{tl}</ul></td><td><ul>{sl}</ul></td></tr></table>')


NAVBAR = ('<div class="nav"><b>التنقل:</b> <a href="07_pretest.xhtml#paths">المسارات الثلاثة</a> · '
          '<a href="08_low.xhtml">المسار الأول</a> · <a href="09_mid.xhtml">المسار الثاني</a> · '
          '<a href="10_high.xhtml">المسار الثالث</a> · <a href="11_goal.xhtml">واجهة الهدف التعليمي</a> · <a href="05_toc.xhtml">الفهرس</a></div>')

LV = {1: 'تذكر', 2: 'تذكر', 3: 'تذكر', 4: 'تذكر', 5: 'تذكر', 6: 'تذكر', 7: 'تذكر', 8: 'فهم', 9: 'فهم', 10: 'فهم', 11: 'فهم', 12: 'فهم', 13: 'فهم', 14: 'فهم', 15: 'تطبيق', 16: 'تطبيق', 17: 'تطبيق', 18: 'تطبيق', 19: 'تطبيق', 20: 'تطبيق'}
def qs(*n): return '، '.join(f'{k} ({LV[k]})' for k in n)
SKILLS = [
    ('م1 الخلية وحدة بناء المخلوق الحي', '1.1 يعرّف الخلية بأنها الوحدة الأساسية لبناء المخلوقات الحية', qs(1, 8)),
    ('', '1.2 يذكر أفكار النظرية الخلوية', qs(2, 3, 15)),
    ('م2 أدوات دراسة الخلية', '2.1 يحدد دور المجهر في الكشف عن الخلايا', qs(4, 9)),
    ('م3 تنوع المخلوقات بحسب عدد خلاياها', '3.1 يميّز بين المخلوق الوحيد الخلية والمخلوق المتعدد الخلايا', qs(5, 10, 16)),
    ('م4 مستويات التنظيم في المخلوق الحي', '4.1 يعرّف النسيج والعضو', qs(6, 11)),
    ('', '4.2 يرتب مستويات التنظيم من الخلية إلى المخلوق الحي', qs(12, 17, 18)),
    ('م5 التغذية في النبات والحيوان', '5.1 يوضح أن النبات يصنع غذاءه بعملية البناء الضوئي', qs(7, 13, 19)),
    ('', '5.2 يوضح أن الحيوان يحصل على غذائه من مخلوقات أخرى', qs(14, 20)),
]
REL = ['المقارنة تجري بين خليتين، فلا بد أن يعرف التلميذ ما الخلية، وأن النبات والحيوان كليهما يتكونان من خلايا؛ وهذا أساس وجود تراكيب مشتركة.', '',
       'معظم الخلايا وتراكيبها لا تُرى بالعين المجردة، والنموذج الثلاثي الأبعاد تكبيرٌ لتراكيب الخلية التي يبدأ التلميذ ملاحظتها بالمجهر في نشاط (أستكشف) ص 21.',
       'يدرك أن الخليتين المدروستين من مخلوقين متعددي الخلايا، وأن الخلية الواحدة تؤدي وظائف الحياة بما فيها من تراكيب.',
       'يحدد موقع الخلية في سلّم التنظيم، فيفهم أن التراكيب التي سيقارنها أجزاء داخل الخلية أصغر منها.', '',
       'يفسر وجود البلاستيدات الخضراء في الخلية النباتية وغيابها عن الحيوانية (تعلّم سابق من الصفوف الماضية).', '']
SKILLS4 = [(a, b, rel, c) for (a, b, c), rel in zip(SKILLS, REL)]


def skills_table(rows, head=('المهارة الرئيسة', 'المهارة أو المعرفة الفرعية', 'أسئلة الاختبار'), merge=(0,)):
    h = ''.join(f'<th>{x}</th>' for x in head)
    n = len(rows); span = {}
    for col in merge:
        for i in range(n):
            if rows[i][col] != '':
                k = 1
                while i + k < n and rows[i + k][col] == '': k += 1
                span[(i, col)] = k
    b = ''
    for i, r in enumerate(rows):
        cells = ''
        for j, c in enumerate(r):
            if j in merge and c == '': continue
            rs = span.get((i, j), 1)
            cells += f'<td rowspan="{rs}">{c}</td>' if rs > 1 else f'<td>{c}</td>'
        b += f'<tr>{cells}</tr>'
    return f'<table><tr>{h}</tr>{b}</table>'


def build():
    if os.path.isdir(B):
        for d in ('text', 'css', 'fonts'): shutil.rmtree(f'{B}/{d}', ignore_errors=True)
    for d in ('text', 'css', 'img', 'fonts', 'media'): os.makedirs(f'{B}/{d}', exist_ok=True)
    shutil.rmtree(f'{B}/media', ignore_errors=True); os.makedirs(f'{B}/media', exist_ok=True)
    if os.path.isdir(SRC + '/media'):
        for f in os.listdir(SRC + '/media'): shutil.copy(f'{SRC}/media/{f}', f'{B}/media/{f}')
    os.makedirs(f'{SRC}/META-INF', exist_ok=True)
    for f in ('Tajawal-Regular.ttf', 'Tajawal-Bold.ttf'):
        shutil.copy(f'/root/.local/share/fonts/arabic/{f}', f'{B}/fonts/{f}')
    open(f'{B}/css/book.css', 'w', encoding='utf-8').write(CSS)
    for f in os.listdir(SRC + '/img'):
        shutil.copy(f'{SRC}/img/{f}', f'{B}/img/{f}')
    for f in ('logo_btc.png', 'logo_moe.png'):
        shutil.copy(f'{ROOT}/in/{f}', f'{B}/img/{f}')

    # 01 cover
    page('01_cover.xhtml', 'الغلاف', '<div class="cover"><img src="../img/cover.jpg" alt="غلاف الكتاب: الخلية النباتية والخلية الحيوانية، درس رقمي تفاعلي. المقرر TCIT419، إعداد الطالب سجاد مهدي عبدالله الصياد"/></div>')

    # 02 assignment
    page('02_assignment.xhtml', 'بيانات التكليف', f'''
<h1>بيانات التكليف</h1>
<table>
<tr><th>البند</th><th>البيان</th></tr>
<tr><td>المقرر</td><td>تكنولوجيا التعليم الإبداعية <span class="en">(Innovative Educational Technologies) TCIT419</span></td></tr>
<tr class="alt"><td>عنوان التكليف</td><td>المشروع النهائي: إنشاء درس رقمي (عمل فردي)</td></tr>
<tr><td>اسم الطالب</td><td>{STUDENT['name']}</td></tr>
{'' if PUBLIC else '<tr class="alt"><td>الرقم الجامعي</td><td>' + STUDENT['id'] + '</td></tr>'}
<tr><td>الشعبة</td><td>{STUDENT['sec']}</td></tr>
<tr class="alt"><td>التخصص</td><td>{STUDENT['major']}</td></tr>
<tr><td>أستاذ المقرر</td><td>{STUDENT['dr']}</td></tr>
<tr class="alt"><td>الفصل الدراسي</td><td>الأول 2026/2027</td></tr>
</table>
<h2>فكرة التكليف باختصار</h2>
<p>المطلوب في هذا المشروع أن أصمم درسًا رقميًا على شكل كتاب إلكتروني تفاعلي بصيغة <span class="en">epub3</span>، يقوم على فكرة نظام التدريس الذكي <span class="en">(ITS)</span> <span class="en">(VanLehn, 2011)</span>: لا يسير التلاميذ جميعًا في الطريق نفسه، بل يبدأ كل تلميذ باختبار تشخيصي يكشف ما يعرفه من المهارات السابقة، ثم يُوجَّه إلى مسار يناسبه.</p>
<p>فالتلميذ الذي ينقصه كثير من الأساسيات يدخل مسارًا علاجيًا، ومن ينقصه بعضها يدخل مسارًا علاجيًا آخر، والمتفوق يدخل مسارًا إثرائيًا. وفي كل مسار نشاط غامر مبني على نموذج <span class="en">TPACK</span> وتقييم بتغذية راجعة، ثم يلتقي الجميع في واجهة الهدف التعليمي، حيث يستعمل كل تلميذ تقنية الواقع المعزز عبر الويب <span class="en">(WebAR)</span> ليحقق هدف الدرس.</p>
''')

    # 03 lesson data
    HAS_BOOK = not PUBLIC and all(os.path.exists(f'{SRC}/img/book_{n}.jpg') for n in (21, 23, 24))
    BOOKFIGS = '''<h2>الدرس كما يظهر في كتاب المقرر</h2>
<div class="fig"><img src="../img/book_21.jpg" alt="صفحة افتتاح الدرس 1-2 في كتاب العلوم، ص 20"/><p class="cap">صفحة افتتاح الدرس (ص 20)</p></div>
<div class="fig"><img src="../img/book_23.jpg" alt="رسم الخلية الحيوانية في كتاب العلوم، ص 22"/><p class="cap">الخلية الحيوانية (ص 22)</p></div>
<div class="fig"><img src="../img/book_24.jpg" alt="رسم الخلية النباتية في كتاب العلوم، ص 23"/><p class="cap">الخلية النباتية (ص 23)</p></div>''' if HAS_BOOK else ''
    page('03_lesson.xhtml', 'بيانات الدرس', f'''
<h1>بيانات الدرس الرقمي</h1>
<table>
<tr><th>البند</th><th>البيان</th></tr>
<tr><td>الكتاب المدرسي</td><td>العلوم، الجزء الأول (وزارة التربية والتعليم، مملكة البحرين، الطبعة الثالثة 2023)</td></tr>
<tr class="alt"><td>الصف والمرحلة</td><td>الصف السادس، المرحلة الابتدائية</td></tr>
<tr><td>الوحدة</td><td>الفصل الأول: الخلايا</td></tr>
<tr class="alt"><td>عنوان الدرس</td><td>الدرس 1-2: الخلية النباتية والخلية الحيوانية (ص 20–27)</td></tr>
<tr><td>محور الدرس الرقمي</td><td>تراكيب الخلية النباتية والخلية الحيوانية ووظائفها، والمقارنة بينهما (ص 20–23)</td></tr>
</table>
{BOOKFIGS}
''')

    # 04 objective
    page('04_objective.xhtml', 'الهدف التعليمي', f'''
<h1>الهدف التعليمي للدرس</h1>
<div class="box purple"><p><b>{C.OBJECTIVE}</b></p><p><span class="pill goal">مستوى التحليل</span> {C.BLOOM.replace('مستوى بلوم: التحليل؛ ', '')}</p></div>
<h2>خصائص الهدف (SMART)</h2>
<table>
<tr><th>الخاصية</th><th>كيف تحققت في الهدف</th></tr>
<tr><td>محدد <span class="en">(Specific)</span></td><td>سلوك واحد واضح: المقارنة بين خليتين من حيث التراكيب الخلوية.</td></tr>
<tr class="alt"><td>قابل للقياس <span class="en">(Measurable)</span></td><td>ثلاثة أوجه تشابه وثلاثة أوجه اختلاف صحيحة على الأقل، مع ربط كل اختلاف بوظيفته، يُتحقق منها آليًا في جدول المقارنة بواجهة الهدف، ثم في أسئلة (تحدي المقارنة).</td></tr>
<tr><td>قابل للتحقيق <span class="en">(Achievable)</span></td><td>يساعد النموذجان الثلاثيا الأبعاد وشكلُ فن التلميذَ على الوصول إلى المقارنة بنفسه.</td></tr>
<tr class="alt"><td>ذو صلة <span class="en">(Relevant)</span></td><td>هو هدف نشاط (أستكشف) في الكتاب (ص 21: أقارن بين تركيب الخلية النباتية والخلية الحيوانية)، ومحور (كيف أقارن بين الخلايا النباتية والخلايا الحيوانية؟) في ص 22–23.</td></tr>
<tr><td>محدد بزمن <span class="en">(Time-bound)</span></td><td>خلال 15 دقيقة.</td></tr>
</table>
<details><summary>هل يمكنك أن تتوقع أول اختلاف ستراه؟ (اضغط بعد أن تفكر)</summary><p>انظر إلى الحافة الخارجية لكل خلية: هل للخلية النباتية طبقة إضافية حول غشائها؟ ستعرف الجواب في واجهة الهدف.</p></details>
''')

    # 05 toc (nav)
    toc = [('02_assignment.xhtml', 'بيانات التكليف'), ('03_lesson.xhtml', 'بيانات الدرس'), ('04_objective.xhtml', 'الهدف التعليمي'),
           ('05_toc.xhtml', 'فهرس المحتويات'), ('06_guide.xhtml', 'إرشادات للتلميذ'), ('07_pretest.xhtml', 'تقييم المعرفة الأولية (الاختبار التشخيصي)'),
           ('08_low.xhtml', 'واجهة المسار الأول (المنخفض)'), ('09_mid.xhtml', 'واجهة المسار الثاني (المتوسط)'), ('10_high.xhtml', 'واجهة المسار الثالث (المرتفع)'),
           ('11_goal.xhtml', 'واجهة الهدف التعليمي'), ('12_plan.xhtml', 'خطة الدرس'), ('13_refs.xhtml', 'المصادر والمراجع')]
    lis = '\n'.join(f'<li><a href="{f}">{t}</a></li>' for f, t in toc)
    page('05_toc.xhtml', 'فهرس المحتويات', f'''
<h1>فهرس المحتويات</h1>
<nav epub:type="toc" role="doc-toc" id="toc"><ol>
<li><a href="01_cover.xhtml">الغلاف</a></li>
{lis}
</ol></nav>
<nav epub:type="landmarks" hidden=""><ol><li><a epub:type="cover" href="01_cover.xhtml">الغلاف</a></li><li><a epub:type="toc" href="05_toc.xhtml">الفهرس</a></li><li><a epub:type="bodymatter" href="06_guide.xhtml">بداية الدرس</a></li></ol></nav>
''')

    # 06 guide
    AUDIO = ('<div class="box blue"><p><b>استمع إلى الإرشادات:</b></p><audio controls="controls" src="../media/guide_narration.mp3">'
             '<p>قارئ الكتب لا يدعم تشغيل الصوت؛ الإرشادات مكتوبة أدناه.</p></audio></div>') if os.path.exists(SRC + '/media/guide_narration.mp3') else ''
    page('06_guide.xhtml', 'إرشادات للتلميذ', f'''
<h1>إرشادات للتلميذ: كيف أستعمل هذا الدرس؟</h1>
{AUDIO}
<p>أهلًا بك يا صديقي العالِم الصغير. هذا الدرس مختلف قليلًا: أنت من يقود رحلته، وكل ما تحتاجه هاتف أو جهاز لوحي متصل بالإنترنت.</p>
<ol>
<li><b>ابدأ بالاختبار التشخيصي</b> في صفحة (تقييم المعرفة الأولية). أجب بصدق ودون مساعدة؛ فالاختبار ليس للدرجات، بل ليكشف ما تحتاج إليه. <a href="07_pretest.xhtml">اذهب إلى صفحة الاختبار</a></li>
<li><b>اقرأ نتيجتك</b> من 100، ثم اضغط رابط المسار الذي يقترحه عليك الاختبار، أو ادخله من <a href="07_pretest.xhtml#paths">جدول المسارات</a>.</li>
<li><b>نفّذ نشاط مسارك</b> بالترتيب: اقرأ التعليمات، ثم افتح التقنية الغامرة، ثم أجب عن تقييم المسار.</li>
<li><b>انتقل إلى <a href="11_goal.xhtml">واجهة الهدف التعليمي</a></b> عندما تنجح في تقييم مسارك؛ أما تلميذ المسار الأول فينتقل أولًا إلى <a href="09_mid.xhtml">المسار الثاني</a>، ثم إلى واجهة الهدف. هناك ستضع الخليتين على مكتبك بالواقع المعزز.</li>
<li><b>استعمل رموز QR</b>: إذا كنت تقرأ الكتاب على حاسوب، امسح الرمز بكاميرا الهاتف لتفتح الرابط مباشرة.</li>
<li><b>لا تستعجل</b>: يمكنك إعادة أي نشاط أو تقييم أكثر من مرة حتى تتقن.</li>
</ol>
<div class="box amber"><h2>نصائح للواقع المعزز</h2><ul><li>استعمل متصفح Chrome على أندرويد أو Safari على آيفون.</li><li>اجلس في مكان مضاء، ووجّه الكاميرا إلى سطح مكتب واضح.</li><li>عند أول تشغيل يطلب المتصفح الإذن باستعمال الكاميرا، وفي الآيفون الإذن باستعمال حركة الجهاز أيضًا، فوافق عليه.</li><li>إذا لم يدعم جهازك الواقع المعزز، يمكنك تدوير المشهد وتقريبه على الشاشة نفسها.</li></ul></div>
<div class="box blue"><h2>ماذا يحتاج ولي الأمر أن يعرف؟</h2><p>الدرس ذاتي ولا يجمع أي بيانات عن التلميذ؛ النتائج تظهر على جهازه فقط. يمكنك مساعدته في فتح الروابط أول مرة.</p></div>
{NAVBAR}
''')

    # 07 pretest
    paths = f'''
<h2 id="paths">روابط مسارات التعلم المخصصة</h2>
<p>بعد الاختبار، ادخل المسار الذي يناسب درجتك:</p>
<table>
<tr><th>درجتك في الاختبار</th><th>مسارك</th><th>الرابط</th></tr>
<tr><td>أقل من 25</td><td><span class="pill low">المسار الأول (منخفض)</span> مسار علاجي للأساسيات، يليه المسار الثاني</td><td><a class="btn" href="08_low.xhtml">ادخل المسار الأول</a></td></tr>
<tr class="alt"><td>من 25 إلى 75</td><td><span class="pill mid">المسار الثاني (متوسط)</span> مسار علاجي</td><td><a class="btn" href="09_mid.xhtml">ادخل المسار الثاني</a></td></tr>
<tr><td>أكثر من 75</td><td><span class="pill high">المسار الثالث (مرتفع)</span> مسار إثرائي</td><td><a class="btn" href="10_high.xhtml">ادخل المسار الثالث</a></td></tr>
</table>'''
    QS = json.load(open(ROOT + '/questions.json', encoding='utf-8'))
    SKN = {r[1].split(' ')[0]: r[1] for r in SKILLS}
    qrows = []
    for sk in ['1.1', '1.2', '2.1', '3.1', '4.1', '4.2', '5.1', '5.2']:
        first = True
        for n, (k, q, o, w) in enumerate(QS, 1):
            if k != sk: continue
            qrows.append((SKN[sk] if first else '', str(n), q, LV[n])); first = False
    QTABLE = skills_table(qrows, ('المهارة الفرعية', 'رقم السؤال', 'نص السؤال', 'المستوى'))
    page('07_pretest.xhtml', 'تقييم المعرفة الأولية', f'''
<h1>تقييم المعرفة الأولية: الاختبار التشخيصي</h1>
<p>قبل أن نبدأ، نريد أن نعرف ما تتذكره عن الخلية من الدرس السابق ومن الصفوف الماضية. الاختبار فيه 20 سؤالًا من نوع الاختيار من متعدد، لكل سؤال 5 درجات، والدرجة الكلية 100. الأسئلة تبدأ سهلة ثم تصعب قليلًا.</p>
{linkbox('test', 'رابط الاختبار التشخيصي الإلكتروني', L['test'], '<p>يعرض الاختبار في نهايته درجتك وجدول مهاراتك، ويقترح عليك المسار المناسب تلقائيًا.</p>', h=2)}
<h2>المهارات والمعارف السابقة وأسئلتها</h2>
<p>حلّلتُ المعارف التي يحتاجها التلميذ قبل هذا الدرس إلى خمس مهارات رئيسة وثماني مهارات فرعية، ولكل مهارة فرعية سؤالان أو ثلاثة:</p>
{skills_table(SKILLS4, ('المهارة الرئيسة', 'المهارة أو المعرفة الفرعية', 'صلتها بالهدف التعليمي', 'أسئلة الاختبار (مستواها)'), merge=(0, 2))}
<p>تسير الأسئلة العشرون من السهل إلى الصعب: أسئلة التذكر أولًا (1–7)، ثم أسئلة الفهم (8–14)، ثم أسئلة التطبيق (15–20). وفي داخل كل مستوى تأتي المهارات بترتيبها من الأساسية (مفهوم الخلية) إلى الأوسع (التنظيم والتغذية).</p>
<h2>نص أسئلة الاختبار مرتبة بحسب المهارات</h2>
<p>الأسئلة هنا بلا بدائل ولا إجابات، حتى لا تنكشف الإجابة قبل الاختبار:</p>
{QTABLE}
{tpack('اختبار إلكتروني تفاعلي على الويب يصحح نفسه، ويعرض الدرجة وجدول المهارات، ويوجّه التلميذ تلقائيًا إلى مساره.', 'التقويم التشخيصي والتعلم الذاتي: يجيب التلميذ وحده، ثم يطّلع على نتيجته وتغذية راجعة لكل سؤال.', 'المعارف السابقة اللازمة للدرس: الخلية والنظرية الخلوية والمجهر وعدد الخلايا ومستويات التنظيم والتغذية.', 'التصحيح الفوري وجدول المهارات يحولان الاختبار من درجة إلى تشخيص يبني عليه التلميذ قراره، ويستطيع مراجعة إجاباته وتغييرها قبل الإرسال.', 'خلط البدائل في كل محاولة، وأيقونة لكل مهارة، يجعلان الاختبار يقيس فهم المحتوى لا حفظ موضع الإجابة.', 'رتّبت الأسئلة من التذكر إلى الفهم ثم التطبيق، وجعلت لكل مهارة فرعية سؤالين أو ثلاثة حتى لا يُحكم على مهارة بسؤال واحد.', 'يقيس الاختبار محتوى محددًا بطريقة تشخيصية، وتوجّه التقنية كل تلميذ إلى مسار يناسبه وفق نظام التدريس الذكي.', 'الاختبار التشخيصي وفق نموذج TPACK')}
{paths}
{NAVBAR}
''')

    # 08 low
    page('08_low.xhtml', 'المسار الأول', f'''
<h1><span class="pill low">المسار الأول</span> مسار التعلم المنخفض: مغامرة المجهر</h1>
<p class="small">لمن حصل على أقل من 25 في الاختبار التشخيصي. مسار علاجي.</p>
<h2>ما الذي ستتعلمه في هذا المسار؟ (الفاقد التعليمي)</h2>
{skills_table([r for r in SKILLS[:4]], ('المهارة الرئيسة', 'المهارة أو المعرفة الفرعية التي ستتعلمها', 'أسئلة الاختبار المرتبطة'))}
<h2>النشاط الغامر: لعبة (مغامرة المجهر)</h2>
<p>ستصبح عالمًا صغيرًا يكتشف الخلايا كما اكتشفها العلماء أول مرة. اللعبة أربع مراحل، وفي كل مرحلة تجمع نقاطًا وثلاث نجوم، ووسامًا في نهايتها:</p>
<ol>
<li><b>أجهّز المجهر:</b> ضع الشريحة على المنضدة واختر قوة التكبير حتى ترى خلايا الفلين كما رآها روبرت هوك.</li>
<li><b>ماذا أرى؟</b> كبّر ورقة نبات وجلد الإنسان، وابحث عن الوحدة التي تتكرر فيهما.</li>
<li><b>النظرية الخلوية:</b> أكمل بطاقات أفكار النظرية الخلوية الثلاث، وطابق كل فكرة بمثال.</li>
<li><b>فرز المخلوقات:</b> ضع كل مخلوق في سلة (وحيد الخلية) أو سلة (متعدد الخلايا)، ثم أجب عن سؤال التحدي عن مستعمرة طحلب الفولفوكس.</li>
</ol>
<p><b>الاستراتيجية:</b> التعلم القائم على اللعب <span class="en">(Game-Based Learning)</span>.</p>
{roles(['يصمم اللعبة ويحدد قواعدها ومعيار الفوز.', 'يتجول بين التلاميذ ويطّلع على لوحة النقاط في أجهزتهم، ويقدم تلميحًا لمن يتعثر في مرحلة.', 'يناقش الأخطاء الشائعة بعد اللعب.'],
       ['يقرأ تعليمات كل مرحلة وينفذ المهام بنفسه.', 'يستعمل التلميح عند الحاجة، ويعيد المرحلة حتى يجمع النجوم الثلاث.', 'يدوّن ما اكتشفه في بطاقة (ماذا اكتشفت؟).'])}
{tpack('التلعيب <span class="en">(Gamification)</span> <span class="en">(Deterding et al., 2011)</span>: لعبة ويب فيها نقاط ونجوم وأوسمة وتغذية راجعة فورية.', 'التعلم القائم على اللعب: التكرار حتى الإتقان دون ملل.', 'الخلية وحدة البناء، والنظرية الخلوية، ودور المجهر، والمخلوق الوحيد الخلية والمتعدد الخلايا.', 'النقاط والنجوم والتلميح الذي يكلّف نقاطًا تجعل إعادة المرحلة حتى الإتقان جزءًا من اللعب لا عقوبة، والتغذية الراجعة تظهر بعد كل خطوة.', 'محاكاة المجهر والتكبير التدريجي تجعل الخلايا التي لا تُرى بالعين المجردة مرئية، وسحب المخلوقات إلى السلال يجسّد الفرق بين الوحيد الخلية والمتعدد الخلايا.', 'تسير المراحل من خبرة الاكتشاف (خلايا الفلين) إلى تعميم النظرية الخلوية ثم التصنيف، أي من المحسوس إلى المجرد، وهو ما يحتاجه تلميذ يفتقر إلى الأساسيات.', 'لعبة تعالج فاقدًا محددًا (المهارات 1.1 إلى 3.1) بتقنية تحفّز التلميذ الذي تعثّر في الاختبار، وتمنحه تغذية راجعة فورية، ثم تنقله إلى المسار الثاني.')}
<div class="fig"><img src="../img/shot_low.jpg" alt="لقطة من لعبة مغامرة المجهر"/><p class="cap">لقطة من اللعبة</p></div>
{linkbox('low', 'التقنية الغامرة: لعبة (مغامرة المجهر)', L['low'])}
{linkbox('lowq', 'تقييم المسار الأول', L['lowq'], '<p>ستة أسئلة بتغذية راجعة بعد كل إجابة. إذا أجبت عن خمسة أسئلة منها على الأقل إجابة صحيحة، تنتقل إلى المسار الثاني لتستكمل مستويات التنظيم والتغذية، ثم إلى واجهة الهدف.</p>', 'amber')}
<p><a class="btn" href="09_mid.xhtml">انتقل إلى المسار الثاني</a> <a class="btn alt" href="07_pretest.xhtml">عد إلى الاختبار التشخيصي</a></p>
{NAVBAR}
''')

    # 09 mid
    page('09_mid.xhtml', 'المسار الثاني', f'''
<h1><span class="pill mid">المسار الثاني</span> مسار التعلم المتوسط: (رحلة 360: من الورقة إلى الخلية)</h1>
<p class="small">لمن حصل على درجة من 25 إلى 75 في الاختبار التشخيصي، ولمن أنهى المسار الأول. مسار علاجي.</p>
<div class="box amber"><p>إذا أظهرت لك نتيجة الاختبار أنك أخطأت في أسئلة الأساسيات (المهارات 1.1 إلى 3.1)، فابدأ بمراجعتها في <a href="08_low.xhtml">المسار الأول: مغامرة المجهر</a>، ثم عد إلى هذه الرحلة.</p></div>
<h2>ما الذي ستتعلمه في هذا المسار؟ (الفاقد التعليمي)</h2>
{skills_table([r for r in SKILLS[4:]], ('المهارة الرئيسة', 'المهارة أو المعرفة الفرعية التي ستتعلمها', 'أسئلة الاختبار المرتبطة'))}
<h2>النشاط الغامر: (رحلة 360)</h2>
<p>ستقف في وسط مشهد ثلاثي الأبعاد تدور فيه بجهازك كأنك داخله، وحولك أربع محطات. لا تُفتح المحطة التالية حتى تجيب عن سؤال المحطة التي قبلها:</p>
<ol>
<li><b>مستويات التنظيم في الإنسان:</b> من المخلوق إلى جهاز الدوران إلى القلب إلى النسيج العضلي إلى الخلية.</li>
<li><b>مستويات التنظيم في النبات:</b> من النبات إلى الورقة إلى النسيج إلى الخلية.</li>
<li><b>مصنع الغذاء:</b> كيف تصنع الورقة الغذاء من ضوء الشمس والماء وثاني أكسيد الكربون؟</li>
<li><b>من يأكل ماذا؟</b> النبات منتج، والأرنب والصقر مستهلكان.</li>
</ol>
<p><b>الاستراتيجية:</b> الاستقصاء الموجّه <span class="en">(Guided Inquiry)</span>.</p>
{roles(['يصمم المشهد وأسئلة الاستقصاء في كل محطة.', 'يوجّه التلميذ بأسئلة مثل: ماذا يحدث لو غاب ضوء الشمس؟', 'يتابع إجابات التلميذ ويقدم الدعم عند الحاجة.'],
       ['يستكشف المحطات بالترتيب ويلاحظ ما فيها.', 'يرتب مستويات التنظيم بنفسه ويجيب عن سؤال كل محطة.', 'يلخص ما وصل إليه في جملة واحدة.'])}
{tpack('مشهد 360 درجة يُستكشف بتحريك الجهاز أو سحب الشاشة، ويمكن دخوله بالواقع الافتراضي <span class="en">(VR)</span> في الأجهزة الداعمة، مع محطات تفاعلية.', 'الاستقصاء الموجّه: أسئلة متدرجة تقود التلميذ إلى الاستنتاج بنفسه.', 'النسيج والعضو، وترتيب مستويات التنظيم، والبناء الضوئي، والمنتج والمستهلك.', 'لا تُفتح المحطة التالية إلا بعد الإجابة، فتتحول الحركة في المشهد إلى سلسلة استقصاء، مع تلميح أول ثم تلميح أوضح، وسؤال (ماذا يحدث لو...؟) بعد كل إجابة صحيحة.', 'يعرض المشهد المستويات متتابعة في مكان واحد من المخلوق إلى الخلية، ويُظهر بجسيمات متحركة ما يدخل الورقة وما يخرج منها في مصنع الغذاء.', 'تبدأ الرحلة بجسم الإنسان المألوف للتلميذ ثم بالنبات ثم بالتغذية، لأن مستويات التنظيم أسهل فهمًا في جسمه قبل تعميمها.', 'رحلة واحدة تعالج فاقد المهارات 4.1 إلى 5.2 بالاستقصاء داخل بيئة غامرة، وتنتهي بجملة تلخيص وتقييم يقود إلى واجهة الهدف.')}
<div class="fig"><img src="../img/shot_mid.jpg" alt="لقطة من مشهد رحلة 360"/><p class="cap">لقطة من المشهد</p></div>
{linkbox('mid', 'التقنية الغامرة: (رحلة 360: من الورقة إلى الخلية)', L['mid'])}
{linkbox('midq', 'تقييم المسار الثاني', L['midq'], '<p>ستة أسئلة (ترتيب واختيار من متعدد) بتغذية راجعة. معيار النجاح 5 من 6، وبعده تنتقل إلى واجهة الهدف. وإن لم تبلغه فعُد إلى الرحلة وراجع المحطة التي تذكرها الملاحظة تحت كل سؤال أخطأت فيه.</p>', 'amber')}
<p><a class="btn" href="11_goal.xhtml">انتقل إلى واجهة الهدف التعليمي</a> <a class="btn alt" href="07_pretest.xhtml">عد إلى الاختبار التشخيصي</a></p>
{NAVBAR}
''')

    # 10 high
    ENR2 = [('ث1 يربط شكل الخلية المتخصصة بوظيفتها', 'يطابق الخلايا المتخصصة الست بوظائفها (6 من 6)'),
            ('ث2 يبرر ملاءمة الشكل للوظيفة بدليل من الشكل', 'يختار التبرير الصحيح من شكل كل خلية من الخلايا الست'),
            ('ث3 يقترح صفات خلية لمهمة جديدة ويبررها', 'يختار الصفة الأساسية لمهمة الخلية الجديدة، ويضيف الجدار الخلوي إن كانت نباتية، فينال تصميمه نجمتين على الأقل')]
    ENR = [('الخلايا المتخصصة', 'خلية الدم الحمراء: قرص مقعر الوجهين بلا نواة، ينقل الأكسجين', 'جديد'),
           ('', 'الخلية العصبية: طويلة متفرعة تنقل الرسائل العصبية', 'جديد'),
           ('', 'الخلية العضلية: طويلة تنقبض، وفيها ميتوكندريا كثيرة', 'جديد'),
           ('', 'خلية الشعيرة الجذرية: امتدادها الطويل يزيد مساحة امتصاص الماء', 'جديد'),
           ('', 'الخلايا الحارسة: زوج يفتح الثغر في الورقة ويغلقه', 'جديد'),
           ('', 'الخلية العمادية في الورقة: غنية بالبلاستيدات الخضراء لصنع الغذاء', 'جديد'),
           ('العلاقة بين التركيب والوظيفة', 'يستنتج كيف يلائم شكل الخلية وتراكيبها وظيفتها', 'جديد')]
    page('10_high.xhtml', 'المسار الثالث', f'''
<h1><span class="pill high">المسار الثالث</span> مسار التعلم المرتفع: متحف الخلايا المتخصصة</h1>
<p class="small">لمن حصل على أكثر من 75 في الاختبار التشخيصي. مسار إثرائي.</p>
<h2>المحتوى الإثرائي الجديد في هذا المسار</h2>
{skills_table(ENR, ('الموضوع', 'المعرفة أو المهارة الإضافية', 'النوع'))}
<h2>المعارف والمهارات الإثرائية ومؤشرات أدائها</h2>
{skills_table(ENR2, ('المعرفة أو المهارة الإثرائية', 'مؤشر الأداء'))}
<h2>النشاط الغامر: (متحف الخلايا المتخصصة)</h2>
<div class="box blue"><h3>المشكلة</h3><p>يجهّز متحف العلوم في المدرسة جناحًا للخلايا، وطلب منك أمينه أن تضع تحت كل خلية بطاقة وظيفتها: نقل الأكسجين، ونقل الرسائل، والحركة، وامتصاص الماء، وفتح الثغور وإغلاقها، وصنع الغذاء. عليك أن تبرر اختيارك من شكل الخلية، ثم تقترح خلية لمهمة جديدة.</p></div>
<ol>
<li>اقرأ (بطاقة الأدلة) عند مدخل المتحف: الميتوكندريا مصدر طاقة الخلية، والبلاستيدات الخضراء فيها الكلوروفيل الذي يمتص ضوء الشمس لصنع الغذاء، والنواة مركز التحكم في معظم الخلايا، والجدار الخلوي طبقة صلبة تدعم الخلية النباتية، والفجوة العصارية تخزن الماء والغذاء.</li>
<li>تجوّل في قاعة المتحف ثلاثية الأبعاد، واضغط على كل خزانة لترى الخلية وبطاقة دليلها. ويمكنك أن تضع الخلايا الست معًا على مكتبك بالواقع المعزز <span class="en">(WebAR)</span> من زر (مكتبي)، فتدور حولها وتقرأ بطاقة كل خلية.</li>
<li>طابق كل وظيفة بالخلية المناسبة، واختر صفة الشكل التي تبرر اختيارك.</li>
<li>في النهاية صمّم خلية لمهمة جديدة، مثل خلية تحتاج طاقة كثيرة، واختر لها التراكيب المناسبة.</li>
</ol>
<p><b>معيار نجاح النشاط:</b> مطابقة الخلايا الست بوظائفها واختيار التبرير الصحيح من شكل كل منها (6 من 6)، وتصميم خلية لمهمة جديدة تنال نجمتين على الأقل، أي فيها الصفة الأساسية للمهمة والجدار الخلوي إن كانت نباتية، ثم الانتقال إلى واجهة الهدف.</p>
<p><b>الاستراتيجية:</b> التعلم القائم على حل المشكلات <span class="en">(Problem-Based Learning)</span>.</p>
{roles(['يطرح المشكلة ويوفر بطاقات الأدلة.', 'يطرح أسئلة سابرة: لماذا جاء شكل هذه الخلية هكذا؟', 'يقيّم تبريرات التلميذ وتصميمه.'],
       ['يتجول في المتحف ويجمع الأدلة، ويضع خلايا المتحف الست على مكتبه بالواقع المعزز.', 'يطابق الشكل بالوظيفة ويبرر اختياره.', 'يصمم خلية لمهمة جديدة.'])}
{tpack('قاعة متحف 360 درجة يمكن دخولها بالواقع الافتراضي <span class="en">(VR)</span>، مع تحدي مطابقة فيه نقاط، ومتحف مصغّر يضع الخلايا الست معًا على مكتب التلميذ بالواقع المعزز <span class="en">(WebAR)</span>.', 'التعلم القائم على حل المشكلات: مشكلة حقيقية تتطلب تبريرًا وتصميمًا.', 'الخلايا المتخصصة والعلاقة بين التركيب والوظيفة؛ وهي علاقة تحتاج إلى رؤية أشكال ثلاثية الأبعاد ومقارنتها.', 'بطاقات الأدلة وأسئلة التبرير والنقاط تجعل التلميذ يبني حجته بنفسه، وتصميم خلية لمهمة جديدة مهمة مفتوحة تتحدى المتفوق.', 'النماذج الثلاثية الأبعاد والواقع المعزز تُظهر شكل الخلية من كل الجهات، وهذا الشكل هو الدليل نفسه الذي يربط به التلميذ التركيب بالوظيفة.', 'المشكلة التي يطرحها أمين المتحف تجعل علاقة التركيب بالوظيفة سؤالًا يحتاج إلى حل لا معلومة تُحفظ، وبطاقة الأدلة تقدم له التراكيب قبل أن يستعملها.', 'متحف إثرائي يوسّع الهدف نفسه (التركيب والوظيفة) إلى خلايا متخصصة، بتقنيات غامرة تخدم حل المشكلة، ثم يعيد التلميذ إلى واجهة الهدف.')}
<div class="fig"><img src="../img/shot_high.jpg" alt="لقطة من متحف الخلايا المتخصصة"/><p class="cap">لقطة من المتحف</p></div>
<div class="fig"><img src="../img/shot_high_ar.jpg" alt="المتحف المصغّر: ست منصات في دائرة، على كل منصة خلية متخصصة واسمها ورقمها"/><p class="cap">المتحف المصغّر في نافذة (المتحف على مكتبي): الخلايا الست معًا</p></div>
{linkbox('high', 'التقنية الغامرة: (متحف الخلايا المتخصصة)', L['high'])}
{linkbox('highq', 'تقييم المسار الثالث', L['highq'], '<p>ستة أسئلة مطابقة وتبرير بتغذية راجعة، ومعيار النجاح فيها 5 من 6، وبعده تنتقل إلى واجهة الهدف.</p>', 'amber')}
<p><a class="btn" href="11_goal.xhtml">انتقل إلى واجهة الهدف التعليمي</a> <a class="btn alt" href="07_pretest.xhtml">عد إلى الاختبار التشخيصي</a></p>
{NAVBAR}
''')

    # 11 goal
    VIDEO = ('<div class="fig"><video controls="controls" style="width:100%" poster="../media/cells_turntable_poster.jpg" src="../media/cells_turntable.mp4">'
             '<p>قارئ الكتب لا يدعم تشغيل الفيديو. افتح رابط واجهة الهدف لترى النموذجين.</p></video>'
             '<p class="cap">شاهد النموذجين يدوران قبل أن تضعهما على مكتبك: ماذا تلاحظ عند حافة كل خلية؟</p></div>') if os.path.exists(SRC + '/media/cells_turntable.mp4') else ''
    page('11_goal.xhtml', 'واجهة الهدف التعليمي', f'''
<h1><span class="pill goal">واجهة الهدف</span> الخليتان على مكتبي</h1>
<div class="box purple"><h2>الهدف التعليمي</h2><p>{C.OBJECTIVE}</p></div>
<h2>النشاط الغامر: (الخليتان على مكتبي) بتقنية WebAR</h2>
{VIDEO}
<ol>
<li>افتح الرابط على الهاتف أو الجهاز اللوحي، فتجد الخليتين معًا في مشهد واحد. اضغط على أرقام أجزاء (الخلية النباتية) لتقرأ اسم كل تركيب ووظيفته.</li>
<li>كرّر ذلك مع أجزاء (الخلية الحيوانية). الرقم واللون نفسهما يعنيان الجزء نفسه في الخليتين.</li>
<li>اضغط (ضع الخليتين على مكتبي)، ووجّه الكاميرا إلى سطح مكتبك، واضغط الشاشة عندما تظهر الدائرة. دُر حول الخليتين واقترب منهما، واضغط الأرقام لتقارن بينهما.</li>
<li>ضع بطاقات التراكيب في شكل فن: (نباتية فقط) أو (مشتركة) أو (حيوانية فقط)، وستعرف فورًا إن كان تصنيفك صحيحًا.</li>
<li>اكتب في جدول المقارنة ثلاثة أوجه تشابه وثلاثة أوجه اختلاف، واذكر مع كل اختلاف وظيفة التركيب. حاول أن تنتهي خلال 15 دقيقة.</li>
</ol>
<p><b>الاستراتيجية:</b> التعلم بالاستكشاف مع منظم بياني للمقارنة (شكل فن).</p>
{roles(['يصمم النموذجين ثلاثيي الأبعاد ويضبط أسماء التراكيب ووظائفها.', 'يقدم تعليمات تشغيل الواقع المعزز.', 'يتابع تصنيف البطاقات ويناقش الأخطاء الشائعة: الظن أن الخلية الحيوانية بلا فجوات، وأن الخلية النباتية بلا غشاء بلازمي لأن لها جدارًا، وأنها بلا ميتوكندريا لأن فيها بلاستيدات خضراء.', 'يربط بالمسار الثالث: معظم الخلايا لها نواة، وخلية الدم الحمراء الناضجة في الإنسان استثناء بلا نواة.'],
       ['يشغّل التقنية ويستكشف النموذجين بنفسه.', 'يقرأ وظيفة كل تركيب ويصنف التراكيب في شكل فن.', 'يكتب المقارنة في الجدول.'])}
{tpack('الواقع المعزز عبر الويب <span class="en">(WebAR)</span>: الخليتان معًا في مشهد واحد يوضع على مكتب التلميذ من المتصفح دون تطبيق.', 'التعلم بالاستكشاف، ثم ترتيب الملاحظات في منظم بياني (شكل فن).', 'تراكيب الخلية النباتية والخلية الحيوانية ووظائفها، وأوجه التشابه والاختلاف بينهما (ص 22–23).', 'يستكشف التلميذ النموذج بحرية، ثم يصنّف التراكيب في شكل فن بتغذية راجعة فورية، ثم يكتب المقارنة؛ تدرّج من الملاحظة إلى التصنيف إلى الكتابة.', 'الواقع المعزز يحوّل الرسم المسطح في الكتاب إلى جسم يدور حوله التلميذ، والأرقام والألوان الموحدة للتراكيب في الخليتين تسهّل المقارنة.', 'شكل فن منظم بياني يناسب المقارنة لأنه يفصل المشترك عن الخاص، ويكشف أخطاء شائعة مثل الظن أن الخلية الحيوانية بلا فجوات.', 'تجتمع التقنية والاستراتيجية والمحتوى لتحقيق هدف واحد قابل للقياس: ثلاثة أوجه تشابه وثلاثة أوجه اختلاف مع وظيفة كل تركيب مختلف.')}
<div class="fig"><img src="../img/shot_ar.jpg" alt="الخلية النباتية والخلية الحيوانية معًا في مشهد واحد، وعلى أجزائهما أرقام ملونة"/><p class="cap">الخليتان معًا في مشهد واحد كما تظهران في صفحة الواقع المعزز</p></div>
{linkbox('ar', 'التقنية الغامرة: (الخليتان على مكتبي) بالواقع المعزز WebAR', L['ar'], '<p>امسح الرمز بالهاتف مباشرة لتضع الخليتين على مكتبك.</p>', 'purple')}
{linkbox('arq', 'تقييم الهدف: (تحدي المقارنة)', L['arq'], '<p>ثمانية أسئلة تطبيق وتحليل بتغذية راجعة، والنجاح 6 من 8. معيار تحقق الهدف: ثلاثة أوجه تشابه وثلاثة أوجه اختلاف صحيحة في جدول المقارنة، مع ربط كل اختلاف بوظيفة التركيب.</p>', 'amber')}
<details><summary>تحقّق من فهمك قبل التحدي: ما التركيبان اللذان لا يوجدان إلا في الخلية النباتية؟</summary><p>الجدار الخلوي والبلاستيدات الخضراء. والفجوة العصارية موجودة في الخليتين، لكنها في النباتية أكبر بكثير.</p></details>
{NAVBAR}
''')

    # 12 plan
    def li(items):
        out = ''
        for k, t in items:
            if k == 'h': out += f'<p><b><u>{t}</u></b></p>'
            elif k == 'role': out += f'<p><b>{t}</b></p>'
            elif k == 'li': out += f'<p>- {t}</p>'
            elif k == 'link': out += f'<p class="url"><a href="{t}">{t}</a></p>'
            else: out += f'<p>{t}</p>'
        return out
    gen = ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td></tr>' for row in C.GENERAL for a, b in row if not (PUBLIC and a == 'الرقم الجامعي'))
    les = ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td></tr>' for a, b in C.LESSON)
    rows = ''
    for r in C.ROWS:
        ev = ''.join(f'<p class="url"><a href="{x}">{x}</a></p>' if x.startswith('http') else f'<p>{x}</p>' for x in r['eval'])
        rows += f'<tr><td>{r["time"]}</td><td><b>{r["obj"]}</b></td><td>' + ''.join(f'<p>{x}</p>' for x in r['mat']) + f'</td><td>{li(r["proc"])}</td><td>{ev}</td></tr>'
    tk = ''.join(f'<li><b>{a}:</b> {b}</li>' for a, b in C.TK)
    pk = ''.join(f'<li><b>{a}:</b> {b}</li>' for a, b in C.PK)
    ck = ''.join(f'<li>{x}</li>' for x in C.CK)
    cr = f'<h2 class="crit">1) النقد الذاتي حول النقاط المحددة:</h2><p>{C.CRITIQUE_INTRO}</p>' + ''.join(f'<h2 class="crit">{i}) {t}:</h2><p><b>نقاط القوة:</b> {s}</p><p><b>جوانب التطوير:</b> {d}</p>' for i, (t, s, d) in enumerate(C.CRITIQUE, 2))
    page('12_plan.xhtml', 'خطة الدرس', f'''
<h1>خطة الدرس</h1>
<p class="small">أعددت هذه الخطة وفق نموذج خطة الدرس المعتمد في كلية البحرين للمعلمين، ويمكن أيضًا فتحها بصيغة Word أو PDF المرفقة مع المشروع.</p>
<table class="planhead"><tr><td><img src="../img/logo_btc.png" alt="شعار كلية البحرين للمعلمين"/></td><td><b style="font-size:1.3em">خطة درس</b></td><td><img src="../img/logo_moe.png" alt="شعار وزارة التربية والتعليم"/></td></tr></table>
<p class="bar">معلومات عامة</p><table>{gen}</table>
<p class="bar">معلومات الدرس</p><table>{les}</table>
<p class="bar">المحتوى</p>
<table class="ctab"><tr><th>الزمن</th><th>الأهداف التعليمية (مستويات بلوم)</th><th>المواد التعليمية/ الاستراتيجيات التعليمية</th><th>الإجراءات والأنشطة</th><th>تقييم التعلم/ التقويم من أجل التعلم</th></tr>{rows}</table>
<h2 class="crit">التكنولوجيا المستخدمة (TK):</h2><ul>{tk}</ul>
<h2 class="crit">البيداغوجيا المستخدمة (PK):</h2><ul>{pk}</ul>
<h2 class="crit">المحتوى المعرفي (CK):</h2><ul>{ck}</ul>
<h2 class="crit">سبب اختيار التقنية:</h2><p>{C.WHY_TECH}</p>
<h2 class="crit">سبب اختيار الاستراتيجية:</h2><p>{C.WHY_STRAT}</p>
{cr}
<p class="small">المصادر والأدوات الرقمية للخطة في صفحة <a href="13_refs.xhtml">المصادر والمراجع</a>.</p>
''')

    # 13 refs
    def ital(x): return re.sub(r'\*([^*]+)\*', r'<i>\1</i>', E(x))
    refs = ''.join((f'<p class="en" style="text-align:left;padding-left:2em;text-indent:-2em">{ital(x)}</p>' if not ('؀' <= x[0] <= 'ۿ') else f'<p>{ital(x)}</p>') for x in C.REFS)
    tools = ''.join(f'<tr><td>{a}</td><td class="url"><a href="{b}">{b}</a></td></tr>' for a, b in C.TOOLS)
    page('13_refs.xhtml', 'المصادر والمراجع', f'''
<h1>المصادر والمراجع</h1>
<h2>المراجع (APA 7)</h2>
{refs}
<h2>الأدوات والروابط المستخدمة في الدرس</h2>
<table><tr><th>الأداة</th><th>الرابط</th></tr>{tools}</table>
<p class="small">جميع الرسوم والنماذج ثلاثية الأبعاد في صفحات الدرس من تصميمي{'، والصور المأخوذة من كتاب المقرر في صفحة (بيانات الدرس) للتوثيق فقط' if HAS_BOOK else ''}.</p>
''')

    # OPF + container
    open(f'{SRC}/mimetype', 'w').write('application/epub+zip')
    open(f'{SRC}/META-INF/container.xml', 'w').write('<?xml version="1.0"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
    # Apple Books: استعمل الخط العربي المضمَّن في الكتاب بدل خط القارئ
    open(f'{SRC}/META-INF/com.apple.ibooks.display-options.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<display_options><platform name="*"><option name="specified-fonts">true</option></platform></display_options>\n')
    pages = sorted(os.listdir(f'{B}/text'))
    items, spine = [], []
    for i, f in enumerate(pages):
        props = ' properties="nav"' if f == '05_toc.xhtml' else ''
        items.append(f'<item id="p{i}" href="text/{f}" media-type="application/xhtml+xml"{props}/>')
        spine.append(f'<itemref idref="p{i}"/>')
    for f in sorted(os.listdir(f'{B}/img')):
        mt = 'image/jpeg' if f.endswith('.jpg') else 'image/png'
        props = ' properties="cover-image"' if f == 'cover.jpg' else ''
        items.append(f'<item id="img_{f.replace(".", "_")}" href="img/{f}" media-type="{mt}"{props}/>')
    for f in sorted(os.listdir(f'{B}/fonts')):
        items.append(f'<item id="font_{f.replace(".", "_").replace("-", "_")}" href="fonts/{f}" media-type="font/ttf"/>')
    MT = {'.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.png': 'image/png'}
    for f in sorted(os.listdir(f'{B}/media')):
        items.append(f'<item id="media_{f.replace(".", "_").replace("-", "_")}" href="media/{f}" media-type="{MT[os.path.splitext(f)[1]]}"/>')
    items.append('<item id="css" href="css/book.css" media-type="text/css"/>')
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    opf = f'''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="ar" dir="rtl">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="uid">urn:uuid:{uuid.uuid5(uuid.NAMESPACE_URL, 'tcit419-cells-202102571')}</dc:identifier>
<dc:title>الخلية النباتية والخلية الحيوانية: درس رقمي تفاعلي</dc:title>
<dc:creator>{STUDENT['name']}</dc:creator>
<dc:language>ar</dc:language>
<dc:subject>العلوم، الصف السادس</dc:subject>
<dc:description>درس رقمي تفاعلي وفق نظام التدريس الذكي، المشروع النهائي لمقرر تكنولوجيا التعليم الإبداعية TCIT419</dc:description>
<meta property="dcterms:modified">{now}</meta>
<meta name="cover" content="img_cover_jpg"/>
<meta property="schema:accessMode">textual</meta>
<meta property="schema:accessMode">visual</meta>
<meta property="schema:accessMode">auditory</meta>
<meta property="schema:accessModeSufficient">textual</meta>
<meta property="schema:accessModeSufficient">textual,visual</meta>
<meta property="schema:accessibilityFeature">structuralNavigation</meta>
<meta property="schema:accessibilityFeature">tableOfContents</meta>
<meta property="schema:accessibilityFeature">readingOrder</meta>
<meta property="schema:accessibilityFeature">alternativeText</meta>
<meta property="schema:accessibilityHazard">none</meta>
<meta property="schema:accessibilitySummary">كتاب نصي منظم بعناوين متدرجة وفهرس للتنقل، ولكل صورة نص بديل، والإرشادات الصوتية مكتوبة أيضًا في الصفحة نفسها. أما الأنشطة التفاعلية فتُفتح في المتصفح من الروابط ورموز QR.</meta>
</metadata>
<manifest>
{chr(10).join(items)}
</manifest>
<spine page-progression-direction="rtl">
{chr(10).join(spine)}
</spine>
</package>'''
    open(f'{B}/content.opf', 'w', encoding='utf-8').write(opf)

    os.makedirs(OUT, exist_ok=True)
    path = f'{OUT}/' + ('book_public.epub' if PUBLIC else 'Cells_Lesson_TCIT419_Sajjad.epub')
    with zipfile.ZipFile(path, 'w') as z:
        z.write(f'{SRC}/mimetype', 'mimetype', compress_type=zipfile.ZIP_STORED)
        for base, _, files in os.walk(SRC):
            for f in files:
                full = os.path.join(base, f); rel = os.path.relpath(full, SRC)
                if rel == 'mimetype' or rel.startswith('img/') or rel.startswith('media/'): continue
                z.write(full, rel, compress_type=zipfile.ZIP_DEFLATED)
    print('epub:', path, round(os.path.getsize(path) / 1e6, 2), 'MB')


if __name__ == '__main__':
    build()
