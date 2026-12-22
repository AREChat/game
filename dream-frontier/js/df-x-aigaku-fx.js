// ===== AI学園：ごうかな えんしゅつ（ひかりの つぶ・はなび・リング・サーチライト・ドローン…）=====
//  すべて ゆっくり うごく ちいさな ひかりの つぶ（まぶしい フラッシュ・はやい ちかちかは しない）。 のりものの みちから はなして おく（すりぬけ ぼうし）。
import {TAU, clamp, ease} from "./df-xlib.js";
import {pos as pos0, plan, screenAt} from "./df-x-aigaku-plan.js";
import {COL, PYL, memoryFrames} from "./df-x-aigaku-art.js";
const sn = Math.sin, cs = Math.cos;
const pos = (q, lat) => pos0(Math.min(q, plan().path.total - 6), lat);   // みちの おわりを こえない
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const PAL = [[1, .45, .62], [.45, .8, 1], [1, .85, .35], [.55, 1, .7], [.8, .6, 1], [1, .66, .35]];
// せりふの だれが しゃべって いるかの いろ（スポット リング）
const WC = {shu: [.42, .72, 1], sapo: [1, .6, .82], mane: [1, .82, .3], mirai: [.48, 1, .85], gen: [1, .42, .54], kuro: [.72, .85, .63], shira: [.85, .85, .92], oto: [.6, .85, 1], manef: [1, .63, .31], ann: [.78, .72, 1], gf: [1, .75, .85], gm: [.6, .8, 1]};
export function fxDyn(D, g, R, z, cam){
    const T = g.t, t = R.t, s = R.s, id = z.id, hold = t >= z.tH;
    const glow = (x, y, zz, w, c, a, k) => { if(a > .01) D.push({s: k || "glow", x, y, z: zz, w, h: w, c, a}); };
    const col = COL[id] || COL.gate, c1 = hex(col[2]), c2 = hex(col[3]);
    // --- 1) どこでも：のりものの まわりを らせんに まう ひかりの リボン ---
    const calm = id === "home" || id === "farewell" || id === "reveal";   // おわりの 3つの ばめんは、ひかりの リボンを すくなく ゆっくり
    for(let i = 0; i < (calm ? 9 : 26); i++){
        const u = (T * (calm ? .12 : .3) + i / (calm ? 9 : 26)) % 1, ss = s + 5 + u * 46, an = u * 11 + i * .6 + T * .5, lat = cs(an) * (3.4 + u * 2.2), p = pos(ss, lat);
        glow(p.x, p.y + 1.7 + sn(an) * 2.1, p.z, .38 + (1 - u) * .22, i % 2 ? c1 : c2, (calm ? .5 : .75) * sn(u * 3.14), "star");
    }
    // --- 2) せりふの はじまりで、はなした ひとの いろの リングが ひろがる ---
    if(R.beat){
        const u = (t - R.beat.t) / 1.5;
        if(u >= 0 && u < 1){
            const c = WC[R.beat.who] || [.8, .9, 1], p0 = pos(s + 9, 0), yaw = p0.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw), rx = cs(yaw), rz = -sn(yaw), r = 1.2 + ease(u) * 4.2, n = 26;
            for(let i = 0; i < n; i++){ const a = i / n * TAU; glow(p0.x + rx * cs(a) * r, p0.y + 2.4 + sn(a) * r * .8, p0.z + rz * cs(a) * r, .42, c, (calm ? .4 : .8) * (1 - u), "star"); }
        }
    }
    // --- 3) ばめんごとの えんしゅつ ---
    const ring = (cx, cy, cz, yaw, r, n, spin, w, c, a) => { const rx = cs(yaw), rz = -sn(yaw); for(let i = 0; i < n; i++){ const an = i / n * TAU + spin; glow(cx + rx * cs(an) * r, cy + sn(an) * r, cz + rz * cs(an) * r, w, c, a, "star"); } };
    const beam = (x, y0, zz, hgt, w, c, a) => { for(let k = 0; k < 8; k++) glow(x, y0 + k * hgt / 8, zz, w * (1 + k * .06), c, a * (1 - k / 9), "glow"); };
    if(id === "gate"){
        // さくらふぶき・もんの はなび・サーチライト
        for(let i = 0; i < 46; i++){ const ph = (T * .1 + i * .137) % 1, p = pos(s + 2 + (i * 5) % 52, ((i * 7) % 15) - 7 + sn(T * .7 + i) * 1.4); glow(p.x, p.y + 10 - ph * 10, p.z, .42, [1, .7, .82], .8 * sn(ph * 3.14), "star"); }
        for(let b = 0; b < 3; b++){ const cyc = 4.6, u = ((T + b * 1.5) % cyc) / cyc, bi = Math.floor((T + b * 1.5) / cyc), r = ease(u) * 7, p = pos(s + 34 + b * 9, (b - 1) * 11), cc = PAL[(bi + b) % 6];
            for(let i = 0; i < 16; i++){ const an = i / 16 * TAU; glow(p.x + cs(an) * r * .6, p.y + 16 + sn(an) * r - u * u * 4, p.z + sn(an) * r * .6, .8 * (1 - u * .5), cc, .9 * (1 - u * .75), "star"); } }
        for(const sd of [-1, 1]){ const p = pos(s + 24, sd * 15), sw = sn(T * .45 + sd) * 4; beam(p.x + sw * cs(p.yaw), p.y, p.z - sw * sn(p.yaw), 18, 2.6, sd < 0 ? [1, .9, .6] : [.7, .85, 1], .2); }
    }
    if(id === "transfer" || id === "chaos"){
        // ふわふわ うかぶ ほし・ホログラム パネル
        for(let i = 0; i < 18; i++){ const ph = (T * .08 + i * .31) % 1, p = pos(s + 4 + (i * 7) % 40, (i % 2 ? 1 : -1) * (5 + (i * 3) % 7)); glow(p.x, p.y + 1 + ph * 6, p.z, .5, PAL[i % 6], .7 * sn(ph * 3.14), "star"); }
        if(id === "chaos") for(let i = 0; i < 14; i++){ const u = (T * .5 + i * .071) % 1, p = pos(s + 3 + u * 40, (i % 2 ? 1 : -1) * (3 + (i * 5) % 6)); glow(p.x, p.y + 2 + sn(T * 3 + i) * .5, p.z, .3, [1, .66, .3], .8 * (1 - u), "star"); }
    }
    if(id === "study" || id === "dad" || id === "lab" || id === "plan" || id === "auth"){
        // ホログラムの リング・データの ビーム
        for(let k = 0; k < 3; k++){ const p = pos(s + 14 + k * 11, (k % 2 ? 1 : -1) * 8.5); ring(p.x, p.y + 3.4, p.z, p.yaw + 1.2, 2.6 + k * .4, 22, T * (.9 + k * .15) * (k % 2 ? -1 : 1), .36, k % 2 ? c1 : c2, .8);
            beam(p.x, p.y, p.z, 7, 1.0, k % 2 ? c1 : c2, .16); }
    }
    if(id === "dad"){ // タイムマシンの ひかり
        const p = pos(s + 22, 0); for(let i = 0; i < 18; i++){ const an = i / 18 * TAU + T * 1.4, a2 = sn(an) * 4.2, l2 = cs(an) * 4.2; glow(p.x + cs(p.yaw) * l2 + sn(p.yaw) * a2, p.y + 3 + sn(an * 2 + T) * 1.2, p.z - sn(p.yaw) * l2 + cs(p.yaw) * a2, .5, [.6, .8, 1], .6, "star"); }
    }
    if(id === "timeslip"){
        for(let k = 0; k < 6; k++){ const u = (T * .32 + k / 6) % 1, p = pos(s + 4 + u * 80, 0); ring(p.x, p.y + 2.6, p.z, p.yaw, 5.8 + sn(k + T) * .5, 30, T * .8 + k, .5 + u * .8, k % 2 ? [.8, .6, 1] : [.45, .9, 1], .85 * sn(u * 3.14)); }
    }
    if(id === "street"){
        // まちの ネオン・とびまわる ドローン
        for(let i = 0; i < 16; i++){ const sd = i % 2 ? 1 : -1, p = pos(s + 4 + i * 5, sd * 15.2); glow(p.x, p.y + 3 + (i % 4) * 3, p.z, 2 + (i % 3) * .5, PAL[i % 6], .22 + .1 * sn(T * .9 + i), "glow"); }
        for(let i = 0; i < 4; i++){ const u = (T * .05 + i * .25) % 1, p = pos(s + 8 + u * 70, (i % 2 ? 1 : -1) * (7 + i)); D.push({m: "ag_bot", x: p.x, y: p.y + 5 + sn(T * 1.1 + i) * .8, z: p.z, yaw: p.yaw + Math.PI + sn(T + i) * .3, sx: 1.6, sy: 1.6, sz: 1.6}); glow(p.x, p.y + 4.4 + sn(T * 1.1 + i) * .8, p.z, 1.1, [.45, .9, 1], .35, "glow"); }
    }
    if(id === "cliff"){
        // オーロラの カーテン・ながれぼし
        for(let k = 0; k < 4; k++){ const sd = k % 2 ? 1 : -1, p = pos(s + 40 + k * 14, sd * (40 + k * 6)); const cc = [[.4, 1, .7], [.7, .5, 1], [.4, .8, 1], [1, .6, .9]][k]; for(let q = 0; q < 8; q++) glow(p.x, p.y + 12 + q * 4 + sn(T * .4 + k + q * .3) * 2, p.z, 22, cc, .1, "glow"); }
        for(let i = 0; i < 5; i++){ const u = (T * .25 + i * .2) % 1, p = pos(s + 10 + i * 20, (i % 2 ? 1 : -1) * 30); for(let q = 0; q < 6; q++){ const uu = Math.max(0, u - q * .015); glow(p.x + uu * 40 * cs(p.yaw), p.y + 26 - uu * 20, p.z - uu * 40 * sn(p.yaw), .8 - q * .1, [1, .95, .8], .8 * sn(clamp(uu, 0, 1) * 3.14) * (1 - q / 7), "star"); } }
    }
    if(id === "genius"){
        // あかと あおの サーチライト（ゆっくり ふる）・めの リング
        const A = screenAt(z);
        for(let k = 0; k < 6; k++){ const sd = k % 2 ? 1 : -1, p = pos(s + 10 + (k >> 1) * 14, sd * 9), sw = sn(T * .38 + k * 1.3) * 3.2; beam(p.x + sw * cs(p.yaw), p.y, p.z - sw * sn(p.yaw), 14, 1.5, k % 2 ? [.3, .6, 1] : [1, .25, .4], .18); }
        ring(A.base.x - A.f[0] * 3, A.base.y + 12, A.base.z - A.f[1] * 3, A.yaw, 14 + sn(T * .5) * 1.2, 44, T * .3, .9, [1, .3, .46], .6);
    }
    if(id === "tunnel"){
        for(let i = 0; i < 28; i++){ const u = (T * 3.1 + i * .0357) % 1, p = pos(s + 4 + u * 90, (i % 2 ? 1 : -1) * (1.6 + (i * 5) % 4)); glow(p.x, p.y + 1.2 + ((i * 3) % 5) * .8, p.z, .3, i % 3 ? [.4, 1, .85] : [1, .45, .55], .9 * sn(u * 3.14), "star"); }
    }
    if(id === "auth" && R.ask && !R.ask.done){
        const q = pos(z.s1 - 10, 0), u = (T * .9) % 1; ring(q.x, q.y + 2.2, q.z, q.yaw, 2 + u * 7, 30, 0, .5, [.4, 1, .75], .8 * (1 - u));
    }
    if(id === "victory"){
        // はなびの たば・ふうせん・きんの こかげ
        for(let b = 0; b < 8; b++){ const cyc = 3.8, u = ((T + b * .62) % cyc) / cyc, bi = Math.floor((T + b * .62) / cyc), r = ease(u) * 9, p = pos(Math.min(s + 22 + b * 6, 1e9), sn(bi * 5.1 + b * 2.7) * 18), cc = PAL[(bi + b) % 6];
            for(let i = 0; i < 18; i++){ const an = i / 18 * TAU; glow(p.x + cs(an) * r * .5, p.y + 15 + r * sn(an) - u * u * 3, p.z + sn(an) * r * .5, .9 * (1 - u * .4), cc, .95 * (1 - u * .7), "star"); } }
        for(let i = 0; i < 70; i++){ const ph = (T * .11 + i * .0757) % 1, p = pos(s + 2 + (i * 3) % 50, ((i * 11) % 23) - 11); glow(p.x + sn(T * 1.1 + i) * .8, p.y + 11 - ph * 11, p.z, .36, PAL[i % 6], .9 * sn(ph * 3.14), "star"); }
        for(let i = 0; i < 12; i++){ const ph = (T * .06 + i / 12) % 1, p = pos(s + 8 + i * 3.4, (i % 2 ? 1 : -1) * (7 + (i * 2) % 5)); glow(p.x, p.y + 1 + ph * 12, p.z, 1.5, PAL[i % 6], .55, "glow"); glow(p.x, p.y + 1 + ph * 12, p.z, .5, [1, 1, 1], .35, "star"); }
    }
    if(id === "home"){
        // ゆうやけの へや：ただよう ほこりの ような ひかりの つぶ・まどから さす ゆうひの すじ（ぜんぶ ゆっくり）
        for(let i = 0; i < 28; i++){ const ph = (T * .035 + i / 28) % 1, p = pos(s + 3 + (i * 5) % 44, ((i * 9) % 17) - 8); glow(p.x + sn(T * .4 + i) * .7, p.y + 1 + ph * 6, p.z, .5, [1, .86, .6], .55 * sn(ph * 3.14), "star"); }
        for(const sd of [-1, 1]) for(let k = 0; k < 3; k++) for(let q = 0; q < 7; q++){ const p = pos(s + 8 + k * 14, sd * (15.2 - q * 1.9)); glow(p.x, p.y + 7.6 - q * 1.15, p.z, 3.6 + q * .5, [1, .74, .42], .07, "glow"); }
    }
    if(id === "farewell"){
        // おもいでの ろうか：あたたかい ひかりの つぶが、ゆっくり うかんで いく（ミライの ひかりが きえるほど ふえる）
        const k = clamp((t - z.tH) / 70, 0, 1);
        for(let i = 0; i < 24; i++){ const ph = (T * .03 + i / 24) % 1, p = pos(s + 3 + (i * 7) % 40, ((i * 11) % 19) - 9); glow(p.x + sn(T * .3 + i) * .6, p.y + .8 + ph * 9, p.z, .5, i % 3 ? [.7, .85, 1] : [1, .85, .6], (.3 + .4 * k) * sn(ph * 3.14), "star"); }
        // しゃしんの あかり：ミライの こえが きえて いく ごとに、ひとつずつ ほのかに ちいさく なって きえる
        const FR = memoryFrames(), mf = R.memT0 !== undefined ? clamp((t - R.memT0) / (R.memDur || 15), 0, 1) : 0;
        for(const q of FR){ if(Math.abs(q.s - s) > 70) continue; const out = clamp(mf * (FR.length + 1) - q.i, 0, 1), a = (1 - ease(out)) * (.42 + .1 * sn(T * .8 + q.i)); const fx = sn(q.yaw), fz = cs(q.yaw);
            glow(q.x + fx * .5, q.y, q.z + fz * .5, q.w * 1.9, [.72, .86, 1], a * .5, "glow"); glow(q.x + fx * .6, q.y + 2.1, q.z + fz * .6, .5, [1, .95, .8], a * 1.2, "star"); }
    }
    if(id === "reveal"){
        // ホログラムの へや：エミッターの ひかり・ただよう データの つぶ。 「ホログラム」の ことばの ところだけ、ひかりが ゆるく ゆらぐ
        const fl = 1 - (R.holoK || 0) * (.3 + .3 * sn(T * 17));
        for(const q of PYL){ if(Math.abs(q.z - cam[2]) > 140 && Math.abs(q.x - cam[0]) > 140) continue; glow(q.x, q.y, q.z, 3.0, [.5, .95, 1], .5 * fl, "glow"); glow(q.x, q.y, q.z, 1.1, [.9, 1, 1], .55 * fl, "star"); for(let k = 0; k < 4; k++) glow(q.x, q.y - 1 - k * 1.5, q.z, 1.4 + k * .5, [.4, .9, 1], .12 * fl, "glow"); }
        for(let i = 0; i < 34; i++){ const ph = (T * .045 + i / 34) % 1, p = pos(s + 3 + (i * 7) % 44, ((i * 13) % 19) - 9); glow(p.x, p.y + .6 + ph * 8, p.z, .3, [.7, 1, 1], .6 * sn(ph * 3.14) * fl, "star"); }
    }
}
