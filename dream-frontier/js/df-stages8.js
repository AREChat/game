// ===== クリスタル・マインコースター つづき「水晶の 万華鏡」の ステージ（2026-12-23 追加）=====
//  光の プリズム → 花の 万華鏡 → 鏡の 回廊（トロッコが いくつも 映る）→ 雪の 万華鏡 → 逆さ水晶の 湖（上下が 鏡あわせ）→ 宝石の 心臓。
//  「映る・分かれる・重なる」鏡の ふしぎ。点滅・ぴかっ・暗くなる 場面は つくらない（色は ゆっくり うつろうだけ）。
import {KZ_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const KZ = {P: null};
const PAL = ["#ff8ab8", "#ffc860", "#f8f088", "#80e8a8", "#70d0f8", "#8898ff", "#c888ff", "#f4f4ff"];
const RGB = [[1, .55, .72], [1, .78, .38], [.97, .94, .55], [.5, .91, .66], [.44, .82, .97], [.55, .62, 1], [.78, .55, 1], [.95, .95, 1]];
const BOW = [[1, .12, .16], [1, .5, .04], [.95, .85, .05], [.08, .85, .25], [.05, .6, 1], [.18, .22, 1], [.68, .14, 1]];   // プリズムの 7色（かさねても 白く とばない こい色）

export function buildKaleido(K){
    const {mk, h} = K, {model, box, cyl, sph} = h;
    let sd = 7740311; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("kaleido", {tex: "puff", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow, tr = KZ_TR, M = tr.marks;
    const P = trackPath(tr), T = P.total; KZ.P = P;
    const O = P.at(0), ox = O[0], oz = O[2], CY = 2.6;
    // かけら（上下の とがった 水晶）・宝石・映った トロッコ
    PAL.forEach((c, i) => { const m = model("kzShard" + i); cyl(m.prims, 0, 0, 0, 0, .42, 1.3, c, 6); cyl(m.prims, 0, -.7, 0, .42, 0, .7, c, 6); });
    PAL.forEach((c, i) => { const m = model("kzGem" + i); cyl(m.prims, 0, 0, 0, 0, 1, .9, c, 8); cyl(m.prims, 0, -1.3, 0, 1, 0, 1.3, c, 8); });
    [["#b87838", "#e8c070", "#ffe8a0"], ["#6a5a78", "#9888a8", "#c8c0e8"], ["#3c3a68", "#54508a", "#8890c8"]].forEach((c, i) => { const m = model("kzCart" + i), Q = m.prims;
        box(Q, 0, .25, 0, 1.5, .75, 2.1, c[0]); box(Q, 0, 1.0, 0, 1.66, .14, 2.26, c[1]); for(const x of [-.6, .6]) for(const z of [-.65, .65]) cyl(Q, x, 0, z, .24, .24, .3, "#303040", 10);
        cyl(Q, 0, 1.1, .8, .04, .04, .8, c[1], 6); sph(Q, 0, 1.95, .8, .2, c[2]); });
    // ---- レール ----
    for(let s = 0, i = 0; s < T - 1; s += 2, i++){ const f = frameAt(P, s); for(const sx of [-1, 1]) box(S, f.x + sx * .62, -.42, f.z, .14, .18, 2.05, "#b8c0e0", f.yaw); box(S, f.x, -.58, f.z, 2.1, .16, .5, "#4a3a6a", f.yaw);
        if(i % 4 === 0) for(const sx of [-1, 1]) SPHs(GL, f.x + sx * 1.3, -.3, f.z, .16, i % 8 ? "#305878" : "#604878"); }
    function SPHs(Q, x, y, z, r, c){ Q.push({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 6, rings: 4}); }
    // ---- 八角の 鏡の 通路（2色の 深い 鏡板と、ほそい 光の ふち）----
    const oct = (z, R, len, c1, c2, keep) => { const side = 2 * R * Math.sin(Math.PI / 8), Rv = R;
        for(let j = 0; j < 8; j++){ const a = (j - .5) / 8 * TAU; if(keep && !keep(j)) continue; const x = ox + Math.cos(a) * Rv, y = CY + Math.sin(a) * Rv;
            box(S, x, y, z, .35, side, len, j % 2 ? c1 : c2, 0, 0, TAU / 16 + a); box(S, x, y, z - len / 2, .5, side, .14, "#8ab0e0", 0, 0, TAU / 16 + a); } };
    const span = (a, b, fn) => { for(let s = a, i = 0; s < b - 1; s += 6, i++) fn(oz + s + 3, i, s); };
    span(0, M.mirror, (z, i) => oct(z, 12, 5.8, i % 2 ? "#20285a" : "#2a2058", i % 2 ? "#1a3860" : "#342a68"));
    span(M.mirror, M.snow, (z, i) => oct(z, 12, 5.8, "#283468", "#202a58", (j) => j === 2 || j === 3 || j === 6 || j === 7));   // 鏡の 回廊：左右を あける
    span(M.snow, M.upside, (z, i) => oct(z, 12, 5.8, i % 2 ? "#1c3864" : "#243070", i % 2 ? "#2c4878" : "#1a2850"));
    span(M.gem, T, (z, i) => oct(z, 14, 5.8, i % 2 ? "#3a2a68" : "#2a2058", i % 2 ? "#54386a" : "#24305c"));
    // 鏡の 回廊：金の 鏡わくが ならぶ
    for(let s = M.mirror + 2; s < M.snow - 2; s += 9){ for(const sx of [-1, 1]){ const x = ox + sx * 6.4; box(S, x, -1.2, oz + s, .28, 7.4, .28, "#d8b058"); box(S, x, 6.2, oz + s + 4.5, .28, .28, 9.2, "#d8b058"); box(S, x, -1.3, oz + s + 4.5, .28, .28, 9.2, "#d8b058"); SPHs(GL, x, 6.3, oz + s, .34, "#806830"); } }
    // 逆さ水晶の 湖：水面（y=-1.6）を はさんで、水晶が 上下 まったく おなじ 形
    for(let i = 0; i < 90; i++){ const s = M.upside + rnd() * (M.gem - M.upside - 4), sx = i % 2 ? 1 : -1, x = ox + sx * (5 + rnd() * 22), z = oz + s, hh = 2 + rnd() * 9, r = .5 + rnd() * 1.4, c = PAL[(i * 3) % 8];
        const dk = "#" + [1, 3, 5].map((q) => Math.round(parseInt(c.slice(q, q + 2), 16) * .55).toString(16).padStart(2, "0")).join("");
        cyl(S, x, -1.6, z, 0, r, hh, c, 6); cyl(S, x, -1.6 - hh, z, r, 0, hh, dk, 6); SPHs(GL, x, -1.6 + hh, z, .3, "#506078"); }
    for(let s = M.upside; s < M.gem; s += 7) for(const x of [-18, -12, -6, 6, 12, 18]) SPHs(GL, ox + x, -1.6, oz + s + (x % 12 ? 3.5 : 0), .2, "#284860");
    // 終点：宝石の 心臓の 台座
    { const z = oz + T + 16; cyl(S, ox, -3, z, 5, 7, 2.2, "#3a2a68", 8); cyl(S, ox, -.8, z, 3.4, 4.6, .6, "#d8b058", 8); for(let j = 0; j < 8; j++){ const a = (j + .5) / 8 * TAU; cyl(S, ox + Math.cos(a) * 9, -3, z + Math.sin(a) * 5, 0, .9, 5 + (j % 2) * 3, PAL[j], 6); } }
    void box;
}

export function dynKaleido(g, D, R, T){
    const cam = R.camOut; if(!cam || !KZ.P) return; const ez = cam.eye[2], M = R.A.track.marks, cs = R.S ? R.S.s : 0;
    const O = KZ.P.at(0), ox = O[0], oz = O[2], CY = 2.6, total = KZ.P.total;
    const shard = (n, i, x, y, z, sc, rz) => D.push({m: n + (i & 7), x, y, z, sx: sc, sy: sc, sz: sc, rz});
    // ---- プリズム：白い 光が 入って、7色に 分かれて ひろがる ----
    { const z = oz + M.prism + 70; if(Math.abs(z - ez) < 150){ const px = ox, py = 7.2; const k = sst((cs - M.prism + 10) / 55);
        D.push({m: "kzGem7", x: px, y: py, z, sx: 2.2, sy: 2.2, sz: 2.2, yaw: T * .25});
        const wa = .4 * Math.max(0, Math.min(1, (z - ez - 6) / 24));   /* 2026-12-24：白い 光は 近づくと うすれる（すぐ そばを 通る とき 画面の 一部が まっ白に なった） */ if(wa > .02) for(let j = 0; j < 30; j++){ const u = j / 29; D.push({s: "glow", x: ox + 11 - u * 11, y: 3.4 + u * 3.8, z, w: 1.3, h: 1.3, c: [1, .95, .86], a: wa}); }
        for(let c = 0; c < 7; c++) for(let j = 4; j < 46; j += 2){ const u = j / 45; if(u > k) break; const zz = z - u * 7, a = .32 * Math.max(0, Math.min(1, (zz - ez - 3) / 14)); if(a > .02) D.push({s: "glow", x: px - u * (4 + c * 1.25), y: py - u * (c * 1.35 - 1.2), z: zz, w: .45 + u * 1.7, h: .45 + u * 1.7, c: BOW[c], a}); } } }   /* 2026-12-24：根もとで 7色が かさなって まっ白の かたまりに ならない ように（小さく・うすく・近くでは きえる） */
    // ---- 万華鏡：8つに 分かれた 左右対称の かけらが、ゆっくり まわる ----
    const room = (a, b, snow) => { for(let s = a + 12, i = 0; s < b - 6; s += 13, i++){ const z = oz + s; if(z < ez - 8 || z > ez + 95) continue; const dirn = i % 2 ? 1 : -1, base = T * .11 * dirn + i * .4;
        for(let k = 0; k < 8; k++){ const th = k / 8 * TAU + base, phi = .2 + .09 * Math.sin(T * .23 + i);
            if(snow){ for(let j = 0; j < 4; j++){ const r = 3.6 + j * 1.9, x = ox + Math.cos(th) * r, y = CY + Math.sin(th) * r; shard("kzShard", j % 2 ? 7 : 4, x, y, z, .62, th - Math.PI / 2);
                    if(j === 1 || j === 2) for(const m of [-1, 1]){ const t2 = th + m * .24, r2 = r + .9; shard("kzShard", 7, ox + Math.cos(t2) * r2, CY + Math.sin(t2) * r2, z, .42, th + m * .8 - Math.PI / 2); } } }
            else { for(const m of [-1, 1]){ const t2 = th + m * phi; shard("kzShard", i + (m > 0 ? 0 : 0), ox + Math.cos(t2) * 8.2, CY + Math.sin(t2) * 8.2, z, 1.35, t2 + Math.PI / 2); shard("kzShard", i + 3, ox + Math.cos(t2 + m * .12) * 5.6, CY + Math.sin(t2 + m * .12) * 5.6, z + .6, .72, t2 + m * 1.1); }
                shard("kzGem", i + 5, ox + Math.cos(th) * 9.6, CY + Math.sin(th) * 9.6, z, .7, th); } }
        D.push({s: "glow", x: ox, y: CY, z: z + 4, w: 17, h: 17, c: RGB[(i + Math.floor(T * .05)) % 8], a: .1}); } };
    room(M.flower, M.mirror, false);
    room(M.snow, M.upside, true);
    // ---- 鏡の 回廊：じぶんの トロッコが 左右の 鏡の 奥へ いくつも 映る ----
    { const inH = sst((cs - M.mirror + 14) / 14) * (1 - sst((cs - M.snow + 14) / 14)); if(inH > .02) for(const sx of [-1, 1]) for(let k = 0; k < 3; k++){ const x = ox + sx * (9 + k * 7), sc = 1 - k * .08;
        for(const dz of [8, 22, 40]) D.push({m: "kzCart" + k, x, y: -.5 + Math.sin(T * 6 + dz) * .03, z: ez + dz * (1 + k * .12), sx: sc * inH, sy: sc * inH, sz: sc * inH});
        for(const dz of [8, 22, 40]) D.push({s: "glow", x, y: -.5 + 2 * sc, z: ez + dz * (1 + k * .12) + .8 * sc, w: 2.4 - k * .5, h: 2.4 - k * .5, c: [1, .85, .55], a: .55 * inH * (1 - k * .25)}); } }
    // ---- 逆さ湖：水面を はさんで 宝石が 上下 対称に 浮かぶ ----
    for(let s = M.upside + 16, i = 0; s < M.gem - 6; s += 17, i++){ const z = oz + s; if(z < ez - 8 || z > ez + 110) continue; const y = 6 + Math.sin(T * .6 + i) * 1.2, x = (i % 2 ? 1 : -1) * 6.5, sc = 1.5;
        for(const sx of [1, -1]){ D.push({m: "kzGem" + (i & 7), x: ox + x * sx, y, z, sx: sc, sy: sc, sz: sc, yaw: T * .3 * sx}); D.push({m: "kzGem" + (i & 7), x: ox + x * sx, y: -3.2 - y, z, sx: sc, sy: -sc, sz: sc, yaw: T * .3 * sx});
            D.push({s: "glow", x: ox + x * sx, y, z: z - 1, w: 6, h: 6, c: RGB[i & 7], a: .25}); D.push({s: "glow", x: ox + x * sx, y: -3.2 - y, z: z - 1, w: 6, h: 6, c: RGB[i & 7], a: .13}); } }
    // ---- 宝石の 間へ：2本の かけらの 帯が らせんを えがいて 奥へ みちびく ----
    for(let s = M.gem + 8, i = 0; s < total; s += 4.5, i++){ const z = oz + s; if(z < ez - 8 || z > ez + 100) continue; for(let arm = 0; arm < 2; arm++){ const th = i * .42 + arm * Math.PI + T * .16; shard("kzShard", i + arm * 4, ox + Math.cos(th) * 7.4, CY + Math.sin(th) * 7.4, z, .85, th - Math.PI / 2);
            D.push({s: "glow", x: ox + Math.cos(th) * 7.4, y: CY + Math.sin(th) * 7.4, z: z + .5, w: 2.6, h: 2.6, c: RGB[(i + arm * 4) & 7], a: .28}); } }
    // ---- 宝石の 心臓：大きな 宝石の まわりを 8方向の かけらが 花の ように ひらく ----
    { const z = oz + total + 16; if(z - ez < 170){ const open = sst((cs - M.gem) / 60), y = 4.4;
        D.push({m: "kzGem0", x: ox, y: y + .6, z, sx: 2.6, sy: 2.6, sz: 2.6, yaw: T * .22});
        D.push({s: "glow", x: ox, y, z: z - 3, w: 13, h: 13, c: [1, .7, .85], a: .2 + .06 * Math.sin(T * .7)});
        for(let ring = 0; ring < 3; ring++) for(let k = 0; k < 8; k++){ const th = k / 8 * TAU + T * .1 * (ring % 2 ? -1 : 1) + ring * .39, r = 3.6 + open * (1.2 + ring * 2.6);
            shard("kzShard", ring * 2 + 1, ox + Math.cos(th) * r, y + Math.sin(th) * r, z + ring * .8, .85 + ring * .2, th - Math.PI / 2); } } }
}
