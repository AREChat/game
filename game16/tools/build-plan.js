// ヒーローコレクションRPG の 音声づくりの 計画：node game16/tools/build-plan.js game16/tools/plan.json
"use strict";
const fs = require("fs"), path = require("path");
const V = require(path.join(__dirname, "..", "..", "shared", "kokoro-voice.js"));
const L = require(path.join(__dirname, "..", "js", "hc-lines.js"));
const clips = new Map();
L.all().forEach(([vt, text]) => {
  const vid = L.VT[vt]; const p = V.plan(text, "", {vid});
  p.segs.forEach((s) => { if(s.name || clips.has(s.f)) return; clips.set(s.f, {f: s.f, vid, text: s.t, n: 1, w: vt}); });
});
const list = Array.from(clips.values());
fs.writeFileSync(process.argv[2] || "plan.json", JSON.stringify({game: "g16", voices: V.VOICES, morae: V.MORAE, clips: list}));
console.log("clips", list.length, "chars", list.reduce((a, c) => a + c.text.length, 0));
