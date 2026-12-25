// ===== アトラクションごとの キューラインの かざり（2026-12-07）=====
import {BOARDS} from "./df-boards.js";
import {thProps, hasTheme} from "./df-qth.js";
import {placedSet, extraByHall, hallArt, cheeseArt, allPkNames, offPath, spreadCol, aspectOf} from "./df-art.js";   // ぜんぶの 絵を ホールに 1まいずつ かざる（2026-12-15）   // 画面に ならんで いなかった えを あつめた「コレクション ボード」（tools/make-boards.py）
//  のりばの ひとつひとつに、テーマの いろ・おおきな かんばん・その アトラクションの キャラや ものの たちえ（img/pk/）を ならべた 専用の ホール。
//  ホールは x=2600 から 100 ずつ よこに ならぶ（HALLS の じゅん）。
export const QX0 = 2600, HALL_DX = 100, QZ0 = 0;
const HALL_SLOTS = ["wheel", "drop", "randcoaster", "ghost", "splash", "safari", "ship", "cosmo", "sweets", "cheese"];   // ならぶ ばしょ（おとぎライドは 2026-12-09 に なくなったが、ほかの ホールの ばしょは うごかさないよう 空けておく）
export const HALLS = HALL_SLOTS.concat(["aigaku", "meiji", "kiki", "shoku", "devil"]);   // ランダムコースターの ホールに 5コースターの かざりを あつめた（2026-12-07）
export const THEMES = {"wheel": {"carpet": "#696dad", "stripe": "#7a8aff", "wall": "#cfd8ff", "ban": ["#ffe27a", "#9ad8ff", "#c8a8ff", "#ffb0e0", "#9affc0", "#fff0b0"], "acc": [1, 0.9, 0.5], "stand": ["pk/item15/01", "pk/item15/02", "pk/item15/03", "pk/item15/04", "pk/item15/05", "pk/item33/01", "pk/item33/02", "pk/item33/03", "pk/item33/04", "pk/item33/05", "pk/item33/06", "pk/item33/07", "pk/item33/08"], "poster": ["pk/SH2/01", "pk/item15/06"]}, "sky": {"carpet": "#c26565", "stripe": "#ff7a5a", "wall": "#ffe0d0", "ban": ["#ff6a4a", "#ffd24a", "#ffffff", "#46e6ff", "#ff9aca", "#ffb060"], "acc": [1, 0.55, 0.4], "stand": ["pk/item14/01", "pk/item14/02", "pk/item14/03", "pk/item14/04", "pk/item14/05", "pk/item14/06", "pk/item14/07", "pk/item14/08", "pk/item34/01", "pk/item34/03", "pk/item34/04", "pk/item34/05", "pk/item34/06", "pk/item34/07"], "poster": ["pk/SH2/03", "pk/SH2/02"]}, "drop": {"carpet": "#8069ad", "stripe": "#b08aff", "wall": "#e0d0ff", "ban": ["#ffd24a", "#c8a8ff", "#9ad8ff", "#ffffff", "#ff9aca", "#9affc0"], "acc": [0.8, 0.65, 1], "stand": ["pk/item15/01", "pk/item15/02", "pk/item15/03", "pk/item15/04", "pk/item15/05", "pk/item1/01", "pk/item1/03", "pk/item1/04", "pk/item1/05", "pk/item1/06", "pk/item1/07", "pk/item1/08", "pk/item1/09"], "poster": ["pk/SH2/02", "pk/item15/06", "pk/SH2/03"]}, "mine": {"carpet": "#968069", "stripe": "#c89a5a", "wall": "#e8d8c0", "ban": ["#7ad8ff", "#ff9aca", "#9affc0", "#ffd24a", "#c8a8ff", "#ffb060"], "acc": [0.5, 0.85, 1], "stand": ["pk/item5/01", "pk/item5/02", "pk/item5/03", "pk/item5/04", "pk/item5/05", "pk/item5/06", "pk/item5/07", "pk/item5/08", "pk/item5/09", "pk/item5/10", "pk/item5/11"], "poster": ["pk/item6/01", "pk/item6/02", "pk/item6/03", "pk/item5/12"]}, "ghost": {"carpet": "#75698b", "stripe": "#8a6ac8", "wall": "#d8c8f0", "ban": ["#ff9a3a", "#c8a8ff", "#9affc0", "#ffe27a", "#ff8ac0", "#ffffff"], "acc": [0.8, 0.6, 1], "stand": ["pk/item24/01", "pk/item24/02", "pk/item24/03", "pk/item24/04", "pk/item24/05", "pk/item24/06", "pk/item24/07", "pk/item24/08", "pk/item26/01", "pk/item26/02", "pk/item26/03", "pk/item26/04", "pk/item26/05", "pk/item26/06", "pk/item26/07", "pk/item26/08"], "poster": ["pk/item6/03", "pk/item9/03"]}, "splash": {"carpet": "#6296c2", "stripe": "#6ac8ff", "wall": "#d0f0ff", "ban": ["#ffffff", "#46e6ff", "#ffd24a", "#ff9aca", "#9affc0", "#c8a8ff"], "acc": [0.5, 0.85, 1], "stand": ["pk/item30/01", "pk/item30/02", "pk/item30/03", "pk/item30/04", "pk/item30/05", "pk/item30/06", "pk/item30/07", "pk/item30/08", "pk/item29/01", "pk/item29/02", "pk/item29/03", "pk/item29/04", "pk/item29/05", "pk/item29/06", "pk/item29/07", "pk/item29/08"], "poster": ["pk/item9/02", "pk/item9/04"]}, "safari": {"carpet": "#6da175", "stripe": "#8adc6a", "wall": "#e8f4c8", "ban": ["#ffd24a", "#ff9a3a", "#9affc0", "#ffffff", "#ffb0e0", "#9ad8ff"], "acc": [0.6, 1, 0.5], "stand": ["pk/item35/01", "pk/item35/02", "pk/item35/03", "pk/item35/04", "pk/item35/05", "pk/item35/06", "pk/item35/07", "pk/item35/08", "pk/item35/09", "pk/item35/10", "pk/item35/11", "pk/item35/12"], "poster": ["pk/item9/01", "pk/item9/03"]}, "fairy": {"carpet": "#8069a1", "stripe": "#9aff9a", "wall": "#e8e0ff", "ban": ["#c8a8ff", "#9affc0", "#ffe27a", "#ffb0e0", "#9ad8ff", "#ffffff"], "acc": [0.7, 1, 0.7], "stand": ["pk/item7/01", "pk/item7/02", "pk/item7/03", "pk/item7/04", "pk/item7/05", "pk/item7/06", "pk/item7/07", "pk/item7/08", "pk/item8/01", "pk/item8/02", "pk/item8/03", "pk/item8/04", "pk/item8/05", "pk/item8/06", "pk/item8/07", "pk/item8/08"], "poster": ["pk/item9/01", "pk/item9/02", "pk/item9/03", "pk/item9/04"]}, "ship": {"carpet": "#5e6996", "stripe": "#ffd24a", "wall": "#d0d8ff", "ban": ["#ffd24a", "#c8a8ff", "#9ad8ff", "#ffffff", "#ff9aca", "#9affc0"], "acc": [0.6, 0.7, 1], "stand": ["pk/item28/01", "pk/item28/02", "pk/item28/03", "pk/item28/04", "pk/item28/05", "pk/item28/06", "pk/item28/07", "pk/item28/08", "pk/item28/09", "pk/item28/10", "pk/item28/11", "pk/item28/12", "pk/item33/01", "pk/item33/02"], "poster": ["pk/SH2/02", "pk/item6/02"]}, "cosmo": {"carpet": "#5e5e8b", "stripe": "#46e6ff", "wall": "#d0d0ff", "ban": ["#ffd24a", "#46e6ff", "#ff9aca", "#c8a8ff", "#9affc0", "#ffffff"], "acc": [0.5, 0.7, 1], "stand": ["pk/item2/01", "pk/item2/02", "pk/item2/03", "pk/item2/04", "pk/item19/01", "pk/item19/02", "pk/item19/03", "pk/item19/04", "pk/item19/05", "pk/item19/06", "pk/item19/07", "pk/item19/08", "pk/item19/09", "pk/item19/10", "pk/item19/11", "pk/item19/12"], "poster": ["pk/item11/01", "pk/item11/02", "pk/item11/03", "pk/item11/04", "pk/item6/01"]}, "worldjet": {"carpet": "#ad755e", "stripe": "#ffb04a", "wall": "#ffe0c8", "ban": ["#ff7a4a", "#ffd24a", "#ffe0c0", "#9ad8ff", "#c8a8ff", "#ffffff"], "acc": [1, 0.7, 0.4], "stand": ["pk/item19/01", "pk/item19/02", "pk/item19/03", "pk/item19/04", "pk/item19/05", "pk/item19/06", "pk/item19/07", "pk/item19/08", "pk/item19/09", "pk/item19/10", "pk/item19/11", "pk/item19/12", "pk/item20/01", "pk/item20/02", "pk/item20/03", "pk/item20/04"], "poster": ["pk/SH2/03", "pk/item6/03"]}, "sweets": {"carpet": "#d880ad", "stripe": "#ffb0d8", "wall": "#fff0f6", "ban": ["#ff9aca", "#fff0b0", "#9affc0", "#c8a8ff", "#ffb060", "#ffffff"], "acc": [1, 0.7, 0.85], "stand": ["pk/item23/01", "pk/item23/02", "pk/item23/03", "pk/item23/04", "pk/item23/05", "pk/item23/06", "pk/item23/07", "pk/item23/08", "pk/item23/09", "pk/item23/10", "pk/item23/11", "pk/item23/12", "pk/item23/13", "pk/item23/14", "pk/item23/16", "pk/item34/01"], "poster": ["pk/SH2/01", "pk/item9/04"]}, "aurora": {"carpet": "#5e9696", "stripe": "#9affe0", "wall": "#d8fff4", "ban": ["#9affe0", "#c8a8ff", "#46e6ff", "#ffffff", "#ff9aca", "#ffe27a"], "acc": [0.6, 1, 0.9], "stand": ["pk/item21/01", "pk/item21/02", "pk/item21/03", "pk/item21/04", "pk/item21/05", "pk/item21/06", "pk/item21/07", "pk/item21/08", "pk/item21/09", "pk/item21/10", "pk/item21/11", "pk/item21/12"], "poster": ["pk/SH2/02", "pk/item6/01"]}, "loop": {"carpet": "#6579ad", "stripe": "#46e6ff", "wall": "#d0e4ff", "ban": ["#46e6ff", "#ffd24a", "#ffffff", "#ff9aca", "#9affc0", "#c8a8ff"], "acc": [0.4, 0.8, 1], "stand": ["pk/item12/01", "pk/item12/02", "pk/item12/03", "pk/item12/04", "pk/item12/05", "pk/item12/06", "pk/item12/07", "pk/item12/08"], "poster": ["pk/SH2/03", "pk/item11/02"]}};
const _U = (k) => { const o = []; for(const id of ["mine", "sky", "worldjet", "aurora", "loop"]) for(const n of (THEMES[id][k] || [])) if(o.indexOf(n) < 0) o.push(n); return o; };
THEMES.randcoaster = {carpet: "#7a5aa8", stripe: "#c8a8ff", wall: "#ece0ff", ban: ["#c8a8ff", "#ffd24a", "#46e6ff", "#ff9aca", "#9affc0", "#ffffff"], acc: [0.85, 0.65, 1], stand: _U("stand"), poster: _U("poster")};

if(THEMES.cosmo){ THEMES.cosmo.stand = (THEMES.cosmo.stand || []).filter((n) => n !== "pk/item19/11"); Object.assign(THEMES.cosmo, {space: 1, carpet: "#1c2a5a", stripe: "#46d8ff", wall: "#18224c", ban: ["#46d8ff", "#ffb04a", "#c8a0ff", "#ff7ab8", "#7affd8", "#ffd24a"], acc: [.5, .85, 1]}); }   // 2026-12-16：うちゅうこう ホール
THEMES.aigaku = {carpet: "#9ac0f0", stripe: "#6ae0ff", wall: "#e8f0ff", ban: ["#6ae0ff", "#ffb8d0", "#4a8ae8", "#ffd24a", "#7affd8", "#ffffff"], acc: [.55, .85, 1], stand: [], poster: []};   // AI学園の ホール
THEMES.meiji = {carpet: "#b8a0e0", stripe: "#c8a8ff", wall: "#efe6ff", ban: ["#c8a8ff", "#ffd27a", "#8ac8ff", "#ff9ac8", "#9affc0", "#ffffff"], acc: [.8, .65, 1], stand: [], poster: []};   // 「明示」の ホール
THEMES.shoku = {carpet: "#6a9ab0", stripe: "#8ae0c8", wall: "#eef4f2", ban: ["#8ae0c8", "#ffd24a", "#8ab8ff", "#ff9a8a", "#c8b0ff", "#ffffff"], acc: [.5, .85, .8], stand: [], poster: []};   // 「職業選択」の ホール
THEMES.devil = {carpet: "#4a4470", stripe: "#8ab0ff", wall: "#dcd8f0", ban: ["#8ab0ff", "#ffd24a", "#c890ff", "#ff8a8a", "#b8e8a8", "#ffffff"], acc: [.6, .7, 1], stand: [], poster: []};   // 「デビルバイト」の ホール
THEMES.kiki = {carpet: "#8ac0f0", stripe: "#ffd24a", wall: "#eef6ff", ban: ["#8ad0ff", "#ffd24a", "#ff9a8a", "#ffb0c8", "#9affc0", "#ffffff"], acc: [.55, .8, 1], stand: [], poster: []};   // 「危機一髪」の ホール
THEMES.cheese = {carpet: "#e8b84a", stripe: "#ffd24a", wall: "#fff0c0", ban: ["#ffd24a", "#ff9a3a", "#fff0b0", "#e8b84a", "#ffe27a", "#ffffff"], acc: [1, .85, .3], stand: [], poster: []};   // チーズいせきの ホール（2026-12-20：キューラインを ぜんアトラクションと そろえた）
export const YA_X = QX0 + 10 * HALL_DX;   // やりすぎアドベンチャーの 待ち列（専用の 長い みち：df-x-queue-ya.js）
export const AG_HX = QX0 + 11 * HALL_DX;   // AI学園の 待ち列（2026-12-21）
export const MJ_HX = QX0 + 12 * HALL_DX;   // 「明示」の 待ち列（2026-12-24）
export const KK_HX = QX0 + 13 * HALL_DX;   // 「危機一髪」の 待ち列
export const SK_HX = QX0 + 14 * HALL_DX;   // 「職業選択」の 待ち列
export const DV_HX = QX0 + 15 * HALL_DX;   // 「デビルバイト」の 待ち列
export const hallX = (id) => id === "yarisugi" ? YA_X : id === "aigaku" ? AG_HX : id === "meiji" ? MJ_HX : id === "kiki" ? KK_HX : id === "shoku" ? SK_HX : id === "devil" ? DV_HX : QX0 + Math.max(0, HALL_SLOTS.indexOf(id)) * HALL_DX;
// プレーショーの あと とびらへ 歩く 道（ホールの まんなかから の いち：df-x-queue の gxPose と 同じ）。 この 道に かかる 立て絵は おかない（2026-12-23）
const WALK = [[[0, 15.2], [28, 18.4]], [[28, 18.4], [36.3, 18.4]]];
const onWalk = (x, z, h) => WALK.some(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k) < 3.6 + (h || 2.3) * .4; });
// ホールの 四すみ などの はち植え（df-x-queue の hall() と おなじ ばしょ）
export const HALL_PLANTS = [[-26, -6], [26, -6], [-12, 19.8], [-26, 20]];
// ゆかの 立て絵が はしら・はち植え・ぞう などに めりこまないように、ぶつかる 絵だけ 近くの あいている 場所へ ずらす（2026-12-26）
function obstacles(id){
    const o = [];   // [x, z, はんぶんの はば]（ホールの まんなかから の いち）
    for(let i = -3; i <= 3; i++) o.push([i * 9, -9.7, .25], [i * 9, 22.3, .25]);   // まえ・うしろの はしら
    if(id === "cosmo"){ for(let z = -6; z <= 15; z += 1.5){ o.push([29.6, z, .6]); if(z <= 4.5) o.push([-29.8, z, .6]); }
        o.push([-28, -9, .75], [-26.4, -3.2, 1.4], [-23.6, -3.2, 1.4], [-26.4, 2.2, 1.4], [-23.6, 2.2, 1.4], [-26.6, 12.8, 1.5]); }   // かべの たな・モニター・うちゅうの 台
    else{ for(const sx of [-1, 1]){
            for(let i = 0; i < 6; i++) o.push([sx * 30.2, -9.5 + 6.2 * i, .75]);
            for(const z of [-4, 6.3, sx > 0 ? 13.2 : 16.6]) o.push([sx * 28.6, z, .9]);
            o.push([sx * 24, 21.5, 1.3]);
        }
        for(const [x, z] of HALL_PLANTS) o.push([x, z, 1.2]);
        o.push([-28, -9, .65], [-20, -9, .65], [-21, -9.9, .5]);
        if(id === "splash") o.push([-29.8, -10.9, 2.6], [-17, -10.9, 2.6]);
        if(id === "safari") o.push([-17.8, -8.1, 2.35]);
    }
    return o;
}
// 立て絵を おけない ところ（ならぶ みち・入口の みち・ステージ・とびらの まえ）
const noStand = (x, z, r) => Math.abs(x) > 29.3 - r * .5 || z < -10.2 || z > 22.6 || (Math.abs(x) < 19.6 && z > -2.8 && z < 15.6) || (Math.abs(x + 24) < 3.4 && z < 1.6) || (x > -27.4 && x < -14 && Math.abs(z) < 3.4) || (Math.abs(x) < 10.8 && z > 17.2) || (x > 26 && Math.abs(z - 18.4) < 2.6) || onWalk(x, z, 1);
function unclip(out){
    const radius = (p) => Math.max(.45, Math.min(1.5, (p.w || p.h * (/^pk\//.test(p.img) ? aspectOf(p.img) : 1)) / 2)) * .65;
    for(const id of HALLS){
        const ox = hallX(id), O = obstacles(id), F = out.filter((p) => !p.y && p.yaw === undefined && Math.abs(p.x - ox) < 33);
        const solid = (x, z, r) => O.some(([a, b, c]) => Math.abs(x - a) < r + c && Math.abs(z - b) < r + c);
        for(const p of F){
            const x0 = p.x - ox, z0 = p.z, r = radius(p); if(!solid(x0, z0, r)) continue;
            const others = F.filter((q) => q !== p).map((q) => [q.x - ox, q.z, radius(q)]);
            const free = (x, z) => !noStand(x, z, r) && !solid(x, z, r) && !others.some(([a, b, c]) => Math.hypot(x - a, z - b) < (r + c) * .85);
            let best = null;
            for(let d = .5; d <= 14 && !best; d += .5) for(let a = 0; a < 24; a++){ const x = x0 + Math.cos(a / 24 * Math.PI * 2) * d, z = z0 + Math.sin(a / 24 * Math.PI * 2) * d; if(free(x, z)){ best = [x, z]; break; } }
            if(best){ p.x = ox + best[0]; p.z = best[1]; }
        }
    }
}
// ぜんホールの 立て絵（df-world が PR に くわえる）
export function queueProps(has){
    const out = [], cz = 6.3, EXTRA = extraByHall(placedSet(THEMES, HALLS));
    out.push(...cheeseArt(has, EXTRA.cheese || []));
    HALLS.forEach((id) => {
        const th = THEMES[id], ox = hallX(id), S = th.stand, n = S.length, h0 = out.length;
        if(has("prop/sign_" + id)){ for(const sx of [-1, 1]) out.push({img: "prop/sign_" + id, x: ox + sx * (id === "cosmo" ? 29.8 : 29.15), y: 3.0, z: id === "cosmo" ? 7.0 : cz, h: 2.9, yaw: sx > 0 ? -Math.PI / 2 : Math.PI / 2, two: true}); }   /* 2026-12-26：はしらに めりこむので はしらより 手まえに。よこはばは 絵の かたちの まま */   /* 2026-12-24：表が ホールの 内がわを むくように（文字が 左右反対に 見えていた） */
        let k = 0;
        for(const sx of [-1, 1]) for(let r = 0; r < 2; r++) for(let i = 0; i < 6; i++){
            const nm = S[(k++) % n]; if(!nm || !has(nm)) continue;
            { const q = offPath(sx * (r ? 28.2 : 23.6), -8.5 + i * 5.7 + r * 2.5); out.push({img: nm, x: ox + q[0], y: 0, z: q[1], h: 2.3 + (i % 3) * .3}); }
        }
        if(id === "aigaku"){ for(const [nm, x, y, h, w, z] of [["prop/ag_t1", 0, .6, 5.0, 5.0 * 16 / 9, 22.45], ["prop/ag_01", -6.9, .6, 2.6, 2.6 * 16 / 9, 22.5], ["prop/ag_02", 6.9, .6, 2.6, 2.6 * 16 / 9, 22.5]]) if(has(nm)) out.push({img: nm, x: ox + x, y, z, h, w, yaw: Math.PI, two: true}); }   // AI学園：ステージの うしろの スクリーンに タイトルの 絵
        if(id === "meiji"){ for(const [nm, x, y, h, w, z] of [["prop/mj_t0", 0, .6, 5.0, 5.0 * 16 / 9, 22.45], ["prop/mj_t1", -6.9, .6, 2.6, 2.6 * 16 / 9, 22.5], ["prop/mj_01", 6.9, .6, 2.6, 2.6 * 16 / 9, 22.5]]) if(has(nm)) out.push({img: nm, x: ox + x, y, z, h, w, yaw: Math.PI, two: true}); }   // 「明示」：ステージの うしろの スクリーンに タイトルの 絵
        if(id === "kiki"){ for(const [nm, x, y, h, w, z] of [["prop/kk_t0", 0, .6, 5.0, 5.0 * 16 / 9, 22.45], ["prop/kk_t1", -6.9, .6, 2.6, 2.6 * 16 / 9, 22.5], ["prop/kk_01", 6.9, .6, 2.6, 2.6 * 16 / 9, 22.5]]) if(has(nm)) out.push({img: nm, x: ox + x, y, z, h, w, yaw: Math.PI, two: true}); }   // 「危機一髪」：ステージの うしろの スクリーンに タイトルの 絵
        if(id === "shoku"){ for(const [nm, x, y, h, w, z] of [["prop/sk_t0", 0, .6, 5.0, 5.0 * 16 / 9, 22.45], ["prop/sk_t1", -6.9, .6, 2.6, 2.6 * 16 / 9, 22.5], ["prop/sk_14", 6.9, .6, 2.6, 2.6 * 16 / 9, 22.5]]) if(has(nm)) out.push({img: nm, x: ox + x, y, z, h, w, yaw: Math.PI, two: true}); }   // 「職業選択」：ステージの うしろの スクリーンに タイトルの 絵
        if(id === "devil"){ for(const [nm, x, y, h, w, z] of [["prop/db_t0", 0, .6, 5.0, 5.0 * 16 / 9, 22.45], ["prop/db_t1", -6.9, .6, 2.6, 2.6 * 16 / 9, 22.5], ["prop/db_07", 6.9, .6, 2.6, 2.6 * 16 / 9, 22.5]]) if(has(nm)) out.push({img: nm, x: ox + x, y, z, h, w, yaw: Math.PI, two: true}); }   // 「デビルバイト」：ステージの うしろの スクリーンに タイトルの 絵
        if(hasTheme(id)) out.push(...thProps(has, id, ox, (th.stand || []).concat(th.poster || [])));   // 2026-12-20：ながい 待ち列の みちばたに 絵を ならべる
        // 2026-12-15：まだ ならんで いない 絵も、ぜんぶ 1まいずつ ここへ（ゆかの 立て絵・かべの タイル）
        out.push(...hallArt(has, ox, EXTRA[id] || [], cz, id));
        spreadCol(out.slice(h0), ox);   // slice の 中身は out と おなじ 物（z を その場で ずらす）
        // コレクション ボード：よこの かべに（1ホール 1〜2まい）。 ならんで いなかった えを ぜんぶ ここへ あつめた
        (BOARDS[id] || []).forEach((nm, i) => { if(!has(nm)) return; const sx = i % 2 ? -1 : 1, z = cz + (i >> 1 ? 11 : -11); out.push({img: nm, x: ox + sx * 30.1, y: 2.9, z, h: 3.4, w: 3.4 * 16 / 9, yaw: sx > 0 ? -Math.PI / 2 : Math.PI / 2, two: true}); });   // うちがわ（ホールの なか）に 文字が まっすぐ むく
        // かべの ポスター（ぬりつぶしの 絵）：おくの かべに ならべる
        const P = th.poster || []; P.forEach((nm, i) => { if(!has(nm)) return; if(i >= 6) return; out.push({img: nm, x: ox - 22 + i * 9, y: 1.5, z: cz + 17.0, h: 3.4, yaw: Math.PI, two: true}); });
    });
    // 道に かかる 立て絵は 消さずに、歩きはじめの うしろ（西がわ）へ 移す（絵は ぜんぶ どこかに 出る・2026-12-23）
    const moved = {};
    for(const p of out){ const id = HALLS.find((h) => onWalk(p.x - hallX(h), p.z, p.h)); if(!id || (Math.abs(p.x - hallX(id)) > 29.5 && p.h < 1.5)) continue; const k = moved[id] = (moved[id] === undefined ? 0 : moved[id] + 1); p.x = hallX(id) - 27 + (k % 5) * 3.2; p.z = 21.8 - ((k / 5) | 0) * 2.2; }
    unclip(out);
    return out;
}
export const queuePropFiles = () => { const s = new Set(); Object.keys(BOARDS).forEach((k) => BOARDS[k].forEach((n) => s.add(n))); HALLS.forEach((id) => { s.add("prop/sign_" + id); THEMES[id].stand.forEach((n) => s.add(n)); (THEMES[id].poster || []).forEach((n) => s.add(n)); }); allPkNames().forEach((n) => s.add(n)); return [...s]; };
