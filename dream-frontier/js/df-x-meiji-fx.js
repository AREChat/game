// ===== 「明示」の 演出（ひかりの つぶ・はてなの カード・ふきだし・会話の 画面…）=====
//  すべて ゆっくり うごく ちいさな ひかりの つぶ（まぶしい フラッシュ・はやい ちかちかは しない）。 みちから はなして おく（すりぬけ ぼうし）。
import {TAU, clamp, ease} from "./df-xlib.js";
import {P} from "./df-x-meiji-plan.js";
import {COL, ART} from "./df-x-meiji-art.js";
const sn = Math.sin, cs = Math.cos;
const {plan, pos: pos0, screenAt} = P;
const pos = (q, lat) => pos0(Math.min(q, plan().path.total - 6), lat);   // みちの おわりを こえない
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const PAL = [[1, .78, .42], [.66, .84, 1], [1, .6, .74], [.66, 1, .82], [.8, .66, 1], [1, .92, .55]];
// せりふの だれが しゃべって いるかの いろ（リング）
const WC = {mjnazo: [1, .82, .35], mjryu: [1, .54, .48], mjao: [.55, .78, 1], mjura: [.78, .62, 1], mjnar: [.92, .9, 1], mjfr: [.7, .9, .7], mjmob: [1, .7, .85], mjmobm: [.8, .86, .95], gf: [1, .75, .85], gm: [.6, .8, 1]};
export function fxDyn(D, g, R, z, cam){
    const T = g.t, t = R.t, s = R.s, id = z.id, hold = t >= z.tH;
    const glow = (x, y, zz, w, c, a, k) => { if(a > .01) D.push({s: k || "glow", x, y, z: zz, w, h: w, c, a}); };
    const col = COL[id] || COL.gate, c1 = hex(col[2]), c2 = hex(col[3]);
    const calm = id === "home" || id === "farewell" || id === "reveal";
    // --- 1) どこでも：のりものの まわりを まう ひかりの リボン ---
    for(let i = 0; i < (calm ? 9 : 22); i++){
        const n = calm ? 9 : 22, u = (T * (calm ? .11 : .28) + i / n) % 1, ss = s + 5 + u * 46, an = u * 11 + i * .6 + T * .45, lat = cs(an) * (3.4 + u * 2.2), p = pos(ss, lat);
        glow(p.x, p.y + 1.7 + sn(an) * 2.1, p.z, .36 + (1 - u) * .2, i % 2 ? c1 : c2, (calm ? .45 : .7) * sn(u * 3.14), "star");
    }
    // --- 2) せりふの はじまりで、はなした ひとの いろの リングが ひろがる ---
    if(R.beat){
        const u = (t - R.beat.t) / 1.5;
        if(u >= 0 && u < 1){
            const c = WC[R.beat.who] || [.85, .8, 1], p0 = pos(s + 9, 0), yaw = p0.yaw, rx = cs(yaw), rz = -sn(yaw), r = 1.2 + ease(u) * 4.2, n = 24;
            for(let i = 0; i < n; i++){ const a = i / n * TAU; glow(p0.x + rx * cs(a) * r, p0.y + 2.4 + sn(a) * r * .8, p0.z + rz * cs(a) * r, .4, c, (calm ? .35 : .75) * (1 - u), "star"); }
        }
    }
    const ring = (cx, cy, cz, yaw, r, n, spin, w, c, a) => { const rx = cs(yaw), rz = -sn(yaw); for(let i = 0; i < n; i++){ const an = i / n * TAU + spin; glow(cx + rx * cs(an) * r, cy + sn(an) * r, cz + rz * cs(an) * r, w, c, a, "star"); } };
    const beam = (x, y0, zz, hgt, w, c, a) => { for(let k = 0; k < 8; k++) glow(x, y0 + k * hgt / 8, zz, w * (1 + k * .06), c, a * (1 - k / 9), "glow"); };
    // --- 3) ばめんごとの 演出 ---
    if(id === "gate" || id === "home"){   // いちょうの 葉の ような 金色の ひかりが ひらひら
        for(let i = 0; i < 40; i++){ const ph = (T * .07 + i * .137) % 1, p = pos(s + 2 + (i * 5) % 50, ((i * 7) % 15) - 7 + sn(T * .7 + i) * 1.3); glow(p.x, p.y + 9 - ph * 9, p.z, .4, [1, .82, .3], .75 * sn(ph * 3.14), "star"); }
        if(id === "gate") for(const sd of [-1, 1]){ const p = pos(s + 24, sd * 14), sw = sn(T * .4 + sd) * 4; beam(p.x + sw * cs(p.yaw), p.y, p.z - sw * sn(p.yaw), 16, 2.4, sd < 0 ? [1, .9, .6] : [.7, .85, 1], .17); }
        if(id === "home") for(const sd of [-1, 1]) for(let k = 0; k < 3; k++) for(let q = 0; q < 6; q++){ const p = pos(s + 8 + k * 14, sd * (15 - q * 1.9)); glow(p.x, p.y + 7.4 - q * 1.15, p.z, 3.4 + q * .5, [1, .9, .6], .06, "glow"); }
    }
    if(id === "transfer" || id === "chaos"){   // ふわふわ うかぶ むらさきの ひかり
        for(let i = 0; i < 18; i++){ const ph = (T * .07 + i * .31) % 1, p = pos(s + 4 + (i * 7) % 40, (i % 2 ? 1 : -1) * (5 + (i * 3) % 7)); glow(p.x, p.y + 1 + ph * 6, p.z, .55, PAL[i % 2 ? 4 : 0], .65 * sn(ph * 3.14), "star"); }
        if(id === "chaos") for(let k = 0; k < 3; k++){ const p = pos(s + 16 + k * 12, (k % 2 ? 1 : -1) * 8.8); ring(p.x, p.y + 3.2, p.z, p.yaw + 1.2, 2.2 + k * .4, 20, T * .5 * (k % 2 ? -1 : 1), .34, k % 2 ? [.8, .66, 1] : [1, .82, .5], .7); }
    }
    if(id === "study" || id === "lab" || id === "plan" || id === "genius"){
        for(let k = 0; k < 3; k++){ const p = pos(s + 14 + k * 11, (k % 2 ? 1 : -1) * 8.5); beam(p.x, p.y, p.z, 7, 1.0, k % 2 ? c1 : c2, .12); }
    }
    if(id === "dad"){   // とがった ひかりの すじが まわる（笑いの 刃。 ぶきの 形では ない）
        for(let k = 0; k < 5; k++){ const p = pos(s + 10 + k * 9, (k % 2 ? 1 : -1) * 7.5), a0 = T * .5 + k; for(let q = 0; q < 7; q++){ const r = .4 + q * .45; glow(p.x + cs(p.yaw) * cs(a0) * r, p.y + 3.2 + sn(a0) * r, p.z - sn(p.yaw) * cs(a0) * r, .34 - q * .03, [1, .35, .55], .8 - q * .09, "star"); } }
    }
    if(id === "timeslip"){
        for(let k = 0; k < 6; k++){ const u = (T * .3 + k / 6) % 1, p = pos(s + 4 + u * 80, 0); ring(p.x, p.y + 2.6, p.z, p.yaw, 5.8 + sn(k + T) * .5, 28, T * .7 + k, .5 + u * .8, k % 2 ? [1, .6, .82] : [.76, .62, 1], .85 * sn(u * 3.14)); }
    }
    if(id === "street"){   // 甘い ゆげの ような あたたかい ひかり
        for(let i = 0; i < 22; i++){ const ph = (T * .09 + i / 22) % 1, p = pos(s + 4 + (i * 5) % 46, (i % 2 ? 1 : -1) * (9 + (i % 3))); glow(p.x + sn(T + i) * .4, p.y + 1.6 + ph * 5, p.z, .9 + ph, [1, .86, .66], .3 * sn(ph * 3.14), "glow"); }
        for(let i = 0; i < 12; i++){ const sd = i % 2 ? 1 : -1, p = pos(s + 4 + i * 6, sd * 14.6); glow(p.x, p.y + 3 + (i % 4) * 2.4, p.z, 1.9 + (i % 3) * .5, PAL[i % 6], .2 + .08 * sn(T * .9 + i), "glow"); }
    }
    if(id === "cliff"){   // ホワイトチョコの ような 雲と ながれる ひかり
        for(let i = 0; i < 8; i++){ const u = (T * .06 + i / 8) % 1, p = pos(s + 10 + u * 120, (i % 2 ? 1 : -1) * (16 + (i * 7) % 20)); glow(p.x, p.y - 6 - (i % 3) * 4, p.z, 18, [1, .94, .86], .32, "glow"); }
        for(let i = 0; i < 5; i++){ const u = (T * .22 + i * .2) % 1, p = pos(s + 10 + i * 20, (i % 2 ? 1 : -1) * 30); for(let q = 0; q < 6; q++){ const uu = Math.max(0, u - q * .015); glow(p.x + uu * 40 * cs(p.yaw), p.y + 26 - uu * 20, p.z - uu * 40 * sn(p.yaw), 1.6 - q * .18, [1, .86, .6], (1 - u) * (.8 - q * .1), "star"); } }
    }
    if(id === "lab"){   // 夕方の 光の つぶ
        for(let i = 0; i < 22; i++){ const ph = (T * .03 + i / 22) % 1, p = pos(s + 3 + (i * 5) % 44, ((i * 9) % 15) - 7); glow(p.x + sn(T * .4 + i) * .6, p.y + 1 + ph * 6, p.z, .46, [1, .8, .55], .6 * sn(ph * 3.14), "star"); }
    }
    if(id === "genius"){   // しずくの ような あおい ひかりが ゆっくり おちる
        for(let i = 0; i < 36; i++){ const ph = (T * .13 + i * .0727) % 1, p = pos(s + 3 + (i * 7) % 46, ((i * 11) % 19) - 9); glow(p.x, p.y + 8 - ph * 8, p.z, .3, [.55, .72, 1], .85 * sn(ph * 3.14), "star"); }
        const A = screenAt(z), pul = .5 + .5 * sn(T * 1.6); glow(A.base.x - A.f[0], A.base.y + 12, A.base.z - A.f[1], 40, [.36, .42, .9], (.1 + .06 * pul) * (hold ? 1 : .4), "glow");
    }
    if(id === "plan"){
        for(let i = 0; i < 26; i++){ const ph = (T * .08 + i * .197) % 1, p = pos(s + 2 + (i * 5) % 46, ((i * 7) % 15) - 7 + sn(T * .6 + i)); glow(p.x, p.y + 8 - ph * 8, p.z, .42, [1, .62, .3], .8 * sn(ph * 3.14), "star"); }
    }
    if(id === "tunnel"){
        for(let i = 0; i < 28; i++){ const u = (T * 2.9 + i * .0357) % 1, p = pos(s + 4 + u * 90, (i % 2 ? 1 : -1) * (1.6 + (i * 5) % 4)); glow(p.x, p.y + 1.2 + ((i * 3) % 5) * .8, p.z, .3, i % 3 ? [.76, .62, 1] : [1, .84, .48], .9 * sn(u * 3.14), "star"); }
    }
    if(id === "auth"){   // 水晶玉の ひかり（ボタンの ときは 大きく）
        const nt = plan().Z[z.i + 1] ? plan().Z[z.i + 1].turn : 40, q = pos(z.s1 - 10, -(nt > 0 ? -1 : 1) * 4.6), on = R.ask && !R.ask.done;
        glow(q.x, q.y + 2.1, q.z, 2.6 + (on ? 1.2 * sn(T * 8) : 0), [.66, .66, 1], on ? .9 : .42, "glow");
        ring(q.x, q.y + 2.1, q.z, q.yaw, 1.6 + .2 * sn(T), 24, T * .6, .3, [1, .84, .5], .8);
        if(R.push !== undefined && t - R.push < 1.4){ const u = (t - R.push) / 1.4; glow(q.x, q.y + 2, q.z, 6 + u * 30, [.8, .72, 1], .5 * (1 - u), "glow"); }
        if(on){ const q2 = pos(z.s1 - 10, 0), u = (T * .9) % 1; ring(q2.x, q2.y + 2.2, q2.z, q2.yaw, 2 + u * 7, 30, 0, .5, [.8, .7, 1], .8 * (1 - u)); }
    }
    if(R.win !== undefined && t - R.win < 5){ const u = (t - R.win) / 5, p = pos(s + 8, 0); for(let k = 0; k < 3; k++){ const r = ease(clamp(u * 1.4 - k * .12, 0, 1)) * 60; glow(p.x, p.y + 3, p.z, r + 4, [1, .94, .7], .28 * (1 - u), "glow"); } }
    if(id === "victory"){   // ひびから あふれる ひかり・ゆっくり のぼる ひかりの 玉
        for(let i = 0; i < 60; i++){ const ph = (T * .09 + i * .0757) % 1, p = pos(s + 2 + (i * 3) % 50, ((i * 11) % 23) - 11); glow(p.x + sn(T * .9 + i) * .8, p.y + ph * 11, p.z, .34, PAL[i % 6], .85 * sn(ph * 3.14), "star"); }
        for(let b = 0; b < 5; b++){ const p = pos(s + 16 + b * 9, sn(b * 2.3) * 15), sw = .5 + .5 * sn(T * .7 + b); beam(p.x, p.y + 4, p.z, 16, 2.2, b % 2 ? [1, .95, .75] : [.8, .9, 1], .12 + .08 * sw); }
    }
    if(id === "farewell"){
        const k = clamp((t - z.tH) / 70, 0, 1);
        for(let i = 0; i < 24; i++){ const ph = (T * .03 + i / 24) % 1, p = pos(s + 3 + (i * 7) % 40, ((i * 11) % 19) - 9); glow(p.x + sn(T * .3 + i) * .6, p.y + .8 + ph * 9, p.z, .5, i % 3 ? [.78, .72, 1] : [1, .86, .62], (.3 + .4 * k) * sn(ph * 3.14), "star"); }
        const FR = ART.memoryFrames();   // 思い出の 写真の あかり（ひとつずつ あたたかく なる）
        const lit = R.memT0 !== undefined ? clamp((t - R.memT0) / (R.memDur || 15), 0, 1) : 0;
        for(const q of FR){ if(Math.abs(q.s - s) > 70) continue; const on = clamp(lit * (FR.length + 1) - q.i, 0, 1), a = .2 + ease(on) * .3 + .06 * sn(T * .8 + q.i), fx = sn(q.yaw), fz = cs(q.yaw);
            glow(q.x + fx * .5, q.y, q.z + fz * .5, q.w * 1.9, on > .5 ? [1, .86, .66] : [.72, .72, 1], a * .5, "glow"); glow(q.x + fx * .6, q.y + 2.1, q.z + fz * .6, .5, [1, .95, .8], a, "star"); }
    }
    if(id === "reveal"){   // 午後の ひかりと、ほんの すこしの むらさきの つぶ
        for(const q of ART.PYL){ if(Math.abs(q.z - cam[2]) > 140 && Math.abs(q.x - cam[0]) > 140) continue; glow(q.x, q.y, q.z, 2.4, [1, .82, .55], .2, "glow"); }
        for(let i = 0; i < 30; i++){ const ph = (T * .045 + i / 30) % 1, p = pos(s + 3 + (i * 7) % 44, ((i * 13) % 19) - 9); glow(p.x, p.y + .6 + ph * 8, p.z, .3, i % 4 ? [1, .86, .6] : [.8, .66, 1], .6 * sn(ph * 3.14), "star"); }
    }
}
// はてなの カード・ふきだし・会話の 画面（モデル）
export function dynModels(D, g, R, z){
    const T = g.t, s = R.s, id = z.id;
    if(id === "transfer" || id === "chaos"){ const n = id === "chaos" ? 14 : 7; for(let i = 0; i < n; i++){ const u = (T * .2 + i / n) % 1, ss = s + 4 + u * 56, lat = (i % 2 ? 1 : -1) * (3.6 + (i % 5) * 1.2), p = pos(ss, lat + sn(T * 1.7 + i) * 1.0), y = 2.4 + sn(u * 6.28 + i) * 1.1 + (i % 3) * .5;
        D.push({m: "mj_q", x: p.x, y: p.y + y, z: p.z, yaw: p.yaw + Math.PI + sn(T * .8 + i) * .9, rx: sn(T * .9 + i) * .25, sx: 1.6, sy: 1.6, sz: 1.6}); } }
    if(id === "study" || id === "dad" || id === "timeslip"){ const n = id === "timeslip" ? 24 : 12; for(let i = 0; i < n; i++){ const u = (T * (id === "timeslip" ? .6 : .14) + i / n) % 1, ss = s + 5 + u * 50, lat = (i % 2 ? 1 : -1) * (4.2 + (i % 4) * 1.1), p = pos(ss, lat + sn(T * 1.3 + i) * .6), y = 2.2 + (i % 4) * .7 + sn(T * 2 + i) * .2;
        D.push({m: "mj_bubble" + (i % 3), x: p.x, y: p.y + y, z: p.z, yaw: p.yaw + Math.PI, sx: 1.5 + (i % 3) * .25, sy: 1.5 + (i % 3) * .25, sz: 1.5}); } }
    if(id === "study" || id === "dad" || id === "lab" || id === "plan" || id === "auth"){ for(let i = 0; i < 5; i++){ const sd = i % 2 ? 1 : -1, p = pos(s + 6 + i * 7, sd * (8.5 + sn(T * .4 + i) * .6)); D.push({m: "mj_panel", x: p.x, y: p.y + 2.4 + sn(T * .8 + i) * .2, z: p.z, yaw: p.yaw + (sd < 0 ? .5 : -.5), sx: 1.3, sy: 1.3, sz: 1.3}); } }
}
