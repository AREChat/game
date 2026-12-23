// ===== ムーンシップ・フライト つづき「光の くじら」の ステージ（2026-12-23 追加）=====
//  しずかな 星の海を すすむと、光る くじらが あらわれる：子くじらの ジャンプ → 大きな くじらが 並んで 泳ぐ →
//  船の 上を こえる → 光の 潮ふき → 親子の 歌（水の上に 光の 輪）→ 夜明けに 尾を ふって もぐる。生きものが 主役の 静かな 場面。
import {KJ_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const KJ = {P: null};
const at = (s, lat) => { const L = KJ.P.total - .1, c = clamp(s, 0, L), f = frameAt(KJ.P, c), e = s - c; return {x: f.x + Math.sin(f.yaw) * e + Math.cos(f.yaw) * lat, z: f.z + Math.cos(f.yaw) * e - Math.sin(f.yaw) * lat, yaw: f.yaw}; };
const SEA = -1.9;   // 水面の 高さ

export function buildKujira(K){
    const {mk, h} = K, {model, box, cyl} = h;
    let sd = 5522117; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("kujira", {tex: "puff", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow;
    KJ.P = trackPath(KJ_TR); const T = KJ.P.total, M = KJ_TR.marks;
    const O = KJ.P.at(0), ox = O[0], oz = O[2];
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 20, rings: 14}, o || {}));
    // くじら（頭が +z）：からだ・白い おなか・ひれ・尾（べつの かたち＝上下に ふる）
    { const Q = model("kjBody").prims; SPH(Q, 0, 0, .6, 2.3, "#4a78d8", {sz: 2.3, sy: .92, seg: 30, rings: 20}); SPH(Q, 0, -.55, 1.0, 2.05, "#d8ecff", {sz: 2.25, sy: .72, sx: .96, seg: 30}); SPH(Q, 0, .1, -3.6, 1.35, "#4a78d8", {sz: 2.4, sy: .8}); SPH(Q, 0, .2, -6.0, .7, "#4a78d8", {sz: 2.0, sy: .75});
        for(const sx of [-1, 1]){ SPH(Q, sx * 1.95, .05, 3.9, .27, "#ffffff"); SPH(Q, sx * 2.12, .05, 4.02, .17, "#101838"); SPH(Q, sx * 2.22, .11, 4.1, .06, "#ffffff"); SPH(Q, sx * 1.9, -.45, 3.7, .26, "#ffa8c8", {sx: .5, sy: .6}); box(Q, sx * 1.0, -.75, 5.1, .09, .09, .9, "#2c4a98", sx * .55); }
        for(let i = 0; i < 16; i++){ const u = i / 15, z = 4.2 - u * 9; SPH(Q, (i % 2 ? 1 : -1) * (.5 + .55 * Math.sin(u * 3)), 2.05 - u * u * 1.3, z, .12 + (i % 3) * .04, i % 3 ? "#c8f4ff" : "#fff6b8", {seg: 8, rings: 6}); } }
    { const Q = model("kjTail").prims; SPH(Q, 0, 0, -.5, .45, "#4a78d8", {sz: 2.2, sy: .7}); for(const sx of [-1, 1]){ SPH(Q, sx * 1.25, 0, -1.6, 1.35, "#5a8ae8", {sy: .14, sz: .55}); SPH(Q, sx * 2.3, 0, -2.0, .65, "#8ab8ff", {sy: .16, sz: .5}); } }
    { const Q = model("kjFin").prims; SPH(Q, 1.5, 0, -.3, 1.6, "#5a8ae8", {sy: .13, sz: .42}); SPH(Q, 2.8, 0, -.6, .7, "#8ab8ff", {sy: .16, sz: .45}); }
    for(const [n, c] of [["kjDropA", "#8ae8ff"], ["kjDropB", "#fff0a8"], ["kjDropC", "#ffb8e0"]]) SPH(model(n).prims, 0, 0, 0, .2, c, {seg: 8, rings: 6});
    SPH(model("kjShade").prims, 0, 0, 0, 1, "#2f62c8", {sy: .05}); SPH(model("kjShadeB").prims, 0, 0, 0, 1, "#5a9af0", {sy: .05});
    box(model("kjRip").prims, 0, 0, 0, 1, .05, .18, "#a8e8ff");
    // ---- 海：こい 紺色の 水面と、波の すじ・光の 粒 ----
    box(S, ox, SEA - 1, oz + T / 2, 1100, 1, T + 900, "#0e1c48");
    for(let i = 0; i < 1100; i++){ const p = at(rnd() * (T + 160) - 40, (rnd() < .5 ? -1 : 1) * (1.6 + rnd() * rnd() * 70)); box(S, p.x, SEA - .03, p.z, 1.2 + rnd() * 3.4, .05, .16, i % 4 ? "#24407c" : "#3a62a8", p.yaw + (rnd() - .5) * .3); }
    // 船が 通る 光の 水路（両がわに ともしび）
    for(let s = 4, i = 0; s < T; s += 11, i++){ for(const sx of [-3.6, 3.6]){ const p = at(s, sx); cyl(S, p.x, SEA - .2, p.z, .16, .22, .55, "#2a3a68", 8); SPH(S, p.x, SEA + .5, p.z, .17, i % 2 ? "#ffe8a0" : "#a0e0ff", {seg: 8, rings: 6}); } }
    // 遠くの 島かげと 大きな 月、星
    for(let i = 0; i < 22; i++){ const p = at(rnd() * (T + 300) - 100, (i % 2 ? 1 : -1) * (100 + rnd() * 80)); SPH(S, p.x, SEA - 1, p.z, 9 + rnd() * 15, "#182858", {sy: .3 + rnd() * .2}); }
    { const p = at(T + 260, -70); SPH(S, p.x, 46, p.z, 20, "#fff2c8", {seg: 30, rings: 20}); SPH(GL, p.x, 46, p.z - 1, 24, "#40382a"); }
    for(let i = 0; i < 700; i++){ const p = at(rnd() * (T + 400) - 160, (rnd() - .5) * 300); SPH(GL, p.x, 7 + rnd() * rnd() * 80, p.z, .08 + rnd() * .14, i % 5 ? "#e8f0ff" : "#ffd8a8", {seg: 6, rings: 4}); }
    void M;
}

export function dynKujira(g, D, R, T){
    const cam = R.camOut; if(!cam || !KJ.P) return; const M = R.A.track.marks, cs = R.S ? R.S.s : 0;
    const glow = (x, y, z, w, c, a, k) => D.push({s: k || "glow", x, y, z, w, h: w, c, a});
    const hsh = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const pf = typeof innerWidth !== "undefined" && innerWidth < innerHeight ? .68 : 1;   // 縦画面は 横が せまいので くじらを 少し 内がわへ
    const near = (s, b, f) => cs > s - (b || 130) && cs < s + (f || 60);
    // くじら 1頭：位置・向き・上下のかたむき・大きさ
    const whale = (x, y, z, yaw, rx, sc, ph, rz) => { const fy = Math.sin(yaw), fz = Math.cos(yaw), beat = Math.sin(T * 1.7 + ph);
        D.push({m: "kjBody", x, y, z, yaw, rx, rz: rz || 0, sx: sc, sy: sc, sz: sc});
        const bz = -6.6 * sc, cp = Math.cos(rx), sp = Math.sin(rx); D.push({m: "kjTail", x: x + fy * bz * cp, y: y - bz * sp + .2 * sc, z: z + fz * bz * cp, yaw, rx: rx + beat * .3, sx: sc, sy: sc, sz: sc});
        for(const w of [-1, 1]){ const lx = w * 1.9 * sc, fwd = 1.2 * sc; D.push({m: "kjFin", x: x + fz * lx + fy * fwd, y: y - .7 * sc, z: z - fy * lx + fz * fwd, yaw: yaw + (w > 0 ? .25 : Math.PI - .25), rz: -.3 - Math.sin(T * 1.3 + ph) * .25, sx: sc, sy: sc, sz: sc}); }
        for(let i = 0; i < 5; i++){ const d = (3 - i * 2.4) * sc; glow(x + fy * d, y + 1.6 * sc, z + fz * d, 3.4 * sc, [.35, .65, 1], .13); } };
    // 水しぶき（水面に 出入りする ところ）
    const splash = (x, z, k, sc, seed) => { if(k <= 0 || k >= 1) return; for(let i = 0; i < 46; i++){ const a = hsh(i, seed) * TAU, r = (1 + hsh(i, seed + 1) * 5) * sc * k, y = SEA + Math.sin(k * Math.PI) * (1.5 + hsh(i, seed + 2) * 6) * sc; D.push({m: ["kjDropA", "kjDropA", "kjDropB"][i % 3], x: x + Math.cos(a) * r, y, z: z + Math.sin(a) * r, yaw: 0, sx: .75 * (1 - k * .6), sy: 1.3 * (1 - k * .6), sz: .75 * (1 - k * .6)}); }
        glow(x, SEA + 4.5 * sc * (.4 + k), z, 9 * sc * (.4 + k), [.6, .9, 1], .4 * (1 - k)); };
    // 水の上の 光の 輪（くじらの 歌）
    const ring = (x, z, r, a, m) => { const n = 36; for(let i = 0; i < n; i++){ const an = i / n * TAU; D.push({m: "kjRip", x: x + Math.cos(an) * r, y: SEA + .06, z: z + Math.sin(an) * r, yaw: -an + Math.PI / 2, sx: r * TAU / n * a, sy: 1, sz: a * 1.6}); } if(m) glow(x, SEA + 3, z, 6, [.5, .85, 1], .12 * a); };
    // ① 静かな 海：水の下を 大きな 影（光）が いっしょに すすむ
    { if(cs > M.shade - 40 && cs < M.calf + 30){ const k = sst((cs - M.shade) / 25) * (1 - sst((cs - M.calf) / 30)), ss = cs + 17 + Math.sin(T * .35) * 4, lat = -8.5 + Math.sin(T * .22) * 2, p = at(ss, lat);
        if(k > .02){ const flat = (m, ds, dl, w, l, y) => { const q = at(ss + ds, lat + dl); D.push({m, x: q.x, y: SEA + y, z: q.z, yaw: q.yaw, sx: w * k, sy: 1, sz: l * k}); };
            flat("kjShade", 0, 0, 2.6, 6.5, .02); flat("kjShade", -7, Math.sin(T * 1.7) * .6, .8, 3, .02); flat("kjShade", -10, Math.sin(T * 1.7 - .6) * 1.1, 2.4, .9, .025); flat("kjShadeB", 1, 0, 1.0, 4.2, .05); flat("kjShade", 1.5, -3, 2.0, .9, .03); flat("kjShade", 1.5, 3, 2.0, .9, .03);
            for(let i = 0; i < 14; i++){ const f = (T * .4 + i / 14) % 1; D.push({m: "kjDropA", x: p.x + Math.sin(i * 2.4) * 2.2, y: SEA + f * 1.6, z: p.z + (i - 7) * .7, yaw: 0, sx: .35 * k, sy: .35 * k, sz: .35 * k}); } } } }
    // ② 子くじらの ジャンプ（左右で 3回）
    [[30, -9], [62, 9], [92, -9.5]].forEach(([d, lat], i) => { const s = M.calf + d, u = (cs - (s - 46)) / 34; if(u < -.1 || u > 1.4) return; const q = clamp(u, 0, 1), p = at(s - 6 + q * 9, lat * pf), y = SEA - 2.5 + Math.sin(q * Math.PI) * 7.5;
        if(u <= 1) whale(p.x, y, p.z, p.yaw + (lat < 0 ? .5 : -.5), -Math.cos(q * Math.PI) * .85, .62, i);
        const e0 = at(s - 4, lat * pf), e1 = at(s + 3, lat * pf); splash(e0.x, e0.z, (u - .08) * 2.4, .7, i * 5); splash(e1.x, e1.z, (u - .86) * 2.2, .9, i * 5 + 3); });
    // ③ 大きな くじらが 左に うかびあがって、並んで 泳ぐ
    { const a = M.side, b = M.over - 10; if(cs > a - 50 && cs < b + 26){ const up = sst((cs - a) / 34) * (1 - sst((cs - b + 22) / 34)), s = cs + (pf < 1 ? 27 : 15) + Math.sin(T * .23) * 4 - (1 - up) * 8, p = at(s, -12.5 * pf), y = SEA - 7 + up * 8.6 + Math.sin(T * .8) * .5; whale(p.x, y, p.z, p.yaw + .08, Math.sin(T * .8 + 1.5) * .07, 1.15, 1);
        if(up > .05 && up < .95) splash(at(s + 4, -12.5 * pf).x, at(s + 4, -12.5 * pf).z, up, 1.2, 40); } }
    // ④ 船の 上を こえる（左から 右へ、大きな 弧）
    { const s0 = M.over + 62, u = (cs - (s0 - 58)) / 62; if(u > -.15 && u < 1.3){ const q = clamp(u, 0, 1), p = at(s0 - 14, 0), lat = -23 + 46 * q, pp = at(s0 - 14, lat), y = SEA - 8 + Math.sin(q * Math.PI) * 21;
        if(u >= 0 && u <= 1) whale(pp.x, y, pp.z, p.yaw + Math.PI / 2, -Math.cos(q * Math.PI) * .8, 1.1, 2);
        const e0 = at(s0 - 14, -17), e1 = at(s0 - 14, 17); splash(e0.x, e0.z, (u - .08) * 2.0, 1.5, 61); splash(e1.x, e1.z, (u - .82) * 1.8, 1.7, 67);
        if(u > .2 && u < 1.05) for(let i = 0; i < 60; i++){ const f = (T * .9 + hsh(i, 3)) % 1, qq = clamp(q - hsh(i, 4) * .22, 0, 1), dp = at(s0 - 14 + (hsh(i, 5) - .5) * 9, -23 + 46 * qq), dy = SEA - 8 + Math.sin(qq * Math.PI) * 21 - 2 - f * 6; if(dy > SEA) D.push({m: "kjDropA", x: dp.x, y: dy, z: dp.z, yaw: 0, sx: .5, sy: 1.1, sz: .5}); } } }
    // ⑤ 光の 潮ふき（右と 左の くじらが 順に ふく → 光の 雨）
    { const list = [[34, 12], [70, -12], [104, 11]]; list.forEach(([d, lat], i) => { const s = M.spout + d; if(!near(s, 110, 30)) return; const p = at(s, lat * pf), y = SEA + .8 + Math.sin(T * .7 + i) * .25, yaw = p.yaw + (lat < 0 ? .25 : -.25) + Math.PI; whale(p.x, y, p.z, yaw, -.06, .9, i + 3);
        const k = sst((cs - (s - 66)) / 20) * (1 - sst((cs - (s - 6)) / 16)); if(k < .03) return; const hx = p.x + Math.sin(yaw) * 2.6, hz = p.z + Math.cos(yaw) * 2.6;
        for(let j = 0; j < 70; j++){ const f = (T * .42 + j / 70) % 1, a = hsh(j, i) * TAU, r = f * f * (2 + hsh(j, i + 9) * 4.5), yy = y + 1.8 + Math.sin(Math.min(1, f * 1.15) * Math.PI) * (5 + hsh(j, 2) * 3) * k; D.push({m: ["kjDropA", "kjDropB", "kjDropC"][j % 3], x: hx + Math.cos(a) * r, y: yy, z: hz + Math.sin(a) * r, yaw: 0, sx: k * .8, sy: k * 1.3, sz: k * .8}); }
        glow(hx, y + 6, hz, 8, [.6, .9, 1], .2 * k); }); }
    // ⑥ 親子の 歌：水の上に 光の 輪が ひろがる
    { const s = M.song + 72; if(near(s, 150, 40)){ for(const [lat, ds, sc, ph, i] of [[-13, 0, 1.0, 1, 0], [-8, 11, .45, 2.3, 1], [13, 24, .95, 4, 2], [9, 33, .4, 5, 3]]){ const p = at(s + ds, lat * pf), y = SEA + 1.0 * sc + Math.sin(T * .9 + ph) * .5; whale(p.x, y, p.z, p.yaw + Math.PI + (lat < 0 ? .5 : -.5), -.12 - Math.sin(T * .9 + ph) * .1, sc, ph);
            for(let j = 0; j < 3; j++){ const f = (T * .2 + j / 3 + i * .17) % 1; ring(p.x, p.z, 2 + f * 16 * (sc + .2), (1 - f) * .9, j === 0); }
            for(let j = 0; j < 10; j++){ const f = (T * .18 + j / 10 + i * .3) % 1; D.push({m: ["kjDropA", "kjDropB", "kjDropC"][(i + j) % 3], x: p.x + Math.sin(j * 2.4 + f * 3) * 1.8, y: y + 2.4 * sc + f * 9, z: p.z + Math.cos(j * 2.4 + f * 3) * 1.8, yaw: 0, sx: 1 - f, sy: 1 - f, sz: 1 - f}); } } } }
    // ⑦ 夜明け：空の はしが 明るくなり、くじらが 尾を ふって もぐる
    { if(cs > M.dawn - 60){ const k = sst((cs - M.dawn + 30) / 90), L = KJ.P.total; for(let i = -6; i <= 6; i++){ const p = at(L + 80, i * 16); glow(p.x, 3 + (6 - Math.abs(i)) * .7, p.z, 30, [1, .34, .04], .24 * k); glow(p.x, 14, p.z, 36, [.7, .18, .3], .14 * k); }
        const s = L + 2, u = sst((cs - (L - 62)) / 44), p = at(s + 14, -6); const dive = sst((cs - (L - 24)) / 20);
        const y = SEA - 3 + u * 3.6 - dive * 6.5, rx = dive * 1.15, yaw = p.yaw + .35; if(u > .02){ whale(p.x, y, p.z, yaw, rx, 1.2, 6); }
        splash(p.x, p.z, (dive - .25) * 1.5, 1.3, 90);
        if(cs > L - 8) for(let i = 0; i < 40; i++){ const f = (T * .14 + i / 40) % 1; D.push({m: ["kjDropA", "kjDropB", "kjDropC"][i % 3], x: p.x + Math.sin(i * 2.4) * (1 + f * 6), y: SEA + f * 10, z: p.z + Math.cos(i * 2.4) * (1 + f * 6), yaw: 0, sx: .8 * (1 - f), sy: .8 * (1 - f), sz: .8 * (1 - f)}); } } }
    // いつも：水面の 光の 粒が またたく
    for(let i = 0; i < 90; i++){ const s = Math.floor((cs - 10 + hsh(i, 21) * 90) / 90) * 90 + hsh(i, 22) * 90 + (i % 3 - 1) * 30, p = at(s, (i % 2 ? 1 : -1) * (4.6 + hsh(i, 23) * 22)); glow(p.x, SEA + .12, p.z, .25 + hsh(i, 24) * .3, [.6, .95, 1], Math.max(0, Math.sin(T * 1.6 + i * 2.1)) * .7); }
}
