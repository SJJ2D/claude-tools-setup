# TCIT419: كتاب EPUB 3 «الطقس: مراحل دورة الماء» (المرحلة الثانية، قالب Word)
- `content.txt`: النص الكامل بعلامات (H1/H2/H3/N، `|` للجداول، `---PAGE---` لفاصل الصفحة).
- `build_docx.py`: يبني `TCIT419_WaterCycle_EPUB.docx` (هوامش ضيقة 1.27 سم، بلا رأس/تذييل، أنماط Word القياسية فقط مع RTL وخط Arial في تعريف النمط، فواصل صفحات حقيقية، جداول Table Grid بلا عرض أو ارتفاع ثابت، روابط نص عادي).
- إعادة البناء: `python3 build_docx.py content.txt TCIT419_WaterCycle_EPUB.docx`
