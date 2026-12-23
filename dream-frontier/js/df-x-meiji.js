// ===== 「明示」（やりすぎタウン／2026-12-24）：4D シアター × ライド（約20ふん）=====
//  ものがたりは ユーザーの「不可思議物語『明示』」。 作りは AI学園と おなじ（17の 場面・4D シート・大きな スクリーン・2回の ボタン・おわりの 大きな 1まい）。
//  虫は 一切 出さない。 ひかりの ちかちかは ゆるやかに。
import {makeStory} from "./df-x-story.js";
import {makeStoryEnd} from "./df-x-story-end.js";
import {P} from "./df-x-meiji-plan.js";
import {ART, buildModels, buildStage} from "./df-x-meiji-art.js";
import {fxDyn, dynModels} from "./df-x-meiji-fx.js";

const NM = {mjnazo: "なぞひこ", mjryu: "りゅうき", mjao: "あお", mjura: "占い師", mjnar: "語り", mjfr: "友人", mjmob: "周りの 人", mjmobm: "周りの 人"};
const NC = {mjnazo: "#ffd24a", mjryu: "#ff8a7a", mjao: "#8ac8ff", mjura: "#c8a8ff", mjnar: "#e8e4ff", mjfr: "#9ae89a", mjmob: "#ffb0d0", mjmobm: "#c8d4f0"};
const ENV = {
    gate: {fog: [.82, .88, .98], near: 100, far: 360, amb: [.86, .88, .95], light: [.6, .68, .55]},
    plaza: {fog: [.42, .32, .6], near: 80, far: 300, amb: [.64, .56, .82], light: [.5, .42, .7]},
    fortune: {fog: [.18, .1, .32], near: 60, far: 250, amb: [.58, .48, .82], light: [.45, .32, .7]},
    classmess: {fog: [.9, .84, .76], near: 90, far: 320, amb: [.9, .85, .8], light: [.62, .58, .48]},
    sharp: {fog: [.16, .04, .14], near: 50, far: 230, amb: [.64, .42, .6], light: [.55, .25, .45]},
    warp: {fog: [.18, .05, .3], near: 40, far: 230, amb: [.68, .46, .9], light: [.55, .3, .85]},
    court: {fog: [.95, .85, .72], near: 110, far: 420, amb: [.92, .86, .78], light: [.7, .6, .45]},
    choco: {fog: [.86, .66, .48], near: 160, far: 520, amb: [.9, .78, .66], light: [.75, .58, .42]},
    evening: {fog: [.86, .62, .46], near: 80, far: 300, amb: [.88, .74, .64], light: [.78, .55, .38]},
    night: {fog: [.05, .05, .13], near: 60, far: 250, amb: [.5, .54, .82], light: [.28, .32, .58]},
    dusk: {fog: [.95, .68, .48], near: 110, far: 420, amb: [.92, .78, .66], light: [.8, .55, .36]},
    tunnel: {fog: [.04, .02, .12], near: 40, far: 210, amb: [.55, .45, .85], light: [.35, .25, .7]},
    meiji: {fog: [.08, .04, .18], near: 70, far: 270, amb: [.6, .5, .84], light: [.42, .32, .72]},
    victory: {fog: [.94, .93, 1], near: 100, far: 340, amb: [.97, .96, 1], light: [.72, .74, .6]},
    home: {fog: [.86, .9, .98], near: 100, far: 360, amb: [.9, .92, .95], light: [.68, .7, .55]},
    farewell: {fog: [.58, .5, .72], near: 70, far: 290, amb: [.72, .64, .86], light: [.5, .46, .72]},
    reveal: {fog: [.95, .8, .66], near: 90, far: 330, amb: [.92, .82, .72], light: [.76, .6, .42]}
};
// ふりつけ：[せりふの キー, ずらし(びょう・"e-1.2"＝せりふの おわり 1.2びょう まえ), しかけ, 引数]
const FX = [
    ["g3", .5, "word", "出発！"], ["g3", 2.2, "launch"],
    ["a6", .1, "word", "心理テスト"], ["a6", .2, "gust"], ["a7", .3, "shake", .4], ["a10", .5, "sparkle"],
    ["b1", .2, "gust"], ["b1", .3, "word", "ひとつの 質問"], ["b3", .2, "word", "おいしい"], ["b4", .2, "word", "面白い"], ["b5", .2, "word", "悲しい"], ["b10", .2, "swerve"], ["b10", "e-1.6", "boom", "世界が 歪む…"],
    ["c2", .1, "shake", .3], ["c7", .3, "alarm", 1], ["c7", "e-.3", "alarm", 0], ["c8", .1, "shake", .5],
    ["d1", .1, "shake", .4], ["d4", .3, "boom", "笑いが 刃物に"], ["d7", .3, "word", "いじりじゃ ない"], ["d7", .35, "shake", .4],
    ["e2", .4, "shake", .6],
    ["f3", .2, "shake", .3], ["f5", .1, "word", "甘い…？"], ["f10", .2, "shake", .5], ["f13", .2, "boom", "やめろって！"], ["f14", .5, "sparkle"],
    ["h3", 0, "shake", .4], ["h4", .3, "sparkle"], ["h5", .2, "alarm", 1], ["h5", "e+.5", "alarm", 0], ["h9", .2, "word", "にげろ！"], ["h9", .3, "shake", .7], ["h10", .2, "gust"], ["h12", .3, "gust"], ["h12", "e+.2", "dropwarn"], ["h13", .2, "shake", .3],
    ["i8", .2, "sparkle"], ["i14", .5, "sparkle"],
    ["j1", .2, "word", "悲しみ"], ["j3", .1, "word", "理不尽"], ["j5", .1, "word", "孤独"], ["j7", .1, "word", "理解"], ["j7", .3, "sparkle"], ["j15", .5, "sparkle"],
    ["k2", .2, "shake", .4], ["k9", .2, "gust"], ["k10", .2, "word", "三人で 行こう！"], ["k10", .3, "launch"],
    ["l2", .2, "swerve"], ["l3", .2, "shake", .6], ["l5", .3, "sparkle"],
    ["m3", .2, "shake", .5], ["m3b", .2, "shake", .5], ["m4", "e-.2", "ask", 1], ["m5", .1, "reject"], ["m7", .2, "boom", "明示"], ["m9b", .3, "gust"], ["m12", "e-.2", "ask", 2], ["m13", .1, "sparkle"], ["m14", .2, "sparkle"],
    ["n3", .5, "sparkle"], ["n5", .2, "word", "どっちも 怖いだけ"], ["n12", .2, "sparkle"], ["n13", "e-1.6", "success"], ["n14", .3, "party"],
    // ---- おわり ----
    ["o1", .2, "ping"],
    // こわさを 見つめる：あおの 目が すこしずつ ひらく。こわさの ゲージは へっていくが、ゼロには ならない（分けあえる）
    ["s1", "e+.3", "face", "line"], ["s2", .4, "bgm", "meiji_none"], ["s2", .6, "gauge", 92],
    ["s3", 0, "face", "dots"], ["s3", 0, "hum"], ["s3", 0, "gauge", 82],
    ["s4", 0, "bgm", "meiji_end"], ["s4", 0, "mus", .08], ["s4", .3, "gauge", 74],
    ["s5", 0, "gauge", 64], ["s5", 2, "mus", .18],
    ["s6", 0, "gauge", 56],
    ["s7", 0, "gauge", 46], ["s7", "e+.2", "face", "on"], ["s7", "e+.2", "ping"], ["s7", "e+.2", "mus", .24],
    ["s8", 0, "mus", .3], ["s9", 0, "gauge", 36], ["s9", 0, "mus", .4], ["s10", 0, "face", "linedim"], ["s10", 0, "mus", .28],
    ["s11", 0, "face", "last3"], ["s11", 0, "memfade", 16], ["s11", "e+.3", "blip"], ["s11", "e+.3", "gauge", 28],
    ["s12", 0, "face", "last4"], ["s12", 0, "gauge", 22], ["s13", 0, "face", "on"], ["s14", 0, "gauge", 16], ["s14", 0, "mus", .42],
    ["s15", 0, "mus", .52], ["s15", 0, "gauge", 12], ["s15", "e-.2", "rise", 26], ["s15", "e+1.2", "mus", .2],
    ["s16", 0, "face", "out"], ["s16", .2, "mus", .14],
    // おまけ：午後の キャンパス（また 声を かけられる）→ 記録
    ["r2", .6, "scan"], ["r3", 0, "ret", "ura"], ["r3", .2, "tag", "ura"], ["r3", .2, "ping"],
    ["r5", .3, "ret", "you"], ["r5", .5, "tag", "you"], ["r5", .5, "hum"],
    ["r6", .4, "board", "0"], ["r7", .2, "board", "1"], ["r7", .2, "blip"], ["r8", .2, "board", "2"], ["r8", .2, "blip"], ["r9", .2, "board", "3"], ["r9", .2, "blip"],
    ["r11", 1.0, "mus", .16],
    ["r12", 3.0, "board", "4"], ["r12", 3.0, "ping"],
    ["n99", 0, "mus", .1], ["n99", 4.4, "ov", "off"], ["n99", 5.4, "end"]
];
const END = makeStoryEnd({
    face: ["mjm_off", "mjm_line", "mjm_dots", "mjm_on"], pic: "mj_11", startFace: "line",
    retics: [{k: "ura", x: 298, y: 262, r: 78}, {k: "you", x: 662, y: 250, r: 70}],
    tags: [{k: "ura", style: "left:13%;top:13%", html: "占い師<b>また 同じ 質問</b>"}, {k: "you", style: "right:11%;top:13%", html: "つぎの 人<b>？？？</b>"}],
    gauge: {name: "こわさ", start: 100, color: "linear-gradient(90deg,#8ac8ff,#c8a8ff,#ffd8a0)"},
    board: {head: "心理テスト　回答の 記録", rows: [["0001", "なぞひこ", "おいしい", "記録ずみ"], ["0002", "りゅうき", "面白い", "記録ずみ"], ["0003", "あお", "悲しい", "記録ずみ"], ["0004", "あなた", "？？？", "回答まち", 1]]}
});
export const meiji = makeStory({
    id: "meiji", title: "明示", icon: "🔮", vp: "mj_", P, env: ENV, nm: NM, nc: NC, fx: FX,
    ask: [{btn: "一歩 前に 出る", word: "一歩 前へ！"}, {btn: "もう 一歩 前に 出る", word: "もう 一歩 前へ！"}],
    words: {warp: "笑い声の うず！", warpColor: "#ff9ac8", drop: "うわぁっ！", success: "世界に ひびが 入る！", reject: "まだ 世界は 動かない"},
    toast: {start: "🔮 明示　4Dシートで 三人の ふしぎな 物語を たいけん！（約20分）　クライマックスで ボタンを 押そう", end: "🔮 ご乗車 ありがとうございました！ おつかれさま！"},
    bgm: "meiji", accent: "#c8a8ff", warpRoll: .7,
    lineColor: {timeslip: "#ffb0d8", tunnel: "#d8c0ff", cliff: "#fff0d8"},
    art: {buildModels, buildStage, PEOPLE: ART.PEOPLE},
    fxDyn, dyn: dynModels, end: END
});
