# حقيبة «أنا المسلم الصغير» — TCIS 416

حقيبة تعليمية (الصف الثاني، الفصل الثاني): أركان الإسلام، خطوات الصلاة، آداب المسجد، الإحسان إلى الجيران.

- المصدر: `src/*.html` (تُدمج بالترتيب). الرسوم كلها SVG مرسومة بالكود؛ لا توجد صور من كتاب الوزارة.
- البناء: `./build.sh [مجلد_لقطات]` ← `build/booklet.pdf` مع فحص تجاوز المحتوى لحدود الصفحة.
- رموز QR في أوراق العمل أماكن محجوزة (`data-qr`) حتى تُجهَّز الروابط.

## الألعاب الرقمية
- `games/template.html` + `games/data-lN.js` ← `python3 games/build.py` ← `games/out/lN/index.html`.
- منشورة كصفحات claude.ai (تحتاج مشاركة عامة من صاحبها حتى تفتح للتلاميذ):
  l1 https://claude.ai/artifact/7WaxLPtHHk4juMsBixYdxv · l2 https://claude.ai/artifact/Ny9t3emhNDichVHBTA7tiL ·
  l3 https://claude.ai/artifact/Rew2kKGRCYW4eH6D51V6xu · l4 https://claude.ai/artifact/X4kG9BnQxwLF4wT1utfMkk
- slugs: l1 34b85382-953d-4c1b-8dfc-0fc66392ad23 · l2 b1e70918-d065-41e2-9c51-0a0bc7e392c9 · l3 c7a72502-b6a5-4111-b56e-08ae2ed016be · l4 f3780d3a-ffff-4b2e-b999-e7346ecc3659
- رموز QR في أوراق العمل مولّدة بـ`qrcode` ومتحقق منها بفك الترميز من الـPDF.

## الكتيب الرقمي التفاعلي (ebook/)
- المصدر: `ebook/index.src.html` + `content.js` + `app.js` + `three3d.js`؛ البناء: `python3 ebook/build.py` (يدرج رموز SVG من `src/01-defs.html`).
- `ebook/img/` قصاصات من كتاب الطالب: لا تُرفع على GitHub (مستثناة). تُستعاد بالقص من صور الصفحات (الإحداثيات في سجل الجلسة).
- منشور كـartifact: https://claude.ai/artifact/Wqzx3ow8TJD1hWZX6WUt76 (slug f1b06f3b-ed93-4c0a-b249-06f68ee8b135).
- الاختبار محلياً: cdnjs محجوب في الحاوية، فاستخدم three@0.128.0 وsortablejs@1.15.2 من npm مع page.route في Playwright.
