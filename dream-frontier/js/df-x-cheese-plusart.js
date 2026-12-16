// ===== チーズいせき 12エリア化（2026-12-16）：あたらしい 4つの へやの 見た目（モデル・ステージ）=====
//  7 みっつの とびらの ひろま ／ 8 ぐるぐる まわしぐるま（トンネル）／ 9 きせつの おまつり ／ 10 ふわふわ ふうせんの そら
//  ぜんぶ はこ・えんちゅう・きゅうの くみあわせ。 いきものは どうぶつ（ねこ・ねずみ）だけ。 キャラ・かざりは すべて オリジナル。
import {TAU} from "./df-xlib.js";

export const PLUS_SCN = [
    {n: "みっつの とびらの ひろま", d: 36, holds: [[.42, .62]], pts: [[38, 0, 0], [22, 0, 0], [6, 0, 0], [-10, 0, 0], [-26, 0, 0], [-42, 0, 0]]},
    {n: "ぐるぐる まわしぐるま", d: 38, holds: [], boost: [[.8, .95, 2.3]], pts: [[38, 0, 0], [14, 0, 0], [-14, 0, 0], [-42, 0, 0]]},
    {n: "きせつの おまつり", d: 34, holds: [[.32, .58]], pts: [[38, 0, 0], [22, 2, 0], [6, 0, 0], [-10, -2, 0], [-26, 0, 0], [-42, 0, 0]]},
    // ふうせんで ふわふわ のぼって、ゆっくり おりてくる（レールは ない）
    {n: "ふわふわ ふうせんの そら", d: 34, holds: [], pts: [[38, 0, .6], [26, 3, 4], [14, 6, 10], [2, 4, 17], [-8, 0, 22], [-18, -4, 19], [-28, -2, 11], [-36, 0, 4], [-42, 0, .6]]}
];
export const PLUS_PAL = [["#e8d6f4", "#6a3a7a"], ["#2a3a6a", "#1a2250"], ["#ffd9a0", "#c8502a"], ["#1a2260", "#0e1440"]];
export const RING = {n: 12, r: 7, cy: 3.2, steps: 12, gap: 4};    // トンネルの わっか：12まいの いた × 12 コマ（30どを 12コマで）
export const DOOR_W = 6, DOOR_H = 9.2;

export function plusModels(K){
    const {box, cyl, sph} = K.h, M = (n) => K.h.model(n).prims;
    // ---- 場面7：とびら（ちょうつがいが げんてん：はんたいがわに 6m のびる）----
    const leaf = (n, col, sym) => { const P = M("ch_dleaf" + n); box(P, DOOR_W / 2, 0, 0, DOOR_W, DOOR_H, .45, col); box(P, DOOR_W / 2, .5, .26, DOOR_W - 1, DOOR_H - 1.2, .08, "#fff6d8");
        box(P, 5.3, 4.3, .34, .3, .3, .3, "#ffd23a"); sph(P, 5.3, 4.45, .4, .24, "#ffd23a", 1, 6);
        if(sym === 0){ box(P, DOOR_W / 2 - .35, 3.0, .32, .7, 3.6, .2, "#ffd23a"); box(P, DOOR_W / 2 - 1.8, 4.5, .32, 3.6, .7, .2, "#ffd23a"); for(const [dx, dy] of [[-1.4, 2.7], [1.4, 2.7], [-1.4, 6.5], [1.4, 6.5]]) sph(P, DOOR_W / 2 + dx, dy, .38, .42, "#ffd23a", 1, 6); }
        else if(sym === 1){ sph(P, DOOR_W / 2, 4.8, .36, 1.7, "#ffd23a", 1, 10); sph(P, DOOR_W / 2, 4.8, .5, 1.1, "#fff0a0", 1, 10); }
        else { sph(P, DOOR_W / 2, 4.8, .36, 1.7, "#fffbe8", 1, 10); sph(P, DOOR_W / 2 + .75, 4.95, .5, 1.45, col, 1, 10); } };
    leaf(0, "#ff7a9a", 0); leaf(1, "#ffb83a", 1); leaf(2, "#5ab8ff", 2);
    { const P = M("ch_dframe"); for(const sx of [-1, 1]) box(P, sx * (DOOR_W / 2 + .5), 0, 0, 1.0, DOOR_H + 1.4, 1.1, "#c9a23a"); box(P, 0, DOOR_H, 0, DOOR_W + 2.4, 1.4, 1.1, "#c9a23a"); box(P, 0, DOOR_H + 1.3, 0, DOOR_W + 3, .5, 1.3, "#ffe27a"); box(P, 0, -.05, 0, DOOR_W + 1.6, .1, 1.2, "#6a4a2a"); sph(P, 0, DOOR_H + 2.2, 0, .6, "#fff0b0", 1, 6); }
    { const P = M("ch_dwallp"); box(P, 0, 0, 0, 9, 11.4, .9, "#8a5aa0"); box(P, 0, 0, .46, 8.4, .8, .1, "#ffd23a"); box(P, 0, 10.6, .46, 8.4, .6, .1, "#ffd23a"); for(let i = 0; i < 3; i++) box(P, -3 + i * 3, 2.2, .5, 2.2, 6, .08, "#a876c0"); }
    { const P = M("ch_fall"); box(P, 0, 0, 0, DOOR_W - .8, DOOR_H - .6, .5, "#ffd23a"); for(let i = 0; i < 5; i++) box(P, -2 + i, 0, .3, .32, DOOR_H - 1.4, .06, "#fff0a0"); box(P, 0, 0, .2, DOOR_W + .4, .6, 1.6, "#ffe27a"); }
    { const P = M("ch_table"); cyl(P, 0, 0, 0, 2.4, 2.4, .25, "#a8742a", 12); cyl(P, 0, .25, 0, .35, .5, 1.1, "#8a5a1a", 8); cyl(P, 0, 1.35, 0, 2.6, 2.6, .3, "#ff8ac0", 14); cyl(P, 0, 1.65, 0, 1.0, 1.0, .9, "#fff6d8", 10); cyl(P, 0, 2.55, 0, .16, .16, .7, "#ff5a5a", 5); sph(P, 0, 3.3, 0, .24, "#ffd23a", 1.5, 6); }
    // ---- 場面8：まわしぐるまの わっか（30どを 12コマ。 いたの いろは チーズ）----
    for(let f = 0; f < RING.steps; f++){ const P = M("ch_ring_" + f), off = f * (TAU / RING.n / RING.steps);
        for(let i = 0; i < RING.n; i++){ const a = i / RING.n * TAU + off, r0 = RING.r - .1, x = Math.cos(a) * r0, y = RING.cy + Math.sin(a) * r0, rz = a - Math.PI / 2;
            box(P, x, y, 0, 3.3, .5, 3.6, i % 2 ? "#ff9a3a" : "#ffd23a", 0, 0, rz);
            if(i % 3 === 0){ const r1 = RING.r - .55; box(P, Math.cos(a) * r1, RING.cy + Math.sin(a) * r1, 0, 1.1, .12, 3.4, "#fff6c0", 0, 0, rz); }
            if(i % 4 === 1){ const r1 = RING.r + .02; sph(P, Math.cos(a) * r1, RING.cy + Math.sin(a) * r1 - .3, 0, .55, "#9a5a10", 1, 5); } } }
    { const P = M("ch_btn"); cyl(P, 0, 0, 0, .35, .45, 2.2, "#6a6a7a", 8); cyl(P, 0, 2.2, 0, 1.1, 1.3, .35, "#2a2a3a", 12); cyl(P, 0, 2.55, 0, .9, 1.0, .35, "#ff3a3a", 12); }
    { const P = M("ch_mat"); box(P, 0, 0, 0, 4.4, .12, 5.6, "#3a3a4a"); for(let i = 0; i < 6; i++) box(P, 0, .13, -2.4 + i * .96, 4.0, .04, .36, "#ffd23a"); }
    // ---- 場面9：おまつり（おみこし・たいこ・ちょうちん）----
    { const P = M("ch_floatA"); cyl(P, 0, 0, 0, 3.2, 3.4, 1.7, "#ffd23a", 14); for(let i = 0; i < 5; i++){ const a = i / 5 * TAU; sph(P, Math.cos(a) * 2.3, .9, Math.sin(a) * 2.3, .5, "#c8902a", 1, 5); } cyl(P, 0, 1.7, 0, 2.7, 2.9, .5, "#ff5a5a", 14); cyl(P, 0, 2.2, 0, .12, .12, 3.6, "#8a5a1a", 5); box(P, .8, 5.0, 0, 1.6, 1.0, .08, "#ff8ac0"); for(const sx of [-1, 1]){ box(P, sx * 3.0, .2, 0, .3, .3, 7.4, "#8a5a1a"); } }
    { const P = M("ch_floatB"); box(P, 0, 0, 0, 5.6, .9, 5.6, "#8a5a1a"); cyl(P, 0, .9, 0, 1.9, 2.0, 2.4, "#d83a3a", 14); cyl(P, 0, .9, 0, 2.05, 2.05, .25, "#ffd23a", 14); cyl(P, 0, 3.05, 0, 2.05, 2.05, .25, "#ffd23a", 14); cyl(P, 0, 3.3, 0, 1.8, 1.8, .06, "#fff0d0", 14); for(const sx of [-1, 1]) box(P, sx * 2.0, 0, 0, .3, .3, 6.4, "#6a4a1a"); }
    { const P = M("ch_floatC"); box(P, 0, 0, 0, 5.4, .8, 5.6, "#c8502a"); cyl(P, 0, .8, 0, 2.9, 2.9, 2.6, "#ffe27a", 3); for(let i = 0; i < 4; i++) sph(P, -1.2 + i * .7, 1.9 + (i % 2) * .5, 1.2, .38, "#d8a020", 1, 5); box(P, 0, 3.4, 0, .15, 2.6, .15, "#8a5a1a"); box(P, .6, 5.0, 0, 1.2, .8, .08, "#5ac8ff"); for(const sx of [-1, 1]) box(P, sx * 2.1, 0, 0, .3, .3, 6.6, "#6a4a1a"); }
    { const P = M("ch_lan"); sph(P, 0, 0, 0, .55, "#ff5a4a", 1.25, 8); box(P, 0, .66, 0, .5, .12, .5, "#2a1a10"); box(P, 0, -.76, 0, .5, .12, .5, "#2a1a10"); sph(P, 0, 0, 0, .78, "#ffd890", 1.2, 6); }
    // ---- 場面10：ふうせんの そら ----
    { const P = M("ch_umb"); cyl(P, 0, 1.6, 0, 0, 2.3, 1.0, "#ff5a8a", 12); cyl(P, 0, 2.55, 0, .12, .12, .3, "#ffd23a", 5); box(P, 0, 0, 0, .1, 1.7, .1, "#6a4a1a"); }
    { const P = M("ch_pin"); box(P, 0, 0, 0, .1, .1, 1.4, "#cfd6e0"); sph(P, 0, .05, -.7, .1, "#ffd23a", 1, 4); }
    { const P = M("ch_cloud"); sph(P, 0, 0, 0, 3, "#ffffff", .5, 8); sph(P, 2.4, .2, .4, 2.3, "#f4f8ff", .55, 8); sph(P, -2.4, .1, -.3, 2.4, "#f4f8ff", .5, 8); sph(P, .4, .8, 0, 2.2, "#ffffff", .6, 8); }
    { const P = M("ch_pyr"); cyl(P, 0, 0, 0, 0, 5.4, 4.6, "#c8a050", 4); cyl(P, 0, 4.4, 0, 0, 1.2, .6, "#ffd23a", 4); box(P, 0, 0, 3.4, 1.4, 1.8, .3, "#3a2a1a"); }
}

// ---- ステージ（へやの なかの かざり）：h = {s, cy, sp, S, G, GL}。 ローカル座標（へやの まんなかが 0）----
export function plusStage(k, h){
    const {s, cy, sp, S, G, GL} = h;
    if(k === 7){   // みっつの とびらの ひろま：むらさきの おおきな ひろま（とびらの かべは ライドの とき みちに あわせて たてる）
        for(let i = -2; i <= 2; i++) for(const sz of [-1, 1]){ const x = i * 18; cy(S, x, 0, sz * 25, 1.3, 1.6, 10, "#d8c0f0", 10); cy(S, x, 10, sz * 25, 1.9, 1.5, .8, "#c9a23a", 10); sp(GL, x, 11.2, sz * 25, .7, "#fff0b0", 1, 6); }
        for(let x = 38; x >= -42; x -= 10){ s(GL, x, 10.55, 0, 1.2, .1, 30, "#ffe9a0"); }
        for(const [x, z] of [[22, 0], [-18, 0]]){ cy(GL, x, 8.6, z, 3.6, 3.6, .15, "#ffe9a0", 14); for(let a = 0; a < 10; a++) sp(GL, x + Math.cos(a / 10 * TAU) * 3.4, 8.2, z + Math.sin(a / 10 * TAU) * 3.4, .35, "#fff6c8", 1, 5); }
        for(let x = 38; x >= -42; x -= 4) for(const sz of [-1, 0, 1]) s(GL, x, .04, sz * 3.4, 2.6, .05, 2.4, ((x / 4 | 0) + sz) % 2 ? "#e8d0ff" : "#ffe6f4");
        for(const sz of [-1, 1]) for(let i = 0; i < 6; i++) s(S, 36 - i * 15, 0, sz * 14, 3.2, 1.4 + (i % 3) * .5, 3.2, "#9a6ab8");
    } else if(k === 8){   // ぐるぐる まわしぐるま：ゆかの しま もよう・いりぐち・でぐちの アーチ
        for(const sz of [-1, 1]) for(let x = 38; x >= -42; x -= 3) s(GL, x, .05, sz * 2.6, 1.6, .05, .35, (x / 3 | 0) % 2 ? "#ffe27a" : "#5ac8ff");
        for(const sx of [37, -40]){ for(const sz of [-1, 1]) s(S, sx, 0, sz * 8.4, 1.6, 9.5, 1.6, "#6a7ab0"); s(S, sx, 9.2, 0, 1.6, 1.4, 19, "#6a7ab0"); sp(GL, sx, 10.4, 0, 1.4, sx > 0 ? "#9affc0" : "#ffe27a", .6, 8); }
        s(S, -39.4, 0, 0, .6, 6, 8, "#ffd23a"); for(let i = 0; i < 5; i++) s(GL, -39.0, 1 + i * 1.1, 0, .12, .5, 6.4 - i * .5, "#fff6c0");   // でぐちの すべりだい
        for(let i = 0; i < 16; i++){ const a = i / 16 * TAU; sp(GL, -47 + Math.cos(a) * 0, 18 + Math.sin(a * 3) * 2, Math.cos(a) * 30, .5, ["#ff5a8a", "#5ac8ff", "#ffe94a", "#7ae05a"][i % 4], 1, 5); }
    } else if(k === 9){   // きせつの おまつり：ちょうちんの ならぶ とおり・やたい・やぐら
        for(let i = 0, x = 36; x >= -40; x -= 8, i++){ for(const sz of [-1, 1]){ cy(S, x, 0, sz * 10, .22, .3, 6.4, "#6a3a1a", 6); sp(GL, x, 6.7, sz * 10, .5, i % 2 ? "#ff7a4a" : "#ffe27a", 1.2, 7); s(S, x, 5.9, sz * 5, .08, .08, 10, "#3a2a1a"); } }
        for(let i = 0, x = 34; x >= -40; x -= 8, i++) for(let q = 0; q < 3; q++) sp(GL, x - 1.6 * q + 2, 5.4 - Math.abs(q - 1) * .1, -3.2 + q * 3.2, .42, ["#ff7a4a", "#ffe27a", "#ff9ac0"][(i + q) % 3], 1.2, 6);
        for(let i = 0, x = 30; x >= -34; x -= 16, i++){ for(const sz of [-1, 1]){ const z = sz * 20; s(S, x, 0, z, 6, 3.2, 3.4, "#8a4a2a"); s(S, x, 3.2, z, 7.0, .5, 4.4, i % 2 ? "#ff5a5a" : "#fff0d0"); s(S, x, 3.7, z, 6.4, .5, 3.8, i % 2 ? "#fff0d0" : "#ff5a5a"); sp(GL, x, 2.6, z - sz * 1.9, .45, "#ffe9a0", 1, 6); for(let q = 0; q < 3; q++) sp(S, x - 1.6 + q * 1.6, 3.4, z - sz * 1.0, .45, ["#ff9a3a", "#ffd23a", "#c8502a"][q], 1, 6); } }
        s(S, -28, 0, -26, 7, 4.2, 7, "#8a4a2a"); s(S, -28, 4.2, -26, 8.4, .6, 8.4, "#c9a23a"); cy(S, -28, 4.8, -26, 0, 5.6, 3.4, "#c83a2a", 8); cy(S, -28, 4.8, -26, 1.7, 1.9, 1.5, "#d83a3a", 12);
        for(let q = 0; q < 12; q++){ const a = q / 12 * TAU; sp(GL, -28 + Math.cos(a) * 4.4, 4.0, -26 + Math.sin(a) * 4.4, .3, "#ffe27a", 1, 5); }
    } else if(k === 10){   // ふわふわ そら：ほし・おつきさま・くも・ちかくの ちいさな チーズいせき
        for(let i = 0; i < 110; i++){ const a = i * 2.399, r = 8 + (i * 53) % 40; sp(GL, Math.cos(a) * r * 1.1, 14 + (i * 31) % 34, Math.sin(a) * r * .7, .22 + (i % 4) * .08, i % 5 ? "#fff6d8" : "#bfe8ff", 1, 4); }
        sp(S, -46, 30, 0, 10, "#ffe27a", 1, 16); sp(GL, -45, 30, 0, 14, "#fff4b0", .9, 16); for(let i = 0; i < 7; i++) sp(S, -37.2 + (i % 2) * .6, 25 + (i * 7) % 7 * 1.2, -6 + i * 2, 1.4 + (i % 3) * .3, "#e0a830", .5, 6);
        for(let i = 0; i < 12; i++){ const a = i * 2.1; if(Math.abs(Math.cos(a) * 36) > 42) continue; sp(S, Math.cos(a) * 36 - 6, 4 + (i % 4) * 2.5, (i % 2 ? 1 : -1) * (14 + (i * 7) % 10), 4 + (i % 3), "#f4f8ff", .38, 8); }
        for(let i = 0; i < 9; i++){ const x = -40 + i * 10, z = (i % 2 ? 1 : -1) * (14 + (i * 5) % 9); cy(S, x, 0, z, 0, 3.6 + (i % 3), 3.2 + (i % 3) * .5, "#c8a050", 4); }
        for(const sz of [-1, 1]) for(let i = 0; i < 6; i++) sp(S, 30 - i * 14, .3, sz * 8, 2.4, "#ffcf3a", .18, 8);
        for(let i = 0; i < 14; i++) sp(S, -44 + i * 6.4, .1, 0, 1.6, i % 2 ? "#ffe27a" : "#ffcf3a", .05, 8);
    }
}
