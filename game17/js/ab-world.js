// ===== AREBuild：世界（ブロック・地形・メッシュ・部屋の判定）=====
import * as THREE from "../vendor/three/build/three.module.min.js";

export const SX = 64, SZ = 64, SY = 24, CH = 16;
// ブロック番号
export const B = {AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, WOOD: 4, DOOR_LO: 5, DOOR_UP: 6, TORCH: 7, BRICK: 8, JELLY: 9, GLASS: 10};
// 持ちものの名前（ドアは下の部分の番号でまとめる）
export const NAMES = {1: "くさ", 2: "つち", 3: "いし", 4: "もくざい", 5: "ドア", 7: "たいまつ", 8: "レンガ", 9: "ぷるぷる", 10: "ガラス"};
export const isOpaque = (id) => id === 1 || id === 2 || id === 3 || id === 4 || id === 8;
export const isGlassy = (id) => id === 9 || id === 10;
// プレイヤーがぶつかるか
export const solidP = (id) => id !== 0 && id !== 5 && id !== 6 && id !== 7;
// 部屋の壁・モンスターがぶつかるか（ドアもかべ）
export const solidW = (id) => id !== 0 && id !== 7;

// ---- かんたんな乱数・ノイズ ----
function hash(x, z, s){ let h = (x * 374761393 + z * 668265263 + s * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, z, s){
    const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    const a = hash(xi, zi, s), b = hash(xi + 1, zi, s), c = hash(xi, zi + 1, s), d = hash(xi + 1, zi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function terrainHeight(x, z){
    let h = 4 + (vnoise(x / 14, z / 14, 3) - 0.5) * 6 + (vnoise(x / 6, z / 6, 9) - 0.5) * 2.2;
    const dx = x - SX / 2, dz = z - SZ / 2, r = Math.sqrt(dx * dx + dz * dz);
    if(r < 9){ const k = Math.min(1, Math.max(0, (r - 5) / 4)); h = 4 + (h - 4) * k; }
    return Math.max(2, Math.min(9, Math.round(h)));
}

// ---- 見た目のタイル（ドット絵ふう）----
export function makeAtlas(){
    const T = 16, N = 8, cv = document.createElement("canvas"); cv.width = cv.height = T * N;
    const g = cv.getContext("2d");
    const speck = (tile, base, spread, seed, extra) => {
        const ox = (tile % N) * T, oy = Math.floor(tile / N) * T;
        for(let y = 0; y < T; y++) for(let x = 0; x < T; x++){
            const n = (hash(x, y, seed) - 0.5) * spread;
            const c = base.map((v) => Math.max(0, Math.min(255, Math.round(v + n))));
            g.fillStyle = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; g.fillRect(ox + x, oy + y, 1, 1);
        }
        if(extra) extra(g, ox, oy);
    };
    speck(0, [96, 178, 64], 38, 1);                                            // くさ（うえ）
    speck(1, [136, 96, 60], 34, 2, (c, ox, oy) => { for(let x = 0; x < T; x++){ const hh = 3 + Math.floor(hash(x, 5, 7) * 3); for(let y = 0; y < hh; y++){ const n = (hash(x, y, 8) - 0.5) * 30; c.fillStyle = "rgb(" + Math.round(96 + n) + "," + Math.round(176 + n) + "," + Math.round(64 + n) + ")"; c.fillRect(ox + x, oy + y, 1, 1); } } }); // くさ（よこ）
    speck(2, [136, 96, 60], 34, 3);                                            // つち
    speck(3, [142, 146, 152], 36, 4, (c, ox, oy) => { c.fillStyle = "rgba(60,64,72,.35)"; for(let i = 0; i < 5; i++){ c.fillRect(ox + Math.floor(hash(i, 1, 5) * 13), oy + Math.floor(hash(i, 2, 5) * 13), 3, 1); } }); // いし
    speck(4, [196, 150, 88], 22, 5, (c, ox, oy) => { c.fillStyle = "rgba(90,56,24,.55)"; for(let y = 0; y < T; y += 4) c.fillRect(ox, oy + y, T, 1); for(let y = 0; y < T; y += 4){ c.fillRect(ox + ((y / 4) % 2 ? 4 : 11), oy + y, 1, 4); } }); // もくざい
    speck(5, [182, 84, 64], 22, 6, (c, ox, oy) => { c.fillStyle = "rgba(230,214,196,.8)"; for(let y = 0; y < T; y += 4){ c.fillRect(ox, oy + y + 3, T, 1); c.fillRect(ox + ((y / 4) % 2 ? 3 : 10), oy + y, 1, 3); } }); // レンガ
    speck(6, [96, 214, 150], 20, 7, (c, ox, oy) => { c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(ox + 3, oy + 3, 4, 2); c.fillRect(ox + 3, oy + 3, 2, 4); }); // ぷるぷる
    speck(7, [190, 232, 248], 10, 8, (c, ox, oy) => { c.strokeStyle = "rgba(255,255,255,.9)"; c.strokeRect(ox + .5, oy + .5, T - 1, T - 1); c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(ox + 3, oy + 3, 3, 1); c.fillRect(ox + 3, oy + 3, 1, 3); }); // ガラス
    const tex = new THREE.CanvasTexture(cv);
    tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
const N_T = 8;
function tileFor(id, face){ // face: 0 +x 1 -x 2 +y 3 -y 4 +z 5 -z
    switch(id){
        case 1: return face === 2 ? 0 : (face === 3 ? 2 : 1);
        case 2: return 2; case 3: return 3; case 4: return 4; case 8: return 5; case 9: return 6; case 10: return 7;
    }
    return 3;
}
const FACES = [
    {n: [1, 0, 0], v: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]]},
    {n: [-1, 0, 0], v: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]},
    {n: [0, 1, 0], v: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]},
    {n: [0, -1, 0], v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]},
    {n: [0, 0, 1], v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]},
    {n: [0, 0, -1], v: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]}
];
const UVS = [[0, 0], [1, 0], [1, 1], [0, 1]];

export class World {
    constructor(){
        this.cells = new Uint8Array(SX * SY * SZ);
        this.edits = {};      // "x,y,z" -> id （地形とちがう所だけ）
        this.doors = new Set(); // 下のドアのキー "x,y,z"
        this.rooms = new Map(); // key -> {cells:[…], y0}
        this.dirty = new Set();
        this.onChange = null;
        this.gen();
    }
    idx(x, y, z){ return (y * SZ + z) * SX + x; }
    inb(x, y, z){ return x >= 0 && x < SX && y >= 0 && y < SY && z >= 0 && z < SZ; }
    get(x, y, z){ return this.inb(x, y, z) ? this.cells[this.idx(x, y, z)] : (y < 0 ? 3 : 0); }
    base(x, y, z){
        const h = terrainHeight(x, z);
        if(y >= h){
            // ところどころの岩
            const rr = hash(x >> 2, z >> 2, 21);
            if(rr > 0.93 && Math.hypot(x - SX / 2, z - SZ / 2) > 10){ const top = h + 1 + Math.floor(hash(x, z, 22) * 2); if(y < top) return B.STONE; }
            return 0;
        }
        if(y === h - 1) return B.GRASS;
        if(y >= h - 4) return B.DIRT;
        return B.STONE;
    }
    gen(){
        for(let y = 0; y < SY; y++) for(let z = 0; z < SZ; z++) for(let x = 0; x < SX; x++) this.cells[this.idx(x, y, z)] = this.base(x, y, z);
        for(let cz = 0; cz < SZ / CH; cz++) for(let cx = 0; cx < SX / CH; cx++) this.dirty.add(cx + "," + cz);
    }
    surfaceY(x, z){ for(let y = SY - 1; y >= 0; y--) if(solidW(this.get(x, y, z))) return y + 1; return 0; }
    set(x, y, z, id, silent){
        if(!this.inb(x, y, z)) return false;
        const i = this.idx(x, y, z), old = this.cells[i];
        if(old === id) return false;
        this.cells[i] = id;
        const k = x + "," + y + "," + z;
        if(this.base(x, y, z) === id) delete this.edits[k]; else this.edits[k] = id;
        if(old === B.DOOR_LO) this.doors.delete(k);
        if(id === B.DOOR_LO) this.doors.add(k);
        this.markDirty(x, z);
        if(this.onChange && !silent) this.onChange(x, y, z, id, old);
        return true;
    }
    markDirty(x, z){
        const cx = Math.floor(x / CH), cz = Math.floor(z / CH);
        this.dirty.add(cx + "," + cz);
        if(x % CH === 0 && cx > 0) this.dirty.add((cx - 1) + "," + cz);
        if(x % CH === CH - 1 && cx < SX / CH - 1) this.dirty.add((cx + 1) + "," + cz);
        if(z % CH === 0 && cz > 0) this.dirty.add(cx + "," + (cz - 1));
        if(z % CH === CH - 1 && cz < SZ / CH - 1) this.dirty.add(cx + "," + (cz + 1));
    }
    loadEdits(ed){
        this.edits = {};
        for(const k in ed){ const p = k.split(",").map(Number); if(p.length === 3 && this.inb(p[0], p[1], p[2])) this.set(p[0], p[1], p[2], ed[k], true); }
        for(let cz = 0; cz < SZ / CH; cz++) for(let cx = 0; cx < SX / CH; cx++) this.dirty.add(cx + "," + cz);
    }
    // ---- チャンクのメッシュを作る ----
    buildChunk(cx, cz){
        const opq = {p: [], n: [], u: [], i: []}, gls = {p: [], n: [], u: [], i: []};
        const x0 = cx * CH, z0 = cz * CH;
        for(let y = 0; y < SY; y++) for(let z = z0; z < z0 + CH; z++) for(let x = x0; x < x0 + CH; x++){
            const id = this.cells[this.idx(x, y, z)];
            if(!isOpaque(id) && !isGlassy(id)) continue;
            const out = isOpaque(id) ? opq : gls;
            for(let f = 0; f < 6; f++){
                const F = FACES[f], nb = this.get(x + F.n[0], y + F.n[1], z + F.n[2]);
                if(isOpaque(id) ? isOpaque(nb) : (nb === id || isOpaque(nb))) continue;
                const t = tileFor(id, f), tx = (t % N_T) / N_T, ty = 1 - (Math.floor(t / N_T) + 1) / N_T, e = 0.0005, s = 1 / N_T;
                const base = out.p.length / 3;
                for(let k = 0; k < 4; k++){
                    const v = F.v[k];
                    out.p.push(x + v[0], y + v[1], z + v[2]); out.n.push(F.n[0], F.n[1], F.n[2]);
                    out.u.push(tx + e + UVS[k][0] * (s - 2 * e), ty + e + UVS[k][1] * (s - 2 * e));
                }
                out.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
            }
        }
        const mk = (o) => {
            if(!o.i.length) return null;
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.Float32BufferAttribute(o.p, 3));
            g.setAttribute("normal", new THREE.Float32BufferAttribute(o.n, 3));
            g.setAttribute("uv", new THREE.Float32BufferAttribute(o.u, 2));
            g.setIndex(o.i); g.computeBoundingSphere(); return g;
        };
        return {opaque: mk(opq), glass: mk(gls)};
    }
    // ---- ボクセルのレイ（DDA）----
    raycast(ox, oy, oz, dx, dy, dz, maxD){
        let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
        const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
        const tdx = dx !== 0 ? Math.abs(1 / dx) : Infinity, tdy = dy !== 0 ? Math.abs(1 / dy) : Infinity, tdz = dz !== 0 ? Math.abs(1 / dz) : Infinity;
        let tmx = dx !== 0 ? ((dx > 0 ? x + 1 - ox : ox - x) * tdx) : Infinity;
        let tmy = dy !== 0 ? ((dy > 0 ? y + 1 - oy : oy - y) * tdy) : Infinity;
        let tmz = dz !== 0 ? ((dz > 0 ? z + 1 - oz : oz - z) * tdz) : Infinity;
        let px = x, py = y, pz = z, t = 0;
        for(let n = 0; n < 400; n++){
            const id = this.get(x, y, z);
            if(id !== 0 && this.inb(x, y, z)) return {x, y, z, px, py, pz, t, id};
            px = x; py = y; pz = z;
            if(tmx < tmy && tmx < tmz){ t = tmx; x += sx; tmx += tdx; }
            else if(tmy < tmz){ t = tmy; y += sy; tmy += tdy; }
            else { t = tmz; z += sz; tmz += tdz; }
            if(t > maxD) return null;
            if(y < -2 || y > SY + 2 || x < -2 || x > SX + 2 || z < -2 || z > SZ + 2) { if((sy > 0 && y > SY) || (sy < 0 && y < 0)) return null; }
        }
        return null;
    }
    // ---- 部屋の判定 ----
    // かべの高さが2マス以上＋ドアで囲まれた、ゆかのある空間を 部屋とする（やねは なくてよい）
    detectRooms(){
        const found = new Map();
        const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for(const dk of this.doors){
            const [dx, y0, dz] = dk.split(",").map(Number);
            for(const [ax, az] of D4){
                const sx = dx + ax, sz = dz + az;
                const r = this.flood(sx, sz, y0);
                if(r){ const key = y0 + ":" + r.min; if(!found.has(key)) found.set(key, {cells: r.list, y0, door: dk}); }
            }
        }
        return found;
    }
    flood(sx, sz, y0){
        const W = (x, z) => solidW(this.get(x, y0, z)) && solidW(this.get(x, y0 + 1, z));   // 2マス以上のかべ
        const S = (x, y, z) => solidW(this.get(x, y, z));
        if(W(sx, sz)) return null;
        const seen = new Set(), q = [[sx, sz]], list = []; let min = 1e9;
        seen.add(sx + "," + sz);
        while(q.length){
            const [x, z] = q.pop();
            if(x < 0 || z < 0 || x >= SX || z >= SZ) return null;
            // ゆか：このマスのしたが かたい（または このマス自体が かたい）
            if(!S(x, y0 - 1, z) && !S(x, y0, z)) return null;
            if(!S(x, y0, z) && !S(x, y0 + 1, z)){ list.push(x + "," + z); const ix = z * SX + x; if(ix < min) min = ix; }
            else if(!(S(x, y0, z) || S(x, y0 + 1, z))) return null;
            if(list.length > 150) return null;
            for(const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
                const nx = x + ax, nz = z + az, k = nx + "," + nz;
                if(seen.has(k)) continue;
                seen.add(k);
                if(nx < 0 || nz < 0 || nx >= SX || nz >= SZ) return null;
                if(W(nx, nz)) continue;
                q.push([nx, nz]);
            }
        }
        if(list.length < 4) return null;
        return {list, min};
    }
}
