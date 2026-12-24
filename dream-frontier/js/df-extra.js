// ===== 新アトラクション（ループ／チーズ／コスモ／スプラッシュ ほか）の 登録 =====
//  Game から：X[kind] が あれば、のりこみ(init)・毎フレーム(update)・カメラ(camera)・うごくもの(dyn)・HUD(hud)・おわり(end) を その モジュールに まかせる。
//  df-stages.js の buildStages の さいごで buildExtra(K) を よぶ（ステージと 入口の ぶたいを つくる）。
import {parkfx} from "./df-x-parkfx.js"; import {shopint} from "./df-x-shopint.js"; import {cheese} from "./df-x-cheese.js"; import {queue} from "./df-x-queue.js"; import {loop} from "./df-x-loop.js"; import {cosmo} from "./df-x-cosmo.js"; import {splash} from "./df-x-splash.js"; import {ghostBuild} from "./df-ghost.js"; import {tower} from "./df-x-tower.js"; import {station} from "./df-x-station.js"; import {safari} from "./df-x-safari.js"; import {yarisugi} from "./df-x-yarisugi.js";

import {aigaku} from "./df-x-aigaku.js";
import {meiji} from "./df-x-meiji.js";   // 2026-12-24：「明示」
import {dock} from "./df-x-dock.js";   // 2026-12-24：歩いて 乗りこむ（ムーンシップ・観覧車）
import {kiki} from "./df-x-kiki.js";     // 2026-12-24：「危機一髪」
import {shoku} from "./df-x-shoku.js";   // 2026-12-24：「職業選択」
import {parkSeason} from "./df-x-park-season.js";   // 2026-12-24：園内の きせつの かざり
import {devil} from "./df-x-devil.js";   // 2026-12-24：「デビルバイト」
export const X = {aigaku, meiji, kiki, shoku, devil, loop, cheese, queue, cosmo, splash, drop: tower, safari, yarisugi, parkfx, shopint, station, dock};
export function buildExtra(K){ for(const k of Object.keys(X)) if(X[k].build) X[k].build(K); ghostBuild(K); buildEntrances(K); parkSeason.build(K); }

// ---- のりばの まえの 入口（ゲート）：5つの アトラクションの めじるし。とおくからでも みつけやすい ----
export function buildEntrances(K){
    const {box, cyl, sph} = K.h, S = K.h.layer("solid").prims, GL = K.h.layer("glow").prims, TAU = Math.PI * 2;
    const place = (bx, bz, back) => { const d = Math.hypot(bx, bz) < 22 ? [0, 1] : [bx / Math.hypot(bx, bz), bz / Math.hypot(bx, bz)], gx = bx + d[0] * back, gz = bz + d[1] * back, yaw = Math.atan2(d[0], d[1]), c = Math.cos(yaw), s = Math.sin(yaw);
        return {yaw, gx, gz, W: (lx, lz) => [gx + lx * c + lz * s, gz - lx * s + lz * c], B: (P, lx, y, lz, w, h, dd, col, rx, rz) => { const [x, z] = place.W0(gx, gz, c, s, lx, lz); box(P, x, y, z, w, h, dd, col, yaw, rx || 0, rz || 0); }, Y: (P, lx, y, lz, rt, rb, h, col, seg) => { const [x, z] = place.W0(gx, gz, c, s, lx, lz); cyl(P, x, y, z, rt, rb, h, col, seg || 8); }, O: (P, lx, y, lz, r, col, sy, seg) => { const [x, z] = place.W0(gx, gz, c, s, lx, lz); sph(P, x, y, z, r, col, sy || 1, seg || 6); }}; };
    place.W0 = (gx, gz, c, s, lx, lz) => [gx + lx * c + lz * s, gz - lx * s + lz * c];
    // ギャラクシー・ループ：ネオンの 大きな わっか
    { const g = place(-88, -70, 7), R = 5.2, cy0 = 8.5, sol = K.h.sol;   // わっかの いちばん したが あたまの うえ（3.3m）に なるよう たかくした（くぐると カメラが わっかに めりこんだ）
        for(let i = 0; i < 30; i++){ const a2 = i / 30 * TAU + TAU / 60, x = Math.cos(a2) * R, y = cy0 + Math.sin(a2) * R; g.B(S, x, y, 0, 1.75, .4, .4, i % 2 ? "#d8f4ff" : "#ffd8f4", 0, a2 + Math.PI / 2); g.B(GL, x, y + .1, 0, 1.78, .2, .2, i % 2 ? "#46e6ff" : "#ff6ad8", 0, a2 + Math.PI / 2); }
        for(const sx of [-1, 1]){ g.B(S, sx * 2.4, 0, 0, .7, 3.95, 1.2, "#5a4aa0"); if(sol){ const [px, pz] = place.W0(g.gx, g.gz, Math.cos(g.yaw), Math.sin(g.yaw), sx * 2.4, 0); sol(px, pz, .75); } } g.B(S, 0, 0, 0, 7.4, .3, 4, "#2a2a5a"); for(const sx of [-1, 1]) for(let q = -1; q <= 1; q += 2) g.B(GL, sx * .64, .35, q * 1.4, .16, .1, 1.6, sx < 0 ? "#46e6ff" : "#ff6ad8"); g.O(GL, 0, cy0, 0, .9, "#ffe27a", 1, 6); }
}
