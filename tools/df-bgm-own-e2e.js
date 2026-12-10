// ドリームフロンティア：専用曲の「ほかでは絶対に流さない」テスト（2026-12-09）
//   cheeseq／cheeseride … チーズいせきだけ ／ mars／jupiter … ジェット・ワールドツアーだけ
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ng = 0, ok = 0; const check = (c, m) => { if(c){ ok++; } else { ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]});
  const page = await (await browser.newContext({viewport: {width: 900, height: 600}})).newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html"); await page.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const A = await import("/dream-frontier/js/audio.js"), g = window.__df.game, S = A.Snd, atts = window.__df.att;
    const OWN = {cheeseq: "cheese", cheeseride: "cheese", mars: "worldjet", jupiter: "worldjet"}, bad = [], good = [];
    const list = Array.isArray(atts) ? atts : Object.values(atts);
    const ids = list.map((a) => a.id);
    for(const style of ["auto", "classic", "orch", "entrance", "spring", "summer", "xmas", "old"]){
      S.setBgmStyle(style);
      // ① 園内を あるいているとき：どの 曲名を 直接 指定しても、専用曲は 流れない
      g.mode = "walk"; g.ride = null;
      for(const k of Object.keys(OWN)){ S.setBgm(k); if(S.currentKey() === k) bad.push("walk/" + style + "/" + k); }
      // ② すべてのアトラクションに 乗っている あいだ
      for(const a of list){
        for(const music of [undefined, "cheeseq", "cheeseride", "mars", "jupiter"]){
          g.mode = "ride"; g.ride = {a, A: music ? {music} : {}, startId: "t"};
          S.setBgm(g.bgmKey()); const k = S.currentKey();
          if(OWN[k]){ if(OWN[k] === a.id) good.push(a.id + ":" + k); else bad.push(a.id + "/" + style + "/" + music + "→" + k); }
          for(const direct of Object.keys(OWN)){ S.setBgm(direct); const k2 = S.currentKey(); if(OWN[k2] && OWN[k2] !== a.id) bad.push("direct " + a.id + "/" + style + "→" + k2); }
        }
      }
    }
    S.setBgmStyle("auto");
    // ③ 本来の 持ち主では ちゃんと 流れる
    const mine = {};
    const ch = list.find((a) => a.id === "cheese"), wj = list.find((a) => a.id === "worldjet");
    g.mode = "ride"; g.ride = {a: ch, A: {music: "cheeseq"}}; S.setBgm(g.bgmKey()); mine.cheeseq = S.currentKey();
    g.ride = {a: ch, A: {music: "cheeseride"}}; S.setBgm(g.bgmKey()); mine.cheeseride = S.currentKey();
    g.ride = {a: wj, A: {music: "mars"}}; S.setBgm(g.bgmKey()); mine.mars = S.currentKey();
    g.ride = {a: wj, A: {music: "jupiter"}}; S.setBgm(g.bgmKey()); mine.jupiter = S.currentKey();
    g.mode = "walk"; g.ride = null;
    return {bad, ngood: good.length, mine, n: list.length, hasCheese: ids.includes("cheese"), hasWj: ids.includes("worldjet")};
  });
  check(r.hasCheese && r.hasWj, "チーズ・ジェットが 一覧にある");
  check(r.bad.length === 0, "専用曲が ほかで 流れた：" + r.bad.slice(0, 8).join(" | "));
  check(r.mine.cheeseq === "cheeseq" && r.mine.cheeseride === "cheeseride" && r.mine.mars === "mars" && r.mine.jupiter === "jupiter", "持ち主では 流れる " + JSON.stringify(r.mine));
  for(const f of ["cheeseq", "cheeseride", "mars", "jupiter"]){ const st = await page.evaluate(async (n) => (await fetch("/dream-frontier/bgm/" + n + ".mp3", {method: "HEAD"})).status, f); check(st === 200, f + ".mp3 が ある " + st); }
  check(errs.length === 0, "ページエラー " + errs.join("|"));
  console.log("df-bgm-own-e2e: OK " + ok + " / NG " + ng + "（アトラクション " + r.n + " 件で確認）"); await browser.close(); process.exit(ng ? 1 : 0);
})();
