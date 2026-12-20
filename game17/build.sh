#!/bin/sh
# ===== AREBuild の 世界づくり・メッシュ作り（cpp/abworld.cpp）を WebAssembly に ビルドする =====
# ひつよう: clang++（wasm32 に 対応したもの）と wasm-ld。Emscripten は いりません（標準ライブラリを つかわない書き方です）。
# つかいかた: このフォルダ（game17/）で   sh build.sh
# できるもの: js/abworld.wasm（js/ab-world.js が よみこむ。よみこめない ときは JS の 版で うごく）
set -e
cd "$(dirname "$0")"
CXX="${CXX:-clang++}"
$CXX --target=wasm32 -O2 -std=c++17 -nostdlib -ffreestanding -fno-exceptions -fno-rtti -fno-builtin -fvisibility=hidden \
  -Wl,--no-entry -Wl,--export-dynamic -Wl,--initial-memory=8454144 -Wl,--max-memory=8454144 -Wl,-z,stack-size=65536 -Wl,--strip-all \
  cpp/abworld.cpp -o js/abworld.wasm
echo "✔ js/abworld.wasm を作りました（$(wc -c < js/abworld.wasm) バイト）"
