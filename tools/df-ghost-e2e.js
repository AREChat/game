// ゴースト・ギャラリー：きせつ（ハロウィン／ふつう／クリスマス）と ホーンテッドマンション ふうの まえぶたい の テスト。 2026-12-05
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-ghost-e2e.js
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
  const BUG = [0x1F41B, 0x1F41C, 0x1F41D, 0x1F41E, 0x1F577, 0x1F997, 0x1FAB2, 0x1FAB3, 0x1F99F, 0x1FAB0, 0x1F40C, 0x1F98B, 0x1F982, 0x1F578].map((c) => String.fromCodePoint(c));
  for(const f of ["df-x-ghostpre.js", "df-ghost.js"]){ const src = fs.readFileSync(__dirname + "/../dream-frontier/js/" + f, "utf8"); check(!BUG.some((b) => src.includes(b)), f + " に むしの 絵文字が ない"); }
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 520}, serviceWorkers: "block"});
  await ctx.addInitScript(FAKE); await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.waitForTimeout(300);
  await page.evaluate(async () => { const th = await import("/dream-frontier/js/df-x-thrill-lines.js"); for(const [k, L] of Object.entries(th.TL)) if(/^gh_/.test(k)) window.__DUR[k] = L[2]; });

  // ---- きせつの わりあて（日づけ）----
  cur = "きせつ";
  const ss = await page.evaluate(async () => {
    const m = await import("/dream-frontier/js/df-ghost.js"), o = {}, RD = Date;
    for(const [mo, d] of [[1, 1], [8, 31], [9, 1], [10, 31], [11, 1], [11, 30], [12, 1], [12, 25], [12, 26], [12, 31], [6, 15]]){ window.Date = class extends RD { getMonth(){ return mo - 1; } getDate(){ return d; } }; o[mo + "/" + d] = m.ghostSeason({}); }
    window.Date = RD; o.force = m.ghostSeason({_ghSeason: "halloween"}); return o;
  });
  const want = {"1/1": "normal", "8/31": "normal", "9/1": "halloween", "10/31": "halloween", "11/1": "christmas", "11/30": "christmas", "12/1": "christmas", "12/25": "christmas", "12/26": "normal", "12/31": "normal", "6/15": "normal"};
  for(const k of Object.keys(want)) check(ss[k] === want[k], "日づけ " + k + " → " + want[k] + "（" + ss[k] + "）");
  check(ss.force === "halloween", "つよせいで きせつを きめられる");

  const EX = {normal: 8, halloween: 10, christmas: 10}; let fogs = {};
  for(const sea of ["halloween", "normal", "christmas"]){
    cur = sea;
    const r = await page.evaluate(async (o) => {
      const G = window.__df.game, a = window.__df.att.find((x) => x.id === "ghost"), VM = await import("/dream-frontier/js/df-voice.js"), B = window.__df.B, Z = await import("/dream-frontier/js/df-data.js"); VM.voiceReset();
      G.sv.coins = 99999; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto(true); G._ghSeason = o.sea; delete G.sv.stamps.ghost;
      window.__au.length = 0; window.__started.length = 0; window.__maxPlaying = 0;
      const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
      G.board(a); const R = G.ride, g0 = G.t; const out = {hasXm: !!R.xm, errs: [], preEnd: -1, maxStretch: 0, nanD: 0, dynMax: 0, badM: new Set(), maxJump: 0, models: new Set(), sMax: 0, preFiles: [], annBeforeEnd: 0, startedAtPreEnd: 0};
      let steps = 0, lastEye = null, wasPre = true, lastS = 0;
      while(G.mode === "ride" && steps++ < 30000){
        G.update(.05, INP); window.__simTick(G.t); if(G.mode !== "ride") break;
        const pre = !!R.preshow; if(wasPre && !pre){ out.preEnd = +(G.t - g0).toFixed(1); out.afterXm = !!R.xm; out.afterA = R.A === undefined; out.startedAtPreEnd = window.__started.length; out.zoneFog = Z.ZONES.ghost.fog.join(","); lastEye = null; } wasPre = pre;
        if(pre){ out.maxStretch = Math.max(out.maxStretch, R.pre ? R.pre.stretch : 0); } else out.sMax = Math.max(out.sMax, R.s || 0);
        const cam = G.camera(); if(!cam.eye.every(Number.isFinite) || !Number.isFinite(cam.yaw) || !Number.isFinite(cam.pitch) || !Number.isFinite(cam.fov)) out.errs.push("camera NaN t=" + R.t.toFixed(1) + " pre=" + pre);
        if(lastEye){ const j = Math.hypot(cam.eye[0] - lastEye[0], cam.eye[1] - lastEye[1], cam.eye[2] - lastEye[2]); out.maxJump = Math.max(out.maxJump, j); } lastEye = cam.eye;
        if(steps % 4 === 0){ const D = G.dyn(G.t); out.dynMax = Math.max(out.dynMax, D.length); for(const d of D){ if(!Number.isFinite(d.x) || !Number.isFinite(d.y) || !Number.isFinite(d.z)) out.nanD++; if(d.m){ out.models.add(d.m); if(B.protos && !B.protos[d.m] && !/^(star|platform)$/.test(d.m)) out.badM.add(d.m); } } }
      }
      out.endMode = G.mode; out.steps = steps; out.stamp = !!G.sv.stamps.ghost; out.started = window.__started.map((x) => x.f); out.maxPlaying = window.__maxPlaying; out.log = VM.voiceState().log;
      out.badM = [...out.badM]; out.models = [...out.models].filter((m) => /^gh_/.test(m)); return out;
    }, {sea});
    const tag = sea + "（まえぶたい " + r.preEnd + "びょう）";
    check(r.hasXm, tag + " まえぶたいから はじまる");
    check(r.preEnd > 30 && r.preEnd < 90, tag + " まえぶたいの ながさ " + r.preEnd);
    check(r.afterXm === true, tag + " まえぶたいが おわったら おやしき ツアー（10の おへや）に つづく");
    check(r.endMode === "dismount" || r.endMode === "walk", tag + " ライドが さいごまで おわる（" + r.endMode + "）");
    check(r.stamp, tag + " スタンプが つく");
    check(r.maxStretch >= .99, tag + " エレベーターの かべが のびきる（" + r.maxStretch.toFixed(2) + "）");
    check(r.steps * .05 - r.preEnd > 250, tag + " ツアーが 5ふん ちかく つづく（" + (r.steps * .05 - r.preEnd).toFixed(0) + "びょう）");
    check(r.errs.length === 0 && errs.length === 0, tag + " エラーなし：" + r.errs.concat(errs).slice(0, 2).join("|"));
    check(r.maxJump < 2, tag + " カメラが とばない（" + r.maxJump.toFixed(2) + "m）");
    check(r.nanD === 0 && r.dynMax > 20 && r.badM.length === 0, tag + " うごく ものが ただしい（NaN " + r.nanD + "／さいだい " + r.dynMax + "／ないモデル " + r.badM.join(",") + "）");
    const pre = r.started.slice(0, r.startedAtPreEnd).filter((f) => /^gh_/.test(f)); const seq = {normal: ["gh_00", "gh_01", "gh_02", "gh_03", "gh_04", "gh_05", "gh_06", "gh_07"], halloween: ["gh_00", "gh_H0", "gh_01", "gh_02", "gh_03", "gh_H1", "gh_04", "gh_05", "gh_06", "gh_07"], christmas: ["gh_00", "gh_C0", "gh_01", "gh_02", "gh_03", "gh_C1", "gh_04", "gh_05", "gh_06", "gh_07"]}[sea];
    check(pre.join(",") === seq.join(","), tag + " まえぶたいの 声の じゅんばん（" + pre.join(",") + "）");
    check(r.started.slice(0, r.startedAtPreEnd).every((f) => /^gh_/.test(f)), tag + " まえぶたいの あいだは ライドの アナウンスが 鳴らない");
    check(r.started.slice(r.startedAtPreEnd).filter((f) => /^gh_t/.test(f)).length >= 25, tag + " おわってから ツアーの かいせつが 鳴る");
    check(!r.started.includes("ann_ghost_1"), tag + " ようこその 二重の 声が ない");
    check(new Set(r.started).size === r.started.length, tag + " おなじ せりふが 2回");
    check(r.maxPlaying <= 1, tag + " 声が かさなった");
    check(r.log.filter((x) => x.wait > 1).length === 0, tag + " 声の 待ちが 1びょう こえ");
    check(r.started.filter((f) => /^gh_[HC]/.test(f)).length === (sea === "normal" ? 0 : 2), tag + " きせつの 声（" + (sea === "normal" ? 0 : 2) + "本）");
    const has = (m) => r.models.includes(m);
    if(sea === "halloween") check(has("gh_witch") && has("gh_pump") && !has("gh_santa") && !has("gh_xtree"), tag + " ハロウィンの かざり（" + r.models.join(",") + "）");
    if(sea === "christmas") check(has("gh_santa") && has("gh_xtree") && has("gh_gift") && !has("gh_witch"), tag + " クリスマスの かざり（" + r.models.join(",") + "）");
    if(sea === "normal") check(!has("gh_witch") && !has("gh_santa") && !has("gh_xtree") && has("gh_cute"), tag + " ふつうの かざり（" + r.models.join(",") + "）");
    fogs[sea] = r.zoneFog;
    console.log("  " + tag + " 声 " + r.started.length + "本 かざり " + r.models.filter((m) => /witch|santa|xtree|gift|pump/.test(m)).join(","));
  }
  cur = "いろ"; check(new Set(Object.values(fogs)).size === 3, "3つの きせつで そらの いろが ちがう（" + JSON.stringify(fogs) + "）");
  check(errs.length === 0, "ページの エラー: " + errs.slice(0, 3).join(" | "));
  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）");
  process.exit(ng ? 1 : 0);
})();
