// オートプレイの ルートが かべ（円の しょうがいぶつ）を すりぬけないか：ぜんぶの アトラクション どうしの ルートを 0.5m ごとに しらべる
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
(async () => {
  const b = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]});
  const ctx = await b.newContext({serviceWorkers: "block"}); await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(BASE + "/dream-frontier/index.html"); await p.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  const r = await p.evaluate(async () => {
    const nav = await import("/dream-frontier/js/df-nav.js"), G = window.__df.game, S = G.world.solids, att = window.__df.att.filter((a) => a.board);
    const pts = att.map((a) => ({id: a.id, x: a.board.x, z: a.board.z})).concat([{id: "spawn", x: G.x, z: G.z}]);
    const bad = {}; let n = 0, nul = [];
    for(const A of pts) for(const B of pts){ if(A === B) continue; const R = nav.navRoute(A.x, A.z, B.x, B.z, S); if(!R){ nul.push(A.id + "→" + B.id); continue; } n++;
      for(let i = 0; i + 1 < R.length; i++){ const [x0, z0] = R[i], [x1, z1] = R[i + 1], L = Math.hypot(x1 - x0, z1 - z0), k = Math.max(1, Math.ceil(L / .5));
        for(let j = 0; j <= k; j++){ const x = x0 + (x1 - x0) * j / k, z = z0 + (z1 - z0) * j / k; for(const s of S){ if(s.r > 1.5 && Math.hypot(x - s.x, z - s.z) < s.r + .1 && Math.hypot(x - B.x, z - B.z) > 3.2 && Math.hypot(x - A.x, z - A.z) > 3.2){ const key = A.id + "→" + B.id + " かべ(" + s.x.toFixed(0) + "," + s.z.toFixed(0) + " r" + s.r + ")"; bad[key] = [x.toFixed(1), z.toFixed(1)]; } } } } }
    return {n, nul: nul.slice(0, 20), bad: Object.entries(bad).slice(0, 40), solids: S.length};
  });
  console.log("ルート", r.n, "本／しょうがいぶつ", r.solids, "／ルートなし", r.nul.length, r.nul.join(" "));
  console.log(r.bad.length ? "NG かべに はいる ルート " + r.bad.length + "件" : "OK かべを すりぬける ルートは なし"); r.bad.forEach((x) => console.log("  ", x[0], x[1].join(",")));
  if(errs.length) console.log("ERR", errs.slice(0, 3)); await b.close();
})();
