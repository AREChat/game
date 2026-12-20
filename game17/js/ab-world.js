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

// ---- 見た目のタイル（32×32・ノイズと影づけで 質感を だす）----
export function makeAtlas(img){
    if(img){   // PNG の タイル行（よこ 8まい）：くさ上・くさ横・つち・いし・もくざい・レンガ・ぷるぷる・ガラス
        const T = img.naturalHeight, N = 8, c2 = document.createElement("canvas"); c2.width = c2.height = T * N; c2.getContext("2d").drawImage(img, 0, 0);
        const t2 = new THREE.CanvasTexture(c2); t2.magFilter = THREE.LinearFilter; t2.minFilter = THREE.LinearMipmapLinearFilter; t2.generateMipmaps = true; t2.anisotropy = 8; t2.colorSpace = THREE.SRGBColorSpace; return t2;
    }
    const T = 32, N = 8, cv = document.createElement("canvas"); cv.width = cv.height = T * N;
    const g = cv.getContext("2d");
    const clamp = (v) => Math.max(0, Math.min(255, v));
    // 1タイル ぶんを ピクセルごとに ぬる：fn(x, y) → [r,g,b,a]
    const paint = (tile, fn) => {
        const im = g.createImageData(T, T);
        for(let y = 0; y < T; y++) for(let x = 0; x < T; x++){
            const c = fn(x, y), o = (y * T + x) * 4;
            // ブロックの ふち：うえ・ひだりは すこし あかるく、した・みぎは すこし くらく（ブロックらしい 立体感）
            let bv = 0; if(tile !== 7){ if(y === 0 || x === 0) bv = 16; else if(y === T - 1 || x === T - 1) bv = -22; else if(y === 1 || x === 1) bv = 6; else if(y === T - 2 || x === T - 2) bv = -8; }
            // いろを すこし あざやかに（あかるく・ゆたかな 色）
            const lum = (c[0] + c[1] + c[2]) / 3, sat = 1.14, r = lum + (c[0] - lum) * sat + bv, gg = lum + (c[1] - lum) * sat + bv, bb = lum + (c[2] - lum) * sat + bv;
            im.data[o] = clamp(r); im.data[o + 1] = clamp(gg); im.data[o + 2] = clamp(bb); im.data[o + 3] = c[3] === undefined ? 255 : c[3];
        }
        g.putImageData(im, (tile % N) * T, Math.floor(tile / N) * T);
    };
    // ふちが つながる（タイルの はしで きれる）ノイズ：周期 P
    const tnoise = (x, y, P, s) => {
        const fx = x / T * P, fy = y / T * P, xi = Math.floor(fx), yi = Math.floor(fy), xf = fx - xi, yf = fy - yi;
        const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), h = (a, b) => hash(((a % P) + P) % P, ((b % P) + P) % P, s);
        const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    const fbm = (x, y, s) => tnoise(x, y, 4, s) * 0.5 + tnoise(x, y, 8, s + 1) * 0.3 + tnoise(x, y, 16, s + 2) * 0.2;
    const mix = (c1, c2, k) => [c1[0] + (c2[0] - c1[0]) * k, c1[1] + (c2[1] - c1[1]) * k, c1[2] + (c2[2] - c1[2]) * k];
    const grassAt = (x, y, s) => {
        const n = fbm(x, y, s), blade = hash(x, Math.floor(y / 3), s + 9) > 0.78 ? -22 : 0, hi = hash(x, y, s + 4) > 0.93 ? 26 : 0;
        const c = mix([66, 140, 44], [118, 196, 70], n); return [c[0] + blade + hi, c[1] + blade * 1.2 + hi, c[2] + blade * 0.6];
    };
    const dirtAt = (x, y, s) => {
        const n = fbm(x, y, s), pb = hash(x >> 1, y >> 1, s + 5) > 0.9 ? -26 : 0, c = mix([102, 70, 42], [150, 106, 66], n);
        return [c[0] + pb, c[1] + pb, c[2] + pb * 0.8];
    };
    paint(0, (x, y) => grassAt(x, y, 1));                                                   // くさ（うえ）
    paint(1, (x, y) => {                                                                    // くさ（よこ）
        const edge = 7 + Math.floor(hash(x, 0, 11) * 6) + (hash(x >> 1, 1, 12) > 0.6 ? 2 : 0);
        if(y < edge){ const c = grassAt(x, y, 1); const sh = y > edge - 3 ? -18 : 0; return [c[0] + sh, c[1] + sh, c[2] + sh]; }
        const c = dirtAt(x, y, 2), sh = Math.max(0, 7 - (y - edge)) * -3; return [c[0] + sh, c[1] + sh, c[2] + sh];
    });
    paint(2, (x, y) => dirtAt(x, y, 3));                                                    // つち
    paint(3, (x, y) => {                                                                    // いし
        const n = fbm(x, y, 4), c = mix([112, 116, 122], [166, 170, 176], n);
        // ひび：ノイズの 等高線
        const cr = Math.abs(tnoise(x, y, 4, 31) - 0.5) < 0.028 ? -48 : 0, mo = fbm(x, y, 40) > 0.72 && hash(x, y, 41) > 0.35 ? 1 : 0;
        const pit = hash(x, y, 42) > 0.95 ? -24 : 0;
        return mo ? [74 + cr, 120 + cr, 66 + cr] : [c[0] + cr + pit, c[1] + cr + pit, c[2] + cr + pit];
    });
    paint(4, (x, y) => {                                                                    // もくざい（ばん）
        const row = Math.floor(y / 8), ry = y % 8, shade = (hash(row, 0, 51) - 0.5) * 30;
        const grain = Math.sin((x + hash(row, 1, 52) * 20) * 0.5 + tnoise(x, y * 4, 8, 53) * 6) * 9 + (tnoise(x * 0.5, y, 8, 54) - 0.5) * 26;
        let c = [200 + shade + grain, 150 + shade + grain * 0.8, 88 + shade + grain * 0.5];
        if(ry === 0) c = [c[0] * 0.55, c[1] * 0.52, c[2] * 0.5];                         // ばんの すきま
        else if(ry === 1) c = [c[0] * 1.08, c[1] * 1.08, c[2] * 1.06];                   // ハイライト
        const nx = row % 2 ? 4 : 27; if((x === nx || x === nx + 1) && ry === 4) c = [92, 76, 64];   // くぎ
        return c;
    });
    paint(5, (x, y) => {                                                                    // レンガ
        const row = Math.floor(y / 8), off = row % 2 ? 8 : 0, bx = Math.floor((x + off) / 16), mx = (x + off) % 16, my = y % 8;
        if(my === 0 || mx === 0) return [208 + hash(x, y, 61) * 14, 196 + hash(x, y, 62) * 12, 178 + hash(x, y, 63) * 12];   // めじ
        const v = (hash(bx, row, 64) - 0.5) * 36, n = (fbm(x, y, 65) - 0.5) * 30, hl = my === 1 ? 14 : (my === 7 ? -18 : 0);
        return [176 + v + n + hl, 76 + v * 0.6 + n * 0.5 + hl, 56 + v * 0.4 + n * 0.4 + hl];
    });
    paint(6, (x, y) => {                                                                    // ぷるぷる
        const d = Math.hypot(x - 10, y - 9), gl = Math.max(0, 1 - d / 7) * 120, rim = (x < 2 || y < 2 || x > T - 3 || y > T - 3) ? -26 : 0;
        const bub = hash(x >> 2, y >> 2, 71) > 0.86 && ((x & 3) === 1 || (y & 3) === 1) ? 22 : 0, n = (fbm(x, y, 72) - 0.5) * 30;
        return [88 + n + gl + bub + rim, 214 + n * 0.6 + gl * 0.6 + bub + rim, 150 + n * 0.8 + gl + bub + rim];
    });
    paint(7, (x, y) => {                                                                    // ガラス
        const fr = x < 2 || y < 2 || x > T - 3 || y > T - 3, diag = ((x + y) % 14 === 0 || (x + y) % 14 === 1) && x > 3 && y > 3 && x < T - 4 && y < T - 4;
        if(fr) return [236, 248, 255, 255];
        if(diag) return [255, 255, 255, 230];
        return [182 + (fbm(x, y, 81) - 0.5) * 14, 226, 244, 120];
    });
    const tex = new THREE.CanvasTexture(cv);
    tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace;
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

// ---- C++ → WebAssembly（cpp/abworld.cpp。よみこめない ときは JS の 版で うごく）----
let WASM = null;
export const engine = () => WASM ? "wasm" : "js";
export async function initWasm(){
    try{
        if(typeof WebAssembly !== "object") return false;
        const r = await fetch(new URL("./abworld.wasm", import.meta.url));
        if(!r.ok) return false;
        const {instance} = await WebAssembly.instantiate(await r.arrayBuffer(), {});
        const x = instance.exports; if(!x.ab_gen || !x.ab_build || !x.memory) return false;
        WASM = x; return true;
    }catch(_e){ WASM = null; return false; }
}

export class World {
    constructor(opts){
        this.useWasm = !!WASM && !(opts && opts.noWasm);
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
        if(this.useWasm){ WASM.ab_gen(); this.cells = new Uint8Array(WASM.memory.buffer, WASM.ab_cells(), SX * SY * SZ); for(let cz = 0; cz < SZ / CH; cz++) for(let cx = 0; cx < SX / CH; cx++) this.dirty.add(cx + "," + cz); return; }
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
        if(this.useWasm){
            if(this.cells.buffer !== WASM.memory.buffer) this.cells = new Uint8Array(WASM.memory.buffer, WASM.ab_cells(), SX * SY * SZ);
            if(WASM.ab_build(cx, cz) === 0){
                const mk = (g) => {
                    const nv = WASM.ab_nv(g), ni = WASM.ab_ni(g); if(!ni) return null;
                    const buf = WASM.memory.buffer, geo = new THREE.BufferGeometry();
                    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(buf, WASM.ab_p(g), nv * 3).slice(), 3));
                    geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(buf, WASM.ab_n(g), nv * 3).slice(), 3));
                    geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(buf, WASM.ab_u(g), nv * 2).slice(), 2));
                    geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(buf, WASM.ab_c(g), nv * 3).slice(), 3));
                    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, WASM.ab_i(g), ni).slice(), 1)); geo.computeBoundingSphere(); return geo;
                };
                return {opaque: mk(0), glass: mk(1)};
            }
        }
        const opq = {p: [], n: [], u: [], c: [], i: []}, gls = {p: [], n: [], u: [], c: [], i: []};
        const x0 = cx * CH, z0 = cz * CH;
        for(let y = 0; y < SY; y++) for(let z = z0; z < z0 + CH; z++) for(let x = x0; x < x0 + CH; x++){
            const id = this.cells[this.idx(x, y, z)];
            if(!isOpaque(id) && !isGlassy(id)) continue;
            const out = isOpaque(id) ? opq : gls;
            for(let f = 0; f < 6; f++){
                const F = FACES[f], nb = this.get(x + F.n[0], y + F.n[1], z + F.n[2]);
                if(isOpaque(id) ? isOpaque(nb) : (nb === id || isOpaque(nb))) continue;
                const t = tileFor(id, f), tx = (t % N_T) / N_T, ty = 1 - (Math.floor(t / N_T) + 1) / N_T, e = 0.5 / 256, s = 1 / N_T;
                const base = out.p.length / 3, ao = [0, 0, 0, 0];
                const ax = F.n[0] ? 0 : (F.n[1] ? 1 : 2), b1 = (ax + 1) % 3, b2 = (ax + 2) % 3, tint = (id === 1 && f === 2) ? 0.9 + hash(x, z, 91 + y) * 0.2 : 1;
                for(let k = 0; k < 4; k++){
                    const v = F.v[k];
                    out.p.push(x + v[0], y + v[1], z + v[2]); out.n.push(F.n[0], F.n[1], F.n[2]);
                    out.u.push(tx + e + UVS[k][0] * (s - 2 * e), ty + e + UVS[k][1] * (s - 2 * e));
                    // ブロックの かどの かげ（アンビエントオクルージョン）：となりに ブロックが あるほど くらく
                    let br = 1;
                    if(isOpaque(id)){
                        const d1 = v[b1] ? 1 : -1, d2 = v[b2] ? 1 : -1, c0 = [x + F.n[0], y + F.n[1], z + F.n[2]];
                        const q = (o1, o2) => { const c = c0.slice(); c[b1] += o1; c[b2] += o2; return isOpaque(this.get(c[0], c[1], c[2])) ? 1 : 0; };
                        const s1 = q(d1, 0), s2 = q(0, d2), cr = q(d1, d2);
                        ao[k] = (s1 && s2) ? 0 : 3 - (s1 + s2 + cr);
                        br = [0.42, 0.62, 0.82, 1][ao[k]];
                    } else ao[k] = 3;
                    out.c.push(br * tint, br * tint, br * tint);
                }
                if(ao[0] + ao[2] < ao[1] + ao[3]) out.i.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);   // かげの むきに あわせて 対角線を えらぶ
                else out.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
            }
        }
        const mk = (o) => {
            if(!o.i.length) return null;
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.Float32BufferAttribute(o.p, 3));
            g.setAttribute("normal", new THREE.Float32BufferAttribute(o.n, 3));
            g.setAttribute("uv", new THREE.Float32BufferAttribute(o.u, 2));
            g.setAttribute("color", new THREE.Float32BufferAttribute(o.c, 3));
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
