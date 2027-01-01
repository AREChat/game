// node tools/autotest/nostore.js : 保存できない 端末（①書きこむと いっぱいの エラー ②保存場所 そのものが 禁止）で、始まって 歩けて、乗り物に のって 降りられるか。ENV: PORT（8098）
const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']}); let ng = 0;
  for(const [name, init] of [['保存がいっぱい', () => { Storage.prototype.setItem = function(){ throw new DOMException('full', 'QuotaExceededError'); }; }], ['保存が禁止', () => { for(const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, {configurable: true, get(){ throw new DOMException('denied', 'SecurityError'); }}); }]]){
    const p = await b.newPage({viewport: {width: 640, height: 360}}); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 220)));
    await p.addInitScript(init);
    await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html');
    const ok = await p.waitForFunction(() => { const s = document.getElementById('startBtn'); return s && s.style.display === 'inline-block' && s.onclick; }, null, {timeout: 90000}).then(() => true, () => false);
    if(!ok){ ng++; console.log(name, 'NG 始まらない', await p.evaluate(() => (document.getElementById('loadMsg') || {}).textContent), errs.slice(0, 4).join(' | ')); await p.close(); continue; }
    await p.waitForTimeout(1500);
    await p.evaluate(() => { const t = document.querySelector('#areTips .ok'); if(t) t.click(); document.getElementById('startBtn').click(); }); const st = await p.waitForFunction(() => window.__dfStarted, null, {timeout: 30000}).then(() => true, () => false);
    await p.waitForTimeout(800);
    const r = await p.evaluate(() => { const g = window.__df.game, ui = window.__df.ui; const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0}; g.entry = null; g.sv.entered = true; for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); if(ui.modal) ui.close();
      const a = window.__df.att.find((q) => q.id === 'mine'); const s = g.standOf(a); g.x = s[0]; g.z = s[1]; g.setAuto(true); g.auto.tgt = null; g.auto.wait = 99999; g.board(a); let n = 0, seen = false;
      while(n++ < 40000){ g.update(.05, inp); if(ui.dlg) ui.advance(); if(g.mode === 'ride') seen = true; if(seen && g.mode === 'walk' && !g.ride) break; } g.save(); ui.hud(g); return {mode: g.mode, seen, stamps: g.count(), coins: g.sv.coins}; }).catch((e) => ({err: String(e).slice(0, 300)}));
    const good = st && r.mode === 'walk' && r.seen && errs.length === 0; if(!good) ng++;
    console.log(name, good ? 'OK' : 'NG', 'started=' + st, JSON.stringify(r), 'ERR', errs.length, errs.slice(0, 4).join(' | '));
    await p.close();
  }
  console.log('NG', ng); await b.close();
})();
