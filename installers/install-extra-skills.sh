#!/bin/bash
# install-extra-skills.sh — مهارات إضافية (نوفمبر 2026) بعد فحص الكود. كل مصدر على commit مثبّت.
#   karpathy-guidelines (MIT)، ui-ux-pro-max (MIT)، humanizer (MIT: نسخة داخل المستودع كي لا تعتمد على مزامنة الحساب)، motion (MIT: motion.dev)، find-skills (MIT: vercel-labs)، وثلاث مهارات عربية: arabic-design وarabic-writing وarabic-rtl-fixer-ai-skill.
#   لم تُركّب: claude-mem (يلتقط كل ما يفعله الوكيل ويعمل كخدمة خلفية وتحليلات افتراضية)، GSD (يضيف hooks تغيّر سلوك كل جلسة)، career-ops (تُركّب عند الطلب).
set -uo pipefail
SKILLS="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills"; WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT; mkdir -p "$SKILLS"
FAIL=0; ok(){ echo "✓ $*"; }; bad(){ echo "✗ $*"; FAIL=1; }
fetch(){ git clone -q --filter=blob:none "https://github.com/$1" "$3" 2>/dev/null && git -C "$3" checkout -q "$2" 2>/dev/null; }
put(){ [ -f "$1/SKILL.md" ] && [ ! -e "$SKILLS/$(basename "$1")" ] && cp -R "$1" "$SKILLS/$(basename "$1")"; }
have(){ [ -e "$SKILLS/$1" ]; }

have karpathy-guidelines || { fetch multica-ai/andrej-karpathy-skills 2c606141936f1eeef17fa3043a72095b4765b9c2 "$WORK/k" && put "$WORK/k/skills/karpathy-guidelines"; }
have karpathy-guidelines && ok "karpathy-guidelines" || bad "karpathy-guidelines"

have ui-ux-pro-max || { fetch nextlevelbuilder/ui-ux-pro-max-skill 8db36338810d0942567b97ce439affd1619fcf31 "$WORK/u" && put "$WORK/u/.claude/skills/ui-ux-pro-max"; }
have ui-ux-pro-max && ok "ui-ux-pro-max (بحث محلي بسكربت بايثون؛ بياناته داخل المهارة)" || bad "ui-ux-pro-max"

have humanizer || { fetch blader/humanizer a32f24407364c74c812b43c15926d638bee1e072 "$WORK/h" && rm -rf "$WORK/h/.git" && mkdir -p "$WORK/hh" && cp -R "$WORK/h" "$WORK/hh/humanizer" && put "$WORK/hh/humanizer"; }
have humanizer && ok "humanizer" || bad "humanizer"

# motion.dev AI Kit (MIT): مهارة /motion (أفضل ممارسات الحركة، بحث الوثائق، توليد CSS springs) + خادم Motion MCP المجاني (بحث وثائق بلا حساب).
# خادم Motion+ (مدفوع/حساب) لا يُفعَّل. استعلامات البحث تذهب إلى mcp.motion.dev: لا تُرسل له أسراراً أو بيانات طلاب.
have motion || { fetch motiondivision/ai-kit 1e424943582cbbdb6e3f410687e39f96451447bb "$WORK/m" && put "$WORK/m/plugins/motion/skills/motion"; }
have motion && ok "motion (مهارة /motion من motion.dev)" || bad "motion"
if command -v claude >/dev/null 2>&1; then
  claude mcp list 2>/dev/null | grep -q '^motion:' || claude mcp add --transport http --scope user motion https://mcp.motion.dev >/dev/null 2>&1
  claude mcp list 2>/dev/null | grep -q '^motion:' && ok "Motion MCP (بحث وثائق مجاني)" || bad "Motion MCP"
fi

# find-skills (MIT، vercel-labs/skills): اكتشاف المهارات عبر skills.sh. نعدّل الخطوة 6: لا تثبيت تلقائي (-y) قبل مراجعة المحتوى وموافقة المستخدم.
if ! have find-skills; then
  if fetch vercel-labs/skills 57217cf86ba38148a57af9e90d14a4c049558330 "$WORK/f" && put "$WORK/f/skills/find-skills"; then
    python3 - "$SKILLS/find-skills/SKILL.md" <<'PYEOF'
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
i = s.index('### Step 6: Offer to Install'); j = s.index('## Common Skill Categories')
safe = """### Step 6: Offer to Install (local policy: review first, never auto-install)

Never run `npx skills add ... -y`. Before installing anything: (1) read the skill's SKILL.md and scripts from its GitHub repo and check for commands that download or run code, send data out, or edit settings/hooks; (2) check the skills.sh page for the security-audit results (Snyk, Socket, Gen Agent Trust Hub) and say so if any shows Warn; (3) tell the user what it does and its install count, and install only after they agree. The user's repo is the memory: after approval add the skill to `installers/install-extra-skills.sh` at a pinned commit rather than leaving a one-off install.
In this container run the CLI with `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`. Search queries go to skills.sh: never put secrets or student data in them.

"""
open(p, 'w', encoding='utf-8').write(s[:i] + safe + s[j:])
PYEOF
  fi
fi
have find-skills && ok "find-skills (مع سياسة: مراجعة قبل التثبيت)" || bad "find-skills"

# مهارات عربية (MIT، راجعتها: نصوص إرشادية فقط، وأدوات rtl-fixer سكربتات OOXML محلية بلا شبكة ولا subprocess)
have arabic-design || { fetch JamalMohafil/claude-skills 8e6fa73c274c65704134b663513ca7754e99e199 "$WORK/ad" && put "$WORK/ad/arabic-design"; }
have arabic-design && ok "arabic-design (عربي نظيف في HTML/CSS)" || bad "arabic-design"
have arabic-writing || { fetch ahmeddabak/claude-arabic-writing 7001831e49a510f499a22368966fd14fc271b493 "$WORK/aw" && put "$WORK/aw/skills/arabic-writing"; }
have arabic-writing && ok "arabic-writing (تدقيق وكتابة عربية سليمة)" || bad "arabic-writing"
if ! have arabic-rtl-fixer-ai-skill; then
  if fetch ibadwi/arabic-rtl-fixer-ai-skill 015b98f5434580ae439db5c30f1864b64085c872 "$WORK/rf"; then
    mkdir -p "$WORK/rfs/arabic-rtl-fixer-ai-skill" && for x in SKILL.md LICENSE THIRD_PARTY_LICENSE.md SECURITY.md references scripts; do cp -R "$WORK/rf/$x" "$WORK/rfs/arabic-rtl-fixer-ai-skill/"; done
    put "$WORK/rfs/arabic-rtl-fixer-ai-skill"
  fi
fi
have arabic-rtl-fixer-ai-skill && ok "arabic-rtl-fixer-ai-skill (RTL في Word/PowerPoint/PDF/ويب)" || bad "arabic-rtl-fixer-ai-skill"

# مبادئ ديزني الـ12 للحركة الإجرائية (vibe-motion/skills، ديسمبر 2026): نصوص إرشادية فقط، بلا سكربتات ولا شبكة. المستودع بلا ملف رخصة: للاستخدام الشخصي.
have disney-animation-rule-skill || { fetch vibe-motion/skills f558ec411484b7b20893dff0a1d4408dd386044c "$WORK/dn" && put "$WORK/dn/disney-animation-rule-skill"; }
have disney-animation-rule-skill && ok "disney-animation-rule-skill (مبادئ ديزني لأي حركة بالكود أو 3D)" || bad "disney-animation-rule-skill"

# مهارات Blender من el4cteo (MIT، 1.4.2، ديسمبر 2026). راجعتها: bpy محلي، subprocess فقط لتشغيل Blender، بلا شبكة ولا hooks.
# تحتاج Blender 5.2+: bash installers/on-demand.sh blender5 ثم BLENDER_EXE=~/tools/blender5/blender. نختار ما يخص الشخصيات والأنيميشن والرندر فقط.
EL=(blender-core blender-character-rigging blender-animation blender-facial-shapekeys blender-stylized-npr blender-lighting-lookdev blender-rendering blender-scene-setup blender-sculpting blender-hair-grooming blender-clothing blender-pbr-materials blender-workflow-recipes blender-asset-qa)
need_el=0; for s in "${EL[@]}"; do have "$s" || need_el=1; done
[ $need_el = 1 ] && fetch EL4CTEO/blender-skills 9e2c3aa216bafc7561287b1dcd3a40a09e69f508 "$WORK/el" && for s in "${EL[@]}"; do have "$s" || put "$WORK/el/skills/$s"; done
el_ok=1; for s in "${EL[@]}"; do have "$s" || el_ok=0; done
[ $el_ok = 1 ] && ok "blender-* من el4cteo (${#EL[@]} مهارة: rigging، animation، تعابير الوجه، toon، إضاءة، رندر...)" || bad "blender-* من el4cteo"
# ── مهارات تُنزَّل من مصدرها كل جلسة على commit مثبّت (ديسمبر 2026، راجعتها كلها: MIT) ──
# upd: إذا تغيّر الفرع الرئيسي في المصدر يطبع «تحديث متوفر» في سجل التركيب، فأراجع الفرق أمنياً ثم أرفع الرقم.
upd(){ local h; h=$(git ls-remote "https://github.com/$1" HEAD 2>/dev/null | cut -c1-40); [ -n "$h" ] && [ "$h" != "$2" ] && echo "↑ تحديث متوفر: $1 ($2 → $h) — راجع الفرق قبل رفع الرقم"; }
# vox-explainer-atlas (CK42BB): فيديو شرح بأسلوب Vox عبر Atlas Cloud (مدفوع، مفتاح ATLASCLOUD_API_KEY). نصوص فقط. يُعاد تسميتها لأن vox-explainer موجودة من مهارات الحرفة.
if ! have vox-explainer-atlas; then
  fetch CK42BB/vox-explainer-skill 7003225dc3ed1dee9e2ef8b91b05b82c04691aa9 "$WORK/vx" && mkdir -p "$WORK/vxs" && rm -rf "$WORK/vx/.git" && cp -R "$WORK/vx" "$WORK/vxs/vox-explainer-atlas" \
    && sed -i '0,/^name: vox-explainer$/s//name: vox-explainer-atlas/' "$WORK/vxs/vox-explainer-atlas/SKILL.md" && put "$WORK/vxs/vox-explainer-atlas"
fi
have vox-explainer-atlas && ok "vox-explainer-atlas (يحتاج مفتاح Atlas Cloud وموافقة على التكلفة)" || bad "vox-explainer-atlas"
upd CK42BB/vox-explainer-skill 7003225dc3ed1dee9e2ef8b91b05b82c04691aa9
# claude-drawing (cloveric): رسم بالكود بـ83 ستايلاً (numpy + Pillow فقط، بلا شبكة). نترك examples (156MB صور GIF).
if ! have claude-drawing; then
  if fetch cloveric/claude-drawing-skill 6af36dc717b63d6ddafb54d2eaa120cacd99ab4d "$WORK/cd"; then
    mkdir -p "$WORK/cds/claude-drawing" && for x in SKILL.md README.md LICENSE requirements.txt lib; do cp -R "$WORK/cd/$x" "$WORK/cds/claude-drawing/"; done
    sed -i '0,/^name: .*$/s//name: claude-drawing/' "$WORK/cds/claude-drawing/SKILL.md"; put "$WORK/cds/claude-drawing"
  fi
fi
have claude-drawing && ok "claude-drawing (رسم إجرائي بـ83 ستايلاً)" || bad "claude-drawing"
upd cloveric/claude-drawing-skill 6af36dc717b63d6ddafb54d2eaa120cacd99ab4d
# bang-motion (bangtutorial): موشن سينمائي بـHTML+GSAP(+Three.js)، explainer وopener وكارتون. السكربتات محلية (خادم على 127.0.0.1، puppeteer)؛ القوالب تجلب GSAP من CDN.
if ! have bang-motion; then
  fetch bangtutorial/bang-motion c1aa65e921c970d858705fcb4a53a8294d1a4131 "$WORK/bm" && rm -rf "$WORK/bm/.git" "$WORK/bm/.claude-plugin" && mkdir -p "$WORK/bms" && cp -R "$WORK/bm" "$WORK/bms/bang-motion" && put "$WORK/bms/bang-motion"
fi
have bang-motion && ok "bang-motion (موشن HTML+GSAP سينمائي، نصوصه بالإندونيسية)" || bad "bang-motion"
upd bangtutorial/bang-motion c1aa65e921c970d858705fcb4a53a8294d1a4131

exit $FAIL
