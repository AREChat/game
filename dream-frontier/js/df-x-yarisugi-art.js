// ===== やりすぎアドベンチャー（ぼくの いちばん ながい たんじょうびを まるごと たいけんする 5ふんの ダーク・ライド）の 絵：コース・ぶたい・キャラクター =====
//  2026-12-17 つくりはじめ（いまは 工事中）。ものがたりは 「ぼく」の たんじょうびの にっき：あさ 40ど の ねつ → つよい かぜ → おなか → オフィス → なぞなぞ10もん → チーズケーキ → おふろ → ふゆの かみなり → さいこうの たんじょうび。
//  ぜんぶ この ゲームの オリジナル（なまえ・せりふ・ばめん）。有名な ライドや 作品の なまえ・キャラ・音は つかわない。むし・とり・さかな・うさぎは ひとつも でない。
import {makePath} from "./df-path.js";
import {TAU, clamp, lerp, rng} from "./df-xlib.js";
import {buildExtraStage} from "./df-x-yarisugi-fx.js";
export const OX = -2600, OZ = 2600;          // ステージの げんてん（STAGES.yarisugi.at と おなじ）
const DEG = Math.PI / 180;
// ---------- コース：[ゾーン, ながさ(m・10の ばいすう), まがり(度・+＝みぎ), たかさの かわり] ----------
const SEGS = [
    ["gate", 40, 0, 0],
    ["bed", 30, 0, 0], ["bed", 30, 25, 0], ["bed", 30, -25, 0],
    ["meal", 20, -30, 0], ["meal", 20, 40, 0], ["meal", 10, -10, 0],
    ["gale", 30, 40, 1], ["gale", 30, -70, 2], ["gale", 30, 80, -1], ["gale", 30, -80, 0], ["gale", 30, 70, -1], ["gale", 30, -60, -1], ["gale", 30, 0, 0],
    ["tummy", 30, 50, 0], ["tummy", 30, -90, 0], ["tummy", 30, 90, 0], ["tummy", 30, -90, 0], ["tummy", 30, 50, 0],
    ["office", 30, 0, 0], ["office", 30, -45, 0], ["office", 30, 45, 0], ["office", 30, 0, 0], ["office", 20, 0, 0],
    ["riddle", 40, 0, 0], ["riddle", 40, 20, 0], ["riddle", 40, -40, 0], ["riddle", 40, 40, 0], ["riddle", 40, -40, 0], ["riddle", 40, 40, 0], ["riddle", 40, -20, 0], ["riddle", 40, 0, 0],
    ["cake", 40, 0, 8], ["cake", 30, 60, 8],
    ["dash", 30, -60, -9], ["dash", 30, 0, -5], ["dash", 30, 0, -1], ["dash", 30, 0, -1],
    ["bath", 20, 30, 0], ["bath", 20, -60, 0], ["bath", 20, 30, 0],
    ["storm", 30, 30, 2], ["storm", 30, -50, 3], ["storm", 30, 70, -2], ["storm", 30, -70, -1], ["storm", 30, 40, -1], ["storm", 30, -20, -1], ["storm", 30, 0, 0],
    ["finale", 30, 0, 0], ["finale", 30, 40, 0], ["finale", 30, -40, 0],
    ["exit", 30, 0, 0]
];
// ゾーン：[id, ひょうじ名, かんきょう, じこく, たいおん]
export const ZN = [["gate", "のりば", "hall", "あさ 5:00", 36.5], ["bed", "あさ 5:30 ぼくの へや", "hot", "AM 5:30", 40.0], ["meal", "もりもり あさごはん", "kitchen", "AM 6:30", 40.0], ["gale", "つよい かぜの そと", "gale", "AM 7:00", 39.6],
    ["tummy", "ぐるぐる おなかトンネル", "tummy", "PM 12:30", 39.8], ["office", "ざわざわ オフィス", "office", "PM 1:00", 39.5], ["riddle", "なぞなぞ 10もん", "riddle", "PM 7:00", 39.2],
    ["cake", "チーズケーキの やま", "cake", "PM 8:00", 39.4], ["dash", "トイレへ ダッシュ！", "dash", "PM 8:30", 39.6], ["bath", "ほかほか おふろ", "bath", "PM 9:30", 38.9],
    ["storm", "ふゆの かみなり", "storm", "PM 10:30", 40.2], ["finale", "さいこうの たんじょうび", "finale", "AM 0:00", 36.5], ["exit", "でぐち", "finale", "おしまい", 36.5]];
let C = null;
export function course(){
    if(C) return C;
    const pts = [], zi = {}; let x = 0, z = 0, y = .35, yaw = 0, idx = 0; pts.push([OX, OZ, y]);
    for(const [zn, len, turn, dy] of SEGS){
        const n = len / 10; if(zi[zn] === undefined) zi[zn] = idx;
        for(let k = 0; k < n; k++){ yaw += turn * DEG / n; x += Math.sin(yaw) * 10; z += Math.cos(yaw) * 10; y += dy / n; pts.push([OX + x, OZ + z, y]); idx++; }
    }
    const per = 10, path = makePath(pts, false, per), Z = {}, ids = ZN.map((q) => q[0]);
    ids.forEach((id, i) => { const a = zi[id], b = i + 1 < ids.length ? zi[ids[i + 1]] : pts.length - 1; Z[id] = {id, name: ZN[i][1], env: ZN[i][2], clock: ZN[i][3], temp: ZN[i][4], s0: path.len[Math.min(path.len.length - 1, a * per)], s1: path.len[Math.min(path.len.length - 1, b * per)], i}; });
    C = {path, Z, total: path.total, list: ids.map((id) => Z[id])};
    return C;
}
export const zoneAtS = (s) => { const L = course().list; for(let i = L.length - 1; i >= 0; i--) if(s >= L[i].s0) return L[i]; return L[0]; };
export function pos(s, lat){   // みちの うえの 点（lat：みぎが +）
    const P = course().path, p = P.at(s), q = P.at(s + 1), yaw = Math.atan2(q[0] - p[0], q[2] - p[2]);
    return {x: p[0] + Math.cos(yaw) * (lat || 0), y: p[1], z: p[2] - Math.sin(yaw) * (lat || 0), yaw, pit: Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2]))};
}
// なぞなぞの ゲート（10こ）：[ゾーンの はじめから の きょり]
export const GATES = Array.from({length: 10}, (_, i) => 22 + i * 29);

// ---------- キャラクター・こどうぐ ----------
export function buildModels(K){
    const {box, cyl, sph} = K.h, M = (n) => K.h.model(n).prims;
    const eyes = (P, y, z, dx, r) => { sph(P, -dx, y, z, r, "#1d1a2a", 1.15, 5); sph(P, dx, y, z, r, "#1d1a2a", 1.15, 5); sph(P, -dx + r * .3, y + r * .4, z + r * .7, r * .35, "#ffffff", 1, 4); sph(P, dx + r * .3, y + r * .4, z + r * .7, r * .35, "#ffffff", 1, 4); };
    const smile = (P, y, z, w) => { box(P, 0, y, z, w, .03, .02, "#c0402a"); };
    // ひと（からだ：ふく いろ・かみ いろ・ズボン いろ）
    const person = (n, shirt, hair, pants, o) => { o = o || {}; const P = M(n), skin = "#f4cfa8";
        box(P, -.13, 0, 0, .17, .5, .2, pants); box(P, .13, 0, 0, .17, .5, .2, pants); box(P, 0, .46, 0, .5, .56, .3, shirt);
        box(P, -.34, o.longArm ? .5 : .78, 0, .14, o.longArm ? .5 : .24, .16, o.longArm ? shirt : shirt); box(P, .34, o.longArm ? .5 : .78, 0, .14, o.longArm ? .5 : .24, .16, o.longArm ? shirt : shirt);
        if(!o.longArm){ box(P, -.34, .5, 0, .12, .3, .14, skin); box(P, .34, .5, 0, .12, .3, .14, skin); }
        sph(P, 0, 1.3, 0, .3, skin, 1.05, 9); eyes(P, 1.34, .26, .1, .045); smile(P, 1.2, .29, .1);
        if(o.spiky) for(let k = 0; k < 7; k++){ const a = k / 7 * TAU; box(P, Math.cos(a) * .17, 1.52, Math.sin(a) * .17 - .03, .1, .22, .1, hair, a, .3, 0); } else sph(P, 0, 1.42, -.04, .33, hair, .8, 8);
        if(o.long) box(P, 0, .88, -.17, .5, .56, .1, hair);
        if(o.glasses){ box(P, -.1, 1.33, .3, .13, .1, .02, "#2a2a3a"); box(P, .1, 1.33, .3, .13, .1, .02, "#2a2a3a"); }
        if(o.cheek) { sph(P, -.17, 1.25, .26, .05, "#ff9aa8", .7, 4); sph(P, .17, 1.25, .26, .05, "#ff9aa8", .7, 4); } };
    person("yr_boy", "#ff9a3a", "#2a2020", "#3a3a4e", {spiky: true, cheek: true});            // ぼく（はんそで・ながズボン）
    person("yr_girl", "#6ab8e8", "#7a4a2a", "#5a5a7a", {long: true, longArm: true});         // どうりょう（ユウ）
    person("yr_guy", "#7ac07a", "#3a3a4a", "#4a4a5a", {glasses: true, longArm: true});        // どうりょう（ジョー）
    person("yr_mom", "#f08aa8", "#4a2a1a", "#6a5a8a", {long: true, longArm: true});         // おかあさん
    person("yr_dad", "#5a7ac8", "#2a2a2a", "#4a4a5a", {longArm: true});                     // おとうさん
    person("yr_staff", "#e8d84a", "#3a2a22", "#4a4a5a", {longArm: true, glasses: true});    // オフィスの ひと
    // たいりょくおばけ（かわいい おばけ）
    { const P = M("yr_obake"); sph(P, 0, .85, 0, .6, "#f2f6ff", 1.15, 10); cyl(P, 0, .1, 0, .6, .66, .75, "#f2f6ff", 10); for(let k = 0; k < 5; k++){ const a = k / 5 * TAU; sph(P, Math.cos(a) * .55, .12, Math.sin(a) * .55, .16, "#f2f6ff", 1, 5); }
        eyes(P, .98, .5, .2, .08); sph(P, 0, .78, .58, .06, "#ff8aa0", 1, 4); sph(P, -.34, .86, .5, .08, "#ffb0c0", .7, 4); sph(P, .34, .86, .5, .08, "#ffb0c0", .7, 4);
        for(const s of [-1, 1]) sph(P, s * .62, .8, .1, .16, "#e4ecff", 1, 5); }
    // あさごはん（かおつき）
    { const P = M("yr_toast"); box(P, -.6, 0, -.1, 1.2, 1.3, .35, "#e8b868"); sph(P, 0, 1.25, -.1, .6, "#e8b868", .7, 8); box(P, -.5, .1, .06, 1.0, 1.0, .06, "#fff0c8"); sph(P, 0, 1.2, .06, .5, "#fff0c8", .6, 7); box(P, -.28, .55, .12, .56, .22, .06, "#ffd24a"); eyes(P, .72, .13, .24, .06); smile(P, .52, .14, .24); }
    { const P = M("yr_egg"); sph(P, 0, .5, 0, 1.0, "#ffffff", .45, 10); sph(P, 0, .66, .1, .45, "#ffc83a", .9, 8); eyes(P, .72, .5, .2, .07); smile(P, .55, .52, .2); }
    { const P = M("yr_milk"); box(P, -.45, 0, -.45, .9, 1.4, .9, "#ffffff"); box(P, -.45, 1.4, -.45, .9, .4, .9, "#6ab8ff"); box(P, -.45, 1.7, -.1, .9, .35, .5, "#ffffff", 0, -.3, 0); box(P, -.3, .5, .46, .6, .4, .03, "#6ab8ff"); eyes(P, 1.0, .47, .2, .07); smile(P, .86, .48, .2); }
    { const P = M("yr_apple"); sph(P, 0, .6, 0, .7, "#e8453a", .95, 9); cyl(P, 0, 1.2, 0, .05, .06, .3, "#6a4a2a", 5); box(P, .1, 1.3, 0, .4, .05, .2, "#4aa84a", .5); eyes(P, .7, .64, .22, .07); smile(P, .5, .66, .2); }
    // チーズケーキの ひときれ（かお）／いちご
    { const P = M("yr_slice"); box(P, -.9, 0, -.5, 1.8, .3, 1.4, "#c48a4a"); box(P, -.9, .3, -.5, 1.8, 1.0, 1.4, "#ffe9a0"); box(P, -.9, 1.3, -.5, 1.8, .15, 1.4, "#fff4cc"); sph(P, 0, 1.55, 0, .35, "#e8384a", 1, 7); eyes(P, .8, .92, .4, .09); smile(P, .55, .93, .3); }
    // でんたく／キー／データの はこ
    { const P = M("yr_key"); box(P, -.5, 0, -.5, 1.0, .5, 1.0, "#2a2f48"); box(P, -.42, .5, -.42, .84, .12, .84, "#dfe6ff"); box(P, -.1, .6, -.1, .2, .02, .2, "#6a7ac8"); }
    { const P = M("yr_blk1"); box(P, -.35, 0, -.35, .7, .7, .7, "#ffd24a"); box(P, -.2, .7, -.2, .4, .02, .4, "#fff7c0"); }
    { const P = M("yr_blk2"); box(P, -.35, 0, -.35, .7, .7, .7, "#6ae0b8"); box(P, -.2, .7, -.2, .4, .02, .4, "#d8fff0"); }
    { const P = M("yr_blk3"); box(P, -.35, 0, -.35, .7, .7, .7, "#ff8ab8"); box(P, -.2, .7, -.2, .4, .02, .4, "#ffe0ee"); }
    { const P = M("yr_desk"); box(P, -1.2, .75, -.6, 2.4, .12, 1.2, "#b8c4e0"); for(const [x, z] of [[-1.1, -.5], [1.1, -.5], [-1.1, .5], [1.1, .5]]) box(P, x - .05, 0, z - .05, .1, .75, .1, "#7a86a8");
        box(P, -.5, .87, -.2, 1.0, .65, .1, "#2a2f48"); box(P, -.45, .92, -.14, .9, .55, .03, "#7ad8ff"); box(P, -.1, .87, -.2, .2, .2, .2, "#2a2f48"); }
    // はだかの き（ふゆ）と がいとう
    { const P = M("yr_tree"); cyl(P, 0, 0, 0, .22, .4, 3.4, "#6a5a4a", 6); for(const [a, y, l] of [[.6, 2.2, 1.6], [-.7, 2.8, 1.4], [2.2, 2.4, 1.5], [3.6, 3.0, 1.2], [4.8, 2.0, 1.4]]) box(P, 0, y, 0, .12, l, .12, "#6a5a4a", a, .8, 0); sph(P, 0, 3.8, 0, .6, "#f4f8ff", .5, 6); }
    { const P = M("yr_lamp"); cyl(P, 0, 0, 0, .1, .16, 4.2, "#3a3f58", 6); sph(P, 0, 4.4, 0, .4, "#fff2c0", 1, 7); }
    // ベッド・ふうせん
    { const P = M("yr_bed"); box(P, -2.2, .5, -1.6, 4.4, .7, 3.2, "#7a5ac8"); box(P, -2.2, 1.2, -1.6, 4.4, .45, 3.2, "#ffd0a0"); box(P, -2.0, 1.6, -1.4, 1.5, .4, 1.0, "#ffffff"); box(P, -2.2, 0, -1.6, .25, 1.4, .25, "#4a3a2a"); box(P, 1.95, 0, -1.6, .25, 1.4, .25, "#4a3a2a"); box(P, -2.3, .5, 1.5, 4.6, 1.8, .2, "#5a4a8a"); }
    { const P = M("yr_balloon"); sph(P, 0, 1.4, 0, .5, "#ff6a8a", 1.2, 8); cyl(P, 0, 0, 0, .01, .02, .9, "#e8e8f0", 3); }
    { const P = M("yr_balloonB"); sph(P, 0, 1.4, 0, .5, "#6ab8ff", 1.2, 8); cyl(P, 0, 0, 0, .01, .02, .9, "#e8e8f0", 3); }
    { const P = M("yr_balloonY"); sph(P, 0, 1.4, 0, .5, "#ffd24a", 1.2, 8); cyl(P, 0, 0, 0, .01, .02, .9, "#e8e8f0", 3); }
    // おんどけい（たかい とう）：ガラスの くだ・あかい まるい ところ。みずぎん（あかい ところ）は べつの かたち（高さを かえて つかう）
    { const P = M("yr_therm"); box(P, -1.0, 0, -.2, 2.0, 18.4, .3, "#fff4e0"); box(P, -1.1, 0, -.25, .14, 18.4, .4, "#ff8a5a"); box(P, .96, 0, -.25, .14, 18.4, .4, "#ff8a5a"); box(P, -1.0, 18.4, -.25, 2.0, .3, .4, "#ff8a5a"); box(P, -.5, 1.4, .0, 1.0, 15.2, .14, "#6a3a3a"); sph(P, 0, 1.4, .1, 1.7, "#ff3a2a", 1, 12);
        for(let k = 0; k < 14; k++) box(P, .55, 3 + k * 1.1, -.02, k % 2 ? .35 : .55, .09, .12, "#2a2f48"); }
    { const P = M("yr_merc"); box(P, -.34, 0, .02, .68, 1, .22, "#ff3a2a"); }
    // ちいさな ばくだん（ふゆ）／かんばん
    { const P = M("yr_door"); box(P, -1.0, 0, -.12, 2.0, 3.6, .24, "#e8f4ff"); box(P, .55, 1.6, .14, .25, .25, .06, "#ffd24a"); }
    // のりもの：よこに ならぶ 4にんがけの ぶらさがりベンチ（たかい せもたれ・きんいろの ふち・かたから おろす バー）。じぶんは 2ばんめの せき
    { const P = M("yr_pod"), gold = "#ffd24a", seat = "#2f3558", bar = "#ff5a8a";
        box(P, -1.9, .1, -.75, 5.2, .22, 1.7, "#242a42"); box(P, -1.9, .32, -.75, 5.2, .06, 1.7, "#ff9a5a");
        for(const x of [-1.2, 0, 1.2, 2.4]){
            box(P, x - .5, .3, -.45, 1.0, .2, .95, seat); box(P, x - .5, .44, -.78, 1.0, 1.55, .3, seat); box(P, x - .53, 1.98, -.82, 1.06, .14, .38, gold);
            for(const sd of [-1, 1]){ box(P, x + sd * .46 - .06, .5, .5, .12, 1.15, .12, "#c8ccd8", 0, .3, 0); box(P, x + sd * .46 - .1, 1.58, .12, .2, .14, .62, bar); box(P, x + sd * .46 - .08, 1.2, .46, .16, .14, .16, "#f0c8a0"); }
            box(P, x - .44, .6, .3, .88, .14, .22, bar); }
        for(const x of [-2.0, 3.2]) box(P, x - .1, .1, -.5, .2, .9, .2, "#3a4268"); }
}

// ---------- ぶたい ----------
export function buildStage(K){
    const {box, cyl, sph, pln} = K.h, L = K.mk("yarisugi", {tex: "stone", cloudA: .6, glowTint: [.8, .8, .8, .8]}), S = L.solid, G = L.ground, GL = L.glow, CL = L.cloud;
    const rnd = rng(13579), R_ = (a, b) => a + rnd() * (b - a), pick = (a) => a[(rnd() * a.length) | 0];
    const Cs = course(), P = Cs.path, Z = Cs.Z, DOLLS = [];
    const W = (s, lat) => pos(s, lat);
    const bx = (Q, s, lat, y, w, h, d, c, ry, rx, rz) => { const p = W(s, lat); box(Q, p.x, y, p.z, w, h, d, c, ry === undefined ? p.yaw : ry, rx || 0, rz || 0); };
    const cy_ = (Q, s, lat, y, rt, rb, h, c, sg) => { const p = W(s, lat); cyl(Q, p.x, y, p.z, rt, rb, h, c, sg || 8); };
    const sp_ = (Q, s, lat, y, r, c, sy, sg) => { const p = W(s, lat); sph(Q, p.x, y, p.z, r, c, sy || 1, sg || 7); };
    const doll = (m, zid, off, lat, o) => { o = o || {}; if(m !== "yr_door" && Math.abs(lat) < 3.2) lat = (lat < 0 || (lat === 0 && DOLLS.length % 2) ? -1 : 1) * 3.2;   // トラックの まんなかに もの・ひとを おかない（すりぬけ ぼうし）
        const s = Z[zid].s0 + off, p = W(s, lat); DOLLS.push(Object.assign({m, s, lat, wx: p.x, wz: p.z, y: p.y, an: "idle", sc: 1, ph: rnd() * TAU, face: "track"}, o)); return DOLLS.length - 1; };
    const lamp = (s, lat, y, c, r) => sp_(GL, s, lat, y, r || .22, c, 1, 6);
    // ---- ちめん ----
    const mid = P.at(Cs.total / 2); pln(G, mid[0], 0, mid[2], 1600, 1600, "#2a2f48", 160, 160);
    const GC = {gate: "#7a6aa8", bed: "#8a5a6a", meal: "#e8c88a", gale: "#e8f0f8", tummy: "#c8587a", office: "#9aa8c8", riddle: "#1a1a48", cake: "#f4d890", dash: "#a8d8d0", bath: "#a8d0e8", storm: "#2a2a52", finale: "#ffd870", exit: "#ffd870"};
    for(const z of Cs.list) for(let s = z.s0; s < z.s1 + 12; s += 12){ const p = W(s, 0); pln(G, p.x, .02 + z.i * .001, p.z, 46, 46, GC[z.id], 7, 7); }
    // ---- アームの みち（レールは なし。ひろい くろい ゆかの すじ＋ひかる ふち。たかい ところは ふとい アームの はしら）----
    for(let s = 1; s < Cs.total - 1; s += 1){
        const a = P.at(s - .5), b = P.at(s + .5), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), pit = Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2])), my = (a[1] + b[1]) / 2, mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, c = Math.cos(yaw), sn = Math.sin(yaw);
        box(S, mx, my - .2, mz, 5.4, .1, 1.08, "#2a2f48", yaw, -pit);
        if(Math.floor(s) % 2 === 0) for(const sd of [-1, 1]) sph(GL, mx + c * sd * 2.7, my - .12, mz - sn * sd * 2.7, .1, "#7ad8ff", 1, 4);
        if(my > .9 && Math.floor(s) % 7 === 0){ cyl(S, mx, 0, mz, .3, .42, my - .3, "#4a5078", 8); sph(GL, mx, my - .3, mz, .34, "#ff9a5a", 1, 7); }
    }
    // ---- 部屋の かべ・てんじょう（なかの ばめん）----
    const shell = (zid, w, h, wc, cc, opt) => { opt = opt || {}; const z = Z[zid]; for(let s = z.s0 - 3; s < z.s1 + 3; s += 6){ const y0 = P.at(s)[1];
        for(const sd of [-1, 1]) bx(S, s, sd * w, 0, .6, y0 + h, 7, wc);
        if(cc && (!opt.ceilTo || s < z.s0 + opt.ceilTo)) bx(S, s, 0, y0 + h, w * 2 + 1, .5, 7, cc);
        if(opt.floor) bx(S, s, 0, .01, w * 2, .12, 7, opt.floor); } };
    // ---- のりば：あさの ホール ----
    { const z = Z.gate; shell("gate", 7, 7, "#6a5aa8", "#3a3060", {floor: "#8a7ac0"});
        for(let k = 0; k < 8; k++){ const s = 3 + k * 5; lamp(s, -6.2, 5.2, k % 2 ? "#ffd24a" : "#ff8ab0", .3); lamp(s, 6.2, 5.2, k % 2 ? "#ff8ab0" : "#ffd24a", .3); }
        for(let k = 0; k < 5; k++){ bx(S, 8 + k * 7, -6.4, 0, .4, 3.0 + k * .2, 2.2, ["#ff6a8a", "#6ab8ff", "#ffd24a", "#6ae0b8", "#c88aff"][k]); } }
    // ---- 1 あさ 5:30 ぼくの へや：あかい ねつの へや。おおきな ベッドと おんどけい ----
    { const z = Z.bed; shell("bed", 9, 9, "#7a3a4a", "#3a1a2a", {floor: "#a06a6a", ceilTo: 50});
        for(let s = z.s0 + 4; s < z.s1; s += 9){ const sd = ((s - z.s0) / 9 | 0) % 2 ? 1 : -1; bx(S, s, sd * 8.6, 3.0, .2, 3.4, 3.0, "#ffe9a0"); bx(S, s, sd * 8.5, 3.2, .1, 3.0, 2.6, "#ff9a5a"); lamp(s, sd * 8.2, 4.6, "#ff7a4a", .5); }
        for(let k = 0; k < 18; k++){ const s = z.s0 + 2 + k * 5, lat = (k % 2 ? 1 : -1) * R_(5, 8); sp_(GL, s, lat, R_(5, 8.5), R_(.28, .5), pick(["#ff6a8a", "#ffd24a", "#6ab8ff", "#ff9a5a"]), 1.2, 6); }
        bx(S, z.s0 + 60, 4.6, 0, 3.4, .5, 3.4, "#3a3f58"); }
    // ---- 2 もりもり あさごはん：おおきな テーブルと たべもの ----
    { const z = Z.meal; shell("meal", 9, 8, "#c8884a", "#7a4a2a", {floor: "#e8c88a"});
        for(let s = z.s0 + 2; s < z.s1; s += 5){ for(const sd of [-1, 1]){ bx(S, s, sd * 6.5, 2.6, 4.0, .35, 3.4, "#fff4d8"); bx(S, s, sd * 6.5, 0, .5, 2.6, .5, "#8a5a2a"); lamp(s, sd * 6.5, 3.2, "#ffe9a0", .35); } }
        for(let k = 0; k < 12; k++) lamp(z.s0 + 2 + k * 4, (k % 2 ? 1 : -1) * 3.2, 6.8, "#ffd88a", .4); }
    // ---- 3 つよい かぜの そと：ひろい がいろ。はだかの き・がいとう・ゆきの こな ----
    { const z = Z.gale; for(let s = z.s0; s < z.s1; s += 6){ const y = P.at(s)[1]; for(const sd of [-1, 1]) bx(S, s, sd * 3.4, 0, .5, .35, 6.2, "#a8b0c8"); bx(S, s, 0, .01, 6.2, .1, 7, "#7a809a"); }
        for(let s = z.s0 + 4; s < z.s1; s += 14){ for(const sd of [-1, 1]){ cy_(S, s, sd * 4.6, 0, .1, .16, 4.2, "#3a3f58", 6); sp_(GL, s, sd * 4.6, 4.5, .42, "#fff2c0", 1, 7); } }
        for(let s = z.s0 + 8; s < z.s1; s += 10){ for(const sd of [-1, 1]){ const lat = sd * R_(7, 16); const p = W(s, lat); cyl(S, p.x, 0, p.z, .22, .4, 3.4, "#6a5a4a", 6); for(let k = 0; k < 4; k++) box(S, p.x, 2.2 + k * .4, p.z, .12, 1.5, .12, "#6a5a4a", k * 1.7, .8 + k * .1, 0); sph(S, p.x, 3.8, p.z, .7, "#f4f8ff", .5, 6); } }
        for(let k = 0; k < 7; k++){ const s = z.s0 + 10 + k * 28; for(const sd of [-1, 1]){ bx(S, s, sd * R_(11, 20), 0, R_(5, 8), R_(7, 12), R_(5, 8), pick(["#b8c4dc", "#c8d0e4", "#a8b4d0"])); } } }
    // ---- 4 ぐるぐる おなかトンネル：ピンクの わっか ----
    { const z = Z.tummy; for(let s = z.s0; s < z.s1; s += 3){ const k = Math.floor((s - z.s0) / 3), p = W(s, 0), yaw = p.yaw; const col = k % 2 ? "#e8587a" : "#ff9a6a";
        for(let a = 0; a < 12; a++){ const ang = a / 12 * TAU, rx = Math.cos(ang) * 4.1, ry = 2.2 + Math.sin(ang) * 3.6; const c = Math.cos(yaw), sn = Math.sin(yaw); box(S, p.x + c * rx, p.y + ry - .3, p.z - sn * rx, 1.9, .6, 3.1, col, yaw, 0, ang); }
        if(k % 3 === 0) sph(GL, p.x, p.y + 6.0, p.z, .5, "#ffd0e0", 1, 6); } }
    // ---- 5 ざわざわ オフィス：つくえ・パソコン・おおきな キーボード ----
    { const z = Z.office; shell("office", 10, 9, "#8a96b8", "#4a5478", {floor: "#bcc6e0"});
        for(let s = z.s0 + 4; s < z.s1 - 8; s += 12) for(const sd of [-1, 1]){ bx(S, s, sd * 6.6, 0, 3.0, 1.0, 1.6, "#dfe6ff"); bx(S, s, sd * 6.6, 1.0, 1.4, .8, .12, "#2a2f48", W(s, 0).yaw); sph(GL, W(s, sd * 6.6).x, 1.5, W(s, sd * 6.6).z, .5, "#7ad8ff", 1, 5); }
        for(let k = 0; k < 14; k++) lamp(z.s0 + 2 + k * 9, (k % 2 ? 1 : -1) * 3, 8.6, "#e8f4ff", .6);
        // みちの ゆかに おおきな キーボード
        for(let s = z.s0 + 70; s < z.s0 + 118; s += 2.2) for(const lat of [-3.2, -1.7, 1.7, 3.2]) bx(S, s, lat, .01, 1.2, .3, 1.8, "#dfe6ff"); }
    // ---- 6 なぞなぞ 10もん：ネオンの ながい かいだん（ゲートが 10こ）----
    { const z = Z.riddle; shell("riddle", 8, 8, "#14143c", "#0a0a28", {floor: "#202058"});
        for(let s = z.s0; s < z.s1; s += 5){ const c = ["#ff4aa8", "#4ad8ff", "#ffd24a", "#8a6aff", "#4aff9a"][Math.floor((s - z.s0) / 5) % 5]; lamp(s, -7.4, 4.0, c, .22); lamp(s, 7.4, 4.0, c, .22); bx(GL, s, -7.6, .6, .2, 6.6, .3, c); bx(GL, s, 7.6, .6, .2, 6.6, .3, c); }
        GATES.forEach((off, i) => { const s = z.s0 + off, hue = ["#ff4aa8", "#4ad8ff", "#ffd24a", "#8a6aff", "#4aff9a"][i % 5], y0 = P.at(s)[1];
            for(const sd of [-1, 1]){ bx(S, s, sd * 3.4, 0, .7, y0 + 5.6, .7, "#2a2f58"); bx(GL, s, sd * 3.4, 0, .4, y0 + 5.6, .4, hue); }
            bx(S, s, 0, y0 + 5.4, 7.6, .7, .8, "#2a2f58"); bx(GL, s, 0, y0 + 5.5, 7.2, .4, .5, hue); sph(GL, W(s, 0).x, y0 + 6.7, W(s, 0).z, .9, hue, 1, 8); cy_(S, s, 0, y0 + 6.1, .0, .5, 1.6, "#2a2f58", 6); }); }
    // ---- 7 チーズケーキの やま：おおきな ケーキの だんと いちご ----
    { const z = Z.cake; shell("cake", 13, 10, "#f4d890", null, {floor: "#ffe9b0"});
        for(let k = 0; k < 9; k++){ const s = z.s0 + 6 + k * 9, sd = k % 2 ? 1 : -1; cyl(S, W(s, sd * 8).x, 0, W(s, sd * 8).z, 2.4, 3.0, 3.0 + (k % 3), "#fff4cc", 14); cyl(S, W(s, sd * 8).x, 3.0 + (k % 3), W(s, sd * 8).z, 2.5, 2.4, .5, "#c48a4a", 14); sph(S, W(s, sd * 8).x, 4.4 + (k % 3), W(s, sd * 8).z, .8, "#e8384a", 1, 7); }
        for(let s = z.s0 + 4; s < z.s1; s += 7) for(const sd of [-1, 1]){ cy_(S, s, sd * 4.6, 0, .18, .22, 3.6, "#ffffff", 6); sp_(GL, s, sd * 4.6, 3.8, .3, "#ffe27a", 1.4, 5); } }
    // ---- 8 トイレへ ダッシュ！：ながい ろうか。ドアが ずらっと ----
    { const z = Z.dash; shell("dash", 6, 7, "#8ac8c0", "#4a8a88", {floor: "#d8f0ec"});
        for(let s = z.s0 + 3; s < z.s1; s += 8) for(const sd of [-1, 1]){ bx(S, s, sd * 5.5, 0, .3, 3.4, 2.2, "#f0f8f8"); bx(GL, s, sd * 5.45, 2.6, .2, .5, .8, "#7affd8"); }
        for(let s = z.s0 + 2; s < z.s1 - 8; s += 5){ bx(GL, s, 0, .06, 1.2, .05, 1.8, "#ffd24a"); }
        { const s = z.s1 - 4; for(const sd of [-1, 1]) bx(S, s, sd * 4.2, 0, 3.8, 5.5, .6, "#d8f0ec"); bx(S, s, 0, 4.2, 4.6, 1.3, .6, "#d8f0ec"); for(const sd of [-1, 1]) bx(GL, s, sd * 2.35, 0, .2, 4.2, .35, "#7affd8"); bx(GL, s, 0, 4.0, 4.6, .2, .35, "#7affd8"); } }   // ドアは ひらいた まま（とおりぬけ）
    // ---- 9 ほかほか おふろ：せいけいの タイル。ゆげ ----
    { const z = Z.bath; shell("bath", 8, 7, "#7aa8d0", "#4a78a0", {floor: "#cfe6f4"});
        for(let s = z.s0 + 2; s < z.s1; s += 4) for(const sd of [-1, 1]) sph(CL, W(s, sd * R_(1.5, 5)).x, R_(.8, 3.2), W(s, sd * 3).z, R_(1.6, 2.6), "#ffffff", .6, 7);
        bx(S, z.s0 + 28, -5.6, 0, 4.8, 1.8, 10, "#ffffff"); bx(S, z.s0 + 28, -5.6, 1.6, 4.2, .25, 9.4, "#7ad8ff");
        for(let s = z.s0 + 2; s < z.s1; s += 6) for(const sd of [-1, 1]) cy_(S, s, sd * 6.8, 0, 1.2, 1.2, 1.0, "#e8f4ff", 10); }
    // ---- 10 ふゆの かみなり：くらい そら。おおきな はだかの き ----
    { const z = Z.storm; for(let s = z.s0; s < z.s1; s += 6){ for(const sd of [-1, 1]) bx(S, s, sd * 3.4, 0, .5, .35, 6.2, "#5a5a88"); bx(S, s, 0, .01, 6.2, .1, 7, "#3a3a62"); }
        for(let s = z.s0 + 6; s < z.s1; s += 12){ for(const sd of [-1, 1]){ const p = W(s, sd * R_(6, 14)); cyl(S, p.x, 0, p.z, .4, .8, 8.4, "#4a4258", 7); for(let k = 0; k < 5; k++) box(S, p.x, 5 + k * .8, p.z, .24, 3.4, .24, "#4a4258", k * 1.3, .7 + k * .08, 0); } }
        for(let s = z.s0 + 10; s < z.s1; s += 22){ for(const sd of [-1, 1]) sph(CL, W(s, sd * R_(20, 40)).x, R_(22, 34), W(s, sd * 30).z, R_(10, 16), "#3a3a6a", .5, 7); } }
    // ---- 11 さいこうの たんじょうび：ステージ・のぼり・おおきな ケーキ ----
    { const z = Z.finale; shell("finale", 14, 12, "#ffcf60", null, {floor: "#fff0b0"});
        for(let s = z.s0 + 4; s < z.s1; s += 8) for(const sd of [-1, 1]){ bx(S, s, sd * 12.4, 0, .5, 8, .5, "#8a5a2a"); bx(S, s, sd * 12.4, 7.2, 2.4, 1.6, .2, ["#ff6a8a", "#6ab8ff", "#ffd24a", "#6ae0b8"][Math.floor((s - z.s0) / 8) % 4]); sp_(GL, s, sd * 12, 9.4, .5, "#fff2a0", 1, 7); }
        { const s = z.s1 - 12, p = W(s, 16); cyl(S, p.x, 0, p.z, 5.6, 6.2, 3.4, "#ffe9b0", 16); cyl(S, p.x, 3.4, p.z, 4.0, 4.4, 3.0, "#ffd0e0", 14); cyl(S, p.x, 6.4, p.z, 2.4, 2.8, 2.4, "#fff4cc", 12); for(let k = 0; k < 8; k++){ const a = k / 8 * TAU; cyl(S, p.x + Math.cos(a) * 1.5, 8.8, p.z + Math.sin(a) * 1.5, .13, .13, 1.3, ["#ff6a8a", "#6ab8ff", "#ffd24a", "#6ae0b8"][k % 4], 5); sph(GL, p.x + Math.cos(a) * 1.5, 10.4, p.z + Math.sin(a) * 1.5, .34, "#ffe27a", 1.4, 5); } } }
    // ---- でぐち ----
    { const z = Z.exit; shell("exit", 7, 6, "#e8c060", "#a07a2a", {floor: "#fff0b0"}); for(let k = 0; k < 6; k++){ lamp(z.s0 + 3 + k * 5, -6.4, 4.4, "#ffd24a", .3); lamp(z.s0 + 3 + k * 5, 6.4, 4.4, "#ff8ab0", .3); } }
    // ---------- ひとびと・かざり（うごく もの）----------
    // ぼく（ベッドの よこ）
    doll("yr_bed", "bed", 22, -6.6, {an: "none", face: "none", sc: 1.3});
    doll("yr_boy", "gate", 34, 3.6, {an: "wave", sc: 1.2, face: "track"});
    for(let k = 0; k < 7; k++) doll(pick(["yr_balloon", "yr_balloonB", "yr_balloonY"]), "bed", 4 + k * 9, (k % 2 ? 1 : -1) * R_(4.5, 7.5), {an: "float", sc: 1.2});
    for(let k = 0; k < 4; k++) doll(pick(["yr_toast", "yr_egg", "yr_milk", "yr_apple"]), "meal", 3 + k * 10, (k % 2 ? 1 : -1) * 4.4, {an: "dance", sc: 1.6, y: 2.95});
    for(let k = 0; k < 8; k++) doll(pick(["yr_toast", "yr_egg", "yr_milk", "yr_apple"]), "meal", 2 + k * 5, (k % 2 ? 1 : -1) * R_(1.5, 2.6), {an: "hop", sc: 1.0});
    doll("yr_boy", "gale", 120, 4.4, {an: "shiver", sc: 1.3});
    for(let k = 0; k < 6; k++) doll("yr_tree", "gale", 16 + k * 31, (k % 2 ? 1 : -1) * 3.8, {an: "sway", sc: 1.3, face: "none"});
    for(let k = 0; k < 8; k++) doll(pick(["yr_toast", "yr_milk", "yr_apple", "yr_egg"]), "tummy", 6 + k * 16, R_(-2, 2), {an: "float", sc: 1.0, y: 2.2});
    // オフィスの ひとびと
    doll("yr_girl", "office", 26, -6.0, {an: "hop", sc: 1.3}); doll("yr_guy", "office", 40, 6.2, {an: "hop", sc: 1.3}); doll("yr_staff", "office", 56, -6.4, {an: "idle", sc: 1.3}); doll("yr_girl", "office", 88, 6.0, {an: "hop", sc: 1.3}); doll("yr_guy", "office", 100, -6.2, {an: "hop", sc: 1.3});
    doll("yr_obake", "office", 76, 3.4, {an: "float", sc: 1.6, y: 1.4}); doll("yr_staff", "office", 120, 5.8, {an: "dance", sc: 1.3});
    for(let k = 0; k < 6; k++) doll(pick(["yr_blk1", "yr_blk2", "yr_blk3"]), "office", 6 + k * 24, R_(-2.6, 2.6), {an: "fall", sc: 1.2, y: 0});
    // なぞなぞの ゲートの よこに ちいさな おばけ
    GATES.forEach((off, i) => doll("yr_obake", "riddle", off + 2, (i % 2 ? 1 : -1) * 5.0, {an: "float", sc: .9, y: 1.0}));
    // ケーキ・ごはん・おとうさん おかあさん
    doll("yr_mom", "cake", 44, -5.0, {an: "wave", sc: 1.4}); doll("yr_dad", "cake", 46, 5.0, {an: "wave", sc: 1.4});
    for(let k = 0; k < 5; k++) doll("yr_slice", "cake", 8 + k * 12, (k % 2 ? 1 : -1) * 4.0, {an: "dance", sc: 1.5});
    doll("yr_boy", "storm", 150, 4.4, {an: "shiver", sc: 1.3}); doll("yr_mom", "storm", 190, -4.4, {an: "wave", sc: 1.4}); doll("yr_dad", "storm", 196, 4.4, {an: "wave", sc: 1.4});
    // フィナーレの みんな
    for(const [m, off, lat] of [["yr_boy", 56, -3.2], ["yr_mom", 54, 3.2], ["yr_dad", 62, 3.6], ["yr_girl", 60, -3.8], ["yr_guy", 66, -3.4], ["yr_staff", 68, 3.4], ["yr_obake", 52, 4.4]]) doll(m, "finale", off, lat, {an: "dance", sc: m === "yr_obake" ? 1.6 : 1.3, y: m === "yr_obake" ? 1.6 : 0});
    for(let k = 0; k < 8; k++) doll(pick(["yr_balloon", "yr_balloonB", "yr_balloonY"]), "finale", 4 + k * 10, (k % 2 ? 1 : -1) * R_(5, 9), {an: "float", sc: 1.6});
    for(let k = 0; k < 4; k++) doll(pick(["yr_balloon", "yr_balloonB", "yr_balloonY"]), "exit", 4 + k * 7, (k % 2 ? 1 : -1) * R_(3, 5), {an: "float", sc: 1.3});
    buildExtraStage(K, L, {pos, course, GATES});
    return {DOLLS};
}
