// キューライン（アトラクションごとの ごうかな ホール）・時短チケット（とばせる ときだけ 課金）・のる／おりる シーンなし の テスト
//   使い方:  BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-queue-e2e.js
const {chromium} = require("playwright"); const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0; const check = (c, m) => { if(c) ok++; else{ ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 900, height: 600}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.clock.setFixedTime(new Date(2026, 11, 8, 12, 0, 0));   // へいじつ ひる：まち時間が ある
  await page.goto(BASE + "/dream-frontier/index.html"); await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.click("#startBtn", {timeout: 20000}).catch(() => {}); await page.waitForTimeout(2000);
  const HALLS = ["wheel", "drop", "randcoaster", "ghost", "splash", "safari", "fairy", "ship", "cosmo", "sweets"];
  for(const id of HALLS){
    const r = await page.evaluate(async (id) => {
      const g = window.__df.game, o = {modes: []}; g.ui.dlg = null; g.sv.coins = 5000; if(g.mode === "ride") g.endRide(false, true);
      g._noQueue = false; g.board(window.__df.att.find((x) => x.id === id)); o.q = g.ride && g.ride.a.id; o.mode = g.mode;
      const hall = g.ride && g.ride.a.orig; o.eyeX = null;
      if(g.ride && g.ride.xm){ const c = g.ride.xm.camera(g, g.ride); o.eyeX = c.eye[0]; }
      // チケット：さいごの 1びょうでは とばせない → コインは へらない
      const R = g.ride; if(R){ R.t = R.secs - .3; const c0 = g.sv.coins; const u = g.useTicket(() => R.t < R.secs - 1); o.noCharge = (u === false && g.sv.coins === c0); R.t = 1; }
      return o;
    }, id);
    check(r.q === "q_" + id, id + " キューラインに ならぶ（" + r.q + "）");
    check(r.eyeX !== null && r.eyeX > 2565 + HALLS.indexOf(id) * 100 && r.eyeX < 2640 + HALLS.indexOf(id) * 100, id + " じぶんの ホールに いる（x=" + r.eyeX + "）");
    check(r.noCharge === true, id + " とばせない ときは コインが へらない");
    // さいごまで すすめて、のりものへ（のる シーンなし）
    const r2 = await page.evaluate(async (id) => {
      const g = window.__df.game; const seen = {}; const t0 = Date.now();
      return await new Promise((res) => { const f = () => { seen[g.mode] = 1; const POOL = ["mine", "loop", "aurora", "worldjet", "sky"]; if(g.mode === "ride" && g.ride && (g.ride.a.id === id || (id === "randcoaster" && POOL.includes(g.ride.a.id)))) return res({modes: Object.keys(seen), id: g.ride.a.id}); if(g.ride && g.ride.a.id === "q_" + id) g.ride.t = Math.max(g.ride.t, g.ride.secs - 1); if(Date.now() - t0 > 20000) return res({modes: Object.keys(seen), id: g.ride && g.ride.a.id, to: 1}); setTimeout(f, 200); }; f(); });
    }, id);
    check((r2.id === id || (id === "randcoaster" && ["mine", "loop", "aurora", "worldjet", "sky"].includes(r2.id))) && !r2.to, id + " キューの あと すぐ のりものが はじまる（" + JSON.stringify(r2) + "）");
    check(!r2.modes.includes("board"), id + " のる シーンが ない（" + r2.modes + "）");
    const r3 = await page.evaluate(() => { const g = window.__df.game; g.endRide(true, true); return {m: g.mode}; });
    check(r3.m === "walk", id + " おわったら すぐ あるける（おりる シーンなし：" + r3.m + "）");
  }
  check(errs.length === 0, "pageerror " + errs.slice(0, 3).join(" / "));
  console.log(ng ? "NG " + ng + " 件 / OK（" + ok + " 項目）" : "OK（" + ok + " 項目）"); await browser.close(); process.exit(ng ? 1 : 0);
})();
