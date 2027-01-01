// node tools/autotest/gearall.js   ⚙の まどの 切りかえ（文字・動き・音・色・省エネ・ふるえ・見渡し・ひづけ ほか）を、歩き中と 乗車中に ぜんぶ 2回ずつ おす。
//  エラー・固まり・まどが 画面の 外・「とじる」で 閉じられない、を 調べる。ENV: PORT, VPS, IDS
const {chromium} = require('playwright');
const VPS = (process.env.VPS || '568x320,390x844,1280x720').split(',').map((s) => s.split('x').map(Number));
const IDS = (process.env.IDS || 'cosmo,aigaku').split(',');
(async () => {
const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
let ng = 0;
for(const [w, h] of VPS){
  const p = await b.newPage({viewport: {width: w, height: h}}); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); const g = window.__df.game; g.sv.entered = true; g.entry = null; g.ui.close(); g.sv.coins = 100000; });
  const res = [];
  for(const st of ['walk', ...IDS]){
    if(st !== 'walk') await p.evaluate((id) => { const g = window.__df.game; g.ui.close(); g._noQueue = true; if(g.ride) return; g.board(window.__df.att.find((q) => q.id === id)); const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0}; for(let i = 0; i < 700; i++){ g.update(.05, inp); if(g.ui.dlg) g.ui.advance(); } }, st);
    const opened = await p.evaluate(async () => { const gear = document.getElementById('areGear'); if(!gear) return 'no gear'; gear.click(); await new Promise((r) => setTimeout(r, 200)); const q = document.getElementById('arePanel'); if(!q || !q.offsetWidth) return 'no panel'; const r = q.getBoundingClientRect(); return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 ? 'ok' : 'out ' + [r.left, r.top, r.right, r.bottom].map(Math.round); });
    const n = await p.evaluate(async () => { let n = 0; const keys = [...document.querySelectorAll('#arePanel button[data-k]')].map((b) => b.dataset.k).filter((k) => !/exp|imp|clr|copy|issue|fs|off|reload|x$|close/i.test(k));
      for(const k of keys){ const times = k === 'dfd' ? 8 : k === 'hc' ? 3 : 2; for(let i = 0; i < times; i++){ const btn = document.querySelector('#arePanel button[data-k="' + k + '"]'); if(!btn) break; btn.click(); n++; await new Promise((r) => setTimeout(r, 120)); const g = window.__df.game, inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0}; for(let j = 0; j < 5; j++) g.update(.05, inp); } }
      return {n, keys: keys.join(' ')}; });
    // とじる
    const closed = await p.evaluate(async () => { const x = [...document.querySelectorAll('#arePanel button')].find((b) => /とじる/.test(b.textContent)); if(!x) return 'no close'; x.scrollIntoView({block: 'nearest'}); x.click(); await new Promise((r) => setTimeout(r, 150)); const q = document.getElementById('arePanel'); return q && q.offsetWidth ? 'still open' : 'ok'; });
    await p.waitForTimeout(600);
    const alive = await p.evaluate(async () => { const g = window.__df.game, t = g.t; await new Promise((r) => setTimeout(r, 900)); return g.t > t; });
    const bad = opened !== 'ok' || closed !== 'ok' || !alive || errs.length;
    if(bad) ng++;
    res.push(st + ' まど=' + opened + ' おした=' + n.n + ' とじる=' + closed + ' 動いている=' + alive + (st === 'walk' ? ' [' + n.keys + ']' : ''));
  }
  console.log(w + 'x' + h, res.join(' / '), errs.length ? 'ERR ' + JSON.stringify(errs.slice(0, 3)) : '');
  await p.close();
}
console.log('NG', ng);
await b.close();
})();
