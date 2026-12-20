// ===== アトラクションごとの 長い 待ち列（2026-12-20）=====
//  「のる」を おすと、そのアトラクションの ふんいきの 長い 道を 歩く（やりすぎアドベンチャーと おなじ 作り）。 道の さいごは ホール（プレーショーの へや）。
//  道の ながさは、まち時間（いちばん 長い 20ふん）から プレーショーの じかんを ひいた ぶん、歩ける ながさ。
import {makePath} from "./df-path.js";
import {makeKit, hash} from "./df-qth-kit.js";
import {TH} from "./df-qth-data.js";
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const hasTheme = (id) => !!TH[id];
export const TH_SPD = 1.5;          // 歩く はやさ（m/びょう）
export const APP_LEN = 1620;        // 「ならびの みち」の ながさ（m）。 20ふん −プレーショー(60びょう) ぶん あるける
const STEP = 3, CH_N = 5, DENS = .55;   // DENS：かざりの こさ（ちいさい ほど ぎっしり）
const CACHE = {};
const clampN = clamp;
// ならびの みちの 点（ホールの ローカル ざひょう [x, z, たかさ]）。 さいごは ホールの いりぐち（-24, 0）の てまえ
function gen(id, z0){
    const T = TH[id], pts = [];
    for(let z = z0; z < -14; z += 10){ const tp = clampN((-40 - z) / 120, 0, 1); pts.push([-24 + T.amp * Math.sin((z - z0) / T.per + T.ph) * tp, z, 0]); }
    pts.push([-24, -8, 0]);
    return pts;
}
export function thApproach(id){
    if(CACHE[id]) return CACHE[id];
    let z0 = -1300, pts = gen(id, z0), P = makePath(pts, false, 10);
    for(let i = 0; i < 4; i++){ z0 = Math.round(z0 * APP_LEN / P.total / 10) * 10; pts = gen(id, z0); P = makePath(pts, false, 10); }
    return CACHE[id] = {pts, P, z0};
}
const LAMPS = {};
// 道に そって かざりを たてる
export function thBuild(K, id, QX, L){
    const T = TH[id], {pts, P} = thApproach(id), kit = makeKit(K, QX, L), {KIT, b, cy, sp, S} = kit; LAMPS[id] = kit.lamps;
    const at = (s) => P.at(clamp(s, 0, P.total - .01)), hd = (s) => { const a = at(s - .8), c = at(s + .8); return Math.atan2(c[0] - a[0], c[2] - a[2]); };
    const side = (c, psi, lat) => [c[0] + Math.cos(psi) * lat, c[2] - Math.sin(psi) * lat];
    const chL = P.total / CH_N;
    // ---- じめん（エリアごとに ひとつの 大きな 板）----
    for(let i = 0; i < CH_N; i++){ const z0 = at(i * chL)[2], z1 = i === CH_N - 1 ? -10.8 : at((i + 1) * chL)[2], za = Math.min(z0, z1), zb = Math.max(z0, z1);
        b(S, -24, -.3, (za + zb) / 2, 100, .3, zb - za, T.ground); }
    // ---- 道 ----
    for(let s = 0; s <= P.total; s += STEP){
        const c = at(s), psi = hd(s), x = c[0], z = c[2], k = Math.round(s / STEP), ch = Math.min(CH_N - 1, Math.floor(s / chL));
        b(S, x, -.22, z, 3.8, .25, STEP * 1.3, T.floor[ch], psi);
        for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * 1.85); b(S, px, .55, pz, .07, .07, STEP * 1.15, T.rail, psi); if(k % 2 === 0) cy(S, px, 0, pz, .05, .06, .62, T.rail, 6); }
        const specs = T.ch[ch];
        specs.forEach((sp_, idx) => {
            const [ev0, mode, kind, d0, d1, c1, c2, sc] = sp_, every = Math.max(2, Math.round(ev0 * DENS));
            if((k + idx * 2) % every !== 0) return;
            const n = Math.floor((k + idx * 2) / every), r = hash(k * 7 + idx * 13), o = {c1, c2, sc: sc || 1, r, psi};
            const sides = mode === "b" ? [-1, 1] : mode === "a" ? [n % 2 ? -1 : 1] : mode === "l" ? [-1] : [1];
            if(d1 === 0 && d0 === 0){ KIT[kind](x, z, o); return; }   // みちの まんなか（アーチ・ゲート）
            for(const sd of sides){ const dist = d0 + hash(k * 3 + sd + idx) * (d1 - d0), [fx, fz] = side(c, psi, sd * dist); KIT[kind](fx, fz, Object.assign({}, o, {r: hash(k + sd * 5 + idx), psi})); }
        });
        // エリアの はじまりの アーチ
        const edge = s - Math.floor(s / chL) * chL;
        if(edge < STEP * .5 && s > 2 || s < 1){ const col = T.arch[ch];
            for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * 3.3); cy(S, px, 0, pz, .45, .55, 6.6, col, 8); sp(L.glow, px, 6.9, pz, .6, "#ffe8a0", 1); }
            b(S, x, 6.4, z, 8.4, .9, .9, col, psi); kit.lamp(x, 5.8, z, "#ffe8a0", .3); kit.lamp(x, 7.3, z, "#ffd05a", .3); }
    }
    // ---- さいごの ホールの まえの もん ----
    const e = at(P.total - .02), col = T.arch[CH_N - 1];
    for(const sd of [-1, 1]) cy(S, -24 + sd * 4.0, 0, -9, .5, .6, 7.2, col, 8);
    b(S, -24, 6.8, -9, 9.4, 1.0, 1.0, col); kit.lamp(-24, 6.2, -9, "#ffe8a0", .32);
}
// 小さな ちらつき（あかり）
export function thDyn(D, T, id, hx, camX, camZ){
    const ls = LAMPS[id] || []; let n = 0;
    for(let i = 0; i < ls.length && n < 90; i++){ const l = ls[i], dx = l[0] + hx - camX, dz = l[2] - camZ; if(dx * dx + dz * dz > 1500) continue; n++;
        const col = l[3] && l[3][0] === "#" ? [parseInt(l[3].slice(1, 3), 16) / 255, parseInt(l[3].slice(3, 5), 16) / 255, parseInt(l[3].slice(5, 7), 16) / 255] : [1, .78, .4];
        D.push({s: "glow", x: hx + l[0], y: l[1], z: l[2], w: 1.4, h: 1.4, c: col, a: .32 + .18 * Math.sin(T * 4.5 + i * 1.9) + .06 * Math.sin(T * 12 + i)}); }
}
// 道ばたの 立て絵（アトラクションの 絵）：THEMES の stand を 40mごとに ならべる
export function thProps(has, id, ox, names){
    const out = [], {P} = thApproach(id); if(!names || !names.length) return out;
    const at = (s) => P.at(clamp(s, 0, P.total - .01)), hd = (s) => { const a = at(s - .8), c = at(s + .8); return Math.atan2(c[0] - a[0], c[2] - a[2]); };
    let i = 0; for(let s = 30; s < P.total - 20; s += 38, i++){
        const nm = names[i % names.length]; if(!nm || !has(nm)) continue;
        const c = at(s), psi = hd(s), sd = i % 2 ? -1 : 1, lat = sd * (5.6 + (i % 3) * 1.2);
        out.push({img: nm, x: ox + c[0] + Math.cos(psi) * lat, y: 0, z: c[2] - Math.sin(psi) * lat, h: 2.4 + (i % 3) * .35});
    }
    return out;
}
export {TH};
