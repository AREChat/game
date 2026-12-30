// node tools/autotest/parkwalk.js : 公園を「実際の歩きの処理（game.move）」で 歩ける所 ぜんぶ まわって、
//   ① 体の高さで 物の中に 入れてしまう所（すり抜け） ② 入ると 出られない所 ③ 世界の はしから 出る所 を 調べる。
//   ENV: PORT（8098） STEP（ます目の 大きさ m・0.5） OUT（/tmp/parkwalk） DFD（季節 1〜7） DEPTH（物に 何m 入ったら 数えるか・0.1） TOP（出す数）
//        DYN=1 で、動かない 置き物（季節の 飾りなど の 模型）も 調べる
const {chromium} = require('playwright'); const fs = require('fs');
const PORT = process.env.PORT || 8098, STEP = +(process.env.STEP || .5), OUT = process.env.OUT || '/tmp/parkwalk', DEPTH = +(process.env.DEPTH || .1), TOP = +(process.env.TOP || 40);
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const p = await (await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'})).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click());
  await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {});
  await p.waitForTimeout(2500);
  const out = await p.evaluate(([STEP, DEPTH, DFD, DYN]) => {
    const g = window.__df.game, ui = window.__df.ui, W = window.__df.world, B = window.__df.B;
    if(DFD) g._dfd = DFD; g.sv.entered = true; g.entry = null; g.setAuto(false); for(let k = 0; k < 40 && ui.dlg; k++) ui.advance();
    g.mode = 'walk'; g.ride = null; window.__df.syncStage(); g.dyn(0);
    const x0 = W.bounds.x0 - 6, z0 = W.bounds.z0 - 6, nx = Math.ceil((W.bounds.x1 + 6 - x0) / STEP) + 1, nz = Math.ceil((W.bounds.z1 + 6 - z0) / STEP) + 1;
    const key = (x, z) => { const i = Math.round((x - x0) / STEP), j = Math.round((z - z0) / STEP); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
    const PX = new Float32Array(nx * nz), PZ = new Float32Array(nx * nz), seen = new Uint8Array(nx * nz);
    const start = [g.x, g.z]; const q = [];
    const sk = key(start[0], start[1]); seen[sk] = 1; PX[sk] = start[0]; PZ[sk] = start[1]; q.push(sk);
    const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [.7071, .7071], [.7071, -.7071], [-.7071, .7071], [-.7071, -.7071]];
    const sub = Math.max(2, Math.ceil(STEP / .26)); const E = []; const t0 = performance.now();
    for(let h = 0; h < q.length; h++){
      const k = q[h];
      for(const [dx, dz] of DIR){
        g.x = PX[k]; g.z = PZ[k];
        for(let s = 0; s < sub; s++) g.move(dx * STEP / sub, dz * STEP / sub);   // 1回の 歩きは .26m（ふつうの 速さ・1コマ .05秒）
        const n = key(g.x, g.z); if(n < 0 || n === k) continue;
        E.push(k, n);
        if(!seen[n]){ seen[n] = 1; PX[n] = g.x; PZ[n] = g.z; q.push(n); }
      }
    }
    // ② 行けるが 出発点へ もどれない所（ぎゃくむきに たどる）
    const rev = new Map(); for(let i = 0; i < E.length; i += 2){ let a = rev.get(E[i + 1]); if(!a) rev.set(E[i + 1], a = []); a.push(E[i]); }
    const back = new Uint8Array(nx * nz); back[sk] = 1; const bq = [sk];
    for(let h = 0; h < bq.length; h++) for(const a of rev.get(bq[h]) || []) if(!back[a]){ back[a] = 1; bq.push(a); }
    const trap = q.filter((k) => !back[k]).map((k) => [+PX[k].toFixed(1), +PZ[k].toFixed(1)]);
    // ③ はしの 外
    const bd = W.bounds, outside = q.filter((k) => PX[k] < bd.x0 - .05 || PX[k] > bd.x1 + .05 || PZ[k] < bd.z0 - .05 || PZ[k] > bd.z1 + .05).map((k) => [+PX[k].toFixed(1), +PZ[k].toFixed(1)]);
    // ① 体の 高さで 物の 中に いる所
    const inv = (px, py, pz, p) => { let x = px - (p.x || 0), y = py - (p.y || 0), z = pz - (p.z || 0);
      if(p.ry){ const c = Math.cos(p.ry), s = Math.sin(p.ry), X = c * x - s * z, Z = s * x + c * z; x = X; z = Z; }
      if(p.rx){ const c = Math.cos(p.rx), s = Math.sin(p.rx), Y = c * y + s * z, Z = -s * y + c * z; y = Y; z = Z; }
      if(p.rz){ const c = Math.cos(p.rz), s = Math.sin(p.rz), X = c * x + s * y, Y = -s * x + c * y; x = X; y = Y; }
      return [x, y, z]; };
    const dist = (p, px, py, pz) => { const [x, y, z] = inv(px, py, pz, p);
      if(p.t === 'b'){ const dx = Math.max(-p.w / 2 - x, 0, x - p.w / 2), dy = Math.max(-y, 0, y - p.h), dz = Math.max(-p.d / 2 - z, 0, z - p.d / 2), o = Math.hypot(dx, dy, dz); if(o > 0) return o; return -Math.min(x + p.w / 2, p.w / 2 - x, y, p.h - y, z + p.d / 2, p.d / 2 - z); }
      if(p.t === 'c'){ const rb = p.rb === undefined ? p.rt : p.rb, rr = rb + (p.rt - rb) * Math.min(1, Math.max(0, p.h ? y / p.h : 0)), dr = Math.hypot(x, z) - rr, dy = Math.max(-y, 0, y - p.h); if(dr > 0 || dy > 0) return Math.hypot(Math.max(dr, 0), dy); return Math.max(dr, -y, y - p.h); }
      if(p.t === 's'){ const sx = p.sx || 1, sy = p.sy || 1, sz = p.sz || 1, m = Math.min(sx, sy, sz); return (Math.hypot(x / sx, y / sy, z / sz) - p.r) * m; }
      return 1e9; };
    const size = (p) => p.t === 'b' ? Math.hypot(p.w, p.h, p.d) : p.t === 'c' ? Math.hypot(Math.max(p.rt, p.rb || p.rt) * 2, p.h) : p.r * Math.max(p.sx || 1, p.sy || 1, p.sz || 1) * 2;
    const vis = {}; for(const l of B.layers){ const m = l.mesh; if(m ? m.visible : !l.hidden) vis[l.id] = m ? [m.position.x, m.position.z] : [(l.off && l.off[12]) || 0, (l.off && l.off[14]) || 0]; }
    const CS = 4, H = new Map(); const add = (x, z, r, it) => { for(let i = Math.floor((x - r) / CS); i <= Math.floor((x + r) / CS); i++) for(let j = Math.floor((z - r) / CS); j <= Math.floor((z + r) / CS); j++){ const k = i + ',' + j; let a = H.get(k); if(!a) H.set(k, a = []); a.push(it); } };
    let np = 0;
    for(const l of W.layers){ if(/glow|cloud|water/i.test(l.id) || !vis[l.id]) continue; const off = vis[l.id];
      l.prims.forEach((pr, i) => { if(pr.t !== 'b' && pr.t !== 'c' && pr.t !== 's') return; const s = size(pr); add((pr.x || 0) + off[0], (pr.z || 0) + off[1], s, {pr, off, id: l.id, i}); np++; }); }
    // 動かない 置き物（g.dyn の うち、時間が たっても 同じ 場所の 模型）
    let nd = 0; if(DYN){ const D1 = g.dyn(0).filter((d) => d.m), D2 = g.dyn(7.7).filter((d) => d.m);
      const still = D1.filter((d) => D2.some((e) => e.m === d.m && Math.abs(e.x - d.x) < .02 && Math.abs(e.z - d.z) < .02));
      for(const d of still){ const M = W.models[d.m]; if(!M || M.add || M.blend) continue; const sx = d.sx || 1, sy = d.sy || 1, sz = d.sz || 1;
        M.prims.forEach((pr, i) => { if(pr.t !== 'b' && pr.t !== 'c' && pr.t !== 's') return; const s = size(pr) * Math.max(sx, sz); add(d.x, d.z, s + Math.hypot(pr.x || 0, pr.z || 0) * Math.max(sx, sz), {pr, off: [0, 0], id: 'dyn:' + d.m, i, dyn: {d, sx, sy, sz}}); nd++; }); } }
    const hits = {}, phits = {}; const PR = W.props || [];
    const PH = new Map(); PR.forEach((pr, i) => { const k = Math.floor(pr.x / CS) + ',' + Math.floor(pr.z / CS); let a = PH.get(k); if(!a) PH.set(k, a = []); a.push([pr, i]); });
    for(const k of q){
      const x = PX[k], z = PZ[k];
      for(const it of H.get(Math.floor(x / CS) + ',' + Math.floor(z / CS)) || []){
        const pr = it.pr; let best = 9, by = 0; for(const y of [.55, 1.0, 1.5]){ let d; if(it.dyn){ const q = it.dyn; const [lx, ly, lz] = inv(x, y, z, {x: q.d.x, y: q.d.y || 0, z: q.d.z, ry: q.d.yaw || 0, rx: q.d.rx || 0}); d = dist(pr, lx / q.sx, ly / q.sy, lz / q.sz) * Math.min(q.sx, q.sy, q.sz); } else d = dist(pr, x - it.off[0], y, z - it.off[1]); if(d < best){ best = d; by = y; } }
        if(best < -DEPTH){ const id = it.id + '#' + it.i; const h = hits[id] || (hits[id] = {id, d: 0, n: 0, desc: pr.t + ' ' + (pr.t === 'b' ? [pr.w, pr.h, pr.d].map((v) => +v.toFixed(2)).join('x') : pr.t === 'c' ? 'r' + (+pr.rt).toFixed(2) + '/' + (+(pr.rb === undefined ? pr.rt : pr.rb)).toFixed(2) + ' h' + (+pr.h).toFixed(2) : 'r' + (+pr.r).toFixed(2)) + ' ' + pr.c + ' @' + [pr.x, pr.y, pr.z].map((v) => +(v || 0).toFixed(1)).join(',')}); h.n++; if(best < h.d){ h.d = best; h.at = [+x.toFixed(2), +z.toFixed(2)]; h.y = by; } }
      }
      const ci = Math.floor(x / CS), cj = Math.floor(z / CS);
      for(let i = ci - 1; i <= ci + 1; i++) for(let j = cj - 1; j <= cj + 1; j++) for(const [pr, n] of PH.get(i + ',' + j) || []){
        const w = pr.w || pr.h * .6; if(!(pr.h >= 1.2) || (pr.y || 0) > 1.6) continue;
        let d; if(pr.yaw !== undefined && pr.two){ const c = Math.cos(pr.yaw), s = Math.sin(pr.yaw), rx = x - pr.x, rz = z - pr.z, u = c * rx - s * rz, v = s * rx + c * rz; if(Math.abs(u) > w * .4) continue; d = Math.abs(v); } else d = Math.hypot(x - pr.x, z - pr.z);
        if(d < Math.min(.35, w * .25)){ const h = phits[n] || (phits[n] = {img: pr.img, x: +pr.x.toFixed(1), z: +pr.z.toFixed(1), w: +w.toFixed(1), h: +pr.h.toFixed(1), d: 9, n: 0}); h.n++; if(d < h.d){ h.d = +d.toFixed(2); h.at = [+x.toFixed(2), +z.toFixed(2)]; } }
      }
    }
    // 地図の 画像（歩ける所）
    const cv = document.createElement('canvas'); cv.width = nx; cv.height = nz; const cx = cv.getContext('2d'); cx.fillStyle = '#222'; cx.fillRect(0, 0, nx, nz);
    cx.fillStyle = '#8c8'; for(const k of q) cx.fillRect(k % nx, (k / nx) | 0, 1, 1);
    cx.fillStyle = '#f33'; for(const h of Object.values(hits)) if(h.at) cx.fillRect(Math.round((h.at[0] - x0) / STEP) - 1, Math.round((h.at[1] - z0) / STEP) - 1, 3, 3);
    cx.fillStyle = '#fd0'; for(const h of Object.values(phits)) if(h.at) cx.fillRect(Math.round((h.at[0] - x0) / STEP) - 1, Math.round((h.at[1] - z0) / STEP) - 1, 3, 3);
    cx.fillStyle = '#f0f'; for(const [x, z] of trap) cx.fillRect(Math.round((x - x0) / STEP), Math.round((z - z0) / STEP), 2, 2);
    return {start, cells: q.length, ndyn: nd, nprims: np, nsolids: W.solids.length, secs: +((performance.now() - t0) / 1000).toFixed(1), trap: trap.length, trapS: trap.slice(0, 20), outside: outside.length, outsideS: outside.slice(0, 20), hits: Object.values(hits).sort((a, b) => b.n - a.n), phits: Object.values(phits).sort((a, b) => b.n - a.n), map: cv.toDataURL('image/png')};
  }, [STEP, DEPTH, +(process.env.DFD || 0), !!process.env.DYN]);
  fs.writeFileSync(`${OUT}/map.png`, Buffer.from(out.map.split(',')[1], 'base64')); delete out.map;
  fs.writeFileSync(`${OUT}/parkwalk.json`, JSON.stringify(out));
  console.log(`歩けるます ${out.cells}（物 ${out.nprims}・置き物の部品 ${out.ndyn}・当たり ${out.nsolids}・${out.secs}秒）  出られない所 ${out.trap}  はしの外 ${out.outside}  すり抜け（立体）${out.hits.length}  すり抜け（絵）${out.phits.length}`);
  if(out.trap) console.log('出られない', JSON.stringify(out.trapS)); if(out.outside) console.log('はしの外', JSON.stringify(out.outsideS));
  for(const h of out.hits.slice(0, TOP)) console.log(` S n=${h.n} d=${h.d.toFixed(2)} y=${h.y} at=${h.at} ${h.id} ${h.desc}`);
  for(const h of out.phits.slice(0, TOP)) console.log(` P n=${h.n} d=${h.d} at=${h.at} ${h.img} w=${h.w} h=${h.h} @${h.x},${h.z}`);
  if(errs.length) console.log('PAGEERR', errs.slice(0, 3).join(' | '));
  await b.close();
})();
