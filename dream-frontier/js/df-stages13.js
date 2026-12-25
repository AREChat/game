// ===== ムーンシップ・フライト つづき「光の くじら」の ステージ（2026-12-23 追加）=====
//  しずかな 星の海を すすむと、光る くじらが あらわれる：子くじらの ジャンプ → 大きな くじらが 並んで 泳ぐ →
//  船の 上を こえる → 光の 潮ふき → 親子の 歌（水の上に 光の 輪）→ 夜明けに 尾を ふって もぐる。生きものが 主役の 静かな 場面。
//  2026-12-24：約2分に 短くし、くらげ・とびうお・イルカ・海がめ・灯台の島・水の村と ランタン・オーロラ・流れ星・星座の くじら・海鳥の V字の 群れと 朝日を 足した（虫は なし・点滅なし）。
import {KJ_TR} from "./df-data.js";
import {dfPeriod} from "./df-date.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const KJ = {P: null};
const at = (s, lat) => { const L = KJ.P.total - .1, c = clamp(s, 0, L), f = frameAt(KJ.P, c), e = s - c; return {x: f.x + Math.sin(f.yaw) * e + Math.cos(f.yaw) * lat, z: f.z + Math.cos(f.yaw) * e - Math.sin(f.yaw) * lat, yaw: f.yaw}; };
const SEA = -1.9;   // 水面の 高さ

export function buildKujira(K){
    const {mk, h} = K, {model, box, cyl} = h;
    let sd = 5522117; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("kujira", {tex: "puff", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow;
    KJ.P = trackPath(KJ_TR); const T = KJ.P.total, M = KJ_TR.marks;
    const O = KJ.P.at(0), ox = O[0], oz = O[2];
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 20, rings: 14}, o || {}));
    // くじら（頭が +z）：からだ・白い おなか・ひれ・尾（べつの かたち＝上下に ふる）
    { const Q = model("kjBody").prims; SPH(Q, 0, 0, .6, 2.3, "#4a78d8", {sz: 2.3, sy: .92, seg: 30, rings: 20}); SPH(Q, 0, -.55, 1.0, 2.05, "#d8ecff", {sz: 2.25, sy: .72, sx: .96, seg: 30}); SPH(Q, 0, .1, -3.6, 1.35, "#4a78d8", {sz: 2.4, sy: .8}); SPH(Q, 0, .2, -6.0, .7, "#4a78d8", {sz: 2.0, sy: .75});
        for(const sx of [-1, 1]){ SPH(Q, sx * 1.95, .05, 3.9, .27, "#ffffff"); SPH(Q, sx * 2.12, .05, 4.02, .17, "#101838"); SPH(Q, sx * 2.22, .11, 4.1, .06, "#ffffff"); SPH(Q, sx * 1.9, -.45, 3.7, .26, "#ffa8c8", {sx: .5, sy: .6}); box(Q, sx * 1.0, -.75, 5.1, .09, .09, .9, "#2c4a98", sx * .55); }
        for(let i = 0; i < 16; i++){ const u = i / 15, z = 4.2 - u * 9; SPH(Q, (i % 2 ? 1 : -1) * (.5 + .55 * Math.sin(u * 3)), 2.05 - u * u * 1.3, z, .12 + (i % 3) * .04, i % 3 ? "#c8f4ff" : "#fff6b8", {seg: 8, rings: 6}); } }
    { const Q = model("kjTail").prims; SPH(Q, 0, 0, -.5, .45, "#4a78d8", {sz: 2.2, sy: .7}); for(const sx of [-1, 1]){ SPH(Q, sx * 1.25, 0, -1.6, 1.35, "#5a8ae8", {sy: .14, sz: .55}); SPH(Q, sx * 2.3, 0, -2.0, .65, "#8ab8ff", {sy: .16, sz: .5}); } }
    { const Q = model("kjFin").prims; SPH(Q, 1.5, 0, -.3, 1.6, "#5a8ae8", {sy: .13, sz: .42}); SPH(Q, 2.8, 0, -.6, .7, "#8ab8ff", {sy: .16, sz: .45}); }
    for(const [n, c] of [["kjDropA", "#8ae8ff"], ["kjDropB", "#fff0a8"], ["kjDropC", "#ffb8e0"]]) SPH(model(n).prims, 0, 0, 0, .2, c, {seg: 8, rings: 6});
    SPH(model("kjShade").prims, 0, 0, 0, 1, "#2f62c8", {sy: .05}); SPH(model("kjShadeB").prims, 0, 0, 0, 1, "#5a9af0", {sy: .05});
    box(model("kjRip").prims, 0, 0, 0, 1, .05, .18, "#a8e8ff");
    // ---- 海：こい 紺色の 水面と、波の すじ・光の 粒 ----
    box(S, ox, SEA - 1, oz + T / 2, 1100, 1, T + 900, "#0e1c48");
    for(let i = 0; i < 1100; i++){ const p = at(rnd() * (T + 160) - 40, (rnd() < .5 ? -1 : 1) * (1.6 + rnd() * rnd() * 70)); box(S, p.x, SEA - .03, p.z, 1.2 + rnd() * 3.4, .05, .16, i % 4 ? "#24407c" : "#3a62a8", p.yaw + (rnd() - .5) * .3); }
    // 船が 通る 光の 水路（両がわに ともしび）
    for(let s = 4, i = 0; s < T; s += 11, i++){ for(const sx of [-3.6, 3.6]){ const p = at(s, sx); cyl(S, p.x, SEA - .2, p.z, .16, .22, .55, "#2a3a68", 8); SPH(S, p.x, SEA + .5, p.z, .17, i % 2 ? "#ffe8a0" : "#a0e0ff", {seg: 8, rings: 6}); } }
    // 遠くの 島かげと 大きな 月、星
    for(let i = 0; i < 22; i++){ const p = at(rnd() * (T + 300) - 100, (i % 2 ? 1 : -1) * (100 + rnd() * 80)); SPH(S, p.x, SEA - 1, p.z, 9 + rnd() * 15, "#182858", {sy: .3 + rnd() * .2}); }
    { const p = at(T + 260, -70); SPH(S, p.x, 46, p.z, 20, "#fff2c8", {seg: 30, rings: 20}); SPH(GL, p.x, 46, p.z - 1, 24, "#40382a"); }
    for(let i = 0; i < 700; i++){ const p = at(rnd() * (T + 400) - 160, (rnd() - .5) * 300); SPH(GL, p.x, 7 + rnd() * rnd() * 80, p.z, .08 + rnd() * .14, i % 5 ? "#e8f0ff" : "#ffd8a8", {seg: 6, rings: 4}); }
    // ---- 2026-12-24：「もの足りない」→ 景色と 生きものを ふやした ----
    // 天の川（ななめに ひかる 星の 帯）
    for(let i = 0; i < 650; i++){ const u = rnd(), w = (rnd() - .5) * (.5 + rnd()), p = at(u * (T + 300) - 80, -150 + u * 120 + w * 50); SPH(GL, p.x, 34 + u * 46 + w * 14, p.z, .07 + rnd() * .12, ["#b8c8ff", "#e8e0ff", "#c8f0ff", "#ffffff"][i % 4], {seg: 5, rings: 3}); }
    // ともしびの 木の 門（出発の ところ）：2本の 柱と はりに、紙の ちょうちん
    //  2026-12-25：船の 帆柱（高さ 5.25）と 横の 帆（はば ±4.75）が くぐれる 大きさに した（ちょうちんに ぶつかって いた）
    for(const s0 of [16, 30]){ const c0 = at(s0, 0); for(const sx of [-6.2, 6.2]){ const p = at(s0, sx); cyl(S, p.x, SEA - .3, p.z, .18, .26, 9.6, "#7a4a3a", 8); SPH(S, p.x, SEA + 9.4, p.z, .24, "#ffd060", {seg: 8, rings: 6}); }
        box(S, c0.x, SEA + 8.75, c0.z, 13.1, .24, .24, "#8a5a42", c0.yaw); box(S, c0.x, SEA + 8.2, c0.z, 12.4, .1, .12, "#6a4434", c0.yaw);
        for(let k = -3; k <= 3; k++){ const p = at(s0, k * 1.35), y = SEA + 7.7 - (k % 2 ? .2 : 0); box(S, p.x, y + .28, p.z, .03, .5, .03, "#3a2a2a", p.yaw); cyl(S, p.x, y - .24, p.z, .19, .19, .48, k % 2 ? "#ff9a80" : "#ffd27a", 10); cyl(S, p.x, y + .24, p.z, .1, .1, .07, "#3a2a2a", 8); cyl(S, p.x, y - .31, p.z, .1, .1, .07, "#3a2a2a", 8); SPH(GL, p.x, y, p.z, .3, "#4a2c10", {seg: 6, rings: 4}); } }
    // 水に うかぶ 灯ろう（まるい 台と 紙の つつ）
    for(let i = 0; i < 80; i++){ const p = at(36 + rnd() * (T - 56), (rnd() < .5 ? -1 : 1) * (5.4 + rnd() * rnd() * 16)); cyl(S, p.x, SEA - .03, p.z, .34, .38, .09, "#4a2a3a", 10); cyl(S, p.x, SEA + .06, p.z, .2, .23, .46, ["#ffb86a", "#ff9ac0", "#ffe08a", "#a8e8ff"][i % 4], 10); cyl(S, p.x, SEA + .52, p.z, .12, .2, .05, "#5a3040", 10); SPH(S, p.x, SEA + .58, p.z, .07, "#fff6c0", {seg: 6, rings: 4}); SPH(GL, p.x, SEA + .34, p.z, .34, "#3a240e", {seg: 6, rings: 4}); }
    // 灯台の 島（大きな くじらと はんたいがわ）：まわりの さんごが 水の中で ひかる
    { const p = at(M.side + 52, 25); SPH(S, p.x, SEA - .7, p.z, 6.5, "#2a3460", {sy: .28}); SPH(S, p.x + 3, SEA - .4, p.z + 2, 3, "#323c6a", {sy: .35});
      cyl(S, p.x, SEA + .8, p.z, .75, 1.15, 7.4, "#eef0fa", 14); for(let k = 0; k < 3; k++) cyl(S, p.x, SEA + 1.9 + k * 2.2, p.z, .99 - k * .11, 1.04 - k * .11, .85, "#e0687a", 14);
      cyl(S, p.x, SEA + 8.2, p.z, 1.05, 1.05, .28, "#2a2a48", 14); SPH(S, p.x, SEA + 9.05, p.z, .55, "#fff2b0"); cyl(S, p.x, SEA + 9.55, p.z, 0, 1.0, 1.1, "#c0485a", 12); SPH(GL, p.x, SEA + 9.05, p.z, 1.6, "#5a4820");
      for(let i = 0; i < 26; i++){ const a = i * 2.4, r = 4.6 + (i % 5) * .75; cyl(S, p.x + Math.cos(a) * r, SEA - .3, p.z + Math.sin(a) * r, .05, .18, .7 + (i % 3) * .25, ["#ff8ab0", "#6ad8c8", "#b890ff"][i % 3], 6); SPH(GL, p.x + Math.cos(a) * r, SEA + .12, p.z + Math.sin(a) * r, .24, ["#5a1830", "#10504a", "#382060"][i % 3], {seg: 6, rings: 4}); } }
    // 水の上の 村（潮ふきの あたり）：小さな 家と 船、まどの あかり
    for(const [ds, lat] of [[20, 24], [48, 31], [70, 22], [34, -27], [84, -33], [60, -22]]){ const p = at(M.spout + ds, lat); box(S, p.x, SEA - .25, p.z, 4.2, .45, 3.0, "#5a3a2a", p.yaw); box(S, p.x, SEA + .2, p.z, 2.6, 1.6, 2.0, ["#f4d8b8", "#d8e4f8", "#f8d0dc"][(ds + 3) % 3], p.yaw);
      cyl(S, p.x, SEA + 1.8, p.z, 0, 2.1, 1.1, ["#c85a6a", "#4a78b8", "#8a5ab8"][ds % 3], 4); for(let k = -1; k <= 1; k += 2){ const q = at(M.spout + ds + k * .7, lat - Math.sign(lat) * 1.32); box(S, q.x, SEA + .8, q.z, .5, .55, .06, "#ffe28a", p.yaw); SPH(GL, q.x, SEA + 1.05, q.z, .36, "#5a4410", {seg: 6, rings: 4}); }
      cyl(S, p.x + 1.7, SEA + .2, p.z + .9, .05, .05, 2.4, "#8a6a4a", 6); SPH(S, p.x + 1.7, SEA + 2.7, p.z + .9, .22, "#ffb040", {seg: 8, rings: 6}); SPH(GL, p.x + 1.7, SEA + 2.7, p.z + .9, .55, "#4a2c08", {seg: 6, rings: 4}); }
    // 星の 形の ヒトデが 光る 岩（歌の あたり）
    for(const [ds, lat] of [[12, 9], [40, -10], [66, 11], [92, -9]]){ const p = at(M.song + ds, lat); SPH(S, p.x, SEA - .35, p.z, 1.3, "#38426e", {sy: .45}); const c0 = ["#ffb060", "#ff8ac0", "#ffe070"][ds % 3];
      for(let k = 0; k < 5; k++){ const a = k / 5 * TAU; for(let j = 1; j <= 3; j++) SPH(S, p.x + Math.cos(a) * j * .2, SEA + .24, p.z + Math.sin(a) * j * .2, .16 - j * .03, c0, {seg: 6, rings: 4, sy: .6}); } SPH(S, p.x, SEA + .26, p.z, .2, c0, {sy: .6, seg: 8, rings: 6}); SPH(GL, p.x, SEA + .35, p.z, .55, "#4a2c10", {seg: 6, rings: 4}); }
    // ---- 生きもの（うごく）----
    { const Q = model("kjDolphin").prims; SPH(Q, 0, 0, 0, .42, "#6aa8e8", {sz: 2.7, sy: .9, seg: 18, rings: 12}); SPH(Q, 0, -.12, .15, .36, "#e8f6ff", {sz: 2.4, sy: .7}); SPH(Q, 0, -.03, 1.22, .13, "#6aa8e8", {sz: 2.4, sy: .7});
      SPH(Q, 0, .42, -.12, .2, "#5a98d8", {sx: .22, sy: 1.3, sz: 1.1}); for(const w of [-1, 1]){ SPH(Q, w * .42, -.14, .3, .26, "#5a98d8", {sy: .12, sz: .55}); SPH(Q, w * .26, 0, -1.22, .3, "#5a98d8", {sy: .1, sz: .55}); SPH(Q, w * .34, .06, .92, .055, "#101838", {seg: 6, rings: 4}); } }
    { const Q = model("kjFish").prims; SPH(Q, 0, 0, 0, .16, "#bfe8ff", {sz: 2.6, sy: .8, seg: 10, rings: 8}); SPH(Q, 0, 0, -.44, .12, "#8ad0ff", {sx: .15, sy: 1.2, sz: .9, seg: 8, rings: 6}); for(const w of [-1, 1]) SPH(Q, w * .3, .02, 0, .26, "#e8fbff", {sy: .05, sz: .38, seg: 10, rings: 6}); }
    { const Q = model("kjJelly").prims; SPH(Q, 0, .1, 0, .55, "#d8b8ff", {sy: .62, seg: 16, rings: 10}); SPH(Q, 0, -.06, 0, .5, "#f0dcff", {sy: .3, seg: 16}); SPH(Q, 0, .16, 0, .2, "#fff2c0", {seg: 8, rings: 6}); for(let k = 0; k < 7; k++){ const a = k / 7 * TAU; box(Q, Math.cos(a) * .3, -1.0 - (k % 3) * .14, Math.sin(a) * .3, .045, .95 + (k % 3) * .14, .045, k % 2 ? "#e8c8ff" : "#b8e8ff"); } }
    { const Q = model("kjTurtle").prims; SPH(Q, 0, 0, 0, .9, "#3a9a7a", {sy: .42, sz: 1.15, seg: 20, rings: 12}); SPH(Q, 0, -.1, 0, .84, "#d8e8b0", {sy: .22, sz: 1.12}); SPH(Q, 0, .06, 1.22, .32, "#5ab890", {sz: 1.2}); for(const w of [-1, 1]){ SPH(Q, w * .16, .14, 1.48, .06, "#102828", {seg: 6, rings: 4}); SPH(Q, w * 1.0, -.06, .55, .52, "#5ab890", {sy: .14, sz: .42}); SPH(Q, w * .75, -.08, -.8, .34, "#5ab890", {sy: .14, sz: .55}); }
      for(let k = 0; k < 9; k++){ const a = k * 2.4, r = k === 0 ? 0 : .25 + (k % 3) * .16; SPH(Q, Math.cos(a) * r, .37 - r * .2, Math.sin(a) * r * 1.1, .09, k % 2 ? "#ffe890" : "#a8ffe0", {seg: 6, rings: 4, sy: .6}); } }
    { const Q = model("kjGull").prims; SPH(Q, 0, 0, 0, .14, "#ffffff", {sz: 2.3, sy: .9, seg: 10, rings: 8}); SPH(Q, 0, .05, .36, .09, "#ffffff", {seg: 8, rings: 6}); SPH(Q, 0, .04, .47, .04, "#ffb030", {sz: 1.8, seg: 6, rings: 4}); SPH(Q, 0, 0, -.38, .1, "#e8eef8", {sy: .2, sz: 1.2, seg: 8, rings: 6}); }
    { const Sn = model("kjSun"); Sn.self = true; SPH(Sn.prims, 0, 0, 0, 3.4, "#ffb23c", {sz: .25, seg: 30, rings: 18}); SPH(Sn.prims, 0, 0, .65, 2.4, "#ffdc7a", {sz: .25, seg: 24, rings: 14}); const Gt = model("kjGlint"); Gt.self = true; box(Gt.prims, 0, 0, 0, 1, .03, .22, "#ff9e48"); }
    { const Q = model("kjGullWing").prims; SPH(Q, .55, 0, -.04, .55, "#f4f8ff", {sy: .13, sz: .34, seg: 10, rings: 6}); SPH(Q, 1.05, 0, -.12, .18, "#7a8ab0", {sy: .22, sz: .6, seg: 8, rings: 6}); }
    { const Q = model("kjLant").prims; cyl(Q, 0, -.42, 0, .22, .36, .62, "#ffb060", 10); SPH(Q, 0, .2, 0, .36, "#ffc070", {sy: .55, seg: 10, rings: 6}); cyl(Q, 0, -.5, 0, .18, .18, .09, "#7a3a1a", 8); SPH(Q, 0, -.52, 0, .08, "#fff2c0", {seg: 6, rings: 4}); }
    { const Q = model("kjXTree").prims; cyl(Q, 0, 0, 0, .22, .28, .6, "#6a4a2a", 8); for(let k = 0; k < 4; k++) cyl(Q, 0, .45 + k * .7, 0, 0, 1.35 - k * .27, 1.05, "#2a8a5a", 10); SPH(Q, 0, 3.75, 0, .22, "#ffe040", {seg: 8, rings: 6});
      for(let k = 0; k < 18; k++){ const lv = k % 4, a = k * 2.4, r = (1.35 - lv * .27) * .78; SPH(Q, Math.cos(a) * r, .62 + lv * .7, Math.sin(a) * r, .1, ["#ff5a6a", "#ffd24a", "#6ac8ff", "#ff9ad0"][k % 4], {seg: 6, rings: 4}); } }
    SPH(model("kjIsle").prims, 0, 0, 0, 2.4, "#2a3460", {sy: .3});
    void M;
}

export function dynKujira(g, D, R, T){
    const cam = R.camOut; if(!cam || !KJ.P) return; const M = R.A.track.marks, cs = R.S ? R.S.s : 0;
    const glow = (x, y, z, w, c, a, k) => D.push({s: k || "glow", x, y, z, w, h: w, c, a});
    const hsh = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const pf = typeof innerWidth !== "undefined" && innerWidth < innerHeight ? .68 : 1;   // 縦画面は 横が せまいので くじらを 少し 内がわへ
    const near = (s, b, f) => cs > s - (b || 130) && cs < s + (f || 60);
    // くじら 1頭：位置・向き・上下のかたむき・大きさ
    const whale = (x, y, z, yaw, rx, sc, ph, rz) => { const fy = Math.sin(yaw), fz = Math.cos(yaw), beat = Math.sin(T * 1.7 + ph);
        D.push({m: "kjBody", x, y, z, yaw, rx, rz: rz || 0, sx: sc, sy: sc, sz: sc});
        const bz = -6.6 * sc, cp = Math.cos(rx), sp = Math.sin(rx); D.push({m: "kjTail", x: x + fy * bz * cp, y: y - bz * sp + .2 * sc, z: z + fz * bz * cp, yaw, rx: rx + beat * .3, sx: sc, sy: sc, sz: sc});
        for(const w of [-1, 1]){ const lx = w * 1.9 * sc, fwd = 1.2 * sc; D.push({m: "kjFin", x: x + fz * lx + fy * fwd, y: y - .7 * sc, z: z - fy * lx + fz * fwd, yaw: yaw + (w > 0 ? .25 : Math.PI - .25), rz: -.3 - Math.sin(T * 1.3 + ph) * .25, sx: sc, sy: sc, sz: sc}); }
        for(let i = 0; i < 5; i++){ const d = (3 - i * 2.4) * sc; glow(x + fy * d, y + 1.6 * sc, z + fz * d, 3.4 * sc, [.35, .65, 1], .13); } };
    // 水しぶき（水面に 出入りする ところ）
    const splash = (x, z, k, sc, seed) => { if(k <= 0 || k >= 1) return; for(let i = 0; i < 46; i++){ const a = hsh(i, seed) * TAU, r = (1 + hsh(i, seed + 1) * 5) * sc * k, y = SEA + Math.sin(k * Math.PI) * (1.5 + hsh(i, seed + 2) * 6) * sc; D.push({m: ["kjDropA", "kjDropA", "kjDropB"][i % 3], x: x + Math.cos(a) * r, y, z: z + Math.sin(a) * r, yaw: 0, sx: .75 * (1 - k * .6), sy: 1.3 * (1 - k * .6), sz: .75 * (1 - k * .6)}); }
        glow(x, SEA + 4.5 * sc * (.4 + k), z, 9 * sc * (.4 + k), [.6, .9, 1], .4 * (1 - k)); };
    // 水の上の 光の 輪（くじらの 歌）
    const ring = (x, z, r, a, m) => { const n = 36; for(let i = 0; i < n; i++){ const an = i / n * TAU; D.push({m: "kjRip", x: x + Math.cos(an) * r, y: SEA + .06, z: z + Math.sin(an) * r, yaw: -an + Math.PI / 2, sx: r * TAU / n * a, sy: 1, sz: a * 1.6}); } if(m) glow(x, SEA + 3, z, 6, [.5, .85, 1], .12 * a); };
    // ① 静かな 海：水の下を 大きな 影（光）が いっしょに すすむ
    { if(cs > M.shade - 40 && cs < M.calf + 30){ const k = sst((cs - M.shade) / 25) * (1 - sst((cs - M.calf) / 30)), ss = cs + 17 + Math.sin(T * .35) * 4, lat = -8.5 + Math.sin(T * .22) * 2, p = at(ss, lat);
        if(k > .02){ const flat = (m, ds, dl, w, l, y) => { const q = at(ss + ds, lat + dl); D.push({m, x: q.x, y: SEA + y, z: q.z, yaw: q.yaw, sx: w * k, sy: 1, sz: l * k}); };
            flat("kjShade", 0, 0, 2.6, 6.5, .02); flat("kjShade", -7, Math.sin(T * 1.7) * .6, .8, 3, .02); flat("kjShade", -10, Math.sin(T * 1.7 - .6) * 1.1, 2.4, .9, .025); flat("kjShadeB", 1, 0, 1.0, 4.2, .05); flat("kjShade", 1.5, -3, 2.0, .9, .03); flat("kjShade", 1.5, 3, 2.0, .9, .03);
            for(let i = 0; i < 14; i++){ const f = (T * .4 + i / 14) % 1; D.push({m: "kjDropA", x: p.x + Math.sin(i * 2.4) * 2.2, y: SEA + f * 1.6, z: p.z + (i - 7) * .7, yaw: 0, sx: .35 * k, sy: .35 * k, sz: .35 * k}); } } } }
    // ② 子くじらの ジャンプ（左右で 3回）
    [[22, -9], [50, 9], [74, -9.5]].forEach(([d, lat], i) => { const s = M.calf + d, u = (cs - (s - 46)) / 34; if(u < -.1 || u > 1.4) return; const q = clamp(u, 0, 1), p = at(s - 6 + q * 9, lat * pf), y = SEA - 2.5 + Math.sin(q * Math.PI) * 7.5;
        if(u <= 1) whale(p.x, y, p.z, p.yaw + (lat < 0 ? .5 : -.5), -Math.cos(q * Math.PI) * .85, .62, i);
        const e0 = at(s - 4, lat * pf), e1 = at(s + 3, lat * pf); splash(e0.x, e0.z, (u - .08) * 2.4, .7, i * 5); splash(e1.x, e1.z, (u - .86) * 2.2, .9, i * 5 + 3); });
    // ③ 大きな くじらが 左に うかびあがって、並んで 泳ぐ
    { const a = M.side, b = M.over - 10; if(cs > a - 50 && cs < b + 26){ const up = sst((cs - a) / 34) * (1 - sst((cs - b + 22) / 34)), s = cs + (pf < 1 ? 27 : 15) + Math.sin(T * .23) * 4 - (1 - up) * 8, p = at(s, -12.5 * pf), y = SEA - 7 + up * 8.6 + Math.sin(T * .8) * .5; whale(p.x, y, p.z, p.yaw + .08, Math.sin(T * .8 + 1.5) * .07, 1.15, 1);
        if(up > .05 && up < .95) splash(at(s + 4, -12.5 * pf).x, at(s + 4, -12.5 * pf).z, up, 1.2, 40); } }
    // ④ 船の 上を こえる（左から 右へ、大きな 弧）
    { const s0 = M.over + 62, u = (cs - (s0 - 58)) / 62; if(u > -.15 && u < 1.3){ const q = clamp(u, 0, 1), p = at(s0 - 14, 0), lat = -23 + 46 * q, pp = at(s0 - 14, lat), y = SEA - 8 + Math.sin(q * Math.PI) * 21;
        if(u >= 0 && u <= 1) whale(pp.x, y, pp.z, p.yaw + Math.PI / 2, -Math.cos(q * Math.PI) * .8, 1.1, 2);
        const e0 = at(s0 - 14, -17), e1 = at(s0 - 14, 17); splash(e0.x, e0.z, (u - .08) * 2.0, 1.5, 61); splash(e1.x, e1.z, (u - .82) * 1.8, 1.7, 67);
        if(u > .2 && u < 1.05) for(let i = 0; i < 60; i++){ const f = (T * .9 + hsh(i, 3)) % 1, qq = clamp(q - hsh(i, 4) * .22, 0, 1), dp = at(s0 - 14 + (hsh(i, 5) - .5) * 9, -23 + 46 * qq), dy = SEA - 8 + Math.sin(qq * Math.PI) * 21 - 2 - f * 6; if(dy > SEA) D.push({m: "kjDropA", x: dp.x, y: dy, z: dp.z, yaw: 0, sx: .5, sy: 1.1, sz: .5}); } } }
    // ⑤ 光の 潮ふき（右と 左の くじらが 順に ふく → 光の 雨）
    { const list = [[30, 12], [58, -12], [86, 11]]; list.forEach(([d, lat], i) => { const s = M.spout + d; if(!near(s, 110, 30)) return; const p = at(s, lat * pf), y = SEA + .8 + Math.sin(T * .7 + i) * .25, yaw = p.yaw + (lat < 0 ? .25 : -.25) + Math.PI; whale(p.x, y, p.z, yaw, -.06, .9, i + 3);
        const k = sst((cs - (s - 66)) / 20) * (1 - sst((cs - (s - 6)) / 16)); if(k < .03) return; const hx = p.x + Math.sin(yaw) * 2.6, hz = p.z + Math.cos(yaw) * 2.6;
        for(let j = 0; j < 70; j++){ const f = (T * .42 + j / 70) % 1, a = hsh(j, i) * TAU, r = f * f * (2 + hsh(j, i + 9) * 4.5), yy = y + 1.8 + Math.sin(Math.min(1, f * 1.15) * Math.PI) * (5 + hsh(j, 2) * 3) * k; D.push({m: ["kjDropA", "kjDropB", "kjDropC"][j % 3], x: hx + Math.cos(a) * r, y: yy, z: hz + Math.sin(a) * r, yaw: 0, sx: k * .8, sy: k * 1.3, sz: k * .8}); }
        glow(hx, y + 6, hz, 8, [.6, .9, 1], .2 * k); }); }
    // ⑥ 親子の 歌：水の上に 光の 輪が ひろがる
    { const s = M.song + 66; if(near(s, 140, 40)){ for(const [lat, ds, sc, ph, i] of [[-13, 0, 1.0, 1, 0], [-8, 11, .45, 2.3, 1], [13, 24, .95, 4, 2], [9, 33, .4, 5, 3]]){ const p = at(s + ds, lat * pf), y = SEA + 1.0 * sc + Math.sin(T * .9 + ph) * .5; whale(p.x, y, p.z, p.yaw + Math.PI + (lat < 0 ? .5 : -.5), -.12 - Math.sin(T * .9 + ph) * .1, sc, ph);
            for(let j = 0; j < 3; j++){ const f = (T * .2 + j / 3 + i * .17) % 1; ring(p.x, p.z, 2 + f * 16 * (sc + .2), (1 - f) * .9, j === 0); }
            for(let j = 0; j < 10; j++){ const f = (T * .18 + j / 10 + i * .3) % 1; D.push({m: ["kjDropA", "kjDropB", "kjDropC"][(i + j) % 3], x: p.x + Math.sin(j * 2.4 + f * 3) * 1.8, y: y + 2.4 * sc + f * 9, z: p.z + Math.cos(j * 2.4 + f * 3) * 1.8, yaw: 0, sx: 1 - f, sy: 1 - f, sz: 1 - f}); } } } }
    // ⑦ 夜明け：空の はしが 明るくなり、くじらが 尾を ふって もぐる
    { if(cs > M.dawn - 60){ const k = sst((cs - M.dawn + 30) / 90), L = KJ.P.total; for(let i = -6; i <= 6; i++){ const p = at(L + 80, i * 16); glow(p.x, 3 + (6 - Math.abs(i)) * .7, p.z, 30, [1, .34, .04], .24 * k); glow(p.x, 14, p.z, 36, [.7, .18, .3], .14 * k); }
        const s = L + 2, u = sst((cs - (L - 62)) / 44), p = at(s + 14, -6); const dive = sst((cs - (L - 24)) / 20);
        const y = SEA - 3 + u * 3.6 - dive * 6.5, rx = dive * 1.15, yaw = p.yaw + .35; if(u > .02){ whale(p.x, y, p.z, yaw, rx, 1.2, 6); }
        splash(p.x, p.z, (dive - .25) * 1.5, 1.3, 90);
        if(cs > L - 8) for(let i = 0; i < 40; i++){ const f = (T * .14 + i / 40) % 1; D.push({m: ["kjDropA", "kjDropB", "kjDropC"][i % 3], x: p.x + Math.sin(i * 2.4) * (1 + f * 6), y: SEA + f * 10, z: p.z + Math.cos(i * 2.4) * (1 + f * 6), yaw: 0, sx: .8 * (1 - f), sy: .8 * (1 - f), sz: .8 * (1 - f)}); } } }
    // ---- 2026-12-24：ふやした 演出（くじらは そのまま）----
    const fade = (a, b, m) => sst((cs - a) / (m || 16)) * (1 - sst((cs - b) / (m || 16)));
    // くらげ：水から ふわりと うかんで 光る（はじめ〜子くじら、歌の ところ）
    for(let i = 0; i < 26; i++){ const sj = i < 14 ? M.shade - 6 + i * 9.5 : M.song - 4 + (i - 14) * 9; if(!near(sj, 90, 12)) continue;
        const p = at(sj, (i % 2 ? 1 : -1) * Math.max(6, (5.2 + hsh(i, 31) * 8) * pf)), ph = T * .55 + i * 1.7, y = SEA + .5 + (1 + Math.sin(ph)) * (1.2 + hsh(i, 32) * 1.6), sq = 1 + Math.sin(ph * 3) * .12, sc = .8 + hsh(i, 33) * .7;
        D.push({m: "kjJelly", x: p.x, y, z: p.z, yaw: i, sx: sc * sq, sy: sc * (2 - sq), sz: sc * sq}); glow(p.x, y, p.z, 2.4 * sc, [.7, .5, 1], .16); }
    // とびうお：船の まえを 弧を えがいて とびこえる
    { const k = fade(M.shade - 8, M.calf + 8); if(k > .02) for(let i = 0; i < 16; i++){ const f = (T * .42 + i * .137) % 1, dir = i % 8 < 4 ? 1 : -1, lat = dir * (-7.5 + 15 * f), s = cs + 11 + (i % 5) * 3.4, p = at(s, lat), y = SEA - .1 + Math.sin(f * Math.PI) * (1.8 + (i % 3) * .7);
            D.push({m: "kjFish", x: p.x, y, z: p.z, yaw: p.yaw + dir * Math.PI / 2, rx: -Math.cos(f * Math.PI) * .7, sx: k, sy: k, sz: k}); glow(p.x, y, p.z, .7, [.55, .9, 1], .3 * k); } }
    // イルカの 群れ：右（子くじらと はんたいがわ）を ならんで はねる
    { const k = fade(M.calf - 4, M.side + 6); if(k > .02) for(let i = 0; i < 5; i++){ const f = (T * .34 + i * .19) % 1, lat = (8.5 + (i % 2) * 3.2 + i * .35) * pf, s = cs + 7 + i * 3.1 + (f - .5) * 5, p = at(s, lat), y = SEA - 1.1 + Math.sin(f * Math.PI) * 3.1;
            D.push({m: "kjDolphin", x: p.x, y, z: p.z, yaw: p.yaw, rx: -Math.cos(f * Math.PI) * .75, sx: k, sy: k, sz: k}); if(f < .14 || f > .86){ for(let j = 0; j < 7; j++){ const a = j * .9, r = .35 + (j % 3) * .25; D.push({m: "kjDropA", x: p.x + Math.cos(a) * r, y: SEA + .15 + (j % 3) * .22, z: p.z + Math.sin(a) * r, yaw: 0, sx: .5 * k, sy: .8 * k, sz: .5 * k}); } } } }
    // 海がめ：こうらを 光らせて、大きな くじらと はんたいがわを 泳ぐ
    { const k = fade(M.side - 6, M.over + 6); if(k > .02) for(let i = 0; i < 3; i++){ const s = cs + 9 + i * 6.5 + Math.sin(T * .3 + i * 2) * 2, p = at(s, (6.6 + i * 2.6) * pf), sc = (1.05 - i * .18) * k;
            D.push({m: "kjTurtle", x: p.x, y: SEA + .12 + Math.sin(T * 1.1 + i) * .1, z: p.z, yaw: p.yaw - .1 + Math.sin(T * .5 + i) * .12, rz: Math.sin(T * 1.6 + i * 1.3) * .09, sx: sc, sy: sc, sz: sc}); glow(p.x, SEA + .7, p.z, 2.6 * sc, [.4, 1, .75], .15); } }
    // 灯台の あかり（ゆっくり まわる やわらかい 光。点滅は しない）
    { const sL = M.side + 52; if(near(sL, 160, 30)){ const p = at(sL, 25), a = T * .35; for(let i = 1; i <= 7; i++) glow(p.x + Math.cos(a) * i * 1.5, SEA + 9.05, p.z + Math.sin(a) * i * 1.5, 1.1 + i * .35, [1, .9, .55], .13 * (1 - i / 9)); glow(p.x, SEA + 9.05, p.z, 3.2, [1, .9, .55], .28); } }
    // オーロラ：くじらが 船を こえる ころから 空に カーテンのように ゆれる（ゆっくり）
    { const k = fade(M.over - 20, M.dawn - 10, 30); if(k > .02){ const col = [[0, .8, .36], [.05, .55, .85], [.42, .18, .85]];
        for(let i = 0; i < 34; i++){ const u = i / 33, p = at(cs + 112 + Math.sin(u * 5 + T * .12) * 12, -92 + u * 184), y = 30 + Math.sin(u * 7 + T * .3) * 6 + Math.sin(u * 17 - T * .2) * 2, c = col[Math.floor(u * 2.99)], sh = .82 + .18 * Math.sin(i * 1.3 + T * .5);
            D.push({s: "glow", x: p.x, y: y + 6, z: p.z, w: 6.5, h: 22, c, a: .4 * k * sh}); D.push({s: "glow", x: p.x, y: y + 14, z: p.z, w: 8, h: 24, c: [.34, .1, .8], a: .2 * k}); D.push({s: "glow", x: p.x, y: y - 3, z: p.z, w: 5, h: 7, c: [.1, .85, .5], a: .26 * k * sh}); } } }
    // 流れ星（ゆっくり、尾を ひく）
    { const k = fade(M.over - 10, M.song + 20); if(k > .02) for(let n = 0; n < 3; n++){ const f = (T * .23 + n * .37) % 1; if(f > .62) continue; const u = f / .62, base = at(cs + 110 + n * 14, -50 + n * 46);
            for(let j = 0; j < 9; j++){ const v = u - j * .022; if(v < 0) continue; glow(base.x - v * 34 + n * 6, 44 - v * 20 + n * 4, base.z, 1.5 - j * .14, [1, .96, .8], (.75 - j * .075) * k * Math.sin(u * Math.PI), "star"); } } }
    // 空へ のぼる ランタン（水の村から）
    { const k = fade(M.spout - 30, M.song + 40, 24); if(k > .02) for(let i = 0; i < 60; i++){ const f = (T * .045 + hsh(i, 41)) % 1, sL = M.spout + 8 + hsh(i, 42) * 90, p = at(sL, (i % 2 ? 1 : -1) * (13 + hsh(i, 43) * 24) * pf), y = SEA + 1 + f * 30, sway = Math.sin(T * .6 + i) * .8 * f, sc = k * sst((1 - f) * 5) * sst(f * 8);
            if(sc < .03) continue; D.push({m: "kjLant", x: p.x + sway, y, z: p.z, yaw: i, sx: sc, sy: sc, sz: sc}); glow(p.x + sway, y, p.z, 1.9, [1, .6, .2], .3 * sc); } }
    // 星座の くじら：歌の ところで、星が むすばれて 空に くじらが うかぶ
    { const k = sst((cs - M.song + 4) / 50) * (1 - sst((cs - M.dawn - 30) / 30)); if(k > .02){ const ST = [[-12, 0], [-9.5, 3.2], [-5, 4.8], [0, 4.6], [4.5, 3], [7.5, .6], [10, 1.8], [13.5, 5], [12.4, 1], [14.6, -1.6], [10.2, -.8], [7, -2], [2, -3.2], [-4, -3], [-9.5, -2], [-12, 0]];
            const o = at(cs + 88, pf < 1 ? -15 : -48), rx = Math.cos(o.yaw), rz = -Math.sin(o.yaw), Y = 19, mag = pf < 1 ? 1 : 1.5, pt = (q) => [o.x + rx * q[0] * mag, Y + q[1] * mag, o.z + rz * q[0] * mag], n = k * (ST.length - 1);
            for(let i = 0; i < ST.length - 1; i++){ if(i > n) break; const a = pt(ST[i]), b = pt(ST[i + 1]), part = Math.min(1, n - i); glow(a[0], a[1], a[2], 2.1 + Math.sin(T * 1.2 + i) * .15, [.85, .95, 1], .62, "star"); for(let j = 1; j < 10; j++){ const t = j / 10; if(t > part) break; glow(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, .5, [.55, .8, 1], .42); } }
            if(k > .9){ const e = pt([-7.6, 1.2]); glow(e[0], e[1], e[2], 2.4, [1, .9, .6], .5, "star"); } } }
    // 夜明け：海鳥が V字に なって 船と いっしょに 飛び、朝日が のぼって 水面に 光の 道が できる
    { const k = sst((cs - M.dawn + 6) / 24); if(k > .02){ const lead = cs + 27 + Math.sin(T * .16) * 3, drift = Math.sin(T * .11) * 3.5;
            for(let i = 0; i < 17; i++){ const row = Math.floor((i + 1) / 2), side = i % 2 ? 1 : -1, p = at(lead - row * .9, (drift + side * row * 1.5) * pf), y = SEA + 9.5 + row * .55 + Math.sin(T * 1.2 + i * .7) * .25, flap = .3 + Math.sin(T * 5.5 + i * .8) * .55, sc = 1.7 * k;
                D.push({m: "kjGull", x: p.x, y, z: p.z, yaw: p.yaw, sx: sc, sy: sc, sz: sc}); D.push({m: "kjGullWing", x: p.x, y, z: p.z, yaw: p.yaw, rz: flap, sx: sc, sy: sc, sz: sc}); D.push({m: "kjGullWing", x: p.x, y, z: p.z, yaw: p.yaw + Math.PI, rz: flap, sx: sc, sy: sc, sz: sc}); } } }
    { const u = sst((cs - M.dawn + 40) / 110); if(u > .01){ const end = KJ.P.total + 66, o = at(end, 16 * pf), y = SEA - 2.5 + u * 8.5, yw = Math.atan2(cam.eye[0] - o.x, cam.eye[2] - o.z);
            D.push({m: "kjSun", x: o.x, y, z: o.z, yaw: yw, sx: 1, sy: 1, sz: 1}); glow(o.x, y, o.z, 13, [.9, .42, .06], .3 * u); glow(o.x, y, o.z, 30, [.75, .28, .08], .16 * u);
            for(let j = 0; j < 22; j++){ const f = (j + .5) / 22, q = at(cs + 14 + (end - 8 - cs - 14) * f, 16 * pf * f + Math.sin(j * 2.7) * .9), w = (.9 + 3.4 * f) * (.8 + .2 * Math.sin(T * 1.3 + j));
                D.push({m: "kjGlint", x: q.x, y: SEA + .08, z: q.z, yaw: yw, sx: w * u, sy: 1, sz: 1 + f}); } } }
    // クリスマスの 時期は、星の つく ツリーの 小島が 2つ
    if(dfPeriod(g) === "christmas"){ for(const [sx, lat] of [[M.calf + 58, -21], [M.spout + 92, 19]]){ if(!near(sx, 130, 14)) continue; const p = at(sx, lat * pf); D.push({m: "kjIsle", x: p.x, y: SEA - .25, z: p.z, yaw: 0, sx: 1, sy: 1, sz: 1}); D.push({m: "kjXTree", x: p.x, y: SEA + .4, z: p.z, yaw: T * .12, sx: 1.25, sy: 1.25, sz: 1.25});
            glow(p.x, SEA + 5.2, p.z, 3.4, [1, .85, .3], .45, "star"); glow(p.x, SEA + 2.4, p.z, 6, [1, .8, .5], .14); } }
    // いつも：水面の 光の 粒が またたく
    for(let i = 0; i < 90; i++){ const s = Math.floor((cs - 10 + hsh(i, 21) * 90) / 90) * 90 + hsh(i, 22) * 90 + (i % 3 - 1) * 30, p = at(s, (i % 2 ? 1 : -1) * (4.6 + hsh(i, 23) * 22)); glow(p.x, SEA + .12, p.z, .25 + hsh(i, 24) * .3, [.6, .95, 1], Math.max(0, Math.sin(T * 1.6 + i * 2.1)) * .7); }
}
