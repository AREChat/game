// ===== バードスプラッシュ（ことりの ボートで めぐる エスエヌエスの せかい）の 絵：コース・ゾーン・なかま =====
//  すいろは +x に すすむ 1本道。ゾーン（のりば／もん／とうこうの もり／チャレンジの ゆきやま／フォロワーの オアシス／いいねの うみ／アカリの おうち／よるの まち／しょうこの ほらあな／ぜんこう しゅうかい／おまつり／でぐち）を
//  じゅんばんに ぬけて、3つの「のぼり→おちる」で ざっぱーん！ ぜんぶ この ゲームの オリジナル。ARE chat の ような チャットの せかい。むしは ひとつも でてきません。
import {makePath} from "./df-path.js";
import {TAU, clamp, lerp, ease, rng} from "./df-xlib.js";
export const SX = 0, SZ = -2600;           // ステージの げんてん（STAGES.splash.at と おなじ）
export const BASE = .55, GRAV = 9.8;       // すいろの みずの たかさ／じゅうりょく（おちる はやさは ここから きまる）
// ---------- ならび（ゾーン）----------
//  ["ゾーン名", ながさ]  ／  ["lift", ばんごう, {up: のぼる たかさ, Ll: のぼりの ながさ, Lp: てっぺんの ながさ, Ld: おちる ながさ, Lo: プールの ながさ}]
const ZK = 1.5;   // ふつうの ゾーン（ライドの 「ふつうの じそく 15km/h」に あわせて ながく する ばいりつ）
const SEQ0 = [["sta", 30], ["gate", 38], ["meadow", 62], ["lift", 4, {up: 0, Ll: 90, Lp: 6.6, Ld: .4, Lo: 0}], ["snow", 48], ["desert", 42], ["lift", 5, {up: 0, Ll: 90, Lp: 6.6, Ld: .4, Lo: 0}], ["sea", 48], ["story", 44],
    ["lift", 1, {up: 9.8, Ll: 20, Lp: 6, Ld: 16, Lo: 22}], ["chase", 64], ["lift", 6, {up: 0, Ll: 96, Lp: 6.6, Ld: .4, Lo: 0}], ["cave", 76],
    ["lift", 2, {up: 9.8, Ll: 28, Lp: 6, Ld: 16, Lo: 22}], ["thorn", 100], ["lift", 7, {up: 0, Ll: 90, Lp: 6.6, Ld: .4, Lo: 0}],
    ["lift", 3, {up: 22, Ll: 46, Lp: 8, Ld: 36, Lo: 30}], ["fin", 88], ["exit", 30]];
const ZKZ = {gate: 1.1, meadow: 1.15, snow: 1.2, thorn: 1.75};   // ゾーンごとの ばいりつ（声の ながさに あわせる：おはなしの ながい ところは ながく、けしきだけの ところは みじかく）
const SEQ = SEQ0.map((e) => (e[0] === "lift" || e[0] === "fin" || e[0] === "exit") ? e : [e[0], Math.round(e[1] * (ZKZ[e[0]] || ZK))]);   // 「のぼり」と おまつり・でぐちは そのまま
export const HILLS = [4, 5, 6, 7];   // むかしの「フェイント」の ばしょ（いまは ぜんぶ たいらな みち。のぼらない。2026-12-10）
export const DROPS = [1, 2, 3];      // 「おちる のぼり」
export const ALLF = [1, 2, 3, 4, 5, 6, 7];
export const XS = -16;
export const SEC = [], LF = {};
{ let x = XS, cur = 0;   // cur ＝ いまの みちの たかさ（フェイントの のぼりは「のぼったら たいらな まま」。くだらない。2026-12-09）
    for(const e of SEQ){
        if(e[0] === "lift"){ const n = e[1], hill = n > 3, o0 = cur, o = hill ? e[2] : Object.assign({}, e[2], {up: e[2].up - o0}), xl0 = x, xl1 = x + o.Ll, xd0 = xl1 + o.Lp, xd1 = xd0 + o.Ld, xp1 = xd1 + o.Lo;
            cur = hill ? o0 + o.up : 0;
            LF[n] = {n, up: o.up, xl0, xl1, xd0, xd1, xp1, xt: xd0 - 1.2, hill, o0, ...o};
            SEC.push({k: "lift" + n, x0: xl0, x1: xp1}); x = xp1;
        } else { SEC.push({k: e[0], x0: x, x1: x + e[1]}); x += e[1]; }
    }
}
export const XE = SEC[SEC.length - 1].x1;
export const sec = (k) => SEC.find((s) => s.k === k);
export const NAMES = {sta: "バードスプラッシュの のりば", gate: "ふきだしの もん", meadow: "とうこうの もり", snow: "チャレンジの ゆきやま", desert: "フォロワーの オアシス", sea: "いいねの うみ", story: "アカリの おうち", lift1: "のぼり ①（ばくはつ！）", chase: "よるの まち", cave: "しょうこの ほらあな", lift2: "のぼり ②（しんじつへ）", thorn: "ぜんこう しゅうかい", lift3: "のぼり ③（いちばん たかい！）", fin: "なかよしの おまつり", exit: "でぐち", lift4: "いいねの トンネル", lift5: "スタンプの ひろば", lift6: "ほしぞらの ライブかい", lift7: "ひかりの フォト ギャラリー"};
export function secAt(x){ for(const s of SEC) if(x < s.x1) return s; return SEC[SEC.length - 1]; }
// ふつうの ゾーンの なかで「どの ゾーンの なかま」か（空・霧の いろの もと）
export const LOOK = {sta: "day", gate: "day", meadow: "day", snow: "snow", desert: "desert", sea: "sea", story: "day", lift1: "day", chase: "night", cave: "cave", lift2: "day", thorn: "hall", lift3: "sky", fin: "dusk", exit: "dusk", lift4: "heart", lift5: "mint", lift6: "live", lift7: "gallery"};
export function lookAt(x){ const s = secAt(x), L = LOF(s, x); return L; }
function LOF(s, x){   // ほらあなの でいりぐちで すこし はやめに かわる
    if(s.k === "lift2" && x < s.x0 + 14) return "cave";
    return LOOK[s.k];
}
// ---------- みちの かたち ----------
const smooth = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const ORD = () => ALLF.slice().sort((a, b) => LF[a].xl0 - LF[b].xl0);
let _ORD = null;
export function hAt(x){
    const O = _ORD || (_ORD = ORD()); let lvl = 0;
    for(const n of O){ const f = LF[n]; if(x < f.xl0) break;
        if(x < f.xl1) return BASE + f.o0 + f.up * smooth((x - f.xl0) / f.Ll);
        if(x < f.xd0) return BASE + f.o0 + f.up;
        if(f.hill){ lvl = f.o0 + f.up; continue; }        // フェイント：のぼったら そのまま たいら（くだらない）
        if(x < f.xd1) return BASE + (f.o0 + f.up) * (1 - smooth((x - f.xd0) / f.Ld));
        lvl = 0; }
    return BASE + lvl;
}
const STRAIGHT = () => { const a = [[XS, XS + 34]]; for(const n of ALLF){ const f = LF[n]; a.push([f.xl0 - 8, f.xp1 + 6]); } const e = sec("exit"), p = sec("fin"); a.push([e.x0 - 4, XE + 6], [p.x0 + 30, p.x0 + 62]); return a; };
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
    // ===== バードスプラッシュの なかま・ボート・こどうぐ =====
    bird(M("sp_birdR"), "#ff6a7a", "#d83a52"); bird(M("sp_birdW"), "#ffffff", "#bfe0ff"); bird(M("sp_birdP"), "#c88aff", "#8a5ae0");
    // ピヨ（ガイドの ひよこ）：あおい まんまる ひよこ
    { const P = M("sp_piyo"), c = "#6ac8ff", w = "#fffbe8"; sph(P, 0, .5, 0, .52, c, 1, 10); sph(P, 0, .44, .24, .36, w, .95, 8); sph(P, 0, 1.12, .06, .44, c, 1, 10);
        eyes(P, 1.18, .38, .16, .065); cheeks(P, 1.06, .38, .26, .07); cyl(P, 0, 1.06, .5, 0, .1, .28, "#ffa030", 5);
        for(let k = -1; k <= 1; k++) cyl(P, k * .1, 1.58, .04, 0, .06, .32, c, 4);
        box(P, -.5, .5, 0, .1, .36, .34, c, 0, 0, .5); box(P, .5, .5, 0, .1, .36, .34, c, 0, 0, -.5); box(P, -.16, 0, .1, .18, .1, .3, "#ffa030"); box(P, .16, 0, .1, .18, .1, .3, "#ffa030");
        box(P, 0, .74, .4, .3, .1, .08, "#ff4a7a"); box(P, -.12, .7, .42, .12, .14, .06, "#ff4a7a", 0, 0, .4); box(P, .12, .7, .42, .12, .14, .06, "#ff4a7a", 0, 0, -.4); }
    // ことりの ボート（ながさ 4.2・まえが +z）
    { const P = M("sp_log"), b = "#4a9aff", b2 = "#2f7be0", wh = "#ffffff", yl = "#ffd84a";
        box(P, 0, .08, 0, 1.96, .28, 4.16, "#e8f0ff"); box(P, -.95, .12, 0, .22, .62, 4.2, b); box(P, .95, .12, 0, .22, .62, 4.2, b); box(P, 0, .12, -2.05, 2.0, .62, .24, b2);
        box(P, 0, .12, 1.7, 2.0, .5, .3, b2); box(P, -.7, .38, 2.0, .5, .4, .5, b); box(P, .7, .38, 2.0, .5, .4, .5, b);
        sph(P, 0, .74, 2.28, .62, b, 1, 10); sph(P, 0, .5, 2.3, .46, wh, .9, 8); eyes(P, .94, 2.7, .26, .08); cyl(P, 0, .82, 2.86, 0, .13, .34, "#ffa030", 5); cheeks(P, .76, 2.68, .38, .08);
        for(let k = -1; k <= 1; k++) cyl(P, k * .16, 1.3, 2.18, 0, .08, .42, b2, 4);
        box(P, -1.4, .42, .5, 1.4, .07, 1.7, b2, 0, 0, .25); box(P, 1.4, .42, .5, 1.4, .07, 1.7, b2, 0, 0, -.25); box(P, -1.5, .5, .5, 1.1, .06, 1.2, wh, 0, 0, .25); box(P, 1.5, .5, .5, 1.1, .06, 1.2, wh, 0, 0, -.25);
        for(let k = -2; k <= 2; k++){ box(P, k * .3, .5 + Math.abs(k) * -.04, -2.3, .16, .12, .9, k % 2 ? yl : b2, 0, -.5 + Math.abs(k) * .04, k * .12); }
        box(P, 0, .5, .6, 1.76, .1, .1, "#cfcfe0"); box(P, 0, .5, -.8, 1.76, .1, .1, "#cfcfe0"); for(const s of [-1, 1]) box(P, s * .6, .25, .05, .5, .22, .7, yl); }
    // ヒロの なかま：アカリ・マユミ・こうちょうせんせい
    kid(M("sp_mana"), {legs: "#fff0f4", shoe: "#ff8aa8", top: "#ff7ac0", hair: "#6a3a22", hat: (P) => { box(P, 0, 1.0, -.28, .56, .62, .14, "#6a3a22"); sph(P, .24, 1.56, -.02, .13, "#ff3a8a", 1, 5); sph(P, .4, 1.5, -.02, .1, "#ff3a8a", 1, 5); }});
    kid(M("sp_mei"), {legs: "#3a2a5a", shoe: "#ffffff", top: "#a070ff", hair: "#2a1a3a", hat: (P) => { sph(P, -.36, 1.12, -.04, .15, "#2a1a3a", 1.2, 6); sph(P, .36, 1.12, -.04, .15, "#2a1a3a", 1.2, 6); sph(P, -.36, 1.3, -.04, .08, "#ffd24a", 1, 5); sph(P, .36, 1.3, -.04, .08, "#ffd24a", 1, 5); }});
    kid(M("sp_pri"), {legs: "#2a2a3a", shoe: "#1a1a22", top: "#4a4a5a", hair: "#e8e8e8", hat: (P) => { box(P, 0, 1.24, .29, .52, .05, .03, "#222233"); sph(P, -.12, 1.24, .3, .08, "#bfe8ff", 1, 5); sph(P, .12, 1.24, .3, .08, "#bfe8ff", 1, 5); box(P, 0, .84, .16, .1, .4, .04, "#d83a3a"); sph(P, 0, 1.46, 0, .3, "#ffd5b0", .6, 8); }});
    // ハート・ふきだし・スマホ・ぐんぐん のびる とう・ルーペ
    for(const [n, c] of [["sp_heart", "#ff4a7a"], ["sp_heartP", "#ff9ac8"], ["sp_heartG", "#ffcf3a"], ["sp_heartB", "#6ac8ff"]]){ const P = M(n); sph(P, -.22, .62, 0, .3, c, 1, 8); sph(P, .22, .62, 0, .3, c, 1, 8); box(P, 0, .36, 0, .5, .5, .3, c, 0, 0, .7854); }
    for(const [n, c] of [["sp_bubble", "#ffffff"], ["sp_bubbleR", "#ff5a5a"], ["sp_bubbleB", "#8ad0ff"]]){ const P = M(n), fg = n === "sp_bubbleR" ? "#ffffff" : "#3a8ae8"; box(P, 0, .5, 0, 1.8, .9, .16, c); sph(P, -.9, .5, 0, .45, c, 1, 8); sph(P, .9, .5, 0, .45, c, 1, 8); box(P, -.5, .0, 0, .3, .4, .14, c, 0, 0, .5);
        if(n === "sp_bubbleR"){ box(P, 0, .55, .1, .14, .5, .05, fg); sph(P, 0, .26, .1, .08, fg, 1, 5); } else for(let k = -1; k <= 1; k++) sph(P, k * .42, .5, .1, .1, fg, 1, 5); }
    { const P = M("sp_phone"); box(P, 0, 0, 0, 1.5, 2.8, .2, "#2a2a40"); box(P, 0, .15, .11, 1.3, 2.4, .03, "#d8f0ff"); box(P, 0, 2.2, .13, .6, .22, .02, "#ff7ac0"); for(let k = 0; k < 3; k++){ box(P, -.1, 1.55 - k * .6, .13, .9, .4, .02, ["#ffd8e8", "#d8ffe8", "#fff4c0"][k]); sph(P, -.52, 1.55 - k * .6, .14, .12, ["#ff6a9a", "#5ad08a", "#ffb02e"][k], 1, 5); } sph(P, 0, .05, .13, .08, "#7a7a90", 1, 5); }
    { const P = M("sp_tower"); box(P, 0, 0, 0, 1.3, 1, 1.3, "#ffd24a"); for(let k = 1; k < 8; k++) box(P, 0, k / 8, 0, 1.36, .06, 1.36, k % 2 ? "#ff8aa8" : "#ffffff"); }
    { const P = M("sp_lens"); for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2; sph(P, Math.cos(a) * .7, 1.3 + Math.sin(a) * .7, 0, .09, "#ffd24a", 1, 5); } box(P, 0, 1.3, 0, 1.3, 1.3, .03, "#bfeaff"); box(P, .62, .52, 0, .16, .95, .12, "#8a5a2a", 0, 0, .7854); }
    // ふんすい（ひかる）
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
    const doll = (m, x, lat, an, sc, extra) => { const p = P_(x, lat); DOLLS.push(Object.assign({m, x, lat, wx: p.x, wz: p.z, y: 0, an: an || "bob", sc: sc || 1, ph: rnd() * 6.28, yaw: p.yaw + Math.PI / 2 * (lat > 0 ? 1 : -1)}, extra || {}, /^sp_bird/.test(m) ? {y: 0} : {})); DEC.dolls++; };   // ひよこ・ことり（sp_bird〜）は ぜんぶ、そらに うかべず かならず 地面に たたせる（2026-12-20：あおい ことりが 3m 上に うかんで 見えた）
    const floor = (x0, x1, c, ground, yo) => { const cx = (x0 + x1) / 2, w = x1 - x0 + (ground ? .4 : .02); if(ground){ for(let k = 0; k < 4; k++) pln(G, SX + cx, yo || 0, SZ + (k - 1.5) * 28, w, 28.4, c, w / 7, 4); } else for(let k = 0; k < 4; k++) box(S, SX + cx, -.3, SZ + (k - 1.5) * 28, w, .38, 28.4, c); };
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
    const inPool = (x) => DROPS.some((n) => x >= LF[n].xd1 + 2 && x < LF[n].xp1 - 1);
    const P = path(), N = Math.ceil(P.total / 1.5);
    for(let i = 0; i < N; i++){
        const s0 = i / N * P.total, s1 = (i + 1) / N * P.total, A = P.at(s0), B = P.at(s1), mid = P.at((s0 + s1) / 2), xl = mid[0] - SX;
        const yaw = Math.atan2(B[0] - A[0], B[2] - A[2]), pit = Math.atan2(B[1] - A[1], Math.hypot(B[0] - A[0], B[2] - A[2])), Ln = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) + .08;
        const c = Math.cos(yaw), sn = Math.sin(yaw), look = lookAt(xl), open = look === "sea" || inPool(xl);
        const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, mz = (A[2] + B[2]) / 2;
        // きゅうな さかでも 床の いたの 上の面が みちの 高さに そろうよう、いたは「面の ほうせん」にそって さげる（水平なら もとと おなじ）
        const nrm = (off) => [mx + Math.sin(pit) * Math.sin(yaw) * off, my - Math.cos(pit) * off, mz + Math.sin(pit) * Math.cos(yaw) * off];
        const fW = nrm(.12), fF = nrm(.62);
        WT.push({t: "b", x: fW[0], y: fW[1], z: fW[2], w: open ? 4.2 : 3.5, h: .1, d: Ln, c: look === "snow" ? "#d8f4ff" : look === "cave" ? "#7ad8e8" : "#7ad0ff", ry: yaw, rx: -pit});
        S.push({t: "b", x: fF[0], y: fF[1], z: fF[2], w: 3.9, h: .5, d: Ln, c: "#4a6ab0", ry: yaw, rx: -pit});
        if(!open) for(const sd of [-1, 1]){ S.push({t: "b", x: mx - c * sd * 1.95, y: my - .55, z: mz + sn * sd * 1.95, w: .5, h: 1.15, d: Ln, c: i % 2 ? "#dfe8ff" : "#c8d8ff", ry: yaw, rx: -pit}); S.push({t: "b", x: mx - c * sd * 1.95, y: my + .56, z: mz + sn * sd * 1.95, w: .62, h: .1, d: Ln, c: "#c98a48", ry: yaw, rx: -pit}); }
        else if(i % 4 === 0) for(const sd of [-1, 1]){ const bxp = mx - c * sd * 2.4, bzp = mz + sn * sd * 2.4; cyl(S, bxp, my - .3, bzp, .3, .36, .8, i % 8 ? "#ffffff" : "#ff4a5a", 8); sph(GL, bxp, my + .62, bzp, .16, i % 8 ? "#ffe27a" : "#ff8a6a", 1, 5); }
        if(my > 1.3 && i % 3 === 0){ for(const sd of [-1, 1]) cyl(S, mx - c * sd * 1.9, 0, mz + sn * sd * 1.9, .2, .26, my - .6, "#8aa0d8", 6); if(Math.abs(pit) < .45) S.push({t: "b", x: mx, y: my - .98, z: mz, w: 4.4, h: .26, d: .5, c: "#4a6ab0", ry: yaw});   /* きゅうな さかでは よこぎりの ささえを おかない（目が かすめるため） */ if(my > 5 && i % 6 === 0){ S.push({t: "b", x: mx - c * 1.9, y: my * .5, z: mz + sn * 1.9, w: .12, h: my, d: .12, c: "#8aa0d8", ry: yaw, rz: .5}); S.push({t: "b", x: mx + c * 1.9, y: my * .5, z: mz - sn * 1.9, w: .12, h: my, d: .12, c: "#8aa0d8", ry: yaw, rz: -.5}); } }
    }
    // のぼり（チェーン リフト）：まんなかに くろい チェーン（ぶつぶつ）と 左右の 黄色い ガイド
    for(const n of DROPS){ const f = LF[n]; for(let x = f.xl0 + 1; x < f.xl1; x += 1.7){ const p = P_(x, 0); S.push({t: "b", x: p.x, y: hAt(x) - .08, z: p.z, w: .36, h: .12, d: .5, c: "#2a2a30", ry: yawX(x), rx: -Math.atan2(hAt(x + .3) - hAt(x - .3), .6)}); }
        // てっぺんの はた・やぐら
        for(const sd of [-1, 1]){ const p = P_(f.xd0 - 2, sd * 3.0), h0 = hAt(f.xd0 - 2); cyl(S, p.x, h0, p.z, .08, .1, 3.2, "#f4f4ff", 6); box(S, p.x + .6, h0 + 2.5, p.z, 1.2, .7, .06, sd > 0 ? "#ff5a7a" : "#3a8ae8"); }
        for(let x = f.xl0 + 2; x < f.xl1; x += 8){ const p = P_(x, 0), h0 = hAt(x); for(const sd of [-1, 1]) lantern(x, sd * 2.4, h0 + 1.7, "#ffd27a"); }
    }

    // ===== ゾーンごとの ぶたい（エスエヌエスの せかい）=====
    const zone = (k) => sec(k), len = (z, u) => z.x0 + (z.x1 - z.x0) * u;
    const HC = ["#ff4a7a", "#ffb02e", "#5ac8ff", "#7affb0", "#c88aff", "#ff8a4a"];
    const pframe = (x, lat, y, c) => { bx(S, x, lat, y, .96, .76, .09, "#ffffff"); bx(S, x, lat + (lat > 0 ? -.05 : .05), y, .78, .58, .1, c); };   // しゃしんの わく（みちの ほうを むく）
    const hlamp = (x, lat, y, c, pole) => { const p = P_(x, lat); if(pole) cy_(S, x, lat, 0, .06, .1, Math.max(.4, y - .2), "#8aa0d8", 6);   // pole＝ささえの はしら（ないと あかりだけが ういて 見える。2026-12-11）
        sph(GL, p.x, y, p.z - .13, .2, c, 1, 6); sph(GL, p.x, y, p.z + .13, .2, c, 1, 6); box(GL, p.x, y - .16, p.z, .26, .26, .4, c, 0, 0, 0); };
    const notes = (x, lat, y, c) => { const p = P_(x, lat); sph(GL, p.x, y, p.z, .16, c, 1, 5); box(GL, p.x, y + .4, p.z + .1, .06, .8, .06, c); };
    const bunting = (x0, x1, lat, y) => { for(let x = x0; x < x1; x += 2.4){ const k = Math.round(x / 2.4); bx(S, x, lat, y - Math.sin((x - x0) / 2.4 * 1.4) * .12, 1.0, .6, .05, HC[k % HC.length], 0, 0, .7854); } };
    // --- のりば（ステーション）と もん ---
    { const z = zone("sta"), g = zone("gate");
        floor(z.x0 - 20, g.x1, "#dfe8ff", false);
        for(const sd of [-1, 1]){ bx(S, z.x0 + 15, sd * 4.3, 0, 22, .3, 3.6, "#eef2ff"); bx(S, z.x0 + 15, sd * 4.3, 2.8, 22, .24, 4.2, "#3a8ae8");
            for(const dx of [-9, 0, 9]) cy_(S, z.x0 + 15 + dx, sd * 5.7, 0, .18, .22, 2.8, "#8aa0d8", 6); }
        bx(S, z.x0 + 15, 0, 7.4, 22, 4.8, .4, "#cfe0ff"); bx(S, z.x0 + 15, 0, -7.4, 22, 4.8, .4, "#cfe0ff");
        bunting(z.x0 + 4, z.x0 + 26, 5.9, 2.5); bunting(z.x0 + 4, z.x0 + 26, -5.9, 2.5);
        // のりばの でぐち（やねの すぐ さき）：じめんに ちょこんと たつ。はじめから ボートの まえに 見える（やねの うえ・なかは ボートから 見えない）
        doll("sp_birdB", z.x0 + 28.5, 5.4, "bob", 2.6); doll("sp_birdY", z.x0 + 31.5, -5.4, "bob", 2.6);
        // ふきだしの もん：おおきな ふきだし ＋ 「…」（にゅうりょう ちゅう）
        for(const sd of [-1, 1]){ cy_(S, g.x0 + 8, sd * 6.2, 0, .9, 1.05, 7.0, "#3a8ae8", 10); sp_(GL, g.x0 + 8, sd * 6.2, 7.2, .6, "#ff9ac8", 1, 7); }
        { const p = P_(g.x0 + 8, 0); box(S, p.x, 8.6, p.z, 1.4, 3.0, 15.6, "#ffffff"); sph(S, p.x, 8.6, p.z - 7.8, 1.5, "#ffffff", 1, 10); sph(S, p.x, 8.6, p.z + 7.8, 1.5, "#ffffff", 1, 10);
            box(S, p.x - .6, 6.4, p.z - 3.4, .9, 1.6, 1.6, "#ffffff", 0, 0, .7854); box(GL, p.x - .8, 8.6, p.z - 3.6, .5, 1.3, 1.3, "#e8f4ff");
            for(let i = 0; i < 3; i++) sph(GL, p.x - .8, 8.8, p.z + (i - 1) * 2.6, .55, ["#ff6a9a", "#ffd24a", "#5ac8ff"][i], 1, 8);
            for(let i = 0; i < 12; i++){ const a = i / 12 * TAU; sph(GL, p.x - .8, 10.6 + Math.sin(a) * 1.0, p.z + Math.cos(a) * 7.4, .18, HC[i % HC.length], 1, 5); } }
        bunting(g.x0 + 14, g.x1 - 2, 7.6, 3.2); bunting(g.x0 + 14, g.x1 - 2, -7.6, 3.2);
        for(let i = 0; i < 4; i++) doll(["sp_birdB", "sp_kidA", "sp_birdY", "sp_kidB"][i], len(g, .38) + i * 7, (i % 2 ? 1 : -1) * 5.6, "wave", i % 2 ? 1.1 : 1.8, i % 2 ? {} : {y: 2.2});
        for(let i = 0; i < 6; i++) doll(i % 2 ? "sp_heartP" : "sp_heart", g.x0 + 16 + i * 4.6, (i % 2 ? 1 : -1) * 7.6, "bob", 1.2, {y: 3.8});
    }
    // --- とうこうの もり ---
    { const z = zone("meadow"); floor(z.x0, z.x1, "#9be07a", true);
        hill(len(z, .3), 22, 14, "#8ad468"); hill(len(z, .8), -24, 18, "#7ac85a"); hill(len(z, .55), 30, 12, "#a4e280"); hill(len(z, .12), -26, 12, "#92dc70"); hill(len(z, .95), 26, 12, "#92dc70");
        for(let x = z.x0 + 3; x < z.x1 - 2; x += 5.2){ const sd = rnd() < .5 ? -1 : 1, lat = sd * R_(7.4, 15), h = R_(3.6, 6); tree(x + R_(0, 2), lat, h, pick(["#4cc05a", "#6ad068", "#3aa84a", "#7edc6a"]), "#9be07a");
            if(rnd() < .6) pframe(x, lat + (lat > 0 ? -1.6 : 1.6), R_(2.0, 3.2), pick(["#ff8aa8", "#8ad0ff", "#ffd24a", "#a8f0a0", "#d8a8ff"])); if(rnd() < .5) hlamp(x + 1.2, lat + (lat > 0 ? -1.4 : 1.4), R_(3.4, 4.6), pick(HC), true); }
        for(let x = z.x0 + 3; x < z.x1; x += 3.4) flowers(x, (rnd() < .5 ? -1 : 1) * R_(3.4, 9), 5, ["#ff7aa8", "#ffd24a", "#ffffff", "#c88aff", "#ff9a5a"]);
        // しゅみの コーナー：おえかき・サッカー・おりょうり・おんがく
        { const x = len(z, .12); bx(S, x, 6.4, 0, .1, 2.2, .1, "#8a5a2a", 0, 0, .25); bx(S, x, 7.2, 0, .1, 2.2, .1, "#8a5a2a", 0, 0, -.25); bx(S, x, 6.8, 1.4, 1.5, 1.1, .1, "#ffffff"); bx(S, x, 6.8, 1.4, 1.2, .8, .12, "#ffb0c8"); sp_(S, x, 6.6, 1.5, .2, "#5ac8ff", 1, 5); sp_(S, x + .3, 7.0, 1.3, .2, "#ffd24a", 1, 5); doll("sp_kidA", x + 3, 6.4, "wave", 1.1); }
        { const x = len(z, .3); sp_(S, x, -6.4, .3, .32, "#ffffff", 1, 8); sp_(S, x + .2, -6.2, .45, .1, "#2a2a3a", 1, 4); for(const dz of [-2.4, 2.4]) cy_(S, x + 3, -6.4 + dz, 0, .08, .08, 2.2, "#ffffff", 5); bx(S, x + 3, -6.4, 2.2, .1, .1, 4.8, "#ffffff"); doll("sp_kidB", x - 2.4, -6.8, "hop", 1.1); }
        { const x = len(z, .5); bx(S, x, 6.8, 0, 3.0, .9, 1.4, "#fff2d8"); cy_(S, x, 6.8, .9, .5, .6, .6, "#c85a5a", 8); cy_(S, x + 1.0, 6.8, .9, .3, .36, .5, "#ffb0c8", 8); sp_(S, x + 1.0, 6.8, 1.5, .1, "#ff2a4a", 1, 5); doll("sp_kidD", x - 2.2, 6.4, "dance", 1.1); }
        { const x = len(z, .7); bx(S, x, -7.4, 0, 1.6, .5, 1.6, "#8a5aa8"); doll("sp_kidC", x - 3, -7, "dance", 1.1); doll("sp_birdB", x + 2, -6.6, "bob", 1.6, {y: .5}); for(let i = 0; i < 5; i++) notes(x + 1 + i * 1.6, -7.0 + (i % 2) * .8, 2.4 + (i % 3) * .5, HC[i % HC.length]); }
        doll("sp_phone", len(z, .88), 8.4, "bob", 1.5);
        for(let i = 0; i < 5; i++) doll(["sp_bun", "sp_bunP", "sp_kidA", "sp_bunB", "sp_kidB"][i], z.x0 + 6 + i * ((z.x1 - z.x0 - 12) / 4.5), (i % 2 ? 1 : -1) * R_(4.4, 5.6), ["wave", "hop", "dance"][i % 3], 1.1);
        for(let i = 0; i < 5; i++) doll(["sp_birdB", "sp_birdY", "sp_birdR", "sp_birdW", "sp_birdP"][i], z.x0 + 10 + i * 14, (i % 2 ? 1 : -1) * R_(8, 10), "bob", 1.0, {y: 3.4 + (i % 2)});
    }
    // --- チャレンジの ゆきやま ---
    { const z = zone("snow"); floor(z.x0, z.x1, "#f4f8ff", false);
        for(let k = 0; k < 6; k++) hill(z.x0 + 6 + k * ((z.x1 - z.x0) / 6), (k % 2 ? 1 : -1) * R_(22, 30), R_(10, 15), "#ffffff", .5, S);
        for(let x = z.x0 + 3; x < z.x1 - 2; x += 4.6){ const sd = rnd() < .5 ? -1 : 1; pine(x + R_(0, 2), sd * R_(8, 15), R_(4, 7.5), pick(["#2f8a5a", "#3a9a68", "#2a7a50"]), true); }
        for(let x = z.x0 + 5; x < z.x1; x += 6){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(4.2, 8)); sph(S, p.x, 0, p.z, R_(.8, 1.6), "#ffffff", .5, 7); }
        // スケートリンク（みぎ）・スキーの ジャンプだい（ひだり）・かまくら
        { const x = len(z, .3); bx(S, x, 9.6, 0, 20, .12, 7, "#bff0ff"); bx(S, x, 9.6, .12, 20.4, .1, 7.4, "#8ad8f8"); for(let i = 0; i < 3; i++) doll(["sp_peng", "sp_kidA", "sp_peng"][i], x - 6 + i * 6, 9.6, "slide", 1.1); }
        { const x = len(z, .62); bx(S, x, -8.4, 1.4, 9, .4, 3.6, "#ffffff", 0, 0, .35); bx(S, x + 4, -8.4, 2.2, 1.2, 2.2, 3.8, "#8a5a2a"); for(let i = 0; i < 3; i++) hlamp(x - 3 + i * 3, -6.6, 2.2 + i * .6, HC[i], true); doll("sp_kidB", x - 3, -8.4, "wave", 1.1, {y: 1.8}); }
        { const p = P_(len(z, .86), 10.6); sph(S, p.x, 0, p.z, 3.4, "#eaf6ff", .7, 12); box(S, p.x - 3.2, 0, p.z, 1.4, 1.5, 1.6, "#cfe8ff"); doll("sp_snow", len(z, .86) - 5, 7, "bob", 1.2); }
        for(let i = 0; i < 4; i++){ const x = len(z, .1 + i * .24); bx(S, x, (i % 2 ? 1 : -1) * 6.2, 0, .12, 3.0, .12, "#8a5a2a"); bx(S, x, (i % 2 ? 1 : -1) * 6.2, 2.6, 1.7, .9, .08, "#8ad8ff"); sp_(GL, x, (i % 2 ? 1 : -1) * 6.2, 3.3, .2, "#ffd24a", 1, 5); }
        for(let i = 0; i < 4; i++){ const p = P_(z.x0 + 10 + i * ((z.x1 - z.x0) / 4.4), 0); for(let k = 0; k < 9; k++){ const a = (k / 8 - .5) * 2.4; box(GL, p.x - 4 - k * .7, 22 + Math.sin(k * .8 + i) * 2.4, p.z + a * 14, 1.6, 2.6, .4, ["#6affc8", "#6ac8ff", "#c88aff"][(k + i) % 3], 0, 0, 0); } }
        for(let i = 0; i < 9; i++) doll(["sp_peng", "sp_snow", "sp_pbear", "sp_peng", "sp_kidB", "sp_snow", "sp_peng", "sp_birdW", "sp_kidA"][i], z.x0 + 6 + i * ((z.x1 - z.x0 - 12) / 8.4), (i % 2 ? 1 : -1) * R_(4.6, 6.8), i % 4 === 0 ? "slide" : ["wave", "dance", "bob"][i % 3], 1.1);
    }
    // --- フォロワーの オアシス（カウンターの とうは dyn で ぐんぐん のびる）---
    { const z = zone("desert"); floor(z.x0, z.x1, "#f4d894", false);
        for(let k = 0; k < 7; k++) hill(z.x0 + 5 + k * ((z.x1 - z.x0) / 7), (k % 2 ? 1 : -1) * R_(18, 30), R_(9, 14), "#f0cc7a", .38, S);
        for(let x = z.x0 + 4; x < z.x1 - 2; x += 8){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(7, 12)); cyl(S, p.x, 0, p.z, .22, .3, 4.4, "#8a6a3a", 6); for(let k = 0; k < 6; k++){ box(S, p.x, 4.2, p.z, 3.0, .12, .5, "#3aa84a", k * Math.PI / 3, .5); } }
        { const p = P_(len(z, .5), -11); box(WT, p.x, .04, p.z, 10, .1, 8, "#7ad0ff"); box(S, p.x, -.1, p.z, 11, .2, 9, "#c8a860"); }
        { const p = P_(z.x0 + 80, 0); sph(GL, p.x + 40, 26, p.z, 5, "#ffe8a0", 1, 9); }
        for(let i = 0; i < 8; i++) doll(["sp_camel", "sp_kidC", "sp_camel", "sp_kidA", "sp_birdY", "sp_camel", "sp_kidC", "sp_birdR"][i], z.x0 + 5 + i * ((z.x1 - z.x0 - 10) / 7.4), (i % 2 ? 1 : -1) * R_(5, 7.6), ["bob", "wave", "dance"][i % 3], i % 2 ? 1.1 : 1.15);
        doll("sp_phone", len(z, .22), -7.4, "bob", 1.4); doll("sp_phone", len(z, .78), 7.4, "bob", 1.4);
    }
    // --- いいねの うみ ---
    { const z = zone("sea"); for(let k = 0; k < 4; k++) box(S, SX + (z.x0 + z.x1) / 2, -.45, SZ + (k - 1.5) * 28, z.x1 - z.x0 + .4, .38, 28.4, "#2a7ac8");
        for(let k = 0; k < 4; k++) box(WT, SX + (z.x0 + z.x1) / 2, .2, SZ + (k - 1.5) * 28, z.x1 - z.x0 + .4, .1, 28.4, "#6ac8f0");
        for(const sd of [-1, 1]) for(let x = z.x0 + 6; x < z.x1; x += 14){ const p = P_(x + (sd > 0 ? 6 : 0), sd * R_(9, 15)); sph(S, p.x, -.5, p.z, R_(2, 3.2), pick(["#f0d898", "#e8c880"]), .5, 8); }
        for(const [x, lat] of [[len(z, .25), 13], [len(z, .75), -14]]){ const p = P_(x, lat); sph(S, p.x, -.4, p.z, 5.4, "#f0d898", .35, 10); cyl(S, p.x, .4, p.z, .26, .36, 5, "#8a5a2a", 6); for(let q = 0; q < 6; q++) box(S, p.x, 5.1, p.z, 3.0, .12, .5, "#3aa84a", q * Math.PI / 3, .5); }
        arch(len(z, .3), 8.4, .8, ["#ff4a5a", "#ff9a3a", "#ffd24a", "#5ad06a", "#4aa8ff", "#8a6aff"]);
        for(let i = 0; i < 5; i++){ const p = P_(z.x0 + 6 + i * ((z.x1 - z.x0 - 10) / 4.4), 0); for(let k = 0; k < 6; k++) sph(S, p.x + R_(-6, 6), .3, p.z + (i % 2 ? 1 : -1) * R_(5, 13), R_(.5, 1.1), "#ffffff", .22, 6); }
        const n = 9; for(let i = 0; i < n; i++) doll(["sp_dolph", "sp_heartP", "sp_fishO", "sp_heart", "sp_dolph", "sp_heartB", "sp_fishB", "sp_heartG", "sp_fishP"][i], z.x0 + 5 + i * ((z.x1 - z.x0 - 10) / (n - .6)), (i % 2 ? 1 : -1) * R_(5, 8.4), i === 0 || i === 4 ? "jump" : ["bob", "wave", "dance"][i % 3], 1.15, ["sp_heart", "sp_heartP", "sp_heartB", "sp_heartG"].includes(["sp_dolph", "sp_heartP", "sp_fishO", "sp_heart", "sp_dolph", "sp_heartB", "sp_fishB", "sp_heartG", "sp_fishP"][i]) ? {y: .6} : {});
        for(let i = 0; i < 4; i++) doll(["sp_birdW", "sp_birdB", "sp_birdW", "sp_birdY"][i], z.x0 + 10 + i * ((z.x1 - z.x0 - 14) / 3.6), (i % 2 ? 1 : -1) * R_(8, 11), "hop", 1.0, {y: 4 + i % 2});
    }
    // --- アカリの おうち ---
    { const z = zone("story"); floor(z.x0, z.x1, "#9be07a", true);
        hill(len(z, .3), 16, 11, "#8ad468", .7); hill(len(z, .75), -20, 13, "#7ac85a"); hill(len(z, .1), -18, 9, "#92dc70");
        house(len(z, .36), 11.2, 5.6, 3.4, "#ffe8f0", "#ff7ac0"); bx(S, len(z, .36), 11.2, 0, 1.2, 2.0, .2, "#ffb0d0");
        { const x = len(z, .46); cy_(S, x, 7.0, 0, .08, .1, 2.2, "#8a5a2a", 5); bx(S, x, 7.0, 2.1, .8, .6, .6, "#ff5a7a"); }   // ゆうびんうけ
        for(let x = z.x0 + 3; x < z.x1 - 2; x += 6){ const sd = rnd() < .5 ? -1 : 1; tree(x + R_(0, 2), sd * R_(8, 16), R_(3.5, 6), pick(["#4cc05a", "#6ad068", "#3aa84a"]), "#9be07a"); }
        for(let x = z.x0 + 4; x < z.x1; x += 3) flowers(x, (rnd() < .5 ? -1 : 1) * R_(3.4, 8), 4, ["#ff7aa8", "#ffd24a", "#ffffff"]);
        bunting(z.x0 + 6, z.x1 - 6, 8.6, 3.4);
        { const x = len(z, .62); cy_(S, x, -7.6, 0, .14, .18, 3.4, "#8a5a2a", 6); bx(S, x, -7.6, 3.0, 2.4, .8, .1, "#fff4c0"); sp_(GL, x, -7.6, 3.0, .24, "#ffd24a", 1, 5); }
        doll("sp_phone", len(z, .2), -7, "bob", 1.5);
        for(let i = 0; i < 3; i++) doll(["sp_birdB", "sp_kidA", "sp_birdY"][i], z.x0 + 8 + i * 16, (i % 2 ? 1 : -1) * R_(5.2, 7), ["wave", "hop"][i % 2], 1.1);
    }
    // --- のぼり①②③（ふもとの かんばんと けしき）---
    for(const n of ALLF){ const f = LF[n], hc = ["#ff4a7a", "#ffb02e", "#5ac8ff", "#c88aff", "#7affd8", "#ff8a5a", "#ffe27a"][n - 1];
        floor(f.xl0, f.xp1, n === 3 ? "#cfe8ff" : n === 2 ? "#a8d070" : "#9be07a", n !== 3, -.08);   // のぼり④〜⑦は、おなじ ばしょに 自分の いろの ゆかが ある（いいねの トンネル など）。みどりの ゆかは その した（-.08）に しいて、おなじ たかさで ちらつくのを なくす
        for(let x = f.xl0 + 2; x < f.xp1 - 2; x += 7){ const sd = rnd() < .5 ? -1 : 1; if(x > f.xl0 + 3 && x < f.xd1){ const hh = n === 3 ? R_(5, 9) : R_(3.5, 5.5); n === 3 ? pine(x, sd * R_(9, 15), hh, "#3a9a68", true) : tree(x, sd * R_(9, 15), hh, "#4cc05a"); } }
        if(f.Lo > 0){ const px = (f.xd1 + f.xp1) / 2 - 2, p = P_(px, 0); box(WT, p.x, BASE - .15, p.z, f.Lo * .9, .1, 15, "#8ae0ff"); box(S, p.x, -.3, p.z, f.Lo * .92, BASE + .05, 16, "#4a6ab0"); for(let k = 0; k < 12; k++) sph(GL, p.x + R_(-f.Lo * .4, f.Lo * .4), BASE + .3, p.z + R_(-6, 6), .2, "#c8f4ff", 1, 5); }
        for(const sd of [-1, 1]) for(let q = 0; q < 3; q++){ const x = f.xd0 + 2 + q * (f.Ld / 3.4); cy_(S, x, sd * 4.0, 0, .12, .16, hAt(x) + 1.7, "#8aa0d8", 6); hlamp(x, sd * 4.0, hAt(x) + 1.9, q % 2 ? hc : "#ffffff"); }
        for(let x = f.xl0 + 4; x < f.xl1; x += 6) for(const sd of [-1, 1]) hlamp(x, sd * 3.4, hAt(x) + 2.4, HC[(Math.round(x / 6) + n) % HC.length], true);
    }
    // --- よるの まち（じけん）---
    { const z = zone("chase"); floor(z.x0, z.x1, "#2a3256", true);
        for(const sd of [-1, 1]) for(let x = z.x0 + 1; x < z.x1 - 1; x += 5.2){ const w = R_(3.6, 5), h = R_(7, 15), lat = sd * R_(10.5, 14); bx(S, x, lat, 0, w, h, w, pick(["#3a4272", "#46508a", "#34406a", "#4a4478"]));
            for(let k = 0; k < 4; k++) if(rnd() < .7) bx(GL, x, lat - sd * (w / 2 + .02), 2 + k * 2.4, w * .5, 1.0, .1, pick(["#ffe27a", "#ffd0a0", "#a8d8ff", "#ff9ac8"])); }
        for(let x = z.x0 + 3; x < z.x1; x += 8) for(const sd of [-1, 1]){ cy_(S, x, sd * 6.2, 0, .12, .18, 4.2, "#6a7aa8", 6); cy_(GL, x, sd * 6.2, 0, .07, .1, 4.2, "#8c9ac8", 6); sp_(GL, x, sd * 6.2, 4.4, .42, "#ffe8a0", 1, 6); }   // 街灯：よるでも ささえの はしらが 見える（はしらが 見えないと あかりだけが ういて 見える。2026-12-11）
        for(let k = 0; k < 26; k++){ const p = P_(z.x0 + k * ((z.x1 - z.x0) / 26) + R_(0, 2), R_(-14, 14)); sph(GL, p.x, R_(14, 24), p.z, .22, "#ffffff", 1, 4); }
        { const p = P_(len(z, .55), -9.4); box(S, p.x, 0, p.z, .3, 5.6, 6.4, "#2a2a40"); box(GL, p.x + .2, 1.0, p.z, .1, 4.0, 5.6, "#ff6a6a"); box(GL, p.x + .3, 3.4, p.z, .1, 1.6, .5, "#ffffff"); sph(GL, p.x + .3, 1.5, p.z, .3, "#ffffff", 1, 5); }   // にせの とうこう（まっかな かんばん）
        for(let i = 0; i < 7; i++) doll(i % 2 ? "sp_bubbleR" : "sp_bubble", z.x0 + 6 + i * ((z.x1 - z.x0 - 12) / 6.4), (i % 2 ? 1 : -1) * R_(5.4, 8), "bob", 1.0, {y: 3 + (i % 3) * .8});
        for(let i = 0; i < 3; i++) doll(["sp_birdB", "sp_birdW", "sp_kidB"][i], z.x0 + 12 + i * 14, (i % 2 ? 1 : -1) * R_(6, 8), "wave", 1.1);
    }
    // --- しょうこの ほらあな（てんじょうと 入口の かもいは、すべりだいの 目の 高さより 上に 置く：目が かすめないように）---
    { const z = zone("cave"), x0 = z.x0, x1 = z.x1, mid = (x0 + x1) / 2;
        for(let k = 0; k < 4; k++){ box(S, SX + (x0 + x1) / 2, -.3, SZ + (k - 1.5) * 28, x1 - x0 + .4, .38, 28.4, "#3a3050"); box(S, SX + (x0 + x1) / 2, 12.4, SZ + (k - 1.5) * 28, x1 - x0 + 2, 1.4, 28.4, "#2a2240"); }
        const i2c = (x) => ["#4a3a64", "#3a2e54", "#54446e"][(Math.floor(x) % 3 + 3) % 3];
        for(const sd of [-1, 1]) for(let x = x0; x < x1; x += 4){ const p = P_(x, sd * 14); box(S, p.x, 0, p.z, 4.4, R_(7, 10), 2.6, i2c(x), 0); }
        { const p = P_(x0 + 2, 0); for(const sd of [-1, 1]){ box(S, p.x, 0, p.z + sd * 8.2, 4, 11, 4.6, "#5a4a74"); box(S, p.x, 0, p.z + sd * 6.2, 3.2, 8.6, 3, "#4a3a64"); } box(S, p.x, 11.4, p.z, 4.4, 3, 20, "#5a4a74"); }
        for(let x = x0 + 4; x < x1 - 1; x += 2.6){ const p = P_(x, R_(-9, 9)); cyl(S, p.x, 12.4 - R_(1.4, 3.4), p.z, .5, 0, R_(1.4, 3.4), "#6a5a88", 6); }
        for(let x = x0 + 3; x < x1; x += 3.4){ const sd = rnd() < .5 ? -1 : 1, p = P_(x, sd * R_(3.4, 9)), cc = pick(["#7affd8", "#ff8ad8", "#8ac8ff", "#c8ff8a"]), hh = R_(.8, 2.4); cyl(GL, p.x, 0, p.z, 0, .38, hh, cc, 5); sph(GL, p.x, hh * .5, p.z, .8, cc, 1, 6); }
        // マユミの へや：ひかる がめん（とうこうの きろく）が ならぶ
        { const x = len(z, .52); for(let k = 0; k < 5; k++){ bx(S, x - 3 + k * 1.7, 11.4, 0, 1.4, 1.9, .16, "#2a2a40"); bx(GL, x - 3 + k * 1.7, 11.3, .2, 1.18, 1.5, .1, ["#a8d8ff", "#ffd8e8", "#d8ffe8", "#fff4c0", "#e0d0ff"][k]); }
            bx(S, x, 8.6, 0, 6.0, .8, 1.6, "#6a5a88"); bx(S, x + 3.6, 8.4, 0, 1.6, .5, 1.6, "#d8b868"); }
        for(let i = 0; i < 3; i++) doll(["sp_birdB", "sp_bubble", "sp_birdW"][i], x0 + 12 + i * ((x1 - x0 - 16) / 2.6), (i % 2 ? 1 : -1) * R_(5, 7), ["bob", "wave"][i % 2], 1.0);
    }
    // --- ぜんこう しゅうかい（たいいくかん）---
    { const z = zone("thorn"), W = z.x1 - z.x0; floor(z.x0 - 2, z.x1 + 2, "#e0b878", false);
        for(const sd of [-1, 1]) bx(S, (z.x0 + z.x1) / 2, sd * 17, 0, W + 8, 12, .8, "#f4ead0");
        bx(S, (z.x0 + z.x1) / 2, 0, 11.2, W + 8, .7, 36, "#f4ead0"); for(const sd of [-1, 1]) bx(S, z.x1 + 3, sd * 12, 0, .8, 12, 12, "#f4ead0"); bx(S, z.x1 + 3, 0, 8.4, .8, 3.6, 12, "#f4ead0");   // 体育館の おくの かべ：ボートが くぐる 出口（はば 12・たかさ 8.4）
        for(let x = z.x0; x < z.x1; x += 8) for(const sd of [-1, 1]){ bx(S, x, sd * 16.5, 6, 1.4, .2, 3.0, "#8ad0ff"); bx(S, x, sd * 16.4, 0, .5, 12, .6, "#c8a878"); sp_(GL, x + 4, sd * 5, 10.4, .6, "#fff4d0", 1, 6); }
        // ステージ（みぎ）：まくと マイク
        { const x = len(z, .52); bx(S, x, 10.6, 0, 16, 1.0, 7, "#c98a48"); bx(S, x, 10.6, 1.0, 16.4, .16, 7.4, "#ffd24a"); bx(S, x + 7.6, 14.4, 0, .6, 8, 8, "#c83a4a"); bx(S, x - 7.6, 14.4, 0, .6, 8, 8, "#c83a4a"); bx(S, x, 14.6, 7.4, 16, 5.6, .3, "#3a8ae8"); bx(GL, x, 14.4, 7.2, 12, 3.2, .1, "#ffffff");
            for(let i = 0; i < 3; i++) sph(GL, (P_(x, 14.4)).x, 8.4, (P_(x, 14.4)).z + (i - 1) * 1.2, .36, ["#ff6a9a", "#ffd24a", "#5ac8ff"][i], 1, 6); bx(S, x, 8.4, 1.0, .12, 1.4, .12, "#2a2a30"); sp_(S, x, 8.4, 2.5, .14, "#2a2a30", 1, 5); }
        // スクリーン（ひだり）：「しょうこ」の とうこう
        { const x = len(z, .52); bx(S, x, -15.4, 3.0, 12, 6.4, .3, "#2a2a40"); bx(GL, x, -15.2, 3.2, 11, 5.6, .1, "#e8f4ff"); for(let k = 0; k < 3; k++){ bx(GL, x - 3.4 + k * 3.4, -15.1, 4.0, 2.8, 1.6, .1, ["#ffd8e8", "#d8ffe8", "#fff4c0"][k]); sph(GL, x - 4.4 + k * 3.4, -15.0, 4.6, .3, HC[k], 1, 5); } }
        // せいとの ならび（しゅうかいの おきゃくさん）
        const rows = [[4.8, "sp_kidA"], [6.6, "sp_kidB"], [8.4, "sp_kidC"]];
        for(let i = 0; i < 12; i++){ const x = z.x0 + 4 + i * (W - 8) / 11; rows.forEach(([lat, m], r) => { if((i + r) % 3 !== 2) doll(["sp_kidA", "sp_kidB", "sp_kidC", "sp_kidD"][(i + r) % 4], x + r * .7, -lat - (r > 1 ? 1.2 : 0), ["bob", "wave", "bob"][(i + r) % 3], 1.0); }); }
        for(let i = 0; i < 3; i++) doll(["sp_birdB", "sp_birdY", "sp_birdR"][i], z.x0 + 10 + i * 18, 6.2, "bob", 1.0, {y: 5.0});
    }
    // --- なかよしの おまつり ---
    { const z = zone("fin"); floor(z.x0 - 2, z.x1, "#c8c0a8", false);
        for(const sd of [-1, 1]) for(let x = z.x0 + 2; x < z.x1 - 2; x += 8){ house(x + (sd > 0 ? 3 : 0), sd * R_(11, 15), R_(4, 5.6), R_(2.6, 3.8), pick(["#fff2d8", "#ffe8e8", "#e8f4ff", "#f0ffe8"]), pick(["#ff6a5a", "#5a8ae8", "#c85aa8", "#3aa86a", "#ffa03a"])); }
        for(let x = z.x0 + 2; x < z.x1; x += 2.6){ const sd = (Math.round(x / 2.6) % 2) ? 1 : -1; lantern(x, sd * 8.6, 5.4 + Math.sin(x) * .4, pick(["#ff9ac0", "#ffe27a", "#8ae8ff", "#a8ff9a", "#ffb060"])); }
        for(let x = z.x0 + 2; x < z.x1 - 2; x += 5) for(const sd of [-1, 1]){ cy_(S, x, sd * 8.6, 0, .1, .13, 5.2, "#8aa0d8", 6); bx(S, x + 1.3, sd * 8.6, 4.2, 2.6, .9, .06, pick(["#ff5a7a", "#ffd24a", "#5ac8ff", "#9a7aff"])); }
        { const x = z.x0 + 12; bx(S, x, 11.5, 0, 12, .8, 8, "#c98a48"); bx(S, x, 11.5, .8, 12.4, .3, 8.4, "#ffd24a"); }
        { const p = P_(z.x1 - 16, -5.8); cyl(S, p.x, 0, p.z, 2.4, 2.6, .7, "#d8dce8", 14); box(WT, p.x, .66, p.z, 4.0, .06, 4.0, "#8ae0ff"); cyl(S, p.x, .7, p.z, .5, .7, 1.8, "#d8dce8", 8); sph(GL, p.x, 2.7, p.z, .6, "#c8f4ff", 1, 7); }
        { const x = z.x0 + 59; for(const sd of [-1, 1]){ cy_(S, x, sd * 6.5, 0, .5, .6, 6.5, "#3a8ae8", 8); sp_(GL, x, sd * 6.5, 6.9, .55, "#ff9ac8", 1, 6); } bx(S, x, 0, 6.2, 1.0, 1.0, 14.6, "#ffffff"); for(let i = 0; i < 14; i++) sp_(GL, x, -6.3 + i * .97, 6.9, .18, HC[i % HC.length], 1, 5); }
        for(let i = 0; i < 14; i++) doll(["sp_kidA", "sp_peng", "sp_birdB", "sp_dolph", "sp_mana", "sp_pbear", "sp_kidC", "sp_snow", "sp_kidD", "sp_birdY", "sp_mei", "sp_kidB", "sp_birdR", "sp_camel"][i], z.x0 + 4 + i * ((z.x1 - z.x0 - 8) / 13.4), (i % 2 ? 1 : -1) * R_(4.4, 7.4), ["dance", "wave", "hop"][i % 3], 1.1);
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
    // ===== あたらしい 4つの エリア（むかしの「たいらな みち」。2026-12-17）=====
    //  どれも ハート・スタンプ・ライト・フォトの かざりだけ（どうぶつ・むし・さかな・とりは だしません）
    { const z = zone("lift4"), W = z.x1 - z.x0; floor(z.x0 + .3, z.x1 - .3, "#ffd0e4", true, .02);   // --- いいねの トンネル ---
        for(let x = z.x0 + 6, i = 0; x < z.x1 - 3; x += 11, i++){
            for(const sd of [-1, 1]){ cy_(S, x, sd * 6.4, 0, .5, .62, 7.6, ["#ff7aa8", "#ffb0cc", "#ff9ac0"][i % 3], 10); sp_(GL, x, sd * 6.4, 7.8, .5, "#fff0f6", 1, 6); }
            bx(S, x, 0, 7.5, 1.0, .9, 13.4, "#ff8ab4"); for(let k = 0; k < 11; k++) sp_(GL, x, -5 + k, 8.2, .24, HC[(k + i) % HC.length], 1, 5);
            doll(["sp_heart", "sp_heartP", "sp_heartG", "sp_heartB"][i % 4], x, 0, "bob", 3.2, {y: 9.7});
            for(const sd of [-1, 1]){ const b = P_(x + 3.4, sd * R_(8.4, 11)); cyl(S, b.x, 0, b.z, .03, .03, 3.6, "#ffffff", 4); sph(S, b.x, 4.2, b.z, .62, pick(["#ff5a8a", "#ff9ac0", "#ffd24a", "#ff7a7a"]), 1.15, 8); sph(GL, b.x, 4.3, b.z, .22, "#ffffff", 1, 5); } }
        for(let x = z.x0 + 3; x < z.x1 - 1; x += 5) for(const sd of [-1, 1]) hlamp(x + (sd > 0 ? 2.5 : 0), sd * 3.6, R_(2.6, 3.4), HC[(Math.round(x / 5) + (sd > 0 ? 1 : 0)) % HC.length], true);
        for(let k = 0; k < 7; k++){ const x = z.x0 + 10 + k * (W - 20) / 6.2, sd = k % 2 ? 1 : -1; bx(S, x, sd * 9.6, 0, .16, 4.4, .16, "#ffffff"); bx(S, x, sd * 9.6, 3.6, 2.6, 2.0, .16, "#2a3a6a"); bx(GL, x, sd * 9.6 - sd * .1, 3.7, 2.2, 1.6, .06, ["#ffd8e8", "#d8f0ff", "#fff2c0"][k % 3]); for(let h2 = 0; h2 < 3; h2++) sp_(GL, x, sd * 9.6 - sd * .22, 3.7 + (h2 - 1) * .38, .14, "#ff4a7a", 1, 5); }
        for(let k = 0; k < 24; k++){ const b = P_(z.x0 + R_(2, W - 2), R_(-13, 13)); sph(GL, b.x, R_(4, 14), b.z, .2, pick(["#fff0f6", "#ffe27a", "#ffd0e8"]), 1, 4); }
        for(let i = 0; i < 6; i++) doll(["sp_kidA", "sp_kidB", "sp_kidC", "sp_kidD", "sp_kidA", "sp_kidC"][i], z.x0 + 10 + i * (W - 20) / 5.4, (i % 2 ? 1 : -1) * R_(5.0, 5.8), ["wave", "hop", "dance"][i % 3], 1.1);
        for(let i = 0; i < 3; i++) doll("sp_phone", z.x0 + 18 + i * 24, (i % 2 ? 1 : -1) * 7.4, "bob", 1.6);
    }
    { const z = zone("lift5"), W = z.x1 - z.x0; floor(z.x0 + .3, z.x1 - .3, "#cdf6e2", true, .02);   // --- スタンプの ひろば ---
        const stamp = (x, lat, h, c, top) => { cy_(S, x, lat, 0, 1.5, 1.7, .9, c, 12); cy_(S, x, lat, .9, .5, .7, h, "#d8a868", 8); cy_(S, x, lat, .9 + h, 1.1, 1.1, .35, "#ffffff", 12); sph(GL, P_(x, lat).x, .9 + h + .9, P_(x, lat).z, .7, top, 1, 7); };
        for(let x = z.x0 + 6, i = 0; x < z.x1 - 3; x += 8.5, i++){ const sd = i % 2 ? 1 : -1; stamp(x, sd * R_(7.4, 9.4), R_(2.0, 3.4), HC[i % HC.length], HC[(i + 2) % HC.length]);
            for(let k = 0; k < 3; k++){ const d = P_(x + R_(-3, 3), -sd * R_(3.4, 6)); cyl(S, d.x, .02, d.z, R_(.7, 1.3), R_(.7, 1.3), .05, HC[(i + k + 3) % HC.length], 10); } }
        for(let x = z.x0 + 4, i = 0; x < z.x1 - 2; x += 13, i++){ const sd = i % 2 ? -1 : 1, lat = sd * R_(12, 15); bx(S, x, lat, 0, 4.4, 3.6, .22, "#ffffff"); bx(S, x, lat - sd * .12, 0, .18, 4.4, .12, "#8a8aa8"); for(let k = 0; k < 6; k++) bx(GL, x - 1.4 + (k % 3) * 1.4, lat - sd * .14, 1.0 + ((k / 3) | 0) * 1.5, .9, .9, .05, HC[(k + i) % HC.length], 0, 0, k % 2 ? .78 : 0); }
        for(let x = z.x0 + 5, i = 0; x < z.x1 - 1; x += 9, i++) for(const sd of [-1, 1]){ const b = P_(x + (sd > 0 ? 3 : 0), sd * 5.6); cyl(S, b.x, 0, b.z, .03, .03, 3.2, "#ffffff", 4); sph(S, b.x, 3.8, b.z, .55, pick(["#ff6aa0", "#6ac8ff", "#ffd24a", "#7affb0", "#c88aff"]), 1.15, 8); }
        for(let x = z.x0 + 3; x < z.x1 - 1; x += 6) for(const sd of [-1, 1]) hlamp(x + (sd > 0 ? 3 : 0), sd * 3.7, 2.8, HC[(Math.round(x / 6) + (sd > 0 ? 3 : 0)) % HC.length], true);
        for(let i = 0; i < 7; i++) doll(["sp_kidB", "sp_kidA", "sp_kidD", "sp_kidC", "sp_kidB", "sp_kidA", "sp_kidD"][i], z.x0 + 8 + i * (W - 16) / 6.4, (i % 2 ? 1 : -1) * R_(4.6, 5.6), ["dance", "hop", "wave"][i % 3], 1.1);
        for(let i = 0; i < 5; i++) doll(i % 2 ? "sp_bubbleB" : "sp_bubble", z.x0 + 12 + i * 17, (i % 2 ? 1 : -1) * R_(6.4, 8.4), "bob", 1.1, {y: 3.2 + (i % 3) * .8});
    }
    { const z = zone("lift6"), W = z.x1 - z.x0; floor(z.x0 + .3, z.x1 - .3, "#1c2250", true, .02);   // --- ほしぞらの ライブかい ---
        { const x = z.x0 + W * .5; bx(S, x, -11.5, 0, 16, 1.2, 9, "#3a3a6a"); bx(GL, x, -11.5, 1.2, 16.2, .12, 9.2, "#ff6aa8"); bx(S, x, -15.6, 1.2, 16, 9, .5, "#22264a"); bx(GL, x, -15.2, 2.2, 14, 6.6, .12, "#4a2a8a");
            for(let k = 0; k < 9; k++){ bx(GL, x - 6 + k * 1.5, -15.1, 3.6 + Math.sin(k * 1.2) * 1.4, .8, .8, .06, HC[k % HC.length], 0, 0, .78); }
            for(const sd of [-1, 1]){ bx(S, x + sd * 9.4, -11.5, 1.2, 1.6, 4.2, 1.6, "#2a2a44"); cyl(GL, P_(x + sd * 9.4, -10.6).x, 2.6, P_(x + sd * 9.4, -10.6).z, .5, .5, .1, "#ffffff", 10); }
            for(let i = 0; i < 4; i++) doll(["sp_kidA", "sp_kidB", "sp_kidC", "sp_kidD"][i], x - 4.5 + i * 3, -11.5, "dance", 1.35, {y: 1.2}); }
        for(let x = z.x0 + 4, i = 0; x < z.x1 - 2; x += 7.5, i++){ for(const sd of [-1, 1]){ const lat = sd * 6.6; cy_(S, x + (sd > 0 ? 3.2 : 0), lat, 0, .05, .08, 7.2 + (i % 3), "#4a5a9a", 5); cyl(GL, P_(x + (sd > 0 ? 3.2 : 0), lat).x, 7.2 + (i % 3), P_(x + (sd > 0 ? 3.2 : 0), lat).z, .06, .5, 10, HC[(i + (sd > 0 ? 3 : 0)) % HC.length], 8); } }
        for(let k = 0; k < 46; k++){ const b = P_(z.x0 + R_(1, W - 1), R_(-14, 14)); sph(GL, b.x, R_(13, 28), b.z, R_(.12, .26), pick(["#ffffff", "#fff2b0", "#cfe8ff"]), 1, 4); }
        for(let x = z.x0 + 3; x < z.x1; x += 3.4) for(const sd of [-1, 1]) if(rnd() < .7){ const b = P_(x + R_(0, 2), sd * R_(4.2, 8.4)); cyl(S, b.x, 0, b.z, .03, .03, R_(1.4, 2.4), "#1a1e3a", 4); sph(GL, b.x, R_(1.6, 2.6), b.z, .13, pick(["#ff5a7a", "#5ac8ff", "#7affb0", "#ffd24a", "#c88aff"]), 1, 5); }
        for(let x = z.x0 + 6; x < z.x1 - 3; x += 15){ lantern(x, 9.4, 4.8, "#ffd27a"); lantern(x + 6, -9.4, 5.6, "#ff9ac8"); }
        for(let i = 0; i < 6; i++) doll(["sp_kidB", "sp_kidA", "sp_kidD", "sp_kidC", "sp_kidA", "sp_kidB"][i], z.x0 + 6 + i * (W - 12) / 5.4, (i % 2 ? 1 : -1) * R_(4.8, 5.6), ["wave", "dance", "hop"][i % 3], 1.1);
    }
    { const z = zone("lift7"), W = z.x1 - z.x0; floor(z.x0 + 2.4, z.x1 + 2, "#fff0d4", false);   // --- ひかりの フォト ギャラリー ---
        for(const sd of [-1, 1]){ bx(S, (z.x0 + z.x1) / 2, sd * 16, 0, W + 6, 9, .6, "#f8ecd4"); bx(S, (z.x0 + z.x1) / 2, sd * 15.6, 0, W + 6, .5, .3, "#d8a838"); bx(S, (z.x0 + z.x1) / 2, sd * 15.6, 8.6, W + 6, .4, .5, "#d8a838"); }
        bx(S, (z.x0 + z.x1) / 2, 0, 9.0, W + 6, .6, 32.4, "#fbf3e2");
        for(let x = z.x0 + 5, i = 0; x < z.x1 - 2; x += 10, i++) for(const sd of [-1, 1]){ const lat = sd * 15.2, c = HC[(i + (sd > 0 ? 2 : 0)) % HC.length]; bx(S, x, lat, 2.2, 5.0, 3.8, .2, "#d8a838"); bx(S, x, lat - sd * .12, 2.4, 4.4, 3.2, .14, "#ffffff"); bx(GL, x, lat - sd * .22, 2.6, 4.0, 2.8, .06, c); sp_(GL, x, lat - sd * .34, 4.0, .5, "#ffffff", 1, 6); for(const dx of [-1.6, 1.6]) hlamp(x + dx, lat - sd * 1.6, 7.6, "#fff2c0", false); }
        for(let x = z.x0 + 8, i = 0; x < z.x1 - 3; x += 13, i++){ const sd = i % 2 ? 1 : -1, lat = sd * 8.2; cy_(S, x, lat, 0, .8, .9, 1.6, "#e8d8b8", 10); sp_(S, x, lat, 2.2, .6, ["#ffd24a", "#8ad0ff", "#ff9ac0"][i % 3], 1, 8); sp_(GL, x, lat, 2.2, .75, "#fff6d0", 1, 8); }
        for(let x = z.x0 + 4; x < z.x1 - 2; x += 14){ const c = P_(x, 0); for(let k = 0; k < 7; k++){ const a = k / 7 * TAU; sph(GL, c.x + Math.cos(a) * .9, 8.1 + Math.sin(a) * .4, c.z + Math.sin(a) * .9, .24, "#fff2c0", 1, 5); } cyl(S, c.x, 8.6, c.z, .04, .04, .5, "#d8a838", 4); }
        bunting(z.x0 + 3, z.x1 - 2, 6.6, 5.6); bunting(z.x0 + 3, z.x1 - 2, -6.6, 5.6);
        for(let i = 0; i < 6; i++) doll(["sp_kidA", "sp_kidD", "sp_kidB", "sp_kidC", "sp_kidA", "sp_kidD"][i], z.x0 + 8 + i * (W - 16) / 5.4, (i % 2 ? 1 : -1) * R_(5.0, 6.0), ["wave", "bob", "dance"][i % 3], 1.1);
    }
    // くも（のぼり③の まわり）：ふわふわ
    { const f = LF[3]; for(let i = 0; i < 20; i++){ const p = P_(f.xl0 + R_(-10, f.xp1 - f.xl0), R_(-30, 30)); const h0 = R_(14, 34); for(let k = 0; k < 4; k++) sph(CL, p.x + k * 2.2, h0 + (k % 2) * .8, p.z, R_(2.2, 3.6), "#ffffff", .55, 7); } }
    DEC.stageDone = true;
    return {DOLLS, DEC};
}
