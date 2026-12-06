# ريل الغرفة «Leonida» (ديسمبر 2026)
من حزمة room-buildup-kit: طين Workbench (فريم 1–150) ثم قطع على 5.0 ث إلى Cycles (151–318)، 1080×1920، 30 fps.
- الأصول (صور، خطوط، Poly Haven) ليست هنا: أعِد فك الحزمة ثم انسخ `scene/` و`run_all.sh` فوقها.
- الرندر: `bash run_all.sh` (Cycles CPU ~25 ث/فريم بنسبة 50% و20 عينة).
- التجميع: ffmpeg بتكبير lanczos + noise=4 + vignette، crf 20.
- الفيديو: فرع `videos` → `room-reel-leonida/room_reel_9x16.mp4` (بلا صوت؛ صوت إعلان GTA 6 يضيفه المستخدم بنفسه أو في إنستغرام، والذروة على 5.0 ث).
