// ===== ムーンホイール つづき「月の ウサギの 村」の ステージ（2026-12-23 追加）=====
//  かんらんしゃの ゴンドラが ふわっと 浮かんで ① 雲の なかを のぼる → ② 雲の 海の うえ（大きな 月）→ ③ ウサギの 村の 門 →
//  ④ 村の 大通り（ウサギたちが 手を ふる）→ ⑤ まん中の 広場（おもちつき・月の 木・だんごの 屋台）→ ⑥ 桟橋（村長と おわかれ・遠くに 地球）。
//  ほかの 乗り物と かさならない「しずかな 上昇と 会話」（はやさ なし）。虫は 出さない。ぴかっ・くらく なる 場面は つくらない（光は ゆっくり またたく だけ）。
import {WX_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const hex2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mulc = (h, f) => "#" + hex2(h).map((v) => clamp(Math.round(v * f), 0, 255).toString(16).padStart(2, "0")).join("");
export const WX = {P: null, done: false, rab: [], isl: null, moon: null, earth: null, plaza: null, lan: []};
const FUR = ["#ffffff", "#f6ecd8", "#e6e2f0", "#ffe6ec", "#d9d2c4", "#fff4c8"], CLO = ["#ff7a7a", "#5aa8ff", "#ffc84a", "#7ad88a", "#c08aff", "#ff9ad0"];
const GY = 88;   // 村の 地面の たかさ

export function buildWheelx(K){
    const {mk, near, h} = K, {model, box, cyl, sph, pln} = h;
    let sd = 5150231; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };   // この ステージ せんようの 乱数（ほかの 景色を かえない）
    const L = mk("wheelx", {tex: "puff", cloudA: .6, glowTint: [1, 1, 1, 1], groundOpt: {tex: "puff", blend: true, tint: [1, 1, 1, .9], scroll: [.0035, .0016]}, extra: {veil: {tex: "puff", tint: [.92, .93, 1, .3], scroll: [-.0021, .003]}, sea: {tint: [1, 1, 1, .27]}}}), S = L.solid, G = L.ground, V = L.veil, Z = L.sea, CL = L.cloud, GL = L.glow, tr = WX_TR, M = tr.marks;
    const P = trackPath(tr), T = P.total, frameP = (s) => frameAt(P, clamp(s, 0, T - 3)), clearTrack = (x, z, r) => near(tr, x, z) > r;
    WX.P = P; WX.rab = []; WX.lan = []; WX.done = true;
    const at = (s, k, up) => { const f = frameP(s); return {x: f.x + f.c * k, y: f.y + (up || 0), z: f.z - f.n * k, yaw: f.yaw}; };
    const O = P.at(0), ox = O[0], oz = O[2];
    // ---- ウサギと もの の モデル ----
    const usagi = (id, fur, cloth, big) => { const m = model(id), Q = m.prims;
        sph(Q, 0, .64, 0, .44, fur, 1.2, 12); sph(Q, 0, .6, .22, .3, "#ffffff", 1.1, 10); cyl(Q, 0, .5, 0, .46, .5, .42, cloth, 12);   // からだ・おなか・ふく
        sph(Q, 0, 1.36, .08, .35, fur, 1, 12); cyl(Q, 0, 1.06, .06, .33, .3, .1, mulc(cloth, 1.15), 12);                           // あたま・えりまき
        for(const sx of [-1, 1]){ cyl(Q, sx * .15, 1.58, 0, .075, .1, .66, fur, 6); Q[Q.length - 1].rz = -sx * .16; cyl(Q, sx * .15, 1.64, .02, .04, .06, .5, "#ffb4c0", 6); Q[Q.length - 1].rz = -sx * .16;
            sph(Q, sx * .13, 1.42, .38, .05, "#2a2030", 1, 6); sph(Q, sx * .21, 1.3, .32, .07, "#ffb0b8", .7, 6); sph(Q, sx * .17, .1, .22, .15, fur, .65, 8); }   // みみ・め・ほっぺ・あし
        sph(Q, 0, 1.32, .43, .05, "#ff8aa0", 1, 6); sph(Q, 0, .42, -.4, .15, "#ffffff", 1, 8);                                      // はな・しっぽ
        if(big){ cyl(Q, 0, 1.64, .1, 0, .3, .5, "#6a4a8a", 8); sph(Q, 0, 1.2, .38, .2, "#ffffff", .7, 8); }                            // 村長：ぼうし・まっしろな ひげ
        return m; };
    for(let i = 0; i < 6; i++) usagi("wxU" + i, FUR[i], CLO[i], false); usagi("wxElder", "#f2eee6", "#8a6ad0", true);
    { const m = model("wxArm"); cyl(m.prims, 0, -.5, 0, .065, .075, .5, "#ffffff", 6); sph(m.prims, 0, -.52, 0, .09, "#ffffff", 1, 6); }
    { const m = model("wxKine"); cyl(m.prims, 0, 0, 0, .06, .07, 1.25, "#8a5a32", 6); cyl(m.prims, 0, 1.15, 0, .2, .2, .62, "#a8703c", 8); m.prims[m.prims.length - 1].rz = Math.PI / 2; m.prims[m.prims.length - 1].y = 1.46; }
    { const m = model("wxLamp"); sph(m.prims, 0, 0, 0, .42, "#ffb060", 1.25, 10); cyl(m.prims, 0, .48, 0, .12, .24, .12, "#5a3a2a", 8); cyl(m.prims, 0, -.58, 0, .1, .02, .1, "#5a3a2a", 8); m.add = false; }
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 36, rings: 24}, o || {}));      // なめらかな 球（かけ面が 見えない）
    { const m = model("wxMoon"), Q = m.prims; SPH(Q, 0, 0, 0, 1, "#fffbe8");                                                                                                                                          // 月：まるい 本体 ＋ クレーター
        for(const [a, e, r, c] of [[.5, .32, .2, "#f0e2b4"], [-.45, .5, .14, "#ecdcae"], [.12, -.42, .24, "#f2e6bc"], [-.62, -.18, .13, "#ecdcae"], [.78, -.38, .11, "#efe0b0"], [-.12, .78, .1, "#ecdcae"], [.15, .1, .09, "#f0e2b4"], [-.25, -.62, .12, "#efe0b0"]]){
            const nx = Math.sin(a) * Math.cos(e), ny = Math.sin(e), nz = Math.cos(a) * Math.cos(e); SPH(Q, nx * .985, ny * .985, nz * .985, r, c, {sz: .22, ry: a, rx: -e, seg: 16, rings: 8}); } }
    { const m = model("wxEarth"), Q = m.prims; SPH(Q, 0, 0, 0, 1, "#2a68c8");                                                                                                                                           // 地球：青い 海 ＋ 緑の 大陸 ＋ 白い 雲
        for(const [a, e, r, c, k] of [[.35, .28, .34, "#4aa862", 1], [-.75, -.05, .3, "#58b46c", 1], [.1, -.55, .26, "#4aa862", 1], [1.25, .3, .24, "#52ac66", 1], [-1.5, .4, .22, "#58b46c", 1], [2.2, -.2, .3, "#4aa862", 1], [-2.4, .35, .26, "#58b46c", 1], [.9, -.4, .2, "#52ac66", 1],
            [0, 1.28, .3, "#f2f8ff", 1], [0, -1.28, .3, "#f2f8ff", 1], [-.2, .6, .22, "#ffffff", .5], [.7, .05, .2, "#ffffff", .5], [-1.1, -.45, .24, "#ffffff", .5], [1.9, .5, .22, "#ffffff", .5], [-2, -.1, .2, "#ffffff", .5]]){
            const nx = Math.sin(a) * Math.cos(e), ny = Math.sin(e), nz = Math.cos(a) * Math.cos(e); SPH(Q, nx * (.97 + (k < 1 ? .035 : 0)), ny * (.97 + (k < 1 ? .035 : 0)), nz * (.97 + (k < 1 ? .035 : 0)), r, c, {sz: k < 1 ? .12 : .2, ry: a, rx: -e, seg: 16, rings: 8}); } }
    // ---- ① 雲：うすい 白の 層を なんまいも かさねる（ぬけるたびに すこしずつ ひらける）。雲の すきまからは はるか下の まちの あかりが のぞく ----
    const veil = (y, tile, dx, dz) => { pln(V, ox + dx, y, oz + dz, 3000, 3000, "#ffffff", tile, tile); V.push(Object.assign({}, V[V.length - 1], {rx: Math.PI})); };
    veil(20, 120, 180, 380); veil(34, 150, 60, 520);                                                                            // のぼる とちゅうの うすい 雲
    veil(50, 110, 40, 300); veil(57, 170, 260, 480); veil(64, 210, 330, 560);                                                  // 雲の 海（上から 見ると かさなって ふかい 白）
    for(const y of [45, 49, 53, 57, 61]){ pln(Z, ox + 180, y, oz + 380, 3200, 3200, "#8480cc", 400, 400); Z.push(Object.assign({}, Z[Z.length - 1], {rx: Math.PI, c: "#6460a8"})); }   // 雲の 海の からだ（ぬけるたびに すこしずつ かわる。ぴかっと ならない よう うすく 5まい）
    // ふくらんだ 雲の かたまり：のぼる ところの よこ（なめらかな 球）
    for(let i = 0; i < 64; i++){ const s = lerp(10, M.moon + 40, rnd()), f = frameP(s), side = rnd() < .5 ? -1 : 1, k = side * (46 + rnd() * 100), x = f.x + f.c * k, z = f.z - f.n * k, y = clamp(f.y + (rnd() - .5) * 46, 6, 72), r = 13 + rnd() * 24;
        if(!clearTrack(x, z, r + 12)) continue; SPH(CL, x, y, z, r, rnd() < .5 ? "#f6f8ff" : "#e4e6ff", {sy: .62 + rnd() * .2, seg: 14, rings: 8}); }
    // 雲の 海から つきでた 大きな 雲の ドーム（はるか かなたまで）
    for(let i = 0; i < 80; i++){ const a = rnd() * TAU, d = 140 + rnd() * 900, x = ox + 180 + Math.cos(a) * d, z = oz + 380 + Math.sin(a) * d, r = 32 + rnd() * 62; if(!clearTrack(x, z, r + 20)) continue; SPH(CL, x, 60 + rnd() * 8, z, r, rnd() < .5 ? "#f2f2ff" : "#dcdcf8", {sy: .3 + rnd() * .14, seg: 16, rings: 8}); }
    // ---- はるか 下の まちの あかり（雲の すきまから のぞく）----
    box(S, ox + 180, -64, oz + 380, 3400, 2, 3400, "#12163c");
    for(let i = 0; i < 520; i++){ const a = rnd() * TAU, d = Math.sqrt(rnd()) * 600, x = ox + Math.cos(a) * d, z = oz + 150 + Math.sin(a) * d, c = ["#ffd890", "#ffb870", "#fff0c0", "#ffc8a0"][(rnd() * 4) | 0]; cyl(GL, x, -62.6, z, 1.1 + rnd() * 1.1, 1.1 + rnd() * 1.1, .06, c, 6); }
    // ---- ステーション（出発の 小さな 台。かんらんしゃの ゴンドラが ういている）----
    { const f0 = frameP(8); box(S, f0.x, 0, f0.z, 7, .4, 12, "#cfd4f0", f0.yaw); box(S, f0.x, .4, f0.z, 7.2, .12, 12.2, "#f8f2ff", f0.yaw);
      for(const sd2 of [-1, 1]) for(const zz of [-5, 5]){ const px = f0.x + f0.c * sd2 * 3.9 + f0.n * zz * 1.3, pz = f0.z - f0.n * sd2 * 3.9 + f0.c * zz * 1.3; cyl(S, px, .4, pz, .08, .12, 3.4, "#b8b0e0", 6); sph(GL, px, 3.9, pz, .3, "#ffd890", 1, 8); sph(GL, px, 3.9, pz, .65, "#5a4a30", 1, 8); } }
    // ---- 村の 島：うかぶ 大きな 岩の うえに 村（おもな 道は トラックに そう）----
    let cx = 0, cz = 0, n = 0; for(let s = M.gate; s < M.end + 10; s += 12){ const a = P.at(s); cx += a[0]; cz += a[2]; n++; } cx /= n; cz /= n;
    let R0 = 0; for(let s = M.gate; s < M.end + 30; s += 6){ const a = P.at(s); R0 = Math.max(R0, Math.hypot(a[0] - cx, a[2] - cz)); }
    const IR = Math.min(112, Math.max(92, R0 + 24)); WX.isl = {x: cx, z: cz, R: IR};
    cyl(S, cx, GY - 9, cz, IR, IR * .97, 9, "#4c8a5c", 28); cyl(GL, cx, GY + .01, cz, IR * .985, IR * .985, .04, "#0a1812", 28);
    cyl(S, cx, GY - 70, cz, IR * .97, IR * .12, 61, "#7a6a9a", 18); cyl(S, cx, GY - 105, cz, IR * .12, IR * .02, 35, "#5a4a7a", 10);
    for(let i = 0; i < 24; i++){ const a = i / 24 * TAU + rnd() * .2, d = IR * (.55 + rnd() * .35), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, r = 6 + rnd() * 10, y = GY - 12 - rnd() * 34; sph(S, x, y, z, r, rnd() < .5 ? "#8a7aaa" : "#6a5a8a", .8, 7); }
    for(let i = 0; i < 18; i++){ const a = rnd() * TAU, d = IR * (.15 + rnd() * .5), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, r = 1.2 + rnd() * 2.2, hh = 6 + rnd() * 10; cyl(S, x, GY - 12 - hh, z, r * .2, r, hh, "#e8d8ff", 6); cyl(GL, x, GY - 12 - hh, z, r * .12, r * .65, hh * .96, "#a8b8ff", 6); }   // 島の したの 水晶
    // ちかくの 小さな 浮き島（ランタンの 木）
    for(let i = 0; i < 9; i++){ const a = i / 9 * TAU + .4 + rnd() * .4, d = IR + 70 + rnd() * 110, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, y = GY - 16 + (rnd() - .5) * 44, r = 7 + rnd() * 9;
        if(!clearTrack(x, z, r + 30)) continue; cyl(S, x, y - r * 1.1, z, r, r * .12, r * 1.1, "#7a6a9a", 8); cyl(S, x, y, z, r, r, .8, "#4c8a5c", 12); cyl(S, x, y + .8, z, .35, .5, 4.5, "#8a5a3a", 6); sph(S, x, y + 5.5, z, r * .42, "#e0d0f4", 1, 8);
        for(let q = 0; q < 6; q++){ const aa = q / 6 * TAU; sph(GL, x + Math.cos(aa) * r * .4, y + 5.2 + Math.sin(aa * 2) * .8, z + Math.sin(aa) * r * .4, .5, "#ffd890", 1, 6); } }
    // ---- 道（トラックに そって 石だたみ）と まわりの 緑 ----
    for(let s = M.gate + 24; s < M.end + 6; s += 3.2){ const f = frameP(s), e = frameP(s + 3.2); if(Math.hypot(f.x - cx, f.z - cz) > IR - 2) continue; box(S, f.x, GY, f.z, 7.4, .08, 3.8, (s / 3.2 | 0) % 2 ? "#e8dcc0" : "#e0d2b2", Math.atan2(e.x - f.x, e.z - f.z)); }
    for(let i = 0; i < 90; i++){ const s = lerp(M.gate + 10, M.end, rnd()), f = frameP(s), side = rnd() < .5 ? -1 : 1, k = side * (6 + rnd() * 70), x = f.x + f.c * k, z = f.z - f.n * k; if(Math.hypot(x - cx, z - cz) > IR - 5 || !clearTrack(x, z, 6)) continue;
        sph(S, x, GY + .3, z, .9 + rnd() * 1.5, rnd() < .5 ? "#a8d8b0" : "#c8e8b8", .6, 6); }   // やわらかい しげみ
    // ---- ③ 村の 門（ふたつの 柱と 光の 輪）----
    { const f = frameP(M.street - 6); for(const sd2 of [-1, 1]){ const x = f.x + f.c * sd2 * 8.2, z = f.z - f.n * sd2 * 8.2; cyl(S, x, GY, z, .55, .75, 11.2, "#f0e8d8", 8); cyl(S, x, GY + 11.2, z, .9, .6, .5, "#c8a8ff", 8); sph(GL, x, GY + 10.6, z, .7, "#ffe0a0", 1, 8); }
      for(let q = 0; q < 40; q++){ const a = q / 40 * TAU, kk = Math.cos(a) * 8.2, yy = GY + 11.4 + Math.sin(a) * 6.2; sph(GL, f.x + f.c * kk, yy, f.z - f.n * kk, .34, q % 2 ? "#fff2c0" : "#ffd0a0", 1, 6); }
      for(let q = 0; q < 9; q++){ const a = Math.PI * (q + .5) / 9, kk = Math.cos(a) * 8.2, yy = GY + 11.4 + Math.sin(a) * 6.2 - .9; WX.lan.push({x: f.x + f.c * kk, y: yy - .5, z: f.z - f.n * kk, ph: q}); } }
    // ---- ひさしの ある 丸い 家と ちょうちん ----
    const ROOF = ["#ff9aa8", "#8ad8b8", "#b89aff", "#ffc878", "#8ac8ff", "#ffb0d8"], WALL = ["#f6ecd8", "#efe4cc", "#f8f0e0"];
    const hut = (x, z, ry, i) => { const r = 3 + rnd() * .9, hh = 3 + rnd() * .8, rc = ROOF[i % 6]; cyl(S, x, GY, z, r, r * 1.04, hh, WALL[i % 3], 14); cyl(S, x, GY + hh, z, .25, r * 1.32, 2.6 + rnd() * .8, rc, 14);
        sph(S, x, GY + hh + 3.2, z, .35, mulc(rc, 1.2), 1, 6); const dx = Math.sin(ry), dz = Math.cos(ry);
        box(S, x + dx * (r * 1.01), GY, z + dz * (r * 1.01), 1.5, 2.2, .3, "#6a4a3a", ry); sph(GL, x + dx * (r * 1.04), GY + 1.2, z + dz * (r * 1.04), .24, "#ffd890", 1, 6);
        for(const a of [-.8, .8]){ const wx = x + Math.sin(ry + a) * (r * 1.02), wz = z + Math.cos(ry + a) * (r * 1.02); cyl(GL, wx, GY + 1.6, wz, .6, .6, .1, "#ffd890", 10); GL[GL.length - 1].rx = Math.PI / 2; GL[GL.length - 1].ry = ry + a; GL[GL.length - 1].y = GY + 1.9; }
        const lx = x + dx * (r + 1.4), lz = z + dz * (r + 1.4); WX.lan.push({x: lx, y: GY + 3.1, z: lz, ph: i}); cyl(S, lx, GY, lz, .06, .08, 3.4, "#5a3a2a", 6); };
    let hi = 0; for(let q = 0; q < 70 && hi < 17; q++){ const s = lerp(M.street - 10, M.end - 4, rnd()), side = rnd() < .5 ? -1 : 1, k = side * (13 + rnd() * 12), f = frameP(s), x = f.x + f.c * k, z = f.z - f.n * k;
        if(Math.hypot(x - cx, z - cz) > IR - 9 || !clearTrack(x, z, 9) || WX.rab.some((q2) => q2.hut && Math.hypot(q2.x - x, q2.z - z) < 11)) continue;
        const ry = Math.atan2(f.x - x, f.z - z); hut(x, z, ry, hi); WX.rab.push({hut: 1, x, z}); hi++; }
    WX.rab = [];   // いえの いちは もう つかわない（ウサギは ここから つくりなおす）
    // ---- ちょうちんの ポール（大通りの りょうわき）と ひもに かかる あかり ----
    for(let s = M.street + 2; s < M.end - 6; s += 15){ for(const sd2 of [-1, 1]){ const a = at(s, sd2 * 5.2, 0); cyl(S, a.x, GY, a.z, .09, .13, 4.4, "#6a4a3a", 6); WX.lan.push({x: a.x, y: GY + 4.5, z: a.z, ph: s}); }
        const a1 = at(s, -5.2, 0), a2 = at(s, 5.2, 0); for(let q = 1; q < 8; q++){ const u = q / 8, sag = Math.sin(u * Math.PI) * -.7; sph(GL, lerp(a1.x, a2.x, u), GY + 4.3 + sag, lerp(a1.z, a2.z, u), .16, q % 2 ? "#ffd890" : "#ffb890", 1, 5); } }
    // ---- ⑤ ひろば：おもちつきの うす・月の 木・だんごの 屋台 ----
    { const sp = M.plaza + 30, fp = frameP(sp), mc = at(sp, 11, 0), tc = at(sp, -22, 0); WX.plaza = {x: mc.x, z: mc.z, s: sp, yaw: fp.yaw};
      cyl(S, mc.x, GY, mc.z, 1.5, 1.75, 1.15, "#8a5a32", 12); cyl(S, mc.x, GY + 1.1, mc.z, 1.38, 1.5, .12, "#a8743c", 12); sph(S, mc.x, GY + 1.3, mc.z, 1.22, "#fffdf6", .45, 12);   // うす・おもち
      for(let q = 0; q < 8; q++){ const a = q / 8 * TAU; cyl(S, mc.x + Math.cos(a) * 3.6, GY, mc.z + Math.sin(a) * 3.6, .22, .26, .5, "#c8a070", 6); }                                             // こしかけ
      cyl(S, mc.x, GY - .02, mc.z, 5, 5, .06, "#d8c8a8", 24);
      // 月の 木
      cyl(S, tc.x, GY, tc.z, 1.0, 1.7, 13, "#7a5236", 10); for(let q = 0; q < 5; q++){ const a = q / 5 * TAU; cyl(S, tc.x + Math.cos(a) * 1.3, GY + 9, tc.z + Math.sin(a) * 1.3, .3, .6, 7, "#7a5236", 6); S[S.length - 1].rz = Math.cos(a) * .6; S[S.length - 1].rx = Math.sin(a) * .6; }
      for(let q = 0; q < 12; q++){ const a = q / 12 * TAU + rnd(), d = q ? 4 + rnd() * 6 : 0; sph(S, tc.x + Math.cos(a) * d, GY + 15 + rnd() * 5, tc.z + Math.sin(a) * d, 5.5 + rnd() * 3, ["#d8c8f0", "#f0d0e8", "#c8d8f8", "#e8d8f8"][q % 4], .8, 9); }
      for(let q = 0; q < 46; q++){ const a = rnd() * TAU, d = 2 + rnd() * 10, y = GY + 12 + rnd() * 10; sph(GL, tc.x + Math.cos(a) * d, y, tc.z + Math.sin(a) * d, .55, q % 3 ? "#ffe8a0" : "#ffc0d8", 1, 6); }
      cyl(S, tc.x, GY - .02, tc.z, 8.5, 8.5, .06, "#d8c8a8", 24);
      // だんごの 屋台（3つ）
      for(let q = 0; q < 3; q++){ const a = at(sp + (q - 1) * 20, q === 1 ? 17 : -16, 0), ry = Math.atan2(fp.x - a.x, fp.z - a.z); box(S, a.x, GY, a.z, 4.2, 1.1, 1.5, "#b88a5a", a.yaw); box(S, a.x, GY + 1.1, a.z, 4.4, .12, 1.7, "#e8c898", a.yaw);
        for(const sx of [-1, 1]){ const px = a.x + Math.cos(a.yaw) * sx * 2, pz = a.z - Math.sin(a.yaw) * sx * 2; cyl(S, px, GY, pz, .08, .1, 3.4, "#6a4a3a", 6); }
        box(S, a.x, GY + 3.3, a.z, 4.8, .12, 2.4, ROOF[(q * 2 + 1) % 6], a.yaw); S[S.length - 1].rx = -.12; sph(GL, a.x, GY + 2.7, a.z, .3, "#ffd890", 1, 6);
        for(let m = 0; m < 6; m++){ sph(S, a.x + Math.cos(a.yaw) * (m - 2.5) * .6, GY + 1.45, a.z - Math.sin(a.yaw) * (m - 2.5) * .6, .2, m % 3 === 0 ? "#ffb0c8" : m % 3 === 1 ? "#ffffff" : "#b8e8b8", 1, 6); } void ry; } }
    // ---- ⑥ 桟橋 ----
    { for(let s = M.pier + 2; s < M.end + 6; s += 5){ const f = frameP(s), e = frameP(s + 5); box(S, f.x, GY - .6, f.z, 9, .5, 5.2, "#a8743c", Math.atan2(e.x - f.x, e.z - f.z)); box(S, f.x, GY - .1, f.z, 9.2, .1, 5.3, "#c89860", Math.atan2(e.x - f.x, e.z - f.z)); }
      for(let s = M.pier + 4; s < M.end + 4; s += 7){ for(const sd2 of [-1, 1]){ const a = at(s, sd2 * 4.4, 0); cyl(S, a.x, GY - .1, a.z, .1, .14, 1.4, "#6a4a3a", 6); const b = at(s + 7, sd2 * 4.4, 0); const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; box(S, mx, GY + 1.15, mz, .1, .1, 7.2, "#8a5a32", Math.atan2(b.x - a.x, b.z - a.z)); }
        const a = at(s, 4.4, 0); WX.lan.push({x: a.x, y: GY + 1.8, z: a.z, ph: s}); } }
    // ---- ちょうちん（ぜんぶ 静かな 光の たま：あみに まとめて 作る）----
    for(const q of WX.lan){ sph(S, q.x, q.y, q.z, .4, "#ffb060", 1.25, 8); sph(GL, q.x, q.y, q.z, 1.25, "#33200f", 1, 8); sph(GL, q.x, q.y, q.z, .6, "#7a4a22", 1, 8); }
    // ---- ウサギの いち（まい 動きは dyn）----
    const RB = (kind, s, k, extra) => { const a = at(s, k, 0), f = frameP(s), look = frameP(s - 9); const ry = Math.atan2(look.x - a.x, look.z - a.z); WX.rab.push(Object.assign({kind, x: a.x, z: a.z, y: GY, yaw: ry, ph: rnd() * 6.28, mi: (WX.rab.length * 5 + 1) % 6}, extra || {})); void f; };
    for(let i = 0; i < 6; i++) RB("wave", M.street + 8 + i * 9.5, i % 2 ? 7.4 : -7.4);                // 大通りで 手を ふる
    for(let i = 0; i < 3; i++) RB("wave", M.lane + 6 + i * 14, i % 2 ? -6.8 : 6.8);                    // 二つめの 通り
    { const sp = M.plaza + 30, a = WX.plaza; const pr = (ang, d) => ({x: a.x + Math.cos(ang) * d, z: a.z + Math.sin(ang) * d});
      const p1 = pr(0, 2.5), p2 = pr(Math.PI, 2.5), p3 = pr(Math.PI * .5, 3.1);
      WX.rab.push({kind: "pound", x: p1.x, z: p1.z, y: GY, yaw: Math.atan2(a.x - p1.x, a.z - p1.z), ph: 0, mi: 1, side: 1});
      WX.rab.push({kind: "turn", x: p2.x, z: p2.z, y: GY, yaw: Math.atan2(a.x - p2.x, a.z - p2.z), ph: 1.4, mi: 3});
      WX.rab.push({kind: "clap", x: p3.x, z: p3.z, y: GY, yaw: Math.atan2(a.x - p3.x, a.z - p3.z), ph: .7, mi: 5});
      for(let i = 0; i < 3; i++){ const an = i / 3 * TAU + .5, p4 = pr(an, 5.2); WX.rab.push({kind: "hop", x: p4.x, z: p4.z, y: GY, yaw: an + Math.PI / 2, ph: i * 2.1, mi: i + 2, cx: a.x, cz: a.z, an}); }
      const st = (q, k2) => { const b = at(sp + (q - 1) * 20, q === 1 ? 18.9 : -17.9, 0); void k2; return b; };
      for(let q = 0; q < 3; q++){ const b = st(q), ry = Math.atan2(frameP(sp).x - b.x, frameP(sp).z - b.z); WX.rab.push({kind: "serve", x: b.x, z: b.z, y: GY, yaw: ry, ph: q * 1.7, mi: (q * 2 + 2) % 6}); }
      const tc = at(sp, -22, 0); WX.rab.push({kind: "sleep", x: tc.x + 6, z: tc.z + 3, y: GY, yaw: 1, ph: 0, mi: 4}); }
    RB("wave", M.pier + 8, -5.8); RB("wave", M.pier + 8, 5.8, {mi: 3}); RB("wave", M.pier + 26, -5.8, {mi: 5});
    { const pe = at(M.pier + 30, 3.6, 0), look = frameP(M.pier + 14); WX.rab.push({kind: "elder", x: pe.x, z: pe.z, y: GY - .3, yaw: Math.atan2(look.x - pe.x, look.z - pe.z), ph: 0, mi: 6}); }
    for(let i = 0; i < 3; i++){ const s0 = M.lane + 6 + i * 11, a = at(s0, -9.5, 0); WX.rab.push({kind: "walk", x: a.x, z: a.z, y: GY, yaw: 0, ph: i * 2.3, mi: (i * 2 + 3) % 6, s0: s0 + i * 6, k: -9.5 - (i % 2) * 2.2, dir: i % 2 ? 1 : -1}); }
    WX.moon = {az: frameP(M.street).yaw + .38, el: .3}; WX.earth = {az: frameP(M.pier).yaw - .5, el: .32};   // 画面の みぎは「方位が へる ほう」（このエンジンは x が ひだり）
}

export function dynWheelx(g, D, R, T){
    const cam = R.camOut; if(!cam || !WX.P) return; const ex = cam.eye[0], ey = cam.eye[1], ez = cam.eye[2], M = R.A.track.marks, P = WX.P, cs = R.S ? R.S.s : 0;
    // ほしぞら（ゆっくり またたく）＋ 光の ちり
    { const k = sst((cs - M.cloud - 100) / 80); if(k > 0) for(let i = 0; i < 96; i++){ const az = i * 2.399 + .3, el = .1 + ((i * 37) % 100) / 100 * 1.3, d = 420, big = i % 6 === 0, w = (big ? 11 : 4.6 + (i % 4) * 1.5) * k, tw = .62 + .28 * Math.sin(T * .6 + i * 1.7);
        D.push({s: big ? "star" : "glow", x: ex + Math.cos(el) * Math.sin(az) * d, y: ey + Math.sin(el) * d, z: ez + Math.cos(el) * Math.cos(az) * d, w, h: w, c: i % 3 ? [.88, .92, 1] : [1, .92, .78], a: tw}); } }
    for(let i = 0; i < 22; i++){ const u = (T * .05 + i * .29) % 1, an = i * 2.39, rr = 4 + (i % 8) * 2.6; D.push({s: "glow", x: ex + Math.cos(an) * rr + Math.sin(cam.yaw) * (u - .5) * 30, y: ey - 2 + ((i * 7) % 12) * 1.0 + Math.sin(T * .5 + i) * .5, z: ez + Math.sin(an) * rr + Math.cos(cam.yaw) * (u - .5) * 30, w: .38, h: .38, c: [1, .95, .75], a: .32 + .2 * Math.sin(T * .8 + i)}); }
    // 雲の なかの もや（のぼっている あいだ だけ：ゆっくり ながれる やわらかい 白）
    { const mk2 = sst(cs / 30) * (1 - sst((cs - (M.cloud + 130)) / 60)); if(mk2 > .01) for(let i = 0; i < 26; i++){ const s1 = 8 + i * 7.5, f = frameAt(P, clamp(s1, 0, P.total - 3)), kk = (i % 2 ? -1 : 1) * (12 + (i * 13 % 34)), x = f.x + f.c * kk + Math.sin(T * .07 + i) * 5, z = f.z - f.n * kk + Math.cos(T * .06 + i * 1.3) * 5, y = f.y + ((i * 7) % 5 - 2) * 7;
        if(Math.hypot(x - ex, z - ez) > 170) continue; D.push({s: "glow", x, y, z, w: 46 + (i * 17 % 44), h: 30 + (i * 11 % 26), c: [.8, .83, 1], a: .1 * mk2}); } }
    // 地平線の ほのかな もや（雲の 海の うえに でたあと：すこし むらさきの 光）
    { const hz = sst((cs - M.cloud - 80) / 90); if(hz > .01) for(let i = 0; i < 8; i++){ const az = i / 8 * TAU + .3; D.push({s: "glow", x: ex + Math.sin(az) * 760, y: ey - 6 + (i % 2) * 10, z: ez + Math.cos(az) * 760, w: 1200, h: 300, c: [.3, .26, .6], a: .3 * hz}); } }
    // 月と 地球（かなたの 空に はりついた 大きな もの）
    { const A = WX.moon, e = A.el, d = 520, r = 100, hk = sst((cs - M.cloud - 100) / 90); if(hk > .001){ const dx = Math.cos(e) * Math.sin(A.az), dy = Math.sin(e), dz = Math.cos(e) * Math.cos(A.az), x = ex + dx * d, y = ey + dy * d, z = ez + dz * d;
        D.push({m: "wxMoon", x, y, z, sx: r, sy: r, sz: r, yaw: T * .004});
        D.push({s: "glow", x: x - dx * (r + 14), y: y - dy * (r + 14), z: z - dz * (r + 14), w: r * 2.4, h: r * 2.4, c: [1, .94, .74], a: .5 * hk});
        D.push({s: "glow", x: x - dx * (r + 24), y: y - dy * (r + 24), z: z - dz * (r + 24), w: r * 5, h: r * 5, c: [1, .9, .7], a: .2 * hk});
        D.push({s: "glow", x: x - dx * (r + 34), y: y - dy * (r + 34), z: z - dz * (r + 34), w: r * 9, h: r * 9, c: [.9, .85, .8], a: .07 * hk}); } }
    { const k = sst((cs - M.plaza - 40) / 130), A = WX.earth; if(k > .01){ const e = lerp(-.04, A.el, k), d = 520, r = 66, dx = Math.cos(e) * Math.sin(A.az), dy = Math.sin(e), dz = Math.cos(e) * Math.cos(A.az), x = ex + dx * d, y = ey + dy * d, z = ez + dz * d;
        D.push({m: "wxEarth", x, y, z, sx: r, sy: r, sz: r, yaw: T * .03});
        D.push({s: "glow", x: x - dx * 80, y: y - dy * 80, z: z - dz * 80, w: r * 2.6, h: r * 2.6, c: [.45, .65, 1], a: .2 * k});
        D.push({s: "glow", x: x - dx * 90, y: y - dy * 90, z: z - dz * 90, w: r * 5, h: r * 5, c: [.4, .55, 1], a: .08 * k}); } }
    // そらの ちょうちん（村から ふわふわ のぼる）
    if(cs > M.moon + 60){ const I = WX.isl; for(let i = 0; i < 20; i++){ const u = (T * .045 + i * .2) % 1, an = i * 2.4, rr = 8 + (i * 13 % 70), x = I.x + Math.cos(an) * rr + Math.sin(T * .3 + i) * 3, z = I.z + Math.sin(an) * rr + Math.cos(T * .27 + i) * 3, y = 90 + u * 90, fa = Math.sin(u * Math.PI);
        D.push({m: "wxLamp", x, y, z, yaw: T * .2 + i, sx: .9, sy: .9, sz: .9}); D.push({s: "glow", x, y, z, w: 2.6, h: 2.6, c: [1, .7, .35], a: .5 * fa}); } }
    // ウサギ
    if(cs > M.gate - 70){
        for(const b of WX.rab){ if(Math.abs(b.x - ex) > 110 || Math.abs(b.z - ez) > 110) continue; const t = T + b.ph; let x = b.x, y = b.y, z = b.z, yaw = b.yaw, lean = 0, armL = 0, armR = 0, armYaw = 0, big = 1;
            if(b.kind === "wave"){ y += Math.max(0, Math.sin(t * 2.2)) * .04; armR = -2.5; armYaw = Math.sin(t * 5.2) * .5; armL = -.1 + Math.sin(t * 1.1) * .08; }
            else if(b.kind === "pound"){ const k = (t * .85) % 1, up = k < .62 ? sst(k / .62) : 1 - sst((k - .62) / .1), hit = k >= .62 && k < .72; armR = armL = -1.5 - up * 1.0; lean = (1 - up) * .12; y += hit ? -.03 : 0; b.hitK = hit ? 1 : 0; b.up = up; }
            else if(b.kind === "turn"){ const k = (t * .85 + .5) % 1; armR = -.4 - Math.max(0, Math.sin(k * TAU)) * 1.0; armL = -.2; lean = .14; }
            else if(b.kind === "clap"){ const c = Math.abs(Math.sin(t * 3.2)); armR = armL = -1.5 - c * .6; y += c * .04; }
            else if(b.kind === "hop"){ const an = b.an + t * .55; x = b.cx + Math.cos(an) * 5.2; z = b.cz + Math.sin(an) * 5.2; yaw = an + Math.PI / 2 + Math.PI; y += Math.abs(Math.sin(t * 4.2)) * .45; armR = armL = -.6 - Math.abs(Math.sin(t * 4.2)) * .8; }
            else if(b.kind === "serve"){ armR = -.6 - Math.max(0, Math.sin(t * 1.6)) * .7; armL = -.2; y += Math.max(0, Math.sin(t * 1.6)) * .02; }
            else if(b.kind === "sleep"){ y += .42; lean = -Math.PI / 2 * .94; yaw = b.yaw; armL = armR = .1; big = 1 + Math.sin(t * .8) * .03; }
            else if(b.kind === "elder"){ armR = -.2 + Math.sin(t * .9) * .08; armL = -1.9 + Math.sin(t * 2.0) * .12; armYaw = Math.sin(t * 2.0) * .2; big = 1.18; }
            else if(b.kind === "walk"){ const s1 = b.s0 + b.dir * ((t * .9) % 30 - 15), f = frameAt(P, clamp(s1, 0, P.total - 3)); x = f.x + f.c * b.k; z = f.z - f.n * b.k; yaw = f.yaw + (b.dir > 0 ? 0 : Math.PI); y += Math.abs(Math.sin(t * 3.0)) * .09; armR = Math.sin(t * 3.0) * .5; armL = -Math.sin(t * 3.0) * .5; }
            if(Math.abs(x - ex) > 110 || Math.abs(z - ez) > 110) continue;
            const mid = "wxU" + b.mi, sc = b.kind === "elder" ? 1.16 : 1;
            if(b.kind === "elder"){ D.push({m: "wxElder", x, y, z, yaw, sx: sc, sy: sc, sz: sc}); } else D.push({m: mid, x, y, z, yaw, rx: lean, sx: big, sy: big, sz: big});
            const sy2 = Math.sin(yaw), cy2 = Math.cos(yaw), sh = 1.05 * sc * (b.kind === "sleep" ? .5 : 1), side = .42 * sc;
            if(b.kind !== "sleep") for(const sd2 of [-1, 1]){ const ang = sd2 < 0 ? armL : armR; D.push({m: "wxArm", x: x + cy2 * sd2 * side, y: y + sh, z: z - sy2 * sd2 * side, yaw: yaw + (sd2 > 0 ? armYaw : 0), rx: ang, sx: sc, sy: sc, sz: sc}); }
            if(b.kind === "pound"){ const up = b.up || 0; D.push({m: "wxKine", x: x + sy2 * .6, y: y + .75 + (1 - up) * .15, z: z + cy2 * .6, yaw: yaw, rx: -.5 + (1 - up) * 2.1}); }
        }
        // もちつきの おと（うすの そばを とおる あいだ、ぺったん の 光の つぶ）
        const pl = WX.plaza; if(pl && Math.hypot(pl.x - ex, pl.z - ez) < 50){ const k = (T * .85) % 1; if(k > .62 && k < .78){ const u = (k - .62) / .16; for(let i = 0; i < 7; i++){ const a = i / 7 * TAU; D.push({s: "glow", x: pl.x + Math.cos(a) * (.8 + u * 1.4), y: GY + 1.7 + u * .8, z: pl.z + Math.sin(a) * (.8 + u * 1.4), w: .5, h: .5, c: [1, 1, .9], a: (1 - u) * .7}); } } }
    }
}
