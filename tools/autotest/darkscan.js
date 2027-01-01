// node tools/autotest/darkscan.js [id,id,...] : 乗車中（プレーショー〜おりるまで）の 画面の 明るさを 0.25秒ごとに はかり、
//   まっくら・まっ白・きゅうな 明暗の 変化を 洗い出す。あわせて 全画面の DOM の かさね（こい もの）も しらべる。
//   ENV: PORT（8098）OUT（画像の 出力先 /tmp/darkscan）STEP（はかる 間かく 秒 0.25）MAX（上限 秒 1800）
//        QUEUE=1：待ち列の おわり（プレーショー・とびら・つうろ）から のりばを 通って 乗りこむ ところまで はかる
//        SEED：部屋・場面の 順を 決める 乱数（指定すると 同じ 流れを くりかえせる）。場面の 名前（コスモ）も 出す
// 2026-12-23：darkcheck.js は ui.fade/dissolve しか 見ないので、かごの 中が まっくら などの「絵そのものの 暗さ」を 見逃していた。
const {chromium} = require('playwright'); const fs = require('fs');
const IDS = (process.argv[2] || 'wheel,sky,drop,randcoaster,parade,mine,ghost,splash,safari,yarisugi,aigaku,ship,cosmo,worldjet,sweets,aurora,loop,cheese').split(',');
const OUT = process.env.OUT || '/tmp/darkscan', STEP = +(process.env.STEP || .25), PORT = process.env.PORT || 8098;
const DARK = 14, WHITE = 232, JUMP = 45, MAX = +(process.env.MAX || 1800);   // MAX：1本あたり はかる 乗車時間の 上限（秒）。AI学園は 約20分
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  for(const id of IDS){
    const p = await (await b.newContext({viewport: {width: 320, height: 180}})).newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    if(process.env.SEED) await p.addInitScript((sd) => { let s = sd; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }, +process.env.SEED);
    await p.addInitScript(() => { window.__raf = window.requestAnimationFrame.bind(window); window.__hold = false; window.requestAnimationFrame = (cb) => window.__raf((ts) => { if(window.__hold){ window.requestAnimationFrame(cb); return; } cb(ts); }); });
    try{
      await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(1500);
      await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 30000}).catch(() => {}); await p.waitForTimeout(900);
      await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); window.__hold = true; });
      await p.evaluate(([ATT, Q]) => {
        const g = window.__df.game, ui = window.__df.ui, B = window.__df.B; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; g.setAuto(false);
        const a = window.__df.att.find((q) => q.id === ATT); if(!Q){ const s0 = a.stand || a.board; if(s0){ g.x = s0.x; g.z = s0.z; } g._noQueue = true; g._qDone = true; g._stnSkip = a.id; } for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); g.board(a);   /* 2027-01-02：本番どおり、乗り場の前から乗る（入園口の位置から乗ると、ムーンシップの開始直後に「飛び」の まちがった 指摘が 出た） */
        if(Q && g.ride && g.ride.a.kind === 'queue'){ const R = g.ride; R.t = Math.max(0, (R.show ? R.walk : R.secs) - 4); }
        let after = -1;
        const c2 = document.createElement('canvas'); c2.width = 32; c2.height = 18; const x = c2.getContext('2d', {willReadFrequently: true});
        const t0 = g.t; let n = 0;
        const overlays = () => { const out = []; for(const e of document.querySelectorAll('body > *, body > * > *')){ if(e.id === 'view' || e.id === 'dfXf') continue; const cs = getComputedStyle(e); if(cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .45) continue; const r = e.getBoundingClientRect(); if(r.width < innerWidth * .9 || r.height < innerHeight * .9) continue; const m = /rgba?\(([^)]+)\)/.exec(cs.backgroundColor); const al = m ? (m[1].split(',')[3] === undefined ? 1 : +m[1].split(',')[3]) : 0; if(al * +cs.opacity < .45) continue; out.push((e.id || e.className || e.tagName) + ':' + cs.backgroundColor + '×' + (+cs.opacity).toFixed(2)); } return out; };
        window.__scan = (STEP, max) => {
          const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0}; const res = [], shots = []; const end = performance.now() + max;
          while(g.mode === 'ride' && performance.now() < end){
            if(Q){ const R = g.ride; if(R.a.kind !== 'queue'){ if(after < 0) after = g.t; else if(g.t - after > 20) return {res, shots, more: false}; } }
            for(let k = 0; k < Math.round(STEP / .05) && g.mode === 'ride'; k++){ inp.act = (n++ % 40 === 0) ? 1 : 0; g.update(.05, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close(); }
            if(g.mode !== 'ride') break;
            ui.hud(g); window.__df.syncStage(); const sg = g.stageName(); if(window.__dfYarVis) window.__dfYarVis(B, sg); if(sg === 'cheese' && window.__dfRoomVis){ const rv = g.ride && g.ride.V; window.__dfRoomVis(B, rv && rv.k != null ? rv.k : -1); }
            for(const k of ['mine', 'sky']) try{ B.setHidden('rail_' + k, g.ride.a.id !== k); }catch(_e){}
            const cam = g.camera(); B.frame(cam, g.env(), g.dyn(g.t), g.t); x.drawImage(document.getElementById('view'), 0, 0, 32, 18);
            const d = x.getImageData(0, 0, 32, 18).data; let s = 0, m = 0; for(let j = 3; j < 16; j++) for(let i = 4; i < 28; i++){ const q = (j * 32 + i) * 4; s += d[q] * .299 + d[q + 1] * .587 + d[q + 2] * .114; m++; }
            const R = g.ride, dim = R ? +(R.dim || 0) : 0, L = Math.round(s / m * (1 - dim));
            const rec = [+(g.t - t0).toFixed(2), L, R ? String(R.ph || (R.ext ? 'ext' : '') || (R.S && R.S.kind) || '') : '', sg || '']; if(res.length % 8 === 0){ const o = overlays(); if(o.length) rec.push(o.join(';')); }
            const prev = res.length ? res[res.length - 1][1] : L; if((L < 14 || L > 232 || Math.abs(L - prev) > 45) && shots.length < 6 && (!shots.length || rec[0] - shots[shots.length - 1][0] > 4)) shots.push([rec[0], document.getElementById('view').toDataURL('image/jpeg', .7)]);
            res.push(rec);
          }
          return {res, shots, more: g.mode === 'ride'};
        };
      }, [id, !!process.env.QUEUE]);
      let all = [], shots = [], more = true, guard = 0;
      while(more && guard++ < 200){ const r = await p.evaluate(([s]) => window.__scan(s, 20000), [STEP]); all = all.concat(r.res); shots = shots.concat(r.shots); more = r.more; if(all.length && all[all.length - 1][0] > MAX) break; }
      fs.writeFileSync(`${OUT}/${id}.json`, JSON.stringify(all));
      const segs = []; const flag = (r, k) => { const last = segs[segs.length - 1]; if(last && last.k === k && r[0] - last.t1 <= STEP * 2.5){ last.t1 = r[0]; last.min = Math.min(last.min, r[1]); last.max = Math.max(last.max, r[1]); } else segs.push({k, t0: r[0], t1: r[0], min: r[1], max: r[1], ph: r[2], sg: r[3]}); };
      for(let i = 0; i < all.length; i++){ const r = all[i]; if(r[1] < DARK) flag(r, 'dark'); else if(r[1] > WHITE) flag(r, 'white'); if(i && Math.abs(r[1] - all[i - 1][1]) > JUMP) flag(r, 'jump'); if(r[4]) flag(r, 'overlay ' + r[4]); }
      const Ls = all.map((r) => r[1]);
      console.log(`== ${id}: samples ${all.length} time ${all.length ? all[all.length - 1][0] : 0}s lum ${Math.min(...Ls)}..${Math.max(...Ls)} segments ${segs.length}${more ? ' (途中で打ち切り)' : ''}`);
      for(const s of segs.slice(0, 30)) console.log(`   ${s.k} ${s.t0}-${s.t1}s lum ${s.min}..${s.max} ph=${s.ph} stage=${s.sg}`);
      shots.slice(0, 6).forEach(([t, u]) => fs.writeFileSync(`${OUT}/${id}_${t}.jpg`, Buffer.from(u.split(',')[1], 'base64')));
    }catch(e){ console.log('== ' + id + ': ERROR ' + String(e).slice(0, 300)); }
    if(errs.length) console.log('   PAGEERR', errs.slice(0, 3).join(' | '));
    await p.context().close();
  }
  await b.close();
})();
