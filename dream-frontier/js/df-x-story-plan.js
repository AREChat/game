// ===== ものがたりの 4D ライド（明示・危機一髪）の 時間わり・コース =====
//  AI学園と おなじ 作り：場面（ゾーン）ごとに「そうこう（はやい 走り）→ ひょうじ（ゆっくり すすみながら スクリーンを みる）」。
//  せりふの ながさ（声の ファイル）から 時間を きめる。 のりもの時間が AI学園（T）と おなじに なるように、ゾーンの おわりの 間（tail）を すこしずつ 調整する。
import {makePath} from "./df-path.js";
import {clamp, lerp, ease} from "./df-xlib.js";
const DEG = Math.PI / 180;
export const SCR_ANG = 44, SCR_DIST = 40, LEAD = 1.9, GAP = .6, TAIL = 2.7, ASK_WIN = 4.2;   // AI学園と おなじ
export const TARGET_T = 1189.5;   // AI学園の のりもの時間（びょう）

export function makePlan({lines, ZC, OX, OZ, asks, gap: GP = GAP}){
    let PL = null;
    function zonesWith(extra){
        const Z = []; let t = 0;
        for(const z of lines){
            const c = ZC[z.id], t0 = t, tH = t0 + c.app; let u = tH + (c.lead != null ? c.lead : LEAD), gap = GP; const L = [];
            for(const l of z.lines){ gap = l[4] != null ? l[4] : GP; L.push({k: l[0], who: l[1], text: l[2], dur: l[3], t: u, gap}); u += l[3] + gap; if(asks.indexOf(l[0]) >= 0) u += ASK_WIN; }
            const tail = Math.max(c.fast ? .6 : .9, (c.tail != null ? c.tail : TAIL) + (c.fast ? 0 : extra));
            const t1 = u - gap + tail; Z.push(Object.assign({id: z.id, t0, tH, t1, lines: L, i: Z.length}, c)); t = t1;
        }
        return Z;
    }
    function plan(){
        if(PL) return PL;
        const base = zonesWith(0), n = base.filter((z) => !z.fast).length, extra = (TARGET_T - base[base.length - 1].t1) / n;
        const Z = zonesWith(extra), T = Z[Z.length - 1].t1, DT = .05, N = Math.ceil(T / DT) + 1, S = new Float32Array(N + 2), V = new Float32Array(N + 2);
        let v = 0.6, s = 0, zi = 0;
        for(let i = 0; i <= N + 1; i++){
            const tt = i * DT; while(zi < Z.length - 1 && tt >= Z[zi].t1) zi++;
            const z = Z[zi], nx = Z[zi + 1];
            let tg;
            if(z.fast) tg = z.vapp * (tt - z.t0 < z.app ? 1 : (z.vhold / z.vapp));
            else if(tt < z.tH) tg = (tt - z.t0 < z.app - 3.2) ? z.vapp : z.vhold;     // そうこう：さいごの 3びょうで ブレーキ
            else tg = z.vhold;
            if(nx && z.t1 - tt < 1.2 && !z.fast) tg = nx.vapp * .6;                   // つぎの そうこうへ かそく
            if(z.id === "reveal" && z.t1 - tt < 4) tg = .12;
            v += (tg - v) * (1 - Math.exp(-DT * (tg > v ? 1.5 : 1.7))); s += v * DT; S[i] = s; V[i] = v;
        }
        const sAt = (tt) => { const q = clamp(tt / DT, 0, N - 1), i = Math.floor(q); return lerp(S[i], S[i + 1], q - i); };
        const vAt = (tt) => { const q = clamp(tt / DT, 0, N - 1), i = Math.floor(q); return lerp(V[i], V[i + 1], q - i); };
        for(const z of Z){ z.s0 = sAt(z.t0); z.sH = sAt(z.tH); z.s1 = sAt(z.t1); }
        const total = sAt(T) + 70;
        const yawAt = (q) => { let y = 0; for(const z of Z){ if(q <= z.s0) break; const u = clamp((q - z.s0) / Math.max(1, z.sH - z.s0), 0, 1); y += z.turn * DEG * ease(u); } return y; };
        const hAt = (q) => { let h = .35; for(const z of Z){ if(!z.dy || q <= z.s0) continue; const u = clamp((q - z.s0) / Math.max(1, z.sH - z.s0), 0, 1); h += z.dy * ease(z.dy < 0 ? clamp(u * 2.4, 0, 1) : u); } return h; };
        const pts = [[OX, OZ, .35]]; let x = 0, zz = 0;
        for(let q = 10; q <= total; q += 10){ const y = yawAt(q - 5); x += Math.sin(y) * 10; zz += Math.cos(y) * 10; pts.push([OX + x, OZ + zz, hAt(q)]); }
        const path = makePath(pts, false, 10);
        const zAt = (tt) => { for(let i = Z.length - 1; i >= 0; i--) if(tt >= Z[i].t0) return Z[i]; return Z[0]; };
        PL = {Z, T, sAt, vAt, zAt, path, total, S0: (id) => Z.find((z) => z.id === id)};
        return PL;
    }
    function pos(s, lat){
        const p0 = plan().path, p = p0.at(s), q = p0.at(s + 1), yaw = Math.atan2(q[0] - p[0], q[2] - p[2]);
        return {x: p[0] + Math.cos(yaw) * (lat || 0), y: p[1], z: p[2] - Math.sin(yaw) * (lat || 0), yaw, pit: Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2]))};
    }
    // スクリーンの ばしょ（ひょうじの おわりの いち から まっすぐ SCR_DIST さき）
    function screenAt(z){
        const P = plan(), p = pos(z.sH, 0), e = pos(z.s1 - 8, 0), nx = P.Z[z.i + 1], tn = nx ? nx.turn : 40;
        const ang = e.yaw + (tn > 0 ? -1 : 1) * SCR_ANG * DEG;
        const fx = Math.sin(ang), fz = Math.cos(ang), rx = Math.cos(ang), rz = -Math.sin(ang);
        const base = {x: e.x + fx * SCR_DIST, z: e.z + fz * SCR_DIST, y: e.y};
        return {base, yaw: ang, f: [fx, fz], r: [rx, rz], p, e};
    }
    return {plan, pos, screenAt, ZC, asks};
}
