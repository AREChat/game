// 開発者モード対策（管理者・家族以外は F12／検証キーで ウイルス画面へ）の テスト（2026-12-06）
const {chromium} = require("playwright");
const GAME = process.env.BASE || "http://localhost:8098", ARE = process.env.ARE_BASE || "http://localhost:8099";
let ok = 0, ng = 0; const check = (c, m) => { if(c) ok++; else { ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]});
  async function run(url, tag, keys){
    for(const exempt of [false, true]) for(const k of keys){
      const ctx = await browser.newContext({viewport: {width: 900, height: 600}, serviceWorkers: "block"}); const page = await ctx.newPage();
      await ctx.addInitScript((e) => { try{ if(e) localStorage.setItem("are_dev_exempt", "1"); localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} }, exempt);
      await page.goto(url, {waitUntil: "domcontentloaded"}); await page.waitForTimeout(1200);
      const before = page.url(); await page.mouse.click(450, 300); await page.waitForTimeout(300);
      await page.keyboard.press(k.press); await page.waitForTimeout(1500);
      const now = page.url(), went = /virus-dev\.html/.test(now);
      check(exempt ? !went : went, tag + " " + k.name + " " + (exempt ? "管理者・家族は 飛ばない" : "ウイルス画面へ") + "（" + now.replace(/^https?:\/\/[^/]+/, "") + "）");
      if(went){
        const t = await page.evaluate(() => document.body.innerText);
        check(/ウイルス/.test(t), tag + " 画面に ウイルスの ことば");
        const dis = await page.evaluate(() => document.getElementById("vxSorry").disabled);
        check(dis === true, tag + " さいしょは ボタンが おせない");
        await page.waitForTimeout(8800);
        const en = await page.evaluate(() => !document.getElementById("vxSorry").disabled);
        check(en, tag + " 数秒あとに ボタンが おせる");
        await page.evaluate(() => document.getElementById("vxSorry").click()); await page.waitForTimeout(1500);
        check(!/virus-dev\.html/.test(page.url()), tag + " ごめんなさいで もとの画面へ（" + page.url().replace(/^https?:\/\/[^/]+/, "") + "）");
      }
      await ctx.close();
    }
  }
  const keys = [{name: "F12", press: "F12"}, {name: "Ctrl+Shift+I", press: "Control+Shift+I"}, {name: "Ctrl+Shift+J", press: "Control+Shift+J"}];
  await run(GAME + "/index.html", "game", [keys[0], keys[1]]);
  await run(GAME + "/dream-frontier/index.html", "dream-frontier", [keys[0]]);
  await run(ARE + "/login.html", "ARE", keys);
  // 自動で 全画面に ならない
  const ctx = await browser.newContext({viewport: {width: 900, height: 600}, serviceWorkers: "block"}); const page = await ctx.newPage();
  await page.goto(ARE + "/login.html", {waitUntil: "domcontentloaded"}); await page.waitForTimeout(800);
  await page.mouse.click(100, 100); await page.keyboard.press("a"); await page.waitForTimeout(500);
  check(await page.evaluate(() => !document.fullscreenElement), "ARE：さいしょの タップで 自動の 全画面に ならない");
  console.log("devguard-e2e: OK " + ok + " / NG " + ng); await browser.close(); process.exit(ng ? 1 : 0);
})();
