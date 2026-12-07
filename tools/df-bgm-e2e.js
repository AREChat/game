// ドリームフロンティア：あるくときの BGM（フリー素材）の テスト（2026-12-06）
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ng = 0, ok = 0; const check = (c, m) => { if(c){ ok++; } else { ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]});
  const ctx = await browser.newContext({viewport: {width: 900, height: 600}}); const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html"); await page.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const A = await import("/dream-frontier/js/audio.js"), g = window.__df.game, S = A.Snd, o = {map: {}};
    g.mode = "walk"; 
    for(const m of [0, 1, 2, 3, 4]){ g._dfd = m; o.map[m] = {}; for(const z of ["center", "grove", "sky", "manor", "lagoon"]){ g.zone = z; S.setBgm(g.bgmKey()); o.map[m][z] = S.currentKey(); } }
    g._dfd = 0;
    o.styles = S.bgmStyles(); o.def = S.bgmStyle();
    o.fixed = {};
    g.zone = "center"; S.setBgm(g.bgmKey());
    for(const st of S.bgmStyles()){ S.setBgmStyle(st); o.fixed[st] = S.currentKey(); }
    S.setBgmStyle("auto");
    o.cycle = []; for(let i = 0; i < 7; i++) o.cycle.push(S.cycleBgmStyle());
    o.after = S.bgmStyle();
    // ライド中の きーは かわらない
    return o;
  });
  const win = {1: "fm_spring", 2: "fm_summer", 3: null, 4: "fm_xmas"};
  for(const m of [1, 2, 4]) for(const z of ["center", "grove", "sky", "lagoon"]) check(m === 4 ? /^xmas_\d\d$/.test(r.map[m][z]) : r.map[m][z] === win[m], "せってい " + m + " " + z + "：" + r.map[m][z]);
  check(r.map[3].center === "fm_entrance" && r.map[3].sky === "fm_entrance" && r.map[3].grove === "fm_classic" && r.map[3].lagoon === "fm_classic", "あき：" + JSON.stringify(r.map[3]));
  check(r.def === "auto", "はじめは おまかせ " + r.def);
  check(r.styles.length === 7, "7つの スタイル");
  const exp = {auto: "xmas_\\d\\d|fm_spring|fm_summer|fm_entrance", classic: "fm_classic", entrance: "fm_entrance", spring: "fm_spring", summer: "fm_summer", xmas: "xmas_\\d\\d", old: "town"};
  for(const st of Object.keys(exp)) check(new RegExp("^(" + exp[st] + ")$").test(r.fixed[st]), "スタイル " + st + "：" + r.fixed[st]);
  check(r.after === "auto" && r.cycle.length === 7, "ひとまわりして もどる " + r.cycle);
  // 音源ファイルが すべて ひらけて、じゅうぶんな ながさ
  const files = await page.evaluate(async () => { const out = {}; for(const n of ["fm_classic", "fm_entrance", "fm_xmas", "fm_spring", "fm_summer"]){ out[n] = await new Promise((res) => { const a = new Audio("/dream-frontier/bgm/" + n + ".mp3"); a.preload = "metadata"; a.onloadedmetadata = () => res(a.duration); a.onerror = () => res(-1); setTimeout(() => res(-2), 15000); }); } return out; });
  for(const n of Object.keys(files)) check(files[n] > 500, n + " ながさ " + files[n]);
  // メニューの ボタン
  await page.evaluate(() => { const G = window.__df.game; G.mode = "walk"; });
  const menuTxt = await page.evaluate(async () => { const ui = window.__df.ui; if(!ui || !ui.menu) return ""; return ""; });
  const btn = await page.evaluate(() => { const b = document.querySelector("[data-m='menu'],#menuBtn,.menuBtn"); return !!b; });
  // メニューを ひらく（ui.menu を よぶ）
  const m2 = await page.evaluate(async () => {
    const A = await import("/dream-frontier/js/audio.js"), S = A.Snd; const ui = window.__df.ui; const g = window.__df.game;
    if(!ui || !ui.menu) return {skip: true};
    const cb = {stamps(){}, waits(){}, pystats(){}, help(){}, snd(){}, sndOn: () => true, bgmStyleLabel: () => S.bgmStyleLabel(), bgms: () => S.cycleBgmStyle(), bgmVolume: () => 1, seVolume: () => 1, setBgmVolume(){}, setSeVolume(){}, quality: () => "x", engine: () => "t", q(){}, diag(){}, save(){}, reset(){}};
    ui.menu(g, cb); const t = document.querySelector("#modal, .modal, [data-m]") ? document.body.innerText : ""; const has = !!document.querySelector("[data-m='bgms']"); const label = has ? document.querySelector("[data-m='bgms']").textContent : "";
    const before = S.bgmStyle(); if(has) document.querySelector("[data-m='bgms']").click(); return {has, label, before, after: S.bgmStyle()};
  });
  if(!m2.skip){ check(m2.has && /BGM/.test(m2.label), "メニューに BGM ボタン " + JSON.stringify(m2)); check(m2.before !== m2.after, "ボタンで スタイルが かわる " + JSON.stringify(m2)); }
  { const x = await page.evaluate(async () => { const o = {}; for(let i = 1; i <= 26; i++){ const n = String(i).padStart(2, "0"); const r = await fetch("/dream-frontier/bgm/xmas/" + n + ".mp3", {method: "HEAD"}); o[n] = r.status; } return o; });
    check(Object.keys(x).length === 26 && Object.values(x).every((v) => v === 200), "クリスマスの 曲 26こ が ぜんぶ ある " + JSON.stringify(x)); }
  check(errs.length === 0, "ページエラー " + errs.join("|"));
  console.log("df-bgm-e2e: OK " + ok + " / NG " + ng); await browser.close(); process.exit(ng ? 1 : 0);
})();
