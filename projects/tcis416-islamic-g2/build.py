# -*- coding: utf-8 -*-
import kit
from kit import *
import front, lessons, back

pages = []
pages.append(front.cover())
pages.append(front.data_page())
kit.PAGE_NO[0] += 1; toc_no = kit.PAGE_NO[0]; pages.append(None)  # TOC slot
for f in (front.intro, front.motives_target, front.benefits_difficulties, front.unit_objectives, front.unit_map, front.aids_strategies, front.digital_showcase):
    pages.append(f())
for L in lessons.LESSONS:
    pages += lessons.lesson_pages(L)
pages.append(back.assessment_plan())
pages += back.unit_test()
pages.append(back.performance_task())
pages.append(back.observation())
pages.append(back.answer_key())
pages.append(back.glossary())
pages.append(back.references())

# ---- TOC (built after numbering)
items = ''
for a, t, n, lvl in kit.TOC:
    if lvl == 1 and t.startswith('الدرس'):
        items += f'<a href="#{a}" class="sec"><span class="t">{t}</span><span class="n">{n}</span></a>'
    elif lvl == 2:
        items += f'<a href="#{a}" style="padding-right:6mm;font-size:10pt"><span class="t">{t}</span><span class="n">{n}</span></a>'
    else:
        items += f'<a href="#{a}"><span class="t">{t}</span><span class="n">{n}</span></a>'
saved = kit.PAGE_NO[0]; kit.PAGE_NO[0] = toc_no - 1
toc = page(f'<span class="kick">قائمة المحتويات</span><h1>قائمة المحتويات</h1><div class="toc" style="columns:2;column-gap:10mm;font-size:10.5pt">{items}</div>'
           '<p class="note" style="margin-top:4mm">اضغط أي عنوان للانتقال إليه مباشرة. ورموز QR في صفحات الأنشطة تفتح الأنشطة الرقمية.</p>', anchor='toc')
kit.PAGE_NO[0] = saved
pages[pages.index(None)] = toc

html = f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>نور في يومي: حقيبة تعليمية للصف الثاني</title><style>{CSS}</style></head><body>{"".join(pages)}</body></html>'
open('/home/user/work/tcis416/book.html', 'w', encoding='utf-8').write(html)
print('pages', kit.PAGE_NO[0], 'toc entries', len(kit.TOC))
