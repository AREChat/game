"use strict";
// ===== AREshoot：キャラクター（game16 の かわいい 3頭身ヒーロー・モンスターを 料理人に）=====
//   すべて プログラムで つくった オリジナル。こわい・気持ち悪い 見た目の ものは 出さない。
import {T, TAU, toon, glow, mesh, canvasTex, bake, outline, roundBox, sprite} from "./art9.js";
import {buildHero, buildEnemy, setEmo} from "../../game16/js/hc-3d.js";

const L = (skin, hair, hairC, cloth, clothT, eyes, acc, age, irisC) => ({skin, hair, hairC, cloth, clothT, eyes, acc: acc || 0, age: age || "a", irisC});

// ---------- ぼうし ----------
function addHat(head, type, c, c2){
    const M = toon(c === undefined ? 0xffffff : c), M2 = toon(c2 === undefined ? 0xff4a5a : c2), gold = toon(0xffd23a);
    const h = new T.Group(); head.add(h);
    const s = (r, mat, x, y, z, sx, sy, sz) => { const m = mesh(new T.SphereGeometry(r, 16, 12), mat, x, y, z, h); if(sx !== undefined) m.scale.set(sx, sy, sz); return m; };
    const cy = (rt, rb, ht, mat, x, y, z, open) => mesh(new T.CylinderGeometry(rt, rb, ht, 24, 1, !!open), mat, x, y, z, h);
    const cone = (r, ht, mat, x, y, z, rx, rz) => { const m = mesh(new T.ConeGeometry(r, ht, 12), mat, x, y, z, h); m.rotation.set(rx || 0, 0, rz || 0); return m; };
    if(type === "toque"){
        cy(.31, .32, .16, M2, 0, .54, -.02); cy(.35, .3, .2, M, 0, .7, -.02);
        [[0, .88, -.02, .26], [.21, .83, .05, .18], [-.21, .83, .05, .18], [.1, .85, -.2, .19], [-.13, .84, -.19, .18]].forEach(([x, y, z, r]) => s(r, M, x, y, z));
        h.rotation.z = -.1;
    }else if(type === "band"){
        const t = mesh(new T.TorusGeometry(.56, .055, 8, 40), M, 0, .2, -.02, h); t.rotation.x = Math.PI / 2;
        s(.07, M2, 0, .2, .55); [-1, 1].forEach((k) => cone(.09, .3, M, k * .12, .1, -.62, -.5, k * .9));
    }else if(type === "beret"){
        s(.46, M, .06, .52, -.04, 1, .36, 1); cy(.02, .03, .1, M, .08, .72, -.04); h.rotation.z = -.22;
    }else if(type === "montera"){
        s(.5, M, 0, .46, -.02, 1.05, .46, 1); [-1, 1].forEach((k) => s(.17, M, k * .46, .46, -.02)); const t = mesh(new T.TorusGeometry(.44, .028, 6, 32), gold, 0, .42, -.02, h); t.rotation.x = Math.PI / 2;
    }else if(type === "bowler"){
        const d = mesh(new T.SphereGeometry(.36, 24, 12, 0, TAU, 0, Math.PI / 2), M, 0, .52, -.02, h); d.scale.y = 1.05; cy(.5, .5, .04, M, 0, .52, -.02); cy(.365, .365, .08, M2, 0, .57, -.02);
    }else if(type === "tophat"){
        cy(.3, .27, .46, M, 0, .77, -.02); cy(.47, .47, .04, M, 0, .53, -.02); cy(.285, .285, .1, M2, 0, .6, -.02); h.rotation.z = -.12;
    }else if(type === "alpine"){
        cone(.4, .38, M, 0, .72, -.02); cy(.52, .52, .045, M, 0, .53, -.02); cy(.36, .37, .07, M2, 0, .57, -.02); cone(.07, .42, toon(0xff3a4a), .3, .82, -.06, 0, -.6);
    }else if(type === "feather"){
        const t = mesh(new T.TorusGeometry(.48, .07, 8, 32), gold, 0, .4, -.02, h); t.rotation.x = Math.PI / 2;
        [0xff4a8a, 0xffd23a, 0x3ac8ff, 0x8aff6a, 0xb05aff].forEach((col, i) => { const a = (i - 2) * .38; const f = mesh(new T.ConeGeometry(.11, .7, 8), toon(col), Math.sin(a) * .34, .86 + Math.cos(a) * .12, -.18, h); f.rotation.set(-.25, 0, -a); f.scale.z = .4; });
    }else if(type === "ninja"){
        const d = mesh(new T.SphereGeometry(.575, 28, 14, 0, TAU, 0, Math.PI * .34), M, 0, 0, -.03, h);
        const t = mesh(new T.TorusGeometry(.555, .05, 8, 40), M2, 0, .26, -.02, h); t.rotation.x = Math.PI / 2;
        mesh(roundBox(.22, .11, .05, .02), toon(0xd8dce8), 0, .27, .56, h); [-1, 1].forEach((k) => cone(.07, .5, M2, k * .12, .12, -.68, -1.1, k * .35));
    }else if(type === "shako"){
        cy(.3, .32, .5, M, 0, .8, -.02); cy(.33, .33, .07, gold, 0, .6, -.02); mesh(new T.OctahedronGeometry(.11), gold, 0, .82, .31, h); s(.14, M2, 0, 1.14, -.02, .9, 1.2, .9); cy(.45, .45, .035, toon(0x1a1a2a), 0, .56, .06);
    }else if(type === "tiara"){
        const t = mesh(new T.TorusGeometry(.36, .032, 8, 32, Math.PI * 1.1), gold, 0, .43, .08, h); t.rotation.set(Math.PI / 2, 0, -.15);
        [-.24, 0, .24].forEach((x, i) => { cone(.06, i === 1 ? .24 : .16, gold, x, .52 + (i === 1 ? .05 : 0), .36 - Math.abs(x) * .4); mesh(new T.OctahedronGeometry(.05), toon(i === 1 ? 0x58d8ff : 0xff8ac8), x, .5, .4 - Math.abs(x) * .4, h); });
    }else if(type === "maid"){
        const t = mesh(new T.TorusGeometry(.55, .05, 8, 32, Math.PI), M, 0, .1, .05, h);
        for(let i = 0; i < 7; i++){ const a = Math.PI * (i + .5) / 7; s(.085, M, Math.cos(a) * .56, .1 + Math.sin(a) * .56, .06); }
    }else if(type === "horns"){
        [-1, 1].forEach((k) => cone(.1, .34, M, k * .3, .57, .08, .15, -k * .45));
    }else if(type === "crown"){
        cy(.33, .29, .17, toon(0xffd23a, {side: T.DoubleSide}), 0, .58, -.02, true);
        for(let i = 0; i < 5; i++){ const a = i / 5 * TAU; cone(.08, .22, gold, Math.sin(a) * .29, .76, Math.cos(a) * .29 - .02); s(.045, gold, Math.sin(a) * .29, .88, Math.cos(a) * .29 - .02); }
        mesh(new T.OctahedronGeometry(.08), toon(0x4ad8ff), 0, .59, .32, h);
    }
    return h;
}

// ---------- ふくの かざり ----------
function addBody(g, spec){
    if(spec.apron !== undefined){
        mesh(new T.CylinderGeometry(.285, .33, .46, 20, 1, true, -.95, 1.9), toon(spec.apron, {side: T.DoubleSide}), 0, .66, 0, g);
        mesh(roundBox(.17, .11, .03, .02), toon(spec.apron2 === undefined ? 0xffffff : spec.apron2), 0, .62, .325, g);
    }
    if(spec.buttons !== undefined){ for(let i = 0; i < 3; i++) [-1, 1].forEach((k) => mesh(new T.SphereGeometry(.032, 8, 6), toon(spec.buttons), k * .085, .99 - i * .1, .26 - i * .008, g)); }
    if(spec.scarf !== undefined){
        const t = mesh(new T.TorusGeometry(.2, .075, 8, 24), toon(spec.scarf), 0, 1.07, 0, g); t.rotation.x = Math.PI / 2;
        const tail = mesh(roundBox(.14, .3, .05, .02), toon(spec.scarf), -.13, .9, .24, g); tail.rotation.z = -.25;
    }
    if(spec.epaulet !== undefined){ [-1, 1].forEach((k) => { const e = mesh(new T.SphereGeometry(.12, 14, 10), toon(spec.epaulet), k * .32, 1.06, 0, g); e.scale.set(1.25, .55, 1.15); mesh(new T.CylinderGeometry(.11, .13, .09, 12, 1, true), toon(spec.epaulet, {side: T.DoubleSide}), k * .37, .99, 0, g); }); }
    if(spec.bowtie !== undefined){ [-1, 1].forEach((k) => { const c = mesh(new T.ConeGeometry(.075, .14, 4), toon(spec.bowtie), k * .075, 1.04, .26, g); c.rotation.z = k * Math.PI / 2; }); mesh(new T.SphereGeometry(.04, 8, 6), toon(spec.bowtie), 0, 1.04, .29, g); }
}
function addFace(head, spec){
    if(spec.mustache !== undefined){ [-1, 1].forEach((k) => { const m = mesh(new T.SphereGeometry(.085, 12, 8), toon(spec.mustache), k * .095, -.17, .475, head); m.scale.set(1.35, .55, .5); m.rotation.z = k * .35; }); }
    if(spec.monocle){ const gm = toon(0xffd23a); mesh(new T.TorusGeometry(.12, .016, 8, 24), gm, .2, .03, .51, head); const c = mesh(new T.CylinderGeometry(.008, .008, .42, 6), gm, .33, -.18, .43, head); c.rotation.z = .35; }
    if(spec.shades){ const d = toon(0x141428); [-1, 1].forEach((k) => mesh(roundBox(.24, .14, .05, .06), d, k * .18, .05, .5, head)); mesh(new T.BoxGeometry(.14, .025, .03), d, 0, .09, .52, head); [-1, 1].forEach((k) => mesh(new T.BoxGeometry(.06, .02, .02), basicWhite(), k * .2 - .04, .09, .54, head)); }
}
let WHITE = null;
const basicWhite = () => WHITE || (WHITE = new T.MeshBasicMaterial({color: 0xffffff}), WHITE.userData.shared = true, WHITE);

// ---------- 手に もつ もの（銃口の 目じるしを かえす）----------
//   うでの 下向き（-y）が 前に なるように つくる
function weapon(arm, style, main, accent){
    const w = new T.Group(); w.position.set(0, -.44, 0); arm.add(w);
    const M = toon(main === undefined ? 0x2ac8c0 : main), A = toon(accent === undefined ? 0xff9a3c : accent), D = toon(0x39314e), W = toon(0xffffff);
    const cy = (rt, rb, h, mat, x, y, z) => mesh(new T.CylinderGeometry(rt, rb, h, 16), mat, x, y, z, w);
    let tip = -.56;
    if(style === "ladle"){ cy(.035, .035, .5, D, 0, -.22, 0); const c = mesh(new T.SphereGeometry(.16, 18, 10, 0, TAU, Math.PI / 2, Math.PI / 2), M, 0, -.5, 0, w); c.material = toon(main || 0xd0d8e8, {side: T.DoubleSide}); tip = -.62; }
    else if(style === "whisk"){ cy(.045, .045, .2, A, 0, -.08, 0); for(let i = 0; i < 4; i++){ const t = mesh(new T.TorusGeometry(.12, .012, 6, 24), toon(0xd8dce8), 0, -.34, 0, w); t.scale.set(1, 1.7, 1); t.rotation.y = i * Math.PI / 4; } tip = -.56; }
    else if(style === "pan"){ cy(.035, .035, .28, D, 0, -.12, 0); const p = cy(.22, .18, .09, D, 0, -.4, 0); p.rotation.x = Math.PI / 2; const f = cy(.13, .13, .05, A, 0, -.4, .05); f.rotation.x = Math.PI / 2; tip = -.6; }
    else if(style === "meat"){ cy(.04, .05, .34, W, 0, -.1, 0); [-1, 1].forEach((k) => mesh(new T.SphereGeometry(.06, 10, 8), W, k * .05, .08, 0, w)); const m = mesh(new T.SphereGeometry(.2, 18, 14), toon(0xb8622a), 0, -.42, 0, w); m.scale.set(1, 1.35, 1); mesh(new T.SphereGeometry(.09, 10, 8), toon(0xd8844a), .08, -.36, .12, w); tip = -.72; }
    else if(style === "bottle"){ cy(.11, .11, .34, toon(0x2a8a5a), 0, -.16, 0); cy(.04, .09, .14, toon(0x2a8a5a), 0, -.39, 0); cy(.045, .045, .06, toon(0xffd23a), 0, -.49, 0); cy(.115, .115, .1, W, 0, -.16, 0); }
    else if(style === "spoon"){ cy(.035, .04, .55, toon(0xffd23a), 0, -.2, 0); const s = mesh(new T.SphereGeometry(.14, 16, 10), toon(0xffd23a), 0, -.54, 0, w); s.scale.set(1, 1.3, .45); tip = -.66; }
    else if(style === "tray"){ const t = cy(.26, .24, .04, toon(0xd8dce8), 0, -.3, .06); const d = mesh(new T.SphereGeometry(.17, 18, 10, 0, TAU, 0, Math.PI / 2), toon(0xe8ecf4), 0, -.3, .09, w); d.rotation.x = Math.PI / 2; t.rotation.x = Math.PI / 2; mesh(new T.SphereGeometry(.03, 8, 6), toon(0xffd23a), 0, -.3, .28, w); tip = -.5; }
    else if(style === "cheese"){ cy(.14, .16, .46, toon(0xffcf3a), 0, -.24, 0); [[.11, -.14, .08], [-.1, -.3, .1], [.06, -.36, -.12], [-.11, -.12, -.09]].forEach(([x, y, z]) => mesh(new T.SphereGeometry(.045, 8, 6), toon(0xe8a81a), x, y, z, w)); const r = mesh(new T.TorusGeometry(.15, .03, 8, 24), D, 0, -.47, 0, w); r.rotation.x = Math.PI / 2; tip = -.55; }
    else{   // ソース ブラスター（おもちゃの ような かわいい 銃）
        const b = mesh(new T.CapsuleGeometry(.11, .18, 6, 14), M, 0, -.12, 0, w); b.scale.z = 1.15;
        cy(.062, .072, .24, W, 0, -.34, 0); const r = mesh(new T.TorusGeometry(.078, .028, 8, 24), A, 0, -.47, 0, w); r.rotation.x = Math.PI / 2;
        mesh(roundBox(.08, .14, .1, .03), D, 0, -.02, -.13, w); mesh(new T.SphereGeometry(.1, 14, 10), A, 0, -.1, .15, w);
        const gl = mesh(new T.SphereGeometry(.13, 12, 8), glow(accent === undefined ? 0xff9a3c : accent, .45), 0, -.1, .15, w); gl.userData.keep = true;
    }
    const mz = new T.Object3D(); mz.position.set(0, tip, 0); w.add(mz); return mz;
}

// ---------- マント（はためく）----------
function makeCape(g, color, trim){
    const grp = new T.Group(); grp.position.set(0, 1.08, -.27); g.add(grp);
    const geo = new T.PlaneGeometry(.66, .86, 6, 8); geo.translate(0, -.43, 0);
    const base = geo.attributes.position.array.slice();
    const m = mesh(geo, toon(color, {side: T.DoubleSide}), 0, 0, 0, grp); m.userData.keep = true; m.castShadow = true;
    const bar = mesh(roundBox(.5, .07, .06, .02), toon(trim === undefined ? 0xffd23a : trim), 0, 0, 0, grp); bar.userData.keep = true;
    const star = mesh(new T.OctahedronGeometry(.085), toon(trim === undefined ? 0xffd23a : trim), 0, -.3, -.075, grp); star.scale.z = .3; star.userData.keep = true;
    return {m, base, star};
}
function waveCape(c, t, mv){
    const p = c.m.geometry.attributes.position, a = p.array, b = c.base;
    for(let i = 0; i < p.count; i++){
        const x = b[i * 3], y = b[i * 3 + 1], d = -y / .86;
        a[i * 3] = x * (1 + d * .28);
        a[i * 3 + 2] = -d * (.1 + mv * .28) - Math.sin(t * (6 + mv * 6) + d * 5 + x * 5) * .045 * d;
        a[i * 3 + 1] = y + d * d * mv * .12;
    }
    p.needsUpdate = true; c.m.geometry.computeVertexNormals();
    c.star.position.z = -(.3 / .86) * (.1 + mv * .28) - .07;
}

// ---------- 料理人（chef）----------
const FACES = new Map();
export function makeChef(spec){
    const n = buildHero(spec.look), u = n.userData;
    const key = JSON.stringify([spec.look.eyes, spec.look.age, spec.look.irisC || ""]);
    if(FACES.has(key)){ const own = u.tex; u.tex = FACES.get(key); Object.values(own).forEach((t) => t.dispose()); setEmo(n, "n"); }
    else{ FACES.set(key, u.tex); }
    if(spec.hat) addHat(u.head, spec.hat, spec.hatC, spec.hatC2);
    if(spec.hat2) addHat(u.head, spec.hat2, spec.hat2C, spec.hatC2);
    addBody(u.g, spec); addFace(u.head, spec);
    const muzzle = weapon(u.arms[0], spec.gun || "sauce", spec.gunC, spec.gunC2);
    let muzzle2 = null; if(spec.gunL) muzzle2 = weapon(u.arms[1], spec.gunL, spec.gunC, spec.gunC2);
    const mat = new T.MeshToonMaterial({vertexColors: true, side: T.DoubleSide});
    const stop = new Set([u.head, u.arms[0], u.arms[1], u.legs[0], u.legs[1]]);
    const bm = bake(u.g, stop, mat), hm = bake(u.head, null, mat);
    u.arms.forEach((a) => bake(a, null, mat)); u.legs.forEach((l) => bake(l, null, mat));
    outline(bm); outline(hm);
    if(spec.cape !== undefined) u.cape = makeCape(u.g, spec.cape, spec.capeTrim);
    u.kind = "chef"; u.mat = mat; u.muzzle = muzzle; u.muzzle2 = muzzle2; u.seed = Math.random() * 10; u.walk = 0; u.recoil = 0; u.dual = !!spec.gunL;
    u.top = spec.hat && spec.hat !== "band" && spec.hat !== "ninja" ? 2.75 : 2.3;
    return n;
}

// ---------- モンスター料理人 ----------
export function makeMon(def, extra){
    extra = extra || {};
    const n = buildEnemy(Object.assign({s: 1}, def)), u = n.userData;
    if(extra.hat){ const hg = new T.Group(); hg.position.y = extra.hatY - .5; hg.scale.setScalar(extra.hatS || 1); hg.position.y = extra.hatY - .52 * (extra.hatS || 1); u.g.add(hg); addHat(hg, extra.hat, extra.hatC, extra.hatC2); }
    const hand = new T.Group(); hand.position.set(-.98, .82, -.24); hand.rotation.x = -Math.PI / 2; u.g.add(hand);
    mesh(new T.SphereGeometry(.14, 14, 10), toon(0xffffff), 0, -.36, 0, hand);
    const muzzle = weapon(hand, extra.gun || "sauce", extra.gunC, extra.gunC2);
    const mat = new T.MeshToonMaterial({vertexColors: true, side: T.DoubleSide});
    const bm = bake(u.g, null, mat); outline(bm);
    u.kind = "mon"; u.mat = mat; u.muzzle = muzzle; u.seed = Math.random() * 10; u.walk = 0; u.recoil = 0;
    u.top = (extra.top || u.top || 2.2);
    return n;
}

// ---------- 巨大プディング総料理長（最後の ボス）----------
function puddingFace(){
    return canvasTex(256, 256, (x) => {
        const dot = (px, py, rx, ry, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(px, py, rx, ry, 0, 0, TAU); x.fill(); };
        [-1, 1].forEach((k) => { dot(128 + k * 46, 112, 19, 25, "#3a1c14"); dot(128 + k * 46 - 7, 101, 8, 8, "#fff"); dot(128 + k * 46 + 6, 124, 4, 4, "#fff"); dot(128 + k * 72, 148, 18, 10, "rgba(255,100,120,.6)"); });
        x.strokeStyle = "#3a1c14"; x.lineWidth = 10; x.lineCap = "round"; [-1, 1].forEach((k) => { x.beginPath(); x.moveTo(128 + k * 70, 70); x.lineTo(128 + k * 26, 84); x.stroke(); });
        x.fillStyle = "#b8405a"; x.beginPath(); x.moveTo(104, 146); x.quadraticCurveTo(128, 192, 152, 146); x.closePath(); x.fill(); dot(128, 166, 11, 6, "#ff9ab0");
    });
}
export function makePudding(){
    const root = new T.Group(), g = new T.Group(); root.add(g);
    const body = toon(0xffd86a), caramel = toon(0x8a4a1a), cream = toon(0xfff6e8), plate = toon(0xe8ecff);
    mesh(new T.CylinderGeometry(1.14, .98, .12, 40), plate, 0, .07, 0, g);
    mesh(new T.CylinderGeometry(.66, .92, 1.14, 40), body, 0, .7, 0, g);
    mesh(new T.CylinderGeometry(.6, .665, .2, 40), caramel, 0, 1.33, 0, g);
    mesh(new T.SphereGeometry(.6, 32, 10, 0, TAU, 0, Math.PI / 2), caramel, 0, 1.43, 0, g).scale.y = .22;
    for(let i = 0; i < 9; i++){ const a = i / 9 * TAU, len = .1 + (i % 3) * .08; const d = mesh(new T.CapsuleGeometry(.085, len, 4, 10), caramel, Math.sin(a) * .66, 1.24 - len / 2, Math.cos(a) * .66, g); d.scale.z = .7; }
    for(let i = 0; i < 6; i++){ const a = i / 6 * TAU; mesh(new T.SphereGeometry(.13, 12, 10), cream, Math.sin(a) * .42, 1.54, Math.cos(a) * .42, g); }
    mesh(new T.SphereGeometry(.17, 16, 12), toon(0xff2a4a), .3, 1.72, .3, g); const st = mesh(new T.CylinderGeometry(.015, .02, .2, 8), toon(0x3a8a3a), .34, 1.92, .3, g); st.rotation.z = -.4;
    [-1, 1].forEach((k) => { const arm = mesh(new T.CapsuleGeometry(.12, .3, 6, 10), body, k * .92, .72, .1, g); arm.rotation.z = -k * .9; mesh(new T.SphereGeometry(.15, 12, 10), cream, k * 1.12, .86, .14, g); });
    const face = mesh(new T.CylinderGeometry(.79, .9, .78, 32, 1, true, -.85, 1.7), new T.MeshBasicMaterial({map: puddingFace(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}), 0, .74, 0, g);
    face.userData.keep = true; face.scale.set(1.012, 1, 1.012);
    const hg = new T.Group(); hg.position.y = 1.07; hg.position.x = -.18; g.add(hg); addHat(hg, "toque", 0xffffff, 0xffd23a);
    const cg = new T.Group(); cg.position.set(.02, 1.12, -.12); cg.scale.setScalar(.9); g.add(cg); addHat(cg, "crown");
    const hand = new T.Group(); hand.position.set(-1.14, .9, -.1); hand.rotation.x = -Math.PI / 2; g.add(hand);
    const muzzle = weapon(hand, "spoon");
    const mat = new T.MeshToonMaterial({vertexColors: true, side: T.DoubleSide});
    const bm = bake(g, null, mat); outline(bm);
    const shd = mesh(new T.CircleGeometry(1.2, 24), new T.MeshBasicMaterial({color: 0, transparent: true, opacity: .25, depthWrite: false}), 0, .03, 0, root); shd.rotation.x = -Math.PI / 2;
    root.userData = {kind: "mon", g, mat, muzzle, seed: 1, walk: 0, recoil: 0, top: 2.45};
    return root;
}

// ---------- あなた（ヒーロー料理長）----------
export function makePlayer(){
    return makeChef({look: L(1, 1, 0, 8, 1, 1, 0, "a", "#2a7cf0"), hat: "toque", hatC: 0xffffff, hatC2: 0x2f7ae8, cape: 0x2f6ae8, capeTrim: 0xffd23a, scarf: 0xff4a5a, buttons: 0x2f6ae8, apron: 0x2f6ae8, gunC: 0x2ac8c0, gunC2: 0xffb03a});
}

// ---------- ステージごとの ライバル（3しゅるい）と ボス ----------
const THEME = [
    // 1 魔王の竈：こげ小鬼シェフ
    {e: [{look: L(3, 6, 4, 9, 1, 0, 0, "k"), hat: "horns", hatC: 0xffe2a8, apron: 0x6a1420, gunC: 0x8a1a1a, gunC2: 0xff7a2a, scarf: 0xff5a2a},
         {look: L(2, 6, 9, 6, 1, 0, 0, "k"), hat: "toque", hatC: 0x2a2038, hatC2: 0xff5a2a, apron: 0x3a1030, gunC: 0x4a2a7a, gunC2: 0xff7a2a},
         {look: L(1, 7, 0, 0, 1, 2, 0, "k"), hat: "horns", hatC: 0x2a2038, apron: 0x2a1018, gun: "ladle", buttons: 0xffd23a}],
     b: {look: L(3, 6, 0, 9, 3, 4, 0, "a"), hat: "toque", hatC: 0x3a2a44, hatC2: 0xff3a2a, hat2: "horns", hat2C: 0xffe2a8, shades: true, epaulet: 0xffd23a, cape: 0x8a0a1a, capeTrim: 0xffb02a, scarf: 0xff3a2a, gun: "meat"}},
    // 2 闘牛場
    {e: [{look: L(2, 1, 0, 2, 1, 0, 0), hat: "montera", hatC: 0x1a1a2a, scarf: 0xe82a3a, apron: 0xe82a3a},
         {look: L(1, 3, 1, 0, 1, 2, 0), hat: "montera", hatC: 0x3a1a2a, scarf: 0xffd23a, apron: 0xffd23a, gun: "pan", gunC2: 0xe8502a},
         {look: L(3, 0, 0, 8, 1, 3, 0), hat: "toque", hatC2: 0xe82a3a, scarf: 0xe82a3a, apron: 0xf2a81a}],
     b: {look: L(2, 1, 0, 0, 1, 1, 0, "a", "#8a3a1a"), hat: "montera", hatC: 0x14142a, mustache: 0x2a1a10, epaulet: 0xffd23a, buttons: 0xffd23a, cape: 0xd8102a, capeTrim: 0xffd23a, gun: "pan", gunC2: 0xe8502a}},
    // 3 回転寿司
    {e: [{look: L(1, 0, 0, 4, 1, 0, 0), hat: "band", hatC: 0xffffff, hatC2: 0xe8303a, apron: 0x1a2a6a},
         {look: L(2, 5, 0, 5, 1, 3, 0), hat: "band", hatC: 0x2a4ac8, hatC2: 0xffffff, apron: 0xffffff, gunC: 0xe8303a},
         {look: L(0, 3, 1, 8, 1, 2, 0), hat: "toque", hatC2: 0x1a2a6a, apron: 0x1a2a6a, scarf: 0xe8303a}],
     bm: {def: {shape: "cube", c: "#3aa888", boss: true}, extra: {hat: "band", hatY: 1.74, hatS: .98, hatC: 0xffffff, hatC2: 0xe8303a, gunC: 0xe8303a, top: 2.45}}},
    // 4 カフェ
    {e: [{look: L(0, 1, 1, 8, 1, 0, 1), hat: "beret", hatC: 0x8a3a2a, apron: 0x6a4028},
         {look: L(1, 3, 3, 9, 1, 2, 0), hat: "beret", hatC: 0x2a3a5a, apron: 0x2a5a4a, bowtie: 0xffd23a},
         {look: L(2, 7, 0, 1, 4, 3, 1), hat: "toque", hatC2: 0x8a5a3a, gun: "pan"}],
     b: {look: L(1, 0, 8, 9, 1, 3, 0, "a"), hat: "beret", hatC: 0x7a1a2a, mustache: 0xe8e8f0, monocle: true, apron: 0x6a4028, bowtie: 0xc82a3a, gun: "bottle"}},
    // 5 氷の晩餐
    {e: [{m: {shape: "penguin", c: "#3a5aa8"}, x: {hat: "toque", hatY: 1.55, hatS: .75, hatC2: 0x58c8ff, top: 2.3}},
         {look: L(0, 7, 8, 4, 2, 1, 0, "k", "#2a9ae8"), hat: "toque", hatC2: 0x58c8ff, scarf: 0xffffff},
         {m: {shape: "penguin", c: "#283a6a"}, x: {hat: "band", hatY: 1.45, hatS: .95, hatC: 0xff5a6a, hatC2: 0xffffff, top: 2.1}}],
     bm: {def: {shape: "orb", deco: "snowking", c: "#dff0ff", boss: true}, extra: {hat: "toque", hatY: 1.5, hatS: .9, hatC2: 0x3a6ad8, gun: "spoon", top: 2.6}}},
    // 6 お菓子の王国
    {e: [{look: L(0, 4, 7, 7, 2, 1, 2, "k", "#e8408a"), hat: "toque", hatC: 0xfff0f8, hatC2: 0xff6aa8, apron: 0xffffff},
         {m: {shape: "blob", c: "#ff9ac8", deco: "sprout"}, x: {gunC: 0xff6aa8, top: 2.0}},
         {look: L(1, 2, 2, 6, 1, 2, 2, "k"), hat: "tiara", apron: 0xffd2e8, gun: "spoon"}],
     b: {look: L(1, 0, 8, 0, 3, 1, 0, "a", "#2a6ae8"), hat: "shako", hatC: 0x1c1c34, hatC2: 0xff3a4a, mustache: 0x6a3a1a, epaulet: 0xffd23a, buttons: 0xffd23a, cape: 0x6a2a9a, gun: "spoon"}},
    // 7 運命の鉄板
    {e: [{look: L(4, 6, 0, 9, 1, 4, 0), hat: "horns", hatC: 0xffd23a, apron: 0xffa81a, apron2: 0x2a1a10, gun: "pan", gunC2: 0xe8502a},
         {look: L(2, 0, 4, 0, 1, 0, 0), hat: "band", hatC: 0x1a1a1a, hatC2: 0xffd23a, apron: 0x2a2a34, gun: "pan"},
         {look: L(3, 6, 9, 9, 1, 3, 0), hat: "toque", hatC: 0x2a2a34, hatC2: 0xe8303a, scarf: 0xe8303a}],
     b: {look: L(3, 6, 4, 0, 3, 4, 0), hat: "horns", hatC: 0xffd23a, hat2: "band", hat2C: 0x1a1a1a, hatC2: 0xffd23a, shades: true, apron: 0xffa81a, apron2: 0x2a1a10, gun: "pan", gunL: "pan", gunC2: 0xff3a1a}},
    // 8 優雅なディナー
    {e: [{look: L(1, 1, 0, 9, 1, 0, 0), bowtie: 0xe8303a, apron: 0xffffff, gun: "bottle"},
         {look: L(0, 3, 3, 8, 2, 1, 0, "a", "#5a3ac8"), hat: "maid", hatC: 0xffffff, apron: 0xffffff, scarf: 0x3a2a6a, gun: "tray"},
         {look: L(2, 0, 0, 9, 1, 2, 1), bowtie: 0xffd23a, buttons: 0xffd23a, apron: 0x7a1a3a}],
     b: {look: L(1, 0, 8, 9, 1, 1, 0, "a", "#7a2ac8"), hat: "tophat", hatC: 0x1a1430, hatC2: 0xd8a84a, monocle: true, bowtie: 0x9a1a4a, cape: 0x1a1430, capeTrim: 0xd8a84a, buttons: 0xd8a84a, gun: "bottle"}},
    // 9 金平糖の舞踏会
    {e: [{look: L(0, 3, 7, 6, 2, 1, 0, "k", "#a83ae8"), hat: "tiara", scarf: 0xffd2f0},
         {m: {shape: "star", c: "#ffe27a"}, x: {gunC: 0xff8ac8, top: 2.35}},
         {look: L(1, 4, 6, 7, 2, 1, 2, "k", "#2ac8a8"), hat: "tiara", apron: 0xffffff, gun: "whisk"}],
     bm: {def: {shape: "star", c: "#ffb3e0"}, extra: {hat: "tiara", hatY: 1.95, hatS: 1.2, gun: "whisk", gunC2: 0xffd23a, top: 2.6}}},
    // 10 カンカン
    {e: [{look: L(1, 2, 4, 0, 2, 2, 0), hat: "feather", scarf: 0xffffff},
         {look: L(0, 4, 3, 7, 2, 1, 0, "a", "#e83a8a"), hat: "feather", apron: 0xffffff, gun: "pan"},
         {look: L(2, 7, 0, 6, 1, 0, 0), hat: "toque", hatC2: 0xff3a8a, scarf: 0xff3a8a}],
     b: {look: L(2, 7, 0, 0, 1, 3, 0), hat: "feather", mustache: 0x2a1a10, apron: 0xffffff, apron2: 0xff3a8a, epaulet: 0xffd23a, cape: 0xe8308a, gun: "ladle"}},
    // 11 アルプス
    {e: [{look: L(0, 1, 2, 3, 4, 0, 0), hat: "alpine", hatC: 0x3a7a3a, hatC2: 0xd8a84a, scarf: 0xe8303a},
         {m: {shape: "mushroom", c: "#ff6a5a"}, x: {gun: "cheese", top: 2.1}},
         {look: L(1, 4, 3, 0, 4, 2, 0, "k"), hat: "alpine", hatC: 0x6a4a2a, hatC2: 0x3a7a3a, gun: "cheese"}],
     b: {look: L(1, 6, 1, 3, 3, 3, 0), hat: "alpine", hatC: 0x2a5a2a, hatC2: 0xffd23a, mustache: 0x8a5a2a, epaulet: 0xffd23a, scarf: 0xe8303a, gun: "cheese", cape: 0x3a7a3a}},
    // 12 剣の舞
    {e: [{look: L(1, 6, 0, 9, 1, 4, 0), hat: "ninja", hatC: 0x1c1c2c, hatC2: 0xe8303a, scarf: 0xe8303a, gun: "whisk"},
         {look: L(2, 0, 9, 5, 1, 0, 0), hat: "ninja", hatC: 0x22285a, hatC2: 0xc8ccd8, scarf: 0xc8ccd8, gun: "ladle"},
         {look: L(0, 3, 4, 0, 1, 1, 0, "a", "#c81a2a"), hat: "ninja", hatC: 0x4a0a14, hatC2: 0xffd23a, scarf: 0xffd23a, gun: "whisk"}],
     b: {look: L(3, 6, 4, 9, 3, 4, 0), hat: "ninja", hatC: 0x14141e, hatC2: 0xe8303a, hat2: "horns", hat2C: 0xffe2a8, shades: true, cape: 0xc81024, scarf: 0xe8303a, gun: "whisk", gunL: "whisk"}},
    // 13 英国式 晩さん会
    {e: [{look: L(0, 1, 1, 9, 1, 0, 0), hat: "bowler", hatC: 0x1c1c2c, hatC2: 0x3a5ac8, mustache: 0x6a3a1a, bowtie: 0x3a5ac8, gun: "tray"},
         {look: L(1, 3, 2, 8, 2, 1, 0, "a", "#3a7ae8"), hat: "maid", apron: 0xffffff, scarf: 0x1a2a5a},
         {look: L(2, 0, 0, 5, 1, 3, 1), hat: "bowler", hatC: 0x3a2a1a, hatC2: 0xc82a3a, bowtie: 0xc82a3a, buttons: 0xffd23a, gun: "bottle"}],
     b: {look: L(1, 1, 8, 9, 1, 2, 0), hat: "tophat", hatC: 0x14182c, hatC2: 0x9a1a2a, mustache: 0xe8e8f0, monocle: true, bowtie: 0x9a1a2a, cape: 0x14182c, buttons: 0xffd23a, gun: "tray"}},
    // 14 全力配膳レース（最終決戦）
    {e: [{look: L(1, 2, 3, 0, 1, 1, 0, "a", "#e8801a"), hat: "toque", hatC2: 0xffd23a, apron: 0xffd23a, gun: "tray"},
         {m: {shape: "rock", c: "#d8a84a"}, x: {gun: "spoon", top: 2.3}},
         {look: L(0, 5, 0, 4, 1, 0, 0), hat: "band", hatC: 0xffd23a, hatC2: 0xe8303a, apron: 0xffffff, scarf: 0xe8303a}],
     bm: {pudding: true}}
];
export function stageEnemy(idx, v){
    const s = THEME[idx % THEME.length].e[v % 3];
    return s.m ? makeMon(s.m, s.x) : makeChef(s);
}
export function stageBoss(idx){
    const t = THEME[idx % THEME.length];
    if(t.bm) return t.bm.pudding ? makePudding() : makeMon(t.bm.def, t.bm.extra);
    return makeChef(t.b);
}
// バトルロワイヤル：いろいろな 料理人
const BR_HATS = ["toque", "toque", "band", "beret", "alpine", "bowler", "crown", "feather", "tiara", "ninja", "montera"];
export function brChef(i, isPlayer){
    if(isPlayer) return makePlayer();
    const r = (k, n) => (i * 7 + k * 13 + (i >> 2) * k) % n;
    const cl = [0, 1, 2, 3, 6, 7, 9, 0, 3, 6][i % 10];
    const hat = BR_HATS[i % BR_HATS.length];
    return makeChef({look: L(r(1, 5), r(2, 8), r(3, 10), cl, [1, 4, 1, 3, 2][i % 5], r(4, 5), 0, i % 4 === 3 ? "k" : "a"), hat, hatC: hat === "toque" ? 0xffffff : [0x8a3a2a, 0x2a3a6a, 0x3a7a3a, 0x1c1c2c][i % 4], hatC2: [0xff4a5a, 0x3ac85a, 0xffb02a, 0xb05aff][(i + 1) % 4], apron: [0xffffff, 0xff8a3a, 0x3ab8a8, 0xff6a9a][(i >> 1) % 4], gun: ["sauce", "sauce", "sauce", "ladle", "pan"][i % 5], gunC: [0xff5a6a, 0x58c85a, 0xb05aff, 0xffb02a][i % 4], gunC2: 0xffffff});
}

// ---------- うごき ----------
export function animate(n, t, dt, speed){
    const u = n.userData; const mv = Math.min(1, speed / 3);
    u.walk += Math.min(speed, 9) * dt * 1.15;
    u.recoil = Math.max(0, u.recoil - dt * 7);
    const s = Math.sin(u.walk * 2.4);
    if(u.kind === "chef"){
        u.legs[0].rotation.x = s * .8 * mv; u.legs[1].rotation.x = -s * .8 * mv;
        u.arms[0].rotation.x = -1.48 - u.recoil * .5 + Math.sin(t * 2 + u.seed) * .02;
        u.arms[1].rotation.x = u.dual ? -1.3 - u.recoil * .3 : -s * .85 * mv + Math.sin(t * 2.1 + u.seed) * .06;
        u.arms[1].rotation.z = .14;
        u.g.position.y = Math.abs(Math.cos(u.walk * 2.4)) * .075 * mv + Math.sin(t * 2.4 + u.seed) * .012;
        u.g.rotation.x = .06 * mv;
        u.head.rotation.z = Math.sin(t * 1.7 + u.seed) * .05 + s * .04 * mv;
        if(u.cape) waveCape(u.cape, t, mv);
    }else{
        u.g.position.y = Math.abs(Math.sin(u.walk * 2.1)) * .2 * mv + Math.sin(t * 2.6 + u.seed) * .035;
        u.g.rotation.z = Math.sin(u.walk * 2.1) * .09 * mv;
        u.g.rotation.x = -u.recoil * .12;
    }
}
export function kick(n, amt){ n.userData.recoil = Math.max(n.userData.recoil, amt || 1); }
export function flash(n, on){ const m = n.userData.mat; if(!m) return; m.emissive.setHex(on ? 0xffffff : 0); m.emissiveIntensity = on ? .7 : 0; }
export function face(n, emo){ if(n.userData.kind === "chef" && n.userData.emo !== emo) setEmo(n, emo, emo === "h" ? 1 : 0); }

// ---------- 敵の 頭の上の 体力ゲージ ----------
export function hpBar(n, y){
    const bar = new T.Group(); bar.position.y = y;
    const bg = mesh(new T.PlaneGeometry(1.14, .18), new T.MeshBasicMaterial({color: 0x1a0c28, transparent: true, opacity: .85, depthTest: false}), 0, 0, 0, bar);
    const fg = mesh(new T.PlaneGeometry(1.02, .1), new T.MeshBasicMaterial({color: 0xff4a6a, transparent: true, depthTest: false, depthWrite: false}), 0, 0, .004, bar);
    const hi = mesh(new T.PlaneGeometry(1.02, .035), new T.MeshBasicMaterial({color: 0xffb8c8, transparent: true, depthTest: false, depthWrite: false}), 0, .03, .006, bar);
    bg.renderOrder = 997; fg.renderOrder = 998; hi.renderOrder = 999; bg.userData.keep = fg.userData.keep = hi.userData.keep = true;
    n.add(bar); n.userData.hpBar = bar; n.userData.hpFg = fg; n.userData.hpHi = hi;
    return bar;
}
export function setHp(n, r){ const u = n.userData; if(!u.hpFg) return; r = Math.max(.001, Math.min(1, r)); [u.hpFg, u.hpHi].forEach((m) => { m.scale.x = r; m.position.x = -(1 - r) * .51; }); }
// 足もとの 光る 輪（味方は 青、ライバルは 赤）
export function teamRing(n, color, r){
    const a = mesh(new T.RingGeometry(r * .8, r, 36), new T.MeshBasicMaterial({color, transparent: true, opacity: .95, side: T.DoubleSide, depthWrite: false}), 0, .05, 0, n); a.rotation.x = -Math.PI / 2;
    const b = mesh(new T.CircleGeometry(r * 1.5, 32), new T.MeshBasicMaterial({map: sprite("glow"), color, transparent: true, opacity: .45, blending: T.AdditiveBlending, depthWrite: false}), 0, .045, 0, n); b.rotation.x = -Math.PI / 2;
    a.userData.keep = b.userData.keep = true; n.userData.ring = a;
}
