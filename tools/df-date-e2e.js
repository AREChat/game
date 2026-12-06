// ドリームフロンティア「ひづけ（きせつ）」せっていの テスト（2026-12-06）
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ng = 0, ok = 0; const check = (c, m) => { if(c){ ok++; } else { ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 900, height: 600}}); const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html"); await page.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const d = await import("/dream-frontier/js/df-date.js"), ch = await import("/dream-frontier/js/df-x-cheese-season.js"), gh = await import("/dream-frontier/js/df-ghost.js"), g = window.__df.game; const o = {};
    o.auto = d.dfMode(g);
    const real = new Date().getMonth() + 1; o.realCh = ch.chSeason(g); o.expectReal = real >= 3 && real <= 5 ? "spring" : real >= 6 && real <= 8 ? "summer" : real >= 9 && real <= 11 ? "autumn" : "winter";
    o.m = {};
    for(let k = 1; k <= 4; k++){ g._dfd = k; o.m[k] = [d.dfSeason(g), ch.chSeason(g), gh.ghostSeason(g), d.dfNow(g).getMonth() + 1]; }
    g._dfd = null;
    // せっていパネル（⚙）から
    const s0 = JSON.parse(localStorage.getItem("are_settings") || "{}"); s0.dfd = 3; localStorage.setItem("are_settings", JSON.stringify(s0)); o.fromCfg = null;
    return o;
  });
  check(r.auto === 0, "はじめは いまの ひづけ " + r.auto);
  check(r.realCh === r.expectReal, "いまの ひづけ：" + r.realCh + " / " + r.expectReal);
  const want = {1: ["spring", "spring", "normal"], 2: ["summer", "summer", "normal"], 3: ["autumn", "autumn", "halloween"], 4: ["winter", "winter", "christmas"]};
  for(const k of [1, 2, 3, 4]) check(JSON.stringify(r.m[k].slice(0, 3)) === JSON.stringify(want[k]), "せってい " + k + "：" + r.m[k]);
  // ⚙ せっていの ボタンで 切りかわる（ページを ひらきなおして こうりょう）
  await page.reload(); await page.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await page.waitForTimeout(1500);
  const r2 = await page.evaluate(async () => { const d = await import("/dream-frontier/js/df-date.js"), ch = await import("/dream-frontier/js/df-x-cheese-season.js"); return [d.dfMode(window.__df.game), ch.chSeason(window.__df.game)]; });
  check(r2[0] === 3 && r2[1] === "autumn", "ほぞんした せっていが きく " + r2);
  await page.evaluate(() => document.getElementById("areGear").click()); await page.waitForTimeout(300);
  const txt = await page.evaluate(() => document.getElementById("arePanel").innerText);
  check(/ひづけ/.test(txt) && /あき/.test(txt), "パネルに ひづけ：" + txt.slice(0, 60));
  await page.evaluate(() => document.querySelector("[data-k='dfd']").click()); await page.waitForTimeout(200);
  const r3 = await page.evaluate(async () => { const d = await import("/dream-frontier/js/df-date.js"); return [d.dfMode(window.__df.game), document.getElementById("arePanel").innerText.match(/ひづけ（きせつ）：(\S+)/)]; });
  check(r3[0] === 4 && r3[1] && r3[1][1] === "ふゆ", "ボタンで ふゆに：" + JSON.stringify(r3));
  for(let i = 0; i < 1; i++) await page.evaluate(() => document.querySelector("[data-k='dfd']").click());
  check((await page.evaluate(async () => (await import("/dream-frontier/js/df-date.js")).dfMode(window.__df.game))) === 0, "ひとまわりして いまの ひづけに もどる");
  // ===== きせつの えんしゅつ（ぜんぶの のりもの きょうつう）=====
  const fx = await page.evaluate(async () => {
    const g = window.__df.game, o = {env: {}, px: {}, ride: {}}; const w = (ms) => new Promise((r) => setTimeout(r, ms));
    const ZD = (await import("/dream-frontier/js/df-data.js")).ZONES; o.base = ZD.center.fog.slice();
    for(const k of [1, 2, 3, 4]){ g._dfd = k; g.zone = "center"; o.env[k] = g.env().fog.map((x) => +x.toFixed(3)); await w(700); const c = document.getElementById("dfSeaFx"); if(!c){ o.px[k] = -1; continue; } const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for(let i = 3; i < d.length; i += 4 * 7) if(d[i] > 20) n++; o.px[k] = n; o.disp = c.style.display; }
    g._dfd = 2; o.zoneRaw = ZD.center.fog.join(",") === o.base.join(","); o.now = ZD.center.fog.join(",") + " / " + o.base.join(",");
    // のりもの（カルーセル）に のる：ひとこと・ひらひら
    const a = window.__df.att.find((x) => x.id === "carousel"); g.sv.coins = 5000; g._noQueue = true; g._noBoard = true; g.mode = "walk"; g.ride = null; g.board(a); await w(2600);
    o.ride.mode = g.mode; o.ride.toast = (document.getElementById("toast") || {}).innerText || ""; const c2 = document.getElementById("dfSeaFx"); o.ride.disp = c2 && c2.style.display;
    g.endRide(false); await w(300);
    const ch = window.__df.att.find((x) => x.id === "cheese"); g._cheeseOwn = 1; g.sv.coins = 5000; g.mode = "walk"; g.ride = null; g.board(ch); await w(1500); const c3 = document.getElementById("dfSeaFx"); o.cheeseOff = !c3 || c3.style.display === "none"; g.endRide(false); await w(300);
    g._dfd = null; return o; });
  check(fx.zoneRaw, "もとの ゾーンの あたいは かえない " + fx.now);
  check(new Set(Object.values(fx.env).map((a) => a.join(","))).size === 4, "きせつごとに いろあいが ちがう " + JSON.stringify(fx.env));
  for(const k of [1, 2, 3, 4]) check(fx.px[k] > 8, "きせつ " + k + " の ひらひらが えがかれる " + fx.px[k]);
  check(fx.ride.mode === "ride" && /えんしゅつ/.test(fx.ride.toast) && fx.ride.disp === "block", "のると きせつの ひとこと・ひらひら " + JSON.stringify(fx.ride));
  check(fx.cheeseOff, "チーズいせきでは ここの ひらひらを だしません");
  check(errs.length === 0, "ページエラー " + errs.join("|").slice(0, 200));
  console.log((ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）"); await browser.close(); process.exit(ng ? 1 : 0);
})();
