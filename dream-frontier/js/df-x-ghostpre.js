// ===== ゴースト・ギャラリー「まえぶたい」（2026-12-05）=====
//  まるい エレベーターの へやに みんなで はいる → とびらが しまり、 エレベーターが ひとりでに ちかへ おりていく。
//  えの おばけたちが めを さます… あかりが きえて… とびらが ひらき、 ガイドの モコが おじぎ。 そのまま のりものへ。
//  きせつ（ハロウィン 9/1〜10/31／ふつう／クリスマス 11/1〜12/25）で へやの かざり・声が かわる。 声は df-voice.js の 1本道（Kokoro）。 いやな いきものは ひとつも でない。
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn, TICKET_COST, yen} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlashSoft, fxBoom, voiceState} from "./df-voice.js";
import {ZONES} from "./df-data.js";
import {TL} from "./df-x-thrill-lines.js";
import {ghostSeason, SEASONS, applySeason} from "./df-ghost.js";
import {festPer, FEST} from "./df-x-season-fest.js";
import {ghostTour, tunnelPieces, tourPreview, DEPD, TUN, GT0} from "./df-x-ghostour.js";
import {QS_LINES} from "./df-qth-lines.js";
const sn = Math.sin, cs = Math.cos, PI = Math.PI;
export const GP = [5200, 0, 5200];                 // ぶたいの ばしょ（とおい ところ）
const RAD = 4.6;                                    // へやの はんけい
//  2026-12-21：まちれつの あとの プレーショーを なくし、せりふを エレベーターに うつした（qs_ghost_2〜7）。 エレベーターを ゆっくり ながく おりる
export const SEQ = {
    normal: ["gh_00", "gh_01", "qs_ghost_2", "gh_02", "qs_ghost_3", "gh_03", "qs_ghost_4", "gh_04", "qs_ghost_5", "qs_ghost_6", "qs_ghost_7", "gh_05", "gh_06", "gh_08", "gh_09", "gh_07"],
    halloween: ["gh_00", "gh_H0", "gh_01", "qs_ghost_2", "gh_02", "qs_ghost_3", "gh_03", "gh_H1", "qs_ghost_4", "gh_04", "qs_ghost_5", "qs_ghost_6", "qs_ghost_7", "gh_05", "gh_06", "gh_08", "gh_09", "gh_07"],
    christmas: ["gh_00", "gh_C0", "gh_01", "qs_ghost_2", "gh_02", "qs_ghost_3", "gh_03", "gh_C1", "qs_ghost_4", "gh_04", "qs_ghost_5", "qs_ghost_6", "qs_ghost_7", "gh_05", "gh_06", "gh_08", "gh_09", "gh_07"]
};
const LINE = (k) => { const m = /^qs_ghost_(\d)$/.exec(k); if(m){ const l = QS_LINES.ghost.lines[+m[1] - 1]; return [l[2], l[3], l[4]]; } return TL[k] || ["ghost", "", 3]; };
const laneIdle = () => { const v = voiceState(); return !v.cur && v.queued.length === 0; };
const rs = (s) => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const glow = (D, x, y, z, w, c, a, h) => D.push({s: "glow", x, y, z, w, h: h || w, c, a});
const GH = (n) => "gh_" + n;
const inEnt = (a) => Math.abs(((a - 1.5 * PI) % TAU + TAU + PI) % TAU - PI) < .62;   // 入口から まんなかへ あるく みちの 上（かざりを おかない）
// ---- とびらの さき：のりば → ゴーストカーに のりこむ → しゅっぱつ（2026-12-21）----
//  gh_06（とうちゃく）から の じかん：とびらが ひらく → あるく（W0〜）→ のりこむ → バーが おりる（BAR0）→ しゅっぱーつ（gh_07）→ トンネルへ
export const ENT = 5.6;   // 入口の とびらから エレベーターの まんなかまで あるく じかん（2026-12-21：まちれつの とびらから 瞬間移動しない）
const W0 = 2.6, WD = 7.6, STP = 1.7, BAR0 = 12.4, DEP = 7.0, EYE = 1.42;
const gate = (R, k) => { if(k === "gh_01") return ENT + .2; const s6 = R.st.gh_06; if(s6 === undefined) return 0; return k === "gh_09" ? s6 + 11.7 : k === "gh_07" ? s6 + BAR0 + 1.5 : 0; };
export const STN = {tx: 2.7, car: 5.2, gap: 3.5, hw: 9, len: 34, H: 5.4, arch: 20};   // せんろの よこいち（へやの まんなかから）・じぶんの くるまの ばしょ（とびらから）・くるまの あいだ・ホールの はば・ながさ・たかさ・トンネルの いりぐち
const sstep = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));
// 2026-12-25：まえぶたいの せかい ぜんたいを、 ツアーの トンネルに ぴったり 重ねて 置く（切りかえで カメラが 別の 場所へ 移らない）。
//  まえぶたいは +z むき、 ツアーは +x むき なので、 90ど まわして うつす（トンネルの 入口どうしが 重なる）。 待ち列の そとの 部屋（ghostRoomDyn）は そのまま。
export function preToTour(x, z){ return [GT0[0] - TUN + (z - (GP[2] + RAD + STN.arch)), GT0[1] - (x - (GP[0] + STN.tx))]; }
const turnD = (o) => { const p = preToTour(o.x, o.z); o.x = p[0]; o.z = p[1]; if(o.m !== undefined) o.yaw = (o.yaw || 0) + PI / 2; return o; };
const turnCam = (c) => { const p = preToTour(c.eye[0], c.eye[2]); c.eye = [p[0], c.eye[1], p[1]]; c.yaw += PI / 2; return c; };
// はいる：まちれつの とびらの さきの 通路 → エレベーターの いりぐち（-x がわ）→ まんなか（とびらの ほうへ むきなおる）
export function enterPose(T){
    const [X, , Z] = GP, u = ease(clamp(T / ENT, 0, 1)), x0 = X - RAD - 6.5;
    return [lerp(x0, X, u), 1.6 + .03 * sn(T * 6.5) * (u < 1 ? 1 : 0), Z, PI / 2 * (1 - sstep(.6, 1, u)), 0];
}
// カメラ：へやの まんなか → とびら → のりばを あるく → くるまの よこ → のりこむ → しゅっぱつ。 かえす：[x, y, z, yaw, pitch]
export function boardPose(R, P){
    const [X, , Z] = GP, z0 = Z + RAD, tx = X + STN.tx, depD = DEPD * Math.pow(P.dep, 2), cz = z0 + STN.car + depD;
    if(P.dep > 0 || P.bar > 0 || P.step2 >= 1) return [tx, EYE + .015 * sn(R.t * 7) * P.dep, cz, 0, -.5 * sn(Math.PI * clamp(P.bar * 1.0, 0, 1)) * (1 - P.dep), cz];
    if(P.step2 > 0){ const u = ease(P.step2); return [lerp(X + 1.35, tx, u), lerp(1.6, EYE, u) - .1 * sn(u * PI), lerp(z0 + 4.95, cz, u), lerp(1.43, 0, u), lerp(0, -.08, sn(u * PI)), cz]; }
    // あるく：A（へや）→ B（とびら）→ C → D（くるまの よこ）
    const A = [X, Z], B = [X, z0 + 1.6], C = [X + .55, z0 + 3.7], D = [X + 1.35, z0 + 4.95], d1 = Math.hypot(B[0] - A[0], B[1] - A[1]), d2 = Math.hypot(C[0] - B[0], C[1] - B[1]), d3 = Math.hypot(D[0] - C[0], D[1] - C[1]), tot = d1 + d2 + d3, w = ease(P.walk), dist = w * tot;
    let x, z, yaw = 0;
    if(dist < d1){ x = A[0]; z = lerp(A[1], B[1], dist / d1); }
    else if(dist < d1 + d2){ const u = (dist - d1) / d2; x = lerp(B[0], C[0], u); z = lerp(B[1], C[1], u); yaw = .45 * sstep(0, 1, u); }
    else { const u = (dist - d1 - d2) / d3; x = lerp(C[0], D[0], u); z = lerp(C[1], D[1], u); yaw = lerp(.45, 1.43, sstep(0, 1, u)); }
    return [x, 1.6 + .03 * sn(R.t * 6.5) * (P.walk > 0 && P.walk < 1 ? 1 : 0), z, yaw, .0, cz];
}

// 待ち列の ホールの そとに おなじ エレベーターの へやを えがく（とびらの さきを あるいて そのまま はいる：2026-12-21）
export const GQ = {off: 42.9, start: 31.3};   // ホールの ひがしの かべから へやの まんなかまで（x）
export function ghostRoomDyn(g, D, org, sea){
    const R = {sea, th: themeOf({sea}), st: {}, F: {}, pre: {stretch: 0, dark: 0, door: 0, walk: 0, step2: 0, bar: 0, dep: 0}};
    preDyn(g, R, D, Object.assign([org[0], 0, org[2]], {open: 1}));
}
export function ghostRoomZone(sea){ const th = themeOf({sea}); return {fog: th.fog.slice(), near: 9, far: 34, amb: th.amb.slice(), light: [.2, .7, .2]}; }
function themeOf(R){
    const sea = R.sea, S = SEASONS[sea];
    return sea === "halloween" ? {c1: [1, .55, .15], c2: [.75, .4, 1], fog: [.09, .04, .11], amb: [.42, .32, .44], wall: "gh_slab", name: "ハロウィン"} :
           sea === "christmas" ? {c1: [1, .3, .3], c2: [.3, 1, .5], fog: [.04, .07, .13], amb: [.34, .38, .52], wall: "gh_slab", name: "クリスマス"} :
           {c1: [1, .8, .4], c2: [.5, 1, .85], fog: [.07, .05, .12], amb: [.36, .32, .46], wall: "gh_slab", name: S.jp};
}

export const ghostPre = {
    init(g, R, a){
        R.sea = ghostSeason(g); R.th = themeOf(R); if(g._qGhostIn){ g._qGhostIn = false; R.t = ENT; }   /* 待ち列から ずっと あるいて きた：へやの まんなかから はじまる */ R.seq = SEQ[R.sea].slice(); R.intro = g._qIntro === "ghost"; g._qIntro = null; if(R.intro) R.seq = R.seq.filter((k) => k !== "gh_00");   /* 2026-12-21：ホールの ショーで モコが あいさつ ずみなら、エレベーターでは くりかえさない */ R.si = 0; R.st = {}; R.tl = 0; R.preshow = true; R.F = {}; R.pre = {step: 0, dark: 0, door: 0, stretch: 0, walk: 0, step2: 0, bar: 0, dep: 0, season: R.sea};
        ZONES.gh_pre = {fog: R.th.fog.slice(), near: 9, far: 34, amb: R.th.amb.slice(), light: [.2, .7, -.2]};   /* せかいを まわした ぶん、 光の むきも まわす */
        applySeason(g, ZONES);
        R.A = {env: "gh_pre", xm: true, pre: true}; R.xmEnd = false;
        stopVoices(R); preloadVoices(R.seq);
        bodyOn("ghostpre", true); const r = root(); clearRoot();
        R.h = {top: el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(11px,min(2.6vw,3.8vh),17px)"), hint: el("div", "xh xhint", "", "left:10px;bottom:46px;font-size:clamp(10px,2.4vw,14px);max-width:calc(100vw - 20px)"), fl: el("div", "xh", "", "right:12px;top:94px;font-size:clamp(12px,3vw,20px);text-align:right")};
        R.h.skip = el("div", "xbtn xsk", "⏩ プレーショーをスキップ（🎫" + g.skipTag() + "）", "right:12px;top:136px;width:auto;padding:6px 14px;font-size:clamp(13px,2.8vw,17px);height:auto");
        { const tk = () => { if(!R.skipReq && g.useTicket(() => R.preshow && !R.xmEnd && !R.skipReq)) R.skipReq = true; }; R.h.skip.addEventListener("click", tk); R.h.skip.addEventListener("touchstart", (e) => { tk(); e.preventDefault(); }, {passive: false}); }
        r.appendChild(R.h.top); r.appendChild(R.h.hint); r.appendChild(R.h.fl); r.appendChild(R.h.skip);
        const blk = document.createElement("div"); blk.style.cssText = "position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:3"; r.appendChild(blk); R.h.blk = blk;
        const vg = document.createElement("div"); vg.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse 70% 80% at 50% 52%,rgba(0,0,0,0) 50%,rgba(10,0,20,.6) 100%)"; r.appendChild(vg);
        g.lookYaw = 0; g.lookPitch = 0;
        g.ui.toast(SEASONS[R.sea].ic + " " + (R.sea === "normal" ? "ゴースト・ギャラリーへ ようこそ" : R.th.name + "の ゴースト・ギャラリー") + "…", 3600);
    },
    update(g, R, dt, inp){
        const T = R.t, P = R.pre;
        // ---- ナレーションを とばす（時短チケット）：声を とめて、そのまま 10の おへやの ツアーへ ----
        if(R.skipReq && !R.xmEnd){ R.skipReq = false; R.xmEnd = true; stopVoices(R); capHide(); g.sfx("door"); endPre(g, R); return; }
        if(!laneIdle()) R.tl = T;
        // ---- 声を じゅんばんに ----
        if(T > 1.0 && R.si < R.seq.length && T > R.tl + .4 && laneIdle() && T >= gate(R, R.seq[R.si])){
            const k = R.seq[R.si++], L = LINE(k); R.st[k] = T; speak(g, R, k, L[0], L[1], L[2], false, {keep: true});
            if(k === "gh_01"){ g.sfx("door"); }
            if(k === "gh_03"){ g.sfx("boo"); }
            if(k === "gh_05"){ g.sfx("rumble"); }
            if(k === "gh_06"){ g.sfx("door"); g.sfx("bell"); }
            if(k === "gh_07"){ g.sfx("sparkle"); }
            if(k === "gh_00"){ g.sfx("bell"); }
        }
        const s1 = R.st.gh_01, s5 = R.st.gh_05, s6 = R.st.gh_06, s7 = R.st.gh_07;
        {   // エレベーターが おりる すすみぐあい：せりふ（gh_01 〜 gh_05 の まえ）の すすみに あわせて ゆっくり（せりふが ながく なっても ずれない）
            const i1 = R.seq.indexOf("gh_01"), i5 = R.seq.indexOf("gh_05"), span = Math.max(1, i5 - i1); let raw = 0;
            if(s1 !== undefined){ const started = R.si - i1, lk = R.seq[Math.max(0, R.si - 1)], part = clamp((T - (R.st[lk] === undefined ? T : R.st[lk])) / Math.max(1, LINE(lk)[2]), 0, 1); raw = clamp((started - 1 + part) / span, 0, 1); }
            R.strT = Math.max(R.strT || 0, raw); R.strV = (R.strV || 0) + (R.strT - (R.strV || 0)) * Math.min(1, dt * 2.5); P.stretch = s1 === undefined ? 0 : R.strV > .995 ? 1 : R.strV; } P.dark = s5 === undefined ? 0 : ease((T - s5) / 1.6) * (1 - ease((T - (s6 === undefined ? 1e9 : s6)) / 1.2) * .85);
        P.door = s6 === undefined ? 0 : ease((T - s6 - .8) / 2.4);
        { const b = s6 === undefined ? 1e9 : s6; P.walk = clamp((T - b - W0) / WD, 0, 1); P.step2 = clamp((T - b - W0 - WD) / STP, 0, 1); P.bar = clamp((T - b - BAR0) / 1.3, 0, 1); }
        P.dep = s7 === undefined ? 0 : clamp((T - s7 - 1.5) / DEP, 0, 1);
        R.shk = Math.max(0, (R.shk || 0) - dt * .8); R.flick = Math.max(0, (R.flick || 0) - dt * 2);
                if(P.step2 > .5 && !R.F.sit){ R.F.sit = 1; g.sfx("clack"); }
                if(P.bar > .75 && !R.F.bar){ R.F.bar = 1; g.sfx("clack"); g.sfx("bell"); }
                if(P.dep > .02 && !R.F.dep){ R.F.dep = 1; g.sfx("belt"); }
                if(P.stretch >= 1 && !R.F.sd){ R.F.sd = 1; g.sfx("bell"); }
        // ---- まくの ふぇーど ----
        let b = 0;   // ちかちか しない（くらく なるのは ゆっくり）
        if(P.dark > .02) b = Math.max(b, P.dark * .3);   // 2026-12-23：くらく なりすぎない（けしきは いつも 見える）
        const fin = s7 !== undefined ? T - s7 - 1.5 - DEP : -1;
        R.h.blk.style.opacity = String(b);
        // ---- ひょうじ ----
        const S = SEASONS[R.sea];
        R.h.top.innerHTML = "<span class='xpill' style='border:2px solid #b8f0e0;box-shadow:0 0 14px rgba(150,255,220,.6)'>" + S.ic + " ゴースト・ギャラリー" + (R.sea === "normal" ? "" : "　" + R.th.name) + "</span>";
        R.h.fl.innerHTML = P.dep > 0 ? "<span class='xpill' style='border:2px solid #b8f0e0'>🚃 しゅっぱつ！</span>" : P.bar > 0 ? "<span class='xpill' style='border:2px solid #b8f0e0'>🛡 バーが おりたよ</span>" : P.step2 > 0 ? "<span class='xpill' style='border:2px solid #b8f0e0'>🚃 ゴーストカーに のりこむよ</span>" : P.walk > 0 ? "<span class='xpill' style='border:2px solid #b8f0e0'>🚶 のりばへ あるいて いこう</span>" : P.stretch > 0 && P.stretch < 1 ? "<span class='xpill' style='border:2px solid #b8f0e0'>🛗 エレベーターが降りて います…</span>" : "";
        R.h.hint.innerHTML = T < ENT ? "<span class='xpill'>エレベーターへ あるいて はいるよ</span>" : P.dark > .5 ? "<span class='xpill'>…</span>" : P.walk > 0 ? "<span class='xpill'>のりばの ゴーストカーに のるよ</span>" : "<span class='xpill'>まわりを みわたしてみよう（指で みまわせる）</span>";
        capShow(R, g);
        if(fin > .0 && !R.xmEnd){ R.xmEnd = true; endPre(g, R); }
    },
    camera(g, R){
        const T = R.t, P = R.pre, sh = .002, jr = () => (Math.random() - .5) * sh, [X, , Z] = GP, fovk = (typeof window !== "undefined" && window.innerWidth < window.innerHeight) ? 1.3 : 1;
        if(T < ENT){ const q = enterPose(T); return turnCam({eye: [q[0] + jr(), q[1] + jr(), q[2] + jr()], yaw: q[3] + g.lookYaw * .6, pitch: q[4] + g.lookPitch * .6, roll: jr() * .6, fov: fovk * 76}); }
        if(P.walk > 0){ const q = boardPose(R, P), lk = P.dep > 0 || P.bar > 0 ? .7 : P.step2 > 0 ? .3 : .6; return turnCam({eye: [q[0] + jr(), q[1] + jr(), q[2] + jr()], yaw: q[3] + g.lookYaw * lk, pitch: q[4] + g.lookPitch * lk, roll: jr() * .6, fov: fovk * 76}); }
        return turnCam({eye: [X + jr(), 1.6 + .03 * sn(T * 1.1) + jr(), Z], yaw: g.lookYaw + .03 * sn(T * .5), pitch: g.lookPitch, roll: jr() * .6, fov: fovk * 76});
    },
    dyn(g, R, D){ const L = []; preDyn(g, R, L); for(const o of L) D.push(turnD(o)); if(R.pre && R.pre.dep > 0) tourPreview(g, R.sea, D); },   // 走りだしたら 出口の むこうに ツアーの 部屋も 見える（切りかえで 景色が 変わらない）
    hud(R){ return "ゴースト・ギャラリー  まえぶたい" + (R && R.sea && R.sea !== "normal" ? "（" + SEASONS[R.sea].jp + "）" : ""); },
    end(g, R){ R.preshow = false; stopVoices(R); capHide(); clearRoot(); bodyOn("ghostpre", false); }
};

// まえぶたいが おわって、 ほんとうの のりものへ（このまま ふつうの ライドに なる）
function endPre(g, R){
    try{ g.ui.dissolve(1000); }catch(_e){}   // 2026-12-23：まえぶたいの さいごの 景色から ツアーの さいしょの 景色へ、 ぱっと きりかえず（暗くも せず）とかして つなぐ
    const ly = g.lookYaw * .7, lp = g.lookPitch * .7;   // 見まわしの むきは そのまま ひきつぐ（切りかえで 向きが はねない）
    ghostPre.end(g, R); R.xm = ghostTour; R.A = undefined; R.t = 0; R.s = 0; R.preshow = false; R.pre = null; R.cap = null;
    g.sfx("start");
    ghostTour.init(g, R, R.a);   // ここから 10の おへやを めぐる 5ふんの ツアー
    g.lookYaw = ly; g.lookPitch = lp;
}

function preDyn(g, R, D, org){
    const T = g.t, P = R.pre, th = R.th, [X, , Z] = org || GP, H = 4.8, sea = R.sea;
    // ---- へや：かべ（8まい）・ゆか・てんじょう ----
    const n = 8, side = 2 * RAD * Math.tan(PI / n) + .12, door = 0;
    for(let i = 0; i < n; i++){
        const a = i / n * TAU, x = X + sn(a) * RAD, z = Z + cs(a) * RAD, yaw = a;
        const isDoor = i === door || i === 6;   // 6ばんは まちれつから はいる いりぐち
        if(!isDoor){ D.push({m: GH("slab"), x, y: 0, z, yaw, sx: side, sy: H, sz: .5}); D.push({m: GH("slabg"), x: x - sn(a) * .02, y: .9, z: z - cs(a) * .02, yaw, sx: side - .1, sy: .12, sz: .56}); D.push({m: GH("slabg"), x: x - sn(a) * .02, y: H - .5, z: z - cs(a) * .02, yaw, sx: side - .1, sy: .2, sz: .56}); }
        // かいが（かべが のびると たかい ところに ならぶ）
        if(!isDoor){ const fy = lerp(1.6, 2.3, P.stretch), fx = x - sn(a) * .35, fz = z - cs(a) * .35; for(let q = 0; q < 1; q++){ const yy = fy + q * (H - 3) / 4.2 * (q ? 1 : 0), sc = 1.15 - q * .08; D.push({m: GH("frame"), x: fx, y: yy, z: fz, yaw: a + PI, sx: sc, sy: sc, sz: sc}); if(q <= Math.floor(P.stretch * 4)){ const f = (R.t - (R.st.gh_01 || 0)) > 2 ? 1 : 0; if(f) for(const sd of [-1, 1]) glow(D, fx - sn(a) * .16 + cs(a) * sd * .2 * sc, yy + 1.32 * sc, fz - cs(a) * .16 - sn(a) * sd * .2 * sc, .26, [1, .98, .7], .85 * (.6 + .4 * sn(T * 2 + i + q))); } } }
    }
    D.push({m: GH("slab"), x: X, y: H, z: Z, yaw: 0, sx: RAD * 2.2, sy: .5, sz: RAD * 2.2});
    D.push({m: GH("slab"), x: X, y: -.3, z: Z, yaw: 0, sx: RAD * 2.4, sy: .3, sz: RAD * 2.4}); D.push({m: GH("slabr"), x: X, y: 0, z: Z, yaw: 0, sx: RAD * 1.5, sy: .04, sz: RAD * 1.5});
    D.push({m: GH("slab"), x: X, y: -.3, z: Z + RAD + 1.4, yaw: 0, sx: 2.6, sy: .3, sz: 3.0});   // とびらの そとの ゆか（でていく とき ゆかの ない ところを すすまない）
    // とびら（ひらく と なかから あやしい ひかり）
    { const ox = X + sn(0) * (RAD - .1), oz = Z + cs(0) * (RAD - .1), open = P.door; for(const sd of [-1, 1]) D.push({m: GH("pdoor"), x: ox + sd * (1.1 + open * 1.2), y: 0, z: oz, yaw: PI, sx: 1, sy: 1.05, sz: 1}); glow(D, ox, 1.7, oz + .9, 6, [.6, 1, .85], .15 + open * .45, 7); for(let k = 0; k < 8; k++) glow(D, ox + sn(T + k) * .6, 1 + ((T * .3 + k * .13) % 1) * 2, oz + .4 + k * .3, .5, [.7, 1, .9], .5 * open); }
    // ---- 入口：まちれつの とびらから つづく 通路 → エレベーターの とびら（はいったら しまる）----
    { const cx = X - RAD, len = 7.2, mx = cx - len / 2 + .2, sl = (m, x, y, z, sx, sy, sz) => D.push({m: GH(m), x, y, z, yaw: 0, sx, sy, sz}), s1 = R.st.gh_01, close = s1 === undefined ? 0 : ease((T - s1) / 1.1);
      sl("slab", mx, -.3, Z, len, .3, 4.0); sl("slabr", mx, 0, Z, len - .6, .04, 2.4);
      for(const sd of [-1, 1]){ sl("slab", mx, 0, Z + sd * 2.2, len, H, .5); sl("slabg", mx, 1.0, Z + sd * 1.93, len - .2, .12, .1); }
      sl("slab", mx, H, Z, len, .5, 4.6); if(!(org && org.open)) sl("slab", cx - len + .1, 0, Z, .5, H, 4.4);
      for(let i = 0; i < 3; i++){ const lx = cx - 1.3 - i * 2.3, f = .8 + .2 * sn(T * 7 + i * 2); for(const sd of [-1, 1]) glow(D, lx, 2.8, Z + sd * 1.6, 1.5, sd < 0 ? th.c1 : th.c2, .55 * f * (1 - P.dark * .5), 1.5); glow(D, lx, H - .6, Z, 3.2, [.8, .7, 1], .22 * (1 - P.dark * .5), 3); }
      if(sea === "christmas"){ for(let i = 0; i < 2; i++){ const lx = cx - 2.6 - i * 2.6, zz = Z + (i ? -1.45 : 1.45); D.push({m: GH("xtree"), x: lx, y: 0, z: zz, yaw: i, sx: .85, sy: .85, sz: .85}); glow(D, lx, 2.5, zz, 1.2, [1, .9, .4], .8, 1.2); } }
      else if(festPer(R.g || g, sea)){ const F = FEST[festPer(R.g || g, sea)]; for(let i = 0; i < 2; i++){ const lx = cx - 2.6 - i * 2.6, zz = Z + (i ? -1.45 : 1.45); D.push({m: F.tree[0], x: lx, y: 0, z: zz, yaw: i, sx: .85 * F.tree[1], sy: .85 * F.tree[1], sz: .85 * F.tree[1]}); glow(D, lx, F.tree[2] * .85 + .3, zz, 1.1, F.cols[i % 2], .8, 1.2); } }
      else if(sea === "halloween"){ for(let i = 0; i < 2; i++){ const lx = cx - 2.6 - i * 2.6, zz = Z + (i ? -1.5 : 1.5); D.push({m: GH("pump"), x: lx, y: 0, z: zz, yaw: PI / 2, sx: .9, sy: .9, sz: .9}); glow(D, lx, .5, zz, 1.4, [1, .6, .2], .45, 1.4); } }
      for(const sd of [-1, 1]) D.push({m: GH("pdoor"), x: cx + .1, y: 0, z: Z + sd * (1.1 + (1 - close) * 1.2), yaw: PI / 2, sx: 1, sy: 1.05, sz: 1});
      glow(D, cx + .3, 1.7, Z, 5, [.6, 1, .85], .1 + .12 * (1 - close), 6); }
    // ---- シャンデリア（のびると とおくなる）・あかり ----
    { const cy = H - 1.6, sc = lerp(1.6, 1.2, P.stretch); D.push({m: GH("chand"), x: X, y: cy, z: Z, yaw: T * .15, sx: sc, sy: sc, sz: sc}); glow(D, X, cy, Z, 6, th.c1, .4 + .2 * sn(T * 3) - P.dark * .3, 6); }
    for(let i = 0; i < n; i++){ const a = (i + .5) / n * TAU, x = X + sn(a) * (RAD - .5), z = Z + cs(a) * (RAD - .5); if(inEnt(a)) continue; const f = .8 + .2 * sn(T * 9 + i * 2); glow(D, x, 2.4, z, 1.8, i % 2 ? th.c1 : th.c2, .55 * f * (1 - P.dark * .5), 1.8); }
    // ---- おばけ：のびるにつれて かべぞいに あらわれる（きせつで ぼうし・かざりが かわる）----
    { const k = P.stretch, cnt = Math.floor(lerp(0, 22, k)); const nm = sea === "halloween" ? "witch" : sea === "christmas" ? "santa" : null; const names = ["cute", "pink", "blue"];
      for(let i = 0; i < cnt; i++){ const rr = rs(i * 17 + 3), a = rr() * TAU, rad = 3.2 + rr() * .9, y = 1.4 + rr() * (H - 3) * .9 + sn(T * 1.2 + i) * .3, nmI = nm || names[i % 3]; D.push({m: GH(nmI), x: X + sn(a) * rad, y, z: Z + cs(a) * rad, yaw: a + PI + sn(T + i) * .3, sx: .9, sy: .9, sz: .9}); if(i % 4 === 0) glow(D, X + sn(a) * rad, y + 1, Z + cs(a) * rad, 2, [.8, .95, 1], .12 * (1 - P.dark)); }
      // 「あなたの ぶんの おへや」：まんなかの すこし うえで ひかる あきの ひょうしょう（gh_04 のとき）
      const s4 = R.st.gh_04; if(s4 !== undefined){ const u = clamp((T - s4) / 2, 0, 1); D.push({m: GH("frame"), x: X + 2.0, y: 1.3 + .1 * sn(T * 1.3), z: Z + 2.2, yaw: PI + .6, sx: 1.3 * u, sy: 1.3 * u, sz: 1.3 * u}); glow(D, X + 2.0, 2.3, Z + 2.0, 5, th.c2, .35 * u * (1 - P.dark * .5), 5); }
      // モコ：とびらの そばで おじぎ
      if(P.door > .01){ const bow = sn(clamp((T - (R.st.gh_07 || T)) / 2.6, 0, 1) * PI); D.push({m: GH("butler"), x: X - 1.7, y: 0, z: Z + RAD + 2.9, yaw: PI * .42 + (P.walk > .5 ? .3 * ease((P.walk - .5) * 2) : 0), sx: 1.4, sy: 1.4, sz: 1.4, rx: -bow * .5});   /* モコは のりばで まっている */ } }
    // ---- きせつの かざり ----
    if(sea === "halloween"){ for(let i = 0; i < 9; i++){ const a = 1.1 + i / 8 * (TAU - 2.2), x = X + sn(a) * (RAD - .9), z = Z + cs(a) * (RAD - .9); if(inEnt(a)) continue; D.push({m: GH("pump"), x, y: 0, z, yaw: a + PI, sx: 1.1, sy: 1.1, sz: 1.1}); glow(D, x, .6, z, 2.2 * (.85 + .15 * sn(T * 5 + i)), i % 2 ? th.c1 : th.c2, .55 * (1 - P.dark * .7), 2.6); } for(let k = 0; k < 18; k++){ const a = k / 18 * TAU + T * .15; glow(D, X + cs(a) * 2.2, 1 + sn(T * .9 + k) * .8 + P.stretch * 3, Z + sn(a) * 2.2, .5, k % 2 ? th.c1 : th.c2, .6, .5); } }
    else if(sea === "christmas"){ for(let i = 0; i < 6; i++){ const a = 1.3 + i / 5 * (TAU - 2.6), x = X + sn(a) * (RAD - .8), z = Z + cs(a) * (RAD - .8); if(inEnt(a)) continue; D.push({m: GH("xtree"), x, y: 0, z, yaw: a, sx: 1.05, sy: 1.05, sz: 1.05}); const f = .6 + .4 * sn(T * 4 + i); glow(D, x, 3.1, z, 1.5, [1, .9, .4], .9, 1.5); for(let q = 0; q < 6; q++){ const aa = q / 6 * TAU + i; glow(D, x + cs(aa) * .6, .8 + q * .36, z + sn(aa) * .6, .5, q % 2 ? th.c1 : th.c2, .9 * (q % 2 ? f : 1 - f * .5), .5); } } for(let i = 0; i < 7; i++){ const a = 1.0 + i / 6 * (TAU - 2.0) + .1, x = X + sn(a) * (RAD - 1.7), z = Z + cs(a) * (RAD - 1.7); if(inEnt(a)) continue; D.push({m: GH("gift"), x, y: 0, z, yaw: a, sx: 1.0, sy: 1.0, sz: 1.0}); }
        for(let k = 0; k < 70; k++){ const r = ((k * 37) % 100) / 100, x = X + ((k * 53) % 90) / 10 - 4.5, z = Z + ((k * 29) % 90) / 10 - 4.5, f = (T * (.2 + r * .3) + r) % 1; glow(D, x + sn(T + k) * .3, H - f * H, z, .22 + r * .1, [1, 1, 1], .85 * sn(f * 3.14), .3); } }
    else if(festPer(R.g || g, sea)){ const F = FEST[festPer(R.g || g, sea)];   // お正月・冬・春・夏・秋：クリスマスと おなじ ばしょ（2026-12-21）
        for(let i = 0; i < 6; i++){ const a = 1.3 + i / 5 * (TAU - 2.6), x = X + sn(a) * (RAD - .8), z = Z + cs(a) * (RAD - .8); if(inEnt(a)) continue; D.push({m: F.tree[0], x, y: 0, z, yaw: a, sx: 1.05 * F.tree[1], sy: 1.05 * F.tree[1], sz: 1.05 * F.tree[1]}); const f = .6 + .4 * sn(T * 4 + i); glow(D, x, F.tree[2] * 1.05 + .4, z, 1.4, F.cols[i % 2], .8 * f + .2, 1.5); }
        for(let i = 0; i < 7; i++){ const a = 1.0 + i / 6 * (TAU - 2.0) + .1, x = X + sn(a) * (RAD - 1.7), z = Z + cs(a) * (RAD - 1.7); if(inEnt(a)) continue; D.push({m: F.gift[0], x, y: 0, z, yaw: a, sx: F.gift[1], sy: F.gift[1], sz: F.gift[1]}); }
        for(let k = 0; k < 50; k++){ const r = ((k * 37) % 100) / 100, x = X + ((k * 53) % 90) / 10 - 4.5, z = Z + ((k * 29) % 90) / 10 - 4.5, f = F.fall > 0 ? (T * (.2 + r * .3) * F.fall + r) % 1 : 1 - ((T * (.2 + r * .2) * -F.fall * 2 + r) % 1); glow(D, x + sn(T + k) * .3, H - f * H, z, .22 + r * .1, k % 3 ? F.flake : F.cols[k % 2], .85 * sn(f * 3.14), .3); } }
    else { for(let k = 0; k < 20; k++){ const a = k / 20 * TAU + T * .1; glow(D, X + cs(a) * 2.4, 1 + sn(T * .9 + k) * .8 + P.stretch * 3, Z + sn(a) * 2.4, .45, [.6, 1, .9], .5, .45); } }
    // ---- きらきら・ゆかの きり ----
    for(let i = 0; i < 40; i++){ const rr = rs(i * 31 + 5), a = rr() * TAU, rad = rr() * (RAD - .8), y = (rr() * H + T * (.2 + rr() * .3)) % H; glow(D, X + sn(a) * rad, y, Z + cs(a) * rad, .2 + rr() * .15, th.c1, (.5 + .4 * sn(T * 3 + i)) * (1 - P.dark * .6), .3); }
    for(let k = 0; k < 6; k++){ const a = k / 6 * TAU + T * .06; glow(D, X + sn(a) * 2.6, .25, Z + cs(a) * 2.6, 4.2, [.6, .65, .85], .16, 2); }
    stationDyn(g, R, D);
}

// ---------- とびらの さきの のりば（ゴーストカー）----------
function stationDyn(g, R, D){
    const P = R.pre, s6 = R.st.gh_06; if(s6 === undefined) return;
    const T = g.t, th = R.th, sea = R.sea, [X, , Z] = GP, z0 = Z + RAD, S = STN, tx = X + S.tx, H = S.H, hw = S.hw, L = S.len, zc = z0 + L / 2;
    const cz = z0 + S.car + DEPD * Math.pow(P.dep, 2);
    const slab = (m, x, y, z, sx, sy, sz) => D.push({m: GH(m), x, y, z, yaw: 0, sx, sy, sz});
    // へや：ゆか・かべ・てんじょう・とびらの よこの かべ
    slab("slab", X, -.3, zc, hw * 2, .3, L); slab("slabr", X, 0, z0 + 3.5, 4.2, .04, 7); slab("slabg", tx - 1.3, 0, zc + 3, .14, .03, L - 6);
    for(const sd of [-1, 1]){ slab("slab", X + sd * (hw + .25), 0, zc, .5, H, L); slab("slabg", X + sd * (hw - .02), 1.0, zc, .1, .12, L); slab("slab", X + sd * 5.475, 0, z0 + .3, 7.05, H, .6); }
    slab("slab", X, 3.4, z0 + .3, 3.9, H - 3.4, .6); slab("slab", X, H, zc, hw * 2 + .5, .4, L);
    // せんろ（まくらぎ と レール）
    for(let z = z0 + 1.2; z < z0 + L - 1; z += .9) slab("trk", tx, 0, z, 2.1, .06, .3);
    for(const sd of [-1, 1]) slab("rail", tx + sd * .6, .06, zc + .5, .09, .1, L - 1);
    // かべの がく と あかり・シャンデリア・ろうそく
    for(let i = 0; i < 6; i++){ const z = z0 + 3.2 + i * 4.8, f = .75 + .25 * sn(T * 2 + i); for(const sd of [-1, 1]){ D.push({m: GH("frame"), x: X + sd * (hw - .12), y: 1.5, z, yaw: -sd * PI / 2, sx: .9, sy: .9, sz: .9});
            glow(D, X + sd * (hw - .5), 3.7, z + 1.6, 1.7, sd < 0 ? th.c1 : th.c2, .55 * f, 1.7); for(const e of [-.22, .22]) glow(D, X + sd * (hw - .3), 1.85, z + e, .25, [.7, 1, .9], .55 * (.5 + .5 * sn(T * .9 + i + e * 9)), .25); } }
    for(const z of [z0 + 7, z0 + 15]){ D.push({m: GH("chand"), x: X + 1, y: H - 1.5, z, yaw: T * .2, sx: 1.3, sy: 1.3, sz: 1.3}); glow(D, X + 1, H - 1.9, z, 6, th.c1, .35, 5); }
    for(let i = 0; i < 5; i++){ const z = z0 + 2.5 + i * 3.8; D.push({m: GH("cand"), x: tx - 1.9, y: 0, z, yaw: -PI / 2, sx: 1.15, sy: 1.15, sz: 1.15}); glow(D, tx - 1.9, 1.35, z, .7, [1, .85, .5], .6 * (.8 + .2 * sn(T * 9 + i * 2)), .9); }
    // トンネル（ゴーストの かおの もん）
    D.push({m: GH("arch"), x: tx, y: 0, z: z0 + S.arch, yaw: 0, sx: 1, sy: 1, sz: 1}); glow(D, tx, 5.1, z0 + S.arch + .8, 3.2, [.7, 1, .9], .35 + .1 * sn(T * 2), 3.2);
    tunnelPieces((lat, y, fwd, sx, sy, sz, m) => D.push({m: GH(m), x: tx + lat, y, z: z0 + S.arch + fwd, yaw: m === "wisp" ? T : 0, sx, sy, sz}), (lat, y, fwd, w, c, a) => glow(D, tx + lat, y, z0 + S.arch + fwd, w, c, a, w), T);
    // きせつの かざり
    if(sea === "christmas"){ for(let i = 0; i < 3; i++){ const z = z0 + 4 + i * 8; D.push({m: GH("xtree"), x: X - hw + 1.2, y: 0, z, yaw: i, sx: 1.2, sy: 1.2, sz: 1.2}); for(let k = 0; k < 6; k++) glow(D, X - hw + 1.2 + sn(k * 2.1) * .5, .6 + k * .38, z + cs(k * 2.1) * .5, .2, [[1, .3, .3], [1, .85, .3], [.4, .8, 1]][k % 3], .5 + .4 * sn(T * 4 + k + i), .2); D.push({m: GH("gift"), x: X - hw + 2.3, y: 0, z: z + .3, yaw: i * .7, sx: .9, sy: .9, sz: .9}); } }
    else if(festPer(R.g || g, sea)){ const F = FEST[festPer(R.g || g, sea)]; for(let i = 0; i < 3; i++){ const z = z0 + 4 + i * 8; D.push({m: F.tree[0], x: X - hw + 1.2, y: 0, z, yaw: i, sx: 1.2 * F.tree[1], sy: 1.2 * F.tree[1], sz: 1.2 * F.tree[1]}); for(let k = 0; k < 4; k++) glow(D, X - hw + 1.2 + sn(k * 2.1) * .5, .6 + k * .4, z + cs(k * 2.1) * .5, .2, F.cols[k % 2], .5 + .4 * sn(T * 4 + k + i), .2); D.push({m: F.gift[0], x: X - hw + 2.4, y: 0, z: z + .3, yaw: i * .7, sx: .9 * F.gift[1], sy: .9 * F.gift[1], sz: .9 * F.gift[1]}); } }
    else if(sea === "halloween"){ for(let i = 0; i < 4; i++){ const z = z0 + 3.5 + i * 6; D.push({m: GH("pump"), x: X - hw + 1.3, y: 0, z, yaw: PI / 2 + i, sx: 1.2, sy: 1.2, sz: 1.2}); glow(D, X - hw + 1.3, .5, z, 1.6, [1, .6, .2], .4 + .15 * sn(T * 5 + i), 1.6); } }
    // ゴーストカー：うしろから 3だい（まえの 2だいには おばけの おきゃくさん）
    const lead = 140 * Math.pow(Math.max(0, P.dep - .4), 2);   // まえの 2だいは くらい トンネルの おくへ はやく はしって いく（ツアーの はじめに まえが なにも ない ように）
    for(let i = 0; i < 3; i++){
        const z = cz + i * S.gap + (i > 0 ? lead : 0); D.push({m: GH("car"), x: tx, y: 0, z, yaw: 0, sx: 1, sy: 1, sz: 1});
        D.push({m: GH("bar"), x: tx, y: .88, z: z + 1.05, yaw: 0, sx: 1, sy: 1, sz: 1, rx: i === 0 ? 1.5 * (1 - ease(P.bar)) : 0});
        if(i > 0){ const nm = ["cute", "pink", "blue"][i], face = sn(T * .8 + i * 2) > .5 ? PI : 0, bob = Math.abs(sn(T * 6 + i)) * (face ? .05 : 0); D.push({m: GH(nm), x: tx, y: .45 + bob, z: z - .45, yaw: face + (face ? sn(T * 7) * .25 : 0), sx: .62, sy: .62, sz: .62}); }
    }
    // ゴーストカーの ともしび（ぜんぶの ライト）
    for(let i = 0; i < 3; i++) glow(D, tx, 1.0, cz + i * S.gap + (i > 0 ? lead : 0) + 1.7, .8, [.8, 1, .9], .5, .8);
    if(!(P.dep > 0)) glow(D, tx, 2.0, z0 + S.arch + TUN, 5, [.75, .8, 1], .35, 5);   // トンネルの でぐちの あかり（走りだしたら ツアーの げんかんホールの とびらが 見える）
}
