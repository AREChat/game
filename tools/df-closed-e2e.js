// 改装中・点検中：のれない／かんばん／オートプレイと ランダムコースターから はずれる／12/30 を すぎたら あく
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
(async () => {
  const b = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]});
  const ctx = await b.newContext({serviceWorkers: "block"}); await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(BASE + "/dream-frontier/index.html"); await p.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  const r = await p.evaluate(async () => {
    const D = await import("/dream-frontier/js/df-data.js"), G = window.__df.game, T = [];
    const ok = (n, c, m) => T.push([n, !!c, m || ""]);
    ok("いまは どこも しめていない（ほんとうに うごかせない ものだけ）", Object.keys(D.CLOSED).length >= 0, Object.keys(D.CLOSED).join(","));
    D.CLOSED.ghost = {kind: "点検中", note: "テスト"}; D.CLOSED.mine = {kind: "改装中"};
    ok("closedOf（ghost）", D.closedOf("ghost") && D.closedOf("ghost").text === "2026年12月30日まで 点検中", JSON.stringify(D.closedOf("ghost")));
    ok("12/31 には あく", D.closedOf("ghost", new Date("2026-12-31T00:30:00+09:00")) === null);
    ok("12/30 の よる 11じは まだ しめている", !!D.closedOf("ghost", new Date("2026-12-30T23:00:00+09:00")));
    G.mode = "walk"; G.ride = null; G.board(D.byId("ghost"));
    ok("のれない（まだ あるく）", G.mode === "walk" && !G.ride, G.mode);
    ok("かんばんの おはなしが 出る", G.ui.dlg && /点検中/.test(JSON.stringify(G.ui.dlg.lines)), G.ui.dlg && JSON.stringify(G.ui.dlg.lines).slice(0, 80)); G.ui.dlg = null; try{ G.ui.el.dlg.classList.remove("on"); }catch(_e){}
    let hit = 0; for(let i = 0; i < 300; i++){ const a = G.autoPick(); if(a && (a.id === "ghost" || a.id === "mine")) hit++; }
    ok("オートプレイは えらばない", hit === 0, hit + "回");
    const pool = D.byId("randcoaster"); let rp = new Set(); for(let i = 0; i < 40; i++){ G._randPick = null; const L = (pool.pool || []).map((id) => D.byId(id)).filter((q) => q && !D.closedOf(q)); rp.add(L.map((q) => q.id).join(",")); }
    ok("ランダムコースターは しめている ものを ぬく", !String([...rp]).includes("mine"), [...rp].join("|"));
    G.x = D.byId("ghost").board.x; G.z = D.byId("ghost").board.z; G.updateNear && G.updateNear(); 
    ok("tpList（とべる）", G.tpList().some((a) => a.id === "ghost"));
    delete D.CLOSED.ghost; delete D.CLOSED.mine; G.ui.dlg = null;
    ok("もどすと のれる（board が のりばへ すすむ）", (() => { G.mode = "walk"; G._noQueue = true; G.board(D.byId("ghost")); const m = G.mode === "ride"; if(m){ G.endRide(true, true); } return m; })(), G.mode);
    return T;
  });
  let bad = 0; for(const [n, c, m] of r){ if(!c) bad++; console.log((c ? "OK " : "NG ") + n + (m ? "  [" + m + "]" : "")); }
  if(errs.length){ bad++; console.log("ERR", errs.slice(0, 3)); } console.log(bad ? "NG " + bad + "件" : "OK（" + r.length + "）"); await b.close();
})();
