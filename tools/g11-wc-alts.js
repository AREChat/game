#!/usr/bin/env node
"use strict";
/* ことばクラフト：「こたえを みる」の ほかの パターンを じどうで さがして game11/js/wc-alts.js に 書く。
   node tools/g11-wc-alts.js [さいしょ=1] [さいご=ぜんぶ] [--merge]
   ・ぜんぶの ステージで「ちがう しゅるいの ことば」で クリアできる ならべ方を さがす（ずれても クリア＝±20px で 7/9 いじょう）
   ・--merge … いまの wc-alts.js の ないようを のこして 指定の 番号だけ 上書き（ならんで はしらせる とき用）*/
const fs = require("fs"), path = require("path"), DIR = path.join(__dirname, "..", "game11", "js");
const WC = require(path.join(DIR, "wc-core.js")), D = require(path.join(DIR, "wc-dict.js")), S = require(path.join(DIR, "wc-stages.js"));
const args = process.argv.slice(2).filter(a => !a.startsWith("--")), merge = process.argv.includes("--merge");
const FROM = +(args[0] || 1), TO = +(args[1] || S.length);
const KIN = {plank: "bridge", stick: "bridge", log: "bridge", ramp: "ramp", spring: "spring", trampoline: "spring", wind: "wind", fan: "wind", balloon: "balloon", bomb: "bomb", cannon: "cannon", rocket: "rocket", magnet: "magnet", fire: "fire", water: "water"};
const kindOf = w => KIN[(D.parse(w) || {}).noun] || "x";
const CAND = [
  ["ながい はし", [0]], ["おおきい はし", [0]], ["ながい ぼう", [0]], ["ながい まるた", [0]],
  ["すべりだい", [22, 30, 45, -22]], ["おおきい すべりだい", [22, 30, 45]],
  ["ばね", [0, 22, -22, 45]], ["トランポリン", [0, 22, -22, 45]], ["つよい ばね", [0, 22, -22]],
  ["かぜ", [-90, -60, -120, 0, -45]], ["つよい かぜ", [-90, -60, 0]], ["せんぷうき", [0, -45, -90]],
  ["ふうせん", [0]], ["おおきい ふうせん", [0]],
  ["ばくだん", [0]], ["つよい ばくだん", [0]],
  ["たいほう", [-30, -45, -60, -75]], ["つよい たいほう", [-30, -45, -60]],
  ["ロケット", [0, -30, -60]], ["つよい ロケット", [0, -30]],
  ["じしゃく", [0]], ["ひ", [0]], ["おおきい ひ", [0]]
];
const XS = [], YS = [];
const GS = +(process.env.GRID || 40);   // GRID=60 … あらい あみで はやく さがす
for(let x = 40; x <= 920; x += GS) XS.push(x);
for(let y = 60; y <= 500; y += GS) YS.push(y);
const win = (st, sol) => WC.simulate(st, sol, 2400).status === "win";
function rob(st, sol, idx){ let n = 0; for(const dx of [-20, 0, 20]) for(const dy of [-20, 0, 20]){ if(win(st, sol.map((s, i) => i === idx ? Object.assign({}, s, {x: s.x + dx, y: s.y + dy}) : s))) n++; } return n; }
const file = path.join(DIR, "wc-alts.js"), PARTOUT = process.env.PART_OUT;   // PART_OUT=ファイル … 並べて はしらせる とき、その 番号ぶんだけ JSON で かく（あとで まとめる）
let ALT = {};
if(merge && fs.existsSync(file)){ try{ const m = fs.readFileSync(file, "utf8").match(/WCAlts = (\{[\s\S]*?\});\n/); if(m) ALT = JSON.parse(m[1]); }catch(_e){} }
const t0 = Date.now();
for(const st of S){
  if(st.id < FROM || st.id > TO) continue;
  const mainKinds = st.sol.map(s => kindOf(s.w)), alts = [];
  if(st.sol.length === 1){
    const byKind = {};
    for(const [w, angs] of CAND){
      const k = kindOf(w); if(mainKinds.includes(k)) continue;
      let best = null;
      for(const a of angs) for(const x of XS) for(const y of YS){
        if(!win(st, [{w, x, y, a}])) continue;
        const r = rob(st, [{w, x, y, a}], 0);
        if(r >= 7 && (!best || r > best.r)) best = {w, x, y, a, r};
      }
      if(best && (!byKind[k] || best.r > byKind[k].r)) byKind[k] = best;
    }
    Object.keys(byKind).sort((a, b) => byKind[b].r - byKind[a].r).slice(0, 3).forEach(k => { const b = byKind[k]; alts.push([{w: b.w, x: b.x, y: b.y, a: b.a}]); });
    // おなじ しゅるい でも ことばの ちがう（たとえば「ぼう」でも）パターンも 1つ
    const m0 = st.sol[0];
    for(const [w, angs] of CAND){
      if(alts.length >= 4) break;
      if(kindOf(w) !== mainKinds[0] || w === m0.w) continue;
      let best = null;
      for(const a of angs) for(const x of XS) for(const y of YS){ if(!win(st, [{w, x, y, a}])) continue; const r = rob(st, [{w, x, y, a}], 0); if(r >= 7 && (!best || r > best.r)) best = {w, x, y, a, r}; }
      if(best){ alts.push([{w: best.w, x: best.x, y: best.y, a: best.a}]); break; }
    }
  }
  ALT[st.id] = alts;
  console.log("#" + st.id + " " + st.name.ja + " alts=" + alts.length + " " + alts.map(a => a.map(s => s.w).join("+")).join(" | ") + "  " + ((Date.now() - t0) / 1000).toFixed(0) + "s");
}
if(PARTOUT){ const o = {}; for(const st of S) if(st.id >= FROM && st.id <= TO) o[st.id] = ALT[st.id] || []; fs.writeFileSync(PARTOUT, JSON.stringify(o)); console.log("部品を書きました：" + PARTOUT); process.exit(0); }
const body = Object.keys(ALT).sort((a, b) => a - b).map(k => "\"" + k + "\": " + JSON.stringify(ALT[k])).join(",\n");
fs.writeFileSync(file, "\"use strict\";\n/* ことばクラフト：「こたえを みる」の ほかの パターン（番号 → [ならべ方…]）。tools/g11-wc-alts.js が つくる（直接 なおさない）。*/\n(typeof window !== \"undefined\" ? window : globalThis).WCAlts = {\n" + body + "\n};\n");
console.log("書きました：" + file);
