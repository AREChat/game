// ===== 「職業選択」（やりすぎタウン／2026-12-24）：4D シアター × ライド（約20ふん）=====
//  ものがたりは ユーザーの「職業選択 ～春～」。 作りは AI学園と おなじ（17の 場面・4D シート・大きな スクリーン・2回の ボタン・おわりの 大きな 1まい）。
//  虫は 一切 出さない。 ひかりの ちかちかは ゆるやかに。
import {makeStory} from "./df-x-story.js";
import {makeStoryEnd} from "./df-x-story-end.js";
import {faceFx} from "./df-x-shoku-face.js";
import {P, FACES} from "./df-x-shoku-plan.js";
import {ART, buildModels, buildStage} from "./df-x-shoku-art.js";
import {fxDyn, dynModels} from "./df-x-shoku-fx.js";

const NM = {skt: "拓也", skboss: "上司", sklead: "先輩の 先生", skpar: "保護者", skmgr: "店長", skdoc: "お医者さん", skderm: "皮膚科の 先生", skeye: "眼科の 先生", skdad: "父", skman: "選択の 案内人", skco: "同僚", sknar: "語り"};
const NC = {skt: "#8ac8ff", skboss: "#c0c0e0", sklead: "#c8a0e0", skpar: "#ff9a8a", skmgr: "#ffa06a", skdoc: "#a0e8ff", skderm: "#a0ffd8", skeye: "#90b0ff", skdad: "#d8c0a0", skman: "#c890ff", skco: "#ffc070", sknar: "#e8e4ff"};
const ENV = {
    gate: {fog: [.2, .2, .42], near: 70, far: 320, amb: [.72, .7, .86], light: [.52, .46, .62]},
    room: {fog: [.52, .44, .34], near: 60, far: 240, amb: [.84, .78, .68], light: [.66, .56, .42]},
    office: {fog: [.82, .85, .9], near: 80, far: 280, amb: [.9, .92, .96], light: [.56, .58, .62]},
    night: {fog: [.14, .18, .34], near: 50, far: 260, amb: [.6, .66, .86], light: [.36, .42, .62]},
    school: {fog: [.9, .84, .7], near: 80, far: 280, amb: [.92, .88, .8], light: [.66, .58, .44]},
    storm: {fog: [.2, .08, .18], near: 40, far: 220, amb: [.76, .58, .72], light: [.52, .34, .46]},
    store: {fog: [.95, .96, .99], near: 80, far: 300, amb: [.98, .98, 1], light: [.56, .56, .56]},
    sale: {fog: [.98, .9, .78], near: 90, far: 360, amb: [.95, .88, .8], light: [.7, .58, .42]},
    clean: {fog: [.2, .28, .36], near: 50, far: 240, amb: [.66, .76, .86], light: [.4, .52, .6]},
    desk: {fog: [.8, .77, .72], near: 55, far: 230, amb: [.9, .88, .84], light: [.56, .52, .46]},
    lazy: {fog: [.42, .32, .46], near: 55, far: 230, amb: [.8, .7, .84], light: [.54, .42, .58]},
    coins: {fog: [.06, .07, .14], near: 40, far: 210, amb: [.66, .66, .82], light: [.48, .42, .3]},
    choice: {fog: [.08, .05, .12], near: 45, far: 220, amb: [.66, .58, .8], light: [.44, .34, .56]},
    morning: {fog: [.76, .88, 1], near: 110, far: 420, amb: [.98, .97, .95], light: [.78, .72, .56]},
    evening: {fog: [.92, .66, .46], near: 90, far: 340, amb: [.9, .74, .64], light: [.8, .55, .36]},
    sunset: {fog: [.86, .54, .44], near: 80, far: 320, amb: [.86, .7, .68], light: [.8, .5, .38]},
    reveal: {fog: [.86, .74, .6], near: 70, far: 260, amb: [.88, .8, .72], light: [.7, .56, .42]}
};
// ふりつけ：[せりふの キー, ずらし(びょう・"e-1.2"＝せりふの おわり 1.2びょう まえ), しかけ, 引数]
const FX = [
    ["g3", .5, "word", "出発！"], ["g3", 2.2, "launch"],
    ["a3", .2, "shake", .2], ["a9", .3, "sparkle"], ["a10", .2, "gust"],
    ["b4", .3, "sparkle"], ["b9", "e-1.2", "shake", .35], ["b11", .1, "alarm", 1], ["b12", .2, "shake", .55], ["b12", "e+.4", "alarm", 0],
    ["c8", .3, "shake", .35], ["c10", .2, "word", "もう、無理だ…"], ["c11", .2, "gust"],
    ["d6", .3, "shake", .3], ["d8", "e-1.4", "shake", .4], ["d11", .4, "word", "使えない 新人…"],
    ["e2", .1, "boom", "苦情の 嵐！"], ["e4", .2, "shake", .7],
    ["f5", .2, "sparkle"], ["f7", .1, "shake", .4], ["f8", .2, "word", "いらっしゃいませー！"], ["f10", .2, "word", "いらっしゃいませーっ！！"], ["f10", .2, "shake", .45], ["f12", .3, "party"],
    ["h2", .2, "word", "ポイント 10倍！"], ["h2", .4, "party"], ["h6", .2, "shake", .3], ["h9", .2, "alarm", 1], ["h9", "e+.2", "alarm", 0],
    ["i1", .3, "dropwarn"], ["i8", .2, "shake", .3], ["i11", .3, "word", "接触性皮膚炎"], ["i16", .2, "gust"],
    ["j7", .2, "shake", .3], ["j11", .2, "gust"], ["j12", .3, "shake", .35], ["j15", .3, "shake", .5], ["j19", .2, "powerdown"],
    ["k4", .2, "word", "最高じゃん！"], ["k4", .2, "sparkle"], ["k8", .3, "party"],
    ["l1", .1, "boom", "残高が ピンチ！"], ["l4", .2, "shake", .4], ["l6", .3, "shake", .45], ["l7", .3, "powerdown"],
    ["m5", .1, "shake", .5], ["m5", .1, "word", "こんこん"], ["m11", .3, "sparkle"], ["m12", .3, "word", "A　土日休み"], ["m13", .3, "word", "B　平日休み"], ["m19", .3, "word", "制限時間 5分"], ["m19", .3, "alarm", 1], ["m19", "e+.3", "alarm", 0],
    ["m22", .2, "word", "残り 3分"], ["m23", .2, "word", "残り 1分"], ["m23", "e-.2", "ask", 1], ["m25", .2, "reject"],
    ["n1", .2, "gust"], ["n7", .3, "word", "月曜日！"], ["n7", .3, "ping"], ["n10", .3, "shake", .3], ["n15", "e-.2", "ask", 2], ["n16", .3, "success"], ["n18", .2, "sparkle"],
    ["o3", .2, "sparkle"], ["o5", .3, "party"], ["o8", .2, "sparkle"],
    // ---- おわり ----
    // 拓也の かおが、すこしずつ あかるく なる。 前へ 進む 力の ゲージが のぼっていく（五つの 仕事を 思い出すところは、外の けしきを 見せる）
    ["s1", 0, "face", "line"], ["s1", .5, "gauge", 14], ["s3", 0, "face", "dots"], ["s3", 0, "gauge", 24], ["s6", 0, "gauge", 34], ["s6b", 0, "gauge", 42],
    ["s7", 0, "ov", "off"], ["s7", 0, "memfade", 16], ["s7", 0, "mus", .42], ["s9", 0, "gauge", 54], ["s11", 0, "gauge", 62],
    ["s12", 0, "ov", "face"], ["s12", 0, "face", "dots"], ["s12", .4, "gauge", 74], ["s13", 0, "face", "on"], ["s13", 0, "gauge", 86], ["s13", 0, "mus", .52], ["s13", "e-.6", "rise", 26],
    ["s14", .2, "ping"], ["s15", .2, "gauge", 95], ["s16", 0, "face", "on"], ["s16", 0, "gauge", 100], ["s16", "e+.2", "rise", 20], ["s16", "e+2.0", "face", "out"],
    // おまけ：五つの 仕事の 記録（記録が うかび上がる）
    ["r1", .2, "ping"], ["r2", .3, "scan"], ["r2", .5, "board", "1"], ["r2", 2.6, "board", "2"], ["r2", .5, "ret", "pc"], ["r2", 2.6, "ret", "chalk"],
    ["r3", .2, "board", "3"], ["r3", .2, "ret", "mic"], ["r3", 2.2, "board", "4"], ["r3", 2.2, "ret", "mop"], ["r3", 4.4, "board", "5"], ["r3", 4.4, "ret", "glass"], ["r3", .2, "tag", "five"],
    ["r3c", .2, "board", "6"], ["r3c", .2, "ping"], ["r5", .3, "sparkle"], ["r8", .3, "hum"], ["r10", .2, "tag", "next"], ["r10", .3, "blip"], ["r12", .5, "sparkle"], ["r12", 0, "mus", .18],
    ["n99", 0, "mus", .1], ["n99", 4.4, "ov", "off"], ["n99", 5.4, "end"]
];
const END = faceFx(makeStoryEnd({
    face: FACES, pic: "sk_18b", startFace: "line",
    retics: [{k: "pc", x: 164, y: 168, r: 58}, {k: "chalk", x: 334, y: 118, r: 58}, {k: "mic", x: 508, y: 160, r: 52}, {k: "mop", x: 672, y: 134, r: 58}, {k: "glass", x: 820, y: 186, r: 58}],
    tags: [{k: "five", style: "left:8%;top:6%", html: "五つの 仕事<b>一年の 記録</b>"}, {k: "next", style: "right:8%;top:6%", html: "次の 選択<b>？？？</b>"}],
    gauge: {name: "前へ 進む 力", start: 10, color: "linear-gradient(90deg,#ffd0a0,#a0d8ff,#8affc8)"},
    board: {head: "拓也の 仕事の 記録", rows: [["0001", "エンジニア", "2か月", "記録ずみ"], ["0002", "中学の 講師", "3か月", "記録ずみ"], ["0003", "家電の 販売員", "1週間", "記録ずみ"], ["0004", "ビルの 清掃", "皮膚炎", "記録ずみ"], ["0005", "会社の 事務", "目のため", "記録ずみ"], ["次", "営業", "一年", "継続中", 1]]}
}));
export const shoku = makeStory({
    id: "shoku", title: "職業選択", icon: "💼", vp: "sk_", P, env: ENV, nm: NM, nc: NC, fx: FX,
    ask: [{btn: "もっと 時間を！", word: "待って ください！"}, {btn: "背中を 押す", word: "一歩 前へ！"}],
    words: {warp: "苦情の 嵐！", warpColor: "#ff9aaa", drop: "急降下！", success: "一歩 ふみ出した！", reject: "時間切れ！"},
    toast: {start: "💼 職業選択　4Dシートで 仕事に なやむ 若者の 一年を たいけん！（約20分）　クライマックスで ボタンを 押そう", end: "💼 ご乗車 ありがとうございました！ おつかれさま！"},
    bgm: "shoku", accent: "#c8a8ff", warpRoll: .4,
    lineColor: {timeslip: "#ffc0cc", tunnel: "#ffe9a0", cliff: "#ffe6c8"},
    art: {buildModels, buildStage, PEOPLE: ART.PEOPLE},
    fxDyn, dyn: dynModels, end: END
});
