// ===== 待ち列の きせつの かざり（2026-12-21）=====
//  ホール：てんじょう（はしの ほう）・はしら・うしろの かべ・ゆかの みぎがわの すみ。 ホールの まんなか（ショー）と みちには おかない。
//  ならびの みち：みちの うえに ひかりの ひもを わたす（ひかりだけ。 かたい ものは おかない）。
import {PK, LIGHT, TEXTS, textLayout, glyphModel} from "./df-x-season-decor.js";
import {floorModels, putText} from "./df-x-station-season.js";
const PI = Math.PI, sn = Math.sin;
const idHash = (id) => { let h = 0; for(let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0; return Math.abs(h); };
const TXTC = {christmas: [1, .85, .35], yearend: [1, .75, .35], newyear: [1, .85, .35], winter: [.8, .92, 1], spring: [1, .65, .8], summer: [.3, .85, 1], autumn: [1, .6, .2]};
// c：{hx, qz, cz, id, space, yar, camX, camZ, year, s, apTot, pos}
export function seasonQueueDyn(D, T, per, c){
    const k = PK[per], LC = LIGHT[per], vo = idHash(c.id), hx = c.hx, qz = c.qz, cz = c.cz;
    const put = (m, x, y, z, yaw, sc) => D.push(sc ? {m, x: hx + x, y, z: qz + z, yaw, sx: sc, sy: sc, sz: sc} : {m, x: hx + x, y, z: qz + z, yaw});
    const lt = (x, y, z, i, w, a) => { const col = LC[i % LC.length]; D.push({s: "glow", x: hx + x, y, z: qz + z, w: w || .7, h: w || .7, c: col, a: (a || .5) * (.75 + .25 * sn(T * 2.2 + i * 1.7))}); };
    const inHall = !c.yar && Math.abs(c.camX - hx) < 60 && c.camZ > qz - 26;
    if(inHall){
        const topY = c.space ? 6.38 : 6.62;
        for(const sx of [-1, 1]) [-2.2, 6.3, 15].forEach((z, i) => { put("sx_h" + (1 + (i + vo + (sx > 0 ? 1 : 0)) % 2) + "_" + k, sx * 24, topY, z, i * 1.9); lt(sx * 24, topY - 1.5, z, i + (sx > 0 ? 2 : 0), .8, .35); });
        if(!c.space){
            for(const sx of [-1, 1]) for(let i = 0; i < 6; i++){ const z = -9.5 + 6.2 * i; put("sx_wr_" + k, sx * 29.66, 3.3, z, sx > 0 ? -PI / 2 : PI / 2); lt(sx * 29.4, 3.3, z, i + (sx > 0 ? 1 : 0), 1.0, .3); }
            for(let i = 0; i < 19; i++){ const x = -27 + 3 * i; put("sx_sw_" + k, x, 6.25, cz + 17.4 - .25 - .13, PI); if(i % 2 === 0) lt(x, 6.0, cz + 17.1, i, .55, .5); }
            if(c.stage){ for(const sx of [-5.6, 5.6]){ const sp = putText(D, per, c.year, hx + sx, 5.99, qz + 18.05, PI, 6, .12); D.push({s: "glow", x: hx + sx, y: 6.3, z: qz + 17.95, w: sp.w * 1.15, h: 1, c: TXTC[per], a: .12}); } }   /* ステージの 上の 帯（まんなかの シャンデリアを よけて 左右に） */
            else { const sp = putText(D, per, c.year, hx, 4.7, qz + cz + 15.65, PI, 13, .26); D.push({s: "glow", x: hx, y: 5.3, z: qz + cz + 15.5, w: sp.w * 1.15, h: 1.8, c: TXTC[per], a: .13}); }   // はしらより 手まえ
        }
        const FL = floorModels(per); [-4, 3, 10].forEach((z, i) => { put(FL[(i + vo) % 3], 25.5, 0, z, -PI / 2 + (i - 1) * .25); lt(25.5, 1.0, z, i + 3, .9, .25); });
    }
    // ならびの みちの よこ：きせつの おきもの（かざり・かんばんの たてえと ぶつからない ばしょだけ：df-qth.js の thSlots）
    if(!c.yar && c.slots && c.slots.length){ const FL = floorModels(per); let n = 0;
        for(let i = 0; i < c.slots.length && n < 12; i++){ const q = c.slots[i]; if(q.s < c.s - 14 || q.s > c.s + 80) continue; n++;
            const sc = 1 + ((i * 7) % 5) * .04; D.push({m: FL[(i + vo) % 3], x: q.x, y: 0, z: q.z, yaw: q.yaw, sx: sc, sy: sc, sz: sc});
            D.push({s: "glow", x: q.x, y: 1.3, z: q.z, w: 1.5, h: 1.5, c: LC[i % LC.length], a: .22 * (.75 + .25 * sn(T * 2 + i))}); } }
    // ならびの みち：ひかりの ひも（みちの うえ。 みの たけより うえ）
    if(!c.yar && c.apTot){
        for(let off = 5, n = 0; off < 70 && n < 9; off += 7, n++){ const sP = c.s + off; if(sP > c.apTot - 8) break; if(sP < 0) continue;
            for(let q = -3; q <= 3; q++){ const lat = q * .55, p = c.pos(sP, lat), y = 3.55 - .38 * (1 - (q / 3) * (q / 3)); D.push({s: "glow", x: p.x, y, z: p.z, w: .42, h: .42, c: LC[(q + 3 + n) % LC.length], a: (.55 + .25 * sn(T * 2.4 + q + n * 1.3))}); } }
    }
}
