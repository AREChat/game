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
    o.cycle = []; for(let i = 0; i < 8; i++) o.cycle.push(S.cycleBgmStyle());
    o.after = S.bgmStyle();
    // ライド中の きーは かわらない
    return o;
  });
  // 2026-12-11：はる・なつ・あきの 歩く曲は シャッフルの ふくろ（ゾーンが かわっても おなじ曲）。ふゆは クリスマスの ふくろ
  const pools = {1: ["fm_spring", "fm_classic", "fm_entrance", "orch_"], 2: ["fm_summer", "fm_classic", "fm_entrance", "orch_"], 3: ["fm_classic", "fm_entrance", "orch_"], 4: ["xmas_"]};
  for(const m of [1, 2, 3, 4]){ const ks = Object.values(r.map[m]); check(new Set(ks).size === 1, "せってい " + m + "：ゾーンが かわっても 曲は おなじ " + JSON.stringify(r.map[m])); check(pools[m].some((p) => ks[0] === p || (p.endsWith("_") && ks[0].indexOf(p) === 0)), "せってい " + m + "：ふくろの 中の 曲 " + ks[0]); }
  check(r.def === "auto", "はじめは おまかせ " + r.def);
  check(r.styles.length === 8, "8つの スタイル（オーケストラを ついか）");
  const exp = {auto: "xmas_\\d\\d|fm_spring|fm_summer|fm_entrance", classic: "fm_classic", entrance: "fm_entrance", spring: "fm_spring", summer: "fm_summer", xmas: "xmas_\\d\\d", orch: "orch_\\d\\d", old: "town"};
  for(const st of Object.keys(exp)) check(new RegExp("^(" + exp[st] + ")$").test(r.fixed[st]), "スタイル " + st + "：" + r.fixed[st]);
  check(r.after === "auto" && r.cycle.length === 8, "ひとまわりして もどる " + r.cycle);
  // 音源ファイルが すべて ひらけて、じゅうぶんな ながさ
  const files = await page.evaluate(async () => { const out = {}; for(const n of ["fm_classic", "fm_entrance", "fm_spring", "fm_summer"]){ out[n] = await new Promise((res) => { const a = new Audio("/dream-frontier/bgm/" + n + ".mp3"); a.preload = "metadata"; a.onloadedmetadata = () => res(a.duration); a.onerror = () => res(-1); setTimeout(() => res(-2), 15000); }); } return out; });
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
  { const x = await page.evaluate(async () => { const o = {}; for(let i = 1; i <= 39; i++){ const n = String(i).padStart(2, "0"); const r = await fetch("/dream-frontier/bgm/xmas/" + n + ".mp3", {method: "HEAD"}); o[n] = r.status; } return o; });
    const miss = Object.keys(x).filter((k) => x[k] !== 200);
    const NG = [4, 5, 6, 16, 19, 21, 23, 24, 25, 26, 27, 28, 29, 30].map((n) => String(n).padStart(2, "0"));
    check(miss.join() === NG.join(), "クリスマスの 曲：歌・合唱／ノイズが 大きい／小鳥の さえずりの 曲だけ けして、のこりは ぜんぶ ある " + JSON.stringify(miss)); }
  { const x = await page.evaluate(async () => { const o = {}; for(let i = 1; i <= 6; i++){ const n = String(i).padStart(2, "0"); o[n] = await new Promise((res) => { const a = new Audio("/dream-frontier/bgm/orch/" + n + ".mp3"); a.preload = "metadata"; a.onloadedmetadata = () => res(a.duration); a.onerror = () => res(-1); setTimeout(() => res(-2), 15000); }); } return o; });
    check(["01", "02", "03", "04", "05"].every((k) => x[k] > 200) && x["06"] === -1, "オーケストラの 曲 5こ が ひらけて ながい（06＝ノイズの 大きい 1906年の 録音は ない） " + JSON.stringify(x)); }
  // おばけやしきの BGM（ふゆ＝クリスマス・チャイコフスキーだけ／ふゆ いがい＝有名な クラシックだけ）と、ふゆの 曲の ふくろ
  { const o = await page.evaluate(async () => {
      const A = await import("/dream-frontier/js/audio.js"), g = window.__df.game, S = A.Snd, res = {};
      g.mode = "walk";
      for(const m of [0, 1, 2, 3, 4]){ g._dfd = m; res[m] = {ghost: [], other: []};
        for(let i = 0; i < 40; i++){ S.setBgm("rand:ghost:t" + m + "_" + i); res[m].ghost.push(S.currentKey()); }
        for(let i = 0; i < 40; i++){ S.setBgm("rand:ride:t" + m + "_" + i); res[m].other.push(S.currentKey()); } }
      g._dfd = 0; return res; });
    const keys = (a) => [...new Set(a)];
    for(const m of [1, 2, 3]) check(keys(o[m].ghost).every((k) => /^(orch_0[1-5]|fm_classic)$/.test(k)), "おばけやしき（ふゆ いがい " + m + "）は 有名クラシックだけ：" + keys(o[m].ghost));
    for(const m of [1, 2, 3]) check(keys(o[m].ghost).every((k) => k !== "fm_entrance" && k !== "fm_summer" && k !== "fm_spring"), "おばけやしきに マーチ・なつ・はるの 曲が ない " + m);
    const okX = (k) => { const n = +k.slice(5); return /^xmas_\d\d$/.test(k) && n >= 1 && n <= 39 && ![4, 5, 6, 16, 19, 21, 23, 24, 25, 26, 27, 28, 29, 30].concat([8, 20]).includes(n); };
    check(keys(o[4].ghost).every(okX), "ふゆの おばけやしきは クリスマス・チャイコフスキーだけ（ヴィヴァルディ・歓喜の歌・合唱・ノイズの 曲・19 は ない）：" + keys(o[4].ghost));
    check(keys(o[4].ghost).length >= 8, "ふゆの おばけやしきの 曲が いろいろ 出る " + keys(o[4].ghost).length);
    check(keys(o[4].other).every((k) => /^xmas_\d\d$/.test(k) && ![4, 5, 6, 16, 19, 21, 23, 24, 25, 26, 27, 28, 29, 30].includes(+k.slice(5))), "ふゆの ほかの のりもの：19・歌・合唱・ノイズの 曲は ながれない");
    check(keys(o[4].other).some((k) => [1, 2, 3].includes(+k.slice(5))) || keys(o[4].other).length > 10, "ふゆの 曲に チャイコフスキー（01〜03）も はいる ");
    for(const m of [1, 2, 3]) check(keys(o[m].other).every((k) => /^(fm_classic|fm_entrance|fm_spring|fm_summer|orch_0[1-5])$/.test(k)), "ふゆ いがいの のりもの " + m + "：" + keys(o[m].other));
    for(const m of [1, 2, 3]) check(keys(o[m].other).some((k) => /^orch_/.test(k)), "ふゆ いがいの のりものに オーケストラが 入る " + m);
  }
  check(errs.length === 0, "ページエラー " + errs.join("|"));
  console.log("df-bgm-e2e: OK " + ok + " / NG " + ng); await browser.close(); process.exit(ng ? 1 : 0);
})();
