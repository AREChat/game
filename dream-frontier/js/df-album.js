// ===== ずかん（2026-12-07）：つくった えを ぜんぶ ここで みられる =====
//  img/pk/ の えは ぜんぶ ここに ならぶ（スタンプちょうの メダル・スタンプ・かんばん・パレード・キャラ・アトラクションの なかま・しゃしんわく ほか）。
import {ATTRACTIONS} from "./df-data.js";
export const MEDAL = {wheel: 2, sky: 5, drop: 6, randcoaster: 1, parade: 20, mine: 4, ghost: 8, splash: 10, safari: 12, fairy: 13, ship: 14, cosmo: 16, worldjet: 17, sweets: 18, aurora: 19, loop: 22, cheese: 25};   // P2（まるい メダル）
export const INK = {wheel: 2, sky: 6, drop: 7, randcoaster: 1, parade: 3, mine: 5, ghost: 9, splash: 12, safari: 14, fairy: 15, ship: 16, cosmo: 18, worldjet: 19, sweets: 20, aurora: 21, loop: 24, cheese: 27};   // P3（インクの スタンプ）
const nn = (n) => String(n).padStart(2, "0");
export const medalUrl = (id) => MEDAL[id] ? "img/pk/P2/" + nn(MEDAL[id]) + ".webp" : "";
export const inkUrl = (id) => INK[id] ? "img/pk/P3/" + nn(INK[id]) + ".webp" : "";
const TITLES = {P1: "かんばん", P2: "メダル", P3: "スタンプ", P4: "しゃしんわく", PA1: "パレード・フロート", PA2: "パレードの なかま・かざり", PA3: "ホール・でんとう", C1: "キャラクター 1", C2: "キャラクター 2", W1: "ホールの かざり", W2: "パーク ぜんけい", SH2: "パーク の よぞら・ぜんけい",
    item1: "パレード・ステージ", item2: "コスモクルーズ ロボ", item3: "ふうせん・そらの のりもの", item4: "くもの うみ", item5: "クリスタル・マイン", item6: "ほら穴の ふうけい", item7: "ひかりの もりの なかま", item8: "ひかりの もり", item9: "もりの ふうけい", item10: "ミラー・ホール",
    item11: "ガイドロボ・フレーム", item12: "ギャラクシー・ループ", item13: "そらの クッション・トランポリン", item14: "スカイ・ライナー", item15: "スターゲイザー・スカイフォール", item16: "スイング", item17: "ティーカップ", item18: "メダル・ごほうび", item19: "ジェット・ワールドツアー（火星）", item20: "ジェット・ワールドツアー（木星）",
    item21: "オーロラ・スカイウィング", item22: "カート・レース", item23: "キラキラ・スイーツ", item24: "ゴースト・ギャラリー", item25: "おやしきの ぶひん", item26: "ゴースト（ハロウィン・クリスマス）", item27: "ひみつの ほうもつ", item28: "ムーンシップ・ランタン", item29: "バードスプラッシュの なかま", item30: "バードスプラッシュ", item31: "チャットの せかい", item32: "きねん しゃしん", item33: "トロフィー", item34: "ブラスター・ひかり", item35: "ふしぎサファリ", item36: "チーズいせき・なかま", item37: "チーズいせき・しかけ", item38: "チーズいせき（春・夏）", item39: "チーズいせき（秋・冬）", item40: "チーズいせき・ぜんけい"};
let IDX = null;
async function load(){ if(IDX) return IDX; try{ IDX = await (await fetch(new URL("../img/pk/index.json", import.meta.url).href)).json(); }catch(e){ IDX = {}; } return IDX; }
export async function openAlbum(ui, g){
    const I = await load(), keys = Object.keys(I).sort((a, b) => { const k = (s) => /^item/.test(s) ? 100 + (+s.slice(4)) : /^P\d/.test(s) ? +s.slice(1) : 50 + s.charCodeAt(0); return k(a) - k(b); });
    let n = 0, h = "<h2>📖 ずかん</h2><p class='hint'>パークの すみずみまで えがいた えを ぜんぶ あつめたよ。（スタンプを あつめると もっと にぎやかに！）</p><div class='album' style='max-height:62vh;overflow:auto'>";
    for(const k of keys){
        h += "<h3 style='margin:10px 0 4px;font-size:14px'>" + (TITLES[k] || k) + "　<small>" + I[k].length + "こ</small></h3><div style='display:flex;flex-wrap:wrap;gap:6px'>";
        for(const e of I[k]){ n++; h += "<img loading='lazy' alt='' src='img/pk/" + k + "/" + e[0] + ".webp' style='height:" + (e[1] / e[2] > 2.2 ? 44 : 64) + "px;max-width:" + (e[1] / e[2] > 2.2 ? 220 : 120) + "px;object-fit:contain;background:rgba(120,120,160,.25);border-radius:8px;padding:2px'>"; }
        h += "</div>";
    }
    ui.open(h + "</div><p class='hint'>ぜんぶで " + n + " まい</p>");
}
export const albumCount = () => IDX ? Object.values(IDX).reduce((t, v) => t + v.length, 0) : 0;
