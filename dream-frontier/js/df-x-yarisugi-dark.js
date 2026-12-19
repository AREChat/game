// ===== やりすぎアドベンチャー：「くらい おしろの ダーク・ライド」の つくり（2026-12-19）=====
//  ユーザーの さんこう どうが（ダーク・ライドの のっている ところ）の 「こうぞう」だけを まねた：
//   のりば（れんがの ゆか・きいろい てんせん・みどりの ランプ）→ みどりの きり → いしの ろうか（アーチの まど・ランプ）→ おおきな まるい スクリーンの へや →
//   ひの どうくつ → こおりの どうくつ → わっかの きょうぎじょう → ランタンの ホール → おおきな スクリーンの おしろ → また のりばへ。
//  なまえ・せりふ・ばしょ・かたち は ぜんぶ この ゲームの オリジナル（有名な ライドや 作品の ものは つかわない）。むし・とり・さかな・うさぎは ひとつも でない。
import {TAU, rng} from "./df-xlib.js";

const hx = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const h2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
// c1 を c2 の ほうへ k だけ ちかづける
export function mixc(c1, c2, k){ const a = hx(c1), b = hx(c2); return "#" + [0, 1, 2].map((i) => h2(a[i] + (b[i] - a[i]) * k)).join(""); }
export const STONE = "#5a524a", STONE_D = "#2c2622", FLOOR_D = "#3a3632";

// ctx = {W(s, lat), Z, P, pick, R_}
// ---- もよう（3つ）：のるたびに ランダムで かわる。かべの かたち・かず・いろ・ひかりの いろが ちがう ----
export const PAL = [
    {name: "ふかい よるの おしろ", win: "#3a64d8", win2: "#4a8ae8", lamp: "#ffb25a", mist: "#36ff9a", mist2: "#1fcf6a", lava: ["#ff5a1a", "#ff8a2a", "#ff7a2a", "#ffd84a"], rock: ["#5a2418", "#2a1010"],
        ice: ["#5ab4ff", "#8ad0ff", "#6a8aff", "#a8e4ff"], iceWall: ["#1a2e5a", "#0a1230"], iceFloor: "#22407a", iceMid: "#2a4a8a", sky: ["#0e2018", "#1e3a2a", "#6a8aa8", "#34405c", "#1a2036"],
        ring: ["#ffd24a", "#ff6aa8"], lan: ["#ffb25a", "#ffd08a", "#ff9a4a"], cas: ["#ffb868", "#ff8aa8", "#2a2050", "#3a1c46"], gapAdd: 0, dens: 1},
    {name: "ゆうやけの おしろ", win: "#ff9a3a", win2: "#ffc060", lamp: "#ffd08a", mist: "#ffb040", mist2: "#e08a20", lava: ["#ffb02a", "#ff7a1a", "#ffd24a", "#fff0a0"], rock: ["#5a3a18", "#2a1a08"],
        ice: ["#ff9ac8", "#ffc0e0", "#e08aff", "#ffd0f0"], iceWall: ["#4a1a4a", "#200a2a"], iceFloor: "#6a2a6a", iceMid: "#8a3a8a", sky: ["#2a1408", "#5a3a1a", "#e0904a", "#8a3a4a", "#2a1020"],
        ring: ["#ff7a3a", "#ffe27a"], lan: ["#ff8a3a", "#ffd24a", "#ff6a4a"], cas: ["#ffd070", "#ff7a5a", "#40204a", "#6a2a3a"], gapAdd: 3, dens: .8},
    {name: "ふしぎの もりの おしろ", win: "#4aff9a", win2: "#8affc8", lamp: "#c8a0ff", mist: "#a070ff", mist2: "#7a4ae0", lava: ["#a040ff", "#ff4adf", "#6a5aff", "#ffa0ff"], rock: ["#3a1858", "#180a2a"],
        ice: ["#4affc8", "#8affe0", "#5ad0ff", "#c0fff0"], iceWall: ["#0a3a3a", "#041a22"], iceFloor: "#1a6a6a", iceMid: "#2a8a8a", sky: ["#0a1a18", "#1a4a3a", "#5ac8a8", "#2a4060", "#10182a"],
        ring: ["#4aff9a", "#c8a0ff"], lan: ["#c8a0ff", "#8affc8", "#ff9adf"], cas: ["#7affc0", "#c88aff", "#1a2a50", "#2a4a60"], gapAdd: -2, dens: 1.25}
];

export function makeDark(K, L, ctx, pal, seed){
    const {box, cyl, sph, pln} = K.h, S = L.solid, G = L.ground, GL = L.glow, CL = L.cloud;
    const {W, Z, P} = ctx, rnd = rng(seed || 24680), R_ = (a, b) => a + rnd() * (b - a);
    const bx = (Q, s, lat, y, w, h, d, c, ry, rx, rz) => { const p = W(s, lat); box(Q, p.x, y, p.z, w, h, d, c, ry === undefined ? p.yaw : ry, rx || 0, rz || 0); };
    const cy_ = (Q, s, lat, y, rt, rb, h, c, sg) => { const p = W(s, lat); cyl(Q, p.x, y, p.z, rt, rb, h, c, sg || 8); };
    const sp_ = (Q, s, lat, y, r, c, sy, sg) => { const p = W(s, lat); sph(Q, p.x, y, p.z, r, c, sy || 1, sg || 7); };
    const base = (s) => P.at(s)[1];
    const ring = (s, lat, y, r, c, n, rad) => { const p = W(s, lat), cs = Math.cos(p.yaw), sn = Math.sin(p.yaw); for(let i = 0; i < n; i++){ const a = i / n * TAU, lx = Math.cos(a) * r; sph(GL, p.x + cs * lx, y + Math.sin(a) * r, p.z - sn * lx, rad || .26, c, 1, 5); } };

    // ---------- いしの かべの かざり：アーチの まど・ランプ・てんじょうの はり ----------
    //   w＝かべの よこの いち、h＝かべの たかさ、o.win＝まどの いろ、o.gap＝まどの かんかく、o.ribs＝はり（てんじょう）
    const stoneDecor = (zid, w, h, o) => { o = o || {}; const z = Z[zid], gap = Math.max(5, (o.gap || 9) + pal.gapAdd), wc = pal[o.win || "win"];
        for(let s = z.s0 + 4; s < z.s1 - 3; s += gap){ const y0 = base(s), k = ((s - z.s0) / gap) | 0;
            for(const sd of [-1, 1]){ const lat = sd * (w - .4);
                bx(GL, s, lat, y0 + 1.2, .16, 3.4, 1.8, wc); bx(GL, s, lat, y0 + 4.6, .16, .6, 1.3, wc); bx(GL, s, lat, y0 + 5.2, .16, .4, .7, wc);   // アーチの まど
                bx(S, s, lat + sd * -.02, y0 + 1.2, .2, 4.4, .16, "#1a1410"); bx(S, s, lat, y0 + 1.0, .3, .2, 2.2, "#2a2420"); }
            if(k % 2 === 0) for(const sd of [-1, 1]){ const lat = sd * (w - .5); bx(S, s + gap / 2, lat, y0 + 2.7, .18, .1, .5, "#1a1410"); sp_(GL, s + gap / 2, lat - sd * .1, y0 + 3.0, .26, pal.lamp, 1.2, 6); } }
        if(o.ribs !== false) for(let s = z.s0 + 2; s < z.s1; s += 8){ const y0 = base(s); bx(S, s, 0, y0 + h - .75, w * 2, .5, .7, "#2a1c12"); for(const sd of [-1, 1]) bx(S, s, sd * (w - .6), y0 + h - 2.6, .7, 2.0, .8, "#2a1c12"); } };

    // ---------- のりば：れんがの ゆか・きいろい てんせん・かべの くろい ドア・みどりの ランプ・しろい わくの のりば ----------
    const station = (zid, o) => { o = o || {}; const z = Z[zid], w = 8, h = 7.5;
        for(let s = z.s0 - 3; s < z.s1 + 3; s += 6){ const y0 = base(s);
            for(const sd of [-1, 1]) bx(S, s, sd * w, 0, .6, y0 + h, 7, "#5e564e");
            bx(S, s, 0, y0 + h, w * 2 + 1, .5, 7, "#1c1815");
            bx(S, s, 0, .01, w * 2, .12, 7, FLOOR_D); }
        for(let s = z.s0 - 2; s < z.s1 + 2; s += 3){ for(const sd of [-1, 1]) for(let q = 0; q < 4; q++) bx(S, s + q * .75, sd * (w - .35), 1.4 + (q % 2) * 1.1, .12, .7, .7, "#6a6258"); }   // かべの れんが もよう
        // きいろい てんせん（ふたすじ）
        for(let s = z.s0; s < z.s1; s += 1.8) for(const lat of [-3.3, -2.8, 2.8, 3.3]) bx(S, s, lat, .14, .22, .03, 1.1, "#e0b020");
        // くろい ドアと みどりの ランプ
        for(let s = z.s0 + 8; s < z.s1 - 4; s += 18){ bx(S, s, -(w - .3), 0, .3, 3.6, 2.0, "#0c0a08"); bx(S, s, -(w - .4), 3.7, .3, .3, 2.4, "#3a322a"); sp_(GL, s + 6, -(w - .7), 3.4, .5, pal.mist, .8, 7); bx(GL, s + 6, -(w - .75), 3.2, .14, .6, .6, pal.mist2); }
        for(let s = z.s0 + 14; s < z.s1 - 4; s += 18){ bx(S, s, w - .3, 0, .3, 3.6, 2.0, "#0c0a08"); sp_(GL, s + 6, w - .7, 3.4, .5, pal.mist, .8, 7); }
        for(let s = z.s0 + 4; s < z.s1 - 2; s += 9) for(const sd of [-1, 1]) sp_(GL, s, sd * (w - .6), 5.6, .3, pal.lamp, 1.2, 6);
        // のりば（しろい わく）
        { const s0 = z.s0 + (o.padOff === undefined ? 0 : o.padOff); for(const sd of [-1, 1]) bx(S, s0 + 4, sd * 3.6, .15, .18, .03, 11, "#f4f4f4"); bx(S, s0 - 1.5, 0, .15, 7.4, .03, .18, "#f4f4f4"); bx(S, s0 + 9.5, 0, .15, 7.4, .03, .18, "#f4f4f4"); }
        for(let s = z.s0 + 2; s < z.s1; s += 8) bx(S, s, 0, y0Safe(s) + h - .75, w * 2, .5, .7, "#2a1c12"); };
    const y0Safe = (s) => base(s);

    // ---------- みどりの きり ----------
    const greenMist = (s0, s1) => { for(let s = s0 + 6; s < s1; s += 9) for(const sd of [-1, 1]){ sp_(GL, s, sd * 5.8, 2.2, .22, pal.mist, 1.6, 6); bx(GL, s, 0, .16, 10, .03, 3, pal.mist2); } };

    // ---------- いしの もん（くらい あいだの しきり）----------
    const portal = (s, w, hh) => { w = w || 4.6; hh = hh || 7.4; const y0 = base(s), t = hh - 7.4;
        for(const sd of [-1, 1]){ bx(S, s, sd * w, 0, 1.5, y0 + hh, 1.5, STONE); bx(S, s, sd * w, y0 + hh, 2.0, .5, 2.0, STONE_D); sp_(GL, s + 1.2, sd * (w - .9), y0 + 3.2, .3, pal.lamp, 1.2, 6); }
        bx(S, s, 0, y0 + hh, w * 2 + 1.5, 1.2, 1.5, STONE); bx(S, s, 0, y0 + hh + 1.2, w * 2 + 2.4, .5, 2.0, STONE_D);
        bx(S, s, 0, y0 + hh - .5, w * 2 - 1.4, .5, 1.3, STONE_D);   // もんの かざり
        sp_(GL, s - .3, 0, y0 + hh - .8, .32, pal.lamp, 1.2, 6); };

    // ---------- ひの どうくつ（ぼくの へや：あさ 40ど）----------
    const fireCave = (zid) => { const z = Z[zid];
        for(let s = z.s0 - 3; s < z.s1 + 3; s += 5){ const y0 = base(s);
            for(const sd of [-1, 1]){ bx(S, s, sd * (9 + R_(0, 1.6)), 0, 2.4 + R_(0, 1.6), y0 + R_(6, 11), 5.6, mixc(pal.rock[0], pal.rock[1], R_(0, .6)), W(s, 0).yaw + R_(-.3, .3));
                bx(GL, s, sd * 7.7, .2, .2, .35, 4.8, pal.lava[0]); bx(GL, s, sd * 7.7, 1.4 + R_(0, 2), .15, .18, R_(1.5, 3.4), pal.lava[1]); }
            bx(S, s, 0, y0 + 10.5, 24, 1.6, 6, pal.rock[1]);
            bx(S, s, 0, .01, 17, .12, 6, "#2a1612"); }
        for(let s = z.s0 + 6; s < z.s1; s += 8){ for(const sd of [-1, 1]){ const h = R_(3, 5.5); cy_(GL, s, sd * 6.6, 0, 0, .9, h, pal.lava[2], 7); cy_(GL, s, sd * 6.6, 0, 0, .5, h * 1.25, pal.lava[3], 6); } }
        for(let s = z.s0 + 3; s < z.s1; s += 6) for(const sd of [-1, 1]){ const h = R_(1.6, 3.2); cy_(S, s, sd * R_(4, 7), base(s) + 10.4 - h, R_(.5, .9), 0, h, pal.rock[1], 6); } };

    // ---------- こおりの どうくつ（ふゆの かみなり）----------
    const iceCave = (zid) => { const z = Z[zid];
        for(let s = z.s0 - 2; s < z.s1 + 2; s += 6){ for(const sd of [-1, 1]) bx(S, s, sd * 13, 0, 3 + R_(0, 2), 12 + R_(0, 5), 6.4, mixc(pal.iceWall[0], pal.iceWall[1], R_(0, .6)), W(s, 0).yaw + R_(-.2, .2));
            bx(S, s, 0, .01, 24, .12, 6.4, pal.iceFloor); }   // てんじょうは ない（よぞらが みえる）：ねつおにが かべに かくれない
        for(let s = z.s0 + 2; s < z.s1 - 2; s += 3.4){ for(const sd of [-1, 1]){ const lat = sd * R_(4.2, 12), hh = R_(1.8, 7), rr = R_(.5, 1.3), c = pal.ice[(rnd() * 4) | 0];
            cy_(GL, s + R_(-1, 1), lat, 0, 0, rr, hh, c, 6); cy_(S, s + R_(-1, 1), lat + sd * .4, 0, 0, rr * 1.3, hh * .7, pal.iceMid, 6); } }
        };

    // ---------- おおきな まるい スクリーン（そらと おかと おしろ）----------
    //   z の ゾーンの ながさ いっぱいに、りょうがわへ たかい かべ。したから：くらい おか → みどりの おか → あかるい そら → くもの たな。
    const sky = (zid, rad, o) => { o = o || {}; const z = Z[zid], tone = o.tone || pal.sky;
        for(let s = z.s0 - 3; s < z.s1 + 3; s += 5){ const y0 = base(s);
            for(const sd of [-1, 1]){ const yaw = W(s, 0).yaw;
                bx(S, s, sd * rad, 0, .6, 3.2, 5.4, tone[0], yaw); bx(GL, s, sd * (rad - .3), 3.2, .3, 3.4, 5.4, tone[1], yaw);
                bx(GL, s, sd * (rad - .3), 6.6, .3, 5.4, 5.4, tone[2], yaw); bx(GL, s, sd * (rad - .3), 12.0, .3, 4.0, 5.4, tone[3], yaw); bx(S, s, sd * rad, 16.0, .6, 4.0, 5.4, tone[4], yaw); } }
        // おかの かげ・おしろの シルエット
        for(let k = 0; k < (o.castles || 3); k++){ const s = z.s0 + 16 + k * ((z.s1 - z.s0 - 30) / Math.max(1, (o.castles || 3) - 1)), sd = k % 2 ? 1 : -1, lat = sd * (rad - .9), yaw = W(s, 0).yaw;
            bx(S, s, lat, 0, .5, 9.5, 9, "#10141e", yaw); for(const d of [-3.4, 3.4]) bx(S, s + d, lat, 0, .5, 13 + (d > 0 ? 3 : 0), 1.8, "#10141e", yaw); bx(S, s, lat, 9.5, .5, 2.4, 3.2, "#10141e", yaw);
            for(const q of [-1.6, 0, 1.6]) bx(GL, s + q, lat + sd * .35, 5.2, .1, .9, .5, pal.lamp, yaw); } };

    // ---------- わっかの きょうぎじょう（トイレへ ダッシュ！）----------
    const hoops = (zid) => { const z = Z[zid];
        for(let s = z.s0 + 8; s < z.s1 - 10; s += 13){ const k = ((s - z.s0) / 13) | 0, c = pal.ring[k % 2];
            ring(s, 0, 3.6, 3.1, c, 20, .3);
            for(const sd of [-1, 1]) for(let q = 0; q < 7; q++) cy_(S, s, sd * 3.4, q * 1.0, .17, .17, 1.0, q % 2 ? "#1c1814" : "#e0b020", 6); }
        for(let s = z.s0 + 5; s < z.s1 - 6; s += 13) for(const sd of [-1, 1]) sp_(GL, s + 6.5, sd * 5.2, 4.8, .36, pal.ring[0], 1.2, 6); };

    // ---------- ランタンの ホール（なぞなぞ 10もん）----------
    const lanterns = (zid) => { const z = Z[zid];
        for(let s = z.s0 + 1; s < z.s1; s += 2.6 / pal.dens){ const y0 = base(s); for(let q = 0; q < 3; q++){ const lat = R_(-7, 7), hh = y0 + R_(3.4, 7.4); const c = pal.lan[(rnd() * 3) | 0]; sp_(GL, s + R_(-1, 1), lat, hh, R_(.24, .4), c, 1.3, 6); if(q === 0) cy_(S, s, lat, hh + .3, .02, .02, 8 - hh + y0, "#2a1c12", 3); } } };

    // ---------- おしろの スクリーン（フィナーレ：たんじょうびの おしろ）----------
    const finaleCastle = (zid) => { const z = Z[zid], sc = z.s0 + 46, lat0 = -13.1, yaw = W(sc, 0).yaw, y0 = base(sc);
        const q = (ds, lat, y, w, h, d, c, L_) => bx(L_ || S, sc + ds, lat, y, w, h, d, c, yaw);
        q(0, lat0, 0, .8, 4, 44, "#241810"); q(0, lat0 + .4, 4, .4, 8, 44, pal.cas[0], GL); q(0, lat0 + .4, 12, .4, 8, 44, pal.cas[1], GL); q(0, lat0, 20, .8, 8, 44, pal.cas[2]);
        for(const [ds, h, w] of [[-16, 9, 4], [-8, 14, 3], [0, 18, 5], [8, 14, 3], [16, 9, 4]]){ q(ds, lat0 + .8, 4, 1.4, h, w, "#20182a"); cy_(S, sc + ds, lat0 + 1.5, 4 + h, 0, w * .7, 4, pal.cas[3], 6); for(const o of [-.5, .5]) q(ds + o, lat0 + 1.6, 4 + h * .6, .1, 1.0, .3, pal.lamp, GL); sp_(GL, sc + ds, lat0 + 1.5, 4 + h + 4.4, .45, "#ffe27a", 1.4, 6); }   // ろうそくの とうの おしろ
        for(let k = 0; k < 14; k++) sp_(GL, sc + R_(-20, 20), lat0 + 2.5, R_(8, 24), R_(.15, .3), "#fff4c0", 1, 4); };

    return {stoneDecor, station, greenMist, portal, fireCave, iceCave, sky, hoops, lanterns, finaleCastle, ring};
}
