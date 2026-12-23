// ===== ものがたりの 4D ライド（明示・危機一髪）の 絵の どだい =====
//  AI学園（df-x-aigaku-art.js）と おなじ 作り：大きな スクリーン・おもいでの ろうか・ゾーンごとの ゆか・そうこうの ろうか。
//  どの かざりも「みちから 4m いじょう はなして」おく（すりぬけ ぼうし）。 虫・くもの巣のような もようは 使わない。
import {TAU, clamp, rng} from "./df-xlib.js";

export const mixc = (a, b, k) => { const f = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const p = f(a), q = f(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, "0")).join(""); };

export function makeArt({P, id, seed, imgs, memImgs}){
    const {plan, pos, screenAt} = P;
    let SCL = null, MFL = null;
    const PEOPLE = [], PYL = [];
    function screenList(){
        if(SCL) return SCL;
        const out = [], PL = plan(), pp = []; for(let s = 0; s < PL.path.total; s += 2){ const q = pos(s, 0); pp.push([q.x, q.z, q.y]); }
        const clear = (x, z, yaw, w, y) => { const ex = Math.cos(yaw), ez = -Math.sin(yaw), h = w / 2 + 3, ax = x - ex * h, az = z - ez * h, dx = ex * 2 * h, dz = ez * 2 * h, L2 = dx * dx + dz * dz;
            for(const [px, pz, py] of pp){ if(Math.abs(py - y) > 24) continue; let t = ((px - ax) * dx + (pz - az) * dz) / L2; t = Math.max(0, Math.min(1, t)); if(Math.hypot(px - ax - dx * t, pz - az - dz * t) < 9) return false; } return true; };
        for(const z of PL.Z){ if(!z.scr) continue; const A = screenAt(z), yaw = A.yaw + Math.PI, [fx, fz] = A.f, [rx, rz] = A.r, y = A.base.y + 3.2;
            out.push({img: z.scr[0], x: A.base.x - fx * .45, y, z: A.base.z - fz * .45, yaw, w: 40, h: 22.5, zid: z.id, main: 1, f: A.f});
            for(const sd of [-1, 1]){ const yw = A.yaw + Math.PI - sd * .42, qx = A.base.x + rx * sd * 33 - fx * 7.45, qz = A.base.z + rz * sd * 33 - fz * 7.45; if(!clear(qx, qz, A.yaw - sd * .42, 21, y)) continue;
                out.push({img: z.scr[sd < 0 ? 1 : 2], x: qx, y: y + .5, z: qz, yaw: yw, w: 21, h: 11.8, zid: z.id, side: sd}); } }
        return SCL = out;
    }
    const nearScreen = (x, z, r) => { for(const sc of screenList()){ const ex = Math.cos(sc.yaw), ez = -Math.sin(sc.yaw), h = sc.w / 2 + 1, ax = sc.x - ex * h, az = sc.z - ez * h, dx = ex * 2 * h, dz = ez * 2 * h, L2 = dx * dx + dz * dz; let t = ((x - ax) * dx + (z - az) * dz) / L2; t = Math.max(0, Math.min(1, t)); if(Math.hypot(x - ax - dx * t, z - az - dz * t) < r) return true; } return false; };
    function memoryFrames(){
        if(MFL) return MFL;
        const z = plan().S0("farewell"), a = z.sH - 4, out = []; let k = 0;
        for(let i = 0; i < 6; i++) for(const sd of [-1, 1]){
            const s = a + i * 6.4 + (sd > 0 ? 3.2 : 0), p = pos(s, sd * 10.6), c = pos(s, 0), nx0 = c.x - p.x, nz0 = c.z - p.z, L = Math.hypot(nx0, nz0) || 1, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), ca = Math.cos(.95), sa = Math.sin(.95);
            const nx = nx0 / L * ca - fx * sa, nz = nz0 / L * ca - fz * sa;
            if(nearScreen(p.x, p.z, 9)) continue;
            out.push({img: memImgs[k % memImgs.length], x: p.x, y: p.y + 1.3, z: p.z, w: 6.4, h: 3.6, yaw: Math.atan2(nx, nz), i: k++, sd, s});
        }
        return MFL = out;
    }
    const propFiles = () => imgs.map((n) => "prop/" + n);
    //  ステージの どだい：ゆか・そうこうの ろうか・スクリーンの わく。 かえり値の 道具で ゾーンごとの かざりを 足す
    function base(K, COL, opt){
        const {box, cyl, sph, pln} = K.h, L = K.mk(id, {tex: "tile", cloudA: .7, glowTint: [.85, .85, .85, .85]}), S = L.solid, G = L.ground, GL = L.glow, CL = L.cloud;
        const PL = plan(), Z = PL.Z, rnd = rng(seed), R_ = (a, b) => a + rnd() * (b - a);
        const SS = (z) => { const nx = PL.Z[z.i + 1]; return (nx ? nx.turn : 40) > 0 ? -1 : 1; };
        const bx = (Q, s, lat, y, w, h, d, c, dy, rx, rz) => { const p = pos(s, lat); box(Q, p.x, p.y + y, p.z, w, h, d, c, p.yaw + (dy || 0), rx || 0, rz || 0); };
        const cy_ = (Q, s, lat, y, rt, rb, h, c, sg) => { const p = pos(s, lat); cyl(Q, p.x, p.y + y, p.z, rt, rb, h, c, sg || 8); };
        const sp_ = (Q, s, lat, y, r, c, sy, sg) => { const p = pos(s, lat); sph(Q, p.x, p.y + y, p.z, r, c, sy || 1, sg || 7); };
        const man = (n, s, lat, sc) => { const p = pos(s, lat); PEOPLE.push({m: "guest" + (n % 6), x: p.x, y: p.y - .35, z: p.z, s, sc: sc || 1.25, ph: rnd() * TAU}); };
        const figure = (m, s, lat, y, sc) => { const p = pos(s, lat); PEOPLE.push({m, x: p.x, y: p.y + (y || 0) - .35, z: p.z, s, sc: sc || 1.3, ph: rnd() * TAU, still: 1}); };
        const ROOM = (z) => ({a: z.sH - 8, b: z.s1 - 6});
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for(const q of PL.path.pts){ x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[2]); z1 = Math.max(z1, q[2]); }
        pln(G, (x0 + x1) / 2, -150, (z0 + z1) / 2, x1 - x0 + 1400, z1 - z0 + 1400, opt.floor || "#0c0e1c", 120, 120);
        for(const z of Z){ if(opt.noGround && opt.noGround.indexOf(z.id) >= 0) continue; const c = mixc(COL[z.id][1], "#000000", .3);
            for(let s = z.s0; s < z.s1 + 8; s += 12){ const p = pos(s, 0); if(opt.maxGroundY != null ? p.y > opt.maxGroundY : p.y > 2) continue; pln(G, p.x, .02 + z.i * .0008, p.z, 40, 40, c, 6, 6); } }
        for(const z of Z){ if(opt.noHall.indexOf(z.id) >= 0) continue; const [wc0, , c1, c2] = COL[z.id], wc = wc0;
            for(let s = z.s0 + 2; s < z.sH + 1; s += 6){ const p = pos(s, 0); if(opt.maxGroundY != null ? p.y > opt.maxGroundY : p.y > 2) continue;
                for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 8) continue; bx(S, s, sd * 7.6, 0, .5, 6.2, 6.4, wc); bx(GL, s, sd * 7.3, 3.4, .1, .22, 5.6, c1); }
                bx(S, s, 0, 6.3, 16, .5, 6.4, mixc(wc, "#101018", .5)); bx(GL, s, 0, 6.0, 4, .12, .3, c2); } }
        for(const sc of screenList()){ const z = PL.S0(sc.zid), c = COL[sc.zid][2], A = screenAt(z), w = sc.w, h = sc.h, hy = sc.yaw + Math.PI;
            const cx = sc.x + A.f[0] * .45, cz = sc.z + A.f[1] * .45, ex = Math.cos(hy), ez = -Math.sin(hy);
            box(S, cx, sc.y - .3, cz, w + 1.6, h + 1.2, .5, "#0a0c18", hy); box(S, cx, sc.y + h / 2 + .45, cz, w + 1.6, .22, .56, c, hy);
            box(GL, cx - Math.sin(hy) * -.3, sc.y - .5, cz - Math.cos(hy) * -.3, w + 1.8, .16, .1, c, hy); for(const sd of [-1, 1]) box(GL, cx + ex * sd * (w / 2 + .8), sc.y - .3, cz + ez * sd * (w / 2 + .8), .16, h + 1.2, .12, c, hy);
            if(sc.main){ for(const sd of [-1, 1]) cyl(S, cx + ex * sd * (w / 2 + 2.2), sc.y - 3.2, cz + ez * sd * (w / 2 + 2.2), .5, .7, h + 3.2, "#1c2040", 8); } }
        return {L, S, G, GL, CL, PL, Z, rnd, R_, SS, bx, cy_, sp_, man, figure, ROOM, box, cyl, sph, pln, model: (n) => K.h.model(n).prims};
    }
    return {screenList, nearScreen, memoryFrames, propFiles, base, PEOPLE, PYL};
}
//  タイムスリップ・トンネルの 輪（AI学園と おなじ）
export function ringTunnel(B, pos, z, cs_, kind){
    const {S, GL, box, bx} = B;
    for(let s = z.s0 + 4, k = 0; s < z.s1 + 10; s += kind === "ring" ? 3.4 : 7, k++){ const p = pos(s, 0), n = 14, R = 6.4;
        if(kind === "ring"){ for(let i = 0; i < n; i++){ const an = i / n * TAU + k * .22, cx_ = Math.cos(an) * R, cy2 = 2.6 + Math.sin(an) * R; box(GL, p.x + Math.cos(p.yaw) * cx_, p.y + cy2, p.z - Math.sin(p.yaw) * cx_, 1.9, .5, .5, i % 2 ? cs_[2] : cs_[3], p.yaw, 0, an + Math.PI / 2); } }
        else { const R2 = 5.2; for(const [lat, y, w, h] of [[-R2, 3, .35, 6.4], [R2, 3, .35, 6.4], [0, 6.2, 10.7, .35], [0, -.15, 10.7, .3]]) bx(GL, s, lat, y, w, h, .4, k % 3 === 0 ? cs_[2] : cs_[3]); } }
}
export {clamp};
