#!/usr/bin/env bash
# 빠른 점검: JSON 형식 · 자바스크립트 문법 · 표기 규칙
set -e
cd "$(dirname "$0")/.."
for f in public/data/*.json; do python3 -m json.tool "$f" >/dev/null || { echo "JSON 오류: $f"; exit 1; }; done
for f in public/assets/js/*.js; do node --check "$f"; done
for f in functions/_lib/*.js functions/api/*.js tools/*.mjs; do node --input-type=module --check < "$f"; done
python3 tools/check-wording.py
echo "verify OK"
