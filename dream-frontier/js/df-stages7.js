// ===== スターゲイザー つづき「星座の 観測台」の ステージ（2026-12-23 追加）=====
//  望遠鏡の 目盛りが 合うたびに、夜空に 星座の 線が 1本ずつ つながり、神話を 聞く（プラネタリウム）。8つの 星座 → 最後は 流れ星に 願い事。
//  ほかの 乗り物と かさならない「星座が えがかれていく 語り」。虫（さそり座なども）は 出さない。ぴかっ・くらく なる 場面は つくらない。
import {DX_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const DX = {P: null};
// 星座：星の 位置（右, 上）と、線で つなぐ 順
export const CONSTEL = [
    {name: "北斗七星", c: [.75, .86, 1], p: [[-14, -2], [-9, 1], [-4, 0], [1, -2], [3, -8], [11, -9], [12, -2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]},
    {name: "カシオペヤ座", c: [1, .82, .9], p: [[-14, 5], [-7, -4], [0, 2], [7, -5], [14, 6]], l: [[0, 1], [1, 2], [2, 3], [3, 4]]},
    {name: "こと座", c: [.8, 1, .95], p: [[0, 10], [-3, 4], [4, 3], [-5, -7], [2, -8]], l: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]]},
    {name: "はくちょう座", c: [.9, .92, 1], p: [[0, 12], [0, 3], [0, -12], [-13, 3], [-6, 5], [7, 1], [13, -3]], l: [[0, 1], [1, 2], [3, 4], [4, 1], [1, 5], [5, 6]]},
    {name: "いるか座", c: [.6, .9, 1], p: [[-4, 5], [2, 9], [7, 3], [1, 1], [-9, -10]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4]]},
    {name: "ペガスス座", c: [1, .93, .75], p: [[-7, 7], [8, 9], [10, -6], [-5, -7], [-13, -11], [-18, -4]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5]]},
    {name: "しし座", c: [1, .85, .6], p: [[-15, -3], [-7, 2], [3, 1], [6, 7], [10, 10], [13, 6], [8, 0], [-6, -5]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 0]]},
    {name: "オリオン座", c: [.8, .9, 1], p: [[-8, 11], [7, 10], [-3, -1], [0, 0], [3, 1], [-7, -12], [9, -11]], l: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1]]}
];

export function buildDomex(K){
    const {mk, h} = K, {model, box, cyl, sph} = h;
    let sd = 6602131; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("domex", {tex: "puff", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow, tr = DX_TR, M = tr.marks;
    const P = trackPath(tr), T = P.total; DX.P = P;
    const O = P.at(0), ox = O[0], oz = O[2];
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 20, rings: 12}, o || {}));
    { const m = model("dxTube"), Q = m.prims; cyl(Q, 0, 0, 0, 1.15, .75, 7, "#c8983c", 16); cyl(Q, 0, 6.8, 0, 1.35, 1.35, .5, "#ffd870", 16); cyl(Q, 0, 2.4, 0, 1.0, 1.0, .35, "#8a5a28", 16); cyl(Q, 0, -1.2, 0, .3, .3, 1.2, "#8a5a28", 8); }
    { const m = model("dxStar"); SPH(m.prims, 0, 0, 0, 1, "#fff6d8", {seg: 10, rings: 8}); }
    ["#e8a860", "#78b0f0", "#d86a50", "#c8c0a8", "#8ad0c0"].forEach((c, i) => { const m = model("dxPl" + i); SPH(m.prims, 0, 0, 0, 1, c); if(i === 3) cyl(m.prims, 0, -.04, 0, 1.9, 1.9, .08, "#e8d8a0", 32); });
    // ---- 床：星図（円と 目盛り）----
    box(S, ox, -16, oz + T / 2, 520, 1, T + 560, "#0a0e2a");
    for(let k = 0; k < 9; k++){ const z = oz + 30 + k * 92; for(let ri = 0; ri < 3; ri++){ const R = 24 + ri * 22; for(let q = 0; q < 72; q++){ const a = q / 72 * TAU; box(S, ox + Math.cos(a) * R, -14.9, z + Math.sin(a) * R, q % 6 ? .5 : 1.2, .2, q % 6 ? .5 : 1.2, q % 6 ? "#5a4a2a" : "#c8a050", -a); if(q % 3 === 0) SPH(GL, ox + Math.cos(a) * R, -14.4, z + Math.sin(a) * R, q % 6 ? .5 : .9, "#4a3a14", {seg: 6, rings: 4}); } } }
    // ---- 観測の 道：紺の 床板と 金の 目盛り ----
    for(let s = 0, i = 0; s < T; s += 4, i++){ const f = frameAt(P, clamp(s, 0, T - 3));
        box(S, f.x, -.75, f.z, 6, .3, 3.9, i % 2 ? "#1c2450" : "#222c60", f.yaw); for(const sx of [-1, 1]){ box(S, f.x + sx * 3.15, -.75, f.z, .3, .5, 4, "#c8a050"); box(S, f.x + sx * 2.4, -.43, f.z, i % 5 ? .7 : 1.4, .05, .18, "#e8c870"); }
        if(i % 3 === 0) for(const sx of [-1, 1]){ cyl(S, f.x + sx * 3.6, -.6, f.z, .07, .1, 1.5, "#8a6a30", 6); SPH(S, f.x + sx * 3.6, 1.0, f.z, .2, "#ffe0a0", {seg: 8, rings: 6}); } }
    // ---- 出発：円い 天文台（柱と 開いた 丸屋根の 骨組み）----
    { const z = oz + 14; for(let q = 0; q < 14; q++){ const a = q / 14 * TAU, x = ox + Math.cos(a) * 17, zz = z + Math.sin(a) * 17; if(Math.abs(Math.cos(a) * 17) < 6) continue; cyl(S, x, -15, zz, .8, 1.0, 24, "#d8d0c0", 12); cyl(S, x, 9, zz, 1.3, 1.0, .8, "#c8a050", 12);
            for(let j = 1; j <= 9; j++){ const e = j / 10 * Math.PI / 2; SPH(S, ox + Math.cos(a) * 17 * Math.cos(e), 9.6 + Math.sin(e) * 13, z + Math.sin(a) * 17 * Math.cos(e), .42, "#8a7a58", {seg: 8, rings: 6}); } } }
    // ---- 星座ごとの 駅：大きな 天球の 輪（くぐる）と、望遠鏡の 台 ----
    CONSTEL.forEach((q, i) => { const s = M["c" + i], z = oz + s + 4, R = 10.5;
        for(let j = 0; j < 64; j++){ const a = j / 64 * TAU; SPH(S, ox + Math.cos(a) * R, 1.6 + Math.sin(a) * R, z, j % 8 ? .28 : .62, j % 8 ? "#c8a050" : "#ffe090", {seg: 8, rings: 6}); }
        for(let j = 0; j < 8; j++){ const a = (j + .5) / 8 * TAU; SPH(GL, ox + Math.cos(a) * R, 1.6 + Math.sin(a) * R, z, 1.1, "#3a2c14", {seg: 8, rings: 6}); }
        const sx = i % 2 ? 1 : -1, x = ox + sx * 12.5; cyl(S, x, -15, z + 22, 2.6, 3.4, 13.4, "#3a4478", 16); cyl(S, x, -1.6, z + 22, 3.2, 3.2, .5, "#c8a050", 20); cyl(S, x, -1.1, z + 22, .35, .5, 2.4, "#8a5a28", 8); });
    // ---- まわりに 浮かぶ 岩の 観測塔 ----
    for(let i = 0; i < 40; i++){ const sx = i % 2 ? 1 : -1, x = ox + sx * (40 + rnd() * 90), z = oz + rnd() * (T + 120), hh = 6 + rnd() * 16, y = -15, r = 2 + rnd() * 4; cyl(S, x, y, z, r * .8, r, hh, "#5a639c", 12); cyl(S, x, y + hh - .2, z, r * .95, r * .95, .4, "#c8a050", 14); SPH(S, x, y + hh, z, r * .86, i % 3 ? "#c8d0f0" : "#d8b060", {sy: .85, seg: 16, rings: 10}); box(S, x, y + hh + r * .1, z - r * .8, r * .22, r * .68, .3, "#1a2048"); cyl(GL, x, y + hh * .6, z - r * .92, .45, .45, .9, "#ffd890", 6); }
    // ---- 終点：大天文台（開いた 丸屋根から 大望遠鏡）----
    { const z = oz + T + 34; cyl(S, ox, -15, z, 19, 21, 15.4, "#5a639c", 32); cyl(S, ox, .4, z, 20.4, 20.4, .8, "#c8a050", 32);
        SPH(S, ox, .8, z, 16, "#aab4e0", {seg: 40, rings: 24});   // 丸屋根
        for(let j = 0; j <= 22; j++){ const e = .08 + j / 22 * 1.45; box(S, ox, .8 + Math.sin(e) * 16.05 - .6, z - Math.cos(e) * 16.05, 4.4, 1.5, .5, "#141a40"); for(const sx of [-1, 1]) SPH(S, ox + sx * 2.5, .8 + Math.sin(e) * 16.1, z - Math.cos(e) * 16.1, .5, "#e8c870", {seg: 8, rings: 6}); }   // 開いた すきま
        for(let q = 0; q < 9; q++){ const a = (q - 4) * .27; box(S, ox + Math.sin(a) * 20.6, -6, z - Math.cos(a) * 20.6, 2, 3.2, .4, "#ffd890", -a); } }
    void box; void sph;
}

export function dynDomex(g, D, R, T){
    const cam = R.camOut; if(!cam || !DX.P) return; const ex = cam.eye[0], ey = cam.eye[1], ez = cam.eye[2], M = R.A.track.marks, cs = R.S ? R.S.s : 0;
    const O = DX.P.at(0), ox = O[0], oz = O[2];
    const dir = (az, el, d) => ({x: ex + Math.cos(el) * Math.sin(az) * d, y: ey + Math.sin(el) * d, z: ez + Math.cos(el) * Math.cos(az) * d});   // このステージは +z へ まっすぐ（画面の みぎは -x）
    // 星空と 天の川
    for(let i = 0; i < 170; i++){ const az = i * 2.399, el = .02 + ((i * 53) % 100) / 100 * 1.35, big = i % 17 === 0, w = big ? 7 : 2.2 + (i % 4) * .8, p = dir(az, el, 430); D.push({s: big ? "star" : "glow", x: p.x, y: p.y, z: p.z, w, h: w, c: i % 5 ? [.85, .9, 1] : [1, .9, .75], a: .55 + .25 * Math.sin(T * .5 + i)}); }
    for(let i = 0; i < 26; i++){ const u = i / 25, p = dir(-1.5 + u * 3 , .75 + Math.sin(u * 3.1) * .35, 440); D.push({s: "glow", x: p.x, y: p.y, z: p.z, w: 90, h: 60, c: [.34, .34, .62], a: .2}); }
    // 大天文台の 大望遠鏡：願い事の ころ、ゆっくり 空へ 向く
    { const k = sst((cs - M.wish + 40) / 70); D.push({m: "dxTube", x: ox, y: 9.5, z: oz + DX.P.total + 20, yaw: Math.PI, rx: .3 + k * .4, sx: 1.5, sy: 1.5, sz: 1.5}); }
    // 望遠鏡：つぎの 星座へ ゆっくり 向きを かえる
    CONSTEL.forEach((q, i) => { const s = M["c" + i], z = oz + s + 26, sx = i % 2 ? 1 : -1, x = ox + sx * 12.5; if(Math.abs(z - ez) > 170) return; const k = sst((cs - s + 45) / 30); D.push({m: "dxTube", x, y: 1.4, z, yaw: sx * (.9 - k * .9) + -sx * .12 * k, rx: .25 + k * .7}); });
    // 星座：星が ともり、線が 1本ずつ のびて つながる
    for(let i = 0; i < CONSTEL.length; i++){ const q = CONSTEL[i], s = M["c" + i], fade = sst((cs - s + 4) / 8) * (1 - sst((cs - s - 70) / 9)); if(fade <= .01) continue;
        const d = 130, el = .29, k = 2.1, f = dir(0, el, d), ux = -1, vy = [0, Math.cos(el), -Math.sin(el)];
        const at = (p) => ({x: f.x + ux * p[0] * k, y: f.y + vy[1] * p[1] * k, z: f.z + vy[2] * p[1] * k});
        const prog = clamp((cs - s - 6) / 34, 0, 1) * q.l.length;
        q.p.forEach((p, j) => { const a = sst((cs - s - j * 1.2) / 6); if(a <= 0) return; const w = at(p), tw = 1 + .12 * Math.sin(T * 2 + j * 1.9);
            D.push({m: "dxStar", x: w.x, y: w.y, z: w.z, sx: .75, sy: .75, sz: .75}); D.push({s: "star", x: w.x, y: w.y, z: w.z - 1.2, w: 9 * tw, h: 9 * tw, c: q.c, a: fade * a}); });
        q.l.forEach((ln, j) => { const u = clamp(prog - j, 0, 1); if(u <= 0) return; const a = at(q.p[ln[0]]), b = at(q.p[ln[1]]), len = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.round(len / 1.3));
            for(let t = 0; t <= Math.floor(n * u); t++){ const v = t / n; D.push({s: "glow", x: a.x + (b.x - a.x) * v, y: a.y + (b.y - a.y) * v, z: a.z + (b.z - a.z) * v, w: 1.9, h: 1.9, c: q.c, a: .75 * fade}); } });
        // 線が そろったら ほんのり 星雲が 包む
        const done = sst((cs - s - 40) / 10) * fade; if(done > .01) for(let j = 0; j < 4; j++) D.push({s: "glow", x: f.x + Math.sin(j * 2.1) * 16, y: f.y + Math.cos(j * 2.6) * 11, z: f.z + 6, w: 52, h: 40, c: q.c, a: .1 * done}); }
    // 太陽系の もけい（駅と 駅の あいだに 浮かんで まわる）
    for(let i = 0; i < 7; i++){ const z = oz + M["c" + i] + 46, sx = i % 2 ? -1 : 1, x = ox + sx * 17; if(Math.abs(z - ez) > 180) continue; D.push({m: "dxStar", x, y: 5, z, sx: 1.6, sy: 1.6, sz: 1.6}); D.push({s: "glow", x, y: 5, z, w: 11, h: 11, c: [1, .8, .4], a: .45});
        for(let j = 0; j < 4; j++){ const a = T * (.55 - j * .09) + j * 1.7 + i, rr = 3.6 + j * 2.1, r = .55 + ((i + j) % 3) * .28; D.push({m: "dxPl" + ((i + j) % 5), x: x + Math.cos(a) * rr, y: 5 + Math.sin(a) * rr * .28, z: z + Math.sin(a) * rr, sx: r, sy: r, sz: r, yaw: T}); } }
    // 願い事：流れ星が つぎつぎに（ゆっくり 尾を ひく）
    { const k = sst((cs - M.wish + 6) / 24); if(k > .01) for(let i = 0; i < 9; i++){ const u = (T * .22 + i * .371) % 1, az0 = -.55 + (i * 37 % 100) / 90, el0 = .55 - (i % 4) * .05, fa = Math.sin(u * Math.PI) * k;
        for(let j = 0; j < 14; j++){ const v = u - j * .012; if(v < 0) continue; const p = dir(az0 - v * .5, el0 - v * .32, 200); const w = 4.2 * (1 - j / 16); D.push({s: j ? "glow" : "star", x: p.x, y: p.y, z: p.z, w: j ? w : 8, h: j ? w : 8, c: i % 2 ? [1, .92, .7] : [.8, .92, 1], a: fa * (1 - j / 15)}); } } }
}
