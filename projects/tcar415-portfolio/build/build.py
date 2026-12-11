#!/usr/bin/env python3
"""يبني deck.html من ملفات content/*.md؛ التقسيم على الصفحات يتم في المتصفح (paginate.js)."""
import re, html, json, pathlib, markdown

ROOT = pathlib.Path(__file__).resolve().parent.parent
C = ROOT / "content"
OUT = ROOT / "build" / "deck.html"

LIST = re.compile(r"^(\s*)([-*]|\d+[.)])\s")

def fix_lists(t):
    out, prev = [], ""
    for line in t.split("\n"):
        q = line.startswith(">")
        body = line[1:].lstrip() if q else line
        m = LIST.match(body)
        if m:
            ind = len(m.group(1))
            body = " " * (ind * 2) + body.lstrip()   # مسافتان -> أربع
            pb = prev[1:].lstrip() if prev.startswith(">") else prev
            if pb.strip() and not LIST.match(pb):
                out.append(">" if q else "")
            line = ("> " + body) if q else body
        out.append(line)
        prev = line
    return "\n".join(out)

def md(t):
    return markdown.markdown(fix_lists(t), extensions=["tables", "sane_lists", "nl2br"])

def clean_title(t):
    t = re.sub(r"\s*\((مسودة|نموذج للمراجعة|في الصفحة التالية|المجلد الخامس|للتحقّق من التفريغ)[^)]*\)", "", t)
    return t.strip()

def split_level(text, level):
    """يقسم النص على عناوين بمستوى معيّن: [(title, body)], والجزء قبل أوّل عنوان بعنوان None."""
    pat = re.compile(r"^" + "#" * level + r" (.+)$", re.M)
    parts, last, title = [], 0, None
    for m in pat.finditer(text):
        parts.append((title, text[last:m.start()]))
        title, last = m.group(1).strip(), m.end()
    parts.append((title, text[last:]))
    return parts

def strip_rules(t):
    return re.sub(r"^---\s*$", "", t, flags=re.M).strip()

groups = []   # كل مجموعة: سلايد أو أكثر بعد التقسيم
toc = []      # (المجال، المحتوى، id)

def group(theme, title, body_html, sub=None, kind="flow", gid=None, toc_area=None, toc_label=None):
    gid = gid or f"g{len(groups)}"
    groups.append(dict(theme=theme, title=title, sub=sub, html=body_html, kind=kind, id=gid))
    if toc_area:
        toc.append((toc_area, toc_label or title, gid))
    return gid

# ---------- المقدمة والأهداف
intro = (C / "00-introduction.md").read_text(encoding="utf-8")
intro = intro.split("> **ملاحظة")[0]
for title, body in split_level(intro, 1)[1:]:
    group("front", title, md(strip_rules(body)), toc_area="تقديم الحقيبة")

# ---------- الصفوف
GRADES = [("01-grade1.md", "g1", "الصف الأوّل"), ("02-grade2.md", "g2", "الصف الثاني"), ("03-grade3.md", "g3", "الصف الثالث")]
for fn, theme, gname in GRADES:
    text = (C / fn).read_text(encoding="utf-8")
    secs = split_level(text, 2)
    group(theme, gname, "", kind="divider", toc_area=None)
    for title, body in secs[1:]:
        title = clean_title(title)
        sub_parts = split_level(strip_rules(body), 3)
        head_body = sub_parts[0][1].strip()
        is_text = title.startswith("نصّ")
        label = title.replace("نصّ القراءة والاستماع: ", "نصّ: ")
        if title.startswith("النشاط"):
            # عنوان النشاط من جدول البطاقة
            m = re.search(r"\*\*عنوان النشاط\*\* \| (.+?) \|", head_body)
            if m:
                label = f"{title.split(':')[0]}: {m.group(1).strip()}"
        group(theme, title, md(head_body), kind="text" if is_text else "flow", toc_area=gname, toc_label=label)
        for st, sb in sub_parts[1:]:
            group(theme, title, md(sb.strip()), sub=clean_title(st))

# ---------- الحكايات
ft = (C / "04-folktales.md").read_text(encoding="utf-8")
top = split_level(ft, 2)
originals = {}
for st, sb in split_level(top[1][1], 3)[1:]:
    name = re.sub(r"^\d\)\s*", "", clean_title(st))
    sb = strip_rules(sb)
    txt, _, foot = sb.partition("\n> ")
    originals[name] = (txt.strip(), foot.strip())
src = re.search(r"\*\*المصدر:\*\*(.+)", top[0][1]).group(1).strip()
pages = dict(re.findall(r"- «(.+?)»: ص (\d+)", top[0][1]))

group("folk", "الحكايات الشعبية البحرينية", "", kind="divider")
order = [("التاجر البخيل", "الحكاية الأولى"), ("الرجل الأحمق", "الحكاية الثانية"), ("راعي الغنم الشلّاخ", "الحكاية الثالثة")]
proc = {}
for title, body in top[2:]:
    for name, _ in order:
        if name in title:
            proc[name] = body
for name, ordinal in order:
    body = proc[name]
    parts = split_level(strip_rules(body), 3)
    intro_html = md(parts[0][1].strip())
    grade = re.search(r"\*\*الصفّ المستهدف بالمعالجة الصفّية:\*\*\s*(الصف \S+)", parts[0][1]).group(1)
    txt, foot = originals[name]
    gid = group("folk", f"{ordinal}: «{name}»",
                f'<p class="src">المصدر: الكعبي (2018)، المجلد الخامس، ص {pages[name]}.</p>' + intro_html,
                kind="flow", toc_area="الحكايات الشعبية", toc_label=f"{ordinal}: {name} ({grade})")
    group("folk", f"«{name}»", f'<div class="tale dialect">{md(txt)}</div><div class="foot">* {html.escape(foot)}</div>',
          sub="النصّ قبل الترقية (العامية البحرينية)", kind="text")
    for st, sb in parts[1:]:
        st = re.sub(r"^\d\)\s*", "", clean_title(st))
        if st.startswith("النصّ قبل الترقية"):
            continue
        sb = sb.strip()
        if st.startswith("النصّ بعد الترقية"):
            group("folk", f"«{name}»", f'<div class="tale fusha">{md(sb)}</div>', sub="النصّ بعد الترقية (الفصحى)", kind="text")
        else:
            group("folk", f"«{name}»", md(sb), sub=st)

# ---------- الكشاف والمراجع
gl = (C / "05-glossary.md").read_text(encoding="utf-8")
group("back", "كشّاف الاصطلاحات", md(split_level(gl, 1)[1][1].strip()), toc_area="الملاحق")
rf = (C / "06-references.md").read_text(encoding="utf-8").split("---")[0]
group("back", "المصادر والمراجع", '<div class="refs">' + md(split_level(rf, 1)[1][1].strip()) + "</div>", toc_area="الملاحق")

data = dict(groups=groups, toc=toc)
import sys
tpl = (ROOT / "build" / (sys.argv[1] if len(sys.argv) > 1 else "template2.html")).read_text(encoding="utf-8")
OUT.write_text(tpl.replace("/*DATA*/", "window.DECK=" + json.dumps(data, ensure_ascii=False) + ";"), encoding="utf-8")
print(len(groups), "groups ->", OUT)
