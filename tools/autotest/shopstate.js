// node tools/autotest/shopstate.js [お店id…] : お店の 中／カウンターの まど／あいさつの せりふ の ときに、
//  キー（T・P・Delete・M・Insert・Esc）やメニューの項目、読み直し、はじめから をして、固まらないか・外へ出たときに 歩けるかを 調べる。
//  本物の 画面の ループと 本物の キー入力を 使う（ENV: PORT, ST="inside,counter,greet", ACT=…）
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098;
const STS = (process.env.ST || 'inside,counter,greet').split(',');
const ACTS = (process.env.ACT || 'KeyT,KeyP,Delete,KeyM,Insert,Escape,m:stamps,m:waits,m:help,m:save,m:tp,m:auto,reload,reset').split(',');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const ctx = await b.newContext({viewport: {width: 480, height: 270}, serviceWorkers: 'block'});
  const p = await ctx.newPage(); let errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  const wait = (ms) => p.waitForTimeout(ms);
  const start = async () => {
    await p.waitForFunction(() => window.__df && document.getElementById('startBtn').style.display !== 'none', null, {timeout: 90000});
    await p.evaluate(() => { const t = document.querySelector('#areTips .ok'); if(t) t.click(); document.getElementById('startBtn').click(); const u = document.querySelector('#areTips .ok'); if(u) u.click(); });   // 案内カードは「わかった！」で 閉じる（消すと キーが 止まったまま）
    await wait(500);
  };
  const open = async () => { await p.goto(`http://localhost:${PORT}/dream-frontier/index.html?q=0&tips=0`); await p.evaluate(() => localStorage.clear()); await p.reload(); await start(); };
  await open();
  let ids = process.argv.slice(2);
  if(!ids.length) ids = await p.evaluate(async () => (await import('./js/df-x-shops.js')).SHOPS.map((s) => s.id));
  let n = 0, bad = 0;
  for(const id of ids) for(const st of STS) for(const act of ACTS){
    errs = []; await open();
    const r0 = await p.evaluate(async ([id, st]) => {
      const S = await import('./js/df-x-shops.js'), g = window.__df.game, ui = window.__df.ui, s = S.shopById(id);
      for(let k = 0; k < 60 && ui.dlg; k++) ui.advance();
      if(g.entry) g.finishEntry(true); g.sv.entered = true; g.sv.coins = 5000; g.setAuto(false);
      let ok = false; for(const [dx, dz] of [[0, 6], [0, -6], [6, 0], [-6, 0]]){ g.x = s.x + dx; g.z = s.z + dz; g.scan(); if(g.near && g.near.kind === 'shop' && g.near.s.id === id){ ok = true; break; } }
      if(!ok) return {skip: 'はいるが出ない'};
      g.interact();
      const inside = !!g.inShop;
      if(!inside && st === 'inside') return {skip: '中のないお店'};
      if(st === 'counter'){ if(inside){ const I = window.__shopint.INT[id]; g.x = I.counter.x; g.z = I.counter.z; g.scan(); g.interact(); } for(let k = 0; k < 20 && ui.dlg; k++) ui.advance(); if(!ui.modal) return {skip: 'まどが出ない'}; }
      if(st === 'greet'){ if(inside){ const I = window.__shopint.INT[id]; g.x = I.counter.x; g.z = I.counter.z; g.scan(); g.interact(); } if(!ui.dlg) return {skip: 'せりふが出ない'}; }
      g.save();
      return {inside, coins: g.sv.coins};
    }, [id, st]);
    if(r0.skip){ continue; }
    n++;
    await wait(300);
    if(act.startsWith('m:')){
      await p.keyboard.press('KeyM'); await wait(400);
      const did = await p.evaluate((m) => { const e = document.querySelector('#modal [data-m="' + m + '"]'); if(e){ e.click(); return true; } return false; }, act.slice(2));
      if(!did){ /* まどや せりふが 出ている ときは メニューは 開かない */ }
      await wait(500);
      if(act === 'm:tp') await p.evaluate(() => { const bs = [...document.querySelectorAll('#modal .tp button')]; if(bs.length) bs[bs.length >> 1].click(); });
    }else if(act === 'reload'){ await p.reload(); await start(); }
    else if(act === 'reset'){
      await p.keyboard.press('KeyM'); await wait(400);
      const did = await p.evaluate(() => { const e = document.querySelector('#modal [data-m="reset"]'); if(e){ e.click(); return true; } return false; });
      if(did){ await wait(300); await Promise.all([p.waitForNavigation({timeout: 30000}).catch(() => {}), p.evaluate(() => { const bs = [...document.querySelectorAll('#modal [data-ch]')]; if(bs.length) bs[bs.length - 1].click(); })]); await start(); }
    }
    else { await p.keyboard.press(act); await wait(500); if(act === 'KeyT') await p.evaluate(() => { const bs = [...document.querySelectorAll('#modal .tp button')]; if(bs.length) bs[bs.length >> 1].click(); }); }
    await wait(600);
    // まど・せりふを とじて、歩けるか
    await p.evaluate(() => { const g = window.__df.game, ui = window.__df.ui; if(g.auto.on) g.setAuto(false); for(let k = 0; k < 10; k++){ if(ui.modal) ui.close(); for(let j = 0; j < 60 && ui.dlg; j++) ui.advance(); } });
    await wait(400);
    const out = await p.evaluate(() => {
      const g = window.__df.game, ui = window.__df.ui, bads = [];
      const inp = () => ({mx: 0, my: 1, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0});
      if(ui.modal || ui.dlg) bads.push('まど/せりふが のこる');
      if(g.mode !== 'walk' || g.ride) bads.push('歩きで ない ' + g.mode);
      const x0 = g.x, z0 = g.z, yaw0 = g.yaw, sh = !!g.inShop; let moved = 0;
      for(const yaw of [yaw0, yaw0 + Math.PI, yaw0 + Math.PI / 2, yaw0 - Math.PI / 2]){ g.x = x0; g.z = z0; g.yaw = yaw; for(let i = 0; i < 16; i++) g.update(.05, inp()); moved = Math.max(moved, Math.hypot(g.x - x0, g.z - z0)); if(moved > 1) break; if(!!g.inShop !== sh) break; }
      g.x = x0; g.z = z0; g.yaw = yaw0;
      if(moved <= 1) bads.push('歩けない (' + x0.toFixed(1) + ',' + z0.toFixed(1) + ') shop=' + sh);
      if(!g.inShop){ const W = g.world.bounds; if(x0 < W.x0 - .5 || x0 > W.x1 + .5 || z0 < W.z0 - .5 || z0 > W.z1 + .5) bads.push('外の はずが 公園の外 ' + x0.toFixed(1) + ',' + z0.toFixed(1)); }
      let sv = null; try{ sv = JSON.parse(localStorage.getItem((window.__dfKey) || 'x')); }catch(_e){}
      return {bads, inShop: sh, pos: [+x0.toFixed(1), +z0.toFixed(1)], saved: g.sv.pos, coins: g.sv.coins, bounds: g.world.bounds};
    });
    // 保存されている 場所が お店の 中（公園の外）に なって いないか
    const W = out.bounds; if(out.saved && (out.saved[0] < W.x0 - .5 || out.saved[0] > W.x1 + .5 || out.saved[1] < W.z0 - .5 || out.saved[1] > W.z1 + .5)) out.bads.push('保存の場所が 公園の外 ' + out.saved.map((v) => v.toFixed(1)));
    if(errs.length) out.bads.push('エラー ' + errs[0]);
    if(out.bads.length){ bad++; console.log('NG', id, st, act, out.bads.join(' / '), 'inShop=' + out.inShop, out.pos); }
    else if(process.env.V) console.log('ok', id, st, act, 'inShop=' + out.inShop, out.pos, out.coins);
  }
  console.log('件数', n, 'NG', bad);
  await b.close();
})();
