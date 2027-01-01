// node tools/autotest/calmchk.js   ⚙の「動きを へらす」「省エネ」を オンにしても、大事な 表示（場所の名前・手荷物けんさ・のりこみの 数字・場面の カード・場面の とかし）が 見えるか
//  ふつうの設定と くらべる。CSSの 動きを 実際の 時間で 測る（PORT=8098、OUT=画像の出力先）
const {chromium} = require('playwright');
const OUT = process.env.OUT || require('os').tmpdir();
const MODES = {normal: {}, calm: {calm: true}, saver: {saver: true}};
(async () => {
const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
let ng = 0;
for(const [mode, set] of Object.entries(MODES)){
  const c = await b.newContext({viewport: {width: 640, height: 360}});
  await c.addInitScript((s) => { try{ localStorage.setItem('are_settings', JSON.stringify(Object.assign({dv: 2, mlook: false}, s))); }catch(_e){} }, set);
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); const g = window.__df.game; g.sv.entered = true; g.entry = null; if(g.ui.dlg){ g.ui.dlg = null; g.ui.el.dlg.classList.remove('on'); } g.ui.close(); });
  const res = {mode};
  // ① 場所の名前
  await p.evaluate(() => window.__df.ui.area('テストの ひろば')); await p.waitForTimeout(1200);
  res.areaOpacity = await p.evaluate(() => +getComputedStyle(document.getElementById('areaName')).opacity);
  await p.screenshot({path: OUT + '/calm_' + mode + '_area.png'});
  await p.waitForTimeout(2600);
  res.areaAfter = await p.evaluate(() => +getComputedStyle(document.getElementById('areaName')).opacity);
  // ② 手荷物けんさ（X線）：1.9秒後に ベルトの 中に 見えている にもつの 数
  await p.evaluate(() => window.__df.ui.xray([{e: '🎒', n: 'かばん'}, {e: '📱', n: 'スマホ'}, {e: '🍬', n: 'あめ'}, {e: '🧢', n: 'ぼうし'}], () => {})); await p.waitForTimeout(1900);
  res.xray = await p.evaluate(() => { const s = document.querySelector('.xrScreen').getBoundingClientRect(); const it = [...document.querySelectorAll('.xrItem')]; return it.filter((e) => { const r = e.getBoundingClientRect(); const x = (r.left + r.right) / 2; return x > s.left && x < s.right && +getComputedStyle(e).opacity > .3; }).length + '/' + it.length; });
  await p.screenshot({path: OUT + '/calm_' + mode + '_xray.png'});
  await p.evaluate(() => window.__df.ui.close());
  // ③ 場面の カード と いろの うすぎぬ（コスモクルーズ）
  res.card = await p.evaluate(async () => { const g = window.__df.game; g.sv.coins = 100000; g.setAuto(false); g._noQueue = true; const a = window.__df.att.find((q) => q.id === 'cosmo'); g.board(a);
    const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0};
    for(let i = 0; i < 4000; i++){ g.update(.05, inp); if(g.ui.dlg) g.ui.advance(); const c = document.querySelector('.dfcard .dfc-nm'); if(c && c.textContent) break; }
    return !!document.querySelector('.dfcard .dfc-nm'); });
  await p.waitForTimeout(1300);
  Object.assign(res, await p.evaluate(() => { const c = [...document.querySelectorAll('.dfcard')].pop(), w = document.querySelector('.dfwash'); return {cardOpacity: c ? +getComputedStyle(c).opacity : null, washOpacity: w ? +(+getComputedStyle(w).opacity).toFixed(2) : null}; }));
  await p.screenshot({path: OUT + '/calm_' + mode + '_cosmo.png'});
  res.err = errs.slice(0, 3);
  // ④ のりこみの 数字（df-board）：本物の 場面を 作って、数字を 出した 直後の 見え方
  res.boardNum = await p.evaluate(async () => { const g = window.__df.game, m = await import('./js/df-board.js'); const a = window.__df.att.find((q) => q.id === 'wheel');
    const sc = new m.BoardScene(g, a, {s: 'move', veh: 'ゴンドラ', ic: '🎡', tail: ''}, false); sc.fire([0, 'n', '2']); await new Promise((r) => setTimeout(r, 300));
    const v = +(+getComputedStyle(sc.num).opacity).toFixed(2); sc.root.remove(); document.body.classList.remove('boarding'); return v; });
  // ⑤ 場面の 切りかえの とかし（ディゾルブ）：まん中の ころに まだ 半とうめいで 残って いること（急な 切りかえに ならない）
  res.xfade = await p.evaluate(async () => { window.__dfXfade(900); await new Promise((r) => setTimeout(r, 450)); const v = +(+getComputedStyle(document.getElementById('dfXf')).opacity).toFixed(2); await new Promise((r) => setTimeout(r, 900)); return [v, +(+getComputedStyle(document.getElementById('dfXf')).opacity).toFixed(2)]; });
  const bad = res.areaOpacity < .9 || res.areaAfter > .1 || res.xray.startsWith('0/') || res.cardOpacity < .9 || res.washOpacity > .7 || res.boardNum < .5 || res.xfade[0] < .15 || res.xfade[0] > .9 || res.xfade[1] > .05 || res.err.length;
  if(bad) ng++;
  console.log(JSON.stringify(res), bad ? 'NG' : 'OK');
  await c.close();
}
console.log('NG', ng);
await b.close();
})();
