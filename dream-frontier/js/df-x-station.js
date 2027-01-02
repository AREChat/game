// ===== のりば（ぜんアトラクション きょうつう）：あるいて のりこむ ／ おりたら 出口列を あるいて そとへ（2026-12-21）=====
//  待ち列（プレーショー）→ とびら → のりば → あるいて のりものに のる → しゅっぱつ … ライド … ゴール → のりばに とまる → おりる → 出口列 → そと。
//  ワープは しない。 ぜんぶ 1つの つながった 建物（ろうかと のりば）を、カメラが あしで あるく。
//  ざひょうは「のりばの ローカル」：lx＝ホームに そって すすむ むき（+x）、lz＝よこ（ホームが -z がわ、レールが +z がわ）。
//   ・西の かべ：とびら（lz=-1）と レールの いりぐち（lz=4）／ 東の かべ：出口の ろうか（lz=-3）と レールの トンネル（lz=4）
//  かたい ものは カメラの みちから はなして おく（すりぬけ ぜろ）。 みちの うえには 人も ロープも おかない。
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn, lookTip} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlashSoft} from "./df-voice.js";
import {THEMES} from "./df-qthemes.js";
import {ZONES} from "./df-data.js";
import {vestDyn, VEST} from "./df-x-vest.js";
import {cosmoCockpit} from "./df-x-cosmo.js";
import {carDyn} from "./df-x-tower.js";
import {stationSeason, stationYear, seasonModels, seasonStatic, seasonDyn} from "./df-x-station-season.js";
import {sample} from "./df-coaster.js";
import {course as safCourse} from "./df-x-safari-art.js";
import {course as yarCourse} from "./df-x-yarisugi-art.js";
import {P as mjPlan} from "./df-x-meiji-plan.js";
import {P as kkPlan} from "./df-x-kiki-plan.js";
import {P as skPlan} from "./df-x-shoku-plan.js";
import {P as dbPlan} from "./df-x-devil-plan.js";
import {plan as agPlan} from "./df-x-aigaku-plan.js";

const sn = Math.sin, cs = Math.cos, PI = Math.PI;
export const STN_IDS = ["wheel", "sky", "mine", "ship", "worldjet", "sweets", "aurora", "loop", "safari", "splash", "cosmo", "yarisugi", "drop", "ghost", "aigaku", "meiji", "kiki", "shoku", "devil"];
// 乗る・おりる どちらを この のりばで する？（チーズ・ゴーストの 乗るところ／チーズの 出口は それぞれ じぶんの ものが あるので ここでは しない）
// ムーンシップ・観覧車は 公園で そのまま 乗りおり する（df-x-dock.js：2026-12-24）
const BOARD_ON = new Set(["sky", "mine", "worldjet", "sweets", "aurora", "loop", "safari", "splash", "cosmo", "yarisugi", "aigaku", "meiji", "kiki", "shoku", "devil"]);
const EXIT_ON = new Set(["sky", "mine", "worldjet", "sweets", "aurora", "loop", "safari", "splash", "cosmo", "yarisugi", "drop", "ghost", "aigaku", "meiji", "kiki", "shoku", "devil"]);
export const stnOn = (id, mode) => (mode === "exit" ? EXIT_ON : BOARD_ON).has(id);
const STX = 12000, STD = 100, STZ = 0;
const stnX = (id) => STX + Math.max(0, STN_IDS.indexOf(id)) * STD;
// のりものの かたち／しゅるい
const STY = {wheel: "gond", sky: "gond", mine: "cart", ship: "ship", worldjet: "jet", sweets: "candy", aurora: "wing", loop: "seat", safari: "train", splash: "boat", cosmo: "shuttle", yarisugi: "bench", drop: "lift", ghost: "sofa", aigaku: "d4", meiji: "d4", kiki: "d4", shoku: "d4", devil: "d4"};
// ざひょう
const L0 = -6, L1 = 34, ZN = -9, ZS = 9, HH = 7;             // ホーム：lx -6〜34、lz -9〜9、たかさ 7
const TZ = 4.0, EDGE = 1.6, CX = 18;          // レールの lz／ホームの ふち／のりものの ちゅうしん lx／カメラの すわる ところ（ちゅうしんから）
const LANE = -0.8, XLANE = -2.6, CORR_END = 70;               // ホームを あるく lz／出口の ろうかを あるく lz／出口の とびらの lx
const EYE = 1.6, STEP_UP = .45;
// 2026-12-22：出口列の さいごは ほそい つうろ（のりば がわと おなじ もの）。 つうろの 5m 目で 公園と きりかえる。 公園がわにも おなじ つうろ（出口小屋）を 立てる ので 画面は かわらない
const EV0 = CORR_END - VEST.len, ZEX = -4.2, XSW = EV0 + VEST.dH, PARK_EYE = 1.65;
// 公園がわの 出口小屋：とびらの いち x, z（そとへ 出る むき yaw）。 まわりに たてもの・木・ゲストが ない ばしょ（検査ずみ）
export const XB = {wheel: [10.3, -15.8, 0], sky: [86, -40.7, 1.571], mine: [-34.4, 16.5, 2.749], ship: [44.8, -10.1, 1.963], worldjet: [48, -64, 0], sweets: [-29.1, 65.5, 3.142], aurora: [3.3, -70.3, 1.571], loop: [-32, -66, 0], safari: [46.3, 59.6, 3.142], splash: [12.9, 53.4, 1.178], cosmo: [67.4, 37.1, .393], yarisugi: [83, 4, 1.571], drop: [70.8, -14.3, 2.356], ghost: [-67.5, -51.1, 4.712], aigaku: [82.8, -33.3, 1.571], meiji: [86.5, 31, 1.571], kiki: [89, 49, 1.571], shoku: [89, 66, 1.571], devil: [89, 83, 1.571], cheese: [-62, 46, 1.571]};   // cheese は 2026-12-26 に ついか（チーズいせきの 出口列の さき）
export const XFY = .1; const XB_FROM = VEST.len - 5.5;   // 公園がわは とびらの てまえ 5.5m ぶんだけ（うしろは かべ）
const W0 = L0 - .3 - VEST.len + VEST.dH, WALK_V = 2.7, XWALK_V = 2.8;   // 2026-12-21：ホールの とびらを でた つうろ（dH の ところ）から あるきはじめる
const VOPEN = (lx) => clamp((lx - (W0 + .6)) / 2.4, 0, 1);   // つうろの おくの とびらが ひらく ぐあい

// きせつの ひとこと（のりば／出口）：[ファイル, はなす ひと, 字幕, 秒]
const SEAV = {
    christmas: {b: ["stn_sb_christmas", "gf", "メリークリスマス！ 飾りつけを 楽しんでね！", 3.4], x: ["stn_sx_christmas", "gm", "メリークリスマス！ すてきな一日を すごしてね。", 3.1]},
    newyear: {b: ["stn_sb_newyear", "gf", "あけまして おめでとうございます！ 今年も よろしくね。", 4.2], x: ["stn_sx_newyear", "gm", "いい一年に なりますように！ また あそびに きてね。", 3.4]},
    yearend: {b: ["stn_sb_newyear_eve", "gf", "もうすぐ お正月！ お正月の 飾りを 楽しんでね。", 4.2], x: ["stn_sx_newyear_eve", "gm", "よいお年を！ 来年も あそびに きてね。", 2.6]},
    winter: {b: ["stn_sb_winter", "gf", "雪の のりばへ ようこそ！ あたたかくしてね。", 3.1], x: ["stn_sx_winter", "gm", "寒いので、あたたかくして 帰ってね。", 2.5]},
    spring: {b: ["stn_sb_spring", "gf", "春の さくらの のりばへ ようこそ！ 花びらが まっているよ。", 4.1], x: ["stn_sx_spring", "gm", "春の風が 気持ちいいね。 また きてね！", 2.6]},
    summer: {b: ["stn_sb_summer", "gf", "夏まつりの のりばへ ようこそ！ 風鈴の音を 楽しんでね。", 4.3], x: ["stn_sx_summer", "gm", "暑いから、お水を 飲んでね。 また きてね！", 2.6]},
    autumn: {b: ["stn_sb_autumn", "gf", "秋の もみじの のりばへ ようこそ！ 落ち葉がきれいだよ。", 3.8], x: ["stn_sx_autumn", "gm", "秋の風が すずしいね。 また きてね！", 2.5]}
};
const seav = (R, k) => SEAV[R.sea][k];
const SEATZ = {mine: 2.0, wheel: 1.1, sky: 1.1, ghost: 1.1, ship: .4, worldjet: .6, sweets: -.2, aurora: .5, loop: 1.7, safari: 3.0, splash: 2.0, cosmo: .8, yarisugi: 0, drop: 0, aigaku: .95, meiji: .95, kiki: .95, shoku: .95, devil: .95};   // 4Dシートは 前の せきの 背もたれ（.53〜.71）より 前に すわる（背もたれを とおりぬけない）
const seatZ = (id) => SEATZ[id] == null ? 2.0 : SEATZ[id];
const th0 = (id) => THEMES[id] || THEMES.wheel;
const CARCOL = {mine: ["#8a5a30", "#46e6ff"], worldjet: ["#d8e8ff", "#ff6a4a"], sweets: ["#ff9ac4", "#fff27a"], aurora: ["#3a3a8a", "#7affd8"], loop: ["#5a4aa0", "#ff6ad8"], sky: ["#cfe8ff", "#ffd24a"], wheel: ["#ffe27a", "#9ad8ff"], ship: ["#e8ecf8", "#ff6a8a"], safari: ["#6aa84a", "#ffd24a"], splash: ["#a8742a", "#5ac8ff"], cosmo: ["#46d8ff", "#ffb04a"], yarisugi: ["#e8a030", "#ff6a8a"], aigaku: ["#2a5ac8", "#6ae0ff"], meiji: ["#5a3a9a", "#ffd27a"], kiki: ["#2a6ab8", "#ffd24a"], shoku: ["#1a6a6a", "#8ae0c8"], devil: ["#3a3080", "#8ab0ff"], drop: ["#c8d0f0", "#ffd24a"], ghost: ["#5a3a7a", "#9affc0"]};

// ---- のりものの モデル（まえが +z）。ゆかの たかさが y=0 ----
const cyr = (P, x, y, z, rt, rb, h, c, seg, rx, ry, rz) => P.push({t: "c", x, y, z, rt, rb, h, c, seg: seg || 10, rx: rx || 0, ry: ry || 0, rz: rz || 0});
// ドラマ型の 乗りもの（まえが +z・ゆかが y=0・乗る人の 目は z=.95、高さ 約1.15〜1.95）。
//  まえと 横は 低く（目の前を ふさがない）、背の高い かざりは うしろ（z が -2 より 小さい所）にだけ 置く。
const D4_SHAPE = {
    meiji: (P, box, sph, cyl, c, d) => {   // 月の舟：まるい へさきと とも、うしろに 大きな 月の 円ばん、まえに 水晶玉
        box(P, 0, -.1, 0, 2.2, .34, 3.4, c); for(const z of [-1.7, 1.7]) cyl(P, 0, -.1, z, 1.1, 1.1, .34, c, 20);
        for(const s of [-1, 1]){ for(let k = 0; k < 6; k++){ const z = -1.6 + k * .64; cyl(P, s * 1.02, .24, z, .06, .06, .6, d, 8); sph(P, s * 1.02, .9, z, .09, d, 1, 8); } box(P, s * 1.02, .8, 0, .06, .05, 3.3, "#ffffff"); }
        cyl(P, 0, 1.35, -2.72, 1.1, 1.1, .16, d, 24, PI / 2); cyl(P, 0, 1.35, -2.56, .76, .76, .05, c, 24, PI / 2); cyl(P, .34, 1.62, -2.5, .42, .42, .04, d, 18, PI / 2); for(const x of [-.6, .6]) box(P, x, .2, -2.65, .14, .5, .14, d);
        for(const z of [-1.2, 1.0]) for(const x of [-.48, .48]){ cyl(P, x, .24, z, .4, .44, .2, "#2a1a4a", 16); box(P, x, .44, z - .38, .68, .48, .14, "#4a2a7a"); cyl(P, x, .86, z - .45, .26, .26, .14, "#4a2a7a", 14, PI / 2); }
        cyl(P, 0, .24, 2.45, .12, .18, .22, d, 10); sph(P, 0, .66, 2.45, .2, "#bfe4ff", 1, 12);
    },
    kiki: (P, box, sph, cyl, c, d) => {    // 救助ボート：ふくらむ 丸い ふち、うしろに うきわ、まえに 小さな ライト
        box(P, 0, -.1, 0, 2.0, .3, 4.6, c);
        for(const s of [-1, 1]){ cyl(P, s * 1.02, .3, -2.3, .3, .3, 4.6, d, 14, PI / 2); box(P, s * 1.02, .58, 0, .07, .05, 4.4, "#ffffff"); for(const z of [-2.3, 2.3]) sph(P, s * 1.02, .3, z, .31, d, 1, 12); }
        for(const z of [-2.33, 2.33]) cyl(P, 1.02, .3, z, .3, .3, 2.04, d, 14, 0, 0, PI / 2);
        for(const z of [-1.3, .9]){ box(P, 0, .2, z, 1.6, .22, .6, "#c98a4a"); for(const x of [-.45, .45]){ cyl(P, x, .42, z - .34, .2, .23, .54, "#ff7a3a", 12); box(P, x, .62, z - .13, .32, .08, .03, "#ffffff"); } }
        cyl(P, 0, .2, -2.62, .06, .06, 1.1, "#c8c8d8", 8); for(let k = 0; k < 12; k++){ const a = k / 12 * TAU; sph(P, cs(a) * .46, 1.75 + sn(a) * .46, -2.62, .15, k % 4 < 2 ? "#ff5a3a" : "#ffffff", 1, 8); }
        cyl(P, 0, .5, 2.34, .1, .12, .14, "#2a2a34", 10); sph(P, 0, .72, 2.34, .14, "#fff2b0", 1, 8);
    },
    shoku: (P, box, sph, cyl, c, d) => {   // 5つの とびら（えらべる 5つの 仕事）と、事務の いす・机の カウンター
        box(P, 0, -.1, 0, 2.2, .34, 5.0, c); box(P, 0, .24, -2.02, 2.2, .22, .44, d); box(P, 0, .24, -2.45, 2.2, .46, .42, d);
        ["#ff8a5a", "#ffd24a", "#6ad89a", "#5ac8ff", "#c89aff"].forEach((col, i) => { const x = -.92 + i * .46; box(P, x, .7, -2.6, .38, 1.22, .1, col); box(P, x, 1.5, -2.54, .24, .28, .02, "#ffffff"); sph(P, x + .12, 1.18, -2.52, .045, "#fff27a", 1, 6); });
        box(P, 0, 1.92, -2.6, 2.34, .12, .16, "#ffffff"); for(const x of [-1.15, 1.15]) box(P, x, .7, -2.6, .08, 1.24, .14, "#ffffff");
        for(const s of [-1, 1]){ box(P, s * 1.0, .8, -.1, .34, .08, 3.5, "#d8b880"); for(const z of [-1.75, -.1, 1.55]) box(P, s * 1.0, .24, z, .08, .58, .08, "#c8c8d8"); box(P, s * 1.0, .88, -1.2, .22, .12, .3, "#ffffff"); box(P, s * 1.0, .88, .1, .18, .06, .26, "#26262e"); }
        for(const z of [-1.2, 1.0]) for(const x of [-.46, .46]){ cyl(P, x, .24, z, .07, .07, .22, "#c8c8d8", 8); box(P, x, .44, z, .68, .13, .6, "#2a2a3a"); box(P, x, .55, z - .34, .09, .3, .06, "#c8c8d8"); box(P, x, .82, z - .38, .6, .32, .1, d); }
        box(P, 0, .24, 2.45, 2.0, .34, .12, c); box(P, 0, .58, 2.45, 2.0, .06, .18, "#ffffff");
    },
    devil: (P, box, sph, cyl, c, d) => {   // 古い 荷馬車：板の かこい、大きな 4つの 車輪、うしろに ほろの わくと ランタン
        box(P, 0, -.1, 0, 2.0, .34, 5.0, "#5a3a20");
        for(const s of [-1, 1]){ for(let k = 0; k < 3; k++) box(P, s * 1.0, .24 + k * .22, 0, .1, .18, 4.8, k % 2 ? "#7a4a28" : "#6a4020"); for(const z of [-2.35, 0, 2.35]) box(P, s * 1.04, .24, z, .07, .68, .16, c);
            for(const z of [-1.55, 1.55]){ cyl(P, s > 0 ? 1.28 : -1.12, .12, z, .6, .6, .16, "#3a2414", 18, 0, 0, PI / 2); for(const a of [0, PI / 4, PI / 2, PI * .75]) box(P, s * 1.3, .12 - cs(a) * .52, z - sn(a) * .52, .035, 1.04, .07, "#c8a060", 0, a); sph(P, s * 1.32, .12, z, .13, d, 1, 8); } }
        for(const x of [-1, 1]) box(P, x * 1.0, .24, -2.55, .11, 1.62, .11, "#8a8aa0"); box(P, 0, 1.84, -2.55, 2.1, .1, .11, "#8a8aa0"); cyl(P, 1.0, 2.08, -2.55, .18, .18, 2.0, "#d8d0b8", 12, 0, 0, PI / 2);
        for(const x of [-.7, .7]){ box(P, x, 1.7, -2.55, .03, .14, .03, "#2a2a34"); sph(P, x, 1.55, -2.55, .15, "#ffd27a", 1.15, 8); }
        for(const z of [-1.2, 1.0]){ box(P, 0, .24, z, 1.8, .24, .7, "#4a2a18"); box(P, 0, .48, z - .38, 1.8, .58, .1, "#7a4a28"); box(P, 0, .55, z - .31, 1.6, .38, .05, c); }
        box(P, 0, .24, 2.48, 2.0, .38, .12, "#6a4020"); for(const x of [-.8, .8]) sph(P, x, .76, 2.48, .13, "#ffd27a", 1.1, 8);
    }
};
function vehicle(K, id){
    const {box, sph} = K.h, cyl = cyr, P = K.h.model("stn_v_" + id).prims, sty = STY[id] || "cart", [c, d] = CARCOL[id] || ["#cfd8ff", "#ffd24a"], W = 2.2;
    const seats = (n, z0, dz, col) => { for(let i = 0; i < n; i++){ const z = z0 + i * dz; box(P, 0, .0, z, 1.7, .5, .8, col); box(P, 0, .5, z - .3, 1.7, .75, .18, col); box(P, 0, .5, z, 1.5, .12, .7, "#ffffff"); } };
    const wheels = (zs) => { for(const z of zs) for(const s of [-1, 1]) cyl(P, s * (W / 2 - .05), -.38, z, .3, .3, .22, "#2a2a34", 10, 0, 0, PI / 2); };
    if(sty === "cart"){          // トロッコ（3りょう つなぐ）
        for(let k = 0; k < 3; k++){ const z0 = 1.3 - k * 4.4; box(P, 0, -.1, z0, W, .5, 3.7, c); for(const s of [-1, 1]) box(P, s * (W / 2 - .05), .35, z0, .12, .55, 3.7, d); box(P, 0, .35, z0 + 1.8, W, .55, .12, d); box(P, 0, .35, z0 - 1.8, W, .55, .12, d);
            for(const z of [-.7, .7]){ box(P, 0, .4, z0 + z, 1.7, .12, .7, "#ffffff"); box(P, 0, .5, z0 + z - .3, 1.7, .6, .14, "#6a3a1a"); } wheels([z0 - 1.2, z0 + 1.2]); if(k < 2) box(P, 0, -.05, z0 - 2.2, .2, .2, .7, "#2a2a34"); }
        for(let i = 0; i < 3; i++) box(P, (i - 1) * .55, .9, 3.9, .3, .8 + i % 2 * .35, .3, ["#9ad8ff", "#ff9ad8", "#c8a8ff"][i], 0, .2);
    }else if(sty === "gond"){    // ゴンドラ（まわりを まどわくで かこむ）
        box(P, 0, -.1, 0, W + .2, .22, 3.8, c); for(const x of [-1, 1]) for(const z of [-1.8, 1.8]) box(P, x * (W / 2 + .02), .1, z, .12, 4.1, .12, d); box(P, 0, 4.2, 0, W + .5, .16, 4.2, d); box(P, 0, 4.36, 0, W - .4, .14, 3.4, c);
        for(const s of [-1, 1]){ box(P, s * (W / 2 + .02), .1, -1.8, .08, .9, 3.6, c); box(P, s * (W / 2 + .02), 3.65, -1.8, .08, .55, 3.6, c); } box(P, 0, .1, -1.95, W, .9, .1, c);
        for(const z of [-1.1, 1.1]){ box(P, 0, .1, z, 1.7, .5, .8, "#ffffff"); box(P, 0, .5, z - .3, 1.7, .65, .15, d); } sph(P, 0, 4.65, 0, .22, d, 1, 8);
    }else if(sty === "ship"){    // ムーンシップ（ロケットの かたち）
        box(P, 0, -.1, 0, W, .3, 5.4, c); for(const s of [-1, 1]){ box(P, s * (W / 2), .2, -.2, .14, .9, 4.8, c); box(P, s * (W / 2 + .5), -.1, -2.4, .9, .15, 1.4, d, 0, 0, s * .35); } box(P, 0, .2, -2.65, W, .9, .12, c); cyl(P, 0, .2, 2.8, .0, .95, 1.8, d, 12, PI / 2); sph(P, 0, .2, 2.6, .5, "#7aa8ff", 1, 8); seats(2, -1.0, 1.4, "#ff9ab8"); cyl(P, 0, .2, -2.9, .55, .45, .3, "#ffb04a", 10, PI / 2);
    }else if(sty === "jet"){     // ジェット（つばさつき）
        box(P, 0, -.1, 0, W - .2, .3, 5.2, c); for(const s of [-1, 1]){ box(P, s * 1.35, -.05, .3, .7, .1, 1.6, c, 0, 0, s * .1); box(P, s * 1.7, .0, .4, .1, .5, .8, d); box(P, s * (W / 2 - .1), .2, 0, .14, .7, 4.8, c); } cyl(P, 0, .15, 2.9, .0, .9, 1.6, d, 12, PI / 2); box(P, 0, .3, -2.7, .12, 1.1, 1.0, d); seats(2, -.9, 1.5, "#ff9a7a");
    }else if(sty === "candy"){   // スイーツ・カー（まるい ケーキの かたち）
        cyl(P, 0, -.15, 0, 1.5, 1.6, .55, c, 14); cyl(P, 0, .4, 0, 1.4, 1.5, .25, "#ffffff", 14); sph(P, 0, .7, 1.0, .35, "#ff3a5a", 1, 8); sph(P, .8, .7, -.6, .3, "#7aff7a", 1, 8); sph(P, -.8, .7, -.6, .3, "#ffe27a", 1, 8); seats(1, -.2, 1.6, "#ff6a9a"); for(let k = 0; k < 6; k++){ const a = k / 6 * TAU; box(P, cs(a) * 1.6, .25, sn(a) * 1.6, .28, .7, .28, k % 2 ? "#ffffff" : "#ff5a7a"); }
    }else if(sty === "wing"){    // ウイング（オーロラの つばさ）
        box(P, 0, -.1, 0, W - .4, .26, 5.0, c); for(const s of [-1, 1]){ box(P, s * 1.3, .0, -.4, .8, .1, 2.2, d, 0, 0, s * .22); box(P, s * 1.72, .2, -.6, .08, .9, 1.4, "#ffffff"); } cyl(P, 0, .1, 2.7, .0, .8, 1.5, d, 10, PI / 2); seats(2, -1.0, 1.5, "#3a3a8a");
    }else if(sty === "seat"){    // ループの せき（レールに ぶらさがる スリムな せき）
        box(P, 0, -.1, 0, W - .5, .24, 5.4, c); for(let i = 0; i < 3; i++){ const z = -1.7 + i * 1.7; box(P, 0, .0, z, 1.5, .45, .8, d); box(P, 0, .45, z - .3, 1.5, .8, .18, d); box(P, 0, .55, z + .45, 1.2, .1, .1, "#ffffff"); } wheels([-2.2, 2.2]);
    }else if(sty === "train"){   // サファリ・トレイン（ひさしつき）
        for(let k = 0; k < 1; k++){ const z0 = -2.8 + k * 5.6; box(P, 0, -.1, z0, W + .2, .3, 5.0, c); box(P, 0, 2.2, z0, W + .5, .14, 5.2, d); for(const x of [-1, 1]) for(const z of [-2.3, 0, 2.3]) box(P, x * (W / 2 + .05), .1, z0 + z, .1, 2.1, .1, d);   /* うしろの 車りょう（前の すわる 車りょうは ライド中と 同じ ジープ） */
            for(const s of [-1, 1]) box(P, s * (W / 2 + .05), .1, z0, .08, .7, 5.0, c); for(const z of [-1.4, .2, 1.8]){ box(P, 0, .15, z0 + z, 1.8, .45, .8, "#ffe9b0"); box(P, 0, .55, z0 + z - .3, 1.8, .6, .14, "#8a5a2a"); } wheels([z0 - 1.6, z0 + 1.6]); }
        box(P, 0, 2.5, -2.8, 1.0, .5, 3, "#ff8a5a");
    }else if(sty === "boat"){    // ことりの ボート（まるたを くりぬいた かたち）
        box(P, 0, -.1, 0, 2.0, .3, 5.4, c); for(const s of [-1, 1]){ box(P, s * 1.0, .1, 0, .28, .9, 5.4, c); box(P, s * 1.04, .8, 0, .1, .1, 5.4, d); } box(P, 0, .1, 2.7, 2.0, .9, .28, c); box(P, 0, .1, -2.7, 2.0, .9, .28, c); box(P, 0, .8, 2.7, 2.0, .1, .3, d);
        for(const z of [-1.4, .4, 2.0]) box(P, 0, .2, z, 1.7, .14, .7, "#e8c070"); sph(P, 0, .5, 3.6, .34, "#ffd24a", 1, 8); box(P, 0, .4, 3.95, .3, .15, .5, "#ff8a3a");   // ことりの あたま：まえの レールが みえる よう とおく ひくく
    }else if(sty === "shuttle"){ // コスモ・シャトル（カプセル）
        cyl(P, 0, -.1, 0, 1.2, 1.2, 4.6, c, 14, PI / 2); cyl(P, 0, .55, 0, 1.0, 1.0, 4.0, "#101a40", 12, PI / 2); box(P, 0, 1.2, 0, 1.6, .08, 3.4, "#7ad8ff"); sph(P, 0, .2, 2.3, 1.1, c, .7, 10); for(const s of [-1, 1]) box(P, s * 1.4, -.1, -1.8, .5, .12, 1.4, d, 0, 0, s * .4); seats(2, -.8, 1.6, "#2a3a6a");
    }else if(sty === "d4" && D4_SHAPE[id]){   // 2027-01-02：ドラマ型の 乗りものは 1本ずつ ちがう 形（持ち主の指示：色ちがいだけの 同じ形は NG）
        D4_SHAPE[id](P, box, sph, cyl, c, d);
    }else if(sty === "d4"){      // 4Dシート（AI学園）：2れつの ゆれる せき。 まえに モニターの フレーム
        box(P, 0, -.1, 0, W + .2, .34, 5.2, c); for(const s of [-1, 1]){ box(P, s * (W / 2 + .05), .2, 0, .12, .8, 5.0, d); box(P, s * (W / 2 + .05), .95, -.2, .08, .1, 4.2, "#ffffff"); }
        for(let i = 0; i < 2; i++){ const z = -1.2 + i * 2.2; box(P, 0, .22, z, 1.8, .4, .9, "#10203a"); box(P, 0, .6, z - .38, 1.8, .55, .18, "#1c3a6a"); box(P, 0, .95, z - .46, 1.2, .12, .06, d); box(P, 0, .78, z + .5, 1.4, .1, .1, "#ffffff"); }
        box(P, 0, .3, 2.45, W, .42, .14, c); box(P, 0, .74, 2.5, W - .4, .08, .1, "#0a1830"); box(P, 0, .79, 2.56, W - .6, .05, .04, d);   /* まえの へりは ひくく（まえの レールが みえる） */ sph(P, -.7, .2, 2.6, .17, d, 1, 6); sph(P, .7, .2, 2.6, .17, d, 1, 6); wheels([-2.0, 2.0]);
    }else if(sty === "sofa"){    // ゴースト：古い 長いすの 乗りもの（2027-01-02。まえは スカイ・ライナーと 同じ ゴンドラの 色ちがいだった）
        box(P, 0, -.1, 0, W, .3, 4.4, "#2a1a3a"); for(const x of [-1, 1]) for(const z of [-2.1, 2.1]) sph(P, x * (W / 2), -.14, z, .15, "#d8b060", 1, 8);
        for(const z of [-1.25, 1.0]){ const back = z < 0 ? 1.3 : .26;   // うしろの いすは 背の高い せもたれ、前の いすは 低い せもたれ
            box(P, 0, .2, z, 1.72, .34, .8, c); box(P, 0, .54, z - .5, 1.72, back, .22, c); cyl(P, .86, .54 + back, z - .5, .19, .19, 1.72, c, 12, 0, 0, PI / 2);
            for(const x of [-1, 1]){ box(P, x * .98, .2, z - .05, .2, .5, 1.05, c); cyl(P, x * .98, .74, z - .57, .15, .15, 1.05, "#7a52a0", 10, PI / 2); sph(P, x * .98, .74, z + .5, .11, d, 1, 6); }
            for(const x of [-.5, 0, .5]) sph(P, x, .54 + back * .6, z - .38, .055, d, 1, 6); }
        box(P, 0, .2, 2.2, W - .2, .26, .12, c); for(const x of [-1, 1]){ cyl(P, x * .9, .2, 2.2, .045, .045, .5, "#d8b060", 8); sph(P, x * .9, .8, 2.2, .12, d, 1.3, 8); }
    }else if(sty === "bench"){   // やりすぎベンチ（うえの レールに ぶらさがる）
        box(P, 0, 4.4, 0, .3, .3, 3.0, "#2a2a34"); for(const x of [-.9, .9]) box(P, x, .3, 0, .08, 4.1, .08, "#8a8aa0"); box(P, 0, .0, 0, 2.2, .35, 1.1, c); box(P, 0, .35, -.5, 2.2, .9, .18, c); box(P, 0, .55, .45, 2.0, .1, .1, d); for(const x of [-.7, .7]) box(P, x, .35, 0, .3, .12, .9, "#ffffff"); sph(P, 0, 1.3, -.5, .3, d, 1, 8);
    }else{                       // lift など
        box(P, 0, -.1, 0, 2.6, .25, 2.6, c); for(const x of [-1, 1]) for(const z of [-1, 1]) box(P, x * 1.3, 0, z * 1.3, .12, 2.5, .12, d); box(P, 0, 2.5, 0, 2.8, .16, 2.8, d);
    }
}

// ---- ほんたい（かべ・ゆか・レール・出口）----
function build1(K, id){
    const {box, cyl, sph, pln} = K.h, th = th0(id), X0 = stnX(id), sty = STY[id];
    const L = K.mk("stn_" + id, {tex: "tile", cloudA: .8, glowTint: [.7, .7, .7, .7]}), S = L.solid, G = L.ground, GL = L.glow;
    const b = (Q, lx, y, lz, w, h, d, c, ry) => box(Q, X0 + lx, y, STZ + lz, w, h, d, c, ry || 0), y_ = (Q, lx, y, lz, rt, rb, h, c, sg) => cyl(Q, X0 + lx, y, STZ + lz, rt, rb, h, c, sg || 10), o_ = (Q, lx, y, lz, r, c, sy, sg) => sph(Q, X0 + lx, y, STZ + lz, r, c, sy || 1, sg || 7), fl = (lx, lz, w, d, c, y) => pln(G, X0 + lx, y, STZ + lz, w, d, c, 1, 1);
    const GOLD = "#ffd24a", DG = "#c98a1a", WALL = th.wall, CAR = th.carpet, STR = th.stripe, ACC = th.ban;
    const mx = (L0 + L1) / 2, len = L1 - L0;
    // ゆか：ホーム ＋ レールの みぞ ＋ 出口の ろうか
    fl(mx, 0, len + 80, 40, "#2e2e40", -.02);
    for(let i = 0; i < len / 4; i++) for(let j = 0; j < 4; j++) if((i + j) % 2) fl(L0 + 2 + i * 4, ZN + 2 + j * 4, 4, 4, "#e8e0d0", .015);
    fl(mx, (ZN + EDGE) / 2, len, EDGE - ZN, CAR, .03); fl(mx, -LANE - 1.6, len - 1, .9, STR, .04); fl(mx, EDGE - .45, len, .22, GOLD, .045);
    for(let i = 0; i < 9; i++) b(GL, L0 + 4 + i * 4, .05, LANE, 1.5, .03, .5, "#ffe9a0");            // あしもとの やじるし（ひかる）
    b(S, mx, -.02, TZ, len, .05, 3.0, "#3a3a4a");                                                     // レールの ゆか
    for(const zz of [TZ - .6, TZ + .6]) b(S, mx, .0, zz, len, .14, .14, "#c8c8d8");            // レール（ホームを とおって トンネルまで）
    for(let lx = L0 + .6; lx < L1 - .3; lx += 1.2) b(S, lx, -.05, TZ, .3, .08, 2.0, "#5a4a3a");     // まくらぎ
    b(S, mx, 0, EDGE + .05, len, .24, .1, "#ffd24a");                                                  // ホームの ふち（きいろ）
    b(S, mx, .24, EDGE + .02, len, .02, .02, "#2a2a30");
    // かべ・てんじょう（ホームの はこ）
    for(const [lz, sg] of [[ZN, 1], [ZS, -1]]){ b(S, mx, 0, lz + sg * .3, len, HH, .6, WALL); b(S, mx, 0, lz + sg * .62, len, .5, .1, DG); b(S, mx, 1.5, lz + sg * .62, len, .1, .1, GOLD); }   // かべの おびは 部屋がわ（かべの なかに うもれない）
    b(S, mx, HH - .2, 0, len + 1, .4, ZS - ZN + 1.2, "#4a3a2a"); b(S, mx, HH - .25, 0, len + 1.4, .08, ZS - ZN + 1.6, GOLD);
    for(let i = 0; i < 7; i++){ const x = L0 + 3 + i * 6; b(S, x, HH - .5, 0, .3, .4, ZS - ZN, DG); }
    // 西の かべ（とびらと レールの いりぐち）／東の かべ（出口の ろうかと トンネル）。 あけた ところは うえに まぐさだけ
    const wallW = (lz0, lz1, h, c) => b(S, L0, 0, (lz0 + lz1) / 2, .6, h, lz1 - lz0, c), wallE = (lz0, lz1, h, c) => b(S, L1, 0, (lz0 + lz1) / 2, .6, h, lz1 - lz0, c);
    wallW(ZN, -2.5, HH, WALL); wallW(.5, 2.4, HH, WALL); wallW(5.6, ZS, HH, WALL); b(S, L0, 3.4, -1, .6, HH - 3.4, 3.0, WALL); b(S, L0, 3.6, TZ, .6, HH - 3.6, 3.2, WALL);
    wallE(ZN, -6.2, HH, WALL); wallE(.4, 2.4, HH, WALL); wallE(5.6, ZS, HH, WALL); b(S, L1, 4.0, -2.9, .6, HH - 4.0, 6.6, WALL); b(S, L1, 3.6, TZ, .6, HH - 3.6, 3.2, WALL);
    // とびらの わく／ポータルの わく／出口の ゲート
    for(const [wx, lz0, lz1, hh, col] of [[L0, -2.5, .5, 3.4, GOLD], [L0, 2.4, 5.6, 3.6, "#c8c8d8"], [L1, -6.2, .4, 4.0, GOLD], [L1, 2.4, 5.6, 3.6, "#c8c8d8"]]){ b(S, wx, 0, lz0, .8, hh, .3, col); b(S, wx, 0, lz1, .8, hh, .3, col); b(S, wx, hh - .1, (lz0 + lz1) / 2, .8, .3, lz1 - lz0 + .3, col); }
    b(GL, L0 + .35, 3.3, -1, .06, .1, 2.8, "#ffe27a"); b(GL, L1 - .35, 3.9, -2.9, .06, .1, 6.2, "#ffe27a");
    // 柱（金の かざり）：ホームの よこの かべぎわだけ（カメラの みちと レールには おかない）
    for(const lz of [ZN + .8, ZS - .8]) for(let i = 0; i < 5; i++){ const x = L0 + 5 + i * 7; if(lz > 0 && Math.abs(x - CX) < 5) continue; b(S, x, 0, lz, 1.2, .5, 1.2, "#7a4a1a"); y_(S, x, .5, lz, .4, .45, HH - 1.4, "#f6e4b4", 12); b(S, x, HH - .9, lz, 1.1, .4, 1.1, GOLD); }
    // かんばん（のりばの めじるし）：きたの かべ に テーマの バナー
    for(let i = 0; i < 6; i++) b(S, L0 + 4.5 + i * 6.0, 2.2, ZN + .7, 4.4, 3.2, .1, ACC[i % ACC.length]);
    for(let i = 0; i < 6; i++) b(GL, L0 + 4.5 + i * 6.0, 5.5, ZN + .72, 4.2, .1, .1, STR);
    // ロープ：ならぶ ひとの くいき（きたがわ、カメラの みち から 3m はなす）
    for(let x = L0 + 4; x <= L1 - 4; x += 3){ y_(S, x, 0, -3.6, .06, .07, .95, "#d8d8e8", 6); o_(S, x, 1.0, -3.6, .1, GOLD, 1, 6); } b(S, (L0 + L1) / 2, .85, -3.6, L1 - L0 - 8, .05, .05, "#e83a4a");
    // ホームの のりもの：ちゅうし（トロッコ・ゴンドラ…は dyn で うごかす）。のりば の ひかり
    for(let i = 0; i < 6; i++){ const x = L0 + 4 + i * 6.4; for(const lz of [-5.8, 5.9]){ y_(S, x, HH - 1.4, lz, .05, .05, .9, "#3a2a1a", 4); y_(S, x, HH - 1.9, lz, .5, .4, .5, GOLD, 10); o_(GL, x, HH - 2.0, lz, .6, "#ffe27a", .9, 7); } }
    // 出口の ろうか（lx 34〜70、lz -9〜.6）
    { const e0 = L1, e1 = CORR_END, emx = (e0 + e1) / 2, elen = e1 - e0;
      const ec = e1 - VEST.len - .2, cmx = (e0 + ec) / 2, clen = ec - e0;   // じゅうたん・やじるしは ほそい つうろの てまえまで（つうろの ゆかと かさならない）
      fl(emx, -4.2, elen, 9.6, "#e8e0d0", .015); fl(cmx, XLANE, clen, 3.6, "#a82434", .03); fl(cmx, XLANE - 1.7, clen, .18, GOLD, .04); fl(cmx, XLANE + 1.7, clen, .18, GOLD, .04);
      for(let i = 0; i < 8; i++){ const ax = e0 + 4 + i * 4.2; if(ax < ec - 1.0) b(GL, ax, .06, XLANE, 1.5, .03, .5, "#ffe9a0"); }
      b(S, emx, 0, ZN + .3, elen, HH - 1.2, .6, WALL); b(S, emx, 0, .6, elen, HH - 1.2, .6, WALL); b(S, emx + .2, HH - 1.4, -4.2, elen + .2, .4, 10.0, "#4a3a2a"); b(S, emx, 1.4, ZN + .62, elen, .1, .1, GOLD); b(S, emx, 1.4, .25, elen, .1, .1, GOLD);
      // ロープ（カメラの みち の りょうがわ。 みち から 1.7m はなす）
      const xr = e0 + 3 + 3 * Math.floor((ec - 3 - e0 - 3) / 3);   // ロープは つうろの てまえで おわる（つうろへ すすむ みちを ふさがない）
      for(let x = e0 + 3; x <= xr; x += 3){ for(const lz of [-.9, -4.4]){ y_(S, x, 0, lz, .06, .07, .95, "#d8d8e8", 6); o_(S, x, 1.0, lz, .1, GOLD, 1, 6); } }
      for(const lz of [-.9, -4.4]) b(S, (e0 + 3 + xr) / 2, .85, lz, xr - e0 - 3, .05, .05, "#e83a4a");
      // ろうかの あかり・ガーランド
      for(let x = e0 + 3; x < e1 - 1; x += 6){ y_(S, x, HH - 1.4, -4.2, .05, .05, .9, "#3a2a1a", 4); y_(S, x, HH - 1.9, -4.2, .5, .4, .5, GOLD, 10); o_(GL, x, HH - 2.0, -4.2, .6, "#ffe27a", .9, 7); }
      for(let i = 0; i < 12; i++) b(S, e0 + 3 + i * 3, 3.9 + (i % 2) * .15, -.2, 1.5, .8, .05, ACC[i % ACC.length]);   // ならぶ ペナント（ろうか みなみがわ）
      // おみやげ だな（きたの かべぎわ）。 ひとの ながれる レーンの うしろ
      { const z0 = ZN + .9; b(S, 52, 0, z0, 14, .9, .9, "#a8742a"); b(S, 52, .9, z0, 14.2, .12, 1.1, GOLD);
        for(let i = 0; i < 9; i++){ const x = 46.2 + i * 1.5; if(i % 3 === 0) y_(S, x, 1.0, z0, .3, .3, .5, ACC[i % ACC.length], 10); else if(i % 3 === 1) o_(S, x, 1.35, z0, .26, ACC[(i + 2) % ACC.length], 1, 7); else b(S, x, 1.0, z0, .5, .5, .4, ACC[(i + 4) % ACC.length]); }
        b(S, 52, 2.7, z0 - .1, 6, 1.1, .2, "#26262e"); const FN = {E: ["111", "100", "111", "100", "111"], X: ["101", "101", "010", "101", "101"], I: ["111", "010", "010", "010", "111"], T: ["111", "010", "010", "010", "010"], S: ["111", "100", "111", "001", "111"], H: ["101", "101", "111", "101", "101"], O: ["111", "101", "101", "101", "111"], P: ["111", "101", "111", "100", "100"]};
        let xc = 49.9; for(const ch of "SHOP"){ const g = FN[ch]; for(let r = 0; r < 5; r++) for(let c = 0; c < 3; c++) if(g[r][c] === "1") b(GL, xc + c * .22, 2.28 + (4 - r) * .17, z0 - .22, .2, .15, .06, GOLD); xc += .95; } }
      // 出口の とびら（まっしろな ひかりへ）
      b(S, e1, 0, ZN + 1.0, .8, HH - 1.2, 2.4, WALL); b(S, e1, 0, .6 - .9, .8, HH - 1.2, 1.4, WALL); b(S, e1, 3.7, -4.2, .8, HH - 4.9, 7.6, WALL);
      b(S, e1, 0, -6.5, .8, HH - 1.2, .6, WALL); b(S, e1, 0, -1.6, .8, HH - 1.2, 1.2, WALL);   // 出口の あなは ほそい つうろの はばに（とびらの わくは つうろが もつ）
      { const FN = {E: ["111", "100", "111", "100", "111"], X: ["101", "101", "010", "101", "101"], I: ["111", "010", "010", "010", "111"], T: ["111", "010", "010", "010", "010"]}; let zc = -4.2 - 2.0; for(const ch of "EXIT"){ const g = FN[ch]; for(let r = 0; r < 5; r++) for(let c = 0; c < 3; c++) if(g[r][c] === "1") b(GL, e1 - .5, 4.3 + (4 - r) * .2, zc + c * .24, .08, .18, .2, "#7affb0"); zc += 1.1; } }
      for(let i = 0; i < 5; i++) b(GL, e1 - 3 - i * 4.4, .07, XLANE, 1.4, .03, .5, "#7affb0");
    }
    // レールの トンネルは station.dyn で かく（走行中の「つなぎトンネル」と 同じ 部品・同じ 位置に して、切りかえの つなぎ目を なくす）
    // ささえの はしら（レールの そと）
    return {X0, S, GL};
}

export function stationProps(has){
    const out = [];
    for(const id of STN_IDS){
        const th = th0(id), X0 = stnX(id);
        if(has("prop/sign_" + id)) out.push({img: "prop/sign_" + id, x: X0 + 10.5, y: 1.3, z: STZ + ZN + .85, h: 3.2, w: 3.2 * 1.5, yaw: 0, two: true});
        const names = (th.stand || []).concat(th.poster || []);
        names.slice(0, 5).forEach((nm, i) => { if(has(nm)) out.push({img: nm, x: X0 + L0 + 8 + i * 5.8, y: 0, z: STZ + ZN + 1.8, h: 2.2 + (i % 3) * .3, yaw: 0, two: true}); });
        names.slice(5, 10).forEach((nm, i) => { if(has(nm)) out.push({img: nm, x: X0 + 40 + i * 5.6, y: 0, z: STZ + ZN + 2.0, h: 2.2, yaw: 0, two: true}); });
    }
    return out;
}

// ---- ゲストの いち（かたい ものと みちに かさならないように きまった ところ）----
const GUEST_WAIT = [[4, -6.6], [6.4, -5.4], [9, -6.8], [12, -5.2], [15, -6.6], [18, -5.6], [21, -6.9], [24, -5.4], [27, -6.5], [30, -5.6], [2.6, -7.8], [14, -7.9], [26, -7.9]];
const STAFF = [[13.2, -4.0, 0], [-3.6, -5.6, 0], [30, -4.2, 0]];

// ---- のりば ⇔ のりもの の「つなぎトンネル」（2026-12-23）----
//  のりばは トンネルへ 走りこみ、のりものの 世界は その トンネルの 出口から はじまる。おわりは トンネルへ 走りこんで、のりばの トンネルから もどってくる。
//  （まえは 景色が いきなり かわって「瞬間移動」に 見えた）。形と 色は のりばの トンネルと 同じ。
const BR_SEG = 4, BR_N = 11, BR_DOOR = 16, BR_V = 10, BR_OUT = {d0: BR_DOOR, v: BR_V, end: -6}, BR_IN = {d0: 22, v: BR_V, end: -5};
export const BRIDGE_IN_SEC = (BR_IN.d0 - BR_IN.end) / BR_IN.v;
export const bridgeOn = (id) => stnOn(id, "exit") && id !== "drop";   // スターゲイザーは エレベーターなので トンネルは つかわない
function bridgeModel(K){
    const {box} = K.h, P = K.h.model("stn_bridge").prims;
    for(const s of [-1, 1]){ box(P, s * 2.0, 0, 0, .4, 3.8, BR_SEG, "#e2e0f6"); box(P, s * .6, 0, 0, .14, .14, BR_SEG, "#c8c8d8"); box(P, s * 1.75, 1.3, 0, .1, .5, .12, "#ffd24a"); }
    box(P, 0, 3.55, 0, 3.6, .3, BR_SEG, "#ffffff"); box(P, 0, -.05, 0, 3.6, .09, BR_SEG, "#b4b4cc");   /* ゆかは 地面レイヤー（.01）より 上 */ box(P, 0, 3.4, 0, .5, .1, .5, "#fff0c0");
    for(const z of [-1.4, 0, 1.4]) box(P, 0, .02, z, 2.0, .04, .3, "#5a4a3a");
    const F = K.h.model("stn_apron").prims;   // トンネルの 手まえの ゆか（かべ・天井なし。中と 同じ レールと まくらぎ）
    for(const s of [-1, 1]) box(F, s * .6, 0, 0, .14, .14, BR_SEG, "#c8c8d8"); box(F, 0, -.05, 0, 3.6, .09, BR_SEG, "#b4b4cc"); for(const z of [-1.4, 0, 1.4]) box(F, 0, .02, z, 2.0, .04, .3, "#5a4a3a");
    const Q = K.h.model("stn_gate").prims;   // トンネルの 口の かざり（そとに 立つ 門）
    const R_ = K.h.model("stn_door").prims;   // りょうびらきの とびら（かたがわ 1まい。 はばは トンネルの 半分）
    box(R_, 0, 0, 0, 1.9, 3.56, .16, "#6a58a8");
    for(const zz of [-.09, .09]){ box(R_, 0, .35, zz, 1.62, .07, .02, "#ffd24a"); box(R_, 0, 3.1, zz, 1.62, .07, .02, "#ffd24a"); for(const x of [-.78, .78]) box(R_, x, .35, zz, .07, 2.82, .02, "#ffd24a"); box(R_, 0, 1.55, zz, .42, .42, .02, "#ffe27a"); }
    for(const s of [-1, 1]){ box(Q, s * 2.7, -4, 0, 1.0, 8.4, .7, "#8a70c0"); box(Q, s * 2.2, 0, 0, .14, 3.9, .76, "#ffd24a"); }
    box(Q, 0, 3.8, 0, 6.6, 1.1, .7, "#8a70c0"); box(Q, 0, 3.8, 0, 4.5, .16, .76, "#ffd24a"); box(Q, 0, 4.9, 0, 6.9, .18, .8, "#ffd24a");
}
// のりおわって 出口の通路へ：まえの 景色の あかるさから 通路の あかるさへ 1.4びょうで ゆっくり かえる（2026-12-23）
const ENV_IN = 1.4;
function envMix(a, b, k){ const mv = (x, y) => typeof x === "number" && typeof y === "number" ? x + (y - x) * k : Array.isArray(x) && Array.isArray(y) ? y.map((v, i) => mv(x[i], v)) : (k > .5 || x === undefined ? y : x); const z = {}; for(const key of Object.keys(b)) z[key] = mv(a[key], b[key]); return z; }
function envIn(g, R, dt){
    if(!R.envFrom) return;
    R.envT = (R.envT || 0) + dt; const k = ease(clamp(R.envT / ENV_IN, 0, 1));
    if(k >= 1){ R.envFrom = null; R.A.env = "qline"; return; }
    const to = g.__seaTint ? g.__seaTint("qline", ZONES.qline, g) : ZONES.qline;
    ZONES.stn_in = envMix(R.envFrom, to, k); R.A.env = "stn_in";
}
// 1区間（BR_SEG）の トンネル。 len が みじかい ときは ちぢめて おく
function tunSeg(D, x, y, z, yaw, len){ D.push({m: "stn_bridge", x, y, z, yaw, sx: 1, sy: 1, sz: (len || BR_SEG) / BR_SEG}); }
// とびら（open 0＝しまる、1＝かべの 中へ ひらききる）
function tunDoor(D, x, y, z, yaw, open){
    if(open >= .999) return; const rx = Math.cos(yaw), rz = -Math.sin(yaw), off = .95 + 1.9 * open;
    for(const s of [-1, 1]) D.push({m: "stn_door", x: x + rx * off * s, y, z: z + rz * off * s, yaw});
}
const doorOpen = (t) => ease(clamp((t - .15) / .75, 0, 1));
// コスモの コックピットの でぐあい（0〜1）
function cabK(R){ const T = timeline(R.mode, R.id), u = R.u;
    if(R.mode === "board") return ease(clamp((u - T.face) / (T.sit + .3 - T.face), 0, 1));
    return 1 - ease(clamp((u - T.stand) / (T.turn - T.stand), 0, 1)); }
// 走行中の トンネルでは、 のりばの のりものが そのまま 下へ しずむ（でる）／ 下から あがる（もどる）。 じぶんの のりものが ある ものは かかない
const OWN_VEHICLE = new Set(["safari", "cosmo"]);
function tunVehicle(g, D, cam, yaw, el, out){
    const R = g.ride, a = R && R.a, id = a && (a.orig ? a.orig.id : a.id); if(!id || a.kind === "queue" || a.stn || !STY[id] || STY[id] === "d4" || !bridgeOn(id)) return;
    // ゴンドラ・ぶら下がりベンチは 目より 上に わく や レールが あり、しずめる／せり上げると それが 目の 位置を 通って、
    // 画面を 大きな 色の 帯が 横切る（ちかちか）。止まった 位置では もともと 画面に 映らないので、トンネル中は 描かない（2027-01-02）。ゴーストは 持ち主の 指示でも 非表示
    if(STY[id] === "gond" || STY[id] === "bench" || id === "ghost") return;
    if(OWN_VEHICLE.has(id) && !(out && a._ext) && !tunnelCovers(g)) return;   // じぶんの のりもので 走る ライド（新エリアでは のりものが かわるので しずめる）
    const k = out ? ease(clamp((el - .25) / 1.1, 0, 1)) : 1 - ease(clamp(el / 1.2, 0, 1)); if(k >= .999) return;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), f = -seatZ(id), eyeY = cam.eye[1];
    if(id === "cosmo"){ cosmoCockpit(D, [cam.eye[0], eyeY, cam.eye[2]], yaw, 72, g.t, 1 - k); return; }
    if(id === "safari"){ D.push({m: "sf_car", x: cam.eye[0], y: eyeY - 1.65 - 2.6 * k, z: cam.eye[2], yaw}); return; }   // のりば と 同じ いち（カメラは のりものの 中心より seatZ 前）
    D.push({m: "stn_v_" + id, x: cam.eye[0] + fx * f, y: cam.eye[1] - EYE + .45 - 2.6 * k, z: cam.eye[2] + fz * f, yaw, sx: 1, sy: .55, sz: 1});
}
// 「入る」トンネルの 口を くぐったら、外の 舞台は かくす（かざりや 柱が トンネルの 中へ すりぬけて 出ない）。 口を くぐる しゅんかんなので 目立たない
export function tunnelCovers(g){ const B = g.tb; return !!(B && B.k === "in" && g.mode === "ride" && g.ride && BR_IN.d0 - BR_IN.v * (g.t - B.t0) <= .5); }
// つなぎトンネル 1つぶんを 置く。 (ex, ez)＝もとに なる 位置、m＝口（門）までの きょり、out＝出る とき、el＝はじまってからの 秒
function tunnelAt(D, ex, y, ez, yaw, m, out, el){
    const fx = Math.sin(yaw), fz = Math.cos(yaw), at = (z) => [ex + fx * z, ez + fz * z];
    const from = out ? m - BR_SEG * BR_N : m;   // 出る とき：出口（まえ）が m ／ 入る とき：入口が m
    for(let i = 0; i < BR_N; i++){ const [x, z] = at(from + (i + .5) * BR_SEG); tunSeg(D, x, y, z, yaw); }
    { const [x, z] = at(m); D.push({m: "stn_gate", x, y, z, yaw, sx: 1, sy: 1, sz: 1}); }
    // とびら：出る ときは 出口に、 入る ときは 奥に。 切りかわる しゅんかんは どちらも 16 先で しまっている
    { const [x, z] = at((out ? m : BR_DOOR + BR_IN.v * (BRIDGE_IN_SEC - Math.min(el, BRIDGE_IN_SEC))) - .2); tunDoor(D, x, y, z, yaw, out ? doorOpen(el) : 0); }
    for(let i = 0; i < 6; i++){ const [x, z] = at(from + 3 + i * 7); D.push({s: "glow", x, y: y + 3.1, z, w: 4.2, h: 2.6, c: [1, .9, .7], a: .22}); }
}
// 2026-12-31：本編の 終わりで 線路が とぎれ、その先が 地面と 空（海と 空）だけに なる 時間（約8〜10秒）が あった
//  （サファリ・やりすぎ・ジェット・オーロラ。 つづきの エリアや 新しい 幕を 足したあと、線路の 先が 空いた ままに なっていた）。
//  線路の 先に つなぎトンネルの 口を はじめから 置く。場所と 形は、このあと 出る「入る」トンネルの 1コマ目と 同じ なので そのまま つながる。
//  アトラクション側の ファイルは かえない（かえると ☑が はずれる）。 eye＝止まった ときの 目の 高さ（レールから）
// 2026-12-31（朝の回）：ものがたり型の 5本も 同じ。さいごの おまけ場面の おわりで 前が 地面と 空だけに なり、到着の 口が きゅうに 出ていた。
//  止まる 場所（T の ときの 道のり）の 先に、さいごの 場面（reveal）の はじめから 口を 置く。
const storyEnd = (get) => { let C = null; return () => { if(!C){ const P = get(); C = {path: P.path, total: P.sAt(P.T)}; } return C; }; };
const story = (get) => ({course: storyEnd(get), eye: 1.55, zone: "reveal"});
const END_GATE = {safari: {course: safCourse, eye: 1.55}, yarisugi: {course: yarCourse, eye: 1.43}, worldjet: {}, aurora: {},
    meiji: story(() => mjPlan.plan()), kiki: story(() => kkPlan.plan()), shoku: story(() => skPlan.plan()), devil: story(() => dbPlan.plan()), aigaku: story(agPlan)};
const END_RISE = 2.4;   // ものがたり型の 到着の 口が せり上がる 秒
const END_LAP = 4;   // コースの 線路は 終点の 少し 手まえで 切れる（約2.5m）ので、ゆかを 手まえから かさねて すきまを なくす
const END_FAR = 400;   // これより 手まえから 置く（遠い ときは もやの 中で 見えない）
const endMemo = new WeakMap();
function anchorOn(key, path, s, eye){
    let q = endMemo.get(key);
    if(!q){ const P = path.at(s), B = path.at(s - 4); q = {s, x: P[0], y: P[1] + eye - EYE, z: P[2], yaw: Math.atan2(P[0] - B[0], P[2] - B[2])}; endMemo.set(key, q); }
    return q;
}
function endGate(g, D){
    const R = g.ride, a = R.a, E = END_GATE[a.id]; if(!E || a.kind === "queue" || a.stn || a._ext) return;
    if(E.zone && !(R.zone && R.zone.id === E.zone)) return;
    let q, now;
    if(E.course){ const C = E.course(); q = anchorOn(C, C.path, E.zone ? C.total : Math.ceil(C.total), E.eye); now = R.s; }
    else{ if(!R.D || !R.S || !a.acts || R.ai < a.acts.length - 1) return; q = endMemo.get(R.D) || anchorOn(R.D, R.D.path, sample(R.D.tb, R.D.tb.dur).s, a.eye === undefined ? 1.1 : a.eye); now = R.S.s; }   // 最後の 幕だけ（乗り終わると ai は 1つ 先に すすむ）
    if(!(q.s - now <= END_FAR)) return;
    const going = g.tb && g.tb.k === "in", gap = going ? Math.max(0, BR_IN.d0 - BR_IN.v * (g.t - g.tb.t0)) : BR_IN.d0;   // トンネルが 近づいて きたら、手まえの ゆかは 口の 手まえ まで
    const fx = Math.sin(q.yaw), fz = Math.cos(q.yaw), n0 = D.length;
    for(let z = E.course && !E.zone ? -END_LAP : 0; z < gap - .01; z += BR_SEG){ const len = Math.min(BR_SEG, gap - z); D.push({m: "stn_apron", x: q.x + fx * (z + len / 2), y: q.y, z: q.z + fz * (z + len / 2), yaw: q.yaw, sx: 1, sy: 1, sz: len / BR_SEG}); }
    if(!going) tunnelAt(D, q.x, q.y, q.z, q.yaw, BR_IN.d0, false, 0);
    // ものがたり型は、場面の はじめに ぱっと 出ないように、ゆかから せり上がる
    const rise = E.zone ? ease(clamp((R.t - R.zone.t0) / END_RISE, 0, 1)) : 1;
    if(rise < 1) for(let i = n0; i < D.length; i++){ const d = D[i]; d.y = q.y - .1 + (d.y - q.y + .1) * rise; if(d.m) d.sy = (d.sy === undefined ? 1 : d.sy) * rise; if(d.h !== undefined) d.h *= rise; }
}
export function bridgeDyn(g, D){
    if(g.mode === "ride" && g.ride && !tunnelCovers(g)) endGate(g, D);
    const B = g.tb; if(!B || g.mode !== "ride" || !g.ride) return;
    const out = B.k === "out", C = out ? BR_OUT : BR_IN, el = g.t - B.t0, d = C.d0 - C.v * el;
    if(out && d <= C.end){ g.tb = null; return; }
    const cam = g.camera(); if(!cam || !Number.isFinite(cam.eye[0] + cam.eye[1] + cam.eye[2] + cam.yaw)) return;
    const yaw = cam.yaw - g.lookYaw;
    tunnelAt(D, cam.eye[0], cam.eye[1] - EYE, cam.eye[2], yaw, Math.max(d, C.end), out, el);
    tunVehicle(g, D, cam, yaw, el, out);
}
// のりば（ホールの 中）の レールの トンネル。 sw＝きりかえの しゅんかんの カメラの lx。 その しゅんかんに 走行中と 同じ 絵に なる
function stationTunnels(D, R, X0){
    const z = STZ + TZ, yaw = PI / 2, seg = (lx, len) => tunSeg(D, X0 + lx, 0, z, yaw, len);
    const run = (a, b) => { for(let x = a; x < b - .01; x += BR_SEG){ const len = Math.min(BR_SEG, b - x); seg(x + len / 2, len); } };   // a〜b を すきまなく しく
    const glow = (lx) => D.push({s: "glow", x: X0 + lx, y: 3.1, z, w: 4.2, h: 2.6, c: [1, .9, .7], a: .22});
    if(!bridgeOn(R.id)){ run(L0 - 34, L0); run(L1, L1 + 34); return; }
    if(R.mode === "board"){
        const T = timeline("board", R.id), sw = CX + 1.1 * (T.end - T.go) * (T.end - T.go) + seatZ(R.id), ph = sw + BR_DOOR - BR_SEG * BR_N;   // 区間の はじまり
        let first = ph; while(first < L1 + .01) first += BR_SEG;
        run(L1, first); run(first, sw + BR_DOOR);
        D.push({m: "stn_gate", x: X0 + sw + BR_DOOR, y: 0, z, yaw, sx: 1, sy: 1, sz: 1}); tunDoor(D, X0 + sw + BR_DOOR - .2, 0, z, yaw, 0);
        for(let i = 0; i < 6; i++){ const lx = ph + 3 + i * 7; if(lx > L1 + 1 && lx < sw + BR_DOOR) glow(lx); }
        run(L0 - 34, L0);
    }else{
        const st = L0 - BR_DOOR, ph = st + BR_IN.end;   // st＝出発の しゅんかんの カメラ lx（とびら＝ホールの 入口 L0）
        let a = ph; while(a > L0 - 34) a -= BR_SEG;
        run(a, L0);
        tunDoor(D, X0 + L0 - .2, 0, z, yaw, doorOpen(R.u));
        for(let i = 0; i < 6; i++){ const lx = ph + 3 + i * 7; if(lx < L0 - 1) glow(lx); }
        run(L1, L1 + 34);
    }
}
// ---- 4Dシートは、ライドの 中でも おなじ 乗りものに 乗りつづける（2026-12-24）----
//  まえは のりばの 乗りものが、ライドの はじまりの しゅんかんに 消えて「瞬間移動」に 見えた。
//  トンネルの 中は のりばと おなじ 高さ。 出たら ゆっくり さげて 前を 見やすく（おわりの トンネルでは もとの 高さに もどる）。
const SEAT_HIGH = EYE - .45, SEAT_LOW = 1.95;   // 目の 高さ − 乗りものの ゆか（のりばでは 乗りものの y = .45）
export function rideSeat(g, D){
    const R = g.ride; if(g.mode !== "ride" || !R || !R.a || STY[R.a.id] !== "d4" || R.a.kind === "queue") return;
    g.camera(); const s = R.seatPose; if(!s) return;
    const dt = R.seatT === undefined ? 0 : clamp(g.t - R.seatT, 0, .1); R.seatT = g.t;
    R.seatK = clamp((R.seatK || 0) + (g.tb ? -dt / 1.2 : dt / 2.5), 0, 1);
    const h = lerp(SEAT_HIGH, SEAT_LOW, ease(R.seatK)), yaw = s.yaw, rx = -s.pit, rz = s.roll || 0, z = seatZ(R.a.id);
    // 目の いち（seatPose）から、乗りものの まん中の ゆかまで（ゆか (0,0,0) から 見た 目は (0, h, z)）を、乗りものの むきに あわせて ひく
    const x1 = -h * sn(rz), y1 = h * cs(rz), y2 = y1 * cs(rx) - z * sn(rx), z2 = y1 * sn(rx) + z * cs(rx);
    D.push({m: "stn_v_" + R.a.id, x: s.x - (x1 * cs(yaw) + z2 * sn(yaw)), y: s.y - y2, z: s.z - (-x1 * sn(yaw) + z2 * cs(yaw)), yaw, rx, rz});
}
export const station = {
    build(K){
        for(const id of STN_IDS) vehicle(K, id);
        bridgeModel(K);
        seasonModels(K);
        for(const id of STN_IDS){ const r = build1(K, id); seasonStatic(K, r.X0, STZ, id, th0(id), {L0, L1, ZN, ZS, HH, CORR_END, TZ, EDGE, LANE, XLANE}); }
        // ばんごとの ステージの そうび（ほかの ホールと おなじ みえかた）
    },
    begin(g, a, mode, via){
        if(!stnOn(a.id, mode) || g.mode !== "walk" && mode === "board") return false;
        const fa = {id: "stn_" + a.id, n: a.n + (mode === "exit" ? "の 出口" : "の のりば"), kind: "queue", vehicle: "queue", area: a.area, board: a.board, coin: 0, orig: a, desc: "", stn: mode};
        const R = {a: fa, t: 0, s: 0, lap: 0, text: null, texts: {}, alt: .3, spd: 1, hits: 0, targets: [], fire: 0, spawn: 0, done: false, fade: 1, via: via || null};
        R.xm = station; R.A = {stage: "stn_" + a.id, env: "qline", xm: true}; R.auto = false; g.ride = R; g.mode = "ride"; g.lookYaw = 0; g.lookPitch = 0; g.pitch = 0;
        g.ui.rideStart(fa); station.init(g, R, fa);
        if(mode === "exit" && g._lkBefore){ g.lookYaw = g._lkBefore[0]; g.lookPitch = g._lkBefore[1]; g._lkBefore = null; }
        if(mode === "exit" && g._envBefore){ R.envFrom = g._envBefore; g._envBefore = null; envIn(g, R, 0); }
        return true;
    },
    init(g, R, fa){
        const a = fa.orig, mode = fa.stn, sv = g.sv.stn || (g.sv.stn = {}), key = a.id + ":" + mode, n = sv[key] || 0; sv[key] = n + 1;
        R.mode = mode; R.id = a.id; R.orig = a; R.u = 0; R.k = (g.auto && g.auto.on) || n >= 2 ? 1.6 : 1; R.skipReq = false; R.said = {}; R.sea = stationSeason(g); R.year = stationYear(g);
        R.spd = 1; R.seat = false; R.ended = false;
        // 2026-12-23：スターゲイザー（エレベーター）は、よこから のりものが はいって くると ふしぜん なので、とまった ところから 立って おりる
        if(mode === "exit" && a.id === "drop"){ R.u = timeline(mode, a.id).stand - .3; R.said.stop = R.said.bar = 1; }
        const r = root(); clearRoot(); bodyOn("queue", true);
        R.h = {top: el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(12px,2.6vw,17px)"), hint: el("div", "xh xhint", "", "left:10px;bottom:max(9%,46px);font-size:clamp(11px,2.4vw,14px)")};
        for(const k of ["top", "hint"]) r.appendChild(R.h[k]);
        preloadVoices((mode === "exit" ? ["stn_x1", "stn_x2", "stn_x3"] : ["stn_b1", "stn_b2", "stn_b3"]).concat([seav(R, mode === "exit" ? "x" : "b")[0]]));
        g.ui.toast(mode === "exit" ? "🚪 おりたら 出口列を あるいて そとへ 出るよ" : "🚉 のりばへ あるいて いくよ", 2600);
    },
    update(g, R, dt, inp){
        const mode = R.mode;
        envIn(g, R, dt);
        if(inp.act && R.u > .8) R.skipReq = true;
        if(R.skipReq && !R.ended){ if(!R.fin) R.fin = 1; }
        R.u += dt * R.k * (R.skipReq ? 6 : 1);
        const T = timeline(mode, R.id);
        const say = (key, file, who, text, dur) => { if(R.said[key]) return; R.said[key] = 1; if(!R.skipReq){ speak(g, R, file, who, text, dur, false, {keep: true}); } };
        if(mode === "board"){
            if(R.u >= 1.0) say("b1", "stn_b1", "gf", "ようこそ のりばへ！ 足もとに 気をつけて、すすんでね。", 3.7);
            if(R.u >= 4.9 && R.u < T.walk) { const q = seav(R, "b"); say("sb", q[0], q[1], q[2], q[3]); }
            if(R.u >= T.walk + .4) say("b3", "stn_b3", "gm", "手や ものは、しっかり もっていてね。 いってらっしゃい！", 2.8);
            if(R.u >= T.sit + .5) say("b2", "stn_b2", "gf", "安全バーを おろして… いってらっしゃーい！", 1.9);
            if(R.u >= T.sit - .05 && !R.said.sit){ R.said.sit = 1; g.sfx("clack"); setTimeout(() => g.sfx("bell"), 400); R.seat = true; try{ g.ui.el.frame.className = "veh-" + (R.orig.vehicle || R.orig.kind || R.orig.mode || ""); g.ui.el.frame.style.opacity = "1"; }catch(_e){} }
            if(!R.said.vd && pose(R).lx > W0 + 1.0){ R.said.vd = 1; g.sfx("door"); }
            if(R.u >= T.step - .2 && !R.said.door){ R.said.door = 1; g.sfx("door"); }
            if(R.u >= T.go - .1 && !R.said.go){ R.said.go = 1; g.sfx("start"); }
            if(R.u >= T.fade && !R.said.fade){ R.said.fade = 1; }   // 発車で 暗転しない（そのまま のりものに すすむ）
            if(R.u >= T.end && !R.ended){ R.ended = true; finish(g, R); }
        }else{
            if(R.u >= T.stop && !R.said.stop){ R.said.stop = 1; g.sfx("bell"); g.sfx("door"); }
            if(R.u >= T.bar && !R.said.bar){ R.said.bar = 1; g.sfx("clack"); }
            if(R.u >= T.stand - .2) say("x1", "stn_x1", "gf", "おつかれさま！ 出口は、まっすぐ すすんでね。", 3.4);
            if(R.u >= T.corr - 2.5) say("x2", "stn_x2", "gm", "お忘れものは、ありませんか？ ゆっくり あるいてね。", 2.9);
            if(R.u >= T.corr + .8) { const q = seav(R, "x"); say("sx", q[0], q[1], q[2], q[3]); }
            if(R.u >= T.light - 3.0) say("x3", "stn_x3", "gf", "また、あそびに きてね！ ありがとうございました！", 3.6);
            if(R.u >= T.fade && !R.said.fade){ R.said.fade = 1;  }
            if(R.u >= T.end && !R.ended){ R.ended = true; finish(g, R); }
        }
        if(mode === "exit"){ const lx = pose(R).lx, k = ease(clamp((lx - 56) / (XSW - 56), 0, 1)); if(k > 0){ const xz = XB[R.id]; if(xz){ if(!R.zq){ R.zq = JSON.parse(JSON.stringify(ZONES.qline)); R.zp = g.parkEnvAt(xz[0], xz[1]); } const mixv = (a, b) => typeof a === "number" && typeof b === "number" ? a + (b - a) * k : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => mixv(v, b[i])) : (k > .5 ? b : a); const z = {}; for(const key of Object.keys(R.zp)) z[key] = key in R.zq ? mixv(R.zq[key], R.zp[key]) : R.zp[key]; ZONES.stn_xo = z; R.A.env = "stn_xo"; } } }   // つうろを すすむ あいだに、 あかりを 公園の あかるさへ ゆっくり（きりかえの しゅんかんに あかるさが かわらない）
        // HUD
        const set = (e, v) => { if(e._v !== v){ e._v = v; e.innerHTML = v; } };
        set(R.h.top, "<span class='xpill'>" + (mode === "exit" ? "🚪 出口列　" : "🚉 のりば　") + R.a.orig.n + "</span>");
        set(R.h.hint, "<span class='xpill'>E：とばす" + lookTip() + "</span>");
        capShow(R, g);
    },
    camera(g, R){
        const p = pose(R), X0 = stnX(R.id);
        if(g._dbgCam){ const c = g._dbgCam; return {eye: [X0 + c[0], c[1], STZ + c[2]], yaw: c[3], pitch: c[4], fov: 72}; }   // 点検用（ふだんは つかわない）
        return {eye: [X0 + p.lx, p.y, STZ + p.lz], yaw: p.yaw + g.lookYaw, pitch: p.pitch + g.lookPitch * .8, fov: 72 + p.fov};
    },
    dyn(g, R, D){
        const id = R.id, X0 = stnX(id), T = g.t, mode = R.mode, u = R.u, tl = timeline(mode, id), car = carX(R);
        // のりもの
        const kCab = id === "cosmo" ? cabK(R) : 0;   // コスモ：すわると コックピットが あがり、 シャトルの はなは さがる
        // 2026-12-26：スターゲイザーは エレベーターの かごの まま 出口の 階に つき、とびら（-z＝通路の 側）が ひらく。まえの ひくい 台は 屋根が 目の 高さに あって 画面を 横切り、立つと すり抜けていた
        if(id === "drop" && mode === "exit"){ carDyn(D, X0 + car, .45, STZ + TZ, PI, ease(clamp((u - (tl.stand - .2)) / 1.0, 0, 1)), {lamp: [1, .88, .6]}, 0, g);
            const lq = {x: X0 + car + .8 - .05 * sn(T * 1.7), y: .45 + 3.02 - 3.3 * .44, z: STZ + TZ - 1.4 - .04 * cs(T * 1.3)};
            D.push({m: "tw_luna", ...lq, yaw: .45 + .35 * sn(T * .9), sx: .44, sy: .44, sz: .44}, {s: "glow", x: lq.x, y: lq.y + 1.2 * .44, z: lq.z, w: 1, h: 1, c: [1, .9, .5], a: .28}); }   // お守りの ルルナも かごの 天井に つるした まま（切りかわりで 消えない）
        else D.push({m: "stn_v_" + id, x: X0 + car, y: .45 - 2.6 * kCab, z: STZ + TZ, yaw: PI / 2, sx: 1, sy: STY[id] === "d4" || STY[id] === "sofa" ? 1 : .55, sz: 1});   // のりものは ひくめ（まえの レールが みえる）
        if(kCab > 0){ const P = pose(R); cosmoCockpit(D, [X0 + P.lx, P.y, STZ + P.lz], PI / 2, 72, T, kCab); }
        if(id === "safari"){ const sx = X0 + car + seatZ(id), eyeY = EYE; D.push({m: "sf_car", x: sx, y: eyeY - 1.65, z: STZ + TZ, yaw: PI / 2});
            const seated = mode === "board" ? u >= tl.sit - .3 : u < tl.stand; if(seated) for(const [m, lat, turn] of [["sf_guideF", -1.05, .7], ["sf_guideM", 1.05, -.7]]) D.push({m, x: sx + .55, y: eyeY - 1.35, z: STZ + TZ - lat, yaw: PI / 2 + PI + turn, sx: .5, sy: .5, sz: .5}); }
        if(STY[id] === "cart" || STY[id] === "train" || STY[id] === "seat"){ /* 連結は モデルに ふくむ */ }
        if(mode === "board"){ const lx = pose(R).lx; vestDyn(D, T, X0 + L0 - .3 - VEST.len, STZ + LANE, THEMES[id] && THEMES[id].acc, VOPEN(lx), true); }   // ホールから つづく つうろ
        stationTunnels(D, R, X0);
        // ひかり
        for(let i = 0; i < 6; i++) D.push({s: "glow", x: X0 + L0 + 4 + i * 6.4, y: HH - 2.0, z: STZ - 5.8, w: 2.2, h: 2.2, c: [1, .88, .55], a: .3 + .08 * sn(T * 2 + i)});
        for(let i = 0; i < 6; i++) D.push({s: "glow", x: X0 + L0 + 4 + i * 6.4, y: HH - 2.0, z: STZ + 5.9, w: 2.2, h: 2.2, c: [1, .88, .55], a: .3 + .08 * sn(T * 2 + i + 1)});
        const col = th0(id).acc || [1, .85, .4];
        for(let i = 0; i < 5; i++) D.push({s: "glow", x: X0 + L0 + 5 + i * 7, y: 5.6, z: STZ + LANE, w: 6, h: 3, c: col, a: .16 + .06 * sn(T * 1.4 + i)});
        // ゲスト・スタッフ
        const gu = (m, lx, lz, yaw, bob) => D.push({m, p: m, x: X0 + lx, y: bob || 0, z: STZ + lz, yaw});
        if(mode === "board"){
            GUEST_WAIT.forEach((q, i) => { gu("guest" + (i % 6), q[0], q[1], 0, Math.abs(sn(T * 1.6 + i)) * .02); });
            STAFF.forEach((q, i) => gu("guest" + ((i + 3) % 6), q[0], q[1], q[2], Math.abs(sn(T * 2.6 + i)) * (i === 0 ? .07 : .02)));
        }else{
            // 出口：ほかの おきゃくさんが ならんで 出口へ あるく（カメラの レーンとは べつの レーン）
            for(let i = 0; i < 16; i++){ const f = ((T * .028 + i * .0625) % 1), lx = 36 + f * 31, lz = i % 2 ? -6.2 : -7.4; if(lx < 36.5) continue; gu("guest" + (i % 6), lx, lz, PI / 2, Math.abs(sn(T * 6 + i)) * .05); }
            for(let i = 0; i < 4; i++){ gu("guest" + ((i + 2) % 6), 47 + i * 2.2, -7.6 + (i % 2) * .3, 0, Math.abs(sn(T * 1.3 + i)) * .01); }
            STAFF.slice(0, 1).forEach((q) => gu("guest3", 36, -.1 + 0, PI * 1.5 + .2, Math.abs(sn(T * 2.4)) * .05));
            if(u > tl.stand){ gu("guest4", 33.0, XLANE + 3.0, PI / 2, 0); }
        }
        // 出口の ひかり（あるくに つれて つよく）
        if(mode === "exit") vestDyn(D, T, X0 + EV0, STZ + ZEX, THEMES[id] && THEMES[id].acc, 0, false, 0, XFY);   // 出口の ほそい つうろ（公園がわの 出口小屋と おなじ もの。 とびらは とじたまま）
        seasonDyn(D, T, R, X0, STZ, id, th0(id), {L0, L1, ZN, ZS, HH, CORR_END, TZ, EDGE, LANE, XLANE}, mode, car);
    },
    // ---- 公園がわの 出口小屋（のりばを おりて 出口列を あるいた あと、 そのまま あるいて でる）----
    xbStep(g, dt){   // じどうで あるく あいだの うごき（出口列と おなじ はやさ）。 とびらを でたら おわり
        const b = g._xb; if(!b || !b.auto) return null; if(g.ui.busy()) return [0, 0];
        const dx = Math.sin(b.yaw), dz = Math.cos(b.yaw), al = (g.x - b.x) * dx + (g.z - b.z) * dz; b.n += dt;
        if(al > .9 || b.n > 7){ b.auto = false; return null; }
        return [dx * XWALK_V * dt, dz * XWALK_V * dt];
    },
    walkDyn(g, D){
        const b = g._xb; if(!b) return; const dx = Math.sin(b.yaw), dz = Math.cos(b.yaw), rx = -dz, rz = dx, al = (g.x - b.x) * dx + (g.z - b.z) * dz, la = (g.x - b.x) * rx + (g.z - b.z) * rz;
        if(g.t - b.t0 > 120 || Math.hypot(g.x - b.x, g.z - b.z) > 70){ g._xb = null; return; }
        const open = clamp((al + 3.4) / 2.4, 0, 1), L = VEST.len, PSI = b.yaw - PI / 2;
        const push = (o) => { const lx = o.x - L, lz = o.z, q = Object.assign({}, o, {x: b.x + dx * lx + rx * lz, z: b.z + dz * lx + rz * lz}); if(o.m) q.yaw = (o.yaw || 0) + PSI; D.push(q); };
        vestDyn({push}, g.t, 0, 0, THEMES[b.id] && THEMES[b.id].acc, open, true, XB_FROM, XFY);
        const S = g.dynSol; if(S){   // かべ・とびら・うしろの かべに ぶつかる（すりぬけない）
            S.push(...hutWalls(b));
            if(open < .7) for(let l = -1.2; l <= 1.21; l += .6) S.push({x: b.x - dx * .2 + rx * l, z: b.z - dz * .2 + rz * l, r: .3}); }
    },
    xbWalls(g){ return g._xb ? hutWalls(g._xb) : null; },   // 自動の 道さがしで、出口小屋の かべを よけるため
    hud(R){ return R.mode === "exit" ? "出口列" : "のりば"; },
    end(g, R){ clearRoot(); bodyOn("queue", false); stopVoices(R); capHide(); try{ g.ui.el.frame.className = ""; g.ui.el.frame.style.opacity = ""; }catch(_e){} }
};

// ---- いまの 時こく（u）での みちすじ ----
function timeline(mode, id){
    const SDX = seatZ(id);
    if(mode === "board"){
        const xs = CX + SDX, walk = (xs - W0) / WALK_V, turn = walk + 1.1, step = turn + 2.2, face = step + 1.0, sit = face + .5, go = sit + 1.3, ride = 3.9;
        return {walk, turn, step, face, sit, go, fade: go + ride, end: go + ride + .6};
    }
    const xs = CX + SDX, arr = bridgeOn(id) ? exitArr(id).t1 + EXIT_TD : 4.2, stop = arr, bar = stop + .5, stand = bar + .9, turn = stand + 1.1, step = turn + 2.1, face = step + 1.0, corr0 = face + (36 - xs) / XWALK_V, corr = corr0, walkEnd = face + (XSW - xs) / XWALK_V, light = walkEnd - 2.6;
    return {arr, stop, bar, stand, turn, step, face, corr, light, fade: walkEnd, end: walkEnd};   // 出口列は とまらず ほそい つうろの 5m目まで あるき、 そのまま 公園の 出口小屋へ つづく
}
// 出口がわの 到着：速さ 10 で 走ってきて、あと EXIT_TD 秒で とまる。 far＝出発点から 停車位置までの 距離（出発点の カメラは とびらの 16 手前）
const EXIT_TD = 3.2;
function exitArr(id){ const far = CX - (L0 - BR_DOOR) + seatZ(id), t1 = (far - BR_V * EXIT_TD / 2) / BR_V; return {far, t1}; }
// のりもの（ちゅうしん）の lx
function carX(R){
    const T = timeline(R.mode, R.id), u = R.u;
    if(R.mode === "board"){ if(u < T.go) return CX; const t = Math.min(u, T.end) - T.go; return CX + 1.1 * t * t; }
    if(!bridgeOn(R.id)){ const k = clamp(u / T.arr, 0, 1); return CX - 12 * (1 - k) * (1 - k); }
    const {far, t1} = exitArr(R.id), q = clamp(u - t1, 0, EXIT_TD);
    return CX - far + BR_V * Math.min(u, t1) + BR_V * q - BR_V * q * q / (2 * EXIT_TD);
}
// カメラの いち・むき
function pose(R){
    const T = timeline(R.mode, R.id), u = R.u, SDX = seatZ(R.id), xs = CX + SDX, car = carX(R);
    let lx, lz, y = EYE, yaw = PI / 2, pitch = -.04, fov = 0;
    const bob = (k) => Math.sin(u * 7.6) * .028 * k;
    if(R.mode === "board"){
        if(u < T.walk){ const f = u / T.walk, lx0 = lerp(W0, xs, f); lx = lx0; lz = LANE + sn(u * 1.1) * .1; y = EYE + bob(1); yaw = PI / 2 + sn(u * .8) * .05 * (1 - f); pitch = -.02 + .04 * sn(u * .6); }
        else if(u < T.turn){ const f = ease((u - T.walk) / (T.turn - T.walk)); lx = xs; lz = LANE; yaw = lerp(PI / 2, 0, f); pitch = lerp(-.02 + .04 * sn(T.walk * .6), -.06, f); }   // 歩きの おわりの 上下の 向きから つなぐ
        else if(u < T.step){ const f = (u - T.turn) / (T.step - T.turn), e = ease(f); lx = xs; lz = lerp(LANE, TZ, e); const up = ease(clamp((f - .35) / .4, 0, 1)); y = EYE + STEP_UP * up + bob(1) * (1 - up); yaw = lerp(0, -.1, e); pitch = lerp(-.06, -.1, e) - .06 * sn(PI * clamp(f * 1.3, 0, 1)); }   // 足もとを 見て またぐ。前後の 場面と 同じ 向きから はじめて おわる（2026-12-30：1コマで かくっと していた）
        else if(u < T.face){ const f = ease((u - T.step) / (T.face - T.step)); lx = xs; lz = TZ; y = EYE + STEP_UP * (1 - f * .5); yaw = lerp(-.1, PI / 2, f); pitch = -.1; }
        else if(u < T.sit){ const f = ease((u - T.face) / (T.sit - T.face)); lx = xs; lz = TZ; y = EYE + STEP_UP * (.5 - .5 * f) + .0; y = EYE + STEP_UP * .5 * (1 - f); yaw = PI / 2; pitch = lerp(-.1, -.02, f); }
        else{ lx = car + SDX; lz = TZ; y = EYE + .0; yaw = PI / 2; pitch = lerp(-.02, STY[R.id] === "d4" ? -.07 : (R.id === "splash" ? .03 : -.02), ease(clamp((u - T.sit) / .6, 0, 1))); if(u > T.go){ const t = u - T.go; pitch += Math.min(.05, t * .02); fov = clamp(t * 2.2, 0, 7) * (1 - ease(clamp((t - 2.2) / 1.6, 0, 1))); y += sn(u * 31) * .004 * clamp(t / 2, 0, 1); } }
        y = Math.max(y, 1.05);
        lx = lx; return {lx, lz, y, yaw, pitch, fov};
    }
    // おりる
    if(R.id === "drop" && u < T.step){   // 2026-12-26：エレベーターの かごの 中で とびら（-z）を むいて 立ち、ひらいたら まっすぐ 出る（かべを 通りぬけない）
        lx = xs; lz = TZ; y = EYE + STEP_UP * .5; yaw = PI; pitch = -.02;
        if(u > T.turn){ const f = (u - T.turn) / (T.step - T.turn), e = ease(f); lz = lerp(TZ, LANE, e); y = EYE + STEP_UP * .5 * (1 - ease(clamp((f - .2) / .5, 0, 1))); yaw = lerp(PI, PI - .1, e); pitch = lerp(-.02, -.08, e); }
        return {lx, lz, y, yaw, pitch, fov};
    }
    if(u < T.stop){ lx = car + SDX; lz = TZ; y = EYE + sn(u * 25) * .006 * (1 - u / T.stop); yaw = PI / 2; pitch = -.02 + .03 * (1 - u / T.stop); fov = 6 * sn(PI * clamp(u / T.stop, 0, 1)); }
    else if(u < T.stand){ lx = CX + SDX; lz = TZ; const f = ease((u - T.stop) / (T.stand - T.stop)); y = EYE + STEP_UP * .5 * f; yaw = PI / 2; pitch = -.02; if(u > T.stop && u < T.stop + .5) pitch += sn((u - T.stop) * 9) * Math.exp(-(u - T.stop) * 3.5) * .05; }
    else if(u < T.turn){ const f = ease((u - T.stand) / (T.turn - T.stand)); lx = xs; lz = TZ; y = EYE + STEP_UP * (.5 + .5 * f); yaw = lerp(PI / 2, PI, f); pitch = lerp(-.02, -.08, f); }
    else if(u < T.step){ const f = (u - T.turn) / (T.step - T.turn), e = ease(f); lx = xs; lz = lerp(TZ, LANE, e); const dn = ease(clamp((f - .2) / .5, 0, 1)); y = EYE + STEP_UP * (1 - dn); yaw = lerp(PI, PI - .1, e); pitch = -.08; }
    else if(u < T.face){ const f = ease((u - T.step) / (T.face - T.step)); lx = xs; lz = LANE; y = EYE; yaw = lerp(PI - .1, PI / 2, f); pitch = lerp(-.08, -.02, f); }
    else{ const d = (u - T.face) * XWALK_V, x = Math.min(xs + d, XSW); lx = x; const sw = ease(clamp((x - 26) / 12, 0, 1)); lz = lerp(LANE, XLANE, sw); lz = lerp(lz, ZEX, ease(clamp((x - 50) / 9, 0, 1))); y = EYE + bob(1) * (1 - ease(clamp((x - 60) / 6, 0, 1))) + (PARK_EYE - EYE) * ease(clamp((x - 56) / 9, 0, 1));
        // きょろきょろ：おみやげだな・ポスターを みる
        const look = (a, b, amp) => amp * sn(ease(clamp((x - a) / (b - a), 0, 1)) * PI);
        yaw = PI / 2 - look(40, 56, .3) + look(56, 66, .18) + sn(u * .7) * .03 * (1 - sw); pitch = -.02 + .03 * sn(u * .6); }
    y = Math.max(y, 1.05);
    return {lx, lz, y, yaw, pitch, fov};
}
// おわり：ライドへ（のりばから ほんもののライドを はじめる）／ 公園へ（出口から そとへ）
function finish(g, R){
    const a = R.a.orig, via = R.via, mode = R.mode; if(mode === "exit"){ try{ R.endPitch = pose(R).pitch; }catch(_e){} }
    if(mode === "board") g.ui.dissolve(800);   // 2026-12-22：のりばの つうろ から のりものの 世界へ：画面を 暗くせず、直前の 景色を とかして つなぐ
    let sw = null; if(mode === "board") try{ const P = pose(R); sw = {env0: JSON.parse(JSON.stringify(g.env())), cam0: {pitch: P.pitch, fov: 72 + P.fov}, look: [g.lookYaw, g.lookPitch]}; }catch(_e){}
    const q0 = g.ui._quiet; g.ui._quiet = true;   // のりばから のりものへ：暗転しない
    try{ g.endRide(false, true);
    if(mode === "board"){ g._stnSkip = a.id; g._noQueue = true; if(via) g._via = via; g.board(a); if(bridgeOn(a.id) && g.mode === "ride"){ g.tb = Object.assign({k: "out", t0: g.t}, sw); if(sw){ g.lookYaw = sw.look[0]; g.lookPitch = sw.look[1]; } } } }finally{ g.ui._quiet = q0; }
    if(mode === "board"){ /* done */ }
    else{ toExitHut(g, R.id, R.endPitch); try{ g.ui.toast("👋 出口から そとへ 出たよ", 2200); }catch(_e){} }
}
// 出口小屋の よこと うしろの かべ（ぶつかる まるい かたまりの ならび）。 b＝{x, z, yaw}：とびらの 位置と 向き
function hutWalls(b){
    const dx = Math.sin(b.yaw), dz = Math.cos(b.yaw), rx = -dz, rz = dx, out = [], sol = (a, l) => out.push({x: b.x + dx * a + rx * l, z: b.z + dz * a + rz * l, r: .3});
    for(let a = -5.5; a <= 0; a += .6) for(const sd of [-1, 1]) sol(a, sd * 1.75);
    for(let l = -1.2; l <= 1.21; l += .6) sol(-5.5, l);
    return out;
}
// 公園がわの 出口小屋へ（おなじ つうろの 5m目から そのまま あるいて とびらを でる）。 2026-12-26：チーズいせきの 出口列も これを つかう
export function toExitHut(g, id, pitch){
    const q = XB[id]; if(!q) return false;
    const dx = Math.sin(q[2]), dz = Math.cos(q[2]); g.x = q[0] - dx * 4; g.z = q[1] - dz * 4; g.yaw = q[2]; g.pitch = pitch || 0; g.lookYaw = g.lookPitch = 0; g.bob = 0;
    g._xb = {x: q[0], z: q[1], yaw: q[2], t0: g.t, auto: true, n: 0, id}; return true;
}
