// ===== 歩いて そのまま 乗りこむ（2026-12-24）：ムーンシップ・フライト／ムーンホイール =====
//  まえは「待ち列 → 屋内の のりば（べつの 場所）→ 切りかえて ライド → トンネル → 出口の 通路」で、場所が とびとびに 見えた。
//  いまは 公園の 中を 歩いて、通路・桟橋（観覧車は ホーム）から そのまま 乗りこみ、乗ったまま 空へ。おりる ときも 歩いて 公園へ。
//  つづきの 新エリアへは 雲を くぐって つながる（暗く しない・ぱっと 変えない）。自分の 船・ゴンドラは ずっと まわりに ある。
import {vestDyn, VEST} from "./df-x-vest.js";
import {makePath, yawOf} from "./df-path.js";
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn, lookTip} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, voiceTick} from "./df-voice.js";
import {ANN_LINES} from "./df-announce-lines.js";
import {waitMinutes, queueSeconds, record, fmtWait, started} from "./df-wait.js";
import {rideTotal} from "./df-ride.js";
import {THEMES} from "./df-qthemes.js";
import {dfPeriod} from "./df-date.js";
import {ZONES, SHIP_PTS, SHIP_BACK_PTS} from "./df-data.js";
const sn = Math.sin, cs = Math.cos, PI = Math.PI;

// ---- 場所 ----
export const DOCKS = {
    ship: {term: {x: 44, z: -7, yaw: PI, fy: .1}, sw: 4.0, dock: {x: 44, y: .6, z: -22.4, yaw: PI / 2}, end: {x: 44, z: -3.6, yaw: 0}},
    wheel: {end: {x: 14.7, z: -14.7, yaw: -.75}}
};
const CORR = 1.72, PIER = 1.74, DECK = 2.15, PLAT = 1.9, SEATY = 1.45;   // 目の 高さ（通路・桟橋・甲板・観覧車の ホーム・ゴンドラの いす）
const SEAT = [0, 1.55, 1.6];                                              // 船の 上で 立つ ところ（船から 見た いち：横・高さ・前）
const WALK = 2.7, FAST = 7.5, DEPART = 3.2, LAND = 1.6;
const WH = {cx: 21, cz: -21, seatX: .35, seatY: -1.25, yaw: -PI / 3};      // 観覧車：まんなか／ゴンドラの いす／いすで 向く 方向

// 通路（ホールの とびらから つづく 通路と おなじ 形）を、公園の 好きな 向きに おく。 (sx, sz)＝入口の はじ、heading＝すすむ 向き
export function vestAt(D, T, sx, sz, heading, open, fy, acc){
    const dx = sn(heading), dz = cs(heading), rx = -dz, rz = dx, PSI = heading - PI / 2;
    vestDyn({push: (o) => { const q = Object.assign({}, o, {x: sx + dx * o.x + rx * o.z, z: sz + dz * o.x + rz * o.z}); if(o.m) q.yaw = (o.yaw || 0) + PSI; D.push(q); }}, T, 0, 0, acc, open, false, 0, fy);
}
// 明るさ・きりの 色を なめらかに まぜる
export function envMix(a, b, k){
    const mv = (x, y) => typeof x === "number" && typeof y === "number" ? x + (y - x) * k : Array.isArray(x) && Array.isArray(y) ? y.map((v, i) => mv(x[i], v)) : (k > .5 || x === undefined ? y : x);
    const z = {}; for(const key of new Set(Object.keys(a).concat(Object.keys(b)))) z[key] = mv(a[key], b[key]); return z;
}

// ---- 雲（くもの 中を くぐる ときの 白い もや）：少しずつ こく・うすく（ぱっと 変えない） ----
export function veilTo(g, to, rate, col){ const v = g.veil || (g.veil = {k: 0, to: 0, rate: .34, col: [.93, .94, 1]}); v.to = to; v.rate = rate || .34; if(col) v.col = col; }
export function veilStep(g, dt){
    const v = g.veil; if(!v) return;
    if(g.mode !== "ride"){ v.to = 0; v.rate = .6; }
    v.k = v.k < v.to ? Math.min(v.to, v.k + v.rate * dt) : Math.max(v.to, v.k - v.rate * dt);
    let e = document.getElementById("dfVeil");
    if(!e){ if(v.k <= .001) return; e = document.createElement("div"); e.id = "dfVeil"; e.setAttribute("aria-hidden", "true");
        e.style.cssText = "position:fixed;inset:-12%;pointer-events:none;z-index:2;opacity:0"; document.body.appendChild(e); }
    const k = Math.round(v.k * 100) / 100;
    if(e._k !== k || e._c !== v.col){ e._k = k; e.style.opacity = String(k * .9); e.style.display = k > 0 ? "" : "none";
        if(e._c !== v.col){ e._c = v.col; const c = v.col.map((q) => Math.round(q * 255)).join(",");
            e.style.background = "radial-gradient(ellipse 34% 24% at 22% 30%,rgba(255,255,255,.9),rgba(255,255,255,0) 70%),radial-gradient(ellipse 40% 28% at 78% 24%,rgba(" + c + ",.95),rgba(" + c + ",0) 72%),radial-gradient(ellipse 56% 34% at 52% 82%,rgba(255,255,255,.95),rgba(255,255,255,0) 74%),radial-gradient(ellipse 36% 30% at 10% 72%,rgba(" + c + ",.85),rgba(" + c + ",0) 72%),radial-gradient(ellipse 36% 30% at 92% 70%,rgba(255,255,255,.8),rgba(255,255,255,0) 72%),rgba(" + c + ",.5)"; } }
    if(k > 0) e.style.transform = "translate(" + (sn(g.t * .35) * 3).toFixed(2) + "%," + (cs(g.t * .27) * 2).toFixed(2) + "%)";
}

// ---- 歩く 道（[x, z, 目の 高さ]）。すすんだ 長さ s → いち・向き ----
function walker(pts){
    const L = [0]; for(let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = L[L.length - 1];
    const seg = (s) => { let i = 1; while(i < L.length - 1 && L[i] < s) i++; return i; };
    const at = (s) => { s = clamp(s, 0, total); const i = seg(s), a = pts[i - 1], b = pts[i], k = clamp((s - L[i - 1]) / Math.max(1e-4, L[i] - L[i - 1]), 0, 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; };
    const yaw = (s) => { const a = at(Math.max(0, s - .4)), b = at(Math.min(total, s + .8)); return Math.hypot(b[0] - a[0], b[1] - a[1]) < .08 ? null : Math.atan2(b[0] - a[0], b[1] - a[1]); };
    // 「おりる」で 引き返す 道：いまの 場所から、とおって きた 点を 逆に たどる
    const back = (s, tail) => { const i = seg(clamp(s, 0, total)); const q = [at(s)]; for(let j = i - 1; j >= 0; j--) q.push(pts[j]); return walker(q.concat(tail || [])); };
    return {total, at, yaw, pts, back};
}
const turnTo = (cur, tgt, max) => { const d = ((tgt - cur + PI) % TAU + TAU) % TAU - PI; return cur + clamp(d, -max, max); };
function step(R, dt, speed){   // 歩く：すすみ・向き（あとで 向きを そろえる）
    R.v = Math.min(speed, (R.v || 0) + 5 * dt); R.s = Math.min(R.w.total, R.s + R.v * dt);
    const y = R.w.yaw(R.s); if(y !== null) R.yaw = turnTo(R.yaw, y, 2.6 * dt);
    return R.s >= R.w.total - 1e-3;
}
const walkTime = (R) => R.w ? (R.w.total - R.s) / WALK : 0;

// ---- 船の 道（船の まんなか・甲板の 上面が たどる） ----
const legPath = (pts) => makePath(pts, false, 24);
function legTime(path, back){ let s = 0, v = .6, t = 0; while(s < path.total - .02 && t < 600){ v = legSpeed(path, s, v, .05, back); s += v * .05; t += .05; } return t; }
function legSpeed(path, s, v, dt, back, rush){ const rem = path.total - s; let top = rush ? 15 : FAST; if(back) top = Math.min(top, .5 + rem * (rush ? .45 : .28)); return Math.max(.25, Math.min(top, v + (rush ? 6 : 2.2) * dt)); }
function poseAt(path, s, bob){
    const p = path.at(s), a = path.at(Math.max(0, s - 1.6)), b = path.at(Math.min(path.total, s + 1.6));
    const flat = Math.hypot(b[0] - a[0], b[2] - a[2]);
    return {x: p[0], y: p[1] + (bob || 0), z: p[2], yaw: flat > .05 ? yawOf(a, b) : PI / 2, pit: clamp(Math.atan2(b[1] - a[1], Math.max(.01, flat)), -.4, .4) * .6};
}
// 船から 見た いち（横 lx・高さ ly・前 lz）→ 公園の いち。モデルと おなじ 順（向き → 前後の かたむき）
export function local(pose, lx, ly, lz){
    const cp = cs(pose.pit), sp = sn(pose.pit), y1 = ly * cp + lz * sp, z1 = lz * cp - ly * sp, c = cs(pose.yaw), s = sn(pose.yaw);
    return [pose.x + lx * c + z1 * s, pose.y + y1, pose.z - lx * s + z1 * c];
}
// 船（まわりの あかり・お客さん・船長も いっしょに）
export function pushShip(g, D, pose){
    const T = g.t;
    D.push({m: "dk_ship", x: pose.x, y: pose.y, z: pose.z, yaw: pose.yaw, rx: -pose.pit});
    const gl = (lx, ly, lz, w, c, a) => { const p = local(pose, lx, ly, lz); D.push({s: "glow", x: p[0], y: p[1], z: p[2], w, h: w, c, a}); };
    for(const [lx, lz] of [[-1.55, -3.55], [1.55, -3.55], [-1.55, 3.55], [1.55, 3.55]]) gl(lx, 1.12, lz, .55, [1, .82, .45], .55);
    gl(0, 5.05, -1.8, .9, [1, .9, .45], .5 + .15 * sn(T * 2));
    if(dfPeriod(g) === "christmas"){ const COL = [[1, .35, .3], [.35, .95, .5], [1, .85, .35]]; for(let i = 0; i < 9; i++) for(const sx of [-1, 1]) gl(sx * 1.62, .62 - .06 * Math.abs(sn(i * 1.7)), -3.4 + i * .85, .22, COL[(i + (sx > 0 ? 1 : 0)) % 3], .55 + .2 * sn(T * 1.3 + i)); }
    const man = (m, lx, lz, face) => { const p = local(pose, lx, 0, lz); D.push({m, p: m, x: p[0], y: p[1], z: p[2], yaw: pose.yaw + (face || 0)}); };
    man("staff_jet", -.55, -3.0, 0); man("guest1", 1.05, -2.55, -.6); man("guest3", -1.15, -2.3, .8);
}
// 観覧車の 自分の ゴンドラ（まどが 開いて いる。とびらは 横に すべる）
export function pushGondola(D, x, y, z, yaw, open){
    D.push({m: "dk_gondola", x, y, z, yaw});
    const s = sn(yaw), c = cs(yaw), lx = -.89, lz = 1.12 * clamp(open, 0, 1);
    D.push({m: "dk_gdoor", x: x + lx * c + lz * s, y, z: z - lx * s + lz * c, yaw});
}

function buildModels(K){
    const {box, cyl, sph} = K.h;
    const M = K.h.model("dk_ship").prims;   // 前は +z。甲板の 上面が y=0、まんなかが げんてん
    box(M, 0, -1.15, -.2, 2.0, .4, 6.0, "#6e4424"); box(M, 0, -.75, 0, 3.0, .7, 7.2, "#8a5a32");
    box(M, 0, -.72, 3.95, 2.3, .67, .7, "#8a5a32"); box(M, 0, -.68, 4.5, 1.5, .62, .5, "#8a5a32"); box(M, 0, -.62, 4.9, .7, .55, .4, "#8a5a32");
    box(M, 0, -.75, -3.85, 2.8, .95, .55, "#74482a");
    box(M, 0, -.05, 0, 3.2, .05, 7.4, "#c09058"); for(let k = -4; k <= 4; k++) box(M, 0, .001, k * .8, 3.1, .006, .035, "#9a7040");
    box(M, 0, -.05, 3.95, 2.3, .049, .7, "#c09058"); box(M, 0, -.05, 4.5, 1.5, .048, .5, "#c09058"); box(M, 0, -.05, 4.9, .7, .047, .4, "#c09058");
    for(const sx of [-1, 1]) box(M, sx * 1.6, -.16, 0, .14, .15, 7.4, "#ffd24a");
    const rail = (sx, z0, z1) => { box(M, sx * 1.56, .68, (z0 + z1) / 2, .12, .08, z1 - z0, "#e8c050"); for(let z = z0 + .08; z < z1 - .2; z += .9) box(M, sx * 1.56, 0, z, .08, .68, .08, "#a06a3a"); box(M, sx * 1.56, 0, z1 - .08, .08, .68, .08, "#a06a3a"); };
    rail(1, -3.6, 3.6); rail(-1, -3.6, -.8); rail(-1, .8, 3.6);   // 左の まんなかは 乗り口
    for(const sx of [-1, 1]){ box(M, sx * .95, .68, 4.3, .12, .08, 1.85, "#e8c050", -sx * .71); box(M, sx * .92, 0, 4.33, .08, .68, .08, "#a06a3a"); }
    box(M, 0, 0, -3.6, 3.2, .68, .1, "#9a6a3a"); box(M, 0, .68, -3.6, 3.24, .08, .14, "#e8c050");
    sph(M, 0, .42, 5.15, .24, "#ffd24a", 1, 8); for(let i = 0; i < 5; i++){ const t = i / 5 * TAU; sph(M, sn(t) * .34, .42 + cs(t) * .34, 5.14, .08, "#fff0a0", 1, 5); }   // 船首の 星
    cyl(M, 0, 0, -1.8, .13, .17, 4.9, "#6a4a2a", 8); box(M, 0, 4.05, -1.8, 3.4, .1, .1, "#6a4a2a"); box(M, 0, 1.82, -1.8, 2.8, .08, .08, "#6a4a2a");
    box(M, 0, 1.9, -1.93, 2.7, 2.15, .05, "#fff6e0"); box(M, 0, 2.35, -1.97, 1.5, 1.2, .03, "#ffd2e8"); sph(M, 0, 5.05, -1.8, .2, "#ffe34a");
    for(const z of [.65, -.9]) for(const sx of [-.82, .82]){ box(M, sx, 0, z, .9, .42, .42, "#c8485a"); box(M, sx, .42, z - .22, .9, .5, .08, "#a83a4a"); }   // いす
    box(M, -.55, 0, -3.15, .5, .85, .12, "#6a3a1a"); for(let i = 0; i < 8; i++){ const t = i / 8 * TAU; sph(M, -.55 + sn(t) * .3, 1.05 + cs(t) * .3, -3.08, .045, "#e8c050", 1, 4); } sph(M, -.55, 1.05, -3.08, .07, "#e8c050", 1, 5);   // かじ
    for(const [lx, lz] of [[-1.55, -3.55], [1.55, -3.55], [-1.55, 3.55], [1.55, 3.55]]){ cyl(M, lx, .68, lz, .03, .03, .35, "#6a4a2a", 5); sph(M, lx, 1.12, lz, .13, "#fff0a0", 1, 6); }
    // ほづな（帆柱の てっぺんから 船首の てすりへ）と、左右に ひろがる つばさの ような ほ
    { const P0 = [0, 4.95, -1.8]; for(const sx of [-1, 1]){ const P1 = [sx * 1.02, .76, 4.2], dx = P1[0] - P0[0], dy = P1[1] - P0[1], dz = P1[2] - P0[2], L = Math.hypot(dx, dy, dz), N = 16;
        for(let i = 0; i < N; i++){ const t = (i + .5) / N; box(M, P0[0] + dx * t, P0[1] + dy * t - .005, P0[2] + dz * t, .01, .01, L / N + .02, "#8a6a48", Math.atan2(dx, dz), Math.atan2(-dy, Math.hypot(dx, dz))); } } }
    for(const sx of [-1, 1]){ for(let i = 0; i < 4; i++){ const w = .62, x = sx * (1.95 + i * w), z = 1.5 - i * .32, d = 2.3 - i * .46; box(M, x, -.3 + i * .1, z, w + .02, .05, d, i % 2 ? "#ffd2e8" : "#fff6e0"); }
        box(M, sx * 3.2, -.25, 2.45, 3.1, .08, .1, "#e8c050", sx * .22); }
    const G = K.h.model("dk_gondola").prims;   // つりさげる ところが げんてん（下に ゴンドラ）。床の 上面は -2.38
    box(G, 0, -2.5, 0, 1.8, .11, 2.2, "#c84a6a"); box(G, 0, -2.39, 0, 1.6, .012, 2.0, "#8a5a32");
    for(const sx of [-1, 1]) for(const sz of [-1, 1]) box(G, sx * .86, -2.38, sz * 1.06, .07, 2.08, .07, "#ffd24a");
    box(G, .89, -2.38, 0, .06, .66, 2.12, "#ff6a8a"); for(const sz of [-1, 1]){ box(G, 0, -2.38, sz * 1.08, 1.74, .66, .06, "#ff6a8a"); box(G, -.89, -2.38, sz * .84, .06, .66, .48, "#ff6a8a"); box(G, 0, -1.72, sz * 1.08, 1.8, .05, .09, "#ffd24a"); }
    box(G, .89, -1.72, 0, .09, .05, 2.2, "#ffd24a");
    // 屋根は 空が よく見える わくと はりだけ（まんなかに 小さい かざり屋根）
    for(const sz of [-1, 1]) box(G, 0, -.34, sz * 1.08, 1.86, .09, .09, "#ffd24a"); for(const sx of [-1, 1]) box(G, sx * .88, -.34, 0, .09, .09, 2.2, "#ffd24a");
    for(const sx of [-1, 1]) for(const sz of [-1, 1]){ const L = Math.hypot(.86, 1.06); box(G, sx * .43, -.29, sz * .53, .05, .05, L, "#ffd24a", Math.atan2(sx * .86, sz * 1.06)); }
    box(G, 0, -.27, 0, .5, .09, .6, "#ff8aa0"); box(G, 0, -.18, 0, .3, .1, .36, "#ffd24a"); box(G, 0, -.1, 0, .1, .7, .1, "#e8e8ff");
    box(G, .55, -2.38, 0, .46, .42, 1.5, "#6a76b0"); box(G, .81, -1.98, 0, .09, .4, 1.5, "#525ea0");
    const Dr = K.h.model("dk_gdoor").prims; box(Dr, 0, -2.38, 0, .05, .66, 1.16, "#ff8aa0"); box(Dr, 0, -1.72, 0, .09, .05, 1.18, "#ffd24a"); box(Dr, -.035, -2.1, .3, .04, .12, .06, "#ffd24a");
}

// ---- HUD ----
function hudInit(R){
    const r = root(); clearRoot(); bodyOn("queue", true);
    R.h = {top: el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(12px,2.6vw,17px)"), hint: el("div", "xh xhint", "", "left:10px;bottom:max(9%,46px);font-size:clamp(11px,2.4vw,14px)")};
    r.appendChild(R.h.top); r.appendChild(R.h.hint);
}
const set = (e, v) => { if(e && e._v !== v){ e._v = v; e.innerHTML = v; e.style.display = v ? "" : "none"; } };
const pill = (t) => t ? "<span class='xpill'>" + t + "</span>" : "";
const say = (g, R, key, text, dur) => { if(R.said[key]) return; R.said[key] = 1; speak(g, R, key, key === "stn_x3" || key === "stn_b1" || key === "stn_x1" ? "gf" : "gm", text, dur, false, {keep: true}); };

// ---- 船 ----
let SHIPLEG = null;
function shipLegs(){ if(!SHIPLEG){ const out = legPath(SHIP_PTS), back = legPath(SHIP_BACK_PTS); SHIPLEG = {out, back, tOut: legTime(out, false), tBack: legTime(back, true)}; } return SHIPLEG; }
const shipOffPts = () => [[45.6, -22.4, DECK], [44, -22.4, DECK], [44, -21.1, DECK], [44, -20.2, PIER], [44, -18.6, PIER], [44, -16, CORR], [44, -7.2, CORR], [44, -3.6, 1.65]];
const OFF_T = () => walker(shipOffPts()).total / WALK;
function shipInit(g, R){
    const from = g._dockAt != null ? g._dockAt : null; g._dockAt = null;
    const start = from != null ? [[44, -7 - from, CORR]] : [[g.x, g.z, g.eyeH], [44, -6.2, g.eyeH], [44, -8, CORR]];
    R.w = walker(start.concat([[44, -16, CORR], [44, -18.6, PIER], [44, -20.2, PIER], [44, -21.1, DECK], [44, -22.4, DECK], [45.6, -22.4, DECK]]));
    R.s = 0; R.v = 0; R.yaw = from != null ? PI : g.yaw; R.ph = "walkOn"; R.air = 0; R.sf = 0; R.tf = 0; R.spd = .6; R.leg = shipLegs();
    R.envFrom = g._envBefore || null; g._envBefore = null; R.envT = 0;
    g.ui.toast("桟橋へ歩いて、そのまま船に乗ります", 2600);
}
function shipUpdate(g, R, dt, inp){
    const L = R.leg;
    if(inp.act && (R.ph === "walkOn" || R.ph === "off")) R.skip = true;
    if(R.ph === "walkOn" || R.ph === "leave"){
        const done = step(R, dt, R.skip ? FAST : WALK);
        if(R.ph === "walkOn"){
            if(R.s > .6) say(g, R, "stn_b1", "ようこそ のりばへ！ 足もとに 気をつけて、すすんでね。", 3.7);
            const p = R.w.at(R.s); if(!R.said.door && p[1] < -13.4){ R.said.door = 1; g.sfx("door"); }
            if(done){ R.ph = "depart"; R.u = 0; R.yaw = PI / 2; R.skip = false; }
        }else if(done){ finish(g, R, false); }
        return;
    }
    if(R.ph === "depart"){
        say(g, R, "stn_b3", "手や ものは、しっかり もっていてね。 いってらっしゃい！", 2.8);
        if(R.u > DEPART - .8 && !R.said.bell){ R.said.bell = 1; g.sfx("bell"); }
        if(R.u >= DEPART){ R.ph = "fly"; R.u = 0; R.t = 0; R.tf = 0; R.sf = 0; R.spd = .5; R.preshow = false; R.boarded = true; g.sfx("start"); g.ui.toast("出航！ 船がふわりと浮かびます", 2400); }
        return;
    }
    if(R.ph === "fly"){
        R.tf += dt; R.spd = legSpeed(L.out, R.sf, R.spd, dt, false); R.sf = Math.min(L.out.total, R.sf + R.spd * dt);
        R.air = clamp(R.air + dt * .35, 0, 1);
        R.frac = R.sf / (L.out.total + L.back.total);
        if(L.out.total - R.sf < FAST * 3.4){ veilTo(g, 1, .34); if(!R.said.cloud){ R.said.cloud = 1; g.ui.toast("雲の中へ入っていきます…", 2600); } }
        if(R.sf >= L.out.total - .01 && g.veil && g.veil.k > .97){ R.ph = "ext"; g.endRide(true); }
        return;
    }
    if(R.ph === "back" || R.ph === "home"){
        const path = R.ph === "home" ? R.home : L.back, fast = R.ph === "home";
        R.tf += dt;
        if(fast){ const rem = path.total - R.sf; R.spd = Math.max(.4, Math.min(15, R.spd + 6 * dt, .7 + rem * .5)); R.hy = turnTo(R.hy, poseAt(path, R.sf).yaw, .65 * dt); }   // 引き返す ときは 舳先を ゆっくり まわす
        else R.spd = legSpeed(path, R.sf, R.spd, dt, true, R.rush);
        R.sf = Math.min(path.total, R.sf + R.spd * dt);
        R.air = clamp((path.total - R.sf) / 40, 0, 1);
        if(!fast) R.frac = (L.out.total + R.sf) / (L.out.total + L.back.total);
        if(R.sf >= path.total - .03){ R.ph = "land"; R.u = 0; R.air = 0; g.sfx("clack"); setTimeout(() => g.sfx("bell"), 350); g.ui.toast("桟橋に着きました", 2200); }
        return;
    }
    if(R.ph === "land"){
        say(g, R, "stn_x1", "おつかれさま！ 出口は、まっすぐ すすんでね。", 3.4);
        if(R.u >= LAND){ R.ph = "off"; R.w = walker(shipOffPts()); R.s = 0; R.v = 0; R.yaw = PI / 2; R.skip = false; R.preshow = true; }
        return;
    }
    if(R.ph === "off"){
        const done = step(R, dt, R.skip ? FAST : WALK);
        const p = R.w.at(R.s); if(!R.said.door2 && p[1] > -18){ R.said.door2 = 1; g.sfx("door"); }
        if(p[1] > -14) say(g, R, "stn_x3", "また、あそびに きてね！ ありがとうございました！", 3.6);
        if(done) finish(g, R, !R.quit);
    }
}
// 桟橋の いち → 道の いち を まぜる（w=0 が 桟橋、1 が 道）。出る とき・着く ときに 船と 視点が 1コマで かたむかないように（2026-12-30）
function mixDock(q, w){
    const d = DOCKS.ship.dock; if(!d || w >= 1) return q;
    const e = w * w * (3 - 2 * w); let dy = q.yaw - d.yaw; dy = Math.atan2(sn(dy), cs(dy));
    return {x: lerp(d.x, q.x, e), y: lerp(d.y, q.y, e), z: lerp(d.z, q.z, e), yaw: d.yaw + dy * e, pit: q.pit * e};
}
function shipPose(g, R){
    const L = R.leg;
    if(R.ph === "fly" || R.ph === "ext"){ const k = clamp(R.tf / 2.5, 0, 1); return mixDock(poseAt(L.out, R.sf, sn(g.t * 1.2) * .08 * k), clamp(R.tf / 3, 0, 1)); }
    if(R.ph === "back"){ const k = clamp((L.back.total - R.sf) / 12, 0, 1); return mixDock(poseAt(L.back, R.sf, sn(g.t * 1.2) * .08 * k), clamp((L.back.total - R.sf) / 4, 0, 1)); }
    if(R.ph === "home"){ const k = clamp((R.home.total - R.sf) / 12, 0, 1), q = poseAt(R.home, R.sf, sn(g.t * 1.2) * .08 * k); q.yaw = R.hy; return mixDock(q, clamp((R.home.total - R.sf) / 4, 0, 1)); }
    return DOCKS.ship.dock && {x: DOCKS.ship.dock.x, y: DOCKS.ship.dock.y, z: DOCKS.ship.dock.z, yaw: DOCKS.ship.dock.yaw, pit: 0};
}
function shipLeave(g, R){
    if(R.ph === "walkOn" || R.ph === "depart"){ const s = R.ph === "depart" ? R.w.total : R.s; R.w = R.w.back(s, [[44, -3.6, 1.65]]); R.s = 0; R.v = 0; R.ph = "leave"; R.quit = true; R.skip = false; g.ui.toast("乗り場から戻ります", 2200); return; }
    if(R.ph === "fly"){   // 空の 上で：引き返して 桟橋へ（高く 上がって、観覧車や 塔に ぶつからない ところから おりる）
        const p = poseAt(R.leg.out, R.sf), cur = [p.x, p.z, p.y], hi = Math.max(40, p.y + 6);
        const ahead = [p.x + sn(p.yaw) * 6, p.z + cs(p.yaw) * 6, p.y + 3], tail = [[31.5, -18.5, 6.5], [37.5, -22.3, 1.8], [44, -22.4, .6]];
        // 出航して すぐ（桟橋の 東がわ）は、建物の 上を 小さく 回って 西から 着く。遠くまで 行った あとは 高く 上がって 戻る
        R.home = legPath([cur, ahead].concat(p.x > 43 && p.y < 16 ? [[57, -12, 13], [46, -4, 16], [34, -8, 13]] : [[lerp(p.x, 34, .6), lerp(p.z, 6, .6), hi], [29, -2, 30], [28.5, -11, 15]], tail));
        R.ph = "home"; R.sf = 0; R.spd = 4; R.quit = true; R.hy = p.yaw; veilTo(g, 0, .5); g.ui.toast("引き返して桟橋へ向かいます", 2600); return;
    }
    if(R.ph === "back"){ if(!R.rush) g.ui.toast("少し急いで桟橋へ向かいます", 2200); R.rush = true; R.quit = true; return; }   // 帰り道の 途中：道は かえずに 速く
    if(R.ph === "off" || R.ph === "land"){ R.skip = true; R.quit = true; }
}
function shipLeft(R){
    const L = R.leg, ext = rideTotal(R.a.ext), off = OFF_T();
    switch(R.ph){
        case "walkOn": return walkTime(R) + DEPART + L.tOut + ext + L.tBack + LAND + off;
        case "depart": return DEPART - R.u + L.tOut + ext + L.tBack + LAND + off;
        case "fly": return Math.max(0, L.tOut - R.tf) + ext + L.tBack + LAND + off;
        case "back": return (L.back.total - R.sf) / Math.max(3, R.spd) + LAND + off;
        case "home": return (R.home.total - R.sf) / 10 + LAND + off;
        case "land": return LAND - R.u + off;
        case "off": case "leave": return walkTime(R);
    }
    return 0;
}

// ---- 観覧車 ----
const wheelPos = (a, ang, slot) => { const g = ang + slot * TAU / 12; return [a.c[0], a.cy + cs(g) * a.R, a.c[1] + sn(g) * a.R]; };
const idleAng = (g, a) => PI + g.t / a.dur * TAU + (g.wheelOff || 0);
export function wheelState(g, a){   // 公園の 観覧車の 向き（乗っている ときは その 回り方）
    const R = g.ride; if(R && g.mode === "ride" && R.xm === dock && R.a.id === "wheel" && R.ang !== undefined) return {ang: R.ang, slot: R.slot, open: R.door};
    return {ang: idleAng(g, a), slot: -1, open: 0};
}
const wheelOffPts = () => [[21.35, -21, SEATY], [20.0, -21, PLAT - .15], [18.7, -20.6, PLAT], [18.1, -18.4, PLAT], [16.4, -16.6, 1.65], [14.7, -14.7, 1.65]];
function wheelInit(g, R, a){
    R.ang = idleAng(g, a); R.om = TAU / a.dur; R.vel = R.om; R.slot = -1; R.door = 1; R.air = 0;
    const pre = Math.hypot(g.x - 16.6, g.z + 16.6) > 1.6 ? [[g.x, g.z, g.eyeH], [16.6, -16.6, 1.65]] : [[g.x, g.z, g.eyeH]];
    R.w = walker(pre.concat([[18.1, -18.4, PLAT], [18.7, -20.6, PLAT]])); R.s = 0; R.v = 0; R.yaw = g.yaw; R.ph = "walkOn";
    R.wmin = g.auto && g.auto.on ? 0 : (started() ? waitMinutes("wheel") : 0); R.secs = R.wmin > 0 ? queueSeconds(R.wmin) : 0; R.wt = 0; R.waited = false;
    g._wk = {id: "wheel", q: false, skip: false};
    R.h.skip = null;
    if(R.secs > 0){ R.h.skip = el("div", "xbtn xsk", "⏩ 待ち時間をスキップ（🎫" + g.skipTag() + "）", "right:12px;bottom:calc(25% + 12px);width:auto;padding:6px 14px;font-size:clamp(13px,2.8vw,17px);height:auto");
        const tk = () => { if(R.skipWait || (R.ph !== "wait" && R.ph !== "walkOn")) return; if(g.useTicket(() => R.ph === "wait" || R.ph === "walkOn")) R.skipWait = true; };
        R.h.skip.addEventListener("click", tk); R.h.skip.addEventListener("touchstart", (e) => { tk(); e.preventDefault(); }, {passive: false}); root().appendChild(R.h.skip);
        g.ui.toast("今の待ち時間：約" + fmtWait(R.wmin) + "。観覧車のホームで順番を待ちます", 4200); }
    else g.ui.toast("観覧車のホームへ歩いて、そのままゴンドラに乗ります", 2600);
    R.envFrom = g._envBefore || null; g._envBefore = null; R.envT = 0;
    g.lookYaw = 0;
}
function wheelStopAt(R, D){   // いまの 回り方から なめらかに 止まる：つぎに 下へ 来る ゴンドラを えらぶ
    const gap = TAU / 12; let tgt = R.ang + R.vel * D / 2; tgt = Math.ceil((tgt - PI) / gap) * gap + PI;
    R.stop = {a0: R.ang, d: tgt - R.ang, D, u: 0, s0: R.vel * D / Math.max(1e-4, tgt - R.ang)};
    R.slot = ((-Math.round((tgt - PI) / gap) % 12) + 12) % 12;
}
function wheelSpin(R, dt, target){   // target（なければ 回り つづける）まで：ゆっくり 速く → 一定 → ゆっくり 止まる
    const top = R.quit ? R.om * 3.2 : R.om, acc = R.om / 2.2;
    let v = Math.min(top, R.vel + acc * dt * (R.quit ? 3 : 1));
    if(target !== undefined) v = Math.min(v, Math.sqrt(2 * acc * (R.quit ? 3 : 1) * Math.max(0, target - R.ang)) + .006);
    R.vel = v; R.ang += v * dt; if(target !== undefined && R.ang >= target){ R.ang = target; R.vel = 0; return true; } return false;
}
function wheelUpdate(g, R, a, dt, inp){
    if(inp.act && (R.ph === "walkOn" || R.ph === "off" || R.ph === "in")) R.skip = true;
    if(R.ph === "walkOn" || R.ph === "wait" || R.ph === "leave"){ if(R.ph !== "leave"){ R.wt += dt; R.ang += R.vel * dt; } else if(!R.hold) R.ang += R.om * dt; }
    if(R.ph === "walkOn" || R.ph === "leave"){
        const done = step(R, dt, R.skip ? FAST : WALK);
        if(R.ph === "leave"){ if(done) finish(g, R, false); return; }
        if(done){ R.ph = "wait"; R.u = 0; R.skip = false; }
        return;
    }
    if(R.ph === "wait"){
        R.yaw = turnTo(R.yaw, Math.atan2(21 - 18.7, -21 + 20.6), 2 * dt);
        if(!R.said.wt){ R.said.wt = 1; if(!R.secs) say(g, R, "stn_b1", "ようこそ のりばへ！ 足もとに 気をつけて、すすんでね。", 3.7); }
        const fast = !!R.skipWait; if(fast || R.wt >= R.secs){
            if(R.wmin > 0){ record(g.sv, "wheel", R.wmin, fast); if(!fast && g._wk && g._wk.id === "wheel") g._wk.q = true; g.save(); }
            if(R.h.skip){ R.h.skip.style.display = "none"; }
            R.ph = "stop"; R.u = 0; wheelStopAt(R, 3.0); g.ui.toast("ゴンドラがやってきます", 2200);
        }
        return;
    }
    if(R.ph === "stop"){
        const S = R.stop; S.u += dt; const u = clamp(S.u / S.D, 0, 1); R.ang = S.a0 + S.d * (S.s0 * (u * u * u - 2 * u * u + u) + (3 * u * u - 2 * u * u * u));
        if(u >= 1){ R.vel = 0; R.ang = S.a0 + S.d; R.A0 = R.ang; R.ph = "in"; R.u = 0; R.w = walker([[18.7, -20.6, PLAT], [20.0, -21, PLAT - .15], [21.35, -21, SEATY]]); R.s = 0; R.v = 0; R.skip = false; g.sfx("door"); }
        return;
    }
    if(R.ph === "in"){
        if(step(R, dt, R.skip ? 4 : 1.6)){ R.ph = "depart"; R.u = 0; }
        if(R.s > R.w.total * .5) R.yaw = turnTo(R.yaw, WH.yaw, 3 * dt);
        return;
    }
    if(R.ph === "depart"){
        R.yaw = turnTo(R.yaw, WH.yaw, 2.4 * dt);
        R.door = clamp(1 - (R.u - .3) / 1.0, 0, 1);
        say(g, R, "stn_b3", "手や ものは、しっかり もっていてね。 いってらっしゃい！", 2.8);
        if(R.u > 1.3 && !R.said.clack){ R.said.clack = 1; g.sfx("clack"); }
        if(R.u >= 2.6){ R.ph = "fly"; R.u = 0; R.t = 0; R.preshow = false; R.tf = 0; R.boarded = true; g.sfx("start"); g.ui.toast("観覧車が回り始めます。てっぺんを目指します", 2400); }
        return;
    }
    if(R.ph === "fly" || R.ph === "back"){   // 観覧車は ぐるっと 1周だけ（2026-12-25：つづきの「月の村」は なし）。back＝とちゅうで「おりる」を えらんだ とき（少し 急ぐ）
        R.tf += dt; const bottom = R.A0 + TAU, done = wheelSpin(R, dt, bottom);
        R.air = clamp(Math.min(R.ang - R.A0, bottom - R.ang) / (PI * .6), 0, 1); R.frac = (R.ang - R.A0) / TAU;
        if(R.ph === "fly" && !R.said.top && R.ang - R.A0 > PI * .85){ R.said.top = 1; g.ui.toast("てっぺんです！ パークぜんたいが 見わたせるよ", 2800); }
        if(done){ R.ph = "open"; R.u = 0; g.sfx("clack"); }
        return;
    }
    if(R.ph === "open"){
        R.door = clamp((R.u - .4) / 1.0, 0, 1);
        say(g, R, "stn_x1", "おつかれさま！ 出口は、まっすぐ すすんでね。", 3.4);
        if(R.u >= 2.4){ R.ph = "off"; R.w = walker(wheelOffPts()); R.s = 0; R.v = 0; R.skip = false; R.preshow = true; g.sfx("door"); }
        return;
    }
    if(R.ph === "off"){
        const done = step(R, dt, R.skip ? 6 : (R.s < 3 ? 1.6 : WALK));
        if(R.s > R.w.total * .2) say(g, R, "stn_x3", "また、あそびに きてね！ ありがとうございました！", 3.6);
        if(done) finish(g, R, !R.quit);
    }
}
function wheelLeave(g, R){
    if(R.ph === "walkOn" || R.ph === "wait"){ const s = R.ph === "wait" ? R.w.total : R.s; if(R.ph === "wait" && g._wk) g._wk.skip = true; R.w = R.w.back(s, [[14.7, -14.7, 1.65]]); R.s = 0; R.v = 0; R.ph = "leave"; R.quit = true; if(R.h.skip) R.h.skip.style.display = "none"; g.ui.toast("ホームから戻ります", 2200); return; }
    if(R.ph === "stop" || R.ph === "in" || R.ph === "depart"){ R.quit = true; const tail = [[18.1, -18.4, PLAT], [16.4, -16.6, 1.65], [14.7, -14.7, 1.65]];
        if(R.ph === "stop"){ R.ph = "leave"; R.w = walker([[18.7, -20.6, PLAT]].concat(tail)); R.s = 0; R.v = 0; R.slot = -1; R.vel = R.om; }
        else if(R.ph === "in"){ R.ph = "leave"; R.hold = true; R.w = R.w.back(R.s, tail); R.s = 0; R.v = 0; }
        else { R.ph = "open"; R.u = 0; R.door = 0; }
        g.ui.toast("ゴンドラから戻ります", 2200); return; }
    if(R.ph === "fly"){ R.quit = true; R.ph = "back"; g.ui.toast("少し急いで下まで回ります", 2400); return; }
    if(R.ph === "back"){ R.quit = true; return; }
    if(R.ph === "open" || R.ph === "off"){ R.quit = true; R.skip = true; }
}
function wheelLeft(g, R){
    const full = TAU / R.om + 2.4, off = walker(wheelOffPts()).total / 2.4, ride = 2.6 + full + 1.6 + off, board = 3.0 + 1.8;
    switch(R.ph){
        case "walkOn": return walkTime(R) + Math.max(0, R.secs - R.wt - walkTime(R)) + board + ride;
        case "wait": return Math.max(0, R.secs - R.wt) + board + ride;
        case "stop": return (R.stop.D - R.stop.u) + 1.8 + ride;
        case "in": return (R.w.total - R.s) / 1.6 + ride;
        case "depart": return ride - R.u;
        case "fly": return Math.max(0, full - R.tf) + 1.6 + off;
        case "back": return Math.max(0, R.A0 + TAU - R.ang) / R.om + 1.6 + off;
        case "open": return 1.6 - R.u + off;
        case "off": case "leave": return walkTime(R);
    }
    return 0;
}

function finish(g, R, ok){
    if(R.ended) return; R.ended = true;
    const D = DOCKS[R.a.id];
    R.endPose = D.end;
    const q = g.ui._quiet; g.ui._quiet = true; try{ g.endRide(ok, !ok); } finally{ g.ui._quiet = q; }
    if(!ok) g.ui.toast(R.boarded ? "乗り物からおりました" : "乗り場を出ました", 1800);
}

export const dock = {
    build(K){ buildModels(K); },
    // 公園に いつも ある もの：通路（中の 見える 入口）と、停まって いる 船。乗って いる あいだは dyn が えがく
    parkDyn(g, D){
        const R = g.ride; if(R && g.mode === "ride" && R.xm === dock && (R.a.id === "ship" || (R.a.orig && R.a.orig.id === "ship"))) return;
        const d = DOCKS.ship.dock;
        vestAt(D, g.t, 44, -7, PI, 0, .1, THEMES.ship && THEMES.ship.acc);
        if(!(R && g.mode === "ride" && R.a._ext && R.a.id === "ship")) pushShip(g, D, {x: d.x, y: d.y + sn(g.t * 1.1) * .015, z: d.z, yaw: d.yaw, pit: 0});
    },
    // つづきの 新エリア（雲の むこう）でも、自分の 船・ゴンドラの まま
    extDyn(g, R, D){
        const c = R.camOut; if(!c) return; const yaw = c.yaw - g.lookYaw;
        if(R.a.id === "ship") pushShip(g, D, {x: c.eye[0] - sn(yaw) * SEAT[2], y: c.eye[1] - SEAT[1], z: c.eye[2] - cs(yaw) * SEAT[2], yaw, pit: 0});
        else if(R.a.id === "wheel"){ const gy = yaw - WH.yaw; pushGondola(D, c.eye[0] - WH.seatX * cs(gy), c.eye[1] - WH.seatY, c.eye[2] + WH.seatX * sn(gy), gy, 0); }
    },
    // 公園で 乗り場の 前から：南の 通路へ 歩いて 入る（そのあと 待ち列が ある ときは、おなじ 通路が そのまま つづく）
    enter(g, a){
        if(g.mode !== "walk" || !DOCKS[a.id] || !DOCKS[a.id].term) return false;
        const fa = {id: "dk_" + a.id, n: a.n + "の 乗り場", kind: "queue", vehicle: "deck", area: a.area, board: a.board, coin: 0, orig: a, desc: ""};
        const R = {a: fa, t: 0, s: 0, lap: 0, text: null, texts: {}, alt: .3, spd: 1, hits: 0, targets: [], fire: 0, spawn: 0, done: false, fade: 1};
        R.xm = dock; R.A = {env: "dock", xm: true}; R.auto = false; g.ride = R; g.mode = "ride"; g.lookYaw = 0; g.lookPitch = 0;
        const q = g.ui._quiet; g.ui._quiet = true; try{ g.ui.rideStart(fa); } finally{ g.ui._quiet = q; }
        dock.init(g, R, fa);
        return true;
    },
    init(g, R, a){
        hudInit(R); R.said = {}; R.u = 0; R.skip = false; R.quit = false; R.ended = false;
        R.ground = g.parkEnvAt(g.x, g.z);
        if(a.orig){   // 入口の 通路へ
            const D = DOCKS[a.orig.id], t = D.term;
            R.ph = "enter"; R.w = walker([[g.x, g.z, g.eyeH], [t.x, t.z + .9, g.eyeH], [t.x, t.z - D.sw, CORR]]); R.s = 0; R.v = 0; R.yaw = g.yaw; R.pit0 = g.pitch; R.fov0 = g.fov || 72; R.air = 0;
            g.pitch = 0; return;
        }
        R.preshow = true; R.air = 0; R.pit0 = 0;
        const lines = ANN_LINES[a.id] || []; R.ann = {done: {}, pre: 1};   // 乗りこみ中の 声を 止めない
        preloadVoices(["stn_b1", "stn_b3", "stn_x1", "stn_x3"].concat(lines.map((l) => l.id)));
        if(a.id === "ship") shipInit(g, R); else wheelInit(g, R, a);
        dock.envStep(g, R, 0);
    },
    envStep(g, R, dt){
        const gr = R.ground, air = Object.assign({}, gr, {near: (ZONES.center || gr).near, far: (ZONES.center || gr).far * 1.5});
        let z = envMix(gr, air, ease(R.air || 0));
        if(R.envFrom){ R.envT += dt; const k = ease(clamp(R.envT / 1.4, 0, 1)); if(k >= 1) R.envFrom = null; else z = envMix(R.envFrom, z, k); }
        ZONES.dock = z;
    },
    update(g, R, dt, inp){
        R.u += dt;
        if(R.a.orig){
            const done = step(R, dt, inp.act || R.skip ? FAST : WALK); if(inp.act) R.skip = true;
            if(!R.said.door && R.w.at(R.s)[1] < -6.6){ R.said.door = 1; g.sfx("door"); }
            dock.envStep(g, R, dt);
            set(R.h.top, pill("乗り場へ　" + R.a.orig.n)); set(R.h.hint, pill("E：速く歩く" + lookTip()));
            if(done){ const a = R.a.orig; if(R.quit){ R.endPose = DOCKS[a.id].end; const q = g.ui._quiet; g.ui._quiet = true; try{ g.endRide(false, true); } finally{ g.ui._quiet = q; } } else g.dockInside(a); }
            return;
        }
        const a = R.a;
        if(a.id === "ship") shipUpdate(g, R, dt, inp); else wheelUpdate(g, R, a, dt, inp);
        if(g.ride !== R) return;   // 雲の むこうへ（つづき）／ おりた
        dock.envStep(g, R, dt);
        if(R.cap) capShow(R, g); else voiceTick(g);
        const walking = R.ph === "walkOn" || R.ph === "off" || R.ph === "leave" || R.ph === "in";
        const waiting = R.ph === "wait" && R.secs > 0;
        set(R.h.top, pill((walking ? "歩いています　" : waiting ? "順番待ち　" : "") + a.n + (waiting ? "　あと約" + fmtWait(Math.max(0, R.secs - R.wt) / 60) : "")));
        set(R.h.hint, pill(walking ? "E：速く歩く" + lookTip() : "まわりを見わたせます" + lookTip()));
    },
    camera(g, R){
        const walking = R.ph === "enter" || R.ph === "walkOn" || R.ph === "off" || R.ph === "leave" || R.ph === "in" || R.ph === "wait" || R.ph === "stop";
        if(R.a.id === "wheel" && (R.ph === "depart" || R.ph === "fly" || R.ph === "ext" || R.ph === "back" || R.ph === "open")){
            const a = R.a, p = R.slot >= 0 ? wheelPos(a, R.ang, R.slot) : [21, 2, -21], k = g.veil ? g.veil.k : 0;
            return {eye: [p[0] + WH.seatX, p[1] + WH.seatY, p[2]], yaw: (R.ph === "depart" ? R.yaw : WH.yaw) + g.lookYaw, pitch: g.lookPitch - .08 * (1 - k) * clamp((R.ph === "depart" ? R.u / 2 : 1), 0, 1), fov: 72 - 3 * k};
        }
        if(walking){
            const p = R.w.at(R.s), bob = (R.v || 0) > .3 && R.s < R.w.total - .05 ? sn(g.t * 9) * .028 : 0;
            const enterK = R.ph === "enter" ? clamp(R.u / .8, 0, 1) : 1;
            const offK = R.a.id === "wheel" && R.ph === "off" ? 1 - clamp((R.u - 2.4) / .8, 0, 1) : 0;   // 観覧車を おりる とき、ゴンドラの 中の 向きから 少しずつ 前を むく
            const pit = (R.pit0 || 0) * (1 - enterK) - .08 * offK;
            return {eye: [p[0], p[2] + bob, p[1]], yaw: R.yaw + g.lookYaw, pitch: pit + g.lookPitch * .8, fov: R.ph === "enter" ? lerp(R.fov0, 72, enterK) : 72};
        }
        // 船の 上
        const pose = shipPose(g, R), e = local(pose, SEAT[0], SEAT[1], SEAT[2]), k = g.veil ? g.veil.k : 0;
        const tk = R.ph === "depart" ? 0 : R.ph === "fly" ? clamp(R.tf / 2, 0, 1) : R.ph === "land" ? 1 - clamp(R.u / 1.2, 0, 1) : 1;
        return {eye: e, yaw: pose.yaw + g.lookYaw, pitch: pose.pit * .8 + g.lookPitch - .07 * tk * (1 - k), fov: 72 - 3 * k};
    },
    dyn(g, R, D){
        const id = R.a.orig ? R.a.orig.id : R.a.id;
        if(id === "ship"){
            const p = R.ph === "enter" || R.ph === "walkOn" || R.ph === "off" || R.ph === "leave" ? R.w.at(R.s) : null;
            const o = p ? -7 - p[1] : 0, open = p ? clamp(Math.min((o - 5.0) / 2.2, (12.6 - o) / 1.8), 0, 1) : 0;
            vestAt(D, g.t, 44, -7, PI, R.ph === "enter" ? 0 : open, .1, THEMES.ship && THEMES.ship.acc);
            pushShip(g, D, R.a.orig ? {x: DOCKS.ship.dock.x, y: DOCKS.ship.dock.y, z: DOCKS.ship.dock.z, yaw: DOCKS.ship.dock.yaw, pit: 0} : shipPose(g, R));
        }
    },
    hud(R){
        if(!R || R.a.orig || !R.ph) return R && R.a ? R.a.n : "";
        const s = R.a.id === "ship" ? shipLeft(R) : wheelLeft(null, R);
        return "のこり " + Math.max(0, Math.ceil(s)) + "秒";
    },
    // 雲の むこうの 新エリアが おわった あと、まだ のこって いる 時間（帰り道と おりて 歩く ぶん）
    afterSec(R){ if(R.a.id === "ship"){ const L = shipLegs(); return L.tBack + LAND + OFF_T(); } return PI / (TAU / R.a.dur) + 2.4 + 1.6 + walker(wheelOffPts()).total / 2.4; },
    leave(g, R){
        if(R.a.orig){ if(!R.quit){ R.quit = true; R.w = R.w.back(R.s, [[DOCKS[R.a.orig.id].end.x, DOCKS[R.a.orig.id].end.z, 1.65]]); R.s = 0; R.v = 0; g.ui.toast("乗り場から戻ります", 2000); } return; }
        if(R.a.id === "ship") shipLeave(g, R); else wheelLeave(g, R);
    },
    // 雲の むこうから 帰って くる（帰り道から つづける）
    resume(g, R){
        hudInit(R); R.u = 0; R.preshow = false; R.quit = R.quit || false;
        if(R.a.id === "ship"){ R.ph = "back"; R.sf = 0; R.tf = 0; R.spd = 6; R.air = 1; if(R.quit){ R.spd = 9; } }
        else { R.ph = "back"; R.ang = R.A0 + PI; R.vel = R.om * .6; R.air = 1; R.tf = 0; R.door = 0; }
        veilTo(g, 0, .34, [1, .95, .93]);
        g.ui.toast("雲を抜けて、パークの空へ戻ります", 2600);
        dock.envStep(g, R, 0);
    },
    end(g, R, ok){
        if(R.a.id === "wheel" && R.ang !== undefined && R.ph !== "ext") g.wheelOff = R.ang - (PI + g.t / R.a.dur * TAU);
        if(R.ph !== "ext") veilTo(g, 0, .6, [.93, .94, 1]);
        if(!ok) stopVoices(R);   // ぶじに おりた ときは お別れの こえを さいごまで
        capHide(); clearRoot(); bodyOn("queue", false);
    }
};
