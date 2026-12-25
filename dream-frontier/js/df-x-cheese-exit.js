// チーズいせき：おりたあと「出口列」（2026-12-21）
//  ゴール → ジープを おりる → ホームを あるいて いく → 写真ギャラリー → おみやげショップ → さよならの ひろば → 出口の とびら → そと → 出口の つうろ → 公園
//  2026-12-26：そとの なみきから いきなり 公園の べつの 景色に かわって いたので、なみきの さきに 出口の つうろ（公園がわの 出口小屋と おなじ もの）を つくり、その 中で つなぐ
//  ワープは しない。 ライドの さいごの ステーション（フィナーレの へや・にしの かべ）から、そのまま あるいて つながる。
//  ざひょうは「フィナーレの へや」の ローカル（lx＝へやの まんなかから、lz＝レールの zb から）。 へやを よこに ずらす しくみ（ROOM_OFF）に のせる
import {SX, SZ, HALL, SCN, FIN} from "./df-x-cheese-art.js";
import {vestDyn, VEST} from "./df-x-vest.js";
import {XB, XFY} from "./df-x-station.js";
import {ZONES} from "./df-data.js";
import {THEMES} from "./df-qthemes.js";

const XC = -127, TUN_EYE = 1.65;   // XC：出口の つうろの 入口。 TUN_EYE：公園を あるく ときの 目の 高さ
export const XIT = {x0: -61.6, x1: -123.6, zc: 5.2, hw: 6.2, st: 1.9, sp: 3.1, door: -122, lastX: XC - VEST.dH};
const TAU = Math.PI * 2, W = Math.PI;
export const XIT_WALK = (XIT.lastX < -50 ? (-50 - XIT.lastX) : 0) / XIT.sp;
export const XIT_END = XIT.st + XIT_WALK + .05;   // ぜんぶ あるき おわる じかん（びょう。つうろの 中で、立ちどまらずに 公園の 出口小屋へ）
const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

// いま あるいている いち（フィナーレの へやの ローカル）
export function xitPose(xs){
    const sp = XIT.sp; let lx = -50, lz = 0, y = 2.15, yaw = -W / 2;
    if(xs < XIT.st){ const k = ease(xs / XIT.st); lz = XIT.zc * k; y = 2.15 + Math.sin(k * W) * .12; yaw = -W / 2 + .35 * Math.sin(k * W); }   // ジープから ホームへ ふみだす
    else { const d = Math.min(-50 - XIT.lastX, (xs - XIT.st) * sp); lx = -50 - d; lz = XIT.zc; y = 2.12 + Math.sin(d * 2.5) * .035;
        // きょろきょろ：ギャラリー（ひだり）・ショップ（みぎ）・さよならの ひろば（まんなか）
        const look = (a, b, amp) => amp * Math.sin(ease((lx - a) / (b - a)) * W);
        yaw = -W / 2 + look(-62, -82, .5) - look(-84, -104, .5) + look(-106, -122, .18) * Math.sin(d * .9); }
    const out = ease((-118 - lx) / (-118 - XC));   // とびらを でて つうろへ：目の 高さと 見え方を、公園を あるく ときに そろえる
    y += (TUN_EYE - 2.12) * out;
    return {lx, lz, y, yaw, fov: 74 - 4 * out};
}
// つうろを すすむ あいだに、明るさと 空の 色を 公園の それへ すこしずつ そろえる
export function xitEnv(g, R, xs){
    const k = ease((-122 - xitPose(xs).lx) / (-122 - XIT.lastX)); if(k <= 0) return;
    if(!R.xq){ R.xq = JSON.parse(JSON.stringify(ZONES.cheese)); R.xp = g.parkEnvAt(XB.cheese[0], XB.cheese[1]); }
    const mix = (a, b) => typeof a === "number" && typeof b === "number" ? a + (b - a) * k : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => mix(v, b[i])) : (k > .5 ? b : a);
    const z = {}; for(const key of Object.keys(R.xp)) z[key] = key in R.xq ? mix(R.xq[key], R.xp[key]) : R.xp[key]; ZONES.stn_xo = z; R.A.env = "stn_xo";
}

// ---- 出口の ホールを つくる（ふつうの へやと おなじ しくみで よこに ずれる レイヤー 4つ）----
export function buildExit(K, ROOM_LAYERS, STAGE_LAYERS){
    const {box, cyl, sph, pln} = K.h, L = K.mk("cheese_xit", {tex: "tile", cloudA: .8, glowTint: [.7, .7, .7, .7]}), S = L.solid, G = L.ground, GL = L.glow;
    const cx0 = SX + SCN[FIN].cx0, zb = SZ + HALL.zb;
    const b = (Q, x, y, z, w, h, d, c, ry) => box(Q, cx0 + x, y, zb + z, w, h, d, c, ry || 0), y_ = (Q, x, y, z, rt, rb, h, c, sg) => cyl(Q, cx0 + x, y, zb + z, rt, rb, h, c, sg || 10), o_ = (Q, x, y, z, r, c, sy, sg) => sph(Q, cx0 + x, y, zb + z, r, c, sy || 1, sg || 7), fl = (x, z, w, d, c, y) => pln(G, cx0 + x, y || 0, zb + z, w, d, c, w / 6, d / 6);
    const X0 = XIT.x0, X1 = XIT.x1, zc = XIT.zc, hw = XIT.hw, len = X0 - X1, mx = (X0 + X1) / 2, zL = zc + hw, zR = zc - hw, GOLD = "#ffd24a", DGOLD = "#c98a1a", WALL = "#e8c070", WOOD = "#7a4a1a";
    // ゆか：チーズいろの チェッカー ＋ 赤い じゅうたん ＋ 金の ふち
    fl(mx, zc, len + 4, hw * 2 + 1, "#f1d27a", .01);
    for(let i = 0; i < Math.floor(len / 4); i++) for(let j = 0; j < 3; j++) if((i + j) % 2) fl(X0 - 2 - i * 4, zc - 4 + j * 4, 4, 4, "#e8c870", .02);
    fl(mx, zc, len, 4.6, "#a82434", .03); fl(mx, zc - 2.2, len, .2, GOLD, .04); fl(mx, zc + 2.2, len, .2, GOLD, .04); fl(mx, zc, len, .12, "#ff8a8a", .04);
    for(let i = 0; i < 14; i++) b(GL, X0 - 3 - i * 4.4, .06, zc, 1.6, .03, .5, "#ffe9a0");   // でぐちを しめす あしもとの やじるし（ひかる）
    // かべ・てんじょう
    for(const [z, sg] of [[zL, 1], [zR, -1]]){ b(S, mx, 0, z + sg * .3, len, 6.2, .6, WALL); b(S, mx, 0, z, len, .5, .3, WOOD); b(S, mx, 1.5, z - sg * .02, len, .12, .1, GOLD); }
    b(S, mx, 6.0, zc, len + 1, .5, hw * 2 + 1.2, "#5a2a14"); b(S, mx, 5.95, zc, len + 1.4, .1, hw * 2 + 1.6, GOLD);
    for(let i = 0; i < 16; i++){ const x = X0 - 2 - i * 3.9; b(S, x, 5.6, zc, .25, .4, hw * 2, DGOLD); }
    for(let i = 0; i < 12; i++){ const x = X0 - 3 - i * 5.2; for(const z of [zc - 2.6, zc + 2.6]){ y_(S, x, 5.35, z, .05, .05, .8, "#3a2a1a", 4); y_(S, x, 4.8, z, .5, .4, .6, GOLD, 10); o_(GL, x, 4.7, z, .55, "#ffe27a", .9, 7); } }
    // はしら（金の かざり）
    for(const z of [zL - .5, zR + .5]) for(let i = 0; i < 6; i++){ const x = X0 - 5 - i * 11; b(S, x, 0, z, 1.3, .5, 1.3, WOOD); y_(S, x, .5, z, .42, .46, 5.0, "#f6e4b4", 12); b(S, x, 5.4, z, 1.2, .4, 1.2, GOLD); }
    // ---- A：おもいで ギャラリー（ひだりの かべ）x -64〜-84 ----
    const frame = (x, i) => { const z = zL - .35;
        b(S, x, 1.0, z, 4.8, 3.6, .22, GOLD); b(S, x, 1.2, z - .06, 4.2, 3.2, .16, ["#8ad0ff", "#ffe9a8", "#ffb0e0", "#a8ffd0"][i % 4]);
        if(i % 3 === 0){ b(S, x, 1.7, z - .16, 2.8, .8, .1, "#d8402a"); b(S, x, 2.4, z - .16, 1.4, .7, .1, "#c8302a"); o_(S, x - .9, 1.55, z - .2, .42, "#2a2a30", 1, 8); o_(S, x + .9, 1.55, z - .2, .42, "#2a2a30", 1, 8); }   // ジープ
        else if(i % 3 === 1){ b(S, x, 1.6, z - .16, 2.6, 1.9, .1, "#ffd23a"); for(const [dx, dy, r] of [[-.6, .6, .26], [.5, 1.2, .2], [.1, .3, .22], [.8, .5, .16]]) o_(S, x + dx, 1.6 + dy + .2, z - .24, r, "#d8a020", 1, 6); }   // チーズ
        else { o_(S, x - .8, 2.3, z - .2, .6, "#ffb060", 1, 8); o_(S, x + .8, 2.1, z - .2, .45, "#d8c0ff", 1, 8); b(S, x - 1.2, 2.8, z - .2, .25, .3, .12, "#ffb060"); b(S, x - .4, 2.8, z - .2, .25, .3, .12, "#ffb060"); o_(GL, x - .8, 2.35, z - .3, .08, "#2a2a30", 1, 5); o_(GL, x + .8, 2.15, z - .3, .06, "#2a2a30", 1, 5); }   // ねこと ねずみ
        o_(GL, x, 5.2, z - 1.1, .5, "#fff0b0", .6, 6); b(GL, x, 4.6, z - .3, 3.6, .08, .08, "#fff0b0"); };
    for(let i = 0; i < 4; i++) frame(-66.5 - i * 5.6, i);
    // ---- B：おみやげショップ（みぎの かべ）x -88〜-106 ----
    { const zS = zR + .6; b(S, -97, 0, zS + 1.2, 19, 1.1, 1.5, "#a8742a"); b(S, -97, 1.1, zS + 1.2, 19.4, .15, 1.9, GOLD);
      for(let i = 0; i < 12; i++) b(S, -88.8 - i * 1.55, 3.7, zS + .6, 1.55, .9, 1.9, i % 2 ? "#ffffff" : "#e83a4a");   // しましま ひさし
      for(const sx of [-88, -106]) b(S, sx, 0, zS + .3, .3, 3.8, .3, WOOD);
      for(let r = 0; r < 3; r++){ b(S, -97, .8 + r * 1.0, zR + .45, 18, .1, .7, "#8a5a2a");
        for(let i = 0; i < 12; i++){ const x = -89.4 - i * 1.4;
            if((i + r) % 3 === 0){ y_(S, x, .9 + r * 1.0, zR + .45, .42, .42, .32, "#ffd23a", 12); y_(S, x, 1.2 + r * 1.0, zR + .45, .42, .42, .04, "#e8a820", 12); }
            else if((i + r) % 3 === 1){ o_(S, x, 1.2 + r * 1.0, zR + .45, .3, ["#ffb060", "#d8c0ff", "#ff9ac8"][i % 3], 1, 7); o_(S, x - .17, 1.55 + r * 1.0, zR + .45, .1, "#ffb060", 1, 5); o_(S, x + .17, 1.55 + r * 1.0, zR + .45, .1, "#ffb060", 1, 5); }
            else b(S, x, .9 + r * 1.0, zR + .45, .5, .5, .4, ["#5ac8ff", "#7ae05a", "#ff8ac0"][i % 3]); } }
      const FNT = {S: ["111", "100", "111", "001", "111"], H: ["101", "101", "111", "101", "101"], O: ["111", "101", "101", "101", "111"], P: ["111", "101", "111", "100", "100"]}, cell = .34; let xc = -92.2;
      b(S, -94, 4.15, zR + .1, 10, 1.7, .3, "#26262e");
      for(const ch of "SHOP"){ FNT[ch].forEach((row, r) => { for(let c = 0; c < 3; c++) if(row[c] === "1") b(GL, xc - c * cell, 4.35 + (4 - r) * cell, zR + .22, cell * .9, cell * .9, .1, "#ffe27a"); }); xc -= 4 * cell + .55; }   // 「SHOP」の ネオン
    }
    // ガチャの きかい（ひだり・ギャラリーの さき）
    for(let i = 0; i < 3; i++){ const x = -88 - i * 3.4, z = zL - 1.2, col = ["#ff6a8a", "#5ac8ff", "#7ae05a"][i]; y_(S, x, 0, z, .6, .7, 1.2, col, 10); o_(GL, x, 1.7, z, .62, "#fff6d8", 1, 9); o_(S, x, 1.7, z, .5, ["#ffd23a", "#ff9ac8", "#9ad8ff"][i], 1, 8); b(S, x, .35, z - .6, .4, .3, .1, "#3a3a44"); o_(GL, x, 2.6, z, .22, col, 1, 6); }
    // ---- C：さよならの ひろば（x -106〜-122）：はたと ちょうちん・ほしの ゆか ----
    for(let i = 0; i < 9; i++){ const x = -106.5 - i * 1.8, c = ["#e83a4a", "#ffd23a", "#37a2ee", "#5ad66a", "#ff8ac0"][i % 5]; b(S, x, 4.6 - (i % 2) * .12, zc - 3.6, .6, .8, .05, c); b(S, x, 4.6 - (i % 2) * .12, zc + 3.6, .6, .8, .05, c); }
    for(let i = 0; i < 5; i++){ const a = i / 5 * TAU; b(GL, -114 + Math.cos(a) * 2.2, .07, zc + Math.sin(a) * 2.2, .9, .03, .3, "#ffe9a0", a); }
    for(let q = 0; q < 6; q++) for(const sg of [-1, 1]){ y_(S, -108 - q * 2.5, 0, zc + sg * (hw - 1.4), .25, .3, 2.6, "#c8944a", 8); o_(GL, -108 - q * 2.5, 3.0, zc + sg * (hw - 1.4), .42, ["#ff8ac0", "#ffe94a", "#5ac8ff", "#7ae05a"][q % 4], 1, 6); }
    // でぐちの かべ・とびらの わく（とびらの うごく はは dyn）
    { const dw = 2.8, wx = X1 - .2; b(S, wx, 0, (zL + zc + dw) / 2, 1, 6.2, zL - zc - dw, WALL); b(S, wx, 0, (zR + zc - dw) / 2, 1, 6.2, zc - dw - zR, WALL);
      b(S, wx, 4.0, zc, 1, 2.2, dw * 2, WALL); for(const sg of [-1, 1]){ b(S, wx + .4, 0, zc + sg * (dw + .15), .5, 4.2, .35, WOOD); } b(S, wx + .4, 4.0, zc, .5, .35, dw * 2 + .8, GOLD);
      outdoor();   // 2026-12-23：とびらの むこうは 白い 板だった（あるきおわりが その 中で、画面が まっしろに なった）→ そとの ひろばを つくる
      { const gx = XC + .2; for(const sg of [-1, 1]){ b(S, gx, 0, zc + sg * 2.18, .45, 3.75, .45, WOOD); o_(GL, gx, 4.35, zc + sg * 2.18, .28, "#ffe27a", 1, 7); }   // 2026-12-26：出口の つうろの 入口の 門
        b(S, gx, 3.75, zc, .5, .4, 4.9, GOLD); }
      const FNT = {B: ["110", "101", "110", "101", "110"], Y: ["101", "101", "010", "010", "010"], E: ["111", "100", "110", "100", "111"]}, cell = .28; let zz = zc + 1.45;
      b(S, wx + .45, 4.35, zc, .15, 1.6, 4.6, "#26262e");
      for(const ch of "BYE"){ FNT[ch].forEach((row, r) => { for(let c = 0; c < 3; c++) if(row[c] === "1") b(GL, wx + .56, 4.45 + (4 - r) * cell, zz - c * cell, .08, cell * .9, cell * .9, "#ffe27a"); }); zz -= 4 * cell; }   // てんじょう（6.0）より 下に（上の 段が かくれていた）
      for(const sg of [-1, 1]){ y_(S, wx + .6, 0, zc + sg * (dw + 1.4), .35, .4, 3.0, "#f6e4b4", 10); o_(GL, wx + .6, 3.2, zc + sg * (dw + 1.4), .5, "#ffe27a", 1, 7); } }
    // ---- 出口の そと：ひろば・みち・なみき・ふんすい・とおくの かんらん車と 空（x -124〜-162）----
    function outdoor(){ const ox = X1 - .8, far = X1 - 62, mid = (ox + far) / 2, L2 = ox - far, SKY = "#a8dcff";
        b(S, mid, -.2, zc, L2, .2, 200, "#8ac86a"); b(S, mid, -.14, zc, L2, .16, 6.4, "#d8c8a0"); b(S, mid, -.1, zc, L2, .14, 3.2, "#c86a5a");
        for(const sg of [-1, 1]) b(S, mid, 0, zc + sg * 3.3, L2, .25, .3, "#f6e4b4");
        for(let i = 0; i < 7; i++) for(const sg of [-1, 1]){ const x = ox - 4 - i * 6.6, z = zc + sg * (6.2 + (i % 2) * 2.4); y_(S, x, 0, z, .22, .3, 2.0, "#8a5a32", 8); o_(S, x, 2.9, z, 1.35, i % 2 ? "#4aa84a" : "#5ab85a", 1.1, 8); o_(S, x + .5, 3.7, z - .3 * sg, .8, "#6ac86a", 1, 7); }
        for(let i = 0; i < 9; i++) for(const sg of [-1, 1]){ const x = ox - 3 - i * 6, z = zc + sg * (13 + (i * 7 % 5) * 2.2); y_(S, x, 0, z, .3, .4, 2.6, "#7a4a2a", 7); o_(S, x, 3.8, z, 1.9, "#4a9a4a", 1.2, 7); }
        for(let i = 0; i < 4; i++) for(const sg of [-1, 1]){ const x = ox - 2.5 - i * 7, z = zc + sg * 3.9; y_(S, x, 0, z, .07, .1, 2.6, "#6a5a3a", 6); o_(GL, x, 2.8, z, .24, "#ffe27a", 1, 7); }
        y_(S, ox - 30, 0, zc, 2.4, 2.6, .55, "#e8e0d0", 18); y_(S, ox - 30, .55, zc, 2.0, 2.0, .06, "#7ad8ff", 18); y_(S, ox - 30, .55, zc, .3, .4, 1.5, "#f6e4b4", 10); o_(GL, ox - 30, 2.3, zc, .35, "#bfefff", 1, 8);
        { const wx2 = far + 6, cy2 = 10.5, R2 = 8, cz2 = zc - 7;   // かんらん車
          for(let i = 0; i < 24; i++){ const a = i / 24 * TAU, z = cz2 + Math.cos(a) * R2, y = cy2 + Math.sin(a) * R2; b(S, wx2, y - .12, z, .2, .24, 2.1, "#ffffff", 0); }
          for(let i = 0; i < 12; i++){ const a = i / 12 * TAU, z = cz2 + Math.cos(a) * R2, y = cy2 + Math.sin(a) * R2; b(S, wx2 + .3, y - .75, z, .9, 1.1, 1.1, ["#ff6a8a", "#ffd23a", "#3aa8ff", "#5ac86a"][i % 4]); for(let q = 1; q < 6; q++) o_(S, wx2, cy2 + Math.sin(a) * R2 * q / 6, cz2 + Math.cos(a) * R2 * q / 6, .14, "#f0f4ff", 1, 4); }
          o_(S, wx2 + .3, cy2, cz2, .8, "#ffd23a", 1, 8); for(const sg of [-1, 1]) for(let q = 0; q < 9; q++) b(S, wx2 - .2, q * cy2 / 9, cz2 + sg * (1 - q / 9) * 3.2, .4, cy2 / 9 + .1, .5, "#c8c8d8"); }
        b(S, far, -.2, zc, .4, 90, 200, SKY); for(const sg of [-1, 1]) b(S, mid, -.2, zc + sg * 100, L2, 90, .4, SKY);
        for(let i = 0; i < 13; i++){ const z = zc - 84 + i * 14, r = 7 + (i * 5 % 4) * 1.6; o_(S, far + 2 + (i % 2) * 2, -r * .45, z, r, i % 2 ? "#7ab86a" : "#8ac878", .9, 10); }   // とおくの おか
        for(let i = 0; i < 9; i++){ const x = far + 1, z = zc - 32 + i * 8, y = 15 + (i * 37 % 5) * 1.4; o_(S, x, y, z, 2.0 + (i % 3) * .5, "#ffffff", .5, 8); o_(S, x, y - .4, z + 1.8, 1.4, "#f4f8ff", .5, 7); }
        for(let i = 0; i < 24; i++){ const x = ox - 1 - (i * 13 % 34), z = zc + ((i * 7) % 2 ? 1 : -1) * (4.6 + (i % 5) * 1.6); o_(S, x, .1, z, .16, ["#ff8ac0", "#ffffff", "#ffd23a"][i % 3], 1, 5); }
    }
    // かんきゃくせき みたいな ベンチ
    for(const x of [-74, -80]) b(S, x, 0, zR + .7, 2.4, .5, .8, "#a8742a");
    // いま つくった レイヤーを へやの ずらし・ひょうじ ぎょうに のせる
    for(const [id, suf] of [["cheese_xit_solid", 0], ["cheese_xit_ground", 1], ["cheese_xit_glow", 2], ["cheese_xit_cloud", 3]]){ ROOM_LAYERS.push({id, rooms: [FIN]}); if(STAGE_LAYERS.cheese) STAGE_LAYERS.cheese.push(id); }
}

// ---- うごく もの：おきゃくさんの ながれ・おみやげ屋さん・おみおくりの ねことねずみ・とびら ----
export function xitDyn(D, T, xs, H){
    const {Cat, Mouse, cx} = H, wx = (lx) => SX + cx + lx, wz = (lz) => SZ + HALL.zb + lz, zc = XIT.zc;
    // でぐちへ むかう おきゃくさん
    for(let i = 0; i < 10; i++){ const sp = .8 + (i % 4) * .22, lane = [-3.9, -2.8, 2.9, 4.0][i % 4], lx = -64 - ((i * 7.3 + T * sp) % 56), m = "guest" + (i % 6), bob = Math.abs(Math.sin(T * 6 + i)) * .05;
        D.push({m, p: m, x: wx(lx), y: bob + .02, z: wz(zc + lane + Math.sin(T * .5 + i) * .25), yaw: -Math.PI / 2 + Math.sin(T * .8 + i) * .1}); }
    // おみやげ屋さん（ねずみ）：てを ふる
    Mouse(D, wx(-92), 1.05 + Math.abs(Math.sin(T * 5)) * .1, wz(XIT.zc - XIT.hw + 2.1), Math.PI * .5 + .6, 1.2);
    Mouse(D, wx(-101), 1.05 + Math.abs(Math.sin(T * 5 + 2)) * .1, wz(XIT.zc - XIT.hw + 2.1), Math.PI * .5 - .2, 1.2);
    // とびらの さきの 出口の つうろ（公園がわの 出口小屋と おなじ もの。 とびらは とじたまま。 むきは -x なので 180° まわして おく）
    { const ox = wx(XC), oz = wz(zc); vestDyn({push: (o) => { const q = Object.assign({}, o, {x: ox - o.x, z: oz - o.z}); if(o.m) q.yaw = (o.yaw || 0) + Math.PI; D.push(q); }}, T, 0, 0, THEMES.cheese && THEMES.cheese.acc, 0, false, 0, XFY); }
    // おみおくり：ねこ と ねずみ（とびらの りょうわき）
    Cat(D, wx(-118.5), Math.abs(Math.sin(T * 4)) * .35, wz(zc - 3.9), Math.PI * .55, .8, false);
    Mouse(D, wx(-118.5), .6 + Math.abs(Math.sin(T * 4 + 1)) * .35, wz(zc + 3.9), Math.PI * .45, 1.6);
    // とびらの は（ひらく：きょりに おうじて）
    const lxNow = xitPose(xs).lx, open = ease((-112 - lxNow) / 7), dw = 2.8, wxd = wx(XIT.x1 - .2 + .45);
    D.push({m: "qx_doorleaf", x: wxd, y: 0, z: wz(zc - dw), yaw: -Math.PI / 2 + open * 1.5, sx: 2.45, sy: 1.15, sz: 1});
    D.push({m: "qx_doorleaf", x: wxd, y: 0, z: wz(zc + dw), yaw: Math.PI / 2 - open * 1.5, sx: 2.45, sy: 1.15, sz: 1});
    if(open > .2) for(let q = 0; q < 14; q++){ const f = (T * .5 + q * .071) % 1, a = q * 2.399; D.push({s: "star", x: wx(XIT.x1 + 2 - f * 5), y: 1 + f * 3 + Math.sin(a) * .8, z: wz(zc + Math.cos(a) * 2.4), w: .5, h: .5, c: [[1, .8, .4], [.6, .9, 1], [1, .6, .8], [.7, 1, .6]][q % 4], a: .8 * Math.sin(f * 3.14) * open}); }
}

// ---- ことば・こうかおん（あるいている あいだ 1回ずつ）----
export function xitFx(g, R, xs){
    const X = R.xo || (R.xo = {}), once = (k, f) => { if(!X[k]){ X[k] = 1; f(); } }, lx = xitPose(xs).lx;
    once("a", () => { g.ui.toast("🚶 ジープを おりて、出口の みちへ あるいて いくよ", 3200); g.sfx("chime"); });
    if(lx < -63) once("g", () => g.ui.toast("📸 おもいで ギャラリー：いっしょに のった ねこと ねずみの しゃしん", 3200));
    if(lx < -86) once("s", () => { g.ui.toast("🛍 おみやげショップ：チーズの ぬいぐるみが いっぱい！", 3200); g.sfx("coin"); });
    if(lx < -104) once("p", () => { g.ui.toast("🎉 モフゾーと チュッピが おみおくり！ ありがとう！", 3200); g.sfx("fan"); });
    if(lx < -111) once("d", () => { g.sfx("door"); setTimeout(() => { try{ g.sfx("sparkle"); }catch(_e){} }, 400); });
    if(xs >= XIT_END - 1.0) once("f", () => {});
}
