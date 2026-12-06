#!/usr/bin/env bash
# مكتبة ClashiVFX (1250 مؤثراً WAV في 3 حزم: Cinematic 450، Viral Reels & Shorts 450، Lollipop 350) — من المستخدم، ديسمبر 2026.
# الرخصة: استخدام تجاري في أي فيديو بلا ذكر للمصدر، لكن **ممنوع مشاركة الملفات أو رفعها** (Drive/مواقع/مستودعات).
# لذلك لا تُرفع على هذا المستودع العام أبداً. نسخة FLAC بلا فقدان في مستودعه **الخاص** SJJ2D/sfx-library (624MB).
#   المصدر الأول: المستودع الخاص (أضفه للجلسة أولاً: add_repo SJJ2D/sfx-library)؛ البديل: مجلد Drive الأصلي (WAV).
#   bash tools/clashivfx.sh get                 → تنزيل وفك الحزم الثلاث (~1.4GB، دقيقة تقريباً)
#   bash tools/clashivfx.sh search riser hit    → بحث في الفهرس (الاسم/الفئة/الحزمة) ويطبع المسار الكامل والمدة
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"; DST="$HOME/tools/sfx/clashivfx"; CA="$HOME/tools/ca-all.pem"; [ -f "$CA" ] || CA=/root/.ccr/ca-bundle.crt
IDS="1LxaUPsSncRianISpx_CmBgVBcPsi8H4r 1b-jlwql_0TD6tF2VUZnJ9fDjLcMLxlcy 1gHgXuX4vldZPOxrEY8ZE8-8WN1ejfxzS"  # Cinematic، Lollipop، Viral (مجلد Drive: 1NMGZkR8ZFGKxyk4vobFtwTcUFiQNdIc6)
case "${1:-}" in
  get)
    n=$(find "$DST" \( -name '*.wav' -o -name '*.flac' \) 2>/dev/null | wc -l); [ "$n" -ge 1250 ] && { echo "✓ موجودة: $DST ($n)"; exit 0; }
    mkdir -p "$DST"; T=$(mktemp -d)
    if git clone -q --depth 1 https://github.com/SJJ2D/sfx-library "$T/lib" 2>/dev/null && [ -d "$T/lib/clashivfx" ]; then
      cp -R "$T/lib/clashivfx/." "$DST/"; echo "✓ من المستودع الخاص SJJ2D/sfx-library (FLAC)"
    else
      echo "… المستودع الخاص غير متاح لهذه الجلسة (أضفه بـadd_repo)، أنزّل من Drive"
      for id in $IDS; do curl -fsSL --cacert "$CA" -o "$T/$id.zip" "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t" & done; wait
      for z in "$T"/*.zip; do unzip -q -o "$z" -d "$DST" || echo "✗ فشل فك $z (قد يكون الرابط تغيّر)"; done
    fi; rm -rf "$T"
    echo "✓ $(find "$DST" \( -name '*.wav' -o -name '*.flac' \) | wc -l) مؤثر في $DST";;
  search) shift; python3 - "$HERE/clashivfx_index.json" "$DST" "$@" <<'PY'
import json, sys
I = json.load(open(sys.argv[1])); dst = sys.argv[2]; w = [x.lower() for x in sys.argv[3:]]
hits = [x for x in I if all(k in (x['pack'] + ' ' + x['cat'] + ' ' + x['name']).lower() for k in w)]
import os
for x in hits[:40]:
    p = f"{dst}/{x['path']}"; f = p[:-4] + '.flac'
    print(f"{x['dur']:5.2f}s  {x['pack']:<20} {x['cat']:<26} {f if os.path.exists(f) else p}")
print(f"({len(hits)} نتيجة)")
PY
  ;;
  *) sed -n 2,7p "$0";;
esac
