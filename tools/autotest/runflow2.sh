#!/bin/bash
# 全20アトラクションを 2つずつ 通しで flow2.js にかける（出力: $OUT/flowout2/<id>.out ）
# 使い方: python3 -m http.server 8098 を リポジトリのルートで 起動してから  bash tools/autotest/runflow2.sh
export NODE_PATH=$(npm root -g):$(npm root -g)/@playwright/mcp/node_modules PLAYWRIGHT_BROWSERS_PATH=${PLAYWRIGHT_BROWSERS_PATH:-/opt/pw-browsers}
HERE=$(cd "$(dirname "$0")" && pwd); OUT=${OUT:-/tmp/autotest}; mkdir -p "$OUT/flowout2"
run(){ id=$1; max=$2; timeout 900 node "$HERE/flow2.js" $id $max > "$OUT/flowout2/$id.out" 2>&1; echo "$id done" >> "$OUT/flowout2/_summary.txt"; }
: > "$OUT/flowout2/_summary.txt"
for pair in "wheel 2000 sky 2300" "drop 2300 mine 2000" "ghost 1800 splash 2100" "safari 1800 yarisugi 2100" "aigaku 2600 ship 1600" "cosmo 1800 worldjet 1900" "sweets 1800 aurora 1800" "loop 1500 cheese 2600" "meiji 2300 kiki 2300" "shoku 2300 devil 2300"; do
  set -- $pair
  run $1 $2 &
  run $3 $4 &
  wait
done
echo ALLDONE >> "$OUT/flowout2/_summary.txt"
