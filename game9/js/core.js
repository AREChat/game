"use strict";
// ===== GAME9「AREshoot（美食の晩餐会）」本体 =====
// 厨房を舞台にした3Dガンシューティング（TPS）。
// 物理・当たり判定・索敵AI・弾道計算は C++(WebAssembly: cpp/game9.cpp) 側が行い、
// ここ（JS側）は three.js での描画・カメラ制御・入力・HUD・画面遷移だけを担当する（game8と同じ設計方針）。
import {T, toon, basic, sprite, disposeTree, pick} from "./art9.js";
import {STAGES, difficultyFor} from "./stages.js";
import {makePlayer, stageEnemy, stageBoss, animate, kick, flash, face, hpBar, setHp, teamRing} from "./chara9.js";
import {buildStage, stageFood, stageGlow} from "./stage9.js";
import {makeFx, makeFoodBullets} from "./fx9.js";

// 武器種（C++側 cpp/game9.cpp の WEAPONS テーブルと同じ並び順・同じ3種）
const WEAPONS = [
    {name:"ライフル",          icon:"🔫", key:"1"},
    {name:"サブマシンガン",     icon:"⚡", key:"2"},
    {name:"スナイパーライフル", icon:"🎯", key:"3"},
];

const $ = (id) => document.getElementById(id);
const scrs = {};
["s-title","s-how","s-set","s-play","s-res","s-br"].forEach((id) => { scrs[id] = $(id); });
function showScreen(id){ Object.keys(scrs).forEach((k) => scrs[k].classList.toggle("on", k === id)); document.body.classList.toggle("g9br", id === "s-br"); setPaused(false); }

// ---------- いちじ停止（キーボードの Fn／Insert：ふつうの ステージも バトルロワイヤルも。#149）----------
//   あそんでいる とき Fn → とまって「つづける／タイトルへ」。もういちど Fn で つづける。マウスの ポインターロックも いったん はなす
window.__g9Paused = false;
function pauseBox(){
    let b = document.getElementById("g9PauseBox");
    if(!b){
        b = document.createElement("div"); b.id = "g9PauseBox"; b.hidden = true;
        b.style.cssText = "position:fixed;inset:0;z-index:70;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(8,6,24,.78);color:#fff;text-align:center;padding:16px";
        b.innerHTML = '<h2 style="margin:0">⏸ いちじ停止</h2><button id="g9pResume" type="button" class="big">▶ つづける</button><button id="g9pTitle" type="button">🏠 タイトルへ</button><p class="sub">Fn キー：つづける</p>';
        document.body.appendChild(b);
        b.querySelector("#g9pResume").addEventListener("click", () => setPaused(false));
        b.querySelector("#g9pTitle").addEventListener("click", () => { setPaused(false); document.getElementById("exitBtn").click(); });
    }
    return b;
}
function setPaused(on){
    window.__g9Paused = !!on;
    const b = document.getElementById("g9PauseBox"); if(!on && !b) return;
    const box = pauseBox(); box.hidden = !on; box.style.display = on ? "flex" : "none";
    if(on){ try{ if(document.exitPointerLock) document.exitPointerLock(); }catch(_e){} Input.firing = false; mouseDown = false; }
}

// ---------- 進捗・せってい（この端末だけに保存） ----------
const PKEY = "game9_progress_v2", SKEY = "game9_settings_v2";
let unlocked = 0;
try{ unlocked = Math.max(0, Math.min(STAGES.length - 1, parseInt(localStorage.getItem(PKEY) || "0", 10) || 0)); }catch(_e){}
function saveProgress(idx){
    unlocked = Math.max(unlocked, idx);
    try{ localStorage.setItem(PKEY, String(unlocked)); }catch(_e){}
}
const settings = {bgm: 1, se: 1, sens: 1.1};   // 音量は いつも 最大（2026-12-07）
(function loadSettings(){
    try{
        const o = JSON.parse(localStorage.getItem(SKEY) || "null");
        if(o && typeof o === "object"){
            if(typeof o.sens === "number") settings.sens = o.sens;
        }
    }catch(_e){}
})();
function saveSettings(){ try{ localStorage.setItem(SKEY, JSON.stringify(settings)); }catch(_e){} }

// ---------- 効果音（アセット不要。WebAudioで 短い音を その場で 鳴らす。大きめ＋音われ防止） ----------
let actx = null, master = null, noiseBuf = null;
function audioCtx(){
    if(!actx){
        actx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = actx.createDynamicsCompressor();
        comp.threshold.value = -6; comp.knee.value = 4; comp.ratio.value = 16; comp.attack.value = .002; comp.release.value = .14;
        master = actx.createGain(); master.gain.value = 1.8; master.connect(comp); comp.connect(actx.destination);
    }
    if(actx.state === "suspended") actx.resume();
    return actx;
}
function beep(freq, dur, type, vol, slide, delay){
    try{
        const a = audioCtx(), t0 = a.currentTime + (delay || 0);
        const o = a.createOscillator(), g = a.createGain();
        o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
        if(slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
        g.gain.setValueAtTime((vol == null ? 1 : vol) * settings.se, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + .02);
    }catch(_e){}
}
function noise(dur, vol, freq, q, delay){
    try{
        const a = audioCtx(), t0 = a.currentTime + (delay || 0);
        if(!noiseBuf){ noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = noiseBuf.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        s.buffer = noiseBuf; f.type = "lowpass"; f.frequency.setValueAtTime(freq, t0); f.frequency.exponentialRampToValueAtTime(Math.max(60, freq * .25), t0 + dur); f.Q.value = q || .7;
        g.gain.setValueAtTime(vol * settings.se, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + .02);
    }catch(_e){}
}
const sfxShoot = (w) => { if(w === 1){ beep(1500, .05, "square", .17, 520); noise(.04, .2, 5000); }else if(w === 2){ noise(.3, .6, 2400); beep(320, .26, "sawtooth", .42, 60); beep(1900, .1, "square", .16, 500); }else{ beep(980, .09, "square", .26, 190); noise(.07, .3, 3600); } };
const sfxHit = () => { beep(760, .06, "triangle", .42, 1250); };
const sfxEnemyDown = () => { beep(660, .09, "triangle", .5); beep(880, .09, "triangle", .5, 0, .07); beep(1320, .18, "triangle", .5, 0, .14); noise(.16, .35, 1800); };
const sfxReload = () => { beep(500, .07, "square", .26); beep(760, .09, "square", .26, 0, .11); };
const sfxBoom = () => { noise(.7, 1, 1600, 1); beep(120, .55, "sine", .9, 34); beep(70, .45, "sawtooth", .4, 30, .04); };
const sfxHurt = () => { beep(230, .18, "sawtooth", .55, 80); noise(.1, .3, 900); };
const sfxBoss = () => { [0, .34, .68].forEach((d, i) => { beep(i === 2 ? 98 : 131, i === 2 ? .7 : .26, "sawtooth", .6, 0, d); beep(i === 2 ? 147 : 196, i === 2 ? .7 : .26, "square", .22, 0, d); }); noise(.9, .5, 700, 1, .68); };
const sfxClear = () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => beep(f, i === 5 ? .6 : .14, "triangle", .6, 0, [0, .12, .24, .36, .56, .68][i])); [262, 330, 392, 523].forEach((f) => beep(f, .7, "square", .12, 0, .68)); };
const sfxOver = () => { [392, 330, 262, 196].forEach((f, i) => beep(f, i === 3 ? .6 : .2, "triangle", .55, 0, i * .2)); };
const sfxSwitch = () => beep(700, .06, "triangle", .35, 1100);
const sfxItem = () => { beep(988, .08, "square", .28); beep(1319, .2, "square", .28, 0, .08); };
const sfxReady = () => beep(660, .16, "square", .3);
const sfxGo = () => { beep(990, .3, "square", .36); beep(1320, .3, "triangle", .4); };
const sfxFirework = () => { noise(.5, .35, 2600, 1); beep(rnd(700, 1100), .2, "sine", .12, 200); };
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- BGM ----------
let bgmEl = null;
function playBgm(src){
    stopBgm();
    bgmEl = new Audio(src);
    bgmEl.loop = true;
    bgmEl.volume = settings.bgm;
    bgmEl.play().catch(() => {});
}
function stopBgm(){ if(bgmEl){ try{ bgmEl.pause(); }catch(_e){} bgmEl = null; } }

// ---------- 3D シーン ----------
const canvas = $("cv");
const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(66, 1, 0.1, 140);

function resize(){
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    if(typeof scene3d !== "undefined" && scene3d.fx) scene3d.fx.setScale(h * renderer.getPixelRatio());
}
window.addEventListener("resize", resize);

// ---------- 入力 ----------
const Input = {moveF:0, moveS:0, yaw:0, firing:false, reload:false, grenade:false, weaponSwitch:-1};
window.G9Input = Input; // 動作確認・デバッグ用（ゲームの動きには関係しません）
const keys = {};
window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if(e.code === "KeyR") Input.reload = true;
    if(e.code === "ShiftLeft" || e.code === "ShiftRight") Input.grenade = true;
    if(e.code === "Digit1" || e.code === "Numpad1") Input.weaponSwitch = 0;
    if(e.code === "Digit2" || e.code === "Numpad2") Input.weaponSwitch = 1;
    if(e.code === "Digit3" || e.code === "Numpad3") Input.weaponSwitch = 2;
    if(e.code === "KeyQ" || e.code === "Tab"){ e.preventDefault(); Input.weaponSwitch = (G.curWeapon + 1) % WEAPONS.length; }
});
window.addEventListener("keyup", (e) => { keys[e.code] = false; });
// 最後に触った入力がスマホ（タッチ）かどうか（エイムアシストの強さを変える）
let lastPointerTouch = false;
window.addEventListener("pointerdown", (e) => { lastPointerTouch = e.pointerType !== "mouse"; }, true);
function keyboardMove(){
    let f = 0, s = 0;
    if(keys.KeyW || keys.ArrowUp) f += 1;
    if(keys.KeyS || keys.ArrowDown) f -= 1;
    if(keys.KeyD || keys.ArrowRight) s += 1;
    if(keys.KeyA || keys.ArrowLeft) s -= 1;
    return {f, s};
}

// マウス：ポインターロックでのマウスルック（失敗時はドラッグ中のmovementXで代用） + 左クリックで発射
let mouseDown = false;
canvas.addEventListener("pointerdown", (e) => {
    if(e.pointerType === "mouse"){
        if(document.pointerLockElement !== canvas && !(window.AREsettings && window.AREsettings.get().mlook === false)){ try{ canvas.requestPointerLock && canvas.requestPointerLock(); }catch(_e){} }
        Input.firing = true; mouseDown = true;
    }
});
window.addEventListener("pointerup", (e) => { if(e.pointerType === "mouse"){ Input.firing = false; mouseDown = false; } });
window.addEventListener("mousemove", (e) => {
    const locked = document.pointerLockElement === canvas;
    if(!locked && !mouseDown) return;   // ロック中は常に、ロックできない環境ではドラッグ中だけ視点を回す
    Input.yaw -= (e.movementX || 0) * 0.0026 * settings.sens;
});
window.addEventListener("contextmenu", (e) => { if(scrs["s-play"].classList.contains("on")) e.preventDefault(); });

// タッチ：左半分＝バーチャルスティック（移動）、右半分＝ドラッグで視点
const moveZone = $("moveZone"), lookZone = $("lookZone"), moveStick = $("moveStick");
let moveTouchId = null, moveOrigin = {x:0,y:0};
moveZone.addEventListener("pointerdown", (e) => {
    if(e.pointerType === "mouse") return;
    moveTouchId = e.pointerId; moveOrigin = {x:e.clientX, y:e.clientY};
    moveStick.style.display = "block";
    moveStick.style.left = (e.clientX - 43) + "px"; moveStick.style.top = (e.clientY - 43) + "px";
});
window.addEventListener("pointermove", (e) => {
    if(e.pointerId === moveTouchId){
        const dx = clampN(e.clientX - moveOrigin.x, -46, 46), dy = clampN(e.clientY - moveOrigin.y, -46, 46);
        Input.moveS = dx / 46; Input.moveF = -dy / 46;
        moveStick.querySelector && (moveStick.style.transform = "");
        moveStick.style.left = (moveOrigin.x - 43 + dx) + "px"; moveStick.style.top = (moveOrigin.y - 43 + dy) + "px";
    }
});
function endMoveTouch(e){
    if(e.pointerId === moveTouchId){ moveTouchId = null; Input.moveF = 0; Input.moveS = 0; moveStick.style.display = "none"; }
}
window.addEventListener("pointerup", endMoveTouch);
window.addEventListener("pointercancel", endMoveTouch);
function clampN(v, lo, hi){ return v < lo ? lo : (v > hi ? hi : v); }

let lookTouchId = null, lookLast = {x:0,y:0};
lookZone.addEventListener("pointerdown", (e) => {
    if(e.pointerType === "mouse") return;
    lookTouchId = e.pointerId; lookLast = {x:e.clientX, y:e.clientY};
});
window.addEventListener("pointermove", (e) => {
    if(e.pointerId === lookTouchId){
        const dx = e.clientX - lookLast.x;
        Input.yaw -= dx * 0.0048 * settings.sens;
        lookLast = {x:e.clientX, y:e.clientY};
    }
});
function endLookTouch(e){ if(e.pointerId === lookTouchId) lookTouchId = null; }
window.addEventListener("pointerup", endLookTouch);
window.addEventListener("pointercancel", endLookTouch);

// 画面ボタン（発射・リロード・グレネード）
function bindHold(el, onDown, onUp){
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); onDown(); el.classList.add("on"); });
    const off = () => { onUp(); el.classList.remove("on"); };
    el.addEventListener("pointerup", off); el.addEventListener("pointerleave", off); el.addEventListener("pointercancel", off);
}
bindHold($("bFire"), () => { Input.firing = true; }, () => { Input.firing = false; });
$("bReload").addEventListener("pointerdown", (e) => { e.preventDefault(); Input.reload = true; });
$("bGrenade").addEventListener("pointerdown", (e) => { e.preventDefault(); Input.grenade = true; });

// ---------- 武器切り替えUI（画面下の武器アイコン：PCのクリックでもスマホのタップでも操作できる） ----------
const weaponSelectEl = $("weaponSelect");
let weaponBtns = [];
function paintWeaponSelect(){
    weaponSelectEl.innerHTML = WEAPONS.map((w, i) =>
        '<button type="button" class="weaponBtn' + (i === G.curWeapon ? " active" : "") + '" data-i="' + i + '">' +
        '<span class="key">' + w.key + '</span>' + w.icon + '<span class="ammo"></span></button>'
    ).join("");
    weaponBtns = WEAPONS.map((_, i) => weaponSelectEl.querySelector('[data-i="' + i + '"]'));
    weaponBtns.forEach((b, i) => {
        if(!b) return;
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); Input.weaponSwitch = i; });
    });
}

// ---------- 舞台と キャラクター ----------
const scene3d = {player: null, stage: null, fx: null, food: null, obst: [], slots: [], pool: [[], [], []], boss: null, dying: [], gren: [], items: [], pillar: null};
const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3();
const WCOL = [0xffa83a, 0x8aff5a, 0x6ad8ff];
function newEnemy(v){
    const n = stageEnemy(G.stageIdx, v); hpBar(n, n.userData.top - .2); teamRing(n, 0xff3b52, .66); n.userData.v = v; n.visible = false; scene.add(n); return n;
}
function takeEnemy(v){ const n = scene3d.pool[v].pop() || newEnemy(v); n.visible = true; return n; }
function makeBomb(){
    const g = new T.Group();
    const m = (geo, mat, x, y, z) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
    m(new T.SphereGeometry(.34, 18, 14), toon(0x2a2440), 0, 0, 0); m(new T.CylinderGeometry(.11, .11, .12, 10), toon(0xffd23a), 0, .36, 0);
    const fuse = m(new T.CylinderGeometry(.025, .025, .22, 6), toon(0xc8a878), .06, .5, 0); fuse.rotation.z = -.5;
    [-1, 1].forEach((k) => m(new T.SphereGeometry(.055, 8, 6), basic(0xffffff), k * .11, .05, .31));
    const sp = new T.Sprite(new T.SpriteMaterial({map: sprite("spark"), color: 0xffe25a, transparent: true, blending: T.AdditiveBlending, depthWrite: false})); sp.position.set(.13, .62, 0); sp.scale.setScalar(.5); g.add(sp); g.userData.spark = sp;
    g.visible = false; scene.add(g); return g;
}
function makeItem(kind){
    const g = new T.Group();
    if(kind === "gem"){ const m = new T.Mesh(new T.OctahedronGeometry(.42), toon(0x4ad8ff, {emissive: 0x2a6a9a})); m.position.y = .8; m.scale.y = 1.3; g.add(m); }
    else{ const m = new T.Mesh(new T.CylinderGeometry(.5, .42, .12, 24), toon(0xffd23a, {emissive: 0x6a4a00})); m.position.y = .8; m.rotation.x = Math.PI / 2.4; g.add(m); const st = new T.Mesh(new T.OctahedronGeometry(.24), toon(0xfff6c0, {emissive: 0x8a7a30})); st.position.set(0, .86, .08); g.add(st); }
    const sp = new T.Sprite(new T.SpriteMaterial({map: sprite("glow"), color: kind === "gem" ? 0x4ad8ff : 0xffd23a, transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false})); sp.position.y = .8; sp.scale.setScalar(2); g.add(sp);
    scene.add(g); return g;
}
function buildStageScene(idx){
    for(const c of scene.children.slice()){ scene.remove(c); disposeTree(c); }
    scene3d.stage = buildStage(scene, idx);
    scene3d.fx = makeFx(scene, camera, $("s-play"));
    scene3d.food = makeFoodBullets(scene, stageFood(idx), stageGlow(idx), MAX_EB);
    scene3d.player = makePlayer(); teamRing(scene3d.player, 0x3bd0ff, .66); scene.add(scene3d.player);
    scene3d.pool = [[], [], []]; scene3d.slots = new Array(MAX_ENEMY).fill(null); scene3d.dying = [];
    for(let v = 0; v < 3; v++) for(let k = 0; k < 2; k++) scene3d.pool[v].push(newEnemy(v));
    scene3d.boss = stageBoss(idx); hpBar(scene3d.boss, scene3d.boss.userData.top + .3); teamRing(scene3d.boss, 0xffb02a, 1.15); scene3d.boss.visible = false; scene.add(scene3d.boss);
    scene3d.obst = [];
    for(let i = 0; i < MAX_OBST; i++){ const m = scene3d.stage.obstacle(i); m.visible = false; m.rotation.y = i * 2.4; scene.add(m); scene3d.obst.push(m); }
    scene3d.gren = []; for(let i = 0; i < MAX_GR; i++) scene3d.gren.push(makeBomb());
    scene3d.items = [];
    const pillar = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 26, 24, 1, true), new T.MeshBasicMaterial({color: 0xff5a3a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide}));
    pillar.position.y = 13; pillar.visible = false; scene.add(pillar); scene3d.pillar = pillar;
    resize();
}

// ---------- WASM 起動 ----------
let G9mod = null;
const G9 = {};
async function boot(){
    try{
        G9mod = await window.Game9Module();
        const c = (name, ret, args) => G9mod.cwrap(name, ret, args);
        G9.g9_start_stage = c("g9_start_stage", null, ["number","number","number","number","number","number","number"]);
        G9.g9_step = c("g9_step", null, ["number","number","number","number","number","number","number","number"]);
        G9.g9_get_buffer = c("g9_get_buffer", "number", []);
        G9.heap = () => G9mod.HEAPF32;
        window.G9 = G9;
        $("boot").classList.add("off");
        paintStageSelect();
        resize();
        startPreview();
    }catch(err){
        $("boot").textContent = "読みこみに失敗しました。再読み込みしてください。";
        console.error(err);
    }
}

// ---------- ゲーム状態 ----------
const HEADER = 37, MAX_OBST = 18, MAX_ENEMY = 10, MAX_EB = 60, MAX_TR = 16, MAX_GR = 4;
const BUF_LEN = HEADER + MAX_OBST*3 + MAX_ENEMY*8 + MAX_EB*3 + MAX_TR*6 + MAX_GR*5;
let G = {running:false, stageIdx:0, stage:null, curWeapon:0};
let aimEnemies = [], aimPx = 0, aimPz = 0, obstList = [];
let lastKills = -1, lastHp = -1, lastCombo = -1, lastBoss = 0, lastWeapon = -1, obstaclesPlaced = false, lastReload = false;
let prevEB = new Array(MAX_EB).fill(null), prevTr = new Array(MAX_TR).fill(0), prevGr = new Array(MAX_GR).fill(0);
const PRAISE = ["ごちそうさま！", "まんぷく〜！", "おなかいっぱい！", "おいしかった〜", "また来るね！"];

function startStage(idx){
    G.stageIdx = idx; G.stage = STAGES[idx];
    const diff = difficultyFor(idx);
    buildStageScene(idx);
    const seed = (Date.now() ^ (idx * 7919)) & 0x7fffffff;
    G9.g9_start_stage(idx, G.stage.killTarget, diff.hpMul, diff.speedMul, diff.fireMul, diff.bulletMul, seed);
    Input.yaw = 0; Input.moveF = 0; Input.moveS = 0; Input.firing = false; Input.weaponSwitch = -1;
    G.curWeapon = 0; paintWeaponSelect();
    obstaclesPlaced = false; obstList = []; aimEnemies = []; lastKills = -1; lastHp = -1; lastCombo = -1; lastBoss = 0; lastWeapon = -1; lastReload = false;
    prevEB = new Array(MAX_EB).fill(null); prevTr = new Array(MAX_TR).fill(0); prevGr = new Array(MAX_GR).fill(0);
    G.intro = INTRO; G.outro = null; G.bonus = 0; G.doubleT = 0; G.lastScore = 0; G.hurtT = 0; G.happyT = 0; G.time = 0; G.pillarT = 0; G.ppx = null; G.gone = false;
    $("playTitle").textContent = G.stage.title;
    $("playSub").textContent = G.stage.composer;
    $("bossWrap").hidden = true;
    showScreen("s-play");
    resize();
    scene3d.fx.clear();
    scene3d.fx.banner(G.stage.title.replace("　", "\n"), "♪ " + G.stage.composer, "title", 1500);
    G.running = true;
    lastT = performance.now();
    cancelAnimationFrame(G.raf || 0); G.raf = requestAnimationFrame(loop);
    playBgm(G.stage.track);
}
const INTRO = 2.3;

// クリア・ゲームオーバーが きまった ところで、すぐ きろくする（けっか画面は 演出の あと）
function finishStage(cleared, finalScore){
    try{
        if(window.AREFeaturePanel){
            window.AREFeaturePanel.recordRun("game9", finalScore);
            const rec = JSON.parse(localStorage.getItem("g9_mission_rec") || "{\"runs\":0,\"clears\":0,\"bestScore\":0}");
            rec.runs = (rec.runs || 0) + 1;
            if(cleared) rec.clears = (rec.clears || 0) + 1;
            rec.bestScore = Math.max(rec.bestScore || 0, finalScore || 0);
            rec.stagesUnlocked = unlocked + (cleared ? 1 : 0);
            localStorage.setItem("g9_mission_rec", JSON.stringify(rec));
        }
    }catch(_e){}
    try{ if(window.AREQuip){ if(cleared) window.AREQuip.clear(); else window.AREQuip.over(); } }catch(_e){}      // ひとこと（#152）
    if(cleared) saveProgress(Math.min(STAGES.length - 1, G.stageIdx + 1));
}
function endStage(cleared, finalScore, hpRate){
    G.running = false;
    stopBgm();
    try{ if(document.exitPointerLock) document.exitPointerLock(); }catch(_e){}
    scene3d.fx.clear();
    if(cleared){
        const stars = hpRate >= .7 ? 3 : hpRate >= .35 ? 2 : 1;
        $("resTitle").textContent = "🎉 クリア！";
        $("resStars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars); $("resStars").hidden = false;
        $("resBody").textContent = G.stage.bossName + " を まんぷくに した！";
        $("resNext").hidden = (G.stageIdx + 1 >= STAGES.length);
    }else{
        $("resTitle").textContent = "💥 ゲームオーバー";
        $("resStars").hidden = true;
        $("resBody").textContent = G.stage.title + "：もう一度 ちょうせん しよう";
        $("resNext").hidden = true;
    }
    $("s-res").classList.toggle("win", cleared);
    showScreen("s-res");
    countUp($("resScore"), finalScore);
}
function countUp(el, n){
    const t0 = performance.now(), dur = 900;
    const step = (t) => { const f = Math.min(1, (t - t0) / dur); el.textContent = "スコア " + Math.round(n * (1 - Math.pow(1 - f, 3))); if(f < 1 && scrs["s-res"].classList.contains("on")) requestAnimationFrame(step); else el.textContent = "スコア " + n; };
    requestAnimationFrame(step);
}

// ---------- レーダー（上＝キャラの向き。あか＝敵、はいいろ＝遮蔽物、あお＝自分） ----------
const radarCv = $("radar"), radarCtx = radarCv ? radarCv.getContext("2d") : null;
function drawRadar(px, pz, yaw){
    if(!radarCtx) return;
    const W = radarCv.width, c = W / 2, R = c - 3, range = 24, k = R / range;
    const sn = Math.sin(yaw), cs = Math.cos(yaw);
    const to = (x, z) => { const dx = x - px, dz = z - pz; return [c + (-cs * dx + sn * dz) * k, c - (sn * dx + cs * dz) * k]; };
    radarCtx.clearRect(0, 0, W, W);
    radarCtx.save();
    radarCtx.beginPath(); radarCtx.arc(c, c, R, 0, Math.PI * 2); radarCtx.clip();
    radarCtx.fillStyle = "rgba(20,30,40,.55)"; radarCtx.fillRect(0, 0, W, W);
    // フィールドのはし
    radarCtx.strokeStyle = "rgba(255,230,120,.8)"; radarCtx.lineWidth = 2; radarCtx.beginPath();
    [[-22,-22],[22,-22],[22,22],[-22,22]].forEach(([x, z], i) => { const [a, b] = to(x, z); if(i) radarCtx.lineTo(a, b); else radarCtx.moveTo(a, b); });
    radarCtx.closePath(); radarCtx.stroke();
    radarCtx.fillStyle = "rgba(190,190,190,.7)";
    for(const o of obstList){ const [a, b] = to(o.x, o.z); radarCtx.beginPath(); radarCtx.arc(a, b, Math.max(2, o.r * k), 0, Math.PI * 2); radarCtx.fill(); }
    for(const e of aimEnemies){
        const [a, b] = to(e.x, e.z);
        radarCtx.fillStyle = e.big ? "#ff9a2a" : "#ff3b3b";
        radarCtx.beginPath(); radarCtx.arc(a, b, e.big ? 6 : 4, 0, Math.PI * 2); radarCtx.fill();
        radarCtx.strokeStyle = "#fff"; radarCtx.lineWidth = 1; radarCtx.stroke();
    }
    // 自分（まん中の三角：上向き）
    radarCtx.fillStyle = "#3bd0ff"; radarCtx.beginPath(); radarCtx.moveTo(c, c - 7); radarCtx.lineTo(c - 5, c + 5); radarCtx.lineTo(c + 5, c + 5); radarCtx.closePath(); radarCtx.fill();
    radarCtx.restore();
}

// ---------- ゲームパッド（プロコン）：ニンテンドー配置が標準（「🎮 ボタン設定」で Xbox・Steam配置にも）----------
//   左スティック／十字＝いどう　右スティック＝みまわし　ZR か A＝うつ　R か B＝グレネード　X＝リロード
//   L＝前の武器　ZL か Y＝次の武器　＋＝タイトルにもどる
window.ARE_PAD_OFF = () => !!G.running || (scrs["s-br"].classList.contains("on") && $("brRes").hidden);   // 遊んでいるあいだは、メニュー用のパッド操作（are-pad.js）を止める
window.addEventListener("keydown", (e) => {            // B（もどる）：メニューでは ひとつ前へ（are-pad.js が B と ＋ を Fn として送ってくる）
    if(e.key !== "Escape") return;
    if(G.running || (scrs["s-br"].classList.contains("on") && $("brRes").hidden)){     // あそんでいる：いちじ停止 ⇄ つづける
        if(e.repeat) return; const nT = performance.now(); if(window.__g9PsT && nT - window.__g9PsT < 250) return; window.__g9PsT = nT;
        e.preventDefault(); setPaused(!window.__g9Paused); return;
    }
    const nowT = performance.now(); if(window.__g9EscT && nowT - window.__g9EscT < 150) return; window.__g9EscT = nowT;
    if(window.__g9PadBackT && nowT - window.__g9PadBackT < 700) return;     // ＋ で いま もどった直後の、おしっぱなしの 2回目は 無視
    if(scrs["s-how"].classList.contains("on") || scrs["s-set"].classList.contains("on")) showScreen("s-title");
    else if(scrs["s-res"].classList.contains("on")) $("resTitleBtn").click();
    else if(scrs["s-br"].classList.contains("on")){ if(!$("brRes").hidden) $("brHome").click(); }
    else if(scrs["s-title"].classList.contains("on")) $("exitBtn").click();
});
function padRead(dt){
    const o = {f: 0, s: 0, fire: false, reload: false, grenade: false, wpn: 0, back: false};
    const P = window.Pad9 ? window.Pad9.read() : null;
    if(!P || !P.on) return o;
    o.s = P.s; o.f = P.f;
    Input.yaw -= P.rx * 2.6 * settings.sens * dt;      // 右スティックを右へ ＝ 右を向く（マウスを右へ動かしたときと同じ向き）
    o.fire = P.h.zr || P.h.a;
    o.grenade = P.e.r || P.e.b; o.reload = P.e.x; o.back = P.e.plus;
    if(P.e.y || P.e.zl) o.wpn = 1; else if(P.e.l) o.wpn = -1;
    return o;
}

let lastT = 0;
function loop(t){
    if(!G.running) return;
    let dt = (t - lastT) / 1000; lastT = t;
    if(dt > 0.05) dt = 0.05;
    if(dt < 0) dt = 0;
    G.raf = requestAnimationFrame(loop);
    if(window.__g9Paused) return;
    frame(dt);
}
function readBuffer(){ return new Float32Array(G9.heap().buffer, G9.g9_get_buffer(), BUF_LEN); }

function frame(dt){
    G.time += dt;
    const fx = scene3d.fx;
    const km = keyboardMove();
    let moveF = km.f, moveS = km.s;
    if(Input.moveF || Input.moveS){ moveF = clampN(moveF + Input.moveF, -1, 1); moveS = clampN(moveS + Input.moveS, -1, 1); }
    const pad = padRead(dt);
    if(pad.f || pad.s){ moveF = clampN(moveF + pad.f, -1, 1); moveS = clampN(moveS + pad.s, -1, 1); }
    if(pad.back){ window.__g9PadBackT = performance.now(); $("exitBtn").click(); return; }
    if(pad.reload) Input.reload = true;
    if(pad.grenade) Input.grenade = true;
    if(pad.wpn) Input.weaponSwitch = (G.curWeapon + pad.wpn + WEAPONS.length) % WEAPONS.length;

    const stepping = G.intro <= 0 && !G.outro;
    let firing = 0;
    if(stepping){
        const reloadPressed = Input.reload ? 1 : 0; Input.reload = false;
        const grenadePressed = Input.grenade ? 1 : 0; Input.grenade = false;
        firing = (Input.firing || pad.fire) ? 1 : 0;
        const weaponSwitch = Input.weaponSwitch; Input.weaponSwitch = -1;
        // エイムアシスト：撃っているあいだ、ねらいの近くにいる敵へ、ほんの少しだけ向きを寄せる（スマホはやや強め）
        if(firing && aimEnemies.length){
            let best = null, bestAbs = 0.30;
            for(const e of aimEnemies){
                const dx = e.x - aimPx, dz = e.z - aimPz, dist = Math.hypot(dx, dz);
                if(dist < 1.2 || dist > 30) continue;
                let d = Math.atan2(dx, dz) - Input.yaw;
                d = Math.atan2(Math.sin(d), Math.cos(d));
                const a = Math.abs(d) - (e.big ? 0.05 : 0);
                if(a < bestAbs){ bestAbs = a; best = d; }
            }
            if(best !== null) Input.yaw += best * Math.min(1, dt * (lastPointerTouch ? 9 : 4));
        }
        // ※ 画面の右 ＝ ワールドの −x 方向なので、横移動の向きを 逆にして 物理側へ渡す（→キーで 右、←キーで 左）
        G9.g9_step(dt, moveF, -moveS, Input.yaw, firing, reloadPressed, grenadePressed, weaponSwitch);
    }else{ Input.reload = false; Input.grenade = false; Input.weaponSwitch = -1; }
    const buf = readBuffer();

    const gameOver = buf[1] > 0, stageCleared = buf[2] > 0;
    const cppScore = buf[3] | 0, combo = buf[4] | 0;
    const hp = buf[6], maxHp = buf[7], ammo = buf[8] | 0, maxAmmo = buf[9] | 0;
    const reloading = buf[10] > 0;
    const killCount = buf[13] | 0, killTarget = buf[14] | 0;
    const bossActive = buf[15] > 0, bossSpawned = buf[16] > 0, bossHp = buf[17], bossHpMax = buf[18];
    const px = buf[20], pz = buf[21];
    const yaw = G.intro > 0 ? Input.yaw : buf[22];
    const obstacleCount = buf[23] | 0, enemyCount = buf[24] | 0, ebCount = buf[25] | 0, trCount = buf[26] | 0, grCount = buf[27] | 0;
    const curWeapon = buf[32] | 0;
    const wpnAmmo = [buf[34] | 0, buf[35] | 0, buf[36] | 0];

    // 点（ひろった ごほうびの ぶんを 足す。金の お皿の あいだは 2倍）
    if(G.doubleT > 0){ G.doubleT -= dt; if(cppScore > G.lastScore) G.bonus += cppScore - G.lastScore; }
    G.lastScore = cppScore;
    const score = cppScore + G.bonus;

    // ---- はじめの 演出 ----
    if(G.intro > 0){
        const before = G.intro; G.intro -= dt;
        if(before > .8 && G.intro <= .8){ fx.banner("READY…", "", "ready", 620); sfxReady(); }
        if(G.intro <= 0){ fx.banner("GO!", "", "go", 650); sfxGo(); }
    }

    // ---- あなた ----
    const player = scene3d.player;
    const speed = (G.ppx === null || dt <= 0) ? 0 : Math.hypot(px - G.ppx, pz - G.ppz) / dt;
    G.ppx = px; G.ppz = pz;
    player.position.set(px, 0, pz);
    player.rotation.y = yaw;
    if(G.hurtT > 0) G.hurtT -= dt; if(G.happyT > 0) G.happyT -= dt;
    face(player, G.outro ? (G.outro.cleared ? "h" : "s") : G.hurtT > 0 ? "s" : G.happyT > 0 ? "h" : firing ? "a" : "n");
    animate(player, G.time, dt, speed);
    if(speed > 3 && Math.random() < dt * 14) fx.dust(px, pz);

    // 肩ごしカメラ：キャラは画面の左よりに寄せて、まん中の照準に かぶらないようにする（ねらう先はキャラの正面の線上）
    const backX = -Math.sin(yaw), backZ = -Math.cos(yaw);
    const rightX = -Math.cos(yaw), rightZ = Math.sin(yaw);
    // たて長の 画面では キャラが 大きく 見えて じゃまに なるので、カメラを 少し 引いて 上げる
    const far = camera.aspect < 1 ? clampN(.8 / camera.aspect, 1, 1.6) : 1, side = far > 1 ? .8 : 1.25;
    let camX = px + backX * 5.2 * far + rightX * side, camZ = pz + backZ * 5.2 * far + rightZ * side, camY = 3.3 + (far - 1) * 2.2;
    if(G.intro > 0){ const k = Math.pow(Math.max(0, G.intro) / INTRO, 2); camX += backX * 6 * k + rightX * 5 * k; camZ += backZ * 6 * k + rightZ * 5 * k; camY += 7 * k; }
    camX = clampN(camX, -21.6, 21.6); camZ = clampN(camZ, -21.6, 21.6);   // 壁の外へ出ると、壁で画面がふさがれるので、内側に収める
    camera.position.set(camX, camY, camZ);
    camera.lookAt(px + Math.sin(yaw) * 14, 1.0, pz + Math.cos(yaw) * 14);
    if(G.outro){ const k = Math.min(1, G.outro.t / 1.2); V1.set(camX, camY, camZ); V2.set(px + Math.sin(yaw + 2.6) * 4.6, 2.4, pz + Math.cos(yaw + 2.6) * 4.6); V2.x = clampN(V2.x, -21.6, 21.6); V2.z = clampN(V2.z, -21.6, 21.6); camera.position.lerpVectors(V1, V2, k * k * (3 - 2 * k)); camera.lookAt(px, 1.5, pz); }
    fx.applyShake();
    camera.updateMatrixWorld();
    aimPx = px; aimPz = pz; Input.px = px; Input.pz = pz; Input.pyaw = yaw;   // 動作確認用（ゲームの動きには関係しません）

    // ---- かくれる もの（初回のみ配置：ステージ中は不動） ----
    if(!obstaclesPlaced){
        let o = HEADER;
        for(let i = 0; i < MAX_OBST; i++){
            const x = buf[o], z = buf[o+1], r = buf[o+2];
            const m = scene3d.obst[i];
            if(i < obstacleCount && r > 0){ m.visible = true; m.position.set(x, 0, z); m.scale.set(r, .7 + r * .24, r); obstList.push({x, z, r}); }
            else m.visible = false;
            o += 3;
        }
        obstaclesPlaced = true;
    }

    // ---- 敵（料理人たち）----
    let o = HEADER + MAX_OBST * 3;
    aimEnemies = [];
    for(let i = 0; i < MAX_ENEMY; i++, o += 8){
        const ex = buf[o], ez = buf[o+1], eyaw = buf[o+2], ehp = buf[o+3], ehpMax = buf[o+4];
        const etype = buf[o+5] | 0, estate = buf[o+6] | 0, ehitFlash = buf[o+7];
        const alive = i < enemyCount && ehp > 0;
        let s = scene3d.slots[i];
        if(s && (!alive || etype !== s.type || ehp > s.hp + .5)){ killSlot(s); s = scene3d.slots[i] = null; }
        if(!alive) continue;
        if(!s){
            const big = etype === 1;
            const n = big ? scene3d.boss : takeEnemy(Math.floor(Math.random() * 3));
            n.visible = true; n.position.set(ex, 0, ez); n.rotation.set(0, eyaw, 0); face(n, "n"); n.userData.hpBar.visible = true;
            s = scene3d.slots[i] = {n, type: etype, hp: ehp, big, born: G.time, x: ex, z: ez};
            fx.puff(ex, .8, ez, 0xffffff, big ? 16 : 7, big ? 1.8 : 1.1); fx.ring(ex, ez, big ? 0xffb02a : 0xff5a6a, big ? 4 : 1.8, big ? .8 : .45);
        }
        const n = s.n;
        if(ehp < s.hp - .01){
            const d = Math.round(s.hp - ehp);
            fx.popup(ex + rnd(-.3, .3), (s.big ? 5.4 : 2.5) + rnd(-.2, .3), ez, String(d), d >= 60 ? "crit" : "dmg");
            face(n, "s"); s.ouch = .25;
        }
        const mv = Math.hypot(ex - s.x, ez - s.z) / Math.max(dt, .001);
        s.x = ex; s.z = ez; s.hp = ehp;
        const age = G.time - s.born, pop = Math.min(1, age * 3);
        n.position.set(ex, (1 - pop) * 3, ez); n.rotation.y = eyaw;
        n.scale.setScalar((s.big ? 2.25 : 1.05) * (.35 + .65 * pop));
        animate(n, G.time, dt, mv);
        if(s.ouch > 0) s.ouch -= dt; else face(n, estate === 1 ? "a" : "n");
        setHp(n, ehp / Math.max(1, ehpMax));
        // 体力バーは 近くでも 大きく なりすぎない（画面で ほぼ 同じ 大きさ）
        const bar = n.userData.hpBar; bar.lookAt(camera.position); n.updateMatrixWorld(true); bar.getWorldPosition(V3);
        const bd = V3.distanceTo(camera.position);
        bar.visible = !s.big && bd > 2.6;   // ボスの 体力は 画面の 上の バーで 見せる bar.scale.setScalar(clampN(bd * (s.big ? .12 : .065), .25, s.big ? 2.6 : 1.2) / (1.14 * n.scale.x));
        flash(n, ehitFlash > 2);
        if(s.big && Math.random() < dt * 10) fx.aura(ex, .2, ez, 0xffa83a);
        aimEnemies.push({x: ex, z: ez, big: s.big, hp: ehp, hpMax: ehpMax});
    }
    // たおれた 料理人は くるくる 回って 帰っていく
    for(let i = scene3d.dying.length - 1; i >= 0; i--){
        const d = scene3d.dying[i]; d.t += dt;
        const f = d.t / d.dur;
        d.n.rotation.y += dt * 16; d.n.position.y = Math.sin(Math.min(1, f) * Math.PI * .8) * (d.big ? 2.2 : 1.4);
        d.n.scale.setScalar(d.s * Math.max(.05, 1 - f * f));
        if(f >= 1){ d.n.visible = false; if(!d.big) scene3d.pool[d.n.userData.v].push(d.n); scene3d.dying.splice(i, 1); }
    }

    // ---- 敵の弾（食べもの） ----
    o = HEADER + MAX_OBST * 3 + MAX_ENEMY * 8;
    for(let i = 0; i < MAX_EB; i++, o += 3){
        const bx = buf[o], bz = buf[o+1], alive = i < ebCount && buf[o+2] > 0;
        const was = prevEB[i];
        if(alive && !was){
            let best = null, bd = 1.6;
            for(const s of scene3d.slots){ if(!s) continue; const d = Math.hypot(s.x - bx, s.z - bz); if(d < bd){ bd = d; best = s; } }
            if(best){ kick(best.n, 1); fx.puff(bx, 1.2, bz, stageGlow(G.stageIdx), 2, .5); }
        }else if(!alive && was){
            if(Math.hypot(was[0] - px, was[1] - pz) > 1.2) fx.hit(was[0], 1.1, was[1], stageGlow(G.stageIdx), false);
        }
        prevEB[i] = alive ? [bx, bz] : null;
        scene3d.food.set(i, alive, bx, bz, G.time);
    }
    scene3d.food.commit();

    // ---- あなたの 弾（光の線） ----
    o = HEADER + MAX_OBST * 3 + MAX_ENEMY * 8 + MAX_EB * 3;
    let anyHit = false;
    for(let i = 0; i < MAX_TR; i++, o += 6){
        const ox = buf[o], oz = buf[o+1], tx = buf[o+2], tz = buf[o+3], life = i < trCount ? buf[o+4] : 0, hit = buf[o+5] > 0;
        if(life > prevTr[i] + .001){
            player.updateMatrixWorld(true);
            player.userData.muzzle.getWorldPosition(V1);
            if(Math.hypot(ox - px, oz - pz) > 1.6) V1.set(ox, 1.05, oz);
            V2.set(tx, 1.1, tz);
            const col = WCOL[curWeapon] || WCOL[0], w = curWeapon === 2 ? .17 : curWeapon === 1 ? .06 : .09;
            fx.beam(V1, V2, col, w, curWeapon === 2 ? .24 : .13);
            fx.flash(V1, col, curWeapon === 2);
            kick(player, curWeapon === 2 ? 1.6 : .8);
            if(curWeapon === 2) fx.shake(.14);
            if(hit){ anyHit = true; fx.hit(tx, 1.2, tz, col, curWeapon === 2); }else fx.hit(tx, 1.1, tz, 0xfff0c0, false);
        }
        prevTr[i] = life;
    }
    if(anyHit){ $("hitmark").classList.remove("go"); void $("hitmark").offsetWidth; $("hitmark").classList.add("go"); sfxHit(); }

    // ---- 手榴弾・爆発 ----
    o = HEADER + MAX_OBST * 3 + MAX_ENEMY * 8 + MAX_EB * 3 + MAX_TR * 6;
    for(let i = 0; i < MAX_GR; i++, o += 5){
        const gx = buf[o], gz = buf[o+1], alive = i < grCount && buf[o+2] > 0, exploded = buf[o+3] > 0, life = buf[o+4];
        const m = scene3d.gren[i];
        if(alive && !exploded){
            const f = clampN((.9 - life) / .9, 0, 1);
            m.visible = true; m.position.set(gx, .9 + Math.sin(f * Math.PI) * 1.9, gz); m.rotation.x += dt * 9; m.userData.spark.material.rotation += dt * 14;
            if(Math.random() < dt * 30) fx.aura(gx, m.position.y - .3, gz, 0xffd23a);
            prevGr[i] = 1;
        }else{
            m.visible = false;
            if(alive && exploded && prevGr[i] !== 2){ fx.boom(gx, gz, stageGlow(G.stageIdx)); sfxBoom(); prevGr[i] = 2; }
            if(!alive) prevGr[i] = 0;
        }
    }

    // ---- ごほうび（宝石・金の お皿）----
    for(let i = scene3d.items.length - 1; i >= 0; i--){
        const it = scene3d.items[i]; it.t += dt;
        it.m.rotation.y += dt * 2.6; it.m.position.y = Math.sin(it.t * 3) * .14;
        const near = !G.outro && Math.hypot(it.m.position.x - px, it.m.position.z - pz) < 1.3;
        if(near){
            sfxItem(); fx.stars(it.m.position.x, 1, it.m.position.z, 10, it.kind === "gem" ? 0x7ae8ff : 0xffd23a); G.happyT = 1.4;
            if(it.kind === "gem"){ const add = G.doubleT > 0 ? 600 : 300; G.bonus += add; fx.popup(px, 2.8, pz, "+" + add, "bonus"); }
            else{ G.doubleT = 10; fx.banner("✨ ごちそうタイム ✨", "10秒間 もらえる点が 2ばい！", "gold", 1500); }
        }
        if(near || it.t > 14){ scene.remove(it.m); disposeTree(it.m); scene3d.items.splice(i, 1); }
        else if(it.t > 11) it.m.visible = Math.floor(it.t * 8) % 2 === 0;
    }

    // ---- 音・ピンチ ----
    if(reloading && !lastReload) sfxReload();
    lastReload = reloading;
    if(lastHp >= 0 && hp < lastHp){ sfxHurt(); $("dmgFlash").classList.add("go"); setTimeout(() => $("dmgFlash").classList.remove("go"), 160); G.hurtT = .5; fx.shake(.3); fx.popup(px, 2.7, pz, "-" + Math.round(lastHp - hp), "hurt"); }
    lastHp = hp;
    if(lastKills >= 0 && killCount > lastKills && combo >= 3){ fx.banner(combo + " COMBO!", "", "combo", 800); G.happyT = 1; }
    lastKills = killCount; lastCombo = combo;

    // ---- ボス登場 ----
    if(bossActive && !lastBoss){
        sfxBoss(); fx.shake(.6);
        fx.banner("⚠ " + G.stage.bossName, "あらわる！", "boss", 2400);
        G.pillarT = 1.8;
    }
    lastBoss = bossActive ? 1 : 0;
    const pillar = scene3d.pillar;
    if(G.pillarT > 0){
        G.pillarT -= dt; const bs = scene3d.slots.find((s) => s && s.big);
        if(bs){ pillar.visible = true; pillar.position.x = bs.x; pillar.position.z = bs.z; pillar.material.opacity = Math.max(0, Math.min(.42, G.pillarT * .5)); pillar.scale.setScalar(1); pillar.scale.x = pillar.scale.z = .6 + Math.sin(G.time * 18) * .08 + Math.max(0, G.pillarT - 1) * 1.6; }
    }else pillar.visible = false;

    // ---- HUD ----
    try{ if(window.AREQuip && maxHp > 0) window.AREQuip.hp(hp, maxHp); }catch(_e){}      // ひとこと：HP が ピンチ（#152）
    const rate = Math.max(0, hp / maxHp);
    $("hpBar").style.width = (rate * 100) + "%";
    $("hpBar").classList.toggle("low", rate < .3);
    $("hpText").textContent = Math.ceil(hp) + " / " + maxHp;
    $("hudScore").textContent = "★ " + score;
    $("hudCombo").textContent = combo > 1 ? (combo + " combo") : "";
    $("hudDouble").textContent = G.doubleT > 0 ? "✨ 2ばい " + Math.ceil(G.doubleT) : "";
    $("hudKills").textContent = bossSpawned ? "" : ("🍽 " + killCount + " / " + killTarget);
    $("ammoText").textContent = reloading ? "…" : (ammo + " / " + maxAmmo);
    $("reloadText").classList.toggle("on", reloading);
    $("weaponName").textContent = WEAPONS[curWeapon].name;
    if(curWeapon !== G.curWeapon || curWeapon !== lastWeapon){
        G.curWeapon = curWeapon;
        if(lastWeapon >= 0 && curWeapon !== lastWeapon) sfxSwitch();
        lastWeapon = curWeapon;
        paintWeaponSelect();
    }
    for(let i = 0; i < WEAPONS.length; i++){
        const b = weaponBtns[i];
        if(b) b.querySelector(".ammo").textContent = wpnAmmo[i];
    }
    if(bossActive){
        $("bossWrap").hidden = false;
        $("bossName").textContent = "👑 " + G.stage.bossName;
        $("bossBar").style.setProperty("--w", Math.max(0, (bossHp / bossHpMax) * 100) + "%");
    }else{
        $("bossWrap").hidden = true;
    }

    // ---- おわりの 演出 ----
    if(!G.outro && (gameOver || stageCleared)){
        G.outro = {cleared: stageCleared && !gameOver, t: 0, score, rate, next: 0};
        finishStage(G.outro.cleared, score);
        stopBgm();
        Input.firing = false; mouseDown = false;
        if(G.outro.cleared){ sfxClear(); fx.banner("COURSE CLEAR!", "まんぷく！ ごちそうさまでした", "clear", 3000); fx.confetti(px, 3, pz, 120, 8); }
        else{ sfxOver(); fx.banner("ざんねん…", "また 作りなおそう！", "over", 2200); fx.puff(px, 1, pz, 0xd8d0e8, 18, 1.6); }
    }
    if(G.outro){
        const u = player.userData;
        G.outro.t += dt;
        if(G.outro.cleared){
            u.g.position.y = Math.abs(Math.sin(G.outro.t * 6)) * .55; u.arms[1].rotation.x = -2.9; u.arms[0].rotation.x = -2.6; player.rotation.y = yaw + Math.min(1, G.outro.t) * 2.6;
            G.outro.next -= dt;
            if(G.outro.next <= 0){ G.outro.next = .22; fx.firework(px + rnd(-16, 16), rnd(7, 13), pz + rnd(-16, 16)); if(Math.random() < .5) sfxFirework(); fx.confetti(px + rnd(-2, 2), 4.5, pz + rnd(-2, 2), 16, 3); }
        }else{
            const k = Math.min(1, G.outro.t * 2); player.rotation.x = -k * 1.35; u.g.position.y = k * .25;
        }
    }else{
        player.rotation.x = 0;
        if(scene3d.stage.fireworks && Math.random() < dt * .9) fx.firework(rnd(-30, 30), rnd(14, 24), rnd(-30, 30));
    }

    scene3d.stage.update(dt, G.time);
    fx.update(dt);
    drawRadar(px, pz, yaw);
    if(!G.noRender) renderer.render(scene, camera);

    if(G.outro && G.outro.t >= (G.outro.cleared ? 3.1 : 2.0)) endStage(G.outro.cleared, G.outro.score, G.outro.rate);
}
function killSlot(s){
    const fx = scene3d.fx;
    fx.poof(s.x, s.z, s.big); sfxEnemyDown(); if(s.big){ sfxBoom(); }
    fx.popup(s.x, s.big ? 4.4 : 2.7, s.z, s.big ? "まんぷく〜！！" : pick(PRAISE), "say");
    flash(s.n, false); face(s.n, "h"); G.happyT = .8;
    scene3d.dying.push({n: s.n, t: 0, dur: s.big ? 1.4 : .65, s: s.n.scale.x, big: s.big});
    s.n.userData.hpBar.visible = false;
    if(!s.big){
        const r = Math.random();
        if(r < .2 && scene3d.items.length < 4){ const kind = r < .055 ? "gold" : "gem"; const m = makeItem(kind); m.position.set(s.x, 0, s.z); scene3d.items.push({m, kind, t: 0}); }
    }
}

// ---------- タイトル：ステージ選択と キャラの おひろめ ----------
const ICONS = ["🔥", "🐂", "🍣", "☕", "❄️", "🍬", "🍳", "🍷", "⭐", "🎪", "🧀", "⚔️", "🫖", "🏁"];
const hex6 = (n) => "#" + (n >>> 0).toString(16).padStart(6, "0");
function paintStageSelect(){
    const box = $("stageSelect");
    box.innerHTML = STAGES.map((s, i) => {
        const lock = i > unlocked, cut = s.title.indexOf("　"), no = s.title.slice(0, cut), name = s.title.slice(cut + 1);
        return '<button type="button" class="stagebtn' + (lock ? " locked" : "") + (i === unlocked ? " next" : "") + '" data-i="' + i + '"' + (lock ? " disabled" : "") +
            ' style="--c1:' + hex6(s.sky[0]) + ';--c2:' + hex6(s.sky[1]) + '">' +
            '<span class="ic" aria-hidden="true">' + (lock ? "🔒" : ICONS[i]) + '</span>' +
            '<span class="sn">' + no + (i < unlocked ? " ✓" : "") + '</span>' +
            '<span class="st">' + (lock ? "？？？" : name) + '</span>' +
            (lock ? "" : '<span class="sc">' + s.composer + '</span>') + '</button>';
    }).join("");
}
function startPreview(){
    const cv = $("cvTitle"); if(!cv) return;
    let r;
    try{ r = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); }catch(_e){ cv.hidden = true; return; }
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 2, .1, 60);
    sc.add(new T.HemisphereLight(0xffffff, 0x6a4a9a, 1.7));
    const d = new T.DirectionalLight(0xffe8c8, 1.9); d.position.set(3, 5, 6); sc.add(d);
    const back = new T.DirectionalLight(0x8ab0ff, 1.2); back.position.set(-4, 3, -4); sc.add(back);
    const floor = new T.Mesh(new T.CircleGeometry(4.4, 40), new T.MeshBasicMaterial({map: sprite("glow"), color: 0xffb86a, transparent: true, opacity: .55, depthWrite: false})); floor.rotation.x = -Math.PI / 2; floor.scale.set(1.2, .7, 1); sc.add(floor);
    const hero = makePlayer(); hero.position.set(-1.05, 0, .7); sc.add(hero);
    let rivals = [], boss = null, forIdx = -1, last = performance.now(), W = 0, H = 0, born = 0;
    function setRivals(){
        if(forIdx === unlocked) return; forIdx = unlocked; born = performance.now();
        [boss].concat(rivals).forEach((n) => { if(n){ sc.remove(n); disposeTree(n); } });
        boss = stageBoss(unlocked); boss.position.set(1.15, 0, -.1); sc.add(boss);
        rivals = [stageEnemy(unlocked, 0), stageEnemy(unlocked, 1)]; rivals[0].position.set(2.95, 0, -.9); rivals[1].position.set(-2.85, 0, -.9); rivals.forEach((n) => sc.add(n));
        $("pvName").textContent = "つぎの ライバル：" + STAGES[unlocked].bossName;
    }
    const tick = (t) => {
        requestAnimationFrame(tick);
        const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); if(t - last < 30) return; last = t;
        if(!scrs["s-title"].classList.contains("on") || document.hidden || !cv.clientWidth) return;
        setRivals();
        const w = cv.clientWidth, h = cv.clientHeight;
        if(w !== W || h !== H){ W = w; H = h; r.setSize(w, h, false); cam.aspect = w / Math.max(1, h); const fit = Math.max(1, 2.05 / cam.aspect); cam.position.set(0, 2.2, 10.2 * fit); cam.lookAt(0, 1.45, 0); cam.updateProjectionMatrix(); }
        const s = t / 1000, pop = Math.min(1, (performance.now() - born) / 500);
        animate(hero, s, dt, 0);
        hero.userData.arms[1].rotation.x = -2.5 + Math.sin(s * 6) * .25; hero.userData.arms[1].rotation.z = .45; hero.userData.arms[0].rotation.x = -.9;
        hero.rotation.y = .28 + Math.sin(s * .7) * .16; face(hero, Math.floor(s / 3) % 3 === 2 ? "h" : "n");
        boss.rotation.y = -.34 + Math.sin(s * .6 + 1) * .12; animate(boss, s, dt, 0); boss.scale.setScalar(1.22 * (.3 + .7 * pop)); face(boss, "a");
        rivals.forEach((n, i) => { n.rotation.y = (i ? .42 : -.45) + Math.sin(s * .9 + i * 2) * .15; animate(n, s + i, dt, 0); n.scale.setScalar(.92 * (.3 + .7 * pop)); });
        r.render(sc, cam);
    };
    requestAnimationFrame(tick);
}

// ---------- 画面のボタン ----------
$("bHow").addEventListener("click", () => showScreen("s-how"));
$("bHowBack").addEventListener("click", () => showScreen("s-title"));
$("bSet").addEventListener("click", () => {
    $("volSens").value = settings.sens;
    showScreen("s-set");
});
$("bSetBack").addEventListener("click", () => showScreen("s-title"));
$("volSens").addEventListener("input", (event) => { settings.sens = Number(event.target.value); saveSettings(); });
$("stageSelect").addEventListener("click", (event) => {
    const b = event.target.closest("[data-i]"); if(!b || b.disabled) return;
    startStage(Number(b.dataset.i));
});
// ---------- バトルロワイヤル（js/br.js をはじめて遊ぶときに読みこむ） ----------
let brMod = null;
async function launchBR(){
    try{
        if(!brMod) brMod = await import("./br.js");
        stopBgm();
        const diff = $("brDiff").value, assist = $("brAssist").checked;
        try{ localStorage.setItem("g9_br_opts", JSON.stringify({diff, assist})); }catch(_e){}
        showScreen("s-br");
        brMod.startBR({settings, difficulty: diff, assist});
    }catch(err){ console.error(err); showScreen("s-title"); alert("バトルロワイヤルを 読みこめませんでした。再読み込みしてください。"); }
}
try{ const o = JSON.parse(localStorage.getItem("g9_br_opts") || "null"); if(o){ if(o.diff) $("brDiff").value = o.diff; $("brAssist").checked = o.assist !== false; } }catch(_e){}
$("bBR").addEventListener("click", launchBR);
$("brAgain").addEventListener("click", launchBR);
$("brHome").addEventListener("click", () => { if(brMod) brMod.stopBR(); paintStageSelect(); showScreen("s-title"); });
$("resRetry").addEventListener("click", () => { try{ if(window.AREQuip) window.AREQuip.retry(); }catch(_e){} startStage(G.stageIdx); });
$("resNext").addEventListener("click", () => startStage(Math.min(STAGES.length - 1, G.stageIdx + 1)));
$("resTitleBtn").addEventListener("click", () => { paintStageSelect(); showScreen("s-title"); });
$("exitBtn").addEventListener("click", () => {
    if(scrs["s-br"].classList.contains("on")){ if(brMod) brMod.stopBR(); paintStageSelect(); showScreen("s-title"); return; }
    if(scrs["s-play"].classList.contains("on")){
        G.running = false; stopBgm();
        try{ if(document.exitPointerLock) document.exitPointerLock(); }catch(_e){}
        paintStageSelect(); showScreen("s-title"); return;
    }
    try{ const back = new URLSearchParams(location.search).get("back"); location.href = back || "../index.html"; }catch(_e){ history.back(); }
});

// 動作確認用：プレイヤーの位置と、画面の「右」の向き（世界の座標で）。sim は 早送り（テスト用）
// 自動テスト用（自分の パソコンの 中だけで 使える。公開版には 出さない）
if(location.hostname === "127.0.0.1" || location.hostname === "localhost") window.G9Debug = {info(){ return {calls: renderer.info.render.calls, tris: renderer.info.render.triangles}; }, read(){ const r = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0); return {x: scene3d.player.position.x, z: scene3d.player.position.z, intro: G.intro, outro: !!G.outro, yaw: Input.yaw, rx: r.x, rz: r.z, running: G.running, weapon: G.curWeapon}; }, sim(n){ G.noRender = true; for(let i = 0; i < n && G.running; i++) frame(1 / 30); G.noRender = false; if(G.running) renderer.render(scene, camera); return {t: G.time, score: G.lastScore + (G.bonus || 0), enemies: aimEnemies.map((e) => [Math.round(e.x), Math.round(e.z), Math.round(e.hp), e.big]), running: G.running, outro: G.outro && G.outro.cleared}; }, face(){ let best = null, bd = 1e9; for(const e of aimEnemies){ const d = Math.hypot(e.x - aimPx, e.z - aimPz); if(d < bd){ bd = d; best = e; } } if(best) Input.yaw = Math.atan2(best.x - aimPx, best.z - aimPz); return best ? [best.x, best.z, bd] : null; }};

resize();
boot();
