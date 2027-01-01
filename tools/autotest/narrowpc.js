// node tools/autotest/narrowpc.js   パソコン（タッチなし）で ウィンドウを 細く・低くした とき、歩き中と 乗車中の ボタン・左上の札どうしが 重ならないか
//  ENV: PORT, VPS, ID（乗車中に 調べる 乗り物。複数は コンマ）, OUT=重なった 時の 画像
const {chromium} = require('playwright');
const VPS = (process.env.VPS || '400x700,500x500,640x360,760x480,1024x400').split(',').map((s) => s.split('x').map(Number));
const IDS = (process.env.ID || 'wheel,cosmo,cheese').split(',');
(async () => {
const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
let ng = 0;
for(const [w, h] of VPS){
  const p = await b.newPage({viewport: {width: w, height: h}}); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); const g = window.__df.game; g.sv.entered = true; g.entry = null; g.ui.close(); g.sv.coins = 100000; });
  const out = [];
  for(const st of ['walk', ...IDS]){
    if(st !== 'walk') await p.evaluate((id) => { const g = window.__df.game; if(g.ride) { const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 1, esc: 0, run: 0}; for(let i = 0; i < 200 && g.ride; i++){ g.update(.05, i % 20 ? {...inp, act2: 0} : inp); if(g.ui.dlg) g.ui.advance(); } } g.ui.close(); g._noQueue = true; g.board(window.__df.att.find((q) => q.id === id));
      const inp2 = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0}; for(let i = 0; i < 900; i++){ g.update(.05, inp2); if(g.ui.dlg) g.ui.advance(); } }, st);
    await p.waitForTimeout(3000);
    const r = await p.evaluate(() => {
      const vis = (e) => { const r = e.getBoundingClientRect(); if(r.width < 2 || r.height < 2) return false; for(let n = e; n && n !== document.documentElement; n = n.parentElement){ const s = getComputedStyle(n); if(s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .3) return false; } return r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight; };
      const els = [...document.querySelectorAll('button,a[href],[role="button"],.pill,.xh,.xpill,#rideName,#rideInfo,#engineTag')].filter((e) => vis(e) && e.id !== 'areStudyLink' && (e.textContent || '').trim());
      const nm = (e) => (e.id || (typeof e.className === 'string' && e.className) || e.tagName) + ':' + e.textContent.trim().slice(0, 8);
      const ov = [], out = [];
      els.forEach((a, i) => { const q = a.getBoundingClientRect(); if(q.left < -2 || q.right > innerWidth + 2 || q.top < -2 || q.bottom > innerHeight + 2) out.push(nm(a)); els.slice(i + 1).forEach((b) => { if(a.contains(b) || b.contains(a)) return; const t = b.getBoundingClientRect(); const x = Math.min(q.right, t.right) - Math.max(q.left, t.left), y = Math.min(q.bottom, t.bottom) - Math.max(q.top, t.top); if(x > 4 && y > 4) ov.push(nm(a) + ' × ' + nm(b) + ' ' + Math.round(x) + 'x' + Math.round(y)); }); });
      return {ov, out, mode: window.__df.game.mode}; });
    if(r.ov.length || r.out.length){ ng++; out.push(st + '(' + r.mode + ') 重なり ' + JSON.stringify(r.ov.slice(0, 5)) + (r.out.length ? ' はみ出し ' + JSON.stringify(r.out.slice(0, 5)) : '')); if(process.env.OUT) await p.screenshot({path: process.env.OUT + '/np_' + st + '_' + w + 'x' + h + '.png'}); }
    else out.push(st + '(' + r.mode + ') OK');
  }
  console.log(w + 'x' + h, out.join('\n      '), errs.length ? 'ERR ' + errs[0] : '');
  await p.close();
}
console.log('NG', ng);
await b.close();
})();
