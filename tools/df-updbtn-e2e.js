// ドリームフロンティア：パソコン表示で、右上の「更新」ボタンと「瞬間移動／オートプレイ」が かさならない（2026-12-13）
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0; const check = (c, m) => { if(c) ok++; else{ ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  for(const vp of [{width: 1280, height: 720}, {width: 800, height: 520}]){
    const ctx = await browser.newContext({viewport: vp, serviceWorkers: "block"});
    await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
    const page = await ctx.newPage();
    await page.goto(BASE + "/dream-frontier/index.html?auto=1");
    await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
    await page.waitForFunction(() => window.__dfStarted === true, null, {timeout: 30000});
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => {
      const box = (e) => { if(!e) return null; const b = e.getBoundingClientRect(); return b.width ? {t: b.top, b: b.bottom, l: b.left, r: b.right} : null; };
      return {touch: document.body.classList.contains("touch"), upd: box(document.getElementById("arePwaUpdBtn")), tp: box(document.getElementById("bTp")), auto: box(document.getElementById("bAuto"))};
    });
    check(!r.touch, vp.width + "：パソコン表示のはず");
    check(!!r.upd && !!r.tp && !!r.auto, vp.width + "：ボタンが 表示されている " + JSON.stringify(r));
    const hit = (A, B) => A && B && !(A.r <= B.l || B.r <= A.l || A.b <= B.t || B.b <= A.t);
    check(!hit(r.upd, r.tp), vp.width + "：更新と瞬間移動が かさなる " + JSON.stringify(r));
    check(!hit(r.upd, r.auto), vp.width + "：更新とオートプレイが かさなる " + JSON.stringify(r));
    await ctx.close();
  }
  await browser.close();
  console.log(ok + " ok / " + ng + " ng"); process.exit(ng ? 1 : 0);
})();
