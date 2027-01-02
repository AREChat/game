// ===== ワールド：エンジンに よらない「プリミティブの せつめい」を つくる =====
//   prim: {t:"b"|"c"|"s"|"p", x,y,z, ry,rx,rz, c(色)}  b:はこ(w,h,d) c:えんちゅう(rt,rb,h,seg) s:きゅう(r,sx,sy,sz) p:いた(w,d,ux,uy)
import {deconflict} from "./df-decal.js";
import {queueProps} from "./df-qthemes.js"; import {fitThStands} from "./df-qth.js"; import {aspectOf} from "./df-art.js"; import {screenList as aigakuScreens, memoryFrames as aigakuMemories} from "./df-x-aigaku-art.js"; import {seqFade} from "./df-x-aigaku-plan.js"; import {ART as meijiArt} from "./df-x-meiji-art.js"; import {ART as kikiArt} from "./df-x-kiki-art.js"; import {ART as shokuArt} from "./df-x-shoku-art.js"; import {ART as devilArt} from "./df-x-devil-art.js"; import {stationProps} from "./df-x-station.js";
import {GO, CO, ROADS, ROAD_LINKS, SKY_PTS, MINE_PTS, BOAT_PTS, SPLASH_PTS, GHOST_PTS, SAFARI_PTS, SHIP_PTS, ATTRACTIONS, QUARTET, GUIDES, closedOf, EZ, zoneAt} from "./df-data.js";
import {makePath, yawOf, pitchOf} from "./df-path.js";
import {buildStages} from "./df-stages.js";
import {propReady, propAspect, propUsable, propImg, registerProp} from "./df-props.js";
import {GATE, SIGN} from "./df-x-cheese-art.js";
import {INT} from "./df-x-shopint.js"; import {SHOPS, SHOP_CLEAR, boxShop} from "./df-x-shops.js";
import {XB} from "./df-x-station.js";

let sd = 99; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
const box = (P, x, y, z, w, h, d, c, ry, rx, rz) => P.push({t: "b", x, y, z, w, h, d, c, ry: ry || 0, rx: rx || 0, rz: rz || 0});
const cyl = (P, x, y, z, rt, rb, h, c, seg) => P.push({t: "c", x, y, z, rt, rb, h, c, seg: seg || 10});
const sph = (P, x, y, z, r, c, sy, seg) => P.push({t: "s", x, y, z, r, c, sy: sy || 1, seg: seg || 8, rings: 5});
const pln = (P, x, y, z, w, d, c, ux, uy, ry) => P.push({t: "p", x, y, z, w, d, c, ux, uy, ry: ry || 0});

export function pathOf(a){ return makePath(a.pts, a.closed, 16); }

export function buildWorld(){
    sd = 99;
    const Ls = {}; const layer = (id, o) => Ls[id] || (Ls[id] = Object.assign({id, prims: []}, o || {}));
    const models = {}; const model = (id, o) => models[id] = Object.assign({prims: []}, o || {});
    const solids = []; // 円: {x,z,r}
    const sol = (x, z, r) => solids.push({x, z, r});
    // 四角い たてもの・かべ：ふち に そって 円を ならべる（円が 1こ だけだと かどが あいて、かべの なかへ 入りこめた：2026-12-19）
    const solRect = (x0, z0, x1, z1, r, m) => { r = r || 2.2; m = m === undefined ? .3 : m; const ix0 = x0 - m + r, ix1 = x1 + m - r, iz0 = z0 - m + r, iz1 = z1 + m - r;
        const nx = Math.max(1, Math.ceil((ix1 - ix0) / (r * .8))), nz = Math.max(1, Math.ceil((iz1 - iz0) / (r * .8)));
        for(let i = 0; i <= nx; i++){ const x = ix0 + (ix1 - ix0) * i / nx; sol(x, iz0, r); sol(x, iz1, r); }
        for(let k = 1; k < nz; k++){ const z = iz0 + (iz1 - iz0) * k / nz; sol(ix0, z, r); sol(ix1, z, r); } };
    const S = layer("solid").prims, G = layer("ground", {tex: "grass"}).prims, W = layer("paths", {tex: "cobble"}).prims;
    const WAT = layer("water", {tex: "water", blend: true, tint: [1, 1, 1, .78], scroll: [.01, .02]}).prims;
    const GLOW = layer("glow", {add: true, tint: [.32, .32, .32, .32]}).prims, CLOUD = layer("cloud", {blend: true, tint: [1, 1, 1, .9]}).prims;
    // --- 立て絵（木・花・岩・水晶・街灯・雲・山・たてものの正面）：絵が 読めたものだけ 絵で、なければ 今までの 箱や円すいで つくる ---
    const PR = [], SH = layer("pshadow", {blend: true, tint: [0, 0, 0, .15]}).prims;
    // ひとかたまりの たてものを まるごと ずらす（mark() の あとに ふえた ぶんだけ）。ゴーストの やかた・コスモの たてもの を あたらしい ばしょへ うつすのに つかう
    const mark = () => ({S: S.length, GL: GLOW.length, SH: SH.length, W: W.length, PR: PR.length, so: solids.length});
    const shift = (m, dx, dz) => { for(const [A, i0] of [[S, m.S], [GLOW, m.GL], [SH, m.SH], [W, m.W], [PR, m.PR], [solids, m.so]]) for(let i = i0; i < A.length; i++){ A[i].x += dx; A[i].z += dz; } };
    const has = (n) => propReady("prop/" + n), hasB = (n) => propReady("bld/" + n);
    const prop = (n, x, z, h, o) => { PR.push(Object.assign({img: "prop/" + n, x, z, h}, o || {})); return true; };
    const propW = (n, x, z, w, o) => prop(n, x, z, w * propAspect("prop/" + n), Object.assign({w}, o || {}));
    const shadow = (x, z, r) => { sph(SH, x, .045, z, r, "#101018", .02, 14); sph(SH, x, .05, z, r * .6, "#101018", .02, 12); };   // ちかくの かげ（まるい 影。ふちが うすい 2だん）
    const hv = (i) => { let v = Math.imul(i + 1, 2654435761) >>> 0; v ^= v >>> 15; v = Math.imul(v, 2246822519) >>> 0; v ^= v >>> 13; return (v >>> 0) / 4294967296; };   // くじ（rnd と ちがって、ならびを かえない）

    // --- 地面と みち ---
    pln(G, 0, 0, 0, 420, 420, "#ffffff", 52.5, 52.5);   // 地面（芝生）の絵は 8マスぶんで 1まい
    pln(W, 0, .03, 0, 64, 64, "#ffffff", 64 / 5, 64 / 5);   // 石だたみは 5マスぶんで 1まい
    const road = (x0, z0, x1, z1, w) => { const L = Math.hypot(x1 - x0, z1 - z0); pln(W, (x0 + x1) / 2, .025, (z0 + z1) / 2, w, L, "#f0e2c0", w / 5, L / 5, Math.atan2(x1 - x0, z1 - z0)); };
    for(const r of ROADS) road(r[0], r[1], r[2], r[3], r[4]);   // みちの ならびは df-data.js の ROADS（オートプレイの みちあんない と おなじ）
    // 中央の しきもよう
    cyl(S, 0, .05, 0, 4, 4, .35, "#e8d8a8", 24); cyl(S, 0, .35, 0, 2.6, 2.6, .5, "#78c6ff", 20); cyl(S, 0, .85, 0, .45, .7, 2.4, "#ffe9a0", 10); sph(S, 0, 3.6, 0, .9, "#fff3b0"); sol(0, 0, 4.2);
    // 星のふんすい
    for(let i = 0; i < 8; i++){ const a = i / 8 * 6.283; sph(S, Math.cos(a) * 2.6, 1.2, Math.sin(a) * 2.6, .25, "#bfe8ff"); }

    // --- パークの ゲート（南がわの 入口）と 案内板 ---
    if(hasB("gate_front")){ PR.push({img: "bld/gate_front", x: 0, y: 0, z: 30, h: 11.4, w: 16.6, yaw: 0, two: true}); for(const sx of [-1, 1]) sol(sx * 6.35, 30, 1.9); }   // ゲートの 絵（向きは 南向きで 固定）
    else {
    for(const sx of [-1, 1]){ box(S, sx * 7, 0, 30, 2.4, 9, 2.4, "#ff9a6a"); box(S, sx * 7, 9, 30, 3.2, .8, 3.2, "#ffd24a"); sol(sx * 7, 30, 1.6); }
    box(S, 0, 8, 30, 14, 2.2, 1.2, "#7a5ad8"); box(S, 0, 10.2, 30, 15, .6, 1.4, "#ffd24a"); for(let i = 0; i < 7; i++) sph(S, -6 + i * 2, 11.2, 30, .45, ["#ff6a6a", "#ffd24a", "#6ad86a", "#6ac8ff", "#c88aff", "#ffb06a", "#ff8ad0"][i]);
    }
    const signs = [[-4, 14, "#ff9a3a"], [4, 14, "#5ac8ff"]]; for(const [x, z, c] of signs){ if(has("signpost")){ prop("signpost", x, z, 2.7); shadow(x, z, .8); continue; } box(S, x, 0, z, .3, 2.2, .3, "#6a4a2a"); box(S, x, 1.6, z, 2.4, 1.2, .25, c); }

    // --- ショップ・たてもの（セントラル）---
    let shopI = 0;
    const shop = (x, z, w, d, wall, roof, ry) => { const c = Math.cos(ry || 0), s = Math.sin(ry || 0); const si = ++shopI;
        { const sh = SHOPS.find((q) => q.slot === si), im = sh && hasB(sh.img) ? sh.img : (hasB("shop_" + si) ? "shop_" + si : null);   // 名ふだに 文字の 入った 絵（stall_*）があれば それを つかう
          if(im){ PR.push({img: "bld/" + im, x, y: 0, z, h: 8.4}); shadow(x, z, 4.0); sol(x, z, Math.hypot(w, d) / 2 * .85); return; } }   // お店の 絵（いつも カメラの 方を 向く）
        box(S, x, 0, z, w, 4.2, d, wall, ry); box(S, x, 4.2, z, w + 1, .6, d + 1, roof, ry); box(S, x, 4.8, z, w * .7, 1.2, d * .7, roof, ry);
        const fx = x + s * (d / 2 + .05), fz = z + c * (d / 2 + .05); box(S, fx, 0, fz, 2.2, 2.6, .2, "#5a3a22", ry); box(S, fx - c * 2.6, 1.2, fz + s * 2.6, 1.6, 1.4, .15, "#bfe8ff", ry); box(S, fx + c * 2.6, 1.2, fz - s * 2.6, 1.6, 1.4, .15, "#bfe8ff", ry);
        const R = Math.hypot(w, d) / 2; sol(x, z, R * .85); };
    // ショップは 入園口の にぎわい通り（z=-44〜-64）の りょうがわに ならぶ（2026-12-19）。ばんごうは SHOPS の slot（1 スイーツ・2 おみやげ・3 ぼうし・4 ガーデンテラス・5 おもちゃ・6 ベーカリー）
    shop(-12, -44, 8, 6, "#ffd2d2", "#e85a6a", 1.57); shop(-12, -64, 8, 6, "#d2f0ff", "#4a8ad8", 1.57); shop(12, -54, 8, 6, "#fff2b0", "#e0a030", -1.57); shop(12, -64, 8, 6, "#d8ffd2", "#4aa84a", -1.57);
    shop(-12, -54, 7, 5, "#e8d2ff", "#9a5ad8", 1.57); shop(12, -44, 7, 5, "#ffe0c0", "#e07a3a", -1.57);
    // お店の かざり（2026-12-19）：りょうわきに はたの ポール、あいだに ちょうちん（まえは ひかりの えだけ。 ぶつからない）
    const FLAGC = {resto_c: ["#ffd24a", "#5ac8ff"], resto_g: ["#5ad88a", "#b08aff"], resto_l: ["#4aa8ff", "#aef0ff"], resto_y: ["#ff5a2a", "#ffe24a"], resto_e: ["#ffe9a0", "#8a9aff"], toy: ["#ff6aa8", "#5ad8ff"]};
    const shopFlags = (sh) => { if(!sh) return; const cc = FLAGC[sh.id] || ["#ff8a6a", "#ffd24a"];
        for(const sx of [-1, 1]){ const px = sh.x + sx * 6.2, pz = sh.z + 2.8; cyl(S, px, 0, pz, .09, .12, 7.4, "#e8e8f0", 6); sph(GLOW, px, 7.6, pz, .5, "#ffe9a0"); sph(S, px, 7.6, pz, .22, cc[0]);
            for(let k = 0; k < 4; k++) box(S, px + sx * .5, 6.7 - k * .9, pz, .9, .55, .06, cc[k % 2]); }   // はたの ポール
        for(let i = 0; i <= 8; i++){ const t = i / 8, x = sh.x - 6.2 + t * 12.4, y = 6.6 - sn1(t) * 1.3; sph(S, x, y, sh.z + 2.8, .2, ["#ff6a6a", "#ffd24a", "#6ad86a", "#6ac8ff", "#c88aff"][i % 5]); sph(GLOW, x, y, sh.z + 2.8, .32, ["#ffe0e0", "#fff3b0", "#d8ffd8", "#d8f4ff", "#ecdcff"][i % 5]); } };
    const sn1 = (t) => Math.sin(Math.PI * t);
    // 演出用の かたい 色つきの もの（2026-12-19・df-x-parkfx.js が つかう）：ふうせん・でんきゅう・かみふぶき。 昼の あかるい そらでも めだつ
    { const PC = ["#ff5a7a", "#ffd23a", "#4ac8ff", "#5adc6a", "#b070ff", "#ff9a3a"];
      PC.forEach((c, i) => { const b = model("pf_b" + i); sph(b.prims, 0, 0, 0, .62, c, 1.22, 9); sph(b.prims, -.2, .3, .3, .16, "#ffffff", .8, 5); box(b.prims, 0, -.82, 0, .16, .14, .16, c); box(b.prims, 0, -2.2, 0, .03, 1.4, .03, "#e8e8f0");
        const l = model("pf_l" + i); sph(l.prims, 0, 0, 0, .24, c, 1, 6);
        const k = model("pf_c" + i); box(k.prims, 0, 0, 0, .34, .05, .22, c); }); }
    // エリアごとの レストラン（やりすぎタウン・ブルー・ラグーン・ファンタジー・グローブ・スター・カフェ）：みちから はなして たてる。ひろばの 6けんと おなじ 大きさ
    for(const sh of SHOPS){ if(sh.slot) continue;
        if(hasB(sh.img)){ PR.push({img: "bld/" + sh.img, x: sh.x, y: 0, z: sh.z, h: 8.4}); shadow(sh.x, sh.z, 4.0); } else boxShop({S, box, cyl, sph, GLOW}, sh, "#ffe8d0", "#e85a6a");
        sol(sh.x, sh.z, 4.25);
        if(has("lamp_garden")) for(const sx of [-1, 1]){ prop("lamp_garden", sh.x + sx * 5.2, sh.z + 3.4, 1.7); sph(GLOW, sh.x + sx * 5.2, 1.2, sh.z + 3.4, .4, "#ffe9a0"); }
        if(has("flowerbed_pink")) prop("flowerbed_pink", sh.x, sh.z + 4.6, 1.0, {keep: true});
        shopFlags(sh);
    }
    shopFlags(SHOPS.find((q) => q.id === "toy"));   // おもちゃ屋も はたと ちょうちんで にぎやかに
    // インフォメーション（ナビ）
    if(hasB("info_front")){ PR.push({img: "bld/info_front", x: 0, y: 0, z: -12, h: 7.4}); shadow(0, -12, 3.8); }
    else { box(S, 0, 0, -12, 7, 3.4, 5, "#fff6e0"); box(S, 0, 3.4, -12, 8, .5, 6, "#ff6a8a"); cyl(S, 0, 3.9, -12, 0, 2.6, 2.4, "#ff6a8a", 8); }
    sol(0, -12, 4);

    // --- 木・花・街灯 ---
    let treeI = 0; const TN = ["tree_round", "tree_puff", "tree_cone", "tree_bloom", "tree_slim", "tree_round", "tree_puff"], GN = ["tree_indigo", "tree_teal", "tree_glow", "tree_fruit"];
    const tree = (x, z, s, col) => { const ti = treeI++, nm = col ? (col === "#5a58c8" ? GN[hv(ti) < .85 ? 0 : 2] : GN[hv(ti) < .85 ? 1 : 3]) : TN[(hv(ti) * TN.length) | 0];
        if(has(nm)){ prop(nm, x, z, (nm === "tree_slim" ? 6.2 : 5.4) * s); shadow(x, z, 1.5 * s); sol(x, z, .6 * s); return; }
        box(S, x, 0, z, .5 * s, 1.8 * s, .5 * s, "#7a5232"); cyl(S, x, 1.4 * s, z, 0, 1.9 * s, 3 * s, col || "#3f9a4a", 7); cyl(S, x, 3 * s, z, 0, 1.4 * s, 2.4 * s, "#4fb25a", 7); sol(x, z, 1.55 * s); };   // かさの はば（半径 1.9s）が 目の たかさに くるので、かさの なかへ はいれない ように あたりを ひろく（2026-12-20）
    // 木を うえない ばしょ：のりばの まわり（あたらしい はいち）と みち
    const NOTREE = [[-71, -42, 25], [44, -16, 12], [70, -24, 12], [-39, -23.5, 13], [-32, -66, 11], [-62, 56, 14], [-38, 68, 13], [-38, 20, 8], [98, 4, 26], [110, -30, 26], [106, 25, 15], [104, 42, 16], [90, 46, 9], [104, 60, 16], [90, 59, 9], [104, 78, 16], [90, 76, 9]];
    const roadDist = (x, z) => { let m = 1e9; for(const r of ROADS){ const dx = r[2] - r[0], dz = r[3] - r[1], L2 = dx * dx + dz * dz; let t = L2 ? ((x - r[0]) * dx + (z - r[1]) * dz) / L2 : 0; t = Math.max(0, Math.min(1, t)); m = Math.min(m, Math.hypot(x - (r[0] + dx * t), z - (r[1] + dz * t)) - r[4] / 2); } return m; };   // みちの ふちまでの きょり（みちの なかは マイナス）
    const free = (x, z) => !(NOTREE.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2]) || Math.hypot(x, z) < 34 || roadDist(x, z) < 2.4 || (z > 55 && z < 100 && Math.abs(x) < 46) || (x > 40 && x < 100 && z > 56 && z < 96));
    // （2026-12-23：ばらばらに まく 木は やめた。 木と 花だんは さいごに 同じ かんかくで ならべる）
    for(let i = 0; i < 40; i++){ const a = rnd() * 6.283, r0 = 18 + rnd() * 12, r = 20.5 + (r0 - 18) * (9.5 / 12); const x = Math.cos(a) * r, z = Math.sin(a) * r; if(Math.hypot(x - 0, z - 0) < 16) continue; const fn = ["flowerbed_pink", "flowerbed_yellow", "flowerbed_white", "flowerbed_violet"][i % 4]; if(has(fn)){ prop(fn, x, z, 1.1); continue; } sph(S, x, .3, z, .35, ["#ff8ab0", "#ffd24a", "#ffffff", "#c88aff"][i % 4]); }
    for(let i = 0; i < 10; i++){ const a = i / 10 * 6.283; const x = Math.cos(a) * 22, z = Math.sin(a) * 22; if(has("lamp_plaza")) prop("lamp_plaza", x, z, 4.4); else { box(S, x, 0, z, .18, 3.4, .18, "#4a4a58"); sph(S, x, 3.6, z, .38, "#fff0b0"); } sph(GLOW, x, 3.9, z, has("lamp_plaza") ? .5 : 1.1, "#ffe9a0"); }
    // --- 外周の山（かべ）---
    for(let i = 0; i < 40; i++){ const a = i / 40 * 6.283, r = 184 + rnd() * 8; const mx = Math.cos(a) * r * 1.0, mz = Math.sin(a) * r * .92, mr = 22 + rnd() * 10, mh = 28 + rnd() * 20, mn = ["mountain_a", "mountain_b", "mountain_c", "mountain_d"][(i * 3 + (i >> 2)) % 4];
        if(has(mn)){ propW(mn, mx, mz, (96 + hv(i + 500) * 36) * 1.32, {y: -1, far: true}); continue; } cyl(S, mx, -2, mz, 0, mr, mh, ["#7a9a7a", "#8aa8c8", "#9a8ab8"][i % 3], 6); }

    // --- ムーンホイール ---
    { const a = ATTRACTIONS.find((x) => x.id === "wheel"); const [cx, cz] = a.c; for(const sx of [-1, 1]){ box(S, cx + sx * 3.0, 0, cz - 5, .6, a.cy + 1, .6, "#7a8ad8", 0, .35); box(S, cx + sx * 3.0, 0, cz + 5, .6, a.cy + 1, .6, "#7a8ad8", 0, -.35); } box(S, cx, a.cy - .3, cz, 6.4, .5, .5, "#4a5a98"); sol(cx, cz, 7);   /* 車輪を ひろげて、あしを そとへ（ゴンドラの カメラの すぐ よこを ふさいでいた：2026-12-19） */
        }
    { const M = model("wheel"); const a = ATTRACTIONS.find((x) => x.id === "wheel"), R = a.R, N = 24;
        for(const sx of [-1.5, 1.5]){
            for(let i = 0; i < N; i++){ const p = (i + .5) / N * 6.283; const seg = 2 * R * Math.sin(3.14159 / N) + .12; M.prims.push({t: "b", x: sx, y: Math.cos(p) * R, z: Math.sin(p) * R, w: .26, h: .26, d: seg, c: i % 2 ? "#ffd24a" : "#ff9ac8", rx: p, ry: 0}); }
            for(let i = 0; i < 8; i++){ const p = i / 8 * 6.283; M.prims.push({t: "b", x: sx, y: 0, z: 0, w: .15, h: R, d: .15, c: "#e8e8ff", rx: p + 3.14159 }); }
            sph(M.prims, sx, 0, 0, .7, "#ffd24a"); }
        box(M.prims, 0, -.2, -.2, 3.2, .36, .36, "#ffd24a");
        const g = model("gondola"); box(g.prims, 0, -2.5, 0, 1.8, .8, 2.2, "#ff6a8a"); box(g.prims, 0, -1.7, 0, 1.66, .95, 2.06, "#bfe8ff"); for(const sx of [-1, 1]) for(const sz of [-1, 1]) box(g.prims, sx * .86, -1.7, sz * 1.06, .1, 1.4, .1, "#ffd24a"); box(g.prims, 0, -.75, 0, 1.8, .45, 2.2, "#ff8aa0"); box(g.prims, 0, -.3, 0, 2.5, .25, 2.3, "#ffd24a"); box(g.prims, 0, -.1, 0, .12, .7, .12, "#e8e8ff"); }

    // --- ステーション（のりば）の かんばんを 全アトラクションに ---
    //   板の 絵に アトラクションの 名前を 書いた 絵を 作る（2026-12-24：白紙の 板に 見えて いた）
    const signFor = (a) => {
        const key = "board_station_" + a.id;
        if(propReady("prop/" + key)) return key;
        if(typeof document === "undefined" || !propReady("prop/board_station")) return "board_station";
        const img = propImg("prop/board_station"), c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
        const x = c.getContext("2d"); if(!x) return "board_station";
        x.drawImage(img, 0, 0);
        const W = c.width, H = c.height, font = (s) => `900 ${s}px "Hiragino Maru Gothic ProN", "Zen Maru Gothic", "Noto Sans JP", "Noto Sans CJK JP", "Yu Gothic", Meiryo, sans-serif`;
        const BREAK = {yarisugi: ["やりすぎ", "アドベンチャー"], cheese: ["チーズいせきの", "ドタバタ大ぼうけん"]}, parts = a.n.split("・");   // ことばの 切れ目で 改行
        const lines = BREAK[a.id] || (a.n.length > 8 && parts.length > 1 ? [parts.slice(0, -1).join("・"), parts[parts.length - 1]] : [a.n]);
        let size = lines.length > 1 ? 46 : 54; x.font = font(size);
        while(size > 20 && Math.max(...lines.map((t) => x.measureText(t).width)) > W * .74){ size -= 2; x.font = font(size); }
        x.fillStyle = "#7a2a5a"; x.textAlign = "center"; x.textBaseline = "middle";
        lines.forEach((t, i) => x.fillText(t, W / 2, H * .4 + (i - (lines.length - 1) / 2) * size * 1.22));
        registerProp("prop/" + key, c); return key;
    };
    for(const a of ATTRACTIONS){ if(!a.board || a.hidden) continue; const b = a.board, sx = a.id === "ship" ? 48.8 : a.id === "wheel" ? 14.4 : b.x, sz = a.id === "ship" ? -4.6 : a.id === "wheel" ? -18.4 : b.z;   // 歩いて 乗る ところは 道を ふさがないように よこへ
        if(has("board_station")){ prop(signFor(a), sx, sz, 3.5); shadow(sx, sz, 1.3); } else { box(S, sx, 0, sz, .3, 3, .3, "#6a4a2a"); box(S, sx, 2.3, sz, 3.6, 1.3, .28, "#ffffff"); box(S, sx, 2.3, sz - .1, 3.4, 1.1, .1, "#ff6a8a"); } GLOW.push({t: "s", x: a.id === "wheel" ? 15.6 : b.x, y: .35, z: a.id === "ship" ? b.z + 1.3 : a.id === "wheel" ? -15.6 : b.z, r: a.id === "ship" ? 1.2 : a.id === "wheel" ? 1.4 : b.r * .6, c: "#ffe9a0", sy: .12, seg: 12, rings: 3}); }

    // --- 乗り場の ゲート（のりば の うしろに ならぶ たてもの）：ステージ型の ライドと ランダム・コースター ---
    //   みちから のりばへ むかう むき(dx,dz) の さきに、2ほんの はしらと まぐさ・やね・かんばん・ひかりを たてる。まんなかは とおれる
    const gate = (id, dx, dz, col, col2, signName) => {
        const a = ATTRACTIONS.find((q) => q.id === id), b = a.board, L = Math.hypot(dx, dz); dx /= L; dz /= L;
        const px = -dz, pz = dx, cx = b.x + dx * 4.6, cz = b.z + dz * 4.6, ry = Math.atan2(px, pz) + Math.PI / 2;
        a.archDir = [dx, dz];   // 瞬間移動で 着いた時に、アーチの ほうを 向くための 向き（2027-01-02）
        for(const sd of [-1, 1]){ const x = cx + px * sd * 3.6, z = cz + pz * sd * 3.6; cyl(S, x, 0, z, .95, 1.25, 7.2, col, 10); cyl(S, x, 7.2, z, .0, 1.5, 2.4, col2, 10); sph(S, x, 9.9, z, .5, "#fff3b0"); sph(GLOW, x, 9.9, z, 1.6, "#ffe9a0"); sol(x, z, 1.35); }
        box(S, cx, 6.2, cz, 8.2, 1.4, 1.2, col, ry); box(S, cx, 7.6, cz, 9, .5, 1.6, col2, ry);
        for(let i = 0; i < 9; i++){ const k = (i - 4) / 4 * 3.7; sph(GLOW, cx + px * k, 5.6, cz + pz * k, .32, ["#ff6a6a", "#ffd24a", "#6ad86a", "#6ac8ff", "#c88aff"][i % 5]); sph(S, cx + px * k, 5.6, cz + pz * k, .16, "#ffffff"); }
        pln(S, cx - dx * 2.2, .05, cz - dz * 2.2, 6.4, 6.4, col2, 1, 1, Math.atan2(dx, dz));
        if(signName && has(signName)) PR.push({img: "prop/" + signName, x: cx, y: 7.8, z: cz, h: 4.2, w: 4.2 * 1.5, two: false});
        shadow(cx, cz, 5.2);
    };
    for(const q of aigakuScreens()){   // AI学園：おおきな スクリーン（のっている あいだだけ ちかくに くる）。 seq が ある ものは、絵を せりふに あわせて かさねて ゆっくり きりかえる
        if(q.seq){ q.seq.forEach((it, i) => { if(propUsable("prop/" + it.img)) PR.push({img: "prop/" + it.img, x: q.x - q.f[0] * .05 * i, y: q.y, z: q.z - q.f[1] * .05 * i, h: q.h, w: q.w, yaw: q.yaw, two: false, fade: () => seqFade(q.seq, i)}); }); continue; }
        if(propUsable("prop/" + q.img)) PR.push({img: "prop/" + q.img, x: q.x, y: q.y, z: q.z, h: q.h, w: q.w, yaw: q.yaw, two: true});
    }
    for(const q of aigakuMemories()) if(propUsable("prop/" + q.img)) PR.push({img: "prop/" + q.img, x: q.x, y: q.y, z: q.z, h: q.h, w: q.w, yaw: q.yaw, two: true});   // AI学園・ミライとの おわかれ：ろうかの「おもいでの しゃしん」（2026-12-22）
    for(const q of meijiArt.screenList()) if(propUsable("prop/" + q.img)) PR.push({img: "prop/" + q.img, x: q.x, y: q.y, z: q.z, h: q.h, w: q.w, yaw: q.yaw, two: true});   // 「明示」：おおきな スクリーン
    for(const q of meijiArt.memoryFrames()) if(propUsable("prop/" + q.img)) PR.push({img: "prop/" + q.img, x: q.x, y: q.y, z: q.z, h: q.h, w: q.w, yaw: q.yaw, two: true});   // 「明示」：思い出の 写真の ろうか
    for(const q of kikiArt.screenList()) if(propUsable("prop/" + q.img)) PR.push({img: "prop/" + q.img, x: q.x, y: q.y, z: q.z, h: q.h, w: q.w, yaw: q.yaw, two: true});   // 「危機一髪」：おおきな スクリーン
    for(const q of kikiArt.memoryFrames()) if(propUsable("prop/" + q.img)) PR.push({img: "prop/" + q.img, x: q.x, y: q.y, z: q.z, h: q.h, w: q.w, yaw: q.yaw, two: true});   // 「危機一髪」：思い出の 写真の 道
    for(const q of shokuArt.screenList()) if(propUsable("prop/" + q.img)) PR.push({img: "prop/" + q.img, x: q.x, y: q.y, z: q.z, h: q.h, w: q.w, yaw: q.yaw, two: true});   // 「職業選択」：おおきな スクリーン
    for(const q of shokuArt.memoryFrames()) if(propUsable("prop/" + q.img)) PR.push({img: "prop/" + q.img, x: q.x, y: q.y, z: q.z, h: q.h, w: q.w, yaw: q.yaw, two: true});   // 「職業選択」：思い出の 写真の 道
    for(const q of devilArt.screenList()) if(propUsable("prop/" + q.img)) PR.push({img: "prop/" + q.img, x: q.x, y: q.y, z: q.z, h: q.h, w: q.w, yaw: q.yaw, two: true});   // 「デビルバイト」：おおきな スクリーン
    for(const q of devilArt.memoryFrames()) if(propUsable("prop/" + q.img)) PR.push({img: "prop/" + q.img, x: q.x, y: q.y, z: q.z, h: q.h, w: q.w, yaw: q.yaw, two: true});   // 「デビルバイト」：思い出の 写真の 道
    for(const p of queueProps(propUsable)) PR.push(p);   // キューラインの ホールの かざり（たちえ）
    for(const p of stationProps(propUsable)) PR.push(p);   // のりば・出口の ろうかの かざり（たちえ）
    gate("sweets", 0, 1, "#e85a9a", "#fff0b0", "sign_sweets");
    gate("yarisugi", 1, 0, "#ff6a8a", "#ffe27a", null);
    gate("aigaku", 1, 0, "#2a5ac8", "#9ae8ff", "sign_aigaku");   // AI学園（2026-12-21）
    gate("meiji", 1, 0, "#7a3aa8", "#ffd27a", "sign_meiji");   // 明示（2026-12-24）
    gate("kiki", 1, 0, "#2a6ab8", "#ffd24a", "sign_kiki");   // 危機一髪（2026-12-24）
    gate("shoku", 1, 0, "#1a5a5a", "#8ae0c8", "sign_shoku");   // 職業選択（2026-12-24）
    gate("devil", 1, 0, "#4a3a9a", "#8ab0ff", "sign_devil");   // デビルバイト（2026-12-24）
    // --- やりすぎタウン（新エリア・パークの ひがし）：ねつっぽい まちと バースデーの たてもの（ぜんぶ オリジナル）---
    { const cx = 94, cz = 4;
        pln(W, cx + 6, .04, cz, 40, 36, "#ffd0e0", 8, 7);
        // おおきな おんどけいの とう（きたがわ）
        { const x = cx + 4, z = cz - 17; cyl(S, x, 0, z, 1.3, 1.6, 1.4, "#3a3f58", 12); sph(S, x, 2.6, z, 2.3, "#ff3a2a", 1, 12); cyl(S, x, 2.6, z, .95, .95, 19, "#dff4ff", 10); sph(S, x, 21.6, z, .95, "#dff4ff", .9, 8); cyl(S, x, 2.6, z, .6, .6, 15, "#ff3a2a", 8); sph(GLOW, x, 2.6, z, 3.4, "#ff6a4a"); sph(GLOW, x, 11, z, 1.4, "#ff8a6a"); sol(x, z, 3.4); shadow(x, z, 3);   /* 赤い たまの ひかりの 中まで カメラが 入らない ように あたりを 広げた */
            for(let k = 0; k < 14; k++) box(S, x + 1.05, 5 + k * 1.2, z - .05, .55, .07, .12, "#2a2f48"); }
        // バースデー・ケーキの たてもの（ひがしがわ）
        { const x = cx + 22, z = cz + 2; cyl(S, x, 0, z, 9, 9.6, 5.5, "#ffe9b0", 20); cyl(S, x, 5.5, z, 6.6, 7, 4.5, "#ffb8d0", 18); cyl(S, x, 10, z, 4, 4.4, 3.4, "#fff4cc", 14); for(let k = 0; k < 10; k++){ const a = k / 10 * 6.283; cyl(S, x + Math.cos(a) * 2.6, 13.4, z + Math.sin(a) * 2.6, .17, .17, 2.1, ["#ff6a8a", "#6ab8ff", "#ffd24a", "#6ae0b8", "#c88aff"][k % 5], 5); sph(GLOW, x + Math.cos(a) * 2.6, 15.8, z + Math.sin(a) * 2.6, .55, "#ffe27a"); sph(S, x + Math.cos(a) * 2.6, 15.6, z + Math.sin(a) * 2.6, .2, "#ffb030", 1.5, 5); }
            for(let k = 0; k < 14; k++){ const a = k / 14 * 6.283; sph(S, x + Math.cos(a) * 9.1, 5.7, z + Math.sin(a) * 9.1, .9, "#fff4e0", .7, 6); } sol(x, z, 9.6); shadow(x, z, 9); }
        // かたむいた いえ（3けん）
        for(const [x, z, c1, c2, r] of [[cx - 12, cz - 12, "#6ab8ff", "#ff6a8a", .06], [cx - 12, cz + 20, "#ffd24a", "#8a6aff", -.07], [cx + 10, cz - 6, "#6ae0b8", "#ff9a5a", .05]]){
            box(S, x, 0, z, 6, 5, 6, c1, r); box(S, x, 5, z, 6.8, .5, 6.8, c2, r);   /* からだ・ひさしの まんなかを やねと そろえた（ずれて 見えた） */ cyl(S, x, 5.5, z, 0, 4.6, 3.4, c2, 4); box(S, x, 0, z + 3.05, 1.2, 2.2, .12, "#fff4d8", r); box(S, x - 1.4, 2.4, z + 3.05, 1.2, 1.2, .1, "#ffe9a0", r); sph(GLOW, x - 1.4, 3, z + 3.2, .9, "#ffe27a"); sol(x, z, 4.2); shadow(x, z, 5); }
        // バルーンの がいとう
        for(let k = 0; k < 8; k++){ const x = cx - 10 + k * 5.5, z = cz + (k % 2 ? 11 : -11); cyl(S, x, 0, z, .1, .16, 3.6, "#3a3f58", 6); sph(S, x, 4.4, z, .7, ["#ff6a8a", "#6ab8ff", "#ffd24a", "#6ae0b8"][k % 4], 1.25, 8); sph(GLOW, x, 4.4, z, 1.5, ["#ff8aaa", "#8ad0ff", "#ffe27a", "#8affd0"][k % 4]); sol(x, z, .3); }
        // 工事中の さく（ライドが あくまで）
        if(closedOf("yarisugi")){ const fx = cx + 2.4, z0 = cz - 4, z1 = cz + 4;
            for(let z = z0; z <= z1; z += 2){ cyl(S, fx, 0, z, .12, .14, 1.6, "#ffd24a", 6); }
            for(let k = 0; k < 8; k++){ const z = z0 + k, c = k % 2 ? "#ffd24a" : "#2a2a2a"; box(S, fx - .08, 1.0, z, .12, .4, 1.1, c); box(S, fx - .08, .4, z, .12, .4, 1.1, k % 2 ? "#2a2a2a" : "#ffd24a"); }
            for(const z of [z0 - 1.4, z1 + 1.4]){ cyl(S, fx - .6, 0, z, .12, .42, .9, "#ff7a2a", 8); cyl(S, fx - .6, .5, z, .2, .26, .14, "#ffffff", 8); sph(GLOW, fx - .6, 1.1, z, .7, "#ffb040"); }
            box(S, fx - .3, 2.1, cz - 1.9, .2, 1.3, 3.8, "#ffd24a"); for(let k = 0; k < 4; k++) box(S, fx - .42, 2.1 + .1, cz - 1.7 + k * 1.0, .1, 1.0, .5, "#2a2a2a", 0, .4, 0);
            cyl(S, fx - .3, 0, cz - 1.9, .1, .12, 3.4, "#7a7a8a", 6); cyl(S, fx - .3, 0, cz + 1.9, .1, .12, 3.4, "#7a7a8a", 6); sph(GLOW, fx - .3, 3.6, cz, 1.0, "#ffb040"); } }
    // --- AI学園（やりすぎタウンの もう ひとつの アトラクション・2026-12-21）：しろい こうしゃ・とけいとう・おおきな ロボット（ぜんぶ オリジナル）---
    { const cx = 110, cz = -30;
        pln(W, cx - 2, .05, cz, 44, 34, "#cfe0ff", 8, 6);
        // こうしゃ（ほんかん・ひがし）と とけいとう。（2026-12-24：北の棟は、スカイ・ライナーの 線路が 出発してすぐ 突き抜けていたので、南と 東へ ちぢめた）
        box(S, cx + 6, 0, cz, 20, 9, 18, "#eef3ff"); box(S, cx + 6, 9, cz, 21, .7, 19, "#2a5ac8"); box(S, cx - 2, 0, cz - 11, 12, 7, 6, "#e0ebff"); box(S, cx - 2, 7, cz - 11, 13, .6, 7, "#3a6ad8"); box(S, cx - 4, 0, cz + 13, 14, 7, 8, "#e0ebff"); box(S, cx - 4, 7, cz + 13, 15, .6, 9, "#3a6ad8");
        box(S, cx - 2.4, 0, cz, 7, 19, 7, "#d8e6ff"); box(S, cx - 2.4, 19, cz, 8, .7, 8, "#2a5ac8"); cyl(S, cx - 2.4, 19.7, cz, 0, 3.4, 5, "#2a5ac8", 4); sph(GLOW, cx - 2.4, 24, cz, 1.2, "#9ae8ff");
        box(S, cx - 6.0, 13.6, cz - 1.7, .2, 3.4, 3.4, "#ffffff"); box(GLOW, cx - 6.15, 13.7, cz - 1.5, .1, 3.0, 3.0, "#bfe8ff"); box(S, cx - 6.12, 15.2, cz - .08, .1, 1.5, .16, "#2a3a60"); box(S, cx - 6.12, 15.3, cz - .1, .1, .16, 1.0, "#2a3a60");   // とけいの ばん（にしがわ）
        for(let q = 0; q < 4; q++) for(const dz of [-1.7, 0, 1.7]){ box(S, cx - 5.95, 3 + q * 3.1, cz + dz - .5, .1, 1.7, 1.0, "#5ad8ff"); sph(GLOW, cx - 6.1, 3.85 + q * 3.1, cz + dz, .38, "#6ae0ff"); }
        for(const [wz, wx, st] of [[-11, -8, 1.6], [13, -11, 3.4]]) for(let k = 0; k < 3; k++) for(let q = 0; q < 2; q++){ const z = cz + wz + (k - 1) * st, y = 1.8 + q * 2.8; box(S, cx + wx - .05, y, z - .6, .1, 1.5, 1.2, "#5ad8ff"); sph(GLOW, cx + wx - .2, y + .75, z, .42, "#6ae0ff"); }
        // おおきな ロボット（ミライ・ゲートの よこ）
        { const x = 98, z = -38; box(S, x, 0, z, 3.2, .8, 3.2, "#5a6aa0"); box(S, x, .8, z, 2.2, 3.2, 1.6, "#f4f8ff"); box(S, x, 1.6, z + .82, 1.2, 1.0, .12, "#6ae0ff"); sph(GLOW, x, 2.1, z + .9, .5, "#6ae0ff");
            for(const sd of [-1, 1]){ cyl(S, x + sd * 1.45, 1.2, z, .32, .38, 2.6, "#c8d8ff", 8); sph(S, x + sd * 1.45, 1.2, z, .45, "#ffd24a"); cyl(S, x + sd * .6, 0, z, .45, .5, 1.0, "#c8d8ff", 8); }
            sph(S, x, 5.4, z, 1.3, "#f4f8ff", .92, 12); box(S, x, 5.15, z + 1.1, 1.9, .7, .3, "#10203a"); sph(GLOW, x - .5, 5.4, z + 1.3, .26, "#6ae0ff"); sph(GLOW, x + .5, 5.4, z + 1.3, .26, "#6ae0ff"); cyl(S, x, 6.5, z, .06, .06, .8, "#c8d8ff", 6); sph(GLOW, x, 7.5, z, .5, "#ff6ad0");; sol(x, z, 2.2); shadow(x, z, 2.8); }
        // かんばん・ほしの とう・ベンチ
        for(const [x, z] of [[96, -22], [96, -50]]){ cyl(S, x, 0, z, .14, .2, 4.2, "#3a4a80", 8); sph(S, x, 4.4, z, .5, "#e8f4ff"); sph(GLOW, x, 4.4, z, 1.5, "#8ad8ff"); sol(x, z, .35); }
        sol(cx + 6, cz, 10.6); sol(cx - 2, cz - 11, 6.4); sol(cx - 4, cz + 13, 7.4); sol(cx - 2.4, cz, 4.2); sol(98, -38, 1.9); }
    // --- 「明示」（やりすぎタウン・2026-12-24）：れんがの こうしゃ・むらさきの ドーム・おおきな 水晶玉・いちょう（ぜんぶ オリジナル。虫は 出さない）---
    { const cx = 108, cz = 25;
        pln(W, cx - 6, .045, cz, 26, 17, "#e6dcf8", 6, 4);
        // こうしゃ（れんが色）と むらさきの ドーム
        box(S, cx + 1, 0, cz, 10, 8, 13.6, "#c87a68"); box(S, cx + 1, 8, cz, 11, .7, 14.6, "#efe2ff"); box(S, cx - 4.2, 0, cz, .5, 9.6, 6.2, "#b06a58");
        cyl(S, cx + 1, 8.7, cz, 5.0, 5.4, 2.0, "#4a2a7a", 16); sph(S, cx + 1, 10.7, cz, 5.0, "#5a3a9a", .72, 14);
        for(let k = 0; k < 12; k++){ const a = k / 12 * 6.283; sph(GLOW, cx + 1 + Math.cos(a) * 5.2, 9.6, cz + Math.sin(a) * 5.2, .28, k % 2 ? "#ffd27a" : "#c8a8ff"); }
        // てっぺんの 水晶玉
        cyl(S, cx + 1, 14.1, cz, .55, .9, .9, "#c8a050", 10); sph(S, cx + 1, 16.2, cz, 1.7, "#d8ecff", 1, 14); sph(GLOW, cx + 1, 16.2, cz, 3.0, "#a8a8ff");
        // まど（やわらかい あかり）と むらさきの 垂れ幕
        for(const k of [-2, -1, 1, 2]) for(let q = 0; q < 2; q++){ box(S, cx - 4.06, 1.4 + q * 3.3, cz + k * 2.6, .1, 2.0, 1.4, "#2a1a4a"); box(GLOW, cx - 4.13, 1.5 + q * 3.3, cz + k * 2.6, .06, 1.8, 1.2, "#8a68d8"); }
        for(const sd of [-1, 1]){ box(S, cx - 4.55, 2.6, cz + sd * 2.4, .16, 5.8, 1.1, "#3a1a5a"); sph(S, cx - 4.66, 7.4, cz + sd * 2.4, .28, "#ffd27a", 1, 8); }
        // いちょうの 木・占いの 机（黒い 布と 水晶玉）・はてなの カード
        for(const dz of [-7.6, 7.6]){ const x = 100.4, z = cz + dz; cyl(S, x, 0, z, .3, .45, 3.2, "#7a5a3a", 7); sph(S, x, 4.4, z, 2.0, "#e8c84a", .9, 10); sph(S, x + .5, 5.5, z - .3, 1.3, "#f4dc70", .9, 9); sol(x, z, .7); shadow(x, z, 1.8); }
        { const x = 101.6, z = cz + 4.6; cyl(S, x, 0, z, .75, 1.0, .9, "#1c0e30", 12); cyl(S, x, .9, z, .95, .95, .08, "#4a2a6a", 12); cyl(S, x, .98, z, .22, .34, .24, "#c8a050", 8); sph(S, x, 1.52, z, .42, "#d8ecff", 1, 12); sph(GLOW, x, 1.52, z, .8, "#a8c8ff"); sol(x, z, 1.1); }
        for(const [dx, dz, c] of [[-6.6, -4.4, "#f4ecff"], [-6.0, -2.6, "#ffe9b0"]]){ const x = cx + dx, z = cz + dz; box(S, x, 1.1, z, .12, 1.9, 1.3, "#2a1a4a"); box(S, x - .08, 1.2, z, .04, 1.7, 1.1, c); box(S, x - .12, 2.4, z, .03, .18, .5, "#6a3aa8"); box(S, x - .12, 2.0, z + .16, .03, .5, .18, "#6a3aa8"); box(S, x - .12, 1.75, z, .03, .28, .18, "#6a3aa8"); box(S, x - .12, 1.38, z, .03, .18, .18, "#6a3aa8"); cyl(S, x, 0, z, .05, .08, 1.1, "#4a4a68", 6); sol(x, z, .7); }
        sol(cx + 1, cz - 3.8, 5.3); sol(cx + 1, cz + 3.8, 5.3); }
    // --- 「危機一髪」（やりすぎタウン・2026-12-24）：ふるい アパートと 非常階段・虹の アーチ・ぞうりの 台（ぜんぶ オリジナル。虫は 出さない）---
    { const cx = 108, cz = 42.5;
        pln(W, cx - 6, .045, cz, 26, 17, "#dfe8f4", 6, 4);
        // アパート（3かいだて）と 屋上の 水タンク
        box(S, cx + 1.5, 0, cz, 9, 9.6, 13.6, "#c8b4a0"); box(S, cx + 1.5, 9.6, cz, 10, .5, 14.6, "#8a6a58"); for(const sd of [-1, 1]) box(S, cx + 1.5, 10.1, cz + sd * 7.1, 9.6, .8, .2, "#a88a74");
        cyl(S, cx + 3, 11.3, cz - 3.2, 1.3, 1.3, 2.0, "#7a8aa0", 12); cyl(S, cx + 3, 13.3, cz - 3.2, 0, 1.5, .8, "#5a6a80", 12); for(const [dx, dz] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) cyl(S, cx + 3 + dx, 10.1, cz - 3.2 + dz, .08, .08, 1.2, "#4a4a58", 5);
        // まど（あたたかい あかり）
        for(const k of [-2, -1, 1, 2]) for(let q = 0; q < 3; q++){ box(S, cx - 3.06, 1.2 + q * 3.0, cz + k * 2.7, .1, 1.7, 1.5, "#2a3a5a"); box(GLOW, cx - 3.13, 1.3 + q * 3.0, cz + k * 2.7, .06, 1.5, 1.3, (k + q) % 3 ? "#ffd890" : "#8ab8e8"); }
        // 非常階段（踊り場と 手すり、ななめの 段）
        for(let q = 1; q <= 2; q++){ const y = q * 3.0; box(S, cx - 3.9, y, cz, 1.6, .16, 5.6, "#5a6070"); for(let k = -3; k <= 3; k++) cyl(S, cx - 4.65, y + .16, cz + k * .9, .04, .04, .95, "#c8ccd8", 5); box(S, cx - 4.65, y + 1.1, cz, .1, .1, 5.6, "#c8ccd8"); }
        for(let q = 0; q < 3; q++){ const sd = q % 2 ? -1 : 1; for(let k = 0; k < 8; k++) box(S, cx - 3.9, q * 3.0 + k * .375, cz + sd * (-2.4 + k * .68), 1.2, .1, .5, "#6a707c"); }
        cyl(S, cx - 3.2, 0, cz + 6.5, .11, .11, 9.6, "#7a8490", 8);
        // 虹の アーチ
        { const C = ["#ff6a6a", "#ffa04a", "#ffe04a", "#6ad86a", "#5ac8ff", "#6a7aff", "#b070ff"]; for(let i = 0; i < 7; i++){ const R = 8.6 - i * .34, n = 34; for(let k = 0; k <= n; k++){ const a = .22 + k / n * 2.7; sph(S, cx - 3.4, 6.2 + Math.sin(a) * R, cz + Math.cos(a) * R, .21, C[i], 1, 5); } } }
        // いちょうでは なく 夏の 木・駅前の 時計・ぞうりの 台
        for(const dz of [-7.6, 7.6]){ const x = 100.4, z = cz + dz; cyl(S, x, 0, z, .3, .45, 3.2, "#7a5a3a", 7); sph(S, x, 4.4, z, 2.0, "#5ab86a", .9, 10); sph(S, x + .5, 5.5, z - .3, 1.3, "#8ad880", .9, 9); sol(x, z, .7); shadow(x, z, 1.8); }
        { const x = 101.6, z = cz - 4.6; cyl(S, x, 0, z, .12, .18, 4.4, "#3a5a6a", 8); sph(S, x, 4.9, z, .62, "#3a5a6a", 1, 12); box(GLOW, x - .58, 4.48, z, .06, .84, .84, "#fff8e0"); box(S, x - .63, 4.9, z, .04, .3, .05, "#2a2a36"); box(S, x - .63, 4.89, z + .11, .04, .05, .26, "#2a2a36"); sol(x, z, .35); }
        { const x = 101.6, z = cz + 4.6; box(S, x, 0, z, 1.2, .8, 2.6, "#8a6440"); box(S, x, .8, z, 1.4, .1, 2.8, "#c8a070"); ["#d8453a", "#2a6ab8", "#2a8a5a"].forEach((c, i) => { for(const sx of [-1, 1]){ const zz = z + (i - 1) * .85 + sx * .17; box(S, x, .9, zz, .52, .07, .24, "#e8d8b0"); box(S, x - .1, .97, zz, .22, .04, .05, c); box(S, x + .02, .97, zz, .05, .04, .16, c); } }); sol(x, z, 1.2); }
        sol(cx + 1.5, cz - 3.8, 5.2); sol(cx + 1.5, cz + 3.8, 5.2); }
    // --- 「職業選択」（やりすぎタウン・2026-12-24）：会社の ビルと 五つの 仕事の しるし・分かれ道の 道しるべ（ぜんぶ オリジナル。虫は 出さない）---
    { const cx = 108, cz = 60.5;
        pln(W, cx - 6, .046, cz, 26, 17, "#eceee2", 6, 4);
        // 会社の ビル（たくさんの まど）と 屋上の 大きな かばん
        box(S, cx + 1.5, 0, cz, 9, 11.2, 13, "#9ab6c4"); box(S, cx + 1.5, 11.2, cz, 9.8, .4, 13.8, "#4a7080");
        for(let q = 0; q < 4; q++) for(let k = -2; k <= 2; k++){ const z = cz + k * 2.45; box(S, cx - 3.06, 3.4 + q * 1.95, z, .1, 1.3, 1.85, "#22384a"); box(GLOW, cx - 3.13, 3.5 + q * 1.95, z, .06, 1.1, 1.65, (k + q * 3 + 9) % 3 ? "#ffe4a0" : "#8ac8f0"); }
        box(S, cx + 1, 11.6, cz, 2.4, 3.2, 5.6, "#8a5a34"); box(S, cx - .24, 13.0, cz, .08, .5, 5.6, "#6a4224"); for(const sd of [-1, 1]) box(S, cx + 1, 14.8, cz + sd * .9, .35, .8, .35, "#5a3a20"); box(S, cx + 1, 15.6, cz, .35, .3, 2.15, "#5a3a20"); box(GLOW, cx - .3, 12.9, cz, .1, .7, .7, "#ffd24a");
        // ガラスの 入口と ひさし
        for(const sd of [-1, 1]) box(S, cx - 3.06, 0, cz + sd * .85, .1, 2.5, 1.5, "#6ab0c8"); box(S, cx - 3.14, 0, cz, .08, 2.55, .14, "#2a4a5a"); box(S, cx - 3.7, 2.62, cz, 1.4, .18, 4.4, "#2a5a6a");
        // ひさしの 上の 大きな めがね（目を つかう 事務の しるし）
        for(const sd of [-1, 1]){ for(let k = 0; k < 16; k++){ const a = k / 16 * 6.283; sph(S, cx - 3.8, 3.35 + Math.sin(a) * .42, cz + sd * .66 + Math.cos(a) * .42, .1, "#2a2a3a", 1, 5); } }
        box(S, cx - 3.8, 3.42, cz, .08, .08, .5, "#2a2a3a");
        // 四つの 仕事の しるし（ノートパソコン・黒板・マイク・モップ）を 台の うえに
        const stand = (z, col) => { cyl(S, 101.4, 0, z, .62, .74, .9, "#d8dce0", 12); cyl(S, 101.4, .9, z, .78, .78, .1, col, 12); sol(101.4, z, .85); };
        { const z = cz - 6.4; stand(z, "#4a8ae8"); box(S, 101.4, 1.0, z, .9, .08, 1.3, "#aab4c8"); box(S, 101.75, 1.06, z, .08, .9, 1.3, "#8a94a8"); box(GLOW, 101.69, 1.14, z, .03, .7, 1.08, "#8ad8ff"); }
        { const z = cz - 3.9; stand(z, "#3a9a6a"); box(S, 101.5, 1.0, z - .5, .1, .9, .1, "#8a6440"); box(S, 101.5, 1.0, z + .5, .1, .9, .1, "#8a6440"); box(S, 101.45, 1.55, z, .12, 1.0, 1.55, "#8a6440"); box(S, 101.37, 1.62, z, .06, .86, 1.4, "#2a5a4a"); box(S, 101.32, 2.2, z - .2, .02, .06, .7, "#eaf6ea"); box(S, 101.32, 1.95, z + .1, .02, .06, .9, "#eaf6ea"); }
        { const z = cz + 3.9; stand(z, "#d8453a"); cyl(S, 101.4, 1.0, z, .12, .16, 1.0, "#2a2a36", 8); sph(S, 101.4, 2.3, z, .38, "#b8bec8", 1, 10); for(const k of [-1, 0, 1]) cyl(S, 101.4, 2.3 + k * .16, z, .39, .39, .03, "#70767f", 12); }
        { const z = cz + 6.4; stand(z, "#5aa88a"); cyl(S, 101.4, 1.0, z - .2, .06, .06, 1.9, "#c8a060", 6); box(S, 101.4, 1.0, z - .2, .35, .18, .7, "#e8ecf4"); for(let k = -3; k <= 3; k++) box(S, 101.4, 1.0, z - .2 + k * .1, .4, .08, .05, "#c8d4e8"); cyl(S, 101.5, 1.0, z + .38, .28, .22, .5, "#4a8ae8", 10); }
        // 分かれ道の 道しるべ（青の 矢印と 赤の 矢印）
        { const x = 99.2, z = cz + 2.2; cyl(S, x, 0, z, .1, .14, 3.2, "#6a5a4a", 8); sph(S, x, 3.3, z, .2, "#ffd24a", 1, 8);
          box(S, x - .14, 2.5, z - .55, .1, .46, 1.0, "#2a6ab8"); for(let k = 0; k < 4; k++) box(S, x - .14, 2.5 + k * .06, z - 1.11 - k * .09, .1, .46 - k * .12, .09, "#2a6ab8");
          box(S, x + .14, 1.9, z + .55, .1, .46, 1.0, "#c84a2a"); for(let k = 0; k < 4; k++) box(S, x + .14, 1.9 + k * .06, z + 1.11 + k * .09, .1, .46 - k * .12, .09, "#c84a2a");
          sol(x, z, .35); }
        sol(cx + 1.5, cz - 3.6, 5.1); sol(cx + 1.5, cz + 3.6, 5.1); }
    // --- 「デビルバイト」（やりすぎタウン・2026-12-24）：夜の 洋館と、五つの「危ない 合図」の しるし・相談の 青い あかり（ぜんぶ オリジナル。虫は 出さない）---
    { const cx = 108, cz = 78;
        pln(W, cx - 6, .046, cz, 26, 17, "#4a4464", 6, 4);
        // 洋館（本館と 左右の 塔）。 とんがり屋根と まど
        box(S, cx + 1.5, 0, cz, 8.6, 8.4, 11, "#54488c"); box(S, cx + 1.5, 8.4, cz, 9.2, .35, 11.6, "#382c5c");
        cyl(S, cx + 1.5, 8.75, cz, .0, 6.6, 4.4, "#44306a", 4);
        for(const sd of [-1, 1]){ const z = cz + sd * 6.4; cyl(S, cx + 1, 0, z, 1.7, 1.9, 10.2, "#665ca0", 10); cyl(S, cx + 1, 10.2, z, .0, 2.3, 3.8, "#44306a", 10); sph(GLOW, cx + 1, 14.2, z, .28, "#ffd27a");
            for(let q = 0; q < 3; q++){ box(S, cx - .78, 2.2 + q * 2.6, z, .2, 1.3, .9, "#1c1a30"); box(GLOW, cx - .86, 2.3 + q * 2.6, z, .06, 1.1, .7, q === 1 ? "#ffd27a" : "#6a78b8"); } }
        for(let q = 0; q < 2; q++) for(let k = -2; k <= 2; k++){ if(q === 0 && k === 0) continue; const z = cz + k * 2.0; box(S, cx - 2.84, 3.2 + q * 2.4, z, .12, 1.7, 1.25, "#1c1a30"); box(GLOW, cx - 2.93, 3.34 + q * 2.4, z, .06, 1.42, .98, (k * 3 + q * 5 + 16) % 4 === 0 ? "#ffd27a" : "#3a4470"); box(S, cx - 2.97, 3.34 + q * 2.4, z, .05, 1.42, .09, "#1c1a30"); box(S, cx - 2.97, 3.98 + q * 2.4, z, .05, .09, .98, "#1c1a30"); }
        // 玄関の 扉（すこし あいて いる）と ひさし
        box(S, cx - 2.84, 0, cz, .12, 3.0, 2.4, "#14101e"); box(GLOW, cx - 2.92, .1, cz - .55, .05, 2.6, .18, "#ffd27a"); box(S, cx - 3.05, 0, cz + .55, .14, 2.9, 1.15, "#6a4c34"); box(S, cx - 3.5, 3.1, cz, 1.6, .2, 3.6, "#2a2440");
        // 屋根の 上の 三日月
        for(let k = 0; k <= 22; k++){ const a = .75 + k / 22 * 4.8, t = Math.sin(k / 22 * Math.PI); sph(GLOW, cx - 1.6, 14.6 + Math.sin(a) * 1.35, cz + Math.cos(a) * 1.35, .1 + .3 * t, "#ffe9a0", 1, 6); }
        // 四つの「危ない 合図」の しるし（お金の 封筒・中身の わからない 仕事・帰るな の ふきだし・消えて いく 人）を 台の うえに
        const stand = (z, col) => { cyl(S, 101.4, 0, z, .62, .74, .9, "#8a86a8", 12); cyl(S, 101.4, .9, z, .78, .78, .1, col, 12); sol(101.4, z, .85); };
        { const z = cz - 6.4; stand(z, "#c8a050"); box(S, 101.4, 1.0, z, .12, .95, 1.45, "#c8a878"); for(let k = 0; k < 6; k++){ box(S, 101.33, 1.9 - k * .08, z - .66 + k * .12, .03, .08, .12, "#8a6a40"); box(S, 101.33, 1.9 - k * .08, z + .66 - k * .12, .03, .08, .12, "#8a6a40"); } sph(GLOW, 101.3, 1.35, z, .17, "#ffd24a", 1, 8); }
        { const z = cz - 3.9; stand(z, "#6a5ab0"); box(S, 101.4, 1.0, z, .1, 1.45, 1.1, "#f4f0e8"); for(const [y, dz] of [[2.18, -.18], [2.26, 0], [2.18, .18], [2.02, .24], [1.86, .14], [1.72, 0], [1.56, 0]]) sph(S, 101.3, y, z + dz, .09, "#c83a3a", 1, 6); sph(S, 101.3, 1.28, z, .1, "#c83a3a", 1, 6); }
        { const z = cz + 3.9; stand(z, "#c84a5a"); box(S, 101.4, 1.35, z, .14, .95, 1.55, "#f4f0e8"); box(S, 101.4, 1.05, z - .35, .14, .34, .28, "#f4f0e8"); for(const k of [-1, 0, 1]) sph(S, 101.3, 1.84, z + k * .36, .11, "#c83a3a", 1, 6); }
        { const z = cz + 6.4; stand(z, "#5a6a8a"); for(const [dz, col, h] of [[-.34, "#c8c8e0", 1.0], [.34, "#6a6a8a", .7]]){ cyl(S, 101.4, 1.0, z + dz, .2, .3, h, col, 8); sph(S, 101.4, 1.0 + h + .24, z + dz, .24, col, 1, 8); } }
        // 大きな スマートフォン（知らない 番号）：道しるべの かわり
        { const x = 99.4, z = cz + 4.3; cyl(S, x, 0, z, .12, .2, .7, "#5a5478", 8); box(S, x, .7, z, .22, 2.6, 1.45, "#20242c"); box(GLOW, x - .13, .95, z, .05, 2.1, 1.2, "#2a4a7a"); sph(GLOW, x - .18, 2.55, z, .22, "#8ac8ff", 1, 10); sph(S, x - .18, 1.35, z - .3, .15, "#40c870", 1, 8); sph(S, x - .18, 1.35, z + .3, .15, "#e85050", 1, 8); sol(x, z, .85); }
        // 相談の 青い あかり（こまったら 相談）
        { const x = 99.8, z = cz - 5.0; cyl(S, x, 0, z, .09, .13, 3.1, "#c8d0e0", 8); box(S, x, 3.1, z, .5, .12, .5, "#2a3a6a"); sph(S, x, 3.55, z, .34, "#4a8aff", 1, 10); sph(GLOW, x, 3.55, z, .75, "#4a8aff"); box(S, x, 3.98, z, .42, .1, .42, "#2a3a6a"); sol(x, z, .35); }
        // 街灯（2本）
        for(const sd of [-1, 1]){ const x = 99.6, z = cz + sd * 7.6; cyl(S, x, 0, z, .08, .14, 3.8, "#2a2a3a", 8); sph(S, x, 3.95, z, .26, "#fff0c0", 1, 8); sph(GLOW, x, 3.95, z, .75, "#ffd27a"); sol(x, z, .35); }
        sol(cx + 1.5, cz - 3.4, 5.0); sol(cx + 1.5, cz + 3.4, 5.0); }
    // --- レール（コースター系）---
    const rails = (a, P, opt) => { const pa = pathOf(a), n = Math.ceil(pa.total / 1.4); let last = -99;
        const smp = []; for(let q = 0; q < pa.total; q += 3){ const a0 = pa.at(q); smp.push([q, a0[0], a0[1], a0[2]]); }
        const underRail = (s0, x, y, z) => smp.some((q) => Math.abs(q[0] - s0) > 20 && q[2] < y - 1 && Math.hypot(q[1] - x, q[3] - z) < 2.2);   // 真下に ほかの レールが あれば 柱は たてない
        for(let i = 0; i < n; i++){ const s0 = i / n * pa.total, s1 = (i + 1) / n * pa.total; const A = pa.at(s0), Bp = pa.at(s1); const yaw = yawOf(A, Bp), pit = pitchOf(A, Bp), L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1], Bp[2] - A[2]) + .08; const mx = (A[0] + Bp[0]) / 2, my = (A[1] + Bp[1]) / 2, mz = (A[2] + Bp[2]) / 2, c = Math.cos(yaw), s = Math.sin(yaw);
            if(opt.style === "rails"){ for(const k of [-.55, .55]) P.push({t: "b", x: mx + c * k, y: my - .08, z: mz - s * k, w: .12, h: .14, d: L, c: opt.color, ry: yaw, rx: -pit}); if(i % 2 === 0) P.push({t: "b", x: mx, y: my - .16, z: mz, w: 1.35, h: .08, d: .18, c: "#5a4a3a", ry: yaw, rx: -pit});
                // まんなかの はり（ここが ないと、レールの あいだから 下の 柱が 電柱みたいに 見えてしまう）と、レールの 真下に ならぶ 2本の 支柱（まんなかには 立てない）
                P.push({t: "b", x: mx, y: my - .3, z: mz, w: .44, h: .14, d: L, c: "#5a4a3a", ry: yaw, rx: -pit});
                if(my > 1.6 && s0 - last >= 6 && !underRail(s0, mx, my, mz)){ last = s0; for(const k of [-.55, .55]) cyl(P, mx + c * k, 0, mz - s * k, .1, .17, my - .17, "#c8c0b8", 6); P.push({t: "b", x: mx, y: my - .34, z: mz, w: 1.3, h: .1, d: .14, c: "#b8b0a8", ry: yaw}); } }
            else if(opt.style === "trough"){ P.push({t: "b", x: mx, y: my - .5, z: mz, w: 2.6, h: .5, d: L, c: "#3a8ad8", ry: yaw, rx: -pit}); for(const k of [-1.4, 1.4]) P.push({t: "b", x: mx + c * k, y: my - .3, z: mz - s * k, w: .22, h: .8, d: L, c: "#8a5a32", ry: yaw, rx: -pit}); if(my > 1.6 && s0 - last >= 6 && !underRail(s0, mx, my, mz)){ last = s0; cyl(P, mx, 0, mz, .22, .3, my - .5, "#c8c0b8", 6); } }
            // レールが あたまの たかさ（1〜2.3m）を とおる ところは、あるいて くぐれない ように あたりを つける（カメラが レールの なかに はいった：2026-12-19）。のりばの すぐそば（4.5m）だけ さける。みちの うえの レールも あたりを つける（スカイの のりば わきで 目が レールに はいった）
            if(!opt.nosol && my > 1.0 && my < 2.3 && !ATTRACTIONS.some((q) => q.board && (Math.hypot(q.board.x - mx, q.board.z - mz) < 4.5 || q.stand && Math.hypot(q.stand.x - mx, q.stand.z - mz) < 3.5))) sol(mx, mz, opt.style === "trough" ? 1.8 : 1.3); } };
    // （2026-12-20）マイン・スカイの レールは、パークの そとからは 見えない。のっている あいだだけ 見える（main.js が きりかえる）
    rails(ATTRACTIONS.find((x) => x.id === "mine"), layer("rail_mine", {hidden: true}).prims, {style: "rails", color: "#8a6a4a", nosol: true});
    // マインコースターの 両がわ：ほら穴の 岩と 水晶
    { const mp = pathOf(ATTRACTIONS.find((x) => x.id === "mine")); const msm = []; for(let q = 0; q < mp.total; q += 1.5){ const a0 = mp.at(q); msm.push([q, a0[0], a0[2]]); }
        // 岩・水晶が レールの 上や すぐ そばに のらない（絵が ごちゃごちゃ しない）ように：どの 場所の レールからも 6m 以上 はなす
        const clearOf = (x, z, d0) => !msm.some((q) => Math.hypot(q[1] - x, q[2] - z) < 6 && Math.abs(q[0] - d0) > 2);
        for(let d = 0; d < mp.total; d += 4.6){ const P = mp.at(d), Q = mp.at(d + 1), yw = yawOf(P, Q), c = Math.cos(yw), sn = Math.sin(yw);
        for(const side of [-1, 1]){ const off = (5.6 + rnd() * 2.6) * side; const x = P[0] + c * off, z = P[2] - sn * off; if(!clearOf(x, z, d)){ rnd(); rnd(); rnd(); rnd(); rnd(); continue; } if(P[1] < 6){ const r0 = .5 + rnd() * .4, r1 = 1.5 + rnd() * .9, hh = 2.6 + rnd() * 3.2, ci = (rnd() * 3) | 0; if(has("rock_pillar")) prop("rock_pillar", x, z, hh * 1.15); else cyl(S, x, 0, z, r0, r1, hh, ["#6a5a8a", "#5a5080", "#7a6a9a"][ci], 6); }
            if(rnd() < .4){ const ck = (rnd() * 4) | 0, col = ["#8ad8ff", "#c88aff", "#8affc8", "#ff8ad0"][ck], h = 1 + rnd() * 2.2, x2 = x - c * side * 1.4, z2 = z + sn * side * 1.4; const cn = ["crystal_blue", "crystal_violet", "crystal_mint", "crystal_rose"][ck]; if(has(cn)) prop(cn, x2, z2, h * 1.5); else cyl(S, x2, 0, z2, 0, .5, h, col, 5); sph(GLOW, x2, h * .6, z2, has(cn) ? .9 : 1.7, col); } } } }
    rails(ATTRACTIONS.find((x) => x.id === "splash"), S, {style: "trough"});
    // みずうみの きしを はしる 水路（z=60 の あたり）：あるいて すりぬけないよう あたりを つける（のりばの まわりは ボートが はいるので あける：2026-12-19）
    { const sp = pathOf(ATTRACTIONS.find((x) => x.id === "splash")); for(let q = 0; q < sp.total; q += 1.2){ const t = sp.at(q); if(t[2] > 57 && t[2] < 64.5 && Math.abs(t[0] - 12) > 6.5) sol(t[0], t[2], 1.2); } }
    rails(ATTRACTIONS.find((x) => x.id === "sky"), layer("rail_sky", {hidden: true}).prims, {style: "rails", color: "#ff6a4a", nosol: true});   // スカイ・ライナー（のっている あいだだけ）
    // ランダムコースターの そとみ：ぐるっと 1かいてん する ジェットコースターを 1つだけ（2026-12-23・ぜんぶ オリジナル）
    { const cx = -39, cz = -23.5, A = 4.8, B = 7.6, R = 3.7, TAU = Math.PI * 2, P = [];
        const hill = (t) => 1.6 + 9.4 * Math.pow(Math.max(0, Math.sin(t / 2)), 8) + .9 * Math.pow(Math.sin(t * 2), 2) * (t > 1 && t < TAU - 1 ? 1 : 0);
        for(let i = 0; i <= 36; i++){ const th = i / 36 * TAU; P.push([cx + A + (i / 36 - .5) * 1.3, 1.6 + R * (1 - Math.cos(th)), cz + R * Math.sin(th), 1]); }   // 正面の 1かいてん
        for(let i = 1; i < 90; i++){ const t = i / 90 * TAU; P.push([cx + A * Math.cos(t) + .65 * Math.cos(t / 2), hill(t), cz + B * Math.sin(t), 0]); }   // おくの おおきな 山と カーブ
        let since = 0;
        for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if(L < .01) continue;
            const yw = yawOf(a, b), pit = pitchOf(a, b), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mz = (a[2] + b[2]) / 2, c = Math.cos(yw), s = Math.sin(yw);
            for(const k of [-.42, .42]) S.push({t: "b", x: mx + c * k, y: my, z: mz - s * k, w: .16, h: .18, d: L + .1, c: "#ff4a6a", ry: yw, rx: -pit, rz: 0});
            S.push({t: "b", x: mx, y: my - .2, z: mz, w: 1.15, h: .1, d: .22, c: "#ffd24a", ry: yw, rx: -pit, rz: 0});
            since += L; if(!a[3] && since > 2.4 && my > 1.9){ since = 0; cyl(S, mx, 0, mz, .13, .2, my - .25, "#e8eefc", 6); } }
        for(const sz of [-1, 1]) cyl(S, cx + A - 1.3, 0, cz + sz * R, .2, .28, 1.6 + R, "#7a8ad8", 8);   // 1かいてんの ささえ
        // のっている 車りょう（3りょう・とまっている かざり）
        for(let k = 0; k < 3; k++){ const i = 37 + 22 + k * 3, a = P[i], b = P[i + 1], yw = yawOf(a, b), pit = pitchOf(a, b);
            box(S, a[0], a[1] + .12, a[2], 1.3, .75, 1.5, ["#3a78d8", "#4aa84a", "#9a5ad8"][k], yw, -pit); sph(S, a[0], a[1] + 1.15, a[2], .28, "#f6d2b0"); }
        // まわりの さく と、かんばんの アーチ
        for(let z = cz - 8.5; z <= cz + 8.6; z += 1.7){ box(S, -33.2, 0, z, .14, .9, .14, "#ffffff"); box(S, -45.2, 0, z, .14, .9, .14, "#ffffff"); }
        for(const x of [-33.2, -45.2]) box(S, x, .72, cz, .1, .12, 17.2, "#46c6ff");
        for(const z of [cz - 8.5, cz + 8.5]){ box(S, cx, .72, z, 12, .12, .1, "#46c6ff"); cyl(S, -33.2, 0, z, .22, .3, 11.6, "#7a5ad8", 8); sph(S, -33.2, 11.9, z, .45, "#ffd24a"); sph(GLOW, -33.2, 11.9, z, 1.4, "#ffe9a0"); }
        box(S, -33.2, 11.0, cz, .3, .35, 17, "#7a5ad8");
        if(has("sign_randcoaster")) PR.push({img: "prop/sign_randcoaster", x: -32.9, y: 11.3, z: cz, h: 3.6, w: 5.4, yaw: Math.PI / 2, two: false, keep: true});
        solRect(-45.2, cz - 8.5, -33.2, cz + 8.5, 1.3, .2); shadow(cx, cz, 8); }
    // スターゲイザー・スカイフォール：てんもんだいの とう（ふっかつ。ドームと ほしの ひかり つき）
    { const a = ATTRACTIONS.find((x) => x.id === "drop"), [cx, cz] = a.c, H = a.H;
        cyl(S, cx, 0, cz, 4.4, 4.8, 1.2, "#e8d8a8", 20); cyl(S, cx, 1.2, cz, 3.0, 3.6, 2.6, "#d8e0f4", 16);   // だい・ホール
        cyl(S, cx, 0, cz, 1.7, 2.3, H + 2, "#cfd8ee", 14);   // とうの しんぢく
        for(let i = 0; i < 4; i++){ const t = i / 4 * 6.283 + .78; box(S, cx + Math.cos(t) * 2.4, 0, cz + Math.sin(t) * 2.4, .34, H + 2, .34, "#ff6a4a"); }
        for(let y = 6; y < H; y += 6){ cyl(S, cx, y, cz, 2.2, 2.2, .45, y % 12 ? "#ffd24a" : "#7a5ad8", 14); for(let k = 0; k < 4; k++){ const t = k / 4 * 6.283; sph(GLOW, cx + Math.cos(t) * 2.1, y + 1.5, cz + Math.sin(t) * 2.1, .5, "#ffe9a0"); } }
        cyl(S, cx, H + 2, cz, 3.2, 2.6, 1.0, "#3a3a68", 16); sph(S, cx, H + 3, cz, 3.4, "#dfe6ff", .75, 16); box(S, cx, H + 3.4, cz + 2.4, .8, 3.4, 1.0, "#2a2a58");
        cyl(S, cx, H + 5.6, cz, .1, .1, 3.4, "#aab4d8", 6); sph(S, cx, H + 9.2, cz, .7, "#ffe27a"); sph(GLOW, cx, H + 9.2, cz, 4.2, "#fff0a0");
        for(let q = 0; q < 8; q++){ const t = q / 8 * 6.283; sph(GLOW, cx + Math.cos(t) * 3.9, 1.6, cz + Math.sin(t) * 3.9, .55, q % 2 ? "#ffd24a" : "#6ac8ff"); }
        sol(cx, cz, 4.2);
        const p = model("platform"); cyl(p.prims, 0, -.15, 0, 3.2, 3.2, .3, "#ffd24a", 4); for(let i = 0; i < 4; i++){ const t = i / 4 * 6.283 + .78; box(p.prims, Math.cos(t) * 2.7, 0, Math.sin(t) * 2.7, .9, .8, .9, "#ff6a4a"); }
        if(has("sign_drop")) PR.push({img: "prop/sign_drop", x: cx, y: 4.2, z: cz + 4.8, h: 4.0, w: 4.0 * 1.5, two: false}); }

    // --- ファンタジー・グローブ：水晶・ほら穴 ---
    { const crys = []; for(let i = 0; i < 46; i++){ const x = -36 - rnd() * 60, z = 4 + rnd() * 40; if(Math.hypot(x + 65, z - 22) < 6) { i--; continue; } crys.push([x, z]); }
        for(const [x, z] of crys){ const h = 1.2 + rnd() * 3, ck = (rnd() * 4) | 0, col = ["#8ad8ff", "#c88aff", "#8affc8", "#ff8ad0"][ck]; const cn = (hv(Math.round(x * 7 + z * 13)) < .2) ? "crystal_tall" : ["crystal_blue", "crystal_violet", "crystal_mint", "crystal_rose"][ck]; if(has(cn)) prop(cn, x, z, h * (cn === "crystal_tall" ? 2.0 : 1.5)); else cyl(S, x, 0, z, 0, .55, h, col, 5); sph(GLOW, x, h * .7, z, (1.6 + rnd()) * (has(cn) ? .45 : 1), col); sol(x, z, .5); }
        // 魔法の塔
        cyl(S, -70, 0, -10, 2.6, 3.2, 18, "#a8a0d8", 10); cyl(S, -70, 18, -10, 0, 4, 6, "#7a5ad8", 10); sph(GLOW, -70, 25, -10, 3, "#c8a8ff"); sol(-70, -10, 3.4);
        }   // （2026-12-23：マインコースターの 岩の アーチは なくした。コースターの そとみは ランダムコースターの 1つだけ）
    // --- スカイ・コースト：雲・風車 ---
    for(let i = 0; i < 14; i++){ const x = (rnd() - .5) * 200, z = -50 - rnd() * 70, y = 24 + rnd() * 18, cr = 7 + rnd() * 4, cn = ["cloud_a", "cloud_b", "cloud_c", "cloud_d", "cloud_e", "cloud_f"][i % 6]; if(has(cn)) propW(cn, x, z, cr * 2.8, {y: y - cr * .6, far: true}); else sph(CLOUD, x, y, z, cr, "#ffffff", .5); }
    { const wx = -14, wz = -34; cyl(S, wx, 0, wz, 1, 1.5, 9, "#f0e8d8", 8); sol(wx, wz, 1.7); const wm = model("windmill"); for(let i = 0; i < 4; i++){ box(wm.prims, 0, 0, 0, .12, 5.2, .5, "#ff9a3a", 0, i * 1.5708); box(wm.prims, 0, 0, 0, .06, 5.0, 1.0, "#fff6e0", 0, i * 1.5708 + .02); } }
    // --- ブルー・ラグーン：湖・滝・桟橋 ---
    pln(WAT, 0, .06, 79, 46, 30, "#ffffff", 46 / 10, 30 / 10);
    pln(WAT, 4, .06, 78, 64, 36, "#ffffff", 64 / 10, 36 / 10);
    for(let i = 0; i < 18; i++){ const a = i / 18 * 6.283; const x = Math.cos(a) * 25, z = 79 + Math.sin(a) * 15; if(Math.sin(a) > .55 && Math.abs(x) < 8) continue; if(has("rock_big")){ prop(i % 3 ? "rock_big" : "rock_small", x, z, i % 3 ? 1.9 : 1.5); shadow(x, z, 1.2); } else cyl(S, x, 0, z, .9, 1.1, 1.6, "#b0a8a0", 6); }
    for(let i = 0; i < 9; i++){ const a = (i / 9) * 6.283 + .3; const x = Math.cos(a) * 20, z = 79 + Math.sin(a) * 12; if(has("lamp_lantern")){ prop("lamp_lantern", x, z, 3.8); sph(GLOW, x, 2.7, z, .6, "#ffd28a"); continue; } box(S, x, 0, z, .2, 3.2, .2, "#6a4a2a"); sph(GLOW, x, 3.4, z, 1.1, "#ffd28a"); sph(S, x, 3.4, z, .34, "#ffb050"); }
    box(S, 0, 0, 60.3, 9, .5, 3.6, "#c9915a"); box(S, 18, 0, 58.6, 8, .5, 3.4, "#c9915a"); box(S, 40, 0, 58.4, 8, .5, 3.4, "#c9915a"); box(S, 12, 0, 58.6, 5, .5, 3.4, "#c9915a");
    { const DK = layer("dock", {tex: "wood"}).prims; for(const [x, z, w, d] of [[0, 60.3, 9, 3.6], [18, 58.6, 8, 3.4], [40, 58.4, 8, 3.4], [12, 58.6, 5, 3.4]]) pln(DK, x, .53, z, w, d, "#ffffff", w / 2.4, d / 2.4); }   // 桟橋の ほんものの板の絵（読めなければ 今の板の模様）
    // 滝
    // （2026-12-20：みずうみの おくの「滝の がけ」＝ のっぺりした 灰色の 大きな 四角は、じゃまなので なくした）
    // 水辺の ヤシ
    for(let i = 0; i < 14; i++){ const a = i / 14 * 6.283; const x = Math.cos(a) * 33, z = 79 + Math.sin(a) * 22; const pn = ["palm_tall", "palm_curve", "palm_short"][i % 3]; if(has(pn)){ prop(pn, x, z, [6.2, 5.6, 3.8][i % 3]); shadow(x, z, 1.4); sol(x, z, .4); continue; } cyl(S, x, 0, z, .18, .28, 4.4, "#a0764a", 6); for(let k = 0; k < 4; k++) box(S, x + Math.cos(k * 1.57) * .9, 4.2, z + Math.sin(k * 1.57) * .9, 2.2, .12, .6, "#4fb25a", -k * 1.57); sol(x, z, .4); }

    // --- ゴースト・ギャラリーの やかた（もとの ばしょで つくって、さいごに ファンタジー・グローブへ まるごと うつす）---
    const MG = mark();
    { const x0 = 61, x1 = 97, z0 = 14, z1 = 41, h = 7, c = "#5a4a6a", ic = "#3a2e48";
        box(S, (x0 + x1) / 2, 0, z0 + .4, x1 - x0, h, .8, c); // 前（ドアのすきま 78〜81 あけるため 2枚）
        S.pop(); box(S, (x0 + 77) / 2, 0, z0 + .4, 77 - x0, h, .8, c); box(S, (x1 + 81) / 2, 0, z0 + .4, x1 - 81, h, .8, c); box(S, 79, h - 2, z0 + .4, 4, 2, .8, c);
        box(S, (x0 + x1) / 2, 0, z1 - .4, x1 - x0, h, .8, c); box(S, x0 + .4, 0, (z0 + z1) / 2, .8, h, z1 - z0, c); box(S, x1 - .4, 0, (z0 + z1) / 2, .8, h, z1 - z0, c);
        box(S, (x0 + x1) / 2, h, (z0 + z1) / 2, x1 - x0 + 2, .6, z1 - z0 + 2, "#3a2e48"); if(hasB("manor_front")) cyl(S, 79, h + .6, 27, 0, 11, 6, "#2e2438", 4); else cyl(S, 79, h + .6, 27, 0, 24, 9, "#2e2438", 4); // やね（正面の 絵が あるときは 絵の うしろに かくれる 小さな やね）
        for(const [tx, tz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]){ if(tz === z0 && hasB("manor_front")) continue; cyl(S, tx, 0, tz, 2.4, 2.8, h + 3, "#6a5a7a", 8); cyl(S, tx, h + 3, tz, 0, 3.2, 4, "#4a2e68", 8); sol(tx, tz, 3); }
        pln(S, 79, .04, 27, x1 - x0 - 2, z1 - z0 - 2, "#2c2236"); // ゆか（暗い）
        for(const [wx, wz] of [[68, 23], [90, 23], [68, 33], [90, 33]]) { box(S, wx, 0, wz, .5, 3.4, .5, "#6a4a2a"); sph(GLOW, wx, 3.5, wz, 1.2, "#ffd28a"); }
        sol((x0 + 77) / 2, z0 + .4, 0.01); solids.pop();
        // かべの あたり判定（円の ならび）
        for(let x = x0; x <= x1; x += 1.6){ if(!(x > 76.5 && x < 81.5)) sol(x, z0 + .4, 1); sol(x, z1 - .4, 1); }   /* ドアの すきまは 手前の かべ だけ（うしろの かべは ふさぐ） */ for(let z = z0; z <= z1; z += 1.6){ sol(x0 + .4, z, 1); sol(x1 - .4, z, 1); }
        // 正面の 絵（かべより 1.5m 手前）を 歩いて 通りぬけないよう、絵の 面にも あたりを つける（入口の すきまは 通れる：2026-12-24）
        for(let k = 0; k < 32; k++){ sol(76.1 - k * .56, 12.9, .3); sol(81.1 + k * .56, 12.9, .3); } }   // 2026-12-31：間隔が 1.2m だと、画面の 更新が おそい 端末（1秒 30回 いか）で まっすぐ 歩くと 絵を 通りぬけた → .56m に つめた
    shift(MG, GO[0], GO[1]);
    // --- ゴースト（おばけ）---
    { const g = model("ghost"); sph(g.prims, 0, .5, 0, .65, "#f0f4ff", 1.15); cyl(g.prims, 0, -.9, 0, .65, .5, 1.3, "#f0f4ff", 9); for(const s of [-1, 1]) sph(g.prims, s * .24, .75, .55, .13, "#2a2a40"); sph(g.prims, 0, .35, .6, .12, "#2a2a40"); g.prims.forEach((p) => { p.y += 1.2; }); g.blend = true; g.tint = [1, 1, 1, .85]; }
    // --- ふしぎサファリ：どうぶつ ---
    { const g = model("giraffe"); box(g.prims, 0, 2.4, 0, 1.4, 1.3, 2.4, "#f0c050"); for(const [x, z] of [[-.5, -.9], [.5, -.9], [-.5, .9], [.5, .9]]) box(g.prims, x, 0, z, .3, 2.5, .3, "#e0a838"); box(g.prims, 0, 3.4, 1.1, .5, 3.2, .5, "#f0c050"); box(g.prims, 0, 6.4, 1.3, .7, .7, 1.3, "#f0c050"); box(g.prims, .2, 7, 1.2, .12, .5, .12, "#6a4a2a"); box(g.prims, -.2, 7, 1.2, .12, .5, .12, "#6a4a2a"); for(let i = 0; i < 6; i++) sph(g.prims, ((i % 2) * 2 - 1) * .72, 3 + (i >> 1) * .4, -.5 + (i % 3) * .5, .22, "#a8702c", 1, 5);
        const e = model("elephant"); sph(e.prims, 0, 2.2, 0, 1.7, "#a8b0c8", .85); sph(e.prims, 0, 2.7, 1.9, 1, "#a8b0c8"); box(e.prims, 0, .6, 2.9, .5, 1.9, .5, "#98a0b8"); for(const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) box(e.prims, x, 0, z, .7, 1.7, .7, "#98a0b8"); for(const s of [-1, 1]) box(e.prims, s * 1.1, 2.3, 1.7, .15, 1.6, 1.6, "#b8c0d8");
        const f = model("fluffy"); sph(f.prims, 0, 1.2, 0, 1.2, "#ffb0d8", 1); sph(f.prims, 0, 1.6, 1.0, .7, "#ffd0e8"); for(const s of [-1, 1]) { sph(f.prims, s * .3, 1.8, 1.55, .12, "#3a2a40"); box(f.prims, s * .35, 2.2, 1.0, .2, .8, .2, "#ffb0d8"); } sph(f.prims, 0, 1.5, -1.2, .3, "#fff");
        const l = model("lion"); sph(l.prims, 0, 1.0, 0, .9, "#e8b060", .8); sph(l.prims, 0, 1.3, 1, .8, "#c07a30"); sph(l.prims, 0, 1.3, 1.2, .5, "#f0c880"); for(const [x, z] of [[-.4, -.5], [.4, -.5], [-.4, .5], [.4, .5]]) box(l.prims, x, 0, z, .3, .8, .3, "#d8a050"); box(l.prims, 0, 1, -1.2, .12, .12, 1, "#e8b060"); }
    // 人（NPC・ゲスト）モデル
    const person = (id, look) => { const m = model(id); const P = m.prims; box(P, -.17, 0, 0, .22, .85, .26, "#3a3a50"); box(P, .17, 0, 0, .22, .85, .26, "#3a3a50"); box(P, 0, .85, 0, .62, .75, .34, look.shirt); box(P, -.42, .9, 0, .18, .65, .2, look.shirt); box(P, .42, .9, 0, .18, .65, .2, look.shirt); sph(P, 0, 1.95, 0, .3, "#ffdcb8", 1.05); sph(P, 0, 2.05, -.05, .32, look.hair, 1.0, 7); P.push({t: "b", x: 0, y: 1.5, z: .02, w: .64, h: .12, d: .38, c: look.accent});
        if(look.style === "long") box(P, 0, 1.2, -.22, .6, .9, .12, look.hair); if(look.style === "spiky") for(let i = 0; i < 3; i++) cyl(P, (i - 1) * .17, 2.3, 0, 0, .1, .3, look.hair, 4); if(look.style === "bun") sph(P, 0, 2.4, -.2, .2, look.hair); if(look.style === "short") box(P, 0, 2.28, 0, .5, .12, .46, look.hair); };
    for(const q of QUARTET) person("npc_" + q.id, q.look);
    const cols = ["#e85a6a", "#4a8ad8", "#4aa84a", "#e0a030", "#9a5ad8", "#e07a3a"], hairs = ["#2a2a30", "#5a3a20", "#caa070", "#222", "#8a4a2a"];
    for(let i = 0; i < 6; i++) person("guest" + i, {shirt: cols[i], hair: hairs[i % 5], style: ["short", "long", "spiky", "bun", "short", "long"][i], accent: "#ffffff"});
    // 前を走る ほかの おきゃくさんの のりもの（df-ahead.js）：3いろ
    for(let i = 0; i < 3; i++){ const c = ["#ff6a8a", "#4aa8ff", "#ffc84a"][i], m = model("ahcar" + i); box(m.prims, 0, 0, 0, 1.7, .34, 3.1, "#3a3f5c"); box(m.prims, 0, .34, 0, 1.8, .42, 3.0, c); box(m.prims, 0, .76, -1.5, 1.8, .6, .18, c); box(m.prims, 0, .76, 1.45, 1.6, .22, .2, "#fff6e0"); box(m.prims, -.97, .76, 0, .1, .22, 2.8, "#fff6e0"); box(m.prims, .97, .76, 0, .1, .22, 2.8, "#fff6e0"); box(m.prims, -.9, .5, -1.0, .2, .5, .2, "#c8c8d8"); box(m.prims, .9, .5, -1.0, .2, .5, .2, "#c8c8d8"); sph(m.prims, 0, .5, 1.62, .13, "#ffe27a", 1, 6); }
    // 2027-01-02：前を走る のりもの（アトラクションごとの 形。乗る人の 席の 位置＝よこ±.42・前後 .15／-.85 は どれも 同じ）
    {   const car = (id, draw) => { const m = model("ahcar_" + id); draw(m.prims); };
        const rod = (P, x, y, z, rt, rb, h, c, seg, rx, rz) => P.push({t: "c", x, y, z, rt, rb, h, c, seg: seg || 10, rx: rx || 0, ry: 0, rz: rz || 0});
        const H = Math.PI / 2;
        car("sky", (P) => { box(P, 0, 0, 0, 1.9, .34, 3.0, "#7a90b8"); box(P, 0, .34, 0, 1.9, .42, 3.0, "#cfe8ff"); for(const x of [-.9, .9]) for(const z of [-1.4, 1.4]) box(P, x, .76, z, .09, 1.45, .09, "#ffd24a"); box(P, 0, 2.2, 0, 2.2, .13, 3.3, "#ffd24a"); box(P, 0, 2.33, 0, 1.4, .14, 2.4, "#cfe8ff"); sph(P, 0, 2.6, 0, .17, "#ffd24a", 1, 8); });
        car("mine", (P) => { box(P, 0, .12, 0, 1.6, .22, 2.9, "#4a3020"); for(const s of [-1, 1]){ box(P, s * .9, .3, 0, .12, .62, 3.0, "#8a5a30", 0, 0, -s * .16); box(P, s * .97, .86, 0, .16, .1, 3.1, "#3a3a48"); for(const z of [-1.0, 1.0]) rod(P, s > 0 ? 1.12 : -.94, .1, z, .32, .32, .18, "#2a2a34", 12, 0, H); } box(P, 0, .3, 1.46, 1.75, .6, .12, "#6a4020"); box(P, 0, .3, -1.46, 1.75, .7, .12, "#6a4020"); for(const [x, h, z] of [[-.34, .42, .2], [0, .64, -.15], [.34, .34, .1]]) box(P, x, .88, 1.46, .17, h, .17, "#46e6ff", .6, z, x * .6); });
        car("worldjet", (P) => { box(P, 0, .02, 0, 1.5, .3, 3.0, "#5a6a90"); box(P, 0, .32, 0, 1.75, .44, 3.0, "#d8e8ff"); rod(P, 0, .44, 1.5, 0, .82, 1.2, "#ff6a4a", 14, H); for(const s of [-1, 1]){ box(P, s * 1.35, .36, -.3, 1.0, .1, 1.1, "#d8e8ff", -s * .3); box(P, s * 1.82, .36, -.55, .12, .36, .6, "#ff6a4a"); rod(P, s * .6, .2, -2.0, .2, .26, .55, "#3a3f5c", 10, H); } box(P, 0, .76, -1.48, .12, 1.15, .7, "#ff6a4a", 0, -.25); });
        car("sweets", (P) => { rod(P, 0, 0, 0, 1.28, 1.08, .36, "#c98a4a", 18); rod(P, 0, .36, 0, 1.36, 1.36, .38, "#ff9ac4", 18); for(let k = 0; k < 14; k++){ const a = k / 14 * Math.PI * 2; sph(P, Math.cos(a) * 1.32, .78, Math.sin(a) * 1.32, .19, k % 2 ? "#ffffff" : "#fff27a", 1, 7); } sph(P, 0, 1.06, 1.28, .22, "#ff3a5a", 1, 10); box(P, 0, 1.22, 1.28, .03, .26, .03, "#3a7a3a", 0, 0, .35); for(const s of [-1, 1]){ rod(P, s * 1.12, .74, -.62, .07, .07, .72, "#7ad8ff", 8); sph(P, s * 1.12, 1.56, -.62, .1, "#ffd24a", 1.4, 6); } });
        car("aurora", (P) => { box(P, 0, .06, 0, 1.3, .28, 2.8, "#26265a"); box(P, 0, .34, 0, 1.55, .42, 2.8, "#3a3a8a"); rod(P, 0, .42, 1.4, 0, .68, 1.5, "#7affd8", 10, H); for(const s of [-1, 1]){ box(P, s * 1.2, .55, -.35, .95, .08, 1.5, "#7affd8", s * .35, 0, s * .4); box(P, s * 1.7, .86, -.78, .7, .06, .85, "#bfffea", s * .5, 0, s * .62); box(P, s * .45, .76, -1.4, .1, .9, .5, "#c8a8ff", 0, -.4, -s * .3); } });
        car("loop", (P) => { box(P, 0, .1, 0, 1.45, .24, 3.2, "#5a4aa0"); box(P, 0, .34, 1.35, 1.2, .34, .42, "#5a4aa0", 0, .35); for(const x of [-.42, .42]) for(const z of [.15, -.85]){ box(P, x, .34, z - .36, .58, 1.5, .16, "#ff6ad8"); sph(P, x, 1.92, z - .36, .2, "#ff6ad8", .8, 8); box(P, x, 1.12, z + .26, .5, .09, .09, "#ffe27a"); for(const sx of [-.24, .24]) box(P, x + sx, 1.12, z - .04, .07, .08, .62, "#ffe27a"); } for(const s of [-1, 1]){ box(P, s * .82, .34, 0, .14, .3, 3.0, "#ffe27a"); for(const z of [-1.25, 1.25]) rod(P, s > 0 ? .95 : -.75, .06, z, .22, .22, .2, "#2a2a34", 10, 0, H); } });
    }
    // ナビ（ふわふわ ほし）
    // 道案内の星：たてに 立った 5つの とがりの 星。 2026-12-26：まえの 形（黄色い 玉の まわりに 桃色の 小さな はね 6つ）は とぶ いきものの ように 見えた ので 作り直した
    { const n = model("navi"); sph(n.prims, 0, 0, 0, .14, "#ffd24a", 1, 10); for(let i = 0; i < 5; i++){ const a = i / 5 * 6.2832; n.prims.push({t: "c", x: Math.sin(a) * .08, y: Math.cos(a) * .08, z: 0, rt: 0, rb: .11, h: .3, seg: 4, c: "#ffd24a", rz: -a}); } sph(n.prims, 0, 0, 0, .09, "#fff3b0", 1.7, 8); }
    // パレード・フロート
    for(let i = 0; i < 5; i++){ const m = model("float" + i); const col = ["#ff6a8a", "#ffd24a", "#5ac8ff", "#9a7ae8", "#6ad89a"][i]; box(m.prims, 0, .5, 0, 3, 1, 5.4, col); box(m.prims, 0, 1.5, -1.2, 2.4, 1.4, 2, "#ffffff"); sph(m.prims, 0, 3.4, -1, 1.1, col); cyl(m.prims, 0, 1.5, 1.2, 0, .9, 2.2, col, 6); for(const [x, z] of [[-1.5, -2], [1.5, -2], [-1.5, 2], [1.5, 2]]) cyl(m.prims, x, 0, z, .5, .5, .4, "#3a3a4a", 8); for(let k = 0; k < 4; k++) sph(m.prims, ((k % 2) * 2 - 1) * 1.4, 1.6 + (k >> 1) * 1.2, 2.4, .26, "#fff0a0"); }
    // きらきら スプライト用の ほか
    const coin = model("coin"); cyl(coin.prims, 0, -.1, 0, .35, .35, .08, "#ffd24a", 10); coin.prims[0].rx = 1.5708;


    // ===== 追加ライド4つ =====
    // (2) ムーンシップ・フライト（2026-12-24：公園から 歩いて 乗りこむ。南の 通路の 中の 扉を ぬけると 桟橋、そこに 船。通路と 船は df-x-dock が えがく）
    {   for(const sx of [-1, 1]){ box(S, 44 + sx * 2.55, 0, -11.5, 1.1, 3.76, 9, "#3b4c86"); box(S, 44 + sx * 3.14, 0, -11.5, .08, .9, 9.1, "#e8c050"); box(S, 44 + sx * 3.12, 1.5, -11.5, .06, 1.2, 6.4, "#2a3566"); for(let i = 0; i < 4; i++) sph(GLOW, 44 + sx * 3.2, 2.1, -14.2 + i * 1.8, .26, "#ffe9a0"); }
        box(S, 44, 3.76, -11.5, 6.6, .4, 9.4, "#2c356a"); box(S, 44, 4.16, -11.5, 4.8, .45, 8.2, "#3b4c86"); box(S, 44, 4.61, -11.5, 2.6, .3, 7.0, "#2c356a");
        for(const [z, f] of [[-6.98, 1], [-16.02, -1]]){ for(const sx of [-1, 1]) box(S, 44 + sx * 1.66, 0, z, .22, 3.5, .14, "#e8c050"); box(S, 44, 3.46, z, 3.54, .26, .14, "#e8c050"); sph(S, 44, 4.9, z + f * .02, .28, "#ffe27a", 1, 8); sph(GLOW, 44, 4.9, z + f * .1, .5, "#fff0a0"); }
        for(const sx of [-1, 1]){ cyl(S, 44 + sx * 3.7, 0, -6.6, .09, .12, 2.6, "#4a4a68", 6); sph(S, 44 + sx * 3.7, 2.72, -6.6, .24, "#fff0b0", 1, 6); sph(GLOW, 44 + sx * 3.7, 2.72, -6.6, .4, "#ffe9a0"); }
        if(has("sign_ship")) PR.push({img: "prop/sign_ship", x: 44, y: 5.1, z: -7.1, h: 1.7, w: 1.7 * 1.5, two: false, keep: true});
        // 桟橋の 板と 水の ドック、わたり板、街灯
        for(let i = 0; i < 9; i++) box(S, 40.9 + i * .775, -.1, -18.1, .74, .22, 4.2, i % 2 ? "#a07a50" : "#946e46");
        box(S, 44, .31, -20.5, 1.4, .07, .9, "#c09058", 0, .62, 0);
        pln(WAT, 44, .05, -23.1, 11.4, 5.8, "#ffffff", 1.2, .6); box(S, 44, 0, -26.1, 11.8, .18, .3, "#c8c0b0");
        for(const [x, z] of [[40.7, -16.4], [47.3, -16.4], [40.7, -20], [47.3, -20]]){ cyl(S, x, 0, z, .09, .11, 2.5, "#c8c0b8", 6); sph(S, x, 2.6, z, .2, "#cfe8ff", 1, 6); sph(GLOW, x, 2.6, z, .36, "#cfe8ff"); }
        // ぶつかる ところ：通路の 両がわの かべ、北の 扉、桟橋と ドック
        for(let z = -7.3; z >= -15.9; z -= .55){ for(const sx of [-1, 1]){ sol(44 + sx * 1.75, z, .3); sol(44 + sx * 2.6, z, .7); } }
        for(let x = 42.6; x <= 45.4; x += .45) sol(x, -16.15, .28);
        for(const sx of [-1, 1]) sol(44 + sx * 2.25, -15.8, .68);   // 2026-12-31：通路と 北の 扉の 角が あいていて、走って ななめに 押すと 16cm かべに 入れた（角を 1つの 大きい 丸で ふさぐ）
        solRect(38.4, -26, 49.6, -16.4, 1.2, .2);
    }
    // (3) ムーンホイールの ホーム（ゴンドラの ゆかと おなじ 高さ）
    { box(S, 18.55, 0, -21.1, 3.1, .3, 5.8, "#c8d0f0"); box(S, 17.06, .3, -21.1, .12, .06, 5.8, "#e8c050"); box(S, 17.9, 0, -17.9, 2.2, .15, .6, "#b8c0e0");
        for(let i = 0; i < 5; i++){ const z = -23.8 + i * 1.3; cyl(S, 17.25, .3, z, .05, .06, .85, "#d8a830", 6); sph(S, 17.25, 1.18, z, .08, "#ffd24a", 1, 5); if(i < 4) box(S, 17.25, .98, z + .65, .05, .05, 1.3, "#a83a4a"); } }
    // (4) コスモ・クルーズ（ドームの たてもの）
    const MC = mark();
    { const cx = 62, cz = -60; /* 2026-12-21：コスモの ドームの たてものは なくして、基地の たてもの 1つに まとめた（ちかくに 2つ あった） */ void cx; void cz;
    // (4b) 「ほしのたまご」ミッションの ベース（薄紫の 大きな 四角い たてもの）は、じゃまなので なくした（2026-12-20）
    shift(MC, CO[0], CO[1]);
        // 宇宙の もの（モデル）
        const pl = (id, c1, c2) => { const m = model(id); sph(m.prims, 0, 0, 0, 1, c1, 1, 14); cyl(m.prims, 0, -.12, 0, 1.55, 1.55, .12, c2, 20); m.prims[m.prims.length - 1].rx = .35; }; pl("planetA", "#4a8ae8", "#9ad0ff"); pl("planetB", "#e8884a", "#ffd9a0");
        const rk = model("rock"); sph(rk.prims, 0, 0, 0, 1, "#8a8088", .8, 6); sph(rk.prims, .5, .2, .3, .55, "#9a9098", 1, 5);
        const gt = model("gate"); for(let i = 0; i < 12; i++){ const t = i / 12 * 6.283; box(gt.prims, Math.cos(t) * 7, Math.sin(t) * 7, 0, 1.4, 1.4, 1.4, i % 2 ? "#ffe34a" : "#5ac8ff"); }
        const st = model("station"); box(st.prims, 0, 0, 0, 14, 3, 10, "#c8d0e8"); cyl(st.prims, 0, 3, 0, 2.2, 3.4, 6, "#aab4d8", 10); box(st.prims, 0, 8.8, 0, 22, .3, 2.2, "#5a6aa8"); for(const sx of [-1, 1]) box(st.prims, sx * 12, 5, 0, 5, .15, 4, "#5ac8ff"); sph(st.prims, 0, 9.6, 0, .6, "#ff6a6a");
        const dr = model("drone"); sph(dr.prims, 0, 0, 0, .8, "#ff6a6a", .6, 8); box(dr.prims, 0, 0, 0, 3, .15, .8, "#c04040"); sph(dr.prims, 0, 0, .6, .2, "#ffe34a"); }
    { const h = model("horse"); const P = h.prims; box(P, 0, 1.0, 0, .8, .8, 1.7, "#fff4f8"); for(const [x, z] of [[-.28, -.65], [.28, -.65], [-.28, .65], [.28, .65]]) box(P, x, 0, z, .2, 1.05, .2, "#f0dce6"); box(P, 0, 1.55, .85, .36, .95, .5, "#fff4f8", 0, -.45); box(P, 0, 2.2, 1.15, .34, .4, .72, "#fff4f8"); box(P, 0, 1.75, .6, .1, .8, .5, "#ff6a9a", 0, -.2); box(P, 0, 1.75, -.9, .14, .12, .9, "#ff6a9a"); box(P, 0, 1.9, .98, .02, .02, .02, "#222"); sph(P, .18, 2.42, 1.2, .05, "#222"); sph(P, -.18, 2.42, 1.2, .05, "#222"); box(P, 0, .9, 0, .9, .1, .9, "#ffd24a"); }
    { const m = model("sparkle"); sph(m.prims, 0, 0, 0, .12, "#fff6b0"); m.add = true; }
    buildStages({layer, model, box, cyl, sph, pln, sol, solRect});   // 新アトラクション3つの 舞台（ふだんは かくれている）と のりば
    fitThStands(PR, (id) => (Ls["ql_" + id + "_solid"] || {prims: []}).prims, (img) => /^pk\//.test(img) ? aspectOf(img) : 1);
    for(const R of Object.values(INT)) for(const q of R.pr) PR.push(q);   // 店の 内装の かんばん（へやは パークの そと）
    // --- かざりの 立て絵（絵が あるときだけ。足すだけで、当たり判定は ほとんど ふやさない）---
    if(has("bench")) for(const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]){ prop("bench", x, z, 1.5); shadow(x, z, 1.4); sol(x, z, .9); }
    // 大きな やかたの 正面の 絵（向きは 入口の 方で 固定・りょうめんに 絵）。入口の すきまは 通れるまま
    if(hasB("manor_front")) PR.push({img: "bld/manor_front", x: 79 + GO[0], y: 0, z: 12.9 + GO[1], h: 15.9, w: 40, yaw: Math.PI, two: true});   // ミステリー・マナー（入口は 北がわ）
    if(has("cheese_gate")) PR.push({img: "prop/cheese_gate", x: GATE.x, y: 0, z: GATE.z, h: GATE.h, w: GATE.w, yaw: GATE.yaw, two: true});   // チーズいせきの もん（絵）
    if(has("cheese_gate")) for(const d of [-3.95, 3.95]) sol(GATE.x, GATE.z + d, .9);   // もんの 左右の 柱（歩いて 通りぬけない：2026-12-24）
    if(has("cheese_sign")) PR.push({img: "prop/cheese_sign", x: SIGN.x, y: 0, z: SIGN.z, h: SIGN.h, w: SIGN.w, yaw: SIGN.yaw, two: true});   // チーズいせきの まち時間かんばん（すうじは ゲーム中に かさねる）
    const MC2 = mark();
    if(propReady("chara/cos_base_f")){ PR.push({img: "chara/cos_base_f", x: 86, y: 0, z: -53, h: 11, w: 20, yaw: 0, two: true}); sol(86, -53, 7); }   // コスモクルーズの 基地（いりぐちの かんばんの すぐ うしろ・かこいの こちらがわ。2026-12-21 かこい（生けがき）に めりこんで いたので みなみへ）
    shift(MC2, CO[0], CO[1]);   // コスモの そとの 絵は 基地の 1まいだけ（2026-12-23：たまごの 絵は なくした）
    const ENT0 = mark();
    // --- 入園の 動線（2026-12-10）：ゲートの そと ─ 荷物検査（z=50）→ 入園ゲート（z=41）→ ゲートの 門（z=30）。まんなかの レーンは あけてある ---
    { const staff = (x, z, c) => { box(S, x, 0, z, .7, 1.2, .45, c); sph(S, x, 1.65, z, .3, "#f6d2b0"); box(S, x, 1.85, z, .7, .22, .6, c); sol(x, z, .5); };
      for(const sx of [-1, 1]){
        box(S, sx * 9, 0, 50, 5.4, .12, 6, "#d8d8e2");                                              // 検査テントの ゆか
        for(const [px, pz] of [[-2.5, -2.7], [2.5, -2.7], [-2.5, 2.7], [2.5, 2.7]]) box(S, sx * 9 + px, 0, 50 + pz, .26, 3.4, .26, "#8a6a44");
        box(S, sx * 9, 3.4, 50, 6, .4, 6.6, sx > 0 ? "#ff6a6a" : "#4aa8ff"); box(S, sx * 9, 3.05, 50, 6, .2, 6.6, "#fff6e8");
        box(S, sx * 4.3, .5, 50, 1.6, .5, 6, "#5a6070"); box(S, sx * 4.3, .78, 50, 1.2, .08, 5.6, "#262a34"); for(let k = -2; k <= 2; k++) box(S, sx * 4.3, .84, 50 + k * 1.1, 1.0, .06, .12, "#ffd24a");   // コンベア
        sol(sx * 9, 50, 2.9); sol(sx * 4.3, 48.2, 1.0); sol(sx * 4.3, 51.8, 1.0);
        staff(sx * 6.3, 47.2, sx > 0 ? "#e04a4a" : "#3a78d8");
        // 入園ゲート：ゲートの ブース と 自動ひらき の はしら
        box(S, sx * 9, 0, 41, 3.2, 2.8, 3, "#fff0c8"); box(S, sx * 9, 2.8, 41, 3.8, .4, 3.6, sx > 0 ? "#ffb04a" : "#5ad0a8"); box(S, sx * 9, 1.3, 39.4, 2.2, .9, .12, "#7ad8ff"); sol(sx * 9, 41, 2.3);
        cyl(S, sx * 2.7, 0, 41, .35, .35, 1.3, "#e8e8f0", 10); sph(S, sx * 2.7, 1.45, 41, .3, "#46e6ff"); sph(GLOW, sx * 2.7, 1.45, 41, .8, "#bfe8ff"); sol(sx * 2.7, 41, .6);
        staff(sx * 5.4, 41.8, sx > 0 ? "#ff9a3a" : "#2fa88a");
      }
      box(S, 0, 3.8, 41, 8.4, .07, .07, "#fff6e8"); for(let k = 0; k < 5; k++){ const x = -4 + k * 2; sph(S, x, 3.8, 41, .22, ["#ff6a6a", "#ffd24a", "#6ad86a", "#6ac8ff", "#c88aff"][k]); }   // ゲートの まえの かざり
    }
    // --- 開園口（2026-12-19）：チケットうりば → 開園口の アーチ → 荷物検査（X線）→ きんぞくたんち → 入園ゲート。東京の パークの 入口の ながれ ---
    {
      // かんばんは まえ（入園がわ）と うら（かえる がわ。「退園」ひょうき）に 1まいずつ
      const sign2 = (n, x, y, z, h, w) => { PR.push({img: "prop/" + n, x, y, z, h, w, yaw: 0, keep: true}); const nb = "sign_leave_" + n.slice(5); PR.push({img: "prop/" + (has(nb) ? nb : n), x, y, z: z - .04, h, w, yaw: Math.PI, keep: true}); };   // うらがわ（かえる とき）は「退園」ひょうき
      // 開園口の アーチ：みちを またぐ（まんなかは あいている）
      for(const sx of [-1, 1]){ cyl(S, sx * 6.2, 0, 54.6, .55, .7, 5.8, "#ff9a6a", 10); sph(S, sx * 6.2, 6.0, 54.6, .7, "#ffd24a"); sph(GLOW, sx * 6.2, 6.0, 54.6, 1.1, "#ffe9a0"); sol(sx * 6.2, 54.6, .95);
        for(let k = 0; k < 5; k++) sph(GLOW, sx * 6.2, .9 + k * 1.4, 54.6 + .62, .2, ["#ff6a6a", "#ffd24a", "#6ad86a", "#6ac8ff", "#c88aff"][k]); }
      box(S, 0, 2.7, 54.6, 12.4, .3, .5, "#7a5ad8"); box(S, 0, 3.0, 54.6, 12.4, .1, .6, "#ffd24a");
      if(has("sign_open")) sign2("sign_open", 0, 3.15, 54.6, 1.92, 3.0);
      else box(S, 0, 3.15, 54.6, 3.0, 1.92, .3, "#fff3cd");
      // チケットうりば（まどぐち）：みちの にしがわに 2けん。ひがしは みずうみへの 道
      for(const [bx, bz] of [[-9.2, 57.4], [-15.6, 57.4]]){
        if(hasB("stall_ticket")) PR.push({img: "bld/stall_ticket", x: bx, y: 0, z: bz, h: 6.2, keep: true}); else boxShop({S, box, cyl, sph, GLOW}, {x: bx, z: bz}, "#d2f0ff", "#4a8ad8");
        shadow(bx, bz, 3.2); sol(bx, bz, 2.6);
        if(has("lamp_garden")) { prop("lamp_garden", bx, bz + 2.8, 1.7, {keep: true}); sph(GLOW, bx, 1.2, bz + 2.8, .4, "#ffe9a0"); } }
      // 荷物検査：テントの うえの かんばんと、コンベアの X線トンネル（にもつが ながれる）と モニター
      for(const sx of [-1, 1]){
        if(has("sign_bag")) sign2("sign_bag", sx * 9, 3.8, 50, 1.3, 4.5);
        box(S, sx * 4.3, 1.5, 50, 1.9, .14, 2.6, "#3a4a5a"); for(const k of [-1, 1]) box(S, sx * 4.3 + k * .9, .86, 50, .1, .66, 2.6, "#3a4a5a");   // X線トンネル（てんじょう・かべ）
        for(const dz of [-1.35, 1.35]) box(S, sx * 4.3, .86, 50 + dz, 1.7, .62, .05, "#1c2228");          // ゴムの のれん
        sol(sx * 4.3, 50, 1.25);
        box(S, sx * 5.7, .5, 48.6, .6, .8, .6, "#5a6070"); box(S, sx * 5.7, 1.3, 48.6, .9, .7, .1, "#1c2a30"); sph(GLOW, sx * 5.7, 1.65, 48.55, .45, "#7fffd0");   // モニター
      }
      // きんぞくたんち（ふたつの レーン）：はしら 3ぼん と よこの はり。ひかる あかり
      for(const x of [-2.6, 0, 2.6]){ box(S, x, 0, 45.5, .4, 2.6, .5, "#e8e8f0"); box(S, x, 2.2, 45.5, .5, .5, .6, "#7a5ad8"); sol(x, 45.5, .5); }
      for(const x of [-1.3, 1.3]){ box(S, x, 2.45, 45.5, 2.3, .3, .5, "#c8c8e0"); sph(S, x, 2.0, 45.5, .12, "#46e6ff", 1, 6); sph(GLOW, x, 2.0, 45.5, .3, "#bfe8ff"); }
      if(has("sign_detector")) sign2("sign_detector", 0, 3.05, 45.5, 1.4, 4.8);
      if(has("sign_gate")) sign2("sign_gate", 0, 4.1, 41, 1.6, 5.1);
      // 開園口を はなやかに（2026-12-19）：ポールの はたと、アーチへ つづく ちょうちん、アーチの うえの おおきな ほし
      for(const sx of [-1, 1]) for(const [px, pz] of [[9.6, 54.6], [9.6, 60]]){ const x = sx * px; cyl(S, x, 0, pz, .1, .14, 8.6, "#e8e8f0", 6); sph(GLOW, x, 8.9, pz, .6, "#ffe9a0"); sph(S, x, 8.9, pz, .26, ["#ff6a6a", "#5ac8ff"][(sx > 0 ? 1 : 0)]);
        for(let k = 0; k < 5; k++) box(S, x + sx * .55, 7.8 - k * .95, pz, 1.0, .6, .06, ["#ff6a6a", "#ffd24a", "#6ad86a", "#6ac8ff", "#c88aff"][k]); }
      for(let i = 0; i <= 10; i++){ const t = i / 10, x = -9.6 + t * 19.2, y = 7.2 - Math.sin(Math.PI * t) * 1.6; sph(S, x, y, 54.6, .22, ["#ff6a6a", "#ffd24a", "#6ad86a", "#6ac8ff", "#c88aff"][i % 5]); sph(GLOW, x, y, 54.6, .34, ["#ffe0e0", "#fff3b0", "#d8ffd8", "#d8f4ff", "#ecdcff"][i % 5]); }
      sph(GLOW, 0, 11.6, 54.6, 1.1, "#fff0a0"); for(let i = 0; i < 10; i++){ const a = i / 10 * 6.283; sph(GLOW, Math.cos(a) * 1.7, 11.6 + Math.sin(a) * 1.7, 54.6, .3, ["#ff6a6a", "#ffd24a", "#6ad86a", "#6ac8ff", "#c88aff"][i % 5]); }
    }
    { for(const [A, i0] of [[S, ENT0.S], [GLOW, ENT0.GL], [SH, ENT0.SH], [W, ENT0.W], [PR, ENT0.PR], [solids, ENT0.so]]) for(let i = i0; i < A.length; i++){ const q = A[i]; q.z = EZ(q.z); if(q.ry) q.ry = -q.ry; if(q.yaw !== undefined) q.yaw = Math.PI - q.yaw; } }   // 入園口まるごと（チケット・荷物検査・きんぞくたんち・ゲート・アーチ）を、みなみの 水路・のりばから きたの はし（乗り物の ない ところ）へ ひっくりかえして うつす（2026-12-19）
    if(has("lamp_garden")) for(const sx of [-1, 1]) for(const z of [36, 43, 52]){ const x = sx * 5.4; prop("lamp_garden", x, z, 1.7); sph(GLOW, x, 1.2, z, .4, "#ffe9a0"); }   // ゲートへ のびる 道の 低い 庭園灯
    if(has("trashcan")) for(const [x, z] of [[-21, 1.5], [21, 1.5], [-3.5, 20], [3.5, 20]]){ prop("trashcan", x, z, 1.4); shadow(x, z, .7); sol(x, z, .5); }
    if(has("balloons")) for(const [x, z] of [[-6.5, -9.5], [6.5, -9.5], [-3.2, 29], [3.2, 29]]){ prop("balloons", x, z, 3.3); sol(x, z, .35); }   // 2026-12-31：中まで 歩けて 画面が 風船だけに なった → ひもの 所に 小さな 当たり（近づくと うすく なる：df-props.js）
    if(has("reeds")) for(let i = 0; i < 18; i++){ const a = (i + .5) / 18 * 6.283; const x = Math.cos(a) * 23.6, z = 79 + Math.sin(a) * 14; if(Math.sin(a) > .5 && Math.abs(x) < 9) continue; prop("reeds", x, z, 1.8 + hv(i + 80) * .5); }
    if(has("mushroom_big") && has("fern_glow")) for(let i = 0; i < 26; i++){ const x = -38 - hv(i * 3 + 700) * 54, z = 6 + hv(i * 3 + 701) * 34; if(Math.hypot(x + 65, z - 22) < 7 || (Math.abs(x + 40) < 6 && Math.abs(z - 22) < 7)) continue; if(i % 2) prop("mushroom_big", x, z, 1.3 + hv(i + 900) * 1.0); else prop("fern_glow", x, z, 1.5 + hv(i + 901) * .7); }
    if(has("grass_tuft_a") && has("flower_tall_a")) for(let i = 0; i < 70; i++){ const x = (hv(i * 3 + 300) - .5) * 220, z = (hv(i * 3 + 301) - .5) * 200; if(!free(x, z)) continue; const q = i % 5; if(q < 2) prop(q ? "grass_tuft_b" : "grass_tuft_a", x, z, 1.0 + hv(i + 600) * .6); else prop(["flower_tall_a", "flower_tall_b", "bush_round"][q - 2], x, z, q === 4 ? 1.8 : 1.5); }
    // --- しあげ：レールの 上・すぐ そばに のってしまった 木・花・岩・水晶（柱みたいに 見えて じゃま）を とりのぞく ---
    //  ほかの 場所の 絵が かぶる ことが ないように、あとから まとめて しらべる（のりばの かんばん・たてもの・雲・山・街灯・ベンチは そのまま）
    {
        const KEEP = /board_station|bld\/|cloud|mountain|lamp|bench|signpost|trashcan|balloons/;
        const samples = [];
        for(const a of ATTRACTIONS){ if((a.kind !== "track" && a.id !== "splash") || !a.pts) continue; const pa = pathOf(a); for(let q = 0; q < pa.total; q += 1){ const t = pa.at(q); samples.push([t[0], t[1], t[2]]); } }
        const removed = []; const CLEARS = SHOP_CLEAR.concat([{x: -9, z: EZ(57.4), r: 5}, {x: -15.5, z: EZ(57.4), r: 4.5}, {x: 0, z: EZ(54.6), r: 8}]);   // 入園口（チケットうりば・アーチ）も
        // ムーンホイール：ゴンドラ（カメラ）の とおる まるい みちの すぐ そばの 木・花だんも のぞく（ゴンドラの まえを ふさいで 画面が みどり いっぱいに なった：2026-12-19）
        const wheelS = []; { const wa = ATTRACTIONS.find((q) => q.id === "wheel"); if(wa) for(let k = 0; k < 64; k++){ const ang = k / 64 * 6.2832; wheelS.push([wa.c[0], wa.cy + Math.cos(ang) * wa.R - .7, wa.c[1] + Math.sin(ang) * wa.R]); } }
        for(let i = PR.length - 1; i >= 0; i--){
            const pr = PR[i]; if(pr.far || pr.keep || KEEP.test(pr.img)) continue;
            const hw = pr.w ? pr.w / 2 : (pr.h / Math.max(.3, propAspect(pr.img))) / 2, lim = 1.5 + hw * .8;
            let hit = false; for(const t of samples){ if(Math.abs(t[0] - pr.x) > lim || Math.abs(t[2] - pr.z) > lim) continue; if(Math.hypot(t[0] - pr.x, t[2] - pr.z) < lim && t[1] < pr.h + .5){ hit = true; break; } }
            if(!hit) for(const t of wheelS){ if(Math.hypot(t[0] - pr.x, t[2] - pr.z) < 3 + hw * .6 && t[1] < pr.h + .5){ hit = true; break; } }
            if(!hit && CLEARS.some((q) => Math.hypot(q.x - pr.x, q.z - pr.z) < q.r)) hit = true;   // お店・入園口の まわりには 木・花を おかない
            if(!hit && roadDist(pr.x, pr.z) < 1.2) hit = true;   // みちの ふちに かかる 絵も とりのぞく（オートプレイが すりぬけない ように）
            if(hit){ removed.push([pr.x, pr.z]); PR.splice(i, 1); }
        }
        for(let i = solids.length - 1; i >= 0; i--){ const so = solids[i]; if(so.r <= .75 && removed.some((q) => Math.abs(q[0] - so.x) < .01 && Math.abs(q[1] - so.z) < .01)) solids.splice(i, 1); }
        const gone = (P) => { for(let i = P.length - 1; i >= 0; i--){ const q = P[i]; if(removed.some((r) => Math.abs(r[0] - q.x) < .01 && Math.abs(r[1] - q.z) < .01)) P.splice(i, 1); } };
        gone(SH); gone(GLOW);   // その 木・水晶の かげ・ひかりも いっしょに
        if(typeof window !== "undefined") window.__dfRemovedProps = removed.length;
    }
    // --- しあげ2a：水晶の 絵には あたりが なく、ひかる たま（グロー）の まんなかまで カメラが はいって 画面に 白い おびが 出た → 水晶に あたりを つける（2026-12-19）---
    for(const pr of PR){ if(!/^prop\/crystal_/.test(pr.img)) continue; let has2 = false; for(const so of solids){ if(Math.hypot(so.x - pr.x, so.z - pr.z) < so.r + .45){ has2 = true; break; } } if(!has2) sol(pr.x, pr.z, .9); }
    // --- しあげ2b：街灯・かんばん柱・ごみ箱・ベンチ・木・岩の 立て絵にも あたりを つける（そばを とおると すりぬけて 見えた：2026-12-19）---
    {
        const RR = [[/^prop\/(lamp_|signpost|post_)/, .32], [/^prop\/trashcan/, .38], [/^prop\/bench/, .7], [/^prop\/(tree_|palm_)/, .6], [/^prop\/(rock_pillar|rock_big)/, .9]];
        let added = 0;
        for(const pr of PR){ if(pr.far) continue; const rule = RR.find((q) => q[0].test(pr.img)); if(!rule) continue; if(pr.x < -114 || pr.x > 114 || pr.z < -117 || pr.z > 107) continue;
            let has2 = false; for(const so of solids){ if(Math.hypot(so.x - pr.x, so.z - pr.z) < so.r + .45){ has2 = true; break; } } if(!has2){ sol(pr.x, pr.z, rule[1]); added++; } }
        if(typeof window !== "undefined") window.__dfSolPropAdded = added;
    }
    // --- しあげ2c：あたりが ない 立て絵（街灯・岩の はしら・大きな岩・きのこ・やぶ・みちしるべ）にも あたりを つける（すりぬけ たいさく：2026-12-19）---
    { const RX = /^prop\/(lamp_plaza|lamp_garden|lamp_lantern|signpost|rock_pillar|rock_big|mushroom_big|bush_round)$|^chara\/cos_egg_c_f$/, THIN = /lamp_|signpost/;
        for(const pr of PR){ if(pr.far || !RX.test(pr.img)) continue;
            const hw = pr.w ? pr.w / 2 : (pr.h / Math.max(.3, propAspect(pr.img))) / 2, r = THIN.test(pr.img) ? .32 : Math.max(.5, Math.min(2.2, hw * .7));
            let cov = false; for(const so of solids){ if(Math.hypot(so.x - pr.x, so.z - pr.z) < so.r + .6){ cov = true; break; } }
            if(!cov) sol(pr.x, pr.z, r); } }
    // --- しあげ2：ゆかから たっている はしら（えんちゅう・えんすい）の あたりを 見た目に そろえる ---
    //  レールの ささえの はしらは あたりが なく すりぬけて カメラが はしらの なかに はいった／とがった とうは あたりが 小さくて ぎりぎりまで ちかよれた（2026-12-19）
    {
        for(const p of S){
            if(p.t !== "c" || p.y > 1.2 || p.h < 2.2) continue;
            const rb = +p.rb || 0, rt = +p.rt || 0, rEye = rb + (rt - rb) * Math.max(0, Math.min(1, (1.6 - p.y) / p.h)); if(rEye < .05) continue;
            let best = null, bd = 1e9; for(const so of solids){ const d = Math.hypot(so.x - p.x, so.z - p.z); if(d < bd){ bd = d; best = so; } }
            if(best && bd < Math.max(.9, rEye * .6)){ if(best.r < rEye + .2 && best.r < 4) best.r = rEye + .2; }   // おなじ ばしょの あたりが 小さければ ひろげる
            else if(!best || bd >= best.r + rEye + .1) sol(p.x, p.z, Math.max(.3, rEye + .2));   // あたりが ないものには つける
        }
    }
    // --- しあげ3：ほそい はしら（ちいさい 四角い 柱）にも あたりを つける（0.25m まで ちかよれて 画面に はしらが 大うつしに なった：2026-12-19）---
    for(const p of S){
        if(p.t !== "b" || p.y > 1.2 || p.h < 2.2 || Math.max(+p.w || 0, +p.d || 0) > 1.4 || Math.max(+p.w || 0, +p.d || 0) < .2 || p.ry) continue;
        const r = Math.max(+p.w, +p.d) * .72 + .2; let has2 = false; for(const so of solids){ if(Math.hypot(so.x - p.x, so.z - p.z) < so.r + .15){ has2 = true; break; } } if(!has2) sol(p.x, p.z, r);
    }
    // --- エリアの かこい（2026-12-19）：いる エリアから ほかの エリアが なるべく 見えないように、エリアの さかいに 高い かきね（生けがき）を たてる ---
    //   みち・のりもの（コースターの 低い ところ）が とおる ところは あけて、みちには「エリアの もん」（なまえの かんばん つき）を たてる。
    {
        const WH = 17, WT = 1.6, wpoly = [
            [[-50, 39], [-50, -34], [-40, -34], [-40, -124], [40, -124], [40, -34]],   // にし（ファンタジー・グローブ）と 入園口の にぎわい通り の かこい
            [[-50, 39], [48, 39], [48, 34], [76, 34], [76, -90]],                       // みなみ（ブルー・ラグーン）と ひがし（やりすぎタウン）の かこい
            // 2026-12-21：なにも ない ひろい 空き地を けずって、エリアを ぎゅっと まとめる（入口・荷物検査・のりばは そのまま）
            [[76, 34], [82, 34], [82, 88]], [[115, 56], [115, 88], [-100, 88]],   // 2026-12-24：危機一髪・職業選択などの 場所を やりすぎタウンに                                            // ブルー・ラグーンの ひがし・みなみ（のりばから 30m ほど さきで かこう）
            [[-100, -76], [-40, -76]],                                                   // ファンタジー・グローブの きた（ゴースト・ギャラリーの さきは なにも なかった）
            [[40, -90], [76, -90]]];                                                     // セントラルの ひがしがわ みなみ（スカイ・ライナーの さきは なにも なかった）
        const sd = (px, pz, x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, L2 = dx * dx + dz * dz; let t = L2 ? ((px - x0) * dx + (pz - z0) * dz) / L2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (x0 + dx * t), pz - (z0 + dz * t)); };
        const trk = []; for(const a of ATTRACTIONS){ if(!a.pts || a.kind === "show") continue; const pa = pathOf(a); for(let q = 0; q < pa.total; q += 1){ const t = pa.at(q); if(t[1] < WH + 2) trk.push([t[0], t[2]]); } }
        const nearRoad = (x, z) => { for(const r of ROADS) if(sd(x, z, r[0], r[1], r[2], r[3]) < r[4] / 2 + 1.8) return 1; return 0; };
        const nearTrk = (x, z) => { for(const q of trk) if(Math.abs(q[0] - x) < 5 && Math.abs(q[1] - z) < 5 && Math.hypot(q[0] - x, q[1] - z) < 5) return 1; return 0; };
        const wallPts = [], AN = {center: "sign_area_center", grove: "sign_area_grove", lagoon: "sign_area_lagoon", yarisugi: "sign_area_yari"};
        for(const pl of wpoly) for(let k = 0; k + 1 < pl.length; k++){
            const [x0, z0] = pl[k], [x1, z1] = pl[k + 1], L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, th = Math.atan2(ux, uz), N = Math.round(L);
            const st = []; for(let i = 0; i <= N; i++){ const x = x0 + ux * L * i / N, z = z0 + uz * L * i / N; st.push({x, z, rd: nearRoad(x, z), tk: nearTrk(x, z)}); }
            let run = null; const gaps = [];
            for(let i = 0; i <= N; i++){ const g = st[i].rd || st[i].tk; if(g){ if(!run) gaps.push(run = {a: i, b: i, rd: 0}); run.b = i; run.rd |= st[i].rd; } else run = null; }
            // かきね（あいていない ところ）：2mごとの 生けがき ブロック
            for(let i = 0; i < N; i += 2){ const j = Math.min(N, i + 2); let ok = 1; for(let q = i; q <= j; q++) if(st[q].rd || st[q].tk) ok = 0; if(!ok) continue;
                const mx = (st[i].x + st[j].x) / 2, mz = (st[i].z + st[j].z) / 2, Ls2 = Math.hypot(st[j].x - st[i].x, st[j].z - st[i].z) + .1;
                box(S, mx, 0, mz, WT, WH, Ls2, "#3f9e4a", th); box(S, mx, WH, mz, WT + .5, .5, Ls2, "#6ad86a", th);
                if(((i / 2) | 0) % 3 === 0){ box(S, mx, 3.2, mz, WT + .12, .6, Ls2 * .6, ["#ff9ad0", "#ffe36a", "#a8c8ff"][(((i / 6) | 0) + k) % 3], th); }   // はなの おび
                wallPts.push([mx, mz]); }
            for(let i = 0; i <= N; i += 2) if(!(st[i].rd || st[i].tk)) sol(st[i].x, st[i].z, 1.15);
            // みちの もん：はしらと はりと エリアの なまえ
            for(const g of gaps){ if(!g.rd) continue;
                const A = st[Math.max(0, g.a - 1)], B = st[Math.min(N, g.b + 1)], cx = (A.x + B.x) / 2, cz = (A.z + B.z) / 2, nx = uz, nz = -ux;
                for(const e of [A, B]){ cyl(S, e.x, 0, e.z, .6, .8, WH + 2.2, "#ff9a6a", 10); sph(S, e.x, WH + 2.5, e.z, .95, "#ffd24a"); sph(GLOW, e.x, WH + 2.5, e.z, 1.5, "#ffe9a0"); sol(e.x, e.z, 1.3); }
                const gw = Math.hypot(B.x - A.x, B.z - A.z); box(S, cx, WH + .2, cz, 1.0, .6, gw, "#7a5ad8", th); box(S, cx, WH + .8, cz, 1.2, .22, gw, "#ffd24a", th);
                const za = zoneAt(cx + nx * 9, cz + nz * 9), zb = zoneAt(cx - nx * 9, cz - nz * 9);   // +nがわの エリア／-nがわの エリア
                if(za !== zb){ for(const [zn, sgn] of [[zb, 1], [za, -1]]){ const im = AN[zn]; if(!im || !has(im)) continue; const yaw = Math.atan2(nx * sgn, nz * sgn);
                    PR.push({img: "prop/" + im, x: cx + nx * sgn * .75, y: 6.6, z: cz + nz * sgn * .75, h: 2.6, w: Math.min(9, gw * .95), yaw, keep: true}); } }
                const gz = {x: cx, z: cz}; void gz; }
        }
        // かきねの うえに はみだす 木・かざりを とりのぞく
        for(let i = PR.length - 1; i >= 0; i--){ const q = PR[i]; if(q.keep) continue; for(const [wx, wz] of wallPts) if(Math.abs(wx - q.x) < 2.2 && Math.abs(wz - q.z) < 2.2 && Math.hypot(wx - q.x, wz - q.z) < 2.2){ PR.splice(i, 1); break; } }
    }
    const layers = Object.values(Ls); try{ deconflict(layers); }catch(_e){}   // ゆかの 板の かさなり（チカチカ）を なくす：2026-12-19
    // --- 入口の 案内人の 立ち位置：のりばの よこの、かべや 道の まんなかに かからない ところ ---
    const guides = [];
    const linkDist = (x, z) => Math.min(...ROAD_LINKS.map((r) => { const dx = r[2] - r[0], dz = r[3] - r[1], t = Math.max(0, Math.min(1, ((x - r[0]) * dx + (z - r[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - r[0] - dx * t, z - r[1] - dz * t); }));   // のりばへの 近道の まんなかにも 立たない（2026-12-24）
    for(const a of ATTRACTIONS){ if(!a.board || !GUIDES[a.id]) continue; const b = a.board; let best = null, bs = 1e9;
        const at = GUIDES[a.id].at; if(at){ guides.push({id: a.id, x: b.x + at[0], z: b.z + at[1]}); sol(b.x + at[0], b.z + at[1], .5); continue; }   // 立ち位置が きまっている 人（やかたは 扉の そとに 立つ）
        for(let r = 2.2; r <= 5.6; r += .4) for(let k = 0; k < 24; k++){ const t = k / 24 * 6.283, x = b.x + Math.cos(t) * r, z = b.z + Math.sin(t) * r;
            let clr = 9; for(const q of solids) clr = Math.min(clr, Math.hypot(x - q.x, z - q.z) - q.r);
            const rd = roadDist(x, z); if(clr < .65 || rd < 1.3 || linkDist(x, z) < 1.4) continue;
            const sc = r - Math.min(clr, 2) * .5 - Math.min(rd, 3) * .5; if(sc < bs){ bs = sc; best = {id: a.id, x: +x.toFixed(2), z: +z.toFixed(2)}; } }
        if(best){ guides.push(best); sol(best.x, best.z, .5); } }
    // --- 木と 花だんを 同じ かんかくで ならべる（2026-12-23：「均等に 見栄えよく」。 たてもの・かざり・みち・のりば・レールを よけて おく）---
    { const BOARDS = ATTRACTIONS.filter((q) => q.board).map((q) => [q.board.x, q.board.z, (q.board.r || 3.6) + 5]);
        const TRK = [SKY_PTS, MINE_PTS, BOAT_PTS, SPLASH_PTS, GHOST_PTS, SAFARI_PTS, SHIP_PTS], segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz; let t = L2 ? ((x - a[0]) * dx + (z - a[1]) * dz) / L2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
        const nearTrack = (x, z) => TRK.some((T) => T.some((q, i) => segD(x, z, q, T[(i + 1) % T.length]) < 6));
        // 2026-12-25：ふしぎサファリは いまは 専用の 舞台で 走る（公園の SAFARI_PTS は つかっていない）のに よけていた／ムーンシップは 高い 空（高さ10以上）の 真下も よけていた → 広い 空き地ができていた。
        //   そこにも 木と 花だんを 足す（中央の 石だたみは 足さない）。まえからの 木の 形が かわらないように、足した 木は 通し番号（treeI）を すすめない。
        const reallyNear = (x, z) => TRK.filter((T) => T !== SAFARI_PTS && T !== SHIP_PTS).some((T) => T.some((q, i) => segD(x, z, q, T[(i + 1) % T.length]) < 6)) || SHIP_PTS.some((q, i) => i + 1 < SHIP_PTS.length && Math.min(q[2], SHIP_PTS[i + 1][2]) < 10 && segD(x, z, q, SHIP_PTS[i + 1]) < 6);
        const linkD = (x, z) => Math.min(...ROAD_LINKS.map((r) => segD(x, z, [r[0], r[1]], [r[2], r[3]])));
        const blocked = (x, z, nt = nearTrack) => { if(NOTREE.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2])) return true; if(Math.hypot(x, z) < 34 || roadDist(x, z) < 3.2 || linkD(x, z) < 3.2 || nt(x, z)) return true;
            if(Math.abs(x) < 16 && z < -30) return true;   // 入園口の にぎわい通り
            if(x > -30 && x < 46 && z > 56 && z < 100) return true;   // みずうみ
            for(const b of BOARDS) if(Math.hypot(x - b[0], z - b[1]) < b[2]) return true; for(const q of SHOP_CLEAR) if(Math.hypot(x - q.x, z - q.z) < q.r) return true;
            for(const q of solids) if(Math.hypot(x - q.x, z - q.z) < q.r + 2.0) return true; for(const q of QUARTET) if(Math.hypot(x - q.at[0], z - q.at[1]) < 3) return true;
            for(const q of PR){ if(q.far) continue; const r = Math.max((q.w || 0) * .4, (q.h || 0) * .25, .5) + 1.6; if(Math.abs(q.x - x) < r && Math.abs(q.z - z) < r) return true; } return false; };
        let gi = 0; const STEP = 9.5;
        for(let row = 0, z = -96; z <= 90; z += STEP, row++) for(let x = -104 + (row % 2) * STEP / 2; x <= 104; x += STEP){ gi++;
            const px = x + (hv(gi * 3 + 1) - .5) * 2, pz = z + (hv(gi * 3 + 2) - .5) * 2; const added = blocked(px, pz); if(added && (blocked(px, pz, reallyNear) || (Math.abs(px) < 32 && Math.abs(pz) < 32))) continue; const keepI = treeI;
            if(gi % 5){ tree(px, pz, .85 + hv(gi * 5 + 3) * .4, px < -50 ? (gi % 2 ? "#5a58c8" : "#4a8a9a") : undefined); }
            else { const fn = ["flowerbed_pink", "flowerbed_yellow", "flowerbed_white", "flowerbed_violet"][gi % 4]; if(has(fn)) prop(fn, px, pz, 1.1); }
            if(added) treeI = keepI; }
        // あるけない そと がわ（かきねの むこう）にも 同じように 森を つくる
        for(let row = 0, z = -150; z <= 140; z += 16, row++) for(let x = -160 + (row % 2) * 8; x <= 160; x += 16){ gi++; const px = x + (hv(gi * 3 + 1) - .5) * 4, pz = z + (hv(gi * 3 + 2) - .5) * 4; if(px > -108 && px < 108 && pz > -100 && pz < 94) continue; if(px > 108 && px < 132 && pz > -52 && pz < 26) continue; tree(px, pz, 1.1 + hv(gi * 5) * .5); } }
    // 2026-12-25：公園がわの 出口小屋（とびらの 中と 前）に はいりこむ 木は とりのぞく（スイーツの 出口で ヤシの 葉が かべを つきぬけ、サファリの 出口の 前を 丸い 木が ふさいでいた）
    for(const q of Object.values(XB)){ const dx = Math.sin(q[2]), dz = Math.cos(q[2]);
        for(let i = PR.length - 1; i >= 0; i--){ const pr = PR[i]; if(!/^prop\/(tree_|palm_)/.test(pr.img)) continue;
            const a = (pr.x - q[0]) * dx + (pr.z - q[1]) * dz, l = (pr.x - q[0]) * -dz + (pr.z - q[1]) * dx, r = Math.max((pr.h || 0) * .25, .4);
            const gap = (a0, a1, w) => Math.hypot(a - Math.max(a0, Math.min(a1, a)), l - Math.max(-w, Math.min(w, l))) - r;
            if(gap(-5.6, 1, 1.9) >= .2 && gap(1, 4.5, 1.5) >= .1) continue;
            PR.splice(i, 1);
            for(const A of [solids, SH]) for(let k = A.length - 1; k >= 0; k--){ const o = A[k]; if((o.r === undefined || o.r <= 2) && Math.abs(o.x - pr.x) < .01 && Math.abs(o.z - pr.z) < .01) A.splice(k, 1); } } }
    // 2026-12-30：大きな 建物の 当たりは 丸を ならべた形なので、すき間（くぼみ）から 中へ 歩いて 入れた所が あった
    //   （「明示」の 正面は 0.8m、危機一髪・職業選択・AI学園も 少し。公園の 歩きを 全部 調べる parkwalk.js で 発見）。
    //   まわりの 飾りや 木の 置き場所が 変わらないように、いちばん 最後に 足す。
    for(const [x, z, r] of [[109, 25, 5.3], [109.5, 42.5, 4.5], [109.5, 60.5, 4.5],   // 明示・危機一髪・職業選択：まんなか（正面と うしろ）
        [108.2, -24.5, 2.6], [105, -27.4, 1], [105, -32.6, 1], [100, -20.2, .9], [112.4, -13.7, .8]]) sol(x, z, r);   // AI学園：校舎の つなぎ目と 角
    // コスモ基地の 大きな 絵は、まんなかしか 当たりが なくて、両はしを 歩いて 通りぬけられた
    { const q = PR.find((p) => p.img === "chara/cos_base_f"); if(q) for(let d = 6.4; d <= 9.5; d += .6) for(const sd of [-d, d]) sol(q.x + Math.cos(q.yaw || 0) * sd, q.z - Math.sin(q.yaw || 0) * sd, .5); }   // 2026-12-31：両はしの 丸 1こずつでは、まん中の 大きな 丸との あいだを おして 通りぬけた → 小さな 丸を ならべる
    sol(15, -17, .5);   // 2026-12-31：観覧車の 土台と 案内人の あいだの 細い すき間に はさまると、案内人の 顔が 画面いっぱいに なった → すき間を ふさぐ
    // インフォメーション：大きな 丸1つの 当たりが パレードの 山車の 通り道（広場の わ）に はみ出していて、
    //   うしろで 山車に はさまれると 1.6m ぱっと とんだ。前と 横の 広さは そのままに、うしろだけ 短くする（parade.js で 発見）
    { const i = solids.findIndex((s) => s.x === 0 && s.z === -12 && s.r === 4); if(i >= 0){ solids.splice(i, 1); sol(0, -11, 3); for(const sx of [-1.6, 1.6]) sol(sx, -11.6, 2.8); } }
    // おかしの 近くの うかぶ のりもの（かざり。df-game.js の blastercar）：東の はしの 角に 体が 0.2m 入れた（parkwalk.js DYN=1 で 発見）
    for(const z of [67.35, 68.65]) sol(-42.2, z, .5);
    return {layers, models, solids, guides, props: PR, bounds: {x0: -115, x1: 115, z0: -126, z1: 108}};
}
export {makePath};
