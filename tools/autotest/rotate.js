// node tools/autotest/rotate.js id… : 待ち列・プレーショー・乗車中・降りた後の 途中で 画面の 向きや 大きさを かえて（横→たて→大きい→横）、
//  くずれて いないかを しらべる。①描画の 大きさが 画面と 合うか ②文字の はみ出し ③文字どうしの 重なり（25%以上）④エラー。
//  env: PHASES='queue,ride,exit'  SHOT=画像の 出力先（たて画面の 画像を 保存）  PORT
const {chromium} = require('playwright');
const ids = process.argv.slice(2);
const PHASES = (process.env.PHASES || 'queue,ride,exit').split(',');
const SIZES = [[390, 844], [320, 568], [1024, 768], [844, 390]];
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  let bad = 0, n = 0;
  for(const id of ids){
    for(const phase of PHASES){
      const ctx = await b.newContext({viewport: {width: 844, height: 390}, hasTouch: true, isMobile: true});
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
      await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html');
      await p.waitForFunction(() => window.__dfBoot === 'ready', null, {timeout: 120000});
      await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(600);
      const at = await p.evaluate(([id, phase]) => {
        const t = document.getElementById('areTips'); if(t) t.remove();
        const g = window.__df.game, ui = window.__df.ui; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; g.setAuto(false);
        for(let k = 0; k < 40 && ui.dlg; k++) ui.advance();
        const a = window.__df.att.find((q) => q.id === id); if(!a) return 'noatt';
        const od = ui.dissolve.bind(ui); ui.dissolve = () => true;
        g._noQueue = (phase !== 'queue'); if(phase !== 'queue') g._stnSkip = a.id;
        g.setAuto(true); g.auto.tgt = null; g.auto.wait = 99999;
        g.board(a);
        const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0};
        const step = (sec) => { for(let i = 0; i < sec * 20; i++){ g.update(.05, inp); if(ui.dlg) ui.advance(); if(g.mode === 'walk' && !g.ride && i > 40) break; } };
        if(phase === 'queue') step(25);
        else if(phase === 'ride') step(60);
        else { g.endRide && g.mode === 'ride' && step(5); g.endRide(true); step(12); }
        ui.dissolve = od;
        window.__df.syncStage();
        return g.mode + '/' + (g.ride && g.ride.a ? (g.ride.a.kind === 'queue' ? 'queue' : (g.ride.ph || g.ride.phase || 'ride')) : '-');
      }, [id, phase]);
      const res = [];
      for(const [w, h] of SIZES){
        await p.setViewportSize({width: w, height: h}); await p.waitForTimeout(1300); n++;
        const r = await p.evaluate(() => {
          const W = innerWidth, H = innerHeight, cv = document.getElementById('view'), cr = cv.getBoundingClientRect();
          const out = {canvas: Math.abs(cr.width - W) < 2 && Math.abs(cr.height - H) < 2 && Math.abs(cv.width / cv.height - W / H) < .03, clip: [], ovl: []};
          const vis = (e) => { for(let x = e; x && x !== document.documentElement; x = x.parentElement){ const cs = getComputedStyle(x); if(cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .3) return false; } return true; };
          const nm = (e) => (e.id ? '#' + e.id : (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : e.tagName.toLowerCase())) + '「' + (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 12) + '」';
          const els = [];
          for(const e of document.body.querySelectorAll('*')){
            if(e.id === 'view' || e.tagName === 'SCRIPT' || e.tagName === 'STYLE') continue;
            const rs = []; for(const c of e.childNodes){ if(c.nodeType !== 3 || !c.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(c); for(const q of rg.getClientRects()) if(q.width >= 4 && q.height >= 4) rs.push(q); }
            if(rs.length && vis(e)) els.push({e, rs});
          }
          for(const {e, rs} of els) for(const r of rs){ if(Math.max(-r.left, r.right - W, -r.top, r.bottom - H) > 3){ out.clip.push(nm(e)); break; } }
          for(let i = 0; i < els.length; i++) for(let j = i + 1; j < els.length; j++){
            const A = els[i], B = els[j]; if(A.e.contains(B.e) || B.e.contains(A.e)) continue; let best = 0;
            for(const a of A.rs) for(const c of B.rs){ const x = Math.min(a.right, c.right) - Math.max(a.left, c.left), y = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if(x > 0 && y > 0) best = Math.max(best, x * y / Math.min(a.width * a.height, c.width * c.height)); }
            if(best >= .25) out.ovl.push(nm(A.e) + ' × ' + nm(B.e) + ' ' + best.toFixed(2));
          }
          return out;
        });
        if(!r.canvas || r.clip.length || r.ovl.length) res.push(w + 'x' + h + ' ' + JSON.stringify(r));
        if(process.env.SHOT && (w === 390 || w === 320)) await p.screenshot({path: process.env.SHOT + '/' + id + '_' + phase + '_' + w + '.png'});
      }
      if(res.length || errs.length) bad++;
      console.log(id, phase, at, res.length || errs.length ? 'NG ' + res.join(' | ') + ' ERR ' + JSON.stringify(errs.slice(0, 2)) : 'OK');
      await ctx.close();
    }
  }
  console.log('切りかえ', n, '回／NGの場面', bad);
  await b.close();
})();
