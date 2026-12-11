#!/bin/bash
# بناء نسخة الوورد: تمريرتان لأرقام الفهرس، ثم إصلاح وتدقيق عربي، ثم PDF مرجعي
set -e
cd "$(dirname "$0")"; mkdir -p out
python3 build_docx.py out/draft.docx >/dev/null
/usr/bin/python3 lo_pass.py out/draft.docx out/draft.pdf out/tocnum.json 2>/dev/null
python3 build_docx.py out/draft.docx out/tocnum.json
S=~/.claude/skills/arabic-rtl-fixer-ai-skill/scripts/arabic_docx.py
python3 $S repair out/draft.docx out/final.docx --lang ar-SA --font "Simplified Arabic" --force >/dev/null
python3 $S audit out/final.docx --strict | tail -1
/usr/bin/python3 lo_pass.py out/final.docx out/final.pdf out/tocnum2.json 2>/dev/null
cmp -s <(python3 -c "import json;print(json.load(open('out/tocnum.json')))") <(python3 -c "import json;print(json.load(open('out/tocnum2.json')))") && echo "TOC stable" || echo "TOC CHANGED"
pdfinfo out/final.pdf | grep Pages
