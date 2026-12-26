// node tools/autotest/dupmodels.js ：世界を 作るとき、同じ名前の 形（model）が 2回 定義されて 中身が 変わっていないかを 調べる
//   同じ名前を もう一度 定義すると 中身が 上書き（空にも）される。2026-12-26：AI学園の 本が 出ない・警察署に パトカーが 立つ の 2件を 見つけた。
//   「同じ中身」の 作り直し（季節の 飾りなど）は 数えるだけで NG に しない。空の 形・中身の ちがう 二重定義が NG。  ENV: PORT
const {chromium} = require('playwright');
(async () => {
    const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']});
    const cx = await b.newContext({viewport: {width: 320, height: 180}, serviceWorkers: 'block'}); const p = await cx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
    await p.route('**/dream-frontier/js/df-world.js*', async (route) => {
        const r = await route.fetch(); let s = await r.text();
        const old = 'const model = (id, o) => models[id] = Object.assign({prims: []}, o || {});';
        if(!s.includes(old)) errs.push('df-world.js の model() の 行が 変わっている。この 道具を 直すこと');
        s = s.replace(old, 'const model = (id, o) => { if(models[id]) (window.__dups = window.__dups || []).push([id, (new Error().stack.split("\\n")[2] || "").replace(/.*\\/js\\//, "").replace(/\\)$/, ""), models[id]]); return models[id] = Object.assign({prims: []}, o || {}); };');
        await route.fulfill({response: r, body: s});
    });
    await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(4000);
    const out = await p.evaluate(() => {
        const w = window.__df.world, D = window.__dups || [];
        const diff = D.filter(([id, , old]) => JSON.stringify(old.prims) !== JSON.stringify(w.models[id].prims)).map(([id, where, old]) => [id, old.prims.length, w.models[id].prims.length, where]);
        const empty = Object.keys(w.models).filter((k) => !w.models[k].prims.length);
        return {models: Object.keys(w.models).length, dups: D.length, diff, empty};
    });
    console.log('形 ' + out.models + '種類、二重定義 ' + out.dups + '回');
    console.log('中身が 変わった 二重定義:', JSON.stringify(out.diff));
    console.log('中身が 空の 形:', JSON.stringify(out.empty));
    console.log('ERR', JSON.stringify(errs.slice(0, 5)));
    console.log(out.diff.length || out.empty.length || errs.length ? 'NG' : 'OK');
    await b.close();
    process.exit(out.diff.length || out.empty.length || errs.length ? 1 : 0);
})();
