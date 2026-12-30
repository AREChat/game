// node tools/autotest/midnight.js [id…] ：遊んでいる とちゅうで 日付が かわる（大みそか→お正月）ときの 確認
//   にせの 時計（日本時間）を ゲーム内の 時間と いっしょに 進めて、待ち列・乗車中・降りた後 などで 0時を またがせる。
//   例外・ない モデル（かざりが 消える）・こわれた 数値・歩きに もどれない を 数える。
//   SWITCH=1：乗っている とちゅうで ⚙の「ひづけ」を 20秒ごとに 切りかえる（春→夏→秋→クリスマス→お正月→冬→年末）
//   ENV: PORT / AT（乗り始めから 何秒後に 0時に するか。カンマ区切り。例 AT=5,120,400）/ FROM・TO（またぐ日時。日本時間）
const {chromium} = require('playwright');
const IDS = process.argv.slice(2);
const AT = (process.env.AT || '20,150,420').split(',').map(Number);
const MID = new Date(process.env.MID || '2027-01-01T00:00:00+09:00').getTime();   // 2回目からは MID を 使わず、次の年の 0時（時計を 逆もどり させない）
const midOf = (k) => k === 0 ? MID : new Date((2027 + k) + '-01-01T00:00:00+09:00').getTime();
(async () => {
    const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--autoplay-policy=no-user-gesture-required']});
    const cx = await b.newContext({viewport: {width: 320, height: 180}, timezoneId: 'Asia/Tokyo', locale: 'ja-JP'});
    const p = await cx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
    p.on('console', (m) => { if(m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
    await p.addInitScript((start) => {
        const RD = Date; window.__fake = start;
        window.Date = class extends RD { constructor(...a){ if(a.length === 0 && window.__fake != null) super(window.__fake); else super(...a); } static now(){ return window.__fake != null ? window.__fake : RD.now(); } };
    }, MID - 600000);
    await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html'); await p.waitForTimeout(3000);
    await p.evaluate(() => document.getElementById('startBtn').click()); await p.waitForTimeout(2000);
    await p.evaluate(() => { const t = document.getElementById('areTips'); if(t) t.remove(); });
    // あとから 読みこむ 絵（コスモの 惑星 など）は、下の 同期の ループでは 読みおわらないので、先に 読みこんで おく（2026-12-31：cs3_pl2 の「ない模型」は 見かけだけだった）
    await p.evaluate(async () => { const m = await import('./js/df-sprites.js'); for(const n of ['cos_planet_a', 'cos_planet_b', 'cos_planet_c', 'cos_pico', 'cos_starship', 'cos_dart', 'cos_egg_a', 'cos_egg_b', 'cos_egg_c']) m.spriteReady(n); await new Promise((r) => setTimeout(r, 2500)); });
    const ids = IDS.length ? IDS : await p.evaluate(() => ['wheel', 'sky', 'drop', 'mine', 'ghost', 'splash', 'safari', 'yarisugi', 'aigaku', 'ship', 'cosmo', 'worldjet', 'sweets', 'aurora', 'loop', 'cheese', 'meiji', 'kiki', 'shoku', 'devil'].filter((i) => window.__df.att.some((a) => a.id === i)));
    let total = 0, ng = 0;
    for(const id of ids) for(const at of AT){
        total++;
        const res = await p.evaluate(async ([id, at, MID, SW]) => {
            const g = window.__df.game, ui = window.__df.ui, B = window.__df.B; g.sv.coins = 100000; g.sv.entered = true; g.entry = null; if(ui.modal) ui.close();
            window.__fake = MID - at * 1000;
            const a = window.__df.att.find((q) => q.id === id); g.setAuto(true); g.auto.tgt = null; g.auto.wait = 99999; g.auto.certPending = false; g._noQueue = false; g._wk = null;
            const has = (m) => (B.models && B.models[m]) || (B.protos && B.protos[m]);
            const miss = {}, out = {miss, nan: 0, ex: null, mode: '', crossedIn: null, after: 0};
            const S = window.__seenS || (window.__seenS = {}), P = window.__seenP || (window.__seenP = {});   // 光の絵（s）と 立て絵（p）の 名前を 集める
            const note = (d) => { if(d.p) P[d.p] = !!(d.m && has(d.m)); else if(d.s && !d.m) S[d.s] = 1; };
            try{
                g.board(a);
                const inp = {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0};
                let seen = false, still = 0, crossed = false, lastK = ''; const trail = out.trail = [];
                for(let i = 0; i < 40000; i++){
                    window.__fake += 100;
                    if(SW && i % 400 === 0){ g._dfd = 1 + (i / 400 | 0) % 7; window.dispatchEvent(new Event('are-dfdate')); }
                    g.update(.1, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close();
                    { const R = g.ride, k = g.mode + ':' + (R ? (R.a.kind || '') + '/' + (R.ph || '') : ''); if(k !== lastK){ lastK = k; trail.push(i + ' ' + k); if(trail.length > 14) trail.shift(); } out.steps = i; out.rt = R && +(R.t || 0).toFixed(1); }
                    if(!crossed && window.__fake >= MID){ crossed = true; out.crossedIn = g.mode + ':' + (g.ride ? (g.ride.a.kind || '') + '/' + (g.ride.R && g.ride.R.ph || g.ride.ph || '') : ''); }
                    const near = Math.abs(window.__fake - MID) < 3000;
                    if(i % 5 === 0 || near){
                        window.__df.syncStage(); ui.hud(g);
                        const dyn = g.dyn(g.t); for(const d of dyn) note(d); for(const d of dyn) if(d.m && !d.p){ if(!has(d.m)) miss[d.m] = (miss[d.m] || 0) + 1; if(![d.x, d.z].every(Number.isFinite)) out.nan++; }
                        if(i % 60 === 0 || near && i % 3 === 0){ const c = g.camera(); if(!Number.isFinite(c.eye[0] + c.eye[1] + c.eye[2] + c.yaw + c.pitch)) out.nan++; B.frame(c, g.env(), dyn, g.t); }
                    }
                    if(g.mode === 'ride') seen = true;
                    if(seen && g.mode === 'walk' && g.ride == null){ if(++still > 3){ if(crossed) break; else { out.after++; if(out.after > 30000) break; } } } else still = 0;
                }
                // 降りた ときの 状態を 覚えてから、自動を 切る（切らないと 次の 乗り物に 乗ってしまう）
                out.mode = g.mode; g.setAuto(false);
                // 0時を すぎた あとの 公園を すこし 歩く
                for(let i = 0; i < 100; i++){ window.__fake += 100; g.update(.1, inp); if(ui.dlg) ui.advance(); if(ui.modal) ui.close(); if(i % 20 === 0){ window.__df.syncStage(); ui.hud(g); const dyn = g.dyn(g.t); for(const d of dyn) if(d.m && !d.p && !has(d.m)) miss[d.m] = (miss[d.m] || 0) + 1; B.frame(g.camera(), g.env(), dyn, g.t); } }
            }catch(e){ out.ex = String(e && e.stack || e).slice(0, 400); }
            return out;
        }, [id, at, midOf(total - 1), !!process.env.SWITCH]);
        await p.waitForTimeout(200);
        const bad = res.ex || res.mode !== 'walk' || res.nan || Object.keys(res.miss).length;
        if(bad) ng++;
        console.log(id, 'AT=' + at, bad ? 'NG' : 'ok', 'またいだ時=' + res.crossedIn, bad ? JSON.stringify(res) : '');
    }
    // 名前の 確かめ：光の絵は textures.js に ある 名前か（無いと 草の模様に なる）、立て絵は 画像ファイルが あるか（無いと 形に 切りかわる）
    const fs = require('fs'), path = require('path'), DF = path.join(__dirname, '../../dream-frontier');
    const tx = fs.readFileSync(path.join(DF, 'js/textures.js'), 'utf8');
    const seen = await p.evaluate(() => ({s: Object.keys(window.__seenS || {}), p: Object.entries(window.__seenP || {})}));
    const made = new Set([...tx.slice(tx.indexOf('const MAKE = {'), tx.indexOf('export const TEX_NAMES')).matchAll(/^    (\w+):/gm)].map((m) => m[1]));
    const known = (n) => made.has(n);
    console.log('光の絵 ' + seen.s.length + '種類。textures.js に 名前が 無い:', JSON.stringify(seen.s.filter((n) => !known(n))));
    const imgs = fs.readdirSync(path.join(DF, 'img'), {recursive: true}).map(String);
    console.log('立て絵 ' + seen.p.length + '種類。画像も 代わりの形も 無い:', JSON.stringify(seen.p.filter(([n, m]) => !m && !imgs.some((f) => path.basename(f).startsWith(n + '_') || path.basename(f).startsWith(n + '.'))).map((x) => x[0])));
    console.log('TOTAL', total, 'NG', ng);
    console.log('ERR', JSON.stringify([...new Set(errs)].slice(0, 10)));
    await b.close();
})();
