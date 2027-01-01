// node tools/autotest/wide.js [id…] : 横に とても 長い 画面（32:9 など）で、のりものの いくつかの 時刻を 画面ごと 撮る。
//   絵や まくが 画面の はしまで とどかない・表示が 外へ 出る、などを 目で 見る ための 道具。ENV: PORT VW VH TS OUT
const {chromium} = require('playwright'); const fs = require('fs');
const IDS = process.argv.slice(2).length ? process.argv.slice(2) : 'wheel,sky,drop,mine,ghost,splash,safari,yarisugi,aigaku,ship,cosmo,worldjet,sweets,aurora,loop,cheese,meiji,kiki,shoku,devil'.split(',');
const VW = +(process.env.VW || 1280), VH = +(process.env.VH || 360), OUT = process.env.OUT || '/tmp/wide', TS = (process.env.TS || '8,60,150').split(',').map(Number);
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  for(const id of IDS){
    const p = await b.newPage({viewport: {width: VW, height: VH}}); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html');
    await p.waitForFunction(() => { const s = document.getElementById('startBtn'); return s && s.style.display === 'inline-block' && s.onclick; }, null, {timeout: 90000}); await p.waitForTimeout(1500);
    await p.evaluate(() => { const t = document.querySelector('#areTips .ok'); if(t) t.click(); document.getElementById('startBtn').click(); }); await p.waitForFunction(() => window.__dfStarted, null, {timeout: 30000}); await p.waitForTimeout(800);
    await p.evaluate((id) => { const g = window.__df.game, ui = window.__df.ui; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; g.setAuto(false); for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); const a = window.__df.att.find((q) => q.id === id); const st = g.standOf(a); g.x = st[0]; g.z = st[1]; g.yaw = g.entranceYaw(a); g._noQueue = true; g._stnSkip = a.id; g.board(a); window.__t0 = null; }, id);
    for(const T of TS){
      const r = await p.evaluate((T) => { const g = window.__df.game, ui = window.__df.ui; const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0}; let n = 0;
        while(n++ < 60000){ g.update(.05, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close(); if(g.mode !== 'walk' && g.ride){ if(window.__t0 === null) window.__t0 = g.t; if(g.t - window.__t0 >= T) break; } else if(window.__t0 !== null && g.mode === 'walk') return {end: true}; }
        ui.hud(g); window.__df.syncStage(); window.__df.B.frame(g.camera(), g.env(), g.dyn(g.t), g.t); return {mode: g.mode}; }, T);
      if(r.end) break;
      await p.waitForTimeout(250);
      await p.screenshot({path: `${OUT}/${id}_${T}.png`});
    }
    if(errs.length) console.log(id, 'ERR', errs.slice(0, 2).join(' | '));
    console.log(id, 'ok'); await p.close();
  }
  await b.close();
})();
