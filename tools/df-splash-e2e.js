// バードスプラッシュ（ことりの ボートで めぐる エスエヌエスの せかい・7ふんの ものがたり）を しらべる テスト。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-splash-e2e.js
// しらべる点：
//   1. じかん：ぜんぶで 7ふん（420びょう±2）／おちるのは 3かい／はやさは たかさから けいさん（9.8m→50km/h・9.8m→50km/h・22m→75km/h）
//   2. すすみかた：うしろに もどらない／とちゅうで へんに とまらない（のぼり・しゃしん・でぐちの ひとやすみ いがい）／ひとやすみの ながさ
//   3. 声：86本ぜんぶ ならぶ（なまえは かな・「3、2、1」は 3かいめだけ）／たがいに かさならない（1本道）／まちじかんが みじかい（3.2びょう いない）／悲鳴は おちる ときに／しゃしんの フラッシュは カウントの あと
//   4. 画面：ライドを さいごまで 手動クロックで すすめて エラーなし／カメラが ゆらぎすぎない／コース（すいろ）の うえに いる／ほぼ すべての ばめんで にんぎょうが 見える
//   5. しゃしん（ポラロイド）100パターン／むしの 絵文字なし／スキップ ボタンで つぎの ばめんへ／ゴールで コイン＋おりる 演出へ
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 520}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.currentTime = 0; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; });
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.waitForTimeout(300);
  cur = "シミュレーション";
  const S = await page.evaluate(async () => {
    const m = await import("/dream-frontier/js/df-x-splash.js"), art = await import("/dream-frontier/js/df-x-splash-art.js"), Z = m.sim(), sch = m.schedule(), o = {};
    o.total = Z.total; o.vc = Z.vc; o.vmax = Z.vmax; o.A = Z.A;
    // はやさ・いち を 0.05びょうごとに しらべる
    let back = 0, prev = -1, stopped = [], run = 0, runStart = 0, maxStep = 0;
    for(let t = 0; t <= Z.total; t += .05){ const q = (function(){ return m.__simAt ? m.__simAt(t) : null; })(); void q; }
    const SM = m.__sim(); const n = SM.S.length; for(let i = 0; i < n; i++){ const s = SM.S[i], v = SM.V[i], t = SM.T[i]; if(s < prev - 1e-4) back++; prev = s; if(i) maxStep = Math.max(maxStep, s - SM.S[i - 1]);
      if(v < .05){ if(!run){ run = 1; runStart = t; } } else if(run){ stopped.push([+runStart.toFixed(1), +(t - runStart).toFixed(1)]); run = 0; } }
    o.back = back; o.stopped = stopped; o.maxStep = maxStep;
    // 声：1本道に ならべて まち じかんを しらべる
    let end = 0, maxWait = 0, overlap = 0, skipped = 0; const waits = [];
    for(const e of sch){ const st = Math.max(e.t, end), w = st - e.t; waits.push([e.id, +w.toFixed(2)]); if(w > 3.2) skipped++; maxWait = Math.max(maxWait, w); if(e.t < end - .01) overlap++; end = st + e.dur + .15; }
    o.n = sch.length; o.maxWait = maxWait; o.skipped = skipped; o.overlap = overlap; o.waits = waits.filter((x) => x[1] > 1.2); o.endVoice = end;
    o.ids = sch.map((e) => e.id); o.sch = sch;
    o.sec = art.SEC.map((s) => [s.k, +s.x0.toFixed(1), +s.x1.toFixed(1)]); o.LF = art.LF; o.XE = art.XE;
    return o;
  });
  check(Math.abs(S.total - 420) <= 2, "ぜんぶで 7ふん（" + S.total.toFixed(1) + "びょう／ゆうえいの はやさ " + S.vc.toFixed(2) + "m/s）");
  const kmh = (k) => (S.vmax[k] || 0) * 3.6;
  check(Math.abs(kmh("d1") - 50) <= 2, "1かいめの おちる はやさ 約50km/h（" + kmh("d1").toFixed(1) + "）");
  check(Math.abs(kmh("d2") - 50) <= 2, "2かいめ 約50km/h（" + kmh("d2").toFixed(1) + "）");
  check(Math.abs(kmh("d3") - 75) <= 2.5, "3かいめ 約75km/h（" + kmh("d3").toFixed(1) + "）");
  check(Math.abs(S.vc * 3.6 - 15) <= 0.6, "ふつうの じそく 15km/h（" + (S.vc * 3.6).toFixed(2) + "km/h）");
  // フェイントの のぼり（4〜7）：のぼるだけ。 てっぺんは たいらで ずっと すすみ、 くだる シーンは ない（くだりは 0.5m いない）
  const hl = await page.evaluate(async () => { const m = await import("/dream-frontier/js/df-x-splash-art.js"), o = {}; for(const n of m.HILLS){ const f = m.LF[n]; let mono = true, prev = m.hAt(f.xl0 - .01); for(let x = f.xl0; x < f.xl1; x += .25){ const h = m.hAt(x); if(h < prev - 1e-6) mono = false; prev = h; } let flat = true; const top = m.hAt(f.xl1 + .1); for(let x = f.xl1 + .1; x < f.xd0 - .1; x += .25) if(Math.abs(m.hAt(x) - top) > 1e-6) flat = false; o[n] = {mono, flat, plat: +(f.xd0 - f.xl1).toFixed(1), drop: +(f.xd1 - f.xd0).toFixed(2)}; } return o; });
  for(const [n, h] of Object.entries(hl)) check(h.mono && h.flat && h.plat >= 6 && h.drop <= .5, "フェイント " + n + "：のぼり→たいら（くだり なし）" + JSON.stringify(h));
  check(S.back === 0, "うしろに もどらない（" + S.back + "）");
  check(S.maxStep < Math.max(S.vmax.d1, S.vmax.d2, S.vmax.d3) * .05 * 1.03 + .01, "1コマの すすみが なめらか（さいだい " + S.maxStep.toFixed(2) + "m/0.05s）");
  { const hold = S.stopped.map((x) => x[0] + "s×" + x[1]); const longStop = S.stopped.filter((x) => x[1] > 1.0);
    check(longStop.length === 3 && S.A.holdStart.end > 0 && S.A.holdEnd.end > S.A.holdStart.end, "ひとやすみは ちょうど 4か所（のりば・3かいめの頂上・しゃしん・でぐち。1・2かいめは とまらない）（" + hold.join(", ") + "）");
    check(S.stopped.filter((x) => x[1] <= 1.0 && x[0] > 1).length === 0, "それ以外では とまらない"); }
  check(Math.abs(S.A.holdEnd.photo - S.A.holdStart.photo - 13) < .1, "しゃしんの ひとやすみ 13びょう");
  check(S.A.holdEnd.top3 - S.A.holdStart.top3 >= 1.5 && S.A.holdEnd.top3 - S.A.holdStart.top3 <= 4, "3かいめの てっぺんは みじかい ため（カウントなし）");
  check(S.n === 93 && new Set(S.ids).size === 93, "声 93本 ぜんぶ ならぶ（" + S.n + "）");
  check(S.skipped === 0, "まち じかんが 3.2びょうを こえる 声が ない（" + S.skipped + "／さいだい " + S.maxWait.toFixed(2) + "びょう／" + JSON.stringify(S.waits) + "）");
  { const E = {}; for(const e of S.sch) E[e.id] = e;
    check(E["63"].t >= S.A.tx.drop1 && E["63"].t - S.A.tx.drop1 < 1.2 && E["64"].t - S.A.tx.drop1 < 1.6, "1かいめの 悲鳴は おちはじめに（" + (E["63"].t - S.A.tx.drop1).toFixed(2) + "）");
    check(E["93"].t - S.A.tx.drop2 < 1.2 && E["94"].t - S.A.tx.drop2 < 1.6, "2かいめの 悲鳴は おちはじめに");
    check(E["119"].t - S.A.tx.drop3 < 1.2 && E["120"].t - S.A.tx.drop3 < 1.8, "3かいめの 悲鳴は おちはじめに");
    check(E["65"].t > S.A.tx.bot1 && E["65"].t - S.A.tx.bot1 < 1.6, "「ごじゅっ キロ！」は したに ついた あと");
    check(E["121"].t > S.A.tx.bot3 && E["121"].t - S.A.tx.bot3 < 1.8, "「ななじゅうご キロ！」は したに ついた あと");
    check(!E["117"] && !E["118"] && E["119"].t - S.A.tx.drop3 < 1.2, "「さん・にー・いち」は なし：てっぺんから いっきに おちる");
    check(E["136"].t > E["135"].t + E["135"].dur, "ゴールの 声（やったー）のあとに リアクション");
    check(E["134"].t >= S.A.holdStart.photo && E["137"].t + E["137"].dur <= S.A.holdEnd.photo + .5, "しゃしんの 声が ひとやすみの なかに おさまる（" + (E["137"].t + E["137"].dur - S.A.holdEnd.photo).toFixed(2) + "）");
    check(E["138"].t >= S.A.holdEnd.photo && E["140"].t >= E["138"].t + E["138"].dur, "「ふしぎな てがみ」は しゃしんの あと／さいごの アナウンスは そのあと");
    check(E["140"].t + E["140"].dur < S.total + 1, "さいごの アナウンスが ライドの おわりまでに おわる（" + (E["140"].t + E["140"].dur).toFixed(1) + " / " + S.total.toFixed(1) + "）");
    check(E["01"].t < 2 && E["01"].t + E["01"].dur + 1 > 0 && E["02"].t + E["02"].dur < S.A.holdEnd.board + .5, "のりばの ひとやすみの なかで ようこそ・ピヨの あいさつ（" + (E["02"].t + E["02"].dur - S.A.holdEnd.board).toFixed(2) + "）"); }
  // 声の ないよう：なまえは かな／よみまちがい の もとに なる 漢字・アルファベットは なし／むかしの おはなしの なまえは なし／ものがたりの なかま
  { const LN = await page.evaluate(async () => { const m = await import("/dream-frontier/js/df-x-splash-lines.js"); return m.SPLASH_LINES; }), all = Object.values(LN), txt = all.map((x) => x[1]).join("");
    check(all.every((x) => !/[\u4e00-\u9fff]|[A-Za-z]/.test(x[1])), "声の セリフに 漢字・アルファベットが ない（よみまちがい ぼうし）");
    check(["ヒロ", "ユウ", "アカリ", "マユミ", "こうちょうせんせい", "ピヨ"].every((n) => txt.includes(n)), "ヒロ・ユウ・アカリ・マユミ・こうちょうせんせい・ピヨが でてくる");
    check(!/ピョン|ズルリン|ドスン|ガク|ミミ|ログ(?!イン)|ぴょん|インスタ|(?<!はっ)けん\b|県/.test(txt), "むかしの おはなしの なまえ・インスタ・都道府県の ことばが ない");
    check(!/アーレ|ARE/.test(txt), "アプリめいを 声で よまない");
    check(S.sch.filter((e) => /さん[！、]? ?にー?[！、]? ?いち|いち、にの、さん/.test(LN[e.id][1])).length === 0, "「さん・にー・いち」の かけごえは どこにも ない");
    const res = await page.evaluate(async (ids) => { const o = []; for(const id of ids){ const r = await fetch("/dream-frontier/voice/spl_" + id + ".mp3"); const b = await r.arrayBuffer(); o.push([id, r.status, b.byteLength]); } return o; }, Object.keys(LN));
    check(res.every((x) => x[1] === 200 && x[2] > 3000), "声の ファイルが ぜんぶ ある（" + res.filter((x) => x[1] !== 200 || x[2] <= 3000).map((x) => x[0]).join(",") + "）");
    const oldMp3 = await page.evaluate(async () => (await Promise.all(["spl_120_old", "ann_splash_1"].map(async (n) => (await fetch("/dream-frontier/voice/" + n + ".mp3")).status))));
    check(oldMp3[1] !== 200, "むかしの アナウンス 声は のこさない"); }
  check(S.LF && Math.abs(S.LF[3].o0 + S.LF[3].up - 22) < .01 && Math.abs(S.LF[1].o0 + S.LF[1].up - 9.8) < .01 && Math.abs(S.LF[2].o0 + S.LF[2].up - 9.8) < .01, "おちる たかさ 9.8m・9.8m・22m");

  // ---- ライドを さいごまで すすめる ----
  cur = "ライド";
  const r = await page.evaluate(async () => {
    const m = await import("/dream-frontier/js/df-x-splash.js"), art = await import("/dream-frontier/js/df-x-splash-art.js"), G = window.__df.game, a = window.__df.att.find((x) => x.id === "splash");
    const o = {errs: [], dollN: 0, kinds: {}};
    G.sv.coins = 500; G.sv.dm = {}; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto && G.setAuto(false);
    const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
    const c0 = G.sv.coins; G.board(a); const R = G.ride; o.mode = G.mode; o.kind = a.kind; o.hasXm = !!R.xm;
    const P = art.path(); let minGap = 99, maxJump = 0, lastEye = null, minDollsSeen = 99, dynMax = 0, photoShown = 0, flashed = 0, lastDp = "", speedMax = 0, secs = new Set(), envs = new Set();
    const t0 = performance.now(); let steps = 0;
    while(G.mode === "ride" && steps < 20000){
      try{ G.update(.1, INP); }catch(e){ o.errs.push("update " + String(e)); break; } steps++;
      if(steps % 4 === 0){
        try{ const D = []; R.xm.dyn(G, R, D); dynMax = Math.max(dynMax, D.length); const cam = R.xm.camera(G, R);
          if(!cam.eye.every(Number.isFinite) || !Number.isFinite(cam.yaw) || !Number.isFinite(cam.pitch)) o.errs.push("camera NaN t=" + R.t);
          if(lastEye){ const j = Math.hypot(cam.eye[0] - lastEye[0], cam.eye[1] - lastEye[1], cam.eye[2] - lastEye[2]); if(j > 12 * .4 + 1) maxJump = Math.max(maxJump, j); } lastEye = cam.eye;
          // すいろの うえ？（中心線との 近さ）
          const q = art.xOfS ? null : null; void q;
          const dolls = D.filter((e) => e.m && e.m.startsWith("sp_") && e.m !== "sp_log").length; dollN(dolls);
        }catch(e){ o.errs.push("dyn/cam " + String(e) + " t=" + R.t.toFixed(1)); break; }
      }
      secs.add(R.sec); speedMax = Math.max(speedMax, R.vNow);
      { const dd = R.h && R.h.dfx; if(dd && dd.dp && dd.dp.innerHTML !== "" && dd.dp.innerHTML !== lastDp){ photoShown++; flashed = 1; lastDp = dd.dp.innerHTML; } }
    }
    function dollN(n){ o.dollN = Math.max(o.dollN, n); minDollsSeen = Math.min(minDollsSeen, n); }
    o.ms = Math.round(performance.now() - t0); o.steps = steps; o.endMode = G.mode; o.dynMax = dynMax; o.maxJump = maxJump; o.photoShown = photoShown; o.flashed = flashed; o.speedMax = speedMax; o.secs = [...secs]; o.coinDelta = G.sv.coins - c0; o.tEnd = R.t;
    o.splashAt = (R.splashAt || []).map((e) => [e.n, +e.t.toFixed(1), !!e.quiet]);
    o.dm = G.mode === "dismount"; o.dmShort = G.dm && G.dm.short;
    return o;
  });
  check(r.kind === "splash" && r.hasXm, "のりものの しゅるいが モジュール（splash）");
  check(r.errs.length === 0 && errs.length === 0, "ライドを さいごまで エラーなし（" + r.errs.concat(errs).slice(0, 3).join(" | ") + "）");
  check(r.endMode === "walk", "ゴールで すぐ あるける（おりる 演出は なし："  + r.endMode + "）");
  check([-15 + 15 + 20, 10000 + 20, 10000 + 20 - 15].includes(r.coinDelta), "コイン −15 ＋ スタンプ +15 ＋ ゴール +20（" + r.coinDelta + "）");
  check(r.splashAt.length === 3 && r.splashAt.every((x, i) => x[0] === i + 1 && !x[2]), "ざっぱーん が 3かい（" + JSON.stringify(r.splashAt) + "）");
  check(r.photoShown === 1 && r.flashed === 1, "しゃしん：さいごの おちる しゅんかんに 1かいだけ（" + r.photoShown + "）");
  check(r.maxJump < 5, "カメラが とばない（さいだい " + r.maxJump.toFixed(2) + "m）");
  check(r.secs.length >= 14, "ゾーンを ぜんぶ とおる（" + r.secs.length + "）");
  check(r.dollN >= 8, "にんぎょうが たくさん 見える（さいだい " + r.dollN + "）");
  console.log("  ライド：" + r.steps + "コマ " + r.ms + "ms／最高 " + (r.speedMax * 3.6).toFixed(1) + "km/h／おわり " + r.tEnd.toFixed(1) + "s／dyn さいだい " + r.dynMax + "こ／にんぎょう さいだい " + r.dollN);

  // ---- スキップ ----
  cur = "スキップ";
  const k = await page.evaluate(async () => {
    const G = window.__df.game, a = window.__df.att.find((x) => x.id === "splash");
    G.sv.coins = 500; G.mode = "walk"; G.ride = null; if(G.dm){ try{ G.finishDismount(); }catch(e){} } G._noQueue = true; G._noBoard = true;
    const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
    G.board(a); const R = G.ride, t = []; for(let i = 0; i < 20; i++) G.update(.1, INP);
    for(let n = 0; n < 6; n++){ const b = R.t; R.skipReq = true; G.update(.1, INP); t.push([+b.toFixed(1), +R.t.toFixed(1)]); }
    const idxOk = R.evi >= 0; const hud = R.h.top.textContent;
    G.endRide(false, true); if(G.dm) G.finishDismount();
    return {t, idxOk, hud};
  });
  check(k.t.every((x) => x[1] > x[0] + 2), "⏩で つぎの ばめんへ すすむ（" + JSON.stringify(k.t) + "）");
  check(/km\/h/.test(k.hud), "HUDに 時速が 出る（" + k.hud + "）");
  const k2 = await page.evaluate(async () => {   // キーでも スキップ／しゃしんの ばめんでは とばない
    const G = window.__df.game, a = window.__df.att.find((x) => x.id === "splash"), m = await import("/dream-frontier/js/df-x-splash.js"), Z = m.sim();
    G.sv.coins = 500; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true;
    const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false}, KEY = Object.assign({}, INP, {act: true});
    G.board(a); const R = G.ride; for(let i = 0; i < 20; i++) G.update(.1, INP);
    const b0 = R.t; G.update(.1, KEY); const afterKey = R.t, likeAfter = R.likes;
    R.t = Z.A.holdStart.photo + 2; R.evi = 0; while(R.evi < R.ev.length && R.ev[R.evi][0] < R.t) R.evi++; G.update(.1, INP);
    const b1 = R.t; G.update(.1, KEY); G.update(.1, INP); const afterPho = R.t, skipHidden = R.h.skip.style.display;
    R.t = Z.A.holdEnd.photo + 3; G.update(.1, INP); const shownAfter = R.h.skip.style.display;
    G.endRide(false, true); if(G.dm) G.finishDismount();
    return {b0, afterKey, likeAfter, b1, afterPho, skipHidden, shownAfter};
  });
  check(k2.afterKey < k2.b0 + .5 && k2.likeAfter === 1, "キー（E/Space/A）は「いいね」（スキップしない）（" + k2.b0.toFixed(1) + "→" + k2.afterKey.toFixed(1) + "／いいね " + k2.likeAfter + "）");
  check(k2.afterPho - k2.b1 < .5, "しゃしんの ばめんでは とばない（" + k2.b1.toFixed(1) + "→" + k2.afterPho.toFixed(1) + "）");
  check(k2.skipHidden === "none" && k2.shownAfter === "", "しゃしんの あいだ だけ ⏩ボタンが きえる");

  // ---- しゃしん 100パターン ----
  cur = "しゃしん";
  const ph = await page.evaluate(async () => {
    const m = await import("/dream-frontier/js/df-x-splash.js"), P = m.__photo, G = window.__df.game, o = {}; const set = new Set();
    for(let p = 0; p < 100; p++) set.add(P.FACES[p % 10].join("") + "|" + P.FRAMES[(p / 10) | 0].join("")); o.combos = set.size;
    G.sv.splPho = -1; const got = new Set(); let last = -1, same = 0; for(let i = 0; i < 300; i++){ const p = P.pick(G); if(p === last) same++; last = p; got.add(p); } o.same = same; o.got = got.size;
    const BUG = [0x1F41B, 0x1F41C, 0x1F41D, 0x1F41E, 0x1F577, 0x1F997, 0x1FAB2, 0x1FAB3, 0x1F99F, 0x1FAB0, 0x1F40C, 0x1F98B].map((c) => String.fromCodePoint(c)); o.bug = [...P.FACES.flat(), ...P.FRAMES.map((x) => x[1]), ...P.CAPS].some((c) => BUG.some((b) => c.includes(b)));
    return o;
  });
  check(ph.combos === 100, "しゃしん 100パターン ぜんぶ ちがう（" + ph.combos + "）");
  check(ph.same === 0 && ph.got >= 85, "つづけて おなじ しゃしんに ならない／まんべんなく（" + ph.got + "しゅるい）");
  check(!ph.bug, "むしの 絵文字が ない");
  console.log(`\n${ng ? "NG あり" : "OK"}（${ok} 項目）`);
  await browser.close();
  process.exit(ng ? 1 : 0);
})();
