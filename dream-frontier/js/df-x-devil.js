// ===== 「デビルバイト」（やりすぎタウン／2026-12-24）：4D シアター × ライド（約20ふん）=====
//  ものがたりは ユーザーの「デビルバイト」。 作りは AI学園と おなじ（17の 場面・4D シート・大きな スクリーン・2回の ボタン・おわりの 大きな 1まい）。
//  こわい 場面は あるが、血や けがの こまかい 描写は しない。 虫は 一切 出さない。 ひかりの ちかちかは ゆるやかに。
import {makeStory} from "./df-x-story.js";
import {makeStoryEnd} from "./df-x-story-end.js";
import {P, FACES} from "./df-x-devil-plan.js";
import {ART, buildModels, buildStage} from "./df-x-devil-art.js";
import {fxDyn, dynModels} from "./df-x-devil-fx.js";

const NM = {dvt: "拓也", dvkt: "健太", dva: "男A", dvb: "男B", dvc: "男C", dvdet: "刑事", dvman: "選択の 案内人", dvnar: "語り"};
const NC = {dvt: "#8ac8ff", dvkt: "#b8e8a8", dva: "#ff8a8a", dvb: "#ffb070", dvc: "#e088a0", dvdet: "#e8d8a0", dvman: "#c890ff", dvnar: "#e8e4ff"};
const ENV = {
    gate: {fog: [.1, .12, .24], near: 60, far: 300, amb: [.66, .68, .84], light: [.44, .46, .6]},
    office: {fog: [.2, .24, .36], near: 55, far: 250, amb: [.74, .78, .9], light: [.46, .52, .66]},
    friday: {fog: [.22, .18, .34], near: 50, far: 240, amb: [.74, .68, .86], light: [.52, .42, .6]},
    cafe: {fog: [.82, .7, .54], near: 70, far: 280, amb: [.9, .84, .76], light: [.66, .54, .38]},
    morning: {fog: [.78, .88, 1], near: 110, far: 420, amb: [.96, .96, .96], light: [.74, .7, .56]},
    forest: {fog: [.16, .26, .24], near: 34, far: 220, amb: [.64, .76, .72], light: [.4, .54, .48]},
    mansion: {fog: [.18, .14, .14], near: 40, far: 220, amb: [.74, .64, .6], light: [.56, .42, .32]},
    stairs: {fog: [.2, .12, .14], near: 45, far: 230, amb: [.76, .62, .6], light: [.6, .42, .3]},
    deep: {fog: [.08, .1, .16], near: 34, far: 190, amb: [.62, .66, .8], light: [.4, .44, .62]},
    cellar: {fog: [.12, .14, .12], near: 34, far: 200, amb: [.68, .72, .66], light: [.54, .5, .34]},
    run: {fog: [.08, .14, .12], near: 30, far: 210, amb: [.62, .74, .74], light: [.36, .5, .52]},
    grave: {fog: [.22, .26, .36], near: 40, far: 240, amb: [.7, .74, .86], light: [.42, .48, .66]},
    edge: {fog: [.14, .1, .22], near: 60, far: 340, amb: [.7, .62, .8], light: [.5, .38, .54]},
    police: {fog: [.86, .9, .96], near: 70, far: 280, amb: [.94, .95, .98], light: [.54, .56, .6]},
    lonely: {fog: [.16, .16, .3], near: 60, far: 300, amb: [.72, .72, .9], light: [.5, .46, .56]},
    reveal: {fog: [.12, .1, .22], near: 60, far: 260, amb: [.74, .68, .86], light: [.52, .4, .6]}
};
// ふりつけ：[せりふの キー, ずらし(びょう・"e-1.2"＝せりふの おわり 1.2びょう まえ), しかけ, 引数]
const FX = [
    ["g5", .5, "word", "出発！"], ["g5", 2.2, "launch"],
    ["a3", .2, "shake", .15], ["a9", .3, "sparkle"], ["a9", .5, "ping"], ["a10", .2, "gust"],
    ["b1", .2, "ping"], ["b2", .2, "ping"], ["b7", .3, "word", "日給 5万円！"], ["b8", .1, "shake", .35], ["b12", .2, "shake", .2], ["b16", .2, "gust"],
    ["c2", .2, "shake", .2], ["c11", .3, "word", "事故物件…"], ["c12", .1, "shake", .3], ["c17", .2, "sparkle"],
    ["d4", .3, "word", "途中で 帰らないで"], ["d4", .2, "shake", .25], ["d8", .2, "powerdown"], ["d11", .2, "sparkle"],
    ["e1", .2, "shake", .4], ["e5", .2, "blip"],
    ["f1", .2, "shake", .35], ["f7", .2, "shake", .2], ["f12", .3, "shake", .2], ["f14", .1, "boom", "赤い 水！"], ["f15", .2, "alarm", 1], ["f15", "e+.6", "alarm", 0], ["f17", .2, "gust"],
    ["h1", .3, "gust"], ["h4", .3, "shake", .3], ["h7", .2, "boom", "次は お前の番だ"], ["h10", .2, "powerdown"], ["h10", .3, "shake", .45],
    ["i1", .3, "dropwarn"], ["i6", .2, "word", "処理場"], ["i8", .2, "powerdown"], ["i10", .2, "shake", .5], ["i13", .2, "shake", .4], ["i14", .1, "swerve"],
    ["j3", .3, "shake", .25], ["j6", .2, "shake", .45], ["j7", .2, "ping"], ["j12", .3, "powerdown"],
    ["k4", .2, "shake", .3], ["k11", .3, "sparkle"], ["k12", .3, "word", "外へ！"],
    ["l1", .1, "boom"], ["l4", .2, "word", "待てえっ！"], ["l4", .2, "shake", .5], ["l6", .2, "gust"],
    ["m5", .2, "ping"], ["m8", .3, "shake", .3], ["m9", .2, "shake", .2], ["m11", .2, "shake", .35], ["m16", .2, "gust"], ["m18", "e-.2", "ask", 1], ["m19", .2, "swerve"], ["m21", .3, "reject"],
    ["n2", .3, "shake", .4], ["n7", .2, "gust"], ["n10", .3, "shake", .35], ["n13", "e-.2", "ask", 2], ["n15", .2, "success"], ["n17", .3, "shake", .3],
    ["o1", .2, "sparkle"], ["o4", .3, "sparkle"], ["o13", .2, "ping"],
    // ---- おわり ----
    // 拓也の かおが、すこしずつ あかるく なる。 自分を 守る 力の ゲージが のぼっていく（高校の 思い出の ところは、外の けしきを 見せる）
    ["s1", 0, "face", "line"], ["s1", .5, "gauge", 14], ["s3", 0, "face", "dots"], ["s3", 0, "gauge", 24], ["s4", 0, "gauge", 30],
    ["s5", 0, "ov", "off"], ["s5", 0, "memfade", 18], ["s5", 0, "mus", .42], ["s7", 0, "gauge", 44], ["s8", 0, "gauge", 52], ["s9", 0, "gauge", 58],
    ["s10", 0, "ov", "face"], ["s10", 0, "face", "dots"], ["s10", .4, "gauge", 68], ["s11", 0, "gauge", 76], ["s12", 0, "face", "on"], ["s12", 0, "gauge", 86], ["s12", 0, "mus", .52], ["s12", "e-.6", "rise", 26],
    ["s13", .2, "ping"], ["s14", .2, "gauge", 95], ["s15", 0, "face", "on"], ["s15", 0, "gauge", 100], ["s15", "e+.2", "rise", 20], ["s16", "e+.4", "face", "out"],
    // おまけ：危ない 合図の 記録（記録が うかび上がる）
    ["r1", .2, "ping"], ["r2", .3, "scan"], ["r2", .5, "board", "1"], ["r2", 2.6, "board", "2"], ["r2", .5, "ret", "pc"], ["r2", 2.6, "ret", "chalk"],
    ["r3", .2, "board", "3"], ["r3", .2, "ret", "mic"], ["r3", 2.2, "board", "4"], ["r3", 2.2, "ret", "mop"], ["r5", .2, "board", "5"], ["r5", .2, "ret", "glass"], ["r5", .2, "tag", "five"],
    ["r6", .3, "board", "6"], ["r6", .2, "ping"], ["r8", .3, "hum"], ["r10", .2, "tag", "next"], ["r10", .3, "blip"], ["r12", .5, "sparkle"], ["r13", 0, "mus", .18],
    ["n99", 0, "mus", .1], ["n99", 4.4, "ov", "off"], ["n99", 5.4, "end"]
];
const END = makeStoryEnd({
    face: FACES, pic: "db_18", startFace: "line",
    retics: [{k: "pc", x: 164, y: 168, r: 58}, {k: "chalk", x: 334, y: 118, r: 58}, {k: "mic", x: 508, y: 160, r: 52}, {k: "mop", x: 672, y: 134, r: 58}, {k: "glass", x: 820, y: 186, r: 58}],
    tags: [{k: "five", style: "left:8%;top:6%", html: "危ない 合図<b>五つ</b>"}, {k: "next", style: "right:8%;top:6%", html: "次の 選択<b>？？？</b>"}],
    gauge: {name: "自分を 守る 力", start: 10, color: "linear-gradient(90deg,#ffb0a0,#a0c8ff,#8affc8)"},
    board: {head: "危ない 合図の 記録", rows: [["0001", "高すぎる 日給", "5万円", "記録ずみ"], ["0002", "中身を 言わない", "清掃？", "記録ずみ"], ["0003", "途中で 帰るな", "健太", "記録ずみ"], ["0004", "人手が 足りない", "消えた人", "記録ずみ"], ["0005", "知らない 番号", "脅し", "記録ずみ"], ["次", "すぐ 相談する", "#9110", "これから", 1]]}
});
export const devil = makeStory({
    id: "devil", title: "デビルバイト", icon: "📱", vp: "db_", P, env: ENV, nm: NM, nc: NC, fx: FX,
    ask: [{btn: "走れ！", word: "全力で 走れ！"}, {btn: "助けを 呼ぶ！", word: "だれかーっ！！"}],
    words: {warp: "山の 中へ！", warpColor: "#a8d8c0", drop: "地下へ！", success: "サイレンだ！", reject: "足もとが ない！"},
    toast: {start: "📱 デビルバイト　4Dシートで あまい 話の こわさを たいけん！（約20分）　こわい 場面が あります", end: "📱 ご乗車 ありがとうございました！ 困ったら「#9110」へ 相談してね"},
    bgm: "devil", accent: "#8ab0ff", warpRoll: .4,
    lineColor: {timeslip: "#c8f0d0", tunnel: "#c8e0ff", cliff: "#ffd8b0"},
    art: {buildModels, buildStage, PEOPLE: ART.PEOPLE},
    fxDyn, dyn: dynModels, end: END
});
