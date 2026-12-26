// node tools/autotest/skipall.js [id…] ：乗り物の とちゅうで「いまの 場面を とばす」（パソコンの Delete／スマホの「おりる」すばやく3回）を
//   何度も くりかえしても、固まらず 歩ける 状態まで もどるか（待ち列の はじめから 出口の 外まで）。
//   ENV: PORT ／ EVERY（何秒おきに とばすか。カンマ区切り。既定 6,0.4）
const {chromium} = require('playwright');
const EVERY = (process.env.EVERY || '6,0.4').split(',').map(Number);
(async () => {
    const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--autoplay-policy=no-user-gesture-required']});
    let ids = process.argv.slice(2), total = 0, ng = 0;
    const open = async () => {
        const p = await b.newPage({viewport: {width: 320, height: 180}}); const errs = [];
        p.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
        await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(2500);
        await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
        await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); });
        return {p, errs};
    };
    if(!ids.length){ const {p} = await open(); ids = await p.evaluate(() => window.__df.att.filter((a) => a.board && a.kind !== 'queue').map((a) => a.id)); await p.close(); }
    for(const id of ids) for(const every of EVERY){
        const {p, errs} = await open(); total++;
        const r = await p.evaluate(async ([id, every]) => {
            const g = window.__df.game, ui = window.__df.ui; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; if(ui.modal) ui.close();
            const a = window.__df.att.find((q) => q.id === id); if(!a) return {err: 'ない'};
            g.setAuto(true); g.auto.tgt = null; g.auto.wait = 99999; g._noQueue = false; g._wk = null;
            const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0};
            g.board(a);
            let t = 0, next = every, skips = 0, rode = false, still = 0, bad = null; const trail = []; let last = '';
            for(let i = 0; i < 3600 * 20; i++){
                g.update(.05, inp); if(ui.dlg) ui.advance(); t += .05;
                if(!Number.isFinite(g.x) || !Number.isFinite(g.z)){ bad = '位置が 数で ない'; break; }
                const R = g.ride, k = g.mode + '|' + (R && R.a && R.a.id) + '|' + (R && (R.ph || R.phase || '')); if(k !== last){ trail.push([+t.toFixed(1), k]); last = k; }
                if(g.mode === 'ride') rode = true;
                if(g.mode === 'walk' && rode && !g.ride){ if(++still > 3) break; } else still = 0;
                if(t >= next){ next = t + every; if(g.secretSkip()) skips++; await new Promise((ok) => setTimeout(ok, 0)); }
                else if(i % 400 === 0) await new Promise((ok) => setTimeout(ok, 0));
            }
            await new Promise((ok) => setTimeout(ok, 1600));
            for(let i = 0; i < 40; i++) g.update(.05, inp);
            const seen = (e) => { for(let n = e; n && n !== document.documentElement; n = n.parentElement){ const c = getComputedStyle(n); if(c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .2) return false; } const q = e.getBoundingClientRect(); return q.width > 2 && q.height > 2; };
            const left = [...document.querySelectorAll('.xpill,.xhint,.xbig,.xh,.xmap,#dfCap,.xsk,.dfskip')].filter(seen).map((e) => (e.id || String(e.className).split(' ')[0]) + '「' + (e.textContent || '').trim().slice(0, 12) + '」');
            return {bad, t: +t.toFixed(1), skips, mode: g.mode, ride: !!g.ride, left, cls: document.body.className, tail: trail.slice(-4)};
        }, [id, every]);
        const why = [];
        if(r.err) why.push(r.err);
        else { if(r.bad) why.push(r.bad); if(r.mode !== 'walk' || r.ride) why.push('歩きに もどらない'); if(r.left.length) why.push('画面に のこる ' + r.left.slice(0, 3).join(' ')); if(/\briding\b|\bx-mod\b/.test(r.cls)) why.push('class ' + r.cls); }
        if(errs.length) why.push('ERR ' + errs.slice(0, 2).join(' / '));
        if(why.length) ng++;
        console.log((id + ' @' + every + '秒').padEnd(18), why.length ? 'NG' : 'OK', 'とばした', r.skips, '回', 'ゲーム内', r.t, '秒', why.length ? '→ ' + why.join(' ; ') + ' ' + JSON.stringify(r.tail) : '');
        await p.close();
    }
    console.log('合計', total, '回、NG', ng, '回'); process.exitCode = ng ? 1 : 0;
    await b.close();
})();
