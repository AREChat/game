// ===== 前を走る「ほかの おきゃくさんの のりもの」（2026-12-10）=====
//  まち時間が 5ふん いじょう のとき、じぶんの 30m まえ・60m まえ・90m まえ を ほかの おきゃくさんが のっている
//  （「ひとりじめ」に みえないように）。まち時間が ながい ほど、まえに ならぶ だい数が ふえる。
//  どの のりものも「いま じぶんが いる みちのり s から、いくつ まえに いるか」を 出せる さえあれば つかえる：
//    aheadDyn(g, R, D, poseAt)   poseAt(offsetメートル) → {x, y, z, yaw, pit} か null（そこに みちが ない）
//  ・ふつうの のりもの（ライドの かたちは 変えない）。ガイド用の 絵・声には さわらない。
import {waitMinutes, started} from "./df-wait.js";
export const AHEAD_MIN = 5;          // この まち時間（ふん）いじょうで 出す
export const AHEAD_GAP = 30;         // 30m かんかく
export function aheadWaitId(R){ return R && R.via ? R.via.id : (R && R.a ? R.a.id : ""); }
// なんだい まえに いるか（0〜3）。まち時間：5ふん〜＝1だい／15ふん〜＝2だい／30ふん〜＝3だい
export function aheadCount(R){
    if(!R || R.noAhead || window.__dfNoAhead) return 0;
    let w = R.aw; if(w === undefined){ w = started() ? waitMinutes(aheadWaitId(R)) : 0; R.aw = w; }   // のりはじめの まち時間で きめる（のっている あいだは かわらない）
    return w >= 30 ? 3 : w >= 15 ? 2 : w >= AHEAD_MIN ? 1 : 0;
}
const SEATS = [[-.42, .15], [.42, .15], [-.42, -.85], [.42, -.85]];   // よこ・まえうしろ（クルマの なか）
const FWD = (yaw) => [Math.sin(yaw), Math.cos(yaw)], RGT = (yaw) => [-Math.cos(yaw), Math.sin(yaw)];
// 1だい（くるま＋のっている ひと 4にん）を D に ならべる
export function pushCar(D, g, p, k, opt){
    const T = g.t, o = opt || {}, f = FWD(p.yaw), r = RGT(p.yaw), pit = p.pit || 0, up = o.up || 0, model = o.model || "ahcar" + (k % 3), sc = o.sc || 1;
    D.push({m: model, x: p.x, y: p.y + up, z: p.z, yaw: p.yaw, rx: -pit, sx: sc, sy: sc, sz: sc});
    if(o.noRiders) return;
    for(let i = 0; i < SEATS.length; i++){
        const [lat, along] = SEATS[i], a = along * sc, l = lat * sc, hands = Math.sin(T * 2.4 + k * 1.7 + i) > .55;
        D.push({m: "guest" + ((k * 2 + i) % 6), x: p.x + f[0] * a + r[0] * -l, y: p.y + up + .38 * sc + Math.sin(pit) * a + (hands ? .04 : 0), z: p.z + f[1] * a + r[1] * -l, yaw: p.yaw + (i % 2 ? .1 : -.1) * Math.sin(T * .9 + k), rx: -pit, sx: .62 * sc, sy: .62 * sc, sz: .62 * sc});
    }
}
export function aheadDyn(g, R, D, poseAt, opt){
    const n = aheadCount(R); if(!n || !poseAt) return;
    for(let k = 1; k <= n; k++){ const p = poseAt(AHEAD_GAP * k, k); if(p) pushCar(D, g, p, k, opt); }
}
// ---- みちのり s で みちを たどる のりもの（makePath の path.at(s) → [x, y, z]）----
export function pathPose(path, s, dir, opt){
    const o = opt || {}, L = path.total, d = dir || 1;
    if(!path.closed && (s < 1.5 || s > L - 2.5)) return null;
    const c = path.at(s), a = path.at(s - d * 1.2), b = path.at(s + d * 1.2);
    return {x: c[0], y: c[1] + (o.yOff || 0), z: c[2], yaw: Math.atan2(b[0] - a[0], b[2] - a[2]), pit: Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]))};
}
