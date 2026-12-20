// ===== チーズいせきの ドタバタ・ジープ：見た目の 部品（モデル・ステージ・公園の ならび場）=====
//  ぜんぶ プリミティブ（箱・円柱・球）の くみあわせ。絵（webp）が なくても 動く。キャラクターは すべて オリジナル。
import {TAU} from "./df-xlib.js";
import {STAGE_LAYERS} from "./df-stages.js";
import {propReady} from "./df-props.js";
import {KIT_SCN, KIT_PAL, KIT_OUT, kitStage, kitModels} from "./df-x-cheese-kits.js";
import {PLUS_SCN, PLUS_PAL, plusModels, plusStage} from "./df-x-cheese-plusart.js";

export const SX = -2600, SZ = 0;                 // ステージの ばしょ
export const HALL = {z0: -200, lane: 4.4, n: 6, hx: 20, zb: -178};   // キュー会場（ならぶ へや）
export const OUTQ = [[-74.5, 56], [-91, 56], [-91, 59.4], [-75, 59.4], [-75, 62.8], [-91, 62.8]];   // 公園の ならび場（まがりくねった 列）
export const SCN = [
    {n: "遺跡の もん", d: 34, holds: [], pts: [[38, 0, 0], [22, 3, 0], [5, 8, 0], [-12, 2, 0], [-30, -6, 0], [-42, 0, 0]]},
    {n: "チーズの壁の迷路", d: 40, holds: [[.45, .58]], pts: [[38, 0, 0], [24, -10, 0], [8, -14, 0], [-8, -4, 0], [-20, 10, 0], [-34, 14, 0], [-44, 4, 0]]},
    {n: "ぐるぐる ターンテーブル", d: 42, holds: [], pts: null},
    {n: "揺れる つりばし", d: 36, holds: [[.5, .62]], pts: [[38, 0, 0], [22, 0, 0], [8, 0, 0], [-8, 0, 0], [-24, 0, 0], [-42, 0, 0]]},
    {n: "ねずみの ひみつこうじょう", d: 38, holds: [[.4, .52]], pts: [[38, 0, 0], [22, -8, 0], [6, -12, 0], [-6, -4, 0], [-14, 8, 0], [-24, 12, 0], [-34, 4, 0], [-42, 0, 0]]},
    // ちかに もぐらない：たかい 高架（こうか）の うえを のぼって、てっぺんで ひと休み → ぎゅーんと きゅうこうか（ゆかの すれすれまで）→ ひかりの でぐちへ
    {n: "トロッコ きゅうこうか", d: 38, holds: [[.545, .62]], boost: [[.63, .74, 3.2]], pts: [[36, 0, .6], [24, 4, 3], [13, 6, 8], [3, 4, 13.5], [-5, 3, 16], [-10, 2, 11.5], [-14, 0, 4.5], [-19, -3, 1.0], [-26, -6, .9], [-32, -5, 2.2], [-38, -2, 3], [-42, 0, .6]]},
    {n: "チーズフォンデュの川", d: 38, holds: [[.5, .58]], pts: [[38, 0, 0], [24, 10, 0], [10, 14, 0], [-2, 6, 0], [-12, -8, 0], [-24, -14, 0], [-34, -6, 0], [-42, 0, 0]]},
    // フィナーレ：おまつり → フォトスポットで ひと休み（フラッシュ しゃしん）→ でぐちの ステーションに ゆっくり とまる
    {n: "おおさわぎ フィナーレ", d: 44, holds: [[.5, .66]], pts: [[38, 0, 0], [24, 0, 0], [10, 5, 0], [-2, 5, 0], [-12, 0, 0], [-24, 0, 0], [-36, 0, 0], [-44, 0, 0]]}
];
SCN.splice(7, 0, ...PLUS_SCN);   // 13この へや（2026-12-16）：0 さいしょの チーズ（エリアに かぞえない）／1〜10 ふつうの エリア（30びょうずつ。2026-12-20：31→30）／11・12 きせつげんてい（30びょうずつ）／13 フィナーレ（エリアに かぞえない）
export const FIN = 13;   // フィナーレの ばんごう（13）。 14〜23 は フィナーレの あとに ならべた 「ベースの へや」（ライドの ならびは ランダム）
export const NORMAL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], SEASON = [11, 12];
// d：へやの なかの じかんの 「ものさし」（しかけの よていは ぜんぶ この ものさしで かいてある）。 dr：ほんとうに かかる びょう（BGM の ながさに あわせる）。 dr が d より みじかい へやは、じかんが はやまわしに なる
SCN.push(...KIT_SCN);   // 14〜23：ベースの へや 10こ（ライドの ならびは ランダム。 ここでは フィナーレの あとに ならべて おく）
SCN.forEach((s, k) => { s.cx = s.cx0 = -90 - 100 * k - (k >= 14 ? 20 : 0);   // 14〜23は フィナーレの でぐちの ステーションに ぶつからないよう 20 あける
    if(!s.dr) s.dr = (k >= 1 && k <= 10) ? 30 : s.d; });
/* ターンテーブルは 1しゅうだけ */ { const c = []; c.push([34, 0, 0], [18, 0, 0]); for(let i = 0; i <= 48; i++){ const a = i / 48 * TAU; c.push([-14 * Math.sin(a), 14 - 14 * Math.cos(a), 0]); } c.push([-20, 0, 0], [-42, 0, 0]); SCN[2].pts = c; }

// ---- キュー会場の みち（ローカル座標 [x, z, たかさ]）----
export function queuePts(){
    const P = [[-70, HALL.z0, 0], [-46, HALL.z0, 0], [-26, HALL.z0, 0]];
    for(let k = 0; k < HALL.n; k++){
        const d = k % 2 ? -1 : 1, z = HALL.z0 + k * HALL.lane, sx = -d * HALL.hx, ex = d * HALL.hx;
        P.push([sx, z, 0], [(sx + ex) / 2, z, 0], [ex, z, 0]);
        if(k < HALL.n - 1) P.push([ex + d * 2.6, z + HALL.lane / 2, 0]);
    }
    P.push([-26, HALL.zb, 0], [-29.5, HALL.zb, 0]);
    return P;
}
export const stationPt = () => [-32, HALL.zb, 0];

// ---- 7セグの すうじ ----
const SEG = {0: "abcdef", 1: "bc", 2: "abdeg", 3: "abcdg", 4: "bcfg", 5: "acdfg", 6: "acdefg", 7: "abc", 8: "abcdefg", 9: "abcdfg"};
export function digitPrims(box, P, n, ox, oy, oz, sc, col, yaw){
    const t = .14 * sc, w = .62 * sc, h = .62 * sc, put = (x, y, ww, hh) => box(P, ox + x, oy + y - hh / 2, oz, ww, hh, t, col, yaw || 0);   // box の y は 下はし
    const S = {a: [0, h * 2, w, t], d: [0, 0, w, t], g: [0, h, w, t], f: [-w / 2, h * 1.5, t, h], b: [w / 2, h * 1.5, t, h], e: [-w / 2, h * .5, t, h], c: [w / 2, h * .5, t, h]};
    for(const k of SEG[n]) put(...S[k]);
}

export function buildModels(K){
    const {box, cyl, sph} = K.h, M = (n) => K.h.model(n).prims;
    // 7セグ（のこり じかんの ひょうじ）
    for(let n = 0; n < 10; n++) digitPrims(box, M("ch_d" + n), n, 0, 0, 0, 1, "#ffe94a");
    // ガク（男の子）と ミミ（女の子）：ライバルだけど とても なかよし
    const kid = (P, o) => {
        box(P, 0, .55, 0, .62, .7, .4, o.shirt); box(P, 0, .55, -.22, .5, .5, .08, o.pack);
        sph(P, 0, 1.28, -.04, .27, o.hair, 1, 8); sph(P, 0, 1.25, .02, .25, "#ffd5b0", 1, 8);
        sph(P, -.1, 1.28, .22, .045, "#222233", 1, 5); sph(P, .1, 1.28, .22, .045, "#222233", 1, 5); box(P, 0, 1.15, .25, .1, .025, .02, "#c0402a"); sph(P, -.17, 1.2, .2, .05, "#ff9a9a", .6, 5); sph(P, .17, 1.2, .2, .05, "#ff9a9a", .6, 5);
        box(P, .4, .7, .22, .13, .13, .5, "#ffd5b0"); box(P, -.4, .7, .22, .13, .13, .5, "#ffd5b0"); box(P, .36, .5, .1, .13, .5, .13, o.shirt); box(P, -.36, .5, .1, .13, .5, .13, o.shirt);
        box(P, .15, -.15, 0, .2, .7, .26, o.legs || "#3a3a6a"); box(P, -.15, -.15, 0, .2, .7, .26, o.legs || "#3a3a6a"); box(P, .15, -.5, .08, .22, .1, .4, "#ffffff"); box(P, -.15, -.5, .08, .22, .1, .4, "#ffffff");
        o.extra(P);
    };
    kid(M("ch_boy"), {shirt: "#2f7be0", pack: "#ffd24a", hair: "#5a3a1a", extra: (P) => {   // ぼうけんの ぼうし ＋ あかい スカーフ
        cyl(P, 0, 1.44, 0, .4, .4, .05, "#c9923e", 10); cyl(P, 0, 1.47, 0, .21, .25, .2, "#d9a24e", 10); cyl(P, 0, 1.5, 0, .26, .26, .06, "#2f7be0", 10);
        box(P, 0, 1.0, -.2, .14, .5, .05, "#ff5a5a", 0, .15); box(P, 0, .95, .12, .5, .1, .34, "#ff5a5a"); } });
    kid(M("ch_girl"), {shirt: "#ff6a9a", pack: "#9a6aff", hair: "#8a4a2a", extra: (P) => {   // ポニーテール ＋ ぼうし ＋ リボン
        cyl(P, 0, 1.46, 0, .36, .36, .05, "#ff9acb", 10); cyl(P, 0, 1.49, 0, .2, .24, .16, "#ffb0d8", 10);
        sph(P, 0, 1.2, -.34, .13, "#8a4a2a", 1.4, 6); box(P, 0, .95, -.36, .12, .5, .1, "#8a4a2a", 0, .2); box(P, .12, 1.4, -.22, .16, .12, .08, "#ffffff"); box(P, -.12, 1.4, -.22, .16, .12, .08, "#ffffff");
        box(P, 0, .95, .12, .5, .1, .34, "#ffe27a"); } });
    // モフゾー（ドタバタ ねこ：三毛）と チュッピ（ちゃっかり ねずみ）
    const cat = (P, soot) => {
        const body = soot ? "#26262e" : "#fff2d8", p1 = soot ? "#26262e" : "#f0a040", p2 = soot ? "#26262e" : "#7a4a2a", belly = soot ? "#3a3a44" : "#ffffff";
        sph(P, 0, 1.0, 0, .95, body, 1.1, 10); sph(P, 0, .95, .5, .6, belly, 1, 8); sph(P, -.5, 1.5, -.3, .5, p1, 1, 6); sph(P, .55, .8, -.2, .45, p2, 1, 6);
        sph(P, 0, 2.15, .15, .72, body, .95, 10); sph(P, -.4, 2.5, .1, .3, p1, 1, 6);
        cyl(P, -.5, 2.7, 0, 0, .3, .55, p2, 4); cyl(P, .5, 2.7, 0, 0, .3, .55, p1, 4);
        sph(P, -.27, 2.25, .62, .17, "#ffffff", 1.2, 6); sph(P, .27, 2.25, .62, .17, "#ffffff", 1.2, 6); sph(P, -.27, 2.22, .75, .08, "#1a1a2a", 1.3, 5); sph(P, .27, 2.22, .75, .08, "#1a1a2a", 1.3, 5);
        sph(P, 0, 2.0, .83, .1, soot ? "#ffb0b0" : "#ff7a8a", .8, 5); box(P, 0, 1.82, .78, .26, .05, .06, "#aa3a3a");
        for(const s of [-1, 1]){ box(P, s * .5, 1.98, .72, .5, .02, .02, "#ffffff", 0, 0, s * .12); box(P, s * .5, 1.9, .72, .5, .02, .02, "#ffffff", 0, 0, s * -.05); }
        box(P, -.55, .95, .55, .22, .22, .7, body, 0, .3); box(P, .55, .95, .55, .22, .22, .7, body, 0, .3);
        box(P, -.4, .15, .3, .4, .3, .6, body); box(P, .4, .15, .3, .4, .3, .6, body);
        box(P, 0, 1.0, -1.1, .22, .22, 1.5, p2, 0, -.5); sph(P, 0, 1.75, -1.6, .17, p2, 1, 5);
    };
    cat(M("ch_cat"), false); cat(M("ch_cat_soot"), true);
    { const P = M("ch_mouse");
        sph(P, 0, .42, 0, .34, "#dcc9aa", 1.15, 8); sph(P, 0, .3, .14, .22, "#fff4e0", 1, 6); sph(P, 0, .9, .12, .27, "#dcc9aa", 1, 8);
        sph(P, -.24, 1.12, .05, .2, "#ffb0c8", 1, 7); sph(P, .24, 1.12, .05, .2, "#ffb0c8", 1, 7); sph(P, 0, .85, .36, .06, "#ff7a9a", 1, 5);
        sph(P, -.1, .98, .33, .05, "#1a1a2a", 1.2, 5); sph(P, .1, .98, .33, .05, "#1a1a2a", 1.2, 5); box(P, 0, .66, .22, .4, .09, .3, "#3a8aff");
        box(P, 0, .22, -.42, .06, .06, .8, "#ffb0c8", 0, -.2); box(P, -.2, .06, .12, .14, .12, .3, "#dcc9aa"); box(P, .2, .06, .12, .14, .12, .3, "#dcc9aa"); }
    // ジープ（ふたり のり：さいごの せきに あなた）
    // 「ch_jeepo」＝じぶんが のる ジープ（1にんしょう：さく・てすりが しかいに はいらない ように はぶく）／「ch_jeep」＝そとから みる ジープ
    for(const own of [false, true]){ const P = M(own ? "ch_jeepo" : "ch_jeep");
        box(P, 0, .45, 0, 1.9, .5, 3.8, "#ff9a3a"); box(P, 0, .78, 1.55, 1.7, .3, 1.2, "#ffb44a"); box(P, 0, .7, -1.85, 1.86, .7, .15, "#e8802a");
        box(P, -.96, .9, -.4, .1, .5, 2.2, "#e8802a"); box(P, .96, .9, -.4, .1, .5, 2.2, "#e8802a");
        box(P, 0, .62, -.55, 1.6, .3, .7, "#7a3a2a"); box(P, 0, 1.0, -.88, 1.6, .55, .12, "#7a3a2a");
        for(const s of [-1, 1]){ box(P, s * .5, .62, .85, .62, .3, .6, "#7a3a2a"); box(P, s * .5, 1.0, .56, .62, .6, .12, "#7a3a2a");
            if(!own) box(P, s * .95, 1.25, 1.05, .08, .9, .08, "#fff2d0");   // さく（てすり）
            sph(P, s * .6, .88, 2.15, .17, "#fff6b0", 1, 6);
            for(const z of [-1.2, 1.2]){   // タイヤ：まるい タイヤ ＋ ホイール（よこむきの えんちゅう）。しゃたいに すこし めりこませて、レールの うえに のせる
                P.push({t: "c", x: s * 1.02 + .19, y: .5, z, rt: .4, rb: .4, h: .38, c: "#26262e", seg: 12, rz: Math.PI / 2});
                P.push({t: "c", x: s * 1.05 + .23, y: .5, z, rt: .21, rb: .21, h: .26, c: "#ffd83a", seg: 8, rz: Math.PI / 2}); }
            box(P, s * .92, .62, 0, .2, .12, 3.0, "#7a3a2a"); }   // フェンダーの うえの ステップ（タイヤと しゃたいを つなぐ）
        for(const z of [-1.2, 1.2]) box(P, 0, .5, z, 2.0, .12, .12, "#26262e");   // じく
        if(!own) box(P, 0, 1.68, 1.05, 1.9, .07, .08, "#fff2d0");   // まえの てすり
        cyl(P, 0, 1.0, 2.3, 0, .32, .5, "#ffd83a", 4);
        // うしろの スペアタイヤ：かべに ぴたっと くっつけた まるい タイヤ
        P.push({t: "c", x: 0, y: 1.0, z: -2.12, rt: .42, rb: .42, h: .3, c: "#26262e", seg: 12, rx: Math.PI / 2});
        P.push({t: "c", x: 0, y: 1.0, z: -2.15, rt: .2, rb: .2, h: .34, c: "#ffd83a", seg: 8, rx: Math.PI / 2});
        box(P, 0, .96, 1.0, .5, .05, .5, "#26262e", 0, -.4); }
    { const P = M("ch_jeepn"); cyl(P, 0, 1.0, 2.3, 0, .32, .5, "#ffd83a", 4); for(const s of [-1, 1]) sph(P, s * .6, .88, 2.15, .17, "#fff6b0", 1, 6); }   // 2026-12-20：おちる ところでは 車体を 出さず、まえの とっきだけ（レールが 見えるように）
    // しかけ：ころがる チーズ、ねこの て、なげる チーズ、ばくだん、アヒル、ふうせん、いた、はぐるま、はこ
    { const P = M("ch_wheel"); for(const a of [0, Math.PI / 4]) box(P, 0, 0, 0, 1.5, 4.6, 4.6, "#ffd23a", 0, a);
        for(const [y, z] of [[1.2, .9], [-1.0, 1.4], [.2, -1.6], [-1.6, -.4], [1.6, -.8], [-.2, .3]]) for(const s of [-1, 1]) sph(P, s * .76, y, z, .42, "#c98a1a", .35, 6); }
    { const P = M("ch_paw"); box(P, 0, 0, -1.4, .55, .55, 2.8, "#fff2d8"); sph(P, 0, 0, .25, .55, "#ffffff", 1, 7); for(const s of [-1, 0, 1]) sph(P, s * .26, -.06, .6, .15, "#ffb0b8", 1, 5); }
    { const P = M("ch_cheese"); box(P, 0, 0, 0, .8, .45, .8, "#ffd23a"); sph(P, .2, .24, .2, .12, "#c98a1a", .4, 5); sph(P, -.18, .24, -.1, .1, "#c98a1a", .4, 5); }
    { const P = M("ch_bomb"); cyl(P, -.2, 0, 0, .18, .18, .8, "#d83a3a", 8); cyl(P, .2, 0, 0, .18, .18, .8, "#d83a3a", 8); cyl(P, 0, 0, .2, .18, .18, .8, "#e04a4a", 8); box(P, 0, .45, 0, .6, .12, .6, "#ffe27a"); box(P, 0, .95, 0, .05, .35, .05, "#26262e"); }
    { const P = M("ch_duck"); sph(P, 0, .35, 0, .42, "#ffe040", .9, 8); sph(P, 0, .85, .2, .27, "#ffe040", 1, 8); box(P, 0, .82, .5, .26, .08, .22, "#ff9a2a"); sph(P, -.1, .92, .4, .04, "#222", 1, 4); sph(P, .1, .92, .4, .04, "#222", 1, 4); box(P, 0, .4, -.45, .22, .2, .2, "#ffe040"); }
    { const P = M("ch_bal"); sph(P, 0, .7, 0, .5, "#ff5a8a", 1.15, 8); box(P, 0, -.05, 0, .06, .8, .06, "#ffffff"); cyl(P, 0, .1, 0, .06, .1, .1, "#ff5a8a", 5); }
    // びっくりばこ（だまし絵の かべを やぶると、ばねが ビヨーンと のびて ようきな チーズおじさんが とびだす）
    { const P = M("ch_jackbox"); box(P, 0, .5, 0, 1.7, 1.0, 1.7, "#e2493f"); box(P, 0, .5, .86, 1.5, .8, .06, "#ffd24a"); box(P, 0, .96, 0, 1.78, .12, 1.78, "#ffd24a"); box(P, 0, .06, 0, 1.78, .12, 1.78, "#ffd24a");
        for(const sx of [-1, 1]){ box(P, sx * .88, .5, 0, .06, .8, 1.5, "#ffd24a"); sph(P, sx * .55, .5, .9, .14, "#ffffff", 1, 5); } sph(P, 0, .5, .92, .2, "#ffffff", 1, 6);
        box(P, -.55, 1.55, -.8, 1.0, .12, .6, "#c8362e", 0, .9); box(P, .55, 1.55, -.8, 1.0, .12, .6, "#c8362e", 0, .9); }   // ふたが ひらいて いる
    { const P = M("ch_jackspring"); for(let i = 0; i < 9; i++) cyl(P, 0, i * .11, 0, .26, .26, .07, i % 2 ? "#d8d8ea" : "#9a9ab8", 10); }   // ばね（たてに のびる）
    { const P = M("ch_jackhead"); sph(P, 0, 0, 0, .72, "#ffe27a", 1, 10); sph(P, -.26, .14, .6, .18, "#ffffff", 1.1, 7); sph(P, .26, .14, .6, .18, "#ffffff", 1.1, 7); sph(P, -.26, .12, .74, .08, "#222233", 1.1, 5); sph(P, .26, .12, .74, .08, "#222233", 1.1, 5);
        sph(P, 0, -.04, .72, .13, "#ff4a4a", 1, 6); box(P, 0, -.34, .62, .56, .1, .06, "#aa2a2a"); box(P, 0, -.4, .64, .34, .08, .05, "#ff7a8a"); sph(P, -.45, -.1, .5, .1, "#ff9a9a", .6, 5); sph(P, .45, -.1, .5, .1, "#ff9a9a", .6, 5);
        cyl(P, 0, .62, 0, 0, .42, .85, "#7a5aff", 8); sph(P, 0, 1.52, 0, .13, "#ffffff", 1, 6); box(P, 0, .66, 0, .9, .07, .9, "#ffd24a"); }   // ちーずの かお ＋ パーティー ぼうし
    kitModels(M, box, cyl, sph);   // 10この へやの せんよう しかけ
    { const P = M("ch_plank"); box(P, 0, 0, 0, 3.4, .14, .6, "#9a6a3a"); box(P, 1.6, .1, 0, .2, .2, .7, "#6a4a2a"); box(P, -1.6, .1, 0, .2, .2, .7, "#6a4a2a"); }
    { const P = M("ch_gear"); box(P, 0, 0, 0, .5, 3.0, 3.0, "#b8a070"); box(P, 0, 0, 0, .5, 3.0, 3.0, "#b8a070", 0, Math.PI / 4); sph(P, .3, 0, 0, .7, "#8a7040", 1, 6); sph(P, -.3, 0, 0, .7, "#8a7040", 1, 6); }
    { const P = M("ch_hammer"); box(P, 0, 0, 0, .3, 3.2, .3, "#9a6a3a"); box(P, 0, -1.7, 0, 1.4, 1.0, 1.0, "#ff7a4a"); }
    { const P = M("ch_crate"); box(P, 0, 0, 0, .9, .7, .9, "#c8944a"); box(P, 0, .1, 0, .95, .12, .95, "#a8742a"); sph(P, 0, .45, 0, .2, "#ffd23a", .6, 5); }
    { const P = M("ch_pan"); cyl(P, 0, 0, 0, .8, .7, .12, "#444450", 12); box(P, 0, .02, 1.5, .18, .1, 1.5, "#5a3a2a"); }
    { const P = M("ch_wslab"); box(P, 0, 0, .6, 3.9, 6, 1.2, "#ffd23a"); sph(P, -.9, 3.2, .02, .8, "#8a5a10", .9, 6); sph(P, .8, 1.6, .02, .55, "#8a5a10", .9, 6); box(P, 0, 5.8, .6, 3.95, .3, 1.3, "#e8b82a"); }   // くずれる かべ：げんてんは みちがわの した はしの まんなか（x が ながい ほう）
    { const P = M("ch_brick"); box(P, 0, 0, 0, 1.0, .7, .7, "#ffd23a", .3); box(P, 0, .5, 0, .96, .12, .66, "#e8b82a"); sph(P, .2, .3, .36, .14, "#8a5a10", .8, 5); }
    { const P = M("ch_spike"); box(P, 0, 0, 0, .9, .12, .9, "#6a6a7a"); cyl(P, 0, .1, 0, 0, .36, 1.7, "#e8e8f4", 6); cyl(P, 0, .1, 0, 0, .2, .5, "#ff7a6a", 6); }
    { const P = M("ch_pit"); box(P, 0, 0, 0, 6.2, .34, 3.8, "#140a06"); box(P, 0, .34, 1.95, 6.6, .12, .4, "#9a6a3a"); box(P, 0, .34, -1.95, 6.6, .12, .4, "#9a6a3a"); box(P, -1.4, .34, 1.3, .9, .1, .3, "#7a5028", .4); box(P, 1.8, .34, -1.2, .8, .1, .3, "#7a5028", -.3); }
    { const P = M("ch_icicle"); cyl(P, 0, 0, 0, .45, 0, 2.6, "#bfe8ff", 6); cyl(P, 0, .3, 0, .22, 0, 2.0, "#f2fbff", 6); }
    { const P = M("ch_chunk"); box(P, 0, 0, 0, .6, .5, .6, "#ffd23a", .4); sph(P, .15, .25, .2, .1, "#c98a1a", .4, 5); }
    { const P = M("ch_merry"); cyl(P, 0, 0, 0, 3.4, 3.8, .7, "#ffd23a", 18); cyl(P, 0, .7, 0, 2.6, 2.8, 2.6, "#ffec7a", 18); cyl(P, 0, 3.3, 0, 0, 2.7, 1.8, "#ff7a8a", 18);
        for(let i = 0; i < 8; i++){ const a = i / 8 * TAU; sph(P, Math.cos(a) * 2.7, 1.8, Math.sin(a) * 2.7, .45, "#c98a1a", .5, 6); } sph(P, 0, 5.4, 0, .3, "#ffe94a", 1, 6); }
    { const P = M("ch_gcheese"); cyl(P, 0, 0, 0, .95, .95, .75, "#ffd23a", 16); cyl(P, 0, .75, 0, .95, .95, .08, "#fff0a0", 16); cyl(P, 0, -.05, 0, .98, .98, .06, "#c98a1a", 16);
        for(let i = 0; i < 6; i++){ const a = i / 6 * TAU; sph(P, Math.cos(a) * .95, .3 + (i % 2) * .15, Math.sin(a) * .95, .2, "#c98a1a", .6, 5); } sph(P, .3, .8, .2, .2, "#d89a22", .3, 5); sph(P, -.35, .8, -.25, .15, "#d89a22", .3, 5); }
    { const P = M("ch_cup"); cyl(P, 0, 0, 0, 1.0, 1.3, .35, "#ff9acb", 12); cyl(P, 0, .3, 0, 1.3, 1.1, .9, "#9ad8ff", 12); box(P, 1.2, .8, 0, .15, .6, .4, "#ffffff"); }
    // ほのおを ふく 石像（インディ・ジョーンズふうの いにしえの 守護像）：まえ ＝ +z。おなかの ところで チーズを だきかかえる
    { const P = M("ch_statue"); box(P, 0, 0, 0, 5.2, 1.2, 4.2, "#6e675a"); box(P, 0, 1.2, 0, 4.4, 5.2, 3.2, "#8a8272"); box(P, 0, 1.4, 1.55, 3.4, .5, .3, "#9a9282"); box(P, 0, 3.4, 1.55, 3.4, .5, .3, "#9a9282");
        box(P, 0, 6.4, 0, 3.8, 3.4, 3.4, "#948c7a"); box(P, 0, 9.8, 0, 4.6, .7, 4.0, "#d4a53a"); for(const x of [-1.6, 0, 1.6]) cyl(P, x, 10.5, 0, 0, .55, 1.5, "#e8bb4a", 4);
        for(const x of [-.95, .95]){ box(P, x, 8.0, 1.62, .9, .5, .3, "#2a2018"); sph(P, x, 8.25, 1.8, .3, "#ff5a2a", 1, 6); }
        box(P, 0, 7.0, 1.7, .7, 1.1, .9, "#8a8272"); box(P, 0, 6.2, 1.72, 2.2, 1.0, .3, "#1a1210"); for(const x of [-.8, -.27, .27, .8]) box(P, x, 6.95, 1.76, .3, .4, .25, "#d8d0bc");
        for(const x of [-1, 1]){ box(P, x * 2.8, 1.2, .2, 1.0, 4.4, 1.2, "#7c7466"); box(P, x * 2.1, 3.1, 1.6, .9, 1.0, 2.0, "#7c7466"); }
        box(P, 0, 3.0, 2.2, 2.2, .9, 1.1, "#ffd23a"); box(P, 0, 3.9, 2.2, 2.0, .15, 1.0, "#fff0a0"); sph(P, .5, 3.5, 2.8, .2, "#c98a1a", .5, 5); sph(P, -.5, 3.2, 2.8, .17, "#c98a1a", .5, 5); }
    // カメラ（さんきゃく つき）：まえ ＝ +z
    { const P = M("ch_cam"); for(const [x, z] of [[-.5, -.2], [.5, -.2], [0, .6]]){ box(P, x * .9, 0, z * .9, .09, 1.7, .09, "#3a3a44", 0, 0); }
        box(P, 0, 1.6, 0, .95, .7, .8, "#2a2a36"); cyl(P, 0, 1.75, .55, .3, .34, .5, "#14141c", 10); sph(P, 0, 2.0, .83, .22, "#8ad0ff", 1, 6); box(P, 0, 2.3, -.05, .5, .22, .3, "#fffbe0"); box(P, .55, 1.95, 0, .12, .2, .3, "#e83a4a"); }
    // クラッカー（おいわいの おおづつ）：まえ ＝ +z、すこし うえむき
    { const P = M("ch_cannon"); for(const x of [-.9, .9]) cyl(P, x, 0, -.2, .75, .75, .24, "#6a3a1a", 10); box(P, 0, .55, -.2, 1.6, .22, .9, "#8a5a2a"); for(let i = 0; i < 5; i++) box(P, 0, 1.0 + i * .24, i * .46 - .35, 1.05 - i * .03, .7, .55, ["#ff5a8a", "#ffe94a", "#5ac8ff", "#7ae05a", "#ff9a3a"][i], 0, -.5); box(P, 0, 2.15, 1.75, 1.2, .6, .3, "#ffffff", 0, -.5); sph(P, 0, 1.35, -.9, .13, "#ff3a2a", 1, 5); }
    // ターンテーブルの ハンドル（クランク）
    { const P = M("ch_crank"); cyl(P, 0, 0, 0, .35, .45, 2.6, "#7a8090", 8); box(P, 0, 2.5, 0, 3.6, .3, .3, "#b8a070"); sph(P, 1.8, 2.45, 0, .42, "#ff5a8a", 1, 7); sph(P, -1.8, 2.45, 0, .42, "#5ac8ff", 1, 7); }
    // おおきな おたま（フォンデュ用）
    { const P = M("ch_ladle"); box(P, 0, 0, 0, .22, .22, 4.6, "#9a6a3a"); cyl(P, 0, -.25, 2.5, 1.0, .8, .6, "#b8b8c8", 10); }
    plusModels(K);   // 12エリア化の あたらしい もの（とびら・わっか・おみこし・ふうせん など）
}

// ---- 置いても いい ばしょか しらべる（きせつの かざりが かべ・はしら・ケーキに めりこまない ように）----
const FOOT = [];   // ステージの かたい ものの 足あと [x0, x1, z0, z1]（ゆかから 3m までに ある もの）
let ZONES_X = [];
export function propFree(x, z, r){
    const lz = z - SZ - HALL.zb; if(Math.abs(lz) > 33) return false;   // かべの そと・かべぎわ
    let inRoom = false; for(const sc of SCN){ const lx = x - SX - sc.cx; if(Math.abs(lx) <= 50){ inRoom = true; if(Math.abs(lx) > 45) return false; break; } }
    if(!inRoom) return false;
    for(const [a, b2] of ZONES_X) if(x > a && x < b2) return false;   // 谷（ゆかが ひくい へや）などは かざりを おかない
    for(const f of FOOT){ const dx = Math.max(f[0] - x, 0, x - f[1]), dz = Math.max(f[2] - z, 0, z - f[3]); if(Math.hypot(dx, dz) < r) return false; }
    return true;
}
// ---- ステージ（キュー会場 ＋ 8つの へや ＋ みち）----
export function buildStage(K, P, X){
    const {box, cyl, sph, pln} = K.h, L = K.mk("cheese", {tex: "tile", cloudA: .8, glowTint: [.7, .7, .7, .7]}), S = L.solid, G = L.ground, GL = L.glow;
    FOOT.length = 0; ZONES_X = [];
    const b = (Q, x, y, z, w, h, d, c, ry) => { if(Q === S && h >= .3 && y <= 3 && y + h >= .3){ const a = ry || 0, hx = (Math.abs(w * Math.cos(a)) + Math.abs(d * Math.sin(a))) / 2, hz = (Math.abs(w * Math.sin(a)) + Math.abs(d * Math.cos(a))) / 2; FOOT.push([SX + x - hx, SX + x + hx, SZ + z - hz, SZ + z + hz]); } return box(Q, SX + x, y, SZ + z, w, h, d, c, ry || 0); };
    const y_ = (Q, x, y, z, rt, rb, h, c, sg) => { if(Q === S && h >= .3 && y <= 3 && y + h >= .3){ const r = Math.max(rt, rb); FOOT.push([SX + x - r, SX + x + r, SZ + z - r, SZ + z + r]); } return cyl(Q, SX + x, y, SZ + z, rt, rb, h, c, sg || 8); };
    const o_ = (Q, x, y, z, r, c, sy, sg) => { const e = r * (sy || 1); if(Q === S && y - e <= 3 && y + e >= .3) FOOT.push([SX + x - r, SX + x + r, SZ + z - r, SZ + z + r]); return sph(Q, SX + x, y, SZ + z, r, c, sy || 1, sg || 6); };
    const fl = (x, z, w, d, c, y) => pln(G, SX + x, y || 0, SZ + z, w, d, c, w / 6, d / 6);
    // === キュー会場（ならぶ へや）===
    { const z0 = HALL.z0, zN = HALL.zb, cz = (z0 + zN) / 2, W = 56, D = zN - z0 + 16;
        fl(0, cz, W, D, "#ffe9a8"); b(S, 0, 9, cz, W + 2, .6, D + 2, "#6a3a1a");
        b(S, W / 2 + .5, 0, cz, 1, 9, D + 2, "#c8944a");
        { const zmin = cz - (D + 2) / 2, zmax = cz + (D + 2) / 2, seg = (a, c) => b(S, -W / 2 - .5, 0, (a + c) / 2, 1, 9, c - a, "#c8944a");   // にしの かべ：いりぐち と のりばへの あな
            seg(zmin, z0 - 2.8); seg(z0 + 2.8, zN - 3.4); seg(zN + 3.4, zmax); b(S, -W / 2 - .5, 5.2, z0, 1, 3.8, 5.6, "#c8944a"); b(S, -W / 2 - .5, 5.2, zN, 1, 3.8, 6.8, "#c8944a");
            // いりぐちの ろうか と のりば
            fl(-50, z0, 44, 6, "#ffe9a8"); for(const sz of [-1, 1]) b(S, -50, 0, z0 + sz * 3.3, 44, 9, .6, "#c8944a"); b(S, -50, 9, z0, 44, .6, 7, "#6a3a1a");
            fl(-34, zN, 12, 14, "#ffe9a8"); for(const sz of [-1, 1]) b(S, -34, 0, zN + sz * 7.3, 12, 9, .6, "#c8944a"); b(S, -34, 9, zN, 12, .6, 15, "#6a3a1a");
            for(let i = 0; i < 6; i++){ y_(S, -64 + i * 8, 7.0, z0, .9, .9, .5, "#ffd23a", 10); o_(GL, -64 + i * 8, 6.9, z0, .9, "#ffe27a", .5, 6); } }
        b(S, 0, 0, z0 - 8.4, W + 2, 9, 1, "#c8944a"); b(S, 0, 0, zN + 8.4, W + 2, 9, 1, "#c8944a");
        for(const sx of [-1, 1]){ b(S, sx * (W / 2 - .2), 0, z0 - 7.2, 1.4, 9, 2.4, "#a8742a"); }
        // 入口（にし）と 出口：かべに あな
        // ぶらさがる チーズ ランプ と こっか
        for(let i = 0; i < 9; i++) for(let j = 0; j < 3; j++){ if(i === 4) continue; const x = -22 + i * 5.5, z = z0 + 2 + j * 9; y_(S, x, 7.2, z, .04, .04, 1.8, "#3a2a1a", 4); y_(S, x, 6.3, z, .9, .9, .5, "#ffd23a", 10); o_(GL, x, 6.2, z, .9, "#ffe27a", .5, 6); }
        // れつの さく（ポストと ロープ）
        for(let j = 0; j <= HALL.n; j++){ const z = z0 - HALL.lane / 2 + j * HALL.lane; if(j === 0 || j === HALL.n){ if(j === 0) continue; }
            const open = j > 0 && j < HALL.n ? ((j - 1) % 2 === 0 ? 1 : -1) : 0, x0 = open > 0 ? -24 : -17, x1 = open > 0 ? 17 : 24;
            for(let x = x0; x <= x1; x += 3){ y_(S, x, 0, z, .12, .14, .95, "#d8d8e8", 6); o_(S, x, 1.0, z, .17, "#ffd24a", 1, 6); }
            b(S, (x0 + x1) / 2, .78, z, x1 - x0, .06, .06, "#e83a4a"); b(S, (x0 + x1) / 2, .5, z, x1 - x0, .05, .05, "#e83a4a"); }
        for(let x = -24; x <= 24; x += 3){ y_(S, x, 0, z0 - HALL.lane / 2, .12, .14, .95, "#d8d8e8", 6); }
        b(S, 0, .78, z0 - HALL.lane / 2, 48, .06, .06, "#e83a4a");
        // かべの 壁画：ねこと ねずみの おいかけっこ（シルエット）と チーズの かんばん
        for(const sx of [-1, 1]) for(let i = 0; i < 4; i++){ const z = z0 + 3 + i * 7, x = sx * (W / 2 - .1); if(sx < 0 && (Math.abs(z - z0) < 6 || Math.abs(z - zN) < 6.4)) continue;   // にしの かべの あな（いりぐち・のりば）と かさなる 壁画は つくらない
            b(S, x, 2.2, z, .3, 4.2, 5.4, "#ffe9a8"); b(S, x, 2.2, z, .35, 3.8, 5.0, i % 2 ? "#5ac8ff" : "#ff9a8a");
            const dir = sx > 0 ? -1 : 1; o_(S, x + dir * .3, 2.2, z - 1, .8, "#3a2a2a", 1, 6); o_(S, x + dir * .3, 3.0, z - .4, .5, "#3a2a2a", 1, 6); o_(S, x + dir * .3, 2.0, z + 1.4, .35, "#3a2a2a", 1, 6); o_(S, x + dir * .3, 2.4, z + 1.9, .22, "#3a2a2a", 1, 6); }
        // おおきな チーズ ゲート（のりば の かんばん）
        for(const sz of [-1, 1]) b(S, -27, 0, HALL.zb + sz * 3.7, 1.2, 7.4, 1.2, "#a8742a"); b(S, -27, 5.6, HALL.zb, 1.2, 1.8, 8.6, "#a8742a"); y_(S, -26.2, 7.4, HALL.zb, 3, 3, 1.5, "#ffd23a", 12); o_(GL, -26.2, 8.2, HALL.zb, 2.4, "#ffe27a", .4, 8);   // もんは あけておく（バックで さがれる・チーズが ころがって とおれる）
        // のりば（ステーション）
        b(S, -34, -.02, HALL.zb, 10, .08, 6, "#6a6a7a"); b(S, -34, .06, HALL.zb, 10, .04, 6, "#ffd24a"); for(let i = 0; i < 8; i++) b(GL, -38 + i * 1.1, .11, HALL.zb + 2.6, .6, .05, .2, "#ffe27a");   // のりばの だいは うすく（レールと ジープが うまらない）
        // 時計の パネル（のこり じかん）
        b(S, 0, 4.6, HALL.zb + 7.6, 9, 3.4, .4, "#26262e"); b(S, 0, 4.7, HALL.zb + 7.35, 8.4, 3.0, .1, "#14141c");
        // ===== ごうかな かざり（ゆか・はしら・シャンデリア・まど・ぞう・はなかざり）=====
        { const GOLD = "#ffd24a", DGOLD = "#c98a1a", ZA = z0 - 8, ZB = zN + 8;
            // ゆか：チーズいろの チェッカー と 赤い じゅうたん（レーンごと）
            for(let ix = 0; ix < 14; ix++) for(let iz = 0; iz < 10; iz++) if((ix + iz) % 2) fl(-26 + ix * 4, ZA + 2 + iz * 4, 4, 4, "#f1d27a", .015);
            for(let k = 0; k < HALL.n; k++){ const z = z0 + k * HALL.lane; fl(0, z, 50, HALL.lane - 1.0, "#a82434", .03); fl(0, z - (HALL.lane - 1.0) / 2 + .1, 50, .2, GOLD, .04); fl(0, z + (HALL.lane - 1.0) / 2 - .1, 50, .2, GOLD, .04); fl(0, z, 50, .12, "#ff8a8a", .04); }
            // はしら（金の かざり）と 巾木
            for(const sx of [-1, 1]){ b(S, sx * 27.8, 0, cz, .25, .35, D, "#6a3a1a");
                for(const pz of [z0 - 3.2, z0 + 6.5, z0 + 13.5, z0 + 17.4, z0 + 27.5]){ const x = sx * 26.9;
                    b(S, x, 0, pz, 1.5, .5, 1.5, "#7a4a1a"); b(S, x, .5, pz, 1.2, .12, 1.2, GOLD); y_(S, x, .6, pz, .5, .58, 7.4, "#f6e4b4", 12); y_(S, x, 1.2, pz, .6, .6, .14, GOLD, 12); y_(S, x, 6.6, pz, .6, .6, .14, GOLD, 12); b(S, x, 7.9, pz, 1.4, .5, 1.4, GOLD); b(S, x, 8.4, pz, 1.7, .4, 1.7, DGOLD); }
                // ステンドグラスの まど
                for(let i = 0; i < 4; i++){ const z = z0 + 3 + i * 7, x = sx * 27.9, gc = ["#8ad0ff", "#ffb0e0", "#a8ffd0", "#ffe27a"][i];
                    b(S, x, 4.85, z, .3, 3.4, 4.2, GOLD); b(GL, sx * 27.72, 5.0, z, .08, 3.0, 3.8, gc); b(S, sx * 27.62, 5.0, z, .1, 3.0, .14, GOLD); b(S, sx * 27.62, 6.4, z, .1, .14, 3.8, GOLD); b(S, sx * 27.62, 5.7, z, .1, .12, 3.8, GOLD); }
                // はなかざり：はち植え
                for(const pz of [z0 + 10, z0 + 17, z0 + 24]){ const x = sx * 25.9; y_(S, x, 0, pz, .5, .38, .75, "#c8582a", 10); y_(S, x, .7, pz, .52, .52, .1, DGOLD, 10); o_(S, x, 1.5, pz, .8, "#3fa84a", 1, 7); o_(S, x + .35, 1.15, pz + .3, .5, "#52c05a", 1, 6); o_(S, x - .3, 1.9, pz - .2, .45, "#2f9040", 1, 6);
                    for(let f = 0; f < 4; f++) o_(S, x + Math.cos(f * 1.7) * .7, 1.7 + (f % 2) * .3, pz + Math.sin(f * 1.7) * .7, .13, ["#ff8aa8", "#fff27a", "#ffffff", "#ffa05a"][f], 1, 5); } }
            // てんじょう：金の はり と まんなかの メダル
            for(const z of [z0 - 4.5, z0 + 4.5, z0 + 13.5, z0 + 22.5]){ b(S, 0, 8.5, z, W, .5, .7, DGOLD); b(S, 0, 8.45, z, W, .1, .8, GOLD); }
            for(const x of [-14, 0, 14]){ b(S, x, 8.55, cz, .7, .45, D, DGOLD); }
            for(const z of [z0 + 2, z0 + 11, z0 + 20]) o_(GL, 0, 8.85, z, 3.2, "#ffe9a0", .08, 12);
            // ぶらさがる シャンデリア（まんなか3つ）
            for(const z of [z0 + 2, z0 + 11, z0 + 20]){ y_(S, 0, 7.4, z, .07, .07, 1.7, "#6a4a1a", 4); y_(S, 0, 6.8, z, .55, .45, .8, GOLD, 10); o_(S, 0, 6.65, z, .6, "#ffe27a", 1, 8); o_(GL, 0, 6.65, z, 1.7, "#fff0b0", .8, 8);
                for(let a = 0; a < 8; a++){ const an = a / 8 * TAU, ax = Math.cos(an) * 2.1, az = Math.sin(an) * 2.1;
                    b(S, ax / 2, 6.55, z + az / 2, 2.1, .09, .09, GOLD, -an); y_(S, ax, 6.35, z + az, .28, .14, .3, GOLD, 8); o_(GL, ax, 6.8, z + az, .42, "#fff0b0", 1, 6); o_(S, ax, 6.75, z + az, .17, "#fffbe0", 1.3, 6); o_(S, ax, 5.95, z + az, .14, "#d8f2ff", 1.9, 5);
                    const bn = an + .39, bx = Math.cos(bn) * 3.0, bz = Math.sin(bn) * 3.0; o_(S, bx, 6.1, z + bz, .12, "#e8f8ff", 1.8, 5); }
                o_(S, 0, 5.8, z, .26, "#bfe8ff", 2.1, 6); }
            // かざりばた（ガーランド）
            for(const z of [z0 + 6.5, z0 + 15.5, z0 + 24.5]){ b(S, 0, 8.2, z, W - 2, .05, .05, "#3a2a1a"); for(let x = -26, n = 0; x <= 26; x += 1.3, n++) b(S, x, 7.55 - (n % 2) * .08, z, .55, .65, .05, ["#e83a4a", "#ffd23a", "#37a2ee", "#5ad66a", "#ff8ac0"][n % 5]); }
            // かざりの ぞう（四すみ）：金の ねずみ と ねこ、まわる 金の チーズ
            for(const [x, z, kind] of [[-24.2, z0 - 6.4, "mouse"], [-24.2, zN + 6.2, "cat"], [24.2, z0 - 6.4, "spin"], [24.2, zN + 6.2, "spin"]]){
                b(S, x, 0, z, 2.4, 1.1, 2.4, "#7a4a1a"); b(S, x, 1.1, z, 2.7, .18, 2.7, GOLD); b(S, x, .35, z, 2.55, .12, 2.55, DGOLD);
                if(kind === "mouse"){ o_(S, x, 2.0, z, .75, GOLD, 1.1, 8); o_(S, x, 3.1, z + .1, .5, GOLD, 1, 8); o_(S, x - .38, 3.55, z, .26, DGOLD, 1, 6); o_(S, x + .38, 3.55, z, .26, DGOLD, 1, 6); o_(S, x, 3.05, z + .55, .1, "#8a5a1a", 1, 5); b(S, x + .9, 1.4, z - .3, .8, .1, .1, GOLD); b(S, x, 2.35, z + .75, .5, .35, .5, "#fff2a0"); }
                else if(kind === "cat"){ o_(S, x, 2.0, z, .8, GOLD, 1.1, 8); o_(S, x, 3.15, z + .1, .55, GOLD, 1, 8); b(S, x - .3, 3.55, z, .26, .5, .2, DGOLD); b(S, x + .3, 3.55, z, .26, .5, .2, DGOLD); y_(S, x + .85, 1.3, z - .4, .12, .14, 1.6, GOLD, 6); o_(S, x, 3.1, z + .6, .1, "#8a5a1a", 1, 5); } }
            // かんばん：「たいけつ！ チーズ レース」ふうの 金の ふち（いりぐち ぎわ）
            b(S, 0, 6.3, z0 - 7.6, 22, 2.0, .3, "#5a2a14"); b(S, 0, 6.3, z0 - 7.45, 22.6, 2.4, .1, GOLD); b(GL, 0, 6.5, z0 - 7.4, 20, 1.5, .06, "#ffe9a0");
            for(let i = 0; i < 5; i++) o_(S, -8 + i * 4, 6.5, z0 - 7.3, .55, DGOLD, .7, 6); }
    }
    ZONES_X.push([SX + SCN[3].cx - 50, SX + SCN[3].cx + 50]);   // つりばしの 谷（ゆかが -14）
    { const cxm = SX + SCN[2].cx, czm = SZ + HALL.zb + 14; FOOT.push([cxm - 13, cxm + 13, czm - 13, czm + 13]); }   // ターンテーブルの ケーキ ＋ まわる コーヒーカップ
    // === ライドの 8つの へや ===
    const PALS = [["#d8b070", "#8a5a2a"], ["#ffd23a", "#c98a1a"], ["#ffe9a8", "#ff7a8a"], ["#5a4a7a", "#2a1a3a"], ["#9aa0b0", "#5a6070"], ["#d8702a", "#3a2438"], ["#ffc84a", "#c8782a"], ...PLUS_PAL, ["#ffe27a", "#ff5a8a"], ...KIT_PAL], WHS = (q) => q === 5 || q === 12 ? 26 : 11;   // へやごとの かべの いろ・たかさ
    SCN.forEach((sc, k) => {
        const cx = sc.cx, zb = HALL.zb, W = 100, D = 72, outdoor = (k === 3 || k === 5 || k === 6 || k === 10 || k === 11 || k === 12 || k === FIN || KIT_OUT.has(k)), WH = k === 5 || k === 12 ? 26 : outdoor ? 14 : 11, pal = PALS[k];
        if(k !== 3) fl(cx, zb + 0, W, D, pal[0]); else { fl(cx, zb, W, D, "#241a3a", -14); }
        for(const sz of [-1, 1]) b(S, cx, k === 3 ? -14 : 0, zb + sz * (D / 2 + .5), W, WH, 1, pal[1]);
        if(!outdoor) b(S, cx, 11, zb, W, .6, D + 2, "#3a2a1a");
        for(const sx of [-1, 1]){ for(const sz of [-1, 1]){
            if(sx === -1 && k < SCN.length - 1) continue;   // となりの へやと の さかいの かべは、あとの へやが 1まいだけ つくる（2まい かさねると おなじ ばしょで ちらちら する）
            const wz = zb + sz * (D / 2 - 14), wh = WHS(k);
            if(k === 0 && sx === 1 && sz === -1){   // 行列の ろうか（z0）が この かべを つきぬける：とびらの あなを あける（上は まぐさ）
                const dz = HALL.z0, hw = 3.8, a = wz - 14, c = wz + 14; b(S, cx + sx * (W / 2), 0, (a + dz - hw) / 2, 1, wh, dz - hw - a, pal[1]); b(S, cx + sx * (W / 2), 0, (dz + hw + c) / 2, 1, wh, c - dz - hw, pal[1]); b(S, cx + sx * (W / 2), 7.4, dz, 1, wh - 7.4, hw * 2, pal[1]);
            } else { const nb = sx === 1 && k >= 1 ? k - 1 : k, ow = WHS(nb) > wh ? nb : k;   // さかいは となりと くらべて たかい ほうの たかさ・いろ
                b(S, cx + sx * (W / 2), 0, wz, 1, Math.max(wh, WHS(nb)), 28, PALS[ow][1]); }
        } }
        for(let i = -4; i <= 4; i++){ const x = cx + i * 11; for(const sz of [-1, 1]){ if(k === 3) continue; y_(S, x, 0, zb + sz * 30, .6, .8, 7, pal[1]); o_(GL, x, 7.5, zb + sz * 30, .45, "#ffd27a", 1, 6); } }
        // 入口・出口の あかり
        for(const sx of [-1, 1]) o_(GL, cx + sx * 49, 5.5, zb + 5, .6, "#ffe27a", 1, 6);
        const s = (Q, x, y, z, w, h, d, c, ry) => b(Q, cx + x, y, zb + z, w, h, d, c, ry);
        const cy = (Q, x, y, z, rt, rb, h, c, sg) => y_(Q, cx + x, y, zb + z, rt, rb, h, c, sg);
        const sp = (Q, x, y, z, r, c, sy, sg) => o_(Q, cx + x, y, zb + z, r, c, sy, sg);
        // レールの みちに そって（みちの よこに）かべや はしらを ならべる。この へやの はんい（x が x1〜x0）だけ
        const along = (step, fn, x0, x1) => { for(let q = 0; q < P.total; q += step){ const c = P.at(q), lx = c[0] - SX - cx, lz = c[2] - SZ - zb; if(lx > x0 || lx < x1 || Math.abs(lz) > 60) continue; const c2 = P.at(Math.min(P.total - .01, q + 1)), yw = Math.atan2(c2[0] - c[0], c2[2] - c[2]); fn(lx, lz, yw, q, c[1]); } };
        const mkLat = () => { const tab = []; along(.5, (lx, lz, yw, q, py) => { tab.push([lx, lz, py]); }, 40, -44); return (x) => { if(!tab.length) return 0; if(x >= tab[0][0]) return tab[0][1]; for(let i = 1; i < tab.length; i++) if(tab[i][0] <= x){ const a = tab[i - 1], b = tab[i], f = (a[0] - x) / Math.max(1e-6, a[0] - b[0]); return a[1] + (b[1] - a[1]) * f; } return tab[tab.length - 1][1]; }; };   // レールの よこの ずれ（けしきが ついて いく ため）
        const side = (lx, lz, yw, lat) => [lx - Math.cos(yw) * lat, lz + Math.sin(yw) * lat];   // みちの よこ lat の ばしょ
        if(k === 0){   // いせきの もん：いしの アーチ、チーズ ぞう、たいまつ
            for(const sz of [-1, 1]) for(let i = 0; i < 5; i++){ cy(S, -30 + i * 14, 0, sz * 12, 1.2, 1.6, 8, "#b8a070", 8); s(S, -30 + i * 14, 8, sz * 12, 3.4, .8, 3.4, "#a89060"); sp(GL, -30 + i * 14, 9.2, sz * 12, .6, "#ffb040", 1, 6); }
            s(S, 38, 0, -9, 4, 9, 4, "#a89060"); s(S, 38, 0, 9, 4, 9, 4, "#a89060"); s(S, 38, 9, 0, 4, 3, 22, "#8a7a50"); cy(S, 38, 9, 0, 4, 4, 2.4, "#ffd23a", 14); sp(GL, 38, 10, 0, 2.6, "#ffe27a", .35, 8);
            s(S, -50, 0, -9, 5, 9, 5, "#a89060"); s(S, -50, 0, 9, 5, 9, 5, "#a89060"); s(S, -50, 9, 0, 5, 3, 24, "#8a7a50");   // ねずみの あな（でぐち）
            for(const sz of [-1, 1]){ s(S, -49, 0, sz * 7.5, 1, 4, 3, "#26262e"); s(S, -49.2, 3, sz * 7.5, .5, .4, 2.6, "#ffe27a"); }
            for(let i = 0; i < 6; i++) cy(S, -34 + i * 11, 0, 20 + (i % 2) * 6, 2.4 - i * .1, 3, 4 + i % 3, "#9a8a60", 6);
        } else if(k === 1){   // チーズの かべの めいろ：あなだらけの かべ（かべは レールの みちに そって まがる）
            { let n = 0; along(3.6, (lx, lz, yw, q) => { n++; for(const sd of [-1, 1]){ if(X && X.k === 1 && sd === X.sd && q >= X.s0 && q <= X.s1) continue; const [wx, wz] = side(lx, lz, yw, sd * 7.4); s(S, wx, 0, wz, 1.2, 6, 4.4, "#ffd23a", yw);
                    if(n % 2) for(let h = 0; h < 2; h++){ const [hx, hz] = side(lx, lz, yw, sd * 6.7); sp(S, hx + Math.sin(yw) * (h - .5) * 2.4, 3, hz + Math.cos(yw) * (h - .5) * 2.4, .9 + ((n + h) % 3) * .2, "#8a5a10", .9, 6); } }
                if(n % 3 === 0){ const [lx2, lz2] = side(lx, lz, yw, (n % 2 ? 1 : -1) * 6.5); sp(GL, lx2, 5.5, lz2, .5, "#ffe94a", 1, 6); } }, 40, -37); }
            s(S, -42, 0, 0, 6, 8, 3, "#ffd23a"); sp(S, -40, 4, 0, 4, "#26262e", 1, 8); sp(GL, -40, 4, 0, 4.4, "#ff9a5a", .2, 8);
        } else if(k === 2){   // ターンテーブル：まんなかに おおきな チーズ ケーキ
            cy(G, 0, .02, 14, 17, 17, .15, "#ffd23a", 24); cy(S, 0, 0, 14, 2.4, 2.8, 7, "#ffec7a", 14); cy(S, 0, 7, 14, 6, 5, 1.1, "#ff9acb", 18);
            for(let i = 0; i < 24; i++){ const a = i / 24 * TAU, pz = 14 + Math.sin(a) * 19; if(Math.abs(pz) < 3) continue;   // レールの いりぐち・でぐちの みちに かさなる はしらは たてない
                sp(GL, Math.cos(a) * 19, 6, pz, .5, i % 2 ? "#ff5a8a" : "#5ac8ff", 1, 6); cy(S, Math.cos(a) * 19, 0, pz, .2, .3, 6, "#e8e8f8", 6); }
            for(let i = 0; i < 40; i++){ const a = i / 40 * TAU, r = 5 + (i % 5); sp(GL, Math.cos(a) * 30, 8 + (i % 4), 14 + Math.sin(a) * 18, .4, ["#ff5a8a", "#5ac8ff", "#ffe94a"][i % 3], 1, 5); }
        } else if(k === 3){   // つりばし：ふかい たに（そら）
                        for(const sz of [-1, 1]){ s(S, 0, .9, sz * 1.8, 96, .1, .1, "#d8c090"); s(S, 0, .3, sz * 1.8, 96, .08, .08, "#d8c090"); for(let i = 0; i <= 10; i++) cy(S, -48 + i * 9.6, -.1, sz * 1.8, .1, .1, 1.1, "#8a6a3a", 5); }
            for(const sz of [-1, 1]) for(let i = 0; i < 6; i++){ const x = -44 + i * 17; cy(S, x, -14, sz * 22, 6 + i % 3, 8, 24, "#7a5a8a", 7); }
            for(let i = 0; i < 20; i++) sp(GL, -45 + i * 5, -12, (i % 2 ? 1 : -1) * 8, .5, "#ffd23a", .5, 5);
            s(S, 49, -14, 0, 4, 14, 14, "#7a5a8a"); s(S, -49, -14, 0, 4, 14, 14, "#7a5a8a");
        } else if(k === 4){   // ひみつこうじょう：ベルトコンベアと はぐるま
            for(const z of [-24, 24]){ s(S, 0, 0, z, 80, .7, 2.6, "#4a4a58"); for(let x = -38; x <= 38; x += 4) s(S, x, .72, z, 1.2, .05, 2.4, "#ffd23a"); }   // ベルトは レールの みちから はなす
            for(let i = 0; i < 5; i++){ cy(S, -36 + i * 18, 0, (i % 2 ? 26 : -26), 3, 3.4, 9, "#7a8090", 8); sp(GL, -36 + i * 18, 9.4, (i % 2 ? 26 : -26), .7, "#5aff8a", 1, 6); }
            s(S, -44, 0, 12, 6, 7, 6, "#8a6a4a"); cy(S, -44, 7, 12, 1.2, 1.6, 4, "#7a8090", 8); sp(GL, -44, 11.5, 12, .9, "#ff9a5a", 1, 6);
        } else if(k === 5){   // トロッコ きゅうこうか：おおきな どうくつ。高架（こうか）の 上を はしる（ちかに もぐらない）
            // ゆかは マグマ みたいに ひかる チーズ。ひかる たまりを ちらす
            for(let i = 0; i < 26; i++){ const a = i * 2.399, r = 12 + (i * 17) % 34, x = Math.cos(a) * r * 1.4, z = Math.sin(a) * r * .9; if(Math.abs(x) > 46 || Math.abs(z) > 32) continue; sp(GL, x, .22, z, 2.2 + (i % 4) * .9, i % 3 ? "#ffd23a" : "#ff9a3a", .06, 10); }
            // 高架：レールの したに ささえの はしら と よこばり（みちの ぜんぶ）
            along(4.2, (lx, lz, yw, q, py) => { if(py < .5) return; s(S, lx, 0, lz, .55, py - .5, .55, "#6a4a2a"); s(S, lx, py - .7, lz, 3.2, .28, .7, "#8a5a2a", yw); }, 40, -44);
            along(8.4, (lx, lz, yw, q, py) => { if(py < 3) return; s(S, lx, py * .5, lz, 3.0, .2, .4, "#a8742a", yw); s(S, lx, py * .5 + .2, lz, .3, py * .5 - .5, .3, "#a8742a", yw); }, 40, -44);   // 中ほどの よこばり
            // いりぐち・でぐちの いしの アーチ（てっぺんの ところには ひかる ゲート）
            for(const [ax, ah] of [[34, 6], [-40, 6]]){ for(const sz of [-1, 1]) s(S, ax, 0, sz * 5.5, 2.2, ah + 3, 2.2, "#a89060"); s(S, ax, ah + 3, 0, 2.4, 2.2, 13, "#8a7a50"); sp(GL, ax, ah + 4.4, 0, 1.6, "#ffe27a", .5, 8); }
            // おおきな ひかる クリスタル（チーズ水晶）：みちから はなして まわりに
            for(let i = 0; i < 22; i++){ const a = i / 22 * TAU + .2, x = Math.cos(a) * 44, z = Math.sin(a) * 30, h = 8 + (i * 7) % 9, col = ["#ffe27a", "#ffb0e0", "#a8e8ff", "#c8ffb0"][i % 4]; if(Math.abs(z) < 11 && Math.abs(x) > 28) continue; cy(S, x, 0, z, 0, 2.6 + (i % 3) * .5, h, col, 5); sp(GL, x, h * .45, z, 2.4, col, 1.4, 6); }
            // みちの そばに たかい ランタンの はしら（ならんで うしろへ ながれて いく ので スピードが かんじられる）
            along(9.2, (lx, lz, yw, q, py) => { for(const sd of [-1, 1]){ const [px, pz] = side(lx, lz, yw, sd * 6.6); cy(S, px, 0, pz, .12, .16, py + 4.4, "#d8d8e8", 6); sp(GL, px, py + 4.8, pz, .55, "#ffd070", 1, 6); } }, 40, -44);
            // うしろの かべに おおきな チーズの おつきさま（のぼりながら ずっと 正面に 見える）
            sp(S, -47, 22, 0, 8.6, "#ffe27a", 1, 16); sp(GL, -46.2, 22, 0, 11.4, "#fff4b0", .9, 16); for(let i = 0; i < 7; i++) sp(S, -39.2 + (i % 2) * .6, 18 + (i * 7) % 7 * 1.1, -4 + i * 1.4, 1.2 + (i % 3) * .3, "#e0a830", .5, 6);
            for(let i = 0; i < 9; i++) sp(S, -34 + i * 8, .6, (i % 2 ? 1 : -1) * 22, 1.2 + (i % 3) * .5, "#8a7a6a", .7, 6);
        } else if(k === 6){   // フォンデュの かわ：きいろい ながれ
            fl(cx, zb, W, 40, "#ffcf3a", .25); for(let i = 0; i < 10; i++) sp(GL, -44 + i * 10, .9, (i % 2 ? 1 : -1) * (6 + i % 3), .6, "#ffe27a", .5, 6);
            for(const sz of [-1, 1]) for(let i = 0; i < 6; i++){ cy(S, -40 + i * 16, 0, sz * 20, 2.4, 3, 6 + i % 3, "#c8782a", 7); }
            cy(S, -30, 0, 26, 6, 6, 5, "#26262e", 14); cy(S, -30, 5, 26, 5.4, 5.4, .4, "#ffcf3a", 14);   // おおきな なべは レールの みちから はなす
        } else if(k >= 14 && k <= 23){
            const lat = mkLat();
            const rail = []; along(.6, (lx, lz, yw, q, py) => { rail.push([lx, lz, py]); }, 44, -48);
            kitStage(k, {s, cy, sp, S, GL, lat, rail});
            along(4.2, (lx, lz, yw, q, py) => { if(py < .5) return; s(S, lx, 0, lz, .5, py - .5, .5, "#6a6a7a"); s(S, lx, py - .7, lz, 3.0, .26, .6, "#8a8a9a", yw); }, 40, -44);   // たかい ところの ささえ
        } else if(k >= 7 && k <= 12){ plusStage(k, {s, cy, sp, S, G, GL, lat: (k === 9 || k === 10) ? mkLat() : null});
            if(k === 9 || k === 10) along(4.2, (lx, lz, yw, q, py) => { if(py < .5) return; s(S, lx, 0, lz, .5, py - .5, .5, "#6a6a7a"); s(S, lx, py - .7, lz, 3.0, .26, .6, "#8a8a9a", yw); }, 40, -44);   // たかい ところの ささえ   // あたらしい 4つの へや（みっつの とびら・まわしぐるま・おまつり・ふうせんの そら）
        } else {   // フィナーレ：おたからの チーズの やま、フラッグ
            for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2, r = 4 + (i % 4) * 2.4; cy(S, -44 + Math.cos(a) * r * .6, 0, -17 + Math.sin(a) * r, 2.2 + i % 3 * .5, 2.4 + i % 3 * .5, 1.6, "#ffd23a", 12); }   // おたからの やまは レールの よこ
            cy(S, -44, 1.6, -17, 3, 3.2, 1.8, "#ffec7a", 12); cy(S, -44, 3.4, -17, 2, 2.2, 1.6, "#ffd23a", 12); cy(S, -44, 5, -17, 1.2, 1.4, 1.4, "#ffec7a", 12); sp(GL, -44, 7.2, -17, 1.2, "#ffffff", 1, 6);
            for(let i = 0; i < 12; i++){ const x = 44 - i * 8; for(const sz of [-1, 1]){ cy(S, x, 0, sz * 24, .12, .14, 9, "#e8e8f8", 6); s(S, x + 1, 7.6, sz * 24, 2, 1.1, .1, ["#ff5a8a", "#5ac8ff", "#ffe94a"][i % 3]); } }
            for(const sz of [-1, 1]) for(let i = 0; i < 5; i++){ s(S, 30 - i * 14, 0, sz * 30, 12, 1.2 + i * .3, 5, "#9a5a3a"); }   // かんきゃくせき
            // ---- フォトスポット（x=-26）：金の アーチと ピンクの カーテン。ここで ジープが ひと休みして フラッシュ しゃしん！ ----
            for(const sz of [-1, 1]){ cy(S, -26, 0, sz * 5.4, .5, .6, 7.2, "#f6e4b4", 10); cy(S, -26, 0, sz * 5.4, .8, .8, .5, "#d4a53a", 10); cy(S, -26, 7.1, sz * 5.4, .7, .6, .3, "#d4a53a", 10); sp(GL, -26, 7.9, sz * 5.4, .6, "#fff0b0", 1, 6);
                for(let q = 0; q < 6; q++) s(S, -26.4, 6.6 - q * 1.05, sz * (5.0 - q * .1), .18, 1.0, 1.05, q % 2 ? "#ff8ac0" : "#ffb0d8"); }
            s(S, -26, 7.5, 0, .9, .7, 12.6, "#d4a53a"); s(S, -26.2, 7.62, 0, .5, .45, 12.0, "#ffe27a"); for(let q = 0; q < 7; q++) sp(GL, -26.6, 8.3, -5.4 + q * 1.8, .32, ["#ff8ac0", "#ffe94a", "#5ac8ff", "#7ae05a"][q % 4], 1, 5);
            s(S, -26, 0, 0, 3.6, .08, 14, "#ffd8e8");   // あかるい しろい ゆか
            // ---- でぐちの ステーション（x=-52〜-36）：ゴールの あと ジープは ここに ゆっくり とまる ----
            fl(cx - 58, zb, 20, 26, "#ffe27a"); fl(cx - 58, zb, 20, 26, "#f1d27a", .02);
            for(const sz of [-1, 1]){ s(S, -48, 0, sz * 5.2, 25, .5, 5.6, "#6a6a7a"); s(S, -48, .5, sz * 2.5, 25, .05, .25, "#ffd24a"); s(S, -48, 0, sz * 7.9, 25, 1.0, .35, "#c8944a");   // のりおりの だい（レールの りょうわき）
                for(const x of [-37, -45, -53, -59]){ cy(S, x, 0, sz * 8.4, .22, .26, 5.4, "#f6e4b4", 8); sp(GL, x, 5.7, sz * 8.4, .5, "#ffe27a", 1, 6); }
                for(let q = 0; q < 9; q++){ s(S, -38 - q * 2.8, .5, sz * 7.6, .08, 1.1, .08, "#ffd24a"); } s(S, -48, 1.55, sz * 7.6, 25, .08, .12, "#ffd24a"); }   // てすり
            s(S, -48, 5.4, 0, 25, .5, 19, "#5a2a14"); s(S, -48, 5.35, 0, 25.4, .12, 19.4, "#ffd24a"); for(let q = 0; q < 9; q++) s(S, -38 - q * 2.7, 5.0, 0, .14, .4, 18.6, "#ffe9a0");   // やね
            s(S, -61, 0, 0, 1.0, 7.4, 19, "#c8944a"); s(S, -60.5, 3.9, 0, .3, 3.0, 11.4, "#2a7a3a"); s(S, -60.3, 4.0, 0, .1, 2.8, 11.0, "#38a84a");   // でぐちの かべと みどりの サイン
            { const FONT = {E: ["111", "100", "111", "100", "111"], X: ["101", "101", "010", "101", "101"], I: ["111", "010", "010", "010", "111"], T: ["111", "010", "010", "010", "010"]}, cell = .44; let zc = 3.4;
              for(const ch of "EXIT"){ FONT[ch].forEach((row, r) => { for(let c = 0; c < 3; c++) if(row[c] === "1") s(S, -60.1, 4.2 + (4 - r) * cell, zc - c * cell, .08, cell * .9, cell * .9, "#ffffff"); }); zc -= 4 * cell; }
            }   // 「EXIT」のサイン
            sp(GL, -59.9, 5.2, 0, 6.4, "#9affb8", .2, 8);
            for(const sz of [-1, 1]) for(let q = 0; q < 4; q++){ s(S, -40 - q * 4.6, 1.9, sz * 8.3, .5, .5, .5, ["#ff8ac0", "#ffe94a", "#5ac8ff", "#7ae05a"][q]); }   // ちょうちん
            // ---- 左右の かべ と ひかる あしもと ライト（ステーションの なかを あかるく）----
            for(let q = 0; q < 11; q++) for(const sz of [-1, 1]) sp(GL, -37 - q * 2, .62, sz * 2.4, .16, "#fff0b0", 1, 5);
        }
    });
    // === ライドの レール（ふたすじ ＋ まくらぎ）===
    { const step = 2.4, n = Math.floor(P.total / step), cx6 = SCN[6].cx, cx8 = SCN[8].cx, cx10 = SCN[12].cx;
        for(let i = 0; i < n; i++){ const s0 = i * step, A = P.at(s0), B = P.at(s0 + step), yaw = Math.atan2(B[0] - A[0], B[2] - A[2]), c = Math.cos(yaw), sn = Math.sin(yaw), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, mz = (A[2] + B[2]) / 2, Ln = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) + .05, pit = Math.atan2(B[1] - A[1], Math.hypot(B[0] - A[0], B[2] - A[2]));
            { const lx6 = mx - SX - cx6; if(lx6 < 34 && lx6 > -36 && Math.abs(mz - SZ - HALL.zb) < 40) continue; }
            { const l8 = mx - SX - cx8, l10 = mx - SX - cx10; if((l8 < 50 && l8 > -50 || l10 < 50 && l10 > -50) && Math.abs(mz - SZ - HALL.zb) < 40) continue; }   // まわしぐるま（ガラスの とおり）と ふうせんの そら（レールが ない）   // フォンデュの かわの なかは レールが ない（チーズの ながれに のって すべる）
            if(my > 4.5) continue;   // 2026-12-20：そらを とぶ ところ（たかさ 4.5 より うえ）は レールを おかない
            for(const sd of [-1.02, 1.02]) box(S, mx - c * sd, my + .1, mz + sn * sd, .12, .12, Ln, "#c8c8d8", yaw, -pit);
            if(i % 1 === 0) box(S, mx, my + .02, mz, 2.6, .1, .3, "#6a4a2a", yaw); } }
}

// ---- 公園の ならび場（入口）：いせきの ゲート、さく、かんばん、のりば ----
// 絵の ゲートと かんばんの おき場所（img/prop/cheese_gate.webp・cheese_sign.webp）。かんばんの パネルの 中心が (0.5, 地面から 0.633 の たかさ)
export const GATE = {x: -80, z: 57.6, h: 11.5, w: 9.8, yaw: Math.PI / 2};
export const SIGN = {x: -70.2, z: 52.8, h: 5.2, w: 4.05, yaw: 2.56, py: .633 * 5.2};
export function buildPark(K, B){
    const {box, cyl, sph, sol} = K.h, S = K.h.layer("solid").prims, GL = K.h.layer("glow").prims;
    // 2026-12-20：「のる」を おす まえの ならび場（さく・ひと）は なくした。 キューラインは「のる」を おした しゅんかんに はじまる
    // いせきの ゲート（にしがわ）：いしの はしら ＋ チーズの かお
    const gx = -95, gz = 62.8, yaw = Math.PI / 2, gateImg = propReady("prop/cheese_gate"), signImg = propReady("prop/cheese_sign");
    if(!gateImg) for(const sz of [-1, 1]){ box(S, gx, 0, gz + sz * 3.2, 2.4, 8, 2.4, "#a89060"); box(S, gx, 8, gz + sz * 3.2, 3.2, .8, 3.2, "#8a7a50"); sph(GL, gx + 1.3, 9.0, gz + sz * 3.2, .5, "#ffb040", 1, 6); }
    if(!gateImg){ box(S, gx, 8.2, gz, 2.6, 2.6, 9.6, "#8a7a50"); cyl(S, gx + 1.4, 9.8, gz, 2.6, 2.6, 1.6, "#ffd23a", 14); sph(GL, gx + 1.6, 10.4, gz, 1.8, "#ffe27a", .35, 8);
        for(const sz of [-1, 1]){ sph(GL, gx + 1.3, 6.2, gz + sz * 3.2, .35, "#ff5a3a", 1, 5); } }
    for(const [x, z] of [[-94, 56], [-94, 69]]) { cyl(S, x, 0, z, 1.2, 1.6, 5, "#9a8a60", 7); sph(GL, x, 5.4, z, .5, "#ffb040", 1, 6); if(sol) sol(x, z, 1.6); }   // はしらに あたりを つけた（めりこめた）
    // かんばん：のりばの まえ（7セグで「25」）
    if(signImg) return;
    const bx = B.x + 1.8, bz = B.z - 3.2;
    box(S, bx - 1.9, 0, bz, .35, 4.2, .35, "#6a4a2a"); box(S, bx + 1.9, 0, bz, .35, 4.2, .35, "#6a4a2a"); box(S, bx, 2.6, bz, 4.6, 2.6, .3, "#26262e"); box(S, bx, 2.7, bz - .05, 4.2, 2.2, .1, "#14141c");
    box(S, bx, 4.1, bz, 4.6, .4, .4, "#ffd23a"); cyl(S, bx, 4.4, bz, 0, .7, .7, "#ffd23a", 4);
    box(S, bx, .0, bz + 0.1, 5, .2, 1.2, "#8a6a4a");
}

// ---- 「のっている へや」いがいは かくす（となりの へやの みちが、かべの すきまや うえから みえないように）----
//  ぜんぶの かたまりを へや ごとの レイヤーに わけて、まいフレーム いまの へやの ぶんだけ ひょうじする（hall・のりばなど へや いがいは ずっと ひょうじ）
export const ROOM_LAYERS = [];   // {id, rooms:[k,...]}
// ---- きょうの ライドの ならびに あわせて へやを よこに ならべる（2026-12-17）----
//  へやは「ならんだ じゅんばん」の ばしょ（スロット）に おく。 つぎの へやの みちが ふつうに つながって みえて、しゅんかん いどうに ならない
//  ならび（ro）が ない ときは もとの ばしょ（cx0）。 しくみ：へやの ぐらふぃっくは そのまま、レイヤーごと よこに ずらす（ROOM_OFF）／ライドの ざひょう（cx）も おなじだけ ずらす
export let ORDER = null;
export const ROOM_OFF = {};
export function layoutRooms(ro){
    for(const sc of SCN) sc.cx = sc.cx0;
    for(const k of Object.keys(ROOM_OFF)) delete ROOM_OFF[k];
    ORDER = Array.isArray(ro) && ro.length ? ro.slice() : null;
    if(ORDER) ORDER.forEach((k, i) => { SCN[k].cx = -90 - 100 * i; ROOM_OFF[k] = SCN[k].cx - SCN[k].cx0; });
}
export function splitRooms(K){
    const lay = K.h.layer, X = SCN.map((s) => SX + s.cx0), ST = STAGE_LAYERS.cheese || (STAGE_LAYERS.cheese = []);
    ROOM_LAYERS.length = 0;
    for(const id of ["cheese_solid", "cheese_ground", "cheese_glow", "cheese_cloud"]){
        const L = lay(id), rest = [], bucket = {};
        for(const p of L.prims){
            let best = -1, bd = 1e9; if(typeof p.x === "number") for(let k = 0; k < X.length; k++){ const d = Math.abs(p.x - X[k]); if(d <= 50.5 && d < bd){ bd = d; best = k; } }   // さかいめの ものは ちかい ほうの へやに（かさなって 2まい に ならない）
            if(best < 0){ rest.push(p); continue; }
            (bucket[best] || (bucket[best] = [])).push(p);
        }
        L.prims.length = 0; for(const p of rest) L.prims.push(p);
        const o = Object.assign({}, L); delete o.id; delete o.prims; o.hidden = true;
        for(const key of Object.keys(bucket)){ const nid = id + "_r" + key, NL = lay(nid, o); for(const p of bucket[key]) NL.prims.push(p); ST.push(nid); ROOM_LAYERS.push({id: nid, rooms: [+key]}); }
    }
}
// いま のっている へや と、その まえ・うしろの へや（みちが つながって みえる）だけ ひょうじ
export function roomVisibility(B, k){
    let show = null;
    if(k >= 0 && ORDER){ const i = ORDER.indexOf(k); show = new Set([k]); if(i >= 0){ if(i > 0) show.add(ORDER[i - 1]); if(i < ORDER.length - 1) show.add(ORDER[i + 1]); } }
    else if(ORDER) show = new Set([ORDER[0], ORDER[1]]);
    for(const r of ROOM_LAYERS){
        const k0 = r.rooms[0];
        B.setHidden(r.id, show ? !show.has(k0) : !(k < 0 || k === k0));
        if(B.setOffset) B.setOffset(r.id, ROOM_OFF[k0] || 0, 0);
    }
}
