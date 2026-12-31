// node tools/autotest/anystate.js [id…] : いろいろな 場面で「いつでも 押せる 操作」を して、固まらないか・こわれないかを 調べる
//  場面(ST)：queue=待ち列を歩く / show=プレーショー / station=のりば / ride=乗車中 / exit=降りて 出口を 歩く
//  操作(ACT)：auto=▶自動を 入れる(P) / autooff=入れて 2秒で 切る / tp=瞬間移動(T) / skip=飛ばす(Delete) / reload=ページを 読み直す
//  ENV: PORT（8098） ST="queue,…" ACT="auto,…"
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098;
const STS = (process.env.ST || 'queue,show,station,ride,exit').split(','), ACTS = (process.env.ACT || 'auto,autooff,tp,skip,reload').split(',');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const ctx = await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'});
  let p = null, errs = [];
  const open = async (clear) => {
    // 1件ごとに 新しい 画面を 開く（同じ 画面を 何百回も 読み直すと、ヘッドレスの メモリが 足りなく なって 落ちる）
    if(clear){ if(p) await p.close(); p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e).slice(0, 160))); }
    await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`);
    if(clear){ await p.evaluate(() => localStorage.clear()); await p.reload(); }
    await p.waitForFunction(() => window.__df && document.getElementById('startBtn').style.display !== 'none', null, {timeout: 60000});
    await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); document.getElementById('startBtn').click(); });
    await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); });
  };
  let ids = process.argv.slice(2);
  await open(true);
  if(!ids.length) ids = await p.evaluate(() => window.__df.att.filter((a) => a.board && a.kind !== 'quest' && a.kind !== 'show').map((a) => a.id));
  let total = 0, bad = 0, none = 0;
  for(const id of ids) for(const st of STS){
    let reached = true;
    for(const act of ACTS){
      if(!reached) break;
      errs = []; await open(true);
      const r = await p.evaluate(([id, st]) => {
        const g = window.__df.game, ui = window.__df.ui; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; g._dfd = g._dfd || 0;
        for(let k = 0; k < 40 && ui.dlg; k++) ui.advance();
        const a = window.__df.att.find((q) => q.id === id); if(!a) return {err: 'noatt'};
        g.setAuto(false); g.board(a);
        const inp = () => ({mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0});
        const at = () => { const R = g.ride;
          if(st === 'queue') return g.mode === 'ride' && R && /^q_/.test(R.a.id) && R.t > 4;
          if(st === 'show') return g.mode === 'ride' && R && /^q_/.test(R.a.id) && R.show && R.t > R.walk + 6;
          if(st === 'station') return g.mode === 'ride' && R && /^stn_/.test(R.a.id) && R.u > 3;
          if(st === 'ride') return g.mode === 'ride' && R && !/^stn_/.test(R.a.id) && R.a.kind !== 'queue' && R.t > 15;
          if(st === 'exit') return g.mode === 'walk' && !R && !!g._xb; };
        let inRide = 0;
        for(let i = 0; i < 40000; i++){ g.update(.05, inp()); if(ui.dlg) ui.advance(); if(g.mode === 'ride') inRide++; if(at()) return {ok: true}; if(g.mode === 'walk' && !g.ride && !g._xb && inRide > 100) break; }
        return {nohit: true};
      }, [id, st]);
      if(r.nohit || r.err){ reached = false; none++; console.log(id, st, '（この 場面は ない）'); break; }
      const before = await p.evaluate(() => { const g = window.__df.game; g.save(); return {coins: g.sv.coins, stamps: Object.keys(g.sv.stamps).length, ride: g.ride && g.ride.a.id}; });
      if(act === 'reload'){ await open(false); }
      const out = await p.evaluate(async ([st, act]) => {
        const g = window.__df.game, ui = window.__df.ui; const bads = [], note = [];
        const inp = () => ({mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0});
        const key = (code) => { dispatchEvent(new KeyboardEvent('keydown', {code, key: code.replace('Key', '').toLowerCase()})); dispatchEvent(new KeyboardEvent('keyup', {code, key: code.replace('Key', '').toLowerCase()})); };
        let n = 0; const step = () => { g.update(.05, inp()); n++; if(ui.dlg) ui.advance(); };
        if(act === 'auto') key('KeyP');
        if(act === 'autooff'){ key('KeyP'); for(let i = 0; i < 40; i++) step(); key('KeyP'); }
        if(act === 'skip') key('Delete');
        if(act === 'tp'){ const m0 = g.mode, x0 = g.x; key('KeyT');
          if(ui.modal){ const bs = [...document.querySelectorAll('.tp button')]; if(m0 !== 'walk') bads.push('乗車中なのに 瞬間移動の まどが 出た'); if(bs.length) bs[bs.length >> 1].click(); if(ui.modal) ui.close(); note.push('とんだ'); }
          else if(m0 === 'walk') note.push('まどが 出ない'); }
        // 歩ける ところへ 戻るまで
        let walk = null, maxStill = 0;
        for(let i = 0; i < 90000; i++){ step(); if(g.mode === 'walk' && !g.ride && !g.dm && !g.tb){ walk = +(i * .05).toFixed(1); break; } if(ui.modal && i % 400 === 399) ui.close(); }
        if(walk === null) bads.push('戻れない mode=' + g.mode + ' ride=' + (g.ride && g.ride.a.id));
        if(act === 'auto'){ // 自動の まま しばらく 進めてから 切る
          for(let i = 0; i < 1200; i++) step(); if(g.auto.on) g.setAuto(false);
          for(let i = 0; i < 90000; i++){ if(g.mode === 'walk' && !g.ride && !g.dm && !g.tb) break; step(); } }
        for(let i = 0; i < 300; i++) step();   // 出口小屋を 出る
        if(ui.modal) ui.close();
        if(g.mode !== 'walk' || g.ride) bads.push('そのあと 戻れない ' + g.mode + ' ' + (g.ride && g.ride.a.id));
        if(!isFinite(g.x) || !isFinite(g.z) || Math.abs(g.x) > 400 || Math.abs(g.z) > 400) bads.push('場所が おかしい ' + g.x + ',' + g.z);
        // 歩けるか
        const x0 = g.x, z0 = g.z; let moved = 0;
        for(const yaw of [g.yaw, g.yaw + Math.PI, g.yaw + Math.PI / 2, g.yaw - Math.PI / 2]){ g.yaw = yaw; for(let i = 0; i < 20; i++){ const q = inp(); q.my = 1; g.update(.05, q); } moved = Math.max(moved, Math.hypot(g.x - x0, g.z - z0)); if(moved > 1) break; }
        if(moved <= 1 && g.mode === 'walk') bads.push('歩けない (' + x0.toFixed(1) + ',' + z0.toFixed(1) + ')');
        const vis = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden');
        const left = vis('.xsk').concat(vis('#dfCap').filter((e) => e.textContent.trim() && +getComputedStyle(e).opacity > .5));
        if(left.length) note.push('表示のこり? ' + left.map((e) => (e.id || e.className) + ':' + e.textContent.trim().slice(0, 20)).join(' / '));
        if(/\briding\b/.test(document.body.className)) bads.push('乗車中の 表示の まま ' + document.body.className);
        // もう一度 乗れるか
        const w = window.__df.att.find((q) => q.id === 'wheel'); g.setAuto(false); g.board(w); let rode = false, back = false;
        for(let i = 0; i < 30000; i++){ step(); if(g.mode === 'ride') rode = true; if(rode && g.mode === 'walk' && !g.ride){ back = true; break; } }
        if(!rode || !back) bads.push('次の 観覧車に 乗れない/戻れない rode=' + rode);
        return {bads, note, walk, coins: g.sv.coins, stamps: Object.keys(g.sv.stamps).length};
      }, [st, act]);
      const bads = out.bads.slice();
      if(out.coins < 0) bads.push('お金が マイナス ' + out.coins);
      if(out.stamps < before.stamps) bads.push('☑が へった ' + before.stamps + '→' + out.stamps);
      if(out.coins < before.coins) bads.push('お金が へった ' + before.coins + '→' + out.coins);
      if(errs.length) bads.push('ERR ' + errs.slice(0, 2).join(' / '));
      total++; if(bads.length) bad++;
      console.log(id, st, act, bads.length ? 'NG' : 'OK', '場面=' + before.ride, '歩けるまで', out.walk, out.note.join(' '), bads.join(' ; '));
    }
  }
  console.log('合計', total, '回、NG', bad, '回（場面なし', none, '）'); await b.close();
})();
