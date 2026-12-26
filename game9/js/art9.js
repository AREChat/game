"use strict";
// ===== AREshoot：絵の部品（色・テクスチャ・部品を 1つに まとめる・ふちどり）=====
//   すべて プログラムで つくった オリジナルの かたち。こわい・気持ち悪い 見た目の ものは 出しません。
//   three.js は game16 と 同じ もの（r160）を つかう。
import * as T from "../../dream-frontier/vendor/three/build/three.module.min.js";
export {T};

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function rng(seed){ let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// 同じ 色の 材質は 使いまわす（shared の 印が あるものは、ステージを かえても すてない）
const CACHE = new Map();
function cached(key, make){ let m = CACHE.get(key); if(!m){ m = make(); m.userData.shared = true; CACHE.set(key, m); } return m; }
export const toon = (color, o) => cached("t" + color + JSON.stringify(o || {}), () => new T.MeshToonMaterial(Object.assign({color}, o || {})));
export const lamb = (color, o) => cached("l" + color + JSON.stringify(o || {}), () => new T.MeshLambertMaterial(Object.assign({color}, o || {})));
export const basic = (color, o) => cached("b" + color + JSON.stringify(o || {}), () => new T.MeshBasicMaterial(Object.assign({color}, o || {})));
export const glow = (color, opacity) => cached("g" + color + "_" + opacity, () => new T.MeshBasicMaterial({color, transparent: true, opacity: opacity === undefined ? .6 : opacity, blending: T.AdditiveBlending, depthWrite: false}));

export function mesh(geo, mat, x, y, z, parent){ const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if(parent) parent.add(m); return m; }
export const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

export function canvasTex(w, h, draw, o){
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    if(o && o.repeat){ t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
    return t;
}
export const css = (hex) => "#" + (hex >>> 0).toString(16).padStart(6, "0");
export function mix(a, b, f){ return new T.Color(a).lerp(new T.Color(b), f).getHex(); }

// ---------- つぶの 絵（光・星・ハート・けむり・紙ふぶき）----------
const SPR = {};
export function sprite(kind){
    if(SPR[kind]) return SPR[kind];
    const t = canvasTex(64, 64, (x) => {
        if(kind === "glow" || kind === "smoke"){
            const g = x.createRadialGradient(32, 32, 0, 32, 32, 31);
            g.addColorStop(0, kind === "smoke" ? "rgba(255,255,255,.75)" : "rgba(255,255,255,1)");
            g.addColorStop(kind === "smoke" ? .55 : .3, kind === "smoke" ? "rgba(255,255,255,.45)" : "rgba(255,255,255,.7)");
            g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
        }else if(kind === "star" || kind === "spark"){
            x.translate(32, 32); x.fillStyle = "#fff";
            const n = kind === "star" ? 5 : 4, r1 = 30, r2 = kind === "star" ? 13 : 6;
            x.beginPath(); for(let i = 0; i < n * 2; i++){ const a = -Math.PI / 2 + i / (n * 2) * TAU, r = i % 2 ? r2 : r1; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill();
        }else if(kind === "heart"){
            x.fillStyle = "#fff"; x.beginPath(); x.moveTo(32, 54); x.bezierCurveTo(4, 36, 6, 10, 20, 10); x.bezierCurveTo(27, 10, 31, 15, 32, 20); x.bezierCurveTo(33, 15, 37, 10, 44, 10); x.bezierCurveTo(58, 10, 60, 36, 32, 54); x.fill();
        }else if(kind === "square"){ x.fillStyle = "#fff"; x.fillRect(12, 18, 40, 28); }
        else if(kind === "petal"){ x.fillStyle = "#fff"; x.beginPath(); x.ellipse(32, 32, 16, 28, .5, 0, TAU); x.fill(); }
        else if(kind === "flake"){ x.strokeStyle = "#fff"; x.lineWidth = 5; x.lineCap = "round"; for(let i = 0; i < 3; i++){ const a = i / 3 * Math.PI; x.beginPath(); x.moveTo(32 - Math.cos(a) * 24, 32 - Math.sin(a) * 24); x.lineTo(32 + Math.cos(a) * 24, 32 + Math.sin(a) * 24); x.stroke(); } }
        else if(kind === "note"){ x.fillStyle = "#fff"; x.font = "bold 52px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("♪", 32, 34); }
    });
    SPR[kind] = t; t.userData.shared = true; return t;
}

// ---------- 部品を まとめて 1つに（動く かたまり ごと）：描く 回数を へらす ----------
//   pivot の 中の、色だけの 不透明な 部品を、色を 頂点に もたせて 1まいに する。stop に ある ものの 中は 見ない。
export function bake(pivot, stop, mat){
    pivot.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(pivot.matrixWorld).invert();
    const list = [];
    (function walk(o){
        for(const ch of o.children.slice()){
            if(stop && stop.has(ch)) continue;
            walk(ch);
            if(ch.isMesh && !ch.userData.keep){ const m = ch.material; if(!Array.isArray(m) && !m.transparent && !m.map && m.color) list.push(ch); }
        }
    })(pivot);
    if(!list.length) return null;
    let nv = 0, ni = 0;
    for(const ch of list){ const g = ch.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni);
    const v3 = new T.Vector3(), nm = new T.Matrix3(), mtx = new T.Matrix4();
    let v = 0, k = 0;
    for(const ch of list){
        const g = ch.geometry, pos = g.attributes.position, nor = g.attributes.normal, col = ch.material.color;
        mtx.multiplyMatrices(inv, ch.matrixWorld); nm.getNormalMatrix(mtx);
        for(let i = 0; i < pos.count; i++){
            v3.fromBufferAttribute(pos, i).applyMatrix4(mtx); const o = (v + i) * 3; P[o] = v3.x; P[o + 1] = v3.y; P[o + 2] = v3.z;
            if(nor){ v3.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); N[o] = v3.x; N[o + 1] = v3.y; N[o + 2] = v3.z; }
            C[o] = col.r; C[o + 1] = col.g; C[o + 2] = col.b;
        }
        if(g.index){ for(let i = 0; i < g.index.count; i++) I[k++] = v + g.index.getX(i); } else { for(let i = 0; i < pos.count; i++) I[k++] = v + i; }
        v += pos.count;
    }
    for(const ch of list){ if(ch.children.length){ for(const c of ch.children.slice()) ch.parent.attach(c); } ch.parent.remove(ch); }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(P, 3)); geo.setAttribute("normal", new T.BufferAttribute(N, 3)); geo.setAttribute("color", new T.BufferAttribute(C, 3));
    geo.setIndex(new T.BufferAttribute(I, 1)); geo.computeBoundingSphere();
    const m = new T.Mesh(geo, mat); m.castShadow = true; pivot.add(m); return m;
}

// ---------- ふちどり（まんがのような 線。キャラが 背景に うもれない）----------
let OUT = null;
export function outlineMat(){
    if(OUT) return OUT;
    OUT = new T.MeshBasicMaterial({color: 0x2a1a3c, side: T.BackSide});
    OUT.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normalize(normal) * 0.026;"); };
    OUT.userData.shared = true; return OUT;
}
export function outline(m){ if(!m) return null; const o = new T.Mesh(m.geometry, outlineMat()); o.castShadow = false; o.userData.keep = true; m.add(o); return o; }

// 角の まるい はこ
export function roundBox(w, h, d, r){
    const b = Math.min(r, w / 2, h / 2, d / 2) * .6, ww = w - 2 * b, hh = h - 2 * b, rr = Math.min(r, ww / 2, hh / 2), s = new T.Shape(), x0 = -ww / 2, y0 = -hh / 2;
    s.moveTo(x0 + rr, y0); s.lineTo(x0 + ww - rr, y0); s.quadraticCurveTo(x0 + ww, y0, x0 + ww, y0 + rr); s.lineTo(x0 + ww, y0 + hh - rr); s.quadraticCurveTo(x0 + ww, y0 + hh, x0 + ww - rr, y0 + hh);
    s.lineTo(x0 + rr, y0 + hh); s.quadraticCurveTo(x0, y0 + hh, x0, y0 + hh - rr); s.lineTo(x0, y0 + rr); s.quadraticCurveTo(x0, y0, x0 + rr, y0);
    const g = new T.ExtrudeGeometry(s, {depth: Math.max(.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 5});
    g.translate(0, 0, -(d - 2 * b) / 2); return g;
}

// ステージを かえる とき、使いまわさない ものだけ すてる
export function disposeTree(root){
    root.traverse((o) => {
        if(o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
        const list = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        for(const m of list){ if(m.userData.shared) continue; if(m.map && !m.map.userData.shared) m.map.dispose(); m.dispose(); }
    });
}
