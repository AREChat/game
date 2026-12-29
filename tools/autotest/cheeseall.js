// node tools/autotest/cheeseall.js : チーズいせきの ふつうの エリア 200通り（20部屋 × しかけ10しゅるい）を ぜんぶ 通して 調べる
//  1回の ライドは 8部屋。部屋の 組 3つ（下の SETS）で 20部屋 ぜんぶ、しかけは 1本の あいだ 同じに きめうち（g._chRo・g._chVr）。10しゅるい × 3組 ＝ 30本。
//  1秒ごとに 1コマ 描いて、①こわれた数値（カメラ・うごく もの） ②まっくら・まっ白・急な明暗 ③ほぼ 1色の 画面（壁の中・空っぽ）
//  ④文字の「undefined」「NaN」 ⑤例外・コンソールの エラー ⑥さいごに 歩ける 状態に もどるか、を しらべる
//  ENV: PORT（8098）VRS（しかけの 番号 例 0,1,2。はじめは 0〜9 ぜんぶ）SETS（組の 番号 例 0,2）STEP（描く 間かく 秒・1）OUT（画像の 出力先）RAND=本数（ならびも ランダムに した ライドを 追加で 通す）
const {chromium} = require('playwright'); const fs = require('fs');
const PORT = process.env.PORT || 8098, OUT = process.env.OUT || require('os').tmpdir() + '/cheeseall', STEP = +(process.env.STEP || 1), RAND = +(process.env.RAND || 0);
const SETS_ALL = [[1, 2, 3, 4, 5, 14, 6, 7], [8, 9, 10, 5, 15, 16, 17, 18], [19, 20, 21, 22, 23, 5, 14, 1]];   // 5（トロッコ急降下）の あとは 外の部屋（本番と 同じ きまり）
const VRS = process.env.VRS !== undefined ? process.env.VRS.split(',').filter((v) => v !== '').map(Number) : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SETS = process.env.SETS ? process.env.SETS.split(',').map(Number) : [0, 1, 2];
const JOBS = [];
for(const v of VRS) for(const s of SETS) JOBS.push({v, ro: SETS_ALL[s], name: `v${v}-set${s}`, seed: 1000 + v * 10 + s});
for(let i = 0; i < RAND; i++) JOBS.push({v: null, ro: null, name: `rand${i}`, seed: 77 + i * 131});

(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const rooms = new Set(), pairs = new Set(); let ng = 0;
  for(const J of JOBS){
    const p = await (await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'})).newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    p.on('console', (m) => { if(m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 200)); });
    await p.addInitScript((sd) => { let s = sd; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }, J.seed);
    await p.addInitScript(() => { window.__raf = window.requestAnimationFrame.bind(window); window.__hold = false; window.requestAnimationFrame = (cb) => window.__raf((ts) => { if(window.__hold){ window.requestAnimationFrame(cb); return; } cb(ts); }); });
    try{
      await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(1200);
      await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {}); await p.waitForTimeout(600);
      await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); window.__hold = true; });
      await p.evaluate(([v, ro]) => {
        const g = window.__df.game, ui = window.__df.ui, B = window.__df.B; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; g.setAuto(false);
        if(ro) g._chRo = ro; if(v !== null) g._chVr = v;
        const a = window.__df.att.find((q) => q.id === 'cheese'); g._noQueue = true; g._qDone = true; g._stnSkip = 'cheese'; for(let k = 0; k < 40 && ui.dlg; k++) ui.advance(); g.board(a);
        const c2 = document.createElement('canvas'); c2.width = 32; c2.height = 18; const x = c2.getContext('2d', {willReadFrequently: true});
        const t0 = g.t; let n = 0, prevL = null; const bad = [], shots = [], seen = {}; let samples = 0, lastShot = -99; const ro2 = []; const vr2 = [];
        window.__run = (STEP, ms) => {
          const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0}; const end = performance.now() + ms;
          while(g.mode === 'ride' && performance.now() < end){
            for(let k = 0; k < Math.round(STEP / .05) && g.mode === 'ride'; k++){ inp.act = (n++ % 40 === 0) ? 1 : 0; g.update(.05, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close(); }
            if(g.mode !== 'ride') break;
            const R = g.ride, V = R && R.V, rk = V && V.k != null ? V.k : -1; if(rk >= 0 && !seen[rk]){ seen[rk] = 1; ro2.push(rk); if(R.vr && R.vr[rk] != null) vr2.push(rk + ':' + R.vr[rk]); }
            ui.hud(g); window.__df.syncStage(); if(g.stageName() === 'cheese' && window.__dfRoomVis) window.__dfRoomVis(B, rk);
            const cam = g.camera(), tt = +(g.t - t0).toFixed(1);
            if(![...cam.eye, cam.yaw, cam.pitch || 0].every(Number.isFinite)) bad.push([tt, rk, 'NaN camera']);
            const dyn = g.dyn(g.t); for(const e of dyn){ if(!Number.isFinite((e.x || 0) + (e.y || 0) + (e.z || 0) + (e.sx === undefined ? 0 : e.sx) + (e.w || 0))){ bad.push([tt, rk, 'NaN dyn ' + (e.m || e.s)]); break; } }
            B.frame(cam, g.env(), dyn, g.t); x.drawImage(document.getElementById('view'), 0, 0, 32, 18); samples++;
            const d = x.getImageData(0, 0, 32, 18).data; let s = 0, s2 = 0, m = 0; for(let j = 3; j < 16; j++) for(let i = 4; i < 28; i++){ const q = (j * 32 + i) * 4, l = d[q] * .299 + d[q + 1] * .587 + d[q + 2] * .114; s += l; s2 += l * l; m++; }
            const L = s / m, sd = Math.sqrt(Math.max(0, s2 / m - L * L)); const flags = [];
            if(L < 14) flags.push('dark'); if(L > 232) flags.push('white'); if(prevL !== null && Math.abs(L - prevL) > 45) flags.push('jump'); if(sd < 6) flags.push('flat'); prevL = L;
            const txt = [...document.querySelectorAll('#dfCap, #toast, #rideHud, #prompt, #dlg, #dfImpact, #hudObj, #areaName')].filter((e) => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').map((e) => e.innerText || '').join(' ');
            if(/undefined|\bNaN\b|\[object|\bnull\b/.test(txt)) flags.push('text:' + txt.match(/.{0,30}(undefined|\bNaN\b|\[object|\bnull\b).{0,30}/)[0]);
            if(flags.length){ bad.push([tt, rk, flags.join(','), Math.round(L), +sd.toFixed(1)]); if(tt - lastShot > 6 && shots.length < 5){ lastShot = tt; shots.push([tt, rk, document.getElementById('view').toDataURL('image/jpeg', .7)]); } }
          }
          return {more: g.mode === 'ride', T: +(g.t - t0).toFixed(0)};
        };
        window.__res = () => ({bad, shots: shots.splice(0), samples, ro: ro2, vr: vr2, mode: g.mode});
      }, [J.v, J.ro]);
      let r = {more: true}, guard = 0; while(r.more && guard++ < 200){ r = await p.evaluate(([s]) => window.__run(s, 15000), [STEP]); if(r.T > 900) break; }
      const res = await p.evaluate(() => window.__res());
      res.ro.forEach((k) => rooms.add(k)); res.vr.forEach((k) => pairs.add(k));
      const hard = res.bad.filter((q) => /NaN|text:/.test(q[2]));
      const soft = res.bad.filter((q) => !/NaN|text:/.test(q[2]));
      if(hard.length || errs.length || res.mode !== 'walk') ng++;
      // 明暗・1色は 部屋ごとに まとめて 出す
      const bySeg = {}; for(const q of soft){ const k = q[1] + ' ' + q[2]; (bySeg[k] = bySeg[k] || []).push(q[0]); }
      console.log(`== ${J.name}: mode=${res.mode} T=${r.T}s frames=${res.samples} rooms=${res.ro.filter((k) => (k >= 1 && k <= 10) || (k >= 14 && k <= 23)).join(',')} hard=${hard.length} soft=${soft.length} err=${errs.length}`);
      for(const q of hard.slice(0, 6)) console.log('   HARD', JSON.stringify(q));
      for(const [k, ts] of Object.entries(bySeg).slice(0, 14)) console.log(`   soft room=${k} n=${ts.length} t=${ts[0]}..${ts[ts.length - 1]}`);
      if(errs.length) console.log('   ERR', errs.slice(0, 4).join(' | '));
      res.shots.forEach(([t, k, u]) => fs.writeFileSync(`${OUT}/${J.name}_${t}_r${k}.jpg`, Buffer.from(u.split(',')[1], 'base64')));
    }catch(e){ ng++; console.log('== ' + J.name + ': ERROR ' + String(e).slice(0, 300)); }
    await p.context().close();
  }
  const NORM = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
  console.log(`TOTAL jobs=${JOBS.length} ng=${ng} 通った部屋×しかけ=${[...pairs].filter((q) => NORM.includes(+q.split(':')[0])).length}/200`);
  await b.close();
})();
