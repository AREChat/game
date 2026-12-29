// ===== ゴースト・ギャラリー「おやしき ツアー」（2026-12-06）=====
//  ホーンテッドマンション ふうに、 じゅっこの おへやを 約5ふんかけて ゆっくり めぐる。 モコが おへやごとに かいせつ（声）をする。
//  げんかんホール → ごせんぞの かいろう → としょしつ → ぶとうかい → しょくどう → じっけんしつ → かがみの ま → とけいの ま → おにわ → パーティー。
//  ハロウィン（9/1〜10/31）／クリスマス（11/1〜12/25）は おへやの かざり・かいせつ・おばけの ようすが かわる。
//  レールの したに おちる ような ゆれは ない（ゆったり すすむ のりもの）。
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn, lookTip, TICKET_COST, yen} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlashSoft} from "./df-voice.js";
import {ZONES} from "./df-data.js";
import {ghostSeason, SEASONS} from "./df-ghost.js";
import {festPer, FEST} from "./df-x-season-fest.js";
import {GHOUR_LINES as LINES} from "./df-x-ghostour-lines.js";
import {spriteReady} from "./df-sprites.js";
const sn = Math.sin, cs = Math.cos, PI = Math.PI;
export const GT0 = [6000, 5200];         // ツアーの ばしょ（とおい ところ）
export const DEPD = 25.8, TUN = 30, TUN_IN = 11, V0 = 2 * DEPD / 7.0, VE = 1.0;   // まえぶたいの しゅっぱつで はしる きょり／トンネルの ながさ／トンネルの なかで ツアーに つなぐ ばしょ（いりぐちから）／つなぎめの はやさ→へやの ゆっくり
const LX0 = -(TUN - TUN_IN), TIN = 2 * (1.6 - LX0) / (V0 + VE);   // ツアーの はじめ：トンネルの なかから はしって へやに はいる（くらくしない：2026-12-22）
const SP = 34, RL = 24, RWH = 8, GM = "gh_", NR = 10, LEAD0 = TIN + .8, TRANS = 3.4;
export const ROOMS = [
    {n: "げんかんホール", ic: "🏰", f: "f_marble", w: "s_cream", fog: [.10, .08, .15], amb: [.48, .44, .54], H: 6.6},
    {n: "ごせんぞの かいろう", ic: "🖼️", f: "slabr", w: "slab", fog: [.07, .04, .10], amb: [.40, .32, .46], H: 5.2},
    {n: "としょしつ", ic: "📚", f: "f_wood", w: "s_wood", fog: [.09, .06, .04], amb: [.46, .38, .30], H: 6.0},
    {n: "ダンスの ま", ic: "💃", f: "f_marble", w: "slab", fog: [.10, .06, .13], amb: [.50, .42, .56], H: 7.4},
    {n: "食堂", ic: "🍰", f: "f_wood", w: "s_stone", fog: [.10, .06, .06], amb: [.50, .40, .36], H: 5.8},
    {n: "じっけんしつ", ic: "🧪", f: "f_green", w: "s_green", fog: [.04, .09, .08], amb: [.34, .46, .44], H: 5.6},
    {n: "鏡の ま", ic: "🪞", f: "f_blue", w: "s_blue", fog: [.05, .08, .16], amb: [.38, .44, .62], H: 5.8},
    {n: "時計の ま", ic: "🕰️", f: "f_wood", w: "s_wood", fog: [.08, .06, .03], amb: [.44, .36, .26], H: 6.8},
    {n: "おにわ", ic: "🌙", f: "f_grass", w: "s_night", fog: [.03, .05, .13], amb: [.30, .38, .56], H: 0},
    {n: "パーティー", ic: "🎉", f: "f_marble", w: "slab", fog: [.12, .07, .15], amb: [.56, .48, .60], H: 7.0}
];
const KID = {1: "gh_k0", 2: "gh_k3", 3: "gh_k4", 4: "gh_k5", 6: "gh_k2", 8: "gh_k1", 9: "gh_k6"};   // おへやの おわりに ひょっこり でる おばけの こ
const SEA_SK = {halloween: "h", christmas: "c2"};
const id = (n, k) => "gh_t0" + n + k;
const ZKEY = "gh_tour";
const sg = (s) => ((s >>> 0) % 1000) / 1000;

// ---------- じかんわり（かいせつの ながさで おへやの ながさが きまる）----------
let PLANS = {};
export function plan(sea){
    if(PLANS[sea]) return PLANS[sea];
    const rooms = [], E = [], pops = []; let t = 0;
    for(let n = 0; n < NR; n++){
        const ids = [id(n, "a"), id(n, "b"), id(n, "c")]; if(SEA_SK[sea]) ids.splice(1, 1, id(n, SEA_SK[sea]));   // きせつの おへやは、 ふつうの 2つめの かいせつの かわりに きせつの ひとことを いれる
        let free = t + (n === 0 ? LEAD0 : TRANS - .4);
        for(const i of ids){ E.push([free, i]); free += LINES[i][2] + .35; }
        if(KID[n]){ E.push([free + .1, KID[n]]); pops.push({t: free + .1, n}); free += LINES[KID[n]][2] + .4; }
        const len = Math.max(28.5, free - t + 2.2);
        rooms.push({n, t0: t, t1: t + len}); t += len;
    }
    return (PLANS[sea] = {rooms, E, pops, total: t + 2.6});
}
export const tourTotal = (sea) => plan(sea).total;
export const roomAt = (sea, t) => { const P = plan(sea); for(const r of P.rooms) if(t < r.t1) return r; return P.rooms[NR - 1]; };

// ---------- げんかんホールの だいかいだん（2026-12-11）----------
//  いままでは めの たかさが いつも 1.42m で、 かいだんの だんの なかや 下を とおりぬけていた。
//  → だんを ひとつずつ のぼって、 2かいの ろうか（おどりば）を とおり、 ごせんぞの かいろうの いりぐちの くだりかいだんで おりる。
export const STAIR = {rise: .28, run: .42, up: 20.4, top: 8 * .28, dn: 3.4, hall: 23.4, wide: 3.6};   // 1だんの たかさ・おくゆき／のぼり だん0の まんなか（へや1）／くだり だん0の まんなか（へや2）
//  ゆかの たかさ（そのへやの lx で）。 だんの まんなかを むすぶ 線なので、 だんの うえから め は 1.28〜1.56m。
export function floorY(n, lx){
    const S = STAIR;
    if(n > 0 && lx < 0) return floorY(n - 1, lx + SP);   // まえの へやの ろうか
    if(n === 0){ if(lx >= SP) return floorY(1, lx - SP); return clamp(((lx - S.up) / S.run + 1) * S.rise, 0, S.top); }
    if(n === 1) return clamp(((S.dn - lx) / S.run + 1) * S.rise, 0, S.top);
    return 0;
}
// トンネルの なか：まえぶたい（+z むき）と ツアー（+x むき）で ぜんぶ おなじ。 lat＝みぎが +、 fwd＝いりぐちから すすむ きょり。
export function tunnelPieces(wall, glw, T){
    const mk = (lat, y, fwd, sx, sy, sz, m) => wall(lat, y, fwd, sx, sy, sz, m);
    // （かべ・てんじょう・ゆか は ながさ TUN の 1まいずつ。 まえぶたいは z、 ツアーは x のむきに あわせて、 wall が sx/sz を いれかえる）
    mk(-3.1, 0, TUN / 2, .3, 4.6, TUN, "s_ink"); mk(3.1, 0, TUN / 2, .3, 4.6, TUN, "s_ink"); mk(0, 4.6, TUN / 2, 6.5, .3, TUN, "s_ink"); mk(0, -.3, TUN / 2, 6.5, .3, TUN, "s_ink");
    for(let i = 0; i < 18; i++){ const f = 1.5 + i * 1.6, a = .3 + .3 * sn(T * 3 + i);
        glw((i % 2 ? 2.4 : -2.4), 1.4 + .6 * sn(T + i), f, .6, [.6, 1, .85], a);
        mk((i % 2 ? -1.2 : 1.2) + sn(T + i) * .4, 1.8 + .4 * sn(T * 1.3 + i * 2), f + 1, .8, .8, .8, "wisp"); }
}
// ---------- よこの ゆれ（とびら・ろうかでは ちいさく、 しょくどうは テーブルの よこを とおる）----------
//  とびらの はしら（よこ 1.85m）や ろうかの しょくだい（よこ 1.7m）に、 め や からだが ふれない ように。
const sstep = (a, b, x) => ease((x - a) / (b - a));
function sideOf(m, lxp){
    const d = Math.min(lxp, RL - lxp), k = sstep(.2, 1.6, d);   // へやの なか（かべから 1.6m いじょう）で 1
    const amp = lerp(1.0, m === 4 ? .5 : 1.7, k);
    const off = m === 4 ? -3.8 * sstep(.4, 2.6, lxp) * (1 - sstep(21.4, 24.2, lxp)) : 0;   // しょくどう：ながい テーブルの よこを あるく
    return {amp, off};
}

// ---------- カメラの みち（へやの なかは ゆっくり、 へやと へやの あいだの ろうかは すこし はやく）----------
const inEndOf = (n) => n === 0 ? STAIR.hall : 22.4;   // げんかんホールは かいだんの うえ（とびらの まえ）まで のぼる
export function route(sea, t){
    const P = plan(sea), r = roomAt(sea, t), n = r.n, b = GT0[0] + n * SP, tl = t - r.t0, len = r.t1 - r.t0;
    const inEnd = inEndOf(n), inStart = 1.6;
    let lx, lr = 0;
    const t0n = n > 0 ? TRANS : TIN;
    if(n > 0 && tl < TRANS){ const u = ease(tl / TRANS); lx = lerp(inEndOf(n - 1) - SP, inStart, u); }
    else if(n === 0 && tl < TIN){ lx = LX0 + V0 * tl - (V0 - VE) / (2 * TIN) * tl * tl; }   // トンネルを はしって へやへ（だんだん ゆっくり）
    else { const u = clamp((tl - t0n) / (len - t0n - 2.2), 0, 1); lx = lerp(inStart, inEnd, u); }
    const ru = clamp((tl - (n > 0 ? TRANS : 0)) / Math.max(1, len - (n > 0 ? TRANS : 0)), 0, 1);
    const m = lx < 0 ? n - 1 : n, sd = n === 0 && lx < 0 ? {amp: 1, off: 0} : sideOf(m, lx < 0 ? lx + SP : lx);
    lr = (sd.amp * sn(t * .31) + sd.off + (n === 8 ? 1.2 * sn(t * .17) * Math.sin(Math.PI * ru) : 0)) * (n === 0 && lx < 1.6 ? clamp((lx + 3) / 4.6, 0, 1) : 1);   // トンネルでは まんなか   // へやの さかいで カメラが とばない よう、 ゆれは つながるように
    return {n, b, lx, lr, x: b + lx, z: GT0[1] - lr, fy: floorY(n, lx), tl, u: ru, r};
}
const gaze = (n, u, T) => [0, .5 * sn(u * TAU * 1.5), .55 * sn(u * TAU * 1.2 + 1), .42 * sn(u * TAU * 1.6), -.4 * sn(u * TAU * 1.4), .38 * sn(u * TAU * 1.7), .5 * sn(u * TAU * 1.5 + 2), .4 * sn(u * TAU * 1.3), .35 * sn(u * TAU * 1.6), .32 * sn(u * TAU * 1.4)][n] + .02 * sn(T * .6);
// 部屋の さかいで 向きが 1コマで とばない よう、ろうかを わたる あいだに「まえの 部屋の おわりの 向き」から「つぎの 部屋の はじめの 向き」へ ゆっくり かえる（2026-12-30）
const gazeOf = (rt, T) => rt.n > 0 && rt.tl < TRANS ? lerp(gaze(rt.n - 1, 1, T), gaze(rt.n, 0, T), ease(rt.tl / TRANS)) : gaze(rt.n, rt.u, T);

// ---------- だまし絵の 肖像画（2026-12-11 「おやしきの あるじ」、 2026-12-13 かいろうの 10まい ぜんぶ）----------
//  ごせんぞの かいろう（へや1）の かべの がくぶちは ぜんぶ、 どこから 見ても こっちを 見る 肖像画。
//  絵（img/chara/<key>_f.webp）の 目は まっすぐ 前を 見て いる（モナリザの だまし絵）。 さらに 白目（ew）を かさねて
//  えがいた 黒目を かくし、 黒目（ep）だけを のっている 人の ほうへ うごかす ので、 よこから 見ても 目が おいかけて くる。
//  絵は tools/ghost_portrait.py（あるじ）と tools/ghost_gallery.py（ほかの 9まい）で 作る（480x600px = 2.4m x 3.0m、 1px = 5mm）。 虫は いっさい 入れない。
//  i：がくぶちの ならびの なんばんめ（lx = 2.6 + i * 4.6）、 sd：かべ（-1 / 1）、 eyes：目の 中心（絵の まんなか から px：みぎ・した が プラス）、
//  e：白目の 半径（よこ・たて・ふち px）、 ir：黒目の 半径（よこ・たて px）。 数字は 絵を 作る py と おなじ に する
export const PORTRAIT_BASE = {room: 1, lr: 7.74, y0: 1.05, w: 2.4, h: 3.0, px: .005, gain: 1.5, dw: .015, dp: .03};   // かべから の きょり・ゆかから の たかさ・大きさ・きき・かべから うかせる きょり（白目・黒目）
export const PORTRAITS = [
    {key: "gh_portrait", ew: "gh_eyew", ep: "gh_eyep", name: "おやしきの あるじ", i: 2, sd: -1, eyes: [[-45, -42], [45, -42]], e: [40, 47, 4], ir: [25, 25]},
    {key: "gh_pt1", ew: "gh_ew1", ep: "gh_ep1", name: "きしの ごせんぞ", i: 0, sd: -1, eyes: [[-40, -32], [40, -32]], e: [30, 34, 4], ir: [17, 17]},
    {key: "gh_pt2", ew: "gh_ew2", ep: "gh_ep2", name: "ひいおじいさま", i: 1, sd: -1, eyes: [[-44, -54], [44, -54]], e: [28, 31, 4], ir: [16, 16]},
    {key: "gh_pt3", ew: "gh_ew3", ep: "gh_ep3", name: "コックの ごせんぞ", i: 3, sd: -1, eyes: [[-42, -28], [42, -28]], e: [32, 37, 4], ir: [19, 19]},
    {key: "gh_pt4", ew: "gh_ew4", ep: "gh_ep4", name: "せんちょうの ごせんぞ", i: 4, sd: -1, eyes: [[-42, -38], [42, -38]], e: [32, 37, 4], ir: [19, 19]},
    {key: "gh_pt5", ew: "gh_ew5", ep: "gh_ep5", name: "ゆうれいの おひめさま", i: 0, sd: 1, eyes: [[-44, -26], [44, -26]], e: [38, 46, 4], ir: [24, 26]},
    {key: "gh_pt6", ew: "gh_ew6", ep: "gh_ep6", name: "おやしきの おくさま", i: 1, sd: 1, eyes: [[-40, -20], [40, -20]], e: [32, 38, 4], ir: [19, 20]},
    {key: "gh_pt7", ew: "gh_ew7", ep: "gh_ep7", name: "ちいさな ぼっちゃん", i: 2, sd: 1, eyes: [[-42, -4], [42, -4]], e: [38, 44, 4], ir: [24, 24]},
    {key: "gh_pt8", ew: "gh_ew8", ep: "gh_ep8", name: "まほうの おばあさま", i: 3, sd: 1, eyes: [[-40, -28], [40, -28]], e: [29, 32, 4], ir: [17, 17]},
    {key: "gh_pt9", ew: "gh_ew9", ep: "gh_ep9", name: "おやしきの ねこ", i: 4, sd: 1, eyes: [[-46, -38], [46, -38]], e: [36, 40, 4], ir: [8, 26], m: [22, 10]},   // ねこの 目は たての ほそい ひとみ（ななめに はみださない よう すこし せまく）
].map((q) => Object.assign({}, PORTRAIT_BASE, q, {lx: 2.6 + q.i * 4.6,
    mx: q.m ? q.m[0] : q.e[0] - q.ir[0] - 3, my: q.m ? q.m[1] : q.e[1] - q.ir[1] - 3,   // 黒目が うごける はば（px）：白目の 中に おさまる
    hw: Math.ceil(q.e[1] + q.e[2] + 2), hp: Math.ceil(q.ir[1] + 2)}));          // 白目・黒目の 絵の 半分の たかさ（px。 絵の 下はし が y）
export const PORTRAIT = PORTRAITS[0];   // むかしの 名前（おやしきの あるじ）
export const portraitAt = (i, sd) => PORTRAITS.find((q) => q.i === i && q.sd === sd);
//  b：へやの はじまりの x。 cam：のっている 人の め。 Q：PORTRAITS の 1まい（なければ あるじ）。
//  かえす もの：D に いれる 絵（fixed：かべに そって うごかない）と、 黒目の ずれ（テスト用）
export function portraitParts(b, cam, Q = PORTRAIT){
    const sd = Q.sd, yaw = sd > 0 ? 0 : PI, nx = sn(yaw), nz = cs(yaw), rx = cs(yaw), rz = -sn(yaw);
    const cx = b + Q.lx, cz = GT0[1] - sd * Q.lr, cy = Q.y0 + Q.h / 2, out = [], offs = [];
    out.push({p: Q.key, x: cx, y: Q.y0, z: cz, yaw, fixed: true, ns: true});
    for(const [ex, ey] of Q.eyes){
        const wx = cx + rx * ex * Q.px, wy = cy - ey * Q.px, wz = cz + rz * ex * Q.px;
        const vx = cam[0] - wx, vy = cam[1] - wy, vz = cam[2] - wz, dist = Math.hypot(vx, vy, vz) || 1;
        let ux = Q.gain * (vx * rx + vz * rz) / dist, uy = Q.gain * vy / dist; const l = Math.hypot(ux, uy); if(l > 1){ ux /= l; uy /= l; }
        const ox = ux * Q.mx * Q.px, oy = uy * Q.my * Q.px; offs.push([ox, oy, (vx * nx + vz * nz)]);
        out.push({p: Q.ew, x: wx + nx * Q.dw, y: wy - Q.hw * Q.px, z: wz + nz * Q.dw, yaw, fixed: true, ns: true});
        out.push({p: Q.ep, x: wx + rx * ox + nx * Q.dp, y: wy + oy - Q.hp * Q.px, z: wz + rz * ox + nz * Q.dp, yaw, fixed: true, ns: true});
    }
    return {D: out, offs};
}
const canImg = (n) => typeof Image !== "undefined" && spriteReady(n);

// ---------- モジュール ----------
export const ghostTour = {
    init(g, R, a){
        const sea = R.sea || ghostSeason(g); R.sea = sea; R.pl = plan(sea); R.ev = R.pl.E.slice().sort((p, q) => p[0] - q[0]); R.evi = 0; R.F = {}; R.tour = true; R.preshow = false; R.fin = 0; R.pop = null; R.flicker = 0;
        const th = ROOMS[0], pz = ZONES.gh_pre; ZONES[ZKEY] = pz ? {fog: pz.fog.slice(), near: pz.near, far: pz.far, amb: pz.amb.slice(), light: (pz.light || [.2, .7, .2]).slice()} : {fog: th.fog.slice(), near: 7, far: 38, amb: th.amb.slice(), light: [.2, .7, .2]};   // まえぶたいの あかりから ゆっくり かえる
        R.A = {env: ZKEY, xm: true, tour: true}; R.cap = null; g.lookYaw = 0; g.lookPitch = 0; R.sc = 0;
        stopVoices(R); preloadVoices(Object.keys(LINES)); for(const Q of PORTRAITS) for(const k of [Q.key, Q.ew, Q.ep]) canImg(k);   // だまし絵を はやめに よみはじめる
        bodyOn("ghosttour", true); const r = root(); clearRoot();
        R.h = {top: el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(11px,min(2.6vw,3.8vh),17px)"), hint: el("div", "xh xhint", "", "left:10px;bottom:46px;font-size:clamp(10px,2.4vw,14px);max-width:calc(100vw - 20px)")};
        for(const k of ["top", "hint"]) r.appendChild(R.h[k]);
        const blk = document.createElement("div"); blk.style.cssText = "position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:3"; r.appendChild(blk); R.h.blk = blk;   // 2026-12-23：はじまりの 1コマだけ まっくらに なっていた（opacity:1 のまま 最初の 描画が でた）→ 0 から
        const vg = document.createElement("div"); vg.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse 70% 80% at 50% 52%,rgba(0,0,0,0) 50%,rgba(10,0,20,.6) 100%)"; r.appendChild(vg);
        g.ui.toast(SEASONS[sea].ic + " お屋敷ツアー  10の おへやを 5ふんかけて めぐるよ", 3800);
    },
    update(g, R, dt, inp){
        const t = R.t, T = g.t, P = R.pl, sea = R.sea;
        // ---- スキップ（つぎの おへやの はじまりへ）----
        // ---- 声 ----
        while(R.evi < R.ev.length && R.ev[R.evi][0] <= t){ const e = R.ev[R.evi++], L = LINES[e[1]]; if(L && t - e[0] < 3.2) speak(g, R, e[1], L[0], L[1], L[2], false, {keep: true}); }
        const rt = route(sea, t), n = rt.n, th = ROOMS[n];
        // ---- あかり（おへやごとに いろが かわる）----
        { const z = ZONES[ZKEY], k = Math.min(1, dt * 1.6); for(let i = 0; i < 3; i++){ z.fog[i] += (th.fog[i] - z.fog[i]) * k; z.amb[i] += (th.amb[i] - z.amb[i]) * k; } z.far += ((n === 8 ? 52 : 38) - z.far) * k; z.near += (7 - z.near) * k; z.light[2] += (.2 - z.light[2]) * k; }
        // ---- おへやの できごと（いちど だけ）----
        const once = (k, u, fn) => { const key = k + n; if(!R.F[key] && rt.u >= u && rt.tl > TRANS - 1){ R.F[key] = 1; fn(); } };
        once("a", .25, () => { if(n === 1){ g.sfx("rumble"); } });
        once("b", .52, () => { if(n === 1){ fxFlashSoft(.55, "#cfe4ff"); g.sfx("boo"); R.flicker = 1; } if(n === 3){ g.sfx("sparkle"); } if(n === 5){ g.sfx("boo"); fxFlashSoft(.5, "#e8ffe0"); } if(n === 8){ g.sfx("sparkle"); } });
        once("c", .55, () => { if(n === 7){ for(let i = 0; i < 3; i++) setTimeout(() => { try{ g.sfx("bell"); }catch(_e){} }, i * 900); fxFlashSoft(.4, "#fff0c8"); R.flicker = 1; } });
        once("s1", .36, () => g.sfx("whoosh")); once("s2", .74, () => g.sfx("whoosh"));
        once("d", .78, () => { if(n === 9){ g.sfx("sparkle"); fxFlashSoft(.35, "#fff6c8"); } if(n === 2 || n === 6){ g.sfx("whoosh"); } });
        // ひょっこり ばあっ：おへやの おわりの おばけの こ
        for(const p of P.pops) if(!R.F["pop" + p.t] && t >= p.t){ R.F["pop" + p.t] = 1; R.pop = {t: p.t, n: p.n}; g.sfx("boo"); }
        R.flicker = Math.max(0, R.flicker - dt * 1.6);
        // ---- まくの ふぇーど ----
        let b = 0;   // はじまりの まっくらは なし（トンネルから そのまま）／ちかちかも しない
        // 2026-12-24：鐘の へやなどで 0.6びょう だけ 画面が うすく 暗くなる のも やめた（一瞬 暗くなる 演出は 不要）。R.flicker は ゆれと 部屋の ひかり だけに つかう
        // 2026-12-23：おわりの くらくする 演出は やめた（そのまま つづきの「屋根裏の 影絵劇場」へ）
        R.h.blk.style.opacity = String(b);
        if(t >= P.total && !R.fin){ R.fin = 1; g.sv.coins += 15; g.ui.toast("🕯️ おやしき ツアー かんりょう！", 3600); g.sfx("gold"); }
        if(R.fin) g.endRide(true, true);
        // ---- ひょうじ ----
        const S = SEASONS[sea];
        R.h.top.innerHTML = "<span class='xpill' style='border:2px solid #b8f0e0;box-shadow:0 0 14px rgba(150,255,220,.6)'>" + S.ic + " " + (n + 1) + "/" + NR + "　" + th.ic + " " + th.n + "</span>";
        R.h.hint.innerHTML = "<span class='xpill'>" + (lookTip() || "指で みまわせる") + "　⏩：つぎの おへやへ</span>";
        capShow(R, g);
    },
    camera(g, R){
        const T = g.t, t = Math.min(R.t, R.pl.total), rt = route(R.sea, t), n = rt.n, sh = (R.flicker || 0) * .02;
        const jr = () => (Math.random() - .5) * sh;
        return {eye: [rt.x + jr(), 1.42 + rt.fy + .025 * sn(T * 1.1) + jr(), rt.z + jr()], yaw: PI / 2 + gazeOf(rt, T) + g.lookYaw, pitch: g.lookPitch + .01 * sn(T * .8), roll: .012 * sn(T * .7), fov: ((typeof window !== "undefined" && window.innerWidth < window.innerHeight) ? 1.3 : 1) * 76};
    },
    dyn(g, R, D){ tourDyn(g, R, D); },
    hud(R){ return "ゴースト・ギャラリー  お屋敷ツアー"; },
    end(g, R){ stopVoices(R); capHide(); clearRoot(); bodyOn("ghosttour", false); }
};

// ---------- えがく ----------
export function tourPreview(g, sea, D){ tourDyn(g, {sea, t: 0, pl: plan(sea), pop: null, F: {}}, D, true); }   // まえぶたいの 出口の むこうに、ツアーの げんかんホールを 先に 見せる（2026-12-25）
function tourDyn(g, R, D, pv){
    const T = g.t, sea = R.sea, SE = SEASONS[sea], t = Math.min(R.t, R.pl.total), rt = route(sea, t), cam = [rt.x, 1.42 + rt.fy, rt.z], halloween = sea === "halloween", per = festPer(g, sea), F = per && FEST[per], xmas = sea === "christmas" || !!per;   // お正月・冬・春・夏・秋も、 クリスマスと おなじ ばしょに きせつの かざり
    const map = SE.map || {}, gn = (m) => GM + (map[m] || m), CZ = GT0[1];
    const nowN = rt.n;
    if(!pv && rt.n === 0 && rt.lx < 8){   // まえぶたいの トンネルと おなじもの（けしゴムの つなぎめが ないように）
        tunnelPieces((lat, y, fwd, sx, sy, sz, m) => D.push({m: GM + m, x: GT0[0] - TUN + fwd, y, z: CZ - lat, yaw: m === "wisp" ? T : 0, sx: sz, sy, sz: sx}), (lat, y, fwd, w, c, a) => D.push({s: "glow", x: GT0[0] - TUN + fwd, y, z: CZ - lat, w, h: w, c, a}), T);
    }
    // のっている ゴーストカーは 見えなくする（じぶんの のりものは ひょうじしない：2026-12-21）。 のりばで のりこむ ところは そのまま
    for(let n = Math.max(0, nowN - 1); n <= Math.min(NR - 1, nowN + 1); n++){
        const b = GT0[0] + n * SP, th = ROOMS[n], H = th.H || 6, garden = n === 8;
        const P = (m, lx, y, lr, o) => { o = o || {}; const f = F && (m === "xtree" ? F.tree : m === "gift" ? F.gift : m === "snowman" ? F.man : null), sc = (o.sc || 1) * (f ? f[1] : 1); D.push({m: f ? f[0] : GM + m, x: b + lx, y, z: CZ - lr, yaw: o.yaw || 0, sx: o.sx || sc, sy: o.sy || sc, sz: o.sz || sc, rx: o.rx || 0}); };
        const GH = (m, lx, y, lr, o) => { o = o || {}; const x = b + lx, z = CZ - lr, sc = o.sc || 1; D.push({m: gn(m), x, y, z, yaw: o.yaw !== undefined ? o.yaw : Math.atan2(cam[0] - x, cam[2] - z), sx: sc, sy: o.sy || sc, sz: sc, rx: o.rx || 0}); };
        const G = (lx, y, lr, w, c, a) => D.push({s: "glow", x: b + lx, y, z: CZ - lr, w, h: w, c, a});
        const lxc = rt.n === n ? rt.lx : (n < rt.n ? 40 : -20), near = (lx, r) => Math.abs(lxc - lx) < r;
        const fl = (s) => .8 + .2 * sn(T * 9 + s * 2.3);
        // ---- へやの かたち ----
        if(!garden){
            P(th.f, 12, -.3, 0, {sx: 24.2, sy: .3, sz: 16.2}); P(th.w, 12, H, 0, {sx: 24.2, sy: .4, sz: 16.2});
            for(const sd of [-1, 1]){ P(th.w, 12, 0, sd * 8.1, {sx: 24.2, sy: H, sz: .5}); P("slabg", 12, .9, sd * 7.8, {sx: 24, sy: .1, sz: .1}); P("slabg", 12, H - .6, sd * 7.8, {sx: 24, sy: .16, sz: .1}); }
            for(const lx of [0, RL]){ for(const sd of [-1, 1]) P(th.w, lx, 0, sd * 4.95, {sx: .5, sy: H, sz: 6.2}); P(th.w, lx, 4.3, 0, {sx: .5, sy: H - 4.3, sz: 3.8}); P("slabg", lx, 4.2, 0, {sx: .56, sy: .14, sz: 3.9}); }
            if(n < NR - 1){   // ろうか（げんかんホールの つぎは かいだんを のぼった 2かいの ろうか：ゆかが たかく、 てんじょうも たかい）
                const cf = n === 0 ? STAIR.top : 0, ch = n === 0 ? 5.2 : 4.2;
                P(th.f, 29, -.3, 0, {sx: 10.2, sy: .3, sz: 4.6}); P(th.w, 29, ch, 0, {sx: 10.2, sy: .3, sz: 4.6});
                if(cf) P(th.f, 29.25, 0, 0, {sx: 10, sy: cf, sz: 4.2});
                for(const sd of [-1, 1]){ P(th.w, 29, 0, sd * 2.3, {sx: 10.2, sy: ch, sz: .4}); P("cand", 27, cf, sd * 1.7, {sc: .9, yaw: sd > 0 ? PI : 0}); P("cand", 31.5, cf, sd * 1.7, {sc: .9, yaw: sd > 0 ? PI : 0}); for(const lx of [27, 31.5]) for(let q = -2; q <= 2; q++) G(lx + .01, 1.3 + cf, sd * 1.7 + q * .2, .4 * fl(lx + q), [1, .75, .3], .9); }
                G(29, 3.4 + cf, 0, 6, [1, .8, .5], .1);
            }
            G(.2, 1.8, 0, 3, [1, .85, .6], .12 * fl(n)); G(RL - .2, 1.8, 0, 3, [1, .85, .6], .12);
        } else {   // おにわ：てんじょうの ない そと
            P(th.f, 17, -.3, 0, {sx: 34.2, sy: .3, sz: 26}); P("s_night", 17, 9.0, 0, {sx: 80, sy: .4, sz: 70}); P("s_stone", 17, 0, 0, {sx: 34, sy: .03, sz: 4.2});
        }
        // ---- ゆれる あかり（ひとだま・ほこり）----
        for(let k = 0; k < 10; k++){ const r = sg(k * 37 + n * 11), a = (k / 10) * TAU + T * .05; G(((r * 100 + k * 9 + T * .25) % 24), .6 + ((T * .12 + r) % 1) * (H - 1 || 4), sn(a * 3 + k) * 6.5, .22, [.85, .92, 1], .3); }
        // ---- おへやごとの しかけ ----
        ROOMFN[n]({D, P, GH, G, b, T, near, lxc, fl, cam, rt, R, halloween, xmas, n, H, th, gn, sea, t});
    }
    // ---- ひょっこり ばあっ！（おへやの おわりに、 ともだちの おばけが よこから）----
    const cyaw = PI / 2 + gazeOf(rt, T), fwd = [sn(cyaw), cs(cyaw)], rgt = [cs(cyaw), -sn(cyaw)];
    if(!pv && R.pop && t - R.pop.t < 3.6){
        const k = t - R.pop.t, up = ease(k / .5) * (1 - ease((k - 2.8) / .8)), side = R.pop.n % 2 ? 1 : -1, fx = cam[0] + fwd[0] * 2.5 + rgt[0] * side * 1.25, fz = cam[2] + fwd[1] * 2.5 + rgt[1] * side * 1.25;
        if(up > .02){ D.push({m: gn(["cute", "pink", "blue"][R.pop.n % 3]), x: fx, y: .62 + sn(T * 3) * .1, z: fz, yaw: Math.atan2(cam[0] - fx, cam[2] - fz), sx: .75 * up, sy: .75 * up, sz: .75 * up, rx: sn(T * 5) * .08});
            D.push({s: "glow", x: fx, y: 1.3, z: fz, w: 2.6 * up, h: 2.6 * up, c: [.8, .95, 1], a: .22 * up}); }
    }
    // ---- よこぎる おばけ（へやごとに 2かい：ふわっと すーっと）----
    for(const [u0, sd] of [[.36, 1], [.74, -1]]){
        const span = Math.max(1, rt.r.t1 - rt.r.t0 - TRANS), du = (rt.u - u0) * span, u = clamp(du / 3.0, 0, 1);
        if(du > 0 && du < 3.0 && rt.tl > TRANS){
            const fx = cam[0] + lerp(6, 1.6, u), l = lerp(-4.6 * sd, 4.6 * sd, u), fz = cam[2] - l, y = 1.7 + sn(u * PI) * .45, m = gn(["cute", "pink", "blue", "cute", "pink"][rt.n % 5]);
            D.push({m, x: fx, y, z: fz, yaw: Math.atan2(cam[0] - fx, cam[2] - fz) + .5 * sd, sx: 1, sy: 1, sz: 1, rx: .15});
            D.push({s: "glow", x: fx, y: y + .5, z: fz, w: 2.2, h: 2.2, c: [.75, .95, 1], a: .22});
            for(let q = 1; q <= 4; q++) D.push({s: "glow", x: fx + q * .45, y: y + .3, z: fz + sd * q * .6 * -1, w: .5 - q * .08, h: .5 - q * .08, c: [.8, .95, 1], a: .35 - q * .06});
        }
    }
    // ---- ゆきの ふるい（クリスマス）・ほし（ハロウィン）----
    if(!pv && xmas) for(let k = 0; k < 46; k++){ const r = sg(k * 37), x = cam[0] + (((k * 53) % 19) - 9.5), z = cam[2] + (((k * 29) % 15) - 7.5), f = F && F.fall < 0 ? 1 - ((T * (.2 + r * .2) * -F.fall * 2 + r) % 1) : (T * (.25 + r * .3) * (F ? F.fall : 1) + r) % 1; D.push({s: "glow", x: x + sn(T + k) * .3, y: 5 - f * 5, z, w: .2 + r * .12, h: .2 + r * .12, c: F ? (k % 3 ? F.flake : F.cols[k % 2]) : [1, 1, 1], a: .8 * sn(f * 3.14)}); }
    if(!pv && halloween) for(let k = 0; k < 16; k++){ const r = sg(k * 37), a = k / 16 * TAU + T * .1; D.push({s: "glow", x: cam[0] + cs(a) * (3 + r * 3), y: 1.4 + sn(T * .8 + k) * .8, z: cam[2] + sn(a) * (3 + r * 3), w: .5, h: .5, c: k % 2 ? [1, .55, .15] : [.75, .4, 1], a: .5}); }
}

// ---------- おへや ----------
const ROOMFN = [
    // 0 げんかんホール
    (c) => { const {P, GH, G, T, fl, halloween, xmas} = c;
        for(const lx of [5, 15]) for(const sd of [-1, 1]) P("pillar", lx, 0, sd * 6.4);
        P("stairs", STAIR.up, 0, 0, {yaw: -PI / 2, sx: 1, sy: 1, sz: 1}); G(21, 3.2, 0, 5, [1, .8, .5], .15);
        { const x0 = STAIR.up + 7.5 * STAIR.run; P("slabr", (x0 + 24.25) / 2, 0, 0, {sx: 24.25 - x0, sy: STAIR.top, sz: STAIR.wide}); }   // かいだんの うえの おどりば（とびらを くぐって 2かいの ろうかへ）
        P("chand", 12, c.H - 2.3, 0, {sc: 1.8, rx: sn(T * .7) * .04}); for(let i = 0; i < 10; i++){ const a = i / 10 * TAU; G(12 + cs(a) * 2.3, c.H - 2.0, sn(a) * 2.3, 1.0 * fl(i), [1, .8, .4], .9); } G(12, c.H - 2.2, 0, 11, [1, .85, .5], .12);
        for(const sd of [-1, 1]) for(const lx of [3, 9.5, 17.5]){ P("cand", lx, 0, sd * 7.3, {sc: 1.1, yaw: sd > 0 ? 0 : PI}); for(let q = -2; q <= 2; q++) G(lx + .01 + q * .24 * (sd > 0 ? 1 : -1) * 0, 1.55, sd * 7.3 + q * .24, .5 * fl(lx + q), [1, .75, .3], .9); }
        for(const lx of [7, 17]) for(const sd of [-1, 1]) P("frame", lx, 1.6, sd * 7.55, {sc: 1.3, yaw: sd > 0 ? 0 : PI});
        GH("butler", 7.5, 0, 2.9, {sc: 1.4, rx: -(c.rt.n === 0 && c.rt.tl < 9 ? .32 * sn(clamp(c.rt.tl / 9, 0, 1) * PI) : 0)});
        for(let i = 0; i < 3; i++) GH(["cute", "pink", "blue"][i], 9.5 + i * 1.5, .3 + sn(T * 1.6 + i * 2) * .12, -4.6 + i * .5, {sc: 1.0});
        if(halloween){ for(let i = 0; i < 8; i++){ const lx = 2 + i * 2.8, sd = i % 2 ? 1 : -1; P("pump", lx, 0, sd * 6.0, {sc: 1.3}); G(lx, .7, sd * 6.0, 1.9 * (.85 + .15 * sn(T * 5 + i)), i % 2 ? [1, .55, .15] : [.8, .4, 1], .6); } }
        if(xmas){ for(const [lx, sd] of [[2.2, 1], [2.2, -1], [22, 1], [22, -1]]){ P("xtree", lx, 0, sd * 6.3, {sc: 1.5}); G(lx, 4.4, sd * 6.3, 1.6, [1, .9, .4], .9); for(let q = 0; q < 5; q++){ const a = q / 5 * TAU + T * .5; G(lx + cs(a) * .8, 1.2 + q * .65, sd * 6.3 + sn(a) * .8, .42, q % 2 ? [1, .3, .3] : [.3, 1, .5], .9); } } for(let i = 0; i < 5; i++) P("gift", 4 + i * 3.6, 0, (i % 2 ? 1 : -1) * 6.5, {sc: 1.2}); }
    },
    // 1 ごせんぞの かいろう（いりぐちに 2かいの ろうかから おりる かいだん）
    (c) => { const {P, GH, G, T, fl, near, rt, halloween, xmas} = c;
        P("stairs", STAIR.dn, 0, 0, {yaw: PI / 2});
        for(const sd of [-1, 1]) for(let i = 0; i < 5; i++){ const lx = 2.6 + i * 4.6, s = i * 2 + (sd > 0 ? 1 : 0), k = clamp(1 - Math.abs(c.lxc - lx - 1.2) / 4.5, 0, 1);
            const Q = portraitAt(i, sd), art = !!Q && canImg(Q.key);   // ここは だまし絵（絵が よめない あいだは いつもの がくぶち）
            if(art){ const pp = portraitParts(c.b, c.cam, Q).D; c.D.push(pp[0]); if(canImg(Q.ew) && canImg(Q.ep)) for(const d of pp.slice(1)) c.D.push(d); G(lx, 4.3, sd * 7.2, 3.2, [1, .85, .55], .16); }
            else P("frame", lx, 1.5, sd * 7.62, {sc: 1.45, yaw: sd > 0 ? 0 : PI});
            const kx = sn(T * .9 + s) * .26; if(!art) for(const e of [-1, 1]) G(lx + (sd > 0 ? 1 : -1) * 0 + e * .2 * 1 + kx * .0, 2.55, sd * 7.45 + (e * .2 + kx) * (sd > 0 ? 1 : -1), .3, [1, .98, .7], .95);
            if(k > .1 && i % 2 === (sd > 0 ? 0 : 1)){ const up = ease(k); GH(["cute", "pink", "blue"][i % 3], lx + 1.1 - up * .3, 1.0 + up * .1, sd * (7.1 - up * 1.4), {sc: 1.1 * up, sy: 1.1 * up}); G(lx, 1.8, sd * 6.5, 2.4 * up, [.8, .95, 1], .18 * up); }
            if(halloween) P("pump", lx + 1.6, 0, sd * 6.9, {sc: 1.1}); if(xmas) P("gift", lx + 1.6, 0, sd * 6.9, {sc: .9});
            if(i < 4){ P("cand", lx + 2.3, 0, sd * 7.3, {sc: 1.1, yaw: sd > 0 ? 0 : PI}); for(let q = -2; q <= 2; q++) G(lx + 2.3, 1.55, sd * 7.3 + q * .24, .5 * fl(lx + q), [1, .75, .3], .9); } }
        for(let i = 0; i < 4; i++){ const lx = 3 + i * 5.5; for(let q = 0; q < 5; q++){ G(lx + q * .0, 3.6 + sn(T * 1.3 + q) * .1, sn(T * .5 + i + q * 1.3) * 3, .26, [.6, 1, .85], .5); } }
        G(12, 3.4, 0, 9, [.5, .6, 1], .08 + (c.R.flicker || 0) * .3);
    },
    // 2 としょしつ
    (c) => { const {P, GH, G, T, fl, near, halloween, xmas} = c;
        for(const sd of [-1, 1]) for(let i = 0; i < 6; i++) P("shelf", 2.4 + i * 3.8, 0, sd * 7.6, {sc: 1.5, yaw: sd > 0 ? 0 : PI});
        for(let i = 0; i < 16; i++){ const a = T * (.35 + (i % 3) * .08) + i * TAU / 16, rr = 3.2 + (i % 4) * .8, lx = 12 + cs(a) * rr * 1.8 + sn(T * .3 + i) * 2, lr = sn(a) * rr, y = 1.6 + (i % 5) * .5 + sn(T * 1.5 + i) * .25;
            P("book", lx, y, lr, {sc: .85, rx: sn(T * 9 + i) * .35, yaw: a + PI / 2}); if(i % 4 === 0) G(lx, y + .2, lr, .5, [1, .9, .6], .4); }
        for(let i = 0; i < 10; i++){ const u = ((T * .12 + i / 10 + c.rt.u * 1.5) % 1), lx = lerp(24, 0, u), y = 2.4 + sn(i * 3 + T) * .8, lr = sn(i * 5 + T * .4) * 5; P("book", lx, y, lr, {sc: .8, rx: sn(T * 11 + i) * .4, yaw: PI / 2 + sn(i) * .5}); }
        GH("blue", 17.5, .3 + sn(T * 1.5) * .1, -5.6, {sc: 1.3}); P("book", 17.5, 1.4, -5.1, {sc: .9, rx: .3, yaw: PI});
        for(const [lx, lr] of [[6, 3.4], [18.6, -3.4]]) { P("table", lx, 0, lr, {sc: 1.2}); for(let q = 0; q < 3; q++) G(lx, 1.1 + q * .08, lr + q * .2 - .2, .4 * fl(q + lx), [1, .8, .4], .8); }   // よむ つくえは みちの よこ（まんなかに あると つくえを すりぬける）
        P("chand", 12, c.H - 2, 0, {sc: 1.2}); G(12, c.H - 2, 0, 8, [1, .85, .5], .14);
        if(halloween) for(let i = 0; i < 4; i++){ P("pump", 5 + i * 5, 0, (i % 2 ? 1 : -1) * 5.6, {sc: 1.1}); G(5 + i * 5, .6, (i % 2 ? 1 : -1) * 5.6, 1.6, [1, .55, .15], .55); }
        if(xmas) for(let i = 0; i < 3; i++){ P("xtree", 6 + i * 6, 0, (i % 2 ? 1 : -1) * 5.5, {sc: 1.2}); G(6 + i * 6, 3.6, (i % 2 ? 1 : -1) * 5.5, 1.3, [1, .9, .4], .9); }
    },
    // 3 ぶとうかい
    (c) => { const {P, GH, G, T, fl, halloween, xmas} = c, cx = 12;
        for(let i = 0; i < 4; i++){ const a = T * .6 + i * TAU / 4, r = 3.2, ym = ["cute", "pink", "blue", "cute"][i]; for(let k = 0; k < 2; k++){ const aa = a + k * .42, rr = r + k * .15; GH(ym, cx + cs(aa) * rr * 1.6, .35 + sn(T * 2.4 + i + k * 2) * .22, sn(aa) * rr, {sc: 1.1, yaw: -aa + (k ? PI : 0) + PI}); } }
        for(let i = 0; i < 3; i++){ const a = -T * .45 + i * TAU / 3, r = 5.6; GH(["pink", "blue", "cute"][i], cx + cs(a) * r * 1.5, 1.4 + sn(T * 1.2 + i) * .5, sn(a) * r, {sc: 1.0}); }
        P("piano", 21, 0, -2.6, {sc: 1.3, yaw: -PI / 2}); for(let k = 0; k < 8; k++) G(21 - .1, 1.8 + ((T * 1.2 + k * .4) % 2.4), -2.6 + (k % 4) * .5 - .8, .35, [.8, .95, 1], .8 - ((T * 1.2 + k * .4) % 2.4) / 3);
        P("chand", cx, c.H - 2.6, 0, {sc: 2.2, rx: sn(T * .7) * .05}); for(let i = 0; i < 12; i++){ const a = i / 12 * TAU; G(cx + cs(a) * 2.8, c.H - 2.3, sn(a) * 2.8, 1.1 * fl(i), [1, .8, .4], .9); } G(cx, c.H - 2.4, 0, 14, [1, .85, .5], .12);
        for(const sd of [-1, 1]){ for(const lx of [3, 12, 21]) P("curtain", lx, 0, sd * 7.7, {sc: 1.5, yaw: sd > 0 ? 0 : PI}); for(const lx of [2.5, 21.5]) P("pillar", lx, 0, sd * 6.6, {sc: 1.3}); }
        for(let i = 0; i < 3; i++) GH("butler", 21.5, 0, 2.6 + i * 1.2, {sc: 1.0});
        for(let k = 0; k < 36; k++){ const r = sg(k * 31), a = r * TAU + T * .1 * (k % 2 ? 1 : -1), rr = r * 7; G(cx + cs(a) * rr * 1.3, .15, sn(a) * rr, 3.4, [.6, .65, .9], .1); }
        if(halloween) for(let i = 0; i < 6; i++){ const a = T * .5 + i, r = 6.2; P("broom", cx + cs(a) * r * 1.5, 3.4 + sn(T + i) * .4, sn(a) * r, {sc: 1.1, yaw: -a + PI / 2}); P("pump", cx + cs(a + .4) * r * 1.5, 3.8 + sn(T + i) * .4, sn(a + .4) * r, {sc: .8}); G(cx + cs(a + .4) * r * 1.5, 3.9, sn(a + .4) * r, 1.4, [1, .55, .15], .5); }
        if(xmas) for(let i = 0; i < 4; i++){ P("xtree", 3 + (i % 2) * 18, 0, (i < 2 ? 1 : -1) * 6, {sc: 1.6}); G(3 + (i % 2) * 18, 4.6, (i < 2 ? 1 : -1) * 6, 1.6, [1, .9, .4], .9); }
    },
    // 4 しょくどう
    (c) => { const {P, GH, G, T, fl, halloween, xmas} = c;
        for(let i = 0; i < 6; i++) P("ltable", 4 + i * 3.1, 0, 0, {sx: 3.2, sy: 1, sz: 2.6});
        for(let i = 0; i < 14; i++){ const lx = 3.5 + i * 1.3, lr = (i % 2 ? .8 : -.8); P(i % 3 ? "plate" : "cup", lx, .86 + sn(T * 1.6 + i) * .05, lr, {sc: 1.2}); }
        for(const lx of [5, 11, 17]){ P("cand", lx, .86, 0, {sc: .9}); for(let q = -2; q <= 2; q++) G(lx, 1.8, q * .22, .45 * fl(lx + q), [1, .75, .3], .9); }
        for(let i = 0; i < 8; i++){ const lx = 3 + i * 2.5, sd = i % 2 ? 1 : -1; GH(["cute", "pink", "blue"][i % 3], lx, .35 + sn(T * 2 + i) * .12, sd * 2.2, {sc: 1.05, yaw: sd > 0 ? PI : 0}); }
        for(let i = 0; i < 9; i++){ const u = ((T * .18 + i / 9) % 1), lx = 3 + u * 18, y = 1.4 + sn(u * PI) * 1.4 + .3 * sn(T * 2 + i), lr = (i % 2 ? 1 : -1) * (2.2 + sn(T + i) * 1.2); P(i % 3 ? "plate" : "cup", lx, y, lr, {sc: 1.3, rx: sn(T * 3 + i) * .3}); G(lx, y + .2, lr, .5, [1, .95, .8], .3); }
        const KX = 21, KR = 3.7;   // ケーキの テーブルは でぐちの まえ から テーブルの むこうがわへ（でぐちを ふさいで いて、 ケーキを すりぬけていた）
        P("cake", KX, .86, KR, {sc: 1.5}); P("ltable", KX, 0, KR, {sx: 3.0, sy: 1, sz: 2.4}); const out = clamp((c.rt.tl - 12) / 4, 0, 1) * (c.rt.n === 4 ? 1 : 0); for(let i = 0; i < 5; i++){ const a = i / 5 * TAU; if(out < 1) G(KX + cs(a) * .3, 2.55, KR + sn(a) * .3, .38 * fl(i) * (1 - out), [1, .8, .3], .95); else G(KX, 2.7 + (c.rt.tl - 16) * .3, KR + sn(a) * .3, .5, [.85, .85, .9], .12); }
        for(const sd of [-1, 1]){ P("chand", 7 + (sd > 0 ? 0 : 10), c.H - 2, 0, {sc: 1.1}); } G(12, c.H - 1.8, 0, 12, [1, .85, .5], .12);
        if(halloween) for(let i = 0; i < 5; i++){ P("pump", 4 + i * 4.2, .86, (i % 2 ? 1 : -1) * 1.25, {sc: .6}); G(4 + i * 4.2, 1.3, (i % 2 ? 1 : -1) * 1.25, 1.1, [1, .55, .15], .6); }   /* かぼちゃを のりものの みちから はなす（2026-12-21） */
        if(xmas){ for(let i = 0; i < 4; i++){ P("xtree", 3 + i * 6, 0, (i % 2 ? 1 : -1) * 6, {sc: 1.2}); } for(let i = 0; i < 6; i++) P("gift", 3 + i * 3.8, .86, (i % 2 ? 1 : -1) * .3, {sc: .45}); }
    },
    // 5 じっけんしつ
    (c) => { const {P, GH, G, T, fl, halloween, xmas} = c;
        const hue = (u) => { const h = ((u % 1) + 1) % 1 * 6, f = h - Math.floor(h), q = 1 - f, i = Math.floor(h) % 6; return [[1, f, 0], [q, 1, 0], [0, 1, f], [0, q, 1], [f, 0, 1], [1, 0, q]][i]; };
        for(const sd of [-1, 1]) for(let i = 0; i < 5; i++){ P("shelf", 3.2 + i * 4.4, 0, sd * 7.6, {sc: 1.4, yaw: sd > 0 ? 0 : PI}); for(let q = 0; q < 4; q++) G(3.2 + i * 4.4 + (q - 1.5) * .4, 1.2 + (q % 2) * .8, sd * 7.1, .4, hue(T * .1 + q * .2 + i * .1), .7); }
        const big = halloween ? 1.6 : 1.25; P("cauldron", 12, 0, 0, {sc: big}); for(let k = 0; k < 18; k++){ const f = (T * .35 + k * .17) % 1, a = k * 2.4; G(12 + cs(a) * .6 * f, 1.5 * big + f * 3.2, sn(a) * .6 * f, .5 + f * .5, hue(T * .15 + k * .09), .8 * (1 - f)); }
        G(12, 1.6, 0, 5, hue(T * .2), .25);
        for(let i = 0; i < 12; i++){ const lx = 3 + i * 1.7, f = (T * .2 + i * .31) % 1; P("pot", lx, 1.8 + f * 2.2, (i % 2 ? 1 : -1) * (2.5 + sn(i) * 1.5), {sc: 1.0, rx: sn(T * 2 + i) * .3}); G(lx, 2.0 + f * 2.2, (i % 2 ? 1 : -1) * (2.5 + sn(i) * 1.5), .5, hue(i * .13 + T * .1), .6); }
        GH("blue", 8, .35 + sn(T * 1.8) * .1, 3.4, {sc: 1.2}); GH("butler", 17, 0, -3.4, {sc: 1.3});
        if(xmas){ for(let i = 0; i < 9; i++){ const f = (T * .12 + i / 9) % 1; P("gift", 2 + f * 20, 1.0 + .0, -5.5 + (i % 3) * .0, {sc: .9}); G(2 + f * 20, 1.7, -5.5, .9, [1, .8, .3], .35); } for(let i = 0; i < 3; i++){ P("xtree", 4 + i * 8, 0, 6, {sc: 1.3}); G(4 + i * 8, 3.8, 6, 1.4, [1, .9, .4], .9); } }
        if(halloween) for(let i = 0; i < 5; i++){ P("pump", 3 + i * 4.5, 0, (i % 2 ? 1 : -1) * 5.4, {sc: 1.2}); G(3 + i * 4.5, .7, (i % 2 ? 1 : -1) * 5.4, 1.6, [.5, 1, .4], .6); }
    },
    // 6 かがみの ま
    (c) => { const {P, GH, G, T, fl, halloween, xmas, cam} = c;
        for(const sd of [-1, 1]) for(let i = 0; i < 5; i++){ const lx = 2.8 + i * 4.5, s = i * 2 + (sd > 0 ? 1 : 0);
            P("mirror", lx, .9, sd * 7.6, {sc: 1.5, yaw: sd > 0 ? 0 : PI}); G(lx, 2.6, sd * 7.3, 1.6, [.7, .85, 1], .35 + .15 * sn(T * 1.3 + s));
            const wv = sn(T * 4 + s) * .3; GH(["cute", "pink", "blue"][i % 3], lx, 1.3, sd * 8.4, {sc: .85 + (i % 2) * .1, yaw: sd > 0 ? 0 : PI, rx: wv}); }
        for(let i = 0; i < 6; i++){ const f = (T * .2 + i / 6) % 1; G(2 + f * 20, .9 + sn(i * 3 + T) * .4, (i % 2 ? 1 : -1) * (1.5 + sn(i) * 3), .5, [.8, .92, 1], .5); }
        const sit = clamp((c.rt.tl - 10) / 2, 0, 1) * (c.rt.n === 6 ? 1 : 0);   // となりに すわる おともだち
        if(sit > .02){ const yaw = PI / 2 + gaze(6, c.rt.u, T), fx = cam[0] + sn(yaw) * .3 + cs(yaw) * .75, fz = cam[2] + cs(yaw) * .3 - sn(yaw) * .75; c.D.push({m: c.gn("pink"), x: fx, y: .5 + sn(T * 2) * .05, z: fz, yaw: Math.atan2(cam[0] - fx, cam[2] - fz) + .5, sx: .8 * sit, sy: .8 * sit, sz: .8 * sit}); }
        P("chand", 12, c.H - 2, 0, {sc: 1.3}); G(12, c.H - 2, 0, 9, [.7, .8, 1], .16);
        if(halloween) for(let i = 0; i < 6; i++){ P("pump", 3 + i * 3.8, 0, (i % 2 ? 1 : -1) * 3.8, {sc: 1.0}); G(3 + i * 3.8, .6, (i % 2 ? 1 : -1) * 3.8, 1.5, [.8, .4, 1], .55); }
        if(xmas) for(let i = 0; i < 6; i++){ P("snowman", 3 + i * 3.8, 0, (i % 2 ? 1 : -1) * 4.2, {sc: .9}); }
    },
    // 7 とけいの ま
    (c) => { const {P, GH, G, T, fl, halloween, xmas} = c;
        for(const sd of [-1, 1]) for(let i = 0; i < 4; i++){ const lx = 3 + i * 5.6; P("clock", lx, 0, sd * 7.5, {sc: 1.6, yaw: sd > 0 ? 0 : PI}); const sw = sn(T * 2.2 + i + (sd > 0 ? 1 : 0)) * .22; G(lx + sw * .5, 1.5, sd * 7.1, .4, [1, .85, .4], .9); G(lx, 4.1, sd * 7.05, .8, [1, .95, .8], .6); }
        const CY = 5.55, CK = .68 / 1.9;   // おおきな とけいの かおは でぐちの とびらの うえ（とびらを ふさいで いて、 とけいを すりぬけていた）
        for(const r of [PI / 2, -PI / 2]) P("bigclockface", 23.3, CY, 0, {yaw: -PI / 2, rx: r, sc: 1.9 * CK});
        { const ph = T * .35, hh = T * .03; for(let k = 1; k <= 9; k++) G(23.1, CY + cs(ph) * k * .3 * CK, sn(ph) * k * .3 * CK, .14, [.15, .08, .08], .95); for(let k = 1; k <= 6; k++) G(23.1, CY + cs(hh) * k * .3 * CK, sn(hh) * k * .3 * CK, .17, [.15, .08, .08], .95); }
        for(let i = 0; i < 12; i++){ const a = i / 12 * TAU; G(23.2, CY + cs(a) * 2.9 * CK, sn(a) * 2.9 * CK, .24, [1, .85, .4], .95); }
        const mid = clamp((c.rt.tl - 14) / 3, 0, 1) * (c.rt.n === 7 ? 1 : 0);
        for(let i = 0; i < 8; i++){ const lx = 4 + i * 2.4, rise = clamp(mid * 1.6 - i * .12, 0, 1); if(rise > .05) GH(["cute", "pink", "blue"][i % 3], lx, .3 + rise * 2.4 + sn(T * 2 + i) * .15, (i % 2 ? 1 : -1) * (3.2 + sn(i) * 1.4), {sc: 1.0}); }
        for(let k = 0; k < 24; k++){ const r = sg(k * 31), a = r * TAU + T * .2 * (k % 2 ? 1 : -1); G(12 + cs(a) * 4 * r * 2, .12, sn(a) * 4 * r * 2, 3.2, [.7, .6, .45], .1); }
        if(halloween) for(let i = 0; i < 6; i++){ GH("witch", 4 + i * 3.2, 2.4 + sn(T * 1.5 + i) * .5, (i % 2 ? 1 : -1) * 4, {sc: 1.0}); P("pump", 5 + i * 3.2, 2.8 + sn(T * 1.2 + i) * .5, (i % 2 ? -1 : 1) * 4, {sc: .8}); }
        if(xmas) for(let i = 0; i < 5; i++){ P("xtree", 4 + i * 4.6, 0, (i % 2 ? 1 : -1) * 5.3, {sc: 1.3}); G(4 + i * 4.6, 4.1, (i % 2 ? 1 : -1) * 5.3, 1.4, [1, .9, .4], .9); }
    },
    // 8 おにわ
    (c) => { const {P, GH, G, T, fl, halloween, xmas, cam} = c;
        G(14, 10, -10, 22, [1, .95, .7], .5); G(14, 10, -10, 9, [1, 1, .85], .9);
        for(let k = 0; k < 50; k++){ const r = sg(k * 77), x = r * 70 - 10, lr = (sg(k * 31) - .5) * 60; if(Math.abs(lr) > 8) G(x, 9.2 + sg(k * 13) * 2, lr, .4 + r * .3, [1, 1, 1], .5 + .4 * sn(T * 2 + k)); else G(x, 7.6 + sg(k * 13) * 3, lr, .35, [1, 1, 1], .5 + .4 * sn(T * 2 + k)); }
        for(const sd of [-1, 1]){ for(let i = 0; i < 4; i++){ const lx = 2.5 + i * 6; P("hedge", lx, 0, sd * 5.6, {sc: 1.4}); P("lamp", lx + 3, 0, sd * 3.4, {sc: 1.2}); G(lx + 3, 3.0, sd * 3.4, 1.5 * fl(i), [1, .85, .5], .8); G(lx + 3, 3.0, sd * 3.4, 5, [1, .85, .5], .12); P("gtree", lx + 1, 0, sd * 8.6, {sc: 1.6}); } }
        P("fountain", 12, 0, -5.2, {sc: 1.2}); for(let k = 0; k < 14; k++){ const f = (T * .6 + k / 14) % 1, a = k * 1.3; G(12 + cs(a) * f * 1.6, 1.9 + sn(f * PI) * 1.8, -5.2 + sn(a) * f * 1.6, .35, [.7, .92, 1], .8 * (1 - f * .5)); }
        for(let i = 0; i < 6; i++){ const lx = 5 + i * 3.4, sd = i % 2 ? 1 : -1, k = clamp(1 - Math.abs(c.lxc - lx) / 5, 0, 1), up = ease(k); if(up > .1) GH(["cute", "pink", "blue"][i % 3], lx + 1.2, .3 + up * .5, sd * (4.6 + (1 - up) * 1.2), {sc: 1.05 * up}); }
        for(let k = 0; k < 28; k++){ const r = sg(k * 41), a = r * TAU + T * .15; G(c.lxc + cs(a) * (2 + r * 9), .6 + ((T * .1 + r * 3) % 1) * 3, sn(a) * (1 + r * 5), .32, [1, .95, .6], .6 * sn(((T * .1 + r * 3) % 1) * PI)); }
        if(halloween) for(let i = 0; i < 7; i++){ const lx = 2 + i * 3.4, sd = i % 2 ? -1 : 1, s = 2.2 + (i % 3) * .8; P("pump", lx, 0, sd * (4 + (i % 3)), {sc: s}); G(lx, s * .45, sd * (4 + (i % 3)), 2.4 * s * (.85 + .15 * sn(T * 5 + i)), i % 2 ? [1, .55, .15] : [.8, .4, 1], .55); }
        if(xmas) for(let i = 0; i < 7; i++){ const lx = 3 + i * 3.2, sd = i % 2 ? -1 : 1; P("snowman", lx, 0, sd * (3.8 + (i % 3) * .9), {sc: 1.2, yaw: Math.atan2(cam[0] - (c.b + lx), cam[2] - (GT0[1] - sd * 4))}); GH("cute", lx + .8, .6 + sn(T * 2 + i) * .15, sd * (3.0 + (i % 3) * .9), {sc: .8}); }
    },
    // 9 パーティー
    (c) => { const {P, GH, G, T, fl, halloween, xmas, cam} = c, cx = 12;
        for(let i = 0; i < 12; i++){ const a = T * .5 * (i % 2 ? 1 : -1) * .6 + i * TAU / 12, r = 3 + (i % 3) * 1.4, ym = ["cute", "pink", "blue"][i % 3]; GH(ym, cx + cs(a) * r * 1.6, .4 + Math.abs(sn(T * 3 + i)) * .5, sn(a) * r, {sc: 1.1, yaw: -a + PI}); }
        for(let i = 0; i < 6; i++){ const a = -T * .35 + i * TAU / 6, r = 6.2; GH(["butler", "cute", "pink", "blue", "cute", "pink"][i], cx + cs(a) * r * 1.5, 1.5 + sn(T * 1.2 + i) * .5, sn(a) * r, {sc: i ? 1.0 : 1.2}); }
        P("chand", cx, c.H - 2.4, 0, {sc: 2.2, rx: sn(T * .7) * .04}); for(let i = 0; i < 12; i++){ const a = i / 12 * TAU; G(cx + cs(a) * 2.8, c.H - 2.1, sn(a) * 2.8, 1.1 * fl(i), [1, .8, .4], .9); }
        for(let k = 0; k < 60; k++){ const r = sg(k * 37), f = (T * (.12 + r * .12) + r) % 1; c.D.push({s: "star", x: c.b + 1 + r * 22, y: c.H - f * c.H, z: GT0[1] + (sg(k * 53) - .5) * 14, w: .24, h: .24, c: [[1, .5, .6], [1, .9, .4], [.5, .8, 1], [.6, 1, .6]][k % 4], a: .85 * sn(f * 3.14)}); }
        for(let b2 = 0; b2 < 3; b2++){ const cyc = 3.6, u = ((T + b2 * 1.2) % cyc) / cyc, bi = Math.floor((T + b2 * 1.2) / cyc), rr = ease(u) * 3.4, ox = 4 + ((bi * 7 + b2 * 5) % 14), oz = ((bi * 3 + b2 * 2) % 9) - 4.5; for(let i = 0; i < 12; i++){ const a = i / 12 * TAU; c.D.push({s: "star", x: c.b + ox, y: 4.6 + rr * sn(a), z: GT0[1] + oz + rr * cs(a) * .8, w: .5, h: .5, c: [[1, .5, .6], [1, .9, .4], [.5, 1, .8]][b2], a: (1 - u) * .9}); } }
        for(const sd of [-1, 1]) for(let i = 0; i < 3; i++){ P("ltable", 3 + i * 6, 0, sd * 6.2, {sx: 3, sy: 1, sz: 1.6}); P("cake", 3 + i * 6, .86, sd * 6.2, {sc: .8}); }
        const out = ease((c.rt.tl - 12) / 10); G(23.8, 2.2, 0, 8 + out * 6, [1, 1, .9], .25 + out * .5);
        if(halloween) for(let i = 0; i < 8; i++){ P("pump", 2 + i * 2.8, 0, (i % 2 ? 1 : -1) * 6.9, {sc: 1.3}); G(2 + i * 2.8, .7, (i % 2 ? 1 : -1) * 6.9, 1.9, [1, .55, .15], .6); }
        if(xmas) for(let i = 0; i < 6; i++){ P("xtree", 2.5 + i * 3.8, 0, (i % 2 ? 1 : -1) * 6.8, {sc: 1.5}); G(2.5 + i * 3.8, 4.4, (i % 2 ? 1 : -1) * 6.8, 1.5, [1, .9, .4], .9); for(let q = 0; q < 4; q++){ const a = q / 4 * TAU + T; G(2.5 + i * 3.8 + cs(a) * .8, 1.3 + q * .8, (i % 2 ? 1 : -1) * 6.8 + sn(a) * .8, .4, q % 2 ? [1, .3, .3] : [.3, 1, .5], .9); } }
    }
];
