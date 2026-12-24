// ===== やりすぎアドベンチャー つづき「さかさまの 一日」の ステージ（2026-12-23 追加）=====
//  見てきた 一日が 逆に まきもどる：ちらばった 物が 近づくと 元の 形に もどっていく（紙ふぶき→クラッカー、ケーキの かけら→まるい ケーキ、
//  雨が 空へ のぼる、紙が 机に もどる、水が じゃぐちへ もどる…）。おしまいは もう一度「おめでとう」。
import {RW_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const RW = {P: null};
const at = (s, lat) => { const L = RW.P.total - .1, c = clamp(s, 0, L), f = frameAt(RW.P, c), e = s - c; return {x: f.x + Math.sin(f.yaw) * e + Math.cos(f.yaw) * lat, z: f.z + Math.cos(f.yaw) * e - Math.sin(f.yaw) * lat, yaw: f.yaw}; };
const COL = ["#ff6a8a", "#6ab8ff", "#ffd24a", "#6ae0b8", "#c89aff", "#ff9a4a"];
// はじまりの 道の 贈りもの箱：[道の 位置, よこの ずれ(m), 大きさ(m)]。道（はば ±2.6m）から はなして 置く
const GIFTS = [[16, -7.4, 2.2], [28, 7.6, 1.8], [42, -8.2, 1.7], [54, 7.2, 2.4], [96, -7.6, 2.0], [106, 8.0, 2.2]];
// 各場面の 中心（マークからの 距離）
const scenes = () => { const M = RW_TR.marks; return {party: M.party + 34, storm: M.storm + 34, bath: M.bath + 34, dash: M.dash + 32, cake: M.cake + 34, riddle: M.riddle + 6, office: M.office + 34, gale: M.gale + 34, meal: M.meal + 32, bed: M.bed + 36, end: M.end + 58}; };

export function buildRewind(K){
    const {mk, h} = K, {model, box, cyl, sph, pln} = h;
    let sd = 7700113; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("rewind", {tex: "puff", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow;
    RW.P = trackPath(RW_TR); const T = RW.P.total, Z = scenes();
    const O = RW.P.at(0), ox = O[0], oz = O[2];
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 14, rings: 10}, o || {}));
    COL.forEach((c, i) => { box(model("rwBit" + i).prims, 0, 0, 0, .34, .34, .34, c); box(model("rwConf" + i).prims, 0, 0, 0, .3, .05, .22, c); SPH(model("rwOrb" + i).prims, 0, 0, 0, .3, c); });
    box(model("rwPaper").prims, 0, 0, 0, .7, .03, .9, "#ffffff");
    { const Q = model("rwLid").prims; box(Q, 0, 0, 0, 1.14, .24, 1.14, "#ffd8a0"); box(Q, 0, .24, 0, .2, .03, 1.16, "#e8506a"); box(Q, 0, .24, 0, 1.16, .03, .2, "#e8506a"); for(const x of [-.17, .17]) SPH(Q, x, .36, 0, .15, "#e8506a", {sy: .6}); }
    box(model("rwString").prims, 0, 0, 0, .035, 1, .035, "#fff4e0");
    box(model("rwDrop").prims, 0, 0, 0, .09, .5, .09, "#8ad8ff");
    SPH(model("rwLeaf").prims, 0, 0, 0, .26, "#e8a03a", {sy: .2, sz: 1.5});
    { const Q = model("rwHat").prims; cyl(Q, 0, 0, 0, .55, .55, .08, "#4a3a6a", 14); cyl(Q, 0, .06, 0, .28, .32, .42, "#4a3a6a", 14); cyl(Q, 0, .08, 0, .33, .33, .1, "#ffd24a", 14); }
    { const Q = model("rwClock").prims; SPH(Q, 0, 0, 0, 2.2, "#ffd24a", {sz: .14, seg: 30}); SPH(Q, 0, 0, .1, 1.95, "#fff8e8", {sz: .12, seg: 30}); for(let k = 0; k < 12; k++){ const a = k / 12 * TAU; box(Q, Math.sin(a) * 1.6, Math.cos(a) * 1.6 - .1, .36, k % 3 ? .08 : .16, .2, .04, "#3a3058"); } SPH(Q, 0, 0, .44, .16, "#3a3058"); }
    box(model("rwHandL").prims, 0, 0, 0, .1, 1.6, .06, "#3a3058"); box(model("rwHandS").prims, 0, 0, 0, .18, 1.05, .06, "#e8506a");
    { const Q = model("rwFlame").prims; SPH(Q, 0, .2, 0, .14, "#ffb030", {sy: 1.7}); SPH(Q, 0, .16, 0, .08, "#fff2a0", {sy: 1.6}); }
    // ---- 大地：夕ぐれ色の ひろい 床と、フィルムの 道 ----
    box(S, ox, -3.2, oz + T / 2, 900, 1, T + 700, "#3a2c5a");
    for(let s = 0, i = 0; s < T; s += 2.6, i++){ const p = at(s, 0); box(S, p.x, -.75, p.z, 5.2, .2, 2.55, "#1c1630", p.yaw); for(const k of [-2.25, 2.25]){ const q = at(s, k); box(S, q.x, -.55, q.z, .34, .04, .9, "#fff4e0", q.yaw); } if(i % 8 === 0){ const q = at(s, 0); box(S, q.x, -.55, q.z, 3.6, .03, .12, "#ffd24a", q.yaw); } }
    // 場面の あいだの フィルムの 門（ひとコマ ひとコマを くぐる）
    for(const k of ["storm", "bath", "dash", "cake", "office", "gale", "meal", "bed", "end"]){ const s = Z[k] - 34 - (k === "end" ? 10 : 0), p = at(s, 0);
        for(const sx of [-5.4, 5.4]){ const q = at(s, sx); box(S, q.x, -3, q.z, .9, 10.4, .3, "#1c1630", p.yaw); for(let y = -.4; y < 7; y += .9){ const r = at(s - .18, sx); box(S, r.x, y, r.z, .4, .4, .05, "#fff4e0", p.yaw); } }
        box(S, p.x, 7.2, p.z, 11.7, 1.0, .3, "#1c1630", p.yaw); for(let x = -5; x <= 5; x += 1){ const r = at(s - .18, x); box(S, r.x, 7.5, r.z, .4, .4, .05, "#fff4e0", p.yaw); }
        for(const sx of [-4.8, 4.8]){ const r = at(s, sx); sph(GL, r.x, 6.9, r.z, .22, "#ffd24a", 1, 6); } }
    // 遠くに ならぶ 思い出の 写真（大きな 額）と 星
    for(let i = 0; i < 40; i++){ const s = i * (T + 120) / 40 - 30, side = i % 2 ? 1 : -1, p = at(s, side * (30 + rnd() * 22)), y = 1 + rnd() * 10, w = 6 + rnd() * 4, face = p.yaw - side * .9;
        box(S, p.x, y - .4, p.z, w + .8, w * .7 + .8, .3, "#ffd8a0", face); const c = COL[i % 6]; const q = {x: p.x - Math.sin(face) * .25, z: p.z - Math.cos(face) * .25}; box(S, q.x, y, q.z, w, w * .7, .1, c, face); }
    for(let i = 0; i < 240; i++){ const p = at(rnd() * (T + 100) - 20, (rnd() < .5 ? -1 : 1) * (8 + rnd() * 70)); sph(GL, p.x, 8 + rnd() * 30, p.z, .07 + rnd() * .1, i % 3 ? "#fff2c0" : "#c8d8ff", 1, 4); }
    const side = (s, lat) => at(s, lat);
    // ⓪ はじまりの 道（道ばたが さびしかったので 2026-12-25 に 追加）：旗かざりと、贈りもの箱（ふたと 風船は dynRewind で もどってくる）
    { const POLE = [8, 20, 32, 44, 56, 68, 92, 104];   // 80 は ケーキ台と かさなるので あける
        for(const sx of [-5.6, 5.6]){ for(const s of POLE){ const p = at(s, sx); cyl(S, p.x, -2.2, p.z, .08, .11, 5.4, "#e8d8ff", 6); sph(S, p.x, 3.3, p.z, .17, "#ffd24a", 1, 6); }
            for(let j = 0; j + 1 < POLE.length; j++){ const a = POLE[j], b = POLE[j + 1], m = at((a + b) / 2, sx); box(S, m.x, 3.0, m.z, .05, .05, b - a, "#fff4e0", m.yaw);
                for(let q = 1; q < 6; q++){ const f = at(a + (b - a) * q / 6, sx); cyl(S, f.x, 2.46, f.z, .34, 0, .56, COL[(j + q) % 6], 4); } } }
        GIFTS.forEach(([s, lat, w], i) => { const p = at(s, lat), c = COL[(i + 1) % 6], h2 = w * .9;
            box(S, p.x, -2.2, p.z, w, h2, w, c, p.yaw); box(S, p.x, -2.2, p.z, w * .18, h2 + .02, w + .04, "#fff4e0", p.yaw); box(S, p.x, -2.2, p.z, w + .04, h2 + .02, w * .18, "#fff4e0", p.yaw); }); }
    // ① 誕生会：ろうそくの ケーキ台と クラッカー
    { const s = Z.party; const p = side(s, -7); cyl(S, p.x, -2.7, p.z, 2.6, 3.0, 2.4, "#fff4cc", 20); cyl(S, p.x, -.3, p.z, 2.65, 2.65, .3, "#ff9ac4", 20); for(let k = 0; k < 7; k++){ const a = k / 7 * TAU; cyl(S, p.x + Math.cos(a) * 1.7, 0, p.z + Math.sin(a) * 1.7, .11, .11, .9, COL[k % 6], 6); }
        const q = side(s, 7); for(const [dz, c] of [[-1.6, "#6ab8ff"], [1.6, "#ff6a8a"]]) cyl(S, q.x, -2.7, q.z + dz, 1.0, .15, 3.0, c, 14); }
    // ② 雨の 雲と 傘
    { const s = Z.storm; for(const sx of [-8, 8]){ const p = side(s, sx); for(const [dx, dy, r] of [[0, 0, 2.6], [2.0, -.3, 1.8], [-2.0, -.3, 1.9]]) SPH(S, p.x + dx, 9.6 + dy, p.z, r, "#5a5a88", {sy: .65}); cyl(S, p.x, -2.7, p.z, .12, .12, 3.6, "#e8e8f0", 8); SPH(S, p.x, 1.1, p.z, 2.0, sx < 0 ? "#ff6a8a" : "#ffd24a", {sy: .42}); } }
    // ③ おふろ と じゃぐち
    { const s = Z.bath; for(const sx of [-8, 8]){ const p = side(s, sx); box(S, p.x, -2.7, p.z, 5.0, 2.0, 7.0, "#ffffff", p.yaw); box(S, p.x, -.75, p.z, 4.4, .12, 6.4, "#7ad8ff", p.yaw); const out = sx < 0 ? -1 : 1, q = side(s, sx + out * 2.6); cyl(S, q.x, -.7, q.z, .22, .22, 4.6, "#c8ccd8", 10); const r = side(s, sx + out * 1.6); box(S, r.x, 3.7, r.z, 2.2, .34, .34, "#c8ccd8", r.yaw); } }
    // ④ ろうかの 大きな ロール紙
    { const s = Z.dash; for(const [ds, sx] of [[-12, -7], [2, 7], [16, -7]]){ const p = side(s + ds, sx); cyl(S, p.x, -2.7, p.z, .5, .7, 2.6, "#c8ccd8", 10); cyl(S, p.x, -.1, p.z, 1.5, 1.5, 2.0, "#ffffff", 22); cyl(S, p.x, 1.9, p.z, .55, .55, .12, "#c8a878", 16); cyl(S, p.x, 2.02, p.z, .3, .3, .03, "#5a4430", 14); } }
    // ⑤ チーズケーキの 台
    { const s = Z.cake; for(const sx of [-8, 8]){ const p = side(s, sx); cyl(S, p.x, -2.7, p.z, 3.4, 3.8, 2.0, "#e8f4ff", 22); cyl(S, p.x, -.7, p.z, 3.6, 3.6, .2, "#ffffff", 22); } }
    // ⑥ 10この なぞなぞの 門（くぐると 光が 消えていく＝逆の 順）
    for(let i = 0; i < 10; i++){ const s = Z.riddle + i * 7, p = at(s, 0); for(const sx of [-4.4, 4.4]){ const q = at(s, sx); box(S, q.x, -3, q.z, .5, 9, .5, "#2a2f58", p.yaw); } box(S, p.x, 6.0, p.z, 9.4, .55, .6, "#2a2f58", p.yaw); }
    // ⑦ オフィスの 机
    { const s = Z.office; for(const [ds, sx] of [[-14, -7], [-4, 7], [8, -7], [18, 7]]){ const p = side(s + ds, sx); box(S, p.x, -.9, p.z, 2.6, .2, 3.0, "#b8c4e0", p.yaw); box(S, p.x, -2.7, p.z, .5, 1.8, .5, "#7a86a8", p.yaw); const q = side(s + ds, sx + (sx < 0 ? -.8 : .8)); box(S, q.x, -.7, q.z, .2, 1.3, 1.9, "#2a2f48", q.yaw); } }
    // ⑧ 冬の 並木（葉が 枝へ もどる）
    { const s = Z.gale; for(let k = 0; k < 6; k++){ const p = side(s - 25 + k * 10, (k % 2 ? 1 : -1) * 7.2); cyl(S, p.x, -2.7, p.z, .2, .4, 5.4, "#6a5a4a", 8); for(const [dx, dy] of [[-1.1, 2.6], [1.1, 3.1], [0, 4.2]]) box(S, p.x + dx * .5, dy - 1, p.z, .12, 1.6, .12, "#6a5a4a", 0, 0, -dx * .5); } }
    // ⑨ 朝ごはんの 大皿
    { const s = Z.meal; for(const [ds, sx] of [[-12, -7.4], [-2, 7.4], [8, -7.4], [18, 7.4]]){ const p = side(s + ds, sx); cyl(S, p.x, -2.7, p.z, .4, .7, 1.8, "#8a5a2a", 10); cyl(S, p.x, -.9, p.z, 2.3, 1.9, .25, "#ffffff", 22); } }
    // ⑩ 朝の 部屋：ベッドと 体温計
    { const s = Z.bed; const w = side(s, -9); box(S, w.x, -3, w.z, .5, 3.0, 9, "#7a5ac8", w.yaw); }
    // ⑪ もう一度 おめでとう：舞台と 大きな ケーキ
    { const s = Z.end; const p = at(s + 34, 0); box(S, p.x, -3, p.z, 26, 1.6, 12, "#fff0b0", p.yaw);
        const c = at(s + 37, 0); cyl(S, c.x, -1.4, c.z, 4.6, 5.0, 2.6, "#ffe9b0", 26); cyl(S, c.x, 1.2, c.z, 3.3, 3.5, 2.2, "#ffd0e0", 24); cyl(S, c.x, 3.4, c.z, 2.0, 2.2, 1.8, "#fff4cc", 22); for(let k = 0; k < 8; k++){ const a = k / 8 * TAU; cyl(S, c.x + Math.cos(a) * 1.4, 5.2, c.z + Math.sin(a) * 1.4, .12, .12, .8, COL[k % 6], 6); }
        for(const sx of [-12, -8, 8, 12]){ const q = at(s + 36, sx); cyl(S, q.x, -1.4, q.z, .16, .16, 8, "#8a5a2a", 8); box(S, q.x, 5.2, q.z, 2.2, 1.4, .15, COL[(sx + 12) % 6 | 0], q.yaw); } }
    void pln;
}

export function dynRewind(g, D, R, T){
    const cam = R.camOut; if(!cam || !RW.P) return; const cs = R.S ? R.S.s : 0, Z = scenes();
    const glow = (x, y, z, w, c, a, k) => D.push({s: k || "glow", x, y, z, w, h: w, c, a});
    const near = (s, b, f) => cs > s - (b || 120) && cs < s + (f || 40);
    const put = (m, s, lat, y, o) => { const p = at(s, lat); D.push(Object.assign({m, x: p.x, y, z: p.z, yaw: p.yaw}, o || {})); };
    // 戻りぐあい：0＝ちらばっている → 1＝元どおり。汽車が 近づくと まきもどる
    const back = (s, d) => sst((cs - (s - 42) - (d || 0)) / 34);
    const hsh = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    // ちらばった 場所（線路から 4m より 外）から 目的の 場所へ、弧を えがいて もどる
    const rew = (m, s, lat, y, k, i, sc, o) => { const u = 1 - k, side = lat < 0 ? -1 : 1, ds = (hsh(i, 1) - .5) * 22 * u, dl = side * hsh(i, 2) * 9 * u, dy = (hsh(i, 3) * 6 - 1) * u + Math.sin(u * Math.PI) * 2.2;
        put(m, s + ds, lat + dl, y + dy + Math.sin(T * 1.4 + i) * .12 * u, Object.assign({rx: u * (hsh(i, 4) * 9 - 4.5), rz: u * (hsh(i, 5) * 9 - 4.5), sx: sc, sy: sc, sz: sc}, o || {})); };
    // 時計：道の わきで 針が 逆に まわる
    for(let i = 0; i < 9; i++){ const s = RW_TR.marks.party + 8 + i * 82; if(!near(s, 130, 10)) continue; const side = i % 2 ? 1 : -1, p = at(s, side * 11.5), yaw = p.yaw + Math.PI - side * .5, y = 6.4 + Math.sin(T * .8 + i) * .4, fx = Math.sin(yaw), fz = Math.cos(yaw);
        D.push({m: "rwClock", x: p.x, y, z: p.z, yaw});
        for(const [m, spd, d] of [["rwHandL", 3.2, .52], ["rwHandS", .5, .58]]){ const a = T * spd + i; D.push({m, x: p.x + fx * d, y, z: p.z + fz * d, yaw, rz: a}); } }
    // ⓪ 贈りもの箱の ふたが もどり、風船の 束が 帰ってくる。紙ふぶきは 空へ
    if(cs < 150){
        GIFTS.forEach(([s, lat, w], i) => { if(!near(s)) return; const k = back(s), top = -2.2 + w * .9;
            rew("rwLid", s, lat, top, k, i + 300, w, {yaw: at(s, lat).yaw + (1 - k) * 2.6});
            for(let j = 0; j < 4; j++){ const a = j / 4 * TAU + i, dx = Math.cos(a) * .7, ds = Math.sin(a) * .7, y = top + 2.0 + (j % 2) * .6; rew("rwOrb" + ((i + j) % 6), s + ds, lat + dx, y, k, i * 7 + j + 310, 2.1, {rx: 0, rz: 0, sy: 2.6});
                if(k > .92) put("rwString", s + ds, lat + dx, top + .3, {sy: y - top - .9}); } });
        for(let i = 0; i < 56; i++){ const u = (T * .17 + hsh(i, 21)) % 1; put("rwConf" + (i % 6), 8 + hsh(i, 22) * 104, (i % 2 ? 1 : -1) * (3.4 + hsh(i, 23) * 6), -2.2 + u * 9.5, {rx: -(T * 3 + i), rz: -(T * 2 + i), sx: .8, sy: .8, sz: .8}); } }
    // ① 紙ふぶきが クラッカーへ、ろうそくに 火が もどる
    { const s = Z.party; if(near(s)){ const k = back(s);
        for(let i = 0; i < 90; i++){ const sx = i % 2 ? 7 : -7, a = i * 2.39, r = (1 - k) * 1 + .12, lat = sx + (sx > 0 ? (i % 4 < 2 ? 0 : 0) : Math.cos(a) * 1.7 * k), y = sx > 0 ? .4 + (i % 5) * .08 : .2 + (i % 7) * .12;
            rew("rwConf" + (i % 6), s + (sx > 0 ? (i % 4 < 2 ? -1.6 : 1.6) : Math.sin(a) * 1.7), lat + Math.cos(a) * r * .5 * (sx > 0 ? 1 : 0), y, k, i, 1); }
        const lit = sst((k - .55) / .4); if(lit > 0) for(let j = 0; j < 7; j++){ const a = j / 7 * TAU, p = at(s, -7); D.push({m: "rwFlame", x: p.x + Math.cos(a) * 1.7, y: .9, z: p.z + Math.sin(a) * 1.7, yaw: 0, sx: lit, sy: lit, sz: lit}); glow(p.x + Math.cos(a) * 1.7, 1.15, p.z + Math.sin(a) * 1.7, .9, [1, .7, .3], .6 * lit); } } }
    // ② 雨が 地面から 空の 雲へ のぼる。いなずまは 下から 上へ
    { const s = Z.storm; if(near(s)){ for(let i = 0; i < 110; i++){ const sx = i % 2 ? 1 : -1, u = (T * .55 + hsh(i, 1)) % 1; put("rwDrop", s + (hsh(i, 2) - .5) * 26, sx * (4.8 + hsh(i, 3) * 7.5), -2.6 + u * 11.4, {sy: .6 + u}); }
        const c = (T % 3.4) / 3.4; if(c < .3){ const side = Math.floor(T / 3.4) % 2 ? 1 : -1, n = Math.floor(c / .3 * 14) + 1; for(let q = 0; q < n; q++){ const p = at(s + Math.sin(q * 5.1) * 1.1, side * 8 + Math.sin(q * 2.7) * .9); glow(p.x, -2 + q * .8, p.z, 1.4, [1, .95, .55], .75, "star"); } } } }
    // ③ こぼれた お湯の しずくが じゃぐちへ、泡は 小さくなって もどる
    { const s = Z.bath; if(near(s)){ for(const sx of [-8, 8]){ const out = sx < 0 ? -1 : 1; for(let i = 0; i < 26; i++){ const u = (T * .5 + i / 26) % 1; put("rwDrop", s + (hsh(i, 2) - .5) * .4, sx + out * .6 * u, -.6 + u * 4.1, {sx: 1.6, sy: .7, sz: 1.6}); }
            for(let i = 0; i < 14; i++){ const u = 1 - (T * .22 + hsh(i, 6)) % 1, p = at(s + (hsh(i, 7) - .5) * 6, sx + (hsh(i, 8) - .5) * 3.6); glow(p.x, -.4 + u * 3.4, p.z, .25 + u * 1.1, [.9, .96, 1], .45 * (1 - u * .6)); } } } }
    // ④ 白い 紙が ロールへ 巻きもどる
    { const s = Z.dash; if(near(s)) [[-12, -7], [2, 7], [16, -7]].forEach(([ds, sx], j) => { const k = back(s + ds), len = (1 - k) * 16 + .6, out = sx < 0 ? 1 : -1; for(let q = 0; q < len; q += .8){ const p = at(s + ds - q, sx + out * .1); D.push({m: "rwPaper", x: p.x, y: q < 1.6 ? 1.4 - q * 1.7 : -1.5 + Math.sin(q * 2 + T * 5) * .08, z: p.z, yaw: p.yaw, sx: 1.5, sy: 1, sz: 1}); } if(k < .98){ const p = at(s + ds - len, sx); glow(p.x, -1.3, p.z, 1.2, [1, 1, 1], .4); } }); }
    // ⑤ 飛びちった ケーキの かけらが まるい チーズケーキに もどる
    { const s = Z.cake; if(near(s)){ const k = back(s); for(const sx of [-8, 8]){ for(let i = 0; i < 8; i++){ const a = i / 8 * TAU + T * .25 * k, i2 = i + (sx > 0 ? 20 : 0); rew("yr_slice", s + Math.sin(a) * 1.7, sx + Math.cos(a) * 1.7, -.5, k, i2, .9, {yaw: a}); }
            if(k > .9) for(let q = 0; q < 6; q++){ const p = at(s + Math.sin(q + T) * 2.2, sx + Math.cos(q + T) * 2.2); glow(p.x, 1.6 + Math.sin(T * 2 + q) * .4, p.z, .8, [1, .9, .5], .8, "star"); } } } }
    // ⑥ なぞなぞの 光が 10 → 1 の 順で 消えていく
    { if(near(Z.riddle + 35, 140, 70)) for(let i = 0; i < 10; i++){ const s = Z.riddle + i * 7, on = 1 - sst((cs - (s - 24)) / 14), c = COL[i % 6]; for(let q = 0; q <= 8; q++){ put("rwOrb" + (i % 6), s - .1, -4 + q, 5.75, {sx: .35 + on * .45, sy: .35 + on * .45, sz: .35 + on * .45}); if(on > .05){ const p = at(s - .4, -4 + q); glow(p.x, 5.9, p.z, 1.0, [1, .95, .8], .28 * on); } }
            for(const sx of [-4.4, 4.4]) for(let q = 0; q < 6; q++) if(on > (q + 1) / 8) put("rwOrb" + (i % 6), s - .35, sx * .93, .2 + q * .95, {sx: .5, sy: .5, sz: .5}); void c; } }
    // ⑦ 舞いちった 書類が 机の 上へ 重なって もどる
    { const s = Z.office; if(near(s)) [[-14, -7], [-4, 7], [8, -7], [18, 7]].forEach(([ds, sx], j) => { const k = back(s + ds); for(let i = 0; i < 24; i++) rew("rwPaper", s + ds + (hsh(i, 9) - .5) * .12, sx + (hsh(i, 8) - .5) * .12, -.68 + i * .045, sst(k * 1.6 - (i / 24) * .6), j * 30 + i, 1); }); }
    // ⑧ 葉っぱが 枝へ、ぼうしが 子どもの 頭へ もどる
    { const s = Z.gale; if(near(s)){ for(let t = 0; t < 6; t++){ const ds = -25 + t * 10, lat = (t % 2 ? 1 : -1) * 7.2, k = back(s + ds); for(let i = 0; i < 18; i++){ const a = i * 2.39; rew("rwLeaf", s + ds + Math.sin(a) * .9, lat + Math.cos(a) * 1.1 * (i % 3 + 1) / 3, 2.6 + (i % 6) * .38, k, t * 40 + i, .75); } }
        const k = back(s + 4); for(const [sx, i] of [[-5.6, 1], [5.6, 2]]){ put("yr_boy", s + 4, sx, -2.7, {sx: 2.0, sy: 2.0, sz: 2.0, yaw: at(s + 4, sx).yaw + Math.PI}); rew("rwHat", s + 4, sx, -2.7 + 3.05, k, i + 70, 1.5); }
        for(let i = 0; i < 60; i++){ const u = (T * .16 + hsh(i, 1)) % 1, p = at(s + (hsh(i, 2) - .5) * 50, (i % 2 ? 1 : -1) * (4.4 + hsh(i, 3) * 9)); glow(p.x, -2.6 + u * 10, p.z, .28, [1, 1, 1], .85); } } }
    // ⑨ ごはんが 空から お皿へ もどる
    { const s = Z.meal; if(near(s)) [["yr_toast", -12, -7.4], ["yr_egg", -2, 7.4], ["yr_milk", 8, -7.4], ["yr_apple", 18, 7.4]].forEach(([m, ds, sx], i) => { const k = back(s + ds); rew(m, s + ds, sx, -.66, k, i + 90, 1.35, {yaw: at(s + ds, sx).yaw + (sx < 0 ? 2.3 : -2.3)});
            for(let j = 0; j < 8; j++) rew("rwBit" + (j % 6), s + ds + Math.cos(j) * 1.6, sx + Math.sin(j) * 1.6, -.55, k, i * 9 + j + 200, .6); }); }
    // ⑩ 熱が 下がる：体温計の 目もりが 下がり、月は 沈んで 朝の 前へ
    { const s = Z.bed; if(near(s, 130, 50)){ const k = sst((cs - (s - 70)) / 80), p = at(s + 6, 9), yaw = p.yaw + Math.PI - .35;
        D.push({m: "yr_therm", x: p.x, y: -3, z: p.z, yaw, sx: .7, sy: .7, sz: .7}); D.push({m: "yr_merc", x: p.x + Math.sin(yaw) * .12, y: -2.0, z: p.z + Math.cos(yaw) * .12, yaw, sx: .7, sy: (15 - 11 * k) * .7, sz: .7});
        const b = at(s, -9); D.push({m: "yr_bed", x: b.x, y: -2.7, z: b.z, yaw: b.yaw + Math.PI / 2, sx: 1.4, sy: 1.4, sz: 1.4}); put("yr_boy", s, -7.6, .1, {sx: 1.2, sy: 1.2, sz: 1.2, rx: -(1 - k) * 1.4, yaw: at(s, -7.6).yaw + 1.6});
        const m = at(s + 40, -16); D.push({m: "rwOrb2", x: m.x, y: 15 - k * 13, z: m.z, yaw: 0, sx: 7, sy: 7, sz: 7}); glow(m.x, 15 - k * 13, m.z, 9, [1, .9, .6], .28);
        for(let i = 0; i < 12; i++){ const u = 1 - (T * .3 + i / 12) % 1, q = at(s + Math.sin(i * 2.4) * 3, -8 + Math.cos(i * 2.4) * 2); glow(q.x, -.5 + u * 5, q.z, .8, [1, .45, .25], (1 - k) * .55 * (1 - u)); } } }
    // ⑪ もう一度 おめでとう
    { const s = Z.end; if(near(s, 190, 60)){ const k = sst((cs - (s - 80)) / 50), c = at(s + 37, 0);
        [["yr_mom", -6.5], ["yr_dad", 6.5], ["yr_girl", -9], ["yr_guy", 9], ["yr_boy", -3.6], ["yr_staff", 3.6], ["yr_obake", 0]].forEach(([m, lat], i) => { const sOff = m === "yr_obake" ? s + 37 : s + 30, yy = m === "yr_obake" ? 7.2 : -1.4, p = at(sOff, lat); D.push({m, x: p.x, y: yy + Math.abs(Math.sin(T * 3.6 + i)) * .35, z: p.z, yaw: p.yaw + Math.PI + Math.sin(T * 3 + i) * .4, sx: 1.8, sy: 1.8, sz: 1.8}); });
        for(let j = 0; j < 8; j++){ const a = j / 8 * TAU; D.push({m: "rwFlame", x: c.x + Math.cos(a) * 1.4, y: 6.0, z: c.z + Math.sin(a) * 1.4, yaw: 0, sx: 1.4, sy: 1.4, sz: 1.4}); glow(c.x + Math.cos(a) * 1.4, 6.3, c.z + Math.sin(a) * 1.4, 1.0, [1, .7, .3], .5); }
        if(k > .05) for(let b = 0; b < 5; b++){ const u = ((T + b * .8) % 3.4) / 3.4, r = sst(u) * 7, p = at(s + 50, (b - 2) * 9), col = [[1, .4, .6], [.4, .8, 1], [1, .85, .3], [.6, 1, .6], [.8, .6, 1]][b]; for(let i = 0; i < 16; i++){ const a = i / 16 * TAU; glow(p.x + Math.cos(a) * r, 11 + b % 2 * 3 + Math.sin(a) * r - u * u * 3, p.z, 1.0 * (1 - u * .5), col, k * (1 - u * .8), "star"); } }
        for(let i = 0; i < 70; i++){ const u = (T * .2 + hsh(i, 1)) % 1; put("rwConf" + (i % 6), s + 24 + (hsh(i, 2) - .5) * 26, (i % 2 ? 1 : -1) * (3.8 + hsh(i, 3) * 8), 9 - u * 11, {rx: T * 3 + i, rz: T * 2 + i}); } } }
    // いつも：小さな 光の 粒が うしろ向きに（手前から 奥へ）流れる
    for(let i = 0; i < 46; i++){ const u = (hsh(i, 11) + T * .12) % 1, p = at(cs - 4 + u * 46, (i % 2 ? 1 : -1) * (3.2 + hsh(i, 12) * 5)); glow(p.x, -.2 + hsh(i, 13) * 5, p.z, .16, [1, .92, .7], .7 * Math.sin(u * Math.PI)); }
}
