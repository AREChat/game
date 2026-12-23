// ===== ゴースト・ギャラリー つづき「屋根裏の 影絵劇場」の ステージ（2026-12-23 追加）=====
//  屋根裏の 客席で、おばけたちと いっしょに 影絵芝居を 観る。あかるい 紙の 幕に くろい 切り絵が うごく（こわくない・あたたかい）。
//  お話「小さな おばけの 星さがし」：ひとりの 夜 → 山と 海を こえる → 仲間に 出会う → みんなで 重なって 星へ → おうちに 灯り。
//  ぴかっ・暗くなる 場面は つくらない。登場するのは おばけ・ねこ・うさぎ・小鳥 だけ。
import {KG_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
export const KG = {P: null};
const INK = "#1c1228", PAPER = "#f4dca8";

export function buildKagee(K){
    const {mk, h} = K, {model, box, cyl, sph} = h;
    const L = mk("kagee", {tex: "puff", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow;
    const P = trackPath(KG_TR), T = P.total; KG.P = P;
    const O = P.at(0), ox = O[0], oz = O[2], zs = oz + T + 11.5;
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 14, rings: 9}, o || {}));
    // ---- 切り絵（うすい 板の 形。原点＝あしもと・中心）----
    const flat = (id, fn) => { const m = model(id); fn(m.prims); };
    const disc = (Q, x, y, r, c, sy, z) => SPH(Q, x, y, z || 0, r, c || INK, {sz: .06 / r, sy: sy || 1});
    const tri = (Q, x, y, r, hh, c) => cyl(Q, x, y, 0, 0, r, hh, c || INK, 3);
    flat("kgGhost", (Q) => { disc(Q, 0, 1.3, .7); box(Q, 0, .3, 0, 1.4, 1.0, .08, INK); for(const x of [-.47, 0, .47]) disc(Q, x, .32, .25); disc(Q, -.24, 1.42, .12, PAPER, 1.3, -.08); disc(Q, .24, 1.42, .12, PAPER, 1.3, -.08); });
    flat("kgCat", (Q) => { disc(Q, 0, .55, .55); disc(Q, .35, 1.2, .42); tri(Q, .12, 1.45, .2, .45); tri(Q, .58, 1.45, .2, .45); box(Q, -.65, .5, 0, .16, 1.0, .08, INK, 0, 0, .5); disc(Q, .48, 1.25, .08, PAPER, 1, -.08); });
    flat("kgBunny", (Q) => { disc(Q, 0, .55, .52); disc(Q, .15, 1.2, .4); disc(Q, -.02, 1.85, .14, INK, 3); disc(Q, .36, 1.85, .14, INK, 3); disc(Q, -.5, .5, .2); disc(Q, .3, 1.24, .07, PAPER, 1, -.08); });
    flat("kgBird", (Q) => { disc(Q, 0, 0, .34, INK, .75); disc(Q, .3, .18, .22); box(Q, .55, .13, 0, .24, .09, .08, INK); disc(Q, .36, .22, .05, PAPER, 1, -.08); });
    flat("kgWing", (Q) => { box(Q, 0, 0, 0, .28, .7, .09, INK, 0, 0, .7); });
    flat("kgTree", (Q) => { box(Q, 0, 0, 0, .4, 2.0, .08, INK); disc(Q, 0, 2.7, 1.1); disc(Q, -.8, 2.2, .7); disc(Q, .8, 2.3, .75); });
    flat("kgHouse", (Q) => { box(Q, 0, 0, 0, 2.4, 1.7, .08, INK); cyl(Q, 0, 1.7, 0, 0, 1.75, 1.3, INK, 4); box(Q, .75, 2.2, 0, .35, .9, .08, INK); });
    flat("kgWin", (Q) => { box(Q, 0, 0, -.1, .46, .5, .05, "#ffc850"); box(Q, 0, 0, -.14, .07, .5, .02, INK); box(Q, 0, .22, -.14, .46, .07, .02, INK); });
    flat("kgHill", (Q) => { disc(Q, 0, 0, 2.6, INK, .55); });
    flat("kgWave", (Q) => { for(let i = -3; i <= 3; i++) disc(Q, i * .9, 0, .55, INK, .6); box(Q, 0, -.6, 0, 6.4, .6, .08, INK); });
    flat("kgBoat", (Q) => { box(Q, 0, 0, -.12, 2.2, .45, .06, INK); disc(Q, -1.1, .34, .24, INK, 1, -.12); disc(Q, 1.1, .34, .24, INK, 1, -.12); box(Q, 0, .45, -.12, .08, 1.7, .06, INK); tri(Q, .38, .9, .7, 1.2); });
    flat("kgMoon", (Q) => { disc(Q, 0, 0, .8, "#fff4c8"); disc(Q, .34, .2, .66, PAPER, 1, -.07); });
    flat("kgStar", (Q) => { for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; box(Q, 0, 0, 0, .3, .9, .08, "#f08830", 0, 0, a); } disc(Q, 0, 0, .34, "#f08830"); });
    // 客席の おばけ（まるい 頭と すそ。顔は +z がわ）
    flat("kgAud", (Q) => { SPH(Q, 0, .72, 0, .42, "#e8ecff"); cyl(Q, 0, 0, 0, .42, .48, .72, "#e8ecff", 12); for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2; SPH(Q, Math.cos(a) * .36, .04, Math.sin(a) * .36, .14, "#e8ecff", {seg: 8, rings: 6}); }
        for(const x of [-.15, .15]) SPH(Q, x, .8, .38, .07, "#2a2a40", {seg: 8, rings: 6}); SPH(Q, 0, .6, .41, .06, "#2a2a40", {seg: 8, rings: 6}); for(const x of [-.27, .27]) SPH(Q, x, .66, .33, .07, "#ff9ab8", {seg: 8, rings: 6, sy: .6}); });
    // ---- 屋根裏：板の 床・赤い じゅうたん・梁・ランタン ----
    box(S, ox, -.9, oz + T / 2 + 8, 30, .2, T + 40, "#5a3a26");
    for(let x = -13.5; x <= 13.5; x += 1.5) box(S, ox + x, -.69, oz + T / 2 + 8, .08, .02, T + 40, "#3a2418");
    box(S, ox, -.68, oz + T / 2 + 2, 2.8, .04, T + 14, "#8a2838"); for(const sx of [-1, 1]) box(S, ox + sx * 1.55, -.67, oz + T / 2 + 2, .2, .05, T + 14, "#d8a848");
    for(let z = 0; z <= T + 20; z += 8){ for(const sx of [-1, 1]){ box(S, ox + sx * 11.5, -.8, oz + z, .6, 6.4, .6, "#4a2e1c"); box(S, ox + sx * 5.75, 5.4, oz + z, .5, 13.6, .5, "#4a2e1c", 0, 0, sx * 1.09); box(S, ox + sx * 14.8, -.8, oz + z + 4, .3, 9, 8, "#2e1c22"); }
        for(const sx of [-1, 1]){ cyl(S, ox + sx * 8.6, 4.2, oz + z + 4, .03, .03, 2.6, "#201410", 5); SPH(S, ox + sx * 8.6, 4.0, oz + z + 4, .34, "#ffcc70"); SPH(GL, ox + sx * 8.6, 4.0, oz + z + 4, .7, "#3a2408"); } }
    // たからばこ・古い 本・帽子箱（客席の うしろ）
    for(let i = 0; i < 14; i++){ const sx = i % 2 ? 1 : -1, z = oz + 3 + i * 5.2, x = ox + sx * (9.6 + (i % 3) * .4); if(i % 3 === 0){ box(S, x, -.8, z, 1.6, .9, 1.1, "#6a3820"); box(S, x, .1, z, 1.7, .2, 1.2, "#d8a848"); } else if(i % 3 === 1) for(let j = 0; j < 4; j++) box(S, x, -.8 + j * .26, z, 1.0 - j * .08, .24, .8, ["#883040", "#305878", "#407048", "#886030"][j], j * .3); else { cyl(S, x, -.8, z, .7, .7, .8, "#6a4878", 16); cyl(S, x, 0, z, .76, .76, .18, "#d8a848", 16); } }
    // 長いす（通路の 両側）
    for(let i = 0; i < 5; i++) for(const sx of [-1, 1]){ const z = oz + T - 12 + i * 4.4; box(S, ox + sx * 4.4, -.3, z, 4.2, .16, .7, "#7a3040"); box(S, ox + sx * 4.4, .0, z - .38, 4.2, .5, .12, "#5a2030"); for(const q of [-1.9, 1.9]) box(S, ox + sx * 4.4 + q, -.8, z, .16, .5, .6, "#3a2418"); }
    // ---- 舞台：紙の 幕・木の わく・赤い どんちょう ----
    box(S, ox, -.8, zs - .5, 17, 1.0, 3, "#6a4026"); box(S, ox, .15, zs - 2.05, 17, .14, .12, "#d8a848");
    box(S, ox, .2, zs + .45, 14.4, 7.4, .2, PAPER);
    for(const sx of [-1, 1]){ box(S, ox + sx * 7.5, .2, zs, .7, 7.8, .9, "#4a2416"); for(let j = 0; j < 4; j++) cyl(S, ox + sx * (8.3 + j * .72), .2, zs - .2 + (j % 2) * .3, .42, .48, 7.9, j % 2 ? "#8a1c34" : "#a82840", 10); SPH(S, ox + sx * 7.5, 8.4, zs - .1, .45, "#e8c060"); }
    box(S, ox, 7.6, zs, 15.7, .7, 1.0, "#4a2416"); for(let i = -9; i <= 9; i++) SPH(S, ox + i * .82, 7.55, zs - .5, .5, i % 2 ? "#a82840" : "#8a1c34", {sy: 1.3, sz: .4}); box(S, ox, 8.3, zs, 19, 1.4, .6, "#8a1c34");
    for(let i = -6; i <= 6; i++){ SPH(S, ox + i * 1.15, .42, zs - 2.1, .17, "#ffe0a0", {seg: 8, rings: 6}); SPH(GL, ox + i * 1.15, .42, zs - 2.1, .34, "#2c1c08", {seg: 8, rings: 6}); }
    void sph;
}

export function dynKagee(g, D, R, T){
    const cam = R.camOut; if(!cam || !KG.P) return; const O = KG.P.at(0), ox = O[0], oz = O[2], total = KG.P.total, zs = oz + total + 11.5;
    const st0 = R.D && R.D.tb.marks.stop, t = st0 === undefined ? -1 : R.ct - st0;   // 停車してからの 秒＝お話の 時間（せりふと おなじ 時計）
    const tall = typeof window !== "undefined" && window.innerHeight > window.innerWidth, px = tall ? .5 : 1, ps = tall ? .68 : 1;   // たて画面：左右が きれないよう 幕の まんなかに よせて 小さく
    const put = (m, x, y, o) => { const q = Object.assign({m, x: ox - x * px, y: .5 + (y - .5) * ps + (tall ? .5 : 0), z: zs + .2, sx: 1, sy: 1, sz: 1}, o || {}); q.sx *= ps; q.sy *= ps; D.push(q); };   // x は「画面の 右が ＋」
    const in_ = (a, b) => sst((t - a) / 2.5) * (1 - sst((t - b + 2.5) / 2.5));   // 切り絵は 下から せりあがって 出入りする（きゅうに 出ない）
    const S3 = (k) => ({sx: k, sy: k, sz: 1});
    const bob = (i) => Math.sin(T * 1.8 + i) * .12;
    // 客席の おばけたち（おしまいに こちらを 向いて 拍手）
    const clap = sst((t - 122) / 4);
    for(let i = 0; i < 5; i++) for(const sx of [-1, 1]) for(const q of [0, 1]){ const n = i * 4 + (sx > 0 ? 2 : 0) + q; if((n * 7) % 5 === 0) continue; const x = ox + sx * (3.2 + q * 2.2), z = oz + total - 12 + i * 4.4; if(Math.abs(z - cam.eye[2]) < 1.6) continue;
        D.push({m: "kgAud", x, y: -.35 + Math.sin(T * 1.3 + n) * .04 + clap * Math.abs(Math.sin(T * 7 + n)) * .16, z, yaw: clap * Math.atan2(cam.eye[0] - x, cam.eye[2] - z), sx: .9, sy: .9, sz: .9}); }
    if(t < 0){ put("kgMoon", 4.2, 5.2); put("kgTree", -4.4, .5); put("kgGhost", 0, .5 + bob(0) * .3, S3(.9)); return; }   // 開演まえ
    // ① ひとりの 夜
    { const k = in_(-3, 30); if(k > .01){ put("kgMoon", 4.2, 5.2 * k); put("kgTree", -4.4, .5 - (1 - k) * 4); put("kgGhost", lerp(0, 2.2, sst((t - 14) / 12)), .5 - (1 - k) * 3 + bob(0) + 1.6 * sst((t - 20) / 8), S3(.9));
        const s = sst((t - 8) / 6) * k; if(s > .01) put("kgStar", lerp(-6, 4.5, clamp((t - 8) / 18, 0, 1)), 6.0 - clamp((t - 8) / 18, 0, 1) * 1.2, {sx: .7 * s, sy: .7 * s, rz: T}); } }
    // ② 山と 海を こえる（景色が ながれる）
    { const k = in_(29, 60); if(k > .01){ const u = t - 29, sea = sst((u - 14) / 4);
        for(let i = 0; i < 4; i++){ const x = ((i * 4.1 - u * .9) % 14 + 21) % 14 - 7; if(Math.abs(x) < 5.6) put("kgHill", x, .5 - (1 - k) * 3 - sea * 3.2, {sy: k * (1 + (i % 2) * .5)}); }
        if(sea > .01) for(let j = 0; j < 3; j++) put("kgWave", (j - 1) * 4.4 + Math.sin(T * .9 + j) * .5, -.6 + sea * 1.6 + Math.sin(T * 1.6 + j * 2) * .15 - (1 - k) * 3, {sx: .68});
        if(sea > .01) put("kgBoat", -3.6 + Math.sin(T * .4), 1.3 * sea + Math.sin(T * 1.6) * .12, S3(.8 * sea * k));
        put("kgGhost", lerp(-4.5, 2.5, clamp(u / 26, 0, 1)), 2.6 + Math.sin(T * 2) * .35, S3(.8 * k)); put("kgStar", 4.8, 5.4 + bob(2), {sx: .55 * k, sy: .55 * k, rz: T * .7}); } }
    // ③ 仲間に 出会う
    { const k = in_(59, 90); if(k > .01){ const u = t - 59, come = (a) => sst((u - a) / 5);
        put("kgGhost", 0, .5 + Math.abs(Math.sin(T * 3)) * .25 * sst((u - 20) / 3) - (1 - k) * 3, S3(.9));
        put("kgCat", lerp(-8, -2.6, come(3)), .5 + Math.abs(Math.sin(T * 5)) * .3 * (1 - come(3)) - (1 - k) * 3, {sx: come(3) * k});
        put("kgBunny", lerp(8, 2.6, come(10)), .5 + Math.abs(Math.sin(T * 6)) * .6 * (come(10) > .02 && come(10) < .98 ? 1 : .2) - (1 - k) * 3, {sx: -come(10) * k});
        const b = come(17); if(b > .01){ const x = lerp(6, 1.1, b), y = lerp(6.5, 3.2, b) + bob(3) - (1 - k) * 4; put("kgBird", x, y, {sx: -1}); put("kgWing", x + .1, y + .1, {sy: Math.sin(T * 8)}); }
        put("kgTree", 5.0, .5 - (1 - k) * 4, S3(.8)); put("kgStar", -4.6, 5.6 + bob(2), {sx: .55 * k, sy: .55 * k, rz: T * .7}); } }
    // ④ みんなで 重なって 星へ
    { const k = in_(89, 118); if(k > .01){ const u = t - 89, st = (a) => sst((u - a) / 4), down = sst((u - 19) / 6), y0 = .5 - (1 - k) * 4;
        put("kgCat", lerp(-3, 0, st(1)), y0, {sx: 1});
        put("kgBunny", lerp(3, 0, st(5)), y0 + 1.5 * st(5), S3(.85));
        put("kgGhost", lerp(-3, 0, st(9)), y0 + 2.75 * st(9) + bob(1) * .3, S3(.7));
        put("kgBird", lerp(3, .1, st(13)), y0 + 4.4 * st(13) + bob(3) * .3); put("kgWing", lerp(3, .2, st(13)), y0 + 4.5 * st(13) + bob(3) * .3, {sy: Math.sin(T * 8)});
        const sy = lerp(6.4, 5.3, down); put("kgStar", 0, sy, {sx: (.6 + .25 * down) * k, sy: (.6 + .25 * down) * k, rz: T * .5});
        if(down > .5) for(let i = 0; i < 6; i++){ const a = i + T * .8; D.push({s: "star", x: ox + Math.cos(a) * 1.6 * ps, y: (tall ? 1 : 0) + .5 + (sy - .5) * ps + Math.sin(a) * 1.1, z: zs - .2, w: .8, h: .8, c: [1, .6, .2], a: .9 * k}); } } }
    // ⑤ おうちに 灯り
    { const k = sst((t - 117) / 3); if(k > .01){ const u = t - 117, y0 = .5 - (1 - k) * 4;
        put("kgHouse", -1.6, y0, S3(1.1)); if(u > 5) put("kgWin", -2.3, y0 + .6, S3(sst((u - 5) / 2))); if(u > 7) put("kgWin", -1.0, y0 + .6, S3(sst((u - 7) / 2)));
        put("kgGhost", lerp(6, 1.4, sst(u / 6)), y0 + bob(0), S3(.75)); put("kgStar", lerp(6, 1.4, sst(u / 6)), y0 + 2.1 + bob(0), {sx: .42, sy: .42, rz: T * .5});
        put("kgCat", 3.6, y0, S3(.8)); put("kgBunny", 5.0, y0 + Math.abs(Math.sin(T * 4 + 1)) * .2, {sx: -.8, sy: .8}); put("kgMoon", 4.2, 5.2 * k); } }
}
