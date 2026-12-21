// ===== チーズいせき：ふつうの 10エリアの 「しかけ」 10しゅるい（2026-12-16）=====
//  へや（1〜10）× しかけ（10しゅるい）＝ 100エリア。 ライドの たびに、へやごとに しかけを ランダムで 1つ えらぶ（10エリア）。
//  どの しかけにも 「どっきり」（15びょう あたりで、まっくらに → ぱーっと ひかる ばくはつ）が ある。 ぜんぶ ひかりの つぶ・ほしの つぶ だけ
//  （ばしょを ふさぐ ものは だしません＝はしらを すりぬけたり、レールの うえに かたい ものが でたり しない）。 いきものは でません。
import {clamp} from "./df-xlib.js";

const sn = Math.sin, cs = Math.cos, sm = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), TAU = Math.PI * 2;
import {backDir} from "./df-x-cheese-kits.js";
export const W0 = 6, W1 = 25, DOKI = 15.2;   // しかけの はじまり・おわり・どっきりの じこく（ほんとうの びょう）
export const GIM = [
    {n: "チーズあめ", ic: "🧀", boom: "チーズ ばくはつ！", col: [[1, .9, .4], [1, .75, .25], [1, 1, .7]], sfx: "plop"},
    {n: "シャボンの道", ic: "🫧", boom: "シャボン ぼーん！", col: [[.6, .9, 1], [1, .75, .95], [.8, 1, .8]], sfx: "plop"},
    {n: "星の シャワー", ic: "🌠", boom: "流れ星全部！", col: [[1, .95, .6], [.7, .9, 1], [1, .75, .9]], sfx: "sparkle"},
    {n: "あかりの つぶ", ic: "✨", boom: "あかりの つぶ だいしゅうごう！", col: [[.8, 1, .5], [1, 1, .6], [.6, 1, .8]], sfx: "tick"},
    {n: "光の ショー", ic: "🔦", boom: "ライト ぜんかい！", col: [[1, .5, .8], [.5, .8, 1], [1, 1, .5]], sfx: "chime"},
    {n: "もくもく けむり", ic: "☁️", boom: "もくもく どかーん！", col: [[1, 1, 1], [.9, .95, 1], [1, .95, .85]], sfx: "plop"},
    {n: "ドンドン たいこ", ic: "🥁", boom: "ドドドーン！", col: [[1, .6, .3], [1, .85, .3], [1, .4, .4]], sfx: "thunk"},
    {n: "つむじかぜ", ic: "🌪️", boom: "だいせんぷう！", col: [[.7, 1, .7], [1, .9, .5], [.9, .7, .4]], sfx: "whoosh"},
    {n: "お菓子の はなび", ic: "🎆", boom: "だいはなび！", col: [[1, .5, .6], [1, .9, .3], [.5, .9, 1]], sfx: "sparkle"},
    {n: "虹の かけはし", ic: "🌈", boom: "虹の だいアーチ！", col: [[1, .3, .3], [1, .8, .2], [.4, .9, .4], [.4, .7, 1], [.8, .5, 1]], sfx: "chime"},
];
const glow = (D, x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a});
const star = (D, x, y, z, w, c, a) => D.push({s: "star", x, y, z, w, h: w, c, a});

// ライドの はじめに ぜんぶ ランダムで きめる：ベースの へや（20しゅるい）から 10こ（ならびも ランダム）、へやごとに しかけ（10しゅるい）も ランダム。
//  200エリア（20へや × 10しかけ）の なかから 8エリア（2026-12-20：10→7→8。エリアは けさず、1回の ライドで 通る 数だけ 8に した）。 テスト用：g._chRo（へやの ばんごうの はいれつ）／g._chVr（しかけの ばんごう）で きめうち
export const NORM = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];   // ふつうの エリアに なれる ベースの へや（ばんごうは SCN の じゅんばん）
export const NR = 8;   // 1回の ライドで 通る ふつうの エリアの 数（1エリア 30びょう（2026-12-20：31→30。曲は 1エリア ぶん 30びょう ちょうど）。 30 × 8 ＝ 240びょう ＝ 曲の ながさ）
export const isNorm = (k) => (k >= 1 && k <= 10) || (k >= 14 && k <= 23);
const shuffle = (a) => { for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function pickRide(g, SCN){
    const avail = NORM.filter((k) => k < SCN.length && k !== 16 && k !== 22);   // 2026-12-21：うしろむきの まま すすむ へや（16・22）は だす かいすうを おさえる ため はずす（バックは 1ライドで 1〜2回まで）
    let mid = Array.isArray(g._chRo) && g._chRo.length === NR ? g._chRo.slice() : shuffle(avail.slice()).slice(0, NR);
    if(!Array.isArray(g._chRo) && avail.includes(5) && !mid.includes(5)) mid[Math.floor(Math.random() * mid.length)] = 5;   // 写真撮影の場面（5 トロッコ きゅうこうか）は かならず 入れる（フィナーレで 写真が ひょうじ される）
    if(!Array.isArray(g._chRo)){   // ホームラン（5）の あとは バックで つぎの エリアへ ＝ 5の となりは 「そとの へや（14〜23）」に する
        const kit = (k) => k >= 14 && k <= 23; let i5 = mid.indexOf(5);
        if(i5 >= 0){ let kj = mid.findIndex(kit);
            if(kj < 0){ const ks = avail.filter((k) => kit(k) && !mid.includes(k)), slot = mid.findIndex((k) => k !== 5); if(ks.length && slot >= 0){ mid[slot] = ks[Math.floor(Math.random() * ks.length)]; kj = slot; } }
            if(kj >= 0 && !(i5 + 1 < mid.length && kit(mid[i5 + 1]))){ const kv = mid.splice(kj, 1)[0]; i5 = mid.indexOf(5); mid.splice(i5 + 1, 0, kv); } } }
    if(!Array.isArray(g._chRo)){   // 「そらから つぎへ」を バックと おなじ 回数 つくれるよう、そらへ とびだせる へや（15・17・19・21・23）を 3つ つなげて ならべる
        const SK = (k) => k === 15 || k === 17 || k === 19 || k === 21 || k === 23, i5 = mid.indexOf(5), nx = i5 >= 0 ? mid[i5 + 1] : undefined, need = SK(nx) ? 2 : 3, protect = new Set([5, nx]);
        for(let guard = 0; guard < 8 && mid.filter((k) => k >= 14 && k <= 23).length < 5; guard++){ const c = avail.filter((k) => k >= 14 && k <= 23 && !mid.includes(k)), slot = mid.findIndex((q) => !protect.has(q) && !(q >= 14 && q <= 23)); if(!c.length || slot < 0) break; mid[slot] = c[Math.floor(Math.random() * c.length)]; }   // バック・そらの つなぎを つくる ための 「そとの へや」を 5つ いじょう
        let others = mid.filter((k) => SK(k) && k !== nx);
        while(others.length < need){ const c = avail.filter((k) => SK(k) && !mid.includes(k)), slot = mid.findIndex((q) => !protect.has(q) && !SK(q)); if(!c.length || slot < 0) break; const k = c[Math.floor(Math.random() * c.length)]; mid[slot] = k; others.push(k); }
        others = others.slice(0, need);
        if(others.length === need){ for(const k of others) mid.splice(mid.indexOf(k), 1); const at = (nx !== undefined ? mid.indexOf(nx) : mid.indexOf(5)) + 1; mid.splice(at, 0, ...others); } }
    const ro = [0, ...mid, 11, 12, 13], vr = [], prev = g._chVrPrev || [];
    for(const k of avail){ let v = Array.isArray(g._chVr) ? g._chVr[k] : (typeof g._chVr === "number" ? g._chVr : -1);
        if(!(v >= 0 && v < GIM.length)){ do v = Math.floor(Math.random() * GIM.length); while(v === prev[k] && GIM.length > 1); } vr[k] = v; }
    g._chVrPrev = vr.slice();
    const tS = []; let acc = 0; for(const k of ro){ tS[k] = acc; acc += SCN[k].dr; }
    return {ro, vr, tS};
}
export const variName = (R, k) => R && R.vr && R.vr[k] != null ? GIM[R.vr[k]].ic + GIM[R.vr[k]].n : "";
// セリフ：ほんとうの びょうで 8びょうめ（a）と 19びょうめ（b）
export const VLINES = [[8, "va"], [19, "vb"]];
// どっきりの ゆれ（rideState から）
export const variKick = (ur) => ur > DOKI + .4 && ur < DOKI + 2.2 ? .5 * Math.exp(-(ur - DOKI - .4) * 2.6) : 0;

// こうかおん・フラッシュ・どっきり
export function variFx(C, g, R, V, ur, once){
    if(!isNorm(V.k) || !R.vr) return;
    const vi = R.vr[V.k], G = GIM[vi]; if(!G) return;
    const {boom, flash, vib} = C;
    if(vi === 6) for(let q = 0; q < 26; q++) once("dr" + q, W0 + q * .7, () => g.sfx("thunk"));
    else if(vi === 8) for(const t of [9.6, 12.4, 18.2, 21.0]) once("fw" + t, t, () => { g.sfx("sparkle"); g.sfx("boing"); });
    else if(vi === 7) for(const t of [7, 11, 18, 22]) once("wd" + t, t, () => g.sfx("whoosh"));
    else if(vi === 0 || vi === 1 || vi === 5) for(let q = 0; q < 6; q++) once("pl" + q, 7.5 + q * 3.1, () => g.sfx("plop"));
    else for(let q = 0; q < 4; q++) once("sx" + q, 7.5 + q * 4.4, () => g.sfx(G.sfx));
    once("dk0", DOKI - 1.2, () => { g.sfx("rumble"); flash(R, .35, "#101018"); });
    once("dk1", DOKI - .3, () => { flash(R, .5, "#101018"); });
    once("dk2", DOKI + .4, () => { g.sfx("sparkle"); g.sfx("chime"); g.sfx("boing"); boom(R, G.boom); flash(R, .5, "#fff0a0"); vib([40, 30, 90, 30, 60]); });
    once("dk3", DOKI + 1.4, () => g.sfx("sparkle"));
}

// ひかりの つぶ（へやを ふさがない：ぜんぶ ひかり・ほしだけ）
export function variDyn(C, g, R, D, V, T, ur){
    if(!isNorm(V.k) || !R.vr) return;
    const vi = R.vr[V.k], G = GIM[vi]; if(!G || ur < W0 - .5 || ur > W1 + 4.5) return;
    const {pp} = C, s0 = V.s, col = G.col, nc = col.length;
    const a0 = sm((ur - W0) / 1.5) * (1 - sm((ur - W1) / 1.5));
    const P = (f, lat, y) => pp(s0 + backDir(V.k, V.u) * f, lat, y);
    if(a0 > .01){
        if(vi === 0){   // チーズあめ
            for(let i = 0; i < 52; i++){ const f = (T * .5 + i * .0192) % 1, p = P(2 + (i * 53) % 12, ((i * 37) % 17 - 8) * .75, 8 - f * 8); glow(D, p.x, p.y, p.z, .6 + (i % 3) * .15, col[i % nc], .9 * a0); if(i % 6 === 0) star(D, p.x, p.y, p.z, .55, [1, 1, .8], .8 * a0); }
        } else if(vi === 1){   // シャボンだま
            for(let i = 0; i < 30; i++){ const f = (T * .16 + i * .0333) % 1, p = P(1.5 + (i * 41) % 13, ((i * 29) % 15 - 7) * .8 + sn(T + i) * .4, f * 6.5), w = 1.1 + (i % 4) * .4; glow(D, p.x, p.y, p.z, w, col[i % nc], .5 * a0 * sm(f * 6) * (1 - sm((f - .85) * 6))); glow(D, p.x + w * .15, p.y + w * .15, p.z, w * .3, [1, 1, 1], .6 * a0); }
        } else if(vi === 2){   // ほしの シャワー
            for(let i = 0; i < 44; i++){ const f = (T * .38 + i * .0227) % 1, p = P(1.5 + (i * 47) % 14, ((i * 31) % 17 - 8) * .8, 9 - f * 9); star(D, p.x, p.y, p.z, .62 + (i % 3) * .2, col[i % nc], .95 * a0); }
        } else if(vi === 3){   // ほたる
            for(let i = 0; i < 42; i++){ const p = P(1 + (i * 37) % 14 + sn(T * .6 + i) * 1.4, ((i * 23) % 15 - 7) * .8 + cs(T * .5 + i * 1.3) * 1.2, .6 + (i * 13) % 50 / 10 + sn(T * .8 + i) * .6); glow(D, p.x, p.y, p.z, .55 + (i % 3) * .1, col[i % nc], .9 * a0 * (.45 + .55 * Math.abs(sn(T * 2.2 + i * 1.7)))); }
        } else if(vi === 4){   // ひかりの ショー：さんぼんの ビームが ぐるぐる
            for(let b = 0; b < 8; b++){ const lat = (b % 2 ? 1 : -1) * (4 + (b >> 1) * 1.6) + sn(T * 1.3 + b) * 2.2, f = 4 + b * 1.6; for(let y = 0; y < 11; y++){ const p = P(f, lat + sn(T * 1.7 + b) * y * .25, y * .9); glow(D, p.x, p.y, p.z, .9 + y * .1, col[b % nc], .42 * a0 * (1 - y / 14)); } }
        } else if(vi === 5){   // もくもく けむり
            for(let i = 0; i < 26; i++){ const f = (T * .13 + i * .0385) % 1, p = P(1 + (i * 43) % 13, (i % 2 ? 1 : -1) * (3.2 + (i * 7) % 4 * .6), f * 4.5); glow(D, p.x, p.y, p.z, 1.6 + f * 1.6, col[i % nc], .2 * a0 * sm(f * 5) * (1 - sm((f - .6) * 2.5))); }
        } else if(vi === 6){   // ドンドン たいこ：びーとに あわせて わっかが ひろがる
            for(let q = 0; q < 3; q++){ const f = ((T / .7) + q / 3) % 1, r = 1 + f * 8, c = P(6, 0, .9 + f * .6); for(let j = 0; j < 22; j++){ const a = j / 22 * TAU, p = pp(s0 + 6 + cs(a) * r * .9, sn(a) * r * 1.0, .8 + f * .6); star(D, p.x, p.y, p.z, .75 * (1 - f * .5), col[(j + q) % nc], .9 * a0 * (1 - f)); } }
        } else if(vi === 7){   // つむじかぜ
            for(let i = 0; i < 44; i++){ const f = (i / 44 + T * .12) % 1, a = f * 14 + i, r = 1.6 + f * 3.4, p = P(7 + cs(a) * r, sn(a) * r * 1.1, .8 + f * 4.5); glow(D, p.x, p.y, p.z, .5 + (i % 3) * .12, col[i % nc], .9 * a0 * sm(f * 6) * (1 - sm((f - .85) * 6))); }
        } else if(vi === 8){   // おかしの はなび（ばくはつの ところで）
            for(const [tb, lat] of [[9.6, -7], [12.4, 8], [18.2, -9], [21.0, 7]]){ const w = (ur - tb) / 2.2; if(w < 0 || w > 1) continue; for(let j = 0; j < 40; j++){ const a = j / 40 * TAU, r = (1 - (1 - w) * (1 - w)) * 5, p = P(13, lat + cs(a) * r, 9 + sn(a) * r * .9 - w * w * 2.4); star(D, p.x, p.y, p.z, .8 * (1 - w * .5), col[j % nc], .95 * (1 - w)); } if(w < .12) glow(D, P(13, lat, 9).x, 9, P(13, lat, 9).z, 4, [1, 1, .9], .7 * (1 - w / .12)); }
        } else if(vi === 9){   // にじの かけはし：おおきな アーチ（レールの りょうわき・うえ）
            for(let b = 0; b < nc; b++) for(let j = 0; j <= 36; j++){ const a = j / 36 * Math.PI, p = P(11 + b * .35, cs(a) * (7.4 + b * .55), sn(a) * (6.5 + b * .5)); glow(D, p.x, p.y, p.z, 1.1, col[b], .8 * a0); }
        }
    }
    // どっきり！（まっくら → ばくはつ）：ひかりの つぶが 360どに ひろがる
    const w = (ur - DOKI - .4) / 2.4;
    if(w > 0 && w < 1){
        const f = 1 - (1 - w) * (1 - w), N = 120, c0 = P(7, 0, 3.0);
        for(let j = 0; j < N; j++){ const a = j * 2.399, el = ((j * 53) % 90 - 25) / 57 * 1.2, r = f * (4 + (j % 5) * 1.5), p = pp(s0 + 7 + cs(a) * cs(el) * r, sn(a) * cs(el) * r * 1.1, 3.0 + sn(el) * r * .8 - w * w * 3); (j % 3 ? glow : star)(D, p.x, p.y, p.z, (j % 3 ? 1.0 : .9) * (1 - w * .6), col[j % nc], .95 * (1 - w * w)); }
        glow(D, c0.x, c0.y, c0.z, 11 * (1 - w) + 1.5, [1, 1, .85], .5 * (1 - w));
    }
}

// ---- へやごとの 「くうき」（ひかりの いろ・きりの いろ・みとおし）：10この ふつうの エリアは ぜんぶ ちがう ふんいき ----
//  1 あめいろの ほらあな／2 ももいろ／3 あおぞら／4 くらい むらさき／5 ゆうやけ／6 きいろみどり／7 あおみどり／8 まぶしい しろ／9 よぞら／10 ミントグリーン。 しかけの いろが 2わり まざる
const MOOD = {
    1: {fog: [.33, .22, .09], amb: [.86, .7, .48], near: 30, far: 130},
    2: {fog: [.96, .66, .84], amb: [1, .88, .98], near: 45, far: 190},
    3: {fog: [.52, .76, 1], amb: [.92, 1, 1.12], near: 60, far: 250},
    4: {fog: [.17, .1, .3], amb: [.7, .64, .96], near: 26, far: 115},
    5: {fog: [1, .56, .32], amb: [1, .84, .68], near: 60, far: 250},
    6: {fog: [.74, .86, .34], amb: [1, 1.02, .72], near: 40, far: 190},
    7: {fog: [.12, .46, .48], amb: [.78, 1, 1.02], near: 30, far: 150},
    8: {fog: [1, .97, .82], amb: [1.08, 1.06, 1], near: 50, far: 210},
    9: {fog: [.03, .05, .2], amb: [.64, .76, 1.14], near: 24, far: 120},
    10: {fog: [.66, .96, .78], amb: [.96, 1.06, .96], near: 50, far: 230},
    14: {fog: [.55, .85, .98], amb: [.82, .98, 1.14], near: 30, far: 150},
    15: {fog: [.5, .1, .03], amb: [1.1, .72, .55], near: 40, far: 170},
    16: {fog: [.32, .48, .3], amb: [.88, 1, .74], near: 30, far: 140},
    17: {fog: [.3, .82, .78], amb: [.9, 1.06, 1.06], near: 70, far: 260},
    18: {fog: [.06, .26, .16], amb: [.78, .96, .76], near: 24, far: 120},
    19: {fog: [.99, .86, .52], amb: [1.1, 1.02, .84], near: 70, far: 280},
    20: {fog: [.9, .84, 1], amb: [1.06, 1, 1.1], near: 50, far: 220},
    21: {fog: [.1, .02, .13], amb: [.72, .66, 1], near: 20, far: 110},
    22: {fog: [.03, .3, .46], amb: [.7, .98, 1.1], near: 24, far: 125},
    23: {fog: [.5, .04, .36], amb: [.86, .7, 1.1], near: 30, far: 150}
};
const DEF = {near: 40, far: 170};
export function moodTick(ZONES, g, R, k, dt, SEAS){
    const Z = ZONES.cheese; if(!Z) return;
    const S = SEAS && SEAS[R.csea || "winter"]; let tf, ta, tn = DEF.near, tr = DEF.far;
    if(isNorm(k) && MOOD[k]){ const m = MOOD[k], G = R.vr && GIM[R.vr[k]], c = G ? G.col[0] : [1, 1, 1];
        tf = m.fog.map((v, i) => v * .8 + c[i] * .2 * Math.max(.25, v * 1.2)); ta = m.amb.slice(); tn = m.near; tr = m.far; }
    else if(S){ tf = S.fog; ta = S.amb; } else return;
    const f = 1 - Math.exp(-(dt || .05) * 2.4);
    for(let i = 0; i < 3; i++){ Z.fog[i] += (tf[i] - Z.fog[i]) * f; Z.amb[i] += (ta[i] - Z.amb[i]) * f; }
    Z.near += (tn - Z.near) * f; Z.far += (tr - Z.far) * f;
}
