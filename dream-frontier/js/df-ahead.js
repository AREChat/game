// ===== 前を走る「ほかの おきゃくさんの のりもの」（2026-12-10）=====
//  まち時間が 5ふん いじょう のとき、じぶんの 30m まえ・60m まえ・90m まえ を ほかの おきゃくさんが のっている
//  （「ひとりじめ」に みえないように）。まち時間が ながい ほど、まえに ならぶ だい数が ふえる。
//  どの のりものも「いま じぶんが いる みちのり s から、いくつ まえに いるか」を 出せる さえあれば つかえる：
//    aheadDyn(g, R, D, poseAt)（2026-12-20：うしろの のりものも だす。 poseAt(マイナスの きょり) は みちが なければ null）   poseAt(offsetメートル) → {x, y, z, yaw, pit} か null（そこに みちが ない）
//  ・ふつうの のりもの（ライドの かたちは 変えない）。ガイド用の 絵・声には さわらない。
import {waitMinutes, started} from "./df-wait.js";
export const AHEAD_MIN = 1;          // この まち時間（ふん）いじょうで 出す
export const AHEAD_GAP = 30;         // 30m かんかく
export function aheadWaitId(R){ return R && R.via ? R.via.id : (R && R.a ? R.a.id : ""); }
// なんだい まえに いるか（0〜3）。まち時間：1ふん〜＝1だい／3ふん〜＝2だい／6ふん〜＝3だい
export function aheadCount(R){
    if(!R || R.noAhead || window.__dfNoAhead) return 0;
    let w = R.aw; if(w === undefined){ w = started() ? waitMinutes(aheadWaitId(R)) : 0; R.aw = w; }   // のりはじめの まち時間で きめる（のっている あいだは かわらない）
    R.ahEmpty = w < AHEAD_MIN;       // 0ふん まち：ひとは のせず、のりものだけ 1だい はしらせる（さみしく ならない ように）
    return w >= 6 ? 3 : w >= 3 ? 2 : 1;
}
const SEATS = [[-.42, .15], [.42, .15], [-.42, -.85], [.42, -.85]];   // よこ・まえうしろ（クルマの なか）
// 2027-01-02：前を走る のりものも、アトラクションごとに ちがう 形に する（まえは どこでも 同じ 車の 色ちがい）。 形は df-world.js の ahcar_<id>。サファリは 自分が のる ジープと 同じ
const RIDE_CAR = {sky: "ahcar_sky", mine: "ahcar_mine", worldjet: "ahcar_worldjet", sweets: "ahcar_sweets", aurora: "ahcar_aurora", loop: "ahcar_loop", safari: "sf_car"};
const RIDE_UP = {safari: -.1};
const rideId = (g) => { const a = g && g.ride && g.ride.a; return a ? (a.orig ? a.orig.id : a.id) : ""; };
const FWD = (yaw) => [Math.sin(yaw), Math.cos(yaw)], RGT = (yaw) => [-Math.cos(yaw), Math.sin(yaw)];
// 1だい（くるま＋のっている ひと 4にん）を D に ならべる
export function pushCar(D, g, p, k, opt){
    const T = g.t, o = opt || {}, f = FWD(p.yaw), r = RGT(p.yaw), pit = p.pit || 0, id = rideId(g), up = o.up || (o.model ? 0 : RIDE_UP[id] || 0), model = o.model || RIDE_CAR[id] || "ahcar" + (k % 3), sc = o.sc || 1;
    D.push({m: model, x: p.x, y: p.y + up, z: p.z, yaw: p.yaw, rx: -pit, sx: sc, sy: sc, sz: sc});
    if(o.deco) o.deco(D, g, p, k);   // そらの へやの ふうせん など、のりものに くっつく かざり
    if(o.noRiders) return;
    const SS = o.seats || SEATS;
    for(let i = 0; i < SS.length; i++){
        const [lat, along] = SS[i], a = along * sc, l = lat * sc, hands = Math.sin(T * 2.4 + k * 1.7 + i) > .55;
        D.push({m: "guest" + ((k * 2 + i) % 6), x: p.x + f[0] * a + r[0] * -l, y: p.y + up + .38 * sc + Math.sin(pit) * a + (hands ? .04 : 0), z: p.z + f[1] * a + r[1] * -l, yaw: p.yaw + (i % 2 ? .1 : -.1) * Math.sin(T * .9 + k), rx: -pit, sx: .62 * sc, sy: .62 * sc, sz: .62 * sc});
    }
}
// 2026-12-11：のりもの どうしが ぶつからない（ぜったい）。ターンテーブルの ように みちが 自分の みちと かさなる ばしょ（わの いりぐち）で、
//  まえの のりものが 自分や ほかの のりものと かさなる とき、まえの のりものを みちに そって すこし さきへ ずらす（ふんわり うごく。きゅうに とばない）
export const AHEAD_CLEAR = 9;          // この きょり（メートル）いないに ならない（くるまの ながさ＋よゆう）
const near = (p, q) => Math.hypot(p.x - q.x, p.z - q.z) < AHEAD_CLEAR && Math.abs(p.y - q.y) < 3.2;
export function aheadDyn(g, R, D, poseAt, opt){
    const n = aheadCount(R); if(!n || !poseAt) return;
    if(R.ahEmpty) opt = Object.assign({}, opt, {noRiders: true});
    const me = poseAt(0, 0), T = g.t, E = R._ahE || (R._ahE = []), dt = Math.max(0, Math.min(.1, T - (R._ahT === undefined ? T : R._ahT))); R._ahT = T;
    const placed = me ? [me] : [];
    for(let k = 1; k <= n; k++){
        const base = AHEAD_GAP * k, clear = (e) => { const p = poseAt(base + e, k); if(!p) return null; for(const q of placed) if(near(p, q)) return false; return true; };
        let want = 0; if(clear(0) === false){ for(want = .5; want <= 40; want += .5) if(clear(want) !== false) break; }
        let e = E[k] || 0;
        if(e < want) e = Math.min(want, e + 20 * dt);                                  // よける：はやめに
        else if(e > want){ const ne = Math.max(want, e - 4 * dt); if(clear(ne) !== false) e = ne; }   // もどる：ゆっくり（もどる さきが かさなるなら そのまま）
        E[k] = e;
        const p = poseAt(base + e, k); if(!p) continue;
        placed.push(p); pushCar(D, g, p, k, opt);
    }
    // 2026-12-20：うしろにも のりものが いる（チーズいせきと おなじ。まち時間 15ふん〜＝2だい／それまでは 1だい）。 みちが ない ばしょ（のりはじめ）では 出ない
    const nb = n >= 2 ? 2 : 1;
    for(let j = 1; j <= nb; j++){
        const kk = 10 + j, base = -AHEAD_GAP * j, clear = (e) => { const p = poseAt(base - e, kk); if(!p) return null; for(const q of placed) if(near(p, q)) return false; return true; };
        if(clear(0) === null && clear(10) === null) continue;
        let want = 0; if(clear(0) === false){ for(want = .5; want <= 40; want += .5) if(clear(want) !== false) break; }
        let e = E[kk] || 0;
        if(e < want) e = Math.min(want, e + 20 * dt); else if(e > want){ const ne = Math.max(want, e - 4 * dt); if(clear(ne) !== false) e = ne; }
        E[kk] = e;
        const p = poseAt(base - e, kk); if(!p) continue;
        placed.push(p); pushCar(D, g, p, kk, opt);
    }
}
// ---- みちのり s で みちを たどる のりもの（makePath の path.at(s) → [x, y, z]）----
export function pathPose(path, s, dir, opt){
    const o = opt || {}, L = path.total, d = dir || 1;
    if(!path.closed && (s < 1.5 || s > L - 2.5)) return null;
    const c = path.at(s), a = path.at(s - d * 1.2), b = path.at(s + d * 1.2);
    return {x: c[0], y: c[1] + (o.yOff || 0), z: c[2], yaw: Math.atan2(b[0] - a[0], b[2] - a[2]), pit: Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]))};
}
// ---- 「じかん」で ずらす ばん（2026-12-11）：ほかの おきゃくさんは「すこし さきの じかんの じぶん」と まったく おなじ うごき ----
//  チーズいせきの ように、くるっと まわる・つりばしから おちる・クラッカーで まわる…を じぶんの ジープと そろえたい とき。
//  stateAt(びょう) → {x, y, z, yaw, pit} か null。 びょう＝いまから なんびょう さきの じかんか。かさなる ときは じかんを すこし さきへ ずらす（ふんわり）
export const AHEAD_DT = 11;
export function aheadDynTimed(g, R, D, stateAt, opt){
    const n = aheadCount(R); if(!n || !stateAt) return;
    const o = R.ahEmpty ? Object.assign({}, opt, {noRiders: true}) : (opt || {}), dt0 = o.dt || AHEAD_DT, me = stateAt(0, 0), T = g.t, E = R._ahE2 || (R._ahE2 = []), dt = Math.max(0, Math.min(.1, T - (R._ahT2 === undefined ? T : R._ahT2))); R._ahT2 = T;
    const placed = me ? [me] : [];
    for(let k = 1; k <= n; k++){
        const base = dt0 * k, clear = (e) => { const p = stateAt(base + e, k); if(!p) return null; for(const q of placed) if(near(p, q)) return false; return true; };
        let want = 0; if(clear(0) === false){ for(want = .25; want <= 25; want += .25) if(clear(want) !== false) break; }
        let e = E[k] || 0;
        if(e < want) e = Math.min(want, e + 8 * dt);
        else if(e > want){ const ne = Math.max(want, e - 3 * dt); if(clear(ne) !== false) e = ne; }
        E[k] = e;
        const p = stateAt(base + e, k); if(!p) continue;
        placed.push(p); pushCar(D, g, p, k, o);
    }
    R._ahPlaced = placed.filter((q) => q !== me);
}

// ---- うしろの のりもの（2026-12-20）：「すこし まえの じかんの じぶん」が うしろに ついてくる ----
//  まえの のりもの（aheadDynTimed）と おなじ しくみで、じかんを おくらせる。 かさなる ときは もっと うしろへ ずらす（ふんわり）。
export function behindCount(R){ const n = aheadCount(R); return n ? (n >= 2 ? 2 : 1) : 0; }
export function behindDynTimed(g, R, D, stateAt, opt){
    const n = behindCount(R); if(!n || !stateAt) return;
    const o = R.ahEmpty ? Object.assign({}, opt, {noRiders: true}) : (opt || {}), dt0 = o.dt || AHEAD_DT, me = stateAt(0, 0), front = R._ahPlaced || [], T = g.t, E = R._ahE3 || (R._ahE3 = []), dt = Math.max(0, Math.min(.1, T - (R._ahT3 === undefined ? T : R._ahT3))); R._ahT3 = T;
    const placed = (me ? [me] : []).concat(front);
    for(let k = 1; k <= n; k++){
        const base = -dt0 * k, clear = (e) => { const p = stateAt(base - e, 10 + k); if(!p) return null; for(const q of placed) if(near(p, q)) return false; return true; };
        let want = 0; if(clear(0) === false){ for(want = .25; want <= 25; want += .25) if(clear(want) !== false) break; }
        let e = E[k] || 0;
        if(e < want) e = Math.min(want, e + 8 * dt);
        else if(e > want){ const ne = Math.max(want, e - 3 * dt); if(clear(ne) !== false) e = ne; }
        E[k] = e;
        const p = stateAt(base - e, 10 + k); if(!p) continue;
        placed.push(p); pushCar(D, g, p, 10 + k, o);
    }
}
