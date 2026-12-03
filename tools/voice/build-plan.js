// 音声づくりの 計画：せりふの 一覧 → 「どの声で・どの 文を・どの ファイル名で」作るか（plan.json）
//   使い方：node tools/voice/build-plan.js <q1|q2|q3> <せりふ一覧.json> <出力 plan.json>
//   せりふ一覧：q1 は extract-q1.js の 出力（{lines, pr}）、q2／q3 は extract-q23.py の 出力（配列）。
//   声の えらびかた・ファイル名は shared/kokoro-voice.js と 同じ（ゲームの なかと ずれない ように、同じ ファイルを 使う）
"use strict";
const fs = require("fs"), path = require("path");
const V = require(path.join(__dirname, "..", "..", "shared", "kokoro-voice.js"));
const [game, inFile, outFile] = process.argv.slice(2);
const src = JSON.parse(fs.readFileSync(inFile, "utf8"));
const lines = Array.isArray(src) ? src : src.lines, PR = Array.isArray(src) ? null : src.pr;
const clips = new Map(); let nSeg = 0, nName = 0, leftover = [];
for(const ln of lines){
  const o = {}; if(PR){ const k = ln.who.replace(/^me:.*/, ln.who); const p = PR[k] || PR[""]; if(p) o.pr = p; }
  if(game !== "q1" && ln.who === "{name}") o.sex = "m";
  const p = V.plan(ln.text, ln.who, o);
  p.segs.forEach((s) => { if(s.name){ nName++; return; } nSeg++; if(!clips.has(s.f)) clips.set(s.f, {f: s.f, vid: p.vid, text: s.t, n: 0, w: ln.who}); clips.get(s.f).n++; if(/[A-Za-z]/.test(s.t)) leftover.push(s.t); });
}
const list = Array.from(clips.values());
fs.writeFileSync(outFile, JSON.stringify({game, voices: V.VOICES, morae: V.MORAE, clips: list}));
const byV = {}; list.forEach((c) => byV[c.vid] = (byV[c.vid] || 0) + c.text.length);
const chars = list.reduce((a, c) => a + c.text.length, 0);
console.log(game, "せりふ", lines.length, "→ 作る音声", list.length, "（文字", chars, "、約", Math.round(chars / 8.8 / 60), "分ぶんの 音）", "なまえの 場所", nName, "声ごとの 文字", JSON.stringify(byV));
if(leftover.length) console.log("アルファベットが のこる 文（読みが あやしい）", leftover.length, JSON.stringify(leftover.slice(0, 8)));
