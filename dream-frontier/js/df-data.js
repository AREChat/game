// ===== ドリーム・フロンティアの データ（エンジンに よらない）=====
import {buildTrack} from "./df-coaster.js";
export const ZONES = {
    center: {fog: [.75, .88, 1], near: 46, far: 125, amb: [.56, .6, .72], light: [.4, .8, .45]},
    grove: {fog: [.42, .36, .7], near: 24, far: 90, amb: [.42, .44, .66], light: [.3, .8, .3]},
    sky: {fog: [.62, .84, 1], near: 60, far: 150, amb: [.6, .64, .76], light: [.5, .8, .3]},
    lagoon: {fog: [.5, .85, .9], near: 36, far: 110, amb: [.58, .64, .74], light: [.4, .8, .5]},
    dark: {fog: [.07, .04, .16], near: 5, far: 34, amb: [.5, .44, .62], light: [.2, .7, .2]},
    night: {fog: [.04, .06, .2], near: 60, far: 200, amb: [.26, .3, .5], light: [.2, .8, .3]},
    space: {fog: [.01, .01, .05], near: 160, far: 420, amb: [.5, .5, .65], light: [.5, .6, .4]},
    cosspace: {fog: [.01, .01, .06], near: 600, far: 1500, amb: [.62, .62, .78], light: [.55, .6, .4]},
    cos2cor: {fog: [.05, .07, .15], near: 45, far: 190, amb: [.9, .92, 1.05], light: [.5, .8, .4]},
    ironbay: {fog: [.12, .03, .04], near: 45, far: 230, amb: [.62, .42, .46], light: [.7, .6, .4]},
    cosbay: {fog: [.05, .07, .14], near: 90, far: 270, amb: [.82, .84, .96], light: [.4, .8, .4]},
    ghost: {fog: [.05, .04, .1], near: 3, far: 18, amb: [.3, .26, .4], light: [.2, .6, .2]},
    mars: {fog: [.62, .3, .2], near: 90, far: 360, amb: [.7, .46, .38], light: [.6, .5, .3]},
    jupiter: {fog: [.96, .78, .58], near: 110, far: 420, amb: [.82, .72, .64], light: [.4, .9, .4]},
    saturn: {fog: [.012, .016, .05], near: 520, far: 1750, amb: [.8, .82, .94], light: [.45, .85, .3]},   // 土星（ジェット・ワールドツアー 第3幕）：ひろい 氷の 輪の うえ。そらは まっくら だけど、輪は 明るい
    sweets: {fog: [1, .8, .92], near: 70, far: 300, amb: [.8, .68, .76], light: [.3, .9, .5]},
    aurora: {fog: [.2, .26, .5], near: 80, far: 380, amb: [.55, .6, .78], light: [.3, .8, .4]},
    aurora2: {fog: [.014, .028, .09], near: 120, far: 520, amb: [.5, .56, .84], light: [.3, .8, .4]},
    wheelx: {fog: [.05, .055, .2], near: 260, far: 1150, amb: [.78, .78, .95], light: [.4, .85, .3]},   // ムーンホイール つづき「月の ウサギの 村」：しずかな 夜の 雲の うえ。月が 大きい   // 第2幕「オーロラの 谷」：もっと ふかい 夜（水晶や カーテンが 浮かびあがる）
    skyx: {fog: [.52, .76, 1], near: 320, far: 1500, amb: [.9, .9, .92], light: [.35, .85, .3]},   // スカイ・ライナー つづき「虹の 鍵盤の 橋」：明るい 青空と 雲の 海
    rewind: {fog: [.36, .24, .50], near: 55, far: 230, amb: [.90, .84, .96], light: [.3, .8, -.45]},   // やりすぎ つづき「さかさまの 一日」
    kujira: {fog: [.07, .12, .30], near: 70, far: 420, amb: [.74, .82, 1.0], light: [.3, .8, -.45]},   // ムーンシップ つづき「光の くじら」
    zerog: {fog: [.20, .24, .42], near: 50, far: 200, amb: [.90, .92, 1.0], light: [.3, .85, -.4]},   // コスモ つづき「無重力の 部屋」
    koubou: {fog: [.96, .80, .84], near: 55, far: 190, amb: [.92, .86, .88], light: [.3, .85, -.4]},   // スイーツ つづき「お菓子工房」
    neon: {fog: [.09, .07, .22], near: 80, far: 330, amb: [.82, .84, 1.0], light: [.3, .8, -.45]},   // ギャラクシー・ループ つづき「ネオン都市」
    kawa: {fog: [.46, .28, .16], near: 60, far: 260, amb: [1.0, .9, .76], light: [-.35, .75, .4]},   // チーズいせき つづき「チーズの 川」
    migra: {fog: [.93, .62, .42], near: 60, far: 210, amb: [.96, .84, .72], light: [.35, .75, -.5]},   // サファリ つづき「夕日の 大移動」
    wshow: {fog: [.30, .24, .52], near: 60, far: 420, amb: [.82, .78, .96], light: [.3, .8, -.45]},   // バードスプラッシュ つづき「噴水ショー」：あかるい 夕ぐれ
    kagee: {fog: [.09, .05, .08], near: 40, far: 160, amb: [.86, .78, .76], light: [.25, .7, -.66]},   // ゴースト つづき「屋根裏の 影絵劇場」：あたたかい 灯り
    kaleido: {fog: [.05, .045, .14], near: 70, far: 420, amb: [.86, .84, 1], light: [.3, .85, -.35]},   // マイン つづき「水晶の 万華鏡」：あかるい 紫紺
    loop: {fog: [.03, .05, .17], near: 100, far: 380, amb: [.52, .58, .84], light: [.3, .8, .4]},
    qline: {fog: [.82, .9, 1], near: 40, far: 140, amb: [.86, .84, .8], light: [.3, .85, .4]},
    qwood: {fog: [.74, .87, .92], near: 34, far: 120, amb: [.88, .88, .84], light: [.3, .85, .4]},   // やりすぎアドベンチャーの 待ち列：そと・ろうか
    qdark: {fog: [.03, .025, .035], near: 4, far: 38, amb: [.5, .44, .4], light: [.2, .6, .2]},   // 同：くらい たてものの なか
    ql_night: {fog: [.1, .12, .3], near: 40, far: 150, amb: [.52, .56, .8], light: [.3, .8, .4]},   // テーマ別の 長い 待ち列（2026-12-20）
    ql_ghost: {fog: [.1, .07, .16], near: 10, far: 70, amb: [.5, .44, .62], light: [.2, .6, .3]},
    ql_lagoon: {fog: [.66, .88, .98], near: 50, far: 170, amb: [.9, .92, .95], light: [.4, .85, .45]},
    ql_savanna: {fog: [.98, .84, .6], near: 50, far: 170, amb: [.98, .9, .78], light: [.4, .85, .4]},
    ql_moon: {fog: [.05, .05, .1], near: 60, far: 200, amb: [.66, .66, .76], light: [.5, .7, .4]},
    ql_space: {fog: [.03, .05, .14], near: 40, far: 150, amb: [.62, .68, .92], light: [.4, .8, .4]},
    ql_school: {fog: [.72, .84, 1], near: 55, far: 175, amb: [.9, .92, 1], light: [.5, .85, .5]},   // AI学園の 待ち列（2026-12-21）
    ql_shoku: {fog: [.86, .9, .96], near: 55, far: 175, amb: [.9, .9, .92], light: [.5, .85, .5]},   // 「職業選択」の 待ち列（2026-12-24）
    ql_devil: {fog: [.2, .2, .36], near: 45, far: 160, amb: [.78, .76, .92], light: [.4, .7, .6]},   // 「デビルバイト」の 待ち列（2026-12-24）
    ql_kiki: {fog: [.72, .86, 1], near: 55, far: 175, amb: [.92, .92, .95], light: [.5, .85, .5]},   // 「危機一髪」の 待ち列（2026-12-24）
    ql_meiji: {fog: [.3, .2, .46], near: 45, far: 160, amb: [.8, .74, .95], light: [.45, .6, .65]},   // 「明示」の 待ち列（2026-12-24）
    ql_candy: {fog: [1, .84, .92], near: 50, far: 170, amb: [.96, .86, .9], light: [.3, .9, .5]},
    ql_neon: {fog: [.08, .04, .16], near: 40, far: 140, amb: [.62, .52, .82], light: [.3, .8, .4]},
    cheeseq: {fog: [.42, .3, .16], near: 30, far: 120, amb: [.86, .74, .56], light: [.3, .8, .4]},
    cheese: {fog: [.5, .36, .2], near: 40, far: 170, amb: [.84, .72, .56], light: [.3, .85, .4]},
    splash: {fog: [.62, .84, .98], near: 46, far: 190, amb: [.8, .84, .92], light: [.4, .85, .45]}   // バードスプラッシュ（ライドの なかは df-x-splash.js が spl_cur を ゾーンごとに かえる）
};
export const AREA_NAMES = {center: "セントラル・ガーデン", grove: "ファンタジー・グローブ", lagoon: "ブルー・ラグーン", yarisugi: "やりすぎタウン"};   // 「スカイ・コースト」は 2026-12-09 に なくして、のりものは ぜんぶ セントラル・ガーデンへ
// いま たっている ばしょの エリア：ひろば（げんてんから 36m）は セントラル、そのそとは いちばん ちかい のりばの エリア
let _za = null;
export const zoneAt = (x, z) => {
    if(Math.hypot(x, z) < 36) return "center";
    if(Math.abs(x) < 40 && z < -30 && z > -130) return "center";   // 入園口の にぎわい通り（きたの はし）
    if(z < 39 && x < (z < -34 ? -40 : -50)) return "grove";   // エリアの かこい（生けがき）の そとがわ：にしは ファンタジー・グローブ
    if(x > 74 && z < 34 && z > -50) return "yarisugi";   // ひがしは やりすぎタウン
    if(!_za) _za = ATTRACTIONS.filter((a) => a.board && a.area && a.kind !== "show").map((a) => [a.board.x, a.board.z, a.area]);
    let best = "center", bd = 1e9; for(const q of _za){ const d = Math.hypot(x - q[0], z - q[1]); if(d < bd){ bd = d; best = q[2]; } }
    return best;
};
// 入園口の にぎわい通り（ショップ・荷物検査・ゲート）は、乗り物の いない きたの はし（z=-36〜-112）に ある。EZ は「むかし みなみがわ（z=30〜60）に つくった 入園口の ざひょう」を きたがわへ ひっくりかえす（2026-12-19）
export const EZ = (z) => -35 - z;
export const CO = [-14, 100];   // コスモクルーズの たてもの（ドーム・きち・ほしのたまご）を ブルー・ラグーンへ うつした ぶん
export const GO = [-150, -70];   // ゴースト・ギャラリーを ファンタジー・グローブへ うつした ぶん（もとの やかたの ざひょう + GO）
// みち（x0,z0,x1,z1,はば）。ワールドの みちの えと、オートプレイの みちあんない（df-nav.js）の どちらも これを つかう
export const ROADS = [
    [0, -32, 0, -78, 15], [0, -78, 0, -104, 30],                    // きた：にぎわい通り（ショップ ならぶ 道）と 入園口の まえひろば（のりものは ない。2026-12-19）
    [-32, -32, -32, -66, 5], [-32, -64, 79 + GO[0], -64, 5], [79 + GO[0], -64, 79 + GO[0], 15.4 + GO[1], 4],   // ループ／ゴースト・ギャラリー（いりぐちは きたがわ）
    [30, -32, 30, -48, 5], [30, -48, 48, -64, 5],                   // ジェット・ワールドツアー
    [32, 0, 56, 0, 7], [44, 0, 44, -7, 5],                          // ひがし：ムーンシップ（桟橋の 入口まで）
    [56, 0, 70, -18.2, 5], [70, -18.2, 86, -44.7, 5],               // ひがし：スターゲイザー・スカイフォール／スカイ・ライナー
    [56, 0, 66, 36, 6], [66, 36, 72, 39, 4],   // コスモクルーズ（たてものを よけて まっすぐ いりぐちへ。2026-12-09：まえの みちは たてものの なかを とおっていた）
    [-32, 0, -44, 0, 7], [-44, 0, -44, 20, 6], [-30, 20, -44, 20, 5], [-44, 0, -55, -2.4, 5],   // にし：マイン・おとぎ
    [0, 32, 0, 58, 7], [0, 58, 40, 58, 5],                         // みなみ：みずうみの ドック（バードスプラッシュ・サファリ）
    [56, 0, 88, 4, 6],   // ひがし：やりすぎタウン（やりすぎアドベンチャー）
    [88, 4, 89, -30, 6],   // やりすぎタウン：AI学園（2026-12-21）
    [88, 4, 93, 16, 5], [93, 16, 93, 25, 5],   // やりすぎタウン：明示（2026-12-24）
    [93, 25, 93, 42, 5],   // やりすぎタウン：危機一髪（2026-12-24）
    [93, 42, 93, 59, 5],   // やりすぎタウン：職業選択（2026-12-24）
    [93, 59, 93, 76, 5],   // やりすぎタウン：デビルバイト（2026-12-24）
    [0, 44, -30, 44, 5], [-30, 44, -38, 50, 5], [-38, 50, -38, 68, 5], [-38, 50, -62, 56, 5]   // みなみにし：スイーツ・チーズ
];
// あるける けど えには かかない つなぎ（ひろばの なか）
export const ROAD_LINKS = (() => { const L = [], n = 12, r = 18; const P = (i) => [Math.round(Math.cos(i / n * Math.PI * 2) * r * 10) / 10, Math.round(Math.sin(i / n * Math.PI * 2) * r * 10) / 10];
    for(let i = 0; i < n; i++){ const a = P(i), b = P((i + 1) % n); L.push([a[0], a[1], b[0], b[1]]); }
    L.push([0, -32, 0, -18], [0, 32, 0, 18], [-32, 0, -18, 0], [32, 0, 18, 0]);      // 4つの でぐちから ぐるっと
    L.push([-12.7, -12.7, -24, -24]);        // ランダムコースター
    L.push([12.7, -12.7, 16.6, -16.6]);   // ムーンホイール
    L.push([-30, 20, -15.6, 9]);   // マイン・コースターへ                            // ムーンホイール
    L.push([-32, 0, -32, -32], [30, 0, 30, -32], [-18, 0, -18, 0.01]);   // ひろばの ふちを とおって きたの みちへ
    return L; })();
export const BGM = {center: "town", grove: "cave", sky: "field", lagoon: "sea", yarisugi: "town"};

const SKY_RAW = [[0, -50, 1.2], [14, -52, 1.2], [28, -60, 9], [34, -76, 18], [26, -92, 6], [8, -96, 2.5], [-10, -90, 10], [-26, -80, 15], [-30, -66, 5], [-18, -54, 1.8], [-6, -50, 1.2]];
// スカイ・ライナーの コース：もとの ひろい コースを 0.75ばいに ちぢめて、ひがしの あきち（しょうめん の ひろば の はんたい）へ うつした
export const SKY_PTS = SKY_RAW.map((p) => [Math.round(((p[0] - 2) * .75 + 92) * 10) / 10, Math.round(((p[1] + 73) * .75 - 62) * 10) / 10, p[2]]);
export const MINE_PTS = [[-40, 22, 1.2], [-52, 28, 1.2], [-64, 36, 8], [-78, 32, 13], [-90, 22, 5], [-88, 10, 3], [-76, 14, 6], [-62, 18, 2.5], [-48, 16, 1.4]];
export const BOAT_PTS = (() => { const a = []; for(let i = 0; i < 12; i++){ const t = i / 12 * Math.PI * 2 + Math.PI / 2; a.push([Math.cos(t) * 16, 79 + Math.sin(t) * 9, .15]); } return a; })();
// 2026-12-20：バードスプラッシュの 外から みえる 水路と やぐらを ちいさくした（のりばの 桟橋〔12, 60〕を 中心に よこ・たては 0.6ばい、たかさは 0.55ばい）。 のりものの 中の 景色は べつの ステージなので かわらない
const SPLASH_RAW = [[12, 60, .6], [28, 64, .6], [31, 76, 4], [30, 88, 10], [22, 96, 14], [6, 96, 14], [-2, 90, 12], [-6, 85, 2], [-8, 80, .5], [-20, 74, .5], [-24, 64, .6], [-12, 60, .6]];
export const SPLASH_PTS = SPLASH_RAW.map(([x, z, y]) => [+(12 + (x - 12) * .6).toFixed(2), +(60 + (z - 60) * .6).toFixed(2), +(y > 1 ? y * .55 : y).toFixed(2)]);
export const GHOST_PTS = [[79, 17.5, .9], [79, 23, .9], [72, 27, .9], [70, 33, .9], [78, 34, .9], [86, 32, .9], [88, 26, .9], [84, 22, .9], [84, 17.5, .9]].map((p) => [p[0] + GO[0], p[1] + GO[1], p[2]]);
export const SAFARI_PTS = [[40, 60, .4], [52, 66, .4], [66, 64, .4], [80, 70, .4], [88, 80, .4], [80, 90, .4], [64, 92, .4], [50, 86, .4], [44, 74, .4]];

// ムーンシップの 道（[x, z, 船の 甲板の 高さ]）。行き：桟橋の 船 → 東へ 出て 上昇 → パークを 一周 → 高い 雲へ。帰り：雲から 南東を 回って 西から 桟橋へ（観覧車・塔に ぶつからない）
export const SHIP_PTS = [[44, -22.4, .6], [47.5, -22.4, 1.6], [52, -21.6, 3.2], [57, -17, 8], [60.5, -7, 16], [62, 12, 28], [60, 40, 28], [40, 54, 26], [14, 52, 24], [0, 34, 24], [0, 4, 26], [-14, -10, 24], [-10, 6, 23], [14, 14, 24], [30, 14, 30], [40, 2, 38], [46, -14, 44], [50, -32, 46], [54, -52, 46]];
export const SHIP_BACK_PTS = [[48, 30, 40], [36, 16, 34], [28, 2, 26], [28, -10, 16], [31.5, -18.5, 7], [38, -22.3, 2], [44, -22.4, .6]];

// kind: track（レールの上を すすむ）／orbit（ぐるぐる）／wheel（かんらんしゃ）／drop（タワー）／shoot（ミニゲーム）／show（パレード）
export const ATTRACTIONS = [
    {id: "wheel", n: "ムーンホイール", area: "center", kind: "wheel", c: [21, -21], R: 11.5, cy: 14.2, dur: 50, board: {x: 16.6, z: -16.6, r: 3.6}, stand: {x: 14.7, z: -14.7}, coin: 10, desc: "ゆっくり まわる おおきな かんらんしゃ。パークが ぜんぶ みわたせる。", ref: "観覧車系"},
    {id: "sky", n: "スカイ・ライナー", area: "center", kind: "track", pts: SKY_PTS, closed: true, laps: 2, speed: {type: "energy", vmin: 7, g: 12, h0: 18.5, lift: 55}, eye: 1.1, style: "rails", color: "#ff6a4a", manual: true, board: {x: 86, z: -44.7, r: 5.5}, coin: 20, desc: "いちばん たかい ところから かけおりる ジェットコースター。↑かそく ↓ブレーキ。ランダム・ジェットコースターの なかまにも なる。", ref: "ジェットコースター系"},
    {id: "drop", n: "スターゲイザー・スカイフォール", area: "center", kind: "drop", c: [70, -24], H: 48, y0: 2, board: {x: 70, z: -18.2, r: 3.4}, stand: {x: 70, z: -15.5}, coin: 15, desc: "天文台の 観測エレベーターで 100階の てっぺんへ。星空を ながめたら、ガクン… そして いっきに らっか！ きせつ・じかん・10パターンで えんしゅつが かわる 大にんきの タワー。ドロップの しゅんかんは しゃしんにも とれるよ。", ref: "フリーフォール系"},
    {id: "randcoaster", n: "ランダムコースター", area: "center", kind: "random", pool: ["mine", "loop", "aurora", "worldjet", "sky"], board: {x: -24, z: -24, r: 3.6}, coin: 20, desc: "どの コースターに のれるかは、のってからの おたのしみ！ クリスタル・マインコースター／ギャラクシー・ループ／オーロラ・スカイウィング／ジェット・ワールドツアー／スカイ・ライナーの どれかに ランダムで のれるよ。", ref: "ランダム乗りの コースター（4つの うち どれか）"},
    {id: "parade", n: "ドリーム・パレード", area: "center", kind: "show", dur: 180, times: [[10, 0], [12, 0], [19, 0]], coin: 0, desc: "あさ10じ・ひる12じ・よる19じに、ひろばを ぐるっと まわる 光の パレード（3ぷん）。ちかくで みよう。のっても スタンプは ないよ。", ref: "パレード"},
    {id: "mine", n: "クリスタル・マインコースター", area: "grove", kind: "track", pts: MINE_PTS, closed: true, laps: 3, speed: {type: "energy", vmin: 6, g: 10, h0: 13.5, lift: 30}, eye: 1.0, style: "rails", color: "#7a5a3a", board: {x: -38, z: 18.6, r: 3.4}, stand: {x: -35.6, z: 19.4}, coin: 10, desc: "ひかる水晶の ほら穴を ぬける トロッコ型 コースター。", ref: "鉱山トロッコ系"},
    {id: "ghost", n: "ゴースト・ギャラリー", area: "grove", kind: "track", pts: GHOST_PTS, closed: false, laps: 1, speed: {type: "const", v: 2.3}, eye: 1.35, style: "none", vehicle: "cart", env: "ghost", board: {x: 79 + GO[0], z: 15.4 + GO[1], r: 3.2}, stand: {x: 79 + GO[0], z: 18.0 + GO[1]}, coin: 15, desc: "くらい おやしきの 10の おへやを 5ふんかけて めぐる おばけ屋敷。おばけガイド モコの かいせつつき。ハロウィン・クリスマスは とくべつ バージョン。", ref: "ホーンテッド・ハウス系",
        scares: [{s: .16, ghost: [72 + GO[0], 27 + GO[1]], text: "…ヒュウウ…"}, {s: .32, ghost: [70 + GO[0], 31 + GO[1]], text: "後ろに だれか いる…？"}, {s: .5, ghost: [80 + GO[0], 33 + GO[1]], text: "ガタガタ！"}, {s: .68, ghost: [88 + GO[0], 30 + GO[1]], text: "ようこそ… 私の お屋敷へ…"}, {s: .86, ghost: [85 + GO[0], 23 + GO[1]], text: "また おいで… ヒヒヒ"}]},
    {id: "splash", n: "バードスプラッシュ", area: "lagoon", kind: "splash", pts: SPLASH_PTS, closed: true, style: "trough", vehicle: "log", dur: 464, board: {x: 12, z: 57.6, r: 3.4}, coin: 15, desc: "ことりの ボートで エスエヌエスの せかいを めぐる 7ふん45びょうの ものがたり。ヒロと ユウが、チャットで にんきの フォロワーに なる ほうほうを アカリに おしえる おはなし。3かいの ざっぱーん！（50・50・75キロ）、「いいね」で ハートを おくれて、さいごは きねん しゃしん。とても にんきの アトラクション。", ref: "ログフルーム系 × ものがたり ダークライド系",},
    {id: "safari", n: "ふしぎサファリ", area: "lagoon", kind: "safari", dur: 330, vehicle: "train", board: {x: 40, z: 57.4, r: 3.4}, coin: 20, desc: "かわと ジャングルを ぬける どうぶつ列車の たび（約5ふん）。みずの うえの せんろ、たきの うらの どうくつ、ひろい サバンナ、つりばしから たにへ ダイブ、ジャンプして みずうみに ざっぱーん！ ふんすいの たに、ほしぞらの ふしぎの もり、おまつりの ひろばへ。📷で ふしぎな どうぶつを 16しゅるい さがそう。", ref: "ジャングル・サファリ系", events: []},
    {id: "yarisugi", n: "やりすぎアドベンチャー", area: "yarisugi", kind: "yarisugi", dur: 320, vehicle: "pod", board: {x: 94, z: 4, r: 3.6}, coin: 25, desc: "ぼくの いちばん ながい たんじょうびを まるごと たいけん！ あさ 40ど の ねつの へや、つよい かぜの そと、ぐるぐる おなかトンネル、ざわざわ オフィス、なぞなぞ 10もん、チーズケーキの やま、トイレへ ダッシュ、おふろ、ふゆの かみなり、さいこうの たんじょうび（約5ふん・会話つきの ダーク・ライド）。のりばの みどりの きり → いしの ろうか → ひの どうくつ → おおきな スクリーン → こおりの どうくつ → わっかの きょうぎじょう → ろうそくの おしろ、と くらい たてものを ぬけて また のりばへ もどるよ。", ref: "ダーク・ライド系", events: []},
    {id: "aigaku", n: "AI学園", area: "yarisugi", kind: "aigaku", dur: 1190, vehicle: "pod", board: {x: 89, z: -30, r: 3.6}, coin: 30, desc: "2036年、がくえんに ロボットが やってきた！ 4Dシートに のって、そうさ ルーム・さくせん かいぎ・2026年の まち・がけの うえ・ジェニアスの ほんきょちへ。かぜと ゆれと ダイブで ぐいぐい すすむ、スリルまんてんの 4Dシアター・ライド（約16ふん・ぜんぶ ボイスつき）。さいごの 「さいしゅう にんしょう」で、きみの ボタンが みらいを きめる！ おまけの はなしも おたのしみに。", ref: "4Dシアター系", events: []},
    {id: "meiji", n: "明示", area: "yarisugi", kind: "meiji", dur: 1190, vehicle: "pod", board: {x: 93, z: 25, r: 3.6}, coin: 30, desc: "占い師の たった ひとつの 質問から、世界が 少しだけ ゆがみはじめる！ なぞひこ・りゅうき・あおの 三人の ふしぎな 物語を、4Dシートで たいけん。 かぜと ゆれと ダイブで ぐいぐい すすむ 4Dシアター・ライド（約20ふん・ぜんぶ ボイスつき）。 クライマックスは きみの ボタンで 一歩 前へ！", ref: "4Dシアター系", events: []},
    {id: "kiki", n: "危機一髪", area: "yarisugi", kind: "kiki", dur: 1190, vehicle: "pod", board: {x: 93, z: 42, r: 3.6}, coin: 30, desc: "楽しい デートの 一日が、まさかの 大事件に！ だいち・まひろ・あかりの 「楽しい時ほど、大惨事！？」な 一日を、4Dシートで たいけん。 ゲリラ豪雨、非常階段、屋上の 暗号…。 雨と ゆれと ダイブで ぐいぐい すすむ 4Dシアター・ライド（約20ふん・ぜんぶ ボイスつき）。 クライマックスは きみの ボタンで 手を のばせ！", ref: "4Dシアター系", events: []},
    {id: "shoku", n: "職業選択", area: "yarisugi", kind: "shoku", dur: 1190, vehicle: "pod", board: {x: 93, z: 59, r: 3.6}, coin: 30, desc: "仕事が 続かない 拓也の 前に 現れた、ふしぎな「選択の 案内人」。 エンジニア・先生・販売員・清掃・事務の 五つの 仕事の 記憶を、4Dシートで たいけん。 かぜと ゆれと ダイブで ぐいぐい すすむ 4Dシアター・ライド（約20ふん・ぜんぶ ボイスつき）。 クライマックスは きみの ボタンで 背中を 押す！", ref: "4Dシアター系", events: []},
    {id: "devil", n: "デビルバイト", area: "yarisugi", kind: "devil", dur: 1190, vehicle: "pod", board: {x: 93, z: 76, r: 3.6}, coin: 30, desc: "「職業選択」から 五年。 25歳に なった 拓也に、昔の 友だちから「日給 五万円」の さそい。 森の 洋館、地下室、墓標の 森、そして 崖へ…。 危ない 合図と 相談先を、4Dシートで たいけんする ライド（約20ふん・ぜんぶ ボイスつき）。 クライマックスは きみの ボタンで 助けを 呼ぶ！", ref: "4Dシアター系", events: []},
    {id: "ship", n: "ムーンシップ・フライト", area: "center", kind: "track", pts: SHIP_PTS, closed: false, laps: 1, speed: {type: "const", v: 7.2}, eye: 1.2, style: "none", vehicle: "deck", board: {x: 44, z: -6.2, r: 3.0}, stand: {x: 44, z: -3.6}, coin: 15, desc: "桟橋から 空とぶ ふねに 乗りこんで、パークの 空を 一周。", ref: "空飛ぶ海賊船系",
        events: [{s: .08, text: "船が ふわり…  パークが どんどん ちいさくなる！"}, {s: .28, text: "あれは ムーンホイール！ あかりが きれいだよ。"}, {s: .5, text: "真ん中の噴水が ほしみたいに ひかっている。"}, {s: .7, text: "湖の ランタンが ゆらゆら ゆれているね。"}, {s: .9, text: "そろそろ着陸の じかんだよ。"}]},
    {id: "cosmo", n: "コスモクルーズ", area: "lagoon", kind: "cosmo", vehicle: "sim", env: "cosbay", dur: 240, board: {x: 86 + CO[0], z: -61 + CO[1], r: 3.6}, stand: {x: 83.6 + CO[0], z: -61.6 + CO[1]}, coin: 30, desc: "あんない ロボの ポンコ（きんいろ・しんぱいしょう）と にもつ ロボの ドスコ（ハリセンで ツッコミ）と いっしょに、うちゅうを めぐる たび。のるたびに ミッションが ランダム：「かけらあつめ」（ほしの かけらを あつめる）か「たまごとどけ」（キャプテンの たまごを とどけて、さいごに ぱかーん！）を、3ぷん（3シーン）か 5ふん（5シーン）で。1ぷんごとに 100シーンの なかから えらぶよ。ふねを うごかして たのしもう！", ref: "スターツアーズ系（3D アクション ライド）",
        events: []},
];

// ============ 新アトラクション3つ（すべて オリジナル）============
// ステージ（とおくの ばしょに つくった 専用の せかい）。のっている あいだだけ 見える
export const STAGES = {
    rewind: {at: [2600, -1300]}, kujira: {at: [2600, 1300]}, zerog: {at: [-2600, 1300]}, koubou: {at: [2600, -2600]}, neon: {at: [-2600, -1300]}, kawa: {at: [3900, -1300]}, mars: {at: [1200, 0]}, jupiter: {at: [-1200, 0]}, sweets: {at: [0, 1300]}, aurora: {at: [0, -1300]}, saturn: {at: [-1300, 1300]}, aurora2: {at: [-1300, -1300]}, wheelx: {at: [1300, 1300]}, skyx: {at: [0, 2600]}, kaleido: {at: [-1300, -2600]}, kagee: {at: [2600, 0]}, wshow: {at: [-2600, 0]}, migra: {at: [2600, -2600]},
    loop: {at: [1300, -1300]}, cheese: {at: [-2600, 0]}, qline: {at: [2600, 0]}, splash: {at: [0, -2600]}, safari: {at: [2600, 2600]}, yarisugi: {at: [-2600, 2600]}, aigaku: {at: [-2600, -2600]}, meiji: {at: [-6500, 0]}, kiki: {at: [-6500, 3200]}, shoku: {at: [-6500, 6400]}, devil: {at: [-6500, 9600]}
};

// ---- ① ジェット・ワールドツアー（4分：火星 2分 ＋ 木星 2分 ／ ぎゃくそう つき）----
const MARS_H = [
    {len: 20}, {len: 110, mark: "launch"}, {len: 100, turn: 20, mark: "hill1"}, {len: 70, turn: -25}, {len: 170, turn: -140, mark: "bottom"},
    {len: 110, mark: "hill2"}, {len: 40}, {len: 260, turn: 200, mark: "helix"}, {len: 80, roll: 1, mark: "roll"}, {len: 40, turn: -30}, {len: 90, turn: -84}, {len: 60, mark: "spike"}];
const MARS_V = [[0, 2, 0], [20, 2, 0], [130, 5, 8], [225, 28, 0], [272, 13, -46], [335, 3.5, 0], [400, 3, 0], [470, 3.5, 5], [520, 15, 0], [580, 3.5, 0], [620, 3, 0], [750, 12, 6], [880, 14, 0], [960, 26, 0], [1000, 24, -6], [1040, 16, 0], [1090, 16, 10], [1150, 44, 58]];
export const MARS_TR = buildTrack({x: STAGES.mars.at[0], z: STAGES.mars.at[1], yaw: 0}, MARS_H, MARS_V);
const JUP_H = [
    {len: 18}, {len: 105, mark: "lift"}, {len: 26, turn: 8, mark: "crest"}, {len: 84, turn: -24, mark: "drop"}, {len: 100, turn: -48},
    {len: 80, mark: "hillA"}, {len: 80, turn: 20, mark: "hillB"}, {len: 70, turn: -85}, {len: 64, mark: "hillC"},
    {len: 200, turn: 200, mark: "helix"}, {len: 90, roll: 1, mark: "roll"}, {len: 56, turn: 60}, {len: 80, mark: "spike"}];
const JUP_V = [[0, 5, 0], [18, 5, 0], [123, 38, 34], [149, 46, 0], [185, 26, -58], [258, 5, 0], [300, 4, 0], [333, 5, 3], [373, 15, 0], [413, 5, 0], [453, 17, 0], [493, 5, 0], [528, 4, 0], [563, 6, 4], [595, 16, 0], [627, 6, 0], [727, 16, 4], [827, 22, 0], [872, 28, 8], [917, 28, 0], [945, 24, -8], [973, 18, 0], [1000, 22, 16], [1028, 44, 58], [1038, 46, 0], [1053, 46, 0]];
export const JUP_TR = buildTrack({x: STAGES.jupiter.at[0], z: STAGES.jupiter.at[1], yaw: 0}, JUP_H, JUP_V);
// sim: 物理シミュレーションの せってい（zones は L=レールの ながさ から つくる）
export const MARS_SIM = (L) => ({s0: 0, hold0: 6, cd: .0011, cr: .045, stopB: 2.4, vCrawl: .6, topS: L - 2, stopS: 12, topHold: 3, endHold: 3,
    fwd: [{s0: 0, s1: 20, type: "assist", v: 2.5, a: 2}, {s0: 20, s1: 118, type: "launch", v: 31, a: 5.2}, {s0: 130, s1: L, type: "assist", v: 24, a: 5.5}, {s0: L - 110, s1: L, type: "assist", v: 9, a: 3}],
    rev: [{s0: 0, s1: L, type: "assist", v: 25, a: 9}, {s0: 0, s1: 60, type: "brake", v: 15, a: 4}]});
export const JUP_SIM = (L) => ({s0: 0, hold0: 6, cd: .0011, cr: .045, stopB: 2.4, vCrawl: .6, topS: L - 6, stopS: 12, topHold: 5, endHold: 3,
    fwd: [{s0: 0, s1: 18, type: "assist", v: 2.5, a: 2}, {s0: 18, s1: 150, type: "assist", v: 10.5, a: 9}, {s0: 290, s1: L, type: "assist", v: 22, a: 5}, {s0: 250, s1: L - 130, type: "brake", v: 23, a: 6}],
    rev: [{s0: 0, s1: L, type: "assist", v: 22, a: 7}, {s0: 120, s1: L - 60, type: "brake", v: 23, a: 7}, {s0: 0, s1: 60, type: "brake", v: 14, a: 4}]});

// ---- 第3幕「土星」（2026-12-23 追加）：氷の 輪の うえを すべるように とぶ 約3ぷん。火星（発進と らせん）・木星（おまつりの ダイブ）とは ちがって、「しずかな 大きさ」を あじわう 滑空。
//   ① 出発 → ② 氷の海（ひくく とぶ）→ ③ 輪の 波（なみの 丘を ふわっと こえる）→ ④ 氷の 噴水の 月 → ⑤ オレンジの もやの 月（まわりこむ）→ ⑥ 土星の 正面へ 長い 下り → とうちゃく（ぎゃくそう なし）
const SAT_K = 1.45, sat_d = (d) => d <= 24 ? d : Math.round(24 + (d - 24) * SAT_K), sat_s = (H) => H.map((g, i) => i === 0 ? g : Object.assign({}, g, {len: Math.round(g.len * SAT_K)}));   // 設計の 数字（K=1の ものさし）→ 実際の きょり
const SAT_H = sat_s([{len: 24, mark: "start"}, {len: 96, mark: "glide"}, {len: 140, turn: -30, mark: "ringsea"}, {len: 170, turn: 42}, {len: 150, turn: -48}, {len: 130, turn: 30, mark: "ripple"},
    {len: 120}, {len: 120}, {len: 120, mark: "geyser"}, {len: 110, turn: -38}, {len: 170, turn: -60, mark: "titan"}, {len: 190, turn: -70}, {len: 120, turn: 40, mark: "finale"}, {len: 110}, {len: 80, mark: "end"}]);
const SAT_V = [[0, 3, 0], [24, 3, 0], [120, 14, 6], [260, 5, 0], [430, 6, 0], [580, 5, 0], [640, 5, 0], [700, 16, 0], [760, 5, 0], [830, 18, 0], [900, 4, 0], [950, 6, 0], [1070, 7, 0], [1180, 6, 0], [1350, 12, 4], [1460, 12, 0], [1540, 14, 4], [1620, 28, 0], [1780, 4, -10], [1850, 3, 0]]
    .map((q) => [sat_d(q[0]), q[1], q[2]]);   // ① 出発 ② 氷の海（ひくく）③ 波の丘（3つ）④ 噴水（しずか）⑤ まわりこみ ⑥ てっぺんから 長い 下り
export const SAT_TR = buildTrack({x: STAGES.saturn.at[0], z: STAGES.saturn.at[1], yaw: 0}, SAT_H, SAT_V);
SAT_TR.banked = true;
export const SAT_SIM = (L) => ({s0: 0, hold0: 5, endHold: 3, keys: [[0, 2.5], [24, 5], [90, 12], [200, 19], [300, 23], [430, 25], [580, 24], [700, 25], [830, 26], [950, 23], [1010, 18], [1070, 14], [1180, 14], [1350, 16], [1470, 18], [1560, 14], [1620, 12], [1665, 20], [1710, 25]]
    .map((q) => [sat_d(q[0]), q[1]]).filter((q) => q[0] < L - 170).concat([[L - 150, 22], [L - 90, 13], [L - 45, 6], [L - 12, 2.2], [L, .4]])});

// ---- ② キラキラ・スイーツ・ブラスター（のりもの が じゆうに うごく 「レールなし」ライド＋ ひかりの ブラスターで てきを ねらう）----
const SW_H = [{len: 16}, {len: 60, mark: "gate"}, {len: 70, turn: -60}, {len: 60, turn: 60, mark: "cream"}, {len: 80, turn: 90, mark: "donut"}, {len: 60}, {len: 80, turn: -120, mark: "river"}, {len: 70, turn: 30}, {len: 90, turn: 150, mark: "tower"}, {len: 60}, {len: 70, turn: -90, mark: "finale"}, {len: 40}];
const SW_V = [[0, 1.2, 0], [16, 1.2, 0], [150, 2, 0], [300, 1.4, 0], [450, 3, 0], [600, 1.6, 0], [756, 1.2, 0]];
const scH = (H, k) => H.map((g) => Object.assign({}, g, {len: Math.round(g.len * k)})), scV = (V, k) => V.map((q) => [Math.round(q[0] * k), q[1], q[2]]);
export const SW_TR = buildTrack({x: STAGES.sweets.at[0], z: STAGES.sweets.at[1], yaw: 0}, scH(SW_H, .85), scV(SW_V, .85));
export const SW_SIM = (L) => ({s0: 0, hold0: 5, endHold: 3, keys: [[0, 2], [14, 4.6], [51, 6.4], [110, 6.4], [145, 4.6], [204, 6.8], [280, 5.2], [340, 7], [400, 5], [476, 7], [544, 5.4], [L - 36, 5], [L - 8, 1.4], [L, .4]],
    marks: [{name: "mid", s: L * .5}]});

// ---- ③ オーロラ・スカイウィング（ひかりの つばさで 夜空を とぶ 絶叫アドベンチャー）----
const AU_H = [{len: 32}, {len: 160, mark: "liftoff"}, {len: 144, turn: -30}, {len: 176, turn: 70, mark: "lanterns"}, {len: 224, turn: -160, mark: "castle"}, {len: 160, roll: 1, mark: "roll1"}, {len: 192, turn: 150, mark: "forest"},
    {len: 320, turn: -200, mark: "helix"}, {len: 128, mark: "ship"}, {len: 160, turn: -80, roll: -1, mark: "roll2"}, {len: 144, turn: 50, mark: "moon"}, {len: 96, mark: "finale"}, {len: 130}];
const AU_V = [[0, 6, 0], [32, 6, 0], [150, 24, 24], [260, 58, 14], [330, 68, 0], [380, 56, -38], [470, 18, -42], [560, 12, 0], [680, 26, 14], [800, 34, 0], [930, 20, -32], [1060, 18, 0], [1160, 26, 12], [1300, 38, 0], [1460, 20, -30], [1600, 18, 0],
    [1720, 24, 10], [1840, 20, 0], [1940, 48, 30], [2020, 66, 0], [2090, 70, 0], [2160, 62, -34], [2220, 20, -50], [2264, 8, -10]];
export const AU_TR = buildTrack({x: STAGES.aurora.at[0], z: STAGES.aurora.at[1], yaw: 0}, AU_H, scV(AU_V, .855).concat([[1990, 6.5, 0], [2066, 6, 0]]));
MARS_TR.banked = JUP_TR.banked = AU_TR.banked = true;   // レールと カメラを おなじ かたむき（バンク）に する（df-coaster.js の bankAt）
export const AU_SIM = (L) => ({s0: 0, hold0: 5, endHold: 3, keys: [[0, 2.5], [32, 5], [100, 9], [150, 12], [250, 8], [330, 6], [372, 12], [430, 26], [520, 20], [640, 16], [800, 14], [900, 22], [960, 26], [1060, 19], [1200, 16], [1300, 14], [1420, 24], [1480, 26], [1620, 20],
    [1750, 15], [1900, 12], [2010, 8], [2090, 9], [2160, 20], [2230, 21]].map((q) => [Math.round(q[0] * .886), q[1] * 1.25]).filter((q) => q[0] < L - 150).concat([[L - 130, 25], [L - 76, 16], [L - 31, 7], [L - 8, 2.2], [L, .4]]), marks: [{name: "mid", s: L * .5}]});

// ---- オーロラ 第2幕「オーロラの 谷」（2026-12-23 追加）：星屑の 渓谷（水晶の かべ）→ 光の 橋（目の前で 組み上がる）→ 流れ星の 空 → 巨大な オーロラの カーテンの そば → 光の 港。 第1幕（ランタン・氷の城・森・空とぶ船・ロール）とは ちがう「ひかりの 建築と 星空」。
const AU2_H = [{len: 25, mark: "start"}, {len: 130, mark: "dive"}, {len: 150, turn: -28, mark: "canyon"}, {len: 170, turn: 38}, {len: 160, turn: -40}, {len: 160, turn: 30},
    {len: 180, mark: "bridge"}, {len: 180}, {len: 180}, {len: 260, turn: -35, mark: "meteor"}, {len: 260, turn: 55}, {len: 260, turn: -30}, {len: 260, turn: 25, mark: "curtain"}, {len: 260, turn: -20},
    {len: 220, turn: 20, mark: "harbor"}, {len: 220, turn: -20}, {len: 200, mark: "end"}];
const AU2_V = [[0, 36, 0], [25, 36, 0], [155, 14, 0], [300, 11, 0], [420, 16, 0], [560, 10, 0], [795, 14, 0], [900, 20, 3], [1100, 20, 0], [1335, 22, 0], [1450, 30, 6], [1600, 46, 0], [1800, 40, 0], [2000, 48, 0], [2115, 44, 0],
    [2250, 34, -4], [2400, 30, 0], [2635, 34, 0], [2800, 24, -6], [3000, 12, -4], [3200, 8, 0], [3275, 8, 0]];
export const AU2_TR = buildTrack({x: STAGES.aurora2.at[0], z: STAGES.aurora2.at[1], yaw: 180}, AU2_H, AU2_V);
AU2_TR.banked = true;
export const AU2_SIM = (L) => ({s0: 0, hold0: 5, endHold: 3, keys: [[0, 2.5], [25, 5], [100, 14], [160, 22], [300, 26], [560, 26], [795, 24], [900, 18], [1100, 17], [1335, 17], [1450, 20], [1700, 24], [2000, 22], [2115, 20], [2250, 17], [2500, 18], [2635, 17], [2800, 22], [3000, 19]]
    .map((q) => [q[0], q[0] < 30 ? q[1] : q[1] * 1.12]).filter((q) => q[0] < L - 170).concat([[L - 150, 20], [L - 90, 12], [L - 45, 6], [L - 12, 2.2], [L, .4]])});

// ---- ムーンホイール つづき「月の ウサギの 村」（2026-12-23）：ゴンドラが ふわっと 浮かんで 雲の 海を こえ、月の ウサギの 村を ゆっくり めぐる（約3ぷん）----
const WX_H = [{len: 16, mark: "start"}, {len: 200, mark: "cloud"}, {len: 120, turn: -30, mark: "moon"}, {len: 56, turn: 18, mark: "gate"}, {len: 62, mark: "street"}, {len: 62, turn: -70, mark: "plaza"}, {len: 56, turn: 70, mark: "lane"}, {len: 44, mark: "pier"}, {len: 34, mark: "end"}];
const WX_V = [[0, 2, 0], [16, 2, 0], [60, 14, 18], [130, 40, 20], [216, 66, 12], [310, 86, 9], [352, 89.3, 0], [616, 89.3, 0], [650, 96, 16]];
export const WX_TR = buildTrack({x: STAGES.wheelx.at[0], z: STAGES.wheelx.at[1], yaw: 0}, WX_H, WX_V);
export const WX_SIM = (L) => { const M = WX_TR.marks; return {s0: 0, hold0: 6, endHold: 3, keys: [[0, 2], [M.cloud - 4, 5.4], [M.moon - 10, 5.4], [M.moon + 30, 7.5], [M.gate - 20, 7.5], [M.gate + 10, 3.6], [M.street, 3.2], [M.plaza + 62, 3.2], [M.lane + 56, 2.6], [M.pier, 2.6], [M.pier + 20, 1.8], [M.pier + 44, 1.3], [M.end, 3], [L - 14, 3], [L - 3, 1.2], [L, .4]]}; };

export const NEW_ATTRACTIONS = [
    {id: "worldjet", n: "ジェット・ワールドツアー", area: "center", kind: "coaster", env: "mars", eye: 1.1, coin: 25,
        board: {x: 48, z: -64, r: 3.8}, vehicle: "jet", desc: "ジェットきに乗って火星・木星・土星まで ぐるっと宇宙を たび。全部で 7分。火星と木星では 「ぎゃくそう」も！ さいごは 土星の 氷の輪を すべるように とぶ しずかな 3分間。（音は クラシック風）",
        ref: "宇宙もの屋内コースター＋世界めぐりライド（合体）",
        acts: [
            {id: "mars", stage: "mars", env: "mars", music: "mars", track: MARS_TR, sim: MARS_SIM, label: "第1幕：火星", turntable: false,
                events: [{m: "dispatch", dt: -3.5, text: "ジェットき「ワールド1ごう」、発進準備。ベルトを ぎゅっと しめてね。"}, {m: "launch", dt: 0.5, text: "リニア・ローンチ！ いっきに 120キロまで かそく！"}, {m: "launch", dt: 14, text: "東の壁を こえて… ここは赤い だいちの火星！"}, {m: "launch", dt: 30, text: "ぐるぐる らせん！ 目が まわるぞ！"}, {m: "launch", dt: 44, text: "ふわっ…！ むじゅうりょく ロール！"}, {m: "top", dt: -2, text: "てっぺん まで あと少し…！"}, {m: "top", dt: 0.4, text: "ストップ…。 ここから 「ぎゃくそう」だ！ うしろむきに おちるよ！"}, {m: "rev", dt: 10, text: "せなかから ぐんぐん かそく！ ゆうだいな 谷を ぎゃくに かけぬける！"}, {m: "rev", dt: 34, text: "ステーション・はいりこみ…。 次は木星の雲の海へ！"}]},
            {id: "jupiter", stage: "jupiter", env: "jupiter", music: "jupiter", track: JUP_TR, sim: JUP_SIM, label: "第2幕：木星", turntable: true,
                events: [{m: "dispatch", dt: -3.5, text: "第2幕！ ここは木星の雲の海。 おまつりの世界へ ようこそ！"}, {m: "launch", dt: 3, text: "チェーンで ゆっくり のぼるよ… ガタン ガタン…"}, {m: "launch", dt: 17, text: "いただき！ 55メートルの大ダイブ行くよ…！"}, {m: "launch", dt: 24, text: "ひゅーーっ！ 雲の はしを とびこえろ！"}, {m: "launch", dt: 46, text: "いろんな国の おどりの しま が ならんでる！ 手を ふってるよ。"}, {m: "top", dt: -2, text: "もういちど てっぺんへ…！"}, {m: "top", dt: 0.6, text: "ターンテーブルで ぐるっと 回って… ぎゃくそう スタート！"}, {m: "rev", dt: 12, text: "すごい スピード！ さっきの 山を さかさまに かけおりる！"}, {m: "rev", dt: 38, text: "ステーション・はいりこみ…。 次は 土星の 氷の輪へ！"}]},
            {id: "saturn", stage: "saturn", env: "saturn", music: "saturn", track: SAT_TR, simType: "scripted", sim: SAT_SIM, label: "第3幕：土星", turntable: false,
                events: [{m: "dispatch", dt: -3.5, text: "第3幕、土星。 氷の 輪の 上を すべるように 飛ぶよ。 ベルトを しめてね。"}, {at: "glide", dt: 8, text: "ふわり…。 空気が ないから、 とても しずか。 ステーションが どんどん 小さくなる。"},
                    {at: "ringsea", dt: 6, text: "ここが 氷の 海。 ひとつぶ ひとつぶが 小さな 氷の かたまり。 きらきら 光ってるね。"}, {at: "ripple", dt: -8, text: "輪の 波が やってきた！ 丘を 越えて、 ふわっと 浮くよ。"},
                    {at: "geyser", dt: -10, text: "月の 氷の 噴水！ 空へ 氷の つぶが ふきあがってる。 きらきら ふってくるよ。"}, {at: "titan", dt: -6, text: "オレンジ色の 大きな 月、 タイタン。 あつい もやの そばを ぐるりと まわるよ。"},
                    {at: "finale", dt: -4, text: "いよいよ 土星の 正面。 輪の 道を まっすぐ 下って いくよ！"}, {m: "stop", dt: 0, text: "到着。 しずかな 3分間の 旅、 おつかれさま。"}]}
        ]},
    {id: "sweets", n: "キラキラ・スイーツ・ブラスター", area: "lagoon", kind: "coaster", shoot: true, env: "sweets", eye: 1.25, coin: 15, pass: 1500, rank: [1500, 4500, 9000],
        board: {x: -38, z: 68, r: 3.6}, vehicle: "blaster", desc: "レールの ない ブラスター・カーで お菓子の世界を ドライブ！ 光の ブラスターで ゼリーや ケーキを ねらって ハイスコア！（1500てんで スタンプ）",
        ref: "最新型の トラックレス（レールなし）・シューティング・ライド（種類の説明のみ。名前・絵・音は全部オリジナル）",
        acts: [{id: "sweets", stage: "sweets", env: "sweets", music: "sweets", track: SW_TR, simType: "scripted", sim: SW_SIM, label: "スイーツ・ランド", turntable: false, shoot: true,
            spins: [{at: "donut", len: 50, turns: 1}, {at: "river", len: 36, turns: -1}, {at: "tower", len: 44, turns: 1}, {at: "finale", len: 26, turns: -2}],
            events: [{m: "dispatch", dt: -3.5, text: "ブラスター・カー、 発進準備！ 光の ブラスターで お菓子を ねらえ！（クリック・タップで はっしゃ）"}, {at: "gate", dt: 0, text: "ゲートを くぐると… お菓子の世界！ まわりを見わたして ねらおう！"}, {at: "cream", dt: -6, text: "ふわふわ クリームの森。 ゼリーの お化けが とびだすぞ！"},
                {at: "donut", dt: 0, text: "ドーナツの広場！ 車が くるくる まわるよ。 ねらいを うしなわないで！"}, {at: "river", dt: 0, text: "チョコの川を わたるよ。 川の上の まとも ねらえ！"}, {at: "tower", dt: 0, text: "ケーキの とうが そびえてる！ 高い ところの まとも わすれずに。"}, {at: "finale", dt: -4, text: "ラスト！ 金色の ケーキは 300てん！ いっきに ねらえ！"}, {m: "stop", dt: 0, text: "おつかれさま！ スコアを みてみよう。"}]}]},
    {id: "aurora", n: "オーロラ・スカイウィング", area: "center", kind: "coaster", env: "aurora", eye: 1.15, coin: 20,
        board: {x: 8, z: -72, r: 3.8}, vehicle: "wing", desc: "光の つばさで夜空へ！ ランタンの海、 氷の お城、 まほうの森、 空とぶ船…。 ロールも ダイブも ある大ぼうけん！ そのあと 第2幕は 水晶の 谷、 目の前で 組み上がる 光の橋、 流れ星と オーロラの カーテンへ。（絶叫ちゅうい）",
        ref: "空とぶ絶叫系アドベンチャー・コースター（種類の説明のみ。名前・絵・音は全部オリジナル）",
        acts: [{id: "aurora", stage: "aurora", env: "aurora", music: "aurora", track: AU_TR, simType: "scripted", sim: AU_SIM, label: "ひかりの つばさ", turntable: false,
            events: [{m: "dispatch", dt: -3.5, text: "光の つばさに乗って夜空へ… ベルトを しっかり しめてね。"}, {at: "liftoff", dt: 6, text: "ふわっと ふわり！ ランタンの海へ とびたつよ。"}, {at: "lanterns", dt: 0, text: "なん千もの ランタンが ゆらゆら。 そらも海も きらきら！"}, {at: "castle", dt: -8, text: "氷の お城が見えてきた。 とんがり やねの間を すりぬけろ！"},
                {at: "roll1", dt: 0, text: "ぐるっと たるまわし！ 世界が さかさま！"}, {at: "forest", dt: 0, text: "まほうの 森。 光の きのこが ぴかぴか！ …ひゃっ、 ふくろうの かげ！"}, {at: "helix", dt: 0, text: "ぐるぐる らせん下り！ 風が ごうごう！"}, {at: "ship", dt: 0, text: "雲の上に空とぶ船！ 星の風が ふいてくる。"},
                {at: "roll2", dt: 0, text: "もう一回ロール！ こんどは ぎゃくまわり！"}, {at: "moon", dt: -12, text: "大きな月が みえた。 いっきに登って… 最後の ダイブ、 行くよ！"}, {at: "finale", dt: 10, text: "ひゅーーーーん！ 星空に光の おびを のこして！"}, {m: "stop", dt: 0, text: "到着。 …と思ったら、 つばさが また 光りだした！ 次は オーロラの 谷へ。"}]},
            {id: "aurora2", stage: "aurora2", env: "aurora2", music: "aurora", track: AU2_TR, simType: "scripted", sim: AU2_SIM, label: "第2幕：オーロラの 谷", turntable: false,
            events: [{m: "dispatch", dt: -3.5, text: "第2幕、 オーロラの 谷。 光の つばさが ふたたび 夜空へ！"}, {at: "dive", dt: 30, text: "谷の 底へ ダイブ！ 水晶の かべが 光って 道を てらしてくれる。"}, {at: "canyon", dt: 20, text: "星屑の 渓谷。 まわりの 水晶は 一本ずつ ちがう 色に 光ってるよ。"},
                {at: "bridge", dt: -10, text: "光の 橋が 目の前で 組み上がっていく！ そのまま かけぬけよう。"}, {at: "meteor", dt: 0, text: "夜空いっぱいの 流れ星！ 願いごとは 決まった？"}, {at: "meteor", dt: 330, text: "水晶の 浮島が ふわふわ。 ぶつからないから 安心してね。"}, {at: "curtain", dt: -40, text: "巨大な オーロラの カーテンが そびえているよ。 虹いろに かがやいてる！"},
                {at: "harbor", dt: -8, text: "光の 港が 見えてきた。 そっと 降りていくよ。"}, {m: "stop", dt: 0, text: "到着。 谷も 橋も 流れ星も、 ぜんぶ きみが 通った 道。 おつかれさま！"}]}]}
];

// ============ さらに 新アトラクション5つ（ぜんぶ オリジナル。虫は ぜったい 出ない）============
//  リズムゲーム／鏡の3D迷路／360度ループの コースター／空中ジャンプ（3Dアクション）／ランナー・レース
export const NEW5_ATTRACTIONS = [
    {id: "loop", n: "ギャラクシー・ループ", area: "center", kind: "loop", board: {x: -32, z: -66, r: 3.6}, coin: 25, dur: 100,
        desc: "ぐるーん！と 360度回る ループが ある絶叫コースター。ヘアピン、コークスクリュー、ダブルループ…。ネオンの リングを ぬけて星の かなたへ！（絶叫ちゅうい）",
        ref: "ループ・コースター系（種類の説明のみ。名前・絵・音は全部オリジナル）"},
    {id: "cheese", n: "チーズいせきの ドタバタ大ぼうけん", area: "grove", kind: "cheese", vehicle: "cheese", board: {x: -62, z: 56, r: 3.6}, coin: 20, dur: 722,
        desc: "ライバルだけど なかよしの ガクと ミミの ジープで、いたずらねこ モフゾーと ちゃっかりねずみ チュッピの ドタバタ おいかけっこへ！ まずは キューライン（まち時間は 5〜20分。ひょうじと同じ時間ならぶよ）、そのあと 5分の ぐるぐる ライド。E で チーズを なげて仕掛けを ねらえ！",
        ref: "ドタバタ ダークライド系（種類の説明のみ。名前・キャラ・絵・音は全部オリジナル。BGM は制作者が用意した曲）"}
];
ATTRACTIONS.push(...NEW_ATTRACTIONS, ...NEW5_ATTRACTIONS);
const SK_H = [{len: 30, mark: "start"}, {len: 150, mark: "keys"}, {len: 170, turn: -50, mark: "harp"}, {len: 140, turn: 50, mark: "arch"}, {len: 200, mark: "pipes"}, {len: 180, turn: 70, mark: "bells"}, {len: 160, turn: -70, mark: "drums"}, {len: 200, mark: "stage"}, {len: 60, mark: "end"}];
const SK_V = [[0, 2, 0], [30, 2, 0], [90, 22, 17], [180, 42, 8], [300, 56, 4], [420, 60, 0], [520, 59, -1], [690, 52, 0], [780, 53, 0], [870, 56, 0], [950, 38, -8], [1030, 44, 4], [1150, 41, 0], [1230, 40, 0], [1290, 40, 0]];
export const SK_TR = buildTrack({x: STAGES.skyx.at[0], z: STAGES.skyx.at[1], yaw: 0}, SK_H, SK_V);
export const SK_SIM = (L) => { const M = SK_TR.marks; return {s0: 0, hold0: 5, endHold: 4, keys: [[0, 2], [M.keys, 6.2], [M.harp, 7], [M.arch, 8.2], [M.pipes, 8], [M.bells, 7], [M.drums - 30, 9], [M.drums, 7.8], [M.stage, 6.5], [M.stage + 130, 4.4], [L - 20, 3], [L - 4, 1.2], [L, .4]]}; };
const KZ_H = [{len: 35, mark: "start"}, {len: 100, mark: "prism"}, {len: 125, mark: "flower"}, {len: 130, mark: "mirror"}, {len: 115, mark: "snow"}, {len: 110, mark: "upside"}, {len: 100, mark: "gem"}, {len: 25, mark: "end"}];
export const KZ_TR = buildTrack({x: STAGES.kaleido.at[0], z: STAGES.kaleido.at[1], yaw: 0}, KZ_H, [[0, 0, 0], [740, 0, 0]]);
export const KZ_SIM = (L) => { const M = KZ_TR.marks; return {s0: 0, hold0: 5, endHold: 5, keys: [[0, 2], [M.prism, 4.2], [M.flower, 4.6], [M.mirror, 4], [M.snow, 4.6], [M.upside, 4.3], [M.gem, 4], [L - 24, 2.8], [L - 4, 1.1], [L, .4]]}; };
const KG_H = [{len: 20, mark: "start"}, {len: 36, mark: "aisle"}, {len: 18, mark: "front"}, {len: 4, mark: "end"}];
export const KG_TR = buildTrack({x: STAGES.kagee.at[0], z: STAGES.kagee.at[1], yaw: 0}, KG_H, [[0, 0, 0], [78, 0, 0]]);
export const KG_SIM = (L) => { const M = KG_TR.marks; return {s0: 0, hold0: 4, endHold: 140, keys: [[0, 1.2], [M.aisle, 1.5], [M.front, 1.1], [L - 4, .7], [L, .4]]}; };   // 舞台の まえで とまって 影絵を 観る
const WS_H = [{len: 30, mark: "start"}, {len: 100, turn: -14, mark: "arches"}, {len: 115, turn: 28, mark: "dance"}, {len: 112, turn: -26, mark: "curtain"}, {len: 100, turn: 12, mark: "rings"}, {len: 110, mark: "friends"}, {len: 70, mark: "heart"}, {len: 20, mark: "end"}];
export const WS_TR = buildTrack({x: STAGES.wshow.at[0], z: STAGES.wshow.at[1], yaw: 0}, WS_H, [[0, 0, 0], [657, 0, 0]]);
export const WS_SIM = (L) => { const M = WS_TR.marks; return {s0: 0, hold0: 4, endHold: 7, keys: [[0, 2], [M.arches, 3.8], [M.dance, 4], [M.curtain, 3.4], [M.rings, 3.9], [M.friends, 3.1], [M.heart, 3], [L - 16, 2], [L - 4, 1], [L, .4]]}; };
const MG_H = [{len: 40, mark: "plain"}, {len: 120, turn: -12, mark: "zebra"}, {len: 120, turn: 24, mark: "giraffe"}, {len: 130, turn: -22, mark: "elephant"}, {len: 125, turn: 10, mark: "river"}, {len: 130, turn: -14, mark: "flock"}, {len: 110, turn: 14, mark: "hill"}, {len: 10, mark: "end"}];
export const MG_TR = buildTrack({x: STAGES.migra.at[0], z: STAGES.migra.at[1], yaw: 0}, MG_H, [[0, 0, 0], [785, 0, 0]]);
export const MG_SIM = (L) => { const M = MG_TR.marks; return {s0: 0, hold0: 5, endHold: 9, keys: [[0, 2], [M.zebra, 4.6], [M.giraffe, 4.8], [M.elephant, 3.8], [M.river, 3.8], [M.flock, 3.6], [M.hill, 4.4], [L - 24, 2.6], [L - 5, 1], [L, .4]]}; };
const RW_H = [{len: 44, mark: "start"}, {len: 70, turn: -10, mark: "party"}, {len: 68, turn: 18, mark: "storm"}, {len: 68, turn: -20, mark: "bath"}, {len: 66, turn: 16, mark: "dash"}, {len: 68, turn: -14, mark: "cake"}, {len: 82, turn: 6, mark: "riddle"}, {len: 68, turn: -18, mark: "office"}, {len: 68, turn: 20, mark: "gale"}, {len: 66, turn: -16, mark: "meal"}, {len: 72, turn: 14, mark: "bed"}, {len: 70, turn: -6, mark: "end"}, {len: 10, mark: "stopx"}];
export const RW_TR = buildTrack({x: STAGES.rewind.at[0], z: STAGES.rewind.at[1], yaw: 0}, RW_H, [[0, 0, 0], [820, 0, 0]]);
export const RW_SIM = (L) => { const M = RW_TR.marks; return {s0: 0, hold0: 5, endHold: 10, keys: [[0, 2], [M.party, 4.2], [M.riddle, 4.8], [M.office, 4.2], [M.end, 3.6], [L - 24, 2.6], [L - 5, 1], [L, .4]]}; };
const KJ_H = [{len: 30, mark: "start"}, {len: 60, turn: -10, mark: "shade"}, {len: 90, turn: 18, mark: "calf"}, {len: 90, turn: -16, mark: "side"}, {len: 90, turn: 8, mark: "over"}, {len: 100, turn: -14, mark: "spout"}, {len: 100, turn: 16, mark: "song"}, {len: 80, turn: -6, mark: "dawn"}, {len: 10, mark: "end"}];   // 2026-12-24：227秒 → 約120秒（指示）
export const KJ_TR = buildTrack({x: STAGES.kujira.at[0], z: STAGES.kujira.at[1], yaw: 0}, KJ_H, [[0, 0, 0], [830, 0, 0]]);
export const KJ_SIM = (L) => { const M = KJ_TR.marks; return {s0: 0, hold0: 3, endHold: 9, keys: [[0, 3.2], [M.shade, 6.6], [M.calf, 7.2], [M.side, 7], [M.over, 7], [M.spout, 7.4], [M.song, 7], [M.dawn, 6.4], [L - 16, 4], [L - 5, 1.8], [L, .7]]}; };
const G0_H = [{len: 56, mark: "start"}, {len: 92, turn: -8, mark: "kitchen"}, {len: 92, turn: 14, mark: "laundry"}, {len: 92, turn: -14, mark: "gym"}, {len: 92, turn: 10, mark: "garden"}, {len: 92, turn: -10, mark: "sleep"}, {len: 96, turn: 8, mark: "grav"}, {len: 10, mark: "end"}];
export const G0_TR = buildTrack({x: STAGES.zerog.at[0], z: STAGES.zerog.at[1], yaw: 0}, G0_H, [[0, 0, 0], [622, 0, 0]]);
export const G0_SIM = (L) => { const M = G0_TR.marks; return {s0: 0, hold0: 5, endHold: 11, keys: [[0, 2], [M.kitchen, 3.4], [M.laundry, 3.5], [M.gym, 3.6], [M.garden, 3.4], [M.sleep, 3.3], [M.grav, 3.0], [L - 24, 2.4], [L - 5, 1], [L, .4]]}; };
const KB_H = [{len: 44, mark: "start"}, {len: 90, turn: -10, mark: "mix"}, {len: 90, turn: 14, mark: "oven"}, {len: 100, turn: -14, mark: "cream"}, {len: 90, turn: 10, mark: "choco"}, {len: 90, turn: -10, mark: "fruit"}, {len: 90, turn: 12, mark: "sprinkle"}, {len: 80, turn: -8, mark: "wrap"}, {len: 100, turn: 0, mark: "finale"}, {len: 10, mark: "end"}];
export const KB_TR = buildTrack({x: STAGES.koubou.at[0], z: STAGES.koubou.at[1], yaw: 0}, KB_H, [[0, 0, 0], [784, 0, 0]]);
export const KB_SIM = (L) => { const M = KB_TR.marks; return {s0: 0, hold0: 5, endHold: 11, keys: [[0, 2], [M.mix, 3.8], [M.cream, 4.0], [M.sprinkle, 4.2], [M.finale, 3.8], [L - 24, 2.6], [L - 5, 1], [L, .4]]}; };
const NC_H = [{len: 80, mark: "start"}, {len: 260, turn: -12, mark: "cars"}, {len: 290, turn: 20, mark: "holo"}, {len: 270, turn: -18, mark: "cross"}, {len: 290, turn: 14, mark: "wave"}, {len: 230, turn: 0, mark: "bridge"}, {len: 280, turn: -12, mark: "tower"}, {len: 10, mark: "end"}];
export const NC_TR = buildTrack({x: STAGES.neon.at[0], z: STAGES.neon.at[1], yaw: 0}, NC_H, [[0, 0, 0], [1710, 0, 0]]);
export const NC_SIM = (L) => { const M = NC_TR.marks; return {s0: 0, hold0: 5, endHold: 11, keys: [[0, 3], [M.cars, 10.5], [M.holo, 9.5], [M.cross, 10.5], [M.wave, 11], [M.bridge, 11.5], [M.tower, 10], [L - 90, 8], [L - 24, 3], [L - 5, 1], [L, .4]]}; };
const KW_H = [{len: 60, mark: "start"}, {len: 230, turn: 14, mark: "wide"}, {len: 270, turn: -20, mark: "cat"}, {len: 260, turn: 18, mark: "mouse"}, {len: 250, turn: -14, mark: "falls"}, {len: 220, turn: 12, mark: "forks"}, {len: 190, turn: -8, mark: "dock"}, {len: 10, mark: "end"}];
export const KW_TR = buildTrack({x: STAGES.kawa.at[0], z: STAGES.kawa.at[1], yaw: 0}, KW_H, [[0, 0, 0], [1490, 0, 0]]);
export const KW_SIM = (L) => { const M = KW_TR.marks; return {s0: 0, hold0: 4, endHold: 14, keys: [[0, 2.5], [M.wide, 9.5], [M.cat, 8], [M.mouse, 10], [M.falls, 10.5], [M.forks, 10], [M.dock, 8], [L - 60, 5.5], [L - 24, 2.8], [L - 5, 1], [L, .4]]}; };
// ---- つづきの 新エリア（a.ext）：本編が おわったあと、のりばに もどらず そのまま つづく ~3ぷん（df-game.js の startExt）----
//   書きかた：ext = {bridge: "つなぎの せりふ", eye, vehicle, acts: [コースターの「幕」と おなじ かたち]}。 acts の events は ui.toast で 出る。
const EXT = {
    cheese: {bridge: "ゴール…と 思ったら、 ブレーキが きかない！ ジープごと チーズの 川へ ざぶーん！", eye: 2.15, vehicle: "cheese", back: true,
        acts: [{id: "kawa", stage: "kawa", env: "kawa", music: "kawa", track: KW_TR, simType: "scripted", sim: KW_SIM, label: "つづき：チーズの 川", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 4.5, text: "ミミ「浮いてる！ このジープ、 船にも なるのね！」"},
                {at: "wide", dt: 6, text: "ガク「見わたす かぎり、 とろとろの チーズだ！」"}, {at: "cat", dt: 6, text: "ミミ「見て！ モフゾーが パンの いかだに 乗ってる」"},
                {at: "cat", dt: 124, text: "ドボーン！ モフゾーが 落ちた！ チーズまみれで 泳いでるよ。"}, {at: "mouse", dt: 8, text: "チュッピは クラッカーの ボートで すいすい。 おさきに～！"},
                {at: "falls", dt: 8, text: "大きな おなべから、 チーズの 滝！"}, {at: "forks", dt: 8, text: "巨大な フォークが パンを どぼん、 どぼん。 チーズ フォンデュだ！"},
                {at: "dock", dt: 6, text: "むこうに 船着き場。 黄色い 像が 立っているよ…？"},
                {m: "stop", dt: 3.6, text: "ハ…ハ…ハックション！ 像は モフゾーだった！ チュッピは チーズの 山へ ぴゅーん。"}]}]},
    loop: {bridge: "星の かなたの 出口の 先に…まぶしい 町の 灯り！ 高速道路に のりこむよ。", eye: 1.25, vehicle: "loop",
        acts: [{id: "neon", stage: "neon", env: "neon", music: "neon", track: NC_TR, simType: "scripted", sim: NC_SIM, label: "つづき：ネオン 都市 ハイウェイ", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 5.2, text: "空の 高速道路へ！ 今度は 宙返りなし。 夜の 町を 一気に かけぬけるよ。"},
                {at: "cars", dt: 6, text: "光の 車の 流れ！ びゅんびゅん 追いぬいていくよ。"}, {at: "holo", dt: 6, text: "ホログラムの 谷。 大きな 立体の 絵が くるくる まわっているね。"},
                {at: "cross", dt: 6, text: "頭の 上を モノレールが 行きかう！"}, {at: "wave", dt: 6, text: "光の 柱が 音楽に 合わせて おどっているよ。"},
                {at: "bridge", dt: 6, text: "光の 川に かかる 大橋。 下を 見ると、 舟の 灯りが ゆらゆら。"}, {at: "tower", dt: 30, text: "正面は 中央タワー。 下の 階から 順に あかりが ともっていく…！"},
                {m: "stop", dt: 0, text: "町じゅうの 灯りが きみを 迎えてくれたよ。 おつかれさま！"}]}]},
    sweets: {bridge: "ベルが 鳴った！ 「お菓子 工房へ ようこそ。 仕上げを 見ていってね！」", eye: 1.25, vehicle: "blaster",
        acts: [{id: "koubou", stage: "koubou", env: "koubou", music: "koubou", track: KB_TR, simType: "scripted", sim: KB_SIM, label: "つづき：お菓子 工房の かざりつけ", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 5.2, text: "今度は 撃たないよ。 ベルトの ケーキが どう 仕上がるか、 よく 見ていてね。"},
                {at: "mix", dt: 4, text: "まずは 生地づくり。 大きな 泡立て器が ぐるぐる！"}, {at: "oven", dt: 4, text: "オーブンで ふっくら 焼き上がり。 いい においが してきそう！"},
                {at: "cream", dt: 4, text: "ロボットの 腕が リズムに 合わせて、 クリームを きゅっ、 きゅっ。"}, {at: "choco", dt: 4, text: "チョコの 滝だ！ とろーり 上から かかるよ。"},
                {at: "fruit", dt: 4, text: "いちごが ころころ、 ぴたりと 上に のった！"}, {at: "sprinkle", dt: 4, text: "カラフルな 砂糖の 雨！ ふってくるよ！"},
                {at: "wrap", dt: 4, text: "リボンの 箱に 入って、 出荷の 準備は ばっちり。"}, {at: "finale", dt: 0, text: "最後は 特大ケーキ！ 上から 1段ずつ おりてくるよ。"},
                {at: "finale", dt: 84, text: "ろうそくに 火が ともった…！"}, {m: "stop", dt: 0, text: "完成！ クッキー職人：「手伝ってくれて ありがとう！」"}]}]},
    cosmo: {bridge: "ポンコ：「到着の 記念に、ステーションの 無重力の 部屋へ ご案内します！」", eye: 1.4, vehicle: "pod",
        acts: [{id: "zerog", stage: "zerog", env: "zerog", music: "zerog", track: G0_TR, simType: "scripted", sim: G0_SIM, label: "つづき：無重力の 部屋", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 5.2, text: "ポンコ：「ここから 先は 重力が ありません。 カプセルから 出ないで くださいね！」"},
                {at: "kitchen", dt: 2, text: "台所です。 ドスコ：「ドーナツが 逃げたぞ。」 ポンコ：「つかまえます～！」"}, {at: "laundry", dt: 2, text: "せんたく室。 ドスコ：「くつ下が 片方 足りん！」 ハリセン 一発！"},
                {at: "gym", dt: 2, text: "体育室。 ポンコ：「ぼく、ボールじゃ ありません～！」"}, {at: "garden", dt: 2, text: "温室です。 水の 玉が ぷかぷか。 ドスコ：「サボテンは つかむなよ。」"},
                {at: "sleep", dt: 2, text: "ねる部屋。 ポンコは さかさまで すやすや…。 ドスコ：「そこは 天井だ。」"}, {at: "grav", dt: 2, text: "大きな 窓から 地球が 見えます。 ポンコ：「では、重力スイッチを…」"},
                {at: "grav", dt: 58, text: "ドスコ：「待て、今 押すな！」 ポチッ。 ドサドサドサーッ！"}, {m: "stop", dt: 0, text: "ポンコ：「…またの ご利用を お待ちしております～。」 ドスコ：「先に 起きろ。」"}]}]},
    ship: {bridge: "星の海の ずっと 奥から、ふしぎな 歌が きこえてくるよ…。", eye: 1.55, vehicle: "deck", back: true, cloud: true,
        acts: [{id: "kujira", stage: "kujira", env: "kujira", music: "kujira", track: KJ_TR, simType: "scripted", sim: KJ_SIM, label: "つづき：光の くじら", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 5.2, text: "ともしびの 水路を、ゆっくり すすんでいくよ。 しずかな 夜の 海。"},
                {at: "shade", dt: 4, text: "水の下に 大きな 光の 影…。 いっしょに 泳いでいるみたい。"}, {at: "calf", dt: 0, text: "子くじらが ジャンプ！ 光の しぶきが きれいだね。"},
                {at: "side", dt: 6, text: "大きな くじらが うかびあがったよ。 船の となりを 泳いでいる！"}, {at: "over", dt: 2, text: "くじらが 船の 上を こえていく…！ 見上げて！"},
                {at: "spout", dt: 2, text: "くじらたちの 潮ふき。 光の 雨が ふってくるよ。"}, {at: "song", dt: 2, text: "親子の くじらの 歌。 水の上に 光の 輪が ひろがっていく。"},
                {at: "dawn", dt: 8, text: "空の はしが 明るくなってきた。 もうすぐ 夜明けだね。"}, {m: "stop", dt: 0, text: "くじらが 尾を ふって、海の 奥へ 帰っていくよ。 また 会おうね。"}]}]},
    yarisugi: {bridge: "あれ？ 時計の 針が 逆に まわりはじめた…！ 一日が まきもどるよ！", eye: 1.55, vehicle: "pod",
        acts: [{id: "rewind", stage: "rewind", env: "rewind", music: "rewind", track: RW_TR, simType: "scripted", sim: RW_SIM, label: "つづき：さかさまの 一日", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 5.2, text: "まきもどし 開始！ さっきまでの 一日が、逆さまに ながれていくよ。"},
                {at: "party", dt: 4, text: "夜の 誕生会。 紙ふぶきが クラッカーに 吸いこまれていく！"}, {at: "storm", dt: 4, text: "冬の かみなり。 雨が 地面から 空へ のぼっていくよ。"},
                {at: "bath", dt: 4, text: "おふろの お湯が じゃぐちへ もどる。 あわも 小さくなっていくね。"}, {at: "dash", dt: 4, text: "トイレの ろうか。 長い 紙が くるくる 巻きもどる！"},
                {at: "cake", dt: 4, text: "食べたはずの チーズケーキが、まんまるに もどっていく！"}, {at: "riddle", dt: 0, text: "なぞなぞの 光が、10問目から 順番に 消えていくよ。"},
                {at: "office", dt: 4, text: "舞いちった 書類が、ぴったり 机の 上に 重なった！"}, {at: "gale", dt: 4, text: "葉っぱは 枝へ、ぼうしは 頭へ。 雪も 空へ 帰るよ。"},
                {at: "meal", dt: 4, text: "朝ごはんが お皿へ ぴょんと もどってきた。"}, {at: "bed", dt: 4, text: "朝の 部屋。 熱の 目もりが どんどん 下がっていく…元気に なったね！"},
                {at: "end", dt: 4, text: "そして もう一度…「誕生日、おめでとう！」"}, {m: "stop", dt: 0, text: "さいあくで 最高の 一日を、もう一度 ありがとう！"}]}]},
    wheel: {bridge: "あれ…？ ゴンドラが ふわっと 浮かんだよ。 月の 光が 呼んでいるみたい。", eye: 1.25, vehicle: "deck", back: true, cloud: true,
        acts: [{id: "wheelx", stage: "wheelx", env: "wheelx", music: "wheelx", track: WX_TR, simType: "scripted", sim: WX_SIM, label: "つづき：月の ウサギの 村", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 5.2, text: "雲の 中を のぼっていくよ。 ひんやり、 やわらかい 白い 世界。"}, {at: "cloud", dt: 190, text: "雲の 海を ぬけた！ 見て、 大きな 大きな 月。"},
                {at: "moon", dt: 20, text: "雲の 海は どこまでも ひろがっているね。 ぷかぷか 浮かぶ 小さな 島も 見えるよ。"}, {at: "gate", dt: 24, text: "あれが 月の ウサギの 村の 門。 光の 輪が ゆれているね。"},
                {at: "street", dt: 4, text: "ウサギたちが 手を ふって 迎えてくれてる。 「こんばんは！」"}, {at: "plaza", dt: 4, text: "村の まん中で おもちつき！ ぺったん、 ぺったん。"},
                {at: "plaza", dt: 26, text: "子どものウサギが ぴょんぴょん まわっているよ。"}, {at: "plaza", dt: 48, text: "大きな 月の 木には 金色の 実が いっぱい。 だんごの 屋台も あるよ。"},
                {at: "lane", dt: 10, text: "ランタンを 持って お散歩している 子も いるね。"},
                {at: "pier", dt: 6, text: "村長さん：「よく 来たね、 地球の 子。」"}, {at: "pier", dt: 26, text: "遠くに 青い 星が 見えるね。 あれが 地球。 あの 光の 中に ムーンホイールが あるんだよ。"},
                {at: "end", dt: 3, text: "村長さん：「また おいで。 ゆっくり おやすみ。」"}, {m: "stop", dt: 0, text: "ゴンドラが そっと 帰っていくよ。 ウサギの 村の 子守うた…。"}]}]},
    sky: {bridge: "レールの 先に 虹が かかった！ そのまま 空の 上へ 進むよ。", eye: 1.4,
        acts: [{id: "skyx", stage: "skyx", env: "skyx", music: "skyx", track: SK_TR, simType: "scripted", sim: SK_SIM, label: "つづき：虹の 鍵盤の 橋", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 4.5, text: "雲の 上へ ふわり。 青い 空が どこまでも 広がっているよ。"}, {at: "keys", dt: 8, text: "虹色の 鍵盤の 橋だ！ 通ると 一枚ずつ 音が 鳴るよ。"},
                {at: "harp", dt: 8, text: "大きな ハープ。 弦の 光が 空へ のぼっていくね。"}, {at: "arch", dt: 6, text: "虹の アーチを くぐるよ。 一つ、 二つ、 三つ！"},
                {at: "pipes", dt: 10, text: "ここは パイプオルガンの 谷。 筒の 先から 音符が 飛び出すよ。"}, {at: "bells", dt: 8, text: "金色の 鐘の 回廊。 近づくと 大きく ゆれるね。"},
                {at: "drums", dt: 8, text: "雲の 上の たいこ。 ドン、 ドン！ 音の 輪が 広がるよ。"}, {at: "stage", dt: 10, text: "雲の 音楽堂に 到着。 観客の 雲たちが はずんで 待っていたよ。"},
                {at: "stage", dt: 110, text: "指揮者さんが ぼうを ふると、 鍵盤が 波のように 光るよ。"}, {m: "stop", dt: 0, text: "素敵な 演奏を ありがとう！ 虹の 鍵盤が 見送ってくれているよ。"}]}]} ,
    safari: {bridge: "汽笛が 鳴ったら、 草原が ゆれ始めたよ。 大移動が 始まるんだ！", eye: 1.9, vehicle: "train",
        acts: [{id: "migra", stage: "migra", env: "migra", music: "migra", track: MG_TR, simType: "scripted", sim: MG_SIM, label: "つづき：夕日の 大移動", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 5, text: "ガイド「夕日の 草原へ ようこそ。 耳を すませてみて」"}, {at: "plain", dt: 20, text: "ガイド「右も 左も、 かもしかが はねてきた！」"},
                {at: "zebra", dt: 8, text: "しまうまの 大群！ 汽車と 競走だ。"}, {at: "zebra", dt: 70, text: "土ぼこりと ひづめの 音が、 どこまでも 続くよ。"},
                {at: "giraffe", dt: 10, text: "きりんも 来た！ 長い 足で ゆったり 大また。"}, {at: "giraffe", dt: 72, text: "首が ゆれるたび、 夕日が 見えかくれ するね。"},
                {at: "elephant", dt: 8, text: "ずしん、 ずしん。 ぞうの 家族の お通りです！"}, {at: "elephant", dt: 70, text: "地面が ふるえて、 汽車まで ゆれそう。"},
                {at: "river", dt: 8, text: "川わたりだ！ しぶきを あげて、 かばも 応援してる。"}, {at: "river", dt: 76, text: "みんなで 渡れば、 こわくないね。"},
                {at: "flock", dt: 14, text: "わあ！ ピンクの 鳥が いっせいに 飛びたった！"}, {at: "flock", dt: 80, text: "空が ピンクの 雲みたいに なったよ。"},
                {at: "hill", dt: 20, text: "丘の 上に ライオンの 親子。 みんな そろったね。"},
                {m: "stop", dt: 1, text: "ガイド「大移動は ここまで。 また 会いに 来てね」"}]}]},
    splash: {bridge: "ゴールの 先に、 ゆうぐれの 海。 みんなが 噴水ショーを 用意してくれたよ！", eye: 1.35, vehicle: "log",
        acts: [{id: "wshow", stage: "wshow", env: "wshow", music: "wshow", track: WS_TR, simType: "scripted", sim: WS_SIM, label: "つづき：フォロワーの 海の 噴水ショー", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 5, text: "ピヨ「ボートは このまま 水の 上を 進むピヨ！」"},
                {at: "arches", dt: 6, text: "頭の 上を 水の アーチが こえていくよ。"}, {at: "arches", dt: 62, text: "ぬれないのが ふしぎ！ 右から 左から、 ぴょーん。"},
                {at: "dance", dt: 6, text: "噴水が 音楽に 合わせて 踊りだした！"}, {at: "dance", dt: 68, text: "高く、 低く。 波みたいに つながって いくね。"},
                {at: "curtain", dt: 0, text: "水の 幕に ハートの 絵。 近づくと… ひらいた！"}, {at: "curtain", dt: 40, text: "次は えがお。 にっこり 通してくれるよ。"}, {at: "curtain", dt: 74, text: "最後は 星の 幕。 通りぬけよう！"},
                {at: "rings", dt: 6, text: "左右の 噴水から 大きな 虹が かかったよ。"}, {at: "rings", dt: 60, text: "虹の 下を いくつも くぐって いこう。"},
                {at: "friends", dt: 8, text: "アカリ「来てくれて ありがとう！」"}, {at: "friends", dt: 34, text: "マユミ「いいねより、 会って 話せるのが うれしいな」"},
                {at: "friends", dt: 60, text: "ピヨ「本当の 友だちは、 数じゃ ないピヨ」"}, {at: "friends", dt: 86, text: "校長先生「また いつでも 遊びに おいで」"},
                {at: "heart", dt: 10, text: "見て！ 大きな 大きな ハートの 噴水だよ。"},
                {m: "stop", dt: 0, text: "噴水ショー、 おしまい。 ハートを 胸に 帰ろうね。"}]}]},
    ghost: {bridge: "お化けの みんなが 手まねき している。 屋根裏で 影絵の お芝居が 始まるんだって。", eye: 1.35, vehicle: "none",
        acts: [{id: "kagee", stage: "kagee", env: "kagee", music: "kagee", track: KG_TR, simType: "scripted", sim: KG_SIM, label: "つづき：屋根裏の 影絵劇場", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 4, text: "ここは 屋根裏の 小さな 劇場。 お化けたちの 客席へ どうぞ。"}, {at: "aisle", dt: 14, text: "しずかに 前の ほうへ。 一番 いい 席が 空いているよ。"},
                {m: "stop", dt: 1, text: "はじまり はじまり。 「小さな お化けの 星さがし」。"}, {m: "stop", dt: 12, text: "一人 ぼっちの 夜、 空に 星が すうっと 流れました。"},
                {m: "stop", dt: 31, text: "あの 星に 会いたいな。 山を こえて、 海を こえて。"}, {m: "stop", dt: 47, text: "波の 上も、 ふわふわ ひとっ飛び。"},
                {m: "stop", dt: 62, text: "とちゅうで ねこと 出会いました。 「いっしょに 行こう」。"}, {m: "stop", dt: 76, text: "うさぎも、 小鳥も 仲間に なりました。"},
                {m: "stop", dt: 91, text: "星は まだ 高い。 そうだ、 みんなで 重なろう！"}, {m: "stop", dt: 109, text: "とどいた！ 星が にっこり 下りて きました。"},
                {m: "stop", dt: 122, text: "もう 一人では ありません。 おうちに 灯りが ともりました。 おしまい。"}, {m: "stop", dt: 131, text: "パチパチ パチ！ お化けたちが こっちを 向いて 拍手してる。"}]}]},
    mine: {bridge: "トロッコが 光る 穴へ 吸いこまれていく…。 水晶の 万華鏡だよ。", eye: 1.35,
        acts: [{id: "kaleido", stage: "kaleido", env: "kaleido", music: "kaleido", track: KZ_TR, simType: "scripted", sim: KZ_SIM, label: "つづき：水晶の 万華鏡", turntable: false, rails: false,
            events: [{m: "dispatch", dt: 4, text: "まわりは 全部、 鏡のような 水晶。 ゆっくり 進むよ。"},
                {at: "prism", dt: 6, text: "大きな プリズムだ。 白い 光が 入っていくよ。"}, {at: "prism", dt: 42, text: "見て、 光が 七色に 分かれた！ 虹と 同じ 仕組みだよ。"},
                {at: "flower", dt: 8, text: "花の 万華鏡。 かけらが 八つに 映って、 まわっているね。"}, {at: "flower", dt: 64, text: "同じ 形が 二つと ないように、 ゆっくり 変わっていくよ。"},
                {at: "mirror", dt: 4, text: "鏡の 回廊。 あれ？ 左にも 右にも トロッコが…！"}, {at: "mirror", dt: 60, text: "鏡と 鏡が 向き合うと、 どこまでも 映り続けるんだ。"},
                {at: "snow", dt: 8, text: "今度は 雪の 結晶の 万華鏡。 きんと 澄んだ 青い 世界。"}, {at: "snow", dt: 62, text: "雪の 結晶は、 六つや 八つの 枝が 光を 集めるみたい。"},
                {at: "upside", dt: 8, text: "逆さ水晶の 湖。 上の 世界と 下の 世界が そっくり だね。"}, {at: "upside", dt: 58, text: "宝石が ふわり。 水の 中の 宝石も ふわり。"},
                {at: "gem", dt: 6, text: "奥に 見えるのは、 洞窟の 宝物「宝石の 心臓」。"}, {at: "gem", dt: 46, text: "かけらが 花のように ひらいて 迎えてくれてるよ。"},
                {m: "stop", dt: 0, text: "水晶の 旅は ここまで。 キラキラを 胸に 帰ろう。"}]}]}
};
for(const a of ATTRACTIONS) if(EXT[a.id]) a.ext = EXT[a.id];
export const POOL_IDS = ["mine", "loop", "aurora", "worldjet", "sky"];   // ランダムコースターの なかま（ひとつの アトラクションに とうごう：2026-12-07）
for(const a of ATTRACTIONS) if(POOL_IDS.includes(a.id)) a.hidden = true;
// ---- 改装中・点検中（2026-12-10）：ほんとうに 動かせない アトラクションだけを ここに 書く。期限は 12/30 まで。
//   ・早く なおったら、その行を けすだけで あく。「たぶん 動く」では あけない（テストで たしかめた ものだけ）。
//   ・いりぐちで かんばんが 出る／のれない／オートプレイと ランダムコースターの 対象から はずれる。
//   ・書きかた： id: {kind: "改装中" か "点検中", note: "ひとこと（任意）"}
export const CLOSED_UNTIL = "2026-12-30";   // この日の おわり（日本時間）まで
export const CLOSED = {};   // 2026-12-17：やりすぎアドベンチャー（工事中）は 3回テスト（手元2回・公開版1回）に とおったので あけた
export function closedOf(a, now){
    const id = typeof a === "string" ? a : a && a.id, c = id && CLOSED[id]; if(!c) return null;
    const end = new Date(CLOSED_UNTIL + "T23:59:59+09:00").getTime(); if((now ? +now : Date.now()) > end) return null;
    return {kind: c.kind || "改装中", note: c.note || "", until: CLOSED_UNTIL, text: "2026年12月30日まで " + (c.kind || "改装中")};
}
export const SHOWN = ATTRACTIONS.filter((a) => !a.hidden);   // パークに ならぶ アトラクション（ひょうじ・スタンプ・ナビ）
export const STAMPS = SHOWN.filter((a) => a.kind !== "show" && !closedOf(a)).map((a) => a.id);   // パレードは スタンプ（☑）の かずに いれない（2026-12-07）
// アトラクションの「かいていばん」。 つくりなおした・おおきく かえた アトラクションは ここを +1 する → あそんだ人の ✓（スタンプ）が はずれて、また のってもらえる
//   2026-12-05：コスモクルーズ（★を やめて スリル）／チーズいせき（インディ ふう）／スカイ・ドロップ（ほしぞら てんもんだい）／ゴースト・ギャラリー（きせつ版）／バードスプラッシュ（しゃしん 1回）
//   2026-12-06：コスモクルーズ（ものがたり フライト）／バードスプラッシュ（フェイントは のぼり→たいら）／ぜんぶの のりもの（きせつの えんしゅつ＋ひづけ せってい）→ ぜんぶ +1
//   2026-12-09：チーズいせき（ゆれを やめて えんしゅつ・おとへ／びっくりばこの だまし絵）／コスモクルーズ（ゆれを やめて えんしゅつ・おとへ）／バードスプラッシュ（フェイントの てっぺんで カメラを 下に むけない）→ この3つを +1（☑が はずれ、また ぜんぶ そろえるまで「むせいげん」は きえる）
//   2026-12-10：ゴースト・ギャラリー（BGMを「ふゆ＝クリスマス・チャイコフスキーだけ／ふゆ いがい＝有名クラシックだけ」に）を +1 ／バードスプラッシュ（のぼりみちの ひょうじ・はじまりの かいわを おはなしに あわせる）は ハッシュで じどうで はずれる
const ATTR_VER0 = {cosmo: 4, cheese: 3, drop: 4, ghost: 5, splash: 4};   // 2026-12-09：drop（ドアは みじかく・かみなり・10パターン・はじめの ナレーションを とばす）と ghost（まえぶたいを とばす）を +1
const ATTR_ALL = 1;   // 2026-12-14：全アトラクションの ✓ を いっせいに はずす（クリスタル・マインコースターを 15びょう→約45びょうに のばした ついでに、通しプレイの かくにんを おえた ぜんぶを あたらしく あそんでもらう）。つぎに 全部 はずしたい ときは +1
export const ATTR_VER = Object.fromEntries(STAMPS.map((id) => [id, (ATTR_VER0[id] || 1) + 1 + ATTR_ALL]));
export const byId = (id) => ATTRACTIONS.find((a) => a.id === id);


export const QUARTET = [
    {id: "rihito", name: "理人（りひと）", look: {shirt: "#3b6fd8", hair: "#2a2a30", style: "short", accent: "#ffd24a"}, at: [-13, 17], yaw: 1.2,
        lines: ["ワンコロランド、ネコネランド、ウサウサランド… ぼくたち 4人で全部全制覇してきたんだ。", "ここ ドリーム・フロンティアは " + STAMPS.length + "この スタンプが そろえば 全制覇だって。 のこりは メニューの『スタンプちょう』で かくにんできるよ。"]},
    {id: "satoshi", name: "智司（さとし）", look: {shirt: "#e0793a", hair: "#3a2a20", style: "spiky", accent: "#ffffff"}, at: [-11.4, 18.4], yaw: 2.2,
        lines: ["高いところは にがてなんだけど… スカイ・ドロップは のらないと 全制覇に ならないんだよなあ。", "ウサウサランドの 脱出ゲームみたいに、ここの きんこも ばんごうを あわせるらしいよ。"]},
    {id: "akane", name: "赤音（あかね）", look: {shirt: "#d94a6a", hair: "#5a2a1a", style: "long", accent: "#ffe9a0"}, at: [-14.6, 18.6], yaw: .6,
        lines: ["完璧な スケジュール、できてるよ！ パレードは 150びょうごとに 1回。のがさないでね。", "時短チケットは いらない。ここは待ち時間が ゼロだから！"]},
    {id: "maika", name: "舞華（まいか）", look: {shirt: "#6a4ad8", hair: "#caa070", style: "bun", accent: "#ffb0c8"}, at: [-12.4, 20], yaw: 3.0,
        lines: ["私ぜっきょうけいは にがてだけど、ボートと カルーセルは だいすき！", "シューティングは全部あてると いいことが あるって うわさだよ。"]},
    ];

// ---- 各アトラクションの 入口の 案内人（1人ずつ。2026-12-23）。 img は 立ち絵、name は よび名、about は「詳しく聞く」の せつめい（ぜんぶ オリジナル）----
export const GUIDES = {
    wheel: {img: "guest1", name: "ホイールの 案内人", about: ["大きな かんらんしゃに のって、ゆっくり 一周します。", "高いところから パークぜんたいと 街の あかりが 見わたせます。急な 動きは ありません。"]},
    drop: {img: "staff_jet", name: "タワーの 案内人", about: ["てんもんだいの エレベーターで、高い 塔の てっぺんまで のぼります。", "このアトラクションには 急降下・急停止が あります。足が ふわっと 浮くような 一瞬を おたのしみに。"]},
    randcoaster: {img: "guest3", name: "コースターの 案内人", about: ["どの コースターに のれるかは、のってからの おたのしみです。", "このアトラクションには 急降下・急カーブ・急停止が あります。にがてな 人は ひとこきゅう おいてから どうぞ。"]},
    ghost: {img: "guest4", at: [3.2, -4.6], name: "やかたの 案内人", about: ["くらい お屋敷の おへやを、のりもので ゆっくり めぐります。", "とつぜんの 音や、おばけが 出てくる ことが あります。はやい 動きは ありません。"]},
    splash: {img: "guest2", at: [-3.4, -1], name: "ボートのりばの 案内人", about: ["ことりの ボートで、ものがたりの 世界を めぐります。", "このアトラクションには 急降下が 3回 あります。水しぶきに ご注意ください。"]},
    safari: {img: "guest0", name: "どうぶつ列車の 案内人", about: ["どうぶつ列車で、川と ジャングルと 草原を たびします。", "とちゅうで 谷への 急降下や、ジャンプして 水に とびこむ 場面が あります。"]},
    yarisugi: {img: "guest5", at: [0, -2.8], name: "やりすぎタウンの 案内人", about: ["たんじょうびの 一日を、まるごと 大げさに 体験する 乗り物です。", "急な 動き・急停止・大きな 音が あります。笑う じゅんびを して ください。"]},
    aigaku: {img: "staff_aurora", name: "学園の 案内人", about: ["ゆれる シートに 座って、ロボットと いっしょの ぼうけんを 体験します。長めの アトラクションです。", "このアトラクションには 急降下・急停止、風と ゆれの 演出が あります。"]},
    devil: {img: "guest1", name: "夜道の 案内人", about: ["ゆれる シートに 座って、「高い 日給」の アルバイトに さそわれた 若者の 夜を たいけんします。長めの アトラクションです。", "このアトラクションには 急降下・急停止、風と ゆれの 演出が あります。", "暗い 部屋や、追いかけられる こわい 場面が 出てきます。つらく なったら、途中で おりても 大丈夫です。"]},
    shoku: {img: "guest2", name: "お仕事の 案内人", about: ["ゆれる シートに 座って、仕事に なやむ 若者の 一年を たいけんします。長めの アトラクションです。", "このアトラクションには 急降下・急停止、風と ゆれの 演出が あります。", "仕事の なやみや、体を こわす 場面が 出てきます。つらく なったら、途中で おりても 大丈夫です。"]},
    kiki: {img: "guest1", name: "駅前の 案内人", about: ["ゆれる シートに 座って、楽しい デートが 大事件に なる 一日を たいけんします。長めの アトラクションです。", "このアトラクションには 急降下・急停止、風と 雨と ゆれの 演出が あります。", "高い ところの 場面が あります。こわく なったら、途中で おりても 大丈夫です。"]},
    meiji: {img: "guest3", name: "占いの館の 案内人", about: ["ゆれる シートに 座って、三人の 大学生の ふしぎな 物語を たいけんします。長めの アトラクションです。", "このアトラクションには 急降下・急停止、風と ゆれの 演出が あります。", "笑いや いじめ、こわさを 考える 物語です。つらく なったら、途中で おりても 大丈夫です。"]},
    ship: {img: "staff_jet", name: "ふねの 案内人", at: [-3.7, 1.2], about: ["桟橋から 空を とぶ ふねに 乗って、パークを ぐるりと 一周します。", "ゆったりした 空の たびです。急降下は ありません。"]},
    cosmo: {img: "staff_aurora", at: [-3.2, -.8], name: "基地の 案内人", about: ["のりこむ シートが 動いて、宇宙の ミッションに 出かけます。ミッションは 毎回 かわります。", "このアトラクションには 急な ゆれ・急加速・急停止が あります。"]},
    sweets: {img: "staff_sweets", at: [-3, 0], name: "お菓子の 案内人", about: ["レールの ない 車で お菓子の 世界を はしり、光の ブラスターで まとを ねらいます。", "くるっと まわる 動きや、急な 停止が あります。"]},
    cheese: {img: "guest1", at: [.7, 2.9], name: "いせきの 案内人", about: ["ジープに のって、チーズの いせきを たんけんします。", "このアトラクションには 急降下・急停止が あります。にもつは しっかり もって ください。"]}
};
