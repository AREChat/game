// game17（AREBuild）の 会話せりふ → 音声づくりの 計画（render.py に わたす plan.json）
//   使い方：node tools/voice/build-plan-g17.js <出力 plan.json>
"use strict";
const fs = require("fs"), path = require("path");
const V = require(path.join(__dirname, "..", "..", "shared", "kokoro-voice.js"));
const L = require(path.join(__dirname, "..", "..", "game17", "js", "ab-lines.js"));
const clips = new Map();
for(const k of Object.keys(L)){
  const ln = L[k], p = V.plan(ln.text, ln.who, {vid: ln.vid});
  p.segs.forEach((s) => { if(!clips.has(s.f)) clips.set(s.f, {f: s.f, vid: p.vid, text: s.t, w: ln.who, k}); });
}
const list = Array.from(clips.values());
fs.writeFileSync(process.argv[2], JSON.stringify({game: "g17", voices: V.VOICES, morae: V.MORAE, clips: list}));
console.log("g17 せりふ", Object.keys(L).length, "→ 音声", list.length);
