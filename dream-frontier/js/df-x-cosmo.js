// ===== コスモクルーズ／ほしのたまご（2026-11-29 つくりなおし）=====
//  3D アクション ライド（ぜんぶ この ゲームの オリジナル）。 1分で 1シーン、 100シーンの プールから まいかい ランダムに えらぶ。
//    コスモクルーズ ＝ 3シーン（3分）／ ほしのたまご ＝ 5シーン（5分）。 おなじ シーンは 1かいの ライドで 2どと でない（まえの ライドの シーンも さける）。
//  ロボの 2たい（ポンコ＝ミントいろの ふわふわ あんない ロボ・あかるい／ドスコ＝オレンジの にもつ ロボ・ハリセンで ツッコミ）が、 コックピットで ずっと おしゃべり。
//  ふねは ←→↑↓（Aボタン＝ブースト）で うごかせる。 ほしの かけらを あつめ、 いんせきを よけよう（ぶつかっても だいじょうぶ）。 のりものが おまかせの ときは じどう そうじゅう。
//  2026-12-05：★（ほしの かけら）は ぜんぶ なくした。 かわりに パイロット（ドスコ）の そうじゅうが はちゃめちゃ！ ぐるぐる・ストンと おちる・ひっくりかえる スリル満点の ライドに（df-x-thrill.js）。わっかは くぐると 花火が でるだけ。
//  どの 場面かが ひとめで わかる ように：そらの いろ（PAL・1ライド内で かぶらない）／そらの みせもの 5しゅ（skyShow）／タイトルカード・しょっくウェーブ／とちゅうの 花火。
//  声は df-voice.js の 1本道（かさならない）。 せりふの ながさに あわせて 60びょうに ならべる。 いやな いきものは ひとつも でない。
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlash, fxBoom, voiceState} from "./df-voice.js";
import {CS3} from "./df-x-cosmo-scenes.js";
import {STORIES} from "./df-x-cosmo-story.js";   // ものがたり フライト（3まく×1ぷん）：CS3.S の 100よりうしろに 9まく ならぶ
import {spriteReady, spriteImage} from "./df-sprites.js";
import {buildCosmo, COLS, GAG_NAMES, ROCK_COLS, rng2} from "./df-x-cosmo-art.js";
import {ZONES} from "./df-data.js";
import {impactFx} from "./df-x-impactfx.js";
import {cabinBuild, cabinShake, cabinTick, cabinLit, cabinShow, drawHangar, drawApproach, drawWarp} from "./df-x-cosmo-cabin.js";   // 2026-12-16：きゃくしつ・だいがめん・ワープ・のりこみ まえ・ちゃくりく
import {TL, plan, at as chaosAt, fire as chaosFire, shout, isLoud, COSMO_SHOUT, KINDS} from "./df-x-thrill.js";
const sn = Math.sin, cs = Math.cos, PI = Math.PI;
const SP = [4000, 8400];            // 宇宙の 場面の げんてん（モデルは ぜんぶ dyn で 出す）
export const ST = 60, N_POOL = 100;  // 1シーンの ながさ（びょう）／ シーンの かず
const BX = 7, BY = 4, DASH_Z = 2.3;
// のりば用の コックピット（ライド中と 同じ 位置・大きさ。 E＝目の 位置、 yaw＝前の 向き、 k＝下から あがる 量 0〜1）
export function cosmoCockpit(D, E, yaw, fovDeg, Tm, k){
    if(k <= .001) return;
    const asp = (typeof window !== "undefined" ? window.innerWidth / Math.max(1, window.innerHeight) : 1.6), tv = Math.tan(fovDeg * PI / 360), th = tv * asp, d = DASH_Z, xo = clamp(d * th * .6, .5, 1.3), yb = E[1] - d * tv * .56 - (1 - k) * 1.6, sc = clamp(.42 + .08 * (asp - .5), .42, .56);
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), at = (x, z) => ({x: E[0] + rx * x + fx * z, z: E[2] + rz * x + fz * z});
    D.push(Object.assign({m: "cs3_dash", y: yb - .35, yaw, sx: 1.1 * clamp(asp / 1.6, .5, 1.3), sy: 1, sz: 1}, at(0, d + .35)));
    D.push(Object.assign({m: "cs3_po", y: yb + .02, yaw: yaw + PI + .12 + .05 * Math.sin(Tm * 1.7), sx: sc, sy: sc, sz: sc}, at(xo, d + .2)));
    D.push(Object.assign({m: "cs3_do", y: yb + .02, yaw: yaw + PI - .15 + .04 * Math.sin(Tm * 1.3), sx: sc, sy: sc, sz: sc}, at(-xo, d + .2)));
    D.push(Object.assign({m: "cs3_fan", y: yb + .38 * sc, yaw: yaw + PI, rx: -.4, sx: sc * .9, sy: sc * .9, sz: sc * .9}, at(-xo + .5 * sc, d + .05)));
}
const KIND = ["slalom", "ring", "nebula", "comet", "dogfight", "trench", "gates", "wormhole", "blackhole", "junkyard", "whales", "candy", "lava", "iceCanyon", "bazaar", "meteors", "parade", "station", "sun", "garden"];
// 場面ごとの いろ。 そらの いろ（fog）を はっきり ちがう 色に して、 どの 場面か ひとめで わかる ように（c1／c2 ＝ ひかりの 2いろ）
const PAL = [
    {fog: [.02, .10, .46], amb: [.66, .74, 1], c1: [.4, .85, 1], c2: [1, .85, .4]},    // 0 あお（ふかい うみの いろ）
    {fog: [.24, .04, .50], amb: [.82, .66, 1], c1: [.85, .5, 1], c2: [1, .6, .95]},    // 1 むらさき
    {fog: [.56, .05, .32], amb: [1, .7, .86], c1: [1, .45, .8], c2: [1, .9, .55]},     // 2 ピンク
    {fog: [.00, .36, .34], amb: [.66, 1, .92], c1: [.3, 1, .85], c2: [.9, 1, .4]},     // 3 みどりがかった あお
    {fog: [.62, .24, .02], amb: [1, .8, .62], c1: [1, .7, .25], c2: [1, .4, .3]},      // 4 オレンジ
    {fog: [.58, .03, .06], amb: [1, .6, .56], c1: [1, .4, .25], c2: [1, .85, .3]},     // 5 あか
    {fog: [.54, .44, .04], amb: [1, .94, .62], c1: [1, .92, .4], c2: [1, .55, .25]},   // 6 きいろ
    {fog: [.66, .42, .30], amb: [1, .9, .8], c1: [1, .95, .75], c2: [1, .6, .4]},      // 7 もも・クリーム
    {fog: [.10, .42, .62], amb: [.74, .92, 1], c1: [.6, .98, 1], c2: [.9, .95, 1]},    // 8 こおりの あお
    {fog: [.08, .03, .34], amb: [.58, .52, .92], c1: [.62, .5, 1], c2: [1, .6, .4]},   // 9 ふかい あい
    {fog: [.42, .24, .68], amb: [.9, .86, 1], c1: [1, .7, .92], c2: [.7, 1, .9]},      // 10 ラベンダー
    {fog: [.06, .44, .14], amb: [.78, 1, .7], c1: [1, .92, .4], c2: [.6, 1, .6]}       // 11 きみどり
];
const FOGK = .72;      // そらの あかるさ（いろは そのまま）
const KIND_EMO = {slalom: "🌠", ring: "💫", nebula: "🌌", comet: "☄️", dogfight: "🚀", trench: "🛸", gates: "🎯", wormhole: "🌀", blackhole: "🕳️", junkyard: "🛠️", whales: "🐋", candy: "🍭", lava: "🌋", iceCanyon: "❄️", bazaar: "🏮", meteors: "🪨", parade: "🎈", station: "🛰️", sun: "☀️", garden: "🌸"};
const SKY_NAMES = ["オーロラ", "大きな太陽", "リングの惑星", "いなずま あらし", "うずまき銀河"];
const BOOM = ["きらきら！", "わーい！", "すごーい！", "ぴかーっ！", "どどーん！", "ひゅーっ！"];
const hex = (c) => "#" + [0, 1, 2].map((i) => Math.round(clamp(c[i], 0, 1) * 255).toString(16).padStart(2, "0")).join("");
const rgba = (c, a) => "rgba(" + [0, 1, 2].map((i) => Math.round(clamp(c[i], 0, 1) * 255)).join(",") + "," + a + ")";
const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const EGGN = ["ピンク", "あお", "きんいろ"];

// ---------- 場面の かたち（20しゅ）----------
//  V＝はやさ(m/s)、mus＝BGM、ax/ay/lam＝みちの うねり、gen(G)＝ ぶつかる もの・あつめる ものを ならべる
const rk = (G) => "cs3_rk" + ((G.r() * 6) | 0);
const spread = (G, n, fn, z0, z1) => { z0 = z0 == null ? 80 : z0; z1 = z1 == null ? G.Z - 40 : z1; for(let i = 0; i < n; i++) fn(z0 + (z1 - z0) * (i + .5) / n + G.rnd(-4, 4), i); };
const side = (G) => (G.r() < .5 ? -1 : 1);
const KC = {
    slalom: {V: 23, mus: "cos2run", ax: 0, ay: 0, lam: 120, gen(G){ spread(G, 46, (z) => G.H(rk(G), z, G.rnd(-BX * 1.2, BX * 1.2), G.rnd(-BY * 1.2, BY * 1.2), G.rnd(1.6, 3.2))); G.stars(11); }},
    ring: {V: 21, mus: "cosmo", ax: 6, ay: 2, lam: 150, gen(G){ spread(G, 12, (z, i) => G.RG(z, 6 * sn(i * .9), 3 * cs(i * 1.3), 3.8)); spread(G, 16, (z) => G.H(rk(G), z, G.rnd(-BX * 1.3, BX * 1.3), G.rnd(-BY * 1.3, BY * 1.3), G.rnd(1, 1.7))); G.stars(6); }},
    nebula: {V: 20, mus: "cosmo", ax: 10, ay: 4, lam: 170, gen(G){ G.stars(14); spread(G, 8, (z) => G.H(rk(G), z, G.rnd(-BX, BX), G.rnd(-BY, BY), G.rnd(1.8, 2.6))); spread(G, 4, (z, i) => G.RG(z, 5 * sn(i * 1.7), 3 * cs(i), 3.6), 150, G.Z - 100); }},
    comet: {V: 26, mus: "cos2run", ax: 0, ay: 0, lam: 120, gen(G){ for(let i = 0; i < 30; i++) G.S(100 + i * (G.Z - 160) / 30, 2.4 * sn(i * .5), 1.4 * cs(i * .4)); spread(G, 26, (z) => G.H("cs3_rk2", z, side(G) * G.rnd(3.6, BX * 1.3), G.rnd(-BY, BY), G.rnd(1.2, 2.2))); }},
    dogfight: {V: 25, mus: "cos2run", ax: 3, ay: 1, lam: 100, gen(G){ spread(G, 9, (z, i) => { const ph = G.rnd(0, 6.28); G.H("cs2_dart", z, 0, G.rnd(-BY * .6, BY * .6), 1.9, 1.15, {mv: (u) => [16 * sn(u * .55 + ph), 3 * sn(u * .8 + ph * 2), 0], yaw: PI, fixYaw: 1}); }); G.stars(10); }},
    trench: {V: 28, mus: "cos2run", ax: 0, ay: 0, lam: 120, gen(G){ spread(G, 15, (z) => G.H("cs3_pylon", z, G.rnd(-BX * 1.1, BX * 1.1), 0, 1.25, 1, {vert: 1, fixYaw: 1, yaw: 0})); spread(G, 10, (z, i) => G.RG(z, 4 * sn(i * 1.9), 2 * cs(i * 1.1), 3)); G.stars(5); }},
    gates: {V: 24, mus: "cos2run", ax: 4, ay: 2, lam: 130, gen(G){ spread(G, 24, (z) => G.GT(z, G.rnd(-BX * .8, BX * .8), G.rnd(-BY * .6, BY * .6))); spread(G, 10, (z) => G.H(rk(G), z, G.rnd(-BX, BX), G.rnd(-BY, BY), G.rnd(1.4, 2.2))); G.stars(4); }},
    wormhole: {V: 30, mus: "cos2dark", ax: 4, ay: 3, lam: 70, gen(G){ for(let i = 0; i < 60; i++) G.S(90 + i * (G.Z - 140) / 60, 4 * sn(i * .5), 3 * cs(i * .5)); spread(G, 14, (z) => { const a = G.rnd(0, TAU), rr = G.rnd(4.5, 7); G.H(rk(G), z, rr * cs(a), rr * sn(a) * .6, G.rnd(1.2, 1.8)); }); }},
    blackhole: {V: 22, mus: "cos2dark", ax: 0, ay: 0, lam: 100, bh: 1, gen(G){ G.stars(12); spread(G, 18, (z) => G.H(rk(G), z, G.rnd(-BX * 1.2, BX * 1.2), G.rnd(-BY * 1.2, BY * 1.2), G.rnd(1, 1.8))); }},
    junkyard: {V: 21, mus: "cos2run", ax: 0, ay: 0, lam: 100, gen(G){ spread(G, 36, (z) => { const q = (G.r() * 4) | 0; G.H(["cs3_wreck", "cs2_crate", "cs3_rk0", "cs3_rk1"][q], z, G.rnd(-BX * 1.2, BX * 1.2), G.rnd(-BY * 1.2, BY * 1.2), [2.6, 1.5, 2.3, 2.3][q], [1.2, 1.6, 2.1, 2.1][q]); }); G.stars(10); }},
    whales: {V: 16, mus: "cosmo", ax: 8, ay: 2, lam: 200, gen(G){ spread(G, 3, (z) => { const ph = G.rnd(0, 6.28); G.H("cs3_whale", z, side(G) * G.rnd(7.8, 10.5), G.rnd(-1, 1.5), 4.6, 6, {mv: (u) => [2 * sn(u * .4 + ph), 1.2 * sn(u * .5 + ph), 0], yaw: 0, fixYaw: 1}); }, 140, G.Z - 100); G.stars(14); }},
    candy: {V: 20, mus: "cosmo", ax: 5, ay: 2, lam: 110, gen(G){ spread(G, 30, (z) => { const q = (G.r() * 3) | 0; G.H(["cs3_pop", "cs3_jel", "cs3_rk4"][q], z, G.rnd(-BX * 1.2, BX * 1.2), G.rnd(-BY * 1.2, BY * 1.2), [2, 2.4, 2.2][q], [1.5, 2.2, 2.2][q]); }); G.stars(12); }},
    lava: {V: 22, mus: "cos2run", ax: 5, ay: 0, lam: 120, noPl: 1, gen(G){ spread(G, 14, (z) => { const ph = G.rnd(0, 6.28); G.H("cs3_lv", z, G.rnd(-BX, BX), G.rnd(-BY * .6, BY * .6), 2.1, 1.9, {mv: (u) => [0, 5 * sn(u * .9 + ph), 0]}); }); spread(G, 12, (z) => G.H("cs3_rk5", z, G.rnd(-BX, BX), G.rnd(-BY, BY), G.rnd(1.4, 2.2))); G.stars(10); }},
    iceCanyon: {V: 24, mus: "cos2run", ax: 6, ay: 0, lam: 90, gen(G){ spread(G, 18, (z) => { const up = G.r() < .5 ? 1 : -1, sc = G.rnd(1.2, 1.8); G.H("cs3_ice", z, G.rnd(-BX, BX), up * G.rnd(1.2, 3.2), sc * 1.1, sc, {rx: up > 0 ? 0 : PI, off: -1.6 * sc * up}); }); spread(G, 8, (z, i) => G.RG(z, 5 * sn(i * 1.3), 2 * cs(i * .9), 3.2)); G.stars(8); }},
    bazaar: {V: 17, mus: "cosmo", ax: 5, ay: 1, lam: 120, gen(G){ spread(G, 20, (z) => G.H("cs3_stall", z, G.rnd(-BX * 1.1, BX * 1.1), G.rnd(-BY * 1.1, BY * 1.1), 2.4, 1.6, {yaw: G.rnd(-.4, .4), fixYaw: 1})); G.stars(14); }},
    meteors: {V: 27, mus: "cos2run", ax: 0, ay: 0, lam: 100, gen(G){ spread(G, 64, (z) => G.H(rk(G), z, G.rnd(-BX * 1.3, BX * 1.3), G.rnd(-BY * 1.3, BY * 1.3), G.rnd(1, 2.4), 0, {vz: -G.rnd(8, 18)}), 100, G.Z + 600); G.stars(10); }},
    parade: {V: 15, mus: "cosmo", ax: 4, ay: 1, lam: 140, gen(G){ spread(G, 18, (z) => G.H("cs3_g_balloons", z, G.rnd(-BX * 1.1, BX * 1.1), G.rnd(-BY, BY * .8), 1.9, 2.2)); spread(G, 6, (z, i) => G.RG(z, 4 * sn(i * 1.7), 2 * cs(i), 3.2)); G.stars(10); }},
    station: {V: 22, mus: "cosmo", ax: 0, ay: 0, lam: 100, st: 1, gen(G){ const bz = G.Z * .86; for(let i = 0; i < 12; i++) G.RG(100 + i * (bz - 130) / 12, 0, 0, 5.5 - i * .18); spread(G, 8, (z) => { const ph = G.rnd(0, 6.28); G.H("cs3_drone", z, 0, 0, 1.1, 1.1, {mv: (u) => [5 * sn(u * .9 + ph), 3 * cs(u * .9 + ph), 0]}); }, 100, bz - 40); G.stars(6, 100, bz - 40); }},
    sun: {V: 24, mus: "cos2run", ax: 3, ay: 0, lam: 100, noPl: 1, gen(G){ spread(G, 16, (z) => { const ph = G.rnd(0, 6.28); G.H("cs3_lv", z, G.rnd(-BX, BX), G.rnd(-BY * .6, BY * .6), 1.5, 1.4, {mv: (u) => [0, 5 * sn(u * 1.1 + ph), 0]}); }); G.stars(10); }},
    garden: {V: 14, mus: "cosmo", ax: 5, ay: 2, lam: 120, gen(G){ spread(G, 20, (z) => G.H("cs3_flower", z, G.rnd(-BX * 1.1, BX * 1.1), G.rnd(-BY * .8, BY * .8), 2.4, 2.4, {fixYaw: 1, yaw: G.rnd(0, 6.28)})); G.stars(14); }}
};
const bhz = (S) => S.Z * .55;
const cxf = (S, z) => S.K.bh ? -18 * Math.exp(-(((z - bhz(S)) / 200) ** 2)) : S.K.ax * sn(z / S.K.lam);
const cyf = (S, z) => S.K.ay * sn(z / (S.K.lam * 1.3) + 1);
const pos3 = (S, z, lx, ly) => [SP[0] + cxf(S, z) - lx, cyf(S, z) + ly, SP[1] + z];   // lx は「がめんの みぎが ＋」（せかいの x は ひだりが ＋ なので ひく）

function genScene(id, K, egg){
    const r = rng2(id * 977 + 31), rnd = (a, b) => a + (b - a) * r(), V = K.V, Z = V * 54, o = [];
    const G = {r, rnd, Z, V, o, egg,
        H(m, z, lx, ly, rad, sc, ex){ o.push(Object.assign({t: "hz", m, z, lx, ly, r: rad * .9, sc: sc || rad, yaw: r() * TAU, rx: r() * TAU, sp: rnd(-1, 1)}, ex)); },
        S(z, lx, ly){ /* ★は なくした（2026-12-05） */ },
        RG(z, lx, ly, rad){ o.push({t: "ring", z, lx, ly, r: rad || 3.4}); },
        GT(z, lx, ly){ o.push({t: "gate", z, lx, ly, r: 2.2}); },
        stars(){ /* ★は なくした */ }
    };
    K.gen(G); o.sort((a, b) => a.z - b.z); return {o, Z};
}
// ほしの かけらは 1つ＝1てん、 わっか・ゲートは 3てん
const posOf = (o, u) => { let lx = o.lx, ly = o.ly, z = o.z; if(o.mv){ const d = o.mv(u); lx += d[0]; ly += d[1]; z += d[2]; } if(o.vz) z += o.vz * u; return [lx, ly, z]; };

// ---------- 場面ごとの うしろの けしき（z＝ふねの いち）----------
const glow = (D, p, w, c, a, h) => D.push({s: "glow", x: p[0], y: p[1], z: p[2], w, h: h || w, c, a});
const mdl = (D, m, p, sc, yaw, rx) => D.push({m, x: p[0], y: p[1], z: p[2], yaw: yaw || 0, rx: rx || 0, sx: sc, sy: sc, sz: sc});
const wrapz = (z, i, per, span) => z + ((((i * per - z) % span) + span) % span) - 10;     // ふねの まわりを ぐるぐる するだけの ならび
const BG = {
    ring(D, S, z, Tm){ for(let i = 0; i < 90; i++){ const zz = wrapz(z, i, 29.3, 440), sd = i % 2 ? 1 : -1, x = sd * (26 + (i * 7.1) % 62), p = pos3(S, zz, x, -22 + (i % 5) * 2.4); glow(D, p, 2.6, i % 3 ? S.pal.c1 : S.pal.c2, .7); if(i % 9 === 0) mdl(D, "cs3_rk" + (i % 6), p, 2.2, i, i * .3); } },
    nebula(D, S, z, Tm){ for(let i = 0; i < 26; i++){ const zz = wrapz(z, i, 41.7, 520), sd = i % 2 ? 1 : -1; glow(D, pos3(S, zz, sd * (30 + (i * 13) % 90), -50 + (i * 17) % 100), 60 + (i * 7) % 50, i % 2 ? S.pal.c1 : S.pal.c2, .1 + .01 * (i % 6)); } },
    comet(D, S, z, Tm){ const hz = z + 170 + 14 * sn(Tm * .7), h = pos3(S, hz, 2 * sn(Tm * .5), 1.4); mdl(D, "cs3_rk2", h, 5, Tm * .3, Tm * .2); glow(D, h, 30, [1, 1, 1], .8); glow(D, h, 70, S.pal.c1, .25); for(let i = 0; i < 42; i++){ const t = pos3(S, hz - 4 - i * 3.6, 2 * sn(Tm * .5 + i * .06) + 1.5 * sn(i * .3), 1.4 + .8 * cs(i * .25 + Tm)); glow(D, t, Math.max(3, 14 - i * .26), i % 2 ? S.pal.c1 : [1, 1, 1], .5 * (1 - i / 44)); } },
    dogfight(D, S, z, Tm){ for(let i = 0; i < 4; i++){ const sd = i % 2 ? 1 : -1, zz = z + 30 + i * 22 + 10 * sn(Tm * .4 + i); mdl(D, "cs2_star", pos3(S, zz, sd * (14 + i * 2.5), (i - 1.5) * 3.6 + 2 * sn(Tm * .5 + i)), 2.8, 0); } for(let i = 0; i < 10; i++){ const ph = (Tm * .9 + i * .37) % 1, a = pos3(S, z + 150, sn(i * 2.1) * 20, cs(i * 1.7) * 6), b = pos3(S, z + 4, sn(i * 1.3) * 4, cs(i * 2.3) * 2); glow(D, [lerp(a[0], b[0], ph), lerp(a[1], b[1], ph), lerp(a[2], b[2], ph)], 2, [1, .3, .2], .8); } },
    trench(D, S, z, Tm){ for(let i = 0; i < 40; i++){ const zz = wrapz(z, i, 10, 420); for(const sd of [-1, 1]){ const p = pos3(S, zz, sd * (BX + 8), -13); mdl(D, "cs3_wall", p, 1, sd > 0 ? 0 : PI); } if(i % 4 === 0) glow(D, pos3(S, zz, 0, BY + 3), 1.8, S.pal.c2, .8); } },
    gates(D, S, z, Tm){ for(let i = 0; i < 30; i++){ const zz = wrapz(z, i, 14, 420); for(const sd of [-1, 1]) glow(D, pos3(S, zz, sd * (BX + 2.4), -BY - 1.2), .8, S.pal.c1, .8); } },
    wormhole(D, S, z, Tm){ for(let i = 0; i < 30; i++){ const zz = wrapz(z, i, 14, 430); mdl(D, "cs3_ring", pos3(S, zz, 0, 0), 11, 0, 0); if(i % 2) glow(D, pos3(S, zz, 0, 0), 2.4, S.pal.c1, .2, 24); } for(let i = 0; i < 40; i++){ const a = Tm * 1.3 + i * .6, zz = z + 8 + ((i * 11 + Tm * 70) % 260); glow(D, pos3(S, zz, cs(a) * 9, sn(a) * 9), 1.1, i % 2 ? S.pal.c1 : S.pal.c2, .8); } },
    blackhole(D, S, z, Tm){ const b = pos3(S, bhz(S), 40, 0); mdl(D, "cs3_bh", b, 14); glow(D, b, 80, [1, 1, 1], .06); for(let i = 0; i < 90; i++){ const a = Tm * .6 + i * .07, rr = 20 + (i * 3) % 14; glow(D, [b[0] + cs(a) * rr, b[1] + sn(a) * rr * .25 + sn(a * 2) * 1.5, b[2] + sn(a) * rr * .6], 3.4, i % 2 ? S.pal.c1 : S.pal.c2, .8); } },
    junkyard(D, S, z, Tm){ for(let i = 0; i < 6; i++){ const zz = wrapz(z, i, 71, 440), sd = i % 2 ? 1 : -1; mdl(D, i % 2 ? "cs3_wreck" : "cs2_crate", pos3(S, zz, sd * (30 + i * 4), -6 + (i % 3) * 5), 12 - (i % 2) * 6, i, i * .4); } for(let i = 0; i < 16; i++) if(sn(Tm * 7 + i * 3.1) > .5) glow(D, pos3(S, wrapz(z, i, 37, 260), sn(i * 5) * 9, cs(i * 7) * 5), 1.6, [1, .8, .3], .9); },
    whales(D, S, z, Tm){ for(let i = 0; i < 7; i++){ const zz = wrapz(z, i, 67, 440), sd = i % 2 ? 1 : -1; mdl(D, "cs3_whale", pos3(S, zz + 6 * sn(Tm * .3 + i), sd * (16 + (i * 5) % 14), -3 + (i * 3) % 8 + 1.2 * sn(Tm * .5 + i)), 5 + (i % 3) * 2, 0, .05 * sn(Tm * .7 + i)); } for(let i = 0; i < 40; i++){ const ph = (Tm * .25 + i * .31) % 1; glow(D, pos3(S, wrapz(z, i, 23, 400), sn(i * 4) * 18, -20 + ph * 40), 1.3, [.8, .95, 1], .5 * (1 - Math.abs(ph - .5) * 2)); } },
    candy(D, S, z, Tm){ for(let i = 0; i < 8; i++){ const zz = wrapz(z, i, 53, 440), sd = i % 2 ? 1 : -1; mdl(D, "cs3_pop", pos3(S, zz, sd * (20 + (i * 3) % 12), (i % 4) * 3 - 3), 4.5, i, 0); } for(let i = 0; i < 90; i++){ const ph = (Tm * .3 + i * .13) % 1; glow(D, pos3(S, wrapz(z, i, 13.7, 420), sn(i * 6) * 20, 14 - ph * 28), .7, [[1, .5, .7], [1, .9, .4], [.5, .9, 1], [.6, 1, .6]][i % 4], .8); } },
    lava(D, S, z, Tm){ const c = pos3(S, z + 300, 0, -280); mdl(D, "cs3_lv", c, 220); glow(D, c, 900, [1, .4, .1], .2); for(let i = 0; i < 40; i++){ const ph = (Tm * .35 + i * .17) % 1; glow(D, pos3(S, wrapz(z, i, 17, 380), sn(i * 3) * 22, -22 + ph * 20), 1.6, S.pal.c2, .8 * (1 - ph)); } },
    iceCanyon(D, S, z, Tm){ for(let i = 0; i < 28; i++){ const zz = wrapz(z, i, 15, 420), sd = i % 2 ? 1 : -1, up = (i >> 1) % 2 ? 1 : -1; mdl(D, "cs3_ice", pos3(S, zz, sd * (BX + 5 + (i % 3) * 2), -13 * up - (up > 0 ? 0 : -6.4)), 3 + (i % 3), 0, up > 0 ? 0 : PI); } for(let i = 0; i < 40; i++) glow(D, pos3(S, wrapz(z, i, 11, 300), sn(i * 4) * 12, cs(i * 7) * 7), .5, [.9, 1, 1], .6 * (.6 + .4 * sn(Tm * 3 + i))); },
    bazaar(D, S, z, Tm){ for(let i = 0; i < 12; i++){ const zz = wrapz(z, i, 31, 440); for(let k = -3; k <= 3; k++) glow(D, pos3(S, zz, k * 3.4, BY + 4.5 - Math.abs(k) * .3), 1.1, k % 2 ? [1, .8, .4] : [1, .5, .4], .85 + .1 * sn(Tm * 4 + i * k)); } for(let i = 0; i < 6; i++){ const sd = i % 2 ? 1 : -1; mdl(D, "cs3_stall", pos3(S, wrapz(z, i, 79, 440), sd * 24, -4 + (i % 2) * 4), 2.2, 0, 0); } },
    parade(D, S, z, Tm){ for(let i = 0; i < 14; i++){ const sd = i % 2 ? 1 : -1, rel = ((((i * 31 + 120 - .4 * S.V * Tm) % 420) + 420) % 420) - 10; mdl(D, "cs3_float", pos3(S, z + rel, sd * (BX + 7), -3 + (i % 3)), 2.6, sd > 0 ? PI / 2 : -PI / 2, 0); } for(let i = 0; i < 70; i++){ const ph = (Tm * .35 + i * .21) % 1; glow(D, pos3(S, wrapz(z, i, 9.3, 320), sn(i * 9) * 18, 12 - ph * 24), .6, [[1, .4, .5], [1, .9, .3], [.4, .8, 1], [.6, 1, .5]][i % 4], .9); } },
    station(D, S, z, Tm){ const b = pos3(S, S.Z * .86, 0, -80); mdl(D, "cs3_station", b, 20, 0, 0);   /* 2026-12-23：まんなかを 通ると 中心の 球に めりこんで 画面が 一色に なる → 中心の 上 80m を とおる */ glow(D, b, 120, S.pal.c1, .18); for(let i = 0; i < 24; i++){ const a = i / 24 * TAU + Tm * .2; glow(D, [b[0] + cs(a) * 140, b[1] + sn(a) * 140, b[2] - 6], 6, i % 2 ? S.pal.c1 : S.pal.c2, .8); } },
    sun(D, S, z, Tm){ const c = pos3(S, S.Z + 400, 0, 0);   /* 2026-12-23：260 では おわりに 太陽の 中へ 入り、画面が 一色に なっていた */ mdl(D, "cs3_lv", c, 120, Tm * .05, 0); glow(D, c, 560, [1, .9, .6], .5); glow(D, c, 1100, [1, .6, .2], .18); for(let i = 0; i < 40; i++){ const a = Tm * .3 + i * .157, pul = 1 + .15 * sn(Tm * 2 + i); glow(D, [c[0] + cs(a) * 130 * pul, c[1] + sn(a) * 130 * pul, c[2] - 20], 16, S.pal.c2, .6); } },
    garden(D, S, z, Tm){ for(let i = 0; i < 14; i++){ const zz = wrapz(z, i, 31, 440), sd = i % 2 ? 1 : -1; mdl(D, "cs3_flower", pos3(S, zz, sd * (BX + 8 + (i * 3) % 9), -1 + (i % 4) * 2), 5 + (i % 4) * 1.6, i * .7, 0); } for(let i = 0; i < 80; i++){ const ph = (Tm * .2 + i * .11) % 1; glow(D, pos3(S, wrapz(z, i, 12.3, 380), sn(i * 8) * 20, -10 + ph * 20), .55, [1, .9, .4], .8); } }
};

// ---------- そらの みせもの（5しゅ）・いろの くも・きらきら・バースト：場面ごとに ひとめで ちがいが わかる ように ----------
const dirP = (E, a, e, r) => [E[0] + r * sn(a) * cs(e), E[1] + r * sn(e), E[2] + r * cs(a) * cs(e)];
function skyShow(D, S, E, Tm){
    // 注意：えんじんの ひかり（glow）は とおすぎると（およそ 800 より さき）えがかれない ので、 おおきさも きょりも 0.62ばいに して つかう
    const SR = .62, AB = 1.8, r = rng2(S.id * 131 + 7), c1 = S.pal.c1, c2 = S.pal.c2, cm = mix3(c1, c2, .5), st = S.sky, sgn = r() < .5 ? -1 : 1, ba = sgn * (.3 + r() * .35), be = .2 + r() * .22, W = [1, 1, 1];
    const gl = (p, w, c, a, h) => glow(D, p, w * SR, c, Math.min(.95, a * AB), (h || w) * SR), dp = (a, e, rad) => dirP(E, a, e, rad * SR), of = (p, dx, dy, dz) => [p[0] + dx * SR, p[1] + dy * SR, p[2] + (dz || 0) * SR];
    // いろの くも（星雲）：どの 場面にも。 おおきく ゆっくり うごく
    for(let i = 0; i < 22; i++){ const a = r() * TAU + Tm * .006, e = (r() - .3) * 1.25, rr = 800 + r() * 200, sz = 520 + r() * 520, q = r(), col = q < .38 ? c1 : q < .76 ? c2 : cm, al = (.15 + .13 * r()) * (.75 + .25 * sn(Tm * .35 + i * 1.7)), hh = sz * (.5 + r() * .5); gl(dp(a, e, rr), sz, col, al, hh); }
    if(st === 0){          // オーロラ：よこに ながれる ひかりの カーテン
        for(let j = 0; j < 46; j++){ const k = j / 45, a = (k - .5) * 2.7 + .22 * sn(Tm * .15), e = .22 + .2 * sn(k * 6 + Tm * .5), col = mix3(c1, c2, (sn(k * 3 + Tm * .3) + 1) / 2); gl(dp(a, e, 740), 70, col, .36 + .18 * sn(Tm * 1.1 + j * .6), 380 + 100 * sn(j * .9 + Tm)); gl(dp(a + .03, e + .1, 760), 34, W, .2 + .12 * sn(Tm * 1.7 + j), 250 + 70 * sn(j + Tm * .8)); }
    } else if(st === 1){   // おおきな たいよう：まぶしい ひかりの すじ（クロスフレア）と ひかりの つぶ
        const sp = dp(ba, be, 900);
        gl(sp, 260, W, .95); gl(sp, 620, c2, .6); gl(sp, 1400, c1, .26); gl(sp, 2200, c2, .45, 62 + 16 * sn(Tm * 2)); gl(sp, 62 + 16 * sn(Tm * 2.3), c2, .45, 2200);
        for(let k = 0; k < 12; k++){ const b = k * TAU / 12 + Tm * .06; for(let m = 1; m <= 7; m++) gl(of(sp, cs(b) * m * 78, sn(b) * m * 78), 54 - m * 5, k % 2 ? c1 : c2, .4 - m * .04); }
        for(let i = 0; i < 6; i++) gl(dp(-ba * (.25 + i * .2), -be * (.3 + i * .3) + .05, 870), 70 + i * 28, i % 2 ? c1 : c2, .26);
    } else if(st === 2){   // リングの わくせい：ひかりの つぶで できた おおきな リングと、 ながれぼし
        const pc = dp(ba, be + .08, 900), tilt = .22 + .1 * sn(Tm * .1);
        gl(pc, 340, c1, .7); gl(of(pc, -44, 44, -10), 170, W, .5); gl(pc, 900, c2, .24);
        for(let i = 0; i < 84; i++){ const b = i / 84 * TAU + Tm * .12; gl(of(pc, cs(b) * 460, sn(b) * 460 * tilt, sn(b) * 60), 32 + (i % 3) * 12, i % 2 ? c1 : c2, .7); }
        for(let k = 0; k < 7; k++){ const ph = (Tm * .32 + k * .29) % 1, a0 = (k - 3) * .34 + .1 * sn(k * 3), hp = dp(a0, .5 - ph * .26, 780), dx = cs(.5), dy = -sn(.5), fade = sn(clamp(ph, 0, 1) * PI); for(let m = 0; m < 12; m++) gl(of(hp, m * 24 * dx, m * 24 * dy), 28 - m * 1.8, m < 2 ? W : c1, .9 * (1 - m / 12) * fade); }
    } else if(st === 3){   // いなずま あらし：ときどき おおきな いなずまが はしる
        const ep = Math.floor(Tm / 2.6), ph = (Tm - ep * 2.6) / .42, rr = rng2(ep * 77 + S.id);
        for(let i = 0; i < 10; i++) gl(dp((i - 4.5) * .3 + .1 * sn(Tm * .5 + i), .36 + .2 * sn(i * 2 + Tm * .4), 780), 300 + 50 * sn(i + Tm), c1, .26 + .14 * sn(Tm * 1.6 + i), 220);
        if(ph < 1 && rr() < .75){ const a0 = (rr() - .5) * 2.2, fl = 1 - ph; let a = a0; gl(dp(a0, .6, 760), 1200, c1, .5 * fl, 800);
            for(let i = 0; i < 16; i++){ a += (rr() - .5) * .07; const e = .8 - i * .055; gl(dp(a, e, 760), 34, W, 1 * fl); gl(dp(a, e, 760), 120, c1, .55 * fl); } }
    } else {               // うずまき ぎんが：ひかりの うでが ぐるぐる まわる
        const gc = dp(ba, be + .1, 900);
        gl(gc, 340, W, .85); gl(gc, 780, c2, .42); gl(gc, 1300, c1, .24);
        for(let arm = 0; arm < 3; arm++) for(let i = 0; i < 64; i++){ const t = i / 64, ang = t * 4 + arm * TAU / 3 + Tm * .13, rad = 50 + t * 440; gl(of(gc, cs(ang) * rad, sn(ang) * rad * .5, sn(ang) * rad * .2), 22 + (1 - t) * 40, mix3(c2, c1, t), .6 * (1 - t * .55)); }
    }
}
// 船の まわりを ながれる きらきら（いろつきの ほしくず）
function motes(D, S, R, E, Tm, z){
    const c1 = S.pal.c1, c2 = S.pal.c2, k = R.boost > 0 ? 1.8 : 1;
    for(let i = 0; i < 56; i++){ const zz = wrapz(z, i, 3.3, 190), a = i * 2.399 + Tm * .2, rr = 3 + (i % 9) * 1.3, tw = .6 + .4 * sn(Tm * 6 + i * 1.3), p = pos3(S, zz, cs(a) * rr, sn(a) * rr * .65), col = i % 3 === 0 ? [1, 1, 1] : i % 3 === 1 ? c1 : c2; D.push({s: "star", x: p[0], y: p[1], z: p[2], w: (.4 + (i % 4) * .18) * tw, h: (.4 + (i % 4) * .18) * tw, c: col, a: .85}); glow(D, p, .9 * k, col, .35 * tw, .9 * k * (1 + (k > 1 ? 5 : 0))); }
}
// ひかりの バースト（ふねの いち に ついてくる）
function fxAdd(R, T, lx, ly, dz, c, n, big){ R.fxs.push({t: T, lx, ly, dz, c, n, big}); if(R.fxs.length > 12) R.fxs.shift(); }
function bursts(D, S, R, Tm, z){
    for(const f of R.fxs){
        const k = (Tm - f.t) / 1.25; if(!(k >= 0 && k < 1)) continue; const b = pos3(S, z + f.dz + 16 * k, f.lx, f.ly), fd = 1 - k;
        glow(D, b, 2 + k * 12 * f.big, f.c, .6 * fd * fd); glow(D, b, 1 + k * 26 * f.big, [1, 1, 1], .25 * fd * fd * fd);
        for(let i = 0; i < f.n; i++){ const a = i * 2.399 + f.t, sp = (2.2 + (i % 6) * 1.2) * f.big, rr = sp * k * 3.2; glow(D, [b[0] - cs(a) * rr, b[1] + sn(a) * rr * .8 - 3.2 * k * k, b[2] + ((i % 5) - 2) * k * 1.4], .6 * f.big * fd + .18, i % 3 ? f.c : [1, 1, 1], .95 * fd); }
    }
}

// ---------- ひょうじ（ふねの いち・ドロイド・ほしのたまご・ワープ）----------
const PIC = {cs3_pl0: ["cos_planet_a", 2, "center"], cs3_pl1: ["cos_planet_b", 2, "center"], cs3_pl2: ["cos_planet_c", 2, "center"], cs2_pico: ["cos_pico", 1.3, "center"], cs2_star: ["cos_starship", 3.8, "center"], cs2_dart: ["cos_dart", 4.2, "center"]};
function picSwap(R, D){
    const egg = ["cos_egg_a", "cos_egg_b", "cos_egg_c"][R.egg || 0];
    for(let i = 0; i < D.length; i++){
        const e = D[i]; if(!e.m) continue; const q = e.m === "cs2_egg" ? [egg, 1.9, "center"] : PIC[e.m]; if(!q || !spriteReady(q[0])) continue;
        const nat = spriteImage(q[0], "f").img.naturalHeight || 256, h = q[1] * (e.sy || e.sx || 1), ss = h * 256 / nat;
        D[i] = {m: e.m, p: q[0], x: e.x, y: q[2] === "center" ? e.y - h / 2 : e.y, z: e.z, yaw: e.yaw, ss, ns: q[2] === "center" ? 1 : 0};
    }
}
const eyeOf = (R) => { const S = R.S, z = R.z; return [SP[0] + cxf(S, z) - R.px, cyf(S, z) + R.py + .35, SP[1] + z]; };
// 乗り物（操縦席）を つきぬける いんせきなどは、手前で 左右上下に それて 通る（当たりの 判定・音・ゆれは そのまま。2026-12-23）
// HZR＝模型の はんぶんの 大きさ（大きさ1の とき [よこ, たて]）。いんせきは [1.2, 1.1]
const HZR = {cs3_ice: [.8, 1.6], cs3_crys: [.7, 1.3], cs3_pop: [.9, 1.3], cs3_wreck: [2.2, 1.8], cs3_stall: [1.6, 1.2], cs3_flower: [1.6, 1.8], cs3_drone: [1, .6], cs2_dart: [3.2, .9], cs2_crate: [.8, 1.2], cs3_g_balloons: [.9, 1.4], cs3_whale: [1.4, .9]};
function clearHz(R, o, p, dz){
    if(dz > 18 || dz < -5) return p;
    const tall = o.vert || o.m === "cs3_flower";   // 花は くきが 下へ 長いので、上下には 逃がさず 左右へ
    const h = HZR[o.m] || [1.2, 1.1], nx = o.vert ? 2 : h[0] * o.sc + 1.35, ny = h[1] * o.sc + 1.15, dx = p[0] - R.px, dy = tall ? 0 : p[1] - R.py;
    if(!o.du){ const l = Math.hypot(dx, dy); o.du = tall ? [dx < 0 ? -1 : 1, 0] : l > .4 ? [dx / l, dy / l] : [o.sp < 0 ? -.9 : .9, .44]; }
    const [ux, uy] = o.du, A = (ux / nx) ** 2 + (uy / ny) ** 2, Bq = 2 * (dx * ux / (nx * nx) + dy * uy / (ny * ny)), C = (dx / nx) ** 2 + (dy / ny) ** 2 - 1;
    if(C >= 0) return p;
    const tt = (-Bq + Math.sqrt(Bq * Bq - 4 * A * C)) / (2 * A), k = clamp((18 - dz) / 10, 0, 1), kk = k * k * (3 - 2 * k);
    return [p[0] + ux * tt * kk, p[1] + uy * tt * kk, p[2]];
}
// リングや 門の ふちが 目の前を つきぬけて 画面が 一色に ならない ように、ふちに かかる ときだけ 中か 外へ そっと よせる（当たり・取った 判定は そのまま。2026-12-23）
function clearRim(R, o, p, dz){
    if(dz > 18 || dz < -5) return p;
    const gate = o.t === "gate", r = gate ? 2 : o.r, m = gate ? 1.36 : r * .1 + 1.0, dx = p[0] - R.px, dy = gate ? 0 : p[1] - R.py - .35, d = Math.hypot(dx, dy) || .01;
    if(!o.side) o.side = d <= r ? -1 : 1;
    const gap = o.side < 0 ? d - (r - m) : (r + m) - d; if(gap <= 0) return p;
    const k = clamp((18 - dz) / 10, 0, 1), s = gap * k * k * (3 - 2 * k) * o.side;
    return [p[0] + dx / d * s, p[1] + dy / d * s, p[2]];
}
function dynAll(g, R, D){
    const S = R.S; if(!S) return;
    const Tm = g.t, u = R.u, z = R.z, E = eyeOf(R), warp = u < 3.4 ? 1 - u / 3.4 : (u > 55.6 && !S.last ? (u - 55.6) / 4.4 : 0), cap = R.cap && g.t < R.cap.until ? R.cap.who : "", I = R.i;
    // ほしぞら
    for(let i = 0; i < 150; i++){ const r = rng2(i * 7 + 3 + R.si * 13), th = r() * TAU, ph = Math.acos(1 - 2 * r()), tw = .55 + .45 * sn(Tm * 1.3 + i), q = r(); glow(D, [E[0] + 800 * sn(ph) * cs(th), E[1] + 800 * cs(ph), E[2] + 800 * sn(ph) * sn(th)], 4 + r() * 5, q > .85 ? [1, .8, .6] : q > .6 ? [.7, .85, 1] : [1, 1, 1], .95 * tw); }
    // わくせい（とおくの けしき）
    if(S.pl >= 0 && !S.K.noPl){ const t = S.pl % 4, sd = S.side, pp = [E[0] + sd * 240, E[1] + 40 + (S.pl % 3) * 18, E[2] + 900]; if(t < 3) D.push({m: "cs3_pl" + t, x: pp[0], y: pp[1], z: pp[2], yaw: Tm * .01, rx: .25, sx: 150, sy: 150, sz: 150}); else mdl(D, "cs3_planet", pp, 120, Tm * .02, .5); glow(D, [pp[0], pp[1], pp[2] - 120], 520, S.pal.c1, .14); }
    // そらの みせもの（5しゅ）＋ いろの くも ＋ きらきら
    skyShow(D, S, E, Tm); motes(D, S, R, E, Tm, z);
    // ほしぼこり（はやさの ながれ）
    for(let i = 0; i < 70; i++){ const zz = wrapz(z, i, 6.1, 260), a = i * 2.39; glow(D, pos3(S, zz, cs(a) * (6 + (i % 7)), sn(a) * (3.5 + (i % 5) * .8)), .32, [.85, .9, 1], .5 + (warp > 0 ? .4 : 0), .32 * (1 + warp * 14)); }
    // けしき・ぶつかる もの・あつめる もの
    if(BG[S.kind]) BG[S.kind](D, S, z, Tm);
    for(const o of S.o){
        const p = posOf(o, u), dz = p[2] - z; if(dz < -26 || dz > 520) continue; const f = dz > 470 ? ease((520 - dz) / 50) : 1, q = o.t === "hz" ? clearHz(R, o, p, dz) : o.t === "ring" || o.t === "gate" ? clearRim(R, o, p, dz) : p, w = pos3(S, q[2], q[0], q[1]);
        if(o.t === "hz"){ if(o.vert){ D.push({m: o.m, x: w[0], y: cyf(S, p[2]) - 4, z: w[2], yaw: 0, sx: f, sy: f, sz: f}); continue; } const off = o.off || 0, sc = o.sc * f; D.push({m: o.m, x: w[0], y: w[1] + off, z: w[2], yaw: o.fixYaw ? o.yaw : o.yaw + Tm * o.sp * .4, rx: o.fixYaw ? (o.rx || 0) * (o.m === "cs3_ice" ? 1 : 0) : o.rx + Tm * o.sp * .3, sx: sc, sy: sc, sz: sc}); if(o.m === "cs3_lv" || o.m === "cs3_pop") glow(D, w, o.r * 4, o.m === "cs3_lv" ? [1, .5, .15] : [1, .5, .8], .3); }
        else if(o.t === "ring"){ if(o.got) continue; mdl(D, "cs3_ring", w, o.r * f, 0, 0); glow(D, w, o.r * 2.4 * f, [1, .9, .5], .12); }
        else if(o.t === "gate"){ if(o.got) continue; mdl(D, "cs3_gate", [w[0], w[1] - .5, w[2]], f, 0, 0); glow(D, [w[0], w[1] + 2.1, w[2]], 3 * f, [1, .9, .5], .3); }
    }
    bursts(D, S, R, Tm, z);
    // ギャグの もの（セリフに あわせて ふねの よこを ひゅーんと とおる）
    const gp = (u - S.tg) / 4.4; if(gp > -.45 && gp < 1.15){ const rel = 70 - 38 * (u - S.tg), sd = S.gside, sm = ease(clamp((u - S.tg) / 2.2, 0, 1)), q = [R.px + sd * lerp(7.5, 3.2, sm), R.py + 1.4 + .7 * sn(Tm * 3), z + rel], w = pos3(S, q[2], q[0], q[1]), sc = 3.3; D.push({m: "cs3_g_" + S.gag, x: w[0], y: w[1], z: w[2], yaw: Tm * 2.2, rx: Tm * 1.7, sx: sc, sy: sc, sz: sc}); glow(D, w, 7, S.pal.c2, .35); if(((Tm * 8) | 0) % 2){ if(R.mode === "egg") glow(D, [w[0] + 1.2, w[1] + 1.4, w[2]], 2.2, [1, 1, .8], .7); else D.push({s: "star", x: w[0] + 1.2, y: w[1] + 1.4, z: w[2], w: 1.6, h: 1.6, c: [1, 1, .8], a: .9}); } }
    // ワープの すじ
    if(warp > 0){ for(let i = 0; i < 90; i++){ const a = i * 2.399, rr = 3 + (i % 9) * 1.4, p0 = ((Tm * 90 + i * 17) % 320); for(let k = 0; k < 4; k++) glow(D, [E[0] + cs(a) * rr, E[1] + sn(a) * rr, E[2] + p0 - k * 5], 1.1, k % 2 ? S.pal.c1 : [1, 1, 1], (.9 - k * .15) * Math.min(1, warp * 1.6), 1.1); } }
    // コックピット：つくえ・ドロイド・ピコ（ふねの じくに くっついている）
    const asp = (typeof window !== "undefined" ? window.innerWidth / Math.max(1, window.innerHeight) : 1.6), fovR = R.fov * PI / 180, tv = Math.tan(fovR / 2), th = tv * asp, d = DASH_Z, xo = clamp(d * th * .6, .5, 1.3), yb = E[1] - d * tv * (R.cabOn !== false ? .56 : .84),   // ポンコ／ドスコの かお が まどの したの わくに かくれない ように、きゃくしつの ときは たかめに（2026-12-20）
         sc = clamp(.42 + .08 * (asp - .5), .42, .56), tk = sn(Tm * 15) * .5 + .5, speaking = (who) => cap === who ? 1 : 0;
    const CH = R.ch || {roll: 0, pitch: 0, shake: 0}, ra = Math.max(Math.abs(Math.atan2(Math.sin(CH.roll), Math.cos(CH.roll))), Math.abs(Math.atan2(Math.sin(CH.pitch), Math.cos(CH.pitch))) * 1.3), ck = ra < .3 ? 1 : Math.max(0, 1 - (ra - .3) / .35), wob = CH.shake * .5;   // ぐるぐる ちゅうは コックピットが ふっとんで みえなくなる
    D.push({m: "cs3_dash", x: E[0], y: yb - .35, z: E[2] + d + .35, yaw: 0, sx: 1.1 * clamp(asp / 1.6, .5, 1.3) * ck, sy: ck, sz: ck});
    const poS = speaking("po"), doS = speaking("do");
    D.push({m: "cs3_po", x: E[0] + xo, y: yb + .02 + poS * .02 * tk, z: E[2] + d + .2, yaw: PI + (poS ? .25 : .12) + .05 * sn(Tm * 1.7) + wob * sn(Tm * 21), sx: sc * ck, sy: sc * (1 + poS * .04 * tk) * ck, sz: sc * ck});
    D.push({m: "cs3_do", x: E[0] - xo, y: yb + .02 + wob * .08 * Math.abs(sn(Tm * 13)), z: E[2] + d + .2, yaw: PI + (doS ? -.3 : -.15) + .04 * sn(Tm * 1.3) + wob * 1.3 * sn(Tm * 17), sx: sc * ck, sy: sc * ck, sz: sc * ck});
    const sw = R.hitSw > 0 ? R.hitSw : 0, swing = doS ? sn(Tm * 9) * .5 + .5 : 0;       // ハリセン：ドスコが しゃべる ときと ぶつかった ときに ふる
    D.push({m: "cs3_fan", x: E[0] - xo + .5 * sc, y: yb + .38 * sc, z: E[2] + d + .05 - swing * .3 * sc, yaw: PI, rx: -.4 - wob * 2.2 * Math.abs(sn(Tm * 15)) - swing * 1.3 - (R.fanT > 0 ? (R.fanT) * 1.2 : 0), sx: sc * .9 * ck, sy: sc * .9 * ck, sz: sc * .9 * ck});
    const pd = 4.2, pico = [E[0] - pd * th * .5 + .25 * sn(Tm * 1.3), E[1] + pd * tv * .5 + .12 * sn(Tm * 2.1), E[2] + pd]; D.push({m: "cs2_pico", x: pico[0], y: pico[1], z: pico[2], yaw: PI + .2 * sn(Tm), sx: .5 * ck, sy: .5 * ck, sz: .5 * ck}); glow(D, [pico[0], pico[1] - .25, pico[2]], .5, [.4, .9, 1], .6);
    if(R.mode === "egg" && !R.hatched){ const k = clamp((u - S.hatchT + 4) / 4, 0, 1) * (S.last ? 1 : 0), shake = k * .06 * sn(Tm * 40) + (R.fanT > 0 ? .035 * sn(Tm * 55) : 0), ep = [E[0], yb + .5, E[2] + d + .55];
        glow(D, ep, 2.8 + k * 2.2, S.pal.c2, .3 + .2 * sn(Tm * 3));            // たまごの オーラ（その ばしょの いろ）＋ まわる きらきら
        for(let i = 0; i < 7; i++){ const a = Tm * (1.2 + k * 2) + i * TAU / 7, rr = .55 + .1 * sn(Tm * 2 + i); D.push({s: "star", x: ep[0] + cs(a) * rr, y: ep[1] + sn(a) * rr * .45, z: ep[2] + sn(a) * .2 - .1, w: .16, h: .16, c: i % 2 ? S.pal.c1 : COLS.egg[R.egg], a: .9}); } D.push({m: "cs2_egg", x: E[0] + shake, y: yb + .25 + .04 * sn(Tm * 1.8), z: E[2] + d + .55, yaw: Tm * .7, sx: .5 * (1 + k * .25), sy: .5 * (1 + k * .25), sz: .5 * (1 + k * .25)}); glow(D, [E[0], yb + .45, E[2] + d + .5], 1.5 + k * 1.5, COLS.egg[R.egg], .45 + k * .4); }
    if(R.hatched){ const k = clamp((g.t - R.hatchedAt) / 3, 0, 1); for(let i = 0; i < 40; i++){ const a = i * 2.399 + Tm * .8, rr = 1 + k * 5 + (i % 5) * .3; D.push({s: "star", x: E[0] + cs(a) * rr, y: E[1] + sn(a * 1.3) * rr * .6, z: E[2] + d + 2 + (i % 7), w: .6 + (i % 3) * .3, h: .6 + (i % 3) * .3, c: [[1, .8, .3], [1, .5, .8], [.5, .9, 1]][i % 3], a: .9 * (1 - k * .5)}); } glow(D, [E[0], yb + .6, E[2] + d + .5], 3 + sn(Tm * 4) * .4, COLS.egg[R.egg], .6); }
}
// ---------- のりこみ まえ：かくのうこ → カウントダウン → だいはっしん → ワープ（2026-12-16）----------
function preStep(g, R, dt, inp){
    const P = R.pre, X = CS3.X; P.t += dt; const t = P.t;
    if(!P.act0 && !inp.act) P.act0 = 1; if(P.act0 && inp.act && t > 1.5){ R.skipReq = true; if(g && g._wk) g._wk.skip = true; }   // A／E の おしっぱなしで かってに とばさない
    if(R.skipReq){ R.skipReq = false; stopVoices(R); return finishPre(g, R, true); }
    for(const q of P.Q){ if(!q.f && t >= q.t){ q.f = 1; if(t - q.t < .8){ const L = X[q.k]; speak(g, R, "cs3_x_" + q.k, L[0], L[1], L[2], false, {keep: true}); } } }
    if(!P.lk && t >= P.tLock){ P.lk = 1; g.sfx("crash"); cabinShake(R.cab, .9); }
    const cn = t < P.tCount ? -1 : Math.min(5, Math.floor((t - P.tCount) / .36));   // 0〜4：5・4・3・2・1／5：しゅっぱつ！
    if(cn !== P.n){ P.n = cn; if(cn >= 0){ R.h.cnt.textContent = cn < 5 ? String(5 - cn) : "GO!"; R.h.cnt.style.transition = "none"; R.h.cnt.style.opacity = "1"; R.h.cnt.style.transform = "translate(-50%,-50%) scale(1.35)"; void R.h.cnt.offsetWidth; R.h.cnt.style.transition = "opacity .5s ease-out,transform .5s ease-out"; R.h.cnt.style.opacity = cn < 5 ? ".25" : "0"; R.h.cnt.style.transform = "translate(-50%,-50%) scale(1)"; g.sfx(cn < 5 ? "pop" : "whoosh"); } }
    if(!P.go && t >= P.tGo){ P.go = 1; g.sfx("warp"); g.sfx("whoosh"); cabinShake(R.cab, .8); }
    const sp = t < P.tGo ? 0 : clamp((t - P.tGo) / 2.2, 0, 1); P.scroll += dt * (.5 + sp * sp * 46);
    const door = clamp((t - P.tCount - .3) / 3.2, 0, 1), red = t < P.tLock - .6 ? 0 : t < P.tCount + .4 ? 1 : clamp(1 - (t - P.tCount - .4) / .8, 0, 1);
    if(sp > .2) cabinShake(R.cab, .12 + .22 * sp);
    drawHangar(R.pctx, 800, 450, {t, door, scroll: P.scroll, speed: sp, red, wave: 0});
    const wk = clamp((t - P.tWarp) / (P.dur - P.tWarp), 0, 1); if(wk > .005){ R.h.warp.style.opacity = "1"; drawWarp(R.wctx, 480, 270, ease(wk), t, [.7, .55, 1]); if(!P.wp){ P.wp = 1; g.sfx("warp"); } }
    R.h.hint.innerHTML = "<span class='xpill'>出発前…　⏩：とばす　Fn：おりる</span>"; R.h.top.innerHTML = "<span class='xpill'>🛰️ コスモ・シャトル　かくのうこ</span>";
    cabinTick(R.cab, g.t, dt, R.cap && g.t < R.cap.until ? R.cap.who : ""); capShow(R, g);
    if(t >= P.dur) finishPre(g, R, false);
}
function finishPre(g, R, skipped){
    R.pre = null; R.t = 0; R.h.pre.style.display = "none"; R.h.warp.style.opacity = "0"; R.wctx.clearRect(0, 0, 480, 270); R.h.cnt.style.display = "none"; R.h.skip.style.display = "none"; R.warpOn = 0;
    fxFlash(.3, "#e8f4ff"); g.sfx("sparkle"); cabinShake(R.cab, .6); R.h.blk.style.opacity = "0"; sceneCard(R, R.S, 0); void skipped;
}
// ---------- おわり：うちゅうこうへ ちゃくりく → ロボたちが おむかえ → きゃくしつの あかりが つく ----------
function arrStep(g, R, dt, inp){
    const A = R.arr, X = CS3.X; A.t += dt; const t = A.t, k = clamp((t - .6) / 6.6, 0, 1);
    if(!A.on){ A.on = 1; R.h.card.style.display = "none"; R.h.shk.innerHTML = ""; R.h.pre.style.display = "block"; R.h.warp.style.opacity = "0"; R.h.skip.style.display = ""; R.h.skip.textContent = "⏩ 終わる"; R.h.top.innerHTML = ""; R.h.hint.innerHTML = "<span class='xpill'>うちゅうこうに着陸…</span>"; A.v = [["ar0", 1.2], ["ar1", 7.5], ["ar2", 9.8]]; }
    if(R.skipReq){ R.skipReq = false; stopVoices(R); if(!A.end){ A.end = 1; g.endRide(true, true); } return; }
    for(const q of A.v){ if(!q[2] && t >= q[1]){ q[2] = 1; const L = X[q[0]]; speak(g, R, "cs3_x_" + q[0], L[0], L[1], L[2], false, {keep: true}); } }
    const wv = ease(clamp((t - 7.6) / 1.2, 0, 1));
    drawApproach(R.pctx, 800, 450, k, t);
    if(k > .72){ R.pctx.globalAlpha = ease((k - .72) / .28); drawHangar(R.pctx, 800, 450, {t, door: 1, scroll: 0, speed: 0, red: 0, wave: wv}); R.pctx.globalAlpha = 1; }
    if(!A.ld && t >= 7.5){ A.ld = 1; g.sfx("crash"); g.sfx("cheer"); cabinShake(R.cab, .7); cabinLit(R.cab, true); }
    R.h.blk.style.opacity = "0"; R.h.pre.style.opacity = String(clamp(t / 1.4, 0, 1));   // 最後の 場面から 着陸の けしきへ かさねて うつる（暗くしない）
    cabinTick(R.cab, g.t, dt, R.cap && g.t < R.cap.until ? R.cap.who : ""); capShow(R, g);
    if(t >= A.dur && !A.end){ A.end = 1; g.endRide(true, true); }
}
// ---------- むらさき ふねの きおく：もちもの ----------
const CSS_ID = "dfCosCss";
const CSS = "body.x-cosmo #hud #areaName{display:none}" +
    // 字幕は 画面の うえがわへ（したの ポンコ／ドスコと かさならない・ずっと はなす。2026-12-20）
    "body.x-cosmo #dfCap{top:max(54px,9vh)!important;bottom:auto!important}" +
    ".dfwash{position:absolute;inset:0;pointer-events:none;z-index:1;mix-blend-mode:screen;background:radial-gradient(ellipse 85% 70% at 50% 38%,var(--c1a) 0%,transparent 72%),radial-gradient(ellipse 60% 48% at 18% 100%,var(--c2a) 0%,transparent 72%),radial-gradient(ellipse 60% 48% at 86% 96%,var(--c1a) 0%,transparent 72%);animation:dfWash 5.5s ease-in-out infinite}" +
    "@keyframes dfWash{0%,100%{opacity:.25}50%{opacity:.62}}" +
    ".dfcard{position:absolute;left:50%;top:max(24%,142px);width:max-content;max-width:94vw;text-align:center;pointer-events:none;z-index:4;transform:translateX(-50%);animation:dfCard 3.9s cubic-bezier(.2,.9,.2,1) both}" +
    "@media (max-height:340px) and (orientation:landscape){.dfcard{top:62px!important}body.touch .xtopC{max-width:200px!important}}" +
    "@media (max-height:480px){.dfcard{top:max(26%,134px)}.dfc-nm{font-size:clamp(16px,4.6vh,30px)!important;margin-top:3px}.dfc-no{font-size:clamp(10px,3vh,15px)}}" +
    ".dfc-no{font-weight:900;font-size:clamp(12px,3.2vw,22px);letter-spacing:.32em;color:#fff;text-shadow:0 0 12px var(--c1),0 0 26px var(--c2),0 2px 0 rgba(0,0,0,.55)}" +
    ".dfc-nm{margin:6px auto 0;padding:.2em .8em;border-radius:26px;font-weight:900;font-size:clamp(19px,6.2vw,52px);line-height:1.25;color:#fff;background:linear-gradient(90deg,var(--c1a),var(--c2a));background-color:rgba(8,10,40,.55);box-shadow:0 0 28px var(--c1),0 0 70px var(--c2);text-shadow:0 3px 0 rgba(0,0,0,.5),0 0 16px #fff;border:3px solid #fff;max-width:92vw}" +
    ".dfc-sk{margin-top:8px;font-weight:800;font-size:clamp(11px,2.8vw,18px);color:#fff;text-shadow:0 0 10px var(--c2),0 2px 0 rgba(0,0,0,.6)}" +
    "@keyframes dfCard{0%{opacity:0;transform:translateX(-50%) scale(2.8) rotate(-5deg);filter:blur(12px)}13%{opacity:1;transform:translateX(-50%) scale(.92) rotate(1.5deg);filter:blur(0)}21%{transform:translateX(-50%) scale(1.05)}28%,80%{opacity:1;transform:translateX(-50%) scale(1)}100%{opacity:0;transform:translateX(-50%) scale(.92) translateY(-16px)}}" +
    ".dfshock{position:absolute;left:50%;top:48%;width:22vmin;height:22vmin;margin:-11vmin 0 0 -11vmin;border-radius:50%;border:1.1vmin solid var(--c1);box-shadow:0 0 6vmin var(--c1),inset 0 0 6vmin var(--c2);pointer-events:none;z-index:2;animation:dfShock 1.5s ease-out both}" +
    ".dfshock.d2{border-color:var(--c2);animation-delay:.22s;box-shadow:0 0 6vmin var(--c2),inset 0 0 6vmin var(--c1)}" +
    "@keyframes dfShock{0%{transform:scale(.1);opacity:0}8%{opacity:1}100%{transform:scale(7.5);opacity:0}}" +
    ".dfdot{display:inline-block;width:.78em;height:.78em;border-radius:50%;margin:0 .14em;background:var(--c);opacity:.45;vertical-align:-.06em;box-shadow:0 0 4px var(--c)}.dfdot.done{opacity:.95}.dfdot.on{opacity:1;transform:scale(1.55);box-shadow:0 0 8px var(--c),0 0 18px var(--c);animation:dfBeat .9s ease-in-out infinite}" +
    "@keyframes dfBeat{0%,100%{transform:scale(1.35)}50%{transform:scale(1.8)}}";
function ensureCss(){ if(document.getElementById(CSS_ID)) return; const s = document.createElement("style"); s.id = CSS_ID; s.textContent = CSS; document.head.appendChild(s); }

// ---------- シーンの えらびかた（ぜんぶ みつけるまで みていない ものを おおめに）----------
export function pickScenes(g, n){
    const sv = g.sv, mask = (typeof sv.cs3Seen === "string" && sv.cs3Seen.length === N_POOL) ? sv.cs3Seen : "0".repeat(N_POOL), last = Array.isArray(sv.cs3Last) ? sv.cs3Last : [];
    const out = Array.isArray(g._cs3Pick) ? g._cs3Pick.slice(0, n) : []; let guard = 0;   // テストで 決めうちの シーンが たりない ときは のこりを ふつうに えらぶ
    // おなじ ライドで おなじ「かたち」（id%20）も さける
    while(out.length < n && guard++ < 2000){
        const pool = []; for(let i = 0; i < N_POOL; i++){ if(out.includes(i) || last.includes(i) || out.some((x) => x % 20 === i % 20)) continue; const w = mask[i] === "1" ? 1 : 4; for(let k = 0; k < w; k++) pool.push(i); }
        out.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return out;
}
const voiceFile = (id, k) => "cs3_" + String(id).padStart(3, "0") + "_" + k;
// 声を ならべる：せりふの ながさに あわせて、 イントロ・6つの せりふ・ワープ／エンディング
function schedule(R, si, id, rng){
    const row = CS3.S[id], X = CS3.X, last = si === R.n - 1, out = [], add = (t, file, L, extra) => out.push(Object.assign({t, file, who: L[0], text: L[1], dur: L[2]}, extra || {}));
    let t0 = 4.8;
    if(si === 0){ let t = 1.0; for(const k of (R.mode === "egg" ? ["ei0", "ei1", "ei2"] : ["ci0", "ci1", "ci2"])){ add(t, "cs3_x_" + k, X[k]); t += X[k][2] + .5; } t0 = t + .6; }
    const d5 = row[3][5][2], lastEnd = last ? (R.mode === "egg" ? 40.5 : 43.5) : 54.2, sp = clamp((lastEnd - d5 - t0) / 5, 4.8, 6.6), ls = [];
    for(let k = 0; k < 6; k++){ ls.push(t0 + k * sp); add(ls[k], voiceFile(id, k), row[3][k], {line: k}); }
    let t = ls[5] + d5 + .6;
    if(last){
        if(R.mode === "egg"){ let hatch = 0; for(const k of ["eo0", "eo1", "eo2", "eo3", "eo4"]){ if(k === "eo3") t = Math.max(t, hatch + .6); add(t, "cs3_x_" + k, X[k]); if(k === "eo2") hatch = t + .6; t += X[k][2] + .35; } return seq(out, "eo2"); }
        for(const k of ["co0", "co1", "co2"]){ add(t, "cs3_x_" + k, X[k]); t += X[k][2] + .5; }
    } else {
        // せりふの あとの すきまは「ポンコ→ドスコ」の ちいさな おしゃべりで うめる（おなじ ものが つづかない ように）
        const NP = 16; let pi = (id * 7 + si * 3) % NP; t += .4;
        for(let c = 0; c < 2; c++){ for(let g = 0; g < NP && R.used.has("i" + pi); g++) pi = (pi + 5) % NP; const nm = "i" + String(pi).padStart(2, "0"), A = X[nm + "a"], B = X[nm + "b"]; if(!A) break; const need = A[2] + .45 + B[2]; if(t + need > 54.2) break; R.used.add("i" + pi); add(t, "cs3_x_" + nm + "a", A); add(t + A[2] + .45, "cs3_x_" + nm + "b", B); t += need + 1.1; pi = (pi + 5) % NP; }
        let wi = (rng() * 6) | 0; for(let g = 0; g < 6 && R.used.has("w" + wi); g++) wi = (wi + 1) % 6; R.used.add("w" + wi); const w = "w" + wi; add(Math.max(t, 55.0), "cs3_x_" + w, X[w], {warp: 1});
    }
    return seq(out, "");
}
// 声が かさならない ように：前の せりふが おわる（+.3びょう）まで つぎを おくらせる。 ls＝6つの せりふの 出番／hatchT＝たまごが われる 時刻
function seq(out, hatchKey){
    out.sort((a, b) => a.t - b.t); let cur = 0, hatchT = 999; const ls = [];
    for(const q of out){ if(q.t < cur) q.t = cur; cur = q.t + q.dur + .3; if(q.line !== undefined) ls[q.line] = q.t; if(hatchKey && q.file === "cs3_x_" + hatchKey) hatchT = q.t + .6; }
    return {ls, list: out, hatchT};
}

// ---------- ミッションの パターン（2026-11-30：コスモクルーズと ほしのたまごを 1つの ライドに まとめた）----------
//  かけらあつめ（★を あつめる）／たまごとどけ（さいごに ぱかーん）× 3シーン（3ぷん）／5シーン（5ぷん）＝ 4パターン。 のるたびに ランダム（ちがう パターンを えらびやすく）
export const PATS = [
    {id: "s3", mode: "cruise", n: 3, ic: "📖", name: "ものがたり フライト", story: 1},
    {id: "c3", mode: "cruise", n: 3, ic: "🛰️", name: "おおあばれ フライト"},
    {id: "e3", mode: "egg", n: 3, ic: "🥚", name: "たまごとどけ"},
    {id: "c5", mode: "cruise", n: 5, ic: "🛰️", name: "おおあばれ フライト ロング"},
    {id: "e5", mode: "egg", n: 5, ic: "🥚", name: "たまごとどけ ロング"}
];
export function pickPat(g){
    const sv = g.sv, f = g._cosPat;   // テストなどで 決めうち：g._cosPat = "e5"（IDか、パターンの オブジェクト）
    if(f){ const q = typeof f === "string" ? PATS.find((x) => x.id === f) : f; if(q) return q; }
    const seen = (typeof sv.cosPatSeen === "string" && sv.cosPatSeen.length === PATS.length) ? sv.cosPatSeen : "0".repeat(PATS.length), last = sv.cosPatLast, pool = [];
    PATS.forEach((q, i) => { if(q.id === last) return; for(let k = 0; k < (seen[i] === "1" ? 1 : 4) * (q.story ? 2 : 1); k++) pool.push(q); });
    return pool[Math.floor(Math.random() * pool.length)] || PATS[0];
}
// ものがたり フライト：3つの おはなしを じゅんばんに（まえに のった おはなしは さける）。 g._cosStory＝テストで きめうち
export function pickStory(g, R){
    const sv = g.sv, f = g._cosStory; let i = Number.isInteger(f) ? f : -1;
    if(i < 0){ const last = Number.isInteger(sv.cosStoryLast) ? sv.cosStoryLast : -1, pool = []; STORIES.forEach((_, k) => { if(k !== last) pool.push(k); }); i = pool[Math.floor(Math.random() * pool.length)]; }
    g._cosStory = null; sv.cosStoryLast = i; R.story = i; return STORIES[i].ids.slice();
}
export const cosmo = {
    build(K){ buildCosmo(K); },
    init(g, R, a){
        ensureCss(); const P = pickPat(g); g._cosPat = null; R.pat = P.id; R.n = P.n; R.mode = P.mode; R.ids = P.story ? pickStory(g, R) : pickScenes(g, R.n); g._cs3Pick = null; R.egg = Math.floor(Math.random() * 3);
        // 場面ごとに「そらの いろ」と「そらの みせもの」を ぜんぶ ちがう ものに する（ひとめで 場面が かわった ことが わかる ように）
        R.pals = []; { const used = new Set(); for(const id of R.ids){ let p = CS3.S[id][1] % PAL.length; for(let q = 0; q < PAL.length && used.has(p); q++) p = (p + 1) % PAL.length; used.add(p); R.pals.push(p); } }
        R.skies = R.ids.map((_, i) => (R.ids[0] + i * 2 + 1) % 5); R.fxs = [];
        R.t = 0; R.si = -1; R.F = {}; R.cap = null; R.hits = 0; R.newSc = 0; R.px = R.py = R.pvx = R.pvy = 0; R.z = 0; R.u = 0; R.fov = 66; R.boost = 0; R.boostCd = 0; R.shake = 0; R.fanT = 0; R.hitSw = 0; R.lastReact = -99; R.used = new Set(); R.pend = null; R.hatched = false; R.done = false; R.i = 0; R.log = [];
        stopVoices(R); const files = []; for(const id of R.ids) for(let k = 0; k < 6; k++) files.push(voiceFile(id, k)); for(const k of Object.keys(CS3.X)) files.push("cs3_x_" + k); preloadVoices(files);
        bodyOn("cosmo", true); const r = root(); clearRoot(); const egg = R.mode === "egg";
        R.h = {top: el("div", "xh xtop xtopC", "", "left:10px;top:94px;font-size:clamp(11px,min(2.6vw,3.8vh),17px)"), hint: el("div", "xh xhint", "", "left:0;right:0;bottom:1.2vh;text-align:center;font-size:clamp(10px,2.4vw,14px)")};
        r.appendChild(R.h.top); r.appendChild(R.h.hint);
        const fr = document.createElement("div"); fr.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:2;background:" + (egg ? "radial-gradient(ellipse 60% 74% at 50% 55%,rgba(0,0,0,0) 60%,rgba(255,226,150,.28) 64%,rgba(28,22,60,.82) 72%,rgba(6,8,28,.95) 100%)" : "radial-gradient(ellipse 78% 90% at 50% 54%,rgba(0,0,0,0) 60%,rgba(4,6,24,.55) 100%)"); r.appendChild(fr); R.h.frame = fr;
        const wash = document.createElement("div"); wash.className = "dfwash"; r.appendChild(wash); R.h.wash = wash;
        const shk = document.createElement("div"); r.appendChild(shk); R.h.shk = shk;
        const card = document.createElement("div"); card.className = "dfcard"; card.style.opacity = "0"; r.appendChild(card); R.h.card = card;
        const blk = document.createElement("div"); blk.style.cssText = "position:absolute;left:0;top:0;right:0;bottom:0;background:#e8f4ff;opacity:1;pointer-events:none;z-index:3"; blk.style.opacity = "0"; r.appendChild(blk); R.h.blk = blk;
        // 2026-12-16：くらい きゃくしつの わく／だいがめん（のりこみ まえの かくのうこ・ワープ・ちゃくりく）
        { const on = g.sv.cosCab !== 0; R.cab = cabinBuild(r, on);
          const pre = document.createElement("canvas"); pre.className = "dfpre"; pre.width = 800; pre.height = 450; r.insertBefore(pre, r.firstChild); R.h.pre = pre; R.pctx = pre.getContext("2d");
          const wp = document.createElement("canvas"); wp.className = "dfwarp"; wp.width = 480; wp.height = 270; r.insertBefore(wp, pre.nextSibling); R.h.warp = wp; R.wctx = wp.getContext("2d");
          const cnt = el("div", "", "", "position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-weight:900;font-size:clamp(60px,20vmin,170px);color:#fff;text-shadow:0 0 24px #7ad8ff,0 0 60px #3a8aff,0 5px 0 rgba(0,0,0,.5);pointer-events:none;z-index:3;opacity:0"); r.appendChild(cnt); R.h.cnt = cnt;
          const sk = el("div", "dfskip", "⏩ とばす"); const tk = () => { R.skipReq = true; if(g && g._wk) g._wk.skip = true; }; sk.addEventListener("click", tk); sk.addEventListener("touchstart", (e) => { tk(); e.preventDefault(); }, {passive: false}); r.appendChild(sk); R.h.skip = sk;
          const cb = el("div", "dfcabbtn", on ? "🪟 きゃくしつ：オン" : "🪟 きゃくしつ：オフ"); const tg = () => { R.cabOn = !(R.cabOn !== false); g.sv.cosCab = R.cabOn ? 1 : 0; cabinShow(R.cab, R.cabOn); cb.textContent = R.cabOn ? "🪟 きゃくしつ：オン" : "🪟 きゃくしつ：オフ"; }; R.cabOn = on;
          cb.addEventListener("click", tg); cb.addEventListener("touchstart", (e) => { tg(); e.preventDefault(); }, {passive: false}); r.appendChild(cb); R.h.cabBtn = cb;
          // のりこみ まえの かくのうこ：1・2かいめは ぜんぶ、3かいめからは「ロックから」の みじかい ばん（とばす ボタンも ある）
          const X = CS3.X, order = [["pf0", .9], ["pf1", .35], ["pf2", .3], ["pf3", .3], ["pf4", .4], ["pf5", .3], ["pf6", .5], ["pfc", .15], ["pf7", 0]], Q = []; let tt = .8;
          for(const [k, gap] of order){ Q.push({k, t: tt}); tt += X[k][2] + gap; }
          const short = (g.sv.cosPre | 0) >= 2, t0 = short ? Q[4].t - .8 : 0; if(short) for(const q of Q) if(q.t < Q[4].t - .1) q.f = 1;
          const tCount = Q[7].t, tGo = tCount + 2.0, tWarp = Q[8].t + 1.1;
          R.pre = {t: t0, Q, tLock: Q[4].t + 3.1, tCount, tGo, tWarp, dur: tWarp + 2.3, scroll: 0, sp: 0, n: -1, lk: short ? 1 : 0};
          g.sv.cosPre = (g.sv.cosPre | 0) + 1; blk.style.opacity = "0"; }
        R.A.env = "cos3_cur"; R.A.music = "cosmo"; ZONES.cos3_cur = ZONES.cos3_cur || JSON.parse(JSON.stringify(ZONES.cosspace));
        g.ui.toast(P.ic + " " + P.name + "　" + P.n + "シーンの たび、出発！", 3600);   // 画面の はばが せまくても HUD に かさならない みじかさ
        enter(g, R, 0);
    },
    update(g, R, dt, inp){
        if(R.pre){ R.t -= dt; preStep(g, R, dt, inp); return; }
        if(R.done){ arrStep(g, R, dt, inp); return; }
        const T = R.t, n = R.n, si = Math.min(n - 1, Math.floor(T / ST)); if(si !== R.si) enter(g, R, si);
        const S = R.S, u = R.u = T - si * ST, K = S.K; R.i++;
        // ---- ふねの うごき ----
        let mx = inp.mx || 0, my = inp.my || 0; if(R.auto) { const c = autopilot(R, S, u); mx = c[0]; my = c[1]; }
        // パイロットが てきとうに ハンドルを きる（じぶんで うごかしても ぐらぐら ゆれる）
        { const C = R.ch = chaosAt(S.evs, u, true); mx += C.dx * .12; my += C.dy * .08;   // パイロットの ふらふら ハンドル（ゆっくりした 横ゆれ）は やめた（2026-12-09） mx = clamp(mx, -1, 1); my = clamp(my, -1, 1);
          chaosFire(S.evs, u, (e) => thrillStart(g, R, S, e));
          if(R.pend){ if(u > R.pend.until || u > 55) R.pend = null; else if(shoutTry(g, R, S, R.pend.k)) R.pend = null; } }
        const boostNow = (inp.act && R.boostCd <= 0 && !R.auto) || (R.auto && R.boostCd <= 0 && ((u * 3) | 0) % 25 === 0 && u > 8);
        if(boostNow){ R.boost = 1.1; R.boostCd = 3; g.sfx("whoosh"); } R.boostCd = Math.max(0, R.boostCd - dt); R.boost = Math.max(0, R.boost - dt);
        const k1 = Math.min(1, dt * 6); R.pvx += (mx * 15 - R.pvx) * k1; R.pvy += (my * 10 - R.pvy) * k1; R.px = clamp(R.px + R.pvx * dt, -BX, BX); R.py = clamp(R.py + R.pvy * dt, -BY, BY); if(Math.abs(R.px) >= BX) R.pvx *= .3; if(Math.abs(R.py) >= BY) R.pvy *= .3;
        const warpIn = u < 3.4 ? 1 - u / 3.4 : 0, warpOut = (!S.last && u > 55.6) ? (u - 55.6) / 4.4 : 0;
        R.z = K.V * u * (1 + (R.boost > 0 ? .0 : 0)); R.fov = 66 + (R.boost > 0 ? 9 * Math.min(1, R.boost * 2) : 0) + warpIn * 34 + warpOut * 46;
        R.shake = Math.max(0, R.shake - dt * .12); R.hitSw = Math.max(0, R.hitSw - dt); R.fanT = Math.max(0, R.fanT - dt * 2.5);
        // ---- あつめる・ぶつかる ----
        const mag = R.boost > 0 ? 2.6 : 1, z = R.z;
        for(const o of S.o){
            if(o.got || o.hit && o.t === "hz" && u - o.hitU < 1.2) continue; const p = posOf(o, u), dz = p[2] - z; if(Math.abs(dz) > 6) continue;
            if(o.t === "ring" || o.t === "gate"){ if(Math.abs(dz) < 1.6){ const ok = o.t === "ring" ? Math.hypot(p[0] - R.px, p[1] - R.py) < o.r - .3 + (mag > 1 ? 1.4 : 0) : (Math.abs(p[0] - R.px) < 2.1 && Math.abs(p[1] - R.py) < 2.6); if(ok){ o.got = 1; g.sfx("sparkle"); fxAdd(R, g.t, R.px, R.py, 7, o.t === "ring" ? S.pal.c1 : S.pal.c2, 30, 1.25); fxFlash(.1, hex(S.pal.c1)); } } }
            else if(o.t === "hz"){ const rr = o.r + .85, near = o.vert ? Math.abs(p[0] - R.px) < rr && Math.abs(dz) < 1.4 : (Math.hypot(p[0] - R.px, p[1] - R.py) < rr && Math.abs(dz) < Math.min(rr, 2.4)); if(near){ o.hit = 1; o.hitU = u; R.hits++; cabinShake(R.cab, .8); R.shake = 0; R.fanT = .5; R.hitSw = .5; g.sfx(R.hits % 2 ? "hit" : "crash"); impactFx(g, "cosmo", "hit", {s: 1}); fxFlash(.22, "#ff9a5a"); fxAdd(R, g.t, R.px, R.py, 5, [1, .62, .3], 26, 1); react(g, R, S, u, Math.random); } }
        }
        // ---- こえ・ギャグ・こうか ----
        while(S.si < S.sched.length && u >= S.sched[S.si].t){ const q = S.sched[S.si++]; if(q.warp && u > 57) continue; speak(g, R, q.file, q.who, q.text, q.dur, false, {keep: true}); }
        if(!S.F.gag && u >= S.tg){ S.F.gag = 1; g.sfx("pop"); g.sfx("sparkle"); }
        if(S.last && R.mode === "egg" && !R.hatched && u >= S.hatchT){ R.hatched = true; R.hatchedAt = g.t; g.sfx("crash"); g.sfx("sparkle"); g.sfx("cheer"); fxFlash(1, "#fff8d0"); fxBoom("ぱかーん！", 1.4); }
        if(S.last && R.mode === "egg" && R.hatched && !S.F.h2 && g.t - R.hatchedAt > 1.2){ S.F.h2 = 1; g.sfx("cheer"); fxFlash(.5, "#ffd0f0"); }
        // みせば：場面の とちゅうで ひかりの 花火（ふねの まえに どーんと）
        const SHW = S.last ? [13.5, 31.5] : [13.5, 31.5, 47.5], sh = S.F.sh || 0;
        if(sh < SHW.length && u >= SHW[sh]){ S.F.sh = sh + 1; fxAdd(R, g.t, -3.8, 1, 15, S.pal.c1, 34, 1.5); fxAdd(R, g.t, 3.8, 1, 15, S.pal.c2, 34, 1.5); fxAdd(R, g.t, 0, 2.8, 25, [1, 1, 1], 42, 2.1); fxFlash(.2, hex(mix3(S.pal.c2, [1, 1, 1], .4))); g.sfx("sparkle"); fxBoom(BOOM[(S.id + sh) % BOOM.length], 1.1); }
        if(S.sky === 3){ const ep = Math.floor(g.t / 2.6); if(ep !== S.F.ep){ S.F.ep = ep; if(u > 3 && rng2(ep * 77 + S.id)() < .75){ fxFlash(.16, hex(S.pal.c1)); } } }
        if(R.hatched && g.t - R.hatchedAt < 7 && g.t - (R.fxLast || 0) > .45){ R.fxLast = g.t; const q = R.fxN = (R.fxN || 0) + 1; fxAdd(R, g.t, ((q * 37) % 13 - 6) * .9, ((q * 53) % 7 - 3) * .9, 12 + ((q * 17) % 10), [[1, .8, .3], [1, .5, .8], [.5, .9, 1], [.6, 1, .6]][q % 4], 30, 1.5); g.sfx(q % 2 ? "sparkle" : "pop"); }
        if(warpOut > 0 && !S.F.w1 && u > 57.2){ S.F.w1 = 1; g.sfx("warp"); }
        if(warpOut > .9 && !S.F.w2){ S.F.w2 = 1; fxFlash(.25, "#e8f4ff"); }
        // 場面の あいだは まくで かくさず、ワープの トンネルを とおりぬけて つながる（2026-12-23）
        R.h.blk.style.opacity = "0";
        // ---- かんきょう・BGM ----
        setEnv(S, dt); R.A.music = K.mus; R.A.env = "cos3_cur";
        // ワープの すじ（シーンの あいだ）と きゃくしつの ゆれ
        { const wk = Math.max(warpOut > 0 ? ease(clamp(warpOut, 0, 1)) : 0, warpIn > 0 ? warpIn * warpIn : 0); if(wk > .005){ R.warpOn = 1; R.h.warp.style.opacity = "1"; const nb = PAL[R.pals[warpOut > 0 ? si + 1 : si - 1]] || S.pal; drawWarp(R.wctx, 480, 270, wk, g.t, mix3(S.pal.c1, nb.c1, wk * .5)); } else if(R.warpOn){ R.warpOn = 0; R.h.warp.style.opacity = "0"; R.wctx.clearRect(0, 0, 480, 270); }
          cabinTick(R.cab, g.t, dt, R.cap && g.t < R.cap.until ? R.cap.who : ""); }
        // ---- おわり ----
        if(T >= n * ST + .6 && !R.done){ finish(g, R); }
        const eggm = R.mode === "egg", dots = R.pals.map((pi, i) => "<i class='dfdot" + (i === si ? " on" : i < si ? " done" : "") + "' style='--c:" + hex(PAL[pi].c1) + "'></i>").join("");
        R.h.top.innerHTML = "<span class='xpill' style='border:2px solid " + hex(S.pal.c1) + ";box-shadow:0 0 14px " + rgba(S.pal.c1, .75) + "'>" + (eggm ? "🥚 ほしのたまご" : "🛰️ コスモクルーズ") + "　シーン " + (si + 1) + "/" + n + " " + dots + "「" + S.name + "」" + "</span>";
        R.h.hint.innerHTML = "<span class='xpill'>" + (R.auto ? "おまかせ そうじゅう（パイロットは あばれ ぎみ！）" : "←→↑↓：ふねを うごかす（パイロットが じゃまを するよ）　A：ブースト") + "　Fn：おりる</span>";
        capShow(R, g);
    },
    camera(g, R){
        const S = R.S, sh = (R.shake || 0) + .002, u = R.u, E = eyeOf(R), warp = u > 55.6 && !S.last ? (u - 55.6) / 4.4 : 0;
        const tx = E[0] - R.pvx * .35, ty = E[1] + R.pvy * .22, tz = E[2] + 30, dx = tx - E[0], dy = ty - E[1], dz = tz - E[2];
        const C = R.ch || {roll: 0, pitch: 0, yaw: 0, dx: 0, dy: 0, fov: 0, shake: 0}, sh2 = sh + C.shake * .05;
        const roll = -R.pvx * .010 + C.roll;   // 横ゆれ（ワームホールの ゆらぎ・ふるえ）は やめた（2026-12-07）
        void sh2; return {eye: [E[0], E[1], E[2]],   // うえしたの ふるえ・よこゆれは なし（かわりに 演出：df-x-impactfx.js）
         yaw: Math.atan2(dx, dz) + g.lookYaw + C.yaw, pitch: Math.atan2(dy, Math.hypot(dx, dz)) + g.lookPitch + C.pitch, roll, fov: R.fov + C.fov};
    },
    dyn(g, R, D){
        const i0 = D.length; dynAll(g, R, D); picSwap(R, D);
        // ラグたいさく（2026-12-07）：ひかりの つぶ（glow）が 1000こ ちかく でる ばめんが あった。つよい（おおきい・あかるい）ものを のこして 320こに へらす
        const BUD = 320; let n = 0; for(let i = i0; i < D.length; i++) if(D[i].s === "glow") n++;
        if(n > BUD){ const L = []; for(let i = i0; i < D.length; i++) if(D[i].s === "glow") L.push([D[i].w * D[i].a, i]); L.sort((x, y) => y[0] - x[0]); const drop = new Set(L.slice(BUD).map((q) => q[1])); let w = i0; for(let i = i0; i < D.length; i++) if(!drop.has(i)) D[w++] = D[i]; D.length = w; }
    },
    hud(R){ return R && R.S ? (R.mode === "egg" ? "ほしのたまご  " : "コスモクルーズ  ") + "シーン " + (R.si + 1) + "/" + R.n : "コスモクルーズ"; },
    end(g, R){ stopVoices(R); capHide(); clearRoot(); bodyOn("cosmo", false); }
};

// ぐるぐる・ストン・ぐらっ…が はじまった しゅんかん：ふねを ふっとばし、こうかおんと フラッシュ、そして パイロットの ひめい
function thrillStart(g, R, S, e){
    const K = e.k, dir = e.dir;
    if(K === "lurch" || K === "whip" || K === "bank"){ R.pvx += dir * (K === "whip" ? 8 : 6); g.sfx("whoosh"); }
    else if(K === "drop"){ R.pvy -= 6; g.sfx("whoosh"); g.sfx("drop"); fxFlash(.28, "#cfe6ff"); }
    else if(K === "spin" || K === "loop"){ R.pvx += dir * 5; g.sfx("warp"); g.sfx("whoosh"); fxFlash(.22, hex(mix3(S.pal.c1, [1, 1, 1], .6))); }
    else { R.pvy += (dir > 0 ? 3 : -3); g.sfx("hit"); }
    cabinShake(R.cab, isLoud(K) ? 1 : .65); R.shake = 0; impactFx(g, "cosmo", K, {s: isLoud(K) ? 1.2 : .9});   // カメラは ゆらさず、リング・ほしの はじけ・効果音で あらわす
    // しゃべっている さいちゅう・つぎの せりふが ちかい ときは ひめいを がまん（声が かさならない／待たせない）。 がまんした ときは 3びょうだけ あきを まって もういちど ためす
    if(e.t < 4 || e.t > 55) return; if(!shoutTry(g, R, S, K)) R.pend = {k: K, until: R.u + 3.2};
}
function shoutTry(g, R, S, K){
    const vs = voiceState(); if(vs.cur || vs.queued.length || R.done) return false;
    const nx = S.sched[S.si]; const U = R.used, pool = COSMO_SHOUT[K].filter((i) => !U.has(i)); if(!pool.length) return true;   // おなじ せりふは 1回の ライドで 1どだけ
    const id = shout(pool, U, Math.random), L = TL[id]; if(!L) return true; if(nx && nx.t - R.u < L[2] + .9){ U.delete(id); return false; }
    speak(g, R, "cs3_x_" + id, L[0], L[1], L[2], false, {}); return true;
}
function enter(g, R, si){ R.pend = null;
    const id = R.ids[si], row = CS3.S[id], kind = KIND[id % 20], K = KC[kind], V = K.V, gen = genScene(id, K, R.mode === "egg"), rng = rng2(id * 53 + si);
    const S = R.S = {id, name: row[0], pal: PAL[R.pals[si]], sky: R.skies[si], pl: row[2], kind, K, V, Z: V * 54, o: gen.o, gag: row[4] || GAG_NAMES[id % 25], gside: ((id * 7) % 2) ? 1 : -1, side: ((id * 5 + 1) % 2) ? 1 : -1, last: si === R.n - 1, F: {}, si: 0};
    const sc = schedule(R, si, id, rng); S.sched = sc.list.sort((a, b) => a.t - b.t); S.tg = sc.ls[2] + .5; S.hatchT = sc.hatchT;
    // パイロット（ドスコ）の あばれ：1シーンに 8〜10回（ぐるぐる・ストンと おちる・ひっくりかえる は 3〜4回まで）。 ゆれの せりふは 声ぞいに ひめい
    S.evs = plan(id * 31 + si * 7 + 5, 6, 54, 5.4, {drop: 3, loop: 1, lurch: 3, whip: 3, jolt: 3, bank: 2}, 4);
    R.si = si; R.px = R.py = R.pvx = R.pvy = 0; R.u = R.t - si * ST; R.z = 0;
    const m = g.sv.cs3Seen && g.sv.cs3Seen.length === N_POOL ? g.sv.cs3Seen : "0".repeat(N_POOL); if(id >= N_POOL){ g.sv.cs3Seen = m; } else if(m[id] !== "1"){ R.newSc++; g.sv.cs3Seen = m.slice(0, id) + "1" + m.slice(id + 1); } else g.sv.cs3Seen = m;
    ZONES.cos3_cur = ZONES.cos3_cur || JSON.parse(JSON.stringify(ZONES.cosspace)); setEnv(S, null);
    S.blkc = hex(mix3(S.pal.c1, [1, 1, 1], .8)); if(!(R.pre && si === 0)) sceneCard(R, S, si);
    if(si > 0){ fxFlash(.3, hex(mix3(S.pal.c1, [1, 1, 1], .65))); g.sfx("warp"); g.sfx("sparkle"); }
    R.fxs.length = 0; fxAdd(R, g.t, 0, 0, 20, S.pal.c1, 40, 2.4);
}
// 場面の タイトルカード（どーんと おおきく）＋ しょっくウェーブ ＋ いろの うすぎぬ ＋ ふちの いろ
function sceneCard(R, S, si){
    const root = R.h.card && R.h.card.parentNode; if(!root) return;
    const c1 = S.pal.c1, c2 = S.pal.c2, st = root.style, egg = R.mode === "egg";
    st.setProperty("--c1", hex(c1)); st.setProperty("--c2", hex(c2)); st.setProperty("--c1a", rgba(c1, .5)); st.setProperty("--c2a", rgba(c2, .45));
    const card = document.createElement("div"); card.className = "dfcard";
    const a = document.createElement("div"); a.className = "dfc-no"; a.textContent = "シーン " + (si + 1) + " / " + R.n;
    const b = document.createElement("div"); b.className = "dfc-nm"; b.textContent = (KIND_EMO[S.kind] || "✨") + " " + S.name;
    const c = document.createElement("div"); c.className = "dfc-sk"; c.textContent = SKY_NAMES[S.sky] + " の そら";
    card.appendChild(a); card.appendChild(b); card.appendChild(c); root.replaceChild(card, R.h.card); R.h.card = card;
    R.h.shk.innerHTML = "<div class='dfshock'></div><div class='dfshock d2'></div>";
    R.h.frame.style.background = egg ? "radial-gradient(ellipse 74% 90% at 50% 55%,rgba(0,0,0,0) 66%," + rgba(c1, .34) + " 72%,rgba(10,8,30,.42) 82%,rgba(6,8,28,.82) 100%)" : "radial-gradient(ellipse 80% 92% at 50% 54%,rgba(0,0,0,0) 62%," + rgba(c1, .22) + " 80%,rgba(4,6,24,.55) 100%)";
}
function setEnv(S, dt){
    const Z = ZONES.cos3_cur, P = S.pal, f = dt === null ? 1 : 1 - Math.exp(-dt * 2.2), near = 700, far = 2600;
    for(let i = 0; i < 3; i++){ Z.fog[i] += (P.fog[i] * FOGK - Z.fog[i]) * f; Z.amb[i] += (P.amb[i] - Z.amb[i]) * f; }
    Z.near += (near - Z.near) * f; Z.far += (far - Z.far) * f; if(dt === null){ Z.light = [.55, .6, .4]; }
}
// ぶつかった ときの ひとこと：ほかの 声が ないとき だけ
function react(g, R, S, u, rnd){
    if(g.t - R.lastReact < 7 || u < 3 || u > 53) return; const vs = voiceState(); if(vs.cur || vs.queued.length) return;
    const nx = S.sched[S.si];   // まだ 鳴らして いない いちばん さきの せりふ（出番を すぎて いたら その場で ゆずる）
    let hi = (rnd() * 4) | 0; for(let q = 0; q < 4 && R.used.has("h" + hi); q++) hi = (hi + 1) % 4; if(R.used.has("h" + hi)) return;
    if(nx && nx.t - u < CS3.X["h" + hi][2] + .7) return; R.used.add("h" + hi);
    R.lastReact = g.t; const k = "h" + hi, L = CS3.X[k]; speak(g, R, "cs3_x_" + k, L[0], L[1], L[2], false, {});
}
// じどう そうじゅう：ちかくの ほしの かけら・わっかを ねらって、 ぶつかる ものは よける
function autopilot(R, S, u){
    const z = R.z; let tx = 0, ty = 0, best = 1e9, wt = 0;
    for(const o of S.o){ if(o.got || o.t === "hz") continue; const p = posOf(o, u), dz = p[2] - z; if(dz < 2 || dz > 70) continue; const sc = dz + Math.hypot(p[0] - R.px, p[1] - R.py) * 1.5; if(sc < best){ best = sc; tx = p[0]; ty = p[1]; wt = 1; } }
    let ax = wt ? clamp((tx - R.px) * .9, -1, 1) : clamp(-R.px * .3, -1, 1), ay = wt ? clamp((ty - R.py) * .9, -1, 1) : clamp(-R.py * .3, -1, 1);
    for(const o of S.o){ if(o.t !== "hz") continue; const p = posOf(o, u), dz = p[2] - z; if(dz < -1 || dz > 42) continue; const ex = R.px - p[0], ey = o.vert ? 0 : R.py - p[1], d = Math.hypot(ex, ey) || .1, lim = o.r + 3.4; if(d < lim){ const k = (1 - d / lim) * 2.6 * (1 - dz / 52); ax += (ex / d) * k + (d < .5 ? 1 : 0); ay += (ey / d) * k; } }
    return [clamp(ax, -1, 1), clamp(ay, -1, 1)];
}
function finish(g, R){
    R.done = true; R.win = true; R.tEnd = R.t; R.arr = {t: 0, dur: 13.4}; const egg = R.mode === "egg";
    const pi = PATS.findIndex((q) => q.id === R.pat), sv0 = g.sv, seen0 = (typeof sv0.cosPatSeen === "string" && sv0.cosPatSeen.length === PATS.length) ? sv0.cosPatSeen : "0".repeat(PATS.length), newPat = pi >= 0 && seen0[pi] !== "1";
    if(pi >= 0){ sv0.cosPatSeen = seen0.slice(0, pi) + "1" + seen0.slice(pi + 1); sv0.cosPatLast = R.pat; }
    let bonus = R.newSc * 2 + (egg ? 8 : 4) + (R.hits === 0 ? 5 : 0) + (newPat ? 3 : 0) + (R.n >= 5 ? 4 : 0), msg = [];   // ロングは +4／はじめての パターンは +3          // ほしのたまごは ★の かずは かんけいなし（たまごが かえった ごほうび ＋8）
    if(newPat) msg.push("🆕 はじめての ミッション"); if(R.newSc) msg.push("🆕 はじめての シーン ×" + R.newSc); if(egg) msg.push("🐣 たまごが かえった！"); else msg.push("😱 おおあばれ フライト かんそう！"); if(R.hits === 0) msg.push("✨ ノーダメージ！");
    if(!g.sv.cs3All && !g.sv.cs3Seen.includes("0")){ g.sv.cs3All = 1; bonus += 150; g.ui.toast("🏆 100シーン ぜんぶ コンプリート！", 5200); g.sfx("gold"); }
    g.sv.coins += bonus; g.sv.cs3Last = R.ids.slice(); if(bonus && bonus < 100) g.ui.toast(msg.join("　"), 4600);
}
