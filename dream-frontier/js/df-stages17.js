// ===== チーズいせき つづき「チーズの 川」の ステージ（2026-12-23 追加）=====
//  ゴール…の はずが、ジープが そのまま チーズ（フォンデュ）の 川へ ざぶーん。 水上を すすむ ドタバタ：
//  モフゾーの パンの いかだ → ドボン → チュッピの クラッカー ボート → チーズの 滝 → 巨大 フォーク → 船着き場の オチ。
//  登場人物は チーズいせきの 4人（ガク・ミミ・モフゾー・チュッピ）。 もどると、いつもの 出口列へ。
import {KW_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";
import {spriteReady} from "./df-sprites.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
export const KW = {P: null};
const at = (s, lat) => { const L = KW.P.total - .1, c = clamp(s, 0, L), f = frameAt(KW.P, c), e = s - c; return {x: f.x + Math.sin(f.yaw) * e + Math.cos(f.yaw) * lat, z: f.z + Math.cos(f.yaw) * e - Math.sin(f.yaw) * lat, yaw: f.yaw}; };
const SURF = .55;   // チーズの 川の 水面の 高さ

export function buildKawa(K){
    const {mk, h} = K, {model, box, cyl, sph} = h;
    let sd = 5521907; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("kawa", {tex: "stone", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow;
    KW.P = trackPath(KW_TR); const T = KW.P.total, M = KW_TR.marks;
    // ---- 動く もの の かたち ----
    { const Q = model("kwRaft").prims; box(Q, 0, 0, 0, 3.2, .45, 2.6, "#c98a3e"); box(Q, 0, .45, 0, 2.9, .12, 2.3, "#f2d49a"); for(let i = 0; i < 7; i++) sph(Q, -1.1 + i * .36, .56, (i % 3 - 1) * .6, .08, "#e0b470", .6, 5); }
    { const Q = model("kwCracker").prims; box(Q, 0, 0, 0, 1.5, .2, 2.0, "#e8b866"); box(Q, 0, .2, 0, 1.3, .06, 1.8, "#f6d28a"); for(const a of [-.4, .4]) for(const b of [-.6, 0, .6]) sph(Q, a, .27, b, .06, "#b07a30", .5, 5); cyl(Q, 0, .2, .2, .04, .04, 1.8, "#8a5a2a", 6); box(Q, .34, 1.45, .2, .6, .42, .04, "#ff5a5a"); }
    { const Q = model("kwBread").prims; box(Q, 0, -.6, 0, 1.2, 1.2, 1.2, "#f6dca0"); box(Q, 0, .6, 0, 1.24, .16, 1.24, "#c98a3e"); }
    { const Q = model("kwFork").prims; cyl(Q, 0, 1.4, 0, .11, .11, 4.6, "#c8ced8", 8); box(Q, 0, 1.4, 0, .8, .14, .14, "#c8ced8"); for(const a of [-.34, .34]) box(Q, a, .2, 0, .11, 1.2, .11, "#c8ced8"); cyl(Q, 0, 6.0, 0, .2, .2, 1.2, "#8a3a2a", 8); }
    { const Q = model("kwStatue").prims, c = "#ffcf2e", d = "#e89a10"; sph(Q, 0, .55, 0, .58, c, 1.05, 10); sph(Q, 0, 1.3, .06, .43, c, .95, 10); cyl(Q, -.26, 1.56, 0, 0, .17, .34, d, 4); cyl(Q, .26, 1.56, 0, 0, .17, .34, d, 4);
      for(const a of [-.15, .15]) box(Q, a, 1.36, .46, .13, .035, .03, "#7a4a10"); sph(Q, 0, 1.24, .48, .055, d, .8, 5); box(Q, -.25, 0, .3, .26, .2, .36, d); box(Q, .25, 0, .3, .26, .2, .36, d); box(Q, 0, .2, -.66, .14, .14, .7, d, 0, -.5); }
    box(model("kwDrop").prims, -.5, -.5, -.5, 1, 1, 1, "#ffd23a");
    box(model("kwStream").prims, -.5, 0, -.5, 1, 1, 1, "#ffc62e");
    // ---- チーズの 川と 岸 ----
    for(let s = -30, i = 0; s < T + 60; s += 8, i++){ const p = at(s + 4, 0);
        box(S, p.x, SURF - 1.2, p.z, 27, 1.2, 8.6, i % 2 ? "#f6b51e" : "#f9bc24", p.yaw);
        for(let k = 0; k < 2; k++){ const q = at(s + rnd() * 8, (rnd() - .5) * 22); box(S, q.x, SURF, q.z, 1.2 + rnd() * 3, .02 + k * .01, .25 + rnd() * .3, k ? "#ffd860" : "#e89a10", q.yaw + rnd() * .6); }
        for(const side of [-1, 1]){ const q = at(s + 4, side * (15.5 + rnd())), hh = 2.2 + rnd() * 2.4; box(S, q.x, -.6, q.z, 4.6, hh, 8.4, ["#c98a3e", "#d89c4c", "#b87830"][(i + (side > 0 ? 1 : 0)) % 3], q.yaw); box(S, q.x, hh - .6, q.z, 4.8, .35, 8.6, "#f2d49a", q.yaw);
            const w = at(s + 4, side * (23 + rnd() * 4)), h2 = 8 + rnd() * 7; box(S, w.x, -.6, w.z, 7, h2, 9, ["#6a5238", "#5a442e", "#74593c"][i % 3], w.yaw);
            if(i % 4 === 0){ const t = at(s + 4, side * 14); cyl(S, t.x, -.4, t.z, .5, .62, 7.4, "#8a7456", 8); box(S, t.x, 7.0, t.z, 1.5, .5, 1.5, "#a08862", t.yaw); sph(GL, t.x, 8.0, t.z, .42, "#ff9a2a", 1.3, 7); }
            if(i % 3 === 1){ const c = at(s + 2, side * (13.2 + rnd())); box(S, c.x, SURF - .1, c.z, 1.1 + rnd(), .8 + rnd() * .6, 1.1 + rnd(), "#e0a850", c.yaw + rnd()); } } }
    // ④ 滝：岸の 上の 大なべ
    for(let k = 0; k < 6; k++){ const s = M.falls + 30 + k * 36, side = k % 2 ? 1 : -1, p = at(s, side * 13.4); cyl(S, p.x, 3.4, p.z, 2.6, 1.9, 2.4, "#b83a2a", 14); cyl(S, p.x, 5.75, p.z, 2.75, 2.75, .3, "#d84a34", 14); cyl(S, p.x, 6.0, p.z, 2.3, 2.3, .1, "#ffc62e", 14); box(S, p.x, -.6, p.z, 3.4, 4.0, 3.4, "#8a7456", p.yaw); }
    // ⑥ 船着き場（終点の 少し 先）
    { const p = at(T + 17, 0); box(S, p.x, -.6, p.z, 18, 1.7, 8, "#8a5a2e", p.yaw); for(let i = -8; i <= 8; i += 2){ const q = at(T + 17, i); box(S, q.x, 1.1, q.z, 1.8, .08, 8.1, i % 4 ? "#b07a40" : "#c08a4c", q.yaw); }
        for(const sx of [-8.4, -4.4, 4.4, 8.4]){ const q = at(T + 13.4, sx); cyl(S, q.x, 1.1, q.z, .18, .18, 1.4, "#6a4222", 8); sph(GL, q.x, 2.7, q.z, .24, "#ffd27a", 1, 7); }
        for(let k = 0; k < 2; k++) for(let j = 0; j < 3 - k; j++){ const q = at(T + 16, 3.4 + j * 1.5 + k * .75); cyl(S, q.x, 1.18 + k * .72, q.z, .74, .74, .7, j % 2 ? "#ffd23a" : "#ffc62e", 12); }
        const w = at(T + 32, 0); box(S, w.x, -.6, w.z, 34, 13, 4, "#5a442e", w.yaw); box(S, at(T + 29.8, 0).x, 1.1, at(T + 29.8, 0).z, 4.4, 5.2, .3, "#2a1c10", w.yaw); }
    { const p = at(-34, 0); box(S, p.x, -.6, p.z, 34, 13, 4, "#5a442e", p.yaw); }
}

export function dynKawa(g, D, R, T){
    const cam = R.camOut; if(!cam || !KW.P) return; const M = R.A.track.marks, cs = R.S ? R.S.s : 0, Len = KW.P.total;
    const glow = (x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a});
    const hsh = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const pf = typeof innerWidth !== "undefined" && innerWidth < innerHeight ? .72 : 1;
    const put = (m, s, lat, y, o) => { const p = at(s, lat); D.push(Object.assign({m, x: p.x, y, z: p.z, yaw: p.yaw}, o || {})); };
    const who = (m, s, lat, y, o) => put(m, s, lat, y, o);   // 4人は 立ち絵（あれば）／立体
    const splash = (s, lat, k, big) => { if(k <= 0 || k >= 1) return; for(let i = 0; i < 26; i++){ const a = i * 2.4, r = (.6 + hsh(i, 1) * big) * k * 2.2, p = at(s + Math.cos(a) * r, lat + Math.sin(a) * r), y = SURF + 4 * (1 + hsh(i, 2)) * k * (1 - k) * big * .6, sz = (.34 - .22 * k) * (1 + hsh(i, 3) * .5); D.push({m: "kwDrop", x: p.x, y, z: p.z, yaw: a, sx: sz, sy: sz, sz}); } };
    // じぶんの ジープ（水に うかぶ）と、前の 席の ガクと ミミ
    const bob = Math.sin(T * 2.1) * .05, s0 = cs + .45;
    put("ch_jeepo", s0, 0, -.02 + bob, {rz: Math.sin(T * 1.3) * .012});
    for(const [m, side] of [["ch_boy", 1], ["ch_girl", -1]]){ const tate = pf < 1, sc = tate ? .65 : .75, sitting = spriteReady(m + "S"), p = at(s0 + (tate ? 1.35 : .95), -side * (tate ? .38 : .64)); const e = {m, x: p.x, y: (sitting ? .78 : .6) + bob + Math.sin(T * 3 + side) * .015, z: p.z, yaw: p.yaw + Math.sin(T * 1.3 + side) * .12, sx: sc, sy: sc, sz: sc}; if(sitting){ e.p = m + "S"; e.ss = sc; } D.push(e); }   // 縦画面では 二人が 端で 切れないように すこし 前・内側（2026-12-23）
    // 水面の あわ と ジープの 引き波
    for(let i = 0; i < 46; i++){ const u = (T * (.25 + hsh(i, 4) * .3) + hsh(i, 5)) % 1, s = Math.floor(cs / 40) * 40 + hsh(i, 6) * 120 - 10, lat = (hsh(i, 7) - .5) * 22; if(Math.abs(lat) < 2 && s < cs + 6) continue; const p = at(s, lat), r = .1 + u * .32; D.push({m: "kwDrop", x: p.x, y: SURF - r * .5 + u * .12, z: p.z, yaw: i, sx: r, sy: r * .7, sz: r}); }
    for(let j = 1; j < 7; j++) for(const sx of [-1, 1]){ const p = at(cs - j * 1.1, sx * (1.2 + j * .45)); D.push({m: "kwDrop", x: p.x, y: SURF - .08, z: p.z, yaw: p.yaw, sx: .5, sy: .12, sz: .5}); }
    // ② モフゾーの パンの いかだ → ドボン → 泳ぐ
    if(cs > M.cat - 20 && cs < M.mouse + 200){
        const tip = M.cat + 112, k = sst((cs - tip) / 10), lat = -3.6 * pf, sr = cs < tip ? cs + 13 : tip + 13 + (cs - tip) * .55;
        if(sr > cs - 12) put("kwRaft", sr, lat - k * 1.6, SURF - .12 + Math.sin(T * 4) * .07, {rz: cs < tip ? Math.sin(T * 5) * .09 * sst((cs - M.cat - 40) / 40) : k * 2.7});
        if(cs < tip + 1) who("ch_cat", sr, lat, SURF + .45, {sx: .72, sy: .72, sz: .72, yaw: at(sr, 0).yaw + Math.PI + Math.sin(T * 6) * .35});
        else { const back = sst((cs - tip - 12) / 14), s = cs + 8.5 + Math.sin(T * .7) * .6; who("ch_cat", s, -4.6 * pf, SURF - 1.55 - (1 - back) * 1.6 + Math.abs(Math.sin(T * 5)) * .25, {sx: .72, sy: .72, sz: .72, yaw: at(s, 0).yaw + Math.PI + .5});
            for(let i = 0; i < 5; i++){ const p = at(s - 1 - i * .7, -4.6 * pf + Math.sin(T * 8 + i) * .5); D.push({m: "kwDrop", x: p.x, y: SURF + Math.abs(Math.sin(T * 8 + i * 2)) * .25 * back, z: p.z, yaw: i, sx: .2, sy: .2, sz: .2}); } }
        splash(tip + 13, lat - 1, (cs - tip) / 20, 1.4);
    }
    // ③ チュッピの クラッカー ボート：うしろから すいすい 追いぬいて、前で くるり
    if(cs > M.mouse - 20 && cs < M.falls + 60){ const u = cs - M.mouse, s = cs - 9 + clamp(u * .2, 0, 22) + (u > 190 ? (u - 190) * .5 : 0), lat = (u < 130 ? 4.2 : 4.2 - Math.sin(clamp((u - 130) / 60, 0, 1) * Math.PI * 2) * 2) * pf, spin = sst((u - 130) / 60) * Math.PI * 2, yaw = at(s, 0).yaw + spin, y = SURF - .06 + Math.sin(T * 3.4) * .06;
        put("kwCracker", s, lat, y, {yaw}); who("ch_mouse", s - .1, lat, y + .24, {yaw: yaw + (u > 40 ? .6 : 0), sx: 1.15, sy: 1.15, sz: 1.15});
        for(let j = 1; j < 6; j++){ const p = at(s - j * .8, lat + Math.sin(j + T * 6) * .2); D.push({m: "kwDrop", x: p.x, y: SURF - .06, z: p.z, yaw: j, sx: .4 - j * .04, sy: .12, sz: .4 - j * .04}); } }
    // ④ チーズの 滝
    if(cs > M.falls - 120 && cs < M.forks + 30) for(let k = 0; k < 6; k++){ const s = M.falls + 30 + k * 36, side = k % 2 ? 1 : -1; if(s < cs - 15 || s > cs + 120) continue; const p = at(s, side * 10.6);
        D.push({m: "kwStream", x: p.x, y: SURF, z: p.z, yaw: p.yaw, sx: 1.3 + Math.sin(T * 7 + k) * .15, sy: 5.3, sz: 1.0}); put("kwStream", s, side * 11.4, 5.7, {sx: 1.8, sy: .35, sz: 1.0});
        for(let i = 0; i < 8; i++){ const u = (T * 1.3 + i / 8) % 1, q = at(s + (hsh(i, k) - .5) * 1.4, side * (10.6 - .75)); D.push({m: "kwDrop", x: q.x, y: 5.6 - u * u * 5, z: q.z, yaw: i, sx: .28, sy: .5, sz: .28}); }
        splash(s, side * 9.8, (T * 1.4 + k * .3) % 1, .55); glow(p.x, 1.2, p.z, 4, [1, .8, .3], .18); }
    // ⑤ 巨大な フォークが パンを どぼん
    if(cs > M.forks - 120 && cs < M.dock + 30) for(let k = 0; k < 7; k++){ const s = M.forks + 20 + k * 27, side = k % 2 ? 1 : -1; if(s < cs - 15 || s > cs + 120) continue; const ph = (T * .5 + k * .37) % 1, y = SURF + .1 + 3.6 * Math.pow(Math.sin(ph * Math.PI), 2), lat = side * 7.6 * pf;
        put("kwFork", s, lat, y, {rz: side * .12}); put("kwBread", s, lat, y, {rz: side * .12}); if(y < SURF + 1) splash(s, lat, ph < .5 ? ph / .14 : (ph - .86) / .14, .6); }
    // ⑥ 船着き場の オチ：チーズの 像 → 大きな くしゃみ → チュッピが チーズの 山へ
    if(cs > M.dock - 40){
        if(cs < Len - 1) R.kwT = undefined; else if(R.kwT === undefined) R.kwT = T;
        const e = R.kwT === undefined ? 0 : T - R.kwT, wind = sst((e - 1.2) / 1.4) * (1 - sst((e - 2.8) / .25)), boom = e - 2.9, cx = Len + 13.6, p = at(cx, 0);
        const shake = boom > 0 && boom < 1.4 ? Math.sin(T * 34) * .16 : 0;
        who(boom > 1.1 ? "ch_cat" : "kwStatue", cx, shake, 1.18, {sx: .9, sy: .9 * (1 + wind * .18), sz: .9, yaw: p.yaw + Math.PI});
        if(boom <= 1.1){ for(let i = 0; i < 18; i++){ const a = i * 2.3, q = at(cx - .1 + Math.cos(a) * .75, Math.sin(a) * .8), y = 3.6 - ((T * .35 + hsh(i, 9)) % 1) * 2.4; D.push({m: "kwDrop", x: q.x, y, z: q.z, yaw: a, sx: .2, sy: .42, sz: .2}); } D.push({m: "kwDrop", x: p.x, y: 1.2, z: p.z, yaw: p.yaw, sx: 2.2, sy: .14, sz: 2.0}); }
        const fly = sst(boom / 1.5);
        if(boom <= 0) who("ch_mouse", cx, 0, 1.18 + 1.55 * (1 + wind * .18), {yaw: p.yaw + Math.PI + Math.sin(T * 2) * .4});
        else { const s = lerp(cx, Len + 14.6, fly), lat = lerp(0, 4.9 * pf, fly), y = lerp(2.73, 2.6, fly) + 4 * fly * (1 - fly) * 1.1; who("ch_mouse", s, lat, y + (fly >= 1 ? Math.abs(Math.sin(T * 6)) * .25 : 0), {yaw: p.yaw + Math.PI + (fly < 1 ? boom * 9 : 0), sx: 1.2, sy: 1.2, sz: 1.2}); }
        if(boom > 0 && boom < 1.2) for(let i = 0; i < 30; i++){ const a = hsh(i, 11) * 6.28, v = 2 + hsh(i, 12) * 4, u = boom / 1.2, q = at(cx - u * v * Math.abs(Math.cos(a)) * 1.4, Math.sin(a) * v * u); D.push({m: "kwDrop", x: q.x, y: 2.6 + u * 2.4 * hsh(i, 13) - u * u * 3, z: q.z, yaw: a, sx: .26, sy: .26, sz: .26}); }
        if(boom > 1.6) for(let i = 0; i < 24; i++){ const u = (T * .3 + hsh(i, 14)) % 1, q = at(Len + 10 + hsh(i, 15) * 6, (hsh(i, 16) - .5) * 14 * pf); glow(q.x, 1.4 + u * 5, q.z, .3, [1, .85, .3], .9 * Math.sin(u * Math.PI)); }
    }
}
