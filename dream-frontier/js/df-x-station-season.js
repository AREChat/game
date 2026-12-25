// ===== のりば・出口列の きせつの かざり（2026-12-21）=====
//  6くぶん（christmas／newyear／winter／spring／summer／autumn）。 かたい かざりは かべ・はしら・てんじょう・ゆかの すみ（ひとの あるかない ところ）だけ。
import {dfPeriod, dfYearText} from "./df-date.js";
export const stationYear = (g) => dfYearText(g);
import {decorModels, PK, LIGHT, TEXTS, textLayout, glyphModel} from "./df-x-season-decor.js";
const PI = Math.PI, sn = Math.sin;
export const stationSeason = (g) => dfPeriod(g);
export function seasonModels(K){ decorModels(K); }
export function seasonStatic(K, X0, Z0, id, th, G){}
const FLO = {x: ["sx_f_x1", "sx_f_x2", "sx_f_x3"], e: ["sx_f_e1", "sx_f_e2", "sx_f_e3"], n: ["sx_f_n1", "sx_f_n2", "sx_f_n3"], w: ["sx_f_w1", "sx_f_w2", "sx_f_w3"], s: ["sx_f_s1", "sx_f_s2", "sx_f_s3"], u: ["sx_f_u1", "sx_f_u2", "sx_f_u3"], a: ["sx_f_a1", "sx_f_a2", "sx_f_a3"]};
export const floorModels = (per) => FLO[PK[per]];
const TXTC = {christmas: [1, .85, .35], yearend: [1, .75, .35], newyear: [1, .85, .35], winter: [.8, .92, 1], spring: [1, .65, .8], summer: [.3, .85, 1], autumn: [1, .6, .2]};
const idHash = (id) => { let h = 0; for(let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0; return Math.abs(h); };
const glow = (D, x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a});
// もじを かべに ならべる（yaw：かべの むき。 (cx,cy,cz) が ちゅうしん、 ax,az は もじの ならぶ むき）
export function putText(D, per, year, cx, cy, cz, yaw, maxW, cell){
    const str = per === "newyear" || per === "yearend" ? String(year) : TEXTS[per], lay = textLayout(str), s = Math.min(cell || .2, maxW / lay.w), c = {christmas: "g", yearend: "g", newyear: "g", winter: "w", spring: "p", summer: "c", autumn: "o"}[per];
    const ax = Math.cos(yaw), az = -Math.sin(yaw);   // もじの +x が すすむ むき（ワールド）
    for(const o of lay.glyphs){ if(o.ch === " ") continue; const d = (o.x + o.w / 2) * s; D.push({m: glyphModel(o.ch, c), x: cx + ax * d, y: cy, z: cz + az * d, yaw, sx: s, sy: s, sz: s}); }
    return {w: lay.w * s, s};
}
// ほんたい：のりば（board）と 出口の ろうか（exit）に かざる
export function seasonDyn(D, T, R, X0, Z0, id, th, G, mode, car){
    const per = R.sea || "christmas", k = PK[per], {L0, L1, ZN, ZS, HH, XLANE} = G, vo = idHash(id), LC = LIGHT[per];
    const at = (lx, lz) => [X0 + lx, Z0 + lz];
    const put = (m, lx, y, lz, yaw, sc) => { const [x, z] = at(lx, lz); D.push(sc ? {m, x, y, z, yaw, sx: sc, sy: sc, sz: sc} : {m, x, y, z, yaw}); };
    const lt = (lx, y, lz, i, w, a) => { const c = LC[i % LC.length], [x, z] = at(lx, lz); glow(D, x, y, z, w || .7, c, (a || .5) * (.75 + .25 * sn(T * 2.2 + i * 1.7))); };
    // ---- のりば（ホーム）----
    for(const x of [-1, 6, 13, 20, 27]){ put("sx_wr_" + k, x, 3.3, ZN + 1.3, 0); lt(x, 3.3, ZN + 1.2, x, 1.0, .3); }                   // きたの はしら
    for(const x of [-1, 6, 27]){ put("sx_wr_" + k, x, 3.3, ZS - 1.3, PI); lt(x, 3.3, ZS - 1.2, x + 2, 1.0, .3); }                       // みなみの はしら
    for(let i = 0; i < 12; i++){ const x = -1.5 + 3 * i; put("sx_sw_" + k, x, 6.15, ZN + .72, 0); put("sx_sw_" + k, x, 6.15, ZS - .72, PI); lt(x, 5.95, ZN + .9, i, .55, .55); lt(x, 5.95, ZS - .9, i + 1, .55, .55); }
    for(const [x, i] of [[10, 0], [15, 1], [20, 2]]) put("sx_tp_" + k, x, 1.4, ZS - .66, PI);                                        // みなみの かべの タペストリー
    [0, 6, 12, 18, 24, 30].forEach((x, i) => { put("sx_h" + (1 + (i + vo) % 2) + "_" + k, x, 6.78, 0, i * .9); lt(x, 5.2, 0, i + 1, .8, .35); });
    [3, 9, 15, 21, 27].forEach((x, i) => { put("sx_h" + (1 + (i + vo + 1) % 2) + "_" + k, x, 6.78, -3.2, i * 1.3); put("sx_h" + (1 + (i + vo) % 2) + "_" + k, x, 6.78, 3.2, i * 1.7); });
    [2.5, 9.5, 14, 18.5, 23, 31].forEach((x, i) => { const m = FLO[k][(i + vo) % 3]; put(m, x, 0, ZS - 2.0, PI * (.9 + (i % 3) * .08), 1); lt(x, 1.0, ZS - 2.0, i + 2, .9, .25); });
    { const [x, z] = at(L1 - .38, -2.9); const sp = putText(D, per, R.year || "START 2027", x, 5.35, z, -PI / 2, 6.0, .2); glow(D, x - .1, 5.35, z, sp.w * 1.25, TXTC[per], .16); }
    // ---- 出口の ろうか（lx 36〜68）----
    for(let i = 0; i < 10; i++){ const x = 37.5 + 3 * i; put("sx_sw_" + k, x, 5.4, ZN + .72, 0); put("sx_sw_" + k, x, 5.4, 0.22, PI); }
    for(const x of [39, 65.5]) put("sx_tp_" + k, x, 1.3, ZN + .66, 0);
    for(const x of [42, 47, 52, 57, 62, 67]) put("sx_tp_" + k, x, 1.3, .26, PI, .75);
    [40, 46, 52, 58, 64].forEach((x, i) => { put("sx_h" + (1 + (i + vo) % 2) + "_" + k, x, 5.6, -4.2, i * 1.1); lt(x, 4.6, -4.2, i, .8, .35); });
    [39.5, 44.5, 49.5, 54.5, 59.5, 64.5].forEach((x, i) => put(FLO[k][(i + vo) % 3], x, 0, -.02, PI, .5));
}
