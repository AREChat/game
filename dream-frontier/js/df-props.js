// ===== 立て絵・建物の正面の絵（img/prop/<名前>.webp ・ img/bld/<名前>.webp）=====
// ・木・花・岩・水晶・街灯・雲・山などを「1まいの絵」で たてる ための 共通部品（人の絵 = df-sprites.js と おなじ かんがえ）。
// ・読みこめた 絵だけが「使える」。読めない ものは、世界を つくる ときに 今までの 箱・円すいの 形にもどる（なので 絵が なくても ゲームは 動く）。
import {queuePropFiles} from "./df-qthemes.js"; import {PK_INDEX} from "./df-art-index.js"; import {propFiles as aigakuProps} from "./df-x-aigaku-art.js"; import {ART as meijiArt} from "./df-x-meiji-art.js"; import {ART as kikiArt} from "./df-x-kiki-art.js"; import {ART as shokuArt} from "./df-x-shoku-art.js"; import {ART as devilArt} from "./df-x-devil-art.js";
const SIGNS = ["wheel", "drop", "randcoaster", "parade", "ghost", "splash", "safari", "ship", "cosmo", "sweets", "cheese", "aigaku", "meiji", "kiki", "shoku", "devil"].map((i) => "prop/sign_" + i);
// お店・入園口の 絵（dream-frontier/tools/gen-shop-art.py で つくる）：名ふだに 文字の 入った お店と、かんばん
const SHOP_ART = ["stall_resto_c", "stall_toy", "stall_sweets", "stall_bake", "stall_gift", "stall_hat", "stall_ticket", "resto_grove", "resto_lagoon", "resto_yari", "resto_east"].map((n) => "bld/" + n)
    .concat(["sign_open", "sign_bag", "sign_detector", "sign_gate", "sign_exit", "sign_counter", "sign_in_resto_c", "sign_in_resto_g", "sign_in_resto_l", "sign_in_resto_y", "sign_in_resto_e", "sign_in_toy", "sign_in_snack_sw", "sign_in_snack_bk", "sign_in_gift", "sign_in_hat", "sign_area_center", "sign_area_grove", "sign_area_lagoon", "sign_area_yari", "sign_leave_open", "sign_leave_gate", "sign_leave_bag", "sign_leave_detector"].map((n) => "prop/" + n));
export const PROP_FILES = [
    "prop/tree_round", "prop/tree_cone", "prop/tree_puff", "prop/tree_bloom", "prop/tree_slim", "prop/bush_round",
    "prop/tree_indigo", "prop/tree_teal", "prop/tree_glow", "prop/tree_fruit", "prop/mushroom_big", "prop/fern_glow",
    "prop/palm_tall", "prop/palm_curve", "prop/palm_short", "prop/rock_big", "prop/rock_small", "prop/reeds",
    "prop/flowerbed_pink", "prop/flowerbed_yellow", "prop/flowerbed_white", "prop/flowerbed_violet", "prop/grass_tuft_a", "prop/grass_tuft_b", "prop/flower_tall_a", "prop/flower_tall_b",
    "prop/crystal_blue", "prop/crystal_violet", "prop/crystal_mint", "prop/crystal_rose", "prop/crystal_tall", "prop/rock_pillar",
    "prop/lamp_plaza", "prop/lamp_lantern", "prop/bench", "prop/trashcan", "prop/signpost", "prop/board_station", "prop/balloons",
    "prop/cloud_a", "prop/cloud_b", "prop/cloud_c", "prop/cloud_d", "prop/cloud_e", "prop/cloud_f", "prop/mountain_a", "prop/mountain_b", "prop/mountain_c", "prop/mountain_d",
    "bld/shop_1", "bld/shop_2", "bld/shop_3", "bld/shop_4", "bld/shop_5", "bld/shop_6", "bld/info_front", "bld/gate_front", "bld/manor_front", "bld/dome_front", "prop/lamp_garden", "prop/cheese_gate", "prop/cheese_sign", "prop/cheese_jeep", "prop/cheese_stamp", "chara/cos_base_f", "chara/cos_egg_a_f", "chara/cos_egg_b_f", "chara/cos_egg_c_f"
].concat(SIGNS, SHOP_ART, queuePropFiles(), aigakuProps(), meijiArt.propFiles(), kikiArt.propFiles(), shokuArt.propFiles(), devilArt.propFiles()).filter((n, i, a) => a.indexOf(n) === i);
const cache = {};
export function loadProp(name){
    if(cache[name]) return cache[name];
    const rec = cache[name] = {img: new Image(), ok: false, bad: false};
    rec.img.onload = () => { rec.ok = rec.img.naturalWidth > 0; }; rec.img.onerror = () => { rec.bad = true; };
    rec.img.src = new URL("../img/" + name + ".webp", import.meta.url).href;
    return rec;
}
// 全部の 絵を よみこむ（時間切れ・失敗しても そのまま すすむ）
//  2026-12-23：待ち列の ホールなどの 絵（pk/）は 遠くの 場所でしか 使わないので、起動では 待たずに、あとから 裏で 読む（起動を 軽く）
//  2026-12-25：ドラマ型5つ（AI学園・明示・危機一髪・職業選択・デビルバイト）の ものがたりの 絵（約2.7MB）も、その 乗り物の 中でしか 見えないので あとから（「あそぶ！」が 出るまでを 短く）
const DRAMA = /^prop\/(ag|mj|kk|sk|db)_/;
const LATE = (n) => n.startsWith("pk/") || DRAMA.test(n);
export function preloadProps(timeoutMs){
    const one = (n) => new Promise((res) => { const r = loadProp(n); if(r.img.complete){ res(); return; } r.img.addEventListener("load", () => res()); r.img.addEventListener("error", () => res()); });
    const now = PROP_FILES.filter((n) => !LATE(n));
    return Promise.race([Promise.all(now.map(one)), new Promise((res) => setTimeout(res, timeoutMs || 8000))]);
}
const waiting = {};
const lateOne = (n) => new Promise((res) => { const r = loadProp(n), done = () => { r.ok = r.img.naturalWidth > 0; if(r.ok) (waiting[n] || []).forEach((f) => f(r.img)); delete waiting[n]; res(); };
    if(r.img.complete) done(); else { r.img.addEventListener("load", done, {once: true}); r.img.addEventListener("error", () => res(), {once: true}); } });
// 「あそぶ！」が 出た あとで よぶ。 ①ドラマの はじめの 場面の 絵 → ②ドラマの のこり → ③待ち列の ホールの 絵（pk/）の じゅん（前の 組が おそくても 時間切れで つぎへ すすむ）
export const loadLateProps = () => { const late = PROP_FILES.filter(LATE), drama = late.filter((n) => DRAMA.test(n)), head = (n) => /_(t0b?|t1|0[1-4])$/.test(n);
    const load = (list, ms) => Promise.race([Promise.all(list.map(lateOne)), new Promise((res) => setTimeout(res, ms))]);
    load(drama.filter(head), 8000).then(() => load(drama.filter((n) => !head(n)), 15000)).then(() => late.filter((n) => !DRAMA.test(n)).forEach(lateOne)); };
export const propUsable = (name) => LATE(name) ? !(cache[name] && cache[name].bad) : propReady(name);   // あとから 読む 絵も「ある」と して ならべる
export const propPending = (name) => LATE(name) && !(cache[name] && (cache[name].ok || cache[name].bad));
export function whenProp(name, cb){ const r = cache[name]; if(r && r.ok){ cb(r.img); return; } (waiting[name] = waiting[name] || []).push(cb); }
// のりばの かんばん（プレイヤーが すぐ そばに 立つ ところの 立て絵）は、近づくと うすく なって きえる（画面いっぱいに ならない ように：2026-12-19）
//   かんばんの 絵は カメラの ほうを むくので、のりばの まんなか（おりた ばしょ・テレポートで つく ばしょ）に 立つと 3.5m の かんばんが めのまえを ふさいで いた
const SIGN_NEAR = (img) => img.startsWith("prop/board_station") || img === "prop/signpost";   // 名前を 書いた かんばん（board_station_◯◯）も 同じ
export const propNear = (img) => SIGN_NEAR(img) || /^prop\/(tree_|palm_|crystal_|rock_big|rock_pillar|reeds|fern_|mushroom_|flower_tall|balloons)/.test(img);   // 近づくと うすくなる 絵（のりばの かんばん・木・ヤシ・水晶・岩・葦・風船の たば：カメラの すぐ そばで 画面いっぱいに ならない）
// かんばん：1.7m いかは 0（みえない）、3.6m いじょうは 1。木・水晶など：おおきさ（たかさ）に あわせて、ちかづくほど うすく（のこり 2わりは のこして、ぶつかる ものが ある ことは わかる）
export const nearFadeK = (hd, img, h) => {
    const sign = SIGN_NEAR(img), full = sign ? 3.6 : Math.max(2, Math.min(4, (h || 4) * .75)), lo = sign ? 1.7 : full * .45, t = Math.max(0, Math.min(1, (hd - lo) / (full - lo)));
    return sign ? t : .2 + .8 * t;
};
export const propReady = (name) => !!(cache[name] && cache[name].ok);
// canvas に かいた 絵を「立て絵」として 登録する（AI学園の 資料画面など。ファイルを ふやさない）
export function registerProp(name, canvas){ Object.defineProperty(canvas, "naturalWidth", {value: canvas.width}); Object.defineProperty(canvas, "naturalHeight", {value: canvas.height}); cache[name] = {img: canvas, ok: true, bad: false}; }
export const propImg = (name) => (cache[name] && cache[name].ok) ? cache[name].img : null;
export const propCount = () => Object.values(cache).filter((r) => r.ok).length;
const pkAspect = (name) => { const m = name.split("/"); const e = (PK_INDEX[m[1]] || []).find((x) => x[0] === m[2]); return e ? e[2] / e[1] : 1; };
export const propAspect = (name) => (cache[name] && cache[name].ok) ? cache[name].img.naturalHeight / cache[name].img.naturalWidth : (name.startsWith("pk/") ? pkAspect(name) : 1);
