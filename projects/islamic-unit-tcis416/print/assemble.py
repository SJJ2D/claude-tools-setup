# يجمع لقطات الكتيب في صفحات A4 للطباعة → print.html (ثم tools/render.js → PDF)
import json, os, numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(here, 'shots'); P = os.path.join(here, 'parts'); os.makedirs(P, exist_ok=True)
for f in os.listdir(P): os.remove(os.path.join(P, f))
m = json.load(open(os.path.join(here, 'pages.json')))
W_MM, H_MM = 184, 238          # مساحة الصورة في الصفحة
AR = lambda n: str(n).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'))
def cuts(img, maxh):
    a = np.asarray(img.convert('L')).astype(int); h = a.shape[0]; out = []; y = 0
    rowvar = a.std(axis=1)
    while h - y > maxh:
        lim = y + maxh; best = None
        for r in range(lim, y + int(maxh * .55), -1):   # ابحث عن سطر فارغ (لون واحد) لقصّ نظيف
            if rowvar[r] < 1.5 and rowvar[max(0, r - 6):r + 6].max() < 3: best = r; break
        best = best or lim; out.append((y, best)); y = best
    out.append((y, h)); return out
pages = []; k = 0
for p in m:
    img = Image.open(os.path.join(S, p['file'])).convert('RGB'); px_per_mm = img.width / W_MM
    maxh = int(H_MM * (.52 if p['file2'] else 1) * px_per_mm)
    if maxh < img.height <= maxh * 1.35:                     # أطول قليلًا من صفحة: صغّرها لتبقى في صفحة واحدة
        sc = maxh / img.height; img = img.resize((int(img.width * sc), maxh)); px_per_mm = img.width / (W_MM * sc)
    segs = cuts(img, maxh)
    for j, (a, b) in enumerate(segs):
        k += 1; fn = f'{k:03d}.jpg'; img.crop((0, a, img.width, b)).save(os.path.join(P, fn), quality=88)
        pages.append(dict(p, img=fn, w=img.width / px_per_mm, h=(b - a) / px_per_mm, cont=j > 0, more=j < len(segs) - 1, extra=None))
    if p['file2']:
        im2 = Image.open(os.path.join(S, p['file2'])).convert('RGB'); k += 1; fn = f'{k:03d}.jpg'; im2.save(os.path.join(P, fn), quality=88)
        pages[-1]['extra'] = (fn, im2.height / (im2.width / (W_MM - 10)))
title = 'أنا المسلمُ الصغير · النسخة الورقية'
html = ['<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>',
'@page{size:A4;margin:0}*{box-sizing:border-box;margin:0}body{font-family:Tajawal,sans-serif;color:#1d2a44;background:#fff}',
'.page{width:210mm;height:297mm;padding:12mm 13mm 10mm;position:relative;overflow:hidden;page-break-after:always;break-after:page;display:flex;flex-direction:column}',
'.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f8b8d;padding-bottom:2mm;margin-bottom:4mm;font-size:9.5pt;color:#4a5874}',
'.hd b{font-family:"Baloo Bhaijaan 2";font-size:12pt;color:#0f8b8d}',
'.body{flex:1;display:flex;flex-direction:column;align-items:center}',
'.body img{display:block;border-radius:2mm}','.hd span{max-width:110mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.note{font-size:9pt;color:#4a5874;margin:1.5mm 0;align-self:stretch;text-align:center}',
'.lbl{font-family:"Baloo Bhaijaan 2";font-size:11pt;color:#0f8b8d;margin:3mm 0 1.5mm;align-self:flex-start}',
'.ft{display:flex;justify-content:space-between;border-top:1px solid #e6dfcf;padding-top:2mm;font-size:9pt;color:#4a5874}',
'</style></head><body>']
import re; qr = re.sub(r'<\?xml[^>]*>', '', open(os.path.join(here, '..', 'guide', 'qr.svg')).read()).replace('width="35mm" height="35mm"', 'width="100%" height="100%"')
html.append('<section class="page" style="justify-content:center;align-items:center;text-align:center">'
 '<p style="font-family:Baloo Bhaijaan 2;font-size:15pt;color:#0f8b8d">النسخة الورقية من الكتيب الإلكتروني</p>'
 '<h1 style="font-family:Baloo Bhaijaan 2;font-size:40pt;margin:3mm 0 2mm">أنا المسلمُ الصغير</h1>'
 '<p style="font-size:13pt;color:#4a5874">التربية الإسلامية · الصف الثاني الابتدائي · الفصل الدراسي الثاني</p>'
 f'<div style="width:55mm;height:55mm;margin:12mm auto 4mm">{qr}</div><p style="font-size:11pt;color:#4a5874">امسح الرمز لفتح النسخة التفاعلية</p>'
 '<div style="margin-top:14mm;max-width:150mm;font-size:11pt;line-height:1.9;color:#1d2a44;border:1.5px solid #e6dfcf;border-radius:4mm;padding:5mm 7mm;text-align:right">'
 'تعرض هذه النسخة صفحات الكتيب الإلكتروني الثلاث والأربعين كما تظهر على الشاشة، بالترتيب نفسه. '
 'الأنشطة والمشاهد ثلاثية الأبعاد والتعليق الصوتي والتغذية الراجعة تعمل في النسخة التفاعلية فقط؛ '
 'وفي صفحات «كلماتي الجديدة» يظهر وجه البطاقة وظهرها معًا.</div></section>')
for i, p in enumerate(pages):
    crumb = (p['d'] + ' · ' if p['d'] else '') + p['t']
    body = ''
    if p['cont']: body += '<p class="note">(تابع)</p>'
    if p['extra']: body += '<p class="lbl">وجه البطاقة: الكلمة</p>'
    body += f'<img src="parts/{p["img"]}" style="width:{p["w"]:.1f}mm">'
    if p['extra']: body += f'<p class="lbl">ظهر البطاقة: المعنى</p><img src="parts/{p["extra"][0]}" style="width:174mm">'
    if p['more']: body += '<p class="note">يتبع في الصفحة التالية…</p>'
    html.append(f'<section class="page"><div class="hd"><b>{title}</b><span>{crumb}</span></div><div class="body">{body}</div>'
                f'<div class="ft"><span>صفحة الكتيب {AR(p["n"])} من {AR(len(m))}</span><span>{AR(i + 2)}</span></div></section>')
html.append('</body></html>'); open(os.path.join(here, 'print.html'), 'w').write('\n'.join(html)); print('pages', len(pages))
