// node tools/autotest/seam.js : 当たり判定の「円の ならび」で できた かべを、つなぎ目から まっすぐ 押しつづけて すり抜けられるか。
//   ふつうの 歩き（.26m/コマ）と 走り（.41m/コマ）、まっすぐ と ななめで、実際の 歩きの 処理（game.move）を つかう。
//   ENV: PORT（8098） TOP（出す数・40） ONESIDE=1（むこう側が 別の かべの 当たりでも 調べる＝2026-12-31 追加。30回/秒の 歩幅 .17 も 調べる）
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098, TOP = +(process.env.TOP || 40);
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const p = await (await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'})).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click());
  await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {});
  await p.waitForTimeout(1500);
  const out = await p.evaluate(([ONE]) => {
    const g = window.__df.game, ui = window.__df.ui, W = window.__df.world;
    g.sv.entered = true; g.entry = null; g.setAuto(false); for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); g.mode = 'walk'; g.ride = null; g.dyn(0);
    const S = W.solids, R = .38, found = [], bd = W.bounds; let pairs = 0;
    // 円の 中（当たりの 中）に いるか（どれか 1つでも。depth ぶん 入っていたら）
    const deep = (x, z) => { let m = 0; for(const s of S){ const d = s.r + R - Math.hypot(x - s.x, z - s.z); if(d > m) m = d; } return m; };
    const lake = (x, z) => x > -28 && x < 36 && z > 60.4 && z < 96 && !(Math.abs(x) < 4.8 && z < 62.6);   // df-game.js lakeIn と 同じ
    // 見た目で すり抜けたか：体の高さで 立体の 中を 通った 深さ と、大きな 両面の 絵（看板）の 面を よこぎったか
    const B = window.__df.B; window.__df.syncStage();
    const vis = {}; for(const l of B.layers){ const m = l.mesh; if(m ? m.visible : !l.hidden) vis[l.id] = m ? [m.position.x, m.position.z] : [(l.off && l.off[12]) || 0, (l.off && l.off[14]) || 0]; }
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
    const prims = []; for(const l of W.layers){ if(/glow|cloud|water/i.test(l.id) || !vis[l.id]) continue; const off = vis[l.id]; for(const pr of l.prims) if(pr.t === 'b' || pr.t === 'c' || pr.t === 's') prims.push({pr, off}); }
    const boards = (W.props || []).filter((q) => q.two && q.yaw !== undefined && (q.w || 0) >= 4);
    const look = (path) => { let v = 0, bb = null;
      for(let i = 0; i < path.length; i++){ const [x, z] = path[i];
        for(const it of prims){ const pr = it.pr, lx = x - it.off[0], lz = z - it.off[1]; const rr = pr.t === 'b' ? Math.hypot(pr.w, pr.d) / 2 : pr.t === 'c' ? Math.max(pr.rt, pr.rb || 0) : pr.r * Math.max(pr.sx || 1, pr.sz || 1); if(Math.abs(lx - (pr.x || 0)) > rr + 1 || Math.abs(lz - (pr.z || 0)) > rr + 1) continue; for(const y of [.55, 1.0, 1.5]){ const d = -dist(pr, lx, y, lz); if(d > v) v = d; } }
        if(i) for(const q of boards){ const c = Math.cos(q.yaw), s = Math.sin(q.yaw); const f = (a, b) => [c * (a - q.x) - s * (b - q.z), s * (a - q.x) + c * (b - q.z)]; const [u0, v0] = f(path[i - 1][0], path[i - 1][1]), [u1, v1] = f(x, z); if(v0 * v1 < 0 && Math.abs(u1) < q.w / 2 - .2) bb = q.img + ' u=' + u1.toFixed(2); }
      }
      return {v: +v.toFixed(2), bb}; };
    for(let i = 0; i < S.length; i++) for(let j = i + 1; j < S.length; j++){
      const A = S[i], B = S[j], dx = B.x - A.x, dz = B.z - A.z, D = Math.hypot(dx, dz), ra = A.r + R, rb = B.r + R;
      if(D < .05 || D >= ra + rb || D <= Math.abs(ra - rb)) continue;   // かさなって いない・片方が 中に 入っている
      const ux = dx / D, uz = dz / D, a = (ra * ra - rb * rb + D * D) / (2 * D), h = Math.sqrt(Math.max(0, ra * ra - a * a)), mx = A.x + ux * a, mz = A.z + uz * a;   // まじわる 2点の まんなか (mx,mz)
      pairs++;
      let worst = null;
      for(const side of [1, -1]){
        const nx = -uz * side, nz = ux * side;   // かべに むかう むきは -n
        const sx = mx + nx * (h + .5), sz = mz + nz * (h + .5), gx = mx - nx * (h + .5), gz = mz - nz * (h + .5);
        if(deep(sx, sz) > .001 || (!ONE && deep(gx, gz) > .001)) continue;   // 両がわが あいている 所だけ（ONESIDE は 出発がわだけ）
        if(sx < bd.x0 || sx > bd.x1 || sz < bd.z0 || sz > bd.z1 || lake(sx, sz) || lake(gx, gz)) continue;
        for(const sp of ONE ? [.17, .26, .41] : [.26, .41]) for(const ang of [0, .35, -.35]){
          g.x = sx; g.z = sz; const c = Math.cos(ang), s = Math.sin(ang), vx = (-nx * c - (-nz) * s) * sp, vz = ((-nx) * s + (-nz) * c) * sp;
          let md = 0; const path = [[sx, sz]];
          for(let f = 0; f < 60; f++){ g.move(vx, vz); path.push([g.x, g.z]); const t = (g.x - mx) * nx + (g.z - mz) * nz, along = (g.x - mx) * ux + (g.z - mz) * uz; md = Math.max(md, deep(g.x, g.z));
            if(t < -h - .02 && Math.abs(along) < D * .5 + .3){ const lk = look(path), score = lk.v + (lk.bb ? 1 : 0); if(!worst || score > worst.score) worst = {score, vis: lk.v, bb: lk.bb, md: +md.toFixed(2), sp, ang, f, from: [+sx.toFixed(2), +sz.toFixed(2)], to: [+g.x.toFixed(2), +g.z.toFixed(2)], A: [+A.x.toFixed(2), +A.z.toFixed(2), +A.r.toFixed(2)], B: [+B.x.toFixed(2), +B.z.toFixed(2), +B.r.toFixed(2)], h: +h.toFixed(2)}; break; }
            if(Math.abs(along) > D) break; }   // かべに そって 横へ ぬけた
        }
      }
      if(worst) found.push(worst);
    }
    found.sort((a, b) => b.score - a.score || b.md - a.md);
    return {solids: S.length, pairs, n: found.length, seen: found.filter((f) => f.vis > .12 || f.bb).length, found};
  }, [!!process.env.ONESIDE]);
  console.log(`当たりの円 ${out.solids}・かさなる組 ${out.pairs}・通れる つなぎ目 ${out.n}（そのうち 見た目で 物や絵を すり抜ける ${out.seen}）`);
  for(const f of out.found.filter((q) => process.env.ALL || q.vis > .12 || q.bb).slice(0, TOP)) console.log(JSON.stringify(f));
  if(errs.length) console.log('PAGEERR', errs.slice(0, 3).join(' | '));
  await b.close();
})();
