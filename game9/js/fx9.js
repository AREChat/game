"use strict";
// ===== AREshoot：派手な演出（つぶ・光の弾・爆発・数字・見出し・ゆれ・花火・食べもの弾）=====
import {T, TAU, rand, pick, toon, mesh, sprite, bake, roundBox} from "./art9.js";

// ---------- つぶ（大きさ・色・こさを 1つぶ ごとに）----------
function cloudOf(scene, kind, cap, additive){
    const geo = new T.BufferGeometry();
    const P = new Float32Array(cap * 3), C = new Float32Array(cap * 4), S = new Float32Array(cap);
    geo.setAttribute("position", new T.BufferAttribute(P, 3)); geo.setAttribute("rgba", new T.BufferAttribute(C, 4)); geo.setAttribute("size", new T.BufferAttribute(S, 1));
    const mat = new T.ShaderMaterial({
        uniforms: {map: {value: sprite(kind)}, scale: {value: 600}},
        vertexShader: "attribute float size; attribute vec4 rgba; varying vec4 vC; uniform float scale; void main(){ vC = rgba; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = min(220.0, size * scale / max(0.6, -mv.z)); gl_Position = projectionMatrix * mv; }",
        fragmentShader: "uniform sampler2D map; varying vec4 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); vec4 c = vC * t; if(c.a < 0.015) discard; gl_FragColor = c;\n#include <colorspace_fragment>\n}",
        transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending
    });
    const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);
    const list = []; for(let i = 0; i < cap; i++) list.push({on: false});
    let next = 0;
    const col = new T.Color();
    return {
        mat,
        add(o){
            const p = list[next]; next = (next + 1) % cap;
            p.on = true; p.x = o.x; p.y = o.y; p.z = o.z; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0;
            p.life = p.max = o.life || .6; p.s0 = o.size || .3; p.s1 = o.end === undefined ? p.s0 * .2 : o.end; p.g = o.g || 0; p.drag = o.drag === undefined ? 1 : o.drag; p.a = o.alpha === undefined ? 1 : o.alpha;
            col.set(o.color === undefined ? 0xffffff : o.color); p.r = col.r; p.gr = col.g; p.b = col.b;
        },
        step(dt){
            for(let i = 0; i < cap; i++){
                const p = list[i];
                if(!p.on){ S[i] = 0; C[i * 4 + 3] = 0; continue; }
                p.life -= dt; if(p.life <= 0){ p.on = false; S[i] = 0; C[i * 4 + 3] = 0; continue; }
                const k = Math.pow(p.drag, dt * 60); p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.g * dt;
                p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
                if(p.y < .06 && p.g > 0){ p.y = .06; p.vy *= -.35; p.vx *= .7; p.vz *= .7; }
                const f = p.life / p.max;
                P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; S[i] = p.s1 + (p.s0 - p.s1) * f;
                C[i * 4] = p.r; C[i * 4 + 1] = p.gr; C[i * 4 + 2] = p.b; C[i * 4 + 3] = p.a * Math.min(1, f * 2.2);
            }
            geo.attributes.position.needsUpdate = true; geo.attributes.rgba.needsUpdate = true; geo.attributes.size.needsUpdate = true;
        }
    };
}

// ---------- 食べもの弾 ----------
function foodGeo(kind){
    const g = new T.Group();
    const s = (r, c, x, y, z, sx, sy, sz) => { const m = mesh(new T.SphereGeometry(r, 12, 10), toon(c), x || 0, y || 0, z || 0, g); if(sx !== undefined) m.scale.set(sx, sy, sz); return m; };
    const cy = (rt, rb, h, c, x, y, z, seg) => mesh(new T.CylinderGeometry(rt, rb, h, seg || 12), toon(c), x || 0, y || 0, z || 0, g);
    if(kind === "meat"){ s(.3, 0xb8622a, 0, 0, 0, 1, 1.15, 1); const b = cy(.055, .055, .34, 0xfff6e8, 0, .38, 0); s(.085, 0xfff6e8, -.06, .56, 0); s(.085, 0xfff6e8, .06, .56, 0); s(.11, 0xd8844a, .1, .06, .2); }
    else if(kind === "tomato"){ s(.32, 0xe8302a, 0, 0, 0, 1, .9, 1); for(let i = 0; i < 5; i++){ const a = i / 5 * TAU; const l = mesh(new T.ConeGeometry(.07, .22, 4), toon(0x3a9a3a), Math.sin(a) * .1, .29, Math.cos(a) * .1, g); l.rotation.set(Math.cos(a) * 1.4, 0, -Math.sin(a) * 1.4); } cy(.03, .03, .12, 0x2a7a2a, 0, .36, 0); }
    else if(kind === "sushi"){ mesh(roundBox(.36, .24, .56, .12), toon(0xfdfaf0), 0, -.07, 0, g); mesh(roundBox(.42, .14, .66, .07), toon(0xff7a4a), 0, .11, 0, g); mesh(roundBox(.43, .28, .14, .04), toon(0x14301c), 0, -.02, 0, g); }
    else if(kind === "bean"){ s(.3, 0x7a4420, 0, 0, 0, .85, .65, 1.15); mesh(roundBox(.05, .05, .5, .02), toon(0x3a1a08), 0, .2, 0, g); }
    else if(kind === "ice"){ const m = mesh(roundBox(.44, .44, .44, .1), toon(0xbfeaff), 0, 0, 0, g); mesh(new T.OctahedronGeometry(.2), toon(0xffffff), .1, .18, .1, g); }
    else if(kind === "candy"){ s(.25, 0xff5ab0); const t1 = mesh(new T.ConeGeometry(.17, .26, 8), toon(0xffe25a), -.34, 0, 0, g); t1.rotation.z = -Math.PI / 2; const t2 = mesh(new T.ConeGeometry(.17, .26, 8), toon(0xffe25a), .34, 0, 0, g); t2.rotation.z = Math.PI / 2; const r = mesh(new T.TorusGeometry(.25, .04, 6, 20), toon(0xffffff), 0, 0, 0, g); r.rotation.y = Math.PI / 2.6; }
    else if(kind === "fire"){ s(.26, 0xff7a1a); s(.17, 0xffd23a, 0, .06, 0); const c = mesh(new T.ConeGeometry(.2, .42, 8), toon(0xff5a1a), 0, .32, 0, g); }
    else if(kind === "wine"){ s(.27, 0x9a1a4a, 0, -.04, 0); const c = mesh(new T.ConeGeometry(.2, .36, 10), toon(0x9a1a4a), 0, .22, 0, g); s(.07, 0xffb8d0, .12, .03, .2); }
    else if(kind === "star"){ s(.22, 0xff9ae0); const dirs = new T.IcosahedronGeometry(1, 0).attributes.position, v = new T.Vector3(), seen = new Set(); for(let k = 0; k < dirs.count; k++){ v.fromBufferAttribute(dirs, k).normalize(); const key = v.x.toFixed(2) + v.y.toFixed(2) + v.z.toFixed(2); if(seen.has(key)) continue; seen.add(key); const c = mesh(new T.ConeGeometry(.08, .18, 6), toon(0xffc8ee), v.x * .27, v.y * .27, v.z * .27, g); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v); } }
    else if(kind === "heart"){ s(.2, 0xff4a8a, -.13, .08, 0); s(.2, 0xff4a8a, .13, .08, 0); const c = mesh(new T.ConeGeometry(.31, .42, 16), toon(0xff4a8a), 0, -.18, 0, g); c.rotation.x = Math.PI; c.scale.z = .62; }
    else if(kind === "cheese"){ const c = cy(.36, .36, .26, 0xffcf3a, 0, 0, 0, 3); s(.07, 0xd89a12, .06, .13, .04); s(.05, 0xd89a12, -.08, .13, -.05); s(.05, 0xd89a12, .12, .0, -.14); }
    else if(kind === "chili"){ const b = mesh(new T.ConeGeometry(.17, .62, 12), toon(0xe81a1a), 0, -.06, 0, g); b.rotation.x = Math.PI; s(.17, 0xe81a1a, 0, .24, 0, 1, .6, 1); cy(.03, .05, .16, 0x3a8a3a, .03, .38, 0); }
    else if(kind === "scone"){ cy(.27, .3, .22, 0xd89a4a, 0, -.08, 0); s(.28, 0xe8b868, 0, .07, 0, 1, .55, 1); s(.1, 0xc8202a, 0, .22, 0, 1, .6, 1); }
    else{ const d = cy(.34, .34, .12, 0xffcf2a, 0, 0, 0, 24); d.rotation.x = Math.PI / 2; const t = mesh(new T.TorusGeometry(.34, .05, 8, 24), toon(0xe8a010), 0, 0, 0, g); [-1, 1].forEach((k) => { const st = mesh(new T.OctahedronGeometry(.17), toon(0xfff6c0), 0, 0, k * .08, g); st.scale.z = .3; }); }
    const m = bake(g, null, new T.MeshToonMaterial({vertexColors: true}));
    return m.geometry;
}

export function makeFx(scene, camera, host){
    // host＝画面の上に かさねる 文字の 入れもの
    let dom = host.querySelector(".fx9dom");
    if(!dom){ dom = document.createElement("div"); dom.className = "fx9dom"; dom.setAttribute("aria-hidden", "true"); host.appendChild(dom); }
    dom.textContent = "";
    const glowC = cloudOf(scene, "glow", 520, true), starC = cloudOf(scene, "star", 260, true), conf = cloudOf(scene, "square", 360, false), smoke = cloudOf(scene, "smoke", 160, false), hearts = cloudOf(scene, "heart", 80, false);
    const clouds = [glowC, starC, conf, smoke, hearts];
    const CONF = [0xff5a6a, 0xffd23a, 0x5ac8ff, 0x8ae86a, 0xb07aff, 0xffffff, 0xff9a3c];

    // 光の 線（うった 弾）
    const beamGeo = new T.CylinderGeometry(1, 1, 1, 8, 1, true); beamGeo.rotateX(Math.PI / 2); beamGeo.translate(0, 0, .5);
    const beams = [];
    for(let i = 0; i < 18; i++){
        const mk = (op) => new T.Mesh(beamGeo, new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false}));
        const core = mk(1), halo = mk(.5); core.visible = halo.visible = false; scene.add(core, halo); beams.push({core, halo, t: 0, max: .12, w: .05});
    }
    let bi = 0;
    // 発射の 光
    const muzzle = new T.Sprite(new T.SpriteMaterial({map: sprite("spark"), color: 0xffe28a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false})); scene.add(muzzle);
    const mLight = new T.PointLight(0xffc86a, 0, 12, 1.8); scene.add(mLight);
    const boomLight = new T.PointLight(0xff9a3a, 0, 26, 1.6); scene.add(boomLight);
    let mT = 0, boomT = 0;
    // 衝撃の 輪
    const rings = [];
    const ringGeo = new T.RingGeometry(.82, 1, 48); ringGeo.rotateX(-Math.PI / 2);
    for(let i = 0; i < 10; i++){ const m = new T.Mesh(ringGeo, new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide})); m.visible = false; scene.add(m); rings.push({m, t: 0, max: .5, r: 3}); }
    let ri = 0;
    let shakeAmp = 0;
    const v = new T.Vector3(), popups = [];

    const fx = {
        dom,
        setScale(h){ const s = h / (2 * Math.tan(camera.fov * Math.PI / 360)); for(const c of clouds) c.mat.uniforms.scale.value = s; },
        beam(a, b, color, w, life){
            const o = beams[bi]; bi = (bi + 1) % beams.length;
            const len = a.distanceTo(b); if(len < .05) return;
            [o.core, o.halo].forEach((m) => { m.position.copy(a); m.lookAt(b); m.visible = true; });
            o.core.scale.set(w * .42, w * .42, len); o.halo.scale.set(w * 1.5, w * 1.5, len);
            o.core.material.color.set(0xffffff); o.halo.material.color.set(color); o.t = o.max = life || .13; o.w = w;
            const n = Math.min(10, Math.floor(len / 2.2));
            for(let i = 1; i <= n; i++){ const f = i / (n + 1); glowC.add({x: a.x + (b.x - a.x) * f + rand(-.1, .1), y: a.y + (b.y - a.y) * f + rand(-.1, .1), z: a.z + (b.z - a.z) * f + rand(-.1, .1), color, size: w * 3, life: rand(.1, .24), end: 0}); }
        },
        flash(pos, color, big){ muzzle.position.copy(pos); muzzle.material.color.set(color); muzzle.material.opacity = 1; muzzle.material.rotation = rand(0, TAU); muzzle.scale.setScalar(big ? 1.25 : .75); mLight.position.copy(pos); mLight.color.set(color); mLight.intensity = big ? 16 : 7; mT = .08; },
        hit(x, y, z, color, big){
            const n = big ? 16 : 9;
            for(let i = 0; i < n; i++){ const a = rand(0, TAU), s = rand(2, big ? 8 : 5.5); starC.add({x, y, z, vx: Math.cos(a) * s, vy: rand(0, 4), vz: Math.sin(a) * s, color: i % 3 ? color : 0xffffff, size: rand(.22, big ? .55 : .4), life: rand(.16, .4), g: 8, drag: .93}); }
            glowC.add({x, y, z, color, size: big ? 2.4 : 1.4, end: .2, life: .14});
        },
        puff(x, y, z, color, n, s){ for(let i = 0; i < (n || 6); i++){ smoke.add({x: x + rand(-.3, .3), y: y + rand(-.2, .3), z: z + rand(-.3, .3), vx: rand(-1.2, 1.2), vy: rand(.3, 1.6), vz: rand(-1.2, 1.2), color: color === undefined ? 0xffffff : color, size: s || 1.1, end: (s || 1.1) * 1.9, life: rand(.4, .8), alpha: .75, drag: .93}); } },
        ring(x, z, color, r, life, y){ const o = rings[ri]; ri = (ri + 1) % rings.length; o.m.position.set(x, y === undefined ? .12 : y, z); o.m.material.color.set(color); o.m.visible = true; o.t = o.max = life || .5; o.r = r; },
        confetti(x, y, z, n, spread){ for(let i = 0; i < n; i++){ const a = rand(0, TAU), s = rand(1, spread || 5); conf.add({x, y, z, vx: Math.cos(a) * s, vy: rand(2.5, 8), vz: Math.sin(a) * s, color: pick(CONF), size: rand(.16, .3), end: .14, life: rand(.8, 1.6), g: 11, drag: .965}); } },
        stars(x, y, z, n, color){ for(let i = 0; i < n; i++){ const a = i / n * TAU; starC.add({x, y, z, vx: Math.cos(a) * rand(2, 4.5), vy: rand(2, 6), vz: Math.sin(a) * rand(2, 4.5), color: color || pick(CONF), size: rand(.45, .8), end: .1, life: rand(.5, .9), g: 9, drag: .96}); } },
        hearts(x, y, z, n){ for(let i = 0; i < n; i++) hearts.add({x: x + rand(-.5, .5), y: y + rand(-.2, .4), z: z + rand(-.5, .5), vx: rand(-.6, .6), vy: rand(1.2, 2.6), vz: rand(-.6, .6), color: pick([0xff6a9a, 0xff9ac8, 0xff4a6a]), size: rand(.35, .55), end: .2, life: rand(.6, 1.1), drag: .97}); },
        aura(x, y, z, color){ starC.add({x: x + rand(-.8, .8), y: y + rand(0, .5), z: z + rand(-.8, .8), vy: rand(1, 2.4), color, size: rand(.2, .42), end: .05, life: rand(.5, .9)}); },
        dust(x, z){ smoke.add({x: x + rand(-.2, .2), y: .14, z: z + rand(-.2, .2), vx: rand(-.4, .4), vy: rand(.2, .7), vz: rand(-.4, .4), color: 0xfff0dc, size: .35, end: .8, life: rand(.3, .5), alpha: .5, drag: .9}); },
        boom(x, z, color){
            fx.ring(x, z, 0xffd86a, 4.4, .55); fx.ring(x, z, color || 0xff6a2a, 3.2, .4, .5);
            glowC.add({x, y: 1.2, z, color: 0xffffff, size: 5, end: 1, life: .18}); glowC.add({x, y: 1.2, z, color: 0xff9a2a, size: 8, end: 2, life: .4});
            for(let i = 0; i < 46; i++){ const a = rand(0, TAU), s = rand(2, 11); starC.add({x, y: rand(.5, 1.5), z, vx: Math.cos(a) * s, vy: rand(1, 9), vz: Math.sin(a) * s, color: pick([0xffd23a, 0xff8a1a, 0xffffff, 0xff4a2a]), size: rand(.25, .7), life: rand(.35, .8), g: 12, drag: .94}); }
            fx.puff(x, .9, z, 0x8a6a6a, 14, 1.8); fx.confetti(x, 1, z, 26, 6);
            boomLight.position.set(x, 2.5, z); boomLight.intensity = 260; boomT = .35; fx.shake(.45);
        },
        // たおした とき（やっつける のでは なく「まんぷくで かえる」）
        poof(x, z, big){
            fx.puff(x, 1.1, z, 0xffffff, big ? 26 : 12, big ? 1.9 : 1.2);
            fx.stars(x, 1.5, z, big ? 24 : 9); fx.confetti(x, 1.3, z, big ? 90 : 28, big ? 8 : 4.5); fx.hearts(x, 1.6, z, big ? 18 : 4);
            fx.ring(x, z, 0xffe25a, big ? 5 : 2.2, big ? .8 : .45);
            if(big){ boomLight.position.set(x, 3, z); boomLight.intensity = 300; boomT = .6; fx.shake(.7); }
        },
        firework(x, y, z){
            const col = pick([0xff5a8a, 0xffe25a, 0x5ad8ff, 0x9aff7a, 0xc88aff, 0xff9a3a]);
            for(let i = 0; i < 60; i++){ const a = rand(0, TAU), u = rand(-1, 1), rr = Math.sqrt(1 - u * u), s = rand(7, 9.5); starC.add({x, y, z, vx: Math.cos(a) * rr * s, vy: u * s + 1, vz: Math.sin(a) * rr * s, color: i % 7 ? col : 0xffffff, size: rand(.6, 1.2), end: .15, life: rand(.8, 1.4), g: 3.4, drag: .955}); }
            glowC.add({x, y, z, color: col, size: 9, end: 2, life: .35});
        },
        shake(a){ shakeAmp = Math.max(shakeAmp, a); },
        applyShake(){ if(shakeAmp > .004){ camera.position.x += rand(-shakeAmp, shakeAmp) * .5; camera.position.y += rand(-shakeAmp, shakeAmp) * .45; camera.position.z += rand(-shakeAmp, shakeAmp) * .5; } },
        // 3Dの 場所に 文字（ダメージの 数字など）
        popup(x, y, z, text, cls){
            v.set(x, y, z).project(camera); if(v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) return;
            const e = document.createElement("span"); e.className = "fx9pop " + (cls || ""); e.textContent = text;
            e.style.left = ((v.x + 1) / 2 * 100) + "%"; e.style.top = ((1 - v.y) / 2 * 100) + "%";
            e.style.setProperty("--dx", Math.round(rand(-18, 18)) + "px");
            dom.appendChild(e); popups.push(e); if(popups.length > 22) popups.shift().remove();
            setTimeout(() => { e.remove(); const i = popups.indexOf(e); if(i >= 0) popups.splice(i, 1); }, 850);
        },
        banner(title, sub, cls, ms){
            dom.querySelectorAll(".fx9banner").forEach((n) => n.remove());
            const e = document.createElement("div"); e.className = "fx9banner " + (cls || "");
            const b = document.createElement("b"); b.textContent = title; e.appendChild(b);
            if(sub){ const s = document.createElement("small"); s.textContent = sub; e.appendChild(s); }
            e.style.animationDuration = ((ms || 1800) / 1000) + "s";
            dom.appendChild(e); setTimeout(() => e.remove(), ms || 1800);
        },
        clear(){ dom.textContent = ""; popups.length = 0; },
        update(dt){
            for(const c of clouds) c.step(dt);
            for(const o of beams){ if(o.t > 0){ o.t -= dt; const f = Math.max(0, o.t / o.max); o.core.material.opacity = f; o.halo.material.opacity = f * .6; if(o.t <= 0) o.core.visible = o.halo.visible = false; } }
            if(mT > 0){ mT -= dt; if(mT <= 0){ muzzle.material.opacity = 0; mLight.intensity = 0; } }
            if(boomT > 0){ boomT -= dt; boomLight.intensity *= Math.pow(.86, dt * 60); if(boomT <= 0) boomLight.intensity = 0; }
            for(const o of rings){ if(o.t > 0){ o.t -= dt; const f = 1 - Math.max(0, o.t / o.max); const s = .3 + (o.r - .3) * (1 - Math.pow(1 - f, 3)); o.m.scale.set(s, 1, s); o.m.material.opacity = (1 - f) * .9; if(o.t <= 0) o.m.visible = false; } }
            shakeAmp *= Math.pow(.86, dt * 60);
        }
    };
    return fx;
}

// 敵の 弾：ステージごとの 食べもの（まとめて 1回で 描く）
export function makeFoodBullets(scene, kind, color, cap){
    const geo = foodGeo(kind);
    const inst = new T.InstancedMesh(geo, new T.MeshToonMaterial({vertexColors: true, emissive: 0x553322, emissiveIntensity: .55}), cap);
    inst.frustumCulled = false; scene.add(inst);
    const g2 = new T.BufferGeometry(), P = new Float32Array(cap * 3);
    g2.setAttribute("position", new T.BufferAttribute(P, 3));
    const halo = new T.Points(g2, new T.PointsMaterial({size: 1.5, map: sprite("glow"), color, transparent: true, opacity: .85, depthWrite: false, blending: T.AdditiveBlending}));
    halo.frustumCulled = false; scene.add(halo);
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), one = new T.Vector3(1.05, 1.05, 1.05), zero = new T.Vector3(0, 0, 0);
    return {
        set(i, alive, x, z, t){
            if(alive){ p.set(x, 1.1, z); e.set(t * 4.2 + i, t * 5.5 + i * .7, 0); q.setFromEuler(e); m.compose(p, q, one); P[i * 3] = x; P[i * 3 + 1] = 1.1; P[i * 3 + 2] = z; }
            else{ m.compose(p.set(0, -5, 0), q.identity(), zero); P[i * 3] = 0; P[i * 3 + 1] = -50; P[i * 3 + 2] = 0; }
            inst.setMatrixAt(i, m);
        },
        commit(){ inst.instanceMatrix.needsUpdate = true; g2.attributes.position.needsUpdate = true; }
    };
}
