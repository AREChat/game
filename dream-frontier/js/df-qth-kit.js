// ===== テーマ ごとの 長い 待ち列：かざりの 部品（2026-12-20）=====
//  どの アトラクションの 待ち列でも つかえる 小さな かざりを まとめた もの。 ぜんぶ 箱・円柱・玉の くみあわせ（オリジナル）。 虫・魚・鳥・うさぎは ない。
//  つかい方：KIT[なまえ](c, x, z, o)   c＝{S, GL, lamps}、 o＝{c1, c2, sc, r, psi}
const TAU = Math.PI * 2;
export const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// gl.js は "#rrggbb" だけ よめる
export const hsl = (h, sa, li) => { h = ((h % 360) + 360) % 360; sa /= 100; li /= 100; const k = (n) => (n + h / 30) % 12, a = sa * Math.min(li, 1 - li), f = (n) => li - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return "#" + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); };
export function makeKit(K, QX, L){
    const {box, cyl, sph} = K.h, S = L.solid, GL = L.glow, lamps = [];
    const b = (Q, x, y, z, w, h, d, c, ry) => box(Q, QX + x, y, z, w, h, d, c, ry || 0);
    const cy = (Q, x, y, z, rt, rb, h, c, seg) => cyl(Q, QX + x, y, z, rt, rb, h, c, seg || 8);
    const sp = (Q, x, y, z, r, c, sy) => sph(Q, QX + x, y, z, r, c, sy || 1, 6);
    const lamp = (x, y, z, col, r) => { sp(GL, x, y, z, r || .22, col || "#ffd890"); lamps.push([x, y, z, col]); };
    const KIT = {
        pine(x, z, o){ const s = o.sc; cy(S, x, 0, z, .2 * s, .28 * s, 2.2 * s, "#5a3e2a", 6); for(let i = 0; i < 3; i++) cy(S, x, (1.3 + i * 1.5) * s, z, 0, (2.3 - i * .45) * s, (3.2 - i * .25) * s, i % 2 ? o.c2 : o.c1, 7); },
        ball(x, z, o){ const s = o.sc; cy(S, x, 0, z, .18 * s, .26 * s, 2.0 * s, "#6a4a3a", 6); sp(S, x, 2.9 * s, z, 1.9 * s, o.c1, .95); sp(S, x + .6 * s, 3.4 * s, z + .4 * s, 1.1 * s, o.c2, .9); },
        dead(x, z, o){ const s = o.sc; cy(S, x, 0, z, .12 * s, .28 * s, 3.4 * s, "#3a2e2e", 6); b(S, x + .55 * s, 2.3 * s, z, 1.3 * s, .1 * s, .1 * s, "#3a2e2e", .4); b(S, x - .5 * s, 2.9 * s, z + .2, 1.1 * s, .1 * s, .1 * s, "#3a2e2e", -.5); b(S, x, 3.4 * s, z, .9 * s, .08 * s, .08 * s, "#3a2e2e", 1.1); },
        mush(x, z, o){ const s = o.sc; cy(S, x, 0, z, .3 * s, .38 * s, 1.5 * s, "#f6ecd8", 8); sp(S, x, 1.5 * s, z, 1.3 * s, o.c1, .6); for(let i = 0; i < 4; i++) sp(S, x + Math.cos(i * 1.6) * .75 * s, 1.85 * s, z + Math.sin(i * 1.6) * .75 * s, .2 * s, o.c2, 1); },
        flower(x, z, o){ const s = o.sc, h = .6 + o.r * .7; cy(S, x, 0, z, .03, .03, h * s, "#3a8a3a", 5); sp(S, x, (h + .1) * s, z, .24 * s, o.c1, .8); sp(S, x, (h + .16) * s, z, .1 * s, o.c2, 1); },
        bush(x, z, o){ const s = o.sc; sp(S, x, .6 * s, z, 1.0 * s, o.c1, .8); sp(S, x + .7 * s, .5 * s, z + .3 * s, .7 * s, o.c2, .8); },
        lamp(x, z, o){ const s = o.sc; cy(S, x, 0, z, .06, .09, 3.0 * s, o.c2 || "#1a1a20", 6); b(S, x, 3.0 * s, z, .5, .1, .5, o.c2 || "#1a1a20"); lamp(x, 3.3 * s, z, o.c1, .24); },
        lant(x, z, o){ const s = o.sc; cy(S, x, 0, z, .05, .07, 3.6 * s, "#4a3a2a", 6); b(S, x + .45, 3.5 * s, z, .9, .05, .05, "#4a3a2a"); sp(S, x + .8, 3.1 * s, z, .36, o.c1, 1.2); lamp(x + .8, 3.1 * s, z, o.c2 || "#ffd890", .26); },
        pillar(x, z, o){ const s = o.sc; b(S, x, 0, z, 1.1 * s, .4, 1.1 * s, o.c2 || "#6e6b66"); cy(S, x, .4, z, .4 * s, .45 * s, 3.4 * s, o.c1, 10); b(S, x, 3.8 * s, z, 1.2 * s, .35, 1.2 * s, o.c2 || "#6e6b66"); },
        ruin(x, z, o){ const s = o.sc; b(S, x, 0, z, 1.1 * s, .4, 1.1 * s, o.c2 || "#6e6b66"); cy(S, x, .4, z, .4 * s, .45 * s, (1.2 + o.r * 1.8) * s, o.c1, 8); b(S, x + 1.2, 0, z + .5, .8 * s, .5, .7 * s, o.c1, o.r * 3); },
        crystal(x, z, o){ const s = o.sc; for(let i = 0; i < 3; i++){ const hh = (1.4 + i * .8 + o.r) * s; cy(S, x + (i - 1) * .55 * s, 0, z + (i % 2) * .3, 0, .38 * s, hh, i % 2 ? o.c1 : o.c2, 5); sp(GL, x + (i - 1) * .55 * s, hh * .5, z + (i % 2) * .3, .4 * s, o.c1, 1.4); } lamps.push([x, 1.2 * s, z, o.c1]); },
        rock(x, z, o){ const s = o.sc; sp(S, x, .5 * s, z, 1.2 * s, o.c1, .7); sp(S, x + .8 * s, .3 * s, z - .4 * s, .7 * s, o.c2 || o.c1, .7); },
        crate(x, z, o){ const s = o.sc; b(S, x, 0, z, 1.0 * s, .9 * s, 1.0 * s, o.c1, o.r * 3); b(S, x, .9 * s, z + .1, .8 * s, .7 * s, .8 * s, o.c2 || o.c1, o.r * 3 + .4); },
        barrel(x, z, o){ const s = o.sc; cy(S, x, 0, z, .45 * s, .5 * s, 1.1 * s, o.c1, 10); cy(S, x, .25 * s, z, .52 * s, .52 * s, .08, o.c2 || "#3a2a1a", 10); cy(S, x, .8 * s, z, .52 * s, .52 * s, .08, o.c2 || "#3a2a1a", 10); },
        sign(x, z, o){ const s = o.sc; cy(S, x, 0, z, .05, .06, 2.6 * s, "#3a2a1a", 5); b(S, x, 1.7 * s, z, 1.7 * s, 1.0 * s, .12, o.c1, o.psi); b(S, x, 1.78 * s, z, 1.5 * s, .8 * s, .16, o.c2 || "#fff6d0", o.psi); sp(S, x, 2.0 * s, z, .2 * s, o.c1, 1); b(S, x, 1.78 * s, z, .9 * s, .1 * s, .2, o.c1, o.psi); },
        frame(x, z, o){ const s = o.sc, ww = 1.0 + o.r * .8, hh = 1.2 + o.r * .6; cy(S, x, 0, z, .05, .06, 1.3 * s, "#3a2a1a", 5); b(S, x, 1.3 * s, z, ww * s + .25, hh * s + .25, .14, "#c89a3a", o.psi); b(S, x, 1.38 * s, z, ww * s, hh * s, .18, o.c1, o.psi); b(S, x, 1.5 * s, z, ww * s * .6, hh * s * .35, .22, o.c2, o.psi); sp(S, x, 1.38 * s + hh * s * .28, z, .16 * s, "#fff1f6", 1); },
        statue(x, z, o){ const s = o.sc; b(S, x, 0, z, 1.2 * s, .8 * s, 1.2 * s, "#4a4440"); cy(S, x, .8 * s, z, .3 * s, .45 * s, 1.6 * s, o.c1, 10); sp(S, x, 2.65 * s, z, .3 * s, o.c2 || o.c1, 1); b(S, x + .45 * s, 1.9 * s, z, .14, .8 * s, .14, o.c1); },
        dome(x, z, o){ const s = o.sc; cy(S, x, 0, z, 2.2 * s, 2.3 * s, 1.6 * s, o.c2 || "#cfd2e0", 12); sp(S, x, 1.6 * s, z, 2.2 * s, o.c1, .8); sp(GL, x, 1.3 * s, z + 2.0 * s, .5 * s, "#ffe8a0", 1); lamps.push([x, 1.3 * s, z, "#ffe8a0"]); },
        tower(x, z, o){ const s = o.sc; cy(S, x, 0, z, 1.0 * s, 1.2 * s, 5.2 * s, o.c1, 10); cy(S, x, 5.2 * s, z, 0, 1.6 * s, 2.2 * s, o.c2, 10); for(let i = 0; i < 3; i++) sp(GL, x, 1.6 * s + i * 1.2 * s, z + 1.05 * s, .22, "#ffe8a0", 1); },
        lolly(x, z, o){ const s = o.sc; cy(S, x, 0, z, .06, .06, 2.6 * s, "#f6f0e8", 5); cy(S, x, 2.6 * s, z, 1.0 * s, 1.0 * s, .2 * s, o.c1, 14); cy(S, x, 2.64 * s, z, .6 * s, .6 * s, .22 * s, o.c2, 14); cy(S, x, 2.68 * s, z, .2 * s, .2 * s, .24 * s, o.c1, 8); },
        cane(x, z, o){ const s = o.sc; for(let i = 0; i < 5; i++) cy(S, x, i * .5 * s, z, .1 * s, .1 * s, .5 * s, i % 2 ? "#ffffff" : o.c1, 6); b(S, x + .3 * s, 2.55 * s, z, .7 * s, .2 * s, .2 * s, o.c1); sp(S, x + .65 * s, 2.35 * s, z, .15 * s, "#ffffff", 1); },
        cake(x, z, o){ const s = o.sc; cy(S, x, 0, z, 1.6 * s, 1.7 * s, 1.0 * s, o.c1, 14); cy(S, x, 1.0 * s, z, 1.1 * s, 1.2 * s, .9 * s, o.c2, 14); cy(S, x, 1.9 * s, z, .6 * s, .7 * s, .7 * s, o.c1, 12); sp(S, x, 2.7 * s, z, .22 * s, "#e83a4a", 1); },
        cup(x, z, o){ const s = o.sc; cy(S, x, 0, z, .8 * s, .55 * s, .9 * s, o.c2, 12); sp(S, x, 1.0 * s, z, .95 * s, o.c1, .85); sp(S, x, 1.7 * s, z, .55 * s, o.c1, .9); sp(S, x, 2.15 * s, z, .2 * s, "#e83a4a", 1); },
        cheese(x, z, o){ const s = o.sc; b(S, x, 0, z, 1.8 * s, 1.1 * s, 1.5 * s, o.c1, o.r * 2); for(let i = 0; i < 3; i++) b(S, x - .5 * s + i * .5 * s, .3 + (i % 2) * .4, z - .76 * s, .3 * s, .3 * s, .06, o.c2, 0); },
        wheelc(x, z, o){ const s = o.sc; cy(S, x, 0, z, 1.2 * s, 1.2 * s, .9 * s, o.c1, 14); cy(S, x, .9 * s, z, .9 * s, .9 * s, .06, o.c2, 12); for(let i = 0; i < 3; i++) sp(S, x + Math.cos(i * 2.1) * .5 * s, .96 * s, z + Math.sin(i * 2.1) * .5 * s, .14 * s, o.c1, .6); },
        ghostl(x, z, o){ const s = o.sc; cy(S, x, 0, z, .05, .07, 2.4 * s, "#2a2430", 5); sp(S, x, 2.9 * s, z, .55 * s, "#f4f2ff", 1.2); cy(S, x, 2.2 * s, z, .55 * s, .62 * s, .6 * s, "#f4f2ff", 8); sp(S, x - .18 * s, 3.0 * s, z - .46 * s, .08 * s, "#2a2430", 1.3); sp(S, x + .18 * s, 3.0 * s, z - .46 * s, .08 * s, "#2a2430", 1.3); lamp(x, 2.9 * s, z, o.c1 || "#b8f0e0", .5 * s); },
        cutestone(x, z, o){ const s = o.sc; b(S, x, 0, z, 1.0 * s, 1.1 * s, .3 * s, o.c1, o.psi); sp(S, x, 1.1 * s, z, .5 * s, o.c1, .8); lamp(x + .5, .3, z + .3, o.c2 || "#ffb860", .16); },
        tele(x, z, o){ const s = o.sc; for(let i = 0; i < 3; i++) b(S, x + Math.cos(i * 2.1) * .35 * s, 0, z + Math.sin(i * 2.1) * .35 * s, .08, 1.4 * s, .08, "#3a3a46", i); cy(S, x, 1.4 * s, z, .22 * s, .3 * s, 1.5 * s, o.c1, 8); sp(S, x, 2.95 * s, z, .22 * s, o.c2 || "#9ad8ff", 1); },
        planet(x, z, o){ const s = o.sc; cy(S, x, 0, z, .1, .1, 3.2 * s, "#3a3a46", 5); sp(S, x, 4.2 * s, z, 1.0 * s, o.c1, 1); cy(S, x, 4.15 * s, z, 1.8 * s, 1.8 * s, .06, o.c2, 16); },
        mast(x, z, o){ const s = o.sc; cy(S, x, 0, z, .05, .1, 6.0 * s, "#cfd2e0", 6); b(S, x, 3.0 * s, z, 1.2 * s, .08, .08, "#cfd2e0"); sp(S, x, 6.1 * s, z, .2, o.c1, 1); lamp(x, 6.1 * s, z, o.c1, .3); },
        mrock(x, z, o){ const s = o.sc; sp(S, x, .35 * s, z, 1.4 * s, o.c1, .35); sp(S, x + 1.0 * s, .25 * s, z + .5 * s, .8 * s, o.c2 || o.c1, .4); },
        fount(x, z, o){ const s = o.sc; cy(S, x, 0, z, 1.6 * s, 1.7 * s, .6 * s, o.c2 || "#cfd2e0", 14); cy(S, x, .55 * s, z, 1.4 * s, 1.4 * s, .06, o.c1, 14); cy(S, x, .6 * s, z, .2 * s, .3 * s, 1.6 * s, o.c2 || "#cfd2e0", 8); sp(GL, x, 2.4 * s, z, .5 * s, o.c1, 1.2); lamps.push([x, 2.2 * s, z, o.c1]); },
        hut(x, z, o){ const s = o.sc; b(S, x, 0, z, 2.6 * s, 1.8 * s, 2.6 * s, o.c2 || "#d8b888", o.psi); cy(S, x, 1.8 * s, z, 0, 2.2 * s, 1.5 * s, o.c1, 8); b(S, x, 0, z + 1.31 * s, .7, 1.2, .06, "#4a3626", o.psi); },
        acacia(x, z, o){ const s = o.sc; cy(S, x, 0, z, .14 * s, .3 * s, 3.2 * s, "#6a4a2a", 6); sp(S, x, 3.4 * s, z, 2.4 * s, o.c1, .28); sp(S, x + .8 * s, 3.2 * s, z, 1.6 * s, o.c2 || o.c1, .25); },
        hay(x, z, o){ const s = o.sc; cy(S, x, 0, z, .8 * s, .8 * s, 1.1 * s, o.c1, 12); cy(S, x, 1.1 * s, z, .55 * s, .55 * s, .3 * s, o.c2 || o.c1, 10); },
        banner(x, z, o){ const s = o.sc; cy(S, x, 0, z, .05, .07, 4.4 * s, "#3a2a1a", 5); b(S, x + .6, 3.6 * s, z, 1.2, 1.5 * s, .06, o.c1, o.psi); b(S, x + .6, 3.7 * s, z, .7, .6 * s, .12, o.c2 || "#fff6d0", o.psi); },   // 2026-12-20：2まいの おなじ めんが かさなって ちかちかしない よう、うえの 板を すこし あつく
        starp(x, z, o){ const s = o.sc; cy(S, x, 0, z, .05, .07, 3.4 * s, "#3a3a46", 5); for(let i = 0; i < 4; i++) b(GL, x, 3.4 * s, z, .9 * s, .14 * s, .14 * s, o.c1, i * .785); lamps.push([x, 3.4 * s, z, o.c1]); },
        cloud(x, z, o){ const s = o.sc; for(let i = 0; i < 3; i++) sp(S, x + (i - 1) * 1.2 * s, 7 + (i % 2) * .5, z, (1.3 - Math.abs(i - 1) * .3) * s, o.c1 || "#ffffff", .7); },
        bal(x, z, o){ const s = o.sc; cy(S, x, 0, z, .03, .03, 4.5 * s, "#e8e0d0", 4); for(let i = 0; i < 3; i++) sp(S, x + Math.cos(i * 2.1) * .5, 4.6 * s + (i % 2) * .4, z + Math.sin(i * 2.1) * .5, .5 * s, [o.c1, o.c2, "#ffd24a"][i], 1.15); },
        gear(x, z, o){ const s = o.sc; cy(S, x, .5 * s, z, 1.2 * s, 1.2 * s, .3 * s, o.c1, 12); for(let i = 0; i < 8; i++) b(S, x + Math.cos(i * .785) * 1.3 * s, .5 * s, z + Math.sin(i * .785) * 1.3 * s, .35 * s, .3 * s, .35 * s, o.c1, i * .785); cy(S, x, .5 * s, z, .3 * s, .3 * s, .36 * s, o.c2 || "#222", 8); },
        tent(x, z, o){ const s = o.sc; cy(S, x, 0, z, 0, 2.1 * s, 2.6 * s, o.c1, 8); cy(S, x, 0, z, .0, 1.5 * s, 2.7 * s, o.c2 || "#fff", 4); b(S, x, 0, z + 1.2 * s, .8 * s, 1.3 * s, .05, "#2a2a30", o.psi); },
        boat(x, z, o){ const s = o.sc; b(S, x, .1, z, 1.2 * s, .6 * s, 3.2 * s, o.c1, o.psi); b(S, x, .5, z, 1.0 * s, .26 * s, 3.0 * s, o.c2 || "#fff6d0", o.psi); cy(S, x, .6, z, .05, .05, 2.8 * s, "#3a2a1a", 5); b(S, x + .5 * s, 1.8 * s, z, .9 * s, 1.4 * s, .05, o.c2 || "#fff6d0", o.psi + 1.57); },
        reed(x, z, o){ const s = o.sc; for(let i = 0; i < 4; i++){ cy(S, x + i * .25 - .4, 0, z + (i % 2) * .2, .03, .03, (1.4 + i * .2) * s, "#5a8a3a", 4); cy(S, x + i * .25 - .4, (1.4 + i * .2) * s, z + (i % 2) * .2, .07, .07, .4 * s, "#7a4a2a", 5); } },
        pond(x, z, o){ const s = o.sc; cy(S, x, -.02, z, 3.2 * s, 3.2 * s, .05, o.c1, 16); cy(S, x + .8 * s, .02, z, .5 * s, .5 * s, .04, o.c2 || "#4a9a4a", 8); cy(S, x - 1.0 * s, .02, z + .6 * s, .4 * s, .4 * s, .04, o.c2 || "#4a9a4a", 8); },
        wlamp(x, z, o){ const s = o.sc; cy(S, x, 0, z, .05, .07, 1.0 * s, "#3a3a46", 5); sp(S, x, 1.2 * s, z, .3 * s, o.c1, 1); lamp(x, 1.2 * s, z, o.c1, .38); },
        egg(x, z, o){ const s = o.sc; sp(S, x, .9 * s, z, .8 * s, o.c1, 1.3); for(let i = 0; i < 3; i++) sp(S, x + Math.cos(i * 2.1) * .55 * s, .9 * s + Math.sin(i * 1.7) * .4, z - .62 * s, .12 * s, o.c2, 1); cy(S, x, 0, z, .5 * s, .6 * s, .25 * s, "#7a5a3a", 8); },
        gate(x, z, o){ const s = o.sc; for(const sx of [-1, 1]) cy(S, x + sx * 2.2 * s, 0, z, .3, .4, 4.2 * s, o.c1, 8); b(S, x, 4.2 * s, z, 5.4 * s, .5, .6, o.c2 || o.c1, o.psi); lamp(x, 3.7 * s, z, "#ffe8a0", .26); },
        shelf(x, z, o){ const s = o.sc; b(S, x, 0, z, 1.0 * s, 2.4 * s, 2.4 * s, "#3a2a22", o.psi); for(let r = 0; r < 3; r++) for(let q = 0; q < 3; q++) b(S, x - .1, .3 + r * .7, z - .8 + q * .8, .3, .5, .24, hsl(r * 70 + q * 53, 45, 42), o.psi); },
        pump(x, z, o){ const s = o.sc; sp(S, x, .6 * s, z, .7 * s, o.c1, .85); cy(S, x, 1.15 * s, z, .06, .08, .3 * s, "#4a6a2a", 5); sp(GL, x, .6 * s, z - .55 * s, .22 * s, "#ffd24a", 1); lamps.push([x, .6 * s, z - .5 * s, "#ffd24a"]); },
        arch2(x, z, o){ const s = o.sc, p = o.psi, cs = Math.cos(p), sn = Math.sin(p); for(const sd of [-1, 1]){ cy(S, x + cs * sd * 3.0, 0, z - sn * sd * 3.0, .38, .46, 5.2 * s, o.c1, 8); sp(GL, x + cs * sd * 3.0, 5.4 * s, z - sn * sd * 3.0, .4, o.c2 || "#ffe8a0", 1); } b(S, x, 5.2 * s, z, 7.0, .8, .8, o.c1, p); lamp(x, 4.8 * s, z, o.c2 || "#ffe8a0", .3); },
    };
    return {KIT, lamps, b, cy, sp, lamp, S, GL};
}
export { TAU };
