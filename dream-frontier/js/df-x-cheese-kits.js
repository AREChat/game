// ===== チーズいせき：ベースの へや 10こ ついか（2026-12-16 その2）=====
//  ふつうの エリアは 「ベースの へや 20しゅるい × しかけ 10しゅるい ＝ 200エリア」。 ライドの たびに、ベースの へやを ランダムで 10こ（ならびも ランダム）。
//  ここは あたらしい 10この へや（ばんごう 14〜23）。 ぜんぶ ちがう ふんいき。 いきものは でません（むし・さかな・とりも なし）。 はしらは レールから はなして おく。
import {TAU, clamp} from "./df-xlib.js";

const sn = Math.sin, cs = Math.cos, sm = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const W3 = [[38, 0, 0], [22, 0, -3], [6, 0, 3], [-10, 0, -3], [-26, 0, 2], [-42, 0, 0]];
const KIT = [
    {k: 14, n: "こおりの どうくつ", pal: ["#bfeaff", "#4a8ab8"], out: false, pat: "fall", col: [[.8, .95, 1], [.6, .85, 1], [1, 1, 1]], sfx: "chime", boom: "パキーン！", fl: "#c8f0ff", L: ["さむい！ でも きれいー！ こおりの どうくつだ！", "つららが きらきら！ おちて こないでー！", "ゆきの けっしょうが ふってくるわ。 ゆめみたい。"], who: ["gaku", "gaku", "mimi"]},
    {k: 15, n: "ようがんの たに", pal: ["#4a1a14", "#c8501a"], out: true, pat: "rise", col: [[1, .5, .1], [1, .8, .2], [1, .3, .1]], sfx: "rumble", boom: "ボコッ！", fl: "#ffa060", L: ["あつい あつい！ ようがんの たにだー！", "ぼこぼこ ふんかしてるにゃー！ こわいにゃー！", "だいじょうぶ。 ジープは チーズで できてるから あつくないわ。"], who: ["gaku", "cat", "mimi"]},
    {k: 16, n: "ぜんまいの とけいとう", pal: ["#6a7a4a", "#3a4a2a"], out: false, pat: "orbit", col: [[1, .85, .4], [.8, .7, .3]], sfx: "tick", boom: "ゴーン！", fl: "#ffe8a0", L: ["おおきな はぐるまが ぐるぐる まわってる！", "チクタク チクタク。 じかんが とまりそうだちゅー！", "ゴーン。 とけいの かねが なったわ。"], who: ["gaku", "mouse", "mimi"]},
    {k: 17, n: "にじいろの みずうみ", pal: ["#bff0ff", "#3a9ab0"], out: true, pat: "ring", col: [[.5, .9, 1], [1, .8, .9], [.8, 1, .8]], sfx: "plop", boom: "ぽちゃん！", fl: "#c8f4ff", L: ["みずうみの うえを はしってるみたい！", "ぽちゃん ぽちゃん。 おとが きれいね。", "はすの はっぱが にじいろに ひかってる！"], who: ["gaku", "mimi", "gaku"]},
    {k: 18, n: "ほんの としょかん", pal: ["#3a6a4a", "#1a3a2a"], out: false, pat: "rise", col: [[1, 1, .8], [1, .9, .5]], sfx: "tick", boom: "ぱらぱら！", fl: "#fff0c0", L: ["ほんが いっぱい！ ここは としょかんだね。", "しーっ。 おおきな こえは だめだにゃー。", "ページが ひかって ふわふわ とんでるわ。"], who: ["gaku", "cat", "mimi"]},
    {k: 19, n: "さばくの オアシス", pal: ["#ffe0a0", "#d89a4a"], out: true, pat: "swirl", col: [[1, .85, .5], [1, .95, .7], [.9, .7, .4]], sfx: "whoosh", boom: "ざざーっ！", fl: "#ffe0a0", L: ["すなの さばくだー！ ピラミッドが みえるよ！", "すなあらしが くるちゅー！ ひゃー！", "あそこに オアシスが あるわ。 みずが きらきら。"], who: ["gaku", "mouse", "mimi"]},
    {k: 20, n: "おもちゃの まち", pal: ["#e8e0ff", "#9a8ad8"], out: false, pat: "rise", col: [[1, .4, .5], [.4, .7, 1], [1, .9, .3], [.5, 1, .6]], sfx: "boing", boom: "ポンッ！", fl: "#ffe0f8", L: ["ブロックの まちだー！ たのしそう！", "ふうせんが ポンポン あがってくよー！", "ぜんぶ おもちゃで できてるのね。 かわいい！"], who: ["gaku", "gaku", "mimi"]},
    {k: 21, n: "うちゅうの ステーション", pal: ["#2a1a4a", "#10082a"], out: false, pat: "fall", col: [[1, .5, .9], [.6, .7, 1], [1, 1, .8]], sfx: "sparkle", boom: "ゴゴゴ…！", fl: "#f0c0ff", L: ["うちゅうに きたみたい！ わくせいが おおきい！", "ふわふわ うかぶにゃー！ からだが かるいにゃー！", "ほしの うみ。 ことばに ならないわ。"], who: ["gaku", "cat", "mimi"]},
    {k: 22, n: "かいていの トンネル", pal: ["#2a7a9a", "#0e3a5a"], out: false, pat: "rise", col: [[.5, 1, 1], [.7, .9, 1], [1, 1, 1]], sfx: "plop", boom: "ぼこぼこ！", fl: "#a0f0ff", L: ["うみの そこだ！ あわが ぶくぶく あがってく！", "さんごが ひかってるわ。 まるで パーティね。", "しずかで きもちいい。 ねむく なっちゃうー。"], who: ["gaku", "mimi", "gaku"]},
    {k: 23, n: "ネオンがい", pal: ["#2a0a3a", "#0a0014"], out: true, pat: "ring", col: [[1, .2, .7], [.2, 1, 1], [1, 1, .2]], sfx: "chime", boom: "バチバチ！", fl: "#ff80e0", L: ["ネオンが ぴかぴか！ よるの まちだー！", "まぶしいにゃー！ めが ちかちか するにゃー！", "ひかりの まちを はしるなんて、さいこう！"], who: ["gaku", "cat", "mimi"]}
];
export const KIT_SCN = KIT.map((t) => ({n: t.n, d: 31, dr: 31, holds: [], pts: W3}));
export const KIT_PAL = KIT.map((t) => t.pal);
export const KIT_OUT = new Set(KIT.filter((t) => t.out).map((t) => t.k));
export const KIT_LINES = Object.fromEntries(KIT.flatMap((t) => t.L.map((x, i) => ["k" + t.k + "abc"[i], [t.who[i], x]])));
export const KIT_EV = [3, 12.5, 22];   // セリフの じこく（へやの ものさし＝ほんとうの びょう）

// ---- ステージ（ローカル座標：まんなかが 0、レールは z=0 の まわり）。 はしらは |z|≧8 ----
export function kitStage(k, h){
    const {s, cy, sp, S, GL} = h, Z = (i, a, b) => (i % 2 ? 1 : -1) * (a + (i * 7) % b);
    if(k === 14){   // こおりの どうくつ：つらら・こおりの はしら・ゆきの ゆか
        for(let i = 0; i < 28; i++){ const x = 38 - i * 2.9, z = Z(i, 9, 11); cy(S, x, 0, z, 0, 1.1 + (i % 3) * .4, 3.5 + (i % 4) * 1.5, i % 3 ? "#bfeaff" : "#9ad8ff", 6); cy(S, x + 1.2, 11 - 2.6 - (i % 3), z + .6, 1.0, 0, 2.6 + (i % 3), "#d8f4ff", 6); }
        for(let i = 0; i < 12; i++) sp(GL, 36 - i * 6.6, .25, (i % 2 ? 1 : -1) * 5.4, 1.3, "#ffffff", .2, 8);
        for(let x = 38; x >= -42; x -= 4) s(GL, x, .04, 0, 1.6, .04, 7.5, (x / 4 | 0) % 2 ? "#e8f8ff" : "#cfeeff");
    } else if(k === 15){   // ようがんの たに：くろい いわ・ひかる ようがんの かわ・たかい がけ
        for(let i = 0; i < 22; i++){ const x = 38 - i * 3.6, z = Z(i, 9, 10); cy(S, x, 0, z, .8 + (i % 3) * .5, 2.2 + (i % 3) * .8, 3 + (i % 4) * 2, i % 2 ? "#3a2420" : "#2a1814", 5); sp(GL, x, 3.2 + (i % 4) * 2, z, .5, "#ff7a2a", 1, 5); }
        for(const sz of [-1, 1]) for(let x = 38; x >= -42; x -= 5) s(GL, x, .05, sz * 6.2, 4, .08, 1.6, (x / 5 | 0) % 2 ? "#ff7a1a" : "#ffb02a");
        for(let i = 0; i < 6; i++) sp(S, 30 - i * 14, 0, (i % 2 ? 1 : -1) * 20, 5 + (i % 3) * 2, "#3a2420", .8, 7);
    } else if(k === 16){   // ぜんまいの とけいとう：おおきな はぐるま・とけいの もじばん
        for(let i = 0; i < 9; i++){ const x = 34 - i * 9, z = (i % 2 ? 1 : -1) * (13 + (i * 3) % 5), r = 3.2 + (i % 3) * 1.1; cy(S, x, 0, z, r, r, .9, i % 2 ? "#c8a040" : "#a8803a", 14); cy(S, x, .9, z, r * .82, r * .82, .35, "#6a4a1a", 14); cy(S, x, 1.2, z, .5, .5, 1.6, "#ffe27a", 6); for(let q = 0; q < 10; q++){ const a = q / 10 * TAU; s(S, x + cs(a) * (r + .35), 0, z + sn(a) * (r + .35), .9, .9, .9, "#c8a040"); } }
        for(let x = 38; x >= -42; x -= 8) for(const sz of [-1, 1]){ cy(S, x, 0, sz * 9.4, .5, .6, 8, "#7a5a2a", 6); sp(GL, x, 8.4, sz * 9.4, .6, "#ffe27a", 1, 6); }
        cy(GL, -40.5, 1, 0, 4.6, 4.6, .15, "#fff6d0", 18); for(let q = 0; q < 12; q++){ const a = q / 12 * TAU; sp(GL, -40.3, 5.6 + cs(a) * 3.8, sn(a) * 3.8, .22, "#3a2a10", 1, 4); }
    } else if(k === 17){   // にじいろの みずうみ：ひろい みずうみ・はすの はっぱ・にじいろの ゆかの たいる
        for(let x = 38; x >= -42; x -= 3) for(const sz of [-1, 0, 1]) s(GL, x, .03, sz * 2.8, 2.7, .04, 2.7, ["#8ae0ff", "#a8f0ff", "#ffc8e8", "#c8ffd8", "#ffe8a8"][((x / 3 | 0) + sz + 20) % 5]);
        for(let i = 0; i < 30; i++){ const x = 38 - i * 2.7, z = Z(i, 7.5, 12); cy(GL, x, .06, z, 1.4 + (i % 3) * .4, 1.4 + (i % 3) * .4, .08, i % 2 ? "#5ac88a" : "#3aa870", 12); if(i % 4 === 0) sp(GL, x, .25, z, .4, "#ff9ac8", .6, 6); }
        for(let i = 0; i < 5; i++){ cy(S, 34 - i * 17, 0, (i % 2 ? 1 : -1) * 24, .3, .4, 5, "#9a7a5a", 6); sp(S, 34 - i * 17, 5.6, (i % 2 ? 1 : -1) * 24, 2.2, "#7ad8a0", .7, 8); }
    } else if(k === 18){   // ほんの としょかん：ほんだな・ほんの やま・ランプ
        for(let i = 0; i < 12; i++) for(const sz of [-1, 1]){ const x = 34 - i * 6.6, C = ["#c83a3a", "#3a7ac8", "#e8b83a", "#4aa85a", "#a85ac8"]; s(S, x, 0, sz * 11, 5.6, 8.4, 1.6, "#6a4a2a"); for(let q = 0; q < 6; q++) s(S, x - 2.3 + q * .9, 1 + (q % 3) * 2.6, sz * 10.1, .7, 2.2, .9, C[(q + i) % 5]); }
        for(let i = 0; i < 8; i++){ const x = 30 - i * 10; cy(S, x, 0, (i % 2 ? 1 : -1) * 6.4, .12, .12, 3.2, "#3a2a1a", 5); sp(GL, x, 3.5, (i % 2 ? 1 : -1) * 6.4, .6, "#ffe8a0", 1.1, 8); }
        for(let i = 0; i < 14; i++) s(GL, 38 - i * 5.8, .03, 0, 2.2, .03, 3.2, i % 2 ? "#e8d8a0" : "#c8e8b0");
    } else if(k === 19){   // さばくの オアシス：ピラミッド・すなの おか・やしの き
        for(let i = 0; i < 5; i++){ const x = 30 - i * 17, z = (i % 2 ? 1 : -1) * (24 + (i * 5) % 8), r = 7 + (i % 3) * 2; cy(S, x, 0, z, 0, r, r * .9, "#e8c070", 4); }
        for(let i = 0; i < 18; i++){ const x = 38 - i * 4.6, z = Z(i, 9, 9); sp(S, x, -.8, z, 3 + (i % 3), "#f0d08a", .45, 8); }
        for(let i = 0; i < 10; i++){ const x = 34 - i * 7.8, z = (i % 2 ? 1 : -1) * (9 + (i * 3) % 5); cy(S, x, 0, z, .25, .32, 5.4, "#8a6a3a", 5); for(let q = 0; q < 5; q++){ const a = q / 5 * TAU; s(S, x + cs(a) * 1.3, 5.2 - .2 * (q % 2), z + sn(a) * 1.3, 2.4, .2, .5, "#4aa84a"); } }
        sp(GL, -44, 26, 0, 7, "#fff2b8", 1, 14); cy(GL, -22, .04, 12, 5, 5, .08, "#5ac8e8", 16);
    } else if(k === 20){   // おもちゃの まち：カラフルな ブロック・ぬいぐるみ だけ（いきものは なし）
        const C = ["#ff5a7a", "#5aa8ff", "#ffd83a", "#5ad88a", "#c88aff", "#ff9a4a"];
        for(let i = 0; i < 22; i++){ const x = 38 - i * 3.6, z = Z(i, 9, 10), n = 2 + (i % 4); for(let q = 0; q < n; q++) s(S, x + (q % 2) * .4, q * 2.0, z, 2.4, 2.0, 2.4, C[(i + q) % 6]); }
        for(let i = 0; i < 12; i++){ const x = 34 - i * 6.4; cy(S, x, 0, (i % 2 ? 1 : -1) * 7.4, .12, .12, 4.4, "#f4f4f4", 5); sp(GL, x, 5, (i % 2 ? 1 : -1) * 7.4, 1.1, C[i % 6], 1.15, 10); }
        for(let x = 38; x >= -42; x -= 3) for(const sz of [-1, 1]) s(GL, x, .03, sz * 3.6, 1.4, .04, 1.4, C[((x / 3 | 0) + (sz > 0 ? 3 : 0) + 30) % 6]);
    } else if(k === 21){   // うちゅうの ステーション：おおきな わくせい・リング・ほし
        for(let i = 0; i < 160; i++){ const a = i * 2.399; sp(GL, 38 - (i * 5.1) % 80, 1 + (i * 37) % 120 / 10, Math.sin(a) * 15 + Math.cos(i) * 8, .15 + (i % 4) * .07, i % 3 ? "#fff6d8" : "#ffb8f0", 1, 4); }
        sp(S, -12, 15, -34, 13, "#c8508a", 1, 14); cy(GL, -12, 15, -34, 21, 21, .25, "#ffd0f0", 22); sp(S, 24, 18, 30, 8, "#5a8ae8", 1, 12); sp(S, -34, 9, 28, 4, "#e8c850", 1, 10);
        for(let i = 0; i < 10; i++){ const x = 34 - i * 8.4; for(const sz of [-1, 1]){ s(S, x, 0, sz * 9, 1.2, 6, 1.2, "#6a6a9a"); sp(GL, x, 6.4, sz * 9, .5, "#9ac8ff", 1, 6); } s(GL, x, 5.8, 0, .3, .2, 18, "#9a8aff"); }
    } else if(k === 22){   // かいていの トンネル：さんご・あわの はしら・ひかる たま
        const C = ["#ff7a9a", "#ffb04a", "#c88aff", "#5ae8c8"];
        for(let i = 0; i < 24; i++){ const x = 38 - i * 3.4, z = Z(i, 9, 10); cy(S, x, 0, z, .3, .5, 3 + (i % 4) * 1.4, C[i % 4], 5); cy(S, x + .5, 0, z + .3, .2, .35, 2 + (i % 3), C[(i + 1) % 4], 5); sp(GL, x, 3.3 + (i % 4) * 1.4, z, .45, "#fff6d8", 1, 6); }
        for(let i = 0; i < 40; i++){ const a = i * 2.399; sp(GL, 38 - (i * 7.3) % 80, 1 + (i * 29) % 90 / 10, Math.sin(a) * 12, .3 + (i % 3) * .15, "#c8ffff", 1, 7); }
        for(let x = 38; x >= -42; x -= 5) s(GL, x, .03, 0, 2.4, .03, 7, "#7ae8ff");
    } else if(k === 23){   // ネオンがい：ネオンの ビル・ひかる ライン
        const C = ["#ff2aa8", "#2affea", "#ffe82a", "#9a5aff"];
        for(let i = 0; i < 12; i++) for(const sz of [-1, 1]){ const x = 34 - i * 6.6, hh = 7 + (i * 5) % 9; s(S, x, 0, sz * (13 + (i % 3) * 2), 5, hh, 5, "#1a1030"); for(let q = 0; q < 3; q++) s(GL, x, 1 + q * 2.4, sz * (13 + (i % 3) * 2) - sz * 2.52, 4, .25, .1, C[(i + q) % 4]); s(GL, x, hh, sz * (13 + (i % 3) * 2) - sz * 2.52, 4.4, .3, .12, C[i % 4]); }
        for(let x = 38; x >= -42; x -= 3) for(const sz of [-1, 1]) s(GL, x, .03, sz * 4.2, 1.6, .04, .3, C[((x / 3 | 0) + (sz > 0 ? 1 : 0) + 20) % 4]);
        for(let i = 0; i < 8; i++){ const x = 30 - i * 10; s(S, x, 0, (i % 2 ? 1 : -1) * 7.6, .3, 5.4, .3, "#3a3a5a"); sp(GL, x, 5.6, (i % 2 ? 1 : -1) * 7.6, .5, C[i % 4], 1, 6); }
    }
}

// ---- ライドの じょうたい（カメラ）----
export function kitState(k, u){
    return {psi: 0, roll: .03 * sn(u * (.8 + (k % 3) * .2) + k), fov: 71 + (k % 3), yOff: 0, pitch: 0, kick: 0, shake: false};
}
// ---- セリフ ----
export function kitEvents(R, at){ for(let k = 14; k <= 23; k++) KIT_EV.forEach((t, i) => at(k, t, "k" + k + "abc"[i])); }
// ---- こうかおん・フラッシュ ----
export function kitFx(C){
    const {boom, flash} = C, FX = {};
    for(const t of KIT) FX[t.k] = (g, R, V, u, once) => {
        for(let q = 0; q < 4; q++) once("a" + q, 4 + q * 6.5, () => g.sfx(t.sfx));
        once("ev", 9.0, () => { g.sfx("sparkle"); boom(R, t.boom); flash(R, .3, t.fl); });
    };
    return FX;
}
// ---- ひかりの つぶ（へやごとの ざいりょう）----
export function kitGags(C, k, g, R, D, V, T){
    const t = KIT[k - 14]; if(!t) return;
    const {pp} = C, s0 = V.s, col = t.col, nc = col.length, P = (f, lat, y) => pp(s0 + f, lat, y), u = V.u;
    const glow = (x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a}), star = (x, y, z, w, c, a) => D.push({s: "star", x, y, z, w, h: w, c, a});
    if(t.pat === "fall"){ for(let i = 0; i < 46; i++){ const f = (T * .3 + i * .0217) % 1, p = P(1.5 + (i * 47) % 15, ((i * 31) % 17 - 8) * .8, 8 - f * 8); star(p.x, p.y, p.z, .38 + (i % 3) * .14, col[i % nc], .9); } }
    else if(t.pat === "rise"){ for(let i = 0; i < 40; i++){ const f = (T * .2 + i * .025) % 1, p = P(1.5 + (i * 43) % 14, ((i * 29) % 15 - 7) * .8 + sn(T + i) * .3, f * 7); glow(p.x, p.y, p.z, .45 + (i % 3) * .15, col[i % nc], .85 * sm(f * 6) * (1 - sm((f - .8) * 5))); } }
    else if(t.pat === "orbit"){ for(let r = 0; r < 2; r++) for(let j = 0; j < 14; j++){ const a = j / 14 * TAU + T * (r ? -1.1 : 1.3), rr = 3.6 + r * 1.8, p = P(9, cs(a) * rr, 3.4 + sn(a) * rr * .8); glow(p.x, p.y, p.z, .6, col[(j + r) % nc], .75); } }
    else if(t.pat === "ring"){ for(let q = 0; q < 3; q++){ const f = ((T / 1.5) + q / 3) % 1, rr = 1 + f * 9; for(let j = 0; j < 22; j++){ const a = j / 22 * TAU, p = P(7 + cs(a) * rr * .9, sn(a) * rr, .5 + f * .4); star(p.x, p.y, p.z, .5 * (1 - f * .4), col[(j + q) % nc], .85 * (1 - f)); } } }
    else if(t.pat === "swirl"){ for(let i = 0; i < 44; i++){ const f = (i / 44 + T * .12) % 1, a = f * 14 + i, rr = 1.8 + f * 3.8, p = P(7 + cs(a) * rr, sn(a) * rr * 1.1, .6 + f * 4); glow(p.x, p.y, p.z, .5 + (i % 3) * .12, col[i % nc], .8 * sm(f * 6) * (1 - sm((f - .85) * 6))); } }
}
