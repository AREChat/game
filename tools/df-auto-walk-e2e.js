// オートプレイで ほんとうに あるいて ぜんぶの アトラクションの いりぐちへ いけるか（かべで とまって「ちかみち（しゅんかん いどう）」に ならないか）
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098", ONLY = process.argv[2];
(async () => {
  const b = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]});
  const ctx = await b.newContext({serviceWorkers: "block"}); await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(BASE + "/dream-frontier/index.html"); await p.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  const res = await p.evaluate(async (only) => {
    const G = window.__df.game, att = window.__df.att.filter((a) => a.board && a.kind !== "show" && (!only || a.id === only)), out = [];
    const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
    for(const a of att){
      G.mode = "walk"; G.ride = null; G._noBoard = false; G.x = 0; G.z = 18; G.yaw = 0; G.sv.coins = 5000; G.setAuto(true); G.auto.tgt = null; G.auto.wait = 0; G.autoPick = () => a;
      let tele = false, boarded = false, t = 0, wall = 0; const toast0 = G.ui.toast; G.ui.toast = (m) => { if(/ちかみち/.test(m)) tele = true; };
      const oldBoard = G.board; G.board = function(x){ boarded = true; G.mode = "walk"; G.auto.tgt = null; };
      const solids = G.world.solids;
      while(t < 150 && !tele && !boarded){ G.update(.05, INP); t += .05; for(const s of solids){ if(s.r > 1.5 && Math.hypot(G.x - s.x, G.z - s.z) < s.r - .2) wall++; } }
      out.push({id: a.id, ok: boarded && !tele, tele, t: +t.toFixed(0), wall}); G.board = oldBoard; G.ui.toast = toast0; G.autoPick = undefined; delete G.autoPick; G.setAuto(false);
    }
    return out;
  }, ONLY);
  let bad = 0; for(const r of res){ const ng = !r.ok || r.wall > 0; if(ng) bad++; console.log((ng ? "NG " : "OK ") + r.id + " " + r.t + "びょう" + (r.tele ? " ちかみち" : "") + (r.wall ? " かべの なか " + r.wall + "コマ" : "")); }
  if(errs.length) console.log("ERR", errs.slice(0, 3)); console.log(bad ? "NG " + bad + "件" : "OK（" + res.length + "）"); await b.close();
})();
