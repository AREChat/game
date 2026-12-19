// 地面に ぴったり かさなった 面（チカチカ＝Zファイティング）を なくす
//  同じ ばしょ・ほぼ 同じ 高さで かさなる 『ゆかの 板』を、見える 順に 少しずつ（1.5cm きざみ）うかせて ぶつからないように する。
//  ・同じ 世界（main／各 のりものの 世界／チーズいせきの へや など）の 中だけを しらべる
//  ・同じ そう・同じ 色の 板どうしは そのまま（見た目が かわらない）
//  ・たかさ 0.6m 未満の 『はこ』と 『いた』だけ。 とんがり・かたむいた ものは さわらない
const GAP = .025, STEP = .015, MAXK = 7, TOPMAX = .6;
const groupOf = (id) => { id = String(id || ""); const i = id.indexOf("_"); if(i < 0) return "main"; const head = id.slice(0, i), m = id.match(/_r(\d+)(?:_|$)/); return head + (m ? "_r" + m[1] : ""); };
const rectOf = (x, z, w, d, ry) => { const c = Math.cos(ry || 0), s = Math.sin(ry || 0); return {x, z, hw: w / 2, hd: d / 2, c, s, r: Math.hypot(w, d) / 2}; };
// ぎりぎり ふれあう だけは むし（0.02m いじょう かさなる とき だけ）
function overlap(A, B){
    const dx = B.x - A.x, dz = B.z - A.z, rr = A.r + B.r; if(dx * dx + dz * dz >= rr * rr) return false;
    for(const [R, O] of [[A, B], [B, A]]){
        // R の 2つの じく（ローカル x = (c, -s)、ローカル z = (s, c)）に O の 4すみを とうえい
        for(const ax of [[R.c, -R.s, R.hw], [R.s, R.c, R.hd]]){
            const cx = (O.x - R.x) * ax[0] + (O.z - R.z) * ax[1];
            const ex = Math.abs(O.c * ax[0] - O.s * ax[1]) * O.hw + Math.abs(O.s * ax[0] + O.c * ax[1]) * O.hd;
            if(Math.abs(cx) - ex >= ax[2] - .02) return false;
        }
    }
    return true;
}
export function deconflict(layers){
    const F = [];
    layers.forEach((L, li) => {
        const id = String(L.id || ""); if(/(^|_)glow$/.test(id) || id === "pshadow" || L.add) return;
        const g = groupOf(id);
        (L.prims || []).forEach((p, pi) => {
            if(p.rx || p.rz) return;
            let top;
            if(p.t === "p") top = p.y || 0;
            else if(p.t === "b"){ if(!(p.h > 0) || !(p.w > 0) || !(p.d > 0)) return; top = (p.y || 0) + p.h; }
            else return;
            if(top >= TOPMAX || top < -1) return;
            F.push({p, g, li, pi, id, c: p.c || "", top, R: rectOf(p.x, p.z, p.w, p.d, p.ry), big: Math.max(p.w, p.d) > 60, y0: top});
        });
    });
    F.sort((a, b) => a.top - b.top || a.li - b.li || a.pi - b.pi);
    const byG = {};
    let moved = 0;
    for(const f of F){
        const G = byG[f.g] || (byG[f.g] = {cells: new Map(), bigs: [], all: 0});
        const cellsOf = (R) => { const out = []; for(let gx = Math.floor((R.x - R.r) / 8); gx <= Math.floor((R.x + R.r) / 8); gx++) for(let gz = Math.floor((R.z - R.r) / 8); gz <= Math.floor((R.z + R.r) / 8); gz++) out.push(gx + "," + gz); return out; };
        let cand = null;
        if(f.big) cand = G.all ? [...G.cells.values()].flat().concat(G.bigs) : G.bigs;
        else { cand = [...G.bigs]; for(const k of cellsOf(f.R)) { const a = G.cells.get(k); if(a) for(const o of a) cand.push(o); } }
        let k = 0;
        for(; k <= MAXK; k++){
            const t = f.y0 + k * STEP; let bad = false;
            for(const o of cand){ if(Math.abs(o.top - t) >= GAP) continue; if(o.id === f.id && o.c === f.c) continue; if(overlap(f.R, o.R)){ bad = true; break; } }
            if(!bad) break;
        }
        if(k > MAXK) k = MAXK;
        if(k){ const dlt = k * STEP; f.p.y = (f.p.y || 0) + dlt; f.top = f.y0 + dlt; moved++; }
        G.all++;
        if(f.big) G.bigs.push(f); else for(const c of cellsOf(f.R)){ let a = G.cells.get(c); if(!a){ a = []; G.cells.set(c, a); } a.push(f); }
    }
    return moved;
}
