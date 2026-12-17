# الموصلات والعوازل: عرض التلاميذ (مايكرو تيتشنق، الصف الثالث)

عرض PowerPoint من 57 سلايد موجّه للتلاميذ لا للدكتور، مبني بالكود (python-pptx + محرك حركات OOXML خاص):
- حركات دخول وتأكيد وخروج ومسارات، ومؤثرات صوتية CC0 مع الحركات، وانتقالات p14 وMorph.
- مشغّلات تفاعلية بالنقر: المختبر الافتراضي، Plickers، البالونات، المؤقتات.
- ملاحظات المعلم بالفصحى في كل سلايد.
- لا أسماء لأعضاء المجموعة في السلايدات ولا في الملاحظات، وملف الخطة (docx) لا يُحفظ هنا.

| الملف | المحتوى |
|---|---|
| `build/sec1.py` | 1–12: التهيئة (الرسالة، فكّر–زاوج–شارك، المشكلة، الأدوار، القوانين، السلامة، المعايير) |
| `build/sec2.py` | 13–34: الاستقصاء، المختبر الافتراضي، إشارات العدّ والأعمدة، الاستنتاج، المفاهيم، Plickers، أسئلة التحدّي |
| `build/sec3.py` | 35–57: المفتاح، بطاقة المهمة، العصف الذهني، الساعة (أنا/نحن/أنت)، فعل الأمر، الاعتدال، الألوان، الاختبار والعرض، التقويم، الختام |
| `build/anim.py` | محرك الحركات والمشغّلات والأصوات والانتقالات |
| `build/kit.py`، `build/common.py` | أدوات السلايد: نص RTL، بطاقات، مجموعات، مؤقت، ساعة، بلاطات المواد |
| `build/slides.py` | البناء (جولتان)، و`--static` لنسخة PDF تعرض الحالة النهائية بلا حركة |
| `build/shrink.py` | ضغط صور العرض بـpngquant (من 41MB إلى 8MB تقريبًا بلا فرق ظاهر) |

## الاستعادة والبناء
```bash
P=/home/user/work/micro && mkdir -p $P && cp -r projects/micro-teaching-electricity/. $P/ && cd $P
for f in assets/snd/*.flac; do ffmpeg -loglevel error -i "$f" "${f%.flac}.wav"; done
mkdir -p assets/png/fl qa && export NODE_PATH=$(npm root -g)
for j in fl fl2 art art2 mascot; do node build/render.js build/jobs_$j.json; done
python3 build/prep_lab.py
python3 build/slides.py qa/deck.pptx
python3 build/slides.py qa/static.pptx --static
apt-get install -y pngquant && python3 build/shrink.py qa/deck.pptx final.pptx
```
- خط العناوين Baloo Bhaijaan 2 يركّبه المستودع في `~/.local/share/fonts/arabic`، والنص Tahoma (موجود في Office).
- `assets/svg` رسوم خاصة (مولّدة من دوال `art_scenes.py` و`art_mascot.py`)، و`assets/fluent` رموز Fluent Emoji (MIT، Microsoft، الـcommit مثبّت في `fetch_fluent.py`).
- الأصوات CC0 (المصادر في `assets/snd/CREDITS.txt`)، محفوظة FLAC وتُحوَّل WAV قبل البناء لأن PowerPoint يحتاج WAV.

## دروس
- LibreOffice يعرض كل شكل في حالته النهائية (حتى ما يخرج بحركة) ويستبدل Tahoma بخط أعرض؛ افحص بنسخة `--static`، ولا تعتمد على مقاسات النص فيه بدقة.
- Morph يطابق الأشكال بأسماء تبدأ بـ`!!`، والمجموعات تتحوّل مع دورانها. المشغّل على مجموعة يعمل بالنقر على أي جزء منها.
- `zipfile.writestr(zinfo)` يعدّل ZipInfo نفسه؛ عند إعادة كتابة pptx أنشئ ZipInfo جديدًا لكل ملف.
- Morph والمشغّلات تحتاج PowerPoint 2019 أو 365؛ Google Slides وKeynote تُسقط الحركات.

## التأمل البعدي الفردي (سجاد: جزئية المواطنة، الاعتدال)
`reflection/text.txt` النص، و`reflection/build.py` يبني الغلاف والتأمل وصورة معايير التأمل (صورة الروبرك تُقص من ملف التكليف ص 8–9، لا تُحفظ هنا): `python3 build.py out.docx text.txt rubric.png` ثم تحويل PDF. Arial 13، هوامش عادية، صفحة واحدة للتأمل.
