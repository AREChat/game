// ドリーム・フロンティア：あるいている ときの 声（パレード じっきょう／ミステリー・マナーの きんこ）を しらべる テスト。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-walkvoice-e2e.js
// しらべる点：
//   1. パレード：ひろばの ちかくで、はじまりから じゅんばんに 6つ 鳴る（出番の ±1びょう）／かさならない／字幕が 声と おなじ
//   2. ひろばから とおく はなれていると 鳴らない／とちゅうから きた ときは すぎた せりふを とばす
//   3. パレードの つぎの 回でも また 6つ 鳴る
//   4. ミステリー：てがかり（とけい・え・ほん）→ 3つめは「そろった」／たりない／まちがえた／ひらいた の 声
//   5. のりものに のったら 声が とまる／声ファイルが ぜんぶ ある／エラーなし
"use strict";
const {chromium} = require("playwright");
const fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8098";
const ROOT = path.join(__dirname, "..", "dream-frontier");
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }
const FAKE = () => {
  window.__au = []; window.__simT = 0; window.__DUR = {}; window.__started = [];
  window.Audio = class {
    constructor(u){ this.src = u; this.volume = 1; this.currentTime = 0; this.duration = NaN; this.paused = true; this.__playing = false; this.__at = null; window.__au.push(this); }
    load(){} play(){ this.paused = false; this.__at = window.__simT + .15; return Promise.resolve(); } pause(){ this.paused = true; this.__playing = false; this.__at = null; }
    addEventListener(){} removeEventListener(){}
  };
  window.__playing = () => window.__au.filter((a) => a.__playing);
  window.__simTick = (t) => {
    window.__simT = t;
    for(const a of window.__au){
      if(a.__at !== null && t >= a.__at){ a.__at = null; a.__playing = true; a.__t0 = t; const f = a.src.split("/").pop().replace(/\.mp3$/, ""); a.__file = f; a.duration = window.__DUR[f] || 2; window.__started.push({f, t}); if(a.onplaying) a.onplaying(); }
      else if(a.__playing && t >= a.__t0 + a.duration){ a.__playing = false; if(a.onended) a.onended(); }
    }
  };
};
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 600}, serviceWorkers: "block"});
  await ctx.addInitScript(FAKE); await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html"); await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(300);
  const D = await page.evaluate(async () => { const m = await import("/dream-frontier/js/df-walkvoice-lines.js"); const f = m.PARADE.concat(Object.values(m.PUZZLE)); for(const L of f) window.__DUR[L.id] = L.d; return {K: m.PARADE_K, P: m.PARADE, Z: m.PUZZLE, files: f.map((L) => L.id), txt: Object.fromEntries(f.map((L) => [L.id, L.tx]))}; });
  cur = "ファイル";
  check(D.files.length === 13 && D.files.every((f) => fs.existsSync(path.join(ROOT, "voice", f + ".mp3")) && fs.statSync(path.join(ROOT, "voice", f + ".mp3")).size > 3000), "声ファイルが たりない");
  check(D.K.length === D.P.length && D.K.every((k, i) => i === 0 || k >= D.K[i - 1] + D.P[i - 1].d), "パレードの 出番が かさなる");
  check(D.K[D.K.length - 1] + D.P[D.P.length - 1].d < 70, "パレード（70びょう）より あとに おわる");

  // パレードを 走らせる：x,z＝いる ばしょ／startK＝はじめの k／cycle＝なんかいめ
  const run = (o) => page.evaluate(async (o) => {
    const G = window.__df.game, VM = await import("/dream-frontier/js/df-voice.js"); VM.voiceReset(); G.mode = "walk"; G.ride = null; G.x = o.x; G.z = o.z; G.sv.stamps.parade = true;
    G.t = 35 + 150 * o.cycle + o.startK; window.__au.length = 0; window.__started.length = 0; window.__simT = 0;
    const I = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false}, out = {st: [], mism: 0, over: 0, steps: 0, caps: 0}; const t0 = G.t;
    for(let i = 0; i < o.steps; i++){
      G.update(.05, I); window.__simTick(G.t); out.steps++;
      const pl = window.__playing(); if(pl.length > 1) out.over++;
      const cap = document.getElementById("dfCap"); const txt = cap ? cap.textContent : "";
      if(pl.length){ const f = pl[0].__file; if(!txt.includes(window.__TX[f] || "§")) out.mism++; else out.caps++; }
    }
    out.st = window.__started.map((x) => [x.f, +(x.t - window.__simT0 || 0).toFixed(1)]); out.t0 = t0; out.k0 = o.startK; out.starts = window.__started.map((x) => x.f); out.kt = window.__started.map((x) => +(x.t - (35 + 150 * o.cycle)).toFixed(1)); return out;
  }, o);
  await page.evaluate((tx) => { window.__TX = tx; }, D.txt);
  cur = "パレード";
  const a = await run({x: 0, z: 12, cycle: 0, startK: 0, steps: 1400});
  check(JSON.stringify(a.starts) === JSON.stringify(D.P.map((L) => L.id)), "6つの せりふが じゅんばんに 鳴らない：" + a.starts);
  a.starts.forEach((f, i) => { const t = a.kt[i]; check(Math.abs(t - D.K[i]) < 1.3, f + " の じこく " + t + "（よてい " + D.K[i] + "）"); });
  check(a.over === 0 && a.mism === 0 && a.caps > 60, "かさなり " + a.over + "／字幕ずれ " + a.mism + "／字幕 " + a.caps);
  cur = "パレード とおく";
  const b = await run({x: 70, z: -70, cycle: 1, startK: 0, steps: 1400}); check(b.starts.length === 0, "とおくで 鳴った：" + b.starts);
  cur = "パレード とちゅうから";
  const c = await run({x: 0, z: 12, cycle: 2, startK: 33, steps: 800});
  check(JSON.stringify(c.starts) === JSON.stringify(D.P.slice(3).map((L) => L.id)), "とちゅうから きた とき：" + c.starts);
  cur = "パレード つぎの回";
  const d = await run({x: 5, z: 20, cycle: 3, startK: 0, steps: 1400}); check(d.starts.length === 6, "つぎの 回で 6つ 鳴らない：" + d.starts.length);
  cur = "パレード おわったあと";
  const e = await run({x: 0, z: 12, cycle: 3, startK: 72, steps: 400}); check(e.starts.length === 0, "パレードが おわった あとに 鳴った：" + e.starts);

  // ミステリー
  cur = "ミステリー";
  const P = await page.evaluate(async () => {
    const G = window.__df.game, VM = await import("/dream-frontier/js/df-voice.js"); VM.voiceReset(); G.mode = "walk"; G.ride = null; G.sv.clues = {}; G.sv.safeOpen = false; G.sv.stamps.puzzle = false;
    G.ui.keypad = (cb) => { G.__kp = cb; return false; }; G.ui.say = () => {}; G.ui.toast = () => {};
    const I = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false}; const out = [];
    const step = (n) => { for(let i = 0; i < n; i++){ G.update(.05, I); window.__simTick(G.t); } };
    const act = (near, label) => { window.__started.length = 0; G.near = near; G.mode = "walk"; G.interact(); step(120); out.push([label, window.__started.map((x) => x.f)]); };
    G.t = 35 + 150 * 20 + 75; window.__simT = G.t; G.x = 90; G.z = 40; window.__au.length = 0;   // パレードが とまっている じかん・ひろばから とおい ところ
    act({kind: "safe"}, "need");
    act({kind: "clue", id: "clock"}, "clock"); act({kind: "clue", id: "picture"}, "picture"); act({kind: "clue", id: "books"}, "books-all");
    act({kind: "safe"}, "keypad"); const cb = G.__kp; window.__started.length = 0; cb("000"); step(100); out.push(["ng", window.__started.map((x) => x.f)]);
    window.__started.length = 0; cb("427"); step(100); out.push(["open", window.__started.map((x) => x.f), G.sv.safeOpen]);
    // おなじ てがかりを もういちど（「そろった」は 1かい だけ）
    act({kind: "clue", id: "clock"}, "clock-again");
    return out;
  });
  const want = {need: ["ann_w_puzzle_need"], clock: ["ann_w_puzzle_clock"], picture: ["ann_w_puzzle_picture"], "books-all": ["ann_w_puzzle_all"], keypad: [], ng: ["ann_w_puzzle_ng"], open: ["ann_w_puzzle_open"]};
  for(const [k, f] of P){ if(want[k]) check(JSON.stringify(f) === JSON.stringify(want[k]), k + "：" + JSON.stringify(f)); }
  check(P.find((x) => x[0] === "open")[2] === true, "きんこが ひらいて いない（CODE が ちがう？）");
  const again = P.find((x) => x[0] === "clock-again")[1]; check(again.length === 1 && again[0] !== "ann_w_puzzle_all", "おなじ てがかりで「そろった」が また 鳴った：" + again);

  // のりものに のると 止まる
  cur = "のりもの";
  const R = await page.evaluate(async () => {
    const G = window.__df.game, VM = await import("/dream-frontier/js/df-voice.js"); VM.voiceReset(); G.mode = "walk"; G.ride = null; G.x = 0; G.z = 12; G.t = 35 + 150 * 5 + 20; G.sv.coins = 999; G._noQueue = true; G._noBoard = true;
    const I = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false}; window.__started.length = 0;
    for(let i = 0; i < 60; i++){ G.update(.05, I); window.__simTick(G.t); }
    const before = window.__started.length; G.board(window.__df.att.find((a) => a.id === "carousel")); const m1 = G.mode;
    for(let i = 0; i < 80; i++){ G.update(.05, I); window.__simTick(G.t); }
    const wv = window.__started.filter((x) => /^ann_w_/.test(x.f)).length;
    return {before, m1, wv, playing: window.__playing().map((a) => a.__file)};
  });
  check(R.m1 === "ride", "のれなかった " + R.m1);
  check(R.playing.every((f) => !/^ann_w_/.test(f)), "のりものに のったのに あるきの 声が 鳴りつづけた：" + R.playing);
  check(errs.length === 0, "ページの エラー: " + errs.slice(0, 3).join(" | "));
  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）"); process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
