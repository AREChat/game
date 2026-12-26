// ===== ヒーローコレクションRPG：3D（three.js）=====
// ・かわいい 3頭身の ヒーロー（顔は えがいた テクスチャ）、うかぶ しま、バトルの ぶたい。 すべて プログラムで つくった オリジナルの かたち。
import * as T from "../../dream-frontier/vendor/three/build/three.module.min.js";
import {SKINS, HAIRC, CLOTHC, HAIRS, EYES, rngOf} from "./hc-data.js";
import {makeScenery, santaHat, LOOK} from "./hc-scenery.js";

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
  [-1, 1].forEach((sx) => { const px = cx + sx * gap; x.beginPath(); if(emo === "a"){ x.moveTo(px - sx * 26, by + 12); x.lineTo(px + sx * 22, by - 8); } else if(emo === "s"){ x.moveTo(px - sx * 24, by - 8); x.lineTo(px + sx * 22, by + 10); } else { x.moveTo(px - 22, by + 2); x.quadraticCurveTo(px, by - 7, px + 22, by + 2); } x.stroke(); });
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
  if(ac === 6){ const nk = mesh(new T.TorusGeometry(.26, .08, 10, 20), toon(0xff5a5a), 0, 1.12, 0, 1, 1, 1); nk.rotation.x = Math.PI / 2; g.add(nk); }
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

// ---------- てき（2026-12-26：こわく 見えない ように 作りなおし。 かわいい／かっこいい だけ。虫・気持ち悪い ものは 出さない）----------
//  かおは 目玉を とび出させず、体に そって 絵で はる（よこから 見ても ぎょろ目に ならない）
const MONF = {};
function monFace(style){
  if(MONF[style]) return MONF[style];
  const c = document.createElement("canvas"); c.width = c.height = FACE; const x = c.getContext("2d");
  const cx = FACE / 2, ey = FACE * .45, gap = FACE * .17, er = FACE * .072, ink = "#2a2038";
  x.lineCap = "round"; x.lineJoin = "round";
  const dot = (px, py, rx, ry, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); x.fill(); };
  const line = (col, w) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); };
  const big = (sx, lash) => { const px = cx + sx * gap; dot(px, ey, er, er * 1.32, ink); dot(px - er * .32, ey - er * .55, er * .44, er * .44, "#fff"); dot(px + er * .34, ey + er * .52, er * .19, er * .19, "#fff");
    if(lash){ line(ink, 6); x.moveTo(px + sx * er * .7, ey - er * .9); x.lineTo(px + sx * er * 1.45, ey - er * 1.35); x.moveTo(px + sx * er * .95, ey - er * .45); x.lineTo(px + sx * er * 1.7, ey - er * .6); x.stroke(); } };
  const happy = (sx) => { const px = cx + sx * gap; line(ink, 11); x.arc(px, ey + er * .55, er * 1.05, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); };
  const cool = (sx) => { const px = cx + sx * gap; dot(px, ey + 3, er * .98, er * 1.16, ink); x.globalCompositeOperation = "destination-out"; x.beginPath(); x.moveTo(px - er * 1.5, ey - er * 2); x.lineTo(px + er * 1.5, ey - er * 2); x.lineTo(px + er * 1.5, ey - er * (sx < 0 ? .35 : .85)); x.lineTo(px - er * 1.5, ey - er * (sx < 0 ? .85 : .35)); x.closePath(); x.fill(); x.globalCompositeOperation = "source-over";
    dot(px - er * .3, ey, er * .34, er * .34, "#fff"); line(ink, 11); x.moveTo(px - sx * er * 1.05, ey - er * 1.05); x.lineTo(px + sx * er * 1.15, ey - er * 1.55); x.stroke(); };
  const spooky = (sx) => { const px = cx + sx * gap; dot(px, ey, er * 1.28, er * 1.55, "#ffffff"); dot(px - sx * er * .1, ey + er * .15, er * .82, er * 1.02, ink); dot(px - er * .38, ey - er * .35, er * .34, er * .34, "#fff"); };   // おばけ（まるい ひとみの かわいい 目）
  const blush = (a) => [-1, 1].forEach((sx) => dot(cx + sx * gap * 1.52, ey + er * 1.55, er * .8, er * .46, "rgba(255,110,150," + (a || .55) + ")"));
  const my = ey + er * 1.75;
  const catm = () => { line(ink, 6); x.arc(cx - 11, my - 3, 11, .05 * Math.PI, .95 * Math.PI); x.stroke(); x.beginPath(); x.arc(cx + 11, my - 3, 11, .05 * Math.PI, .95 * Math.PI); x.stroke(); };
  const smile = () => { line(ink, 7); x.arc(cx, my - 14, 22, .2 * Math.PI, .8 * Math.PI); x.stroke(); };
  const open = () => { x.fillStyle = "#b8405a"; x.beginPath(); x.moveTo(cx - 20, my - 8); x.quadraticCurveTo(cx, my + 32, cx + 20, my - 8); x.closePath(); x.fill(); dot(cx, my + 8, 10, 5, "#ff9ab0"); };
  const smirk = () => { line(ink, 7); x.moveTo(cx - 16, my); x.quadraticCurveTo(cx + 4, my + 14, cx + 24, my - 6); x.stroke(); };
  if(style === "cute"){ big(-1); big(1); blush(); catm(); }
  else if(style === "sweet"){ big(-1); big(1); blush(); smile(); }
  else if(style === "happy"){ happy(-1); happy(1); blush(.62); open(); }
  else if(style === "cool"){ cool(-1); cool(1); blush(.3); smirk(); }
  else if(style === "lady"){ big(-1, true); big(1, true); blush(); smile(); }
  else if(style === "ghost"){ spooky(-1); spooky(1); blush(.6); dot(cx, my + 2, 9, 8, ink); }
  else if(style === "penguin" || style === "penguinCool"){ [-1, 1].forEach((sx) => dot(cx + sx * gap * .86, ey + er * .2, er * 2.05, er * 2.3, "#f6f9ff")); dot(cx, ey + er * 1.7, gap * 1.25, er * 1.6, "#f6f9ff");
    if(style === "penguin"){ big(-1); big(1); } else { cool(-1); cool(1); } blush(); }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; return (MONF[style] = tex);
}
// ロボットの 画面の かお（水色に ひかる）
function robotFace(big){
  const key = big ? "botB" : "bot"; if(MONF[key]) return MONF[key];
  const c = document.createElement("canvas"); c.width = c.height = FACE; const x = c.getContext("2d");
  x.fillStyle = "#16223e"; x.beginPath(); if(x.roundRect) x.roundRect(8, 40, FACE - 16, FACE - 80, 44); else x.rect(8, 40, FACE - 16, FACE - 80); x.fill();
  x.shadowColor = "#6ff4ff"; x.shadowBlur = 16; x.fillStyle = "#8ff8ff"; x.strokeStyle = "#8ff8ff"; x.lineCap = "round";
  [-1, 1].forEach((sx) => { x.beginPath(); if(x.roundRect) x.roundRect(FACE / 2 + sx * 52 - 18, 90, 36, big ? 40 : 52, 17); else x.rect(FACE / 2 + sx * 52 - 18, 90, 36, 48); x.fill(); });
  if(big){ x.lineWidth = 9; [-1, 1].forEach((sx) => { x.beginPath(); x.moveTo(FACE / 2 + sx * 76, 72); x.lineTo(FACE / 2 + sx * 28, 84); x.stroke(); }); }
  x.lineWidth = 9; x.beginPath(); x.arc(FACE / 2, 150, 24, .18 * Math.PI, .82 * Math.PI); x.stroke();
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; return (MONF[key] = tex);
}
const decalMat = (map) => new T.MeshBasicMaterial({map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4});
const noShadow = (o) => { o.castShadow = false; return o; };
// まるい 体に そった かお（th0〜th0+thl の 高さに はる）
const faceOn = (r, style, x, y, z, sx, sy, sz, th0, thl) => noShadow(mesh(new T.SphereGeometry(r * 1.014, 32, 24, Math.PI * .5 - .8, 1.6, Math.PI * (th0 === undefined ? .2 : th0), Math.PI * (thl || .6)), decalMat(monFace(style)), x, y, z, sx, sy, sz));
// 角の まるい はこ
function roundBox(w, h, d, r){
  const b = r * .6, ww = w - 2 * b, hh = h - 2 * b, s = new T.Shape(), x0 = -ww / 2, y0 = -hh / 2;
  s.moveTo(x0 + r, y0); s.lineTo(x0 + ww - r, y0); s.quadraticCurveTo(x0 + ww, y0, x0 + ww, y0 + r); s.lineTo(x0 + ww, y0 + hh - r); s.quadraticCurveTo(x0 + ww, y0 + hh, x0 + ww - r, y0 + hh);
  s.lineTo(x0 + r, y0 + hh); s.quadraticCurveTo(x0, y0 + hh, x0, y0 + hh - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  const g = new T.ExtrudeGeometry(s, {depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6}); g.translate(0, 0, -(d - 2 * b) / 2); return g;
}
function crown(g, y, s, z){ const gm = toon(0xffd84a), c = new T.Group(); c.position.set(0, y, z || 0); c.scale.setScalar(s || 1); g.add(c);
  c.add(mesh(new T.CylinderGeometry(.34, .3, .16, 24, 1, true), toon(0xffd84a, {side: T.DoubleSide}), 0, .08, 0));
  for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; c.add(mesh(new T.ConeGeometry(.08, .22, 12), gm, Math.sin(a) * .29, .26, Math.cos(a) * .29)); c.add(mesh(new T.SphereGeometry(.045, 10, 8), gm, Math.sin(a) * .29, .38, Math.cos(a) * .29)); }
  c.add(mesh(new T.OctahedronGeometry(.08), toon(0x4ad8ff), 0, .09, .34));
}
export function buildEnemy(def){
  const root = new T.Group(), g = new T.Group(); root.add(g);
  const m = toon(def.c), sc = def.s || 1; g.scale.setScalar(sc);
  let bodyTop = 1.5;
  const sh = def.shape, deco = def.deco;
  const feet = (col, y, sx, z) => [-1, 1].forEach((k) => g.add(mesh(new T.SphereGeometry(.17, 14, 10), toon(col), k * (sx || .3), y === undefined ? .09 : y, z === undefined ? .42 : z, 1.15, .55, 1.35)));
  const soft = (hex, f) => new T.Color(hex).lerp(new T.Color(0xffffff), f).getHex();
  const deep = (hex, f) => new T.Color(hex).multiplyScalar(f).getHex();
  if(sh === "blob"){
    g.add(mesh(new T.SphereGeometry(.78, 32, 24), m, 0, .62, 0, 1, .84, 1)); g.add(faceOn(.78, "cute", 0, .62, 0, 1, .84, 1, .14, .56));
    const gl = noShadow(mesh(new T.SphereGeometry(.16, 14, 10), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .6}), -.38, 1.07, .34, 1.25, .62, .5)); gl.rotation.z = .6; g.add(gl);
    feet(deep(def.c, .78), .08, .34, .5);
    if(deco === "sprout"){ g.add(mesh(new T.CylinderGeometry(.025, .03, .2, 8), toon(0x5fae4a), 0, 1.36, 0)); [-1, 1].forEach((k) => { const l = mesh(new T.SphereGeometry(.15, 16, 10), toon(0x8ee06a), k * .14, 1.49, 0, 1, .34, .62); l.rotation.z = k * .45; g.add(l); }); }
    if(deco === "bubbles"){ [[-.86, 1.2, .1, .17], [.82, 1.34, -.1, .12], [.55, 1.62, .1, .09]].forEach((p) => { g.add(noShadow(mesh(new T.SphereGeometry(p[3], 18, 14), toon(0xdffaff, {transparent: true, opacity: .75}), p[0], p[1], p[2]))); g.add(noShadow(mesh(new T.SphereGeometry(p[3] * .22, 8, 6), new T.MeshBasicMaterial({color: 0xffffff}), p[0] - p[3] * .35, p[1] + p[3] * .4, p[2] + p[3] * .85))); }); }
    if(deco === "crown") crown(g, 1.2, 1.05);
    bodyTop = deco === "crown" ? 1.7 : 1.6;
  } else if(sh === "orb"){
    g.add(mesh(new T.SphereGeometry(.72, 32, 24), m, 0, .8, 0)); g.add(faceOn(.72, deco === "snowking" ? "cool" : deco === "winter" ? "happy" : "sweet", 0, .8, 0, 1, 1, 1));
    [-1, 1].forEach((k) => g.add(mesh(new T.SphereGeometry(.19, 14, 10), m, k * .72, .66, .12))); feet(deep(def.c, .8), .1, .3, .4);
    if(deco === "ears"){ [-1, 1].forEach((k) => { g.add(mesh(new T.SphereGeometry(.22, 16, 12), m, k * .46, 1.4, 0, 1, 1, .7)); g.add(noShadow(mesh(new T.SphereGeometry(.12, 14, 10), toon(0xfff0f6), k * .46, 1.4, .12, 1, 1, .45))); }); }
    if(deco === "winter" || deco === "snowking"){ const sc2 = mesh(new T.TorusGeometry(.56, .11, 12, 32), toon(deco === "winter" ? 0xff6a6a : 0x3a6ad8), 0, .4, 0); sc2.rotation.x = Math.PI / 2; g.add(sc2); const tail = mesh(roundBox(.2, .42, .1, .05), sc2.material, .34, .2, .55); tail.rotation.z = .18; g.add(tail); }
    if(deco === "winter"){ const hat = toon(0x58a8ff); g.add(mesh(new T.SphereGeometry(.38, 24, 16, 0, Math.PI * 2, 0, Math.PI * .5), hat, 0, 1.38, 0)); const br = mesh(new T.TorusGeometry(.37, .065, 10, 28), toon(0xffffff), 0, 1.39, 0); br.rotation.x = Math.PI / 2; g.add(br); g.add(mesh(new T.SphereGeometry(.12, 14, 10), toon(0xffffff), 0, 1.8, 0)); bodyTop = 2.0; }
    else if(deco === "snowking"){ crown(g, 1.44, 1.1); const cape = mesh(new T.CylinderGeometry(.66, .9, 1.0, 24, 1, true, Math.PI * .6, Math.PI * .8), toon(0x3a6ad8, {side: T.DoubleSide}), 0, .62, -.08); g.add(cape); bodyTop = 2.0; }
    else bodyTop = 1.65;
  } else if(sh === "cube"){
    const metal = toon(def.c), dk = toon(0x5a6680), acc = toon(def.boss ? 0xffd84a : 0x58e0ff);
    g.add(mesh(roundBox(.94, .7, .72, .16), metal, 0, .6, 0)); g.add(mesh(roundBox(.34, .22, .05, .06), acc, 0, .62, .38));
    g.add(mesh(new T.CylinderGeometry(.16, .16, .14, 16), dk, 0, 1.0, 0));
    g.add(mesh(roundBox(1.06, .76, .78, .22), metal, 0, 1.42, 0)); g.add(noShadow(mesh(new T.PlaneGeometry(.92, .92), decalMat(robotFace(!!def.boss)), 0, 1.42, .4)));
    [-1, 1].forEach((k) => { g.add(mesh(new T.SphereGeometry(.14, 16, 12), dk, k * .57, 1.42, 0, .6, 1, 1)); g.add(mesh(new T.CapsuleGeometry(.1, .32, 6, 12), dk, k * .62, .56, .04)); g.add(mesh(new T.SphereGeometry(.15, 16, 12), metal, k * .64, .31, .06)); g.add(mesh(roundBox(.3, .2, .42, .08), dk, k * .24, .11, .05)); g.add(mesh(new T.SphereGeometry(def.boss ? .25 : .16, 16, 12, 0, Math.PI * 2, 0, Math.PI * .6), def.boss ? acc : metal, k * .56, .88, 0)); });
    g.add(mesh(new T.CylinderGeometry(.025, .025, .26, 8), dk, 0, 1.9, 0)); g.add(noShadow(mesh(new T.SphereGeometry(.09, 14, 10), new T.MeshBasicMaterial({color: def.boss ? 0xffe27a : 0x8ff8ff}), 0, 2.08, 0)));
    if(def.boss){ [-1, 1].forEach((k) => { const fin = mesh(new T.ConeGeometry(.12, .42, 4), acc, k * .44, 1.92, 0); fin.rotation.z = -k * .38; g.add(fin); }); }
    bodyTop = 2.25;
  } else if(sh === "mushroom"){
    g.add(mesh(new T.CylinderGeometry(.38, .44, .9, 28), toon(0xfff0d8), 0, .48, 0));
    g.add(noShadow(mesh(new T.CylinderGeometry(.4, .452, .72, 32, 1, true, -.8, 1.6), decalMat(monFace(def.boss ? "cool" : "sweet")), 0, .47, 0)));
    g.add(mesh(new T.SphereGeometry(.9, 36, 18, 0, Math.PI * 2, 0, Math.PI * .5), m, 0, .9, 0, 1, .78, 1));
    const gill = mesh(new T.CircleGeometry(.9, 36), toon(0xffe0c0, {side: T.DoubleSide}), 0, .905, 0); gill.rotation.x = Math.PI / 2; g.add(gill);
    [[.0, 1.0], [-.95, .55], [.95, .55], [Math.PI, .7]].forEach(([a, t]) => { const r = .9, px = Math.sin(a) * Math.sin(t) * r, pz = Math.cos(a) * Math.sin(t) * r, py = .9 + Math.cos(t) * r * .78; const s = mesh(new T.SphereGeometry(.2, 18, 12), toon(0xfff6e6), px * .97, py, pz * .97, 1, .32, 1); s.lookAt(new T.Vector3(px * 3, .9 + (py - .9) * 4.9, pz * 3)); s.rotateX(Math.PI / 2); g.add(s); });
    [-1, 1].forEach((k) => g.add(mesh(new T.SphereGeometry(.14, 14, 10), toon(0xfff0d8), k * .5, .42, .14))); feet(0xe8c8a0, .08, .24, .3);
    if(def.boss){ crown(g, 1.56, 1.05); const cape = mesh(new T.CylinderGeometry(.46, .72, .9, 24, 1, true, Math.PI * .6, Math.PI * .8), toon(0x6a3ab8, {side: T.DoubleSide}), 0, .48, -.04); g.add(cape); bodyTop = 2.15; }
    else bodyTop = 1.75;
  } else if(sh === "cloud"){
    g.add(mesh(new T.SphereGeometry(.62, 32, 24), m, 0, .86, .06));
    [[-.56, .72, -.04, .42], [.56, .72, -.04, .42], [-.28, 1.2, -.12, .38], [.3, 1.16, -.14, .34], [0, .62, -.2, .46], [-.82, .6, -.16, .26], [.82, .6, -.16, .26]].forEach((p) => g.add(mesh(new T.SphereGeometry(p[3], 22, 16), m, p[0], p[1], p[2])));
    g.add(faceOn(.62, "happy", 0, .86, .06, 1, 1, 1, .2, .6));
    [0xff8aa8, 0xffe27a, 0x8ee8b0, 0x8ac8ff].forEach((col, i) => { const rb = noShadow(mesh(new T.TorusGeometry(.78 - i * .07, .035, 8, 40, Math.PI), toon(col), 0, 1.22, -.34)); g.add(rb); });
    bodyTop = 2.05;
  } else if(sh === "penguin"){
    g.add(mesh(new T.SphereGeometry(.7, 32, 24), m, 0, .84, 0, 1, 1.14, .95));
    g.add(mesh(new T.SphereGeometry(.5, 28, 20), toon(0xf6f9ff), 0, .6, .26, 1, 1.0, .8));
    g.add(faceOn(.7, def.boss ? "penguinCool" : "penguin", 0, .84, 0, 1, 1.14, .95, .12, .46));
    const beak = mesh(new T.ConeGeometry(.11, .22, 16), toon(0xffa838), 0, 1.11, .69, 1.35, 1, .75); beak.rotation.x = Math.PI / 2; g.add(beak);
    [-1, 1].forEach((k) => { const w = mesh(new T.SphereGeometry(.3, 18, 14), m, k * .7, .74, 0, .34, 1.05, .62); w.rotation.z = k * .45; g.add(w); });
    feet(0xffa838, .09, .26, .42);
    if(def.boss){ const gl = toon(0x1a1a2a); [-1, 1].forEach((k) => { const lens = mesh(roundBox(.3, .19, .05, .07), gl, k * .22, 1.3, .66); lens.rotation.y = k * .32; g.add(lens); const gli = noShadow(mesh(new T.PlaneGeometry(.09, .025), new T.MeshBasicMaterial({color: 0xffffff}), k * .18, 1.33, .72)); gli.rotation.set(0, k * .32, .5); g.add(gli); }); g.add(mesh(new T.BoxGeometry(.16, .03, .03), gl, 0, 1.34, .69));
      const lei = toon(0xffffff); for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2; g.add(mesh(new T.SphereGeometry(.1, 10, 8), toon([0xff6a9a, 0xffe27a, 0xff9a3c][i % 3]), Math.sin(a) * .62, .56 - Math.max(0, Math.cos(a)) * .1, Math.cos(a) * .59, 1, .7, 1)); } void lei; }
    bodyTop = 1.85;
  } else if(sh === "rock"){
    const rg = new T.IcosahedronGeometry(.82, 1); rg.computeVertexNormals();
    g.add(mesh(rg, m, 0, .86, 0, 1.08, .96, 1));
    g.add(mesh(new T.SphereGeometry(.62, 28, 20), toon(soft(def.c, .3)), 0, .92, .34, 1, .86, .82)); g.add(faceOn(.62, "cool", 0, .92, .34, 1, .86, .82, .2, .6));
    const fist = new T.IcosahedronGeometry(.25, 1); fist.computeVertexNormals(); [-1, 1].forEach((k) => g.add(mesh(fist, m, k * 1.02, .52, .22))); feet(deep(def.c, .7), .1, .36, .5);
    const gem = def.boss ? [[0, 1.86, 0, .28, 0x6ae8ff], [-.4, 1.66, .05, .2, 0xc08aff], [.42, 1.68, 0, .2, 0x8ef0c0]] : [[.06, 1.74, 0, .2, 0x6ae8ff], [-.26, 1.6, .1, .13, 0xc08aff]];
    gem.forEach((p, i) => { const o = mesh(new T.OctahedronGeometry(p[3]), toon(p[4]), p[0], p[1], p[2], .7, 1.35, .7); o.rotation.z = (i ? -p[0] : .1) * .7; g.add(o); });
    if(def.boss){ const band = mesh(new T.TorusGeometry(.84, .055, 8, 40), toon(0xffd84a), 0, 1.3, -.02, 1.0, 1.0, 1); band.rotation.x = Math.PI / 2; band.scale.setScalar(.9); g.add(band); }
    bodyTop = def.boss ? 2.3 : 2.0;
  } else if(sh === "ghost"){
    const pts = [[.001, .42], [.46, .2], [.66, .24], [.61, .5], [.57, .82], [.56, 1.1], [.52, 1.34], [.42, 1.55], [.25, 1.68], [.001, 1.74]].map((p) => new T.Vector2(p[0], p[1]));
    const lg = new T.LatheGeometry(pts, 48), pos = lg.attributes.position;
    for(let i = 0; i < pos.count; i++){ const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i); if(py < .3 && Math.hypot(px, pz) > .3) pos.setY(i, py + Math.max(0, Math.sin(Math.atan2(px, pz) * 7)) * .12); }
    lg.computeVertexNormals(); g.add(mesh(lg, toon(def.c, {side: T.DoubleSide}), 0, .06, 0));
    g.add(faceOn(.605, "ghost", 0, 1.08, 0, 1, 1.28, 1, .2, .6));
    [-1, 1].forEach((k) => { const h = mesh(new T.SphereGeometry(.16, 16, 12), m, k * .66, .84, .14, 1.35, .8, .9); h.rotation.z = k * .5; g.add(h); });
    const star = mesh(new T.OctahedronGeometry(.14), toon(0xffe27a), .36, 1.68, .24, 1, 1.25, .5); star.rotation.z = -.35; g.add(star);
    bodyTop = 1.95;
  } else if(sh === "star"){
    const sp = new T.Shape(); for(let i = 0; i < 10; i++){ const r = i % 2 ? .52 : .96, a = Math.PI / 2 + i / 10 * Math.PI * 2; const px = Math.cos(a) * r, py = Math.sin(a) * r; if(i) sp.lineTo(px, py); else sp.moveTo(px, py); } sp.closePath();
    const eg = new T.ExtrudeGeometry(sp, {depth: .24, bevelEnabled: true, bevelThickness: .16, bevelSize: .1, bevelSegments: 5, curveSegments: 8}); eg.translate(0, 0, -.12);
    g.add(mesh(eg, m, 0, 1.08, 0)); g.add(noShadow(mesh(new T.PlaneGeometry(.96, .96), decalMat(monFace("cute")), 0, 1.02, .29)));
    feet(deep(def.c, .82), .1, .36, .14);
    bodyTop = 2.2;
  } else if(sh === "moon"){
    g.add(mesh(new T.SphereGeometry(.76, 36, 28), m, 0, .92, 0)); g.add(faceOn(.76, "lady", 0, .92, 0, 1, 1, 1));
    const cres = new T.Shape(); cres.absarc(0, 0, .42, -Math.PI * .62, Math.PI * .62, false); cres.absarc(-.2, 0, .37, Math.PI * .5, -Math.PI * .5, true);
    const cg = new T.ExtrudeGeometry(cres, {depth: .1, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 3, curveSegments: 20}); const cr = mesh(cg, toon(0x8a7ae8), .06, 2.02, -.05); cr.rotation.z = Math.PI * .38; g.add(cr);
    [[-1.04, 1.42, .1, .2], [1.05, .72, .15, .15]].forEach((p) => { const s = mesh(new T.OctahedronGeometry(p[3]), toon(0xfff6c0), p[0], p[1], p[2], 1, 1.3, .55); g.add(s); });
    const cape = mesh(new T.CylinderGeometry(.6, .94, 1.0, 24, 1, true, Math.PI * .6, Math.PI * .8), toon(0x5a48b8, {side: T.DoubleSide}), 0, .62, -.1); g.add(cape);
    feet(0xf0d888, .1, .3, .4);
    bodyTop = 2.45;
  } else if(sh === "dragon"){
    const belly = toon(0xfff0d0), horn = toon(0xfff2b8);
    g.add(mesh(new T.SphereGeometry(.56, 28, 20), m, 0, .62, -.04, 1, 1.06, 1)); g.add(mesh(new T.SphereGeometry(.4, 24, 18), belly, 0, .56, .3, .95, 1.05, .72));
    g.add(mesh(new T.SphereGeometry(.6, 32, 24), m, 0, 1.46, .1)); g.add(faceOn(.6, "sweet", 0, 1.46, .1, 1, 1, 1, .2, .58));
    [-1, 1].forEach((k) => { const h = mesh(new T.ConeGeometry(.11, .3, 14), horn, k * .3, 2.06, .02); h.rotation.z = -k * .34; g.add(h); g.add(mesh(new T.SphereGeometry(.14, 14, 10), m, k * .6, 1.66, -.02, .5, 1, .8));
      const ws = new T.Shape(); ws.moveTo(0, 0); ws.quadraticCurveTo(.3, .62, .86, .55); ws.quadraticCurveTo(.66, .34, .72, .14); ws.quadraticCurveTo(.5, .2, .46, -.04); ws.quadraticCurveTo(.26, .06, 0, -.16); ws.closePath();
      const w = mesh(new T.ShapeGeometry(ws, 12), toon(0xffc0d4, {side: T.DoubleSide}), k * .4, .92, -.34); if(k < 0) w.rotation.y = Math.PI; g.add(w);
      g.add(mesh(new T.SphereGeometry(.14, 14, 10), m, k * .5, .66, .3, .8, 1.2, .8)); });
    const tail = mesh(new T.ConeGeometry(.2, .86, 18), m, 0, .3, -.78); tail.rotation.x = -Math.PI * .56; g.add(tail); g.add(mesh(new T.OctahedronGeometry(.12), horn, 0, .39, -1.22, .7, 1.1, 1.1));
    feet(0xffc0a8, .09, .3, .34);
    bodyTop = 2.3;
  } else if(sh === "king"){
    const gold = toon(0xffd84a);
    g.add(mesh(new T.SphereGeometry(.76, 36, 28), m, 0, 1.0, 0, 1, 1.12, .96)); g.add(faceOn(.76, "cool", 0, 1.0, 0, 1, 1.12, .96, .13, .56));
    g.add(mesh(new T.CylinderGeometry(.74, 1.08, 1.5, 32, 1, true, Math.PI * .56, Math.PI * .88), toon(0x3c1a7a, {side: T.DoubleSide}), 0, .9, -.1));
    g.add(mesh(new T.CylinderGeometry(1.09, 1.11, .08, 32, 1, true, Math.PI * .56, Math.PI * .88), toon(0xffd84a, {side: T.DoubleSide}), 0, .18, -.1));
    [-1, 1].forEach((k) => { const pad = mesh(new T.SphereGeometry(.26, 20, 14, 0, Math.PI * 2, 0, Math.PI * .55), gold, k * .68, 1.3, 0); pad.rotation.z = -k * .55; g.add(pad); g.add(mesh(new T.SphereGeometry(.17, 16, 12), toon(0xffffff), k * .84, .76, .3)); });
    const em = mesh(new T.OctahedronGeometry(.16), toon(0x6ae8ff), 0, .56, .72, 1, 1.25, .45); g.add(em); const ring = mesh(new T.TorusGeometry(.19, .025, 8, 28), gold, 0, .56, .71, 1, 1.2, 1); g.add(ring);
    crown(g, 1.82, 1.25); feet(0x5a2a9a, .1, .36, .42);
    bodyTop = 2.45;
  } else { g.add(mesh(new T.SphereGeometry(.7, 28, 20), m, 0, .7, 0)); g.add(faceOn(.7, "cute", 0, .7, 0, 1, 1, 1)); }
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
  const hemi = new T.HemisphereLight(0xeaf6ff, 0x8a7a5a, .95); scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff2d8, 1.5); sun.position.set(14, 22, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 70}); sun.shadow.bias = -.0006; scene.add(sun);
  scene.add(camera);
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
  const crowns = [], caps = [], flowersG = new T.Group(); island.add(flowersG);   // 季節で 色を かえる
  for(let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2, r = 12.4 + rnd() * .8; const tr = new T.Group(); tr.position.set(Math.cos(a) * r, .65, Math.sin(a) * r); tr.add(mesh(new T.CylinderGeometry(.18, .26, 1.1, 8), toon(0x8a5a38), 0, .55, 0)); const fc = [0x4cba5a, 0x58c860, 0x3caa56][i % 3]; const c1 = mesh(new T.SphereGeometry(.85, 14, 10), toon(fc), 0, 1.6, 0), c2 = mesh(new T.SphereGeometry(.6, 12, 8), toon(fc), .3, 2.2, .1); tr.add(c1); tr.add(c2); crowns.push({a: c1, b: c2, i}); [[c1, .87], [c2, .62]].forEach(([c, r]) => { const cap = mesh(new T.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI * .34), toon(0xffffff), c.position.x, c.position.y + .02, c.position.z); cap.visible = false; tr.add(cap); caps.push(cap); }); tr.scale.setScalar(.8 + rnd() * .6); island.add(tr); }
  for(let i = 0; i < 60; i++){ const a = rnd() * 6.28, r = 4.6 + rnd() * 8; const f = mesh(new T.SphereGeometry(.09, 8, 6), toon([0xff7aa8, 0xffe27a, 0xffffff, 0xb08aff][i % 4]), Math.cos(a) * r, .7, Math.sin(a) * r); f.castShadow = false; flowersG.add(f); }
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
  // ---- 季節（景色・光・空の色）----
  const obst = {base: [{x: 0, z: 0, r: 1.5}], houses: [], season: []};
  let scenery = null, look = null;
  const light = (l) => { const d = {hemi: [0xeaf6ff, 0x8a7a5a, .95], sun: [0xfff2d8, 1.5]}; const v = l || d; hemi.color.set(v.hemi[0]); hemi.groundColor.set(v.hemi[1]); hemi.intensity = v.hemi[2]; sun.color.set(v.sun[0]); sun.intensity = v.sun[1]; };
  const skyNow = () => (look ? look.sky : 0x9fdcff);
  const hat = (n) => { const u = n.userData; if(u.hat){ u.head.remove(u.hat); u.hat = null; } if(W.period === "xmas" && u.home !== "maker" && ![3, 5].includes((u.look.acc || 0) % 7)){ u.hat = santaHat(); u.head.add(u.hat); } };
  W.setSeason = (period) => {
    if(scenery){ island.remove(scenery.group); if(scenery.camObj) camera.remove(scenery.camObj); }
    W.period = period; look = LOOK[period] || null; scenery = makeScenery(period); island.add(scenery.group); obst.season = scenery.obstacles;
    if(scenery.camObj){ camera.add(scenery.camObj); scenery.camObj.userData.place(camera); }
    if(look){
      sea.material.color.set(look.sea); grass.material.color.set(look.grass); sand.material.color.set(look.sand); flowersG.visible = look.flowers;
      crowns.forEach(({a, b, i}) => { a.material.color.set(look.tree[i % 3]); b.material.color.set(look.tree[i % 3]); }); caps.forEach((c) => { c.visible = look.cap; });
    }
    W.heroes.forEach(hat);
    W.setMode(W.mode);
  };
  W.setMode = (mode) => {
    W.mode = mode; if(W.resize) W.resize(); island.visible = mode === "island"; battle.visible = mode === "battle"; maker.visible = mode === "maker";
    if(scenery && scenery.camObj) scenery.camObj.visible = mode === "island";
    light(mode === "island" && look ? look : null);
    W.heroes.forEach((n) => { n.visible = (n.userData.home === mode) || (n.userData.home === "island" && mode === "island"); });
    if(mode === "island"){ Object.assign(cam.goal, {az: cam.az, el: .72, d: 19, tx: 0, ty: 1, tz: 0}); scene.background.set(skyNow()); scene.fog.color.set(skyNow()); }
    if(mode === "battle"){ const bd = (canvas.clientWidth || 800) / (canvas.clientHeight || 600) < .8 ? 20 : 14; Object.assign(cam.goal, {az: .5, el: .3, d: bd, tx: 0, ty: 1.2, tz: 0}); Object.assign(cam, {az: .5, el: .3, d: bd, tx: 0, ty: 1.2, tz: 0}); }
    if(mode === "maker"){ const my = 1.0; Object.assign(cam.goal, {az: .3, el: .22, d: 6, tx: 0, ty: my, tz: 0}); Object.assign(cam, {az: .3, el: .22, d: 6, tx: 0, ty: my, tz: 0}); scene.background.set(0xbfe8ff); scene.fog.color.set(0xbfe8ff); }
  };
  W.setStageLook = (st) => { bGround.material.color.set(st.c); scene.background.set(st.sky); scene.fog.color.set(st.sky); };
  W.resize = () => { const w = canvas.clientWidth || 800, h = canvas.clientHeight || 600; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < .8 ? 62 : 48; camera.updateProjectionMatrix(); if(scenery && scenery.camObj) scenery.camObj.userData.place(camera); };
  // ---- いえ ----
  W.setHouses = (n) => {
    while(houses.children.length) houses.remove(houses.children[0]);
    obst.houses = [];
    for(let i = 0; i < n; i++){
      const a = i / Math.max(n, 1) * Math.PI * 2 + .3, r = 9.6; obst.houses.push({x: Math.cos(a) * r, z: Math.sin(a) * r, r: 1.45}); const h = new T.Group(); h.position.set(Math.cos(a) * r, .65, Math.sin(a) * r); h.rotation.y = -a + Math.PI / 2;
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
    n.visible = (W.mode === n.userData.home); hat(n); return n;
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
  W.walkTo = (id, x, z) => { const n = W.heroes.get(id); if(!n) return; const ai = n.userData.ai; ai.tx = x; ai.tz = z; ai.moving = true; ai.wait = 0; ai.since = 0; };
  // ふんすい・家・季節の かざりは すりぬけない（まわりを よけて あるく）
  const lists = () => [obst.base, obst.houses, obst.season];
  const blocked = (x, z) => lists().some((l) => l.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + .25));
  const avoid = (n, ai, dt) => { for(const l of lists()) for(const o of l){ const dx = n.position.x - o.x, dz = n.position.z - o.z, d = Math.hypot(dx, dz), R = o.r + .25; if(d >= R) continue; const rx = d > .001 ? dx / d : 1, rz = d > .001 ? dz / d : 0; n.position.x = o.x + rx * R; n.position.z = o.z + rz * R;
    if(ai.moving){ const side = (rx * (ai.tz - n.position.z) - rz * (ai.tx - n.position.x)) >= 0 ? 1 : -1; n.position.x += -rz * side * ai.speed * dt; n.position.z += rx * side * ai.speed * dt; } } };
  W.obstacles = obst;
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
    foeDefs.forEach((d, i) => { const e = buildEnemy(d); const z = zs(foeDefs.length)[i]; e.position.set(4.2 - (i % 2) * .5, 0, z); e.rotation.y = -.2;   /* かおが こちらに 見えるように、すこし 手まえを むく */ e.userData.base = e.position.clone(); e.userData.def = d; scene.add(e); e.userData.battleObj = 1; bn.foes.push(e); });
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
        else if(!ai.talk){ ai.wait -= dt; if(ai.wait <= 0){ for(let k = 0; k < 6; k++){ const a = Math.random() * 6.28, r = 2.2 + Math.random() * 9; ai.tx = Math.cos(a) * r; ai.tz = Math.sin(a) * r; if(!blocked(ai.tx, ai.tz)) break; } ai.moving = true; ai.since = 0; } }
        if(ai.moving){ ai.since = (ai.since || 0) + dt; if(ai.since > 14){ ai.moving = false; ai.wait = 1; } }
        avoid(n, ai, dt);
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
    if(scenery && W.mode === "island") scenery.update(dt, W.t);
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
