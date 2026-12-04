#!/bin/bash
# Build the booklet: concatenate parts, then print to PDF with Chromium.
cd "$(dirname "$0")"
mkdir -p build
cat src/*.html > build/booklet.html
node tools/render.js "$PWD/build/booklet.html" "$PWD/build/booklet.pdf" "${1:-}"
