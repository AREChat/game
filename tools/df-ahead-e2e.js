// 前を走る ほかの おきゃくさんの のりもの：まち時間 5ふん いじょうで 1〜3だい／5ふん みまんは 0だい／かんらんしゃ・コスモ・タワーは 出さない
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
(async () => {
  const b = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]});
  const ctx = await b.newContext({serviceWorkers: "block"}); await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(BASE + "/dream-frontier/index.html"); await p.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  const ids = process.argv[2] ? process.argv[2].split(",") : ["sky", "mine", "ghost", "safari", "ship", "worldjet", "sweets", "aurora", "loop", "splash", "cheese", "wheel", "cosmo", "drop"];
  const WANT = {sky: 1, mine: 1, ghost: 1, safari: 1, ship: 1, worldjet: 1, sweets: 1, aurora: 1, loop: 1, splash: 1, cheese: 1, wheel: 0, cosmo: 0, drop: 0};
  let bad = 0;
  for(const id of ids){
    for(const [aw, exp] of [[40, 3], [20, 2], [7, 1], [3, 0]]){
      const r = await p.evaluate(async ([id, aw, ticks]) => {
        const D = await import("/dream-frontier/js/df-data.js"), G = window.__df.game, a = D.byId(id), INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
        try{ if(G.ride) G.endRide(true, true); }catch(_e){}
        G.mode = "walk"; G._noQueue = true; G._via = null; G.board(a); const R = G.ride; if(!R) return {err: "のれない " + G.mode};
        R.aw = aw; let max = 0, n = 0;
        if(id === "cheese"){ const m = await import("/dream-frontier/js/df-x-cheese.js"); R.t = m.QT + m.BT + 50; }   // チーズいせき：ならぶ 行列と さいしょの 場面は とばして、ライドの とちゅうから みる
        for(let i = 0; i < ticks && G.mode === "ride"; i++){ G.update(.05, INP); if(i % 10 === 0){ const Dn = G.dyn(G.t); let c = 0; for(const d of Dn){ if(d && d.m && /^ahcar|^ahead_/.test(d.m)) c++; else if(d && (d.m === "ch_jeep" || d.m === "sp_log")) c++; } n++; max = Math.max(max, (id === "cheese" || id === "splash") ? Math.max(0, c - 1) : c); } }
        const ends = G.mode; try{ if(G.ride) G.endRide(true, true); }catch(_e){} return {max, n, ends};
      }, [id, aw, id === "ghost" ? 2400 : 700]);
      let okk, msg; if(r.err){ okk = false; msg = r.err; } else { const w = WANT[id] === 0 ? 0 : id === "ghost" ? Math.min(exp, 1) : exp; okk = r.max === w; msg = "最大" + r.max + "台（期待 " + w + "）サンプル" + r.n; }
      if(!okk) bad++; console.log((okk ? "OK " : "NG ") + id + " まち時間" + aw + "ふん：" + msg);
    }
  }
  if(errs.length){ bad++; console.log("ERR", errs.slice(0, 3)); } console.log(bad ? "NG " + bad + "件" : "OK"); await b.close();
})();
