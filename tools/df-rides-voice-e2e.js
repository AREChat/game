// ドリーム・フロンティアの「ぜんぶの のりもの」を 1つずつ 最後まで 走らせて、声と 字幕を しらべる テスト。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-rides-voice-e2e.js [のりものID ...]
// やりかた：ブラウザの Audio を「にせもの」にして、ゲームの 時計を 1/20びょうずつ すすめる（本物の 時間は かからない）。
//   声ごとに「読みこみ 0.15びょう → ほんとうの ながさ だけ 鳴って おわる」を まねる。
//   しらべる点：
//     1. 声が 同時に 2つ 鳴らない（いつも 1つ以下）
//     2. 声が 鳴っている間は、字幕が 出ていて、字幕の 文が その声の せりふ と 同じ
//     3. 声が ないのに 字幕だけ 長く 残らない（0.8びょう いない）
//     4. ライドが 最後まで 走って おわる／エラーが 出ない
//     5. せりふが とばされて いない（予定した 声は ぜんぶ 鳴る）／ライドの 外に 声が はみ出さない
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0, cur = ""; const DUMP = {};   // DUMP=/tmp/x.json で、のりものごとの ながさと 声の はじまりの じこくを かきだす（tools/place_ann_extra.py が つかう）
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }

const FAKE = () => {
  window.__au = []; window.__simT = 0; window.__DUR = {}; window.__LOAD = .15; window.__maxPlaying = 0; window.__started = [];
  window.Audio = class {
    constructor(u){ this.src = u; this.volume = 1; this.currentTime = 0; this.duration = NaN; this.paused = true; this.__playing = false; this.__at = null; window.__au.push(this); }
    load(){}
    play(){ this.paused = false; this.__at = window.__simT + window.__LOAD; return Promise.resolve(); }
    pause(){ this.paused = true; this.__playing = false; this.__at = null; }
    addEventListener(){} removeEventListener(){}
  };
  window.__playingList = () => window.__au.filter((a) => a.__playing);
  window.__simTick = (t) => {
    window.__simT = t;
    for(const a of window.__au){
      if(a.__at !== null && t >= a.__at){
        a.__at = null; a.__playing = true; a.__t0 = t; const f = a.src.split("/").pop().replace(/\.mp3$/, ""); a.__file = f;
        a.duration = window.__DUR[f] || 2; window.__started.push({f, t}); window.__maxPlaying = Math.max(window.__maxPlaying, window.__playingList().length);
        if(a.onplaying) a.onplaying();
      } else if(a.__playing && t >= a.__t0 + a.duration){ a.__playing = false; if(a.onended) a.onended(); }
    }
  };
};

(async () => {
  const want = process.argv.slice(2);
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 600}, serviceWorkers: "block"});
  await ctx.addInitScript(FAKE);
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  // ゲームの 画面の くりかえしを とめて、時計は テストが すすめる
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.waitForTimeout(300);

  // 声の ながさ・せりふ表（ファイル名 → [ながさ, せりふ, 字幕なし?]）
  const TAB = await page.evaluate(async () => {
    const T = {}, add = (f, d, tx, nc) => { T[f] = [d, tx, !!nc]; };
    const ch = await import("/dream-frontier/js/df-x-cheese-lines.js"), cs = await import("/dream-frontier/js/df-x-cosmo-scenes.js"), an = await import("/dream-frontier/js/df-announce-lines.js");
    for(const [k, L] of Object.entries(ch.LINES)) add("cheese_" + k, L[2], L[1]);
    cs.CS3.S.forEach((row, i) => row[3].forEach((L, k) => add("cs3_" + String(i).padStart(3, "0") + "_" + k, L[2], L[1])));   // コスモ／たまご：100シーン×6せりふ
    for(const [k, L] of Object.entries(cs.CS3.X)) add("cs3_x_" + k, L[1 + 1], L[1]);
    const sp = await import("/dream-frontier/js/df-x-splash-lines.js"), spm = await import("/dream-frontier/js/df-x-splash.js");
    for(const [k, L] of Object.entries(sp.SPLASH_LINES)) add("spl_" + k, L[2], L[1]);
    for(const [k, ls] of Object.entries(an.ANN_LINES)) for(const L of ls) add(L.id, L.d, L.tx, L.nc);
    { const th = await import("/dream-frontier/js/df-x-thrill-lines.js"); for(const [k, L] of Object.entries(th.TL)) if(/^(tw|gh)_/.test(k)) add(k, L[2], L[1]); }
    if(an.ANN_END) for(const [k, L] of Object.entries(an.ANN_END)) if(L && L.id) add(L.id, L.d, L.tx, L.nc);
    window.__TAB = T; for(const [f, v] of Object.entries(T)) window.__DUR[f] = v[0];
    const annN = Object.fromEntries(Object.entries(an.ANN_LINES).map(([k, v]) => [k, v.length])); annN.splash = spm.schedule().length; { const gp = await import("/dream-frontier/js/df-x-ghostpre.js"), gg = await import("/dream-frontier/js/df-ghost.js"); const gt = await import("/dream-frontier/js/df-x-ghostour.js"), sea = gg.ghostSeason({}); annN.ghost = gp.SEQ[sea].length + gt.plan(sea).E.length; }   // まえぶたい ＋ おやしき ツアー（かいせつ＋おばけの こ）   // バードスプラッシュは 自前の 声（69本）
    return {n: Object.keys(T).length, ann: annN};
  });
  check(TAB.n > 150, "せりふ表の 数: " + TAB.n);

  const ids0 = await page.evaluate(() => window.__df.att.filter((a) => a.kind !== "show" && a.kind !== "quest").map((a) => a.id));
  const ids = ids0.flatMap((x) => x === "cosmo" ? ["c3", "e3", "c5", "e5"].map((p) => "cosmo@" + p) : [x]);   // コスモクルーズは 4パターン（かけらあつめ／たまごとどけ × 3・5分）を ぜんぶ しらべる
  console.log("のりもの " + ids.length + " こ：" + ids.join(" "));
  for(const id of ids){
    if(want.length && !want.includes(id.split("@")[0]) && !want.includes(id)) continue;
    cur = id; const e0 = errs.length;
    const r = await page.evaluate(async (idp) => {
      const [id, pat] = idp.split("@"), G = window.__df.game, a = window.__df.att.find((x) => x.id === id), TAB = window.__TAB; G._cosPat = pat || null;
      const VM = await import("/dream-frontier/js/df-voice.js"); VM.voiceReset();
      G.sv.coins = 99999; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true;
      window.__au.length = 0; window.__started.length = 0; window.__maxPlaying = 0;
      const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
      G.board(a);
      if(G.mode !== "ride") return {err: "のれなかった（mode=" + G.mode + "）"};
      const out = {steps: 0, simT0: G.t, mism: [], capNoVoiceMax: 0, maxPlaying: 0, overlapAt: null, subs: 0, ended: false};
      let gap = 0, lastCapText = null;
      const LIMIT = 16000;
      while(G.mode === "ride" && out.steps < LIMIT){
        G.update(.05, INP); window.__simTick(G.t); out.steps++;
        const R = G.ride; if(!R) break;
        const pl = window.__playingList(); if(pl.length > out.maxPlaying) out.maxPlaying = pl.length;
        if(pl.length > 1 && !out.overlapAt) out.overlapAt = {t: +(G.t - out.simT0).toFixed(1), files: pl.map((x) => x.__file)};
        const cap = R.cap, capOn = !!(cap && G.t < cap.until);
        if(pl.length){
          const f = pl[0].__file, ent = TAB[f];
          if(ent && !ent[2]){
            if(!capOn) out.mism.push({t: +(G.t - out.simT0).toFixed(1), f, why: "声が 鳴っているのに 字幕が ない"});
            else if(cap.text !== ent[1]) out.mism.push({t: +(G.t - out.simT0).toFixed(1), f, why: "字幕の 文が ちがう: " + cap.text});
          }
          gap = 0;
        } else if(capOn){ gap += .05; if(gap > out.capNoVoiceMax) out.capNoVoiceMax = gap; } else gap = 0;
        if(capOn && cap.text !== lastCapText){ lastCapText = cap.text; out.subs++; }
      }
      out.ended = G.mode !== "ride"; out.dur = +(G.t - out.simT0).toFixed(1);
      // おわったあと：声が のこって いないか
      for(let i = 0; i < 40; i++){ G.update(.05, INP); window.__simTick(G.t); }
      out.afterRide = window.__playingList().filter((x) => !/^ann_end_/.test(x.__file || x.src.split("/").pop())).length; out.mode = G.mode;
      out.log = VM.voiceState().log; out.startedT = window.__started.map((x) => [x.f, +(x.t - out.simT0).toFixed(2)]); out.started = window.__started.map((x) => x.f); out.uniq = new Set(out.started).size;
      return out;
    }, id);
    if(r.err){ check(false, r.err); continue; }
    if(process.env.DUMP){ DUMP[id] = {dur: r.dur, lines: r.startedT}; }
    const endAudio = r.started.filter((f) => /^ann_end_/.test(f)); r.started = r.started.filter((f) => !/^ann_end_/.test(f)); r.uniq = new Set(r.started).size;
    check(endAudio.length <= 1, id + " おわりの ひとことが 2回 鳴った");
    const tag = id + "（" + r.dur + "びょう, 声 " + r.started.length + "本）";
    check(r.ended, tag + " ライドが おわらない（" + r.steps + " ステップ）");
    check(r.maxPlaying <= 1, tag + " 声が かさなった：" + JSON.stringify(r.overlapAt));
    check(r.mism.length === 0, tag + " 字幕と 声が ずれ：" + JSON.stringify(r.mism.slice(0, 3)) + "（" + r.mism.length + " か所）");
    check(r.capNoVoiceMax <= .85, tag + " 声が ないのに 字幕だけ " + r.capNoVoiceMax.toFixed(2) + "びょう のこった");
    check(r.afterRide === 0, tag + " ライドが おわったあとも（おわりの ひとこと いがいの）声が 鳴っている");
    const ncN = Object.keys(TAB.T || {}).length;
    check(r.started.length === r.uniq, tag + " おなじ せりふが 2回 鳴った：" + r.started.filter((x, i) => r.started.indexOf(x) !== i).join(","));
    check(errs.length === e0, tag + " エラー：" + errs.slice(e0, e0 + 2).join(" | "));
    // 声が 場面より おくれすぎていないか：セリフの 出番から 鳴りはじめるまでの 待ち（ほかの 声が 話している間 待つ）
    const late = (r.log || []).filter((x) => x.wait > 1.0);
    if(late.length && process.env.DEBUG_LATE){ const L = r.log || []; for(const x of late){ const i = L.indexOf(x); console.log("   遅れ:", JSON.stringify(L.slice(Math.max(0, i - 3), i + 1))); } }
    check(late.length === 0, tag + " 声の 待ちが 1びょう こえ：" + late.slice(0, 4).map((x) => x.file + " " + x.wait + "s").join(", ") + "（" + late.length + "本）");
    const exp = TAB.ann[id.split("@")[0]];
    if(/^splash/.test(id)) check(r.started.length >= 40 && r.started.length <= 120, tag + " 声の 数（おはなし1わ）：" + r.started.length);
    else if(exp) check(r.started.length === exp, tag + " 声の 数が ちがう（予定 " + exp + "本）");
    else check(r.started.length >= 8, tag + " 声が すくなすぎる（" + r.started.length + "本）");
    console.log("  " + tag + " 字幕 " + r.subs + "回 さいだい同時 " + r.maxPlaying + (r.mism.length ? " ずれ " + r.mism.length : ""));
  }
  check(errs.length === 0, "ページの エラー: " + errs.slice(0, 3).join(" | "));
  if(process.env.DUMP) require("fs").writeFileSync(process.env.DUMP, JSON.stringify(DUMP));
  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）");
  process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
