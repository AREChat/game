// ===== ホールの とびら → のりばの とびら を つなぐ つうろ（2026-12-21）=====
//  ホールの ひがしの とびらを でると、 すぐ この つうろ。 つうろの おくの とびらが ひらくと、 そこが のりば。
//  おなじ つうろを ホール がわ（dyn）と のりば がわ（dyn）の りょうほうに おくので、 きりかえても がめんは かわらない（まっくらにも ならない・ワープにも みえない）。
import {clamp, ease} from "./df-xlib.js";
export const VEST = {len: 9.0, hw: 1.5, H: 3.4, x0: 31.3, dH: 5.0};   // x0：ホールの ひがしの かべから つうろの はじ／dH：つうろの なかで のりばと きりかえる ところ
const BOX = [["vt_wall", "#b8996a"], ["vt_floor", "#6a4a2e"], ["vt_carpet", "#a8283c"], ["vt_gold", "#e8c050"], ["vt_ceil", "#8a7048"], ["vt_dark", "#3a2a1a"]];
export function vestModels(K){ for(const [n, c] of BOX){ const M = K.h.model(n).prims; K.h.box(M, 0, 0, 0, 1, 1, 1, c, 0); } }
// ox：つうろの はじ（にしがわ）の x、 oz：まんなかの z。 +x に むかって のびる。 open：おくの とびらが ひらく ぐあい（0〜1）。 back：にしの はしを ふさぐ（のりば がわ）
export function vestDyn(D, T, ox, oz, acc, open, back){
    const {len, hw, H} = VEST, mx = ox + len / 2, bx = (m, x, y, z, sx, sy, sz) => D.push({m, x, y, z, yaw: 0, sx, sy, sz}), glow = (x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a});
    bx("vt_floor", mx, -.28, oz, len, .3, hw * 2 + .6); bx("vt_carpet", mx, .02, oz, len - .4, .04, 1.7);   // ゆかは すこし うかせる（のりば がわの ゆかと かさなって ちらつかない）
    for(const sd of [-1, 1]){ bx("vt_wall", mx, 0, oz + sd * (hw + .25), len, H, .5); bx("vt_gold", mx, .85, oz + sd * (hw - .02), len, .1, .06); bx("vt_gold", mx, H - .35, oz + sd * (hw - .02), len, .12, .06); }
    bx("vt_ceil", mx, H, oz, len, .35, hw * 2 + .6);
    for(let i = 0; i < 4; i++) bx("vt_dark", ox + 1.2 + i * 2.2, H - .12, oz, .22, .12, hw * 2);
    for(let i = 0; i < 4; i++){ const x = ox + 1.2 + i * 2.2, f = .85 + .15 * Math.sin(T * 6 + i * 2); for(const sd of [-1, 1]){ bx("vt_gold", x, 1.75, oz + sd * (hw - .12), .16, .5, .16); glow(x, 2.15, oz + sd * (hw - .45), 1.0, [1, .88, .55], .22 * f); } glow(x, H - .5, oz, 1.8, acc || [1, .88, .55], .07); }
    if(back) bx("vt_wall", ox - .2, 0, oz, .4, H, hw * 2 + 1.0);
    // おくの とびら：わく ＋ ひらく は（ホールの とびらと おなじ は）
    const ex = ox + len; bx("vt_gold", ex - .05, 0, oz - hw + .1, .3, H, .2); bx("vt_gold", ex - .05, 0, oz + hw - .1, .3, H, .2); bx("vt_gold", ex - .05, H - .25, oz, .3, .3, hw * 2);
    D.push({m: "qx_doorleaf", x: ex - .2, y: 0, z: oz - 1.17, yaw: -Math.PI / 2 - ease(clamp(open, 0, 1)) * 1.75}); D.push({m: "qx_doorleaf", x: ex - .2, y: 0, z: oz + 1.17, yaw: Math.PI / 2 + ease(clamp(open, 0, 1)) * 1.75});
    if(open > 0) glow(ex + .2, 1.8, oz, 3.0, [1, .95, .8], .06 + .08 * open);
}
