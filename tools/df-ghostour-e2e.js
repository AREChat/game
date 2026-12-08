// ゴースト・ギャラリー おやしき ツアー（10の おへや・約5ふん・かいせつ つき）の テスト。
//   BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-ghostour-e2e.js
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 450}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.duration = 2; this.currentTime = 0; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; const l = document.getElementById("loading"); if(l) l.classList.add("off"); });
  await page.waitForTimeout(300);
  cur = "プラン";
  const info = await page.evaluate(async () => {
    const T = await import("/dream-frontier/js/df-x-ghostour.js"), LL = (await import("/dream-frontier/js/df-x-ghostour-lines.js")).GHOUR_LINES, o = {};
    for(const sea of ["normal", "halloween", "christmas"]){
      const P = T.plan(sea), E = P.E.slice().sort((a, b) => a[0] - b[0]); let over = 0, bad = 0, lastEnd = -1, gapMin = 9;
      for(const [t, id] of E){ if(!LL[id]) bad++; else { if(t < lastEnd - .001) over++; gapMin = Math.min(gapMin, t - lastEnd); lastEnd = t + LL[id][2]; } }
      const inRoom = P.rooms.every((r) => { const ev = E.filter((e) => e[0] >= r.t0 && e[0] < r.t1); return ev.length >= 3 && ev.every((e) => e[0] + LL[e[1]][2] <= r.t1 + .5); });
      o[sea] = {total: P.total, rooms: P.rooms.length, over, bad, n: E.length, inRoom, ends: P.rooms.map((r) => +(r.t1 - r.t0).toFixed(1))};
    }
    const res = []; for(const id of Object.keys(LL)){ const r = await fetch("/dream-frontier/voice/" + id + ".mp3"); const b = await r.arrayBuffer(); res.push([id, r.status, b.byteLength]); }
    o.files = res.filter((x) => x[1] !== 200 || x[2] < 3000).map((x) => x[0]); o.nfiles = res.length;
    o.txt = Object.values(LL).map((x) => x[1]).join("");
    return o;
  });
  for(const sea of ["normal", "halloween", "christmas"]){ const I = info[sea]; cur = sea;
    check(I.rooms === 10, "10の おへや"); check(I.total >= 255 && I.total <= 335, "ツアーの ながさが 約5ふん（" + I.total.toFixed(0) + "びょう）"); check(I.over === 0 && I.bad === 0, "声が かさならない／ぜんぶ ある（かさなり " + I.over + "／ふめい " + I.bad + "）"); check(I.inRoom, "どの おへやも 3本いじょうの かいせつが その おへやの なかに おさまる");
    console.log("  " + sea + "：" + I.total.toFixed(0) + "びょう／声 " + I.n + "本／おへや " + I.ends.join(",")); }
  cur = "声ファイル"; check(info.files.length === 0 && info.nfiles >= 50, "声の ファイル " + info.nfiles + "本が ぜんぶ ある（" + info.files.join(",") + "）");
  check(!/[一-鿿]|[A-Za-z]/.test(info.txt), "セリフは ひらがな・カタカナ（かんじ・アルファベットなし）"); check(!/ゆかが|さがって|おちる|おちて|むし|クモ|くも|ハチ|ガ\b/.test(info.txt), "おちる・むしの ことばが ない");
  // ---- ぜんぶ とおして のる（まえぶたい → ツアー → おわり）----
  for(const sea of ["normal", "halloween", "christmas"]){ cur = "ライド " + sea;
    const r = await page.evaluate(async (sea) => {
      const G = window.__df.game, a = window.__df.att.find((x) => x.id === "ghost"), VM = await import("/dream-frontier/js/df-voice.js"); VM.voiceReset();
      G.sv.coins = 1000; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true; G.setAuto(false); G._ghSeason = sea;
      G.board(a); const c0 = G.sv.coins; const R = G.ride, INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
      let n = 0, preEnd = -1, tourT = -1, maxY = -1e9, minY = 1e9, said = new Set(), rooms = new Set(); const TM = await import("/dream-frontier/js/df-x-ghostour.js");
      while(G.mode === "ride" && n++ < 20000){ G.update(.05, INP); if(R.tour && preEnd < 0){ preEnd = n * .05; tourT = R.t; } if(R.tour){ const c = G.camera(); maxY = Math.max(maxY, c.eye[1]); minY = Math.min(minY, c.eye[1]); rooms.add(TM.roomAt(sea, R.t).n); const cap = VM.voiceState(); if(cap.cur) said.add(cap.cur); } }
      return {mode: G.mode, pre: preEnd, steps: n * .05, coins: G.sv.coins - c0, dy: maxY - minY, rooms: rooms.size, said: said.size};
    }, sea);
    check(r.mode === "walk" || r.mode === "dismount", "さいごまで のって おりる（" + r.mode + "）"); check(r.pre > 20 && r.pre < 90, "まえぶたいは 20〜90びょう（" + r.pre.toFixed(0) + "）"); check(r.steps - r.pre >= 255 && r.steps - r.pre <= 335, "ツアーは 約5ふん（" + (r.steps - r.pre).toFixed(0) + "びょう）"); check(r.coins >= 15, "コインが もらえる（+" + r.coins + "）");
    check(r.dy < .3, "レールの したに おちる ような カメラの うごきが ない（たての はば " + r.dy.toFixed(2) + "m）"); check(r.rooms === 10, "10の おへやを ぜんぶ とおる（" + r.rooms + "）"); check(r.said >= 25, "かいせつの 声が ながれる（" + r.said + "本）");
  }
  cur = "エラー"; check(errs.length === 0, "ページの エラーが ない（" + errs.slice(0, 2).join(" / ") + "）");
  console.log(ng ? "\nNG あり（" + ng + " 項目）" : "\nOK（" + ok + " 項目）"); await browser.close(); process.exit(ng ? 1 : 0);
})();
