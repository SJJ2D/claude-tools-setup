"""Microteaching deck (TCST418) – Arabic RTL, 16:9."""
import re, sys
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.oxml.ns import qn

OUT = sys.argv[1]
FONT = "Arial"
C = {"navy": "0D3B66", "sci": "C62828", "math": "2E7D32", "ar": "6A1B9A", "dt": "1565C0",
     "cit": "B85C00", "gen": "37474F", "light": "F4F6F9", "yellow": "FFC928", "white": "FFFFFF"}
L = {"sci": "FDECEA", "math": "E8F5E9", "ar": "F3E5F5", "dt": "E3F2FD", "cit": "FFF3E0", "gen": "ECEFF1"}
rgb = RGBColor.from_string

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
BLANK = prs.slide_layouts[6]
W, H = 13.333, 7.5


def _rtl(p, align="r"):
    pPr = p._p.get_or_add_pPr()
    pPr.set("rtl", "1")
    pPr.set("algn", align)


def _run(p, text, size, bold, color, latin=False):
    r = p.add_run()
    r.text = text
    f = r.font
    f.name = FONT; f.size = Pt(size); f.bold = bold
    f.color.rgb = rgb(color)
    rPr = r._r.get_or_add_rPr()
    rPr.set("lang", "en-US" if latin else "ar-SA")
    for tag in ("a:latin", "a:cs"):
        e = rPr.find(qn(tag))
        if e is None:
            e = rPr.makeelement(qn(tag), {})
            rPr.append(e)
        e.set("typeface", FONT)


def text(slide, x, y, w, h, lines, size=20, color="1F2933", align="r", anchor="t", fill=None, line=None,
         shape=MSO_SHAPE.RECTANGLE, spacing=4):
    if fill or line:
        sh = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
        sh.fill.solid() if fill else sh.fill.background()
        if fill:
            sh.fill.fore_color.rgb = rgb(fill)
        if line:
            sh.line.color.rgb = rgb(line); sh.line.width = Pt(1.5)
        else:
            sh.line.fill.background()
        sh.shadow.inherit = False
    else:
        sh = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = sh.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = Inches(0.12)
    tf.margin_top = tf.margin_bottom = Inches(0.06)
    tf.vertical_anchor = {"t": MSO_ANCHOR.TOP, "m": MSO_ANCHOR.MIDDLE}[anchor]
    bp = tf._txBody.find(qn("a:bodyPr"))
    bp.set("rtlCol", "1")
    if isinstance(lines, str):
        lines = [lines]
    for i, ln in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        _rtl(p, align)
        p.space_after = Pt(spacing)
        sz, col = size, color
        if isinstance(ln, tuple):
            ln, sz, col = ln
        for seg in re.split(r"(\*\*.+?\*\*)", ln):
            if not seg:
                continue
            b = seg.startswith("**")
            s = seg[2:-2] if b else seg
            _run(p, s, sz, b, col, latin=bool(re.fullmatch(r"[A-Za-z0-9 .:/\-_]+", s)))
    return sh


def box(slide, x, y, w, h, fill, line=None, shape=MSO_SHAPE.RECTANGLE):
    sh = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    sh.fill.solid(); sh.fill.fore_color.rgb = rgb(fill)
    if line:
        sh.line.color.rgb = rgb(line); sh.line.width = Pt(2)
    else:
        sh.line.fill.background()
    sh.shadow.inherit = False
    return sh


def wire(slide, x1, y1, x2, y2, color="E07B00", width=5):
    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    c.line.color.rgb = rgb(color); c.line.width = Pt(width)
    return c


def new(title, key="navy", tag=None):
    s = prs.slides.add_slide(BLANK)
    box(s, 0, 0, W, 1.05, C[key] if key in C else key)
    text(s, 0.4, 0.12, W - 0.8, 0.85, [(title, 30, C["white"])], anchor="m")
    if tag:
        text(s, 0.35, 6.95, 6.5, 0.45, [(tag, 13, C["gen"])], align="l")
    box(s, 0, 7.42, W, 0.08, C["yellow"])
    return s


def chip(s, x, y, label, key, w=2.1):
    text(s, x, y, w, 0.55, [(f"**{label}**", 18, C["white"])], align="ctr", anchor="m",
         fill=C[key], shape=MSO_SHAPE.ROUNDED_RECTANGLE)


def circuit(s, x, y, w, h, closed=True, switch=True, label="", key="sci", obj=None):
    """battery bottom, lamp top, switch right side. obj=(name, colour, lit) placed in the gap."""
    top, bot, lft, rgt = y + 0.45, y + h - 0.35, x + 0.35, x + w - 0.35
    midx = (lft + rgt) / 2
    lit = closed if obj is None else obj[2]
    if obj is not None:
        closed = False; switch = False
    # wires
    wire(s, lft, bot, lft, top); wire(s, lft, top, midx - 0.3, top); wire(s, midx + 0.3, top, rgt, top)
    if switch:
        sy1, sy2 = top + (bot - top) * 0.35, top + (bot - top) * 0.65
        wire(s, rgt, top, rgt, sy1)
        if closed:
            wire(s, rgt, sy1, rgt, sy2, "555555", 6)
        else:
            wire(s, rgt, sy1, rgt + 0.45, sy2 - 0.1, "555555", 6)
        box(s, rgt - 0.07, sy1 - 0.07, 0.14, 0.14, "333333", shape=MSO_SHAPE.OVAL)
        box(s, rgt - 0.07, sy2 - 0.07, 0.14, 0.14, "333333", shape=MSO_SHAPE.OVAL)
        wire(s, rgt, sy2, rgt, bot)
    elif closed:
        wire(s, rgt, top, rgt, bot)
    else:
        gy1, gy2 = top + (bot - top) * 0.4, top + (bot - top) * 0.6
        wire(s, rgt, top, rgt, gy1); wire(s, rgt, gy2, rgt, bot)
        if obj is not None:
            gh = gy2 - gy1
            box(s, rgt - 0.5, gy1 - 0.04, 1.0, gh + 0.08, obj[1], line="37474F")
            text(s, rgt - 0.75, gy1 - 0.04, 1.5, gh + 0.08, [(obj[0], 11, "1F2933")], align="ctr", anchor="m")
    wire(s, lft, bot, midx - 0.55, bot); wire(s, midx + 0.55, bot, rgt, bot)
    # battery
    b = box(s, midx - 0.55, bot - 0.22, 1.1, 0.44, "455A64")
    text(s, midx - 0.55, bot - 0.22, 1.1, 0.44, [("+   بطارية   −", 11, C["white"])], align="ctr", anchor="m")
    # lamp
    if lit:
        box(s, midx - 0.42, top - 0.42, 0.84, 0.84, "FFF3B0", shape=MSO_SHAPE.OVAL)
    box(s, midx - 0.3, top - 0.3, 0.6, 0.6, C["yellow"] if lit else "CFD8DC", line="555555", shape=MSO_SHAPE.OVAL)
    if label:
        text(s, x, y + h, w, 0.5, [(f"**{label}**", 16, C[key])], align="ctr")


def ruler(s, x, y, w, start=0, end=20, item="سلك", color="E07B00"):
    box(s, x, y, w, 0.75, "FFE9A8", line="B08900")
    step = w / 21.0
    for i in range(0, 21):
        tx = x + 0.25 + i * step * (20.5 / 21)
        tick = 0.32 if i % 5 == 0 else 0.18
        wire(s, tx, y, tx, y + tick, "5D4037", 1.5)
        if i % 5 == 0 or i in (start, end):
            text(s, tx - 0.3, y + 0.3, 0.6, 0.4, [(str(i), 12, "5D4037")], align="ctr")
    sx = x + 0.25 + start * step * (20.5 / 21)
    ex = x + 0.25 + end * step * (20.5 / 21)
    wire(s, sx, y - 0.25, ex, y - 0.25, color, 9)
    text(s, sx, y - 0.75, ex - sx, 0.45, [(item, 14, color)], align="ctr")



def notes(s, t):
    s.notes_slide.notes_text_frame.text = t


def card(s, x, y, w, h, label, fill, col="1F2933", size=18):
    text(s, x, y, w, h, [(f"**{label}**", size, col)], align="ctr", anchor="m", fill=fill, line="90A4AE",
         shape=MSO_SHAPE.ROUNDED_RECTANGLE)


TAGS = "العلوم – "
# 1 ------------------------------------------------------------- intro
s = new("العلوم: من البيانات إلى الاستنتاج", "sci", TAGS + "الهدف 1")
text(s, 0.8, 1.35, 11.7, 1.9, [("**الهدف 1 (الاستقصاء – العلوم):**", 20, C["sci"]),
    ("أن يستنتجَ التلميذُ أنّ الموادَّ المعدنيةَ موصلةٌ للكهرباء والموادَّ غيرَ المعدنيةِ عازلةٌ لها، من خلالِ اختبارِ موادَّ مختلفةٍ في فجوةِ دائرةٍ كهربائية، استنتاجًا صحيحًا (تحليل).", 20, "1F2933")],
    fill=L["sci"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
for i, (lab, sub, key) in enumerate([("نحن ننفذ", "نكوّن الاستنتاج من بياناتنا", "sci"),
                                     ("أنا أنفذ", "المادة الموصلة والمادة العازلة", "navy"),
                                     ("أنت تنفذ", "تقويم متمايز في ثلاثة مستويات", "math")]):
    x = 8.9 - i * 4.1
    text(s, x, 3.65, 3.6, 2.4, [(f"**{lab}**", 26, C["white"]), (sub, 18, C["white"])], align="ctr", anchor="m",
         fill=C[key], shape=MSO_SHAPE.ROUNDED_RECTANGLE)
    if i < 2:
        text(s, x - 0.55, 4.5, 0.5, 0.6, [("◄", 24, C["gen"])], align="ctr", anchor="m")
text(s, 0.8, 6.25, 11.7, 0.6, [("سؤال الاستقصاء: هل يؤثر نوع المادة الموضوعة في الدائرة الكهربائية في إضاءة المصباح؟", 19, C["navy"])], align="ctr")
notes(s, "للجنة: سأعرض مرحلتي التفسير والتوسع في الاستقصاء ثم تقويم الهدف الأول. أبدأ بنحن ننفذ لنبني الاستنتاج معًا من البيانات، ثم أنا أنفذ لأقدّم المفهوم بعد أن يصل إليه التلاميذ، ثم أنت تنفذ في التقويم. سأتعامل معكم الآن بوصفكم تلاميذ الصف الثالث.")

# 2 ------------------------------------------------------------- we do: sort board
s = new("نحن ننفذ: أين نضع كل مادة؟", "sci", TAGS + "نحن ننفذ – تكوين الاستنتاج")
chip(s, W - 2.6, 1.25, "نحن ننفذ", "sci")
for x, head, col, items in [(7.0, "أضاء المصباح", C["math"], ["مشبك ورق", "ورق ألمنيوم", "مفتاح معدني"]),
                            (1.0, "لم يضئ المصباح", C["sci"], ["ممحاة", "مسطرة بلاستيكية", "عود خشبي", "قطعة قماش"])]:
    text(s, x, 1.95, 5.3, 0.7, [(f"**{head}**", 22, C["white"])], align="ctr", anchor="m", fill=col)
    box(s, x, 2.65, 5.3, 3.35, "FFFFFF", line=col)
    for j, it in enumerate(items):
        card(s, x + 0.3 + (j % 2) * 2.45, 2.85 + (j // 2) * 1.5, 2.25, 1.2, it, "FFF8E1" if col == C["math"] else "ECEFF1")
text(s, 0.6, 6.15, 12.1, 0.7, [("ما الذي تشترك فيه المواد التي أضاء معها المصباح؟ ومن أي شيء صُنعت المواد الأخرى؟", 20, C["navy"])], align="ctr", anchor="m")
notes(s, "ارسم على السبورة عمودين، ويضع كل فريق بطاقات مواده تحت العمود المناسب.\n"
         "«أحسنتم يا أبطال، أنهيتم اختبار المواد وسجلتم نتائجكم. ليضع كل فريق بطاقات مواده تحت العمود المناسب.»\n"
         "«انظروا إلى العمود الأول: مشبك الورق، وورق الألمنيوم، والمفتاح المعدني. ما الذي تشترك فيه؟» (المتوقع: كلها معدن)\n"
         "«والعمود الثاني: من أي شيء صُنعت؟» (المتوقع: بلاستيك ومطاط وخشب وقماش)")

# 3 ------------------------------------------------------------- we do: aluminium puzzle + frame
s = new("نحن ننفذ: ورق… وورق! فلماذا اختلفت النتيجة؟", "sci", TAGS + "نحن ننفذ – تكوين الاستنتاج")
chip(s, W - 2.6, 1.25, "نحن ننفذ", "sci")
circuit(s, 8.6, 1.9, 3.6, 2.7, label="ورق ألمنيوم ✓", key="math", obj=("ألمنيوم", "ECEFF1", True))
circuit(s, 1.1, 1.9, 3.6, 2.7, label="ورقة عادية ✗", key="sci", obj=("ورقة", "FFF8E1", False))
text(s, 5.0, 2.3, 3.3, 2.0, [("**المهم:**", 20, C["navy"]), ("المادة المصنوع منها", 20, C["navy"]), ("لا اسم الشيء ولا شكله", 17, C["gen"])],
     align="ctr", anchor="m", fill="FFF3B0", shape=MSO_SHAPE.ROUNDED_RECTANGLE)
text(s, 1.0, 5.25, 11.3, 1.05, [("وجدنا أنّ ……………………………………  والدليل ……………………………………", 22, C["white"])], align="ctr",
     fill=C["sci"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
text(s, 1.0, 6.35, 11.3, 0.55, [("ارجع إلى عمود «توقعي»: من غيّر رأيه بعد التجربة؟ ولماذا؟", 18, C["navy"])], align="ctr")
notes(s, "«ورق الألمنيوم اسمه ورق، والورقة العادية ورق أيضًا؛ فلماذا أضاء المصباح مع الأول ولم يضئ مع الثانية؟» (المتوقع: لأن ورق الألمنيوم معدن)\n"
         "«إذن ليس المهم اسم الشيء ولا شكله، بل المادة المصنوع منها.»\n"
         "نكتب معًا: «وجدنا أن المصباح يضيء عندما نضع في الفجوة مادة معدنية مثل المشبك وورق الألمنيوم، ولا يضيء مع البلاستيك والخشب والمطاط، والدليل جدول نتائجنا.»\n"
         "«من غيّر رأيه بعد التجربة؟ لماذا؟» ثم: «هذا ما يفعله العالِم: يغيّر رأيه عندما يرى الدليل.»\n"
         "للجنة: دوري داعم؛ لم أعطِ الإجابة، بل وجّهتُ بالأسئلة إلى النمط في البيانات، وقدّمتُ إطار الجملة دعمًا للقرائية والتواصل الكتابي.")

# 4 ------------------------------------------------------------- I do: concepts
s = new("أنا أنفذ: المادة الموصلة والمادة العازلة", "navy", TAGS + "أنا أنفذ – المفاهيم العلمية (ص 124)")
chip(s, W - 2.6, 1.25, "أنا أنفذ", "navy")
text(s, 6.9, 1.95, 5.9, 3.6, [("**مادة موصلة**", 28, C["math"]), ("تسمح للتيار الكهربائي بالمرور فيها، فتكتمل الدائرة ويضيء المصباح.", 20, "1F2933"),
    ("المعادن: النحاس، الحديد، الألمنيوم", 20, C["math"])], fill=L["math"], line=C["math"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", align="ctr", spacing=10)
text(s, 0.55, 1.95, 5.9, 3.6, [("**مادة عازلة**", 28, C["sci"]), ("لا تسمح للتيار بالمرور، فتبقى الدائرة مفتوحة ولا يضيء المصباح.", 20, "1F2933"),
    ("البلاستيك، الخشب، الورق، المطاط", 20, C["sci"])], fill=L["sci"], line=C["sci"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", align="ctr", spacing=10)
text(s, 0.55, 5.8, 1.9, 0.7, [("**جدار الكلمات:**", 17, C["navy"])], anchor="m")
for i, wd in enumerate(["موصل", "عازل", "تيار", "دائرة مغلقة", "دائرة مفتوحة"]):
    card(s, 10.75 - i * 2.05, 5.8, 1.9, 0.7, wd, C["yellow"], size=17)
notes(s, "«ما اكتشفتموه له اسم عند العلماء.»\n"
         "«المادة التي تسمح للتيار الكهربائي بالمرور فيها فتكتمل الدائرة ويضيء المصباح تسمى مادة موصلة، مثل المعادن: النحاس والحديد والألمنيوم.»\n"
         "«والمادة التي لا تسمح للتيار بالمرور فتبقى الدائرة مفتوحة تسمى مادة عازلة، مثل البلاستيك والخشب والورق والمطاط.»\n"
         "ألصق الكلمات على جدار الكلمات.\n"
         "للجنة: قدّمتُ المفهوم بعد الاستنتاج لا قبله، ليكون تسمية علمية لما وجده التلاميذ بأنفسهم.")

# 5 ------------------------------------------------------------- I do: wire, simulator, misconception, career
s = new("أنا أنفذ: لماذا يُغطّى السلك بالبلاستيك؟", "navy", TAGS + "أنا أنفذ – تصحيح مفهوم خاطئ والربط بالمهنة")
chip(s, W - 2.6, 1.25, "أنا أنفذ", "navy")
box(s, 8.4, 2.25, 4.2, 1.5, "FFCC80", line="E65100", shape=MSO_SHAPE.ROUNDED_RECTANGLE)
box(s, 8.4, 2.75, 4.2, 0.5, "B87333")
text(s, 8.2, 3.9, 4.6, 1.3, [("**نحاس موصل** في الداخل يمرّر التيار", 18, "8D4F1F"), ("**بلاستيك عازل** في الخارج يحمينا من الصعق", 18, "E65100")], align="ctr")
text(s, 4.3, 2.0, 3.7, 3.2, [("**في المحاكي:**", 20, C["navy"]), ("ممحاة ← لا تيار، المصباح مطفأ", 17, C["sci"]),
    ("مسمار ← يتحرك التيار ويضيء المصباح", 17, C["math"])], fill=L["gen"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", align="ctr", spacing=10)
text(s, 0.5, 2.0, 3.5, 3.2, [("**الكهربائي**", 22, C["dt"]), ("يلبس قفازات مطاطية، ويستعمل مفكًا مقبضه بلاستيك… لماذا؟", 18, "1F2933")],
     fill=L["dt"], line=C["dt"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", align="ctr")
text(s, 0.5, 5.55, 12.3, 1.1, [("✗ «كل المواد الصلبة توصل الكهرباء»", 20, C["sci"]),
    ("✓ المهم نوع المادة، لا صلابتها ولا حجمها ولا شكلها.", 22, C["math"])], align="ctr", anchor="m",
     fill="FFFDE7", shape=MSO_SHAPE.ROUNDED_RECTANGLE)
notes(s, "أمسك السلك المقطوع: «ما لون هذا المعدن؟ إنه النحاس، مادة موصلة. وماذا حوله؟ البلاستيك، مادة عازلة. لماذا غطّوه بالبلاستيك؟» (المتوقع: حتى لا تصيبنا الكهرباء)\n"
         "المحاكي: ضع الممحاة ثم المسمار في الفجوة: «هل تحركت نقاط التيار؟»\n"
         "«قد يقول أحدكم: الممحاة صلبة وقوية فلماذا لا توصل؟ تذكّروا: ليست كل المواد الصلبة موصلة؛ المهم نوع المادة.»\n"
         "المهنة: «الكهربائي يلبس قفازات من المطاط ويستعمل مفكًا مقبضه بلاستيك؛ لماذا؟» (المتوقع: لأنهما عازلان فلا يصل التيار إلى يده)\n"
         "للجنة: عالجتُ المفهوم الخاطئ «كل المواد الصلبة موصلة»، وربطتُ بمهنة الكهربائي.")

# 6-8 ---------------------------------------------------------- you do: assessment
def qslide(level, col, qs, ans):
    s = new(f"أنت تنفذ: تقويم الهدف 1 – المستوى {level}", "math", TAGS + "أنت تنفذ – تقويم متمايز")
    chip(s, W - 2.6, 1.25, "أنت تنفذ", "math")
    y = 1.95
    for i, (q, opts) in enumerate(qs, 1):
        hgt = 2.35
        text(s, 0.6, y, 12.1, hgt, [(f"**({i})** {q}", 21, "1F2933")] + ([(opts, 21, col)] if opts else []),
             fill="FFFFFF", line=col, shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", spacing=12)
        y += hgt + 0.25
    notes(s, "الإجابات:\n" + "\n".join(ans))
    return s

qslide("الأساسي", C["math"], [
    ("أي هذه الأشياء يضيء معه المصباح إذا وضعناه في فجوة الدائرة؟", "(أ) مسمار حديدي      (ب) ممحاة      (ج) عود خشبي"),
    ("المادة التي تسمح للتيار الكهربائي بالمرور فيها تسمى مادة:", "(أ) عازلة      (ب) موصلة      (ج) صلبة")],
    ["(1) أ – مسمار حديدي.", "(2) ب – موصلة.", "تُجاب ببطاقات Plickers أو برفع البطاقة، ويقرأ المعلم السؤال لمن يحتاج."])
qslide("المتوسط", C["dt"], [
    ("وضعت سلمى قطعة مطاط في الفجوة فلم يضئ المصباح. لماذا؟ وماذا تضع بدلها ليضيء؟", ""),
    ("صنّف إلى موصلة وعازلة:", "علبة ألمنيوم      كوب زجاجي      ملعقة خشبية      مسمار حديدي")],
    ["(1) المطاط عازل فبقيت الدائرة مفتوحة؛ تضع مادة معدنية موصلة مثل المشبك.",
     "(2) موصلة: علبة الألمنيوم والمسمار الحديدي؛ عازلة: الكوب الزجاجي والملعقة الخشبية."])
qslide("المتقدم", C["sci"], [
    ("لماذا تُصنع الأسلاك من النحاس وتُغطّى بالبلاستيك؟", ""),
    ("قال أحمد: «الممحاة صلبة، إذن توصل الكهرباء». هل توافقه؟ صف اختبارًا تثبت به رأيك.", "")],
    ["(1) النحاس موصل يمرّر التيار فتكتمل الدائرة، والبلاستيك عازل يحمينا من الصعق.",
     "(2) لا؛ نضع الممحاة في فجوة الدائرة فلا يضيء المصباح، فهي عازلة؛ المهم نوع المادة لا صلابتها."])

# 9 ------------------------------------------------------------- feedback & decision
s = new("التغذية الراجعة والقرار", "math", TAGS + "أنت تنفذ – التغذية الراجعة")
text(s, 6.8, 1.4, 6.0, 3.9, [("**تغذية راجعة تصف العمل:**", 21, C["math"]),
    ("«اخترتَ الممحاة؛ من أي مادة صُنعت؟ ارجع إلى جدولك: ماذا حدث مع المسطرة البلاستيكية؟»", 19, "1F2933"),
    ("«فسّرتَ انطفاء المصباح بأن المطاط عازل؛ والآن أكمل: ماذا تضع بدله؟»", 19, "1F2933")],
     fill=L["math"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", spacing=12)
text(s, 0.5, 1.4, 6.0, 1.85, [("**معيار الإتقان:**", 21, C["navy"]), ("إجابة الأسئلة الأساسية والمتوسطة الأربعة إجابة صحيحة.", 19, "1F2933")],
     fill=L["gen"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
text(s, 0.5, 3.45, 6.0, 1.85, [("**القرار:**", 21, C["sci"]), ("إذا أخطأ أكثر من خُمس الصف في سؤال، يعيد المعلم اختبار مادتين أمامهم قبل الانتقال إلى التصميم.", 19, "1F2933")],
     fill=L["sci"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
text(s, 0.5, 5.6, 12.3, 1.1, [("عرفنا أن المادة العازلة في الفجوة توقف التيار… فماذا يحدث داخل المفتاح عندما نطفئ المصباح؟", 21, C["white"])],
     align="ctr", anchor="m", fill=C["navy"], shape=MSO_SHAPE.ROUNDED_RECTANGLE)
notes(s, "اعرض نتيجة Plickers، وصِف العمل بدل «ممتاز» العامة.\n"
         "للجنة: الأسئلة متمايزة في ثلاثة مستويات، ومعيار الإتقان الأسئلة الأربعة الأساسية والمتوسطة، والقرار: إعادة اختبار مادتين إذا أخطأ أكثر من الخُمس.\n"
         "جملة الانتقال: «عرفنا أن المادة العازلة في الفجوة توقف التيار؛ فماذا يحدث داخل المفتاح عندما نطفئ المصباح؟ هذا ما سيأخذنا إلى التصميم مع زميلي.»")

prs.save(OUT)
print("saved", OUT, len(prs.slides._sldIdLst))
