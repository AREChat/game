// ゲーム1〜12の「実プレイ」スモーク：はじめる → キーとタッチで あそぶ → 数秒ごとに スクリーンショット／エラーを集める
//   BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/play-smoke.js [id ...] [--mobile]  → /tmp/play/<id>-<n>.png
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098", MOBILE = process.argv.includes("--mobile");
const want = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const G = {
  are: ["/game/index.html", ["button.opt:has-text('はじめから')"]], q2: ["/game2/quest2/index.html", ["button:has-text('はじめから')"]], q3: ["/game2/quest3/index.html", ["button:has-text('はじめから')"]],
  star: ["/game4/starweaver/index.html", ["#titleStart", "#modalClose"]], card: ["/game4/card/index.html", ["#btnStart"]], blocks: ["/game5/blocks/index.html", [".role"]],
  mystery: ["/game6/index.html", ["#goStart"]], game7: ["/game7/index.html", ["#bPick"]], game8: ["/game8/index.html", ["#bAction"]],
  game9: ["/game9/index.html", ["button:has-text('第1皿')", "button:has-text('スタート')"]], game10: ["/game10/index.html", ["#bPlay", ".stage-btn:not([disabled]), button:has-text('1')"]], game11: ["/game11/index.html", ["a.gc"]],
  game12: ["/game12/index.html", ["#bStart", "button:has-text('出陣')"]]
};
const KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Enter", "KeyZ", "KeyX", "KeyA", "KeyD", "KeyW", "KeyS"];
(async () => {
  const br = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  for(const [id, [path, sels]] of Object.entries(G)){
    if(want.length && !want.includes(id)) continue;
    const ctx = await br.newContext(MOBILE ? {viewport: {width: 390, height: 780}, isMobile: true, hasTouch: true, serviceWorkers: "block"} : {viewport: {width: 1100, height: 760}, serviceWorkers: "block"});
    await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); localStorage.setItem("are_lang", "ja"); }catch(e){} });
    const p = await ctx.newPage(), errs = []; p.on("pageerror", (e) => errs.push("pageerror " + String(e).split("\n")[0])); p.on("dialog", (d) => d.dismiss().catch(() => {}));
    p.on("console", (m) => { if(m.type() === "error" && !/Failed to load resource|favicon|net::ERR/.test(m.text())) errs.push("console " + m.text().slice(0, 100)); });
    try{
      await p.goto(BASE + path, {waitUntil: "load", timeout: 40000}); await p.waitForTimeout(1500);
      await p.screenshot({path: `/tmp/play/${MOBILE ? "sp" : "pc"}-${id}-0.png`});
      for(const sel of sels){ const h = await p.$(sel).catch(() => null); if(h){ await h.evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(1200); } }
      await p.screenshot({path: `/tmp/play/${MOBILE ? "sp" : "pc"}-${id}-s.png`});
      for(let n = 1; n <= 3; n++){
        for(let k = 0; k < 14; k++){ const key = KEYS[(k * 5 + n * 3) % KEYS.length]; await p.keyboard.down(key); await p.waitForTimeout(160); await p.keyboard.up(key); if(MOBILE && k % 3 === 0) await p.touchscreen.tap(195 + (k * 17) % 120, 400 + (k * 31) % 200).catch(() => {}); }
        await p.screenshot({path: `/tmp/play/${MOBILE ? "sp" : "pc"}-${id}-${n}.png`});
      }
      const bad = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      console.log(id, errs.length ? "NG " + errs.slice(0, 3).join(" | ") : "OK", bad > 2 ? " 横はみ出し " + bad : "");
    }catch(e){ console.log(id, "NG 例外", String(e.message).split("\n")[0]); }
    await ctx.close();
  }
  await br.close();
})();
