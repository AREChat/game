// ゴースト・ギャラリーの まえぶたい／ライドを きせつ ごとに スクリーンショットに する。
//   BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-ghost-shots.js OUTDIR [season=halloween,normal,christmas] [times=pre:5,pre:20,ride:15] [w=800] [h=450]
"use strict";
const {chromium} = require("playwright");
const out = process.argv[2] || "/tmp/ghshots";
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(k + "=")); return a ? a.slice(k.length + 1) : d; };
const seasons = arg("season", "halloween,normal,christmas").split(","), pts = arg("times", "pre:5,pre:20,ride:15").split(","), W = +arg("w", 800), H = +arg("h", 450);
const BASE = process.env.BASE || "http://localhost:8098";
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: W, height: H}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.duration = 2; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; const l = document.getElementById("loading"); if(l) l.classList.add("off"); });
  await page.waitForTimeout(300);
  for(const sea of seasons) for(const p of pts){
    const [ph, tt] = p.split(":"), tv = +tt;
    const info = await page.evaluate(async (o) => {
      const G = window.__df.game, B = window.__df.B, a = window.__df.att.find((x) => x.id === "ghost"), VM = await import("/dream-frontier/js/df-voice.js"); VM.voiceReset();
      G.sv.coins = 1000; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto(true); G._ghSeason = o.sea;
      G.board(a); const R = G.ride, INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
      let n = 0; let tgt = o.tv; if(o.ph === "room"){ const TM = await import("/dream-frontier/js/df-x-ghostour.js"), P = TM.plan(o.sea), r = P.rooms[Math.floor(o.tv)]; tgt = r.t0 + (o.tv % 1) * (r.t1 - r.t0); }
      const cond = () => o.ph === "pre" ? (R.preshow && R.t < o.tv) : (R.preshow || R.t < tgt);
      while(G.mode === "ride" && cond() && n++ < 40000) G.update(.05, INP);
      document.querySelectorAll("body > div").forEach((e) => { const c = e.style.cssText; if(/position:\s*fixed/.test(c) && /z-index:\s*[56]/.test(c)) e.style.opacity = "0"; });
      const fd = document.getElementById("fade"); if(fd){ fd.classList.remove("go"); fd.style.opacity = "0"; fd.style.display = "none"; }
      const DD = G.dyn(G.t); B.frame(G.camera(), G.env(), DD, G.t);
      return {pre: !!R.preshow, t: +R.t.toFixed(1), nd: DD.length, tour: !!R.tour, cap: R.cap && R.cap.text && R.cap.text.slice(0, 30), total: R.pl && +R.pl.total.toFixed(0)};
    }, {sea, ph, tv});
    const f = out + "/" + sea + "_" + ph + tt + ".png"; await page.screenshot({path: f}); console.log(f, JSON.stringify(info));
  }
  if(errs.length) console.log("ERR", errs.slice(0, 3));
  await browser.close();
})();
