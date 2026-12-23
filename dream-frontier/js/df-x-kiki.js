// ===== 「危機一髪」（やりすぎタウン／2026-12-24）：4D シアター × ライド（約20ふん）=====
//  ものがたりは ユーザーの「楽しい時ほど、大惨事！？」。 作りは AI学園と おなじ（17の 場面・4D シート・大きな スクリーン・2回の ボタン・おわりの 大きな 1まい）。
//  虫は 一切 出さない。 ひかりの ちかちかは ゆるやかに。
import {makeStory} from "./df-x-story.js";
import {makeStoryEnd} from "./df-x-story-end.js";
import {P, FACES} from "./df-x-kiki-plan.js";
import {ART, buildModels, buildStage} from "./df-x-kiki-art.js";
import {fxDyn, dynModels} from "./df-x-kiki-fx.js";

const NM = {kkdai: "だいち", kkmahi: "まひろ", kkaka: "あかり", kkdad: "お父さん", kkkid: "男の子", kkgirl: "女の子", kkthief: "犯人", kkann: "お店の 放送", kkpol: "警察官", kkmom: "お母さん", kknar: "語り"};
const NC = {kkdai: "#8ac8ff", kkmahi: "#ffb0c8", kkaka: "#ffd24a", kkdad: "#c8b8b0", kkkid: "#9ae8b0", kkgirl: "#ffe04a", kkthief: "#c0c0d0", kkann: "#b0e8ff", kkpol: "#7aa8ff", kkmom: "#f0b0d0", kknar: "#e8e4ff"};
const ENV = {
    gate: {fog: [.66, .84, .99], near: 100, far: 380, amb: [.92, .92, .94], light: [.7, .68, .55]},
    station: {fog: [.72, .86, .97], near: 90, far: 340, amb: [.9, .9, .92], light: [.66, .64, .55]},
    shotengai: {fog: [.97, .89, .77], near: 90, far: 320, amb: [.92, .86, .8], light: [.7, .6, .45]},
    zori: {fog: [.86, .7, .52], near: 70, far: 260, amb: [.86, .76, .66], light: [.68, .52, .38]},
    alley: {fog: [.72, .68, .68], near: 60, far: 250, amb: [.8, .76, .74], light: [.58, .52, .48]},
    storm: {fog: [.12, .16, .28], near: 40, far: 220, amb: [.56, .64, .84], light: [.32, .4, .62]},
    market: {fog: [.92, .94, .98], near: 80, far: 300, amb: [.96, .96, .98], light: [.6, .6, .6]},
    stairs: {fog: [.36, .4, .5], near: 90, far: 360, amb: [.68, .72, .84], light: [.42, .46, .58]},
    gutter: {fog: [.3, .34, .46], near: 70, far: 300, amb: [.68, .7, .82], light: [.44, .46, .6]},
    landing: {fog: [.38, .42, .5], near: 60, far: 240, amb: [.74, .76, .84], light: [.46, .48, .56]},
    stairwell: {fog: [.06, .07, .12], near: 40, far: 210, amb: [.6, .64, .8], light: [.36, .42, .6]},
    roofdoor: {fog: [.44, .48, .6], near: 80, far: 300, amb: [.76, .78, .88], light: [.5, .52, .62]},
    rainbow: {fog: [1, .76, .58], near: 110, far: 460, amb: [.96, .84, .76], light: [.86, .62, .42]},
    evening: {fog: [.92, .66, .46], near: 90, far: 340, amb: [.9, .74, .64], light: [.8, .55, .36]},
    sunset: {fog: [.86, .54, .44], near: 80, far: 320, amb: [.86, .7, .68], light: [.8, .5, .38]},
    reveal: {fog: [.86, .74, .6], near: 70, far: 260, amb: [.88, .8, .72], light: [.7, .56, .42]}
};
// ふりつけ：[せりふの キー, ずらし(びょう・"e-1.2"＝せりふの おわり 1.2びょう まえ), しかけ, 引数]
const FX = [
    ["g3", .5, "word", "出発！"], ["g3", 2.2, "launch"],
    ["a1", .2, "sparkle"], ["a5", .1, "word", "どもー！"], ["a9", .3, "sparkle"],
    ["b1", .2, "word", "デートプラン"], ["b4", .2, "gust"], ["b4", .3, "word", "レッツゴー！"], ["b6", .5, "sparkle"],
    ["c3", 0, "shake", .6], ["c3", .1, "boom", "どなり声！"], ["c3", 0, "alarm", 1], ["c8", 0, "alarm", 0], ["c9", .4, "word", "笑みが 消えた…"], ["c10", "e-1.2", "gust"],
    ["d1", .2, "swerve"], ["d2", 0, "shake", .5], ["d3", .3, "word", "割りこむ！"], ["d3", .4, "shake", .4], ["d6", "e-1.6", "word", "かっこ悪い！"], ["d9", .2, "sparkle"], ["d14", .2, "sparkle"], ["d15", .8, "word", "一件落着！"], ["d15", 1.2, "party"],
    ["e1", .1, "shake", .6], ["e3", .1, "boom", "水の かべ！"], ["e4", .2, "gust"],
    ["f1", .1, "gust"], ["f5", .2, "sparkle"], ["f10", "e-.4", "alarm", 1], ["f11", .1, "word", "緊急放送"], ["f12", "e+.2", "alarm", 0],
    ["h1", .3, "shake", .5], ["h4", 0, "shake", .6], ["h5", .1, "word", "任せて！"], ["h7", .4, "launch"], ["h9", .2, "word", "ヒーローかよ！"], ["i5", 0, "shake", .5], ["i6", .1, "shake", .4], ["i7", 0, "alarm", 1], ["i8", "e+.1", "dropwarn"],
    ["i9", .1, "word", "地上 20メートル"], ["i9", "e+.3", "alarm", 0], ["i12", "e-1.4", "word", "助ける！"], ["i12", "e-1.2", "gust"], ["i13", .2, "shake", .4], ["i14", .2, "gust"],
    ["j1", .1, "gust"], ["j5", "e-.2", "ask", 1], ["j6", .1, "reject"], ["j7", .2, "word", "足を 押さえて！"], ["j7", .3, "shake", .3], ["j11", .3, "shake", .25], ["j13", .1, "boom", "掴んだ！"], ["j14", 0, "alarm", 1], ["j15", .2, "word", "うおおお！"], ["j15", "e-1.2", "shake", .9], ["j17", "e+.1", "alarm", 0],
    ["k2", .2, "word", "助かった！"], ["k2", .3, "party"], ["k4", .3, "sparkle"], ["k7", .2, "boom", "がちゃん！"], ["k7", .3, "shake", .6], ["k10", .2, "gust"],
    ["l2", .2, "swerve"], ["l3", .2, "shake", .4], ["l6", .2, "sparkle"],
    ["m2", .2, "word", "三つの 嘘"], ["m7", "e-1.0", "word", "ゼロ"], ["m7", "e-1.0", "sparkle"], ["m11", "e-.9", "word", "五"], ["m11", "e-.9", "sparkle"], ["m15", "e-1.2", "word", "二"], ["m15", "e-1.2", "sparkle"], ["m18", "e-.9", "word", "プラス一？"], ["m20", .3, "shake", .4], ["m21", "e-.2", "ask", 2], ["m22", .3, "success"],
    ["n1", .2, "shake", .4], ["n3", .2, "word", "虹！"], ["n3", .3, "sparkle"], ["n4", .2, "sparkle"], ["n6", .2, "gust"], ["n10", .3, "sparkle"], ["n13", .4, "party"],
    ["o1", .2, "ping"], ["o9", .3, "sparkle"], ["o13", .5, "sparkle"],
    // ---- おわり ----
    // まひろの かおが、すこしずつ ほどける。 ときめきの ゲージが のぼっていく（あかりが 帰る ところは、外の けしきを 見せる）
    ["s1", 0, "face", "line"], ["s1", .5, "gauge", 14], ["s3", 0, "gauge", 22], ["s4", 0, "face", "dots"], ["s4", 0, "gauge", 30],
    ["s6", 0, "face", "on"], ["s6", 0, "gauge", 44], ["s7", 0, "gauge", 60], ["s7", 0, "mus", .4], ["s8", 0, "gauge", 70], ["s9", .2, "gauge", 96], ["s9", 0, "mus", .52], ["s9", "e-.6", "rise", 26], ["s10", .2, "ping"], ["s11", 0, "gauge", 99], ["s11", .2, "hum"],
    ["s12", "e+.2", "ov", "off"], ["s13", 0, "memfade", 14], ["s14", "e+.2", "sparkle"], ["s15", 0, "face", "dots"], ["s15", 0, "ov", "face"], ["s15", 0, "mus", .26], ["s16", 0, "face", "on"], ["s17", 0, "gauge", 100], ["s17", "e+.2", "rise", 20], ["s17", "e+2.0", "face", "out"],
    // おまけ：一冊の 本（記録が うかび上がる）
    ["r1", .2, "ping"], ["r3", .3, "scan"], ["r4", .3, "ret", "book"], ["r4", .5, "tag", "book"], ["r4", .5, "hum"], ["r5", .3, "blip"],
    ["r6", .4, "board", "1"], ["r7", .2, "board", "2"], ["r7", .2, "blip"], ["r8", .2, "board", "3"], ["r8", .2, "blip"], ["r9", .2, "board", "4"], ["r9", .2, "blip"],
    ["r10", .4, "ret", "page"], ["r10", .6, "tag", "page"], ["r11", 1.0, "board", "5"], ["r11", 1.0, "ping"], ["r12", .5, "sparkle"], ["r13", 0, "mus", .18],
    ["n99", 0, "mus", .1], ["n99", 4.4, "ov", "off"], ["n99", 5.4, "end"]
];
const END = makeStoryEnd({
    face: FACES, pic: "kk_11", startFace: "line",
    retics: [{k: "book", x: 480, y: 250, r: 72}, {k: "page", x: 694, y: 178, r: 66}],
    tags: [{k: "book", style: "left:12%;top:12%", html: "一冊の 本<b>楽しい時ほど、大惨事！？</b>"}, {k: "page", style: "right:8%;top:12%", html: "つぎの ページ<b>？？？</b>"}],
    gauge: {name: "ときめき", start: 10, color: "linear-gradient(90deg,#ffd0a0,#ff9ac0,#ff6a8a)"},
    board: {head: "今日の 出来事の 記録", rows: [["0001", "草履の店の前", "男の子を 守った", "記録ずみ"], ["0002", "ゲリラ豪雨", "三人で 雨宿り", "記録ずみ"], ["0003", "非常階段", "手を つかんだ", "記録ずみ"], ["0004", "屋上の 暗号", "0・5・2・1", "記録ずみ"], ["次", "プラネタリウム", "？？？", "約束", 1]]}
});
export const kiki = makeStory({
    id: "kiki", title: "危機一髪", icon: "⚡", vp: "kk_", P, env: ENV, nm: NM, nc: NC, fx: FX,
    ask: [{btn: "手を のばす", word: "手を のばせ！"}, {btn: "番号を 打つ", word: "0・5・2・1！"}],
    words: {warp: "ゲリラ豪雨！", warpColor: "#8ac8ff", drop: "あぶない！", success: "ロック解除！", reject: "あと 数センチ！"},
    toast: {start: "⚡ 危機一髪　4Dシートで 楽しい デートの 大事件を たいけん！（約20分）　クライマックスで ボタンを 押そう", end: "⚡ ご乗車 ありがとうございました！ おつかれさま！"},
    bgm: "kiki", accent: "#ffd24a", warpRoll: .4,
    lineColor: {timeslip: "#bcd8ff", tunnel: "#d8ecff", cliff: "#dfeaff"},
    art: {buildModels, buildStage, PEOPLE: ART.PEOPLE},
    fxDyn, dyn: dynModels, end: END
});
