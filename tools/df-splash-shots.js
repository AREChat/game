// バードスプラッシュの 場面ごとの 絵を スクリーンショットに する（みくらべ用）。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-splash-shots.js OUTDIR [w=800] [h=450] [at=name:+sec,...]
//   at の れい：meadow:12,drop1:0.5   （ばめんの はじまり + びょう）
"use strict";
const {chromium} = require("playwright");
const out = process.argv[2] || "/tmp/splshots";
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(k + "=")); return a ? a.slice(k.length + 1) : d; };
const W = +arg("w", 800), H = +arg("h", 450), BASE = process.env.BASE || "http://localhost:8098";
const AT = arg("at", "board:5,gate:6,meadow:14,snow:12,desert:10,sea:12,story:10,ramp1:10,chase:12,cave:14,thorn:14,ramp3:10,top3:3,fin:9,photo:7,exit:3").split(",").map((x) => x.split(":"));
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: W, height: H}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.duration = 2; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; const l = document.getElementById("loading"); if(l) l.classList.add("off"); });
  await page.waitForTimeout(300);
  for(const [name, off] of AT){
    const info = await page.evaluate(async (o) => {
      const G = window.__df.game, B = window.__df.B, a = window.__df.att.find((x) => x.id === "splash"), m = await import("/dream-frontier/js/df-x-splash.js"), Z = m.sim();
      const T0 = {board: 0, gate: Z.secT.gate, meadow: Z.secT.meadow, snow: Z.secT.snow, desert: Z.secT.desert, sea: Z.secT.sea, story: Z.secT.story, ramp1: Z.A.tx.ramp1, drop1: Z.A.tx.drop1, chase: Z.secT.chase, cave: Z.secT.cave, thorn: Z.secT.thorn, ramp3: Z.A.tx.ramp3, top3: Z.A.holdStart.top3, fin: Z.secT.fin, photo: Z.A.holdStart.photo, exit: Z.secT.exit}[o.name] ?? Z.A.tx[o.name];   // hr4／hp4／hd4（フェイントの のぼり：はじまり／てっぺん／おちる ばしょ）も 指定できる
      G.sv.coins = 1000; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto && G.setAuto(false);
      const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
      G.board(a); const R = G.ride; const target = T0 + o.off; let n = 0; while(G.mode === "ride" && R.t < target && n++ < 30000) G.update(.05, INP);
      { const ST = await import("/dream-frontier/js/df-stages.js"); for(const id of ST.STAGE_LAYERS[G.stageName()] || []) B.setHidden(id, false); if(B.showProps) B.showProps(false); }   // のっている ばめんの 舞台を 見せる（main.js と おなじ）
      document.querySelectorAll("body > div").forEach((e) => { const c = e.style.cssText; if(/position:\s*fixed/.test(c) && /z-index:\s*[56]/.test(c)) e.style.opacity = "0"; });
      const fd = document.getElementById("fade"); if(fd){ fd.classList.remove("go"); fd.style.opacity = "0"; fd.style.display = "none"; }
      B.frame(G.camera(), G.env(), G.dyn(G.t), G.t);
      try{ const d = R.h && R.h.dfx; if(d) for(const k of ["ir1","ir2","vf","sb","st","rg","dp"]) if(d[k] && o.hideFx) d[k].style.display = "none"; }catch(_e){}
      return {t: +R.t.toFixed(1), pho: R.h && R.h.photo && R.h.photo.style.opacity + "/" + R.h.photo.style.display, fall: JSON.stringify(R.fallShot || null), sec: R.sec, fol: R.fol, cap: R.cap && R.cap.who + ": " + R.cap.text.slice(0, 28)};
    }, {name, off: +off, hideFx: !!process.env.HIDEFX});
    const f = out + "/spl_" + name + ".png"; await page.screenshot({path: f}); console.log(f, JSON.stringify(info));
  }
  if(errs.length) console.log("ERR", errs.slice(0, 3));
  await browser.close();
})();
