// ===== やりすぎアドベンチャーの 待ち列（2026-12-19）=====
//  「森の なかの 高い 通路 → ガラス屋根の ろうか → くらい ひろい 建物の なか（どうぞうの かいろう・おもいでの え の ろうか・青い まどの としょしつ）」と すすむ 1本道。
//  なまえ・せりふ・ちめい・かたち は ぜんぶ オリジナル（どこかの 場所を まねしない）。 虫・魚・鳥・うさぎは でない。
import {makePath} from "./df-path.js";
import {vestDyn} from "./df-x-vest.js";
import {clamp, ease} from "./df-xlib.js";
const TAU = Math.PI * 2;
// ローカル座標：[x, z, ほこうの たかさ]
const OLD_PTS = [
    [0, -8, .3], [0, 6, .3], [-4, 18, .7], [-12, 32, 1.1], [-14, 46, 1.5], [-6, 60, 1.9], [8, 72, 2.3], [16, 86, 2.4], [12, 100, 2.4], [-2, 112, 2.4], [-10, 124, 2.4], [-10, 136, 2.4],
    [-10, 150, 2.4], [-10, 190, 2.4], [-10, 230, 2.4],
    [-10, 244, 2.0], [-9, 254, 1.2], [-7, 264, .5], [-4, 274, 0], [0, 286, 0], [4, 296, 0],
    [8, 306, 0], [18, 312, 0], [32, 313, 0], [46, 312, 0], [58, 310, 0],
    [66, 316, 0], [72, 328, 0], [70, 342, 0], [62, 354, 0], [56, 364, 0], [56, 376, 0], [56, 386, 0]
];
// ---- 2026-12-20：まち時間 25ふんぶん あるける ように、いりぐちの てまえに 長い「ならびの みち」を つなげた（20ふん→25ふんに 5ふん ぶん のばした）----
//  みなみ（z がマイナス）から くねくね まがりながら もんの まえ（z=-8）まで 1800mくらい。 5つの ブロック（もりの こみち／はなの みち／いしの アーチ／ほしぞらの みち／ちょうちんの みち）。 おなじ ところは ぐるぐる しない。
export const EXT_Z0 = -1410;
const EXT_PTS = []; for(let z = EXT_Z0; z < -14; z += 10){ const tp = Math.min(1, Math.max(0, (-40 - z) / 120)); EXT_PTS.push([55 * Math.sin((z - EXT_Z0) / 45) * tp, z, .3]); }
export const YA_PTS = [...EXT_PTS, ...OLD_PTS];
export const YA_DARK_Z = 233;   // これより おくは くらい たてものの なか
export const YA_SPD = 1.5;      // 待ち列の 中での すすむ はやさ（ふつうに 歩く はやさ。25ふん あるくと 2250mくらい）
export const YA_LAMPS = [];
// gl.js は "#rrggbb" だけ よめる（"hsl(...)" だと まっくろに なる）ので、いろあいを "#rrggbb" に かえる
const hsl = (h, sa, li) => { h = ((h % 360) + 360) % 360; sa /= 100; li /= 100; const k = (n) => (n + h / 30) % 12, a = sa * Math.min(li, 1 - li), f = (n) => li - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return "#" + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); };
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export function yaBuild(K, QX, L){
    const {box, cyl, sph} = K.h, S = L.solid, GL = L.glow; YA_LAMPS.length = 0;
    const b = (Q, x, y, z, w, h, d, c, ry) => box(Q, QX + x, y, z, w, h, d, c, ry || 0);
    const cy = (Q, x, y, z, rt, rb, h, c, seg) => cyl(Q, QX + x, y, z, rt, rb, h, c, seg || 8);
    const sp = (Q, x, y, z, r, c, sy) => sph(Q, QX + x, y, z, r, c, sy || 1, 6);
    const P = makePath(YA_PTS, false, 10), T = P.total;
    const at = (s) => P.at(Math.max(0, Math.min(T - .01, s))), hd = (s) => { const a = at(s - .8), c = at(s + .8); return Math.atan2(c[0] - a[0], c[2] - a[2]); };
    const side = (c, psi, lat) => [c[0] + Math.cos(psi) * lat, c[2] - Math.sin(psi) * lat];   // みぎ がわ が +lat
    const lamp = (x, y, z, col, r) => { sp(GL, x, y, z, r || .2, col || "#ffd890"); YA_LAMPS.push([x, y, z]); };

    // ---- ゆか（草の ひろば）----
    b(S, 0, -.3, 100, 150, .3, 280, "#4f7a45");
    b(S, 0, -.3, (EXT_Z0 - 40 - 10) / 2, 260, .3, -10 - (EXT_Z0 - 40), "#4f7a45");   // ながい ならびの みちの くさ原
    // ---- 入口の もん（z=7）----
    for(const sx of [-1, 1]){ b(S, sx * 3.4, 0, 7, 1.6, 5.4, 1.6, "#8d8a84"); b(S, sx * 3.4, 5.4, 7, 2.0, .4, 2.0, "#6e6b66"); sp(S, sx * 3.4, 6.0, 7, .38, "#ffd24a"); sp(GL, sx * 3.4, 6.0, 7, .6, "#ffe8a0");
        b(S, sx * 10, 0, 7, 12, 1.5, .8, "#8d8a84"); b(S, sx * 10, 1.5, 7, 12.4, .22, 1.0, "#6e6b66");
        b(S, sx * 2.2, 0, 6.2, .08, 3.2, 1.7, "#1a1a20", sx * .9); for(let i = 0; i < 5; i++) b(S, sx * (1.7 + i * .35), 0, 6.1 + sx * 0, .05, 3.0, .05, "#1a1a20"); }
    b(S, 0, 4.7, 7, 5.2, .55, 1.0, "#7c7a75"); b(S, 0, 3.0, 6.9, 4.6, 1.3, .16, "#e8b83a"); b(S, 0, 3.05, 6.78, 4.2, .12, .05, "#fff0b0");
    cy(S, -1.0, 3.2, 6.7, .32, .32, .5, "#ff9ac4", 12); cy(S, -1.0, 3.7, 6.7, .04, .04, .35, "#fff6d0", 6); sp(GL, -1.0, 4.1, 6.7, .12, "#ffd05a");   // ケーキの かんばん
    cy(S, 1.0, 3.2, 6.7, .32, .32, .5, "#9ad8ff", 12); cy(S, 1.0, 3.7, 6.7, .04, .04, .35, "#fff6d0", 6); sp(GL, 1.0, 4.1, 6.7, .12, "#ffd05a");
    // ---- 岩山 ----
    for(let i = 0; i < 26; i++){ const x = -28 - (i * 7 % 11), z = -10 + i * 3.1, rb = 4 + (i % 3) * 1.6, h = 7 + (i % 5) * 3.2; cy(S, x, 0, z, 1.1 + (i % 2) * .7, rb, h, i % 2 ? "#8a8478" : "#7a7468", 6); b(S, x + 2, 0, z + 1, rb * .9, h * .5, rb * .8, "#8f897c", i * .7); }
    for(let i = 0; i < 16; i++){ const x = 34 + (i * 5 % 9), z = 66 + i * 4.2, rb = 4 + (i % 3) * 1.4, h = 6 + (i % 4) * 3; cy(S, x, 0, z, 1 + (i % 2) * .6, rb, h, i % 2 ? "#85806f" : "#7a7468", 6); }
    // ---- 1本道に そって つくる ----
    let EXT_S = 0; for(let q = 0; q < T; q += 1.5){ if(at(q)[2] >= -8.5){ EXT_S = q; break; } }
    for(let s = 0; s <= T; s += 1.5){
        const c = at(s), psi = hd(s), h = c[1], x = c[0], z = c[2], k = Math.round(s / 1.5);
        if(z < -8.5){   // ===== ならびの みち（おくから もんまで。5つの ブロック）=====
            const ch = Math.min(4, Math.floor(s / (EXT_S / 5))), sd2 = (k >> 2) % 2 ? -1 : 1;
            b(S, x, h - .25, z, 3.6, .25, 1.9, ch === 2 ? "#a29c90" : "#9a9488", psi);
            if(k % 3 === 0) for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * 1.65); b(S, px, h + .55, pz, .06, .06, 4.6, "#1a1a20", psi); cy(S, px, h, pz, .05, .05, 1.1, "#1a1a20", 6); }
            if(ch === 0){   // もりの こみち
                if(k % 3 === 0) for(const sd of [-1, 1]){ const dist = 6 + hash(k * 3 + sd) * 11, [tx, tz] = side(c, psi, sd * dist), sc = .8 + hash(k + sd * 7) * .7;
                    cy(S, tx, 0, tz, .2, .28, 2.2, "#5a3e2a", 6); cy(S, tx, 1.4 * sc, tz, 0, 2.3 * sc, 3.6 * sc, "#2c6a3a", 7); cy(S, tx, 3.2 * sc, tz, 0, 1.8 * sc, 3.2 * sc, "#357a44", 7); cy(S, tx, 4.8 * sc, tz, 0, 1.3 * sc, 2.8 * sc, "#2a5f36", 7); }
                if(k % 10 === 4){ const [px, pz] = side(c, psi, sd2 * 2.0); cy(S, px, 0, pz, .06, .08, 3.0, "#1a1a20", 6); b(S, px, 2.95, pz, .5, .12, .5, "#1a1a20"); lamp(px, 3.25, pz, "#ffd890", .22); }
            } else if(ch === 1){   // はなの みち
                if(k % 2 === 0) for(const sd of [-1, 1]){ const dist = 2.7 + hash(k * 5 + sd) * 1.7, [fx, fz] = side(c, psi, sd * dist), hue = (k * 41 + (sd > 0 ? 130 : 0)) % 360, hh = .5 + hash(k + sd) * .5;
                    cy(S, fx, 0, fz, .03, .03, hh, "#3a8a3a", 5); sp(S, fx, hh + .1, fz, .2 + hash(k * 9 + sd) * .12, hsl(hue, 75, 62), .8); }
                if(k % 4 === 1) for(const sd of [-1, 1]){ const [hx, hz] = side(c, psi, sd * 2.3); b(S, hx, 0, hz, .8, .8, 2.6, "#3f9a4a", psi); }
                if(k % 10 === 4){ const [px, pz] = side(c, psi, sd2 * 2.2); cy(S, px, 0, pz, .06, .08, 3.2, "#6a4a2a", 6); lamp(px, 3.45, pz, "#ffb6d6", .26); }
                if(k % 6 === 2) for(const sd of [-1, 1]){ const [tx, tz] = side(c, psi, sd * (8 + hash(k + sd * 3) * 8)); cy(S, tx, 0, tz, .2, .26, 2.0, "#6a4a3a", 6); sp(S, tx, 3.0, tz, 1.9, hsl((k * 17) % 360, 60, 72), 1); }
            } else if(ch === 2){   // いしの アーチ どおり
                if(k % 6 === 0){ for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * 2.6); cy(S, px, 0, pz, .3, .38, 4.2, "#8d8a84", 8); sp(S, px, 4.3, pz, .38, "#ffd24a", 1); }
                    b(S, x, 4.2, z, 6.6, .45, .6, "#6e6b66", psi); lamp(x, 3.7, z, "#ffe8a0", .26); }
                if(k % 12 === 6){ const [px, pz] = side(c, psi, sd2 * 3.4); cy(S, px, 0, pz, .05, .05, 3.6, "#1a1a20", 6); b(S, px, 2.2, pz, .06, 1.2, .9, hsl((k * 29) % 360, 65, 55), psi); }
                if(k % 6 === 3) for(const sd of [-1, 1]){ const [tx, tz] = side(c, psi, sd * (8 + hash(k + sd) * 7)); cy(S, tx, 0, tz, .2, .28, 2.2, "#5a3e2a", 6); cy(S, tx, 1.4, tz, 0, 2.3, 3.6, "#3a7a4a", 7); cy(S, tx, 3.2, tz, 0, 1.8, 3.2, "#44884f", 7); }
            } else if(ch === 4){   // ちょうちんの みち（ゆうやけ いろの あかり と ふわふわの かざり）
                if(k % 3 === 0) for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * 2.2), hh = 3.4 + hash(k + sd * 4) * .8; cy(S, px, 0, pz, .05, .06, hh, "#5a3a22", 6); sp(S, px, hh + .35, pz, .42, hsl((k * 47 + (sd > 0 ? 60 : 0)) % 360, 85, 62), 1.15); lamp(px, hh + .35, pz, "#ffc070", .3); }
                if(k % 6 === 0) b(S, x, 4.6, z, 4.6, .05, .05, "#5a3a22", psi);
                if(k % 5 === 2) for(const sd of [-1, 1]){ const [tx, tz] = side(c, psi, sd * (7 + hash(k + sd * 6) * 8)); cy(S, tx, 0, tz, .22, .3, 2.2, "#6a3a2a", 6); sp(S, tx, 3.2, tz, 2.0, hsl((k * 23 + 20) % 360, 70, 62), .95); }
                if(k % 3 === 1) b(GL, x, h - .02, z, 1.0, .03, .5, "#ffc878", psi);
            } else {   // ほしぞらの みち
                if(k % 4 === 0) for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * (2.1 + (k % 8 ? 0 : .6))), hh = 3.2 + hash(k + sd * 2) * 1.2; cy(S, px, 0, pz, .05, .06, hh, "#1a1a20", 6); lamp(px, hh + .3, pz, hsl((k * 53 + (sd > 0 ? 160 : 0)) % 360, 80, 70), .3); }
                if(k % 6 === 3) for(const sd of [-1, 1]){ const [tx, tz] = side(c, psi, sd * (7 + hash(k + sd * 5) * 8)); cy(S, tx, 0, tz, .2, .26, 2.0, "#2a3a4a", 6); cy(S, tx, 1.4, tz, 0, 2.2, 3.6, "#1f4a5a", 7); cy(S, tx, 3.2, tz, 0, 1.7, 3.2, "#26606f", 7); }
                if(k % 3 === 0) b(GL, x, h - .02, z, 1.0, .03, .5, "#8ad8ff", psi);
            }
            // ブロックの はじまりの おおきな アーチ（ここから あたらしい ばしょ）
            if(Math.abs(s - Math.floor(s / (EXT_S / 5)) * (EXT_S / 5)) < .75 && s > 2 || s < .75){ const col = ["#3a8a4a", "#ff7ab0", "#8d8a84", "#4a6ad8", "#e8963a"][ch];
                for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * 3.3); cy(S, px, 0, pz, .45, .55, 6.6, col, 8); sp(GL, px, 6.9, pz, .6, "#ffe8a0", 1); }
                b(S, x, 6.4, z, 8.4, .9, .9, col, psi); lamp(x, 5.8, z, "#ffe8a0", .3); lamp(x, 7.3, z, "#ffd05a", .3); }
        } else if(z < 138){   // ===== そとの 高い 通路 =====
            b(S, x, h - .25, z, 3.6, .25, 1.9, "#9a9488", psi);
            for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * 1.65);
                b(S, px - (Math.cos(psi) * 0), h + 1.05, pz, .07, .07, 1.8, "#1a1a20", psi); b(S, px, h + .55, pz, .05, .05, 1.8, "#1a1a20", psi);
                if(k % 2 === 0) cy(S, px, h, pz, .04, .04, 1.1, "#1a1a20", 6); }
            if(h > .7 && k % 4 === 0) for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * 1.1); cy(S, px, 0, pz, .18, .22, h - .25, "#4a4a52", 8); }
            if(k % 8 === 3){ const sd = (k >> 3) % 2 ? -1 : 1, [px, pz] = side(c, psi, sd * 2.0); cy(S, px, 0, pz, .06, .08, h + 3.0, "#1a1a20", 6); b(S, px, h + 2.95, pz, .5, .12, .5, "#1a1a20"); lamp(px, h + 3.25, pz, "#ffd890", .22); }
            if(k % 2 === 0) for(const sd of [-1, 1]){ const dist = 5.5 + hash(k * 3 + sd) * 12, [tx, tz] = side(c, psi, sd * dist), sc = .8 + hash(k + sd * 7) * .7;
                if(tx < -22 && z < 80) continue;
                cy(S, tx, 0, tz, .2, .28, 2.2, "#5a3e2a", 6); cy(S, tx, 1.4 * sc, tz, 0, 2.3 * sc, 3.6 * sc, "#2c6a3a", 7); cy(S, tx, 3.2 * sc, tz, 0, 1.8 * sc, 3.2 * sc, "#357a44", 7); cy(S, tx, 4.8 * sc, tz, 0, 1.3 * sc, 2.8 * sc, "#2a5f36", 7); }
        } else if(z < 236){   // ===== ガラス屋根の ろうか =====
            b(S, x, h - .25, z, 4.4, .25, 1.9, "#8e887c", psi);
            const [rx, rz] = side(c, psi, 2.0); b(S, rx, h + 1.05, rz, .07, .07, 1.8, "#1a1a20", psi); b(S, rx, h + .55, rz, .05, .05, 1.8, "#1a1a20", psi); if(k % 2 === 0) cy(S, rx, h, rz, .04, .04, 1.1, "#1a1a20", 6);
            if(k % 2 === 0) b(S, x, h + 4.4, z, 6.6, .22, .3, "#6a4a2a", psi);
            if(k % 4 === 0){ const [px, pz] = side(c, psi, 2.5); cy(S, px, h, pz, .12, .14, 4.5, "#6a4a2a", 8); const [qx, qz] = side(c, psi, 1.9); cy(S, qx, 0, qz, .16, .2, h - .25, "#4a4a52", 8); }
            if(k % 8 === 2){ const [px, pz] = side(c, psi, 1.5); cy(S, px, h + 4.2, pz, .02, .02, .5, "#1a1a20", 4); lamp(px, h + 3.9, pz, "#ffd890", .26); }
            if(k % 8 === 5){ const [px, pz] = side(c, psi, 1.7); cy(S, px, h, pz, .3, .24, .55, "#b8663a", 8); sp(S, px, h + .9, pz, .5, "#3f9a4a", 1); }
            if(k % 5 === 0){ const [tx, tz] = side(c, psi, 6 + hash(k) * 9); cy(S, tx, 0, tz, .2, .28, 2.2, "#5a3e2a", 6); cy(S, tx, 1.4, tz, 0, 2.3, 3.6, "#2c6a3a", 7); cy(S, tx, 3.2, tz, 0, 1.8, 3.2, "#357a44", 7); }
        } else {   // ===== くらい たてものの なか =====
            let Wd = 6, region = "g";   // g=どうぞう かいろう
            if(x > 12 && z > 300 && z < 322) { Wd = 10; region = "p"; }   // おもいでの え
            else if(x > 54 && z >= 314 && z < 372) { Wd = 14; region = "l"; }   // としょしつ
            else if(z >= 372) { Wd = 10; region = "f"; }
            else if(x > 4 && z > 296) { Wd = 8; region = "p"; }
            b(S, x, h - .3, z, Wd + 1.6, .3, 2.3, "#2a2624", psi);
            b(S, x, h + (region === "l" ? 8.4 : 6.6), z, Wd + 1.6, .5, 2.3, "#1d1918", psi);
            for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * (Wd / 2 + .4)); b(S, px, h - .3, pz, .8, (region === "l" ? 9.2 : 7.4), 2.3, "#2e2927", psi);
                if(k % 3 === 0){ const [lx, lz] = side(c, psi, sd * (Wd / 2 - .08)); lamp(lx, h + 3.1, lz, "#ffcf80", .15); b(S, lx, h + 3.0, lz, .12, .3, .2, "#1a1a20", psi); } }
            if(k % 5 === 0){ b(S, x, h + (region === "l" ? 7.6 : 5.9), z, Wd + 1.6, .5, .5, "#3a3230", psi); for(const sd of [-1, 1]){ const [px, pz] = side(c, psi, sd * (Wd / 2 - .1)); b(S, px, h, pz, .5, (region === "l" ? 7.7 : 6.0), .6, "#3a3230", psi); } }
            if(z < 300 && k % 6 === 0){   // どうぞうの かいろう：金の どうぞう（ケーキを もった こども）
                const sd = (k / 6) % 2 ? -1 : 1, [px, pz] = side(c, psi, sd * (Wd / 2 - .8));
                b(S, px, h, pz, 1.1, .9, 1.1, "#4a4440", psi); cy(S, px, h + .9, pz, .3, .45, 1.7, "#d8b04a", 10); sp(S, px, h + 2.75, pz, .27, "#e0bc5a", 1);
                const [ax, az] = side(c, psi, sd * (Wd / 2 - .8) - sd * .55); b(S, ax, h + 1.7, az, .14, .8, .14, "#d8b04a", psi); cy(S, ax, h + 2.5, az, .22, .22, .14, "#ff9ac4", 10); cy(S, ax, h + 2.64, az, .03, .03, .22, "#fff6d0", 5); lamp(ax, h + 2.95, az, "#ffd05a", .08);
                const [sx2, sz2] = side(c, psi, sd * (Wd / 2 - .15)); lamp(sx2, h + 4.2, sz2, "#ffcf80", .2);
            }
            if(region === "p" && k % 2 === 0){   // おもいでの え：かべ いちめんの ひろい 額ぶち
                for(const sd of [-1, 1]){ const hue = (k * 37 + (sd > 0 ? 90 : 0)) % 360, col = hsl(hue, 45, 38);
                    const [fx, fz] = side(c, psi, sd * (Wd / 2 - .0)); const yy = h + 2.0 + (hash(k + sd) > .5 ? .9 : 0), ww = 1.0 + hash(k * 2 + sd) * .9, hh = 1.2 + hash(k * 5 + sd) * 1.0;
                    b(S, fx, yy, fz, .1, hh + .3, ww + .3, "#c89a3a", psi); const [cx2, cz2] = side(c, psi, sd * (Wd / 2 - .06)); b(S, cx2, yy + .15, cz2, .1, hh, ww, col, psi);
                    const [ix, iz] = side(c, psi, sd * (Wd / 2 - .13)); b(S, ix, yy + .25, iz, .08, hh * .28, ww * .6, "#fff1f6", psi); b(S, ix, yy + .25 + hh * .28, iz, .08, hh * .18, ww * .4, "#ff9ac4", psi); b(S, ix, yy + .25 + hh * .46, iz, .08, hh * .16, .05, "#ffe27a", psi); lamp(ix, yy + .25 + hh * .64, iz, "#ffd05a", .05);
                }
            }
            if(region === "l"){   // としょしつ：青い まど と 本だな
                const [wx, wz] = side(c, psi, -(Wd / 2 - .05)); if(k % 3 === 1) b(GL, wx, h + 1.4, wz, .1, 5.0, 1.3, "#5aa0ff", psi);
                const [bx, bz] = side(c, psi, (Wd / 2 - .9)); if(k % 2 === 0){ b(S, bx, h, bz, 1.2, 5.2, 2.0, "#3a2a22", psi); for(let r = 0; r < 4; r++) for(let q = 0; q < 5; q++){ const [sx3, sz3] = side(c, psi, (Wd / 2 - .28)); b(S, sx3, h + .4 + r * 1.2, sz3 + 0, .3, .9, .26, hsl((r * 70 + q * 53 + k * 31) % 360, 45, 42), psi); } }
                if(k % 6 === 0){ const [tx, tz] = side(c, psi, -1.5); b(S, tx, h, tz, 1.4, .95, 3.4, "#4a3626", psi); lamp(tx, h + 1.3, tz, "#ffcf80", .13); }
            }
        }
    }
    // ---- ガラス屋根（ろうか ぜんたいを おおう 1まいの 板）と 長い 石の かべ ----
    { const z0 = 138, z1 = 236, zc = (z0 + z1) / 2, d = z1 - z0, xc = -10;
        b(S, xc, 2.4 + 4.75, zc, 6.6, .06, d, "#bcd8e0"); for(const xx of [-12.4, -10, -7.6]) b(S, xx, 2.4 + 4.45, zc, .22, .22, d, "#6a4a2a");
        b(S, -12.9, 0, zc, .8, 9.6, d, "#8a867c"); for(let y = 1; y < 9; y++) b(S, -12.48, y, zc, .12, .07, d, "#6b675f");
        for(let z = z0 + 6; z < z1; z += 12){ b(S, -12.2, 0, z, .7, 8.6, 1.2, "#9a968b"); lamp(-12.0, 6.0, z + 6, "#ffcf80", .18); }
        // くらい たてものへの もん
        b(S, -26, 0, 237, 26, 10, 1.4, "#2e2927"); b(S, 5, 0, 237, 20, 10, 1.4, "#2e2927"); b(S, -10, 5.2, 237, 6.2, 4.8, 1.4, "#2e2927");
        for(const sx of [-1, 1]){ b(S, -10 + sx * 3.4, 0, 236.2, .5, 5.4, .6, "#3a3230"); lamp(-10 + sx * 2.7, 3.4, 235.7, "#ffcf80", .16); }
        b(S, -10, 5.2, 236.2, 7.0, .5, .6, "#3a3230");
    }
    // ---- さいごの へやの おくゆき（みちが おわった あと かべまで）----
    { const e = at(T - .02); for(const sd of [-1, 1]) b(S, e[0] + sd * 5.4, -.3, 389.6, .8, 7.4, 6.6, "#2e2927"); b(S, e[0], -.3, 389.6, 11.6, .3, 6.6, "#2a2624"); b(S, e[0], 6.6, 389.6, 11.6, .5, 6.6, "#1d1918"); }
    // ---- 一番 おくの 光る とびら（ケーキの え）：2026-12-22 かべに とびらの あなを あけ、のりばへ つづく つうろへ そのまま あるく ----
    { const e = at(T - .02), ez = 392, ex = e[0];
        b(S, ex - 4.75, 0, ez + .6, 6.5, 9.0, 1.2, "#241f1e"); b(S, ex + 4.75, 0, ez + .6, 6.5, 9.0, 1.2, "#241f1e"); b(S, ex, 3.4, ez + .6, 3.0, 5.6, 1.2, "#241f1e");   // かべ（まんなかに とびらの あな）
        for(const sx of [-1, 1]){ b(S, ex + sx * 1.62, 0, ez - .1, .3, 3.5, .5, "#6a5230"); b(S, ex + sx * 2.2, 0, ez - .15, .5, 5.2, .35, "#3a3230"); }
        b(S, ex, 3.4, ez - .1, 3.5, .3, .5, "#6a5230"); b(GL, ex, 3.62, ez - .38, 3.2, .1, .08, "#ffd890"); b(GL, ex, 4.8, ez - .05, 3.0, .5, .12, "#ffd890");
        cy(S, ex, 5.5, ez - .22, .85, .85, .5, "#ff9ac4", 14); cy(S, ex, 6.0, ez - .22, .55, .55, .4, "#ffffff", 14); cy(S, ex, 6.4, ez - .22, .04, .04, .55, "#fff6d0", 6); sp(GL, ex, 7.0, ez - .24, .16, "#ffd05a"); }
}
// くらい ところの あかりの ちらつき
export function yaDyn(D, T, hx, camX, camZ){
    for(let i = 0; i < YA_LAMPS.length; i++){ const l = YA_LAMPS[i], dx = l[0] + hx - camX, dz = l[2] - camZ; if(dx * dx + dz * dz > 1400) continue;
        D.push({s: "glow", x: hx + l[0], y: l[1], z: l[2], w: 1.3, h: 1.3, c: [1, .78, .4], a: .35 + .2 * Math.sin(T * 5 + i * 1.9) + .08 * Math.sin(T * 13 + i)}); }
}

// とびら：かべの あなの まんなか（ローカル x=56）。 つうろは かべの うしろ（z0）から +z へ のびる。 つうろ（+x むき）を +z むきに まわして おく
export const YA_DOOR = {x: 56, zl: 392.6, z0: 393.2};
export function yaDoorDyn(D, T, hx, op, acc, camZ){
    const ox = hx + YA_DOOR.x, PSI = -Math.PI / 2, push = (o) => { const q = Object.assign({}, o, {x: ox - o.z, z: YA_DOOR.z0 + o.x}); if(o.m) q.yaw = (o.yaw || 0) + PSI; D.push(q); };
    vestDyn({push}, T, 0, 0, acc, 0, false);
    const o = ease(clamp(op, 0, 1)); push({m: "qx_doorleaf", x: -.6, y: 0, z: -1.17, yaw: -Math.PI / 2 - o * 1.75}); push({m: "qx_doorleaf", x: -.6, y: 0, z: 1.17, yaw: Math.PI / 2 + o * 1.75});
    if(o > 0) D.push({s: "glow", x: ox, y: 1.9, z: YA_DOOR.zl + .3, w: 2.6, h: 3.6, c: [1, .88, .55], a: (.08 + .12 * o) * ease(clamp((YA_DOOR.zl + .3 - camZ - .2) / 3, 0, 1))});   // カメラが ちかづくと ぼんやり きえる（まぶしく ならない）
}
