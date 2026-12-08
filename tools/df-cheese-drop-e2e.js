// チーズいせき：きゅうこうか（場面3 つりばし／場面5 ずどーん）の スピード線・しぶき・しゃしんを しらべる。 しゃしんは ライドで 1回だけ（場面5 の ずどーん の しゅんかん）。
//   BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-cheese-drop-e2e.js
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  for(const vp of [{width: 800, height: 520, name: "よこ"}, {width: 390, height: 780, name: "たて"}, {width: 740, height: 360, name: "スマホよこ"}]){
    cur = vp.name;
    const ctx = await browser.newContext({viewport: {width: vp.width, height: vp.height}, serviceWorkers: "block", hasTouch: vp.width < 500 || vp.height < 400});
    await ctx.addInitScript(() => { window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.currentTime = 0; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} });
    const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(BASE + "/dream-frontier/index.html");
    await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
    await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
    await page.waitForTimeout(300);
    const setup = await page.evaluate(async () => {
      const m = await import("/dream-frontier/js/df-x-cheese.js"), G = window.__df.game, a = window.__df.att.find((x) => x.id === "cheese");
      G.sv.coins = 99999; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto && G.setAuto(false);
      G.board(a); window.__cdR = G.ride; return {mode: G.mode};
    });
    check(setup.mode === "ride", "のれた");
    const r = {};
    for(const k of [3, 5]){
      // 1) 時間を すすめて、しゃしんの あとまで（スピード線・しぶき・バースト を 集める）
      const A = await page.evaluate(async (k) => {
        const m = await import("/dream-frontier/js/df-x-cheese.js"), RP = m.__rp(), G = window.__df.game, R = window.__cdR;
        const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false}, t0 = m.QT + m.BT;
        R.t = t0 + RP.tS[k] + (k === 3 ? 14 : 18); R.sx = {}; const o = {slMax: 0, wv: false, conf: 0, shot: false};
        for(let i = 0; i < 400 && G.mode === "ride"; i++){
          G.update(.05, INP); if(!R.V || R.V.k !== k) continue; const d = R.h.dfx;
          o.slMax = Math.max(o.slMax, +d.sl.style.opacity || 0); if(d.wv.style.animation.indexOf("dfwave") >= 0) o.wv = true;
          o.conf = Math.max(o.conf, d.r.querySelectorAll(".dfpc").length); if(R.sx[k + "_shot"]) o.shot = true;
          if(R.sx[k + "_wv"] && R.V.u > (k === 3 ? 20.4 : 29.0)) break;
        }
        o.u = R.V && R.V.u; return o;
      }, k);
      await page.waitForTimeout(1000);
      // 2) リアルタイムで カードが ひらくのを まって しらべる
      const B = await page.evaluate(() => {
        const R = window.__cdR, d = R.h.dfx, rect = (e) => { const b = e.getBoundingClientRect(); return {l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height}; };
        const hit = (A, B) => A.l < B.r - 1 && A.r > B.l + 1 && A.t < B.b - 1 && A.b > B.t + 1;
        const vis = d.dp.style.display === "block" && d.dp.style.opacity === "1", o = {vis, ovl: []};
        if(vis){ const A = rect(d.dp); o.rect = A; o.html = d.dp.textContent;
          const others = [...document.querySelectorAll("button, .xbtn, .xpill, .xh, #lgBtn, #sndBtn, #padBtn, #exitBtn, #homeBtn, .dock *")].filter((e) => e.offsetParent !== null && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).opacity !== "0");
          for(const e of others){ const Bq = rect(e); if(Bq.w > 0 && hit(A, Bq)) o.ovl.push((e.id || e.className || e.tagName) + ":" + (e.textContent || "").slice(0, 10)); }
          const ph = R.h.photo; if(ph && ph.style.display === "block" && ph.style.opacity === "1" && hit(A, rect(ph))) o.ovl.push("photo"); }
        return o; });
      r[k] = Object.assign(A, B);
      if(B.vis){ await page.waitForTimeout(2900); r[k].late = await page.evaluate(() => {   // すみへ とんだ あとで ほかの UI と かさならない
        const R = window.__cdR, d = R.h.dfx, rect = (e) => { const b = e.getBoundingClientRect(); return {l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height}; };
        const hit = (A, B) => A.l < B.r - 1 && A.r > B.l + 1 && A.t < B.b - 1 && A.b > B.t + 1, A = rect(d.dp), o = {rect: A, ovl: []};
        const others = [...document.querySelectorAll("button, .xbtn, .xpill, .xh, #lgBtn, #sndBtn, #padBtn, #exitBtn, #homeBtn, .dock *")].filter((e) => e.offsetParent !== null && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).opacity !== "0" && !e.closest("#dfCap") && e.id !== "startBtn");
        for(const e of others){ const Bq = rect(e); if(Bq.w > 0 && hit(A, Bq)) o.ovl.push((e.id || e.className || e.tagName) + ":" + (e.textContent || "").slice(0, 10)); } return o; }); }
      await page.waitForTimeout(B.vis ? 2600 : 5200);
      r[k].gone = await page.evaluate(() => { const d = window.__cdR.h.dfx.dp; return d.style.display === "none" || d.style.opacity === "0"; });
    }
    r.after = await page.evaluate(() => { const G = window.__df.game; G.endRide && G.endRide(false, false); return document.querySelectorAll(".dfdp,.dfsl").length; });
    for(const k of [3, 5]){
      const o = r[k]; if(!o){ check(false, "場面" + k + " なし"); continue; }
      check(o.slMax > .5, "場面" + k + "：スピード線が でる（" + o.slMax.toFixed(2) + "）");
      if(k === 3){ check(!o.vis && !o.shot, "場面3：しゃしんは ない（ライドで 1回だけ）"); } else check(o.vis && o.shot, "場面" + k + "：しゃしんカードが でる");
      check(o.wv, "場面" + k + "：しぶき（みずの カベ）");
      check(o.conf > 5, "場面" + k + "：チーズの バースト（" + o.conf + "）");
      if(k === 5){
        check(o.gone, "場面" + k + "：しばらくして きえる");
        check(o.late && o.late.ovl.length === 0, "場面" + k + "：すみに とんだ あと ほかの UI と かさならない（" + (o.late && o.late.ovl.join(" ")) + "）");
        check(o.rect && o.rect.l >= 0 && o.rect.r <= vp.width && o.rect.t >= 0 && o.rect.b <= vp.height, "場面" + k + "：どーんと でた ときも がめんに おさまる（" + JSON.stringify(o.rect) + "）");
        check(o.late && o.late.rect.l >= 0 && o.late.rect.r <= vp.width && o.late.rect.t >= 0 && o.late.rect.b <= vp.height, "場面" + k + "：すみでも がめんに おさまる（" + JSON.stringify(o.late && o.late.rect) + "）");
      }
    }
    check(r.after === 0, "おわったら そうちが のこらない（" + r.after + "）");
    check(errs.length === 0, "JSエラーなし（" + errs.join(" | ").slice(0, 200) + "）");
    await ctx.close();
  }
  await browser.close();
  console.log(ng ? "NG " + ng + " ／ OK " + ok : "OK（" + ok + " 項目）"); process.exit(ng ? 1 : 0);
})();
