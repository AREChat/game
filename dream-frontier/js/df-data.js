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
    sweets: {fog: [1, .8, .92], near: 70, far: 300, amb: [.8, .68, .76], light: [.3, .9, .5]},
    aurora: {fog: [.2, .26, .5], near: 80, far: 380, amb: [.55, .6, .78], light: [.3, .8, .4]},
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
    if(x > 98 && z < 34) return "yarisugi";   // ひがしは やりすぎタウン
    if(!_za) _za = ATTRACTIONS.filter((a) => a.board && a.area && a.kind !== "show").map((a) => [a.board.x, a.board.z, a.area]);
    let best = "center", bd = 1e9; for(const q of _za){ const d = Math.hypot(x - q[0], z - q[1]); if(d < bd){ bd = d; best = q[2]; } }
    return best;
};
// 入園口の にぎわい通り（ショップ・荷物検査・ゲート）は、乗り物の いない きたの はし（z=-36〜-112）に ある。EZ は「むかし みなみがわ（z=30〜60）に つくった 入園口の ざひょう」を きたがわへ ひっくりかえす（2026-12-19）
export const EZ = (z) => -35 - z;
export const CO = [2, 100];   // コスモクルーズの たてもの（ドーム・きち・ほしのたまご）を ブルー・ラグーンへ うつした ぶん
export const GO = [-160, -74];   // ゴースト・ギャラリーを ファンタジー・グローブへ うつした ぶん（もとの やかたの ざひょう + GO）
// みち（x0,z0,x1,z1,はば）。ワールドの みちの えと、オートプレイの みちあんない（df-nav.js）の どちらも これを つかう
export const ROADS = [
    [0, -32, 0, -78, 15], [0, -78, 0, -104, 30],                    // きた：にぎわい通り（ショップ ならぶ 道）と 入園口の まえひろば（のりものは ない。2026-12-19）
    [-32, -32, -32, -66, 5], [-32, -64, -81, -64, 5], [-81, -64, -81, 15.4 + GO[1], 4],   // ループ／ゴースト・ギャラリー（いりぐちは きたがわ）
    [30, -32, 30, -48, 5], [30, -48, 48, -64, 5],                   // ジェット・ワールドツアー
    [32, 0, 56, 0, 7], [44, 0, 44, -13, 5],                         // ひがし：ムーンシップ
    [56, 0, 70, -18.2, 5], [70, -18.2, 86, -44.7, 5],               // ひがし：スターゲイザー・スカイフォール／スカイ・ライナー
    [56, 0, 82, 36, 6], [82, 36, 88, 39, 4],   // コスモクルーズ（たてものを よけて まっすぐ いりぐちへ。2026-12-09：まえの みちは たてものの なかを とおっていた）
    [-32, 0, -44, 0, 7], [-44, 0, -44, 20, 6], [-30, 20, -44, 20, 5], [-44, 0, -55, -2.4, 5],   // にし：マイン・おとぎ
    [0, 32, 0, 58, 7], [0, 58, 40, 58, 5],                         // みなみ：みずうみの ドック（バードスプラッシュ・サファリ）
    [56, 0, 112, 4, 6],   // ひがし：やりすぎタウン（やりすぎアドベンチャー）
    [112, 4, 113, -30, 6],   // やりすぎタウン：AI学園（2026-12-21）
    [0, 44, -30, 44, 5], [-30, 44, -48, 50, 5], [-48, 50, -48, 68, 5], [-48, 50, -72, 56, 5]   // みなみにし：スイーツ・チーズ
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

export const SHIP_PTS = [[44, -18, 2], [48, -26, 12], [56, -34, 22], [58, -14, 28], [62, 12, 30], [60, 40, 28], [40, 54, 26], [14, 52, 24], [0, 34, 24], [0, 4, 26], [-14, -10, 24], [-10, 6, 22], [14, 14, 20], [30, 14, 13], [40, 2, 7], [44, -10, 4], [44, -18, 2]];

// kind: track（レールの上を すすむ）／orbit（ぐるぐる）／wheel（かんらんしゃ）／drop（タワー）／shoot（ミニゲーム）／show（パレード）
export const ATTRACTIONS = [
    {id: "wheel", n: "ムーンホイール", area: "center", kind: "wheel", c: [21, -21], R: 11.5, cy: 13.5, dur: 50, board: {x: 16.6, z: -16.6, r: 3.6}, stand: {x: 14.7, z: -14.7}, coin: 10, desc: "ゆっくり まわる おおきな かんらんしゃ。パークが ぜんぶ みわたせる。", ref: "観覧車系"},
    {id: "sky", n: "スカイ・ライナー", area: "center", kind: "track", pts: SKY_PTS, closed: true, laps: 2, speed: {type: "energy", vmin: 7, g: 12, h0: 18.5, lift: 55}, eye: 1.1, style: "rails", color: "#ff6a4a", manual: true, board: {x: 86, z: -44.7, r: 5.5}, coin: 20, desc: "いちばん たかい ところから かけおりる ジェットコースター。↑かそく ↓ブレーキ。ランダム・ジェットコースターの なかまにも なる。", ref: "ジェットコースター系"},
    {id: "drop", n: "スターゲイザー・スカイフォール", area: "center", kind: "drop", c: [70, -24], H: 48, y0: 2, board: {x: 70, z: -18.2, r: 3.4}, stand: {x: 70, z: -15.5}, coin: 15, desc: "てんもんだいの かんそく エレベーターで 100かいの てっぺんへ。ほしぞらを ながめたら、ガクン… そして いっきに らっか！ きせつ・じかん・10パターンで えんしゅつが かわる 大にんきの タワー。ドロップの しゅんかんは しゃしんにも とれるよ。", ref: "フリーフォール系"},
    {id: "randcoaster", n: "ランダムコースター", area: "center", kind: "random", pool: ["mine", "loop", "aurora", "worldjet", "sky"], board: {x: -24, z: -24, r: 3.6}, coin: 20, desc: "どの コースターに のれるかは、のってからの おたのしみ！ クリスタル・マインコースター／ギャラクシー・ループ／オーロラ・スカイウィング／ジェット・ワールドツアー／スカイ・ライナーの どれかに ランダムで のれるよ。", ref: "ランダム乗りの コースター（4つの うち どれか）"},
    {id: "parade", n: "ドリーム・パレード", area: "center", kind: "show", dur: 180, times: [[10, 0], [12, 0], [19, 0]], coin: 0, desc: "あさ10じ・ひる12じ・よる19じに、ひろばを ぐるっと まわる 光の パレード（3ぷん）。ちかくで みよう。のっても スタンプは ないよ。", ref: "パレード"},
    {id: "mine", n: "クリスタル・マインコースター", area: "grove", kind: "track", pts: MINE_PTS, closed: true, laps: 3, speed: {type: "energy", vmin: 6, g: 10, h0: 13.5, lift: 30}, eye: 1.0, style: "rails", color: "#7a5a3a", board: {x: -38, z: 18.6, r: 3.4}, stand: {x: -35.6, z: 19.4}, coin: 10, desc: "ひかる水晶の ほら穴を ぬける トロッコ型 コースター。", ref: "鉱山トロッコ系"},
    {id: "ghost", n: "ゴースト・ギャラリー", area: "grove", kind: "track", pts: GHOST_PTS, closed: false, laps: 1, speed: {type: "const", v: 2.3}, eye: 1.35, style: "none", vehicle: "cart", env: "ghost", board: {x: 79 + GO[0], z: 15.4 + GO[1], r: 3.2}, stand: {x: 79 + GO[0], z: 18.0 + GO[1]}, coin: 15, desc: "くらい おやしきの 10の おへやを 5ふんかけて めぐる おばけ屋敷。おばけガイド モコの かいせつつき。ハロウィン・クリスマスは とくべつ バージョン。", ref: "ホーンテッド・ハウス系",
        scares: [{s: .16, ghost: [72 + GO[0], 27 + GO[1]], text: "…ヒュウウ…"}, {s: .32, ghost: [70 + GO[0], 31 + GO[1]], text: "後ろに だれか いる…？"}, {s: .5, ghost: [80 + GO[0], 33 + GO[1]], text: "ガタガタ！"}, {s: .68, ghost: [88 + GO[0], 30 + GO[1]], text: "ようこそ… 私の お屋敷へ…"}, {s: .86, ghost: [85 + GO[0], 23 + GO[1]], text: "また おいで… ヒヒヒ"}]},
    {id: "splash", n: "バードスプラッシュ", area: "lagoon", kind: "splash", pts: SPLASH_PTS, closed: true, style: "trough", vehicle: "log", dur: 464, board: {x: 12, z: 57.6, r: 3.4}, coin: 15, desc: "ことりの ボートで エスエヌエスの せかいを めぐる 7ふん45びょうの ものがたり。ヒロと ユウが、チャットで にんきの フォロワーに なる ほうほうを アカリに おしえる おはなし。3かいの ざっぱーん！（50・50・75キロ）、「いいね」で ハートを おくれて、さいごは きねん しゃしん。とても にんきの アトラクション。", ref: "ログフルーム系 × ものがたり ダークライド系",},
    {id: "safari", n: "ふしぎサファリ", area: "lagoon", kind: "safari", dur: 330, vehicle: "train", board: {x: 40, z: 57.4, r: 3.4}, coin: 20, desc: "かわと ジャングルを ぬける どうぶつ列車の たび（約5ふん）。みずの うえの せんろ、たきの うらの どうくつ、ひろい サバンナ、つりばしから たにへ ダイブ、ジャンプして みずうみに ざっぱーん！ ふんすいの たに、ほしぞらの ふしぎの もり、おまつりの ひろばへ。📷で ふしぎな どうぶつを 16しゅるい さがそう。", ref: "ジャングル・サファリ系", events: []},
    {id: "yarisugi", n: "やりすぎアドベンチャー", area: "yarisugi", kind: "yarisugi", dur: 320, vehicle: "pod", board: {x: 118, z: 4, r: 3.6}, coin: 25, desc: "ぼくの いちばん ながい たんじょうびを まるごと たいけん！ あさ 40ど の ねつの へや、つよい かぜの そと、ぐるぐる おなかトンネル、ざわざわ オフィス、なぞなぞ 10もん、チーズケーキの やま、トイレへ ダッシュ、おふろ、ふゆの かみなり、さいこうの たんじょうび（約5ふん・会話つきの ダーク・ライド）。のりばの みどりの きり → いしの ろうか → ひの どうくつ → おおきな スクリーン → こおりの どうくつ → わっかの きょうぎじょう → ろうそくの おしろ、と くらい たてものを ぬけて また のりばへ もどるよ。", ref: "ダーク・ライド系", events: []},
    {id: "aigaku", n: "AI学園", area: "yarisugi", kind: "aigaku", dur: 1190, vehicle: "pod", board: {x: 113, z: -30, r: 3.6}, coin: 30, desc: "2036年、がくえんに ロボットが やってきた！ 4Dシートに のって、そうさ ルーム・さくせん かいぎ・2026年の まち・がけの うえ・ジェニアスの ほんきょちへ。かぜと ゆれと ダイブで ぐいぐい すすむ、スリルまんてんの 4Dシアター・ライド（約16ふん・ぜんぶ ボイスつき）。さいごの 「さいしゅう にんしょう」で、きみの ボタンが みらいを きめる！ おまけの はなしも おたのしみに。", ref: "4Dシアター系", events: []},
    {id: "ship", n: "ムーンシップ・フライト", area: "center", kind: "track", pts: SHIP_PTS, closed: false, laps: 1, speed: {type: "const", v: 7.2}, eye: 1.2, style: "none", vehicle: "ship", env: "night", board: {x: 44, z: -14, r: 3.4}, coin: 15, desc: "ゆめの 空とぶ ふねで、ほしぞらの パークを 一周。（よるの そらの たび）", ref: "空飛ぶ海賊船系",
        events: [{s: .08, text: "船が ふわり…  パークが どんどん ちいさくなる！"}, {s: .28, text: "あれは ムーンホイール！ あかりが きれいだよ。"}, {s: .5, text: "真ん中の噴水が ほしみたいに ひかっている。"}, {s: .7, text: "湖の ランタンが ゆらゆら ゆれているね。"}, {s: .9, text: "そろそろ着陸の じかんだよ。"}]},
    {id: "cosmo", n: "コスモクルーズ", area: "lagoon", kind: "cosmo", vehicle: "sim", env: "cosbay", dur: 240, board: {x: 86 + CO[0], z: -61 + CO[1], r: 3.6}, stand: {x: 83.6 + CO[0], z: -61.6 + CO[1]}, coin: 30, desc: "あんない ロボの ポンコ（きんいろ・しんぱいしょう）と にもつ ロボの ドスコ（ハリセンで ツッコミ）と いっしょに、うちゅうを めぐる たび。のるたびに ミッションが ランダム：「かけらあつめ」（ほしの かけらを あつめる）か「たまごとどけ」（キャプテンの たまごを とどけて、さいごに ぱかーん！）を、3ぷん（3シーン）か 5ふん（5シーン）で。1ぷんごとに 100シーンの なかから えらぶよ。ふねを うごかして たのしもう！", ref: "スターツアーズ系（3D アクション ライド）",
        events: []},
];

// ============ 新アトラクション3つ（すべて オリジナル）============
// ステージ（とおくの ばしょに つくった 専用の せかい）。のっている あいだだけ 見える
export const STAGES = {
    mars: {at: [1200, 0]}, jupiter: {at: [-1200, 0]}, sweets: {at: [0, 1300]}, aurora: {at: [0, -1300]},
    loop: {at: [1300, -1300]}, cheese: {at: [-2600, 0]}, qline: {at: [2600, 0]}, splash: {at: [0, -2600]}, safari: {at: [2600, 2600]}, yarisugi: {at: [-2600, 2600]}, aigaku: {at: [-2600, -2600]}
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

export const NEW_ATTRACTIONS = [
    {id: "worldjet", n: "ジェット・ワールドツアー", area: "center", kind: "coaster", env: "mars", eye: 1.1, coin: 25,
        board: {x: 48, z: -64, r: 3.8}, vehicle: "jet", desc: "ジェットきに乗って火星から木星まで ぐるっと世界を たび。全部で 4分。途中で 「ぎゃくそう」も！（音は クラシック風）",
        ref: "宇宙もの屋内コースター＋世界めぐりライド（合体）",
        acts: [
            {id: "mars", stage: "mars", env: "mars", music: "mars", track: MARS_TR, sim: MARS_SIM, label: "第1幕：火星", turntable: false,
                events: [{m: "dispatch", dt: -3.5, text: "ジェットき「ワールド1ごう」、発進準備。ベルトを ぎゅっと しめてね。"}, {m: "launch", dt: 0.5, text: "リニア・ローンチ！ いっきに 120キロまで かそく！"}, {m: "launch", dt: 14, text: "東の壁を こえて… ここは赤い だいちの火星！"}, {m: "launch", dt: 30, text: "ぐるぐる らせん！ 目が まわるぞ！"}, {m: "launch", dt: 44, text: "ふわっ…！ むじゅうりょく ロール！"}, {m: "top", dt: -2, text: "てっぺん まで あと少し…！"}, {m: "top", dt: 0.4, text: "ストップ…。 ここから 「ぎゃくそう」だ！ うしろむきに おちるよ！"}, {m: "rev", dt: 10, text: "せなかから ぐんぐん かそく！ ゆうだいな 谷を ぎゃくに かけぬける！"}, {m: "rev", dt: 34, text: "ステーション・はいりこみ…。 次は木星の雲の海へ！"}]},
            {id: "jupiter", stage: "jupiter", env: "jupiter", music: "jupiter", track: JUP_TR, sim: JUP_SIM, label: "第2幕：木星", turntable: true,
                events: [{m: "dispatch", dt: -3.5, text: "第2幕！ ここは木星の雲の海。 おまつりの世界へ ようこそ！"}, {m: "launch", dt: 3, text: "チェーンで ゆっくり のぼるよ… ガタン ガタン…"}, {m: "launch", dt: 17, text: "いただき！ 55メートルの大ダイブ行くよ…！"}, {m: "launch", dt: 24, text: "ひゅーーっ！ 雲の はしを とびこえろ！"}, {m: "launch", dt: 46, text: "いろんな国の おどりの しま が ならんでる！ 手を ふってるよ。"}, {m: "top", dt: -2, text: "もういちど てっぺんへ…！"}, {m: "top", dt: 0.6, text: "ターンテーブルで ぐるっと 回って… ぎゃくそう スタート！"}, {m: "rev", dt: 12, text: "すごい スピード！ さっきの 山を さかさまに かけおりる！"}, {m: "rev", dt: 38, text: "到着。 4ふんかん、ありがとう！"}]}
        ]},
    {id: "sweets", n: "キラキラ・スイーツ・ブラスター", area: "lagoon", kind: "coaster", shoot: true, env: "sweets", eye: 1.25, coin: 15, pass: 1500, rank: [1500, 4500, 9000],
        board: {x: -48, z: 68, r: 3.6}, vehicle: "blaster", desc: "レールの ない ブラスター・カーで お菓子の世界を ドライブ！ 光の ブラスターで ゼリーや ケーキを ねらって ハイスコア！（1500てんで スタンプ）",
        ref: "最新型の トラックレス（レールなし）・シューティング・ライド（種類の説明のみ。名前・絵・音は全部オリジナル）",
        acts: [{id: "sweets", stage: "sweets", env: "sweets", music: "sweets", track: SW_TR, simType: "scripted", sim: SW_SIM, label: "スイーツ・ランド", turntable: false, shoot: true,
            spins: [{at: "donut", len: 50, turns: 1}, {at: "river", len: 36, turns: -1}, {at: "tower", len: 44, turns: 1}, {at: "finale", len: 26, turns: -2}],
            events: [{m: "dispatch", dt: -3.5, text: "ブラスター・カー、 発進準備！ 光の ブラスターで お菓子を ねらえ！（クリック・タップで はっしゃ）"}, {at: "gate", dt: 0, text: "ゲートを くぐると… お菓子の世界！ まわりを見わたして ねらおう！"}, {at: "cream", dt: -6, text: "ふわふわ クリームの森。 ゼリーの お化けが とびだすぞ！"},
                {at: "donut", dt: 0, text: "ドーナツの広場！ 車が くるくる まわるよ。 ねらいを うしなわないで！"}, {at: "river", dt: 0, text: "チョコの川を わたるよ。 川の上の まとも ねらえ！"}, {at: "tower", dt: 0, text: "ケーキの とうが そびえてる！ 高い ところの まとも わすれずに。"}, {at: "finale", dt: -4, text: "ラスト！ 金色の ケーキは 300てん！ いっきに ねらえ！"}, {m: "stop", dt: 0, text: "おつかれさま！ スコアを みてみよう。"}]}]},
    {id: "aurora", n: "オーロラ・スカイウィング", area: "center", kind: "coaster", env: "aurora", eye: 1.15, coin: 20,
        board: {x: 8, z: -72, r: 3.8}, vehicle: "wing", desc: "光の つばさで夜空へ！ ランタンの海、 氷の お城、 まほうの森、 空とぶ船…。 ロールも ダイブも ある大ぼうけん！（絶叫ちゅうい）",
        ref: "空とぶ絶叫系アドベンチャー・コースター（種類の説明のみ。名前・絵・音は全部オリジナル）",
        acts: [{id: "aurora", stage: "aurora", env: "aurora", music: "aurora", track: AU_TR, simType: "scripted", sim: AU_SIM, label: "ひかりの つばさ", turntable: false,
            events: [{m: "dispatch", dt: -3.5, text: "光の つばさに乗って夜空へ… ベルトを しっかり しめてね。"}, {at: "liftoff", dt: 6, text: "ふわっと ふわり！ ランタンの海へ とびたつよ。"}, {at: "lanterns", dt: 0, text: "なん千もの ランタンが ゆらゆら。 そらも海も きらきら！"}, {at: "castle", dt: -8, text: "氷の お城が見えてきた。 とんがり やねの間を すりぬけろ！"},
                {at: "roll1", dt: 0, text: "ぐるっと たるまわし！ 世界が さかさま！"}, {at: "forest", dt: 0, text: "まほうの 森。 光の きのこが ぴかぴか！ …ひゃっ、 ふくろうの かげ！"}, {at: "helix", dt: 0, text: "ぐるぐる らせん下り！ 風が ごうごう！"}, {at: "ship", dt: 0, text: "雲の上に空とぶ船！ 星の風が ふいてくる。"},
                {at: "roll2", dt: 0, text: "もう一回ロール！ こんどは ぎゃくまわり！"}, {at: "moon", dt: -12, text: "大きな月が みえた。 いっきに登って… 最後の ダイブ、 行くよ！"}, {at: "finale", dt: 10, text: "ひゅーーーーん！ 星空に光の おびを のこして！"}, {m: "stop", dt: 0, text: "到着！ 夜空の たびは どうだった？"}]}]}
];

// ============ さらに 新アトラクション5つ（ぜんぶ オリジナル。虫は ぜったい 出ない）============
//  リズムゲーム／鏡の3D迷路／360度ループの コースター／空中ジャンプ（3Dアクション）／ランナー・レース
export const NEW5_ATTRACTIONS = [
    {id: "loop", n: "ギャラクシー・ループ", area: "center", kind: "loop", board: {x: -32, z: -66, r: 3.6}, coin: 25, dur: 100,
        desc: "ぐるーん！と 360度回る ループが ある絶叫コースター。ヘアピン、コークスクリュー、ダブルループ…。ネオンの リングを ぬけて星の かなたへ！（絶叫ちゅうい）",
        ref: "ループ・コースター系（種類の説明のみ。名前・絵・音は全部オリジナル）"},
    {id: "cheese", n: "チーズいせきの ドタバタ大ぼうけん", area: "grove", kind: "cheese", vehicle: "cheese", board: {x: -72, z: 56, r: 3.6}, coin: 20, dur: 722,
        desc: "ライバルだけど なかよしの ガクと ミミの ジープで、いたずらねこ モフゾーと ちゃっかりねずみ チュッピの ドタバタ おいかけっこへ！ まずは キューライン（まち時間は 5〜20分。ひょうじと同じ時間ならぶよ）、そのあと 5ふんの ぐるぐる ライド。E で チーズを なげて仕掛けを ねらえ！",
        ref: "ドタバタ ダークライド系（種類の説明のみ。名前・キャラ・絵・音は全部オリジナル。BGM は制作者が用意した曲）"}
];
ATTRACTIONS.push(...NEW_ATTRACTIONS, ...NEW5_ATTRACTIONS);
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
    // ---- 新しい 3つの アトラクションの 案内係（1枚絵は img/chara/staff_*_f|r|l|b.webp。のりばから すこし はなれた ところに たっている）----
    {id: "staff_jet", name: "空良（そら）", look: {shirt: "#1f3a8a", hair: "#9cb8e8", style: "short", accent: "#ff9a3a"}, at: [51.9, -61.8], yaw: -2.1,
        lines: ["ジェット・ワールドツアーへ ようこそ！ 火星から木星まで、全部で 4ふんの たびだよ。", "途中で ぎゃくそうも するから、しっかり つかまってね。 きょくも クラシックふうで もりあがるよ！"]},
    {id: "staff_sweets", name: "琥珀（こはく）", look: {shirt: "#9af0d0", hair: "#e8b84a", style: "spiky", accent: "#ff9ac4"}, at: [-44.8, 64.8], yaw: -0.8,
        lines: ["キラキラ・スイーツ・ブラスターは、光の ブラスターで お菓子を ねらう アトラクションだよ。 1500てんで スタンプが もらえるんだ！", "ねらいを続けて あてると コンボが のびて、てんすうが ぐんぐん ふえるよ。 おいしく ねらってね！"]},
    {id: "staff_aurora", name: "灯（あかり）", look: {shirt: "#2a2a6a", hair: "#cfd2e0", style: "long", accent: "#9be8ff"}, at: [11.9, -69.8], yaw: -2.1,
        lines: ["オーロラ・スカイウィングは、光の つばさで夜空を とぶ アトラクション。 ロールや ダイブも あるから、びっくりしないでね。", "この ランタンは、ゴールまで道を てらしてくれる おまもり。 いってらっしゃい！"]}
];
