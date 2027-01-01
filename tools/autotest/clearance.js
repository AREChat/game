// node tools/autotest/clearance.js [id,id,...] : 乗車中に、乗り物（目の まわり 半径 R）が 景色や うごく ものに ぶつかる／すり抜ける ところを 調べる
//  ENV: PORT（8098）R（半径 m・0.65）STEP（秒・0.1）OUT（/tmp/clear）SEED（へやの 順を 決める 乱数の たね・12345。チーズいせきは いくつか ためす）BOX=1（球の かわりに 乗り物の 大きさの 箱：左右±1.0・目の下1.2〜上0.1・うしろ1.5〜まえ1.8 に 入ったら 数える。レール・地面は 別）
//  PICK=17,18,19,0,1 と PAT=c5：コスモの 場面（番号%20＝種類）と 型を きめうち（全20種を 通す ときに）
//  CHRO=16,1,2,3,5,14,15,17：チーズいせきの へや 8つと 並び（16＝ぜんまいの とけいとう）を きめうち
//  GLOW=1：光の 層の うち 大きい もの（半径・大きさ 1m より 上、透明でない もの）も 調べる（光の 円盤が 線路を つらぬく など）
//  景色は world.layers の 箱・円柱・球（光と 雲と 水と 板は のぞく）。うごく ものは g.dyn() の 模型（自分の 乗り物の 模型も ふくまれるので 目で 判断する）
const {chromium} = require('playwright'); const fs = require('fs');
const IDS = (process.argv[2] || 'wheel,sky,drop,randcoaster,mine,ghost,splash,safari,yarisugi,aigaku,ship,cosmo,worldjet,sweets,aurora,loop,cheese').split(',');
const PORT = process.env.PORT || 8098, R = +(process.env.R || .65), STEP = +(process.env.STEP || .1), OUT = process.env.OUT || '/tmp/clear';
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  for(const id of IDS){
    const p = await (await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'})).newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
        await p.addInitScript((sd) => { let s = sd; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }, +(process.env.SEED || 12345));   // へやの 順など、毎回 同じに する
    await p.addInitScript(() => { window.__raf = window.requestAnimationFrame.bind(window); window.__hold = false; window.requestAnimationFrame = (cb) => window.__raf((ts) => { if(window.__hold){ window.requestAnimationFrame(cb); return; } cb(ts); }); });
    try{
      await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(1500);
      await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {}); await p.waitForTimeout(600);
      await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); window.__hold = true; });
      await p.evaluate(([ATT, R, BOX, SEED, PICK, PAT, CHRO, GLOW]) => {
        const g = window.__df.game, ui = window.__df.ui, B = window.__df.B, W = window.__df.world;
        g.sv.coins = 100000; g.sv.entered = true; g.entry = null; g.setAuto(false);
        if(PICK.length){ g._cs3Pick = PICK; g._cosPat = PAT || "c5"; }
        if(CHRO.length) g._chRo = CHRO;
        const a = window.__df.att.find((q) => q.id === ATT); { const s0 = a.stand || a.board; if(s0){ g.x = s0.x; g.z = s0.z; } }   /* 本番どおり、乗り場の前から乗る（入園口の位置から一直線に歩くと、建物を通った扱いになっていた） */ g._noQueue = true; g._qDone = true; g._stnSkip = a.id; for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); { let s = SEED; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; } g.board(a);
        const skipL = GLOW ? /cloud|water/i : /glow|cloud|water/i;
        const inv = (px, py, pz, q) => { let x = px - (q.x || 0), y = py - (q.y || 0), z = pz - (q.z || 0);
          if(q.ry){ const c = Math.cos(q.ry), s = Math.sin(q.ry), X = c * x - s * z, Z = s * x + c * z; x = X; z = Z; }
          if(q.rx){ const c = Math.cos(q.rx), s = Math.sin(q.rx), Y = c * y + s * z, Z = -s * y + c * z; y = Y; z = Z; }
          if(q.rz){ const c = Math.cos(q.rz), s = Math.sin(q.rz), X = c * x + s * y, Y = -s * x + c * y; x = X; y = Y; }
          return [x, y, z]; };
        const dist = (q, px, py, pz) => { const [x, y, z] = inv(px, py, pz, q);
          if(q.t === 'b'){ const dx = Math.max(-q.w / 2 - x, 0, x - q.w / 2), dy = Math.max(-y, 0, y - q.h), dz = Math.max(-q.d / 2 - z, 0, z - q.d / 2), o = Math.hypot(dx, dy, dz); if(o > 0) return o; return -Math.min(x + q.w / 2, q.w / 2 - x, y, q.h - y, z + q.d / 2, q.d / 2 - z); }
          if(q.t === 'c'){ const rb = q.rb === undefined ? q.rt : q.rb, rr = rb + (q.rt - rb) * Math.min(1, Math.max(0, q.h ? y / q.h : 0)), dr = Math.hypot(x, z) - rr, dy = Math.max(-y, 0, y - q.h); if(dr > 0 || dy > 0) return Math.hypot(Math.max(dr, 0), dy); return Math.max(dr, -y, y - q.h); }
          if(q.t === 's'){ const sx = q.sx || 1, sy = q.sy || 1, sz = q.sz || 1, m = Math.min(sx, sy, sz); return (Math.hypot(x / sx, y / sy, z / sz) - q.r) * m; }
          return 1e9; };
        const size = (q) => q.t === 'b' ? Math.max(q.w, q.h, q.d) / 2 + .2 : q.t === 'c' ? Math.max(q.rt, q.rb || q.rt, q.h) + .2 : q.r * Math.max(q.sx || 1, q.sy || 1, q.sz || 1) + .2;
        const cy = (q) => q.t === 's' ? q.y : (q.y || 0) + (q.h || 0) / 2;
        const layers = W.layers.filter((l) => !skipL.test(l.id)).map((l) => ({id: l.id, P: l.prims.filter((q) => q.t !== 'p' && (!/glow/i.test(l.id) || (size(q) > 1.2 && (q.a === undefined || q.a > .5)))).map((q, i) => ({q, i, s: size(q) * 1.8, cy: cy(q)}))}));
        const tested = {cnt: 0, vis: new Set()};
        const PTS = []; for(const x of [-1, -.5, 0, .5, 1]) for(const y of [-1.2, -.7, -.3, .1]) for(const z of [-1.5, -.7, 0, .9, 1.8]) PTS.push([x, y, z]);
        const boxMin = (q, cam, off) => { const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw); let best = 9; for(const [x, y, z] of PTS){ const d = dist(q, cam.eye[0] - fz * x + fx * z - off[0], cam.eye[1] + y, cam.eye[2] + fx * x + fz * z - off[1]); if(d < best) best = d; } return best; };
        const hits = {}, dhits = {}; let n = 0, t0 = g.t; const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0};
        window.__clr = (step, ms) => { const end = performance.now() + ms;
          while(g.mode === 'ride' && performance.now() < end){
            for(let k = 0; k < Math.max(1, Math.round(step / .05)) && g.mode === 'ride'; k++){ inp.act = (n++ % 40 === 0) ? 1 : 0; g.update(.05, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close(); }
            if(g.mode !== 'ride') break;
            window.__df.syncStage(); const sg = g.stageName(); if(window.__dfYarVis) window.__dfYarVis(B, sg); if(sg === 'cheese' && window.__dfRoomVis){ const rv = g.ride && g.ride.V; window.__dfRoomVis(B, rv && rv.k != null ? rv.k : -1); }
            for(const k of ['mine', 'sky']) try{ B.setHidden('rail_' + k, g.ride.a.id !== k); }catch(_e){}
            const cam = g.camera(), ex = cam.eye[0], ey = cam.eye[1] - .25, ez = cam.eye[2], t = +(g.t - t0).toFixed(1);
            const vis = {}; for(const l of B.layers){ const m = l.mesh; if(m ? m.visible : !l.hidden) vis[l.id] = m ? [m.position.x, m.position.z] : [(l.off && l.off[12]) || 0, (l.off && l.off[14]) || 0]; }
            for(const L of layers){ const off = vis[L.id]; if(!off) continue; const px = ex - off[0], pz = ez - off[1]; tested.vis.add(L.id);
              for(const it of L.P){ const q = it.q; const dx = px - (q.x || 0), dz = pz - (q.z || 0), RR = BOX ? 2.6 : R; if(dx * dx + dz * dz > (it.s + RR) * (it.s + RR)) continue; if(Math.abs(ey - it.cy) > it.s + RR) continue;
                const gl = /glow/i.test(L.id);
                if(!gl && BOX && (q.t === 's' ? (q.y || 0) + q.r * (q.sy || 1) : (q.y || 0) + (q.h || 0)) <= cam.eye[1] - .9) continue;   // 腰より下（床・レール・まくら木）は べつ
                if(gl && (q.t === 's' ? (q.y || 0) + q.r * (q.sy || 1) : (q.y || 0) + (q.h || 0)) <= cam.eye[1] - 1.2) continue;   // 床の 光の 線は べつ
                tested.cnt++; const d = gl ? dist(q, px, ey - .55, pz) : BOX ? boxMin(q, cam, off) : dist(q, px, ey, pz); if(gl ? d < 1 : BOX ? d < -.02 : d < R){ const key = L.id + '#' + it.i; const h = hits[key] || (hits[key] = {key, d: 9, t, t1: t, t0: t, n: 0, desc: q.t + ' ' + (q.t === 'b' ? [q.w, q.h, q.d].map((v) => +v.toFixed(2)).join('x') : q.t === 'c' ? 'r' + (+q.rt).toFixed(2) + ' h' + (+q.h).toFixed(2) : 'r' + (+q.r).toFixed(2)) + ' ' + q.c + ' @' + [q.x, q.y, q.z].map((v) => +(v || 0).toFixed(1)).join(',')}); h.n++; h.t1 = t; if(d < h.d){ h.d = d; h.t = t; h.eye = cam.eye.map((v) => +v.toFixed(1)); } } } }
            const dyn = g.dyn(g.t);
            for(const e of dyn){ if(!e.m) continue; const M = W.models[e.m]; if(!M || M.add || M.blend) continue; const dx = ex - e.x, dz = ez - e.z; const sc = Math.max(e.sx || 1, e.sy || 1, e.sz || 1); if(dx * dx + dz * dz > 100 * sc * sc) continue;
              const local = (wx, wy, wz) => { let [x, y, z] = inv(wx, wy, wz, {x: e.x, y: e.y || 0, z: e.z, ry: e.yaw || 0, rx: e.rx || 0}); return [x / (e.sx || 1), y / (e.sy || 1), z / (e.sz || 1)]; };
              const smin = Math.min(Math.abs(e.sx || 1), Math.abs(e.sy || 1), Math.abs(e.sz || 1)), one = ([x, y, z]) => { let best = 9; for(const q of M.prims){ if(q.t === 'p') continue; const d = dist(q, x, y, z) * smin; if(d < best) best = d; if(best < -.05) break; } return best; };
              let best = 9; if(BOX){ const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw); for(const [bx, by, bz] of PTS){ const d = one(local(cam.eye[0] - fz * bx + fx * bz, cam.eye[1] + by, cam.eye[2] + fx * bx + fz * bz)); if(d < best) best = d; if(best < -.05) break; } } else best = one(local(ex, ey, ez));
              if(BOX ? best < -.02 : best < R){ const h = dhits[e.m] || (dhits[e.m] = {m: e.m, d: 9, t, t0: t, t1: t, n: 0}); h.n++; h.t1 = t; if(best < h.d){ h.d = best; h.t = t; } } }
          }
          return {more: g.mode === 'ride', T: g.t - t0, hits, dhits, tested: {cnt: tested.cnt, vis: [...tested.vis]}};
        };
      }, [id, R, !!process.env.BOX, +(process.env.SEED || 12345), process.env.PICK ? process.env.PICK.split(',').map(Number) : [], process.env.PAT || '', process.env.CHRO ? process.env.CHRO.split(',').map(Number) : [], !!process.env.GLOW]);
      let r = {more: true}, guard = 0; while(r.more && guard++ < 300){ r = await p.evaluate(([s]) => window.__clr(s, 15000), [STEP]); if(r.T > 1500) break; }
      const H = Object.values(r.hits).sort((a, b) => a.d - b.d), D = Object.values(r.dhits).sort((a, b) => a.d - b.d);
      console.log(`== ${id}: ${r.T.toFixed(0)}s  static hits ${H.length} (inside<0.3m: ${H.filter((h) => h.d < .3).length})  dyn models ${D.length}`);
      if(process.env.DEBUG) console.log('   tested', r.tested.cnt, r.tested.vis.join(' '));
      for(const h of H.slice(0, +(process.env.TOP || 12))) console.log(`   S d=${h.d.toFixed(2)} t=${h.t} (${h.t0}-${h.t1} n=${h.n}) ${h.key} ${h.desc} eye=${h.eye}`);
      for(const h of D.slice(0, +(process.env.TOP || 12))) console.log(`   D d=${h.d.toFixed(2)} t=${h.t} (${h.t0}-${h.t1} n=${h.n}) ${h.m}`);
      fs.writeFileSync(`${OUT}/${id}.json`, JSON.stringify({T: r.T, H, D}));
    }catch(e){ console.log('== ' + id + ': ERROR ' + String(e).slice(0, 300)); }
    if(errs.length) console.log('   PAGEERR', errs.slice(0, 3).join(' | '));
    await p.context().close();
  }
  await b.close();
})();
