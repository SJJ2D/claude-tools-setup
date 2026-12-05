# TCHL418 · المشروع 4 (الجزء الفردي): صحني الملوّن

الجانب الذي اختاره سجاد: التغذية الصحية. الفئة: الصف الثاني. التسليم: 8/12/2026.

- `plan_content.py` + `build_plan.py`: الخطة المحددة على قالب الكلية (docx ثم PDF عبر LibreOffice).
- `script.py`: نص العرض (14 شريحة، نحو 900 كلمة، 8–10 دقائق مع التفاعل).
- `deck/`: يبني `build_deck.py` عرض HTML متحركاً بمقاس 1920×1080، ثم يصوّره `shoot.js` إلى PNG، ثم يركّبها `build_pptx.js` في ملف PPTX مع ملاحظات المتحدث. الخطوط: Lalezar وAlmarai من Google Fonts وتوضع في `deck/fonts/`.
- `appx/`: ينتج `build_appx.py` ملحقات A4 (13 صفحة)، و`pdf.js` يحوّلها إلى PDF ويفحص التجاوز.
- `game/`: لعبة «صحّون» المنشورة على https://sjj2d.github.io/claude-tools-setup/nutrition-g2/
- المسارات داخل السكربتات تفترض المجلد `/home/user/work/tchl418` (تُنسخ الملفات إليه قبل التشغيل).
