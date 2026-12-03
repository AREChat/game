// 声（Kokoro）の 組みこみテスト：ブラウザで ゲームを ひらき、せりふを よませて「正しい 音声ファイルが 順に 再生されるか」「標準の 読み上げ声が つかわれないか」を 見る
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/voice-e2e.js [q1|q2|q3 ...]
"use strict";
const {chromium} = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8098";
const V = require(path.join(__dirname, "..", "shared", "kokoro-voice.js"));
const only = process.argv.slice(2);
let ok = 0, ng = 0; const check = (c, m) => { if(c) ok++; else{ ng++; console.log("NG:", m); } };
const INIT = () => {
  window.__au = []; window.__ss = 0; window.__miss = [];
  window.Audio = function(src){ const e = {src: new URL(src, location.href).href, onended: null, onerror: null, playbackRate: 1, preload: "", play(){ window.__au.push({src: this.src, rate: this.playbackRate}); setTimeout(() => { this.onended && this.onended(); }, 5); return Promise.resolve(); }, pause(){}, addEventListener(){}, removeEventListener(){}, load(){}, muted: false, volume: 1, loop: false, currentTime: 0}; return e; };
  try{ const ss = window.speechSynthesis; if(ss){ const o = ss.speak.bind(ss); ss.speak = (u) => { window.__ss++; return o(u); }; } }catch(e){}
  localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1");
};
const voiceSrcs = (a) => a.map((x) => x.src.replace(/^https?:\/\/[^/]+/, "")).map((s) => decodeURIComponent(s)).filter((s) => /\/voice\/|voice-mora/.test(s));
async function cases(game, dir, linesFile){
  const man = JSON.parse(fs.readFileSync(path.join(__dirname, "..", dir, "manifest.json"), "utf8")); const have = new Set(man.files);
  const src = JSON.parse(fs.readFileSync(linesFile, "utf8")); const lines = Array.isArray(src) ? src : src.lines, PR = Array.isArray(src) ? null : src.pr;
  const full = [], withName = [], missing = [];
  for(const ln of lines){
    const o = {}; if(PR){ const p = PR[ln.who] || PR[""]; if(p) o.pr = p; } const p = V.plan(ln.text, ln.who, o); if(!p.segs.length) continue;
    const t = p.segs.filter((s) => !s.name);
    if(t.length && t.every((s) => have.has(s.f))){ (p.segs.some((s) => s.name) ? withName : full).push({ln, p}); } else if(t.length) missing.push({ln, p});
  }
  return {full, withName, missing, have, man, PR};
}
(async () => {
  const br = await chromium.launch();
  async function open(url){ const cx = await br.newContext({serviceWorkers: "block"}); await cx.addInitScript(INIT); const p = await cx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e).split("\n")[0])); await p.goto(BASE + url, {waitUntil: "load"}); await p.waitForTimeout(2500); return {p, errs, cx}; }
  if(!only.length || only.includes("q1")){
    const C = await cases("q1", "game/voice", "/tmp/vo/q1-lines.json"); console.log("q1 声が そろった せりふ", C.full.length, "なまえ入り", C.withName.length, "まだ", C.missing.length);
    const {p, errs, cx} = await open("/game/index.html");
    check(await p.evaluate(() => !!window.AREVoice && typeof tqSpeak === "function"), "q1: AREVoice と tqSpeak がある");
    check(await p.evaluate(() => AREVoice.has && AREVoice._have && AREVoice._have.size > 0), "q1: manifest を よみこんだ");
    const S = {name: "ゆうた", yomi: "ゆうた", sex: "m"};
    const run = async (who, text, set) => { await p.evaluate(({who, text, S, set}) => { window.__au = []; G.S = Object.assign({f: {}, mem: [], party: ["hero"], nm: {}}, S); G.set.voice = set.voice; G.set.vpitch = set.vpitch; tqSpeak(text, who); }, {who, text, S, set}); await p.waitForTimeout(250); return voiceSrcs(await p.evaluate(() => window.__au)); };
    const pick = C.full.slice(0, 4).concat(C.full.slice(-3));
    for(const c of pick){   // 名前の ない せりふ
      const who = c.ln.who.startsWith("me:") ? "me" : c.ln.who; const S2 = c.ln.who === "me:f" ? {name: "ゆうた", yomi: "ゆうた", sex: "f"} : S;
      await p.evaluate((S2) => { window.__S2 = S2; }, S2);
      const got = await p.evaluate(({who, text, S2}) => { window.__au = []; G.S = Object.assign({f: {}, mem: [], party: ["hero"], nm: {}}, S2); G.set.voice = true; G.set.vpitch = 1; tqSpeak(text, who); return null; }, {who, text: c.ln.text, S2}); await p.waitForTimeout(250);
      const srcs = voiceSrcs(await p.evaluate(() => window.__au)); const exp = c.p.segs.map((s) => "/game/voice/" + s.f + ".mp3");
      check(JSON.stringify(srcs) === JSON.stringify(exp), "q1: [" + c.ln.who + "] " + c.ln.text.slice(0, 16) + " の 音声ファイル " + JSON.stringify(srcs) + " ≠ " + JSON.stringify(exp));
    }
    const nm = C.withName[0];
    if(nm){
      const text = nm.ln.text.split("\u0001").join("ゆうた"); const who = nm.ln.who.startsWith("me:") ? "me" : nm.ln.who;
      await p.evaluate(() => { AREVoice._moraHave = new Set(["ゆ", "う", "た"]); });
      const srcs = await run(who, text, {voice: true, vpitch: 1});
      const exp = []; nm.p.segs.forEach((s) => { if(s.name) ["ゆ", "う", "た"].forEach((m) => exp.push("/shared/voice-mora/" + nm.p.fam + "/" + m + ".mp3")); else exp.push("/game/voice/" + s.f + ".mp3"); });
      check(JSON.stringify(srcs) === JSON.stringify(exp), "q1: なまえ入りの 並び " + JSON.stringify(srcs) + " ≠ " + JSON.stringify(exp));
    } else console.log("（なまえ入りの せりふは まだ そろっていない：とばした）");
    const a = C.full[0], aw = a.ln.who.startsWith("me:") ? "me" : a.ln.who;
    check((await run(aw, a.ln.text, {voice: false, vpitch: 1})).length === 0, "q1: 声オフでは なにも 再生しない");
    const r2 = await p.evaluate(({who, text}) => { window.__au = []; G.S = {name: "A", sex: "m", f: {}, mem: [], party: ["hero"], nm: {}}; G.set.voice = true; G.set.vpitch = 2; tqSpeak(text, who); return null; }, {who: aw, text: a.ln.text}); await p.waitForTimeout(250);
    const au = (await p.evaluate(() => window.__au)).filter((x) => /voice\//.test(x.src)); check(au.length > 0 && au.every((x) => Math.abs(x.rate - 1.15) < 1e-6), "q1: 声の 高さ（大）で 再生の 高さが 1.15");
    const miss = await p.evaluate(() => { window.__au = []; const m = []; AREVoice.onMiss = (x) => m.push(x); G.S = {name: "A", sex: "m", f: {}, mem: [], party: ["hero"], nm: {}}; G.set.voice = true; G.set.vpitch = 1; tqSpeak("この せりふは ぜったいに どこにも ない はずの ためしの ぶんです。", "アキト"); return {m, au: window.__au.length}; });
    check(miss.m.length === 1 && miss.au === 0, "q1: 音声が ない せりふは だまる（ブラウザの 声に ならない）");
    check((await p.evaluate(() => window.__ss)) === 0, "q1: ブラウザ標準の 読み上げ声は 一度も つかわれない");
    check(errs.length === 0, "q1: ページの エラー " + errs.slice(0, 2).join(" | "));
    await cx.close();
  }
  for(const g of ["q2", "q3"]){
    if(only.length && !only.includes(g)) continue; const dir = g === "q2" ? "game2/quest2/voice" : "game2/quest3/voice";
    if(!fs.existsSync(path.join(__dirname, "..", dir, "manifest.json"))){ console.log(g, "：音声が まだ ないので、組みこみだけ 確認"); }
    const cx0 = await br.newContext({serviceWorkers: "block"}); await cx0.addInitScript(INIT); await cx0.addInitScript((k) => { localStorage.setItem(k, JSON.stringify({voice: true})); }, g === "q2" ? "areq2_cfg" : "areq3_cfg"); const p = await cx0.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e).split("\n")[0])); await p.goto(BASE + "/game2/" + (g === "q2" ? "quest2" : "quest3") + "/index.html", {waitUntil: "load"}); const cx = cx0;
    await p.waitForFunction(() => window.__q2, null, {timeout: 60000}); await p.waitForTimeout(500);
    check(await p.evaluate(() => !!window.AREVoice), g + ": AREVoice が ある");
    await p.evaluate(() => window.__q2.fast(true)); await p.evaluate(() => window.__q2.begin("テスト", undefined)); await p.waitForTimeout(800);
    const mfile = path.join(__dirname, "..", dir, "manifest.json");
    if(fs.existsSync(mfile) && fs.existsSync("/tmp/vo/" + g + "-lines.json")){
      const C = await cases(g, dir, "/tmp/vo/" + g + "-lines.json"); console.log(g, "声が そろった せりふ", C.full.length, "なまえ入り", C.withName.length, "まだ", C.missing.length);
      await p.evaluate(() => { window.__q2.S.name = "テスト"; window.__q2.S.yomi = "てすと"; AREVoice._moraHave = new Set(["て", "す", "と"]); });
      const say = async (who, text) => { await p.evaluate(({who, text}) => { window.__au = []; window.__q2.ctx.UI.say(who, text); }, {who, text}); let n = -1; for(let i = 0; i < 20; i++){ await p.waitForTimeout(300); const m = await p.evaluate(() => window.__au.length); if(m === n && m > 0) break; n = m; } return voiceSrcs(await p.evaluate(() => window.__au)); };   // 画面の 描画が 重い ので、再生が おわるまで ようすを 見る
      for(const c of C.full.slice(0, 3).concat(C.full.slice(-2))){
        const srcs = await say(c.ln.who === "{name}" ? "テスト" : c.ln.who, c.ln.text); const exp = c.p.segs.map((x) => "/game2/" + (g === "q2" ? "quest2" : "quest3") + "/voice/" + x.f + ".mp3");
        check(JSON.stringify(srcs) === JSON.stringify(exp), g + ": [" + c.ln.who + "] " + c.ln.text.slice(0, 14) + " の 音声 " + JSON.stringify(srcs).slice(0, 80) + " ≠ " + JSON.stringify(exp).slice(0, 80));
      }
      const nm = C.withName[0];
      if(nm){ const srcs = await say(nm.ln.who === "{name}" ? "テスト" : nm.ln.who, nm.ln.text.split("\u0001").join("テスト")); const exp = []; nm.p.segs.forEach((x) => { if(x.name) ["て", "す", "と"].forEach((m) => exp.push("/shared/voice-mora/" + nm.p.fam + "/" + m + ".mp3")); else exp.push("/game2/" + (g === "q2" ? "quest2" : "quest3") + "/voice/" + x.f + ".mp3"); }); check(JSON.stringify(srcs) === JSON.stringify(exp), g + ": なまえ入りの 並び " + JSON.stringify(srcs) + " ≠ " + JSON.stringify(exp)); }
      const off = await p.evaluate(async () => { window.__au = []; const cfgs = JSON.parse(localStorage.getItem("areq2_cfg") || localStorage.getItem("areq3_cfg") || "{}"); return cfgs.voice; }); check(off === true, g + ": せってい（声）が オン");
    }
    check((await p.evaluate(() => window.__ss)) === 0, g + ": ブラウザ標準の 声は つかわれない");
    check(errs.length === 0, g + ": ページの エラー " + errs.slice(0, 2).join(" | "));
    await cx.close();
  }
  await br.close(); console.log("\n声のテスト：OK " + ok + " ／ NG " + ng); process.exit(ng ? 1 : 0);
})().catch((e) => { console.log("例外", e); process.exit(2); });
