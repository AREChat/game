// node tools/autotest/flashscan.js [id,id,…] : 乗車中に、目の すぐ そばに 出た 光（glow）で 画面全体が 一瞬 光る ところを 調べる
//   0.1秒ごとに 描き、明るさが 急に 上がった コマは 光（glow・星）を 消した コマと くらべて、光が 原因の ものを 出す
//   （darkscan は 0.25秒ごと・差45以上なので 短い 光を 見のがす）
//   ENV: PORT（8098）OUT（画像の 出力先 /tmp/flashscan）JUMP（明るさの 差 28）SEED（場面の 順を 決める 乱数）
const {chromium} = require('playwright'); const fs = require('fs');
const IDS = (process.argv[2] || 'wheel,sky,drop,randcoaster,mine,ghost,splash,safari,yarisugi,ship,cosmo,worldjet,sweets,aurora,loop,cheese').split(',');
const OUT = process.env.OUT || '/tmp/flashscan', PORT = process.env.PORT || 8098, JUMP = +(process.env.JUMP || 28), SEED = +(process.env.SEED || 12345);
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  for(const id of IDS){
    const p = await (await b.newContext({viewport: {width: 240, height: 135}, serviceWorkers: 'block'})).newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    await p.addInitScript((sd) => { let s = sd; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }, SEED);
    await p.addInitScript(() => { window.__raf = window.requestAnimationFrame.bind(window); window.__hold = false; window.requestAnimationFrame = (cb) => window.__raf((ts) => { if(window.__hold){ window.requestAnimationFrame(cb); return; } cb(ts); }); });
    try{
      await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(1500);
      await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {}); await p.waitForTimeout(600);
      await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); window.__hold = true; });
      await p.evaluate(([ATT, SEED, JUMP]) => {
        const g = window.__df.game, ui = window.__df.ui, B = window.__df.B; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; g.setAuto(false);
        const a = window.__df.att.find((q) => q.id === ATT); { const s0 = a.stand || a.board; if(s0){ g.x = s0.x; g.z = s0.z; } }
        g._noQueue = true; g._qDone = true; g._stnSkip = a.id; for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); { let s = SEED; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; } g.board(a);
        const c2 = document.createElement('canvas'); c2.width = 32; c2.height = 18; const x = c2.getContext('2d', {willReadFrequently: true});
        const frame = (dyn) => { window.__df.syncStage(); const sg = g.stageName(); if(window.__dfYarVis) window.__dfYarVis(B, sg); if(sg === 'cheese' && window.__dfRoomVis){ const rv = g.ride && g.ride.V; window.__dfRoomVis(B, rv && rv.k != null ? rv.k : -1); }
          for(const k of ['mine', 'sky']) try{ B.setHidden('rail_' + k, g.ride.a.id !== k); }catch(_e){}
          B.frame(g.camera(), g.env(), dyn, g.t); x.drawImage(document.getElementById('view'), 0, 0, 32, 18);
          const d = x.getImageData(0, 0, 32, 18).data; let s = 0, m = 0; for(let j = 3; j < 16; j++) for(let i = 4; i < 28; i++){ const q = (j * 32 + i) * 4; s += d[q] * .299 + d[q + 1] * .587 + d[q + 2] * .114; m++; }
          return Math.round(s / m); };
        const t0 = g.t; let n = 0, prevL = null, last = -9; const hits = [], shots = [];
        const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0};
        window.__fs = (ms) => { const end = performance.now() + ms;
          while(g.mode === 'ride' && performance.now() < end){
            for(let k = 0; k < 2 && g.mode === 'ride'; k++){ inp.act = (n++ % 40 === 0) ? 1 : 0; g.update(.05, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close(); }
            if(g.mode !== 'ride') break;
            const cam = g.camera(), dyn = g.dyn(g.t), t = +(g.t - t0).toFixed(2), full = frame(dyn);
            if(prevL !== null && full - prevL >= JUMP){
              const bare = frame(dyn.filter((d) => !d.s));
              if(full - bare >= JUMP - 3 && t - last > .5){ last = t; const top = dyn.filter((d) => d.s && d.w).map((d) => ({w: +d.w.toFixed(1), a: +(d.a === undefined ? 1 : d.a).toFixed(2), r: +Math.hypot(d.x - cam.eye[0], d.y - cam.eye[1], d.z - cam.eye[2]).toFixed(1), c: (d.c || []).map((v) => +v.toFixed(2))})).sort((p, q) => q.a * Math.min(1, q.w / q.r) - p.a * Math.min(1, p.w / p.r))[0];
                hits.push({t, before: prevL, after: full, noGlow: bare, zone: g.ride.zone ? g.ride.zone.id : (g.ride.ph || ''), top}); if(shots.length < 4){ frame(dyn); shots.push([t, document.getElementById('view').toDataURL('image/jpeg', .7)]); } }
            }
            prevL = full;
          }
          return {more: g.mode === 'ride', T: +(g.t - t0).toFixed(1), hits, shots: shots.splice(0)};
        };
      }, [id, SEED, JUMP]);
      let r = {more: true}, guard = 0; const shots = []; while(r.more && guard++ < 400){ r = await p.evaluate(() => window.__fs(15000)); shots.push(...r.shots); if(r.T > 1500) break; }
      console.log(`== ${id}: ${r.T}s  光の 急な 明るさ ${r.hits.length}`);
      for(const h of r.hits.slice(0, 20)) console.log('   ' + JSON.stringify(h));
      shots.slice(0, 4).forEach(([t, u]) => fs.writeFileSync(`${OUT}/${id}_${t}.jpg`, Buffer.from(u.split(',')[1], 'base64')));
    }catch(e){ console.log('== ' + id + ': ERROR ' + String(e).slice(0, 300)); }
    if(errs.length) console.log('   PAGEERR', errs.slice(0, 3).join(' | '));
    await p.context().close();
  }
  await b.close();
})();
