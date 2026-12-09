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
