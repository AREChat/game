// node tools/autotest/shopwalk.js : お店の 中を 実際の 歩きの 処理で ぜんぶ まわり、体の 高さで 物の 中に 入れる所・出られない所を 調べる
//   ENV: PORT（8098） STEP（m・0.2） DEPTH（m・0.1）
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098, STEP = +(process.env.STEP || .2), DEPTH = +(process.env.DEPTH || .1);
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const p = await (await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'})).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click());
  await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {});
  await p.waitForTimeout(1500);
  const out = await p.evaluate(async ([STEP, DEPTH]) => {
    const m = await import('./js/df-x-shopint.js'), s = await import('./js/df-x-shops.js');
    const g = window.__df.game, ui = window.__df.ui, W = window.__df.world;
    g.sv.entered = true; g.entry = null; for(let k = 0; k < 40 && ui.dlg; k++) ui.advance();
    const inv = (px, py, pz, p) => { let x = px - (p.x || 0), y = py - (p.y || 0), z = pz - (p.z || 0);
      if(p.ry){ const c = Math.cos(p.ry), sn = Math.sin(p.ry), X = c * x - sn * z, Z = sn * x + c * z; x = X; z = Z; }
      if(p.rx){ const c = Math.cos(p.rx), sn = Math.sin(p.rx), Y = c * y + sn * z, Z = -sn * y + c * z; y = Y; z = Z; }
      if(p.rz){ const c = Math.cos(p.rz), sn = Math.sin(p.rz), X = c * x + sn * y, Y = -sn * x + c * y; x = X; y = Y; }
      return [x, y, z]; };
    const dist = (p, px, py, pz) => { const [x, y, z] = inv(px, py, pz, p);
      if(p.t === 'b'){ const dx = Math.max(-p.w / 2 - x, 0, x - p.w / 2), dy = Math.max(-y, 0, y - p.h), dz = Math.max(-p.d / 2 - z, 0, z - p.d / 2), o = Math.hypot(dx, dy, dz); if(o > 0) return o; return -Math.min(x + p.w / 2, p.w / 2 - x, y, p.h - y, z + p.d / 2, p.d / 2 - z); }
      if(p.t === 'c'){ const rb = p.rb === undefined ? p.rt : p.rb, rr = rb + (p.rt - rb) * Math.min(1, Math.max(0, p.h ? y / p.h : 0)), dr = Math.hypot(x, z) - rr, dy = Math.max(-y, 0, y - p.h); if(dr > 0 || dy > 0) return Math.hypot(Math.max(dr, 0), dy); return Math.max(dr, -y, y - p.h); }
      if(p.t === 's'){ const sx = p.sx || 1, sy = p.sy || 1, sz = p.sz || 1; return (Math.hypot(x / sx, y / sy, z / sz) - p.r) * Math.min(sx, sy, sz); }
      return 1e9; };
    const res = [];
    for(const shop of s.SHOPS){
      g.mode = 'walk'; g.inShop = null; if(!m.enterShop(g, shop)){ res.push({id: shop.id, err: 'no interior'}); continue; }
      const prims = []; for(const lid of m.INT_LAYERS[shop.id] || []){ if(/glow/i.test(lid)) continue; for(const l of W.layers) if(l.id === lid) l.prims.forEach((q, i) => { if(q.t === 'b' || q.t === 'c' || q.t === 's') prims.push({q, id: lid + '#' + i}); }); }
      const K = (x, z) => Math.round(x / STEP) + ',' + Math.round(z / STEP);
      const start = [g.x, g.z], seen = new Map([[K(g.x, g.z), [g.x, g.z]]]), Q = [[g.x, g.z]], E = [];
      for(let h = 0; h < Q.length && h < 40000; h++){ const [x, z] = Q[h];
        for(const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.707, .707], [-.707, .707], [.707, -.707], [-.707, -.707]]){ g.x = x; g.z = z; m.shopMove(g, dx * STEP / 2, dz * STEP / 2); m.shopMove(g, dx * STEP / 2, dz * STEP / 2);
          const k = K(g.x, g.z), from = K(x, z); if(k === from) continue; E.push([from, k]); if(!seen.has(k)){ seen.set(k, [g.x, g.z]); Q.push([g.x, g.z]); } } }
      const rev = new Map(); for(const [a, c] of E){ if(!rev.has(c)) rev.set(c, []); rev.get(c).push(a); }
      const back = new Set([K(...start)]), bq = [K(...start)]; for(let h = 0; h < bq.length; h++) for(const a of rev.get(bq[h]) || []) if(!back.has(a)){ back.add(a); bq.push(a); }
      const trap = [...seen.keys()].filter((k) => !back.has(k)).length;
      const hits = {};
      for(const [x, z] of seen.values()) for(const it of prims){ let best = 9; for(const y of [.55, 1.0, 1.5]) best = Math.min(best, dist(it.q, x, y, z));
        if(best < -DEPTH){ const h = hits[it.id] || (hits[it.id] = {id: it.id, n: 0, d: 0, desc: it.q.t + ' ' + (it.q.t === 'b' ? [it.q.w, it.q.h, it.q.d].map((v) => +v.toFixed(2)).join('x') : it.q.t === 'c' ? 'r' + it.q.rt + ' h' + it.q.h : 'r' + it.q.r) + ' ' + it.q.c}); h.n++; if(best < h.d){ h.d = +best.toFixed(2); h.at = [+x.toFixed(2), +z.toFixed(2)]; } } }
      res.push({id: shop.id, cells: seen.size, prims: prims.length, trap, hits: Object.values(hits).sort((a, b) => a.d - b.d).slice(0, 8), nh: Object.keys(hits).length});
      m.exitShop(g, true);
    }
    return res;
  }, [STEP, DEPTH]);
  for(const r of out){ console.log(`${r.id}: ${r.err || `歩けるます ${r.cells}（物 ${r.prims}） 出られない所 ${r.trap} すり抜け ${r.nh}`}`); for(const h of r.hits || []) console.log('   ', h.d, h.n, h.at, h.id, h.desc); }
  if(errs.length) console.log('PAGEERR', errs.slice(0, 3).join(' | '));
  await b.close();
})();
