// 電波の表示（アンテナ＋5G/4G/3G、3G だけ 赤い「Wi-Fi必須」）と、Wi-Fi なのに 3G・4G と 出ない ことを しらべる。
//   BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/netbadge-e2e.js [PAGE=/index.html]
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098", PAGE = process.env.PAGE || "/index.html";
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }
const READ = () => { const b = document.getElementById("areNetBadge"); if(!b) return null; const s = b.querySelector(".areSig"), m = b.querySelector(".areSigMsg"); return {chip: s ? s.textContent.trim() : "", msg: m ? m.textContent : "", bg: getComputedStyle(b).backgroundImage + "|" + getComputedStyle(b).backgroundColor, col: b.style.flexDirection, bars: !!b.querySelector("i")}; };
(async () => {
  const browser = await chromium.launch();
  async function open(conn, lang){ lang = lang || "ja";
    const ctx = await browser.newContext({viewport: {width: 800, height: 520}, serviceWorkers: "block"});
    await ctx.addInitScript((o) => { try{ localStorage.removeItem("are-sig-hide"); if(o.lang) localStorage.setItem("are_lang", o.lang); localStorage.setItem("are_gtips_off", "1"); }catch(_e){} window.__conn = o.conn; Object.defineProperty(navigator, "connection", {get: () => window.__conn, configurable: true}); }, {conn, lang});
    const page = await ctx.newPage(); await page.clock.install(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(BASE + PAGE); await page.clock.runFor(500); return {ctx, page, errs};
  }
  const tick = async (page, ms) => { await page.clock.runFor(ms); };
  // 1) 速い回線 → 5G（アンテナ＋5G、ふつうの 緑）
  { cur = "5G"; const {ctx, page, errs} = await open({effectiveType: "4g", downlink: 10, rtt: 50});
    const r = await page.evaluate(READ); check(r && r.chip === "5G" && r.bars && !r.msg, "5G と アンテナ: " + JSON.stringify(r)); check(!errs.length, "エラー " + errs[0]); await ctx.close(); }
  // 2) ふつう → 4G
  { cur = "4G"; const {ctx, page} = await open({effectiveType: "4g", downlink: 2.5, rtt: 150});
    const r = await page.evaluate(READ); check(r && r.chip === "4G" && r.bars && !r.msg, "4G: " + JSON.stringify(r)); await ctx.close(); }
  // 3) 一瞬だけ 3g（Wi-Fi の 一時的な おくれ）→ 3G に ならない
  { cur = "一瞬"; const {ctx, page} = await open({effectiveType: "3g", downlink: .4, rtt: 600});
    let r = await page.evaluate(READ); check(r && r.chip !== "3G", "さいしょの 1回で 3G に ならない: " + JSON.stringify(r));
    await page.evaluate(() => { window.__conn = {effectiveType: "4g", downlink: 10, rtt: 60}; }); await tick(page, 15500); await tick(page, 15500);
    r = await page.evaluate(READ); check(r && r.chip === "5G", "もどったら 5G: " + JSON.stringify(r));
    await page.evaluate(() => { window.__conn = {effectiveType: "3g", downlink: .4, rtt: 600}; }); await tick(page, 15500);   // 1回だけ 遅い
    r = await page.evaluate(READ); check(r && r.chip === "5G", "1回 だけ 遅くても 5G のまま: " + JSON.stringify(r));
    await page.evaluate(() => { window.__conn = {effectiveType: "4g", downlink: 10, rtt: 60}; }); await tick(page, 15500); await tick(page, 15500);
    r = await page.evaluate(READ); check(r && r.chip === "5G", "また もどる: " + JSON.stringify(r)); await ctx.close(); }
  // 4) ほんとうに 遅い（つづく）→ 3G：赤い 板に「3G」と「Wi-Fi必須」
  { cur = "3G"; const {ctx, page} = await open({effectiveType: "3g", downlink: .4, rtt: 600});
    for(let i = 0; i < 4; i++) await tick(page, 15500);
    const r = await page.evaluate(READ); check(r && r.chip === "3G" && r.msg === "Wi-Fi必須" && r.col === "column" && !r.bars, "3G と Wi-Fi必須: " + JSON.stringify(r)); check(r && /gradient|rgb\(2|rgb\(1/.test(r.bg), "赤い 板: " + (r && r.bg));
    await page.screenshot({path: "/tmp/net3g.png"});
    await page.evaluate(() => { window.__conn = {effectiveType: "4g", downlink: 10, rtt: 60}; }); for(let i = 0; i < 3; i++) await tick(page, 15500);
    const r2 = await page.evaluate(READ); check(r2 && r2.chip === "5G" && !r2.msg, "回復したら 5G（Wi-Fi必須は きえる）: " + JSON.stringify(r2)); await ctx.close(); }
  // 5) Wi-Fi と わかる とき：effectiveType が 3g でも 3G・4G に しない
  { cur = "wifi"; const {ctx, page} = await open({effectiveType: "3g", downlink: .4, rtt: 600, type: "wifi"});
    for(let i = 0; i < 4; i++) await tick(page, 15500);
    const r = await page.evaluate(READ); check(r && r.chip === "4G" || r && r.chip === "5G", "Wi-Fi は 3G に ならない: " + JSON.stringify(r));
    await ctx.close(); }
  { cur = "wifi2"; const {ctx, page} = await open({effectiveType: "3g", downlink: 3, rtt: 300, type: "wifi"});
    for(let i = 0; i < 4; i++) await tick(page, 15500);
    const r = await page.evaluate(READ); check(r && r.chip === "5G", "Wi-Fi（ふつうに つながる）は 5G: " + JSON.stringify(r)); await ctx.close(); }
  // 6) オフライン → すぐ 3G
  { cur = "offline"; const {ctx, page} = await open({effectiveType: "4g", downlink: 10, rtt: 50});
    await ctx.setOffline(true); await page.evaluate(() => window.dispatchEvent(new Event("offline"))); await tick(page, 300);
    const r = await page.evaluate(READ); check(r && r.chip === "3G" && r.msg === "Wi-Fi必須", "オフラインは 3G: " + JSON.stringify(r)); await ctx.close(); }
  // 7) 4げんご
  for(const [lang, txt] of [["en", "Wi-Fi required"], ["zh", "需要 Wi-Fi"], ["ko", "Wi-Fi 필수"]]){ cur = lang; const {ctx, page} = await open({effectiveType: "3g", downlink: .4, rtt: 600}, lang);
    for(let i = 0; i < 4; i++) await tick(page, 15500);
    const r = await page.evaluate(READ); check(r && r.chip === "3G" && r.msg === txt, lang + ": " + JSON.stringify(r)); await ctx.close(); }
  console.log(ng ? "NG " + ng + " 件 / OK（" + ok + " 項目）" : "OK（" + ok + " 項目）");
  await browser.close(); process.exit(ng ? 1 : 0);
})();
