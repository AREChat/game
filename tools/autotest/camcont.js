// node tools/autotest/camcont.js [id,id,…]  乗車中の 視点の つながりを 調べる（2026-12-30）：位置・向き・上下・傾き・画角が 1コマ（0.05秒）で 急に 変わる所を 出す。
//  まわりの 20コマより ずっと 大きい 変化だけを 出す。E ボタンは 押さない（押すと 早送りに なり、にせの とびが 出る）。
//  PORT（ふだん 8098）、DUMP=フォルダ で 一覧を JSON に のこす。 FULL=1 で 待ち列→プレーショー→のりば→乗車→降車→出口 まで 全部（歩きの 向きかえも 出る）。 意図した 演出（ぶつかった 衝撃・突風・ワープ・ぐるっと 1回転）も 出るので、画面で 確かめてから 直す。
const {chromium} = require('playwright'); const fs = require('fs');
const PORT = process.env.PORT || 8098, DUMP = process.env.DUMP || '', FULL = !!process.env.FULL;
const IDS = (process.argv[2] || 'wheel,sky,drop,mine,ghost,splash,safari,yarisugi,aigaku,ship,cosmo,worldjet,sweets,aurora,loop,cheese,meiji,kiki,shoku,devil').split(',');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  for(const id of IDS){
    const p = await (await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'})).newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    await p.addInitScript(() => { let s = 4242; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; });
    await p.addInitScript(() => { window.__raf = window.requestAnimationFrame.bind(window); window.__hold = false; window.requestAnimationFrame = (cb) => window.__raf((ts) => { if(window.__hold){ window.requestAnimationFrame(cb); return; } cb(ts); }); });
    await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(1200);
    await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {}); await p.waitForTimeout(600);
    const r = await p.evaluate(([id, FULL]) => {
      window.__hold = true; const g = window.__df.game, ui = window.__df.ui; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; g.setAuto(false);
      let dis = []; const od = ui.dissolve.bind(ui); let T = 0; ui.dissolve = (ms) => { dis.push(T); return od(ms); };
      const a = window.__df.att.find((q) => q.id === id); if(FULL){ g.setAuto(true); g.auto.tgt = null; g.auto.wait = 99999; g._noQueue = false; g._wk = null; } else { g._noQueue = true; g._qDone = true; g._stnSkip = id; } for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); g.board(a);
      const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0}; const S = []; const t0 = g.t; let n = 0;
      let ridden = false, still = 0; while((FULL ? still < 4 : g.mode === 'ride') && g.t - t0 < 2400){ n++; g.update(.05, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close(); if(FULL){ if(g.mode === 'ride') ridden = true; if(g.mode === 'walk' && ridden && !g.ride) still++; else still = 0; } else if(g.mode !== 'ride') break; T = g.t - t0; const c = g.camera(); const R = g.ride; S.push([+T.toFixed(2), c.eye[0], c.eye[1], c.eye[2], c.yaw, c.pitch || 0, c.roll || 0, c.fov || 0, ((R && R.a && FULL ? R.a.id + ':' : '') + ((R && R.zone && R.zone.id) || (R && R.V && R.V.k != null ? 'r' + R.V.k : '') || (R && R.ph) || '')) || g.mode]); }
      const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
      const d = [[0, 0, 0, 0, 0]]; for(let i = 1; i < S.length; i++){ const q = S[i], o = S[i - 1]; d.push([Math.hypot(q[1] - o[1], q[2] - o[2], q[3] - o[3]), Math.abs(wrap(q[4] - o[4])), Math.abs(wrap(q[5] - o[5])), Math.abs(wrap(q[6] - o[6])), Math.abs(q[7] - o[7])]); }
      const names = ['位置m', '向きrad', '上下rad', '傾きrad', '画角°'], floor = [.3, .09, .07, .07, 3.5]; const out = [];
      for(let c = 0; c < 5; c++){ for(let i = 12; i < d.length - 12; i++){ const v = d[i][c]; if(v < floor[c] || (c === 0 && v > 2.2)) continue; const nb = []; for(let k = i - 10; k <= i + 10; k++) if(k !== i) nb.push(d[k][c]); nb.sort((x, y) => x - y); if(v > 2.5 * nb[17] + floor[c] * .6){ const near = dis.some((t) => Math.abs(t - S[i][0]) < .15); if(!near) out.push({k: names[c], t: S[i][0], v: +v.toFixed(2), nb: +nb[10].toFixed(3), z: S[i - 1][8] + '>' + S[i][8]}); } } }
      return {T: S.length ? S[S.length - 1][0] : 0, out, S: null};
    }, [id, FULL]);
    const by = {}; for(const o of r.out){ (by[o.k] = by[o.k] || []).push(o); }
    console.log(`== ${id}: T=${r.T} 急な変化 ${r.out.length}件 ${errs.join('|')}`);
    for(const [k, v] of Object.entries(by)){ console.log(`   ${k} ${v.length}件: ` + v.slice(0, 14).map((o) => `${o.t}s ${o.v}(ふだん${o.nb}) ${o.z}`).join(' / ')); }
    if(DUMP) fs.writeFileSync(`${DUMP}/${id}.json`, JSON.stringify(r.out));
    await p.context().close();
  }
  await b.close();
})();
