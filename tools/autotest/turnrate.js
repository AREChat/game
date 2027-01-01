// node tools/autotest/turnrate.js : 画面の 更新の 速さ（30・60・144回/秒）を まねして、方向キー・右スティックで 向きが 1秒に どれだけ 回るかを くらべる。歩く速さも くらべる。
//   ゲームの 本物の ループ（requestAnimationFrame）を 手で 1コマずつ 進める。回る 速さが 速さごとに ちがえば NG。ENV: PORT（8098）
const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const p = await b.newPage({viewport: {width: 240, height: 136}}); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window); let hold = false, q = [];
    window.requestAnimationFrame = (cb) => hold ? (q.push(cb), q.length) : raf((ts) => { if(hold) q.push(cb); else cb(ts); });
    window.__hold = () => { hold = true; };
    window.__step = (hz, n) => { let now = window.__now || performance.now(); for(let i = 0; i < n; i++){ now += 1000 / hz; const c = q; q = []; for(const f of c) f(now); } window.__now = now; };
    const pad = {connected: true, index: 0, id: 'fake', mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({length: 17}, () => ({pressed: false, value: 0}))};
    window.__pad = pad; Object.defineProperty(navigator, 'getGamepads', {value: () => [pad], configurable: true});
  });
  await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForFunction(() => { const b = document.getElementById('startBtn'); return b && b.style.display === 'inline-block' && b.onclick; }, null, {timeout: 90000}); await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = document.querySelector('#areTips .ok'); if(t) t.click(); document.getElementById('startBtn').click(); }); await p.waitForFunction(() => window.__dfStarted, null, {timeout: 30000}); await p.waitForTimeout(500);
  await p.evaluate(() => { const t = document.querySelector('#areTips .ok'); if(t) t.click(); const g = window.__df.game, ui = window.__df.ui; g.entry = null; g.sv.entered = true; for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); if(ui.modal) ui.close(); window.__hold(); });
  await p.waitForTimeout(300);
  const res = {}; let ng = 0;
  for(const hz of [30, 60, 144]){
    const out = {};
    for(const [name, key] of [['→キー', 'ArrowRight'], ['右スティック', null], ['W前進', 'KeyW']]){
      await p.evaluate((hz) => { const g = window.__df.game; g.x = 0; g.z = 24; g.yaw = Math.PI; g.pitch = 0; window.__step(hz, 3); }, hz);
      if(key) await p.keyboard.down(key); else await p.evaluate(() => { window.__pad.axes[2] = 1; });
      const v = await p.evaluate((hz) => { const g = window.__df.game; window.__step(hz, 2); const y0 = g.yaw, x0 = g.x, z0 = g.z; window.__step(hz, hz); return {turn: Math.abs(g.yaw - y0), walk: Math.hypot(g.x - x0, g.z - z0)}; }, hz);
      if(key) await p.keyboard.up(key); else await p.evaluate(() => { window.__pad.axes[2] = 0; });
      out[name] = name === 'W前進' ? +v.walk.toFixed(2) : +v.turn.toFixed(2);
    }
    res[hz] = out; console.log(hz + '回/秒', JSON.stringify(out));
  }
  for(const n of ['→キー', '右スティック', 'W前進']){ const a = [30, 60, 144].map((h) => res[h][n]); const ok = Math.max(...a) - Math.min(...a) <= Math.max(...a) * .06; if(!ok) ng++; console.log(n, ok ? 'OK' : 'NG', a.join(' / ')); }
  console.log('ERR', errs.length, errs.slice(0, 3).join(' | ')); console.log('NG', ng);
  await b.close();
})();
