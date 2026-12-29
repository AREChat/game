// ===== やりすぎアドベンチャー（ぼくの いちばん ながい たんじょうび・ダーク・ライド）=====
//  あさ 40ど → つよい かぜ → ぐるぐる おなか → オフィス → なぞなぞ 10もん → ケーキ → トイレへ ダッシュ → おふろ → ふゆの かみなり → さいこうの たんじょうび（約5ふん）
//  せりふで すすむ ダーク・ライド。ぜんぶ オリジナル。むし・とり・さかな・うさぎは ひとつも でない。いまは 工事中（df-data.js の CLOSED）。
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn, setBig} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlash} from "./df-voice.js";
import {WHO_OVR} from "./df-voice.js";
import {ZONES} from "./df-data.js";
import {course, zoneAtS, pos, buildModels, buildStage, GATES, movieScreen, buildMovieModels} from "./df-x-yarisugi-art.js";
import {YAR_LINES as LINES} from "./df-x-yarisugi-lines.js";
import {PAL} from "./df-x-yarisugi-dark.js";
import {armMove, zoneLens} from "./df-x-yarisugi-arm.js";
import {aheadDyn} from "./df-ahead.js";
import {buildExtraModels, extraEvents, extraFire, extraUpdate, extraCam, extraDyn, bossPos} from "./df-x-yarisugi-fx.js";
import {dropInit, speedLines, waveWall, confetti, heartbeat} from "./df-x-dropfx.js";

const START_WAIT = 4.0;
const ENV = {
    hall: {fog: [.05, .045, .05], near: 12, far: 72, amb: [.52, .48, .46], light: [.35, .5, .4]},
    mist: {fog: [.06, .5, .26], near: 2, far: 30, amb: [.4, .85, .55], light: [.3, .6, .4]},
    hot: {fog: [.3, .07, .04], near: 14, far: 84, amb: [.95, .46, .36], light: [.6, .4, .3]},
    kitchen: {fog: [.12, .08, .06], near: 16, far: 96, amb: [.86, .7, .52], light: [.5, .6, .4]},
    gale: {fog: [.16, .22, .32], near: 40, far: 210, amb: [.66, .74, .88], light: [.4, .6, .8]},
    tummy: {fog: [.62, .1, .26], near: 10, far: 70, amb: [.98, .56, .66], light: [.7, .4, .5]},
    office: {fog: [.07, .09, .15], near: 20, far: 104, amb: [.62, .68, .84], light: [.4, .6, .8]},
    riddle: {fog: [.02, .015, .07], near: 14, far: 104, amb: [.46, .4, .9], light: [.4, .3, .8]},
    cake: {fog: [.34, .25, .12], near: 24, far: 140, amb: [.98, .84, .62], light: [.6, .7, .4]},
    dash: {fog: [.05, .09, .1], near: 20, far: 124, amb: [.72, .9, .86], light: [.4, .8, .7]},
    dark: {fog: [.003, .004, .015], near: 60, far: 210, amb: [.13, .13, .22], light: [.1, .1, .2]},
    bath: {fog: [.82, .9, .98], near: 12, far: 85, amb: [.84, .92, 1], light: [.4, .6, .8]},
    storm: {fog: [.02, .05, .16], near: 18, far: 120, amb: [.42, .52, .92], light: [.3, .4, .8]},
    finale: {fog: [.3, .18, .1], near: 30, far: 180, amb: [1, .86, .66], light: [.7, .6, .4]}
};
const BASE_V = {gate: 3.2, bed: 3.6, meal: 3.6, gale: 12.5, tummy: 10, office: 4.2, riddle: 8, cake: 4.0, dash: 15.5, bath: 3.6, movie: 2.4, storm: 12.5, finale: 3.6, exit: 2.6};   // はげしく：かぜ・おなか・ダッシュ・あらしは ぐんと はやく
let SIM = null, DOLLS = [], PAT = 0, LASTPAT = -1;
const TINT = [[1, 1, 1], [1.35, .95, .7], [1.05, .8, 1.35]];   // もよう ごとの いろあい（きり・あかり）
// もよう（3つ）の かざり レイヤーを、のっている あいだだけ 1つ ひょうじ（main.js の まいフレームから）
let VIS_KEY = -2;
window.__dfYarVis = (B, sg) => { const key = sg === "yarisugi" ? PAT : -1; if(key === VIS_KEY) return; VIS_KEY = key;
    ["a", "b", "c"].forEach((k, i) => { for(const n of ["solid", "ground", "glow", "cloud"]) try{ B.setHidden("yarisugi_" + k + "_" + n, key !== i); }catch(_e){} }); };
function ensure(){
    if(SIM) return SIM;
    const Cs = course(), N = Math.ceil(Cs.total), v = new Float32Array(N + 2), tm = new Float32Array(N + 2);
    for(let i = 0; i <= N; i++){ const z = zoneAtS(i); v[i] = z.id === "riddle" ? lerp(8, 15.5, clamp((i - z.s0) / (z.s1 - z.s0), 0, 1)) : (BASE_V[z.id] || 3); }
    v[0] = .7; v[N] = .5;
    for(let i = 1; i <= N; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] * v[i - 1] + 2 * 4.6));
    for(let i = N - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * 7));
    for(let i = 0; i < N; i++) tm[i + 1] = tm[i] + 1 / ((v[i] + v[i + 1]) / 2);
    SIM = {Cs, N, v, tm, T: tm[N], Z: Cs.Z};
    return SIM;
}
export const rideSeconds = () => ensure().T + START_WAIT;
function sAt(rt){ const S = ensure(); if(rt <= 0) return 0; if(rt >= S.T) return S.N; let lo = 0, hi = S.N; while(lo < hi - 1){ const m = (lo + hi) >> 1; if(S.tm[m] <= rt) lo = m; else hi = m; } return lo + (rt - S.tm[lo]) / (S.tm[lo + 1] - S.tm[lo]); }
function vAt(s){ const S = ensure(), i = clamp(Math.floor(s), 0, S.N - 1), k = s - i; return lerp(S.v[i], S.v[i + 1], clamp(k, 0, 1)); }

// ---- ゾーンごとの ゆれ・向きの 強さ。さかいで 1コマで 入れかえると 視点が とぶ（2026-12-30 まで 最大 1.6m・28°）ので、少しずつ うつす ----
const ARM_IN = {gale: 1, tummy: .8, riddle: .75, dash: 1, storm: 1, bath: .35, cake: .5};   // アームの ゆさぶり
const ARM_KF = {tummy: .35, dash: .55, bath: .75, gale: .85, office: .8, movie: .3};        // へやの なかを とびまわる はば
function camTargets(zn, s){
    const L = zoneLens(zn, s);
    return {in: ARM_IN[zn.id] || .12, kf: ARM_KF[zn.id] || 1, gale: zn.id === "gale" ? 1 : 0, bath: zn.id === "bath" ? 1 : 0, dash: zn.id === "dash" ? 1 : 0, riddle: zn.id === "riddle" ? 1 : 0, storm: zn.id === "storm" ? 1 : 0, fov: L.fov, sway: L.sway};
}
function smoothCam(R, dt, zn){
    const tg = camTargets(zn, R.s);
    if(!R.cm) R.cm = tg; else { const f = 1 - Math.exp(-dt * 4); for(const k in tg) R.cm[k] += (tg[k] - R.cm[k]) * f; }
    // ねつおに：出た しゅんかん・ばめんで 場所が かわる しゅんかんに、視線が 1コマで ふりむかないように、位置と 出ぐあいを ならす
    const bp = bossPos(R, C()), on = !!(bp && bp.sc > .3);
    if(on){ if(!R.bl || R.blw < .02) R.bl = {x: bp.x, y: bp.y, z: bp.z, sc: bp.sc}; else { const f = 1 - Math.exp(-dt * 5); for(const k of ["x", "y", "z", "sc"]) R.bl[k] += (bp[k] - R.bl[k]) * f; } }
    R.blw = (R.blw || 0) + ((on ? 1 : 0) - (R.blw || 0)) * (1 - Math.exp(-dt * 3));
}

// ---- ふりつけ：[ゾーン, ゾーンの はじめからの きょり(m), せりふ / しかけ] ----
function events(){
    const Z = ensure().Z, E = [], at = (z, off, id) => E.push({s: Z[z].s0 + off, id, k: "v"}), fx = (z, off, k, n) => E.push({s: Z[z].s0 + off, k, n});
    E.push({s: 0, id: "01", k: "v", t: .4}); E.push({s: 0, id: "02", k: "v", t: 3.0}); E.push({s: 0, k: "whistle", t: 3.6}); at("gate", 22, "03");
    at("bed", 4, "04"); fx("bed", 4, "word", "40.0℃！"); at("bed", 30, "05"); fx("bed", 34, "rise"); fx("bed", 62, "burst");
    at("meal", 2, "06"); at("meal", 14, "07"); at("meal", 26, "08"); fx("meal", 30, "munch");
    at("gale", 4, "09"); fx("gale", 2, "gust"); at("gale", 60, "10"); fx("gale", 36, "gust"); fx("gale", 78, "gust"); at("gale", 92, "11"); fx("gale", 120, "gust"); at("gale", 140, "12"); fx("gale", 170, "gust"); fx("gale", 200, "gust");
    at("tummy", 3, "13"); fx("tummy", 20, "gurgle"); at("tummy", 34, "14"); fx("tummy", 64, "gurgle"); at("tummy", 76, "15"); fx("tummy", 110, "gurgle");
    at("office", 3, "16"); fx("office", 26, "type"); at("office", 30, "17"); fx("office", 42, "word", "全部正解！ 💯"); at("office", 54, "18"); at("office", 70, "19"); at("office", 86, "20"); at("office", 102, "21"); at("office", 116, "22"); fx("office", 126, "laugh"); at("office", 130, "23");
    at("riddle", 2, "24"); GATES.forEach((off, i) => { fx("riddle", off, "gate", i); if(i === 0) at("riddle", off + 1, "25"); if(i === 2) at("riddle", off + 1, "26"); if(i === 5) at("riddle", off + 1, "27"); if(i === 9) at("riddle", off + 1, "28"); });
    at("cake", 3, "29"); fx("cake", 40, "candle"); at("cake", 44, "30"); at("cake", 52, "31"); fx("cake", 60, "gurgle");
    at("dash", 40, "32"); fx("dash", 6, "word", "ダッシュ！"); fx("dash", 100, "door"); at("dash", 70, "33"); at("dash", 106, "34");
    at("bath", 3, "35"); at("bath", 20, "36"); fx("bath", 18, "throb"); at("bath", 38, "37");
    fx("gale", 0, "dome", "空へ とびだせ！"); fx("storm", 0, "dome", "よぞらへ！"); fx("finale", 0, "dome", "ぱぁーっ！");
    at("movie", 2, "61"); at("movie", 50, "62"); at("movie", 94, "63");
    at("storm", 3, "38"); fx("storm", 24, "thunder"); at("storm", 52, "39"); fx("storm", 66, "thunder"); fx("storm", 82, "reveal"); at("storm", 112, "40"); fx("storm", 108, "thunder"); at("storm", 140, "41"); fx("storm", 150, "thunder"); fx("storm", 176, "thunder"); fx("storm", 198, "sunrise");
    at("finale", 3, "42"); fx("finale", 4, "party"); at("finale", 36, "43"); at("finale", 58, "44"); fx("finale", 64, "party"); fx("finale", 78, "party");
    at("exit", 6, "45"); at("exit", 20, "46");
    E.push(...extraEvents(Z));
    return E.sort((a, b) => a.s - b.s);
}
function setEnv(R, k, dt){
    const E0 = ENV[k] || ENV.hall, tn = TINT[PAT] || TINT[0], E = Object.assign({}, E0, {fog: E0.fog.map((v, i) => Math.min(1, v * tn[i])), amb: E0.amb.map((v, i) => Math.min(1, v * (.5 + tn[i] * .5))), light: E0.light}), Zc = ZONES.yar_cur || (ZONES.yar_cur = JSON.parse(JSON.stringify(ENV.hall))), f = dt === null ? 1 : 1 - Math.exp(-dt * 1.6);
    if(!Zc.ambB) Zc.ambB = Zc.amb.slice();
    for(let i = 0; i < 3; i++) Zc.ambB[i] += (E.amb[i] - Zc.ambB[i]) * f;
    for(const key of ["fog", "light"]) for(let i = 0; i < 3; i++) Zc[key][i] += (E[key][i] - Zc[key][i]) * f;
    Zc.near += (E.near - Zc.near) * f; Zc.far += (E.far - Zc.far) * f;
    // たいまつ・ランプの ゆらぎ（やしきの なかだけ。そとは ゆらさない）
    const t = R.t || 0, indoor = {gate: 1, bed: 1, meal: 1, office: 1, riddle: 1, dash: 1, bath: .5, tummy: .4}[R.zone && R.zone.id] || 0, fl = 1 + indoor * (.09 * Math.sin(t * 17.3) + .06 * Math.sin(t * 29.1 + 1) + .04 * Math.sin(t * 53.7 + 2));
    for(let i = 0; i < 3; i++) Zc.amb[i] = Math.min(1, Zc.ambB[i] * fl);
}
const say = (g, R, id) => { const L = LINES[id]; if(L) speak(g, R, "yar_" + id, L[0], L[1], L[2], false, {keep: true}); };
const NAMES = {hiro: "ぼく", yuna: "ユウ", joe: "ジョー", baaya: "おかあさん", hakase: "おとうさん", obake: "たいりょくおばけ", gf: "ナビの お姉さん", gm: "ナビの お兄さん", bon: "ねつおに"};
let SAVE_OVR = null;

export const yarisugi = {
    build(K){ buildModels(K); buildMovieModels(K); buildExtraModels(K); const r = buildStage(K); DOLLS = r.DOLLS; window.__yarDbg = {DOLLS, tAt: (q) => { const S = ensure(), i = clamp(Math.floor(q), 0, S.N - 1); return START_WAIT + lerp(S.tm[i], S.tm[i + 1], clamp(q - i, 0, 1)); }, zones: () => ensure().Z, bossNow: (R) => bossPos(R, C()), total: () => ensure().N}; },
    init(g, R, a){
        PAT = window.__yarPat !== undefined ? window.__yarPat : (PAT + 1 + Math.floor(Math.random() * 2)) % 3; ensure(); R.t = 0; R.s = 0; R.v = 0; R.evi = 0; R.ev = events(); R.fired = {}; R.hud = {}; R.shake = 0; R.fin = 0; R.cap = null; R.zl = ""; R.temp = 36.5; R.spin = 0; R.gates = 0; R.merc = 0; R.word = null; R.beat = 0; R.thunder = -9; R.sun = 0; R.boss = null; R.zg = null; R.zgE = 0; R.jt = 0; R.jn = 0; R.jolt = null; R.fb = []; R.mascot = null; R.roll0 = R.dive = R.spinBoost = R.digT = R.ringT = R.beamT = undefined; R.beamDone = false; R.eye = null; R.cm = null; R.bl = null; R.blw = 0; R.bk = null;
        SAVE_OVR = {}; for(const k of Object.keys(NAMES)) SAVE_OVR[k] = WHO_OVR[k]; Object.assign(WHO_OVR, NAMES);
        R.A.env = "yar_cur"; R.A.music = "yarisugi"; g.lookYaw = 0; g.lookPitch = 0; setEnv(R, "hall", null);
        preloadVoices(Object.keys(LINES).map((k) => "yar_" + k));
        bodyOn("yarisugi", true); const r = root(); clearRoot(); const h = R.hud;
        h.big = el("div", "xbig", "", "top:20%;font-size:clamp(34px,10vw,92px);color:#ffe27a;text-shadow:0 3px 8px #000"); h.stat = el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(12px,2.6vw,17px);line-height:1.3"); h.bar = el("div", "xbar", "<i></i>", "top:6px");
        h.vig = el("div", "xvig", "", "position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 42%,var(--vc,#000) 128%)"); R.vig = 0; R.vigC = "#000";
        for(const e of [h.big, h.stat, h.bar, h.vig]) r.appendChild(e);
        dropInit(r, R);
        g.ui.toast("🎂 やりすぎアドベンチャー　ぼくの一番長い誕生日を まるごと たいけん！（約5分）　もよう：" + PAL[PAT].name, 4600);
    },
    update(g, R, dt, inp){
        const S = ensure(), Z = S.Z, t = R.t; R.rt = Math.max(0, t - START_WAIT);
        R.s = sAt(R.rt); R.v = t < START_WAIT ? 0 : vAt(R.s); R.frac = clamp(R.s / S.N, 0, 1); const zn = zoneAtS(R.s); R.zone = zn;
        setEnv(R, zn.id === "gate" && R.s > zn.s1 - 16 ? "mist" : (zn.env === "finale" && R.sun === 0 ? "finale" : zn.env), dt); R.shake = Math.max(0, R.shake - dt * 1.6);
        ZONES.yar_dark = ZONES.yar_cur; R.A.env = zn.id === "movie" ? "yar_dark" : "yar_cur";   // まっくら えいがかんは ふゆの いろを たさない（おなじ きりの ものを べつの なまえで）
        R.vig = Math.max(0, (R.vig || 0) - dt * 1.7); { const h = R.hud; if(h && h.vig){ const base = clamp((R.v - 9) / 10, 0, 1) * .3 + (R.armW || 0) * .12, a = Math.min(.92, Math.max(base, R.vig)); h.vig.style.opacity = a < .02 ? "0" : a.toFixed(2); if(R.vig > base) h.vig.style.setProperty("--vc", R.vigC || "#000"); else h.vig.style.setProperty("--vc", "#000"); } }   // がめんの ふちの くらさ／フラッシュ（たいかんG）
        if(zn.id !== R.zl){ R.zl = zn.id; if(t > 1) g.ui.toast("🕒 " + zn.clock + "　" + zn.name, 2600); }
        if(t < START_WAIT){ const b = Math.ceil(START_WAIT - t); if(R.cdb !== b){ R.cdb = b; if(b <= 3) g.sfx("clue"); } } else if(!R.cdgo){ R.cdgo = true; g.sfx("start"); }
        while(R.evi < R.ev.length){ const e = R.ev[R.evi]; const go = e.t !== undefined ? t >= e.t : (t >= START_WAIT && R.s >= e.s); if(!go) break; R.evi++; fire(g, R, e); }
        // たいおん（ひょうじ）：ゾーンの たいおんへ なめらかに
        R.temp += (zn.temp - R.temp) * clamp(dt * (zn.id === "bed" ? 3 : 1.2), 0, 1);
        // おんどけいの みずぎん
        { const z = Z.bed; R.merc = clamp((R.s - (z.s0 + 34)) / 28, 0, 1); }
        // ゾーンごとの ゆれ・うごき
        if(zn.id === "gale" || zn.id === "storm") speedLines(R, (1 - (R.zgE || 0) * .9) * clamp((R.v - 6) / 8, 0, 1) * .95, zn.id === "gale" ? "#ffffff" : "#c8c8ff"); else if(zn.id === "dash" || zn.id === "riddle" || zn.id === "tummy") speedLines(R, (1 - (R.zgE || 0) * .9) * clamp((R.v - 6) / 8, 0, 1) * 1, "#ffffff"); else speedLines(R, 0);
        if(zn.id === "tummy"){ const k = clamp(Math.min(1, (R.s - zn.s0) / 14, (zn.s1 - R.s) / 14), 0, 1); R.spin = Math.sin(t * .9) * .32 * k; } else R.spin += (0 - R.spin) * clamp(dt * 3, 0, 1);   // くるくる まわさない：ゆったり ゆらゆら（めが まわらない）
        if(zn.id === "gale") R.shake = Math.max(R.shake, .14 + Math.max(0, Math.sin(t * 1.3)) * .1);
        if(zn.id === "dash") R.shake = Math.max(R.shake, .22);
        if(zn.id === "storm") R.shake = Math.max(R.shake, .12);
        if(zn.id === "bath"){ heartbeat(R, dt, 74, 1, () => { R.shake = Math.max(R.shake, .5); R.beat = t; if(R.s > zn.s0 + 18) fxFlash(.18, "#ff3a3a"); }); }
        if(R.word && t > R.word.until) R.word = null;
        if(zn.id === "storm" && R.sun === 0 && t - R.thunder < .6) fxFlash(0, "#fff");
        // おわり
        if(!R.fin && R.s >= S.N - .8){
            R.fin = 1; R.finT = t; const bonus = 25 + R.gates * 2; g.sv.coins += bonus;
            g.ui.toast("🎂 おつかれさま！ さいあくで最高の誕生日！", 6000); g.sfx("cheer");
        }
        if(R.fin && t - R.finT > 3.4) g.endRide(true, true);
        try{ g.hooks.ride && g.hooks.ride({v: clamp(R.v / 15, 0, 1), music: clamp(.25 + R.v / 16, 0, 1)}); }catch(_e){}
        // ---- ガクッ！と くる ゆさぶり（はげしい ゾーンで ときどき。ぐるぐる回しは せず、かたむき・のめり・ひねり）----
        { const IN = {gale: 1, tummy: .8, riddle: .8, dash: 1, storm: 1, bath: .35, cake: .5}[zn.id] || 0;
          if(IN > 0 && t > START_WAIT + 2 && t - (R.jt || 0) > 2.4 + ((R.jn || 0) * 1.7) % 1.6){ R.jn = (R.jn || 0) + 1; R.jt = t; R.jolt = {t0: t, dir: R.jn % 2 ? 1 : -1, k: IN}; R.shake = Math.max(R.shake, .5 * IN); R.vig = Math.max(R.vig || 0, .4 * IN); R.vigC = "#000"; if(R.jn % 2) g.sfx("whoosh"); } }
        extraUpdate(g, R, dt, zn, C());
        smoothCam(R, dt, zn);
        capShow(R, g);   // 声の 1本道を すすめて 字幕を 出す（これが なくて、1本目いがいの せりふが 鳴らず 字幕も 出なかった：2026-12-19）
        updateHud(R);
    },
    camera(g, R){
        const S = ensure(), P = S.Cs.path, s = R.s, a = P.at(s), b = P.at(s + 2.6), c = P.at(s + 6), t = R.t, v = R.v, zn = R.zone || zoneAtS(s);
        // 向きは 道の 先を 見て 決める。終点の 手まえ 6m からは 最後の 向きを たもつ（先の 点が 同じ場所に なって 向きが 北へ とんだ：2026-12-30）
        const sd = Math.max(0, Math.min(s, P.total - 6)), da = sd === s ? a : P.at(sd), db = sd === s ? b : P.at(sd + 2.6), dc = sd === s ? c : P.at(sd + 6);
        const cm = R.cm || camTargets(zn, s);
        const yaw = Math.atan2(db[0] - da[0], db[2] - da[2]), yaw2 = Math.atan2(dc[0] - db[0], dc[2] - db[2]); let dy = yaw2 - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        let pit = Math.atan2(dc[1] - da[1], Math.hypot(dc[0] - da[0], dc[2] - da[2])) * .8;
        let sh = R.shake * .05 + clamp(v / 14, 0, 1) * .006, roll = clamp(dy * v * .45, -.45, .45) + Math.sin(t * 31) * sh * .02, fov = 72 + clamp(v / 12, 0, 1) * 24;
        const bedK = zn.id === "bed" ? clamp((s - (S.Z.bed.s0 + 36)) / 10, 0, 1) * clamp((S.Z.bed.s0 + 76 - s) / 10, 0, 1) : 0; pit += bedK * .42;
        roll += (Math.sin(t * 2.1) * .07 + Math.sin(t * 5.3) * .02) * cm.gale;
        roll += R.spin || 0;   // おなかの 中の ゆらゆら（ほかの ゾーンでは 0 へ もどる）
        { const k = Math.max(0, 1 - (t - R.beat) * 4) * cm.bath; pit += k * .05; fov -= k * 3; }
        pit += Math.sin(t * 9) * .02 * cm.dash; roll += Math.sin(t * 7) * .03 * cm.dash; fov += 10 * cm.dash;
        fov += 4 * cm.riddle;
        if(zn.id === "cake"){ const k = clamp((s - (S.Z.cake.s0 + 10)) / 40, 0, 1); pit += k * .12 * Math.sin(k * 3.14); }
        { roll += Math.sin(t * 1.7) * .05 * cm.storm; const k = Math.max(0, 1 - (t - R.thunder) * 3); sh += k * .05 * cm.storm; }
        const eye = [a[0] + Math.sin(t * 27) * sh, a[1] + 1.55 + Math.sin(t * 23 + 1) * sh + Math.abs(Math.sin(t * 8)) * .06 * cm.dash, a[2] + Math.cos(t * 29) * sh * .6];
        const xc = extraCam(R, zn, S, s, t); R.eye = eye; eye[1] += xc.lift;
        { const ar = clamp((t - START_WAIT) / 2, 0, 1) * cm.in;   // アームの ゆさぶり：かたむき・のめり・ふわっと
          xc.roll += (Math.sin(t * 1.9) * .2 + Math.sin(t * 3.3 + 1) * .09) * ar; xc.pit += (Math.sin(t * 1.4 + 2) * .07 + Math.sin(t * 2.7) * .03) * ar; eye[1] += Math.sin(t * 2.4) * .34 * ar; xc.yaw += Math.sin(t * 1.1 + .5) * .07 * ar;
          const j = R.jolt; if(j){ const u = t - j.t0; if(u < 1.3){ const e = Math.exp(-u * 3.4) * Math.sin(Math.min(u, .3) / .3 * Math.PI / 2); xc.pit -= .2 * e * j.k; xc.roll += j.dir * .26 * e * j.k; xc.yaw += j.dir * .14 * e * j.k; xc.fov += 9 * e * j.k; eye[1] -= .5 * e * j.k; } } } const arm = clamp(t / 3, 0, 1); eye[1] += Math.sin(t * .8) * .22 * arm; xc.roll += Math.sin(t * .55 + 1) * .05 * arm; xc.pit += Math.sin(t * .7) * .035 * arm;
        // ---- レールの ない アーム：のりものが へやの なかを じゆうに とびまわる（よこ・たて・みまわし・ボスを みる）----
        { const kf = clamp((t - START_WAIT) / 3, 0, 1) * clamp((S.N - 4 - s) / 14, 0, 1) * cm.kf, rt = [Math.cos(yaw), -Math.sin(yaw)];
          const wx = (1.5 * Math.sin(t * .42) + .55 * Math.sin(t * .97 + 1)) * kf, dw = (1.5 * .42 * Math.cos(t * .42) + .55 * .97 * Math.cos(t * .97 + 1)) * kf;
          eye[0] += rt[0] * wx; eye[2] += rt[1] * wx; eye[1] += (.45 + .55 * Math.sin(t * .38) + .25 * Math.sin(t * .83 + 2)) * kf;
          xc.yaw += Math.atan2(dw, Math.max(v, 4)) * 1.4 + Math.sin(t * .31 + .7) * .3 * kf; xc.pit += Math.sin(t * .5 + 1) * .09 * kf;
          // ねつおにの ほうを すこし 見る。向きと 上下の「くわえる ぶん」は 少しずつ かえる（見えた・見えなくなった しゅんかんに 1コマで とばないように）
          let ty = 0, tp = 0; const bp = (R.blw || 0) > .01 ? R.bl : null; if(bp){ const dx = bp.x - eye[0], dz = bp.z - eye[2], cy = yaw + xc.yaw; let rel = Math.atan2(dx, dz) - cy; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
            const w = R.blw * clamp((1.4 - Math.abs(rel)) / .5, 0, 1);
            if(w > 0){ ty = rel * .45 * w; const rp = Math.atan2(bp.y - eye[1], Math.hypot(dx, dz)) - (pit + xc.pit); tp = clamp(rp, -.4, .4) * .35 * w; } }
          const bk = R.bk || (R.bk = {t, y: 0, p: 0}), bdt = clamp(t - bk.t, 0, .1); if(bdt > 0){ const f = 1 - Math.exp(-bdt * 6); bk.y += (ty - bk.y) * f; bk.p += (tp - bk.p) * f; bk.t = t; }   // 同じ コマで 2回 よばれても 値は かわらない
          xc.yaw += bk.y; xc.pit += bk.p; }
        { const am = armMove(R, S, s, t, {pos, bossPos: (r) => (r.blw || 0) > .01 ? r.bl : null, bossW: R.blw || 0, lens: cm}), fw = [Math.sin(yaw), Math.cos(yaw)], rt = [Math.cos(yaw), -Math.sin(yaw)];   // アームの ふりまわし
          xc.yaw += am.yaw; xc.pit += am.pit; xc.roll += am.roll; xc.fov += am.fov; eye[1] += am.lift; eye[0] += -fw[0] * am.back + rt[0] * am.side; eye[2] += -fw[1] * am.back + rt[1] * am.side; R.armW = am.w;
          if(am.look){ const dx = am.look.x - eye[0], dz = am.look.z - eye[2]; let rel = Math.atan2(dx, dz) - yaw; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); const wl = am.look.w;   // オービット：ターゲットを ずっと みつづける
            xc.yaw += (rel - xc.yaw) * wl; xc.pit += (clamp(Math.atan2(am.look.y - eye[1], Math.hypot(dx, dz)) - pit, -.8, .8) - xc.pit) * wl; } }
        if(zn.id === "movie"){ const M = movieScreen(), kk = clamp((s - S.Z.movie.s0) / 8, 0, 1) * clamp((S.Z.storm.s0 - 2 - s) / 10, 0, 1), dx = M.x - eye[0], dz = M.z - eye[2]; let rel = Math.atan2(dx, dz) - (yaw + xc.yaw); rel = Math.atan2(Math.sin(rel), Math.cos(rel));
            xc.yaw += clamp(rel, -1.5, 1.5) * .95 * kk; xc.pit += clamp(Math.atan2(M.y0 + 8.7 - eye[1], Math.hypot(dx, dz)) - (pit + xc.pit), -.4, .4) * .8 * kk; }
        return {eye, yaw: yaw + g.lookYaw + bedK * .38 + xc.yaw, pitch: pit + g.lookPitch + xc.pit, roll: roll + xc.roll, fov: fov + xc.fov};
    },
    dyn(g, R, D){
        const S = ensure(), T = g.t, t = R.t, s = R.s, cam = yarisugi.camera(g, R).eye, Z = S.Z, zn = R.zone || zoneAtS(s);
        // じぶんの のりものの ぶひんは ひょうじしない（かべ・はしらの すりぬけ ぼうし）
        aheadDyn(g, R, D, (off) => { const s2 = s + off; if(s2 < 2 || s2 > S.N - 3) return null; const p = pos(s2, 0); return {x: p.x - Math.cos(p.yaw) * .52, y: p.y, z: p.z + Math.sin(p.yaw) * .52, yaw: p.yaw, pit: p.pit}; }, {model: "yr_pod", sc: .75, seats: [[-1.2, 0], [0, 0], [1.2, 0], [2.4, 0]]});
        // おんどけいの とう
        { const p = pos(Z.bed.s0 + 60, 5.7), ty = p.yaw - Math.PI / 2; if(Math.abs(s - Z.bed.s0 - 60) < 90){ D.push({m: "yr_therm", x: p.x, y: 0, z: p.z, yaw: ty}); D.push({m: "yr_merc", x: p.x, y: 1.4, z: p.z, yaw: ty, sx: 1, sy: .2 + R.merc * 15.0, sz: 1});
            if(R.merc > 0) for(let i = 0; i < 6; i++){ const u = (T * .7 + i / 6) % 1; D.push({s: "glow", x: p.x + Math.sin(i * 2.4 + T) * .9, y: 1.4 + R.merc * 15 * u, z: p.z + Math.cos(i * 2.4 + T) * .9, w: 1.1, h: 1.1, c: [1, .35, .2], a: .5 * R.merc}); } } }
        // うごく ひとびと
        for(const d of DOLLS){
            if(Math.abs(d.s - s) > 70) continue;
            let x = d.wx, z = d.wz, y = d.y, yaw = 0, sc = d.sc, rx = 0, face = d.face !== "none"; const ph = d.ph;
            switch(d.an){
                case "wave": y += Math.abs(Math.sin(T * 5 + ph)) * .06; break;
                case "hop": y += Math.max(0, Math.sin(T * 3.2 + ph)) * .45; break;
                case "dance": y += Math.abs(Math.sin(T * 3.6 + ph)) * .3; yaw = Math.sin(T * 3 + ph) * .5; break;
                case "float": y += 1.2 + Math.sin(T * 1.1 + ph) * .5; x += Math.sin(T * .5 + ph) * .6; break;
                case "shiver": x += Math.sin(T * 40 + ph) * .04; y += Math.abs(Math.sin(T * 30 + ph)) * .02; break;
                case "sway": rx = Math.sin(T * 2 + ph) * .12; face = false; yaw = d.ph; break;
                case "fall": { const u = ((T * .35 + ph) % 1); y = 9 - u * 9; yaw = T * 2 + ph; face = false; break; }
                case "none": face = false; yaw = d.lat < 0 ? Math.PI / 2 : -Math.PI / 2; if(d.m === "yr_door") yaw = zoneYawOf(d); break;
                default: break;
            }
            if(face) yaw += Math.atan2(cam[0] - x, cam[2] - z);
            D.push({m: d.m, x, y, z, yaw, rx, sx: sc, sy: sc, sz: sc});
        }
        fxDyn(g, R, D, T, cam, zn);
        extraDyn(g, R, D, T, cam, zn, C());
    },
    hud(R){ const z = R.zone; return (z ? z.clock + "　" + z.name : "やりすぎアドベンチャー") + (R.v ? "　" + Math.round(R.v * 3.6) + " km/h" : ""); },
    end(g, R, ok){ stopVoices(R); capHide(); try{ speedLines(R, 0); }catch(_e){} clearRoot(); bodyOn("yarisugi", false); if(SAVE_OVR){ for(const k of Object.keys(SAVE_OVR)){ if(SAVE_OVR[k] === undefined) delete WHO_OVR[k]; else WHO_OVR[k] = SAVE_OVR[k]; } SAVE_OVR = null; } }
};
const C = () => ({S: ensure(), pos, GATES});
function zoneYawOf(d){ return pos(d.s, 0).yaw + Math.PI; }

// ---- ふりつけの うごき ----
function word(R, text, sec){ R.word = {text, until: R.t + (sec || 2.2)}; }
function fire(g, R, e){
    const S = ensure(), Z = S.Z;
    if(e.k === "v") return say(g, R, e.id);
    if(extraFire(g, R, e, C())) return;
    if(e.k === "dome"){ fxFlash(.6, "#ffffff"); g.sfx("whoosh"); g.sfx("gale"); R.shake = Math.max(R.shake, .55); R.vig = .5; R.vigC = "#ffffff"; word(R, e.n, 2.2); confetti(R, ["✨", "⭐", "💫"], 22, "burst"); return; }
    if(e.k === "whistle"){ g.sfx("bell"); g.sfx("whoosh"); R.shake = Math.max(R.shake, .35); return; }
    if(e.k === "word"){ word(R, e.n, 2.4); g.sfx("sparkle"); return; }
    if(e.k === "rise"){ g.sfx("rumble"); R.shake = Math.max(R.shake, .3); return; }
    if(e.k === "burst"){ fxFlash(.9, "#ffd8c0"); g.sfx("crash"); g.sfx("whoosh"); R.shake = Math.max(R.shake, 1); confetti(R, ["🔥", "✨", "🌡️", "💥"], 36, "burst"); word(R, "ドッカーン！", 2); return; }
    if(e.k === "munch"){ g.sfx("pop"); confetti(R, ["😋", "✨", "🎉"], 26, "burst"); return; }
    if(e.k === "gust"){ g.sfx("whoosh"); R.shake = Math.max(R.shake, .6); waveWall(R, "#ffffff", true); return; }
    if(e.k === "gurgle"){ g.sfx("rumble"); R.shake = Math.max(R.shake, .5); confetti(R, ["💫", "🌀"], 14, "burst"); return; }
    if(e.k === "type"){ g.sfx("clue"); word(R, "カタカタカタ…", 2.6); return; }
    if(e.k === "laugh"){ g.sfx("cheer"); confetti(R, ["😂", "🤣", "✨"], 28, "burst"); return; }
    if(e.k === "gate"){ R.gates = e.n + 1; fxFlash(.35, ["#ff9ad0", "#9ae8ff", "#ffe27a"][e.n % 3]); g.sfx(e.n === 9 ? "gold" : "coin"); R.shake = Math.max(R.shake, .3); R.gateT = R.t; word(R, e.n === 9 ? "ぜんもん せいかい！" : "せいかい！ " + (e.n + 1) + "/10", 1.4); if(e.n === 9) confetti(R, ["🌟", "🎉", "💯", "✨"], 46, "burst"); return; }
    if(e.k === "candle"){ g.sfx("sparkle"); confetti(R, ["🕯️", "🎂", "✨"], 18, "burst"); return; }
    if(e.k === "door"){ fxFlash(.5, "#d8fff0"); g.sfx("whoosh"); R.shake = Math.max(R.shake, .6); word(R, "ふぅ…", 2.2); return; }
    if(e.k === "throb"){ g.sfx("rumble"); return; }
    if(e.k === "thunder"){ R.thunder = R.t; R.vig = .65; R.vigC = "#bcb0ff"; g.sfx("rumble"); fxFlash(.8, "#f4f0ff"); g.sfx("crash"); R.shake = Math.max(R.shake, .8); return; }
    if(e.k === "reveal"){ fxFlash(.9, "#fff6c8"); g.sfx("gold"); R.shake = Math.max(R.shake, .9); word(R, "ちえねつ！", 3); confetti(R, ["⚡", "🌡️", "✨"], 30, "burst"); return; }
    if(e.k === "sunrise"){ R.sun = 1; fxFlash(.9, "#fff0c0"); g.sfx("sparkle"); return; }
    if(e.k === "party"){ g.sfx("cheer"); confetti(R, ["🎉", "🎊", "⭐", "🎂"], 46, "burst"); return; }
}
// つぶつぶ・ひかり
function fxDyn(g, R, D, T, cam, zn){
    const S = ensure(), s = R.s, t = R.t, Z = S.Z;
    const glow = (x, y, z, w, c, a, k) => D.push({s: k || "glow", x, y, z, w, h: w, c, a});
    const around = (n, rad, h0, hr, spd, w, c, a, k, up) => { for(let i = 0; i < n; i++){ const u = (T * spd + i * .0371 * 7) % 1, an = i * 2.39; glow(cam[0] + Math.cos(an) * (2 + (i % 9) * rad / 9), cam[1] - h0 + (up ? u : 1 - u) * hr, cam[2] + Math.sin(an) * (2 + (i % 9) * rad / 9), w + (i % 3) * .08, c, a * Math.sin(u * 3.14), k); } };
    switch(zn.id){
        case "gate": if(R.s > zn.s1 - 22) around(34, 7, 1.6, 4.5, .06, 2.4, [.2, 1, .55], clamp((R.s - (zn.s1 - 22)) / 10, 0, 1) * .3, "glow", true); break;
        case "bed": around(18, 7, 1.5, 6, .18, .45, [1, .4, .2], .7, "glow", true); break;
        case "meal": around(14, 6, 1.4, 4, .1, .3, [1, .9, .6], .6, "star", true); break;
        case "gale": around(40, 9, 1.8, 4, .5, .45, [1, 1, 1], .8, "glow", false); around(14, 8, 1, 3, .35, .5, [1, .9, .5], .9, "star", false); break;
        case "tummy": around(26, 5, 1.8, 4, .2, .5, [1, .8, .9], .6, "glow", true); break;
        case "office": around(12, 8, 1.4, 5, .08, .35, [.7, .9, 1], .5, "star", true); break;
        case "riddle": around(30, 7, 1.5, 5, .12, .4, [.8, .6, 1], .8, "star", true);
            if(R.gateT !== undefined && t - R.gateT < 1.2){ const k = (t - R.gateT) / 1.2, p = pos(s + 4, 0); for(let i = 0; i < 14; i++){ const a = i / 14 * TAU; D.push({s: "star", x: p.x + Math.cos(a) * k * 6, y: p.y + 3 + Math.sin(a) * k * 5, z: p.z + Math.sin(a) * k * 1.2, w: .9, h: .9, c: [.4, 1, .7], a: 1 - k}); } } break;
        case "cake": around(16, 8, 1.5, 6, .1, .35, [1, .95, .7], .7, "star", true); break;
        case "dash": around(20, 6, 1.4, 3, .6, .35, [.8, 1, .95], .7, "glow", false); break;
        case "bath": around(24, 6, 1.6, 4, .12, .8, [1, 1, 1], .28, "glow", true); around(10, 5, 1.2, 3, .2, .3, [.7, .9, 1], .7, "star", true); break;
        case "storm": { around(46, 11, 2, 7, .3, .35, [1, 1, 1], .9, "glow", false);
            const k = t - R.thunder; if(R.sun === 0 && k >= 0 && k < .5){ const p = pos(s + 24, (R.thunder * 7 % 1 - .5) * 30); for(let q = 0; q < 12; q++) D.push({s: "star", x: p.x + Math.sin(q * 5.1) * (1 + q * .3), y: 40 - q * 3.2, z: p.z, w: 2.2, h: 2.2, c: [1, .95, .6], a: 1 - k * 2}); } break; }
        case "finale": case "exit": around(30, 10, 1.4, 8, .15, .4, [1, .85, .5], .8, "star", true);
            for(let b = 0; b < 4; b++){ const cyc = 3.6, u = ((T + b * .9) % cyc) / cyc, bi = Math.floor((T + b * .9) / cyc), r = ease(u) * 9, p = pos(Math.min(s + 30 + b * 8, S.N - 2), Math.sin(bi * 7.3 + b * 2.1) * 16), cc = [[1, .4, .6], [.4, .8, 1], [1, .85, .3], [.6, 1, .6]][(bi + b) % 4];
                for(let i = 0; i < 16; i++){ const a = i / 16 * TAU; D.push({s: "star", x: p.x + Math.cos(a) * r * .5, y: 18 + r * Math.sin(a) - u * u * 4 + b, z: p.z + Math.sin(a) * r * .5, w: .9 * (1 - u * .5), h: .9 * (1 - u * .5), c: cc, a: .95 * (1 - u * .7)}); } } break;
        case "movie": movieFilm(D, T, R); break;
        default: break;
    }
}
// ---- えいがかんの スクリーンに ながれる うちゅうの えいが（12びょうごとに 3まくを くりかえす）----
function movieFilm(D, T, R){
    const M = movieScreen(), cy = Math.cos(M.yaw), sy = Math.sin(M.yaw), act = (Math.floor(T / 12) + (PAT || 0)) % 3, k = (T % 12) / 12, d = -1.0, VC = 8.7;
    const sp = (u, v, w, c, a, kind, dd) => { if(Math.abs(u) > 15.6 || v < .3 || v > M.h - .3 || a <= 0) return; const q = dd === undefined ? d : dd; D.push({s: kind || "glow", x: M.x + cy * u + sy * q, y: M.y0 + v, z: M.z - sy * u + cy * q, w, h: w, c, a: Math.min(1, a)}); };
    for(let i = 0; i < 70; i++){ const an = i * 2.399, ph = (T * (act === 0 ? .3 : .16) + i / 70) % 1, r = ph * ph * 24; sp(Math.cos(an) * r * 1.2, VC + Math.sin(an) * r * .66, .3 + ph * 1.1, [.85, .92, 1], ph * 4, "star"); }   // ほしぼしが ながれる
    for(let i = 0; i < 5; i++) sp(Math.sin(T * .07 + i * 1.7) * 11, VC + Math.cos(T * .05 + i * 2.3) * 5, 9 + (i % 3) * 3, [[.5, .3, 1], [.2, .6, 1], [1, .3, .7], [.2, .9, .8], [.6, .4, 1]][i], .16);   // ほしぐも
    if(act === 0){ const u = -19 + k * 38, v = VC + Math.sin(k * 9.4) * 2.6 + 1;
        if(u > -17 && u < 17) D.push({m: "yr_rocket", x: M.x + cy * u + sy * -1.8, y: M.y0 + v, z: M.z - sy * u + cy * -1.8, yaw: M.yaw + Math.PI / 2, rx: Math.sin(k * 9.4) * .25, sx: 2.6, sy: 2.6, sz: 2.6});
        for(let j = 1; j < 9; j++) sp(u - 2.3 - j * 1.1, v + .5 + Math.sin(T * 9 + j) * .12, 2.4 - j * .2, [1, .6 + j * .04, .2], .7 - j * .07);
        sp(-9, 13.5, 3.2, [.95, .95, .85], .8); sp(-8.2, 13.9, 2.4, [.75, .75, .7], .5); }
    else if(act === 1){ const e = k * k * (3 - 2 * k), r = 1.8 + e * 5.6, pu = 5, pv = VC;
        sp(pu, pv, r * 2.4, [1, .55, .22], .95); sp(pu - r * .2, pv + r * .2, r * 1.5, [1, .78, .4], .6); sp(pu + r * .35, pv - r * .3, r * 1.1, [.8, .35, .15], .5);
        for(let i = 0; i < 30; i++){ const a = i / 30 * 6.283; sp(pu + Math.cos(a) * r * 1.9, pv + Math.sin(a) * r * .42 + Math.cos(a) * r * .25, .5 + r * .08, [.95, .88, .7], .8); }
        for(let m2 = 0; m2 < 2; m2++){ const a = T * (.7 + m2 * .4) + m2 * 3; sp(pu + Math.cos(a) * r * 2.6, pv + Math.sin(a) * r * .9, 1.3 + m2 * .7, [.8, .9, 1], .9); } }
    else { for(let c = 0; c < 2; c++){ const ph = (k * 2 + c * .5) % 1, hu = -17 + ph * 34 + c * 3, hv = 15 - ph * 12 - c * 2;
            for(let j = 0; j < 14; j++) sp(hu - j * .75, hv + j * .45, 2.2 - j * .13, [.7, .9, 1], .8 - j * .055);
            sp(hu, hv, 2.4, [1, 1, 1], 1); sp(hu, hv, 1.1, [1, 1, 1], 1, "star"); }
        sp(-8, 6, 5, [.3, 1, .7], .3 + Math.sin(T) * .08); sp(9, 12, 7, [.9, .3, 1], .28 + Math.sin(T * .8) * .08);
        { const u = 18 - k * 36, v = 4 + Math.sin(k * 6) * 1.2; if(u > -17 && u < 17) D.push({m: "yr_rocket", x: M.x + cy * u + sy * -1.8, y: M.y0 + v, z: M.z - sy * u + cy * -1.8, yaw: M.yaw - Math.PI / 2, sx: 1.3, sy: 1.3, sz: 1.3}); } }
}
function updateHud(R){
    const h = R.hud; if(!h.big) return; const S = ensure(), cd = R.t < START_WAIT ? Math.ceil(START_WAIT - R.t) : 0, w = R.word;
    setBig(h.big, cd > 0 && cd <= 3 ? String(cd) : (w ? w.text : (R.rt < 1 ? "出発！" : ""))); h.big.style.opacity = (cd > 0 && cd <= 3) || w || R.rt < 1 ? 1 : 0;
    const z = R.zone; h.stat.innerHTML = "<div class='sc'>" + Math.round(R.v * 3.6) + "<small> km/h</small></div><small>🌡️ " + R.temp.toFixed(1) + "℃　🕒 " + (z ? z.clock : "") + "</small>" + (z && z.id === "riddle" ? "<small>　🧩 " + R.gates + "/10</small>" : "");   /* 3ぎょうめに しない（スマホ よこで 「ボタン設定」に かさなった） */
    h.bar.firstChild.style.width = Math.round(R.s / S.N * 100) + "%";
}
