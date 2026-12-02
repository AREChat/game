// 全ゲームの「画面に出る文」を ぬき出して、機械で 誤字脱字・字形・記号の まちがいを さがす（#139）。
//   cd game && node tools/typo-scan.js [--dump=/tmp/all-strings.json] [--fix-list] [フォルダ ...]
//   ・終了コード 0＝ しらべた かぎり 問題なし（許可リスト typo-allow.json に ある ものは とばす）
//   ・--dump で ぬき出した 文を ぜんぶ JSON に 書く（読み合わせ用）
// 見る点：
//   1. 重複助詞（のの・をを・にに…）／同じ 2語の くりかえし（英語の the the）
//   2. かっこの 対応（「」『』（）()[]【】）／ 全角の 英数・半角カナ・ゼロ幅・NBSP・置換文字(U+FFFD)・結合文字の 濁点
//   3. 記号の 二重（。。 、、 ,, ..）／スペースの まちがい（ぜんかくスペース ふたつ・行末）
//   4. 日本語の 文に 簡体字 だけの 字／繁体字 だけの 字／ 中国語(zh)の 欄に 繁体字（game11 は 簡体字のみ）
//   5. {ja:..,en:..,zh:..,ko:..} の 言語の 欄に ちがう 言語の 文字（日本語の 欄に ハングル など）
//   6. 英語の よくある つづりまちがい・「 ,」「,A」
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const makeAllow = args.includes("--make-allow"), newAllow = {};
const dumpPath = (args.find((a) => a.startsWith("--dump=")) || "").slice(7);
const only = args.filter((a) => !a.startsWith("--"));
const EXCL = new Set(["node_modules", "vendor", ".git", "cpp", "voice", "img", "audio", "bgm", "thumbs", "3ds", "desktop", "tools", "prompts", "csharp-achievements", "java-stats", "assets", "genre-covers", "chara"]);
const SKIPFILE = /(\.min\.|bundle|wasm|three|precache|sw-core|sw\.js|cheat-table|hash\.js|games-data\.js|games-registry\.js|quips|are-say|df-voice|df-announce-lines|df-walkvoice-lines|df-x-cosmo-scenes|df-announce|pools\.js|df-data|wc-dict|wc-banned|wc-stages)/;
const ALLOW = (() => { try{ return JSON.parse(fs.readFileSync(path.join(__dirname, "typo-allow.json"), "utf8")); }catch(_e){ return {}; } })();

function walk(d, out, depth){
  if(depth > 6) return out;
  for(const f of fs.readdirSync(d, {withFileTypes: true})){
    if(f.name[0] === "." || EXCL.has(f.name)) continue;
    const p = path.join(d, f.name);
    if(f.isDirectory()) walk(p, out, depth + 1);
    else if(/\.(js|mjs|html|json)$/.test(f.name) && !SKIPFILE.test(f.name) && fs.statSync(p).size < 2.5e6) out.push(p);
  }
  return out;
}
const lineOf = (src, idx) => { let n = 1; for(let i = 0; i < idx; i++) if(src.charCodeAt(i) === 10) n++; return n; };
const unesc = (s) => s.replace(/\\u00[aA]0/g, " ").replace(/\\u\{([0-9a-fA-F]+)\}/g, (_m, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\u([0-9a-fA-F]{4})/g, (_m, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\x([0-9a-fA-F]{2})/g, (_m, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\(["'`\\\/])/g, "$1");
// JS の 文字列リテラルを ぬき出す（コメント・正規表現は とばす）
function jsStrings(src, base){
  const out = []; let i = 0; const n = src.length;
  const prevSig = () => { let k = i - 1; while(k >= 0 && /\s/.test(src[k])) k--; return k >= 0 ? src[k] : ""; };
  while(i < n){
    const c = src[i], d = src[i + 1];
    if(c === "/" && d === "/"){ while(i < n && src[i] !== "\n") i++; continue; }
    if(c === "/" && d === "*"){ const e = src.indexOf("*/", i + 2); i = e < 0 ? n : e + 2; continue; }
    if(c === "/" ){   // 正規表現リテラルかも：前が ( , = : [ ! & | ? { } ; return なら 正規表現
      const p = prevSig();
      if(p === "" || "(,=:[!&|?{};".includes(p)){ i++; let cls = false; while(i < n){ const ch = src[i]; if(ch === "\\") i += 2; else if(ch === "[") { cls = true; i++; } else if(ch === "]") { cls = false; i++; } else if(ch === "/" && !cls) { i++; break; } else if(ch === "\n") break; else i++; } while(i < n && /[a-z]/i.test(src[i])) i++; continue; }
      i++; continue;
    }
    if(c === "'" || c === '"'){
      let j = i + 1, buf = ""; while(j < n && src[j] !== c && src[j] !== "\n"){ if(src[j] === "\\"){ buf += src[j] + (src[j + 1] || ""); j += 2; } else buf += src[j++]; }
      out.push({text: unesc(buf), pos: i}); i = j + 1; continue;
    }
    if(c === "`"){
      let j = i + 1, buf = "", depth = 0; while(j < n){ const ch = src[j]; if(ch === "\\"){ buf += ch + (src[j + 1] || ""); j += 2; continue; } if(depth === 0 && ch === "`") break; if(ch === "$" && src[j + 1] === "{"){ depth++; buf += "\u0001"; j += 2; continue; } if(depth > 0){ if(ch === "{") depth++; else if(ch === "}"){ depth--; } j++; continue; } buf += ch; j++; }
      out.push({text: unesc(buf.replace(/\u0001/g, "")), pos: i}); i = j + 1; continue;
    }
    i++;
  }
  return out;
}
function htmlTexts(src){
  const out = [];
  // script / style を とりだす
  const scripts = []; const stripped = src.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (m, at, body, off) => { if(!/src=/.test(at) && body.trim()) scripts.push({body, off: off + m.indexOf(body)}); return " ".repeat(m.length); }).replace(/<style[\s\S]*?<\/style>/gi, (m) => " ".repeat(m.length)).replace(/<!--[\s\S]*?-->/g, (m) => " ".repeat(m.length));
  for(const sc of scripts) for(const s of jsStrings(sc.body, 0)) out.push({text: s.text, pos: sc.off + s.pos});
  const re = /<[^>]*>|[^<]+/g; let m;
  while((m = re.exec(stripped))){
    if(m[0][0] === "<"){ const tag = m[0]; const ar = /\b(title|alt|aria-label|placeholder|content|value)\s*=\s*("([^"]*)"|'([^']*)')/g; let a; while((a = ar.exec(tag))){ const v = a[3] !== undefined ? a[3] : a[4]; if(/[぀-ヿ一-鿿가-힯]|[A-Za-z]{3,} [A-Za-z]{2,}/.test(v)) out.push({text: v.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"), pos: m.index}); } }
    else { const t = m[0].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim(); if(t && /[぀-ヿ一-鿿가-힯]|[A-Za-z]{3,} [A-Za-z]{2,}/.test(t)) out.push({text: t, pos: m.index}); }
  }
  return out;
}
function jsonTexts(src){ const out = []; const re = /"((?:[^"\\]|\\.)*)"/g; let m; while((m = re.exec(src))){ const t = unesc(m[1]); if(/[぀-ヿ一-鿿가-힯]/.test(t)) out.push({text: t, pos: m.index}); } return out; }

// ---------- 検査 ----------
const KANA = /[ぁ-ゖゝ-ゟァ-ヺー-ヿ]/, HAN = /[一-鿿]/, HANGUL = /[가-힯]/;
// 日本語の 文に あっては いけない 字：簡体字だけの 字（日本の 新字体と ちがう もの）／ 繁体字だけの 字（日本の 新字体と ちがう もの）
const SIMP = "们这说发对关听读实边办让绿钱铁齐样觉从么吗应专卖两为无动开见过还没问间头车长门马鸟鱼风飞鸡爱习现运远连选节认识给种网络联错误级红蓝银镜龙";
const TRAD = "們這說發對關聽讀實邊辦讓綠錢鐵齊樣覺從麼嗎應專賣兩學國體寫";
const SIMPSET = new Set([...SIMP]), TRADSET = new Set([...TRAD]);
const EN_TYPO = /\b(teh|recieve|recieved|seperate|occured|definately|adress|untill|wich|becuase|enviroment|goverment|sucess|succes|wierd|alot|tommorow|beleive|accomodate|existance|neccessary|necesary|truely|aquire|acheive|wether|thier|freind)\b/i;
const PAIRS = [["「", "」"], ["『", "』"], ["（", "）"], ["(", ")"], ["[", "]"], ["【", "】"], ["〈", "〉"], ["《", "》"]];
function langOf(text){ if(KANA.test(text)) return "ja"; if(HANGUL.test(text)) return "ko"; if(HAN.test(text)) return "zh?"; return /[A-Za-z]/.test(text) ? "en" : ""; }
function inspect(text, ctx){
  const errs = []; let t = text;
  const codey = /[a-z-]+:[^ ;]+;|#version|\bfunction\b|=>|\{[^}]*:[^}]*\}/.test(t);
  let m;
  if((m = /(のの|をを)/.exec(t))){ const around = t.slice(Math.max(0, m.index - 4), m.index + 6); if(!/もの(の)|ののし/.test(around.slice(0, 7)) && !/ものの/.test(t.slice(Math.max(0, m.index - 2), m.index + 2))) errs.push("重複助詞「" + m[0] + "」… " + around); }
  if((m = /\b([A-Za-z]{2,})\s+\1\b/i.exec(t)) && !/\b(that that|had had|bye bye|ha ha|no no|so so|very very|go go|yes yes|la la|na na|bla bla|duh duh|boom boom)\b/i.test(m[0])) errs.push("同じ 英単語の くりかえし「" + m[0] + "」");
  if((m = /(的的|了了(?!解)|是是|在在|有有|我我|你你|不不(?!断)|都都)/.exec(t))) errs.push("中国語の くりかえし「" + m[0] + "」");
  if((m = /([은는을를에])\1(?=[\s.,!?]|$)/.exec(t)) && HANGUL.test(t)) errs.push("韓国語の 助詞の くりかえし「" + m[0] + "」");
  // かっこ
  for(const [o, c] of PAIRS){ const no = t.split(o).length - 1, nc = t.split(c).length - 1; if(no !== nc && no > 0 && nc > 0 && !(o === "(" && /[0-9a-z]\)/.test(t))) errs.push("かっこの 数が あわない " + o + c + "（" + no + ":" + nc + "）"); }   // 片がわだけ（文字列の つなぎめ）は 見ない
  // 文字
  if(/�/.test(t)) errs.push("置換文字 U+FFFD");
  if(/[​‌‎‏﻿]/.test(t)) errs.push("ゼロ幅/向き制御の 文字");
  if(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(t.replace(/\u0001/g, ""))) errs.push("制御文字");
  if(/ /.test(t)) errs.push("NBSP（U+00A0）");
  if(/[゙゚]/.test(t)) errs.push("結合の 濁点・半濁点（U+3099/309A）");
  if(/[ｦ-ﾟ]/.test(t)) errs.push("半角カナ「" + (/[ｦ-ﾟ]+/.exec(t) || [""])[0] + "」");
  if(KANA.test(t) && /[Ａ-Ｚａ-ｚ０-９]/.test(t)) errs.push("ぜんかくの 英数「" + (/[Ａ-Ｚａ-ｚ０-９]+/.exec(t) || [""])[0] + "」");
  // かなの ならび：小さい ゃゅょ が い段(き・し・ち・に・ひ・み・り…)の あと以外に ある／先頭が 小さい かな・ー・っ／ASCII スペースが 2つ（かなの 文）
  if(KANA.test(t) && !/<[a-z]/i.test(t)){
    if((m = /(^|[^きぎしじちぢにひびぴみりキギシジチヂニヒビピミリィイデテフヴウ゛゜ー])[ゃゅょャュョ]/.exec(t)) && !/[ャュョ]/.test(t.charAt(m.index + m[1].length - 1) === "ウ" ? "" : "")) errs.push("小さい「" + m[0].slice(-1) + "」の まえが おかしい「" + t.slice(Math.max(0, m.index), m.index + 3) + "」");
    if(/^[ぁぃぅぇぉっゃゅょァィゥェォッャュョ゛゜]/.test(t.trim()) && !/^[っッ]/.test(t.trim())) errs.push("文の さいしょが 小さい かな「" + t.trim().slice(0, 4) + "」");
  }
  // 記号
  if(/。。|、、|，，|．．|！！！！|？？？？/.test(t)) errs.push("記号の 二重「" + (/。。|、、|，，|．．|！！！！|？？？？/.exec(t) || [""])[0] + "」");
  if(/[。、][、。]/.test(t) && !/[。、]」/.test(t)) errs.push("「。、」「、。」の ならび");
  if(/(?<![.…\d])\.\.(?!\.)/.test(t) && !/https?:|\.\.\//.test(t)) errs.push("ピリオドが 2つ");
  if(/,,|;;/.test(t)) errs.push("カンマの 二重");
  if(!codey && /[A-Za-z]{3,} [,.!?](?!\w)/.test(t) && !/ \.\w|\d \./.test(t)) errs.push("英語：記号の 前に 空白");
  if(!codey && /[a-z]{3,}[,;][A-Za-z]/.test(t) && !/[a-z][,;][a-z0-9_-]+[,;]/.test(t) && !/https?:|\.js|\.css|\{|=>|gradient\(|rgba?\(/.test(t)) errs.push("英語：カンマの あとに 空白なし");
  if(EN_TYPO.test(t)) errs.push("英語の つづり「" + (EN_TYPO.exec(t) || [""])[0] + "」");
  // 字形
  if(t.includes("|") && KANA.test(t) && (HANGUL.test(t) || /\|[A-Za-z]/.test(t))){   // 「日本語|English|中文|한국어」の ならび：ことばごとに 見る
    const segs = t.split("|"); const out2 = [];
    for(const sg of segs){ if(KANA.test(sg)){ for(const ch of sg){ if(SIMPSET.has(ch)){ out2.push("日本語の 文に 簡体字「" + ch + "」"); break; } } for(const ch of sg){ if(TRADSET.has(ch)){ out2.push("日本語の 文に 繁体字「" + ch + "」"); break; } } } else if(!HANGUL.test(sg) && HAN.test(sg)){ for(const ch of sg){ if(TRADSET.has(ch)){ out2.push("中国語(簡体字)の 欄に 繁体字「" + ch + "」"); break; } } } }
    return errs.concat(out2);
  }
  const lang = ctx.lang || langOf(t);
  if(KANA.test(t)){   // 日本語：簡体字
    for(const ch of t){ if(SIMPSET.has(ch)){ errs.push("日本語の 文に 簡体字「" + ch + "」"); break; } }
    for(const ch of t){ if(TRADSET.has(ch)){ errs.push("日本語の 文に 繁体字「" + ch + "」"); break; } }
  }
  if(ctx.lang === "zh" || (lang === "zh?" && ctx.zh)){   // 中国語：繁体字
    for(const ch of t){ if(TRADSET.has(ch)){ errs.push("中国語(簡体字)の 欄に 繁体字「" + ch + "」"); break; } }
  }
  return errs;
}
// {ja:"..",en:"..",zh:"..",ko:".."} の 言語の 欄
function langFields(src){
  const out = []; const re = /\b(ja|en|zh|ko)\s*:\s*("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/g; let m;
  while((m = re.exec(src))){ out.push({lang: m[1], text: unesc(m[2].slice(1, -1)), pos: m.index}); }
  return out;
}

const dirs = only.length ? only.map((d) => path.resolve(ROOT, d)) : fs.readdirSync(ROOT, {withFileTypes: true}).filter((e) => e.isDirectory() && !EXCL.has(e.name) && e.name[0] !== ".").map((e) => path.join(ROOT, e.name));
const files = []; for(const d of dirs){ if(fs.statSync(d).isDirectory()) walk(d, files, 0); else files.push(d); }
if(!only.length) for(const f of ["index.html", "help.html"]) files.push(path.join(ROOT, f));
let total = 0, bad = 0; const dump = []; const byRule = {};
for(const f of files){
  let src; try{ src = fs.readFileSync(f, "utf8"); }catch(_e){ continue; }
  const rel = path.relative(ROOT, f).replace(/\\/g, "/");
  const items = /\.html$/.test(f) ? htmlTexts(src) : /\.json$/.test(f) ? jsonTexts(src) : jsStrings(src, 0).filter((s) => /[぀-ヿ一-鿿가-힯]|[A-Za-z]{3,}[ ][A-Za-z]{2,}/.test(s.text));
  const lfs = /\.json$/.test(f) ? [] : langFields(src);
  const langAt = new Map(lfs.map((l) => [l.pos, l]));
  for(const it of items){
    const t = it.text; if(!t || t.length < 2) continue; total++;
    if(dumpPath) dump.push({f: rel, l: lineOf(src, it.pos), t});
    const errs = inspect(t, {zh: /game11/.test(rel) && !KANA.test(t)});
    for(const e of errs){ const key = rel + "|" + t.slice(0, 40); if(makeAllow) newAllow[key] = 1; if(ALLOW[key] || ALLOW[rel + "|*"]) continue; bad++; byRule[e.split("「")[0].split("（")[0]] = (byRule[e.split("「")[0].split("（")[0]] || 0) + 1; console.log(rel + ":" + lineOf(src, it.pos) + "  " + e + "  ｜" + t.replace(/\n/g, "↵").slice(0, 70)); }
  }
  for(const lf of lfs){
    const t = lf.text; if(!t) continue; const key = rel + "|" + t.slice(0, 40);
    if(ALLOW[key] || ALLOW[rel + "|*"]) continue;
    let e = "";
    if(lf.lang === "ja" && (HANGUL.test(t) || (/[A-Za-z]{4,} [A-Za-z]{3,} [A-Za-z]{3,}/.test(t) && !KANA.test(t) && !HAN.test(t)))) e = "ja の 欄に ほかの 言語";
    else if(lf.lang === "en" && (KANA.test(t) || HANGUL.test(t))) e = "en の 欄に ほかの 言語";
    else if(lf.lang === "zh" && (KANA.test(t) || HANGUL.test(t))) e = "zh の 欄に かな／ハングル";
    else if(lf.lang === "ko" && (KANA.test(t) || (HAN.test(t) && !HANGUL.test(t)))) e = "ko の 欄に ほかの 言語";
    if(e){ bad++; byRule[e] = (byRule[e] || 0) + 1; console.log(rel + ":" + lineOf(src, lf.pos) + "  " + e + "  ｜" + lf.lang + ":" + t.slice(0, 60)); }
  }
}
if(makeAllow){ fs.writeFileSync(path.join(__dirname, "typo-allow.json"), JSON.stringify(Object.assign({}, ALLOW, newAllow), null, 1)); console.log("許可リストを 書きました:", Object.keys(newAllow).length, "件（目で 確認した ものだけ！）"); }
if(dumpPath){ fs.writeFileSync(dumpPath, JSON.stringify(dump)); console.log("書きました:", dumpPath, dump.length, "本"); }
console.log("\n文 " + total + " 本を しらべた（" + files.length + " ファイル）" + (bad ? " ／ 指摘 " + bad + " 件：" + JSON.stringify(byRule) : " ／ 指摘なし"));
process.exit(bad ? 1 : 0);
