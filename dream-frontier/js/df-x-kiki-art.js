// ===== 「危機一髪」の 絵：夏の 駅前・草履の お店・雨の 町・スーパー・非常階段・虹の 屋上（ぜんぶ この ゲームの オリジナル。虫は 出さない）=====
import {TAU} from "./df-xlib.js";
import {P, ZC, IMGS, FACES} from "./df-x-kiki-plan.js";
import {makeArt, mixc, ringTunnel} from "./df-x-story-art.js";
const {plan, pos, screenAt} = P;
export const COL = {
    gate: ["#d8e8f8", "#b8c0b0", "#ffd24a", "#8ad0ff"], transfer: ["#e8d8c8", "#c0b4a4", "#ffb060", "#8ad0ff"], chaos: ["#f4e0c8", "#c8a888", "#ff8a6a", "#ffd24a"],
    study: ["#e8d0a8", "#a8845a", "#e8904a", "#ffe0a0"], dad: ["#b8a890", "#7a6a5a", "#ff9a5a", "#ffd8a0"], timeslip: ["#2a3a5a", "#101828", "#8ac8ff", "#d8ecff"], street: ["#f0f4f8", "#c8ccd4", "#5ac8a0", "#ffd24a"],
    cliff: ["#8a8a98", "#4a4a58", "#ff9a5a", "#d8ecff"], lab: ["#9a8a80", "#484450", "#ffd24a", "#8ab8ff"], genius: ["#6a6a7a", "#30303c", "#ffd24a", "#8ab8ff"], plan: ["#8a909c", "#50545e", "#ffd24a", "#8ad0ff"],
    tunnel: ["#3a4050", "#14161e", "#ffb060", "#8ad0ff"], auth: ["#7a808c", "#4a4e58", "#ffd27a", "#8ad0ff"], victory: ["#ffd8c0", "#c8a890", "#ffe27a", "#9ad8ff"], home: ["#f4c8a0", "#a88878", "#ffd27a", "#ff9a7a"], farewell: ["#d89880", "#8a6a78", "#ffc890", "#ffe8b0"], reveal: ["#e8d8c0", "#a88a70", "#ffd27a", "#c8a8ff"]
};
export const ART = makeArt({P, id: "kiki", seed: 52001, imgs: IMGS.concat(FACES), memImgs: ["kk_01", "kk_02", "kk_03", "kk_04", "kk_05", "kk_06", "kk_07", "kk_08", "kk_09", "kk_10", "kk_11", "kk_t0"]});

export function buildModels(K){
    const {box, sph, cyl} = K.h;
    // にんぎょう：足もとが げんてん。 ふく・かみ・かおの いろを かえて つくる
    const doll = (name, o) => { const Q = K.h.model(name).prims, s = o.s || 1;
        for(const sx of [-1, 1]) cyl(Q, sx * .11 * s, 0, 0, .085 * s, .095 * s, .52 * s, o.pants, 8);
        cyl(Q, 0, .5 * s, 0, .2 * s, .3 * s, .56 * s, o.top, 10);
        for(const sx of [-1, 1]){ const up = o.arms === "up" ? 1 : 0; if(up){ cyl(Q, sx * .22 * s, 1.0 * s, 0, .05 * s, .07 * s, .56 * s, o.top, 6); sph(Q, sx * .22 * s, 1.6 * s, 0, .065 * s, "#f4d4bc", 1, 6); } else { cyl(Q, sx * .29 * s, .56 * s, 0, .05 * s, .07 * s, .46 * s, o.top, 6); sph(Q, sx * .29 * s, .55 * s, 0, .065 * s, "#f4d4bc", 1, 6); } }
        sph(Q, 0, 1.28 * s, 0, .25 * s, "#f4d4bc", 1.04, 10); sph(Q, 0, 1.36 * s, -.04 * s, .27 * s, o.hair, .92, 10);
        for(const sx of [-1, 1]) sph(Q, sx * .08 * s, 1.27 * s, .235 * s, .028 * s, "#2a2028", 1, 5);
        if(o.glasses){ for(const sx of [-1, 1]){ box(Q, sx * .09 * s, 1.23 * s, .25 * s, .13 * s, .09 * s, .015 * s, "#2a3a6a"); box(Q, sx * .09 * s, 1.245 * s, .262 * s, .09 * s, .055 * s, .006 * s, "#d8ecff"); } box(Q, 0, 1.28 * s, .26 * s, .06 * s, .015 * s, .01 * s, "#2a3a6a"); }
        if(o.long){ box(Q, 0, .92 * s, -.17 * s, .44 * s, .52 * s, .12 * s, o.hair); }
        if(o.bun) sph(Q, 0, 1.62 * s, -.08 * s, .12 * s, o.hair, 1, 8);
        if(o.cap){ cyl(Q, 0, 1.48 * s, 0, .2 * s, .25 * s, .12 * s, o.cap, 10); box(Q, 0, 1.48 * s, .22 * s, .26 * s, .03 * s, .14 * s, o.cap); }
        if(o.hood){ sph(Q, 0, 1.38 * s, -.07 * s, .31 * s, o.hood, 1, 10); }
        return Q; };
    doll("kk_dai", {pants: "#4a5a7a", top: "#8ac8f0", hair: "#3a2a22", glasses: 1, s: 1.12});
    doll("kk_mahi", {pants: "#f4f0e8", top: "#ffb0c8", hair: "#4a2a20", long: 1});
    doll("kk_aka", {pants: "#4a6a9a", top: "#ffd24a", hair: "#8a5a30", bun: 1});
    doll("kk_dad", {pants: "#3a3a4a", top: "#7a7a8a", hair: "#2a2420", s: 1.08});
    doll("kk_boy", {pants: "#3a5a8a", top: "#6ac89a", hair: "#2a2028", s: .68});
    doll("kk_thief", {pants: "#2a2a36", top: "#8a8a98", hair: "#1a1a20", cap: "#1a1a22", s: 1.05});
    doll("kk_girl", {pants: "#f4c030", top: "#ffd83a", hair: "#3a2420", hood: "#ffd83a", s: .66, arms: "up"});
    doll("kk_girl2", {pants: "#f4c030", top: "#ffd83a", hair: "#3a2420", hood: "#ffd83a", s: .66});
    doll("kk_police", {pants: "#1e2a4a", top: "#2a4a8a", hair: "#2a2420", cap: "#1e2a4a"});
    doll("kk_mom", {pants: "#d8c8b8", top: "#c890a8", hair: "#3a2a20", long: 1});
    // ぞうり（はなおは いろいろ）
    ["#d8453a", "#2a6ab8", "#2a8a5a", "#b060c0"].forEach((c, i) => { const Q = K.h.model("kk_zori" + i).prims;
        for(const sx of [-1, 1]){ box(Q, sx * .17, 0, 0, .22, .07, .52, "#c8a070"); box(Q, sx * .17, .07, 0, .19, .02, .48, "#e8d8b0"); box(Q, sx * .17 - .045, .09, .07, .035, .035, .22, c, -.45); box(Q, sx * .17 + .045, .09, .07, .035, .035, .22, c, .45); sph(Q, sx * .17, .11, .18, .028, c, 1, 5); } });
    { const Q = K.h.model("kk_rain").prims; box(Q, 0, -.45, 0, .022, .9, .022, "#bcd8ff"); }
    ["#ff7a8a", "#6ab0ff", "#8ad0a0", "#e8e8f4", "#ffd24a"].forEach((c, i) => { const Q = K.h.model("kk_umb" + i).prims; cyl(Q, 0, 0, 0, .025, .025, 1.15, "#6a6a78", 6); cyl(Q, 0, 1.12, 0, .04, .72, .26, c, 10); sph(Q, 0, 1.4, 0, .04, "#6a6a78", 1, 5); });
    { const Q = K.h.model("kk_lion").prims;   // ライオンの 形の 置き時計（10時10分）
      box(Q, 0, 0, 0, .9, .16, .5, "#6a4a28"); box(Q, 0, .16, 0, .66, .34, .36, "#c89040");
      sph(Q, 0, .95, 0, .52, "#8a5420", 1, 12); sph(Q, 0, .95, .2, .37, "#e8b860", 1, 12);
      cyl(Q, 0, .78, .5, .24, .24, .05, "#fff6e0", 14); box(Q, -.06, .9, .57, .05, .16, .02, "#2a2028", 0, 0, .95); box(Q, .06, .9, .57, .05, .2, .02, "#2a2028", 0, 0, -1.02);
      for(const sx of [-1, 1]){ sph(Q, sx * .28, 1.38, .1, .12, "#c89040", 1, 8); sph(Q, sx * .14, 1.16, .52, .045, "#2a2028", 1, 6); }
      sph(Q, 0, 1.04, .56, .06, "#6a3a20", 1, 6); box(Q, 0, .66, .5, .22, .09, .06, "#3a1a18"); }
    ["#e8c890", "#a8c8f0", "#f4b0c0"].forEach((c, i) => { const Q = K.h.model("kk_book" + i).prims;   // ういている 本
      box(Q, -.24, 0, 0, .46, .05, .62, c, 0, 0, .22); box(Q, .24, 0, 0, .46, .05, .62, c, 0, 0, -.22); box(Q, -.22, .055, 0, .42, .03, .56, "#fffaf0", 0, 0, .22); box(Q, .22, .055, 0, .42, .03, .56, "#fffaf0", 0, 0, -.22); box(Q, 0, -.03, 0, .08, .08, .64, "#8a5a40"); });
    { const Q = K.h.model("kk_bottle").prims; cyl(Q, 0, 0, 0, .09, .09, .34, "#4a8a5a", 8); cyl(Q, 0, .34, 0, .035, .09, .08, "#4a8a5a", 8); cyl(Q, 0, .42, 0, .035, .035, .12, "#4a8a5a", 8); cyl(Q, 0, .54, 0, .045, .045, .05, "#d8b040", 8); box(Q, 0, .08, .085, .12, .16, .01, "#f4ecd8"); }
}
export function buildStage(K){
    const B = ART.base(K, COL, {floor: "#141a24", noGround: ["cliff"], noHall: ["gate", "transfer", "timeslip", "cliff", "lab", "genius", "tunnel", "victory", "home", "farewell", "reveal"]});
    const {S, G, GL, CL, PL, R_, rnd, SS, bx, cy_, sp_, man, figure, ROOM, box, cyl, sph} = B;
    const tree = (s, lat, c1, c2) => { cy_(S, s, lat, 0, .2, .3, 3.2, "#7a5a3a", 6); sp_(S, s, lat, 4.3, 2.0, c1, .9, 9); sp_(S, s + .8, lat + .6, 5.1, 1.35, c2, .9, 8); };
    const bench = (s, lat) => { bx(S, s, lat, .5, .7, .12, 2.6, "#a87850"); bx(S, s, lat + (lat < 0 ? -.32 : .32), .62, .12, .8, 2.6, "#a87850"); bx(S, s, lat, 0, .5, .5, .2, "#4a3a2a"); };
    const lamp = (s, lat, c) => { cy_(S, s, lat, 0, .07, .1, 3.2, "#4a4e5a", 6); sp_(GL, s, lat, 3.45, .42, c, 1, 7); };
    const planter = (s, lat, c) => { bx(S, s, lat, 0, .8, .55, 1.4, "#c8b8a0"); for(let k = -1; k <= 1; k++) sp_(S, s + k * .4, lat, .75, .26, k ? "#6ab86a" : c, 1, 7); };
    const awning = (s, lat, c1, c2) => { const sd = lat < 0 ? -1 : 1; bx(S, s, lat + sd * 1.6, 0, 3.0, 4.6, 5.6, "#f4ecd8"); bx(S, s, lat + sd * 1.6, 4.6, 3.4, .5, 6.0, "#8a6a50");
        for(let k = -2; k <= 2; k++) bx(S, s + k * 1.1, lat - sd * .1, 3.0, .9, .14, 1.1, k % 2 ? c1 : c2, 0, 0, sd * .42); bx(GL, s, lat + sd * .07, 1.0, .1, 1.7, 4.2, "#fff2d0"); };
    const building = (s, lat, h, c) => { bx(S, s, lat, 0, 5.5, h, 7, c); bx(S, s, lat, h, 6.1, .5, 7.6, mixc(c, "#303040", .4)); const sd = lat < 0 ? -1 : 1; for(let r = 0; r < Math.floor((h - 2) / 2.4); r++) for(let k = -1; k <= 1; k++) bx(GL, s + k * 2.1, lat - sd * 2.8, 1.6 + r * 2.4, .08, 1.3, 1.4, "#cfeaff"); };
    const clockPole = (s, lat) => { cy_(S, s, lat, 0, .14, .2, 5.6, "#3a5a6a", 8); sp_(S, s, lat, 6.1, .72, "#3a5a6a", 1, 12); const sd = lat < 0 ? 1 : -1; bx(GL, s, lat + sd * .68, 5.62, .06, .96, .96, "#fff8e0"); bx(S, s, lat + sd * .73, 6.08, .04, .34, .05, "#2a2a36"); bx(S, s + .12, lat + sd * .73, 6.07, .04, .05, .3, "#2a2a36"); };
    const zstand = (s, lat, i) => { bx(S, s, lat, 0, 1.1, .8, 2.4, "#8a6440"); bx(S, s, lat, .8, 1.3, .08, 2.6, "#c8a070"); const p = pos(s, lat); for(let k = -1; k <= 1; k++){ const q = pos(s + k * .75, lat); PYZ.push({m: "kk_zori" + ((i + k + 4) % 4), x: q.x, y: p.y + .9, z: q.z, yaw: p.yaw + (lat < 0 ? 1.57 : -1.57)}); } };
    const PYZ = [];
    // ---- 夏の 駅前（はじまり）----
    { const z = PL.S0("gate");
        for(let s = z.s0 - 2; s < z.s1 + 10; s += 8) for(const sd of [-1, 1]){ tree(s, sd * 11.6, "#5ab86a", "#8ad880"); if(((s / 8) | 0) % 2 === 0) planter(s + 4, sd * 7.4, "#ff9ac0"); }
        const sd = -SS(z); bx(S, z.sH + 4, sd * 22, 0, 9, 8, 30, "#e8e4d8"); bx(S, z.sH + 4, sd * 22, 8, 10, .8, 31, "#c87058"); for(let k = -6; k <= 6; k++){ bx(GL, z.sH + 4 + k * 2.2, sd * 17.4, 3.6, .08, 2.6, 1.6, "#cfeaff"); } bx(S, z.sH + 4, sd * 17.2, 0, .4, 3.2, 7, "#5a6a78");
        clockPole(z.sH - 6, sd * 8.6); for(const q of [-1, 1]){ cy_(S, z.sH - 2, q * 8.8, 0, .25, .3, 6, "#4a6a8a", 8); } bx(S, z.sH - 2, 0, 6, 18.6, .7, 1.0, "#4a6a8a"); bx(GL, z.sH - 2, 0, 5.85, 17, .1, .2, "#ffd24a");
        for(let i = 0; i < 10; i++) man(i, z.s0 + 4 + i * 4.3, (i % 2 ? 1 : -1) * R_(5.6, 7.4)); }
    // ---- 待ち合わせ（人混み）----
    { const z = PL.S0("transfer"), {a, b} = ROOM(z);
        bx(G, (a + b) / 2, 0, .04, 14, .04, b - a + 36, "#c8bca8");
        for(let s = a - 6; s < b + 12; s += 10) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; building(s, sd * 17, 8 + (((s / 10) | 0) % 3) * 2.4, ["#d8c8e8", "#c8e0d0", "#f0d8c0"][((s / 10) | 0) % 3]); if(((s / 10) | 0) % 2) bench(s + 5, sd * 8); else lamp(s + 5, sd * 7.6, "#ffe9a0"); }
        for(let i = 0; i < 22; i++){ const sd = i % 2 ? 1 : -1; if(sd === SS(z) && a + i * 2 > z.sH - 6) continue; man(i + 1, a - 8 + i * 2.2, sd * R_(5.4, 10)); }
        figure("kk_dai", z.sH + 7, -SS(z) * 5.6, .35, 1.35); figure("kk_mahi", z.sH + 8.4, -SS(z) * 6.4, .35, 1.35); figure("kk_aka", z.sH + 9.6, -SS(z) * 5.4, .35, 1.35); }
    // ---- デートプラン（商店街）----
    { const z = PL.S0("chaos"), {a, b} = ROOM(z);
        for(let s = a - 6; s < b + 12; s += 6.6) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; awning(s, sd * 9.4, ["#ff8a6a", "#5ac8a0", "#6ab0ff", "#ffd24a"][((s / 6.6) | 0) & 3], "#fff8ee"); }
        for(let s = a; s < b + 6; s += 8){ bx(S, s, 0, 6.6, 17, .1, .1, "#5a4a40"); for(let k = -3; k <= 3; k++){ sp_(GL, s, k * 2.4, 6.2, .34, k % 2 ? "#ff7a5a" : "#ffe27a", 1.2, 7); } }
        for(let i = 0; i < 8; i++) man(i + 2, a + 2 + i * 4, (i % 2 ? 1 : -1) * R_(5.4, 7)); }
    // ---- 草履の お店 ----
    { const z = PL.S0("study"), {a, b} = ROOM(z);
        for(const sd of [-1, 1]){ if(sd === SS(z)) continue; bx(S, (a + b) / 2, sd * 15, 0, .5, 7, b - a + 20, "#d8b888"); for(let y = 1.4; y < 5; y += 1.3) bx(S, (a + b) / 2, sd * 14.4, y, .9, .1, b - a + 16, "#8a6440");
            for(let s = a; s < b + 6; s += 1.9) for(let y = 1.5; y < 5; y += 1.3){ const q = pos(s, sd * 14.4); PYZ.push({m: "kk_zori" + (((s * 3 + y * 5) | 0) & 3), x: q.x, y: q.y + y, z: q.z, yaw: q.yaw + (sd < 0 ? 1.57 : -1.57)}); } }
        let i = 0; for(let s = a + 2; s < b; s += 6.2) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; zstand(s, sd * 7.6, i++); if(i % 3 === 0) lamp(s + 3, sd * 9.6, "#ffd8a0"); }
        for(let k = -5; k <= 5; k++){ bx(S, a - 1, k * 1.5, 4.4, 1.3, 1.5, .08, k % 2 ? "#2a4a8a" : "#e8e0d0"); } bx(S, a - 1, 0, 5.9, 17, .18, .18, "#6a4a30"); for(const sd of [-1, 1]) cy_(S, a - 1, sd * 8.6, 0, .2, .24, 6.2, "#6a4a30", 8);
        for(let s = a + 1; s < b; s += 9){ for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; sp_(GL, s, sd * 5.6, 4.4, .42, "#ffdca0", 1.3, 8); cy_(S, s, sd * 5.6, 4.85, .03, .03, 1.6, "#3a2a20", 5); } }
        figure("kk_mahi", z.sH + 6, -SS(z) * 5.6, .35, 1.35); figure("kk_aka", z.sH + 8, -SS(z) * 5.8, .35, 1.35); man(5, z.sH + 11, -SS(z) * 8.8); }
    // ---- 見て見ぬふりは しない（路地）----
    { const z = PL.S0("dad"), {a, b} = ROOM(z), sd0 = -SS(z);
        for(let s = a - 4; s < b + 10; s += 5.4) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; bx(S, s, sd * 11.4, 0, .6, 4.6 + (((s / 5.4) | 0) % 3) * 1.1, 5.2, ["#b8a890", "#a89888", "#c0b098"][((s / 5.4) | 0) % 3]); bx(S, s, sd * 11.2, 4.6 + (((s / 5.4) | 0) % 3) * 1.1, 1.2, .26, 5.4, "#6a5a50"); if(((s / 5.4) | 0) % 2) planter(s, sd * 9.2, "#ffb0c0"); }
        figure("kk_dad", z.sH + 9, sd0 * 6.4, .35, 1.45); figure("kk_boy", z.sH + 10.9, sd0 * 6.6, .35, 1.45); figure("kk_dai", z.sH + 10, sd0 * 6.2, .35, 1.45);
        for(let i = 0; i < 6; i++) man(i + 4, a + 2 + i * 5, sd0 * R_(8, 9.6)); }
    // ---- 雨の わ（ゲリラ豪雨）／ 屋上への 階段 ----
    ringTunnel(B, pos, PL.S0("timeslip"), COL.timeslip, "ring");
    ringTunnel(B, pos, PL.S0("tunnel"), COL.tunnel, "frame");
    for(let s = PL.S0("tunnel").s0 + 6, k = 0; s < PL.S0("tunnel").s1 + 6; s += 2.4, k++){ bx(S, s, -4.6, .3 + (k % 6) * .5, 1.6, .16, .8, "#5a606c"); bx(S, s, 4.6, .3 + (k % 6) * .5, 1.6, .16, .8, "#5a606c"); }
    // ---- スーパー ----
    { const z = PL.S0("street"), {a, b} = ROOM(z);
        bx(G, (a + b) / 2, 0, .04, 13, .04, b - a + 36, "#e8ecf0");
        const PKG = ["#ff7a6a", "#ffd24a", "#6ac88a", "#6ab0ff", "#c890e0"];
        for(let s = a - 6; s < b + 12; s += 5.8) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; bx(S, s, sd * 10.4, 0, 1.4, 3.4, 4.6, "#f4f6f8");
            for(let y = .5; y < 3.2; y += .95){ bx(S, s, sd * 9.6, y - .08, .3, .08, 4.6, "#c8ccd4"); for(let k = -2; k <= 2; k++) bx(S, s + k * .85, sd * 9.62, y, .34, .55 + ((k + y * 2) % 2) * .1, .6, PKG[Math.abs((k + (y * 3 | 0) + (s | 0))) % 5]); }
            bx(S, s, sd * 10.4, 3.4, 1.6, .3, 4.8, "#5ac8a0"); }
        for(let s = a; s < b + 8; s += 7){ for(let k = -1; k <= 1; k++) bx(GL, s, k * 4, 6.2, 1.8, .08, 3.4, "#ffffff"); }
        for(const [s, lat] of [[a + 4, -SS(z) * 6.4], [a + 11, -SS(z) * 6.6]]){ bx(S, s, lat, 0, 1.2, 1.0, 2.6, "#d8dce4"); bx(S, s, lat, 1.0, 1.3, .1, 2.7, "#4a4e58"); bx(S, s + .8, lat, 1.1, .4, .5, .4, "#2a2e38"); }
        figure("kk_mahi", z.sH + 6, -SS(z) * 5.4, .35, 1.3); figure("kk_aka", z.sH + 7.4, -SS(z) * 6.2, .35, 1.3); figure("kk_dai", z.sH + 8.8, -SS(z) * 5.3, .35, 1.3); figure("kk_thief", z.sH + 16, SS(z) * -7.6, .35, 1.35);
        for(let i = 0; i < 5; i++) man(i + 1, a + 4 + i * 5.3, -SS(z) * R_(7.4, 8.4)); }
    // ---- 非常階段（犯人を 追って 上へ）----
    { const z = PL.S0("cliff"), Hc = pos(z.sH, 0).y, sd = -SS(z);
        const sl = (s) => { const a = pos(s - 2.7, 0), b = pos(s + 2.7, 0); return {mid: (a.y + b.y) / 2, pit: Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z))}; };   // 2027-01-02：坂の 板と てすりは 坂の 向きに かたむける（水平の板が 乗り物を すり抜けていた）
        for(let s = z.s0 + 14; s < z.s1 + 4; s += 5.2){ const p = pos(s, 0); if(p.y < 3) continue; const k0 = sl(s), up = k0.mid - p.y; bx(S, s, 0, up - .38, 9.4, .34, 5.5, "#6a6e7a", 0, -k0.pit);
            for(const q of [-1, 1]){ bx(S, s, q * 4.6, up + .9, .14, .14, 5.4, "#c8ccd8", 0, -k0.pit); for(let k = -1; k <= 1; k++) cy_(S, s + k * 1.7, q * 4.6, 0, .05, .05, .95, "#c8ccd8", 5); } }
        for(let s = z.s0 + 10; s < z.s1 + 8; s += 9){ const p = pos(s, 0); const q = pos(s, sd * 11.5); cyl(S, q.x, -1, q.z, 0, 0, .1, "#000000", 4);
            box(S, q.x, -1, q.z, 7, p.y + 9, 8.4, ["#9a8a7a", "#8a7a70", "#a89888"][((s / 9) | 0) % 3], q.yaw);
            for(let y = 1.6; y < p.y + 7; y += 3.2) for(let k = -1; k <= 1; k++){ const w = pos(s + k * 2.6, sd * 7.9); box(GL, w.x, y, w.z, .08, 1.4, 1.5, (k + (y | 0)) % 3 ? "#ffe2a8" : "#8ab8e8", w.yaw); } }
        for(let i = 0; i < 16; i++){ const s = z.s0 + 8 + i * 4.4, q = pos(s, -sd * R_(22, 44)); box(S, q.x, -1, q.z, R_(6, 10), R_(8, 22), R_(6, 10), ["#5a6070", "#4a5060", "#6a6878"][i % 3], q.yaw); }
        for(let i = 0; i < 30; i++){ const a = rnd() * TAU, r = 30 + rnd() * 110; sph(CL, pos(z.sH, 0).x + Math.cos(a) * r, Hc + 16 + rnd() * 14, pos(z.sH, 0).z + Math.sin(a) * r, 9 + rnd() * 9, "#8a90a0", .3, 7); } }
    // ---- 3階の 踊り場と 雨どい（女の子を 助ける）----
    const rescue = (z, reach) => { const sd = -SS(z), s0 = z.sH + 11;
        bx(S, s0, sd * 12.4, 0, 2.6, 11, 11, "#9a8a80"); for(let y = 1.4; y < 10; y += 3) for(let k = -1; k <= 1; k += 2){ bx(GL, s0 + k * 3.8, sd * 11.02, y, .08, 1.6, 1.6, "#ffe2a8"); }
        bx(S, s0, sd * 10.2, 6.2, 2.2, .3, 6.4, "#5a606c"); for(let k = -3; k <= 3; k++) cy_(S, s0 + k * .95, sd * 9.2, 6.5, .04, .04, 1.0, "#c8ccd8", 5); bx(S, s0, sd * 9.2, 7.5, .12, .1, 6.4, "#c8ccd8");
        cy_(S, s0 - 1.9, sd * 8.95, 0, .11, .11, 6.4, "#7a8490", 8); bx(S, s0 - 1.3, sd * 8.95, 6.2, .14, .14, 1.4, "#7a8490");
        figure("kk_girl", s0 - 1.4, sd * 8.75, 4.55 + (reach ? .15 : 0), 1.4); figure("kk_dai", s0 - 1.4 + (reach ? .15 : .8), sd * 9.6, 6.6, 1.35);
        figure("kk_mahi", s0 + .1, sd * 10.4, 6.6, 1.25); figure("kk_aka", s0 + 1.4, sd * 10.5, 6.6, 1.25); };
    for(const id of ["lab", "genius"]){ const z = PL.S0(id), {a, b} = ROOM(z);
        bx(G, (a + b) / 2, 0, .04, 12, .04, b - a + 36, "#3a3e4a");
        for(let s = a - 4; s < b + 12; s += 8) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; if(sd === -SS(z) && Math.abs(s - (z.sH + 11)) < 9) continue; building(s, sd * 18, 7 + (((s / 8) | 0) % 3) * 2.6, ["#8a8490", "#7a8088", "#948880"][((s / 8) | 0) % 3]); }
        for(let i = 0; i < 9; i++){ const sd = i % 2 ? 1 : -1; if(sd === SS(z)) continue; const s = a + 1 + i * 3, p = pos(s, sd * R_(6, 7.6)); PYZ.push({m: "kk_umb" + (i % 5), x: p.x, y: p.y + .1, z: p.z, yaw: 0}); man(i + 2, s, sd * 6.8); }
        rescue(z, id === "genius"); }
    // ---- 閉じた 扉の 踊り場 ----
    { const z = PL.S0("plan"), {a, b} = ROOM(z), sd = -SS(z);
        for(let s = a - 2; s < b + 10; s += 6) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; bx(S, s, q * 11, 0, .6, 7.4, 5.8, "#8a909c"); bx(S, s, q * 10.6, 3.4, .16, .2, 5.8, "#ffd24a"); if(((s / 6) | 0) % 2) lamp(s + 3, q * 8.6, "#ffe2a8"); }
        bx(S, z.sH + 9, sd * 9.4, 0, .4, 4.4, 2.8, "#4a5a68"); bx(S, z.sH + 9, sd * 9.14, 0, .1, 4.1, 2.4, "#6a7a8c"); sp_(S, z.sH + 8.2, sd * 9.0, 2.0, .14, "#d8b040", 1, 8); bx(GL, z.sH + 9, sd * 9.0, 4.55, .1, .34, 1.6, "#ff6a5a");
        figure("kk_girl2", z.sH + 6.4, sd * 6.6, .35, 1.45); figure("kk_dai", z.sH + 7.6, sd * 6.9, .35, 1.35); figure("kk_mahi", z.sH + 5.2, sd * 7.1, .35, 1.3); figure("kk_aka", z.sH + 11.2, sd * 7.0, .35, 1.3); }
    // ---- 暗号の 扉（屋上の 手前）----
    { const z = PL.S0("auth"), {a, b} = ROOM(z), L = -SS(z) * 7.4;
        for(let s = a - 2; s < b + 10; s += 6) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; bx(S, s, sd * 11.6, 0, .6, 6.6, 5.8, "#6e7480"); cy_(S, s + 3, sd * 11, 0, .18, .2, 6.8, "#4a505a", 6); if(((s / 6) | 0) % 2 === 0) sp_(GL, s + 3, sd * 10.6, 5.6, .34, "#ffd27a", 1, 8); }
        const sS = z.s1 - 11; bx(S, sS, L, 0, .5, 5.0, 3.0, "#3a4450"); bx(S, sS, L + SS(z) * .3, 0, .14, 4.6, 2.6, "#5a6674");
        { const q = L + SS(z) * .46; bx(S, sS - 2.1, q, 1.5, .12, 1.3, .9, "#20262e"); bx(GL, sS - 2.1, q + SS(z) * .08, 2.44, .04, .24, .62, "#8affd0"); for(let r = 0; r < 4; r++) for(let k = -1; k <= 1; k++) bx(S, sS - 2.1 + k * .24, q + SS(z) * .08, 1.62 + r * .19, .04, .13, .17, "#d8dce4"); }
        bx(S, sS - 4.6, L + SS(z) * 1.2, 0, 1.2, .9, 1.4, "#6a4a30"); { const p = pos(sS - 4.6, L + SS(z) * 1.2); PYZ.push({m: "kk_lion", x: p.x, y: p.y + .9, z: p.z, yaw: p.yaw + (-SS(z) < 0 ? 1.57 : -1.57), sc: 1.25}); }
        bx(S, sS + 3.4, L + SS(z) * .25, 1.6, .2, 2.6, 2.6, "#e8e0cc"); for(let k = 0; k < 3; k++) bx(S, sS + 3.4, L + SS(z) * .38, 3.4 - k * .65, .05, .34, 2.1, ["#8ac8ff", "#d8a040", "#ffd24a"][k]);
        figure("kk_girl2", sS - 7, L + SS(z) * 1.6, .25, 1.45); figure("kk_dai", sS - 1, L + SS(z) * 2.0, .25, 1.35); figure("kk_mahi", sS + 1.4, L + SS(z) * 2.3, .25, 1.3); figure("kk_aka", sS + 4.8, L + SS(z) * 1.8, .25, 1.3); }
    // ---- 虹の 屋上 ----
    { const z = PL.S0("victory"), {a, b} = ROOM(z), sd = -SS(z);
        for(let s = a - 4; s < b + 12; s += 3) for(const q of [-1, 1]){ if(q === SS(z) && s > z.sH - 6) continue; cy_(S, s, q * 8.8, 0, .06, .06, 1.3, "#d8dce8", 5); bx(S, s, q * 8.8, 1.3, .12, .1, 3.0, "#d8dce8"); }
        for(let i = 0; i < 4; i++){ const q = -SS(z) * (i % 2 ? 13 : 15); bx(S, a + 4 + i * 9, q, 0, 3, 2.2, 3, "#b8b0a8"); cy_(S, a + 4 + i * 9, q, 2.2, 1.2, 1.3, 1.8, "#8a98a8", 12); }
        const q0 = pos(z.s1 + 14, 0), COLR = ["#ff6a6a", "#ffa04a", "#ffe04a", "#6ad86a", "#5ac8ff", "#6a7aff", "#b070ff"];
        for(let i = 0; i < 7; i++){ const R = 36 - i * 1.3, n = 46; for(let k = 0; k <= n; k++){ const an = .16 + k / n * (Math.PI - .32), cx_ = Math.cos(an) * R, cy2 = Math.sin(an) * R - 8; box(GL, q0.x + Math.cos(q0.yaw) * cx_, q0.y + cy2, q0.z - Math.sin(q0.yaw) * cx_, R * (Math.PI - .32) / n * 1.06, 1.15, .3, COLR[i], q0.yaw, 0, an + Math.PI / 2); } }
        for(let i = 0; i < 28; i++){ const an = rnd() * TAU, r = 60 + rnd() * 90; sph(CL, q0.x + Math.cos(an) * r, q0.y + 6 + rnd() * 22, q0.z + Math.sin(an) * r, 8 + rnd() * 9, i % 2 ? "#ffd0b0" : "#ffe8d8", .3, 7); }
        figure("kk_thief", z.sH + 13, sd * 7.4, .35, 1.25); figure("kk_police", z.sH + 14.6, sd * 7.0, .35, 1.4); figure("kk_mom", z.sH + 8.2, sd * 6.6, .35, 1.35); figure("kk_girl2", z.sH + 6.9, sd * 6.4, .35, 1.45); figure("kk_dai", z.sH + 4.6, sd * 6.2, .35, 1.35); }
    // ---- 帰り道（夕方の 町）----
    { const z = PL.S0("home"), {a, b} = ROOM(z);
        for(let s = z.s0 - 2; s < z.s1 + 12; s += 9) for(const sd of [-1, 1]){ tree(s, sd * 10.6, "#c89040", "#e0b050"); lamp(s + 4.5, sd * 7.0, "#ffcc80"); if(!(sd === SS(z) && s > z.sH - 8)) building(s + 2, sd * 18.6, 6 + (((s / 9) | 0) % 3) * 2, ["#d8a890", "#c89898", "#d8b898"][((s / 9) | 0) % 3]); }
        figure("kk_dai", z.sH + 8, -SS(z) * 5.6, .35, 1.35); figure("kk_mahi", z.sH + 9.3, -SS(z) * 6.1, .35, 1.35); figure("kk_aka", z.sH + 10.5, -SS(z) * 5.5, .35, 1.35); }
    // ---- 夕焼けの 告白（おもいでの 道）----
    { const z = PL.S0("farewell"), {a, b} = ROOM(z), [, , c1, c2] = COL.farewell;
        for(let s = a - 2; s < b + 12; s += 7) for(const sd of [-1, 1]){ const q = pos(s, sd * 14.5); if(ART.nearScreen(q.x, q.z, 9)) continue; tree(s, sd * 14.5, "#d8704a", "#f09060"); }
        for(let s = a - 2; s < b + 14; s += 4.2) for(const sd of [-1, 1]){ cy_(S, s, sd * 5.4, 0, .05, .06, .9, "#7a5a58", 5); sp_(GL, s, sd * 5.4, 1.05, .26, c2, 1, 6); }
        bx(G, (a + b) / 2, 0, .05, 13, .04, b - a + 26, "#8a6a70");
        const sun = pos(b + 46, -SS(z) * 10); sph(GL, sun.x, sun.y + 9, sun.z, 7, "#ffb060", 1, 18); sph(GL, sun.x, sun.y + 9, sun.z, 9.4, "#ffd8a0", .96, 16); }
    // ---- おまけ：一冊の 本 ----
    { const z = PL.S0("reveal"), {a, b} = ROOM(z); ART.PYL.length = 0;
        for(let s = a - 2; s < b + 12; s += 6) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; bx(S, s, sd * 12.4, 0, 1.0, 6.4, 5.4, "#8a5a40"); for(let y = .4; y < 6; y += 1.45){ bx(S, s, sd * 11.8, y, .24, .1, 5.2, "#5a3a28"); for(let k = -5; k <= 5; k++) bx(S, s + k * .44, sd * 11.86, y + .1, .2, .8 + ((k * 7 + (y | 0) * 3) % 3) * .14, .3, ["#c85a5a", "#5a7ac8", "#5aa870", "#d8a840", "#8a5ab0"][Math.abs(k + (y | 0) + (s | 0)) % 5]); } }
        for(let s = a - 2; s < b + 12; s += 7) for(const sd of [-1, 1]){ const p = pos(s, sd * 9.2); ART.PYL.push({x: p.x, y: p.y + 4.6, z: p.z}); lamp(s + 3, sd * 8.8, "#ffe2a8"); }
        bx(G, (a + b) / 2, 0, .05, 18, .04, b - a + 26, "#b89878"); }
    ART.PROPS = PYZ;
    return {PEOPLE: ART.PEOPLE};
}
