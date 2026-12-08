// チーズいせき：シューティングは なし／ハンドルを ← → で じゆうに まわせる（→ みぎまわり・← ひだりまわり）／しかけ（かべくずれ・とげ・おとしあな）が ある
//   BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-cheese-steer-e2e.js
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0;
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: " + m); } }
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 520}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.currentTime = 0; this.duration = 2; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    const m = await import("/dream-frontier/js/df-x-cheese.js"), G = window.__df.game, C = window.__df.controls, a = window.__df.att.find((x) => x.id === "cheese"), o = {};
    G.sv.coins = 99999; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto && G.setAuto(false); G.board(a); const R = G.ride;
    const I = (ax, mx) => ({mx: mx || 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false, ax: ax || 0});
    R.t = m.QT + m.BT + 2; for(let i = 0; i < 5; i++) G.update(.05, I());
    o.noTargets = !R.targets || R.targets.length === 0; o.hasWindowFlag = window.__dfSteerArrows === true;
    // → を 1びょう：みぎまわり（steer が ふえる）
    const s0 = R.steer; for(let i = 0; i < 20; i++) G.update(.05, I(1)); o.right = R.steer - s0;
    // ← を 2びょう：ひだりまわり（へる）
    const s1 = R.steer; for(let i = 0; i < 40; i++) G.update(.05, I(-1)); o.left = R.steer - s1;
    // スティック（mx）でも まわる
    const s2 = R.steer; for(let i = 0; i < 20; i++) G.update(.05, I(0, 1)); o.stick = R.steer - s2;
    // なんしゅうでも まわる（10びょう）
    const s3 = R.steer; for(let i = 0; i < 200; i++) G.update(.05, I(1)); o.many = R.steer - s3;
    // はなして ほうちすると ゆっくり まえに もどる
    const s4 = R.steer; for(let i = 0; i < 400; i++) G.update(.05, I(0)); o.back = Math.abs(((R.steer % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)); o.backDiff = Math.abs(R.steer - s4);
    // カメラの むき：steer が はんえいされる
    R.steer = 0; G.update(.05, I()); const c0 = G.camera().yaw; R.steer = Math.PI / 2; G.update(.0001, I()); const c1 = G.camera().yaw; o.camDiff = Math.abs(c1 - c0);
    // E を おしても チーズは とばない
    R.steer = 0; G.update(.05, Object.assign(I(), {act: true})); o.noShots = !R.shots || R.shots.length === 0;
    // キーボード：ArrowRight が lx（みまわし）に ならず ax に なる
    window.dispatchEvent(new KeyboardEvent("keydown", {code: "ArrowRight"})); const rd = C.read(); o.axKey = rd.ax; o.lxKey = rd.lx; window.dispatchEvent(new KeyboardEvent("keyup", {code: "ArrowRight"}));
    // ヒント
    o.hint = (R.h.hint.textContent || ""); o.crossHidden = R.h.cross.style.display === "none";
    G.endRide && G.endRide(false, true); o.flagOff = window.__dfSteerArrows === false;
    // おわったあとは ← → が みまわしに もどる
    window.dispatchEvent(new KeyboardEvent("keydown", {code: "ArrowRight"})); const rd2 = C.read(); o.axAfter = rd2.ax; window.dispatchEvent(new KeyboardEvent("keyup", {code: "ArrowRight"}));
    return o;
  });
  check(r.noTargets, "まとが ない"); check(r.hasWindowFlag, "ハンドル モード");
  check(r.right < -2.0 && r.right > -3.2, "→ で みぎまわり（とけいまわり） " + r.right); check(r.left > 4.0, "← で ひだりまわり " + r.left);
  check(r.stick < -2.0, "スティックでも まわる（みぎで とけいまわり） " + r.stick); check(Math.abs(r.many) > 20, "なんしゅうでも まわる " + r.many);
  check(r.backDiff > 0.1, "ほうちで まえに もどる " + r.backDiff); check(r.camDiff > 1.2, "カメラが ハンドルに あわせて まわる " + r.camDiff);
  check(r.noShots, "チーズは とばない"); check(r.axKey === 1 && r.lxKey === 0, "キーボードの → は ax（lx " + r.lxKey + "）");
  check(/ハンドル/.test(r.hint) && !/なげ/.test(r.hint), "ヒント: " + r.hint); check(r.crossHidden, "ねらいの ＋ は ない");
  check(r.flagOff, "おわったら もとに もどる"); check(r.axAfter === 0, "おわった あとは ax なし");
  check(errs.length === 0, "エラー " + errs.slice(0, 2));
  console.log(ng ? "NG " + ng + " 件 / OK（" + ok + " 項目）" : "OK（" + ok + " 項目）");
  await browser.close(); process.exit(ng ? 1 : 0);
})();
