// ===== スリルの「あばれ」エンジン（2026-12-05）=====
//  コスモクルーズ（パイロットが はちゃめちゃに そうじゅう）・チーズいせき（インディ ふうの ドタバタ）・スカイ・ドロップで つかう 共通の しくみ。
//  ・plan()    ：1つの 場面の あいだに 「あばれる できごと」を いくつか ならべる（たて ゆれ・ぐるぐる・おちる・ひっくりかえる…）。 おなじ たねなら おなじ ならび。
//  ・at()      ：いまの じかんの カメラの ゆれ（roll／pitch／yaw／dx／dy／fov／shake）を 返す。 カメラの 計算に たすだけ。
//  ・shout()   ：できごとに あわせた ひめいの せりふを えらぶ（おなじ せりふは つづけて 出さない）。
//  ぜんぶ ひらがなの せりふ。 むし（昆虫など）は ぜったいに 出さない。
import {TAU, clamp, ease, rng} from "./df-xlib.js";
export {TL} from "./df-x-thrill-lines.js";
const sn = Math.sin, PI = Math.PI;

// できごとの しゅるい：d＝ながさ(びょう)
export const KINDS = {
    drop:  {d: 2.6, pitch: -.52, dy: -3.4, fov: 16, shake: .9, loud: 1},     // ストンと おちる（ふわっと うく かんじ）
    spin:  {d: 2.5, roll: TAU, fov: 8, shake: .35, loud: 1},                 // ぐるりと 1かいてん
    loop:  {d: 3.2, pitch: -TAU, fov: 10, shake: .4, loud: 1},               // たてに くるっと（さかさまに なる）
    lurch: {d: 1.5, roll: .62, dx: 2.0, yaw: .22, fov: 5, shake: .55},       // ぐらっと よこへ ふられる
    whip:  {d: 1.1, roll: -.38, yaw: -.36, dx: -1.6, fov: 7, shake: .7},     // ぐいっと ふりまわす
    jolt:  {d: .9, pitch: .16, dy: .5, shake: 1.0},                          // ガタンと はねる
    bank:  {d: 2.2, roll: -.9, dx: 1.2, yaw: .1, fov: 4, shake: .3}          // おおきく かたむく
};
// 横ゆれ（ぐらっと よこへ ふられる・ぐいっと ふりまわす・おおきく かたむく）は やめた（2026-12-07）：「バグ」と まちがえられたため
export const SIDE = ["lurch", "whip", "bank"];
const LOUD = Object.keys(KINDS).filter((k) => KINDS[k].loud);

// t0〜t1 の あいだに、 gap びょうごとに 1つ（ゆらぎ つき）。 mix＝つかう しゅるいと おもみ。 loudMax＝ぐるぐる・おちる 系の さいだいかず
export function plan(seed, t0, t1, gap, mix, loudMax){
    const r = rng((seed * 7919 + 13) >>> 0), keys = [], ev = []; let loud = 0;
    for(const [k, w] of Object.entries(mix || {drop: 2, spin: 1, loop: 1, jolt: 3})) { if(SIDE.indexOf(k) >= 0) continue; for(let i = 0; i < w; i++) keys.push(k); }
    if(!keys.length) keys.push("jolt");
    let t = t0 + r() * gap * .6, last = "";
    while(t < t1){
        let k = keys[(r() * keys.length) | 0], g = 0; while((k === last || (KINDS[k].loud && loud >= (loudMax == null ? 3 : loudMax))) && g++ < 12) k = keys[(r() * keys.length) | 0];
        if(KINDS[k].loud) loud++;
        const d = KINDS[k].d; if(t + d > t1 + 1) break;
        ev.push({t, d, k, dir: r() < .5 ? -1 : 1, amp: .8 + r() * .5, id: ev.length}); last = k; t += gap * (.7 + r() * .6) + d * .5;
    }
    return ev;
}
// いまの ゆれ（足しあわせ）。 events が なければ ぜんぶ 0
export function at(events, u, calm){   // calm＝true：うえしたの ゆれ（ガタン）・ふるえ・よこゆれを カメラに ださない（チーズいせき・コスモクルーズ。2026-12-09）
    const o = {roll: 0, pitch: 0, yaw: 0, dx: 0, dy: 0, fov: 0, shake: 0, on: null, ph: 0};
    if(!events) return o;
    for(const e of events){
        const k = (u - e.t) / e.d; if(k < 0 || k > 1) continue; const K = KINDS[e.k], a = e.amp, s = sn(k * PI), q = ease(k);
        if(K.roll) o.roll += K.roll * e.dir * (e.k === "spin" ? q : s) * (e.k === "spin" ? 1 : a);
        if(K.pitch && !(calm && e.k === "jolt")) o.pitch += K.pitch * (e.k === "loop" ? q : s) * (e.k === "loop" ? 1 : a);
        if(K.yaw) o.yaw += K.yaw * e.dir * s * a;
        if(K.dx && !calm) o.dx += K.dx * e.dir * s * a;
        if(K.dy && !(calm && e.k === "jolt")) o.dy += K.dy * s * a;
        if(K.fov) o.fov += K.fov * s * a;
        if(K.shake && !calm) o.shake += K.shake * s * a;
        o.on = e; o.ph = k;
    }
    o.shake = Math.min(1.6, o.shake); return o;
}
// ひとつの できごとが はじまった しゅんかん（1回だけ）を ひろう：events[i].fired を つかって 1回ずつ
export function fire(events, u, cb){ if(!events) return; for(const e of events){ if(!e.fired && u >= e.t){ e.fired = 1; cb(e); } } }

// ひめいの せりふを えらぶ。 pool＝id の れつ、 used＝つかった id の Set（R.used）。 ぜんぶ つかったら また はじめから
export function shout(pool, used, rnd){
    const left = pool.filter((i) => !used.has(i)); const from = left.length ? left : pool; if(!left.length) for(const i of pool) used.delete(i);
    const id = from[Math.floor((rnd ? rnd() : Math.random()) * from.length)]; used.add(id); return id;
}
// できごとの しゅるい → ひめいの せりふ（コスモクルーズ）
export const COSMO_SHOUT = {
    drop: ["z00", "z13", "z06", "z15", "z21", "z24"], spin: ["z02", "z10", "z16", "z25", "z24"], loop: ["z10", "z02", "z12", "z19", "z28"],
    lurch: ["z01", "z05", "z07", "z08", "z18", "z20", "z22"], whip: ["z08", "z05", "z09", "z23", "z26", "z29"], jolt: ["z03", "z11", "z04", "z09", "z20", "z23", "z26"], bank: ["z07", "z17", "z14", "z21", "z27", "z29", "z28"]
};
// チーズいせき：ガクと ミミ
export const CHEESE_SHOUT = {      // 「おちる」「かべが くずれる」「おとしあな」「とげとげ」は ほんとうに その しかけが ある ときだけ（df-x-cheese.js）
    spin: ["j00", "j01"], loop: ["j00"], lurch: ["j05", "j01", "j13"], whip: ["j13", "j06"], jolt: ["j00", "j10"], bank: ["j05", "j13", "j11"]
};
export const isLoud = (k) => LOUD.indexOf(k) >= 0;
export {clamp};
