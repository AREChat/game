// ===== 「デビルバイト」の 絵：夜の 街・残業の 会社・電話の 部屋・カフェ・朝の 駅前・山道・古い 洋館・吹き抜けの 階段・地下室・森の 墓地・崖・警察署（ぜんぶ この ゲームの オリジナル。虫・くもの巣は 出さない）=====
//  こわい 場面は「かげ・あかり・ものの かたち」で あらわし、血や けがの こまかい 描写は しない。 どの かざりも「みちから 4.6m いじょう はなして」おく。
import {TAU} from "./df-xlib.js";
import {P, ZC, IMGS, FACES} from "./df-x-devil-plan.js";
import {makeArt, mixc} from "./df-x-story-art.js";
const {plan, pos, screenAt} = P;
export const COL = {
    gate: ["#2a2e50", "#161830", "#8ab0ff", "#ffd27a"], transfer: ["#c0c6d2", "#707888", "#6ac8ff", "#ffd27a"], chaos: ["#4a4468", "#262238", "#ffd27a", "#8affc8"],
    study: ["#d8b890", "#8a6a4a", "#ffd27a", "#8ac8a0"], dad: ["#e8eef4", "#a8b4c0", "#ffd27a", "#5ac8ff"], timeslip: ["#14301e", "#08140c", "#8ac8a0", "#c8d8ff"], street: ["#6a5a52", "#342a28", "#c89a6a", "#a8c8ff"],
    cliff: ["#5a4648", "#2a1e22", "#ffb86a", "#c8d0e8"], lab: ["#3a4052", "#181c28", "#8ab0ff", "#ffd8a0"], genius: ["#4a5048", "#20241e", "#c8d8e8", "#ffd27a"], plan: ["#3a3c4a", "#181a24", "#ff9a7a", "#8ab0ff"],
    tunnel: ["#102018", "#060c08", "#c8e0ff", "#8ac8a0"], auth: ["#2a2e3a", "#10121a", "#a8c0e8", "#ffd8a0"], victory: ["#2a2640", "#120f22", "#ff6a6a", "#6ab0ff"], home: ["#dce4ee", "#9aa6b8", "#6ac8ff", "#ffd27a"], farewell: ["#4a4a6a", "#262640", "#ffc890", "#8ab0ff"], reveal: ["#2a2a44", "#121224", "#c8a8ff", "#ff8a8a"]
};
export const ART = makeArt({P, id: "devil", seed: 90913, imgs: IMGS.concat(FACES), memImgs: ["db_t0", "db_01", "db_03", "db_04", "db_06", "db_07", "db_02", "db_05", "db_11", "db_14", "db_16", "db_17"]});

export function buildModels(K){
    const {box, sph, cyl} = K.h;
    // にんぎょう：足もとが げんてん。 ふく・かみ・かおの いろを かえて つくる
    const doll = (name, o) => { const Q = K.h.model(name).prims, s = o.s || 1;
        for(const sx of [-1, 1]) cyl(Q, sx * .11 * s, 0, 0, .085 * s, .095 * s, .52 * s, o.pants, 8);
        cyl(Q, 0, .5 * s, 0, .2 * s, .3 * s, .56 * s, o.top, 10);
        for(const sx of [-1, 1]){ cyl(Q, sx * .29 * s, .56 * s, 0, .05 * s, .07 * s, .46 * s, o.top, 6); sph(Q, sx * .29 * s, .55 * s, 0, .065 * s, o.skin || "#f4d4bc", 1, 6); }
        sph(Q, 0, 1.28 * s, 0, .25 * s, o.skin || "#f4d4bc", 1.04, 10); sph(Q, 0, 1.36 * s, -.04 * s, .27 * s, o.hair, .92, 10);
        for(const sx of [-1, 1]) sph(Q, sx * .08 * s, 1.27 * s, .235 * s, .028 * s, "#2a2028", 1, 5);
        if(o.dark){ for(const sx of [-1, 1]) box(Q, sx * .085 * s, 1.215 * s, .238 * s, .075 * s, .022 * s, .01 * s, "#9a8a9a"); }   // 目の 下の くま
        if(o.grin){ box(Q, 0, 1.15 * s, .235 * s, .17 * s, .022 * s, .012 * s, "#2a1418"); for(const sx of [-1, 1]) box(Q, sx * .09 * s, 1.17 * s, .23 * s, .03 * s, .022 * s, .012 * s, "#2a1418", 0, 0, sx * .8); }
        if(o.tie){ box(Q, 0, .66 * s, .26 * s, .07 * s, .34 * s, .012 * s, o.tie); box(Q, 0, 1.0 * s, .2 * s, .2 * s, .05 * s, .06 * s, "#f4f6fa"); }
        if(o.hood){ sph(Q, 0, 1.08 * s, -.18 * s, .2 * s, o.top, .8, 8); box(Q, 0, .96 * s, .25 * s, .04 * s, .2 * s, .02 * s, "#d8d8e0"); }
        if(o.blanket){ cyl(Q, 0, .34 * s, 0, .3 * s, .44 * s, .72 * s, o.blanket, 10); }
        if(o.coat){ cyl(Q, 0, .3 * s, 0, .24 * s, .36 * s, .6 * s, o.coat, 10); }
        if(o.cap){ cyl(Q, 0, 1.48 * s, 0, .2 * s, .25 * s, .12 * s, o.cap, 10); box(Q, 0, 1.48 * s, .22 * s, .26 * s, .03 * s, .14 * s, o.cap); if(o.badge) sph(Q, 0, 1.55 * s, .22 * s, .04 * s, "#ffd24a", 1, 6); }
        if(o.hat){ cyl(Q, 0, 1.52 * s, 0, .36 * s, .36 * s, .04 * s, o.hat, 14); cyl(Q, 0, 1.55 * s, 0, .2 * s, .22 * s, .32 * s, o.hat, 12); }
        if(o.mask){ box(Q, 0, 1.12 * s, .2 * s, .3 * s, .12 * s, .08 * s, o.mask); }
        if(o.glasses){ for(const sx of [-1, 1]){ const x = sx * .088 * s; for(const y of [1.232, 1.308]) box(Q, x, y * s, .262 * s, .11 * s, .012 * s, .012 * s, "#2a3050"); for(const d of [-.055, .055]) box(Q, x + d * s, 1.232 * s, .262 * s, .012 * s, .088 * s, .012 * s, "#2a3050"); } box(Q, 0, 1.285 * s, .262 * s, .06 * s, .012 * s, .012 * s, "#2a3050"); }   // 拓也の メガネ（スクリーンの 絵と そろえる）
        return Q; };
    doll("db_takuya", {pants: "#2a3044", top: "#2a3450", hair: "#2a2420", tie: "#6a8ac8", glasses: 1, s: 1.06});
    doll("db_casual", {pants: "#4a5a7a", top: "#8aa0c0", hair: "#2a2420", glasses: 1, s: 1.06});
    doll("db_kenta", {pants: "#2a2a32", top: "#5a6a5a", hood: 1, dark: 1, hair: "#3a2a20", s: 1.08, skin: "#e4ccc0"});
    doll("db_kenta2", {pants: "#1c1c22", top: "#3a3a44", hood: 1, dark: 1, hair: "#2a1e18", s: 1.08, skin: "#d8c8c0"});
    doll("db_mana", {pants: "#18181e", top: "#2a2a32", cap: "#18181e", mask: "#3a3a44", hair: "#141418", s: 1.16});
    doll("db_manb", {pants: "#22201c", top: "#3a342c", hood: 1, mask: "#2a2a30", hair: "#141418", s: 1.14});
    doll("db_manc", {pants: "#1a1e22", top: "#24303a", cap: "#24303a", hair: "#101014", s: 1.2});
    doll("db_det", {pants: "#3a3a44", top: "#f4f6fa", coat: "#8a7458", tie: "#3a5a8a", hair: "#2a2028", s: 1.08});
    doll("db_police", {pants: "#1c2448", top: "#2a3a6a", cap: "#1c2448", badge: 1, hair: "#2a2420", s: 1.08});
    doll("db_blanket", {pants: "#4a5a7a", top: "#8aa0c0", blanket: "#c8b090", hair: "#2a2420", glasses: 1, s: 1.04});
    doll("db_guide", {pants: "#101016", top: "#16161e", hair: "#0c0c10", hat: "#101016", tie: "#8a2a3a", grin: 1, skin: "#e8d0c0", s: 1.24});
    { const Q = K.h.model("db_pc").prims;   // つくえと パソコン
      box(Q, 0, .72, 0, 1.6, .08, .8, "#b8b0a0"); for(const [x, z] of [[-.72, -.33], [.72, -.33], [-.72, .33], [.72, .33]]) box(Q, x, 0, z, .07, .72, .07, "#5a5e68");
      box(Q, 0, .8, -.16, .12, .14, .08, "#3a3e48"); box(Q, 0, .92, -.18, .92, .56, .05, "#20242c"); box(Q, 0, .96, -.15, .82, .46, .01, "#2a4a6a");
      for(let k = 0; k < 5; k++) box(Q, -.18 + (k % 2) * .1, 1.32 - k * .075, -.14, .34 + ((k * 3) % 4) * .08, .026, .005, "#8affc8");
      box(Q, 0, .8, .2, .66, .03, .24, "#c8ccd4"); box(Q, .5, .8, .1, .18, .24, .18, "#8a5a3a"); }
    { const Q = K.h.model("db_cup").prims; cyl(Q, 0, 0, 0, .12, .09, .22, "#f4f0e8", 10); cyl(Q, 0, .19, 0, .105, .105, .02, "#5a3020", 10); box(Q, .13, .06, 0, .05, .1, .03, "#f4f0e8"); }
    { const Q = K.h.model("db_phone").prims; box(Q, 0, 0, 0, .46, .86, .06, "#20242c"); box(Q, 0, .06, .033, .4, .72, .008, "#1a3050"); sph(Q, 0, .56, .045, .09, "#8ac8ff", 1, 10); sph(Q, -.09, .2, .045, .055, "#40c870", 1, 8); sph(Q, .09, .2, .045, .055, "#e85050", 1, 8); }
    { const Q = K.h.model("db_table").prims; cyl(Q, 0, 0, 0, .06, .08, .72, "#5a3a26", 8); cyl(Q, 0, .72, 0, .62, .62, .06, "#a87850", 16); cyl(Q, .18, .78, .08, .09, .07, .16, "#f4f0e8", 8); cyl(Q, -.2, .78, -.1, .09, .07, .16, "#f4f0e8", 8); }
    { const Q = K.h.model("db_chair").prims; box(Q, 0, .45, 0, .46, .06, .46, "#7a5034"); box(Q, 0, .5, -.21, .46, .52, .05, "#7a5034"); for(const [x, z] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) box(Q, x, 0, z, .05, .45, .05, "#4a2e1c"); }
    { const Q = K.h.model("db_car").prims;   // 名前の ない オリジナルの 車
      box(Q, 0, .34, 0, 1.8, .62, 3.6, "#3a5a6a"); box(Q, 0, .96, -.15, 1.64, .56, 1.9, "#2a4250"); for(const sx of [-1, 1]) box(Q, sx * .83, 1.04, -.15, .02, .38, 1.6, "#9ac8e8");
      box(Q, 0, 1.02, .81, 1.5, .42, .04, "#9ac8e8", 0, -.3); for(const sx of [-1, 1]) for(const z of [-1.2, 1.2]){ sph(Q, sx * .86, .34, z, .34, "#14141a", 1, 10); sph(Q, sx * .98, .34, z, .15, "#c8ccd4", 1, 8); }
      for(const sx of [-1, 1]) box(Q, sx * .6, .58, 1.81, .34, .2, .02, "#fff4c8"); }
    { const Q = K.h.model("db_pcar").prims;   // 名前の ない パトカー（2026-12-26：警察官の人形 db_police と 名前が 同じで、警察署に パトカーが 立っていた。名前を 分けた）
      box(Q, 0, .34, 0, 1.8, .62, 3.6, "#f4f6fa"); box(Q, 0, .34, 0, 1.82, .3, 3.62, "#20242c"); box(Q, 0, .96, -.15, 1.64, .56, 1.9, "#f4f6fa"); for(const sx of [-1, 1]) box(Q, sx * .83, 1.04, -.15, .02, .38, 1.6, "#6a9ac8");
      box(Q, -.35, 1.52, -.15, .5, .18, .36, "#ff5a5a"); box(Q, .35, 1.52, -.15, .5, .18, .36, "#4a8aff"); for(const sx of [-1, 1]) for(const z of [-1.2, 1.2]){ sph(Q, sx * .86, .34, z, .34, "#14141a", 1, 10); sph(Q, sx * .98, .34, z, .15, "#c8ccd4", 1, 8); } }
    { const Q = K.h.model("db_sink").prims;   // 古い 洗面台（赤い 水）
      box(Q, 0, 0, 0, .34, .82, .34, "#8a8478"); box(Q, 0, .82, .05, 1.1, .26, .72, "#c8c2b4"); box(Q, 0, 1.06, .06, .94, .03, .56, "#a81820"); box(Q, 0, 1.08, -.26, .1, .3, .08, "#8a7a5a"); box(Q, 0, 1.34, -.12, .08, .07, .34, "#8a7a5a"); box(Q, 0, 1.08, .04, .045, .28, .045, "#c01c26"); sph(Q, -.3, 1.1, -.22, .05, "#8a7a5a", 1, 6); sph(Q, .3, 1.1, -.22, .05, "#8a7a5a", 1, 6); }
    { const Q = K.h.model("db_mirror").prims;   // ひびの 入った 鏡
      box(Q, 0, 0, 0, 1.2, 1.3, .06, "#6a4a30"); box(Q, 0, .06, .035, 1.06, 1.18, .01, "#8aa0b8"); for(const [x, y, w, a] of [[-.1, .75, .8, .9], [.12, .55, .6, -.6], [-.2, .45, .4, .2], [.2, .85, .42, -.1]]) box(Q, x, y, .045, w, .012, .004, "#e8f0ff", 0, 0, a); }
    { const Q = K.h.model("db_mop").prims; box(Q, 0, .1, 0, .06, 1.5, .06, "#a88058", 0, 0, .16); box(Q, -.01, 0, 0, .6, .12, .3, "#8a8478"); for(let k = -3; k <= 3; k++) box(Q, k * .08, -.02, .16, .05, .08, .04, "#78726a"); }
    { const Q = K.h.model("db_bucket").prims; cyl(Q, 0, 0, 0, .28, .2, .36, "#6a7a8a", 12); cyl(Q, 0, .3, 0, .26, .26, .03, "#3a4a5a", 12); }
    { const Q = K.h.model("db_blades").prims;   // 布を かけた 台。 下から ぎらりと 光る ものが のぞく
      box(Q, 0, 0, 0, 2.4, .7, 1.1, "#3a1e24"); box(Q, 0, .7, 0, 2.6, .14, 1.3, "#5a2a34"); box(Q, 0, .84, .1, 2.0, .08, .7, "#4a222c"); for(let k = -4; k <= 4; k++) box(Q, k * .25, .78, .66 + (k % 2) * .03, .05, .03, .18, "#d8e4f4"); }
    { const Q = K.h.model("db_bag").prims; sph(Q, 0, .34, 0, .44, "#20222a", .82, 10); sph(Q, 0, .72, 0, .12, "#20222a", 1, 6); box(Q, -.07, .74, 0, .13, .11, .05, "#2c2e38", 0, 0, .7); box(Q, .07, .74, 0, .13, .11, .05, "#2c2e38", 0, 0, -.7); }
    { const Q = K.h.model("db_crate").prims; box(Q, 0, 0, 0, 1.0, .8, .7, "#8a6a48"); box(Q, 0, .8, 0, 1.06, .06, .76, "#6a4a30"); for(const y of [.18, .56]) box(Q, 0, y, .355, 1.0, .08, .01, "#5a3e28"); }
    { const Q = K.h.model("db_emptybox").prims; box(Q, 0, 0, 0, 1.1, .05, 2.0, "#7a5a3a"); for(const sx of [-1, 1]) box(Q, sx * .53, .05, 0, .06, .5, 2.0, "#8a6a48"); for(const sz of [-1, 1]) box(Q, 0, .05, sz * .97, 1.1, .5, .06, "#8a6a48"); box(Q, 1.0, 0, -.2, .1, 1.3, 2.0, "#6a4a30", 0, 0, -.45); }
    { const Q = K.h.model("db_cross").prims; box(Q, 0, 0, 0, .14, 1.3, .14, "#c8b8a0"); box(Q, 0, .86, 0, .7, .13, .13, "#c8b8a0"); box(Q, 0, .5, .08, .34, .16, .03, "#d8d0c0"); }
    { const Q = K.h.model("db_mound").prims; sph(Q, 0, -.05, 0, .9, "#4a3424", .36, 10); sph(Q, .3, .02, .5, .3, "#3a281c", .4, 8); }
    { const Q = K.h.model("db_shovel").prims; box(Q, 0, .34, 0, .07, 1.3, .07, "#8a6a48", 0, 0, .12); box(Q, -.1, 1.62, 0, .3, .07, .07, "#8a6a48", 0, 0, .12); box(Q, .03, 0, 0, .34, .42, .05, "#8a909c", 0, 0, .12); }
    { const Q = K.h.model("db_door").prims; box(Q, -.62, 0, 0, .14, 2.6, .2, "#3a2a20"); box(Q, .62, 0, 0, .14, 2.6, .2, "#3a2a20"); box(Q, 0, 2.6, 0, 1.38, .16, .2, "#3a2a20"); box(Q, -.34, 0, .3, .08, 2.55, 1.06, "#5a4030", .5); box(Q, .18, 0, -.02, .74, 2.55, .02, "#fff4d0"); }
    { const Q = K.h.model("db_papers").prims; for(let k = 0; k < 5; k++) box(Q, ((k * 7) % 5 - 2) * .02, k * .03, ((k * 5) % 3 - 1) * .02, .5, .025, .38, k % 2 ? "#e8f0ff" : "#fffaf0", ((k * 3) % 5 - 2) * .1); box(Q, .34, .02, .2, .3, .02, .2, "#8ac8e8", .3); sph(Q, .28, .05, .2, .05, "#f4d4bc", .4, 6); }
    { const Q = K.h.model("db_envelope").prims; box(Q, 0, 0, 0, .7, .06, .42, "#c8a878"); box(Q, 0, .06, -.05, .5, .01, .06, "#a88858"); for(let k = 0; k < 4; k++) box(Q, .08 + k * .05, .065 + k * .008, .06, .36, .008, .18, "#e8e4d0", .12 * k); }
    { const Q = K.h.model("db_lantern").prims; box(Q, 0, 0, 0, .05, .4, .05, "#3a3020"); box(Q, 0, -.3, 0, .26, .3, .26, "#3a3020"); box(Q, 0, -.27, 0, .2, .24, .2, "#ffd890"); }
    { const Q = K.h.model("db_leaf").prims; box(Q, 0, 0, 0, .16, .012, .1, "#8a9a5a"); box(Q, .06, .004, 0, .08, .012, .06, "#a8884a"); }
    { const Q = K.h.model("db_sheet").prims; box(Q, 0, 0, 0, .34, .008, .46, "#e8e4f4"); for(let k = -2; k <= 2; k++) box(Q, 0, .006, k * .07, .24, .004, .015, "#6a6a80"); }
}
export function buildStage(K){
    const B = ART.base(K, COL, {floor: "#0b0c14", noGround: ["cliff"], noHall: ["gate", "dad", "timeslip", "cliff", "tunnel", "auth", "victory", "home", "farewell", "reveal"]});
    const {S, G, GL, CL, PL, R_, rnd, SS, bx, cy_, sp_, man, figure, ROOM, box, cyl, sph} = B;
    const PYS = [];
    const put = (m, s, lat, y, dyaw, sc) => { const p = pos(s, lat); PYS.push({m, x: p.x, y: p.y + (y || 0), z: p.z, yaw: p.yaw + (dyaw != null ? dyaw : (lat < 0 ? 1.5708 : -1.5708)), sc: sc || 1}); };
    const lamp = (s, lat, c) => { cy_(S, s, lat, 0, .07, .1, 3.2, "#3a3e52", 6); sp_(GL, s, lat, 3.45, .4, c, 1, 7); };
    const block = (s, lat, h, c, lit) => { bx(S, s, lat, 0, 6, h, 7.4, c); bx(S, s, lat, h, 6.6, .5, 8, mixc(c, "#101020", .35)); const sd = lat < 0 ? -1 : 1; for(let r = 0; r < Math.floor((h - 1.4) / 2.5); r++) for(let k = -1; k <= 1; k++) bx(GL, s + k * 2.3, lat - sd * 3.02, 1.3 + r * 2.5, .08, 1.3, 1.5, (k * 5 + r * 3 + (s | 0)) % 4 < (lit == null ? 2 : lit) ? "#ffe2a0" : "#20283e"); };
    const zoneWalls = (z, a, b, lat, h, c, c2, skipFrom) => { for(let s = a - 6; s < b + 12; s += 6) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - (skipFrom || 6)) continue; bx(S, s, sd * lat, 0, .5, h, 6.1, c); bx(S, s, sd * (lat - .3), 0, .06, .6, 6.1, c2); } };
    const wallClock = (s, lat, hh, mm) => { const sd = lat < 0 ? 1 : -1; bx(S, s, lat, 3.4, .12, 1.5, 1.5, "#3a4250"); bx(GL, s, lat + sd * .08, 3.52, .04, 1.26, 1.26, "#fffaf0"); const c = (an, len, w) => { bx(S, s + Math.sin(an) * len / 2 * -sd, lat + sd * .12, 4.15 + Math.cos(an) * len / 2 - len / 2, .03, len, w, "#2a2a36", 0, an * sd, 0); }; c(hh / 12 * TAU, .34, .07); c(mm / 60 * TAU, .5, .05); };
    const pine = (s, lat, h, c) => { cy_(S, s, lat, 0, .16, .26, h * .42, "#3a2a22", 5); for(let k = 0; k < 3; k++) cy_(S, s, lat, h * (.28 + k * .22), .04, h * (.3 - k * .065), h * .3, mixc(c, "#000000", k * .08), 6); };
    const forest = (z, a, b, step, near, far, c) => { let k = 0; for(let s = a; s < b; s += step) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 8 && !z.fast) continue; const h = 5.5 + ((k * 37) % 7) * .6; pine(s + ((k * 13) % 5) * .5, sd * (near + ((k * 29) % 6) * .35), h, c); if(k % 2 === 0) pine(s + 2, sd * (far + ((k * 17) % 7) * .8), h + 2, mixc(c, "#000010", .35)); k++; } };
    // ---- 夜の 街（はじまり）----
    { const z = PL.S0("gate");
        for(let s = z.s0 - 2; s < z.s1 + 10; s += 7.6) for(const sd of [-1, 1]){ if(((s / 7.6) | 0) % 2 === 0) lamp(s + 3.8, sd * 7.0, "#c8d8ff"); if(sd === SS(z) && s > z.sH - 8) continue; block(s, sd * 14, 6.5 + (((s / 7.6) | 0) % 3) * 2.6, ["#343a5a", "#2a3050", "#40385a"][((s / 7.6) | 0) % 3], 1); }
        const q = pos(z.sH + 30, -SS(z) * 24); sph(GL, q.x, q.y + 20, q.z, 3.0, "#d8e4ff", 1, 16);
        for(const q2 of [-1, 1]) cy_(S, z.sH - 2, q2 * 8.8, 0, .22, .28, 5.8, "#3a3460", 8); bx(S, z.sH - 2, 0, 5.8, 18.6, .7, 1.0, "#3a3460"); bx(GL, z.sH - 2, 0, 5.65, 17, .1, .2, "#8ab0ff");
        for(let i = 0; i < 8; i++) man(i, z.s0 + 6 + i * 5.1, (i % 2 ? 1 : -1) * R_(5.6, 7.2)); }
    // ---- 残業の 会社（夜 11時）----
    { const z = PL.S0("transfer"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 14, .04, b - a + 34, "#3a404e");
        zoneWalls(z, a, b, 12.8, 5.8, "#8a92a4", "#545c6e");
        for(let s = a; s < b + 6; s += 6) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; bx(GL, s, q * 12.5, 2.2, .04, 2.4, 4.2, "#1a2446"); for(let k = 0; k < 7; k++) bx(GL, s - 1.8 + k * .6, q * 12.46, 2.5 + ((k * 5) % 4) * .5, .02, .18, .22, k % 3 ? "#ffe2a0" : "#8ab8ff"); }
        let i = 0; for(let s = a - 3; s < b + 8; s += 4.4) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; put("db_pc", s, q * 7.6); if(i++ % 3 === 0) put("db_cup", s + .9, q * 7.2, .8, 0, 1); }
        for(let s = a; s < b + 8; s += 10) bx(GL, s, 0, 5.9, 2.4, .08, 1.0, "#c8d4f0");
        wallClock(z.sH + 9, sd * 12.4, 11, 0);
        put("db_pc", z.sH + 6.6, sd * 5.9, 0, null, 1.25); figure("db_takuya", z.sH + 6, sd * 7.0, .1, 1.3); put("db_cup", z.sH + 7.4, sd * 5.7, 1.0, 0, 1.2); }
    // ---- 金曜日の 電話（拓也の 部屋）----
    { const z = PL.S0("chaos"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 13, .04, b - a + 32, "#3a3250");
        zoneWalls(z, a, b, 12.4, 5.8, "#5a5080", "#342c4e");
        for(let s = a; s < b + 8; s += 12) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; bx(S, s, q * 12.0, 1.6, .1, 2.6, 3.4, "#8a7a9a"); bx(GL, s, q * 11.92, 1.75, .04, 2.3, 3.0, "#20305a"); sp_(GL, s + .7, q * 11.84, 3.5, .3, "#e8f0ff", 1, 10); }
        put("db_phone", z.sH + 10, sd * 7.2, 1.6, null, 3.6); figure("db_casual", z.sH + 6, sd * 5.6, .1, 1.3);
        for(const s of [a + 3, a + 14, z.sH + 16]){ bx(S, s, -sd * 7.4, 0, 1.4, .5, 2.4, "#6a5a88"); bx(S, s, -sd * 7.4, .5, 1.42, .14, 1.7, "#8ab0d8"); bx(S, s - 1.0, -sd * 7.4, .5, .6, .16, .5, "#fffaf0"); }
        for(let i = 0; i < 8; i++){ const q = i % 2 ? sd : -sd; if(q === SS(z) && a + i * 4 > z.sH - 6) continue; put("db_envelope", a + i * 4, q * R_(5.6, 9), .02, R_(0, TAU), 1.1); } }
    // ---- 駅前の カフェ ----
    { const z = PL.S0("study"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 14, .04, b - a + 34, "#9a7452");
        zoneWalls(z, a, b, 12.8, 5.6, "#e8d0ac", "#8a6440");
        for(let s = a - 2; s < b + 8; s += 6.4) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; bx(S, s, q * 12.4, 1.2, .1, 3.0, 4.4, "#6a4a30"); bx(GL, s, q * 12.3, 1.35, .04, 2.7, 4.1, "#bfe4ff"); put("db_table", s + 1.4, q * 8.6, 0, 0, 1.15); put("db_chair", s + .2, q * 8.6, 0, 0, 1.15); put("db_chair", s + 2.6, q * 8.6, 0, Math.PI, 1.15); if(((s / 6.4) | 0) % 3 === 0) man((s | 0) % 6, s + 2.6, q * 9.2); }
        for(let s = a; s < b + 6; s += 8) for(const q of [-1, 1]){ cy_(S, s, q * 5.6, 4.3, .02, .02, 1.6, "#3a2a20", 4); cy_(S, s, q * 5.6, 3.95, .12, .42, .4, "#c86a3a", 10); sp_(GL, s, q * 5.6, 3.9, .16, "#ffe2a0", 1, 6); }
        bx(S, z.sH + 13, sd * 9.8, 0, 1.2, 1.1, 5.0, "#6a4228"); bx(S, z.sH + 13, sd * 9.8, 1.1, 1.36, .1, 5.2, "#a87850"); bx(S, z.sH + 14.5, sd * 10.1, 1.2, .5, .7, .7, "#c8ccd4");
        put("db_table", z.sH + 7, sd * 6.4, 0, 0, 1.25); figure("db_kenta", z.sH + 8.2, sd * 6.4, .1, 1.3); figure("db_casual", z.sH + 5.6, sd * 6.0, .1, 1.3); }
    // ---- 日曜日の 朝の 駅前 ----
    { const z = PL.S0("dad"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 17, .04, b - a + 38, "#b8c0cc");
        for(let s = a - 6; s < b + 14; s += 7.4){ if(!(SS(z) === -sd && s > z.sH - 8)) block(s, -sd * 16, 7 + (((s / 7) | 0) % 3) * 2.4, ["#d8c0a8", "#a8c0d8", "#c8d0b8"][((s / 7) | 0) % 3], 1); lamp(s + 3.6, -sd * 8.6, "#fff0c0"); }
        for(let s = a; s < b + 6; s += 5){ cy_(S, s, sd * 12.6, 0, .18, .2, 4.4, "#8a94a8", 8); } bx(S, (a + b) / 2, sd * 13.6, 4.4, 4.2, .34, b - a + 8, "#5a6a84");
        bx(S, z.sH + 4, sd * 15.6, 0, .8, 8.6, 12, "#c8b8a0"); bx(S, z.sH + 4, sd * 15.1, 6.0, .2, 2.0, 2.0, "#3a4250"); bx(GL, z.sH + 4, sd * 14.98, 6.1, .06, 1.8, 1.8, "#fffaf0"); bx(S, z.sH + 4, sd * 14.92, 7.0, .04, .12, .12, "#2a2a36"); bx(S, z.sH + 3.7, sd * 14.92, 7.0, .04, .09, .6, "#2a2a36"); bx(S, z.sH + 4, sd * 14.92, 6.45, .04, .62, .07, "#2a2a36", 0, .52, 0);
        for(let s = a - 4; s < b + 12; s += 9){ cy_(S, s, sd * 8.6, 0, .14, .2, 1.8, "#5a3a26", 6); sp_(S, s, sd * 8.6, 2.6, 1.1, "#6aa858", 1, 9); }
        put("db_car", z.sH + 10, sd * 7.6, 0, 0, 1.25); figure("db_kenta", z.sH + 7, sd * 5.8, .1, 1.3); figure("db_casual", z.sH + 5.4, sd * 5.6, .1, 1.3);
        for(let i = 0; i < 6; i++) man(i + 2, a + 1 + i * 3.4, -sd * R_(5.8, 7.4));
        const sun = pos(b + 40, sd * 12); sph(GL, sun.x, sun.y + 15, sun.z, 4.0, "#fff2b0", 1, 16);
        for(let i = 0; i < 16; i++){ const an = rnd() * TAU, r = 60 + rnd() * 70, q = pos(z.sH, 0); sph(CL, q.x + Math.cos(an) * r, q.y + 16 + rnd() * 16, q.z + Math.sin(an) * r, 7 + rnd() * 7, "#ffffff", .3, 7); } }
    // ---- 山道を 走る（森）／扉の 外へ 走る（森）----
    for(const id of ["timeslip", "tunnel"]){ const z = PL.S0(id);
        forest(z, z.s0 + 2, z.s1 + 10, id === "timeslip" ? 5.2 : 4.6, id === "timeslip" ? 7.0 : 5.6, 12.5, id === "timeslip" ? "#24503a" : "#1a3428");
        for(let s = z.s0 + 4; s < z.s1 + 6; s += 9){ for(const q of [-1, 1]){ bx(S, s, q * 5.0, 0, .1, .9, .1, "#c8c4b8"); bx(GL, s, q * 5.0, .78, .12, .12, .12, id === "timeslip" ? "#ffd27a" : "#c8e0ff"); } }
        if(id === "tunnel") for(let s = z.s0 + 10, k = 0; s < z.s1; s += 11, k++){ bx(S, s, 0, 5.2 + (k % 2) * .6, 13, .2, .3, "#3a2a20", .2 - (k % 3) * .2, 0, (k % 2 ? .06 : -.06)); }
        else put("db_car", z.sH + 22, -SS(z) * 6.6, 0, 0, 1.2); }
    // ---- 森の 奥の 洋館（中）----
    { const z = PL.S0("street"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 13, .04, b - a + 36, "#3a2c24");
        for(let s = a - 6; s < b + 12; s += 6) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; bx(S, s, q * 11.8, 0, .5, 6.0, 6.1, "#6a5a52"); bx(S, s, q * 11.5, 0, .06, 1.4, 6.1, "#4a3428"); for(let k = -2; k <= 2; k++) bx(S, s + k * 1.2, q * 11.52, 1.4, .02, 4.4, .06, "#7a6a60");
            const n = (s / 6) | 0; if(n % 2){ bx(S, s, q * 11.45, 2.2, .08, 2.4, 2.2, "#3a2a20"); bx(GL, s, q * 11.4, 2.32, .02, 2.14, 1.96, "#1c2c52"); bx(S, s - .2, q * 11.36, 2.4, .02, 1.8, .08, "#3a2a20", 0, 0, 0); bx(S, s + .34, q * 11.36, 3.2, .02, .9, .5, "#10141e", 0, .7, 0); } else bx(S, s + ((n % 3) - 1), q * 11.46, 1.6 + (n % 3) * .8, .02, 1.2 + (n % 2) * .8, .9, "#2a2220"); }
        for(let s = a - 2; s < b + 8; s += 9){ put("db_lantern", s, (((s / 9) | 0) % 2 ? 1 : -1) * 5.4, 4.6, 0, 1.3); }
        for(let i = 0; i < 16; i++){ const q = i % 2 ? sd : -sd; if(q === SS(z) && a + i * 2.2 > z.sH - 6) continue; bx(S, a - 2 + i * 2.2, q * R_(5.4, 10), .02, .5 + rnd() * .8, .06 + rnd() * .1, .2 + rnd() * .5, "#5a4434", R_(0, 3)); }
        put("db_mirror", z.sH + 8.4, sd * 8.2, 1.5, null, 1.5); put("db_sink", z.sH + 8.4, sd * 7.2, 0, null, 1.4);
        put("db_bucket", z.sH + 10.4, sd * 6.4, 0, 0, 1.3); put("db_mop", z.sH + 11.2, sd * 7.4, 0, null, 1.3);
        figure("db_casual", z.sH + 6.4, sd * 5.7, .1, 1.3); figure("db_kenta", z.sH + 13.6, sd * 9.0, .1, 1.3);
        put("db_door", z.sH + 15.5, sd * 10.6, 0, null, 1.4); }
    // ---- 吹き抜けの 階段（上へ 上へ）----
    { const z = PL.S0("cliff"), Hc = pos(z.sH, 0).y, sd = -SS(z);
        for(let s = z.s0 + 10; s < z.s1 + 4; s += 2.6){ const p = pos(s, 0); if(p.y < 1.6) continue; bx(S, s, 0, -.34, 9.0, .3, 2.7, ((s / 2.6) | 0) % 2 ? "#5a3a2a" : "#6a4632");
            for(const q of [-1, 1]){ bx(S, s, q * 4.6, .95, .16, .12, 2.7, "#8a6a48"); if(((s / 2.6) | 0) % 2 === 0) cy_(S, s, q * 4.6, 0, .05, .06, .96, "#6a4a32", 5); } }
        for(let s = z.s0 + 8; s < z.s1 + 8; s += 8) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 8) continue; const p = pos(s, 0), o = pos(s, q * 13.6); box(S, o.x, -1, o.z, .6, p.y + 9, 8.1, "#4a383c", o.yaw);
            for(let y = 3; y < p.y + 6; y += 6.5){ const e = pos(s, q * 13.2); box(S, e.x, y, e.z, .08, 2.2, 1.7, "#8a6a30", e.yaw); box(S, e.x - Math.cos(e.yaw) * q * .06, y + .16, e.z + Math.sin(e.yaw) * q * .06, .04, 1.88, 1.38, ["#2a3450", "#3a2a3a", "#24382e"][((s + y) | 0) % 3], e.yaw); }
            if(((s / 8) | 0) % 3 === 0){ const c = pos(s, q * 6.6); sph(GL, c.x, p.y + 4.4, c.z, .2, "#ffd890", 1.4, 6); box(S, c.x, p.y + 3.6, c.z, .08, .7, .08, "#8a6a30", c.yaw); } }
        for(let i = 0; i < 4; i++){ const s = z.sH + 5 + i * 5.4; put("db_blades", s, sd * (7.2 + (i % 2) * 1.6), 0, null, 1.15); }
        figure("db_casual", z.sH + 3.6, sd * 5.6, .1, 1.3); figure("db_kenta2", z.sH + 17, sd * 5.8, .1, 1.35);
        for(let i = 0; i < 20; i++){ const an = rnd() * TAU, r = 40 + rnd() * 80; sph(CL, pos(z.sH, 0).x + Math.cos(an) * r, Hc + 12 + rnd() * 12, pos(z.sH, 0).z + Math.sin(an) * r, 8 + rnd() * 8, "#2a1e2a", .3, 7); } }
    // ---- 地下へ（下へ 下へ）----
    { const z = PL.S0("lab"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 12, .04, b - a + 36, "#20242e");
        for(let s = a - 6; s < b + 12; s += 6) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; bx(S, s, q * 10.4, 0, .6, 5.6, 6.1, "#3a4052"); for(let r = 0; r < 4; r++) bx(S, s + (r % 2) * 1.4, q * 10.08, .6 + r * 1.3, .03, .05, 2.6, "#262a38"); if(((s / 6) | 0) % 2 === 0){ cy_(S, s, q * 9.8, 0, .16, .16, 5.6, "#6a5a48", 6); sp_(GL, s + 2.6, q * 9.9, 3.6, .22, "#ffd890", 1.2, 6); } }
        for(let s = a - 2; s < b + 8; s += 6) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 10) continue; bx(S, s, q * 8.4, 5.6, 4.2, .3, .4, "#2a2e3a"); }   // はりは 左右だけ（まんなかを あけて、スクリーンを かくさない）
        figure("db_kenta2", z.sH + 8, sd * 5.8, .1, 1.4); figure("db_casual", z.sH + 5.2, sd * 5.6, .1, 1.3); put("db_door", z.sH + 8.2, sd * 7.8, 0, null, 1.5); }
    // ---- 地下室 ／ 健太の 告白 ----
    for(const id of ["genius", "plan"]){ const z = PL.S0(id), {a, b} = ROOM(z), sd = -SS(z), [c0, c1] = [COL[id][0], COL[id][1]];
        bx(G, (a + b) / 2, 0, .04, 13, .04, b - a + 34, "#24261f");
        zoneWalls(z, a, b, 11.8, 5.2, c0, c1);
        for(let s = a - 4; s < b + 10; s += 7){ for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 10) continue; bx(S, s, q * 8.4, 5.2, 6.4, .3, .5, "#2a2a22"); cy_(S, s, q * 11.2, 0, .12, .12, 5.2, "#6a6258", 6); } }   // はりは 左右だけ
        for(let s = a; s < b + 8; s += 10){ cy_(S, s, sd * 5.4, 3.9, .012, .012, 1.3, "#20201a", 4); sp_(GL, s, sd * 5.4, 3.8, .18, "#ffe2a0", 1.2, 7); }
        for(let i = 0; i < 18; i++){ const q = i % 2 ? sd : -sd; if(q === SS(z) && a + i * 2.0 > z.sH - 6) continue; const s = a - 3 + i * 2.0; if(i % 3 === 0) put("db_crate", s, q * R_(8.4, 9.8), 0, R_(0, TAU), 1.2); else put("db_bag", s, q * R_(7.4, 10), 0, R_(0, TAU), R_(1.0, 1.4)); }
        if(id === "genius"){ put("db_bag", z.sH + 9, sd * 7.4, 0, 0, 1.4); put("db_bag", z.sH + 10, sd * 8.0, 0, 1, 1.2); put("db_bag", z.sH + 9.4, sd * 8.4, .7, 2, 1.1); figure("db_casual", z.sH + 6, sd * 5.6, .1, 1.3); figure("db_kenta2", z.sH + 11.6, sd * 6.0, .1, 1.35); }
        else { bx(S, z.sH + 8, sd * 7.4, 0, 1.4, .84, 3.0, "#5a4230"); put("db_papers", z.sH + 7.4, sd * 7.4, .86, 0, 1.3); put("db_envelope", z.sH + 9, sd * 7.3, .86, .4, 1.2); figure("db_kenta2", z.sH + 6.2, sd * 5.8, .1, 1.35); figure("db_casual", z.sH + 10.6, sd * 5.9, .1, 1.3); put("db_door", z.sH + 15, sd * 10.4, 0, null, 1.5); sp_(GL, z.sH + 15, sd * 10.1, 4.2, .24, "#d8ecff", 1, 7); } }
    // ---- 森の 墓地 ----
    { const z = PL.S0("auth"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 22, .04, b - a + 34, "#24281c");
        forest(z, a - 6, b + 10, 6.4, 14.4, 18, "#16261e");
        let i = 0; for(let s = a - 2; s < b + 6; s += 4.0) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; put("db_cross", s, q * (8.2 + (i % 3) * 1.6), 0, null, 1.15); if(i % 2 === 0) put("db_mound", s, q * (9.2 + (i % 3) * 1.6), 0, 0, 1.1); i++; }
        put("db_cross", z.sH + 9, sd * 6.6, 0, null, 1.5); put("db_emptybox", z.sH + 11.4, sd * 7.0, 0, 0, 1.2); put("db_shovel", z.sH + 12.8, sd * 6.0, 0, 0, 1.35); put("db_mound", z.sH + 7, sd * 7.6, 0, 0, 1.3);
        figure("db_casual", z.sH + 5.4, sd * 5.6, .1, 1.3); figure("db_kenta2", z.sH + 15, sd * 6.0, .1, 1.35); figure("db_mana", z.sH + 17, sd * 6.6, .1, 1.35); figure("db_manb", z.sH + 18.6, sd * 5.6, .1, 1.3); figure("db_manc", z.sH + 20, sd * 7.4, .1, 1.35);
        const q = pos(b + 36, -SS(z) * 18); sph(GL, q.x, q.y + 17, q.z, 3.6, "#e8f0ff", 1, 16); }
    // ---- 崖の ふち（遠くに 町の あかり・パトカー）----
    { const z = PL.S0("victory"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .05, 13, .04, b - a + 26, "#3a3440");
        for(let s = a - 6; s < b + 12; s += 3.2) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; const h = .5 + ((s | 0) % 4) * .28; bx(S, s, q * (11.4 + ((s | 0) % 3) * .4), -.4, 1.6, h + .4, 3.0, ["#4a4456", "#3c3848", "#565064"][(s | 0) % 3], ((s | 0) % 5) * .12); }
        for(let i = 0; i < 90; i++){ const an = rnd() * TAU, r = 70 + rnd() * 110, q = pos(z.sH, 0); sph(GL, q.x + Math.cos(an) * r, q.y - 22 + rnd() * 3, q.z + Math.sin(an) * r, .34 + rnd() * .5, ["#ffe2a0", "#ffd27a", "#c8e0ff"][i % 3], 1, 5); }
        figure("db_casual", z.sH + 6, sd * 5.6, .1, 1.3); figure("db_mana", z.sH + 9, sd * 6.2, .1, 1.35); figure("db_manb", z.sH + 10.6, sd * 8.0, .1, 1.3); figure("db_manc", z.sH + 8, sd * 8.6, .1, 1.35); figure("db_kenta", z.sH + 12.6, sd * 6.6, .1, 1.3);
        put("db_pcar", z.sH + 22, sd * 10.2, 0, .5, 1.3); put("db_pcar", z.sH + 28, sd * 8.2, 0, -.3, 1.3);
        const q = pos(b + 40, -SS(z) * 16); sph(GL, q.x, q.y + 18, q.z, 3.2, "#f4f4ff", 1, 16); }
    // ---- 警察署 ----
    { const z = PL.S0("home"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 15, .04, b - a + 32, "#c8d0dc");
        zoneWalls(z, a, b, 12.6, 5.8, "#e8eef4", "#6a8ab0");
        for(let s = a - 2; s < b + 8; s += 4.6) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; put("db_pc", s, q * 9.4); if(((s / 4.6) | 0) % 2) figure("db_police", s + 1.4, q * 9.8, .1, 1.2); }
        for(let s = a; s < b + 8; s += 7) bx(GL, s, 0, 5.8, 2.4, .08, 1.2, "#ffffff");
        bx(S, z.sH + 7.6, sd * 6.8, 0, 1.0, .5, 1.6, "#8a6a48"); figure("db_blanket", z.sH + 6.6, sd * 5.8, .1, 1.3); figure("db_det", z.sH + 9.4, sd * 5.8, .1, 1.35); put("db_cup", z.sH + 8, sd * 6.6, .52, 0, 1.3);
        wallClock(z.sH + 12, sd * 12.2, 5, 30); }
    // ---- 一人の 部屋（思い出の 道）----
    { const z = PL.S0("farewell"), {a, b} = ROOM(z), [, , c1, c2] = COL.farewell;
        for(let s = a - 2; s < b + 14; s += 4.2) for(const sd of [-1, 1]){ cy_(S, s, sd * 5.4, 0, .05, .06, .9, "#4a4a6a", 5); sp_(GL, s, sd * 5.4, 1.05, .22, ((s / 4.2) | 0) % 2 ? c1 : c2, 1, 6); }
        bx(G, (a + b) / 2, 0, .05, 13, .04, b - a + 26, "#3a3654");
        for(let s = a - 2; s < b + 12; s += 9) for(const sd of [-1, 1]){ const q = pos(s, sd * 16); if(ART.nearScreen(q.x, q.z, 9)) continue; lamp(s + 4, sd * 14, "#ffd890"); block(s, sd * 19, 5 + (((s / 9) | 0) % 3) * 2, "#2e2c48", 1); }
        const m = pos(b + 46, -SS(z) * 10); sph(GL, m.x, m.y + 16, m.z, 4.4, "#f4f0d8", 1, 18); }
    // ---- おまけ：知らない 番号（かくれた 危険の しるしと、街灯の 下の 男）----
    { const z = PL.S0("reveal"), {a, b} = ROOM(z); ART.PYL.length = 0;
        for(let s = a - 2; s < b + 12; s += 6) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; bx(S, s, sd * 12.4, 0, 1.0, 6.4, 5.4, "#2a2a44"); bx(GL, s, sd * 11.86, 4.9, .06, .14, 5.0, "#c8a8ff"); }
        const sd = -SS(z), IT = [["db_phone", 1.4, .1], ["db_envelope", 1.6, 0], ["db_papers", 1.6, 0], ["db_cup", 2.2, 0], ["db_lantern", 1.6, .6]];
        for(let i = 0; i < 5; i++){ const s = a + 3 + i * 4.6, lat = sd * 7.6; bx(S, s, lat, 0, 1.5, 1.0, 1.9, "#d8d4ec"); bx(S, s, lat, 1.0, 1.66, .1, 2.06, "#8a6ac0"); bx(GL, s, lat - sd * .78, .4, .02, .3, 1.3, ["#ff8a8a", "#ffd27a", "#8ac8ff", "#8affd0", "#c8a8ff"][i]); put(IT[i][0], s, lat, 1.1 + IT[i][2], null, IT[i][1]); ART.PYL.push({x: pos(s, lat).x, y: pos(s, lat).y + 4.2, z: pos(s, lat).z}); }
        lamp(a + 14, -sd * 7.8, "#fff0c0"); figure("db_guide", a + 13, -sd * 6.8, .1, 1.45);
        bx(G, (a + b) / 2, 0, .05, 18, .04, b - a + 26, "#2a2840"); }
    ART.PROPS = PYS;
    return {PEOPLE: ART.PEOPLE};
}
