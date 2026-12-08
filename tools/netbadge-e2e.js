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
  // 新ルール（2026-12-06）：Wi-Fi＝5G ／ Wi-Fi なし＋SIM（ケータイ回線）＝4G ／ かんぜんオフライン＝3G
  { cur = "wifi"; for(const c of [{type: "wifi", effectiveType: "4g", downlink: 1, rtt: 400}, {type: "wifi", effectiveType: "3g", downlink: .3, rtt: 900}, {type: "ethernet", effectiveType: "4g", downlink: 10, rtt: 30}]){
      const {ctx, page, errs} = await open(c); const r = await page.evaluate(READ); check(r && r.chip === "5G" && r.bars && !r.msg, "Wi-Fi／有線は 5G：" + JSON.stringify(c) + " → " + JSON.stringify(r)); check(!errs.length, "エラー " + errs[0]); await ctx.close(); } }
  { cur = "sim"; for(const c of [{type: "cellular", effectiveType: "4g", downlink: 20, rtt: 40}, {type: "cellular", effectiveType: "3g", downlink: .5, rtt: 700}, {type: "cellular", effectiveType: "2g", downlink: .1, rtt: 1500}]){
      const {ctx, page} = await open(c); const r = await page.evaluate(READ); check(r && r.chip === "4G" && !r.msg, "SIM（ケータイ回線）は 4G：" + JSON.stringify(c) + " → " + JSON.stringify(r)); await ctx.close(); } }
  { cur = "unknown"; const {ctx, page} = await open({effectiveType: "4g", downlink: 10, rtt: 50});   // しゅるい わからない ＋ はやい → Wi-Fi と みなす
    let r = await page.evaluate(READ); check(r && r.chip === "5G", "種類が わからなくても はやければ 5G: " + JSON.stringify(r)); await ctx.close(); }
  { cur = "unknown2"; const {ctx, page} = await open({effectiveType: "3g", downlink: .8, rtt: 500});   // しゅるい わからない ＋ おそい → ケータイ回線らしい（それでも 3G には しない）
    for(let i = 0; i < 4; i++) await tick(page, 15500); const r = await page.evaluate(READ); check(r && r.chip === "4G" && !r.msg, "おそい ケータイ回線らしい → 4G（3G に しない）: " + JSON.stringify(r)); await ctx.close(); }
  { cur = "noapi"; const {ctx, page} = await open(undefined);   // Safari など API が ない → Wi-Fi と みなして 5G
    const r = await page.evaluate(READ); check(r && r.chip === "5G", "API が ない ブラウザは 5G: " + JSON.stringify(r)); await ctx.close(); }
  { cur = "offline"; const {ctx, page} = await open({type: "wifi", effectiveType: "4g", downlink: 10, rtt: 50});
    await ctx.setOffline(true); await page.evaluate(() => window.dispatchEvent(new Event("offline"))); await tick(page, 300);
    const r = await page.evaluate(READ); check(r && r.chip === "3G" && r.msg === "Wi-Fi必須" && r.col === "column" && !r.bars, "かんぜんオフラインは 3G: " + JSON.stringify(r));
    await ctx.setOffline(false); await page.evaluate(() => window.dispatchEvent(new Event("online"))); for(let i = 0; i < 3; i++) await tick(page, 15500);
    const r2 = await page.evaluate(READ); check(r2 && r2.chip === "5G" && !r2.msg, "もどったら 5G: " + JSON.stringify(r2)); await ctx.close(); }
  { cur = "none"; const {ctx, page} = await open({type: "none", effectiveType: "4g", downlink: 0, rtt: 0});
    for(let i = 0; i < 4; i++) await tick(page, 15500); const r = await page.evaluate(READ); check(r && r.chip === "3G", "type=none は 3G: " + JSON.stringify(r)); await ctx.close(); }
  for(const [lang, txt] of [["en", "Wi-Fi required"], ["zh", "需要 Wi-Fi"], ["ko", "Wi-Fi 필수"]]){ cur = lang; const {ctx, page} = await open({type: "wifi", effectiveType: "4g", downlink: 10, rtt: 50}, lang);
    await ctx.setOffline(true); await page.evaluate(() => window.dispatchEvent(new Event("offline"))); await tick(page, 300);
    const r = await page.evaluate(READ); check(r && r.chip === "3G" && r.msg === txt, lang + ": " + JSON.stringify(r)); await ctx.close(); }
  console.log(ng ? "NG " + ng + " 件 / OK（" + ok + " 項目）" : "OK（" + ok + " 項目）");
  await browser.close(); process.exit(ng ? 1 : 0);
})();
