// ===== スターゲイザー・スカイフォール：のりもの 3分の じかんわり・パターン26しゅ・えんしゅつの よてい（2026-12-14）=====
//  ・のっている じかん（エレベーターの なか）は 3分（180びょう）。 1かい → 100かい（てっぺん）まで のぼって、 さいごは 100かいから 1かいまで いっきに らっか。
//  ・パターンは 20しゅ（ふだん）＋ クリスマス せんよう 6しゅ（12月）。 のるたびに ランダム。 えんしゅつの じゅんばんも まいかい ちがう。
//  ・「きょくに あわせて おちる」パターンは、 ながれている きょくの いちを みて、 きょくの くぎり（はんぶん・3ぶんの2・おわり）に らっかを あわせる。
//  ・いやな いきものは ひとつも でない。 ぜんぶ ひかり・ゆき・プレゼント・ほしの えんしゅつ。
import {clamp, lerp, ease} from "./df-xlib.js";

export const RIDE_END = 180;                 // エレベーターの なかの のりじかん（びょう）
export const TOP_FLOOR = 100;

// ---- パターン：n＝なまえ ／ st＝のぼる とちゅうで とまる かい（0〜3こ）／ d＝ガクンの ふかさ（m）／ bn＝さいごの バウンド（m）／ F＝らっかの びょう
//   hang＝らっかの とちゅうで ひっかかって とまる かい（0＝なし）／ th＝えんしゅつの テーマ ／ sync＝1 なら きょくに あわせる ／ xm＝1 は クリスマス せんよう
export const PAT = [
    {n: "レベル13で ちらちら", st: [13], d: [8, 14], bn: 9, F: 1.7, th: "storm"},
    {n: "ちょうど はんぶんで ストップ", st: [50], d: [6, 12], bn: 9, F: 1.8, th: "calm"},
    {n: "ガクン ガクンと さんかい", st: [33, 66], d: [12, 22, 10], bn: 11, F: 1.7, th: "storm"},
    {n: "そうっと ちいさな ガクン", st: [7], d: [3, 5], bn: 6, F: 2.1, th: "calm"},
    {n: "ふいうちの おおきな ガクン", st: [66], d: [20, 6], bn: 10, F: 1.6, th: "blackout"},
    {n: "レベル88の ふしぎな ひかり", st: [88], d: [10, 16], bn: 8, F: 1.8, th: "aurora"},
    {n: "ふわふわ バウンド", st: [21], d: [5, 9], bn: 16, F: 2.0, th: "rainbow"},
    {n: "ぜんりょく ドロップ", st: [40], d: [16, 26], bn: 12, F: 1.5, th: "storm"},
    {n: "ひみつの レベル42", st: [42], d: [9, 18], bn: 9, F: 1.7, th: "aurora"},
    {n: "ラッキー レベル77", st: [77], d: [14, 8], bn: 13, F: 1.7, th: "gold"},
    {n: "ほしふる ながれぼし（きょくに あわせて）", st: [30, 85], d: [7, 12], bn: 10, F: 1.8, th: "comet", sync: 1},
    {n: "はなびの よる（きょくに あわせて）", st: [18, 59], d: [6, 10], bn: 9, F: 1.8, th: "fireworks", sync: 1},
    {n: "とちゅうで ひっかかる ドロップ", st: [25], d: [9, 15], bn: 9, F: 1.6, th: "calm", hang: 40},
    {n: "にじいろの てんもんだい", st: [55], d: [6, 10], bn: 12, F: 1.9, th: "rainbow"},
    {n: "みっつの ストップ", st: [10, 45, 80], d: [9, 15], bn: 9, F: 1.7, th: "fireworks"},
    {n: "まっくらやみの ドロップ", st: [], d: [18], bn: 8, F: 2.0, th: "blackout"},
    {n: "ランタンの そら（きょくに あわせて）", st: [35], d: [5, 8], bn: 10, F: 2.0, th: "lantern", sync: 1},
    {n: "いなずまの シンフォニー（きょくに あわせて）", st: [60], d: [10, 14, 8], bn: 11, F: 1.6, th: "storm", sync: 1},
    {n: "きらきら ひかりの あめ", st: [28, 72], d: [6, 11], bn: 10, F: 1.8, th: "glitter"},
    {n: "ゆっくり ながい らっか", st: [50], d: [4, 7], bn: 7, F: 2.6, th: "aurora"},
    // ---- クリスマス せんよう（12月）----
    {n: "ホワイト クリスマス", st: [24], d: [7, 12], bn: 10, F: 1.8, th: "xsnow", xm: 1},
    {n: "ほしの ツリー（きょくに あわせて）", st: [48], d: [8, 14], bn: 10, F: 1.8, th: "xstar", xm: 1, sync: 1},
    {n: "プレゼントの あめ", st: [36, 70], d: [6, 10], bn: 12, F: 1.9, th: "xgift", xm: 1},
    {n: "サンタの そり（きょくに あわせて）", st: [55], d: [9, 13], bn: 10, F: 1.7, th: "xsleigh", xm: 1, sync: 1},
    {n: "ジングル ベル", st: [12, 64], d: [5, 9, 7], bn: 11, F: 1.8, th: "xbells", xm: 1},
    {n: "ひかりの ガーランド", st: [30], d: [8, 12], bn: 9, F: 1.7, th: "xlights", xm: 1, hang: 45}
];
export const PAT_N = PAT.length;

// ---- テーマごとの えんしゅつの ならび（おもみ）。 k＝おなじ名前 の えんしゅつ ----
//   bolt＝いなずま／bigbolt＝おおきな いなずま／salvo＝はなびの れんぞく／aurora＝オーロラ／snow＝ふぶき／comet＝ながれぼし／lantern＝ランタン／rainbow＝にじ／dark＝まっくら
//   gifts＝プレゼントの あめ／star＝ほしの ツリー／sleigh＝そり／bells＝ベル／garland＝ガーランド／glitter＝きらきら／gold＝きんいろの かみふぶき
export const THEMES = {
    storm: {bolt: 5, bigbolt: 2, salvo: 1, dark: 1, aurora: 1, snow: 0},
    calm: {bolt: 1, bigbolt: 1, salvo: 2, aurora: 2, comet: 2, rainbow: 1, glitter: 1},
    blackout: {bolt: 3, bigbolt: 2, dark: 3, comet: 1, salvo: 1},
    aurora: {aurora: 5, bolt: 2, comet: 2, glitter: 1, rainbow: 1},
    rainbow: {rainbow: 4, salvo: 2, glitter: 2, bolt: 1, gold: 1},
    gold: {gold: 3, bolt: 3, bigbolt: 2, salvo: 2, glitter: 2},
    comet: {comet: 5, aurora: 2, glitter: 2, bolt: 1, lantern: 1},
    fireworks: {salvo: 6, bolt: 1, gold: 1, glitter: 1, rainbow: 1},
    lantern: {lantern: 5, comet: 2, glitter: 2, aurora: 1, salvo: 1},
    glitter: {glitter: 4, gold: 2, salvo: 2, rainbow: 1, comet: 1},
    xsnow: {snow: 5, bells: 2, garland: 2, glitter: 1, bolt: 1, salvo: 1},
    xstar: {star: 5, snow: 2, garland: 1, bells: 1, glitter: 2, salvo: 1},
    xgift: {gifts: 5, snow: 2, bells: 2, garland: 1, gold: 1, salvo: 1},
    xsleigh: {sleigh: 5, snow: 2, bells: 2, garland: 1, glitter: 1, salvo: 1},
    xbells: {bells: 5, snow: 2, garland: 2, gifts: 1, star: 1, salvo: 1},
    xlights: {garland: 5, snow: 2, star: 1, glitter: 2, salvo: 1, bells: 1}
};
// クリスマスの きせつ（12月）なら、どの パターンにも ゆき・ベル・ガーランドを すこし たす
export const XMAS_EXTRA = {snow: 3, bells: 2, garland: 2, star: 1, gifts: 1, sleigh: 1};

const rs = (s) => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---- パターンを えらぶ（さっきと おなじ ものは さける。クリスマスの 12月は せんよう パターンを おおめに）----
export function pickPatIndex(last, xmasOn, forced){
    if(forced != null && forced >= 0 && forced < PAT.length) return forced | 0;
    const pool = [];
    for(let i = 0; i < PAT.length; i++){ if(PAT[i].xm && !xmasOn) continue; if(i === last) continue; const w = PAT[i].xm ? 3 : 1; for(let k = 0; k < w; k++) pool.push(i); }
    return pool[Math.floor(Math.random() * pool.length)] | 0;
}

// ---- じかんわり：1かい → 100かい（とちゅうの ストップ）→ てっぺんの ショー → ガクン → 100かいから 1かいへ らっか → フィナーレ ----
//  musicTf＝きょくに あわせた「らっかの はじまり」（びょう・なければ null）
export function buildTM(P, musicTf){
    const legs = [], T = {};
    let t = 1.6, f = 1;
    T.rise1 = t;
    const speed = 2.3;                                   // 1びょうに すすむ かい
    const stopT = [];
    const stops = (P.st || []).filter((x) => x > 2 && x < 98).sort((a, b) => a - b);
    for(const s of stops){
        const dur = Math.max(5, (s - f) / speed);
        legs.push({t0: t, t1: t + dur, k: "ease", a: f, b: s}); t += dur;
        const hold = 5.4 + (s % 3) * .6;
        stopT.push({t0: t, t1: t + hold, f: s}); legs.push({t0: t, t1: t + hold, k: "hold", a: s, b: s, sw: .06, fq: 21}); t += hold; f = s;
    }
    const dTop = Math.max(8, (TOP_FLOOR - f) / speed);
    legs.push({t0: t, t1: t + dTop, k: "ease", a: f, b: TOP_FLOOR}); t += dTop;
    T.top = t; T.stops = stopT; T.stop1 = stopT.length ? stopT[0].t0 : -1;
    T.open = T.top + .8; T.view = T.open + 1.1;
    // ---- さいごの ぶぶんを うしろから つめる（らっかの はじまり tf を きめる）----
    const nd = (P.d || []).length || 2, drops = P.d && P.d.length ? P.d : [8, 14];
    const pre = 8.2 + (nd - 2) * 2.2;                    // warn → fall
    const hang = P.hang ? 4.6 : 0;
    const F = P.F || 1.7;
    const tail = 13.2 + (F - 1.7);                       // fall → end（ふつう）
    let tf = RIDE_END - tail - hang - 12;                // フィナーレに 12びょう のこす
    if(musicTf != null && isFinite(musicTf)) tf = clamp(musicTf, T.view + 30 + pre, RIDE_END - tail - hang - 2);
    tf = Math.max(tf, T.view + 28 + pre);
    T.fall = tf; T.warn = tf - pre; T.close = T.warn + 1.0;
    T.drops = []; let dt = T.close + 2.4;
    for(let i = 0; i < nd; i++){ T.drops.push({t: dt, d: drops[i], dur: 1.6 + i * .1}); dt += 2.2; }
    T.d1 = T.drops[0].t; T.d2 = T.drops[Math.min(1, nd - 1)].t;
    T.shout = tf - 2.0;
    T.F = F;
    // top の ほぞん（ショーの ぶぶん）：open → warn
    legs.push({t0: T.top, t1: T.warn + 1.0, k: "hold", a: TOP_FLOOR, b: TOP_FLOOR, sw: .05, fq: 3.3, sw2: 1.6, sw2t: T.warn});
    legs.push({t0: T.warn + 1.0, t1: T.close + 2.4, k: "hold", a: TOP_FLOOR, b: TOP_FLOOR, sw: .08, fq: 3.3});
    for(const dd of T.drops){ legs.push({t0: dd.t, t1: dd.t + dd.dur, k: "gk", a: TOP_FLOOR, depth: dd.d}); legs.push({t0: dd.t + dd.dur, t1: dd.t + 2.2, k: "hold", a: TOP_FLOOR, b: TOP_FLOOR, sw: 0, fq: 1}); }
    legs.push({t0: T.drops[nd - 1].t + 2.2, t1: tf - .8, k: "hold", a: TOP_FLOOR, b: TOP_FLOOR, sw: .03, fq: 9});
    legs.push({t0: tf - .8, t1: tf, k: "up", a: TOP_FLOOR, b: TOP_FLOOR + .9});                // ちょっと のぼる（ためる）
    // ---- らっか：100かい → 1かい ----
    T.hang = 0;
    if(P.hang){
        T.hang = P.hang; const t1 = tf + F * .62;
        legs.push({t0: tf, t1, k: "fall", a: TOP_FLOOR + .9, b: P.hang});
        T.hangT0 = t1; T.hangT1 = t1 + .45 + 4.0;
        legs.push({t0: t1, t1: t1 + .45, k: "brake", a: P.hang, b: P.hang - 1.2});
        legs.push({t0: t1 + .45, t1: T.hangT1, k: "hold", a: P.hang - 1.2, b: P.hang - 1.2, sw: .08, fq: 17});
        T.fall2 = T.hangT1; const F2 = F * .62;
        legs.push({t0: T.fall2, t1: T.fall2 + F2, k: "fall", a: P.hang - 1.2, b: "m6"});
        T.landStart = T.fall2 + F2;
    } else {
        legs.push({t0: tf, t1: tf + F, k: "fall", a: TOP_FLOOR + .9, b: "m6"});
        T.landStart = tf + F;
    }
    const L0 = T.landStart;
    T.photo = (P.hang ? T.fall2 : tf) + .9;
    T.land = L0 + 1.2; T.bounce = T.land + 1.3; T.rest = T.bounce + 1.2; T.open2 = T.rest + .5; T.bye = T.open2 + .5; T.again = T.bye + 4.7;
    legs.push({t0: L0, t1: T.land, k: "brake", a: "m6", b: "m0"});
    legs.push({t0: T.land, t1: T.bounce, k: "brake", a: "m0", b: "bn"});
    legs.push({t0: T.bounce, t1: T.rest, k: "sq", a: "bn", b: "m0"});
    T.end = RIDE_END; T.finale = T.open2 + 1.0; T.legs = legs.sort((x, y) => x.t0 - y.t0);
    return T;
}

// ---- たかさ：かい（1〜100）→ y。 yAt は のりものの ゆれ（スウェイ）も ふくむ ----
export const floorToY = (fl, a) => a.y0 + (fl - 1) / 99 * (a.H - .02 - a.y0);
export const floorOfY = (y, a) => clamp(Math.round((y - a.y0) / (a.H - .02 - a.y0) * 99 + 1), 1, TOP_FLOOR);
const shape = (u, depth) => u < .55 ? depth * Math.pow(u / .55, 2) : depth * (1 - ease((u - .55) / .45));
export function yAtPlan(E, a, P, T){
    const y0 = a.y0, val = (v) => v === "bn" ? y0 + P.bn : typeof v === "string" ? y0 + (+v.slice(1)) : floorToY(v, a);
    if(E < T.rise1) return y0;
    const legs = T.legs;
    for(let i = 0; i < legs.length; i++){
        const L = legs[i]; if(E < L.t0 || E >= L.t1) continue;
        const u = (E - L.t0) / (L.t1 - L.t0), ya = val(L.a), yb = L.k === "gk" ? 0 : val(L.b);
        switch(L.k){
            case "ease": return lerp(ya, yb, ease(u));
            case "hold": { const sw = (L.sw2t && E > L.sw2t ? L.sw2 : 1) * L.sw; return ya + sw * Math.sin(E * L.fq); }
            case "gk": return ya - shape(u, L.depth);
            case "up": return ya + (yb - ya) * ease(u);
            case "fall": return ya + (yb - ya) * u * u;
            case "brake": return lerp(ya, yb, 1 - Math.pow(1 - u, 2));
            case "sq": return lerp(ya, yb, u * u);
        }
    }
    // さいごの さいごは 1かいで ちいさく ゆれる
    const last = T.rest || 0; return y0 + Math.max(0, .35 * Math.exp(-(E - last) * 5)) * Math.abs(Math.sin((E - last) * 20));
}
export function fallVmax(a, P, T){
    const y0 = a.y0, val = (v) => v === "bn" ? y0 + P.bn : typeof v === "string" ? y0 + (+v.slice(1)) : floorToY(v, a); let m = 20;
    for(const L of T.legs) if(L.k === "fall") m = Math.max(m, 2 * Math.abs(val(L.b) - val(L.a)) / (L.t1 - L.t0));
    return m;
}

// ---- ドア：しまるのは「のりこみ」「とちゅうの ストップ」「らっかの まえ」だけ ----
export function doorShuts(T){
    const s = [[-1, 2.4]];
    for(const q of T.stops) s.push([q.t0 + 1.2, q.t0 + 3.6]);
    s.push([T.close, T.close + 2.2]);
    if(T.hang) s.push([T.hangT0 + .5, T.hangT0 + 2.2]);
    return s;
}
export function doorOpenAt(E, T){
    let c = 0; for(const [s0, e0] of doorShuts(T)){ c = Math.max(c, clamp((E - s0) / .45, 0, 1) - clamp((E - e0) / .45, 0, 1)); }
    return clamp(1 - c, 0, 1);
}

// ---- きょくに あわせる：ながれている きょくの いちから、 らっかの はじまりを きめる ----
//  mus＝{pos, dur}（いまの きょくの いち・ながさ）。 returns tf（びょう・E いち）か null
export function musicDropTime(mus, T0, P){
    try{
        if(!mus || !isFinite(mus.dur) || !isFinite(mus.pos) || mus.dur < 60) return null;
        const probe = buildTM(P, null);                                      // ふつうの じかんわり
        const lo = probe.view + 28 + 8.2 + 2, hi = RIDE_END - 13.2 - (P.hang ? 4.6 : 0) - 2;
        const cand = [.5, .625, .75, .875].map((q) => mus.dur * q).concat([mus.dur - 9]);
        const rem = (c) => c - mus.pos - T0;                                // いま からの のこり
        let best = null;
        for(const c of cand){ const e = rem(c); if(e >= lo && e <= hi){ if(best == null || Math.abs(e - (lo + hi) / 2) < Math.abs(best - (lo + hi) / 2)) best = e; } }
        return best;
    }catch(_e){ return null; }
}

// ---- えんしゅつの スケジュール：てっぺんの ショー（open+1.5 〜 warn-1）を ならべる。 まいかい すこしずつ ちがう ----
const roll = (w, r) => { const ks = Object.keys(w); let sum = 0; for(const k of ks) sum += w[k]; let x = r() * sum; for(const k of ks){ x -= w[k]; if(x < 0) return k; } return ks[0]; };
export function planShow(P, T, xmasOn, seed){
    const r = rs(seed * 7919 + 31), th = Object.assign({}, THEMES[P.th] || THEMES.calm);
    if(xmasOn && !P.xm){ for(const k of Object.keys(XMAS_EXTRA)) th[k] = (th[k] || 0) + XMAS_EXTRA[k]; }
    const cues = [], t0 = T.view + 1.2, t1 = T.warn - 1.4;
    const durOf = {bolt: 0, bigbolt: 0, salvo: 6, aurora: 16, snow: 14, comet: 8, lantern: 16, rainbow: 14, dark: 1.6, gifts: 12, star: 14, sleigh: 11, bells: 6, garland: 16, glitter: 12, gold: 2};
    let t = t0, last = "", same = 0;
    const ov = {};                                              // しゅるいごとに おなじ えんしゅつが かさならない ように
    while(t < t1 - 2){
        let k = roll(th, r), n = 0; while((k === last || (ov[k] && ov[k] > t)) && n++ < 6) k = roll(th, r);
        const dur = durOf[k] + (durOf[k] > 2 ? r() * 4 : 0), e = {t, k, dur: Math.min(dur, t1 - t + 4), seed: Math.floor(r() * 1e6), big: k === "bigbolt"};
        if(k === "bolt" || k === "bigbolt"){ const nb = k === "bigbolt" ? 1 : 1 + Math.floor(r() * 3); for(let i = 0; i < nb; i++) cues.push({t: t + i * (.35 + r() * .6), k: "bolt", big: k === "bigbolt", seed: Math.floor(r() * 1e6), az: (r() - .5) * 2.2, el: .35 + r() * .35}); }
        else cues.push(e);
        ov[k] = t + (k === "bolt" || k === "bigbolt" ? 0 : dur * .8);
        last = k; same = 0;
        t += 3.2 + r() * 4.6;
    }
    // あらしの いりぐち（かならず 1どは いなずまが ひかる）／てっぺんの フィナーレ（はなび れんぞく）
    cues.push({t: T.warn - 3.2, k: "salvo", dur: 6, seed: Math.floor(r() * 1e6)});
    if(P.th === "storm" || P.th === "blackout" || P.th === "gold") cues.push({t: T.warn - .2, k: "bolt", big: true, seed: 5, az: 0, el: .5});
    // らっかの あいだ：いなずまが ならぶ（らっか）
    const nf = (P.th === "storm" ? 7 : P.th === "blackout" ? 5 : 3) + (xmasOn ? 1 : 0);
    for(let i = 0; i < nf; i++) cues.push({t: T.fall - .5 + (2.4) * ((i + .2 + r() * .6) / nf), k: "bolt", big: false, seed: Math.floor(r() * 1e6), az: (r() - .5) * 2.2, el: .35 + r() * .35});
    cues.push({t: T.fall + .3, k: "bolt", big: true, seed: 11, az: 0, el: .5});
    if(xmasOn || P.xm){ cues.push({t: T.fall + .2, k: "bells", dur: 4, seed: 3}); cues.push({t: T.fall - 8, k: "snow", dur: 12, seed: 7}); }
    // フィナーレ（おりたあと）：はなび・かみふぶき
    cues.push({t: T.open2 + .6, k: "salvo", dur: 8, seed: 21}); cues.push({t: T.open2 + 5, k: "gold", dur: 2, seed: 22}); cues.push({t: T.open2 + 8, k: "salvo", dur: 8, seed: 23});
    if(xmasOn || P.xm){ cues.push({t: T.open2 + 1, k: "snow", dur: 14, seed: 24}); cues.push({t: T.open2 + 3, k: "gifts", dur: 10, seed: 25}); cues.push({t: T.open2 + 6, k: "bells", dur: 6, seed: 26}); }
    cues.sort((x, y) => x.t - y.t);
    return cues;
}
export const CUE_TEXT = {
    salvo: "🎆 はなび！", aurora: "🌌 オーロラ", snow: "❄️ ふぶき", comet: "🌠 ながれぼし", lantern: "🏮 ランタンが のぼるよ", rainbow: "🌈 にじ", dark: "", gifts: "🎁 プレゼントの あめ！", star: "⭐ ほしの ツリー", sleigh: "🎅 サンタの そりが とおるよ", bells: "🔔 リンリン リン", garland: "🎄 ひかりの ガーランド", glitter: "✨ きらきら", gold: "🎊 きんいろの かみふぶき"
};
export const isXmasDate = (d) => { const m = d.getMonth() + 1, day = d.getDate(); return m === 12 && day <= 26; };
