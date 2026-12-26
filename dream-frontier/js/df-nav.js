// ===== オートプレイの みちあんない：みち（ROADS と ひろばの つなぎ）の うえだけを とおる ルートを つくる =====
//   たてものや 絵の かべを すりぬけず、みちに そって アトラクションの いりぐちへ いく。
import {ROADS, ROAD_LINKS} from "./df-data.js";

let G = null;
const key = (x, z) => Math.round(x * 2) + "," + Math.round(z * 2);

function build(){
    const segs = ROADS.map((r) => [r[0], r[1], r[2], r[3]]).concat(ROAD_LINKS.map((r) => [r[0], r[1], r[2], r[3]]));
    const nodes = [], idx = {}, node = (x, z) => { const k = key(x, z); if(idx[k] === undefined){ idx[k] = nodes.length; nodes.push({x, z, e: []}); } return idx[k]; };
    const edges = [];   // [a, b, len]
    for(let i = 0; i < segs.length; i++){
        const A = segs[i], dx = A[2] - A[0], dz = A[3] - A[1], L2 = dx * dx + dz * dz, ts = [0, 1];
        if(L2 < 1e-6) continue;
        for(let j = 0; j < segs.length; j++){
            if(i === j) continue; const B = segs[j];
            for(const [px, pz] of [[B[0], B[1]], [B[2], B[3]]]){   // ほかの みちの はしが この みちの うえに あれば、そこで わける
                const t = ((px - A[0]) * dx + (pz - A[1]) * dz) / L2; if(t <= .001 || t >= .999) continue;
                if(Math.hypot(A[0] + dx * t - px, A[1] + dz * t - pz) < .75) ts.push(t);
            }
            const ex = B[2] - B[0], ez = B[3] - B[1], den = dx * ez - dz * ex;   // まじわる ところ
            if(Math.abs(den) > 1e-6){ const t = ((B[0] - A[0]) * ez - (B[1] - A[1]) * ex) / den, u = ((B[0] - A[0]) * dz - (B[1] - A[1]) * dx) / den; if(t > .001 && t < .999 && u > .001 && u < .999) ts.push(t); }
        }
        ts.sort((p, q) => p - q);
        let prev = null;
        for(const t of ts){ const x = A[0] + dx * t, z = A[1] + dz * t, n = node(x, z); if(prev !== null && prev !== n){ const L = Math.hypot(nodes[n].x - nodes[prev].x, nodes[n].z - nodes[prev].z); edges.push([prev, n, L]); } prev = n; }
    }
    for(const [a, b, L] of edges){ nodes[a].e.push([b, L]); nodes[b].e.push([a, L]); }
    return {nodes, edges};
}

// いちばん ちかい みちの てん（edges の うえ）
function snap(g, x, z){
    let best = null, bd = 1e9;
    for(let i = 0; i < g.edges.length; i++){
        const [a, b] = g.edges[i], A = g.nodes[a], B = g.nodes[b], dx = B.x - A.x, dz = B.z - A.z, L2 = dx * dx + dz * dz;
        let t = L2 ? ((x - A.x) * dx + (z - A.z) * dz) / L2 : 0; t = Math.max(0, Math.min(1, t));
        const px = A.x + dx * t, pz = A.z + dz * t, d = Math.hypot(x - px, z - pz);
        if(d < bd){ bd = d; best = {e: i, t, x: px, z: pz, d}; }
    }
    return best;
}

// (sx,sz) から (tx,tz) へ：みちの うえの とおりみち（[x,z] の ならび）。みちが なければ null
export function navRoute(sx, sz, tx, tz, solids){
    const R0 = navRoute0(sx, sz, tx, tz); return R0 && solids ? avoid(R0, solids) : R0;
}
// ルートが たてもの・かべ（円の しょうがいぶつ）の なかを とおる ところは、まわりこむ ちゅうけいてんを たす（2026-12-09：スカイ・コースト あたりで かべに ぶつかって ちかみちに なっていた）
function avoid(R, solids){
    const PAD = 1.25, big = solids.filter((o) => o.r >= .75);
    for(let pass = 0; pass < 6; pass++){
        let changed = false; const out = [R[0]];
        for(let i = 0; i + 1 < R.length; i++){
            const [x0, z0] = R[i], [x1, z1] = R[i + 1], dx = x1 - x0, dz = z1 - z0, L2 = dx * dx + dz * dz; let hit = null, hd = 1e9;
            if(L2 > .01) for(const o of big){ let t = ((o.x - x0) * dx + (o.z - z0) * dz) / L2; t = Math.max(0, Math.min(1, t)); const px = x0 + dx * t, pz = z0 + dz * t, d = Math.hypot(o.x - px, o.z - pz), m = o.r + PAD - .2;
                if(d < m && t > .02 && t < .98 && d < hd){ hd = d; hit = {o, t, px, pz, d}; } }
            if(hit){ const {o, px, pz} = hit; let nx = px - o.x, nz = pz - o.z, nl = Math.hypot(nx, nz); if(nl < .01){ nx = -dz; nz = dx; nl = Math.hypot(nx, nz) || 1; } const k = (o.r + PAD) / nl; out.push([o.x + nx * k, o.z + nz * k]); changed = true; }
            out.push([x1, z1]);
        }
        R = out; if(!changed) break;
    }
    return R;
}
function navRoute0(sx, sz, tx, tz){
    if(!G) G = build();
    const g = G, S = snap(g, sx, sz), T = snap(g, tx, tz); if(!S || !T) return null;
    const N = g.nodes.length, vs = N, vt = N + 1;   // ばしょ の かりの てん（スタートと ゴール）
    const adj = (n) => {
        if(n === vs){ const [a, b, L] = g.edges[S.e]; return [[a, L * S.t], [b, L * (1 - S.t)]].concat(S.e === T.e ? [[vt, Math.abs(S.t - T.t) * L]] : []); }
        if(n === vt){ const [a, b, L] = g.edges[T.e]; return [[a, L * T.t], [b, L * (1 - T.t)]]; }
        let r = g.nodes[n].e.slice(); const ES = g.edges[S.e], ET = g.edges[T.e];
        if(n === ES[0]) r.push([vs, ES[2] * S.t]); if(n === ES[1]) r.push([vs, ES[2] * (1 - S.t)]);
        if(n === ET[0]) r.push([vt, ET[2] * T.t]); if(n === ET[1]) r.push([vt, ET[2] * (1 - T.t)]);
        return r;
    };
    const pos = (n) => n === vs ? [S.x, S.z] : n === vt ? [T.x, T.z] : [g.nodes[n].x, g.nodes[n].z];
    const dist = new Array(N + 2).fill(1e9), prev = new Array(N + 2).fill(-1), done = new Array(N + 2).fill(false);
    dist[vs] = 0;
    for(let it = 0; it < N + 2; it++){
        let u = -1, ud = 1e9; for(let i = 0; i < N + 2; i++) if(!done[i] && dist[i] < ud){ ud = dist[i]; u = i; }
        if(u < 0 || u === vt) break; done[u] = true;
        for(const [v, L] of adj(u)) if(dist[u] + L < dist[v]){ dist[v] = dist[u] + L; prev[v] = u; }
    }
    if(prev[vt] < 0 && vs !== vt) return null;
    const out = []; for(let n = vt; n >= 0; n = prev[n]){ out.push(pos(n)); if(n === vs) break; }
    out.reverse(); out.push([tx, tz]);
    return out;
}

// ===== こまかい ます目の みちさがし（A*）：2026-12-24 =====
//   自動プレイは 瞬間移動を やめて、かならず あるいて いく。 ます目（0.8m）で たてもの・かべ・池を よけ、みちの うえを 通りやすく する。
const CELL = .8;
let GRID = null;
function makeGrid(solids, bounds, wet){
    const x0 = bounds.x0, z0 = bounds.z0, nx = Math.ceil((bounds.x1 - x0) / CELL) + 1, nz = Math.ceil((bounds.z1 - z0) / CELL) + 1, N = nx * nz;
    const block = new Uint8Array(N), cost = new Float32Array(N).fill(1.9);
    const mark = (cx, cz, r, fn) => { const i0 = Math.max(0, Math.floor((cx - r - x0) / CELL)), i1 = Math.min(nx - 1, Math.ceil((cx + r - x0) / CELL)), j0 = Math.max(0, Math.floor((cz - r - z0) / CELL)), j1 = Math.min(nz - 1, Math.ceil((cz + r - z0) / CELL));
        for(let j = j0; j <= j1; j++) for(let i = i0; i <= i1; i++){ if(Math.hypot(x0 + i * CELL - cx, z0 + j * CELL - cz) <= r) fn(j * nx + i); } };
    for(const s of solids) mark(s.x, s.z, s.r + .48, (k) => { block[k] = 1; });
    if(wet) for(let j = 0; j < nz; j++) for(let i = 0; i < nx; i++){ const x = x0 + i * CELL, z = z0 + j * CELL; if(wet(x - .45, z) || wet(x + .45, z) || wet(x, z - .45) || wet(x, z + .45)) block[j * nx + i] = 1; }
    for(const [ax, az, bx, bz] of ROADS.map((r) => [r[0], r[1], r[2], r[3]]).concat(ROAD_LINKS.map((r) => [r[0], r[1], r[2], r[3]]))){ const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / .7)); for(let t = 0; t <= n; t++) mark(ax + (bx - ax) * t / n, az + (bz - az) * t / n, 2.2, (k) => { cost[k] = 1; }); }
    return {x0, z0, nx, nz, block, cost, solids, n: solids.length};
}
// (x,z) に いちばん ちかい 通れる ます（半径 max まで）
function freeNear(g, x, z, max){
    const ci = Math.round((x - g.x0) / CELL), cj = Math.round((z - g.z0) / CELL), R = Math.ceil(max / CELL); let best = -1, bd = 1e9;
    for(let dj = -R; dj <= R; dj++) for(let di = -R; di <= R; di++){ const i = ci + di, j = cj + dj; if(i < 0 || j < 0 || i >= g.nx || j >= g.nz) continue; const k = j * g.nx + i; if(g.block[k]) continue; const d = Math.hypot(g.x0 + i * CELL - x, g.z0 + j * CELL - z); if(d < bd){ bd = d; best = k; } }
    return best;
}
// まっすぐ いけるか（とちゅうの ますが すべて 通れて、もとの みちより 遠まわりの 地面に ならない）
function clear(g, ax, az, bx, bz, maxCost){
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / (CELL * .5)));
    for(let t = 0; t <= n; t++){ const i = Math.round((ax + (bx - ax) * t / n - g.x0) / CELL), j = Math.round((az + (bz - az) * t / n - g.z0) / CELL); if(i < 0 || j < 0 || i >= g.nx || j >= g.nz) return false; const k = j * g.nx + i; if(g.block[k] || g.cost[k] > maxCost) return false; }
    return true;
}
// extra：その ときだけ ある かべ（出口小屋など）。ます目の うつしに かきこんで、もとの ます目は かえない
function withExtra(g, extra){
    const block = g.block.slice();
    for(const s of extra){ const r = s.r + .48, i0 = Math.max(0, Math.floor((s.x - r - g.x0) / CELL)), i1 = Math.min(g.nx - 1, Math.ceil((s.x + r - g.x0) / CELL)), j0 = Math.max(0, Math.floor((s.z - r - g.z0) / CELL)), j1 = Math.min(g.nz - 1, Math.ceil((s.z + r - g.z0) / CELL));
        for(let j = j0; j <= j1; j++) for(let i = i0; i <= i1; i++) if(Math.hypot(g.x0 + i * CELL - s.x, g.z0 + j * CELL - s.z) <= r) block[j * g.nx + i] = 1; }
    return Object.assign({}, g, {block});
}
export function gridRoute(sx, sz, tx, tz, solids, bounds, wet, extra){
    if(!GRID || GRID.solids !== solids || GRID.n !== solids.length) GRID = makeGrid(solids, bounds, wet);
    const g = extra && extra.length ? withExtra(GRID, extra) : GRID, S = freeNear(g, sx, sz, 6), T = freeNear(g, tx, tz, 9); if(S < 0 || T < 0) return null;
    const nx = g.nx, N = nx * g.nz, G = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N);
    const tx0 = T % nx, tz0 = (T / nx) | 0, H = (k) => { const dx = Math.abs(k % nx - tx0), dz = Math.abs(((k / nx) | 0) - tz0); return Math.max(dx, dz) + .4142 * Math.min(dx, dz); };
    const hk = [], hv = [];   // ヒープ（いちばん 小さい ものを 先に）
    const push = (k, v) => { let i = hk.length; hk.push(k); hv.push(v); while(i > 0){ const p = (i - 1) >> 1; if(hv[p] <= v) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
    const pop = () => { const top = hk[0], k = hk.pop(), v = hv.pop(), n = hk.length; if(n){ let i = 0; for(;;){ let c = i * 2 + 1; if(c >= n) break; if(c + 1 < n && hv[c + 1] < hv[c]) c++; if(hv[c] >= v) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; } return top; };
    G[S] = 0; push(S, H(S));
    const DIR = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
    let found = false;
    while(hk.length){
        const u = pop(); if(shut[u]) continue; shut[u] = 1; if(u === T){ found = true; break; }
        const ui = u % nx, uj = (u / nx) | 0;
        for(const [di, dj, w] of DIR){ const i = ui + di, j = uj + dj; if(i < 0 || j < 0 || i >= nx || j >= g.nz) continue; const v = j * nx + i; if(g.block[v] || shut[v]) continue;
            if(di && dj && (g.block[uj * nx + i] || g.block[j * nx + ui])) continue;   // かどを かすめない
            const c = G[u] + w * (g.cost[u] + g.cost[v]) * .5; if(c < G[v]){ G[v] = c; from[v] = u; push(v, c + H(v)); } }
    }
    if(!found) return null;
    const cells = []; for(let k = T; k >= 0; k = from[k]){ cells.push(k); if(k === S) break; } cells.reverse();
    const P = cells.map((k) => [g.x0 + (k % nx) * CELL, g.z0 + ((k / nx) | 0) * CELL, g.cost[k]]);
    const out = [[P[0][0], P[0][1]]];
    for(let i = 0; i < P.length - 1; ){ let j = i + 1, mc = P[i][2]; for(let q = i + 1; q < P.length && q - i < 40; q++){ mc = Math.max(mc, P[q][2]); if(clear(g, P[i][0], P[i][1], P[q][0], P[q][1], mc)) j = q; } out.push([P[j][0], P[j][1]]); i = j; }
    if(Math.hypot(tx - out[out.length - 1][0], tz - out[out.length - 1][1]) > .5 && clear(g, out[out.length - 1][0], out[out.length - 1][1], tx, tz, 9)) out.push([tx, tz]);
    return out;
}
