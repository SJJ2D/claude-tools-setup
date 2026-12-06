# أغنية تريقة بأسلوب «AI is not Creative» (ديسمبر 2026)
- الأغنية: ACE-Step 1.5 محلياً مجاناً (`on-demand.sh acestep`)، turbo بلا LM، bfloat16 على CPU (`ACESTEP_CPU_BF16=1`)، مرجع ستايل = موسيقى الفيديو الأصلي (reference_audio بصيغة WAV؛ m4a يفشل). 38 ث في ~2.5 دقيقة.
- **اختيار اللقطة:** ولّد 4 بذور وقِس تغطية الكلمات بـfaster-whisper؛ البذرة الأولى أسقطت سطرين، البذرة 7 غطّت كل الأسطر (`song_take7.flac`). توقيت الكلمات بمطابقة difflib بين نص الأغنية وكلمات whisper (`words7.json`).
- الفيديو مبني من الصفر (`index.html` + `timing.js`، `node r.js normal 0 1139 fr`): 6 مشاهد بنفس ترتيب الأصل (شبكة+قفل على اللحية، كنتور+SERVANT/BOSS+تاج، تيرمنال «Barber please» + ERROR 404 FACE NOT FOUND، ومضة+MY+ضباب النظارة، نفق صور السقف، وجوه شبحية+عيون زرقاء). يحتاج A.png وB.png (صور شخصية، لا تُرفع) وroof*.jpg مقصوصة من السيلفي.
- المؤثرات من ClashiVFX على كل حدث (قفل، swoosh، glitch، Title Hit، صندوق كاش للـBOSS، كيبورد، خطأ، فلاش+بوم، zoom، swell، تشغيل للعيون).
