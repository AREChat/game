// ARE QUEST 1 の せりふを ぜんぶ あつめる（kokoro で 先に 音声に するための 一覧づくり）
//   使い方：cd game && NODE_PATH=$(npm root -g):/tmp/ex/node_modules python3 -m http.server 8098 &  →  node tools/voice/extract-q1.js 出力.json
//   1) game/*.js（まとめ済みの bundle は のぞく）を 文法解析して、rpgN／rpgM／rpgS(...) と ["say", だれ, せりふ] を ひろう
//   2) ブラウザで ゲーム本来の 文字置きかえ（rpgFmt／tqRen）を 通して、男女・一人称ごとの「読み上げられる 文」に する
//      主人公の なまえは 目印（\u0001）に して おく（なまえは よみがなから 1音ずつ つなぐ）
"use strict";
const fs = require("fs"), path = require("path"), acorn = require("acorn");
const {chromium} = require("playwright");
const ROOT = path.join(__dirname, "..", "..");
const OUT = process.argv[2] || "/tmp/vo/q1-lines.json";
const BASE = process.env.BASE || "http://localhost:8098";
function walk(n, f){ if(!n || typeof n.type !== "string") return; f(n); for(const k in n){ const v = n[k]; if(Array.isArray(v)) v.forEach((c) => walk(c, f)); else if(v && typeof v.type === "string") walk(v, f); } }
function sv(n){   // 文字だけで できている式を 文字列に する（できなければ null）
  if(!n) return null;
  if(n.type === "Literal") return typeof n.value === "string" ? n.value : null;
  if(n.type === "TemplateLiteral" && n.expressions.length === 0) return n.quasis.map((q) => q.value.cooked).join("");
  if(n.type === "BinaryExpression" && n.operator === "+"){ const a = sv(n.left), b = sv(n.right); return a !== null && b !== null ? a + b : null; }
  return null;
}
const raw = [], dyn = []; const files = fs.readdirSync(path.join(ROOT, "game")).filter((f) => f.endsWith(".js") && !/bundle|wasm/.test(f));
for(const f of files){
  let ast; try{ ast = acorn.parse(fs.readFileSync(path.join(ROOT, "game", f), "utf8"), {ecmaVersion: "latest", sourceType: "script", allowHashBang: true}); }catch(e){ dyn.push({f, err: String(e.message).slice(0, 80)}); continue; }
  // 「const A = (t) => rpgS("アキト", t)」の ような 短い 呼び名（夜の おはなし など）
  const alias = new Map();
  walk(ast, (n) => {
    if(n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.init && n.init.type === "ArrowFunctionExpression" && n.init.params.length === 1){
      const c = n.init.body; if(c && c.type === "CallExpression" && c.callee.type === "Identifier" && c.callee.name === "rpgS"){ const w = sv(c.arguments[0]); if(w !== null) alias.set(n.id.name, w); }
    }
  });
  walk(ast, (n) => {
    if(n.type === "CallExpression" && n.callee.type === "Identifier" && alias.has(n.callee.name)){ const t = sv(n.arguments[0]); if(t !== null) raw.push({who: alias.get(n.callee.name), text: t, f}); }
    // データの 中の「line: "…が なかまに くわわった！"」（data3.js）
    if(n.type === "Property" && n.key && n.key.name === "line"){ const t = sv(n.value); if(t !== null && /なかまに/.test(t)) raw.push({who: "", text: t, f}); }
    // ここまでの おはなし（field.js）：["e_…", "文"] の 組
    if(f === "field.js" && n.type === "ArrayExpression" && n.elements.length === 2 && /^e_/.test(sv(n.elements[0]) || "")){ const t = sv(n.elements[1]); if(t !== null) raw.push({who: "", text: t, f}); }
    if(n.type === "CallExpression" && n.callee.type === "Identifier" && /^rpg[NMS]$/.test(n.callee.name)){
      const k = n.callee.name; const who = k === "rpgN" ? "" : k === "rpgM" ? "me" : sv(n.arguments[0]); const t = sv(n.arguments[k === "rpgS" ? 1 : 0]);
      if(who !== null && t !== null) raw.push({who, text: t, f}); else dyn.push({f, line: n.loc ? n.loc.start.line : 0, k});
    } else if(n.type === "ArrayExpression" && n.elements.length >= 3 && sv(n.elements[0]) === "say"){
      const who = sv(n.elements[1]), t = sv(n.elements[2]); if(who !== null && t !== null) raw.push({who, text: t, f}); else dyn.push({f, k: "say-array"});
    }
  });
}
(async () => {
  const br = await chromium.launch(); const p = await (await br.newContext({serviceWorkers: "block"})).newPage();
  await p.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(e){} });
  await p.goto(BASE + "/game/index.html", {waitUntil: "load"}); await p.waitForTimeout(2500);
  const out = await p.evaluate((raw) => {
    const set = new Map(); const prons = TQ_PRONS.map((x) => x[0]); const keep = G.S;
    for(const r of raw){
      const needSex = /\[\[|\{くん\}|\{私\}/.test(r.text) || r.who === "me", needPron = /\{私\}/.test(r.text);
      for(const sex of (needSex ? ["m", "f"] : ["m"])) for(const pron of (needPron ? prons : [""])){
        G.S = {sex, name: "\u0001", pron, nm: {}, f: {}, mem: [], party: ["hero"]};
        let t; try{ t = window.tqRen ? tqRen(rpgFmt(r.text)) : rpgFmt(r.text); }catch(e){ continue; }
        const who = r.who === "me" ? "me:" + sex : r.who; const k = who + "\u0000" + t;
        if(!set.has(k)) set.set(k, {who, text: t});
      }
    }
    G.S = keep; return {lines: Array.from(set.values()), pr: RPG_VOICES};
  }, raw);
  await br.close();
  // ゲームの なかの 決まった 読み上げ（せりふ表に ない もの）
  // ゲームが 組み立てる 決まった 文：ボスを たおした／いっしょに いた 仲間の わかれ
  const extra = await (async () => { const br2 = await chromium.launch(); const p2 = await (await br2.newContext({serviceWorkers: "block"})).newPage(); await p2.goto(BASE + "/game/index.html", {waitUntil: "load"}); await p2.waitForTimeout(2500);
    const r = await p2.evaluate(() => { const L = [], fmt = (t) => window.tqRen ? tqRen(rpgFmt(t)) : rpgFmt(t); const keep = G.S; G.S = {sex: "m", name: "\u0001", pron: TQ_PRONS[0][0], nm: {}, f: {}, mem: [], party: ["hero"]};
      try{ for(const k in RPG_FOES){ const e = RPG_FOES[k]; if(e && e.boss) L.push({who: "", text: fmt(e.n + "を たおした！")}); } }catch(_e){}
      try{ for(const id of ["n001", "n002", "n003", "n004", "n005", "n007", "n008", "mira"]){ const c = RPG_CLASS[id]; if(c) L.push({who: "", text: fmt(c.n + "は ようじが あって かえっていった。（また どこかで 会えるよ）")}); } }catch(_e){}
      for(let k = 0; k <= 6; k++) L.push({who: "", text: fmt("ここまでの おはなし。メモリは " + k + "/6 こ。")});
      for(const t of ["（のこり 2こ）", "（のこり 1こ）", "（ぜんぶ 押した！）"]) L.push({who: "", text: fmt("ピッ！ とうめいな ボタンを 押した！" + t)});
      G.S = keep; return L; });
    await br2.close(); return r; })();
  out.lines.push(...extra);
  out.lines.push({who: "アキト", text: "チートコード、成功です。声は ちゃんと 出ています。"}, {who: "me:m", text: "こんにちは。\u0001です。"}, {who: "me:f", text: "こんにちは。\u0001です。"},
    {who: "me:m", text: "こんにちは。声の 高さを かえました。"}, {who: "me:f", text: "こんにちは。声の 高さを かえました。"}, {who: "アキト", text: "そうだ！ そういうときは、AREだ！"});
  fs.writeFileSync(OUT, JSON.stringify(out));
  const chars = out.lines.reduce((a, o) => a + o.text.length, 0), who = {}; out.lines.forEach((o) => who[o.who] = (who[o.who] || 0) + 1);
  console.log("ひろった せりふ", raw.length, "→ 読み上げ文", out.lines.length, "文字", chars, "／ 式が 文字だけでない もの", dyn.length, JSON.stringify(dyn.slice(0, 5)));
  console.log("話す人", Object.entries(who).sort((a, b) => b[1] - a[1]).slice(0, 14).map((e) => e.join(":")).join(" "));
})();
