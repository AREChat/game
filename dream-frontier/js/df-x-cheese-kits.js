// ===== チーズいせき：ベースの へや 10こ ついか（2026-12-16 その2）=====
//  ふつうの エリアは 「ベースの へや 20しゅるい × しかけ 10しゅるい ＝ 200エリア」。 ライドの たびに、ベースの へやを ランダムで 10こ（ならびも ランダム）。
//  ここは あたらしい 10この へや（ばんごう 14〜23）。 ぜんぶ ちがう ふんいき。 いきものは でません（むし・さかな・とりも なし）。 はしらは レールから はなして おく。
import {TAU, clamp} from "./df-xlib.js";

const sn = Math.sin, cs = Math.cos, sm = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const KIT = [
    {k: 14, n: "氷の洞窟", pal: ["#bfeaff", "#4a8ab8"], out: false, pat: "fall", col: [[.8, .95, 1], [.6, .85, 1], [1, 1, 1]], sfx: "chime", boom: "パキーン！", fl: "#c8f0ff", L: ["寒い！ でも きれいー！ 氷の どうくつだ！", "つららが きらきら！ 落ちて こないでー！", "雪の けっしょうが ふってくるわ。 ゆめみたい。"], who: ["gaku", "gaku", "mimi"]},
    {k: 15, n: "溶岩の たに", pal: ["#4a1a14", "#c8501a"], out: true, pat: "rise", col: [[1, .5, .1], [1, .8, .2], [1, .3, .1]], sfx: "rumble", boom: "ボコッ！", fl: "#ffa060", L: ["あつい あつい！ 溶岩の たにだー！", "ぼこぼこ ふんかしてるにゃー！ こわいにゃー！", "大丈夫。 ジープは チーズで できてるから あつくないわ。"], who: ["gaku", "cat", "mimi"]},
    {k: 16, n: "ぜんまいの とけいとう", pal: ["#6a7a4a", "#3a4a2a"], out: false, pat: "orbit", col: [[1, .85, .4], [.8, .7, .3]], sfx: "tick", boom: "ゴーン！", fl: "#ffe8a0", L: ["あっ！ 時計の はりが ぎゃくまわり！ 時間が まきもどるぞ！", "ジープも いっしょに まきもどって、バックだちゅー！", "ゴーン。 かねが なったら、また 前に すすむわ。"], who: ["gaku", "mouse", "mimi"]},
    {k: 17, n: "にじいろの湖", pal: ["#bff0ff", "#3a9ab0"], out: true, pat: "ring", col: [[.5, .9, 1], [1, .8, .9], [.8, 1, .8]], sfx: "plop", boom: "ぽちゃん！", fl: "#c8f4ff", L: ["湖の上を はしってるみたい！", "ぽちゃん ぽちゃん。 音が きれいね。", "はすの はっぱが虹色に ひかってる！"], who: ["gaku", "mimi", "gaku"]},
    {k: 18, n: "本の としょかん", pal: ["#3a6a4a", "#1a3a2a"], out: false, pat: "rise", col: [[1, 1, .8], [1, .9, .5]], sfx: "tick", boom: "ぱらぱら！", fl: "#fff0c0", L: ["本が いっぱい！ ここは としょかんだね。", "しーっ。 大きな声は だめだにゃー。", "ページが光って ふわふわ とんでるわ。"], who: ["gaku", "cat", "mimi"]},
    {k: 19, n: "さばくの オアシス", pal: ["#ffe0a0", "#d89a4a"], out: true, pat: "swirl", col: [[1, .85, .5], [1, .95, .7], [.9, .7, .4]], sfx: "whoosh", boom: "ざざーっ！", fl: "#ffe0a0", L: ["すなの さばくだー！ ピラミッドが見えるよ！", "すなあらしが くるちゅー！ ひゃー！", "あそこに オアシスが あるわ。 水が きらきら。"], who: ["gaku", "mouse", "mimi"]},
    {k: 20, n: "おもちゃの まち", pal: ["#e8e0ff", "#9a8ad8"], out: false, pat: "rise", col: [[1, .4, .5], [.4, .7, 1], [1, .9, .3], [.5, 1, .6]], sfx: "boing", boom: "ポンッ！", fl: "#ffe0f8", L: ["ブロックの まちだー！ たのしそう！", "風船が ポンポン あがってくよー！", "全部おもちゃで できてるのね。 かわいい！"], who: ["gaku", "gaku", "mimi"]},
    {k: 21, n: "宇宙の ステーション", pal: ["#2a1a4a", "#10082a"], out: true, pat: "fall", col: [[1, .5, .9], [.6, .7, 1], [1, 1, .8]], sfx: "sparkle", boom: "ゴゴゴ…！", fl: "#f0c0ff", L: ["宇宙に きたみたい！ 惑星が大きい！", "ふわふわ うかぶにゃー！ 体が かるいにゃー！", "星の海。 言葉に ならないわ。"], who: ["gaku", "cat", "mimi"]},
    {k: 22, n: "かいていの トンネル", pal: ["#2a7a9a", "#0e3a5a"], out: false, pat: "rise", col: [[.5, 1, 1], [.7, .9, 1], [1, 1, 1]], sfx: "plop", boom: "ぼこぼこ！", fl: "#a0f0ff", L: ["海の そこだ！ あわが ぶくぶく あがってく！", "さんごが ひかってるわ。 まるで パーティね。", "しずかで きもちいい。 眠く なっちゃうー。"], who: ["gaku", "mimi", "gaku"]},
    {k: 23, n: "ネオンがい", pal: ["#2a0a3a", "#0a0014"], out: true, pat: "ring", col: [[1, .2, .7], [.2, 1, 1], [1, 1, .2]], sfx: "chime", boom: "バチバチ！", fl: "#ff80e0", L: ["ネオンが ぴかぴか！ 夜の まちだー！", "まぶしいにゃー！ めが ちかちか するにゃー！", "光の まちを はしるなんて、最高！"], who: ["gaku", "cat", "mimi"]}
];
// 線路のかたち（[x, よこ, たかさ]）：へやごとに ぜんぶ ちがう ぐにゃぐにゃ。はじめと おわりは よこ0・たかさ0
const KPTS = [
    [[38, 0, 0], [26, -8, 0], [14, -13, 1.5], [2, -5, 3], [-8, 8, 2], [-18, 13, .5], [-30, 6, 0], [-42, 0, 0]],            // 14 こおり：S字
    [[38, 0, 0], [28, 9, 2], [16, 13, 7], [6, 2, 12], [-4, -9, 13], [-14, -13, 9], [-26, -6, 4], [-34, 4, 1], [-42, 0, 0]],  // 15 ようがん：たにの うえを ひこうきみたいに とぶ
    [[38, 0, 0], [28, -8, 0], [16, 9, 1], [4, -10, 2], [-8, 10, 3], [-20, -9, 1], [-32, 6, 0], [-42, 0, 0]],              // 16 とけいとう：ジグザグ
    [[38, 0, 0], [26, 6, 2], [14, 14, 5], [2, 18, 8], [-10, 14, 6], [-22, 6, 3], [-32, -6, 1], [-42, 0, 0]],              // 17 みずうみ：みずうみの うえを ふわ〜っと ひこう
    [[38, 0, 0], [28, -6, 0], [18, -12, 2], [8, -5, 4], [-2, 6, 5], [-12, 12, 3], [-24, 5, 1], [-34, -4, 0], [-42, 0, 0]],  // 18 としょかん：ほんだなの あいだを ぬう
    [[38, 0, 0], [26, 8, 1], [14, 13, 3], [2, 6, 5], [-8, -6, 3], [-18, -13, 1], [-30, -5, 0], [-42, 0, 0]],              // 19 さばく：すなの おか
    [[38, 0, 0], [28, -9, 1], [18, -4, 3], [8, 9, 4], [-2, 12, 2], [-12, 0, 0], [-22, -10, 2], [-32, -6, 1], [-42, 0, 0]],  // 20 おもちゃ：ぴょんぴょん
    [[38, 0, 0], [28, 0, 3], [18, 7, 8], [8, 12, 13], [-2, 6, 15], [-12, -6, 12], [-22, -12, 7], [-32, -4, 2], [-42, 0, 0]],   // 21 うちゅう：ステーションの そとへ ぐーんと とびだす
    [[38, 0, 0], [26, -6, 2], [14, -12, 4], [2, -6, 2], [-10, 6, 0], [-20, 12, 2], [-30, 6, 4], [-42, 0, 0]],              // 22 かいてい：なみ
    [[38, 0, 0], [30, 0, 1], [22, -10, 5], [12, -12, 10], [4, -4, 16], [-4, 10, 19], [-14, 13, 15], [-24, 4, 8], [-34, -6, 2], [-42, 0, 0]]  // 23 ネオンがい：ビルの うえまで かけのぼる
];
export const KIT_SCN = KIT.map((t, i) => ({n: t.n, d: 31, dr: 30, holds: [], pts: KPTS[i]}));
export const KIT_PAL = KIT.map((t) => t.pal);
export const KIT_OUT = new Set(KIT.filter((t) => t.out).map((t) => t.k));
export const KIT_LINES = Object.fromEntries(KIT.flatMap((t) => t.L.map((x, i) => ["k" + t.k + "abc"[i], [t.who[i], x]])));
export const KIT_EV = [3, 12.5, 22];   // セリフの じこく（へやの ものさし＝ほんとうの びょう）

// ---- ステージ（ローカル座標：まんなかが 0、レールは z=0 の まわり）。 はしらは |z|≧8 ----
export function kitStage(k, h){
    const Z = (i, a, b) => (i % 2 ? 1 : -1) * (a + (i * 7) % b), lat = h.lat || (() => 0);
    // けしきは レールの ぐにゃぐにゃに ついて いく（レールの そばの ものだけ。とおくの かざりは そのまま）
    const sh = (x, z) => { const a = Math.abs(z); return lat(x) * (a <= 18 ? 1 : a >= 26 ? 0 : (26 - a) / 8); };
    // 2026-12-20：レールの すぐ そばに ある かざり（たかい もの）は たてない（レールを すりぬける ように 見えた：ぜんまいの とけいとう など）
    const rail = h.rail || [];
    const rd = (x, z, y0, y1) => { let m = 1e9; for(const q of rail){ if(q[2] - .6 > y1 || q[2] + 1.4 < y0) continue; const dx = q[0] - x, dz = q[1] - z, d = dx * dx + dz * dz; if(d < m) m = d; } return Math.sqrt(m); };
    let grp = false;   // true の あいだは まとまりの もの（はぐるま）を ぜんぶ おく
    const bad = (Q, x, z, rad, y, hh) => !grp && rail.length > 0 && Q === h.S && hh > .5 && rd(x, z, y, y + hh) < rad + 1.8;
    const s = (Q, x, y, z, w, hh, d, ...r) => { const zz = z + sh(x, z); if(bad(Q, x, zz, Math.max(w, d) / 2, y, hh)) return; return h.s(Q, x, y, zz, w, hh, d, ...r); },
        cy = (Q, x, y, z, rt, rb, hh, ...r) => { const zz = z + sh(x, z); if(bad(Q, x, zz, Math.max(rt, rb), y, hh)) return; return h.cy(Q, x, y, zz, rt, rb, hh, ...r); },
        sp = (Q, x, y, z, rr, ...r) => { const zz = z + sh(x, z); if(bad(Q, x, zz, rr, y - rr, rr * 2)) return; return h.sp(Q, x, y, zz, rr, ...r); }, S = h.S, GL = h.GL;
    if(k === 14){   // こおりの どうくつ：つらら・こおりの はしら・ゆきの ゆか
        for(let i = 0; i < 28; i++){ const x = 38 - i * 2.9, z = Z(i, 9, 11); cy(S, x, 0, z, 0, 1.1 + (i % 3) * .4, 3.5 + (i % 4) * 1.5, i % 3 ? "#bfeaff" : "#9ad8ff", 6); cy(S, x + 1.2, 11 - 2.6 - (i % 3), z + .6, 1.0, 0, 2.6 + (i % 3), "#d8f4ff", 6); }
        for(let i = 0; i < 12; i++) sp(GL, 36 - i * 6.6, .25, (i % 2 ? 1 : -1) * 5.4, 1.3, "#ffffff", .2, 8);
        for(let x = 38; x >= -42; x -= 4) s(GL, x, .04, 0, 1.6, .04, 7.5, (x / 4 | 0) % 2 ? "#e8f8ff" : "#cfeeff");
    } else if(k === 15){   // ようがんの たに：くろい いわ・ひかる ようがんの かわ・たかい がけ
        for(let i = 0; i < 22; i++){ const x = 38 - i * 3.6, z = Z(i, 9, 10); cy(S, x, 0, z, .8 + (i % 3) * .5, 2.2 + (i % 3) * .8, 3 + (i % 4) * 2, i % 2 ? "#3a2420" : "#2a1814", 5); sp(GL, x, 3.2 + (i % 4) * 2, z, .5, "#ff7a2a", 1, 5); }
        for(const sz of [-1, 1]) for(let x = 38; x >= -42; x -= 5) s(GL, x, .05, sz * 6.2, 4, .08, 1.6, (x / 5 | 0) % 2 ? "#ff7a1a" : "#ffb02a");
        for(let i = 0; i < 6; i++) sp(S, 30 - i * 14, 0, (i % 2 ? 1 : -1) * 20, 5 + (i % 3) * 2, "#3a2420", .8, 7);
    } else if(k === 16){   // ぜんまいの とけいとう：おおきな はぐるま・とけいの もじばん
        for(let i = 0; i < 9; i++){ const x = 34 - i * 9, z0 = (i % 2 ? 1 : -1) * (13 + (i * 3) % 5), r = 3.2 + (i % 3) * 1.1, hit = (zz) => rd(x, zz + sh(x, zz), 0, 2.2) < r + .8 + 1.8; let z = z0; if(rail.length && hit(z)) z = -z0; if(rail.length && hit(z)) continue; grp = true; cy(S, x, 0, z, r, r, .9, i % 2 ? "#c8a040" : "#a8803a", 14); cy(S, x, .9, z, r * .82, r * .82, .35, "#6a4a1a", 14); cy(S, x, 1.2, z, .5, .5, 1.6, "#ffe27a", 6); for(let q = 0; q < 10; q++){ const a = q / 10 * TAU; s(S, x + cs(a) * (r + .35), 0, z + sn(a) * (r + .35), .9, .9, .9, "#c8a040"); } grp = false; }
        for(let x = 38; x >= -42; x -= 8) for(const sz of [-1, 1]){ cy(S, x, 0, sz * 9.4, .5, .6, 8, "#7a5a2a", 6); sp(GL, x, 8.4, sz * 9.4, .6, "#ffe27a", 1, 6); }
        // 2026-12-24：文字盤は レールの 上に 立てる（寝かせた 円盤が 線路を つらぬき、通る ときに 画面の 下が まっ白に なった）
        cy(GL, -40.5, 7.4, 0, 3, 3, .15, "#e8d8a8", 18); GL[GL.length - 1].rz = Math.PI / 2;   // へやの 原点に あわせて おく（cy が ずらす）
        for(let q = 0; q < 12; q++){ const a = q / 12 * TAU; sp(GL, -40.3, 7.4 + cs(a) * 2.4, sn(a) * 2.4, .2, "#3a2a10", 1, 4); }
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

// ---- へや専用しかけの モデル（art.js から よばれる）----
export function kitModels(M, box, cyl, sph){
    { const P = M("kt_crystal"); cyl(P, 0, .2, 0, 0, .5, 1.3, "#bfeaff", 5); cyl(P, 0, -1.0, 0, .5, 0, 1.2, "#8ad0ff", 5); }
    { const P = M("kt_rock"); sph(P, 0, 0, 0, .9, "#2a1814", 1, 7); sph(P, .4, .3, .1, .5, "#4a2a20", 1, 6); sph(P, -.3, -.2, .5, .4, "#ff7a2a", 1, 5); }
    { const P = M("kt_book"); box(P, -.55, 0, -.4, 1.1, .1, .8, "#c83a3a"); box(P, -.5, .1, -.35, 1.0, .05, .7, "#fff6e0"); box(P, -.55, -.02, -.4, .08, .14, .8, "#7a1a1a"); }
    { const P = M("kt_book2"); box(P, -.55, 0, -.4, 1.1, .1, .8, "#3a7ac8"); box(P, -.5, .1, -.35, 1.0, .05, .7, "#fff6e0"); }
    { const P = M("kt_ball"); sph(P, 0, 0, 0, .75, "#ff5a7a", 1, 9); cyl(P, 0, -.12, 0, .76, .76, .24, "#ffd83a", 9); }
    { const P = M("kt_block"); box(P, -.6, -.6, -.6, 1.2, 1.2, 1.2, "#5aa8ff"); box(P, -.3, .6, -.3, .6, .4, .6, "#ffd83a"); }
    { const P = M("kt_sat"); sph(P, 0, 0, 0, .6, "#d8d8f0", 1, 8); box(P, -2.3, -.05, -.45, 1.7, .1, .9, "#3a6ae8"); box(P, .6, -.05, -.45, 1.7, .1, .9, "#3a6ae8"); sph(P, 0, .75, 0, .2, "#ff5a5a", 1, 5); }
    { const P = M("kt_kelp"); cyl(P, 0, 0, 0, .12, .28, 3.2, "#2a9a5a", 5); cyl(P, 0, 3.1, 0, .08, .14, 2.2, "#3ac07a", 5); sph(P, 0, 5.4, 0, .25, "#9affc8", 1, 5); }
    { const P = M("kt_sign"); box(P, -1.0, 0, -.1, 2.0, .8, .14, "#2a1a3a"); box(P, -.9, .08, -.18, 1.8, .64, .06, "#ff2aa8"); }
    { const P = M("kt_sign2"); box(P, -1.0, 0, -.1, 2.0, .8, .14, "#102a3a"); box(P, -.9, .08, -.18, 1.8, .64, .06, "#2affea"); }
    { const P = M("kt_pylon"); cyl(P, 0, 0, 0, .35, .6, 5, "#e8c070", 4); cyl(P, 0, 5, 0, 0, .35, 1.2, "#ffe9a0", 4); }
}

// ---- へやの つなぎめ えんしゅつ（2026-12-17）：「バックで つぎへ」「そらから つぎへ」----
//  LINK[k] = {en: はいる ときの えんしゅつ, ex: でる ときの えんしゅつ}   0＝なし 1＝バック 2＝そら
//  そらは そとの へやだけ（てんじょうが ある へやでは やらない）
const NOL = {en: 0, ex: 0};
let LINK = {};
export const setLinks = (m) => { LINK = m || {}; };
export const SKYOK = new Set([15, 17, 19, 21, 23]);
export function makeLinks(ro, force){
    const m = {}, isKit = (k) => k >= 14 && k <= 23, put = (i, t) => { const B = ro[i], A = ro[i - 1]; (m[B] = m[B] || {en: 0, ex: 0}).en = t; (m[A] = m[A] || {en: 0, ex: 0}).ex = t; };
    if(typeof force === "number"){   // テスト用：ぜんぶ おなじ つなぎ
        for(let i = 1; i < ro.length; i++){ const B = ro[i], A = ro[i - 1]; if(!isKit(B)) continue; let t = force; if(t === 2 && (!SKYOK.has(B) || !SKYOK.has(A))) t = 1; (m[B] = m[B] || {en: 0, ex: 0}).en = t; if(t) (m[A] = m[A] || {en: 0, ex: 0}).ex = t; }
        return m; }
    // 2026-12-21：バックは「トロッコ きゅうこうか」（ねずみの ホームランで うしろむきに とばされる）だけ ここで つなぐ。 もう1つは ぜんまいの とけいとう（BACKWARD）。 「そらから つぎへ」は やめた（空は つりばしと ふうせんの そらだけ）
    const i5 = ro.indexOf(5), home = i5 >= 0 && i5 + 1 < ro.length && isKit(ro[i5 + 1]) ? i5 + 1 : -1;
    if(home >= 0) put(home, 1);
    return m;
}
const linkOf = (k) => LINK[k] || NOL;
// ---- うしろむきで すすむ へや（くるっと うしろを むいて すすむ）----
export const BACKWARD = new Set([16]);   // 2026-12-21：うしろむきの まま すすむ のは ぜんまいの とけいとう（時間が まきもどる）だけ
export const psiOf = (k, u) => {
    const L = linkOf(k), P = Math.PI;
    if(BACKWARD.has(k)){ const a = L.en === 1 ? 1 : ES((u - 1) / 2.2), b = L.ex === 1 ? 1 : 1 - ES((u - 28) / 2.2); return P * a * b; }
    if(L.en === 1 || L.ex === 1){ const a = L.en === 1 ? 1 - ES((u - .5) / 2.6) : 0, b = L.ex === 1 ? ES((u - 27.4) / 2.6) : 0; return P * Math.max(a, b); }   // バックで はいって くるっと まえむきに／おわりに くるっと うしろむきに
    return 0;
};
// ふつうの へや（0〜12）の おわり：つぎが「バックで はいる へや」なら、おわりの 3びょうで くるっと うしろむきに なる（つぎの へやの はじまりと むきが ぴったり つながる）
export const exitBack = (k) => k < 14 && linkOf(k).ex === 1;
export const exitPsi = (k, u, d) => exitBack(k) ? Math.PI * ES((u - (d - 3.4)) / 2.8) : 0;
export const backDir = (k, u) => BACKWARD.has(k) && psiOf(k, u) > Math.PI / 2 ? -1 : 1;
const SKY_H = 26;
export const skyOff = (k, u) => { const L = linkOf(k); let h = 0; if(L.en === 2) h = Math.max(h, SKY_H * (1 - ES((u - .3) / 4.4))); if(L.ex === 2) h = Math.max(h, SKY_H * ES((u - 25.6) / 4.6)); return h; };
// ---- ライドの じょうたい（カメラ）----
export function kitState(k, u){
    const r = k === 21 ? .09 : k === 23 ? .05 : .03, psi = psiOf(k, u), L = linkOf(k);   // うちゅうは ふわ〜っと ゆれる
    let yOff = 0, pitch = 0, fov = 71 + (k % 3), kick = 0, shake = false, roll = r * sn(u * (.8 + (k % 3) * .2) + k);
    if(L.en === 2){ const f = 1 - ES((u - .3) / 4.4); yOff += SKY_H * f; pitch += .3 * f; fov += 16 * f; roll += .12 * sn(u * 2.6) * f; if(u < 4.7) shake = true; if(u > 4.6 && u < 7) kick = Math.max(kick, .6 * Math.exp(-(u - 4.6) * 2.8)); }
    if(L.ex === 2){ const f = ES((u - 25.6) / 4.6); yOff += SKY_H * f; pitch -= .2 * f; fov += 12 * f; roll += .1 * sn(u * 2.2) * f; if(f > .02 && f < .98) shake = true; }
    if((L.en === 1 && u > .4 && u < 3.4) || (L.ex === 1 && u > 27 && u < 30.4)) shake = true;
    return {psi, roll, fov, yOff, pitch, kick, shake};
}
// ---- セリフ ----
export function kitEvents(R, at){ for(let k = 14; k <= 23; k++) KIT_EV.forEach((t, i) => at(k, t, "k" + k + "abc"[i])); }
// ---- こうかおん・フラッシュ ----
export function kitFx(C){
    const {boom, flash} = C, FX = {};
    for(const t of KIT) FX[t.k] = (g, R, V, u, once) => {
        for(let q = 0; q < 4; q++) once("a" + q, 4 + q * 6.5, () => g.sfx(t.sfx));
        once("ev", 9.0, () => { g.sfx("sparkle"); boom(R, t.boom); flash(R, .3, t.fl); });
        const L = LINK[t.k] || NOL;   // つなぎめ えんしゅつ
        if(t.k === 16 && L.en !== 1) once("rw0", .8, () => { g.sfx("whoosh"); g.sfx("tick"); boom(R, "時計の はりが ぎゃくまわり！ 時間が まきもどる〜！"); flash(R, .25, "#cfe8ff"); });
        if(t.k === 16 && L.ex !== 1) once("rw1", 27.5, () => { g.sfx("whoosh"); g.sfx("chime"); boom(R, "ゴーン！ 時間が もとに もどったよ"); flash(R, .25, "#fff0c0"); });
        if(L.en === 1) once("en1", .9, () => { g.sfx("whoosh"); boom(R, "くるっ！ バックで とうちゃく！"); flash(R, .25, "#ffffff"); });
        if(L.en === 2){ once("en2a", .2, () => { g.sfx("whoosh"); boom(R, "ヒュルルル〜〜ッ！ そらから まいおりる！"); flash(R, .3, "#cfe8ff"); }); once("en2b", 4.6, () => { g.sfx("thunk"); g.sfx("sparkle"); boom(R, "ドスーン！ とうちゃく！"); flash(R, .4, "#ffffff"); }); }
        if(L.ex === 1) once("ex1", 27.4, () => { g.sfx("whoosh"); boom(R, "バックで つぎの エリアへ！"); flash(R, .25, "#ffffff"); });
        if(L.ex === 2) once("ex2", 26.2, () => { g.sfx("whoosh"); g.sfx("sparkle"); boom(R, "そらへ とびだせ〜！"); flash(R, .35, "#fff6c0"); });
    };
    return FX;
}

// 大きな ものは、曲がった レールの どこからも r m 以上 はなれた 場所に だけ 置く（中を 通り抜けない：2026-12-23）
const FAR = new Map();
function farSpot(P, A, id, s, side, lat, y, r){
    const a = P(A(0), 0, 0), b = P(A(1), 0, 0), key = [id, a.x, a.z, b.x, b.z].map((v) => typeof v === "number" ? v.toFixed(1) : v).join(":"); if(FAR.has(key)) return FAR.get(key);
    const track = []; for(let q = A(0); q <= A(1); q += 1.5) track.push(P(q, 0, 0));
    let out = null; for(const [sd, d] of [[side, lat], [-side, lat], [side, lat + 3], [-side, lat + 3], [side, lat + 6], [-side, lat + 6]]){ const c = P(s, sd * d, y); if(track.every((t) => Math.hypot(t.x - c.x, t.z - c.z) >= r)){ out = c; break; } }
    FAR.set(key, out); return out;
}

// ---- へや せんようの しかけ（その へや だけの うごく しくみ）----
const ES = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const RGB = {ice: [.8, .95, 1], fire: [1, .55, .12], gold: [1, .85, .4], pink: [1, .45, .7], cyan: [.3, 1, 1], white: [1, 1, .9], mag: [1, .2, .8], lime: [.6, 1, .3], blue: [.35, .6, 1]};
function kitMech(k, X){
    const {P, PF, D, T, u, sv, A, vis, glow, star, mdl, tk, g} = X, N = (n) => Array.from({length: n}, (_, i) => i);
    if(k === 14){
        // ① ひかりの アーチ：ちかづくと じゅんばんに ぱっと ひかる
        for(let n = 0; n < 11; n++){ const s = A(.07 + n * .085); if(!vis(s)) continue; const d = s - sv, on = d < 3 ? ES((d + 10) / 6) : 0, a = .22 + .78 * on * (.7 + .3 * Math.sin(T * 6 + n));
            for(let j = 0; j < 18; j++){ const t = j / 18 * TAU, p = P(s, cs(t) * 4.6, 2.6 + sn(t) * 3.9); glow(p.x, p.y, p.z, .5 + on * .35, j % 2 ? RGB.ice : RGB.white, a); } }
        // ② おちてくる こおりの けっしょう → わって きらきら
        for(let n = 0; n < 9; n++){ const s = A(.09 + n * .1), per = 3.4, ph = ((T + n * 1.3) % per) / per, side = n % 2 ? 1 : -1; if(!vis(s)) continue;
            if(ph < .55){ const f = ph / .55, y = 12 - 12 * f * f, p = P(s, side * (4.2 + (n % 3) * .8), y); mdl("kt_crystal", p, T * 2 + n, 0, 1.3); }
            else if(ph < .95){ const f = (ph - .55) / .4; for(let j = 0; j < 10; j++){ const a = j / 10 * TAU + n, r = 2.6 * f, p = P(s + cs(a) * r, side * (4.2 + (n % 3) * .8) + sn(a) * r, .4 + (1 - (1 - f) * (1 - f)) * 2.6 - f * f * 2); star(p.x, p.y, p.z, .42 * (1 - f * .6), RGB.ice, 1 - f); }
                if(ph - .55 < .02) tk("c" + n, 9, () => g.sfx("sparkle")); } }
        // ③ ふぶき
        { const ss = ES((u - 18) / 3) * (1 - ES((u - 29) / 2)) * .8 + .18; for(let i = 0; i < 52; i++){ const f = 1.5 + (i * 29) % 18, lat = ((T * (3 + i % 3) + i * 4.1) % 24) - 12, y = ((i * 53) % 50) / 10 + .4 - (T * .8 + i * .3) % 1.2; const q = PF(sv + f, lat, Math.max(.2, y)); star(q.x, q.y, q.z, .24 + (i % 3) * .08, RGB.white, ss); } }
    } else if(k === 15){
        // ① ようがんの ふんすい：まず じめんが ひかり → ドンッ！
        for(let n = 0; n < 9; n++){ const s = A(.1 + n * .1), side = n % 2 ? 1 : -1, lat = side * 5.2, per = 4.2, ph = ((T + n * 1.7) % per); if(!vis(s)) continue;
            if(ph < 1.3){ const f = ph / 1.3; for(let j = 0; j < 14; j++){ const a = j / 14 * TAU, r = .8 + f * 1.8, p = P(s + cs(a) * r, lat + sn(a) * r, .15); glow(p.x, p.y, p.z, .5, RGB.fire, .35 + f * .6); } if(ph < .03) tk("w" + n, 9, () => g.sfx("rumble")); }
            else if(ph < 3.4){ const f = (ph - 1.3) / 2.1, hh = 11 * Math.sin(Math.min(1, f * 1.4) * Math.PI * .5) * (1 - ES((f - .7) / .3)); if(ph - 1.3 < .03) tk("e" + n, 9, () => g.sfx("boom")); for(let j = 0; j < 22; j++){ const yy = j / 22 * hh, w = 1.5 - yy * .06, p = P(s + sn(j * 2.1 + T * 7) * .4, lat + cs(j * 1.7 + T * 6) * w * .4, yy + .3); glow(p.x, p.y, p.z, 1.1 + (j % 3) * .4, j % 2 ? RGB.fire : RGB.gold, .85 * (1 - j / 30)); } } }
        // ② なげられる ようがんの いわ：みちの うえを おおきく とぶ
        for(let n = 0; n < 6; n++){ const per = 3.6, ph = ((T + n * .6) % per) / per, s = sv + 12 + n * 3.4; const lat = -9 + 18 * ph, y = 2 + 9 * (1 - (2 * ph - 1) * (2 * ph - 1)); const p = PF(s, lat * (n % 2 ? -1 : 1), y); mdl("kt_rock", p, T * 3 + n, T * 2, 1.4); for(let j = 1; j < 5; j++){ const l2 = -9 + 18 * Math.max(0, ph - j * .03), y2 = 2 + 9 * (1 - (2 * Math.max(0, ph - j * .03) - 1) ** 2), q = PF(s, l2 * (n % 2 ? -1 : 1), y2); glow(q.x, q.y, q.z, .9 - j * .15, RGB.fire, .6 - j * .12); } }
        // ③ ひのこの あめ
        for(let i = 0; i < 40; i++){ const f = 1.5 + (i * 31) % 20, lat = ((i * 17) % 21) - 10, y = 10 - ((T * 1.6 + i * .37) % 1) * 10; const q = PF(sv + f, lat, y); star(q.x, q.y, q.z, .2, i % 3 ? RGB.fire : RGB.gold, .8); }
    } else if(k === 16){
        // ① おおきな はぐるま（ならんで まわる）
        for(let n = 0; n < 8; n++){ const s = A(.08 + n * .11); if(!vis(s)) continue; const p = farSpot(P, A, "gear" + n, s, (n % 2 ? 1 : -1), 10.5, 5.5, 7.5); if(!p) continue; D.push({m: "ch_gear", x: p.x, y: p.y, z: p.z, yaw: p.yaw + Math.PI / 2, rx: T * (n % 2 ? -.8 : .8), sx: 2.6, sy: 2.6, sz: 2.6}); }
        // ② ふりこ：ゆっくり ゆれる（きちんと チクタク）
        for(let n = 0; n < 7; n++){ const s = A(.1 + n * .12); if(!vis(s)) continue; const side = n % 2 ? 1 : -1, p = P(s, side * 8.2, 12); D.push({m: "ch_hammer", x: p.x, y: p.y, z: p.z, yaw: p.yaw, rx: Math.sin(T * 2.1 + n * 1.1) * .8, sx: 2.6, sy: 2.6, sz: 2.6}); tk("p" + n + Math.round(Math.sin(T * 2.1 + n * 1.1)), 99, () => {}); }
        // ③ 時間が まきもどる：おおきな 時計の はりが ぎゃくまわり（これで ジープも うしろむきに まきもどる）
        for(let n = 0; n < 4; n++){ const s = A(.07 + n * .21); if(!vis(s)) continue; const R0 = 4.6, cy = 8.6, hand = (ang, len, w, col) => { for(let i = 1; i <= len; i++){ const p = P(s, cs(ang) * i * 1.0, cy + sn(ang) * i * 1.0); glow(p.x, p.y, p.z, w, col, .9); } };
            for(let j = 0; j < 12; j++){ const a = j / 12 * TAU, p = P(s, cs(a) * R0, cy + sn(a) * R0); glow(p.x, p.y, p.z, j % 3 ? 1.3 : 2.2, RGB.gold, .9); }
            for(let j = 0; j < 36; j++){ const a = j / 36 * TAU, p = P(s, cs(a) * (R0 + .5), cy + sn(a) * (R0 + .5)); glow(p.x, p.y, p.z, .6, RGB.white, .45); }
            hand(Math.PI / 2 + T * 2.4 + n, 4, 1.7, RGB.cyan); hand(Math.PI / 2 + T * .5 + n, 3, 2.4, RGB.gold);
            { const p = P(s, 0, cy); glow(p.x, p.y, p.z, 3.2, RGB.white, .9); } }
        // ③ チクタクの ひかりの なみ（1びょうごとに ひろがる）
        { const ph = T % 1, f = ph, rr = 1.5 + f * 8; if(ph < .02) tk("tk" + (T | 0), 1, () => g.sfx("thunk")); for(let j = 0; j < 24; j++){ const a = j / 24 * TAU, p = PF(sv + 12 + cs(a) * 0, cs(a) * rr, 2.6 + sn(a) * rr * .9); star(p.x, p.y, p.z, .5 * (1 - f * .5), RGB.gold, .9 * (1 - f)); } }
    } else if(k === 17){
        // ① みなもの なみ（わっかが ひろがる）
        for(let n = 0; n < 12; n++){ const s = A(.06 + n * .08); if(!vis(s)) continue; const side = n % 2 ? 1 : -1, ph = ((T * .55 + n * .37) % 1); for(let q = 0; q < 2; q++){ const f = (ph + q * .5) % 1, r = f * 4.2; for(let j = 0; j < 16; j++){ const a = j / 16 * TAU, p = P(s + cs(a) * r, side * 6 + sn(a) * r, .12); glow(p.x, p.y, p.z, .38, n % 2 ? RGB.cyan : RGB.pink, .8 * (1 - f)); } } }
        // ② ひかりの たまの ぴょんぴょん（みちの うえを とびこえる）
        for(let n = 0; n < 8; n++){ const per = 2.6, ph = ((T + n * .33) % per) / per, s = sv + 6 + n * 4.4, side = n % 2 ? 1 : -1, lat = side * (8 - 16 * ph), y = 2.4 + 8 * (1 - (2 * ph - 1) ** 2); const p = PF(s, lat, y); glow(p.x, p.y, p.z, 1.3, [RGB.cyan, RGB.pink, RGB.gold, RGB.lime][n % 4], .95); const q = PF(s, side * (8 - 16 * Math.max(0, ph - .05)), 2.4 + 8 * (1 - (2 * Math.max(0, ph - .05) - 1) ** 2)); glow(q.x, q.y, q.z, .8, RGB.white, .5); }
        // ③ ふんすい
        for(let n = 0; n < 7; n++){ const s = A(.1 + n * .12); if(!vis(s)) continue; const side = n % 2 ? -1 : 1, per = 2.4; for(let j = 0; j < 12; j++){ const ph = ((T + j * .12 + n * .4) % per) / per, p = P(s, side * (5.4 + ph * 3), 7 * ph * (1.6 - ph * 1.2) + .3); glow(p.x, p.y, p.z, .36, RGB.cyan, .85 * (1 - ph * .5)); } }
    } else if(k === 18){
        // ① とびまわる ほん（パタパタ）
        for(let n = 0; n < 11; n++){ const a = T * .9 + n * .6, p = PF(sv + 5 + (n * 3.3) % 24, Math.sin(a) * 5.5, 5 + Math.cos(a * 1.3) * 1.8); mdl(n % 2 ? "kt_book2" : "kt_book", p, p.yaw + a, Math.sin(T * 9 + n) * .7, 1.5); }
        // ② おおきな ほんが ぱかっと ひらく → ひかりが ふきだす
        for(let n = 0; n < 7; n++){ const s = A(.1 + n * .12); if(!vis(s)) continue; const side = n % 2 ? 1 : -1, ph = ((T + n * 1.1) % 3.6) / 3.6, op = ES(Math.sin(ph * Math.PI) * 1.6), p = P(s, side * 6.8, 1.2); mdl(n % 2 ? "kt_book2" : "kt_book", p, p.yaw, -op * 1.2, 3.2);
            if(op > .3) for(let j = 0; j < 10; j++){ const f = ((T * 1.4 + j * .1 + n) % 1), q = P(s + sn(j * 2.7) * .8, side * 6.8 + cs(j * 1.9) * .8, 1.6 + f * 4.5); star(q.x, q.y, q.z, .3, j % 2 ? RGB.gold : RGB.white, op * (1 - f)); } }
        // ③ ふわふわ ページ（うえへ のぼる）
        for(let i = 0; i < 36; i++){ const f = 1.5 + (i * 29) % 20, lat = ((i * 23) % 19) - 9.5, y = ((T * .5 + i * .31) % 1) * 9; const q = PF(sv + f, lat, y); star(q.x, q.y, q.z, .3, RGB.white, .75 * (1 - y / 11)); }
    } else if(k === 19){
        // ① ピラミッドの ひかりの はしら
        for(let n = 0; n < 6; n++){ const s = A(.1 + n * .16); if(!vis(s)) continue; const side = n % 2 ? 1 : -1, pu = .6 + .4 * Math.sin(T * 2 + n); for(let j = 0; j < 16; j++){ const p = P(s, side * 14, j * .95 + 1); glow(p.x, p.y, p.z, 1.0 + (j % 2) * .4, j % 2 ? RGB.gold : RGB.white, .5 * pu * (1 - j / 20)); } }
        // ② すなの たつまき
        for(let n = 0; n < 4; n++){ const s = A(.16 + n * .22), side = n % 2 ? 1 : -1; if(!vis(s)) continue; for(let j = 0; j < 30; j++){ const h = j / 30 * 11, a = T * 5 + j * .8 + n, r = .6 + h * .32, p = P(s + sn(a) * r, side * 7.5 + cs(a) * r, h + .2); glow(p.x, p.y, p.z, .6 + h * .06, j % 2 ? RGB.gold : [.95, .8, .5], .7 * (1 - h / 15)); } }
        // ③ オアシスの かがやき（きらきら ゆらゆら）
        for(let i = 0; i < 26; i++){ const f = 2 + (i * 31) % 20, lat = ((i * 19) % 17) - 8.5, y = .2 + ((T * .6 + i * .27) % 1) * 3; const q = PF(sv + f, lat, y); star(q.x, q.y, q.z, .26, RGB.white, .7 * (1 - y / 4)); }
    } else if(k === 20){
        // ① はねる ボール
        for(let n = 0; n < 12; n++){ const s = A(.05 + n * .08), side = n % 2 ? 1 : -1; if(!vis(s)) continue; const ph = ((T * 1.2 + n * .31) % 1), y = .75 + 5 * 4 * ph * (1 - ph), p = P(s, side * (6 + (n % 3) * 1.2), y); mdl("kt_ball", p, 0, 0, 1.2 - 0.25 * (ph < .08 || ph > .92 ? 1 : 0)); if(ph < .02) tk("b" + n + (T | 0), 9, () => g.sfx("boing")); }
        // ② ふってくる つみき → ぽんっと きらきら
        for(let n = 0; n < 8; n++){ const s = A(.07 + n * .11), side = n % 2 ? -1 : 1; if(!vis(s)) continue; const per = 3.2, ph = ((T + n * .9) % per) / per; if(ph < .5){ const y = 14 - 14 * (ph / .5) ** 2, p = P(s, side * 5.4, y + .6); mdl("kt_block", p, T * 1.5 + n, T * 2, 1.1); } else if(ph < .8){ const p = P(s, side * 5.4, .6); mdl("kt_block", p, n, 0, 1.1); const f = (ph - .5) / .3; for(let j = 0; j < 8; j++){ const a = j / 8 * TAU, q = P(s + cs(a) * f * 2, side * 5.4 + sn(a) * f * 2, 1 + f * 2); star(q.x, q.y, q.z, .36, [RGB.pink, RGB.gold, RGB.cyan, RGB.lime][j % 4], 1 - f); } } }
        // ③ びっくりばこ（ばねが のびて ぴょーん）
        for(let n = 0; n < 5; n++){ const s = A(.12 + n * .18); if(!vis(s)) continue; const side = n % 2 ? 1 : -1, ph = ((T + n * 1.4) % 3.4) / 3.4, e = ES((ph - .3) / .15) * (1 - ES((ph - .75) / .15)), p = P(s, side * 6.6, 0); D.push({m: "ch_jackbox", x: p.x, y: p.y, z: p.z, yaw: p.yaw + Math.PI * (side > 0 ? .5 : -.5), sx: 1.3, sy: 1.3, sz: 1.3}); if(e > .02){ D.push({m: "ch_jackspring", x: p.x, y: p.y + 1.5, z: p.z, yaw: p.yaw, sx: 1.3, sy: 1.3 + e * 14, sz: 1.3}); D.push({m: "ch_jackhead", x: p.x, y: p.y + 1.7 + e * 2.9, z: p.z, yaw: p.yaw + Math.PI * (side > 0 ? .5 : -.5), sx: 1.3, sy: 1.3, sz: 1.3}); } }
    } else if(k === 21){
        // ① ぐるぐる まわる じんこうえいせい
        for(let n = 0; n < 6; n++){ const s = A(.12 + n * .15); if(!vis(s)) continue; const a = T * (.7 + n * .1) + n, p = P(s + cs(a) * 11, sn(a) * 11, 8 + sn(a * 2) * 2); mdl("kt_sat", p, T + n, 0, 1.6); }
        // ② すいせい（ながい しっぽ）
        for(let n = 0; n < 4; n++){ const per = 3.2, ph = ((T + n * .8) % per) / per; for(let j = 0; j < 12; j++){ const f = Math.max(0, ph - j * .018), p = PF(sv + 30 - f * 50 + n * 3, (n % 2 ? -1 : 1) * (14 - f * 10), 14 - f * 9 + n); star(p.x, p.y, p.z, .7 - j * .045, j ? RGB.cyan : RGB.white, .95 * (1 - j / 14)); } }
        // ③ むじゅうりょく：ふわふわ うかぶ かけら
        for(let i = 0; i < 30; i++){ const f = 2 + (i * 31) % 22, a = T * .4 + i, lat = Math.sin(a) * 7, y = 2 + ((i * 17) % 60) / 10 + Math.cos(a * 1.3) * 1.5, q = PF(sv + f, lat, y); mdl(i % 3 ? "kt_crystal" : "kt_block", q, T * .7 + i, T * .9 + i, .45 + (i % 3) * .1); }
    } else if(k === 22){
        // ① ゆれる ひかる こんぶ（かいそう）
        for(let n = 0; n < 14; n++){ const s = A(.05 + n * .07); if(!vis(s)) continue; const side = n % 2 ? 1 : -1, p = P(s, side * (7 + (n % 3) * 1.5), 0); mdl("kt_kelp", p, p.yaw, Math.sin(T * 1.2 + n) * .22, 1.2 + (n % 3) * .25); }
        // ② あわの はしら
        for(let n = 0; n < 8; n++){ const s = A(.07 + n * .11); if(!vis(s)) continue; const side = n % 2 ? -1 : 1; for(let j = 0; j < 16; j++){ const ph = ((T * .5 + j * .07 + n * .21) % 1), p = P(s + sn(j * 3.1) * .5, side * (4.2 + cs(j * 2.3) * .5), ph * 10 + .3); glow(p.x, p.y, p.z, .28 + (j % 3) * .1, RGB.white, .8 * (1 - ph * .6)); } }
        // ③ ひかりの カーテン（ゆらゆら）とランタン
        for(let n = 0; n < 9; n++){ const s = A(.08 + n * .1); if(!vis(s)) continue; const side = n % 2 ? 1 : -1, y = 6 + Math.sin(T * 1.1 + n) * 1.2, p = P(s, side * 6, y); glow(p.x, p.y, p.z, 2.0 + Math.sin(T * 2 + n) * .3, [RGB.cyan, RGB.pink, RGB.lime][n % 3], .8); for(let j = 1; j < 6; j++){ const q = P(s, side * 6, y - j * .9); glow(q.x, q.y, q.z, .5, RGB.white, .4 * (1 - j / 6)); } }
    } else if(k === 23){
        // ① ネオン かんばん（じゅんばんに ぴかぴか）
        for(let n = 0; n < 14; n++){ const s = A(.05 + n * .07); if(!vis(s)) continue; const side = n % 2 ? 1 : -1, on = Math.sin(T * 3 - n * .8) > -.1, p = P(s, side * 8.8, 4 + (n % 3) * 2); mdl(n % 2 ? "kt_sign" : "kt_sign2", p, p.yaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2), 0, 1.6); if(on) glow(p.x, p.y, p.z, 3.2, n % 2 ? RGB.mag : RGB.cyan, .55); }
        // ② レーザー（ぐるぐる はしる ひかりの せん）
        for(let n = 0; n < 4; n++){ const s = sv + 8 + n * 7, ang = Math.sin(T * 1.3 + n * 1.2) * 1.1, col = n % 2 ? RGB.cyan : RGB.mag; for(let j = 0; j < 20; j++){ const f = j / 19, p = PF(s, (n % 2 ? -1 : 1) * 10 * (1 - f) + ang * f * 8, 9 - f * 3); glow(p.x, p.y, p.z, .55, col, .85 * (1 - f * .4)); } }
        // ③ ホログラムの リング（くぐると ひかる）
        for(let n = 0; n < 9; n++){ const s = A(.08 + n * .1); if(!vis(s)) continue; const d = s - sv, on = d < 2 ? ES((d + 8) / 6) : 0, hue = [RGB.mag, RGB.cyan, RGB.gold, RGB.lime][n % 4]; for(let j = 0; j < 20; j++){ const t = j / 20 * TAU, p = P(s, cs(t) * 4.8, 2.6 + sn(t) * 4.2); glow(p.x, p.y, p.z, .5 + on * .3, hue, .3 + .6 * on); } }
    }
}

// ---- ひかりの つぶ（へやごとの ざいりょう）----
export function kitGags(C, k, g, R, D, V, T){
    { const hh = skyOff(k, V.u), f = Math.min(1, hh / 6);   // そらの とちゅう：まわりを ひかりの すじが ながれる
        if(f > .02){ const up = V.u < 15 ? -1 : 1; for(let i = 0; i < 40; i++){ const a = i * 2.399, rad = 5 + (i % 6) * 3, yy = V.y + (((i * 7.3 + T * 26 * up) % 36) + 36) % 36 - 18, c = i % 3 ? [1, 1, 1] : [1, .9, .5]; D.push({s: "glow", x: V.x + Math.cos(a) * rad, y: yy, z: V.z + Math.sin(a) * rad, w: .5, h: 4.5, c, a: .55 * f}); } } }
    const t = KIT[k - 14]; if(!t) return;
    const {pp} = C, s0 = V.s, col = t.col, nc = col.length, dir = backDir(k, V.u), P = (f, lat, y) => pp(s0 + dir * f, lat, y), u = V.u;
    const glow = (x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a}), star = (x, y, z, w, c, a) => D.push({s: "star", x, y, z, w, h: w, c, a});
    { const rp = C.RP(), sb = rp.sb[k], sl = rp.eb[k] - sb, sv = V.s, kt = R._kt || (R._kt = {});
      kitMech(k, {P: (f, lat, y) => pp(f, lat, y), PF: (f, lat, y) => pp(dir < 0 ? 2 * sv - f : f, lat, y), D, T, u, sv, g, glow, star, A: (q) => sb + sl * q, vis: (s) => dir < 0 ? Math.abs(s - sv) < 46 : (s > sv - 4 && s < sv + 46),
        mdl: (m, p, yaw, rx, sc) => D.push({m, x: p.x, y: p.y, z: p.z, yaw, rx, sx: sc, sy: sc, sz: sc}),
        tk: (id, per, fn) => { const b = Math.floor(T / per); if(kt[id] !== b){ kt[id] = b; fn(); } }}); }
    if(t.pat === "fall"){ for(let i = 0; i < 46; i++){ const f = (T * .3 + i * .0217) % 1, p = P(1.5 + (i * 47) % 15, ((i * 31) % 17 - 8) * .8, 8 - f * 8); star(p.x, p.y, p.z, .38 + (i % 3) * .14, col[i % nc], .9); } }
    else if(t.pat === "rise"){ for(let i = 0; i < 40; i++){ const f = (T * .2 + i * .025) % 1, p = P(1.5 + (i * 43) % 14, ((i * 29) % 15 - 7) * .8 + sn(T + i) * .3, f * 7); glow(p.x, p.y, p.z, .45 + (i % 3) * .15, col[i % nc], .85 * sm(f * 6) * (1 - sm((f - .8) * 5))); } }
    else if(t.pat === "orbit"){ for(let r = 0; r < 2; r++) for(let j = 0; j < 14; j++){ const a = j / 14 * TAU + T * (r ? -1.1 : 1.3), rr = 3.6 + r * 1.8, p = P(9, cs(a) * rr, 3.4 + sn(a) * rr * .8); glow(p.x, p.y, p.z, .6, col[(j + r) % nc], .75); } }
    else if(t.pat === "ring"){ for(let q = 0; q < 3; q++){ const f = ((T / 1.5) + q / 3) % 1, rr = 1 + f * 9; for(let j = 0; j < 22; j++){ const a = j / 22 * TAU, p = P(7 + cs(a) * rr * .9, sn(a) * rr, .5 + f * .4); star(p.x, p.y, p.z, .5 * (1 - f * .4), col[(j + q) % nc], .85 * (1 - f)); } } }
    if(k === 19){   // すなあらし：13びょうめから ふいて 17〜27びょうで いちばん つよく、30びょうで おさまる（みちは ふさがない・うすい すなの すじ）
        const ss = sm((u - 13) / 3) * (1 - sm((u - 28) / 2.5));
        if(ss > .02){
            for(let i = 0; i < 64; i++){ const f0 = 1.4 + (i * 37) % 17, lat = ((T * (8 + i % 4) + i * 5.3) % 28) - 14, y = .3 + ((i * 53) % 40) / 10;
                for(let j = 0; j < 3; j++){ const p = P(f0, lat - j * .8, y); glow(p.x, p.y, p.z, .32 + (i % 3) * .12, col[(i + j) % nc], ss * (.62 - j * .17)); } }
            for(let i = 0; i < 6; i++){ const p = P(5 + i * 2.4, ((T * 5 + i * 7) % 20) - 10, 1.2 + (i % 3) * 1.1); glow(p.x, p.y, p.z, 4.5, col[i % nc], ss * .11); }   // うすい すなけむり
        }
    }
    if(t.pat === "swirl" && k !== 19){ for(let i = 0; i < 44; i++){ const f = (i / 44 + T * .12) % 1, a = f * 14 + i, rr = 1.8 + f * 3.8, p = P(7 + cs(a) * rr, sn(a) * rr * 1.1, .6 + f * 4); glow(p.x, p.y, p.z, .5 + (i % 3) * .12, col[i % nc], .8 * sm(f * 6) * (1 - sm((f - .85) * 6))); } }
}
