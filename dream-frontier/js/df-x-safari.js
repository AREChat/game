// ===== ふしぎサファリ・トレイン（かわと ジャングルを ぬける どうぶつ列車）=====
//  のりば → ジャングル → おおきな かわ → たきの うら → サバンナ → のぼり → つりばし → たに（ダイブ）→ ジャンプ → みずうみ → ふんすいの たに → ほしぞらの もり → おまつり。 ぜんぶ 約5ふん。
//  E／タップ（📷）で しゃしん。「ふしぎな どうぶつ」を みつけて あつめよう（16しゅるい）。みつけた かずで ボーナス。ぜんぶ オリジナル。むし・とり・さかな・うさぎは でない。
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlash, fxBoom} from "./df-voice.js";
import {ZONES} from "./df-data.js";
import {course, zoneAtS, pos, buildModels, buildStage, GEY} from "./df-x-safari-art.js";
import {SAFARI_LINES as LINES} from "./df-x-safari-lines.js";
import {aheadDyn} from "./df-ahead.js";
import {dropInit, speedLines, waveWall, confetti} from "./df-x-dropfx.js";

const START_WAIT = 4.0;
const ENV = {
    day: {fog: [.66, .86, .98], near: 60, far: 230, amb: [.82, .86, .92], light: [.4, .85, .45]},
    jungle: {fog: [.46, .72, .5], near: 28, far: 150, amb: [.7, .84, .72], light: [.35, .8, .4]},
    river: {fog: [.62, .88, .98], near: 70, far: 260, amb: [.84, .88, .94], light: [.4, .85, .45]},
    cave: {fog: [.08, .12, .22], near: 6, far: 52, amb: [.46, .54, .78], light: [.2, .5, .5]},
    savanna: {fog: [1, .8, .52], near: 80, far: 300, amb: [.94, .84, .7], light: [.5, .7, .4]},
    canyon: {fog: [.86, .66, .5], near: 40, far: 180, amb: [.88, .76, .66], light: [.5, .7, .4]},
    ember: {fog: [.62, .26, .16], near: 26, far: 140, amb: [.9, .6, .5], light: [.7, .5, .3]},
    night: {fog: [.04, .06, .2], near: 24, far: 150, amb: [.5, .56, .86], light: [.3, .55, .5]},
    fest: {fog: [.16, .1, .34], near: 46, far: 220, amb: [.86, .78, .96], light: [.4, .7, .5]}
};
const BASE_V = {gate: 3.0, jungle: 4.4, river: 3.8, falls: 3.4, savanna: 3.3, climb: 3.2, bridge: 3.2, jump: 12, lake: 5, geyser: 4.8, night: 3.0, fest: 3.3, exit: 2.4};
let SIM = null, DOLLS = [], FIND = [];
function ensure(){
    if(SIM) return SIM;
    const Cs = course(), N = Math.ceil(Cs.total), v = new Float32Array(N + 2), tm = new Float32Array(N + 2), P = Cs.path;
    for(let i = 0; i <= N; i++){ const z = zoneAtS(i); v[i] = z.id === "canyon" ? clamp(Math.sqrt(9 + 2 * 9.8 * Math.max(0, 10.1 - P.at(i)[1]) * .62), 3.2, 13) : (BASE_V[z.id] || 3); }
    v[0] = .7; v[N] = .5;
    for(let i = 1; i <= N; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] * v[i - 1] + 2 * 2.0));
    for(let i = N - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * 3.2));
    for(let i = 0; i < N; i++) tm[i + 1] = tm[i] + 1 / ((v[i] + v[i + 1]) / 2);
    SIM = {Cs, N, v, tm, T: tm[N], Z: Cs.Z};
    return SIM;
}
export const rideSeconds = () => ensure().T + START_WAIT;
function sAt(rt){ const S = ensure(); if(rt <= 0) return 0; if(rt >= S.T) return S.N; let lo = 0, hi = S.N; while(lo < hi - 1){ const m = (lo + hi) >> 1; if(S.tm[m] <= rt) lo = m; else hi = m; } return lo + (rt - S.tm[lo]) / Math.max(1e-6, S.tm[hi] - S.tm[lo]); }
function vAt(s){ const S = ensure(), i = clamp(Math.floor(s), 0, S.N - 1), k = s - i; return lerp(S.v[i], S.v[i + 1], clamp(k, 0, 1)); }
const jumpY = (s) => { const z = ensure().Z.jump; if(s <= z.s0 || s >= z.s1) return 0; const u = (s - z.s0) / (z.s1 - z.s0); return 2.4 * 4 * u * (1 - u); };

// ---- ふりつけ：[ゾーン, はじめからの きょり(m), せりふ ばんごう] ----
function events(){
    const Z = ensure().Z, E = [], at = (z, off, id) => E.push({s: Z[z].s0 + off, id, k: "v"}), fx = (z, off, k) => E.push({s: Z[z].s0 + off, k});
    E.push({s: 0, id: "01", k: "v", t: .4}); E.push({s: 0, id: "02", k: "v", t: 3.0}); E.push({s: 0, k: "whistle", t: 3.6});
    at("gate", 14, "03"); at("jungle", 8, "04"); at("jungle", 62, "05"); at("river", 6, "06"); at("river", 30, "07"); fx("river", 72, "yawn"); at("river", 76, "08");
    at("falls", 0, "09"); fx("falls", 10, "curtain"); at("falls", 22, "10"); at("falls", 56, "11");
    at("savanna", 6, "12"); at("savanna", 34, "13"); at("savanna", 70, "14"); fx("savanna", 78, "spray"); at("savanna", 100, "15"); at("savanna", 118, "16");
    at("climb", 6, "17"); fx("climb", 12, "clack"); at("bridge", 4, "18"); fx("bridge", 16, "snap"); at("bridge", 20, "19"); at("canyon", 4, "20"); fx("canyon", 0, "dive");
    at("jump", -8, "21"); fx("jump", 0, "takeoff"); fx("lake", 1, "land"); at("lake", 4, "22");
    at("geyser", 4, "23"); at("geyser", 46, "24");
    at("night", 6, "25"); at("night", 46, "26"); at("night", 66, "27"); fx("night", 70, "meteor");
    at("fest", 4, "28"); fx("fest", 2, "party"); at("fest", 36, "29"); at("exit", 8, "30");
    // しゃしょうさんの ナレーション（ガイドの せりふの すきまに じかんで いれる）
    for(const [id, t] of [["n01", 26.0], ["n02", 37.2], ["n03", 56.2], ["n04", 68.0], ["n05", 98.5], ["n06", 120.2], ["n07", 146.0], ["n08", 157.0], ["n09", 163.4], ["n10", 188.6], ["n11", 224.0], ["n12", 241.0], ["n13", 257.5], ["n14", 264.2], ["n15", 287.4]]) E.push({s: sAt(t - START_WAIT), t, id, k: "v"});
    return E.sort((a, b) => a.s - b.s);
}
function setEnv(R, k, dt){
    const E = ENV[k] || ENV.day, Zc = ZONES.saf_cur || (ZONES.saf_cur = JSON.parse(JSON.stringify(ENV.day))), f = dt === null ? 1 : 1 - Math.exp(-dt * 1.5);
    for(const key of ["fog", "amb", "light"]) for(let i = 0; i < 3; i++) Zc[key][i] += (E[key][i] - Zc[key][i]) * f;
    Zc.near += (E.near - Zc.near) * f; Zc.far += (E.far - Zc.far) * f;
}
const say = (g, R, id) => { const L = LINES[id]; if(L) speak(g, R, "saf_" + id, L[0], L[1], L[2], false, {keep: true}); };

export const safari = {
    build(K){ buildModels(K); const r = buildStage(K); DOLLS = r.DOLLS; FIND = r.FIND; window.__safDbg = {DOLLS, FIND}; },
    init(g, R, a){
        const S = ensure(); R.t = 0; R.s = 0; R.v = 0; R.found = {}; R.nf = 0; R.evi = 0; R.ev = events(); R.fired = {}; R.hud = {}; R.shake = 0; R.lastShot = -9; R.photoReq = false; R.fin = 0; R.planks = null; R.spr = 0; R.cap = null; R.zl = ""; R.wet = 0;
        R.A.env = "saf_cur"; R.A.music = "safari"; g.lookYaw = 0; g.lookPitch = 0; setEnv(R, "day", null);
        preloadVoices(Object.keys(LINES).map((k) => "saf_" + k));
        bodyOn("safari", true); const r = root(); clearRoot(); const h = R.hud;
        h.big = el("div", "xbig", "", "top:20%;font-size:clamp(42px,11vw,100px);color:#ffe27a"); h.stat = el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(12px,2.6vw,17px);line-height:1.25"); h.bar = el("div", "xbar", "<i></i>", "top:6px");
        h.btn = el("div", "xbtn", "📷", "right:14px;bottom:calc(9vh + 8px);width:72px;height:72px"); h.btn.addEventListener("pointerdown", (e) => { e.preventDefault(); R.photoReq = true; h.btn.classList.add("on"); }); h.btn.addEventListener("pointerup", () => h.btn.classList.remove("on")); h.btn.addEventListener("pointercancel", () => h.btn.classList.remove("on"));
        h.hint = el("div", "xh xhint", "📷 E／タップで しゃしん：ふしぎな どうぶつを さがそう！", "left:10px;bottom:max(9%,46px);font-size:clamp(11px,2.4vw,14px)");
        for(const e of [h.big, h.stat, h.bar, h.btn, h.hint]) r.appendChild(e);
        dropInit(r, R);
        g.ui.toast("🦒 ふしぎサファリ・トレイン　かわと ジャングルを めぐる 5ふんの たび！　📷で ふしぎな どうぶつを みつけよう（" + FIND.length + "しゅるい）", 4600);
    },
    update(g, R, dt, inp){
        const S = ensure(), Z = S.Z, t = R.t, T = g.t; R.rt = Math.max(0, t - START_WAIT);
        R.s = sAt(R.rt); R.v = t < START_WAIT ? 0 : vAt(R.s); R.frac = clamp(R.s / S.N, 0, 1); const zn = zoneAtS(R.s); R.zone = zn;
        setEnv(R, zn.env, dt); R.shake = Math.max(0, R.shake - dt * 1.6);
        if(zn.id !== R.zl){ R.zl = zn.id; if(t > 1) g.ui.toast("🚂 " + zn.name, 2400); }
        if(t < START_WAIT){ const b = Math.ceil(START_WAIT - t); if(R.cdb !== b){ R.cdb = b; if(b <= 3) g.sfx("clue"); } } else if(!R.cdgo){ R.cdgo = true; g.sfx("start"); }
        // ふりつけ
        while(R.evi < R.ev.length){ const e = R.ev[R.evi]; const go = e.t !== undefined ? t >= e.t : (t >= START_WAIT && R.s >= e.s); if(!go) break; R.evi++; fire(g, R, e); }
        // しゃしん
        if((inp.act || inp.act2 || R.photoReq) && t - R.lastShot > .8 && !R.fin){ photo(g, R); }
        R.photoReq = false;
        R.near = !R.fin && t > START_WAIT && findNear(g, R, true) >= 0;   // まだ とっていない どうぶつが 見えているとき おしらせ
        if(R.auto && t - R.lastShot > 3.2 && !R.fin && t > START_WAIT){ const f = findNear(g, R, true); if(f >= 0) photo(g, R); }
        // しぶき・ゆれ
        if(zn.id === "canyon" || zn.id === "jump") speedLines(R, clamp((R.v - 5) / 8, 0, 1) * .8, "#ffe9c8"); else speedLines(R, 0);
        if(zn.id === "geyser"){ for(const [off, lat] of GEY){ const gs = Z.geyser.s0 + off, d = Math.abs(R.s - gs); if(d < 9) R.shake = Math.max(R.shake, (1 - d / 9) * .6); if(d < 1.8 && !R.fired["g" + off]){ R.fired["g" + off] = 1; g.sfx("rumble"); waveWall(R, "#ffd8a8", true); } } }
        if(zn.id === "canyon") R.shake = Math.max(R.shake, clamp((R.v - 6) / 12, 0, 1) * .25);
        // おわり
        if(!R.fin && R.s >= S.N - .8){
            R.fin = 1; R.finT = t; const n = R.nf, bonus = n * 2 + (n >= FIND.length ? 30 : 0); g.sv.coins += bonus; g.sv.best_safari = Math.max(g.sv.best_safari || 0, n);
            g.ui.toast("🦒 おつかれさま！ みつけた どうぶつ " + n + "/" + FIND.length + (bonus ? "　ボーナス +" + bonus + "コイン" : ""), 6000); g.sfx(n >= 10 ? "gold" : "cheer");
        }
        if(R.fin && t - R.finT > 3.4) g.endRide(true, true);
        capShow(R, g);   // 声の 1本道を すすめて 字幕を 出す（これが なくて、1本目いがいの せりふが 鳴らず 字幕も 出なかった：2026-12-19）
        updateHud(R);
    },
    camera(g, R){
        const S = ensure(), P = S.Cs.path, s = R.s, a = P.at(s), b = P.at(s + 2.6), c = P.at(s + 6), t = R.t, v = R.v;
        const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), yaw2 = Math.atan2(c[0] - b[0], c[2] - b[2]); let dy = yaw2 - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        const pit = Math.atan2(c[1] - a[1], Math.hypot(c[0] - a[0], c[2] - a[2])) * .8, jy = jumpY(s), jy2 = jumpY(s + 2), jp = Math.atan2(jy2 - jy, 2) * .9;
        const sh = R.shake * .05 + clamp(v / 14, 0, 1) * .004, roll = clamp(dy * v * .22, -.22, .22) + Math.sin(t * 31) * sh * .02;
        const eye = [a[0] + Math.sin(t * 27) * sh, a[1] + 1.55 + jy + Math.sin(t * 23 + 1) * sh, a[2] + Math.cos(t * 29) * sh * .6];
        return {eye, yaw: yaw + g.lookYaw, pitch: pit + jp + g.lookPitch + (R.snap ? -Math.sin(clamp((t - R.snap) * 3, 0, 3.14)) * .12 : 0), roll, fov: 70 + clamp(v / 13, 0, 1) * 12 + (jy > .2 ? 6 : 0)};
    },
    dyn(g, R, D){
        const S = ensure(), T = g.t, t = R.t, s = R.s, cam = safari.camera(g, R).eye, Z = S.Z;
        // くるま・ガイド
        { const p = pos(s, 0), jy = jumpY(s), who = R.cap && R.cap.who; const bob = Math.sin(T * 9) * .02 * clamp(R.v / 6, 0, 1);
            D.push({m: "sf_car", x: p.x, y: p.y + jy - .1, z: p.z, yaw: p.yaw, rx: -p.pit});
            const f = [Math.sin(p.yaw), Math.cos(p.yaw)], r = [Math.cos(p.yaw), -Math.sin(p.yaw)];
            for(const [m, lat, w] of [["sf_guideF", -1.05, "gf"], ["sf_guideM", 1.05, "gm"]]){ const talk = who === w ? Math.abs(Math.sin(T * 9)) * .06 : 0; D.push({m, x: p.x + f[0] * .55 + r[0] * lat, y: p.y + jy + .3 + bob + talk, z: p.z + f[1] * .55 + r[1] * lat, yaw: p.yaw + Math.PI + (who === w ? Math.sin(T * 4) * .25 : (lat < 0 ? .7 : -.7)), rx: -p.pit, sx: .5, sy: .5, sz: .5}); } }
        aheadDyn(g, R, D, (off) => { const s2 = s + off; if(s2 < 2 || s2 > S.N - 3) return null; const p = pos(s2, 0); return {x: p.x, y: p.y + jumpY(s2), z: p.z, yaw: p.yaw, pit: p.pit}; });
        // どうぶつ・にんぎょう
        for(const d of DOLLS){
            if(Math.abs(d.s - s) > 78) continue;
            let x = d.wx, z = d.wz, y = d.y, yaw = 0, sc = d.sc, rx = 0, face = d.face !== "none", m = d.m; const ph = d.ph;
            switch(d.an){
                case "idle": y += Math.sin(T * 1.6 + ph) * .03; break;
                case "graze": rx = Math.max(0, Math.sin(T * .8 + ph)) * .12; break;
                case "run": { const sr = d.s + ((T * 3.6 + ph * 4) % 34) - 8, q = pos(sr, d.lat); x = q.x; z = q.z; y = d.y + Math.abs(Math.sin(T * 6 + ph)) * .35; yaw = q.yaw; face = false; break; }
                case "wallow": y += Math.sin(T * .9 + ph) * .1; if(m === "sf_hippoO") m = Math.abs(d.s - s) < 22 ? "sf_hippoO" : "sf_hippo"; break;
                case "spray": rx = Math.sin(T * 1.1 + ph) * .05; break;
                case "bath": y += Math.sin(T * 1.4 + ph) * .05; break;
                case "yawn": sc = d.sc * (1 + Math.max(0, Math.sin(T * 1.2 + ph)) * .12); break;
                case "swing": x += Math.sin(T * 1.7 + ph) * .5; y += Math.sin(T * 3.4 + ph) * .12; yaw = Math.sin(T * 5 + ph) * .3; break;
                case "peek": y += Math.max(0, Math.sin(T * 1.3 + ph)) * .25; break;
                case "float": y += Math.sin(T * 1.1 + ph) * .5; x += Math.sin(T * .5 + ph) * .8; break;
                case "dance": y += Math.abs(Math.sin(T * 3.6 + ph)) * .3; yaw = Math.sin(T * 3 + ph) * .5; break;
                case "hop": y += Math.max(0, Math.sin(T * 3.2 + ph)) * .55; break;
                case "wave": y += Math.abs(Math.sin(T * 5 + ph)) * .08; break;
                case "sleep": y += Math.sin(T * 1.1 + ph) * .04; sc = d.sc * (1 + Math.sin(T * 1.1 + ph) * .03); face = false; yaw = d.ph; break;
                default: break;
            }
            if(face && d.an !== "run") yaw += Math.atan2(cam[0] - x, cam[2] - z);
            D.push({m, x, y, z, yaw, rx, sx: sc, sy: sc, sz: sc});
        }
        fxDyn(g, R, D, T, cam);
    },
    hud(R){ const z = R.zone; return (z ? z.name : "ふしぎサファリ") + (R.v ? "　" + Math.round(R.v * 3.6) + " km/h" : ""); },
    end(g, R, ok){ stopVoices(R); capHide(); try{ speedLines(R, 0); }catch(_e){} clearRoot(); bodyOn("safari", false); }
};

// ---- しゃしん ----
function viewDir(g, R){ const c = safari.camera(g, R); return {eye: c.eye, yaw: c.yaw}; }
function findNear(g, R, onlyNew){
    const {eye, yaw} = viewDir(g, R); let best = -1, bd = 1e9;
    FIND.forEach((idx) => { const d = DOLLS[idx]; if(onlyNew && R.found[idx]) return; const dx = d.wx - eye[0], dz = d.wz - eye[2], dist = Math.hypot(dx, dz); if(dist > 40 || dist < 2) return; let da = Math.atan2(dx, dz) - yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); if(Math.abs(da) > .6) return; const k = dist + Math.abs(da) * 20; if(k < bd){ bd = k; best = idx; } });
    return best;
}
function photo(g, R){
    R.lastShot = R.t; fxFlash(.5, "#ffffff"); g.sfx("shot");
    const f = findNear(g, R, false);
    if(f >= 0){ const d = DOLLS[f]; if(!R.found[f]){ R.found[f] = 1; R.nf++; g.ui.toast("📷 パシャ！ " + d.find + " を みつけた！（" + R.nf + "/" + FIND.length + "）", 2600); g.sfx("coin"); if(R.nf === FIND.length){ g.sfx("gold"); confetti(R, ["🌟", "🦒", "🐘", "🦁", "🎉"], 40, "burst"); } } else g.ui.toast("📷 パシャ！ " + d.find + "（もう みつけているよ）", 1800); }
    else g.ui.toast("📷 パシャ！ ちかくに ふしぎな どうぶつは いないみたい", 1500);
}
// ---- ふりつけの うごき ----
function fire(g, R, e){
    const S = ensure(), Z = S.Z;
    if(e.k === "v") return say(g, R, e.id);
    if(e.k === "whistle"){ g.sfx("bell"); g.sfx("whoosh"); R.shake = Math.max(R.shake, .35); return; }
    if(e.k === "yawn"){ g.sfx("rumble"); R.shake = Math.max(R.shake, .3); R.yawnT = R.t; return; }
    if(e.k === "curtain"){ fxFlash(.8, "#e8fbff"); waveWall(R, "#d8f4ff", true); g.sfx("splash"); R.shake = Math.max(R.shake, .5); R.wet = 1; return; }
    if(e.k === "spray"){ g.sfx("pop"); waveWall(R, "#c8e8ff", true); R.spr = R.t; confetti(R, ["🌈", "💦", "✨"], 16, "burst"); return; }
    if(e.k === "clack"){ R.clack = true; return; }
    if(e.k === "snap"){ R.snap = R.t; R.planks = R.t; g.sfx("crash"); R.shake = Math.max(R.shake, .9); fxFlash(.35, "#ffe9c8"); return; }
    if(e.k === "dive"){ g.sfx("drop"); R.shake = Math.max(R.shake, .6); return; }
    if(e.k === "takeoff"){ g.sfx("boing"); g.sfx("whoosh"); fxFlash(.3, "#fff6d8"); return; }
    if(e.k === "land"){ g.sfx("splash"); waveWall(R, "#bfe8ff", true); R.shake = Math.max(R.shake, 1); confetti(R, ["💦", "🌊", "✨"], 28, "burst"); R.landT = R.t; return; }
    if(e.k === "meteor"){ g.sfx("sparkle"); R.meteor = R.t; g.ui.toast("🌠 ながれぼし！ ねがいごと、まにあったかな？", 3000); return; }
    if(e.k === "party"){ g.sfx("cheer"); confetti(R, ["🎉", "🎊", "⭐", "🎈", "🦒"], 46, "burst"); return; }
}
// つぶつぶ・しかけ（すいてき・ふんすい・はなび・ながれぼし・おちる いた）
function fxDyn(g, R, D, T, cam){
    const S = ensure(), Z = S.Z, s = R.s, t = R.t, zn = R.zone || zoneAtS(s);
    const glow = (x, y, z, w, c, a, k) => D.push({s: k || "glow", x, y, z, w, h: w, c, a});
    // ぞうの みずの アーチ（にじいろ）
    { const z = Z.savanna, ps = z.s0 + 78; if(Math.abs(s - ps) < 34){ const e = DOLLS.find((d) => d.spr); if(e){ const tip = [e.wx, 2.4 * e.sc + 1, e.wz], q = pos(ps, -3.2); for(let i = 0; i < 34; i++){ const u = ((T * .8 + i / 34) % 1), x = lerp(tip[0], q.x, u), zz = lerp(tip[2], q.z, u), y = lerp(tip[1], q.y + .6, u) + Math.sin(u * Math.PI) * 5.2; const cc = [[1, .4, .5], [1, .8, .3], [.5, 1, .6], [.4, .8, 1], [.8, .6, 1]][i % 5]; glow(x, y, zz, .42, cc, .85); } } } }
    // かばの あくび しぶき
    if(R.yawnT !== undefined && t - R.yawnT < 3){ const d = DOLLS.find((q) => q.m === "sf_hippoO"); if(d){ const k = (t - R.yawnT) / 3; for(let i = 0; i < 26; i++){ const a = i * 2.39, u = (k * 1.6 + i * .037) % 1; glow(d.wx + Math.cos(a) * u * 2.4, 1.2 + Math.sin(u * 3.14) * 3.4, d.wz + Math.sin(a) * u * 2.4, .4, [.75, .92, 1], .8 * (1 - k * .6)); } } }
    // ふんすい（ちかづくと ふきだす）
    if(zn.id === "geyser" || Math.abs(s - Z.geyser.s0) < 40){ GEY.forEach(([off, lat], gi) => { const gs = Z.geyser.s0 + off, d = R.s - gs; if(d > 34 || d < -14) return; const k = clamp(1 - Math.abs(d) / 16, 0, 1), up = Math.max(0, k * 14 + Math.sin(T * 3 + gi) * .8), p = pos(gs, lat); const n = Math.round(10 + k * 16);
        for(let i = 0; i < n; i++){ const u = i / n; glow(p.x + Math.sin(T * 5 + i) * (.3 + u * 1.2), 1.4 + u * up, p.z + Math.cos(T * 4 + i) * (.3 + u * 1.2), .8 + u * 1.6, u < .4 ? [1, .86, .55] : [1, .96, .9], .55 * k + .12); }
        if(k > .3) for(let i = 0; i < 8; i++){ const a = i * 2.3 + T * 3, r = ((T * 2 + i * .13) % 1); D.push({s: "star", x: p.x + Math.cos(a) * r * 5, y: 1.4 + up * (1 - r) + r * 2, z: p.z + Math.sin(a) * r * 5, w: .5, h: .5, c: [1, .66, .24], a: k}); } }); }
    // おちる つりばしの いた
    if(R.planks !== undefined){ const k = t - R.planks; if(k < 4){ const b = Z.bridge.s0 + 14; for(let i = 0; i < 7; i++){ const p = pos(b + (i - 3) * 1.6, 4.2), fall = Math.max(0, k - i * .12); D.push({m: "sf_plank", x: p.x + Math.sin(i * 3) * fall * .8, y: p.y - .2 - fall * fall * 6, z: p.z, yaw: p.yaw + fall * (i % 2 ? 3 : -3), rx: fall * 2}); } for(let i = 0; i < 14; i++){ const u = (k * .7 + i * .07) % 1, p = pos(b, 4.2); glow(p.x + Math.sin(i) * 2, p.y - .5 - u * 4, p.z + Math.cos(i) * 1.6, .7, [.9, .78, .56], .5 * (1 - u)); } } }
    // ふねのような しぶき（かわ・みずうみ）
    if((zn.id === "river" || zn.id === "lake") && R.v > 2){ for(let i = 0; i < 10; i++){ const u = (T * .9 + i * .1) % 1, a = i * 2.2, p = pos(s, (i % 2 ? 1 : -1) * 1.4); glow(p.x + Math.cos(a) * .5, p.y - 1 + u * .9, p.z + Math.sin(a) * .5, .3, [.8, .94, 1], .5 * (1 - u)); } }
    // のぼりの ひかり・ふしぎの もりの こうりゅう・ながれぼし・はなび
    if(zn.id === "night"){ for(let i = 0; i < 26; i++){ const u = (T * .06 + i * .0371) % 1, a = i * 2.39; glow(cam[0] + Math.cos(a) * (3 + (i % 9) * 1.5), cam[1] - 1.2 + u * 5, cam[2] + Math.sin(a) * (3 + (i % 9) * 1.5), .3 + (i % 3) * .1, [.7, 1, .9], .8 * Math.sin(u * 3.14)); }
        if(R.meteor !== undefined){ const k = (t - R.meteor) / 2.2; if(k >= 0 && k < 1){ for(let q = 0; q < 14; q++){ const kk = Math.max(0, k - q * .015), p = pos(Z.night.s0 + 70 + 25 * kk, -18 + kk * 30); D.push({s: "star", x: p.x, y: 40 - kk * 30, z: p.z, w: 1.8 - q * .1, h: 1.8 - q * .1, c: [1, .95, .7], a: 1 - q * .06}); } } } }
    if(zn.id === "fest" || zn.id === "exit"){ for(let b = 0; b < 4; b++){ const cyc = 3.6, u = ((T + b * .9) % cyc) / cyc, bi = Math.floor((T + b * .9) / cyc), r = ease(u) * 9, p = pos(Math.min(s + 30 + b * 8, S.N - 2), Math.sin(bi * 7.3 + b * 2.1) * 16), cc = [[1, .4, .6], [.4, .8, 1], [1, .85, .3], [.6, 1, .6]][(bi + b) % 4];
        for(let i = 0; i < 16; i++){ const a = i / 16 * TAU; D.push({s: "star", x: p.x + Math.cos(a) * r * .5, y: 18 + r * Math.sin(a) - u * u * 4 + b, z: p.z + Math.sin(a) * r * .5, w: .9 * (1 - u * .5), h: .9 * (1 - u * .5), c: cc, a: .95 * (1 - u * .7)}); } } }
    if(zn.id === "falls" && R.wet){ /* しぶき */ }
}
function updateHud(R){
    const h = R.hud; if(!h.big) return; const S = ensure(), cd = R.t < START_WAIT ? Math.ceil(START_WAIT - R.t) : 0;
    h.big.textContent = cd > 0 && cd <= 3 ? String(cd) : (R.rt < 1 ? "しゅっぱつ！" : ""); h.big.style.opacity = (cd > 0 && cd <= 3) || R.rt < 1 ? 1 : 0;
    h.stat.innerHTML = "<div class='sc'>" + Math.round(R.v * 3.6) + "<small> km/h</small></div><small>📷 みつけた " + R.nf + " / " + FIND.length + "</small>";
    h.bar.firstChild.style.width = Math.round(R.s / S.N * 100) + "%"; if(h.hint){ if(R.near){ h.hint.textContent = "✨ ふしぎな どうぶつが ちかくに いるよ！ 📷 を おそう！"; h.hint.style.opacity = "1"; R.hintOn = true; } else if(R.hintOn || R.t > 9){ h.hint.style.opacity = "0"; } }
}
