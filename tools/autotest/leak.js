// node tools/autotest/leak.js [周の数] [id…] ：同じページで 何周も 乗って、たまっていく ものが ないかを 調べる
//   描く部品（GL の バッファ・テクスチャ・VAO）、画面の部品（DOM）、window/document の 受け付け（addEventListener）、
//   くり返しタイマー（setInterval）、JavaScript の メモリ（ごみ集めの あと）を、周ごとに 数える。
//   2周目より 3周目が ふえ続けて いたら「漏れ」の 疑い。1周目の ふえは、初めて 使う 物を 作っている ぶん。
//   ENV: PORT / EVERY（何ステップごとに 1コマ 描くか。1ステップ＝ゲーム内 0.1秒）
const {chromium} = require('playwright');
const ROUNDS = +process.argv[2] || 3;
const IDS = process.argv.slice(3);
(async () => {
    const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--autoplay-policy=no-user-gesture-required']});
    const p = await b.newPage({viewport: {width: 320, height: 180}});
    const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
    await p.addInitScript(() => {
        const C = window.__leak = {buf: 0, tex: 0, vao: 0, iv: new Set(), ls: new Map()};
        const P = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype;
        if(P){
            const live = {buf: new Set(), tex: new Set(), vao: new Set()};
            const wrap = (k, mk, rm) => { const om = P[mk], od = P[rm]; P[mk] = function(){ const o = om.apply(this, arguments); live[k].add(o); C[k] = live[k].size; return o; }; P[rm] = function(o){ live[k].delete(o); C[k] = live[k].size; return od.call(this, o); }; };
            wrap('buf', 'createBuffer', 'deleteBuffer'); wrap('tex', 'createTexture', 'deleteTexture'); wrap('vao', 'createVertexArray', 'deleteVertexArray');
        }
        const osi = window.setInterval, oci = window.clearInterval;
        window.setInterval = function(){ const id = osi.apply(this, arguments); C.iv.add(id); return id; };
        window.clearInterval = function(id){ C.iv.delete(id); return oci.call(this, id); };
        const oa = EventTarget.prototype.addEventListener, or = EventTarget.prototype.removeEventListener;
        const nameOf = (t) => t === window ? 'window' : t === document ? 'document' : t === document.body ? 'body' : null;
        const fid = new WeakMap(); let n = 0;
        const key = (t, type, fn, opt) => { if(!fid.has(fn)) fid.set(fn, ++n); return nameOf(t) + '|' + type + '|' + fid.get(fn) + '|' + !!(opt === true || (opt && opt.capture)); };
        EventTarget.prototype.addEventListener = function(type, fn, opt){ if(nameOf(this) && fn && (typeof fn === 'function' || typeof fn === 'object') && !(opt && opt.once)) C.ls.set(key(this, type, fn, opt), 1); return oa.call(this, type, fn, opt); };
        EventTarget.prototype.removeEventListener = function(type, fn, opt){ if(nameOf(this) && fn) C.ls.delete(key(this, type, fn, opt)); return or.call(this, type, fn, opt); };
    });
    const cdp = await p.context().newCDPSession(p);
    await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(3000);
    await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(2000);
    await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); });
    const ids = IDS.length ? IDS : await p.evaluate(() => ['wheel', 'sky', 'drop', 'mine', 'ghost', 'splash', 'safari', 'yarisugi', 'aigaku', 'ship', 'cosmo', 'worldjet', 'sweets', 'aurora', 'loop', 'cheese', 'meiji', 'kiki', 'shoku', 'devil'].filter((i) => window.__df.att.some((a) => a.id === i)));
    const measure = async (label) => {
        await p.waitForTimeout(8000);   // あとで 消える 部品（数秒の タイマー）を 待つ
        await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage');
        const heap = (await cdp.send('Runtime.getHeapUsage')).usedSize;
        const m = await p.evaluate(() => { const C = window.__leak; const tags = {}; for(const e of document.getElementsByTagName('*')){ const k = e.tagName + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : ''); tags[k] = (tags[k] || 0) + 1; } return {buf: C.buf, tex: C.tex, vao: C.vao, dom: document.getElementsByTagName('*').length, listeners: C.ls.size, intervals: C.iv.size, tags, ls: [...C.ls.keys()].map((k) => k.split('|').slice(0, 2).join(' '))}; });
        m.heapMB = +(heap / 1048576).toFixed(1); m.label = label;
        return m;
    };
    const ms = [await measure('start')];
    console.log(JSON.stringify({label: 'start', buf: ms[0].buf, tex: ms[0].tex, vao: ms[0].vao, dom: ms[0].dom, listeners: ms[0].listeners, intervals: ms[0].intervals, heapMB: ms[0].heapMB}));
    for(let r = 1; r <= ROUNDS; r++){
        const bad = [];
        for(const id of ids){
            const res = await p.evaluate(async ([id, EVERY]) => {
                const g = window.__df.game, ui = window.__df.ui, B = window.__df.B; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; if(ui.modal) ui.close();
                const a = window.__df.att.find((q) => q.id === id); g.setAuto(true); g.auto.tgt = null; g.auto.wait = 99999; g.auto.certPending = false; g._noQueue = false; g._wk = null;
                g.board(a);
                const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0};
                let seen = false, still = 0, frames = 0;
                for(let i = 0; i < 40000; i++){
                    g.update(.1, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close();
                    if(i % EVERY === 0){ window.__df.syncStage(); ui.hud(g); B.frame(g.camera(), g.env(), g.dyn(g.t), g.t); frames++; }
                    if(g.mode === 'ride') seen = true;
                    if(seen && g.mode === 'walk' && g.ride == null){ if(++still > 3) break; } else still = 0;
                }
                window.__df.syncStage();
                return {mode: g.mode, frames};
            }, [id, +(process.env.EVERY || 40)]);
            if(res.mode !== 'walk') bad.push(id + ':' + res.mode);
            await p.waitForTimeout(400);
        }
        const m = await measure('round' + r); ms.push(m);
        console.log(JSON.stringify({label: m.label, buf: m.buf, tex: m.tex, vao: m.vao, dom: m.dom, listeners: m.listeners, intervals: m.intervals, heapMB: m.heapMB, notWalk: bad}));
        const prev = ms[ms.length - 2], grow = [];
        for(const k of new Set([...Object.keys(m.tags), ...Object.keys(prev.tags)])){ const d = (m.tags[k] || 0) - (prev.tags[k] || 0); if(d) grow.push([k, d]); }
        const count = (a) => a.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {}), c1 = count(prev.ls), c2 = count(m.ls), lg = [];
        for(const k of new Set([...Object.keys(c1), ...Object.keys(c2)])){ const d = (c2[k] || 0) - (c1[k] || 0); if(d) lg.push([k, d]); }
        console.log('  domの増減', JSON.stringify(grow.sort((x, y) => y[1] - x[1]).slice(0, 25)));
        console.log('  受け付けの増減', JSON.stringify(lg));
    }
    console.log('ERR', JSON.stringify(errs.slice(0, 5)));
    await b.close();
})();
