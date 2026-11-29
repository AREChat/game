// ===== ログ・スプラッシュ（ちいさな せかい × まるたの すいろ）の 絵：コース・ゾーン・人形 =====
//  すいろは +x に すすむ 1本道。ゾーン（のりば／もん／もり／ゆきぐに／さばく／うみ／ピョンの おか／のぼり／おいかけっこ／ほらあな／はたけ／むら／でぐち）を
//  じゅんばんに ぬけて、3つの「のぼり→おちる」で ざっぱーん！ ぜんぶ この ゲームの オリジナル。いやな いきものは ひとつも でてきません。
import {makePath} from "./df-path.js";
import {TAU, clamp, lerp, ease, rng} from "./df-xlib.js";
export const SX = 0, SZ = -2600;           // ステージの げんてん（STAGES.splash.at と おなじ）
export const BASE = .55, GRAV = 9.8;       // すいろの みずの たかさ／じゅうりょく（おちる はやさは ここから きまる）
// ---------- ならび（ゾーン）----------
//  ["ゾーン名", ながさ]  ／  ["lift", ばんごう, {up: のぼる たかさ, Ll: のぼりの ながさ, Lp: てっぺんの ながさ, Ld: おちる ながさ, Lo: プールの ながさ}]
const SEQ = [["sta", 30], ["gate", 56], ["meadow", 100], ["snow", 84], ["desert", 84], ["sea", 84], ["story", 56],
    ["lift", 1, {up: 9.8, Ll: 30, Lp: 8, Ld: 16, Lo: 34}], ["chase", 76], ["cave", 52],
    ["lift", 2, {up: 9.8, Ll: 30, Lp: 8, Ld: 16, Lo: 34}], ["thorn", 54],
    ["lift", 3, {up: 22, Ll: 52, Lp: 12, Ld: 36, Lo: 42}], ["fin", 84], ["exit", 42]];
export const XS = -16;
export const SEC = [], LF = {};
{ let x = XS;
    for(const e of SEQ){
        if(e[0] === "lift"){ const n = e[1], o = e[2], xl0 = x, xl1 = x + o.Ll, xd0 = xl1 + o.Lp, xd1 = xd0 + o.Ld, xp1 = xd1 + o.Lo;
            LF[n] = {n, up: o.up, xl0, xl1, xd0, xd1, xp1, xt: xd0 - 1.2, ...o};
            SEC.push({k: "lift" + n, x0: xl0, x1: xp1}); x = xp1;
        } else { SEC.push({k: e[0], x0: x, x1: x + e[1]}); x += e[1]; }
    }
}
export const XE = SEC[SEC.length - 1].x1;
export const sec = (k) => SEC.find((s) => s.k === k);
export const NAMES = {sta: "ログ・スプラッシュの のりば", gate: "ようこその もん", meadow: "ひだまりの もり", snow: "ゆきぐに", desert: "さばくの オアシス", sea: "にじの うみ", story: "ピョンの おか", lift1: "のぼり ①", chase: "もりの おいかけっこ", cave: "ドスンの ほらあな", lift2: "のぼり ②", thorn: "いばらの はたけ", lift3: "のぼり ③（いちばん たかい！）", fin: "おまつりの むら", exit: "でぐち"};
export function secAt(x){ for(const s of SEC) if(x < s.x1) return s; return SEC[SEC.length - 1]; }
// ふつうの ゾーンの なかで「どの ゾーンの なかま」か（空・霧の いろの もと）
export const LOOK = {sta: "day", gate: "day", meadow: "day", snow: "snow", desert: "desert", sea: "sea", story: "day", lift1: "day", chase: "forest", cave: "cave", lift2: "day", thorn: "thorn", lift3: "sky", fin: "dusk", exit: "dusk"};
export function lookAt(x){ const s = secAt(x), L = LOF(s, x); return L; }
function LOF(s, x){   // ほらあなの でいりぐちで すこし はやめに かわる
    if(s.k === "lift2" && x < s.x0 + 14) return "cave";
    return LOOK[s.k];
}
// ---------- みちの かたち ----------
const smooth = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export function hAt(x){
    let h = BASE;
    for(const n of [1, 2, 3]){ const f = LF[n];
        if(x >= f.xl0 && x < f.xl1) h = BASE + f.up * smooth((x - f.xl0) / f.Ll);
        else if(x >= f.xl1 && x < f.xd0) h = BASE + f.up;
        else if(x >= f.xd0 && x < f.xd1) h = BASE + f.up * (1 - smooth((x - f.xd0) / f.Ld)); }
    return h;
}
const STRAIGHT = () => { const a = [[XS, XS + 34]]; for(const n of [1, 2, 3]){ const f = LF[n]; a.push([f.xl0 - 8, f.xp1 + 6]); } const e = sec("exit"), p = sec("fin"); a.push([e.x0 - 4, XE + 6], [p.x0 + 30, p.x0 + 62]); return a; };
const STR = STRAIGHT();
export function zc(x){
    let m = 1; for(const [a, b] of STR){ const d = x < a ? a - x : x > b ? x - b : 0, inside = x >= a && x <= b; m = Math.min(m, inside ? 0 : clamp(d / 12, 0, 1)); }
    return m * (5.2 * Math.sin(x / 46) + 2.0 * Math.sin(x / 19 + 1));
}
export const slopeZ = (x) => (zc(x + .5) - zc(x - .5));
export const yawX = (x) => Math.atan2(1, slopeZ(x));
export const PX = (x) => SX + x;            // ローカル x → せかい x
// ローカル(x, よこ) → せかい座標（lat: みぎが ＋）
export function posAt(x, lat){ const y = yawX(x), c = Math.cos(y), s = Math.sin(y); return {x: SX + x - c * (lat || 0), z: SZ + zc(x) + s * (lat || 0), h: hAt(x), yaw: y}; }

let PATH = null, XT = null;
export function path(){
    if(PATH) return PATH;
    const pts = []; for(let x = XS; x <= XE + .001; x += 1.5) pts.push([SX + x, SZ + zc(x), hAt(x)]);
    PATH = makePath(pts, false, 2);
    XT = PATH.pts.map((p) => p[0] - SX);   // サンプルごとの ローカル x（たんちょう ぞうか）
    return PATH;
}
export function sOfX(x){ const P = path(); let lo = 0, hi = XT.length - 1; while(lo < hi - 1){ const m = (lo + hi) >> 1; if(XT[m] <= x) lo = m; else hi = m; } const k = (x - XT[lo]) / Math.max(1e-6, XT[hi] - XT[lo]); return lerp(P.len[lo], P.len[hi], clamp(k, 0, 1)); }
export function xOfS(s){ const P = path(), q = P.at(s); return q[0] - SX; }

// ---------- 人形モデル ----------
export function buildModels(K){
    const {box, cyl, sph} = K.h, M = (n) => K.h.model(n).prims;
    const eyes = (P, y, z, dx, r) => { sph(P, -dx, y, z, r, "#1d1a2a", 1.15, 5); sph(P, dx, y, z, r, "#1d1a2a", 1.15, 5); sph(P, -dx + r * .3, y + r * .4, z + r * .7, r * .35, "#ffffff", 1, 4); sph(P, dx + r * .3, y + r * .4, z + r * .7, r * .35, "#ffffff", 1, 4); };
    const cheeks = (P, y, z, dx, r) => { sph(P, -dx, y, z, r, "#ff9aa8", .6, 5); sph(P, dx, y, z, r, "#ff9aa8", .6, 5); };
    // うさぎ
    const bunny = (P, body, inner, extra) => {
        sph(P, 0, .5, 0, .42, body, 1.05, 8); sph(P, 0, 1.12, .1, .33, body, 1, 8);
        cyl(P, -.13, 1.28, .04, .08, .1, .6, body, 6); cyl(P, .13, 1.28, .04, .08, .1, .6, body, 6); cyl(P, -.13, 1.34, .1, .04, .06, .46, inner, 6); cyl(P, .13, 1.34, .1, .04, .06, .46, inner, 6);
        eyes(P, 1.16, .34, .12, .05); sph(P, 0, 1.06, .42, .05, "#ff7a9a", .8, 5); cheeks(P, 1.04, .34, .2, .06);
        sph(P, 0, .42, -.44, .15, "#ffffff", 1, 6); box(P, -.17, 0, .12, .16, .12, .3, body); box(P, .17, 0, .12, .16, .12, .3, body);
        box(P, -.4, .4, .08, .12, .36, .14, body, 0, 0, .2); box(P, .4, .4, .08, .12, .36, .14, body, 0, 0, -.2);
        if(extra) extra(P);
    };
    bunny(M("sp_bun"), "#fffaf5", "#ffb0c4"); bunny(M("sp_bunP"), "#ffd0e0", "#ff8aa8"); bunny(M("sp_bunB"), "#c8956a", "#ffd0b0");
    bunny(M("sp_pyon"), "#ffffff", "#ffa0b8", (P) => { box(P, 0, .62, .38, .5, .1, .08, "#ff4a5a"); box(P, .12, .42, .4, .1, .26, .06, "#ff4a5a"); box(P, .3, .5, -.3, .26, .3, .18, "#8a5a2a", 0, 0, .3); cyl(P, .3, .78, -.3, .02, .1, .28, "#ff8a2a", 5); });   // ピョン：あかい スカーフ と にんじんの ふくろ
    // ことり（あお・きいろ）
    const bird = (P, c, w) => { sph(P, 0, .4, 0, .3, c, 1, 8); sph(P, 0, .78, .12, .22, c, 1, 8); cyl(P, 0, .74, .3, 0, .07, .22, "#ffa030", 5); eyes(P, .84, .28, .09, .04); box(P, -.34, .3, 0, .08, .34, .3, w, 0, 0, .35); box(P, .34, .3, 0, .08, .34, .3, w, 0, 0, -.35); box(P, 0, .16, -.34, .16, .1, .36, w, 0, -.3); box(P, -.08, 0, .04, .04, .2, .04, "#ffa030"); box(P, .08, 0, .04, .04, .2, .04, "#ffa030"); };
    bird(M("sp_birdB"), "#5ab8ff", "#2f7be0"); bird(M("sp_birdY"), "#ffd84a", "#f0a020");
    // ペンギン
    { const P = M("sp_peng"); sph(P, 0, .62, 0, .42, "#2a3250", 1.3, 8); sph(P, 0, .6, .16, .32, "#ffffff", 1.25, 8); sph(P, 0, 1.28, .05, .27, "#2a3250", 1, 8); eyes(P, 1.32, .26, .1, .045); cyl(P, 0, 1.2, .28, 0, .08, .18, "#ffa030", 5);
        box(P, -.45, .5, 0, .1, .5, .3, "#2a3250", 0, 0, .35); box(P, .45, .5, 0, .1, .5, .3, "#2a3250", 0, 0, -.35); box(P, -.16, 0, .12, .24, .08, .34, "#ffa030"); box(P, .16, 0, .12, .24, .08, .34, "#ffa030"); box(P, 0, 1.52, .05, .5, .1, .5, "#ff5a5a"); }
    // しろくま
    { const P = M("sp_pbear"); sph(P, 0, .72, 0, .56, "#fffdf8", 1.1, 8); sph(P, 0, 1.55, .12, .42, "#fffdf8", 1, 8); sph(P, -.32, 1.9, .06, .14, "#fffdf8", 1, 6); sph(P, .32, 1.9, .06, .14, "#fffdf8", 1, 6); sph(P, 0, 1.46, .46, .2, "#fff0e0", .85, 6); sph(P, 0, 1.52, .62, .06, "#222233", 1, 5); eyes(P, 1.64, .4, .16, .05);
        box(P, -.6, .4, .1, .22, .62, .24, "#fffdf8", 0, 0, .25); box(P, .6, .4, .1, .22, .62, .24, "#fffdf8", 0, 0, -.25); box(P, -.24, 0, .1, .3, .34, .4, "#fffdf8"); box(P, .24, 0, .1, .3, .34, .4, "#fffdf8"); box(P, 0, .96, .5, .8, .12, .1, "#ff6a8a"); box(P, .2, .5, .52, .12, .5, .08, "#ff6a8a"); }
    // ゆきだるま
    { const P = M("sp_snow"); sph(P, 0, .5, 0, .55, "#ffffff", 1, 9); sph(P, 0, 1.3, 0, .4, "#ffffff", 1, 9); sph(P, 0, 1.95, 0, .3, "#ffffff", 1, 9); eyes(P, 2.0, .26, .1, .04); cyl(P, 0, 1.9, .3, 0, .06, .34, "#ff8a2a", 5);
        for(let i = 0; i < 3; i++) sph(P, 0, 1.4 - i * .22, .38 - i * .02, .05, "#2a2a3a", 1, 4); cyl(P, 0, 2.22, 0, .22, .22, .26, "#2a2a4a", 8); cyl(P, 0, 2.2, 0, .34, .34, .05, "#2a2a4a", 8); box(P, 0, 1.58, 0, .8, .12, .5, "#ff5a5a"); box(P, -.6, 1.2, 0, .5, .05, .05, "#6a4a2a", 0, 0, .3); box(P, .6, 1.2, 0, .5, .05, .05, "#6a4a2a", 0, 0, -.3); }
    // ラクダ
    { const P = M("sp_camel"), c = "#d8a868", d = "#b88848"; sph(P, 0, 1.2, 0, .62, c, 1, 8); sph(P, 0, 1.2, -.5, .5, c, .95, 8); sph(P, 0, 1.2, .5, .5, c, .95, 8); sph(P, 0, 1.88, -.1, .3, c, 1.1, 7); sph(P, 0, 1.9, .5, .26, c, 1.1, 7);
        cyl(P, 0, 1.3, .7, .15, .2, .85, c, 7, 0); sph(P, 0, 2.1, 1.0, .26, c, .9, 8); sph(P, 0, 2.0, 1.22, .15, d, .9, 6); eyes(P, 2.2, 1.18, .12, .045); sph(P, -.12, 2.36, .95, .08, c, 1.4, 5); sph(P, .12, 2.36, .95, .08, c, 1.4, 5);
        for(const [lx, lz] of [[-.35, .65], [.35, .65], [-.35, -.65], [.35, -.65]]) cyl(P, lx, 0, lz, .1, .13, 1.1, d, 6); box(P, 0, 1.78, .15, 1.0, .1, .9, "#e84a5a"); box(P, 0, 1.0, .15, 1.06, .08, .1, "#ffd24a"); }
    // イルカ・さかな・かに
    { const P = M("sp_dolph"), c = "#6aa8e8"; sph(P, 0, .5, -.5, .24, c, 1, 7); sph(P, 0, .55, -.2, .34, c, 1, 8); sph(P, 0, .6, .2, .38, c, 1, 8); sph(P, 0, .55, .62, .27, c, 1, 8); sph(P, 0, .5, .95, .12, c, 1, 6); sph(P, 0, .35, .38, .26, "#f4faff", .8, 7);
        eyes(P, .72, .5, .2, .04); box(P, -.2, .6, -.9, .5, .06, .26, c, 0, 0, .5); box(P, .2, .6, -.9, .5, .06, .26, c, 0, 0, -.5); box(P, 0, .72, .15, .06, .4, .3, c, 0, -.5); box(P, -.34, .3, .2, .3, .05, .2, c, 0, 0, -.5); box(P, .34, .3, .2, .3, .05, .2, c, 0, 0, .5); }
    { const mkFish = (n, c, c2) => { const P = M(n); sph(P, 0, .35, 0, .3, c, .85, 8); sph(P, 0, .35, .14, .24, c, .85, 8); box(P, 0, .35, -.4, .04, .34, .3, c2, 0, 0, 0); box(P, 0, .5, -.05, .04, .26, .3, c2); eyes(P, .42, .26, .12, .035); }; mkFish("sp_fishO", "#ff9a3a", "#ffd24a"); mkFish("sp_fishB", "#4ab8ff", "#a8e0ff"); mkFish("sp_fishP", "#ff7ab8", "#ffc0e0"); }
    { const P = M("sp_crab"); sph(P, 0, .3, 0, .32, "#ff5a4a", .7, 8); eyes(P, .56, .24, .12, .05); for(const s of [-1, 1]){ box(P, s * .42, .3, .26, .1, .1, .36, "#ff5a4a", 0, 0, s * .4); sph(P, s * .5, .42, .46, .14, "#ff3a2a", 1, 6); for(let k = 0; k < 3; k++) box(P, s * (.34 + k * .06), .12, -.1 + k * .14, .3, .05, .05, "#d84030", 0, 0, s * -.4); } }
    // こども人形（4しゅるい）
    const kid = (P, o) => {
        box(P, -.12, 0, 0, .16, .46, .2, o.legs); box(P, .12, 0, 0, .16, .46, .2, o.legs); box(P, -.12, 0, .06, .18, .1, .3, o.shoe); box(P, .12, 0, .06, .18, .1, .3, o.shoe);
        box(P, 0, .44, 0, .46, .52, .3, o.top); box(P, -.33, .5, 0, .12, .42, .14, o.top, 0, 0, .2); box(P, .33, .5, 0, .12, .42, .14, o.top, 0, 0, -.2); sph(P, -.4, .46, 0, .07, "#ffd5b0", 1, 5); sph(P, .4, .46, 0, .07, "#ffd5b0", 1, 5);
        sph(P, 0, 1.2, .0, .3, "#ffd5b0", 1, 9); sph(P, 0, 1.28, -.05, .31, o.hair, .9, 9); eyes(P, 1.2, .26, .1, .045); cheeks(P, 1.12, .24, .17, .05); box(P, 0, 1.06, .28, .09, .025, .02, "#c0402a");
        if(o.hat) o.hat(P);
    };
    kid(M("sp_kidA"), {legs: "#fff0f4", shoe: "#ff8aa8", top: "#ff8ab8", hair: "#7a4a2a", hat: (P) => { cyl(P, 0, 1.5, 0, .3, .36, .1, "#ffb8d0", 10); sph(P, 0, 1.6, 0, .14, "#ff6a9a", 1, 6); }});
    kid(M("sp_kidB"), {legs: "#3a4a8a", shoe: "#ffffff", top: "#4a8ae8", hair: "#2a2a3a", hat: (P) => { cyl(P, 0, 1.46, 0, .2, .32, .16, "#ffd24a", 10); }});
    kid(M("sp_kidC"), {legs: "#e8d8a8", shoe: "#b88848", top: "#f0c040", hair: "#3a2a1a", hat: (P) => { sph(P, 0, 1.5, 0, .34, "#ffffff", .8, 9); sph(P, 0, 1.78, 0, .06, "#e84a5a", 1, 5); }});
    kid(M("sp_kidD"), {legs: "#ffffff", shoe: "#2a3a6a", top: "#ffffff", hair: "#8a5a3a", hat: (P) => { cyl(P, 0, 1.5, 0, .28, .3, .12, "#ffffff", 10); box(P, 0, 1.52, 0, .6, .04, .6, "#2a4a9a"); box(P, 0, .72, .16, .46, .1, .04, "#2a4a9a"); }});
    // キツネ ズルリン／クマ ドスン
    { const P = M("sp_fox"), c = "#ff8a30", w = "#fff4e0"; sph(P, 0, .62, 0, .5, c, 1.05, 8); sph(P, 0, .6, .22, .36, w, 1, 8); sph(P, 0, 1.3, .12, .36, c, .95, 9); sph(P, 0, 1.2, .46, .2, w, .8, 7); sph(P, 0, 1.24, .62, .06, "#222233", 1, 5);
        cyl(P, -.2, 1.5, 0, 0, .15, .5, c, 4); cyl(P, .2, 1.5, 0, 0, .15, .5, c, 4); cyl(P, -.2, 1.52, .04, 0, .08, .34, "#3a2a2a", 4); cyl(P, .2, 1.52, .04, 0, .08, .34, "#3a2a2a", 4);
        for(const s of [-1, 1]){ sph(P, s * .16, 1.36, .4, .06, "#ffe03a", 1, 5); box(P, s * .16, 1.42, .44, .16, .03, .03, "#222233", 0, 0, s * -.4); sph(P, s * .16, 1.36, .45, .025, "#222233", 1, 4); }
        box(P, 0, 1.07, .58, .26, .04, .04, "#aa3a3a", 0, 0, .15); sph(P, 0, .6, -.62, .3, c, 1, 8); sph(P, 0, .66, -.95, .2, w, 1, 7);
        box(P, -.18, 0, .1, .14, .46, .16, "#3a2a2a"); box(P, .18, 0, .1, .14, .46, .16, "#3a2a2a"); box(P, -.46, .5, .1, .12, .46, .14, c, 0, 0, .2); box(P, .46, .5, .1, .12, .46, .14, c, 0, 0, -.2); }
    { const P = M("sp_bear"), c = "#7a4a28"; sph(P, 0, 1.0, 0, .85, c, 1.1, 9); sph(P, 0, 1.0, .35, .6, "#a87848", 1, 8); sph(P, 0, 2.15, .15, .6, c, 1, 9); sph(P, -.45, 2.65, .05, .2, c, 1, 6); sph(P, .45, 2.65, .05, .2, c, 1, 6); sph(P, 0, 2.0, .62, .3, "#d8b088", .8, 7); sph(P, 0, 2.1, .88, .09, "#222233", 1, 5); eyes(P, 2.3, .55, .24, .06);
        box(P, -.9, .5, .1, .34, .9, .36, c, 0, 0, .25); box(P, .9, .5, .1, .34, .9, .36, c, 0, 0, -.25); box(P, -.4, 0, .15, .44, .46, .56, c); box(P, .4, 0, .15, .44, .46, .56, c); box(P, 0, 1.55, .5, 1.0, .2, .12, "#e8c040"); }
    // にんじん・まるた ボート
    { const P = M("sp_carrot"); cyl(P, 0, 0, 0, .34, 0, 1.3, "#ff8a2a", 8); for(let k = 0; k < 3; k++) cyl(P, (k - 1) * .12, 1.2, 0, 0, .1, .6, "#3aa84a", 5); for(let i = 0; i < 4; i++) box(P, 0, .2 + i * .25, 0, .66 - i * .1, .03, .66 - i * .1, "#e07a20", i); }
    { const P = M("sp_log"); box(P, 0, .08, 0, 2.0, .28, 4.2, "#8a5a2a"); box(P, -.95, .12, 0, .22, .6, 4.2, "#a87038"); box(P, .95, .12, 0, .22, .6, 4.2, "#a87038"); box(P, 0, .12, 2.05, 2.0, .6, .24, "#a87038"); box(P, 0, .12, -2.05, 2.0, .6, .24, "#a87038"); box(P, 0, .0, 2.2, 1.2, .22, .6, "#8a5a2a", 0, -.35);
        cyl(P, 0, .22, 2.0, .35, .35, .01, "#e8c898", 12); box(P, 0, .5, .5, 1.76, .1, .1, "#cfcfe0"); box(P, 0, .5, -.8, 1.76, .1, .1, "#cfcfe0"); for(const s of [-1, 1]) box(P, s * .6, .25, .05, .5, .22, .7, "#3a8ae0"); }
    // ふんすい（ひかる）・カメラ
    { const P = M("sp_cam"); box(P, 0, .0, 0, .12, 1.7, .12, "#5a4a3a", 0, 0, .25); box(P, 0, .0, 0, .12, 1.7, .12, "#5a4a3a", 1.57, 0, .25); box(P, 0, .0, 0, .12, 1.7, .12, "#5a4a3a", 3.14, 0, .25);
        box(P, -.5, 1.7, -.3, 1.0, .8, .6, "#3a3a44"); cyl(P, 0, 1.95, .3, .3, .36, .5, "#222233", 12); box(P, 0, 1.5 + .0, .0, .5, .0, .0, "#222233"); sph(P, 0, 2.2, .56, .22, "#6ac8ff", 1, 8); box(P, .3, 2.5, -.3, .5, .3, .3, "#ffffff"); }
}

// ---------- ステージ（しかけの ない ぶぶん）----------
export function buildStage(K){
    const {box, cyl, sph, pln} = K.h, L = K.mk("splash", {tex: "grass", cloudA: .78, glowTint: [.62, .62, .62, .62], water: true, waterA: .84}), S = L.solid, G = L.ground, GL = L.glow, CL = L.cloud, WT = L.water;
    const rnd = rng(7771), pick = (a) => a[(rnd() * a.length) | 0], R_ = (a, b) => a + rnd() * (b - a);
    const DOLLS = [], DEC = {trees: 0, dolls: 0};
    // x(ローカル)・lat（みぎ＋）から 置く
    const P_ = (x, lat) => posAt(x, lat);
    const bx = (Q, x, lat, y, w, h, d, c, ry, rx, rz) => { const p = P_(x, lat); box(Q, p.x, y, p.z, w, h, d, c, ry === undefined ? 0 : ry, rx || 0, rz || 0); };
    const cy_ = (Q, x, lat, y, rt, rb, h, c, sg) => { const p = P_(x, lat); cyl(Q, p.x, y, p.z, rt, rb, h, c, sg || 8); };
    const sp_ = (Q, x, lat, y, r, c, sy, sg) => { const p = P_(x, lat); sph(Q, p.x, y, p.z, r, c, sy || 1, sg || 7); };
    const doll = (m, x, lat, an, sc, extra) => { const p = P_(x, lat); DOLLS.push(Object.assign({m, x, lat, wx: p.x, wz: p.z, y: 0, an: an || "bob", sc: sc || 1, ph: rnd() * 6.28, yaw: p.yaw + Math.PI / 2 * (lat > 0 ? 1 : -1)}, extra || {})); DEC.dolls++; };
    const floor = (x0, x1, c, ground) => { const cx = (x0 + x1) / 2, w = x1 - x0 + (ground ? .4 : .02); if(ground){ for(let k = 0; k < 4; k++) pln(G, SX + cx, 0, SZ + (k - 1.5) * 28, w, 28.4, c, w / 7, 4); } else for(let k = 0; k < 4; k++) box(S, SX + cx, -.3, SZ + (k - 1.5) * 28, w, .38, 28.4, c); };
    const tree = (x, lat, h, c1, c2) => { const p = P_(x, lat); cyl(S, p.x, 0, p.z, .22, .34, h * .45, "#7a5030", 6); sph(S, p.x, h * .62, p.z, h * .34, c1, 1.05, 7); sph(S, p.x + .5, h * .8, p.z + .2, h * .24, c2 || c1, 1, 7); DEC.trees++; };
    const pine = (x, lat, h, c1, snow) => { const p = P_(x, lat); cyl(S, p.x, 0, p.z, .18, .26, h * .3, "#6a4a30", 6); for(let i = 0; i < 4; i++){ cyl(S, p.x, h * (.18 + i * .2), p.z, 0, h * (.34 - i * .06), h * .3, i % 2 && snow ? "#f4faff" : c1, 8); if(snow) cyl(S, p.x, h * (.34 + i * .2), p.z, 0, h * (.2 - i * .04), h * .1, "#ffffff", 8); } DEC.trees++; };
    const hill = (x, lat, r, c, sy, Q) => { const p = P_(x, lat); sph(Q || G, p.x, -r * .15, p.z, r, c, sy || .5, 12); };
    const flowers = (x, lat, n, cols) => { for(let i = 0; i < n; i++){ const a = rnd() * 6.28, d = rnd() * 1.8, p = P_(x + Math.cos(a) * d, lat + Math.sin(a) * d); cyl(S, p.x, 0, p.z, .02, .03, .4, "#3aa84a", 4); sph(S, p.x, .46, p.z, .13, pick(cols), 1, 5); sph(S, p.x, .5, p.z, .05, "#ffe27a", 1, 4); } };
    const house = (x, lat, w, h, wall, roof, ry) => { const p = P_(x, lat); box(S, p.x, 0, p.z, w, h, w, wall, ry || 0); cyl(S, p.x, h, p.z, 0, w * .86, h * .75, roof, 4); box(S, p.x, 0, p.z + w / 2 + .01, w * .26, h * .6, .06, "#6a3a1a", ry || 0); sph(GL, p.x + w * .26, h * .6, p.z + w / 2 + .1, .18, "#ffe27a", 1, 5); };
    const lantern = (x, lat, y, c) => { const p = P_(x, lat); sph(GL, p.x, y, p.z, .24, c, 1, 6); sph(S, p.x, y + .26, p.z, .08, "#3a2a1a", 1, 4); };
    const arch = (x, rad, bandW, cols, lat0) => { for(let b = 0; b < cols.length; b++) for(let i = 0; i < 18; i++){ const a = i / 17 * Math.PI, rr = rad + b * bandW, p = P_(x, (lat0 || 0)); box(S, p.x, Math.sin(a) * rr, p.z + Math.cos(a) * rr, 1.2, bandW + .04, bandW + .04, cols[b], 0); } };
    const letter = (ch, x, lat, y, s, c) => {   // E X I T の ブロックもじ
        const p = P_(x, lat), t = s * .22;
        if(ch === "E"){ box(S, p.x, y, p.z, t, s * 1.4, .5, c); for(const k of [0, .6, 1.2]) box(S, p.x + s * .4, y + k * s, p.z, s * .8, t, .5, c); }
        else if(ch === "X"){ box(S, p.x, y + .1, p.z, t, s * 1.5, .5, c, 0, 0, .5); box(S, p.x, y + .1, p.z, t, s * 1.5, .5, c, 0, 0, -.5); }
        else if(ch === "I"){ box(S, p.x, y, p.z, t, s * 1.4, .5, c); box(S, p.x, y, p.z, s * .7, t, .5, c); box(S, p.x, y + s * 1.4 - t, p.z, s * .7, t, .5, c); }
        else if(ch === "T"){ box(S, p.x, y, p.z, t, s * 1.4, .5, c); box(S, p.x, y + s * 1.4 - t, p.z, s * 1.1, t, .5, c); } };

    // ===== すいろ（みずの みち）=====
    const inPool = (x) => [1, 2, 3].some((n) => x >= LF[n].xd1 + 2 && x < LF[n].xp1 - 1);
    const P = path(), N = Math.ceil(P.total / 1.5);
    for(let i = 0; i < N; i++){
        const s0 = i / N * P.total, s1 = (i + 1) / N * P.total, A = P.at(s0), B = P.at(s1), mid = P.at((s0 + s1) / 2), xl = mid[0] - SX;
        const yaw = Math.atan2(B[0] - A[0], B[2] - A[2]), pit = Math.atan2(B[1] - A[1], Math.hypot(B[0] - A[0], B[2] - A[2])), Ln = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) + .08;
        const c = Math.cos(yaw), sn = Math.sin(yaw), look = lookAt(xl), open = look === "sea" || inPool(xl);
        const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, mz = (A[2] + B[2]) / 2;
        WT.push({t: "b", x: mx, y: my - .12, z: mz, w: open ? 4.2 : 3.5, h: .1, d: Ln, c: look === "snow" ? "#d8f4ff" : look === "cave" ? "#7ad8e8" : "#7ad0ff", ry: yaw, rx: -pit});
        S.push({t: "b", x: mx, y: my - .62, z: mz, w: 3.9, h: .5, d: Ln, c: "#6a4220", ry: yaw, rx: -pit});
        if(!open) for(const sd of [-1, 1]){ S.push({t: "b", x: mx - c * sd * 1.95, y: my - .55, z: mz + sn * sd * 1.95, w: .5, h: 1.15, d: Ln, c: i % 2 ? "#a87038" : "#9a6430", ry: yaw, rx: -pit}); S.push({t: "b", x: mx - c * sd * 1.95, y: my + .56, z: mz + sn * sd * 1.95, w: .62, h: .1, d: Ln, c: "#c98a48", ry: yaw, rx: -pit}); }
        else if(i % 4 === 0) for(const sd of [-1, 1]){ const bxp = mx - c * sd * 2.4, bzp = mz + sn * sd * 2.4; cyl(S, bxp, my - .3, bzp, .3, .36, .8, i % 8 ? "#ffffff" : "#ff4a5a", 8); sph(GL, bxp, my + .62, bzp, .16, i % 8 ? "#ffe27a" : "#ff8a6a", 1, 5); }
        if(my > 1.3 && i % 3 === 0){ for(const sd of [-1, 1]) cyl(S, mx - c * sd * 1.9, 0, mz + sn * sd * 1.9, .2, .26, my - .6, "#7a5030", 6); S.push({t: "b", x: mx, y: my - .98, z: mz, w: 4.4, h: .26, d: .5, c: "#6a4220", ry: yaw}); if(my > 5 && i % 6 === 0){ S.push({t: "b", x: mx - c * 1.9, y: my * .5, z: mz + sn * 1.9, w: .12, h: my, d: .12, c: "#7a5030", ry: yaw, rz: .5}); S.push({t: "b", x: mx + c * 1.9, y: my * .5, z: mz - sn * 1.9, w: .12, h: my, d: .12, c: "#7a5030", ry: yaw, rz: -.5}); } }
    }
    // のぼり（チェーン リフト）：まんなかに くろい チェーン（ぶつぶつ）と 左右の 黄色い ガイド
    for(const n of [1, 2, 3]){ const f = LF[n]; for(let x = f.xl0 + 1; x < f.xl1; x += 1.7){ const p = P_(x, 0); S.push({t: "b", x: p.x, y: hAt(x) - .08, z: p.z, w: .36, h: .12, d: .5, c: "#2a2a30", ry: yawX(x), rx: -Math.atan2(hAt(x + .3) - hAt(x - .3), .6)}); }
        // てっぺんの はた・やぐら
        for(const sd of [-1, 1]){ const p = P_(f.xd0 - 2, sd * 3.0), h0 = hAt(f.xd0 - 2); cyl(S, p.x, h0, p.z, .08, .1, 3.2, "#f4f4ff", 6); box(S, p.x + .6, h0 + 2.5, p.z, 1.2, .7, .06, sd > 0 ? "#ff5a7a" : "#3a8ae8"); }
        for(let x = f.xl0 + 2; x < f.xl1; x += 8){ const p = P_(x, 0), h0 = hAt(x); for(const sd of [-1, 1]) lantern(x, sd * 2.4, h0 + 1.7, "#ffd27a"); }
    }

    // ===== ゾーンごとの ぶたい =====
    const zone = (k) => sec(k);
    // --- のりば（ステーション）と もん ---
    { const z = zone("sta"), g = zone("gate");
        floor(z.x0 - 20, g.x1, "#cfd4e0", false);
        for(const sd of [-1, 1]){ bx(S, z.x0 + 15, sd * 4.3, 0, 22, .3, 3.6, "#d8dce8"); bx(S, z.x0 + 15, sd * 4.3, 2.8, 22, .24, 4.2, "#ff8a3a");
            for(const dx of [-9, 0, 9]) cy_(S, z.x0 + 15 + dx, sd * 5.7, 0, .18, .22, 2.8, "#8a5a2a", 6); }
        bx(S, z.x0 + 15, 0, 7.4, 22, 4.8, .4, "#ffdd9a"); bx(S, z.x0 + 15, 0, -7.4, 22, 4.8, .4, "#ffdd9a");   // うらの かべ（ぶたいの おくゆき）
        // おおきな もん：まるたの アーチ ＋ みずの しずく
        for(const sd of [-1, 1]){ cy_(S, g.x0 + 8, sd * 6.2, 0, .9, 1.05, 7.4, "#a87038", 10); sp_(GL, g.x0 + 8, sd * 6.2, 7.6, .6, "#8ad8ff", 1, 7); }
        { const p = P_(g.x0 + 8, 0); box(S, p.x, 6.9, p.z, 1.6, 1.4, 14.6, "#8a5a2a"); box(S, p.x - .2, 8.1, p.z, 1.0, .5, 12, "#c98a48"); sph(S, p.x - .6, 10.2, p.z, 1.5, "#4ac0ff", 1.25, 10); cyl(S, p.x - .6, 10.4, p.z, 0, 1.2, 2.2, "#4ac0ff", 10); sph(GL, p.x - .9, 10.2, p.z, 1.0, "#c8f0ff", 1.2, 8);
            for(let i = 0; i < 12; i++){ const a = i / 12 * TAU; sph(GL, p.x - .6, 10.1 + Math.sin(a) * 2.6, p.z + Math.cos(a) * 2.6, .2, i % 2 ? "#ffe27a" : "#ff8ac0", 1, 5); } }
        for(let i = 0; i < 8; i++){ const x = g.x0 + 18 + i * 4.5; for(const sd of [-1, 1]){ cy_(S, x, sd * 7.5, 0, .1, .12, 2.6, "#d8d8e8", 6); bx(S, x, sd * 7.5, 2.6, .9, .5, .1, i % 2 ? "#ff6a8a" : "#ffd24a"); lantern(x, sd * 7.5, 3.5, i % 2 ? "#ff9ac0" : "#ffe27a"); } }
        // にんぎょうの おむかえ（さいしょの ひとことで てを ふる）
        for(let i = 0; i < 4; i++){ doll(["sp_bun", "sp_kidA", "sp_bunP", "sp_kidB"][i], g.x0 + 20 + i * 8, (i % 2 ? 1 : -1) * 5.6, "wave", 1.1); }
    }
    // --- ひだまりの もり ---
    { const z = zone("meadow"); floor(z.x0, z.x1, "#9be07a", true);
        hill(z.x0 + 30, 22, 14, "#8ad468"); hill(z.x0 + 80, -24, 18, "#7ac85a"); hill(z.x0 + 55, 30, 12, "#a4e280"); hill(z.x0 + 15, -26, 12, "#92dc70"); hill(z.x0 + 92, 26, 12, "#92dc70");
        for(let x = z.x0 + 4; x < z.x1 - 2; x += 5.5){ const sd = rnd() < .5 ? -1 : 1; tree(x + R_(0, 2), sd * R_(6.5, 15), R_(3.5, 6), pick(["#4cc05a", "#6ad068", "#3aa84a", "#7edc6a"]), "#9be07a"); }
        for(let x = z.x0 + 3; x < z.x1; x += 3.4) flowers(x, (rnd() < .5 ? -1 : 1) * R_(3.4, 9), 5, ["#ff7aa8", "#ffd24a", "#ffffff", "#c88aff", "#ff9a5a"]);
        house(z.x0 + 24, 12, 4.6, 3, "#fff2d8", "#ff6a5a"); house(z.x0 + 66, -12, 4.2, 2.8, "#e8f4ff", "#5a8ae8"); house(z.x0 + 88, 11, 3.8, 2.6, "#ffeef4", "#c85aa8");
        // ふうしゃ
        { const p = P_(z.x0 + 46, 13); cyl(S, p.x, 0, p.z, 1.0, 1.7, 7, "#fff7e8", 8); cyl(S, p.x, 7, p.z, 0, 1.4, 1.8, "#c84a3a", 8); for(let k = 0; k < 4; k++) box(S, p.x - .3, 6.2, p.z + 1.2, .4, 5, .1, "#f4f4ff", 0, 0, k * Math.PI / 2 + .3); }
        arch(z.x0 + 52, 7.2, .8, ["#ff4a5a", "#ff9a3a", "#ffd24a", "#5ad06a", "#4aa8ff", "#8a6aff"]);
        // ちいさな はし（すいろの うえ）
        { const x = z.x0 + 34; bx(S, x, 0, 3.6, 3.4, .3, 6.4, "#c98a48"); for(const sd of [-1, 1]) bx(S, x, sd * 2.9, 3.9, 3.4, .1, .12, "#8a5a2a"); for(const sd of [-1, 1]) for(const dx of [-1.5, 1.5]) cy_(S, x + dx, sd * 2.9, 3.6, .08, .08, .5, "#8a5a2a", 5); }
        for(let i = 0; i < 9; i++) doll(["sp_bun", "sp_bunP", "sp_bunB", "sp_birdB", "sp_birdY", "sp_kidA", "sp_kidB", "sp_bun", "sp_bunP"][i], z.x0 + 8 + i * 10.5, (i % 2 ? 1 : -1) * R_(4.4, 6.4), ["wave", "hop", "dance"][i % 3], 1.15);
        for(let i = 0; i < 4; i++) doll(i % 2 ? "sp_birdB" : "sp_birdY", z.x0 + 20 + i * 22, (i % 2 ? 1 : -1) * R_(8, 10), "bob", 1.0, {y: 3.4 + (i % 2)});
    }
    // --- ゆきぐに ---
    { const z = zone("snow"); floor(z.x0, z.x1, "#f4f8ff", false);
        for(let k = 0; k < 7; k++) hill(z.x0 + 8 + k * 12, (k % 2 ? 1 : -1) * R_(22, 30), R_(10, 15), "#ffffff", .5, S);
        for(let x = z.x0 + 3; x < z.x1 - 2; x += 4.6){ const sd = rnd() < .5 ? -1 : 1; pine(x + R_(0, 2), sd * R_(6, 14), R_(4, 7.5), pick(["#2f8a5a", "#3a9a68", "#2a7a50"]), true); }
        for(let x = z.x0 + 5; x < z.x1; x += 6){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(3.8, 8)); sph(S, p.x, 0, p.z, R_(.8, 1.6), "#ffffff", .5, 7); }
        for(let i = 0; i < 6; i++){ const x = z.x0 + 10 + i * 13, sd = i % 2 ? 1 : -1, p = P_(x, sd * 9); cyl(GL, p.x, 0, p.z, 0, .5, 2.6, "#8ae8ff", 5); cyl(GL, p.x + .7, 0, p.z + .4, 0, .34, 1.8, "#bff4ff", 5); }
        { const p = P_(z.x0 + 40, 11); sph(S, p.x, 0, p.z, 3.4, "#eaf6ff", .7, 12); box(S, p.x, 0, p.z - 3.2, 1.6, 1.5, 1.4, "#cfe8ff", 0); }
        for(let i = 0; i < 4; i++){ const p = P_(z.x0 + 12 + i * 20, 0); for(let k = 0; k < 9; k++){ const a = (k / 8 - .5) * 2.4; box(GL, p.x - 4 - k * .7, 22 + Math.sin(k * .8 + i) * 2.4, p.z + a * 14, 1.6, 2.6, .4, ["#6affc8", "#6ac8ff", "#c88aff"][(k + i) % 3], 0); } }   // オーロラ
        for(let i = 0; i < 12; i++) doll(["sp_peng", "sp_snow", "sp_pbear", "sp_peng", "sp_kidB", "sp_snow", "sp_peng", "sp_pbear", "sp_kidA", "sp_peng", "sp_snow", "sp_peng"][i], z.x0 + 6 + i * 6.8, (i % 2 ? 1 : -1) * R_(4.6, 7), i % 4 === 0 ? "slide" : ["wave", "dance", "bob"][i % 3], i % 5 === 2 ? 1.4 : 1.1);
    }
    // --- さばくの オアシス ---
    { const z = zone("desert"); floor(z.x0, z.x1, "#f4d894", false);
        for(let k = 0; k < 8; k++) hill(z.x0 + 6 + k * 10.5, (k % 2 ? 1 : -1) * R_(18, 30), R_(9, 14), "#f0cc7a", .38, S);
        for(const [x, lat, r] of [[z.x0 + 20, 20, 8], [z.x0 + 52, -22, 11], [z.x0 + 74, 18, 6]]){ const p = P_(x, lat); cyl(S, p.x, 0, p.z, 0, r, r * .95, "#e8c070", 4); cyl(S, p.x, 0, p.z, 0, r * .98, r * .92, "#d8b060", 4); sph(GL, p.x, r * .96, p.z, .4, "#fff2b0", 1, 5); }
        for(let x = z.x0 + 4; x < z.x1 - 2; x += 8){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(6, 12)); cyl(S, p.x, 0, p.z, .22, .3, 4.4, "#8a6a3a", 6); for(let k = 0; k < 6; k++){ box(S, p.x, 4.2, p.z, 3.0, .12, .5, "#3aa84a", k * Math.PI / 3, .5); } sph(S, p.x, 4.1, p.z, .3, "#8a5a2a", 1, 5); DEC.trees++; }
        for(let x = z.x0 + 6; x < z.x1; x += 9){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(4, 9)); cyl(S, p.x, 0, p.z, .3, .34, 2.2, "#4aa860", 7); cyl(S, p.x + .5, 1.0, p.z, .18, .2, 1.2, "#4aa860", 6); cyl(S, p.x - .5, 1.3, p.z, .16, .2, 1.0, "#4aa860", 6); sph(S, p.x, 2.3, p.z, .3, "#ff7aa8", 1, 5); }
        { const p = P_(z.x0 + 46, -11); box(WT, p.x, .04, p.z, 10, .1, 8, "#7ad0ff"); box(S, p.x, -.1, p.z, 11, .2, 9, "#c8a860"); for(let k = 0; k < 4; k++){ const a = k / 4 * TAU; cyl(S, p.x + Math.cos(a) * 4.4, 0, p.z + Math.sin(a) * 3.6, .2, .3, 4.8, "#8a6a3a", 6); for(let q = 0; q < 5; q++) box(S, p.x + Math.cos(a) * 4.4, 4.6, p.z + Math.sin(a) * 3.6, 2.6, .1, .5, "#3aa84a", q * 1.25, .5); } }
        { const p = P_(z.x0 + 80, 0); sph(GL, p.x + 40, 26, p.z, 5, "#ffe8a0", 1, 9); }
        for(let i = 0; i < 10; i++) doll(["sp_camel", "sp_kidC", "sp_camel", "sp_kidC", "sp_birdY", "sp_camel", "sp_kidC", "sp_camel", "sp_kidA", "sp_kidC"][i], z.x0 + 6 + i * 8.2, (i % 2 ? 1 : -1) * R_(4.8, 7.4), ["bob", "wave", "dance"][i % 3], i % 2 ? 1.1 : 1.0);
    }
    // --- にじの うみ ---
    { const z = zone("sea"); for(let k = 0; k < 4; k++) box(S, SX + (z.x0 + z.x1) / 2, -.45, SZ + (k - 1.5) * 28, z.x1 - z.x0 + .4, .38, 28.4, "#2a7ac8");
        for(let k = 0; k < 4; k++) box(WT, SX + (z.x0 + z.x1) / 2, .2, SZ + (k - 1.5) * 28, z.x1 - z.x0 + .4, .1, 28.4, "#6ac8f0");
        for(const sd of [-1, 1]) for(let x = z.x0 + 6; x < z.x1; x += 14){ const p = P_(x + (sd > 0 ? 6 : 0), sd * R_(9, 15)); sph(S, p.x, -.5, p.z, R_(2, 3.2), pick(["#f0d898", "#e8c880"]), .5, 8); const cn = (rnd() * 4) | 0; for(let k = 0; k < 5; k++) cyl(S, p.x + (k - 2) * .5, .5, p.z + ((k * 7) % 3 - 1) * .5, 0, .25 + (k % 2) * .1, 1 + k * .3, ["#ff7ab8", "#ff9a3a", "#c88aff", "#ff5a6a"][(cn + k) % 4], 5); }
        for(const [x, lat] of [[z.x0 + 18, 13], [z.x0 + 60, -14]]){ const p = P_(x, lat); sph(S, p.x, -.4, p.z, 5.4, "#f0d898", .35, 10); cyl(S, p.x, .4, p.z, .26, .36, 5, "#8a5a2a", 6); for(let q = 0; q < 6; q++) box(S, p.x, 5.1, p.z, 3.0, .12, .5, "#3aa84a", q * 1.05, .5); }
        { const p = P_(z.x0 + 40, 12); cyl(S, p.x, 0, p.z, 1.0, 1.5, 9, "#ffffff", 10); for(let k = 0; k < 3; k++) cyl(S, p.x, 1.5 + k * 3, p.z, 1.02 - k * .08, 1.06, 1.2, "#ff4a5a", 10); cyl(S, p.x, 9, p.z, 1.5, 1.2, .5, "#3a3a4a", 10); sph(GL, p.x, 9.9, p.z, 1.0, "#fff2a0", 1, 8); cyl(S, p.x, 10.4, p.z, 0, 1.4, 1.2, "#c84a3a", 10); }
        for(const [x, lat, c] of [[z.x0 + 10, -9, "#ff6a8a"], [z.x0 + 36, -8, "#4aa8ff"], [z.x0 + 66, 9, "#ffd24a"], [z.x0 + 78, -11, "#8a6aff"]]){ const p = P_(x, lat); box(S, p.x, .15, p.z, 3.4, .5, 1.4, "#fff2d8"); cyl(S, p.x, .6, p.z, .08, .1, 4.4, "#8a5a2a", 5); box(S, p.x + .9, 1.2, p.z, 1.6, 3, .08, c, 0, 0, -.1); box(S, p.x - .8, 1.2, p.z, 1.4, 2.4, .08, "#ffffff", 0, 0, .1); }
        arch(z.x0 + 24, 8.4, .8, ["#ff4a5a", "#ff9a3a", "#ffd24a", "#5ad06a", "#4aa8ff", "#8a6aff"]);
        for(let i = 0; i < 4; i++){ const p = P_(z.x0 + 8 + i * 20, 0); for(let k = 0; k < 6; k++) sph(S, p.x + R_(-6, 6), .3, p.z + (i % 2 ? 1 : -1) * R_(5, 13), R_(.5, 1.1), "#ffffff", .22, 6); }
        for(let i = 0; i < 9; i++) doll(["sp_dolph", "sp_kidD", "sp_crab", "sp_fishO", "sp_dolph", "sp_kidD", "sp_fishB", "sp_crab", "sp_fishP"][i], z.x0 + 6 + i * 9, (i % 2 ? 1 : -1) * R_(5, 8.4), i === 0 || i === 4 ? "jump" : ["bob", "wave", "dance"][i % 3], i % 4 === 0 ? 1.5 : 1.0, {y: i % 4 === 0 ? .1 : (i % 3 === 0 ? .3 : 0)});
    }
    // --- ピョンの おか ---
    { const z = zone("story"); floor(z.x0, z.x1, "#9be07a", true);
        hill(z.x0 + 20, 16, 11, "#8ad468", .7); hill(z.x0 + 44, -20, 13, "#7ac85a"); hill(z.x0 + 8, -18, 9, "#92dc70");
        { const p = P_(z.x0 + 20, 11.2); cyl(S, p.x, 0, p.z, 1.2, 1.6, .2, "#4a3020", 12); cyl(S, p.x, .2, p.z, 1.0, 1.0, .1, "#120a06", 12); box(S, p.x, 0, p.z + 1.7, 2.6, .5, 1.0, "#a87038"); }   // ピョンの あな
        for(let x = z.x0 + 4; x < z.x1 - 2; x += 6){ const sd = rnd() < .5 ? -1 : 1; tree(x + R_(0, 2), sd * R_(8, 16), R_(3.5, 6), pick(["#4cc05a", "#6ad068", "#3aa84a"]), "#9be07a"); }
        for(let x = z.x0 + 4; x < z.x1; x += 3) flowers(x, (rnd() < .5 ? -1 : 1) * R_(3.4, 8), 4, ["#ff7aa8", "#ffd24a", "#ffffff"]);
        // かくれている キツネの ぶっしゅ
        { const p = P_(z.x0 + 34, -9); for(let k = 0; k < 4; k++) sph(S, p.x + (k - 1.5) * .9, 0, p.z + ((k * 5) % 3 - 1) * .5, 1.1, "#3a9a4a", .9, 7); }
        { const p = P_(z.x0 + 46, 7.6); cyl(S, p.x, 0, p.z, .08, .1, 2.6, "#8a5a2a", 5); box(S, p.x, 1.9, p.z, 1.5, .6, .08, "#ffe0a0"); box(S, p.x, 1.2, p.z, 1.1, .5, .08, "#ffe0a0"); }
        for(let i = 0; i < 4; i++) doll(["sp_bun", "sp_bunP", "sp_birdB", "sp_kidA"][i], z.x0 + 10 + i * 12, (i % 2 ? 1 : -1) * R_(5.2, 7), ["wave", "hop"][i % 2], 1.1);
    }
    // --- のぼり①②③（ふもとの かんばんと けしき）---
    for(const n of [1, 2, 3]){ const f = LF[n];
        floor(f.xl0, f.xp1, n === 3 ? "#cfe8ff" : "#9be07a", n !== 3);
        for(let x = f.xl0 + 2; x < f.xp1 - 2; x += 7){ const sd = rnd() < .5 ? -1 : 1; if(x > f.xl0 + 3 && x < f.xd1) { const hh = n === 3 ? R_(5, 9) : R_(3.5, 5.5); n === 3 ? pine(x, sd * R_(9, 15), hh, "#3a9a68", true) : tree(x, sd * R_(9, 15), hh, "#4cc05a", "#9be07a"); } }
        // 池（おちた ところ）：ひろい プール
        { const px = (f.xd1 + f.xp1) / 2 - 2; const p = P_(px, 0); box(WT, p.x, BASE - .15, p.z, f.Lo * .9, .1, 15, "#8ae0ff"); box(S, p.x, -.3, p.z, f.Lo * .92, BASE + .05, 16, "#6a4220"); for(let k = 0; k < 12; k++) sph(GL, p.x + R_(-f.Lo * .4, f.Lo * .4), BASE + .1, p.z + R_(-6, 6), R_(.3, .7), "#ffffff", .3, 6); }
        // たきの かんばん
        for(const sd of [-1, 1]) for(let q = 0; q < 3; q++) { const x = f.xd0 + 2 + q * (f.Ld / 3.4); cy_(S, x, sd * 4.0, 0, .12, .16, hAt(x) + 1.4, "#7a5030", 6); sp_(GL, x, sd * 4.0, hAt(x) + 1.6, .22, q % 2 ? "#ff8ac0" : "#8ae8ff", 1, 5); }
    }
    // --- もりの おいかけっこ ---
    { const z = zone("chase"); floor(z.x0, z.x1, "#6cc060", true);
        for(let x = z.x0 + 1; x < z.x1 - 1; x += 2.8){ const sd = x % 5.6 < 2.8 ? -1 : 1; tree(x, sd * R_(5, 9), R_(5, 8.5), pick(["#2f9a48", "#3aa84a", "#58b858", "#2a8a40"]), "#4cc05a"); if(rnd() < .55) pine(x + 1, -sd * R_(5.4, 12), R_(5, 8), "#2f8a5a", false); }
        for(let x = z.x0 + 4; x < z.x1; x += 5){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(3.4, 6)), cc = pick(["#ff5a5a", "#ffd24a", "#ff8ac0"]); cyl(S, p.x, 0, p.z, .1, .13, .6, "#f4ecd8", 6); sph(S, p.x, .68, p.z, .38, cc, .6, 7); sph(S, p.x - .1, .8, p.z, .06, "#ffffff", 1, 4); }
        for(let x = z.x0 + 8; x < z.x1; x += 11){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(4, 6.5)); cyl(S, p.x, .2, p.z, .3, .3, 2.2, "#8a5a2a", 8, 0); box(S, p.x, .2, p.z, 2.2, .5, .5, "#8a5a2a", 0, 0, 0); }
        for(let k = 0; k < 14; k++){ const p = P_(z.x0 + 3 + k * 5.4, R_(-8, 8)); sph(GL, p.x, R_(1.2, 3.6), p.z, .12, "#ffe27a", 1, 4); }
        for(let i = 0; i < 6; i++) doll(["sp_birdB", "sp_bunB", "sp_birdY", "sp_bun", "sp_kidA", "sp_bunP"][i], z.x0 + 8 + i * 12, (i % 2 ? 1 : -1) * R_(5.6, 8), ["bob", "wave", "hop"][i % 3], 1.1);
    }
    // --- ドスンの ほらあな ---
    { const z = zone("cave"), x0 = z.x0, x1 = z.x1, mid = (x0 + x1) / 2;
        for(let k = 0; k < 4; k++){ box(S, SX + (x0 + x1) / 2, -.3, SZ + (k - 1.5) * 28, x1 - x0 + .4, .38, 28.4, "#3a3050"); box(S, SX + (x0 + x1) / 2, 9.4, SZ + (k - 1.5) * 28, x1 - x0 + 2, 1.4, 28.4, "#2a2240"); }
        const i2c = (x) => ["#4a3a64", "#3a2e54", "#54446e"][(Math.floor(x) % 3 + 3) % 3];
        for(const sd of [-1, 1]) for(let x = x0; x < x1; x += 4){ const p = P_(x, sd * 14); box(S, p.x, 0, p.z, 4.4, R_(7, 10), 2.6, i2c(x), 0); }
        // いりぐちの いわの アーチ
        { const p = P_(x0 + 2, 0); for(const sd of [-1, 1]){ box(S, p.x, 0, p.z + sd * 8.2, 4, 11, 4.6, "#5a4a74"); box(S, p.x, 0, p.z + sd * 6.2, 3.2, 8.6, 3, "#4a3a64"); } box(S, p.x, 8.4, p.z, 4.4, 3, 20, "#5a4a74"); box(S, p.x - .4, 11, p.z, 3, 1.4, 14, "#4a3a64"); }
        for(let x = x0 + 4; x < x1 - 1; x += 2.6){ const p = P_(x, R_(-9, 9)); cyl(S, p.x, 9.4 - R_(1.4, 3.4), p.z, .5, 0, R_(1.4, 3.4), "#6a5a88", 6); }
        for(let x = x0 + 3; x < x1; x += 3.4){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(3.4, 9)), cc = pick(["#7affd8", "#ff8ad8", "#8ac8ff", "#c8ff8a"]), hh = R_(.8, 2.4); cyl(GL, p.x, 0, p.z, 0, .38, hh, cc, 5); sph(GL, p.x, hh * .5, p.z, .8, cc, 1, 6); }
        for(let x = x0 + 6; x < x1; x += 7){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(4, 8)); cyl(S, p.x, 0, p.z, .08, .1, .6, "#b8b8d8", 5); sph(GL, p.x, .7, p.z, .5, "#7aa8ff", .6, 7); }
        // ドスンの ベッド（わら）
        { const p = P_(mid + 4, 8); sph(S, p.x, 0, p.z, 4.2, "#d8b868", .3, 9); sph(S, p.x - 2.2, 0, p.z + 1, 2.4, "#c8a858", .4, 8); }
        for(let i = 0; i < 4; i++) doll(["sp_kidB", "sp_bunB", "sp_birdB", "sp_kidA"][i], x0 + 12 + i * 11, (i % 2 ? 1 : -1) * R_(5, 7), ["bob", "wave"][i % 2], 1.0);
    }
    // --- いばらの はたけ ---
    { const z = zone("thorn"); floor(z.x0, z.x1, "#8ac860", true);
        for(const sd of [-1, 1]) for(let x = z.x0 + 1; x < z.x1; x += 2.2){ const p = P_(x, sd * R_(5, 7)); sph(S, p.x, 0, p.z, R_(1.0, 1.7), "#2a7a3a", .9, 7); for(let k = 0; k < 5; k++){ const a = k / 5 * TAU; cyl(S, p.x + Math.cos(a) * .7, .5 + (k % 2) * .5, p.z + Math.sin(a) * .7, 0, .1, .5, "#b8a070", 4); } if(rnd() < .4) sph(S, p.x + .4, 1.5, p.z, .16, "#ff4a6a", 1, 5); }
        for(let x = z.x0 + 3; x < z.x1 - 2; x += 5){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(8.4, 14)); const sc = R_(1.6, 3); cyl(S, p.x, 0, p.z, .6 * sc, 0, 2 * sc, "#ff8a2a", 8); for(let k = 0; k < 3; k++) cyl(S, p.x + (k - 1) * .4 * sc, 2 * sc - .1, p.z, 0, .16 * sc, 1 * sc, "#3aa84a", 5); }
        for(let x = z.x0 + 4; x < z.x1; x += 6){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(8, 12)); sph(S, p.x, 0, p.z, R_(.8, 1.2), "#ff9a2a", .75, 8); cyl(S, p.x, .8, p.z, .06, .08, .3, "#3a7a2a", 5); }
        { const p = P_(z.x0 + 24, -12); cyl(S, p.x, 0, p.z, .1, .12, 3.6, "#8a5a2a", 5); box(S, p.x, 3.0, p.z, 3, .14, .14, "#8a5a2a"); box(S, p.x, 1.6, p.z, 1, 1.4, .3, "#e8c860"); sph(S, p.x, 3.4, p.z, .5, "#f0d098", 1, 7); cyl(S, p.x, 3.7, p.z, .2, .5, .5, "#6a4a30", 8); cyl(S, p.x, 3.65, p.z, .7, .7, .06, "#6a4a30", 8); }
        house(z.x0 + 36, 11, 5, 3.2, "#fff0d0", "#d85a3a");
        for(let i = 0; i < 4; i++) doll(["sp_bun", "sp_bunP", "sp_birdY", "sp_kidA"][i], z.x0 + 10 + i * 11, (i % 2 ? 1 : -1) * R_(8, 10), ["wave", "hop"][i % 2], 1.1);
    }
    // --- おまつりの むら ---
    { const z = zone("fin"); floor(z.x0 - 2, z.x1, "#c8c0a8", false);
        for(const sd of [-1, 1]) for(let x = z.x0 + 2; x < z.x1 - 2; x += 8){ house(x + (sd > 0 ? 3 : 0), sd * R_(11, 15), R_(4, 5.6), R_(2.6, 3.8), pick(["#fff2d8", "#ffe8e8", "#e8f4ff", "#f0ffe8"]), pick(["#ff6a5a", "#5a8ae8", "#c85aa8", "#3aa86a", "#ffa03a"])); }
        for(let x = z.x0 + 2; x < z.x1; x += 2.6){ const sd = (Math.round(x / 2.6) % 2) ? 1 : -1; lantern(x, sd * 8.6, 5.4 + Math.sin(x) * .4, pick(["#ff9ac0", "#ffe27a", "#8ae8ff", "#a8ff9a", "#ffb060"])); }
        for(let x = z.x0 + 2; x < z.x1 - 2; x += 5){ for(const sd of [-1, 1]){ cy_(S, x, sd * 8.6, 0, .1, .13, 5.2, "#8a5a2a", 6); bx(S, x + 1.3, sd * 8.6, 4.2, 2.6, .9, .06, pick(["#ff5a7a", "#ffd24a", "#5ac8ff", "#9a7aff"])); } }
        // おおきな ステージ（おなじ ゾーンの にんぎょうが ならぶ）
        { const x = z.x0 + 12; bx(S, x, 11.5, 0, 12, .8, 8, "#c98a48"); bx(S, x, 11.5, .8, 12.4, .3, 8.4, "#ffd24a"); }
        // ひろばの ふんすい
        { const p = P_(z.x1 - 16, 0); cyl(S, p.x, 0, p.z, 3.2, 3.4, .7, "#d8dce8", 14); box(WT, p.x, .66, p.z, 5.4, .06, 5.4, "#8ae0ff"); cyl(S, p.x, .7, p.z, .5, .7, 1.8, "#d8dce8", 8); sph(GL, p.x, 2.7, p.z, .6, "#c8f4ff", 1, 7); }
        // しゃしんの アーチ
        { const x = z.x0 + 30; for(const sd of [-1, 1]){ cy_(S, x, sd * 6.5, 0, .5, .6, 6.5, "#a87038", 8); sp_(GL, x, sd * 6.5, 6.9, .55, "#8ad8ff", 1, 6); } bx(S, x, 0, 6.2, 1.0, 1.0, 14.6, "#8a5a2a"); for(let i = 0; i < 14; i++) sp_(GL, x, -6.3 + i * .97, 6.1, .2, i % 2 ? "#ffe27a" : "#ff8ac0", 1, 5); }
        for(let i = 0; i < 14; i++) doll(["sp_bun", "sp_peng", "sp_camel", "sp_dolph", "sp_kidA", "sp_pbear", "sp_kidC", "sp_snow", "sp_kidD", "sp_bunP", "sp_birdB", "sp_kidB", "sp_crab", "sp_bunB"][i], z.x0 + 4 + i * 5.6, (i % 2 ? 1 : -1) * R_(4.4, 7.4), ["dance", "wave", "hop"][i % 3], 1.15);
    }
    // --- でぐち（ステーション）---
    { const z = zone("exit"); floor(z.x0 - 2, z.x1 + 18, "#cfd4e0", false);
        // ホーム（ボートが とまる ばしょ：x1-4 の ちょうど よこ）
        for(const sd of [-1, 1]){ bx(S, z.x0 + 32, sd * 4.3, 0, 24, .3, 3.6, "#d8dce8"); bx(S, z.x0 + 32, sd * 4.3, 3.0, 24, .24, 4.4, "#ff8a3a"); for(const dx of [-10, -3.5, 3.5, 10]) cy_(S, z.x0 + 32 + dx, sd * 5.9, 0, .2, .24, 3.0, "#8a5a2a", 6); }
        // EXIT（ボートが くぐる アーチ）
        { const p = P_(z.x0 + 14, 0); for(const sd of [-1, 1]) cy_(S, z.x0 + 14, sd * 6.4, 0, .6, .7, 7, "#a87038", 8); bx(S, z.x0 + 14, 0, 7.2, 1.0, 1.0, 14.6, "#8a5a2a"); bx(S, z.x0 + 14, 0, 8.7, .5, 3, 11, "#ffffff"); [["E", -3.9], ["X", -1.4], ["I", .9], ["T", 3.2]].forEach(([ch, lat]) => letter(ch, z.x0 + 13.6, lat, 7.7, 1.4, "#ff4a5a")); void p; }
        // ステーションの おくの かべ（フラッグ いっぱい）
        { const xw = XE + 9; bx(S, xw, 0, 0, 2.4, 9, 34, "#ffe0b0"); bx(S, xw - .1, 0, 9, 2.8, .9, 35, "#ff8a3a"); bx(S, xw - 1.3, 0, 3.2, .2, 3.2, 8, "#8ae0ff"); for(let i = 0; i < 17; i++) sp_(GL, xw - 1.4, -16 + i * 2, 6.2 + (i % 3) * .5, .45, ["#ff5a7a", "#ffd24a", "#5ac8ff", "#9a7aff", "#6aff9a"][i % 5], 1, 6); }
        for(let i = 0; i < 7; i++) doll(["sp_bun", "sp_kidA", "sp_bunP", "sp_kidB", "sp_peng", "sp_birdB", "sp_pbear"][i], z.x0 + 22 + i * 3.4, (i % 2 ? 1 : -1) * 5.2, "wave", 1.15);
    }
    // くも（のぼり③の まわり）：ふわふわ
    { const f = LF[3]; for(let i = 0; i < 20; i++){ const p = P_(f.xl0 + R_(-10, f.xp1 - f.xl0), R_(-30, 30)); const h0 = R_(14, 34); for(let k = 0; k < 4; k++) sph(CL, p.x + k * 2.2, h0 + (k % 2) * .8, p.z, R_(2.2, 3.6), "#ffffff", .55, 7); } }
    DEC.stageDone = true;
    return {DOLLS, DEC};
}
