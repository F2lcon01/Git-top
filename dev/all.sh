#!/bin/sh
# كل الفحوص بالتوازي. sh dev/all.sh
cd "$(dirname "$0")/.." || exit 1; node dev/build.mjs || exit 1; D=$(mktemp -d); f=0
node --test dev/test/*.test.mjs > "$D/unit" 2>&1 & 
for s in sizes axe first,back,follow,carry,detail wide,search,cats,stale,evil,offline nodata,fresh,drift,theme,install,smooth; do node dev/check.mjs --only=$s > "$D/$s" 2>&1 & done; wait
grep -E '^not ok|^# (pass|fail)' "$D/unit"; for x in "$D"/*; do [ "$x" = "$D/unit" ] || grep -v 'ث$' "$x"; done; grep -q '^# fail 0' "$D/unit" && ! grep -lq '^فشل' "$D"/*
