// ===== スカイ・ライナー つづき「虹の 鍵盤の 橋」の ステージ（2026-12-23 追加）=====
//  ① 雲の うえへ ふわり → ② 虹色の 鍵盤の 橋（通ると 1まいずつ 光って 音が 鳴る）→ ③ 大きな ハープの 中 → ④ 虹の アーチ →
//  ⑤ パイプオルガンの 谷 → ⑥ 鐘の 回廊 → ⑦ たいこの 丘 → ⑧ 雲の 音楽堂（雲の 指揮者と 大きな ピアノ・最後は 鍵盤の 波）。
//  ほかの 乗り物と かさならない「自分が 通ると 景色が 演奏される」青空の 音楽。虫は 出さない。ぴかっ・くらく なる 場面は つくらない。
import {SK_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";
import {Snd} from "./audio.js";

const TAU = Math.PI * 2, KEY = 3.2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const RB = ["#ff6a7a", "#ffa04a", "#ffd94a", "#6ad87a", "#4ac8f0", "#6a8aff", "#b47aff"];
const PENTA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81];   // ど・れ・み・そ・ら（どう 鳴っても にごらない）
export const SK = {P: null, pipes: [], bells: [], drums: [], harps: [], aud: [], hall: null, last: -1};

const keyY = (F, s) => Math.min(F(s - KEY / 2).y, F(s + KEY / 2).y);
export function buildSkyx(K){
    const {mk, near, h} = K, {model, box, cyl, sph, pln} = h;
    let sd = 8842117; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("skyx", {tex: "puff", cloudA: .96, glowTint: [1, 1, 1, 1], groundOpt: {tex: "puff", blend: true, tint: [1, 1, 1, .8], scroll: [.0028, .0012]}}), S = L.solid, G = L.ground, CL = L.cloud, GL = L.glow, tr = SK_TR, M = tr.marks;
    const P = trackPath(tr), T = P.total, F = (s) => frameAt(P, clamp(s, 0, T - 3)), clear = (x, z, r) => near(tr, x, z) > r;
    SK.P = P; SK.pipes = []; SK.bells = []; SK.drums = []; SK.harps = []; SK.aud = []; SK.last = -1;
    const at = (s, k, up) => { const f = F(s); return {x: f.x + f.c * k, y: f.y + (up || 0), z: f.z - f.n * k, yaw: f.yaw}; };
    const O = P.at(0), ox = O[0], oz = O[2];
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 20, rings: 12}, o || {}));
    // ---- 動く もの の モデル ----
    RB.forEach((c, i) => { const m = model("skLit" + i), dim = "#" + hex(c).map((v) => Math.round(v * 70).toString(16).padStart(2, "0")).join(""); box(m.prims, 0, 0, 0, 1, 1, 1, dim); m.add = true; });
    { const m = model("skNote"), Q = m.prims; SPH(Q, 0, 0, 0, .34, "#ffffff", {sy: .75}); cyl(Q, .28, .05, 0, .05, .05, 1.2, "#ffffff", 6); box(Q, .5, 1.02, 0, .46, .22, .08, "#ffffff"); }
    RB.forEach((c, i) => { const m = model("skNote" + i), Q = m.prims; SPH(Q, 0, 0, 0, .34, c, {sy: .75}); cyl(Q, .28, .05, 0, .05, .05, 1.2, c, 6); box(Q, .5, 1.02, 0, .46, .22, .08, c); });
    { const m = model("skBell"), Q = m.prims; cyl(Q, 0, -1.2, 0, .06, .06, 1.2, "#8a6a3a", 6); cyl(Q, 0, -3.0, 0, 1.25, .5, 1.8, "#f2c040", 14); SPH(Q, 0, -1.3, 0, .52, "#f2c040"); cyl(Q, 0, -3.12, 0, 1.4, 1.32, .2, "#ffd860", 14); SPH(Q, 0, -3.3, 0, .3, "#8a6a3a"); }
    { const m = model("skStick"), Q = m.prims; cyl(Q, 0, 0, 0, .14, .18, 4.2, "#c88a50", 8); SPH(Q, 0, 4.4, 0, .5, "#fff2d8"); }
    { const m = model("skPuff"), Q = m.prims; SPH(Q, 0, .8, 0, .8, "#ffffff"); SPH(Q, -.6, .55, 0, .55, "#f4f8ff"); SPH(Q, .6, .55, 0, .55, "#f4f8ff"); for(const sx of [-1, 1]){ SPH(Q, sx * .26, .98, .72, .09, "#2a3050"); SPH(Q, sx * .42, .76, .7, .11, "#ffb0c0", {sy: .6}); } SPH(Q, 0, .72, .78, .1, "#d86a7a", {sy: .7}); }
    { const m = model("skBaton"), Q = m.prims; cyl(Q, 0, 0, 0, .09, .13, 3.6, "#fff8e8", 6); SPH(Q, 0, 3.7, 0, .22, "#ffd860"); }
    // ---- 下は 雲の 海（青空）----
    for(const [y, n] of [[-46, 15], [-38, 9]]) pln(G, ox, y, oz + 560, 3400, 3400, "#ffffff", n, n);
    box(S, ox, -92, oz + 560, 3600, 2, 3600, "#7ab4f4");
    for(let i = 0; i < 110; i++){ const x = ox + (rnd() - .5) * 900, z = oz - 60 + rnd() * 1200, r = 12 + rnd() * 26; if(!clear(x, z, r + 20)) continue; SPH(CL, x, -40 + rnd() * 12, z, r, rnd() < .5 ? "#ffffff" : "#f4f8ff", {sy: .38 + rnd() * .15, seg: 14, rings: 8}); }
    // ---- 出発の 台（雲の 上の 円い 台）----
    { const f = F(8); box(S, f.x, f.y - 1.4, f.z, 11, .8, 18, "#ffffff", f.yaw); for(const sx of [-1, 1]) for(const zz of [-7, 7]){ const a = at(8 + zz, sx * 5); cyl(S, a.x, a.y - .6, a.z, .14, .18, 4, "#ffd860", 8); SPH(S, a.x, a.y + 3.8, a.z, .5, RB[(sx + zz + 14) % 7]); } }
    // ---- ② 虹色の 鍵盤（橋）：出発の 台から 音楽堂まで ずっと ----
    for(let i = 0, s = M.keys - 14; s < T - 2.5; i++, s += KEY){ const f = F(s), c = RB[i % 7]; f.y = keyY(F, s);   // 坂では 低いほうの 端に あわせて 階段の ように（体に めりこまない）
        box(S, f.x, f.y - .72, f.z, 6.4, .3, KEY - .34, c, f.yaw); box(S, f.x, f.y - .44, f.z, 6.0, .05, KEY - .55, "#ffffff", f.yaw); box(S, f.x, f.y - .40, f.z, 5.7, .04, KEY - .72, c, f.yaw);
        if(i % 7 !== 2 && i % 7 !== 6) for(const sx of [-1, 1]){ const a = at(s + KEY / 2, sx * 2.4); box(S, a.x, a.y - .5, a.z, 1.5, .34, 1.1, "#28305a", a.yaw); } }
    // ---- ③ 大きな ハープ（左右に 2台ずつ・弦の あいだは 通らない）----
    for(const [s, sx] of [[M.harp + 22, -1], [M.harp + 58, 1], [M.harp + 100, -1], [M.harp + 134, 1]]){ const k0 = sx * 7.5, base = at(s, k0), f = F(s);
        const col = at(s + 16, k0), y0 = f.y - 6; cyl(S, col.x, y0, col.z, .7, .9, 27, "#ffd860", 12); SPH(S, col.x, y0 + 28, col.z, 1.3, "#fff0a0");
        const strings = []; for(let q = 0; q < 13; q++){ const ds = -10 + q * 2, a = at(s + ds, k0), hh = 9 + q * 1.35; strings.push({x: a.x, y: f.y - 3, z: a.z, h: hh, i: q}); box(S, a.x, f.y - 3, a.z, .09, hh, .09, RB[q % 7]); SPH(S, a.x, f.y - 3 + hh + .3, a.z, .75, "#ffd860"); SPH(S, a.x, f.y - 3.3, a.z, .7, "#ffe488"); }
        SK.harps.push({s, strings, x: base.x, z: base.z}); }
    // ---- ④ 虹の アーチ（橋を またぐ 大きな 虹）----
    for(const s of [M.arch + 20, M.arch + 70, M.arch + 118]){ const f = F(s); RB.forEach((c, i) => { const R = 19 - i * .95; for(let q = 0; q <= 40; q++){ const a = q / 40 * Math.PI, kk = Math.cos(a) * R, yy = f.y - 3 + Math.sin(a) * R; SPH(S, f.x + f.c * kk, yy, f.z - f.n * kk, .62, c, {seg: 8, rings: 6}); } });
        for(const sx of [-1, 1]) for(let q = 0; q < 4; q++){ const a = at(s + (q - 1.5) * 2.2, sx * (16 + (q % 2) * 2.4)); SPH(CL, a.x, f.y - 3 + (q % 2), a.z, 3.4, "#ffffff", {sy: .7, seg: 14, rings: 8}); } }
    // ---- ⑤ パイプオルガンの 谷 ----
    for(let i = 0, s = M.pipes + 8; s < M.bells - 8; i++, s += 8.5){ for(const sx of [-1, 1]){ const k = sx * (8.6 + (i % 3) * 1.6), a = at(s, k); if(!clear(a.x, a.z, 6.5)) continue; const top = a.y + 5 + 9 * Math.abs(Math.sin(i * .55 + (sx > 0 ? 1.4 : 0))), r = 1.25 + (i % 2) * .3;
            cyl(S, a.x, a.y - 30, a.z, r, r, top - a.y + 30, i % 2 ? "#dfe8ff" : "#fff0c8", 14); cyl(S, a.x, top, a.z, r * 1.22, r * 1.22, .45, "#f2c040", 14); cyl(S, a.x, top - 4.2, a.z, r * 1.06, r * 1.06, .9, RB[(i + (sx > 0 ? 3 : 0)) % 7], 14); SK.pipes.push({x: a.x, y: top + .6, z: a.z, ph: i * .7 + sx, c: (i + (sx > 0 ? 3 : 0)) % 7}); } }
    // ---- ⑥ 鐘の 回廊（はりは 上・鐘は 左右に ゆれる）----
    for(let i = 0, s = M.bells + 12; s < M.drums - 10; i++, s += 24){ const f = F(s); for(const sx of [-1, 1]){ const a = at(s, sx * 8); cyl(S, a.x, a.y - 14, a.z, .5, .7, 26, "#ffffff", 10); SPH(S, a.x, a.y + 12.6, a.z, .9, "#ffd860"); }
        box(S, f.x, f.y + 11.4, f.z, 16.4, .6, .8, "#ffffff", f.yaw); for(const sx of [-1, 1]){ const a = at(s, sx * 4.6); SK.bells.push({x: a.x, y: f.y + 11.4, z: a.z, yaw: a.yaw, ph: i * 1.3 + sx, s}); } }
    // ---- ⑦ たいこの 丘 ----
    for(let i = 0, s = M.drums + 16; s < M.stage - 12; i++, s += 21){ const sx = i % 2 ? 1 : -1, r = 5 + (i % 3), a = at(s, sx * (7 + r)); if(!clear(a.x, a.z, r + 4)) continue; const top = a.y - 1.5;
        cyl(S, a.x, top - 9, a.z, r, r * .92, 9, RB[(i * 2) % 7], 24); cyl(S, a.x, top, a.z, r * 1.06, r * 1.06, .5, "#ffd860", 24); cyl(S, a.x, top + .5, a.z, r * .94, r * .94, .12, "#fff8ea", 24); cyl(S, a.x, top - 9.6, a.z, r * 1.06, r * 1.06, .6, "#ffd860", 24);
        SK.drums.push({x: a.x, y: top + .65, z: a.z, r, ph: i * .5, s, sx, yaw: a.yaw}); }
    // ---- ⑧ 雲の 音楽堂 ----
    { for(let q = 0; q < 13; q++){ for(const sx of [-1, 1]){ const a = at(M.stage + 20 + q * 17, sx * 19); cyl(S, a.x, a.y - 8, a.z, 1.0, 1.3, 22, "#ffffff", 14); cyl(S, a.x, a.y + 14, a.z, 1.8, 1.2, 1.2, "#ffd860", 14); SPH(CL, a.x, a.y - 7, a.z, 5, "#ffffff", {sy: .55, seg: 14, rings: 8}); SPH(S, a.x, a.y + 16.4, a.z, 1.1, RB[q % 7]); } }
      for(let q = 0; q < 52; q++){ const sx = q % 2 ? 1 : -1, a = at(M.stage + 26 + (q >> 1) * 8.4, sx * (8.5 + (q % 3) * 2.8)); box(S, a.x, a.y - 2.6, a.z, 2.6, .7, 2.6, "#eef4ff", a.yaw); SK.aud.push({x: a.x, y: a.y - 1.9, z: a.z, yaw: a.yaw + (sx > 0 ? -1 : 1) * Math.PI / 2, ph: q * .9}); }
      // 大きな ピアノと 指揮者は、橋の いちばん 先（終点の むこう）
      const e = F(T - 3), fx = Math.sin(e.yaw), fz = Math.cos(e.yaw), rx = Math.cos(e.yaw), rz = -Math.sin(e.yaw), H = (ahead, side) => ({x: e.x + fx * ahead + rx * side, z: e.z + fz * ahead + rz * side});
      const stg = H(30, 0); cyl(S, stg.x, e.y - 5, stg.z, 21, 19, 3.4, "#ffffff", 32); cyl(S, stg.x, e.y - 1.6, stg.z, 20, 20, .25, "#ffe8a8", 32);
      for(let q = 0; q < 14; q++){ const an = q / 14 * TAU; SPH(CL, stg.x + Math.cos(an) * 20, e.y - 5, stg.z + Math.sin(an) * 20, 6, "#ffffff", {sy: .6, seg: 14, rings: 8}); }
      const p = H(33, -7); box(S, p.x, e.y + .6, p.z, 10, 2.2, 7, "#3a4a9a", e.yaw); box(S, p.x, e.y + 2.8, p.z, 10.2, .25, 7.2, "#6a7ad8", e.yaw);
      for(const [a1, b1] of [[-4, -2.5], [4, -2.5], [0, 2.8]]) cyl(S, p.x + rx * a1 + fx * b1, e.y - 1.4, p.z + rz * a1 + fz * b1, .35, .25, 2.2, "#ffd860", 8);
      for(let q = 0; q < 14; q++){ const w = H(33 - 4.1, -7 - 4.5 + q * .69); box(S, w.x, e.y + 1.5, w.z, .6, .25, 1.4, "#ffffff", e.yaw); if(q % 7 !== 2 && q % 7 !== 6){ const b = H(33 - 3.8, -7 - 4.15 + q * .69); box(S, b.x, e.y + 1.72, b.z, .34, .22, .8, "#202440", e.yaw); } }
      for(let q = 0; q <= 26; q++){ const a = q / 26 * Math.PI, R = 26, w = H(46, Math.cos(a) * R); RB.forEach((col, i) => SPH(S, w.x, e.y - 3 + Math.sin(a) * (R - i * 1.5), w.z, .95, col, {seg: 8, rings: 6})); }
      SK.hall = {cond: H(24, 6), y: e.y - 1.35, yaw: e.yaw + Math.PI, piano: {x: p.x, y: e.y + 3.2, z: p.z}, s: M.stage}; }
}

export function dynSkyx(g, D, R, T){
    const cam = R.camOut; if(!cam || !SK.P) return; const ex = cam.eye[0], ez = cam.eye[2], M = R.A.track.marks, P = SK.P, cs = R.S ? R.S.s : 0, tot = P.total;
    const F = (s) => frameAt(P, clamp(s, 0, tot - 3)), k0 = M.keys - 14, iNow = Math.floor((cs - k0 + KEY / 2) / KEY), iEnd = Math.floor((tot - 2.5 - k0) / KEY);
    // 乗りものが 鍵盤に のったら、その 鍵盤が 光って 1回 鳴る（もどったり 飛ばしたり した ときは 鳴らさない）
    if(iNow !== SK.last){ if(iNow === SK.last + 1 && iNow >= 0 && iNow <= iEnd){ const u = iNow % 18; Snd.note(PENTA[u < 10 ? u : 18 - u]); } SK.last = iNow; }
    const lit = (i, a, body) => { if(i < 0 || i > iEnd || a <= .01) return; const f = F(k0 + i * KEY); f.y = keyY(F, k0 + i * KEY); if(body) D.push({m: "skLit" + (i % 7), x: f.x, y: f.y - .36, z: f.z, yaw: f.yaw, sx: 6.5, sy: .07, sz: KEY - .4}); for(const sx of [-1, 1]) D.push({s: "glow", x: f.x + f.c * sx * 3.4, y: f.y - .2, z: f.z - f.n * sx * 3.4, w: 2.2, h: 2.2, c: hex(RB[i % 7]), a: a * .75}); };
    for(let j = 0; j < 7; j++) lit(iNow - j, 1 - j / 7, j < 2);
    for(let j = 1; j < 9; j++) lit(iNow + j, .32 * (1 - j / 9) * (.75 + .25 * Math.sin(T * 2 - j * .7)));   // この先の 鍵盤も ほんのり
    // 音楽堂に ついたら 前の 鍵盤が 波の ように やさしく 光る
    if(cs > M.stage + 40) for(let i = iNow + 2; i <= iEnd; i++){ const w = Math.sin(i * .55 - T * 3.2); if(w > .55) lit(i, (w - .55) * 1.6, w > .85); }
    // 鍵盤から 音符が ふわっと 上がる（うしろから 前へ 見える 左右）
    for(let j = -9; j < 4; j++){ const i = iNow + j + 6; if(i < 0 || i > iEnd || i % 2) continue; const f = F(k0 + i * KEY), age = clamp((6 - j) / 9, 0, 1), sx = i % 4 ? 1 : -1; if(j > 3) continue; const k = sx * (4.6 + Math.sin(T + i) * .5), y = f.y + .4 + age * 3.5 + Math.sin(T * 2 + i) * .25; D.push({m: "skNote" + (i % 7), x: f.x + f.c * k, y, z: f.z - f.n * k, yaw: f.yaw + Math.PI + Math.sin(T * 1.4 + i) * .4, sx: .8, sy: .8, sz: .8}); }
    // 空に ただよう 大きな 音符
    for(let i = 0; i < 46; i++){ const s = 30 + i * 27, f = F(s), sx = i % 2 ? 1 : -1, k = sx * (24 + (i * 17 % 30)); if(Math.abs(s - cs) > 260) continue; D.push({m: "skNote" + (i % 7), x: f.x + f.c * k, y: f.y + 4 + (i % 5) * 3 + Math.sin(T * .7 + i) * 1.6, z: f.z - f.n * k, yaw: f.yaw + Math.PI + Math.sin(T * .4 + i) * .5, sx: 3, sy: 3, sz: 3}); }
    // ハープ：通りかかると 弦の 光が 上へ はしる
    for(const q of SK.harps){ const n = 1 - clamp(Math.abs(cs - q.s) / 40, 0, 1); if(n <= 0) continue; for(const st of q.strings){ const u = (T * .7 + st.i * .13) % 1; D.push({s: "glow", x: st.x, y: st.y + u * st.h, z: st.z, w: 1.6, h: 1.6, c: hex(RB[st.i % 7]), a: n * .8 * Math.sin(u * Math.PI)}); } }
    // パイプから 音符
    for(const q of SK.pipes){ if(Math.hypot(q.x - ex, q.z - ez) > 120) continue; const u = (T * .33 + q.ph) % 1, sc = .5 + u * .9; D.push({m: "skNote" + q.c, x: q.x, y: q.y + u * 7, z: q.z, yaw: T + q.ph, sx: sc, sy: sc, sz: sc}); D.push({s: "glow", x: q.x, y: q.y, z: q.z, w: 3, h: 3, c: [1, .92, .6], a: .5 * (1 - u)}); }
    // 鐘
    for(const q of SK.bells){ if(Math.hypot(q.x - ex, q.z - ez) > 170) continue; const amp = .1 + .34 * (1 - clamp(Math.abs(cs - q.s) / 60, 0, 1)); D.push({m: "skBell", x: q.x, y: q.y, z: q.z, yaw: q.yaw, rx: Math.sin(T * 2.6 + q.ph) * amp}); }
    // たいこ：ばちが たたくと 輪が ひろがる
    for(const q of SK.drums){ if(Math.hypot(q.x - ex, q.z - ez) > 140) continue; const u = (T * 1.1 + q.ph) % 1, up = u < .7 ? sst(u / .7) : 1 - sst((u - .7) / .14); const rx = Math.cos(q.yaw) * q.sx, rz = -Math.sin(q.yaw) * q.sx;
        D.push({m: "skStick", x: q.x + rx * (q.r + .6), y: q.y + 1.2, z: q.z + rz * (q.r + .6), yaw: Math.atan2(-rx, -rz), rx: 1.45 - up * 1.05});
        if(u > .84){ const w = (u - .84) / .16; for(let i = 0; i < 16; i++){ const a = i / 16 * TAU, rr = q.r * (.2 + w * .8); D.push({s: "glow", x: q.x + Math.cos(a) * rr, y: q.y + .3, z: q.z + Math.sin(a) * rr, w: 1, h: 1, c: [1, .95, .7], a: (1 - w) * .8}); } } }
    // 音楽堂：観客の 雲が はずみ、指揮者が ぼうを ふる
    const H = SK.hall; if(H && cs > H.s - 120){
        for(const q of SK.aud){ if(Math.hypot(q.x - ex, q.z - ez) > 130) continue; D.push({m: "skPuff", x: q.x, y: q.y + Math.abs(Math.sin(T * 2.4 + q.ph)) * .55, z: q.z, yaw: q.yaw}); }
        const c = H.cond, bob = Math.sin(T * 2.4) * .25; D.push({m: "skPuff", x: c.x, y: H.y + bob, z: c.z, yaw: H.yaw, sx: 3.2, sy: 3.2, sz: 3.2}); D.push({m: "skBaton", x: c.x + Math.cos(H.yaw) * 3.4, y: H.y + 2.4 + bob, z: c.z - Math.sin(H.yaw) * 3.4, yaw: H.yaw, rx: .35 + Math.sin(T * 4.8) * .5});
        for(let i = 0; i < 12; i++){ const u = (T * .18 + i / 12) % 1; D.push({m: "skNote" + (i % 7), x: H.piano.x + Math.sin(i * 2.4) * 6, y: H.piano.y + u * 14, z: H.piano.z + Math.cos(i * 2.4) * 4, yaw: T + i, sx: 1.6, sy: 1.6, sz: 1.6}); }
    }
}
function hex(h){ return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
