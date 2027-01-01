// node tools/autotest/calmfloat.js   浮いた ボタン（ホームへ・⚙・オフライン準備・5G）が、ふつうの設定と「動きを へらす」で 同じように 置かれ、ほかの物に 重ならないか
//  ENV: PORT, VPS=640x360,390x844,...  OUT=画像の出力先
const {chromium} = require('playwright');
const OUT = process.env.OUT || '';
const VPS = (process.env.VPS || '640x360,844x390,390x844,320x568,1280x720').split(',').map((s) => s.split('x').map(Number));
(async () => {
const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
const sum = {};
for(const [w, h] of VPS) for(const mode of ['normal', 'calm']){
  const touch = Math.min(w, h) < 500;
  const c = await b.newContext({viewport: {width: w, height: h}, hasTouch: touch, isMobile: touch});
  await c.addInitScript((s) => { try{ localStorage.setItem('are_settings', JSON.stringify(Object.assign({dv: 2, mlook: false}, s))); }catch(_e){} }, mode === 'calm' ? {calm: true} : {});
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); const g = window.__df.game; g.sv.entered = true; g.entry = null; if(g.ui.dlg){ g.ui.dlg = null; g.ui.el.dlg.classList.remove('on'); } g.ui.close(); });
  const states = [];
  for(const st of ['walk', 'ride']){
    if(st === 'ride') await p.evaluate(() => { const g = window.__df.game; g.sv.coins = 100000; g._noQueue = true; g.board(window.__df.att.find((q) => q.id === 'cosmo')); });
    await p.waitForTimeout(3200);
    // 2秒おきに 6回 位置を 見て、行ったり来たり（ちらつき）が ないかも 数える
    const seen = {}; for(let k = 0; k < 6; k++){ const now = await p.evaluate(() => ['areDock', 'areNetBadge', 'areGear', 'areOffFab'].map((i) => { const e = document.getElementById(i); if(!e) return null; const r = e.getBoundingClientRect(); return [i, r.width < 2 ? 'hidden' : Math.round(r.left) + ',' + Math.round(r.top)]; }).filter(Boolean)); now.forEach(([i, v]) => { (seen[i] = seen[i] || new Set()).add(v); }); await p.waitForTimeout(1100); }
    const moving = Object.entries(seen).filter(([, v]) => v.size > 1).map(([i, v]) => i + ':' + [...v].join('/'));
    const r = await p.evaluate(() => { const ids = ['areDock', 'areNetBadge', 'areGear', 'areOffFab'];
      const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if(r.width < 2 || s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; for(let n = e.parentElement; n; n = n.parentElement){ const t = getComputedStyle(n); if(t.display === 'none' || t.visibility === 'hidden' || +t.opacity === 0) return false; } return true; };
      const fl = ids.map((i) => document.getElementById(i)).filter((e) => e && vis(e));
      const others = [...document.querySelectorAll('button,a[href],[role="button"],.pill,.tb,#stick')].filter((e) => vis(e) && !fl.some((f) => f === e || f.contains(e)) && e.id !== 'areStudyLink');
      const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
      const ov = [], pos = {};
      fl.forEach((f, i) => { const a = f.getBoundingClientRect(); pos[f.id] = f.getAttribute('data-fl') + '@' + Math.round(a.left) + ',' + Math.round(a.top);
        others.forEach((o) => { if(hit(a, o.getBoundingClientRect())) ov.push(f.id + ' x ' + (o.id || o.className || o.textContent.trim().slice(0, 10))); });
        fl.slice(i + 1).forEach((o) => { if(hit(a, o.getBoundingClientRect())) ov.push(f.id + ' x ' + o.id); }); });
      return {pos, ov}; });
    if(OUT) await p.screenshot({path: OUT + '/fl_' + mode + '_' + w + 'x' + h + '_' + st + '.png'});
    sum[mode] = (sum[mode] || 0) + r.ov.length;
    sum[mode + '_move'] = (sum[mode + '_move'] || 0) + moving.length;
    states.push(st + ': ' + JSON.stringify(r.ov) + (moving.length ? ' うごく ' + JSON.stringify(moving) : '') + ' ' + JSON.stringify(r.pos));
  }
  console.log(w + 'x' + h, mode, states.join('  '), errs.length ? 'ERR ' + errs[0] : '');
  await c.close();
}
console.log('overlaps', JSON.stringify(sum));
await b.close();
})();
