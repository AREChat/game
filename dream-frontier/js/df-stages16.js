// ===== ギャラクシー・ループ つづき「ネオン 都市 ハイウェイ」の ステージ（2026-12-23 追加）=====
//  空中の 高速道路を かけぬける：光の車の 流れ→ホログラムの 谷→モノレールの 交差点→窓の 光が 波うつ ビル街→光の 川の 大橋→
//  さいごは 中央タワーに 下の 階から 順に あかりが ともる。ループや 回転は ない（高速の 夜景ドライブ）。
import {NC_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const NC = {P: null};
const at = (s, lat) => { const L = NC.P.total - .1, c = clamp(s, 0, L), f = frameAt(NC.P, c), e = s - c; return {x: f.x + Math.sin(f.yaw) * e + Math.cos(f.yaw) * lat, z: f.z + Math.cos(f.yaw) * e - Math.sin(f.yaw) * lat, yaw: f.yaw}; };
const GROUND = -16;
const NEON = ["#ff4aa8", "#46e6ff", "#ffd24a", "#8a6aff", "#5affa0", "#ff8a3a"];

export function buildNeon(K){
    const {mk, h} = K, {model, box, cyl, sph} = h;
    let sd = 8840213; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("neon", {tex: "stone", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow;
    NC.P = trackPath(NC_TR); const T = NC.P.total, M = NC_TR.marks;
    // ---- 動く もの の かたち ----
    ["#ff5a8a", "#5ad8ff", "#ffe27a", "#9a8aff"].forEach((c, i) => { const Q = model("ncCar" + i).prims; box(Q, 0, .1, 0, 1.7, .55, 3.6, c); box(Q, 0, .65, -.2, 1.4, .5, 1.8, "#1c2040"); box(Q, 0, .3, 1.82, 1.5, .18, .1, "#ffffff"); box(Q, 0, .3, -1.82, 1.5, .18, .1, "#ff2a3a"); });
    { const Q = model("ncRail").prims; box(Q, 0, 0, 0, 2.6, 2.4, 7.6, "#e8ecf8"); box(Q, 0, .9, 0, 2.66, .9, 6.6, "#2a3a6a"); box(Q, 0, .35, 0, 2.68, .2, 7.7, "#46e6ff"); }
    // ホログラム：ハート・星・音符・立方体（小さな 光の 箱で できた 絵）
    const vox = (n, rows, c) => { const Q = model(n).prims; rows.forEach((r, j) => { for(let i = 0; i < r.length; i++) if(r[i] === "#") box(Q, (i - (r.length - 1) / 2) * .8, (rows.length - 1 - j) * .8, 0, .62, .62, .3, c); }); };
    vox("ncHeart", [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."], "#ff6ab0");
    vox("ncStar", ["...#...", "..###..", "#######", ".#####.", "..###..", ".##.##.", "#.....#"], "#ffe27a");
    vox("ncNote", ["...###.", "...#.##", "...#...", "...#...", ".###...", "####...", ".##...."], "#5affd0");
    vox("ncCake", ["...#...", "...#...", ".#####.", ".#.#.#.", "#######", "#.#.#.#", "#######"], "#ffb0e0");
    { const Q = model("ncCube").prims; for(const a of [-1.6, 1.6]) for(const b of [-1.6, 1.6]){ box(Q, a, -1.6, b, .14, 3.2, .14, "#8ad8ff"); box(Q, 0, a, b, 3.34, .14, .14, "#8ad8ff"); box(Q, a, b, 0, .14, .14, 3.34, "#8ad8ff"); } box(Q, -.5, -.5, -.5, 1, 1, 1, "#ff8ad8"); }
    NEON.forEach((c, i) => { box(model("ncBar" + i).prims, 0, 0, 0, 1.5, 1, .5, c); box(model("ncBand" + i).prims, 0, 0, 0, 1, 1, 1, c); });
    box(model("ncPlate").prims, 0, 0, 0, 1, 1, 1, "#12142c");
    // ---- 高速道路（高い 橋）----
    for(let s = -20, i = 0; s < T + 8; s += 6, i++){ const p = at(s + 3, 0);
        box(S, p.x, -1.3, p.z, 8.6, .7, 6.2, "#2a2e48", p.yaw); box(S, p.x, -.6, p.z, .18, .03, 3, "#ffe27a", p.yaw);
        for(const sx of [-4.2, 4.2]){ const q = at(s + 3, sx); box(S, q.x, -.6, q.z, .3, .55, 6.2, "#3a4064", q.yaw); box(GL, q.x, -.02, q.z, .12, .09, 4.6, sx < 0 ? "#ff4aa8" : "#46e6ff", q.yaw); }
        for(const sx of [-9.5, 9.5]){ const q = at(s + 3, sx); box(S, q.x, -1.5, q.z, 6.4, .3, 6.2, "#20233a", q.yaw); }
        if(i % 6 === 0) box(S, p.x, GROUND, p.z, 2.4, 14.8, 2.4, "#232742", p.yaw); }
    // ---- 町：地面、道の 光、ビル群 ----
    { const O = NC.P.at(0); box(S, O[0], GROUND - 1, O[2] + T / 2, 1200, 1, T + 900, "#10122a"); }
    for(let i = 0; i < 520; i++){ const p = at(rnd() * (T + 200) - 60, (rnd() < .5 ? -1 : 1) * (16 + rnd() * 90)); box(S, p.x, GROUND + .02, p.z, .4 + rnd() * .3, .05, 5 + rnd() * 16, NEON[i % 6], p.yaw + (i % 2 ? Math.PI / 2 : 0)); }
    for(let s = -30, i = 0; s < T - 40; s += 13, i++) for(const side of [-1, 1]) for(const ring of [0, 1]){ const inRiver = s > M.bridge - 10 && s < M.bridge + 190; if(inRiver) continue;
        const lat = side * (ring ? 40 + rnd() * 34 : 17 + rnd() * 9), p = at(s + rnd() * 8, lat), w = 5 + rnd() * 5, hh = (ring ? 26 : 18) + rnd() * (ring ? 30 : 16);
        box(S, p.x, GROUND, p.z, w, hh, w, ["#1c2044", "#262050", "#182a4a", "#2c1c40"][(i + ring) % 4], p.yaw);
        const c = NEON[(i + ring * 3 + (side > 0 ? 1 : 0)) % 6]; for(let k = 0; k < 4; k++){ const y = GROUND + 4 + k * (hh - 6) / 4; box(GL, p.x, y, p.z, w + .14, .45, w + .14, k % 2 ? "#8a6a20" : "#2a70a8", p.yaw); }
        if(!ring) box(GL, p.x, GROUND + hh, p.z, w * .5, .5, w * .5, c, p.yaw); }
    // ④ モノレールの 高架
    for(let k = 0; k < 4; k++){ const s = M.cross + 30 + k * 55, p = at(s, 0); box(S, p.x, 8.2, p.z, 70, .5, 2.4, "#3a4064", p.yaw); for(const sx of [-13, 13]){ const q = at(s, sx); box(S, q.x, GROUND, q.z, 1.2, 8.2 - GROUND, 1.2, "#2a2e48", q.yaw); } box(GL, p.x, 8.05, p.z, 70, .12, 2.5, NEON[k % 6], p.yaw); }
    // ⑥ 光の 川の 大橋：主塔と ケーブル
    for(let k = 0; k < 9; k++){ const s = M.bridge + k * 22; box(S, at(s, 0).x, GROUND + .1, at(s, 0).z, 220, .1, 21, k % 2 ? "#0e2a5a" : "#123a6a", at(s, 0).yaw); }
    for(const s of [M.bridge + 40, M.bridge + 130]){ for(const sx of [-6.4, 6.4]){ const q = at(s, sx); box(S, q.x, GROUND, q.z, 1.2, 34, 1.2, "#e8ecf8", q.yaw); sph(GL, q.x, 18.4, q.z, .6, "#ff8a3a", 1, 8); }
        const p = at(s, 0); box(S, p.x, 13, p.z, 14, .7, .8, "#e8ecf8", p.yaw);
        for(let j = -8; j <= 8; j++){ if(!j) continue; const q1 = at(s + j * 5, -6.4), q2 = at(s + j * 5, 6.4), y = 17 - Math.abs(j) * 1.9; for(const q of [q1, q2]){ box(GL, q.x, y, q.z, .14, .14, 5.4, "#c8e8ff", q.yaw); box(S, q.x, -.6, q.z, .07, y + .6, .07, "#8a94b8", q.yaw); } } }
    // ⑦ 終点の 中央タワー（階の あかりは うごく もの）
    { const p = at(T + 62, 0); box(S, p.x, GROUND, p.z, 17, 14.5, 12, "#1c2044", p.yaw); box(S, p.x, -1.5, p.z, 12, 8.2, 9, "#262c58", p.yaw); box(S, p.x, 6.7, p.z, 5, .5, 5, "#3a4064", p.yaw);
        for(const sx of [-19, 19]){ const q = at(T + 66, sx); box(S, q.x, GROUND, q.z, 8, 21, 8, "#182a4a", q.yaw); } }
    // 星と 遠くの 月
    for(let i = 0; i < 500; i++){ const p = at(rnd() * (T + 500) - 200, (rnd() - .5) * 500); sph(GL, p.x, 36 + rnd() * 90, p.z, .14 + rnd() * .2, i % 4 ? "#e8f0ff" : "#ffd8c0", 1, 4); }
    void cyl;
}

export function dynNeon(g, D, R, T){
    const cam = R.camOut; if(!cam || !NC.P) return; const M = R.A.track.marks, cs = R.S ? R.S.s : 0, Len = NC.P.total;
    const glow = (x, y, z, w, c, a, k) => D.push({s: k || "glow", x, y, z, w, h: w, c, a});
    const hsh = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const pf = typeof innerWidth !== "undefined" && innerWidth < innerHeight ? .8 : 1;
    const put = (m, s, lat, y, o) => { const p = at(s, lat); D.push(Object.assign({m, x: p.x, y, z: p.z, yaw: p.yaw}, o || {})); };
    // 光の 車の 流れ：同じ 向き（追いぬいていく）と 反対向き
    const cars = sst((cs - M.cars + 40) / 30) * (1 - sst((cs - Len + 90) / 30));
    if(cars > .03) for(let i = 0; i < 22; i++){ const same = i % 2 === 0, lane = same ? (i % 4 ? -7.4 : 7.4) : (i % 4 === 1 ? -11.4 : 11.4), u = (i * 37 + T * (same ? 7 : -30)) % 240, s = cs - 30 + (u < 0 ? u + 240 : u); if(s > Len - 6) continue;
        const p = at(s, lane), yaw = p.yaw + (same ? 0 : Math.PI); D.push({m: "ncCar" + (i % 4), x: p.x, y: -.45 + Math.sin(T * 3 + i) * .08, z: p.z, yaw, sx: cars, sy: cars, sz: cars});
        for(let j = 1; j < 5; j++){ const q = at(s + (same ? -1 : 1) * (1.6 + j * 1.5), lane); glow(q.x, -.1, q.z, 1.1 - j * .18, same ? [1, .25, .3] : [.8, .9, 1], (.6 - j * .12) * cars); } }
    // ② ホログラムの 谷：大きな 立体の 絵が まわる
    if(cs > M.holo - 150 && cs < M.cross + 20) ["ncHeart", "ncStar", "ncNote", "ncCake", "ncCube", "ncHeart", "ncStar", "ncNote"].forEach((m, i) => { const s = M.holo + 30 + i * 30, side = i % 2 ? 1 : -1, p = at(s, side * (10.5 + (i % 3)) * pf), sc = m === "ncCube" ? 1.3 : .95, y = (m === "ncCube" ? 4.2 : 2.2) + Math.sin(T * 1.2 + i) * .5;
        D.push({m, x: p.x, y, z: p.z, yaw: p.yaw + Math.PI + Math.sin(T * .9 + i) * .7, sx: sc, sy: sc, sz: sc}); glow(p.x, y + 2, p.z, 8, [.45, .75, 1], .13 + .05 * Math.sin(T * 4 + i));
        for(let j = 0; j < 4; j++) glow(p.x, y - 1 - j * 1.6, p.z, 1.6 - j * .3, [.45, .85, 1], .22 - j * .045); });
    // ④ モノレール：頭の 上を 左右に 行きかう
    if(cs > M.cross - 110 && cs < M.wave + 20) for(let k = 0; k < 4; k++){ const s = M.cross + 30 + k * 55, dir = k % 2 ? 1 : -1, u = ((T * 9 + k * 23) % 90) - 45; for(let c = 0; c < 3; c++){ const lat = dir * (u - c * 8); if(Math.abs(lat) > 34) continue; const p = at(s, lat); D.push({m: "ncRail", x: p.x, y: 8.7, z: p.z, yaw: p.yaw + Math.PI / 2}); } }
    // ⑤ 音に 合わせて 波うつ 光の 柱（両がわ）
    if(cs > M.wave - 130 && cs < M.bridge + 10) for(let i = 0; i < 40; i++){ const s = M.wave + 8 + i * 6; if(s < cs - 8 || s > cs + 110) continue; for(const side of [-1, 1]){ const hh = .8 + 5.5 * Math.pow(.5 + .5 * Math.sin(T * 5.5 - i * .55 + (side > 0 ? 1.6 : 0)), 2); put("ncBar" + ((i + (side > 0 ? 3 : 0)) % 6), s, side * 6.4 * pf, -1.2, {sy: hh}); const p = at(s, side * 6.4 * pf); glow(p.x, -1.2 + hh, p.z, 1.5, [1, .9, .8], .3); } }
    // ⑥ 大橋：川の 面に 光の 舟
    if(cs > M.bridge - 100 && cs < M.tower + 30) for(let i = 0; i < 18; i++){ const s = M.bridge + 10 + hsh(i, 2) * 170, lat = (i % 2 ? 1 : -1) * (12 + hsh(i, 3) * 40), p = at(s, lat + Math.sin(T * .4 + i) * 4); put("ncBar" + (i % 6), s, lat + Math.sin(T * .4 + i) * 4, GROUND + .3, {sy: .5, sx: 1.4, sz: 7}); glow(p.x, GROUND + 2, p.z, 4.5, [[1, .4, .7], [.4, .9, 1], [1, .85, .4]][i % 3], .35); }
    // ⑦ 中央タワー：下の 階から 順に あかり → てっぺんの 星 → 光の 粒
    if(cs > Len - 320){ const c = at(Len + 62, 0), face = (dz) => ({x: c.x - Math.sin(c.yaw) * dz, z: c.z - Math.cos(c.yaw) * dz});
        for(let k = 0; k < 10; k++){ const on = sst((cs - (Len - 190 + k * 17)) / 8); if(on <= .02) continue; const y = -1.1 + k * .78, f = face(4.7); D.push({m: "ncBand" + (k % 6), x: f.x, y, z: f.z, yaw: c.yaw, sx: 11.6 * on, sy: .46, sz: .2}); if(k % 3 === 0) glow(f.x, y + .3, f.z, 7, [1, .85, .9], .12 * on); }
        for(const sx of [-19, 19]){ const q = at(Len + 66, sx); for(let k = 0; k < 6; k++){ const on = sst((cs - (Len - 130 + k * 18)) / 8); if(on > .02){ const zz = {x: q.x - Math.sin(q.yaw) * 4.15, z: q.z - Math.cos(q.yaw) * 4.15}; D.push({m: "ncBand" + ((k + 2) % 6), x: zz.x, y: -3 + k * 1.2, z: zz.z, yaw: q.yaw, sx: 7.6 * on, sy: .6, sz: .2}); } } }
        const top = sst((cs - (Len - 26)) / 10); if(top > .02){ const f = face(4.6); const fp = face(4.9); D.push({m: "ncPlate", x: fp.x, y: .9, z: fp.z, yaw: c.yaw, sx: 4.6 * top, sy: 4.1, sz: .1}); const fs = face(5.15); D.push({m: "ncStar", x: fs.x, y: 1.4, z: fs.z, yaw: c.yaw + Math.PI, sx: .62 * top, sy: .62 * top, sz: .3}); glow(fs.x, 3.2, fs.z, 7, [1, .9, .5], .4 * top); }
        if(cs > Len - 14) for(let i = 0; i < 60; i++){ const u = (T * .22 + hsh(i, 5)) % 1; const p = at(Len + 6 + hsh(i, 6) * 30, (hsh(i, 7) - .5) * 30); glow(p.x, -1 + u * 14, p.z, .35, [[1, .4, .7], [.4, .9, 1], [1, .85, .4]][i % 3], .9 * Math.sin(u * Math.PI), "star"); } }
    // いつも：道の わきを 後ろへ 流れる 光（速さを 感じる）
    for(let i = 0; i < 30; i++){ const s = Math.floor((cs - 6) / 5) * 5 + i * 5; if(s > Len - 4) continue; for(const sx of [-4.2, 4.2]){ const p = at(s, sx); glow(p.x, .12, p.z, .45, sx < 0 ? [1, .4, .75] : [.4, .95, 1], .65); } }
}
