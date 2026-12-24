// ===== 「危機一髪」の 演出（ひかりの つぶ・雨・虹の きらきら・本…）=====
//  すべて ゆっくり うごく ちいさな ひかりと 雨（まぶしい フラッシュ・はやい ちかちかは しない）。 みちから はなして おく（すりぬけ ぼうし）。
import {TAU, clamp, ease} from "./df-xlib.js";
import {P} from "./df-x-kiki-plan.js";
import {COL, ART} from "./df-x-kiki-art.js";
const sn = Math.sin, cs = Math.cos;
const {plan, pos: pos0, screenAt} = P;
const pos = (q, lat) => pos0(Math.min(q, plan().path.total - 6), lat);   // みちの おわりを こえない
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const PAL = [[1, .78, .42], [.66, .84, 1], [1, .6, .74], [.66, 1, .82], [.8, .66, 1], [1, .92, .55]];
// せりふの だれが しゃべって いるかの いろ（リング）
const WC = {kkdai: [.55, .78, 1], kkmahi: [1, .66, .78], kkaka: [1, .82, .35], kkdad: [.8, .75, .7], kkkid: [.5, .9, .7], kkgirl: [1, .88, .3], kkthief: [.7, .7, .8], kkann: [.7, .9, 1], kkpol: [.45, .65, 1], kkmom: [.95, .65, .8], kknar: [.92, .9, 1], gf: [1, .75, .85], gm: [.6, .8, 1]};
const RAINY = {timeslip: 90, cliff: 70, lab: 90, genius: 90, plan: 40, tunnel: 60};
export function fxDyn(D, g, R, z, cam){
    const T = g.t, t = R.t, s = R.s, id = z.id, hold = t >= z.tH;
    const glow = (x, y, zz, w, c, a, k) => { if(a > .01) D.push({s: k || "glow", x, y, z: zz, w, h: w, c, a}); };
    const col = COL[id] || COL.gate, c1 = hex(col[2]), c2 = hex(col[3]);
    const calm = id === "home" || id === "farewell" || id === "reveal";
    // --- 1) どこでも：のりものの まわりを まう ひかりの リボン ---
    for(let i = 0; i < (calm ? 9 : 18); i++){
        const n = calm ? 9 : 18, u = (T * (calm ? .11 : .26) + i / n) % 1, ss = s + 5 + u * 46, an = u * 11 + i * .6 + T * .45, lat = cs(an) * (3.4 + u * 2.2), p = pos(ss, lat);
        glow(p.x, p.y + 1.7 + sn(an) * 2.1, p.z, .32 + (1 - u) * .2, i % 2 ? c1 : c2, (calm ? .4 : .6) * sn(u * 3.14), "star");
    }
    // --- 2) せりふの はじまりで、はなした ひとの いろの リングが ひろがる ---
    if(R.beat){
        const u = (t - R.beat.t) / 1.5;
        if(u >= 0 && u < 1){
            const c = WC[R.beat.who] || [.85, .8, 1], p0 = pos(s + 9, 0), yaw = p0.yaw, rx = cs(yaw), rz = -sn(yaw), r = 1.2 + ease(u) * 4.2, n = 24;
            for(let i = 0; i < n; i++){ const a = i / n * TAU; glow(p0.x + rx * cs(a) * r, p0.y + 2.4 + sn(a) * r * .8, p0.z + rz * cs(a) * r, .4, c, (calm ? .3 : .7) * (1 - u), "star"); }
        }
    }
    const ring = (cx, cy, cz, yaw, r, n, spin, w, c, a) => { const rx = cs(yaw), rz = -sn(yaw); for(let i = 0; i < n; i++){ const an = i / n * TAU + spin; glow(cx + rx * cs(an) * r, cy + sn(an) * r, cz + rz * cs(an) * r, w, c, a, "star"); } };
    const beam = (x, y0, zz, hgt, w, c, a) => { for(let k = 0; k < 8; k++) glow(x, y0 + k * hgt / 8, zz, w * (1 + k * .06), c, a * (1 - k / 9), "glow"); };
    // --- 3) ばめんごとの 演出 ---
    if(id === "gate" || id === "transfer"){   // 夏の ひかりの つぶ
        for(let i = 0; i < 34; i++){ const ph = (T * .06 + i * .137) % 1, p = pos(s + 2 + (i * 5) % 50, ((i * 7) % 15) - 7); glow(p.x, p.y + .6 + ph * 7, p.z, .34, i % 3 ? [1, .96, .7] : [.75, .9, 1], .7 * sn(ph * 3.14), "star"); }
        if(id === "gate") for(const sd of [-1, 1]){ const p = pos(s + 24, sd * 14), sw = sn(T * .4 + sd) * 4; beam(p.x + sw * cs(p.yaw), p.y, p.z - sw * sn(p.yaw), 16, 2.2, [1, .95, .75], .14); }
    }
    if(id === "chaos"){   // たのしい 紙ふぶきの ような ひかり
        for(let i = 0; i < 34; i++){ const ph = (T * .1 + i * .29) % 1, p = pos(s + 3 + (i * 7) % 42, ((i * 9) % 13) - 6); glow(p.x + sn(T * 1.2 + i) * .5, p.y + 8 - ph * 8, p.z, .34, PAL[i % 6], .8 * sn(ph * 3.14), "star"); }
    }
    if(id === "study"){   // ちょうちんの あたたかい ひかり
        for(let i = 0; i < 16; i++){ const ph = (T * .05 + i / 16) % 1, p = pos(s + 4 + (i * 5) % 40, (i % 2 ? 1 : -1) * (6 + (i % 3))); glow(p.x, p.y + 1.6 + ph * 4, p.z, .8, [1, .82, .55], .35 * sn(ph * 3.14), "glow"); }
    }
    if(id === "dad"){   // しずんだ 空気と、そのあとの やさしい ひかり
        const calmDown = R.beat && /^kkdai|^kkkid|^kkmom|^kknar/.test(R.beat.who);
        for(let k = 0; k < 4; k++){ const p = pos(s + 10 + k * 9, (k % 2 ? 1 : -1) * 8); ring(p.x, p.y + 3, p.z, p.yaw, 1.2 + .3 * sn(T + k), 14, T * .25 * (k % 2 ? 1 : -1), .3, calmDown ? [1, .86, .62] : [1, .45, .4], .5); }
    }
    if(id === "timeslip"){
        for(let k = 0; k < 5; k++){ const u = (T * .3 + k / 5) % 1, p = pos(s + 4 + u * 80, 0); ring(p.x, p.y + 2.6, p.z, p.yaw, 5.8 + sn(k + T) * .4, 26, -T * .6 + k, .45 + u * .7, [.6, .8, 1], .7 * sn(u * 3.14)); }
    }
    if(id === "street"){   // 店の 照明の ひかり
        for(let i = 0; i < 16; i++){ const p = pos(s + 4 + i * 4, (i % 2 ? 1 : -1) * 4); glow(p.x, p.y + 6.0, p.z, 2.0, [.92, .96, 1], .16, "glow"); }
        if(R.alarm){ for(let i = 0; i < 2; i++){ const p = pos(s + 14 + i * 14, i ? -9 : 9); glow(p.x, p.y + 5.4, p.z, 3.4, [1, .4, .35], .35 + .12 * sn(T * 3), "glow"); } }
    }
    if(id === "cliff"){   // 雨雲の 下の まち あかり
        for(let i = 0; i < 26; i++){ const p = pos(s + 8 + (i * 11) % 90, (i % 2 ? 1 : -1) * (16 + (i * 7) % 26)); glow(p.x, 1 + (i % 5) * 1.4, p.z, 1.5, i % 4 ? [1, .85, .55] : [.6, .75, 1], .45, "glow"); }
    }
    if(id === "lab" || id === "genius"){   // 雨に にじむ まち あかり
        for(let i = 0; i < 14; i++){ const p = pos(s + 6 + i * 6, (i % 2 ? 1 : -1) * 13); glow(p.x, p.y + 2 + (i % 3), p.z, 1.8, i % 3 ? [1, .82, .5] : [.55, .72, 1], .3, "glow"); }
        const sd = -(plan().Z[z.i + 1] && plan().Z[z.i + 1].turn > 0 ? -1 : 1), q = pos(z.sH + 9.6, sd * 8.75);
        const on = R.ask && !R.ask.done; glow(q.x, q.y + 5.6, q.z, 2.0 + (on ? 1.0 * sn(T * 6) : 0), [1, .9, .5], on ? .7 : .28, "glow");
        if(on){ ring(q.x, q.y + 5.6, q.z, q.yaw + 1.57, 1.5 + .25 * sn(T * 3), 22, T * .8, .26, [1, .86, .5], .9); }
    }
    if(id === "plan"){
        for(let i = 0; i < 20; i++){ const ph = (T * .05 + i * .19) % 1, p = pos(s + 3 + (i * 5) % 42, ((i * 7) % 13) - 6); glow(p.x, p.y + .6 + ph * 5, p.z, .24, [.7, .82, 1], .5 * sn(ph * 3.14), "star"); }
    }
    if(id === "tunnel"){
        for(let i = 0; i < 24; i++){ const u = (T * 2.6 + i * .0417) % 1, p = pos(s + 4 + u * 90, (i % 2 ? 1 : -1) * (1.6 + (i * 5) % 4)); glow(p.x, p.y + 1.2 + ((i * 3) % 5) * .8, p.z, .28, i % 3 ? [.7, .86, 1] : [1, .84, .48], .85 * sn(u * 3.14), "star"); }
    }
    if(id === "auth"){   // 電子ロックの ひかり（ボタンの ときは 大きく）
        const nt = plan().Z[z.i + 1] ? plan().Z[z.i + 1].turn : 40, SSz = nt > 0 ? -1 : 1, q = pos(z.s1 - 13.1, -SSz * 7.4 + SSz * .7), on = R.ask && !R.ask.done;
        glow(q.x, q.y + 2.45, q.z, 1.6 + (on ? .9 * sn(T * 8) : 0), [.5, 1, .8], on ? .85 : .4, "glow");
        if(R.push !== undefined && t - R.push < 1.4){ const u = (t - R.push) / 1.4; glow(q.x, q.y + 2.2, q.z, 4 + u * 24, [.6, 1, .85], .45 * (1 - u), "glow"); }
        if(on){ const q2 = pos(z.s1 - 11, 0), u = (T * .9) % 1; ring(q2.x, q2.y + 2.2, q2.z, q2.yaw, 2 + u * 7, 30, 0, .45, [.55, 1, .85], .75 * (1 - u)); }
    }
    if(R.win !== undefined && t - R.win < 5){ const u = (t - R.win) / 5, p = pos(s + 8, 0); for(let k = 0; k < 3; k++){ const r = ease(clamp(u * 1.4 - k * .12, 0, 1)) * 60; glow(p.x, p.y + 3, p.z, r + 4, [1, .94, .7], .24 * (1 - u), "glow"); } }
    if(id === "victory"){   // 虹の きらきら と 夕日の ひかりの すじ
        for(let i = 0; i < 56; i++){ const ph = (T * .08 + i * .0757) % 1, p = pos(s + 2 + (i * 3) % 50, ((i * 11) % 23) - 11); glow(p.x + sn(T * .9 + i) * .8, p.y + ph * 11, p.z, .3, PAL[i % 6], .8 * sn(ph * 3.14), "star"); }
        for(let b = 0; b < 4; b++){ const p = pos(s + 20 + b * 11, sn(b * 2.3) * 16), sw = .5 + .5 * sn(T * .6 + b); beam(p.x, p.y + 4, p.z, 16, 2.4, [1, .85, .6], .1 + .07 * sw); }
    }
    if(id === "home"){
        for(let i = 0; i < 24; i++){ const ph = (T * .05 + i * .197) % 1, p = pos(s + 2 + (i * 5) % 46, ((i * 7) % 15) - 7); glow(p.x, p.y + .6 + ph * 7, p.z, .3, [1, .72, .4], .7 * sn(ph * 3.14), "star"); }
    }
    if(id === "farewell"){
        const k = clamp((t - z.tH) / 70, 0, 1);
        for(let i = 0; i < 24; i++){ const ph = (T * .03 + i / 24) % 1, p = pos(s + 3 + (i * 7) % 40, ((i * 11) % 19) - 9); glow(p.x + sn(T * .3 + i) * .6, p.y + .8 + ph * 9, p.z, .5, i % 3 ? [1, .72, .6] : [1, .9, .7], (.3 + .4 * k) * sn(ph * 3.14), "star"); }
        const FR = ART.memoryFrames();   // 思い出の 写真の あかり（ひとつずつ あたたかく なる）
        const lit = R.memT0 !== undefined ? clamp((t - R.memT0) / (R.memDur || 15), 0, 1) : 0;
        for(const q of FR){ if(Math.abs(q.s - s) > 70) continue; const on = clamp(lit * (FR.length + 1) - q.i, 0, 1), a = .2 + ease(on) * .3 + .06 * sn(T * .8 + q.i), fx = sn(q.yaw), fz = cs(q.yaw);
            glow(q.x + fx * .5, q.y, q.z + fz * .5, q.w * 1.9, on > .5 ? [1, .82, .6] : [1, .7, .6], a * .5, "glow"); glow(q.x + fx * .6, q.y + 2.1, q.z + fz * .6, .5, [1, .95, .8], a, "star"); }
    }
    if(id === "reveal"){
        for(const q of ART.PYL){ if(Math.abs(q.z - cam[2]) > 140 && Math.abs(q.x - cam[0]) > 140) continue; glow(q.x, q.y, q.z, 2.4, [1, .82, .55], .2, "glow"); }
        for(let i = 0; i < 30; i++){ const ph = (T * .045 + i / 30) % 1, p = pos(s + 3 + (i * 7) % 44, ((i * 13) % 19) - 9); glow(p.x, p.y + .6 + ph * 8, p.z, .3, i % 4 ? [1, .86, .6] : [.8, .66, 1], .6 * sn(ph * 3.14), "star"); }
    }
}
// 置きもの（ぞうり・かさ・ライオンの 時計）と 雨と 本（モデル）
export function dynModels(D, g, R, z){
    const T = g.t, s = R.s, id = z.id;
    for(const q of ART.PROPS || []){ const s0 = q.s; if(s0 === undefined){ q.s = nearestS(q.x, q.z); } if(Math.abs(q.s - s) > 95) continue; const k = q.sc || 1; D.push({m: q.m, x: q.x, y: q.y, z: q.z, yaw: q.yaw || 0, sx: k, sy: k, sz: k}); }
    const n = RAINY[id] || 0;
    if(n){ const p0 = pos(s + 10, 0); for(let i = 0; i < n; i++){ const u = (T * (1.3 + (i % 5) * .08) + i * .6180339) % 1, lat = ((i * 37) % 31) - 15, p = pos(s + 3 + ((i * 53) % 37), lat + (lat >= 0 ? 2.6 : -2.6));
        D.push({m: "kk_rain", x: p.x, y: p.y + 9 - u * 9.5, z: p.z, yaw: p0.yaw, rz: .08}); } }
    if(id === "reveal"){ for(let i = 0; i < 9; i++){ const u = (T * .05 + i / 9) % 1, p = pos(s + 6 + u * 40, (i % 2 ? 1 : -1) * (4.4 + (i % 3)));
        D.push({m: "kk_book" + (i % 3), x: p.x, y: p.y + 1.6 + sn(u * 6.28 + i) * .5 + (i % 3) * .7, z: p.z, yaw: p.yaw + Math.PI + sn(T * .6 + i) * .7, rx: .35 + sn(T * .9 + i) * .15, sx: 1.5, sy: 1.5, sz: 1.5}); } }
    if(id === "street" && R.beat && R.beat.who === "kkthief"){ for(let i = 0; i < 3; i++){ const p = pos(s + 13 + i * .5, -6.5 + i * .25); D.push({m: "kk_bottle", x: p.x, y: p.y + 1.2 + sn(T * 6 + i) * .2, z: p.z, yaw: 0, rz: .3 + i * .2}); } }
}
let PATH_PTS = null;
function nearestS(x, z){
    if(!PATH_PTS){ PATH_PTS = []; const L = plan().path.total; for(let q = 0; q < L; q += 6){ const p = pos0(q, 0); PATH_PTS.push([p.x, p.z, q]); } }
    let best = 1e18, s = 0; for(const [px, pz, q] of PATH_PTS){ const d = (px - x) * (px - x) + (pz - z) * (pz - z); if(d < best){ best = d; s = q; } } return s;
}
