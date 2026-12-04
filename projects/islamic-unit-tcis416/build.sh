#!/bin/bash
# Build the booklet: concatenate parts, then print to PDF with Chromium.
# بيانات الغلاف الشخصية في private/cover.txt (مستثنى من git): NAME= / ID= / SUPERVISOR=
cd "$(dirname "$0")"
mkdir -p build
cat src/*.html > build/booklet.html
python3 - <<'PY'
import os
p='build/booklet.html'; s=open(p,encoding='utf-8').read()
v={'NAME':'……………………','ID':'……………………','SUPERVISOR':'……………………'}
if os.path.exists('private/cover.txt'):
    for l in open('private/cover.txt',encoding='utf-8'):
        if '=' in l: k,x=l.rstrip('\n').split('=',1); v[k.strip()]=x.strip()
for k,x in v.items(): s=s.replace('{{'+k+'}}',x)
open(p,'w',encoding='utf-8').write(s)
PY
node tools/render.js "$PWD/build/booklet.html" "$PWD/build/booklet.pdf" "${1:-}"
