import sys, re, copy
from bs4 import BeautifulSoup
T='/tmp/claude-0/s/385337670850/scratchpad/bookexp/cells/book/content/OEBPS/text/'
IMG='/tmp/claude-0/s/385337670850/scratchpad/bookexp/cells/book/content/OEBPS/img/'
MED='/tmp/claude-0/s/385337670850/scratchpad/bookexp/cells/book/content/OEBPS/media/'
files=[f'{n}' for n in ['01_cover','02_assignment','03_lesson','04_objective','05_toc','06_guide','07_pretest','08_low','09_mid','10_high','11_goal','12_plan','13_refs']]
mode=sys.argv[1]  # full | text
out=['<html><head><meta charset="utf-8"></head><body dir="rtl">']
for i,n in enumerate(files):
    s=BeautifulSoup(open(T+n+'.xhtml',encoding='utf-8').read(),'html.parser')
    b=s.body
    for x in b.select('.nav'): x.decompose()
    # internal links -> text; drop navigation-only buttons
    for a in b.find_all('a'):
        h=a.get('href','')
        if 'btn' in (a.get('class') or []): a.decompose(); continue
        if not h.startswith('http') or mode=='text': a.unwrap()
    for x in b.select('.pill'):
        x.string=(x.get_text()+' :'); x.unwrap()
    if mode=='text':
        for x in b.select('img, .qr, .url, video, audio, .cap'): x.decompose()
        for x in b.select('.fig'): x.decompose()
    else:
        for img in b.find_all('img'):
            src=img['src'].replace('../img/',IMG); img['src']=src
            cls=' '.join(img.parent.get('class') or [])
            w='6.3in' if 'cover' in cls else '1.3in' if ('qr' in cls or 'qr_' in src) else '1in' if 'logo' in src else '5in'
            img['width']=w
        for x in b.select('.url'):
            u=x.get_text().strip(); x.clear(); a=s.new_tag('a',href=u); a.string=u; x.append(a)
        for v in b.find_all('video'):
            im=s.new_tag('img',src=v['poster'].replace('../media/',MED),width='5in'); v.replace_with(im)
        for au in b.find_all('audio'):
            p=s.new_tag('p'); p.string='(في الكتاب الإلكتروني: تسجيل صوتي للإرشادات، وهي مكتوبة أدناه.)'; au.replace_with(p)
    if n=='01_cover' and mode=='text':
        b.clear()
        for t,tag in [('الخلية النباتية والخلية الحيوانية','h1'),('درس رقمي تفاعلي وفق نظام التدريس الذكي (ITS)','p'),('العلوم: الصف السادس الابتدائي','p'),('تكنولوجيا التعليم الإبداعية TCIT419: المشروع النهائي','p')]:
            e=s.new_tag(tag); e.string=t; b.append(e)
    # drop empty paragraphs/divs
    for p in b.find_all(['p','div','li']):
        if not p.get_text(strip=True) and not p.find(['img','table']): p.decompose()
    if i: out.append('<p class="PB">PAGEBREAK</p>')
    out.append(''.join(str(c) for c in b.contents))
out.append('</body></html>')
html=''.join(out)
html=html.replace(' dir="ltr"','').replace('class="en"','data-custom-style="EN"')
open(sys.argv[2],'w',encoding='utf-8').write(html)
