// node tools/autotest/mousestick.js : タッチ画面つきの パソコン（タッチ端末あつかい＋マウス）で、画面の ボタンを マウスで おしたまま 外へ ずらして はなしても、おしっぱなしに ならないか。
//   「はしる」は 前進の 速さで くらべる。右クリックで おしても ボタンが はたらいたままに ならないかも 見る。ENV: PORT（8098）
const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const cx = await b.newContext({viewport: {width: 844, height: 390}, hasTouch: true});
  const p = await cx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window); let hold = false, q = [];
    window.requestAnimationFrame = (cb) => hold ? (q.push(cb), q.length) : raf((ts) => { if(hold) q.push(cb); else cb(ts); });
    window.__hold = () => { hold = true; };
    window.__step = (hz, n) => { let now = window.__now || performance.now(); for(let i = 0; i < n; i++){ now += 1000 / hz; const c = q; q = []; for(const f of c) f(now); } window.__now = now; };
  });
  await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html');
  await p.waitForFunction(() => { const s = document.getElementById('startBtn'); return s && s.style.display === 'inline-block' && s.onclick; }, null, {timeout: 90000}); await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = document.querySelector('#areTips .ok'); if(t) t.click(); document.getElementById('startBtn').click(); }); await p.waitForFunction(() => window.__dfStarted, null, {timeout: 30000}); await p.waitForTimeout(500);
  await p.evaluate(() => { const g = window.__df.game, ui = window.__df.ui; g.entry = null; g.sv.entered = true; for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); if(ui.modal) ui.close(); window.__hold(); });
  await p.waitForTimeout(300);
  const walk = async () => { await p.evaluate(() => { const g = window.__df.game; g.x = 0; g.z = 24; g.yaw = Math.PI; window.__step(60, 3); }); await p.keyboard.down('KeyW'); const d = await p.evaluate(() => { const g = window.__df.game; window.__step(60, 2); const x0 = g.x, z0 = g.z; window.__step(60, 30); return +Math.hypot(g.x - x0, g.z - z0).toFixed(2); }); await p.keyboard.up('KeyW'); return d; };
  const box = await p.evaluate(() => { const e = document.getElementById('bRun'), r = e.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2, shown: getComputedStyle(e).display}; });
  const base = await walk(); let ng = 0; const chk = (name, v) => { const ok = Math.abs(v - base) < base * .15; if(!ok) ng++; console.log(name, ok ? 'OK' : 'NG', v, '(ふつう ' + base + ')'); };
  console.log('はしるボタン', JSON.stringify(box));
  await p.mouse.move(box.x, box.y); await p.mouse.down(); const held = await walk(); console.log('おしている間', held, held > base * 1.3 ? '（走る）' : '（走らない？）');
  await p.mouse.move(box.x - 300, box.y - 150); await p.mouse.up(); await p.evaluate(() => window.__step(60, 3)); chk('外へ ずらして はなした あと', await walk());
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.mouse.up(); chk('ふつうに 押して はなした あと', await walk());
  console.log('ERR', errs.length, errs.slice(0, 3).join(' | ')); console.log('NG', ng);
  await b.close();
})();
