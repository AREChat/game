// ===== やりすぎアドベンチャー ついか：ボス「ねつおに」・ひのたま・ダイブ・うしろむき・レーザー・にじの アーチ・ぐるぐる たべもの ほか（2026-12-18）=====
//  ぜんぶ この ゲームの オリジナル。むし・とり・さかな・うさぎは ひとつも でない。
import {TAU, clamp, lerp, ease, rng} from "./df-xlib.js";
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const RAINBOW = ["#ff4a4a", "#ff9a3a", "#ffe03a", "#5adf6a", "#3aa8ff", "#6a5aff", "#c060ff"];

// ---------- モデル ----------
export function buildExtraModels(K){
    const {box, cyl, sph} = K.h, M = (n) => K.h.model(n).prims;
    { const P = M("yr_boss");   // ねつおに：まっかな おおきな ねつの モンスター（こわすぎない かお）
        sph(P, 0, 1.6, 0, 1.55, "#ff4a2a", 1.05, 12); sph(P, 0, 1.25, .95, 1.05, "#ffb070", .9, 9);
        for(const s of [-1, 1]){ cyl(P, s * .85, 2.95, 0, 0, .34, 1.1, "#fff2c0", 6); sph(P, s * .55, 2.1, 1.25, .42, "#ffffff", 1.1, 8); sph(P, s * .55, 2.08, 1.62, .2, "#2a1020", 1.1, 6); sph(P, s * .6, 2.16, 1.74, .07, "#ffffff", 1, 4);
            box(P, s * .55 - .38, 2.66, 1.3, .76, .14, .14, "#8a1a10", 0, 0, s * -.35); sph(P, s * 1.75, 1.5, .2, .55, "#ff4a2a", 1, 8); sph(P, s * 1.95, 1.1, .45, .4, "#ff6a3a", 1, 6); sph(P, s * .7, .1, .3, .6, "#d83a20", .6, 7); }
        box(P, -.6, 1.0, 1.42, 1.2, .4, .2, "#4a1010"); for(let k = 0; k < 4; k++) box(P, -.5 + k * .3, 1.28, 1.5, .16, .16, .1, "#ffffff");
        box(P, .35, .85, 1.5, .1, .1, 1.1, "#ffffff", 0, 0, 0); sph(P, .35, .85, 2.7, .16, "#ff2a2a", 1, 5);
        for(const [x, y, r, c] of [[0, 3.4, .55, "#ffd24a"], [-.5, 3.2, .42, "#ff9a2a"], [.5, 3.2, .42, "#ff9a2a"], [0, 3.8, .35, "#fff0a0"]]) sph(P, x, y, 0, r, c, 1.3, 6); }
    { const P = M("yr_netsu");   // ちいさな ねつ（かわいい マスコット。おひさまの ような ほっぺ）
        sph(P, 0, .7, 0, .62, "#ff8a6a", 1, 10); sph(P, 0, .6, .38, .38, "#ffd0b0", .9, 7);
        box(P, -.34, 1.18, -.05, .68, .24, .6, "#8ad0ff"); box(P, -.24, 1.4, -.05, .48, .16, .46, "#dff4ff");
        for(const s of [-1, 1]){ sph(P, s * .2, .86, .5, .12, "#ffffff", 1.1, 6); sph(P, s * .2, .86, .6, .065, "#2a1020", 1.1, 5); sph(P, s * .38, .62, .46, .08, "#ff5a7a", .8, 4); sph(P, s * .7, .6, 0, .16, "#ff8a6a", 1, 5); sph(P, s * .24, .06, .1, .2, "#ff6a4a", .6, 5); }
        box(P, -.1, .46, .62, .2, .04, .03, "#7a1a2a"); }
    { const P = M("yr_umbrella"); cyl(P, 0, 0, 0, .03, .03, 1.5, "#4a3a2a", 5); cyl(P, 0, 1.4, 0, 0, 1.1, .5, "#ff6a8a", 8); cyl(P, 0, 1.4, 0, .5, 1.1, .08, "#ffd24a", 8); }
    { const P = M("yr_hat"); cyl(P, 0, 0, 0, .5, .5, .4, "#3a4a8a", 8); cyl(P, 0, 0, 0, 1.0, 1.0, .07, "#3a4a8a", 10); box(P, -.5, .1, -.5, 1.0, .06, 1.0, "#ffd24a", 0, 0, 0); }
}

// ---------- ぶたい（うごかない ものを ついか）----------
export function buildExtraStage(K, L, C){
    const {box, cyl, sph} = K.h, GL = L.glow, S = L.solid, {pos, course, GATES} = C, Z = course().Z;
    const W = pos;
    const arch = (s, w, h, grow) => { const p0 = W(s, 0); for(let b = 0; b < 7; b++){ const r = w + b * .55, hh = h + b * .5, n = Math.round(Math.PI * r / 1.5); for(let i = 0; i <= n; i++){ const a = i / n * Math.PI, q = W(s, Math.cos(a) * r); sph(GL, q.x, hh * Math.sin(a), q.z, .42, RAINBOW[b], 1, 5); } } };
    // 7セグ ふうの ひかる すうじ（オフィス：100）
    const seg = {"0": "abcdef", "1": "bc"};
    const digit = (s, lat0, ch, col) => { const on = seg[ch], y0 = 5.2, w = 2.6, h = 2.6, t = .55;
        const bx = (lat, y, ww, hh) => { const q = W(s, lat); box(GL, q.x, y, q.z, ww, hh, .4, col, q.yaw); };
        if(on.includes("a")) bx(lat0, y0 + 2 * h, w, t); if(on.includes("g")) bx(lat0, y0 + h, w, t); if(on.includes("d")) bx(lat0, y0, w, t);
        if(on.includes("f")) bx(lat0 - w / 2, y0 + h, t, h + t); if(on.includes("b")) bx(lat0 + w / 2, y0 + h, t, h + t); if(on.includes("e")) bx(lat0 - w / 2, y0, t, h + t); if(on.includes("c")) bx(lat0 + w / 2, y0, t, h + t); };
    { const s = Z.office.s0 + 52; digit(s, -4.6, "1", "#ffe27a"); digit(s, 0, "0", "#ff9ad0"); digit(s, 4.6, "0", "#7ad8ff"); }
    // なぞなぞ：ぜんもん せいかいの にじ
    arch(Z.riddle.s0 + GATES[9] + 18, 6.2, 3.4);
    // フィナーレ：にじと はなびの アーチ
    for(const off of [14, 34, 54, 74]) arch(Z.finale.s0 + off, 9, 4 + (off % 3));
}

// ---------- ふりつけ（ついか）----------
export function extraEvents(Z){
    const E = [], at = (z, off, id) => E.push({s: Z[z].s0 + off, id, k: "v"}), fx = (z, off, k, n) => E.push({s: Z[z].s0 + off, k, n});
    fx("bed", 62, "bossIn"); at("bed", 64, "47"); at("bed", 80, "48");
    fx("gale", 2, "bossGale"); at("gale", 22, "49"); at("gale", 38, "50");
    for(const o of [26, 42, 58, 76, 94, 110, 126, 142, 160, 178, 194]) fx("gale", o, "fball");
    for(const o of [20, 100, 164]) fx("gale", o, "boostroll");
    fx("tummy", 2, "bossOff"); fx("tummy", 96, "spinfast"); at("tummy", 100, "51");
    fx("office", 47, "digits"); at("office", 46, "52");
    at("riddle", 300, "53");
    at("cake", 24, "54");
    fx("dash", 0, "dive"); at("dash", 0, "55");
    for(const o of [10, 30, 50]) fx("bath", o, "ring");
    fx("storm", 8, "bossStorm"); at("storm", 30, "56"); fx("storm", 76, "beam"); at("storm", 80, "57"); at("storm", 90, "58");
    for(const o of [14, 40, 56, 70, 120, 136, 156, 172, 188]) fx("storm", o, "fball");
    at("finale", 12, "60"); fx("finale", 34, "word", "36.5℃ へいねつ！"); at("finale", 76, "59");
    // ---- ふわっ！ ゼロＧの ふゆうかん（ながい ゆうえい）----
    const zg = (z, off, dur, word) => { fx(z, off, "zg", dur); if(word) fx(z, off + 2, "word", word); };
    zg("bed", 6, 4.5, "ふわぁ… ねつで ういてる…"); zg("meal", 30, 3.5); zg("gale", 104, 4.2, "ふわぁーっ！ 0G"); zg("gale", 170, 3.5);
    zg("tummy", 62, 4.2, "ぷかぷか… 0G"); zg("office", 84, 5, "ふわふわ 2000フィート"); zg("riddle", 150, 4, "うかんでる…！"); zg("cake", 64, 3.4, "てっぺんで ふわっ…");
    zg("bath", 28, 7, "ぷかぷか ふゆうかん"); zg("storm", 140, 4.5, "ふわぁーっ！"); zg("finale", 8, 9, "とんでる みたい…！"); zg("finale", 62, 6);
    return E;
}
// そのほかの ふりつけの はつどう（main の fire から）。 ついか分の とき true
export function extraFire(g, R, e, C){
    const k = e.k;
    if(k === "bossIn"){ R.boss = {mode: "rise", t0: R.t}; return true; }
    if(k === "bossGale"){ R.boss = {mode: "gale", t0: R.t}; g.sfx("rumble"); return true; }
    if(k === "bossStorm"){ R.boss = {mode: "storm", t0: R.t}; g.sfx("crash"); R.flashK = R.t; return true; }
    if(k === "bossOff"){ if(R.boss && R.boss.mode !== "dead") R.boss = {mode: "off", t0: R.t}; return true; }
    if(k === "fball"){ if(R.boss && (R.boss.mode === "gale" || R.boss.mode === "storm")){ const bp = bossPos(R, C); const sT = Math.min(R.s + Math.max(R.v, 2) * 1.15 + 4, C.S.N - 3); const lat = ((R.s * 7.31) % 1 - .5) * 6; R.fb = R.fb || []; R.fb.push({t0: R.t, from: {x: bp.x, y: bp.y, z: bp.z}, sT, lat, hit: false}); R.fbSfx = R.t; } return true; }
    if(k === "boostroll"){ R.roll0 = R.t; g.sfx("whoosh"); return true; }
    if(k === "spinfast"){ R.spinBoost = R.t; g.sfx("rumble"); return true; }
    if(k === "dive"){ R.dive = R.t; return true; }
    if(k === "zg"){ R.zg = {t0: R.t, dur: e.n || 4, s0: R.s}; g.sfx("sparkle"); g.sfx("whoosh"); return true; }
    if(k === "digits"){ R.digT = R.t; return true; }
    if(k === "ring"){ R.ringT = R.t; return true; }
    if(k === "beam"){ R.beamT = R.t; return true; }
    return false;
}
export function defeatBoss(R){ if(R.boss && R.boss.mode !== "dead" && R.boss.mode !== "off"){ R.boss = {mode: "dead", t0: R.t}; return true; } return false; }

// ---------- 毎フレーム（ひのたまの あたり・ぶんかつ）----------
export function extraUpdate(g, R, dt, zn, C){
    const t = R.t;
    if(R.zg){ const u = t - R.zg.t0; R.zgE = sstep(.35, 1.4, u) * (1 - sstep(R.zg.dur - .8, R.zg.dur + .4, u)); if(u > R.zg.dur + 1.8) R.zg = null; } else R.zgE = 0;
    if(R.fb) for(const f of R.fb){ if(!f.hit && t - f.t0 > 1.15){ f.hit = true; const q = C.pos(f.sT, f.lat); f.at = q; const d = R.eye ? Math.hypot(q.x - R.eye[0], q.z - R.eye[2]) : 99; if(d < 28){ R.shake = Math.max(R.shake, .45 + (28 - d) / 60); g.sfx("crash"); } } }
    if(R.fb && R.fb.length > 12) R.fb = R.fb.filter((f) => t - f.t0 < 3);
    if(R.beamT !== undefined && !R.beamDone && t - R.beamT > 1.0){ R.beamDone = true; if(defeatBoss(R)){ R.mascot = {t0: t}; } }
}
// ---------- カメラ（ついか）----------
export function extraCam(R, zn, S, s, t){
    const o = {yaw: 0, pit: 0, roll: 0, fov: 0, lift: 0};
    if(R.roll0 !== undefined){ const u = (t - R.roll0) / 3.6; if(u >= 0 && u <= 1){ o.roll += Math.sin(u * Math.PI * 2) * .6; o.fov += Math.sin(u * Math.PI) * 10; } }
    if(R.dive !== undefined){ const u = (t - R.dive) / 2.6; if(u >= 0 && u <= 1){ o.pit -= Math.sin(Math.min(1, u * 1.4) * Math.PI * .9) * .34; o.fov += Math.sin(u * Math.PI) * 24; o.lift += Math.sin(u * Math.PI) * .18; } }
    if(R.spinBoost !== undefined){ const u = (t - R.spinBoost) / 5; if(u >= 0 && u <= 1) o.fov += Math.sin(u * Math.PI) * 12; }
    if(zn.id === "storm"){ const off = s - S.Z.storm.s0, back = sstep(30, 38, off) * (1 - sstep(96, 104, off)); o.yaw += back * Math.PI; o.roll += Math.sin(back * Math.PI) * .45 * (back > 0 && back < 1 ? 1 : 0); o.fov += Math.sin(back * Math.PI) * 6; }
    // ふわっ：さいしょに ぎゅっと しずんで（G）、すっと ういて、ゆっくり ただよう
    o.lift += Math.sin(t * .85) * .16; o.roll += Math.sin(t * .6) * .04; o.pit += Math.sin(t * .7 + 1) * .03;
    if(R.zg){ const u = t - R.zg.t0, e = R.zgE || 0, sq = Math.sin(clamp(u / .6, 0, 1) * Math.PI) * (u < .7 ? 1 : 0);
        o.lift += e * (1.25 + .45 * Math.sin(u * 1.7)) - sq * .38; o.pit += e * (.11 * Math.sin(u * 2.1) - .05); o.roll += e * Math.sin(u * 1.4 + .5) * .24; o.yaw += e * Math.sin(u * 1.1) * .2; o.fov += e * 13 - sq * 3; }
    return o;
}

// ---------- ボスの いち ----------
export function bossPos(R, C){
    const b = R.boss; if(!b || b.mode === "off") return null;
    const S = C.S, s = R.s, t = R.t, u = t - b.t0, Z = S.Z;
    if(b.mode === "rise"){ const p = C.pos(Z.bed.s0 + 60, 4.6), k = ease(clamp(u / 3.2, 0, 1)); const q = C.pos(Math.max(s + 24, Z.bed.s0 + 62), 3); return {x: lerp(p.x, q.x, k), y: lerp(1, 2.4, k) + sstep(8, 11, u) * 2, z: lerp(p.z, q.z, k), sc: lerp(1.2, 2.1, k) * (1 - sstep(9, 11, u)), roar: u < 3.2}; }
    if(b.mode === "gale"){ const q = C.pos(s + 14 + Math.sin(t * .8) * 3, -15 + Math.sin(t * 1.1) * 3), k = ease(clamp(u / 2.4, 0, 1)); return {x: q.x, y: lerp(30, 10, k) + Math.sin(t * 1.7) * 1.2, z: q.z, sc: 3.4, roar: false}; }
    if(b.mode === "storm"){ const off = s - Z.storm.s0, back = sstep(30, 38, off) * (1 - sstep(96, 104, off)); const sb = lerp(s + 56, s - 36, back), lat = Math.sin(t * .7) * 6, q = C.pos(Math.max(2, sb), lat), k = ease(clamp(u / 2.4, 0, 1)); const pass = Math.sin(back * Math.PI) * 12; return {x: q.x, y: lerp(34, 12, k) - back * 3 + pass * .5 + Math.sin(t * 1.3) * 1.4, z: q.z, sc: lerp(3.4, 3.8, 1 - back), roar: false}; }
    if(b.mode === "dead"){ const k = clamp(u / 1.4, 0, 1); const hold = bossPos({...R, boss: {mode: "storm", t0: R.boss.t0}}, C); if(!hold) return null; return {x: hold.x, y: hold.y + k * 10, z: hold.z, sc: hold.sc * (1 - k), roar: false, spin: k * 12}; }
    return null;
}

// ---------- うごく もの ----------
export function extraDyn(g, R, D, T, cam, zn, C){
    const S = C.S, s = R.s, t = R.t, Z = S.Z, pos = C.pos, GATES = C.GATES;
    const glow = (x, y, z, w, c, a, k) => D.push({s: k || "glow", x, y, z, w, h: w, c, a});
    // ボス
    const bp = bossPos(R, C);
    if(bp && bp.sc > .05){
        const face = Math.atan2(cam[0] - bp.x, cam[2] - bp.z) + (bp.spin || 0), wob = Math.sin(T * 5) * .04;
        D.push({m: "yr_boss", x: bp.x, y: bp.y, z: bp.z, yaw: face, rx: wob, sx: bp.sc, sy: bp.sc * (1 + Math.sin(T * 6) * .03), sz: bp.sc});
        glow(bp.x, bp.y + 1.6 * bp.sc, bp.z, 5.4 * bp.sc, [1, .35, .15], .35 + Math.sin(T * 9) * .08);
        for(let i = 0; i < 7; i++){ const u = (T * 1.3 + i / 7) % 1, a = i * 2.4 + T; glow(bp.x + Math.cos(a) * bp.sc * .8, bp.y + (3.2 + u * 3) * bp.sc * .8, bp.z + Math.sin(a) * bp.sc * .5, (1.3 - u) * bp.sc * .5, [1, .75, .2], .8 * (1 - u)); }
        if(bp.roar){ for(let i = 0; i < 14; i++){ const a = i / 14 * TAU + T; D.push({s: "star", x: bp.x + Math.cos(a) * bp.sc * 2.4, y: bp.y + 1.6 * bp.sc + Math.sin(a) * bp.sc * 2, z: bp.z, w: 1.2, h: 1.2, c: [1, .6, .2], a: .8}); } }
    }
    // ひのたま
    if(R.fb) for(const f of R.fb){ const age = t - f.t0; if(age < 0) continue; if(age <= 1.15){ const k = age / 1.15, tg = pos(f.sT, f.lat), x = lerp(f.from.x, tg.x, k), z = lerp(f.from.z, tg.z, k), y = lerp(f.from.y, tg.y + .6, k) + Math.sin(k * Math.PI) * 4;
            glow(x, y, z, 3.2, [1, .45, .1], .95); glow(x, y, z, 1.5, [1, .95, .6], 1);
            for(let i = 1; i < 7; i++){ const kk = Math.max(0, k - i * .04); glow(lerp(f.from.x, tg.x, kk), lerp(f.from.y, tg.y + .6, kk) + Math.sin(kk * Math.PI) * 4, lerp(f.from.z, tg.z, kk), 2.4 - i * .3, [1, .4 + i * .05, .1], .6 - i * .08); } }
        else if(f.at && age < 2.0){ const k = (age - 1.15) / .85; glow(f.at.x, f.at.y + 1, f.at.z, 2 + k * 9, [1, .6, .2], .9 * (1 - k)); for(let i = 0; i < 10; i++){ const a = i / 10 * TAU; D.push({s: "star", x: f.at.x + Math.cos(a) * k * 7, y: f.at.y + 1 + k * 3 + Math.sin(k * 3 + i) * 1.4, z: f.at.z + Math.sin(a) * k * 7, w: .9, h: .9, c: [1, .85, .3], a: 1 - k}); } } }
    // ちえねつビーム
    if(R.beamT !== undefined && bp && t - R.beamT < 1.6 && t - R.beamT >= 0){ const k = Math.min(1, (t - R.beamT) / .35); for(let i = 0; i <= 34; i++){ const u = i / 34 * k; glow(lerp(cam[0], bp.x, u), lerp(cam[1] - .3, bp.y + 2, u), lerp(cam[2], bp.z, u), 1.6 + Math.sin(T * 40 + i) * .5, [1, .95, .5], .9); } }
    // ミニ ねつ（ボスを たおした あとの マスコット）
    if(R.mascot){ const m = R.mascot, u = t - m.t0, q = pos(Math.min(s + 9 + Math.sin(u) * 1.5, S.N - 3), 3.6 + Math.sin(u * 1.3)), y = q.y + 2.4 + Math.sin(u * 2.4) * .4 + (zn.id === "finale" ? 0 : 1.2); D.push({m: "yr_netsu", x: q.x, y, z: q.z, yaw: Math.atan2(cam[0] - q.x, cam[2] - q.z), sx: 1.8, sy: 1.8, sz: 1.8}); glow(q.x, y + 1, q.z, 3, [1, .7, .4], .35); }
    // ふわっ：ものや あわが ふわふわ うく
    if(R.zg){ const u = t - R.zg.t0, e = clamp(R.zgE + (u < 4 ? .0 : 0), 0, 1), fade = 1 - sstep(R.zg.dur, R.zg.dur + 1.8, u), MODELS = ["yr_balloonB", "yr_balloonY", "yr_key", "yr_balloon", "yr_hat", "yr_umbrella"];
        const dist = Math.max(R.v, 3) * R.zg.dur;
        for(let i = 0; i < 16; i++){ const ss = Math.min(R.zg.s0 + 3 + (i / 16) * dist * 1.15, S.N - 3), lat = Math.sin(i * 2.3) * (2.6 + (i % 3) * 1.4) + (i % 2 ? 1 : -1) * 1.4, q = pos(ss, lat), rise = Math.max(0, u) * (.55 + (i % 4) * .15);
            D.push({m: MODELS[i % MODELS.length], x: q.x, y: q.y + .5 + rise + Math.sin(T * 1.1 + i) * .3 + 1.2 * e, z: q.z, yaw: T * .7 + i, rx: Math.sin(T * .9 + i) * .8, sx: 1.2, sy: 1.2, sz: 1.2}); }
        const pal = [[.8, .95, 1], [1, .85, .95], [.9, 1, .85], [1, 1, .8]];
        for(let i = 0; i < 26; i++){ const a = i * 2.399 + T * .15, rr = 2 + (i % 5) * 1.1 + Math.sin(T * .6 + i) * .6, ph = (T * .18 + i * .137) % 1; glow(cam[0] + Math.cos(a) * rr * .9 + Math.sin(R.yawN || 0) * 0, cam[1] - 1.4 + ph * 6.5, cam[2] + Math.sin(a) * rr * .9, .7 + (i % 3) * .4, pal[i % 4], .55 * Math.min(1, fade) * Math.min(1, Math.sin(ph * Math.PI) * 2)); }
        for(let i = 0; i < 10; i++){ const a = i * 1.7 + T * .3, ph = (T * .25 + i * .31) % 1; D.push({s: "star", x: cam[0] + Math.cos(a) * (3 + i % 3), y: cam[1] + Math.sin(T + i) * 1.2 + ph * 2, z: cam[2] + Math.sin(a) * (3 + i % 3), w: .9, h: .9, c: [1, .95, .6], a: .8 * fade}); } }
    switch(zn.id){
        case "bed": { for(let k = 0; k < 10; k++){ const ss = Z.bed.s0 + 6 + k * 9; if(Math.abs(ss - s) > 60) continue; for(const sd of [-1, 1]){ const q = pos(ss, sd * 8.3); for(let i = 0; i < 5; i++){ const u = (T * 1.6 + i * .2 + k * .13) % 1; glow(q.x + Math.sin(T * 5 + i + k) * .25, q.y + .4 + u * 5, q.z, (1 - u) * 1.8 + .3, [1, .35 + u * .5, .1], .7 * (1 - u * .6)); } } } break; }
        case "gale": { for(let i = 0; i < 12; i++){ const u = (T * .22 + i / 12) % 1, side = i % 2 ? 1 : -1, ss = s + 8 + u * 60, q = pos(ss, side * (14 - u * 26)); D.push({m: i % 3 === 0 ? "yr_hat" : "yr_umbrella", x: q.x, y: q.y + 3 + Math.sin(u * 9 + i) * 2.4 + u * 3, z: q.z, yaw: T * 3 + i, rx: T * 2 + i, sx: 1.4, sy: 1.4, sz: 1.4}); } break; }
        case "tummy": { const base = pos(s + 8, 0); for(let i = 0; i < 8; i++){ const a = T * (R.spinBoost !== undefined && t - R.spinBoost < 5 ? 1.6 : .9) + i / 8 * TAU, r = 3.1; const side = Math.cos(a) * r, h = 2.4 + Math.sin(a) * r * .8, q = pos(s + 8, side); D.push({m: ["yr_balloon", "yr_balloonB", "yr_balloonY", "yr_hat"][i % 4], x: q.x, y: q.y + h, z: q.z, yaw: T * 2 + i, rx: T + i, sx: 1.0, sy: 1.0, sz: 1.0}); glow(q.x, q.y + h, q.z, 1.8, [1, .8, .9], .3); } break; }
        case "office": { for(let i = 0; i < 44; i++){ const ss = Z.office.s0 + 70 + (i >> 2) * 2.2 + 1, lat = [-3.2, -1.7, 1.7, 3.2][i & 3]; if(Math.abs(ss - s) > 50) continue; const q = pos(ss, lat), a = .5 + .5 * Math.sin(T * 6 - (i >> 2) * .9); glow(q.x, q.y + .5, q.z, .9 + a * .5, [.5 + a * .5, .8, 1], .3 + a * .7); }
            if(R.digT !== undefined && t - R.digT < 2){ const q = pos(Z.office.s0 + 52, 0), k = (t - R.digT) / 2; for(let i = 0; i < 24; i++){ const a = i / 24 * TAU; D.push({s: "star", x: q.x + Math.cos(a) * k * 9, y: q.y + 8 + Math.sin(a) * k * 6, z: q.z, w: 1.2, h: 1.2, c: [1, .9, .4], a: 1 - k}); } } break; }
        case "riddle": { const z = Z.riddle; for(let k = 0; k < 9; k++){ const ss = z.s0 + GATES[k] + 14; if(Math.abs(ss - s) > 70) continue; const q = pos(ss, 0), th = T * 1.5 + k * 1.3, c = RAINBOW[k % 7]; const col = [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255];
                for(let i = -7; i <= 7; i++){ const lat = Math.cos(th) * i * .95, h = 3 + Math.sin(th) * i * .35; const p2 = pos(ss, lat); glow(p2.x, p2.y + h + 1, p2.z, .6, col, .8); } }
            if(R.ringT !== undefined) {} break; }
        case "bath": { if(R.ringT !== undefined && t - R.ringT < 1.4){ const k = (t - R.ringT) / 1.4, q = pos(s + 2, 0); for(let i = 0; i < 20; i++){ const a = i / 20 * TAU; D.push({s: "glow", x: q.x + Math.cos(a) * (1 + k * 12), y: q.y + 3 + Math.sin(a) * (1 + k * 6), z: q.z, w: 1.4, h: 1.4, c: [1, .3, .3], a: .8 * (1 - k)}); } } break; }
        case "finale": case "exit": { for(const side of [-1, 1]) for(let i = 0; i < 26; i++){ const u = (T * .8 + i / 26) % 1, q = pos(Math.min(s + 12, S.N - 2), side * (7 + u * 5)); glow(q.x, q.y + 15 * u * (1 - u) * 2.2, q.z, .7 + (1 - u) * .5, [1, .85, .35], .9 * (1 - u * .5)); }
            for(let b = 0; b < 4; b++){ const ss = Math.min(s + 22, S.N - 2), side = b < 2 ? -1 : 1, q = pos(ss, side * (11 + (b % 2) * 3)), th = Math.sin(T * .8 + b) * .5 * side; for(let i = 0; i < 14; i++){ const h = i * 2.2; glow(q.x + Math.sin(th) * h * .5, q.y + h, q.z, 1.1 + i * .05, [.8, .9, 1], .22); } } break; }
        case "dash": { if(R.dive !== undefined && t - R.dive < 2.6){ const k = (t - R.dive) / 2.6; for(let i = 0; i < 16; i++){ const a = i / 16 * TAU; D.push({s: "star", x: cam[0] + Math.cos(a) * (6 + k * 8), y: cam[1] + Math.sin(a) * (4 + k * 6) - k * 4, z: cam[2], w: 1, h: 1, c: [.8, 1, .95], a: .8 * (1 - k)}); } } break; }
        default: break;
    }
}
