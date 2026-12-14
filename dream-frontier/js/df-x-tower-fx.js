// ===== スターゲイザー・スカイフォール：てっぺんの ショーの えんしゅつ（ひかり・ゆき・プレゼント・ほし。2026-12-14）=====
//  いやな いきものは ひとつも でない。 すべて「ひかりの つぶ（glow）」と プレゼントの はこ だけ。
//  drawFx(D, eye, E, e)：e＝{k, t, dur, seed}（t は のりこんでからの びょう）。 D に えを たす。
import {clamp} from "./df-xlib.js";
const sn = Math.sin, cs = Math.cos, PI = Math.PI, TAU = PI * 2;
const glow = (D, p, w, c, al, h) => D.push({s: "glow", x: p[0], y: p[1], z: p[2], w, h: h || w, c, a: al});
const dirP = (E, a, e, rad) => [E[0] + rad * sn(a) * cs(e), E[1] + rad * sn(e), E[2] + rad * cs(a) * cs(e)];
const rs = (s) => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const XC = [[1, .25, .3], [.3, 1, .45], [1, .85, .3], [.4, .7, 1], [1, .55, .85]];          // クリスマスの いろ（あか・みどり・きん・あお・ピンク）
const RB = [[1, .25, .3], [1, .6, .2], [1, .95, .3], [.4, 1, .5], [.35, .7, 1], [.5, .45, 1], [.85, .5, 1]];

export function drawFx(D, eye, E, e){
    const age = E - e.t; if(age < 0 || age > e.dur) return;
    const k = clamp(Math.min(age / 1.5, (e.dur - age) / 1.5), 0, 1), r0 = rs(e.seed | 0);
    switch(e.k){
        case "snow": {   // ふぶき
            for(let i = 0; i < 84; i++){
                const rr = rs(i * 29 + (e.seed | 0)), sp = 1.6 + rr() * 2.4, ph = (age * sp / 26 + rr()) % 1;
                const x = eye[0] + (rr() - .5) * 36 + sn(E * (.6 + rr()) + i) * 1.6, y = eye[1] + 13 - ph * 26, z = eye[2] + 1.5 + rr() * 26 + cs(E * .5 + i);
                const sz = .35 + rr() * .6; glow(D, [x, y, z], sz, [1, 1, 1], .9 * k, sz);
            }
            break;
        }
        case "gifts": {   // プレゼントの あめ
            for(let i = 0; i < 14; i++){
                const rr = rs(i * 41 + (e.seed | 0)), x = eye[0] + (rr() - .5) * 20, z = eye[2] + 6 + rr() * 15, sp = 3.4 + rr() * 2.6;
                const y = eye[1] + 12 - ((age * sp + rr() * 24) % 24), sc = (.9 + rr() * .9) * clamp(k * 1.4, 0, 1);
                D.push({m: "tw_gift" + (i % 3), x, y, z, yaw: age * (.5 + rr()) + i, rx: age * (.8 + rr()) + i * .4, sx: sc, sy: sc, sz: sc});
                glow(D, [x, y + .4, z], 3.6 * sc, XC[i % 5], .5 * k, 3.6 * sc);
            }
            break;
        }
        case "star": {   // ほしの ツリー（そらに おおきな ツリーと ほし）
            const az0 = (r0() - .5) * .5, el0 = .46 + .02 * sn(age * 1.3), R1 = .2, R2 = .085, pul = .75 + .25 * sn(age * 3);
            const pts = []; for(let j = 0; j < 10; j++){ const th = j / 10 * TAU, rr = j % 2 ? R2 : R1; pts.push([az0 + sn(th) * rr * .9, el0 + cs(th) * rr]); }
            for(let j = 0; j < 10; j++){ const A = pts[j], B = pts[(j + 1) % 10]; for(let s = 0; s < 6; s++){ const q = s / 6; glow(D, dirP(eye, A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q, 380), 13, [1, .93, .5], .85 * k * pul, 13); } }
            glow(D, dirP(eye, az0, el0, 380), 150, [1, .85, .4], .3 * k, 150); glow(D, dirP(eye, az0, el0, 380), 40, [1, 1, .8], .8 * k, 40);
            // ツリー（3だんの さんかく）
            for(let t = 0; t < 3; t++){
                const top = .34 - t * .105, bot = top - .13, hw = .09 + t * .05;
                for(let s = 0; s <= 8; s++){ const q = s / 8; for(const sg of [-1, 1]) glow(D, dirP(eye, az0 + sg * hw * q, top - (top - bot) * q, 380), 11, [.3, 1, .5], .7 * k, 11); }
                for(let s = 0; s <= 10; s++){ const q = s / 10; glow(D, dirP(eye, az0 - hw + 2 * hw * q, bot, 380), 10, [.3, .95, .5], .6 * k, 10); }
                for(let o = 0; o < 6; o++){ const rr = rs(o * 17 + t * 5 + (e.seed | 0)), az = az0 + (rr() - .5) * hw * 1.4, el = bot + rr() * (top - bot) * .8, c = XC[(o + t) % 5]; glow(D, dirP(eye, az, el, 380), 12, c, (.5 + .5 * sn(E * 4 + o * 2 + t)) * k, 12); }
            }
            break;
        }
        case "garland": {   // ひかりの ガーランド
            for(let r = 0; r < 3; r++){
                for(let i = 0; i <= 34; i++){
                    const q = i / 34, az = -1.45 + q * 2.9, sag = .05 * sn(PI * ((q * 5) % 1)), el = .1 + .13 * r + .02 * sn(az * 5 + r * 2) - sag;
                    const c = XC[(i + r) % 5], tw = .5 + .5 * sn(E * 4 + i * .9 + r * 3);
                    glow(D, dirP(eye, az, el, 300), 9.5, c, (.45 + .5 * tw) * k, 9.5);
                }
            }
            break;
        }
        case "sleigh": {   // サンタの そり（ひかりの たば）
            const u = age / e.dur, az = -1.5 + 3 * u, el = .44 + .07 * sn(u * 8);
            for(let j = 0; j < 30; j++){ const uu = u - j * .0055; if(uu < 0) break; const a2 = -1.5 + 3 * uu, e2 = .44 + .07 * sn(uu * 8) - j * .0008; glow(D, dirP(eye, a2, e2, 380), Math.max(3, 11 - j * .27), j % 2 ? [1, .95, .7] : XC[j % 5], .85 * (1 - j / 30), 8); }
            glow(D, dirP(eye, az, el, 380), 26, [1, .85, .4], .9, 26); glow(D, dirP(eye, az - .008, el + .004, 380), 15, [1, .25, .3], .95, 15); glow(D, dirP(eye, az, el, 380), 120, [1, .8, .4], .2, 120);
            for(let n = 1; n <= 4; n++){ glow(D, dirP(eye, az + n * .028, el + .01 * sn(n + age * 6), 380), 9, n % 2 ? [1, .3, .3] : [1, .95, .8], .9, 9); }
            break;
        }
        case "bells": {   // ベル（きんいろの ひかりが ひらひら）
            for(let i = 0; i < 6; i++){ const az = -1 + i * .4, el = .3 + .1 * sn(i * 2), pu = Math.max(0, sn(age * 9 + i * 1.1)); glow(D, dirP(eye, az, el, 300), 14 + 10 * pu, [1, .85, .35], (.4 + .5 * pu) * k, 14 + 10 * pu); }
            break;
        }
        case "lantern": {   // ランタンが のぼる
            for(let i = 0; i < 48; i++){
                const rr = rs(i * 17 + (e.seed | 0)), az = (rr() - .5) * 2.6 + sn(E * .3 + i) * .04, rad = 60 + rr() * 90, ph = (age * (.02 + rr() * .02) + rr()) % 1, el = -.55 + ph * 1.15;
                const sz = 5 + rr() * 3, tw = .75 + .25 * sn(E * 3 + i);
                glow(D, dirP(eye, az, el, rad), sz, [1, .66, .3], .9 * k * tw, sz); glow(D, dirP(eye, az, el, rad), sz * 3.2, [1, .5, .2], .22 * k, sz * 3.2);
            }
            break;
        }
        case "rainbow": {   // にじ
            const az0 = (r0() - .5) * .8;
            for(let b = 0; b < 7; b++){ for(let i = 0; i <= 28; i++){ const th = PI * i / 28; glow(D, dirP(eye, az0 - cs(th) * .85, .02 + sn(th) * (.42 + b * .02), 420), 34, RB[b], .3 * k, 34); } }
            break;
        }
        case "glitter": {   // きらきら ひかりの あめ
            for(let i = 0; i < 96; i++){
                const rr = rs(i * 13 + (e.seed | 0)), x = eye[0] + (rr() - .5) * 26, y = eye[1] + (rr() - .5) * 16 + 2, z = eye[2] + 2 + rr() * 22, tw = Math.pow(Math.max(0, sn(E * (2 + rr() * 3) + i * 7)), 2), sz = .3 + rr() * .5;
                glow(D, [x, y, z], sz, rr() > .5 ? [1, .9, .5] : [1, 1, 1], tw * k, sz);
            }
            break;
        }
        case "comet": {   // ながれぼし（つぎつぎ）
            for(let j = 0; j < 7; j++){
                const tj = j * (e.dur / 7), ph = (age - tj) / 1.1; if(ph < 0 || ph > 1) continue;
                const rr = rs(j * 53 + (e.seed | 0)), a0 = (rr() - .5) * 1.8, el0 = .5 + rr() * .3;
                for(let m = 0; m < 14; m++) glow(D, dirP(eye, a0 + (ph * .7 - m * .03), el0 - ph * .3 + m * .012, 400), 10 - m * .6, m < 2 ? [1, 1, 1] : [.8, .9, 1], .9 * (1 - m / 16) * (1 - ph * .5), 10 - m * .6);
            }
            break;
        }
        case "aurora": {   // オーロラ
            for(let i = 0; i < 34; i++){ const q = i / 33, az = -1.3 + q * 2.6, el = .3 + .16 * sn(q * 6 + E * .6); glow(D, dirP(eye, az, el, 410), 120 + 40 * sn(i * 1.3 + E), mix3([.3, 1, .7], [.7, .4, 1], q), .2 * k * (.7 + .3 * sn(E * 1.4 + i)), 90); }
            break;
        }
    }
}
