#!/usr/bin/env bash
# Dựng zca-js đúng commit mốc của AutoZalo (không cài từ npm): ra <thư mục>/dist cho các script đối chiếu.
# Dùng: ./dung_zca.sh /tmp/zca   rồi   ZCA_DIST=/tmp/zca/dist node sinh_vector.mjs
set -euo pipefail
MOC=7d514b9c1b761521d5763a391858efe64b291430
DICH="${1:?thiếu thư mục đích}"
if [ ! -d "$DICH/.git" ]; then
  git clone https://github.com/RFS-ADRENO/zca-js "$DICH"
fi
git -C "$DICH" fetch --quiet origin "$MOC" 2>/dev/null || true
git -C "$DICH" checkout --quiet "$MOC"
[ "$(git -C "$DICH" rev-parse HEAD)" = "$MOC" ] || { echo "không checkout được $MOC" >&2; exit 1; }
cd "$DICH"
npm ci --ignore-scripts --no-audit --no-fund
npx tsc
test -f dist/utils.js
echo "zca-js $MOC -> $DICH/dist"
