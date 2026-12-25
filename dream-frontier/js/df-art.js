// ===== ぜんぶの 絵を ホールに かざる（2026-12-15）=====
//  「ドリームフロンティアの 画像」524まいを、どの 絵も 1まいずつ ホール（キュー会場）に かざる。
//  ・ふつうの ホール：まんなかの みちの よこ（ゆか）に 立て絵、よこの かべに タイル
//  ・チーズいせき：キュー会場の よこの かべに タイル（のぼりの ように）
//  すでに 立て絵や ポスターで ならんでいる 絵は そのまま。のこりを ここで ならべる。
import {PK_INDEX, SHEET_HALL} from "./df-art-index.js";
const WIDE = new Set(["SH2", "W2", "item4", "item6", "item9", "item38", "item39", "item40", "P4", "P1", "item32", "item11"]);   // よこながの 絵・かんばん・しゃしんわく は かべに
export const pkName = (sh, nn) => "pk/" + sh + "/" + nn;
export const allPkNames = () => { const o = []; for(const sh of Object.keys(PK_INDEX)) for(const e of PK_INDEX[sh]) o.push(pkName(sh, e[0])); return o; };
export const aspectOf = (nm) => { const m = nm.split("/"); const e = (PK_INDEX[m[1]] || []).find((x) => x[0] === m[2]); return e ? e[1] / e[2] : 1; };
const sheetOf = (nm) => nm.split("/")[1];

// 立て絵・ポスターで すでに ならぶ 絵（ホールごとに さいしょの 24まい／6まい）
export function placedSet(THEMES, HALLS){
    const s = new Set();
    for(const id of HALLS){ const th = THEMES[id], S = th.stand || []; for(let i = 0; i < Math.min(24, S.length); i++) s.add(S[i]); (th.poster || []).slice(0, 6).forEach((n) => s.add(n)); }
    return s;
}
// ホールに ついかで ならべる 絵の 一覧：{hall: [名前...]}
export function extraByHall(placed){
    const out = {};
    for(const hall of Object.keys(SHEET_HALL)){ out[hall] = []; for(const sh of SHEET_HALL[hall]) for(const e of PK_INDEX[sh]){ const nm = pkName(sh, e[0]); if(!placed.has(nm)) out[hall].push(nm); } }
    return out;
}
const FLOOR_X = [-21.6, 21.6, -25.9, 25.9], FLOOR_ROWS = 11;   // 2026-12-20：内がわの 列を ±19.8 → ±21.6（ならぶ みちの ロープ・ターンと かさなって すりぬけて 見えた）
// ならぶ みちと かさならない ように（ホールの 入口の みち：x=-24 を z=-9〜0 で たて／z=0 を x=-24〜-16 で よこ に あるく）。 みちから 3.4m いない の 絵は、よこへ ずらす
// みちから よけて x=-28.2 の 列に あつまった 立て絵どうしが ちかすぎない ように、z を 1.3m 以上 あける（props：ホール1つぶん）
export function spreadCol(props, ox, gap = 1.3){
    const col = props.filter((p) => p.img.startsWith("pk/") && !p.y && Math.abs(p.x - (ox - 28.2)) < .05).sort((a, b) => a.z - b.z);
    for(let i = 1; i < col.length; i++) if(col[i].z - col[i - 1].z < gap) col[i].z = col[i - 1].z + gap;
}
export function offPath(x, z){
    if(Math.abs(x + 24) < 3.4 && z < 1.6)x = -28.2;
    if(x > -27.4 && x < -14 && Math.abs(z) < 3.4) z = z >= 0 ? 3.8 : -3.8;
    return [x, z];
}
function wallSlots(zFrom, zStep, nCol, skip){
    const rows = [.8, 2.7, 4.6, 6.5], out = [];
    for(let c = 0; c < nCol; c++){ const z = zFrom + zStep * c; if(skip && skip(z)) continue; for(const y of rows) out.push({z, y}); }
    return out;
}
// ホールの かべの タイルの ばしょ：はしら（z=-9.5 から 6.2 ごと）の あいだに、4だん。
//   かんばんの うら（まんなかの 上の ほう）と、ひがしの とびらの ところは あける（2026-12-26：はしらや やねに めりこんで いた）
const TILE_Z = [-7.6, -5.2, -1.45, .95, 4.85, 7.25, 11.05, 13.4, 17.2, 19.6], TILE_Y = [.45, 1.9, 3.35, 4.8];
function tileSlots(sx, cz){
    const out = [];
    for(const z of TILE_Z) for(const y of TILE_Y){
        if(y + 1.4 > 3.0 && Math.abs(z - cz) < 3.2) continue;
        if(sx > 0 && y < 4.75 && Math.abs(z - 18.4) < 2.9) continue;
        out.push({z, y});
    }
    return out;
}
// ふつうの ホール 1つぶん
export function hallArt(has, ox, names, cz, id){
    const out = [], floor = [], wall = [];
    for(const nm of names){ if(!has(nm)) continue; (WIDE.has(sheetOf(nm)) || aspectOf(nm) > 1.45 ? wall : floor).push(nm); }
    while(floor.length > FLOOR_X.length * FLOOR_ROWS) wall.push(floor.pop());
    floor.forEach((nm, j) => { const c = j % FLOOR_X.length, r = (j / FLOOR_X.length) | 0, a = aspectOf(nm), h = Math.min(2.1, 2.3 / Math.max(1, a)); { const q = offPath(FLOOR_X[c], -9 + 2.9 * r + (c >> 1) * 1.1); out.push({img: nm, x: ox + q[0], y: 0, z: q[1], h}); } });
    const east = tileSlots(1, cz), west = tileSlots(-1, cz).filter((q) => !((id === "splash" || id === "cheese") && q.z === TILE_Z[0]));   // 水のホール・チーズの にしの すみには 大きな かざり
    wall.forEach((nm, k) => { const sx = k % 2 ? -1 : 1, sl = (sx > 0 ? east : west)[k >> 1]; if(!sl) return; const a = aspectOf(nm), h = Math.min(1.4, 2.2 / Math.max(1, a)); out.push({img: nm, x: ox + sx * 30.1, y: sl.y, z: sl.z, h, yaw: sx > 0 ? -Math.PI / 2 : Math.PI / 2, two: true}); });
    return out;
}
// チーズいせき：キュー会場（x=-2600、z=-206〜-172）の よこの かべ（x=±25）に タイル
export function cheeseArt(has, names){
    const out = [], SX = -2600, slots = wallSlots(-204.6, 2.3, 15);
    names.filter(has).forEach((nm, k) => { const sl = slots[(k >> 1)]; if(!sl) return; const sx = k % 2 ? -1 : 1, a = aspectOf(nm), h = Math.min(1.7, 2.2 / Math.max(1, a)); out.push({img: nm, x: SX + sx * 25.0, y: sl.y, z: sl.z, h, yaw: sx > 0 ? -Math.PI / 2 : Math.PI / 2, two: true}); });
    return out;
}
