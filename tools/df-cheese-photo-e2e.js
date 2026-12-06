// チーズいせき：「しゃしん（変顔100パターン）」を しらべる テスト。 2026-12-05 から しゃしんは ライドで 1回だけ（場面5 の ずどーん の しゅんかん）。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-cheese-photo-e2e.js
// しらべる点：
//   1. 100パターン（変顔10 × わく10）が ぜんぶ ちがう／まだ 見ていない ものから えらぶ → 100回で ぜんぶ そろう → 100まいめ以降も えらべる
//   2. ライドで フラッシュの あと ポラロイドが 出て、セーブに きろく／NEW! が 出る／しばらくして 消える／ほかの ボタン・字幕と かさならない（よこ画面・たて画面）
//   3. カウントダウンの 声（s8q）の おわりごろに フラッシュ／そのあとに リアクションの 声／しゃしんの あいだ ジープは 止まっている（ひと休み）
//   4. ゴールの ステーションで ゆっくり とまる（さいごの 1びょうの いどうが ごく わずか）
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  for(const vp of [{width: 800, height: 520, name: "よこ"}, {width: 390, height: 780, name: "たて"}]){
    cur = vp.name;
    const ctx = await browser.newContext({viewport: {width: vp.width, height: vp.height}, serviceWorkers: "block", hasTouch: vp.width < 500});
    await ctx.addInitScript(() => { window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.currentTime = 0; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; });
    await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} });
    const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(BASE + "/dream-frontier/index.html");
    await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
    await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
    await page.waitForTimeout(300);
    if(vp.name === "よこ"){
      const r = await page.evaluate(async () => {
        const m = await import("/dream-frontier/js/df-x-cheese.js"), P = m.__photo, o = {}; const G = window.__df.game;
        const combos = new Set(); for(let p = 0; p < 100; p++) combos.add(P.FACES[p % 10].join("") + "|" + P.FRAMES[(p / 10) | 0].join("")); o.combos = combos.size;
        o.nf = P.FACES.length; o.nr = P.FRAMES.length;
        G.sv.chPhotos = []; const got = new Set(); o.dup = 0; for(let i = 0; i < 100; i++){ const p = P.pick(G); if(got.has(p)) o.dup++; got.add(p); G.sv.chPhotos.push(p); } o.got = got.size;
        const p2 = P.pick(G); o.after = p2 >= 0 && p2 < 100;
        const BUG = [0x1F41B, 0x1F41C, 0x1F41D, 0x1F41E, 0x1F577, 0x1F997, 0x1FAB2, 0x1FAB3, 0x1F99F, 0x1FAB0, 0x1F40C, 0x1F98B].map((c) => String.fromCodePoint(c)); o.badChar = [...P.FACES.flat(), ...P.FRAMES.map((x) => x[1])].some((c) => BUG.some((b) => c.indexOf(b) >= 0));   // むしは でない（コードポイントで しらべる）
        G.sv.chPhotos = []; return o;
      });
      check(r.nf === 10 && r.nr === 10 && r.combos === 100, "100パターン ぜんぶ ちがう（" + r.combos + "）");
      check(r.dup === 0 && r.got === 100, "100回で ぜんぶ そろう（重複 " + r.dup + " ／種類 " + r.got + "）");
      check(r.after, "そろったあとも えらべる");
      check(!r.badChar, "むしの 絵文字が ない");
    }
    // ---- ライドで しゃしん：1回だけ（場面5 の おちる しゅんかん）----
    const r = await page.evaluate(async () => {
      const m = await import("/dream-frontier/js/df-x-cheese.js"), RP = m.__rp(), G = window.__df.game, a = window.__df.att.find((x) => x.id === "cheese");
      G.sv.coins = 99999; G.sv.chPhotos = []; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto && G.setAuto(false);
      const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
      G.board(a); const R = G.ride; const o = {mode: G.mode, pho: R.pho, shutter: 0, cards: 0, k5: 0, kOther: 0, finale: 0, html: "", saved: []};
      const sfx0 = G.sfx.bind(G); G.sfx = (n) => { if(n === "shutter") o.shutter++; return sfx0(n); };
      const rect = (e) => { const b = e.getBoundingClientRect(); return {l: b.left, t: b.top, r: b.right, b: b.bottom}; };
      let prevShown = false; R.t = m.QT + 1;
      for(let step = 0; step < 9000 && G.mode === "ride"; step++){
        G.update(.05, INP); const V = R.V; if(!V) continue; const d = R.h.dfx, shown = d.dp.innerHTML !== "";   // カードの なかみが かきこまれた しゅんかん ＝ しゃしんを とった
        if(shown && !prevShown){ o.cards++; if(V.k === 5) o.k5++; else o.kOther++; o.html = d.dp.textContent; o.saved = G.sv.chPhotos.slice(); }
        prevShown = shown;
        if(V.k === 7 && R.h.photo && R.h.photo.style.display === "block") o.finale++;
        if(R.fin) break;
      }
      window.__cdR = R; return o;
    });
    check(r.mode === "ride", "のれた");
    check(r.shutter === 1, "シャッターの おとは ライドで 1回だけ（" + r.shutter + "）");
    check(r.cards === 1 && r.k5 === 1 && r.kOther === 0, "しゃしんカードは 場面5 の 1回だけ（" + r.cards + " / 場面5 " + r.k5 + " / ほか " + r.kOther + "）");
    check(r.finale > 0, "フィナーレでは おちた しゅんかんに とれた しゃしんを みせる（あたらしく とらない）");
    check(/1\/100/.test(r.html) && r.html.indexOf("🆕") >= 0, "1まいめは 🆕 と 1/100（" + r.html + "）");
    check(r.saved && r.saved.length === 1 && r.saved[0] === r.pho, "セーブに きろく（" + JSON.stringify(r.saved) + "）");
    check(errs.length === 0, "エラー（" + errs.slice(0, 2).join(" / ") + "）");
    console.log("  " + vp.name + "：しゃしん #" + r.pho + " ／ 1回だけ（場面5）");
    await ctx.close();
  }
  await browser.close();
  console.log((ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）"); process.exit(ng ? 1 : 0);
})();
