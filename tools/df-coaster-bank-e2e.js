// ジェットコースター（ワールドジェット／オーロラ）：カメラの「うえ」と レールの「うえ」が かならず そろっているか（線路の下に もぐらない・はみだらない）。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-coaster-bank-e2e.js
// しらべる点：のりものが 走る 1コマずつ ──
//   1. カメラの 目は「かたむいた レールの まうえ」（目 − レールの中心 ＝ レールの うえ向き × 目の高さ）
//   2. カメラの うえ向きと、レールの うえ向きの あいだの 角度（ほぼ 0）
//   3. 横に くるっと まがる ところで、レールが 実際に かたむいている（バンクが 0 ばかりではない）
//   4. かたむきの 変わり方が なめらか（1m あたり 急に 変わらない）
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0;
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG:", m); } }
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 450}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html"); await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  for(const id of ["worldjet", "aurora", "sweets"]){
    const r = await page.evaluate(async (id) => {
      const C = await import("/dream-frontier/js/df-coaster.js"), G = window.__df.game, a = window.__df.att.find((x) => x.id === id);
      if(G.ride) G.endRide(false, true); G.mode = "walk"; G.sv.coins = 99999; G._noQueue = true; G._noBoard = true; G.board(a);
      const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
      const out = {n: 0, maxAng: 0, maxEye: 0, maxBank: 0, bankN: 0, maxJump: 0, banked: false, nan: 0, ends: 0}; let prevPh = null, prevS = null;
      const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      let k = 0;
      while(G.mode === "ride" && k++ < 22000){
        G.update(.05, INP); const R = G.ride; if(!R || !R.camOut || !R.camOut.P || !R.D) continue;
        const c = R.camOut, path = R.D.path, tr = R.A.track, s = R.S.s; out.banked = !!tr.banked;
        if(!isFinite(c.eye[0] + c.eye[1] + c.eye[2] + c.roll)){ out.nan++; continue; }
        const h = 2.5, A = path.at(s - h), B = path.at(s + h), tx = B[0] - A[0], ty = B[1] - A[1], tz = B[2] - A[2];
        const yaw = Math.atan2(tx, tz), pit = Math.atan2(ty, Math.hypot(tx, tz)), rho = C.bankAt(path, tr, s), F = C.bankFrame(yaw, pit, rho);
        // カメラの うえ向き（three：回転の じゅんは YXZ、yaw+π、roll は -roll）
        const y = c.yaw + Math.PI, p = c.pitch, al = -(c.roll || 0), up = [Math.cos(y) * -Math.sin(al) + Math.sin(y) * Math.cos(al) * Math.sin(p), Math.cos(al) * Math.cos(p), -Math.sin(y) * -Math.sin(al) + Math.cos(y) * Math.cos(al) * Math.sin(p)];
        const eyeH = R.a.eye === undefined ? 1.1 : R.a.eye, d = [c.eye[0] - c.P[0], c.eye[1] - c.P[1], c.eye[2] - c.P[2]];
        if(tr.banked){
          const ang = Math.acos(Math.max(-1, Math.min(1, dot(up, F.ub)))); if(ang > out.maxAng) out.maxAng = ang;
          const e = Math.hypot(d[0] - F.ub[0] * eyeH, d[1] - F.ub[1] * eyeH, d[2] - F.ub[2] * eyeH); if(e > out.maxEye) out.maxEye = e;
        }
        const ph = rho; if(Math.abs(ph) > out.maxBank) out.maxBank = Math.abs(ph); if(Math.abs(ph) > .15) out.bankN++;
        if(prevPh !== null && prevS !== null && Math.abs(s - prevS) > .01){ const j = Math.abs(ph - prevPh) / Math.abs(s - prevS); if(j > out.maxJump && Math.abs(s - prevS) < 5) out.maxJump = j; }
        prevPh = ph; prevS = s; out.n++;
      }
      out.ended = G.mode !== "ride"; return out;
    }, id);
    console.log("  " + id, JSON.stringify(r));
    check(r.ended && r.n > 500, id + " 走りきらない／コマが すくない（" + r.n + "）");
    check(r.nan === 0, id + " カメラに NaN");
    if(r.banked){
      check(r.maxAng < .08, id + " カメラと レールの うえ向きが ずれ：最大 " + r.maxAng.toFixed(3) + "rad");
      check(r.maxEye < .06, id + " 目が レールの まうえから ずれ：最大 " + r.maxEye.toFixed(3) + "m");
      check(r.maxBank > .2, id + " バンクが ほとんど 無い（最大 " + r.maxBank.toFixed(2) + "rad）");
      check(r.bankN > 60, id + " かたむいた コマが すくない（" + r.bankN + "）");
      check(r.maxJump < .25, id + " かたむきの 変わり方が 急（" + r.maxJump.toFixed(3) + "rad/m）");
    }
  }
  check(errs.length === 0, "ページの エラー: " + errs.slice(0, 3).join(" | "));
  await browser.close(); console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）"); process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
