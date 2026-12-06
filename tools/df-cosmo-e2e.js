// ドリーム・フロンティア「コスモクルーズ」（2026-11-30 に「ほしのたまご」を とうごう：かけらあつめ／たまごとどけ × 3分／5分 の 4パターン）を しらべる テスト。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-cosmo-e2e.js [quick]
//   quick を つけると 100シーンの スモークを 6ライド（18シーン）に へらす。
// しらべる点：
//   A. データ：100シーン×6せりふ・56この とくべつな せりふ・声ファイル（mp3）が ぜんぶ ある／なまえが かぶらない／漢字・英数字が ない
//   B. 100シーン スモーク：ぜんぶの シーンを おまかせ そうじゅうで 1分ずつ 走らせ、カメラ・しょくぶつ（dyn）が NaN に ならない／星を あつめる／エラーが ない
//   C. コスモクルーズ ＝ 3シーン・180びょう／ほしのたまご ＝ 5シーン・300びょう＋たまごが われる／ちがう 3・5シーン／まえの ライドの シーンを さける
//   D. 手うごき：←→↑↓ で ふねが うごく（はしで とまる）／A で ブースト（3びょうの クールダウン）／Fn（esc）で おりられる
//   E. シーン えらび：ぜんぶ みつけた シーン だらけでも「まだの シーン」が えらばれやすい／おなじ ライド内で かぶらない
//   F. スマホ（たて・よこ・ちいさい 画面）：HUD が 画面の 中に おさまり、かさならない／よこスクロールが 出ない
//   G. おりたあと：HUD・クラス・声が のこらない／ごほうび（コイン）が 入る／ずかん（スタンプ）に のる
"use strict";
const {chromium} = require("playwright");
const fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8098";
const QUICK = process.argv.includes("quick");
const ROOT = path.join(__dirname, "..", "dream-frontier");
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }

const FAKE = () => {
  window.__DUR = {}; window.__au = []; window.__simT = 0;
  window.Audio = class {
    constructor(u){ this.src = u; this.volume = 1; this.currentTime = 0; this.duration = NaN; this.paused = true; this.__playing = false; this.__at = null; window.__au.push(this); }
    load(){} play(){ this.paused = false; this.__at = window.__simT + .15; return Promise.resolve(); } pause(){ this.paused = true; this.__playing = false; this.__at = null; }
    addEventListener(){} removeEventListener(){}
  };
  window.__playing = () => window.__au.filter((a) => a.__playing);
  window.__simTick = (t) => {
    window.__simT = t;
    for(const a of window.__au){
      if(a.__at !== null && t >= a.__at){ a.__at = null; a.__playing = true; a.__t0 = t; const f = a.src.split("/").pop().replace(/\.mp3$/, ""); a.__file = f; a.duration = window.__DUR[f] || 2; if(a.onplaying) a.onplaying(); }
      else if(a.__playing && t >= a.__t0 + a.duration){ a.__playing = false; if(a.onended) a.onended(); }
    }
  };
};

(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 600}, serviceWorkers: "block"});
  await ctx.addInitScript(FAKE);
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.waitForTimeout(300);

  // ===== A. データ =====
  cur = "A:データ";
  const D = await page.evaluate(async () => {
    const m = await import("/dream-frontier/js/df-x-cosmo-scenes.js"), S = m.CS3.S, X = m.CS3.X;
    const T = {}; S.forEach((row, i) => row[3].forEach((L, k) => { T["cs3_" + String(i).padStart(3, "0") + "_" + k] = L[2]; })); for(const [k, L] of Object.entries(X)) T["cs3_x_" + k] = L[2];
    window.__DUR = Object.assign(window.__DUR, T);
    const bad = []; const who = new Set(); let maxLen = 0, minDur = 99, maxDur = 0;
    S.forEach((row, i) => { if(row[3].length !== 6) bad.push("シーン" + i + " せりふ " + row[3].length); for(const L of row[3]){ who.add(L[0]); maxLen = Math.max(maxLen, L[1].length); minDur = Math.min(minDur, L[2]); maxDur = Math.max(maxDur, L[2]); if(/[A-Za-z0-9]/.test(L[1])) bad.push("英数字 " + L[1]); if(/[一-龥]/.test(L[1])) bad.push("漢字 " + L[1]); if(!(L[2] > .3 && L[2] < 9)) bad.push("ながさ " + L[1]); } if(/[一-龥A-Za-z0-9]/.test(row[0])) bad.push("なまえ " + row[0]); });
    for(const [k, L] of Object.entries(X)){ if(/[A-Za-z0-9一-龥]/.test(L[1])) bad.push("X " + k + " " + L[1]); }
    const SD = S.filter(Boolean); return {n: SD.length, names: new Set(SD.map((r) => r[0])).size, xk: Object.keys(X), files: Object.keys(T), bad, who: [...who], maxLen, minDur, maxDur};
  });
  check(D.n === 109, "シーン数（100 + ものがたり 9） " + D.n);
  check(D.names === 109, "シーンの なまえが かぶる：ユニーク " + D.names);
  check(D.bad.length === 0, "データの もんだい：" + D.bad.slice(0, 4).join(" / "));
  const need = ["ci0", "ci1", "ci2", "ei0", "ei1", "ei2", "co0", "co1", "co2", "eo0", "eo1", "eo2", "eo3", "eo4", "h0", "h1", "h2", "h3"];
  for(let i = 0; i < 6; i++) need.push("w" + i); for(let i = 0; i < 16; i++){ const n = "i" + String(i).padStart(2, "0"); need.push(n + "a", n + "b"); }
  check(need.every((k) => D.xk.includes(k)), "とくべつな せりふが たりない：" + need.filter((k) => !D.xk.includes(k)).join(","));
  const miss = D.files.filter((f) => !fs.existsSync(path.join(ROOT, "voice", f + ".mp3")));
  check(miss.length === 0, "声ファイルが ない " + miss.length + "本：" + miss.slice(0, 4).join(","));
  const tiny = D.files.filter((f) => fs.existsSync(path.join(ROOT, "voice", f + ".mp3")) && fs.statSync(path.join(ROOT, "voice", f + ".mp3")).size < 3000);
  check(tiny.length === 0, "声ファイルが ちいさすぎる（こわれて いる？）：" + tiny.slice(0, 4).join(","));
  check(D.who.every((w) => ["po", "do", "cmd", "pico", "gf", "gov"].includes(w)), "しらない だれ：" + D.who.join(","));
  console.log("  A: シーン " + D.n + "・声 " + D.files.length + "本・せりふ さいだい " + D.maxLen + "もじ・ながさ " + D.minDur + "〜" + D.maxDur + "びょう");

  // ===== E. シーン えらび（ライドを うごかす まえに）=====
  cur = "E:シーンえらび";
  const E = await page.evaluate(async () => {
    const m = await import("/dream-frontier/js/df-x-cosmo.js");
    const mk = (mask, last) => ({sv: {cs3Seen: mask, cs3Last: last || []}, _cs3Pick: null});
    const mask = "1".repeat(90) + "0".repeat(10); let unseen = 0, tot = 0, dup = 0, inLast = 0;
    for(let i = 0; i < 400; i++){ const g = mk(mask, [3, 4, 5]), o = m.pickScenes(g, 5); tot += o.length; unseen += o.filter((x) => x >= 90).length; if(new Set(o).size !== o.length) dup++; if(o.some((x) => [3, 4, 5].includes(x))) inLast++; }
    const all = {}; for(let i = 0; i < 2000; i++) for(const x of m.pickScenes(mk("0".repeat(100)), 3)) all[x] = (all[x] || 0) + 1;
    const g2 = mk("0".repeat(100)); g2._cs3Pick = [7, 8, 9]; const forced = m.pickScenes(g2, 3);
    const g3 = {sv: {cs3Seen: null, cs3Last: null}}; const bad = m.pickScenes(g3, 3);
    return {frac: unseen / tot, dup, inLast, cover: Object.keys(all).length, forced, bad};
  });
  check(E.frac > .2, "まだの シーンが えらばれやすい はず：" + E.frac.toFixed(2) + "（ふつうは 0.10）");
  check(E.dup === 0, "おなじ ライドで シーンが かぶった " + E.dup + "回");
  check(E.inLast === 0, "まえの ライドの シーンが また えらばれた " + E.inLast + "回");
  check(E.cover === 100, "100シーンの うち えらばれた のは " + E.cover);
  check(JSON.stringify(E.forced) === "[7,8,9]", "テスト用の 固定が きかない");
  check(Array.isArray(E.bad) && E.bad.length === 3 && new Set(E.bad).size === 3, "セーブが からでも 3シーン えらべる");
  console.log("  E: まだの シーン えらばれ率 " + (E.frac * 100).toFixed(0) + "%・全100シーン えらばれ得る " + E.cover);

  // ===== ライドを 1回 走らせる ヘルパ =====
  // opts: {id, picks, auto, steps(最大), onStep(G,R,i)}
  const runRide = (opts) => page.evaluate(async (o) => {
    const G = window.__df.game, a = window.__df.att.find((x) => x.id === o.id), VM = await import("/dream-frontier/js/df-voice.js"); VM.voiceReset();
    G.sv.coins = o.coins === undefined ? 1000 : o.coins; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto(!!o.auto); window.__au.length = 0;
    G._cs3Pick = o.picks || null; G._cosPat = o.pat || "c3"; let coin0 = 0;
    const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
    G.board(a); if(G.mode !== "ride") return {err: "のれなかった mode=" + G.mode}; coin0 = G.sv.coins;   // ふね代を はらった あと から ごほうびを はかる
    const R = G.ride, out = {ids: R.ids.slice(), n: R.n, steps: 0, t0: G.t, kinds: [], names: [], nan: 0, maxD: 0, dynBad: 0, camBad: 0, stars: 0, hits: 0, sceneStars: [], sceneHits: [], hatchT: null, overlap: 0, hud: ""};
    out.pals = (R.pals || []).slice(); out.skies = (R.skies || []).slice(); out.hudTexts = [];
    const inp = o.inp ? Object.assign(INP, o.inp) : INP; let lastSi = -1, prevStars = 0, prevHits = 0, D = [], curEv = 0, prevEv = 0; out.evFired = 0;
    while(G.mode === "ride" && out.steps < (o.steps || 16000)){
      G.update(.05, inp); window.__simTick(G.t); out.steps++; const R2 = G.ride; if(!R2) break;
      if(R2.si !== lastSi){ out.evFired += (lastSi >= 0 ? prevEv : 0); if(lastSi >= 0){ out.sceneStars.push(0 - prevStars); out.sceneHits.push(R2.hits - prevHits); } prevStars = 0; prevHits = R2.hits; lastSi = R2.si; prevEv = 0; out.kinds.push(R2.S.kind); out.names.push(R2.S.name); }
      if(R2.S && R2.S.evs){ prevEv = R2.S.evs.filter((e) => e.fired).length; }
      if(![R2.px, R2.py, R2.z, R2.fov, R2.u].every(Number.isFinite)) out.nan++;
      if(out.steps % 200 === 0 && R2.h && R2.h.top) out.hudTexts.push(R2.h.top.textContent);
      if(window.__playing().length > 1) out.overlap++; out.curStars = 0 - prevStars; out.curHits = R2.hits - prevHits;
      if(R2.hatched && out.hatchT === null) out.hatchT = +(G.t - out.t0).toFixed(1);
      if(out.steps % 10 === 0 && R2.xm && R2.S){
        D = []; try{ R2.xm.dyn(G, R2, D); const c = R2.xm.camera(G, R2); if(![c.eye[0], c.eye[1], c.eye[2], c.yaw, c.pitch, c.fov, c.roll].every(Number.isFinite)) out.camBad++; }catch(e){ out.dynErr = String(e); out.dynBad++; }
        out.maxD = Math.max(out.maxD, D.length); for(const d of D){ if(![d.x, d.y, d.z].every(Number.isFinite)){ out.dynBad++; break; } }
        if(o.onStep) try{ eval(o.onStep); }catch(e){ out.onStepErr = String(e); }
      }
    }
    if(lastSi >= 0){ out.sceneStars.push(out.curStars); out.sceneHits.push(out.curHits); }
    out.finalStars = 0; out.starObjs = 0; out.evFired += prevEv; out.shouts = window.__au.filter((a) => a.__file && /cs3_x_z/.test(a.__file)).length;
    out.dur = +(G.t - out.t0).toFixed(1); out.ended = G.mode !== "ride"; out.mode = G.mode; out.coinGain = G.sv.coins - coin0;
    for(let i = 0; i < 40; i++){ G.update(.05, INP); window.__simTick(G.t); }
    out.seen = (G.sv.cs3Seen.match(/1/g) || []).length; out.last = G.sv.cs3Last; out.after = {xh: document.querySelectorAll(".xh").length, cls: document.body.classList.contains("x-cosmo"), playing: window.__playing().length, mode: G.mode};
    return out;
  }, opts);

  // ===== B. 100シーン スモーク（おまかせ そうじゅう）=====
  cur = "B:100シーン";
  const groups = []; for(let i = 0; i < 100; i += 3) groups.push([i, (i + 1) % 100, (i + 2) % 100]);   // 34ライド＝102シーン（のこり 2つは さいしょの 2つと かさなる）
  const gs = QUICK ? groups.filter((_, i) => i % 6 === 0) : groups;
  const kindCount = {}; let totStars = 0, totHits = 0, zeroStar = [], badScenes = [], sceneN = 0;
  for(const g of gs){
    const r = await runRide({id: "cosmo", picks: g, auto: true});
    if(r.err){ check(false, r.err); continue; }
    r.names.forEach((nm, k) => { kindCount[r.kinds[k]] = (kindCount[r.kinds[k]] || 0) + 1; sceneN++; if(!r.sceneStars[k]) zeroStar.push(g[k] + "「" + nm + "」"); });
    totStars += r.sceneStars.reduce((a, b) => a + b, 0); totHits += r.sceneHits.reduce((a, b) => a + b, 0);
    check(r.nan === 0, "[" + g + "] ふねの すうち NaN " + r.nan);
    check(r.dynBad === 0 && r.camBad === 0, "[" + g + "] dyn/camera の えらー " + r.dynBad + "/" + r.camBad + " " + (r.dynErr || ""));
    check(!r.onStepErr, "[" + g + "] " + r.onStepErr);
    check(r.ended && r.dur > 179 && r.dur < 190, "[" + g + "] 3シーンの ながさ " + r.dur);
    check(JSON.stringify(r.ids) === JSON.stringify(g), "[" + g + "] えらんだ シーンが ちがう " + r.ids);
    check(r.maxD > 20, "[" + g + "] えが すくなすぎる（dyn " + r.maxD + "）");
    check(r.overlap === 0, "[" + g + "] 声が かさなった " + r.overlap + "ステップ");
    if(errs.length) badScenes.push(g + ":" + errs.slice(0, 1)), errs.length = 0;
  }
  check(badScenes.length === 0, "スモーク中の ページ エラー：" + badScenes.slice(0, 2).join(" | "));
  check(!totHits || totHits / sceneN < 2, "おまかせ そうじゅうが ぶつかりすぎ：" + totHits + "回/" + sceneN + "シーン");
  console.log("  B: " + sceneN + "シーン スモーク・かたち " + Object.entries(kindCount).map(([k, v]) => k + v).join(" ") + "・星 " + totStars + "・ぶつかり " + totHits);
  if(!QUICK) check(Object.keys(kindCount).length === 20 && Object.values(kindCount).every((v) => v >= 5), "20しゅの かたちが それぞれ 5シーン いじょう");

  // ===== C. コスモクルーズ（3分）／ほしのたまご（5分）=====
  cur = "C:コスモ3分";
  await page.evaluate(() => { const g = window.__df.game; g.sv.cs3Seen = "0".repeat(100); g.sv.cs3Last = []; g.sv.cs3All = 0; });
  const c1 = await runRide({id: "cosmo", coins: 1000});
  check(!c1.err && c1.n === 3 && c1.ids.length === 3 && new Set(c1.ids).size === 3, "3シーン えらぶ：" + JSON.stringify(c1.ids));
  check(c1.ended && c1.dur >= 180 && c1.dur <= 186, "コスモクルーズは 3分：" + c1.dur + "びょう");
  check(c1.coinGain > 0, "ごほうびが 入らない（コイン " + c1.coinGain + "）");
  check(c1.hudTexts.length > 5 && c1.hudTexts.every((t) => !/[⭐★☆]/.test(t) && !/みつけた/.test(t)), "コスモクルーズの HUD に ★／みつけた が ある");
  check(c1.evFired >= 3 * 5, "パイロットの あばれが すくない：" + c1.evFired + "かい");
  check(c1.shouts >= 3, "ひめいの せりふが すくない：" + c1.shouts);
  check(c1.starObjs === 0, "★の ひろいものが のこっている");
  check(new Set(c1.pals).size === 3 && new Set(c1.skies).size === 3, "3シーンの そらの いろ／みせものが ダブった：" + c1.pals + " / " + c1.skies);
  check(c1.seen === 3, "はじめての シーンの きろく：" + c1.seen);
  check(JSON.stringify(c1.last) === JSON.stringify(c1.ids), "cs3Last が ちがう");
  check(c1.after.xh === 0 && !c1.after.cls && c1.after.playing === 0 && ["walk", "dismount"].includes(c1.after.mode), "おりたあと のこりもの：" + JSON.stringify(c1.after));
  check(c1.overlap === 0, "声が かさなった " + c1.overlap);
  const c1b = await runRide({id: "cosmo", coins: 1000});
  check(c1b.ids.every((x) => !c1.ids.includes(x)), "つぎの ライドで まえの シーンが また でた：" + c1.ids + " → " + c1b.ids);
  console.log("  C: コスモ " + c1.dur + "びょう " + c1.names.join(" → ") + " ／ つぎ " + c1b.names.join(" → "));

  cur = "C:たまご5分";
  const c2 = await runRide({id: "cosmo", pat: "e5", coins: 1000});
  check(!c2.err && c2.n === 5 && c2.ids.length === 5 && new Set(c2.ids).size === 5, "5シーン えらぶ：" + JSON.stringify(c2.ids));
  check(c2.ended && c2.dur >= 300 && c2.dur <= 306, "たまごとどけ（5シーン）は 5分：" + c2.dur + "びょう");
  check(c2.hatchT !== null && c2.hatchT > 240 && c2.hatchT < 296, "たまごが われる じこく：" + c2.hatchT);
  check(c2.kinds.length === 5 && c2.overlap === 0, "声が かさなった " + c2.overlap);
  check(c2.coinGain > 0, "ごほうびが 入らない");
  // ほしのたまごは「★を とる」ゲームでは ない：かけらは ならばず、HUD にも ★が 出ない／場面ごとに そらの いろ・みせもの・かたちが ぜんぶ ちがう
  check(c2.sceneStars.length === 5 && c2.sceneStars.every((x) => x === 0), "ほしのたまごで ★が ふえた：" + c2.sceneStars);
  check(c2.hudTexts.length > 5 && c2.hudTexts.every((t) => !/[⭐★☆]/.test(t)), "ほしのたまごの HUD に ★が ある：" + c2.hudTexts.find((t) => /[⭐★☆]/.test(t)));
  check(c2.pals.length === 5 && new Set(c2.pals).size === 5, "5シーンの そらの いろが ダブった：" + c2.pals);
  check(c2.skies.length === 5 && new Set(c2.skies).size === 5, "5シーンの そらの みせものが ダブった：" + c2.skies);
  check(new Set(c2.kinds).size === 5, "5シーンの かたちが ダブった：" + c2.kinds);
  const sk = await page.evaluate(async () => { const m = await import("/dream-frontier/js/df-x-cosmo.js"), out = []; for(let i = 0; i < 300; i++){ const o = m.pickScenes({sv: {cs3Seen: "0".repeat(100), cs3Last: []}, _cs3Pick: null}, 5); if(new Set(o.map((x) => x % 20)).size !== 5) out.push(o.join(",")); } return out; });
  check(sk.length === 0, "えらんだ 5シーンに おなじ かたちが まざった：" + sk.slice(0, 3).join(" | "));
  check(c2.after.xh === 0 && !c2.after.cls && ["walk", "dismount"].includes(c2.after.mode), "おりたあと のこりもの：" + JSON.stringify(c2.after));
  console.log("  C: たまご " + c2.dur + "びょう われる " + c2.hatchT + "びょう " + c2.names.join(" → "));
  // ぜんぶ みつけた とき +150（いちど だけ）
  const full = await page.evaluate(() => { const g = window.__df.game; g.sv.cs3Seen = "1".repeat(99) + "0"; g.sv.cs3All = 0; return true; });
  const c3 = await runRide({id: "cosmo", picks: [99, 0, 1], coins: 100});
  check(c3.coinGain >= 150, "100シーン コンプリートの +150：" + c3.coinGain);
  const c4 = await runRide({id: "cosmo", picks: [99, 0, 1], coins: 100});
  check(c4.coinGain < 100, "コンプリートの ごほうびが 2回 出た：" + c4.coinGain);

  // ===== C2. 4パターン（かけらあつめ／たまごとどけ × 3分／5分）と とうごう =====
  cur = "C2:パターン";
  const info = await page.evaluate(async () => { const m = await import("/dream-frontier/js/df-x-cosmo.js"), G = window.__df.game; const ids = window.__df.att.map((a) => a.id);
    const o = {pats: m.PATS.map((q) => q.id + ":" + q.mode + ":" + q.n), ids: ids.includes("egg") ? "egg が のこっている" : "ok", cosmoScenes: window.__df.att.find((a) => a.id === "cosmo").scenes, stampsN: (await import("/dream-frontier/js/df-data.js")).STAMPS.length};
    // えらびかた：ちがう パターンが 出やすい／決めうちが きく
    const cnt = {}; G.sv.cosPatSeen = "11111"; G.sv.cosPatLast = "e3"; for(let i = 0; i < 400; i++){ const q = m.pickPat({sv: G.sv, _cosPat: null}); cnt[q.id] = (cnt[q.id] || 0) + 1; } o.cntLast = cnt;
    const cnt2 = {}; G.sv.cosPatSeen = "11110"; G.sv.cosPatLast = null; for(let i = 0; i < 800; i++){ const q = m.pickPat({sv: G.sv, _cosPat: null}); cnt2[q.id] = (cnt2[q.id] || 0) + 1; } o.cntNew = cnt2;
    o.forced = m.pickPat({sv: G.sv, _cosPat: "c5"}).id; G.sv.cosPatSeen = "00000"; G.sv.cosPatLast = null; return o; });
  check(JSON.stringify(info.pats) === JSON.stringify(["s3:cruise:3", "c3:cruise:3", "e3:egg:3", "c5:cruise:5", "e5:egg:5"]), "4パターン：" + info.pats);
  check(info.ids === "ok", "のりもの一覧：" + info.ids);
  check(info.stampsN === 27, "スタンプは 27こ：" + info.stampsN);
  check(!info.cntLast.e3 && Object.keys(info.cntLast).length === 4, "まえと おなじ パターンは さける：" + JSON.stringify(info.cntLast));
  check((info.cntNew.e5 || 0) > 800 * .4, "まだの パターンが 出やすい：" + JSON.stringify(info.cntNew));
  check(info.forced === "c5", "決めうちが きかない");
  for(const [pt, nn, mode] of [["c5", 5, "cruise"], ["e3", 3, "egg"], ["s3", 3, "cruise"]]){
    cur = "C2:" + pt;
    const r = await runRide({id: "cosmo", pat: pt, coins: 1000});
    check(!r.err && r.n === nn && r.ids.length === nn && new Set(r.ids).size === nn, pt + "：" + nn + "シーン えらぶ " + JSON.stringify(r.ids));
    check(r.ended && r.dur >= nn * 60 && r.dur <= nn * 60 + 6, pt + "：" + (nn * 60) + "びょう：" + r.dur);
    check(r.overlap === 0 && r.kinds.length === nn, pt + "：声が かさなった " + r.overlap);
    if(mode === "egg"){ check(r.hatchT !== null && r.hatchT > nn * 60 - 62 && r.hatchT < nn * 60 - 4, pt + "：たまごが われる じこく " + r.hatchT); check(r.sceneStars.every((x) => x === 0) && r.hudTexts.every((t) => !/[⭐★☆]/.test(t)), pt + "：★が ふえた／HUD に ★"); }
    else { check(r.hatchT === null, pt + "：たまごが われた"); check(r.hudTexts.every((t) => !/[⭐★☆]/.test(t)), pt + "：HUD に ★が ある"); check(r.coinGain >= 4, pt + "：ロングの ごほうび +4 が ない " + r.coinGain); }
    check(r.after.xh === 0 && !r.after.cls && ["walk", "dismount"].includes(r.after.mode), pt + "：おりたあと のこりもの " + JSON.stringify(r.after));
    console.log("  C2: " + pt + " " + r.dur + "びょう " + (r.hatchT !== null ? "われる " + r.hatchT + "びょう " : "") + r.names.join(" → "));
  }
  // はじめての ミッションの きろく（+3）／セーブの ひっこし（ほしのたまごの スタンプ・きろくを コスモに）
  const mg = await page.evaluate(async () => {
    const G = window.__df.game; G.sv.cosPatSeen = "00000"; G.sv.cosPatLast = null; G.sv.cs3Seen = "0".repeat(100); G.sv.cs3All = 0;
    const r1 = {}; const I = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false}, a = window.__df.att.find((x) => x.id === "cosmo");
    for(const pat of ["e3", "e3"]){ G.sv.coins = 1000; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G._cs3Pick = pat === "e3" ? [10, 11, 12] : null; G._cosPat = pat; G.board(a); const c0 = G.sv.coins; let n = 0; while(G.mode === "ride" && n++ < 4000) G.update(.05, I); (r1[pat] = r1[pat] || []).push(G.sv.coins - c0); G.sv.cs3Seen = "0".repeat(100); }
    r1.seen = G.sv.cosPatSeen; r1.last = G.sv.cosPatLast; return r1; });
  check(mg.seen === "00100" && mg.last === "e3", "ミッションの きろく：" + mg.seen + " / " + mg.last);
  check(mg.e3.length === 2 && mg.e3[0] - mg.e3[1] >= 3 - 1 && mg.e3[0] - mg.e3[1] <= 3 + 1, "はじめての ミッションの +3：" + mg.e3);
  const mig = await page.evaluate(async () => { const m = await import("/dream-frontier/js/df-game.js"); const AV = (await import("/dream-frontier/js/df-data.js")).ATTR_VER; const f = m.__migrate; if(!f) return {err: "__migrate なし"};
    const a = f({stampVer: {cosmo: AV.cosmo, shoot: AV.shoot}, stamps: {egg: true, shoot: true}, bd: {egg: 3, cosmo: 2}, best_egg: 40, best_cosmo: 10, tk_egg: 2, mig1: 1, mig2: 1}), b = f({stamps: {cosmo: true}, stampVer: {cosmo: AV.cosmo}, mig1: 1, mig2: 1}), c = f({stamps: {}, bd: {egg: 1}, mig1: 1, mig2: 1});
    const v1 = f({stamps: {cosmo: true, drop: true, aurora: true, cheese: true, ghost: true, splash: true}, stampVer: {aurora: AV.aurora}, mig1: 1, mig2: 1, mig3: 1}), v2 = f(JSON.parse(JSON.stringify(v1)));
    return {a, b, c, v1, v2}; });
  if(mig.err) check(false, mig.err); else {
    check(mig.a.stamps.cosmo === true && !("egg" in mig.a.stamps) && mig.a.stamps.shoot === true, "ひっこし：たまごの スタンプ → コスモ " + JSON.stringify(mig.a.stamps));
    check(mig.a.bd.cosmo === 5 && !("egg" in mig.a.bd) && mig.a.best_cosmo === 40 && !("best_egg" in mig.a) && !("tk_egg" in mig.a), "ひっこし：きろく " + JSON.stringify(mig.a));
    check(mig.a.cosPatSeen === "0101", "ひっこし：たまごとどけ を あそんだ ことに " + mig.a.cosPatSeen);
    check(mig.b.stamps.cosmo === true && mig.b.cosPatSeen === undefined, "ひっこし：えほん なしの ひとは そのまま " + JSON.stringify(mig.b));
    check(!mig.v1.stamps.cosmo && !mig.v1.stamps.drop && !mig.v1.stamps.cheese && !mig.v1.stamps.ghost && !mig.v1.stamps.splash && mig.v1.stamps.aurora === true, "アトラクション更新：✓が はずれる ものと のこる もの " + JSON.stringify(mig.v1.stamps));
    check(JSON.stringify(mig.v1.stampVer) === JSON.stringify(mig.v2.stampVer) && mig.v2.stamps.aurora === true, "アトラクション更新：2回めは なにも かわらない");
    check(mig.c.cosPatSeen === "0101" && !("egg" in mig.c.bd), "ひっこし：あそんだ だけ（スタンプなし）の ひと " + JSON.stringify(mig.c));
  }

  // ===== D. 手うごき =====
  cur = "D:手うごき";
  const mv = async (inp, steps, onStep) => runRide({id: "cosmo", picks: [20, 21, 22], inp, steps, onStep});
  const probe = (inp, steps) => page.evaluate(async ({inp, steps}) => {
    const G = window.__df.game, a = window.__df.att.find((x) => x.id === "cosmo"), VM = await import("/dream-frontier/js/df-voice.js"); VM.voiceReset();
    G.sv.coins = 1000; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto(false); G._cs3Pick = [20, 21, 22];
    const I = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false}; G.board(a); const R = G.ride, out = {};
    const step = (n, o) => { Object.assign(I, o); for(let i = 0; i < n; i++){ G.update(.05, I); window.__simTick(G.t); } };
    step(40, {}); out.p0 = [R.px, R.py];
    step(60, {mx: 1}); out.right = [R.px, R.py]; step(60, {mx: -1}); out.left = [R.px, R.py]; step(60, {mx: 0, my: 1}); out.up = [R.px, R.py]; step(60, {my: -1}); out.down = [R.px, R.py]; step(40, {my: 0});
    step(1, {act: true}); out.boost = [R.boost, R.boostCd]; step(1, {act: false}); step(20, {act: true}); out.boost2 = [R.boost, R.boostCd]; step(80, {act: false}); step(1, {act: true}); out.boost3 = [R.boost, R.boostCd]; step(1, {act: false});
    out.fovBoost = R.fov; out.mode = G.mode; step(2, {esc: true}); out.endedEsc = G.mode !== "ride"; step(40, {esc: false}); out.after = {mode: G.mode, xh: document.querySelectorAll(".xh").length, cls: document.body.classList.contains("x-cosmo"), playing: window.__playing().length};
    return out;
  }, {inp, steps});
  const m = await probe();
  check(m.right[0] > 6.5 && m.right[0] <= 7.01, "→で はしまで いく（px " + m.right[0].toFixed(2) + "）");
  check(m.left[0] < -6.5 && m.left[0] >= -7.01, "←で はんたいの はしまで（px " + m.left[0].toFixed(2) + "）");
  check(m.up[1] > 3.3 && m.up[1] <= 4.01, "↑（py " + m.up[1].toFixed(2) + "）");
  check(m.down[1] < -3.3 && m.down[1] >= -4.01, "↓（py " + m.down[1].toFixed(2) + "）");
  check(m.boost[0] > 0 && m.boost[1] > 2.5, "A で ブースト：" + JSON.stringify(m.boost));
  check(m.boost2[1] < 3 && m.boost2[1] > 0, "ブースト 中の れんだで クールダウンが のびない：" + JSON.stringify(m.boost2));
  check(m.boost3[0] > 0, "クールダウン あとの ブースト：" + JSON.stringify(m.boost3));
  check(m.endedEsc && m.after.mode === "walk" && m.after.xh === 0 && !m.after.cls && m.after.playing === 0, "Fn（esc）で おりる：" + JSON.stringify(m.after));
  console.log("  D: 右 " + m.right[0].toFixed(1) + " 左 " + m.left[0].toFixed(1) + " 上 " + m.up[1].toFixed(1) + " 下 " + m.down[1].toFixed(1) + "・ブースト " + m.boost[0].toFixed(2));

  // ===== F. スマホの 画面 =====
  cur = "F:画面";
  for(const vp of [[390, 844, "たて"], [360, 640, "ちいさいたて"], [844, 390, "よこ"], [1280, 720, "PC"]]){
    await page.setViewportSize({width: vp[0], height: vp[1]}); await page.waitForTimeout(150);
    for(const id of ["c3", "e5"]){
      const L = await page.evaluate(async ({id}) => {
        const G = window.__df.game, a = window.__df.att.find((x) => x.id === "cosmo"), VM = await import("/dream-frontier/js/df-voice.js"); VM.voiceReset();
        G.sv.coins = 1000; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto(false); G._cs3Pick = [0, 1, 2, 3, 4]; G._cosPat = id;
        const I = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false}; G.board(a); const R = G.ride; const out = {boxes: [], W: innerWidth, H: innerHeight};
        const rects = (sel) => [...document.querySelectorAll(sel)].map((e) => { e.style.transition = "none"; return e; }).filter((e) => +getComputedStyle(e).opacity > .05 && (e.textContent || "").trim()).map((e) => { const b = e.getBoundingClientRect(); return {x: b.left, y: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height, t: (e.textContent || "").slice(0, 16)}; });
        out.pills = []; out.sw = 0; out.bsw = 0;
        for(let i = 0; i < 200; i++){ G.update(.05, I); window.__simTick(G.t); if(i === 30 || i === 120 || i === 199){ const rr = rects("#xRoot .xh, #dfCap"); rr.forEach((q) => { q.at = i; }); out.pills.push(...rr); out.sw = Math.max(out.sw, document.documentElement.scrollWidth); out.bsw = Math.max(out.bsw, document.body.scrollWidth); } }
        out.cw = document.documentElement.clientWidth;
        G.update(.05, Object.assign(I, {esc: true})); for(let i = 0; i < 40; i++){ G.update(.05, I); } return out;
      }, {id});
      const tag = id + " " + vp[2] + " " + vp[0] + "x" + vp[1];
      check(L.pills.length >= 6, tag + " HUD の ぶひんが すくない " + L.pills.length);
      for(const p of L.pills) check(p.x >= -1 && p.r <= L.W + 1 && p.y >= -1 && p.b <= L.H + 1, tag + " HUD が 画面の そと：" + JSON.stringify(p));
      const vis = L.pills.filter((p) => p.w > 4 && p.h > 4 && p.t);
      for(let i = 0; i < vis.length; i++) for(let j = i + 1; j < vis.length; j++){ const a = vis[i], b = vis[j]; if(a.at !== b.at) continue; const ov = Math.min(a.r, b.r) - Math.max(a.x, b.x) > 4 && Math.min(a.b, b.b) - Math.max(a.y, b.y) > 4; check(!ov, tag + " HUD が かさなる：" + a.t + " × " + b.t + (ov ? " " + JSON.stringify([a, b]) : "")); }
      check(L.sw <= L.cw + 1 && L.bsw <= L.cw + 1, tag + " よこスクロール " + L.sw + ">" + L.cw);
    }
  }
  await page.setViewportSize({width: 800, height: 600});
  console.log("  F: たて・ちいさい・よこ・PC で HUD を かくにん");

  check(errs.length === 0, "ページの エラー: " + errs.slice(0, 3).join(" | "));
  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）");
  process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
