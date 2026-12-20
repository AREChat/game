// 全ゲームの「操作の説明（画面に出ている文）」と「実際に キーを 受けつけている コード」を つきあわせる 静的チェック。
//   cd game && node tools/controls-audit.js [ゲームのフォルダ ...]      → 説明に あるのに コードに ないキー（＝ うそ の 説明）を 一覧に する
// 完全な 証明ではない（キーの 受けとり方が いろいろ ある ため）が、「Z で 決定 と 書いてあるのに Z を 見ていない」を 見つける あみ になる。
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const GAMES = {
  "game": ["game"], "game2": ["game2"], "starweaver": ["game4/starweaver"], "card": ["game4/card"], "blocks": ["game5/blocks"], "mystery": ["game6"], "offline": ["game7"], "game8": ["game8"],
  "game9": ["game9"], "game10": ["game10"], "game11": ["game11"], "game12": ["game12"], "game13": ["game13"], "game14": ["game14"], "game15": ["game15"], "game16": ["game16"], "game17": ["game17"], "dream": ["dream-frontier"]
};
const SHARED = ["shared/are-fnkey.js", "shared/are-pad.js"];
function files(dir){ const out = []; const w = (d, depth) => { if(depth > 3) return; for(const f of fs.readdirSync(d)){ if(f.startsWith(".") || f === "node_modules" || f === "voice" || f === "img" || f === "audio" || f === "bgm") continue; const p = path.join(d, f), st = fs.statSync(p); if(st.isDirectory()) w(p, depth + 1); else if(/\.(html|js|mjs)$/.test(f) && st.size < 3e6 && !/\.min\.|wasm|bundle|vendor|three/.test(f)) out.push(p); } }; w(path.join(ROOT, dir), 0); return out; }
const read = (p) => { try{ return fs.readFileSync(p, "utf8"); }catch(_e){ return ""; } };
// 説明の なかの キー名
const MENT = [
  ["矢印", /矢印|↑\s*↓|←\s*→|↑↓←→|Arrow/], ["WASD", /WASD|W\s*A\s*S\s*D/], ["Space", /スペース|Space/i], ["Enter", /Enter|エンター/i], ["Shift", /Shift|シフト/i], ["Tab", /Tab/],
  ["Z", /(^|[^A-Za-z])Z\s*(キー|key|で|：|:|＝|=|\/|・|、|\)|）|\]|】)/], ["X", /(^|[^A-Za-z])X\s*(キー|key|で|：|:|＝|=|\/|・|、|\)|）|\]|】)/], ["C", /(^|[^A-Za-z])C\s*(キー|key|で|：|:|＝|=|\/|・|、|\)|）|\]|】)/],
  ["E", /(^|[^A-Za-z])E\s*(キー|key|で|：|:|＝|=|\/|・|、|\)|）|\]|】)/], ["Q", /(^|[^A-Za-z])Q\s*(キー|key|で|：|:|＝|=|\/|・|、|\)|）|\]|】)/], ["R", /(^|[^A-Za-z])R\s*(キー|key|で|：|:|＝|=|\/|・|、|\)|）|\]|】)/],
  ["F", /(^|[^A-Za-z])F\s*(キー|key|で|：|:|＝|=|\/|・|、|\)|）|\]|】)/], ["M", /(^|[^A-Za-z])M\s*(キー|key|で|：|:|＝|=|\/|・|、|\)|）|\]|】)/], ["P", /(^|[^A-Za-z])P\s*(キー|key|で|：|:|＝|=|\/|・|、|\)|）|\]|】)/],
  ["Fn", /Fn|Insert/], ["Esc", /Esc(?!ape)/]
];
// コードが 見ているキー
function handled(code){
  const s = new Set();
  const add = (k) => s.add(k);
  if(/ArrowUp|ArrowLeft|ArrowDown|ArrowRight|keyCode\s*(==|===)\s*(37|38|39|40)|case\s*(37|38|39|40)\b/.test(code)) add("矢印");
  if(/KeyW|"w"|'w'|"W"/.test(code) && /KeyA|"a"|'a'|"A"/.test(code) && /KeyS|"s"|'s'|"S"/.test(code) && /KeyD|"d"|'d'|"D"/.test(code)) add("WASD");
  if(/"Space"|" "|'Space'|keyCode\s*(==|===)\s*32|case\s*32\b|\[" "\]|Spacebar/.test(code)) add("Space");
  if(/"Enter"|'Enter'|\bEnter\s*:|\bEnter\b\s*[,)]|keyCode\s*(==|===)\s*13|case\s*13\b|NumpadEnter/.test(code)) add("Enter");
  if(/Shift/.test(code)) add("Shift");
  if(/"Tab"|'Tab'|keyCode\s*(==|===)\s*9\b/.test(code)) add("Tab");
  for(const L of "ZXCEQRFMP"){ const l = L.toLowerCase(); if(new RegExp("Key" + L + "\\b|[\"'`]" + l + "[\"'`]|[\"'`]" + L + "[\"'`]|keyCode\\s*(==|===)\\s*" + L.charCodeAt(0) + "\\b|case\\s*" + L.charCodeAt(0) + "\\b|\\b" + "(" + l + "|" + L + ")" + "\\s*:\\s*[\"'\\[{]").test(code)) add(L); }
  if(/Escape|Esc\b|keyCode\s*(==|===)\s*27|AREFnKey|areFn|are-fnkey/.test(code)) { add("Esc"); add("Fn"); }
  if(/Insert|"Fn"|FnLock|are-fnkey/.test(code)) add("Fn");
  return s;
}
const want = process.argv.slice(2);
let bad = 0;
for(const [name, dirs] of Object.entries(GAMES)){
  if(want.length && !want.includes(name) && !want.includes(dirs[0])) continue;
  const fl = [].concat(...dirs.map(files)), all = fl.map(read).join("\n");
  const shared = SHARED.map((s) => read(path.join(ROOT, s))).join("\n");
  const hset = handled(all + "\n" + (/are-fnkey/.test(all) ? shared : "") + (/are-pad/.test(all) ? shared : ""));
  // 説明の 文 ＝ html の 見える 文字 ＋ js の 文字列リテラル（日本語・英語の 説明）
  const text = fl.map(read).join("\n").split(/\n/).filter((l) => /(操作|あそびかた|遊び方|キー|key|ボタン|おす|押す|タップ|クリック|矢印|Esc|Fn)/i.test(l)).join("\n");
  const ment = []; for(const [k, re] of MENT) if(re.test(text)) ment.push(k);
  const miss = ment.filter((k) => !hset.has(k));
  console.log((miss.length ? "△ " : "○ ") + name.padEnd(11) + " 説明に あるキー: " + ment.join(" ") + "｜コードに ない: " + (miss.join(" ") || "なし") + "｜ファイル " + fl.length);
  bad += miss.length ? 1 : 0;
}
console.log(bad ? "△ " + bad + " ゲームで 説明と コードの キーが くいちがう かも（目で 確認）" : "○ ぜんぶ おなじ");
