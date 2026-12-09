// 入園の 動線：毎日さいしょは ゲートの そと／荷物検査→入園ゲート／とちゅうで すすめない／入園ずみは つづきから／オートプレイ・テレポートは とばせる
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
(async () => {
  const b = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]});
  const mk = async () => { const ctx = await b.newContext({serviceWorkers: "block"}); await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} }); return ctx; };
  const T = []; const ok = (n, c, m) => T.push([n, !!c, m || ""]);
  const ctx = await mk(); const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(BASE + "/dream-frontier/index.html"); await p.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  const r = await p.evaluate(async () => {
    const G = window.__df.game, T = [], ok = (n, c, m) => T.push([n, !!c, m || ""]); const INP = {mx: 0, my: 1, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false}, step = (n) => { for(let i = 0; i < n; i++) G.update(.05, INP); };
    ok("はじめは ゲートの そと（z>50）", G.entry && G.z > 50, G.z + " " + JSON.stringify(G.entry));
    G.yaw = Math.PI; step(120);   // まっすぐ きた へ あるく
    ok("荷物検査の まえで とまる（z≈46）", G.z > 45.5 && G.z < 47.5 && G.entry.st === 0, G.z.toFixed(1));
    G.scan(); ok("「荷物検査を うける」が 出る", G.near && G.near.kind === "entry" && /荷物検査/.test(G.near.label), G.near && G.near.label);
    G.interact(); ok("おはなしが 出る", G.ui.dlg && /荷物検査/.test(G.ui.dlg.name)); while(G.ui.dlg) G.ui.advance();
    ok("検査OK → ゲートへ", G.entry && G.entry.st === 1);
    step(150); ok("入園ゲートの まえで とまる（z≈40）", G.z > 39.5 && G.z < 41.5 && G.entry.st === 1, G.z.toFixed(1));
    G.scan(); ok("「入園ゲートを とおる」が 出る", G.near && /入園ゲート/.test(G.near.label), G.near && G.near.label);
    G.interact(); while(G.ui.dlg) G.ui.advance();
    ok("入園できた（entry なし・きょうの日づけ）", !G.entry && /^\d{4}-\d\d-\d\d$/.test(G.sv.entryDay), G.sv.entryDay);
    step(60); ok("そのあと パークへ すすめる（z<38）", G.z < 38, G.z.toFixed(1));
    return T;
  });
  r.forEach((x) => T.push(x));
  // ほぞん → ふたたび ひらく：きょうは つづきから
  await p.evaluate(() => window.__df.game.save()); await p.reload(); await p.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  const r2 = await p.evaluate(() => { const G = window.__df.game; return {entry: !!G.entry, z: G.z}; }); ok("きょう 入園ずみ → つづきから（そとに もどらない）", !r2.entry && r2.z < 38.5, JSON.stringify(r2));
  // 日づけが かわったら また ゲートから
  await p.evaluate(() => { const G = window.__df.game; G.sv.entryDay = "2000-01-01"; G.save(); }); await p.reload(); await p.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  const r3 = await p.evaluate(() => { const G = window.__df.game; return {entry: !!G.entry, z: G.z}; }); ok("あたらしい日 → また ゲートの そとから", r3.entry && r3.z > 50, JSON.stringify(r3));
  // オートプレイ・テレポートで とばせる
  const r4 = await p.evaluate(() => { const G = window.__df.game; G.setAuto(true); const a = !G.entry && G.z < 38.5; G.setAuto(false); return a; }); ok("オートプレイは 入園ずみに して すすむ", r4);
  await p.evaluate(() => { const G = window.__df.game; G.sv.entryDay = "2000-01-01"; G.save(); }); await p.reload(); await p.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  const r5 = await p.evaluate(() => { const G = window.__df.game; G.mode = "walk"; G.teleport("wheel"); return !G.entry; }); ok("テレポートも 入園ずみに なる", r5);
  let bad = 0; for(const [n, c, m] of T){ if(!c) bad++; console.log((c ? "OK " : "NG ") + n + (m ? "  [" + m + "]" : "")); }
  if(errs.length){ bad++; console.log("ERR", errs.slice(0, 3)); } console.log(bad ? "NG " + bad + "件" : "OK（" + T.length + "）"); await b.close();
})();
