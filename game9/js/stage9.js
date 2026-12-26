"use strict";
// ===== AREshoot：14皿の舞台（雰囲気と 空間）=====
//   すべて プログラムで つくった オリジナルの かざり。こわい・気持ち悪い 見た目の ものは 出しません。実在の 場所・作品は まねしません。
import {T, TAU, rng, pick, toon, lamb, basic, mesh, canvasTex, css, mix, sprite, bake, roundBox} from "./art9.js";

const A = 22.5;                                   // 壁の 位置（動けるのは ±22）
const box = (p, w, h, d, m, x, y, z, ry) => { const o = mesh(new T.BoxGeometry(w, h, d), m, x, y, z, p); if(ry) o.rotation.y = ry; return o; };
const cyl = (p, rt, rb, h, m, x, y, z, seg, open) => mesh(new T.CylinderGeometry(rt, rb, h, seg || 16, 1, !!open), m, x, y, z, p);
const sph = (p, r, m, x, y, z, ws, hs) => mesh(new T.SphereGeometry(r, ws || 14, hs || 10), m, x, y, z, p);
const cone = (p, r, h, m, x, y, z, seg) => mesh(new T.ConeGeometry(r, h, seg || 12), m, x, y, z, p);
const tor = (p, r, t, m, x, y, z, arc, ts) => mesh(new T.TorusGeometry(r, t, 8, ts || 32, arc === undefined ? TAU : arc), m, x, y, z, p);
const lathe = (p, pts, m, x, y, z, seg) => mesh(new T.LatheGeometry(pts.map(([r, h]) => new T.Vector2(r, h)), seg || 24), m, x, y, z, p);
const keep = (o) => { o.userData.keep = true; return o; };
const DS = {side: T.DoubleSide};

// 4つの 辺：u＝辺に そった 位置、d＝壁より 外へ の きょり
function at(side, u, d){
    if(side === 0) return [u, -(A + d), 0];
    if(side === 1) return [-u, A + d, Math.PI];
    if(side === 2) return [-(A + d), -u, Math.PI / 2];
    return [A + d, u, -Math.PI / 2];
}
function around(n, d, fn){ for(let s = 0; s < 4; s++) for(let i = 0; i < n; i++){ const u = -A + (i + .5) * (2 * A / n); const [x, z, ry] = at(s, u, d); fn(x, z, ry, s, i); } }
function ring(n, r, fn){ for(let i = 0; i < n; i++){ const a = i / n * TAU; fn(Math.sin(a) * r, Math.cos(a) * r, a, i); } }

// ---------- 空 ----------
function sky(S, stops, stars){
    const t = canvasTex(4, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); stops.forEach(([p, c]) => g.addColorStop(p, css(c))); x.fillStyle = g; x.fillRect(0, 0, 4, 256); });
    const s = mesh(new T.SphereGeometry(92, 24, 16), new T.MeshBasicMaterial({map: t, side: T.BackSide, fog: false, depthWrite: false}), 0, 0, 0, S.root); s.renderOrder = -2; keep(s);
    if(stars){
        const r = rng(7 + stars), P = new Float32Array(stars * 3);
        for(let i = 0; i < stars; i++){ const a = r() * TAU, h = .08 + r() * .9, rr = Math.sqrt(1 - h * h) * 86; P[i * 3] = Math.cos(a) * rr; P[i * 3 + 1] = h * 86; P[i * 3 + 2] = Math.sin(a) * rr; }
        const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3));
        const p = new T.Points(g, new T.PointsMaterial({size: 1.1, map: sprite("glow"), color: 0xfff4d8, transparent: true, depthWrite: false, fog: false, sizeAttenuation: true})); p.renderOrder = -1; S.root.add(p);
    }
}
function moon(S, x, y, z, r, color){
    const m = mesh(new T.SphereGeometry(r, 24, 18), new T.MeshBasicMaterial({color, fog: false}), x, y, z, S.root); keep(m);
    const g = new T.Sprite(new T.SpriteMaterial({map: sprite("glow"), color, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, fog: false})); g.scale.setScalar(r * 6); g.position.set(x, y, z); S.root.add(g);
}
function clouds(S, n, color, y0, y1, op){
    const r = rng(33 + n), list = [];
    for(let i = 0; i < n; i++){
        const g = new T.Group(); const a = r() * TAU, d = 55 + r() * 22;
        g.position.set(Math.cos(a) * d, y0 + r() * (y1 - y0), Math.sin(a) * d); S.root.add(g);
        for(let k = 0; k < 4; k++){ const sp = new T.Sprite(new T.SpriteMaterial({map: sprite("smoke"), color, transparent: true, opacity: op || .8, depthWrite: false, fog: false})); sp.scale.set(9 + r() * 7, 5 + r() * 3, 1); sp.position.set((k - 1.5) * 3.6, r() * 1.4, r()); g.add(sp); }
        list.push(g);
    }
    S.tick.push((dt) => { for(const g of list){ const a = Math.atan2(g.position.z, g.position.x) + dt * .006, d = Math.hypot(g.position.x, g.position.z); g.position.x = Math.cos(a) * d; g.position.z = Math.sin(a) * d; } });
}

// ---------- 床 ----------
function floorTex(kind, c){
    const N = 512, r = rng(101 + kind.length * 7 + c[0] % 97);
    return canvasTex(N, N, (x) => {
        const fill = (col) => { x.fillStyle = col; x.fillRect(0, 0, N, N); };
        const tile = (n, a, b, line) => { const s = N / n; for(let i = 0; i < n; i++) for(let j = 0; j < n; j++){ x.fillStyle = (i + j) % 2 ? css(a) : css(b); x.fillRect(i * s, j * s, s, s); } if(line){ x.strokeStyle = line; x.lineWidth = 4; for(let i = 0; i <= n; i++){ x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, N); x.moveTo(0, i * s); x.lineTo(N, i * s); x.stroke(); } } };
        const speck = (n, cols, s0, s1) => { for(let i = 0; i < n; i++){ x.fillStyle = cols[i % cols.length]; const s = s0 + r() * (s1 - s0); x.beginPath(); x.ellipse(r() * N, r() * N, s, s * (.5 + r() * .5), r() * 3, 0, TAU); x.fill(); } };
        if(kind === "stone"){
            fill(css(c[0])); const s = N / 4;
            for(let j = 0; j < 4; j++) for(let i = 0; i < 4; i++){ x.fillStyle = css(mix(c[1], c[0], r() * .7)); x.beginPath(); x.roundRect(i * s + 5 + (j % 2) * s / 2 - s / 4, j * s + 5, s - 10, s - 10, 18); x.fill(); }
            if(c[2] !== undefined){ x.strokeStyle = css(c[2]); x.lineWidth = 3; x.shadowColor = css(c[2]); x.shadowBlur = 14; for(let k = 0; k < 7; k++){ let px = r() * N, py = r() * N; x.beginPath(); x.moveTo(px, py); for(let i = 0; i < 5; i++){ px += (r() - .5) * 70; py += (r() - .5) * 70; x.lineTo(px, py); } x.stroke(); } x.shadowBlur = 0; }
        }else if(kind === "sand"){ fill(css(c[0])); speck(2600, [css(c[1]), css(c[2])], 1, 3); }
        else if(kind === "wood"){
            const h = N / 8; for(let j = 0; j < 8; j++){ x.fillStyle = css(mix(c[0], c[1], r())); x.fillRect(0, j * h, N, h - 3); x.fillStyle = css(c[2]); x.fillRect(0, j * h + h - 3, N, 3); const cut = r() * N; x.fillRect(cut, j * h, 4, h); x.globalAlpha = .25; for(let k = 0; k < 4; k++){ x.fillRect(r() * N, j * h + 8 + r() * (h - 18), 60 + r() * 100, 3); } x.globalAlpha = 1; }
        }else if(kind === "tile"){ tile(4, c[0], c[1], c[2] !== undefined ? css(c[2]) : null); }
        else if(kind === "ice"){
            fill(css(c[0])); speck(60, ["rgba(255,255,255,.22)", "rgba(180,230,255,.25)"], 20, 60);
            x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; for(let k = 0; k < 14; k++){ let px = r() * N, py = r() * N; x.beginPath(); x.moveTo(px, py); for(let i = 0; i < 4; i++){ px += (r() - .5) * 90; py += (r() - .5) * 90; x.lineTo(px, py); } x.stroke(); }
        }else if(kind === "candy"){ tile(4, c[0], c[1]); for(let i = 0; i < 130; i++){ x.save(); x.translate(r() * N, r() * N); x.rotate(r() * TAU); x.fillStyle = ["#ff5a8a", "#ffd23a", "#5ac8ff", "#8ae86a", "#b07aff"][i % 5]; x.beginPath(); x.roundRect(-9, -3, 18, 6, 3); x.fill(); x.restore(); } }
        else if(kind === "metal"){
            fill(css(c[0])); const s = N / 2;
            for(let j = 0; j < 2; j++) for(let i = 0; i < 2; i++){ x.strokeStyle = css(c[1]); x.lineWidth = 8; x.strokeRect(i * s + 6, j * s + 6, s - 12, s - 12); x.fillStyle = css(c[1]); [[20, 20], [s - 20, 20], [20, s - 20], [s - 20, s - 20]].forEach(([a, b]) => { x.beginPath(); x.arc(i * s + a, j * s + b, 7, 0, TAU); x.fill(); }); x.strokeStyle = css(c[2]); x.lineWidth = 5; x.shadowColor = css(c[2]); x.shadowBlur = 12; for(let k = 0; k < 4; k++){ x.beginPath(); x.moveTo(i * s + 50, j * s + 60 + k * 45); x.lineTo(i * s + s - 50, j * s + 60 + k * 45); x.stroke(); } x.shadowBlur = 0; }
        }else if(kind === "carpet"){
            fill(css(c[0])); x.strokeStyle = css(c[1]); x.lineWidth = 5;
            for(let i = -1; i <= 4; i++){ x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128 + N, N); x.moveTo(i * 128 + 128, 0); x.lineTo(i * 128 + 128 - N, N); x.stroke(); }
            x.fillStyle = css(c[2]); for(let i = 0; i <= 4; i++) for(let j = 0; j <= 4; j++){ x.beginPath(); x.moveTo(i * 128, j * 128 - 14); x.lineTo(i * 128 + 14, j * 128); x.lineTo(i * 128, j * 128 + 14); x.lineTo(i * 128 - 14, j * 128); x.closePath(); x.fill(); }
        }else if(kind === "stars"){
            fill(css(c[0])); speck(30, ["rgba(180,120,255,.12)", "rgba(255,150,220,.10)"], 30, 80);
            for(let i = 0; i < 40; i++){ const px = r() * N, py = r() * N, s = 3 + r() * 9; x.fillStyle = i % 3 ? css(c[1]) : css(c[2]); x.beginPath(); for(let k = 0; k < 10; k++){ const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? s * .45 : s; x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.closePath(); x.fill(); }
        }else if(kind === "grass"){
            fill(css(c[0])); speck(900, [css(c[1]), css(mix(c[0], 0x000000, .12))], 2, 6);
            for(let i = 0; i < 60; i++){ const px = r() * N, py = r() * N, col = ["#fff", "#ffe25a", "#ff9ac8", "#b8d8ff"][i % 4]; x.fillStyle = col; for(let k = 0; k < 5; k++){ const a = k / 5 * TAU; x.beginPath(); x.arc(px + Math.cos(a) * 5, py + Math.sin(a) * 5, 4, 0, TAU); x.fill(); } x.fillStyle = "#f2a020"; x.beginPath(); x.arc(px, py, 3, 0, TAU); x.fill(); }
        }else if(kind === "track"){
            fill(css(c[0])); speck(1500, ["rgba(255,255,255,.10)", "rgba(0,0,0,.10)"], 1, 3);
            x.fillStyle = "rgba(255,255,255,.85)"; x.fillRect(0, 0, N, 7); x.fillRect(0, N / 2, N, 7); x.fillRect(0, 0, 4, N);
        }
    }, {repeat: kind === "stars" || kind === "carpet" ? [7, 7] : [9, 9]});
}
function floor(S, kind, colors, emblem){
    const m = mesh(new T.PlaneGeometry(62, 62), new T.MeshLambertMaterial({map: floorTex(kind, colors)}), 0, 0, 0, S.root); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; keep(m);
    const out = mesh(new T.RingGeometry(30, 92, 48), new T.MeshLambertMaterial({color: mix(colors[0], 0x000000, .45)}), 0, -.02, 0, S.root); out.rotation.x = -Math.PI / 2; keep(out);
    if(emblem){
        const t = canvasTex(512, 512, (x) => { x.translate(256, 256); emblem(x); });
        const e = mesh(new T.PlaneGeometry(17, 17), new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, opacity: .9}), 0, .012, 0, S.root); e.rotation.x = -Math.PI / 2; keep(e);
    }
}
function circles(x, col, rs, w){ x.strokeStyle = col; rs.forEach((r, i) => { x.lineWidth = i ? w * .6 : w; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }); }
function star(x, col, n, r1, r2){ x.fillStyle = col; x.beginPath(); for(let i = 0; i < n * 2; i++){ const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : r1; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); }

// ---------- 光 ----------
function lights(S, o){
    S.root.add(new T.HemisphereLight(o.sky, o.ground, o.hemi));
    const sun = new T.DirectionalLight(o.sun, o.sunI); sun.position.set(12, 24, 9); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); const c = sun.shadow.camera; c.left = -28; c.right = 28; c.top = 28; c.bottom = -28; c.far = 80; sun.shadow.bias = -.0006;
    S.root.add(sun);
    S.root.add(new T.AmbientLight(0xffffff, o.amb === undefined ? .45 : o.amb));
    (o.points || []).forEach(([col, x, y, z, pow], i) => { const p = new T.PointLight(col, pow || 90, 24, 1.7); p.position.set(x, y, z); S.root.add(p); if(o.flicker) S.tick.push((dt, t) => { p.intensity = (pow || 90) * (.82 + Math.sin(t * 11 + i * 2) * .1 + Math.sin(t * 23 + i) * .08); }); });
}

// ---------- ただよう もの（雪・花びら・火の粉・紙ふぶき など）----------
function ambient(S, kind, colors, n, size, o){
    o = o || {};
    const r = rng(55 + n), P = new Float32Array(n * 3), C = new Float32Array(n * 3), V = [];
    const col = new T.Color();
    for(let i = 0; i < n; i++){
        P[i * 3] = (r() - .5) * 46; P[i * 3 + 1] = r() * (o.top || 12); P[i * 3 + 2] = (r() - .5) * 46;
        col.set(colors[i % colors.length]); C[i * 3] = col.r; C[i * 3 + 1] = col.g; C[i * 3 + 2] = col.b;
        V.push({v: (o.vy === undefined ? -.8 : o.vy) * (.6 + r() * .8), ph: r() * TAU, sw: .6 + r() * 1.6, am: (o.sway === undefined ? .6 : o.sway) * (.4 + r())});
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("color", new T.BufferAttribute(C, 3));
    const pts = new T.Points(g, new T.PointsMaterial({size, map: sprite(kind), vertexColors: true, transparent: true, opacity: o.opacity || 1, depthWrite: false, alphaTest: .02, blending: o.add ? T.AdditiveBlending : T.NormalBlending}));
    pts.frustumCulled = false; S.root.add(pts);
    const top = o.top || 12;
    S.tick.push((dt, t) => {
        for(let i = 0; i < n; i++){
            const v = V[i]; let y = P[i * 3 + 1] + v.v * dt;
            if(y < 0) y += top; else if(y > top) y -= top;
            P[i * 3 + 1] = y; P[i * 3] += Math.sin(t * v.sw + v.ph) * v.am * dt; P[i * 3 + 2] += Math.cos(t * v.sw * .8 + v.ph) * v.am * dt * .6;
        }
        g.attributes.position.needsUpdate = true;
        if(o.twinkle) pts.material.opacity = .65 + Math.sin(t * 4) * .35;
    });
}
function flame(S, x, y, z, s, color){
    const mk = (col, sc) => { const sp = new T.Sprite(new T.SpriteMaterial({map: sprite("glow"), color: col, transparent: true, blending: T.AdditiveBlending, depthWrite: false})); sp.position.set(x, y, z); sp.scale.set(sc, sc * 1.4, 1); S.root.add(sp); return sp; };
    const a = mk(color || 0xff7a1a, s * 1.9), b = mk(0xffe28a, s * .9), ph = x * 3 + z;
    S.tick.push((dt, t) => { const k = 1 + Math.sin(t * 13 + ph) * .14 + Math.sin(t * 29 + ph) * .08; a.scale.set(s * 1.9 * k, s * 2.7 * k, 1); b.scale.set(s * .9, s * 1.3 * k, 1); b.position.y = y - .1 * s + Math.sin(t * 17 + ph) * .05 * s; });
}
// 動かす かざり（ゆれる・まわる・うかぶ）
const spin = (S, o, sp) => S.tick.push((dt) => { o.rotation.y += sp * dt; });
const bob = (S, o, amp, sp, ph) => { const y = o.position.y; S.tick.push((dt, t) => { o.position.y = y + Math.sin(t * sp + (ph || 0)) * amp; }); };
// 旗の ひも
function bunting(S, p, x0, z0, x1, z1, y, n, cols){
    for(let i = 0; i < n; i++){
        const f = (i + .5) / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, sag = Math.sin(f * Math.PI) * -1.1;
        const t = mesh(new T.ConeGeometry(.42, .9, 3), toon(cols[i % cols.length], DS), x, y + sag, z, p); t.rotation.set(Math.PI, Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2, 0); t.scale.z = .15;
    }
}
function balloon(S, x, y, z, color){
    const g = new T.Group(); g.position.set(x, y, z); S.root.add(g);
    sph(g, .9, toon(color), 0, 0, 0).scale.y = 1.18; cone(g, .2, .3, toon(color), 0, -1.12, 0, 8); box(g, .03, 2.4, .03, basic(0xffffff), 0, -2.4, 0);
    bake(g, null, new T.MeshToonMaterial({vertexColors: true})); bob(S, g, .5, .9, x + z);
}
function crowd(p, x, z, ry, rows, w, r){
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
    for(let j = 0; j < rows; j++){
        box(g, w, .5, 1.5, toon(j % 2 ? 0x8a5a3a : 0x7a4a2a), 0, 1 + j * 1.1, -j * 1.5);
        for(let i = 0; i < w / 1.15; i++){ const px = -w / 2 + .6 + i * 1.15 + (r() - .5) * .3, col = [0xff5a6a, 0x5ac8ff, 0xffd23a, 0x8ae86a, 0xb07aff, 0xffffff, 0xff9a3c][Math.floor(r() * 7)]; cyl(g, .2, .32, .55, toon(col), px, 1.5 + j * 1.1, -j * 1.5, 8); sph(g, .24, toon([0xffe0c2, 0xf2c59a, 0xc98a5e][Math.floor(r() * 3)]), px, 1.98 + j * 1.1, -j * 1.5, 8, 6); }
    }
    return g;
}
function pine(p, x, z, s, snow){
    cyl(p, .25 * s, .35 * s, 1.2 * s, toon(0x6a4028), x, .6 * s, z, 8);
    [[1.6, 2, 1.9], [1.25, 1.8, 3], [.85, 1.5, 4]].forEach(([r, h, y], i) => { cone(p, r * s, h * s, toon(i % 2 ? 0x2a7a4a : 0x23683f), x, y * s, z, 10); if(snow) cone(p, r * s * .55, h * s * .4, toon(0xf4faff), x, (y + h * .31) * s, z, 10); });
}
function tower(S, p, x, z, h, r, body, roof, win){
    cyl(p, r, r * 1.15, h, toon(body), x, h / 2, z, 12); cone(p, r * 1.45, r * 2.6, toon(roof), x, h + r * 1.3, z, 12);
    for(let i = 0; i < 3; i++){ const a = Math.atan2(-x, -z) + (i - 1) * .5; keep(box(p, r * .28, r * .55, r * .1, basic(win), x + Math.sin(a) * r * 1.02, h * (.45 + i * .17), z + Math.cos(a) * r * 1.02, a)); }
}
function lowWall(p, color, trim, h){
    h = h || 1.15;
    for(let s = 0; s < 4; s++){ const [x, z, ry] = at(s, 0, .35); box(p, 2 * A + 1.4, h, .7, toon(color), x, h / 2, z, ry); box(p, 2 * A + 1.4, .16, .86, toon(trim), x, h + .08, z, ry); }
    ring(4, A * Math.SQRT2 + .5, () => {});
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { cyl(p, .55, .65, h + .8, toon(color), a * (A + .35), (h + .8) / 2, b * (A + .35), 12); sph(p, .5, toon(trim), a * (A + .35), h + 1.1, b * (A + .35)); });
}
function tallWall(S, p, draw, repeat, h){
    const tex = canvasTex(512, 512, draw); tex.wrapS = T.RepeatWrapping; tex.repeat.set(repeat, 1);
    const mat = new T.MeshLambertMaterial({map: tex});
    for(let s = 0; s < 4; s++){ const [x, z, ry] = at(s, 0, .5); const m = mesh(new T.PlaneGeometry(2 * A + 1, h), mat, x, h / 2, z, S.root); m.rotation.y = ry; keep(m); box(p, 2 * A + 1.4, .5, .5, toon(0xd8a84a), x, h, z, ry); box(p, 2 * A + 1.4, .4, .3, toon(0x4a2a1a), x, .2, z, ry); }
}
function sign(S, text, w, h, x, y, z, ry, bg, fg, glowC){
    const t = canvasTex(512, Math.round(512 * h / w), (x2, W, H) => { x2.fillStyle = bg; x2.beginPath(); x2.roundRect(6, 6, W - 12, H - 12, 30); x2.fill(); x2.strokeStyle = fg; x2.lineWidth = 12; x2.stroke(); x2.fillStyle = fg; x2.textAlign = "center"; x2.textBaseline = "middle"; let fs = H * .62; do{ x2.font = "900 " + fs + "px 'Hiragino Maru Gothic ProN','Yu Gothic',sans-serif"; fs -= 4; }while(x2.measureText(text).width > W * .86 && fs > 12); if(glowC){ x2.shadowColor = glowC; x2.shadowBlur = 26; } x2.fillText(text, W / 2, H / 2 + 4); });
    const m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: t, transparent: true}), x, y, z, S.root); m.rotation.y = ry; keep(m); return m;
}

// ---------- かくれる もの（半径 1・高さ 約1.5 の 形）----------
const OB = {
    barrel(g, c, band){ lathe(g, [[0, 0], [.82, 0], [.98, .45], [1, .75], [.98, 1.05], [.82, 1.5], [0, 1.5]], toon(c || 0x9a5a2a), 0, 0, 0, 20); [.22, .75, 1.28].forEach((y) => { const t = tor(g, y === .75 ? 1 : .93, .055, toon(band || 0x4a4a58), 0, y, 0); t.rotation.x = Math.PI / 2; }); cyl(g, .84, .84, .06, toon(mix(c || 0x9a5a2a, 0xffffff, .25)), 0, 1.5, 0, 20); },
    cauldron(g, soup){ lathe(g, [[0, 0], [.66, .04], [.96, .42], [1, .82], [.86, 1.18], [.8, 1.28], [.94, 1.36], [.98, 1.46], [.84, 1.48]], toon(0x2c2a3c), 0, 0, 0, 24); keep(mesh(new T.CircleGeometry(.86, 24), basic(soup || 0x7aff6a), 0, 1.4, 0, g)).rotation.x = -Math.PI / 2; [[.3, .1, .2], [-.35, -.2, .15], [.05, -.42, .12], [-.1, .38, .1]].forEach(([x, z, r]) => keep(sph(g, r, basic(mix(soup || 0x7aff6a, 0xffffff, .45)), x, 1.42, z, 10, 8))); [-1, 1].forEach((k) => { const t = tor(g, .15, .05, toon(0x4a4860), k * .98, 1.05, 0); t.rotation.y = Math.PI / 2; }); const band = tor(g, .985, .04, toon(0x4a4860), 0, .82, 0, TAU, 28); band.rotation.x = Math.PI / 2; },
    crate(g, c){ cyl(g, .96, .96, 1.3, toon(c || 0xc8883a), 0, .65, 0, 8); [.1, .65, 1.2].forEach((y) => { const t = tor(g, .97, .06, toon(0x7a4a20), 0, y, 0, TAU, 8); t.rotation.x = Math.PI / 2; }); const cols = [0xff5a3a, 0xffa81a, 0xffd23a, 0x8ac83a]; for(let i = 0; i < 9; i++){ const a = i / 9 * TAU, r = i ? .55 : 0; sph(g, .28, toon(cols[i % 4]), Math.sin(a) * r, 1.44, Math.cos(a) * r, 10, 8); } },
    paella(g){ cyl(g, .72, .82, 1.0, toon(0x6a3a2a), 0, .5, 0, 18); cyl(g, 1, .86, .24, toon(0x3a3a48), 0, 1.12, 0, 28); cyl(g, .9, .9, .08, toon(0xffc83a), 0, 1.24, 0, 28); for(let i = 0; i < 14; i++){ const a = i * 2.4, r = .18 + (i % 5) * .15; const col = [0xff6a3a, 0x3aa84a, 0xffffff, 0xe83a3a][i % 4]; sph(g, .11, toon(col), Math.sin(a) * r, 1.3, Math.cos(a) * r, 8, 6); } [-1, 1].forEach((k) => { const t = tor(g, .16, .05, toon(0x3a3a48), k * 1.02, 1.14, 0, Math.PI); t.rotation.set(Math.PI / 2, 0, -k * Math.PI / 2); }); },
    tub(g){ cyl(g, 1, .94, 1.15, toon(0xe0b070), 0, .575, 0, 28); [.16, .95].forEach((y) => { const t = tor(g, .99, .05, toon(0xb8742a), 0, y, 0); t.rotation.x = Math.PI / 2; }); cyl(g, .9, .9, .1, toon(0xfdfaf0), 0, 1.18, 0, 28); [[0, 0, 0xff7a4a], [.5, .25, 0xe8364a], [-.5, .2, 0xffd23a], [.12, -.55, 0xff7a4a], [-.3, -.4, 0x3aa85a], [.45, -.3, 0xffffff], [-.1, .55, 0xe8364a]].forEach(([x, z, c], i) => { const m = mesh(roundBox(.42, .16, .24, .08), toon(c), x, 1.3, z, g); m.rotation.y = i; }); },
    sake(g, label){ lathe(g, [[0, 0], [.86, 0], [1, .3], [1, 1.25], [.86, 1.55], [0, 1.55]], toon(0xf2ead8), 0, 0, 0, 24); [.3, 1.25].forEach((y) => { const t = tor(g, 1, .07, toon(0xc8a860), 0, y, 0); t.rotation.x = Math.PI / 2; }); const t = canvasTex(128, 128, (x) => { x.fillStyle = "#c8202a"; x.beginPath(); x.arc(64, 64, 60, 0, TAU); x.fill(); x.fillStyle = "#fff"; x.font = "900 80px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(label || "祝", 64, 68); }); [0, Math.PI].forEach((a) => { const m = keep(mesh(new T.CircleGeometry(.48, 24), new T.MeshBasicMaterial({map: t, transparent: true}), Math.sin(a) * 1.012, .78, Math.cos(a) * 1.012, g)); m.rotation.y = a; }); },
    plates(g, c){ for(let i = 0; i < 8; i++){ cyl(g, .98 - (i % 2) * .05, .72, .13, toon(i % 2 ? (c || 0xffffff) : 0xf4f6ff), 0, .08 + i * .155, 0, 28); } const d = mesh(new T.SphereGeometry(.68, 24, 12, 0, TAU, 0, Math.PI / 2), toon(0xd8dce8), 0, 1.27, 0, g); d.scale.y = .7; sph(g, .11, toon(0xffd23a), 0, 1.8, 0); },
    cup(g, c, drink){ cyl(g, 1.02, .9, .16, toon(0xffffff), 0, .1, 0, 28); lathe(g, [[0, .18], [.5, .18], [.72, .4], [.82, 1.35], [.86, 1.5], [.76, 1.5], [.7, 1.4]], toon(c || 0xf4e4d0, DS), 0, 0, 0, 28); cyl(g, .72, .72, .05, toon(drink || 0x6a3a1a), 0, 1.36, 0, 24); const h = tor(g, .34, .1, toon(c || 0xf4e4d0), .92, .85, 0, Math.PI * 1.25); h.rotation.z = -Math.PI * .62; const hrt = keep(mesh(new T.CircleGeometry(.2, 20), basic(0xfff0e0), 0, 1.395, 0, g)); hrt.rotation.x = -Math.PI / 2; },
    snowman(g){ sph(g, .95, toon(0xffffff), 0, .72, 0, 20, 14).scale.y = .85; sph(g, .62, toon(0xffffff), 0, 1.72, 0, 18, 12); [-1, 1].forEach((k) => sph(g, .08, toon(0x1a1a2a), k * .2, 1.82, .56)); const n = cone(g, .09, .42, toon(0xff8a1a), 0, 1.68, .76, 8); n.rotation.x = Math.PI / 2; const t = tor(g, .46, .11, toon(0xe83a4a), 0, 1.33, 0); t.rotation.x = Math.PI / 2; cyl(g, .3, .34, .42, toon(0x2a4ac8), 0, 2.38, 0, 16); cyl(g, .5, .5, .08, toon(0x2a4ac8), 0, 2.2, 0, 16); [0, 1, 2].forEach((i) => sph(g, .09, toon(0x2a4ac8), 0, .55 + i * .28, .93 - i * .06)); },
    iceblock(g){ cyl(g, .94, 1, 1.4, toon(0xbfe8ff), 0, .7, 0, 8); cone(g, .42, .8, toon(0xe8fbff), .2, 1.75, .1, 6); cone(g, .3, .6, toon(0xd8f4ff), -.45, 1.66, -.1, 6); cone(g, .24, .45, toon(0xffffff), -.1, 1.6, .5, 6); keep(cyl(g, .5, .5, .9, new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .25, depthWrite: false}), 0, .7, 0, 8)); },
    cupcake(g, c){ cyl(g, .98, .74, .72, toon(0xc8883a), 0, .36, 0, 20); for(let i = 0; i < 20; i++){ const a = i / 20 * TAU; box(g, .06, .74, .06, toon(0xa86a2a), Math.sin(a) * .87, .36, Math.cos(a) * .87, a); } sph(g, .98, toon(c || 0xff9ac8), 0, .8, 0, 20, 12).scale.y = .42; sph(g, .72, toon(mix(c || 0xff9ac8, 0xffffff, .25)), 0, 1.08, 0, 18, 12).scale.y = .55; sph(g, .42, toon(c || 0xff9ac8), 0, 1.35, 0, 16, 10).scale.y = .7; sph(g, .18, toon(0xe8203a), 0, 1.66, 0); for(let i = 0; i < 16; i++){ const a = i * 2.3, r = .4 + (i % 4) * .14; box(g, .15, .05, .05, toon([0xffd23a, 0x5ac8ff, 0x8ae86a, 0xffffff][i % 4]), Math.sin(a) * r, 1.2 - r * .25, Math.cos(a) * r, a * 2); } },
    macaron(g){ const cols = [0xff8ab8, 0x9ae8b0, 0xffd86a]; cols.forEach((c, i) => { const y = .26 + i * .52; sph(g, 1 - i * .08, toon(c), 0, y + .09, 0, 20, 10).scale.y = .2; cyl(g, .9 - i * .08, .9 - i * .08, .14, toon(0xfff6e8), 0, y - .07, 0, 24); sph(g, 1 - i * .08, toon(c), 0, y - .22, 0, 20, 10).scale.y = .16; }); },
    cake(g, c){ cyl(g, 1, 1, .8, toon(0xfff2d8), 0, .4, 0, 28); cyl(g, 1.02, 1.02, .2, toon(c || 0xff7aa8), 0, .88, 0, 28); cyl(g, .66, .66, .55, toon(0xfff2d8), 0, 1.24, 0, 24); cyl(g, .68, .68, .14, toon(c || 0xff7aa8), 0, 1.55, 0, 24); for(let i = 0; i < 10; i++){ const a = i / 10 * TAU; sph(g, .15, toon(0xe8203a), Math.sin(a) * .83, 1.08, Math.cos(a) * .83, 10, 8); } sph(g, .2, toon(0xffffff), 0, 1.74, 0); },
    drum(g, c){ cyl(g, .98, .98, 1.3, toon(c || 0xc8242a), 0, .68, 0, 28); cyl(g, .94, .94, .1, toon(0xf4ead0), 0, 1.36, 0, 28); [.08, 1.3].forEach((y) => { const t = tor(g, .99, .07, toon(0xd8a84a), 0, y, 0); t.rotation.x = Math.PI / 2; }); for(let i = 0; i < 16; i++){ const a = i / 16 * TAU; sph(g, .06, toon(0xffd23a), Math.sin(a) * .99, 1.18, Math.cos(a) * .99, 6, 5); sph(g, .06, toon(0xffd23a), Math.sin(a) * .99, .2, Math.cos(a) * .99, 6, 5); } },
    iron(g){ cyl(g, .96, 1, 1.35, toon(0x3c3a46), 0, .68, 0, 24); [.2, 1.15].forEach((y) => { const t = tor(g, .99, .08, toon(0xc8321a), 0, y, 0); t.rotation.x = Math.PI / 2; }); cyl(g, 1.02, 1.02, .12, toon(0x55505e), 0, 1.4, 0, 24); keep(mesh(new T.CircleGeometry(.7, 24), basic(0xff7a1a), 0, 1.465, 0, g)).rotation.x = -Math.PI / 2; for(let i = -2; i <= 2; i++) box(g, 1.5 - Math.abs(i) * .25, .06, .08, toon(0x2a2830), 0, 1.5, i * .25); },
    table(g){ cyl(g, .72, 1, 1.05, toon(0xfaf6ee), 0, .53, 0, 28); cyl(g, .98, .98, .1, toon(0xffffff), 0, 1.08, 0, 28); const t = tor(g, .86, .035, toon(0xd8a84a), 0, .5, 0); t.rotation.x = Math.PI / 2; cyl(g, .05, .22, .5, toon(0xffd23a), 0, 1.38, 0, 12); const arm = tor(g, .34, .03, toon(0xffd23a), 0, 1.62, 0, Math.PI); arm.rotation.z = Math.PI; [-.34, 0, .34].forEach((x) => { const y = x ? 1.68 : 1.74; cyl(g, .04, .04, .2, toon(0xfff6e0), x, y, 0, 8); keep(sph(g, .07, basic(0xffd86a), x, y + .17, 0, 8, 6)).scale.y = 1.6; }); },
    vase(g){ cyl(g, .8, .95, .5, toon(0xd8c8a0), 0, .25, 0, 20); cyl(g, .6, .7, .2, toon(0xd8a84a), 0, .6, 0, 20); lathe(g, [[0, .68], [.4, .7], [.7, 1.05], [.55, 1.4], [.3, 1.55], [.45, 1.75]], toon(0x2a4ac8, DS), 0, 0, 0, 20); for(let i = 0; i < 9; i++){ const a = i * 2.4, r = i ? .42 : 0; sph(g, .22, toon([0xff5a7a, 0xffd23a, 0xffffff][i % 3]), Math.sin(a) * r, 1.98 - r * .35, Math.cos(a) * r, 10, 8); } },
    konpeito(g){ cyl(g, .9, .96, .22, toon(0xd8a84a), 0, .11, 0, 24); keep(cyl(g, .94, .94, 1.15, new T.MeshBasicMaterial({color: 0xbfe0ff, transparent: true, opacity: .28, depthWrite: false}), 0, .8, 0, 24)); const cols = [0xff8ac8, 0x8ad8ff, 0xfff07a, 0x9aff9a, 0xc8a0ff]; for(let i = 0; i < 26; i++){ const a = i * 2.4, r = (i % 4) * .2 + .06, y = .34 + Math.floor(i / 6) * .24; mesh(new T.IcosahedronGeometry(.17, 0), toon(cols[i % 5]), Math.sin(a) * r, y, Math.cos(a) * r, g); } cyl(g, .98, .98, .16, toon(0xff6aa8), 0, 1.45, 0, 24); sph(g, .18, toon(0xffd23a), 0, 1.66, 0); },
    crystal(g, c){ cyl(g, .95, 1, .5, toon(0x5a4a8a), 0, .25, 0, 7); [[0, 0, .42, 1.8, 0], [.5, .2, .28, 1.2, -.35], [-.5, -.1, .3, 1.35, .3], [.1, -.55, .24, 1, .2], [-.2, .55, .22, .9, -.2]].forEach(([x, z, r, h, rz], i) => { const m = mesh(new T.OctahedronGeometry(r), toon(mix(c || 0xb088ff, 0xffffff, i * .12)), x, .45 + h * .45, z, g); m.scale.y = h / r / 1.7; m.rotation.z = rz; }); },
    hatbox(g, c){ cyl(g, .94, .94, .9, toon(c || 0x8a2a6a), 0, .45, 0, 28); cyl(g, 1.01, 1.01, .24, toon(mix(c || 0x8a2a6a, 0xffffff, .25)), 0, 1.02, 0, 28); [0, Math.PI / 2].forEach((a) => box(g, .2, .05, 2.03, toon(0xffd23a), 0, 1.16, 0, a)); [-1, 1].forEach((k) => { const l = tor(g, .22, .07, toon(0xffd23a), k * .22, 1.3, 0); l.rotation.z = k * .5; }); },
    cheese(g){ cyl(g, 1, 1, 1.15, toon(0xffcf3a), 0, .575, 0, 28); cyl(g, 1.02, 1.02, .12, toon(0xe8a81a), 0, 1.2, 0, 28); [[.25, .7, .95, .2], [-.5, .4, .84, .16], [-.1, .95, .99, .12], [.8, .35, .55, .17], [-.9, .8, -.4, .2], [.3, .55, -.94, .22]].forEach(([x, y, z, r]) => sph(g, r, toon(0xd89a12), x, y, z, 10, 8)); [[.4, .2], [-.35, -.3], [-.2, .45]].forEach(([x, z]) => cyl(g, .17, .17, .05, toon(0xd89a12), x, 1.27, z, 14)); },
    milk(g){ lathe(g, [[0, 0], [.82, 0], [.86, .2], [.84, 1.05], [.5, 1.35], [.48, 1.62], [.62, 1.66], [.62, 1.76], [0, 1.76]], toon(0xc8ccd8), 0, 0, 0, 24); [.2, 1.02].forEach((y) => { const t = tor(g, .86, .045, toon(0x8a90a0), 0, y, 0); t.rotation.x = Math.PI / 2; }); [-1, 1].forEach((k) => { const h = tor(g, .2, .06, toon(0x8a90a0), k * .66, 1.34, 0, Math.PI); h.rotation.z = -k * Math.PI / 2; }); },
    lantern(g){ cyl(g, .9, 1, .34, toon(0x9a96a0), 0, .17, 0, 6); cyl(g, .34, .42, .8, toon(0x9a96a0), 0, .74, 0, 10); cyl(g, .72, .6, .18, toon(0x86828e), 0, 1.22, 0, 6); box(g, .76, .5, .76, toon(0x9a96a0), 0, 1.56, 0); [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((a) => keep(box(g, .44, .34, .05, basic(0xffc858), Math.sin(a) * .385, 1.56, Math.cos(a) * .385, a))); cone(g, .84, .46, toon(0x77737f), 0, 2.02, 0, 6); sph(g, .13, toon(0x77737f), 0, 2.32, 0); },
    teapot(g, c){ lathe(g, [[0, 0], [.6, 0], [.94, .4], [1, .75], [.82, 1.15], [.45, 1.32], [0, 1.34]], toon(c || 0xf4f6ff), 0, 0, 0, 28); const t = tor(g, .92, .05, toon(0x3a5ac8), 0, .75, 0); t.rotation.x = Math.PI / 2; t.scale.setScalar(1.085); const sp = cyl(g, .09, .18, .9, toon(c || 0xf4f6ff), 1.06, .95, 0, 12); sp.rotation.z = -.75; const h = tor(g, .42, .09, toon(c || 0xf4f6ff), -.98, .82, 0, Math.PI * 1.2); h.rotation.z = Math.PI * .4; cyl(g, .44, .46, .1, toon(0x3a5ac8), 0, 1.36, 0, 24); sph(g, .16, toon(0xffd23a), 0, 1.54, 0); },
    stand(g){ cyl(g, .5, .6, .12, toon(0xffd23a), 0, .06, 0, 20); cyl(g, .07, .07, 1.7, toon(0xffd23a), 0, .9, 0, 8); [[1, .35], [.76, .95], [.52, 1.5]].forEach(([r, y], k) => { cyl(g, r, r * .9, .09, toon(0xffffff), 0, y, 0, 28); const n = 7 - k * 2; for(let i = 0; i < n; i++){ const a = i / n * TAU; mesh(roundBox(.3, .2, .24, .08), toon([0xff9ac8, 0xffd86a, 0x9ae8b0, 0xd89a5a][(i + k) % 4]), Math.sin(a) * r * .68, y + .15, Math.cos(a) * r * .68, g).rotation.y = a; } }); sph(g, .14, toon(0xe8203a), 0, 1.82, 0); },
    pudding(g){ cyl(g, 1.02, .9, .14, toon(0xe8ecff), 0, .08, 0, 28); cyl(g, .66, .9, 1.1, toon(0xffd86a), 0, .7, 0, 28); cyl(g, .62, .67, .2, toon(0x8a4a1a), 0, 1.3, 0, 28); sph(g, .5, toon(0xfff6e8), 0, 1.45, 0).scale.y = .45; sph(g, .18, toon(0xe8203a), 0, 1.74, 0); [-1, 1].forEach((k) => sph(g, .09, toon(0x3a1c14), k * .25, .82, .8)); [-1, 1].forEach((k) => sph(g, .1, toon(0xff8aa0), k * .45, .66, .72).scale.z = .4); const s = tor(g, .14, .03, toon(0x3a1c14), 0, .66, .84, Math.PI); s.rotation.z = Math.PI; }
};

// ---------- ステージの 一覧 ----------
const THEMES = [
/* 1 魔王の竈 */ {fog: [0x3a1030, 28, 90], food: "meat", glowC: 0xff6a2a,
    build(S, p){
        sky(S, [[0, 0x14041e], [.36, 0x3a0c3a], [.5, 0xa82a2a], [.56, 0x3a1020], [1, 0x14060c]], 90);
        floor(S, "stone", [0x1e1222, 0x4c3450, 0xff6a1a], (x) => { x.shadowColor = "#ff5a1a"; x.shadowBlur = 24; circles(x, "#ff8a3a", [236, 200, 90], 10); star(x, "rgba(255,90,30,.35)", 6, 196, 80); });
        lights(S, {sky: 0xc89ae8, ground: 0x6a2a18, hemi: 1.5, sun: 0xffc890, sunI: 1.5, amb: .55, flicker: true, points: [[0xff6a1a, -18, 3.5, -18, 140], [0xff6a1a, 18, 3.5, 18, 140], [0x9a4aff, 18, 4, -18, 90]]});
        const r = rng(3);
        around(26, 1.6, (x, z, ry) => { const s = 1.1 + r() * 1.5; const m = mesh(new T.DodecahedronGeometry(s, 0), toon(r() < .5 ? 0x3a2844 : 0x4a3048), x + (r() - .5), s * .6, z + (r() - .5), p); m.rotation.set(r() * 3, r() * 3, r() * 3); m.scale.y = 1 + r(); });
        around(2, 3.4, (x, z, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); cyl(g, 3, 3.2, 3.2, toon(0x8a3a2a), 0, 1.6, 0, 16); sph(g, 3, toon(0x9a4432), 0, 3.2, 0, 20, 12).scale.y = .7; cyl(g, .7, .9, 4, toon(0x3a2430), 1.3, 6, -.5, 10); const mouth = keep(mesh(new T.CircleGeometry(1.5, 24, 0, Math.PI), basic(0xff9a1a), 0, 1.0, 3.14, g)); box(g, 3.2, 1.0, .1, toon(0x2a1018), 0, .5, 3.1); keep(mesh(new T.CircleGeometry(1.0, 24, 0, Math.PI), basic(0xffe07a), 0, 1.02, 3.17, g)); });
        around(2, 3.4, (x, z) => flame(S, x + (z > 0 ? -0 : 0), 1.5, z, 0));
        around(5, .9, (x, z) => { cyl(p, .1, .14, 2.6, toon(0x2a1c24), x, 1.3, z, 8); cyl(p, .3, .16, .3, toon(0x4a3040), x, 2.7, z, 10); flame(S, x, 3.2, z, .75); });
        ring(10, 46, (x, z, a, i) => tower(S, p, x, z, 10 + (i % 3) * 5, 2.2, 0x1e1028, 0x3a0e22, 0xffa83a));
        ring(26, 26, (x, z, a, i) => { const s = cone(p, .7 + (i % 4) * .3, 3 + (i % 5), toon(0x2a1830), x, 14 + (i % 3) * 2, z, 7); s.rotation.x = Math.PI; });
        ambient(S, "glow", [0xff8a2a, 0xffc23a, 0xff5a2a], 220, .32, {vy: 1.2, add: true, top: 11});
    }, ob: [(g) => OB.cauldron(g, 0x7aff6a), (g) => OB.barrel(g, 0x6a3a24, 0x2a2430), (g) => OB.cauldron(g, 0xff8a3a)]},
/* 2 闘牛場 */ {fog: [0xffb088, 40, 100], food: "tomato", glowC: 0xff4a2a,
    build(S, p){
        sky(S, [[0, 0x2a5ac8], [.34, 0x6aa8ff], [.5, 0xffc890], [.6, 0xd8743a], [1, 0x8a3a1a]]);
        clouds(S, 7, 0xffe8d8, 14, 30);
        floor(S, "sand", [0xe8b468, 0xd89a4a, 0xf6cc86], (x) => { circles(x, "#c82a1a", [240, 214, 70], 12); star(x, "rgba(200,40,20,.4)", 8, 200, 90); });
        lights(S, {sky: 0xfff0d8, ground: 0xb8783a, hemi: 1.4, sun: 0xffe0b0, sunI: 2.1, amb: .4});
        lowWall(p, 0xc8301e, 0xfff0d0, 1.3);
        const r = rng(9);
        for(let s = 0; s < 4; s++){ const [x, z, ry] = at(s, 0, 2.4); crowd(p, x, z, ry, 5, 45, r); const [bx, bz] = at(s, 0, 10.2); box(p, 50, 11, .8, toon(0xf2d8a8), bx, 5.5, bz, ry); for(let i = -3; i <= 3; i++){ const [ax, az] = at(s, i * 6.6, 9.7); box(p, 2.8, 2.4, .2, toon(0x6a2a1a), ax, 8.4, az, ry); const arc = mesh(new T.CircleGeometry(1.4, 20, 0, Math.PI), toon(0x6a2a1a), ax, 9.6, az, p); arc.rotation.y = ry; const [fx, fz] = at(s, i * 6.6 + 3.3, 9.6); cyl(p, .08, .08, 3, toon(0x6a4a2a), fx, 12.4, fz, 6); box(p, 1.6, 1, .06, toon(i % 2 ? 0xe8303a : 0xffd23a), fx + (ry ? 0 : .8), 13.4, fz, ry); } }
        for(let s = 0; s < 4; s++){ const [x0, z0] = at(s, -A, .2), [x1, z1] = at(s, A, .2); bunting(S, p, x0, z0, x1, z1, 5.6, 30, [0xe8303a, 0xffd23a, 0xffffff]); }
        ambient(S, "petal", [0xff4a5a, 0xff8a9a, 0xffd23a], 110, .34, {vy: -.7, sway: 1.2, top: 10});
    }, ob: [(g) => OB.barrel(g, 0x9a3a1a, 0x2a2430), (g) => OB.paella(g), (g) => OB.crate(g)]},
/* 3 回転寿司 */ {fog: [0x1a1a4a, 30, 92], food: "sushi", glowC: 0xff8a5a,
    build(S, p){
        sky(S, [[0, 0x06081e], [.4, 0x141a4a], [.5, 0x3a2a6a], [.6, 0x1a1234], [1, 0x0a0818]], 260);
        moon(S, 34, 34, -66, 4, 0xfff2c8);
        floor(S, "wood", [0xc89058, 0xb0743c, 0x6a4020], (x) => { circles(x, "#2a4a9a", [236, 214], 14); circles(x, "#fff6e0", [190, 150, 40], 6); });
        lights(S, {sky: 0xc8d8ff, ground: 0x6a3a20, hemi: 1.55, sun: 0xffe0b8, sunI: 1.6, amb: .55, points: [[0xff7a4a, -16, 4, -16, 90], [0xffd28a, 16, 4, 16, 90]]});
        for(let s = 0; s < 4; s++){ const [x, z, ry] = at(s, 0, 1.1); box(p, 2 * A + 3.4, 1.1, 1.9, toon(0x8a5228), x, .55, z, ry); box(p, 2 * A + 3.4, .12, 2.1, toon(0xf0d8a8), x, 1.16, z, ry); box(p, 2 * A + 3.4, .06, 1.1, toon(0x55505e), x, 1.25, z, ry); }
        const plates = [], R = A + 1.1, L = 8 * R, cols = [0xff5a5a, 0x5a9aff, 0xffd23a, 0x6ac86a, 0xc88aff, 0xffffff];
        for(let i = 0; i < 44; i++){
            const g = new T.Group(); S.root.add(g);
            cyl(g, .55, .42, .1, toon(cols[i % 6]), 0, .05, 0, 20); cyl(g, .44, .44, .02, toon(0xffffff), 0, .11, 0, 20);
            [-.17, .17].forEach((dx) => { mesh(roundBox(.26, .17, .4, .08), toon(0xfdfaf0), dx, .2, 0, g); mesh(roundBox(.3, .1, .5, .05), toon([0xff7a4a, 0xe8364a, 0xffd23a, 0xff9a9a, 0xffffff][i % 5]), dx, .31, 0, g); });
            bake(g, null, new T.MeshToonMaterial({vertexColors: true})); plates.push(g);
        }
        S.tick.push((dt, t) => { plates.forEach((g, i) => { let d = (t * 1.5 + i * L / 44) % L; const s = Math.floor(d / (2 * R)); const u = d - s * 2 * R - R; const q = s === 0 ? [u, -R] : s === 1 ? [R, u] : s === 2 ? [-u, R] : [-R, -u]; g.position.set(q[0], 1.28, q[1]); g.rotation.y = -s * Math.PI / 2; }); });
        around(6, 4.6, (x, z, ry, s, i) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); box(g, 6.6, 6.4, .3, toon(0xf8f0d8), 0, 3.2, 0); for(let k = -2; k <= 2; k++) box(g, .14, 6.4, .1, toon(0x6a4020), k * 1.6, 3.2, .2); for(let k = 0; k <= 4; k++) box(g, 6.6, .14, .1, toon(0x6a4020), 0, .1 + k * 1.55, .2); for(let k = -1; k <= 1; k++) box(g, 2.05, 1.7, .08, toon(i % 2 ? 0x2a3a8a : 0xb8202a), k * 2.2, 6.3, .6); box(g, 7.6, .5, 1.6, toon(0x3a2416), 0, 7.4, .3); });
        around(7, 2.9, (x, z, ry, s, i) => { const g = new T.Group(); g.position.set(x, 5.1, z); S.root.add(g); const body = sph(g, .62, basic(i % 2 ? 0xff5a3a : 0xfff0c8), 0, 0, 0, 16, 12); body.scale.y = 1.25; cyl(g, .34, .34, .16, toon(0x2a1810), 0, .8, 0, 12); cyl(g, .34, .34, .16, toon(0x2a1810), 0, -.8, 0, 12); box(g, .04, 1.4, .04, toon(0x2a1810), 0, 1.5, 0); bob(S, g, .07, 1.7, i + s); });
        ring(8, 48, (x, z, a, i) => { for(let k = 0; k < 4; k++){ const w = 7 - k * 1.2; box(p, w, 2.2, w, toon(0x241a3a), x, 1.1 + k * 3.4, z, a); const roof = cone(p, w * 1.02, 1.6, toon(0x3a2a5a), x, 3 + k * 3.4, z, 4); roof.rotation.y = a + Math.PI / 4; keep(box(p, w * .5, .8, .1, basic(0xffc86a), x - Math.sin(a) * w * .51, 1.2 + k * 3.4, z - Math.cos(a) * w * .51, a)); } });
        ambient(S, "petal", [0xffb8d8, 0xff8ac0, 0xffffff], 130, .3, {vy: -.6, sway: 1.1, top: 10});
    }, ob: [(g) => OB.tub(g), (g) => OB.sake(g, "寿"), (g) => OB.plates(g, 0x5a9aff)]},
/* 4 静寂のカフェ */ {fog: [0x34305a, 30, 90], food: "bean", glowC: 0xffc86a,
    build(S, p){
        sky(S, [[0, 0x141c46], [.38, 0x3a3a7a], [.5, 0xc87a8a], [.58, 0x3a2a48], [1, 0x1a1428]], 150);
        moon(S, -30, 32, -64, 3.2, 0xfff6dc);
        floor(S, "tile", [0x8a5a44, 0xf2e2c8, 0x5a3a2a], (x) => { circles(x, "#6a3a2a", [236, 210, 60], 14); x.fillStyle = "rgba(106,58,42,.55)"; x.font = "900 190px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("♪", 0, 10); });
        lights(S, {sky: 0xc8c0ff, ground: 0x7a4a30, hemi: 1.5, sun: 0xffd8a8, sunI: 1.5, amb: .5, points: [[0xffb86a, -15, 4.5, -15, 100], [0xffb86a, 15, 4.5, 15, 100], [0xffb86a, 15, 4.5, -15, 70]]});
        lowWall(p, 0x6a3a2e, 0xf2d8a8, 1.0);
        around(12, 1.5, (x, z) => { cyl(p, .55, .4, .7, toon(0xc86a3a), x, .35, z, 12); sph(p, .75, toon(0x3a8a5a), x, 1.25, z, 10, 8); sph(p, .45, toon(0x4aa86a), x + .2, 1.9, z, 10, 8); });
        const wt = canvasTex(128, 256, (x) => { x.fillStyle = "#2a2444"; x.fillRect(0, 0, 128, 256); for(let j = 0; j < 8; j++) for(let i = 0; i < 4; i++){ x.fillStyle = (i * 3 + j * 5) % 7 < 3 ? "#ffd88a" : "#4a3a6a"; x.fillRect(10 + i * 30, 10 + j * 31, 18, 20); } });
        const wm = new T.MeshBasicMaterial({map: wt});
        around(6, 7.5, (x, z, ry, s, i) => { const h = 8 + ((i * 5 + s * 3) % 6); keep(box(S.root, 6.4, h, 1, wm, x, h / 2, z, ry)); box(p, 6.8, .6, 1.4, toon(0x4a2a3a), x, h + .2, z, ry); const [ax, az] = at(s, 0, 6.6); const aw = box(p, 4.6, .24, 1.6, toon(i % 2 ? 0xc8303a : 0x2a6a5a), x + (ax === 0 ? 0 : -Math.sign(x) * .9 * (Math.abs(x) > A ? 1 : 0)), 3.1, z + (Math.abs(z) > A ? -Math.sign(z) * .9 : 0), ry); });
        around(4, .9, (x, z) => { cyl(p, .09, .14, 4.2, toon(0x2a2430), x, 2.1, z, 8); keep(sph(p, .34, basic(0xffe2a0), x, 4.4, z, 12, 10)); cone(p, .52, .3, toon(0x2a2430), x, 4.82, z, 10); flame(S, x, 4.4, z, .45, 0xffc86a); });
        ambient(S, "note", [0xffe8c8, 0xffb8d8, 0xc8e0ff], 46, .6, {vy: .5, sway: .5, top: 8, opacity: .85});
        ambient(S, "smoke", [0xfff6ee], 40, 1.6, {vy: .35, sway: .25, top: 5, opacity: .14});
    }, ob: [(g) => OB.cup(g), (g) => OB.cup(g, 0x3a7a8a, 0x8a5a2a), (g) => OB.barrel(g, 0x7a4a2a, 0x3a2418)]},
/* 5 氷の晩餐 */ {fog: [0x5a7ab8, 30, 92], food: "ice", glowC: 0x8ae0ff,
    build(S, p){
        sky(S, [[0, 0x08143a], [.36, 0x1a3a7a], [.5, 0x7ac8e8], [.6, 0x3a5a90], [1, 0x1a2a50]], 220);
        floor(S, "ice", [0x9ccaec], (x) => { x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 9; for(let i = 0; i < 6; i++){ x.save(); x.rotate(i * Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -225); for(const d of [90, 160]){ x.moveTo(0, -d); x.lineTo(34, -d - 34); x.moveTo(0, -d); x.lineTo(-34, -d - 34); } x.stroke(); x.restore(); } circles(x, "rgba(255,255,255,.7)", [238, 60], 8); });
        lights(S, {sky: 0xe0f4ff, ground: 0x4a6ab0, hemi: 1.6, sun: 0xd8eaff, sunI: 1.7, amb: .5, points: [[0x6ae0ff, -16, 4, 16, 80], [0xc88aff, 16, 4, -16, 70]]});
        const r = rng(21);
        around(16, 1.4, (x, z) => { const h = 1.4 + r() * 3; const m = mesh(new T.OctahedronGeometry(.9), toon(r() < .5 ? 0xbfe8ff : 0x8ac8f0), x + (r() - .5), h * .42, z + (r() - .5), p); m.scale.y = h / 1.8; m.rotation.y = r() * 3; });
        around(8, 6, (x, z) => pine(p, x + (r() - .5) * 2, z + (r() - .5) * 2, 1.1 + r() * .7, true));
        ring(9, 50, (x, z, a, i) => tower(S, p, x, z, 9 + (i % 3) * 4, 2.6, 0xc8e8ff, 0x4a8ae8, 0xfff0a8));
        const at2 = canvasTex(256, 128, (x) => { for(let i = 0; i < 26; i++){ const g = x.createLinearGradient(0, 10, 0, 120); const col = ["90,255,190", "90,200,255", "190,130,255"][i % 3]; g.addColorStop(0, "rgba(" + col + ",0)"); g.addColorStop(.6, "rgba(" + col + ",.55)"); g.addColorStop(1, "rgba(" + col + ",0)"); x.fillStyle = g; x.fillRect(i * 10, 14 + Math.sin(i * .8) * 14, 9, 100); } });
        at2.wrapS = T.RepeatWrapping;
        [[0, 30, -68, 0], [-68, 34, 8, Math.PI / 2], [20, 36, 68, Math.PI]].forEach(([x, y, z, ry]) => { const m = keep(mesh(new T.PlaneGeometry(90, 30), new T.MeshBasicMaterial({map: at2, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide}), x, y, z, S.root)); m.rotation.y = ry; });
        S.tick.push((dt) => { at2.offset.x += dt * .018; });
        ambient(S, "flake", [0xffffff, 0xd8f0ff], 320, .26, {vy: -.9, sway: .7, top: 12});
    }, ob: [(g) => OB.iceblock(g), (g) => OB.snowman(g), (g) => OB.iceblock(g)]},
/* 6 お菓子の王国 */ {fog: [0xffc8e8, 34, 96], food: "candy", glowC: 0xff7ac8,
    build(S, p){
        sky(S, [[0, 0x8a6ae8], [.34, 0xb8a0ff], [.5, 0xffd2ec], [.6, 0xffa8d0], [1, 0xd878b0]]);
        clouds(S, 9, 0xffc8ee, 12, 30, .85); clouds(S, 6, 0xd8f0ff, 16, 34, .8);
        floor(S, "candy", [0xffc2dc, 0xfff0f6], (x) => { x.lineWidth = 26; for(let i = 0; i < 12; i++){ x.strokeStyle = i % 2 ? "#ff7ab8" : "#ffffff"; x.beginPath(); x.arc(0, 0, 222, i * Math.PI / 6, (i + 1) * Math.PI / 6); x.stroke(); } star(x, "rgba(255,210,60,.65)", 5, 150, 68); });
        lights(S, {sky: 0xffffff, ground: 0xd878b0, hemi: 1.5, sun: 0xfff0e0, sunI: 1.6, amb: .45});
        around(22, .8, (x, z, ry, s, i) => { for(let k = 0; k < 6; k++) cyl(p, .24, .24, .36, toon(k % 2 ? 0xffffff : 0xe8304a), x, .18 + k * .36, z, 10); const c = tor(p, .42, .24, toon(i % 2 ? 0xe8304a : 0x3ab86a), x + .42 * Math.cos(ry), 2.16, z - .42 * Math.sin(ry), Math.PI, 14); c.rotation.y = ry; });
        around(3, 5, (x, z, ry, s, i) => { const k = (i + s) % 3; const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); if(k === 0){ const sub = new T.Group(); sub.scale.setScalar(3.2); g.add(sub); OB.cake(sub, pick([0xff7aa8, 0x7ac8ff, 0xb08aff])); }else if(k === 1){ cyl(g, .3, .3, 5, toon(0xffffff), 0, 2.5, 0, 10); const d = canvasTex(256, 256, (x2) => { x2.translate(128, 128); for(let a = 0; a < 90; a++){ x2.fillStyle = a % 2 ? "#ff5a9a" : "#fff0a8"; x2.beginPath(); x2.arc(Math.cos(a * .42) * a * 1.3, Math.sin(a * .42) * a * 1.3, 17, 0, TAU); x2.fill(); } }); const disc = keep(mesh(new T.CircleGeometry(2.4, 32), new T.MeshBasicMaterial({map: d, transparent: true, side: T.DoubleSide}), 0, 6.6, .35, g)); const rim = tor(g, 2.35, .26, toon(0xff7ab8), 0, 6.6, .2); }else{ const dn = tor(g, 2.2, 1.05, toon(0xe0a060), 0, 3.3, 0, TAU, 28); const ic = tor(g, 2.2, .86, toon(0xff8ac8), 0, 3.3, .42, TAU, 28); for(let q = 0; q < 26; q++){ const a = q / 26 * TAU; box(g, .42, .13, .13, toon([0xffffff, 0xffd23a, 0x5ac8ff, 0x8ae86a][q % 4]), Math.cos(a) * 2.2, 3.3 + Math.sin(a) * 2.2, 1.34, q); } } });
        ring(14, 40, (x, z, a, i) => { const col = [0xff9ac8, 0x9ae8b0, 0xffd86a, 0xc8a0ff][i % 4]; sph(p, 4 + (i % 3) * 1.6, toon(col), x, 0, z, 18, 12); sph(p, 1, toon(0xffffff), x, 4 + (i % 3) * 1.6, z, 10, 8); });
        ambient(S, "square", [0xff5a8a, 0xffd23a, 0x5ac8ff, 0x8ae86a, 0xb07aff], 160, .24, {vy: -.75, sway: 1, top: 11});
    }, ob: [(g) => OB.cupcake(g), (g) => OB.macaron(g), (g) => OB.cake(g)]},
/* 7 運命の鉄板 */ {fog: [0x2a0808, 26, 86], food: "fire", glowC: 0xff5a1a,
    build(S, p){
        sky(S, [[0, 0x0a0206], [.36, 0x2a060a], [.5, 0xe8481a], [.56, 0x4a0c0c], [1, 0x0a0404]], 60);
        floor(S, "metal", [0x35313d, 0x55505e, 0xff5a12], (x) => { x.shadowColor = "#ff3a1a"; x.shadowBlur = 26; circles(x, "#ffb02a", [238, 196], 14); x.fillStyle = "rgba(255,190,60,.8)"; x.font = "900 230px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("運", 0, 12); });
        lights(S, {sky: 0xffb890, ground: 0x6a1a0a, hemi: 1.4, sun: 0xffd0a0, sunI: 1.7, amb: .55, flicker: true, points: [[0xff4a0a, -19, 3, 0, 150], [0xff4a0a, 19, 3, 0, 150], [0xffa81a, 0, 3, -19, 120], [0xffa81a, 0, 3, 19, 120]]});
        lowWall(p, 0x3c3844, 0xc8321a, 1.25);
        around(13, 2.2, (x, z, ry, s, i) => { cyl(p, 1.2, 1.4, .8, toon(0x2a2630), x, .4, z, 10); flame(S, x, 2.0 + (i % 3) * .3, z, 1.5 + (i % 2) * .5); });
        around(3, 5.6, (x, z, ry, s, i) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.rotation.z = (i - 1) * .18; p.add(g); box(g, .6, 6, .3, toon(0x6a3a1a), 0, 3, 0); box(g, 2.6, 3, .2, toon(0xc8ccd8), 0, 7.4, 0); for(let k = -1; k <= 1; k++) box(g, .22, 2, .24, toon(0x55505e), k * .7, 7.4, 0); });
        ring(12, 44, (x, z, a, i) => { const h = 8 + (i % 4) * 3; cyl(p, 1.6, 2.2, h, toon(0x241418), x, h / 2, z, 10); keep(cyl(p, 1.7, 1.7, .5, basic(0xff7a1a), x, h, z, 10)); flame(S, x, h + 1.6, z, 2.4); });
        ambient(S, "spark", [0xffd23a, 0xff8a1a, 0xffffff], 180, .3, {vy: 2.0, add: true, sway: 1.4, top: 9});
        ambient(S, "smoke", [0x6a4a50], 44, 3.4, {vy: .8, sway: .4, top: 12, opacity: .22});
    }, ob: [(g) => OB.iron(g), (g) => OB.drum(g, 0x7a1a14), (g) => OB.iron(g)]},
/* 8 優雅なディナー */ {fog: [0x241438, 34, 96], food: "wine", glowC: 0xffc86a,
    build(S, p){
        sky(S, [[0, 0x0c0a2a], [.4, 0x1c1446], [.5, 0x3a2456], [1, 0x140a24]], 180);
        floor(S, "carpet", [0x8a1430, 0xd8a84a, 0xffd86a], (x) => { x.fillStyle = "rgba(60,4,20,.55)"; x.beginPath(); x.arc(0, 0, 236, 0, TAU); x.fill(); circles(x, "#ffd86a", [236, 208, 96], 12); star(x, "rgba(255,216,106,.8)", 12, 180, 120); });
        lights(S, {sky: 0xffe8d0, ground: 0x6a2038, hemi: 1.45, sun: 0xffe2b0, sunI: 1.5, amb: .55, points: [[0xffd08a, -11, 7, -11, 110], [0xffd08a, 11, 7, 11, 110], [0xffd08a, 11, 7, -11, 80], [0xffd08a, -11, 7, 11, 80]]});
        tallWall(S, p, (x) => { x.fillStyle = "#3a1438"; x.fillRect(0, 0, 512, 512); for(let i = 0; i < 26; i++){ x.fillStyle = "rgba(216,168,74,.10)"; x.fillRect(i * 20, 0, 6, 512); } const g = x.createLinearGradient(0, 90, 0, 440); g.addColorStop(0, "#1a2a6a"); g.addColorStop(1, "#5a6ab8"); x.fillStyle = g; x.beginPath(); x.moveTo(150, 460); x.lineTo(150, 190); x.arc(256, 190, 106, Math.PI, 0); x.lineTo(362, 460); x.closePath(); x.fill(); x.fillStyle = "#fff"; [[200, 150], [300, 210], [240, 280], [320, 130], [190, 330]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 3, 0, TAU); x.fill(); }); x.strokeStyle = "#d8a84a"; x.lineWidth = 14; x.stroke(); x.lineWidth = 7; x.beginPath(); x.moveTo(256, 84); x.lineTo(256, 460); x.moveTo(150, 280); x.lineTo(362, 280); x.stroke(); x.fillStyle = "#b8102a"; [[150, 1], [362, -1]].forEach(([ox, k]) => { x.beginPath(); x.moveTo(ox - k * 52, 70); x.quadraticCurveTo(ox + k * 66, 130, ox + k * 4, 300); x.quadraticCurveTo(ox - k * 20, 390, ox - k * 4, 470); x.lineTo(ox - k * 52, 470); x.closePath(); x.fill(); }); x.fillStyle = "#d8a84a"; x.fillRect(70, 52, 372, 26); x.fillRect(96, 286, 40, 16); x.fillRect(376, 286, 40, 16); }, 6, 9);
        around(6, .1, (x, z) => { const k = [x, z]; });
        for(let s = 0; s < 4; s++) for(let i = 0; i <= 6; i++){ const [x, z] = at(s, -A + i * (2 * A / 6), .2); cyl(p, .45, .5, 8.6, toon(0xf4e8d0), x, 4.3, z, 14); cyl(p, .7, .6, .4, toon(0xd8a84a), x, 8.6, z, 14); cyl(p, .65, .75, .5, toon(0xd8a84a), x, .25, z, 14); }
        [[-10, -10], [10, 10], [10, -10], [-10, 10], [0, 0]].forEach(([x, z], i) => { const g = new T.Group(); g.position.set(x * 1.2, 8.6, z * 1.2); S.root.add(g); const gm = toon(0xffd23a); cyl(g, .04, .04, 3, gm, 0, 1.6, 0, 6); [[1.5, 0], [.9, .6]].forEach(([r, y]) => { const t = tor(g, r, .07, gm, 0, y, 0); t.rotation.x = Math.PI / 2; const n = Math.round(r * 7); for(let k = 0; k < n; k++){ const a = k / n * TAU; keep(sph(g, .12, basic(0xffe8a8), Math.sin(a) * r, y + .25, Math.cos(a) * r, 8, 6)).scale.y = 1.7; mesh(new T.OctahedronGeometry(.13), toon(0xd8f0ff), Math.sin(a) * r, y - .35, Math.cos(a) * r, g); } }); mesh(new T.OctahedronGeometry(.4), toon(0xd8f0ff), 0, -.6, 0, g); bake(g, null, new T.MeshToonMaterial({vertexColors: true})); flame(S, x * 1.2, 9, z * 1.2, 1.1, 0xffc86a); spin(S, g, .12 * (i % 2 ? 1 : -1)); });
        ambient(S, "spark", [0xffe8a8, 0xffd86a, 0xffffff], 90, .26, {vy: -.25, add: true, sway: .4, top: 9, twinkle: true});
    }, ob: [(g) => OB.table(g), (g) => OB.vase(g), (g) => OB.table(g)]},
/* 9 金平糖の舞踏会 */ {fog: [0x3a1a6a, 32, 94], food: "star", glowC: 0xff9ae0,
    build(S, p){
        sky(S, [[0, 0x0c0432], [.34, 0x3a1472], [.5, 0xd86ac8], [.6, 0x5a228a], [1, 0x1a0838]], 420);
        const g0 = new T.Group(); S.root.add(g0); moon(S, -34, 38, -62, 6, 0xfff0b8);
        floor(S, "stars", [0x2a1450, 0xffd8f8, 0x9ae0ff], (x) => { x.shadowColor = "#ff9ae8"; x.shadowBlur = 24; circles(x, "#ffc8f4", [236, 210, 110], 9); star(x, "rgba(255,200,246,.45)", 8, 208, 70); star(x, "rgba(150,224,255,.55)", 8, 100, 44); });
        lights(S, {sky: 0xf0d0ff, ground: 0x4a2a8a, hemi: 1.6, sun: 0xffe0f8, sunI: 1.5, amb: .55, points: [[0xff7ae0, -15, 5, -15, 100], [0x7ad0ff, 15, 5, 15, 100], [0xffe07a, 15, 5, -15, 70]]});
        lowWall(p, 0x6a3ab0, 0xffd8f8, .8);
        around(9, 1.6, (x, z, ry, s, i) => { const col = [0xd8a8ff, 0x9ae0ff, 0xffb8ec][(i + s) % 3]; const h = 2.6 + (i % 3) * 1.3; cyl(p, .5, .7, .6, toon(0xffffff), x, .3, z, 8); const m = mesh(new T.OctahedronGeometry(.75), toon(col), x, .6 + h / 2, z, p); m.scale.y = h / 1.5; keep(sph(p, .22, basic(0xfff8d8), x, .9 + h, z, 8, 6)); });
        for(let s = 0; s < 4; s++){ const [x0, z0, ry] = at(s, 0, 2.4); [[14, 0xff8ad8], [18, 0x8ad8ff], [22, 0xffe27a]].forEach(([r, c]) => { const a = tor(p, r, .26, toon(c), x0, -3, z0, Math.PI, 48); a.rotation.y = ry; }); }
        const big = [];
        ring(9, 31, (x, z, a, i) => { const g = new T.Group(); g.position.set(x, 8 + (i % 3) * 3, z); S.root.add(g); const col = [0xff8ac8, 0x8ad8ff, 0xfff07a, 0x9aff9a, 0xc8a0ff][i % 5]; sph(g, 1.4, toon(col), 0, 0, 0, 16, 12); const dirs = new T.IcosahedronGeometry(1, 1).attributes.position, seen = new Set(), v = new T.Vector3(); for(let k = 0; k < dirs.count; k++){ v.fromBufferAttribute(dirs, k).normalize(); const key = v.x.toFixed(2) + v.y.toFixed(2) + v.z.toFixed(2); if(seen.has(key)) continue; seen.add(key); const c = cone(g, .34, .8, toon(col), v.x * 1.55, v.y * 1.55, v.z * 1.55, 7); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v); } bake(g, null, new T.MeshToonMaterial({vertexColors: true, emissive: col, emissiveIntensity: .3})); spin(S, g, .35); bob(S, g, .8, .7, i); });
        ambient(S, "star", [0xffd8f8, 0xfff0a8, 0xb8e8ff], 170, .3, {vy: -.35, add: true, sway: .6, top: 11, twinkle: true});
    }, ob: [(g) => OB.konpeito(g), (g) => OB.crystal(g), (g) => OB.crystal(g, 0x7ac8ff)]},
/* 10 カンカン */ {fog: [0x4a1240, 34, 96], food: "heart", glowC: 0xff5a9a,
    build(S, p){
        sky(S, [[0, 0x1a0420], [.4, 0x3a0a3a], [.5, 0x8a1a5a], [1, 0x1a0418]], 60);
        floor(S, "wood", [0xb8743a, 0x96542a, 0x4a2410], (x) => { x.shadowColor = "#ff5ab0"; x.shadowBlur = 22; circles(x, "#ff7ac0", [236, 214], 14); star(x, "rgba(255,210,60,.6)", 5, 190, 84); });
        lights(S, {sky: 0xffd0e8, ground: 0x7a2a3a, hemi: 1.45, sun: 0xffe0c8, sunI: 1.6, amb: .5, points: [[0xff3a8a, -16, 5, -16, 120], [0xffd23a, 16, 5, -16, 100], [0x3ac8ff, -16, 5, 16, 100], [0xb05aff, 16, 5, 16, 120]]});
        tallWall(S, p, (x) => { for(let i = 0; i < 8; i++){ const g = x.createLinearGradient(i * 64, 0, i * 64 + 64, 0); g.addColorStop(0, "#5a0416"); g.addColorStop(.5, "#c81234"); g.addColorStop(1, "#5a0416"); x.fillStyle = g; x.fillRect(i * 64, 0, 64, 512); } x.fillStyle = "#7a0620"; for(let i = 0; i < 4; i++){ x.beginPath(); x.arc(64 + i * 128, 0, 70, 0, Math.PI); x.fill(); x.strokeStyle = "#ffd23a"; x.lineWidth = 10; x.stroke(); } x.fillStyle = "#ffd23a"; x.fillRect(0, 486, 512, 14); }, 7, 9.5);
        around(20, .15, (x, z) => { sph(p, .3, toon(0x3a2430), x, .14, z, 10, 8); keep(sph(p, .17, basic(0xfff0b0), x, .34, z, 8, 6)); });
        for(let s = 0; s < 4; s++){ const [x, z, ry] = at(s, 0, .1); sign(S, s % 2 ? "CAN CAN ★ KITCHEN" : "★ カンカン・キッチン ★", 17, 3, x, 6.4, z, ry, "#2a0a2a", s % 2 ? "#7af0ff" : "#ffe25a", s % 2 ? "#3ac8ff" : "#ffa81a"); }
        const cols = [0xff5ab0, 0xffe25a, 0x5ad8ff, 0xb08aff];
        [[-18, -18], [18, -18], [-18, 18], [18, 18]].forEach(([x, z], i) => { const piv = new T.Group(); piv.position.set(x, 12, z); S.root.add(piv); const beam = keep(mesh(new T.ConeGeometry(2.8, 13, 20, 1, true), new T.MeshBasicMaterial({color: cols[i], transparent: true, opacity: .13, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide}), 0, -6.5, 0, piv)); sph(piv, .6, toon(0x2a2430), 0, 0, 0); S.tick.push((dt, t) => { piv.rotation.x = Math.sin(t * .9 + i * 1.7) * .5; piv.rotation.z = Math.cos(t * .7 + i * 2.3) * .5; }); });
        ambient(S, "square", [0xff5ab0, 0xffe25a, 0x5ad8ff, 0xffffff, 0xb08aff], 190, .22, {vy: -.9, sway: 1.2, top: 11});
    }, ob: [(g) => OB.hatbox(g), (g) => OB.drum(g, 0x2a3ab8), (g) => OB.hatbox(g, 0x1a7a8a)]},
/* 11 アルプス */ {fog: [0xc8e8ff, 40, 110], food: "cheese", glowC: 0xffd23a,
    build(S, p){
        sky(S, [[0, 0x1a5ac8], [.36, 0x5aa8f8], [.5, 0xd8f4ff], [.58, 0xa8d878], [1, 0x4a8a3a]]);
        clouds(S, 10, 0xffffff, 16, 32, .9);
        floor(S, "grass", [0x6ab83a, 0x8ad24a], (x) => { x.fillStyle = "rgba(216,180,110,.85)"; x.beginPath(); x.arc(0, 0, 214, 0, TAU); x.fill(); circles(x, "#b8884a", [214], 16); x.fillStyle = "#e8b81a"; x.beginPath(); x.moveTo(-90, 56); x.lineTo(100, 56); x.lineTo(100, -40); x.closePath(); x.fill(); x.fillStyle = "#c8941a"; [[20, 30, 15], [70, 10, 18], [68, 42, 9]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }); });
        lights(S, {sky: 0xffffff, ground: 0x6a9a4a, hemi: 1.5, sun: 0xfff2d8, sunI: 2.1, amb: .35});
        for(let s = 0; s < 4; s++){ for(let i = 0; i <= 18; i++){ const [x, z] = at(s, -A + i * (2 * A / 18), .5); box(p, .28, 1.4, .28, toon(0x8a5a30), x, .7, z); cone(p, .2, .24, toon(0xa87040), x, 1.52, z, 4); } const [x, z, ry] = at(s, 0, .5); box(p, 2 * A + 1, .16, .12, toon(0xa87040), x, 1.1, z, ry); box(p, 2 * A + 1, .16, .12, toon(0xa87040), x, .6, z, ry); }
        const r = rng(51);
        around(3, 6.4, (x, z, ry, s, i) => { if((i + s) % 2){ for(let k = 0; k < 4; k++) pine(p, x + (r() - .5) * 8, z + (r() - .5) * 3, 1 + r() * .6, false); }else{ const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); box(g, 5, 3, 3.6, toon(0xf2e2c0), 0, 1.5, 0); const roof = mesh(new T.CylinderGeometry(.01, 3.7, 2.4, 4), toon(0xb8402a), 0, 4.2, 0, g); roof.rotation.y = Math.PI / 4; roof.scale.z = .8; box(g, 1, 1.8, .1, toon(0x6a3a1a), 0, .9, 1.82); [-1.6, 1.6].forEach((w) => { box(g, .9, .9, .1, toon(0x5a9ad8), w, 1.9, 1.82); box(g, 1.1, .2, .3, toon(0xe8303a), w, 1.3, 1.9); }); } });
        ring(11, 58, (x, z, a, i) => { const h = 15 + (i % 4) * 5, w = 11 + (i % 3) * 3; cone(p, w, h, toon(i % 2 ? 0x6a8ab8 : 0x5a7aa8), x, h / 2 - 1, z, 7); cone(p, w * .36, h * .36, toon(0xf8fcff), x, h * .82 - 1 + .03, z, 7); });
        ring(9, 30, (x, z, a, i) => balloon(S, x, 9 + (i % 3) * 2.4, z, [0xff5a6a, 0xffd23a, 0x5ac8ff, 0xffffff][i % 4]));
        for(let s = 0; s < 4; s++){ const [x0, z0] = at(s, -A, .5), [x1, z1] = at(s, A, .5); bunting(S, p, x0, z0, x1, z1, 4.6, 28, [0xe8303a, 0xffffff, 0x3a7ae8, 0xffd23a]); }
        ambient(S, "petal", [0xffffff, 0xffe25a, 0xffb8d8], 90, .28, {vy: -.35, sway: 1.5, top: 8});
    }, ob: [(g) => OB.cheese(g), (g) => OB.milk(g), (g) => OB.cheese(g)]},
/* 12 剣の舞 */ {fog: [0x3a0c22, 30, 92], food: "shuriken", glowC: 0xff4a4a,
    build(S, p){
        sky(S, [[0, 0x08041a], [.34, 0x2a0a32], [.5, 0xd8402a], [.57, 0x4a0c1c], [1, 0x14040a]], 200);
        moon(S, 0, 26, -66, 11, 0xffd8a0);
        floor(S, "stone", [0x3a2a34, 0x6a5460], (x) => { x.fillStyle = "rgba(160,16,30,.6)"; x.beginPath(); x.arc(0, 0, 232, 0, TAU); x.fill(); circles(x, "#ffd86a", [232, 206], 12); x.strokeStyle = "#f4f0ff"; x.lineCap = "round"; [1, -1].forEach((k) => { x.save(); x.scale(k, 1); x.lineWidth = 20; x.beginPath(); x.moveTo(-120, 130); x.quadraticCurveTo(20, 30, 130, -140); x.stroke(); x.lineWidth = 14; x.strokeStyle = "#ffd86a"; x.beginPath(); x.moveTo(-128, 84); x.lineTo(-80, 148); x.stroke(); x.restore(); }); });
        lights(S, {sky: 0xffc0b0, ground: 0x4a1a3a, hemi: 1.45, sun: 0xffd0a8, sunI: 1.7, amb: .5, flicker: true, points: [[0xff5a2a, -17, 4, -17, 110], [0xff5a2a, 17, 4, -17, 110], [0xff5a2a, -17, 4, 17, 110], [0xff5a2a, 17, 4, 17, 110]]});
        for(let s = 0; s < 4; s++){ const [x, z, ry] = at(s, 0, 1.2); box(p, 2 * A + 3.6, 3.6, .8, toon(0xf2eadc), x, 1.8, z, ry); box(p, 2 * A + 4, .5, 1.6, toon(0x2a2434), x, 3.8, z, ry); box(p, 2 * A + 4, .3, 1.0, toon(0x3a3248), x, 4.15, z, ry); for(let i = 0; i <= 8; i++){ const [px, pz] = at(s, -A + i * (2 * A / 8), .7); box(p, .55, 3.6, .55, toon(0xb81c24), px, 1.8, pz); } }
        around(6, .35, (x, z, ry, s, i) => { const g = new T.Group(); g.position.set(x, 2.9, z); S.root.add(g); sph(g, .42, basic(0xff7a3a), 0, 0, 0, 14, 10).scale.y = 1.3; cyl(g, .24, .24, .12, toon(0x2a1810), 0, .58, 0, 10); cyl(g, .24, .24, .12, toon(0x2a1810), 0, -.58, 0, 10); bob(S, g, .06, 2, i * 2 + s); });
        ring(7, 44, (x, z, a, i) => { for(let k = 0; k < 5; k++){ const w = 9 - k * 1.4; box(p, w * .7, 2.4, w * .7, toon(0x2a0e1c), x, 1.2 + k * 3.2, z, a); const roof = cone(p, w * .92, 1.3, toon(0x14060e), x, 3 + k * 3.2, z, 4); roof.rotation.y = a + Math.PI / 4; keep(box(p, w * .34, .7, .1, basic(0xffa83a), x - Math.sin(a) * w * .36, 1.3 + k * 3.2, z - Math.cos(a) * w * .36, a)); } });
        ambient(S, "petal", [0xe82a1a, 0xff6a2a, 0xc8101a], 170, .36, {vy: -.9, sway: 1.6, top: 11});
    }, ob: [(g) => OB.drum(g), (g) => OB.lantern(g), (g) => OB.barrel(g, 0x7a3a22, 0xd8a84a)]},
/* 13 英国式 晩さん会 */ {fog: [0x142448, 34, 96], food: "scone", glowC: 0xffd86a,
    build(S, p){
        sky(S, [[0, 0x08102a], [.4, 0x14244e], [.5, 0x2a3a6a], [1, 0x0a1024]], 150);
        floor(S, "carpet", [0x14286a, 0xc8a04a, 0xe8c86a], (x) => { x.fillStyle = "rgba(90,8,28,.75)"; x.beginPath(); x.arc(0, 0, 234, 0, TAU); x.fill(); circles(x, "#e8c86a", [234, 206, 74], 12); star(x, "rgba(232,200,106,.85)", 16, 176, 130); x.fillStyle = "#5a0820"; x.beginPath(); x.arc(0, 0, 112, 0, TAU); x.fill(); star(x, "#e8c86a", 5, 84, 38); });
        lights(S, {sky: 0xe8f0ff, ground: 0x3a2a5a, hemi: 1.55, sun: 0xfff0d8, sunI: 1.6, amb: .55, points: [[0xffd08a, -17, 4.5, 0, 100], [0xffd08a, 17, 4.5, 0, 100], [0xffd08a, 0, 4.5, -17, 100], [0xffd08a, 0, 4.5, 17, 100]]});
        tallWall(S, p, (x) => { x.fillStyle = "#5a2c14"; x.fillRect(0, 0, 512, 512); x.fillStyle = "#6e381a"; x.fillRect(30, 300, 200, 180); x.fillRect(282, 300, 200, 180); x.strokeStyle = "#3a1a0a"; x.lineWidth = 12; x.strokeRect(30, 300, 200, 180); x.strokeRect(282, 300, 200, 180); x.fillStyle = "#1c2c5a"; x.fillRect(0, 0, 512, 270); x.fillStyle = "#d8a84a"; x.fillRect(0, 262, 512, 22); x.fillRect(132, 44, 248, 190); x.fillStyle = "#3a5a4a"; x.fillRect(150, 62, 212, 154); x.fillStyle = "#e8e0d0"; x.beginPath(); x.ellipse(256, 178, 80, 20, 0, 0, TAU); x.fill(); x.fillStyle = "#b8602a"; x.beginPath(); x.ellipse(256, 156, 52, 30, 0, 0, TAU); x.fill(); x.fillStyle = "#c82a3a"; x.beginPath(); x.arc(214, 160, 16, 0, TAU); x.fill(); x.fillStyle = "#5a9a3a"; x.beginPath(); x.arc(300, 162, 18, 0, TAU); x.fill(); [62, 450].forEach((ox) => { x.fillStyle = "#d8a84a"; x.fillRect(ox - 5, 128, 10, 70); x.fillRect(ox - 34, 124, 68, 9); [-28, 0, 28].forEach((dx) => { x.fillStyle = "#fff6e0"; x.fillRect(ox + dx - 4, 96, 8, 28); x.fillStyle = "#ffd86a"; x.beginPath(); x.ellipse(ox + dx, 84, 6, 13, 0, 0, TAU); x.fill(); }); }); }, 7, 8.4);
        for(let s = 0; s < 4; s++) for(let i = 0; i <= 4; i++){ const [x, z] = at(s, -A + i * (2 * A / 4), .15); cyl(p, .55, .6, 8.2, toon(0xe8dcc0), x, 4.1, z, 16); cyl(p, .85, .7, .5, toon(0xd8a84a), x, 8.1, z, 16); cyl(p, .75, .9, .6, toon(0xd8a84a), x, .3, z, 16); }
        for(let s = 0; s < 4; s++){ const [x0, z0] = at(s, -A, -.0), [x1, z1] = at(s, A, 0); bunting(S, p, x0, z0, x1, z1, 7.6, 34, [0x2a4ac8, 0xc8202a, 0xe8c86a]); }
        [[-13, -13], [13, 13], [13, -13], [-13, 13]].forEach(([x, z]) => flame(S, x, 8.4, z, 1.5, 0xffd28a));
        ambient(S, "spark", [0xffe8a8, 0xffffff], 70, .24, {vy: -.22, add: true, sway: .3, top: 8, twinkle: true});
    }, ob: [(g) => OB.teapot(g), (g) => OB.stand(g), (g) => OB.cup(g, 0xf4f6ff, 0xc8742a)]},
/* 14 全力配膳レース（最終決戦）*/ {fog: [0xff9a6a, 40, 110], food: "gold", glowC: 0xffd23a, fireworks: true,
    build(S, p){
        sky(S, [[0, 0x14104a], [.3, 0x4a2a8a], [.48, 0xff7a4a], [.53, 0xffd88a], [.6, 0xc85a3a], [1, 0x6a2a1a]], 120);
        floor(S, "track", [0xc84a2a], (x) => { x.fillStyle = "#2a9a4a"; x.beginPath(); x.roundRect(-226, -226, 452, 452, 110); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 12; x.stroke(); x.fillStyle = "#ffd23a"; x.beginPath(); x.arc(0, 0, 118, 0, TAU); x.fill(); x.fillStyle = "#c8301a"; x.font = "900 120px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("決戦", 0, 8); });
        lights(S, {sky: 0xffe0d0, ground: 0x8a3a2a, hemi: 1.5, sun: 0xffd8a0, sunI: 2.0, amb: .45, points: [[0xffd23a, 0, 6, -18, 120], [0xff5a8a, -18, 6, 8, 90], [0x5ac8ff, 18, 6, 8, 90]]});
        lowWall(p, 0xffffff, 0xe8303a, 1.15);
        const r = rng(77);
        for(let s = 0; s < 4; s++){ const [x, z, ry] = at(s, 0, 2.6); crowd(p, x, z, ry, 5, 46, r); const [x0, z0] = at(s, -A, .3), [x1, z1] = at(s, A, .3); bunting(S, p, x0, z0, x1, z1, 5.4, 32, [0xe8303a, 0xffd23a, 0x3a7ae8, 0x3ab86a, 0xffffff]); }
        for(let s = 0; s < 2; s++){ const [x, z, ry] = at(s, 0, 1.6); const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); [-8, 8].forEach((u) => { for(let k = 0; k < 9; k++) cyl(g, .6, .6, 1, toon(k % 2 ? 0xffffff : 0xe8303a), u, .5 + k, 0, 14); sph(g, .9, toon(0xffd23a), u, 9.6, 0); }); sign(S, s ? "★ 配膳レース ★" : "★ ゴール ★", 15.4, 3, x, 8, z + (ry ? -.2 : .2), ry, "#c8202a", "#ffe25a", "#ffffff"); }
        [[-27, -27], [27, -27], [-27, 27], [27, 27]].forEach(([x, z]) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); p.add(g); cyl(g, 3, 3.4, 2.4, toon(0xffd23a), 0, 1.2, 0, 16); const sub = new T.Group(); sub.position.y = 2.4; sub.scale.setScalar(3); g.add(sub); OB.pudding(sub); });
        ring(14, 33, (x, z, a, i) => balloon(S, x, 11 + (i % 4) * 2.2, z, [0xff5a6a, 0xffd23a, 0x5ac8ff, 0x8ae86a, 0xb07aff][i % 5]));
        ambient(S, "square", [0xff5a6a, 0xffd23a, 0x5ac8ff, 0x8ae86a, 0xffffff], 230, .24, {vy: -1, sway: 1.3, top: 12});
    }, ob: [(g) => OB.plates(g, 0xffd23a), (g) => OB.pudding(g), (g) => OB.barrel(g, 0xc8301a, 0xffd23a)]}
];

export const stageFood = (idx) => THEMES[idx].food;
export const stageGlow = (idx) => THEMES[idx].glowC;

// ステージを くみたてる。obstacle(i) は 半径1の かくれる もの。update(dt, t) で かざりが 動く
export function buildStage(scene, idx){
    const th = THEMES[idx % THEMES.length];
    const root = new T.Group(); scene.add(root);
    const S = {root, tick: []};
    const deco = new T.Group(); root.add(deco);
    th.build(S, deco);
    const still = bake(deco, null, new T.MeshToonMaterial({vertexColors: true, side: T.DoubleSide}));
    if(still){ still.castShadow = false; still.receiveShadow = false; }
    scene.fog = new T.Fog(th.fog[0], th.fog[1], th.fog[2]);
    scene.background = new T.Color(th.fog[0]);
    const mat = new T.MeshToonMaterial({vertexColors: true, side: T.DoubleSide});
    const protos = th.ob.map((make) => { const g = new T.Group(); make(g); const m = bake(g, null, mat); if(m){ m.castShadow = true; m.receiveShadow = false; } return g; });
    return {
        root,
        fireworks: !!th.fireworks,
        obstacle: (i) => protos[i % protos.length].clone(),
        update(dt, t){ for(const f of S.tick) f(dt, t); }
    };
}
