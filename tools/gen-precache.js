// オフライン用の一覧（precache-manifest.js / precache.json）を作る。ファイルを足したり消したりしたら実行する:  node tools/gen-precache.js
const fs = require("fs"), path = require("path"), crypto = require("crypto");
try{ require("child_process").execFileSync(process.execPath, [path.join(__dirname, "gen-attrver.js")], {stdio: "inherit"}); }catch(e){ console.error("gen-attrver 失敗:", e.message); process.exit(1); }   // ドリーム・フロンティアの アトラクションごとの ハッシュ（更新で ✓が はずれる）
try{ require("child_process").execFileSync(process.execPath, [path.join(__dirname, "gen-modulepreload.js")], {stdio: "inherit"}); }catch(e){ console.error("gen-modulepreload 失敗:", e.message); process.exit(1); }   // ドリーム・フロンティアの プログラムの先読みの指定（index.html）
// csharp-achievements は .NET/Blazor WASM ランタイム一式（約14MB）を含むため、
// オフライン事前キャッシュ（shell）からは除外する。使う画面（実績パネルを開いた時）
// だけ そのとき 読みこむ（遅延ロード）ので、ふだんの ゲームの起動は 重くならない。
const SKIP_DIR = new Set([".git", "node_modules", "docs", "tools", ".github", "sql", "edge-functions", "desktop", "3ds", "csharp-achievements"]);
const SHELL = /\.(html|js|css|json|webmanifest|txt|wasm)$/i;
const MEDIA = /\.(webp|png|jpg|jpeg|gif|svg|ico|glb)$/i, AUDIO = /\.(mp3|ogg|wav|m4a)$/i;
const SKIP_FILE = /^(sw\.js|precache-manifest\.js|precache\.json|googlea.*\.html|robots\.txt|sitemap\.xml)$/;
const shell = [], image = [], audio = [], voice = [], size = {};
(function walk(d){
  for(const n of fs.readdirSync(d, {withFileTypes: true})){
    const p = path.join(d, n.name), rel = p.split(path.sep).join("/");
    if(n.isDirectory()){ if(!SKIP_DIR.has(n.name)) walk(p); continue; }
    if(SKIP_FILE.test(n.name) || /\/sw\.js$/.test(rel)) continue;
    if(/game17\/sprites\/monsters\//.test(rel)) continue;   // モンスター絵 100体（素材置き場）は オフライン用の 一覧に 入れない
    const s = fs.statSync(p).size; size[rel] = s;
    if(AUDIO.test(n.name) && /^(game\/voice|game2\/quest\d\/voice|shared\/voice-mora)\//.test(rel)){ voice.push(rel); continue; }   // 声（Kokoro）の 音声ファイルは 多いので、事前キャッシュには 入れない（使うときに 読みこむ）
    if(AUDIO.test(n.name)) audio.push(rel); else if(MEDIA.test(n.name)) image.push(rel); else if(SHELL.test(n.name)) shell.push(rel);
  }
})(".");
for(const f of shell.slice()) if(/(^|\/)index\.html$/.test(f)) shell.push(f.replace(/index\.html$/, "") || "./");
shell.sort(); image.sort(); audio.sort(); voice.sort();
const sum = (a) => a.reduce((t, f) => t + (size[f] || 0), 0);
const h = {}; for(const f of shell){ if(f === "precache-voice.json") continue;   /* この あとで 書き直すので、指紋は つけない（いつも 1版 古い 指紋に なっていた） */ try{ h[f] = crypto.createHash("md5").update(fs.readFileSync(f.endsWith("/") ? (f + "index.html") : f)).digest("hex").slice(0, 10); }catch(_e){} }
const v = crypto.createHash("md5").update(shell.map((f) => f + (size[f] || 0) + (h[f] || "")).join("|")).digest("hex").slice(0, 8);
// ゲームごとの内訳（「ゲームごとダウンロード」用）：登録簿（shared/games-registry.json）の folder が そのゲームの置き場所
//   ・ARE QUEST は game/、QUEST 2・3 は game2/、…。推理ゲームには 古い版（game5/play/）も ふくめる。どのゲームにも 入らないものは「共通」
const groups = [];
try{
  const reg = JSON.parse(fs.readFileSync("shared/games-registry.json", "utf8"));
  const EXTRA = {mystery: ["game5/play/"]};
  for(const g of reg.games){
    if(!g.folder) continue;   // 外のサイトのゲーム（大富豪）は 対象外
    groups.push({id: g.id, p: [g.folder.replace(/\/?$/, "/")].concat(EXTRA[g.id] || [])});
  }
}catch(_e){}
const owner = (f) => { let best = null, bl = 0; for(const g of groups) for(const p of g.p) if(f.startsWith(p) && p.length > bl){ best = g.id; bl = p.length; } return best || "common"; };
const stat = {common: {}};
for(const g of groups) stat[g.id] = {};
for(const [kind, arr] of [["i", image], ["a", audio], ["v", voice]]) for(const f of arr){ const o = stat[owner(f)]; o[kind] = (o[kind] || 0) + 1; o[kind + "b"] = (o[kind + "b"] || 0) + (size[f] || 0); }
const gp = {}; for(const g of groups) gp[g.id] = {p: g.p, n: stat[g.id]}; gp.common = {p: [], n: stat.common};
// ほかの 置き場所に あるけれど、その ゲームでも つかう ファイル（「このゲーム」の 保存に 入れる。持ち主の ゲームは そのまま なので 二重には 数えない）
//   dream：メニューの BGM「いままでの曲」で 歩くと ARE QUEST 2 の 曲を つかう（2026-12-25：ネットなしで 鳴らなかった）
//   game16：島・戦い・行事の 曲は ARE QUEST の 曲と ドリーム・フロンティアの クリスマスの 曲（2026-12-26）
const ALSO = {dream: ["town", "field", "cave", "sea"].map((n) => "game2/quest2/bgm/" + n + ".mp3"),
  game16: ["opening", "town", "field", "sea", "save", "mainbattle", "midboss", "secretboss", "lastboss", "demoncastle", "cave", "castle", "ending"].map((n) => "game/bgm/" + n + ".mp3")
    .concat([31, 32, 33, 34, 35, 36, 37, 38, 39].map((n) => "dream-frontier/bgm/xmas/" + n + ".mp3"))};
for(const id in ALSO) if(gp[id]){ const f = ALSO[id].filter((x) => audio.indexOf(x) >= 0); gp[id].also = f; gp[id].alsoB = sum(f); }
const data = {v, shell, image, audio, bytes: {shell: sum(shell), image: sum(image), audio: sum(audio), voice: sum(voice)}, groups: gp};
fs.writeFileSync("precache.json", JSON.stringify(data));
fs.writeFileSync("precache-voice.json", JSON.stringify({v, voice}));
fs.writeFileSync("precache-manifest.js", "self.ARE_MANIFEST=" + JSON.stringify({v, shell, h}) + ";\n");
console.log("shell", shell.length, Math.round(data.bytes.shell / 1024) + "KB", "image", image.length, Math.round(data.bytes.image / 1048576) + "MB", "audio", audio.length, Math.round(data.bytes.audio / 1048576) + "MB", "v", v);
