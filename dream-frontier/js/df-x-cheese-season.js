// ===== チーズいせき：きせつの えんしゅつ（2026-12-06）=====
//  はる（2〜5月）・なつ（6〜8月）・あき（9〜11月）・ふゆ（12〜1月）で、 そらの いろ・みちぞいの き・まいちる ものが かわる。
//  ライドの ちゅうで きせつの 「どーん」（はなふぶき・ひまわり・おちばの うず・ふぶき）も ある。 おまちじかんの ひとことも きせつごと。
//  いきものは どうぶつと おばけだけ。
import {dfSeason, dfPeriod} from "./df-date.js";
import {decorModels} from "./df-x-season-decor.js";
import {TAU, clamp, ease} from "./df-xlib.js";
import {ZONES} from "./df-data.js";
import {confetti} from "./df-x-dropfx.js";
import {propFree, FIN} from "./df-x-cheese-art.js";
const sn = Math.sin, cs = Math.cos;
export const SEA = {
    spring: {jp: "春", ic: "🌸", fog: [.56, .42, .32], amb: [.90, .78, .66], ids: ["sp1", "sp2", "sp3", "sp4"]},
    summer: {jp: "夏", ic: "🌻", fog: [.50, .42, .22], amb: [.95, .84, .56], ids: ["su1", "su2", "su3", "su4"]},
    autumn: {jp: "秋", ic: "🍁", fog: [.52, .30, .12], amb: [.90, .68, .46], ids: ["au1", "au2", "au3", "au4"]},
    winter: {jp: "冬", ic: "❄️", fog: [.50, .52, .62], amb: [.78, .80, .94], ids: ["wi1", "wi2", "wi3", "wi4"]}
};
export function chSeason(g){
    if(g && g._chSeason) return g._chSeason;
    return dfSeason(g);
}
const BASE = {};
export function seasonBuild(K){
    decorModels(K);
    const {box, cyl, sph} = K.h, M = (n) => K.h.model(n).prims;
    { const P = M("ch_s_cherry"); cyl(P, 0, 0, 0, .2, .3, 2.6, "#6a4a30", 6); sph(P, 0, 3.0, 0, 1.5, "#ffb8d0", .85, 9); sph(P, .9, 2.5, .3, 1.1, "#ffc8dc", .85, 8); sph(P, -.8, 2.6, -.3, 1.1, "#ff9ec0", .85, 8); }
    { const P = M("ch_s_sun"); cyl(P, 0, 0, 0, .08, .1, 2.6, "#3a8a3a", 6); cyl(P, 0, 2.5, 0, .55, .55, .12, "#7a4a1a", 10); for(let i = 0; i < 12; i++){ const a = i / 12 * TAU; sph(P, cs(a) * .7, 2.55 + sn(a) * .0, sn(a) * .0 + 0, .0, "#ffd24a", 1, 3); box(P, cs(a) * .62, 2.5, sn(a) * .62, .34, .1, .2, "#ffd24a", -a); } box(P, .4, 1.1, 0, .6, .06, .3, "#3a8a3a", 0, 0, .5); }
    { const P = M("ch_s_palm"); cyl(P, 0, 0, 0, .2, .32, 3.4, "#a8804a", 6); for(let i = 0; i < 6; i++){ const a = i / 6 * TAU; box(P, cs(a) * .9, 3.3, sn(a) * .9, 1.8, .08, .45, "#2f9a4a", -a, 0, .25); } sph(P, 0, 3.4, 0, .28, "#6a4a20", 1, 6); }
    { const P = M("ch_s_melon"); sph(P, 0, .5, 0, .6, "#2f8a3a", .85, 9); for(let i = 0; i < 5; i++) box(P, 0, .5, 0, .08, 1.0, 1.2, "#1a5a24", i * .62); }
    { const P = M("ch_s_maple"); cyl(P, 0, 0, 0, .22, .3, 2.4, "#5a3a20", 6); sph(P, 0, 3.0, 0, 1.5, "#ee6a1a", .85, 9); sph(P, .9, 2.5, .3, 1.1, "#d83a1a", .85, 8); sph(P, -.8, 2.6, -.3, 1.1, "#f0b020", .85, 8); }
    { const P = M("ch_s_pump"); sph(P, 0, .45, 0, .6, "#ff8a1a", .8, 9); cyl(P, 0, .85, 0, .06, .1, .22, "#4a7a2a", 6); sph(P, .9, .3, .5, .4, "#ff9a2a", .8, 8); }
    { const P = M("ch_s_snow"); sph(P, 0, .55, 0, .6, "#ffffff", 1, 10); sph(P, 0, 1.4, 0, .44, "#ffffff", 1, 10); sph(P, 0, 2.05, 0, .32, "#ffffff", 1, 9); sph(P, 0, 2.05, .3, .05, "#ff8a1a", 1.8, 5); for(const s of [-1, 1]) sph(P, s * .12, 2.14, .28, .04, "#111111", 1, 4); box(P, 0, 1.78, .0, .7, .1, .1, "#d83a4a"); cyl(P, 0, 2.3, 0, .2, .26, .34, "#2a2a3a", 8); }
    { const P = M("ch_s_pine"); cyl(P, 0, 0, 0, .15, .2, .8, "#5a3a20", 6); for(let i = 0; i < 4; i++) cyl(P, 0, .7 + i * .8, 0, .1 + (3 - i) * .03, 1.3 - i * .28, .9, i % 2 ? "#2a7a4a" : "#e8f4ff", 9); }
}
const PROPS_P = {christmas: ["sx_f_x1", "sx_f_x3", "sx_f_x2", "sx_f_x1"], yearend: ["sx_f_e1", "sx_f_e3", "sx_f_e2", "sx_f_e1"], newyear: ["sx_f_n1", "sx_f_n3", "sx_f_n2", "sx_f_n1"]};
const PROPS = {spring: ["ch_s_cherry", "ch_s_cherry", "ch_s_cherry"], summer: ["ch_s_sun", "ch_s_palm", "ch_s_sun", "ch_s_melon"], autumn: ["ch_s_maple", "ch_s_maple", "ch_s_pump"], winter: ["ch_s_pine", "ch_s_snow", "ch_s_pine"]};
export function seasonInit(g, R){
    const sea = chSeason(g), S = SEA[sea]; R.csea = sea; R.sp = null; R.cper = sea === "winter" ? dfPeriod(g) : sea;   // 冬は「クリスマス・お正月・1月の冬」に わける（2026-12-21）
    for(const k of ["cheese", "cheeseq"]){ const z = ZONES[k]; if(!z) continue; if(!BASE[k]) BASE[k] = {fog: z.fog.slice(), amb: z.amb.slice()}; z.fog = S.fog.slice(); z.amb = S.amb.slice(); }
}
// みちぞいの き・かざり（ライドの みちの まわり）
const RAD = {sx_f_x1: 1.5, sx_f_x2: .9, sx_f_x3: 1.1, sx_f_e1: 1.2, sx_f_e2: .9, sx_f_e3: 1.0, sx_f_n1: 1.1, sx_f_n2: .9, sx_f_n3: .9, ch_s_pine: 1.3, ch_s_snow: .8, ch_s_cherry: 1.4, ch_s_maple: 1.4, ch_s_pump: 1, ch_s_sun: .8, ch_s_palm: .9, ch_s_melon: 1};
function props(R, P, hdg){
    const sea = R.csea, L = []; let i = 0; const ms = PROPS_P[R.cper] || PROPS[sea];
    const path = []; for(let q = 0; q < P.total; q += 2){ const c = P.at(q); path.push(c[0], c[2]); }   // ライドの みち（かざりが みちの うえや すぐ よこに ならない ように）
    for(let s = 16; s < P.total - 8; s += 6.5, i++){ const c = P.at(s), yaw = hdg(P, s, .7), sd = i % 2 ? 1 : -1, lat0 = 16 + ((i * 37) % 9), m = ms[i % ms.length], sc = sea === "summer" && m === "ch_s_melon" ? 1.3 : 1.1 + ((i * 13) % 7) * .09, rad = (RAD[m] || 1.2) * sc;
        // おけない ばしょ（かべ・はしら・ケーキ・みち）なら、すこし ずらして さがす。どこも だめなら おかない
        for(const dl of [0, 5, -4, 10]){ const lat = sd * Math.max(12, lat0 + dl), x = c[0] - cs(yaw) * lat, z = c[2] + sn(yaw) * lat;
            if(!propFree(x, z, rad + .5)) continue; let near = false; for(let q = 0; q < path.length; q += 2) if(Math.hypot(path[q] - x, path[q + 1] - z) < 9){ near = true; break; } if(near) continue;
            L.push({m, x, z, yaw: (i * 1.7) % TAU, sc}); break; } }
    return L;
}
export function seasonDyn(g, R, D, V, P, hdg){
    if(!R.csea || !V) return; const sea = R.csea, T = g.t, cx = V.x, cz = V.z, cy = V.y + 2;
    if(!R.sp) R.sp = props(R, P, hdg);
    for(const p of R.sp){ if(Math.hypot(p.x - cx, p.z - cz) < 60) D.push({m: p.m, x: p.x, y: 0, z: p.z, yaw: p.yaw, sx: p.sc, sy: p.sc, sz: p.sc}); }
    const glow = (x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a});
    if(sea === "spring") for(let k = 0; k < 44; k++){ const r = ((k * 37) % 100) / 100, a = k / 44 * TAU + T * .05, f = (T * (.1 + r * .1) + r) % 1; glow(cx + cs(a) * (3 + r * 9) + sn(T * .8 + k) * .6, cy + 5 - f * 7, cz + sn(a) * (3 + r * 9), .22 + r * .14, k % 3 ? [1, .72, .82] : [1, 1, 1], .8 * sn(f * 3.14)); }
    if(sea === "summer"){ glow(cx + 70, cy + 45, cz + 30, 26, [1, .95, .6], .55); glow(cx + 70, cy + 45, cz + 30, 9, [1, 1, .9], .9); for(let k = 0; k < 24; k++){ const r = ((k * 41) % 100) / 100, a = k / 24 * TAU + T * .1; glow(cx + cs(a) * (3 + r * 8), cy - 1 + sn(T * 1.5 + k) * 1.4, cz + sn(a) * (3 + r * 8), .3, [1, .98, .7], .45 + .4 * sn(T * 3 + k)); } }
    if(sea === "autumn") for(let k = 0; k < 40; k++){ const r = ((k * 37) % 100) / 100, a = k / 40 * TAU + T * .06, f = (T * (.08 + r * .08) + r) % 1; glow(cx + cs(a) * (3 + r * 10) + sn(T * 1.3 + k) * 1.1, cy + 4.5 - f * 6.5, cz + sn(a) * (3 + r * 10), .26 + r * .12, [[.95, .4, .1], [.85, .2, .1], [1, .75, .15]][k % 3], .85 * sn(f * 3.14)); }
    if(R.cper === "newyear") for(let k = 0; k < 36; k++){ const r = ((k * 41) % 100) / 100, a = k / 36 * TAU + T * .05, f = (T * (.12 + r * .12) + r) % 1; glow(cx + cs(a) * (2 + r * 10) + sn(T + k) * .5, cy + 5 - f * 7, cz + sn(a) * (2 + r * 10), .2 + r * .1, k % 3 ? [1, .85, .4] : [1, .4, .3], .85 * sn(f * 3.14)); }
    if(R.cper === "yearend") for(let k = 0; k < 30; k++){ const r = ((k * 39) % 100) / 100, a = k / 30 * TAU + T * .04, f = (T * (.05 + r * .05) + r) % 1; glow(cx + cs(a) * (3 + r * 9) + sn(T * .7 + k) * .4, cy - 1 + f * 6, cz + sn(a) * (3 + r * 9), .3 + r * .14, k % 3 ? [1, .6, .25] : [1, .85, .5], .75 * sn(f * 3.14)); }
    if(R.cper === "christmas") for(let k = 0; k < 24; k++){ const r = ((k * 43) % 100) / 100, a = k / 24 * TAU + T * .06; glow(cx + cs(a) * (3 + r * 9), cy + 1 + (k % 5) * .6 + sn(T * 3 + k) * .3, cz + sn(a) * (3 + r * 9), .24, [[1, .3, .3], [.4, 1, .5], [1, .85, .3]][k % 3], .5 + .4 * sn(T * 3 + k)); }
    if(sea === "winter") for(let k = 0; k < 80; k++){ const r = ((k * 37) % 100) / 100, a = k / 80 * TAU, f = (T * (.16 + r * .16) + r) % 1; glow(cx + cs(a) * (2 + r * 11) + sn(T + k) * .5, cy + 5 - f * 7.5, cz + sn(a) * (2 + r * 11), .16 + r * .12, [1, 1, 1], .9 * sn(f * 3.14)); }
}
// ライドの ちゅうの きせつの 「どーん」（いちど ずつ）
const BURST = {
    spring: [[1, .5, ["🌸", "🌷", "🌼", "🌸"], 40, "🌸 はなふぶき！"], [4, .3, ["🌸", "🌸", "🌷"], 34, "🌸 さくらの ふぶき！"]],
    summer: [[2, .4, ["🌻", "🍉", "☀️", "🌻"], 34, "🌻 ひまわりが さいた！"], [6, .5, ["🍉", "🍧", "☀️", "🍍"], 40, "🍉 夏の おたのしみ！"]],
    autumn: [[3, .4, ["🍁", "🍂", "🍁", "🍂"], 44, "🍁 おちばの うず！"], [7, .35, ["🎃", "🌰", "🍁", "🍠"], 34, "🎃 秋の みのり！"]],
    winter: [[1, .5, ["❄️", "❄️", "⛄", "❄️"], 44, "❄️ ふぶき！"], [4, .45, ["⛄", "❄️", "🧊", "❄️"], 36, "⛄ ゆきだるま だー！"]]
};
const BURST_NY = [[1, .5, ["🎍", "🎌", "🎊", "⭐"], 40, "🎍 あけまして おめでとう！"], [4, .45, ["🎊", "🎉", "⭐", "🎍"], 36, "🎊 ことしも よろしく！"]];
// 12/26〜12/31 は まだ 年が あけて いない（「あけまして」は 言わない）
const BURST_EVE = [[1, .5, ["🔔", "🏮", "✨", "❄️"], 40, "🔔 もうすぐ お正月！"], [4, .45, ["🏮", "🍊", "✨", "❄️"], 36, "🏮 よいお年を！"]];
const BURST_XM = [[1, .5, ["🎄", "⭐", "🎁", "❄️"], 44, "🎄 メリークリスマス！"], [4, .45, ["🔔", "🎁", "⭐", "❄️"], 36, "🔔 ジングル ベル！"]];
export function seasonFx(g, R, V, u, once){
    const list = R.cper === "newyear" ? BURST_NY : R.cper === "yearend" ? BURST_EVE : R.cper === "christmas" ? BURST_XM : BURST[R.csea]; if(!list) return;
    list.forEach((b, i) => { if(V.k === (b[0] === 7 ? FIN : b[0])) once("sea" + i, b[1], () => { g.sfx("sparkle"); g.ui.toast(b[4], 1800); confetti(R, b[2], b[3], "burst"); }); });
}
export const seasonLines = (sea) => SEA[sea].ids;
