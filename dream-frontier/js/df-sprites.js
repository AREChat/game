// ===== 人（NPC・ゲスト）を 1枚絵で ひょうじする ための 共通部品 =====
// 画像は img/chara/<名前>_f|r|l|b.webp（前・右むき・左むき・後ろ）。どちらの描画エンジンでも 同じ 選びかたを つかう。
// 読みこめない あいだ／失敗した ときは、呼ぶ側が 手作りの3Dモデルで 表示する（なので 画像が なくても ゲームは 動く）。
export const SPRITE_H = {ch_bd1: 1, ch_bd2: 1, ch_bd3: 1, ch_bd4: 1, ch_bd5: 1, ch_trick: 1, cos_captain: 1, cos_bot: 1, cos_pico: 1, cos_zelba: 1, cos_soldier: 1, cos_egg_a: 1, cos_egg_b: 1, cos_egg_c: 1, cos_planet_a: 1, cos_planet_b: 1, cos_planet_c: 1, cos_starship: 1, cos_shuttle: 1, cos_dart: 1, cos_ironcrown: 1, cos_base: 1, rihito: 2.35, satoshi: 2.3, akane: 2.25, maika: 2.2, staff_jet: 2.3, staff_sweets: 2.3, staff_aurora: 2.4, giraffe: 6.4, elephant: 3.7, fluffy: 2.6, lion: 2.5, ghost: 2.4, starkid: 1.35, guest0: 1.9, guest1: 1.9, guest2: 2.4, guest3: 2.3, guest4: 1.9, guest5: 1.9, ch_boy: 2.0, ch_girl: 2.0, ch_boyS: 2.0, ch_girlS: 2.0, ch_cat: 1.9, ch_cat_soot: 1.9, ch_mouse: 1.35, ch_duck: 1.2, ch_bomb: 1.0, ch_wheel: 3.07, ch_paw: 1.6, ch_bal0: 1.3, ch_bal1: 1.3, ch_bal2: 1.3, gh_portrait: 1.28, gh_eyew: .64, gh_eyep: .64, gh_pt1: 1.28, gh_ew1: .64, gh_ep1: .64, gh_pt2: 1.28, gh_ew2: .64, gh_ep2: .64, gh_pt3: 1.28, gh_ew3: .64, gh_ep3: .64, gh_pt4: 1.28, gh_ew4: .64, gh_ep4: .64, gh_pt5: 1.28, gh_ew5: .64, gh_ep5: .64, gh_pt6: 1.28, gh_ew6: .64, gh_ep6: .64, gh_pt7: 1.28, gh_ew7: .64, gh_ep7: .64, gh_pt8: 1.28, gh_ew8: .64, gh_ep8: .64, gh_pt9: 1.28, gh_ew9: .64, gh_ep9: .64};
// 1まいだけの 絵（どの 向きから 見ても おなじ）：img/chara/<名前>_f.webp だけ あれば よい
export const ONE = new Set(["ch_bd1", "ch_bd2", "ch_bd3", "ch_bd4", "ch_bd5", "ch_trick", "cos_egg_a", "cos_egg_b", "cos_egg_c", "cos_planet_a", "cos_planet_b", "cos_planet_c", "cos_starship", "cos_shuttle", "cos_dart", "cos_ironcrown", "cos_base", "ch_duck", "ch_bomb", "ch_wheel", "ch_paw", "ch_bal0", "ch_bal1", "ch_bal2", "gh_portrait", "gh_eyew", "gh_eyep", "gh_pt1", "gh_ew1", "gh_ep1", "gh_pt2", "gh_ew2", "gh_ep2", "gh_pt3", "gh_ew3", "gh_ep3", "gh_pt4", "gh_ew4", "gh_ep4", "gh_pt5", "gh_ew5", "gh_ep5", "gh_pt6", "gh_ew6", "gh_ep6", "gh_pt7", "gh_ew7", "gh_ep7", "gh_pt8", "gh_ew8", "gh_ep8", "gh_pt9", "gh_ew9", "gh_ep9"]);
// 2027-01-02：電波が 一瞬 とぎれて 絵が 読めなくても、少し まって 2回まで 読み直す（前は ページを 開き直すまで その絵が 出なかった）。done(読めたか) は 1回だけ よぶ
export function loadImageRetry(img, url, done){ let n = 0; img.onload = () => done(true); img.onerror = () => { if(n++ < 2 && navigator.onLine !== false) setTimeout(() => { img.src = url; }, n * 600); else done(false); };   /* 通信が ないと 分かっている ときは またずに すすむ */ img.src = url; }
const cache = {};
export function spriteImage(name, view){
    if(ONE.has(name)) view = "f";
    const k = name + "_" + view; if(cache[k]) return cache[k];
    const rec = cache[k] = {img: new Image(), ok: false, bad: false};
    loadImageRetry(rec.img, new URL("../img/chara/" + k + ".webp", import.meta.url).href, (ok) => { rec.ok = ok; rec.bad = !ok; });
    return rec;
}
// 人の向き(yaw)と カメラ(eye)の 位置から、見える 面（f 前 / r 右むき / l 左むき / b 後ろ）を えらぶ
export function pickView(eye, x, z, yaw){
    const cx = eye[0] - x, cz = eye[2] - z, face = Math.atan2(cx, cz), len = Math.hypot(cx, cz) || 1;
    const fx = Math.sin(yaw || 0), fz = Math.cos(yaw || 0);
    const a = Math.atan2(fx * Math.cos(face) - fz * Math.sin(face), (fx * cx + fz * cz) / len);
    return {view: Math.abs(a) < Math.PI / 4 ? "f" : Math.abs(a) > Math.PI * 3 / 4 ? "b" : a > 0 ? "r" : "l", face};
}
// その人が 今 画像で 描けるか（4面 そろって 読みこみ ずみ）
export function spriteReady(name){ let ok = true; for(const v of "frlb"){ if(!spriteImage(name, v).ok) ok = false; } return ok; }   // 4方向の 絵を いっぺんに よみはじめる（1まいずつ 待たない）
