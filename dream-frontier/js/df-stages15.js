// ===== スイーツ・ブラスター つづき「お菓子 工房の かざりつけ」の ステージ（2026-12-23 追加）=====
//  ベルトコンベアの ケーキが 汽車と いっしょに 進み、ロボットの 腕が リズムに 合わせて 仕上げていく：
//  生地 → 焼き上がり → クリーム → チョコ → いちご → 粉砂糖の 雨 → リボンの 箱。さいごは 大きな ケーキが 目の前で 組み上がる。撃たない（仕上げを 見る）。
import {KB_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const KB = {P: null};
const at = (s, lat) => { const L = KB.P.total - .1, c = clamp(s, 0, L), f = frameAt(KB.P, c), e = s - c; return {x: f.x + Math.sin(f.yaw) * e + Math.cos(f.yaw) * lat, z: f.z + Math.cos(f.yaw) * e - Math.sin(f.yaw) * lat, yaw: f.yaw}; };
const FLOOR = -2.6, BELT = -.5, LANE = 5.4;   // 床・ベルトの 上・ベルトの 横位置
const COL = ["#ff6a8a", "#6ab8ff", "#ffd24a", "#6ae0b8", "#c89aff", "#ff9a4a"];

export function buildKoubou(K){
    const {mk, h} = K, {model, box, cyl} = h;
    let sd = 6612091; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("koubou", {tex: "stone", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow;
    KB.P = trackPath(KB_TR); const T = KB.P.total, M = KB_TR.marks;
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 16, rings: 10}, o || {}));
    // ---- 動く もの の かたち ----
    { const Q = model("kbDough").prims; SPH(Q, 0, .3, 0, .9, "#fff0c0", {sy: .42}); cyl(Q, 0, 0, 0, 1.05, .95, .18, "#c8ccd8", 18); }
    { const Q = model("kbSponge").prims; cyl(Q, 0, 0, 0, 1.0, 1.0, .9, "#e8b060", 20); cyl(Q, 0, .34, 0, 1.02, 1.02, .16, "#fff4d8", 20); }
    { const Q = model("kbCream").prims; cyl(Q, 0, .9, 0, 1.06, 1.06, .14, "#ffffff", 20); for(let k = 0; k < 8; k++){ const a = k / 8 * TAU; SPH(Q, Math.cos(a) * .72, 1.12, Math.sin(a) * .72, .2, "#ffffff"); } }
    { const Q = model("kbChoco").prims; cyl(Q, 0, .5, 0, 1.08, 1.08, .56, "#6a3418", 20); for(let k = 0; k < 10; k++){ const a = k / 10 * TAU + .3; SPH(Q, Math.cos(a) * 1.04, .46 - (k % 3) * .1, Math.sin(a) * 1.04, .14, "#6a3418", {sy: 1.8}); } }
    { const Q = model("kbBerry").prims; SPH(Q, 0, 0, 0, .26, "#e8283c", {sy: 1.15}); SPH(Q, 0, .3, 0, .14, "#3aa850", {sy: .35}); }
    { const Q = model("kbSugar").prims; for(let k = 0; k < 16; k++){ const a = k * 2.4, r = .2 + (k % 4) * .2; box(Q, Math.cos(a) * r, 1.2 + (k % 3) * .02, Math.sin(a) * r, .16, .05, .06, COL[k % 6], a); } }
    { const Q = model("kbBox").prims; box(Q, 0, 0, 0, 2.3, 1.6, 2.3, "#ffb8d8"); box(Q, 0, 0, 0, .36, 1.62, 2.32, "#ffd24a"); box(Q, 0, 0, 0, 2.32, 1.62, .36, "#ffd24a"); SPH(Q, -.35, 1.75, 0, .36, "#ffd24a", {sy: .6}); SPH(Q, .35, 1.75, 0, .36, "#ffd24a", {sy: .6}); }
    // ロボットの 腕（+x が ベルトの ほう）と 道具
    { const Q = model("kbArm").prims; box(Q, 1.0, 0, 0, 2.2, .3, .34, "#8a94c8"); SPH(Q, 0, .15, 0, .42, "#ff8ab8"); SPH(Q, 2.1, .15, 0, .34, "#ff8ab8"); box(Q, 2.1, -.5, 0, .2, .6, .2, "#c8ccd8"); }
    { const Q = model("kbNozzle").prims; cyl(Q, 0, 0, 0, .34, .08, .75, "#ffffff", 14); cyl(Q, 0, .75, 0, .36, .36, .14, "#ff6a8a", 14); }
    { const Q = model("kbLadle").prims; SPH(Q, 0, .3, 0, .55, "#c8ccd8", {sy: .5}); SPH(Q, 0, .45, 0, .46, "#6a3418", {sy: .2}); }
    { const Q = model("kbShaker").prims; cyl(Q, 0, 0, 0, .62, .5, 1.3, "#c8e8ff", 16); cyl(Q, 0, -.12, 0, .52, .52, .14, "#8a94aa", 16); }
    { const Q = model("kbWhisk").prims; cyl(Q, 0, 1.6, 0, .16, .16, 2.4, "#8a94aa", 8); for(let k = 0; k < 4; k++){ const a = k / 4 * Math.PI; for(let j = 0; j <= 10; j++){ const u = j / 10 * Math.PI, rx = Math.cos(u) * 1.1; SPH(Q, Math.cos(a) * rx, 1.6 - Math.sin(u) * 1.7, Math.sin(a) * rx, .09, "#dfe6ff", {seg: 8, rings: 6}); } } }
    { const Q = model("kbMan").prims; const c = "#c8843c"; SPH(Q, 0, 1.55, 0, .42, c, {sz: .5}); box(Q, 0, .6, 0, .62, .75, .3, c); box(Q, -.52, .95, 0, .46, .24, .24, c); box(Q, .52, .95, 0, .46, .24, .24, c); box(Q, -.2, 0, 0, .24, .6, .26, c); box(Q, .2, 0, 0, .24, .6, .26, c); for(const s of [-1, 1]) SPH(Q, s * .14, 1.62, .2, .06, "#2a1a10"); box(Q, 0, 1.4, .21, .24, .05, .03, "#ffffff"); box(Q, 0, 1.0, .17, .1, .1, .03, "#ff6a8a"); box(Q, 0, .75, .17, .1, .1, .03, "#6ae0b8"); SPH(Q, 0, 1.98, 0, .3, "#ffffff", {sy: .8}); }
    { const Q = model("kbPuff").prims; SPH(Q, 0, 0, 0, .34, "#fffaf0"); }
    COL.forEach((c, i) => { box(model("kbBit" + i).prims, 0, 0, 0, .26, .08, .1, c); });
    box(model("kbSlat").prims, 0, 0, 0, 2.6, .06, .22, "#8a86a8");
    // 大きな ケーキの 4だん
    [[4.6, 2.0, "#ffe9b0", "#ff9ac4"], [3.5, 1.8, "#ffd0e0", "#ffffff"], [2.5, 1.6, "#d8f0ff", "#ff9ac4"], [1.5, 1.4, "#fff4cc", "#ffffff"]].forEach(([r, hh, c, trim], i) => { const Q = model("kbTier" + i).prims; cyl(Q, 0, 0, 0, r, r, hh, c, 30); cyl(Q, 0, hh - .18, 0, r + .06, r + .06, .2, trim, 30); for(let k = 0; k < Math.round(r * 5); k++){ const a = k / Math.round(r * 5) * TAU; SPH(Q, Math.cos(a) * r, hh - .3, Math.sin(a) * r, .2, trim); } });
    { const Q = model("kbCandle").prims; cyl(Q, 0, 0, 0, .11, .11, .9, "#ff6a8a", 8); cyl(Q, 0, .3, 0, .115, .115, .14, "#ffffff", 8); }
    { const Q = model("kbFlame").prims; SPH(Q, 0, .18, 0, .14, "#ffb030", {sy: 1.7}); SPH(Q, 0, .14, 0, .08, "#fff2a0", {sy: 1.6}); }
    // ---- 工房：市松の 床、ベルト、遠い かべと 丸窓、天井の パイプ ----
    const zc = ["#ffd8e4", "#ffe4c0", "#e0d8ff", "#d8c0a8", "#d8f4e0", "#d8ecff", "#ffe0f0"];
    for(let s = -14, i = 0; s < T + 40; s += 4, i++){ const p = at(s + 2, 0), wc = zc[Math.floor(Math.max(0, s) / 100) % zc.length];
        for(let k = -3; k <= 3; k++){ const q = at(s + 2, k * 4); box(S, q.x, FLOOR - .4, q.z, 4.05, .4, 4.1, (i + k) & 1 ? "#f4d8c8" : "#c8a0b8", q.yaw); }
        box(S, p.x, -.7, p.z, 2.6, .12, 4.1, "#a8748a", p.yaw);
        for(const sx of [-LANE, LANE]){ const q = at(s + 2, sx); box(S, q.x, BELT - .3, q.z, 2.9, .24, 4.1, "#46425e", q.yaw); if(i % 2 === 0) box(S, q.x, FLOOR, q.z, .5, BELT - .3 - FLOOR, .5, "#8a86a8", q.yaw); }
        for(const sx of [-13.5, 13.5]){ const q = at(s + 2, sx); box(S, q.x, FLOOR, q.z, .6, 10, 4.1, wc, q.yaw); if(i % 4 === 1){ const r = at(s + 2, sx * .965); SPH(S, r.x, 3.4, r.z, 1.5, "#fff8e8", {sx: .15}); SPH(S, r.x, 3.4, r.z, 1.2, "#8ac8ff", {sx: .34}); box(S, r.x, 2.24, r.z, .9, 2.32, .14, "#fff8e8", r.yaw); box(S, r.x, 3.33, r.z, .9, .14, 2.32, "#fff8e8", r.yaw); } }   /* 2026-12-24：青い 部分が 小さく 出て 目玉の ように 見えた → 大きな 丸窓＋十字の 窓わくに */
        if(i % 5 === 0){ box(S, p.x, 8.6, p.z, 27, .4, .4, "#8a94c8", p.yaw); for(const sx of [-7, 0, 7]){ const q = at(s + 2, sx); SPH(GL, q.x, 8.2, q.z, .3, "#ffe9a0", {seg: 8, rings: 6}); } } }
    // ① まぜる：大きな ボウル／② 焼く：オーブン／④ チョコの 滝／⑤ いちごの 筒
    for(let k = 0; k < 4; k++){ const sx = k % 2 ? 9.4 : -9.4, p = at(M.mix + 14 + k * 20, sx); cyl(S, p.x, FLOOR, p.z, 2.4, 1.4, 2.6, "#c8ccd8", 24); SPH(S, p.x, FLOOR + 2.55, p.z, 2.2, "#fff0c0", {sy: .12}); }
    for(let k = 0; k < 4; k++){ const sx = k % 2 ? 9.6 : -9.6, s = M.oven + 14 + k * 21, p = at(s, sx); box(S, p.x, FLOOR, p.z, 3.4, 5.2, 4.4, "#c8584a", p.yaw); const q = at(s, sx - Math.sign(sx) * 1.75); box(S, q.x, FLOOR + 1.0, q.z, .1, 2.6, 3.0, "#3a2420", q.yaw); box(GL, q.x, FLOOR + 1.3, q.z, .14, 1.6, 2.4, "#ff9a3a", q.yaw); cyl(S, p.x, FLOOR + 5.2, p.z, .5, .5, 3, "#8a5a5a", 10); }
    for(let k = 0; k < 4; k++){ const sx = k % 2 ? 9.2 : -9.2, s = M.choco + 14 + k * 20, p = at(s, sx); box(S, p.x, 5.4, p.z, 2.6, 1.0, 5.2, "#c8ccd8", p.yaw); const q = at(s, sx - Math.sign(sx) * .9); box(S, q.x, FLOOR + .5, q.z, .24, 7.4 - .5, 4.4, "#6a3418", q.yaw); box(S, p.x, FLOOR, p.z, 2.8, .7, 5.4, "#8a4a24", p.yaw); }
    for(let k = 0; k < 4; k++){ const sx = k % 2 ? 7.6 : -7.6, p = at(M.fruit + 16 + k * 20, sx); cyl(S, p.x, 4.6, p.z, 1.3, .7, 2.6, "#c8e8ff", 16); for(let j = 0; j < 9; j++) SPH(S, p.x + Math.cos(j * 2.4) * .7, 7.2 + (j % 3) * .2, p.z + Math.sin(j * 2.4) * .7, .3, "#e8283c"); box(S, p.x, FLOOR, p.z, .4, 7.2, .4, "#8a94c8", p.yaw); }
    // おわりの ひろば
    { const p = at(T + 19, 0); cyl(S, p.x, FLOOR, p.z, 5.0, 5.4, .8, "#c8ccd8", 36); cyl(S, p.x, FLOOR + .8, p.z, 4.2, 4.2, .18, "#ffffff", 36);
        for(const sx of [-12, -8.6, 8.6, 12]){ const q = at(T + 21, sx); cyl(S, q.x, FLOOR, q.z, .16, .16, 9, "#ff6a8a", 8); box(S, q.x, 5.0, q.z, 2.0, 1.3, .14, COL[Math.abs(sx | 0) % 6], q.yaw); } }
    void rnd; void M;
}

export function dynKoubou(g, D, R, T){
    const cam = R.camOut && R.camOut.eye; if(!cam || !KB.P) return; const M = R.A.track.marks, cs = R.S ? R.S.s : 0, Len = KB.P.total;
    const glow = (x, y, z, w, c, a, k) => D.push({s: k || "glow", x, y, z, w, h: w, c, a});
    const hsh = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const pf = typeof innerWidth !== "undefined" && innerWidth < innerHeight ? .8 : 1;
    const put = (m, s, lat, y, o) => { const p = at(s, lat); D.push(Object.assign({m, x: p.x, y, z: p.z, yaw: p.yaw}, o || {})); };
    const beat = T * 1.6;   // 96 BPM（曲と 同じ）
    // ベルトの すじ
    for(let i = 0; i < 44; i++){ const s = Math.floor((cs - 14) / 3) * 3 + i * 3 + (T * 1.3) % 3; if(s < -10 || s > Len - 4) continue; for(const sx of [-LANE, LANE]) put("kbSlat", s, sx, BELT - .04); }
    // ベルトの ケーキ：通った 工程の ぶんだけ 仕上がっていく
    for(const side of [-1, 1]) for(let i = 0; i < 24; i++){ const s = Math.floor((cs - 16 - T * 1.3) / 7) * 7 + i * 7 + T * 1.3 + (side > 0 ? 3.5 : 0); if(s < M.mix - 6 || s > Len - 6 || s > cs + 120) continue;
        const lat = side * LANE * (pf < 1 ? .94 : 1);
        if(s >= M.wrap + 26){ put("kbBox", s, lat, BELT); continue; }
        if(s < M.oven + 30){ put("kbDough", s, lat, BELT); continue; }
        put("kbSponge", s, lat, BELT);
        if(s > M.choco + 22) put("kbChoco", s, lat, BELT + Math.max(0, 1 - (s - M.choco - 22) / 5) * .5);
        if(s > M.cream + 20){ const k = sst((s - M.cream - 20) / 4); put("kbCream", s, lat, BELT + (s > M.choco + 22 ? .14 : 0), {sx: k, sz: k}); }
        if(s > M.fruit + 24){ const d = Math.max(0, 1 - (s - M.fruit - 24) / 5); for(let j = 0; j < 5; j++){ const a = j / 5 * TAU, p = at(s, lat); D.push({m: "kbBerry", x: p.x + Math.cos(a) * .55, y: BELT + 1.36 + d * d * 3, z: p.z + Math.sin(a) * .55, yaw: a}); } }
        if(s > M.sprinkle + 30) put("kbSugar", s, lat, BELT + .2);
    }
    // ロボットの 腕：拍に あわせて 上下する
    const arms = (from, len, tool, each) => { if(cs < from - 110 || cs > from + len + 10) return; for(let k = 0; k * 14 < len - 10; k++){ const s = from + 16 + k * 14, side = k % 2 ? 1 : -1, ph = (beat + k * .5) % 1, dip = ph < .5 ? Math.sin(ph * TAU) : 0, y = 2.5 - dip * .7;
        const lat = side * (LANE + 2.2), p = at(s, lat), yaw = p.yaw + (side > 0 ? Math.PI : 0); D.push({m: "kbArm", x: p.x, y, z: p.z, yaw});
        const b = at(s, side * (LANE + .1)); D.push({m: tool, x: b.x, y: y - 1.15, z: b.z, yaw, rz: tool === "kbShaker" ? Math.sin(T * 14 + k) * .5 + Math.PI * .08 : 0});
        const post = at(s, lat); glow(post.x, y + .2, post.z, .8, [1, .6, .8], .25); if(each) each(b, y - 1.2, dip, k, s, side); } };
    // ① まぜる：泡立て器が まわり、粉が まう
    if(cs > M.mix - 110 && cs < M.oven + 10) for(let k = 0; k < 4; k++){ const sx = k % 2 ? 9.4 : -9.4, s = M.mix + 14 + k * 20, p = at(s, sx); D.push({m: "kbWhisk", x: p.x + Math.cos(T * 2 + k) * .7, y: FLOOR + 2.4, z: p.z + Math.sin(T * 2 + k) * .7, yaw: T * 7 + k});
        for(let i = 0; i < 9; i++){ const f = (T * .4 + i / 9) % 1; D.push({m: "kbPuff", x: p.x + Math.cos(i * 2.4) * (1 + f * 2), y: FLOOR + 3 + f * 3.4, z: p.z + Math.sin(i * 2.4) * (1 + f * 2), yaw: 0, sx: 1 - f, sy: 1 - f, sz: 1 - f}); } }
    // ② 焼く：オーブンから 湯気と 熱
    if(cs > M.oven - 100 && cs < M.cream + 10) for(let k = 0; k < 4; k++){ const sx = k % 2 ? 9.6 : -9.6, s = M.oven + 14 + k * 21, p = at(s, sx - Math.sign(sx) * 2); glow(p.x, FLOOR + 2.2, p.z, 3.4, [1, .55, .2], .28 + .1 * Math.sin(T * 5 + k)); for(let i = 0; i < 6; i++){ const f = (T * .35 + i / 6) % 1, q = at(s + (i % 3 - 1), sx); D.push({m: "kbPuff", x: q.x, y: 6 + f * 4, z: q.z, yaw: 0, sx: .4 + f, sy: .4 + f, sz: .4 + f}); } }
    // ③ クリーム：しぼり口が 打つ
    arms(M.cream, 100, "kbNozzle", (b, y, dip) => { if(dip > .5) for(let i = 0; i < 4; i++) D.push({m: "kbPuff", x: b.x, y: y - .3 - i * .32, z: b.z, yaw: 0, sx: .55, sy: .7, sz: .55}); });
    // ④ チョコ：おたまと 滝の しずく
    arms(M.choco, 90, "kbLadle");
    if(cs > M.choco - 100 && cs < M.fruit + 10) for(let k = 0; k < 4; k++){ const sx = k % 2 ? 9.2 : -9.2, s = M.choco + 14 + k * 20; for(let i = 0; i < 14; i++){ const f = (T * .6 + i / 14) % 1, p = at(s + (hsh(i, k) - .5) * 4, sx - Math.sign(sx) * 1.15); glow(p.x, 5.2 - f * 6.6, p.z, .4, [.75, .45, .25], .75); } }
    // ⑤ いちご：筒から ころころ 落ちる
    if(cs > M.fruit - 100 && cs < M.sprinkle + 10) for(let k = 0; k < 4; k++){ const sx = k % 2 ? 7.6 : -7.6, s = M.fruit + 16 + k * 20; for(let i = 0; i < 4; i++){ const f = (T * .55 + i / 4) % 1, p = at(s + (i - 1.5) * .3, sx - Math.sign(sx) * f * 2.2); D.push({m: "kbBerry", x: p.x, y: 4.5 - f * f * 3.6, z: p.z, yaw: 0, rz: f * 9, sx: 1.3, sy: 1.3, sz: 1.3}); } }
    arms(M.sprinkle, 90, "kbShaker", (b, y, dip, k) => { for(let i = 0; i < 12; i++){ const f = (T * .9 + i / 12) % 1; D.push({m: "kbBit" + (i % 6), x: b.x + Math.cos(i * 2.4) * f * .9, y: y - f * 1.6, z: b.z + Math.sin(i * 2.4) * f * .9, yaw: i, rz: f * 6}); } });
    // ⑥ 砂糖の 雨：道の 上まで ひらひら
    if(cs > M.sprinkle - 40 && cs < M.wrap + 20){ const k = sst((cs - M.sprinkle + 20) / 20) * (1 - sst((cs - M.wrap + 6) / 20)); if(k > .03) for(let i = 0; i < 130; i++){ const f = (T * .18 + hsh(i, 1)) % 1; put("kbBit" + (i % 6), cs + 2 + hsh(i, 2) * 40, (hsh(i, 3) - .5) * 18, 8 - f * 9, {rz: T * 3 + i, rx: T * 2 + i, sx: k * .7, sy: k * .7, sz: k * .7}); } }
    // はたらく クッキー職人
    for(let i = 0; i < 16; i++){ const s = M.mix + 24 + i * 34; if(s < cs - 10 || s > cs + 100 || s > Len - 40) continue; const side = i % 2 ? 1 : -1, p = at(s, side * 8.4 * pf), y = FLOOR + Math.abs(Math.sin(beat * Math.PI + i)) * .35; D.push({m: "kbMan", x: p.x, y: y + .9, z: p.z, yaw: Math.atan2(cam[0] - p.x, cam[2] - p.z), rz: Math.sin(beat * Math.PI * .5 + i) * .2, sx: 1.3, sy: 1.3, sz: 1.3}); put("kbBox", s, side * 8.4 * pf, FLOOR, {sx: .7, sy: .55, sz: .7}); }
    // ⑦ さいごの 大きな ケーキ：上から 1だんずつ おりて 重なり、いちご、ろうそくの 順に 完成する
    if(cs > Len - 190){ const c = at(Len + 19, 0), base = FLOOR + .95, Z = .68, tops = [0, 2.0 * Z, 3.8 * Z, 5.4 * Z];
        for(let i = 0; i < 4; i++){ const k = sst((cs - (Len - 100 + i * 18)) / 22), y = base + tops[i] + (1 - k) * (15 + i * 2); D.push({m: "kbTier" + i, x: c.x, y, z: c.z, yaw: c.yaw + (1 - k) * 2, sx: Z, sy: Z, sz: Z}); if(k < .98){ for(const dx of [-.6, .6]) for(let j = 0; j < 8; j++) D.push({m: "kbBit" + (i % 6), x: c.x + dx, y: y + 1.6 + j * 1.2, z: c.z, yaw: 0, rz: Math.PI / 2, sx: 2, sy: .5, sz: .5}); } }
        for(let i = 0; i < 12; i++){ const k = sst((cs - (Len - 34) - i * .7) / 6); if(k <= 0) continue; const a = i / 12 * TAU; D.push({m: "kbBerry", x: c.x + Math.cos(a) * 2.1, y: base + 2.0 * Z + .2 + (1 - k) * 8, z: c.z + Math.sin(a) * 2.1, yaw: a, sx: 1.3, sy: 1.3, sz: 1.3}); }
        const ck = sst((cs - (Len - 22)) / 6); if(ck > 0) for(let i = 0; i < 6; i++){ const a = i / 6 * TAU, x = c.x + Math.cos(a) * .65, z = c.z + Math.sin(a) * .65, y = base + 6.8 * Z; D.push({m: "kbCandle", x, y: y + (1 - ck) * 6, z, yaw: 0}); const lit = sst((cs - (Len - 12) - i * .8) / 2); if(lit > 0){ D.push({m: "kbFlame", x, y: y + .9, z, yaw: 0, sx: lit * 1.3, sy: lit * 1.3, sz: lit * 1.3}); glow(x, y + 1.2, z, 1.1, [1, .7, .3], .55 * lit); } }
        [-7.6, -5.2, 5.2, 7.6].forEach((lat, i) => { const p = at(Len + 12 + (i % 2) * 2, lat * pf); D.push({m: "kbMan", x: p.x, y: FLOOR + .9 + Math.abs(Math.sin(beat * Math.PI + i)) * .5, z: p.z, yaw: Math.atan2(cam[0] - p.x, cam[2] - p.z), rz: Math.sin(beat * Math.PI + i) * .25, sx: 1.6, sy: 1.6, sz: 1.6}); });
        if(cs > Len - 12) for(let i = 0; i < 70; i++){ const f = (T * .2 + hsh(i, 5)) % 1; put("kbBit" + (i % 6), Len + 2 + hsh(i, 6) * 18, (hsh(i, 7) - .5) * 20, 10 - f * 11, {rz: T * 3 + i, rx: T * 2 + i}); } }
}
