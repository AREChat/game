// ===== 描画バックエンド②：Three.js（公式ファイルを vendor/three/ に おいた時だけ つかわれる）=====
//  !! この ファイルは Three.js が 手元に ない 環境で 書かれたため、実際の Three.js での 動作は 未検証です !!
//  動かない／エラーが出た場合は 自動的に WebGL2 版に きりかわり、理由が 診断画面に のこります。
import {T, source} from "./engine.js";          // ここで Three.js の 読みこみに しっぱいすると この import 自体が エラーになる
import {Geo} from "./gl.js";
import {texCanvas} from "./textures.js";
import {SPRITE_H, spriteImage, pickView, spriteReady} from "./df-sprites.js";
import {propImg, propNear, nearFadeK, propPending, whenProp, propAspect} from "./df-props.js";
import {addPrim} from "./backend-gl2.js";

export async function create(canvas, opts){
    const o = opts || {};
    T.ColorManagement.enabled = true;
    const coarse = (() => { try{ return matchMedia("(pointer:coarse)").matches; }catch(_e){ return false; } })();   // スマホ・タブレット
    const renderer = new T.WebGLRenderer({canvas, antialias: !coarse, alpha: false, powerPreference: "high-performance"});   // スマホは 縁のギザギザ消し（MSAA）を やめる（重さの 大きな 原因・2026-12-09）
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = coarse ? T.PCFShadowMap : T.PCFSoftShadowMap;   // スマホは かるい 影
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(70, 1, .1, 500);
    camera.rotation.order = "YXZ";
    const hemi = new T.HemisphereLight(0xeaf3ff, 0x514337, .8), amb = new T.AmbientLight(0xffffff, .42), sun = new T.DirectionalLight(0xfff1d6, 1.45);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -88; sun.shadow.camera.right = 88; sun.shadow.camera.top = 88; sun.shadow.camera.bottom = -88; sun.shadow.camera.near = .5; sun.shadow.camera.far = 380; sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.00018; sun.shadow.normalBias = .025;
    scene.add(hemi, amb, sun, sun.target);
    const envCanvas = document.createElement("canvas"); envCanvas.width = 512; envCanvas.height = 256;
    const envCtx = envCanvas.getContext("2d"), envGrad = envCtx.createLinearGradient(0, 0, 0, 256);
    envGrad.addColorStop(0, "#718ebd"); envGrad.addColorStop(.48, "#d5d4d0"); envGrad.addColorStop(.56, "#ffe2a5"); envGrad.addColorStop(1, "#6e765f"); envCtx.fillStyle = envGrad; envCtx.fillRect(0, 0, 512, 256);
    const sunGlow = envCtx.createRadialGradient(368, 112, 2, 368, 112, 42); sunGlow.addColorStop(0, "rgba(255,246,218,.92)"); sunGlow.addColorStop(1, "rgba(255,223,164,0)"); envCtx.fillStyle = sunGlow; envCtx.fillRect(326, 70, 84, 84);
    const envMap = new T.CanvasTexture(envCanvas); envMap.mapping = T.EquirectangularReflectionMapping; envMap.colorSpace = T.SRGBColorSpace; envMap.needsUpdate = true;
    const texCache = {}; const tex = (n) => { if(texCache[n]) return texCache[n]; const t = new T.CanvasTexture(texCanvas(n)); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return texCache[n] = t; };
    const LIN = new Uint16Array(4097); for(let i = 0; i <= 4096; i++){ const v = i / 4096; LIN[i] = Math.round(65535 * (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4))); }   // 色の 変換は 表で（起動を 軽く。2026-12-23）
    const toGeom = (g, needUv) => {   // 2026-12-23：メモリを 半分に（向き＝1バイト、色＝2バイト、絵を はらない ものは uv なし）。見た目は 同じ
        const bg = new T.BufferGeometry(), n = g.n, pos = new Float32Array(n * 3), nor = new Int8Array(n * 3), col = new Uint16Array(n * 3), uv = needUv ? new Float32Array(n * 2) : null;
        const linear = (v) => LIN[v <= 0 ? 0 : v >= 1 ? 4096 : (v * 4096 + .5) | 0];
        for(let i = 0; i < n; i++){ const k = i * 11, a = i * 3; pos[a] = g.v[k]; pos[a + 1] = g.v[k + 1]; pos[a + 2] = g.v[k + 2]; nor[a] = Math.round(g.v[k + 3] * 127); nor[a + 1] = Math.round(g.v[k + 4] * 127); nor[a + 2] = Math.round(g.v[k + 5] * 127); col[a] = linear(g.v[k + 6]); col[a + 1] = linear(g.v[k + 7]); col[a + 2] = linear(g.v[k + 8]); if(uv){ uv[i * 2] = g.v[k + 9]; uv[i * 2 + 1] = g.v[k + 10]; } }
        bg.setAttribute("position", new T.BufferAttribute(pos, 3)); bg.setAttribute("normal", new T.BufferAttribute(nor, 3, true)); bg.setAttribute("color", new T.BufferAttribute(col, 3, true)); if(uv) bg.setAttribute("uv", new T.BufferAttribute(uv, 2));
        bg.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(g.i) : new Uint16Array(g.i), 1)); bg.computeBoundingSphere(); return bg;
    };
    const build = (prims) => { const g = new Geo(); for(const p of prims) addPrim(g, p); return g; };
    const mkMat = (L) => {
        const add = !!L.add, bl = add || !!L.blend, a = L.tint && L.tint[3] !== undefined ? L.tint[3] : 1;
        if(add){ const m = new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: T.AdditiveBlending, fog: true}); if(L.tint) m.color = new T.Color(L.tint[0], L.tint[1], L.tint[2]); return m; }
        if(L.self){ return new T.MeshBasicMaterial({vertexColors: true, color: new T.Color(1, .92, .86), fog: false}); }   // 2026-12-23：時間帯に よらず いつも 見える 乗り物の 中（夜の かごが まっくらに ならない）
        const water = L.id === "water";
        return new T.MeshStandardMaterial({vertexColors: true, map: L.tex ? tex(L.tex) : null, transparent: bl, opacity: a, depthWrite: !bl, roughness: water ? .24 : .76, metalness: water ? .14 : .035, envMap, envMapIntensity: water ? .42 : .24});
    };
    let shadowNo = 0;
    const B = {name: "three", info: "Three.js r" + source.revision + "（" + source.used + "）", layers: [], protos: {}, pools: {}, sprites: [], used: 0};
    const root = new T.Group(); scene.add(root);
    B.props = []; B.propMat = {}; B.propsOn = true; B.pGeoB = new T.PlaneGeometry(1, 1).translate(0, .5, 0);
    const pmat = (d) => { const both = d.two && d.yaw === undefined, key = d.img + (both ? "*" : ""); if(B.propMat[key]) return B.propMat[key]; const tx = new T.Texture(propImg(d.img)); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy()); tx.needsUpdate = true; return B.propMat[key] = new T.MeshBasicMaterial({map: tx, transparent: false, alphaTest: .42, side: both ? T.DoubleSide : T.FrontSide}); };
    B.showProps = (on) => { B.propsOn = !!on; for(const p of B.props) if(!on) p.m.visible = false; };
    B.pMats = {}; B.pSprites = []; B.pGeo = new T.PlaneGeometry(1, 1); B.sGeo = new T.CircleGeometry(1, 20); B.sMat = new T.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: .25, depthWrite: false});
    B.resize = (w, h, scale) => {
        // 描く 画素の 数に 上限（2026-12-09）：スマホ（画面倍率3）で「ひくい」でも 1.65倍の 大きさで 描いていた → 倍率は 2 まで・画素の 合計に 上限
        const s = scale || 1, dpr = Math.min(window.devicePixelRatio || 1, 2); let k = s * dpr; const budget = coarse ? 1.15e6 : 3.2e6, px = w * h * k * k; if(px > budget) k *= Math.sqrt(budget / px);
        renderer.setPixelRatio(1); renderer.setSize(Math.max(2, Math.floor(w * k)), Math.max(2, Math.floor(h * k)), false); camera.aspect = w / h; camera.updateProjectionMatrix(); B.w = renderer.domElement.width; B.h = renderer.domElement.height; };
    B.getSize = () => [B.w || canvas.clientWidth, B.h || canvas.clientHeight];
    B.setScene = (sc) => {
        for(const p of B.props) root.remove(p.m); B.props = [];
        for(const l of B.layers){ root.remove(l.mesh); l.mesh.geometry.dispose(); l.mesh.material.dispose(); } B.layers = [];
        for(const p of Object.values(B.pools)) for(const m of p){ root.remove(m); } for(const p of Object.values(B.protos)) p.mat.dispose(); B.pools = {}; B.protos = {};
        for(const L of sc.layers){ const g = build(L.prims); if(!g.n) continue; const mesh = new T.Mesh(toGeom(g, !!L.tex), mkMat(L)); mesh.frustumCulled = false; mesh.castShadow = L.id === "solid"; mesh.receiveShadow = L.id === "solid" || L.id === "ground" || L.id === "paths" || L.id === "water"; if(L.add || L.blend) mesh.renderOrder = 2; mesh.visible = !L.hidden; root.add(mesh); B.layers.push({id: L.id, mesh, scroll: L.scroll, map: mesh.material.map}); }
        for(const [name, M] of Object.entries(sc.models)){ const g = build(M.prims); if(g.n) B.protos[name] = {geo: toGeom(g, !!M.tex), mat: mkMat(M)}; }
        const gen = B.gen = (B.gen || 0) + 1;
        const addProp = (d) => { const im = propImg(d.img); if(!im) return; const H = d.h, W = d.w || H * im.naturalWidth / im.naturalHeight;
            // 2026-12-24：両面の 看板・ポスターは、表と 裏を 1まいずつ 作る（1まいを 両面に すると、裏から 見たとき 文字が 左右 反対に なる）
            for(const back of (d.two && d.yaw !== undefined ? [0, Math.PI] : [0])){ const m = new T.Mesh(B.pGeoB, pmat(d)); m.scale.set(W, H, 1); m.position.set(d.x, d.y || 0, d.z); if(d.yaw !== undefined) m.rotation.y = d.yaw + back; root.add(m); B.props.push({m, d, near: propNear(d.img), sh: m.material, mt: null}); } };
        for(const d of (sc.props || [])){ if(propImg(d.img)) addProp(d); else if(propPending(d.img)) whenProp(d.img, () => { if(B.gen === gen) addProp(d); }); }
    };
    B.setHidden = (id, h) => { for(const l of B.layers) if(l.id === id) l.mesh.visible = !h; };
    B.setOffset = (id, dx, dz) => { for(const l of B.layers) if(l.id === id) l.mesh.position.set(dx, 0, dz); };   // レイヤーを よこに ずらす（チーズいせき：へやを ライドの ならびに あわせて ならべる）
    const smat = (n, add) => new T.SpriteMaterial({map: tex(n), transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending});
    // 2026-12-23：星の つぶが 目の すぐ 前を 通ると、画面いっぱいの 白い 光に なる（フラッシュに 見える）ので、近い ほど うすく する
    const starNear = (e, d) => { const w = d.w || d.size || 1, x = d.x - e[0], y = d.y - e[1], z = d.z - e[2], dist = Math.sqrt(x * x + y * y + z * z); return Math.max(0, Math.min(1, (dist / w - 1.2) / 1.8)); };
    B.frame = (cam, env, dyn, t) => {
        camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.position.set(cam.eye[0], cam.eye[1], cam.eye[2]); camera.rotation.set(cam.pitch, cam.yaw + Math.PI, -(cam.roll || 0), "YXZ");
        const c = new T.Color().setRGB(env.fog[0], env.fog[1], env.fog[2]), density = Math.max(.0008, Math.min(.055, 1.4 / Math.max(1, env.far || 120))); scene.background = c; if(!scene.fog || !scene.fog.isFogExp2) scene.fog = new T.FogExp2(c, density); scene.fog.color.copy(c); scene.fog.density = density;
        amb.color.setRGB(env.amb[0], env.amb[1], env.amb[2]); amb.intensity = .48; hemi.color.setRGB(Math.min(1, env.amb[0] * 1.12), Math.min(1, env.amb[1] * 1.12), Math.min(1, env.amb[2] * 1.12)); hemi.groundColor.setRGB(env.amb[0] * .42, env.amb[1] * .34, env.amb[2] * .28); { const sc = env.sunc || [1, .94, .82]; sun.color.setRGB(sc[0], sc[1], sc[2]); sun.intensity = 1.45 * (env.sun === undefined ? 1 : env.sun); }
        const light = env.light || [.4, .8, .45], lightLen = Math.hypot(light[0], light[1], light[2]) || 1, tx0 = cam.eye[0], tz0 = cam.eye[2];
        let tx = tx0, tz = tz0;
        { // かげの ちらつき たいさく（2026-12-19）：かげの ちずの 1ます（約17cm）ぶんずつ しか うごかさない → あるいても かげの ふちが ゆらゆら しない
            const lx = light[0] / lightLen, ly = light[1] / lightLen, lz = light[2] / lightLen, hl = Math.hypot(lx, lz);
            if(hl > .05){
                const texel = 176 / 1024, rx = lz / hl, rz = -lx / hl, fx = lx / hl, fz = lz / hl, texF = texel / Math.max(.2, Math.abs(ly));
                const a = tx * rx + tz * rz, sa = Math.round(a / texel) * texel - a; tx += rx * sa; tz += rz * sa;   // 右むき
                const f = tx * fx + tz * fz, sf = Math.round(f / texF) * texF - f; tx += fx * sf; tz += fz * sf;      // 上むき
            }
        }
        sun.target.position.set(tx, 0, tz); sun.position.set(tx + light[0] / lightLen * 135, light[1] / lightLen * 135, tz + light[2] / lightLen * 135);
        { const ek = env.envk === undefined ? 1 : env.envk; for(const l of B.layers){ const mt = l.mesh.material; if(mt && mt.isMeshStandardMaterial) mt.envMapIntensity = (l.id === "water" ? .42 : .24) * ek; } for(const pr of Object.values(B.protos)){ if(pr.mat && pr.mat.isMeshStandardMaterial) pr.mat.envMapIntensity = .24 * ek; } }   // よるなど：かんきょうマップの あかるさも おとす（env.envk）
        for(const l of B.layers) if(l.scroll && l.map){ l.map.offset.set(t * l.scroll[0], t * l.scroll[1]); }
        for(const p of Object.values(B.pools)) for(const m of p) m.visible = false; for(const s of B.sprites) s.visible = false;
        if(B.propsOn){   // たてえ（木・花・岩・街灯・雲・山・建物の正面）：近くの ものだけ ひょうじ。カメラの 方を 向く（正面の 絵は 向き 固定）
            const kk = Math.max(env.pmin === undefined ? .45 : env.pmin, Math.min(1, (env.amb[0] + env.amb[1] + env.amb[2]) / 3 * 1.5)); for(const mt of Object.values(B.propMat)) mt.color.setRGB(kk, kk, kk);
            const fr = (env.far || 150) * 1.12, ex = cam.eye[0], ez = cam.eye[2];
            const qs3 = B.qOnly ? Math.floor((ex - 2600 + 65) / 100) : null;
            for(const p of B.props){ const d = p.d, dx = ex - d.x, dz = ez - d.z; if(qs3 !== null && Math.floor((d.x - 2600 + 65) / 100) !== qs3){ p.m.visible = false; continue; } if(!d.far && dx * dx + dz * dz > fr * fr){ p.m.visible = false; continue; }
                if(p.near || d.fade){   // のりばの かんばん：近づくと うすく なって きえる（画面いっぱいに ならない）／スクリーンの 絵の ふんわり きりかえ（fade）
                    let k = d.fade ? d.fade() : 1; if(k > 0 && p.near) k *= nearFadeK(Math.hypot(dx, dz), d.img, d.h); if(k <= 0){ p.m.visible = false; continue; }
                    if(k < 1){ if(!p.mt){ p.mt = p.sh.clone(); p.mt.transparent = true; p.mt.alphaTest = .02; } p.mt.color.copy(p.sh.color); p.mt.opacity = k; if(p.m.material !== p.mt) p.m.material = p.mt; } else if(p.m.material !== p.sh) p.m.material = p.sh; }
                p.m.visible = true; if(d.yaw === undefined) p.m.rotation.y = Math.atan2(dx, dz); }
        }
        const used = {}; let si = 0, ps = 0; for(const pm of B.pSprites) pm.body.visible = pm.shadow.visible = false;
        for(const d of dyn){
            if(d.p && spriteReady(d.p)){   // 1枚絵の人（画像が そろっていれば）。上下は まっすぐ、左右だけ カメラの方を向く
                const pv = pickView(cam.eye, d.x, d.z, d.yaw), im = spriteImage(d.p, pv.view), H = (SPRITE_H[d.p] || 2.2) * (d.ss || 1) * im.img.naturalHeight / 256, W = H * im.img.naturalWidth / im.img.naturalHeight;
                const key = d.p + "_" + pv.view; let mt = B.pMats[key]; if(!mt){ const tx = new T.Texture(im.img); tx.colorSpace = T.SRGBColorSpace; tx.needsUpdate = true; mt = B.pMats[key] = new T.MeshBasicMaterial({map: tx, transparent: true, alphaTest: .05, side: T.DoubleSide}); }
                let pm = B.pSprites[ps]; if(!pm){ pm = {body: new T.Mesh(B.pGeo, mt), shadow: new T.Mesh(B.sGeo, B.sMat)}; pm.body.frustumCulled = false; pm.body.renderOrder = 3; pm.shadow.rotation.x = -Math.PI / 2; root.add(pm.body); root.add(pm.shadow); B.pSprites.push(pm); } ps++;
                pm.body.material = mt; pm.body.visible = true; pm.shadow.visible = !d.ns; pm.body.position.set(d.x, (d.y || 0) + H / 2, d.z); pm.body.rotation.set(0, d.fixed ? d.yaw : pv.face, 0); pm.body.scale.set(W, H, 1); pm.shadow.position.set(d.x, (d.y || 0) + .03, d.z); pm.shadow.scale.set(H * .22, H * .22, 1);
                continue;
            }
            if(d.m){ const P = B.protos[d.m]; if(!P) continue; const pool = B.pools[d.m] || (B.pools[d.m] = []); const k = used[d.m] = (used[d.m] || 0) + 1; let m = pool[k - 1]; if(!m){ m = new T.Mesh(P.geo, P.mat); m.rotation.order = "YXZ"; m.frustumCulled = false; if(P.mat.transparent) m.renderOrder = 3; root.add(m); pool.push(m); }
                m.visible = true; m.position.set(d.x, d.y || 0, d.z); m.rotation.set(d.rx || 0, d.yaw || 0, d.rz || 0, "YXZ"); m.scale.set(d.sx || 1, d.sy || 1, d.sz || 1); m.castShadow = !P.mat.transparent; m.receiveShadow = !P.mat.transparent; }
            else if(d.s){ let s = B.sprites[si++]; const key = d.s + (d.add !== false); if(!s){ s = new T.Sprite(smat(d.s, d.add !== false)); s.userData.key = key; root.add(s); B.sprites.push(s); } else if(s.userData.key !== key){ s.material.dispose(); s.material = smat(d.s, d.add !== false); s.userData.key = key; } const c2 = d.c || [1, 1, 1]; s.visible = true; s.position.set(d.x, d.y, d.z); s.scale.set(d.w || d.size || 1, d.h || d.size || 1, 1); s.renderOrder = 4; s.material.opacity = (d.a === undefined ? .8 : d.a) * (d.s === "star" ? starNear(cam.eye, d) : 1); s.material.color.setRGB(c2[0], c2[1], c2[2]); }
        }
        // 影の 描きなおしは 2〜3フレームに 1回（世界ぜんたいを 影用に もう1回 描く ため、スマホで いちばん 重い 処理。2026-12-09）
        renderer.shadowMap.autoUpdate = false; if((shadowNo++ % (coarse ? 3 : 2)) === 0) renderer.shadowMap.needsUpdate = true;
        renderer.render(scene, camera);
    };
    B.renderer = renderer; return B;
}
