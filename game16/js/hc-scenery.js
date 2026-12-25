// ===== ヒーローコレクションRPG：しまの 季節の かざり（3D）=====
//  クリスマス・年末・お正月・冬・春・夏・秋。すべて プログラムで つくった オリジナルの かたち。
import * as T from "../../dream-frontier/vendor/three/build/three.module.min.js";
import {rngOf} from "./hc-data.js";

const toon = (c, o) => new T.MeshToonMaterial(Object.assign({color: c}, o || {}));
const glow = (c, o) => new T.MeshBasicMaterial(Object.assign({color: c}, o || {}));
const mesh = (g, m, x, y, z, sx, sy, sz) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if(sx !== undefined) o.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); o.castShadow = true; return o; };
const small = (o) => { o.castShadow = false; return o; };
const Y = .74;   // ひろば（石だたみ）の 高さ
const G = .65;   // 草の 高さ

// 季節ごとの 色と 光
export const LOOK = {
  xmas:    {sky: 0x34467e, sea: 0x2a5a9c, grass: 0xeaf3fb, sand: 0xdde7f2, tree: [0x2f8a4a, 0x2a7c44, 0x358f50], cap: true,  flowers: false, hemi: [0xc4d4ff, 0x4a5078, 1.0], sun: [0xd4deff, 1.1]},
  yearend: {sky: 0x5a5a94, sea: 0x2f62a0, grass: 0xe9f0f7, sand: 0xdde5ee, tree: [0x3f7a58, 0x396f50, 0x467f5e], cap: true,  flowers: false, hemi: [0xdcd4ff, 0x605478, .98], sun: [0xffd4a8, 1.15]},
  newyear: {sky: 0xffcfa6, sea: 0x6aaed8, grass: 0xf4f7fa, sand: 0xe8eef4, tree: [0x4f9a62, 0x478a58, 0x58a86c], cap: true,  flowers: false, hemi: [0xfff0e0, 0x8a7060, 1.0], sun: [0xffc48a, 1.55]},
  winter:  {sky: 0xcde2f4, sea: 0x579ed0, grass: 0xeef5fc, sand: 0xe0e9f3, tree: [0x5a9a78, 0x528c6c, 0x62a682], cap: true,  flowers: false, hemi: [0xeaf4ff, 0x7a8294, 1.0], sun: [0xf0f6ff, 1.3]},
  spring:  {sky: 0xc4e6ff, sea: 0x45ace8, grass: 0x96df6e, sand: 0xf4dea4, tree: [0xffb8d4, 0xffa8c8, 0xffc8de], cap: false, flowers: true,  hemi: [0xf4f8ff, 0x8a7a5a, .98], sun: [0xfff2d8, 1.5]},
  summer:  {sky: 0x78ccff, sea: 0x2f9ee4, grass: 0x72d150, sand: 0xf6da92, tree: [0x2fae48, 0x3cbc54, 0x27993f], cap: false, flowers: true,  hemi: [0xeaf6ff, 0x8a7a5a, 1.02], sun: [0xfff4d0, 1.75]},
  autumn:  {sky: 0xffd8ac, sea: 0x4698cc, grass: 0xc4c96e, sand: 0xeed092, tree: [0xf08a30, 0xe2533a, 0xf2bc3c], cap: false, flowers: false, hemi: [0xfff0dc, 0x8a6a50, .96], sun: [0xffd090, 1.45]}
};

// ---------- ふってくる もの（雪・花びら・落ち葉）----------
function shapeTex(kind){
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#fff";
  if(kind === "snow"){ const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.6, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  else if(kind === "petal"){ x.beginPath(); x.moveTo(32, 6); x.bezierCurveTo(58, 16, 56, 46, 36, 56); x.lineTo(32, 48); x.lineTo(28, 56); x.bezierCurveTo(8, 46, 6, 16, 32, 6); x.fill(); }
  else { x.beginPath(); x.moveTo(32, 4); x.quadraticCurveTo(58, 22, 48, 44); x.quadraticCurveTo(40, 56, 32, 60); x.quadraticCurveTo(24, 56, 16, 44); x.quadraticCurveTo(6, 22, 32, 4); x.fill(); x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 3; x.beginPath(); x.moveTo(32, 10); x.lineTo(32, 56); x.stroke(); }
  return new T.CanvasTexture(c);
}
function falling(kind, n, size, colors, speed, drift){
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), ph = new Float32Array(n), rnd = rngOf(4321 + n);
  for(let i = 0; i < n; i++){ pos[i * 3] = (rnd() - .5) * 34; pos[i * 3 + 1] = .7 + rnd() * 11; pos[i * 3 + 2] = (rnd() - .5) * 30; ph[i] = rnd() * 6.28; const c = new T.Color(colors[i % colors.length]); col.set([c.r, c.g, c.b], i * 3); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("color", new T.BufferAttribute(col, 3));
  const p = new T.Points(g, new T.PointsMaterial({map: shapeTex(kind), size, vertexColors: true, transparent: true, depthWrite: false, alphaTest: .25}));
  p.frustumCulled = false;
  p.userData.update = (dt, t) => {
    const a = g.attributes.position.array;
    for(let i = 0; i < n; i++){
      a[i * 3 + 1] -= speed * dt * (.7 + (i % 5) * .12); a[i * 3] += Math.sin(t * .8 + ph[i]) * drift * dt; a[i * 3 + 2] += Math.cos(t * .6 + ph[i]) * drift * .5 * dt;
      if(a[i * 3 + 1] < .7){ a[i * 3 + 1] = 11 + (i % 7) * .3; a[i * 3] = ((a[i * 3] + 17 + 34) % 34) - 17; }
    }
    g.attributes.position.needsUpdate = true;
  };
  return p;
}

// ---------- 部品 ----------
function snowman(){
  const g = new T.Group(), w = toon(0xffffff);
  g.add(mesh(new T.SphereGeometry(.55, 20, 16), w, 0, .5, 0)); g.add(mesh(new T.SphereGeometry(.38, 20, 16), w, 0, 1.25, 0));
  [-1, 1].forEach((s) => g.add(small(mesh(new T.SphereGeometry(.05, 8, 6), glow(0x222233), s * .12, 1.34, .34))));
  const nose = mesh(new T.ConeGeometry(.06, .26, 8), toon(0xff8a30), 0, 1.24, .46); nose.rotation.x = Math.PI / 2; g.add(nose);
  const sc = mesh(new T.TorusGeometry(.3, .08, 8, 24), toon(0xe8394a), 0, .95, 0); sc.rotation.x = Math.PI / 2; g.add(sc);
  g.add(mesh(new T.CylinderGeometry(.2, .26, .24, 16), toon(0x3a7ae8), 0, 1.66, 0));
  [-1, 1].forEach((s) => { const a = small(mesh(new T.CylinderGeometry(.025, .025, .6, 6), toon(0x7a5030), s * .56, 1.02, 0)); a.rotation.z = -s * 1.0; g.add(a); });
  return g;
}
function xmasTree(anim){
  const g = new T.Group(), leaf = toon(0x23804a), snow = toon(0xffffff);
  g.add(mesh(new T.CylinderGeometry(.24, .3, .6, 10), toon(0x8a5a38), 0, .3, 0));
  const tiers = [[1.55, 1.6, 1.25], [1.22, 1.4, 2.15], [.85, 1.2, 2.95]];
  tiers.forEach(([r, h, y]) => { g.add(mesh(new T.ConeGeometry(r, h, 18), leaf, 0, y, 0)); const rim = small(mesh(new T.TorusGeometry(r * .9, .07, 6, 30), snow, 0, y - h * .43, 0)); rim.rotation.x = Math.PI / 2; g.add(rim); });
  const rnd = rngOf(77), cols = [0xff4a5a, 0xffd84a, 0x4aa8ff, 0xff8ac8], lights = [];
  tiers.forEach(([r, h, y], k) => { for(let i = 0; i < 12 - k * 2; i++){ const a = i / (12 - k * 2) * Math.PI * 2 + k, fy = y - h * .25 + (i % 2) * h * .18, rr = r * (1 - (fy - (y - h / 2)) / h) + .04; g.add(small(mesh(new T.SphereGeometry(.09, 10, 8), toon(cols[(i + k) % 4]), Math.cos(a) * rr, fy, Math.sin(a) * rr))); } });
  for(let i = 0; i < 26; i++){ const t = i / 26, a = t * Math.PI * 9, y = .95 + t * 2.4, r = 1.45 * (1 - t) + .25; const m = glow(0xfff2a0); const b = small(mesh(new T.SphereGeometry(.05, 8, 6), m, Math.cos(a) * r, y, Math.sin(a) * r)); g.add(b); lights.push({m, c: new T.Color(cols[(i + 1) % 4]), ph: rnd() * 6}); }
  const star = mesh(new T.OctahedronGeometry(.32), glow(0xffe45a), 0, 3.78, 0, 1, 1.15, .5); g.add(star);
  anim.push((dt, t) => { star.rotation.y = t * 1.2; for(const l of lights){ const k = (Math.sin(t * 3 + l.ph) + 1) / 2; l.m.color.copy(l.c).lerp(new T.Color(0xffffff), k * .6); } });
  return g;
}
function present(c, ribbon, s){
  const g = new T.Group(); g.add(mesh(new T.BoxGeometry(.5, .42, .5), toon(c), 0, .21, 0)); g.add(small(mesh(new T.BoxGeometry(.52, .44, .09), toon(ribbon), 0, .21, 0))); g.add(small(mesh(new T.BoxGeometry(.09, .44, .52), toon(ribbon), 0, .21, 0)));
  [-1, 1].forEach((k) => { const b = small(mesh(new T.TorusGeometry(.1, .035, 6, 14), toon(ribbon), k * .09, .48, 0)); b.rotation.y = Math.PI / 2; b.rotation.x = k * .5; g.add(b); });
  g.scale.setScalar(s || 1); return g;
}
function lightString(anim, pts, cols){
  const g = new T.Group(), bulbs = [];
  pts.forEach((p, i) => { g.add(mesh(new T.CylinderGeometry(.05, .07, 2.1, 6), toon(0x6a4a3a), p[0], G + 1.05, p[1])); const q = pts[(i + 1) % pts.length];
    for(let k = 1; k <= 8; k++){ const t = k / 9, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, y = G + 2.05 - Math.sin(t * Math.PI) * .45; const m = glow(cols[k % cols.length]); g.add(small(mesh(new T.SphereGeometry(.07, 8, 6), m, x, y, z))); bulbs.push({m, c: new T.Color(cols[(k + i) % cols.length]), ph: k + i}); } });
  anim.push((dt, t) => { for(const b of bulbs){ const on = (Math.floor(t * 2) + b.ph) % 3 !== 0; b.m.color.copy(b.c).multiplyScalar(on ? 1 : .35); } });
  return g;
}
function kadomatsu(){
  const g = new T.Group(), bam = toon(0x4aa860), cut = toon(0xdff5c8);
  g.add(mesh(new T.CylinderGeometry(.34, .4, .42, 18), toon(0xd8b070), 0, .21, 0)); const band = small(mesh(new T.TorusGeometry(.38, .04, 6, 22), toon(0x8a5a38), 0, .3, 0)); band.rotation.x = Math.PI / 2; g.add(band);
  [[0, 1.3, 0], [-.14, 1.0, .12], [.15, .82, .1]].forEach(([x, h, z]) => { g.add(mesh(new T.CylinderGeometry(.1, .1, h, 12), bam, x, .4 + h / 2, z)); const top = small(mesh(new T.CircleGeometry(.11, 14), cut, x, .42 + h, z)); top.rotation.x = -Math.PI / 2 - .55; top.scale.y = 1.3; g.add(top); });
  for(let i = 0; i < 7; i++){ const a = i / 7 * Math.PI * 2; const c = mesh(new T.ConeGeometry(.14, .42, 7), toon(0x2a7a44), Math.cos(a) * .27, .56, Math.sin(a) * .27); c.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); g.add(c); }
  [[-.24, .52, .3], [-.1, .48, .36], [-.3, .44, .26]].forEach(([x, y, z]) => g.add(small(mesh(new T.SphereGeometry(.055, 8, 6), toon(0xd8283a), x, y, z))));
  return g;
}
function lantern(x, z, anim, ph){
  const g = new T.Group(); g.position.set(x, G, z);
  g.add(mesh(new T.CylinderGeometry(.045, .06, 2.0, 6), toon(0x5a3a2a), 0, 1.0, 0)); g.add(small(mesh(new T.BoxGeometry(.5, .06, .06), toon(0x5a3a2a), .22, 1.98, 0)));
  const l = new T.Group(); l.position.set(.42, 1.66, 0); const m = glow(0xff7a50); l.add(small(mesh(new T.SphereGeometry(.22, 14, 12), m, 0, 0, 0, 1, 1.25, 1)));
  [-1, 1].forEach((s) => l.add(small(mesh(new T.CylinderGeometry(.11, .11, .07, 12), toon(0x222222), 0, s * .27, 0)))); g.add(l);
  anim.push((dt, t) => { l.rotation.z = Math.sin(t * 1.6 + ph) * .12; m.color.setHSL(.04, 1, .6 + Math.sin(t * 5 + ph * 2) * .05); });
  return g;
}
function bellTower(anim){
  const g = new T.Group(), wood = toon(0x8a5630), bronze = toon(0x7a9a6a);
  g.add(mesh(new T.BoxGeometry(2.1, .18, 2.1), toon(0xb8b0a4), 0, .09, 0));
  [[-.82, -.82], [.82, -.82], [-.82, .82], [.82, .82]].forEach(([x, z]) => g.add(mesh(new T.CylinderGeometry(.1, .12, 2.2, 10), wood, x, 1.25, z)));
  g.add(mesh(new T.BoxGeometry(2.1, .16, 2.1), wood, 0, 2.38, 0));
  const roof = mesh(new T.ConeGeometry(1.85, .9, 4), toon(0x46505e), 0, 2.9, 0); roof.rotation.y = Math.PI / 4; g.add(roof);
  g.add(mesh(new T.SphereGeometry(.14, 10, 8), toon(0xd8b040), 0, 3.4, 0));
  g.add(mesh(new T.CylinderGeometry(.04, .04, .3, 6), wood, 0, 2.15, 0));
  g.add(mesh(new T.CylinderGeometry(.34, .46, .8, 20), bronze, 0, 1.6, 0)); g.add(mesh(new T.SphereGeometry(.34, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), bronze, 0, 2.0, 0));
  const lip = small(mesh(new T.TorusGeometry(.46, .045, 8, 24), bronze, 0, 1.2, 0)); lip.rotation.x = Math.PI / 2; g.add(lip);
  const striker = new T.Group(); striker.position.set(0, 1.55, 1.12); const log = mesh(new T.CylinderGeometry(.11, .11, .9, 10), toon(0xa86a3a), 0, 0, 0); log.rotation.x = Math.PI / 2; striker.add(log);
  [-.3, .3].forEach((z) => striker.add(small(mesh(new T.CylinderGeometry(.012, .012, .8, 5), toon(0x3a3a3a), 0, .42, z)))); g.add(striker);
  anim.push((dt, t) => { const k = (t % 6) / 6; striker.position.z = 1.12 + (k < .7 ? Math.sin(k / .7 * Math.PI) * .25 : -Math.sin((k - .7) / .3 * Math.PI) * .2); });
  return g;
}
function textTex(text, bg, fg, w, h, px){
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "bold " + px + "px 'Hiragino Maru Gothic ProN','Yu Gothic',sans-serif"; x.fillText(text, w / 2, h / 2 + 2);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function sobaStall(){
  const g = new T.Group(), wood = toon(0xa86a3a);
  g.add(mesh(new T.BoxGeometry(2.0, .85, .8), wood, 0, .43, 0)); g.add(mesh(new T.BoxGeometry(2.1, .08, .95), toon(0xe8d0a0), 0, .9, 0));
  [[-.95, -.35], [.95, -.35]].forEach(([x, z]) => g.add(mesh(new T.CylinderGeometry(.06, .06, 2.1, 8), wood, x, 1.05, z)));
  for(let i = 0; i < 7; i++){ const s = mesh(new T.BoxGeometry(.32, .09, 1.2), toon(i % 2 ? 0xffffff : 0xd8333a), -.96 + i * .32, 2.12, -.05); s.rotation.x = .2; g.add(s); }
  const noren = small(mesh(new T.PlaneGeometry(1.9, .42), new T.MeshBasicMaterial({map: textTex("年越しそば", "#2a3a8a", "#ffffff", 384, 86, 54), side: T.DoubleSide}), 0, 1.77, .52)); g.add(noren);
  [-.55, .05, .65].forEach((x) => { g.add(mesh(new T.CylinderGeometry(.19, .12, .15, 16), toon(0xd8333a), x, 1.02, .18)); g.add(small(mesh(new T.CylinderGeometry(.16, .16, .03, 16), toon(0xc8a060), x, 1.1, .18))); });
  return g;
}
function torii(){
  const g = new T.Group(), red = toon(0xe04a2a), top = toon(0x3a2a2a);
  [-1.35, 1.35].forEach((x) => { g.add(mesh(new T.CylinderGeometry(.17, .2, 3.0, 14), red, x, 1.5, 0)); g.add(mesh(new T.CylinderGeometry(.26, .28, .22, 14), top, x, .11, 0)); });
  g.add(mesh(new T.BoxGeometry(3.3, .2, .26), red, 0, 2.45, 0)); g.add(mesh(new T.BoxGeometry(3.8, .24, .36), red, 0, 3.0, 0)); g.add(mesh(new T.BoxGeometry(4.0, .12, .44), top, 0, 3.18, 0)); g.add(mesh(new T.BoxGeometry(.24, .4, .2), red, 0, 2.72, 0));
  return g;
}
function kagamiMochi(){
  const g = new T.Group();
  g.add(mesh(new T.BoxGeometry(.7, .5, .7), toon(0xfff2d8), 0, .25, 0)); g.add(mesh(new T.BoxGeometry(.9, .1, .9), toon(0xe8c890), 0, .55, 0));
  g.add(mesh(new T.SphereGeometry(.42, 20, 14), toon(0xffffff), 0, .76, 0, 1, .48, 1)); g.add(mesh(new T.SphereGeometry(.3, 20, 14), toon(0xffffff), 0, 1.04, 0, 1, .52, 1));
  g.add(mesh(new T.SphereGeometry(.16, 16, 12), toon(0xff9a2a), 0, 1.3, 0, 1, .86, 1)); const leaf = small(mesh(new T.SphereGeometry(.09, 10, 8), toon(0x3a9a4a), .08, 1.46, 0, 1.4, .25, .7)); leaf.rotation.z = .4; g.add(leaf);
  return g;
}
function kite(anim, i){
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); const cols = ["#e8394a", "#2a6ad8", "#f2b21c", "#2aa860"];
  x.fillStyle = "#fff8ee"; x.fillRect(0, 0, 128, 128); x.fillStyle = cols[i % 4]; x.beginPath(); x.arc(64, 60, 34, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = "bold 42px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(["福", "寿", "春", "空"][i % 4], 64, 62);
  x.strokeStyle = cols[(i + 1) % 4]; x.lineWidth = 10; x.strokeRect(5, 5, 118, 118);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const g = new T.Group(); const body = small(mesh(new T.PlaneGeometry(1.0, 1.15), new T.MeshBasicMaterial({map: tex, side: T.DoubleSide}))); g.add(body);
  const tails = []; [-.3, .3].forEach((dx) => { for(let k = 0; k < 6; k++){ const s = small(mesh(new T.PlaneGeometry(.1, .26), glow(k % 2 ? 0xffffff : 0xe8394a, {side: T.DoubleSide}), dx, -.72 - k * .24, 0)); g.add(s); tails.push({s, k, dx}); } });
  const a0 = i / 4 * Math.PI * 2 + .8, r = 6.5 + (i % 2) * 2.2, y0 = 5.2 + (i % 3) * .9;
  anim.push((dt, t) => { const a = a0 + t * .06; g.position.set(Math.cos(a) * r, y0 + Math.sin(t * 1.3 + i) * .35, Math.sin(a) * r); g.rotation.y = -a + Math.PI / 2 + Math.sin(t + i) * .2; g.rotation.z = Math.sin(t * 1.7 + i) * .12; for(const tl of tails) tl.s.position.x = tl.dx + Math.sin(t * 4 - tl.k * .9 + i) * .05 * (tl.k + 1); });
  return g;
}
function sunSprite(){
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  const g = x.createRadialGradient(128, 128, 30, 128, 128, 126); g.addColorStop(0, "rgba(255,250,220,1)"); g.addColorStop(.3, "rgba(255,190,90,1)"); g.addColorStop(.45, "rgba(255,120,70,.75)"); g.addColorStop(1, "rgba(255,120,70,0)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = "rgba(255,240,200,.55)"; x.lineWidth = 6; for(let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2; x.beginPath(); x.moveTo(128 + Math.cos(a) * 66, 128 + Math.sin(a) * 66); x.lineTo(128 + Math.cos(a) * 122, 128 + Math.sin(a) * 122); x.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({map: t, transparent: true, depthWrite: false, depthTest: false, fog: false})); sp.renderOrder = 5; return sp;
}
function cherryTree(anim, s){
  const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.16, .24, 1.4, 8), toon(0x7a4a34), 0, .7, 0));
  const cols = [0xffb8d4, 0xffa0c4, 0xffd0e2];
  [[0, 1.85, 0, .85], [.62, 1.6, .2, .55], [-.6, 1.65, -.1, .58], [.1, 2.35, -.2, .55], [-.15, 1.7, .55, .5]].forEach(([x, y, z, r], i) => g.add(mesh(new T.SphereGeometry(r, 14, 10), toon(cols[i % 3]), x, y, z)));
  g.scale.setScalar(s || 1); return g;
}
function flowerPatch(n, cols, rnd, r){
  const g = new T.Group(); for(let i = 0; i < n; i++){ const a = rnd() * 6.28, q = Math.sqrt(rnd()) * r, x = Math.cos(a) * q, z = Math.sin(a) * q, h = .25 + rnd() * .2; g.add(small(mesh(new T.CylinderGeometry(.015, .015, h, 5), toon(0x3a9a4a), x, h / 2, z))); g.add(small(mesh(new T.SphereGeometry(.09, 8, 6), toon(cols[i % cols.length]), x, h + .04, z, 1, .7, 1))); }
  return g;
}
function sunflower(){
  const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.04, .05, 1.3, 6), toon(0x3a8a3a), 0, .65, 0));
  [-1, 1].forEach((s) => { const l = mesh(new T.SphereGeometry(.18, 8, 6), toon(0x4aa84a), s * .17, .55 + s * .12, 0, 1.3, .3, .8); l.rotation.z = s * .5; g.add(l); });
  const head = new T.Group(); head.position.set(0, 1.38, .06); g.add(head);
  for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; const p = mesh(new T.SphereGeometry(.12, 8, 6), toon(0xffd020), Math.cos(a) * .27, Math.sin(a) * .27, 0, 1.25, .5, .3); p.rotation.z = a; head.add(p); }
  head.add(mesh(new T.CylinderGeometry(.19, .19, .09, 18), toon(0x6a3a1a), 0, 0, .03)); head.children[head.children.length - 1].rotation.x = Math.PI / 2; head.rotation.x = -.25;
  return g;
}
function parasol(){
  const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.05, .05, 2.2, 8), toon(0xeeeeee), 0, 1.1, 0));
  for(let i = 0; i < 8; i++) g.add(mesh(new T.ConeGeometry(1.25, .55, 4, 1, true, i / 8 * Math.PI * 2, Math.PI / 4), toon(i % 2 ? 0xffffff : 0xff5a6a, {side: T.DoubleSide}), 0, 2.2, 0));
  g.add(mesh(new T.SphereGeometry(.08, 8, 6), toon(0xffd020), 0, 2.52, 0));
  return g;
}
function beachBall(){
  const g = new T.Group(), cols = [0xff5a5a, 0xffffff, 0x3a8ae8, 0xffffff, 0xf2d03c, 0xffffff];
  cols.forEach((c, i) => g.add(mesh(new T.SphereGeometry(.34, 10, 14, i / 6 * Math.PI * 2, Math.PI / 3), toon(c), 0, .34, 0))); return g;
}
function watermelon(){
  const g = new T.Group(); g.add(mesh(new T.SphereGeometry(.34, 18, 14), toon(0x3aa84a), 0, .3, 0, 1.1, .92, 1));
  for(let i = 0; i < 7; i++){ const s = small(mesh(new T.TorusGeometry(.335, .022, 5, 26), toon(0x17592a), 0, .3, 0, 1.1, .92, 1)); s.rotation.y = i / 7 * Math.PI; g.add(s); }
  return g;
}
function windBell(anim, ph){
  const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.045, .06, 2.0, 6), toon(0x8a5a38), 0, 1.0, 0)); g.add(small(mesh(new T.BoxGeometry(.5, .06, .06), toon(0x8a5a38), .22, 1.98, 0)));
  const b = new T.Group(); b.position.set(.42, 1.95, 0); b.add(small(mesh(new T.CylinderGeometry(.006, .006, .22, 4), toon(0x444444), 0, -.11, 0)));
  b.add(small(mesh(new T.SphereGeometry(.18, 14, 10, 0, Math.PI * 2, 0, Math.PI * .62), toon(0x8ae0ff, {transparent: true, opacity: .75, side: T.DoubleSide}), 0, -.34, 0)));
  const paper = small(mesh(new T.PlaneGeometry(.12, .34), glow(0xffd8e8, {side: T.DoubleSide}), 0, -.66, 0)); b.add(paper); g.add(b);
  anim.push((dt, t) => { b.rotation.z = Math.sin(t * 2.1 + ph) * .14; paper.rotation.y = Math.sin(t * 3.3 + ph) * .9; });
  return g;
}
function susuki(rnd){
  const g = new T.Group(); for(let i = 0; i < 9; i++){ const h = .9 + rnd() * .6, a = rnd() * 6.28, tilt = .12 + rnd() * .22; const s = new T.Group(); s.position.set(Math.cos(a) * .14, 0, Math.sin(a) * .14); s.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
    s.add(small(mesh(new T.CylinderGeometry(.012, .018, h, 5), toon(0xb8a45a), 0, h / 2, 0))); s.add(small(mesh(new T.SphereGeometry(.07, 7, 6), toon(0xf2e2b4), 0, h + .14, 0, .7, 2.6, .7))); g.add(s); }
  return g;
}
function dango(){
  const g = new T.Group(); g.add(mesh(new T.BoxGeometry(.8, .45, .6), toon(0xd8a868), 0, .23, 0)); g.add(mesh(new T.BoxGeometry(.95, .08, .75), toon(0xf0d8a8), 0, .49, 0));
  const w = toon(0xfffaf0); [[-.22, .64, 0], [0, .64, .12], [.22, .64, 0], [0, .64, -.12], [-.11, .82, 0], [.11, .82, 0], [0, .99, 0]].forEach(([x, y, z]) => g.add(mesh(new T.SphereGeometry(.12, 14, 10), w, x, y, z)));
  return g;
}
function mushroom(c){
  const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.07, .09, .2, 8), toon(0xfff2dc), 0, .1, 0)); g.add(mesh(new T.SphereGeometry(.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(c), 0, .18, 0, 1, .8, 1)); return g;
}

// ---------- 季節ごとの まとめ ----------
//  かえり値：{group, update(dt,t), obstacles:[{x,z,r}], camObj（カメラに つける もの）}
export function makeScenery(period){
  const group = new T.Group(), anim = [], obstacles = [], rnd = rngOf(2024);
  let camObj = null;
  const put = (o, x, z, y, ry, r) => { o.position.set(x, y === undefined ? G : y, z); if(ry !== undefined) o.rotation.y = ry; group.add(o); if(r) obstacles.push({x, z, r}); return o; };
  const fall = (kind, n, size, cols, speed, drift) => { const p = falling(kind, n, size, cols, speed, drift); group.add(p); anim.push(p.userData.update); };

  if(period === "xmas"){
    put(xmasTree(anim), -3.1, -1.3, Y, 0, 1.75);
    [[-1.9, .1, 0xff4a5a, 0xffe45a], [-1.55, -2.35, 0x3a8ae8, 0xffffff], [-4.4, .05, 0x58c85a, 0xff4a5a], [-3.9, -2.9, 0xf06aa8, 0xffffff], [-2.2, -.1, 0xffd84a, 0xe8394a]].forEach(([x, z, c, rb], i) => put(present(c, rb, .9 + (i % 3) * .15), x, z, Y, i * .9));
    [[5.6, 2.6], [-6.4, 3.8], [2.4, -7.2]].forEach(([x, z], i) => put(snowman(), x, z, G, Math.atan2(-x, -z) + (i - 1) * .2, .75));
    const ps = []; for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2 + .26; ps.push([Math.cos(a) * 7.6, Math.sin(a) * 7.6]); }
    group.add(lightString(anim, ps, [0xff4a5a, 0xffe45a, 0x58e070, 0x4ab8ff])); ps.forEach(([x, z]) => obstacles.push({x, z, r: .3}));
    fall("snow", 520, .17, [0xffffff, 0xe8f4ff], .9, .5);
  }
  if(period === "yearend"){
    put(bellTower(anim), 3.3, -2.5, Y, -.5, 1.55);
    put(sobaStall(), -3.5, 1.9, Y, 2.05, 1.35);
    [[5.6, 1.6], [4.6, 4.2], [-5.6, -2.2], [-2.2, -5.6]].forEach(([x, z]) => put(kadomatsu(), x, z, G, Math.atan2(-x, -z), .55));
    for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2 + .55; const x = Math.cos(a) * 7.4, z = Math.sin(a) * 7.4; group.add(lantern(x, z, anim, i)); obstacles.push({x, z, r: .3}); }
    [[6.2, -5.2], [-6.6, 4.4]].forEach(([x, z]) => put(snowman(), x, z, G, Math.atan2(-x, -z), .75));
    fall("snow", 260, .15, [0xffffff], .75, .4);
  }
  if(period === "newyear"){
    const tr = put(torii(), 0, -5.2, Y, 0); obstacles.push({x: -1.35, z: -5.2, r: .45}, {x: 1.35, z: -5.2, r: .45}); tr.userData.torii = 1;
    put(kagamiMochi(), -3.2, 1.7, Y, .6, .75);
    [[-1.9, -4.4], [1.9, -4.4], [5.4, 2.8], [-5.6, -1.6]].forEach(([x, z]) => put(kadomatsu(), x, z, x * x + z * z < 20 ? Y : G, Math.atan2(-x, -z), .55));
    for(let i = 0; i < 4; i++) group.add(kite(anim, i));
    [[3.2, 2.2], [2.5, 3.1]].forEach(([x, z], i) => { const k = new T.Group(); const top = mesh(new T.ConeGeometry(.32, .3, 16), toon(i ? 0x2a6ad8 : 0xe8394a), 0, .16, 0); top.rotation.x = Math.PI; k.add(top); k.add(mesh(new T.CylinderGeometry(.34, .34, .07, 16), toon(0xffd84a), 0, .34, 0)); k.add(small(mesh(new T.CylinderGeometry(.03, .03, .22, 6), toon(0x6a4a3a), 0, .48, 0))); put(k, x, z, Y); anim.push((dt, t) => { k.rotation.y = t * (9 + i * 3); k.rotation.z = Math.sin(t * 3 + i) * .09; }); });
    const sun = sunSprite(); camObj = sun; camObj.userData.place = (cam) => { const a = cam.aspect || 1.6, h = Math.tan(cam.fov * Math.PI / 360) * 30, tall = a < 1; sun.scale.setScalar(tall ? 5 : 6); sun.position.set(-h * a * (tall ? .6 : .72), h * (tall ? .5 : .58), -30); };   // 左上の 空に 初日の出（ボタンの 下）
    fall("petal", 90, .2, [0xffd84a, 0xffffff, 0xff8a9a], .55, .6);
  }
  if(period === "winter"){
    [[3.4, -2.6], [-4.2, 2.2], [6.4, 3.0], [-3.0, -6.6]].forEach(([x, z], i) => put(snowman(), x, z, x * x + z * z < 20 ? Y : G, Math.atan2(-x, -z) + (i % 2 ? .3 : -.3), .75));
    const k = new T.Group(); k.add(mesh(new T.SphereGeometry(1.45, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xffffff), 0, 0, 0)); k.add(small(mesh(new T.CircleGeometry(.55, 20, 0, Math.PI), glow(0x44557a), 0, .02, 1.46))); k.add(small(mesh(new T.SphereGeometry(.16, 10, 8), glow(0xffc85a), 0, .2, 1.3))); put(k, 5.9, -4.6, G, -.9, 1.75);
    for(let i = 0; i < 18; i++){ const a = i / 18 * 6.28 + .2, r = 11.2 + rnd() * 1.6; put(small(mesh(new T.SphereGeometry(.7 + rnd() * .5, 14, 8), toon(0xffffff), 0, 0, 0, 1, .35, 1)), Math.cos(a) * r, Math.sin(a) * r, G + .05); }
    fall("snow", 420, .17, [0xffffff, 0xeaf6ff], 1.0, .55);
  }
  if(period === "spring"){
    [[6.2, 3.0], [-6.4, 2.4], [3.0, -6.6], [-4.4, -5.6]].forEach(([x, z], i) => put(cherryTree(anim, .95 + (i % 2) * .15), x, z, G, i, .55));
    [[4.6, -1.8, [0xffe02a]], [-5.2, -1.4, [0xffe02a]], [1.6, 6.2, [0xff6a9a, 0xffffff, 0xc87aff]], [-2.0, 6.6, [0xff5a5a, 0xffb02a]]].forEach(([x, z, c]) => put(flowerPatch(20, c, rnd, 1.1), x, z, G));
    fall("petal", 240, .22, [0xffb0ce, 0xffd4e4, 0xff98bc], .6, .9);
  }
  if(period === "summer"){
    [[6.4, 2.2], [7.0, 3.1], [5.8, 3.4], [-6.6, -1.2], [-7.2, -.2], [2.0, -7.0], [2.9, -6.6]].forEach(([x, z]) => put(sunflower(), x, z, G, Math.atan2(-x, -z), .35));
    put(parasol(), -10.5, 9.2, .36, 0); put(parasol(), 11.0, -8.6, .36, 1.2);
    put(beachBall(), -9.0, 10.0, .36); put(beachBall(), 4.2, 3.6, Y, .8, .4);
    put(watermelon(), -3.4, 2.2, Y, .4, .45); put(watermelon(), -2.7, 2.8, Y, 1.9, .45);
    [[4.4, -2.2], [-4.6, -1.6], [.4, 5.6]].forEach(([x, z], i) => put(windBell(anim, i * 2), x, z, G, i * 1.7, .3));
  }
  if(period === "autumn"){
    put(dango(), -3.3, 1.6, Y, 2.0, .7);
    [[-4.5, 2.0], [-3.8, 2.9], [5.4, -3.4], [6.2, -2.8], [-6.0, -3.6], [1.2, -7.2]].forEach(([x, z]) => put(susuki(rnd), x, z, x * x + z * z < 20 ? Y : G));
    [[4.2, 3.4], [-6.2, 3.0], [2.6, -5.8], [-2.6, -6.2], [7.4, .6]].forEach(([x, z], i) => { for(let k = 0; k < 4; k++) put(small(mesh(new T.SphereGeometry(.3 + rnd() * .2, 10, 6), toon([0xf08a30, 0xe2533a, 0xf2bc3c, 0xc86a2a][(i + k) % 4]), 0, 0, 0, 1, .28, 1)), x + (rnd() - .5) * .7, z + (rnd() - .5) * .7, G + .02 + k * .02); });
    [[3.8, -3.2], [4.4, -2.7], [-4.8, 4.0], [-4.3, 4.5], [6.6, 4.4], [.8, 6.4]].forEach(([x, z], i) => put(mushroom(i % 2 ? 0xc8752a : 0xe05a4a), x, z, G, i));
    fall("leaf", 170, .26, [0xf08a30, 0xe2533a, 0xf2bc3c], .75, 1.1);
  }
  return {group, camObj, obstacles, update(dt, t){ for(const f of anim) f(dt, t); }};
}

// クリスマスの サンタぼうし（ヒーローの 頭に つける）
export function santaHat(){
  const g = new T.Group(), red = toon(0xe8394a), white = toon(0xffffff);
  const brim = small(mesh(new T.TorusGeometry(.33, .075, 10, 28), white, 0, .42, 0)); brim.rotation.x = Math.PI / 2; g.add(brim);
  const cone = mesh(new T.ConeGeometry(.33, .52, 24), red, 0, .68, -.02); cone.rotation.x = -.18; g.add(cone);
  g.add(small(mesh(new T.SphereGeometry(.09, 12, 10), white, 0, .95, -.1)));
  return g;
}
