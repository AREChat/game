// ===== ふしぎサファリ つづき「夕日の 大移動」の ステージ（2026-12-23 追加）=====
//  汽車と ならんで 動物の 大群が 走る：しまうま → きりん → ぞう → 川わたり → ピンクの 鳥の 大群 → 丘の 上で みんな 集合。
//  「群れの 大きさ・地ひびき・土ぼこり」で 見せる。虫は 出さない（夜の 水場は 使わない＝夕日の 草原）。
import {MG_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const MG = {P: null};
const at = (s, lat) => { const L = MG.P.total - .1, c = clamp(s, 0, L), f = frameAt(MG.P, c), e = s - c; return {x: f.x + Math.sin(f.yaw) * e + Math.cos(f.yaw) * lat, z: f.z + Math.cos(f.yaw) * e - Math.sin(f.yaw) * lat, yaw: f.yaw}; };

export function buildMigra(K){
    const {mk, h} = K, {model, box, cyl, sph} = h;
    let sd = 4417021; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("migra", {tex: "puff", glowTint: [1, 1, 1, 1]}), S = L.solid;
    MG.P = trackPath(MG_TR); const T = MG.P.total, M = MG_TR.marks;
    const O = MG.P.at(0), ox = O[0], oz = O[2];
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 12, rings: 8}, o || {}));
    const legs = (Q, c, dx, dz, h2, r) => { for(const x of [-dx, dx]) for(const z of [-dz, dz]) cyl(Q, x, 0, z, r, r * .8, h2, c, 6); };
    { const Q = model("mgZebra").prims; SPH(Q, 0, 1.25, 0, .62, "#f4f0ea", {sz: 1.6, sy: .9}); for(const z of [-.6, -.25, .1, .45]) SPH(Q, 0, 1.25, z, .63, "#2c2630", {sz: .12, sy: .92}); legs(Q, "#e8e2da", .28, .55, 1.0, .11);
        cyl(Q, 0, 1.3, .8, .2, .3, .9, "#f4f0ea", 8); SPH(Q, 0, 2.3, 1.05, .3, "#f4f0ea", {sz: 1.4}); SPH(Q, 0, 2.2, 1.45, .18, "#3a3038"); for(const x of [-.14, .14]){ cyl(Q, x, 2.5, .95, 0, .09, .26, "#2c2630", 5); SPH(Q, x * 1.6, 2.36, 1.25, .055, "#201820"); } box(Q, 0, 1.6, .55, .08, .9, .14, "#2c2630", 0, -.25); }
    { const Q = model("mgAnte").prims; SPH(Q, 0, 1.0, 0, .42, "#d8964a", {sz: 1.7}); SPH(Q, 0, .86, 0, .36, "#fff0d8", {sz: 1.6, sy: .6}); legs(Q, "#b87830", .18, .42, .85, .07); cyl(Q, 0, 1.05, .6, .11, .17, .7, "#d8964a", 7); SPH(Q, 0, 1.85, .72, .2, "#d8964a", {sz: 1.4}); for(const x of [-.09, .09]){ cyl(Q, x, 1.95, .66, .012, .035, .55, "#5a3a20", 5); SPH(Q, x * 1.7, 1.9, .86, .04, "#201820"); } }
    { const Q = model("mgFlam").prims; SPH(Q, 0, 0, 0, .3, "#ff8ab4", {sz: 1.5, sy: .8}); cyl(Q, 0, 0, .34, .05, .07, .55, "#ff8ab4", 6); SPH(Q, 0, .6, .4, .12, "#ff8ab4"); box(Q, 0, .52, .55, .07, .07, .2, "#3a2a30"); cyl(Q, 0, -.55, -.3, .02, .02, .5, "#e0607a", 4); }
    { const Q = model("mgWing").prims; box(Q, .55, 0, 0, 1.0, .07, .46, "#ffaac8"); box(Q, 1.12, 0, -.05, .3, .06, .3, "#e8508a"); }
    // ---- 大地：こがね色の 草原（川の ところは 水）----
    box(S, ox, -2.6, oz + T / 2, 900, 1, T + 700, "#c89a4a");
    const r0 = M.river + 10, r1 = M.river + 100; for(let s = r0; s < r1; s += 8){ const p = at(s, 0); box(S, p.x, -1.6, p.z, 260, .08, 9, "#4aa0c8", p.yaw); }
    // せんろ
    for(let s = 0, i = 0; s < T; s += 2.4, i++){ const p = at(s, 0); box(S, p.x, -.55, p.z, 2.2, .14, .55, "#6a4428", p.yaw); for(const sx of [-.7, .7]){ const q = at(s + 1.2, sx); box(S, q.x, -.44, q.z, .14, .16, 2.45, "#8a7870", q.yaw); } if(s > r0 && s < r1 && i % 3 === 0){ box(S, p.x, -1.7, p.z, 2.6, 1.2, .4, "#7a5434", p.yaw); } }
    // 草むらと アカシア、遠くの 山
    for(let i = 0; i < 900; i++){ const s = rnd() * (T + 80), lat = (rnd() < .5 ? -1 : 1) * (2.6 + rnd() * rnd() * 46); if(s > r0 - 4 && s < r1 + 4) continue; const p = at(s, lat); cyl(S, p.x, -1.6, p.z, 0, .16 + rnd() * .2, .35 + rnd() * .5, i % 3 ? "#e0b850" : "#a8902c", 5); }
    for(let i = 0; i < 46; i++){ const p = at(rnd() * (T + 60), (i % 2 ? 1 : -1) * (24 + rnd() * 50)), hh = 3.6 + rnd() * 2.6; cyl(S, p.x, -1.6, p.z, .2, .4, hh, "#6a4428", 7); SPH(S, p.x, -1.6 + hh + .4, p.z, 2.4 + rnd() * 1.6, i % 3 ? "#6a8a30" : "#8a9a3a", {sy: .3}); SPH(S, p.x + 1.4, -1.6 + hh - .2, p.z + .6, 1.4, "#7a9234", {sy: .3}); }
    for(let i = 0; i < 26; i++){ const p = at(i * (T + 200) / 26 - 60, (i % 2 ? 1 : -1) * (130 + rnd() * 60)); cyl(S, p.x, -2.6, p.z, 4 + rnd() * 8, 34 + rnd() * 22, 16 + rnd() * 22, i % 3 ? "#a86a5a" : "#8a5a68", 7); }
    // 終点の 丘と 見はらし台
    { const p = at(T + 14, 0); SPH(S, p.x, -6, p.z + 8, 14, "#b88a3c", {sy: .42, seg: 24, rings: 14}); const q = at(T + 4, -6); cyl(S, q.x, -1.6, q.z, .12, .12, 4.2, "#6a4428", 6); box(S, q.x, 2.0, q.z, 1.8, .8, .14, "#d84a3a"); box(S, q.x, 2.6, q.z, 1.8, .14, .16, "#ffd24a"); }
    void sph;
}

export function dynMigra(g, D, R, T){
    const cam = R.camOut; if(!cam || !MG.P) return; const M = R.A.track.marks, cs = R.S ? R.S.s : 0, total = MG.P.total;
    const glow = (x, y, z, w, hh, c, a) => D.push({s: "glow", x, y, z, w, h: hh, c, a});
    // 群れ：汽車より 少し はやく 走り、うしろから 前へ 追いぬいていく。区間の はじめと おわりは 横から 寄ってきて、横へ はなれていく（きゅうに 出たり 消えたり しない）
    const herd = (m, from, to, n, lats, rel, sc, hop, freq, dust, gy) => { const k = sst((cs - from + 45) / 30) * (1 - sst((cs - to + 10) / 30)); if(cs < from - 46 || cs > to + 22) return;
        for(const side of [-1, 1]) for(let i = 0; i < n; i++){ const off = ((i * 112 / n + (side > 0 ? 3.5 : 0) + T * rel) % 112) - 14 + (i % 3) * 1.6, veer = sst((cs + off - total + 66) / 16) * 8, lat = side * (lats[i % lats.length] + (1 - k) * 90 + veer), p = at(cs + off, lat), ph = T * freq + i * 1.7 + side;   // veer：丘の 手前では 外へ よける（むかえる 動物・丘の 上の 集合を すりぬけない ように）
            const inRiver = cs + off > M.river + 10 && cs + off < M.river + 100, y = (gy === undefined ? -1.6 : gy) + Math.abs(Math.sin(ph)) * hop - (inRiver ? .35 : 0);
            if(k < .03) continue; D.push({m, x: p.x, y, z: p.z, yaw: p.yaw, rx: Math.sin(ph * 2) * .06, sx: sc, sy: sc, sz: sc});
            if(dust && off < 60) for(let j = 0; j < 3; j++){ const u = (T * 1.4 + j / 3 + i * .31) % 1, q = at(cs + off - .8 - u * 3.2, lat + Math.sin(i * 3 + j) * .7); glow(q.x, -1.25 + u * 1.2 + (inRiver ? .2 : 0), q.z, .8 + u * 2.2 * dust, .6 + u * 1.4 * dust, inRiver ? [.75, .92, 1] : [.9, .66, .4], (inRiver ? .5 : .34) * (1 - u)); } } };
    herd("mgAnte", M.plain, M.zebra + 30, 9, [7, 11, 16], 2.6, 1.0, .7, 7, .5);
    herd("mgZebra", M.zebra, M.giraffe + 40, 18, [5, 8, 11.5], 2.0, 1.0, .35, 9, 1);
    herd("sf_giraffe", M.giraffe, M.elephant + 20, 7, [7.5, 13], 1.3, 1.0, .22, 4.4, .7);
    herd("sf_elephant", M.elephant, M.river + 30, 5, [8, 14], .8, 1.25, .14, 3.2, 1.5);
    herd("mgZebra", M.river - 10, M.river + 110, 10, [6, 10], 1.4, 1.0, .5, 8, 1);
    herd("mgAnte", M.flock + 10, M.hill, 9, [6, 10, 16], 2.2, 1.0, .7, 7, .5);
    herd("mgZebra", M.flock + 30, M.hill + 10, 9, [13, 19], 1.6, 1.0, .35, 9, .8);
    // 丘へ 向かう 道（この あたりが がらんと していたので 2026-12-25 に 追加）：みんなが 丘を めざして いっしょに 走る
    herd("mgZebra", M.hill + 16, M.hill + 62, 8, [5.6, 9.5], 1.5, 1.0, .32, 8.5, .8);
    herd("sf_giraffe", M.hill + 22, M.hill + 64, 4, [9, 15], 1.0, .9, .18, 4, .5);
    herd("sf_elephant", M.hill + 30, M.hill + 66, 2, [13.5], .6, 1.05, .12, 3, 1.2);
    herd("mgAnte", M.hill + 10, M.hill + 68, 7, [6.4, 11], 2.4, .95, .8, 7.4, .5);
    // 川の かば
    for(let i = 0; i < 8; i++){ const s = M.river + 22 + i * 10; if(Math.abs(s - cs) > 110) continue; const p = at(s, (i % 2 ? 1 : -1) * (15 + (i % 3) * 3)); D.push({m: i % 4 === 1 ? "sf_hippoO" : "sf_hippo", x: p.x, y: -2.0 + Math.sin(T * 1.1 + i) * .15, z: p.z, yaw: p.yaw + (i % 2 ? -1.2 : 1.2), sx: 1.1, sy: 1.1, sz: 1.1}); }
    // ピンクの 鳥の 大群：水べから いっせいに 飛びたつ
    { const k0 = sst((cs - M.flock + 30) / 80); if(cs > M.flock - 110 && cs < M.hill + 40) for(let i = 0; i < 46; i++){ const k = sst(k0 * 1.5 - (i % 10) * .05), side = i % 2 ? 1 : -1, s = M.flock + 24 + (i * 37 % 100) + k * 26, lat = side * (5 + (i * 13 % 17) - k * (i % 5)), p = at(s, lat), y = -.9 + k * (3.5 + (i * 7 % 11) * .75) + Math.sin(T * 1.6 + i) * .3 * k, f = Math.sin(T * 9 + i) * .75 * Math.min(1, k * 3);
            const yaw = p.yaw + side * .3 * k; D.push({m: "mgFlam", x: p.x, y, z: p.z, yaw, sx: 1.1, sy: 1.1, sz: 1.1}); if(k > .02) for(const w of [-1, 1]) D.push({m: "mgWing", x: p.x, y, z: p.z, yaw, rx: -.55, rz: w > 0 ? f : -f + Math.PI, sx: 1.25, sy: 1.6, sz: 1.5}); } }
    // 丘の 上：ライオンの 親子と、まわりに みんな
    if(cs > M.hill - 90){ const P = at(total + 14, 0), face = (x, z) => Math.atan2(cam.eye[0] - x, cam.eye[2] - z);
        const put = (m, lat, ds, y, sc, bob) => { const p = at(total + ds, lat); D.push({m, x: p.x, y: y + (bob ? Math.abs(Math.sin(T * 3 + lat)) * bob : 0), z: p.z, yaw: face(p.x, p.z), sx: sc, sy: sc, sz: sc}); };
        // 丘の 手前の 道の りょうがわで むかえる 動物（2026-12-25）
        for(const [ds, lat, m, sc, bob] of [[-48, -7.4, "mgZebra", 1.05, .12], [-43, 8, "mgAnte", 1.1, .3], [-38, -9.6, "sf_giraffe", .95, 0], [-33, 6.8, "mgZebra", 1.0, .1], [-28, -6.8, "mgAnte", 1.0, .35], [-23, 9.8, "sf_elephant", .9, 0], [-18, -8.4, "mgZebra", .85, .1], [-14, 6.6, "sf_giraffe", .75, 0], [-9, -6.6, "mgAnte", .9, .3], [-5, 7.2, "mgZebra", .9, .15]]) put(m, lat, ds, -1.6, sc, bob);
        put("sf_lion", 0, 17, -.2, 1.5); put("sf_cub", 2.2, 14, -.4, 1.5, .25); put("sf_cub", -2.4, 14.5, -.5, 1.3, .3);
        put("sf_giraffe", -8, 18, -1.6, 1.15); put("sf_giraffe", 10.5, 22, -1.6, .95); put("sf_elephant", 8, 15, -1.6, 1.2); put("mgZebra", -6, 10, -1.6, 1.1, .12); put("mgZebra", -10, 13, -1.6, 1.0, .1); put("mgAnte", 6.5, 9, -1.6, 1.1, .3); put("mgAnte", 11, 12, -1.6, 1.0, .25); void P; }
    // 夕日と うす雲（いつも 前の 低い 空）
    { const f = at(total, 0), a = f.yaw, x = cam.eye[0] + Math.sin(a) * 330 - Math.cos(a) * 45, z = cam.eye[2] + Math.cos(a) * 330 + Math.sin(a) * 45; glow(x, 38, z, 190, 190, [1, .55, .2], .42); glow(x, 38, z, 62, 62, [1, .9, .55], .95);
        for(let i = 0; i < 9; i++) glow(x + Math.sin(i * 2.4) * 190, 44 + (i % 3) * 22, z + 30, 110 - i * 5, 12, [1, .72, .55], .25); }
    // 遠くの 鳥の 群れ
    for(let i = 0; i < 22; i++){ const u = (T * .012 + i * .045) % 1, p = at(cs + 120 + (i % 5) * 9, 60 - u * 120); const y = 16 + (i % 7) * 1.6 + Math.sin(T + i), f = .35 + Math.sin(T * 6 + i) * .4; for(const w of [-1, 1]) D.push({m: "mgWing", x: p.x, y, z: p.z, yaw: p.yaw, rz: w > 0 ? f : -f + Math.PI, sx: .8, sy: .8, sz: .8}); }
}
