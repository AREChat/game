// node tools/autotest/modalkeys.js   まど（メニュー・瞬間移動・まち時間ひょう・お店）を 矢印キー（A D W S）で えらんで いく とき、
//  えらんだ ボタンが ほかの物（下の「とじる」の帯など）に かくれないか。ENV: PORT, VPS
const {chromium} = require('playwright');
const VPS = (process.env.VPS || '568x320,844x390,320x568').split(',').map((s) => s.split('x').map(Number));
(async () => {
const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
let ng = 0, n = 0;
for(const [w, h] of VPS){
  const p = await b.newPage({viewport: {width: w, height: h}}); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.querySelector('.ok') ? t.querySelector('.ok').click() : t.remove(); const g = window.__df.game; g.sv.entered = true; g.entry = null; if(g.ui.dlg){ g.ui.dlg = null; g.ui.el.dlg.classList.remove('on'); } g.ui.close(); });
  for(const name of ['menu', 'teleport', 'waits', 'shop']){
    await p.evaluate(async (name) => { const g = window.__df.game, ui = g.ui; ui.close();
      if(name === 'menu') ui.menu(g, new Proxy({}, {get: () => () => 'クラシック'})); else if(name === 'teleport') ui.showTeleport(g, () => {}); else if(name === 'waits') ui.showWaits(g);
      else { const m = await import('./js/df-x-shops.js'), u = await import('./js/df-shop-ui.js'); g.sv.coins = 100000; u.openShop(g, m.SHOPS[0]); for(let i = 0; i < 20 && ui.dlg; i++) ui.advance(); } }, name);
    await p.waitForTimeout(300);
    const hidden = new Set(); let seen = new Set();
    for(const key of ['s', 's', 's', 's', 's', 's', 's', 's', 's', 's', 's', 's', 'd', 's', 'd', 's', 'd', 's', 'w', 'w', 'w', 'a', 'w', 'w']){
      await p.keyboard.down(key); await p.waitForTimeout(90); await p.keyboard.up(key); await p.waitForTimeout(120);
      const r = await p.evaluate(() => { const c = document.querySelector('#modal button.padsel'); if(!c) return null; const q = c.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; const t = document.elementFromPoint(x, y); return {k: c.textContent.trim().slice(0, 14), ok: !!t && (t === c || c.contains(t))}; });
      if(!r) continue; seen.add(r.k); if(!r.ok) hidden.add(r.k);
    }
    n += seen.size; ng += hidden.size;
    console.log(w + 'x' + h, name, 'えらんだ', seen.size, 'かくれた', hidden.size ? JSON.stringify([...hidden]) : 0, errs.length ? 'ERR ' + errs[0] : '');
  }
  await p.close();
}
console.log('NG', ng, '/', n);
await b.close();
})();
