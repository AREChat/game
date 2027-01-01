// node tools/autotest/dlgfit.js   会話の まど（案内人の「詳しく聞く」など、いちばん 長い せりふ）が、小さい 画面・「文字を大きく」でも 画面の 中に 全部 出るか。ENV: PORT, VPS, OUT=NGの画像
const {chromium} = require('playwright');
const VPS = (process.env.VPS || '568x320,667x375,844x390,320x568,390x844').split(',').map((s) => s.split('x').map(Number));
(async () => {
const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
let ng = 0, n = 0;
for(const [w, h] of VPS) for(const big of [false, true]) for(const touch of [true, false]){
  if(!touch && Math.min(w, h) < 500) continue;
  const c = await b.newContext({viewport: {width: w, height: h}, hasTouch: touch, isMobile: touch});
  await c.addInitScript((v) => { try{ localStorage.setItem('are_settings', JSON.stringify({dv: 2, big: v})); }catch(_e){} }, big);
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); const g = window.__df.game; g.sv.entered = true; g.entry = null; g.ui.close(); });
  const r = await p.evaluate(async () => { const g = window.__df.game, ui = g.ui, att = window.__df.att, D = await import('./js/df-data.js');
    // 実際に 出る せりふ：案内人の 説明（1文ずつ）・入園の スタッフ・お店の あいさつ・ナビ。いちばん 長い 20こを ためす
    const S = await import('./js/df-x-shops.js');
    const texts = []; for(const [id, G] of Object.entries(D.GUIDES)) for(const t of G.about) texts.push([id, t]);
    for(const s of S.SHOPS) texts.push([s.id, s.greet]);
    for(const k of Object.keys(D)) if(/^ENTRY/.test(k)) for(const t of D[k]) texts.push([k, t]);
    for(const [id] of Object.entries(D.GUIDES)) texts.push([id + ' hello', 'こちらは「' + att.find((q) => q.id === id)?.n + '」です。']);
    texts.sort((x, y) => y[1].length - x[1].length); texts.splice(20);
    const bad = []; let count = 0;
    for(const [id, t] of texts){
      ui.dlg = null; ui.say('こちらの 案内の ひと', [t, t], () => {}); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const d = document.getElementById('dlg'), q = d.getBoundingClientRect(), tx = document.getElementById('dlgText'); count++;
      if(q.top < -1 || q.bottom > innerHeight + 1 || q.left < -1 || q.right > innerWidth + 1 || tx.scrollHeight > tx.clientHeight + 2 && getComputedStyle(tx).overflowY !== 'auto') bad.push([id, t.length, Math.round(q.top), Math.round(q.bottom), t]);
    }
    ui.dlg = null; document.getElementById('dlg').classList.remove('on');
    return {bad, count, longest: texts[0] && [texts[0][0], texts[0][1].length]}; });
  n += r.count; ng += r.bad.length;
  if(r.bad.length && process.env.OUT){ await p.evaluate((t) => { window.__df.game.ui.say('こちらの 案内の ひと', [t, t], () => {}); }, r.bad[0][4]); await p.waitForTimeout(300); await p.screenshot({path: process.env.OUT + '/dlg_' + w + 'x' + h + (big ? 'b' : '') + (touch ? 't' : '') + '.png'}); }
  console.log(w + 'x' + h + (big ? ' big' : '') + (touch ? ' touch' : ''), 'せりふ', r.count, 'いちばん長い', JSON.stringify(r.longest), r.bad.length ? 'NG ' + r.bad.length + ' ' + JSON.stringify(r.bad.slice(0, 3)) : 'OK', errs.length ? 'ERR ' + errs[0] : '');
  await c.close();
}
console.log('調べた', n, 'NG', ng);
await b.close();
})();
