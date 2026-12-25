// ===== コスモクルーズ つづき「無重力の 部屋」の ステージ（2026-12-23 追加）=====
//  宇宙ステーションの 中を カプセルで ぷかぷか 進む。ポンコと ドスコの ドタバタ：台所→せんたく室→体育室→温室→ねる部屋→大きな 窓、
//  さいごに「重力スイッチ オン」で 浮いていた ものが いっせいに 落ちる（コメディの おち）。
import {G0_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const G0 = {P: null};
const at = (s, lat) => { const L = G0.P.total - .1, c = clamp(s, 0, L), f = frameAt(G0.P, c), e = s - c; return {x: f.x + Math.sin(f.yaw) * e + Math.cos(f.yaw) * lat, z: f.z + Math.cos(f.yaw) * e - Math.sin(f.yaw) * lat, yaw: f.yaw}; };
const FLOOR = -3, W = 10, H = 10;
const ROOMS = [["start", "#8ab0e8", "#c8d8ff"], ["kitchen", "#ffd8a0", "#fff0d0"], ["laundry", "#a0e0d8", "#d8fff8"], ["gym", "#ffb0b8", "#ffe0e0"], ["garden", "#b0e8a0", "#e8ffd8"], ["sleep", "#b8a8f0", "#e0d8ff"], ["grav", "#8ab0e8", "#c8d8ff"]];

export function buildZeroG(K){
    const {mk, h} = K, {model, box, cyl, sph} = h;
    let sd = 3311907; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const L = mk("zerog", {tex: "stone", glowTint: [1, 1, 1, 1]}), S = L.solid, GL = L.glow;
    G0.P = trackPath(G0_TR); const T = G0.P.total, M = G0_TR.marks;
    const SPH = (Q, x, y, z, r, c, o) => Q.push(Object.assign({t: "s", x, y, z, r, c, sx: 1, sy: 1, sz: 1, seg: 14, rings: 10}, o || {}));
    SPH(model("g0Water").prims, 0, 0, 0, .5, "#7ad0ff"); SPH(model("g0Ball").prims, 0, 0, 0, .6, "#ff6a5a"); box(model("g0Stripe").prims, 0, -.04, 0, 1.24, .1, .1, "#ffffff");
    SPH(model("g0BallB").prims, 0, 0, 0, .45, "#ffd24a"); SPH(model("g0BallC").prims, 0, 0, 0, .5, "#5ac8ff");
    { const Q = model("g0Leaf").prims; SPH(Q, 0, 0, 0, .4, "#5ac860", {sy: .18, sz: 1.6}); box(Q, 0, 0, -.6, .05, .05, .5, "#3a8a40"); }
    SPH(model("g0Bub").prims, 0, 0, 0, .18, "#e0f8ff");
    { const Q = model("g0Noodle").prims; for(let i = 0; i < 7; i++){ const a = i * 1.7; box(Q, Math.cos(a) * .3, Math.sin(i * 2.3) * .2, Math.sin(a) * .3, .8, .07, .07, "#ffe080", a, .4); } SPH(Q, 0, .05, 0, .16, "#e8503a"); }
    { const Q = model("g0Pillow").prims; SPH(Q, 0, 0, 0, .7, "#ffffff", {sy: .42, sz: .75}); }
    const zoneAt = (s) => { let z = 0; for(let i = 1; i < ROOMS.length; i++) if(s >= M[ROOMS[i][0]]) z = i; return z; };
    // ---- ステーションの 通路：ゆか・かべ・てんじょう（部屋ごとに 色が かわる）----
    for(let s = -12, i = 0; s < T + 30; s += 6, i++){ const z = zoneAt(clamp(s, 0, T - 1)), [, wc, cc] = ROOMS[z], p = at(s + 3, 0);
        box(S, p.x, FLOOR - .5, p.z, W * 2 + 1, .5, 6.1, "#5a6488", p.yaw); box(S, p.x, FLOOR, p.z, 3.2, .04, 5.6, i % 2 ? "#46508a" : "#3a4272", p.yaw);
        const win = z === 6 || i % 4 === 2;
        for(const sx of [-W, W]){ const q = at(s + 3, sx);
            if(win){ box(S, q.x, FLOOR, q.z, .5, 2.4, 6.1, wc, q.yaw); box(S, q.x, FLOOR + 7.6, q.z, .5, 2.4, 6.1, wc, q.yaw); for(const ds of [0, 6]){ const r = at(s + ds, sx); box(S, r.x, FLOOR + 2.4, r.z, .55, 5.2, .35, "#8a94b8", r.yaw); } }
            else { box(S, q.x, FLOOR, q.z, .5, H, 6.1, wc, q.yaw); const r = at(s + 3, sx * .96); box(S, r.x, FLOOR + 3.6, r.z, .12, .24, 4.4, cc, r.yaw); box(S, r.x, FLOOR + .8, r.z, .12, 1.4, 3.6, "#7a86b0", r.yaw); } }
        for(const sx of [-6.5, 6.5]){ const q = at(s + 3, sx); box(S, q.x, FLOOR + H, q.z, 7.4, .4, 6.1, cc, q.yaw); }
        if(i % 2 === 0){ const q = at(s + 3, 0); for(const sx of [-2.7, 2.7]){ const r = at(s + 3, sx); box(GL, r.x, FLOOR + H - .12, r.z, .18, .1, 3.4, "#c8d8ff", r.yaw); } void q; } }
    // 部屋の しきり（丸い ハッチの わく）
    for(let k = 1; k < ROOMS.length; k++){ const s = M[ROOMS[k][0]], p = at(s, 0);
        for(const sx of [-7.4, 7.4]){ const q = at(s, sx); box(S, q.x, FLOOR, q.z, 5.2, H, .6, "#4a5480", q.yaw); const r = at(s - .4, sx * .66); box(GL, r.x, FLOOR, r.z, .2, H - 1.8, .1, ROOMS[k][2], r.yaw); }
        box(S, p.x, FLOOR + H - 2, p.z, 9.8, 2, .6, "#4a5480", p.yaw); box(GL, at(s - .4, 0).x, FLOOR + H - 2.1, at(s - .4, 0).z, 9.4, .18, .1, ROOMS[k][2], p.yaw); }
    // 窓の 外の 星と、大きな 窓の 地球
    for(let i = 0; i < 700; i++){ const p = at(rnd() * (T + 160) - 40, (rnd() < .5 ? -1 : 1) * (16 + rnd() * 60)); SPH(GL, p.x, -8 + rnd() * 32, p.z, .07 + rnd() * .1, i % 5 ? "#ffffff" : "#ffe0a0", {seg: 6, rings: 4}); }
    { const p = at(T + 78, 0); SPH(S, p.x, -4, p.z, 17, "#3a8ae8", {seg: 36, rings: 24}); for(let i = 0; i < 26; i++){ const a = rnd() * TAU, b = (rnd() - .5) * 2.2; SPH(S, p.x - Math.cos(b) * Math.abs(Math.sin(a)) * 16, -4 + Math.sin(b) * 16, p.z + Math.cos(b) * Math.cos(a) * 16, 2 + rnd() * 3.4, i % 4 ? "#5ac878" : "#ffffff", {sx: .5}); } }
    // 部屋の 家具（かべぎわ）
    { const s = M.kitchen; for(const [ds, sx] of [[18, -8.2], [46, 8.2], [72, -8.2]]){ const p = at(s + ds, sx); box(S, p.x, FLOOR, p.z, 2.4, 2.2, 6, "#e8ecf8", p.yaw); box(S, p.x, FLOOR + 2.2, p.z, 2.6, .2, 6.2, "#ff9a5a", p.yaw); cyl(S, p.x, FLOOR + 2.4, p.z, .5, .4, .8, "#8a94b8", 14); } }
    { const s = M.laundry; for(const [ds, sx] of [[20, -8.4], [46, 8.4], [70, -8.4]]){ const p = at(s + ds, sx); box(S, p.x, FLOOR, p.z, 2.2, 3.4, 3, "#f4f8ff", p.yaw); const q = at(s + ds, sx - Math.sign(sx) * 1.15); SPH(S, q.x, FLOOR + 1.7, q.z, 1.05, "#46506e", {sx: .18}); SPH(S, q.x - Math.sign(sx) * .1, FLOOR + 1.7, q.z, .8, "#8ad8ff", {sx: .2}); } }
    { const s = M.gym; for(const sx of [-8.6, 8.6]){ for(let ds = 14; ds < 90; ds += 10){ const p = at(s + ds, sx); box(S, p.x, FLOOR, p.z, .3, 5, .3, "#ffd24a", p.yaw); box(S, p.x, FLOOR + 2.4, p.z, .4, .25, 5, "#ff6a7a", p.yaw); } } }
    { const s = M.garden; for(let ds = 10; ds < 92; ds += 9){ const sx = ds % 2 ? 7.8 : -7.8, p = at(s + ds, sx); cyl(S, p.x, FLOOR, p.z, 1.1, .8, 1.4, "#c8784a", 12); for(const [dx, dy, r] of [[0, 2.4, 1.3], [.7, 1.9, .8], [-.7, 2.0, .9]]) SPH(S, p.x + dx, FLOOR + dy, p.z, r, "#4ab858"); SPH(S, p.x + .3, FLOOR + 3.4, p.z + .8, .24, "#ff7ab8"); SPH(S, p.x - .6, FLOOR + 2.6, p.z + .9, .2, "#ffd24a"); } }
    { const s = M.sleep; for(const [ds, sx] of [[16, -8.4], [34, 8.4], [56, -8.4], [76, 8.4]]){ const p = at(s + ds, sx); box(S, p.x, FLOOR, p.z, 2.6, 1.2, 5, "#7a68c8", p.yaw); box(S, p.x, FLOOR + 1.2, p.z, 2.4, .35, 4.6, "#c8b8ff", p.yaw); SPH(S, p.x, FLOOR + 1.7, p.z + 1.6, .7, "#ffffff", {sy: .45}); } }
    // 重力スイッチ
    { const p = at(T + 3, -4.6); cyl(S, p.x, FLOOR, p.z, .5, .8, 3.0, "#8a94b8", 12); box(S, p.x, FLOOR + 3.0, p.z, 1.6, 1.0, 1.0, "#3a4268", p.yaw); }
}

export function dynZeroG(g, D, R, T){
    const cam = R.camOut && R.camOut.eye; if(!cam || !G0.P) return; const M = R.A.track.marks, cs = R.S ? R.S.s : 0;
    const glow = (x, y, z, w, c, a, k) => D.push({s: k || "glow", x, y, z, w, h: w, c, a});
    const hsh = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const near = (s, b, f) => cs > s - (b || 130) && cs < s + (f || 20);
    const pf = typeof innerWidth !== "undefined" && innerWidth < innerHeight ? .72 : 1;
    // 重力：0＝無重力 → 1＝ぜんぶ 床に。重力の 部屋に はいって スイッチの ところで
    const Len = G0.P.total, grav = sst((cs - (Len - 44)) / 18), fall = grav * grav;
    // ふわふわ うかぶ もの（線路から 3.6m より 外側か、頭の ずっと 上）
    const float = (m, s, lat, y, i, sc, o) => { const l = Math.sign(lat) * Math.max(3.8, Math.abs(lat) * pf), p = at(s + Math.sin(T * .23 + i) * 1.2, l + Math.sin(T * .31 + i * 2) * .5), fy = y + Math.sin(T * .6 + i * 1.3) * .55, floorY = FLOOR + .35 * sc;
        D.push(Object.assign({m, x: p.x, y: fy + (floorY - fy) * fall, z: p.z, yaw: p.yaw + T * (hsh(i, 1) - .5) * .9 * (1 - grav) + i, rx: (hsh(i, 2) - .5) * (T * .7 % TAU) * (1 - grav), rz: Math.sin(T * .5 + i) * .8 * (1 - grav), sx: sc, sy: sc, sz: sc}, o || {})); };
    const scatter = (ms, from, n, seed, sc) => { if(!near(from + 45, 120, 55)) return; for(let i = 0; i < n; i++){ const side = i % 2 ? 1 : -1; float(ms[i % ms.length], from + 8 + hsh(i, seed) * 78, side * (3.9 + hsh(i, seed + 1) * 4.4), -1 + hsh(i, seed + 2) * 6, seed + i, sc * (.8 + hsh(i, seed + 3) * .5)); } };
    // ロボ：ポンコ（po）・ドスコ（do）。 face＝汽車の ほうを 向く
    const robot = (m, s, lat, y, o) => { o = o || {}; const l = lat * pf, p = at(s, l), fy = y + Math.sin(T * .9 + s) * .4 * (1 - grav), x = p.x, z = p.z;
        D.push({m, x, y: fy + (FLOOR + (o.head ? 1.9 : 0) - fy) * fall, z, yaw: Math.atan2(cam[0] - x, cam[2] - z) + (o.spin || 0) * (1 - grav), rx: (o.rx || 0) * (1 - grav), rz: (o.rz || 0) * (1 - grav) + (o.head ? Math.PI * grav : 0), sx: 2, sy: 2, sz: 2}); };
    // ① 入口：ポンコと ドスコが むかえる
    if(near(M.start + 34, 60, 10)){ robot("cs3_po", 34, -4.2, -.2, {rz: Math.sin(T * 1.2) * .5}); robot("cs3_do", 40, 4.4, -.6, {rz: -.4 + Math.sin(T * .8) * .3}); }
    // ② 台所：ドーナツ・めん・水の 玉。ポンコが ドーナツを 追いかける
    { const s = M.kitchen; scatter(["cs3_g_donut", "cs3_g_teapot", "g0Water", "g0Noodle", "cs3_g_toast", "cs3_g_pizza", "cs3_g_cupcake", "cs3_g_icecream", "cs3_g_cheese", "g0Water"], s, 30, 101, 1.0);
        if(near(s + 50, 100, 30)){ const a = T * 1.1, ds = Math.sin(a) * 7; float("cs3_g_donut", s + 48 + ds, -4.6 + Math.cos(a) * .6, 2.0, 7, 1.5); robot("cs3_po", s + 48 + Math.sin(a - .7) * 7, -4.9, 1.0, {rx: .9, rz: Math.sin(a * 2) * .3}); robot("cs3_do", s + 62, 5.2, -.4, {spin: 0, rz: .25}); } }
    // ③ せんたく室：くつ下と 長ぐつ。ドスコが ハリセンで くつ下を たたく
    { const s = M.laundry; scatter(["cs3_g_sock", "cs3_g_sock", "cs3_g_boot", "cs3_g_hat", "g0Bub", "g0Bub", "cs3_g_umbrella"], s, 34, 211, 1.0);
        if(near(s + 46, 100, 30)){ const hit = (T * .7) % 1, sw = hit < .25 ? Math.sin(hit / .25 * Math.PI) : 0; robot("cs3_do", s + 46, 4.9, .2, {rz: -sw * .3}); const p = at(s + 45.4, (4.9 - 1.0) * pf); D.push({m: "cs3_fan", x: p.x, y: 1.5 + (FLOOR + .5 - 1.5) * fall, z: p.z, yaw: p.yaw + Math.PI, rz: 1.3 - sw * 1.9, sx: 2, sy: 2, sz: 2});
            float("cs3_g_sock", s + 46, 3.9 + Math.max(0, hit - .2) * 3.5, 1.4 + Math.max(0, hit - .2) * 3.5, 9, 1.4); if(sw > .5) glow(p.x, 1.6, p.z, 1.6, [1, .9, .4], .7, "star");
            robot("cs3_po", s + 70, -5.0, .6, {spin: T * 5}); }
        for(const [ds, sx] of [[20, -8.4], [46, 8.4], [70, -8.4]]) if(near(s + ds, 80, 10)) for(let i = 0; i < 6; i++){ const a = T * 4 + i / 6 * TAU, p = at(s + ds + Math.cos(a) * .55, sx - Math.sign(sx) * 1.35); D.push({m: "g0Bub", x: p.x, y: FLOOR + 1.7 + Math.sin(a) * .55, z: p.z, yaw: 0}); } }
    // ④ 体育室：ボールが かべから かべへ。ポンコも ボールに なる
    { const s = M.gym; if(near(s + 45, 130, 55)){ for(let i = 0; i < 16; i++){ const u = (T * (.16 + hsh(i, 5) * .12) + hsh(i, 6)) % 2, w = u < 1 ? u : 2 - u, lat = -8.6 + w * 17.2, ds = 8 + i * 5.2, y = Math.abs(lat) < 4 ? 4.6 + hsh(i, 7) * 2 : -.8 + hsh(i, 7) * 5 + Math.sin(T + i), m = ["g0Ball", "g0BallB", "g0BallC"][i % 3], p = at(s + ds, lat), fy = y + (FLOOR + .55 - y) * fall;
            D.push({m, x: p.x, y: fy, z: p.z, yaw: p.yaw, rz: T * 3 + i}); if(i % 3 === 0) D.push({m: "g0Stripe", x: p.x, y: fy, z: p.z, yaw: p.yaw, rz: T * 3 + i}); }
        const a = (T * .2) % 2, w = a < 1 ? a : 2 - a; robot("cs3_po", s + 44, -6.8 + w * 13.6, 4.4, {rz: T * 6}); robot("cs3_do", s + 66, -5.2, .2, {spin: T * 3.2, rz: .3}); } }
    // ⑤ 温室：葉っぱと 水の 玉が ふわふわ
    { const s = M.garden; scatter(["g0Leaf", "g0Leaf", "g0Water", "cs3_g_cactus", "g0Leaf", "g0Bub"], s, 40, 307, 1.0); if(near(s + 52, 100, 20)){ robot("cs3_po", s + 48, -5.0, .2, {rz: .2}); float("cs3_g_cactus", s + 56, 4.6, 1.2, 33, 1.6); robot("cs3_do", s + 57, 4.8, -1.2, {rz: -.5}); } }
    // ⑥ ねる部屋：まくら・おふろ。ポンコは さかさまで ねむる
    { const s = M.sleep; scatter(["g0Pillow", "g0Pillow", "cs3_g_clock", "cs3_g_sock", "g0Pillow", "cs3_g_balloons"], s, 26, 401, 1.0);
        if(near(s + 56, 120, 25)){ float("cs3_g_bathtub", s + 40, 5.4, 1.4, 41, 1.8); float("cs3_g_duck", s + 40, 5.4, 2.8, 41, 1.4); robot("cs3_po", s + 56, -4.4, 2.2, {rz: Math.PI}); for(let i = 0; i < 4; i++){ const f = (T * .28 + i / 4) % 1, p = at(s + 56, -4.4 * pf + f * .8); glow(p.x, 3.4 + f * 2.2, p.z, .3 + f * .6, [.8, .85, 1], .8 * (1 - f) * (1 - grav)); } robot("cs3_do", s + 68, 5.0, -.8, {rz: -1.1}); } }
    // ⑦ 大きな 窓 → 重力スイッチ オン：ぜんぶ 落ちる（とまる ところの 目の前で）
    { const s = M.grav; scatter(["cs3_g_duck", "cs3_g_donut", "g0BallB", "g0Pillow", "cs3_g_sock", "cs3_g_teapot", "cs3_g_fish", "cs3_g_boot"], s - 6, 24, 503, 1.1);
        if(near(Len, 130, 60)){ const items = ["cs3_g_duck", "g0Pillow", "cs3_g_donut", "g0BallB", "cs3_g_boot", "cs3_g_teapot", "cs3_g_fish", "cs3_g_sock"];
            for(let i = 0; i < 26; i++){ const side = i % 2 ? 1 : -1; float(items[i % 8], Len - 22 + hsh(i, 61) * 36, side * (3.9 + hsh(i, 62) * 4), -.5 + hsh(i, 63) * 5.5, 600 + i, .9 + hsh(i, 64) * .5); }
            robot("cs3_do", Len + 10, -4.2, .6, {rz: .15}); robot("cs3_po", Len + 9, 4.2, 2.0, {rz: Math.sin(T) * .6, head: true});
            const p = at(Len + 3, -4.6); D.push({m: grav > .02 ? "g0Ball" : "g0BallB", x: p.x, y: FLOOR + 4.2, z: p.z, yaw: 0, sx: .9, sy: .9 - grav * .4, sz: .9}); glow(p.x, FLOOR + 4.4, p.z, 2.2, grav > .02 ? [1, .35, .25] : [1, .85, .3], .5);
            // 落ちた ときの けむりと 星
            const k = (cs - (Len - 26)) / 14; if(k > 0 && k < 1) for(let i = 0; i < 40; i++){ const q = at(Len - 20 + hsh(i, 8) * 30, (i % 2 ? 1 : -1) * (4 + hsh(i, 9) * 4) * pf); glow(q.x, FLOOR + .4 + k * 1.8, q.z, .7 + k * 1.8, [1, .92, .75], .5 * (1 - k)); }
            if(grav > .9) for(let i = 0; i < 5; i++){ const a = T * 3 + i / 5 * TAU, q = at(Len + 9 + Math.sin(a) * .8, 4.2 * pf + Math.cos(a) * .8); glow(q.x, FLOOR + 2.6, q.z, .55, [1, .9, .3], .9, "star"); } } }
}
