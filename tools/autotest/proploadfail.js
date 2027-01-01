// node tools/autotest/proploadfail.js : 園内の絵（立て絵・建物の正面）の 読み込みが 一度／二度 失敗しても、
//  ページを 開き直さずに 絵が そろうか（OK / NG）。ずっと 失敗する 絵が あっても、ゲームが 始まるかも 調べる
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098;
const HIT = /\/img\/(prop|bld|chara)\/(shop_1|shop_2|gate_front|manor_front|tree_round|tree_cone|lamp_plaza|sign_wheel|sign_ghost|stall_toy|cos_base_f|cheese_gate|crystal_blue|bench|staff_aurora_f|staff_aurora_l)\.webp/;
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
  let ng = 0; const check = (name, ok, extra) => { if(!ok) ng++; console.log(ok ? 'OK' : 'NG', name, extra ? JSON.stringify(extra) : ''); };
  const run = async (label, failTimes) => {
    const ctx = await b.newContext({viewport: {width: 480, height: 270}, serviceWorkers: 'block'}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    const seen = {};
    await p.route(HIT, async (route) => { const u = route.request().url(); seen[u] = (seen[u] || 0) + 1; return seen[u] <= failTimes ? route.abort() : route.continue(); });
    const t0 = Date.now();
    await p.goto(`http://localhost:${PORT}/dream-frontier/index.html?q=0&tips=0`);
    await p.waitForFunction(() => window.__df && document.getElementById('startBtn').style.display !== 'none', null, {timeout: 90000});
    const boot = ((Date.now() - t0) / 1000).toFixed(1);
    const r = await p.evaluate(async () => { const P = await import('./js/df-props.js'), W = window.__df.world; const names = ['bld/shop_1', 'bld/shop_2', 'bld/gate_front', 'bld/manor_front', 'prop/tree_round', 'prop/tree_cone', 'prop/lamp_plaza', 'prop/sign_wheel', 'prop/sign_ghost', 'bld/stall_toy', 'chara/cos_base_f', 'prop/cheese_gate', 'prop/crystal_blue', 'prop/bench'];
      const count = {}; for(const d of (W.props || [])) count[d.img] = (count[d.img] || 0) + 1;
      return {ready: names.filter((n) => P.propReady(n)).length, total: names.length, placed: names.filter((n) => count[n]).length, props: (W.props || []).length}; });
    // 人の絵（4方向）も：呼んで、少し まつ
    const person = await p.evaluate(async () => { const S = await import('./js/df-sprites.js'); S.spriteReady('staff_aurora'); await new Promise((res) => setTimeout(res, 3500)); return S.spriteReady('staff_aurora'); });
    await ctx.close();
    return {label, boot: +boot, tries: Math.max(0, ...Object.values(seen)), ...r, person, errs};
  };
  const base = await run('失敗なし', 0); console.log(JSON.stringify(base));
  for(const n of [1, 2]){
    const s = await run(n + '回 失敗', n); console.log(JSON.stringify(s));
    check(s.label + '：絵が そろう', s.ready === base.ready, {ready: s.ready, base: base.ready});
    check(s.label + '：公園の かざりの 数が 同じ', s.props === base.props && s.placed === base.placed, {props: s.props, base: base.props});
    check(s.label + '：人の絵も そろう', s.person === true);
    check(s.label + '：エラーなし', !s.errs.length, s.errs);
  }
  const s = await run('ずっと 失敗', 99); console.log(JSON.stringify(s));
  check('ずっと 失敗：ゲームは 始まる', !s.errs.length, s.errs);
  check('ずっと 失敗：何度も 読み直し つづけない（4回まで）', s.tries <= 4, {tries: s.tries});
  console.log('NG', ng);
  await b.close();
})();
