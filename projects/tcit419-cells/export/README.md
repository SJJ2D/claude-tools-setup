# تصدير الكتاب: Word وEPUB (ديسمبر 2026)
- المصدر: `git archive origin/gh-pages cells/book/content | tar x`.
- EPUB: ضغط `cells/book/content` مع `mimetype` أولاً بلا ضغط (STORED). epubcheck 5.1.0: لا أخطاء.
- Word: `prep.py full|text out.html` ← `pandoc -f html -t docx` ← `fix.py` (RTL، جداول، فواصل صفحات) ← `arabic_docx.py repair --lang ar-SA --font Arial` ← `colors.py` (ألوان العناوين).
  - full: كل الصور ورموز QR والروابط الخارجية، الفيديو بصورة غلافه.
  - text: النص فقط بلا صور ولا روابط ولا أزرار تنقل.
- المسارات داخل السكربتات مطلقة على scratchpad: عدّلها قبل التشغيل.
- ملاحظة: claude.ai يحقن سكربتاً في كل ملف .html، فصفحات epub داخل الـartifact سُمّيت .xml.
