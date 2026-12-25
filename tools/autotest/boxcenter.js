// node tools/autotest/boxcenter.js : 模型の 箱の 置き方の まちがいを さがす（2026-12-25）。
//  box(x, y, z, はば, たかさ, おくゆき) の x・z は「箱の まんなか」。左はし・手前はしの つもりで 書くと、部品が ずれて ばらばらに 見える。
//  次の 2つを 出す：① x = -はば/2（左はし指定の 形）② 同じ 大きさの 箱 2つが「左はし指定なら 左右対称」になる 組。
//  当たっていても まちがいとは 限らない（下の OKLIST と 文字の 模型 sx_g_ は はぶく）。出たら 画面で 見て たしかめる。  ENV: PORT（8098）
const {chromium} = require('playwright');
const OKLIST = ['gh_curtain', 'sk_tv', 'sk_pc', 'db_pc', 'sf_cat', 'kwRaft', 'kwBread', 'gh_cand', 'cs3_stall', 'tw_lobby'];   // 2026-12-25 に 見て 問題なし
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  const p = await b.newPage({viewport: {width: 320, height: 180}}); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(2000);
  await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(6000);
  const r = await p.evaluate((OK) => { const W = window.__df.world, out = [];
    for(const [n, m] of Object.entries(W.models)){ if(/^sx_g_/.test(n) || OK.includes(n)) continue; const bx = m.prims.filter((q) => q.t === 'b'), hit = [];
      for(const q of bx) if(!(q.ry || q.rx || q.rz) && q.w > .12 && Math.abs(q.x) > .05 && Math.abs(q.x + q.w / 2) < .012) hit.push(['左はし', +q.x.toFixed(2), q.w, +q.y.toFixed(2), q.c]);
      for(let i = 0; i < bx.length; i++) for(let j = i + 1; j < bx.length; j++){ const a = bx[i], c = bx[j]; if(Math.abs(a.w - c.w) > 1e-6 || Math.abs(a.y - c.y) > 1e-6 || Math.abs((a.z || 0) - (c.z || 0)) > 1e-6 || a.w < .1) continue;
        if(Math.abs(a.x + c.x + a.w) < .012 && Math.abs(a.x + c.x) > .05 && Math.abs(a.x - c.x) > .05) hit.push(['対', +a.x.toFixed(2), +c.x.toFixed(2), a.w, a.c]); }
      if(hit.length) out.push(n + ' ' + JSON.stringify(hit.slice(0, 3))); }
    return {n: Object.keys(W.models).length, out}; }, OKLIST);
  console.log('模型 ' + r.n + ' こ、あやしい ' + r.out.length + ' こ' + (errs.length ? ' ERR ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(r.out.join('\n'));
  await b.close();
})();
