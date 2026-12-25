// ===== 待ち列の さいごの プレーショー（2026-12-20）=====
//  ホールの おくの ステージで ガイドが しゃべる 30〜60びょうの おしばい。 待ち時間に ふくまれる（かんせいした しゅんかんに おわる）。
//  ステージの ざひょうは ホールの ローカル（みる ひとは (0, 16.2) から +z を みる）。 ステージは z=19〜22.6、 うしろの かべは z=23.2。
//  せりふの ファイルは voice/qs_<id>_<n>.mp3（tools/qshow_lines.py と build-qshow.py）。 せりふの 時間は df-qth-lines.js。
import {QS_LINES} from "./df-qth-lines.js";
import {makeKit, hash, hsl} from "./df-qth-kit.js";
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const Z0 = 20.8;
// いま しゃべって いる 人（ガイドの からだを ゆらす）
const speaker = (id, tt) => { for(const l of QS_LINES[id].lines) if(tt >= l[0] && tt < l[0] + l[4]) return l[2]; return null; };
const LT = (id, n) => QS_LINES[id].lines[n - 1][0];   // n ばんめの せりふの はじまり
const gl = (D, x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a});
const star = (D, x, y, z, w, c, a) => D.push({s: "star", x, y, z, w, h: w, c, a});
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
// ガイド（おきゃくさんと おなじ からだに ふくを かえた もの）を ステージに たたせる
let CAMX = null, CAMZ = 16.2;   // いま えんしゅつ している ホールの カメラの x（ステージ用：ガイドを カメラの ほうへ むけて、よこむきの 絵に ならない ように する）
const person = (D, T, n, x, z, speaking, sc, y0) => D.push({m: "guest" + (n % 6), p: "guest" + (n % 6), x, y: (y0 || 0) + (speaking ? Math.abs(Math.sin(T * 9)) * .09 : Math.sin(T * 1.6 + n) * .01), z, yaw: (CAMX === null ? Math.PI : Math.atan2(CAMX - x, CAMZ - z)) + (speaking ? Math.sin(T * 3) * .15 : 0), sx: sc || 1.25, sy: sc || 1.25, sz: sc || 1.25});
function stage(K, QX, L, c){   // ステージの だい・かべ・カーテン
    const kit = makeKit(K, QX, L), {b, cy, sp, S, GL} = kit;
    b(S, 0, 0, Z0, 19, .45, 5.4, c.floor); b(GL, 0, .46, Z0 - 2.72, 19, .06, .12, c.edge);
    b(S, 0, .45, 23.1, 18, 5.6, .2, c.back);
    for(const sx of [-1, 1]){ b(S, sx * 9.6, .45, Z0, .7, 5.8, 5.2, c.curtain); b(S, sx * 8.7, .45, Z0 - 2.4, .5, 5.6, .5, c.curtain2 || c.curtain); }
    b(S, 0, 6.0, Z0, 20, .9, 5.4, c.curtain); b(GL, 0, 6.0, Z0 - 2.6, 18, .1, .1, c.edge);
    return kit;
}
const starfield = (kit, n, seed, ymin, ymax, col) => { for(let i = 0; i < n; i++){ const h1 = hash(i * 3 + seed), h2 = hash(i * 5 + seed + 7); kit.b(kit.GL, (h1 - .5) * 16, ymin + h2 * (ymax - ymin), 23.0, .12 + h1 * .1, .12 + h2 * .1, .05, col || "#ffffff"); } };
export const SHOWS = {};
const mk = (id, o) => { const d0 = o.dyn; if(d0 && id !== "yarisugi") o.dyn = function(D, T, tt, hx, ex, ez){ CAMX = ex === undefined ? hx : ex; CAMZ = ez === undefined ? 16.2 : ez; return d0.call(this, D, T, tt, hx); }; SHOWS[id] = Object.assign({dur: QS_LINES[id].dur, lines: QS_LINES[id].lines}, o); };

// ---------- スターゲイザー・スカイフォール：かんそくじょの 展示ステージ ----------
//  2026-12-23：ここでの 舞台ショーは やめて、塔の ロビーの プレーショー（df-x-tower.js）1本に まとめた（プレーショーが 2本に 分かれていた）。
//  ステージは 空きスペースに しないよう、天球儀を かざった 展示として のこす。あかりは ゆっくり 光る だけ（点滅しない）。
mk("drop", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#2a3466", edge: "#ffd24a", back: "#0c1238", curtain: "#3a2a7a", curtain2: "#5a3aa0"}), {b, cy, sp, S, GL} = kit;
        starfield(kit, 60, 3, 1.2, 5.6, "#fff0b0"); sp(S, -4.6, 4.2, 23.0, 1.1, "#fff6d0", 1); sp(GL, -4.6, 4.2, 22.9, 1.5, "#ffe8a0", 1);
        cy(S, 3.8, .45, Z0 + .6, .28, .34, 8.6, "#cfd6f0", 10); cy(S, 3.8, 9.0, Z0 + .6, .0, .4, .5, "#ffd24a", 8); sp(GL, 3.8, 9.4, Z0 + .6, .35, "#ffe8a0", 1);
        cy(S, 3.8, .45, Z0 + .6, .9, 1.0, .35, "#6a76b0", 12);
        // まんなかの 台座に 天球儀（星図の 玉）、りょうわきの ランプ
        cy(S, 0, .45, Z0 + .5, 1.0, 1.15, 1.0, "#6a76b0", 14); cy(S, 0, 1.45, Z0 + .5, 1.2, 1.2, .18, "#ffd24a", 14);
        cy(S, 0, 1.6, Z0 + .5, .14, .2, .35, "#ffd24a", 8); sp(S, 0, 2.45, Z0 + .5, .62, "#2a4a9a", 1);
        for(let i = 0; i < 14; i++){ const h1 = hash(i * 7 + 1), h2 = hash(i * 11 + 3), th = h1 * TAU, ph = (h2 - .5) * 2.4; sp(GL, Math.cos(th) * Math.cos(ph) * .64, 2.45 + Math.sin(ph) * .64, Z0 + .5 + Math.sin(th) * Math.cos(ph) * .64, .05, "#fff6c0", 1); }
        for(const sx of [-1, 1]){ cy(S, sx * 6.6, .45, Z0 - .2, .12, .16, 3.0, "#cfd6f0", 8); sp(S, sx * 6.6, 3.55, Z0 - .2, .3, "#fff6d0", 1); } },
    dyn(D, T, tt, hx){
        for(const sx of [-1, 1]) gl(D, hx + sx * 6.6, 3.55, Z0 - .2, 2.6, [1, .93, .65], .72);
        for(let i = 0; i < 20; i++){ const a = T * .35 + i * TAU / 20; star(D, hx + Math.cos(a) * 1.05, 2.45 + Math.sin(a) * .32, Z0 + .5 + Math.sin(a) * .8, .16, [1, .93, .6], .75); }   // 天球儀の まわりを 回る 星の 輪
        gl(D, hx, 2.45, Z0 + .5, 2.2, [.6, .75, 1], .28 + .05 * Math.sin(T * 1.2));
        gl(D, hx + 3.8, 9.4, Z0 + .6, 2.4, [1, .95, .6], .55 + .12 * Math.sin(T * 1.5)); gl(D, hx - 4.6, 4.2, 22.8, 3.6, [1, .92, .6], .25 + .08 * Math.sin(T * 1.5));
        for(let i = 0; i < 3; i++){ const p = ((T * .18 + i * .37) % 1); star(D, hx - 8 + p * 16, 6.2 - p * 3.4 + i * .4, 22.9, .8, [1, .95, .7], Math.sin(p * Math.PI) * .9); }   // ながれぼし
    }
});

// ---------- ゴースト・ギャラリー：えの なかの おばけが のぞく ギャラリー ----------
mk("ghost", {   // 2026-12-21：まちれつの あとの プレーショーを なくしたので、 ステージも おばけも ださない（ふつうの まちれつ）
    build(){},
    dyn(){}
});

// ---------- バードスプラッシュ：ふんすいの ステージ ----------
mk("splash", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#3aa0c8", edge: "#ffffff", back: "#8ad8f8", curtain: "#2a8ac8", curtain2: "#4ab0e0"}), {b, cy, sp, S, GL} = kit;
        for(let i = 0; i < 7; i++) b(GL, 0, 1.2 + i * .35, 23.0, 13 - i * .5, .12, .05, hsl(i * 50, 80, 70));
        for(const x of [-4.5, -2.25, 0, 2.25, 4.5]){ cy(S, x, .45, Z0 - 1.0, .55, .7, .4, "#e8f6ff", 10); cy(S, x, .85, Z0 - 1.0, .12, .12, .5, "#cfeaff", 6); } sp(S, -8, 1.0, 23.0, .8, "#ffe27a", .8); },
    dyn(D, T, tt, hx){
        const sp = speaker("splash", tt), big = LT("splash", 6), burst = tt > big - .5 && tt < big + 5 ? 1 : 0;
        for(const [j, x] of [-4.5, -2.25, 0, 2.25, 4.5].entries()) for(let i = 0; i < (burst ? 9 : 5); i++){ const ph = (T * (burst ? .9 : .5) + i / (burst ? 9 : 5) + j * .21) % 1, h = (burst ? 4.2 : 2.6) * (1 - Math.pow(2 * ph - 1, 2)), dx = (j - 2) * .5 * ph;
            gl(D, hx + x + dx, 1.2 + h, Z0 - 1.0, .45, [.7, .9, 1], .75 * Math.sin(ph * Math.PI)); }
        const bx = ((tt * .5) % 6) * 1.6 - 4.8; D.push({m: "sp_log", x: hx + bx, y: .55 + Math.sin(T * 2) * .05, z: Z0 + 1.2, yaw: Math.PI / 2, sx: 1.2, sy: 1.2, sz: 1.2});
        person(D, T, 1, hx - 2.6, Z0 - 2.4, sp === "gf", 1.3); person(D, T, 4, hx + 2.6, Z0 - 2.4, sp === "gm", 1.3);
        if(burst) for(let i = 0; i < 10; i++) star(D, hx + Math.sin(i * 2.1 + T) * 7, 2.5 + (i % 4) * .9 + Math.sin(T * 3 + i) * .3, Z0 + 1.0, .6, [1, .95, .6], .8);
    }
});

// ---------- ふしぎサファリ：どうぶつが よこぎる ----------
mk("safari", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#c8a05a", edge: "#ffd24a", back: "#ffcf80", curtain: "#8a4a22", curtain2: "#a8602a"}), {b, cy, sp, S, GL} = kit;
        sp(GL, 0, 2.6, 23.0, 1.9, "#ff8a3a", 1); sp(S, 0, 2.6, 23.05, 1.6, "#ffb040", 1); b(S, 0, .45, 23.0, 18, .9, .1, "#d8903a");
        for(const [x, s] of [[-6.5, 1.0], [6.0, 1.2], [-2.8, .8]]){ cy(S, x, .45, 22.4, .16 * s, .26 * s, 2.8 * s, "#5a3a22", 6); sp(S, x, 3.4 * s, 22.4, 1.9 * s, "#5a7a2a", .3); } },
    dyn(D, T, tt, hx){
        const sp = speaker("safari", tt), t2 = LT("safari", 2), t3 = LT("safari", 3), t5 = LT("safari", 5);
        const walk = (m, t0, dur, y0, sc, yaw, z) => { const u = (tt - t0) / dur; if(u < 0 || u > 1) return; const x = lerp(-9, 9, u) * (yaw > 0 ? 1 : -1) * (yaw > 0 ? 1 : -1); D.push({m, x: hx + lerp(-7, 7, u), y: y0 + Math.abs(Math.sin(T * 5)) * .08, z, yaw: Math.PI / 2, sx: sc, sy: sc, sz: sc}); };
        walk("sf_elephant", t2 - 1, 9, .45, 1.1, 1, Z0 + .6); walk("sf_giraffe", t2 + 3, 9, .45, 1.0, 1, Z0 - .4); walk("sf_monkey", t3 + 1, 8, .45, 1.2, 1, Z0 - 1.0);
        if(tt > t2 && tt < t2 + 7) for(let i = 0; i < 12; i++){ const a = i / 11, c = rgb(hsl(i * 28, 85, 65)), px = lerp(-3, 3, a); gl(D, hx + px, 2.2 + Math.sin(a * Math.PI) * 2.6, Z0 + .8, .55, c, clamp((tt - t2) * .6, 0, 1) * clamp((t2 + 7 - tt) * .6, 0, 1) * .8); }   // ぞうの にじ
        if(tt > t5 - 1) D.push({m: "sf_car", x: hx + lerp(7, -1, sm((tt - t5 + 1) / 3)), y: .45, z: Z0 + .9, yaw: -Math.PI / 2, sx: 1.2, sy: 1.2, sz: 1.2});   // 車は ガイドの うしろを とおる（まえを とおると ガイド（Z0-2.2）に めりこむ：2026-12-20）
        person(D, T, 0, hx + 3.0, Z0 - 2.2, sp === "gm", 1.3); person(D, T, 5, hx - 3.0, Z0 - 2.2, sp === "gf", 1.3);
    }
});

// ---------- ムーンシップ・フライト：ミッション ブリーフィング。 カウントダウン ----------
mk("ship", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#4a4c6a", edge: "#9ad8ff", back: "#05061a", curtain: "#2a3050", curtain2: "#3a4466"}), {b, cy, sp, S, GL} = kit;
        starfield(kit, 70, 9, 1.0, 5.8, "#ffffff"); sp(S, 4.4, 3.6, 23.0, 1.6, "#8a8c9c", 1); sp(S, -4.6, 4.4, 23.0, 1.1, "#3a7ad8", 1); sp(GL, -4.6, 4.4, 22.9, 1.5, "#6ab8ff", 1);
        b(S, 0, .45, Z0 + 1.2, 6, 1.0, 1.2, "#3a4466"); b(GL, 0, 1.46, Z0 + .6, 5.4, .05, .05, "#46d8ff"); },
    dyn(D, T, tt, hx){
        const sp = speaker("ship", tt), t6 = LT("ship", 6), t7 = LT("ship", 7);
        D.push({m: "moon", x: hx + 4.4, y: 3.9, z: 22.5, yaw: T * .1, sx: .22, sy: .22, sz: .22});
        const secs = QS_LINES.ship.lines[5][4], per = secs / 6;   // 「ごー、よん、さん、にー、いち」
        for(let i = 0; i < 5; i++){ const d = 5 - i, t0 = t6 + .7 + i * per * .95; if(tt >= t0 && tt < t0 + per * .95) D.push({m: "ch_d" + d, x: hx, y: 2.3, z: Z0 + 1.2, yaw: Math.PI, sx: 2.2, sy: 2.2, sz: 1.2}); }
        const lift = tt > t7 ? Math.pow(clamp((tt - t7) / 3, 0, 1), 2) * 8 : 0;
        D.push({m: "cs3_shuttle", x: hx - 3.6, y: 1.6 + lift + Math.sin(T * 1.3) * .05, z: Z0 + .4, yaw: Math.PI, sx: .3, sy: .3, sz: .3});
        if(lift > 0 || (tt > t6 + 3)) for(let i = 0; i < 6; i++) gl(D, hx - 3.6 + Math.sin(i * 2 + T * 20) * .25, 1.5 + lift - i * .3, Z0 + .4, .7 - i * .08, [1, .6, .2], .8 - i * .1);
        person(D, T, 0, hx + 3.0, Z0 - .8, sp === "cmd", 1.3); person(D, T, 1, hx + 1.4, Z0 - .8, sp === "pilot", 1.3);
    }
});

// ---------- コスモクルーズ：ポンコと ドスコの あんない ----------
mk("cosmo", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#232e62", edge: "#46d8ff", back: "#080c24", curtain: "#18224c", curtain2: "#2a3a7a"}), {b, cy, sp, S, GL} = kit;
        starfield(kit, 80, 4, 1.0, 5.8, "#cfeaff"); for(let i = 0; i < 4; i++) b(GL, -6 + i * 4, 1.0, 23.0, 3, .08, .05, ["#46d8ff", "#ffb04a", "#c8a0ff", "#7affd8"][i]); },
    dyn(D, T, tt, hx){
        const sp = speaker("cosmo", tt);
        D.push({m: "cs3_po", x: hx - 2.0, y: .5 + (sp === "po" ? Math.abs(Math.sin(T * 8)) * .25 : Math.sin(T * 2) * .05), z: Z0 - .4, yaw: Math.PI + .2, sx: 3, sy: 3, sz: 3});
        D.push({m: "cs3_do", x: hx + 2.2, y: .5 + (sp === "do" ? Math.abs(Math.sin(T * 8)) * .25 : Math.sin(T * 2 + 1) * .05), z: Z0 - .4, yaw: Math.PI - .2, sx: 3, sy: 3, sz: 3});
        D.push({m: "cs2_pico", x: hx + Math.sin(T * .7) * 3.5, y: 3.0 + Math.sin(T * 1.9) * .3, z: Z0 + .8, yaw: Math.PI + Math.sin(T * .7), sx: 1.0, sy: 1.0, sz: 1.0});
        D.push({m: "cs3_planet", x: hx - 4.4, y: 3.2, z: 22.0, yaw: T * .3, sx: 1.0, sy: 1.0, sz: 1.0});
        D.push({m: "cs3_shuttle", x: hx + 4.4 - Math.max(0, tt - LT("cosmo", 6)) * 1.2, y: 3.6 + Math.sin(T) * .1, z: 22.0, yaw: Math.PI + .6, sx: .25, sy: .25, sz: .25});
        for(let i = 0; i < 14; i++){ const p = (T * .25 + i * .31) % 1; gl(D, hx - 8 + (i * 37 % 16), 5.6 - p * 4.6, Z0 + 1 + Math.sin(i) * 1.2, .4, [.7, .9, 1], Math.sin(p * Math.PI) * .8); }
    }
});

// ---------- キラキラ・スイーツ・ブラスター：おかしの きかい ----------
mk("sweets", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#ffd8e8", edge: "#ff7ab0", back: "#ffe8f4", curtain: "#ff9ac4", curtain2: "#ffb6d6"}), {b, cy, sp, S, GL} = kit;
        for(let i = 0; i < 6; i++) sp(S, -7.5 + i * 3, 4.6 + (i % 2) * .7, 23.0, 1.0 + (i % 3) * .2, ["#ffffff", "#ffd0e0", "#d0f0ff"][i % 3], .6);
        cy(S, 3.6, .45, Z0 + .4, 1.5, 1.8, 2.4, "#ff7ab0", 14); cy(S, 3.6, 2.85, Z0 + .4, .5, 1.5, .9, "#ffd24a", 12); cy(S, 3.6, 3.75, Z0 + .4, .5, .5, .8, "#c8a0ff", 10); sp(GL, 3.6, 1.6, Z0 - 1.2, .4, "#fff0b0", 1);
        b(S, -3.2, .45, Z0 + .6, 2.6, 1.0, 1.4, "#ffe8c8"); b(GL, -3.2, 1.47, Z0 - .12, 2.4, .05, .05, "#ff7ab0"); },
    dyn(D, T, tt, hx){
        const sp = speaker("sweets", tt), t3 = LT("sweets", 3), t7 = LT("sweets", 7), items = ["cs3_g_cupcake", "cs3_g_donut", "cs3_g_icecream", "gh_cake", "cs3_g_pizza"];
        const on = tt > t3 - .5, n = on ? 6 : 2;
        for(let i = 0; i < n; i++){ const ph = (T * .55 + i / n) % 1, x0 = hx + 3.6, x = x0 - ph * 8.5 * ((i % 2) ? 1 : .6), y = 3.9 + 5 * ph * (1 - ph) * 2.6 - ph * 3.2 + .2; D.push({m: items[(i + Math.floor(T * .55 + i / n)) % items.length], x, y: Math.max(.6, y), z: Z0 + .4 + Math.sin(i) * .6, yaw: T * 2 + i, sx: .9, sy: .9, sz: .9}); gl(D, x, Math.max(.6, y), Z0 + .4, .7, [1, .8, .9], .5); }
        for(let i = 0; i < 12; i++){ const p = (T * .4 + i * .13) % 1; star(D, hx + 3.6 + Math.cos(i * 2.4) * 1.6, 4.8 + p * 1.6, Z0 + .4 + Math.sin(i * 2.4) * 1.6, .5, rgb(hsl(i * 31, 85, 70)), Math.sin(p * Math.PI) * .9); }
        if(tt > t7 - .5) for(let i = 0; i < 16; i++) star(D, hx + Math.sin(i * 1.7 + T * 2) * 7.5, 1.5 + (i % 5) * .9 + Math.sin(T * 3 + i) * .3, Z0 + 1.2, .7, rgb(hsl(i * 22 + T * 40, 90, 70)), .85);
        person(D, T, 5, hx - 1.0, Z0 - 1.0, sp === "lulu", 1.3); person(D, T, 2, hx + 0.9, Z0 - 1.0, sp === "hakase", 1.4);
    }
});
export const hasShow = (id) => !!SHOWS[id];

// ---------- チーズいせき：ガクと ミミと、ねこと ねずみの おいかけっこ ----------
mk("cheese", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#d8b868", edge: "#ffd24a", back: "#a87a3a", curtain: "#8a5a22", curtain2: "#a8702a"}), {b, cy, sp, S, GL} = kit;
        for(const x of [-4.6, 4.6]){ cy(S, x, .45, 22.5, .6, .7, 4.0, "#e8d8a8", 10); b(S, x, 4.4, 22.5, 1.6, .4, 1.6, "#a89060"); }
        b(S, 0, .45, 22.9, 5.0, 3.6, .3, "#7a5018"); b(GL, 0, .8, 22.7, 3.4, 2.4, .05, "#ffcf3a"); },
    dyn(D, T, tt, hx){
        const sp = speaker("cheese", tt), t4 = LT("cheese", 4), t6 = LT("cheese", 6);
        D.push({m: "ch_cheese", x: hx, y: 1.0 + Math.sin(T * 2) * .08, z: Z0 + .4, yaw: T * .8, sx: 1.6, sy: 1.6, sz: 1.6});
        const chase = tt > t4 ? ((tt - t4) * .5) % 2 : -1, cx = chase >= 0 ? (chase < 1 ? lerp(4.2, -4.2, chase) : lerp(-4.2, 4.2, chase - 1)) : -3.8;
        D.push({m: "ch_mouse", x: hx + cx, y: .5 + Math.abs(Math.sin(T * 12)) * .12, z: Z0 - .8, yaw: chase >= 0 ? (chase < 1 ? -Math.PI / 2 : Math.PI / 2) : Math.PI, sx: 1.4, sy: 1.4, sz: 1.4});
        D.push({m: "ch_cat", x: hx + (chase >= 0 ? cx + (chase < 1 ? 1.8 : -1.8) : 3.8), y: .5 + (chase >= 0 ? Math.abs(Math.sin(T * 10)) * .15 : Math.sin(T * 3) * .05), z: Z0 - .8, yaw: chase >= 0 ? (chase < 1 ? -Math.PI / 2 : Math.PI / 2) : Math.PI, sx: .9, sy: .9, sz: .9});
        person(D, T, 0, hx + 2.2, Z0 - 2.2, sp === "gaku", 1.3); person(D, T, 1, hx - .4, Z0 - 2.2, sp === "mimi", 1.3); person(D, T, 3, hx - 2.2, Z0 - 2.2, sp === "gf", 1.3);
        if(tt > t6) for(let i = 0; i < 10; i++) star(D, hx + Math.sin(i * 2.1 + T) * 5, 2 + (i % 4) * .8, Z0 + 1.0, .6, [1, .9, .4], .8);
    }
});

// ---------- やりすぎアドベンチャー：さいごの へやの おくの ステージ（ケーキの アーチの てまえ） ----------
mk("yarisugi", {
    ox: 56,
    build(){},
    dyn(D, T, tt, hx){
        CAMX = null;   // みんな カメラ（-z がわ）を むく（ほかの ショーの ざひょうが のこらない よう）
        const sp = speaker("yarisugi", tt), z = 389.0, t5 = LT("yarisugi", 5);
        // 2026-12-22：ショーが おわったら みんなは わきへ あるき、 まんなかの とびらへ みちを あける（すりぬけない）
        const kk = clamp((tt - QS_LINES.yarisugi.dur) / 2.4, 0, 1), em = kk * kk * (3 - 2 * kk), mv = kk > 0 && kk < 1, mx = (a, b) => a + (b - a) * em;
        person(D, T, 0, hx + mx(2.6, 3.9), mx(z, 389.6), sp === "hiro" || mv, 1.3, 0); person(D, T, 4, hx + mx(.6, 2.3), mx(z, 390.9), sp === "gm" || mv, 1.3, 0); person(D, T, 5, hx + mx(-1.4, -2.4), mx(z, 390.6), sp === "gf" || mv, 1.3, 0);
        D.push({m: "yr_obake", x: hx + mx(3.4, 4.2), y: .5 + Math.abs(Math.sin(T * (sp === "obake" || mv ? 8 : 2))) * (sp === "obake" || mv ? .3 : .1), z: mx(z - .4, 391.0), yaw: Math.PI, sx: 1.3, sy: 1.3, sz: 1.3});
        D.push({m: "yr_therm", x: hx - 4.4, y: 0, z: z - .2, yaw: Math.PI, sx: .45, sy: .45, sz: .45});
        for(let i = 0; i < 6; i++) D.push({m: ["yr_balloon", "yr_balloonY", "yr_balloonB"][i % 3], x: hx - 4.4 + i * 1.8, y: 3.2 + Math.sin(T * 1.2 + i) * .3 + (tt > t5 ? Math.min(2, (tt - t5) * .5) : 0), z: z + 1.4, yaw: T * .4 + i, sx: 1.1, sy: 1.1, sz: 1.1});
        if(tt > t5) for(let i = 0; i < 12; i++) star(D, hx + Math.sin(i * 1.9 + T * 1.5) * 4.5, 1.5 + (i % 5) * .7 + Math.sin(T * 3 + i) * .3, z + .6, .6, rgb(hsl(i * 29, 90, 70)), .85);
    }
});

// ---------- AI学園：ホールの おくの ステージ。 ロボットの ミライ・サポリンと、担任の 黒瀬先生が あいさつ（2026-12-21）----------
mk("aigaku", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#2a4a8a", edge: "#6ae0ff", back: "#0c1a3a", curtain: "#2a5ac8", curtain2: "#6ae0ff"}), {b, cy, sp, S, GL} = kit;
        starfield(kit, 46, 11, 1.0, 5.6, "#9ae8ff");
        b(S, 0, .45, 22.7, 9.6, 5.2, .3, "#06102a"); b(GL, 0, .45, 22.55, 9.8, .1, .1, "#6ae0ff"); b(GL, 0, 5.55, 22.55, 9.8, .1, .1, "#6ae0ff");
        for(const sx of [-1, 1]){ b(S, sx * 7.2, .45, 22.8, 4.8, 2.9, .24, "#06102a"); b(GL, sx * 7.2, .45, 22.64, 4.9, .08, .08, "#ff9ad0"); for(let k = 0; k < 4; k++){ cy(S, sx * (3.4 + k * 1.8) * 1, .45, Z0 - 2.0, .1, .14, 2.6, "#cfe0ff", 8); sp(GL, sx * (3.4 + k * 1.8), 3.2, Z0 - 2.0, .3, "#9ae8ff", 1); } }
        { const M = K.h.model("qs_airobo").prims, {box, cyl, sph} = K.h;   // ちいさな ロボット（ミライ・サポリン）
            box(M, 0, .15, 0, .62, .55, .46, "#f4f8ff"); box(M, 0, .42, .24, .3, .2, .04, "#6ae0ff"); sph(M, 0, 1.0, 0, .42, "#f4f8ff", .92, 12); box(M, 0, .93, .34, .56, .2, .06, "#10203a"); sph(M, -.13, .95, .38, .06, "#6ae0ff", 1, 6); sph(M, .13, .95, .38, .06, "#6ae0ff", 1, 6);
            cyl(M, 0, 1.38, 0, .03, .03, .26, "#c8d8ff", 6); sph(M, 0, 1.66, 0, .09, "#ff6ad0", 1, 6);
            for(const sd of [-1, 1]){ cyl(M, sd * .42, .3, 0, .08, .08, .5, "#c8d8ff", 6); sph(M, sd * .42, .3, 0, .1, "#ffd24a", 1, 6); cyl(M, sd * .18, -.2, 0, .1, .1, .3, "#c8d8ff", 6); } }
        { const M = K.h.model("qs_airoboP").prims, {box, cyl, sph} = K.h;
            box(M, 0, .15, 0, .62, .55, .46, "#ffe8f4"); box(M, 0, .42, .24, .3, .2, .04, "#ff9ad0"); sph(M, 0, 1.0, 0, .42, "#ffe8f4", .92, 12); box(M, 0, .93, .34, .56, .2, .06, "#3a1a30"); sph(M, -.13, .95, .38, .06, "#ff9ad0", 1, 6); sph(M, .13, .95, .38, .06, "#ff9ad0", 1, 6);
            for(const sd of [-1, 1]){ sph(M, sd * .36, 1.42, 0, .12, "#ff9ad0", 1, 6); cyl(M, sd * .42, .3, 0, .08, .08, .5, "#ffd0e8", 6); sph(M, sd * .42, .3, 0, .1, "#ffd24a", 1, 6); cyl(M, sd * .18, -.2, 0, .1, .1, .3, "#ffd0e8", 6); } } },
    dyn(D, T, tt, hx){
        const sp = speaker("aigaku", tt), z = Z0 + .7, k = (w) => sp === w;
        D.push({m: "qs_airobo", x: hx - 3.0, y: .62 + (k("mirai") ? Math.abs(Math.sin(T * 8)) * .12 : Math.sin(T * 1.8) * .03), z, yaw: Math.PI + (k("mirai") ? Math.sin(T * 3) * .15 : 0), sx: 1.5, sy: 1.5, sz: 1.5});
        D.push({m: "qs_airoboP", x: hx + 3.0, y: .62 + (k("sapo") ? Math.abs(Math.sin(T * 8)) * .12 : Math.sin(T * 1.8 + 1) * .03), z, yaw: Math.PI + (k("sapo") ? Math.sin(T * 3) * .15 : 0), sx: 1.5, sy: 1.5, sz: 1.5});
        person(D, T, 2, hx, Z0 - .6, k("kuro"), 1.3, 0);
        for(let i = 0; i < 14; i++){ const u = (T * .3 + i * .0713) % 1, a = i * 2.4; star(D, hx + Math.sin(a) * 6.5, 1.0 + u * 4.4, 22.4, .4, rgb(hsl(180 + (i % 4) * 25, 90, 72)), .8 * Math.sin(u * 3.14)); }
        gl(D, hx, 3.0, 22.3, 7 + Math.sin(T * 1.5) * .6, [.3, .8, 1], .16 + (tt > LT("aigaku", 4) ? .12 : 0));
    }
});

// ---------- 「明示」：占いの館の まえの ステージ（2026-12-24）----------
//  占い師と 水晶玉、三人の 学生（りゅうき・なぞひこ・あお）。 虫や どうぶつの かざりは おかない。
mk("meiji", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#3a2460", edge: "#ffd27a", back: "#140a2c", curtain: "#4a2a7a", curtain2: "#c8a8ff"}), {b, cy, sp, S, GL} = kit;
        starfield(kit, 54, 17, 1.0, 5.6, "#d8c8ff");
        b(S, 0, .45, 22.7, 9.6, 5.2, .3, "#1a0c36"); b(GL, 0, .45, 22.55, 9.8, .1, .1, "#c8a8ff"); b(GL, 0, 5.55, 22.55, 9.8, .1, .1, "#c8a8ff");
        for(const sx of [-1, 1]){ b(S, sx * 7.2, .45, 22.8, 4.8, 2.9, .24, "#1a0c36"); b(GL, sx * 7.2, .45, 22.64, 4.9, .08, .08, "#ffd27a");
            cy(S, sx * 4.9, .45, Z0 - 2.0, .1, .14, 2.4, "#c8a050", 8); sp(S, sx * 4.9, 2.95, Z0 - 2.0, .3, "#d8ecff", 1); sp(GL, sx * 4.9, 2.95, Z0 - 2.0, .48, "#a8b8ff", 1); }
        // 占いの 机（黒い 布・金の ふち・水晶玉の 台）
        cy(S, 0, .45, Z0 - .5, .95, 1.2, .95, "#1c0e30", 16); cy(S, 0, 1.4, Z0 - .5, 1.15, 1.15, .1, "#4a2a6a", 16); cy(GL, 0, 1.47, Z0 - .5, 1.17, 1.17, .03, "#ffd27a", 16);
        cy(S, 0, 1.5, Z0 - .5, .24, .36, .24, "#c8a050", 10);
        { const M = K.h.model("qs_ura").prims, {cyl, sph, box} = K.h;   // 占い師（黒い ローブと 銀の かみ）
            cyl(M, 0, -.55, 0, .26, .62, 1.3, "#1c1030", 12); sph(M, 0, 1.12, 0, .34, "#f0d4c4", 1.04, 12); sph(M, 0, 1.2, -.08, .46, "#24123c", 1.05, 12);
            sph(M, -.12, 1.16, .3, .045, "#7a4ab0", 1, 6); sph(M, .12, 1.16, .3, .045, "#7a4ab0", 1, 6); box(M, 0, .96, .32, .14, .03, .03, "#a85a6a");
            box(M, 0, 1.36, .22, .56, .16, .16, "#d8d8ee"); sph(M, 0, 1.5, .26, .07, "#ffd27a", 1, 6);
            box(M, 0, .62, .34, .08, .34, .05, "#c8a050"); sph(M, 0, .56, .4, .08, "#ffd27a", 1, 6);
            for(const sd of [-1, 1]){ cyl(M, sd * .46, .12, .12, .09, .14, .56, "#24123c", 8); sph(M, sd * .46, .14, .2, .09, "#f0d4c4", 1, 6); } } },
    dyn(D, T, tt, hx){
        const sp = speaker("meiji", tt), k = (w) => sp === w;
        D.push({m: "qs_ura", x: hx, y: 1.05 + (k("mjura") ? Math.abs(Math.sin(T * 6)) * .07 : Math.sin(T * 1.3) * .02), z: Z0 + .75, yaw: Math.PI + (k("mjura") ? Math.sin(T * 2.2) * .12 : 0), sx: 1.45, sy: 1.45, sz: 1.45});
        person(D, T, 1, hx - 3.3, Z0 - .2, k("mjryu"), 1.3, .45);
        person(D, T, 2, hx + 3.3, Z0 - .2, k("mjnazo"), 1.3, .45);
        person(D, T, 3, hx - 5.2, Z0 + .5, k("mjao"), 1.3, .45);
        // 水晶玉（机の うえで ゆっくり 光る。占い師が 話すと すこし 明るく なる）
        D.push({s: "glow", x: hx, y: 2.12, z: Z0 - .5, w: .86, h: .86, c: [.86, .92, 1], a: .9});
        gl(D, hx, 2.12, Z0 - .55, 2.2 + Math.sin(T * 1.6) * .2, [.66, .68, 1], k("mjura") ? .5 : .3);
        for(let i = 0; i < 12; i++){ const u = (T * .22 + i * .0831) % 1, a = i * 2.4 + T * .12; star(D, hx + Math.sin(a) * (1.2 + u * 2.4), 1.6 + u * 3.6, Z0 - .4 + Math.cos(a) * .8, .3, rgb(hsl(260 + (i % 4) * 18, 90, 78)), .85 * Math.sin(u * 3.14)); }
        gl(D, hx, 3.0, 22.3, 7 + Math.sin(T * 1.2) * .6, [.55, .4, 1], .14 + (tt > LT("meiji", 5) ? .14 : 0));
    }
});

// ---------- 「危機一髪」：駅前の ステージ（2026-12-24）----------
//  だいち・まひろ・あかりの 三人と、虹・時計・ぞうりの 台。 虫や どうぶつの かざりは おかない。
mk("kiki", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#5a7aa8", edge: "#ffd24a", back: "#8ac8f0", curtain: "#2a5a9a", curtain2: "#ffd24a"}), {b, cy, sp, S, GL} = kit;
        for(const [x, y, r] of [[-6.4, 4.6, .9], [-5.4, 4.8, .7], [5.6, 5.0, .8], [6.6, 4.8, .6], [1.6, 5.4, .5]]) sp(S, x, y, 23.0, r, "#ffffff", .6);
        { const C = ["#ff6a6a", "#ffa04a", "#ffe04a", "#6ad86a", "#5ac8ff", "#6a7aff", "#b070ff"]; for(let i = 0; i < 7; i++){ const R = 6.2 - i * .24; for(let k = 0; k <= 46; k++){ const a = .2 + k / 46 * 2.74; b(GL, Math.cos(a) * R, -.6 + Math.sin(a) * R, 22.98, .24, .24, .04, C[i]); } } }
        cy(S, -7.4, .45, Z0 - .4, .1, .14, 3.4, "#3a5a6a", 8); sp(S, -7.4, 4.3, Z0 - .4, .52, "#3a5a6a", 1); b(GL, -7.4, 3.92, Z0 - .9, .76, .76, .04, "#fff8e0"); b(S, -7.4, 4.3, Z0 - .94, .05, .26, .02, "#2a2a36"); b(S, -7.3, 4.29, Z0 - .94, .22, .05, .02, "#2a2a36");
        b(S, 7.0, .45, Z0 - .4, 2.6, .7, 1.1, "#8a6440"); b(S, 7.0, 1.15, Z0 - .4, 2.8, .08, 1.3, "#c8a070");
        ["#d8453a", "#2a6ab8", "#2a8a5a"].forEach((c, i) => { const x = 7.0 + (i - 1) * .85; for(const sx of [-1, 1]){ b(S, x + sx * .16, 1.23, Z0 - .4, .2, .07, .5, "#e8d8b0"); b(S, x + sx * .16, 1.3, Z0 - .5, .06, .04, .18, c); } });
    },
    dyn(D, T, tt, hx){
        const sp = speaker("kiki", tt), k = (w) => sp === w;
        const act = (m, x, z, on, sc) => D.push({m, x, y: .45 + (on ? Math.abs(Math.sin(T * 8)) * .1 : Math.sin(T * 1.5 + x) * .012), z, yaw: Math.atan2(CAMX - x, CAMZ - z) + (on ? Math.sin(T * 3) * .14 : 0), sx: sc, sy: sc, sz: sc});
        act("kk_dai", hx - 2.4, Z0 - .4, k("kkdai"), 1.5);
        act("kk_mahi", hx + .2, Z0 - .2, k("kkmahi"), 1.5);
        act("kk_aka", hx + 2.7, Z0 - .4, k("kkaka"), 1.5);
        gl(D, hx, 3.0, 22.3, 7 + Math.sin(T * 1.2) * .5, [1, .9, .6], .13 + (tt > LT("kiki", 6) ? .14 : 0));
        for(let i = 0; i < 14; i++){ const u = (T * .2 + i * .0713) % 1, a = i * 2.4; star(D, hx + Math.sin(a) * 6.6, 5.6 - u * 4.6, Z0 + .6 + Math.cos(a) * .8, .26, rgb(hsl(i * 26, 85, 74)), .8 * Math.sin(u * 3.14)); }
    }
});

// ---------- 「職業選択」：分かれ道の ステージ（2026-12-24）----------
//  拓也・同僚・案内人の 三人と、大きな 時計・分かれ道の 道しるべ・五つの 仕事の しるし。 虫や どうぶつの かざりは おかない。
mk("shoku", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#4a6a7a", edge: "#8ae0c8", back: "#a8c8d8", curtain: "#1a4a5a", curtain2: "#8ae0c8"}), {b, cy, sp, S, GL} = kit;
        for(const [x, y, r] of [[-6.2, 4.9, .5], [-4.6, 5.4, .36], [5.2, 5.2, .5], [6.7, 4.6, .34]]) sp(GL, x, y, 22.95, r * .5, "#fff0b0", .8);
        { for(let k = 0; k < 40; k++){ const a = k / 40 * 6.283; b(S, Math.cos(a) * 1.25, 4.2 + Math.sin(a) * 1.25, 22.97, .2, .2, .05, "#2a3a4a"); } b(GL, 0, 3.3, 22.99, 1.7, 1.7, .02, "#f4f0e8"); b(S, 0, 4.2, 22.93, .1, .85, .03, "#2a2a36"); b(S, .32, 4.14, 22.93, .66, .1, .03, "#c84a2a"); }
        cy(S, -7.4, .45, Z0 - .4, .08, .12, 2.9, "#6a5a4a", 8); b(S, -7.9, 2.7, Z0 - .4, 1.0, .42, .08, "#2a6ab8"); b(S, -6.9, 2.1, Z0 - .4, 1.0, .42, .08, "#c84a2a");
        b(S, 7.0, .45, Z0 - .4, 3.0, .7, 1.1, "#d8dce0"); b(S, 7.0, 1.15, Z0 - .4, 3.2, .08, 1.3, "#2a7a8a");
        b(S, 6.0, 1.23, Z0 - .4, .6, .05, .4, "#aab4c8"); b(S, 6.0, 1.28, Z0 - .2, .6, .45, .05, "#8a94a8"); b(S, 6.75, 1.23, Z0 - .4, .5, .55, .08, "#2a5a4a"); cy(S, 7.4, 1.23, Z0 - .4, .05, .07, .4, "#2a2a36", 6); sp(S, 7.4, 1.74, Z0 - .4, .13, "#b8bec8", 1);
        cy(S, 7.95, 1.23, Z0 - .4, .03, .03, .9, "#c8a060", 5); b(S, 7.95, 1.23, Z0 - .4, .24, .1, .2, "#e8ecf4"); for(const sd of [-1, 1]) b(S, 8.35 + sd * .09, 1.34, Z0 - .5, .14, .12, .04, "#2a2a3a");
    },
    dyn(D, T, tt, hx){
        const sp = speaker("shoku", tt), k = (w) => sp === w;
        const act = (m, x, z, on, sc) => D.push({m, x, y: .45 + (on ? Math.abs(Math.sin(T * 8)) * .1 : Math.sin(T * 1.5 + x) * .012), z, yaw: Math.atan2(CAMX - x, CAMZ - z) + (on ? Math.sin(T * 3) * .14 : 0), sx: sc, sy: sc, sz: sc});
        act("sk_takuya", hx - 2.4, Z0 - .4, k("skt"), 1.5);
        act("sk_co", hx + .2, Z0 - .2, k("skco"), 1.5);
        act("sk_man", hx + 2.7, Z0 - .4, k("skman"), 1.5);
        gl(D, hx, 3.0, 22.3, 7 + Math.sin(T * 1.2) * .5, [.8, 1, .9], .12 + (tt > LT("shoku", 6) ? .14 : 0));
        for(let i = 0; i < 14; i++){ const u = (T * .2 + i * .0713) % 1, a = i * 2.4; star(D, hx + Math.sin(a) * 6.6, 5.6 - u * 4.6, Z0 + .6 + Math.cos(a) * .8, .26, rgb(hsl(330 + i * 4, 85, 80)), .8 * Math.sin(u * 3.14)); }
    }
});

// ---------- 「デビルバイト」：夜の 町と 洋館の ステージ（2026-12-24）----------
//  拓也・健太・案内人の 三人と、月・洋館の かげ・大きな スマートフォン・相談の 青い あかり。 虫や どうぶつの かざりは おかない。
mk("devil", {
    build(K, QX, L){ const kit = stage(K, QX, L, {floor: "#2a2648", edge: "#8ab0ff", back: "#181430", curtain: "#2a2060", curtain2: "#8ab0ff"}), {b, cy, sp, S, GL} = kit;
        starfield(kit, 54, 17, 1.0, 5.6, "#d8d0ff");
        sp(GL, -5.6, 4.9, 22.95, .62, "#f0f2ff", .95); sp(S, -5.35, 5.08, 22.9, .5, "#181430", .95);
        b(S, 0, .45, 22.8, 6.4, 3.2, .2, "#241e40"); cy(S, 0, 3.65, 22.8, .0, 3.6, 1.5, "#1c1632", 4); for(const sd of [-1, 1]){ b(S, sd * 3.6, .45, 22.8, 1.2, 4.1, .2, "#2c2650"); cy(S, sd * 3.6, 4.55, 22.8, .0, .9, 1.2, "#1c1632", 8); }
        for(let k = -2; k <= 2; k++) b(GL, k * 1.15, 2.2, 22.66, .5, .7, .04, k === 1 ? "#ffd27a" : "#3a4878"); b(GL, -.25, .55, 22.66, .12, 1.3, .04, "#ffd27a");
        cy(S, -7.4, .45, Z0 - .4, .08, .12, 2.9, "#2a2a3a", 8); sp(S, -7.4, 3.5, Z0 - .4, .24, "#fff0c0", 1); sp(GL, -7.4, 3.5, Z0 - .4, .5, "#ffd27a", 1);
        b(S, 7.0, .45, Z0 - .4, 1.15, 2.3, .16, "#20242c"); b(GL, 7.0, .65, Z0 - .49, .96, 1.88, .03, "#2a4a7a"); sp(GL, 7.0, 2.1, Z0 - .54, .14, "#8ac8ff", 1); sp(S, 6.74, 1.05, Z0 - .54, .11, "#40c870", 1); sp(S, 7.26, 1.05, Z0 - .54, .11, "#e85050", 1);
        cy(S, 8.6, .45, Z0 - .4, .07, .1, 2.4, "#c8d0e0", 8); sp(S, 8.6, 3.1, Z0 - .4, .24, "#4a8aff", 1); sp(GL, 8.6, 3.1, Z0 - .4, .46, "#4a8aff", 1);
    },
    dyn(D, T, tt, hx){
        const sp = speaker("devil", tt), k = (w) => sp === w;
        const act = (m, x, z, on, sc) => D.push({m, x, y: .45 + (on ? Math.abs(Math.sin(T * 8)) * .1 : Math.sin(T * 1.5 + x) * .012), z, yaw: Math.atan2(CAMX - x, CAMZ - z) + (on ? Math.sin(T * 3) * .14 : 0), sx: sc, sy: sc, sz: sc});
        act("db_takuya", hx - 2.4, Z0 - .4, k("dvt"), 1.5);
        act("db_kenta", hx + .2, Z0 - .2, k("dvkt"), 1.5);
        act("db_guide", hx + 2.7, Z0 - .4, k("dvman"), 1.5);
        gl(D, hx, 3.0, 22.3, 7 + Math.sin(T * 1.2) * .5, [.7, .75, 1], .12 + (tt > LT("devil", 6) ? .14 : 0));
        for(let i = 0; i < 14; i++){ const u = (T * .16 + i * .0713) % 1, a = i * 2.4; star(D, hx + Math.sin(a) * 6.6, 5.6 - u * 4.6, Z0 + .6 + Math.cos(a) * .8, .24, rgb(hsl(225 + i * 5, 80, 82)), .8 * Math.sin(u * 3.14)); }
    }
});
