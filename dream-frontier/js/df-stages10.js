// ===== バードスプラッシュ つづき「フォロワーの 海の 噴水ショー」の ステージ（2026-12-23 追加）=====
//  ゆうぐれの 水面を 丸太の ボートで 進み、頭の 上を こえる 水の アーチ → 音楽に 合わせて 踊る 噴水の 道 → ちかづくと 左右に ひらく 水の 幕（ハート・えがお・星の 絵）
//  → 虹の 噴水 → いかだの 友だち → 大きな ハートの 噴水。「すわって 観る」のでなく、水の 中を くぐって 進む ショー。ぴかっ・暗くなる 場面は つくらない。
import {WS_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const WSH = {P: null};
const W = [.72, .92, 1], PINK = [1, .62, .8], GOLD = [1, .86, .45], MINT = [.6, 1, .82], LILA = [.8, .68, 1];
const TINT = [W, PINK, GOLD, MINT, LILA];
// s メートル先・よこ lat（＋は 画面の ひだり）の いち
const at = (s, lat) => { const f = frameAt(WSH.P, clamp(s, 0, WSH.P.total - .1)), e = Math.max(0, s - (WSH.P.total - .1)); return {x: f.x + Math.sin(f.yaw) * e + Math.cos(f.yaw) * lat, z: f.z + Math.cos(f.yaw) * e - Math.sin(f.yaw) * lat, y: f.y, yaw: f.yaw}; };

export function buildWshow(K){
    const {mk, h} = K, {box, cyl, sph} = h;
    let sd = 5520917; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("wshow", {tex: "puff", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow;
    WSH.P = trackPath(WS_TR); const P = WSH.P, T = P.total;
    const O = P.at(0), ox = O[0], oz = O[2];
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 12, rings: 8}, o || {}));
    box(S, ox, -2.2, oz + T / 2, 700, 1, T + 620, "#24588c");                              // 水面
    for(let i = 0; i < 700; i++){ const x = ox + (rnd() - .5) * 180, z = oz - 40 + rnd() * (T + 260); box(S, x, -1.19, z, .5 + rnd() * 2.4, .02, .16, i % 3 ? "#4888b8" : "#8a78c0"); }
    // すいろの ふち：はすの 葉と 花・あかりの うき玉
    for(let s = 0, i = 0; s < T; s += 5, i++) for(const sd2 of [-1, 1]){ const p = at(s + (sd2 > 0 ? 2.5 : 0), sd2 * 3.6); SPH(S, p.x, -.9, p.z, .24, "#fff0c0"); SPH(GL, p.x, -.9, p.z, .5, "#302408");
        if(i % 2 === 0){ const q = at(s, sd2 * (5.2 + rnd() * 1.6)); cyl(S, q.x, -1.2, q.z, .9, .9, .08, "#3aa878", 12); if(i % 4 === 0){ for(let k = 0; k < 6; k++){ const a = k / 6 * TAU; SPH(S, q.x + Math.cos(a) * .34, -.95, q.z + Math.sin(a) * .34, .26, k % 2 ? "#ff9ac8" : "#ffc0dc", {sy: .55}); } SPH(S, q.x, -.8, q.z, .18, "#ffe070"); } } }
    // まわりの 小島（まるい 木と まど明かり）
    for(let i = 0; i < 46; i++){ const q0 = at(rnd() * (T + 60), (i % 2 ? 1 : -1) * (32 + rnd() * 70)), x = q0.x, z = q0.z, r = 4 + rnd() * 6; SPH(S, x, -2.4, z, r, "#3a7a6a", {sy: .45}); for(let k = 0; k < 3; k++){ const tx = x + (rnd() - .5) * r, tz = z + (rnd() - .5) * r, hh = 1.6 + rnd() * 3; cyl(S, tx, -1, tz, .2, .3, hh, "#6a4a3a", 6); SPH(S, tx, -1 + hh + .7, tz, 1.1 + rnd(), ["#58a878", "#c880b0", "#78b8a0"][k % 3]); }
        if(i % 3 === 0){ box(S, x, -.6, z - r * .5, 2.2, 2.0, 1.6, "#e8d8c8"); cyl(S, x, 1.4, z - r * .5, 0, 1.8, 1.4, "#d86878", 4); box(S, x, .1, z - r * .5 - .83, .6, .7, .06, "#ffd870"); } }
    ["#ff3050", "#ff8818", "#ffd800", "#18c050", "#1890ff", "#4848e0", "#a040d8", "#ff4890"].forEach((c, i) => { const m = K.h.model("wsB" + i); SPH(m.prims, 0, 0, 0, 1, c, {seg: 7, rings: 5}); });   // 虹の しずく（ひかりを かさねると 白く なるので、色の ある 玉で）
    // 友だちの いかだ
    for(let i = 0; i < 4; i++){ const M = WS_TR.marks, p = at(M.friends + 20 + i * 24, (i % 2 ? -1 : 1) * 6.4); cyl(S, p.x, -1.25, p.z, 1.8, 1.8, .35, "#b88858", 14); cyl(S, p.x, -.92, p.z, 1.5, 1.5, .06, "#f0d0a0", 14); }
    void sph;
}

export function dynWshow(g, D, R, T){
    const cam = R.camOut; if(!cam || !WSH.P) return; const M = R.A.track.marks, cs = R.S ? R.S.s : 0, total = WSH.P.total;
    const near = (s, back, ahead) => s - cs > -back && s - cs < ahead;
    const glow = (x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a});
    const star = (x, y, z, w, c, a) => D.push({s: "star", x, y, z, w, h: w, c, a});
    // 水の すじ：A から B へ 放物線（高さ hh）。しずくが 流れて 見える
    const jet = (A, B, hh, n, c, w, ph) => { const f = (T * .9 + ph) % 1; for(let j = 0; j < n; j++){ const u = (j + f) / n; glow(A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u + 4 * hh * u * (1 - u), A.z + (B.z - A.z) * u, w * (.8 + .4 * u), c, .55 * Math.min(1, u * 5, (1 - u) * 5 + .25)); } };
    const P3 = (s, lat, y) => { const p = at(s, lat); return {x: p.x, y, z: p.z}; };
    // ① 水の アーチ（左から 右へ、右から 左へ こうごに）
    for(let s = M.arches + 6, i = 0; s < M.dance - 4; s += 8, i++){ if(!near(s, 4, 75)) continue; const d = i % 2 ? 1 : -1, c = TINT[i % 5]; jet(P3(s, d * 5.6, -1), P3(s + 1.5, -d * 5.6, -1), 5.6 + (i % 3) * .5, 30, c, .55, i * .37);
        for(const q of [d, -d]) glow(at(s, q * 5.6).x, -.9, at(s, q * 5.6).z, 1.8, c, .35); }
    // ② 踊る 噴水の 道：拍に 合わせて 波の ように のびる
    { const beat = T * 112 / 60; for(let s = M.dance + 4, i = 0; s < M.curtain - 8; s += 4.6, i++){ if(!near(s, 4, 62)) continue; for(const sd of [-1, 1]){ const wave = .5 + .5 * Math.sin(beat * Math.PI / 2 - i * .7 + (sd > 0 ? 0 : 1.6)), h = 1.2 + wave * 5.2, c = TINT[(Math.floor(i / 3) + Math.floor(beat / 8)) % 5], p = at(s, sd * (4.6 + (i % 2) * 1.2));
                for(let j = 0; j < 9; j++){ const u = j / 8; glow(p.x, -1 + u * h, p.z, .85 + .45 * (1 - u), c, .62); } for(let k = 0; k < 4; k++){ const a = k / 4 * TAU + T, u = (T * 1.3 + k * .25) % 1; glow(p.x + Math.cos(a) * u * 1.1, -1 + h - u * u * 2.2, p.z + Math.sin(a) * u * 1.1, .4, W, .5 * (1 - u)); } } } }
    // ③ ひらく 水の 幕：ちかづくと まんなかから 左右に わかれて 通れる。ハート・えがお・星の 絵
    for(let n = 0; n < 3; n++){ const s = M.curtain + 26 + n * 34; if(!near(s, 3, 85)) continue; const open = sst((cs - (s - 24)) / 15) * 5.2;
        for(let i = -13; i <= 13; i++){ if(i === 0) continue; const lat = i * .5, side = lat > 0 ? 1 : -1; for(let j = 0; j < 11; j++){ const u = (j + (T * 1.6 + i * .31) % 1) / 11, p = at(s, lat + side * open); glow(p.x, 8 - u * 9, p.z, .6, n === 1 ? MINT : n === 2 ? LILA : W, .2); } }
        const dot = (lx, ly, c, w) => { const side = lx >= 0 ? 1 : -1, p = at(s - .3, lx + side * open); star(p.x, 3.4 + ly + Math.sin(T * 2 + lx) * .05, p.z, w || .62, c, .95); };
        if(n === 0){ for(let k = 0; k < 44; k++){ const a = k / 44 * TAU, sn = Math.sin(a); dot(2.9 * sn * sn * sn, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .18, PINK); } }
        else if(n === 1){ for(let k = 0; k < 40; k++){ const a = k / 40 * TAU; dot(Math.cos(a) * 2.8, Math.sin(a) * 2.8, GOLD); } for(const x of [-.95, .95]) for(const y of [.7, 1.05]) dot(x, y, GOLD, .8); for(let k = 0; k <= 12; k++){ const a = Math.PI * (1.18 + k / 12 * .64); dot(Math.cos(a) * 1.8, .4 + Math.sin(a) * 1.8, GOLD); } }
        else { const V = []; for(let k = 0; k < 10; k++){ const a = Math.PI / 2 + k / 10 * TAU, r = k % 2 ? 1.3 : 3.1; V.push([Math.cos(a) * r, Math.sin(a) * r]); } for(let k = 0; k < 10; k++){ const A = V[k], B = V[(k + 1) % 10]; for(let j = 0; j < 5; j++) dot(A[0] + (B[0] - A[0]) * j / 5, A[1] + (B[1] - A[1]) * j / 5, [1, .95, .7]); } } }
    // ④ 虹の 噴水：左右から ふきあがる 水が 大きな 虹に なる
    { for(let s = M.rings + 12, i = 0; s < M.friends - 6; s += 18, i++){ if(!near(s, 3, 95)) continue; const grow = sst((cs - (s - 70)) / 40); for(let c = 0; c < 7; c++){ const r = 6.2 + c * .5; for(let k = 0; k <= 34; k++){ const a = k / 34 * Math.PI; if(k / 34 > grow / 2 && 1 - k / 34 > grow / 2) continue; const p = at(s, Math.cos(a) * r); D.push({m: "wsB" + c, x: p.x, y: -1 + Math.sin(a) * r, z: p.z, sx: .23, sy: .23, sz: .23}); if(k % 6 === c % 6) star(p.x, -1 + Math.sin(a) * r, p.z - .3, .9, W, .35 + .25 * Math.sin(T * 3 + k)); } }
            for(const sd of [-1, 1]) for(let k = 0; k < 14; k++){ const a = k / 14 * TAU + T * 1.4 * sd, u = k / 14, p = at(s + 6, sd * 7 + Math.cos(a) * 1.2); glow(p.x, -1 + u * 6.5, p.z + Math.sin(a) * 1.2, .5, W, .45 * (1 - u * .6)); } } }
    // ⑤ いかだの 友だちが 手を ふる（本編の なかまたち）
    ["sp_mana", "sp_mei", "sp_piyo", "sp_pri"].forEach((m, i) => { const s = M.friends + 20 + i * 24; if(!near(s, 6, 90)) return; const p = at(s, (i % 2 ? -1 : 1) * 6.4), y = -.9 + Math.abs(Math.sin(T * 3 + i)) * .18;
        D.push({m, x: p.x, y, z: p.z, yaw: Math.atan2(cam.eye[0] - p.x, cam.eye[2] - p.z), sx: 1.3, sy: 1.3, sz: 1.3});
        for(let k = 0; k < 3; k++){ const u = (T * .4 + k / 3 + i * .2) % 1; D.push({m: k % 2 ? "sp_heartG" : "sp_heartP", x: p.x + Math.sin(u * 5 + k) * .6, y: 1.6 + u * 3.2, z: p.z, yaw: T + k, sx: .4 * (1 - u), sy: .4 * (1 - u), sz: .4 * (1 - u)}); }
        jet(P3(s - 3, (i % 2 ? -1 : 1) * 8.5, -1), P3(s + 3, (i % 2 ? -1 : 1) * 8.5, -1), 3.4, 16, TINT[i + 1], .5, i * .3); });
    // ⑥ おおきな ハートの 噴水（終点）
    { const s = total + 17; if(near(s, 0, 130)){ const rise = sst((cs - M.heart) / 55);
        for(let k = 0; k < 90; k++){ const a = k / 90 * TAU, sn = Math.sin(a), lx = 7.2 * sn * sn * sn, ly = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .42, p = at(s, lx), y = 7 + ly; const yy = -1 + (y + 1) * rise; glow(p.x, yy, p.z, 1.5, PINK, .35); D.push({m: "wsB7", x: p.x, y: yy, z: p.z, sx: .3, sy: .3, sz: .3}); if(k % 6 === 0) star(p.x, yy, p.z - .2, 1 + .25 * Math.sin(T * 3 + k), [1, .9, .95], .8); }
        for(let i = -6; i <= 6; i++){ const p = at(s - 2, i * 1.7), h = (2 + 2.6 * (.5 + .5 * Math.sin(T * 2.6 - Math.abs(i) * .8))) * rise; for(let j = 0; j < 8; j++) glow(p.x, -1 + j / 7 * h, p.z, .7, TINT[Math.abs(i) % 5], .45); }
        if(rise > .6) for(let k = 0; k < 16; k++){ const u = (T * .16 + k / 16) % 1, p = at(s - 4, Math.sin(k * 2.4) * 8); D.push({m: k % 2 ? "sp_heartG" : "sp_heartP", x: p.x, y: -.5 + u * 11, z: p.z, yaw: T + k, sx: .5 * (1 - u * .5), sy: .5 * (1 - u * .5), sz: .5}); } } }
    // ゆうぐれの 空：一番星と うかぶ ランタン
    for(let i = 0; i < 60; i++){ const az = i * 2.399, el = .12 + ((i * 37) % 100) / 100 * .9, d = 380; star(cam.eye[0] + Math.cos(el) * Math.sin(az) * d, cam.eye[1] + Math.sin(el) * d, cam.eye[2] + Math.cos(el) * Math.cos(az) * d, 3 + (i % 3), [1, .94, .85], .5 + .3 * Math.sin(T * .7 + i)); }
    // ボートの へさきの しぶき
    for(const sd of [-1, 1]) for(let k = 0; k < 6; k++){ const u = (T * 1.8 + k / 6) % 1, p = at(cs + 2.6 - u * 1.8, sd * (.8 + u * .9)); if((R.S ? R.S.u : 0) > .6) glow(p.x, -.75 + Math.sin(u * Math.PI) * .5, p.z, .3, W, .45 * (1 - u)); }
}
