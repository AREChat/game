// ===== スターゲイザー・スカイフォール：のりもの 3分の じかんわり・パターン26しゅ・えんしゅつの よてい（2026-12-14／12-15 ぜんめん つくりなおし）=====
//  ・のっている じかん（エレベーターの なか）は 3分（180びょう）。 ゆっくり のぼるのは ナシ！ ぐいーんと いっきに のぼって、 すとーんと おちて、 また のぼる…を くりかえす。
//  ・てっぺん（100かい）の みわたしは 10びょう ていど。 さいごは かならず 100かいから 1かいまで いっきに らっか。
//  ・うごきの タイプ（mv）：rush＝1→100かいを いっきに ／ tens＝ガタガタ ステップ ロケット ／ yoyo＝1かい⇔50かいを じょうげ ／ hop＝みっつの ジャンプ ／ pend＝100かい⇔1かいの おおきな ふりこ ／ chaos＝ばらばら おおあばれ
//  ・パターンは 20しゅ（ふだん）＋ クリスマス せんよう 6しゅ（12月）。 のるたびに ランダム。 うごきの じゅんばんも まいかい ちがう。
//  ・「きょくに あわせて おちる」パターンは、 ながれている きょくの いちを みて、 きょくの くぎり（はんぶん・3ぶんの2・おわり）に らっかを あわせる。
//  ・いやな いきものは ひとつも でない。 ぜんぶ ひかり・ゆき・プレゼント・ほしの えんしゅつ。
import {clamp, lerp, ease} from "./df-xlib.js";

export const RIDE_END = 108;                 // エレベーターの なかの のりじかん（びょう）：1分48秒（2027-01-02：てっぺんから 前へ すべり出す「星の回廊」18びょうを たした）
export const TOP_FLOOR = 100;
export const LOOK_SEC = 8;                   // てっぺんの みわたし（びょう）
export const GAL_SEC = 18;                   // てっぺんから 前へ すべり出して、うしろへ 引きもどされる 時間（星の回廊）
export const fallDur = (F) => 4.6 + (F || 1.7) * 1.9;   // さいごの らっかの ながさ（びょう）：ゆっくり 7〜8びょうで おちる（2026-12-20）
export const preOf = (nd) => 1.0 + 2.2 + 3.0 * nd + 1.4;   // warn → fall（ガクンの かんかく 3びょう）
export const tailOf = (P) => { const FD = fallDur(P.F), nd = (P.d || []).length || 2; return FD + 10.7 + (P.hang ? FD * .24 + 4.45 : 0); };   // fall → end（ちゃくち・ドア・ひとこと）
export const LO_TF = 38;                     // らっかの はじまりの いちばん はやい じかん（pre を のぞく）

// ---- パターン：n＝なまえ ／ mv＝うごきの タイプ ／ st＝とちゅうで ガクンと とまる かい（0〜1こ）／ d＝ガクンの ふかさ（m）／ bn＝さいごの バウンド（m）／ F＝らっかの びょう
//   hang＝らっかの とちゅうで ひっかかって とまる かい（0＝なし）／ th＝えんしゅつの テーマ ／ sync＝1 なら きょくに あわせる ／ xm＝1 は クリスマス せんよう
export const PAT = [
    {n: "いっきに てっぺん！ ロケット", mv: "rush", st: [], d: [8, 14], bn: 9, F: 1.7, th: "storm"},
    {n: "ガタガタ ステップ ロケット", mv: "tens", st: [], d: [6, 12], bn: 9, F: 1.8, th: "calm"},
    {n: "1階⇔50階ヨーヨー（きょくに あわせて）", mv: "yoyo", st: [], d: [12, 22, 10], bn: 11, F: 1.7, th: "fireworks", sync: 1},
    {n: "さんだん ロケット ジャンプ", mv: "hop", st: [], d: [8, 12], bn: 8, F: 1.7, th: "storm"},
    {n: "ふいうちの大きな ガクン", mv: "chaos", st: [66], d: [20, 6], bn: 10, F: 1.6, th: "blackout"},
    {n: "レベル88の不思議な光", mv: "hop", st: [88], d: [10, 16], bn: 8, F: 1.8, th: "aurora"},
    {n: "ふわふわ バウンド ヨーヨー", mv: "yoyo", st: [], d: [5, 9], bn: 16, F: 2.0, th: "rainbow"},
    {n: "ぜんりょく ドロップ ふりこ", mv: "pend", st: [], d: [16, 26], bn: 12, F: 1.5, th: "storm"},
    {n: "秘密の レベル42", mv: "chaos", st: [42], d: [9, 18], bn: 9, F: 1.7, th: "aurora"},
    {n: "ラッキー ジグザグ ステップ", mv: "tens", st: [], d: [14, 8], bn: 13, F: 1.7, th: "gold"},
    {n: "ほしふる流れ星ふりこ（きょくに あわせて）", mv: "pend", st: [], d: [7, 12], bn: 10, F: 1.8, th: "comet", sync: 1},
    {n: "はなびの よる ジャンプ（きょくに あわせて）", mv: "hop", st: [], d: [6, 10], bn: 9, F: 1.8, th: "fireworks", sync: 1},
    {n: "途中で ひっかかる ドロップ", mv: "rush", st: [], d: [9, 15], bn: 9, F: 1.6, th: "calm", hang: 40},
    {n: "にじいろの ステップ", mv: "tens", st: [], d: [6, 10], bn: 12, F: 1.9, th: "rainbow"},
    {n: "三つの ストップ ジャンプ", mv: "hop", st: [45], d: [9, 15], bn: 9, F: 1.7, th: "fireworks"},
    {n: "まっくらやみの おおぶり", mv: "pend", st: [], d: [18], bn: 8, F: 2.0, th: "blackout"},
    {n: "ランタンの そら ヨーヨー（きょくに あわせて）", mv: "yoyo", st: [], d: [5, 8], bn: 10, F: 2.0, th: "lantern", sync: 1},
    {n: "いなずまの シンフォニー（きょくに あわせて）", mv: "chaos", st: [], d: [10, 14, 8], bn: 11, F: 1.6, th: "storm", sync: 1},
    {n: "きらきら光の ステップ", mv: "tens", st: [], d: [6, 11], bn: 10, F: 1.8, th: "glitter"},
    {n: "ぐるぐる大暴れ", mv: "chaos", st: [], d: [4, 7], bn: 7, F: 2.0, th: "aurora"},
    // ---- クリスマス せんよう（12月）----
    {n: "ホワイト クリスマス ステップ", mv: "tens", st: [], d: [7, 12], bn: 10, F: 1.8, th: "xsnow", xm: 1},
    {n: "星の ツリー ヨーヨー（きょくに あわせて）", mv: "yoyo", st: [], d: [8, 14], bn: 10, F: 1.8, th: "xstar", xm: 1, sync: 1},
    {n: "プレゼントの あめ ジャンプ", mv: "hop", st: [], d: [6, 10], bn: 12, F: 1.9, th: "xgift", xm: 1},
    {n: "サンタの そり ふりこ（きょくに あわせて）", mv: "pend", st: [], d: [9, 13], bn: 10, F: 1.7, th: "xsleigh", xm: 1, sync: 1},
    {n: "ジングル ベル大暴れ", mv: "chaos", st: [], d: [5, 9, 7], bn: 11, F: 1.8, th: "xbells", xm: 1},
    {n: "光の ガーランド ロケット", mv: "rush", st: [30], d: [8, 12], bn: 9, F: 1.7, th: "xlights", xm: 1, hang: 45}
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

// ---- じかんわり：1かい → （のぼる・おちる・とまる…を くりかえす）→ てっぺん 10びょう → また うごく → ガクン → 100かいから 1かいへ らっか → フィナーレ ----
//  musicTf＝きょくに あわせた「らっかの はじまり」（びょう・なければ null）／ seed＝まいかい ちがう うごきの たね
const MV_A = {rush: 1, tens: 1, yoyo: 1, hop: 1, pend: 1, chaos: 1};
const upDur = (d) => clamp(1.4 + d / 9, 1.6, 12.5);         // のぼる じかん（ゆっくり：1びょうに 9かい ほど）
const dnDur = (d) => clamp(1.4 + d / 9, 1.6, 12.5);         // おりる じかん（ゆっくり）
const mvDur = (a, b) => b >= a ? upDur(b - a) : dnDur(a - b);
const fin = (f, end) => f === end ? 0 : mvDur(f, end);        // さいごの しあげに かかる じかん
const PAUSE = 0.45;

// ひとつ うごかす（のぼる＝ease ／ おちる＝dive）
function mover(C, legs, ev, g, dur, tag){
    const up = g >= C.f;
    legs.push({t0: C.t, t1: C.t + dur, k: up ? "ease" : "dive", a: C.f, b: g});
    ev.push({t: C.t, t1: C.t + dur, k: up ? "rush" : "dive", a: C.f, b: g, tag: tag || ""});
    C.t += dur; C.f = g;
}
function holdFor(C, legs, dur, sw, fq){ if(!(dur > .0005)) return; legs.push({t0: C.t, t1: C.t + dur, k: "hold", a: C.f, b: C.f, sw: sw == null ? .05 : sw, fq: fq || 9}); C.t += dur; }
function jolt(C, legs, ev, depth){ const dur = 1.5; legs.push({t0: C.t, t1: C.t + dur, k: "gk", a: C.f, depth}); ev.push({t: C.t, t1: C.t + dur, k: "jolt", a: C.f, b: C.f}); C.t += dur; }
// ---- 「10かいずつ」が バレバレに ならないよう、 1だんの はばも じかんも バラバラ（10の ばいすうは さける）。 おなじ f から はじめれば おなじ ならび ----
const STEP_SZ = [13, 8, 17, 11, 9, 15, 12, 7, 14, 18, 6, 16];
const stepSz = (f, i) => STEP_SZ[(Math.floor(f) + i * 5) % STEP_SZ.length];
const stepDur = (i) => .8 + (i % 3) * .25;
const stepHold = (i) => .25 + (i % 4) * .08;
const nextStep = (x, g, dir, i) => { const sz = stepSz(x, i); let n = dir > 0 ? Math.min(g, x + sz) : Math.max(g, x - sz); if(Math.abs(g - n) < 5) n = g; return n; };
function stepsTo(C, legs, ev, g){                              // バラバラの はばで カチカチ（g まで）
    const dir = g >= C.f ? 1 : -1, f0 = C.f; let i = 0;
    while(dir > 0 ? C.f < g : C.f > g){
        const nf = nextStep(f0 + (C.f - f0), g, dir, i), du = stepDur(i);
        legs.push({t0: C.t, t1: C.t + du, k: "stp", a: C.f, b: nf}); ev.push({t: C.t, t1: C.t + du, k: "step", a: C.f, b: nf, i}); C.t += du; C.f = nf;
        if(C.f !== g) holdFor(C, legs, stepHold(i), .04, 14);
        i++;
    }
}
const stepsDur = (f, g) => { let n = 0, x = f, t = 0; const dir = g >= f ? 1 : -1; while(dir > 0 ? x < g : x > g){ x = nextStep(x, g, dir, n); t += stepDur(n); n++; if(x !== g) t += stepHold(n - 1); } return t; };

// うごきの ぶぶんを 「dur びょう」で ちょうど うめる。 さいごは endF（100）へ。 style＝どの うごきを おおく するか
const WEIGHTS = {
    rush: {rushUp: 3, dive: 3, yoyo: 2, stepsDown: 1, jolt: 1},
    tens: {stepsUp: 3, stepsDown: 3, rushUp: 1, dive: 1, jolt: 1},
    yoyo: {yoyo: 5, jolt: 1, dive: 1, rushUp: 1},
    hop: {rushUp: 3, dive: 2, jolt: 2, stepsUp: 1, yoyo: 1},
    pend: {bigdive: 4, bigrush: 4, dive: 1, rushUp: 1, jolt: 1},
    chaos: {rushUp: 2, dive: 2, stepsUp: 1, stepsDown: 1, yoyo: 2, jolt: 2, bigdive: 1, bigrush: 1}
};
function fillSeg(C, legs, ev, stops, style, dur, endF, r, stall){
    const tEnd = C.t + dur, W = WEIGHTS[style] || WEIGHTS.chaos;
    let guard = 0, lastName = "";
    while(guard++ < 80){
        const rem = tEnd - C.t, f = C.f, c = [];
        const add = (name, w, d, end, run) => { if(w > 0 && d + PAUSE + fin(end, endF) <= rem) c.push({name, w, d, run}); };
        if(stall && stall.left > 0 && C.t >= stall.at && 3.8 + fin(f, endF) <= rem){
            stall.left--; stall.used = true;
            const t0 = C.t; holdFor(C, legs, 3.8, .07, 17); stops.push({t0, t1: C.t, f}); continue;
        }
        if(f <= 85){ const g = Math.min(100, f + 20 + Math.floor(r() * (100 - f - 19))); add("rushUp", W.rushUp, upDur(g - f), g, () => mover(C, legs, ev, g, upDur(g - f))); }
        if(f >= 25){ const g = Math.max(1, f - 20 - Math.floor(r() * Math.max(1, f - 21))); add("dive", W.dive, dnDur(f - g), g, () => mover(C, legs, ev, g, dnDur(f - g))); }
        if(f >= 60){ const g = 1 + Math.floor(r() * 12); add("bigdive", W.bigdive, dnDur(f - g), g, () => mover(C, legs, ev, g, dnDur(f - g), "big")); }
        if(f <= 40){ const g = 100 - Math.floor(r() * 8); add("bigrush", W.bigrush, upDur(g - f), g, () => mover(C, legs, ev, g, upDur(g - f), "big")); }
        if(f <= 70){ const g = Math.min(100, f + 10 * (3 + Math.floor(r() * 4))); add("stepsUp", W.stepsUp, stepsDur(f, g), g, () => stepsTo(C, legs, ev, g)); }
        if(f >= 40){ const g = Math.max(1, f - 10 * (3 + Math.floor(r() * 4))); add("stepsDown", W.stepsDown, stepsDur(f, g), g, () => stepsTo(C, legs, ev, g)); }
        if(f <= 70){ const hi = Math.min(100, f + 25 + Math.floor(r() * 35)), d1 = upDur(hi - f) + dnDur(hi - f) + .3; add("yoyo", W.yoyo, d1, f, () => { mover(C, legs, ev, hi, upDur(hi - f)); holdFor(C, legs, .3, .04, 14); mover(C, legs, ev, f, dnDur(hi - f)); }); }
        if(f >= 10 && lastName !== "jolt") add("jolt", W.jolt, 1.5, f, () => jolt(C, legs, ev, 3 + Math.floor(r() * 6)));
        if(!c.length) break;
        let sum = 0; for(const x of c) sum += x.w;
        let q = r() * sum, pick = c[0]; for(const x of c){ q -= x.w; if(q < 0){ pick = x; break; } }
        lastName = pick.name; pick.run(); holdFor(C, legs, Math.min(PAUSE * (.5 + r()), tEnd - C.t - fin(C.f, endF) - .02), .04, 12);
        if(tEnd - C.t < 1) break;
    }
    // さいごの しあげ：endF まで
    let rem = tEnd - C.t;
    if(C.f !== endF){
        const fd = Math.min(fin(C.f, endF), Math.max(.9, rem));
        const fill = rem - fd;
        if(fill > .05){ if(fill >= 1.6 && C.f >= 10){ jolt(C, legs, ev, 4); holdFor(C, legs, tEnd - fd - C.t, .06, 15); } else holdFor(C, legs, fill, .06, 15); }
        mover(C, legs, ev, endF, tEnd - C.t);
    } else holdFor(C, legs, rem, .06, 15);
    C.t = tEnd;
}

// ---- はじめの ぶぶん（1かい → 100かい）：タイプごとの ひっさつ ----
function openSeg(C, legs, ev, stops, P, avail, r){
    const mv = P.mv in MV_A ? P.mv : "chaos";
    if(mv === "rush" || mv === "pend"){ mover(C, legs, ev, TOP_FLOOR, upDur(99), "big"); return; }          // いきなり 1かい → 100かい！
    if(mv === "tens"){ stepsTo(C, legs, ev, TOP_FLOOR); return; }                                          // 10かいずつ 100かいまで
    if(mv === "yoyo"){                                                                                      // 1かい ⇔ 50かい を じょうげ
        const hi = 40 + Math.floor(r() * 10), n = avail < 44 ? 1 : 2;
        for(let i = 0; i < n; i++){ mover(C, legs, ev, hi, upDur(hi - 1), "big"); holdFor(C, legs, .25, .04, 14); mover(C, legs, ev, 1, dnDur(hi - 1), "big"); holdFor(C, legs, .25, .04, 14); }
        mover(C, legs, ev, TOP_FLOOR, upDur(100 - 1), "big"); return;
    }
    if(mv === "hop"){                                                                                       // 3〜4かいの ジャンプ（まんなかで ガクン）
        const n = 3 + (r() < .5 ? 1 : 0), w = [];
        for(let i = 1; i < n; i++) w.push(Math.round(100 * i / n + (r() - .5) * 8));
        for(const g of w){ mover(C, legs, ev, g, upDur(g - C.f)); jolt(C, legs, ev, 4 + Math.floor(r() * 5)); }
        mover(C, legs, ev, TOP_FLOOR, upDur(TOP_FLOOR - C.f)); return;
    }
    fillSeg(C, legs, ev, stops, "chaos", Math.min(avail, 20 + r() * 10), TOP_FLOOR, r, null);                 // chaos
}

export function buildTM(P, musicTf, seed){
    const r = rs((((seed == null ? Math.random() * 1e9 : seed) | 0) + 1013) >>> 0);
    const legs = [], ev = [], stops = [], T = {}, C = {t: 1.6, f: 1};
    T.rise1 = C.t;
    // ---- さいごの ぶぶんを うしろから つめる（らっかの はじまり tf を きめる）----
    const nd = (P.d || []).length || 2, drops = P.d && P.d.length ? P.d : [8, 14];
    const pre = preOf(nd);                                    // warn → fall
    const F = fallDur(P.F), hang = 0;
    const tail = tailOf(P);                                   // fall → end（ちゃくち・ドア・ひとこと。 フィナーレは なし）
    const lo = LO_TF + GAL_SEC + pre;
    let tf = RIDE_END - tail;
    if(musicTf != null && isFinite(musicTf)) tf = clamp(musicTf, lo, RIDE_END - tail);
    tf = Math.max(tf, lo);
    T.warn = tf - pre; T.close = T.warn + 1.0;
    const avail = T.warn - C.t - LOOK_SEC - GAL_SEC;          // てっぺんの みわたし・星の回廊 いがいの うごきの じかん
    // ---- A：1かい → 100かい ----
    const stall = P.st && P.st.length ? {left: 1, at: 0, used: false} : null;
    openSeg(C, legs, ev, stops, P, avail, r);
    const durA = C.t - T.rise1;
    // ---- てっぺん：10びょうの みわたし ----
    T.top = C.t; T.open = T.top + .8; T.view = T.open + 1.1; T.lkEnd = T.top + LOOK_SEC;
    legs.push({t0: T.top, t1: T.lkEnd, k: "hold", a: TOP_FLOOR, b: TOP_FLOOR, sw: .05, fq: 3.3});
    T.gal0 = T.lkEnd; T.gal1 = T.gal0 + GAL_SEC; legs.push({t0: T.gal0, t1: T.gal1, k: "hold", a: TOP_FLOOR, b: TOP_FLOOR, sw: .02, fq: 2.2}); C.t = T.gal1; C.f = TOP_FLOOR;
    // ---- B：のぼる・おちる・とまる…（あと ガクンの まえまで 100かいに もどる）----
    if(stall) stall.at = C.t + (T.warn - C.t) * .3;
    fillSeg(C, legs, ev, stops, P.mv in MV_A ? P.mv : "chaos", T.warn - C.t, TOP_FLOOR, r, stall);
    T.stops = stops; T.stop1 = stops.length ? stops[0].t0 : -1; T.durA = durA;
    // ---- らっかの まえ：ドアが しまり、 ガクン ガクン ----
    T.drops = []; let dt = T.close + 2.2;
    for(let i = 0; i < nd; i++){ T.drops.push({t: dt, d: drops[i], dur: 2.3 + i * .1}); dt += 3.0; }
    T.d1 = T.drops[0].t; T.d2 = T.drops[Math.min(1, nd - 1)].t;
    T.fall = tf; T.shout = tf - 2.0; T.F = F; T.FD = F;
    legs.push({t0: T.warn, t1: T.drops[0].t, k: "hold", a: TOP_FLOOR, b: TOP_FLOOR, sw: .07, fq: 3.3});
    for(const dd of T.drops){ legs.push({t0: dd.t, t1: dd.t + dd.dur, k: "gk", a: TOP_FLOOR, depth: dd.d}); legs.push({t0: dd.t + dd.dur, t1: dd.t + 3.0, k: "hold", a: TOP_FLOOR, b: TOP_FLOOR, sw: 0, fq: 1}); }
    legs.push({t0: T.drops[nd - 1].t + 3.0, t1: tf - .8, k: "hold", a: TOP_FLOOR, b: TOP_FLOOR, sw: .03, fq: 9});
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
    T.photo = (P.hang ? T.fall2 : tf) + F * (P.hang ? .62 : 1) * .6;
    T.land = L0 + 1.2; T.bounce = T.land + 1.3; T.rest = T.bounce + 1.2; T.open2 = T.rest + .5; T.bye = T.open2 + .5; T.again = T.bye + 4.7;
    legs.push({t0: L0, t1: T.land, k: "brake", a: "m6", b: "m0"});
    legs.push({t0: T.land, t1: T.bounce, k: "brake", a: "m0", b: "bn"});
    legs.push({t0: T.bounce, t1: T.rest, k: "sq", a: "bn", b: "m0"});
    T.end = RIDE_END; T.finale = T.open2 + 1.0; T.legs = legs.sort((x, y) => x.t0 - y.t0); T.ev = ev.sort((x, y) => x.t - y.t);
    return T;
}

// ---- 前後の うごき：かごが 前（扉の むき）へ 何m 出て いるか ----
//   星の回廊：ゆっくり 前へ → はずみを つけて → うしろへ 引きもどされる。 ガクンと ちゃくちでは 前へ ぐっと 出て もどる
export const galZ = (u) => u <= .8 || u >= GAL_SEC ? 0 : u < 6.2 ? 13 * ease((u - .8) / 5.4) : u < 13.2 ? 13 + 4 * ease((u - 6.2) / 7) : u < 14 ? 17 + .8 * Math.sin((u - 13.2) / .8 * Math.PI) : u < 17 ? 17 * (1 - ease((u - 14) / 3)) : -.12 * Math.sin(clamp(u - 17, 0, 1) * Math.PI);
export function zOffAt(E, T){
    if(!T || T.gal0 == null) return 0;
    let z = E > T.gal0 && E < T.gal1 ? galZ(E - T.gal0) : 0;
    const lurch = (t0, dur, A) => { const v = (E - t0) / dur; if(v > 0 && v < 1) z += A * Math.sin(v * Math.PI); };
    for(const d of T.drops) lurch(d.t, d.dur * .55, .8);
    for(const v of T.ev) if(v.k === "jolt") lurch(v.t, .9, .55);
    lurch(T.land, 1.0, .45);
    return z;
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
            case "stp": { const c = u - 1, up = yb > ya && L.b < TOP_FLOOR, p = up ? 1 + 3.2 * c * c * c + 2.2 * c * c : 1 - c * c; return ya + (yb - ya) * p; }   // いきすぎて ぴたっと（バウンド）
            case "hold": { const sw = (L.sw2t && E > L.sw2t ? L.sw2 : 1) * L.sw; return ya + sw * Math.sin(E * L.fq); }
            case "gk": return ya - shape(u, L.depth);
            case "up": return ya + (yb - ya) * ease(u);
            case "fall": return ya + (yb - ya) * u * u;
            case "dive": { const p = u < .7 ? u * u / .7 : .7 + 2 * (u - .7) - (u - .7) * (u - .7) / .3; return ya + (yb - ya) * p; }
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
    for(const q of T.stops) s.push([q.t0 + .4, q.t0 + 3.2]);
    s.push([T.close, T.close + 2.2]);
    if(T.hang) s.push([T.hangT0 + .5, T.hangT0 + 2.2]);
    return s;
}
// ---- らっかの あいだ ドアが「ばたん！ ぱかっ！」と ひらいたり しまったり（ぜんぶ らっか・おおきな ドロップ）----
const FLAP_HZ = 1.1;                           // 1びょうに 1.1かい（ゆっくりに あわせて） ひらいて しまる
export function flapWindows(T){
    if(T._flap) return T._flap;
    const w = [];
    if(T.hang){ w.push([T.fall - .1, T.hangT0 + .35]); w.push([T.fall2 - .05, T.landStart + .35]); }
    else w.push([T.fall - .1, T.landStart + .35]);
    for(const v of T.ev || []){ if(v.k === "dive" && Math.abs(v.b - v.a) >= 30 && v.t1 - v.t > 1.1) w.push([v.t + .2, v.t1 - .1]); }
    return (T._flap = w);
}
export function flapState(E, T){
    for(const [t0, t1] of flapWindows(T)){
        if(E < t0 || E >= t1) continue;
        const ph = (E - t0) * FLAP_HZ, v = Math.cos(ph * Math.PI * 2);
        return {on: true, idx: Math.floor(ph * 2), open: clamp(.5 + .5 * clamp(v * 2.4, -1, 1), 0, 1), t0, t1};
    }
    return {on: false, idx: -1, open: 1};
}
export function doorOpenAt(E, T){
    let c = 0; for(const [s0, e0] of doorShuts(T)){ c = Math.max(c, clamp((E - s0) / .45, 0, 1) - clamp((E - e0) / .45, 0, 1)); }
    const base = clamp(1 - c, 0, 1), fl = flapState(E, T);
    return fl.on ? Math.min(base, fl.open) : base;
}

// ---- きょくに あわせる：ながれている きょくの いちから、 らっかの はじまりを きめる ----
//  mus＝{pos, dur}（いまの きょくの いち・ながさ）。 returns tf（びょう・E いち）か null
export function musicDropTime(mus, T0, P){
    try{
        if(!mus || !isFinite(mus.dur) || !isFinite(mus.pos) || mus.dur < 60) return null;
        const nd = (P.d || []).length || 2, pre = preOf(nd);
        const lo = LO_TF + GAL_SEC + pre, hi = RIDE_END - tailOf(P);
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
    const cues = [], t0 = T.rise1 + 2.2, t1 = T.warn - 1.4;
    const durOf = {bolt: 0, bigbolt: 0, salvo: 5, aurora: 12, snow: 10, comet: 7, lantern: 12, rainbow: 10, dark: 1.2, gifts: 9, star: 10, sleigh: 9, bells: 5, garland: 12, glitter: 9, gold: 2};
    let t = t0, last = "", same = 0;
    const ov = {};                                              // しゅるいごとに おなじ えんしゅつが かさならない ように
    while(t < t1 - 2){
        let k = roll(th, r), n = 0; while((k === last || (ov[k] && ov[k] > t)) && n++ < 6) k = roll(th, r);
        const dur = durOf[k] + (durOf[k] > 2 ? r() * 3 : 0), e = {t, k, dur: Math.min(dur, t1 - t + 4), seed: Math.floor(r() * 1e6), big: k === "bigbolt"};
        if(k === "bolt" || k === "bigbolt"){ const nb = k === "bigbolt" ? 1 : 1 + Math.floor(r() * 3); for(let i = 0; i < nb; i++) cues.push({t: t + i * (.35 + r() * .6), k: "bolt", big: k === "bigbolt", seed: Math.floor(r() * 1e6), az: (r() - .5) * 2.2, el: .35 + r() * .35}); }
        else cues.push(e);
        ov[k] = t + (k === "bolt" || k === "bigbolt" ? 0 : dur * .7);
        last = k; same = 0;
        t += 1.8 + r() * 2.8;                                   // ぜんたいに びっしり（まえより 2ばい ちかく）
    }
    // ---- うごき（のぼる・おちる・ガクン）に あわせた ひかり ----
    const stormy = P.th === "storm" || P.th === "blackout" || P.th === "gold", xm = xmasOn || P.xm;
    let nUp = 0, nDn = 0;
    for(const v of T.ev || []){
        if(v.t > T.warn - 1) continue;
        const span = Math.abs((v.b || 0) - (v.a || 0));
        if(v.k === "rush" && span >= 40){ nUp++; cues.push({t: v.t1 - .15, k: "salvo", dur: 2.4, seed: Math.floor(r() * 1e6)}); if(xm && nUp % 2 === 0) cues.push({t: v.t1, k: "bells", dur: 4, seed: nUp}); else if(nUp % 3 === 0) cues.push({t: v.t1, k: "gold", dur: 2, seed: nUp + 9}); }
        if(v.k === "dive" && span >= 30){ nDn++; if(stormy || r() < .55) cues.push({t: v.t + .1, k: "bolt", big: span >= 60, seed: Math.floor(r() * 1e6), az: (r() - .5) * 2.2, el: .35 + r() * .35}); if(xm && nDn % 2 === 1) cues.push({t: v.t + .3, k: "gifts", dur: 6, seed: nDn + 3}); }
    }
    // てっぺんでは かならず はなび（みわたしの はじまり）
    cues.push({t: T.open + .6, k: "salvo", dur: 5.5, seed: Math.floor(r() * 1e6)});
    if(xm) cues.push({t: T.open + .2, k: "snow", dur: 9, seed: 17});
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
    // 星の回廊の あいだは、いなずまと くらく なる 演出を 入れない（大きな 文字や かげで、まわりの 景色が かくれない ように）
    return T.gal0 == null ? cues : cues.filter((c) => !((c.k === "bolt" || c.k === "dark") && c.t > T.gal0 - 1.6 && c.t < T.gal1 + .3));
}
export const CUE_TEXT = {
    salvo: "🎆 はなび！", aurora: "🌌 オーロラ", snow: "❄️ ふぶき", comet: "🌠 流れ星", lantern: "🏮 ランタンが のぼるよ", rainbow: "🌈 虹", dark: "", gifts: "🎁 プレゼントの あめ！", star: "⭐ 星の ツリー", sleigh: "🎅 サンタの そりが とおるよ", bells: "🔔 リンリン リン", garland: "🎄 光の ガーランド", glitter: "✨ きらきら", gold: "🎊 金色の かみふぶき"
};
export const isXmasDate = (d) => { const m = d.getMonth() + 1, day = d.getDate(); return m === 12 && day <= 25; };
