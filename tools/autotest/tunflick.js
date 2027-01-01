// node tools/autotest/tunflick.js [id,id,…] : 乗りはじめと 乗り終わりの「つなぎトンネル」の 間を 0.05秒ごとに 描き、
//   ちかちか（明るさが 短い 間に 上下を くりかえす）と、自分の 乗り物が 目の 位置を 通る ところを 調べる
//   ENV: PORT（8098）OUT（画像の 出力先 /tmp/tunflick）AMP（1回の 変化の 大きさ 10）
const {chromium} = require('playwright'); const fs = require('fs');
const IDS = (process.argv[2] || 'sky,mine,splash,safari,yarisugi,ghost,worldjet,sweets,aurora,loop,cosmo').split(',');
const OUT = process.env.OUT || '/tmp/tunflick', PORT = process.env.PORT || 8098, AMP = +(process.env.AMP || 10);
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  for(const id of IDS){
    const p = await (await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'})).newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    await p.addInitScript(() => { window.__raf = window.requestAnimationFrame.bind(window); window.__hold = false; window.requestAnimationFrame = (cb) => window.__raf((ts) => { if(window.__hold){ window.requestAnimationFrame(cb); return; } cb(ts); }); });
    try{
      await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(1500);
      await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {}); await p.waitForTimeout(600);
      await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); window.__hold = true; });
      await p.evaluate((ATT) => {
        const g = window.__df.game, ui = window.__df.ui, B = window.__df.B; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; g.setAuto(false);
        const a = window.__df.att.find((q) => q.id === ATT); { const s0 = a.stand || a.board; if(s0){ g.x = s0.x; g.z = s0.z; } }
        g._noQueue = true; g._qDone = true; g._stnSkip = a.id; for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); g.board(a);
        g.tb = {k: 'out', t0: g.t};   // のりばから 乗った ときと 同じ（df-x-station.js の finish）
        const c2 = document.createElement('canvas'); c2.width = 32; c2.height = 18; const x = c2.getContext('2d', {willReadFrequently: true});
        const draw = () => { window.__df.syncStage(); const sg = g.stageName(); if(window.__dfYarVis) window.__dfYarVis(B, sg); if(sg === 'cheese' && window.__dfRoomVis){ const rv = g.ride && g.ride.V; window.__dfRoomVis(B, rv && rv.k != null ? rv.k : -1); }
          for(const k of ['mine', 'sky']) try{ B.setHidden('rail_' + k, g.ride.a.id !== k); }catch(_e){}
          B.frame(g.camera(), g.env(), g.dyn(g.t), g.t); x.drawImage(document.getElementById('view'), 0, 0, 32, 18);
          const d = x.getImageData(0, 0, 32, 18).data; let s = 0, m = 0; for(let j = 2; j < 17; j++) for(let i = 2; i < 30; i++){ const q = (j * 32 + i) * 4; s += d[q] * .299 + d[q + 1] * .587 + d[q + 2] * .114; m++; } return Math.round(s / m); };
        const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0}; let n = 0; const t0 = g.t, seq = []; let cur = null;
        window.__tf = (ms) => { const end = performance.now() + ms;
          while(g.mode === 'ride' && performance.now() < end){
            inp.act = (!g.tb && n++ % 40 === 0) ? 1 : 0; g.update(.05, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close();
            if(g.mode !== 'ride') break;
            if(g.tb){ const k = g.tb.k, L = draw(); if(!cur || cur.k !== k || g.t - cur.t1 > .2){ cur = {k, t0: +(g.t - t0).toFixed(2), t1: g.t, L: [], shots: []}; seq.push(cur); } cur.t1 = g.t; cur.L.push(L); cur.shots.push(document.getElementById('view').toDataURL('image/jpeg', .6)); }
          }
          return {more: g.mode === 'ride', T: +(g.t - t0).toFixed(1)};
        };
        window.__res = () => seq;
      }, id);
      let r = {more: true}, guard = 0; while(r.more && guard++ < 400){ r = await p.evaluate(() => window.__tf(15000)); if(r.T > 1500) break; }
      const seq = await p.evaluate(() => window.__res());
      const out = [];
      for(const c of seq){
        // 8コマ（0.4秒）の 中で AMP より 大きい 上下の 入れかわりを 数える
        let worst = 0, at = 0;
        for(let i = 0; i + 1 < c.L.length; i++){ let flips = 0, dir = 0; for(let j = i + 1; j < Math.min(c.L.length, i + 9); j++){ const dv = c.L[j] - c.L[j - 1]; if(Math.abs(dv) < AMP) continue; const s = Math.sign(dv); if(dir && s !== dir) flips++; dir = s; } if(flips > worst){ worst = flips; at = i; } }
        out.push(`${c.k} @${c.t0}s ${c.L.length}コマ 上下の入れかわり ${worst} 明るさ ${Math.min(...c.L)}..${Math.max(...c.L)}`);
        if(worst >= 2 || process.env.ALL){ const st = Math.max(0, process.env.ALL ? 0 : at - 1); const stepShot = process.env.ALL ? 3 : 1; for(let j = st, n = 0; j < c.shots.length && n < 8; j += stepShot, n++) fs.writeFileSync(`${OUT}/${id}_${c.k}_${String(j).padStart(3, '0')}.jpg`, Buffer.from(c.shots[j].split(',')[1], 'base64')); }
      }
      console.log(`== ${id}: ${r.T}s  ` + (out.join(' / ') || 'トンネルなし'));
    }catch(e){ console.log('== ' + id + ': ERROR ' + String(e).slice(0, 300)); }
    if(errs.length) console.log('   PAGEERR', errs.slice(0, 3).join(' | '));
    await p.context().close();
  }
  await b.close();
})();
