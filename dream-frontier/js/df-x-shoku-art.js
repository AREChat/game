// ===== 「職業選択」の 絵：春の 夜・散らかった 部屋・IT企業・職員室・家電の お店・清掃の ビル・事務の 机・選択の 部屋・朝の オフィス（ぜんぶ この ゲームの オリジナル。虫は 出さない）=====
//  どの かざりも「みちから 4.6m いじょう はなして」おく（すりぬけ ぼうし）。
import {TAU} from "./df-xlib.js";
import {P, ZC, IMGS, FACES} from "./df-x-shoku-plan.js";
import {makeArt, mixc, ringTunnel} from "./df-x-story-art.js";
const {plan, pos, screenAt} = P;
export const COL = {
    gate: ["#3a3a6a", "#24244a", "#ffb0d0", "#ffe9a0"], transfer: ["#a89880", "#6a5a48", "#ffd27a", "#9ad8ff"], chaos: ["#c8d0dc", "#7a8494", "#5ac8ff", "#ff6a6a"],
    study: ["#4a5a7a", "#283250", "#ffd27a", "#8ab0ff"], dad: ["#e0d0b0", "#a08a68", "#8ac8a0", "#ffd27a"], timeslip: ["#3a1a3a", "#1c0a1e", "#ff6a7a", "#ffb0c8"], street: ["#f4f6fa", "#c8ccd8", "#ff5a4a", "#ffd24a"],
    cliff: ["#f8ecd8", "#c8b090", "#ff6a4a", "#ffd24a"], lab: ["#5a6a80", "#2c3446", "#8affd0", "#d8ecff"], genius: ["#d8d0c0", "#988c78", "#7ab8ff", "#ffd27a"], plan: ["#b8a0c0", "#6a5478", "#ff9ac8", "#8affc8"],
    tunnel: ["#1c2040", "#0c0e20", "#ffd24a", "#c8a8ff"], auth: ["#1a1426", "#0c0812", "#c8a8ff", "#ff9a5a"], victory: ["#e8f4ff", "#b8d0e8", "#ffe27a", "#5ac8ff"], home: ["#f4c8a0", "#a88878", "#ffd27a", "#ff9a7a"], farewell: ["#d89880", "#8a6a78", "#ffc890", "#ffe8b0"], reveal: ["#e8d8c0", "#a88a70", "#ffd27a", "#c8a8ff"]
};
export const ART = makeArt({P, id: "shoku", seed: 61007, imgs: IMGS.concat(FACES), memImgs: ["sk_01", "sk_02", "sk_03", "sk_04", "sk_06", "sk_07", "sk_08", "sk_10", "sk_12", "sk_15", "sk_17", "sk_t0"]});

export function buildModels(K){
    const {box, sph, cyl} = K.h;
    // にんぎょう：足もとが げんてん。 ふく・かみ・かおの いろを かえて つくる
    const doll = (name, o) => { const Q = K.h.model(name).prims, s = o.s || 1;
        for(const sx of [-1, 1]) cyl(Q, sx * .11 * s, 0, 0, .085 * s, .095 * s, .52 * s, o.pants, 8);
        cyl(Q, 0, .5 * s, 0, .2 * s, .3 * s, .56 * s, o.top, 10);
        for(const sx of [-1, 1]){ const up = o.arms === "up" ? 1 : 0; if(up){ cyl(Q, sx * .22 * s, 1.0 * s, 0, .05 * s, .07 * s, .56 * s, o.top, 6); sph(Q, sx * .22 * s, 1.6 * s, 0, .065 * s, "#f4d4bc", 1, 6); } else { cyl(Q, sx * .29 * s, .56 * s, 0, .05 * s, .07 * s, .46 * s, o.top, 6); sph(Q, sx * .29 * s, .55 * s, 0, .065 * s, "#f4d4bc", 1, 6); } }
        sph(Q, 0, 1.28 * s, 0, .25 * s, o.skin || "#f4d4bc", 1.04, 10); sph(Q, 0, 1.36 * s, -.04 * s, .27 * s, o.hair, .92, 10);
        for(const sx of [-1, 1]) sph(Q, sx * .08 * s, 1.27 * s, .235 * s, .028 * s, "#2a2028", 1, 5);
        if(o.grin){ box(Q, 0, 1.15 * s, .235 * s, .17 * s, .022 * s, .012 * s, "#2a1418"); for(const sx of [-1, 1]) box(Q, sx * .09 * s, 1.17 * s, .23 * s, .03 * s, .022 * s, .012 * s, "#2a1418", 0, 0, sx * .8); }
        if(o.glasses){ for(const sx of [-1, 1]){ box(Q, sx * .09 * s, 1.23 * s, .25 * s, .13 * s, .09 * s, .015 * s, "#2a3a6a"); box(Q, sx * .09 * s, 1.245 * s, .262 * s, .09 * s, .055 * s, .006 * s, "#d8ecff"); } box(Q, 0, 1.28 * s, .26 * s, .06 * s, .015 * s, .01 * s, "#2a3a6a"); }
        if(o.tie){ box(Q, 0, .66 * s, .26 * s, .07 * s, .34 * s, .012 * s, o.tie); box(Q, 0, 1.0 * s, .2 * s, .2 * s, .05 * s, .06 * s, "#f4f6fa"); }
        if(o.apron){ box(Q, 0, .52 * s, .27 * s, .34 * s, .46 * s, .02 * s, o.apron); }
        if(o.long){ box(Q, 0, .92 * s, -.17 * s, .44 * s, .52 * s, .12 * s, o.hair); }
        if(o.bun) sph(Q, 0, 1.62 * s, -.08 * s, .12 * s, o.hair, 1, 8);
        if(o.cap){ cyl(Q, 0, 1.48 * s, 0, .2 * s, .25 * s, .12 * s, o.cap, 10); box(Q, 0, 1.48 * s, .22 * s, .26 * s, .03 * s, .14 * s, o.cap); }
        if(o.hat){ cyl(Q, 0, 1.52 * s, 0, .36 * s, .36 * s, .04 * s, o.hat, 14); cyl(Q, 0, 1.55 * s, 0, .2 * s, .22 * s, .32 * s, o.hat, 12); }
        return Q; };
    doll("sk_takuya", {pants: "#4a5270", top: "#7a8a9a", hair: "#2a2420", s: 1.06});
    doll("sk_suit", {pants: "#2a3044", top: "#2a3450", hair: "#2a2420", tie: "#6a8ac8", s: 1.06});
    doll("sk_clerk", {pants: "#2a3044", top: "#f4f6fa", apron: "#e8483a", hair: "#2a2420", s: 1.06});
    doll("sk_clean", {pants: "#3a7a7a", top: "#5ac8b8", cap: "#2a6a6a", hair: "#2a2420", s: 1.06});
    doll("sk_boss", {pants: "#3a3a44", top: "#6a6a7a", tie: "#c84a4a", glasses: 1, hair: "#3a3430", s: 1.1});
    doll("sk_lead", {pants: "#4a3a5a", top: "#8a6a9a", glasses: 1, bun: 1, hair: "#2a2028"});
    doll("sk_parent", {pants: "#6a4a4a", top: "#c86a6a", long: 1, hair: "#4a2a20"});
    doll("sk_mgr", {pants: "#2a2a36", top: "#f4f6fa", apron: "#c83a2a", cap: "#c83a2a", hair: "#2a2420", s: 1.12});
    doll("sk_doc", {pants: "#4a5a6a", top: "#f4f8fc", glasses: 1, hair: "#4a3a30", s: 1.04});
    doll("sk_dad", {pants: "#3a3a4a", top: "#8a7a68", hair: "#5a524a", s: 1.08});
    doll("sk_man", {pants: "#101016", top: "#16161e", hair: "#0c0c10", hat: "#101016", tie: "#8a2a3a", grin: 1, skin: "#e8d0c0", s: 1.24});
    doll("sk_co", {pants: "#4a6a9a", top: "#ffb060", hair: "#6a4028", bun: 1});
    doll("sk_co2", {pants: "#3a4a6a", top: "#8ac8f0", hair: "#2a2420", tie: "#3a7a5a"});
    { const Q = K.h.model("sk_bag").prims; sph(Q, 0, .34, 0, .42, "#2a2e3a", .86, 10); sph(Q, 0, .74, 0, .12, "#2a2e3a", 1, 6); box(Q, -.08, .76, 0, .14, .12, .05, "#3a3e4a", 0, 0, .7); box(Q, .08, .76, 0, .14, .12, .05, "#3a3e4a", 0, 0, -.7); }
    { const Q = K.h.model("sk_pile").prims;   // せんたくものの 山
      [["#8ab0d8", 0, 0, 0, .9, .18, .7], ["#f4f0e8", .14, .16, -.06, .66, .16, .56], ["#c86a7a", -.12, .3, .05, .56, .15, .46], ["#6a8a6a", .06, .43, 0, .44, .14, .38], ["#e8c84a", -.04, .55, -.02, .3, .12, .3]].forEach(([c, x, y, z, w, h, d], i) => box(Q, x, y, z, w, h, d, c, i * .5)); }
    { const Q = K.h.model("sk_cup").prims;   // カップめん（名前の ない オリジナル）
      cyl(Q, 0, 0, 0, .2, .14, .34, "#f4f0e8", 12); cyl(Q, 0, .12, 0, .182, .166, .1, "#e8583a", 12); cyl(Q, 0, .34, 0, .205, .205, .03, "#d8c8a0", 12); box(Q, .05, .37, 0, .02, .34, .02, "#a87850", 0, 0, -.5); box(Q, .11, .37, .02, .02, .34, .02, "#a87850", 0, 0, -.5); }
    { const Q = K.h.model("sk_pc").prims;   // つくえと パソコン
      box(Q, 0, .72, 0, 1.6, .08, .8, "#d8c8a8"); for(const [x, z] of [[-.72, -.33], [.72, -.33], [-.72, .33], [.72, .33]]) box(Q, x, 0, z, .07, .72, .07, "#5a5e68");
      box(Q, 0, .8, -.16, .12, .14, .08, "#3a3e48"); box(Q, 0, .92, -.18, .92, .56, .05, "#20242c"); box(Q, 0, .96, -.15, .82, .46, .01, "#1a3a5a");
      for(let k = 0; k < 5; k++) box(Q, -.18 + (k % 2) * .1, 1.32 - k * .075, -.14, .34 + ((k * 3) % 4) * .08, .026, .005, k === 1 || k === 3 ? "#ff6a6a" : "#8affc8");
      box(Q, 0, .8, .2, .66, .03, .24, "#c8ccd4"); sph(Q, .48, .82, .22, .05, "#c8ccd4", .6, 6); }
    { const Q = K.h.model("sk_tv").prims;   // テレビ（オリジナルの 画面）
      box(Q, 0, .05, 0, .5, .05, .3, "#2a2e38"); box(Q, 0, .1, 0, .08, .14, .06, "#2a2e38"); box(Q, 0, .24, 0, 1.3, .76, .07, "#15181f"); box(Q, 0, .29, .04, 1.2, .66, .01, "#5ab0e8"); box(Q, -.2, .36, .05, .45, .2, .006, "#6ac860"); box(Q, .3, .6, .05, .2, .2, .006, "#ffd24a"); }
    { const Q = K.h.model("sk_fridge").prims; box(Q, 0, 0, 0, .9, 1.9, .7, "#e8ecf4"); box(Q, 0, 1.18, .36, .86, .02, .01, "#8a90a0"); box(Q, -.34, 1.3, .37, .05, .42, .03, "#8a90a0"); box(Q, -.34, .5, .37, .05, .52, .03, "#8a90a0"); }
    { const Q = K.h.model("sk_washer").prims; box(Q, 0, 0, 0, .86, 1.0, .72, "#f4f6fa"); cyl(Q, 0, 1.0, 0, .34, .34, .05, "#c8ccd8", 16); box(Q, 0, .72, .37, .7, .16, .01, "#3a4250"); sph(Q, -.2, .8, .39, .045, "#5ac8a0", 1, 6); sph(Q, .0, .8, .39, .045, "#ffd24a", 1, 6); }
    { const Q = K.h.model("sk_mop").prims; box(Q, 0, .1, 0, .06, 1.5, .06, "#c8a070", 0, 0, .16); box(Q, -.01, 0, 0, .6, .12, .3, "#e8e0d0"); for(let k = -3; k <= 3; k++) box(Q, k * .08, -.02, .16, .05, .08, .04, "#d8d0c0"); }
    { const Q = K.h.model("sk_bucket").prims; cyl(Q, 0, 0, 0, .28, .2, .36, "#5a8ac8", 12); cyl(Q, 0, .3, 0, .26, .26, .03, "#a8d8ff", 12); for(let i = 0; i <= 8; i++){ const a = i / 8 * Math.PI; box(Q, Math.cos(a) * .28, .36 + Math.sin(a) * .2, 0, .12, .03, .03, "#8a90a0", 0, 0, a + Math.PI / 2); } }
    ["#5ac8ff", "#ff8a5a", "#8aff8a"].forEach((c, i) => { const Q = K.h.model("sk_detergent" + i).prims; box(Q, 0, 0, 0, .24, .42, .16, c); cyl(Q, 0, .42, 0, .05, .05, .08, "#f4f6fa", 8); box(Q, .03, .5, 0, .16, .05, .05, "#f4f6fa"); box(Q, 0, .12, .083, .17, .17, .005, "#fffaf0"); });
    { const Q = K.h.model("sk_papers").prims;   // 書類の 山
      for(let k = 0; k < 9; k++) box(Q, ((k * 7) % 5 - 2) * .02, k * .06, ((k * 5) % 3 - 1) * .02, .62, .05, .46, k % 3 === 2 ? "#e8f0ff" : "#fffaf0", ((k * 3) % 5 - 2) * .07); box(Q, 0, .55, 0, .5, .005, .03, "#5a6070"); box(Q, -.05, .552, .09, .4, .005, .03, "#5a6070"); }
    { const Q = K.h.model("sk_glass").prims;   // 大きな めがね
      for(const sx of [-1, 1]){ for(let i = 0; i < 20; i++){ const a = i / 20 * TAU; box(Q, sx * .42 + Math.cos(a) * .32, Math.sin(a) * .26, 0, .11, .055, .055, "#3a4a7a", 0, 0, a + Math.PI / 2); } box(Q, sx * .42, -.02, -.02, .52, .4, .012, "#d8ecff"); box(Q, sx * .84, .08, -.18, .05, .05, .36, "#3a4a7a"); } box(Q, 0, .05, 0, .2, .05, .05, "#3a4a7a"); }
    { const Q = K.h.model("sk_clock").prims;   // かべの 時計
      cyl(Q, 0, -.5, 0, .5, .5, .1, "#3a4250", 20); }
    { const Q = K.h.model("sk_balloon").prims; sph(Q, 0, .5, 0, .34, "#ff6a5a", 1.18, 10); box(Q, 0, -.3, 0, .012, .62, .012, "#8a90a0"); }
    { const Q = K.h.model("sk_balloon2").prims; sph(Q, 0, .5, 0, .34, "#ffd24a", 1.18, 10); box(Q, 0, -.3, 0, .012, .62, .012, "#8a90a0"); }
    { const Q = K.h.model("sk_mic").prims; cyl(Q, 0, 0, 0, .05, .06, .5, "#2a2e38", 8); sph(Q, 0, .6, 0, .13, "#c8ccd8", 1, 10); cyl(Q, 0, .46, 0, .1, .08, .06, "#8a90a0", 10); }
    { const Q = K.h.model("sk_coin").prims; for(let i = 0; i < 14; i++){ const a = i / 14 * TAU; box(Q, Math.cos(a) * .14, Math.sin(a) * .14, 0, .068, .05, .05, "#e8b830", 0, 0, a + Math.PI / 2); } box(Q, 0, -.11, 0, .22, .22, .03, "#ffd850"); box(Q, 0, -.07, .02, .05, .14, .005, "#b88820"); }
    { const Q = K.h.model("sk_phone").prims; box(Q, 0, 0, 0, .38, .7, .06, "#20242c"); box(Q, 0, .05, .035, .32, .56, .008, "#ff5a6a"); sph(Q, 0, .34, .045, .09, "#ffffff", 1, 8); }
    { const Q = K.h.model("sk_train").prims;   // 終電の 車両（名前の ない オリジナル）
      box(Q, 0, .5, 0, 2.6, 2.6, 11, "#c8d0dc"); box(Q, 0, 3.1, 0, 2.2, .25, 10.6, "#8a94a4"); box(Q, 0, 1.0, 0, 2.66, .22, 11.04, "#5a8ac8");
      for(let k = -4; k <= 4; k++) for(const sx of [-1, 1]) box(Q, sx * 1.31, 1.6, k * 1.2, .03, .95, .85, "#ffe9a0"); for(const z of [-4, 4]) box(Q, 0, 0, z, 2.0, .5, 1.6, "#3a4050"); }
    { const Q = K.h.model("sk_futon").prims; box(Q, 0, 0, 0, 1.4, .14, 2.3, "#f4f0e8"); box(Q, 0, .14, .3, 1.42, .14, 1.5, "#8ab0d8"); box(Q, 0, .14, -.85, .7, .16, .4, "#fffaf0"); sph(Q, 0, .42, -.82, .24, "#f4d4bc", .8, 10); sph(Q, 0, .46, -.9, .25, "#2a2420", .8, 10); }
    { const Q = K.h.model("sk_petal").prims; box(Q, 0, 0, 0, .14, .012, .09, "#ffc0d8"); box(Q, .03, .006, 0, .08, .012, .05, "#ffdce8"); }
    { const Q = K.h.model("sk_sheet").prims; box(Q, 0, 0, 0, .34, .008, .46, "#fffaf0"); for(let k = -2; k <= 2; k++) box(Q, 0, .006, k * .07, .24, .004, .015, "#7a8090"); }
    { const Q = K.h.model("sk_flake").prims; box(Q, 0, 0, 0, .1, .01, .16, "#ff6a5a"); box(Q, .09, .0, .05, .09, .01, .1, "#ffd24a"); }
}
export function buildStage(K){
    const B = ART.base(K, COL, {floor: "#14161e", noGround: ["cliff"], noHall: ["gate", "timeslip", "cliff", "tunnel", "victory", "home", "farewell", "reveal"]});
    const {S, G, GL, CL, PL, R_, rnd, SS, bx, cy_, sp_, man, figure, ROOM, box, cyl, sph} = B;
    const PYS = [];
    const put = (m, s, lat, y, dyaw, sc) => { const p = pos(s, lat); PYS.push({m, x: p.x, y: p.y + (y || 0), z: p.z, yaw: p.yaw + (dyaw != null ? dyaw : (lat < 0 ? 1.5708 : -1.5708)), sc: sc || 1}); };
    const sakura = (s, lat) => { cy_(S, s, lat, 0, .18, .28, 2.8, "#5a3a36", 6); sp_(S, s, lat, 3.9, 1.9, "#f4a8c4", .85, 9); sp_(S, s + .9, lat + .6, 4.6, 1.3, "#ffc4da", .85, 8); sp_(S, s - .8, lat - .4, 4.3, 1.1, "#ffd4e4", .85, 8); };
    const lamp = (s, lat, c) => { cy_(S, s, lat, 0, .07, .1, 3.2, "#3a3e52", 6); sp_(GL, s, lat, 3.45, .4, c, 1, 7); };
    const block = (s, lat, h, c, lit) => { bx(S, s, lat, 0, 6, h, 7.4, c); bx(S, s, lat, h, 6.6, .5, 8, mixc(c, "#101020", .35)); const sd = lat < 0 ? -1 : 1; for(let r = 0; r < Math.floor((h - 1.4) / 2.5); r++) for(let k = -1; k <= 1; k++) bx(GL, s + k * 2.3, lat - sd * 3.02, 1.3 + r * 2.5, .08, 1.3, 1.5, (k * 5 + r * 3 + (s | 0)) % 4 < (lit == null ? 2 : lit) ? "#ffe2a0" : "#2a3454"); };
    const roomWall = (s, lat, c, c2) => { const sd = lat < 0 ? -1 : 1; bx(S, s, lat, 0, .5, 5.6, 6.2, c); bx(S, s, lat - sd * .28, 0, .06, .7, 6.2, c2); };
    const zoneWalls = (z, a, b, lat, h, c, c2, skipFrom) => { for(let s = a - 6; s < b + 12; s += 6) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - (skipFrom || 6)) continue; bx(S, s, sd * lat, 0, .5, h, 6.1, c); bx(S, s, sd * (lat - .3), 0, .06, .6, 6.1, c2); } };
    const desk = (s, lat, dyaw) => put("sk_pc", s, lat, 0, dyaw);
    const wallClock = (s, lat, hh, mm) => { const sd = lat < 0 ? 1 : -1; bx(S, s, lat, 3.4, .12, 1.5, 1.5, "#3a4250"); bx(GL, s, lat + sd * .08, 3.52, .04, 1.26, 1.26, "#fffaf0"); const c = (an, len, w) => { bx(S, s + Math.sin(an) * len / 2 * -sd, lat + sd * .12, 4.15 + Math.cos(an) * len / 2 - len / 2, .03, len, w, "#2a2a36", 0, an * sd, 0); }; c(hh / 12 * TAU, .34, .07); c(mm / 60 * TAU, .5, .05); };
    // ---- 春の 夜の アパート（はじまり）----
    { const z = PL.S0("gate");
        for(let s = z.s0 - 2; s < z.s1 + 10; s += 7.6) for(const sd of [-1, 1]){ sakura(s, sd * 10.2); if(((s / 7.6) | 0) % 2 === 0) lamp(s + 3.8, sd * 7.0, "#ffe9a0"); }
        for(let s = z.s0 + 2; s < z.s1 + 12; s += 10) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 8) continue; block(s, sd * 17.5, 7.6 + (((s / 10) | 0) % 3) * 2.5, ["#5a5478", "#4a5a7a", "#6a5a70"][((s / 10) | 0) % 3], 2); }
        const q = pos(z.sH + 30, -SS(z) * 24); sph(GL, q.x, q.y + 20, q.z, 3.6, "#fff4c8", 1, 18);
        for(const q2 of [-1, 1]) cy_(S, z.sH - 2, q2 * 8.8, 0, .22, .28, 5.8, "#5a4a78", 8); bx(S, z.sH - 2, 0, 5.8, 18.6, .7, 1.0, "#5a4a78"); bx(GL, z.sH - 2, 0, 5.65, 17, .1, .2, "#ffb0d0");
        for(let i = 0; i < 8; i++) man(i, z.s0 + 6 + i * 5.1, (i % 2 ? 1 : -1) * R_(5.6, 7.2)); }
    // ---- 一人暮らしの 部屋（ゴミの 山）----
    { const z = PL.S0("transfer"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 13, .04, b - a + 30, "#8a7458");
        zoneWalls(z, a, b, 12.6, 6, "#c8b8a0", "#8a7458");
        for(let i = 0; i < 26; i++){ const q = i % 2 ? sd : -sd; if(q === SS(z) && a + i * 1.6 > z.sH - 6) continue; const s = a - 3 + i * 1.6, lat = q * R_(5.4, 10.6); put(i % 3 === 0 ? "sk_pile" : "sk_bag", s, lat, 0, R_(0, TAU), R_(1.0, 1.5)); if(i % 4 === 1) put("sk_cup", s + .7, q * R_(5.0, 5.8), 0, R_(0, TAU), 1.2); }
        put("sk_fridge", z.sH + 10, sd * 8.6, 0, null, 1.35); bx(GL, z.sH + 10, sd * 8.05, 1.0, .04, 1.1, .9, "#d8f4ff");
        put("sk_futon", z.sH + 6, sd * 7.0, 0, 0, 1.25); figure("sk_takuya", z.sH + 8, sd * 5.6, .3, 1.3);
        for(const s of [a + 4, a + 13]){ bx(S, s, -sd * 7.2, .42, 1.4, .1, 1.4, "#a87850"); put("sk_cup", s - .3, -sd * 7.2, .52, 0, 1.1); put("sk_cup", s + .35, -sd * 7.0, .52, 1, 1.0); }
        wallClock(z.sH + 3, sd * 12.3, 2, 10); }
    // ---- IT企業の オフィス ----
    { const z = PL.S0("chaos"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 14, .04, b - a + 34, "#5a6478");
        zoneWalls(z, a, b, 13.4, 5.8, "#d8dee8", "#8a94a8");
        let i = 0; for(let s = a - 3; s < b + 8; s += 4.4) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; desk(s, q * 7.4); desk(s, q * 10.4); if(i++ % 2 === 0) man(i + 1, s + .2, q * 8.6, 1.1); }
        for(let s = a; s < b + 8; s += 8) for(let k = -1; k <= 1; k++) bx(GL, s, k * 5, 5.9, 2.4, .08, 1.0, "#ffffff");
        bx(S, z.sH + 8, sd * 13.1, 1.6, .1, 2.4, 5, "#ffffff"); for(let k = 0; k < 4; k++) bx(S, z.sH + 6.4 + (k % 2), sd * 13.02, 3.5 - k * .45, .02, .1, 2.0 + (k % 3) * .6, k === 2 ? "#e84a4a" : "#3a4a6a");
        wallClock(z.sH + 13, sd * 13.1, 10, 0);
        figure("sk_boss", z.sH + 6.2, sd * 5.5, .3, 1.3); figure("sk_suit", z.sH + 9, sd * 5.8, .3, 1.3); }
    // ---- 終電と 始発（夜の 駅）----
    { const z = PL.S0("study"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, sd * 8.4, .05, 7, .05, b - a + 30, "#6a7088"); bx(GL, (a + b) / 2, sd * 5.1, .11, .16, .02, b - a + 30, "#ffd24a");
        for(let s = a; s < b + 6; s += 8.5){ cy_(S, s, sd * 10.6, 0, .14, .16, 4.6, "#8a94a8", 8); bx(S, s + 2, sd * 9.4, 4.5, 3.6, .2, 8.4, "#4a5268"); bx(GL, s + 2, sd * 9.4, 4.4, .5, .08, 3.0, "#d8ecff"); bx(S, s + 3, sd * 10.2, .45, .7, .12, 2.2, "#5a8ac8"); }
        put("sk_train", a + 7, sd * 13.6, 0, 0, 1.15); put("sk_train", a + 20.4, sd * 13.6, 0, 0, 1.15);
        wallClock(z.sH + 6, sd * 10.6, 0, 30);
        figure("sk_suit", z.sH + 5, sd * 6.4, .3, 1.3); man(3, z.sH + 12, sd * 7.6); man(4, a + 3, sd * 8.2);
        for(let s = a - 4; s < b + 10; s += 7){ if(!(SS(z) === -sd && s > z.sH - 6)) block(s, -sd * 17, 8 + (((s / 7) | 0) % 3) * 2.6, "#2c3654", 1); lamp(s + 3.5, -sd * 7.4, "#cfe0ff"); }
        put("sk_futon", z.sH + 15, -sd * 7.6, 0, 0, 1.25); bx(S, z.sH + 13.2, -sd * 7.6, 0, .7, .55, .7, "#a87850"); bx(S, z.sH + 13.2, -sd * 7.6, .55, .34, .34, .22, "#e84a4a"); }
    // ---- 中学校の 職員室 ----
    { const z = PL.S0("dad"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 14, .04, b - a + 34, "#b89868");
        zoneWalls(z, a, b, 13.2, 5.6, "#f0e4c8", "#a8885a");
        let i = 0; for(let s = a - 2; s < b + 6; s += 4.8) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; desk(s, q * 8.8, q < 0 ? 1.5708 : -1.5708); put("sk_papers", s + 1.1, q * 8.8, .8, R_(0, 1), 1); if(i++ % 4 === 1) man(i + 2, s, q * 10.4); }
        bx(S, z.sH + 9, sd * 12.9, 1.4, .1, 2.8, 8, "#8a6440"); bx(S, z.sH + 9, sd * 12.82, 1.55, .04, 2.5, 7.6, "#2a5a48"); for(let k = 0; k < 5; k++) bx(S, z.sH + 7 + (k % 2) * .6, sd * 12.79, 3.6 - k * .42, .02, .07, 3.0 + (k % 3), "#e8f0e8");
        figure("sk_suit", z.sH + 6, sd * 5.5, .3, 1.3); figure("sk_lead", z.sH + 8.4, sd * 6.0, .3, 1.35);
        figure("sk_lead", z.sH + 15, sd * 9.6, .3, 1.2); figure("sk_co2", z.sH + 16.2, sd * 10.4, .3, 1.2); figure("sk_parent", z.sH + 17.2, sd * 9.2, .3, 1.2); }
    // ---- 苦情の 嵐 ／ 残高と 電話 ----
    ringTunnel(B, pos, PL.S0("timeslip"), COL.timeslip, "ring");
    ringTunnel(B, pos, PL.S0("tunnel"), COL.tunnel, "frame");
    for(const id of ["timeslip", "tunnel"]){ const z = PL.S0(id); for(let s = z.s0 + 8, k = 0; s < z.s1 + 4; s += 4.6, k++){ const q = (k % 2 ? 1 : -1); if(id === "timeslip") put("sk_phone", s, q * 5.6, 1.0 + (k % 3) * 1.2, R_(0, TAU), 1.6); else { bx(S, s, q * 5.8, 1.0 + (k % 3) * 1.1, .06, 1.5, 2.1, "#f4ecd8"); for(let r = 0; r < 4; r++) bx(S, s, q * 5.74, 2.1 + (k % 3) * 1.1 - r * .28, .02, .08, 1.6, r === 3 ? "#e84a4a" : "#5a6070"); } } }
    // ---- 家電量販店 ----
    { const z = PL.S0("street"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 14, .04, b - a + 36, "#eef0f6");
        const GOODS = ["sk_tv", "sk_fridge", "sk_washer"];
        for(let s = a - 6; s < b + 12; s += 3.4) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; const k = Math.abs(((s / 10.2) | 0) + (q > 0 ? 1 : 0)) % 3; if(k === 0){ bx(S, s, q * 9.4, 0, 1.0, .8, 2.6, "#5a6070"); put("sk_tv", s, q * 9.3, .8, null, 1.7); put("sk_tv", s, q * 10.6, 2.4, null, 1.7); } else put(GOODS[k], s, q * 9.6, 0, null, 1.25); }
        zoneWalls(z, a, b, 12.6, 6.4, "#f4f6fa", "#e8483a");
        for(let s = a; s < b + 8; s += 6){ bx(S, s, 0, 6.4, 13, .9, .2, ["#e8483a", "#ffd24a"][((s / 6) | 0) % 2]); for(let k = -5; k <= 5; k++) bx(GL, s, k * 1.1, 6.55, .5, .5, .26, "#ffffff"); }
        figure("sk_mgr", z.sH + 6.4, sd * 5.4, .3, 1.3); figure("sk_clerk", z.sH + 9, sd * 5.7, .3, 1.3); put("sk_mic", z.sH + 9.6, sd * 5.4, 1.0, 0, 1.2);
        for(let i = 0; i < 9; i++) man(i + 1, a + 2 + i * 3.6, (i % 2 ? sd : -sd) * R_(6.4, 7.8)); }
    // ---- 大セールの 吹き抜け（上へ 上へ）----
    { const z = PL.S0("cliff"), Hc = pos(z.sH, 0).y, sd = -SS(z);
        const sl = (s) => { const a = pos(s - 2.7, 0), b = pos(s + 2.7, 0); return {mid: (a.y + b.y) / 2, pit: Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z))}; };   // 2027-01-02：坂の 板と てすりは 坂の 向きに かたむける（水平の板が 乗り物を すり抜けていた）
        for(let s = z.s0 + 12; s < z.s1 + 4; s += 5.2){ const p = pos(s, 0); if(p.y < 3) continue; const k0 = sl(s), up = k0.mid - p.y; bx(S, s, 0, up - .38, 9.4, .34, 5.5, "#c8b090", 0, -k0.pit);
            for(const q of [-1, 1]){ bx(S, s, q * 4.6, up + .9, .14, .14, 5.4, "#e8ecf4", 0, -k0.pit); for(let k = -1; k <= 1; k++) cy_(S, s + k * 1.7, q * 4.6, 0, .05, .05, .95, "#e8ecf4", 5); } }
        for(let s = z.s0 + 10; s < z.s1 + 8; s += 9) for(const q of [-1, 1]){ const p = pos(s, 0), o = pos(s, q * 16);
            for(let y = 4; y < p.y + 9; y += 7){ box(S, o.x, y - .4, o.z, 4.6, .4, 9.2, "#e8d8c0", o.yaw); const e = pos(s, q * 13.8); box(S, e.x, y, e.z, .1, .9, 9.2, "#c8b090", e.yaw); box(GL, e.x, y + .9, e.z, .14, .12, 9.2, (y | 0) % 2 ? "#ff8a5a" : "#ffd24a", e.yaw); }
            if(((s / 9) | 0) % 2 === 0){ const bn = pos(s, q * 12.6); box(S, bn.x, p.y + 1.2, bn.z, .12, 5.4, 1.9, q > 0 ? "#e8483a" : "#ffb030", bn.yaw); for(let k = 0; k < 3; k++) box(GL, bn.x - Math.cos(bn.yaw) * q * .1, p.y + 2.0 + k * 1.4, bn.z + Math.sin(bn.yaw) * q * .1, .04, .8, 1.1, "#ffffff", bn.yaw); } }
        for(let i = 0; i < 22; i++){ const s = z.s0 + 14 + i * 3.6, p = pos(s, (i % 2 ? 1 : -1) * R_(5.6, 8.4)); PYS.push({m: i % 3 ? "sk_balloon" : "sk_balloon2", x: p.x, y: p.y + R_(1.2, 4.4), z: p.z, yaw: 0, sc: 1.1}); }
        for(let i = 0; i < 24; i++){ const an = rnd() * TAU, r = 34 + rnd() * 80; sph(CL, pos(z.sH, 0).x + Math.cos(an) * r, Hc + 14 + rnd() * 12, pos(z.sH, 0).z + Math.sin(an) * r, 8 + rnd() * 8, "#ffe8d0", .3, 7); } }
    // ---- 夜の ビルの 清掃 ----
    { const z = PL.S0("lab"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 13, .04, b - a + 36, "#3a4a5a");
        for(let s = a - 6; s < b + 12; s += 6) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; bx(S, s, q * 11.4, 0, .5, 5.8, 6.1, "#54627a"); if(((s / 6) | 0) % 2){ bx(S, s, q * 11.1, 0, .14, 3.4, 2.2, "#8a7458"); sp_(S, s + .7, q * 10.9, 1.6, .11, "#d8b040", 1, 6); } else { bx(GL, s, q * 11.1, 1.6, .06, 2.6, 3.6, "#2a4a7a"); for(let k = -1; k <= 1; k++) bx(GL, s + k * 1.1, q * 11.05, 2.0 + ((k + 2) % 3) * .6, .02, .22, .22, "#ffe2a0"); } }
        for(let s = a; s < b + 8; s += 9){ bx(GL, s, 0, 5.7, 1.0, .08, 3.0, "#cfe8ff"); }
        for(let i = 0; i < 9; i++){ const q = i % 2 ? 1 : -1; if(q === SS(z) && a + i * 3.4 > z.sH - 6) continue; const s = a - 1 + i * 3.4; if(i % 3 === 0){ put("sk_mop", s, q * 7.6, 0, null, 1.2); put("sk_bucket", s + 1, q * 7.4, 0, 0, 1.25); } else for(let k = 0; k < 3; k++) put("sk_detergent" + k, s + k * .5, q * 8.8, 0, null, 1.3); }
        put("sk_mop", z.sH + 6.9, sd * 5.5, 0, null, 1.2); figure("sk_clean", z.sH + 6, sd * 5.7, .3, 1.3); put("sk_bucket", z.sH + 8, sd * 5.8, 0, 0, 1.25);
        figure("sk_doc", z.sH + 13, sd * 7.0, .3, 1.3); bx(S, z.sH + 13, sd * 8.6, 0, 1.0, .8, 2.0, "#f4f8fc"); bx(S, z.sH + 13, sd * 11.0, 3.0, .08, 1.3, 1.3, "#f4f8fc"); bx(GL, z.sH + 13, sd * 10.94, 3.5, .03, .28, .9, "#ff5a5a"); bx(GL, z.sH + 13, sd * 10.94, 3.2, .03, .9, .28, "#ff5a5a"); }
    // ---- 事務の 机（目が かすむ）----
    { const z = PL.S0("genius"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 13, .04, b - a + 34, "#a89878");
        zoneWalls(z, a, b, 12.8, 5.8, "#e0d8c8", "#988c78");
        for(let s = a - 3; s < b + 8; s += 4.2) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; bx(S, s, q * 8.4, 0, 1.6, .74, 2.4, "#c8a878"); for(let k = -1; k <= 1; k++) put("sk_papers", s + k * .7, q * 8.4, .74, R_(0, 1), 1.1 + (k + 1) * .25); if(((s / 4.2) | 0) % 3 === 0){ bx(S, s, q * 11.6, 0, .9, 3.6, 2.4, "#8a6a48"); for(let y = .5; y < 3.4; y += .9) for(let k = -2; k <= 2; k++) bx(S, s + k * .42, q * 11.1, y, .2, .7, .32, ["#c85a5a", "#5a7ac8", "#5aa870", "#d8a840"][Math.abs(k + (y * 3 | 0)) % 4]); } }
        for(let i = 0; i < 16; i++){ const q = i % 2 ? 1 : -1, p = pos(a - 2 + i * 2.2, q * R_(5.8, 9)); const h = p.y + R_(2.8, 5.0), yw = p.yaw + (q < 0 ? 1.5708 : -1.5708), w = [[1, 1, 1], [1, 0, 1], [0, 1, 1]][i % 3];   // ぼやけて うかぶ 数字の 板
            box(S, p.x, h, p.z, .9, 1.1, .05, "#ffffff", yw); const nx = Math.sin(yw) * .04, nz = Math.cos(yw) * .04; if(w[0]) box(S, p.x + nx, h + .85, p.z + nz, .5, .1, .02, "#5a6070", yw); if(w[1]) box(S, p.x + nx, h + .5, p.z + nz, .5, .1, .02, "#5a6070", yw); box(S, p.x + nx, h + .15, p.z + nz, .5, .1, .02, "#5a6070", yw); }
        put("sk_glass", z.sH + 10, sd * 6.6, 3.0, null, 2.0);
        figure("sk_suit", z.sH + 6, sd * 5.6, .3, 1.3); figure("sk_boss", z.sH + 8.6, sd * 5.9, .3, 1.3); figure("sk_doc", z.sH + 15, sd * 7.0, .3, 1.3);
        bx(S, z.sH + 15, sd * 12.4, 1.4, .1, 3.2, 2.2, "#f4f8fc"); for(let r = 0; r < 4; r++){ const n = r + 2; for(let k = 0; k < n; k++) bx(S, z.sH + 15 + (k - (n - 1) / 2) * .36, sd * 12.32, 4.0 - r * .62, .02, .34 - r * .07, .24 - r * .045, "#20242c"); } }
    // ---- ニート生活の 部屋 ----
    { const z = PL.S0("plan"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 13, .04, b - a + 30, "#6a5478");
        zoneWalls(z, a, b, 12.4, 5.8, "#8a6a98", "#54406a");
        for(let s = a; s < b + 8; s += 9) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; for(let k = -3; k <= 3; k++) bx(S, s + k * .5, q * 12.0, .8, .16, 3.8, .46, k % 2 ? "#4a3a6a" : "#5a4a7a"); }
        put("sk_futon", z.sH + 7, sd * 6.9, 0, 0, 1.35); bx(S, z.sH + 10.6, sd * 9.6, 0, 1.0, .7, 2.6, "#4a3a2a"); put("sk_tv", z.sH + 10.6, sd * 9.5, .7, null, 1.8); figure("sk_takuya", z.sH + 9.6, sd * 6.2, .1, 1.15);
        bx(S, z.sH + 9.6, sd * 6.6, .16, .7, .16, .42, "#2a2e38"); for(const k of [-1, 1]) sp_(S, z.sH + 9.6 + k * .14, sd * 6.5, .36, .045, k > 0 ? "#ff6a6a" : "#5ac8ff", 1, 6);
        for(let i = 0; i < 22; i++){ const q = i % 2 ? sd : -sd; if(q === SS(z) && a + i * 1.7 > z.sH - 6) continue; const s = a - 2 + i * 1.7; put(i % 4 === 0 ? "sk_bag" : i % 4 === 2 ? "sk_pile" : "sk_cup", s, q * R_(5.2, 10), 0, R_(0, TAU), 1.3); } }
    // ---- 選択の 部屋（黒い スーツの 案内人・二まいの 紙）----
    { const z = PL.S0("auth"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .04, 12, .04, b - a + 30, "#1c1430");
        for(let s = a - 4; s < b + 10; s += 6) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; bx(S, s, q * 11.8, 0, .5, 6.6, 6.0, "#2a2040"); bx(GL, s, q * 11.5, 0, .08, .14, 6.0, "#c8a8ff"); cy_(S, s + 3, q * 9.4, 0, .1, .14, 1.4, "#3a2c56", 6); sp_(GL, s + 3, q * 9.4, 1.62, .2, "#ffcc80", 1.3, 7); }
        const sA = z.sH + 9;
        bx(S, sA - 6.4, sd * 9.6, 0, .34, 4.4, 2.6, "#6a4228"); bx(S, sA - 6.4, sd * 9.38, 0, .06, 4.0, 2.2, "#8a5a38"); sp_(S, sA - 5.6, sd * 9.2, 2.0, .12, "#d8b040", 1, 8);
        figure("sk_man", sA - 4.2, sd * 6.8, .3, 1.35); figure("sk_takuya", sA - 1.2, sd * 5.8, .2, 1.25);
        bx(S, sA + 1.6, sd * 7.2, 0, 1.6, .8, 3.4, "#4a3020");
        for(const [ds, c, c2] of [[.6, "#5a8ae8", "#d8e8ff"], [2.6, "#ff9a4a", "#fff0e0"]]){ bx(S, sA + ds, sd * 7.3, 1.2, .08, 2.0, 1.6, c); bx(S, sA + ds, sd * 7.24, 1.36, .02, 1.7, 1.34, c2); for(let r = 0; r < 3; r++) bx(S, sA + ds, sd * 7.21, 2.4 - r * .32, .02, .09, 1.0, c); }
        bx(S, sA + 5.2, sd * 10.4, 0, .4, 5.0, .4, "#3a2c56"); bx(S, sA + 5.2, sd * 10.2, 3.4, .2, 2.4, 2.4, "#6a5a90"); bx(GL, sA + 5.2, sd * 10.06, 3.55, .04, 2.1, 2.1, "#fff8e0"); bx(S, sA + 5.2, sd * 10.0, 4.6, .03, .8, .1, "#2a2a36"); bx(S, sA + 5.2 + .28, sd * 10.0, 4.55, .03, .1, .6, "#2a2a36"); }
    // ---- 月曜日の オフィス（朝）----
    { const z = PL.S0("victory"), {a, b} = ROOM(z), sd = -SS(z);
        bx(G, (a + b) / 2, 0, .05, 16, .04, b - a + 34, "#a8b8c8");
        for(let s = a - 4; s < b + 12; s += 5.2) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; for(const k of [-1, 1]) cy_(S, s + k * 2.4, q * 13.8, 0, .12, .12, 6.4, "#e8f0f8", 6); bx(S, s, q * 13.8, 6.4, .5, .5, 5.2, "#e8f0f8"); bx(S, s, q * 13.8, 0, .5, .7, 5.2, "#c8d4e0"); }
        for(let i = 0; i < 14; i++){ const q = i % 2 ? 1 : -1; if(q === SS(z) && a + i * 2.6 > z.sH - 6) continue; desk(a - 3 + i * 2.6, q * (8.2 + (i % 3) * 1.2)); if(i % 2) man(i + 2, a - 2.4 + i * 2.6, q * 10.6); }
        figure("sk_suit", z.sH + 5.4, sd * 5.5, .3, 1.3); figure("sk_co", z.sH + 7.6, sd * 5.9, .3, 1.35); figure("sk_boss", z.sH + 12, sd * 6.6, .3, 1.3); figure("sk_co2", z.sH + 15, sd * 7.6, .3, 1.2);
        for(let i = 0; i < 16; i++){ const q = i % 2 ? 1 : -1, p = pos(a + i * 4, q * R_(30, 52)); box(S, p.x, p.y - 1, p.z, R_(6, 9), R_(10, 24), R_(6, 9), ["#8ab0d8", "#a8c4e0", "#7aa0c8"][i % 3], p.yaw); }
        const sun = pos(b + 40, sd * 14); sph(GL, sun.x, sun.y + 17, sun.z, 4.4, "#fff2a0", 1, 16);
        for(let i = 0; i < 20; i++){ const an = rnd() * TAU, r = 60 + rnd() * 80, q = pos(z.sH, 0); sph(CL, q.x + Math.cos(an) * r, q.y + 14 + rnd() * 18, q.z + Math.sin(an) * r, 7 + rnd() * 8, "#ffffff", .3, 7); } }
    // ---- 帰り道（夕方の 町）----
    { const z = PL.S0("home"), {a, b} = ROOM(z);
        for(let s = z.s0 - 2; s < z.s1 + 12; s += 9) for(const sd of [-1, 1]){ sakura(s, sd * 10.8); lamp(s + 4.5, sd * 7.0, "#ffcc80"); if(!(sd === SS(z) && s > z.sH - 8)){ block(s + 2, sd * 19, 6 + (((s / 9) | 0) % 3) * 2, ["#d8a890", "#c89898", "#d8b898"][((s / 9) | 0) % 3], 3); bx(S, s + 2, sd * 15.6, 2.6, .9, .14, 5.0, ["#e8583a", "#3a8a6a", "#3a6ab0"][((s / 9) | 0) % 3], 0, 0, sd * .35); } }
        figure("sk_suit", z.sH + 8, -SS(z) * 5.6, .35, 1.35); figure("sk_co", z.sH + 9.4, -SS(z) * 6.0, .35, 1.35); man(2, z.sH + 2, SS(z) * -7.6); }
    // ---- 一年後の 帰り道（おもいでの 道）----
    { const z = PL.S0("farewell"), {a, b} = ROOM(z), [, , c1, c2] = COL.farewell;
        for(let s = a - 2; s < b + 12; s += 7) for(const sd of [-1, 1]){ const q = pos(s, sd * 14.5); if(ART.nearScreen(q.x, q.z, 9)) continue; sakura(s, sd * 14.5); }
        for(let s = a - 2; s < b + 14; s += 4.2) for(const sd of [-1, 1]){ cy_(S, s, sd * 5.4, 0, .05, .06, .9, "#7a5a58", 5); sp_(GL, s, sd * 5.4, 1.05, .26, c2, 1, 6); }
        bx(G, (a + b) / 2, 0, .05, 13, .04, b - a + 26, "#8a6a70");
        const sun = pos(b + 46, -SS(z) * 10); sph(GL, sun.x, sun.y + 9, sun.z, 7, "#ffb060", 1, 18); sph(GL, sun.x, sun.y + 9, sun.z, 9.4, "#ffd8a0", .96, 16); }
    // ---- おまけ：五つの 仕事の 記録（台の 上の 道具）----
    { const z = PL.S0("reveal"), {a, b} = ROOM(z); ART.PYL.length = 0;
        for(let s = a - 2; s < b + 12; s += 6) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; bx(S, s, sd * 12.4, 0, 1.0, 6.4, 5.4, "#7a5a70"); bx(GL, s, sd * 11.86, 4.9, .06, .14, 5.0, "#ffd27a"); }
        const sd = -SS(z), IT = [["sk_pc", 1.0, 0], ["sk_papers", 2.0, 0], ["sk_mic", 1.8, 0], ["sk_mop", 1.2, 0], ["sk_glass", 1.3, .4]];
        for(let i = 0; i < 5; i++){ const s = a + 3 + i * 4.6, lat = sd * 7.6; bx(S, s, lat, 0, 1.5, 1.0, 1.9, "#f4ecd8"); bx(S, s, lat, 1.0, 1.66, .1, 2.06, "#c8a050"); bx(GL, s, lat - sd * .78, .4, .02, .3, 1.3, ["#5ac8ff", "#8ac8a0", "#ff8a5a", "#8affd0", "#c8a8ff"][i]); put(IT[i][0], s, lat, 1.1 + IT[i][2], null, IT[i][1]); ART.PYL.push({x: pos(s, lat).x, y: pos(s, lat).y + 4.2, z: pos(s, lat).z}); }
        for(let s = a - 2; s < b + 12; s += 7) for(const q of [-1, 1]){ if(q === sd) continue; lamp(s + 3, q * 8.8, "#ffe2a8"); }
        bx(G, (a + b) / 2, 0, .05, 18, .04, b - a + 26, "#b89878"); }
    ART.PROPS = PYS;
    return {PEOPLE: ART.PEOPLE};
}
