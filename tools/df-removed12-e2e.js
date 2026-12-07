// ドリームフロンティア：人気のなかった 12 アトラクションを さくじょ した あとの かくにん（2026-12-07）
//  ・のこりは 15。さくじょ した id が どこにも のこって いない
//  ・15ぜんぶ のりば→のりもの が JS エラーなしで うごく
//  ・まえの セーブ（さくじょ した id の スタンプ入り）でも ひらける
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
const GONE = ["carousel", "balloon", "sky", "swing", "drop", "boat", "shoot", "rhythm", "maze", "jump", "kart", "puzzle"];
let ok = 0, ng = 0; const check = (n, c, note) => { if(c) ok++; else { ng++; console.log("NG  " + n + " : " + JSON.stringify(note)); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 900, height: 600}});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(e){} });
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", (e) => errs.push(String(e))); page.on("console", (m) => { if(m.type() === "error") errs.push("console: " + m.text()); });
  const miss = []; page.on("response", (r) => { if(r.status() >= 400) miss.push(r.status() + " " + r.url()); });
  await page.goto(BASE + "/dream-frontier/index.html"); await page.click("#startBtn", {timeout: 60000}).catch(() => {}); await page.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await page.waitForTimeout(1500);
  const r = await page.evaluate(async (GONE) => {
    const D = await import("/dream-frontier/js/df-data.js"), g = window.__df.game, o = {};
    o.ids = D.ATTRACTIONS.map((a) => a.id); o.stamps = D.STAMPS.slice(); o.gone = GONE.filter((x) => o.ids.includes(x) || o.stamps.includes(x));
    o.zones = Object.keys(D.ZONES || {}); o.stages = Object.keys(D.STAGES || {}); o.tp = g.tpList().map((a) => a.id);
    return o;
  }, GONE);
  check("1 アトラクションは 15こ", r.ids.length === 15, r.ids);
  check("2 さくじょ した id が のこって いない", r.gone.length === 0, r.gone);
  check("3 スタンプは 15こ", r.stamps.length === 15, r.stamps.length);
  check("4 ZONES/STAGES に さくじょ ぶんが ない", !GONE.filter((x) => x !== "sky").some((x) => r.zones.includes(x) || r.stages.includes(x)) && !r.stages.includes("sky"), [r.zones, r.stages]);
  // 15 ぜんぶ のってみる
  const res = {};
  for(const id of r.ids){
    if(id === "queue" || id === "parade") continue;   // パレードは のりものでは ない
    const e0 = errs.length;
    await page.evaluate((id) => { const g = window.__df.game; g.ui.toast = g.ui.toast || (() => {}); g.sv.coins = 100000; g._noQueue = true; g._noBoard = true; if(g.mode !== "walk"){ try{ g.endRide(true, true); }catch(e){} g.mode = "walk"; } const a = window.__df.att.find((x) => x.id === id); g.board(a); }, id);
    await page.waitForTimeout(id === "cheese" || id === "splash" || id === "cosmo" ? 1500 : 900);
    res[id] = await page.evaluate(() => { const g = window.__df.game; return {mode: g.mode, rid: g.ride && g.ride.a && g.ride.a.id}; });
    await page.evaluate(() => { const g = window.__df.game; try{ g.endRide(true, true); }catch(e){} g.mode = "walk"; g.ride = null; });
    await page.waitForTimeout(250);
    check("5 " + id + "：のれて JS エラーなし", (res[id].mode === "ride" || res[id].rid === id || res[id].mode === "board") && errs.slice(e0).filter((e) => !/Failed to load resource/.test(e)).length === 0, [res[id], errs.slice(e0)]);
  }
  // まえの セーブ（さくじょ ぶんの スタンプ入り）
  await page.evaluate((GONE) => { const k = Object.keys(localStorage).filter((k) => /df|dream/i.test(k)); window.__keys = k; }, GONE);
  await page.evaluate(() => { for(const k of window.__keys){ try{ const j = JSON.parse(localStorage.getItem(k)); if(j && j.stamps){ j.stamps.carousel = true; j.stamps.kart = true; j.stamps.puzzle = true; j.clues = {a: 1}; localStorage.setItem(k, JSON.stringify(j)); } }catch(e){} } });
  await page.reload(); await page.click("#startBtn", {timeout: 60000}).catch(() => {}); await page.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await page.waitForTimeout(1200);
  const c = await page.evaluate(() => { const g = window.__df.game; return {n: g.count(), unl: g.unlimited()}; });
  check("6 ふるい セーブでも ひらけて、スタンプ数が 15 をこえない", c.n <= 15, c);
  const bad = miss.filter((m) => !/favicon|version\.json/.test(m));
  check("7 404 なし", bad.length === 0, bad.slice(0, 5));
  const real = errs.filter((e) => !/Failed to load resource/.test(e));
  check("8 JS エラーなし（ぜんぶ）", real.length === 0, real.slice(0, 3));
  await browser.close(); console.log(ok + " / " + (ok + ng)); process.exit(ng ? 1 : 0);
})();
