// ===== やりすぎアドベンチャー：ロボットアームの ような カメラの うごき（2026-12-19）=====
//  みちに そって まえを むくだけでなく、「つかまれて ふりまわされる」うごきを ゾーンごとに ふりつける：
//   あおむけ（うえを みあげる）／うしろむき スライド／ターゲットの まわりを まわる オービット／よこを むきながら こうそく いどう／ドリーズーム（がかくだけ のびる）。
//  すすむ ほうこう と みる ほうこう を べつべつに うごかす。やしきの なかは がかくを せまく（あっぱくかん）、そらへ とびだす しゅんかんは ぐわっと ひろげる（かいほうかん）。
//  ぜんぶ この ゲームの オリジナル。むし・とり・さかな・うさぎは ひとつも でない。
import {clamp} from "./df-xlib.js";
const sst = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
// [ゾーン, はじまり(m), おわり(m), かた, オプション]
export const MOVES = [
    ["bed", 30, 56, "dolly"],
    ["gale", 16, 60, "look", {t: "boss"}],   // 2026-12-23：ねつおにが 火の玉を なげている あいだは、天井では なく ねつおにを 見る（レビュー指摘）
    ["gale", 86, 132, "orbit", {t: "boss"}],
    ["gale", 150, 190, "backslide", {t: "boss"}],   // 2026-12-23：うしろ向きの あいだは、うしろに まわった ねつおにを 見る
    ["office", 36, 68, "sideways", {dir: 1}],
    ["riddle", 96, 160, "backslide"],
    ["riddle", 196, 250, "sideways", {dir: -1}],
    ["cake", 16, 46, "supine"],
    ["dash", 12, 52, "sideways", {dir: -1}],
    ["storm", 112, 160, "orbit", {t: "boss"}],
    ["finale", 12, 52, "orbit", {t: "castle"}],
    ["finale", 62, 84, "supine"]   // 2026-12-23：出口の くらい やねを 見上げて まっ黒に ならないよう、出口の 手前で まえを むく
];
const DOME = {gale: 1, storm: 1, finale: 1, cake: .6};      // ひろい（ドームの ような）くうかん
const INDOOR = {gate: 1, bed: 1, meal: 1, office: 1, riddle: 1, dash: 1, bath: 1, movie: 1};   // やしきの なか
// やしきの なかは がかくを せまく、ドームは ひろく。ゾーンの はじめ（もんを くぐる）で ぎゅっと せまくなり、ドームへ でた しゅんかんは ぐわっと ひろがる。
//  ここは「めざす 値」。じっさいの 画角は df-x-yarisugi.js で 少しずつ 近づける（ゾーンの さかいで 1コマで とばない ように：2026-12-30）
export function zoneLens(zn, s){
    const k = clamp((s - zn.s0) / 10, 0, 1);
    let fov = 0;
    if(INDOOR[zn.id]) fov -= 4;
    if(DOME[zn.id]) fov += 8 * DOME[zn.id] + 16 * Math.exp(-(s - zn.s0) / 9) * DOME[zn.id];
    fov -= 6 * Math.exp(-Math.pow((s - zn.s0 - 1) / 4, 2)) * (zn.id === "gate" ? 0 : 1) * (1 - (DOME[zn.id] ? 1 : 0));
    return {fov, sway: .012 * (1 - k)};
}
// R・S（コース）・s・t・C（{pos, bossPos}）から、カメラへ たす ぶんを かえす
export function armMove(R, S, s, t, C){
    const o = {yaw: 0, pit: 0, roll: 0, fov: 0, lift: 0, back: 0, side: 0, look: null, w: 0};
    const Z = S.Z, bw = C.bossW === undefined ? 1 : C.bossW;   // bw＝ねつおにの 出ぐあい（0〜1）。出た・消えた しゅんかんに 視点が とばないように
    for(const [z, a, b, type, opt] of MOVES){
        const z0 = Z[z].s0, w = sst(z0 + a, z0 + a + 6, s) * (1 - sst(z0 + b - 6, z0 + b, s)); if(w <= .001) continue;
        o.w = Math.max(o.w, w);
        if(type === "supine"){ o.pit += 1.25 * w; o.roll += Math.sin(t * .8) * .3 * w; o.lift -= .45 * w; o.fov += 7 * w; }
        else if(type === "backslide"){ o.yaw += Math.PI * w; o.pit -= .22 * w; o.roll += Math.sin(t * 1.1) * .16 * w; o.fov += 6 * w; o.side += Math.sin(t * .9) * 1.4 * w; const bp = opt && opt.t === "boss" ? C.bossPos(R) : null; if(bp) o.look = {x: bp.x, y: bp.y + bp.sc, z: bp.z, w: w * bw}; }
        else if(type === "sideways"){ o.yaw += (opt && opt.dir || 1) * 1.25 * w; o.roll += (opt && opt.dir || 1) * .24 * w; o.fov += 9 * w; }
        else if(type === "dolly"){ o.fov += 30 * w * Math.sin(w * Math.PI * .5); o.back += 4 * w; }
        else if(type === "look"){ const bp = opt && opt.t === "boss" ? C.bossPos(R) : null; if(bp){ o.look = {x: bp.x, y: bp.y + bp.sc * 1.6, z: bp.z, w: w * bw}; o.roll += Math.sin(t * 1.1) * .1 * w * bw; o.fov += 7 * w * bw; } }
        else if(type === "orbit"){
            let tg = null, k = 1;
            if(opt && opt.t === "boss"){ const bp = C.bossPos(R); if(bp){ tg = {x: bp.x, y: bp.y + bp.sc, z: bp.z}; k = bw; } }
            else if(opt && opt.t === "castle"){ const q = C.pos(Z.finale.s0 + 46, -13); tg = {x: q.x, y: q.y + 11, z: q.z}; }
            if(tg){ tg.w = w * k; o.look = tg; o.side += Math.sin(t * 1.3) * 3.2 * w * k; o.roll += Math.sin(t * 1.3 + 1) * .14 * w * k; o.fov += 5 * w * k; }
        }
    }
    const L = C.lens || (R.zone && zoneLens(R.zone, s));
    if(L){ o.fov += L.fov; o.roll += Math.sin(t * 2.6) * L.sway; }
    return o;
}
