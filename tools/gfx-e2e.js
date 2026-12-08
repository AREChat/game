"use strict";
// shared/game-fx.js（BGM・効果音・演出）を、BGM のなかった ゲームで 確かめる。  使い方: (cd game && python3 -m http.server 8098 &) ; node tools/gfx-e2e.js
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:8098/";
const GAMES = [["game4/starweaver/", "story"], ["game8/", "race"], ["game10/", "puzzle"], ["game11/", "stage"], ["game12/", "battle"], ["game13/", "life"], ["game14/", "stage"]];
let pass = 0, fail = 0; const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log("NG:", m, x === undefined ? "" : x); } };
(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  for (const [path, theme] of GAMES) {
    const ctx = await b.newContext({ viewport: { width: 400, height: 760 }, hasTouch: true, isMobile: true, locale: "ja-JP", serviceWorkers: "block" });
    const p = await ctx.newPage(); const errs = [], reqs = [];
    p.on("pageerror", (e) => errs.push(String(e.message).slice(0, 120)));
    p.on("response", (r) => { if (/shared\/bgm\/gb_/.test(r.url())) reqs.push(r.status() + " " + r.url().split("/").pop()); });
    await p.goto(BASE + path, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(900);
    ok(await p.evaluate(() => !!window.GFX), path + " モジュールが 読まれた");
    ok(await p.evaluate((t) => window.GFX && GFX.theme === t, theme) , path + " テーマ " + theme);
    ok(await p.evaluate(() => !!document.getElementById("gfxIntro")), path + " 入場の 演出（タイトルカード）が 出る");
    await p.screenshot({ path: "/tmp/gfx_" + path.replace(/\W/g, "_") + "intro.png" });
    await p.waitForTimeout(1700);
    ok(await p.evaluate(() => !document.getElementById("gfxIntro")), path + " 入場の 演出は 消える");
    const sb = await p.$("#gfxSnd"); ok(!!sb, path + " 🎵 ボタンが ある");
    const box = sb && await sb.boundingBox(); ok(box && box.width >= 30 && box.x >= 0 && box.y >= 0 && box.x + box.width <= 400 && box.y + box.height <= 760, path + " ボタンが 画面の 中", box);
    // 最初の タップで BGM
    await p.mouse.click(200, 380); await p.waitForTimeout(1200);
    const st = await p.evaluate(() => ({ started: GFX.state.started, paused: GFX.state.audio ? GFX.state.audio.paused : null, src: GFX.state.audio ? GFX.state.audio.src : "", vol: GFX.state.audio ? GFX.state.audio.volume : -1, t: GFX.state.audio ? GFX.state.audio.currentTime : -1 }));
    ok(st.started && st.paused === false && /gb_/.test(st.src) && st.vol > 0 && st.vol <= 0.6, path + " タップで BGM が はじまる", st);
    ok(reqs.some((r) => r.startsWith("200") || r.startsWith("206")), path + " BGM ファイルを 取得（200/206）", reqs);
    await p.waitForTimeout(1500);
    ok(await p.evaluate(() => GFX.state.audio.currentTime > 0.5), path + " 再生が すすむ");
    // OFF → 止まる／ON → 再開、設定が 残る
    await p.evaluate(() => document.getElementById("gfxSnd").click()); await p.waitForTimeout(300);
    ok(await p.evaluate(() => GFX.state.audio.paused && localStorage.getItem("gfx_on") === "0" && document.getElementById("gfxSnd").textContent === "🔇"), path + " OFF で 止まって 保存される");
    await p.evaluate(() => document.getElementById("gfxSnd").click()); await p.waitForTimeout(600);
    ok(await p.evaluate(() => !GFX.state.audio.paused && localStorage.getItem("gfx_on") === "1"), path + " ON で 再開");
    // クリアの 自動検知（紙ふぶき）
    if (path !== "game10/") {
      await p.evaluate(() => { const d = document.createElement("div"); d.id = "tstWin"; d.style.cssText = "position:fixed;top:100px;left:20px;width:300px;height:80px;background:#fff;color:#000;z-index:99"; d.textContent = "ステージクリア！ おめでとう"; document.body.appendChild(d); });
      await p.waitForTimeout(500);
      ok(await p.evaluate(() => !!document.getElementById("gfxConf")), path + " クリアの 文字で 紙ふぶき");
      await p.screenshot({ path: "/tmp/gfx_" + path.replace(/\W/g, "_") + "win.png" });
    }
    ok(errs.length === 0, path + " ページエラーなし", errs.slice(0, 2));
    await ctx.close();
  }
  // OFF 設定は 次の ページでも
  const ctx2 = await b.newContext({ viewport: { width: 400, height: 760 }, serviceWorkers: "block" }); const q = await ctx2.newPage();
  await q.goto(BASE + "game8/"); await q.evaluate(() => localStorage.setItem("gfx_on", "0")); await q.goto(BASE + "game12/"); await q.waitForTimeout(600);
  await q.mouse.click(200, 300); await q.waitForTimeout(500);
  ok(await q.evaluate(() => !GFX.state.audio && document.getElementById("gfxSnd").textContent === "🔇"), "OFF の 設定は ほかの ゲームでも 守られる");
  // game10 は 自動の 音を つけない
  await q.goto(BASE + "game10/"); await q.waitForTimeout(500);
  ok(await q.evaluate(() => !!window.GFX), "game10 も 読まれる");
  await b.close();
  console.log("gfx-e2e: OK " + pass + " / NG " + fail); process.exit(fail ? 1 : 0);
})();
