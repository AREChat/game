// ===== オーロラ・スカイウィング 第2幕「オーロラの 谷」の ステージ（2026-12-23 追加）=====
//  ① 水晶の 渓谷（谷の そこへ ダイブ。水晶が 一本ずつ ちがう 色に 光る）→ ② 光の 橋（目の前で 光の 板が 組み上がっていく）
//  → ③ 流れ星の 夜空（星が すっと ながれる・水晶の 浮島）→ ④ 巨大な オーロラの カーテンの そば → ⑤ 光の 港（星の 帆船・灯台・まちの あかり。そっと 着く）
//  第1幕（ランタンの 海・氷の 城・森・空とぶ 船・ロール）と かぶらない「ひかりの 建築と ふかい 夜空」。虫は 出さない。ぴかっ と 光る 場面は つくらない（ゆっくり ふくらむ・うすれる だけ）。
import {AU2_TR} from "./df-data.js";
import {bankAt, bankFrame} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mulc = (h, f) => "#" + hex2(h).map((v) => clamp(Math.round(v * f), 0, 255).toString(16).padStart(2, "0")).join("");
export const AU2 = {P: null, done: false, curtains: [], lamp: null};

export function buildAurora2(K){
    const {mk, near, h, buildRails, station} = K, {model, box, cyl, sph, pln} = h;
    let sd = 990211; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };   // この ステージ せんようの 乱数（ほかの 景色を かえない）
    const L = mk("aurora2", {tex: "water", cloudA: .5, glowTint: [1, 1, 1, 1], groundOpt: {tex: "water", blend: true, tint: [1, 1, 1, .94], scroll: [.006, .012]}}), S = L.solid, G = L.ground, GL = L.glow, tr = AU2_TR, M = tr.marks;
    const P = buildRails(L, tr, {rail: "#bfe8ff", spine: "#46548a", pole: "#8a96c0", gateEvery: 1e9, gateCols: ["#8ad8ff"]});
    AU2.P = P; AU2.curtains = []; AU2.lamp = null;
    const T = P.total, frameP = (s) => frameAt(P, clamp(s, 0, T - 3)), clearTrack = (x, z, r) => near(tr, x, z) > r;
    let cx = 0, cz = 0, n = 0; for(let s = 0; s < T; s += 25){ const a = P.at(s); cx += a[0]; cz += a[2]; n++; } cx /= n; cz /= n;
    pln(G, cx, 0, cz, 3600, 5600, "#102a66", 300, 460);
    const TINT = ["#2f8fa8", "#5a4ac8", "#b060b8", "#3a70d8", "#2fa880", "#7a5ad0"], GLOW = ["#3affd0", "#9a8aff", "#ff8ad8", "#6ad8ff", "#7aff9a", "#b89aff"], TIP = ["#8affea", "#c8baff", "#ffc0f0", "#a8ecff", "#b8ffc8", "#dccaff"];
    // ---- ひかりの おび（レールの うえに のる ひかる すじ）----
    { const cols = ["#4affd8", "#6ad8ff", "#9a8aff", "#ff8ad8"];
      for(let s = 0; s < T - 2; s += 2.4){ const a = P.at(s), b = P.at(s + 2.4), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), pit = Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2])), Ln = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) + .06, col = cols[Math.floor(s / 90) % 4];
        const rho = tr.banked ? bankAt(P, tr, s + 1.2) : 0, BF = bankFrame(yaw, pit, rho), rb = BF.rb, ub = BF.ub, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mz = (a[2] + b[2]) / 2;
        for(const k of [-.9, .9]) GL.push({t: "b", x: mx + rb[0] * k - ub[0] * .5, y: my + rb[1] * k - ub[1] * .5, z: mz + rb[2] * k - ub[2] * .5, w: .26, h: .14, d: Ln, c: col, ry: yaw, rx: -pit, rz: rho || undefined}); } }
    // ---- ① 水晶の 渓谷：かべの 水晶（六かくの 柱）。一本ずつ 色が ちがう。ひとつずつ ほんのり 光る ----
    const crystal = (x, z, r, hh, ci, shell) => {
        cyl(S, x, 0, z, r * .55, r, hh, TINT[ci], 6); S[S.length - 1].ry = rnd() * 3;
        cyl(S, x, hh, z, 0, r * .55, r * 1.5, TIP[ci], 6); S[S.length - 1].ry = S[S.length - 2].ry;
        cyl(GL, x, hh - 1, z, 0, r * .6, 9 + rnd() * 10, mulc(GLOW[ci], .75), 6);
        if(shell){ cyl(GL, x, 0, z, r * .58, r * 1.04, hh, mulc(GLOW[ci], .12), 6); if(rnd() < .5) cyl(GL, x, .06, z, r * 2.3, r * 2.3, .04, mulc(GLOW[ci], .3), 14); }
    };
    for(let q = 0; q < 250; q++){   // 手前の かべ（谷の ふち）
        const s = lerp(M.dive - 20, M.bridge + 80, rnd()), f = frameP(s), side = rnd() < .5 ? -1 : 1, k = side * (18 + rnd() * 32), x = f.x + f.c * k, z = f.z - f.n * k, r = 3.5 + rnd() * 6.5, hh = 40 + rnd() * 90;
        if(!clearTrack(x, z, r + 13)) continue; crystal(x, z, r, hh, (rnd() * 6) | 0, r > 5.5); }
    for(let q = 0; q < 110; q++){   // おくの 山（大きな 水晶の けしき）
        const s = lerp(M.dive, M.bridge + 100, rnd()), f = frameP(s), side = rnd() < .5 ? -1 : 1, k = side * (52 + rnd() * 80), x = f.x + f.c * k, z = f.z - f.n * k, r = 8 + rnd() * 11, hh = 100 + rnd() * 130;
        if(!clearTrack(x, z, r + 20)) continue; crystal(x, z, r, hh, (rnd() * 6) | 0, true); }
    for(let q = 0; q < 150; q++){   // 線路ぎわの 小さな 水晶（はやさが わかる）
        const s = lerp(M.dive + 5, M.bridge + 20, rnd()), f = frameP(s), side = rnd() < .5 ? -1 : 1, k = side * (7 + rnd() * 14), x = f.x + f.c * k, z = f.z - f.n * k, r = .5 + rnd() * 1.0, hh = 2.5 + rnd() * 8;
        if(!clearTrack(x, z, r + 5.5)) continue; const ci = (rnd() * 6) | 0; cyl(S, x, 0, z, r * .5, r, hh, TINT[ci], 6); cyl(GL, x, hh - .4, z, 0, r * .7, 1.6 + rnd() * 1.4, GLOW[ci], 6); cyl(GL, x, .05, z, r * 3.2, r * 3.2, .04, mulc(GLOW[ci], .28), 10); }
    // ---- ② 光の 橋：大きな アーチが ならぶ（橋の 板は 近づくと 組み上がる：動くものの ほうで 出す）----
    for(let i = 0; i < 7; i++){ const s = M.bridge + 30 + i * 80, f = frameP(s), R = 34, y0 = f.y;
        for(const sd2 of [-1, 1]){ cyl(S, f.x + f.c * sd2 * R, 0, f.z - f.n * sd2 * R, 2.4, 3.6, y0 + 3, "#cfd8ff", 8); cyl(GL, f.x + f.c * sd2 * R, 0, f.z - f.n * sd2 * R, 2.7, 3.9, y0 + 3, mulc(GLOW[(i + (sd2 > 0 ? 3 : 0)) % 6], .16), 8); }
        for(let q = 0; q <= 34; q++){ const a = Math.PI * q / 34, kk = Math.cos(a) * R, yy = y0 + 3 + Math.sin(a) * (R * .9); sph(GL, f.x + f.c * kk, yy, f.z - f.n * kk, 1.05, GLOW[(i + q) % 6], 1, 6); }
        for(let q = 0; q < 14; q++){ const a = Math.PI * (q + .5) / 14, kk = Math.cos(a) * (R - 2.6), yy = y0 + 3 + Math.sin(a) * (R * .9 - 2.4); sph(GL, f.x + f.c * kk, yy, f.z - f.n * kk, .42, "#ffffff", 1, 5); } }
    // ---- ③ 水晶の 浮島（ゆっくり ういている）----
    for(let q = 0; q < 64; q++){
        const s = lerp(M.meteor - 60, M.curtain + 40, rnd()), f = frameP(s), k = (rnd() < .5 ? -1 : 1) * (40 + rnd() * 150), x = f.x + f.c * k, z = f.z - f.n * k, y = f.y + (rnd() - .4) * 80, r = 5 + rnd() * 11, ci = (rnd() * 6) | 0;
        if(!clearTrack(x, z, r + 28) || y < 16) continue;
        cyl(S, x, y - r * 1.15, z, r, r * .1, r * 1.15, "#3c4a6c", 7); cyl(S, x, y, z, r, r, .7, "#1f6a6a", 9); cyl(GL, x, y + .72, z, r * .96, r * .96, .05, mulc(GLOW[ci], .3), 12);
        const nC = 3 + ((rnd() * 3) | 0);
        for(let c = 0; c < nC; c++){ const a = c / nC * TAU + rnd(), d = c ? r * (.25 + rnd() * .35) : 0, cr = r * (.15 + rnd() * .1), ch = r * (.8 + rnd() * 1.5) * (c ? .75 : 1.15), x2 = x + Math.cos(a) * d, z2 = z + Math.sin(a) * d, cc = (ci + c) % 6;
            cyl(S, x2, y + .7, z2, cr * .8, cr, ch, TINT[cc], 6); cyl(S, x2, y + .7 + ch, z2, 0, cr * .8, cr * 1.6, TIP[cc], 6); cyl(GL, x2, y + .7 + ch - .4, z2, 0, cr * .75, cr * 1.7, mulc(GLOW[cc], .7), 6); }
        sph(GL, x, y - r * 1.25, z, r * .22, mulc(GLOW[ci], .8), 1, 6); }
    // ---- ④ 巨大な オーロラの カーテン（高い ところに そびえる。線路の よこ。通りぬけは しない）----
    { const PAL = [["#3affb0", "#2fe08a", "#2ab8a0", "#3a78d0", "#6a4ad8"], ["#ff6ac0", "#d84ae0", "#a84af0", "#7a5af0", "#4a6af0"], ["#6affea", "#3ad8f0", "#3aa0f0", "#6a7af0", "#a06af0"]], FADE = [.95, .78, .6, .42, .26];
      for(let i = 0; i < 8; i++){
        const s = M.curtain - 80 + i * 85, f = frameP(s), side = i % 2 ? 1 : -1, k = side * (92 + (i % 3) * 24), x0 = f.x + f.c * k, z0 = f.z - f.n * k, yaw = f.yaw + side * (.62 + (i % 3) * .12), cs2 = Math.cos(yaw), sn2 = Math.sin(yaw), base = f.y + 8 + (i % 3) * 6, pal = PAL[i % 3], nCol = 64, cw = 2.5;
        for(let q = 0; q < nCol; q++){ const u = (q - (nCol - 1) / 2) * cw, H = 66 + 62 * (.5 + .5 * Math.sin(q * .17 + i * 1.7)) * (.75 + .25 * Math.sin(q * .43 + i)), hv = H / 5;
            for(let v = 0; v < 5; v++) box(GL, x0 + cs2 * u, base + hv * v, z0 - sn2 * u, cw * 1.03, hv * 1.02, .5, mulc(pal[v], FADE[v] * .9), yaw); }
        AU2.curtains.push({x: x0, y: base + 60, z: z0, c: pal[1]}); } }
    // ---- ⑤ 光の 港：星の 帆船・灯台・まちの あかり・桟橋。 出発ステーションと 到着ステーション ----
    { const a = P.at(14), b = P.at(16.4); station(L, a[0], a[1], a[2], Math.atan2(b[0] - a[0], b[2] - a[2]), "#8ad8ff", "#aab8d8");
      const e0 = P.at(T - 16), e1 = P.at(T - 13.6); station(L, e0[0], e0[1], e0[2], Math.atan2(e1[0] - e0[0], e1[2] - e0[2]), "#ffe9a0", "#aab8d8");
      // 桟橋（水の うえの 岸）と 街灯
      for(let i = 0; i < 18; i++){ const s = M.harbor + 20 + i * 36, f = frameP(s); for(const sd2 of [-1, 1]){ const xq = f.x + f.c * sd2 * 30, zq = f.z - f.n * sd2 * 30; box(S, xq, 0, zq, 12, 1.6, 40, "#34406a", f.yaw); box(S, xq, 1.6, zq, 12.2, .25, 40.2, "#8a96c8", f.yaw);
            const lx = f.x + f.c * sd2 * 25, lz = f.z - f.n * sd2 * 25; cyl(S, lx, 1.8, lz, .18, .26, 6.5, "#8a96c0", 6); sph(GL, lx, 8.7, lz, .8, i % 2 ? "#ffe9a0" : "#9ad8ff", 1, 6); sph(GL, lx, 8.7, lz, 1.5, mulc(i % 2 ? "#ffe9a0" : "#9ad8ff", .2), 1, 6); } }
      // 港まち（四角い たてもの。 窓が ほんのり ひかる）
      for(let q = 0; q < 56; q++){ const s = lerp(M.harbor - 40, T - 20, rnd()), f = frameP(s), side = rnd() < .5 ? -1 : 1, k = side * (44 + rnd() * 70), w = 7 + rnd() * 9, d = 7 + rnd() * 10, hh = 6 + rnd() * 24, x = f.x + f.c * k, z = f.z - f.n * k;
        if(!clearTrack(x, z, 30)) continue; const col = ["#2a3558", "#34406a", "#3a2f5a", "#2c4a5e"][(rnd() * 4) | 0]; box(S, x, 0, z, w, hh, d, col, f.yaw); box(S, x, hh, z, w + .6, .8, d + .6, mulc(col, 1.6), f.yaw);
        const nW = 3 + ((rnd() * 4) | 0); for(let j = 0; j < nW; j++){ const wy = 2.2 + rnd() * Math.max(1, hh - 4), wz = (rnd() - .5) * (d - 2.4), wc = rnd() < .65 ? "#ffd27a" : "#9ad8ff", lx = -side * (w / 2 + .08), ox = f.c * lx + f.n * wz, oz = -f.n * lx + f.c * wz; box(GL, x + ox, wy, z + oz, .12, 1.3, 1.1, mulc(wc, .85), f.yaw); } }
      // 星の 帆船（水の うえに うかぶ。 帆が ほんのり ひかる）
      const ship = (x, z, yaw, sc) => { const c = Math.cos(yaw), sn = Math.sin(yaw), P2 = (lx, lz) => [x + lx * c + lz * sn, z - lx * sn + lz * c];
          let p = P2(0, 0); box(S, p[0], .2, p[1], 3.6 * sc, 1.5 * sc, 11 * sc, "#4a3a58", yaw); p = P2(0, 6.2 * sc); cyl(S, p[0], .2, p[1], .2, 1.7 * sc, 1.5 * sc, "#4a3a58", 6);
          p = P2(0, -3.6 * sc); box(S, p[0], 1.7 * sc, p[1], 2.8 * sc, 1.5 * sc, 3.2 * sc, "#6a5a7a", yaw);
          p = P2(0, 1 * sc); cyl(S, p[0], 1.7 * sc, p[1], .14 * sc, .22 * sc, 12 * sc, "#3a2f4a", 6);
          p = P2(0, 1.5 * sc); box(GL, p[0], 3.6 * sc, p[1], .14 * sc, 6.4 * sc, 4.4 * sc, "#4a7ad0", yaw); p = P2(0, 5 * sc); box(GL, p[0], 3.6 * sc, p[1], .14 * sc, 4.4 * sc, 3.0 * sc, "#3a5ab8", yaw);
          p = P2(0, 1 * sc); sph(GL, p[0], 13.9 * sc, p[1], .55 * sc, "#fff6c8", 1, 6); p = P2(0, -4.6 * sc); sph(GL, p[0], 3.6 * sc, p[1], .4 * sc, "#ffd27a", 1, 5); };
      for(let q = 0; q < 8; q++){ const s = M.harbor + 80 + q * 70 + rnd() * 20, f = frameP(s), side = q % 2 ? 1 : -1, k = side * (52 + rnd() * 14), x = f.x + f.c * k, z = f.z - f.n * k; if(!clearTrack(x, z, 34)) continue; ship(x, z, f.yaw + (rnd() - .5) * .5, .9 + rnd() * .5); }
      // 灯台（てっぺんで ビームが ゆっくり まわる：動くものの ほうで 出す）
      { const f = frameP(M.harbor + 230), x = f.x + f.c * 66, z = f.z - f.n * 66; cyl(S, x, 0, z, 3.4, 5.6, 54, "#e8e8f4", 12); for(let b = 0; b < 4; b++) cyl(S, x, 8 + b * 12, z, 4.6 - b * .35, 4.9 - b * .35, 3.4, "#5a6ab8", 12); cyl(S, x, 54, z, 5.2, 4.2, 1.2, "#3a3f5a", 12); sph(GL, x, 57, z, 3.6, "#fff2c0", 1, 8); sph(GL, x, 57, z, 7.5, "#7a6a3a", 1, 8); cyl(S, x, 60, z, 0, 5.2, 4.6, "#c85a4a", 10); AU2.lamp = {x, y: 57, z}; } }
    // ---- モデル：光の 板（橋）・灯台の ビーム ----
    { const m = model("lightTile", {add: true}), p = m.prims; box(p, 0, 0, 0, 5.8, .16, 4.2, "#2f6aa8"); for(const sx of [-1, 1]) box(p, sx * 2.75, .02, 0, .3, .2, 4.2, "#9ad8ff"); box(p, 0, .02, 0, 5.8, .18, .22, "#bfe8ff"); }
    { const m = model("beam2", {add: true}), p = m.prims; for(const [r0, r1, c] of [[1.6, 9, "#2a2410"], [1.1, 5.6, "#4a3c1a"], [.6, 2.8, "#8a7430"]]){ cyl(p, 0, 0, 0, r1, r0, 90, c, 14); p[p.length - 1].rx = Math.PI / 2; } }
    AU2.done = true;
}

// ---- のっている あいだ だけ 出す「うごくもの」----
export function dynAurora2(g, D, R, T){
    const cam = R.camOut; if(!cam || !AU2.P) return; const ex = cam.eye[0], ey = cam.eye[1], ez = cam.eye[2], M = R.A.track.marks, P = AU2.P, cs = R.S ? R.S.s : 0;
    // ほしぞら（ゆっくり またたく）＋ 天の川（星の おび）
    for(let i = 0; i < 90; i++){ const az = i * 2.399 + .3, el = .1 + ((i * 37) % 100) / 100 * 1.3, d = 285; D.push({s: "glow", x: ex + Math.cos(el) * Math.sin(az) * d, y: ey + Math.sin(el) * d, z: ez + Math.cos(el) * Math.cos(az) * d, w: 1.5 + (i % 4) * .5, h: 1.5 + (i % 4) * .5, c: [.85, .92, 1], a: .55 + .3 * Math.sin(T * .6 + i)}); }
    for(let i = 0; i < 110; i++){ const ph = i / 110 * TAU * .9 + .4, off = (((i * 53) % 100) / 100 - .5) * .26, el = Math.sin(ph) * .85 + off + .55, az = ph * 1.3 + 1.1 + Math.cos(ph) * off, d = 290; if(el < .06) continue;
        D.push({s: "glow", x: ex + Math.cos(el) * Math.sin(az) * d, y: ey + Math.sin(el) * d, z: ez + Math.cos(el) * Math.cos(az) * d, w: 1.1 + (i % 3) * .4, h: 1.1 + (i % 3) * .4, c: i % 3 ? [.75, .85, 1] : [1, .85, .95], a: .3 + .18 * Math.sin(T * .5 + i * 1.7)}); }
    // 光の つぶ（カメラの まわりを ゆっくり ながれる）
    for(let i = 0; i < 36; i++){ const u = (T * .07 + i * .27) % 1, an = i * 2.39, rr = 4 + (i % 8) * 2.4; D.push({s: "glow", x: ex + Math.cos(an) * rr + Math.sin(cam.yaw) * (u - .5) * 34, y: ey - 3 + ((i * 7) % 12) * 1.1 + Math.sin(T * .6 + i) * .5, z: ez + Math.sin(an) * rr + Math.cos(cam.yaw) * (u - .5) * 34, w: .26 + (i % 3) * .1, h: .26 + (i % 3) * .1, c: i % 2 ? [.5, 1, .9] : [.8, .75, 1], a: .45 + .3 * Math.sin(T * .8 + i * 1.3)}); }
    // ② 光の 橋：目の前で 光の 板が 上から おりてきて 組み上がる（遠くは まだ 小さく、近づくと 大きく）
    if(cs > M.bridge - 130 && cs < M.bridge + 580){
        for(let i = 0; i < 138; i++){ const s = M.bridge + i * 4.2, d = s - cs; if(d < -14 || d > 100) continue; const u = clamp((100 - d) / 52, 0, 1), k = u * u * (3 - 2 * u); if(k < .02) continue;
            const f = frameAt(P, clamp(s, 0, P.total - 3)); D.push({m: "lightTile", x: f.x, y: f.y - 1.0 + (1 - k) * (1 - k) * 16, z: f.z, yaw: f.yaw + (1 - k) * 1.1 * (i % 2 ? 1 : -1), sx: k, sy: k, sz: k}); } }
    // ③ 流れ星：すっと ながれて ふわっと きえる（ゆっくり 出て、ゆっくり きえる）
    if(cs > M.meteor - 200 && cs < M.curtain + 100){
        for(let i = 0; i < 11; i++){ const cyc = 3.6, tt = ((T + i * .97) % cyc) / cyc, bi = Math.floor((T + i * .97) / cyc), env = Math.sin(Math.min(1, tt / .22) * Math.PI / 2) * Math.min(1, (1 - tt) / .45);
            const az0 = ((bi * 2.17 + i * 1.31) % TAU), el0 = .5 + ((bi * 37 + i * 11) % 60) / 100, dirA = ((i + bi) % 2 ? 1 : -1) * .5, d = 250;
            for(let q = 0; q < 9; q++){ const tq = tt - q * .02, a = az0 + dirA * tq * 1.3, e = el0 - tq * .55; D.push({s: "glow", x: ex + Math.cos(e) * Math.sin(a) * d, y: ey + Math.sin(e) * d, z: ez + Math.cos(e) * Math.cos(a) * d, w: 4.2 - q * .38, h: 4.2 - q * .38, c: [.9, .95, 1], a: .85 * env * (1 - q / 9)}); } } }
    // ④ カーテンの ひかりが ゆっくり ふくらむ（やわらかい にじみ）
    if(cs > M.curtain - 260 && cs < M.curtain + 560){
        for(let i = 0; i < AU2.curtains.length; i++){ const c = AU2.curtains[i], dx = c.x - ex, dz = c.z - ez; if(dx * dx + dz * dz > 300 * 300) continue; const col = hex2(c.c);
            D.push({s: "glow", x: c.x, y: c.y, z: c.z, w: 150, h: 120, c: [col[0] / 255, col[1] / 255, col[2] / 255], a: .09 + .05 * Math.sin(T * .5 + i * 1.3)}); } }
    // ⑤ 灯台の ビーム（ゆっくり まわる）
    if(AU2.lamp && cs > M.harbor - 220){ D.push({m: "beam2", x: AU2.lamp.x, y: AU2.lamp.y, z: AU2.lamp.z, yaw: T * .42, sx: 1, sy: 1, sz: 1.5}); D.push({m: "beam2", x: AU2.lamp.x, y: AU2.lamp.y, z: AU2.lamp.z, yaw: T * .42 + Math.PI, sx: 1, sy: 1, sz: 1.5}); }
}
