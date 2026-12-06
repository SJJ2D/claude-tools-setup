# ريل HUD بالصورتين (ديسمبر 2026)
الأساس فيديو المستخدم كما هو (الموسيقى نفسها) مكبّر 1080×1920، وفوقه طبقتان من `index.html`:
`node r.js normal 0 1143 fr` و`node r.js ghost 966 1143 gh` (تحتاج A.png وB.png مقصوصة بـrembg بجانب الملف، ولا تُرفع لأنها صور شخصية).
الدمج: ghost بـblend screen في gbrp ثم overlay، والمؤثرات من ClashiVFX (التوقيتات في الشرح بـ`skills/motion-craft/references/hud-lyric-photo-insert.md`).
الفيديو لم يُرفع لفرع videos لأنه فيه وجه شخص ثانٍ والمستودع عام.
