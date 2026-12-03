// ARE QUEST 2 / 3 の「全話 通しプレイ」：__q2.playAll() で、話を 1 つずつ 進めて 最後（クリア）まで 行く。
//   BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/fullplay-quest.js quest2|quest3
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098", which = process.argv[2] || "quest2";
(async () => {
  const br = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await br.newContext({viewport: {width: 900, height: 600}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(e){} });
  const p = await ctx.newPage(), errs = [];
  p.on("pageerror", (e) => errs.push("pageerror " + String(e).split("\n")[0]));
  p.on("console", (m) => { if(m.type() === "error" && !/Failed to load resource|favicon|net::ERR/.test(m.text())) errs.push("console " + m.text().slice(0, 140)); });
  p.on("dialog", (d) => d.dismiss().catch(() => {}));
  const t0 = Date.now(); let r;
  try{
    await p.goto(BASE + "/game2/" + which + "/index.html", {waitUntil: "load", timeout: 60000});
    await p.waitForFunction(() => window.__q2, null, {timeout: 60000});
    await p.waitForTimeout(1500);
    await p.evaluate(() => window.__q2.fast(true)); await p.evaluate(() => window.__q2.begin("テスト", undefined));
    await p.waitForTimeout(1500);
    // 進みぐあい：ページ側から 1 ステップごとに node へ知らせる（ページが忙しくても 届く）
    let last = null; const CAP = +(process.env.CAP || 600) * 1000;
    await p.exposeFunction("__prog", (o) => { last = o; console.log(which, Math.round((Date.now() - t0) / 1000) + "s", JSON.stringify(o)); });
    const run = p.evaluate(async (cap) => {
      const q = window.__q2, T0 = performance.now(); q.fast(true); const heal = () => q.healAll(); const rep = []; let guard = 0;
      while(!q.S.cleared && guard++ < 400 && performance.now() - T0 < cap){
        const n = q.S.chapter; let r = await q.doStep(); let tries = 0;
        while(r === "talked" && q.S.chapter === n && tries < 12 && performance.now() - T0 < cap){ await q.grind(6); tries++; heal(); r = await q.doStep(); }
        window.__prog({ch: q.S.chapter, from: n, r, tries, lv: q.S.party[0].lv, map: q.S.map});
        if(r === "nothing" && q.S.chapter === n && !q.S.cleared){ rep.push({n, stuck: true}); break; }
        rep.push({n, r});
      }
      return {n: rep.length, cleared: !!q.S.cleared, chapter: q.S.chapter, stuck: rep.filter((x) => x.stuck)};
    }, CAP);
    r = await Promise.race([run, new Promise((res) => setTimeout(() => res({timeout: true, last}), CAP + 60000))]);
    await p.screenshot({path: "/tmp/fp/" + which + "-end.png"});
  }catch(e){ console.log(which, "例外", String(e.message).split("\n")[0]); }
  console.log(which, "RESULT", JSON.stringify(r), "秒", Math.round((Date.now() - t0) / 1000), "エラー", errs.length, errs.slice(0, 4).join(" | "));
  await br.close();
})();
