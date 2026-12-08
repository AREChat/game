// チーズいせき：しかけ（かべが くずれる／とげとげ／おとしあな）を スクリーンショットに する。
//   BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-cheese-gag-shots.js OUTDIR [pts=1:28.5,1:29.5] [w=800] [h=450]
"use strict";
const {chromium} = require("playwright");
const out = process.argv[2] || "/tmp/chshots";
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(k + "=")); return a ? a.slice(k.length + 1) : d; };
const SEAS = arg("season", ""), ST = arg("st", ""), pts = arg("pts", "1:28.5,1:29.5,1:30.5,1:31.5,1:21,4:9.8").split(","), W = +arg("w", 800), H = +arg("h", 450);
const BASE = process.env.BASE || "http://localhost:8098";
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: W, height: H}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.currentTime = 0; this.duration = 2; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; const l = document.getElementById("loading"); if(l) l.classList.add("off"); });
  await page.waitForTimeout(300);
  await page.evaluate(async (o) => { const G = window.__df.game, a = window.__df.att.find((x) => x.id === "cheese"); G.sv.coins = 99999; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto && G.setAuto(false); if(o.st !== "") G._chSt = +o.st; if(o.sea) G._chSeason = o.sea; G.board(a); window.__cR = G.ride; }, {st: ST, sea: SEAS});
  for(const p of pts){
    const [kk, uu] = p.split(":"), k = +kk, u = /^f/.test(uu) ? uu : +uu;
    const info = await page.evaluate(async (o) => {
      const m = await import("/dream-frontier/js/df-x-cheese.js"), RP = m.__rp(), G = window.__df.game, B = window.__df.B, R = window.__cR, INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
      const t0 = m.QT + m.BT + RP.tS[o.k]; if(typeof o.u === "string") o.u = m.__t4().fire0 + parseFloat(o.u.slice(1));
      // すこし てまえから 1/20びょうずつ すすめる（イベントが じゅんばんに おきる）
      let t = Math.max(R.t, t0 + o.u - 1.2); if(R.t > t0 + o.u) t = t0 + o.u - 1.2; R.t = t; R.sx = {}; R.usedJ = new Set();
      for(let i = 0; i < 400 && R.t < t0 + o.u && G.mode === "ride"; i++) G.update(.05, INP);
      document.querySelectorAll("body > div").forEach((e) => { const c = e.style.cssText; if(/position:\s*fixed/.test(c) && /z-index:\s*[56]/.test(c)) e.style.opacity = "0"; });
      const fd = document.getElementById("fade"); if(fd){ fd.classList.remove("go"); fd.style.opacity = "0"; fd.style.display = "none"; }
      B.frame(G.camera(), G.env(), G.dyn(G.t), G.t);
      return {k: R.V && R.V.k, u: R.V && +R.V.u.toFixed(2), yOff: R.V && +R.V.yOff.toFixed(2)};
    }, {k, u});
    const f = out + "/c" + kk + "_" + uu + (ST !== "" ? "_st" + ST : "") + ".png"; await page.screenshot({path: f}); console.log(f, JSON.stringify(info));
  }
  if(errs.length) console.log("ERR", errs.slice(0, 3));
  await browser.close();
})();
