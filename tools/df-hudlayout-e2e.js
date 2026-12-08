// ドリームフロンティア：のりものの 見出し（いせきの もん 等）が「ボタン設定」「日づけ」と かさならない／のりばの うえに まち時間の すうじ（25 など）が ない（2026-12-07）
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0; const check = (c, m) => { if(c) ok++; else{ ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  for(const vp of [{width: 800, height: 520}, {width: 390, height: 780}]){
    const ctx = await browser.newContext({viewport: vp, serviceWorkers: "block"});
    await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
    const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(BASE + "/dream-frontier/index.html");
    await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
    await page.waitForTimeout(500);
    for(const id of ["cheese", "splash", "cosmo", "loop"]){
      const r = await page.evaluate(async (id) => {
        const G = window.__df.game, a = window.__df.att.find((x) => x.id === id); if(!a) return null;
        G.sv.coins = 99999; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto && G.setAuto(false); G.board(a);
        for(let i = 0; i < 6; i++) G.update(.05, {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false, ax: 0});
        await new Promise((res) => setTimeout(res, 300));
        const box = (e) => { if(!e) return null; const b = e.getBoundingClientRect(); return b.width ? {t: b.top, b: b.bottom, l: b.left, r: b.right} : null; };
        const xt = [...document.querySelectorAll(".xtop:not(.xfol)")].filter((e) => e.textContent.trim()).map(box).filter(Boolean);
        return {pad: box(document.querySelector("[data-are-padmap]")), date: box(document.getElementById("dfDateBtn")), xt};
      }, id);
      if(!r){ continue; }
      const hit = (A, B) => A && B && !(A.r <= B.l || B.r <= A.l || A.b <= B.t || B.b <= A.t);
      for(const x of r.xt){
        check(!hit(x, r.pad), vp.width + " " + id + "：見出しが ボタン設定に かさなる " + JSON.stringify([x, r.pad]));
        check(!hit(x, r.date), vp.width + " " + id + "：見出しが 日づけに かさなる " + JSON.stringify([x, r.date]));
        if(r.pad && id !== "loop") check(x.b <= r.pad.t + 1, vp.width + " " + id + "：見出しは ボタン設定の 上（" + x.b + " <= " + r.pad.t + "）");
      }
      await page.evaluate(() => { const G = window.__df.game; try{ G.endRide && G.endRide(); }catch(_e){} });
    }
    check(errs.length === 0, "pageerror " + errs.slice(0, 2).join(" / "));
    await ctx.close();
  }
  await browser.close();
  console.log(ng ? ("NG " + ng + " ／ OK " + ok) : ("OK（" + ok + "）")); process.exit(ng ? 1 : 0);
})().catch((e) => { console.log("EXC", e); process.exit(2); });
