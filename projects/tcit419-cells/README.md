# TCIT419: الدرس الرقمي «الخلية النباتية والخلية الحيوانية» (ديسمبر 2026)

كتاب إلكتروني epub3 وفق نظام التدريس الذكي (ITS): اختبار تشخيصي، ثلاثة مسارات، واجهة هدف بالواقع المعزز، وخطة درس بقالب الكلية.

- **المواقع المنشورة** على فرع `gh-pages` في مجلد `cells/` (المصدر الكامل للصفحات والنماذج هناك):
  https://sjj2d.github.io/claude-tools-setup/cells/test/ (ثم low/ و mid/ و high/ و ar/، ولكل منها quiz.html)
- `spec.md`: المواصفات بعد المراجعة (الهدف، المهارات، الأسئلة العشرون، المسارات).
- `plan_content.py`: نص خطة الدرس (يُستعمل في Word وفي الكتاب). `build_plan.py` يبني ملف Word، و`build_epub.py` يبني الكتاب.
- `questions.json`: أسئلة الاختبار التشخيصي بترتيبها (الإجابة الصحيحة أول بديل). `Google_Forms_Diagnostic_Test.gs` نسخة احتياطية بمفتاح متوازن.
- `build3d/`: توليد نماذج GLB بـ three.js في Node (`npm install` ثم `node build.mjs`، و`build_special.mjs` كان للخلية العصبية وخلية الدم الحمراء في العارض القديم، ولم يعد مستعملًا).
- `media/`: سرد الإرشادات بالفصحى (`guide_narration.mp3`، Chatterbox V2 محليًا، تشكيل كامل مع وقف، CER 2.9%) وسكربتاته، وسكربت فيديو دوران الخليتين (`render.js` + `turntable.html`؛ الفيديو نفسه يُعاد رندره، وهو داخل الكتاب).
- `qa/`: اختبارات مدقق جدول المقارنة في واجهة الهدف (`judge.test.js`، `mine.test.js`) واختبار الاختبار التشخيصي.
- ترتيب أسئلة الاختبار: تذكر 1–7، فهم 8–14، تطبيق 15–20 (`questions_order.json`).

## الواقع المعزز: هوب واحد لكل قسم (CellHub، ديسمبر 2026)
- المحرك المشترك على gh-pages: `cells/assets/arhub.js` و`arhub.css` (`window.CellHub.create`). مسرح three.js واحد على الشاشة وفي الواقع المعزز داخل الصفحة نفسها: WebXR (hit-test + dom-overlay) في أندرويد، ومحرك 8th Wall المفتوح في الآيفون، وملف USDZ لعارض أبل احتياطًا. يعمل مع three r128 (واجهة الهدف) ومع three r158 داخل A-Frame 1.5 (المتحف).
- **واجهة الهدف** `cells/ar/`: الخليتان معًا في مشهد واحد بأرقام الأجزاء، وزر واحد (ضع الخليتين على مكتبي). `ar/models/cells_hub.usdz`.
- **المتحف** `cells/high/`: زر (مكتبي) يفتح متحفًا مصغّرًا فيه خلاياه الست فقط على منصات في دائرة؛ بطاقة الخلية فيه هي بطاقة الدليل وتسجّله مرة واحدة (مجموع النقاط يبقى 150). روابط مباشرة: `#ar` و`#ar-<id>`. `high/models/museum_hub.usdz`.
- إعادة ملفات USDZ: `ql/buildql.js` (يصدّر المشهد من الصفحة بـ`hubql.js` ثم `USDZExporter` من three 0.158 في `ql/export.html`)، والمعاينة `ql/preview.js`. لا بد من `scene.updateMatrixWorld(true)` قبل التصدير، وإلا تتكدس الأجزاء في نقطة واحدة.
- الاختبارات `qa/hub/`: محاكاة WebXR (`mockwebxr.js`) و8th Wall (`mockxr8.js`)، و`goal_ar.js` و`mus_ar.js` للمسارين، و`goal1.js` و`mus1.js` للشاشة. التشغيل: `NODE_PATH=$(npm root -g) node qa/hub/<ملف>` مع خادم 8820 في `pages`.
- دروس: في three r128 يُضبط `setAnimationLoop` قبل `xr.setSession` وتُهمل الاستدعاءات بلا XRFrame؛ ووقت إطار الرسم قد يسبق لحظة البناء فيُقص الزمن عند الصفر.

## الكتاب
- `python3 build_epub.py` نسخة التسليم، و`python3 build_epub.py --public` نسخة القارئ المنشور (بلا الرقم الجامعي وبلا صور كتاب الوزارة) وهي التي تُفك في `gh-pages:cells/book/content`.
- الفحص: EPUBCheck 5.4.0 (0 أخطاء) وDAISY Ace (`ace-puppeteer`، النتيجة pass): بيانات الإتاحة في OPF، وتدرج العناوين، و`role="doc-toc"`.

## الاستعادة
```bash
W=/home/user/work/tcit419 && mkdir -p $W && cp -r projects/tcit419-cells/* $W/
git clone -b gh-pages --depth 1 https://github.com/SJJ2D/claude-tools-setup $W/pages && mkdir -p $W/site && cp -r $W/pages/cells $W/site/
```
- صور الكتاب المدرسي (`epub_src/img/book_21.jpg` و`book_23` و`book_24`) لا تُحفظ هنا لحقوق الوزارة: تُستخرج من صفحات 21 و23 و24 في ملف الكتاب.
- لقطات المسارات (`shot_*.jpg`) والغلاف (`cover/cover.html` → `cover.jpg`) تُعاد بالرندر.
- التحقق: `java -jar epubcheck.jar out/*.epub` (epubcheck 5.4.0) ثم Ace.

## نسخ Word من الكتاب
`python3 epub2docx.py full` (الكتاب كاملًا بالصور والروابط) و`python3 epub2docx.py text` (النص فقط بلا صور ولا روابط). يقرأ من `epub_src` بعد `build_epub.py`.
