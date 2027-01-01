// node tools/autotest/modalbtn.js   どの まど（メニュー・そうさ説明・スタンプちょう・まち時間ひょう・しょうめいしょ・きんこ・瞬間移動・手荷物けんさ・お店）でも、
//  開いた ときに「とじる」ボタンが 切れずに 全部 見えるか（小さい 画面・「文字を大きく」も）。ENV: PORT, VPS, BIG=1, OUT=画像の出力先（NG だけ）
const {chromium} = require('playwright');
const VPS = (process.env.VPS || '568x320,667x375,844x390,320x568,390x844,1280x720').split(',').map((s) => s.split('x').map(Number));
(async () => {
const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
let ng = 0, n = 0;
for(const [w, h] of VPS){
  const tch = w <= 900;
  const c = await b.newContext({viewport: {width: w, height: h}, hasTouch: tch, isMobile: tch});
  await c.addInitScript((big) => { try{ localStorage.setItem('are_settings', JSON.stringify({dv: 2, big})); }catch(_e){} }, !!process.env.BIG);
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); const g = window.__df.game; g.sv.entered = true; g.entry = null; if(g.ui.dlg){ g.ui.dlg = null; g.ui.el.dlg.classList.remove('on'); } g.ui.close(); });
  const bad = [];
  for(const name of ['menu', 'help', 'stamps', 'waits', 'cert', 'keypad', 'teleport', 'xray', 'album', 'shop']){
    const r = await p.evaluate(async (name) => { const g = window.__df.game, ui = g.ui; ui.close();
      if(name === 'menu') ui.menu(g, new Proxy({}, {get: () => () => 'クラシック'}));
      else if(name === 'help') ui.help(); else if(name === 'stamps') ui.showStamps(g); else if(name === 'waits') ui.showWaits(g);
      else if(name === 'cert') ui.cert(g); else if(name === 'keypad') ui.keypad(() => false); else if(name === 'teleport') ui.showTeleport(g, () => {});
      else if(name === 'xray') ui.xray([{e: '🎒', n: 'かばん'}, {e: '📱', n: 'スマホ'}, {e: '🍬', n: 'あめ'}, {e: '🧢', n: 'ぼうし'}], () => {});
      else if(name === 'album'){ const m = await import('./js/df-album.js'); await m.openAlbum(ui, g); }
      else if(name === 'shop'){ const m = await import('./js/df-x-shops.js'), u = await import('./js/df-shop-ui.js'); const s = (m.SHOPS || m.shops || [])[0]; const fn = u.openShop || u.showShop || u.shopMenu; if(!s || !fn) return {skip: 'no shop api'}; fn(g, s); for(let i = 0; i < 20 && ui.dlg; i++) ui.advance(); }
      await new Promise((r) => setTimeout(r, 250));
      const card = document.querySelector('#modal .card'), x = document.getElementById('mClose'); if(!card || !x) return {skip: 'no window'};
      const a = x.getBoundingClientRect(), k = card.getBoundingClientRect();
      const ok = a.top >= Math.max(0, k.top) - .5 && a.bottom <= Math.min(innerHeight, k.bottom) + .5 && a.left >= 0 && a.right <= innerWidth + .5 && a.height > 10;
      return {ok, btn: [Math.round(a.top), Math.round(a.bottom)], card: [Math.round(k.top), Math.round(k.bottom)], sh: card.scrollHeight - card.clientHeight}; }, name);
    if(r.skip){ bad.push(name + ':' + r.skip); continue; }
    n++; if(!r.ok){ ng++; bad.push(name + ' とじる' + JSON.stringify(r.btn) + ' まど' + JSON.stringify(r.card) + ' はみ' + r.sh); if(process.env.OUT) await p.screenshot({path: process.env.OUT + '/mb_' + name + '_' + w + 'x' + h + '.png'}); }
  }
  console.log(w + 'x' + h + (process.env.BIG ? ' big' : ''), bad.length ? bad.join(' | ') : 'ぜんぶ見える', errs.length ? 'ERR ' + errs[0] : '');
  await c.close();
}
console.log('調べた', n, 'NG', ng);
await b.close();
})();
