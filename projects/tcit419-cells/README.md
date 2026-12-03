# TCIT419: الدرس الرقمي «الخلية النباتية والخلية الحيوانية» (ديسمبر 2026)

كتاب إلكتروني epub3 وفق نظام التدريس الذكي (ITS): اختبار تشخيصي، ثلاثة مسارات، واجهة هدف بالواقع المعزز، وخطة درس بقالب الكلية.

- **المواقع المنشورة** على فرع `gh-pages` في مجلد `cells/` (المصدر الكامل للصفحات ونماذج GLB هناك):
  https://sjj2d.github.io/claude-tools-setup/cells/test/ (ثم low/ و mid/ و high/ و ar/، ولكل منها quiz.html)
- `spec.md`: المواصفات بعد المراجعة (الهدف، المهارات، الأسئلة العشرون، المسارات).
- `plan_content.py`: نص خطة الدرس (يُستعمل في Word وفي الكتاب). `build_plan.py` يبني ملف Word، و`build_epub.py` يبني الكتاب.
- `questions.json`: أسئلة الاختبار التشخيصي بترتيبها (الإجابة الصحيحة أول بديل). `Google_Forms_Diagnostic_Test.gs` نسخة احتياطية بمفتاح متوازن.
- `build3d/`: توليد نماذج GLB بـ three.js في Node (`npm install` ثم `node build.mjs`، و`build_special.mjs` للخلية العصبية وخلية الدم الحمراء).
- `media/`: سرد الإرشادات بالفصحى (`guide_narration.mp3`، Chatterbox V2 محليًا، تشكيل كامل مع وقف، CER 2.9%) وسكربتاته، وسكربت فيديو دوران الخليتين (`render.js` + `turntable.html`؛ الفيديو نفسه يُعاد رندره، وهو داخل الكتاب).
- `qa/`: اختبارات مدقق جدول المقارنة في واجهة الهدف (`judge.test.js`، `mine.test.js`) واختبار الاختبار التشخيصي.
- ترتيب أسئلة الاختبار: تذكر 1–7، فهم 8–14، تطبيق 15–20 (`questions_order.json`).

## الاستعادة
```bash
W=/home/user/work/tcit419 && mkdir -p $W && cp -r projects/tcit419-cells/* $W/
git clone -b gh-pages --depth 1 https://github.com/SJJ2D/claude-tools-setup $W/pages && mkdir -p $W/site && cp -r $W/pages/cells $W/site/
```
- صور الكتاب المدرسي (`epub_src/img/book_21.jpg` و`book_23` و`book_24`) لا تُحفظ هنا لحقوق الوزارة: تُستخرج من صفحات 21 و23 و24 في ملف الكتاب.
- لقطات المسارات (`shot_*.jpg`) والغلاف (`cover/cover.html` → `cover.jpg`) تُعاد بالرندر.
- التحقق: `java -jar epubcheck.jar out/*.epub` (epubcheck 5.1.0).
