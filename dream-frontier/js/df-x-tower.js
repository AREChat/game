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
import {vestDyn, VEST} from "./df-x-vest.js";
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn, TICKET_COST, yen} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlash, fxBoom, voiceState} from "./df-voice.js";
import {dropInit, dropPhoto, dropReset, speedLines, confetti} from "./df-x-dropfx.js";
import {dfSeason, dfNow, dfPeriod} from "./df-date.js";
import {FEST} from "./df-x-season-fest.js";
import {decorModels} from "./df-x-season-decor.js";
// お正月・冬(1月)・春・夏・秋の きせつの かざり（2026-12-21）：クリスマスの ひ いがいは これを 出す
const FC = {yearend: ["🔔", "🏮", "✨", "❄️"], newyear: ["🎍", "🎌", "⭐", "🎊"], winter: ["❄️", "⛄", "⭐", "✨"], spring: ["🌸", "🌷", "✨", "⭐"], summer: ["🌻", "🍉", "✨", "⭐"], autumn: ["🍁", "🍂", "🌰", "⭐"]};
const GREET = {yearend: "🔔 もうすぐ お正月！ ", newyear: "🎍 あけまして おめでとう！ ", winter: "❄️ ふゆの そら！ ", spring: "🌸 はるの そら！ ", summer: "🌻 なつの そら！ ", autumn: "🍁 あきの そら！ "};
import {PAT, buildTM, yAtPlan, floorOfY, fallVmax, doorOpenAt, flapState, musicDropTime, planShow, CUE_TEXT, isXmasDate, pickPatIndex, RIDE_END, zOffAt, floorToY, GAL_SEC} from "./df-x-tower-plan.js";
import {drawFx} from "./df-x-tower-fx.js";
import {ZONES, ATTRACTIONS} from "./df-data.js";
import {TL} from "./df-x-thrill-lines.js";
import {TW_LINES} from "./df-x-tower-lines.js";
import {QS_LINES} from "./df-qth-lines.js";
const sn = Math.sin, cs = Math.cos, PI = Math.PI;

export const TW_NAME = "スターゲイザー・スカイフォール";
export const LB = [7000, 0, 7000];                 // ロビーの ばしょ（ぬけがけ ようの とおい ぶたい）
const ENTW = 5.5, TV_OX = -9.5 - VEST.len;   // ホールの とびらから つづく つうろ（west の かべの そと）を あるく じかん
const entX = (t) => { const v = 2.7, td = 1.0, L = -(TV_OX + VEST.dH), sc = L - v * td / 2, tc = sc / v; return TV_OX + VEST.dH + (t < tc ? v * t : sc + v * (Math.min(t - tc, td) - Math.pow(Math.min(t - tc, td), 2) / (2 * td))); };
const CAB_Z = 9.4;                                 // ロビーの エレベーターの ちゅうしん（LB から の z）
// ---- いまの じかん：あさ 5〜10じ／ひる 10〜16じ／ゆうがた 16〜19じ／よる 19〜5じ ----
export const SLOTS = {
    morning: {jp: "朝", ic: "🌅", fog: [.98, .8, .66], amb: [.78, .7, .66], sun: 1.15, sunc: [1, .82, .62], envk: .9, light: [.7, .7, .3], near: 70, far: 330, lamp: [1, .86, .55], voice: "tw_20", faces: ["😆", "😲"], bg: "#ffe9b8"},
    day: {jp: "ひる", ic: "☀️", fog: [.6, .84, 1], amb: [.66, .7, .82], sun: 1.45, sunc: [1, .94, .82], envk: 1, light: [.4, .9, .4], near: 90, far: 360, lamp: [1, 1, .95], voice: "tw_21", faces: ["🤣", "😱"], bg: "#cdeaff"},
    evening: {jp: "ゆうがた", ic: "🌇", fog: [.98, .5, .36], amb: [.74, .46, .48], sun: .85, sunc: [1, .55, .32], envk: .55, light: [.8, .5, .2], near: 60, far: 320, lamp: [1, .66, .36], voice: "tw_22", faces: ["😍", "😨"], bg: "#ffc8a0"},
    night: {jp: "よる", ic: "🌃", fog: [.02, .035, .13], amb: [.055, .07, .16], sun: .32, sunc: [.5, .62, 1], envk: .03, pmin: .12, light: [.3, .6, .5], near: 80, far: 360, lamp: [.7, .78, 1], voice: "tw_23", faces: ["🥳", "😵"], bg: "#2a2a5a"}
};
export function slotNow(g){ if(g && g._twSlot) return g._twSlot; const h = new Date().getHours(); return h < 5 || h >= 19 ? "night" : h < 10 ? "morning" : h < 16 ? "day" : "evening"; }
ZONES.tower_lobby = {fog: [.12, .07, .12], near: 16, far: 52, amb: [.85, .74, .62], light: [.4, .8, .3]};
ZONES.tower_cur = {fog: [.6, .84, 1], near: 90, far: 360, amb: [.66, .7, .82], light: [.4, .9, .4]};

// ---- せりふ（df-x-thrill-lines.js の tw_*）----
// qs_drop_N：もとは 待ち列の 舞台ショーの せりふ。2026-12-23 から ロビーの プレーショー 1本に まとめた
const LINE = (k) => { const m = /^qs_drop_(\d)$/.exec(k); if(m){ const l = QS_LINES.drop.lines[+m[1] - 1]; return [l[2], l[3], l[4]]; } return TW_LINES[k] || TL[k] || ["nar", "", 3]; };
const ALL = ["qs_drop_3", "qs_drop_4", "qs_drop_5", "qs_drop_6", "qs_drop_7", "tw_00", "tw_01", "tw_02", "tw_03", "tw_04", "tw_05", "tw_06", "tw_10", "tw_11", "tw_12", "tw_13", "tw_14", "tw_15", "tw_g1", "tw_g2", "tw_g3", "tw_g4", "tw_20", "tw_21", "tw_22", "tw_23", "tw_30", "tw_31"];

// ---- きせつ（はる・なつ・あき・ふゆ）：ロビーの かざり・ふってくる もの・まどの そと・しゃしんの わく ----
export const SEA = {
    spring: {jp: "春", ic: "🌸", tint: [1, .86, .92], k: .2, c1: [1, .72, .82], c2: [1, .92, .95], fall: "petal", bg: "#ffd3e2", ban: "春の さくら まつり"},
    summer: {jp: "夏", ic: "🌻", tint: [.84, 1, 1.06], k: .18, c1: [1, .88, .3], c2: [.5, .95, 1], fall: "spark", bg: "#cfeaff", ban: "夏の星空まつり"},
    autumn: {jp: "秋", ic: "🍁", tint: [1.06, .88, .7], k: .22, c1: [1, .55, .2], c2: [.9, .3, .15], fall: "leaf", bg: "#ffe9a8", ban: "秋の おつきみ"},
    winter: {jp: "冬", ic: "❄️", tint: [.86, .94, 1.08], k: .22, c1: [.9, .97, 1], c2: [.7, .85, 1], fall: "snow", bg: "#e6d8ff", ban: "冬の イルミネーション"}
};
// ---- パターン（20しゅ＋クリスマス せんよう6しゅ・のるたびに ランダム）と 3分の じかんわりは df-x-tower-plan.js ----
//   ・エレベーターの なかの のりじかんは 3分。 1かい → 100かい（てっぺん）→ ガクン → 100かいから 1かいへ らっか → フィナーレ。
export {PAT};
export const FX = PAT;   // （むかしの なまえ。いまは PAT の th が えんしゅつの テーマ）
let TM = buildTM(PAT[0], null);   // のるたびに R.TM に さしかえる（のりものは ひとつずつ）
const yAt = (E, a, P) => yAtPlan(E, a, P, TM);
export const floorOf = (y, a) => floorOfY(y, a);                   // 1〜100かい（てっぺんは 100かい）
const doorOpen = (E) => doorOpenAt(E, TM);
const fallSpeed = (a, P) => fallVmax(a, P || PAT[0], TM);          // さいごの らっかの さいだい そくど（m/s）
export function pickPat(g){ const sv = g.sv || {}, last = sv.twPat; const k = pickPatIndex(last, isXmasDate(dfNow(g)), g._twPat != null ? g._twPat | 0 : null); sv.twPat = k; return k; }
// いま ながれている きょくの いち（ドライブの BGM／ゲームの きょく）。なければ null
function musicClock(){
    try{ const B = window.AREBgm; if(B && B.owns && B.owns()){ const au = B.audio && B.audio(); if(au && !au.paused && isFinite(au.duration) && au.duration > 30) return {pos: au.currentTime, dur: au.duration}; } }catch(_e){}
    try{ const m = window.__dfMusicClock && window.__dfMusicClock(); if(m && isFinite(m.dur) && m.dur > 30) return m; }catch(_e){}
    return null;
}
// 星の回廊の あいだは、かごの 中で 扉の ちかくへ すこし 身を のりだす（まわりの 歯車や 星座が 見えるように）
const galLean = (E, Tm) => { if(!Tm || Tm.gal0 == null) return 0; const u = E - Tm.gal0; return u <= .6 || u >= GAL_SEC - .4 ? 0 : 1.2 * ease((u - .6) / 1.8) * (1 - ease((u - 15.2) / 2.4)); };
const rs = (s) => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ===================================================================================
//  モデル
// ===================================================================================
export function buildTower(K){
    decorModels(K);
    const {box: box0, cyl, sph} = K.h, M = (n, blend, self) => { const m = K.h.model("tw_" + n); if(blend){ m.blend = true; m.tint = [1, 1, 1, .9]; } if(self) m.self = true; return m.prims; };
    // ボックスは「そこの まんなか」が げんてんなので、 ちゅうしんの いちで かける ように する
    const B = (P, x, y, z, w, h, d, c, ry, rx, rz) => { ry = ry || 0; rx = rx || 0; rz = rz || 0; let vx = 0, vy = h / 2, vz = 0, t = vx * cs(rz) - vy * sn(rz); vy = vx * sn(rz) + vy * cs(rz); vx = t; t = vy * cs(rx) - vz * sn(rx); vz = vy * sn(rx) + vz * cs(rx); vy = t; t = vx * cs(ry) + vz * sn(ry); vz = -vx * sn(ry) + vz * cs(ry); vx = t; box0(P, x - vx, y - vy, z - vz, w, h, d, c, ry, rx, rz); };
    // ロビー（x：-9〜13 ／ z：-11〜11 ／ たかさ 7.5）。カメラは (0,1.55,0) から +x（はぐるまの かべ）を みる
    { const P = M("lobby");
        for(let i = -5; i <= 5; i++) for(let j = -5; j <= 5; j++) B(P, 2 + i * 2, -.1, j * 2, 2, .2, 2, (i + j) & 1 ? "#1c1830" : "#ece4d0");
        B(P, 2, .03, 0, 22, .06, 3.4, "#8a1030"); for(const s of [-1, 1]) B(P, 2, .07, s * 1.75, 22, .05, .12, "#e8c050");
        B(P, 13.25, 3.75, 0, .5, 7.5, 22.5, "#2a1f3a");
        B(P, -9.25, 3.75, -6.375, .5, 7.5, 9.75, "#2a1f3a"); B(P, -9.25, 3.75, 6.375, .5, 7.5, 9.75, "#2a1f3a"); B(P, -9.25, 5.45, 0, .5, 4.1, 3.0, "#2a1f3a");   // 西の かべ：まちれつの ホールから つづく とびらの ところは あけた（2026-12-21）。上の かべは 高さ 3.4〜7.5（2026-12-23：目の 高さまで 下がっていて、かべを 通りぬけていた）
        B(P, 2, 3.75, -11.25, 22.5, 7.5, .5, "#2a1f3a");
        // 北の かべは エレベーターの ところを あける（2026-12-23：かべが かごの 奥の かべより 手前に あって、乗りこむと 目の前が まっくらに 見えた）
        B(P, -5.725, 3.75, 11.25, 7.05, 7.5, .5, "#2a1f3a"); B(P, 7.725, 3.75, 11.25, 11.05, 7.5, .5, "#2a1f3a"); B(P, 0, 5.3, 11.25, 4.4, 4.4, .5, "#2a1f3a");
        B(P, 2, 7.75, 0, 22.5, .5, 22.5, "#1a1428");
        for(let z = -10; z <= 10; z += 2.5){ B(P, 12.9, 1.3, z, .2, 2.2, 2.1, "#4a2438"); B(P, 12.78, 1.3, z, .06, 1.9, 1.8, "#6a3050"); B(P, 12.78, 2.5, z, .08, .12, 2.3, "#e8c050"); }
        for(let x = -8; x <= 12; x += 4){ B(P, x, 7.42, 0, .2, .16, 22, "#c8a040"); } for(let z = -10; z <= 10; z += 4) B(P, 2, 7.42, z, 22, .16, .2, "#c8a040");
        for(const s of [-1, 1]) for(const x of [-5, 5, 9]){ cyl(P, x, 0, s * 8, .5, .6, 7.5, "#ece0b0", 12); cyl(P, x, 0, s * 8, .78, .78, .35, "#d8a830", 12); cyl(P, x, 7.15, s * 8, .78, .78, .35, "#d8a830", 12); }
        for(const s of [-1, 1]) for(let x = 1; x <= 11; x += 2.5){ cyl(P, x, 0, s * 2.1, .06, .1, 1.0, "#d8a830", 8); sph(P, x, 1.05, s * 2.1, .13, "#fff0a0", 1, 6); if(x < 11) B(P, x + 1.25, .8, s * 2.1, 2.5, .07, .07, "#a01030"); }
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
    { const P = M("cabin", false, true); const W = 1.7, D = 1.95, Ht = 2.9;
        B(P, 0, -.08, 0, W * 2 + 1, .16, D * 2, "#7a1a30"); B(P, 0, .01, 0, W * 2 - .5, .03, D * 2 - .5, "#b02a48"); B(P, 0, .02, 0, W * 2 - .2, .02, .12, "#e8c050");
        for(const s of [-1, 1]){ B(P, s * (W + .25), Ht / 2, 0, .5, Ht, D * 2, "#3a2218"); B(P, s * (W - .02), 1.5, 0, .05, 1.9, D * 2 - .6, "#5a3424"); B(P, s * (W - .04), 1.0, 0, .08, .08, D * 2 - .5, "#e8c050"); B(P, s * (W - .04), 2.15, 0, .06, .1, D * 2 - .5, "#e8c050"); }
        B(P, 0, Ht / 2, -D - .1, W * 2 + 1, Ht, .3, "#3a2218"); B(P, 0, 1.5, -D + .06, W * 2 - .4, 1.9, .05, "#5a3424"); B(P, 0, 1.05, -D + .02, W * 2 - .4, .09, .08, "#e8c050");
        B(P, 0, Ht + .1, 0, W * 2 + 1, .25, D * 2, "#2a1810"); B(P, 0, Ht - .02, 0, 1.6, .06, 1.6, "#fff6d0"); for(const s of [-1, 1]){ B(P, s * 1.0, Ht - .02, 0, .1, .05, 1.6, "#e8c050"); B(P, 0, Ht - .02, s * 1.0, 1.6, .05, .1, "#e8c050"); }
        B(P, 0, Ht - .22, D - .12, W * 2, .38, .24, "#1a1220"); for(let i = 0; i < 9; i++) B(P, (i - 4) * .3, Ht - .22, D - .22, .14, .12, .05, i === 4 ? "#ff5a5a" : "#6a5a3a");
        B(P, W - .12, 1.2, D - .6, .12, .9, .3, "#c8a030"); for(let i = 0; i < 4; i++) sph(P, W - .2, .9 + i * .2, D - .6, .05, i === 3 ? "#ff6a6a" : "#fff0a0", 1, 5);
        for(const s of [-1, 1]){ B(P, s * (W + .1), Ht / 2, D, .5, Ht, .4, "#e8c050"); } B(P, 0, Ht + .02, D, W * 2 + .6, .3, .4, "#e8c050"); }
    { const P = M("door", false, true); B(P, 0, 1.4, 0, 1.75, 2.8, .12, "#3a2218"); B(P, 0, 1.4, .07, 1.5, 2.55, .04, "#5a3424"); B(P, 0, 1.4, .1, 1.2, 2.2, .03, "#c8a030"); B(P, 0, 1.4, .115, 1.1, 2.1, .03, "#3a2218"); B(P, 0, 2.2, .135, .5, .5, .03, "#e8c050"); for(const s of [-1, 1]) B(P, s * .8, 1.4, .1, .06, 2.7, .08, "#e8c050"); }
    // ルルナの 台座と ルルナ（ロビー用：ひもなし）
    { const P = M("luna_stand"); cyl(P, 0, 0, 0, .46, .5, .2, "#ffd24a", 14); cyl(P, 0, .2, 0, .2, .26, 1.7, "#6a76b0", 12); cyl(P, 0, 1.9, 0, .5, .5, .12, "#ffd24a", 14); }
    { const P = M("luna_lobby"); cyl(P, 0, 0, 0, .1, .46, .95, "#ffd24a", 10); sph(P, 0, 1.2, 0, .36, "#ffe27a", 1, 10);
        for(let i = 0; i < 5; i++){ const a = i * TAU / 5; B(P, Math.sin(a) * .5, 1.2 + Math.cos(a) * .5 - .17, 0, .14, .34, .14, "#ffd24a", 0, 0, -a); }
        sph(P, -.12, 1.24, .3, .05, "#2a1a4a", 1, 5); sph(P, .12, 1.24, .3, .05, "#2a1a4a", 1, 5); sph(P, 0, .55, .38, .12, "#7affd8", 1, 6); }
    // ルルナ：プレーショーで きえた きんいろの おまもり（のりものの なかの てんじょうに ひもで つるして ある）
    { const P = M("luna"); cyl(P, 0, 1.7, 0, .02, .02, 1.6, "#d8d0b0", 5); cyl(P, 0, 0, 0, .1, .46, .95, "#ffd24a", 10); sph(P, 0, 1.2, 0, .36, "#ffe27a", 1, 10);
        for(let i = 0; i < 5; i++){ const a = i * TAU / 5; B(P, Math.sin(a) * .5, 1.2 + Math.cos(a) * .5 - .17, 0, .14, .34, .14, "#ffd24a", 0, 0, -a); }
        sph(P, -.12, 1.24, .3, .05, "#2a1a4a", 1, 5); sph(P, .12, 1.24, .3, .05, "#2a1a4a", 1, 5); sph(P, 0, .55, .38, .12, "#7affd8", 1, 6); }
    // クリスマス：プレゼント（3いろ）・ツリー（ロビーと そらの ショーで つかう）
    for(const [i, c] of [["0", ["#d8202a", "#f0cc50"]], ["1", ["#1f9a48", "#d8202a"]], ["2", ["#2a64d0", "#e8ecf4"]]]){ const P = M("gift" + i); B(P, 0, 0, 0, 1, 1, 1, c[0]); B(P, 0, .56, 0, 1.1, .2, 1.1, c[0]); B(P, 0, 0, 0, .22, 1.02, 1.02, c[1]); B(P, 0, 0, 0, 1.02, 1.02, .22, c[1]); B(P, 0, .67, 0, .22, .06, 1.12, c[1]); B(P, 0, .67, 0, 1.12, .06, .22, c[1]); sph(P, -.2, .8, 0, .17, c[1], 1, 6); sph(P, .2, .8, 0, .17, c[1], 1, 6); }
    // ---- 星の回廊（てっぺんから 前へ のびる 光の 橋・アーチ・大きな 望遠鏡）2027-01-02 ----
    { const P = M("rail"); for(const s of [-1, 1]){ B(P, s * 1.15, -.34, 13, .16, .14, 26, "#e8c050"); B(P, s * 2.0, -.42, 13, .08, .08, 26, "#7a5ad8"); }
        for(let z = .4; z < 26; z += 1.2) B(P, 0, -.46, z, 3.0, .08, .34, Math.round(z / 1.2) % 2 ? "#4a3a8a" : "#6a52b0"); }
    { const P = M("arch", false, true); for(const s of [-1, 1]){ B(P, s * 3.2, 1.0, 0, .3, 3.2, .3, "#c8982a"); sph(P, s * 3.2, -.62, 0, .3, "#fff0a0", 1, 6); }
        for(let i = 0; i <= 18; i++){ const a = i / 18 * PI; B(P, cs(a) * 3.2, 2.6 + sn(a) * 2.0, 0, .6, .24, .24, i % 3 ? "#d8a830" : "#fff0a0", 0, 0, Math.atan2(2 * cs(a), -3.2 * sn(a))); }
        sph(P, 0, 4.95, 0, .3, "#fff6c0", 1, 8); }
    { const P = M("scope", false, true); cyl(P, 0, -1.4, 0, 2.6, 3.0, .6, "#3a3a68", 20); cyl(P, 0, -.8, 0, .6, .9, 1.6, "#8a6a3a", 12);
        for(let i = 0; i < 12; i++){ const t = i / 11; sph(P, 0, 1.0 + t * 2.0, 1.4 - t * 3.0, .95 - (1 - t) * .28, i % 4 === 3 ? "#e8c050" : "#8a6ad8", 1, 12); }
        sph(P, 0, 3.0, -1.6, 1.12, "#e8c050", 1, 14); sph(P, 0, 3.16, -1.95, .9, "#1a2a5a", 1, 14); sph(P, -.28, 3.45, -2.7, .14, "#ffffff", 1, 6); }
    { const P = M("tree"); cyl(P, 0, 0, 0, .28, .28, .7, "#6a4020", 8); for(let j = 0; j < 5; j++) cyl(P, 0, .6 + j * .95, 0, 2.0 - j * .38, 2.0 - j * .38, .95, j % 2 ? "#1f7a3a" : "#26904a", 12); sph(P, 0, 5.6, 0, .3, "#ffe27a", 1, 8); }
}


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
        R.ph = "lobby"; R.turns = 0; R.canTurn = false; R.canT = 0; R.gA = 0; R.gTgt = 0; R.gV = 0; R.vq = []; R.said = []; R.F = {}; R.pa = true; R.tl = 0; R.rings = []; R.tw0 = -1; R.e0 = -1; R.fw = []; R.act = []; R.xmas = isXmasDate(dfNow(g)); R.per = R.xmas ? "christmas" : dfPeriod(g); R.done = false;
        R.came = !!g._qDropIn; g._qDropIn = false; R.enT = R.came ? 0 : ENTW;   /* ホールの とびらから あるいて きた ばあい：つうろを あるく */
        R.A.env = "tower_lobby"; R.A.music = "tower"; R.skipReq = false; R.bolt = null; R.thq = []; R.flick = 0; R.shk = 0; R.fov = 74; R.hand = 0; R.light = 0;
        stopVoices(R); preloadVoices(ALL.filter((k) => !/^tw_2/.test(k) || k === SLOTS[slot].voice));
        bodyOn("tower", true); const r = root(); clearRoot();
        R.h = {top: el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(11px,min(2.6vw,3.8vh),17px)"), hint: el("div", "xh xhint", "", "left:10px;bottom:46px;font-size:clamp(10px,2.4vw,14px);max-width:calc(100vw - 20px)"), fl: el("div", "xh xfl", "", "right:12px;top:94px;font-size:clamp(12px,3vw,20px);text-align:right")};
        R.h.skip = el("div", "xbtn xsk", "⏩ プレーショーをスキップ（🎫" + g.skipTag() + "）", "right:12px;top:136px;width:auto;padding:6px 14px;font-size:clamp(13px,2.8vw,17px);height:auto");
        { const tk = () => { if(!R.skipReq && g.useTicket(() => R.ph === "lobby" && !R.skipReq)) R.skipReq = true; }; R.h.skip.addEventListener("click", tk); R.h.skip.addEventListener("touchstart", (e) => { tk(); e.preventDefault(); }, {passive: false}); }
        r.appendChild(R.h.top); r.appendChild(R.h.hint); r.appendChild(R.h.fl); r.appendChild(R.h.skip);
        dropInit(r, R);
        const blk = document.createElement("div"); blk.style.cssText = "position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:3"; r.appendChild(blk); R.h.blk = blk;
        if(!R.came) g.ui.dissolve(900);   // 2026-12-23：まっくらから 明けるのを やめて、直前の 景色を とかして ロビーへ
        const vg = document.createElement("div"); vg.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse 70% 80% at 50% 52%,rgba(0,0,0,0) 55%,rgba(30,10,0,.55) 100%)"; r.appendChild(vg);
        g.lookYaw = 0; g.lookPitch = 0;
        g.ui.toast("🔭 星空天文台（" + SEA[R.sea].ic + SEA[R.sea].jp + "）へ ようこそ。 はぐるまを まわしてみよう！", 3600);
    },
    update(g, R, dt, inp){
        const a = R.a, T = R.t;
        if(R.done){ R.h.blk.style.opacity = "0"; if(T > R.doneT + .4) g.endRide(true, true); return; }
        if(R.enT < ENTW){ R.enT += dt; R.t = 0; R.h.blk.style.opacity = "0"; if(!R.F.vd && entX(R.enT) > TV_OX + VEST.dH + 1.0){ R.F.vd = 1; g.sfx("door"); } capShow(R, g); return; }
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
        if(R.enT < ENTW) return {eye: [LB[0] + entX(R.enT), 1.55 + .03 * sn(g.t * 9) * (R.enT < 4.5 ? 1 : 0), LB[2] + 0], yaw: PI / 2 + g.lookYaw * (1 - clamp((R.enT - 3.8) / 1.4, 0, 1)), pitch: g.lookPitch * .8, roll: 0, fov: 74 * pf};
        if(R.ph === "lobby" || R.ph === "walk"){
            const w = R.tw0 >= 0 ? T - R.tw0 : -1;
            let x = 0, z = 0, yaw = PI / 2, ride = 0;
            if(w >= 0){ const k1 = ease(w / 1.2), k2 = ease((w - 1.2) / 2.6), k3 = ease((w - 3.9) / 1.0); yaw = lerp(PI / 2, 0, k1); z = lerp(0, CAB_Z, k2); yaw = k3 > 0 ? lerp(0, PI, k3) : yaw; ride = k3; }
            const bob = w >= 1.2 && w < 3.8 ? .05 * sn(w * 9) : 0, sway = .018 * sn(g.t * .6) * (1 - ride), shake = 1 - ride;
            return {eye: [LB[0] + x + jr() * 3 * shake, lerp(1.55, 1.38, ride) + bob + jr() * 2 * shake, LB[2] + z], yaw: yaw + sway + g.lookYaw, pitch: g.lookPitch + (R.turns === 0 && w < 0 ? -.02 : 0), roll: jr() * .5 * shake, fov: (74 + R.light * 4 * shake) * pf};
        }
        TM = R.TM || TM; const E = T - R.e0, y = yAt(E, a, R.P), vy = (yAt(E + .04, a, R.P) - yAt(E - .04, a, R.P)) / .08, k = clamp(-vy / (fallSpeed(a, R.P) * .85), 0, 1);
        const top = clamp((E - TM.open) / 1.2, 0, 1) * (1 - clamp((E - TM.lkEnd) / 1.0, 0, 1)), pan = top > 0 ? sn((E - TM.open) * .5) * .8 * top : 0;
        const shk = R.shk * .09 + k * .07 + (E > TM.warn && E < TM.close ? .02 : 0) + .002;
        const gu = TM.gal0 != null ? E - TM.gal0 : -1, gw = clamp((gu - 2.5) / 2, 0, 1) * (1 - clamp((gu - 11.5) / 2, 0, 1));   // 星の回廊：左右の 歯車や 星座を ゆっくり 見わたす
        return {eye: [a.c[0] + (Math.random() - .5) * shk, y + 1.38 + (Math.random() - .5) * shk * .8, a.c[1] + 4.4 + zOffAt(E, TM) + galLean(E, TM)], yaw: pan + sn(gu * .5) * .34 * gw + g.lookYaw + (Math.random() - .5) * shk * .5, pitch: g.lookPitch - .1 * top - k * .08, roll: (Math.random() - .5) * shk * 1.2 + k * .04 * sn(E * 33), fov: (74 + k * 26 + clamp(vy / 14, 0, 1) * 9 + (E > TM.fall - .8 && E < TM.fall ? -3 : 0)) * pf};
    },
    dyn(g, R, D){ towerDyn(g, R, D); },
    hud(R){ return TW_NAME + "  星空天文台" + (R && R.slot ? "（" + SEA[R.sea].jp + "・" + SLOTS[R.slot].jp + "）" : ""); },
    end(g, R){ dropReset(R); stopVoices(R); capHide(); clearRoot(); bodyOn("tower", false); }
};

// ---------------------------------------------------------------------------------
//  まえぶたい（ロビー）
// ---------------------------------------------------------------------------------
function turnGear(g, R){
    R.turns++; R.tw.turns = R.turns; R.canTurn = false; R.gTgt += PI / 2; R.gV += 7; R.hand += 1; R.light = 1; R.shk = Math.max(R.shk, .5);
    g.sfx("clack"); g.sfx("door"); g.sfx("sparkle"); fxFlash(.38, "#ffe9a0"); fxBoom(R.turns === 1 ? "ガチャン！" : "ゴゴゴゴ…！", 1.2);
    R.rings.push({t: g.t}); confetti(R, ["✨", "⭐", "🎊", "✨"], 26, "burst");
    if(R.turns === 1){ R.vq = ["qs_drop_4", "qs_drop_5", "qs_drop_6", "tw_05"]; }   /* 2026-12-23：ルルナが 浮かんで きえる → てっぺんの 星（1本に まとめた） */
    else if(R.turns === 2){ R.vq = ["qs_drop_7"]; g.sfx("bell"); setTimeout(() => { try{ g.sfx("bell"); }catch(_e){} }, 360); setTimeout(() => { try{ g.sfx("bell"); }catch(_e){} }, 760); }
}
function walkToCar(R, T){ R.tw0 = T; R.ph = "walk"; R.tw.ph = "walk"; if(R.h && R.h.skip) R.h.skip.style.display = "none"; }
function lobbyStep(g, R, a, dt, T, press){
    // ---- はぐるまの かいてん（ばねで ぐるっと）----
    R.gV += (R.gTgt - R.gA) * 26 * dt; R.gV *= Math.pow(.0009, dt); R.gA += R.gV * dt;
    // ---- ナレーションを とばす（時短チケット）：声を とめて、エレベーターへ あるく（2026-12-23：ワープしない）----
    if(R.skipReq && R.ph === "lobby"){ R.skipReq = false; stopVoices(R); capHide(); R.turns = 2; R.tw.turns = 2; R.canTurn = false; R.vq = []; R.F.s0 = R.F.s1 = 1; R.F.lunaGone = 1; g.sfx("door"); fxFlash(.3, "#ffe9a0"); walkToCar(R, T); }
    // ---- ナレーション ----
    if(!R.F.s0 && T >= 1.2){ R.F.s0 = 1; say(g, R, "tw_00"); }
    if(R.F.s0 && !R.F.s1 && T > R.tl + .4 && laneIdle()){ R.F.s1 = 1; R.vq = ["qs_drop_3", "tw_01"]; }
    if(R.vq.length && T > R.tl + .35 && laneIdle()){ const k = R.vq.shift(); say(g, R, k);
        if(k === "tw_01" || k === "tw_05"){ R.canTurn = true; R.canT = T; g.sfx("bell"); }
        if(k === "qs_drop_5") R.F.lv = g.t;
        if(k === "qs_drop_6") R.F.lstar = g.t;
        if(k === "qs_drop_7") walkToCar(R, T); }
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
    R.h.blk.style.opacity = "0";   // 2026-12-23：はなしの さいしょに すこし くらく する 演出は やめた（一瞬 暗くなる 演出は 不要）
}
// ---- えんしゅつ（cue）：てっぺんの ショーと らっかの あいだの ひかり ----
const THCOL = {storm: "#dfe8ff", calm: "#e8f0ff", blackout: "#e8d8ff", aurora: "#b8ffe8", rainbow: "#ffd8f0", gold: "#ffe27a", comet: "#cfe0ff", fireworks: "#ffe9b0", lantern: "#ffd8a0", glitter: "#fff0c0", xsnow: "#e8f4ff", xstar: "#fff0b0", xgift: "#ffd0d8", xsleigh: "#d8ffe0", xbells: "#fff0a0", xlights: "#ffd8e8"};
function doBolt(g, R, b){
    const col = THCOL[R.P.th] || "#dfe8ff", q = R.P.th === "storm" ? 1 : R.P.th === "blackout" ? .7 : .45;
    R.bolt = {t: g.t, az: b.az, el: b.el, col, big: !!b.big, seed: (b.seed | 0) + R.pat};
    fxFlash(b.big ? .95 : .5 + .3 * .9, col); g.sfx("crash"); R.shk = Math.max(R.shk, (b.big ? .9 : .45) * (.6 + q * .6)); R.light = 1;
    if(Math.random() < .6) fxBoom(b.big ? "ピカッ！！ ドーン！！" : "ピカッ！", b.big ? 1.6 : 1.0);
    R.thq.push(g.t + (b.big ? .15 : .35));
    if(R.P.th === "blackout" && Math.random() < .5) R.flick = Math.max(R.flick, .5);
}
function runCue(g, R, c, E){
    const k = c.k, say1 = CUE_TEXT[k];
    if(k === "bolt"){ doBolt(g, R, c); return; }
    if(k === "dark"){ R.blackUntil = E + (c.dur || 1.4); g.sfx("alarm"); return; }
    if(k === "gold"){ confetti(R, ["🎊", "✨", "⭐", "🎉"], 44); g.sfx("cheer"); return; }
    if(k === "salvo"){ R.act.push({k, t: E, dur: c.dur || 6, seed: c.seed, n: -1}); if(E > TM.open2 || (E < TM.warn - 2 && E - (R.lastToast || -9) > 4.5)){ R.lastToast = E; g.ui.toast(say1, 1400); } return; }
    R.act.push({k, t: E, dur: c.dur || 8, seed: c.seed});
    if(say1 && E < TM.warn - 2 && E - (R.lastToast || -9) > 4.5){ R.lastToast = E; g.ui.toast(say1, 1800); }
    if(k === "bells"){ g.sfx("bell"); setTimeout(() => { try{ g.sfx("bell"); }catch(_e){} }, 420); setTimeout(() => { try{ g.sfx("bell"); }catch(_e){} }, 880); }
    if(k === "star" || k === "sleigh" || k === "garland") g.sfx("sparkle");
    if(k === "gifts") g.sfx("pop");
}
// ---- うごきの ばめん（のぼる・おちる・カチッ・ガクン）の こうか ----
const BOOM_UP = ["ぐんぐん のぼる！", "ビューン！", "ロケット はっしゃ！", "上へ上へ！", "ぐいーん！"];
const BOOM_STEP = ["ガシャン！", "ドーン！", "ピカーン！", "ズバーン！", "カッ！", "バシーン！", "キラーン！"];
const BOOM_FLAP = ["バタバタ！ 扉が ばたばた！", "開いて しまって開いて…！", "風が ふきこむ！", "扉が とまらない！", "ばたん！ ばたん！", "おちながら ぱかぱか！"];
const pk2 = (a, k) => a[k % a.length];
const BOOM_DN = ["ストーン！", "落ちる落ちる！", "ヒュルルル！", "ふわっ…ストン！", "すとーん！"];
function evStart(g, R, q, i){
    const span = Math.abs(q.b - q.a), big = span >= 35, pk = (a) => a[(i * 7 + (R.pat | 0)) % a.length];
    if(q.k === "rush"){ g.sfx("whoosh"); R.shk = Math.max(R.shk, big ? .55 : .3); if(big){ fxFlash(.18, "#fff6d0"); fxBoom(pk(BOOM_UP), .9); for(let j = 0; j < 3; j++) R.fw.push({t: g.t, az: (Math.random() - .5) * 2.6, el: .15 + Math.random() * .5, c: [[1, .85, .3], [.4, .9, 1], [1, .4, .7]][j], rad: 110 + Math.random() * 60}); } R.light = Math.max(R.light, .6); }
    else if(q.k === "dive"){ g.sfx("drop"); if(big) g.sfx("whoosh"); R.shk = Math.max(R.shk, big ? .9 : .5); fxFlash(big ? .3 : .15, "#ffffff"); if(big){ fxBoom(pk(BOOM_DN), 1.0); for(let j = 0; j < 2; j++) R.fw.push({t: g.t, az: (Math.random() - .5) * 2.6, el: -.1 + Math.random() * .4, c: [[1, 1, 1], [.5, .8, 1]][j], rad: 100 + Math.random() * 50}); } }
    else if(q.k === "step"){
        const n = q.i | 0, C6 = [[1, .4, .5], [.4, .9, 1], [1, .85, .3], [.7, .6, 1], [.6, 1, .6], [1, .55, .2]];
        g.sfx(n % 2 ? "clack" : "sparkle"); if(n % 3 === 0) g.sfx("pop"); if(n % 4 === 3) g.sfx("whoosh");
        R.shk = Math.max(R.shk, .3 + .12 * (n % 3)); R.light = Math.max(R.light, .7);
        fxFlash(.1 + .06 * (n % 3), ["#ffe0f0", "#e0f4ff", "#fff2c0"][n % 3]);
        for(let j = 0; j < 2; j++) R.fw.push({t: g.t, az: (Math.random() - .5) * 2.4, el: .1 + Math.random() * .55, c: C6[(n + j * 2) % 6], rad: 110 + Math.random() * 70});
        if(n % 2 === 0) fxBoom(pk(BOOM_STEP) + (span >= 5 ? "  ＋" + Math.round(span) + "階" : ""), .7);
        if(n % 3 === 2) confetti(R, R.xmas ? ["🎄", "⭐", "🎁"] : (FC[R.per] || ["✨", "⭐", "🌟", "💫"]), 9, "burst");
    }
    else if(q.k === "jolt"){ g.sfx("crash"); R.shk = Math.max(R.shk, 1); fxFlash(.4, "#ffffff"); fxBoom("ガクン！", .9); R.flick = Math.max(R.flick, .5); }
}
function evArrive(g, R, q){
    g.sfx("bell"); g.sfx("sparkle"); R.shk = Math.max(R.shk, .45);
    if(q.b - q.a >= 60) confetti(R, R.xmas ? ["🎄", "⭐", "🎁", "❄️", "🔔"] : (FC[R.per] || ["✨", "⭐", "🎊", "🌟"]), 16, "burst");
}
function startCar(g, R, a){
    R.xmas = isXmasDate(dfNow(g));
    let mt = null;
    if(R.P.sync){ const m = musicClock(); if(m) mt = musicDropTime(m, 0, R.P); }
    R.musicSync = mt != null;
    R.TM = TM = buildTM(R.P, mt);
    R.cues = planShow(R.P, TM, R.xmas, (Math.random() * 1e6) | 0); R.ci = 0; R.act = []; R.thq = []; R.bolt = null; R.fw = [];
    if(R.h && R.h.skip) R.h.skip.style.display = "none";
    g.ui.dissolve(800);   // とびらが しまった かごの 中から そのまま 出発（あかりの ちがいは とかして つなぐ）
    R.ph = "car"; R.tw.ph = "car"; R.e0 = R.t; R.E = 0; R.A.env = "tower_cur"; setSlotEnv(R); R.F = {}; R.vq = []; R.pa = true; g.lookYaw = 0; g.lookPitch = 0; R.shk = .6;
    preloadVoices([]); g.ui.toast("🛗 星空天文台ごじょうしゃ ありがとう ございます（のりじかん 約1分50秒）", 3000);
}

// ---------------------------------------------------------------------------------
//  エレベーター（のぼる → けしき・ショー → ガクン → 100かいから らっか → フィナーレ）
// ---------------------------------------------------------------------------------
function carStep(g, R, a, dt, T){
    TM = R.TM;
    const E = R.E = T - R.e0, F = R.F, S = SLOTS[R.slot], P = R.P; R.tw.E = E; R.tw.y = yAt(E, a, P);
    setSlotEnv(R);
    const at = (t, key, fn) => { if(!F[key] && E >= t){ F[key] = 1; fn(); } };
    at(.7, "v10", () => say(g, R, "tw_10"));
    at(TM.rise1, "r1", () => { g.sfx("start"); g.sfx("rumble"); R.shk = .5; });
    // ---- とちゅうの ストップ（レベルの ちらちら）----
    TM.stops.forEach((q, i) => {
        at(q.t0, "s" + i, () => { g.sfx("bell"); g.sfx("door"); R.shk = .6; });
        at(q.t0 + .3, "sb" + i, () => { R.flick = 1; fxBoom("🛗 " + q.f + "階…？", 1.4); g.ui.toast("🛗 レベル " + q.f + "：" + (i === 0 ? P.n : "また とまったよ"), 2600); });
        at(q.t0 + 2.2, "sc" + i, () => { g.sfx("door"); fxFlash(.3, "#ffe9a0"); });
        at(q.t1, "sg" + i, () => { g.sfx("door"); g.sfx("rumble"); R.shk = .5; });
    });
    if(TM.stops.length) at(TM.stops[0].t0 + .4, "v11", () => say(g, R, "tw_11"));
    else at(8, "v11", () => say(g, R, "tw_11"));
    // 10かいごとに チン（のぼっている あいだ）
    TM.ev.forEach((q, i) => {
        at(q.t, "e" + i, () => evStart(g, R, q, i));
        if(q.k === "rush" && Math.abs(q.b - q.a) >= 35) at(q.t1 - .05, "ea" + i, () => evArrive(g, R, q, i));
    });
    at(TM.top, "tp", () => { g.sfx("bell"); R.shk = .7; fxFlash(.3, "#fff6d0"); fxBoom("🛗 100階！ てっぺん！", 1.8); });
    at(TM.open, "op", () => { g.sfx("door"); g.sfx("sparkle"); fxFlash(.6, S.bg); });
    at(TM.view, "vv", () => { say(g, R, S.voice); g.sfx("sparkle"); fxBoom(S.ic + " " + S.jp + "の星空天文台！", 1.8); g.ui.toast((R.xmas ? "🎄 メリークリスマス！ " : (GREET[R.per] || "⚡ ")) + P.n, 3000); });
    if(R.musicSync) at(TM.view + 3, "ms", () => g.ui.toast("🎵 きょくに あわせて おちるよ…", 2600));
    // ---- ルルナの おしゃべり（のりものの なか）----
    at(5.2, "l01", () => say(g, R, "tw_l01"));
    at(Math.max(TM.rise1 + 9, TM.top - 4), "l02", () => { if(laneIdle()) say(g, R, "tw_l02"); });   // 前の せりふが 残って いる ときは 言わない（回廊の せりふが おくれない ように）
    if(TM.warn - TM.gal1 > 6) at(TM.gal1 + .3, "l03", () => say(g, R, "tw_l03"));   // 2027-01-02：回廊の あと（あとに 続く「ひもが ほどける」に つながる）
    at(TM.warn - 3.0, "l04", () => say(g, R, "tw_l04"));
    // ---- 星の回廊：前へ すべり出して、後ろへ 引きもどされる ----
    at(TM.gal0 + .3, "gd", () => { g.sfx("door"); g.sfx("sparkle"); });
    at(TM.gal0 + .9, "g1", () => say(g, R, "tw_g1"));
    at(TM.gal0 + 6.4, "g2", () => { say(g, R, "tw_g2"); g.sfx("bell"); });
    at(TM.gal0 + 10.9, "g3", () => { say(g, R, "tw_g3"); g.sfx("sparkle"); });
    at(TM.gal0 + 13.2, "gp", () => { g.sfx("rumble"); R.shk = Math.max(R.shk, .5); });
    at(TM.gal0 + 14.1, "g4", () => { say(g, R, "tw_g4"); g.sfx("whoosh"); });
    at(TM.gal0 + 17.0, "ga", () => { g.sfx("clack"); R.shk = Math.max(R.shk, .8); });
    at(TM.drops[0].t + .15, "l05", () => say(g, R, "tw_l05"));
    at(TM.drops[TM.drops.length - 1].t + (TM.drops.length > 1 ? .2 : 1.6), "l06", () => say(g, R, "tw_l06"));
    at(TM.fall + 1.3, "l07", () => say(g, R, "tw_l07"));
    if(TM.hang) at(TM.hangT0 + .5, "l08", () => say(g, R, "tw_l08"));
    at(TM.open2 + .1, "l09", () => say(g, R, "tw_l09"));
    at(TM.warn, "v12", () => { say(g, R, "tw_12"); g.sfx("alarm"); R.flick = 1; });
    at(TM.close, "cl", () => { g.sfx("door"); g.sfx("alarm"); R.shk = .6; });
    at(TM.close + 2.2, "cl2", () => { g.sfx("door"); fxFlash(.5, "#ffffff"); R.shk = .5; });
    // ---- えんしゅつの よてい ----
    while(R.ci < R.cues.length && E >= R.cues[R.ci].t) runCue(g, R, R.cues[R.ci++], E);
    while(R.thq.length && g.t >= R.thq[0]){ R.thq.shift(); g.sfx("rumble"); if(Math.random() < .5) fxBoom("ゴロゴロ…！", 1.2); }
    for(const e of R.act){ if(e.k === "salvo"){ const n = Math.floor((E - e.t) / .7); if(n !== e.n && E < e.t + e.dur - .6){ e.n = n; const r = rs(n * 97 + e.seed % 997 + 5), az = (r() - .5) * 1.8, el = .1 + r() * .4, c = [[1, .8, .3], [1, .4, .7], [.4, .9, 1], [.7, .6, 1], [.6, 1, .6], [1, .3, .3]][Math.floor(r() * 6)]; R.fw.push({t: g.t, az, el, c, rad: 120 + r() * 60}); g.sfx(n % 2 ? "pop" : "sparkle"); } } }
    while(R.fw.length > 14) R.fw.shift();
    R.act = R.act.filter((e) => E < e.t + e.dur + 1);
    if(E > TM.rise1 && E < TM.warn && Math.random() < dt * .5){ R.shk = Math.max(R.shk, .3); }
    TM.drops.forEach((dd, i) => at(dd.t, "d" + i, () => { g.sfx("drop"); g.sfx("crash"); R.shk = 1.2; fxFlash(.5, "#ffffff"); fxBoom(i % 2 ? "ガクン！！" : "ガクン！", 1.0); }));
    at(TM.shout, "v30", () => { say(g, R, "tw_30"); });
    at(TM.fall - .6, "wk", () => { g.sfx("alarm"); R.flick = 1; });
    at(TM.fall, "fl", () => { g.sfx("drop"); g.sfx("whoosh"); R.shk = .8; fxBoom("100階から 1階へ！！", 1.8); });
    at(TM.fall + .25, "v13", () => say(g, R, "tw_13", {pri: 0}));
    if(TM.hang){
        at(TM.hangT0, "hg", () => { g.sfx("crash"); g.sfx("alarm"); R.shk = 1.4; fxFlash(.6, "#ffffff"); fxBoom(TM.hang + "階で ガクン！ ひっかかった！？", 1.6); });
        at(TM.fall2 - .7, "hg2", () => { g.sfx("alarm"); R.flick = 1; });
        at(TM.fall2, "hg3", () => { g.sfx("drop"); g.sfx("whoosh"); R.shk = .8; fxBoom("ふたたび らっか！！", 1.6); });
    }
    at(TM.photo, "ph", () => { R.tw.photo++; g.sfx("shutter"); const sp = Math.round(fallSpeed(a, P) * 3.6); dropPhoto(R, {title: TW_NAME + "　" + SEA[R.sea].ic + SEA[R.sea].jp + "・" + S.jp + "の ドロップ ショット！", sub: sp + " km/h　パターン " + (R.pat + 1) + "／" + PAT.length + "「" + P.n + "」", seed: R.pat + R.tw.photo, faces: S.faces, bg: S.bg, flashFn: fxFlash, sfx: () => g.sfx("shutter"), hold: 3600}); });
    at(TM.photo + .4, "v14", () => say(g, R, "tw_14"));
    at(TM.landStart, "lnd", () => { g.sfx("crash"); R.shk = 1.4; fxFlash(.6, "#ffffff"); fxBoom("ドスン！", 1.1); });
    at(TM.bounce, "bn", () => { g.sfx("boing"); R.shk = .6; });
    at(TM.rest, "rt", () => { g.sfx("crash"); R.shk = 1; });
    at(TM.open2, "o2", () => { g.sfx("door"); g.sfx("bell"); g.sfx("cheer"); fxFlash(.5, "#fff6d0"); confetti(R, R.xmas ? ["🎄", "⭐", "🎁", "❄️", "🔔"] : (FC[R.per] || ["🎉", "✨", "🎊", "⭐"]), 44); });
    at(TM.bye, "v15", () => say(g, R, "tw_15"));
    at(TM.again, "v31", () => say(g, R, "tw_31"));
    at(TM.end - 1.7, "shut", () => { g.sfx("door"); g.ui.toast("🛗 とびらが しまります。出口の 階へ まいります", 1800); });
    // ---- らっか中、とびらが「ばたん！ ぱかっ！」と ひらいたり しまったり ----
    { const fl = flapState(E, TM);
        if(fl.on && fl.idx !== F.fi){
            F.fi = fl.idx; const op = fl.idx % 2 === 0, k = fl.idx >> 1;
            if(op){ g.sfx("door"); g.sfx("whoosh"); R.shk = Math.max(R.shk, .7); fxFlash(.16, k % 2 ? "#cfe8ff" : "#fff2c0"); R.flick = Math.max(R.flick, .25);
                if(k === 0) fxBoom("ばたん！ とびらが ひらいた！！", 1.2); else if(k % 2 === 0) fxBoom(pk2(BOOM_FLAP, k), .8);
                for(let j = 0; j < 3; j++) R.fw.push({t: g.t, az: (Math.random() - .5) * 2.8, el: -.2 + Math.random() * .5, c: [[1, .4, .5], [.4, .9, 1], [1, .85, .3], [.7, .6, 1]][(k + j) % 4], rad: 90 + Math.random() * 60});
                if(k % 2 === 1) confetti(R, R.xmas ? ["🎄", "⭐", "❄️"] : (FC[R.per] || ["✨", "⭐", "💫"]), 8, "burst");
            } else { g.sfx("clack"); R.shk = Math.max(R.shk, .45); }
        }
        if(!fl.on) F.fi = undefined;
    }
    // ---- スピードせん・しんぞう ----
    const vy = (yAt(E + .04, a, P) - yAt(E - .04, a, P)) / .08, k = clamp(-vy / (fallSpeed(a, P) * .85), 0, 1), kup = clamp(vy / 9, 0, 1), kdn = clamp(-vy / 14, 0, 1);
    speedLines(R, Math.max(k, kup * .6, kdn * .8), k > .1 || kdn > .2 ? "rgba(255,255,255,.75)" : "rgba(255,226,150,.6)");
    if(E > TM.rise1 && E < TM.warn && (E * 2 | 0) !== F.rb){ F.rb = E * 2 | 0; if((E * 2 | 0) % 8 === 0) g.sfx("rumble"); }
    // ---- まくの くらさ ----
    // 2026-12-23：黒い ちかちか（1びょうに なんかいも まっくら）・まっくら（R.blackUntil）・はじめの 暗転は すべて やめた。くらく なる 場面も ゆっくり すこしだけ（けしきは いつも 見える）
    const inStop = TM.stops.some((q) => E > q.t0 + .2 && E < q.t0 + 2.8);
    const low = inStop || (E > TM.warn && E < TM.close + 1.2) || (E > TM.fall - .7 && E < TM.fall) || (TM.hang && E > TM.fall2 - .7 && E < TM.fall2);
    const want = R.blackUntil && E < R.blackUntil ? .3 : low ? .16 : 0;
    R.dim = (R.dim || 0) + clamp(want - (R.dim || 0), -dt * .5, dt * .5);
    R.h.blk.style.opacity = R.dim < .005 ? "0" : R.dim.toFixed(3);
    if(E >= TM.end){ R.done = true; R.doneT = T; dropReset(R); }
}

function hudTick(g, R, a){
    const S = SLOTS[R.slot];
    R.h.top.innerHTML = "<span class='xpill' style='border:2px solid #ffd86a;box-shadow:0 0 14px rgba(255,200,80,.7)'>🔭 星空天文台　" + SEA[R.sea].ic + SEA[R.sea].jp + " " + S.ic + S.jp + (R.xmas ? " 🎄" : (FC[R.per] ? " " + FC[R.per][0] : "")) + "</span>";
    if(R.ph === "car"){
        const E = R.E, y = yAt(E, a, R.P), fl = floorOf(y, a), left = Math.max(0, Math.ceil(TM.end - E)), mm = Math.floor(left / 60), ss = ("0" + (left % 60)).slice(-2);
        const falling = E >= TM.fall - .1 && E < TM.landStart + 1, vyH = (yAt(E + .06, a, R.P) - yAt(E - .06, a, R.P)) / .12 / ((a.H - a.y0) / 99);
        R.h.fl.innerHTML = "<span class='xpill' style='border:2px solid #ff6a5a;color:#ff9a8a;letter-spacing:.1em'>🛗 " + fl + "階／100" + (fl >= 100 && E >= TM.top && E < TM.lkEnd ? " ★てっぺん" : falling || vyH < -6 ? " ↓" : vyH > 6 ? " ↑" : "") + "　⏱ " + mm + ":" + ss + "</span>";
        R.h.hint.innerHTML = E > TM.gal0 + .5 && E < TM.gal0 + 17 ? "<span class='xpill'>星の回廊（指で見まわせます）</span>" : E > TM.drops[0].t - .5 && E < TM.rest ? "<span class='xpill'>しっかり つかまって…！</span>" : E > TM.open && E < TM.lkEnd ? "<span class='xpill'>まわりを みわたしてみよう（指で みまわせる）</span>" : "";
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
    let Q = SEA[R.sea || "autumn"]; if(R.xmas) Q = Object.assign({}, Q, {c1: [1, .2, .25], c2: [.25, 1, .4]});   // クリスマス：あかと みどりの ひかり
    seaFall(D, X + 2, 0, Z, 9, 9, 7, 46, R, T, false);
    // かべの かざり（きせつの いろの あかりの おび）
    for(let i = 0; i < 14; i++){ const z = -10 + i * 20 / 13, c = i % 2 ? Q.c1 : Q.c2; glow(D, [X + 12.6, 6.9, Z + z], 1.0, c, .8 + .2 * sn(T * 3 + i), 1.0); glow(D, [X - 8.6, 6.9, Z + z], .9, c, .6, .9); }
    for(const s of [-1, 1]) for(let k = 0; k < 6; k++) glow(D, [X + 2 + (k - 2.5) * 3.4, 6.9 + sn(k + T) * .1, Z + s * 10.5], .9, k % 2 ? Q.c1 : Q.c2, .75, .9);
}
function seaOutside(D, eye, R, T){ seaFall(D, eye[0], eye[1] - 6, eye[2], 14, 14, 16, 40, R, T, true); }

export function carDyn(D, px, py, pz, yaw, open, S, flick, g){
    mdl(D, "tw_cabin", px, py, pz, yaw, 1);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for(const sg of [-1, 1]){ const lx = sg * (.875 + open * 1.0), lz = 1.9; D.push({m: "tw_door", x: px + lx * c + lz * s, y: py, z: pz - lx * s + lz * c, yaw: yaw + PI, sx: 1, sy: 1, sz: 1}); }
    const la = 1, col = S.lamp;   // 2027-01-02：かごの あかりは ずっと 同じ 明るさ（一瞬 暗くなる のを なくした）
    glow(D, [px, py + 2.75, pz], 1.8, col, .5 * la, 1.4); glow(D, [px, py + 2.4, pz], 3.6, col, .08 * la, 2.4);   // 2026-12-23：てんじょうの かすみを 小さく（真下に 来たとき きゅうに 暗く 見えないように）
    for(const sg of [-1, 1]){ const lx = sg * 1.5, lz = -.4; glow(D, [px + lx * c + lz * s, py + 1.6, pz - lx * s + lz * c], 1.1, mix3(col, [1, .8, .4], .5), .5 * la, 1.4); }
}

// ---- ルルナ：てんじょうの ひもに つるされた きんいろの おまもり。 のぼる ほど わくわく／ひもが ゆるんで ガクンで うかび／らっかで てんじょうへ ぷかぷか ----
function lunaDyn(D, eye, y, E, T, R, S){
    const TMx = R.TM; if(!TMx) return;
    const sw = Math.sin(T * 1.7) * .05, sw2 = Math.cos(T * 1.3) * .04;
    let up = 0, shake = 0;
    if(E > TMx.warn){ shake = .03 + clamp((E - TMx.warn) / 6, 0, 1) * .05; up += clamp((E - TMx.warn - 2) / 3, 0, 1) * .12; }    // ひもが ゆるんで さがる／ふるえる
    for(const d of TMx.drops){ const u = (E - d.t) / (d.dur + .6); if(u > 0 && u < 1) up += Math.sin(u * PI) * .5; }                // ガクンで ふわっと うく
    const fe = E - TMx.fall; if(fe > -.3 && E < TMx.landStart + .9){ const k = clamp((fe + .3) / 1.3, 0, 1); up += k * .8; shake += .06 * k; }   // らっかで てんじょうまで ういて ぶるぶる
    if(TMx.hang && E >= TMx.hangT0 && E < TMx.fall2){ up = .25 + Math.sin((E - TMx.hangT0) * 5) * .1; shake = .04; }               // ひっかかって ぷらんぷらん
    if(E > TMx.landStart + .9) up = Math.max(0, .8 * Math.exp(-(E - TMx.landStart - .9) * 4)) - 0;
    const jx = shake * Math.sin(T * 43), jz = shake * Math.cos(T * 37), sc = .44, base = y + 3.02 - 3.3 * sc;
    const x = eye[0] - .8 + sw + jx, yy = base + up * .7, z = eye[2] + 1.4 + sw2 + jz;
    mdl(D, "tw_luna", x, yy, z, PI + .45 + Math.sin(T * .9) * .35 + (up > .3 ? Math.sin(T * 9) * .3 : 0), sc);
    glow(D, [x, yy + 1.2 * sc, z], 1.0 + up * .8, [1, .9, .5], .28 + .35 * Math.min(1, up + shake * 6), 1.0);
}
function towerDyn(g, R, D){
    if(R.ph === "car") carScene(g, R, D); else{ lobbyScene(g, R, D); vestDyn(D, g.t, LB[0] + TV_OX, LB[2], [1, .85, .5], R.enT < ENTW ? clamp((entX(R.enT) - (TV_OX + VEST.dH + .6)) / 2.4, 0, 1) : 1, true); }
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
    // ---- ルルナ（台座の 上）：光る → 浮かんで 回る → きえる → てっぺんの 星（2026-12-23）----
    { const lx = X + 4.75, lz = Z + 1.9, sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
        mdl(D, "tw_luna_stand", lx, 0, lz, 0, 1);
        const u = R.F.lv ? T - R.F.lv : -1;
        if(!R.F.lunaGone && u < 3.4){ const k = u < 0 ? 0 : sm(u / 3.0), y = 2.02 + k * 1.3 + sn(T * 2.2) * .03 * (1 + k);
            D.push({m: "tw_luna_lobby", x: lx, y, z: lz, yaw: -PI / 2 + (u < 0 ? sn(T * .8) * .25 : k * k * 14), sx: .82, sy: .82, sz: .82});
            glow(D, [lx + .25, y + .7, lz], 1.9 + k * 1.6, [1, .9, .5], .5 + .25 * k + .06 * sn(T * 2), 1.9 + k * 1.6);
            if(k > 0) for(let i = 0; i < 8; i++){ const a = T * (2 + k * 3) + i * .785, rr = .6 + k * .4; D.push({s: "star", x: lx + cs(a) * rr, y: y + .6 + sn(a * 1.3) * .3, z: lz + sn(a) * rr, w: .22, h: .22, c: [1, .95, .6], a: .4 + .5 * k}); } }
        else if(!R.F.lunaGone && u < 6.4){ const v = u - 3.4;   // きえた あと：星の つぶが ゆっくり ひろがる（まぶしい ひかりは 出さない）
            glow(D, [lx, 3.9, lz], 2.6, [1, .93, .75], .4 * Math.max(0, 1 - v / 1.2), 2.6);
            for(let i = 0; i < 24; i++){ const a = i * 2.399, sp = .7 + (i % 5) * .3, rr = v * sp; D.push({s: "star", x: lx + cs(a) * rr, y: 3.7 + sn(a * 1.7) * rr * .6 + v * .9, z: lz + sn(a) * rr * .5, w: .26, h: .26, c: [1, .9, .55], a: Math.max(0, 1 - v / 3)}); } }
        if(R.F.lstar){ const k = sm((T - R.F.lstar) / 2.2), pulse = .82 + .18 * sn(T * 2.4), sx = X + 9, sy = 6.7, sz = Z - 1.4;
            glow(D, [sx, sy, sz], 1.6 + k * 1.6, [1, .95, .6], k * pulse, 1.6 + k * 1.6); D.push({s: "star", x: sx, y: sy, z: sz, w: .7 + k * .7, h: .7 + k * .7, c: [1, 1, .85], a: k}); }
    }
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
    if(R.xmas){   // クリスマス：ツリー・プレゼント・かざり
        for(const z of [-5.6, 5.6]){ mdl(D, "tw_tree", X + 11, 0, Z + z, T * .1, 1.15); glow(D, [X + 11, 6.9, Z + z], 3.2, [1, .9, .5], .8 + .2 * sn(T * 4), 3.2);
            for(let o = 0; o < 16; o++){ const rr = rs(o * 19 + (z > 0 ? 7 : 1)), hh = .9 + rr() * 4.3, rad = (2.0 - (hh - .6) / 4.75 * 1.5) * 1.15 * .95, th = rr() * TAU + T * .1; glow(D, [X + 11 + cs(th) * rad, hh * 1.15, Z + z + sn(th) * rad], .38, [[1, .25, .3], [1, .85, .3], [.4, .75, 1], [1, .55, .85]][o % 4], .55 + .45 * sn(T * 3 + o * 2), .38); } }
        for(let i = 0; i < 10; i++){ const rr = rs(i * 23 + 5), x = X + 1.6 + rr() * 9.4, z = Z + (rr() > .5 ? 1 : -1) * (3.1 + rr() * 2.2), sc = .6 + rr() * .5; mdl(D, "tw_gift" + (i % 3), x, sc * .5, z, rr() * TAU, sc); }
        for(let r = 0; r < 2; r++) for(let i = 0; i <= 30; i++){ const q = i / 30, zz = Z - 10 + q * 20, yy = 6.6 - r * .5 - .35 * sn(PI * ((q * 5) % 1)); glow(D, [X + 12.4, yy, zz], .55, [[1, .25, .3], [.3, 1, .45], [1, .85, .3], [.4, .7, 1]][(i + r) % 4], .5 + .5 * sn(T * 4 + i), .55); }
    }
    else if(FEST[R.per]){   // お正月・冬・春・夏・秋：クリスマスの ツリー・プレゼント・ひかりの かざり と おなじ ばしょ
        const F = FEST[R.per];
        for(const z of [-5.6, 5.6]){ mdl(D, F.tree[0], X + 11, 0, Z + z, (z > 0 ? 1 : 0), 1.7 * F.tree[1]); glow(D, [X + 11, F.tree[2] * 1.7 + .5, Z + z], 3.0, F.cols[0], .7 + .2 * sn(T * 3 + z), 3.0);
            for(let o = 0; o < 12; o++){ const th = o / 12 * TAU + T * .12; glow(D, [X + 11 + cs(th) * 1.6, .7 + (o % 4) * .55, Z + z + sn(th) * 1.6], .34, F.cols[o % 2], .5 + .45 * sn(T * 3 + o * 2), .34); } }
        for(let i = 0; i < 10; i++){ const rr = rs(i * 23 + 5), x = X + 1.6 + rr() * 9.4, z = Z + (rr() > .5 ? 1 : -1) * (3.1 + rr() * 2.2), sc = (.7 + rr() * .5) * F.gift[1]; mdl(D, F.gift[0], x, 0, z, rr() * TAU, sc); }
        for(let r = 0; r < 2; r++) for(let i = 0; i <= 30; i++){ const q = i / 30, zz = Z - 10 + q * 20, yy = 6.6 - r * .5 - .35 * sn(PI * ((q * 5) % 1)); glow(D, [X + 12.4, yy, zz], .5, F.cols[(i + r) % 2], .5 + .45 * sn(T * 3 + i), .5); }
        for(let k = 0; k < 24; k++){ const rr = rs(k * 17 + 2), f = F.fall > 0 ? (T * (.2 + rr() * .3) * F.fall + rr()) % 1 : 1 - ((T * (.2 + rr() * .2) * -F.fall * 2 + rr()) % 1); glow(D, [X - 7 + rr() * 19, 6.6 - f * 6.4, Z - 9 + rr() * 18], .22 + rr() * .1, k % 3 ? F.flake : F.cols[k % 2], .8 * sn(f * 3.14), .25); }
    }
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
    carDyn(D, X, 0, Z + CAB_Z, PI, open, S, R.flick, g);
    void r;
}

function carScene(g, R, D){
    const a = R.a, T = g.t, E = R.E, y = yAt(E, a, R.P), S = SLOTS[R.slot], eye = [a.c[0], y + 1.38, a.c[1] + 4.4 + zOffAt(E, R.TM || TM)];
    TM = R.TM || TM; const open = Math.min(doorOpen(E), 1 - ease(clamp((E - (TM.end - 1.7)) / 1.2, 0, 1)));   // ドアは ほとんど あいている（しまるのは ほんの すうびょう だけ）。2026-12-26：おわりは とびらを しめてから 出口の 階へ（庭が 見えた まま べつの 場所へ かわらない ように）
    carDyn(D, eye[0], y, eye[2], 0, open, S, R.flick, g);
    lunaDyn(D, eye, y, E, T, R, S);
    galleryDyn(g, D, a, E);
    sky(g, R, D, eye, S, T, E); seaOutside(D, eye, R, T);
    stormFx(g, R, D, eye, T, E);
    rushFx(g, R, D, eye, T, E, a);
    for(const e of R.act) drawFx(D, eye, E, e);
    if(R.slot === "night" || R.slot === "evening") townLights(D, eye, S, T, R.slot === "night" ? 1 : .55);
    for(const f of R.fw){ const age = T - f.t; if(age > 2.4) continue; const c0 = dirP(eye, f.az, f.el, f.rad), nn = 36, fade = age < .12 ? 1 : Math.max(0, 1 - (age - .12) / 2.2); if(age < .25) glow(D, c0, 40, [1, 1, 1], .9 * (1 - age * 3), 40);
        for(let i = 0; i < nn; i++){ const th = i / nn * TAU, ph2 = ((i * 7) % 5) / 5 * PI * .9 + .1, sp = 52 * (.7 + .3 * ((i * 13) % 7) / 7), sgn = i % 2 ? 1 : -1; const dx = cs(th) * sn(ph2), dy = cs(ph2), dz = sn(th) * sn(ph2); const q = [c0[0] + dx * sp * age * sgn, c0[1] + dy * sp * age * sgn - age * age * 5, c0[2] + dz * sp * age * sgn]; glow(D, q, 5.5 * (1 - age * .25), i % 3 ? f.c : [1, 1, 1], (R.slot === "day" || R.slot === "morning" ? .7 : .95) * fade, 5.5); } }
}

// ---- 星の回廊：てっぺんの とびらから 前へ のびる 光の 橋。 アーチが 順に 立ち、歯車・星座・大きな 望遠鏡が 出むかえる（点滅しない）----
const CONSTEL = [
    [[0, 0], [1.1, .9], [2.0, .2], [2.9, 1.1], [3.9, .1], [2.0, -.7], [0, 0]],                 // かんむり
    [[0, 0], [.8, .8], [1.9, .9], [2.4, -.1], [1.4, -.6], [.8, .8], [1.4, -.6], [2.2, -1.4]],   // かぎ
    [[0, .2], [1.0, -.5], [2.6, -.5], [3.5, .3], [1.8, .3], [1.8, 1.9], [3.0, .6], [1.8, .3], [0, .2]]   // ふね
];
function galleryDyn(g, D, a, E){
    const Tm = TM; if(!Tm || Tm.gal0 == null) return; const u = E - Tm.gal0; if(u < 0 || u > GAL_SEC + .6) return;
    const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, out = 1 - sm((u - 17) / 1.5), k = sm(u / 2.0) * out; if(k < .01) return;
    const x0 = a.c[0], y0 = floorToY(100, a), z0 = a.c[1] + 4.4, T = g.t;
    D.push({m: "tw_rail", x: x0, y: y0, z: z0 + 1.6, yaw: 0, sx: 1, sy: 1, sz: k});   // 橋は とうから 前へ のびて いく
    for(let i = 0; i < 24; i++){ const z = z0 + 2 + i * 1.1; if(i * 1.1 > 25.4 * k) break; for(const s of [-1, 1]) glow(D, [x0 + s * 1.15, y0 - .22, z], .42, [1, .86, .45], .55 * out); }
    for(let i = 0; i < 5; i++){ const kk = sm((u - .6 - i * .8) / 1.1) * out; if(kk < .02) continue; const z = z0 + 6 + i * 4.5;
        D.push({m: "tw_arch", x: x0, y: y0, z, yaw: 0, sx: kk, sy: kk, sz: kk});
        glow(D, [x0, y0 + 4.95, z], 2.0, i % 2 ? [.6, .85, 1] : [1, .85, .45], .5 * kk, 2.0);
        for(const s of [-1, 1]) glow(D, [x0 + s * 3.2, y0 + 2.7, z], 1.1, i % 2 ? [.6, .85, 1] : [1, .8, .5], .4 * kk, 1.1); }
    // 大きな 歯車（左右で ゆっくり まわる。ふちの 明かりで 真鍮の 歯車に 見える）
    const GR = [[-6.4, 1.6, 8.5, 2.6, "tw_gearG", .42], [6.6, .4, 12.5, 3.2, "tw_gearB", -.34], [-6.0, 4.6, 17, 1.8, "tw_gearS", -.7], [6.2, 4.4, 20.5, 2.0, "tw_gearG", .6], [-7.0, -.6, 23, 3.4, "tw_gearB", .28]];
    for(const [dx, dy, dz, r, m, sp] of GR){ const kk = sm((u - 1.2 - dz * .12) / 1.4) * out; if(kk < .02) continue; D.push({m, x: x0 + dx, y: y0 + dy, z: z0 + dz, yaw: 0, rx: T * sp, sx: r * kk, sy: r * kk, sz: r * kk}); glow(D, [x0 + dx * .96, y0 + dy, z0 + dz], r * 1.1, [1, .82, .45], .2 * kk, r * 1.1);
        for(let i = 0; i < 24; i++){ const th = i / 24 * TAU + T * sp; glow(D, [x0 + dx - Math.sign(dx) * (r * .16 + .12) * kk, y0 + dy + cs(th) * r * 1.12 * kk, z0 + dz + sn(th) * r * 1.12 * kk], .36, [1, .88, .5], .9 * kk, .36); } }
    // 星座（星が 順に むすばれる）
    CONSTEL.forEach((pts, c) => { const side = c === 1 ? 1 : -1, bz = z0 + 9 + c * 6.5, by = y0 + 3.0 + (c % 2) * .7, bx = x0 + side * 4.6, n = (pts.length - 1) * sm((u - 6 - c * 1.6) / 2.6);
        for(let i = 0; i < pts.length; i++){ if(i > n + .01) break; const q = pts[i], p0 = [bx, by + q[1], bz + q[0]]; D.push({s: "star", x: p0[0], y: p0[1], z: p0[2], w: .5, h: .5, c: [1, .96, .75], a: .95 * out}); glow(D, p0, .9, [.75, .85, 1], .4 * out, .9);
            if(i < pts.length - 1){ const nx = pts[i + 1], part = Math.min(1, n - i); for(let j = 1; j < 7; j++){ const f = j / 7; if(f > part) break; glow(D, [bx, by + lerp(q[1], nx[1], f), bz + lerp(q[0], nx[0], f)], .17, [.7, .85, 1], .7 * out, .17); } } } });
    // ういて いる ランタン
    for(let i = 0; i < 22; i++){ const rr = rs(i * 31 + 7), sx = (i % 2 ? 1 : -1) * (3.6 + rr() * 4.5), zz = z0 + 4 + rr() * 26, yy = y0 - 1.4 + ((rr() + T * .025) % 1) * 7, kk = sm((u - 1.5 - rr() * 3) / 2) * out; if(kk < .02) continue;
        glow(D, [x0 + sx + sn(T * .5 + i) * .3, yy, zz], .5, [1, .72, .35], .85 * kk, .62); glow(D, [x0 + sx + sn(T * .5 + i) * .3, yy, zz], 1.6, [1, .6, .2], .2 * kk, 1.6); }
    // 回廊の 果て：大きな 望遠鏡と 回る 星の 輪
    const ks = sm((u - 2.5) / 2.5) * out; if(ks > .02){ const cx = x0, cy = y0 + .2, cz = z0 + 31;
        D.push({m: "tw_scope", x: cx, y: cy, z: cz, yaw: 0, sx: ks, sy: ks, sz: ks}); glow(D, [cx, cy + 3.3, cz - 2.2], 2.4, [.55, .8, 1], .55 * ks, 2.4);
        for(let ring = 0; ring < 3; ring++){ const rad = 4.2 + ring * .7, tilt = .5 + ring * .9, spin = T * (.22 + ring * .09) * (ring % 2 ? -1 : 1);
            for(let i = 0; i < 30; i++){ const th = i / 30 * TAU + spin, px = cs(th) * rad, py = sn(th) * rad * cs(tilt), pz = sn(th) * rad * sn(tilt) * .5; glow(D, [cx + px, cy + 2.2 + py, cz + pz], i % 6 === 0 ? .6 : .28, ring === 1 ? [.6, .85, 1] : [1, .85, .45], .8 * ks); } }
        glow(D, [cx, cy + 3, cz + 3], 16, [.45, .35, .9], .12 * ks, 12); }
}

// ---- ド派手：はやい とき（のぼる・おちる）に、 まわりを ひかりの たまが ビュンビュン とおりすぎる ----
function rushFx(g, R, D, eye, T, E, a){
    const vy = (yAt(E + .05, a, R.P) - yAt(E - .05, a, R.P)) / .1, spd = clamp(Math.abs(vy) / 14, 0, 1);
    if(spd < .08) return;
    const C = [[1, .4, .5], [.4, .9, 1], [1, .85, .3], [.7, .6, 1], [.6, 1, .6], [1, .55, .2]], falling = vy < 0, n = 56;
    for(let i = 0; i < n; i++){
        const ph = i * 17.3, per = 150, yy = ph + per * Math.round((eye[1] - ph) / per), ang = i * 2.399 + (i % 3) * .4, rad = 6 + (i % 7) * 3.2;
        const col = C[i % 6], al = (.35 + .5 * spd) * (.6 + .4 * sn(T * 6 + i));
        glow(D, [eye[0] + cs(ang) * rad, yy, eye[2] + sn(ang) * rad - 2], .5 + spd * .7, col, al, 3 + spd * 11);
        if(i % 4 === 0) glow(D, [eye[0] + cs(ang) * rad, yy, eye[2] + sn(ang) * rad - 2], 2.6, col, al * .35, 9 + spd * 16);
    }
    // はしらの ように のびる ひかりの おび（おちている とき は まっしろ・のぼる とき は きんいろ）
    for(let j = 0; j < 4; j++){ const ang = j * PI / 2 + T * .8, rad = 3.6; glow(D, [eye[0] + cs(ang) * rad, eye[1] + (falling ? 6 : -6), eye[2] + sn(ang) * rad - 1], .35, falling ? [1, 1, 1] : [1, .85, .45], .5 * spd, 14 + spd * 22); }
}

// ---- あらし（くも・オーロラ・いなずま）----
function stormFx(g, R, D, eye, T, E){
    const k = clamp((E - TM.rise1) / 2, 0, 1) * (1 - clamp((E - (TM.fall + 2.4)) / 1.5, 0, 1));
    const stormy = R.P.th === "storm" || R.P.th === "blackout" || R.P.th === "gold";
    if(k > 0 && (stormy || R.bolt)) cloudsFx(D, eye, T, [.55, .62, .9], (stormy ? .5 : .3) * clamp(k, 0, 1), 24, null);   // あらしぐも
    const B = R.bolt; if(!B) return; const age = g.t - B.t, life = B.big ? 1.8 : 1.4; if(age > life) { R.bolt = null; return; }
    // 2027-01-02：いなずまは チカチカ させず、すうっと 光って すうっと 消える。空ぜんたいは 明るく しすぎない
    const fl = Math.min(1, age / .35) * Math.min(1, (life - age) / (life * .65)), c = (() => { const h = B.col.replace("#", ""); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; })();
    const r = rs(B.seed), n = B.big ? 20 : 14; let az = B.az, el = .98; const pts = [];
    for(let i = 0; i < n; i++){ az += (r() - .5) * .08; el -= (B.big ? .052 : .058); pts.push([az, el]); const sz = B.big ? 17 : 11; glow(D, dirP(eye, az, el, 330), sz, [1, 1, 1], .95 * fl, sz); glow(D, dirP(eye, az, el, 330), sz * 3, c, .45 * fl, sz * 3); }
    for(let b = 0; b < (B.big ? 3 : 1); b++){ const i0 = 4 + Math.floor(r() * (n - 8)); let a2 = pts[i0][0], e2 = pts[i0][1]; const dir = r() < .5 ? -1 : 1; for(let j = 0; j < 6; j++){ a2 += dir * (.03 + r() * .03); e2 -= .045; glow(D, dirP(eye, a2, e2, 330), 6, c, .6 * fl, 6); } }
    glow(D, dirP(eye, B.az, .9, 330), B.big ? 320 : 220, c, (B.big ? .16 : .12) * fl, 160); glow(D, dirP(eye, B.az, .45, 360), B.big ? 520 : 380, c, .06 * fl, 200);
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
