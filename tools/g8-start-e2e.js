// ランナー（game8 レース）の「スタートの ならび」テスト：32コースぜんぶで、車が ちゃんと 道の 上に、進む むきで、スタートラインに ならぶか。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/g8-start-e2e.js
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0;
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG:", m); } }
(async () => {
  const browser = await chromium.launch(); const ctx = await browser.newContext({serviceWorkers: "block"}); const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/game8/index.html"); await page.waitForTimeout(800);
  const R = await page.evaluate(async () => {
    const M = await import("/game8/js/race.js"), out = [];
    for(let seed = 0; seed < 32; seed++){
      const t = M.buildTrack(seed), obs = M.placeObstacles(t, seed), grid = M.startGrid(t), N = t.pts.length, half = t.width / 2;
      // 道のまんなか線から 車までの きょり（いちばん ちかい 線分）
      const dist = (x, z) => { let best = 1e9; for(let i = 0; i < N; i++){ const a = t.pts[i], b = t.pts[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1; let u = ((x - a[0]) * dx + (z - a[1]) * dz) / L2; u = Math.max(0, Math.min(1, u)); const d = Math.hypot(x - (a[0] + dx * u), z - (a[1] + dz * u)); if(d < best) best = d; } return best; };
      const GI = M.GRID_I, p0 = t.pts[GI], q = t.pts[GI + 3], tang = Math.atan2(q[0] - p0[0], q[1] - p0[1]);
      const angAt = (j) => { const a = t.pts[(j + N) % N], b = t.pts[(j + 1 + N) % N], c = t.pts[(j + 2 + N) % N]; let d = Math.abs(Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1])); return Math.min(d, Math.PI * 2 - d); };
      let avg = 0; for(let j = 0; j < N; j++) avg += angAt(j); avg = avg / N * 14;
      let turn = 0; for(let j = GI; j < GI + 14; j++){ const a = t.pts[j], b = t.pts[j + 1], c = t.pts[j + 2]; turn += angAt(j); }
      let hd = 0; grid.forEach((g) => { let d = Math.abs(g.heading - tang); d = Math.min(d, Math.PI * 2 - d); hd = Math.max(hd, d); });
      out.push({seed, avg, half, maxOff: Math.max(...grid.map((g) => dist(g.x, g.z))), hd, turn, nearObs: Math.min(...obs.map((o) => Math.hypot(o.x - p0[0], o.z - p0[1]))), nearBox: Math.hypot(t.pts[Math.floor(.5 / 8 * N)][0] - p0[0], t.pts[Math.floor(.5 / 8 * N)][1] - p0[1]), n: N, gridSep: Math.hypot(grid[0].x - grid[1].x, grid[0].z - grid[1].z)});
    }
    return out;
  });
  for(const r of R){
    const tag = "コース" + (r.seed + 1);
    check(r.maxOff <= r.half - 2, tag + "：車が 道の はしから はみ出す（ずれ " + r.maxOff.toFixed(1) + " ／ はんぶん " + r.half.toFixed(1) + "）");
    check(r.hd < .12, tag + "：車の むきが 道の むきと ちがう（" + r.hd.toFixed(2) + "rad）");
    check(r.turn <= r.avg * 0.75 + .05, tag + "：スタートの すぐ先が 曲がりすぎ（" + r.turn.toFixed(2) + "rad ／ コースの へいきん " + r.avg.toFixed(2) + "）");
    check(r.nearObs > 14, tag + "：スタートの ちかくに 障害物（" + r.nearObs.toFixed(1) + "）");
    check(Math.abs(r.gridSep - 4) < .01, tag + "：車の ならびの はば（" + r.gridSep + "）");
  }
  check(errs.length === 0, "ページの エラー: " + errs.slice(0, 3).join(" | "));
  await browser.close(); console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目, 32コース）"); process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
