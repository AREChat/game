// ===== ぜんアトラクション共通の キューライン（まち時間）=====
//  2026年11月26日から 導入。のりばに ちかづいて「のる」を おすと、まず キューラインに ならぶ（まち時間が みじかければ すぐ のれる）。
//  E：みんなで かんせい！／時短チケット：とばして すぐ のる。ならんでいる ひとの かずは、まち時間に あわせて ふえたり へったり する。
import {propReady} from "./df-props.js";
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn, lookTip, TICKET_COST, yen} from "./df-xlib.js";
import {makePath} from "./df-path.js";
import {waitMinutes, hasQueue, started, queueSeconds, mood, record, jokeNote, fmtWait} from "./df-wait.js";
import {digitPrims} from "./df-x-cheese-art.js";

import {QX0, QZ0, HALLS, THEMES, hallX, YA_X, HALL_PLANTS} from "./df-qthemes.js";
import {YA_PTS, YA_DARK_Z, YA_SPD, YA_DOOR, yaBuild, yaDyn, yaDoorDyn} from "./df-x-queue-ya.js";
import {STAGE_LAYERS} from "./df-stages.js";
import {hasTheme, thApproach, thBuild, thDyn, thSlots, TH, TH_SPD} from "./df-qth.js";
import {SHOWS, hasStage} from "./df-qth-show.js";
import {speak, stopVoices, preloadVoices, capShow, capHide} from "./df-voice.js";
import {fxModels, fxState, fxTick, fxDyn} from "./df-qth-fx.js";
import {PA_LINES} from "./df-qth-pa.js";
import {dfPeriod, dfYearText} from "./df-date.js";
import {decorModels} from "./df-x-season-decor.js";
import {seasonQueueDyn} from "./df-x-season-queue.js";
import {ZONES} from "./df-data.js";
import {ghostRoomDyn, ghostRoomZone, GQ} from "./df-x-ghostpre.js";
import {ghostSeason} from "./df-ghost.js";
import {vestModels, vestDyn, VEST} from "./df-x-vest.js";
import {stnOn} from "./df-x-station.js";
import {vestAt, envMix} from "./df-x-dock.js";
const QX = QX0, QZ = QZ0;
const kj = (s) => String(s).replace(/チーズいせき/g, "チーズ遺跡").replace(/大ぼうけん/g, "大冒険");   // 2026-12-20：キューの 表示は 漢字で   // みちの もとの いち（ホールごとに SH だけ よこに ずらして つかう）
let SH = 0;
let QP = null, QPW = null, QPY = null, HP = null; const QPT = {};   // QPW：ふつうの ホール／QPY：やりすぎアドベンチャーの 長い みち
const LANES = 4, LH = 15, LS = 4.2;
const DOOR_X = 29.6, DOOR_Z = 18.4, EXIT_SEC = 9;   // プレーショーの あと あるいて いく とびらの いち（ホールの ひがしの かべ）と あるく じかん
//  ゴースト：ホールの とびら → つうろ → エレベーターの へやの まんなか まで、 とまらずに 同じ はやさで あるく（2026-12-21）
const lerpA = (a, b, k) => a + ((((b - a + Math.PI) % TAU) + TAU) % TAU - Math.PI) * k;
const sst = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));
function gxS(pf, t){ if(t <= 0) return 0; if(pf.td <= 0) return pf.v * (t < pf.ta ? t * t / (2 * pf.ta) : pf.ta / 2 + t - pf.ta); if(t < pf.ta) return pf.v * t * t / (2 * pf.ta); if(t < pf.tc) return pf.v * pf.ta / 2 + pf.v * (t - pf.ta); const u = Math.min(t - pf.tc, pf.td); return pf.sc + pf.v * (u - u * u / (2 * pf.td)); }
const exSecOf = (R) => R.gx || R.vx ? R.gExit : EXIT_SEC;
function gxPose(R, ex){   // {x, z, yaw, sp（0〜1）, s}
    const pf = R.gpf, s = Math.min(R.gL, gxS(pf, ex - R.gt0)), [A, D1, F] = R.gpt, k1 = Math.min(1, s / R.gd1);
    const zz = !!R.yar, x = s < R.gd1 ? lerp(A[0], D1[0], k1) : D1[0] + (zz ? 0 : s - R.gd1), z = s < R.gd1 ? lerp(A[1], D1[1], k1) : D1[1] + (zz ? s - R.gd1 : 0);
    const t = ex - R.gt0, sp = t <= 0 ? 0 : t < pf.ta ? t / pf.ta : t < pf.tc || pf.td <= 0 ? 1 : Math.max(0, 1 - (t - pf.tc) / pf.td);
    const yp = lerpA(R.gy1, R.yar ? 0 : Math.PI / 2, sst(R.gd1 - 2.2, R.gd1 + 1.8, s)), yaw = R.gx ? lerpA(yp, 0, sst(R.gL - 3.8, R.gL - .6, s)) : yp;
    return {x, z, yaw, sp, s};
}
function ensure(){
    if(QPW) return;
    const P = [[-24, 0, 0], [-16, 0, 0]];
    for(let k = 0; k < LANES; k++){ const d = k % 2 ? -1 : 1, z = k * LS, ex = d * LH; P.push([(-d * LH + ex) / 2, z, 0], [ex, z, 0]); if(k < LANES - 1) P.push([ex + d * 2.4, z + LS / 2, 0]); P.push([k < LANES - 1 ? ex : ex, z + (k < LANES - 1 ? LS : 0), 0]); }
    P.splice(P.length - 1, 1); P.push([-20, (LANES - 1) * LS, 0]);
    HP = P.map((q) => q.slice());
    QPW = QP = makePath(P.map((q) => [q[0] + QX, q[1] + QZ, q[2]]), false, 10);
    QPY = makePath(YA_PTS.map((q) => [q[0] + QX, q[1] + QZ, q[2]]), false, 10);
}
const thPath = (id) => QPT[id] || (QPT[id] = makePath([...thApproach(id).pts, ...HP, [-10, 14.6, 0], [0, 15.4, 0]].map((q) => [q[0] + QX, q[1] + QZ, q[2]]), false, 10));
const hd = (s, d) => { const P = QP, a = P.at(Math.max(0, s - d)), b = P.at(Math.min(P.total - .01, s + d)); return Math.atan2(b[0] - a[0], b[2] - a[2]); };
const pos = (s, lat) => { const c = QP.at(clamp(s, 0, QP.total - .01)), y = hd(clamp(s, 0, QP.total - .01), .7); return {x: SH + c[0] - Math.cos(y) * (lat || 0), z: c[2] + Math.sin(y) * (lat || 0), yaw: y, h: c[1] || 0}; };
const guestOk = (p, acc, cx, cz) => {   // 2026-12-20：人が カメラ（じぶん）や ほかの人と かさなったり、ロープ・かべを すりぬけたり、わく（ホール）の そとに ならないように
    if((p.x - cx) * (p.x - cx) + (p.z - cz) * (p.z - cz) < 3.4 * 3.4) return false;   // 2026-12-20：じぶんの まわり 3.4m は 人を おかない（まえから くる ように 見える 人と ぶつかる）
    for(let k = 0; k < acc.length; k++){ const dx = acc[k][0] - p.x, dz = acc[k][1] - p.z; if(dx * dx + dz * dz < .8 * .8) return false; }
    const lx = p.x - (QX + SH), lz = p.z - QZ;
    if(lz > (LANES - 1) * LS + 1.3 && lz < (LANES - 1) * LS + 8) return false;   // さいごの 1ほんの みち（プレーショーの へやへ）：のりばの だんの うえ。 ここには ならばない
    if(lz > -LS / 2 - .3 && lz < (LANES - 1) * LS + LS / 2 + .3){      // ホールの なか：ロープの せんを またがない（ロープの すぐ そば も NG）
        for(let j = 0; j <= LANES; j++){ const zr = -LS / 2 + j * LS, open = j > 0 && j < LANES ? ((j - 1) % 2 === 0 ? 1 : -1) : 0, x0 = j === LANES ? 3 : open > 0 ? -18 : -13, x1 = open > 0 ? 13 : 18; if(Math.abs(lz - zr) < .55 && lx > x0 - .6 && lx < x1 + .6) return false; }
        if(lx < -31 + .8 || lx > 31 - .8) return false;                  // よこの かべの そと
    }
    return true;
};
const sq = (R, t) => R.s0 + (QP.total - 3 - R.s0) * clamp(t / R.walk, 0, 1);   // 2026-12-20：とまらずに ずっと あるきつづける（まち時間の あいだ いっていの はやさ。 とちゅうで たちどまらない）

// ===== コスモクルーズの ホール：うちゅうこう（2026-12-16）=====
//  くらい はがねの ゆか・ひかる すじ・てんじょうの ライト・まるい まど・おくに ならぶ コスモ・シャトルの ディスプレイ・ひだりに ロボの こうぼう・みぎに ブリーフィングの モニター
function spaceHall(K, QX, th, L, cz){
    const {box, cyl, sph} = K.h, S = L.solid, GL = L.glow, b = (Q, x, y, z, w, h, d, c, ry) => box(Q, QX + x, y, QZ + z, w, h, d, c, ry || 0);
    // ゆか（2026-12-19：チカチカ たいさく）：レーンは 1まいの つながった 板（すきまの 横かべが ちらつかない）・チェッカーは レーンの そとだけ（かさなりを なくす）
    const FX0 = -23, FX1 = 23, FZ0 = -LS / 2 + .2, FZ1 = (LANES - 1) * LS + LS / 2 - .2, tile = (x0, z0, x1, z1) => { if(x1 - x0 > .05 && z1 - z0 > .05) b(S, (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, .05, z1 - z0, "#232e62"); };
    for(let ix = 0; ix < 15; ix++) for(let iz = 0; iz < 9; iz++) if((ix + iz) % 2){ const x0 = -28 + ix * 4, z0 = -10 + iz * 4, x1 = x0 + 4, z1 = z0 + 4;
        if(x1 <= FX0 || x0 >= FX1 || z1 <= FZ0 || z0 >= FZ1){ tile(x0, z0, x1, z1); continue; }
        tile(x0, z0, Math.min(x1, FX0), z1); tile(Math.max(x0, FX1), z0, x1, z1);
        const mx0 = Math.max(x0, FX0), mx1 = Math.min(x1, FX1); tile(mx0, z0, mx1, Math.min(z1, FZ0)); tile(mx0, Math.max(z0, FZ1), mx1, z1); }
    b(S, 0, 0, (FZ0 + FZ1) / 2, FX1 - FX0, .08, FZ1 - FZ0, "#16204a");
    for(let k = 0; k < LANES; k++){ const z = k * LS; b(GL, 0, .08, z - (LS - 1.1) / 2 + .1, 46, .03, .14, "#46d8ff"); b(GL, 0, .08, z + (LS - 1.1) / 2 - .1, 46, .03, .14, "#46d8ff"); }
    b(S, 0, 6.3, cz, 62, .3, 34, "#0a1030"); for(const z of [-8, -2, 4, 10, 16, 22]){ b(S, 0, 6.1, z, 62, .3, .6, "#1c2858"); b(GL, 0, 5.92, z, 52, .06, .3, "#cfeaff"); }
    for(const x of [-20, -10, 0, 10, 20]) b(S, x, 6.1, cz, .6, .3, 34, "#1c2858");
    for(const sx of [-1, 1]){ b(GL, sx * 30.45, 4.6, cz, .1, .14, 34, "#46d8ff"); b(GL, sx * 30.45, 1.0, cz, .1, .14, 34, "#ffb04a");
        for(let i = 0; i < 5; i++){ const z = -6.4 + i * 6.2; b(S, sx * 30.4, 2.9, z, .24, 2.7, 2.7, "#2a3a7a"); b(S, sx * 30.3, 2.9, z, .2, 2.3, 2.3, "#080c24"); for(let q = 0; q < 6; q++) b(GL, sx * 30.2, 2.9 - 1 + ((q * 37) % 20) / 10, z - 1 + ((q * 53) % 20) / 10, .04, .06, .06, "#ffffff"); } }
    // おくの ステージ：シャトルを かざる だい（しゅっぱつ ゲートの ほうこう）
    cyl(S, QX, 0, QZ + cz + 14.3, 6.2, 6.6, .45, "#2a3566", 24); cyl(GL, QX, .47, QZ + cz + 14.3, 5.9, 5.9, .04, "#46d8ff", 24); cyl(S, QX, .5, QZ + cz + 14.3, 5.2, 5.2, .06, "#121a40", 24);
    for(const sx of [-1, 1]){ b(S, sx * 8.4, 0, cz + 14.3, .5, 5, .5, "#2a3566"); b(GL, sx * 8.4, 5.0, cz + 14.3, .3, .3, .3, "#ffd24a"); }
    // ひだり：ロボの こうぼう（さぎょうだい・たな・はこ）
    b(S, -25, 0, -3.2, 5.6, .9, 2.4, "#3a4678"); b(S, -25, .9, -3.2, 5.8, .12, 2.6, "#5a68a0"); b(S, -25, 0, 2.2, 5.6, .9, 2.4, "#3a4678"); b(S, -25, .9, 2.2, 5.8, .12, 2.6, "#5a68a0");
    for(let i = 0; i < 4; i++){ b(S, -29.6, 1 + i * 1.2, -4 + (i % 2) * 6, .6, .1, 4.6, "#5a68a0"); for(let q = 0; q < 3; q++) b(S, -29.5, 1.2 + i * 1.2, -5.2 + (i % 2) * 6 + q * 1.5, .5, .6, .8, ["#ff8a4a", "#4ad8ff", "#ffd24a", "#c8a0ff"][(i + q) % 4]); }
    b(S, -26.6, 0, 12.8, 3, 1.4, 2.4, "#3a4678"); b(GL, -26.6, 1.42, 12.8, 2.6, .04, 2, "#4aa8ff");   // 2026-12-21：ならぶ 人の とおる ばしょから はなした
    // みぎ：ブリーフィングの モニター（ひかる がめん）
    for(let i = 0; i < 4; i++){ if(i === 2) continue; const z = -5 + i * 6; b(S, 29.4, 2.2, z, .5, 2.6, 4.2, "#101636"); b(GL, 29.1, 2.2, z, .12, 2.1, 3.7, ["#2a6aff", "#2affc0", "#ff6ab4", "#ffb04a"][i]); b(S, 29.0, 2.2, z, .06, .08, 3.4, "#0a1030"); }
    // おくの かべの おおきな ふち（ステージの うえの もん）
    for(const sx of [-1, 1]) b(S, sx * 8.9, 0, cz + 17.1, 1.2, 5.6, .5, "#2a3566"); b(S, 0, 5.4, cz + 17.1, 19, 1.0, .5, "#2a3566"); b(GL, 0, 5.4, cz + 16.8, 17, .3, .1, "#ffd24a");
}
// ホールの なかで うごく もの：ディスプレイの シャトル・ロボの こうぼう・ちかちか
function spaceDyn(D, T, hx){
    const cz2 = (LANES - 1) * LS / 2, sz = QZ + cz2 + 14.3;
    D.push({m: "cs3_shuttle", x: hx, y: 1.45 + .06 * Math.sin(T * 1.2), z: sz, yaw: Math.PI, sx: 1.15, sy: 1.15, sz: 1.15});
    for(const sd of [-1, 1]){ const p = .5 + .5 * Math.sin(T * 5 + sd); D.push({s: "glow", x: hx + sd * 1.2, y: 1.2 + .08 * Math.sin(T * 1.2), z: sz + 3.4, w: 1.6 + p * .4, h: 1.6 + p * .4, c: [1, .6, .2], a: .5 + .3 * p}); }
    for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2 + T * .5; D.push({s: "glow", x: hx + Math.cos(a) * 5.7, y: .6, z: sz + Math.sin(a) * 5.7, w: 1.1, h: 1.1, c: [.4, .85, 1], a: .55 + .3 * Math.sin(T * 3 + i)}); }
    for(let i = 0; i < 7; i++){ const x = -26 + (i % 7) * 8.7; D.push({s: "glow", x: hx + x, y: 5.6, z: QZ + cz2 + Math.sin(i) * 3, w: 7, h: 3, c: [.5, .8, 1], a: .12 + .05 * Math.sin(T * 1.5 + i)}); }
    // ロボの こうぼう
    D.push({m: "cs3_po", x: hx - 25, y: 1.0 + .35 + .1 * Math.sin(T * 2), z: QZ - 3.2, yaw: .6, sx: 1.2, sy: 1.2, sz: 1.2});
    D.push({m: "cs3_do", x: hx - 24.2, y: 1.02, z: QZ + 2.2, yaw: -.5, sx: 1.2, sy: 1.2, sz: 1.2});
    D.push({m: "cs3_fan", x: hx - 23.4, y: 1.5, z: QZ + 2.3, yaw: 0, rx: -.4 + .9 * Math.sin(T * 6), sx: 1.1, sy: 1.1, sz: 1.1});
    D.push({m: "cs2_pico", x: hx - 26.2 + Math.sin(T * .6) * 1.2, y: 2.1 + .1 * Math.sin(T * 1.7), z: QZ - .5, yaw: Math.PI + Math.sin(T * .6), sx: .8, sy: .8, sz: .8});
    D.push({m: "cs2_crate", x: hx - 22.6, y: 1.65, z: QZ - 3.6, yaw: .3, sx: .7, sy: .7, sz: .7});
    for(let i = 0; i < 4; i++){ const ph = (T * .06 + i * .25) % 1; D.push({m: i % 2 ? "cs3_do" : "cs3_po", x: hx - 28 + ph * 4, y: .02 + Math.abs(Math.sin(T * 6 + i)) * .04, z: QZ + 8 + i * 1.6, yaw: Math.PI / 2, sx: .55, sy: .55, sz: .55}); }
    for(let i = 0; i < 12; i++){ const q = (T * .3 + i * .37) % 1; D.push({s: "glow", x: hx - 25 + Math.sin(i * 3) * 1.8, y: 1.3 + q * 2, z: QZ - 3.2 + Math.cos(i * 2) * 1.2, w: .35, h: .35, c: [1, .85, .4], a: Math.sin(q * Math.PI) * .8}); }   // さぎょうの ひばな
    for(let i = 0; i < 4; i++) if(i !== 2) D.push({s: "glow", x: hx + 28.6, y: 2.2, z: QZ - 5 + i * 6, w: 3.4, h: 2.4, c: [[.2, .5, 1], [.2, 1, .75], [1, .4, .7], [1, .7, .3]][i], a: .35 + .15 * Math.sin(T * 2 + i * 1.3)});
}
function hall(K, QX, th, L, stg){
        const {box, cyl, sph, pln} = K.h, S = L.solid, G = L.ground, GL = L.glow;
        const b = (Q, x, y, z, w, h, d, c, ry) => box(Q, QX + x, y, QZ + z, w, h, d, c, ry || 0), cz = (LANES - 1) * LS / 2;
        pln(G, QX, 0, QZ + cz, 62, 34, th.space ? "#1a2248" : "#f0d8a8", 10, 6);
        if(!th.space) for(let i = -3; i <= 3; i++) for(const sz of [-1, 1]){ if(stg && sz > 0 && Math.abs(i) <= 1) continue; b(S, i * 9, 0, cz + sz * 16, .5, 6.4, .5, "#8a5a2a"); }   // はしら（ステージの ある ホールは、 ステージ前の はしらを たてない＝絵を つきぬけない）
        if(!th.space) for(let i = 0; i < 14; i++) b(S, -28 + i * 4.3, 6.6, cz, 4.3, .3, 34, i % 2 ? th.stripe : "#fff4e0");                // しましまの やね
        if(!th.space) for(let i = 0; i < 40; i++){ const x = -28 + i * 1.5; cyl(GL, QX + x, 6.0, QZ + cz + (i % 2 ? 10 : -10), .12, .12, .1, "#ffe27a", 4); sph(GL, QX + x, 6.0, QZ + cz + (i % 2 ? 10 : -10), .2, ["#ffe27a", "#ff9aca", "#9ad8ff"][i % 3], 1, 5); }
        for(let j = 0; j <= LANES; j++){ const z = -LS / 2 + j * LS, open = j > 0 && j < LANES ? ((j - 1) % 2 === 0 ? 1 : -1) : 0, x0 = j === LANES ? 3 : open > 0 ? -18 : -13, x1 = open > 0 ? 13 : 18;   /* いちばん おくの ロープは、さいごの みち（プレーショーの へやへ）が とおる ところを あける */
            for(let x = x0; x <= x1; x += 3){ cyl(S, QX + x, 0, QZ + z, .1, .12, .9, "#d8d8e8", 6); sph(S, QX + x, 1.0, QZ + z, .15, "#ffd24a", 1, 6); } b(S, (x0 + x1) / 2, .75, z, x1 - x0, .06, .06, "#e83a4a"); }
        b(S, -31, 0, cz, .5, 6.4, 34, th.wall);
        { const o0 = DOOR_Z - 1.175, o1 = DOOR_Z + 1.175, z0 = cz - 17, z1 = cz + 17;   // ひがしの かべ：とびらの ところは ほんとうに とおれる（2026-12-21）
          b(S, 31, 0, (z0 + o0) / 2, .5, 6.4, o0 - z0, th.wall); b(S, 31, 0, (o1 + z1) / 2, .5, 6.4, z1 - o1, th.wall); b(S, 31, 3.7, DOOR_Z, .5, 2.7, o1 - o0, th.wall); }
        // プレーショーの あと あるいて いく 「のりばへの とびら」（2026-12-21：ひがしの かべ・ステージの よこ）。ひらく とびらの はは dyn で
        { const DX = DOOR_X + .5, DZ0 = DOOR_Z; b(S, DX, 0, DZ0 - 1.35, .5, 4.1, .35, "#7a4a1a"); b(S, DX, 0, DZ0 + 1.35, .5, 4.1, .35, "#7a4a1a"); b(S, DX, 3.7, DZ0, .5, .45, 3.05, "#c98a1a"); b(S, DX - .05, 4.25, DZ0, .3, .5, 1.6, "#ffd24a");
          b(GL, DX + .25, 3.9, DZ0, .06, .12, 2.7, "#ffe27a"); sph(GL, QX + DX - .3, 4.5, QZ + DZ0, .38, "#ffe27a", 1, 8); pln(G, QX + DX - 1.6, .05, QZ + DZ0, 3, 3, "#ffe9a8", 1, 1); }
        b(S, 0, 0, cz + 17.4, 62, 6.4, .5, th.wall); for(let i = 0; i < 6; i++) b(S, -22 + i * 9, 1.4, cz + 17.1, 5, 3.4, .1, th.ban[i]);   // かべの バナー
        if(!th.space) for(const [x, z] of HALL_PLANTS){ cyl(S, QX + x, 0, QZ + z, .5, .6, 1.2, "#c8744a", 8); sph(S, QX + x, 2.0, QZ + z, 1.2, "#58b84a", 1, 7); }
        // ===== ごうかな かざり（ぜんアトラクション きょうつう）=====
        if(th.space) spaceHall(K, QX, th, L, cz); else { const GOLD = "#ffd24a", DGOLD = "#c98a1a", y_ = (Q, x, y, z, rt, rb, h, c, seg) => cyl(Q, QX + x, y, QZ + z, rt, rb, h, c, seg || 10), o_ = (Q, x, y, z, r, c, sy, seg) => sph(Q, QX + x, y, QZ + z, r, c, sy || 1, seg || 7), fl = (x, z, w, d, c, y) => pln(G, QX + x, y, QZ + z, w, d, c, 1, 1);
            // ゆか：チェッカー と 赤い じゅうたん（レーンごと）、金の ふち
            for(let ix = 0; ix < 15; ix++) for(let iz = 0; iz < 9; iz++) if((ix + iz) % 2) fl(-28 + ix * 4, -10 + iz * 4, 4, 4, "#e8c870", .015);
            for(let k = 0; k < LANES; k++){ const z = k * LS; fl(0, z, 46, LS - .4, th.carpet, .03); fl(0, z - (LS - 1.1) / 2 + .1, 46, .2, GOLD, .04); fl(0, z + (LS - 1.1) / 2 - .1, 46, .2, GOLD, .04); fl(0, z, 46, .12, "#ff8a8a", .04); }
            // はしら（金の かざり）・ステンドグラス・はち植え（ぎゃくがわの かべ ぎわ）
            for(const sx of [-1, 1]){ const x = sx * 30.2;
                for(let i = 0; i < 6; i++){ const z = -9.5 + i * 6.2; b(S, sx * 30.4, 0, z, 1.4, .5, 1.4, "#7a4a1a"); y_(S, sx * 30.2, .5, z, .45, .5, 5.3, "#f6e4b4", 12); b(S, sx * 30.2, 5.7, z, 1.3, .4, 1.3, GOLD); b(S, sx * 30.2, 6.1, z, 1.5, .4, 1.5, DGOLD); y_(S, sx * 30.2, 1.0, z, .55, .55, .12, GOLD, 12); }
                for(let i = 0; i < 5; i++){ const z = -6.4 + i * 6.2, gc = ["#8ad0ff", "#ffb0e0", "#a8ffd0", "#ffe27a", "#d8b0ff"][i]; b(S, sx * 30.55, 3.0, z, .2, 3.0, 3.6, GOLD); b(GL, sx * 30.4, 3.0, z, .08, 2.6, 3.2, gc); b(S, sx * 30.3, 3.0, z, .1, 2.6, .12, GOLD); b(S, sx * 30.3, 3.0, z, .1, .12, 3.2, GOLD); }
                for(const z of [-4, 6.3, sx > 0 ? 13.2 : 16.6]){ y_(S, sx * 28.6, 0, z, .45, .36, .7, "#c8582a", 10); o_(S, sx * 28.6, 1.5, z, .8, "#3fa84a", 1, 7); o_(S, sx * 28.9, 1.15, z + .3, .5, "#52c05a", 1, 6); for(let f = 0; f < 4; f++) o_(S, sx * 28.6 + Math.cos(f * 1.7) * .7, 1.7 + (f % 2) * .3, z + Math.sin(f * 1.7) * .7, .13, ["#ff8aa8", "#fff27a", "#ffffff", "#ffa05a"][f], 1, 5); } }
            // てんじょう：金の はり ＋ シャンデリア ＋ かざりばた
            for(const z of [-8, -2, 4, 10, 16, 22]) { b(S, 0, 6.2, z, 62, .4, .6, DGOLD); }
            for(const x of [-18, 0, 18]) b(S, x, 6.2, cz, .6, .4, 34, DGOLD);
            for(const z of [-2, cz, 14.6]){ y_(S, 0, 5.6, z, .07, .07, 1.0, "#6a4a1a", 4); y_(S, 0, 5.1, z, .5, .4, .6, GOLD, 10); o_(S, 0, 5.0, z, .55, "#ffe27a", 1, 8); o_(GL, 0, 5.0, z, 1.6, "#fff0b0", .8, 8);
                for(let a = 0; a < 8; a++){ const an = a / 8 * TAU, ax = Math.cos(an) * 2.0, az = Math.sin(an) * 2.0; b(S, ax / 2, 4.95, z + az / 2, 2.0, .08, .08, GOLD, -an); y_(S, ax, 4.75, z + az, .26, .13, .28, GOLD, 8); o_(GL, ax, 5.2, z + az, .4, "#fff0b0", 1, 6); o_(S, ax, 5.15, z + az, .16, "#fffbe0", 1.3, 6); o_(S, ax, 4.4, z + az, .13, "#d8f2ff", 1.9, 5); }
                o_(S, 0, 4.2, z, .24, "#bfe8ff", 2.1, 6); }
            for(const z of [-6, 1.5, 11, 19]){ b(S, 0, 5.75, z, 58, .04, .04, "#3a2a1a"); for(let x = -28, n = 0; x <= 28; x += 1.3, n++) b(S, x, 5.1 - (n % 2) * .06, z, .5, .6, .05, ["#e83a4a", "#ffd23a", "#37a2ee", "#5ad66a", "#ff8ac0"][n % 5]); }
            // いりぐち ぎわの 金の ぞう（そらを みあげる ほし）と かざり
            for(const [x, z] of [[-24, 21.5], [24, 21.5]]){ b(S, x, 0, z, 2.2, 1.0, 2.2, "#7a4a1a"); b(S, x, 1.0, z, 2.5, .16, 2.5, GOLD); o_(S, x, 2.2, z, .8, GOLD, 1.2, 8); b(S, x, 3.0, z, .12, 1.0, .12, GOLD); o_(S, x, 3.9, z, .4, "#fff2a0", 1, 6); }
        }
    
}

// プレーショーの ステージは ホールの まんなか（hx）に つくって あるので、みる ひとの カメラも ショーが はじまる まえに ゆっくり まんなかへ（2026-12-20：ガイドが かたよって よこむきに みえた）
// 入口の 通路（公園の 通路と おなじ）：すすむ 前の カメラの 向きと、そこから うしろへ 9.6m の 通路の 入口。 o＝通路の 中の いち（4＝切りかえた ところ）
function entryPose(R){
    const s = sq(R, R.t), c = QP.at(clamp(s, 0, QP.total - .01)), yw0 = hd(clamp(s, 0, QP.total - .01), 1.4), tt = R.show ? R.t - R.walk : -1, show = R.show && tt > -4 ? ease(clamp((tt + 4) / 5, 0, 1)) : 0, yaw = yw0 * (1 - show);
    const x = SH + c[0] + showShift(R), z = c[2], k = R.entry ? clamp(R.entry.u / R.entry.dur, 0, 1) : 1, w = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
    return {x, y: 1.62 + (c[1] || 0), z, yaw, show, o: 4 + 5.6 * w, back: 5.6 * (1 - w), k, fx: Math.sin(yaw), fz: Math.cos(yaw), sx: x - Math.sin(yaw) * 9.6, sz: z - Math.cos(yaw) * 9.6};
}
const exOn = (R) => (R.show && !R.yar) || R.gx || !!R.vx;   // プレーショーの あと とびらへ あるく アトラクション（やりすぎも 2026-12-22 から）
const exitT = (R) => exOn(R) && R.t >= R.secs ? R.t - R.secs : -1;   // プレーショーが おわってからの けいかじかん（あるいて とびらへ）
const showShift = (R) => R.show && !R.yar ? 3 * ease(clamp((R.t - R.walk + 4) / 5, 0, 1)) : 0;
export const queue = {
    build(K){ ensure(); decorModels(K); const L = K.mk("qline", {tex: "wood", cloudA: .8, glowTint: [.7, .7, .7, .7]}); HALLS.forEach((id) => hall(K, hallX(id), THEMES[id], K.mk("qh_" + id, {tex: "wood", cloudA: .8, glowTint: [.7, .7, .7, .7]}), hasStage(id))); fxModels(K); vestModels(K); { const M = K.h.model("qx_doorleaf").prims; K.h.box(M, .575, 0, 0, 1.15, 3.55, .1, "#a8682a", 0); K.h.box(M, .575, .35, .06, .8, 1.2, .04, "#c8884a", 0); K.h.box(M, .575, 1.9, .06, .8, 1.3, .04, "#c8884a", 0); K.h.box(M, 1.0, 1.7, .1, .1, .1, .1, "#ffd24a", 0); } yaBuild(K, YA_X, K.mk("qya", {tex: "wood", cloudA: .8, glowTint: [.7, .7, .7, .7]}));
        for(const id of Object.keys(TH)){ const L2 = K.mk("ql_" + id, {tex: "wood", cloudA: .8, glowTint: [.7, .7, .7, .7]}); thBuild(K, id, hallX(id), L2); if(SHOWS[id]) SHOWS[id].build(K, hallX(id), L2); STAGE_LAYERS["ql_" + id] = STAGE_LAYERS["ql_" + id].concat(STAGE_LAYERS["qh_" + id] || STAGE_LAYERS.qline); } },
    // E の えんしゅつ や うしろに ならぶ ひとの かず などは dyn で
    begin(g, a){
        if(!started() || !hasQueue(a.id) || g.mode !== "walk" || a.kind === "quest" || a.kind === "show") return false;
        if(g.auto.on && a.id !== "drop" && !(SHOWS[a.id] && (a.id === "yarisugi" || hasTheme(a.id)))) return false;   // 自動：プレーショーが ある アトラクションだけ（待ち時間は とばして ショーから 自動再生）
        const w = waitMinutes(a.id); if(w <= 0 && !g.auto.on){ g.ui.toast("🟢 今まち時間 0分！ すぐ乗れるよ"); return false; }
        if(a.coin && !g.auto.on && g.sv.coins < a.coin){ return false; }   // コインが たりない 表示は ふつうの のりこみに まかせる
        ensure(); QP = a.id === "yarisugi" ? QPY : hasTheme(a.id) ? thPath(a.id) : QPW; SH = hallX(a.id) - QX0; const fa = {id: "q_" + a.id, n: a.n + "の キューライン", kind: "queue", vehicle: "queue", area: a.area, board: a.board, coin: 0, orig: a, desc: ""};
        const R = {a: fa, t: 0, s: 0, lap: 0, text: null, texts: {}, alt: .3, spd: 1, hits: 0, targets: [], fire: 0, spawn: 0, done: false, fade: 1};
        R.xm = queue; R.A = {stage: a.id === "yarisugi" ? "qya" : hasTheme(a.id) ? "ql_" + a.id : "qline", env: hasTheme(a.id) ? TH[a.id].env : "qline", xm: true}; R.auto = false; g.ride = R; g.mode = "ride"; g.lookYaw = 0; g.lookPitch = 0; g.pitch = 0;
        g.ui.rideStart(fa); queue.init(g, R, fa); return true;
    },
    init(g, R, fa){
        ensure(); const a = fa.orig; g._wk = {id: a.id, q: false, skip: false}; R.w = waitMinutes(a.id); if(g.auto.on && R.w <= 0) R.w = 1; R.secs = queueSeconds(R.w); R.yar = a.id === "yarisugi"; R.gx = a.id === "ghost"; R.th = hasTheme(a.id) ? TH[a.id] : null; R.show = (R.th || R.yar) && SHOWS[a.id] && !R.gx && a.id !== "drop" ? SHOWS[a.id] : null;   /* 2026-12-21：ゴーストは 待ち列の あとの プレーショーを なくし、せりふは エレベーターへ うつした。2026-12-23：スターゲイザーも 同じ形（プレーショーは 塔の ロビーの 1本に まとめた） */ R.pre = R.show ? R.show.dur : 0; R.walk = Math.max(8, R.secs - R.pre);   /* 2026-12-20：ひょうじの まち時間 ＝ あるく じかん ＋ プレーショー（よる・そうちょうの 1分15秒も プレーショーこみ） */ R.li = 0; R.chPrev = -1; R.s0 = Math.max(0, QP.total - 3 - R.walk * (R.yar || R.th ? YA_SPD : 1.45)); R.qt = QP.total; R.cheerT = -99; R.skipReq = false; R.fin = 0; R.id = a.id; if(R.show) preloadVoices(R.show.lines.map((l) => l[1]));
        const r = root(); clearRoot(); bodyOn("queue", true);
        R.h = {top: el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(12px,2.6vw,17px)"), hint: el("div", "xh xhint", "", "left:10px;bottom:max(9%,46px);font-size:clamp(11px,2.4vw,14px)"), skip: el("div", "xbtn xsk", "", "right:12px;bottom:calc(25% + 12px);width:auto;padding:6px 14px;font-size:clamp(13px,2.8vw,17px);height:auto")};
        const tk = () => { if(R.skipReq || R.fin || R.skipWait) return; if(R.show && R.t < R.walk){ if(g.useTicket(() => !R.fin && R.t < R.walk - 1)) R.skipWait = true; } else if(g.useTicket(() => !R.fin && R.t < R.secs - 1)) R.skipReq = true; }; R.h.skip.addEventListener("click", tk); R.h.skip.addEventListener("touchstart", (e) => { tk(); e.preventDefault(); }, {passive: false});
        for(const k of ["top", "hint", "skip"]) r.appendChild(R.h[k]);
        const [m] = mood(R.w); g.ui.toast("⏱ 今の待ち時間：約 " + fmtWait(R.w) + "（" + m + "）" + (R.gx ? "。本当にその時間並ぶよ（⏩ボタンで待ち時間を飛ばせるよ）" : "。本当にその時間並ぶよ（⏩ボタンで待ち時間・プレーショーを飛ばせるよ）"), 4600);
        R.skipWait = false; R.tk = g.skipTag();
        R.vx = !R.gx && (a.id === "drop" || a.id === "ship" || (!!R.show && (R.yar ? stnOn(a.id, "board") : (stnOn(a.id, "board") || a.id === "cheese"))));   // のりばが ある ホール：とびら → つうろ → のりば（そのまま あるく）
        if(R.gx || R.vx){   // ホールの とびら → つうろ（→ エレベーターの へやの まんなか／のりばの とびらの てまえ）までの みち
            const c = QP.at(QP.total - 3.01), hx = QX + SH, z1 = QZ + DOOR_Z, yz = !!R.yar, A = yz ? [SH + c[0], c[2]] : [SH + c[0] + (R.gx || !R.show ? 0 : 3), c[2]], D1 = yz ? [A[0], YA_DOOR.zl - 1.6] : [hx + DOOR_X - 1.6, z1], F = yz ? [A[0], YA_DOOR.z0 + VEST.dH] : [R.gx ? hx + GQ.off : hx + VEST.x0 + VEST.dH, z1], d1 = Math.hypot(D1[0] - A[0], D1[1] - A[1]), L = d1 + Math.hypot(F[0] - D1[0], F[1] - D1[1]), v = R.gx ? 2.8 : 2.7, ta = 1.0, td = R.gx ? 1.7 : 0, sc = L - v * td / 2, tc = ta + (sc - v * ta / 2) / v;
            R.gpt = [A, D1, F]; R.gd1 = d1; R.gL = L; R.gt0 = .3; R.gpf = {v, ta, td, sc, tc}; R.gy1 = Math.atan2(D1[0] - A[0], D1[1] - A[1]); R.gT = tc + td; R.gExit = R.gt0 + R.gT + (R.gx ? .3 : .02); R.gsea = R.gx ? ghostSeason(g) : 0;
            { let lo = 0, hi = R.gT; for(let i = 0; i < 30; i++){ const m = (lo + hi) / 2; if(gxS(R.gpf, m) < d1) lo = m; else hi = m; } R.gtD = R.gt0 + hi; }   // とびらの まえに つく じかん
            R.env0 = R.yar ? "qdark" : R.A.env; R.zone0 = ZONES[R.env0] || ZONES.ql_ghost; }
        R.fx = fxState(R.id, QP, R.s0, R.yar ? null : -18); R.bq = 0;
        { const L = (PA_LINES[R.id] || []).filter((q) => R.show || R.id === "drop" || !/プレーショー/.test(q[2])), W = R.walk, cnt = Math.min(L.length, Math.floor((W - 20) / 55)); R.pa = []; R.paI = 0;   // アナウンス：まち時間の ながさに あわせて、さいごまで ほぼ 一定の あいだを あけて ながす
            for(let k = 0; k < cnt; k++){ const idx = cnt <= 1 ? 0 : Math.round(k * (L.length - 1) / (cnt - 1)), l = L[idx], t = cnt <= 1 ? 8 : 8 + (W - 16 - l[3] - 14) * k / (cnt - 1); R.pa.push({t, l}); }
            if(R.pa.length) preloadVoices(R.pa.map((q) => q.l[0])); }
        if(g.auto.on){ R.t = Math.max(0, R.walk - 3); R.autoShow = true; R.pa = []; R.h.skip.style.display = "none"; g.ui.toast(R.gx || (R.id === "drop") ? "🚪 自動：待ち時間を飛ばして エレベーターへ むかうよ" : "🎭 自動：待ち時間を飛ばしてプレーショーから見るよ（ショーは ⏩ で飛ばせるよ）", 3600); }
        // 2026-12-24：公園の 入口の 通路から つづけて 入る（ムーンシップ）。おなじ 通路を 歩いて 扉を ぬけ、待ち列の さいしょの 場所へ
        R.entry = null; if(g._qEntry === a.id){ g._qEntry = null; R.entry = {u: 0, dur: 2.1, t0: R.t, env: R.A.env, env0: g._envBefore || null}; g._envBefore = null; }
    },
    update(g, R, dt, inp){
        if(R.entry){ const E = R.entry; E.u += dt; R.t = E.t0;
            if(E.env0){ const k = ease(clamp(E.u / E.dur, 0, 1)); ZONES.ql_in = envMix(E.env0, ZONES[E.env] || ZONES.qline, k); R.A.env = "ql_in"; }
            if(E.u >= E.dur){ R.entry = null; R.A.env = E.env; } return; }
        if(R.skipWait && R.show && R.t < R.walk){ R.skipWait = false; R.skipped = true; R.t = R.walk; g.ui.toast("⏩ 待ち時間を飛ばしたよ", 1500); }
        if(R.skipReq && exOn(R) && R.t < R.secs){ R.skipReq = false; R.skipped = true; R.fastRec = true; stopVoices(R); capHide(); R.t = R.secs; g.ui.toast("⏩ とびらへ すすむよ", 1500); }   /* ぶっつけ で きりかえず、 とびらの さきへ あるく */
        { const lb = R.show && R.t >= R.walk ? "⏩ プレーショーをスキップ" : R.show ? "⏩ 待ち時間をスキップ" : "⏩ 待ち時間をスキップ"; if(R.h.skip._lb !== lb){ R.h.skip._lb = lb; R.h.skip.innerHTML = lb + "（🎫" + R.tk + "）"; } }
        if(R.autoShow) R.h.skip.style.display = R.t >= R.walk && !R.skipReq ? "" : "none";   // 自動でも プレーショーは スキップできる（ショーの あいだだけ ボタンを だす）
        const t = R.t; let fast = false;
        if(R.skipReq){ fast = true; } if(!fast && inp.act && t - R.cheerT > 1.2){ R.cheerT = t; g.sfx("fan"); g.ui.toast("🎉 みんなで歓声！", 1200); }
        if(R.show && !fast && t >= R.walk){ const tt = t - R.walk; while(R.li < R.show.lines.length && tt >= R.show.lines[R.li][0]){ const l = R.show.lines[R.li++]; speak(g, R, l[1], l[2], l[3], l[4], false, {keep: true}); } }
        { const sN = sq(R, t); R.bq = Math.min(5, Math.floor(sN / (QP.total / 5)));   // BGM：エリアが かわるたび あたらしい きょくに
          if(!fast && t < R.walk - 4){ let chg = false; if(R.chB !== R.bq){ chg = R.chB !== undefined && R.bq > 0; R.chB = R.bq; } fxTick(g, R, sN, QP, SH, chg); }
          if(!fast && R.pa) while(R.paI < R.pa.length && t >= R.pa[R.paI].t){ const q = R.pa[R.paI++]; if(t < R.walk - 6 && t - q.t < 6){ const l = q.l; speak(g, R, l[0], l[1], l[2], l[3], false, {keep: true}); } } }
        if(R.th && !fast){ const ap = thApproach(R.id), sNow = sq(R, t), ch = sNow >= ap.P.total - 4 ? 5 : Math.min(4, Math.floor(sNow / (ap.P.total / 5)));
            if(ch !== R.chPrev){ R.chPrev = ch; if(ch < 5) g.ui.toast("📍 " + R.th.names[ch], 2600); else if(R.show) g.ui.toast("🎭 プレーショーの部屋に着きました", 3000); } }
        if(R.show || (R.pa && R.pa.length)) capShow(R, g);
        const exSec = exOn(R) ? exSecOf(R) : 0;
        if(!fast && exSec && t >= R.secs){ const ex = t - R.secs;   // プレーショーの あと：とびらまで あるく（ワープ ではなく あるいて つぎの ばしょへ）
            if(!R.exInit){ R.exInit = 1; stopVoices(R); capHide(); g.ui.toast(R.gx ? "🚪 エレベーターの とびらへ あるいて いくよ" : R.id === "drop" ? "🚪 塔の ロビーへの とびらへ あるいて いくよ" : R.id === "ship" ? "桟橋への扉へ歩いて行きます" : "🚪 のりばへの とびらへ あるいて いくよ", 3000); }
            if(R.gx || R.vx){ const tOp = R.gtD - 3.0; if(!R.exDoor && ex >= tOp){ R.exDoor = 1; g.sfx("door"); }
                if(ex >= R.gtD - 2.0){ const k = sst(R.gd1 - 1, R.gd1 + 6, gxPose(R, ex).s), z0 = R.zone0, z1 = R.gx ? (ZONES.gh_pre = ghostRoomZone(R.gsea)) : (R.id === "drop" ? ZONES.tower_lobby : ZONES.qline) || ZONES.qline, mix = (a, b) => a.map((v, i) => lerp(v, b[i], k)); ZONES.ql_gx = Object.assign({}, z0, {fog: mix(z0.fog, z1.fog), amb: mix(z0.amb, z1.amb), near: lerp(z0.near, z1.near, k), far: lerp(z0.far, z1.far, k), light: z0.light && z1.light ? mix(z0.light, z1.light) : z0.light}); R.A.env = "ql_gx"; } }   /* ゴースト・のりば：ホールの あかりから、 つうろ・のりばの あかりへ ゆっくり */
            else{ if(!R.exDoor && ex >= EXIT_SEC - 4.2){ R.exDoor = 1; g.sfx("door"); }
                if(!R.exFade && ex >= EXIT_SEC - .9){ R.exFade = 1; } } }
        if(fast || t >= R.secs + exSec){ if(!R.fin){ R.fin = 1; if(R.id === "cheese"){ g._qDone = true; g._qVestIn = !fast && !!R.vx; } if(R.show || (R.pa && R.pa.length)){ stopVoices(R); capHide(); } const a = R.a.orig; record(g.sv, a.id, R.w, fast || !!R.fastRec); if(!fast && !R.skipped && !R.autoShow && !g.auto.on && R.w > 0 && t >= R.secs && g._wk && g._wk.id === a.id) g._wk.q = true; g.save(); g._qIntro = R.show && !fast && R.t >= R.walk + 8 ? a.id : null; g._qGhostIn = !!R.gx && !fast; g._qDropIn = R.id === "drop" && !!R.vx && !fast; g.ui._quiet = true; g.endRide(false, true); g._noQueue = true; if(a.id === "ship" && R.vx) g._dockAt = VEST.dH; g.board(a); g.ui._quiet = false; } return; }
        const m = Math.max(0, Math.ceil(R.w * (1 - t / R.secs))), set = (e, v) => { if(e._v !== v){ e._v = v; e.innerHTML = v; } };
        set(R.h.top, "<span class='xpill'>⏱ " + kj(R.a.orig.n) + "　あと約 <b>" + (Number.isInteger(R.w) ? m + "</b> 分" : fmtWait(Math.max(0, Math.ceil(R.secs - t)) / 60) + "</b>") + "</span>"); set(R.h.hint, "<span class='xpill'>" + (R.gx && t >= R.secs ? "🚪 エレベーターへ　" : R.id === "drop" && t >= R.secs ? "🚪 塔の ロビーへ　" : R.show && t >= R.secs && (!R.yar || R.vx) ? "🚪 のりばへ　" : R.show && t >= R.walk ? "🎭 プレーショー　" : "") + "E：みんなで歓声！" + lookTip() + "</span>");
    },
    camera(g, R){ if(g._dbgCam){ const c = g._dbgCam; return {eye: [QX + SH + c[0], c[1], QZ + c[2]], yaw: c[3], pitch: c[4], fov: 72}; }   // 点検用（ふだんは つかわない）
        const ex = exitT(R);
        if(ex >= 0 && (R.gx || R.vx)){ const q = gxPose(R, ex), ty = ease(clamp(ex / 1.6, 0, 1)), y0 = R.gx || !R.show ? hd(QP.total - 3.01, 1.4) : 0, yaw = lerpA(y0, q.yaw, ty), lk = 1 - sst(R.gExit - 2.2, R.gExit - .6, ex), fk = R.gx ? sst(R.gd1 + 1, R.gL - .5, q.s) : 0, fovk = (typeof window !== "undefined" && window.innerWidth < window.innerHeight) ? 1.3 : 1;
            return {eye: [q.x, 1.62 - .02 * fk + Math.sin(g.t * 9) * .03 * q.sp, q.z], yaw: yaw + g.lookYaw * lk, pitch: g.lookPitch * .8 * lk + (R.gx ? 0 : (R.show ? .13 * (1 - ty) : 0) - .04 * sst(R.gd1, R.gL - 1, q.s)), fov: R.gx ? lerp(72, 76 * fovk, fk) : R.show ? 72 + 18 * (1 - ty) : 72}; }
        if(ex >= 0){ const c = QP.at(QP.total - 3.01), x0 = SH + c[0] + (R.gx ? 0 : 3), z0 = c[2], wk = clamp((ex - 1.2) / (EXIT_SEC - 1.2 - 1.0), 0, 1), w = wk * wk * (3 - 2 * wk), ty = ease(clamp(ex / 1.6, 0, 1)), y0 = R.gx ? hd(QP.total - 3.01, 1.4) : 0, dy = R.gx ? ((1.45 - y0 + Math.PI) % TAU + TAU) % TAU - Math.PI : 1.45, x1 = QX + SH + DOOR_X - 1.6, z1 = QZ + DOOR_Z;
            return {eye: [lerp(x0, x1, w), 1.62 + (wk > 0 && wk < 1 ? Math.sin(g.t * 9) * .03 : 0), lerp(z0, z1, w)], yaw: y0 + ty * dy + w * .12 + g.lookYaw, pitch: g.lookPitch * .8 + (R.gx ? 0 : .13 * (1 - ty)), fov: 72 + (R.gx ? 0 : 18 * (1 - ty))}; }
        const s = sq(R, R.t), c = QP.at(clamp(s, 0, QP.total - .01)), mv = sq(R, R.t + .15) - s > .002; if(R.yar && R.A) R.A.env = c[2] > YA_DARK_Z ? "qdark" : "qwood";
        const yw0 = hd(clamp(s, 0, QP.total - .01), 1.4), tt = R.show ? R.t - R.walk : -1, yaw = R.show && tt > -4 ? yw0 * (1 - ease(clamp((tt + 4) / 5, 0, 1))) : yw0;
        if(R.entry){ const E = entryPose(R); return {eye: [E.x - E.fx * E.back, E.y + (E.k > .05 && E.k < .95 ? Math.sin(g.t * 9) * .03 : 0), E.z - E.fz * E.back], yaw: E.yaw + g.lookYaw, pitch: g.lookPitch * .8 + .13 * E.show * E.k, fov: 72 + 18 * E.show * E.k}; }
        return {eye: [SH + c[0] + showShift(R), 1.62 + (c[1] || 0) + (mv ? Math.sin(g.t * 9) * .03 : 0), c[2]], yaw: yaw + g.lookYaw, pitch: g.lookPitch * .8 + (R.show && tt > -4 ? .13 * ease(clamp((tt + 4) / 5, 0, 1)) : 0), fov: 72 + (R.show && tt > -4 ? 18 * ease(clamp((tt + 4) / 5, 0, 1)) : 0)}; },
    dyn(g, R, D){
        const T = g.t, t = R.t, s = sq(R, t), cam = QP.at(clamp(s, 0, QP.total - .01)), mv = sq(R, t + .15) - s > .002, cheer = clamp(1 - (t - R.cheerT) / 1.1, 0, 1), sp = lerp(4.6, 1.5, clamp(R.w / 6, 0, 1));
        let entry = null;   // 入口の 通路（公園の 通路と おなじ もの）：通路の 中に 人を おかない
        if(R.entry){ entry = entryPose(R); vestAt(D, T, entry.sx, entry.sz, entry.yaw, clamp((entry.o - 4.6) / 2.4, 0, 1), 0, THEMES[R.a.orig.id] && THEMES[R.a.orig.id].acc); }
        const inEntry = (x, z) => entry && (() => { const dx = x - entry.sx, dz = z - entry.sz, al = dx * entry.fx + dz * entry.fz, la = dx * -entry.fz + dz * entry.fx; return al > -1 && al < 10 && Math.abs(la) < 2.6; })();
        const acc = [];   // 2026-12-20：もう おいた 人の いち（かさなり・すりぬけ よけ）
        for(let i = 0, off = -26; off < Math.min(QP.total - s + 6, 90); i++, off += sp){ const ahead = off > 1.2 && off < 8.2; if(ahead || Math.abs(off) < 1.6) continue; const sP = s + off; if(sP < 0 || sP > QP.total - 1.5) continue; const lat = ((i * 7) % 5 - 2) * .35 + (((i * 7) % 5 - 2) === 0 ? .55 : 0), p = pos(sP, lat); if(!guestOk(p, acc, SH + cam[0], cam[2]) || inEntry(p.x, p.z)) continue; acc.push([p.x, p.z]);   /* 人は カメラと いっしょに すすむ。みんな すすむ ほうを むく（よこむき・うしろむきで あるかない） */ if(Math.hypot(p.x - (SH + cam[0]), p.z - cam[2]) > 36) continue;
            const m = "guest" + (i % 6), jump = cheer * Math.abs(Math.sin(T * 12 + i)) * .5, bob = mv ? Math.abs(Math.sin(T * 7 + i)) * .06 : Math.sin(T * 2 + i) * .015; D.push({m, p: m, x: p.x, y: bob + jump + (p.h || 0), z: p.z, yaw: p.yaw + (((i * 37) % 7) - 3) * .035}); }
        if(cheer > 0) for(let q = 0; q < 12; q++){ const a = q / 12 * TAU + T, rr = 1.5 + (1 - cheer) * 4, yw = hd(s, 1.2); D.push({s: "star", x: (SH + cam[0]) + Math.sin(a) * rr + Math.sin(yw) * 3, y: 1.6 + (cam[1] || 0) + (1 - cheer) * 3, z: cam[2] + Math.cos(a) * rr + Math.cos(yw) * 3, w: .5, h: .5, c: [1, .85, .4], a: cheer}); }
        // ごうかな かざり：シャンデリアの きらめき・ゆれる ふうせん・そのアトラクションの いろの ひかり・キラキラ
        if(R.th) thDyn(D, T, R.a.orig.id, QX + SH, SH + cam[0] + showShift(R), cam[2]);
        { const per = dfPeriod(g), id0 = R.a.orig.id; seasonQueueDyn(D, T, per, {hx: QX + SH, qz: QZ, cz: (LANES - 1) * LS / 2, id: id0, space: !!(THEMES[id0] && THEMES[id0].space), yar: !!R.yar, camX: SH + cam[0] + showShift(R), camZ: cam[2], year: dfYearText(g), stage: hasStage(id0), s, slots: R.th ? thSlots(id0) : null, apTot: R.th ? thApproach(id0).P.total : 0, pos}); }   // きせつの かざり（2026-12-21）
        if(R.fx && t < R.walk - 4) fxDyn(D, g, R, T, QP, SH, s);
        if((R.show && !R.yar) || R.gx || (R.vx && !R.show)){ const ex = exitT(R), op = ex < 0 ? 0 : ease(clamp((ex - (R.gx || R.vx ? R.gtD - 3.0 : EXIT_SEC - 4.4)) / 2.2, 0, 1)), dx = QX + SH + DOOR_X + .45, zn = QZ + DOOR_Z - 1.17, zs = QZ + DOOR_Z + 1.17;
            D.push({m: "qx_doorleaf", x: dx, y: 0, z: zn, yaw: -Math.PI / 2 - op * 1.75}); D.push({m: "qx_doorleaf", x: dx, y: 0, z: zs, yaw: Math.PI / 2 + op * 1.75});
            if(op > 0) D.push({s: "glow", x: dx + .3, y: 1.9, z: QZ + DOOR_Z, w: 2.6, h: 3.6, c: R.gx ? [.8, .7, 1] : [1, .88, .55], a: (R.gx ? .08 + .14 * op : .15 + .45 * op) * ((R.gx || R.vx) ? sst(.2, 3.2, dx - gxPose(R, exitT(R)).x) : 1)}); }   /* ゴーストは まぶしく ならない よう よわく */
        if(R.yar && R.vx){ const ex = exitT(R), op = ex < 0 ? 0 : ease(clamp((ex - (R.gtD - 3.0)) / 2.2, 0, 1)); yaDoorDyn(D, T, QX + SH, op, THEMES.yarisugi && THEMES.yarisugi.acc, ex < 0 ? 0 : gxPose(R, ex).z); }   // 劇場の とびら と その さきの つうろ（のりば がわと おなじ もの）
        else if(R.vx && exitT(R) >= 0) vestDyn(D, T, QX + SH + VEST.x0, QZ + DOOR_Z, THEMES[R.a.orig.id] && THEMES[R.a.orig.id].acc, 0, false);   // とびらの さきの つうろ（のりば がわと おなじ もの）
        if(R.gx && exitT(R) >= 0) ghostRoomDyn(g, D, [QX + SH + GQ.off, 0, QZ + DOOR_Z], R.gsea);   // とびらの さきの つうろと エレベーターの へや（そのまま あるいて はいる）
        if(R.show){ const n0 = D.length; R.show.dyn(D, T, t - R.walk, QX + SH + (R.show.ox || 0), SH + cam[0] + showShift(R), cam[2]);
            // やりすぎ：ショーの あと 歩きはじめたら、道に 立っている 人の 絵は 両わきへ よける（2026-12-23）
            const ex = R.yar && R.vx ? exitT(R) : -1; if(ex > 0){ const k = ease(clamp(ex / 1.6, 0, 1)) * 3.4, mid = QX + SH + (R.show.ox || 0); for(let i = n0; i < D.length; i++){ const q = D[i]; if(q.p && String(q.p).startsWith("guest")) q.x += q.x < mid ? -k : k; } } }
        if(R.yar) yaDyn(D, T, QX + SH, SH + cam[0], cam[2]); else if(THEMES[R.a.orig.id] && THEMES[R.a.orig.id].space){ if(!(R.show && t >= R.walk - 8)) spaceDyn(D, T, QX + SH); } else { const col = THEMES[R.a.orig.id] ? THEMES[R.a.orig.id].acc : [1, .85, .4], cz2 = (LANES - 1) * LS / 2;
            for(const zq of [-2, cz2, 14.6]) for(let a = 0; a < 8; a++){ const an = a / 8 * TAU; D.push({s: "glow", x: (QX + SH) + Math.cos(an) * 2.0, y: 5.2, z: QZ + zq + Math.sin(an) * 2.0, w: 1.2, h: 1.2, c: [1, .92, .6], a: .3 + .25 * Math.sin(T * 3.2 + a * 1.3 + zq)}); }
            for(let i = 0; i < 6; i++) D.push({s: "glow", x: (QX + SH) - 25 + i * 10, y: 5.6, z: QZ + cz2, w: 6, h: 3, c: col, a: .2 + .08 * Math.sin(T * 1.5 + i)});
            for(let i = 0; i < 6; i++){ const sd = i % 2 ? -1 : 1, bob = Math.sin(T * 1.4 + i * 1.7); D.push({m: "ch_bal", x: (QX + SH) + sd * 27, y: 4.7 + bob * .3, z: QZ - 7 + (i >> 1) * 11, yaw: T * .6 + i, sx: 1.6, sy: 1.6, sz: 1.6}); }
            for(let i = 0; i < 20; i++){ const ph = (T * .11 + i * .137) % 1; D.push({s: "glow", x: (QX + SH) - 28 + (i * 37) % 56, y: .8 + ph * 5, z: QZ - 9 + (i * 53) % 32, w: .45, h: .45, c: [col[0], col[1], col[2]], a: Math.sin(ph * Math.PI) * .85}); } }
        // かべの のこり時間
        const yD = THEMES[R.a.orig.id] && THEMES[R.a.orig.id].space ? 4.4 : 3.2, mm = Math.max(0, Math.ceil(R.w * (1 - t / R.secs))), zc = QZ + (LANES - 1) * LS / 2 + 16.6, ds = String(Math.min(999, mm)).split("").map(Number);
        // すうじは 1〜3けた（100ふん いじょうの ときも ぜんぶ 出す：2026-12-19）。 見る人の みぎが -x：大きい くらいが +x（ひだり）
        if(!R.yar) ds.forEach((dg, i) => D.push({m: "ch_d" + dg, x: (QX + SH) + (ds.length - 1 - i * 2) * 1.2, y: yD, z: zc, yaw: Math.PI, sx: 2, sy: 2, sz: 1}));
    },
    hud(R){ return "キューライン　あと約 " + (Number.isInteger(R.w) ? Math.max(0, Math.ceil(R.w * (1 - R.t / R.secs))) + " 分" : fmtWait(Math.max(0, Math.ceil(R.secs - R.t)) / 60)); },
    end(g, R){ clearRoot(); bodyOn("queue", false); if(R.show || (R.pa && R.pa.length)){ stopVoices(R); capHide(); } },
    // ---- 公園を あるく とき：のりばの そばに ならぶ ひとと、まち時間の ひょうじ ----
    // 2026-12-20：「のる」を おす まえの ならぶ ひとは なくした（のりばの そとに 列は つくらない）
    walkDyn(){}
};
