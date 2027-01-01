// node tools/autotest/albumload.js : ずかんの 読み込みが 失敗／おそい ときの 動き（OK / NG）
//  ①一度 失敗しても、つながった後に 開き直せば 絵が 出る ②失敗した ときは「読み込めなかった」と 分かる
//  ③読み込みが おそい 間に とじたら、あとから 勝手に まどが 出ない ④続けて 2回 おしても 壊れない
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098;
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  let ng = 0; const check = (name, ok, extra) => { if(!ok) ng++; console.log(ok ? 'OK' : 'NG', name, extra ? JSON.stringify(extra) : ''); };
  const open = async (mode) => {
    const ctx = await b.newContext({viewport: {width: 480, height: 270}, serviceWorkers: 'block'}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    const st = {n: 0, mode};
    await p.route('**/img/pk/index.json', async (route) => { st.n++;
      if(st.mode === 'fail') return route.abort();
      if(st.mode === '503') return route.fulfill({status: 503, body: 'busy'});
      if(st.mode === 'slow'){ await new Promise((r) => setTimeout(r, 2500)); }
      return route.continue(); });
    await p.goto(`http://localhost:${PORT}/dream-frontier/index.html?q=0&tips=0`);
    await p.waitForFunction(() => window.__df && document.getElementById('startBtn').style.display !== 'none', null, {timeout: 90000});
    await p.evaluate(() => { const t = document.querySelector('#areTips .ok'); if(t) t.click(); document.getElementById('startBtn').click(); });
    await p.waitForTimeout(500);
    await p.evaluate(() => { const ui = window.__df.ui; for(let k = 0; k < 60 && ui.dlg; k++) ui.advance(); });
    return {p, ctx, st, errs};
  };
  const look = (p) => p.evaluate(() => { const m = window.__df.ui.el.modal, h = m.querySelector('h2'); return {open: !!window.__df.ui.modal, title: h ? h.textContent : '', imgs: m.querySelectorAll('.album img').length, text: (m.textContent || '').replace(/\s+/g, ' ').slice(0, 90)}; });
  const toAlbum = async (p) => { await p.evaluate(() => { const ui = window.__df.ui, g = window.__df.game; if(ui.modal) ui.close(); ui.showStamps(g); ui.el.modal.querySelector('#dfAlbumBtn').click(); }); };
  for(const mode of ['fail', '503']){
    const {p, ctx, st, errs} = await open(mode);
    await toAlbum(p); await p.waitForTimeout(1200); let s = await look(p);
    check(mode + '：失敗した ことが 分かる', s.open && /読み込めなかった/.test(s.text), s);
    st.mode = 'ok'; await p.evaluate(() => window.__df.ui.close()); await toAlbum(p); await p.waitForTimeout(1500); s = await look(p);
    check(mode + '：つながった後に 開き直すと 絵が 出る', s.open && s.imgs > 100, s);
    check(mode + '：エラーなし', !errs.length, errs);
    await ctx.close();
  }
  { const {p, ctx, errs} = await open('slow');
    await toAlbum(p); await p.waitForTimeout(300); await p.evaluate(() => window.__df.ui.close()); await p.waitForTimeout(3500); const s = await look(p);
    check('おそい：とじた あとに 勝手に まどが 出ない', !s.open, s);
    await toAlbum(p); await p.waitForTimeout(1500); const s2 = await look(p); check('おそい：もう一度 開くと 絵が 出る', s2.open && s2.imgs > 100, s2);
    check('おそい：エラーなし', !errs.length, errs); await ctx.close(); }
  { const {p, ctx, errs} = await open('slow');
    await toAlbum(p); await p.evaluate(() => { const bt = window.__df.ui.el.modal.querySelector('#dfAlbumBtn'); if(bt) bt.click(); }); await p.waitForTimeout(3500); const s = await look(p);
    check('おそい：2回 おしても 絵が 出る', s.open && s.imgs > 100, s); check('2回：エラーなし', !errs.length, errs); await ctx.close(); }
  console.log('NG', ng);
  await b.close();
})();
