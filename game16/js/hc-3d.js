// ===== ヒーローコレクションRPG：3D（three.js）=====
// ・かわいい 3頭身の ヒーロー（顔は えがいた テクスチャ）、うかぶ しま、バトルの ぶたい。 すべて プログラムで つくった オリジナルの かたち。
import * as T from "../../dream-frontier/vendor/three/build/three.module.min.js";
import {SKINS, HAIRC, CLOTHC, HAIRS, EYES, rngOf} from "./hc-data.js";

const toon = (c, o) => new T.MeshToonMaterial(Object.assign({color: c}, o || {}));
const lamb = (c, o) => new T.MeshStandardMaterial(Object.assign({color: c, roughness: .8, metalness: 0}, o || {}));
const mesh = (g, m, x, y, z, sx, sy, sz) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if(sx !== undefined) o.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); o.castShadow = true; return o; };
const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- 顔（キャンバスに かく）----------
const FACE = 256;
function drawFace(look, emo, mouthOpen){
  const c = document.createElement("canvas"); c.width = c.height = FACE; const x = c.getContext("2d");
  const baby = look.age === "b", cx = FACE / 2, ey = FACE * (baby ? .52 : .47), gap = FACE * (baby ? .2 : .19), er = FACE * (baby ? .075 : .055);
  x.lineCap = "round"; x.lineJoin = "round";
  const eye = (sx) => {
    const px = cx + sx * gap;
    if(emo === "h"){ x.strokeStyle = "#2b2230"; x.lineWidth = 9; x.beginPath(); x.arc(px, ey + 6, er * 1.5, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); return; }
    if(emo === "z"){ x.strokeStyle = "#2b2230"; x.lineWidth = 8; x.beginPath(); x.moveTo(px - er * 1.3, ey + 2); x.lineTo(px + er * 1.3, ey + 2); x.stroke(); return; }
    const k = look.eyes % EYES;
    x.fillStyle = "#2b2230";
    if(k === 0){ x.beginPath(); x.ellipse(px, ey, er, er * 1.35, 0, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(px - er * .3, ey - er * .5, er * .38, 0, 7); x.fill(); }
    else if(k === 1){ x.fillStyle = "#fff"; x.beginPath(); x.ellipse(px, ey, er * 1.5, er * 1.8, 0, 0, 7); x.fill(); x.strokeStyle = "#2b2230"; x.lineWidth = 5; x.stroke(); x.fillStyle = look.irisC || "#3a8cf0"; x.beginPath(); x.ellipse(px, ey + 2, er * 1.05, er * 1.4, 0, 0, 7); x.fill(); x.fillStyle = "#1a1220"; x.beginPath(); x.arc(px, ey + 2, er * .55, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(px - er * .4, ey - er * .5, er * .42, 0, 7); x.fill(); }
    else if(k === 2){ x.strokeStyle = "#2b2230"; x.lineWidth = 8; x.beginPath(); x.moveTo(px - er * 1.4, ey); x.quadraticCurveTo(px, ey + er * 1.2, px + er * 1.4, ey); x.stroke(); }
    else if(k === 3){ x.beginPath(); x.arc(px, ey, er * .95, 0, 7); x.fill(); }
    else { x.beginPath(); x.ellipse(px, ey, er * .8, er * 1.5, 0, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(px, ey - er * .6, er * .3, 0, 7); x.fill(); }
    if(emo === "s"){ x.fillStyle = "rgba(120,200,255,.9)"; x.beginPath(); x.ellipse(px + sx * er, ey + er * 2.4, er * .35, er * .7, 0, 0, 7); x.fill(); }
  };
  eye(-1); eye(1);
  // まゆ
  x.strokeStyle = "rgba(60,40,40,.85)"; x.lineWidth = 7;
  const by = ey - FACE * .105;
  [-1, 1].forEach((sx) => { const px = cx + sx * gap; x.beginPath(); if(emo === "a"){ x.moveTo(px - sx * 26, by - 8); x.lineTo(px + sx * 22, by + 14); } else if(emo === "s"){ x.moveTo(px - sx * 24, by + 10); x.lineTo(px + sx * 22, by - 6); } else { x.moveTo(px - 22, by + 2); x.quadraticCurveTo(px, by - 7, px + 22, by + 2); } x.stroke(); });
  // ほっぺ
  x.fillStyle = "rgba(255,120,140,.38)"; [-1, 1].forEach((sx) => { x.beginPath(); x.ellipse(cx + sx * gap * 1.5, ey + FACE * .12, 20, 12, 0, 0, 7); x.fill(); });
  // くち
  const my = FACE * (baby ? .74 : .72); x.fillStyle = "#c2475a"; x.strokeStyle = "#7a2a3a"; x.lineWidth = 7;
  if(mouthOpen || emo === "t"){ x.beginPath(); x.ellipse(cx, my, 18, 15 + (mouthOpen === 2 ? 8 : 0), 0, 0, 7); x.fill(); x.fillStyle = "#ff9aa8"; x.beginPath(); x.ellipse(cx, my + 9, 10, 6, 0, 0, 7); x.fill(); }
  else if(emo === "h"){ x.beginPath(); x.moveTo(cx - 24, my - 6); x.quadraticCurveTo(cx, my + 30, cx + 24, my - 6); x.closePath(); x.fill(); }
  else if(emo === "s"){ x.beginPath(); x.arc(cx, my + 14, 18, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
  else if(emo === "a"){ x.beginPath(); x.moveTo(cx - 18, my + 6); x.lineTo(cx + 18, my + 6); x.stroke(); }
  else if(emo === "z"){ x.beginPath(); x.ellipse(cx, my + 4, 9, 7, 0, 0, 7); x.stroke(); }
  else { x.beginPath(); x.arc(cx, my - 8, 20, Math.PI * .2, Math.PI * .8); x.stroke(); }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; return tex;
}

// ---------- ヒーローの からだ ----------
function buildHair(style, col){
  const g = new T.Group(), m = toon(col);
  const cap = (r, ph) => { const full = ph || Math.PI * .56, grp = new T.Group(); grp.add(mesh(new T.SphereGeometry(r, 28, 18, 0, Math.PI * 2, 0, Math.min(full, Math.PI * .38)), m, 0, 0, -.02)); grp.add(mesh(new T.SphereGeometry(r, 28, 18, Math.PI * 1.05, Math.PI * .9, 0, full), m, 0, 0, -.02)); return grp; };
  const s = style % HAIRS;
  if(s === 0){ g.add(cap(.545)); }
  else if(s === 1){ g.add(cap(.545)); const t = mesh(new T.SphereGeometry(.2, 14, 10), m, .16, .38, .38, 1.3, .75, .8); t.rotation.z = -.5; g.add(t); }
  else if(s === 2){ g.add(cap(.55, Math.PI * .6)); [-1, 1].forEach((sx) => g.add(mesh(new T.SphereGeometry(.22, 14, 12), m, sx * .45, -.18, 0, .8, 1.6, 1))); }
  else if(s === 3){ g.add(cap(.55, Math.PI * .6)); g.add(mesh(new T.CapsuleGeometry(.36, .55, 6, 14), m, 0, -.35, -.3, 1, 1, .7)); }
  else if(s === 4){ g.add(cap(.545)); [-1, 1].forEach((sx) => { g.add(mesh(new T.SphereGeometry(.15, 12, 10), m, sx * .5, .2, 0)); g.add(mesh(new T.CapsuleGeometry(.11, .5, 6, 10), m, sx * .62, -.15, -.02)); }); }
  else if(s === 5){ g.add(cap(.545)); g.add(mesh(new T.SphereGeometry(.2, 16, 12), m, 0, .58, -.1)); }
  else if(s === 6){ g.add(cap(.545)); for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2; const c = mesh(new T.ConeGeometry(.17, .3, 10), m, Math.cos(a) * .3, .46, Math.sin(a) * .3 - .02); c.rotation.set(Math.sin(a) * .6, 0, -Math.cos(a) * .6); g.add(c); } }
  else { g.add(cap(.56, Math.PI * .58)); for(let i = 0; i < 9; i++){ const a = i / 9 * Math.PI * 2, p = .46 + (i % 2) * .04; g.add(mesh(new T.SphereGeometry(.17, 10, 8), m, Math.cos(a) * p, .22 + (i % 3) * .08, Math.sin(a) * p - .02)); } }
  return g;
}
export function buildHero(look){
  const baby = look.age === "b", sc = baby ? .62 : look.age === "k" ? .86 : 1;
  const root = new T.Group(), g = new T.Group(); root.add(g); g.scale.setScalar(sc);
  const skin = SKINS[look.skin % SKINS.length], cloth = CLOTHC[look.cloth % CLOTHC.length], hairC = HAIRC[look.hairC % HAIRC.length];
  const sm = toon(skin), cm = toon(cloth), dark = toon(new T.Color(cloth).multiplyScalar(.6).getHex());
  const ct = look.clothT % 6;
  // どうたい
  const body = mesh(new T.CapsuleGeometry(.26, .3, 8, 16), cm, 0, .78, 0); g.add(body);
  if(ct === 0){ const cape = mesh(new T.BoxGeometry(.62, .78, .06), toon(0xff4a5a), 0, .82, -.3); cape.rotation.x = .12; g.add(cape); g.add(mesh(new T.OctahedronGeometry(.07), toon(0xffe27a), 0, .88, .27)); }
  if(ct === 2){ g.add(mesh(new T.ConeGeometry(.4, .55, 20), cm, 0, .5, 0)); }
  if(ct === 3){ [-1, 1].forEach((sx) => g.add(mesh(new T.SphereGeometry(.14, 12, 10), toon(0xcfd6e6), sx * .3, 1.02, 0))); g.add(mesh(new T.BoxGeometry(.38, .26, .05), toon(0xcfd6e6), 0, .8, .26)); }
  if(ct === 4){ g.add(mesh(new T.BoxGeometry(.34, .3, .05), toon(0x4a6fb8), 0, .85, .26)); }
  if(ct === 1){ g.add(mesh(new T.BoxGeometry(.3, .08, .05), toon(0xffffff), 0, .88, .26)); }
  if(ct === 5){ for(let i = 0; i < 3; i++) g.add(mesh(new T.SphereGeometry(.04, 8, 6), toon(0xffffff), -.1 + i * .1, .72 + (i % 2) * .1, .26)); }
  // あたま
  const head = new T.Group(); head.position.y = 1.5; g.add(head);
  const hs = baby ? 1.12 : 1.0; head.scale.setScalar(hs);
  const skull = mesh(new T.SphereGeometry(.5, 32, 24), sm, 0, 0, 0, 1.04, .98, .98); head.add(skull);
  // みみ
  [-1, 1].forEach((sx) => head.add(mesh(new T.SphereGeometry(.09, 10, 8), sm, sx * .5, -.02, 0)));
  // かお（まえに はる）
  const faceMat = new T.MeshBasicMaterial({transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2});
  const face = new T.Mesh(new T.SphereGeometry(.505, 32, 24, Math.PI * .5 + (-.8), 1.6, Math.PI * .22, Math.PI * .6), faceMat); face.scale.set(1.04, .98, .98); head.add(face);
  head.add(buildHair(look.hair, hairC));
  // アクセサリー
  const ac = look.acc % 7;
  if(ac === 1){ [-1, 1].forEach((sx) => { const r = new T.Mesh(new T.TorusGeometry(.13, .018, 8, 20), toon(0x222222)); r.position.set(sx * .19, .03, .5); head.add(r); }); const br = mesh(new T.BoxGeometry(.1, .02, .02), toon(0x222222), 0, .05, .51); head.add(br); }
  if(ac === 2){ [-1, 1].forEach((sx) => { const w = mesh(new T.ConeGeometry(.12, .2, 4), toon(0xff7aa8), sx * .13, .55, .1); w.rotation.z = sx * 1.5; head.add(w); }); head.add(mesh(new T.SphereGeometry(.06, 8, 8), toon(0xff5a8a), 0, .55, .1)); }
  if(ac === 3){ head.add(mesh(new T.CylinderGeometry(.34, .4, .18, 24), toon(0x3a7ae8), 0, .5, 0)); head.add(mesh(new T.CylinderGeometry(.5, .5, .04, 24), toon(0x3a7ae8), 0, .42, .1)); }
  if(ac === 4){ const mk = mesh(new T.BoxGeometry(.78, .15, .06), toon(0x2a2a8a), 0, .06, .5); head.add(mk); }
  if(ac === 5){ head.add(mesh(new T.CylinderGeometry(.3, .24, .2, 6), toon(0xffd84a), 0, .55, 0)); for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; head.add(mesh(new T.ConeGeometry(.06, .14, 6), toon(0xffd84a), Math.cos(a) * .27, .72, Math.sin(a) * .27)); } }
  if(ac === 6){ g.add(mesh(new T.TorusGeometry(.26, .08, 10, 20), toon(0xff5a5a), 0, 1.12, 0, 1, 1, 1)).rotation.x = Math.PI / 2; }
  // うで・あし
  const arms = [], legs = [];
  [-1, 1].forEach((sx) => {
    const a = new T.Group(); a.position.set(sx * .36, 1.02, 0); a.add(mesh(new T.CapsuleGeometry(.075, .3, 6, 10), ct === 5 || ct === 1 ? cm : cm, 0, -.2, 0)); a.add(mesh(new T.SphereGeometry(.085, 10, 8), sm, 0, -.42, 0)); g.add(a); arms.push(a);
    const l = new T.Group(); l.position.set(sx * .13, .5, 0); l.add(mesh(new T.CapsuleGeometry(.09, .22, 6, 10), ct === 4 ? toon(0x4a6fb8) : sm, 0, -.2, 0)); l.add(mesh(new T.BoxGeometry(.2, .1, .28), toon(0x6a4a3a), 0, -.4, .04)); g.add(l); legs.push(l);
  });
  const sh = new T.Mesh(new T.CircleGeometry(.5, 20), new T.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: .22, depthWrite: false})); sh.rotation.x = -Math.PI / 2; sh.position.y = .02; root.add(sh); sh.scale.setScalar(sc);
  root.userData = {isHero: 1, head, face, arms, legs, body, sc, g, look, tex: {}, emo: "n", mouth: 0};
  setEmo(root, "n");
  return root;
}
export function setEmo(node, emo, mouth){
  const u = node.userData, key = emo + (mouth || 0);
  if(!u.tex[key]) u.tex[key] = drawFace(u.look, emo, mouth || 0);
  u.face.material.map = u.tex[key]; u.face.material.needsUpdate = true; u.emo = emo;
}

// ---------- てき ----------
export function buildEnemy(def){
  const root = new T.Group(), g = new T.Group(); root.add(g);
  const m = toon(def.c), sc = def.s || 1; g.scale.setScalar(sc);
  let eyeY = 1.0, eyeZ = .46, bodyTop = 1.5;
  const eyes = () => { const w = toon(0xffffff), k = new T.MeshBasicMaterial({color: 0x241c34}); [-1, 1].forEach((sx) => { g.add(mesh(new T.SphereGeometry(.13, 12, 10), w, sx * .22, eyeY, eyeZ)); g.add(mesh(new T.SphereGeometry(.075, 10, 8), k, sx * .22, eyeY - .01, eyeZ + .08)); }); const mt = new T.Mesh(new T.TorusGeometry(.12, .025, 8, 14, Math.PI), new T.MeshBasicMaterial({color: 0x3a1c34})); mt.position.set(0, eyeY - .26, eyeZ + .02); mt.rotation.z = Math.PI; g.add(mt); if(def.boss){ [-1, 1].forEach((sx) => { const b = mesh(new T.BoxGeometry(.24, .05, .04), new T.MeshBasicMaterial({color: 0x241c34}), sx * .22, eyeY + .2, eyeZ + .02); b.rotation.z = sx * .35; g.add(b); }); } };
  const sh = def.shape;
  if(sh === "blob"){ g.add(mesh(new T.SphereGeometry(.78, 28, 20), m, 0, .6, 0, 1, .82, 1)); eyeY = .78; eyeZ = .66; bodyTop = 1.3; }
  else if(sh === "orb"){ g.add(mesh(new T.SphereGeometry(.72, 28, 20), m, 0, .76, 0)); eyeY = .86; eyeZ = .6; [-1, 1].forEach((sx) => g.add(mesh(new T.SphereGeometry(.2, 10, 8), m, sx * .7, .7, 0))); bodyTop = 1.5; }
  else if(sh === "cube"){ g.add(mesh(new T.BoxGeometry(1.2, 1.1, 1.0), m, 0, .85, 0)); g.add(mesh(new T.BoxGeometry(.7, .5, .8), toon(0x6a7488), 0, .15, 0)); [-1, 1].forEach((sx) => g.add(mesh(new T.BoxGeometry(.25, .7, .3), toon(0x6a7488), sx * .75, .75, 0))); eyeY = .95; eyeZ = .52; bodyTop = 1.5; }
  else if(sh === "mushroom"){ g.add(mesh(new T.CylinderGeometry(.34, .44, .9, 18), toon(0xf6e8d0), 0, .45, 0)); const cap = mesh(new T.SphereGeometry(.9, 26, 16, 0, Math.PI * 2, 0, Math.PI * .55), m, 0, .9, 0); g.add(cap); for(let i = 0; i < 5; i++){ const a = i / 5 * 6.28; g.add(mesh(new T.SphereGeometry(.14, 8, 6), toon(0xfff6e8), Math.cos(a) * .55, 1.35 + (i % 2) * .08, Math.sin(a) * .55)); } eyeY = .6; eyeZ = .38; bodyTop = 1.9; }
  else if(sh === "cloud"){ [[0,.8,0,.6],[-.5,.65,0,.46],[.5,.65,0,.46],[0,.55,.3,.45]].forEach((p) => g.add(mesh(new T.SphereGeometry(p[3], 18, 14), m, p[0], p[1], p[2]))); eyeY = .78; eyeZ = .62; bodyTop = 1.5; }
  else if(sh === "penguin"){ g.add(mesh(new T.SphereGeometry(.7, 26, 20), m, 0, .8, 0, 1, 1.15, .95)); g.add(mesh(new T.SphereGeometry(.5, 22, 16), toon(0xf4f8ff), 0, .7, .3, 1, 1.15, .6)); g.add(mesh(new T.ConeGeometry(.12, .3, 10), toon(0xffb23a), 0, .98, .74)).rotation.x = Math.PI / 2; [-1, 1].forEach((sx) => { const w = mesh(new T.SphereGeometry(.2, 10, 8), m, sx * .72, .75, 0, .5, 1.5, .8); w.rotation.z = sx * .3; g.add(w); }); eyeY = 1.18; eyeZ = .55; bodyTop = 1.9; }
  else if(sh === "rock"){ const r = mesh(new T.DodecahedronGeometry(.85, 0), m, 0, .8, 0, 1.1, .95, 1); g.add(r); g.add(mesh(new T.DodecahedronGeometry(.3, 0), toon(0x8a7e6e), -.7, .35, .3)); eyeY = .92; eyeZ = .74; bodyTop = 1.7; }
  else if(sh === "ghost"){ g.add(mesh(new T.CapsuleGeometry(.55, .6, 8, 18), toon(def.c, {transparent: true, opacity: .92}), 0, .9, 0)); for(let i = 0; i < 4; i++){ const a = i / 4 * Math.PI * 2; g.add(mesh(new T.SphereGeometry(.2, 10, 8), m, Math.cos(a) * .32, .18, Math.sin(a) * .32)); } eyeY = 1.1; eyeZ = .5; bodyTop = 1.8; }
  else if(sh === "star"){ const sp = new T.Shape(); for(let i = 0; i < 10; i++){ const r = i % 2 ? .45 : 1.0, a = Math.PI / 2 + i / 10 * Math.PI * 2; const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? sp.lineTo(px, py) : sp.moveTo(px, py); } const eg = new T.ExtrudeGeometry(sp, {depth: .5, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 3}); const s = mesh(eg, m, 0, 1.0, -.25); g.add(s); eyeY = 1.0; eyeZ = .46; bodyTop = 2.1; }
  else if(sh === "dragon"){ g.add(mesh(new T.SphereGeometry(.72, 24, 18), m, 0, .78, 0, 1, 1, 1.05)); [-1, 1].forEach((sx) => { const w = mesh(new T.ConeGeometry(.42, .6, 3), toon(0xffb0c8), sx * .75, 1.0, -.1); w.rotation.z = -sx * 1.2; g.add(w); g.add(mesh(new T.ConeGeometry(.08, .24, 8), toon(0xfff0c8), sx * .26, 1.55, .1)); }); g.add(mesh(new T.ConeGeometry(.2, .7, 10), m, 0, .45, -.85)).rotation.x = -1.2; eyeY = .9; eyeZ = .62; bodyTop = 1.9; }
  else if(sh === "king"){ g.add(mesh(new T.CapsuleGeometry(.6, .8, 8, 20), m, 0, 1.0, 0)); g.add(mesh(new T.BoxGeometry(1.5, 1.2, .08), toon(0x5a1c9a), 0, 1.0, -.55)); g.add(mesh(new T.CylinderGeometry(.42, .36, .3, 8), toon(0xffd84a), 0, 2.0, 0)); for(let i = 0; i < 5; i++){ const a = i / 5 * 6.28; g.add(mesh(new T.ConeGeometry(.09, .26, 6), toon(0xffd84a), Math.cos(a) * .38, 2.25, Math.sin(a) * .38)); } eyeY = 1.35; eyeZ = .55; bodyTop = 2.5; }
  else { g.add(mesh(new T.SphereGeometry(.7, 24, 18), m, 0, .7, 0)); }
  eyes();
  const shd = new T.Mesh(new T.CircleGeometry(.8, 20), new T.MeshBasicMaterial({color: 0, transparent: true, opacity: .22, depthWrite: false})); shd.rotation.x = -Math.PI / 2; shd.position.y = .02; shd.scale.setScalar(sc); root.add(shd);
  root.userData = {isEnemy: 1, g, top: bodyTop * sc, sc};
  return root;
}

// ---------- せかい ----------
export function createWorld(canvas){
  const renderer = new T.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.background = new T.Color(0x9fdcff); scene.fog = new T.Fog(0x9fdcff, 40, 110);
  const camera = new T.PerspectiveCamera(48, 1, .1, 200);
  scene.add(new T.HemisphereLight(0xeaf6ff, 0x8a7a5a, .95));
  const sun = new T.DirectionalLight(0xfff2d8, 1.5); sun.position.set(14, 22, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 70}); sun.shadow.bias = -.0006; scene.add(sun);
  const W = {renderer, scene, camera, heroes: new Map(), enemies: [], mode: "island", t: 0, tweens: [], fx: [], onTick: null};
  // ---- しま ----
  const island = new T.Group(); scene.add(island);
  const rnd = rngOf(1234);
  const sea = mesh(new T.CircleGeometry(80, 48), new T.MeshStandardMaterial({color: 0x3fa9e8, roughness: .25, metalness: .1, transparent: true, opacity: .92}), 0, -.4, 0); sea.rotation.x = -Math.PI / 2; sea.castShadow = false; sea.receiveShadow = true; island.add(sea);
  const sand = mesh(new T.CylinderGeometry(15.2, 16, .9, 56), toon(0xf2dc9a), 0, -.1, 0); sand.receiveShadow = true; island.add(sand);
  const grass = mesh(new T.CylinderGeometry(13.6, 14.4, .6, 56), toon(0x8fd96a), 0, .35, 0); grass.receiveShadow = true; island.add(grass);
  const stone = mesh(new T.CylinderGeometry(4.2, 4.4, .12, 40), toon(0xe9e3d6), 0, .68, 0); stone.receiveShadow = true; island.add(stone);
  const fo = new T.Group(); fo.position.y = .74; island.add(fo);
  fo.add(mesh(new T.CylinderGeometry(1.1, 1.2, .4, 24), toon(0xd8d2c4), 0, .2, 0)); fo.add(mesh(new T.CylinderGeometry(.95, .95, .3, 24), toon(0x58b8f0, {transparent: true, opacity: .9}), 0, .38, 0)); fo.add(mesh(new T.CylinderGeometry(.14, .18, 1.0, 12), toon(0xd8d2c4), 0, .8, 0)); fo.add(mesh(new T.SphereGeometry(.3, 14, 10), toon(0x8ad4ff), 0, 1.4, 0));
  const water = fo.children[1]; W.fountain = fo;
  for(let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2, r = 12.4 + rnd() * .8; const tr = new T.Group(); tr.position.set(Math.cos(a) * r, .65, Math.sin(a) * r); tr.add(mesh(new T.CylinderGeometry(.18, .26, 1.1, 8), toon(0x8a5a38), 0, .55, 0)); const fc = [0x4cba5a, 0x58c860, 0x3caa56][i % 3]; tr.add(mesh(new T.SphereGeometry(.85, 14, 10), toon(fc), 0, 1.6, 0)); tr.add(mesh(new T.SphereGeometry(.6, 12, 8), toon(fc), .3, 2.2, .1)); tr.scale.setScalar(.8 + rnd() * .6); island.add(tr); }
  for(let i = 0; i < 60; i++){ const a = rnd() * 6.28, r = 4.6 + rnd() * 8; const f = mesh(new T.SphereGeometry(.09, 8, 6), toon([0xff7aa8, 0xffe27a, 0xffffff, 0xb08aff][i % 4]), Math.cos(a) * r, .7, Math.sin(a) * r); f.castShadow = false; island.add(f); }
  const houses = new T.Group(); island.add(houses); W.houses = houses;
  const clouds = new T.Group(); scene.add(clouds); for(let i = 0; i < 7; i++){ const c = new T.Group(); [[0,0,0,1.6],[1.4,-.2,0,1.2],[-1.4,-.2,0,1.2]].forEach((p) => c.add(mesh(new T.SphereGeometry(p[3], 14, 10), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .9}), p[0], p[1], p[2]))); c.position.set(-50 + i * 17, 16 + (i % 3) * 3, -22 - (i % 2) * 18); c.userData.v = .3 + (i % 3) * .1; c.children.forEach((o) => o.castShadow = false); clouds.add(c); }
  // ---- バトルの ぶたい ----
  const battle = new T.Group(); battle.visible = false; scene.add(battle);
  const bGround = mesh(new T.CylinderGeometry(9, 9.5, .5, 48), toon(0x8fd96a), 0, -.25, 0); bGround.receiveShadow = true; battle.add(bGround);
  const bRing = mesh(new T.TorusGeometry(8.6, .12, 8, 64), toon(0xffffff), 0, .02, 0); bRing.rotation.x = Math.PI / 2; bRing.castShadow = false; battle.add(bRing);
  for(let i = 0; i < 10; i++){ const a = Math.PI * (.2 + i / 9 * .6) + Math.PI; const r = 9.8; const tr = new T.Group(); tr.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 2); tr.add(mesh(new T.CylinderGeometry(.18, .26, 1.0, 8), toon(0x8a5a38), 0, .5, 0)); tr.add(mesh(new T.SphereGeometry(.9, 12, 10), toon(0x4cba5a), 0, 1.5, 0)); tr.scale.setScalar(1.1); battle.add(tr); }
  // ---- メーカー（ヒーローを つくる だい）----
  const maker = new T.Group(); maker.visible = false; scene.add(maker);
  maker.add(mesh(new T.CylinderGeometry(2.2, 2.4, .35, 40), toon(0xffe8f4), 0, -.18, 0));
  const mk2 = mesh(new T.TorusGeometry(2.0, .06, 8, 48), toon(0xff7aa8), 0, .02, 0); mk2.rotation.x = Math.PI / 2; maker.add(mk2);
  const mbg = mesh(new T.CylinderGeometry(14, 14, 14, 36, 1, true), new T.MeshBasicMaterial({color: 0xbfe8ff, side: T.BackSide}), 0, 6, 0); mbg.castShadow = false; maker.add(mbg);

  // ---- カメラ ----
  const cam = {az: .6, el: .72, d: 19, tx: 0, ty: 1, tz: 0, goal: {az: .6, el: .72, d: 19, tx: 0, ty: 1, tz: 0}, follow: null};
  W.cam = cam;
  function applyCam(k){
    for(const p of ["az", "el", "d", "tx", "ty", "tz"]) cam[p] += (cam.goal[p] - cam[p]) * k;
    camera.position.set(cam.tx + Math.sin(cam.az) * Math.cos(cam.el) * cam.d, cam.ty + Math.sin(cam.el) * cam.d, cam.tz + Math.cos(cam.az) * Math.cos(cam.el) * cam.d);
    camera.lookAt(cam.tx, cam.ty, cam.tz);
  }
  W.setMode = (mode) => {
    W.mode = mode; if(W.resize) W.resize(); island.visible = mode === "island"; battle.visible = mode === "battle"; maker.visible = mode === "maker";
    W.heroes.forEach((n) => { n.visible = (n.userData.home === mode) || (n.userData.home === "island" && mode === "island"); });
    if(mode === "island"){ Object.assign(cam.goal, {az: cam.az, el: .72, d: 19, tx: 0, ty: 1, tz: 0}); scene.background.set(0x9fdcff); scene.fog.color.set(0x9fdcff); }
    if(mode === "battle"){ const bd = (canvas.clientWidth || 800) / (canvas.clientHeight || 600) < .8 ? 20 : 14; Object.assign(cam.goal, {az: .5, el: .3, d: bd, tx: 0, ty: 1.2, tz: 0}); Object.assign(cam, {az: .5, el: .3, d: bd, tx: 0, ty: 1.2, tz: 0}); }
    if(mode === "maker"){ const my = 1.0; Object.assign(cam.goal, {az: .3, el: .22, d: 6, tx: 0, ty: my, tz: 0}); Object.assign(cam, {az: .3, el: .22, d: 6, tx: 0, ty: my, tz: 0}); scene.background.set(0xbfe8ff); scene.fog.color.set(0xbfe8ff); }
  };
  W.setStageLook = (st) => { bGround.material.color.set(st.c); scene.background.set(st.sky); scene.fog.color.set(st.sky); };
  W.resize = () => { const w = canvas.clientWidth || 800, h = canvas.clientHeight || 600; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < .8 ? 62 : 48; camera.updateProjectionMatrix(); };
  // ---- いえ ----
  W.setHouses = (n) => {
    while(houses.children.length) houses.remove(houses.children[0]);
    for(let i = 0; i < n; i++){
      const a = i / Math.max(n, 1) * Math.PI * 2 + .3, r = 9.6; const h = new T.Group(); h.position.set(Math.cos(a) * r, .65, Math.sin(a) * r); h.rotation.y = -a + Math.PI / 2;
      const col = [0xffb0a0, 0xffe0a0, 0xa8e0b8, 0xa8d4ff, 0xd8b8ff, 0xffc8e0][i % 6];
      h.add(mesh(new T.BoxGeometry(2.0, 1.4, 1.8), toon(col), 0, .7, 0)); const roof = mesh(new T.ConeGeometry(1.7, 1.0, 4), toon([0xe05a4a, 0x5a8ae0, 0x58b868][i % 3]), 0, 1.9, 0); roof.rotation.y = Math.PI / 4; h.add(roof);
      h.add(mesh(new T.BoxGeometry(.5, .8, .06), toon(0x8a5a38), 0, .4, .92)); h.add(mesh(new T.BoxGeometry(.4, .4, .06), toon(0xcfeeff), .65, .85, .92)); houses.add(h);
    }
  };
  // ---- ヒーロー ----
  W.addHero = (hero, home) => {
    const n = buildHero(hero.look); n.userData.hid = hero.id; n.userData.home = home || "island"; n.userData.hero = hero;
    n.userData.ai = {tx: 0, tz: 0, wait: Math.random() * 2, speed: 1.2 + Math.random() * .5, moving: false, yaw: Math.random() * 6.28, talk: 0, hop: 0};
    const a = Math.random() * 6.28, r = 3 + Math.random() * 7; n.position.set(Math.cos(a) * r, .7, Math.sin(a) * r); scene.add(n); W.heroes.set(hero.id, n);
    n.visible = (W.mode === n.userData.home); return n;
  };
  W.removeHero = (id) => { const n = W.heroes.get(id); if(n){ scene.remove(n); W.heroes.delete(id); } };
  W.rebuildHero = (hero) => { const o = W.heroes.get(hero.id); const pos = o ? o.position.clone() : null, home = o ? o.userData.home : "island"; W.removeHero(hero.id); const n = W.addHero(hero, home); if(pos) n.position.copy(pos); return n; };
  W.screenPos = (obj, dy) => { const v = new T.Vector3(); obj.getWorldPosition(v); v.y += dy === undefined ? 2.2 * (obj.userData.sc || 1) : dy; v.project(camera); const r = canvas.getBoundingClientRect(); return {x: (v.x * .5 + .5) * r.width, y: (-v.y * .5 + .5) * r.height, ok: v.z < 1}; };
  const ray = new T.Raycaster(), mv = new T.Vector2();
  W.pick = (cx, cy) => {
    const r = canvas.getBoundingClientRect(); mv.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(mv, camera);
    const list = []; W.heroes.forEach((n) => { if(n.visible) list.push(n); }); const hit = ray.intersectObjects(list, true);
    for(const h of hit){ let o = h.object; while(o && !o.userData.isHero) o = o.parent; if(o) return o.userData.hid; }
    return null;
  };
  // ---- うごき（しま）----
  W.walkTo = (id, x, z) => { const n = W.heroes.get(id); if(!n) return; const ai = n.userData.ai; ai.tx = x; ai.tz = z; ai.moving = true; ai.wait = 0; };
  W.faceTo = (id, x, z) => { const n = W.heroes.get(id); if(!n) return; n.userData.ai.yaw = Math.atan2(x - n.position.x, z - n.position.z); n.userData.ai.moving = false; };
  W.hop = (id) => { const n = W.heroes.get(id); if(n) n.userData.ai.hop = 1; };
  W.talk = (id, sec) => { const n = W.heroes.get(id); if(n) n.userData.ai.talk = sec; };
  W.focus = (id) => { const n = id && W.heroes.get(id); cam.follow = n || null; if(n){ cam.goal.d = 7.5; cam.goal.el = .38; } else { cam.goal.d = 19; cam.goal.el = .72; cam.goal.tx = 0; cam.goal.ty = 1; cam.goal.tz = 0; } };
  // ---- tween / えふぇくと ----
  W.tween = (sec, fn) => new Promise((res) => { W.tweens.push({t: 0, d: Math.max(.001, sec / (window.__hcSpeed || 1)), fn, res}); });
  W.wait = (sec) => W.tween(sec, () => {});
  const dotTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); const gr = x.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  W.burst = (pos, col, n, speed, up) => {
    for(let i = 0; i < (n || 12); i++){
      const s = new T.Sprite(new T.SpriteMaterial({map: dotTex, color: col || 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending})); s.position.copy(pos); s.scale.setScalar(.28 + Math.random() * .3); scene.add(s);
      const a = Math.random() * 6.28, sp = (speed || 3) * (.4 + Math.random()); W.fx.push({s, vx: Math.cos(a) * sp, vy: (up === undefined ? 2 : up) + Math.random() * 2, vz: Math.sin(a) * sp, life: .7 + Math.random() * .4, age: 0});
    }
  };
  // ---- バトル ----
  const bn = {party: [], foes: []};
  W.battleSetup = (partyHeroes, foeDefs, stage) => {
    bn.party.forEach((n) => { n.visible = false; }); bn.foes.forEach((e) => scene.remove(e)); bn.party = []; bn.foes = [];
    if(stage) W.setStageLook(stage);
    const zs = (n) => Array.from({length: n}, (_, i) => (i - (n - 1) / 2) * 2.5);
    partyHeroes.forEach((h, i) => { let n = W.heroes.get(h.id); if(!n) n = W.addHero(h, "battle"); if(n.userData.home !== "battle") n.userData.islandPos = n.position.clone(); n.userData.home = "battle"; n.visible = true; const z = zs(partyHeroes.length)[i]; n.position.set(-4 + (i % 2) * .6, 0, z); n.rotation.y = Math.PI / 2; n.userData.home0 = n.position.clone(); n.userData.ai.moving = false; n.userData.base = n.position.clone(); n.rotation.set(0, Math.PI / 2, 0); n.userData.ai.yaw = Math.PI / 2; n.userData.fallen = false; setEmo(n, "n"); bn.party.push(n); });
    foeDefs.forEach((d, i) => { const e = buildEnemy(d); const z = zs(foeDefs.length)[i]; e.position.set(4.2 - (i % 2) * .5, 0, z); e.rotation.y = -Math.PI / 2; e.userData.base = e.position.clone(); e.userData.def = d; scene.add(e); e.userData.battleObj = 1; bn.foes.push(e); });
    return bn;
  };
  W.battleClear = () => { bn.foes.forEach((e) => scene.remove(e)); bn.foes = []; bn.party.forEach((n) => { n.userData.home = "island"; n.userData.fallen = false; n.rotation.set(0, 0, 0); n.scale.setScalar(1); n.visible = false; if(n.userData.islandPos){ n.position.copy(n.userData.islandPos); n.position.y = .7; } }); bn.party = []; };
  W.bn = bn;
  W.setVisibleBattle = (on) => { bn.foes.forEach((e) => e.visible = on); };
  // ---- ポインター ----
  let drag = null, pinch = null; const pts = new Map();
  canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x: e.clientX, y: e.clientY}); drag = {x: e.clientX, y: e.clientY, moved: 0}; if(pts.size === 2){ const [a, b] = [...pts.values()]; pinch = {d: Math.hypot(a.x - b.x, a.y - b.y), gd: cam.goal.d}; } });
  canvas.addEventListener("pointermove", (e) => {
    if(!pts.has(e.pointerId)) return; pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if(pts.size === 2 && pinch){ const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); cam.goal.d = clamp(pinch.gd * pinch.d / Math.max(10, d), 4, 30); if(drag) drag.moved = 99; return; }
    if(!drag || W.mode === "battle") return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
    if(W.mode === "island" || W.mode === "maker"){ cam.goal.az -= dx * .006; cam.goal.el = clamp(cam.goal.el + dy * .004, .12, 1.3); }
  });
  const up = (e) => { pts.delete(e.pointerId); if(pts.size < 2) pinch = null; if(drag && drag.moved < 8 && W.onTap) W.onTap(e.clientX, e.clientY); if(!pts.size) drag = null; };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", (e) => { if(W.mode === "battle") return; e.preventDefault(); cam.goal.d = clamp(cam.goal.d * (1 + Math.sign(e.deltaY) * .1), 4, 30); }, {passive: false});
  // ---- ループ ----
  const v3 = new T.Vector3(); let last = performance.now(), run = true;
  W.stop = () => { run = false; };
  function frame(now){
    if(!run) return; requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now; W.t += dt;
    W.heroes.forEach((n) => { if(!n.visible) return; const u = n.userData, ai = u.ai;
      if(W.mode === "island" && u.home === "island"){
        if(ai.moving){ const dx = ai.tx - n.position.x, dz = ai.tz - n.position.z, d = Math.hypot(dx, dz); if(d < .15){ ai.moving = false; ai.wait = 1.5 + Math.random() * 4; } else { const sp = ai.speed * dt; n.position.x += dx / d * sp; n.position.z += dz / d * sp; ai.yaw = Math.atan2(dx, dz); } }
        else if(!ai.talk){ ai.wait -= dt; if(ai.wait <= 0){ const a = Math.random() * 6.28, r = 2.2 + Math.random() * 9; ai.tx = Math.cos(a) * r; ai.tz = Math.sin(a) * r; ai.moving = true; } }
        let dy = n.rotation.y; let diff = ((ai.yaw - dy + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; n.rotation.y += diff * Math.min(1, dt * 8);
      }
      const walking = ai.moving && W.mode === "island", ph = W.t * 9 + (u.hid ? u.hid.length : 0);
      u.legs[0].rotation.x = walking ? Math.sin(ph) * .7 : 0; u.legs[1].rotation.x = walking ? -Math.sin(ph) * .7 : 0;
      u.arms[0].rotation.x = walking ? -Math.sin(ph) * .6 : Math.sin(W.t * 2 + 1) * .05; u.arms[1].rotation.x = walking ? Math.sin(ph) * .6 : Math.sin(W.t * 2) * .05;
      if(ai.hop > 0){ ai.hop = Math.max(0, ai.hop - dt * 2.2); n.position.y = (u.home === "island" ? .7 : 0) + Math.sin((1 - ai.hop) * Math.PI) * .6; } else if(u.home === "island" && W.mode === "island") n.position.y = .7 + (walking ? Math.abs(Math.sin(ph)) * .06 : 0);
      u.head.rotation.z = Math.sin(W.t * 1.6 + n.position.x) * .03; u.g.scale.y = u.sc * (1 + Math.sin(W.t * 2.2 + n.position.z) * .012);
      if(ai.talk > 0){ ai.talk -= dt; const open = Math.floor(W.t * 7) % 2 ? 1 : 0; const want = "t" + open; if(u._tm !== want){ u._tm = want; setEmo(n, u.keepEmo || "n", open ? 1 : 0); } if(ai.talk <= 0){ u._tm = ""; setEmo(n, u.keepEmo || "n"); } }
    });
    bn.foes.forEach((e, i) => { if(e.userData.dead) return; e.userData.g.position.y = Math.sin(W.t * 2.4 + i * 1.7) * .08; e.userData.g.scale.set(e.userData.sc * (1 + Math.sin(W.t * 3 + i) * .02), e.userData.sc * (1 - Math.sin(W.t * 3 + i) * .02), e.userData.sc); });
    for(let i = W.tweens.length - 1; i >= 0; i--){ const tw = W.tweens[i]; tw.t += dt; const k = Math.min(1, tw.t / tw.d); try{ tw.fn(k, dt); }catch(_e){} if(k >= 1){ W.tweens.splice(i, 1); tw.res(); } }
    for(let i = W.fx.length - 1; i >= 0; i--){ const f = W.fx[i]; f.age += dt; f.vy -= 6 * dt; f.s.position.x += f.vx * dt; f.s.position.y += f.vy * dt; f.s.position.z += f.vz * dt; f.s.material.opacity = Math.max(0, 1 - f.age / f.life); if(f.age >= f.life){ scene.remove(f.s); f.s.material.dispose(); W.fx.splice(i, 1); } }
    clouds.children.forEach((c) => { c.position.x += c.userData.v * dt; if(c.position.x > 70) c.position.x = -70; });
    if(W.mode === "island"){ water.scale.y = 1 + Math.sin(W.t * 2) * .05; if(cam.follow){ cam.goal.tx = cam.follow.position.x; cam.goal.ty = 1.3; cam.goal.tz = cam.follow.position.z; } else if(!drag) cam.goal.az += dt * .02; }
    if(W.mode === "maker"){ const hn = W.heroes.get("__maker"); if(hn) hn.rotation.y = cam.az + Math.sin(performance.now() / 900) * .25; }
    applyCam(Math.min(1, dt * 6));
    if(W.mode === "battle"){ camera.position.x += Math.sin(W.t * .5) * .3; }
    if(W.onTick) W.onTick(dt);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  W.resize(); window.addEventListener("resize", W.resize); W.setMode("island");
  return W;
}
export {T};
