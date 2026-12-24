// ===== 「デビルバイト」の 演出（ひかりの つぶ・きり・はっぱ・しずく・パトカーの あかり）=====
//  すべて ゆっくり うごく ちいさな ひかりと もの（まぶしい フラッシュ・はやい ちかちかは しない）。 みちから はなして おく（すりぬけ ぼうし）。 虫は 出さない。
import {TAU, clamp, ease} from "./df-xlib.js";
import {P} from "./df-x-devil-plan.js";
import {COL, ART} from "./df-x-devil-art.js";
const sn = Math.sin, cs = Math.cos;
const {plan, pos: pos0} = P;
const pos = (q, lat) => pos0(Math.min(q, plan().path.total - 6), lat);   // みちの おわりを こえない
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// せりふの だれが しゃべって いるかの いろ（リング）
const WC = {dvt: [.55, .78, 1], dvkt: [.7, .9, .7], dva: [1, .45, .45], dvb: [1, .6, .35], dvc: [.85, .4, .5], dvdet: [.9, .82, .6], dvman: [.8, .5, 1], dvnar: [.92, .9, 1], gf: [1, .75, .85], gm: [.6, .8, 1]};
export function fxDyn(D, g, R, z, cam){
    const T = g.t, t = R.t, s = R.s, id = z.id;
    const glow = (x, y, zz, w, c, a, k) => { if(a > .01) D.push({s: k || "glow", x, y, z: zz, w, h: w, c, a}); };
    const col = COL[id] || COL.gate, c1 = hex(col[2]), c2 = hex(col[3]);
    const calm = id === "home" || id === "farewell" || id === "reveal" || id === "auth" || id === "genius";
    const SSz = plan().Z[z.i + 1] && plan().Z[z.i + 1].turn > 0 ? -1 : 1, sd = -SSz;
    // --- 1) どこでも：のりものの まわりを まう ひかりの リボン ---
    for(let i = 0; i < (calm ? 8 : 14); i++){
        const n = calm ? 8 : 14, u = (T * (calm ? .1 : .2) + i / n) % 1, ss = s + 5 + u * 46, an = u * 11 + i * .6 + T * .4, lat = cs(an) * (3.4 + u * 2.2), p = pos(ss, lat);
        glow(p.x, p.y + 1.7 + sn(an) * 2.1, p.z, .28 + (1 - u) * .18, i % 2 ? c1 : c2, (calm ? .28 : .45) * sn(u * 3.14), "star");
    }
    // --- 2) せりふの はじまりで、はなした ひとの いろの リングが ひろがる ---
    if(R.beat){
        const u = (t - R.beat.t) / 1.5;
        if(u >= 0 && u < 1){
            const c = WC[R.beat.who] || [.85, .8, 1], p0 = pos(s + 9, 0), yaw = p0.yaw, rx = cs(yaw), rz = -sn(yaw), r = 1.2 + ease(u) * 4.2, n = 24;
            for(let i = 0; i < n; i++){ const a = i / n * TAU; glow(p0.x + rx * cs(a) * r, p0.y + 2.4 + sn(a) * r * .8, p0.z + rz * cs(a) * r, .4, c, (calm ? .28 : .6) * (1 - u), "star"); }
        }
    }
    const ring = (cx, cy, cz, yaw, r, n, spin, w, c, a) => { const rx = cs(yaw), rz = -sn(yaw); for(let i = 0; i < n; i++){ const an = i / n * TAU + spin; glow(cx + rx * cs(an) * r, cy + sn(an) * r, cz + rz * cs(an) * r, w, c, a, "star"); } };
    const beam = (x, y0, zz, hgt, w, c, a) => { for(let k = 0; k < 8; k++) glow(x, y0 + k * hgt / 8, zz, w * (1 + k * .06), c, a * (1 - k / 9), "glow"); };
    const motes = (n, spd, rise, w, c, a, spread) => { for(let i = 0; i < n; i++){ const ph = (T * spd + i * .197) % 1, p = pos(s + 2 + (i * 5) % 46, ((i * 7) % spread) - (spread >> 1)); glow(p.x, p.y + .6 + ph * rise, p.z, w, typeof c === "function" ? c(i) : c, a * sn(ph * 3.14), "star"); } };
    const mist = (n, a, c) => { for(let i = 0; i < n; i++){ const u = (T * .025 + i / n) % 1, p = pos(s + 4 + u * 52, (i % 2 ? 1 : -1) * (6 + (i % 3) * 1.6)); glow(p.x, p.y + .5 + (i % 3) * .4, p.z, 3.2 + sn(T * .4 + i), c, a * sn(u * 3.14), "glow"); } };
    // --- 3) ばめんごとの 演出 ---
    if(id === "gate"){ motes(24, .045, 7, .26, (i) => (i % 3 ? [.7, .82, 1] : [1, .9, .6]), .55, 17); const q = pos(s + 36, 14); beam(q.x, q.y + 8, q.z, 14, 2.4, [.75, .82, 1], .09); }
    if(id === "transfer"){ motes(12, .03, 4, .2, [.75, .82, 1], .35, 13); const p = pos(z.sH + 6.6, sd * 5.9); glow(p.x, p.y + 1.6, p.z, 2.0, [.6, .85, 1], .24 + .04 * sn(T * 1.1), "glow"); }
    if(id === "chaos"){
        const p = pos(z.sH + 10, sd * 7.2);
        for(let k = 0; k < 3; k++){ const u = (T * .45 + k / 3) % 1; ring(p.x, p.y + 2.8, p.z, p.yaw + 1.57, 1.1 + u * 2.6, 20, 0, .24, [.55, 1, .75], .55 * (1 - u)); }
        glow(p.x, p.y + 2.8, p.z, 3.0, [.5, .75, 1], .2 + .06 * sn(T * 2), "glow"); motes(10, .03, 4, .2, [1, .85, .6], .35, 11);
    }
    if(id === "study"){ motes(14, .025, 5, .24, [1, .86, .6], .45, 13); for(let i = 0; i < 10; i++){ const u = (T * .12 + i * .31) % 1, p = pos(z.sH + 3 + (i * 5) % 14, sd * (6.3 + (i % 3) * .5)); glow(p.x, p.y + 1.1 + u * 1.3, p.z, .35 + u * .4, [1, .96, .9], .14 * sn(u * 3.14), "glow"); } }
    if(id === "dad"){ motes(20, .06, 8, .26, (i) => (i % 2 ? [1, .96, .72] : [.75, .9, 1]), .55, 19); for(let b = 0; b < 3; b++){ const p = pos(s + 22 + b * 12, sd * 9); beam(p.x, p.y + 4, p.z, 14, 2.2, [1, .95, .75], .07); } }
    if(id === "timeslip"){ mist(14, .1, [.6, .72, .78]); for(let k = 0; k < 4; k++){ const u = (T * .26 + k / 4) % 1, p = pos(s + 8 + u * 80, 0); ring(p.x, p.y + 2.6, p.z, p.yaw, 6.2 + sn(k + T) * .4, 22, -T * .4 + k, .3 + u * .5, [.55, .85, .72], .35 * sn(u * 3.14)); } }
    if(id === "street"){ motes(16, .02, 4, .22, [.95, .86, .7], .4, 11); const p = pos(z.sH + 8.4, sd * 7.2);
        for(let i = 0; i < 4; i++){ const u = (T * .7 + i * .25) % 1; glow(p.x, p.y + 1.85 - u * .55, p.z, .16, [1, .16, .2], .7 * (1 - u * .5), "glow"); }
        glow(p.x, p.y + 1.5, p.z, 1.6, [.9, .12, .16], .22 + .05 * sn(T * 1.2), "glow"); }
    if(id === "cliff"){ motes(22, .04, 8, .22, [1, .82, .55], .4, 15); for(let i = 0; i < 18; i++){ const u = (T * .06 + i * .277) % 1, p = pos(s + 4 + (i * 7) % 60, ((i * 13) % 13) - 6); glow(p.x + sn(T * .5 + i) * .4, p.y + 8 - u * 8, p.z, .18, [.85, .82, .9], .4 * sn(u * 3.14), "glow"); } }
    if(id === "lab"){ for(let i = 0; i < 20; i++){ const u = (T * .5 + i * .217) % 1, p = pos(s + 3 + (i * 5) % 40, (i % 2 ? 1 : -1) * (5.2 + (i % 4))); glow(p.x, p.y + 5.2 - u * 5, p.z, .17, [.7, .86, 1], .55 * sn(u * 3.14), "glow"); } mist(8, .08, [.5, .58, .75]); }
    if(id === "genius"){ for(let i = 0; i < 9; i++){ const u = (T * .34 + i * .389) % 1, p = pos(s + 5 + (i * 9) % 38, (i % 2 ? 1 : -1) * (5.0 + (i % 3))); glow(p.x, p.y + 5 - u * u * 4.9, p.z, .2, [.72, .88, 1], .65 * (u < .94 ? 1 : (1 - u) * 16), "glow"); if(u > .9) ring(p.x, p.y + .12, p.z, p.yaw, (u - .9) * 6, 8, 0, .14, [.72, .88, 1], (1 - u) * 5); } mist(6, .07, [.55, .62, .5]); }
    if(id === "plan"){ motes(12, .025, 4, .2, (i) => (i % 2 ? [1, .7, .55] : [.6, .7, 1]), .35, 11); const p = pos(z.sH + 15, sd * 10.0); glow(p.x, p.y + 2.2, p.z, 3.4, [1, .95, .8], .2 + .05 * sn(T * .9), "glow"); }
    if(id === "tunnel"){
        for(let i = 0; i < 22; i++){ const u = (T * 2.2 + i * .0455) % 1, p = pos(s + 4 + u * 90, (i % 2 ? 1 : -1) * (2.2 + (i * 5) % 4)); glow(p.x, p.y + 1.0 + ((i * 3) % 5) * .8, p.z, .24, i % 3 ? [.85, .92, 1] : [.65, .9, .8], .7 * sn(u * 3.14), "star"); }
        mist(8, .09, [.55, .68, .72]);
    }
    if(id === "auth"){ mist(16, .12, [.66, .72, .86]); const q = pos(z.sH + 9, sd * 6.6); beam(q.x, q.y, q.z, 12, 1.5, [.78, .85, 1], .1);
        if(R.ask && !R.ask.done){ const q2 = pos(s + 9, 0), u = (T * .9) % 1; ring(q2.x, q2.y + 2.2, q2.z, q2.yaw, 2 + u * 6, 30, 0, .45, [1, .7, .4], .7 * (1 - u)); } }
    if(id === "victory"){   // パトカーの あかり（ゆっくり 赤と 青。 はやく ちかちかさせない）
        const near = R.win !== undefined ? clamp((t - R.win) / 2.5, 0, 1) : 0, k = .5 + .5 * sn(T * 2.2);
        for(const [ds, lat] of [[22, 10.2], [28, 8.2]]){ const p = pos(z.sH + ds, sd * lat);
            glow(p.x - .4, p.y + 2.1, p.z, 1.6 + near * 1.6, [1, .25, .25], (.18 + .42 * near) * (.35 + .65 * k), "glow"); glow(p.x + .4, p.y + 2.1, p.z, 1.6 + near * 1.6, [.3, .5, 1], (.18 + .42 * near) * (1 - .65 * k), "glow"); }
        motes(14, .05, 7, .22, [.82, .86, 1], .45, 19); mist(8, .08, [.55, .5, .7]);
        if(R.ask && !R.ask.done){ const q2 = pos(s + 9, 0), u = (T * .9) % 1; ring(q2.x, q2.y + 2.2, q2.z, q2.yaw, 2 + u * 6, 30, 0, .45, [1, .55, .55], .7 * (1 - u)); }
    }
    if(R.win !== undefined && t - R.win < 5){ const u = (t - R.win) / 5, p = pos(s + 8, 0); for(let k = 0; k < 3; k++){ const r = ease(clamp(u * 1.4 - k * .12, 0, 1)) * 60; glow(p.x, p.y + 3, p.z, r + 4, [1, .5, .45], .16 * (1 - u), "glow"); } }
    if(id === "home"){ motes(16, .04, 6, .26, (i) => (i % 3 ? [1, .88, .62] : [.75, .9, 1]), .55, 13); }
    if(id === "farewell"){
        const k = clamp((t - z.tH) / 70, 0, 1);
        for(let i = 0; i < 20; i++){ const ph = (T * .025 + i / 20) % 1, p = pos(s + 3 + (i * 7) % 40, ((i * 11) % 19) - 9); glow(p.x + sn(T * .3 + i) * .6, p.y + .8 + ph * 9, p.z, .42, i % 3 ? [.72, .8, 1] : [1, .9, .7], (.25 + .4 * k) * sn(ph * 3.14), "star"); }
        const FR = ART.memoryFrames();   // 思い出の 写真の あかり（ひとつずつ あたたかく なる）
        const lit = R.memT0 !== undefined ? clamp((t - R.memT0) / (R.memDur || 15), 0, 1) : 0;
        for(const q of FR){ if(Math.abs(q.s - s) > 70) continue; const on = clamp(lit * (FR.length + 1) - q.i, 0, 1), a = .18 + ease(on) * .3 + .05 * sn(T * .8 + q.i), fx = sn(q.yaw), fz = cs(q.yaw);
            glow(q.x + fx * .5, q.y, q.z + fz * .5, q.w * 1.9, on > .5 ? [1, .82, .6] : [.66, .74, 1], a * .5, "glow"); glow(q.x + fx * .6, q.y + 2.1, q.z + fz * .6, .5, [1, .95, .8], a, "star"); }
    }
    if(id === "reveal"){
        for(const q of ART.PYL){ if(Math.abs(q.z - cam[2]) > 140 && Math.abs(q.x - cam[0]) > 140) continue; glow(q.x, q.y, q.z, 2.4, [.82, .66, 1], .18, "glow"); }
        const p = pos(z.sH + 13, -sd * 7.0); ring(p.x, p.y + 1.6, p.z, p.yaw + 1.57, 1.4 + .1 * sn(T * 1.2), 18, T * .3, .18, [.75, .5, 1], .4);
        motes(20, .035, 7, .28, (i) => (i % 4 ? [.8, .66, 1] : [1, .6, .6]), .45, 19);
    }
}
// 置きもの（パソコン・テーブル・ふくろ…）と、まう はっぱ・紙（モデル）
export function dynModels(D, g, R, z){
    const T = g.t, s = R.s, id = z.id;
    for(const q of ART.PROPS || []){ if(q.s === undefined) q.s = nearestS(q.x, q.z); if(Math.abs(q.s - s) > 95) continue; const k = q.sc || 1; D.push({m: q.m, x: q.x, y: q.y, z: q.z, yaw: q.yaw || 0, sx: k, sy: k, sz: k}); }
    const fly = (m, n, spd, y0, fall, k, latMin) => { for(let i = 0; i < n; i++){ const u = (T * (spd + (i % 5) * .006) + i * .6180339) % 1, lat = ((i * 37) % 17) - 8, p = pos(s + 3 + ((i * 53) % 41), lat + (lat >= 0 ? latMin : -latMin));
        D.push({m, x: p.x + sn(T * .9 + i) * .5, y: p.y + y0 - u * fall, z: p.z, yaw: T * .7 + i, rx: sn(T * 1.3 + i) * 1.2, rz: sn(T + i * 2) * .8, sx: k, sy: k, sz: k}); } };
    if(id === "timeslip" || id === "tunnel") fly("db_leaf", 30, id === "tunnel" ? .2 : .13, 7, 7, 1.3, 2.6);
    if(id === "auth" || id === "victory") fly("db_leaf", 16, .05, 6.5, 6.5, 1.2, 3.4);
    if(id === "reveal") fly("db_sheet", 10, .04, 6, 5.5, 1.2, 3.8);
}
let PATH_PTS = null;
function nearestS(x, z){
    if(!PATH_PTS){ PATH_PTS = []; const L = plan().path.total; for(let q = 0; q < L; q += 6){ const p = pos0(q, 0); PATH_PTS.push([p.x, p.z, q]); } }
    let best = 1e18, s = 0; for(const [px, pz, q] of PATH_PTS){ const d = (px - x) * (px - x) + (pz - z) * (pz - z); if(d < best){ best = d; s = q; } } return s;
}
