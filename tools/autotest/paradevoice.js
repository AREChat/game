// node tools/autotest/paradevoice.js : パレード（180秒）の あいだ 広場に 立ち、実況の 声が 1本ずつ 1回だけ 鳴るかを 数える。
//  始める 時の ゲーム内時計を ずらして 何通りも 試す（声の 区切りが 時計に 左右されて いないか）。
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098;
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const ctx = await b.newContext({viewport: {width: 480, height: 270}, serviceWorkers: 'block'}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/dream-frontier/index.html?q=0&tips=0`);
  await p.waitForFunction(() => window.__df && document.getElementById('startBtn').style.display !== 'none', null, {timeout: 90000});
  const res = await p.evaluate(async () => {
    const V = await import('./js/df-voice.js'), W = await import('./js/df-walkvoice.js'), g = window.__df.game, ui = window.__df.ui;
    const out = [];
    for(let off = 0; off < 150; off += 5){
      W.wvReset(); V.voiceReset();
      g.mode = 'walk'; g.ride = null; g.entry = null; g.x = 0; g.z = 17; g.t = 1000 + off;
      for(let k = 0; k < 40 && ui.dlg; k++) ui.advance();
      // パレードの 前（鳴らない はず）→ 180秒 → 後
      g._paradeSec = 10 * 3600 - 2; for(let i = 0; i < 40; i++){ g.t += .05; W.wvTick(g); }
      for(let i = 0; i < 3700; i++){ g._paradeSec = 10 * 3600 + i * .05 - .001; g.t += .05; W.wvTick(g); }
      const ids = V.voiceState().log.map((x) => x.file), c = {}; ids.forEach((f) => c[f] = (c[f] || 0) + 1);
      out.push({off, n: ids.length, kinds: Object.keys(c).length, dup: Object.keys(c).filter((k) => c[k] > 1)});
    }
    // 次の 回の パレードでも また 鳴るか：①あいだに 歩いた ②あいだ ずっと 乗り物に 乗っていて「終わった」を 見ていない
    const run = (h) => { for(let i = 0; i < 3700; i++){ g._paradeSec = h * 3600 + i * .05 - .001; g.t += .05; W.wvTick(g); } };
    const next = {};
    for(const name of ['aruita', 'notteita']){
      W.wvReset(); V.voiceReset(); g.t = 5000; run(10);
      const realNow = Date.now;
      if(name === 'aruita'){ g._paradeSec = 10 * 3600 + 400; for(let i = 0; i < 20; i++){ g.t += .05; W.wvTick(g); } }
      else { Date.now = () => realNow() + 7200 * 1000; }
      const before = V.voiceState().log.length; run(12); Date.now = realNow;
      next[name] = [before, V.voiceState().log.length - before];
    }
    g._paradeSec = null; return {out, next};
  });
  const dup = res.out.filter((r) => r.dup.length), short = res.out.filter((r) => r.kinds < 6), nx = Object.values(res.next).every((v) => v[0] === 6 && v[1] === 6);
  console.log('次の 回の パレード（[1回目の本数, 2回目の本数]）', JSON.stringify(res.next));
  console.log('試した 時計の ずれ', res.out.length, '通り ／ 同じ せりふが 2回 鳴った', dup.length, '通り ／ 6本 そろわなかった', short.length, '通り', errs.length ? 'ERR ' + errs[0] : '');
  for(const r of dup.slice(0, 5)) console.log('  ずれ', r.off, '鳴った数', r.n, '2回', r.dup.join(','));
  for(const r of short.slice(0, 5)) console.log('  ずれ', r.off, '種類', r.kinds);
  console.log(dup.length || short.length || !nx || errs.length ? 'NG' : 'OK');
  await b.close();
})();
