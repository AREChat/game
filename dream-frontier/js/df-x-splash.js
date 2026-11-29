// ===== ログ・スプラッシュ（ちいさな せかい × まるたの すいろ）10ぷんの ぼうけん =====
//  ガクと ミミと いっしょに、うさぎの ピョン・キツネの ズルリン・クマの ドスンの おはなしを たどりながら、
//  ひだまりの もり → ゆきぐに → さばく → にじの うみ → ピョンの おか → 3つの「のぼって おちる」→ おまつりの むら → でぐち。
//  おちる はやさは「たかさ」から ほんとうに けいさんしている（9.8m → 50km/h、9.8m → 50km/h、22m → 75km/h）。
//  ・声は df-voice.js の 1本道（かさならない）／字幕つき／ぜんぶ オリジナル。いやな いきものは ひとつも でない。
//  ・最後の ステーションの まえで きねん しゃしん（フラッシュ → ポラロイド 100パターン）。
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlash, fxBoom} from "./df-voice.js";
import {SPLASH_LINES as LINES} from "./df-x-splash-lines.js";
import {ZONES} from "./df-data.js";
import {SX, SZ, BASE, GRAV, XS, XE, SEC, LF, NAMES, sec, secAt, lookAt, hAt, path, sOfX, xOfS, posAt, yawX, buildModels, buildStage} from "./df-x-splash-art.js";
import {pitchOf} from "./df-path.js";

export const TOTAL_T = 600;            // ライドの ながさ（びょう）
const VL = 1.3, BOARD_HOLD = 8, X_BOAT0 = 4, X_END = XE - 4, FIN0 = sec("fin").x0, FIN1 = sec("fin").x0 + 32;   // おまつりの むらの まえは ゆっくり（うたと ナレーションが ならぶ ように）
let SIM = null, DOLLS = null;

// ---------- 1. はしりの シミュレーション（ゆっくり → のぼり → とまって → おちる → みずで ブレーキ）----------
function holds(){
    const f = sec("fin");
    return [{x: X_BOAT0, dur: BOARD_HOLD, name: "board"}, {x: LF[1].xt, dur: 3.4, name: "top1"}, {x: LF[2].xt, dur: 2.8, name: "top2"}, {x: LF[3].xt, dur: 7.6, name: "top3"}, {x: f.x0 + 31, dur: 13, name: "photo"}, {x: X_END, dur: 1.4, name: "end"}];
}
const inRamp = (x) => [1, 2, 3].some((n) => x >= LF[n].xl0 && x < LF[n].xd0);
const inDrop = (x) => [1, 2, 3].some((n) => x >= LF[n].xd0 && x < LF[n].xd1);
const inPool = (x) => [1, 2, 3].some((n) => x >= LF[n].xd1 && x < LF[n].xd1 + 14);
function ensure(){
    if(SIM) return SIM;
    const P = path(), DS = .25, NS = Math.ceil(P.total / DS) + 2, XA = new Float32Array(NS), SL = new Float32Array(NS);
    for(let i = 0; i < NS; i++){ const s = i * DS; XA[i] = xOfS(s); const a = P.at(Math.max(0, s - .4)), b = P.at(s + .4); SL[i] = (b[1] - a[1]) / Math.max(.01, Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1])); }
    const xOf = (s) => XA[Math.min(NS - 1, Math.max(0, Math.round(s / DS)))], slOf = (s) => SL[Math.min(NS - 1, Math.max(0, Math.round(s / DS)))];
    const H = holds().map((h) => Object.assign({s: sOfX(h.x)}, h)), sStart = H[0].s;
    const run = (vc, keep) => {
        const dt = .025, AD = .9, AA = .7; let t = 0, s = sStart, v = 0, hi = 0, left = 0, holding = false, lastKi = -1;
        const T = [], Sg = [], V = [], A = {holdStart: {}, holdEnd: {}, tx: {}, vmax: {}}, secT = {};
        let guard = 0, endT = -1, lastX = xOf(s);
        const mark = (nm, x) => { if(A.tx[nm] === undefined) A.tx[nm] = t; void x; };
        while(guard++ < 120000){
            const x = xOf(s);
            for(const sc of SEC) if(secT[sc.k] === undefined && x >= sc.x0 - .01) secT[sc.k] = t;
            for(const n of [1, 2, 3]){ const f = LF[n]; if(x >= f.xl0) mark("ramp" + n); if(x >= f.xl1) mark("plat" + n); if(x >= f.xd0) mark("drop" + n); if(x >= f.xd1) mark("bot" + n); if(x >= f.xd0 && x < f.xd1) A.vmax["d" + n] = Math.max(A.vmax["d" + n] || 0, v); }
            { const ki = Math.round(t / dt); if(keep && ki % 2 === 0 && ki > lastKi){ lastKi = ki; T.push(ki * dt); Sg.push(s); V.push(v); } }
            if(holding){ left -= dt; t += dt; v = 0; if(left <= 0){ holding = false; A.holdEnd[H[hi].name] = t; if(H[hi].name === "end"){ endT = t; break; } hi++; } continue; }
            const h = H[hi]; if(h && h.s - s < .05 && v < .2){ s = h.s; holding = true; left = h.dur; v = 0; A.holdStart[h.name] = t; continue; }
            const dist = h ? h.s - s : 1e9;
            if(inDrop(x)){ v = Math.max(.35, v + (-slOf(s)) * GRAV * dt); }
            else if(inPool(x) && v > vc){ v = Math.max(vc, v - (v - vc) / 1.4 * dt - .02); }
            else {
                const vm = (inRamp(x) || (h && h.name.startsWith("top") && dist < 14)) ? VL : (x >= FIN0 && x < FIN1 ? vc * .78 : vc), vlim = Math.max(.14, Math.sqrt(2 * AD * Math.max(0, dist)));
                const vt = Math.min(vm, vlim);
                if(v < vt) v = Math.min(vt, v + AA * dt); else v = Math.max(vt, v - AD * 1.6 * dt);
            }
            s += v * dt; t += dt; lastX = x;
        }
        void lastX;
        return {t: endT > 0 ? endT : t, T, S: Sg, V, A, secT};
    };
    // ぜんぶで TOTAL_T びょうに なるよう、ゆうえいの はやさ vc を さがす
    let lo = .6, hi = 4.5; for(let k = 0; k < 28; k++){ const m = (lo + hi) / 2; if(run(m, false).t > TOTAL_T) lo = m; else hi = m; }
    const vc = (lo + hi) / 2, F = run(vc, true);
    SIM = {vc, total: F.t, T: Float32Array.from(F.T), S: Float32Array.from(F.S), V: Float32Array.from(F.V), A: F.A, secT: F.secT, H, sStart, sEnd: H[H.length - 1].s, xOf};
    return SIM;
}
function simAt(t){
    const Z = ensure(), n = Z.T.length; if(t <= 0) return {s: Z.S[0], v: Z.V[0]}; if(t >= Z.T[n - 1]) return {s: Z.S[n - 1], v: 0};
    const f = t / .05, i = Math.min(n - 2, f | 0), u = f - i; return {s: lerp(Z.S[i], Z.S[i + 1], u), v: lerp(Z.V[i], Z.V[i + 1], u)};
}
export const sim = () => { const Z = ensure(); return {vc: Z.vc, total: Z.total, A: Z.A, secT: Z.secT, vmax: Z.A.vmax}; };
export const speedAt = (t) => simAt(t).v;

// ---------- 2. 声の よてい（「どこを とおるか」で きまる じかんに なる）----------
const secStart = (k) => ensure().secT[k];
function events(R){
    const Z = ensure(), A = Z.A, E = [], at = (t, id) => E.push([t, id]);
    const tx = (x) => { const s = sOfX(x), n = Z.S.length; let lo = 0, hi = n - 1; while(lo < hi - 1){ const m = (lo + hi) >> 1; if(Z.S[m] <= s) lo = m; else hi = m; } return Z.T[hi]; };
    const m0 = sec("meadow"), sn = sec("snow"), de = sec("desert"), se = sec("sea"), st = sec("story"), ch = sec("chase"), cv = sec("cave"), th = sec("thorn"), fi = sec("fin"), g = sec("gate");
    at(.8, "01"); at(7.3, "02"); at(tx(g.x0 + 22), "03"); at(tx(g.x0 + 40), "04");
    at(tx(m0.x0 + 6), "10"); at(tx(m0.x0 + 48), "11"); at(tx(m0.x0 + 80), "12");
    at(tx(sn.x0 + 5), "20"); at(tx(sn.x0 + 36), "21"); at(tx(sn.x0 + 56), "22");
    at(tx(de.x0 + 5), "30"); at(tx(de.x0 + 38), "31"); at(tx(de.x0 + 58), "32");
    at(tx(se.x0 + 5), "40"); at(tx(se.x0 + 38), "41"); at(tx(se.x0 + 58), "42");
    at(tx(st.x0 + 2), "50"); at(tx(st.x0 + 17), "51"); at(tx(st.x0 + 28), "52"); at(tx(st.x0 + 38), "53"); at(tx(st.x0 + 47), "54"); at(tx(st.x0 + 52), "55");
    // のぼり①：かいだん → てっぺん → おちる
    at(A.tx.ramp1 + .6, "60"); at(A.tx.ramp1 + 7.2, "61"); at(A.tx.ramp1 + 13, "62"); at(A.tx.plat1 + .8, "63"); at(A.holdStart.top1 + .1, "64");
    at(A.tx.drop1 + .05, "65"); at(A.tx.drop1 + .75, "66"); at(A.tx.bot1 + .9, "67"); at(A.tx.bot1 + 3.6, "68");
    at(tx(ch.x0 + 5), "70"); at(tx(ch.x0 + 18), "71"); at(tx(ch.x0 + 34), "72"); at(tx(ch.x0 + 56), "73");
    at(tx(cv.x0 + 1), "80"); at(tx(cv.x0 + 10), "81"); at(tx(cv.x0 + 20), "82"); at(tx(cv.x0 + 27), "83"); at(tx(cv.x0 + 34), "84"); at(tx(cv.x0 + 41), "85"); at(tx(cv.x0 + 47), "86");
    at(A.tx.ramp2 + .8, "90"); at(A.tx.plat2 + .4, "91"); at(A.tx.drop2 + .05, "92"); at(A.tx.bot2 + .9, "93");
    at(tx(th.x0 + 3), "100"); at(tx(th.x0 + 17), "101"); at(tx(th.x0 + 28), "102"); at(tx(th.x0 + 40), "103");
    // のぼり③：いちばん たかい
    at(A.tx.ramp3 + .8, "110"); at(A.tx.ramp3 + 16, "111"); at(A.tx.plat3 + .3, "112"); at(A.holdStart.top3 + .2, "113"); at(A.holdStart.top3 + 3.2, "114"); at(A.holdEnd.top3 - .9, "115");
    at(A.tx.drop3 + .05, "116"); at(A.tx.drop3 + .85, "117"); at(A.tx.bot3 + 1.0, "118"); at(A.tx.bot3 + 3.2, "119");
    { const t0 = Math.max(tx(fi.x0 + 2), A.tx.bot3 + 5.6), t1 = t0 + LINES["120"][2] + .25, t2 = t1 + LINES["121"][2] + .25; at(t0, "120"); at(t1, "121"); at(t2, "122"); }   // ナレーション → ピョン → みんなの うた（かさならない ように つなぐ）
    const ph = A.holdStart.photo; R && (R.phoT = ph);
    at(ph + .3, "123"); at(ph + 2.9, "124"); const flash = ph + 2.9 + LINES["124"][2] * .93; R && (R.flashT = flash);
    at(flash + .9, "125"); at(flash + 2.7, "126"); at(flash + 5.0, "127");
    at(tx(XE - 34), "130");
    return E.sort((a, b) => a[0] - b[0]);
}
export const schedule = () => events(null).map((e) => ({t: e[0], id: e[1], who: LINES[e[1]][0], dur: LINES[e[1]][2]}));

// ---------- 3. しゃしん（ポラロイド）：かお 10 × わく 10 ＝ 100パターン ----------
const FACES = [["😆", "🤣"], ["😝", "😜"], ["🥶", "😱"], ["😎", "🤩"], ["😵‍💫", "🤪"], ["😂", "😍"], ["🙃", "🥳"], ["😲", "😆"], ["🤭", "😋"], ["🥴", "😄"]];
const FRAMES = [["#8ae0ff", "💦"], ["#ffe27a", "🌊"], ["#ffb0e0", "💧"], ["#c8ffb0", "🐟"], ["#d8c0ff", "🐬"], ["#ffc08a", "🌈"], ["#ffffff", "⭐"], ["#9affd8", "🪵"], ["#ff9a9a", "🎉"], ["#f0f0a0", "🐸"]];
const CAPS = ["ずぶぬれ！", "びしょびしょ！", "さむい…けど たのしい！", "さいこうの かお", "かみが ぐしゃぐしゃ", "ふたりとも ニコニコ", "はい、チーズ！ …じゃなくて スプラッシュ！", "めが まんまる", "いい しゃしんだ！", "あしたも のろうね"];
export function pickPhoto(g){ const last = g && g.sv ? (g.sv.splPho | 0) : -1; let id = Math.floor(Math.random() * 100); if(id === last) id = (id + 1 + Math.floor(Math.random() * 98)) % 100; if(g && g.sv) g.sv.splPho = id; return id; }
export const __photo = {pick: pickPhoto, FACES, FRAMES, CAPS};

// ---------- 4. そらの いろ（ゾーンごとに なめらかに かわる）----------
const ENV = {
    day: {fog: [.62, .84, .98], near: 46, far: 190, amb: [.8, .84, .92], light: [.4, .85, .45]},
    snow: {fog: [.86, .93, 1], near: 36, far: 150, amb: [.86, .9, 1], light: [.3, .85, .4]},
    desert: {fog: [1, .88, .62], near: 60, far: 230, amb: [.88, .8, .66], light: [.5, .8, .3]},
    sea: {fog: [.52, .88, .98], near: 60, far: 230, amb: [.74, .84, .94], light: [.3, .9, .4]},
    forest: {fog: [.34, .58, .42], near: 22, far: 110, amb: [.62, .78, .6], light: [.3, .8, .4]},
    cave: {fog: [.06, .04, .12], near: 4, far: 38, amb: [.6, .56, .78], light: [.2, .8, .3]},
    thorn: {fog: [.62, .78, .48], near: 36, far: 150, amb: [.78, .82, .6], light: [.4, .85, .4]},
    sky: {fog: [.56, .8, 1], near: 80, far: 330, amb: [.82, .86, .96], light: [.4, .9, .4]},
    dusk: {fog: [.98, .62, .5], near: 50, far: 220, amb: [.9, .74, .66], light: [.4, .6, .6]}
};
function setEnv(R, k, dt){
    const E = ENV[k] || ENV.day, Z = ZONES.spl_cur || (ZONES.spl_cur = JSON.parse(JSON.stringify(ENV.day))), f = dt === null ? 1 : 1 - Math.exp(-dt * 1.3);
    for(const key of ["fog", "amb", "light"]) for(let i = 0; i < 3; i++) Z[key][i] += (E[key][i] - Z[key][i]) * f;
    Z.near += (E.near - Z.near) * f; Z.far += (E.far - Z.far) * f;
}

// ---------- 5. モジュール ----------
const pose = (s, lat) => { const P = path(), c = P.at(s), a = P.at(Math.max(0, s - 1)), b = P.at(s + 1), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), pit = Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2])); return {x: c[0] - Math.cos(yaw) * (lat || 0), y: c[1], z: c[2] + Math.sin(yaw) * (lat || 0), yaw, pit}; };
const HOLE = () => { const st = sec("story"); return {x: st.x0 + 20, lat: 11.2}; };
export const splash = {
    build(K){ ensure(); buildModels(K); const r = buildStage(K); DOLLS = r.DOLLS; },
    init(g, R, a){
        stopVoices(R); preloadVoices(Object.keys(LINES).map((k) => "spl_" + k));
        ensure(); R.t = 0; R.cap = null; R.flags = {}; R.ev = events(R); R.evi = 0; R.pho = pickPhoto(g); R.fin = 0; R.finT = 0; R.sec = ""; R.wet = 0; R.shake = 0; R.kind = {}; R.liftT = 0; R.skipReq = false; R.vNow = 0; R.xNow = X_BOAT0; R.maxV = 0; R.splashAt = [];
        R.A.env = "spl_cur"; R.A.music = "splash"; g.lookYaw = 0; g.lookPitch = 0; setEnv(R, "day", null);
        bodyOn("splash", true); const r = root(); clearRoot();
        R.h = {top: el("div", "xh", "", "left:10px;top:94px;font-size:clamp(12px,2.6vw,17px)"), hint: el("div", "xh", "", "left:10px;bottom:max(9%,46px);font-size:clamp(11px,2.4vw,14px)"),
            skip: el("div", "xbtn", "⏩ つぎの ばめんへ", "right:12px;top:136px;width:auto;padding:6px 14px;font-size:clamp(13px,2.8vw,17px);height:auto")};
        R.h.skip.addEventListener("click", () => { R.skipReq = true; }); R.h.skip.addEventListener("touchstart", (e) => { R.skipReq = true; e.preventDefault(); }, {passive: false});
        for(const k of ["top", "hint", "skip"]) r.appendChild(R.h[k]);
        { const w = document.createElement("div"); w.style.cssText = "position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;opacity:0;z-index:3;background:radial-gradient(circle at 12% 18%,rgba(190,235,255,.55) 0 3%,transparent 3.4%),radial-gradient(circle at 78% 24%,rgba(190,235,255,.5) 0 4%,transparent 4.4%),radial-gradient(circle at 34% 62%,rgba(190,235,255,.5) 0 2.6%,transparent 3%),radial-gradient(circle at 88% 70%,rgba(190,235,255,.55) 0 3.6%,transparent 4%),radial-gradient(circle at 56% 40%,rgba(190,235,255,.4) 0 2.2%,transparent 2.6%),radial-gradient(circle at 20% 84%,rgba(190,235,255,.5) 0 3%,transparent 3.4%),linear-gradient(rgba(120,190,240,.18),rgba(120,190,240,.05))"; r.appendChild(w); R.h.wet = w; }
        { const f = document.createElement("div"); f.style.cssText = "position:absolute;left:0;top:0;right:0;bottom:0;background:#fff;opacity:0;pointer-events:none;z-index:4"; r.appendChild(f); R.h.flash = f; }
        { const ph = document.createElement("div"); ph.className = "splpho"; ph.style.cssText = "position:absolute;left:3%;top:calc(94px + 44px);width:min(42vw,240px);padding:8px 8px 6px;background:#fff;border-radius:6px;box-shadow:0 8px 26px rgba(0,0,0,.55);opacity:0;display:none;pointer-events:none;z-index:5;text-align:center"; r.appendChild(ph); R.h.photo = ph; R.phoShown = false; }
        g.ui.toast("💦 ログ・スプラッシュ  ちいさな せかいを めぐる 10ぷんの たび（おちるのは 3かい！）", 4200);
    },
    update(g, R, dt, inp){
        const Z = ensure(), t = R.t, T = g.t;
        // ---- スキップ（つぎの ばめんの はじまりへ）----
        if((inp.act || inp.act2) && !R.fin) R.skipReq = true;   // E / Space / Enter / A ボタンでも つぎの ばめんへ
        if(R.skipReq && t >= Z.A.holdStart.photo - .6 && t < Z.A.holdEnd.photo + .6) R.skipReq = false;   // しゃしんの ばめんは とばさない
        if(R.skipReq && !R.fin){ R.skipReq = false; const nx = nextScene(t); if(nx > t){ stopVoices(R); R.t = nx; while(R.evi < R.ev.length && R.ev[R.evi][0] < R.t - .01) R.evi++; } return; }
        const q = simAt(t); R.sNow = q.s; R.vNow = q.v; R.xNow = xOfS(q.s); R.maxV = Math.max(R.maxV, q.v);
        // ---- 声 ----
        while(R.evi < R.ev.length && R.ev[R.evi][0] <= t){ const e = R.ev[R.evi++]; if(t - e[0] < 3.2) say(g, R, e[1]); }
        // ---- ばめんの なまえ ----
        const sc = secAt(R.xNow); if(sc.k !== R.sec){ R.sec = sc.k; if(t > 1) g.ui.toast("💦 " + NAMES[sc.k], 2400); }
        setEnv(R, lookAt(R.xNow), dt);
        // ---- こうか（おと・ゆれ・みず）----
        const A = Z.A;
        for(const n of [1, 2, 3]){
            const once = (k, at, fn) => { const key = k + n; if(!R.flags[key] && t >= at){ R.flags[key] = 1; if(t - at < 2.5) fn(); else if(k === "bot") R.splashAt.push({t: at, n, quiet: 1}); } };
            once("ramp", A.tx["ramp" + n], () => g.sfx("clack")); once("top", A.holdStart["top" + n], () => { g.sfx("clack"); });
            once("drop", A.tx["drop" + n], () => { g.sfx("drop"); R.shake = .5; fxFlash(.18, "#f2fbff"); fxBoom(n === 3 ? "ビッグ・ドロップ！" : "ドロップ！", 1.0); });
            once("bot", A.tx["bot" + n], () => { g.sfx("splash"); R.shake = 1; R.wet = 1; R.splashAt.push({t, n}); fxFlash(.45, "#dff6ff"); fxBoom(Math.round(A.vmax["d" + n] * 3.6) + " km/h！ ざっぱーん！", 1.6); });
        }
        if(inRampNow(R.xNow) && t - R.liftT > 1.15){ R.liftT = t; g.sfx("climb"); }
        R.shake = Math.max(0, R.shake - dt * .8); R.wet = Math.max(0, R.wet - dt * .06);
        { const ho = A.holdStart, he = A.holdEnd; if(!R.flags.fl && R.flashT !== undefined && t >= R.flashT){ R.flags.fl = 1; g.sfx("shutter"); fxFlash(1, "#ffffff"); showPhoto(g, R); } void ho; void he; }
        if(R.phoShown && t > R.flashT + 10.5){ R.phoShown = false; const ph = R.h.photo; ph.style.transition = "opacity .4s"; ph.style.opacity = "0"; }
        if(g.hooks && g.hooks.ride) g.hooks.ride({v: clamp(q.v / 18, 0, 1), music: clamp(q.v / 18, 0, 1)});
        // ---- ゴール ----
        if(t >= Z.total - .2 && !R.fin){ R.fin = 1; R.finT = t; g.sv.coins += 20; g.ui.toast("🎉 ゴール！ ごらんいただき ありがとう！ +20コイン", 4600); g.sfx("gold"); }
        if(R.fin && t - R.finT > 2.0) g.endRide(true, true);
        // ---- がめん ----
        const h = R.h, set = (e, v) => { if(e._v !== v){ e._v = v; e.innerHTML = v; } };
        set(h.top, "<span class='xpill'>💦 " + NAMES[sc.k] + "　<b>" + Math.round(R.vNow * 3.6) + "</b> km/h</span>");
        set(h.hint, "<span class='xpill'>ドラッグ：みまわす　⏩：つぎの ばめんへ</span>");
        h.skip.style.display = (R.fin || (t >= Z.A.holdStart.photo - .6 && t < Z.A.holdEnd.photo + .6)) ? "none" : "";   // ゴール・しゃしんの ばめんは とばせない
        h.wet.style.opacity = String(clamp(R.wet * 1.1, 0, .85));
        capShow(R, g);
    },
    camera(g, R){
        const Z = ensure(), q = R.sNow !== undefined ? {s: R.sNow, v: R.vNow} : simAt(R.t), P = path(), c = P.at(q.s), a = P.at(q.s + 2.4), b = P.at(q.s + 7), z = P.at(Math.max(0, q.s - 1.2));
        const yaw = Math.atan2(a[0] - z[0], a[2] - z[2]), pit = Math.atan2(b[1] - c[1], Math.hypot(b[0] - c[0], b[2] - c[2])) * .86, T = g.t, sh = R.shake || 0, v = q.v;
        const bob = Math.sin(T * 1.7) * .035 + Math.sin(T * 2.9) * .015, rock = Math.sin(T * 1.3) * .012 + (v > 9 ? Math.sin(T * 33) * .006 * (v / 20) : 0);
        const jx = sh * (Math.random() - .5) * .5, jy = sh * (Math.random() - .5) * .4;
        return {eye: [c[0] + jx * .3, c[1] + 1.28 + bob + jy * .3, c[2] + jx * .3], yaw: yaw + g.lookYaw, pitch: pit - .05 + g.lookPitch + sh * Math.sin(T * 38) * .03, fov: 72 + clamp(v / 20, 0, 1) * 13 + sh * 5, roll: rock + sh * .05 * Math.sin(T * 27)};
    },
    dyn(g, R, D){
        const Z = ensure(), T = g.t, t = R.t, q = R.sNow !== undefined ? {s: R.sNow, v: R.vNow} : simAt(t), xB = xOfS(q.s), cam = splash.camera(g, R).eye;
        // ---- ボート と ガク・ミミ ----
        { const p = pose(q.s + 1.25, 0), pit = p.pit, bob = Math.sin(T * 1.7) * .02;
          D.push({m: "sp_log", x: p.x, y: p.y - .04 + bob, z: p.z, yaw: p.yaw, rx: -pit});
          const f = [Math.sin(p.yaw) * Math.cos(pit), Math.sin(pit), Math.cos(p.yaw) * Math.cos(pit)], hap = R.flashT !== undefined && t > R.flashT && t < R.flashT + 9;
          for(const [m, lat, ph] of [["ch_boy", .5, 0], ["ch_girl", -.5, 1.7]]){
              const sx = p.x - Math.cos(p.yaw) * lat + f[0] * .35, sz = p.z + Math.sin(p.yaw) * lat + f[2] * .35, sy = p.y + .22 + f[1] * .35 + (hap ? Math.abs(Math.sin(T * 8 + ph)) * .12 : Math.sin(T * 2 + ph) * .01);
              D.push({m, x: sx, y: sy, z: sz, yaw: p.yaw + (hap ? Math.sin(T * 6 + ph) * .5 : (q.v > 9 ? 0 : Math.sin(T * 1.1 + ph) * .12)), rx: -pit, sx: .66, sy: .66, sz: .66}); } }
        // ---- にんぎょうたち ----
        const bx = cam[0], bz = cam[2];
        for(const d of DOLLS){
            if(Math.abs(d.x - xB) > 64) continue;
            let x = d.wx, y = d.y, yaw = d.yaw, face = true, sc = d.sc; const ph = d.ph;
            switch(d.an){
                case "bob": y += Math.abs(Math.sin(T * 2.2 + ph)) * .18; break;
                case "hop": y += Math.max(0, Math.sin(T * 3.4 + ph)) * .6; break;
                case "wave": y += Math.abs(Math.sin(T * 5 + ph)) * .1; yaw += 0; break;
                case "dance": y += Math.abs(Math.sin(T * 4 + ph)) * .22; break;
                case "slide": x += Math.sin(T * .7 + ph) * 3.2; y += .02; face = false; yaw = Math.PI / 2 * (Math.cos(T * .7 + ph) > 0 ? 1 : -1); break;
                case "jump": { const u = (T * .5 + ph / TAU) % 1; if(u < .5){ y = d.y + Math.sin(u * 2 * Math.PI / 2 * 2) * 3.2 + .0; } else y = -3; face = false; yaw = d.yaw; break; }
                default: break;
            }
            if(face){ const to = Math.atan2(bx - x, bz - d.wz); yaw = to + (d.an === "wave" || d.an === "dance" ? Math.sin(T * 6 + ph) * .3 : Math.sin(T * 1.4 + ph) * .1); }
            D.push({m: d.m, x, y, z: d.wz, yaw, sx: sc, sy: sc, sz: sc});
        }
        // ---- おはなしの なかま（ピョン・ズルリン・ドスン）----
        story(g, R, D, xB, T, t, cam);
        // ---- ゆき・みずしぶき・はなび ----
        particles(g, R, D, xB, T, t, cam);
    },
    hud(R){ return NAMES[R.sec] || "ログ・スプラッシュ"; },
    end(g, R, ok){ stopVoices(R); capHide(); clearRoot(); bodyOn("splash", false); }
};
function inRampNow(x){ return inRamp(x) && x < LF[3].xd0; }
function nextScene(t){ const Z = ensure(), A = Z.A, L = Object.values(Z.secT).concat([A.tx.drop1, A.tx.drop2, A.tx.drop3, A.holdStart.photo, Z.total - 20]).filter((v) => v > t + 1).sort((a, b) => a - b); return L.length ? L[0] : t; }
function say(g, R, id){ const L = LINES[id]; if(!L) return; speak(g, R, "spl_" + id, L[0], L[1], L[2], false, {keep: true, pri: (id === "65" || id === "66" || id === "92" || id === "116" || id === "117") ? 1 : 0}); }

function showPhoto(g, R){
    const f = FACES[R.pho % 10], fr = FRAMES[(R.pho / 10 | 0) % 10], cap = CAPS[(R.pho / 10 | 0) % 10], ph = R.h.photo;
    ph.style.background = "#fff"; ph.innerHTML = "<div style='background:" + fr[0] + ";border-radius:4px;padding:10px 4px 6px;position:relative'><div style='position:absolute;left:4px;top:2px;font-size:clamp(12px,min(3.4vw,4vh),22px)'>" + fr[1] + "</div><div style='position:absolute;right:4px;top:2px;font-size:clamp(12px,min(3.4vw,4vh),22px)'>" + fr[1] + "</div><div style='font-size:clamp(28px,min(10vw,11vh),64px);line-height:1.1;white-space:nowrap'>" + f[0] + f[1] + "</div><div style='font-size:clamp(9px,min(2.4vw,3vh),13px);color:#345;margin-top:2px'>ガク　ミミ</div></div><div style='font-size:clamp(11px,min(2.8vw,3.4vh),15px);color:#333;font-weight:800;padding-top:5px'>" + cap + "</div>";
    ph.style.display = ""; ph.style.transition = "none"; ph.style.opacity = "0"; ph.style.transform = "translateY(-24px) rotate(-5deg)";
    requestAnimationFrame(() => { ph.style.transition = "opacity .5s, transform .7s cubic-bezier(.2,1.4,.4,1)"; ph.style.opacity = "1"; ph.style.transform = "rotate(-3deg)"; }); R.phoShown = true; R.flags.photoShown = 1;
}

// ---------- おはなしの なかま ----------
function story(g, R, D, xB, T, t, cam){
    const Zs = ensure().A, st = sec("story"), cv = sec("cave"), th = sec("thorn"), fi = sec("fin"), hole = HOLE(), L1 = LF[1], L2 = LF[2], L3 = LF[3];
    const put = (m, x, lat, y, yawMode, sc) => { const p = posAt(x, lat), yaw = yawMode === "path" ? p.yaw : yawMode === "boat" ? Math.atan2(cam[0] - p.x, cam[2] - p.z) : yawMode; D.push({m, x: p.x, y, z: p.z, yaw, sx: sc, sy: sc, sz: sc}); };
    const hop = (ph, k) => Math.max(0, Math.sin(T * (k || 5) + ph)) * .5;
    // ピョン：あなから ひょっこり → はしって にげる
    let pyX = null, pyLat = 8.6, py = 0;
    if(xB < st.x0 + 4) pyX = null;
    else if(xB < hole.x - 2){ pyX = hole.x; pyLat = hole.lat; py = -1.7 + 1.7 * ease((xB - (st.x0 + 4)) / 8) + (xB > st.x0 + 12 ? hop(0, 4) * .5 : 0); }
    else if(xB < L1.xl0){ pyX = Math.min(hole.x + (xB - (hole.x - 2)) * 2.2, xB + 15); pyLat = lerp(hole.lat, 8.6, clamp((xB - hole.x) / 8, 0, 1)); py = hop(0, 7); }
    else if(xB < L1.xp1){ pyX = L1.xl0 - 3; pyLat = 7; py = Math.abs(Math.sin(T * 4)) * .15; }
    else if(xB < cv.x0 + 14){ pyX = xB + 14; py = hop(0, 7); }
    else if(xB < cv.x1 - 4){ pyX = xB + 12; pyLat = -5.2; py = hop(0, 7); }
    else if(xB < L2.xp1){ pyX = L2.xl0 - 3; pyLat = 7; py = Math.abs(Math.sin(T * 4)) * .15; }
    else if(xB < th.x0 + 36){ pyX = Math.min(xB + 12, th.x0 + 36); pyLat = 7.6; py = pyX < th.x0 + 36 ? hop(0, 7) : Math.abs(Math.sin(T * 4)) * .15; }
    else if(xB < L3.xp1){ pyX = L3.xl0 - 3; pyLat = 7; py = Math.abs(Math.sin(T * 4)) * .15; }
    if(pyX !== null) put("sp_pyon", pyX, pyLat, py, "path", 1.3);
    // ズルリン：ピョンを おいかける（ぶっしゅ → ほらあな → はたけで いばらに つかまる）
    { let fx = null, fl = 9.2, yawM = "boat", fy = Math.abs(Math.sin(T * 5.4)) * .25;
      if(xB >= st.x0 + 28 && xB < L1.xl0){ fx = Math.max(st.x0 + 34, Math.min(xB + 6, L1.xl0 - 9)); fl = -9; }
      else if(xB >= L1.xp1 && xB < cv.x0 + 14){ fx = xB + 6; fl = 8.6; }
      else if(xB >= cv.x0 + 14 && xB < cv.x1 - 4){ fx = cv.x0 + 24 + 2 * Math.sin(T * 2); fl = 8.4; }
      else if(xB >= th.x0 - 4 && xB < th.x0 + 40){ fx = th.x0 + 14; fl = -7.2; yawM = Math.PI + Math.sin(T * 9) * .6; fy = Math.abs(Math.sin(T * 9)) * .12; }
      if(fx !== null) put("sp_fox", fx, fl, fy, yawM, 1.25); }
    // ドスン：ほらあなで ねている → おきる → はたけで にんじん → むらで ダンス
    { const bm = cv.x0 + 26;
      if(xB >= cv.x0 - 10 && xB < cv.x1 + 8){ const awake = xB > bm - 6, u = ease((xB - (bm - 6)) / 7); put("sp_bear", bm, 8.2, 0, awake ? "boat" : Math.PI * .9, awake ? lerp(1.2, 1.7, u) : 1.2 + .03 * Math.sin(T * 1.6)); }
      else if(xB >= th.x0 + 14 && xB < th.x0 + 54) put("sp_bear", th.x0 + 30, -9, Math.abs(Math.sin(T * 3)) * .12, "boat", 1.7);
      else if(xB >= fi.x0 && xB < fi.x1) put("sp_bear", fi.x0 + 13.6, 11.5, .8 + Math.abs(Math.sin(T * 3.4)) * .3, "boat", 1.5); }
    // おまつりの むら：ピョン・ズルリン も ステージで ダンス
    if(xB >= fi.x0 - 6 && xB < fi.x1 + 10){ put("sp_pyon", fi.x0 + 10.4, 11.5, .8 + Math.abs(Math.sin(T * 4)) * .35, "boat", 1.4); put("sp_fox", fi.x0 + 15.6, 11.5, .8 + Math.abs(Math.sin(T * 4.4 + 1)) * .3, "boat", 1.25); }
    // しゃしんの カメラ
    { const ph = Zs.holdStart.photo; if(t > ph - 12 && t < ph + 24){ const p = posAt(fi.x0 + 38, 4.4); D.push({m: "sp_cam", x: p.x, y: 0, z: p.z, yaw: Math.atan2(cam[0] - p.x, cam[2] - p.z), sx: 1.2, sy: 1.2, sz: 1.2}); } }
}
function secStartOf(k){ return ensure().secT[k] || 0; }

// ---------- つぶつぶ（ゆき・みずしぶき・はなび・あわ）----------
function particles(g, R, D, xB, T, t, cam){
    const Z = ensure(), A = Z.A, k = secAt(xB).k;
    // ゆき（ゆきぐにの あいだ）
    if(k === "snow"){ for(let i = 0; i < 46; i++){ const u = (T * (.08 + (i % 5) * .012) + i * .137) % 1, a = i * 2.399; D.push({s: "glow", x: cam[0] + Math.cos(a) * (3 + (i % 9) * 1.6) + Math.sin(T * .8 + i) * .6, y: cam[1] + 6 - u * 9, z: cam[2] + Math.sin(a) * (3 + (i % 7) * 1.7), w: .16, h: .16, c: [1, 1, 1], a: .8 * Math.sin(u * Math.PI)}); } }
    // はなびら・ほし（もり・うみ・むらで ふわふわ）
    if(k === "meadow" || k === "story" || k === "sea" || k === "fin"){ for(let i = 0; i < 18; i++){ const u = (T * .06 + i * .171) % 1, a = i * 2.1; D.push({s: "glow", x: cam[0] + Math.cos(a) * (4 + (i % 6) * 2.2), y: cam[1] - 1 + Math.sin(u * 6.28 + i) * .8 + u * 2, z: cam[2] + Math.sin(a) * (4 + (i % 5) * 2.4), w: .2, h: .2, c: k === "sea" ? [.7, .95, 1] : [1, .78, .86], a: .55 * Math.sin(u * Math.PI)}); } }
    // みずしぶき（おちて ぶつかった とき）
    for(const e of R.splashAt){ const τ = t - e.t; if(τ < 0 || τ > 3.2) continue; const f = LF[e.n], p = posAt(f.xd1 + 1.5, 0), pw = (f.up > 15) ? 1.5 : 1;
        for(let i = 0; i < 44; i++){ const ang = i * 2.399, sp = (2.6 + (i % 7) * .9) * pw, vx = Math.cos(ang) * sp * .7, vz = Math.sin(ang) * sp, vy = (4.4 + (i % 5) * 1.5) * pw; const x = p.x + vx * τ, z = p.z + vz * τ, y = BASE + vy * τ - 5 * τ * τ; if(y < BASE - .05) continue; D.push({s: "glow", x, y, z, w: .3 + (i % 3) * .08, h: .3 + (i % 3) * .08, c: [.78, .94, 1], a: clamp(1 - τ / 3.2, 0, 1) * .8}); } }
    // はなび（おまつりの むら ＋ しゃしん のとき）
    const fi = sec("fin"), ph = A.holdStart.photo;
    if(xB > fi.x0 - 4 || (t > ph - 3 && t < ph + 18)){ for(let b = 0; b < 4; b++){ const cyc = 3.4, u = ((T + b * 0.86) % cyc) / cyc, bi = Math.floor((T + b * .86) / cyc), r = ease(u) * 9, ox = Math.sin(bi * 7.3 + b * 2.1) * 14, oz = Math.cos(bi * 3.7 + b) * 10, cc = [[1, .5, .6], [1, .9, .4], [.5, .9, 1], [.7, 1, .6]][(bi + b) % 4];
        for(let i = 0; i < 16; i++){ const a = i / 16 * TAU; D.push({s: "star", x: cam[0] + 26 + ox + Math.cos(a) * r * .3, y: 16 + r * Math.sin(a) - u * u * 5 + b, z: cam[2] + oz + Math.sin(a * 1) * 0 + Math.cos(a) * r * .0 + Math.sin(a) * r * .0, w: .6, h: .6, c: cc, a: (1 - u) * .9}); } } }
}
export const __sim = () => ensure();
export const __dolls = () => DOLLS;
