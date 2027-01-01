// node tools/autotest/bgmretry.js : 曲の 読み込みが 一度 失敗しても、少し あとで もとの 曲に もどるか（OK / NG）
//  ずっと 失敗する ときは 電子音の まま あそべて、何度も 読み直し つづけないか
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098, WAIT = +(process.env.WAIT || 27000);
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--autoplay-policy=no-user-gesture-required']});
  let ng = 0; const check = (name, ok, extra) => { if(!ok) ng++; console.log(ok ? 'OK' : 'NG', name, extra ? JSON.stringify(extra) : ''); };
  const run = async (failTimes) => {
    const ctx = await b.newContext({viewport: {width: 480, height: 270}, serviceWorkers: 'block'}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    const seen = {};
    await p.route(/\/bgm\/[^?]*\.mp3/, async (route) => { const u = route.request().url().split('?')[0]; seen[u] = (seen[u] || 0) + 1; return seen[u] <= failTimes ? route.abort() : route.continue(); });
    await p.goto(`http://localhost:${PORT}/dream-frontier/index.html?q=0&tips=0`);
    await p.waitForFunction(() => window.__df && document.getElementById('startBtn').style.display !== 'none', null, {timeout: 90000});
    await p.click('#startBtn');
    await p.evaluate(() => { const t = document.querySelector('#areTips .ok'); if(t) t.click(); const ui = window.__df.ui, g = window.__df.game; for(let k = 0; k < 60 && ui.dlg; k++) ui.advance(); if(g.entry) g.finishEntry(true); });
    const look = () => p.evaluate(() => { const a = window.__dfMusicEl && window.__dfMusicEl(); return a ? {src: a.currentSrc.split('/').slice(-2).join('/'), playing: !a.paused, t: +a.currentTime.toFixed(1)} : null; });
    await p.waitForTimeout(3000); const early = await look();
    await p.waitForTimeout(WAIT); const late = await look();
    await ctx.close();
    return {early, late, requests: Object.entries(seen).map(([u, n]) => u.split('/').slice(-2).join('/') + ' x' + n), max: Math.max(0, ...Object.values(seen)), errs};
  };
  const base = await run(0); console.log(JSON.stringify(base));
  check('失敗なし：曲が 鳴る', !!(base.late && base.late.playing), base.late);
  const one = await run(1); console.log(JSON.stringify(one));
  check('1回 失敗：少し あとで もとの 曲が 鳴る', !!(one.late && one.late.playing), {early: one.early, late: one.late});
  check('1回 失敗：エラーなし', !one.errs.length, one.errs);
  const all = await run(99); console.log(JSON.stringify(all));
  check('ずっと 失敗：エラーなし', !all.errs.length, all.errs);
  check('ずっと 失敗：読み直しは ときどきだけ（' + Math.round((WAIT + 3000) / 1000) + '秒で 4回まで）', all.max <= 4, {max: all.max});
  console.log('NG', ng);
  await b.close();
})();
