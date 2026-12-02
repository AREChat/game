// ドリーム・フロンティア「ほしのたまご／コスモクルーズ」の 場面ごとの 絵を スクリーンショットに する（演出の みくらべ用）。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-cosmo-shots.js OUTDIR [egg|cosmo] [ids=0,1,2,3,4] [u=25] [w=800] [h=450]
"use strict";
const {chromium} = require("playwright");
const out = process.argv[2] || "/tmp/cosshots";
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(k + "=")); return a ? a.slice(k.length + 1) : d; };
const ride = "cosmo", PAT = process.argv.includes("egg") ? "e5" : "c3";   // コスモクルーズ（2026-11-30 に ほしのたまごを とうごう）：egg を つけると たまごとどけ（5シーン）
const ids = arg("ids", "0,1,2,3,4").split(",").map(Number), uu = arg("u", "25").split(",").map(Number), W = +arg("w", 800), H = +arg("h", 450);
const BASE = process.env.BASE || "http://localhost:8098";
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: W, height: H}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} window.__au = []; window.Audio = class { constructor(u){ this.src = u; this.volume = 1; this.paused = true; this.duration = 2; window.__au.push(this); } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.evaluate(() => { const l = document.getElementById("loading"); if(l) l.classList.add("off"); });
  await page.waitForTimeout(300);
  for(let k = 0; k < ids.length; k++){
    for(const u of uu){
      // 1ライド分を進める（1シーン目だけ さいしょから／あとは そのシーンの とちゅうまで）
      const info = await page.evaluate(async (o) => {
        const G = window.__df.game, B = window.__df.B, a = window.__df.att.find((x) => x.id === o.ride), VM = await import("/dream-frontier/js/df-voice.js"); VM.voiceReset();
        G.sv.coins = 1000; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto(true); G._cs3Pick = o.picks; G._cosPat = o.pat;
        G.board(a); const R = G.ride, INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
        const target = o.si * 60 + o.u; let n = 0; while(G.mode === "ride" && G.ride.t < target && n++ < 20000) G.update(.05, INP);
        document.querySelectorAll("body > div").forEach((e) => { const c = e.style.cssText; if(/position:\s*fixed/.test(c) && /z-index:\s*[56]/.test(c)) e.style.opacity = "0"; });   // フラッシュ・どーん文字の ふぇーどを 止める（アニメ停止中のため）
        if(!o.card) document.querySelectorAll(".dfcard,.dfshock").forEach((e) => { e.style.display = "none"; });   // タイトルカードは アニメで でるので、きめうちの 撮影では けす（card=1 で のこす）
        const fd = document.getElementById("fade"); if(fd){ fd.classList.remove("go"); fd.style.opacity = "0"; fd.style.display = "none"; }   // のりこみの ホワイトアウト
        B.frame(G.camera(), G.env(), G.dyn(G.t), G.t);
        const S = G.ride && G.ride.S; return {kind: S && S.kind, name: S && S.name, stars: G.ride && G.ride.stars, t: G.ride && G.ride.t};
      }, {ride, pat: PAT, picks: ids.slice(), si: k, u, card: process.argv.includes("card=1")});
      const f = out + "/" + ride + "_s" + k + "_u" + u + ".png"; await page.screenshot({path: f}); console.log(f, JSON.stringify(info));
    }
  }
  if(errs.length) console.log("ERR", errs.slice(0, 3));
  await browser.close();
})();
