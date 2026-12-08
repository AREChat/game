// 「ボタン・ひょうじが かさならない」ことを ぜんぶの のりもので しらべる（PC よこ・スマホ たて）。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-overlay-e2e.js [id,id,...]
// ライド中、がめんに ういている ボタン・ラベル（fixed/absolute で もじが ある もの）どうしが かさなったら NG。
//   （キャンバス・全画面の フラッシュ/ぬれ エフェクト・おやこ かんけいの ようそは のぞく）
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
const only = (process.argv[2] || "").split(",").filter(Boolean);
let ok = 0, ng = 0;
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  for(const vp of [{width: 900, height: 560, n: "PCよこ"}, {width: 390, height: 780, n: "スマホたて"}, {width: 740, height: 360, n: "スマホよこ"}, {width: 360, height: 640, n: "スマホたて小"}, {width: 667, height: 320, n: "スマホよこ小"}].filter((v) => !process.env.VPS || process.env.VPS.split(",").includes(v.n))){
    const ctx = await browser.newContext({viewport: {width: vp.width, height: vp.height}, serviceWorkers: "block", hasTouch: vp.n !== "PCよこ", isMobile: vp.n !== "PCよこ"});
    await ctx.addInitScript(() => { window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.currentTime = 0; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
    const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(BASE + "/dream-frontier/index.html?auto=1");
    await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
    await page.waitForTimeout(1000);
    for(let i = 0; i < 3; i++){ await page.keyboard.press("Enter"); await page.waitForTimeout(100); }
    const ids = await page.evaluate(() => window.__df.att.filter((a) => a.board && a.kind !== "quest" && a.kind !== "show").map((a) => a.id));
    for(const id of ids){
      if(only.length && !only.includes(id)) continue;
      await page.evaluate((id) => { const G = window.__df.game, a = window.__df.att.find((x) => x.id === id); try{ if(G.mode !== "walk"){ G.endRide && G.endRide(false, true); if(G.dm) G.finishDismount(); } }catch(e){} G.mode = "walk"; G.ride = null; G.sv.coins = 500; G._noQueue = true; G._noBoard = true; G.board(a); }, id);
      await page.waitForTimeout(1800);
      const r = await page.evaluate(() => {
        const els = [];
        for(const e of document.querySelectorAll("body *")){
          const cs = getComputedStyle(e); if(cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < .05) continue;
          const inWrap = e.parentElement && (e.parentElement.id === "hud" || e.parentElement.id === "rideHud"); if(!(["fixed", "absolute"].includes(cs.position) || inWrap) || e.tagName === "CANVAS" || e.id === "rideHud" || e.id === "hud") continue;   // rideHud・hud は ぜんたいを おおう ふくろ（なかの ようそを しらべる）
          let b = e.getBoundingClientRect(); if(e.classList.contains("xbig")){ const rg = document.createRange(); rg.selectNodeContents(e); b = rg.getBoundingClientRect(); }   // xbig は よこいっぱいの はこ → もじの ところだけ はかる
          if(b.width < 18 || b.height < 12 || b.right < 0 || b.bottom < 0 || b.left > innerWidth || b.top > innerHeight) continue;
          if(b.width > innerWidth * .9 && b.height > innerHeight * .45) continue;
          if(cs.pointerEvents === "none" && !(e.textContent || "").trim()) continue;
          const txt = (e.textContent || "").trim(); if(!txt && e.tagName !== "BUTTON") continue;
          els.push({e, b, txt: txt.slice(0, 18), id: e.id || String(e.className).slice(0, 14)});
        }
        const leaf = els.filter((x) => !els.some((y) => y !== x && x.e.contains(y.e) && !(y.e.contains(x.e))));
        const out = [];
        for(let i = 0; i < leaf.length; i++) for(let j = i + 1; j < leaf.length; j++){
          const a = leaf[i], b = leaf[j]; if(a.e.contains(b.e) || b.e.contains(a.e)) continue;
          const w = Math.min(a.b.right, b.b.right) - Math.max(a.b.left, b.b.left), h = Math.min(a.b.bottom, b.b.bottom) - Math.max(a.b.top, b.b.top);
          if(w > 4 && h > 4) out.push(a.id + "「" + a.txt + "」×" + b.id + "「" + b.txt + "」(" + Math.round(w) + "×" + Math.round(h) + ")");
        }
        return out;
      });
      if(r.length){ ng++; console.log("NG: [" + vp.n + " " + id + "] " + r.slice(0, 4).join(" / ")); } else ok++;
    }
    if(errs.length){ ng++; console.log("NG: [" + vp.n + "] ページエラー " + errs.slice(0, 2).join(" | ")); }
    await ctx.close();
  }
  console.log(`\n${ng ? "NG あり" : "OK"}（${ok} ばめん ただしい／${ng} NG）`);
  await browser.close(); process.exit(ng ? 1 : 0);
})();
