// node tools/autotest/parade.js : パレードの 最中の こわれ方を 調べる
//   ① 通り道の まわりに 立ちっぱなし（180秒）② 通り道で でたらめに 歩く ③ 自動モードで 広場を 通る
//   見る所：1コマで 大きく とぶ（0.9m より上。はじめの 2コマは 立ち位置あわせ なので 数えない）。over は 山車と かさなった コマ数：2026-12-30 から はじまりの 約0.3秒は 少しずつ 押し出すので 0 には ならない（形は 描かない）／建物などの 当たりの 中に 入る／池に 入る／はしの外／山車と かさなる／自動が 立ち往生
//   ENV: PORT（8098）
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098;
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const p = await (await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'})).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click());
  await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {});
  await p.waitForTimeout(1500);
  const out = await p.evaluate(() => {
    const g = window.__df.game, ui = window.__df.ui, W = window.__df.world, bd = W.bounds;
    g.sv.entered = true; g.entry = null; g.setAuto(false); for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); g.mode = 'walk'; g.ride = null; g.dyn(0);
    const lake = (x, z) => x > -28 && x < 36 && z > 60.4 && z < 96 && !(Math.abs(x) < 4.8 && z < 62.6);
    const deep = () => { let m = 0; for(const s of W.solids){ const d = s.r + .38 - Math.hypot(g.x - s.x, g.z - s.z); if(d > m) m = d; } return m; };
    const overlap = (k) => { for(let i = 0; i < 5; i++){ const a = -(k * 1.5 / 17) - i * (Math.PI * 2 / 5), fx = Math.cos(a) * 17, fz = Math.sin(a) * 17, tx = Math.sin(a), tz = -Math.cos(a), nx = Math.cos(a), nz = Math.sin(a), rx = g.x - fx, rz = g.z - fz, u = rx * tx + rz * tz, v = rx * nx + rz * nz; if(Math.abs(u) < 2.7 && Math.abs(v) < 1.5) return true; } return false; };
    const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0};
    const T0 = 10 * 3600;
    const res = {stand: {n: 0, jump: 0, jumpMax: 0, deep: 0, deepMax: 0, lake: 0, out: 0, over: 0, ex: []}, walk: {n: 0, jump: 0, jumpMax: 0, deep: 0, deepMax: 0, lake: 0, out: 0, over: 0, ex: []}};
    const watch = (R, px, pz, k, tag, f) => { const d = f < 2 ? 0 : Math.hypot(g.x - px, g.z - pz), dp = deep(); if(d > R.jumpMax) R.jumpMax = +d.toFixed(2); if(d > .9){ R.jump++; R.jx = R.jx || []; if(R.jx.length < 10) R.jx.push({tag, k: +k.toFixed(1), jump: +d.toFixed(2), at: [+g.x.toFixed(1), +g.z.toFixed(1)]}); }
      if(dp > R.deepMax) R.deepMax = +dp.toFixed(2); if(dp > .25){ R.deep++; if(R.ex.length < 8) R.ex.push({tag, k: +k.toFixed(1), deep: +dp.toFixed(2), at: [+g.x.toFixed(1), +g.z.toFixed(1)]}); }
      if(lake(g.x, g.z)) R.lake++; if(g.x < bd.x0 - .1 || g.x > bd.x1 + .1 || g.z < bd.z0 - .1 || g.z > bd.z1 + .1) R.out++; if(overlap(k)) R.over++; };
    // ① 立ちっぱなし
    for(let r = 13.5; r <= 20.5; r += .7) for(let ang = 0; ang < 6.28; ang += .35){
      g.x = Math.cos(ang) * r; g.z = Math.sin(ang) * r; g.move(0, 0); g.move(0, 0); if(deep() > .05) continue;
      res.stand.n++; g.mode = 'walk';
      for(let f = 0; f < 180 * 20; f++){ const k = f * .05; g._paradeSec = T0 + k; const px = g.x, pz = g.z; g.update(.05, inp); if(ui.dlg) ui.advance(); watch(res.stand, px, pz, k, r.toFixed(1) + '/' + ang.toFixed(2), f); }
    }
    // ② でたらめに 歩く（走りも）
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for(let n = 0; n < 120; n++){
      const ang = rnd() * 6.283, r = 13 + rnd() * 9; g.x = Math.cos(ang) * r; g.z = Math.sin(ang) * r; g.move(0, 0); g.move(0, 0); if(deep() > .05) continue;
      res.walk.n++; g.yaw = rnd() * 6.283; const k0 = rnd() * 150; const q = {mx: 0, my: 1, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0};
      for(let f = 0; f < 600; f++){ if(f % 30 === 0){ q.lx = 0; g.yaw += (rnd() - .5) * 2.5; q.run = rnd() < .4 ? 1 : 0; q.mx = rnd() < .3 ? (rnd() - .5) * 2 : 0;
          if(Math.hypot(g.x, g.z) > 24) g.yaw = Math.atan2(-g.x, -g.z); }
        const k = k0 + f * .05; g._paradeSec = T0 + k; const px = g.x, pz = g.z; g.update(.05, q); g.mode = 'walk'; if(ui.dlg) ui.advance(); if(ui.modal) ui.close(); watch(res.walk, px, pz, k, 'n' + n, f); }
    }
    // ③ 自動モードで 広場を 通る（入口から 反対がわの 入口へ）
    const list = g.tpList(), auto = {n: 0, ng: 0, ex: []};
    const far = []; for(const a of list) for(const c of list){ const A = g.standOf(a), C = g.standOf(c); // 広場（はんけい 20）を 通りそうな 組
      const dx = C[0] - A[0], dz = C[1] - A[1], L2 = dx * dx + dz * dz; if(!L2) continue; const t = Math.max(0, Math.min(1, -(A[0] * dx + A[1] * dz) / L2)); if(Math.hypot(A[0] + dx * t, A[1] + dz * t) < 12 && Math.sqrt(L2) > 60) far.push([a, c]); }
    for(let n = 0; n < Math.min(60, far.length); n++){
      const [a, c] = far[Math.floor(n * far.length / Math.min(60, far.length))]; const A = g.standOf(a); g.x = A[0]; g.z = A[1]; g.mode = 'walk'; g.ride = null;
      g.setAuto(false); g.setAuto(true); g.auto.wait = 0; g.auto.tgt = c; g.auto.route = g.autoRoute(c); g.auto.ri = 0; g.auto.walkT = 0; g.auto.lastChk = 0; g.auto.lastPos = [g.x, g.z]; g.auto.side = 0; g.auto.stuck = 0; g.auto.redo = 0;   // 本物と おなじく 道すじを 作ってから（道すじ なしだと 壁へ まっすぐ 歩く）
      const C = g.standOf(c); let ok = false, still = 0, ms = 0, k0 = (n * 17) % 120; auto.n++;
      for(let f = 0; f < 20 * 150; f++){ const k = (k0 + f * .05) % 180; g._paradeSec = T0 + k; const px = g.x, pz = g.z; g.update(.05, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close();
        const d = Math.hypot(g.x - px, g.z - pz); if(d < .02) still += .05; else still = 0; ms = Math.max(ms, still);
        if(g.mode !== 'walk' || Math.hypot(g.x - C[0], g.z - C[1]) < 3){ ok = true; break; } }
      if(!ok || ms > 6){ auto.ng++; if(auto.ex.length < 8) auto.ex.push({from: a.id, to: c.id, ok, still: +ms.toFixed(1), at: [+g.x.toFixed(1), +g.z.toFixed(1)]}); }
      g.setAuto(false); g.mode = 'walk'; g.ride = null;
    }
    g._paradeSec = null; res.auto = auto; res.pairs = far.length;
    return res;
  });
  for(const [k, v] of Object.entries(out)) console.log(k, JSON.stringify(v));
  if(errs.length) console.log('PAGEERR', errs.slice(0, 3).join(' | '));
  await b.close();
})();
