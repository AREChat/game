// ===== ゴースト・ギャラリー（おばけやしき）の かざり 2026-11-27 =====
//  かわいい おばけが いっぱいの 「たのしい おばけやしき」。 むしは ぜったいに 出さない。
//  ・ひろまの まんなかで ワルツを おどる おばけ・シャンデリア・ひとりでに ひく ピアノ
//  ・うかぶ ろうそく／とぶ ほん／めが うごく かいが／パンプキン／おちゃかい の おばけたち
//  ・ひとだま（あおい ほのお）／かべから ひょっこり ばあっ！
//  のっている あいだだけ dyn() で 出す（そとからは 見えない）。 モデルは build() で つくる。
import {festPer, FEST} from "./df-x-season-fest.js";
import {decorModels} from "./df-x-season-decor.js";
import {TAU, clamp} from "./df-xlib.js";
import {dfNow} from "./df-date.js";
import {GO} from "./df-data.js";
const sn = Math.sin, cs = Math.cos;
const GT = "gh_";

export function ghostBuild(K){
    decorModels(K);
    const {box, cyl, sph} = K.h, M = (n, blend) => { const m = K.h.model(GT + n); if(blend){ m.blend = true; m.tint = [1, 1, 1, .9]; } return m.prims; };
    const cute = (P, wtColor, extra) => {
        const W = wtColor || "#f4f8ff";
        sph(P, 0, .95, 0, .66, W, 1.12, 12); cyl(P, 0, .02, 0, .62, .56, .8, W, 12);
        for(let i = 0; i < 7; i++){ const a = i / 7 * TAU; sph(P, cs(a) * .5, .1, sn(a) * .5, .22, W, .8, 7); }
        for(const s of [-1, 1]){ sph(P, s * .23, 1.08, .55, .15, "#1a1a30", 1.15, 8); sph(P, s * .2, 1.14, .66, .05, "#ffffff", 1, 5); sph(P, s * .43, .82, .46, .11, "#ffa0b8", .55, 6); sph(P, s * .72, .72, .1, .19, W, 1, 7); }
        box(P, 0, .8, .62, .2, .05, .04, "#1a1a30"); if(extra) extra(P);
    };
    cute(M("cute", 1), "#f4f8ff");
    cute(M("pink", 1), "#ffe9f4", (P) => { cyl(P, 0, 1.6, 0, 0, .3, .55, "#ff6aa8", 8); sph(P, 0, 2.18, 0, .08, "#ffe27a", 1, 5); });
    cute(M("blue", 1), "#e4f2ff", (P) => { box(P, 0, 1.62, .1, .46, .12, .46, "#46a0ff"); box(P, 0, 1.75, .1, .3, .12, .3, "#46a0ff"); });
    { const P = M("butler", 1); cute(P, "#f0f4ff"); cyl(P, 0, 1.64, 0, .34, .34, .5, "#1a1a2a", 10); cyl(P, 0, 1.62, 0, .62, .62, .06, "#1a1a2a", 12); box(P, 0, 1.68, .0, .7, .1, .7, "#ff4a6a", 0, 0, 0);
        box(P, -.12, .52, .55, .2, .16, .06, "#ff4a6a", 0, 0, .4); box(P, .12, .52, .55, .2, .16, .06, "#ff4a6a", 0, 0, -.4); sph(P, 0, .52, .58, .06, "#ffd24a", 1, 5); }
    { const P = M("candle"); cyl(P, 0, 0, 0, .09, .1, .55, "#fff2cc", 8); box(P, 0, .55, 0, .02, .08, .02, "#2a1a10"); }
    { const P = M("cand"); cyl(P, 0, 0, 0, .3, .38, .1, "#caa850", 10); cyl(P, 0, .1, 0, .06, .08, 1.0, "#caa850", 7); for(let i = -2; i <= 2; i++){ box(P, i * .24, 1.0 + Math.abs(i) * .0, 0, .24, .05, .05, "#caa850"); cyl(P, i * .24, 1.05, 0, .045, .05, .3, "#fff2cc", 6); } sph(P, 0, 1.1, 0, .09, "#caa850", 1, 6); }
    { const P = M("chand"); cyl(P, 0, 0, 0, 1.3, 1.3, .1, "#caa850", 16); cyl(P, 0, 0, 0, .8, .8, .08, "#caa850", 14); cyl(P, 0, .1, 0, .05, .05, 2.4, "#8a7a3a", 5); for(let i = 0; i < 10; i++){ const a = i / 10 * TAU; cyl(P, cs(a) * 1.28, .1, sn(a) * 1.28, .05, .06, .3, "#fff2cc", 6); sph(P, cs(a) * 1.28, -.15, sn(a) * 1.28, .1, "#bfe8ff", 1, 5); } }
    { const P = M("frame"); box(P, 0, 0, 0, 1.7, 2.2, .14, "#8a6a2a"); box(P, 0, .15, .05, 1.4, 1.9, .1, "#14101e"); sph(P, 0, 1.3, .13, .4, "#9a8aaa", 1.1, 8); box(P, 0, .3, .12, .9, .65, .06, "#5a4a7a"); }
    { const P = M("book"); box(P, -.3, 0, 0, .55, .05, .7, "#8a3a2a", 0, 0, .4); box(P, .3, 0, 0, .55, .05, .7, "#8a3a2a", 0, 0, -.4); box(P, -.3, .02, 0, .48, .03, .62, "#fff6e0", 0, 0, .4); box(P, .3, .02, 0, .48, .03, .62, "#fff6e0", 0, 0, -.4); }
    { const P = M("pump"); sph(P, 0, .4, 0, .5, "#ff8a1a", .82, 10); cyl(P, 0, .78, 0, .06, .1, .2, "#5a8a2a", 6);
        for(const s of [-1, 1]) box(P, s * .18, .5, .47, .12, .14, .06, "#2a1000", 0, 0, s * .3); box(P, 0, .26, .48, .3, .06, .06, "#2a1000"); }
    { const P = M("piano"); box(P, 0, .5, 0, 1.9, .9, .9, "#1a1a2a"); box(P, 0, 1.0, .1, 1.7, .06, .55, "#f4f4fa"); for(let i = 0; i < 8; i++) box(P, -.75 + i * .21, 1.04, .18, .09, .04, .3, "#10101a"); box(P, 0, 1.55, -.3, 1.9, .06, .8, "#2a2a3a", 0, -.9, 0); for(const s of [-1, 1]) cyl(P, s * .8, 0, .1, .06, .07, .5, "#1a1a2a", 6); }
    { const P = M("table"); cyl(P, 0, 0, 0, .1, .14, .72, "#8a5a3a", 7); cyl(P, 0, .72, 0, .9, .9, .07, "#e8d8c0", 14); for(let i = 0; i < 3; i++){ const a = i / 3 * TAU; cyl(P, cs(a) * .5, .79, sn(a) * .5, .08, .06, .1, "#ffffff", 7); } cyl(P, 0, .79, 0, .12, .14, .18, "#ff9ac0", 8); }
    // ---- きせつの かざり（ハロウィン／クリスマス）----
    { const P = M("santa", 1); cute(P, "#f4f8ff"); cyl(P, 0, 1.52, 0, .3, .4, .14, "#ffffff", 12); cyl(P, 0, 1.64, 0, 0, .34, .62, "#e83a3a", 10); sph(P, .05, 2.28, 0, .1, "#ffffff", 1, 6); }
    { const P = M("witch", 1); cute(P, "#f2ecff"); cyl(P, 0, 1.5, 0, .62, .62, .06, "#241638", 14); cyl(P, 0, 1.55, 0, 0, .38, .8, "#2a1a40", 10); box(P, 0, 1.58, 0, .74, .1, .74, "#ff8a1a"); }
    { const P = M("xtree"); cyl(P, 0, 0, 0, .14, .18, .5, "#6a4020", 6); for(let i = 0; i < 4; i++) cyl(P, 0, .45 + i * .55, 0, .1 + (3 - i) * .02, .9 - i * .17, .75, i % 2 ? "#1f8a46" : "#2aa058", 9);
        for(let i = 0; i < 9; i++){ const a = i * 2.4, h = .6 + i * .22, r = Math.max(.2, .82 - h * .3); sph(P, cs(a) * r, h, sn(a) * r, .08, ["#ff4a5a", "#ffd24a", "#5ac8ff"][i % 3], 1, 5); } sph(P, 0, 2.78, 0, .17, "#ffe27a", 1, 6); }
    { const P = M("gift"); box(P, 0, 0, 0, .7, .55, .7, "#d83a4a"); box(P, 0, 0, 0, .74, .56, .12, "#ffd24a"); box(P, 0, 0, 0, .12, .57, .74, "#ffd24a"); box(P, -.14, .55, 0, .26, .1, .1, "#ffd24a", 0, 0, .5); box(P, .14, .55, 0, .26, .1, .1, "#ffd24a", 0, 0, -.5); }
    { const P = M("slab"); box(P, 0, 0, 0, 1, 1, 1, "#3a2a46"); }
    { const P = M("slabg"); box(P, 0, 0, 0, 1, 1, 1, "#d8b040"); }
    { const P = M("slabr"); box(P, 0, 0, 0, 1, 1, 1, "#7a1a34"); }
    { const P = M("pdoor"); box(P, 0, 0, 0, 2.2, 3.4, .2, "#2a1c34"); box(P, 0, .15, .12, 1.9, 3.1, .06, "#4a3458"); box(P, 0, .5, .16, 1.4, 2.4, .05, "#d8b040"); box(P, 0, .6, .19, 1.3, 2.2, .04, "#2a1c34"); }
    // ---- のりば と ゴーストカー（2026-12-21：とびらの さきに のりばを つくり、あるいて のりこむ）----
    //  ゴーストカー：ぜんが +z、 げんてんは のっている 人の め の まうえ（ゆかは y=0、 め は 1.42m）
    { const P = M("car"); box(P, 0, .06, .1, 1.5, .14, 3.3, "#241830"); box(P, 0, .3, -.5, 1.3, .24, 1.0, "#7a1a34"); box(P, 0, .5, -1.0, 1.3, .78, .16, "#7a1a34"); box(P, 0, 1.2, -1.02, 1.0, .22, .1, "#d8b040");
        for(const s of [-1, 1]){ box(P, s * .72, .2, .1, .12, .66, 2.9, "#3a2a46"); box(P, s * .72, .84, .1, .16, .06, 2.9, "#9a7a30"); box(P, s * .72, .2, 1.0, .14, .5, .5, "#9a7a30"); }
        box(P, 0, .2, 1.5, 1.5, .44, 1.0, "#2a1c36"); box(P, 0, .62, 1.5, 1.5, .03, 1.0, "#6a5226"); box(P, 0, .2, 2.0, 1.56, .5, .1, "#d8b040");
        sph(P, 0, 1.0, 1.7, .3, "#f4f8ff", 1.12, 9); for(const s of [-1, 1]){ sph(P, s * .11, 1.06, 1.97, .05, "#1a1a30", 1.2, 6); sph(P, s * .2, .96, 1.94, .06, "#ffa0b8", .6, 6); } box(P, 0, .93, 1.99, .1, .03, .03, "#1a1a30");
        for(const s of [-1, 1]) for(const z of [-.7, 1.2]) cyl(P, s * .6, 0, z, .17, .17, .12, "#14101e", 8); }
    { const P = M("bar"); for(const s of [-1, 1]) box(P, s * .46, -.04, -.62, .08, .08, .64, "#d8b040"); box(P, 0, -.1, -.64, 1.0, .16, .14, "#d8b040"); box(P, 0, -.13, -.6, .9, .12, .1, "#7a1a34"); sph(P, 0, 0, 0, .06, "#d8b040", 1, 5); }
    { const P = M("trk"); box(P, 0, 0, 0, 1, 1, 1, "#4a4458"); }
    { const P = M("rail"); box(P, 0, 0, 0, 1, 1, 1, "#c8c0d8"); }
    { const P = M("arch"); for(const s of [-1, 1]){ box(P, s * 3.2, 0, 0, 1.2, 5.0, 1.2, "#3a2a46"); box(P, s * 3.2, 4.8, 0, 1.5, .3, 1.5, "#d8b040"); box(P, s * 3.2, .0, 0, 1.5, .3, 1.5, "#d8b040"); } box(P, 0, 4.7, 0, 8.0, 1.0, 1.2, "#3a2a46"); box(P, 0, 5.6, 0, 8.4, .22, 1.4, "#d8b040"); sph(P, 0, 5.0, .55, .75, "#f4f8ff", 1.1, 10); for(const s of [-1, 1]){ sph(P, s * .27, 5.12, 1.16, .12, "#1a1a30", 1.2, 6); } box(P, 0, 4.78, 1.22, .3, .06, .06, "#1a1a30"); }
    { const P = M("wisp"); sph(P, 0, 0, 0, .22, "#9affd8", 1.5, 7); sph(P, 0, .32, 0, .12, "#c8fff0", 1.4, 6); }
    // ---- おやしき ツアー（10の おへや）の ざいりょう（2026-12-06）----
    for(const [n, c] of [["s_wood", "#5a3a28"], ["s_blue", "#26305a"], ["s_green", "#24402e"], ["s_cream", "#cdbd9c"], ["s_stone", "#4a4658"], ["f_wood", "#6a4a30"], ["f_marble", "#b8b0c4"], ["f_blue", "#1a2448"], ["f_green", "#1f3a2c"], ["f_grass", "#2a5a34"], ["s_night", "#0c1030"], ["f_snow", "#dce8f4"], ["s_ink", "#16121e"]]){ const P = M(n); box(P, 0, 0, 0, 1, 1, 1, c); }
    { const P = M("shelf"); box(P, 0, 0, 0, 2.6, 3.6, .55, "#4a2e1c"); for(let r = 0; r < 4; r++){ box(P, 0, .25 + r * .85, .06, 2.4, .08, .5, "#6a4a30"); let x = -1.1; for(let k = 0; k < 9; k++){ const w = .16 + ((k * 7 + r * 3) % 4) * .04; box(P, x + w / 2, .33 + r * .85, .1, w, .56 + ((k + r) % 3) * .06, .36, ["#8a2a2a", "#2a5a8a", "#2a7a4a", "#caa030", "#6a3a8a", "#a85a2a"][(k + r * 2) % 6]); x += w + .02; } } }
    { const P = M("clock"); box(P, 0, 0, 0, 1.0, 3.4, .7, "#4a2e1c"); box(P, 0, 2.3, .36, .8, .8, .04, "#fff6d8"); sph(P, 0, 2.7, .38, .06, "#222222", 1, 5); box(P, 0, .3, .36, .5, 1.5, .04, "#2a1a10"); cyl(P, 0, 3.4, 0, .5, .56, .16, "#caa850", 8); }
    { const P = M("mirror"); box(P, 0, 0, 0, 1.9, 2.9, .16, "#caa850"); box(P, 0, .15, .06, 1.6, 2.6, .08, "#a8d4f0"); box(P, 0, 2.75, .02, .8, .22, .18, "#caa850"); }
    { const P = M("cauldron"); cyl(P, 0, .4, 0, .95, .72, .9, "#1a1a22", 14); cyl(P, 0, 1.28, 0, 1.0, 1.0, .12, "#1a1a22", 14); cyl(P, 0, 1.24, 0, .86, .86, .06, "#7aff9a", 14); for(let i = 0; i < 3; i++){ const a = i / 3 * TAU + .5; cyl(P, cs(a) * .6, 0, sn(a) * .6, .1, .08, .45, "#2a2a30", 6); } }
    { const P = M("stairs"); for(let i = 0; i < 8; i++) box(P, 0, i * .28, -i * .42, 3.6, .28 * (1), .42, i % 2 ? "#7a1a34" : "#8a2a44"); }
    { const P = M("ltable"); box(P, 0, .78, 0, 1, .09, 1, "#e8d8c0"); for(const sx of [-.45, .45]) for(const sz of [-.4, .4]) cyl(P, sx, 0, sz, .04, .05, .78, "#6a4a30", 6); }
    { const P = M("plate"); cyl(P, 0, 0, 0, .3, .26, .05, "#ffffff", 10); sph(P, 0, .1, 0, .14, "#ffd890", .8, 7); }
    { const P = M("cup"); cyl(P, 0, 0, 0, .1, .07, .17, "#ffffff", 8); box(P, .12, .06, 0, .08, .02, .02, "#ffffff"); }
    { const P = M("cake"); cyl(P, 0, 0, 0, .7, .75, .4, "#ffe0ec", 12); cyl(P, 0, .4, 0, .5, .54, .34, "#ff9ac0", 12); cyl(P, 0, .74, 0, .3, .34, .28, "#fff2cc", 12); for(let i = 0; i < 5; i++){ const a = i / 5 * TAU; cyl(P, cs(a) * .2, 1.02, sn(a) * .2, .03, .03, .2, "#ffffff", 5); } }
    { const P = M("pot"); cyl(P, 0, 0, 0, .13, .17, .3, "#d8f0ff", 8); cyl(P, 0, .3, 0, .05, .05, .12, "#d8f0ff", 6); }
    { const P = M("pillar"); cyl(P, 0, 0, 0, .42, .46, 4.8, "#d8d0c0", 10); cyl(P, 0, 0, 0, .6, .6, .2, "#caa850", 10); cyl(P, 0, 4.6, 0, .6, .6, .2, "#caa850", 10); }
    { const P = M("fountain"); cyl(P, 0, 0, 0, 1.9, 2.0, .5, "#b8b0c4", 16); cyl(P, 0, .5, 0, 1.6, 1.6, .06, "#6ac8ff", 16); cyl(P, 0, .5, 0, .2, .28, 1.2, "#b8b0c4", 8); cyl(P, 0, 1.7, 0, .7, .24, .14, "#b8b0c4", 10); }
    { const P = M("snowman"); sph(P, 0, .55, 0, .6, "#ffffff", 1, 10); sph(P, 0, 1.4, 0, .44, "#ffffff", 1, 10); sph(P, 0, 2.05, 0, .32, "#ffffff", 1, 9); sph(P, 0, 2.05, .3, .05, "#ff8a1a", 1.8, 5); for(const s of [-1, 1]) sph(P, s * .12, 2.14, .28, .04, "#111111", 1, 4); cyl(P, 0, 2.3, 0, .2, .26, .34, "#1a1a2a", 8); cyl(P, 0, 2.3, 0, .36, .36, .04, "#1a1a2a", 8); }
    { const P = M("lamp"); cyl(P, 0, 0, 0, .06, .09, 2.4, "#2a2a3a", 6); box(P, 0, 2.4, 0, .34, .4, .34, "#ffe8a0"); cyl(P, 0, 2.8, 0, 0, .3, .2, "#2a2a3a", 4); }
    { const P = M("hedge"); sph(P, 0, .6, 0, 1.0, "#2a7a40", .75, 9); sph(P, 1.2, .55, 0, .85, "#2f8a48", .75, 9); sph(P, -1.2, .55, 0, .85, "#2a7a40", .75, 9); }
    { const P = M("gtree"); cyl(P, 0, 0, 0, .22, .3, 2.2, "#5a3a20", 6); sph(P, 0, 3.0, 0, 1.4, "#2a7a40", 1, 9); sph(P, .7, 2.5, .3, 1.0, "#2f8a48", 1, 8); }
    { const P = M("bigclockface"); cyl(P, 0, 0, 0, 1.7, 1.7, .16, "#caa850", 20); cyl(P, 0, .02, 0, 1.5, 1.5, .18, "#fff6d8", 20); }
    { const P = M("curtain"); for(let i = 0; i < 6; i++) box(P, -1.25 + i * .5, 0, 0, .46, 3.6, .2 + (i % 2) * .1, i % 2 ? "#7a1a34" : "#92284a"); box(P, 0, 3.6, 0, 3.2, .2, .35, "#caa850"); }
    { const P = M("broom"); box(P, 0, 0, 0, 1.9, .07, .07, "#6a4a30"); box(P, .98, -.08, 0, .55, .22, .22, "#caa850"); }
}

// ---- きせつ：ハロウィン（9/1〜10/31）／ふつう／クリスマス（11/1〜12/25）----
export function ghostSeason(g){
    if(g && g._ghSeason) return g._ghSeason;
    const d = dfNow(g), m = d.getMonth() + 1, dd = d.getDate();
    return (m === 9 || m === 10) ? "halloween" : (m === 11 || (m === 12 && dd <= 25)) ? "christmas" : "normal";
}
export const SEASONS = {
    normal: {jp: "普通", ic: "👻", map: {}, ride: null},
    halloween: {jp: "ハロウィン", ic: "🎃", map: {cute: "witch", pink: "witch", blue: "witch"}, ride: {fog: [.12, .05, .12], amb: [.38, .27, .4], c1: [1, .55, .15], c2: [.7, .35, 1]}},
    christmas: {jp: "クリスマス", ic: "🎄", map: {cute: "santa", pink: "santa", blue: "santa", pump: "gift"}, ride: {fog: [.04, .08, .14], amb: [.3, .34, .5], c1: [1, .3, .3], c2: [.3, 1, .5]}}
};
const GH0 = {fog: [.05, .04, .1], amb: [.3, .26, .4]};
export function applySeason(g, ZONES){
    const S = SEASONS[ghostSeason(g)], z = ZONES.ghost; if(!z) return;
    z.fog = (S.ride ? S.ride.fog : GH0.fog).slice(); z.amb = (S.ride ? S.ride.amb : GH0.amb).slice();
}

// ---- 道の ぞいに ならべる かざり（いちど だけ けいさん）----
const LAYS = {};
function layout(p, season){
    const tot = p.total, at = (u) => { const s = u * tot, a = p.at(s), b = p.at(Math.min(tot, s + .6)), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]); return {x: a[0], z: a[2], y: a[1] || 0, yaw, rx: cs(yaw), rz: -sn(yaw), s}; };
    const L = [], put = (u, lat, o) => { const q = at(u), face = o.face === undefined ? 0 : o.face; L.push(Object.assign({s: q.s, x: q.x + q.rx * lat, z: q.z + q.rz * lat, yaw: q.yaw + (lat < 0 ? Math.PI / 2 : -Math.PI / 2) + face, lat}, o)); };
    // はいりぐち：しょくだい と のぞきみ おばけ
    put(.02, -2.3, {m: "cand", sc: 1.15, fl: 1}); put(.02, 2.3, {m: "cand", sc: 1.15, fl: 1}); put(.05, -2.7, {m: "cute", sc: 1.0, peek: 1, bob: .1});
    // かいが（めが うごく）
    put(.1, -3.0, {m: "frame", sc: 1.25, y: .5, eyes: 1}); put(.14, 3.0, {m: "frame", sc: 1.25, y: .5, eyes: 1}); put(.34, 3.3, {m: "frame", sc: 1.25, y: .5, eyes: 1});
    // とぶ ほん ＋ ほんを よむ おばけ
    for(let i = 0; i < 4; i++) put(.17 + i * .012, 1.4 + (i % 2) * .8, {m: "book", sc: .8, y: 1.6 + i * .3, flap: i, fly: 1});
    put(.2, 2.9, {m: "blue", sc: 1.1, bob: .15});
    // パンプキン ならび
    for(let i = 0; i < 4; i++) put(.46 + i * .035, 2.5, {m: "pump", sc: 1.0, face: 0, gl: [1, .55, .15], pm: 1});
    put(.5, -2.4, {m: "pink", sc: 1.05, peek: 1, bob: .1});
    // おちゃかい
    put(.62, -2.4, {m: "table", sc: 1.15, tea: 1}); put(.6, -1.2, {m: "cute", sc: 1.0, bob: .12, turn: 1}); put(.64, -3.6, {m: "pink", sc: 1.0, bob: .12, turn: 1});
    // ひょっこり ばあっ
    put(.74, -2.5, {m: "cute", sc: 1.25, peek: 1}); put(.77, 2.5, {m: "pink", sc: 1.25, peek: 1}); put(.8, -2.6, {m: "blue", sc: 1.2, peek: 1});
    // でぐち：ガイドの モコが おじぎ
    put(.94, 2.3, {m: "butler", sc: 1.35, bow: 1}); put(.97, -2.3, {m: "cand", sc: 1.15, fl: 1}); put(.97, 2.9, {m: "cand", sc: 1.15, fl: 1});
    // きせつの かざり（みちぞいに ならべる）
    if(season === "halloween"){ for(let i = 0; i < 10; i++) put(.07 + i * .09, (i % 2 ? 1 : -1) * 2.9, {m: "pump", sc: 1.5 + (i % 3) * .2, face: 0, gl: i % 2 ? [1, .55, .15] : [.8, .4, 1], pm: 1}); for(let i = 0; i < 6; i++) put(.12 + i * .15, (i % 2 ? -1 : 1) * 3.6, {m: "cand", sc: 1.3, fl: 1}); }
    if(season === "christmas"){ for(let i = 0; i < 10; i++) put(.07 + i * .09, (i % 2 ? 1 : -1) * 3.0, {m: "xtree", sc: 1.3 + (i % 3) * .25, tree: 1, gl: i % 2 ? [1, .3, .3] : [.3, 1, .5]}); for(let i = 0; i < 8; i++) put(.1 + i * .11, (i % 2 ? -1 : 1) * 2.2, {m: "gift", sc: 1.2, gl: [1, .8, .3], gf: 1}); }
    // お正月・冬(1月)・春・夏・秋（ふつうの ひ）：クリスマスと おなじ ばしょに、 きせつの かざり（2026-12-21）
    const per = season.indexOf(":") > 0 ? season.split(":")[1] : null, F = per && FEST[per];
    if(F){ for(let i = 0; i < 10; i++) put(.07 + i * .09, (i % 2 ? 1 : -1) * 3.0, {m: F.tree[0], raw: 1, sc: (1.3 + (i % 3) * .25) * F.tree[1], tw: F.tree[2], gl: F.cols[i % 2]}); for(let i = 0; i < 8; i++) put(.1 + i * .11, (i % 2 ? -1 : 1) * 2.2, {m: F.gift[0], raw: 1, sc: 1.2 * F.gift[1], tw: F.gift[2], gl: F.cols[i % 2], gf: 1}); }
    return L;
}

export function ghostDyn(g, R, D, T){
    const p = g.paths && g.paths.ghost; if(!p) return;
    const SN = ghostSeason(g), SE = SEASONS[SN], PER = festPer(g, SN), SK = PER ? SN + ":" + PER : SN, LAY = LAYS[SK] || (LAYS[SK] = layout(p, SK));
    const tot = p.total, s0 = R.s || 0, cam = g.camPos(), eyeYaw = (q) => Math.atan2(cam[0] - q.x, cam[2] - q.z);
    const glow = (x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a}), wc = SE.ride ? SE.ride.c2 : [.4, 1, .85];
    // ひろまの まんなか：ワルツ・ピアノ・シャンデリア
    const cx = 79 + GO[0], cz = 27.6 + GO[1], ctr = Math.hypot(cam[0] - cx, cam[2] - cz);
    if(ctr < 17){
        for(let i = 0; i < 3; i++){ const a = T * .55 + i * TAU / 3, r = 2.5; for(let k = 0; k < 2; k++){ const aa = a + k * .42, rr = r + k * .15, ym = ["cute", "pink", "blue"][(i + k) % 3];
                D.push({m: GT + ym, x: cx + cs(aa) * rr, y: .35 + sn(T * 2.4 + i + k * 2) * .22, z: cz + sn(aa) * rr, yaw: -aa + (k ? Math.PI : 0) + Math.PI, sx: 1.05, sy: 1.05, sz: 1.05, rx: sn(T * 2.4 + k) * .06}); } }
        D.push({m: GT + "piano", x: cx, y: 0, z: cz + .2, yaw: 0, sx: 1.1, sy: 1.1, sz: 1.1});
        for(let k = 0; k < 8; k++) glow(cx - .8 + (k % 4) * .5, 1.5 + ((T * 1.2 + k * .4) % 2.4), cz + .2 + sn(k + T) * .4, .35, [.8, .95, 1], .8 - ((T * 1.2 + k * .4) % 2.4) / 3);   // ピアノの おとの きらきら
        D.push({m: GT + "chand", x: cx, y: 4.6 + sn(T * .8) * .06, z: cz, sx: 1.3, sy: 1.3, sz: 1.3, rx: sn(T * .7) * .03});
        for(let i = 0; i < 10; i++){ const a = i / 10 * TAU, f = .8 + .2 * sn(T * 9 + i * 2.3); glow(cx + cs(a) * 1.66, 5.0, cz + sn(a) * 1.66, .9 * f, [1, .8, .4], .9); }
        glow(cx, 4.2, cz, 9, [1, .85, .5], .1);
    }
    // みちぞいの かざり
    for(const it of LAY){
        const ds = it.s - s0; if(ds < -7 || ds > 20) continue;
        const near = clamp(1 - Math.abs(ds) / 6, 0, 1), sc = it.sc || 1, y0 = (it.y || 0);
        let y = y0, yaw = it.yaw, ex = 1, sy = sc, rx = 0;
        if(it.bob) y += .15 + sn(T * 1.6 + it.s) * it.bob;
        if(it.fly) y += sn(T * 2 + it.s) * .2;
        if(it.turn) yaw = eyeYaw(it);
        if(it.peek){ const k = clamp(1 - Math.abs(ds - 1.5) / 5, 0, 1), up = k * k * (3 - 2 * k); sy = sc * (.15 + .85 * up); y = y0 - (1 - up) * .5; yaw = eyeYaw(it); ex = up; }
        if(it.bow){ rx = (ds < 6 ? .5 * clamp((6 - ds) / 4, 0, 1) : 0) * -1; yaw = eyeYaw(it); }
        if(it.flap !== undefined){ rx = sn(T * 9 + it.flap) * .3; yaw = it.yaw + T * .8 + it.flap; }
        if(ex > 0.05) D.push({m: it.raw ? it.m : GT + (SE.map[it.m] || it.m), x: it.x, y, z: it.z, yaw, sx: sc, sy, sz: sc, rx});
        const nx = sn(it.yaw), nz = cs(it.yaw), rxv = cs(it.yaw), rzv = -sn(it.yaw);
        if(it.fl){ const f = .75 + .25 * sn(T * 11 + it.s * 3); for(let q = -2; q <= 2; q++) glow(it.x + rxv * q * .24 * sc, y0 + 1.42 * sc, it.z + rzv * q * .24 * sc, .55 * f, [1, .75, .3], .95); glow(it.x, y0 + 1.4 * sc, it.z, 3.2, [1, .75, .4], .16); }
        if(it.gl && it.pm) glow(it.x, y0 + .45, it.z, 1.5 * (.85 + .15 * sn(T * 5 + it.s)), it.gl, .55);
        if(it.eyes){ const k = sn(T * .9 + it.s) * .26; for(const sd of [-1, 1]) glow(it.x + nx * .25 + rxv * (sd * .2 + k) * sc, y0 + 1.32 * sc, it.z + nz * .25 + rzv * (sd * .2 + k) * sc, .3, [1, .98, .7], .95); }
        if(it.tea) for(let k = 0; k < 6; k++){ const a = k / 6 * TAU; glow(it.x + cs(a) * .5, .98 + ((T * .6 + k * .3) % 1.2), it.z + sn(a) * .5, .3, [1, 1, 1], .35 * (1 - ((T * .6 + k * .3) % 1.2) / 1.2)); }
        if(it.peek && ex > .5) glow(it.x, y + .9 * sc, it.z, 2.4, [.8, .95, 1], .12);
        if(it.tree){ const f = .6 + .4 * sn(T * 4 + it.s * 2); glow(it.x, y0 + 2.9 * sc, it.z, 1.4, [1, .9, .4], .9); for(let q = 0; q < 6; q++){ const a = q / 6 * TAU + it.s; glow(it.x + cs(a) * .6 * sc, y0 + (.8 + q * .3) * sc, it.z + sn(a) * .6 * sc, .42, q % 2 ? it.gl : [1, .85, .4], .9 * (q % 2 ? f : 1 - f * .5)); } }
        if(it.gf) glow(it.x, y0 + .4, it.z, 1.5, it.gl, .3);
        if(it.tw){ const f = .7 + .3 * sn(T * 3 + it.s * 2); glow(it.x, y0 + it.tw * sc, it.z, 1.3 * f, it.gl, .55); }
    }
    // ひとだま（あおい ほのお）が ふわふわ
    for(let i = 0; i < 6; i++){ const u = ((T * .018 + i / 6) % 1) * tot, a = p.at(u), a2 = p.at(Math.min(tot, u + .5)), yaw = Math.atan2(a2[0] - a[0], a2[2] - a[2]), lat = (i % 2 ? 1 : -1) * (1.2 + .6 * sn(T + i)), x = a[0] + cs(yaw) * lat, z = a[2] - sn(yaw) * lat, y = 1.3 + sn(T * 1.3 + i * 2) * .5;
        if(Math.abs(u - s0) < 16){ D.push({m: GT + "wisp", x, y, z, yaw: T + i, sx: 1.1, sy: 1.1 + sn(T * 6 + i) * .15, sz: 1.1}); glow(x, y + .1, z, 1.7, wc, .35); for(let q = 1; q <= 4; q++) glow(x - sn(yaw) * q * .3, y - q * .05, z - cs(yaw) * q * .3, .5 - q * .08, wc, .4 - q * .08); } }
    if(PER){ const F = FEST[PER]; for(let k = 0; k < 40; k++){ const r = ((k * 37) % 100) / 100, x = cam[0] + ((k * 53) % 19) - 9.5, z = cam[2] + ((k * 29) % 19) - 9.5, f = F.fall > 0 ? (T * (.25 + r * .3) * F.fall + r) % 1 : 1 - ((T * (.2 + r * .2) * -F.fall * 2 + r) % 1); glow(x + sn(T + k) * .3, 4.2 - f * 4, z, .22 + r * .12, k % 3 ? F.flake : F.cols[k % 2], .8 * sn(f * 3.14)); } }
    if(SN === "christmas") for(let k = 0; k < 60; k++){ const r = ((k * 37) % 100) / 100, x = cam[0] + ((k * 53) % 19) - 9.5, z = cam[2] + ((k * 29) % 19) - 9.5, f = (T * (.25 + r * .3) + r) % 1; glow(x + sn(T + k) * .3, 4.2 - f * 4.2, z, .2 + r * .12, [1, 1, 1], .85 * sn(f * 3.14)); }
    if(SN === "halloween") for(let k = 0; k < 18; k++){ const r = ((k * 37) % 100) / 100, a = k / 18 * TAU + T * .1; glow(cam[0] + cs(a) * (3 + r * 3), 1.4 + sn(T * .8 + k) * .8, cam[2] + sn(a) * (3 + r * 3), .5, k % 2 ? [1, .55, .15] : [.75, .4, 1], .55); }
    // ただよう ほこりの ひかり・ゆかの きり
    for(let k = 0; k < 24; k++){ const r = ((k * 37) % 100) / 100, x = cam[0] + ((k * 53) % 17) - 8.5, z = cam[2] + ((k * 29) % 17) - 8.5; glow(x, .5 + ((T * .15 + r) % 1) * 3.2, z, .22, [.8, .9, 1], .35); }
    for(let k = 0; k < 7; k++){ const a = k / 7 * TAU + T * .05; glow(cam[0] + cs(a) * 5, .35, cam[2] + sn(a) * 5, 5.5, [.55, .6, .8], .14); }
}
