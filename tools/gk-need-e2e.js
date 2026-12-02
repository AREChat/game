// 全ゲームの「⚙ 共通せってい」: 表示・4言語・新機能・スマホで重ならない・自動保存の起動を確認
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
const PAGES = (process.env.PAGES ? process.env.PAGES.split(",") : ["game/index.html","game2/index.html","game2/quest2/index.html","game2/quest3/index.html","game4/index.html","game4/card/index.html","game4/starweaver/index.html","game5/index.html","game5/blocks/index.html","game5/play/index.html","game6/index.html","game7/index.html","game8/index.html","game9/index.html","game10/index.html","game11/index.html","game12/index.html","game13/index.html","game14/index.html","game15/index.html","dream-frontier/index.html"]);
const WORDS = {ja: "共通せってい", en: "Settings", zh: "通用设置", ko: "공통 설정"};
let bad = 0; const NG = (m) => { bad++; console.log("NG", m); };
(async () => {
  const br = await chromium.launch();
  for(const [vw, vh, name] of [[1280, 800, "pc"], [390, 780, "phone"], [780, 390, "landscape"]]){
    const ctx = await br.newContext({viewport: {width: vw, height: vh}, hasTouch: name !== "pc", isMobile: name !== "pc"});
    for(const pg of PAGES){
      const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
      await p.addInitScript(() => { try{ localStorage.removeItem("are_settings"); }catch(e){} });
      await p.goto(BASE + "/" + pg, {waitUntil: "load"}).catch(() => {});
      await p.waitForTimeout(1800);
      const g = await p.$("#areGear");
      if(!g){ NG(name + " " + pg + " ⚙なし"); await p.close(); continue; }
      const r = await g.boundingBox();
      if(!r || r.x < -1 || r.y < -1 || r.x + r.width > vw + 1 || r.y + r.height > vh + 1) NG(name + " " + pg + " ⚙が画面外 " + JSON.stringify(r));
      if(name === "pc" || name === "phone"){
        for(const lg of (name === "pc" ? ["ja", "en", "zh", "ko"] : ["ja"])){
          await p.evaluate((l) => localStorage.setItem("are_lang", l), lg);
          await p.evaluate(() => document.getElementById("areGear").click()); await p.waitForTimeout(400);
          const txt = await p.$eval("#arePanel", (e) => e.innerText).catch(() => "");
          if(!txt.includes(WORDS[lg])) NG(name + " " + pg + " " + lg + " タイトル不一致");
          const pr = await (await p.$("#arePanel")).boundingBox();
          if(pr && (pr.x < -1 || pr.y < -1 || pr.x + pr.width > vw + 1 || pr.y + pr.height > vh + 1)) NG(name + " " + pg + " パネルが画面外 " + JSON.stringify(pr));
          if(!/オフライン準備|Offline ready|离线准备|오프라인 준비/.test(txt)) NG(name + " " + pg + " " + lg + " オフライン項目なし");
          await p.evaluate(() => document.getElementById("areGear").click()); await p.waitForTimeout(150);
        }
      }
      if(errs.length) NG(name + " " + pg + " pageerror " + errs[0]);
      await p.close();
    }
    await ctx.close();
  }
  // 機能テスト
  const ctx = await br.newContext({viewport: {width: 900, height: 700}}); const p = await ctx.newPage();
  await p.goto(BASE + "/game9/index.html", {waitUntil: "load"}); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.setItem("are_lang", "ja"));
  const open = async () => { if(!(await p.$("#arePanel"))) await p.evaluate(() => document.getElementById("areGear").click()); await p.waitForTimeout(250); };
  const clk = async (k) => { await open(); await p.evaluate((kk) => document.querySelector('#arePanel [data-k="' + kk + '"]').click(), k); await p.waitForTimeout(200); };
  await clk("vol"); let st = await p.evaluate(() => AREsettings.get()); if(st.vol !== 0) NG("vol 切替 " + st.vol);
  const cap = await p.evaluate(() => { const a = new Audio(); a.volume = 1; return a.volume; }); if(Math.abs(cap - 0.3) > 0.01) NG("vol 上限 " + cap);
  await clk("vol"); await clk("vol"); st = await p.evaluate(() => AREsettings.get()); if(st.vol !== 2) NG("vol 一周 " + st.vol);
  await clk("brk"); st = await p.evaluate(() => AREsettings.get()); if(st.brk !== 1) NG("brk " + st.brk);
  await clk("wake"); st = await p.evaluate(() => AREsettings.get()); if(st.wake !== true) NG("wake");
  await clk("auto"); st = await p.evaluate(() => AREsettings.get()); if(st.auto !== false) NG("auto off");
  await clk("auto");
  await clk("fs");
  await p.reload({waitUntil: "load"}); await p.waitForTimeout(1200);
  st = await p.evaluate(() => AREsettings.get()); if(st.brk !== 1 || st.vol !== 2) NG("保存されない " + JSON.stringify(st));
  // 自動保存
  const a = await p.evaluate(() => window.__areOffAuto && window.__areOffAuto.state()); if(!a) NG("__areOffAuto なし"); else console.log("auto state", JSON.stringify(a));
  await p.evaluate(() => { localStorage.removeItem("are-off-auto"); window.__areOffAuto.kick(); });
  await p.waitForTimeout(4000);
  const sw = await p.evaluate(async () => { try{ const c = await caches.open("are-media"); return (await c.keys()).length; }catch(e){ return -1; } });
  console.log("are-media 件数(自動保存開始後4秒)", sw);
  if(sw < 1) NG("自動保存が動いていない");
  // 省データだと動かない
  const p2 = await ctx.newPage(); await p2.goto(BASE + "/game8/index.html", {waitUntil: "load"}); await p2.waitForTimeout(800);
  await p2.evaluate(() => { const s = JSON.parse(localStorage.getItem("are_settings") || "{}"); s.saver = true; localStorage.setItem("are_settings", JSON.stringify(s)); });
  await p2.reload({waitUntil: "load"}); await p2.waitForTimeout(1000);
  const ok2 = await p2.evaluate(() => window.__areOffAuto.state().ok); if(ok2) NG("省データ中でも自動保存可");
  await br.close(); console.log(bad ? "NG合計 " + bad : "ALL OK");
  process.exit(bad ? 1 : 0);
})();
