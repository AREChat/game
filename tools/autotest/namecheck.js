// node tools/autotest/namecheck.js ：呼んでいるのに 定義が 無い 名前（黙って 何も 起きない）を 調べる。ブラウザは いらない
//   効果音（sfx("…")）と、乗り物の データの 曲名（music / bgm）。2026-12-26：溶岩の 噴水の「boom」が 定義なしで 無音だった。
"use strict";
const fs = require("fs"), path = require("path");
const DF = path.join(__dirname, "../../dream-frontier/js");
const files = fs.readdirSync(DF).filter((f) => f.endsWith(".js") && !f.includes("wasm"));
const src = Object.fromEntries(files.map((f) => [f, fs.readFileSync(path.join(DF, f), "utf8")]));
const au = src["audio.js"], a = au.indexOf("    sfx(name){");
const sfx = new Set([...au.slice(a).matchAll(/^ {12}(\w+):\s*\(\)\s*=>/gm)].map((m) => m[1]));
const score = src["df-score.js"];
const songs = new Set([...score.matchAll(/^ {4}(\w+):\s*\{|SCORES\.(\w+)\s*=|SCORES\["([^"]+)"\]\s*=/gm)].map((m) => m[1] || m[2] || m[3]));
let ng = 0;
for(const f of files){
    for(const m of src[f].matchAll(/\bsfx\(\s*["']([A-Za-z0-9_]+)["']|\bsfx:\s*["']([A-Za-z0-9_]+)["']/g)){ const n = m[1] || m[2]; if(!sfx.has(n)){ ng++; console.log("定義に 無い 効果音:", n, f); } }
    for(const m of src[f].matchAll(/\b(?:music|bgm)\s*:\s*"([A-Za-z0-9_:]+)"/g)){ const n = m[1].split(":").pop(); if(!songs.has(n) && !au.includes('"' + m[1] + '"') && !new RegExp("\\b" + n + "\\b").test(au)){ ng++; console.log("定義に 無い 曲:", m[1], f); } }
}
console.log("効果音の 定義 " + sfx.size + "、曲の 定義 " + songs.size + "、問題 " + ng + (ng ? "（NG）" : "（OK）"));
process.exit(ng ? 1 : 0);
