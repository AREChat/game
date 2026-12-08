// ぜんアトラクションの 1フレームあたりの JS の ようす（update＋dyn）を はかって、おもい ところ（ラグの もと）を さがす
//   使い方:  BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-perf-e2e.js [id,id,...]
const {chromium} = require("playwright"); const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0; const check = (c, m) => { if(c) ok++; else{ ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 500}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html"); await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.click("#startBtn", {timeout: 20000}).catch(() => {}); await page.waitForTimeout(2000);
  const ids = (process.argv[2] || "wheel,sky,drop,mine,ghost,splash,safari,fairy,ship,cosmo,worldjet,sweets,aurora,loop,cheese").split(",");
  for(const id of ids){
    const r = await page.evaluate(async (id) => {
      const g = window.__df.game; g.ui.dlg = null; g.sv.coins = 99999; if(g.mode === "ride") g.endRide(false, true);
      g._noQueue = true; g._noBoard = true; g.board(window.__df.att.find((x) => x.id === id));
      const U = [], Dn = []; const u0 = g.update.bind(g), d0 = g.dyn.bind(g);
      g.update = (dt, inp) => { const t = performance.now(); const r = u0(dt, inp); U.push(performance.now() - t); return r; };
      g.dyn = (t) => { const s = performance.now(); const r = d0(t); Dn.push(performance.now() - s); return r; };
      await new Promise((res) => setTimeout(res, 7000));
      g.update = u0; g.dyn = d0;
      const st = (a) => { a = a.slice().sort((x, y) => x - y); return a.length ? {n: a.length, avg: a.reduce((p, q) => p + q, 0) / a.length, p95: a[Math.floor(a.length * .95)], max: a[a.length - 1]} : {n: 0, avg: 0, p95: 0, max: 0}; };
      return {mode: g.mode, id: g.ride && g.ride.a.id, u: st(U), d: st(Dn), dynN: (() => { try{ return g.dyn(0).length; }catch(e){ return -1; } })()};
    }, id);
    const f = (x) => x.toFixed(2);
    console.log(id.padEnd(12), r.mode + "/" + r.id, "update avg", f(r.u.avg), "p95", f(r.u.p95), "max", f(r.u.max), "| dyn avg", f(r.d.avg), "p95", f(r.d.p95), "max", f(r.d.max), "n=", r.d.n, "dynItems", r.dynN);
    check(r.id === id, id + " のりものが はじまる"); check(r.u.p95 < 12 && r.d.p95 < 12, id + " 1フレームの JS が おもい（update p95 " + f(r.u.p95) + "／dyn p95 " + f(r.d.p95) + "ms）");
  }
  check(errs.length === 0, "pageerror " + errs.slice(0, 3).join(" / "));
  console.log(ng ? "NG " + ng + " 件 / OK（" + ok + " 項目）" : "OK（" + ok + " 項目）"); await browser.close(); process.exit(ng ? 1 : 0);
})();
