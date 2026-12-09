// ===== スターゲイザー・スカイフォール「ほしぞら てんもんだい」（2026-12-05 の しようを ふっかつ。2026-12-07 に なまえ・きせつ・パターンを ついか）=====
//  ぜんぶ この ゲームの オリジナル（ほかの 会社の アトラクションや ばんぐみの なまえ・せりふは つかわない）。
//   1) まえぶたい：てんもんだいの ロビー。 「はぐるま」を まわすと、 ナレーションの 声が ながれ、 とけいが うごきだす（A ボタン）。
//   2) かんそく エレベーター：のぼる → ちゅうかんの フロアで あかりが ちらつく → てっぺんで とびらが ひらき、 いまの じかんの ほしぞら・ゆうやけ…が ひろがる。
//   3) ワイヤーが ゆるんで… ガクン！ ガクン！ そして さいごの おおきな らっか。 しゃしんは その おちる しゅんかん 1まいだけ。
//  かわる もの：
//   ・いまの じかん（あさ／ひる／ゆうがた／よる）→ けしき・あかり・ナレーション
//   ・きせつ（はる／なつ／あき／ふゆ）→ ロビーの かざり・まどの そと・ふってくる もの（さくら／ひかりの つぶ／おちば／ゆき）・しゃしんの わく
//   ・パターン（10しゅるい。のるたびに ランダム）→ 1〜100かいの どこで とまるか・ガクンの おおきさ・さいごの バウンド（「レベル13で ちらちら」など）
//  声は df-voice.js の 1本道。 いやな いきものは ひとつも でない。
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlash, fxBoom, voiceState} from "./df-voice.js";
import {dropInit, dropPhoto, dropReset, speedLines, confetti} from "./df-x-dropfx.js";
import {dfSeason} from "./df-date.js";
import {ZONES, ATTRACTIONS} from "./df-data.js";
import {TL} from "./df-x-thrill-lines.js";
const sn = Math.sin, cs = Math.cos, PI = Math.PI;

export const TW_NAME = "スターゲイザー・スカイフォール";
export const LB = [7000, 0, 7000];                 // ロビーの ばしょ（ぬけがけ ようの とおい ぶたい）
const CAB_Z = 9.4;                                 // ロビーの エレベーターの ちゅうしん（LB から の z）
// ---- いまの じかん：あさ 5〜10じ／ひる 10〜16じ／ゆうがた 16〜19じ／よる 19〜5じ ----
export const SLOTS = {
    morning: {jp: "あさ", ic: "🌅", fog: [.98, .8, .66], amb: [.78, .7, .66], sun: 1.15, sunc: [1, .82, .62], envk: .9, light: [.7, .7, .3], near: 70, far: 330, lamp: [1, .86, .55], voice: "tw_20", faces: ["😆", "😲"], bg: "#ffe9b8"},
    day: {jp: "ひる", ic: "☀️", fog: [.6, .84, 1], amb: [.66, .7, .82], sun: 1.45, sunc: [1, .94, .82], envk: 1, light: [.4, .9, .4], near: 90, far: 360, lamp: [1, 1, .95], voice: "tw_21", faces: ["🤣", "😱"], bg: "#cdeaff"},
    evening: {jp: "ゆうがた", ic: "🌇", fog: [.98, .5, .36], amb: [.74, .46, .48], sun: .85, sunc: [1, .55, .32], envk: .55, light: [.8, .5, .2], near: 60, far: 320, lamp: [1, .66, .36], voice: "tw_22", faces: ["😍", "😨"], bg: "#ffc8a0"},
    night: {jp: "よる", ic: "🌃", fog: [.02, .035, .13], amb: [.055, .07, .16], sun: .32, sunc: [.5, .62, 1], envk: .03, pmin: .12, light: [.3, .6, .5], near: 80, far: 360, lamp: [.7, .78, 1], voice: "tw_23", faces: ["🥳", "😵"], bg: "#2a2a5a"}
};
export function slotNow(g){ if(g && g._twSlot) return g._twSlot; const h = new Date().getHours(); return h < 5 || h >= 19 ? "night" : h < 10 ? "morning" : h < 16 ? "day" : "evening"; }
ZONES.tower_lobby = {fog: [.12, .07, .12], near: 16, far: 52, amb: [.85, .74, .62], light: [.4, .8, .3]};
ZONES.tower_cur = {fog: [.6, .84, 1], near: 90, far: 360, amb: [.66, .7, .82], light: [.4, .9, .4]};

// ---- せりふ（df-x-thrill-lines.js の tw_*）----
const LINE = (k) => TL[k] || ["nar", "", 3];
const ALL = ["tw_00", "tw_01", "tw_02", "tw_03", "tw_04", "tw_05", "tw_06", "tw_10", "tw_11", "tw_12", "tw_13", "tw_14", "tw_15", "tw_20", "tw_21", "tw_22", "tw_23", "tw_30", "tw_31"];

// ---- きせつ（はる・なつ・あき・ふゆ）：ロビーの かざり・ふってくる もの・まどの そと・しゃしんの わく ----
export const SEA = {
    spring: {jp: "はる", ic: "🌸", tint: [1, .86, .92], k: .2, c1: [1, .72, .82], c2: [1, .92, .95], fall: "petal", bg: "#ffd3e2", ban: "はるの さくら まつり"},
    summer: {jp: "なつ", ic: "🌻", tint: [.84, 1, 1.06], k: .18, c1: [1, .88, .3], c2: [.5, .95, 1], fall: "spark", bg: "#cfeaff", ban: "なつの ほしぞら まつり"},
    autumn: {jp: "あき", ic: "🍁", tint: [1.06, .88, .7], k: .22, c1: [1, .55, .2], c2: [.9, .3, .15], fall: "leaf", bg: "#ffe9a8", ban: "あきの おつきみ"},
    winter: {jp: "ふゆ", ic: "❄️", tint: [.86, .94, 1.08], k: .22, c1: [.9, .97, 1], c2: [.7, .85, 1], fall: "snow", bg: "#e6d8ff", ban: "ふゆの イルミネーション"}
};
// ---- パターン（10しゅるい・のるたびに ランダム）：f1＝ちゅうかんで とまる かい（1〜100）／d1・d2＝ガクンの ふかさ（m）／bn＝さいごの バウンドの たかさ（m）----
export const PAT = [
    {n: "レベル13で ちらちら", f1: 13, d1: 8, d2: 14, bn: 9},
    {n: "ちょうど はんぶんで ストップ", f1: 50, d1: 6, d2: 12, bn: 9},
    {n: "ガクン ガクンと にかい", f1: 33, d1: 12, d2: 22, bn: 11},
    {n: "そうっと ちいさな ガクン", f1: 7, d1: 3, d2: 5, bn: 6},
    {n: "ふいうちの おおきな ガクン", f1: 66, d1: 20, d2: 6, bn: 10},
    {n: "レベル88の ふしぎな ひかり", f1: 88, d1: 10, d2: 16, bn: 8},
    {n: "ふわふわ バウンド", f1: 21, d1: 5, d2: 9, bn: 16},
    {n: "ぜんりょく ドロップ", f1: 40, d1: 16, d2: 26, bn: 12},
    {n: "ひみつの レベル42", f1: 42, d1: 9, d2: 18, bn: 9},
    {n: "ラッキー レベル77", f1: 77, d1: 14, d2: 8, bn: 13}
];
// ---- パターンごとの「かみなり・あらし」の えんしゅつ（PAT と おなじ ならび。2026-12-09）----
//  nb＝てっぺんで ひかる かみなりの かず ／ nf＝らっかの あいだの かず ／ col＝いなずまの いろ ／ q＝ゆれの つよさ ／ dk＝あかりが きえる つよさ
//  bo＝ふいうちの まっくら（びょう）／ aur＝オーロラ ／ conf＝らっかの しゃしんの あとに かみふぶき ／ big＝さいごの 1ぱつが とびきり おおきい
export const FX = [
    {s: "ちらちら らいうん", nb: 3, nf: 2, col: "#dfe8ff", q: .25, dk: .5, bo: 0},
    {s: "はんぶんの いなずま", nb: 5, nf: 3, col: "#cfe0ff", q: .35, dk: .25, bo: 0},
    {s: "ゆれゆれ いなずま", nb: 4, nf: 4, col: "#ffe9b0", q: .8, dk: .3, bo: 0},
    {s: "しずかな ひとつの いなずま", nb: 1, nf: 1, col: "#ffffff", q: .05, dk: 0, bo: 0, big: 1},
    {s: "まっくら ふいうち", nb: 2, nf: 5, col: "#e8d8ff", q: .45, dk: .9, bo: 1.1},
    {s: "オーロラと いなずま", nb: 4, nf: 2, col: "#b8ffe8", q: .2, dk: .2, bo: 0, aur: 1},
    {s: "ふわふわ ひかりの あめ", nb: 3, nf: 3, col: "#ffd8f0", q: .1, dk: .1, bo: 0, conf: 1},
    {s: "ぜんりょく あらし", nb: 9, nf: 7, col: "#ffffff", q: 1, dk: .65, bo: .9, big: 1},
    {s: "ひみつの あおい いなずま", nb: 6, nf: 3, col: "#9ad0ff", q: .45, dk: .4, bo: 1.0, aur: 1},
    {s: "ラッキー ゴールドの いなずま", nb: 5, nf: 5, col: "#ffe27a", q: .5, dk: .2, bo: 0, conf: 1, big: 1}
];
export const floorOf = (y, a) => clamp(Math.round((y - a.y0) / (a.H - a.y0) * 99 + 1), 1, 100);   // 1〜100かい
export function pickPat(g){ const sv = g.sv || {}, last = sv.twPat; let k = Math.floor(Math.random() * PAT.length); if(k === last) k = (k + 1 + Math.floor(Math.random() * (PAT.length - 1))) % PAT.length; if(g._twPat != null) k = g._twPat | 0; sv.twPat = k; return k; }

// ---- エレベーターの じかんわり（E＝のりこんでからの びょう）----
export const TM = {rise1: 1.6, stop1: 6.6, go2: 9.4, top: 15.4, open: 16.2, view: 17.3, warn: 22.2, close: 23.2, d1: 25.6, d2: 27.8, shout: 28.4, fall: 30.4, photo: 31.3, land: 33.3, bounce: 34.6, rest: 35.8, open2: 36.3, bye: 36.8, again: 41.5, end: 43.6};
// ---- ドア：しまるのは「のりこみ」「レベルの ちらちら」「らっかの まえの ガクン」の みじかい 3かい だけ（それぞれ 2〜3びょう）。ほかは ずっと あいている（しゃしんも あいた まま）----
export const DOOR_SHUT = [[-1, 2.4], [6.5, 8.7], [TM.close, TM.close + 2.2]];
export function doorOpen(E){
    let c = 0; for(const [s0, e0] of DOOR_SHUT){ c = Math.max(c, clamp((E - s0) / .45, 0, 1) - clamp((E - e0) / .45, 0, 1)); }
    return clamp(1 - c, 0, 1);
}
const rs = (s) => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ===================================================================================
//  モデル
// ===================================================================================
export function buildTower(K){
    const {box: box0, cyl, sph} = K.h, M = (n, blend) => { const m = K.h.model("tw_" + n); if(blend){ m.blend = true; m.tint = [1, 1, 1, .9]; } return m.prims; };
    // ボックスは「そこの まんなか」が げんてんなので、 ちゅうしんの いちで かける ように する
    const B = (P, x, y, z, w, h, d, c, ry, rx, rz) => { ry = ry || 0; rx = rx || 0; rz = rz || 0; let vx = 0, vy = h / 2, vz = 0, t = vx * cs(rz) - vy * sn(rz); vy = vx * sn(rz) + vy * cs(rz); vx = t; t = vy * cs(rx) - vz * sn(rx); vz = vy * sn(rx) + vz * cs(rx); vy = t; t = vx * cs(ry) + vz * sn(ry); vz = -vx * sn(ry) + vz * cs(ry); vx = t; box0(P, x - vx, y - vy, z - vz, w, h, d, c, ry, rx, rz); };
    // ロビー（x：-9〜13 ／ z：-11〜11 ／ たかさ 7.5）。カメラは (0,1.55,0) から +x（はぐるまの かべ）を みる
    { const P = M("lobby");
        for(let i = -5; i <= 5; i++) for(let j = -5; j <= 5; j++) B(P, 2 + i * 2, -.1, j * 2, 2, .2, 2, (i + j) & 1 ? "#1c1830" : "#ece4d0");
        B(P, 2, .03, 0, 22, .06, 3.4, "#8a1030"); for(const s of [-1, 1]) B(P, 2, .07, s * 1.75, 22, .05, .12, "#e8c050");
        B(P, 13.25, 3.75, 0, .5, 7.5, 22.5, "#2a1f3a"); B(P, -9.25, 3.75, 0, .5, 7.5, 22.5, "#2a1f3a");
        for(const s of [-1, 1]) B(P, 2, 3.75, s * 11.25, 22.5, 7.5, .5, "#2a1f3a");
        B(P, 2, 7.75, 0, 22.5, .5, 22.5, "#1a1428");
        for(let z = -10; z <= 10; z += 2.5){ B(P, 12.9, 1.3, z, .2, 2.2, 2.1, "#4a2438"); B(P, 12.78, 1.3, z, .06, 1.9, 1.8, "#6a3050"); B(P, 12.78, 2.5, z, .08, .12, 2.3, "#e8c050"); }
        for(let x = -8; x <= 12; x += 4){ B(P, x, 7.42, 0, .2, .16, 22, "#c8a040"); } for(let z = -10; z <= 10; z += 4) B(P, 2, 7.42, z, 22, .16, .2, "#c8a040");
        for(const s of [-1, 1]) for(const x of [-5, 5, 9]){ cyl(P, x, 0, s * 8, .5, .6, 7.5, "#ece0b0", 12); cyl(P, x, 0, s * 8, .78, .78, .35, "#d8a830", 12); cyl(P, x, 7.15, s * 8, .78, .78, .35, "#d8a830", 12); }
        for(const s of [-1, 1]) for(let x = 0; x <= 10; x += 2.5){ cyl(P, x, 0, s * 2.1, .06, .1, 1.0, "#d8a830", 8); sph(P, x, 1.05, s * 2.1, .13, "#fff0a0", 1, 6); if(x < 10) B(P, x + 1.25, .8, s * 2.1, 2.5, .07, .07, "#a01030"); }
        // まどの わく（ほしぞら／そらが みえる）
        { const wx = 13, wz = -8; B(P, wx, 1.95, wz, .3, .14, 3.8, "#e8c050"); B(P, wx, 6.05, wz, .3, .14, 3.8, "#e8c050"); for(const s of [-1, 1]) B(P, wx, 4, wz + s * 1.9, .3, 4.2, .14, "#e8c050"); B(P, wx - .05, 4, wz, .05, 3.9, 3.6, "#05060e"); }
        // はぐるまの だい
        cyl(P, 3.6, 0, 0, .9, 1, .15, "#d8a830", 14); cyl(P, 3.6, .1, 0, .22, .34, .85, "#b08a30", 10); B(P, 3.6, .1, 0, .6, .08, .6, "#8a6a20");
        // とけいの かべの あかり
        for(const s of [-1, 1]) for(let z = 3; z <= 10; z += 3.5) sph(P, 12.6, 5.6, s * z, .16, "#fff0a0", 1, 6);
    }
    const mkGear = (P, R, teeth, col, col2, thick, handles) => {
        const m = Math.max(12, Math.round(R * 9)), seg = TAU * R / m * 1.1;
        for(let i = 0; i < m; i++){ const a = i / m * TAU; B(P, 0, cs(a) * R, sn(a) * R, thick, R * .09 + .1, seg, col, 0, a, 0); }
        for(let i = 0; i < teeth; i++){ const a = (i + .5) / teeth * TAU; B(P, 0, cs(a) * (R + R * .06 + .08), sn(a) * (R + R * .06 + .08), thick, R * .16 + .1, TAU * R / teeth * .46, col2, 0, a, 0); }
        for(let k = 0; k < 3; k++) B(P, 0, 0, 0, thick * .55, R * 2 - .2, Math.max(.1, R * .06), col, 0, k * PI / 3, 0);
        sph(P, 0, 0, 0, Math.max(.16, R * .2), col2, 1, 8);
        if(handles) for(let i = 0; i < 8; i++){ const a = i / 8 * TAU; sph(P, 0, cs(a) * R * 1.2, sn(a) * R * 1.2, R * .11, "#fff0a0", 1, 6); B(P, 0, cs(a) * R * 1.1, sn(a) * R * 1.1, thick * .5, R * .2, .06, col, 0, a, 0); }
    };
    mkGear(M("gearG"), 1, 18, "#c89a28", "#f0cc50", .26); mkGear(M("gearB"), 1, 14, "#8a5a2a", "#c08a3a", .26); mkGear(M("gearS"), 1, 12, "#9aa6bc", "#d8e2f4", .26); mkGear(M("wheel"), 1, 10, "#d8a830", "#fff0a0", .22, true);
    { const P = M("face"); B(P, -.04, 0, 0, .08, 2.2, 2.2, "#0c0c18"); const m = 36; for(let i = 0; i < m; i++){ const a = i / m * TAU; B(P, 0, cs(a) * 1.1, sn(a) * 1.1, .14, .16, TAU * 1.1 / m * 1.15, "#e8c050", 0, a, 0); } for(let i = 0; i < 12; i++){ const a = i / 12 * TAU; B(P, .02, cs(a) * .92, sn(a) * .92, .1, .2, .08, "#fff0a0", 0, a, 0); } sph(P, .05, 0, 0, .09, "#fff0a0", 1, 6); }
    { const P = M("hand"); B(P, 0, .5, 0, .07, 1, .09, "#f0e0a0"); B(P, 0, -.12, 0, .07, .24, .14, "#f0e0a0"); }
    // エレベーターの かご（ちゅうしんに カメラ。ドアは +z ほうこう）
    { const P = M("cabin"); const W = 1.7, D = 1.95, Ht = 2.9;
        B(P, 0, -.08, 0, W * 2 + 1, .16, D * 2, "#7a1a30"); B(P, 0, .01, 0, W * 2 - .5, .03, D * 2 - .5, "#b02a48"); B(P, 0, .02, 0, W * 2 - .2, .02, .12, "#e8c050");
        for(const s of [-1, 1]){ B(P, s * (W + .25), Ht / 2, 0, .5, Ht, D * 2, "#3a2218"); B(P, s * (W - .02), 1.5, 0, .05, 1.9, D * 2 - .6, "#5a3424"); B(P, s * (W - .04), 1.0, 0, .08, .08, D * 2 - .5, "#e8c050"); B(P, s * (W - .04), 2.15, 0, .06, .1, D * 2 - .5, "#e8c050"); }
        B(P, 0, Ht / 2, -D - .1, W * 2 + 1, Ht, .3, "#3a2218"); B(P, 0, 1.5, -D + .06, W * 2 - .4, 1.9, .05, "#5a3424"); B(P, 0, 1.05, -D + .02, W * 2 - .4, .09, .08, "#e8c050");
        B(P, 0, Ht + .1, 0, W * 2 + 1, .25, D * 2, "#2a1810"); B(P, 0, Ht - .02, 0, 1.6, .06, 1.6, "#fff6d0"); for(const s of [-1, 1]){ B(P, s * 1.0, Ht - .02, 0, .1, .05, 1.6, "#e8c050"); B(P, 0, Ht - .02, s * 1.0, 1.6, .05, .1, "#e8c050"); }
        B(P, 0, Ht - .22, D - .12, W * 2, .38, .24, "#1a1220"); for(let i = 0; i < 9; i++) B(P, (i - 4) * .3, Ht - .22, D - .22, .14, .12, .05, i === 4 ? "#ff5a5a" : "#6a5a3a");
        B(P, W - .12, 1.2, D - .6, .12, .9, .3, "#c8a030"); for(let i = 0; i < 4; i++) sph(P, W - .2, .9 + i * .2, D - .6, .05, i === 3 ? "#ff6a6a" : "#fff0a0", 1, 5);
        for(const s of [-1, 1]){ B(P, s * (W + .1), Ht / 2, D, .5, Ht, .4, "#e8c050"); } B(P, 0, Ht + .02, D, W * 2 + .6, .3, .4, "#e8c050"); }
    { const P = M("door"); B(P, 0, 1.4, 0, 1.75, 2.8, .12, "#3a2218"); B(P, 0, 1.4, .07, 1.5, 2.55, .04, "#5a3424"); B(P, 0, 1.4, .1, 1.2, 2.2, .03, "#c8a030"); B(P, 0, 1.4, .115, 1.1, 2.1, .03, "#3a2218"); B(P, 0, 2.2, .135, .5, .5, .03, "#e8c050"); for(const s of [-1, 1]) B(P, s * .8, 1.4, .1, .06, 2.7, .08, "#e8c050"); }
}

// ===================================================================================
//  じかん・たかさ
// ===================================================================================
export function yAt(E, a, P){
    P = P || PAT[0];
    const H = a.H - .5, y0 = a.y0, Hm = y0 + (H - y0) * (P.f1 - 1) / 99;
    if(E < TM.rise1) return y0;
    if(E < TM.stop1) return lerp(y0, Hm, ease((E - TM.rise1) / (TM.stop1 - TM.rise1)));
    if(E < TM.go2) return Hm + .06 * sn(E * 21);
    if(E < TM.top) return lerp(Hm, H, ease((E - TM.go2) / (TM.top - TM.go2)));
    const shape = (u, depth) => u < .55 ? depth * Math.pow(u / .55, 2) : depth * (1 - ease((u - .55) / .45));
    if(E < TM.d1) return H + .05 * sn(E * 3.3) * (E > TM.warn ? 1.6 : .6);
    if(E < TM.d1 + 1.6) return H - shape((E - TM.d1) / 1.6, P.d1);
    if(E < TM.d2) return H;
    if(E < TM.d2 + 1.8) return H - shape((E - TM.d2) / 1.8, P.d2);
    if(E < TM.fall - .8) return H;
    if(E < TM.fall) return H + .9 * ease((E - (TM.fall - .8)) / .8);   // ちょっと のぼる（ためる）
    const Hf = H + .9, F = 1.7, hF = Hf - 6 - y0, g = 2 * hF / (F * F);
    if(E < TM.fall + F){ const u = E - TM.fall; return Hf - .5 * g * u * u; }
    if(E < TM.land) return lerp(y0 + 6, y0, 1 - Math.pow(1 - (E - TM.fall - F) / (TM.land - TM.fall - F), 2));
    if(E < TM.bounce) return lerp(y0, y0 + P.bn, 1 - Math.pow(1 - (E - TM.land) / (TM.bounce - TM.land), 2));
    if(E < TM.rest){ const u = (E - TM.bounce) / (TM.rest - TM.bounce); return lerp(y0 + P.bn, y0, u * u); }
    return y0 + Math.max(0, .35 * Math.exp(-(E - TM.rest) * 5)) * Math.abs(sn((E - TM.rest) * 20));
}
export const fallSpeed = (a) => { const H = a.H - .5 + .9, hF = H - 6 - a.y0, F = 1.7; return 2 * hF / (F * F) * F; };   // さいごの らっかの さいだい そくど（m/s）

// ===================================================================================
//  ライド本体
// ===================================================================================
function setSlotEnv(R){
    const S = SLOTS[R.slot], Z = ZONES.tower_cur; Z.fog = S.fog.slice(); Z.amb = S.amb.slice(); Z.light = S.light.slice(); Z.sun = S.sun; Z.sunc = S.sunc; Z.envk = S.envk; Z.pmin = S.pmin; Z.near = S.near; Z.far = S.far;
    const Q = SEA[R.sea || "autumn"]; for(let i = 0; i < 3; i++){ Z.fog[i] = clamp(Z.fog[i] * (1 - Q.k) + Z.fog[i] * Q.tint[i] * Q.k, 0, 1); Z.amb[i] = clamp(Z.amb[i] * (1 - Q.k * .6) + Z.amb[i] * Q.tint[i] * Q.k * .6, 0, 1); }   // きせつの いろあい
}
function say(g, R, key, extra){ const L = LINE(key); R.said.push(key); speak(g, R, key, L[0], L[1], L[2], false, Object.assign({keep: true}, extra || {})); }
function laneIdle(){ const v = voiceState(); return !v.cur && v.queued.length === 0; }

export const tower = {
    build(K){ buildTower(K); },
    init(g, R, a){
        const slot = R.slot = slotNow(g); R.sea = dfSeason(g); R.pat = pickPat(g); R.P = PAT[R.pat]; R.tw = {slot, sea: R.sea, pat: R.pat, y: a.y0, ph: "lobby", turns: 0, photo: 0, E: -1};
        R.ph = "lobby"; R.turns = 0; R.canTurn = false; R.canT = 0; R.gA = 0; R.gTgt = 0; R.gV = 0; R.vq = []; R.said = []; R.F = {}; R.pa = true; R.tl = 0; R.rings = []; R.tw0 = -1; R.e0 = -1; R.fw = []; R.done = false;
        R.A.env = "tower_lobby"; R.A.music = "tower"; R.skipReq = false; R.bolt = null; R.thq = []; R.flick = 0; R.shk = 0; R.fov = 74; R.hand = 0; R.light = 0;
        stopVoices(R); preloadVoices(ALL.filter((k) => !/^tw_2/.test(k) || k === SLOTS[slot].voice));
        bodyOn("tower", true); const r = root(); clearRoot();
        R.h = {top: el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(11px,min(2.6vw,3.8vh),17px)"), hint: el("div", "xh xhint", "", "left:10px;bottom:46px;font-size:clamp(10px,2.4vw,14px);max-width:calc(100vw - 20px)"), fl: el("div", "xh xfl", "", "right:12px;top:94px;font-size:clamp(12px,3vw,20px);text-align:right")};
        R.h.skip = el("div", "xbtn xsk", "⏩ ナレーションを とばす（🎫" + (g.unlimited() ? "むりょう" : "1000") + "）", "right:12px;top:136px;width:auto;padding:6px 14px;font-size:clamp(13px,2.8vw,17px);height:auto");
        { const tk = () => { if(!R.skipReq && g.useTicket(() => (R.ph === "lobby" || R.ph === "walk") && !R.skipReq)) R.skipReq = true; }; R.h.skip.addEventListener("click", tk); R.h.skip.addEventListener("touchstart", (e) => { tk(); e.preventDefault(); }, {passive: false}); }
        r.appendChild(R.h.top); r.appendChild(R.h.hint); r.appendChild(R.h.fl); r.appendChild(R.h.skip);
        dropInit(r, R);
        const blk = document.createElement("div"); blk.style.cssText = "position:absolute;inset:0;background:#000;opacity:1;pointer-events:none;z-index:3"; r.appendChild(blk); R.h.blk = blk;
        const vg = document.createElement("div"); vg.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse 70% 80% at 50% 52%,rgba(0,0,0,0) 55%,rgba(30,10,0,.55) 100%)"; r.appendChild(vg);
        g.lookYaw = 0; g.lookPitch = 0;
        g.ui.toast("🔭 ほしぞら てんもんだい（" + SEA[R.sea].ic + SEA[R.sea].jp + "）へ ようこそ。 はぐるまを まわして みよう！", 3600);
    },
    update(g, R, dt, inp){
        const a = R.a, T = R.t;
        if(R.done){ if(T > R.doneT + 1.2) g.endRide(true, true); return; }
        const press = !!inp.act && !R.pa; R.pa = !!inp.act;
        if(!laneIdle()) R.tl = T;
        if(R.ph === "lobby" || R.ph === "walk") lobbyStep(g, R, a, dt, T, press);
        else carStep(g, R, a, dt, T);
        // ---- よごれた ひかり・ゆれ ----
        R.shk = Math.max(0, R.shk - dt * 1.4); R.flick = Math.max(0, R.flick - dt * 2); R.light = Math.max(0, R.light - dt * 1.6);
        capShow(R, g); hudTick(g, R, a);
    },
    camera(g, R){
        const pf = (typeof window !== "undefined" && window.innerWidth < window.innerHeight) ? 1.3 : 1;   // たて画面は 画角を ひろげる
        const a = R.a, T = R.t, sh = R.shk * .06 + .002, jr = () => (Math.random() - .5) * sh;
        if(R.ph === "lobby" || R.ph === "walk"){
            const w = R.tw0 >= 0 ? T - R.tw0 : -1;
            let x = 0, z = 0, yaw = PI / 2;
            if(w >= 0){ const k1 = ease(w / 1.2), k2 = ease((w - 1.2) / 2.6), k3 = ease((w - 3.9) / 1.0); yaw = lerp(PI / 2, 0, k1); z = lerp(0, CAB_Z - .1, k2); yaw = k3 > 0 ? lerp(0, PI, k3) : yaw; }
            const bob = w >= 1.2 && w < 3.8 ? .05 * sn(w * 9) : 0, sway = .018 * sn(g.t * .6);
            return {eye: [LB[0] + x + jr() * 3, 1.55 + bob + jr() * 2, LB[2] + z], yaw: yaw + sway + g.lookYaw, pitch: g.lookPitch + (R.turns === 0 && w < 0 ? -.02 : 0), roll: jr() * .5, fov: (74 + R.light * 4) * pf};
        }
        const E = T - R.e0, y = yAt(E, a, R.P), vy = (yAt(E + .04, a, R.P) - yAt(E - .04, a, R.P)) / .08, k = clamp(-vy / (fallSpeed(a) * .85), 0, 1);
        const top = clamp((E - TM.open) / 1.5, 0, 1) * (1 - clamp((E - TM.close) / 1.2, 0, 1)), pan = top > 0 ? sn((E - TM.open) * .55) * .36 * top : 0;
        const shk = R.shk * .09 + k * .07 + (E > TM.warn && E < TM.close ? .02 : 0) + .002;
        return {eye: [a.c[0] + (Math.random() - .5) * shk, y + 1.38 + (Math.random() - .5) * shk * .8, a.c[1] + 4.4], yaw: pan + g.lookYaw + (Math.random() - .5) * shk * .5, pitch: g.lookPitch - .1 * top - k * .08, roll: (Math.random() - .5) * shk * 1.2 + k * .04 * sn(E * 33), fov: (74 + k * 26 + (E > TM.fall - .8 && E < TM.fall ? -3 : 0)) * pf};
    },
    dyn(g, R, D){ towerDyn(g, R, D); },
    hud(R){ return TW_NAME + "  ほしぞら てんもんだい" + (R && R.slot ? "（" + SEA[R.sea].jp + "・" + SLOTS[R.slot].jp + "）" : ""); },
    end(g, R){ dropReset(R); stopVoices(R); capHide(); clearRoot(); bodyOn("tower", false); }
};

// ---------------------------------------------------------------------------------
//  まえぶたい（ロビー）
// ---------------------------------------------------------------------------------
function turnGear(g, R){
    R.turns++; R.tw.turns = R.turns; R.canTurn = false; R.gTgt += PI / 2; R.gV += 7; R.hand += 1; R.light = 1; R.shk = Math.max(R.shk, .5);
    g.sfx("clack"); g.sfx("door"); g.sfx("sparkle"); fxFlash(.38, "#ffe9a0"); fxBoom(R.turns === 1 ? "ガチャン！" : "ゴゴゴゴ…！", 1.2);
    R.rings.push({t: g.t}); confetti(R, ["✨", "⭐", "🎊", "✨"], 26, "burst");
    if(R.turns === 1){ R.vq = ["tw_02", "tw_03", "tw_04", "tw_05"]; R.F.story = R.t; }
    else if(R.turns === 2){ R.vq = ["tw_06"]; g.sfx("bell"); setTimeout(() => { try{ g.sfx("bell"); }catch(_e){} }, 360); setTimeout(() => { try{ g.sfx("bell"); }catch(_e){} }, 760); }
}
function lobbyStep(g, R, a, dt, T, press){
    // ---- はぐるまの かいてん（ばねで ぐるっと）----
    R.gV += (R.gTgt - R.gA) * 26 * dt; R.gV *= Math.pow(.0009, dt); R.gA += R.gV * dt;
    // ---- ナレーションを とばす（時短チケット）：声を とめて、そのまま エレベーターへ ----
    if(R.skipReq && R.ph !== "car"){ R.skipReq = false; stopVoices(R); capHide(); R.turns = 2; R.tw.turns = 2; g.sfx("door"); fxFlash(.5, "#ffe9a0"); startCar(g, R, a); return; }
    // ---- ナレーション ----
    if(!R.F.s0 && T >= 1.2){ R.F.s0 = 1; say(g, R, "tw_00"); }
    if(R.F.s0 && !R.F.s1 && T > R.tl + .4 && laneIdle()){ R.F.s1 = 1; say(g, R, "tw_01"); R.canTurn = true; R.canT = T; g.sfx("bell"); }
    if(R.vq.length && T > R.tl + .35 && laneIdle()){ const k = R.vq.shift(); say(g, R, k); if(k === "tw_05"){ R.canTurn = true; R.canT = T; g.sfx("bell"); } if(k === "tw_06"){ R.tw0 = T; R.ph = "walk"; R.tw.ph = "walk"; } }
    if(R.canTurn && R.turns < 2 && (press || R.auto || T - R.canT > 7.5)) turnGear(g, R);
    // ---- いろいろな こうか ----
    const w = R.tw0 >= 0 ? T - R.tw0 : -1;
    if(w >= 0){
        if(!R.F.o1 && w >= .5){ R.F.o1 = 1; g.sfx("door"); fxFlash(.25, "#ffe9a0"); }
        if(!R.F.o2 && w >= 4.2){ R.F.o2 = 1; g.sfx("door"); g.sfx("bell"); }
        if(!R.F.o3 && w >= 5.7){ R.F.o3 = 1; g.sfx("rumble"); }
        if(w >= 6.3 && laneIdle()){ startCar(g, R, a); return; }
        if(w >= 12) startCar(g, R, a);
    }
    if(R.F.story && T - R.F.story < 3 && Math.random() < dt * 6) R.flick = .6;     // はなしの さいしょは あかりが ちらつく
    // まくの ふぇーど
    const b = w >= 5.0 ? clamp((w - 5.0) / .7, 0, 1) : T < 1.4 ? 1 - T / 1.4 : Math.max(0, R.flick * .5);
    R.h.blk.style.opacity = String(b);
}
// かみなりの よてい：てっぺんの けしき（あいだ）と らっかの あいだ。パターンごとに かず・いろ・つよさが ちがう
function planBolts(R){
    const F = FX[R.pat] || FX[0], r = rs(R.pat * 977 + 13), out = [];
    const mk = (t, big) => out.push({t, az: (r() - .5) * 2.2, el: .35 + r() * .35, big: !!big, k: .75 + r() * .25});
    const w1 = [TM.open + .9, TM.warn + 1.2], w2 = [TM.fall - .5, TM.fall + 1.9];
    for(let i = 0; i < F.nb; i++) mk(w1[0] + (w1[1] - w1[0]) * ((i + .2 + r() * .6) / F.nb), false);
    for(let i = 0; i < F.nf; i++) mk(w2[0] + (w2[1] - w2[0]) * ((i + .2 + r() * .6) / F.nf), false);
    if(F.big) out.push({t: TM.fall + .3, az: 0, el: .5, big: true, k: 1});
    out.sort((x, y) => x.t - y.t); return out;
}
function doBolt(g, R, b, F){
    R.bolt = {t: g.t, az: b.az, el: b.el, col: F.col, big: b.big, seed: Math.floor(b.t * 100) + R.pat};
    const col = F.col; fxFlash(b.big ? .95 : .5 + .3 * b.k, col); g.sfx("crash"); R.shk = Math.max(R.shk, (b.big ? .9 : .45) * (.6 + F.q * .6)); R.light = 1;
    if(Math.random() < .6) fxBoom(b.big ? "ピカッ！！ ドーン！！" : "ピカッ！", b.big ? 1.6 : 1.0);
    R.thq.push(g.t + (b.big ? .15 : .35));
    if(F.dk > 0 && Math.random() < F.dk) R.flick = Math.max(R.flick, .35 + F.dk * .6);
}
function startCar(g, R, a){
    R.bq = planBolts(R); R.bi = 0; R.thq = []; R.bolt = null; if(R.h && R.h.skip) R.h.skip.style.display = "none";
    R.ph = "car"; R.tw.ph = "car"; R.e0 = R.t; R.E = 0; R.A.env = "tower_cur"; setSlotEnv(R); R.F = {}; R.vq = []; R.pa = true; g.lookYaw = 0; g.lookPitch = 0; R.shk = .6;
    preloadVoices([]); g.ui.toast("🛗 ほしぞら てんもんだい ごじょうしゃ ありがとう ございます", 2600);
}

// ---------------------------------------------------------------------------------
//  エレベーター（のぼる → けしき → ガクン → らっか）
// ---------------------------------------------------------------------------------
function carStep(g, R, a, dt, T){
    const E = R.E = T - R.e0, F = R.F, S = SLOTS[R.slot]; R.tw.E = E; R.tw.y = yAt(E, a, R.P);
    setSlotEnv(R);
    const at = (t, key, fn) => { if(!F[key] && E >= t){ F[key] = 1; fn(); } };
    at(.7, "v10", () => say(g, R, "tw_10"));
    at(TM.rise1, "r1", () => { g.sfx("start"); g.sfx("rumble"); R.shk = .5; });
    at(TM.stop1, "s1", () => { g.sfx("bell"); g.sfx("door"); R.shk = .6; });
    at(TM.stop1 + .3, "s1b", () => { R.flick = 1; fxBoom("🛗 " + R.P.f1 + "かい… ?", 1.4); g.ui.toast("🛗 レベル " + R.P.f1 + "：" + R.P.n, 2600); });
    at(7.0, "v11", () => say(g, R, "tw_11"));
    at(TM.go2, "r2", () => { g.sfx("door"); g.sfx("rumble"); R.shk = .5; });
    at(TM.top, "tp", () => { g.sfx("bell"); R.shk = .7; fxFlash(.2, "#fff6d0"); });
    at(TM.open, "op", () => { g.sfx("door"); g.sfx("sparkle"); fxFlash(.6, S.bg); });
    at(TM.view, "vv", () => { say(g, R, S.voice); g.sfx("sparkle"); fxBoom(S.ic + " " + S.jp + "の ほしぞら てんもんだい！", 1.8); });
    at(TM.warn, "v12", () => { say(g, R, "tw_12"); g.sfx("alarm"); R.flick = 1; });
    at(TM.close, "cl", () => { g.sfx("door"); g.sfx("alarm"); R.shk = .6; });
    at(TM.close + 2.2, "cl2", () => { g.sfx("door"); fxFlash(.5, "#ffffff"); R.shk = .5; });   // ドアは すぐ あく（ここから しゃしんまで ずっと あいている）
    at(TM.stop1 + 2.2, "cl3", () => { g.sfx("door"); fxFlash(.3, "#ffe9a0"); });
    { const FXc = FX[R.pat] || FX[0];
      at(TM.open + .3, "fxn", () => { g.ui.toast("⚡ " + FXc.s, 2400); });
      if(FXc.bo) at(TM.warn - 1.7, "bo", () => { R.blackUntil = E + FXc.bo; g.sfx("alarm"); });
      if(FXc.conf) at(TM.photo + .3, "cf", () => confetti(R, ["✨", "⭐", "💫", "🌟"], 46));
      while(R.bi < R.bq.length && E >= R.bq[R.bi].t){ doBolt(g, R, R.bq[R.bi++], FXc); }
      while(R.thq.length && g.t >= R.thq[0]){ R.thq.shift(); g.sfx("rumble"); if(Math.random() < .5) fxBoom("ゴロゴロ…！", 1.2); }
      if(FXc.q > .3 && E > TM.open && E < TM.warn && Math.random() < dt * FXc.q * 1.1){ R.shk = Math.max(R.shk, .3 + FXc.q * .25); } }
    for(const [t, k] of [[TM.d1, "d1"], [TM.d2, "d2"]]) at(t, k, () => { g.sfx("drop"); g.sfx("crash"); R.shk = 1.2; fxFlash(.5, "#ffffff"); fxBoom(k === "d1" ? "ガクン！" : "ガクン！！", 1.0); });
    at(TM.shout, "v30", () => { say(g, R, "tw_30"); });
    at(TM.fall - .6, "wk", () => { g.sfx("alarm"); R.flick = 1; });
    at(TM.fall, "fl", () => { g.sfx("drop"); g.sfx("whoosh"); R.shk = .8; });
    at(TM.fall + .25, "v13", () => say(g, R, "tw_13", {pri: 0}));
    at(TM.photo, "ph", () => { R.tw.photo++; g.sfx("shutter"); const sp = Math.round(fallSpeed(a) * 3.6); dropPhoto(R, {title: TW_NAME + "　" + SEA[R.sea].ic + SEA[R.sea].jp + "・" + S.jp + "の ドロップ ショット！", sub: sp + " km/h　パターン " + (R.pat + 1) + "/10「" + R.P.n + "」", seed: (R.slot === "night" ? 3 : R.slot === "day" ? 1 : R.slot === "evening" ? 2 : 0) + 5 * Math.floor(Math.random() * 3), faces: S.faces, bg: SEA[R.sea].bg || S.bg, hold: 5200, flashFn: fxFlash}); });
    at(TM.photo + .4, "v14", () => say(g, R, "tw_14"));
    at(TM.fall + 1.7, "lnd", () => { g.sfx("crash"); R.shk = 1.4; fxFlash(.6, "#ffffff"); fxBoom("ドスン！", 1.1); });
    at(TM.bounce, "bn", () => { g.sfx("boing"); R.shk = .6; });
    at(TM.rest, "rt", () => { g.sfx("crash"); R.shk = 1; });
    at(TM.open2, "o2", () => { g.sfx("door"); g.sfx("bell"); g.sfx("cheer"); fxFlash(.5, "#fff6d0"); confetti(R, ["🎉", "✨", "🎊", "⭐"], 40); });
    at(TM.bye, "v15", () => say(g, R, "tw_15"));
    at(TM.again, "v31", () => say(g, R, "tw_31"));
    // ---- はなび（てっぺんの けしき）----
    if(E >= TM.view && E < TM.warn + 1.5){ const n = Math.floor((E - TM.view) / .85); if(n !== F.fwn){ F.fwn = n; const r = rs(n * 97 + 5); const az = (r() - .5) * 1.6, el = .1 + r() * .35, c = [[1, .8, .3], [1, .4, .7], [.4, .9, 1], [.7, .6, 1], [.6, 1, .6]][Math.floor(r() * 5)]; R.fw.push({t: g.t, az, el, c, rad: 120 + r() * 60}); g.sfx(n % 2 ? "pop" : "sparkle"); } if(R.fw.length > 8) R.fw.shift(); }
    // ---- スピードせん・しんぞう ----
    const vy = (yAt(E + .04, a, R.P) - yAt(E - .04, a, R.P)) / .08, k = clamp(-vy / (fallSpeed(a) * .85), 0, 1), kup = clamp(vy / 9, 0, 1);
    speedLines(R, Math.max(k, kup * .35), k > .1 ? "rgba(255,255,255,.75)" : "rgba(255,226,150,.6)");
    if(E > TM.rise1 && E < TM.stop1 - .4 && (E * 2 | 0) !== F.rb){ F.rb = E * 2 | 0; if((E * 2 | 0) % 3 === 0) g.sfx("rumble"); }
    // ---- まくの ふぇーど・ちらつき ----
    let b = E < .9 ? 1 - E / .9 : 0;
    const fk = (E > TM.stop1 + .2 && E < TM.go2 + .2) ? .8 : (E > TM.warn && E < TM.close + 1.2) ? .75 : (E > TM.fall - .7 && E < TM.fall) ? 1 : 0;
    if(fk > 0) b = Math.max(b, Math.abs(sn(E * 19 + sn(E * 7) * 3)) > .62 ? fk : 0);
    if(R.flick > 0) b = Math.max(b, Math.random() < .5 ? R.flick * .8 : 0);
    if(R.blackUntil && E < R.blackUntil) b = 1;   // ふいうちの まっくら
    if(E >= TM.end - .8) b = Math.max(b, clamp((E - (TM.end - .8)) / .7, 0, 1));
    R.h.blk.style.opacity = String(b);
    if(E >= TM.end){ R.done = true; R.doneT = T; dropReset(R); }
}

function hudTick(g, R, a){
    const S = SLOTS[R.slot];
    R.h.top.innerHTML = "<span class='xpill' style='border:2px solid #ffd86a;box-shadow:0 0 14px rgba(255,200,80,.7)'>🔭 ほしぞら てんもんだい　" + SEA[R.sea].ic + SEA[R.sea].jp + " " + S.ic + S.jp + "</span>";
    if(R.ph === "car"){
        const E = R.E, y = yAt(E, a, R.P), fl = floorOf(y, a);
        R.h.fl.innerHTML = "<span class='xpill' style='border:2px solid #ff6a5a;color:#ff9a8a;letter-spacing:.1em'>🛗 " + fl + "かい／100</span>";
        R.h.hint.innerHTML = E > TM.d1 - .5 && E < TM.rest ? "<span class='xpill'>しっかり つかまって…！</span>" : E > TM.open && E < TM.warn ? "<span class='xpill'>まわりを みわたして みよう（ゆびで みまわせる）</span>" : "";
    } else {
        R.h.fl.innerHTML = "<span class='xpill'>" + (R.turns >= 2 ? "⚙️⚙️" : R.turns === 1 ? "⚙️▫️" : "▫️▫️") + "</span>";
        R.h.hint.innerHTML = R.canTurn ? "<span class='xpill' style='border-color:#ffd86a;animation:none'>⚙️ A ボタン：はぐるまを まわす！（" + (R.turns + 1) + "/2）</span>" : R.turns >= 2 ? "" : "<span class='xpill'>…ナレーションを きこう</span>";
    }
}

// ===================================================================================
//  うごく もの（dyn）
// ===================================================================================
const glow = (D, p, w, c, al, h) => D.push({s: "glow", x: p[0], y: p[1], z: p[2], w, h: h || w, c, a: al});
const mdl = (D, m, x, y, z, yaw, sc, rx) => D.push({m, x, y, z, yaw: yaw || 0, rx: rx || 0, sx: sc, sy: sc, sz: sc});
const dirP = (E, a, e, rad) => [E[0] + rad * sn(a) * cs(e), E[1] + rad * sn(e), E[2] + rad * cs(a) * cs(e)];
const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];


// ---- きせつの ふってくる もの・かざり（ロビーでも そとでも）----
function seaFall(D, cx, cy, cz, rx, rz, h, n, R, T, wide){
    const Q = SEA[R.sea || "autumn"];
    for(let i = 0; i < n; i++){
        const rr = rs(i * 29 + 5), sp = Q.fall === "snow" ? .35 : Q.fall === "leaf" ? .5 : Q.fall === "petal" ? .4 : .22, ph = (rr() + T * sp * (.6 + rr() * .6) / h * 2) % 1;
        const up = Q.fall === "spark" ? ph : 1 - ph;
        const x = cx + (rr() - .5) * 2 * rx + sn(T * (.7 + rr()) + i) * (Q.fall === "snow" ? .4 : 1.2), z = cz + (rr() - .5) * 2 * rz + cs(T * (.6 + rr()) + i) * .8, y = cy + up * h;
        const c = rr() > .5 ? Q.c1 : Q.c2, sz = (Q.fall === "snow" ? .16 : Q.fall === "spark" ? .14 : .26) * (wide ? 6 : 1) * (.7 + rr() * .6);
        glow(D, [x, y, z], sz, c, (Q.fall === "spark" ? .5 + .5 * sn(T * 4 + i) : .85) * (wide ? .8 : 1), sz);
    }
}
function seaLobby(D, X, Z, R, T){
    const Q = SEA[R.sea || "autumn"];
    seaFall(D, X + 2, 0, Z, 9, 9, 7, 46, R, T, false);
    // かべの かざり（きせつの いろの あかりの おび）
    for(let i = 0; i < 14; i++){ const z = -10 + i * 20 / 13, c = i % 2 ? Q.c1 : Q.c2; glow(D, [X + 12.6, 6.9, Z + z], 1.0, c, .8 + .2 * sn(T * 3 + i), 1.0); glow(D, [X - 8.6, 6.9, Z + z], .9, c, .6, .9); }
    for(const s of [-1, 1]) for(let k = 0; k < 6; k++) glow(D, [X + 2 + (k - 2.5) * 3.4, 6.9 + sn(k + T) * .1, Z + s * 10.5], .9, k % 2 ? Q.c1 : Q.c2, .75, .9);
}
function seaOutside(D, eye, R, T){ seaFall(D, eye[0], eye[1] - 6, eye[2], 14, 14, 16, 40, R, T, true); }

function carDyn(D, px, py, pz, yaw, open, S, flick, g){
    mdl(D, "tw_cabin", px, py, pz, yaw, 1);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for(const sg of [-1, 1]){ const lx = sg * (.875 + open * 1.0), lz = 1.9; D.push({m: "tw_door", x: px + lx * c + lz * s, y: py, z: pz - lx * s + lz * c, yaw: yaw + PI, sx: 1, sy: 1, sz: 1}); }
    const la = flick ? .25 : 1, col = S.lamp;
    glow(D, [px, py + 2.7, pz], 3.2, col, .75 * la, 3.2); glow(D, [px, py + 2.4, pz], 6, col, .22 * la, 4);
    for(const sg of [-1, 1]){ const lx = sg * 1.5, lz = -.4; glow(D, [px + lx * c + lz * s, py + 1.6, pz - lx * s + lz * c], 1.1, mix3(col, [1, .8, .4], .5), .5 * la, 1.4); }
}

function towerDyn(g, R, D){
    if(R.ph === "car") carScene(g, R, D); else lobbyScene(g, R, D);
}
function lobbyScene(g, R, D){
    const T = g.t, X = LB[0], Z = LB[2], S = SLOTS[R.slot], tr = R.t, r = rs(7);
    mdl(D, "tw_lobby", X, 0, Z, 0, 1);
    const A = R.gA + tr * .05;
    // ---- はぐるま（じぶんで まわす ものと、かべの おおきな はぐるま）----
    D.push({m: "tw_wheel", x: X + 3.6, y: 1.5, z: Z, yaw: 0, rx: A, sx: .95, sy: .95, sz: .95});
    glow(D, [X + 3.3, 1.5, Z], 2.8, [1, .85, .4], .28 + R.light * .5, 2.8);
    const GR = [[3.2, -3.8, 3.7, "tw_gearG", .5], [2.4, 1.2, 2.7, "tw_gearB", -.67], [1.5, 3.2, 5.7, "tw_gearS", 1.1], [2.0, -6.2, 5.8, "tw_gearB", -.8], [1.1, 6.6, 1.3, "tw_gearG", -1.3], [1.7, -.8, 6.2, "tw_gearS", -.45]];
    for(const [rad, z, y, m, k] of GR) D.push({m, x: X + 12.1, y, z: Z + z, yaw: 0, rx: A * k + (k > 0 ? 0 : .2), sx: rad, sy: rad, sz: rad});
    // ---- おおきな とけい ----
    const cy = 6.3, cz = 0, cr = 1.7, hr = (R.hand * PI / 3) * 1.0 + sn(T * 1.5) * .01;
    D.push({m: "tw_face", x: X + 12.55, y: cy, z: Z + cz, yaw: 0, rx: 0, sx: cr, sy: cr, sz: cr});
    D.push({m: "tw_hand", x: X + 12.4, y: cy, z: Z + cz, yaw: 0, rx: -(hr * 12 + PI * .0) * 1 + PI * 0, sx: cr * .98, sy: cr * .98, sz: cr * .98});
    D.push({m: "tw_hand", x: X + 12.38, y: cy, z: Z + cz, yaw: 0, rx: -(hr + PI * .12), sx: cr * .66, sy: cr * .66, sz: cr * .66});
    glow(D, [X + 12.3, cy, Z + cz], 5.4, [1, .85, .45], .14 + .08 * sn(T * 2), 5.4);
    // ---- シャンデリア・あかり ----
    for(const [x, z] of [[1.5, -5], [4, 0], [1.5, 5], [8, -3.5], [8, 3.5]]){ D.push({m: "gh_chand", x: X + x, y: 5.6, z: Z + z, yaw: T * .2, rx: 0, sx: 1.7, sy: 1.7, sz: 1.7}); glow(D, [X + x, 5.6, Z + z], 5.2, [1, .88, .55], .45 + R.light * .3 + .1 * sn(T * 3 + x), 5.2); }
    for(const s of [-1, 1]) for(let x = -6; x <= 11; x += 3.5) glow(D, [X + x, 3.4, Z + s * 10.6], 1.8, [1, .8, .45], .55 + .15 * sn(T * 2.3 + x), 1.8);
    seaLobby(D, X, Z, R, T);
    // ---- きらきら（ゆっくり のぼる）----
    for(let i = 0; i < 70; i++){ const rr = rs(i * 31 + 3), x = -7 + rr() * 19, z = -9 + rr() * 18, y = (rr() * 7 + T * (.2 + rr() * .4)) % 7.2; glow(D, [X + x, .2 + y, Z + z], .22 + rr() * .2, rr() > .5 ? [1, .85, .4] : [1, .95, .8], .5 + .4 * sn(T * 4 + i), .22 + rr() * .2); }
    // ---- まど：いまの じかんの そら ----
    { const wx = X + 12.9, wz = Z - 8, sky = S.fog;
        glow(D, [wx - .2, 4, wz], 3.8, mix3(sky, [1, 1, 1], R.slot === "night" ? 0 : .25), .5, 4.2);
        if(R.slot === "night"){ for(let i = 0; i < 24; i++){ const rr = rs(i * 13 + 1); glow(D, [wx - .3, 2.3 + rr() * 3.4, wz - 1.6 + rr() * 3.2], .18 + rr() * .16, [1, .95, .8], .5 + .5 * sn(T * 3 + i), .2); } glow(D, [wx - .3, 5.2, wz + 1], .8, [1, 1, .85], .9, .8); }
        else { glow(D, [wx - .3, R.slot === "evening" ? 2.8 : 5, wz + (R.slot === "morning" ? -.8 : .8)], 1.1, R.slot === "day" ? [1, 1, .8] : [1, .7, .35], .85, 1.1); }
        // おばけの エレベーターが ほしぞらへ のぼって いく（おはなしの ところ）
        const st = R.F.story, u = st !== undefined ? (R.t - st - 13) / 8 : -1;
        if(u > 0 && u < 1.1){ const k = clamp(u, 0, 1), yy = 2.3 + k * 3.2, c2 = 1 - Math.max(0, u - .8) * 3; D.push({m: "tw_cabin", x: wx - .5, y: yy, z: wz - .9 + k * 1.2, yaw: -PI / 2, sx: .13, sy: .13, sz: .13}); for(let i = 0; i < 8; i++) glow(D, [wx - .4, yy - .1 - i * .22, wz - .9 + k * 1.2 - i * .08], .3 - i * .02, [1, .9, .5], .6 * c2 * (1 - i / 9), .3); }
    }
    // ---- おばけの おきゃくさん（おはなしの あいだ ふわふわ）----
    if(R.F.story !== undefined && R.t - R.F.story > 8){ const k = clamp((R.t - R.F.story - 8) / 3, 0, 1); for(let i = 0; i < 3; i++){ const m = ["gh_cute", "gh_pink", "gh_blue"][i]; D.push({m, x: X + 6 + i * 1.2 + sn(T * .7 + i) * .8, y: 1.6 + .5 * sn(T * 1.3 + i * 2) + (1 - k) * 2, z: Z + (i - 1) * 3.5 + cs(T * .6 + i) * .8, yaw: -PI / 2 + sn(T + i) * .4, sx: .9 * k, sy: .9 * k, sz: .9 * k}); } }
    // ---- はぐるまを まわした しゅんかんの わっか ----
    R.rings = R.rings.filter((q) => T - q.t < 1.4);
    for(const q of R.rings){ const u = (T - q.t) / 1.4, rad = 1 + u * 7, n = 40; for(let i = 0; i < n; i++){ const a = i / n * TAU; glow(D, [X + 3.6, 1.5 + cs(a) * rad * .8, Z + sn(a) * rad], .7, i % 2 ? [1, .9, .5] : [1, 1, 1], .8 * (1 - u), .7); } }
    // ---- エレベーター（かべの おくに）----
    const w = R.tw0 >= 0 ? R.t - R.tw0 : -1, open = w < 0 ? 0 : ease((w - .5) / 1.3) * (1 - ease((w - 4.2) / 1.0));
    carDyn(D, X, 0, Z + CAB_Z, PI, open, S, R.flick > .3, g);
    void r;
}

function carScene(g, R, D){
    const a = R.a, T = g.t, E = R.E, y = yAt(E, a, R.P), S = SLOTS[R.slot], eye = [a.c[0], y + 1.38, a.c[1] + 4.4];
    const top = clamp((E - TM.open) / 1.6, 0, 1) * (1 - clamp((E - TM.close) / 1.4, 0, 1)), mid = clamp((E - (TM.stop1 + .3)) / 1.2, 0, 1) * (1 - clamp((E - (TM.go2 - .4)) / 1.2, 0, 1));
    void top; void mid; const open = doorOpen(E);   // ドアは ほとんど あいている（しまるのは ほんの すうびょう だけ）
    carDyn(D, eye[0], y, eye[2], 0, open, S, R.flick > .3, g);
    sky(g, R, D, eye, S, T, E); seaOutside(D, eye, R, T);
    stormFx(g, R, D, eye, T, E);
    if(R.slot === "night" || R.slot === "evening") townLights(D, eye, S, T, R.slot === "night" ? 1 : .55);
    for(const f of R.fw){ const age = T - f.t; if(age > 2.4) continue; const c0 = dirP(eye, f.az, f.el, f.rad), nn = 36, fade = age < .12 ? 1 : Math.max(0, 1 - (age - .12) / 2.2); if(age < .25) glow(D, c0, 40, [1, 1, 1], .9 * (1 - age * 3), 40);
        for(let i = 0; i < nn; i++){ const th = i / nn * TAU, ph2 = ((i * 7) % 5) / 5 * PI * .9 + .1, sp = 52 * (.7 + .3 * ((i * 13) % 7) / 7), sgn = i % 2 ? 1 : -1; const dx = cs(th) * sn(ph2), dy = cs(ph2), dz = sn(th) * sn(ph2); const q = [c0[0] + dx * sp * age * sgn, c0[1] + dy * sp * age * sgn - age * age * 5, c0[2] + dz * sp * age * sgn]; glow(D, q, 5.5 * (1 - age * .25), i % 3 ? f.c : [1, 1, 1], (R.slot === "day" || R.slot === "morning" ? .7 : .95) * fade, 5.5); } }
}

// ---- あらし（くも・オーロラ・いなずま）----
function stormFx(g, R, D, eye, T, E){
    const F = FX[R.pat] || FX[0], k = clamp((E - TM.open) / 1.5, 0, 1) * (1 - clamp((E - (TM.warn + 3)) / 1.5, 0, 1)) + clamp((E - (TM.fall - 1)) / 1, 0, 1) * (1 - clamp((E - (TM.fall + 2.4)) / 1, 0, 1));
    if(k > 0 && F.nb + F.nf >= 4) cloudsFx(D, eye, T, [.55, .62, .9], .5 * clamp(k, 0, 1), 24, null);   // あらしぐも
    if(F.aur && k > 0){ for(let i = 0; i < 34; i++){ const q = i / 33, az = -1.3 + q * 2.6, el = .3 + .16 * sn(q * 6 + T * .6); glow(D, dirP(eye, az, el, 410), 120 + 40 * sn(i * 1.3 + T), mix3([.3, 1, .7], [.7, .4, 1], q), .2 * clamp(k, 0, 1) * (.7 + .3 * sn(T * 1.4 + i)), 90); } }
    const B = R.bolt; if(!B) return; const age = g.t - B.t, life = B.big ? .8 : .5; if(age > life) { R.bolt = null; return; }
    const fl = age < .1 ? 1 : age < .17 ? .25 : age < .26 ? .9 : Math.max(0, 1 - (age - .26) / (life - .26)), c = (() => { const h = B.col.replace("#", ""); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; })();
    const r = rs(B.seed), n = B.big ? 20 : 14; let az = B.az, el = .98; const pts = [];
    for(let i = 0; i < n; i++){ az += (r() - .5) * .08; el -= (B.big ? .052 : .058); pts.push([az, el]); const sz = B.big ? 17 : 11; glow(D, dirP(eye, az, el, 330), sz, [1, 1, 1], .95 * fl, sz); glow(D, dirP(eye, az, el, 330), sz * 3, c, .45 * fl, sz * 3); }
    for(let b = 0; b < (B.big ? 3 : 1); b++){ const i0 = 4 + Math.floor(r() * (n - 8)); let a2 = pts[i0][0], e2 = pts[i0][1]; const dir = r() < .5 ? -1 : 1; for(let j = 0; j < 6; j++){ a2 += dir * (.03 + r() * .03); e2 -= .045; glow(D, dirP(eye, a2, e2, 330), 6, c, .6 * fl, 6); } }
    glow(D, dirP(eye, B.az, .9, 330), B.big ? 520 : 280, c, (B.big ? .5 : .32) * fl, 200); glow(D, dirP(eye, B.az, .45, 360), B.big ? 900 : 600, c, .2 * fl, 300);
}
function sky(g, R, D, eye, S, T, E){
    const slot = R.slot, r = rs(41), W = [1, 1, 1];
    if(slot === "night"){
        for(let i = 0; i < 170; i++){ const rr = rs(i * 7 + 3), th = rr() * TAU, ph = Math.acos(1 - rr() * 1.15), tw = .55 + .45 * sn(T * 1.3 + i), q = rr(); if(cs(ph) < 0) continue; glow(D, [eye[0] + 420 * sn(ph) * cs(th), eye[1] + 420 * cs(ph), eye[2] + 420 * sn(ph) * sn(th)], 6 + rr() * 7, q > .85 ? [1, .8, .6] : q > .6 ? [.7, .85, 1] : W, .6 + .4 * tw, 6 + rr() * 7); }
        for(let i = 0; i < 46; i++){ const k = i / 45, az = -1.2 + k * 2.4, el = .25 + .18 * sn(k * 5 + 1) + .15 * k; glow(D, dirP(eye, az, el, 440), 70 + 30 * sn(i * 1.7), mix3([.45, .35, .8], [.3, .6, .9], k), .1 + .05 * sn(T * .5 + i), 40); }   // あまのがわ
        const mp = dirP(eye, .38, .36, 430); glow(D, mp, 40, [1, .97, .85], .95, 40); glow(D, mp, 120, [.8, .85, 1], .3, 120); glow(D, mp, 260, [.5, .6, 1], .14, 260);
        { const ep = Math.floor(T / 4.2), ph = (T - ep * 4.2) / .9; if(ph < 1){ const rr = rs(ep * 53 + 9), a0 = (rr() - .5) * 1.6, e0 = .6 + rr() * .3; for(let m = 0; m < 12; m++) glow(D, dirP(eye, a0 + (ph * .7 - m * .03), e0 - ph * .3 + m * .012, 400), 9 - m * .6, m < 2 ? W : [.8, .9, 1], .9 * (1 - m / 12) * sn(ph * PI), 9 - m * .6); } }
    } else if(slot === "morning"){
        const sp = dirP(eye, .8, .13, 430); glow(D, sp, 60, W, .95, 60); glow(D, sp, 200, [1, .85, .5], .4, 200); glow(D, sp, 520, [1, .7, .4], .2, 120);
        for(let k = 0; k < 14; k++){ const b = k / 14 * PI - .05; glow(D, dirP(eye, .8 - .5 * cs(b) , .13 + .55 * sn(b), 420), 30, [1, .88, .6], .13, 260); }
        cloudsFx(D, eye, T, [1, .85, .7], .28, 14, r);
    } else if(slot === "day"){
        const sp = dirP(eye, .35, .95, 430); glow(D, sp, 70, W, .95, 70); glow(D, sp, 260, [1, 1, .8], .3, 260);
        cloudsFx(D, eye, T, [1, 1, 1], .32, 20, r);
        for(let i = 0; i < 5; i++){ const az = -1 + i * .5, hh = dirP(eye, az, .22 + .03 * i, 400); glow(D, hh, 140, [.95, .75 - i * .05, .95], .05, 40); }   // うすい にじ
    } else {
        const sp = dirP(eye, -.5, .04 + .02 * sn(T * .1), 430); glow(D, sp, 90, W, .95, 90); glow(D, sp, 300, [1, .6, .3], .5, 300); glow(D, sp, 700, [1, .4, .3], .2, 200);
        for(let k = 0; k < 16; k++){ const az = -1.5 + k * .2; glow(D, dirP(eye, az, .09 + .03 * sn(k), 440), 140, mix3([1, .45, .3], [.7, .35, .8], k / 15), .22, 40); }
        cloudsFx(D, eye, T, [1, .55, .5], .38, 16, r);
        for(let i = 0; i < 30; i++){ const rr = rs(i * 5 + 2), th = rr() * TAU, ph = .35 + rr() * .9; glow(D, [eye[0] + 420 * sn(ph) * cs(th), eye[1] + 420 * cs(ph), eye[2] + 420 * sn(ph) * sn(th)], 2.6, W, .3 + .3 * sn(T + i), 2.6); }   // ほしが ちらほら
    }
    void E;
}
function cloudsFx(D, eye, T, col, al, n, r){
    for(let i = 0; i < n; i++){ const az = ((i * 0.53 + T * .003) % TAU) - PI, el = .08 + .22 * ((i * 37) % 11) / 11 + .12 * sn(i * 1.9), p = dirP(eye, az, el, 400 + (i % 4) * 20), sz = 90 + ((i * 53) % 90); for(let j = 0; j < 4; j++) glow(D, [p[0] + (j - 1.5) * sz * .35, p[1] + sn(j * 2 + i) * sz * .08, p[2]], sz * (.6 + .15 * j % 3), col, al * (.7 + .3 * sn(T * .2 + i + j)), sz * .3); }
    void r;
}
function townLights(D, eye, S, T, k){
    // まちの あかり：アトラクションの まわりに ひかりの たば＋ みちの ランタン
    const cols = [[1, .78, .4], [1, .5, .7], [.5, .85, 1], [.8, .6, 1], [.6, 1, .7]];
    let n = 0;
    for(const at of ATTRACTIONS){ if(!Array.isArray(at.c)) continue; const d = Math.hypot(at.c[0] - eye[0], at.c[1] - eye[2]); if(d > 330 || d < 3) continue; const c = cols[n++ % cols.length]; glow(D, [at.c[0], 6 + 4 * sn(T * 1.2 + n), at.c[1]], 26, c, .55 * k, 26); glow(D, [at.c[0], 4, at.c[1]], 70, c, .22 * k, 70); }
    for(let i = 0; i < 150; i++){ const rr = rs(i * 19 + 11), x = -130 + rr() * 270, z = -110 + rr() * 250, tw = .55 + .45 * sn(T * 2 + i * 1.7), c = cols[i % 5]; glow(D, [x, 1.4 + rr() * 2, z], 3.4 + rr() * 2, c, (.4 + .55 * tw) * k, 3.4 + rr() * 2); }
    for(let i = 0; i < 40; i++){ const t = i / 40 * TAU; glow(D, [Math.cos(t) * 36, 1.6, 8 + Math.sin(t) * 30], 3, [1, .9, .6], .8 * k * (.7 + .3 * sn(T * 3 + i)), 3); }
}
