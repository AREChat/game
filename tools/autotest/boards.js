// node tools/autotest/boards.js : 向きが固定の 大きな 絵の面（建物の正面・門・看板。幅 2m 以上）を、
//   「ふつうに 立てる 所」から まっすぐ・ななめに 歩いて 通りぬけられないか（実際の 歩きの 処理 game.move）。
//   画面の 更新が おそい 端末ほど 1コマの 歩幅が 大きいので、.087（60回/秒）・.17（30回/秒）・.26（20回/秒以下の 歩き）・.41（走り）で 調べる。
//   seam.js は「両がわが あいている 円の つなぎ目」だけを 見るので、後ろに 別の かべが ある 絵は 調べられない（2026-12-31：屋敷の 正面を これで 見落としていた）。
//   ENV: PORT（8098） MINW（2） DFD（季節 1〜7）
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098, MINW = +(process.env.MINW || 2);
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const p = await (await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'})).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click());
  await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {});
  await p.waitForTimeout(2500);
  const out = await p.evaluate(([MINW, DFD]) => {
    const g = window.__df.game, ui = window.__df.ui, W = window.__df.world; if(DFD) g._dfd = DFD;
    g.sv.entered = true; g.entry = null; g.setAuto(false); for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); g.mode = 'walk'; g.ride = null; g.dyn(0);
    const bd = W.bounds, lake = (x, z) => x > -28 && x < 36 && z > 60.4 && z < 96 && !(Math.abs(x) < 4.8 && z < 62.6);
    // わざと 通れる ところ（まん中からの 幅）：門の アーチ・屋敷の 入口
    const OPEN = {'bld/gate_front': 4.6, 'prop/cheese_gate': 3.3, 'bld/manor_front': 2.4};
    const deep = (x, z) => { let m = 0; for(const s of W.solids){ const d = s.r + .38 - Math.hypot(x - s.x, z - s.z); if(d > m) m = d; } return m; };
    const res = [];
    for(const q of (W.props || []).filter((q) => q.yaw !== undefined && (q.w || 0) >= MINW && !(q.y > 1.6) && Math.abs(q.x) < 120 && Math.abs(q.z) < 130)){
      const c = Math.cos(q.yaw), s = Math.sin(q.yaw), nx = s, nz = c, tx = c, tz = -s;   // n＝面に 直角、t＝面に そった 向き
      const uv = (x, z) => [tx * (x - q.x) + tz * (z - q.z), nx * (x - q.x) + nz * (z - q.z)];
      const r = {img: q.img, at: [+q.x.toFixed(1), +q.z.toFixed(1)], w: +q.w.toFixed(1), tried: 0, passed: 0, ex: []};
      for(let u = -q.w / 2 + .3; u <= q.w / 2 - .3; u += .2){
        if(OPEN[q.img] && Math.abs(u) < OPEN[q.img]) continue;
        for(const side of [1, -1]){
          // ふつうに 立てる 所（当たりの 中でない・公園の 中・池でない）を 面の 2.5m → 1m の 順で さがす
          let st = null; for(const d of [2.5, 2, 1.5, 1.2, 1]){ const x = q.x + tx * u + nx * side * d, z = q.z + tz * u + nz * side * d; if(x > bd.x0 && x < bd.x1 && z > bd.z0 && z < bd.z1 && !lake(x, z) && deep(x, z) < .001){ st = [x, z, d]; break; } }
          if(!st) continue;
          for(const step of [.087, .17, .26, .41]) for(const ang of [0, .35, -.35]){
            g.x = st[0]; g.z = st[1]; const ca = Math.cos(ang), sa = Math.sin(ang), dx = (-nx * side * ca + tx * sa) * step, dz = (-nz * side * ca + tz * sa) * step;
            r.tried++;
            for(let i = 0; i < Math.ceil((st[2] + 1.5) / step); i++){ g.move(dx, dz); const [u1, v1] = uv(g.x, g.z); if(Math.sign(v1) === -side && Math.abs(v1) > .05 && Math.abs(u1) < q.w / 2 - .25 && !(OPEN[q.img] && Math.abs(u1) < OPEN[q.img])){ r.passed++; if(r.ex.length < 3) r.ex.push({from: [+st[0].toFixed(2), +st[1].toFixed(2)], to: [+g.x.toFixed(2), +g.z.toFixed(2)], step, ang}); break; } }
          }
        }
      }
      res.push(r);
    }
    return res;
  }, [MINW, +(process.env.DFD || 0)]);
  const bad = out.filter((r) => r.passed);
  console.log(`向き固定の 絵の面 ${out.length}・試した 回数 ${out.reduce((a, r) => a + r.tried, 0)}・通りぬけた 面 ${bad.length}`);
  for(const r of bad.sort((a, b) => b.passed - a.passed)) console.log(` ${r.img} @${r.at} w=${r.w} 通りぬけ ${r.passed}/${r.tried} ${JSON.stringify(r.ex[0])}`);
  if(process.env.ALL) for(const r of out) console.log(r.img, r.at, r.w, r.tried, r.passed);
  if(errs.length) console.log('PAGEERR', errs.slice(0, 3).join(' | '));
  await b.close();
})();
