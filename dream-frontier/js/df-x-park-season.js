// ===== 園内の きせつの かざり（2026-12-24）=====
//  のりばや 待ち列には かざりが あるのに、 園内を あるいて いる ときは 雪や 紙ふぶき だけ だった。
//  6くぶん（クリスマス／お正月／1月／春／夏／秋）の おきもの、 大きな 道の 花づな（ガーランド）、 ひろばの 入口の 大きな かざり。
//  ばしょは 一度だけ さがして、 道・たてもの・かざり・のりもの・ひとの とおる ところ から はなす（すりぬけないように あたりはんていも つける）。
import {dfPeriod} from "./df-date.js";
import {decorModels, LIGHT, PK} from "./df-x-season-decor.js";
import {floorModels} from "./df-x-station-season.js";
import {SKY_PTS, MINE_PTS, BOAT_PTS, SPLASH_PTS, GHOST_PTS, SAFARI_PTS, SHIP_PTS, ROADS, ATTRACTIONS, QUARTET} from "./df-data.js";
import {SHOPS} from "./df-x-shops.js";

const TRK = [SKY_PTS, MINE_PTS, BOAT_PTS, SPLASH_PTS, GHOST_PTS, SAFARI_PTS, SHIP_PTS];
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz; let t = L2 ? ((x - a[0]) * dx + (z - a[1]) * dz) / L2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const GUEST_R = [0, 1, 2, 3, 4, 5].map((i) => (5 + i * 1.7) * 1.7);   // まわる お客さんの 道（df-game.js の guests と おなじ）
let PLAN = null;

// ばしょが あいて いるか（r：かざりの 半径）
function blocked(g, x, z, r, lake){
    const W = g.world, b = W.bounds; if(x < b.x0 + 2 || x > b.x1 - 2 || z < b.z0 + 2 || z > b.z1 - 2) return true;
    if(Math.abs(x) < 11 && z < -66 && z > -106) return true;                       // 入園の ながれ（チケット・手荷物けんさ・ゲート）
    if(lake && lake(x, z)) return true;
    for(const q of ROADS) if(segD(x, z, [q[0], q[1]], [q[2], q[3]]) < q[4] / 2 + r + .2) return true;
    for(const T of TRK) for(let i = 0; i < T.length; i++) if(segD(x, z, T[i], T[(i + 1) % T.length]) < 3.2 + r) return true;
    for(const q of W.solids) if(Math.hypot(x - q.x, z - q.z) < q.r + r + .7) return true;
    for(const q of W.props){ const m = Math.max((q.w || 0) * .5, (q.h || 0) * .25, .5) + r; if(Math.hypot(q.x - x, q.z - z) < m) return true; }
    for(const a of ATTRACTIONS){ if(a.board && Math.hypot(x - a.board.x, z - a.board.z) < (a.board.r || 3.6) + r + 2) return true; if(a.stand && Math.hypot(x - a.stand.x, z - a.stand.z) < r + 3) return true; }
    for(const s of SHOPS) if(Math.hypot(x - s.x, z - s.z) < 5.5 + r) return true;
    for(const q of QUARTET) if(q.at && Math.hypot(x - q.at[0], z - q.at[1]) < 2.5 + r) return true;
    for(const q of W.guides || []) if(Math.hypot(x - q.x, z - q.z) < 2.5 + r) return true;
    { const rr = Math.hypot(x, z - 2); if(rr < 8 + r) return true; for(const R of GUEST_R) if(Math.abs(rr - R) < 1.6 + r) return true; if(Math.abs(Math.hypot(x, z) - 17) < 2.6 + r) return true; }   // 噴水・お客さん・パレード
    return false;
}

function plan(g, lake){
    if(PLAN && PLAN.world === g.world) return PLAN;
    const items = [], arches = [], big = [], far = (x, z, d) => items.every((q) => Math.hypot(q.x - x, q.z - z) >= d) && big.every((q) => Math.hypot(q.x - x, q.z - z) >= d + 2);
    // ひろばの 北の 入口の 左右に 大きな かざり
    for(const sx of [-1, 1]){ let best = null;
        for(let x = 7; x <= 26; x += .5) for(let z = -44; z <= -18; z += .5){ const px = sx * x, d = Math.hypot(x - 11, z + 31); if((!best || d < best.d) && !blocked(g, px, z, 2.2, lake)) best = {x: px, z, d}; }
        if(best) big.push({x: best.x, z: best.z, yaw: Math.atan2(-best.x, 2 - best.z), sc: 3}); }
    // 道の わきの おきもの（道の ほうを むく）
    ROADS.forEach((q, ri) => { const dx = q[2] - q[0], dz = q[3] - q[1], L = Math.hypot(dx, dz); if(L < 8) return; const ux = dx / L, uz = dz / L;
        for(let s = 4, i = 0; s < L - 3; s += 8, i++) for(const sd of [-1, 1]){ if(items.length >= 150) return; const sc = 1.45 + ((i + ri) % 3) * .12;
            for(const off of [1.4, 2.6, 3.8]){ const lat = q[4] / 2 + off, x = q[0] + ux * s - uz * sd * lat, z = q[1] + uz * s + ux * sd * lat;
                if(!far(x, z, 5.5) || blocked(g, x, z, .5 * sc, lake)) continue; items.push({x, z, yaw: Math.atan2(uz * sd, -ux * sd), sc, k: (i + ri + (sd > 0 ? 1 : 0)) % 3}); break; } }
    });
    // 大きな 道を またぐ 花づな（頭より 上。 柱は 道の そと）
    ROADS.forEach((q) => { const w = q[4]; if(w < 6 || w > 16) return; const dx = q[2] - q[0], dz = q[3] - q[1], L = Math.hypot(dx, dz); if(L < 14) return; const ux = dx / L, uz = dz / L;
        for(let s = 6; s < L - 4; s += 13){ const half = w / 2 + .7, cx = q[0] + ux * s, cz = q[1] + uz * s, pa = [cx - uz * half, cz + ux * half], pb = [cx + uz * half, cz - ux * half];
            const ok = [pa, pb].every(([x, z]) => W_clear(g, x, z) && !(Math.abs(x) < 11 && z < -66)); if(!ok || arches.some((a) => Math.hypot(a.cx - cx, a.cz - cz) < 9)) continue;
            arches.push({cx, cz, pa, pb, ax: -uz, az: ux, len: half * 2, yaw: Math.atan2(-ux, -uz)}); } });
    // あたりはんてい（いちど だけ）
    for(const q of items) g.world.solids.push({x: q.x, z: q.z, r: .42 * q.sc});
    for(const q of big) g.world.solids.push({x: q.x, z: q.z, r: .6 * q.sc});
    for(const a of arches) for(const [x, z] of [a.pa, a.pb]) g.world.solids.push({x, z, r: .22});
    return PLAN = {world: g.world, items, arches, big};
}
// 柱の ばしょ：道・たてもの・かざり・レールと ぶつからない
function W_clear(g, x, z){
    const W = g.world;
    for(const q of ROADS) if(segD(x, z, [q[0], q[1]], [q[2], q[3]]) < q[4] / 2 + .3) return false;
    for(const T of TRK) for(let i = 0; i < T.length; i++) if(segD(x, z, T[i], T[(i + 1) % T.length]) < 2.6) return false;
    for(const q of W.solids) if(Math.hypot(x - q.x, z - q.z) < q.r + .5) return false;
    for(const q of W.props) if(Math.hypot(q.x - x, q.z - z) < Math.max((q.w || 0) * .4, .4)) return false;
    return true;
}

export const parkPlanNow = () => PLAN;   // テスト用
let built = false;
export const parkSeason = {
    build(K){
        if(built) return; built = true; decorModels(K);
        const P = K.h.model("sx_pk_pole").prims, cyl = (x, y, z, rt, rb, h, c) => P.push({t: "c", x, y, z, rt, rb, h, c, seg: 8, rx: 0, ry: 0, rz: 0});
        cyl(0, 0, 0, .2, .24, .3, "#8a6a3a"); cyl(0, .3, 0, .07, .09, 4.1, "#c8a050"); K.h.sph(P, 0, 4.55, 0, .17, "#ffd24a", 1, 7);
    }
};

// 園内に いる ときの かざり（カメラが 園内に あれば、歩き・のりもの どちらでも 出す＝ぱっと 消えない）
export function parkSeasonDyn(g, D, lake){
    if(!built || !g.world || g.inShop) return; const c = (window.AREsettings && window.AREsettings.get()) || {}; if(c.saver) return;
    let eye; try{ eye = g.camera().eye; }catch(_e){ return; }
    const b = g.world.bounds; if(!eye || eye[0] < b.x0 - 10 || eye[0] > b.x1 + 10 || eye[2] < b.z0 - 10 || eye[2] > b.z1 + 10) return;
    const P = plan(g, lake), per = dfPeriod(g), FL = floorModels(per), LC = LIGHT[per], k = PK[per], T = g.t;
    const near = (x, z, r) => Math.abs(x - eye[0]) < r && Math.abs(z - eye[2]) < r;
    const lt = (x, y, z, i, w, a) => D.push({s: "glow", x, y, z, w, h: w, c: LC[i % LC.length], a: a * (.75 + .25 * Math.sin(T * 2 + i * 1.7))});
    P.big.forEach((q, i) => { D.push({m: FL[0], x: q.x, y: 0, z: q.z, yaw: q.yaw, sx: q.sc, sy: q.sc, sz: q.sc}); for(let j = 0; j < 6; j++){ const a = j * 1.05 + i; lt(q.x + Math.cos(a) * q.sc * .42, .5 + j * .36 * q.sc, q.z + Math.sin(a) * q.sc * .42, j + i, .55, .6); } });
    let n = 0;
    for(let i = 0; i < P.items.length && n < 60; i++){ const q = P.items[i]; if(!near(q.x, q.z, 55)) continue; n++;
        D.push({m: FL[q.k], x: q.x, y: 0, z: q.z, yaw: q.yaw, sx: q.sc, sy: q.sc, sz: q.sc}); if(near(q.x, q.z, 30)) lt(q.x, 1.3 * q.sc, q.z, i, 1.3, .22); }
    P.arches.forEach((a, i) => { if(!near(a.cx, a.cz, 65)) return;
        for(const [x, z] of [a.pa, a.pb]) D.push({m: "sx_pk_pole", x, y: 0, z, yaw: 0});
        const seg = Math.max(1, Math.round(a.len / 3)), sl = a.len / seg;
        for(let j = 0; j < seg; j++){ const t = -a.len / 2 + sl * (j + .5), x = a.cx + a.ax * t, z = a.cz + a.az * t; D.push({m: "sx_sw_" + k, x, y: 4.5, z, yaw: a.yaw, sx: sl / 3, sy: 1, sz: 1}); lt(x, 4.05, z, i + j, .6, .55); }
    });
}
