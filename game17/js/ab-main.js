// ===== AREBuild：ゲーム本体 =====
import * as THREE from "../vendor/three/build/three.module.min.js";
import {World, B, NAMES, SX, SZ, SY, CH, makeAtlas, solidP, solidW, initWasm, engine} from "./ab-world.js";
await initWasm();   // C++（WebAssembly）の 世界づくり。つかえない ときは JS の 版
// ---- 絵（PNG）：game17/sprites/manifest.json に 名前を 書いた ものだけ よみこむ。 なければ 今までの ブロックの 見た目 ----
// 1キャラ＝正面 _f・横 _s・うしろ _b の 3まい（たとえば hero_f.png）。 むきに あわせて きりかえる。 _f だけ／名前.png 1まい だけでも OK。
// 透明な PNG なら そのまま。 白・ベタぬりの 背景なら ふちから つながる 背景を じどうで 透明に して、よけいな よはくも きりとる。
const SPR = {}, SPR_TINT = new THREE.Color(1, 1, 1), SIDE_RIGHT = {hero: true};   // 横むきの 絵が 右むきなら true（スライムは 左むき）
let TILE_IMG = null;
function loadImg(url){ return new Promise((ok, ng) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ng; im.src = url; }); }
function prepSprite(im){
    const k = Math.min(1, 640 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", {willReadFrequently: true}); x.drawImage(im, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h), p = d.data, op = (i) => p[i * 4 + 3] > 240;
    let keyed = false;
    if(op(0) && op(w - 1) && op(w * (h - 1)) && op(w * h - 1)){   // 四すみが 不透明＝背景つき
        keyed = true;
        const r0 = p[0], g0 = p[1], b0 = p[2], bg = new Uint8Array(w * h), st = [];
        const isBg = (i) => { const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
            return (mx >= 185 && mx - mn <= 16) || Math.abs(r - r0) + Math.abs(g - g0) + Math.abs(b - b0) <= 60; };
        const push = (i) => { if(!bg[i] && isBg(i)){ bg[i] = 1; st.push(i); } };
        for(let xx = 0; xx < w; xx++){ push(xx); push(w * (h - 1) + xx); } for(let yy = 0; yy < h; yy++){ push(yy * w); push(yy * w + w - 1); }
        while(st.length){ const i = st.pop(), xx = i % w; if(xx > 0) push(i - 1); if(xx < w - 1) push(i + 1); if(i >= w) push(i - w); if(i < w * (h - 1)) push(i + w); }
        for(let i = 0; i < w * h; i++){ if(bg[i]) p[i * 4 + 3] = 0; }
        for(let i = 0; i < w * h; i++){ if(!bg[i]){ const xx = i % w; if((xx > 0 && bg[i - 1]) || (xx < w - 1 && bg[i + 1]) || (i >= w && bg[i - w]) || (i < w * (h - 1) && bg[i + w])) p[i * 4 + 3] = Math.min(p[i * 4 + 3], 120); } }
    }
    let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1;
    if(keyed){   // 背景を ぬいた ときだけ よはくを きりとる（ぬき ずみの 絵は 足もとの そろえを こわさない）
        x0 = w; y0 = h; x1 = y1 = -1;
        for(let yy = 0; yy < h; yy++) for(let xx = 0; xx < w; xx++){ if(p[(yy * w + xx) * 4 + 3] > 16){ if(xx < x0) x0 = xx; if(xx > x1) x1 = xx; if(yy < y0) y0 = yy; if(yy > y1) y1 = yy; } }
        if(x1 < 0) return null;   // まっ白・まっ透明
        x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(w - 1, x1 + 2); y1 = Math.min(h - 1, y1 + 2);
    }
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, o = document.createElement("canvas"); o.width = cw; o.height = ch; const ox = o.getContext("2d");
    x.putImageData(d, 0, 0); ox.drawImage(c, x0, y0, cw, ch, 0, 0, cw, ch);
    const tex = new THREE.CanvasTexture(o); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return {tex, aspect: cw / ch};
}
async function loadSprites(){
    try{
        const r = await fetch("sprites/manifest.json", {cache: "no-cache"}); if(!r.ok) return;
        const man = await r.json(), list = man.sprites || [];
        const get = async (u) => { try{ return prepSprite(await loadImg("sprites/" + u + ".png")); }catch(_e){ return null; } };
        for(const n of list){
            if(!/^(hero|slime|slime_green|slime_king|torch)$/.test(n)) continue;
            const f = (await get(n + "_f")) || (await get(n)); if(!f) continue;
            const one = n === "torch";   // たいまつは 1まい だけ
            SPR[n] = {f, s: one ? f : (await get(n + "_s")) || f, b: one ? f : (await get(n + "_b")) || f, sideRight: !!SIDE_RIGHT[n]};
        }
        if(man.tiles){ try{ TILE_IMG = await loadImg("sprites/" + man.tiles); }catch(_e){} }
    }catch(_e){}
}
// むきに あう 絵を えらぶ：ry＝キャラの むき（y まわり）。 カメラに むかって いれば 正面、せなかなら うしろ、よこなら 横（右・左は 反転で あわせる）
function viewOf(S, ry){
    const fx = Math.sin(ry), fz = Math.cos(ry), dot = fx * Math.sin(cam.yaw) + fz * Math.cos(cam.yaw), sr = fx * Math.cos(cam.yaw) - fz * Math.sin(cam.yaw);
    if(dot > 0.55) return {v: S.f, flip: 1}; if(dot < -0.55) return {v: S.b, flip: 1};
    return {v: S.s, flip: (sr >= 0) === S.sideRight ? 1 : -1};
}
// 絵を 1まい 立たせる（足もとが y=0、まんなかが x=0。 いつも カメラの ほうを むく）。 h＝たかさ、wk＝よこ はばの もと（よこ はば＝wk×絵の たて・よこ比）
function mkSprite(n, h, wk){
    const S = SPR[n], sp = new THREE.Sprite(new THREE.SpriteMaterial({map: S.f.tex, transparent: true, alphaTest: 0.05, depthWrite: true}));
    sp.center.set(0.5, 0); sp.userData = {S, bh: h, wk: wk === undefined ? h : wk, flip: 1}; setView(sp, S.f, 1); return sp;
}
function setView(sp, v, flip){ const u = sp.userData; sp.material.map = v.tex; u.flip = flip; sp.scale.set(u.wk * v.aspect * flip, u.bh, 1); }
function faceSprite(sp, ry){ const w = viewOf(sp.userData.S, ry); setView(sp, w.v, w.flip); }
function blobShadow(r){ const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false})); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; return m; }

await loadSprites();
const $ = (id) => document.getElementById(id);
const SAVE_KEY = "arebuild-save-v1";
const REACH = 8, ATTACK_RANGE = 3.4;

// ---------- 持ちもの ----------
const START_INV = {1: 30, 2: 30, 3: 30, 4: 40, 5: 2, 7: 6, 8: 0, 9: 0, 10: 0, jelly: 0};
const BAR = [1, 2, 3, 4, 5, 7, 8, 9, 10];   // 1〜6は さいしょから、7〜9は クラフトで ふえる
const ICON = {1: "#60b240", 2: "#88603c", 3: "#8e9298", 4: "#c49658", 5: "#a06a34", 7: "#f0a030", 8: "#b65440", 9: "#60d696", 10: "#bee8f8"};
// ブロックの 絵（PNG タイル）が あれば、バーの 四角に つかう（くさ→よこ・つち・いし・もくざい・レンガ・ぷるぷる・ガラス）
if(TILE_IMG){
    const T = TILE_IMG.naturalHeight, TILE_OF = {1: 1, 2: 2, 3: 3, 4: 4, 8: 5, 9: 6, 10: 7}, st = document.createElement("style"); document.head.appendChild(st);
    for(const id in TILE_OF){ const c = document.createElement("canvas"); c.width = c.height = 64; c.getContext("2d").drawImage(TILE_IMG, TILE_OF[id] * T, 0, T, T, 0, 0, 64, 64);
        c.toBlob((bl) => { if(bl) st.appendChild(document.createTextNode(".slot .sw.t" + id + "{background-image:url(" + URL.createObjectURL(bl) + ")!important;background-size:cover}")); }); }
}
const RECIPES = [
    {id: "door", name: "ドア", icon: "🚪", cost: {4: 3}, give: {5: 1}, note: "もくざい ×3"},
    {id: "torch", name: "たいまつ ×2", icon: "🔥", cost: {4: 1, jelly: 1}, give: {7: 2}, note: "もくざい ×1・スライムのかけら ×1"},
    {id: "brick", name: "レンガ ×2", icon: "🧱", cost: {3: 2, 2: 1}, give: {8: 2}, note: "いし ×2・つち ×1"},
    {id: "jelly", name: "ぷるぷるブロック ×2", icon: "🟩", cost: {jelly: 3}, give: {9: 2}, note: "スライムのかけら ×3"},
    {id: "glass", name: "ガラス ×2", icon: "🔷", cost: {jelly: 2, 3: 1}, give: {10: 2}, note: "スライムのかけら ×2・いし ×1"},
    {id: "sword", name: "つよいつるぎ", icon: "🗡️", cost: {3: 6, 4: 2}, give: {sword: 1}, note: "いし ×6・もくざい ×2（こうげき 2ばい）", once: true}
];

const S = {inv: Object.assign({}, START_INV), sel: 0, hp: 10, sword: false, mute: false, started: false};
let rooms = new Map();           // 完成した部屋
let helpShown = false;

// ---------- 音（WebAudio・オリジナルの小さな効果音）----------
let AC = null;
function ac(){ if(!AC){ try{ AC = new (window.AudioContext || window.webkitAudioContext)(); }catch(_e){} } if(AC && AC.state === "suspended") AC.resume(); return AC; }
function tone(f, d, type, vol, slide){
    if(S.mute) return; const a = ac(); if(!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type || "square"; o.frequency.setValueAtTime(f, t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
    g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
const SFX = {
    place: () => tone(300, 0.09, "square", 0.05, 0.6), brk: () => { tone(160, 0.12, "sawtooth", 0.05, 0.5); },
    hit: () => tone(520, 0.08, "triangle", 0.07, 0.5), kill: () => { tone(400, 0.1, "triangle", 0.07, 1.6); setTimeout(() => tone(600, 0.12, "triangle", 0.07, 1.4), 90); },
    hurt: () => tone(200, 0.2, "sawtooth", 0.06, 0.5), jump: () => tone(380, 0.1, "sine", 0.05, 1.8),
    craft: () => { tone(500, 0.08, "triangle", 0.06); setTimeout(() => tone(750, 0.12, "triangle", 0.06), 80); },
    room: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.07), i * 120)); },
    no: () => tone(140, 0.12, "square", 0.04)
};

// ---------- シーン ----------
const cv = $("cv");
let renderer;
try{ renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, powerPreference: "high-performance"}); }
catch(e){ $("noGl").hidden = false; throw e; }
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x9fd2f0, 55, 120);
const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 220);
const hemi = new THREE.HemisphereLight(0xdff0ff, 0x6a5a40, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2d8, 1.5); sun.position.set(0.6, 1, 0.4); scene.add(sun, sun.target);
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2.5;
{ const c = sun.shadow.camera; c.left = c.bottom = -30; c.right = c.top = 30; c.near = 1; c.far = 150; }
const tl = []; for(let i = 0; i < 4; i++){ const p = new THREE.PointLight(0xffa850, 0, 9, 1.6); p.position.set(0, -50, 0); scene.add(p); tl.push(p); }
// 空：グラデーション・太陽・くも・夜の星（シェーダー）
const skyU = {top: {value: new THREE.Color(0x3a78d8)}, hor: {value: new THREE.Color(0x9fd2f0)}, sunDir: {value: new THREE.Vector3(0.5, 0.8, 0.3)}, day: {value: 1}, time: {value: 0}};
const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 vD; uniform vec3 top, hor, sunDir; uniform float day, time;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1,0)), f.x), mix(h2(i + vec2(0,1)), h2(i + vec2(1,1)), f.x), f.y); }
        float fbm(vec2 p){ return vn(p) * 0.5 + vn(p * 2.1) * 0.27 + vn(p * 4.3) * 0.15 + vn(p * 8.7) * 0.08; }
        void main(){
            vec3 d = normalize(vD); float up = max(d.y, 0.0);
            vec3 col = mix(hor, top, pow(up, 0.55));
            float sd = max(dot(d, normalize(sunDir)), 0.0), sv = smoothstep(0.0, 0.35, day);
            col += vec3(1.0, 0.85, 0.55) * (pow(sd, 6.0) * 0.22 + pow(sd, 48.0) * 0.45) * sv;
            col = mix(col, vec3(1.0, 0.97, 0.88) * 2.2, smoothstep(0.9993, 0.9998, sd) * sv);
            if(d.y > 0.01){
                vec2 uv = d.xz / (d.y + 0.28) * 1.7 + vec2(time * 0.012, time * 0.004);
                float c = smoothstep(0.52, 0.82, fbm(uv)); float edge = smoothstep(0.01, 0.22, d.y);
                vec3 cc = mix(vec3(0.34, 0.38, 0.5), vec3(1.0), 0.25 + 0.75 * day) * (0.8 + 0.4 * smoothstep(0.55, 0.9, fbm(uv + 3.1)));
                col = mix(col, cc, c * 0.88 * edge);
                float st = (1.0 - day) * step(0.9975, h2(floor(d.xz / (d.y + 0.2) * 70.0))) * smoothstep(0.05, 0.3, d.y) * (1.0 - c);
                col += vec3(st) * 1.4;
            }
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
        }`
}));
skyMesh.frustumCulled = false; skyMesh.renderOrder = -10; scene.add(skyMesh);
function shade(o, recv){ o.traverse((c) => { if(c.isMesh && !(c.material && c.material.isMeshBasicMaterial)){ c.castShadow = true; c.receiveShadow = recv !== false; } }); return o; }

// ---- 画質（1 ふつう／2 高＝かげ・くも／3 最高＝かげ高精細＋ブルーム＋なめらか）----
const QUAL = [null, {name: "ふつう", pr: 1.5, shadow: 0, bloom: false}, {name: "高", pr: 2, shadow: 2048, bloom: false}, {name: "最高", pr: 2.5, shadow: 4096, bloom: true}];
let qLevel = 2, qAuto = true, composer = null, bloomPass = null, qBusy = 0;
try{ const q = parseInt(localStorage.getItem("arebuild-q") || "0", 10); if(q >= 1 && q <= 3){ qLevel = q; qAuto = false; } }catch(_e){}
function applyQuality(){
    const Q = QUAL[qLevel], was = renderer.shadowMap.enabled;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.pr));
    renderer.shadowMap.enabled = Q.shadow > 0; sun.castShadow = Q.shadow > 0;
    if(Q.shadow > 0 && sun.shadow.mapSize.x !== Q.shadow){ sun.shadow.mapSize.set(Q.shadow, Q.shadow); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map = null; } }
    if(was !== renderer.shadowMap.enabled) scene.traverse((o) => { if(o.material){ (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.needsUpdate = true; }); } });
    if(Q.bloom){
        const my = ++qBusy;
        Promise.all([import("../vendor/three/examples/jsm/postprocessing/EffectComposer.js"), import("../vendor/three/examples/jsm/postprocessing/RenderPass.js"), import("../vendor/three/examples/jsm/postprocessing/UnrealBloomPass.js"), import("../vendor/three/examples/jsm/postprocessing/OutputPass.js")]).then(([EC, RP, UB, OP]) => {
            if(my !== qBusy || qLevel !== 3) return;
            const sz = renderer.getDrawingBufferSize(new THREE.Vector2());
            const rt = new THREE.WebGLRenderTarget(sz.x, sz.y, {type: THREE.HalfFloatType, samples: 4});
            composer = new EC.EffectComposer(renderer, rt); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight);
            composer.addPass(new RP.RenderPass(scene, camera));
            bloomPass = new UB.UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.32, 0.55, 0.92); composer.addPass(bloomPass);
            composer.addPass(new OP.OutputPass());
        }).catch(() => { composer = null; });
    } else { qBusy++; if(composer){ try{ composer.dispose(); }catch(_e){} composer = null; } }
    document.body.classList.toggle("q1", qLevel === 1);
    if(typeof resize === "function") resize();
}

const atlas = makeAtlas(TILE_IMG);
const matO = new THREE.MeshStandardMaterial({map: atlas, vertexColors: true, roughness: 0.93, metalness: 0});
const matG = new THREE.MeshStandardMaterial({map: atlas, vertexColors: true, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.82, depthWrite: false});

const world = new World();
const chunkMesh = {};   // "cx,cz" -> {o, g}
function rebuildChunks(){
    for(const k of world.dirty){
        const [cx, cz] = k.split(",").map(Number), m = chunkMesh[k];
        if(m){ if(m.o){ scene.remove(m.o); m.o.geometry.dispose(); } if(m.g){ scene.remove(m.g); m.g.geometry.dispose(); } }
        const r = world.buildChunk(cx, cz), e = {o: null, g: null};
        if(r.opaque){ e.o = new THREE.Mesh(r.opaque, matO); e.o.castShadow = e.o.receiveShadow = true; scene.add(e.o); }
        if(r.glass){ e.g = new THREE.Mesh(r.glass, matG); e.g.renderOrder = 2; e.g.receiveShadow = true; scene.add(e.g); }
        chunkMesh[k] = e;
    }
    world.dirty.clear();
}

// ドアの絵
function doorTex(upper){
    const c = document.createElement("canvas"); c.width = 32; c.height = 32; const g = c.getContext("2d");
    g.fillStyle = "#a8743a"; g.fillRect(0, 0, 32, 32);
    for(let i = 0; i < 32; i += 8){ g.fillStyle = i % 16 ? "#b07c42" : "#9a6830"; g.fillRect(i, 0, 8, 32); }
    g.strokeStyle = "#5a3818"; g.lineWidth = 2; g.strokeRect(1, 1, 30, 30);
    if(upper){ g.fillStyle = "#bfe6f6"; g.fillRect(8, 7, 16, 12); g.strokeRect(8, 7, 16, 12); g.beginPath(); g.moveTo(16, 7); g.lineTo(16, 19); g.stroke(); }
    else { g.fillStyle = "#f2c84a"; g.beginPath(); g.arc(25, 18, 2.6, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const matDoorLo = new THREE.MeshLambertMaterial({map: doorTex(false)}), matDoorUp = new THREE.MeshLambertMaterial({map: doorTex(true)});
const doorMeshes = new Map();     // "x,y,z" -> {grp, open, base}
const torchMeshes = new Map();    // "x,y,z" -> {grp, flame}
const geoDoor = new THREE.BoxGeometry(0.94, 1, 0.14); geoDoor.translate(0.47, 0, 0);
const geoStick = new THREE.BoxGeometry(0.12, 0.5, 0.12), geoFlame = new THREE.BoxGeometry(0.2, 0.2, 0.2);
const matStick = new THREE.MeshStandardMaterial({color: 0x7a5028, roughness: 0.9}), matFlame = new THREE.MeshBasicMaterial({color: 0xffffff}); matFlame.color.setRGB(2.6, 1.45, 0.45);

function addDoorPart(x, y, z, upper){
    const k = x + "," + y + "," + z, grp = new THREE.Group();
    const m = new THREE.Mesh(geoDoor, upper ? matDoorUp : matDoorLo); grp.add(m);
    // かべが ひだり・みぎ（x方向）にあれば x方向にのびる
    const wallX = solidW(world.get(x - 1, y, z)) || solidW(world.get(x + 1, y, z));
    const base = wallX ? 0 : Math.PI / 2;
    const hx = wallX ? x + 0.03 : x + 0.5, hz = wallX ? z + 0.5 : z + 0.03;
    grp.position.set(hx, y + 0.5, hz); grp.rotation.y = base;
    shade(grp); scene.add(grp); doorMeshes.set(k, {grp, open: 0, base});
}
function removeDoorPart(x, y, z){ const k = x + "," + y + "," + z, d = doorMeshes.get(k); if(d){ scene.remove(d.grp); doorMeshes.delete(k); } }
function addTorch(x, y, z){
    const grp = new THREE.Group(); let f;
    if(SPR.torch){ const sp = mkSprite("torch", 0.95); sp.position.y = -0.48; grp.add(sp); f = new THREE.Object3D(); grp.add(f); }   // PNG の たいまつ（あれば）
    else { const s = new THREE.Mesh(geoStick, matStick); s.position.y = -0.2; grp.add(s); f = new THREE.Mesh(geoFlame, matFlame); f.position.y = 0.16; grp.add(f); }
    shade(grp); grp.position.set(x + 0.5, y + 0.5, z + 0.5); scene.add(grp); torchMeshes.set(x + "," + y + "," + z, {grp, flame: f});
}
function removeTorch(x, y, z){ const k = x + "," + y + "," + z, t = torchMeshes.get(k); if(t){ scene.remove(t.grp); torchMeshes.delete(k); } }
function syncProps(){ // 読みこみ直後：ドア・たいまつの見た目を作る
    for(const m of doorMeshes.values()) scene.remove(m.grp); doorMeshes.clear();
    for(const m of torchMeshes.values()) scene.remove(m.grp); torchMeshes.clear();
    for(let y = 0; y < SY; y++) for(let z = 0; z < SZ; z++) for(let x = 0; x < SX; x++){
        const id = world.get(x, y, z);
        if(id === B.DOOR_LO) addDoorPart(x, y, z, false); else if(id === B.DOOR_UP) addDoorPart(x, y, z, true); else if(id === B.TORCH) addTorch(x, y, z);
    }
}

// ---------- プレイヤー ----------
const player = {x: SX / 2 + 0.5, y: 0, z: SZ / 2 + 0.5, vx: 0, vy: 0, vz: 0, on: false, face: 0, hurtT: 0, atkT: 0};
const PW = 0.3, PH = 1.8;
const pGroup = new THREE.Group();
(function buildPlayer(){
    const mat = (c) => new THREE.MeshLambertMaterial({color: c});
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.3), mat(0x3a78d8)); body.position.y = 0.75; pGroup.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), mat(0xf2c8a0)); head.position.y = 1.35; pGroup.add(head);
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.5), mat(0x6a3a1a)); hair.position.y = 1.62; pGroup.add(hair);
    const eyeG = new THREE.BoxGeometry(0.07, 0.09, 0.02), eyeM = mat(0x222233);
    const e1 = new THREE.Mesh(eyeG, eyeM); e1.position.set(-0.11, 1.38, 0.235); pGroup.add(e1);
    const e2 = e1.clone(); e2.position.x = 0.11; pGroup.add(e2);
    const legG = new THREE.BoxGeometry(0.2, 0.42, 0.24), legM = mat(0x38406a);
    const l1 = new THREE.Mesh(legG, legM); l1.position.set(-0.13, 0.21, 0); pGroup.add(l1);
    const l2 = l1.clone(); l2.position.x = 0.13; pGroup.add(l2); pGroup.userData.legs = [l1, l2];
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), mat(0xdfe6ee)); sw.position.set(0.36, 0.85, 0.18); sw.rotation.x = 0.5; pGroup.add(sw); pGroup.userData.sword = sw;
})();
let heroSpr = null;
if(SPR.hero){ pGroup.children.slice().forEach((c) => { c.visible = false; }); heroSpr = mkSprite("hero", 1.8); pGroup.add(heroSpr, blobShadow(0.42)); }   // PNG の 主人公（あれば）
shade(pGroup, false); scene.add(pGroup);

function collides(x, y, z){ // プレイヤーの はこ（足もと x,y,z）
    const x0 = Math.floor(x - PW), x1 = Math.floor(x + PW), y0 = Math.floor(y + 0.001), y1 = Math.floor(y + PH - 0.001), z0 = Math.floor(z - PW), z1 = Math.floor(z + PW);
    for(let yy = y0; yy <= y1; yy++) for(let zz = z0; zz <= z1; zz++) for(let xx = x0; xx <= x1; xx++){
        if(xx < 0 || zz < 0 || xx >= SX || zz >= SZ) return true;
        if(solidP(world.get(xx, yy, zz))) return true;
    }
    return false;
}
function placePlayerAtSpawn(){
    player.x = SX / 2 + 0.5; player.z = SZ / 2 + 0.5; player.y = world.surfaceY(Math.floor(player.x), Math.floor(player.z)) + 0.01; player.vx = player.vy = player.vz = 0;
}

// ---------- モンスター（スライム系だけ）----------
const monsters = [];
const HURT_TINT = new THREE.Color(1, 0.55, 0.55);
const SLIME_TYPES = {
    slime: {name: "スライム", hp: 3, color: 0x58a8ff, r: 0.45, jelly: 1, dmg: 1, speed: 2.2},
    green: {name: "グリーンスライム", hp: 5, color: 0x6ad060, r: 0.5, jelly: 2, dmg: 1, speed: 2.4},
    king: {name: "キングスライム", hp: 12, color: 0xb070f0, r: 0.9, jelly: 4, dmg: 2, speed: 1.7}
};
function makeSlime(type, x, z){
    const T = SLIME_TYPES[type], grp = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(T.r, 16, 12), new THREE.MeshStandardMaterial({color: T.color, roughness: 0.18, metalness: 0, transparent: true, opacity: 0.9, emissive: T.color, emissiveIntensity: 0.14}));
    body.scale.y = 0.82; body.position.y = T.r * 0.82; grp.add(body);
    const sn = SPR[type === "king" ? "slime_king" : (type === "green" ? "slime_green" : "slime")] ? (type === "king" ? "slime_king" : (type === "green" ? "slime_green" : "slime")) : (SPR.slime ? "slime" : null);
    let spr = null;
    if(sn){ body.material.visible = false; spr = mkSprite(sn, T.r * 2 / 0.82, T.r * 2.1); spr.position.y = -T.r; body.add(spr); grp.add(blobShadow(T.r * 0.85)); }   // PNG の スライム（あれば）：からだの はねる動きは そのまま つかう
    const eg = new THREE.SphereGeometry(T.r * 0.11, 8, 6), em = new THREE.MeshBasicMaterial({color: 0x15152a});
    const e1 = new THREE.Mesh(eg, em); e1.position.set(-T.r * 0.34, T.r * 0.95, T.r * 0.82); grp.add(e1);
    const e2 = e1.clone(); e2.position.x = T.r * 0.34; grp.add(e2); if(spr){ e1.visible = e2.visible = false; }
    if(type === "king" && !spr){ const cr = new THREE.Mesh(new THREE.ConeGeometry(T.r * 0.35, T.r * 0.5, 4), new THREE.MeshLambertMaterial({color: 0xffd23a})); cr.position.y = T.r * 1.75; grp.add(cr); }
    shade(grp, false); scene.add(grp);
    const m = {type, T, grp, body, spr, x, z, y: world.surfaceY(Math.floor(x), Math.floor(z)), vy: 0, hp: T.hp, vx: 0, vz: 0, wander: Math.random() * 6, dir: Math.random() * 6.28, hop: Math.random() * 3, cool: 0, hurt: 0, kx: 0, kz: 0};
    monsters.push(m); return m;
}
function killMonster(m){
    scene.remove(m.grp); const i = monsters.indexOf(m); if(i >= 0) monsters.splice(i, 1);
    S.inv.jelly += m.T.jelly; SFX.kill(); burst(m.x, m.y + 0.5, m.z, m.T.color, 10); toast("スライムのかけら ×" + m.T.jelly + " ゲット！"); refreshUI(); saveSoon();
    if(!say("jelly", 2, true) && Math.random() < 0.3) say("sl" + (1 + Math.floor(Math.random() * 3)), 1);
}
function spawnSlimes(){
    let n = monsters.length, tries = 0;
    while(n < 7 && tries++ < 60){
        const x = 3 + Math.random() * (SX - 6), z = 3 + Math.random() * (SZ - 6);
        if(Math.hypot(x - player.x, z - player.z) < 14) continue;
        const cx = Math.floor(x), cz = Math.floor(z), sy = world.surfaceY(cx, cz);
        if(world.get(cx, sy - 1, cz) !== B.GRASS) continue;
        const r = Math.random(); makeSlime(r < 0.08 ? "king" : (r < 0.4 ? "green" : "slime"), x, z); n++;
    }
}
function monsterSolid(x, y, z){ return solidW(world.get(Math.floor(x), Math.floor(y), Math.floor(z))) || x < 0.5 || z < 0.5 || x > SX - 0.5 || z > SZ - 0.5; }
function updateMonster(m, dt){
    const T = m.T, dx = player.x - m.x, dz = player.z - m.z, d = Math.hypot(dx, dz);
    m.cool -= dt; m.hurt -= dt;
    let tx = 0, tz = 0, chase = d < 9 && Math.abs(player.y - m.y) < 3;
    if(chase){ tx = dx / d; tz = dz / d; }
    else { m.wander -= dt; if(m.wander < 0){ m.wander = 2 + Math.random() * 3; m.dir = Math.random() * 6.28; m.still = Math.random() < 0.3; } if(!m.still){ tx = Math.cos(m.dir) * 0.5; tz = Math.sin(m.dir) * 0.5; } }
    // ぴょんぴょん
    const onGround = m.y <= world.surfaceY(Math.floor(m.x), Math.floor(m.z)) + 0.02 || m.grounded;
    m.hop -= dt;
    if(m.grounded && m.hop <= 0 && (tx || tz)){ m.vy = 5.2; m.hop = 0.55 + Math.random() * 0.5; m.vx = tx * T.speed * (chase ? 1.4 : 1); m.vz = tz * T.speed * (chase ? 1.4 : 1); }
    // ノックバック
    m.vx += m.kx; m.vz += m.kz; m.kx = m.kz = 0;
    m.vy -= 20 * dt;
    let nx = m.x + m.vx * dt, nz = m.z + m.vz * dt, ny = m.y + m.vy * dt;
    if(monsterSolid(nx, m.y + 0.2, m.z) || monsterSolid(nx, m.y + 1.1, m.z)){ nx = m.x; m.vx = 0; }
    if(monsterSolid(m.x, m.y + 0.2, nz) || monsterSolid(m.x, m.y + 1.1, nz)){ nz = m.z; m.vz = 0; }
    m.x = nx; m.z = nz;
    const floorY = (() => { for(let yy = Math.floor(Math.max(m.y, ny)) + 1; yy >= 0; yy--){ if(solidW(world.get(Math.floor(m.x), yy, Math.floor(m.z)))) return yy + 1; } return 0; })();
    if(ny <= floorY){ ny = floorY; if(m.vy < 0){ m.vy = 0; m.vx *= 0.3; m.vz *= 0.3; } m.grounded = true; } else m.grounded = false;
    if(m.vy > 0 && monsterSolid(m.x, ny + 1.3, m.z)){ m.vy = 0; }
    m.y = ny;
    // 体当たり
    if(d < T.r + 0.45 && Math.abs(player.y - m.y) < 1.2 && m.cool <= 0 && player.hurtT <= 0){ hurtPlayer(T.dmg, dx / (d || 1), dz / (d || 1)); m.cool = 1.2; }
    // 見た目
    const sq = m.grounded ? 0.82 : 1.05;
    m.body.scale.y += (sq - m.body.scale.y) * Math.min(1, dt * 10); m.body.position.y = T.r * m.body.scale.y;
    m.grp.position.set(m.x, m.y, m.z); if(tx || tz) m.grp.rotation.y = Math.atan2(tx, tz);
    m.body.material.opacity = m.hurt > 0 ? 0.55 : 0.86;
    if(m.spr){ faceSprite(m.spr, m.grp.rotation.y); m.spr.material.color.copy(SPR_TINT); if(m.hurt > 0) m.spr.material.color.multiply(HURT_TINT); }
}
function hurtPlayer(n, kx, kz){
    S.hp = Math.max(0, S.hp - n); player.hurtT = 1.0; player.vx = -kx * 5; player.vz = -kz * 5; player.vy = 4.5; SFX.hurt(); refreshUI();
    if(S.hp <= 0){ toast("たおれちゃった…！ もどって やりなおそう"); say("down", 4); S.hp = maxHP(); placePlayerAtSpawn(); refreshUI(); }
}
const maxHP = () => 10 + 2 * rooms.size;

// ---------- かんたんなエフェクト（点滅しない）----------
const bits = [];
const geoBit = new THREE.BoxGeometry(0.12, 0.12, 0.12);
function burst(x, y, z, color, n, up){
    for(let i = 0; i < n; i++){
        const m = new THREE.Mesh(geoBit, new THREE.MeshBasicMaterial({color, transparent: true}));
        m.position.set(x + (Math.random() - 0.5) * 0.5, y, z + (Math.random() - 0.5) * 0.5); scene.add(m);
        bits.push({m, vx: (Math.random() - 0.5) * 3, vy: (up ? 2 + Math.random() * 2 : 2 + Math.random() * 3), vz: (Math.random() - 0.5) * 3, life: 0.9, g: up ? 0 : 12});
    }
}
function updateBits(dt){
    for(let i = bits.length - 1; i >= 0; i--){
        const b = bits[i]; b.life -= dt; b.vy -= b.g * dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt; b.m.material.opacity = Math.max(0, b.life / 0.9);
        if(b.life <= 0){ scene.remove(b.m); b.m.material.dispose(); bits.splice(i, 1); }
    }
}
function pop(text, x, y, z){
    const el = document.createElement("div"); el.className = "pop"; el.textContent = text; document.body.appendChild(el);
    const v = new THREE.Vector3(x, y, z).project(camera); el.style.left = ((v.x * 0.5 + 0.5) * innerWidth) + "px"; el.style.top = ((-v.y * 0.5 + 0.5) * innerHeight) + "px";
    setTimeout(() => el.remove(), 900);
}

// ---------- 部屋 ----------
function checkRooms(silent){
    const now = world.detectRooms(), before = rooms;
    let newOnes = 0, lost = 0;
    for(const k of now.keys()) if(!before.has(k)) newOnes++;
    for(const k of before.keys()) if(!now.has(k)) lost++;
    rooms = now;
    if(!silent){
        if(newOnes > 0){ banner("🏠 部屋が完成した！", "拠点レベル " + level() + " にアップ！"); SFX.room(); const f = [...now.values()].pop(); if(f){ const c = f.cells[0].split(",").map(Number); burst(c[0] + 0.5, f.y0 + 0.5, c[1] + 0.5, 0xffe070, 24, true); } S.hp = maxHP(); say("room" + (1 + (rooms.size - 1) % 3), 3); }
        else if(lost > 0){ toast("部屋がこわれちゃった（拠点レベル " + level() + "）"); say("roomLost", 2, true); }
    }
    refreshUI();
}
const level = () => 1 + rooms.size;

// ---------- 入力 ----------
const keys = {};
const cam = {yaw: 0.7, pitch: 0.95, dist: 13};
let mouse = {x: innerWidth / 2, y: innerHeight / 2, has: false};
let touchMode = "build";   // build=おく／break=こわす
const isTouch = matchMedia("(pointer: coarse)").matches;
const stick = {x: 0, z: 0};

function ndc(){ return new THREE.Vector2((mouse.x / innerWidth) * 2 - 1, -(mouse.y / innerHeight) * 2 + 1); }
const raycaster = new THREE.Raycaster();
function pickRay(){
    raycaster.setFromCamera(ndc(), camera);
    const o = raycaster.ray.origin, d = raycaster.ray.direction;
    const hit = world.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 60);
    // モンスター
    let mh = null, mt = 1e9;
    for(const m of monsters){
        const c = new THREE.Vector3(m.x, m.y + m.T.r * 0.9, m.z), oc = c.clone().sub(o), t = oc.dot(d); if(t < 0) continue;
        const dist2 = oc.lengthSq() - t * t, rr = m.T.r * 1.15; if(dist2 > rr * rr) continue;
        const tt = t - Math.sqrt(rr * rr - dist2); if(tt < mt){ mt = tt; mh = m; }
    }
    if(mh && (!hit || mt < hit.t)) return {monster: mh};
    return hit ? {block: hit} : null;
}
function inReach(x, y, z){ return Math.hypot(x + 0.5 - player.x, y + 0.5 - (player.y + 0.9), z + 0.5 - player.z) <= REACH; }

function doAttack(m){
    const d = Math.hypot(m.x - player.x, m.z - player.z);
    if(d > ATTACK_RANGE){ toast("とおいよ！ ちかづいて たたこう"); SFX.no(); return; }
    if(player.atkT > 0) return; player.atkT = 0.35;
    const dmg = S.sword ? 2 : 1; m.hp -= dmg; m.hurt = 0.25; SFX.hit();
    const nx = (m.x - player.x) / (d || 1), nz = (m.z - player.z) / (d || 1); m.kx = nx * 4; m.kz = nz * 4; m.vy = Math.max(m.vy, 3);
    pop("-" + dmg, m.x, m.y + m.T.r * 2, m.z); burst(m.x, m.y + 0.6, m.z, 0xffffff, 4);
    pGroup.userData.sword.rotation.x = -1.2; player.face = Math.atan2(nx, nz);
    if(m.hp <= 0) killMonster(m);
}
function playerOverlapsCell(x, y, z){
    return player.x + PW > x && player.x - PW < x + 1 && player.z + PW > z && player.z - PW < z + 1 && player.y + PH > y && player.y < y + 1;
}
function doPlace(hit){
    const id = BAR[S.sel], have = S.inv[id] || 0;
    if(have <= 0){ toast(NAMES[id] + "が ないよ（クラフトや かいたい で あつめよう）"); SFX.no(); return; }
    const x = hit.px, y = hit.py, z = hit.pz;
    if(!world.inb(x, y, z) || world.get(x, y, z) !== 0 && world.get(x, y, z) !== B.TORCH){ SFX.no(); return; }
    if(!inReach(x, y, z)){ toast("とおすぎるよ"); SFX.no(); return; }
    if(id === B.DOOR_LO){
        if(!world.inb(x, y + 1, z) || world.get(x, y + 1, z) !== 0){ toast("ドアの うえに ブロックが あるよ"); SFX.no(); return; }
        if(!solidW(world.get(x, y - 1, z))){ toast("ドアは ゆかの うえに おいてね"); SFX.no(); return; }
        if(playerOverlapsCell(x, y, z) || playerOverlapsCell(x, y + 1, z)) { /* ドアは通れるのでOK */ }
        world.set(x, y, z, B.DOOR_LO); world.set(x, y + 1, z, B.DOOR_UP);
    } else {
        if(id === B.TORCH){ if(world.get(x, y, z) !== 0){ SFX.no(); return; } }
        else if(playerOverlapsCell(x, y, z)){ toast("じぶんの いる ばしょには おけないよ"); SFX.no(); return; }
        else if(monsters.some((m) => Math.abs(m.x - (x + 0.5)) < m.T.r + 0.5 && Math.abs(m.z - (z + 0.5)) < m.T.r + 0.5 && m.y < y + 1 && m.y + 1 > y)){ toast("スライムが いるよ"); SFX.no(); return; }
        world.set(x, y, z, id);
    }
    S.inv[id] = have - 1; SFX.place(); afterEdit(); saveSoon();
}
function doBreak(hit){
    const {x, y, z} = hit; let id = hit.id;
    if(y === 0){ toast("いちばん したの ブロックは こわせないよ"); SFX.no(); return; }
    if(!inReach(x, y, z)){ toast("とおすぎるよ"); SFX.no(); return; }
    let drop = id;
    if(id === B.DOOR_UP){ world.set(x, y, z, 0); world.set(x, y - 1, z, 0); drop = B.DOOR_LO; }
    else if(id === B.DOOR_LO){ world.set(x, y, z, 0); world.set(x, y + 1, z, 0); }
    else world.set(x, y, z, 0);
    S.inv[drop] = (S.inv[drop] || 0) + 1; SFX.brk(); burst(x + 0.5, y + 0.5, z + 0.5, ICON[drop] ? parseInt(ICON[drop].slice(1), 16) : 0x999999, 6); afterEdit(); saveSoon();
}
let editPending = false;
function afterEdit(){ editPending = true; refreshUI(); }

function onAction(btn){ // 0=おく／たたく 2=こわす
    ac();
    const r = pickRay(); if(!r) return;
    if(r.monster){ doAttack(r.monster); return; }
    if(btn === 2) doBreak(r.block); else doPlace(r.block);
}
let down = null;
cv.addEventListener("contextmenu", (e) => e.preventDefault());
cv.addEventListener("pointerdown", (e) => {
    cv.setPointerCapture(e.pointerId); mouse.x = e.clientX; mouse.y = e.clientY; mouse.has = true;
    down = {x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, btn: e.button, moved: false, id: e.pointerId, t: performance.now()};
});
cv.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.has = true;
    if(!down || e.pointerId !== down.id) return;
    if(!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true;
    if(down.moved){ cam.yaw -= (e.clientX - down.lx) * 0.006; cam.pitch = Math.max(0.5, Math.min(1.35, cam.pitch + (e.clientY - down.ly) * 0.005)); }
    down.lx = e.clientX; down.ly = e.clientY;
});
cv.addEventListener("pointerup", (e) => {
    if(!down || e.pointerId !== down.id) return;
    const d = down; down = null;
    if(d.moved) return;
    let btn = d.btn; if(e.pointerType === "touch") btn = touchMode === "break" ? 2 : 0;
    onAction(btn);
});
cv.addEventListener("pointercancel", () => { down = null; });
cv.addEventListener("wheel", (e) => { e.preventDefault(); cam.dist = Math.max(7, Math.min(24, cam.dist + e.deltaY * 0.012)); }, {passive: false});
addEventListener("keydown", (e) => {
    if(e.repeat && e.code !== "KeyQ" && e.code !== "KeyE") { keys[e.code] = true; return; }
    keys[e.code] = true;
    if(e.code === "Space"){ e.preventDefault(); }
    if(e.code === "Escape"){ if(!$("craft").hidden) toggleCraft(false); else if(!$("help").hidden) $("help").hidden = true; }
    if(e.code === "KeyC"){ toggleCraft(); }
    if(e.code === "KeyH"){ $("help").hidden = !$("help").hidden; }
    const n = parseInt(e.key, 10); if(n >= 1 && n <= BAR.length){ S.sel = n - 1; refreshUI(); }
});
addEventListener("keyup", (e) => { keys[e.code] = false; });
addEventListener("blur", () => { for(const k in keys) keys[k] = false; });

// ---------- UI ----------
function slotHtml(i){
    const id = BAR[i], n = S.inv[id] || 0, show = i < 6 || n > 0 || S.seen[id];
    if(!show) return "";
    return '<button type="button" class="slot' + (i === S.sel ? " on" : "") + (n <= 0 ? " empty" : "") + '" data-i="' + i + '"><i class="sw t' + id + '" style="background:' + ICON[id] + '"></i><span class="nm">' + NAMES[id] + '</span><b>' + n + '</b><em>' + (i + 1) + '</em></button>';
}
S.seen = {};
function refreshUI(){
    for(const id of BAR) if((S.inv[id] || 0) > 0) S.seen[id] = true;
    $("bar").innerHTML = BAR.map((_, i) => slotHtml(i)).join("");
    for(const b of $("bar").querySelectorAll(".slot")) b.onclick = () => { S.sel = +b.dataset.i; ac(); refreshUI(); };
    $("hpFill").style.width = Math.max(0, S.hp / maxHP() * 100) + "%"; $("hpTxt").textContent = "HP " + Math.ceil(S.hp) + "/" + maxHP();
    $("lv").textContent = "拠点レベル " + level(); $("rm").textContent = "部屋 " + rooms.size;
    $("jelly").textContent = "💧 " + S.inv.jelly;
    if(!$("craft").hidden) renderCraft();
}
let toastT = 0;
function toast(t){ const el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2200); }
let bannerT = 0;
function banner(a, b){ const el = $("banner"); el.innerHTML = "<b>" + a + "</b><span>" + b + "</span>"; el.classList.add("on"); clearTimeout(bannerT); bannerT = setTimeout(() => el.classList.remove("on"), 3200); }
function toggleCraft(v){ const el = $("craft"); el.hidden = v === undefined ? !el.hidden : !v; if(!el.hidden){ renderCraft(); say("craft", 1, true); } }
function canCraft(r){ for(const k in r.cost) if((S.inv[k] || 0) < r.cost[k]) return false; return !(r.once && S.sword); }
function renderCraft(){
    $("recipes").innerHTML = RECIPES.map((r) => '<div class="rec"><span class="ic">' + r.icon + '</span><span class="tx"><b>' + r.name + '</b><small>' + r.note + (r.once && S.sword ? "（もっている）" : "") + '</small></span><button type="button" data-r="' + r.id + '"' + (canCraft(r) ? "" : " disabled") + '>つくる</button></div>').join("");
    for(const b of $("recipes").querySelectorAll("button")) b.onclick = () => craft(b.dataset.r);
    $("have").textContent = "もちもの：もくざい " + S.inv[4] + "　いし " + S.inv[3] + "　つち " + S.inv[2] + "　スライムのかけら " + S.inv.jelly;
}
function craft(id){
    const r = RECIPES.find((x) => x.id === id); if(!r || !canCraft(r)){ SFX.no(); return; }
    for(const k in r.cost) S.inv[k] -= r.cost[k];
    for(const k in r.give){ if(k === "sword"){ S.sword = true; pGroup.userData.sword.scale.set(1.4, 1.4, 1.4); toast("つよいつるぎが できた！ こうげき 2ばい"); say("sword", 3); } else { S.inv[k] = (S.inv[k] || 0) + r.give[k]; S.seen[k] = true; toast(NAMES[k] + " ×" + r.give[k] + " を つくった！"); } }
    SFX.craft(); refreshUI(); saveSoon();
}
$("bCraft").onclick = () => { ac(); toggleCraft(); };
$("craftClose").onclick = () => toggleCraft(false);
$("bHelp").onclick = () => { $("help").hidden = !$("help").hidden; };
$("helpOk").onclick = () => { ac(); $("help").hidden = true; helpShown = true; try{ localStorage.setItem("arebuild-help", "1"); }catch(_e){} };
$("bQual").onclick = () => { ac(); qLevel = qLevel % 3 + 1; qAuto = false; try{ localStorage.setItem("arebuild-q", String(qLevel)); }catch(_e){} applyQuality(); toast("画質：" + QUAL[qLevel].name + (qLevel === 1 ? "（かるい）" : qLevel === 2 ? "（かげ・くも）" : "（かげ高精細・ひかり・なめらか）")); };
$("bMute").onclick = () => { S.mute = !S.mute; $("bMute").textContent = S.mute ? "🔇" : "🔊"; saveSoon(); };
$("exitBtn").onclick = () => { saveNow(); try{ const b = new URLSearchParams(location.search).get("back"); if(b && /^https:\/\/arechat\.github\.io\//.test(b)){ location.href = b; return; } }catch(_e){} location.href = "../index.html"; };
$("bReset").onclick = () => { if(!confirm("さいしょから やりなおしますか？（つくった ものは きえます）")) return; try{ localStorage.removeItem(SAVE_KEY); }catch(_e){} location.reload(); };
$("bMode").onclick = () => { touchMode = touchMode === "build" ? "break" : "build"; $("bMode").textContent = touchMode === "build" ? "🧱 おく" : "⛏️ こわす"; };
$("bJump").addEventListener("pointerdown", (e) => { e.preventDefault(); keys.Space = true; });
$("bJump").addEventListener("pointerup", () => { keys.Space = false; }); $("bJump").addEventListener("pointercancel", () => { keys.Space = false; });
(function pad(){
    const el = $("stick"), knob = $("knob"); let id = null, cx = 0, cy = 0;
    const set = (e) => { let dx = e.clientX - cx, dy = e.clientY - cy; const m = 46, l = Math.hypot(dx, dy); if(l > m){ dx = dx / l * m; dy = dy / l * m; } knob.style.transform = "translate(" + dx + "px," + dy + "px)"; stick.x = dx / m; stick.z = dy / m; };
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); id = e.pointerId; const r = el.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; set(e); });
    el.addEventListener("pointermove", (e) => { if(e.pointerId === id) set(e); });
    const end = (e) => { if(e.pointerId !== id) return; id = null; stick.x = stick.z = 0; knob.style.transform = ""; };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
})();
if(isTouch) document.body.classList.add("touch");

// ---------- セーブ ----------
let saveT = 0;
function saveSoon(){ clearTimeout(saveT); saveT = setTimeout(saveNow, 600); }
function saveNow(){
    try{ localStorage.setItem(SAVE_KEY, JSON.stringify({inv: S.inv, seen: S.seen, sel: S.sel, sword: S.sword, mute: S.mute, hp: S.hp, ed: world.edits, p: [player.x, player.y, player.z]})); }catch(_e){}
}
function load(){
    let d = null; try{ d = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); }catch(_e){}
    if(!d) return false;
    try{
        Object.assign(S.inv, d.inv || {}); S.seen = d.seen || {}; S.sel = Math.min(d.sel || 0, BAR.length - 1); S.sword = !!d.sword; S.mute = !!d.mute; S.hp = d.hp || 10;
        world.loadEdits(d.ed || {});
        if(Array.isArray(d.p)){ player.x = d.p[0]; player.y = d.p[1] + 0.05; player.z = d.p[2]; }
    }catch(_e){ return false; }
    return true;
}
addEventListener("pagehide", saveNow); document.addEventListener("visibilitychange", () => { if(document.hidden) saveNow(); });

// ---------- 世界の変化に合わせる ----------
world.onChange = (x, y, z, id, old) => {
    if(old === B.DOOR_LO) removeDoorPart(x, y, z); if(old === B.DOOR_UP) removeDoorPart(x, y, z); if(old === B.TORCH) removeTorch(x, y, z);
    if(id === B.DOOR_LO) addDoorPart(x, y, z, false); if(id === B.DOOR_UP) addDoorPart(x, y, z, true); if(id === B.TORCH) addTorch(x, y, z);
};

// ---------- ゲームのループ ----------
function resize(){ const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if(composer){ composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); } }
addEventListener("resize", resize); resize();

let tClock = 0, lightT = 0, regenT = 0, spawnT = 0;
// ---------- プロコン（ゲームパッド）----------
//   左スティック＝うごく／右スティック＝カーソル／A＝ジャンプ／ZR・B＝おく・たたく／ZL・Y＝こわす／L・R＝カメラ／十字 左右＝ブロックえらび／十字 上下＝ズーム／X＝クラフト／＋＝あそびかた
//   ボタン配置の入れかえは 共通の「ボタン設定」（are-padmap.js）が とどける番号に したがう（A=1 B=0 X=3 Y=2）
const pad = {on: false, lx: 0, lz: 0, jump: false, cx: 0, cy: 0, prev: [], foc: 0};
const padDz = (v) => Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82;
function padFocusList(){ return [...$("recipes").querySelectorAll("button")]; }
function padFocusShow(){ const l = padFocusList(); l.forEach((b, i) => b.classList.toggle("pf", i === pad.foc)); const b = l[pad.foc]; if(b && b.scrollIntoView) b.scrollIntoView({block: "nearest"}); }
function pollPad(dt){
    let g = null; try{ const a = navigator.getGamepads ? navigator.getGamepads() : []; for(const x of a){ if(x && x.connected){ g = x; break; } } }catch(_e){}
    if(!g){ if(pad.on){ pad.on = false; pad.lx = pad.lz = 0; pad.jump = false; $("padcur").hidden = true; document.body.classList.remove("pad"); } return; }
    if(!pad.on){ pad.on = true; pad.cx = innerWidth / 2; pad.cy = innerHeight * 0.55; document.body.classList.add("pad"); toast("🎮 コントローラーを つないだよ（＋ボタンで あそびかた）"); }
    const ax = (i) => g.axes[i] || 0, bt = (i) => !!(g.buttons[i] && g.buttons[i].pressed), hit = (i) => bt(i) && !pad.prev[i];
    const craftOpen = !$("craft").hidden, helpOpen = !$("help").hidden;
    if(hit(9)){ ac(); if(craftOpen) toggleCraft(false); $("help").hidden = !$("help").hidden; }
    else if(helpOpen){ if(hit(1) || hit(0)){ $("helpOk").click(); } }
    else if(craftOpen){
        const l = padFocusList(); if(pad.foc >= l.length) pad.foc = 0;
        if(hit(13)){ pad.foc = (pad.foc + 1) % l.length; padFocusShow(); } if(hit(12)){ pad.foc = (pad.foc + l.length - 1) % l.length; padFocusShow(); }
        if(hit(1) && l[pad.foc]) l[pad.foc].click();
        if(hit(0) || hit(3)) toggleCraft(false);
    } else {
        if(hit(3)){ toggleCraft(true); pad.foc = 0; setTimeout(padFocusShow, 30); }
        if(hit(14) || hit(15)){ S.sel = (S.sel + (hit(15) ? 1 : BAR.length - 1)) % BAR.length; refreshUI(); }
        if(bt(12)) cam.dist = Math.max(7, cam.dist - 12 * dt); if(bt(13)) cam.dist = Math.min(24, cam.dist + 12 * dt);
        if(bt(4)) cam.yaw += 1.8 * dt; if(bt(5)) cam.yaw -= 1.8 * dt;
        pad.cx = Math.max(8, Math.min(innerWidth - 8, pad.cx + padDz(ax(2)) * dt * 640)); pad.cy = Math.max(8, Math.min(innerHeight - 8, pad.cy + padDz(ax(3)) * dt * 640));
        mouse.x = pad.cx; mouse.y = pad.cy; mouse.has = true;
        const pc = $("padcur"); pc.hidden = false; pc.style.transform = "translate(" + pad.cx.toFixed(1) + "px," + pad.cy.toFixed(1) + "px) translate(-50%,-50%)";
        if(S.started){ if(hit(7) || hit(0)) onAction(0); if(hit(6) || hit(2)) onAction(2); }
    }
    if(craftOpen || helpOpen) $("padcur").hidden = true;
    pad.lx = (craftOpen || helpOpen) ? 0 : padDz(ax(0)); pad.lz = (craftOpen || helpOpen) ? 0 : padDz(ax(1));
    pad.jump = !craftOpen && !helpOpen && bt(1);
    g.buttons.forEach((b, i) => { pad.prev[i] = !!(b && b.pressed); });
}
function updatePlayer(dt){
    if(keys.KeyQ) cam.yaw += 1.8 * dt; if(keys.KeyE) cam.yaw -= 1.8 * dt;
    let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x + pad.lx, iz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + stick.z + pad.lz;
    const l = Math.hypot(ix, iz); if(l > 1){ ix /= l; iz /= l; }
    const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
    // 前 = (-sin, -cos)、右 = (cos, -sin)
    const wx = ix * cy + iz * sy, wz = -ix * sy + iz * cy, sp = 5.2;
    const k = player.on ? 14 : 5, tvx = wx * sp, tvz = wz * sp;
    player.vx += (tvx - player.vx) * Math.min(1, k * dt); player.vz += (tvz - player.vz) * Math.min(1, k * dt);
    if((keys.Space || pad.jump) && player.on){ player.vy = 9.4; player.on = false; SFX.jump(); }
    player.vy -= 28 * dt; if(player.vy < -40) player.vy = -40;
    // 軸ごとに動かす
    let nx = player.x + player.vx * dt; if(collides(nx, player.y, player.z)){ nx = player.x; player.vx = 0; } player.x = nx;
    let nz = player.z + player.vz * dt; if(collides(player.x, player.y, nz)){ nz = player.z; player.vz = 0; } player.z = nz;
    let ny = player.y + player.vy * dt;
    if(collides(player.x, ny, player.z)){
        if(player.vy < 0){ ny = Math.floor(ny) + 1; if(collides(player.x, ny, player.z)) ny = player.y; player.on = true; }
        else { ny = player.y; player.on = false; }
        player.vy = 0;
    } else player.on = false;
    player.y = ny;
    if(player.y < -12){ placePlayerAtSpawn(); }
    if(Math.hypot(wx, wz) > 0.1) player.face = Math.atan2(wx, wz);
    player.hurtT -= dt; player.atkT -= dt;
    // 見た目
    pGroup.position.set(player.x, player.y, player.z);
    let d = player.face - pGroup.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); pGroup.rotation.y += d * Math.min(1, dt * 14);
    const mv = Math.hypot(player.vx, player.vz), ph = tClock * 11, legs = pGroup.userData.legs;
    legs[0].rotation.x = Math.sin(ph) * Math.min(1, mv / 4) * 0.8; legs[1].rotation.x = -legs[0].rotation.x;
    const sw = pGroup.userData.sword; sw.rotation.x += (0.5 - sw.rotation.x) * Math.min(1, dt * 12);
    if(heroSpr){   // 絵の 主人公：むきで 正面・横・うしろを きりかえ／あるくと はねる／こうげきで ぐっと のびる
        faceSprite(heroSpr, pGroup.rotation.y);
        const a = Math.max(0, Math.min(1, (0.5 - sw.rotation.x) / 1.7)), u = heroSpr.userData;
        heroSpr.position.y = Math.abs(Math.sin(ph * 0.5)) * 0.07 * Math.min(1, mv / 4);
        heroSpr.scale.x *= 1 + 0.14 * a; heroSpr.scale.y = u.bh * (1 - 0.07 * a);
        heroSpr.material.color.copy(SPR_TINT);
    }
}
function updateDoors(dt){
    for(const [k, d] of doorMeshes){
        const p = k.split(",").map(Number), near = Math.hypot(p[0] + 0.5 - player.x, p[2] + 0.5 - player.z) < 1.9 && Math.abs(p[1] - player.y) < 2.5;
        d.open += ((near ? 1 : 0) - d.open) * Math.min(1, dt * 10); d.grp.rotation.y = d.base - d.open * 1.45;
    }
}
function updateLights(dt){
    lightT -= dt; if(lightT > 0) return; lightT = 0.4;
    const arr = [...torchMeshes.values()].map((t) => ({t, d: Math.hypot(t.grp.position.x - player.x, t.grp.position.z - player.z) + Math.abs(t.grp.position.y - player.y) * 0.5})).sort((a, b) => a.d - b.d);
    for(let i = 0; i < tl.length; i++){ const a = arr[i]; if(a && a.d < 20){ tl[i].position.copy(a.t.grp.position); tl[i].position.y += 0.4; tl[i].userData.on = 1; } else { tl[i].userData.on = 0; } }
}
function updateSky(){
    const t = (tClock % 300) / 300, ang = t * Math.PI * 2, day = 0.5 + 0.5 * Math.cos(ang);   // 1=ひる 0=よる
    const k = 0.4 + 0.6 * day;
    { const tn = 0.42 + 0.58 * Math.pow(day, 0.7); SPR_TINT.setRGB(tn * 0.94, tn * 0.97, tn); }   // 絵は あかりに あたらないので、よるは くらく する
    hemi.intensity = 0.42 + 0.62 * k; sun.intensity = 0.25 + 3.0 * Math.pow(day, 0.8);
    const sy = Math.max(0.16, Math.cos(ang) * 0.5 + 0.42), dir = new THREE.Vector3(Math.sin(ang) * 1.0 + 0.35, sy, 0.55).normalize();   // ひるでも ななめから ひかって、はっきり かげが でる
    sun.position.set(sun.target.position.x + dir.x * 70, sun.target.position.y + dir.y * 70, sun.target.position.z + dir.z * 70);
    sun.color.setHex(0xfff2d8).lerp(new THREE.Color(0xff9a58), 1 - THREE.MathUtils.smoothstep(sy, 0.16, 0.7));
    if(day < 0.25) sun.color.lerp(new THREE.Color(0x8aa4ff), 1 - day / 0.25);   // よる：月あかり
    const hor = new THREE.Color().setHSL(0.56 - 0.03 * (1 - day), 0.55 - 0.2 * (1 - day), 0.2 + 0.5 * day);
    const topc = new THREE.Color().setHSL(0.6, 0.6 - 0.15 * (1 - day), 0.12 + 0.34 * day);
    if(day > 0.25 && day < 0.55){ const g = 1 - Math.abs(day - 0.4) / 0.15; hor.lerp(new THREE.Color(0xff9a5a), g * 0.55); }   // ゆうやけ・あさやけ
    skyU.hor.value.copy(hor); skyU.top.value.copy(topc); skyU.sunDir.value.copy(dir); skyU.day.value = day; skyU.time.value = tClock;
    scene.fog.color.copy(hor);
    for(const p of tl) p.intensity = (p.userData.on ? 1 : 0) * (0.9 + 1.4 * (1 - day));
    for(const t of torchMeshes.values()){ const s = 1 + Math.sin(tClock * 6 + t.grp.position.x * 3) * 0.08; t.flame.scale.set(s, s, s); }
}
let last = performance.now(), fps = 0, ftEma = 0.016, slowN = 0;
function frame(now){
    const dt = Math.min(0.05, (now - last) / 1000); last = now; tClock += dt;
    pollPad(dt);
    if(S.started){
        updatePlayer(dt);
        for(const m of monsters) updateMonster(m, dt);
        updateDoors(dt); updateBits(dt); updateLights(dt); updateSky();
        regenT += dt; if(regenT > 6){ regenT = 0; if(S.hp < maxHP()){ S.hp = Math.min(maxHP(), S.hp + 1); refreshUI(); } }
        spawnT += dt; if(spawnT > 8){ spawnT = 0; spawnSlimes(); }
        if(editPending){ editPending = false; rebuildChunks(); checkRooms(false); }
        else if(world.dirty.size) rebuildChunks();
    }
    // カメラ
    const tx = player.x, ty = player.y + 1.0, tz = player.z, cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    camera.position.set(tx + Math.sin(cam.yaw) * cp * cam.dist, ty + sp * cam.dist, tz + Math.cos(cam.yaw) * cp * cam.dist);
    camera.lookAt(tx, ty, tz);
    updateTarget();
    skyMesh.position.copy(camera.position);
    { const pn = $("pname"); if(pn){ const v = new THREE.Vector3(player.x, player.y + 2.15, player.z).project(camera); const ok = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; pn.style.display = ok ? "block" : "none"; if(ok) pn.style.transform = "translate(" + ((v.x * 0.5 + 0.5) * innerWidth).toFixed(1) + "px," + ((-v.y * 0.5 + 0.5) * innerHeight).toFixed(1) + "px) translate(-50%,-100%)"; } }
    sun.target.position.set(Math.round(player.x * 2) / 2, player.y, Math.round(player.z * 2) / 2); sun.target.updateMatrixWorld();
    if(composer) composer.render(); else renderer.render(scene, camera);
    // 動きが おもい とき（じどうモード）は 画質を ひとつ さげる
    ftEma += (dt - ftEma) * 0.05; if(S.started && tClock > 6){ slowN = ftEma > 0.042 ? slowN + 1 : 0; if(qAuto && slowN > 120 && qLevel > 1){ qLevel--; slowN = 0; ftEma = 0.02; applyQuality(); toast("うごきが おもいので 画質を「" + QUAL[qLevel].name + "」に したよ"); } }
    requestAnimationFrame(frame);
}
// 狙っているブロックの わく
const hl = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({color: 0xffffff}));
hl.visible = false; scene.add(hl);
const ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({color: 0x7dff9a, transparent: true, opacity: 0.8}));
ghost.visible = false; scene.add(ghost);
function updateTarget(){
    hl.visible = ghost.visible = false; if(!mouse.has || !S.started || down && down.moved) return;
    const r = pickRay(); if(!r || !r.block) { cv.style.cursor = r && r.monster ? "crosshair" : "default"; return; }
    cv.style.cursor = "pointer";
    const b = r.block; hl.position.set(b.x + 0.5, b.y + 0.5, b.z + 0.5); hl.visible = inReach(b.x, b.y, b.z);
    if(hl.visible && b.id !== 0){ ghost.position.set(b.px + 0.5, b.py + 0.5, b.pz + 0.5); ghost.visible = true; }
}

// ---------- 会話（ミミ）：ふきだし ＋ Kokoro の声 ----------
const LINES = window.AB_LINES || {};
let said = {}; try{ said = JSON.parse(localStorage.getItem("arebuild-said") || "{}") || {}; }catch(_e){}
const talk = {until: 0, pri: 0, min: 0};
try{ if(window.AREVoice) AREVoice.init({base: "voice/", moraBase: "../shared/voice-mora/", muted: () => S.mute}); }catch(_e){}
const isTouchDev = () => document.body.classList.contains("touch");
// key のせりふを いう。 pri が 大きいほど だいじ（いま はなしている せりふを ゆうせん）。 once＝いちどだけ。 いえたら true
function say(key, pri, once){
    const ln = LINES[key]; if(!ln || !S.started) return false;
    if(once && said[key]) return false;
    const now = performance.now(), busy = now < talk.until;
    if(busy && (pri || 1) <= talk.pri) return false;
    if(once){ said[key] = 1; try{ localStorage.setItem("arebuild-said", JSON.stringify(said)); }catch(_e){} }
    const txt = ln.show || ln.text; let ok = false;
    try{ if(window.AREVoice && !S.mute) ok = AREVoice.speak(ln.text, ln.who, {vid: ln.vid}); }catch(_e){}
    const el = $("talk"); $("tkFace").textContent = ln.face || "🌟"; $("tkName").textContent = ln.who; $("tkText").textContent = txt; el.hidden = false; el.classList.add("on");
    talk.pri = pri || 1; talk.min = now + Math.max(2600, txt.length * 85); talk.until = talk.min + (ok ? 4000 : 0); talk.voice = ok;
    return true;
}
function talkTick(){   // 声が おわるか、読む時間が たったら ふきだしを しまう
    const now = performance.now(); if(!talk.until) return;
    const done = now >= talk.min && !(talk.voice && window.AREVoice && AREVoice.speaking());
    if(done || now > talk.until + 3000){ talk.until = 0; talk.pri = 0; $("talk").classList.remove("on"); setTimeout(() => { if(!talk.until) $("talk").hidden = true; }, 350); }
}
// さいしょの あんない（はじめて あそぶ ときだけ じゅんばんに）
const tutor = {i: 0, wait: 0, go: false, seq: ["hello", "move", "build", "room"]};
try{ tutor.i = Math.min(tutor.seq.length, parseInt(localStorage.getItem("arebuild-tut") || "0", 10) || 0); }catch(_e){}
const kTutor = (k) => k === "move" ? (isTouchDev() ? "move_touch" : "move_pc") : k === "build" ? (isTouchDev() ? "build_touch" : "build_pc") : k;
function onGesture(){ tutor.go = true; removeEventListener("pointerdown", onGesture, true); removeEventListener("keydown", onGesture, true); }
addEventListener("pointerdown", onGesture, true); addEventListener("keydown", onGesture, true);
let evT = 0, nightSaid = false, lowT = 0;
setInterval(() => {
    talkTick(); if(!S.started) return;
    const now = performance.now();
    if(tutor.go && tutor.i < tutor.seq.length && $("help").hidden && now > talk.until + (tutor.i ? 2500 : 600) && now > tutor.wait){
        const k = tutor.seq[tutor.i], ok = say(kTutor(k), 1);
        if(ok){ tutor.i++; tutor.wait = now + (k === "room" ? 0 : 9000); try{ localStorage.setItem("arebuild-tut", String(tutor.i)); }catch(_e){} }
    }
    // できごと
    const t = (tClock % 300) / 300, day = 0.5 + 0.5 * Math.cos(t * Math.PI * 2);
    if(tutor.i >= tutor.seq.length || tutor.go){
        if(day < 0.3 && !nightSaid){ nightSaid = true; say("night", 1, false); } else if(day > 0.6) nightSaid = false;
        if(S.hp <= 3 && S.hp > 0 && now > lowT){ lowT = now + 60000; say("lowhp", 3); }
        for(const m of monsters){
            if(Math.hypot(m.x - player.x, m.z - player.z) < 13){
                if(m.type === "king"){ if(say("king", 2, true)) break; }
                else if(tutor.i >= 3 && say(isTouchDev() ? "slime1_touch" : "slime1", 2, true)) break;
            }
        }
    }
}, 500);

// ---------- はじめる ----------
function start(){
    const had = load();
    syncProps(); rebuildChunks();
    if(!had) placePlayerAtSpawn();
    else { // 保存した位置が かべの中なら 地上へ
        if(collides(player.x, player.y, player.z)) placePlayerAtSpawn();
    }
    rooms = world.detectRooms(); S.started = true;
    spawnSlimes(); refreshUI();
    $("bMute").textContent = S.mute ? "🔇" : "🔊";
    let seen = false; try{ seen = !!localStorage.getItem("arebuild-help"); }catch(_e){}
    if(!seen) $("help").hidden = false;
    $("loading").hidden = true;
}
function screenOf(x, y, z){ const v = new THREE.Vector3(x, y, z).project(camera); return {x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight}; }
window.AREBUILD = {engine, World, dbg: () => ({sh: renderer.shadowMap.enabled, cs: sun.castShadow, ms: sun.shadow.mapSize.x, map: !!sun.shadow.map, pos: sun.position.toArray(), tgt: sun.target.position.toArray(), q: qLevel, comp: !!composer, int: sun.intensity}), setClock: (v) => { tClock = v; }, setQ: (q) => { qLevel = q; qAuto = false; applyQuality(); }, screenOf, S, world, player, monsters, get rooms(){ return rooms; }, cam, doAction: onAction, pick: pickRay, craft, level, checkRooms, rebuild: rebuildChunks, afterEdit};
applyQuality();
start();
requestAnimationFrame(frame);
