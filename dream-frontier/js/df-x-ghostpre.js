// ===== ゴースト・ギャラリー「まえぶたい」（2026-12-05）=====
//  まるい エレベーターの へやに みんなで はいる → とびらが しまり、 エレベーターが ひとりでに ちかへ おりていく。
//  えの おばけたちが めを さます… あかりが きえて… とびらが ひらき、 ガイドの モコが おじぎ。 そのまま のりものへ。
//  きせつ（ハロウィン 9/1〜10/31／ふつう／クリスマス 11/1〜12/25）で へやの かざり・声が かわる。 声は df-voice.js の 1本道（Kokoro）。 いやな いきものは ひとつも でない。
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn, TICKET_COST, yen} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlashSoft, fxBoom, voiceState} from "./df-voice.js";
import {ZONES} from "./df-data.js";
import {TL} from "./df-x-thrill-lines.js";
import {ghostSeason, SEASONS, applySeason} from "./df-ghost.js";
import {ghostTour} from "./df-x-ghostour.js";
const sn = Math.sin, cs = Math.cos, PI = Math.PI;
export const GP = [5200, 0, 5200];                 // ぶたいの ばしょ（とおい ところ）
const RAD = 4.6;                                    // へやの はんけい
export const SEQ = {
    normal: ["gh_00", "gh_01", "gh_02", "gh_03", "gh_04", "gh_05", "gh_06", "gh_07"],
    halloween: ["gh_00", "gh_H0", "gh_01", "gh_02", "gh_03", "gh_H1", "gh_04", "gh_05", "gh_06", "gh_07"],
    christmas: ["gh_00", "gh_C0", "gh_01", "gh_02", "gh_03", "gh_C1", "gh_04", "gh_05", "gh_06", "gh_07"]
};
const LINE = (k) => TL[k] || ["ghost", "", 3];
const laneIdle = () => { const v = voiceState(); return !v.cur && v.queued.length === 0; };
const rs = (s) => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const glow = (D, x, y, z, w, c, a, h) => D.push({s: "glow", x, y, z, w, h: h || w, c, a});
const GH = (n) => "gh_" + n;

function themeOf(R){
    const sea = R.sea, S = SEASONS[sea];
    return sea === "halloween" ? {c1: [1, .55, .15], c2: [.75, .4, 1], fog: [.09, .04, .11], amb: [.42, .32, .44], wall: "gh_slab", name: "ハロウィン"} :
           sea === "christmas" ? {c1: [1, .3, .3], c2: [.3, 1, .5], fog: [.04, .07, .13], amb: [.34, .38, .52], wall: "gh_slab", name: "クリスマス"} :
           {c1: [1, .8, .4], c2: [.5, 1, .85], fog: [.07, .05, .12], amb: [.36, .32, .46], wall: "gh_slab", name: S.jp};
}

export const ghostPre = {
    init(g, R, a){
        R.sea = ghostSeason(g); R.th = themeOf(R); R.seq = SEQ[R.sea].slice(); R.si = 0; R.st = {}; R.tl = 0; R.preshow = true; R.F = {}; R.pre = {step: 0, dark: 0, door: 0, stretch: 0, season: R.sea};
        ZONES.gh_pre = {fog: R.th.fog.slice(), near: 9, far: 34, amb: R.th.amb.slice(), light: [.2, .7, .2]};
        applySeason(g, ZONES);
        R.A = {env: "gh_pre", xm: true, pre: true}; R.xmEnd = false;
        stopVoices(R); preloadVoices(R.seq);
        bodyOn("ghostpre", true); const r = root(); clearRoot();
        R.h = {top: el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(11px,min(2.6vw,3.8vh),17px)"), hint: el("div", "xh xhint", "", "left:10px;bottom:46px;font-size:clamp(10px,2.4vw,14px);max-width:calc(100vw - 20px)"), fl: el("div", "xh", "", "right:12px;top:94px;font-size:clamp(12px,3vw,20px);text-align:right")};
        R.h.skip = el("div", "xbtn xsk", "⏩ ナレーションを とばす（🎫" + (g.unlimited() ? "むりょう" : yen(TICKET_COST)) + "）", "right:12px;top:136px;width:auto;padding:6px 14px;font-size:clamp(13px,2.8vw,17px);height:auto");
        { const tk = () => { if(!R.skipReq && g.useTicket(() => R.preshow && !R.xmEnd && !R.skipReq)) R.skipReq = true; }; R.h.skip.addEventListener("click", tk); R.h.skip.addEventListener("touchstart", (e) => { tk(); e.preventDefault(); }, {passive: false}); }
        r.appendChild(R.h.top); r.appendChild(R.h.hint); r.appendChild(R.h.fl); r.appendChild(R.h.skip);
        const blk = document.createElement("div"); blk.style.cssText = "position:absolute;inset:0;background:#000;opacity:1;pointer-events:none;z-index:3"; r.appendChild(blk); R.h.blk = blk;
        const vg = document.createElement("div"); vg.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse 70% 80% at 50% 52%,rgba(0,0,0,0) 50%,rgba(10,0,20,.6) 100%)"; r.appendChild(vg);
        g.lookYaw = 0; g.lookPitch = 0;
        g.ui.toast(SEASONS[R.sea].ic + " " + (R.sea === "normal" ? "ゴースト・ギャラリーへ ようこそ" : R.th.name + "の ゴースト・ギャラリー") + "…", 3600);
    },
    update(g, R, dt, inp){
        const T = R.t, P = R.pre;
        // ---- ナレーションを とばす（時短チケット）：声を とめて、そのまま 10の おへやの ツアーへ ----
        if(R.skipReq && !R.xmEnd){ R.skipReq = false; R.xmEnd = true; stopVoices(R); capHide(); g.sfx("door"); fxFlashSoft(.5, "#cfe4ff"); endPre(g, R); return; }
        if(!laneIdle()) R.tl = T;
        // ---- 声を じゅんばんに ----
        if(T > 1.0 && R.si < R.seq.length && T > R.tl + .4 && laneIdle()){
            const k = R.seq[R.si++], L = LINE(k); R.st[k] = T; speak(g, R, k, L[0], L[1], L[2], false, {keep: true});
            if(k === "gh_01"){ g.sfx("door"); }
            if(k === "gh_03"){ g.sfx("boo"); }
            if(k === "gh_05"){ g.sfx("rumble"); R.flick = 1; }
            if(k === "gh_06"){ g.sfx("door"); g.sfx("bell"); }
            if(k === "gh_07"){ g.sfx("sparkle"); }
            if(k === "gh_00"){ g.sfx("bell"); }
        }
        const s1 = R.st.gh_01, s5 = R.st.gh_05, s6 = R.st.gh_06, s7 = R.st.gh_07;
        P.stretch = s1 === undefined ? 0 : ease((T - s1) / 14); P.dark = s5 === undefined ? 0 : ease((T - s5) / 1.6) * (1 - ease((T - (s6 === undefined ? 1e9 : s6)) / 1.2) * .85);
        P.door = s6 === undefined ? 0 : ease((T - s6 - .8) / 2.4); P.go = s7 === undefined ? 0 : ease((T - s7 - 1.2) / 2.4);
        R.shk = Math.max(0, (R.shk || 0) - dt * .8); R.flick = Math.max(0, (R.flick || 0) - dt * 2);
                if(P.stretch >= 1 && !R.F.sd){ R.F.sd = 1; g.sfx("bell"); fxFlashSoft(.3, "#cfe4ff"); }
        // ---- まくの ふぇーど ----
        let b = T < 1.2 ? 1 - T / 1.2 : 0;
        if(R.flick > 0) b = Math.max(b, Math.random() < .5 ? R.flick * .7 : 0);
        if(P.dark > .02) b = Math.max(b, P.dark * .88 * (Math.random() < .08 ? .4 : 1));
        const fin = s7 !== undefined ? T - s7 - (LINE("gh_07")[2] + 1.0) : -1;
        if(fin > 0) b = Math.max(b, clamp(fin / .8, 0, 1));
        R.h.blk.style.opacity = String(b);
        // ---- ひょうじ ----
        const S = SEASONS[R.sea];
        R.h.top.innerHTML = "<span class='xpill' style='border:2px solid #b8f0e0;box-shadow:0 0 14px rgba(150,255,220,.6)'>" + S.ic + " ゴースト・ギャラリー" + (R.sea === "normal" ? "" : "　" + R.th.name) + "</span>";
        R.h.fl.innerHTML = P.stretch > 0 && P.stretch < 1 ? "<span class='xpill' style='border:2px solid #b8f0e0'>🛗 エレベーターが おりて います…</span>" : "";
        R.h.hint.innerHTML = P.dark > .5 ? "<span class='xpill'>…</span>" : "<span class='xpill'>まわりを みわたして みよう（ゆびで みまわせる）</span>";
        capShow(R, g);
        if(fin > .9 && !R.xmEnd){ R.xmEnd = true; endPre(g, R); }
    },
    camera(g, R){
        const T = R.t, P = R.pre, sh = .002, go = P.go || 0, jr = () => (Math.random() - .5) * sh;
        return {eye: [GP[0] + jr(), 1.6 + .03 * sn(T * 1.1) + jr(), GP[2] + go * 6.2], yaw: g.lookYaw + .03 * sn(T * .5) , pitch: g.lookPitch, roll: jr() * .6, fov: ((typeof window !== "undefined" && window.innerWidth < window.innerHeight) ? 1.3 : 1) * 76};
    },
    dyn(g, R, D){ preDyn(g, R, D); },
    hud(R){ return "ゴースト・ギャラリー  まえぶたい" + (R && R.sea && R.sea !== "normal" ? "（" + SEASONS[R.sea].jp + "）" : ""); },
    end(g, R){ R.preshow = false; stopVoices(R); capHide(); clearRoot(); bodyOn("ghostpre", false); }
};

// まえぶたいが おわって、 ほんとうの のりものへ（このまま ふつうの ライドに なる）
function endPre(g, R){
    ghostPre.end(g, R); R.xm = ghostTour; R.A = undefined; R.t = 0; R.s = 0; R.preshow = false; R.pre = null; R.cap = null; g.lookYaw = 0; g.lookPitch = 0;
    try{ g.ui.fade && g.ui.fade(); }catch(_e){}
    g.sfx("start");
    ghostTour.init(g, R, R.a);   // ここから 10の おへやを めぐる 5ふんの ツアー
}

function preDyn(g, R, D){
    const T = g.t, P = R.pre, th = R.th, [X, , Z] = GP, H = 4.8, sea = R.sea;
    // ---- へや：かべ（8まい）・ゆか・てんじょう ----
    const n = 8, side = 2 * RAD * Math.tan(PI / n) + .12, door = 0;
    for(let i = 0; i < n; i++){
        const a = i / n * TAU, x = X + sn(a) * RAD, z = Z + cs(a) * RAD, yaw = a;
        const isDoor = i === door;
        if(!isDoor){ D.push({m: GH("slab"), x, y: 0, z, yaw, sx: side, sy: H, sz: .5}); D.push({m: GH("slabg"), x: x - sn(a) * .02, y: .9, z: z - cs(a) * .02, yaw, sx: side - .1, sy: .12, sz: .56}); D.push({m: GH("slabg"), x: x - sn(a) * .02, y: H - .5, z: z - cs(a) * .02, yaw, sx: side - .1, sy: .2, sz: .56}); }
        // かいが（かべが のびると たかい ところに ならぶ）
        if(!isDoor){ const fy = lerp(1.6, 2.3, P.stretch), fx = x - sn(a) * .35, fz = z - cs(a) * .35; for(let q = 0; q < 1; q++){ const yy = fy + q * (H - 3) / 4.2 * (q ? 1 : 0), sc = 1.15 - q * .08; D.push({m: GH("frame"), x: fx, y: yy, z: fz, yaw: a + PI, sx: sc, sy: sc, sz: sc}); if(q <= Math.floor(P.stretch * 4)){ const f = (R.t - (R.st.gh_01 || 0)) > 2 ? 1 : 0; if(f) for(const sd of [-1, 1]) glow(D, fx - sn(a) * .16 + cs(a) * sd * .2 * sc, yy + 1.32 * sc, fz - cs(a) * .16 - sn(a) * sd * .2 * sc, .26, [1, .98, .7], .85 * (.6 + .4 * sn(T * 2 + i + q))); } } }
    }
    D.push({m: GH("slab"), x: X, y: H, z: Z, yaw: 0, sx: RAD * 2.2, sy: .5, sz: RAD * 2.2});
    D.push({m: GH("slab"), x: X, y: -.3, z: Z, yaw: 0, sx: RAD * 2.4, sy: .3, sz: RAD * 2.4}); D.push({m: GH("slabr"), x: X, y: 0, z: Z, yaw: 0, sx: RAD * 1.5, sy: .04, sz: RAD * 1.5});
    D.push({m: GH("slab"), x: X, y: -.3, z: Z + RAD + 1.4, yaw: 0, sx: 2.6, sy: .3, sz: 3.0});   // とびらの そとの ゆか（でていく とき ゆかの ない ところを すすまない）
    // とびら（ひらく と なかから あやしい ひかり）
    { const ox = X + sn(0) * (RAD - .1), oz = Z + cs(0) * (RAD - .1), open = P.door; for(const sd of [-1, 1]) D.push({m: GH("pdoor"), x: ox + sd * (1.1 + open * 1.2), y: 0, z: oz, yaw: PI, sx: 1, sy: 1.05, sz: 1}); glow(D, ox, 1.7, oz + .9, 6, [.6, 1, .85], .15 + open * .45, 7); for(let k = 0; k < 8; k++) glow(D, ox + sn(T + k) * .6, 1 + ((T * .3 + k * .13) % 1) * 2, oz + .4 + k * .3, .5, [.7, 1, .9], .5 * open); }
    // ---- シャンデリア（のびると とおくなる）・あかり ----
    { const cy = H - 1.6, sc = lerp(1.6, 1.2, P.stretch); D.push({m: GH("chand"), x: X, y: cy, z: Z, yaw: T * .15, sx: sc, sy: sc, sz: sc}); glow(D, X, cy, Z, 6, th.c1, .4 + .2 * sn(T * 3) - P.dark * .3, 6); }
    for(let i = 0; i < n; i++){ const a = (i + .5) / n * TAU, x = X + sn(a) * (RAD - .5), z = Z + cs(a) * (RAD - .5); const f = .8 + .2 * sn(T * 9 + i * 2); glow(D, x, 2.4, z, 1.8, i % 2 ? th.c1 : th.c2, .55 * f * (1 - P.dark * .8), 1.8); }
    // ---- おばけ：のびるにつれて かべぞいに あらわれる（きせつで ぼうし・かざりが かわる）----
    { const k = P.stretch, cnt = Math.floor(lerp(0, 22, k)); const nm = sea === "halloween" ? "witch" : sea === "christmas" ? "santa" : null; const names = ["cute", "pink", "blue"];
      for(let i = 0; i < cnt; i++){ const rr = rs(i * 17 + 3), a = rr() * TAU, rad = 3.2 + rr() * .9, y = 1.4 + rr() * (H - 3) * .9 + sn(T * 1.2 + i) * .3, nmI = nm || names[i % 3]; D.push({m: GH(nmI), x: X + sn(a) * rad, y, z: Z + cs(a) * rad, yaw: a + PI + sn(T + i) * .3, sx: .9, sy: .9, sz: .9}); if(i % 4 === 0) glow(D, X + sn(a) * rad, y + 1, Z + cs(a) * rad, 2, [.8, .95, 1], .12 * (1 - P.dark)); }
      // 「あなたの ぶんの おへや」：まんなかの すこし うえで ひかる あきの ひょうしょう（gh_04 のとき）
      const s4 = R.st.gh_04; if(s4 !== undefined){ const u = clamp((T - s4) / 2, 0, 1); D.push({m: GH("frame"), x: X + 2.0, y: 1.3 + .1 * sn(T * 1.3), z: Z + 2.2, yaw: PI + .6, sx: 1.3 * u, sy: 1.3 * u, sz: 1.3 * u}); glow(D, X + 2.0, 2.3, Z + 2.0, 5, th.c2, .35 * u * (1 - P.dark * .8), 5); }
      // モコ：とびらの そばで おじぎ
      if(P.door > .01){ const bow = sn(clamp((T - (R.st.gh_07 || T)) / 2.6, 0, 1) * PI); D.push({m: GH("butler"), x: X + 1.9, y: 0, z: Z + RAD - 1.0, yaw: PI + .35, sx: 1.4, sy: 1.4, sz: 1.4, rx: -bow * .5}); } }
    // ---- きせつの かざり ----
    if(sea === "halloween"){ for(let i = 0; i < 9; i++){ const a = 1.1 + i / 8 * (TAU - 2.2), x = X + sn(a) * (RAD - .9), z = Z + cs(a) * (RAD - .9); D.push({m: GH("pump"), x, y: 0, z, yaw: a + PI, sx: 1.1, sy: 1.1, sz: 1.1}); glow(D, x, .6, z, 2.2 * (.85 + .15 * sn(T * 5 + i)), i % 2 ? th.c1 : th.c2, .55 * (1 - P.dark * .7), 2.6); } for(let k = 0; k < 18; k++){ const a = k / 18 * TAU + T * .15; glow(D, X + cs(a) * 2.2, 1 + sn(T * .9 + k) * .8 + P.stretch * 3, Z + sn(a) * 2.2, .5, k % 2 ? th.c1 : th.c2, .6, .5); } }
    else if(sea === "christmas"){ for(let i = 0; i < 6; i++){ const a = 1.3 + i / 5 * (TAU - 2.6), x = X + sn(a) * (RAD - .8), z = Z + cs(a) * (RAD - .8); D.push({m: GH("xtree"), x, y: 0, z, yaw: a, sx: 1.05, sy: 1.05, sz: 1.05}); const f = .6 + .4 * sn(T * 4 + i); glow(D, x, 3.1, z, 1.5, [1, .9, .4], .9, 1.5); for(let q = 0; q < 6; q++){ const aa = q / 6 * TAU + i; glow(D, x + cs(aa) * .6, .8 + q * .36, z + sn(aa) * .6, .5, q % 2 ? th.c1 : th.c2, .9 * (q % 2 ? f : 1 - f * .5), .5); } } for(let i = 0; i < 7; i++){ const a = 1.0 + i / 6 * (TAU - 2.0) + .1, x = X + sn(a) * (RAD - 1.7), z = Z + cs(a) * (RAD - 1.7); D.push({m: GH("gift"), x, y: 0, z, yaw: a, sx: 1.0, sy: 1.0, sz: 1.0}); }
        for(let k = 0; k < 70; k++){ const r = ((k * 37) % 100) / 100, x = X + ((k * 53) % 90) / 10 - 4.5, z = Z + ((k * 29) % 90) / 10 - 4.5, f = (T * (.2 + r * .3) + r) % 1; glow(D, x + sn(T + k) * .3, H - f * H, z, .22 + r * .1, [1, 1, 1], .85 * sn(f * 3.14), .3); } }
    else { for(let k = 0; k < 20; k++){ const a = k / 20 * TAU + T * .1; glow(D, X + cs(a) * 2.4, 1 + sn(T * .9 + k) * .8 + P.stretch * 3, Z + sn(a) * 2.4, .45, [.6, 1, .9], .5, .45); } }
    // ---- きらきら・ゆかの きり ----
    for(let i = 0; i < 40; i++){ const rr = rs(i * 31 + 5), a = rr() * TAU, rad = rr() * (RAD - .8), y = (rr() * H + T * (.2 + rr() * .3)) % H; glow(D, X + sn(a) * rad, y, Z + cs(a) * rad, .2 + rr() * .15, th.c1, (.5 + .4 * sn(T * 3 + i)) * (1 - P.dark * .6), .3); }
    for(let k = 0; k < 6; k++){ const a = k / 6 * TAU + T * .06; glow(D, X + sn(a) * 2.6, .25, Z + cs(a) * 2.6, 4.2, [.6, .65, .85], .16, 2); }
}
