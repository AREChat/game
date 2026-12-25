// ドリーム・フロンティアの プログラムの「先読み」の指定（<link rel="modulepreload">）を index.html に書き出す。
//   理由：js/main.js が 別の js を読み、その js がまた別の js を読む…という順番待ちが 5段あり、
//         回線の遅れ（往復 0.15秒）のまねで、始まるまでが 約10.3秒 → 約9.4秒 になった（2026-12-25 に測定）。
//   使い方: node tools/gen-modulepreload.js          （index.html を書きかえる。gen-precache.js からも呼ばれる）
//           node tools/gen-modulepreload.js --check  （古くなっていないか調べるだけ）
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "..", "dream-frontier");
const HTML = path.join(DIR, "index.html");
const BEGIN = "<!-- modulepreload:begin（tools/gen-modulepreload.js が自動で書く。手で直さない） -->";
const END = "<!-- modulepreload:end -->";
// index.html が直接読むもの（main.js は <script> で読むので 指定は不要）と、あとから import() で読む 描画の部品
const ROOTS = ["js/main.js", "js/df-datebtn.js"];
const LATE = ["js/engine.js", "vendor/three/build/three.module.min.js", "js/backend-three.js", "js/backend-gl2.js"];
const RE = /(?:^|;)[ \t]*(?:import|export)[ \t\r\n]+(?:[\w*$\s{},]+?[ \t\r\n]+from[ \t\r\n]*)?["'](\.{1,2}\/[^"'?]+)["']/gm;
function deps(rel){
  if(/^vendor\//.test(rel)) return [];
  const src = fs.readFileSync(path.join(DIR, rel), "utf8");
  return [...src.matchAll(RE)].map((m) => path.posix.join(path.posix.dirname(rel), m[1]));
}
const list = ROOTS.concat(LATE);
for(let i = 0; i < list.length; i++) for(const d of deps(list[i])){
  if(!list.includes(d) && fs.existsSync(path.join(DIR, d))) list.push(d);
}
const block = BEGIN + list.filter((f) => f !== "js/main.js").map((f) => '<link rel="modulepreload" href="' + f + '">').join("") + END;
const html = fs.readFileSync(HTML, "utf8");
const a = html.indexOf(BEGIN), b = html.indexOf(END);
let next;
if(a >= 0 && b > a) next = html.slice(0, a) + block + html.slice(b + END.length);
else {
  const mark = '<link rel="stylesheet" href="css/style.css">';
  if(!html.includes(mark)){ console.error("gen-modulepreload: index.html に 差しこむ場所が ありません"); process.exit(1); }
  next = html.replace(mark, block + (html.includes("\r\n") ? "\r\n" : "\n") + mark);
}
if(process.argv.includes("--check")){
  if(next !== html){ console.error("dream-frontier/index.html の 先読みの指定が 古いです。node tools/gen-modulepreload.js を実行してください。"); process.exit(1); }
  console.log("modulepreload OK", list.length - 1);
} else {
  if(next !== html) fs.writeFileSync(HTML, next);
  console.log("modulepreload", list.length - 1, next !== html ? "（書きかえた）" : "（変化なし）");
}
