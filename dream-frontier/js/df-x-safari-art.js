// ===== ふしぎサファリ・トレイン（かわと ジャングルを ぬける どうぶつ列車の たび）の 絵：コース・ぶたい・どうぶつ =====
//  2026-12-17 つくりなおし。きまった 1本の せんろを 5ふんかけて めぐる：のりば → ジャングル → おおきな かわ（みずの うえの せんろ）→ たきの うらの どうくつ
//   → ひろい サバンナ → ながい のぼり → ゆれる つりばし → ふしぎな たに（ダイブ）→ ジャンプ → みずうみ → ふんすいの たに → ほしぞらの ふしぎの もり → おまつりの ひろば。
//  ぜんぶ この ゲームの オリジナル（なまえも せりふも 場面も）。どうぶつは ほんものの どうぶつと、「ふしぎな どうぶつ」だけ。むし・とり・さかな・うさぎは ひとつも でない。
import {makePath} from "./df-path.js";
import {TAU, clamp, lerp, ease, rng} from "./df-xlib.js";
export const OX = 2600, OZ = 2600;          // ステージの げんてん（STAGES.safari.at と おなじ）
const DEG = Math.PI / 180;
// ---------- コース：[ゾーン, ながさ(m・10の ばいすう), まがり(度・+＝みぎ), たかさの かわり] ----------
const SEGS = [
    ["gate", 40, 0, 0],
    ["jungle", 30, 25, .5], ["jungle", 30, -50, .5], ["jungle", 30, 50, -.5], ["jungle", 20, -25, -.5],
    ["river", 40, -35, 1.0], ["river", 50, -40, 0], ["river", 40, 55, -1.0],
    ["falls", 30, 0, 0], ["falls", 30, 40, 0], ["falls", 30, -40, 0],
    ["savanna", 50, 40, 0], ["savanna", 50, -75, 0], ["savanna", 50, 35, 0],
    ["climb", 60, 0, 9.7],
    ["bridge", 50, 20, 0],
    ["canyon", 30, -40, -3], ["canyon", 30, 75, -3], ["canyon", 30, -65, -2.5], ["canyon", 30, 30, -.1],
    ["jump", 20, 0, 0],
    ["lake", 40, 20, -.45],
    ["geyser", 50, -35, .3], ["geyser", 50, 30, -.1],
    ["night", 40, 40, .6], ["night", 40, -65, .6], ["night", 40, 45, -1.2],
    ["fest", 30, -35, 0], ["fest", 40, 0, 0],
    ["exit", 30, 0, 0]
];
// ゾーン：[id, ひょうじ名, かんきょう]
export const ZN = [["gate", "乗り場", "day"], ["jungle", "ジャングルの入口", "jungle"], ["river", "大きな川", "river"], ["falls", "たきの うらの洞窟", "cave"], ["savanna", "広い サバンナ", "savanna"],
    ["climb", "長い のぼりざか", "savanna"], ["bridge", "揺れる つりばし", "canyon"], ["canyon", "不思議な たに", "canyon"], ["jump", "ジャンプ！", "canyon"], ["lake", "湖", "river"],
    ["geyser", "噴水の たに", "ember"], ["night", "星空の不思議の森", "night"], ["fest", "おまつりの広場", "fest"], ["exit", "出口", "fest"]];
let C = null;
export function course(){
    if(C) return C;
    const pts = [], zi = {}; let x = 0, z = 0, y = .35, yaw = 0, idx = 0; pts.push([OX, OZ, y]);
    for(const [zn, len, turn, dy] of SEGS){
        const n = len / 10; if(zi[zn] === undefined) zi[zn] = idx;
        for(let k = 0; k < n; k++){ yaw += turn * DEG / n; x += Math.sin(yaw) * 10; z += Math.cos(yaw) * 10; y += dy / n; pts.push([OX + x, OZ + z, y]); idx++; }
    }
    const per = 10, path = makePath(pts, false, per), Z = {}, ids = ZN.map((q) => q[0]);
    ids.forEach((id, i) => { const a = zi[id], b = i + 1 < ids.length ? zi[ids[i + 1]] : pts.length - 1; Z[id] = {id, name: ZN[i][1], env: ZN[i][2], s0: path.len[Math.min(path.len.length - 1, a * per)], s1: path.len[Math.min(path.len.length - 1, b * per)], i}; });
    C = {path, Z, total: path.total, list: ids.map((id) => Z[id])};
    return C;
}
export const zoneAtS = (s) => { const L = course().list; for(let i = L.length - 1; i >= 0; i--) if(s >= L[i].s0) return L[i]; return L[0]; };
export function pos(s, lat){   // みちの うえの 点（lat：みぎが +）
    const P = course().path, p = P.at(s), q = P.at(s + 1), yaw = Math.atan2(q[0] - p[0], q[2] - p[2]);
    return {x: p[0] + Math.cos(yaw) * (lat || 0), y: p[1], z: p[2] - Math.sin(yaw) * (lat || 0), yaw, pit: Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2]))};
}

// ---------- どうぶつ・のりもの・こどうぐ ----------
export function buildModels(K){
    const {box, cyl, sph} = K.h, M = (n) => K.h.model(n).prims;
    const eyes = (P, y, z, dx, r) => { sph(P, -dx, y, z, r, "#1d1a2a", 1.15, 5); sph(P, dx, y, z, r, "#1d1a2a", 1.15, 5); sph(P, -dx + r * .3, y + r * .4, z + r * .7, r * .35, "#ffffff", 1, 4); sph(P, dx + r * .3, y + r * .4, z + r * .7, r * .35, "#ffffff", 1, 4); };
    const legs4 = (P, c, dx, dz, h, r) => { for(const [lx, lz] of [[-dx, -dz], [dx, -dz], [-dx, dz], [dx, dz]]) cyl(P, lx, 0, lz, r * .8, r, h, c, 6); };
    // きりん
    { const P = M("sf_giraffe"), c = "#f4c84e", sp = "#b8742a"; sph(P, 0, 2.5, 0, 1.0, c, .8, 9); sph(P, 0, 2.5, -.8, .85, c, .8, 8); legs4(P, c, .45, .8, 2.1, .2); cyl(P, 0, 2.6, .9, .26, .42, 2.2, c, 8); sph(P, 0, 4.95, 1.05, .42, c, .95, 8); sph(P, 0, 4.82, 1.4, .26, "#f0d8a0", .85, 7);
        eyes(P, 5.05, 1.34, .2, .07); for(const s of [-1, 1]){ cyl(P, s * .16, 5.25, 1.0, .05, .07, .4, "#8a5a2a", 5); sph(P, s * .16, 5.68, 1.0, .09, "#6a3a1a", 1, 5); sph(P, s * .38, 5.1, .9, .12, c, 1.4, 5); }
        cyl(P, 0, 2.4, -1.7, .03, .06, 1.4, c, 4); sph(P, 0, 2.2, -1.7, .12, "#6a3a1a", 1.4, 5);
        for(const [a, b, d] of [[.5, 2.7, .1], [-.5, 2.5, -.5], [.3, 2.3, -.9], [-.4, 2.9, .4], [0, 3.4, .95], [.15, 4.0, .98], [-.15, 3.7, .92]]) sph(P, a, b, d, .16, sp, .8, 5); }
    // ぞう
    { const P = M("sf_elephant"), c = "#9aa8c8", d = "#7e8cac"; sph(P, 0, 2.1, 0, 1.5, c, .9, 10); sph(P, 0, 2.5, 1.5, 1.0, c, 1, 9); legs4(P, d, .85, .9, 1.5, .42); for(const s of [-1, 1]){ sph(P, s * 1.15, 2.75, 1.35, .7, "#b6c0dc", 1.05, 8); sph(P, s * 1.2, 2.75, 1.38, .45, "#e8b0c0", 1, 6); cyl(P, s * .34, 1.6, 2.4, .06, .12, .9, "#fff4d8", 5); }
        cyl(P, 0, 1.5, 2.3, .2, .34, 1.5, c, 8); cyl(P, 0, .8, 2.75, .14, .2, 1.0, c, 7); sph(P, 0, .72, 2.95, .17, d, 1, 6); eyes(P, 3.0, 2.38, .42, .09); sph(P, 0, 2.3, -1.5, .24, d, 1, 5); }
    // ライオン（おとな・こども）
    const lion = (n, sc, mane) => { const P = M(n), c = "#e8b060"; sph(P, 0, 1.1 * sc, 0, .9 * sc, c, .75, 9); sph(P, 0, 1.15 * sc, .95 * sc, .7 * sc, mane, 1, 9); sph(P, 0, 1.1 * sc, 1.1 * sc, .55 * sc, c, 1, 8); sph(P, 0, .95 * sc, 1.6 * sc, .24 * sc, "#f4d098", .8, 7);
        sph(P, 0, 1.1 * sc, 1.82 * sc, .07 * sc, "#3a2a2a", 1, 4); eyes(P, 1.3 * sc, 1.58 * sc, .22 * sc, .07 * sc); for(const s of [-1, 1]) sph(P, s * .38 * sc, 1.72 * sc, 1.0 * sc, .17 * sc, c, 1, 6);
        legs4(P, c, .42 * sc, .6 * sc, .9 * sc, .2 * sc); cyl(P, 0, .8 * sc, -1.0 * sc, .06 * sc, .1 * sc, .95 * sc, c, 5, 0); sph(P, 0, .78 * sc, -1.05 * sc, .22 * sc, "#c07a30", 1.3, 6); };
    lion("sf_lion", 1, "#b86a2a"); lion("sf_cub", .55, "#e8a050");
    // かば（くち とじ／あけ）
    const hippo = (n, open) => { const P = M(n), c = "#a58aba"; sph(P, 0, .5, 0, 1.4, c, .62, 10); sph(P, 0, .55, 1.5, .85, c, .75, 9); sph(P, 0, .35, 2.15, .6, "#c2a8d4", .7, 8);
        for(const s of [-1, 1]){ sph(P, s * .35, .8, 2.4, .1, "#6a4a7a", 1, 5); sph(P, s * .5, 1.18, 1.35, .17, c, 1, 6); sph(P, s * .56, 1.06, 1.45, .13, "#d8b8e0", 1, 5); } eyes(P, 1.02, 1.82, .42, .1);
        if(open){   // くちを あけた かお（2026-12-25：よこに ずれて いたので まんなかに。下あごは 下へ ひらき、歯は 2本）
            box(P, 0, -.2, 2.3, .96, .3, .9, c, 0, .42, 0); box(P, 0, .02, 2.28, .84, .14, .86, "#ff8aa0", 0, .3, 0); box(P, 0, .1, 2.5, .8, .42, .3, "#c24a6a", 0, 0, 0); for(const s of [-1, 1]) box(P, s * .24, .02, 2.62, .13, .2, .1, "#fff0e0", 0, .3, 0); } };
    hippo("sf_hippo", false); hippo("sf_hippoO", true);
    // さる
    { const P = M("sf_monkey"), c = "#8a5a3a"; sph(P, 0, .6, 0, .42, c, 1.1, 8); sph(P, 0, 1.2, .08, .32, c, 1, 8); sph(P, 0, 1.14, .3, .2, "#f0c8a0", .9, 6); eyes(P, 1.26, .3, .1, .05); for(const s of [-1, 1]){ sph(P, s * .3, 1.3, .0, .12, "#f0c8a0", 1, 5); box(P, s * .52, .4, .1, .1, .5, .12, c, 0, 0, s * -.3); box(P, s * .2, 0, .15, .14, .36, .26, c); }
        cyl(P, 0, .2, -.45, .05, .07, .8, c, 5); sph(P, 0, .98, -.5, .09, c, 1, 5); }
    // モコモコ（ふしぎな ふわふわ）：もも／ミント／むらさき／あか
    const fluffy = (n, c, c2) => { const P = M(n); for(const [x, y, z, r] of [[0, .8, 0, .72], [-.45, .7, .1, .5], [.45, .7, .1, .5], [0, 1.2, -.1, .5], [.0, .6, -.5, .5], [0, 1.0, .5, .45]]) sph(P, x, y, z, r, c, 1, 8);
        sph(P, 0, .95, .78, .3, c2, .95, 7); eyes(P, 1.0, .98, .13, .055); sph(P, 0, .84, 1.06, .05, "#c85a7a", 1, 4); for(const s of [-1, 1]){ sph(P, s * .16, 1.36, .5, .12, c2, 1.4, 5); box(P, s * .3, 0, .3, .16, .34, .18, c2); box(P, s * .3, 0, -.3, .16, .34, .18, c2); } };
    fluffy("sf_fluf", "#ffc8dc", "#ff9ab8"); fluffy("sf_flufM", "#b8f0d8", "#7ad8b0"); fluffy("sf_flufL", "#d8c8ff", "#a890f0"); fluffy("sf_flufR", "#ff9a7a", "#ff6a4a");
    // くもひつじ（そらを ういている）
    { const P = M("sf_cloudy"); for(const [x, y, z, r] of [[0, .9, 0, .8], [-.6, .75, 0, .55], [.6, .75, 0, .55], [.1, 1.4, -.1, .5], [0, .55, -.2, .6]]) sph(P, x, y, z, r, "#ffffff", .9, 8); sph(P, 0, .9, .78, .4, "#f4f0ff", 1, 7); eyes(P, .98, 1.1, .16, .06); sph(P, 0, .8, 1.14, .07, "#ff7a9a", 1, 4); for(let k = 0; k < 5; k++) sph(P, 0, .35 - k * .02, -.9 - k * .4, .22 - k * .02, ["#ff7a9a", "#ffc24a", "#7aff9a", "#7acaff", "#c88aff"][k], 1, 5); }
    // ほしじか（ひかる つの）
    { const P = M("sf_stag"), c = "#a888c8"; sph(P, 0, 1.5, 0, .75, c, .85, 8); sph(P, 0, 1.4, -.6, .6, c, .85, 8); legs4(P, "#8a6aaa", .32, .6, 1.3, .12); cyl(P, 0, 1.6, .7, .13, .22, 1.0, c, 7); sph(P, 0, 2.72, .9, .3, c, 1, 8); sph(P, 0, 2.6, 1.18, .15, "#f0d8ff", .9, 6); eyes(P, 2.8, 1.12, .14, .05);
        for(const s of [-1, 1]){ cyl(P, s * .18, 2.92, .86, .03, .06, .55, "#ffe27a", 5); for(const [dy, dx] of [[.25, .22], [.45, .32], [.6, .2]]) sph(P, s * (.18 + dx), 2.92 + dy, .86, .09, "#fff4a0", 1, 5); sph(P, s * .4, 2.8, .8, .14, c, 1.5, 5); }
        for(let k = 0; k < 7; k++) sph(P, Math.sin(k * 2.4) * .5, 1.7 + Math.cos(k * 1.7) * .25, Math.cos(k * 2.4) * .5 - .1, .07, "#ffe9a0", 1, 4); }
    // ねこ（ほしの しっぽ）・ねずみ
    { const P = M("sf_cat"), c = "#e8dcf8", d = "#c8b4ec";   // ねこ（ふわふわ やさしい かお。おおきな めと ピンクの はな）
        sph(P, 0, .55, 0, .52, c, .85, 9); sph(P, 0, .5, .12, .36, "#fff6ff", .8, 7); sph(P, 0, 1.0, .46, .42, c, 1, 9);
        for(const s of [-1, 1]){ cyl(P, s * .24, 1.3, .44, 0, .15, .3, c, 4); cyl(P, s * .24, 1.31, .5, 0, .09, .2, "#ffb0c8", 4); box(P, s * .2, 0, .25, .15, .32, .2, d); box(P, s * .2, 0, -.25, .15, .32, .2, d); box(P, s * .27, .92, .8, .26, .01, .01, "#ffffff", .15 * s, 0, 0); box(P, s * .27, .86, .8, .26, .01, .01, "#ffffff", -.15 * s, 0, 0); sph(P, s * .3, .88, .72, .07, "#ffc0d0", .7, 4); }
        eyes(P, 1.08, .8, .15, .1); sph(P, 0, .93, .86, .05, "#ff8aa8", 1, 4); box(P, -.08, .84, .87, .16, .025, .02, "#c0506a");
        cyl(P, 0, .5, -.55, .06, .1, .85, c, 6); sph(P, 0, 1.38, -.55, .12, "#ffe27a", 1, 5); }
    { const P = M("sf_mouse"), c = "#c8c0d8"; sph(P, 0, .22, 0, .2, c, .9, 7); sph(P, 0, .3, .2, .13, c, 1, 6); for(const s of [-1, 1]) sph(P, s * .09, .44, .14, .09, "#ffb0c4", 1, 5); sph(P, 0, .28, .33, .03, "#ff7a9a", 1, 4); eyes(P, .34, .28, .06, .02); cyl(P, 0, .1, -.2, .01, .02, .4, "#ffb0c4", 4); }
    // きのこ・いし（ひかる）は ぶたいに ちょくせつ ならべる。ここは のりもの：
    // ガイド（きいろい ぼうしの おねえさん／きがえた おにいさん）
    const guide = (n, top, hat, hair) => { const P = M(n); box(P, -.12, 0, 0, .16, .46, .2, "#6a5a3a"); box(P, .12, 0, 0, .16, .46, .2, "#6a5a3a"); box(P, 0, .44, 0, .46, .52, .3, top); box(P, -.33, .5, 0, .12, .42, .14, top, 0, 0, .2); box(P, .33, .5, 0, .12, .42, .14, top, 0, 0, -.2); sph(P, 0, 1.2, 0, .3, "#ffd5b0", 1, 9); sph(P, 0, 1.26, -.05, .31, hair, .9, 9);
        eyes(P, 1.2, .26, .1, .045); box(P, 0, 1.06, .28, .09, .025, .02, "#c0402a"); cyl(P, 0, 1.46, 0, .46, .5, .05, hat, 12); cyl(P, 0, 1.5, 0, .26, .3, .22, hat, 10); };
    guide("sf_guideF", "#f0a840", "#e8d8a0", "#5a3a22"); guide("sf_guideM", "#5aa06a", "#c8a870", "#2a2a3a");
    // のりもの（まえの はんぶんだけ：のっている ひとの めの したに みえる）
    { const P = M("sf_car"), wd = "#8a5a2a", rd = "#d84a3a"; box(P, 0, .1, 0, 1.8, .16, 3.4, "#5a3a1a"); for(const s of [-1, 1]){ box(P, s * .9, .26, 0, .1, .6, 3.4, wd); box(P, s * .94, .86, 0, .08, .06, 3.4, "#ffd24a"); sph(P, s * .86, .7, 1.7, .13, "#fff2b0", 1, 6); }
        box(P, 0, .26, 1.72, 1.9, .5, .12, rd); sph(P, 0, .5, 2.3, .5, rd, .8, 10); sph(P, 0, .5, 2.72, .2, "#fff2b0", 1, 7); box(P, 0, .3, -1.5, 1.7, .5, .1, wd); }
    // おちる いた・かんばん・ふえ
    { const P = M("sf_plank"); box(P, 0, 0, 0, 1.6, .12, .38, "#8a5a2a"); box(P, -.5, .12, 0, .1, .04, .3, "#5a3a1a"); }
}

// ---------- ぶたい ----------
export function buildStage(K){
    const {box, cyl, sph, pln} = K.h, L = K.mk("safari", {tex: "grass", cloudA: .72, glowTint: [.74, .74, .74, .74], water: true, waterA: .8}), S = L.solid, G = L.ground, GL = L.glow, CL = L.cloud, WT = L.water;
    const rnd = rng(24681), pick = (a) => a[(rnd() * a.length) | 0], R_ = (a, b) => a + rnd() * (b - a);
    const Cs = course(), P = Cs.path, Z = Cs.Z, DOLLS = [], FIND = [];
    const W = (s, lat) => pos(s, lat);
    const bx = (Q, s, lat, y, w, h, d, c, ry, rx, rz) => { const p = W(s, lat); box(Q, p.x, y, p.z, w, h, d, c, ry === undefined ? p.yaw : ry, rx || 0, rz || 0); };
    const cy_ = (Q, s, lat, y, rt, rb, h, c, sg) => { const p = W(s, lat); cyl(Q, p.x, y, p.z, rt, rb, h, c, sg || 8); };
    const sp_ = (Q, s, lat, y, r, c, sy, sg) => { const p = W(s, lat); sph(Q, p.x, y, p.z, r, c, sy || 1, sg || 7); };
    const doll = (m, s, lat, o) => { o = o || {}; const p = W(s, lat); DOLLS.push(Object.assign({m, s, lat, wx: p.x, wz: p.z, y: p.y * 0, an: "idle", sc: 1, ph: rnd() * TAU, face: "track", py: 0}, o)); if(o.find) FIND.push(DOLLS.length - 1); };
    const sc_ = (z0, z1, step, l0, l1, fn) => { for(let s = z0 + R_(0, step); s < z1; s += R_(step * .6, step * 1.4)){ const side = rnd() < .5 ? -1 : 1, lat = side * R_(l0, l1); fn(s, lat, side); } };
    const lamp = (s, lat, y, c) => { sp_(GL, s, lat, y, .22, c, 1, 6); };
    // ---- 大きな ちめん＋ゾーンごとの いろ ----
    const mid = P.at(Cs.total / 2); pln(G, mid[0], 0, mid[2], 1500, 1500, "#4a8a3a", 150, 150);
    const GC = {gate: "#6aa84a", jungle: "#2f7a36", river: "#5aa04a", falls: "#3a6a5a", savanna: "#c8b04a", climb: "#b8a048", bridge: "#8a6a42", canyon: "#7a5a3a", jump: "#6a5a4a", lake: "#4a9a6a", geyser: "#6a3a2a", night: "#1e2a4a", fest: "#4a9a5a", exit: "#4a9a5a"};
    for(const z of Cs.list) for(let s = z.s0; s < z.s1 + 12; s += 12){ const p = W(s, 0); pln(G, p.x, .02 + z.i * .001, p.z, 46, 46, GC[z.id], 7, 7); }
    // ---- みず（かわ・たき・みずうみ・たに）----
    const stripe = (s0, s1, w, y, c, lat) => { for(let s = s0; s < s1; s += 6){ const p = W(s, lat || 0), q = W(s + 6.5, lat || 0); box(WT, (p.x + q.x) / 2, y, (p.z + q.z) / 2, w, .1, Math.hypot(q.x - p.x, q.z - p.z) + .6, c, Math.atan2(q.x - p.x, q.z - p.z)); } };
    stripe(Z.river.s0 - 14, Z.falls.s0 + 12, 34, .1, "#4ab0e8"); stripe(Z.falls.s0 - 6, Z.falls.s0 + 16, 28, .1, "#6ac8f0");
    stripe(Z.bridge.s0 - 6, Z.canyon.s1 + 6, 16, .1, "#5ac0e8");
    for(let s = Z.lake.s0 - 6; s < Z.lake.s1 + 10; s += 8){ const p = W(s, 0); box(WT, p.x, .9, p.z, 44, .1, 9, "#58c8f0", W(s, 0).yaw); }
    // ---- レール ----
    const gap0 = Z.jump.s0 + .5, gap1 = Z.jump.s1 - .5, plank = (s) => s > gap0 && s < gap1;
    for(let s = 1; s < Cs.total - 1; s += 1){
        if(plank(s)) continue;
        const a = P.at(s - .5), b = P.at(s + .5), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), pit = Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2])), my = (a[1] + b[1]) / 2, mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, c = Math.cos(yaw), sn = Math.sin(yaw);
        for(const sd of [-1, 1]){ box(S, mx + c * sd * .62, my - .06, mz - sn * sd * .62, .12, .14, 1.08, "#d8d8e4", yaw, -pit); }
        if(Math.floor(s) % 2 === 0) box(S, mx, my - .14, mz, 1.9, .09, .24, "#6a4220", yaw, -pit);
        const zz = zoneAtS(s).id; if(my > 1.1 && Math.floor(s) % 5 === 0 && zz !== "lake"){ for(const sd of [-1, 1]){ cyl(S, mx + c * sd * .95, 0, mz - sn * sd * .95, .12, .17, my - .2, zz === "river" ? "#8a6a42" : "#7a5230", 6); } if(Math.floor(s) % 10 === 0) box(S, mx, my * .5, mz, 2.2, .14, .16, "#6a4220", yaw, 0, 0); }
        if(zz === "lake" || zz === "river") if(Math.floor(s) % 6 === 0 && my > .45) box(S, mx, my - .3, mz, 3.0, .16, 1.0, "#a8743a", yaw);   // ういた どうだい（ポンツーン）
    }
    // りょうがわの ガード（ちかづきすぎ ふせぎ）は のりばだけ。ほかは けしきを みせる。
    // ---- ゆれる つりばし（となりの ひとの わたる つりばし：いたが おちる）----
    const BR = Z.bridge.s0 + 6, BE = Z.bridge.s1 - 6;
    for(let s = BR; s < BE; s += 1.2){ const k = Math.round((s - BR) / 1.2); if(k % 11 === 4) continue; bx(S, s, 4.2, P.at(s)[1] - .2, 1.7, .1, .5, "#9a6a34", W(s, 4.2).yaw); }
    for(const sd of [-1, 1]) for(let s = BR; s < BE; s += 3) bx(S, s, 4.2 + sd * .85, P.at(s)[1] + .6, .07, .07, 3.1, "#e8d8a8");
    for(const s of [BR - 1, BE + 1]) for(const sd of [-1, 1]) cy_(S, s, 4.2 + sd * .9, 0, .18, .26, P.at(s)[1] + 1.2, "#6a4a2a", 6);
    // ---- いりぐち（ステーション）----
    { const z = Z.gate; for(const sd of [-1, 1]){ for(let k = 0; k < 6; k++) cy_(S, 6 + k * 6, sd * 4.2, 0, .14, .2, 3.9, "#8a5a2a", 6); }   /* 屋根は つなぎトンネル（天井は 目の 2m上）より 上 */
        bx(S, 21, 0, 3.9, 8, .3, 40, "#c8503a"); bx(S, 21, 0, 4.2, 8.6, .14, 40, "#fff0c0"); for(let k = 0; k < 8; k++) bx(S, 3 + k * 5, 0, 3.9, 7.8, .5, .4, k % 2 ? "#ffd24a" : "#ff7a5a", undefined, 0, 0);
        bx(S, 21, 0, .2, 6.2, .2, 40, "#a8a8b8"); for(let k = 0; k < 4; k++){ bx(S, 8 + k * 8, -4.6, 0, 2.2, 1.2, 2.2, "#8a5a2a"); sp_(S, 8 + k * 8, -4.6, 1.5, .8, ["#2f9a46", "#e8584a", "#f4c84a", "#5a9ae8"][k], 1, 8); }
        // もん（おおきな アーチ）
        for(const sd of [-1, 1]){ cy_(S, 2, sd * 4.6, 0, .5, .6, 8.4, "#7a4a22", 8); sp_(S, 2, sd * 4.6, 8.9, .8, "#2f9a46", 1.1, 8); } bx(S, 2, 0, 8.0, 10.2, .9, .9, "#e8c84a"); for(let k = 0; k < 9; k++) sp_(GL, 2, -4 + k, 9.0, .2, HCOL[k % HCOL.length], 1, 5);
        for(let k = 0; k < 3; k++) doll(["sp_kidA", "sp_kidB", "sp_kidC"][k], 14 + k * 7, (k % 2 ? 1 : -1) * 6.5, {an: k % 2 ? "wave" : "hop", sc: 1.15, face: "car"}); }
    // ---- ジャングル ----
    { const z = Z.jungle;
        sc_(z.s0 - 8, z.s1 + 6, 3.2, 4.4, 17, (s, lat) => { const h = R_(7, 13); cy_(S, s, lat, 0, .3, .5, h * .7, "#6a4a2a", 7); for(let k = 0; k < 3; k++) sp_(S, s + R_(-1, 1), lat + R_(-1, 1), h * R_(.7, 1), R_(2.4, 3.8), pick(["#2f8a3a", "#3aa046", "#238030"]), .7, 8); });
        sc_(z.s0, z.s1, 2.2, 3.8, 12, (s, lat) => { const p = W(s, lat); for(let k = 0; k < 5; k++){ const a = k / 5 * TAU; box(S, p.x + Math.cos(a) * .5, .5, p.z + Math.sin(a) * .5, 1.5, .1, .5, "#3aa84a", a, .6, 0); } });   // おおきな はっぱ
        for(let s = z.s0 + 4; s < z.s1; s += 9) for(const sd of [-1, 1]){ cy_(S, s, sd * R_(3.5, 5), 3, .03, .05, 5, "#2a6a2a", 4); }   // つる
        for(let k = 0; k < 22; k++){ const s = R_(z.s0, z.s1), lat = (k % 2 ? 1 : -1) * R_(4, 9), c = pick(["#ff6a9a", "#ffd24a", "#ff8a4a", "#c88aff"]); sp_(GL, s, lat, .5, .22, c, 1, 5); cy_(S, s, lat, 0, .02, .04, .5, "#2a8a2a", 4); }   // ひかる はな
        for(let k = 0; k < 4; k++){ const s = z.s0 + 20 + k * 22, lat = (k % 2 ? 1 : -1) * 5.2; cy_(S, s, lat, 0, .3, .45, 4.0, "#6a4a2a", 7); sp_(S, s, lat, 4.6, 2.4, "#2f8a3a", .8, 8); doll("sf_monkey", s, lat, {y: 4.1, an: "swing", sc: 1.3, find: k < 2 ? "さる" : 0}); }
        for(let k = 0; k < 3; k++) doll(["sf_fluf", "sf_flufM", "sf_flufL"][k], z.s0 + 14 + k * 30, (k % 2 ? 1 : -1) * 9, {an: "peek", sc: 1.2}); }
    // ---- おおきな かわ ----
    { const z = Z.river;
        sc_(z.s0 - 6, z.s1, 7, 21, 28, (s, lat) => { cy_(S, s, lat, 0, .5, .8, R_(6, 10), "#7a4a22", 7); sp_(S, s, lat, R_(9, 11), 3, "#2f9a46", .75, 8); });
        for(let k = 0; k < 26; k++){ const s = R_(z.s0, z.s1), lat = (rnd() < .5 ? -1 : 1) * R_(8, 16); sp_(S, s, lat, .08, R_(.9, 1.6), "#7a8a98", .4, 7); }   // かわの いし
        for(let k = 0; k < 18; k++){ const s = R_(z.s0, z.s1), lat = (rnd() < .5 ? -1 : 1) * R_(6, 14); for(let q = 0; q < 3; q++) cy_(S, s + q * .4, lat + q * .3, 0, .03, .05, R_(1.2, 2), "#4aa04a", 4); sp_(S, s, lat, 1.8, .16, "#7a4a22", 1.6, 5); }   // がま（ほ）
        [[z.s0 + 26, -8.5, "sf_hippo", 1.0], [z.s0 + 40, 9.5, "sf_hippo", 1.2], [z.s0 + 58, -6.2, "sf_hippo", 1.0], [z.s0 + 78, 7.2, "sf_hippoO", 1.15], [z.s0 + 96, -9.5, "sf_hippo", 1.3], [z.s0 + 110, 8.5, "sf_hippo", 1.1]].forEach(([s, lat, m, sc], i) => doll(m, s, lat, {y: -.12, an: "wallow", sc, find: i === 0 ? "かば" : i === 3 ? "あくびを する かば" : 0}));
        doll("sf_cloudy", z.s0 + 70, 5, {y: 5.2, an: "float", sc: 1.3, find: "くもひつじ"}); doll("sf_cloudy", z.s0 + 100, 13, {y: 6.8, an: "float", sc: 1.0});
        for(let s = z.s0 + 12; s < z.s1 - 8; s += 14) for(const sd of [-1, 1]) lamp(s + (sd > 0 ? 7 : 0), sd * 1.5, 2.2, "#ffe27a"); }
    // ---- たきの うらの どうくつ ----
    { const z = Z.falls, FX = z.s0 + 10;
        // たき（みずの カーテン）＋ うえの がけ
        for(let k = -7; k <= 7; k++){ bx(WT, FX, k * 1.6, .2, 1.7, 12, .45, k % 2 ? "#a8e4ff" : "#d8f4ff", undefined, 0, 0); } for(let k = -7; k <= 7; k++) sp_(GL, FX, k * 1.6, 12.4, .9, "#ffffff", .5, 6);
        for(const sd of [-1, 1]){ for(let k = 0; k < 4; k++) bx(S, FX, sd * (13 + k * 3.4), 0, 3.8, 14 + k * 2, 5, pick(["#6a6a7a", "#5a5a6a", "#7a7a8a"]), R_(0, 1)); }
        bx(S, FX, 0, 12.6, 30, 6, 6, "#5a5a6a");
        for(let k = 0; k < 12; k++){ const a = rnd() * TAU; sp_(GL, FX + R_(-1, 2), R_(-11, 11), R_(.2, 1.4), R_(.5, 1.2), "#e8faff", .6, 5); }   // しぶき
        // どうくつ：てんじょう・かべ
        const c0 = FX + 8, c1 = z.s1 + 6;
        for(let s = c0; s < c1; s += 4){ for(const sd of [-1, 1]){ bx(S, s, sd * 7, 0, 5, R_(7, 11), 4.4, pick(["#3a4a5a", "#2e3e4e", "#44546a"]), undefined, 0, 0); } bx(S, s, 0, 8.6, 17, 2, 4.4, "#34445a"); }
        for(let s = c0; s < c1; s += 2.6){ const lat = R_(-5, 5); if(Math.abs(lat) < 1.4) continue; cyl(S, W(s, lat).x, R_(5.5, 7.6), W(s, lat).z, .02, R_(.2, .4), R_(1.2, 2.8), "#566a7a", 5); }   // つらら（いわ）
        for(let k = 0; k < 40; k++){ const s = R_(c0, c1), lat = (rnd() < .5 ? -1 : 1) * R_(3.2, 6.2), c = pick(["#6af0ff", "#b88aff", "#ff8ad8", "#8affc0"]), h = R_(.8, 2.6), p = W(s, lat); cyl(GL, p.x, 0, p.z, 0, R_(.2, .4), h, c, 5); cyl(GL, p.x + .3, 0, p.z + .2, 0, .2, h * .7, c, 5); }   // ひかる クリスタル
        for(let k = 0; k < 26; k++){ const s = R_(c0, c1), lat = (rnd() < .5 ? -1 : 1) * R_(2.8, 6), c = pick(["#6aa8ff", "#ff8ac8", "#8aff9a"]), p = W(s, lat); cyl(S, p.x, 0, p.z, .06, .09, R_(.5, 1.1), "#e8e0d0", 5); sph(GL, p.x, R_(.9, 1.4), p.z, R_(.3, .55), c, .6, 7); }   // ひかる きのこ
        doll("sf_mouse", c0 + 26, 3.1, {y: .3, an: "peek", sc: 1.8, find: "小さな ねずみ"}); doll("sf_cat", c0 + 46, -3.4, {y: .3, an: "idle", sc: 1.3, find: "星の しっぽの猫"}); doll("sf_flufM", c0 + 36, -3.8, {an: "hop", sc: 1}); doll("sf_flufL", c0 + 58, 3.9, {an: "peek", sc: 1}); }
    // ---- ひろい サバンナ ----
    { const z = Z.savanna;
        for(let k = 0; k < 7; k++){ const s = z.s0 + 12 + k * 20, lat = (k % 2 ? 1 : -1) * R_(13, 20); cy_(S, s, lat, 0, 1.4, 2.0, 7.5, "#b8825a", 10); for(let q = 0; q < 5; q++){ const a = q / 5 * TAU, p = W(s, lat); box(S, p.x + Math.cos(a) * 1.8, 7.2, p.z + Math.sin(a) * 1.8, .5, 3.4, .5, "#9a6a46", a, .6, 0); sph(S, p.x + Math.cos(a) * 3.4, 10, p.z + Math.sin(a) * 3.4, 1.6, "#4aa040", .7, 7); } }   // バオバブ
        sc_(z.s0, z.s1, 3, 5, 24, (s, lat) => { const p = W(s, lat); for(let k = 0; k < 4; k++) cyl(S, p.x + R_(-.5, .5), 0, p.z + R_(-.5, .5), 0, .08, R_(.7, 1.3), pick(["#d8c060", "#c8aa4a", "#e8d070"]), 4); });   // たかい くさ
        for(let k = 0; k < 9; k++){ const s = z.s0 + 8 + k * 16, lat = (k % 2 ? -1 : 1) * R_(11, 22); sph(S, W(s, lat).x, .6, W(s, lat).z, R_(1.4, 2.6), "#9a8a7a", .55, 7); }
        { const p = W(z.s0 + 175, 70); sph(GL, p.x, 30, p.z, 7, "#ffb04a", 1, 14); sph(GL, p.x, 30, p.z, 10, "#ff9a4a", 1, 12); }   // ゆうひ（とおく）
        // どうぶつ：きりん（ならんで はしる）・ぞうの みずあび・ライオン・モコモコ
        doll("sf_giraffe", z.s0 + 20, -14, {an: "graze", sc: 1.2, find: "きりん"}); doll("sf_giraffe", z.s0 + 28, -17, {an: "idle", sc: .9});
        for(let k = 0; k < 3; k++) doll("sf_giraffe", z.s0 + 40 + k * 7, 9 + k * 1.2, {an: "run", sc: 1.0 + k * .08, run: 1, find: 0});
        { const ps = z.s0 + 78; stripe(ps - 22, ps + 20, 12, .1, "#5ac4ee", 13); doll("sf_elephant", ps, 13, {an: "spray", sc: 1.15, find: "ぞう", spr: 1}); doll("sf_elephant", ps + 12, 15, {an: "bath", sc: .8}); doll("sf_elephant", ps - 10, 14, {an: "idle", sc: .95}); }
        { const s = z.s0 + 108; sph(S, W(s, -5.2).x, .6, W(s, -5.2).z, 1.9, "#a89a88", .55, 8); sph(S, W(s + 3, -9.6).x, 1.0, W(s + 3, -9.6).z, 1.5, "#9a8c7a", .7, 8); doll("sf_lion", s, -5.2, {y: 1.1, an: "idle", sc: 1.1, find: "ライオン"}); doll("sf_cub", s + 2, -9.6, {y: 1.6, an: "yawn", sc: 1.3, find: "ライオンの こども"}); doll("sf_cub", s - 3, -10.2, {y: .3, an: "idle", sc: 1.2}); }
        for(let k = 0; k < 7; k++){ const m = ["sf_fluf", "sf_flufM", "sf_flufL", "sf_fluf", "sf_flufM", "sf_flufL", "sf_fluf"][k]; doll(m, z.s0 + 118 + k * 4, (k % 2 ? 1 : -1) * R_(6, 10), {an: "hop", sc: 1.2, find: k === 3 ? "モコモコ" : 0}); } }
    // ---- ながい のぼり ----
    { const z = Z.climb; for(let s = z.s0 + 2; s < z.s1; s += 2) bx(GL, s, 0, P.at(s)[1] - .02, .34, .05, .5, "#ffe27a", W(s, 0).yaw);
        for(let s = z.s0; s < z.s1; s += 10) for(const sd of [-1, 1]){ lamp(s, sd * 2, P.at(s)[1] + 2.0, "#fff2b0"); }
        for(let k = 0; k < 6; k++){ const s = z.s0 + 6 + k * 9, lat = (k % 2 ? 1 : -1) * R_(9, 15); sph(S, W(s, lat).x, 3 + k * .6, W(s, lat).z, R_(2.6, 4), pick(["#b09060", "#a08050"]), .8, 7); }
        doll("sf_cloudy", z.s0 + 40, 9, {y: P.at(z.s0 + 40)[1] + 2.5, an: "float", sc: 1.1}); }
    // ---- つりばし・ふしぎな たに ----
    { const z0 = Z.bridge.s0, z1 = Z.canyon.s1;
        for(let s = z0 - 12; s < z1 + 10; s += 5){ for(const sd of [-1, 1]){ const h = P.at(s)[1] + R_(5, 10), lat = sd * R_(7.5, 10.5); bx(S, s, lat, 0, R_(4, 6), h, 6, pick(["#a8643a", "#9a5a34", "#b8743e", "#8a5030"]), undefined, 0, 0); if(rnd() < .5) bx(S, s + 1.5, lat + sd * 2.2, 0, 5, h + R_(3, 7), 6, pick(["#8a4a2a", "#a45e36"]), undefined, 0, 0); } }
        for(let s = z0; s < z1; s += 16){ const sd = s % 32 < 16 ? 1 : -1, p = W(s + 4, sd * 9.4); for(let k = 0; k < 7; k++) box(WT, p.x, 4 + k * 2.3, p.z, 1.1, 2.4, .5, k % 2 ? "#c8f0ff" : "#ffffff", W(s, 0).yaw); sph(GL, p.x, .4, p.z, 2.4, "#ffffff", .4, 7); }   // がけの たき
        for(let k = 0; k < 20; k++){ const s = R_(z0, z1), lat = (rnd() < .5 ? -1 : 1) * R_(4.6, 7), p = W(s, lat); cyl(GL, p.x, R_(3, 12), p.z, 0, R_(.15, .3), R_(.8, 1.6), pick(["#ffd24a", "#ff9a4a", "#ff6a8a"]), 5); }   // かべの ひかる いし
        // いたが おちる となりの つりばし（ぶらぶら）はコードの ほうで うごかす
    }
    // ---- ジャンプだい ----
    { const z = Z.jump; for(const s of [z.s0 - 1.5, z.s1 + 1.5]) for(const sd of [-1, 1]){ cy_(S, s, sd * 1.6, 0, .18, .24, P.at(s)[1] + 1.8, "#d84a3a", 6); sp_(GL, s, sd * 1.6, P.at(s)[1] + 2.0, .3, "#ffe27a", 1, 6); }
        bx(S, z.s0 - 1.2, 0, P.at(z.s0)[1] - .1, 2.4, .3, 3, "#e8c84a", undefined, -.2, 0); for(let k = 0; k < 8; k++) bx(GL, z.s0 - 6 + k * .8, 0, P.at(z.s0)[1] + .1, 2.0, .05, .3, k % 2 ? "#ff6a8a" : "#ffe27a");
        for(let k = 0; k < 8; k++) bx(GL, z.s0 + 2 + k * 2, (k % 2 ? 1 : -1) * 3.4, P.at(z.s0)[1] + 1.4, .3, .3, .3, HCOL[k % HCOL.length]); }
    // ---- みずうみ ----
    { const z = Z.lake;
        for(const sd of [-1, 1]) for(let s = z.s0 - 4; s < z.s1 + 8; s += 6){ bx(S, s, sd * 22, 0, 4, R_(1.2, 2.2), 6, pick(["#8a8a98", "#7a7a88"]), undefined, 0, 0); }
        sc_(z.s0 - 10, z.s1 + 20, 6, 26, 34, (s, lat) => { cy_(S, s, lat, 0, .4, .6, 6, "#7a4a22", 7); sp_(S, s, lat, 7.4, 2.8, "#2f9a46", .8, 8); });
        doll("sf_hippo", z.s0 + 20, -12, {y: .75, an: "wallow", sc: 1.2}); doll("sf_flufM", z.s0 + 30, 10, {y: 1.0, an: "hop", sc: 1}); }
    // ---- ふんすいの たに ----
    { const z = Z.geyser;
        for(const sd of [-1, 1]) for(let s = z.s0 - 6; s < z.s1 + 6; s += 6){ bx(S, s, sd * R_(9, 13), 0, R_(3, 5), R_(2.5, 7), R_(4, 6), pick(["#5a3a30", "#6a4034", "#4a302a"]), undefined, 0, 0); }
        for(let k = 0; k < 20; k++){ const s = R_(z.s0, z.s1), lat = (rnd() < .5 ? -1 : 1) * R_(4, 12), p = W(s, lat); sph(S, p.x, .3, p.z, R_(1, 2), pick(["#4a2a24", "#5a342a"]), .5, 6); sph(GL, p.x, .1, p.z, R_(1.2, 1.8), "#ff6a2a", .22, 7); }   // あつい いし
        for(const gs of GEY){ const s = z.s0 + gs[0], lat = gs[1], p = W(s, lat); cyl(S, p.x, 0, p.z, .6, 2.2, 1.4, "#8a5a44", 9); cyl(GL, p.x, 1.35, p.z, .3, .6, .06, "#ffb04a", 8); }
        for(let k = 0; k < 6; k++){ const s = z.s0 + 12 + k * 16, lat = (k % 2 ? 1 : -1) * 6.5; doll(k % 2 ? "sf_flufR" : "sf_fluf", s, lat, {an: "hop", sc: 1.2, find: 0}); }
    }
    // ---- ほしぞらの ふしぎの もり ----
    { const z = Z.night;
        sc_(z.s0 - 8, z.s1 + 6, 4.4, 4.4, 15, (s, lat) => { const h = R_(5, 11), p = W(s, lat); cyl(S, p.x, 0, p.z, .22, .4, h * .7, "#3a2a5a", 6); const c = pick(["#7a4ae8", "#3a8ae8", "#e84a9a", "#2ac8a8"]); sph(S, p.x, h * .85, p.z, R_(1.6, 2.8), c, .8, 8); sph(GL, p.x, h * .85, p.z, R_(1.2, 1.8), c, .5, 7); for(let k = 0; k < 6; k++){ const a = k / 6 * TAU; sph(GL, p.x + Math.cos(a) * 2.4, h * .85 + Math.sin(k * 1.9) * 1.2, p.z + Math.sin(a) * 2.4, .2, "#fff8c0", 1, 4); } });
        for(let k = 0; k < 90; k++){ const s = R_(z.s0 - 6, z.s1 + 4), lat = (rnd() < .5 ? -1 : 1) * R_(3.2, 14), c = pick(["#6af0ff", "#ff8ad8", "#ffe27a", "#8affc0", "#c8a0ff"]); cy_(S, s, lat, 0, .02, .04, R_(.5, 1.2), "#3a8a6a", 4); sp_(GL, s, lat, R_(.7, 1.4), R_(.12, .28), c, 1, 5); }   // ひかる はな
        for(let k = 0; k < 120; k++){ const p = W(R_(z.s0 - 40, z.s1 + 40), R_(-60, 60)); sph(GL, p.x, R_(20, 70), p.z, R_(.3, .8), pick(["#ffffff", "#fff0b0", "#cfe4ff"]), 1, 4); }   // ほし
        { const p = W(z.s0 + 70, -40); sph(GL, p.x, 46, p.z, 9, "#fff4c8", 1, 12); sph(GL, p.x, 46, p.z, 12, "#ffe49a", 1, 10); }   // おつきさま
        for(let k = 0; k < 3; k++) for(let q = 0; q < 14; q++){ const p = W(z.s0 + 10 + q * 7 + k * 12, -30 + k * 18); box(GL, p.x, 30 + k * 6 + Math.sin(q * .6) * 4, p.z, 7.5, 3.6, .4, ["#5affb0", "#8a7aff", "#ff7ad8"][k], W(z.s0 + 10 + q * 7, 0).yaw, 0, 0); }   // オーロラ
        [[8, 5.4, "sf_stag", "ほしじか"], [30, -6.2, "sf_stag", 0], [58, 6.0, "sf_stag", "光る ツノの しか"], [86, -5.4, "sf_stag", 0]].forEach(([s, lat, m, f], i) => doll(m, z.s0 + s, lat, {an: "dance", sc: 1.0 + i * .05, find: f}));
        [[16, -5.0], [46, 5.6], [92, -5.0]].forEach(([s, lat], i) => doll("sf_cat", z.s0 + s, lat, {y: 0, an: i === 1 ? "dance" : "idle", sc: 1.3, find: i === 0 ? "ほしの ねこ" : i === 2 ? "ほしぞらの ねこ" : 0}));
        [[22, 8.5], [60, -9], [94, 9]].forEach(([s, lat], i) => doll("sf_cloudy", z.s0 + s, lat, {y: 3.4 + i, an: "float", sc: 1.15}));
        [[38, -4.2, "sf_flufL"], [70, 4.6, "sf_flufM"], [104, -4.6, "sf_flufL"]].forEach(([s, lat, m], i) => doll(m, z.s0 + s, lat, {an: "sleep", sc: 1.1})); }
    // ---- おまつりの ひろば ----
    { const z = Z.fest;
        for(let s = z.s0 + 2; s < z.s1 + 12; s += 4) for(const sd of [-1, 1]){ cy_(S, s, sd * 4.4, 0, .08, .12, 4.6, "#e8e0f0", 6); sp_(GL, s, sd * 4.4, 4.9, .3, HCOL[Math.round(s / 4) % HCOL.length], 1, 6); }
        for(let s = z.s0 + 4; s < z.s1 + 8; s += 3.4) for(let q = 0; q < 6; q++){ const a = q / 5 * Math.PI, p = W(s, 0); }
        for(let k = 0; k < 6; k++){ const s = z.s0 + 8 + k * 12, p = W(s, 0); for(let q = 0; q < 14; q++){ const a = q / 13 * Math.PI, r = 4.6; sph(GL, p.x + Math.cos(a) * r * Math.cos(W(s, 0).yaw), Math.sin(a) * r + .4, p.z - Math.cos(a) * r * Math.sin(W(s, 0).yaw), .3, HCOL[(q + k) % HCOL.length], 1, 5); } }   // はなの アーチ
        for(let s = z.s0 + 3; s < z.s1 + 12; s += 2.6){ for(const sd of [-1, 1]) bx(S, s, sd * 9, 0, 2.4, 1.0, .5, HCOL[Math.round(s) % HCOL.length], undefined, 0, 0); }
        // ステージ・ゲスト・パレードの どうぶつ
        [["sf_giraffe", 6, 1.0], ["sf_elephant", 10, .95], ["sf_lion", 8, 1.1], ["sf_hippo", 9, 1.0]].forEach(([m, lat, sc], i) => doll(m, z.s0 + 10 + i * 12, (i % 2 ? 1 : -1) * (lat + 2), {an: "dance", sc: sc * .95}));
        for(let k = 0; k < 10; k++) doll(["sf_fluf", "sf_flufM", "sf_flufL", "sf_flufR", "sf_cloudy", "sf_stag", "sf_cat", "sf_cub", "sf_monkey", "sf_mouse"][k], z.s0 + 5 + k * 7.5, (k % 2 ? 1 : -1) * R_(6.2, 7.6), {an: "dance", sc: 1.1, y: k === 4 ? 3.4 : 0});
        for(let k = 0; k < 8; k++) doll(["sp_kidA", "sp_kidB", "sp_kidC", "sp_kidD"][k % 4], z.s0 + 4 + k * 9, (k % 2 ? 1 : -1) * R_(5.4, 6.2), {an: k % 2 ? "wave" : "hop", sc: 1.15, face: "car"});
        // ステーションへ もどる ゲート
        { const z2 = Z.exit; for(const sd of [-1, 1]){ cy_(S, z2.s0 + 18, sd * 4.4, 0, .5, .6, 7.6, "#7a4a22", 8); sp_(S, z2.s0 + 18, sd * 4.4, 8, .8, "#2f9a46", 1.1, 8); } bx(S, z2.s0 + 18, 0, 7.2, 9.6, .9, .9, "#e8c84a"); for(let k = 0; k < 9; k++) sp_(GL, z2.s0 + 18, -4 + k, 8.2, .2, HCOL[k % HCOL.length], 1, 5); bx(S, z2.s0 + 6, 0, .2, 6.2, .2, 24, "#a8a8b8"); } }
    // ---- くも・ほし（ぜんたい）----
    for(let k = 0; k < 40; k++){ const p = W(R_(0, Z.geyser.s0 - 10), R_(-120, 120)); for(let q = 0; q < 3; q++) sph(CL, p.x + q * 4, R_(38, 62), p.z + (q % 2) * 3, R_(5, 9), "#ffffff", .5, 6); }
    return {DOLLS, FIND};
}
const HCOL = ["#ff4a7a", "#ffb02e", "#5ac8ff", "#7affb0", "#c88aff", "#ff8a4a"];
// ふんすい（ふきだす ばしょ）：[ゾーンの はじめから の きょり, よこ]
export const GEY = [[14, -6], [26, 6.5], [38, -5.5], [52, 6], [60, -6.5], [72, 5.5], [84, -6], [92, 6.5]];
