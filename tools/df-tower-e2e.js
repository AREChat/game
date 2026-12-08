// スターゲイザー・スカイフォール「ほしぞら てんもんだい」（スターゲイザー・スカイフォール）の テスト。 2026-12-05
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-tower-e2e.js
// しらべる点：
//   1. いまの じかんで 4つ（あさ・ひる・ゆうがた・よる）に わかれる／けしき（ZONES.tower_cur）と 声（tw_20〜23）が かわる
//   2. まえぶたい：はぐるまを A で まわす（2かい）→ ナレーション（tw_00〜06）→ エレベーター。まわさなくても じどうで すすむ（じどうプレイ）
//   3. しゃしんは ライドで 1回だけ・さいごの おちる しゅんかん（TM.fall〜TM.land）
//   4. たかさが ふつう（y0〜H）／さいごの らっかで はやい／ぬける ところ なし／カメラ・うごく もの に NaN なし／ライドが さいごまで おわって スタンプが つく
//   5. 声は かさならない・おなじ せりふを 2回 いわない／むしの 絵文字・文字が ない
"use strict";
const {chromium} = require("playwright");
const fs = require("fs");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }
const FAKE = () => {
  window.__au = []; window.__simT = 0; window.__DUR = {}; window.__started = []; window.__maxPlaying = 0;
  window.Audio = class { constructor(u){ this.src = u; this.volume = 1; this.currentTime = 0; this.duration = NaN; this.paused = true; this.__playing = false; this.__at = null; window.__au.push(this); } load(){} play(){ this.paused = false; this.__at = window.__simT + .15; return Promise.resolve(); } pause(){ this.paused = true; this.__playing = false; this.__at = null; } addEventListener(){} removeEventListener(){} };
  window.__simTick = (t) => { window.__simT = t; for(const a of window.__au){ if(a.__at !== null && t >= a.__at){ a.__at = null; a.__playing = true; a.__t0 = t; const f = a.src.split("/").pop().replace(/\.mp3$/, ""); a.__file = f; a.duration = window.__DUR[f] || 2; window.__started.push({f, t}); window.__maxPlaying = Math.max(window.__maxPlaying, window.__au.filter((x) => x.__playing).length); if(a.onplaying) a.onplaying(); } else if(a.__playing && t >= a.__t0 + a.duration){ a.__playing = false; if(a.onended) a.onended(); } } };
};
(async () => {
  const src = fs.readFileSync(__dirname + "/../dream-frontier/js/df-x-tower.js", "utf8");
  const BUG = [0x1F41B, 0x1F41C, 0x1F41D, 0x1F41E, 0x1F577, 0x1F997, 0x1FAB2, 0x1FAB3, 0x1F99F, 0x1FAB0, 0x1F40C, 0x1F98B, 0x1F982, 0x1F578].map((c) => String.fromCodePoint(c));
  check(!BUG.some((b) => src.includes(b)), "ソースに むしの 絵文字が ない");
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 520}, serviceWorkers: "block"});
  await ctx.addInitScript(FAKE); await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.waitForTimeout(300);
  await page.evaluate(async () => { const th = await import("/dream-frontier/js/df-x-thrill-lines.js"); for(const [k, L] of Object.entries(th.TL)) if(/^tw_/.test(k)) window.__DUR[k] = L[2]; });

  // ---- 1. いまの じかん ----
  cur = "じかん";
  const hs = await page.evaluate(async () => {
    const m = await import("/dream-frontier/js/df-x-tower.js"), o = {}, RD = Date;
    for(const h of [0, 4, 5, 9, 10, 15, 16, 18, 19, 23]){ window.Date = class extends RD { getHours(){ return h; } }; o[h] = m.slotNow({}); }
    window.Date = RD; o.force = m.slotNow({_twSlot: "night"});
    o.keys = Object.keys(m.SLOTS); o.fogs = new Set(Object.values(m.SLOTS).map((s) => s.fog.join(","))).size; o.voices = Object.values(m.SLOTS).map((s) => s.voice);
    return o;
  });
  check(hs[0] === "night" && hs[4] === "night" && hs[5] === "morning" && hs[9] === "morning" && hs[10] === "day" && hs[15] === "day" && hs[16] === "evening" && hs[18] === "evening" && hs[19] === "night" && hs[23] === "night", "じかんの わりあて " + JSON.stringify(hs));
  check(hs.force === "night" && hs.keys.length === 4 && hs.fogs === 4 && new Set(hs.voices).size === 4, "4つの じかんで そらの いろ・声が ちがう");

  // ---- 2〜4. 1ライド（4つの じかん）----
  for(const slot of ["morning", "day", "evening", "night"]){
    cur = slot;
    const r = await page.evaluate(async (o) => {
      const G = window.__df.game, a = window.__df.att.find((x) => x.id === "drop"), m = await import("/dream-frontier/js/df-x-tower.js"), VM = await import("/dream-frontier/js/df-voice.js"), Z = await import("/dream-frontier/js/df-data.js"); VM.voiceReset();
      G.sv.coins = 99999; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G._twSlot = o.slot; G.setAuto(o.auto); delete G.sv.stamps.drop;
      window.__au.length = 0; window.__started.length = 0; window.__maxPlaying = 0;
      const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false}, B = window.__df.B;
      G.board(a); const R = G.ride, out = {mode: G.mode, kind: a.kind, hasXm: !!R.xm, errs: [], phases: [], photoE: [], dpHtml: "", maxY: 0, minY: 99, turnsAt: [], maxJump: 0, nanD: 0, dynMax: 0, badM: new Set(), turnT: [], pressIgnored: true, canT: -1};
      let last = null, steps = 0, lastPh = "", lastDp = "", lastEye = null, pressed = 0;
      while(G.mode === "ride" && steps++ < 20000){
        const inp = Object.assign({}, INP);
        if(!o.auto){ // 手で：はぐるまを 手で まわす（A を おして はなす）。 さいしょの こえの あいだ（まだ まわせない）に おしても むし される
          if(R.ph === "lobby" && R.t > 2 && R.t < 3 && !R.canTurn) inp.act = (steps % 4) < 2;
          if(R.canTurn && R.turns < 2 && (steps % 6) < 3 && R.t - R.canT > .3) inp.act = true;
        }
        const tb = R.turns; G.update(.05, inp); window.__simTick(G.t);
        if(R.turns !== tb) out.turnT.push(+R.t.toFixed(1));
        if(R.ph !== lastPh){ lastPh = R.ph; lastEye = null; out.phases.push([R.ph, +R.t.toFixed(1)]); }
        const E = R.tw ? R.tw.E : -1; if(R.tw){ out.maxY = Math.max(out.maxY, R.tw.y); if(R.ph === "car") out.minY = Math.min(out.minY, R.tw.y); }
        const dd = R.h && R.h.dfx && R.h.dfx.dp && R.h.dfx.dp.innerHTML; if(dd && dd !== lastDp){ lastDp = dd; out.photoE.push(+E.toFixed(2)); out.dpHtml = dd; }
        if(G.mode !== "ride") break;
        const cam = G.camera(); if(!cam.eye.every(Number.isFinite) || !Number.isFinite(cam.yaw) || !Number.isFinite(cam.pitch) || !Number.isFinite(cam.fov)) out.errs.push("camera NaN t=" + R.t.toFixed(1));
        if(lastEye && lastPh === R.ph){ const j = Math.hypot(cam.eye[0] - lastEye[0], cam.eye[1] - lastEye[1], cam.eye[2] - lastEye[2]); out.maxJump = Math.max(out.maxJump, j); } lastEye = cam.eye;
        if(steps % 4 === 0){ const D = G.dyn(G.t); out.dynMax = Math.max(out.dynMax, D.length); for(const d of D){ if(!Number.isFinite(d.x) || !Number.isFinite(d.y) || !Number.isFinite(d.z)) out.nanD++; if(d.m && B.protos && !B.protos[d.m] && !/^(star|platform)$/.test(d.m)) out.badM.add(d.m); } }
        const env = G.env(); if(G.mode !== "ride"){} else if(R.ph === "car") out.env = {fog: env.fog.join(","), near: env.near, sun: env.sun, envk: env.envk}; else if(!out.lobbyEnv) out.lobbyEnv = env.fog.join(",");
        if(R.tw) out.photoN = R.tw.photo;
      }
      out.endMode = G.mode; out.steps = steps; out.dur = +(G.t).toFixed(1); out.stamp = !!G.sv.stamps.drop; out.started = window.__started.map((x) => x.f); out.maxPlaying = window.__maxPlaying; out.log = VM.voiceState().log;
      out.tm = m.TM; out.H = a.H; out.y0 = a.y0; out.fs = m.fallSpeed(a); out.fogWant = m.SLOTS[o.slot].fog.join(","); out.voiceWant = m.SLOTS[o.slot].voice;
      out.badM = [...out.badM]; return out;
    }, {slot, auto: slot !== "day"});
    const tag = slot + "（" + r.dur + "びょう）";
    check(r.hasXm && r.kind === "drop", tag + " のりものが モジュール");
    check(r.errs.length === 0 && errs.length === 0, tag + " エラーなし：" + r.errs.concat(errs).slice(0, 2).join("|"));
    check(r.endMode === "dismount" || r.endMode === "walk", tag + " ライドが おわる（" + r.endMode + "）");
    check(r.stamp, tag + " スタンプが つく");
    check(r.phases.map((p) => p[0]).join(">") === "lobby>walk>car", tag + " まえぶたい→あるく→エレベーター（" + JSON.stringify(r.phases) + "）");
    check(r.turnT.length === 2, tag + " はぐるまを 2かい まわした（" + JSON.stringify(r.turnT) + "）");
    if(slot !== "day") check(r.turnT.length === 2 && r.turnT[0] > 8 && r.turnT[1] > r.turnT[0] + 20, tag + " じどうでも じゅんばんに まわる（" + JSON.stringify(r.turnT) + "）");
    else check(r.turnT[0] > 8 && r.turnT[0] < 20, tag + " てで まわすと すぐ（" + JSON.stringify(r.turnT) + "）");
    check(r.photoN === 1 && r.photoE.length === 1, tag + " しゃしんは 1回だけ（" + r.photoN + "／" + r.photoE.length + "）");
    check(r.photoE.length === 1 && r.photoE[0] >= r.tm.fall && r.photoE[0] <= r.tm.land, tag + " しゃしんは おちる しゅんかん（E=" + r.photoE[0] + "）");
    check(r.maxY <= r.H + .5 && r.minY >= r.y0 - .1, tag + " たかさ " + r.minY.toFixed(2) + "〜" + r.maxY.toFixed(2));
    check(r.fs > 35 && r.fs < 55, tag + " らっかの はやさ " + (r.fs * 3.6).toFixed(0) + "km/h");
    check(r.maxJump < 3, tag + " カメラが とばない（" + r.maxJump.toFixed(2) + "m）");
    check(r.nanD === 0 && r.dynMax > 20 && r.badM.length === 0, tag + " うごく ものが ただしい（NaN " + r.nanD + "／さいだい " + r.dynMax + "／ないモデル " + r.badM.join(",") + "）");
    check(r.env && r.env.near > 0 && r.env.fog.split(",").every((v, i) => Math.abs(+v - +r.fogWant.split(",")[i]) < .2), tag + " そらの いろが じかんに あう（" + (r.env && r.env.fog) + "）");
    check(r.started.includes(r.voiceWant) && r.started.filter((f) => /^tw_2/.test(f)).length === 1, tag + " じかんの 声は " + r.voiceWant + " の 1本");
    for(const k of ["tw_00", "tw_01", "tw_02", "tw_03", "tw_04", "tw_05", "tw_06", "tw_10", "tw_11", "tw_12", "tw_13", "tw_14", "tw_15", "tw_30", "tw_31"]) check(r.started.includes(k), tag + " 声 " + k + " が 鳴る");
    check(r.started.indexOf("tw_02") > r.started.indexOf("tw_01") && r.started.indexOf("tw_06") > r.started.indexOf("tw_05") && r.started.indexOf("tw_10") > r.started.indexOf("tw_06"), tag + " 声の じゅんばん");
    check(new Set(r.started).size === r.started.length, tag + " おなじ せりふが 2回");
    check(r.maxPlaying <= 1, tag + " 声が かさなった");
    check(r.log.filter((x) => x.wait > 1).length === 0, tag + " 声の 待ちが 1びょう こえ：" + r.log.filter((x) => x.wait > 1).map((x) => x.file + " " + x.wait).join(","));
    const t13 = r.log.find((x) => x.file === "tw_13"); check(t13 && t13.at > 0, tag + " さけび声（tw_13）");
    if(slot === "night") check(/<span/.test(r.dpHtml) && r.dpHtml.includes("🥳"), tag + " しゃしんは じかんの かお（よる）");
    if(slot === "morning") check(r.dpHtml.includes("😆"), tag + " しゃしんは じかんの かお（あさ）");
    console.log("  " + tag + " 声 " + r.started.length + "本 まわし " + JSON.stringify(r.turnT) + " 写真 E=" + r.photoE[0] + " " + (r.fs * 3.6).toFixed(0) + "km/h");
  }
  // ---- ほかの ライドの すがた：のりものを おりたあと ふつうの 空に もどる ----
  cur = "あと";
  const af = await page.evaluate(() => { const G = window.__df.game; const e = G.env(); return {mode: G.mode, fog: e.fog.join(","), sun: e.sun}; });
  check(af.sun === undefined && af.mode !== "ride", "おりたあとは ふつうの ライティング（" + JSON.stringify(af) + "）");
  check(errs.length === 0, "ページの エラー: " + errs.slice(0, 3).join(" | "));
  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）");
  process.exit(ng ? 1 : 0);
})();
