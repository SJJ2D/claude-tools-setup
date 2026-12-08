#!/usr/bin/env bash
# مكتبة ClashiVFX من المستخدم (ديسمبر 2026)، حزمتان مختلفتان (لا يوجد صوت مكرر بينهما، فُحص ببصمة الصوت):
#   1) clashivfx      : 1250 مؤثراً في 3 حزم: Cinematic 450، Viral Reels & Shorts 450، Lollipop 350 (624MB FLAC)
#   2) clashivfx-5000 : «+5000 SFX Ultimate Pack» الإسباني، 5047 مؤثراً في 89 فئة (سينمائي، انتقالات، واجهات،
#                       نصوص، رقمي، نجاح/خطأ، خيال علمي، سحر، كرتون، رعب، فلوس) (2GB FLAC). الفهرس يترجم الفئات للإنجليزية.
# الرخصة: استخدام تجاري في أي فيديو بلا ذكر للمصدر، لكن **ممنوع مشاركة الملفات أو رفعها** وممنوع تدريب AI عليها.
# لذلك لا تُرفع على هذا المستودع العام أبداً. FLAC بلا فقدان في مستودعه **الخاص** SJJ2D/sfx-library.
#   المصدر الأول: المستودع الخاص (Claude يضيفه للجلسة بنفسه: add_repo SJJ2D/sfx-library)؛ البديل: Drive الأصلي (WAV).
#   bash tools/clashivfx.sh get                 → تنزيل الحزمتين (يكفي مرة لكل جلسة)
#   3) Ihsan Free SFX Pack: 68 مؤثراً CC0 (ملك عام، من Freesound) داخل المستودع نفسه في assets/sfx/ihsan-free-pack (لا يحتاج get).
#   bash tools/clashivfx.sh search riser hit    → بحث في الفهارس الثلاثة (الحزمة/الفئة/الاسم، والفئة الإسبانية) ويطبع المسار والمدة
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$HOME/tools/sfx"; CA="$HOME/tools/ca-all.pem"; [ -f "$CA" ] || CA=/root/.ccr/ca-bundle.crt
IDS="1LxaUPsSncRianISpx_CmBgVBcPsi8H4r 1b-jlwql_0TD6tF2VUZnJ9fDjLcMLxlcy 1gHgXuX4vldZPOxrEY8ZE8-8WN1ejfxzS"  # الحزمة 1 (مجلد Drive: 1NMGZkR8ZFGKxyk4vobFtwTcUFiQNdIc6)
ID5000="1Z3WPtBQ0fD568JMverLzJ1pmTHo42S75"  # الحزمة 2 zip 4.1GB (مجلد Drive: 1OCbKQiFOCIE2g9j6hMBRHyOklDrwelUd)
cnt(){ find "$1" \( -name '*.wav' -o -name '*.flac' \) 2>/dev/null | wc -l; }
case "${1:-}" in
  get)
    [ "$(cnt "$ROOT/clashivfx")" -ge 1250 ] && [ "$(cnt "$ROOT/clashivfx-5000")" -ge 5047 ] && { echo "✓ موجودة في $ROOT"; exit 0; }
    mkdir -p "$ROOT/clashivfx" "$ROOT/clashivfx-5000"; T=$(mktemp -d)
    if git clone -q --depth 1 https://github.com/SJJ2D/sfx-library "$T/lib" 2>/dev/null && [ -d "$T/lib/clashivfx" ]; then
      cp -R "$T/lib/clashivfx/." "$ROOT/clashivfx/"; [ -d "$T/lib/clashivfx-5000" ] && cp -R "$T/lib/clashivfx-5000/." "$ROOT/clashivfx-5000/"
      echo "✓ من المستودع الخاص SJJ2D/sfx-library (FLAC)"
    else
      echo "… المستودع الخاص غير متاح لهذه الجلسة (أضفه بـadd_repo)، أنزّل من Drive"
      for id in $IDS; do curl -fsSL --cacert "$CA" -o "$T/$id.zip" "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t" & done; wait
      for z in "$T"/*.zip; do unzip -q -o "$z" -d "$ROOT/clashivfx" || echo "✗ فشل فك $z"; done; rm -f "$T"/*.zip
      curl -fsSL --cacert "$CA" -o "$T/u.zip" "https://drive.usercontent.google.com/download?id=$ID5000&export=download&confirm=t" && \
      python3 -I - "$T/u.zip" "$ROOT/clashivfx-5000" <<'PY' || echo "✗ فشل تنزيل/فك الحزمة 2"
import zipfile, os, sys, shutil
z = zipfile.ZipFile(sys.argv[1]); out = sys.argv[2]
for i in z.infolist():
    if i.is_dir(): continue
    n = i.filename
    if not i.flag_bits & 0x800:
        try: n = n.encode('cp437').decode('utf-8')
        except Exception: pass
    n = n.split('/', 1)[-1]; p = os.path.normpath(os.path.join(out, n))
    if not p.startswith(out): continue
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with z.open(i) as s, open(p, 'wb') as d: shutil.copyfileobj(s, d)
PY
    fi; rm -rf "$T"
    echo "✓ $(cnt "$ROOT/clashivfx") + $(cnt "$ROOT/clashivfx-5000") مؤثر في $ROOT";;
  search) shift; python3 - "$HERE" "$ROOT" "$@" <<'PY'
import json, sys, os
here, root = sys.argv[1], sys.argv[2]; w = [x.lower() for x in sys.argv[3:]]
I = [(x, 'clashivfx') for x in json.load(open(f'{here}/clashivfx_index.json'))] + \
    [(x, 'clashivfx-5000') for x in json.load(open(f'{here}/clashivfx5000_index.json'))] + \
    [(x, '@repo') for x in json.load(open(f'{here}/ihsan_sfx_index.json'))]
hits = [(x, d) for x, d in I if all(k in ' '.join([x['pack'], x['cat'], x.get('es', ''), x['name']]).lower() for k in w)]
for x, d in hits[:40]:
    p = f"{os.path.dirname(here)}/{x['path']}" if d == '@repo' else f"{root}/{d}/{x['path']}"; alt = p[:-5] + '.wav' if p.endswith('.flac') else p[:-4] + '.flac'
    print(f"{x['dur']:5.2f}s  {x['pack']:<20} {x['cat']:<30} {p if os.path.exists(p) or not os.path.exists(alt) else alt}")
print(f"({len(hits)} نتيجة)")
PY
  ;;
  *) sed -n 2,10p "$0";;
esac
