// ゴースト・ギャラリー「おやしき ツアー」で、カメラ（のっている ひとの め）が かべ・ゆか・かいだん・かぐの なかを
// つきぬけて いないか、 かいだんを ちゃんと のぼって いるかを しらべる テスト（ブラウザ なしで うごく）。
//   node tools/df-ghostour-clip-test.js          （SHOW=20 で NGの けいさい 数／DT=0.05 で しらべる じかんの きざみ）
// やりかた：ツアーを DT びょうずつ すすめ、 そのときの カメラの いちと、 ghostTour.dyn() が だす かざり（立体）を くらべる。
//   ① め（カメラ）：どの 立体の なかにも 入って いない（MARGIN_EYE ぶん ふくらませて しらべる）
//   ② からだ：め から ま下の ゆか（または かいだんの だん）の KNEE うえ までの あいだに 立体が ない（＝かいだんの 下や つくえの 上を すりぬけない。 つぎの だんの たかさ 0.28m は またげる）
//   ③ ゆかの たかさ：め は 「いちばん ちかい ま下の ゆか／だん」から EYE_MIN〜EYE_MAX の たかさ（＝だんを のぼる・おりる）
//   ④ あたまの うえ：め の すぐ うえ（HEAD）に 立体が ない
//   おばけ（すけて いる キャラクター）と、 そらを とぶ こもの（ほん・おさら・カップ・びん・ほうき）は「わざと ちかくを とぶ もの」なので かぞえない。
"use strict";
const path = require("path");
const JS = path.join(__dirname, "..", "dream-frontier", "js");
const DT = +(process.env.DT || .05), SHOW = +(process.env.SHOW || 20);
const MARGIN_EYE = .2, MARGIN_BODY = .12, HEAD = .3, EYE_MIN = 1.2, EYE_MAX = 1.65, KNEE = .45;   // KNEE：つぎの だん（0.28m）＋ よゆう
const FLY = /^gh_(book|plate|cup|pot|broom)$/;
let ok = 0, ng = 0;
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: " + m); } }

// ---- 4x4 ぎょうれつ（gl.js の M4 と おなじ ならび：れつ ゆうせん）----
const id4 = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const o = new Array(16).fill(0); for(let c = 0; c < 4; c++) for(let r = 0; r < 4; r++){ let s = 0; for(let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const T = (x, y, z) => { const m = id4(); m[12] = x; m[13] = y; m[14] = z; return m; };
const S = (x, y, z) => { const m = id4(); m[0] = x; m[5] = y; m[10] = z; return m; };
const RY = (a) => { const c = Math.cos(a), s = Math.sin(a), m = id4(); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; };
const RX = (a) => { const c = Math.cos(a), s = Math.sin(a), m = id4(); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; };
const RZ = (a) => { const c = Math.cos(a), s = Math.sin(a), m = id4(); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; };
function inv(m){   // 一般の 4x4 ぎゃくぎょうれつ
    const a = m, o = new Array(16);
    o[0] = a[5]*a[10]*a[15]-a[5]*a[11]*a[14]-a[9]*a[6]*a[15]+a[9]*a[7]*a[14]+a[13]*a[6]*a[11]-a[13]*a[7]*a[10];
    o[4] = -a[4]*a[10]*a[15]+a[4]*a[11]*a[14]+a[8]*a[6]*a[15]-a[8]*a[7]*a[14]-a[12]*a[6]*a[11]+a[12]*a[7]*a[10];
    o[8] = a[4]*a[9]*a[15]-a[4]*a[11]*a[13]-a[8]*a[5]*a[15]+a[8]*a[7]*a[13]+a[12]*a[5]*a[11]-a[12]*a[7]*a[9];
    o[12] = -a[4]*a[9]*a[14]+a[4]*a[10]*a[13]+a[8]*a[5]*a[14]-a[8]*a[6]*a[13]-a[12]*a[5]*a[10]+a[12]*a[6]*a[9];
    o[1] = -a[1]*a[10]*a[15]+a[1]*a[11]*a[14]+a[9]*a[2]*a[15]-a[9]*a[3]*a[14]-a[13]*a[2]*a[11]+a[13]*a[3]*a[10];
    o[5] = a[0]*a[10]*a[15]-a[0]*a[11]*a[14]-a[8]*a[2]*a[15]+a[8]*a[3]*a[14]+a[12]*a[2]*a[11]-a[12]*a[3]*a[10];
    o[9] = -a[0]*a[9]*a[15]+a[0]*a[11]*a[13]+a[8]*a[1]*a[15]-a[8]*a[3]*a[13]-a[12]*a[1]*a[11]+a[12]*a[3]*a[9];
    o[13] = a[0]*a[9]*a[14]-a[0]*a[10]*a[13]-a[8]*a[1]*a[14]+a[8]*a[2]*a[13]+a[12]*a[1]*a[10]-a[12]*a[2]*a[9];
    o[2] = a[1]*a[6]*a[15]-a[1]*a[7]*a[14]-a[5]*a[2]*a[15]+a[5]*a[3]*a[14]+a[13]*a[2]*a[7]-a[13]*a[3]*a[6];
    o[6] = -a[0]*a[6]*a[15]+a[0]*a[7]*a[14]+a[4]*a[2]*a[15]-a[4]*a[3]*a[14]-a[12]*a[2]*a[7]+a[12]*a[3]*a[6];
    o[10] = a[0]*a[5]*a[15]-a[0]*a[7]*a[13]-a[4]*a[1]*a[15]+a[4]*a[3]*a[13]+a[12]*a[1]*a[7]-a[12]*a[3]*a[5];
    o[14] = -a[0]*a[5]*a[14]+a[0]*a[6]*a[13]+a[4]*a[1]*a[14]-a[4]*a[2]*a[13]-a[12]*a[1]*a[6]+a[12]*a[2]*a[5];
    o[3] = -a[1]*a[6]*a[11]+a[1]*a[7]*a[10]+a[5]*a[2]*a[11]-a[5]*a[3]*a[10]-a[9]*a[2]*a[7]+a[9]*a[3]*a[6];
    o[7] = a[0]*a[6]*a[11]-a[0]*a[7]*a[10]-a[4]*a[2]*a[11]+a[4]*a[3]*a[10]+a[8]*a[2]*a[7]-a[8]*a[3]*a[6];
    o[11] = -a[0]*a[5]*a[11]+a[0]*a[7]*a[9]+a[4]*a[1]*a[11]-a[4]*a[3]*a[9]-a[8]*a[1]*a[7]+a[8]*a[3]*a[5];
    o[15] = a[0]*a[5]*a[10]-a[0]*a[6]*a[9]-a[4]*a[1]*a[10]+a[4]*a[2]*a[9]+a[8]*a[1]*a[6]-a[8]*a[2]*a[5];
    let det = a[0]*o[0]+a[1]*o[4]+a[2]*o[8]+a[3]*o[12]; det = 1 / det; for(let i = 0; i < 16; i++) o[i] *= det; return o;
}
const app = (m, p) => [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12], m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13], m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
const colLen = (m, c) => Math.hypot(m[c * 4], m[c * 4 + 1], m[c * 4 + 2]) || 1;

// ---- 立体：かざりの 1こ（D の 1ぎょう）を ワールドの 立体の リストに する ----
function primMat(p){ let m = T(p.x || 0, p.y || 0, p.z || 0); if(p.ry) m = mul(m, RY(p.ry)); if(p.rx) m = mul(m, RX(p.rx)); if(p.rz) m = mul(m, RZ(p.rz)); if(p.t === "s" && (p.sx || p.sy || p.sz)) m = mul(m, S(p.sx || 1, p.sy || 1, p.sz || 1)); return m; }
function solids(d, models){
    const M = models[d.m]; if(!M || M.blend) return [];
    const W = mul(mul(mul(T(d.x, d.y || 0, d.z), RY(d.yaw || 0)), RX(d.rx || 0)), S(d.sx || 1, d.sy || 1, d.sz || 1));
    return M.prims.map((p) => { const m = mul(W, primMat(p)), iv = inv(m); return {p, iv, s: [colLen(m, 0), colLen(m, 1), colLen(m, 2)], name: d.m}; });
}
// 点 q が 立体の なかか（mg：ワールドで mg メートル ふくらませる）
function inside(sd, q, mg){
    const l = app(sd.iv, q), p = sd.p, mx = mg / sd.s[0], my = mg / sd.s[1], mz = mg / sd.s[2];
    if(p.t === "b") return Math.abs(l[0]) <= p.w / 2 + mx && l[1] >= -my && l[1] <= p.h + my && Math.abs(l[2]) <= p.d / 2 + mz;
    if(p.t === "c"){ if(l[1] < -my || l[1] > p.h + my) return false; const rb = p.rb === undefined ? p.rt : p.rb, k = p.h ? clamp(l[1] / p.h, 0, 1) : 0, r = rb + (p.rt - rb) * k; return Math.hypot(l[0], l[2]) <= r + Math.max(mx, mz); }
    if(p.t === "s"){ const r = p.r; return Math.hypot(l[0] / (r + mx), l[1] / (r + my), l[2] / (r + mz)) <= 1; }
    return false;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

(async () => {
    const G = await import(path.join(JS, "df-ghost.js")), TR = await import(path.join(JS, "df-x-ghostour.js"));
    // モデルを つくる（df-world.js と おなじ かたち）
    const models = {}, K = {h: {
        box: (P, x, y, z, w, h, d, c, ry, rx, rz) => P.push({t: "b", x, y, z, w, h, d, c, ry: ry || 0, rx: rx || 0, rz: rz || 0}),
        cyl: (P, x, y, z, rt, rb, h, c, seg) => P.push({t: "c", x, y, z, rt, rb, h, c, seg: seg || 10}),
        sph: (P, x, y, z, r, c, sy, seg) => P.push({t: "s", x, y, z, r, c, sy: sy || 1, seg: seg || 8, rings: 5}),
        model: (n) => models[n] || (models[n] = {prims: []})}};
    G.ghostBuild(K);
    check(models.gh_stairs && models.gh_stairs.prims.length === 8, "かいだんの モデルが ある");
    const seasons = ["normal", "halloween", "christmas"], allBad = [];
    for(const sea of seasons){
        const P = TR.plan(sea), R = {sea, pl: P, t: 0, flicker: 0, pop: null, F: {}}, g = {t: 0, lookYaw: 0, lookPitch: 0};
        const bad = {eye: [], body: [], floor: [], head: []}; let n = 0, prev = null, maxStep = 0, climbTop = 0;
        for(let t = 0; t <= P.total; t += DT){
            R.t = t; g.t = t; n++;
            const cam = TR.ghostTour.camera(g, R), e = cam.eye, rt = TR.route(sea, t), D = [];
            TR.ghostTour.dyn(g, R, D);
            const SD = []; for(const d of D){ if(!d.m || FLY.test(d.m)) continue; if(Math.hypot(d.x - e[0], d.z - e[2]) > 30) continue; for(const s of solids(d, models)) SD.push(s); }
            const where = {t, n: rt.n, lx: rt.lx, lr: rt.lr, y: e[1]}, W = (o) => Object.assign({}, where, o);
            // ① め
            const hitE = SD.find((s) => inside(s, e, MARGIN_EYE)); if(hitE) bad.eye.push(W({k: hitE.name}));
            // ③ ま下の ゆか（2cm きざみで さがって、 はじめて 立体に あたる ところ）
            let fy = null; for(let y = e[1]; y > -1; y -= .02){ if(SD.some((s) => inside(s, [e[0], y, e[2]], 0))){ fy = y; break; } }
            const h = fy === null ? 99 : e[1] - fy; if(h < EYE_MIN || h > EYE_MAX) bad.floor.push(W({k: fy === null ? "ゆか なし" : h < EYE_MIN ? "ひくい" : "たかい", v: h}));
            if(fy !== null) climbTop = Math.max(climbTop, fy);
            // ② からだ（ゆかの KNEE うえ 〜 め の 30cm した）
            if(fy !== null) for(let y = fy + KNEE; y < e[1] - .3; y += .05){ const hb = SD.find((s) => inside(s, [e[0], y, e[2]], MARGIN_BODY)); if(hb){ bad.body.push(W({k: hb.name, v: y})); break; } }
            // ④ あたまの うえ
            const hh = SD.find((s) => inside(s, [e[0], e[1] + HEAD, e[2]], .05)); if(hh) bad.head.push(W({k: hh.name}));
            if(prev) maxStep = Math.max(maxStep, Math.abs(e[1] - prev[1]));
            prev = e;
        }
        // おなじ へや・おなじ もの ごとに まとめて ひょうじ（なんかい・いつから いつまで・lx の はんい）
        const head = (a) => { const gm = new Map(); for(const b of a){ const key = "へや" + (b.n + 1) + "（" + TR.ROOMS[b.n].n + "） " + b.k; const o = gm.get(key) || {c: 0, t0: b.t, t1: b.t, x0: b.lx, x1: b.lx, v0: b.v, v1: b.v}; o.c++; o.t1 = b.t; o.x0 = Math.min(o.x0, b.lx); o.x1 = Math.max(o.x1, b.lx); if(b.v !== undefined){ o.v0 = Math.min(o.v0, b.v); o.v1 = Math.max(o.v1, b.v); } gm.set(key, o); }
            return [...gm].slice(0, SHOW).map(([k, o]) => k + " ×" + o.c + "  t=" + o.t0.toFixed(1) + "〜" + o.t1.toFixed(1) + "  lx=" + o.x0.toFixed(1) + "〜" + o.x1.toFixed(1) + (o.v0 !== undefined ? "  (" + o.v0.toFixed(2) + "〜" + o.v1.toFixed(2) + ")" : "")).join("\n      "); };
        check(bad.eye.length === 0, sea + "：め が 立体の なかに 入る " + bad.eye.length + "かい\n      " + head(bad.eye));
        check(bad.body.length === 0, sea + "：からだ（め〜ゆか）が 立体を つきぬける " + bad.body.length + "かい\n      " + head(bad.body));
        check(bad.floor.length === 0, sea + "：め の たかさが ゆか／かいだんに あって いない " + bad.floor.length + "かい\n      " + head(bad.floor));
        check(bad.head.length === 0, sea + "：あたまの すぐ うえに 立体 " + bad.head.length + "かい\n      " + head(bad.head));
        check(climbTop > 2, sea + "：げんかんホールの かいだんを のぼる（いちばん たかい ゆか " + climbTop.toFixed(2) + "m）");
        check(maxStep / DT < 2.5, sea + "：め の たかさが きゅうに かわらない（たての はやさ さいだい " + (maxStep / DT).toFixed(2) + "m／びょう）");
        console.log("  " + sea + "：" + n + "かい しらべた／いちばん たかい ゆか " + climbTop.toFixed(2) + "m");
    }
    // ---- まえぶたい（エレベーターの へや）：とびらが ひらいて、 まえへ すすむ ところ ----
    { const PRE = await import(path.join(JS, "df-x-ghostpre.js"));
      for(const sea of seasons){ let be = 0, bf = 0, first = "";
        for(let go = 0; go <= 1.0001; go += .02){
            const R = {sea, t: 30, th: {c1: [1, .8, .4], c2: [.5, 1, .85]}, st: {gh_01: 0, gh_04: 0, gh_07: 20}, pre: {step: 0, dark: 0, door: 1, stretch: 1, go}}, g = {t: 30, lookYaw: 0, lookPitch: 0}, D = [];
            const e = PRE.ghostPre.camera(g, R).eye; PRE.ghostPre.dyn(g, R, D);
            const SD = []; for(const d of D) if(d.m && !FLY.test(d.m)) for(const s of solids(d, models)) SD.push(s);
            const hit = SD.find((s) => inside(s, e, MARGIN_EYE)); if(hit){ be++; first = first || "go=" + go.toFixed(2) + " [" + hit.name + "]"; }
            let fy = null; for(let y = e[1]; y > -1; y -= .02) if(SD.some((s) => inside(s, [e[0], y, e[2]], 0))){ fy = y; break; }
            if(fy === null || e[1] - fy < EYE_MIN || e[1] - fy > 1.75){ bf++; first = first || "go=" + go.toFixed(2) + " ゆか " + (fy === null ? "なし" : (e[1] - fy).toFixed(2)); }
        }
        check(be === 0 && bf === 0, sea + "：まえぶたいで とびらを でる とき かべ・とびらに ふれず、 ゆかの うえを すすむ（" + first + "）");
      } }
    console.log((ng ? "✗" : "✔") + " df-ghostour-clip-test  OK " + ok + " / NG " + ng);
    process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
