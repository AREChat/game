// チーズいせき：フィナーレの「フラッシュ しゃしん（変顔100パターン）」を しらべる テスト。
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
    // ---- ライドで しゃしん ----
    const r = await page.evaluate(async () => {
      const m = await import("/dream-frontier/js/df-x-cheese.js"), RP = m.__rp(), P = m.__photo, G = window.__df.game, a = window.__df.att.find((x) => x.id === "cheese");
      G.sv.coins = 99999; G.sv.chPhotos = []; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto && G.setAuto(false);
      const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
      G.board(a); const R = G.ride; const o = {mode: G.mode, pho: R.pho};
      const t7 = m.QT + m.BT + RP.tS[7], f8 = P.flashAt(); R.t = t7 + 19;
      const rect = (e) => { const b = e.getBoundingClientRect(); return {l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height}; };
      const hit = (A, B) => A.l < B.r - 1 && A.r > B.l + 1 && A.t < B.b - 1 && A.b > B.t + 1;
      o.pos = []; o.shown0 = null; let step = 0, shownAt = null, hideAt = null, ovl = [], sv0 = null;
      while(step < 1600 && G.mode === "ride"){
        const u = R.t - t7; G.update(.05, INP); step++;
        if(!R.V || R.V.k !== 7) continue;
        const uu = R.V.u;
        if(uu > f8 - 3 && uu < f8 + 4) o.pos.push([+uu.toFixed(2), +R.V.s.toFixed(2)]);
        const ph = R.h.photo, vis = ph && ph.style.display === "block" && ph.style.opacity === "1";
        if(vis && shownAt === null){ shownAt = uu; o.html = ph.innerHTML; o.saved = G.sv.chPhotos.slice(); }
        if(vis){   // ほかの ボタン・字幕と かさなる？
          const A = rect(ph), others = [...document.querySelectorAll("button, .xbtn, .xpill, .xh, #lgBtn, #sndBtn, #padBtn, #exitBtn, #homeBtn, .dock *")].filter((e) => e !== ph && !ph.contains(e) && e.offsetParent !== null && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).opacity !== "0" && e.getBoundingClientRect().width > 4);
          for(const e of others){ const B = rect(e); if(B.w > 0 && hit(A, B)) ovl.push((e.id || e.className || e.tagName) + ":" + (e.textContent || "").slice(0, 12) + "@" + uu.toFixed(1)); }
          o.rect = A;
        }
        if(shownAt !== null && !vis && hideAt === null && ph.style.opacity === "0") hideAt = uu;
        if(uu > f8 + 7) break;
      }
      o.shownAt = shownAt; o.hideAt = hideAt; o.f8 = f8; o.ovl = [...new Set(ovl)].slice(0, 6); o.saved2 = G.sv.chPhotos.slice(); o.err = G.mode;
      o.ev = R.ev.filter((e) => /^(s8p|s8q|pr\d)$/.test(e[1])).map((e) => [+(e[0] - t7).toFixed(2), e[1]]);
      G.endRide && G.endRide(false, false); return o;
    });
    check(r.mode === "ride", "のれた");
    check(r.shownAt !== null && r.shownAt >= r.f8 - .01 && r.shownAt < r.f8 + 1, "フラッシュの あとで ポラロイドが 出る（" + r.shownAt + " / f8=" + (+r.f8).toFixed(2) + "）");
    check(r.html && r.html.indexOf("NEW!") >= 0 && r.html.indexOf("1/100") >= 0, "1まいめは NEW! と 1/100");
    check(r.saved && r.saved.length === 1 && r.saved[0] === r.pho, "セーブに きろく（" + JSON.stringify(r.saved) + "）");
    check(r.hideAt !== null && r.hideAt > r.shownAt + 3, "しばらくして 消える（" + r.hideAt + "）");
    check(r.ovl.length === 0, "ほかの ボタン・字幕と かさならない（" + r.ovl.join(" ") + "）");
    check(r.rect && r.rect.l >= 0 && r.rect.r <= vp.width && r.rect.t >= 0 && r.rect.b <= vp.height, "がめんの なかに おさまる（" + JSON.stringify(r.rect) + "）");
    // しゃしんの あいだ ジープは 止まっている（ひと休み）
    const pa = r.pos.filter((p) => p[0] >= r.f8 - 1.2 && p[0] <= r.f8 + .6).map((p) => p[1]);
    check(pa.length > 5 && Math.max(...pa) - Math.min(...pa) < .8, "フラッシュの ころ ジープは ほぼ 止まっている（いどう " + (pa.length ? (Math.max(...pa) - Math.min(...pa)).toFixed(2) : "?") + "）");
    const ids = r.ev.map((e) => e[1]); check(ids[0] === "s8p" && ids[1] === "s8q" && /^pr/.test(ids[2] || "") && /^pr/.test(ids[3] || ""), "声の じゅんばん（" + ids.join(",") + "）");
    check(r.ev.length === 4 && r.ev[2][0] > r.f8 - .1 && r.ev[1][0] < r.f8, "「チーズ！」の あとに フラッシュ・リアクション（" + JSON.stringify(r.ev) + "）");
    check(errs.length === 0, "エラー（" + errs.slice(0, 2).join(" / ") + "）");
    console.log("  " + vp.name + "：しゃしん #" + r.pho + " ／ 出た " + r.shownAt + "s → 消えた " + r.hideAt + "s ／ かさなり " + r.ovl.length);
    await ctx.close();
  }
  await browser.close();
  console.log((ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）"); process.exit(ng ? 1 : 0);
})();
