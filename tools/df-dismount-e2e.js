// ドリーム・フロンティアの「おりる ときの 演出」を ぜんぶの のりもので しらべる テスト。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-dismount-e2e.js [のりものID ...]
// しらべる点（のりもの1つごとに）：
//   1. ゴールで ライドが おわったら「おりる 場面（mode=dismount）」に はいる（ワープして いきなり 歩きだし、にならない）
//   2. おわる 直前に、のりものが 変な ところで 長く とまって いない（STILL_MAX びょう いない）
//   3. のりばに はいって くる みちが かべ・みずうみ・たてものを さけている／はいって くる 速さが だんだん おそくなり、さいごに のりばの 中心で ぴたっと とまる
//   4. おりる 場面が おわったら、プレイヤーは のりばの 中心（a.board）に いて、歩ける（mode=walk）／のりものの ふちは 消えている
//   5. E で とばせる／Fn（途中で やめる）でも 同じ 場面を へて のりばに もどる／オートプレイでは みじかい版で、おわったら つぎへ すすめる
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
const STATIONARY = ["drop", "shoot", "maze", "jump", "rhythm"];   // もともと その場から うごかない（上下だけ・立ち止まって あそぶ）
const STILL_MAX = +(process.env.STILL_MAX || 3.5);
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }

(async () => {
  const want = process.argv.slice(2);
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 600}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.currentTime = 0; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; });
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.waitForTimeout(300);
  const ids = await page.evaluate(() => window.__df.att.filter((a) => a.kind !== "show" && a.kind !== "quest" && a.board).map((a) => a.id));
  console.log("のりもの " + ids.length + " こ：" + ids.join(" "));

  for(const id of ids){
    if(want.length && !want.includes(id)) continue;
    for(const variant of ["normal", "skip", "abort", "auto"]){
      cur = id + "/" + variant; const e0 = errs.length;
      const r = await page.evaluate(async ({id, variant}) => {
        const G = window.__df.game, a = window.__df.att.find((x) => x.id === id);
        G.sv.coins = 99999; G.sv.dm = {}; G.mode = "walk"; G.ride = null; G.dm = null; G._noQueue = true; G._noBoard = true; G.setAuto && G.setAuto(false);
        const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
        if(variant === "auto") G.setAuto(true);
        G.board(a);
        if(G.mode !== "ride") return {err: "のれなかった（mode=" + G.mode + "）"};
        const o = {id, steps: 0, ended: false, trace: [], still: 0, maxStill: 0};
        const LIMIT = 16000; let prev = null, endAt = null;
        while(G.mode === "ride" && o.steps < LIMIT){
          const i = (variant === "abort" && o.steps === 80) ? Object.assign({}, INP, {esc: true}) : INP;
          G.update(.05, i); o.steps++;
          if(G.mode !== "ride") break;
          const e = G.camera().eye; if(prev){ const v = Math.hypot(e[0] - prev[0], e[2] - prev[2]) / .05;  /* よこ（x・z）の うごきだけ見る */  if(v < .05) o.still += .05; else { o.maxStill = Math.max(o.maxStill, o.still); o.still = 0; } } prev = e.slice();
        }
        o.tailStill = o.still; o.maxStill = Math.max(o.maxStill, o.still);
        o.mode1 = G.mode; o.ended = G.mode !== "ride";
        if(G.mode !== "dismount") return o;
        const D = G.dm, b = {x: D.stop[0], z: D.stop[1]}, B0 = a.board; o.hasDm = !!D; o.outYaw = D.outYaw; o.stop = D.stop.slice(); o.L = D.L; o.ang = D.ang; o.own = D.own; o.move = D.move; o.Ta = D.Ta; o.short = D.short;
        o.frame0 = G.ui.el.frame.className;
        // 通り道が ふさがれていないか
        const W = G.world, OB = (await import('/dream-frontier/js/df-board.js')).obstacles(G), dx = Math.sin(D.ang), dz = Math.cos(D.ang); o.blocked = 0;
        for(let k = 0; k <= 20; k++){ const f = D.L * (1 - k / 20), x = b.x - dx * f, z = b.z - dz * f; for(const s of OB){ const e = Math.hypot(x - s.x, z - s.z), eb = Math.hypot(b.x - s.x, b.z - s.z); if(e < Math.min(s.r + .3, eb - .02)) o.blocked++; } if(x > -28 && x < 36 && z > 62.5 && z < 96) o.blocked++; }
        let dsteps = 0, lastD = null, rising = 0, skipDone = false; o.speeds = []; o.dists = [];
        while(G.mode === "dismount" && dsteps < 800){
          const i = (variant === "skip" && D.t > 1.0) ? Object.assign({}, INP, {act: true}) : INP;
          G.update(.05, i); dsteps++;
          if(G.mode !== "dismount") break;
          const e = G.camera().eye, dist = Math.hypot(e[0] - b.x, e[2] - b.z); o.dists.push(dist);
          if(lastD !== null) o.speeds.push((lastD - dist) / .05); lastD = dist;
        }
        o.dsteps = dsteps; o.dsec = +(dsteps * .05).toFixed(2);
        o.mode2 = G.mode; o.px = G.x; o.pz = G.z; o.bx = b.x; o.bz = b.z; o.dBoard = Math.hypot(G.x - B0.x, G.z - B0.z); o.rBoard = B0.r; o.yaw = G.yaw; o.frame1 = G.ui.el.frame.className; o.dmNull = G.dm === null;
        o.overlay = !!document.getElementById("dfBoard"); o.bodyBoarding = document.body.classList.contains("boarding");
        o.autoWait = G.auto && G.auto.wait; o.autoOn = !!(G.auto && G.auto.on);
        o.cnt = G.sv.dm[a.id];
        return o;
      }, {id, variant});
      if(r.err){ check(false, r.err); continue; }
      check(r.ended, "ライドが おわらない（" + r.steps + " ステップ）");
      check(r.mode1 === "dismount", "ライドが おわったあと「おりる 場面」に ならない（mode=" + r.mode1 + "）");
      if(r.mode1 !== "dismount") continue;
      if(variant === "normal" && !STATIONARY.includes(id)) check(r.tailStill <= STILL_MAX, "ゴールの まえに 変な ところで " + r.tailStill.toFixed(1) + "びょう とまっている（" + STILL_MAX + "びょう まで）");
      check(r.blocked === 0, "のりばに はいる みちが ふさがっている（" + r.blocked + " か所）");
      check(r.own || r.L > 0, "のりばに はいる みちが ない（L=" + r.L + "）");
      check(r.mode2 === "walk", "おりる 場面が おわらない（mode=" + r.mode2 + ", " + r.dsec + "びょう）");
      check(r.dsec <= (variant === "normal" ? 12 : 8), "おりる 場面が ながすぎる（" + r.dsec + "びょう）");
      check(Math.hypot(r.px - r.bx, r.pz - r.bz) < .01, "おりたあとの いちが とまった いちと ちがう（" + r.px.toFixed(2) + "," + r.pz.toFixed(2) + " ／ " + r.bx + "," + r.bz + "）");
      check(r.dBoard <= r.rBoard, "おりた いちが のりば（のる ばしょ）から はなれすぎ（" + r.dBoard.toFixed(2) + " > " + r.rBoard + "）");
      { let dy = Math.atan2(Math.sin(r.yaw - r.outYaw), Math.cos(r.yaw - r.outYaw)); check(Math.abs(dy) < .01, "おりたあとの むきが でぐちの ほうでは ない（" + dy.toFixed(2) + "）"); }
      check(r.dmNull && !r.overlay && !r.bodyBoarding, "おりる 場面の 画面が のこっている");
      check(r.frame1 === "", "のりものの ふちが のこっている（" + r.frame1 + "）");
      check(/^veh-/.test(r.frame0), "おりる 場面で のりものの ふちが 出ていない（" + r.frame0 + "）");
      if(!r.own && r.L > 0 && variant !== "skip"){
        const sp = r.speeds, n = Math.max(1, Math.floor(r.Ta / .05));
        let mono = true; for(let i = 1; i < n - 1; i++) if(sp[i] > sp[i - 1] + .06) { mono = false; break; }
        check(mono, "はいって くる 速さが だんだん おそく ならない");
        check(r.dists[n - 1] < .05, "のりばの 中心で とまらない（のこり " + (r.dists[n - 1] || 0).toFixed(2) + "）");
        check(r.dists[0] > r.L * .8 - .5, "のりばに はいる はじまりの きょりが みじかい（" + r.dists[0].toFixed(2) + "/" + r.L + "）");
      }
      if(variant === "skip") check(r.dsec < 3.5, "E で とばせない（" + r.dsec + "びょう）");
      if(variant === "auto"){ check(r.autoOn, "オートが とまった"); check(r.autoWait >= 1.0, "オート：おりたあと すぐ つぎへ いかず すこし まつ（wait=" + r.autoWait + "）"); check(r.short, "オートは みじかい版"); }
      if(variant === "abort") check(r.short, "とちゅうで やめたとき みじかい版");
      check(errs.length === e0, "エラー：" + errs.slice(e0, e0 + 2).join(" | "));
      if(variant === "normal") console.log("  " + id + "：ライド 手前の とまり " + r.tailStill.toFixed(1) + "びょう／のりば きょり " + r.L + "／" + r.dsec + "びょう" + (r.own ? "／でぐち型" : r.move ? "／うごく床" : ""));
    }
  }
  check(errs.length === 0, "ページの エラー: " + errs.slice(0, 3).join(" | "));
  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）");
  process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
