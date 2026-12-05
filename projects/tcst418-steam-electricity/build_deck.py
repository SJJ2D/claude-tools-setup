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


# ===================================================== 1 cover
s = prs.slides.add_slide(BLANK)
box(s, 0, 0, W, H, C["navy"])
box(s, 0, 5.2, W, 0.08, C["yellow"])
text(s, 0.8, 0.5, W - 1.6, 0.6, [("TCST418 – تعليم STEAM | التدريس المصغر", 18, "C9D6E3")], align="ctr")
text(s, 0.8, 1.3, W - 1.6, 1.3, [("هل كل المواد توصل الكهرباء؟ ومتى أطفئ المصباح؟", 38, C["yellow"])], align="ctr", anchor="m")
text(s, 0.8, 2.7, W - 1.6, 0.6, [("درس الكهرباء – العلوم – الصف الثالث الابتدائي (ص 118–125)", 22, C["white"])], align="ctr")
text(s, 2.2, 3.4, W - 4.4, 1.7, [
    ("سامي صالح محمد (202209211)  |  ………… (……….)  |  ………… (……….)", 17, C["white"]),
    ("………… (……….)  |  ………… (……….)", 17, C["white"]),
    ("إشراف: د. شيماء العم – الشعبة الأولى", 16, "C9D6E3")], align="ctr")
circuit(s, 5.9, 5.45, 1.6, 1.85, closed=True, switch=True)

# ===================================================== 2 problem
s = new("المشكلة: لماذا يضيء المصباح والفصل فارغ؟", "navy", "جزء مشترك – عرض المشكلة")
text(s, 4.6, 1.3, 8.3, 2.4, [
    "لاحظنا أن **مصابيح فصلنا تبقى مضاءة أثناء الفسحة** ولا يوجد أحد في الفصل.",
    "• من يدفع ثمن هذه الكهرباء؟",
    "• تقطع الكهرباء رحلة طويلة من محطة التوليد إلى مدرستنا، ويكلّف توليدها مملكتنا مالًا كثيرًا.",
    "• بماذا تشعر وأنت ترى مصباحًا يعمل ولا أحد يحتاجه؟"], size=21)
text(s, 4.6, 4.2, 8.3, 1.9, [("**مشكلتنا:**", 22, C["sci"]),
    ("كيف نصمم بوسترًا يقنع زملاءنا بترشيد استهلاك الكهرباء؟", 24, "1F2933")],
    fill="FFF8E1", line=C["yellow"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
box(s, 0.6, 1.5, 3.4, 4.4, "263238", shape=MSO_SHAPE.ROUNDED_RECTANGLE)
text(s, 0.6, 1.6, 3.4, 0.5, [("فصلنا أثناء الفسحة", 16, C["white"])], align="ctr")
for i in range(3):
    box(s, 0.95 + i * 1.0, 2.3, 0.7, 0.7, C["yellow"], shape=MSO_SHAPE.OVAL)
for i in range(3):
    box(s, 0.95 + i * 1.0, 4.2, 0.7, 0.45, "8D6E63")
text(s, 0.6, 5.0, 3.4, 0.6, [("المقاعد فارغة… والمصابيح مضاءة!", 15, C["yellow"])], align="ctr")

# ===================================================== 3 roles & rules
s = new("فريقنا: أدوار مهنية وقوانين العمل", "navy", "جزء مشترك – العمل التعاوني")
roles = [("قائد الفريق", "مهندس/ة الطاقة", "يقرأ البطاقات ويدير الأدوار"),
         ("فني الدائرة", "كهربائي/ة", "يثبّت الفجوة ويتحقق من التلامس"),
         ("محلل البيانات", "محلل/ة بيانات", "يسجل نتائج المواد ويعدّها"),
         ("الكاتب", "محرر/ة محتوى", "يسجل الأفكار ويجمع الإرشادات"),
         ("المصمم والمتحدث", "مصمم/ة جرافيك", "يخطط البوستر ويعرضه")]
for i, (r, j, d) in enumerate(roles):
    x = W - 0.5 - (i + 1) * 2.5
    text(s, x, 1.3, 2.35, 2.2, [(f"**{r}**", 19, C["navy"]), (j, 15, C["dt"]), (d, 14, "37474F")],
         align="ctr", fill=L["dt"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
text(s, 0.5, 3.8, 7.4, 2.9, [("**قوانين العمل:**", 20, C["navy"]),
    "• نتكلم بصوت هادئ، ونختبر بالدور.", "• نتوقع قبل كل اختبار، ونتأكد معًا قبل أن نسجّل.",
    "• نمسك السلك من غطائه، ونعيد الأدوات إلى مكانها.",
    ("• **السلامة:** نختبر بالبطارية فقط، ولا نقترب من مقبس الجدار أبدًا.", 18, C["sci"])], size=18)
text(s, 8.2, 3.9, 4.6, 2.6, [("إشارة الانتباه", 18, C["white"]), ("المعلم: «يا مهندسين!»", 24, C["yellow"]),
    ("التلاميذ: «نطفئ ونسمع»", 24, C["white"])], align="ctr", fill=C["navy"],
    shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")

# ===================================================== 4 goals
s = new("أهداف الحصة", "navy", "جزء مشترك – هدف كل مادة")
text(s, 0.5, 1.25, 12.3, 1.35, [("**الهدف 1 (الاستقصاء – العلوم):** أن يستنتجَ التلميذُ أنّ الموادَّ المعدنيةَ موصلةٌ للكهرباء والموادَّ غيرَ المعدنيةِ عازلةٌ لها، من خلالِ اختبارِ موادَّ مختلفةٍ في فجوةِ دائرةٍ كهربائية، استنتاجًا صحيحًا.", 18, "1F2933")],
     fill=L["sci"], line=C["sci"], anchor="m")
text(s, 0.5, 2.75, 12.3, 1.35, [("**الهدف 2 (التصميم):** أن يصمّمَ التلميذُ مع فريقِه بوسترًا توعويًّا عن ترشيدِ استهلاكِ الكهرباءِ، من خلالِ مراحلِ التفكيرِ التصميمي، تصميمًا مستوفيًا لمعاييرِ بطاقةِ المهمة.", 18, "1F2933")],
     fill=L["dt"], line=C["dt"], anchor="m")
subs = [("math", "الرياضيات", "نمثّل نتائج المواد بالأعمدة\nونحسب مدة الهدر"),
        ("sci", "العلوم", "نصنّف المواد إلى\nموصلة وعازلة"),
        ("ar", "اللغة العربية", "نكتب إرشادات\nبفعل الأمر"),
        ("dt", "التصميم والتقانة", "نخطط البوستر\nونرسم المفتاح المفتوح"),
        ("cit", "المواطنة", "نرشّد الكهرباء\nباعتدال")]
for i, (k, n, d) in enumerate(subs):
    x = W - 0.5 - (i + 1) * 2.46
    text(s, x, 4.35, 2.3, 2.35, [(f"**{n}**", 19, C["white"])] + [(t, 15, C["white"]) for t in d.split("\n")],
         align="ctr", fill=C[k], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")

# ===================================================== MEMBER 1 – inquiry + math
s = new("الاستقصاء: الموصلات والعوازل (ص 124)", "sci", "العضو 1 – الاستقصاء والتكامل مع الرياضيات")
text(s, 5.0, 1.3, 7.9, 3.6, [("**سؤال الاستقصاء:** هل يؤثر نوع المادة الموضوعة في الدائرة الكهربائية في إضاءة المصباح؟", 21, "1F2933"),
    ("**ما الذي نغيّره؟** نوع المادة التي تسدّ فجوة الدائرة.", 19, "1F2933"),
    ("**ما الذي نلاحظه؟** هل يضيء المصباح أم لا.", 19, "1F2933"),
    ("**ما الذي نبقيه كما هو؟** البطارية، والأسلاك، والمصباح، وطول الفجوة.", 19, "1F2933")], spacing=8)
text(s, 5.0, 5.15, 7.9, 1.5, [("كيف نعرف كم مادة أضاء معها المصباح وكم لم يضئ؟", 20, C["white"]),
    ("نعدّها بإشارات العدّ… ونمثّلها بالأعمدة!", 20, C["yellow"])], align="ctr", fill=C["math"],
    shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
text(s, 0.5, 1.3, 4.2, 0.5, [("**موادنا:**", 19, C["navy"])])
text(s, 0.5, 1.8, 4.2, 1.9, ["• مصباح بحامل وبطارية بحامل", "• سلكان معزولان (20 سم)", "• مشبك، ورق ألمنيوم، ورقة،", "  مسطرة بلاستيكية، قلم خشبي"], size=16)
circuit(s, 1.0, 3.8, 3.0, 2.5, closed=False, switch=False, label="ماذا نضع في الفجوة؟", key="sci")

def bars(s, x, y, w, h, data, key="math"):
    """data: list of (label, value). simple bar chart on a grid (max 6)."""
    box(s, x, y, w, h, "FFFFFF", line="90A4AE")
    top = 6
    gh = h - 0.75
    for k in range(top + 1):
        yy = y + 0.15 + gh - gh * k / top
        wire(s, x + 0.55, yy, x + w - 0.15, yy, "CFD8DC", 1)
        text(s, x + 0.05, yy - 0.17, 0.45, 0.34, [(str(k), 11, "37474F")], align="ctr")
    bw = (w - 0.9) / len(data)
    for n, (lab, v) in enumerate(data):
        bx = x + w - 0.25 - (n + 1) * bw + bw * 0.2
        if v:
            box(s, bx, y + 0.15 + gh - gh * v / top, bw * 0.6, gh * v / top, C[key] if n == 0 else C["sci"])
        text(s, bx - bw * 0.2, y + h - 0.55, bw, 0.45, [(lab, 14, "1F2933")], align="ctr")

def tally(n):
    return " ".join(["||||"] * (n // 5) + (["|" * (n % 5)] if n % 5 else []))

s = new("أنا أنفذ: كيف أنظّم نتائج اختباري؟", "math", "العضو 1 – الرياضيات (تمثيل البيانات) – أنا أنفذ")
chip(s, W - 2.6, 1.25, "أنا أنفذ", "math")
text(s, 5.6, 1.3, 4.9, 3.6, ["اختبرتُ 5 أشياء:", "ملعقة معدنية ✓  ممحاة ✗  مفتاح معدني ✓", "قماش ✗  غطاء بلاستيكي ✗",
    "**1.** أعدّ بإشارات العدّ: كل شيء خط.", "**2.** أرسم عمودًا لكل نتيجة بطول عددها.",
    "**3.** أقرأ: أيهما أطول؟"], size=20, spacing=6)
tb = s.shapes.add_table(3, 3, Inches(5.6), Inches(5.0), Inches(4.9), Inches(1.5)).table
for ri, row in enumerate([["العدد", "إشارات العدّ", "النتيجة"], ["2", tally(2), "أضاء ✓"], ["3", tally(3), "لم يضئ ✗"]]):
    for ci, val in enumerate(reversed(row)):
        cell = tb.cell(ri, 2 - ci); cell.text = ""
        p = cell.text_frame.paragraphs[0]; _rtl(p, "ctr"); _run(p, val, 17, ri == 0, "1F2933")
        cell.fill.solid(); cell.fill.fore_color.rgb = rgb(L["math"] if ri == 0 else "FFFFFF")
tb._tbl.tblPr.set("rtl", "1")
bars(s, 0.6, 1.4, 4.7, 4.6, [("أضاء", 2), ("لم يضئ", 3)])
text(s, 0.6, 6.15, 4.7, 0.6, [("عمود «لم يضئ» أطول بشيء واحد", 16, C["math"])], align="ctr")

s = new("نحن ننفذ: كيف جئت إلى المدرسة؟", "math", "العضو 1 – الرياضيات (تمثيل البيانات) – نحن ننفذ (مثال خارجي)")
chip(s, W - 2.6, 1.25, "نحن ننفذ", "math")
text(s, 5.6, 1.9, 7.0, 1.8, ["نرفع أيدينا: سيارة؟ حافلة؟ مشيًا؟",
    "نعدّ معًا بإشارات العدّ، ثم نرسم الأعمدة معًا.", "أيّ طريقة هي الأكثر؟ وكم الفرق بينها وبين الأقل؟"], size=21, spacing=8)
text(s, 5.6, 3.8, 7.0, 2.3, [("سيارة:   ……………", 20, "1F2933"), ("حافلة:   ……………", 20, "1F2933"),
    ("مشيًا:   ……………", 20, "1F2933")], fill=L["math"], line=C["math"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
bars(s, 0.6, 1.4, 4.7, 4.7, [("سيارة", 0), ("حافلة", 0), ("مشيًا", 0)])
text(s, 0.6, 6.2, 4.7, 0.5, [("نكمل الأعمدة من أصوات الفصل", 16, C["math"])], align="ctr")

s = new("أنت تنفذ: نسجّل نتائج مواد مجموعتنا", "math", "العضو 1 – الرياضيات (تمثيل البيانات) – أنت تنفذ (ورقة جمع البيانات)")
chip(s, W - 2.6, 1.25, "أنت تنفذ", "math")
text(s, 0.6, 1.3, 9.9, 1.3, ["يرسم محلل البيانات إشارة لكل مادة في ورقة الاستقصاء، ثم ترسم المجموعة عمودين: «أضاء» و«لم يضئ».",
    "نكتب جملة: عدد المواد التي … أكثر من … بـ …"], size=20)
tbl = s.shapes.add_table(3, 3, Inches(2.2), Inches(2.9), Inches(8.9), Inches(1.7)).table
for ri, row in enumerate([["النتيجة", "إشارات العدّ", "العدد"], ["أضاء ✓", "", ""], ["لم يضئ ✗", "", ""]]):
    for ci, val in enumerate(row):
        cell = tbl.cell(ri, ci); cell.text = ""
        p = cell.text_frame.paragraphs[0]; _rtl(p, "ctr"); _run(p, val, 18, ri == 0 or ci == 0, "1F2933")
        cell.fill.solid(); cell.fill.fore_color.rgb = rgb(L["math"] if ri == 0 or ci == 0 else "FFFFFF")
tbl._tbl.tblPr.set("rtl", "1")
text(s, 2.5, 5.0, 8.3, 1.3, [("الآن نبدأ الاختبار: يختبر كل عضو مادة واحدة على الأقل ويسجّلها", 20, C["white"])],
     align="ctr", fill=C["sci"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")

# ===================================================== MEMBER 2 – science
s = new("نختبر المواد ونسجّل كل نتيجة", "sci", "العضو 2 – الاستقصاء والتكامل مع العلوم – جمع البيانات")
text(s, 5.6, 1.3, 7.3, 3.6, [("**خطوات الكتاب (ص 124):**", 20, C["sci"]),
    "**1.** أتوقع أي المواد ستضيء المصباح.", "**2.** أركّب دائرة وأتأكد أنها تضيء.",
    "**3.** أصل كل جسم بطرفي السلكين الحرّين.", "**4.** أسجل النتيجة في جدول: ✓ / ✗",
    "**5.** أصنّف الأشياء إلى موصلة وعازلة، وأقارن بتوقعي."], size=19, spacing=6)
text(s, 5.6, 5.1, 7.3, 1.5, [("**أسئلة المعلم أثناء الاختبار:**", 17, C["navy"]),
    ("هل وافقت النتيجة توقعك؟ ورق الألمنيوم والورقة كلاهما ورق… فلماذا اختلفت النتيجة؟", 17, "1F2933")],
    fill=L["gen"], shape=MSO_SHAPE.ROUNDED_RECTANGLE)
text(s, 0.5, 1.3, 4.8, 3.3, [("**استكشاف أكثر:**", 20, C["dt"]), ("ممحاة؟ مفتاح معدني؟ قطعة قماش؟", 21, "1F2933"), ("توقّع… ثم اختبر!", 19, C["dt"])],
     fill=L["dt"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", align="ctr")
text(s, 0.5, 4.9, 4.8, 1.7, [("نختبر بالبطارية فقط… ولا نقترب من مقبس الجدار!", 20, C["white"])], fill=C["sci"],
     shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", align="ctr")

s = new("نحن ننفذ: ماذا تشترك فيه المواد التي أضاءت المصباح؟", "sci", "العضو 2 – العلوم – نحن ننفذ: تكوين الاستنتاج")
chip(s, W - 2.6, 1.25, "نحن ننفذ", "sci")
circuit(s, 9.0, 1.9, 3.3, 2.6, label="مشبك ورق ✓", key="math", obj=("مشبك", "B0BEC5", True))
circuit(s, 5.2, 1.9, 3.3, 2.6, label="ورق ألمنيوم ✓", key="math", obj=("ألمنيوم", "ECEFF1", True))
circuit(s, 1.2, 1.9, 3.3, 2.6, label="مسطرة بلاستيكية ✗", key="sci", obj=("بلاستيك", "FFCDD2", False))
text(s, 0.6, 5.15, 12.1, 0.55, [("من أي شيء صُنعت المواد التي أضاء معها المصباح؟ ومن أي شيء صُنعت الأخرى؟", 19, C["navy"])], align="ctr")
text(s, 1.5, 5.8, 10.3, 1.0, [("وجدنا أنّ …………………………  والدليل …………………………", 22, C["white"])], align="ctr",
     fill=C["sci"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")

s = new("أنا أنفذ: المواد الموصلة والمواد العازلة", "sci", "العضو 2 – العلوم – أنا أنفذ: المفاهيم العلمية (ص 124)")
chip(s, W - 2.6, 1.25, "أنا أنفذ", "sci")
text(s, 8.3, 1.95, 4.6, 3.4, [("**مادة موصلة**", 22, C["math"]), ("تسمح للتيار بالمرور فتكتمل الدائرة ويضيء المصباح.", 17, "1F2933"),
    ("المعادن: النحاس، الحديد، الألمنيوم", 17, C["math"])], fill=L["math"], line=C["math"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", align="ctr")
text(s, 3.5, 1.95, 4.6, 3.4, [("**مادة عازلة**", 22, C["sci"]), ("لا تسمح للتيار بالمرور فتبقى الدائرة مفتوحة.", 17, "1F2933"),
    ("البلاستيك، الخشب، الورق، المطاط", 17, C["sci"])], fill=L["sci"], line=C["sci"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", align="ctr")
# wire cross-section
box(s, 0.6, 2.4, 2.5, 1.0, "FFCC80", line="E65100", shape=MSO_SHAPE.ROUNDED_RECTANGLE)
box(s, 0.6, 2.75, 2.5, 0.3, "B87333")
text(s, 0.4, 3.5, 2.9, 1.6, [("السلك:", 16, C["navy"]), ("نحاس موصل في الداخل", 14, "B87333"), ("وبلاستيك عازل يحمينا", 14, "E65100")], align="ctr")
text(s, 0.6, 5.55, 12.1, 0.6, [("ليست كل المواد الصلبة موصلة؛ المهم نوع المادة لا شكلها.", 18, C["navy"])], align="ctr")
text(s, 0.6, 6.15, 12.1, 0.6, [("الكهربائي يلبس قفازات مطاطية ويستعمل مفكًا بمقبض بلاستيكي… لماذا؟ | PhET: phet.colorado.edu", 16, C["gen"])], align="ctr")

# ===================================================== transition – task card
s = new("ننتقل إلى التصميم: بطاقة المهمة", "dt", "الانتقال من الاستقصاء إلى التصميم")
text(s, 0.6, 1.3, 12.1, 0.9, [("العازل يوقف التيار… والمفتاح المفتوح يترك فجوة هواء عازلة. فكيف نقنع زملاءنا أن يطفئوا المصباح؟", 22, C["navy"])], align="ctr")
items = [("dt", "عنوان مبتكر، وأجزاء مرتبة يفهمها زميلك في دقيقة، ورسم المفتاح المفتوح"),
         ("sci", "جملة تربط بالاستقصاء: المفتاح المفتوح يترك فجوة عازلة فيتوقف التيار"),
         ("math", "مدة هدر المصابيح بالدقائق: في اليوم وفي الأسبوع"),
         ("ar", "ثلاثة إرشادات قصيرة بفعل الأمر"),
         ("cit", "جملة الاعتدال: نستعمل ما نحتاجه دون إسراف")]
for i, (k, t) in enumerate(items):
    text(s, 1.5, 2.3 + i * 0.82, 10.3, 0.7, [(f"☐  {t}", 20, "1F2933")], fill=L[k], line=C[k],
         shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
text(s, 0.6, 6.45, 12.1, 0.45, [("اقرأ قراءة صامتة، وضع خطًا تحت ما يجب أن يكون في البوستر. | ورقة A3 – 18 دقيقة", 16, C["gen"])], align="ctr")

# ===================================================== MEMBER 3 – Arabic
s = new("نكتب إرشادات البوستر بفعل الأمر", "ar", "العضو 3 – تنفيذ التصميم والتكامل مع اللغة العربية")
cols3 = [("أنا أنفذ", ["الإرشاد جملة قصيرة تبدأ **بفعل الأمر**:", "«**أطفئْ** المصباح عندما تخرج من الفصل»"]),
         ("نحن ننفذ", ["مثال خارجي: ترشيد الماء", "«**أغلقْ** الصنبور جيدًا»", "«**استعملْ** كوبًا عند تنظيف أسنانك»"]),
         ("أنت تنفذ", ["يكتب كل تلميذ ثلاثة إرشادات لترشيد الكهرباء، ثم نختار أفضل ثلاثة للبوستر.", "مثل: «**افصلْ** الشاحن بعد الشحن»"])]
for i, (lab, lines) in enumerate(cols3):
    x = W - 0.5 - (i + 1) * 4.1
    chip(s, x + 0.95, 1.35, lab, "ar", 2.1)
    text(s, x, 2.05, 3.9, 3.9, lines, size=19, fill=L["ar"], line=C["ar"], shape=MSO_SHAPE.ROUNDED_RECTANGLE,
         anchor="m", align="ctr", spacing=10)
text(s, 0.6, 6.15, 12.1, 0.6, [("الكاتب يجمع الإرشادات، ويقرأ كل تلميذ إرشاده لزميله ليتحقق من وضوحه.", 17, C["ar"])], align="ctr")

# ===================================================== MEMBER 4 – D&T
s = new("نخطط البوستر ونرسم المفتاح المفتوح", "dt", "العضو 4 – تنفيذ التصميم والتكامل مع التصميم والتقانة")
chip(s, W - 2.6, 1.25, "أنا أنفذ", "dt")
text(s, 6.9, 1.95, 6.0, 2.0, ["أجزاء البوستر: عنوان، رسم المفتاح المفتوح، رقم الهدر، الإرشادات.",
    "**البوستر الواضح:** عنوان كبير، رسم لكل فكرة، كلمات قليلة، ألوان متناسقة."], size=18)
chip(s, W - 2.6, 4.0, "نحن ننفذ", "dt")
text(s, 6.9, 4.65, 6.0, 0.9, ["نقارن بوسترين: مزدحم وواضح… أيهما نفهمه أسرع؟ لماذا؟"], size=18)
chip(s, W - 2.6, 5.55, "أنت تنفذ", "dt")
text(s, 6.9, 6.15, 6.0, 0.75, ["الكهربائي يرسم المفتاح المفتوح، والمصمم يوزّع أجزاء البوستر."], size=17)
# poster layout mock
box(s, 0.6, 1.35, 5.8, 5.5, "FFFFFF", line=C["dt"])
text(s, 0.8, 1.5, 5.4, 0.8, [("عنوان مبتكر: «أطفئه… ليضيء مستقبلنا»", 17, C["white"])], align="ctr", fill=C["dt"], anchor="m")
text(s, 3.6, 2.45, 2.6, 2.2, [("المفتاح مفتوح", 15, C["dt"])], align="ctr", fill=L["dt"])
circuit(s, 3.7, 2.8, 2.15, 1.75, closed=False, switch=True)
text(s, 0.8, 2.45, 2.6, 2.2, [("مصابيحنا تُهدر", 15, C["math"]), ("95 دقيقة", 24, C["math"]), ("كل أسبوع!", 15, C["math"])],
     align="ctr", fill=L["math"])
text(s, 0.8, 4.8, 5.4, 1.15, [("الإرشادات بفعل الأمر", 15, C["ar"]), ("أطفئْ… افصلْ… أغلقْ…", 15, "1F2933")], align="ctr", fill=L["ar"])
text(s, 0.8, 6.05, 5.4, 0.65, [("جملة الاعتدال", 15, C["cit"])], align="ctr", fill=L["cit"], anchor="m")

# ===================================================== MEMBER 5 – citizenship + presenting
s = new("نرشّد الكهرباء باعتدال", "cit", "العضو 5 – عرض التصميم والتكامل مع التربية للمواطنة")
chip(s, W - 2.6, 1.25, "أنا أنفذ", "cit")
text(s, 5.0, 1.9, 7.9, 1.2, ["**الاعتدال:** نستعمل ما نحتاجه دون إسراف؛ فالكهرباء مورد عام، والمحافظة عليه مسؤوليتنا جميعًا."], size=19)
chip(s, W - 2.6, 3.15, "نحن ننفذ", "cit")
cards = ["مصباح مضاء والفصل فارغ", "مروحة تعمل ونحن في الفصل", "شاحن في المقبس بلا هاتف", "مصباح القراءة وأنا أقرأ"]
for i, c in enumerate(cards):
    text(s, 5.0 + (i % 2) * 4.0, 3.8 + (i // 2) * 0.85, 3.8, 0.7, [(c, 16, "1F2933")], fill="FFFFFF", line=C["cit"],
         shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m", align="ctr")
text(s, 5.0, 5.55, 7.9, 0.5, [("حاجة أم إسراف؟ ولماذا؟", 18, C["cit"])], align="ctr")
chip(s, W - 2.6, 6.1, "أنت تنفذ", "cit")
text(s, 5.0, 6.2, 5.6, 0.6, ["نكتب على البوستر: «نطفئ المصباح الذي لا نحتاجه؛ لأن…»"], size=16)
text(s, 0.5, 1.3, 4.2, 5.4, [("حاجة", 26, C["math"]), ("", 12, C["math"]), ("", 12, C["math"]),
    ("إسراف", 26, C["sci"])], align="ctr", fill=L["cit"], shape=MSO_SHAPE.ROUNDED_RECTANGLE)
wire(s, 0.8, 4.0, 4.4, 4.0, C["cit"], 3)

s = new("نعرض البوستر ونقيّمه", "cit", "العضو 5 – عرض التصميم")
text(s, 6.6, 1.3, 6.3, 2.4, [("**إطار العرض (دقيقة لكل فريق):**", 19, C["navy"]),
    "مشكلتنا… وجدنا في الاستقصاء… حسبنا… لذلك صممنا… نطلب منكم…"], size=19,
     fill=L["gen"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
text(s, 6.6, 3.95, 3.05, 1.55, [("💡 مصباح", 20, C["math"]), ("ما الذي أضاء في البوستر؟", 15, "1F2933")],
     align="ctr", fill=L["math"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
text(s, 9.85, 3.95, 3.05, 1.55, [("🔘 مفتاح", 20, C["dt"]), ("ما الذي نحسّنه؟", 15, "1F2933")],
     align="ctr", fill=L["dt"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
text(s, 6.6, 5.75, 6.3, 0.95, [("سؤال للمتحدث: كم دقيقة تُهدر في الأسبوع؟ وكيف نوقفها؟", 17, C["white"])],
     align="ctr", fill=C["cit"], shape=MSO_SHAPE.ROUNDED_RECTANGLE, anchor="m")
text(s, 0.5, 1.3, 5.8, 5.4, [("**قائمة المعايير** (متحقق / جزئيًا / لم يتحقق بعد)", 18, C["navy"]),
    ("☐ تصميم واضح فيه رسم المفتاح المفتوح", 17, C["dt"]), ("☐ ربط علمي: المفتاح المفتوح يوقف التيار", 17, C["sci"]),
    ("☐ مدة الهدر بالدقائق صحيحة", 17, C["math"]), ("☐ ثلاثة إرشادات بفعل الأمر", 17, C["ar"]),
    ("☐ جملة الاعتدال: حاجة أم إسراف", 17, C["cit"]),
    ("الإتقان: «متحقق» في 4 معايير من 5", 17, C["sci"])], fill="FFFFFF", line=C["navy"],
     shape=MSO_SHAPE.ROUNDED_RECTANGLE, spacing=10)

# presentation-level RTL
prs.part._element.set("rtl", "1") if False else None
prs.save(OUT)
print("saved", OUT, len(prs.slides._sldIdLst))
