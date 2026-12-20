// ===== 待ち列の 仕掛け・派手な 演出（2026-12-20）=====
//  すべての 待ち列（やりすぎ アドベンチャーも）の 道ばたに、うごく しかけと ひかる えんしゅつを ならべる。
//  ・くるくる かざぐるま／ひかる ゲート（くぐると はじける）／ふむと ひかる パッド／びっくり ばこ（ちかづくと とびだす）／おどる ひとたち
//  ・はしる ひかり／サーチライト／はなび／ながれぼし／ふわふわ ひかり ・エリアの はじめに ファンファーレ
//  ぜんぶ ひかりの つぶ（glow・star）と かんたんな かたちで つくる。 虫・魚・鳥・うさぎは だしません。
import {fxFlashSoft} from "./df-voice.js";
import {fx2Models, fx2Plan, fx2Init, fx2Fire, fx2Draw, isNew2, isSky, rangeOf} from "./df-qth-fx2.js";
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
// テーマごとの いろ（3つ）・しかけの しゅるい・ふわふわの うごき・ふむ ひかりの ことば
export const FX = {
    wheel:      {c: ["#ffe9a0", "#9ad8ff", "#c8a8ff"], kinds: ["pin", "gate", "pad", "dance", "fire", "comet"], amb: "up", pad: ["🌙 つきの ひかりが ひろがった！", "✨ ほしくずが ふってきた！"], gate: "🌟 ほしの ゲートを くぐったよ！", jack: "ぴょーん！"},
    drop:       {c: ["#ffd24a", "#7aa8ff", "#ff9ad8"], kinds: ["gate", "pad", "search", "comet", "fire", "pin"], amb: "up", pad: ["🔭 かんそくの ひかり！", "☄ ながれぼしが とんだ！"], gate: "🛰 かんそくの ゲートを つうか！", jack: "びっくり！"},
    ghost:      {c: ["#b8a0ff", "#5ad8b8", "#ffb860"], kinds: ["jack", "pad", "gate", "search", "dance", "fire"], amb: "swirl", pad: ["👻 ひとだまが ふわっと ひかった！", "🕯 ろうそくが ぱっと ともった！"], gate: "🚪 ふしぎな とびらを くぐったよ！", jack: "わっ！ おどろいた？"},
    splash:     {c: ["#7affd8", "#ffd24a", "#ff7ab0"], kinds: ["pin", "pad", "gate", "dance", "fire", "comet"], amb: "up", pad: ["💦 みずしぶきが はじけた！", "🌈 にじいろの あわが ひろがった！"], gate: "🌊 にじの ゲートを くぐったよ！", jack: "ぱしゃっ！"},
    safari:     {c: ["#ffd24a", "#7aff9a", "#ff9a5a"], kinds: ["pin", "jack", "dance", "pad", "gate", "fire"], amb: "swirl", pad: ["🌿 もりの ひかりが ひろがった！", "☀ ひなたの きらきら！"], gate: "🌴 ジャングルの ゲートを つうか！", jack: "がおーっ！（ぬいぐるみだよ）"},
    ship:       {c: ["#7ad8ff", "#ffd24a", "#ff8a8a"], kinds: ["gate", "search", "fire", "pad", "jack", "comet"], amb: "down", pad: ["⚓ いかりの ひかりが きらめいた！", "🚢 ふなでの ファンファーレ！"], gate: "🧭 こうかいの ゲートを つうか！", jack: "どーん！"},
    cosmo:      {c: ["#9ad8ff", "#c8a8ff", "#7affd8"], kinds: ["gate", "pad", "search", "comet", "fire", "pin"], amb: "swirl", pad: ["🪐 わくせいの ひかりが ひろがった！", "🚀 ロケットの ひが ともった！"], gate: "🌌 うちゅうの ゲートを つうか！", jack: "ぴこーん！"},
    sweets:     {c: ["#ff9ad8", "#ffe08a", "#9affd0"], kinds: ["pin", "jack", "dance", "pad", "gate", "fire"], amb: "down", pad: ["🍬 キャンディが はじけた！", "🎂 ケーキの ろうそくが ともった！"], gate: "🍭 おかしの ゲートを くぐったよ！", jack: "ぽんっ！ あまいよ！"},
    cheese:     {c: ["#ffd24a", "#ffb84a", "#fff2a8"], kinds: ["jack", "pad", "pin", "gate", "dance", "fire"], amb: "up", pad: ["🧀 チーズの ひかりが ひろがった！", "🗝 いせきの しかけが ひかった！"], gate: "🏛 いせきの ゲートを つうか！", jack: "ちゅーっ！（おもちゃだよ）"},
    randcoaster:{c: ["#ff7ab0", "#7affd8", "#ffd24a"], kinds: ["pin", "gate", "pad", "fire", "search", "dance"], amb: "swirl", pad: ["🎲 サイコロの ひかり！ なにが でるかな？", "🎢 ドキドキの ファンファーレ！"], gate: "🎰 ランダムの ゲートを つうか！", jack: "どっきり！"},
    yarisugi:   {c: ["#ff7ab0", "#ffd24a", "#7affd8"], kinds: ["pin", "gate", "pad", "jack", "dance", "search", "fire", "comet"], amb: "swirl", pad: ["🎉 やりすぎ ファンファーレ！", "🎆 どっかーん！ やりすぎだーっ！"], gate: "🎊 やりすぎの ゲートを つうか！", jack: "やりすぎ びっくり！"},
};
// ---- かたちの とうろく（いちどだけ）----
export function fxModels(K){
    const {box, cyl, sph} = K.h; let M; fx2Models(K);
    M = K.h.model("qf_pole").prims; cyl(M, 0, 0, 0, .06, .09, 3.2, "#d8d8ee", 6); sph(M, 0, 3.2, 0, .14, "#ffe9a0", 1, 6);
    M = K.h.model("qf_blade").prims; cyl(M, 0, 0, 0, .12, .12, .18, "#ffffff", 8); ["#ff7ab0", "#ffd24a", "#7affd8", "#9a8aff"].forEach((c, i) => { const a = i * TAU / 4; box(M, Math.cos(a) * .6, .04, Math.sin(a) * .6, 1.2, .05, .38, c, -a); });
    M = K.h.model("qf_post").prims; cyl(M, 0, 0, 0, .32, .38, .5, "#6a5ac8", 10); cyl(M, 0, .5, 0, .2, .24, 4.4, "#f4f0ff", 10); for(const y of [1.2, 2.4, 3.6]) cyl(M, 0, y, 0, .27, .27, .12, "#ffd24a", 10); sph(M, 0, 5.15, 0, .36, "#fff2b0", 1, 8);
    M = K.h.model("qf_pad").prims; cyl(M, 0, 0, 0, 1.55, 1.55, .05, "#4a3a9a", 20); cyl(M, 0, .05, 0, 1.35, 1.35, .04, "#fff8d0", 20); cyl(M, 0, .09, 0, 1.0, 1.0, .03, "#ffd24a", 20); cyl(M, 0, .12, 0, .55, .55, .03, "#ff7ab0", 16);
    M = K.h.model("qf_jbox").prims; box(M, 0, 0, 0, 1.3, 1.0, 1.3, "#ff7a8a", 0); box(M, 0, 0, 0, 1.34, .3, 1.34, "#ffffff", 0); box(M, 0, .62, 0, 1.4, .14, 1.4, "#ffd24a", 0); sph(M, 0, .5, .68, .1, "#fff8d0", 1, 5);
    M = K.h.model("qf_jhead").prims; sph(M, 0, .45, 0, .5, "#ffd9b8", 1, 8); box(M, -.18, .55, .4, .13, .18, .08, "#1a1a30", 0); box(M, .18, .55, .4, .13, .18, .08, "#1a1a30", 0); box(M, 0, .3, .45, .3, .07, .06, "#d84a5a", 0); cyl(M, 0, .85, 0, 0, .42, .75, "#6a5ac8", 8); sph(M, 0, 1.62, 0, .13, "#ffe9a0", 1, 6);
    M = K.h.model("qf_spring").prims; for(let i = 0; i < 6; i++) cyl(M, 0, i * .16, 0, .22, .22, .06, "#c8c8e8", 8);
    M = K.h.model("qf_stage").prims; box(M, 0, 0, 0, 4.6, .4, 3.0, "#5a4aa8", 0); box(M, 0, .4, 0, 4.2, .05, 2.6, "#ffe9a0", 0); box(M, 0, .1, 1.52, 4.6, .12, .08, "#ff7ab0", 0); for(const x of [-2.1, 2.1]){ cyl(M, x, .4, -1.2, .1, .1, 3.0, "#d8d8ee", 6); sph(M, x, 3.4, -1.2, .22, "#fff2b0", 1, 6); }
}
// ---- ならべる ばしょ：ならぶ たびに ランダム（df-qth-fx2.js が きめる）----
export function fxState(id, QP, s0, capZ){
    const T = QP.total; let hiMax = T - 48, hallLo = null; if(capZ !== undefined && capZ !== null){ for(let s = 0; s < T; s += 2){ if(QP.at(s)[2] > capZ){ hiMax = Math.min(hiMax, s - 8); hallLo = s; break; } } }   // まっすぐな 道には ぜんぶ、ホールの くねくね レーンには ホールでも あんぜんな しかけだけ
    const it = fx2Plan(QP, s0 || 0, T, hiMax, hallLo);
    const hd = (s) => { const a = QP.at(Math.max(0, s - .8)), b = QP.at(Math.min(T - .01, s + .8)); return Math.atan2(b[0] - a[0], b[2] - a[2]); };
    it.forEach((q, i) => { q.i = i; q.c = QP.at(clamp(q.s, 0, T - .01)); q.psi = hd(q.s); fx2Init(q); });
    return {id, F: FX[id] || FX.yarisugi, it, t: {}, f: {}, bursts: [], fs: {}, last: 0, prevS: -1, lastChT: -99};
}
// 道の ほうこうで ならべる：lat＝よこ（＋が ひだり）
const W = (q, SH, lat) => ({x: SH + q.c[0] - Math.cos(q.psi) * lat, z: q.c[2] + Math.sin(q.psi) * lat});
const paw = (QP, s, SH, lat) => { const c = QP.at(clamp(s, 0, QP.total - .01)), a = QP.at(clamp(s - .8, 0, QP.total - .01)), b = QP.at(clamp(s + .8, 0, QP.total - .01)), psi = Math.atan2(b[0] - a[0], b[2] - a[2]); return {x: SH + c[0] - Math.cos(psi) * lat, z: c[2] + Math.sin(psi) * lat, psi, h: c[1] || 0}; };
const burst = (R, x, y, z, cols, n) => R.fx.bursts.push({x, y, z, t0: R.fx.now, cols, n: n || 30, seed: Math.floor(R.fx.now * 97) + R.fx.bursts.length * 13});
// しかけ（その2）に わたす どうぐばこ
function mkH(g, R, F, q, sNow, QP, SH, T, D, cols){
    const t0 = F.t[q.i], mv = (m, x, y, z, yaw, sx, sy, sz, p, rx) => { if(!D) return; const o = {m, x, y, z, yaw: yaw || 0}; if(sx !== undefined){ o.sx = sx; o.sy = sy === undefined ? sx : sy; o.sz = sz === undefined ? sx : sz; } if(p) o.p = p; if(rx) o.rx = rx; D.push(o); };
    return {g, R, F, q, sNow, QP, SH, T, D, u: sNow - q.s, n: q.n, side: q.side, seed: q.seed, now: F.now, age: t0 === undefined ? -1 : F.now - t0,
        P: (off, lat) => paw(QP, q.s + off, SH, lat), C: (i) => cols[((i % 3) + 3) % 3],
        gl: (x, y, z, w, c, a) => { if(D) D.push({s: "glow", x, y, z, w, h: w, c, a}); }, st: (x, y, z, w, c, a) => { if(D) D.push({s: "star", x, y, z, w, h: w, c, a}); }, M: mv,
        mark: () => { F.t[q.i] = F.now; }, toast: (m, ms) => g.ui.toast(m, ms), sfx: (n) => g.sfx(n), flash: (a, c) => { try{ fxFlashSoft(a, c); }catch(_e){} },
        burst: (p, y, n) => burst(R, p.x, y, p.z, cols, n)};
}
// ---- しかけの はっどう（ふんだ・くぐった・ちかづいた）----
export function fxTick(g, R, sNow, QP, SH, chChanged){
    const F = R.fx; if(!F) return; F.now = g.t; const prev = F.prevS < 0 ? sNow : F.prevS; F.prevS = sNow;
    F.bursts = F.bursts.filter((b) => F.now - b.t0 < 2.2);
    const cols = F.F.c.map(rgb);
    for(const q of F.it){
        if(isNew2(q.kind)){ if(Math.abs(sNow - q.s) < 34) fx2Fire(mkH(g, R, F, q, sNow, QP, SH, 0, null, cols)); continue; }
        if(F.t[q.i] !== undefined) continue;
        if(q.kind === "jack"){ if(sNow > q.s - 6 && sNow < q.s + 10){ F.t[q.i] = F.now; const p = W(q, SH, q.side * 3.2); burst(R, p.x, 1.6, p.z, cols, 22); g.sfx("boo"); g.ui.toast("🎁 " + F.F.jack, 1800); } continue; }
        if(q.kind === "pad" || q.kind === "gate"){ if(prev < q.s + .3 && sNow >= q.s - .3 || (sNow > q.s - .3 && sNow < q.s + 3)){ F.t[q.i] = F.now; const p = W(q, SH, 0); burst(R, p.x, q.kind === "gate" ? 4.5 : .6, p.z, cols, q.kind === "gate" ? 44 : 34); g.sfx(q.kind === "gate" ? "stamp" : "ok"); g.ui.toast(q.kind === "gate" ? F.F.gate : F.F.pad[q.n % F.F.pad.length], 2200); try{ fxFlashSoft(.22, F.F.c[q.n % 3]); }catch(_e){} } }
    }
    if(chChanged){ const c = QP.at(clamp(sNow, 0, QP.total - .01)); burst(R, SH + c[0], 5.5, c[2] + 5, cols, 56); g.sfx("fan"); }
}
// ---- えがく ----
export function fxDyn(D, g, R, T, QP, SH, sNow){
    const F = R.fx; if(!F) return; F.now = g.t; const cols = F.F.c.map(rgb), C = (i) => cols[((i % 3) + 3) % 3];
    const gl = (x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a}), st = (x, y, z, w, c, a) => D.push({s: "star", x, y, z, w, h: w, c, a});
    const cam = paw(QP, sNow, SH, 0);
    // はしる ひかり（みちの りょうはしを 出口の ほうへ）
    { const s0 = Math.floor(sNow / 3) * 3; for(let k = -2; k < 17; k++){ const s = s0 + k * 3; if(s < 0 || s > QP.total - 12) continue; for(const sd of [-1, 1]){ const p = paw(QP, s, SH, sd * 1.95), a = Math.pow(.5 + .5 * Math.sin(s * .5 - T * 6), 5); gl(p.x, (p.h || 0) + .22, p.z, .5 + a * .9, C(k + (sd > 0 ? 1 : 0)), .25 + a * .7); } } }
    // ふわふわ ひかり
    { const base = Math.floor((sNow - 20) / 120) * 120, m = F.F.amb; for(let i = 0; i < 38; i++){ let s = base + hash(i) * 120; if(s < sNow - 20) s += 120; const lat = (hash(i + 7) - .5) * 20, p = paw(QP, s, SH, lat), ph = (T * (.18 + hash(i + 3) * .15) + hash(i + 11)) % 1, y = m === "down" ? 8 - ph * 8 : ph * 8, sw = m === "swirl" ? Math.sin(T * 1.3 + i) * 1.2 : Math.sin(T + i) * .4;
        gl(p.x + sw, y + .3, p.z + (m === "swirl" ? Math.cos(T * 1.3 + i) * 1.2 : 0), .45 + hash(i + 5) * .4, C(i), Math.sin(ph * Math.PI) * .8); } }
    // いま「そらの しかけ」の ちかくに いる ときは、ふだんの はなび・ながれぼしは おやすみ（かぶらない ように）
    const skyBusy = F.it.some((q) => isSky(q.kind) && Math.abs(sNow - q.s) < rangeOf(q.kind) + 4);
    // はなび（そらで ときどき）
    for(let q = 0; q < (skyBusy ? 0 : 2); q++){ const per = 2.2, slot = Math.floor((T + q * 1.1) / per), age = (T + q * 1.1) - slot * per; if(age > 1.7) continue; const key = slot * 2 + q; if(!F.fs[key]){ F.fs[key] = {s: clamp(sNow + 22 + hash(key) * 36, 0, QP.total - 6), lat: (hash(key + 4) - .5) * 26, y: 11 + hash(key + 9) * 7}; if(Object.keys(F.fs).length > 12) delete F.fs[Object.keys(F.fs)[0]]; }
        const o = F.fs[key], p = paw(QP, o.s, SH, o.lat), n = 26, col = C(key); if(age < .25) gl(p.x, o.y, p.z, 5 * (1 - age / .25) + 1, [1, 1, .9], .8 * (1 - age / .25));
        for(let i = 0; i < n; i++){ const a = i * 2.39996, b = Math.acos(1 - 2 * (i + .5) / n), sp = 6.5 + hash(i + key) * 2.2, k = age * (1 - age * .18); st(p.x + Math.cos(a) * Math.sin(b) * sp * k, o.y + Math.cos(b) * sp * k - 2.2 * age * age, p.z + Math.sin(a) * Math.sin(b) * sp * k, .55, i % 3 ? col : [1, 1, .9], clamp(1.2 - age / 1.7, 0, 1)); } }
    // ながれぼし
    { const per = 2.6, slot = Math.floor(T / per), age = T - slot * per; if(age < 1.3 && !skyBusy){ const key = 500 + slot; if(!F.fs[key]) F.fs[key] = {s: clamp(sNow + 10 + hash(key) * 40, 0, QP.total - 6), lat: (hash(key + 2) - .5) * 24, y: 12 + hash(key + 5) * 6}; const o = F.fs[key], p = paw(QP, o.s, SH, o.lat);
            for(let k = 0; k < 7; k++){ const u = age - k * .045; if(u < 0) continue; st(p.x - u * 16, o.y - u * 8, p.z + u * 5, .9 - k * .1, [1, .96, .8], (1 - age / 1.3) * (1 - k * .13)); } } }
    // ふんだ・くぐった ときの はじけ
    for(const b of F.bursts){ const age = F.now - b.t0; for(let i = 0; i < b.n; i++){ const a = hash(i + b.seed) * TAU, v = 2 + hash(i * 3 + b.seed) * 5, up = 3 + hash(i * 5 + b.seed) * 5; st(b.x + Math.cos(a) * v * age, b.y + up * age - 5 * age * age, b.z + Math.sin(a) * v * age, .4 + hash(i) * .3, b.cols[i % 3], clamp(1.4 - age / 1.6, 0, 1)); } }
    // ちかくの しかけ
    for(const q of F.it){
        if(q.s < sNow - 40 || q.s > sNow + 62) continue; const k = q.kind;
        if(isNew2(k)){ if(Math.abs(sNow - q.s) <= rangeOf(k) + 6) fx2Draw(mkH(g, R, F, q, sNow, QP, SH, T, D, cols)); continue; }
        if(q.s < sNow - 25) continue;
        if(k === "pin"){ const p = W(q, SH, q.side * 4.8), y0 = q.c[1] || 0; D.push({m: "qf_pole", x: p.x, y: y0, z: p.z, yaw: 0}); D.push({m: "qf_blade", x: p.x, y: y0 + 3.2, z: p.z, yaw: T * (3.2 + (q.n % 3)) * (q.side)}); for(let j = 0; j < 4; j++){ const a = T * 3.2 * q.side + j * TAU / 4; gl(p.x + Math.cos(a) * 1.2, y0 + 3.3, p.z + Math.sin(a) * 1.2, .5, C(j), .8); } }
        else if(k === "pad"){ const p = W(q, SH, 0), fired = F.t[q.i] !== undefined, pulse = .5 + .5 * Math.sin(T * 4 + q.n); D.push({m: "qf_pad", x: p.x, y: (q.c[1] || 0) + .02, z: p.z, yaw: T * .6}); gl(p.x, .7, p.z, 2.4 + pulse * .8, C(q.n), .35 + pulse * .3 + (fired ? 0 : .15));
            for(let j = 0; j < 8; j++){ const a = T * 1.6 + j * TAU / 8; st(p.x + Math.cos(a) * 1.25, .8 + Math.sin(T * 3 + j) * .15, p.z + Math.sin(a) * 1.25, .35, C(j), .85); }
            if(fired){ const age = F.now - F.t[q.i]; if(age < 1.4) for(let j = 0; j < 20; j++){ const a = j * TAU / 20; st(p.x + Math.cos(a) * age * 4.2, .5, p.z + Math.sin(a) * age * 4.2, .5, C(j), 1 - age / 1.4); } } }
        else if(k === "gate"){ const p = W(q, SH, 0), y0 = q.c[1] || 0, fired = F.t[q.i] !== undefined, ps = q.psi;
            for(const sd of [-1, 1]){ const w = W(q, SH, sd * 3.6); D.push({m: "qf_post", x: w.x, y: y0, z: w.z, yaw: 0}); gl(w.x, y0 + 5.2, w.z, 1.6, C(q.n + (sd > 0 ? 1 : 0)), .7); }
            for(let j = 0; j < 11; j++){ const lat = -3.6 + j * .72, w = W(q, SH, lat), a = Math.pow(.5 + .5 * Math.sin(T * 8 - j * .8), 3); gl(w.x, y0 + 5.2, w.z, .5 + a * .5, C(j), .35 + a * .6); }
            for(let j = 0; j < 12; j++){ const a = T * (fired ? 5 : 2) + j * TAU / 12, lat = Math.cos(a) * 3.0, w = W(q, SH, lat); st(w.x, y0 + 3.4 + Math.sin(a) * 2.6, w.z, .45, C(j), .85); }
            gl(p.x, y0 + 3.4, p.z, 7, C(q.n), .1 + .06 * Math.sin(T * 3)); }
        else if(k === "jack"){ const lat = q.side * 3.2, p = W(q, SH, lat), y0 = q.c[1] || 0, yaw = q.psi + q.side * Math.PI / 2, t0 = F.t[q.i], age = t0 === undefined ? -1 : F.now - t0;
            let hy = .55; if(age >= 0){ const u = Math.min(age, 3); hy = .55 + (u < .35 ? u / .35 * 1.5 : 1.5 * Math.max(0, 1 - Math.min(1, (u - .35) / 1.5) * .35)) + Math.sin(T * 9) * .06 * (age < 3 ? 1 : 0); }
            else hy += Math.sin(T * 2 + q.n) * .01; D.push({m: "qf_jbox", x: p.x, y: y0, z: p.z, yaw}); D.push({m: "qf_spring", x: p.x, y: y0 + .6, z: p.z, yaw, sy: Math.max(.01, (hy - .5) / .9 * 1.0)}); D.push({m: "qf_jhead", x: p.x, y: y0 + hy, z: p.z, yaw: yaw + (age >= 0 ? Math.sin(T * 7) * .35 : 0), sx: 1.1, sy: 1.1, sz: 1.1});
            gl(p.x, y0 + 1.3, p.z, 2.2, C(q.n), .22 + (age >= 0 && age < 2 ? .3 : 0)); st(p.x, y0 + 2.8 + Math.sin(T * 3) * .15, p.z, .5, C(q.n + 1), .8); }
        else if(k === "dance"){ const p = W(q, SH, q.side * 7.4), y0 = q.c[1] || 0, yaw = q.psi + q.side * Math.PI / 2;
            D.push({m: "qf_stage", x: p.x, y: y0, z: p.z, yaw});
            for(let j = 0; j < 3; j++){ const w = (j - 1) * 1.3, gx = p.x + Math.cos(q.psi) * -w * 0 + Math.cos(q.psi) * 0, off = w, gp = {x: p.x + Math.sin(yaw) * 0 - Math.cos(q.psi) * off * 0 + Math.cos(yaw + Math.PI / 2) * off * -1, z: p.z + Math.sin(yaw + Math.PI / 2) * off * 1};
                const hop = Math.abs(Math.sin(T * 5 + j * 1.3)) * .35; D.push({m: "guest" + ((q.n + j * 2) % 6), p: "guest" + ((q.n + j * 2) % 6), x: p.x + Math.cos(yaw + Math.PI / 2) * -off, y: y0 + .45 + hop, z: p.z + Math.sin(yaw + Math.PI / 2) * -off, yaw: yaw + Math.sin(T * 3 + j) * .5, sx: 1.05, sy: 1.05, sz: 1.05}); }
            for(let j = 0; j < 4; j++){ const a = T * 2 + j * TAU / 4; gl(p.x + Math.cos(a) * 2.4, y0 + 3.4, p.z + Math.sin(a) * 2.4, 1.3, C(j), .55 + .3 * Math.sin(T * 6 + j)); }
            for(let j = 0; j < 6; j++){ const ph = (T * .6 + j / 6) % 1; st(p.x + Math.sin(j * 2.3) * 1.8, y0 + .8 + ph * 4, p.z + Math.cos(j * 2.3) * 1.2, .4, C(j), Math.sin(ph * Math.PI)); } }
        else if(k === "search"){ for(const sd of [-1, 1]){ const p = W(q, SH, sd * 8.2), y0 = q.c[1] || 0, a = Math.sin(T * 1.1 + q.n * 1.7 + (sd > 0 ? 0 : 2)) * .75, col = C(q.n + (sd > 0 ? 0 : 1));
                gl(p.x, y0 + .8, p.z, 1.4, col, .9); for(let j = 1; j < 11; j++){ const d = j * 1.7, lat = sd * 8.2 - sd * Math.sin(a) * d * .9, w = W(q, SH, lat); gl(w.x, y0 + .8 + Math.cos(a) * d * .95, w.z, .8 + j * .12, col, .5 - j * .03); } } }
    }
    // ホールの まえ：はなびの うちあげを ふやす
    if(sNow > QP.total - 70){ const sl = Math.floor(T * 2), age = T * 2 - sl; if(age < .7) for(let j = 0; j < 8; j++){ const a = j * TAU / 8; st(cam.x + Math.cos(a) * (age * 8 + 2), 4 + age * 6, cam.z + 6 + Math.sin(a) * (age * 5), .5, C(sl + j), 1 - age / .7); } }
}
