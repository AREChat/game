#!/bin/bash
# 全16アトラクションを 2つずつ 通しで flow2.js にかける（出力: $OUT/flowout2/<id>.out ）
# 使い方: python3 -m http.server 8098 を リポジトリのルートで 起動してから  bash tools/autotest/runflow2.sh
export NODE_PATH=$(npm root -g):$(npm root -g)/@playwright/mcp/node_modules PLAYWRIGHT_BROWSERS_PATH=${PLAYWRIGHT_BROWSERS_PATH:-/opt/pw-browsers}
HERE=$(cd "$(dirname "$0")" && pwd); OUT=${OUT:-/tmp/autotest}; mkdir -p "$OUT/flowout2"
run(){ id=$1; max=$2; timeout 900 node "$HERE/flow2.js" $id $max > "$OUT/flowout2/$id.out" 2>&1; echo "$id done" >> "$OUT/flowout2/_summary.txt"; }
: > "$OUT/flowout2/_summary.txt"
for pair in "wheel 1600 sky 1900" "drop 1900 mine 1600" "ghost 1200 splash 1500" "safari 1200 yarisugi 1500" "aigaku 2200 ship 1000" "cosmo 1200 worldjet 1500" "sweets 1200 aurora 1200" "loop 900 cheese 2000"; do
  set -- $pair
  run $1 $2 &
  run $3 $4 &
  wait
done
echo ALLDONE >> "$OUT/flowout2/_summary.txt"
