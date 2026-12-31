// ===== お店の 内装（はいって あるける へや）2026-12-19 =====
//   店の まえで E → くらく なって、店ごとの 専用の へやへ。 カウンターで ちゅうもん（これまでの メニュー）、でぐちで そとへ もどる。
//   へやは パークから はなれた ばしょ（z=700 の ならび）に つくり、はいって いるあいだだけ 見せる（げんざいの へやだけ ひょうじ）。
//   へやの なかは JS で あるく（へやの かべ・かぐに ぶつかる）。 ひとの すがたは dyn（店の ひと・おきゃくさん）。
import {SHOPS} from "./df-x-shops.js";

const TAU = Math.PI * 2, sn = Math.sin, cs = Math.cos;
export const INT = {};                       // 店id → へやの じょうほう
export const INT_LAYERS = {};                // 店id → レイヤーid の いちらん（main.js が 見せる・かくす）
const hv = (i) => { let v = Math.imul(i + 1, 2654435761) >>> 0; v ^= v >>> 15; v = Math.imul(v, 2246822519) >>> 0; v ^= v >>> 13; return (v >>> 0) / 4294967296; };
const PAL = ["#ff6a8a", "#ffd24a", "#6ad8a0", "#6ab8ff", "#b08aff", "#ff9a4a"];

// 店ごとの いろ・ようす
const TH = {
    resto_c: {wall: "#f6efe0", wall2: "#b8dca8", trim: "#ffffff", floor: "tile", fcol: "#fff4d8", ceil: "#fffaf0", counter: "#e8d8b8", top: "#ffffff", lamp: "#fff0c0", fog: [.98, .95, .88], W: 24, D: 18},
    resto_g: {wall: "#7a5236", wall2: "#4e3322", trim: "#c89a5a", floor: "wood", fcol: "#c9a070", ceil: "#5a3c28", counter: "#6a4630", top: "#d8b078", lamp: "#9affd0", fog: [.5, .4, .5], W: 24, D: 18},
    resto_l: {wall: "#cfeaff", wall2: "#2a6fd0", trim: "#ffffff", floor: "tile", fcol: "#c4e4ff", ceil: "#eaf6ff", counter: "#1f5fb8", top: "#f4fbff", lamp: "#bff4ff", fog: [.85, .94, 1], W: 24, D: 18},
    resto_y: {wall: "#ffb090", wall2: "#d84a2a", trim: "#ffd24a", floor: "wood", fcol: "#e8b880", ceil: "#fff0c0", counter: "#c8381a", top: "#ffe08a", lamp: "#ffd890", fog: [1, .88, .76], W: 26, D: 18},
    resto_e: {wall: "#241c52", wall2: "#161238", trim: "#8a7aff", floor: "tile", fcol: "#3a3270", ceil: "#14102e", counter: "#3a2e84", top: "#ffe9a0", lamp: "#ffe9a0", fog: [.16, .14, .34], W: 24, D: 18},
    toy: {wall: "#ffe4f0", wall2: "#ff8ab8", trim: "#ffd24a", floor: "wood", fcol: "#ffe6b0", ceil: "#fff7e8", counter: "#6ab8ff", top: "#fff2a0", lamp: "#fff0d0", fog: [1, .93, .96], W: 30, D: 20},
    snack_sw: {wall: "#ffe0ec", wall2: "#ff9ac0", trim: "#ffffff", floor: "tile", fcol: "#ffd8e8", ceil: "#fff4f8", counter: "#ff9ac0", top: "#ffffff", lamp: "#ffe8f4", fog: [1, .9, .95], W: 22, D: 16},
    snack_bk: {wall: "#f2dcb4", wall2: "#a8703c", trim: "#7a4a24", floor: "wood", fcol: "#d8a868", ceil: "#e8c898", counter: "#8a5630", top: "#e8c488", lamp: "#ffd8a0", fog: [1, .9, .76], W: 22, D: 16},
    gift: {wall: "#e8f0ff", wall2: "#8a9aff", trim: "#ffd24a", floor: "wood", fcol: "#f0d4a8", ceil: "#f8fbff", counter: "#a86ae8", top: "#fff0c0", lamp: "#fff0e0", fog: [.94, .95, 1], W: 22, D: 16},
    hat: {wall: "#f0e4d4", wall2: "#7a2a3a", trim: "#d8aa44", floor: "wood", fcol: "#b88858", ceil: "#f4e8d8", counter: "#5a2230", top: "#d8aa44", lamp: "#ffe0b0", fog: [.96, .9, .84], W: 22, D: 16}
};
const H = 5.2;

export const shopint = {
    build(K){
        const h = K.h; let idx = 0;
        for(const s of SHOPS){ const th = TH[s.id]; if(!th){ idx++; continue; } buildRoom(h, s, th, -270 + idx * 60, 700); idx++; }
    }
};

function buildRoom(h, s, th, cx, cz){
    const {layer, box, cyl, sph, pln} = h, id = "sint_" + s.id, W = th.W, D = th.D;
    const S = layer(id + "_s", {hidden: true}).prims, FL = layer(id + "_f", {hidden: true, tex: th.floor}).prims, GL = layer(id + "_g", {hidden: true, add: true, tint: [.34, .34, .34, .34]}).prims;
    INT_LAYERS[s.id] = [id + "_s", id + "_f", id + "_g"];
    const x0 = cx - W / 2, x1 = cx + W / 2, z0 = cz - D / 2, z1 = cz + D / 2;
    const R = INT[s.id] = {id: s.id, cx, cz, W, D, x0, x1, z0, z1, rects: [], circ: [], staff: [], diners: [], pr: [],
        door: {x: cx, z: z1 - 1.2}, counter: {x: cx, z: z0 + 5.4}, start: {x: cx, z: z1 - 1.7},
        env: {fog: th.fog, near: 26, far: 90, amb: [.95, .93, .9], light: [.2, .9, .25], sun: s.id === "resto_e" ? .25 : .55}};
    if(s.id === "resto_e") R.env.amb = [.7, .72, .95];
    if(s.id === "resto_g") R.env.amb = [.85, .8, .9];
    const bx = (x, y, z, w, hh, d, c, ry) => box(S, x, y, z, w, hh, d, c, ry);
    const rect = (xa, xb, za, zb) => R.rects.push([xa, xb, za, zb]);
    const bxc = (x, y, z, w, hh, d, c) => { box(S, x, y, z, w, hh, d, c); rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2); };
    const circ = (x, z, r) => R.circ.push([x, z, r]);
    const glow = (x, y, z, r, c) => sph(S, x, y, z, r, c, 1, 8);
    const halo = (x, y, z, w, c) => sph(GL, x, y, z, w / 3, c, 1, 8);
    // かべぎわの ざひょう（side: n 北=カウンターの かべ／s 南=でぐち／w 西／e 東、u: かべに そった いち、d: かべから なかへの きょり）
    const wp = (side, u, d) => side === "n" ? [cx + u, z0 + d] : side === "s" ? [cx + u, z1 - d] : side === "w" ? [x0 + d, cz + u] : [x1 - d, cz + u];
    const wbx = (side, u, y, d, w, hh, dd, c) => { const [x, z] = wp(side, u, d); if(side === "n" || side === "s") bx(x, y, z, w, hh, dd, c); else bx(x, y, z, dd, hh, w, c); };
    const wrc = (side, u, d, w, dd) => { const [x, z] = wp(side, u, d), ns = side === "n" || side === "s", a = (ns ? w : dd) / 2, b = (ns ? dd : w) / 2; rect(x - a, x + a, z - b, z + b); };
    const pr = (img, x, y, z, hh, w, yaw) => R.pr.push({img: "prop/" + img, x, y, z, h: hh, w, yaw: yaw || 0, keep: true});

    // ---- からだ（ゆか・かべ・てんじょう）----
    pln(FL, cx, .02, cz, W, D, th.fcol, W / 2.6, D / 2.6);
    bx(cx, 0, z0 - .2, W + .8, H, .4, th.wall); bx(x0 - .2, 0, cz, .4, H, D, th.wall); bx(x1 + .2, 0, cz, .4, H, D, th.wall);
    const dw = 3.4; bx((x0 - .4 + cx - dw / 2) / 2, 0, z1 + .2, cx - dw / 2 - (x0 - .4), H, .4, th.wall); bx((x1 + .4 + cx + dw / 2) / 2, 0, z1 + .2, x1 + .4 - cx - dw / 2, H, .4, th.wall); bx(cx, 3.1, z1 + .2, dw, H - 3.1, .4, th.wall);
    bx(cx, H, cz, W + .8, .3, D + .8, th.ceil);
    if(s.id !== "resto_e" && s.id !== "resto_g") box(GL, cx, H - .04, cz, W - .6, .02, D - .6, "#fff4e0");   // てんじょうが くらく ならないよう ほんのり あかるく
    for(const side of ["n", "s", "w", "e"]){ const L = (side === "n" || side === "s") ? W : D; for(const [y, hh, c, d] of [[0, 1.1, th.wall2, .05], [1.1, .09, th.trim, .08], [H - .22, .22, th.trim, .08], [0, .16, th.trim, .08]]){
        if(side === "s"){ for(const sg of [-1, 1]){ const a = dw / 2 + .2, b = L / 2; const [x, z] = wp("s", sg * (a + b) / 2, d / 2); bx(x, y, z, b - a, hh, d, c); } } else wbx(side, 0, y, d / 2, L, hh, d, c); } }
    // まど（西と 東）
    for(const side of ["w", "e"]) for(const u of [-4.8, 0, 4.8]){ wbx(side, u, 1.5, .05, 2.5, 2.0, .1, th.trim); wbx(side, u, 1.65, .09, 2.2, 1.7, .08, s.id === "resto_e" ? "#20206a" : "#eaf8ff"); wbx(side, u, 2.45, .13, .1, 1.7, .08, th.trim); wbx(side, u, 2.45, .13, 2.2, .08, .08, th.trim); }
    if(s.id === "resto_e") for(const side of ["w", "e"]) for(const u of [-4.8, 0, 4.8]) for(let i = 0; i < 4; i++){ const [x, z] = wp(side, u + (hv(i + u * 3) - .5) * 1.8, .16); sph(S, x, 1.9 + hv(i * 7 + u) * 1.1, z, .05, "#fff6c0", 1, 5); }
    // でぐち（そとの ひかり・ドアわく・マット）
    bx(cx, 0, z1 + .38, dw - .2, 3.1, .08, "#f4fbff"); for(const sg of [-1, 1]) bx(cx + sg * (dw / 2 - .08), 0, z1 - .08, .18, 3.1, .22, th.trim); bx(cx, 3.0, z1 - .08, dw, .2, .22, th.trim); bx(cx, .02, z1 - .9, 2.6, .03, 1.1, "#c0392b");
    pr("sign_exit", cx, 3.3, z1 - .22, .6, 1.7, Math.PI); halo(cx, 1.5, z1 - .3, 1, "#a8ffc8");
    // ---- カウンターと おみせの ひと ----
    const cw = 7.2, cb = z0 + 2.7; bxc(cx, 0, cb, cw, 1.0, 1.2, th.counter); bx(cx, 1.0, cb + .05, cw + .3, .1, 1.6, th.top);
    bx(cx - 2.4, 1.1, cb - .1, .55, .38, .45, "#333344"); bx(cx - 2.4, 1.2, cb + .13, .42, .2, .04, "#9affc8"); sph(S, cx + 1.2, 1.17, cb + .3, .1, "#ffd24a", .8, 8); cyl(S, cx + 1.2, 1.1, cb + .3, .14, .16, .05, "#e8b830", 10);
    rect(cx - 4.6, cx + 4.6, z0, z0 + 3.4);
    for(const sg of [-1, 1]) bx(cx + sg * 4.35, 0, z0 + 1.7, .3, 1.0, 3.4, th.counter);
    pr("sign_counter", cx + 2.4, 1.1, cb + .86, .78, 1.5, 0);
    { const two = ["resto_g", "resto_y", "toy"].includes(s.id); pr("sign_in_" + s.id, cx, 3.15, z0 + .14, two ? 1.86 : 1.47, 4.4, 0); }
    const mb = (side, u) => { wbx(side, u, 1.5, .1, 2.0, 1.4, .08, "#2c3a2e"); wbx(side, u, 1.45, .09, 2.2, 1.6, .06, th.trim); for(let i = 0; i < 4; i++) wbx(side, u + (i % 2 ? .1 : -.1), 2.6 - i * .28, .16, 1.1 + (i % 3) * .2, .09, .03, PAL[(i + 2) % 6]); };
    if(["resto_c", "resto_g", "resto_l", "resto_y", "resto_e", "snack_sw", "snack_bk"].includes(s.id)){ mb("n", -5.6); mb("n", 5.6); }
    // ほしい もの の たな（カウンターの うしろ）
    const backShelf = (items) => { for(let k = 0; k < 3; k++) wbx("n", 0, .9 + k * .8, .5, 5.6, .06, .5, th.trim); for(const u of [-2.9, 2.9]) wbx("n", u, .9, .5, .08, 1.9, .5, th.trim); items(); };
    // ---- いすと テーブル ----
    const chair = (x, z, face, col, kind) => {
        if(kind === "mush"){ cyl(S, x, 0, z, .12, .16, .5, "#f4ead0", 8); sph(S, x, .58, z, .34, col, .55, 10); for(let i = 0; i < 4; i++) sph(S, x + sn(i * 1.6) * .2, .74, z + cs(i * 1.6) * .2, .05, "#ffffff", .6, 5); return; }
        if(kind === "stool"){ cyl(S, x, 0, z, .09, .12, .55, "#d0d0d8", 8); cyl(S, x, .52, z, .28, .28, .1, col, 12); return; }
        cyl(S, x, 0, z, .05, .08, .5, "#bbb", 6); bx(x, .48, z, .55, .08, .55, col); bx(x + sn(face) * -.26, .52, z + cs(face) * -.26, .55, .6, .07, col, face);
    };
    const table = (x, z, o) => {
        o = o || {}; const r = o.r || .66, tc = o.tc || "#ffffff";
        cyl(S, x, 0, z, .07, .12, .76, "#8a8a98", 8); cyl(S, x, .72, z, r, r, .08, tc, 16); if(o.cloth) cyl(S, x, .76, z, r * .9, r * .9, .02, o.cloth, 16);
        const n = o.chairs || 4; for(let i = 0; i < n; i++){ const a = i / n * TAU + (o.rot || .78), px = x + sn(a) * (r + .5), pz = z + cs(a) * (r + .5); chair(px, pz, a + Math.PI, o.cc || "#e8e0d0", o.kind);
            if(o.diner && (hv(Math.round(x * 3 + z * 7) + i) < o.diner)) R.diners.push({m: "guest" + ((i * 5 + Math.round(x + z)) % 6 + 6) % 6, x: px, z: pz, y: -.46, yaw: a + Math.PI, seat: true}); }
        const dishes = o.dish || ["#fff", "#ffb04a", "#ff6a6a"]; for(let i = 0; i < 3; i++){ const a = i * 2.1; cyl(S, x + sn(a) * r * .5, .8, z + cs(a) * r * .5, .17, .17, .03, "#ffffff", 10); sph(S, x + sn(a) * r * .5, .86, z + cs(a) * r * .5, .09, dishes[i % dishes.length], .7, 6); }
        circ(x, z, r + .95);
    };
    const lampTable = (x, z, c) => { cyl(S, x, 2.7, z, .015, .015, H - 2.7, "#555", 4); sph(S, x, 2.5, z, .24, c, .8, 10); halo(x, 2.5, z, 1.0, "#ffe8b0"); };
    const lampAt = (x, y, z, c, hc) => { cyl(S, x, y, z, .015, .015, H - y, "#555", 4); sph(S, x, y - .2, z, .26, c, .85, 10); halo(x, y - .2, z, 1.1, hc || "#ffe0a0"); };
    const plant = (x, z, big) => { cyl(S, x, 0, z, .3, .24, .5, "#b86a3a", 8); sph(S, x, .9, z, big ? .6 : .46, "#3aa84a", 1.1, 8); sph(S, x + .2, 1.2, z - .1, .22, "#5ad06a", 1, 6); for(let i = 0; i < 3; i++) sph(S, x + sn(i * 2) * .35, .8 + i * .22, z + cs(i * 2) * .35, .09, PAL[(i * 2) % 6], 1, 5); circ(x, z, .5); };
    const dineLayout = (o) => { for(const [x, z] of [[-7.4, 7.5], [7.4, 7.5], [-6.2, 12.4], [6.2, 12.4]]){ const tx = cx + x, tz = z0 + z; if(tz > z1 - 2.6) continue; table(tx, tz, o); lampTable(tx, tz, th.lamp); } };

    const unit = (side, u, w, hh, col) => { wbx(side, u, 0, .12, w, hh, .24, col); for(const sg of [-1, 1]) wbx(side, u + sg * (w / 2 - .05), 0, .45, .1, hh, .9, col); wbx(side, u, hh, .45, w, .08, .9, col); };
    // ---- 店ごとの かざり ----
    switch(s.id){
    case "resto_c":
        dineLayout({cloth: "#ffd0d8", cc: "#ffffff", diner: .55, dish: ["#ff6a6a", "#ffd24a", "#6ad86a"]});
        for(const sg of [-1, 1]){ plant(cx + sg * 10.6, z0 + 5, true); plant(cx + sg * 10.6, z1 - 3, true); for(let i = 0; i < 6; i++){ wbx(sg < 0 ? "w" : "e", -6.5 + i * 2.6, 0, .35, 1.6, .5, .7, "#8a5a38"); wbx(sg < 0 ? "w" : "e", -6.5 + i * 2.6, .5, .35, 1.5, .4, .6, "#3aa84a"); const [fx, fz] = wp(sg < 0 ? "w" : "e", -6.5 + i * 2.6, .35); for(let k = 0; k < 4; k++) sph(S, fx + (k - 1.5) * .02, .95 + (k % 2) * .08, fz + (k - 1.5) * .3, .1, PAL[(i + k) % 6], 1, 5); } }
        for(let i = 0; i < 4; i++){ bx(cx - 9 + i * 6, H - .5, cz - 1, .22, .22, D - 1.5, "#ffffff"); } for(let i = 0; i < 3; i++) bx(cx, H - .62, z0 + 3 + i * 6, W - 1.5, .2, .22, "#ffffff");
        for(let i = 0; i < 18; i++){ const px = cx - 9 + (i % 4) * 6 + (hv(i) - .5) * 1.4, pz = cz - 5 + Math.floor(i / 4) * 3.4 + hv(i + 40); sph(S, px, H - .9 - hv(i + 9) * .5, pz, .26 + hv(i + 3) * .1, i % 3 ? "#5ad06a" : "#ff8aa8", .8, 6); }
        break;
    case "resto_g":
        dineLayout({kind: "mush", cc: "#d84a3a", tc: "#9a6a40", diner: .5, dish: ["#9affc8", "#ffd24a", "#f0a060"], r: .7});
        for(const [x, z] of [[-10.6, -7], [10.6, -7], [-10.6, 7.5], [10.6, 7.5]]){ cyl(S, cx + x, 0, cz + z, .6, .8, H, "#5a3a22", 10); sph(S, cx + x, H - .3, cz + z, 1.4, "#2f8f4a", .5, 8); circ(cx + x, cz + z, .95); }
        for(let i = 0; i < 12; i++){ const sd = i % 2 ? 1 : -1, px = cx + sd * (9.6 + hv(i) * 1.2), pz = cz - 7.5 + Math.floor(i / 2) * 2.6 + hv(i + 5) * .6, hh = .5 + hv(i + 9) * .9; cyl(S, px, 0, pz, 0, .26, hh, i % 2 ? "#7affea" : "#c08aff", 5); halo(px, hh * .6, pz, .8, i % 2 ? "#40e0d0" : "#a070ff"); circ(px, pz, .3); }
        for(let i = 0; i < 6; i++){ const px = cx - 7.5 + i * 3, pz = cz - 1.5 + hv(i) * 4; sph(S, px, H - .6, pz, .3, "#9affd0", 1, 6); halo(px, H - .6, pz, 1.1, "#80ffc0"); }
        break;
    case "resto_l": {
        dineLayout({cc: "#2a6fd0", tc: "#f4fbff", diner: .55, kind: "stool", dish: ["#ff8a5a", "#fff", "#ffd24a"]});
        wbx("w", 0, .9, .3, 12, 3.2, .5, "#4aa8ff"); wbx("w", 0, 1.0, .58, 11.6, 2.8, .08, "#1a78d0"); for(let i = 0; i < 14; i++){ const [fx, fz] = wp("w", -5 + hv(i) * 10, .7 + hv(i + 2) * .3); sph(S, fx, 1.3 + hv(i + 4) * 2, fz, .17 + hv(i + 8) * .1, i % 2 ? "#ff9a3a" : "#ffe14a", .6, 6); } for(let i = 0; i < 8; i++){ const [fx, fz] = wp("w", -5.5 + i * 1.5, .65); sph(S, fx, .25, fz, .22 + hv(i) * .2, "#e8d8a8", .5, 6); } wrc("w", 0, .55, 12, 1.0); halo(x0 + 1, 2.2, cz, 2.2, "#4ac8ff");
        for(const side of ["e"]) for(let k = 0; k < 3; k++){ wbx(side, -5 + k * 5, 0, .7, 3.0, .5, 1.0, "#1f5fb8"); wbx(side, -5 + k * 5, .5, .35, 3.0, 1.0, .25, "#1f5fb8"); wrc(side, -5 + k * 5, .7, 3.0, 1.1); }
        for(const sd of ["n", "s"]) for(let i = 0; i < 7; i++){ if(sd === "s" && Math.abs(-9 + i * 3) < 2.4) continue; wbx(sd, -9 + i * 3, 3.2, .12, 1.9, .05, .04, "#4af0ff"); }
        wbx("e", 0, 3.4, .1, 11, .06, .04, "#ff6ab8"); halo(x1 - .3, 3.5, cz, 1.2, "#ff6ab8");
        cyl(S, cx + 8.4, 0, z1 - 2.2, .55, .6, 1.4, "#cc2a3a", 10); sph(S, cx + 8.4, 1.4, z1 - 2.2, .55, "#ff6a6a", .8, 10); halo(cx + 8.4, 1.4, z1 - 2.2, 1.8, "#ff8a6a"); circ(cx + 8.4, z1 - 2.2, .9);
        break; }
    case "resto_y": {
        dineLayout({r: .95, cloth: "#ffe08a", cc: "#d84a2a", diner: .5, dish: ["#ff6a3a", "#ffd24a", "#6ad86a"]});
        for(const sg of [-1, 1]){ const fx = cx + sg * 11.6; bx(fx, 0, cz - 2, .2, 5.2, .4, "#c8c8d0"); for(const k of [-.28, 0, .28]) bx(fx, 4.6, cz - 2 + k, .16, 1.0, .12, "#c8c8d0"); bx(fx, 4.6, cz - 2, .18, .2, .8, "#c8c8d0"); halo(fx, 3, cz - 2, 1.2, "#fff0a0"); }
        { const bxp = cx - 9.6, bzp = z1 - 3.6; cyl(S, bxp, 0, bzp, 1.5, 1.5, .5, "#d8a860", 14); cyl(S, bxp, .5, bzp, 1.55, 1.55, .3, "#6a3a1a", 14); cyl(S, bxp, .8, bzp, 1.6, 1.6, .2, "#4ac84a", 14); cyl(S, bxp, 1.0, bzp, 1.5, 1.5, .25, "#ffd24a", 14); sph(S, bxp, 1.2, bzp, 1.5, "#d8a860", .6, 12); for(let i = 0; i < 6; i++) sph(S, bxp + sn(i * 1.1) * .7, 2.0 - Math.abs(cs(i * 1.1)) * .15, bzp + cs(i * 1.1) * .7, .08, "#fff0c0", .6, 5); circ(bxp, bzp, 1.9); }
        for(let i = 0; i < 6; i++){ const px = cx - 10 + i * 4; halo(px, 4.0, cz - 3 + (i % 2) * 5, 1.5, "#ff8a3a"); lampAt(px, 3.4, cz - 3 + (i % 2) * 5, "#ff8a3a", "#ff8a3a"); }
        halo(cx, 1.4, z0 + .8, 4, "#ff6a2a");
        break; }
    case "resto_e": {
        dineLayout({tc: "#3a3a60", cc: "#f0f0ff", diner: .55, kind: "stool", dish: ["#9ad8ff", "#ffe9a0", "#ff9ac0"]});
        for(let i = 0; i < 70; i++){ const px = cx - W / 2 + 1 + hv(i) * (W - 2), pz = cz - D / 2 + 1 + hv(i + 100) * (D - 2), c = i % 3 ? "#fff6c0" : "#9ad8ff"; sph(S, px, H - .08, pz, .06 + hv(i + 7) * .05, c, 1, 5); if(i % 3 === 0) halo(px, H - .1, pz, .5, "#fff0a0"); }
        for(const [x, z, r, c, ring] of [[-8, -5, .9, "#ff9a5a", 1], [7, -2, .6, "#6ab8ff", 0], [-1, 3, .5, "#d890ff", 0], [9, 5, .75, "#ff6a8a", 1]]){ cyl(S, cx + x, 3.9, cz + z, .012, .012, .9, "#aaa", 4); sph(S, cx + x, 3.4, cz + z, r, c, 1, 12); halo(cx + x, 3.4, cz + z, r * 2.2, c); if(ring) cyl(S, cx + x, 3.4, cz + z, r * 1.7, r * 1.7, .03, "#ffe9a0", 18); }
        for(const sg of [-1, 1]){ for(let k = 0; k < 3; k++) wbx(sg < 0 ? "w" : "e", -6 + k * 6, 0, .5, 1.6, .6, .6, "#3a2e84"); }
        break; }
    case "toy": {
        for(const side of ["w", "e"]){ for(let k = 0; k < 4; k++){ const u = -7.5 + k * 5; unit(side, u, 4.4, 3.6, th.wall2); for(let r = 0; r < 4; r++) wbx(side, u, .1 + r * .9, .5, 4.3, .08, .8, "#ffffff"); wrc(side, u, .45, 4.4, .9);
            for(let r = 0; r < 4; r++) for(let q = 0; q < 4; q++){ const [px, pz] = wp(side, u - 1.6 + q * 1.1, .55), c = PAL[(r * 3 + q + k) % 6], yy = .18 + r * .9; if((r + q + k) % 3 === 0){ sph(S, px, yy + .22, pz, .24, c, 1, 8); } else if((r + q + k) % 3 === 1){ sph(S, px, yy + .18, pz, .2, "#c88a50", 1.1, 8); sph(S, px, yy + .46, pz, .13, "#c88a50", 1, 8); sph(S, px - .1, yy + .56, pz, .05, "#c88a50", 1, 5); sph(S, px + .1, yy + .56, pz, .05, "#c88a50", 1, 5); } else { bx(px, yy, pz, .38, .38, .38, c); bx(px, yy + .38, pz, .26, .26, .26, PAL[(r + q + 2) % 6]); } } } }
        { const rx = 5.2, rz = 3.2; for(let i = 0; i < 44; i++){ const a = i / 44 * TAU, px = cx + sn(a) * rx, pz = cz + 1 + cs(a) * rz; bx(px, .02, pz, .1, .06, .55, "#8a5a38", -a); } for(const sg of [-1, 1]) for(let i = 0; i < 40; i++){ const a = i / 40 * TAU, a2 = (i + 1) / 40 * TAU, ex = rx + sg * .22, ez = rz + sg * .22 * (rz / rx); const px = cx + sn(a) * ex, pz = cz + 1 + cs(a) * ez, qx = cx + sn(a2) * ex, qz = cz + 1 + cs(a2) * ez; bx((px + qx) / 2, .08, (pz + qz) / 2, .06, .05, Math.hypot(qx - px, qz - pz) + .02, "#9a9aa8", Math.atan2(qx - px, qz - pz)); }
            for(let c = 0; c < 4; c++){ const a = 1.0 + c * .26, px = cx + sn(a) * rx, pz = cz + 1 + cs(a) * rz, yaw = Math.atan2(cs(a) * rx, -sn(a) * rz); bx(px, .1, pz, .6, .45, .8 + (c === 0 ? .2 : 0), PAL[c % 6], yaw); if(c === 0){ cyl(S, px, .55, pz, .12, .12, .5, "#333", 6); } else bx(px, .55, pz, .5, .2, .7, PAL[(c + 2) % 6], yaw); } }
        { const bxp = cx + 10.8, bzp = z0 + 5.6; sph(S, bxp, 1.2, bzp, 1.1, "#c88a50", 1.1, 12); sph(S, bxp, 2.7, bzp, .75, "#c88a50", 1, 12); sph(S, bxp - .6, 3.3, bzp, .28, "#c88a50", 1, 8); sph(S, bxp + .6, 3.3, bzp, .28, "#c88a50", 1, 8); sph(S, bxp, 2.55, bzp + .55, .32, "#e8c898", .9, 8); sph(S, bxp, 2.65, bzp + .8, .1, "#333", 1, 6); sph(S, bxp - .27, 2.9, bzp + .6, .07, "#222", 1, 5); sph(S, bxp + .27, 2.9, bzp + .6, .07, "#222", 1, 5); sph(S, bxp - 1.2, 1.4, bzp + .5, .38, "#c88a50", 1, 8); sph(S, bxp + 1.2, 1.4, bzp + .5, .38, "#c88a50", 1, 8); bx(bxp, 1.8, bzp + .95, .9, .15, .06, "#ff6a8a"); circ(bxp, bzp, 1.7); }
        for(const [x, z] of [[-9.5, 6], [-9.5, -2], [9.5, 8.5]]){ for(let i = 0; i < 3; i++) bx(cx + x + (i - 1) * .55, 0, cz + z, .5, .5, .5, PAL[(i * 2 + Math.abs(Math.round(x))) % 6]); bx(cx + x, .5, cz + z, .5, .5, .5, "#ffd24a", .4); circ(cx + x, cz + z, 1.0); }
        for(let i = 0; i < 16; i++){ const px = cx - 11 + hv(i) * 22, pz = cz - 6 + hv(i + 30) * 12, c = PAL[i % 6]; cyl(S, px, 3.0 + hv(i + 4) * .6, pz, .008, .008, 1.7, "#ddd", 3); sph(S, px, 3.4 + hv(i + 4) * .6 + .9, pz, .3, c, 1.2, 8); }
        for(let i = 0; i < 4; i++) lampAt(cx - 8 + i * 5.3, 3.4, cz + 2, "#fff0d0", "#ffe0a0");
        for(let i = 0; i < 8; i++){ bx(cx - 6 + (i % 4) * 1.5, .03, z1 - 5.2 + Math.floor(i / 4) * 1.5, 1.4, .03, 1.4, PAL[i % 6]); }
        break; }
    case "snack_sw":
        for(const side of ["w", "e"]) for(let k = 0; k < 3; k++){ const u = -4.8 + k * 4.8; wbx(side, u, 0, .5, 3.2, 1.0, 1.0, "#fff4f8"); wbx(side, u, 1.0, .5, 3.3, .06, 1.1, "#bfe8ff"); wrc(side, u, .5, 3.2, 1.0); for(let q = 0; q < 4; q++){ const [px, pz] = wp(side, u - 1.2 + q * .8, .5); if((q + k) % 2) { cyl(S, px, 1.06, pz, .17, .13, .2, PAL[(q + k) % 6], 8); sph(S, px, 1.34, pz, .17, "#fff4f8", .8, 8); sph(S, px, 1.5, pz, .06, "#ff3a5a", 1, 5); } else { cyl(S, px, 1.06, pz, .22, .22, .12, "#e8b878", 10); cyl(S, px, 1.18, pz, .22, .22, .05, PAL[(q + k * 2) % 6], 10); } } }
        for(const [x, z] of [[-5.6, 6.6], [5.6, 6.6], [-6.4, 4.2], [6.4, 4.2]]){ table(cx + x, cz + z - 1.4, {r: .6, chairs: 2, rot: .78, cc: "#ffe0ec", tc: "#ffffff", cloth: "#ff9ac0", diner: .6, dish: ["#ff8ab8", "#fff", "#ffd24a"]}); lampTable(cx + x, cz + z - 1.4, "#ffd8ec"); }
        for(const [x, z] of [[-9.4, -5.6], [9.4, -5.6]]){ cyl(S, cx + x, 0, cz + z, .6, .7, .5, "#ffffff", 12); cyl(S, cx + x, .5, cz + z, .45, .55, .35, "#ffe0ec", 12); cyl(S, cx + x, .85, cz + z, .32, .45, .35, "#ff9ac0", 12); cyl(S, cx + x, 1.2, cz + z, .2, .32, .3, "#ffffff", 12); sph(S, cx + x, 1.6, cz + z, .1, "#ff3a5a", 1, 6); circ(cx + x, cz + z, 1.0); }
        for(let i = 0; i < 6; i++){ const side = i < 3 ? "w" : "e", u = 6 + (i % 3) * .5 - 1.6; const [px, pz] = wp(side, -7.2 + (i % 3) * .5, .5); cyl(S, px, 0, pz, .03, .03, 1.7 + (i % 3) * .2, "#ffffff", 4); sph(S, px, 1.95 + (i % 3) * .2, pz, .32, PAL[i % 6], 1, 10); sph(S, px, 1.95 + (i % 3) * .2, pz, .22, PAL[(i + 3) % 6], 1, 8); }
        for(let i = 0; i < 6; i++) lampAt(cx - 8 + i * 3.2, 3.4, cz + (i % 2 ? 1 : -2), "#ffd8ec", "#ffc0e0");
        break;
    case "snack_bk":
        for(let k = 0; k < 3; k++){ const u = -5 + k * 3.2; unit("w", u, 2.8, 2.2, "#a8703c"); for(let r = 0; r < 4; r++) wbx("w", u, .2 + r * .55, .5, 2.7, .06, .9, "#e8c488"); wrc("w", u, .5, 2.8, 1.0); for(let r = 0; r < 4; r++) for(let q = 0; q < 3; q++){ const [px, pz] = wp("w", u - .9 + q * .9, .55); const t = (r + q + k) % 3; if(t === 0) sph(S, px, .42 + r * .55, pz, .26, "#c88a40", .55, 8); else if(t === 1) bx(px, .27 + r * .55, pz, .12, .12, .8, "#d8a050", .4); else { sph(S, px, .38 + r * .55, pz, .2, "#e8b050", .6, 8); sph(S, px + .12, .38 + r * .55, pz, .14, "#e8b050", .6, 6); } } }
        { const ox = x1 - 1.4, oz = cz - 1; bx(ox, 0, oz, 2.2, 2.3, 3.6, "#8a3a2a"); bx(ox - 1.15, .6, oz, .12, 1.1, 1.6, "#2a1a14"); halo(ox - 1.1, 1.2, oz, 1.6, "#ff8a2a"); sph(S, ox - 1.15, .9, oz, .35, "#ffb040", .8, 8); bx(ox, 2.3, oz, 1.2, 2.4, 1.2, "#6a2a1a"); bx(ox - .1, .15, oz, 2.4, .15, 3.8, "#5a3a2a"); rect(ox - 1.3, x1, oz - 2.0, oz + 2.0); }
        for(const [x, z] of [[-4.6, 7.3], [4.6, 7.3]]){ table(cx + x, cz + z - 1.6, {r: .6, chairs: 2, cc: "#b8803c", tc: "#d8a868", cloth: "#fff4e0", diner: .55, dish: ["#c88a40", "#f0d090", "#ffffff"]}); lampTable(cx + x, cz + z - 1.6, "#ffd8a0"); }
        for(const [x, z] of [[-9.2, -4.4], [-9.2, 5]]){ for(let i = 0; i < 3; i++) sph(S, cx + x + (i % 2) * .5, .35 + (i > 1 ? .5 : 0), cz + z + i * .35, .45, "#f4ead0", .85, 8); circ(cx + x, cz + z, 1.0); }
        for(let i = 0; i < 5; i++){ const px = cx - 6.4 + i * 3.2; lampAt(px, 3.4, cz - 2 + (i % 2) * 3, "#ffd8a0", "#ffc080"); }
        for(let i = 0; i < 8; i++){ sph(S, cx - 3.4 + i * 1, 3.9 - Math.abs(sn(i * .8)) * .1, z0 + .5, .13, i % 2 ? "#c88a40" : "#f0d090", .6, 5); }
        break;
    case "gift":
        for(const side of ["w", "e"]) for(let k = 0; k < 3; k++){ const u = -4.8 + k * 4.8; unit(side, u, 4.0, 3.4, "#c8d0ff"); for(let r = 0; r < 4; r++) wbx(side, u, .15 + r * .85, .5, 3.9, .07, .8, "#ffffff"); wrc(side, u, .45, 4.0, .9);
            for(let r = 0; r < 4; r++) for(let q = 0; q < 4; q++){ const [px, pz] = wp(side, u - 1.4 + q * .93, .52), c = PAL[(r * 2 + q + k) % 6], yy = .22 + r * .85, t = (r + q + k) % 3; if(t === 0){ sph(S, px, yy + .22, pz, .24, "#e8f6ff", 1, 8); cyl(S, px, yy, pz, .22, .26, .06, "#a86a3a", 8); } else { bx(px, yy, pz, .4, .38, .4, c); wbx(side, u - 1.4 + q * .93, yy + .39, .52, .42, .06, .07, "#ffffff"); wbx(side, u - 1.4 + q * .93, yy, .52, .07, .4, .42, "#ffffff"); } } }
        for(const [x, z, sc] of [[-3.6, 6, 1], [3.6, 6, 1]]){ cyl(S, cx + x, 0, cz + z - 1.2, 1.1 * sc, 1.2 * sc, .8, "#a86ae8", 12); cyl(S, cx + x, .8, cz + z - 1.2, 1.15 * sc, 1.15 * sc, .06, "#fff0c0", 12); for(let i = 0; i < 4; i++){ const gx = cx + x + (i - 1.5) * .4 * sc, gz = cz + z - 1.2 + (i % 2 ? .2 : -.2); bx(gx, .86, gz, .38, .34 + (i % 2) * .1, .38, PAL[(i + Math.abs(Math.round(x))) % 6]); bx(gx, 1.2 + (i % 2) * .1, gz, .1, .04, .4, "#ffffff"); } circ(cx + x, cz + z - 1.2, 1.6 * sc); }
        for(let i = 0; i < 10; i++){ const px = cx - 9 + hv(i) * 18, pz = cz - 2 + hv(i + 30) * 8, c = PAL[i % 6]; cyl(S, px, 3.0 + hv(i + 4) * .5, pz, .008, .008, 1.7, "#ddd", 3); sph(S, px, 3.4 + hv(i + 4) * .5 + .9, pz, .3, c, 1.2, 8); }
        for(let i = 0; i < 5; i++) lampAt(cx - 8 + i * 4, 3.4, cz - 2 + (i % 2) * 3.5, "#fff0e0", "#ffe0b0");
        break;
    case "hat": {
        const hat = (x, y, z, c, kind) => { cyl(S, x, y, z, .4, .4, .05, c, 12); cyl(S, x, y + .05, z, .24, .26, kind === "top" ? .42 : .26, c, 12); if(kind === "top") cyl(S, x, y + .05, z, .32, .32, .07, "#ffd24a", 12); else sph(S, x, y + .3, z, .24, c, .6, 8); };
        for(const side of ["w", "e"]) for(let k = 0; k < 3; k++){ const u = -4.8 + k * 4.8; unit(side, u, 4.0, 3.4, "#6a2230"); for(let r = 0; r < 4; r++) wbx(side, u, .15 + r * .85, .5, 3.9, .07, .8, "#d8aa44"); wrc(side, u, .45, 4.0, .9); for(let r = 0; r < 4; r++) for(let q = 0; q < 4; q++){ const [px, pz] = wp(side, u - 1.4 + q * .93, .52); hat(px, .22 + r * .85, pz, PAL[(r + q * 2 + k) % 6], (r + q) % 3 === 0 ? "top" : "cap"); } }
        for(const [x, z] of [[-4.8, 7], [4.8, 7]]){ cyl(S, cx + x, 0, cz + z - 1.2, .3, .3, .06, "#d8aa44", 10); cyl(S, cx + x, .06, cz + z - 1.2, .04, .04, 1.5, "#d8aa44", 6); hat(cx + x, 1.5, cz + z - 1.2, PAL[(Math.abs(Math.round(x)) + 1) % 6], "top"); for(let i = 0; i < 3; i++) hat(cx + x + (i - 1) * .7, .02, cz + z - 1.2 + .8, PAL[(i + 3) % 6], "cap"); circ(cx + x, cz + z - 1.2, 1.2); }
        for(const [side, u] of [["n", -8.4], ["n", 8.4]]){ wbx(side, u, .8, .1, 1.5, 2.6, .08, "#d8aa44"); wbx(side, u, .9, .15, 1.3, 2.4, .05, "#e8f6ff"); { const [hx, hz] = wp(side, u, .3); halo(hx, 1.9, hz, 1.6, "#ffffff"); } }
        for(const [x, z] of [[-8.6, 4], [8.6, 4]]){ cyl(S, cx + x, 0, cz + z, .6, .6, .4, "#7a2a3a", 12); cyl(S, cx + x, .4, cz + z, .6, .6, .08, "#d8aa44", 12); circ(cx + x, cz + z, .95); }
        for(let i = 0; i < 4; i++) lampAt(cx - 7.5 + i * 5, 3.4, cz - 1 + (i % 2) * 4, "#ffe0b0", "#ffd090");
        break; }
    }
    // おみせの ひと（カウンターの うしろ）
    const sm = {resto_c: "guest4", resto_g: "guest2", resto_l: "guest1", resto_y: "guest0", resto_e: "guest5", toy: "guest3", snack_sw: "guest4", snack_bk: "guest2", gift: "guest5", hat: "guest0"}[s.id] || "guest0";
    R.staff.push({m: sm, x: cx - .3, z: z0 + 1.3, yaw: 0});
    if(["resto_c", "resto_g", "resto_l", "resto_y", "resto_e", "snack_bk"].includes(s.id)){ R.staff.push({m: "guest" + ((s.id.length + 2) % 6), x: cx - 3, z: z0 + 1.4, yaw: .2}); }
    // うしろの かべの たな
    backShelf(() => { for(let k = 0; k < 3; k++) for(let q = 0; q < 7; q++){ const [px, pz] = wp("n", -2.4 + q * .8, .45); const yy = .98 + k * .8; if(s.id === "hat") cyl(S, px, yy, pz, .2, .2, .04, PAL[(q + k) % 6], 8); else if(["resto_e", "resto_c", "resto_g", "resto_l", "resto_y"].includes(s.id)){ cyl(S, px, yy, pz, .14, .1, .26, ["#ffffff", "#e8d8b8", PAL[q % 6]][(q + k) % 3], 8); } else bx(px, yy, pz, .3, .3, .3, PAL[(q + k * 2) % 6]); } });
    // ゆかの わく（へやの はし：うごける はんい）
    R.limit = [x0 + .6, x1 - .6, z0 + .6, z1 - 1.1];
}

// へやで 歩く：かべ・かぐに ぶつかる
export function shopMove(g, dx, dz){
    const R = INT[g.inShop && g.inShop.id]; if(!R) return;
    const r = .38; let x = g.x + dx, z = g.z + dz;
    for(let k = 0; k < 3; k++){
        for(const [cx, cz, cr] of R.circ){ const ex = x - cx, ez = z - cz, d = Math.hypot(ex, ez), m = cr + r - .2; if(d < m && d > .0001){ x = cx + ex / d * m; z = cz + ez / d * m; } }
        for(const [xa, xb, za, zb] of R.rects){ const nx = Math.max(xa, Math.min(x, xb)), nz = Math.max(za, Math.min(z, zb)), ex = x - nx, ez = z - nz, d = Math.hypot(ex, ez);
            if(d < r && d > .0001){ x = nx + ex / d * r; z = nz + ez / d * r; } else if(d <= .0001){ const l = x - xa, rr = xb - x, t = z - za, b = zb - z, m = Math.min(l, rr, t, b); if(m === l) x = xa - r; else if(m === rr) x = xb + r; else if(m === t) z = za - r; else z = zb + r; } }
        x = Math.max(R.limit[0], Math.min(R.limit[1], x)); z = Math.max(R.limit[2], Math.min(R.limit[3], z));
    }
    g.x = x; g.z = z;
}

export function enterShop(g, s){
    const R = INT[s.id]; if(!R) return false;
    g.inShop = {id: s.id, ret: [g.x, g.z, g.yaw], name: s.name};
    g.x = R.start.x; g.z = R.start.z; g.yaw = Math.PI; g.pitch = .04; g.bob = 0; g.near = null;
    g.ui.dissolve(700); g.sfx("fan"); g.ui.area(s.name);   // 2026-12-22：お店に はいる ときも 暗転せず、景色が とける
     g.ui.toast("🛎 カウンターの まえで［E］を押すと ちゅうもん できるよ", 3200);
    return true;
}
export function exitShop(g, silent){
    const f = g.inShop; if(!f) return; g.inShop = null;
    g.x = f.ret[0]; g.z = f.ret[1]; const s = SHOPS.find((q) => q.id === f.id); if(s) g.yaw = Math.atan2(g.x - s.x, g.z - s.z); g.pitch = 0; g.near = null;
    if(!silent){ g.ui.dissolve(700); g.sfx("fan"); g.ui.toast("🚪 おみせから でたよ！ またきてね", 2200); } g.save();   // 2026-12-22：暗転せず 景色が とける
}
export function shopScan(g){
    const R = INT[g.inShop && g.inShop.id]; if(!R){ g.near = null; return; }
    const s = SHOPS.find((q) => q.id === g.inShop.id); let best = null, bd = 1e9;
    const cand = (id, label, x, z, r, kind) => { const d = Math.hypot(x - g.x, z - g.z); if(d < r && d < bd){ bd = d; best = {id, label, x, z, kind, s}; } };
    cand("sh_counter", "🛎 カウンターで ちゅうもん", R.counter.x, R.counter.z, 4.2, "shopcounter");
    cand("sh_exit", "🚪 おみせから出る", R.door.x, R.door.z, 2.6, "shopexit");
    g.near = best;
}
// へやの なかの ひと
export function shopDyn(g, D){
    const R = INT[g.inShop && g.inShop.id]; if(!R) return; const T = g.t || 0;
    for(const st of R.staff){ D.push({m: st.m, p: st.m, x: st.x + sn(T * .5 + st.x) * .25, y: 0, z: st.z, yaw: st.yaw + sn(T * .4 + st.x) * .25}); }
    for(const d of R.diners){ D.push({m: d.m, x: d.x, y: d.y + sn(T * 1.3 + d.x * 3) * .012, z: d.z, yaw: d.yaw}); }
}
export function shopOut(g){   // 外へ でた（てんそうなど）ときの ほうりこみ
    const f = g.inShop; if(!f) return false; const R = INT[f.id]; if(!R) return true;
    return g.x < R.x0 - 3 || g.x > R.x1 + 3 || g.z < R.z0 - 3 || g.z > R.z1 + 3;
}
if(typeof window !== "undefined") window.__shopint = {INT, enterShop, exitShop};   // 点検用
