# -*- coding: utf-8 -*-
"""Build the interactive EPUB3 book for the TCIT419 final project."""
import os, sys, shutil, zipfile, uuid, datetime, html
sys.path.insert(0, '/home/user/work/tcit419')
import plan_content as C
import qrcode

ROOT = '/home/user/work/tcit419'
SRC = ROOT + '/epub_src'
OUT = ROOT + '/out'
B = SRC + '/OEBPS'
L = C.L
E = html.escape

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
.box.purple{border-right-color:#6b46c1;background:#f6f3fd;border-color:#ddd3f5}
.box.red{border-right-color:#c53030;background:#fff5f5;border-color:#f5cccc}
table{border-collapse:collapse;width:100%;margin:.6em 0;font-size:.92em}
th,td{border:1px solid #cbd5e0;padding:.35em .5em;vertical-align:top;text-align:right}
th{background:#2f855a;color:#fff}
tr.alt td{background:#f7faf8}
.qr{float:left;width:7em;margin:0 0 .4em .8em;text-align:center;font-size:.75em;color:#4a5568}
.qr img{width:7em;height:7em}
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
.pill.low{background:#c53030}.pill.mid{background:#d97706}.pill.high{background:#2b6cb0}.pill.goal{background:#6b46c1}
details{border:1px solid #cbd5e0;border-radius:8px;padding:.4em .7em;margin:.5em 0;background:#fff}
summary{font-weight:bold;color:#2f855a;cursor:pointer}
.cover{margin:0;padding:0;text-align:center}
.cover img{max-width:100%;max-height:100%}
.small{font-size:.85em;color:#4a5568}
.tpack td:first-child{font-weight:bold;width:24%}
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


def linkbox(key, label, url, note='', cls=''):
    q = qr(key, url)
    return (f'<div class="box {cls}"><div class="qr"><img src="{q}" alt="رمز QR: {E(label)}"/><br/>امسح الرمز بالهاتف</div>'
            f'<h3>{E(label)}</h3>{note}<p><a class="btn" href="{E(url)}">افتح الرابط</a></p><p class="url">{E(url)}</p><div style="clear:both"></div></div>')


def tpack(t, p, c):
    return (f'<table class="tpack"><tr><th colspan="2">النشاط وفق نموذج TPACK</th></tr>'
            f'<tr><td>التقنية (T)</td><td>{t}</td></tr><tr class="alt"><td>طريقة التدريس (P)</td><td>{p}</td></tr><tr><td>المحتوى (C)</td><td>{c}</td></tr></table>')


def roles(teacher, student):
    tl = ''.join(f'<li>{x}</li>' for x in teacher)
    sl = ''.join(f'<li>{x}</li>' for x in student)
    return (f'<table><tr><th>دور المعلم</th><th>دور التلميذ</th></tr><tr><td><ul>{tl}</ul></td><td><ul>{sl}</ul></td></tr></table>')


NAVBAR = ('<div class="nav"><b>التنقل:</b> <a href="07_pretest.xhtml#paths">المسارات الثلاثة</a> · '
          '<a href="08_low.xhtml">المسار الأول</a> · <a href="09_mid.xhtml">المسار الثاني</a> · '
          '<a href="10_high.xhtml">المسار الثالث</a> · <a href="11_goal.xhtml">واجهة الهدف التعليمي</a> · <a href="05_toc.xhtml">الفهرس</a></div>')

LV = {1: 'تذكر', 2: 'فهم', 3: 'تذكر', 4: 'تذكر', 5: 'تطبيق', 6: 'تذكر', 7: 'فهم', 8: 'تذكر', 9: 'فهم', 10: 'تطبيق',
      11: 'تذكر', 12: 'فهم', 13: 'فهم', 14: 'تطبيق', 15: 'تطبيق', 16: 'تذكر', 17: 'فهم', 18: 'تطبيق', 19: 'فهم', 20: 'تطبيق'}
def qs(*n): return '، '.join(f'{k} ({LV[k]})' for k in n)
SKILLS = [
    ('م1 الخلية وحدة بناء المخلوق الحي', '1.1 يعرّف الخلية بأنها الوحدة الأساسية لبناء المخلوقات الحية', qs(1, 2)),
    ('', '1.2 يذكر أفكار النظرية الخلوية', qs(3, 4, 5)),
    ('م2 أدوات دراسة الخلية', '2.1 يحدد دور المجهر في الكشف عن الخلايا', qs(6, 7)),
    ('م3 تنوع المخلوقات بحسب عدد خلاياها', '3.1 يميّز بين المخلوق الوحيد الخلية والمخلوق المتعدد الخلايا', qs(8, 9, 10)),
    ('م4 مستويات التنظيم في المخلوق الحي', '4.1 يعرّف النسيج والعضو', qs(11, 12)),
    ('', '4.2 يرتب مستويات التنظيم من الخلية إلى المخلوق الحي', qs(13, 14, 15)),
    ('م5 التغذية في النبات والحيوان', '5.1 يوضح أن النبات يصنع غذاءه بعملية البناء الضوئي', qs(16, 17, 18)),
    ('', '5.2 يوضح أن الحيوان يحصل على غذائه من مخلوقات أخرى', qs(19, 20)),
]
REL = ['المقارنة تجري بين خليتين، فلا بد أن يعرف التلميذ ما الخلية، وأن النبات والحيوان كليهما يتكونان من خلايا؛ وهذا أساس وجود تراكيب مشتركة.', '',
       'تراكيب الخلية لا تُرى بالعين المجردة، والنموذج ثلاثي الأبعاد تكبير لما يُرى بالمجهر في نشاط (أستكشف) ص 21.',
       'يدرك أن الخليتين المدروستين من مخلوقين متعددي الخلايا، وأن الخلية الواحدة تؤدي وظائف الحياة بما فيها من تراكيب.',
       'يحدد موقع الخلية في سلّم التنظيم، فيفهم أن التراكيب التي سيقارنها أجزاء داخل الخلية أصغر منها.', '',
       'يفسر وجود البلاستيدات الخضراء في الخلية النباتية وغيابها عن الحيوانية (تعلّم سابق من الصفوف السابقة).', '']
SKILLS4 = [(a, b, rel, c) for (a, b, c), rel in zip(SKILLS, REL)]


def skills_table(rows, head=('المهارة الرئيسة', 'المهارة أو المعرفة الفرعية', 'أسئلة الاختبار')):
    h = ''.join(f'<th>{x}</th>' for x in head)
    b = ''.join(f'<tr class="{"alt" if i % 2 else ""}">' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for i, r in enumerate(rows))
    return f'<table><tr>{h}</tr>{b}</table>'


def build():
    if os.path.isdir(B):
        for d in ('text', 'css', 'fonts'): shutil.rmtree(f'{B}/{d}', ignore_errors=True)
    for d in ('text', 'css', 'img', 'fonts'): os.makedirs(f'{B}/{d}', exist_ok=True)
    os.makedirs(f'{SRC}/META-INF', exist_ok=True)
    for f in ('Tajawal-Regular.ttf', 'Tajawal-Bold.ttf'):
        shutil.copy(f'/root/.local/share/fonts/arabic/{f}', f'{B}/fonts/{f}')
    open(f'{B}/css/book.css', 'w', encoding='utf-8').write(CSS)
    for f in os.listdir(SRC + '/img'):
        shutil.copy(f'{SRC}/img/{f}', f'{B}/img/{f}')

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
<tr class="alt"><td>الرقم الجامعي</td><td>{STUDENT['id']}</td></tr>
<tr><td>الشعبة</td><td>{STUDENT['sec']}</td></tr>
<tr class="alt"><td>التخصص</td><td>{STUDENT['major']}</td></tr>
<tr><td>أستاذ المقرر</td><td>{STUDENT['dr']}</td></tr>
<tr class="alt"><td>الفصل الدراسي</td><td>الأول 2026/2027</td></tr>
</table>
<h2>فكرة التكليف باختصار</h2>
<p>المطلوب في هذا المشروع أن أصمم درسًا رقميًا على شكل كتاب إلكتروني تفاعلي بصيغة <span class="en">epub3</span>، يقوم على فكرة نظام التدريس الذكي <span class="en">(ITS)</span>: لا يسير التلاميذ جميعًا في الطريق نفسه، بل يبدأ كل تلميذ باختبار تشخيصي يكشف ما يعرفه من المهارات السابقة، ثم يُوجَّه إلى مسار يناسبه.</p>
<p>فالتلميذ الذي ينقصه كثير من الأساسيات يدخل مسارًا علاجيًا، ومن ينقصه بعضها يدخل مسارًا علاجيًا آخر، والمتفوق يدخل مسارًا إثرائيًا. وفي كل مسار نشاط غامر مبني على نموذج <span class="en">TPACK</span> وتقييم بتغذية راجعة، ثم يلتقي الجميع في واجهة الهدف التعليمي، حيث يستعمل كل تلميذ تقنية الواقع المعزز عبر الويب <span class="en">(WebAR)</span> ليحقق هدف الدرس.</p>
''')

    # 03 lesson data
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
<h2>الدرس كما يظهر في كتاب المقرر</h2>
<div class="fig"><img src="../img/book_21.jpg" alt="صفحة افتتاح الدرس 1-2 في كتاب العلوم، ص 20"/><p class="cap">صفحة افتتاح الدرس (ص 20)</p></div>
<div class="fig"><img src="../img/book_23.jpg" alt="رسم الخلية الحيوانية في كتاب العلوم، ص 22"/><p class="cap">الخلية الحيوانية (ص 22)</p></div>
<div class="fig"><img src="../img/book_24.jpg" alt="رسم الخلية النباتية في كتاب العلوم، ص 23"/><p class="cap">الخلية النباتية (ص 23)</p></div>
''')

    # 04 objective
    page('04_objective.xhtml', 'الهدف التعليمي', f'''
<h1>الهدف التعليمي للدرس</h1>
<div class="box purple"><p><b>{C.OBJECTIVE}</b></p><p><span class="pill goal">مستوى التحليل</span> {C.BLOOM.replace('مستوى بلوم: التحليل؛ ', '')}</p></div>
<h2>خصائص الهدف (SMART)</h2>
<table>
<tr><th>الخاصية</th><th>كيف تحققت في الهدف</th></tr>
<tr><td>محدد <span class="en">(Specific)</span></td><td>سلوك واحد واضح: المقارنة بين خليتين من حيث التراكيب الخلوية.</td></tr>
<tr class="alt"><td>قابل للقياس <span class="en">(Measurable)</span></td><td>ثلاثة أوجه تشابه وثلاثة أوجه اختلاف صحيحة على الأقل، مع ربط كل اختلاف بوظيفته، يُتحقق منها في (تحدي المقارنة).</td></tr>
<tr><td>قابل للتحقيق <span class="en">(Achievable)</span></td><td>النموذجان ثلاثيا الأبعاد وشكل فن يساعدان التلميذ على الوصول إلى المقارنة بنفسه.</td></tr>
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
<nav epub:type="toc" id="toc"><ol>
<li><a href="01_cover.xhtml">الغلاف</a></li>
{lis}
</ol></nav>
<nav epub:type="landmarks" hidden=""><ol><li><a epub:type="cover" href="01_cover.xhtml">الغلاف</a></li><li><a epub:type="toc" href="05_toc.xhtml">الفهرس</a></li><li><a epub:type="bodymatter" href="06_guide.xhtml">بداية الدرس</a></li></ol></nav>
''')

    # 06 guide
    page('06_guide.xhtml', 'إرشادات للتلميذ', '''
<h1>إرشادات للتلميذ: كيف أستعمل هذا الدرس؟</h1>
<p>أهلًا بك يا صديقي العالِم الصغير. هذا الدرس مختلف قليلًا: أنت من يقود رحلته، وكل ما تحتاجه هاتف أو جهاز لوحي متصل بالإنترنت.</p>
<ol>
<li><b>ابدأ بالاختبار التشخيصي</b> في صفحة (تقييم المعرفة الأولية). أجب بصدق ودون مساعدة؛ فالاختبار ليس للدرجات، بل ليعرف ما تحتاجه.</li>
<li><b>اقرأ نتيجتك</b> من 100، ثم اضغط رابط المسار الذي يقترحه عليك الاختبار.</li>
<li><b>نفّذ نشاط مسارك</b> بالترتيب: اقرأ التعليمات، ثم افتح التقنية الغامرة، ثم أجب عن تقييم المسار.</li>
<li><b>انتقل إلى واجهة الهدف التعليمي</b> عندما تنجح في تقييم مسارك. هناك ستضع الخليتين على مكتبك بالواقع المعزز.</li>
<li><b>استعمل رموز QR</b>: إذا كنت تقرأ الكتاب على حاسوب، امسح الرمز بكاميرا الهاتف لتفتح الرابط مباشرة.</li>
<li><b>لا تستعجل</b>: يمكنك إعادة أي نشاط أو تقييم أكثر من مرة حتى تتقن.</li>
</ol>
<div class="box amber"><h3>نصائح للواقع المعزز</h3><ul><li>استعمل متصفح Chrome على أندرويد أو Safari على آيفون.</li><li>اجلس في مكان مضاء، ووجّه الكاميرا إلى سطح مكتب واضح.</li><li>إذا لم يدعم جهازك الواقع المعزز، يمكنك تدوير النموذجين على الشاشة نفسها.</li></ul></div>
<div class="box blue"><h3>ماذا يحتاج ولي الأمر أن يعرف؟</h3><p>الدرس ذاتي ولا يجمع أي بيانات عن التلميذ؛ النتائج تظهر على جهازه فقط. يمكنك مساعدته في فتح الروابط أول مرة.</p></div>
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
    page('07_pretest.xhtml', 'تقييم المعرفة الأولية', f'''
<h1>تقييم المعرفة الأولية: الاختبار التشخيصي</h1>
<p>قبل أن نبدأ، نريد أن نعرف ما تتذكره عن الخلية من الدرس السابق ومن الصفوف الماضية. الاختبار فيه 20 سؤالًا من نوع الاختيار من متعدد، لكل سؤال 5 درجات، والدرجة الكلية 100. الأسئلة تبدأ سهلة ثم تصعب قليلًا.</p>
{linkbox('test', 'رابط الاختبار التشخيصي الإلكتروني', L['test'], '<p>يعرض الاختبار في نهايته درجتك وجدول مهاراتك، ويقترح عليك المسار المناسب تلقائيًا.</p>')}
<h2>المهارات والمعارف السابقة وأسئلتها</h2>
<p>حلّلتُ المعارف التي يحتاجها التلميذ قبل هذا الدرس إلى خمس مهارات رئيسة وثماني مهارات فرعية، ولكل مهارة فرعية سؤالان أو ثلاثة:</p>
{skills_table(SKILLS4, ('المهارة الرئيسة', 'المهارة أو المعرفة الفرعية', 'صلتها بالهدف التعليمي', 'أسئلة الاختبار (مستواها)'))}
<p>رتّبت الأسئلة من السهل إلى الصعب على مستويين: رتّبت المهارات من الأساسية (مفهوم الخلية) إلى الأوسع (التنظيم والتغذية)، ورتّبت أسئلة كل مهارة من التذكر إلى الفهم ثم التطبيق.</p>
{paths}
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
{tpack('التلعيب <span class="en">(Gamification)</span>: لعبة ويب فيها نقاط ونجوم وأوسمة وتغذية راجعة فورية.', 'التعلم القائم على اللعب: التكرار حتى الإتقان دون ملل.', 'الخلية وحدة البناء، والنظرية الخلوية، ودور المجهر، والمخلوق الوحيد الخلية والمتعدد الخلايا.')}
<div class="fig"><img src="../img/shot_low.jpg" alt="لقطة من لعبة مغامرة المجهر"/><p class="cap">لقطة من اللعبة</p></div>
{linkbox('low', 'التقنية الغامرة: لعبة (مغامرة المجهر)', L['low'])}
{linkbox('lowq', 'تقييم المسار الأول', L['lowq'], '<p>ستة أسئلة بتغذية راجعة بعد كل إجابة. إذا أجبت عن خمسة صحيحة على الأقل، تنتقل إلى المسار الثاني لتستكمل مستويات التنظيم والتغذية، ثم إلى واجهة الهدف.</p>', 'amber')}
<p><a class="btn" href="09_mid.xhtml">انتقل إلى المسار الثاني</a> <a class="btn alt" href="07_pretest.xhtml">عد إلى الاختبار التشخيصي</a></p>
{NAVBAR}
''')

    # 09 mid
    page('09_mid.xhtml', 'المسار الثاني', f'''
<h1><span class="pill mid">المسار الثاني</span> مسار التعلم المتوسط: رحلة 360 من الورقة إلى الخلية</h1>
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
{tpack('مشهد 360 درجة يُستكشف بتحريك الجهاز أو سحب الشاشة، ويمكن دخوله بالواقع الافتراضي <span class="en">(VR)</span> في الأجهزة الداعمة، مع محطات تفاعلية.', 'الاستقصاء الموجّه: أسئلة متدرجة تقود التلميذ إلى الاستنتاج بنفسه.', 'النسيج والعضو، وترتيب مستويات التنظيم، والبناء الضوئي، والمنتج والمستهلك.')}
<div class="fig"><img src="../img/shot_mid.jpg" alt="لقطة من مشهد رحلة 360"/><p class="cap">لقطة من المشهد</p></div>
{linkbox('mid', 'التقنية الغامرة: (رحلة 360: من الورقة إلى الخلية)', L['mid'])}
{linkbox('midq', 'تقييم المسار الثاني', L['midq'], '<p>ستة أسئلة (ترتيب واختيار من متعدد) بتغذية راجعة. معيار النجاح 5 من 6، ثم تنتقل إلى واجهة الهدف. ومن لم يبلغه يعود إلى المحطة المرتبطة بالسؤال الذي أخطأ فيه.</p>', 'amber')}
<p><a class="btn" href="11_goal.xhtml">انتقل إلى واجهة الهدف التعليمي</a> <a class="btn alt" href="07_pretest.xhtml">عد إلى الاختبار التشخيصي</a></p>
{NAVBAR}
''')

    # 10 high
    ENR2 = [('ث1 يربط شكل الخلية المتخصصة بوظيفتها', 'يطابق ست خلايا متخصصة بوظائفها'),
            ('ث2 يبرر ملاءمة الشكل للوظيفة بدليل من الشكل', 'يختار التبرير الصحيح لخمس خلايا على الأقل من ست'),
            ('ث3 يقترح صفات خلية لمهمة جديدة ويبررها', 'يختار صفتين مناسبتين ويبرر كلًا منهما')]
    ENR = [('الخلايا المتخصصة', 'خلية الدم الحمراء: قرص مقعر الوجهين بلا نواة، ينقل الأكسجين', 'جديد'),
           ('', 'الخلية العصبية: طويلة متفرعة تنقل الرسائل العصبية', 'جديد'),
           ('', 'الخلية العضلية: طويلة تنقبض، وفيها ميتوكندريا كثيرة', 'جديد'),
           ('', 'خلية الشعيرة الجذرية: امتدادها الطويل يزيد مساحة امتصاص الماء', 'جديد'),
           ('', 'الخلايا الحارسة: زوج يفتح الثغر في الورقة ويغلقه', 'جديد'),
           ('', 'خلية الورقة العمادية: غنية بالبلاستيدات الخضراء لصنع الغذاء', 'جديد'),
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
<li>تجوّل في قاعة المتحف ثلاثية الأبعاد، واضغط على كل خزانة لترى الخلية وبطاقة دليلها. واعرض الخلية العصبية وخلية الدم الحمراء على مكتبك بالواقع المعزز <span class="en">(WebAR)</span> لتدور حولهما.</li>
<li>طابق كل وظيفة بالخلية المناسبة، واختر صفة الشكل التي تبرر اختيارك.</li>
<li>في النهاية صمّم خلية لمهمة جديدة، مثل خلية تحتاج طاقة كثيرة، واختر لها التراكيب المناسبة.</li>
</ol>
<p><b>الاستراتيجية:</b> التعلم القائم على حل المشكلات <span class="en">(Problem-Based Learning)</span>.</p>
{roles(['يطرح المشكلة ويوفر بطاقات الأدلة.', 'يطرح أسئلة سابرة: لماذا جاء شكل هذه الخلية هكذا؟', 'يقيّم تبريرات التلميذ وتصميمه.'],
       ['يتجول في المتحف ويجمع الأدلة، ويعرض بعض الخلايا على مكتبه بالواقع المعزز.', 'يطابق الشكل بالوظيفة ويبرر اختياره.', 'يصمم خلية لمهمة جديدة.'])}
{tpack('قاعة متحف 360 درجة يمكن دخولها بالواقع الافتراضي <span class="en">(VR)</span>، مع تحدي مطابقة فيه نقاط، وعرض خليتين بالواقع المعزز <span class="en">(WebAR)</span>.', 'التعلم القائم على حل المشكلات: مشكلة حقيقية تتطلب تبريرًا وتصميمًا.', 'الخلايا المتخصصة والعلاقة بين التركيب والوظيفة؛ وهي علاقة تحتاج إلى رؤية أشكال ثلاثية الأبعاد ومقارنتها.')}
<div class="fig"><img src="../img/shot_high.jpg" alt="لقطة من متحف الخلايا المتخصصة"/><p class="cap">لقطة من المتحف</p></div>
{linkbox('high', 'التقنية الغامرة: (متحف الخلايا المتخصصة)', L['high'])}
{linkbox('highq', 'تقييم المسار الثالث', L['highq'], '<p>ستة أسئلة مطابقة وتبرير بتغذية راجعة. النجاح 5 من 6. ومعيار نجاح النشاط: تبرير صحيح لخمس خلايا من ست، وتصميم خلية بصفتين مبررتين، ثم الانتقال إلى واجهة الهدف.</p>', 'amber')}
<p><a class="btn" href="11_goal.xhtml">انتقل إلى واجهة الهدف التعليمي</a> <a class="btn alt" href="07_pretest.xhtml">عد إلى الاختبار التشخيصي</a></p>
{NAVBAR}
''')

    # 11 goal
    page('11_goal.xhtml', 'واجهة الهدف التعليمي', f'''
<h1><span class="pill goal">واجهة الهدف</span> الخليتان على مكتبي</h1>
<div class="box purple"><h3>الهدف التعليمي</h3><p>{C.OBJECTIVE}</p></div>
<h2>النشاط الغامر: (الخليتان على مكتبي) بتقنية WebAR</h2>
<ol>
<li>افتح الرابط على الهاتف أو الجهاز اللوحي، واختر (الخلية النباتية)، ثم اضغط على أرقام أجزائها في العرض ثلاثي الأبعاد لتقرأ اسم كل تركيب ووظيفته.</li>
<li>اضغط (اعرض الخلية على مكتبي) ووجّه الكاميرا إلى مكتبك، ثم دُر حول الخلية وقرّبها.</li>
<li>كرّر ذلك مع (الخلية الحيوانية).</li>
<li>ضع بطاقات التراكيب في شكل فن: (نباتية فقط) أو (مشتركة) أو (حيوانية فقط)، وستعرف فورًا إن كان تصنيفك صحيحًا.</li>
<li>اكتب في جدول المقارنة ثلاثة أوجه تشابه وثلاثة أوجه اختلاف، واذكر مع كل اختلاف وظيفة التركيب. حاول أن تنتهي خلال 15 دقيقة.</li>
</ol>
<p><b>الاستراتيجية:</b> التعلم بالاستكشاف مع منظم بياني للمقارنة (شكل فن).</p>
{roles(['يصمم النموذجين ثلاثيي الأبعاد ويضبط أسماء التراكيب ووظائفها.', 'يقدم تعليمات تشغيل الواقع المعزز.', 'يتابع تصنيف البطاقات ويناقش الأخطاء الشائعة: الظن أن الخلية الحيوانية بلا فجوات، وأن الخلية النباتية بلا غشاء بلازمي لأن لها جدارًا، وأنها بلا ميتوكندريا لأن فيها بلاستيدات خضراء.', 'يربط بالمسار الثالث: معظم الخلايا لها نواة، وخلية الدم الحمراء الناضجة في الإنسان استثناء بلا نواة.'],
       ['يشغّل التقنية ويستكشف النموذجين بنفسه.', 'يقرأ وظيفة كل تركيب ويصنف التراكيب في شكل فن.', 'يكتب المقارنة في الجدول.'])}
{tpack('الواقع المعزز عبر الويب <span class="en">(WebAR)</span> بنموذجين ثلاثيي الأبعاد يعملان من المتصفح دون تطبيق.', 'التعلم بالاستكشاف، ثم ترتيب الملاحظات في منظم بياني (شكل فن).', 'تراكيب الخلية النباتية والخلية الحيوانية ووظائفها، وأوجه التشابه والاختلاف بينهما (ص 22–23).')}
<div class="fig"><img src="../img/shot_ar.jpg" alt="نموذجا الخلية النباتية والخلية الحيوانية في صفحة الواقع المعزز"/><p class="cap">النموذجان ثلاثيا الأبعاد كما يظهران في الصفحة</p></div>
{linkbox('ar', 'التقنية الغامرة: (الخليتان على مكتبي) بالواقع المعزز WebAR', L['ar'], '<p>امسح الرمز بالهاتف مباشرة لتضع الخلية على مكتبك.</p>', 'purple')}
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
    gen = ''.join('<tr>' + ''.join(f'<td><b>{a}</b></td><td>{b}</td>' for a, b in row) + '</tr>' for row in C.GENERAL)
    les = ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td></tr>' for a, b in C.LESSON)
    rows = ''
    for r in C.ROWS:
        ev = ''.join(f'<p class="url"><a href="{x}">{x}</a></p>' if x.startswith('http') else f'<p>{x}</p>' for x in r['eval'])
        rows += f'<tr><td>{r["time"]}</td><td><b>{r["obj"]}</b></td><td>' + ''.join(f'<p>{x}</p>' for x in r['mat']) + f'</td><td>{li(r["proc"])}</td><td>{ev}</td></tr>'
    tk = ''.join(f'<li><b>{a}:</b> {b}</li>' for a, b in C.TK)
    pk = ''.join(f'<li><b>{a}:</b> {b}</li>' for a, b in C.PK)
    ck = ''.join(f'<li>{x}</li>' for x in C.CK)
    cr = ''.join(f'<h3>{i}) {t}</h3><p><b>نقاط القوة:</b> {s}</p><p><b>جوانب التطوير:</b> {d}</p>' for i, (t, s, d) in enumerate(C.CRITIQUE, 1))
    page('12_plan.xhtml', 'خطة الدرس', f'''
<h1>خطة الدرس</h1>
<p class="small">وفق نموذج خطة الدرس المعتمد في كلية البحرين للمعلمين. يمكن أيضًا فتح الخطة بصيغة Word أو PDF المرفقة مع المشروع.</p>
<h2>معلومات عامة</h2><table>{gen}</table>
<h2>معلومات الدرس</h2><table>{les}</table>
<h2>المحتوى</h2>
<table><tr><th>الزمن</th><th>الأهداف التعليمية (مستويات بلوم)</th><th>المواد التعليمية/ الاستراتيجيات</th><th>الإجراءات والأنشطة</th><th>تقييم التعلم</th></tr>{rows}</table>
<h2>التكنولوجيا المستخدمة (TK)</h2><ul>{tk}</ul>
<h2>البيداغوجيا المستخدمة (PK)</h2><ul>{pk}</ul>
<h2>المحتوى المعرفي (CK)</h2><ul>{ck}</ul>
<h2>سبب اختيار التقنية</h2><p>{C.WHY_TECH}</p>
<h2>سبب اختيار الاستراتيجية</h2><p>{C.WHY_STRAT}</p>
<h2>النقد الذاتي حول النقاط المحددة</h2>{cr}
''')

    # 13 refs
    refs = ''.join((f'<p class="en" style="text-align:left;padding-left:2em;text-indent:-2em">{E(x)}</p>' if not ('؀' <= x[0] <= 'ۿ') else f'<p>{E(x)}</p>') for x in C.REFS)
    tools = ''.join(f'<tr><td>{a}</td><td class="url"><a href="{b}">{b}</a></td></tr>' for a, b in C.TOOLS)
    page('13_refs.xhtml', 'المصادر والمراجع', f'''
<h1>المصادر والمراجع</h1>
<h2>المراجع (APA 7)</h2>
{refs}
<h2>الأدوات والروابط المستخدمة في الدرس</h2>
<table><tr><th>الأداة</th><th>الرابط</th></tr>{tools}</table>
<p class="small">جميع الرسوم والنماذج ثلاثية الأبعاد في صفحات الدرس من تصميمي، والصور المأخوذة من كتاب المقرر في صفحة (بيانات الدرس) للتوثيق فقط.</p>
''')

    # OPF + container
    open(f'{SRC}/mimetype', 'w').write('application/epub+zip')
    open(f'{SRC}/META-INF/container.xml', 'w').write('<?xml version="1.0"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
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
    path = f'{OUT}/Cells_Lesson_TCIT419_Sajjad.epub'
    with zipfile.ZipFile(path, 'w') as z:
        z.write(f'{SRC}/mimetype', 'mimetype', compress_type=zipfile.ZIP_STORED)
        for base, _, files in os.walk(SRC):
            for f in files:
                full = os.path.join(base, f); rel = os.path.relpath(full, SRC)
                if rel == 'mimetype' or rel.startswith('img/'): continue
                z.write(full, rel, compress_type=zipfile.ZIP_DEFLATED)
    print('epub:', path, round(os.path.getsize(path) / 1e6, 2), 'MB')


if __name__ == '__main__':
    build()
