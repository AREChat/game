// ===== 「職業選択」の 演出（さくらの 花びら・ひかりの つぶ・コイン・紙…）=====
//  すべて ゆっくり うごく ちいさな ひかりと もの（まぶしい フラッシュ・はやい ちかちかは しない）。 みちから はなして おく（すりぬけ ぼうし）。
import {TAU, clamp, ease} from "./df-xlib.js";
import {P} from "./df-x-shoku-plan.js";
import {COL, ART} from "./df-x-shoku-art.js";
const sn = Math.sin, cs = Math.cos;
const {plan, pos: pos0} = P;
const pos = (q, lat) => pos0(Math.min(q, plan().path.total - 6), lat);   // みちの おわりを こえない
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const PAL = [[1, .78, .42], [.66, .84, 1], [1, .6, .74], [.66, 1, .82], [.8, .66, 1], [1, .92, .55]];
// せりふの だれが しゃべって いるかの いろ（リング）
const WC = {skt: [.55, .78, 1], skboss: [.75, .75, .9], sklead: [.8, .6, .9], skpar: [1, .55, .5], skmgr: [1, .6, .35], skdoc: [.6, .95, 1], skderm: [.6, 1, .85], skeye: [.55, .7, 1], skdad: [.85, .75, .65], skman: [.8, .5, 1], skco: [1, .75, .45], sknar: [.92, .9, 1], gf: [1, .75, .85], gm: [.6, .8, 1]};
export function fxDyn(D, g, R, z, cam){
    const T = g.t, t = R.t, s = R.s, id = z.id;
    const glow = (x, y, zz, w, c, a, k) => { if(a > .01) D.push({s: k || "glow", x, y, z: zz, w, h: w, c, a}); };
    const col = COL[id] || COL.gate, c1 = hex(col[2]), c2 = hex(col[3]);
    const calm = id === "home" || id === "farewell" || id === "reveal" || id === "auth";
    // --- 1) どこでも：のりものの まわりを まう ひかりの リボン ---
    for(let i = 0; i < (calm ? 9 : 18); i++){
        const n = calm ? 9 : 18, u = (T * (calm ? .11 : .24) + i / n) % 1, ss = s + 5 + u * 46, an = u * 11 + i * .6 + T * .45, lat = cs(an) * (3.4 + u * 2.2), p = pos(ss, lat);
        glow(p.x, p.y + 1.7 + sn(an) * 2.1, p.z, .32 + (1 - u) * .2, i % 2 ? c1 : c2, (calm ? .38 : .58) * sn(u * 3.14), "star");
    }
    // --- 2) せりふの はじまりで、はなした ひとの いろの リングが ひろがる ---
    if(R.beat){
        const u = (t - R.beat.t) / 1.5;
        if(u >= 0 && u < 1){
            const c = WC[R.beat.who] || [.85, .8, 1], p0 = pos(s + 9, 0), yaw = p0.yaw, rx = cs(yaw), rz = -sn(yaw), r = 1.2 + ease(u) * 4.2, n = 24;
            for(let i = 0; i < n; i++){ const a = i / n * TAU; glow(p0.x + rx * cs(a) * r, p0.y + 2.4 + sn(a) * r * .8, p0.z + rz * cs(a) * r, .4, c, (calm ? .3 : .65) * (1 - u), "star"); }
        }
    }
    const ring = (cx, cy, cz, yaw, r, n, spin, w, c, a) => { const rx = cs(yaw), rz = -sn(yaw); for(let i = 0; i < n; i++){ const an = i / n * TAU + spin; glow(cx + rx * cs(an) * r, cy + sn(an) * r, cz + rz * cs(an) * r, w, c, a, "star"); } };
    const beam = (x, y0, zz, hgt, w, c, a) => { for(let k = 0; k < 8; k++) glow(x, y0 + k * hgt / 8, zz, w * (1 + k * .06), c, a * (1 - k / 9), "glow"); };
    const motes = (n, spd, rise, w, c, a, spread) => { for(let i = 0; i < n; i++){ const ph = (T * spd + i * .197) % 1, p = pos(s + 2 + (i * 5) % 46, ((i * 7) % spread) - (spread >> 1)); glow(p.x, p.y + .6 + ph * rise, p.z, w, typeof c === "function" ? c(i) : c, a * sn(ph * 3.14), "star"); } };
    // --- 3) ばめんごとの 演出 ---
    if(id === "gate"){ motes(30, .05, 7, .3, (i) => (i % 3 ? [1, .76, .86] : [1, .96, .72]), .7, 17); const q = pos(s + 34, 14); beam(q.x, q.y + 6, q.z, 14, 2.6, [1, .95, .75], .1); }
    if(id === "transfer"){ motes(16, .03, 4, .22, [.9, .85, .65], .4, 13); const p = pos(z.sH + 10, -(plan().Z[z.i + 1] && plan().Z[z.i + 1].turn > 0 ? -1 : 1) * 7.6); glow(p.x, p.y + 1.4, p.z, 2.6, [.75, .9, 1], .28 + .05 * sn(T * 1.3), "glow"); }
    if(id === "chaos"){ for(let i = 0; i < 26; i++){ const ph = (T * .11 + i * .29) % 1, p = pos(s + 4 + (i * 7) % 42, ((i % 2) ? 1 : -1) * (4.4 + (i * 3) % 4)); glow(p.x, p.y + .8 + ph * 5, p.z, .36, i % 4 ? [1, .36, .36] : [.4, .9, 1], .65 * sn(ph * 3.14), "star"); } if(R.alarm){ for(let i = 0; i < 2; i++){ const p = pos(s + 12 + i * 13, i ? -8 : 8); glow(p.x, p.y + 5, p.z, 3.2, [1, .35, .35], .3 + .1 * sn(T * 3), "glow"); } } }
    if(id === "study"){ const p = pos(s + 14, (plan().Z[z.i + 1] && plan().Z[z.i + 1].turn > 0 ? 1 : -1) * 9); ring(p.x, p.y + 4.2, p.z, p.yaw + 1.57, 1.6 + .2 * sn(T), 18, T * .3, .26, [.7, .8, 1], .45); motes(14, .025, 8, .3, [.75, .82, 1], .45, 19); }
    if(id === "dad"){ for(let k = 0; k < 4; k++){ const p = pos(s + 10 + k * 9, (k % 2 ? 1 : -1) * 8); ring(p.x, p.y + 3, p.z, p.yaw, 1.1 + .3 * sn(T + k), 14, T * .25 * (k % 2 ? 1 : -1), .28, [1, .55, .55], .45); } motes(10, .04, 5, .22, [1, .85, .6], .45, 11); }
    if(id === "timeslip"){
        for(let k = 0; k < 5; k++){ const u = (T * .3 + k / 5) % 1, p = pos(s + 4 + u * 80, 0); ring(p.x, p.y + 2.6, p.z, p.yaw, 5.8 + sn(k + T) * .4, 26, -T * .6 + k, .45 + u * .7, [1, .48, .56], .65 * sn(u * 3.14)); }
    }
    if(id === "street"){ for(let i = 0; i < 16; i++){ const p = pos(s + 4 + i * 4, (i % 2 ? 1 : -1) * 4); glow(p.x, p.y + 6.0, p.z, 2.0, [.96, .97, 1], .16, "glow"); } motes(18, .09, 5, .26, (i) => PAL[i % 6], .6, 15); }
    if(id === "cliff"){ for(let i = 0; i < 36; i++){ const u = (T * .12 + i * .277) % 1, p = pos(s + 4 + (i * 7) % 60, ((i * 13) % 17) - 8); glow(p.x + sn(T + i) * .4, p.y + 9 - u * 9, p.z, .28, PAL[i % 6], .8 * sn(u * 3.14), "star"); } }
    if(id === "lab"){ for(let i = 0; i < 26; i++){ const ph = (T * .07 + i * .217) % 1, p = pos(s + 3 + (i * 5) % 40, (i % 2 ? 1 : -1) * (4.6 + (i % 4))); glow(p.x + sn(T * .8 + i) * .4, p.y + .4 + ph * 5.4, p.z, .26 + (i % 3) * .1, [.7, .95, 1], .5 * sn(ph * 3.14), "glow"); } }
    if(id === "genius"){ for(let i = 0; i < 9; i++){ const u = (T * .045 + i / 9) % 1, p = pos(s + 6 + u * 44, (i % 2 ? 1 : -1) * (4.8 + (i % 3))); glow(p.x, p.y + 1.4 + (i % 3) * 1.1, p.z, 2.2 + sn(T * .7 + i) * .5, i % 2 ? [.8, .86, 1] : [1, .92, .75], .16 * sn(u * 3.14), "glow"); } }
    if(id === "plan"){ motes(18, .03, 5, .26, (i) => (i % 2 ? [1, .72, .86] : [.66, 1, .82]), .45, 13); }
    if(id === "tunnel"){
        for(let i = 0; i < 24; i++){ const u = (T * 2.4 + i * .0417) % 1, p = pos(s + 4 + u * 90, (i % 2 ? 1 : -1) * (1.8 + (i * 5) % 4)); glow(p.x, p.y + 1.2 + ((i * 3) % 5) * .8, p.z, .28, i % 3 ? [1, .84, .36] : [.78, .7, 1], .85 * sn(u * 3.14), "star"); }
    }
    if(id === "auth"){   // 案内人の まわりの むらさきの わ（ボタンの ときは 大きく）
        const nt = plan().Z[z.i + 1] ? plan().Z[z.i + 1].turn : 40, SSz = nt > 0 ? -1 : 1, sd = -SSz, q = pos(z.sH + 4.8, sd * 6.8), on = R.ask && !R.ask.done;
        ring(q.x, q.y + 1.9, q.z, q.yaw + 1.57, 1.5 + .12 * sn(T * 1.4), 20, T * .35, .2, [.78, .55, 1], .5);
        glow(q.x, q.y + 2.0, q.z, 3.0, [.6, .4, .9], .18 + .05 * sn(T * 1.1), "glow");
        const p = pos(z.sH + 10.6, sd * 7.3); glow(p.x, p.y + 2.2, p.z, 2.6 + (on ? 1.0 * sn(T * 6) : 0), [1, .92, .7], on ? .6 : .25, "glow");
        if(R.push !== undefined && t - R.push < 1.4){ const u = (t - R.push) / 1.4; glow(p.x, p.y + 2.2, p.z, 4 + u * 20, [1, .8, .5], .4 * (1 - u), "glow"); }
        if(on){ const q2 = pos(s + 9, 0), u = (T * .9) % 1; ring(q2.x, q2.y + 2.2, q2.z, q2.yaw, 2 + u * 6, 30, 0, .45, [1, .7, .4], .7 * (1 - u)); }
    }
    if(R.win !== undefined && t - R.win < 5){ const u = (t - R.win) / 5, p = pos(s + 8, 0); for(let k = 0; k < 3; k++){ const r = ease(clamp(u * 1.4 - k * .12, 0, 1)) * 60; glow(p.x, p.y + 3, p.z, r + 4, [1, .94, .7], .24 * (1 - u), "glow"); } }
    if(id === "victory"){   // 朝の ひかりの すじ
        motes(36, .07, 9, .28, (i) => (i % 2 ? [1, .95, .7] : [.75, .9, 1]), .7, 21);
        for(let b = 0; b < 4; b++){ const p = pos(s + 20 + b * 11, sn(b * 2.3) * 16), sw = .5 + .5 * sn(T * .6 + b); beam(p.x, p.y + 4, p.z, 16, 2.4, [1, .95, .75], .09 + .06 * sw); }
    }
    if(id === "home"){ motes(24, .05, 7, .3, (i) => (i % 3 ? [1, .72, .4] : [1, .7, .84]), .7, 15); }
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
        motes(30, .045, 8, .3, (i) => (i % 4 ? [1, .86, .6] : [.8, .66, 1]), .6, 19);
    }
}
// 置きもの（ゴミ袋・パソコン・テレビ…）と、まう 花びら・コイン・書類（モデル）
export function dynModels(D, g, R, z){
    const T = g.t, s = R.s, id = z.id;
    for(const q of ART.PROPS || []){ if(q.s === undefined) q.s = nearestS(q.x, q.z); if(Math.abs(q.s - s) > 95) continue; const k = q.sc || 1; D.push({m: q.m, x: q.x, y: q.y, z: q.z, yaw: q.yaw || 0, sx: k, sy: k, sz: k}); }
    const fly = (m, n, spd, y0, fall, k, latMin) => { for(let i = 0; i < n; i++){ const u = (T * (spd + (i % 5) * .006) + i * .6180339) % 1, lat = ((i * 37) % 17) - 8, p = pos(s + 3 + ((i * 53) % 41), lat + (lat >= 0 ? latMin : -latMin));
        D.push({m, x: p.x + sn(T * .9 + i) * .5, y: p.y + y0 - u * fall, z: p.z, yaw: T * .7 + i, rx: sn(T * 1.3 + i) * 1.2, rz: sn(T + i * 2) * .8, sx: k, sy: k, sz: k}); } };
    if(id === "gate" || id === "home" || id === "farewell") fly("sk_petal", 34, .05, 7.5, 8, 1.2, 2.6);
    if(id === "tunnel") fly("sk_coin", 30, .16, 7.5, 7.5, 1.3, 2.6);
    if(id === "genius") fly("sk_sheet", 14, .06, 6.5, 6, 1.4, 3.6);
    if(id === "cliff") fly("sk_flake", 40, .11, 8, 8.5, 1.1, 2.4);
}
let PATH_PTS = null;
function nearestS(x, z){
    if(!PATH_PTS){ PATH_PTS = []; const L = plan().path.total; for(let q = 0; q < L; q += 6){ const p = pos0(q, 0); PATH_PTS.push([p.x, p.z, q]); } }
    let best = 1e18, s = 0; for(const [px, pz, q] of PATH_PTS){ const d = (px - x) * (px - x) + (pz - z) * (pz - z); if(d < best){ best = d; s = q; } } return s;
}
