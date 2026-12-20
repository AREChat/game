// ===== チーズいせき 12エリア化（2026-12-16）：あたらしい 4つの へやの うごき・しかけ・えんしゅつ =====
//  7 みっつの とびらの ひろま：スポットライトが とびらを ぐるぐる → ひとつ ひらく（ねこ／ねずみの パーティ／チーズの たき）。 はずれの ときは まんなかが ほんもの
//  8 ぐるぐる まわしぐるま：ねこが はしると トンネルの わっかが まわる → ねずみの ボタンで もっと はやく → ねこが ころんで ぎゃくまわり → シャボンだま → つるつる すべりだい
//  9 きせつの おまつり：おみこしの パレードが よこぎる → はなびが あがる（きせつごとの いろ）。 BGM は きせつげんてい
//  10 ふわふわ ふうせんの そら：ふうせんで のぼる → ねずみが ふうせんを ぷすっ → かさの ねこ → ほしを キャッチ。 BGM は きせつげんてい
//  ぜんぶ オリジナル。 いきものは ねこ・ねずみ（どうぶつ）だけ。 ほかの いきものは でません。
import {TAU, clamp, lerp, ease} from "./df-xlib.js";
import {LG, PHYS} from "./df-x-cheese-plusart.js";   // ライドの ばんごう ↔ ろんりばんごう（9＝おまつり 10＝そら は ろんりばんごう。 ほしぞら・おかしの もり は 11・12）

const SHOOT = [6.2, 14.4, 25.6];   // ほしぞらの トンネル：ながれぼしの じこく
const sn = Math.sin, cs = Math.cos, sm = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export const P7 = {hold0: 15.1, spot0: 16.0, pick: 20.2, open: 20.5, shut: 24.1, cen: 24.9, pass: 27.6, ahead: 13.5};   // とびらの かべは ジープが とまる ばしょの 13.5m さき
export const P8 = {run0: 5.5, btn: 14.2, trip: 20.0, bub: 23.5, pop: 26.4, slide0: 30.4, slide1: 36.1};
export const P9 = {fl0: 10.2, gap: 2.3, speed: 8.2, fire: [20.8, 23.2, 25.6, 27.9, 30.2]};
export const P10 = {pop0: 16.4, pop1: 17.6, umb: 21.0, star: 25.4};
export const FIREWORK = {spring: [[1, .7, .85], [1, 1, 1], [1, .85, .5]], summer: [[1, .3, .3], [.3, .8, 1], [1, .9, .2]], autumn: [[1, .55, .1], [.9, .2, .1], [1, .8, .2]], winter: [[.7, .9, 1], [1, 1, 1], [.8, .7, 1]]};
export const FLOAT_COL = {spring: [1, .72, .82], summer: [1, .9, .3], autumn: [1, .6, .2], winter: [.8, .92, 1]};

// ---- 場面8：わっかの まわる はやさ（ラジアン／びょう）と、 そこまでの かくど ----
export function wRing(u){
    if(u < 20) return .5 + 1.9 * sm((u - 6) / 6) + 1.0 * sm((u - P8.btn) / 1.5);
    if(u < 29) return lerp(3.4, -1.6, sm((u - 20) / 1.2)) + (u > 21.2 ? .8 * sm((u - 21.2) / 7.8) : 0);
    return -.8 + 2.0 * sm((u - 29) / 2) + 4.0 * sm((u - P8.slide0) / 2.5);
}
const ATAB = (() => { const t = [0], dt = .05; for(let i = 1; i <= 900; i++) t.push(t[i - 1] + (wRing((i - .5) * dt)) * dt); return t; })();
export const aRing = (u) => { const f = clamp(u, 0, 44.9) / .05, i = f | 0; return lerp(ATAB[i], ATAB[i + 1], f - i); };

const glow = (D, x, y, z, w, h, c, a) => D.push({s: "glow", x, y, z, w, h, c, a});
const star = (D, x, y, z, w, c, a) => D.push({s: "star", x, y, z, w, h: w, c, a});
const RAIN = [[1, .5, .8], [.4, .8, 1], [1, .9, .3], [.6, 1, .6]];

// ---- ライドの じょうたい（カメラ・ゆれ）：rideState から よばれる。 u：場面の なかの びょう ----
export function plusState(k, u, R){
    k = LG[k] || k;
    let psi = 0, roll = 0, fov = 70, yOff = 0, pitch = 0, kick = 0, shake = false;
    if(k === 7){
        fov = 72; if(u > P7.pick + .1 && u < P7.pick + 1.6) kick = Math.max(kick, .45 * Math.exp(-(u - P7.pick - .1) * 2.6));
        if((R.dr | 0) !== 2 && u > P7.shut - .2 && u < P7.shut + .8) kick = Math.max(kick, .35 * Math.exp(-(u - P7.shut + .2) * 3));   // はずれの とびらが ばたん
        if(u > P7.cen && u < P7.cen + 1.6) kick = Math.max(kick, .22 * Math.exp(-(u - P7.cen) * 2.4));
    } else if(k === 8){
        const sl = sm((u - P8.slide0) / 1.2) * (1 - sm((u - P8.slide1) / 1.4)), ac = sm((u - P8.btn) / 1.2) * (1 - sm((u - P8.trip) / 1.0));
        pitch = -.17 * sl; fov = 70 + 5 * ac + 15 * sl; roll = .05 * sn(u * 1.3) * (u > 6 ? 1 : 0) + (u > P8.trip && u < P8.trip + 1.6 ? .09 * sn((u - P8.trip) * 6) : 0);
        if(u > P8.trip && u < P8.trip + 1.0) kick = Math.max(kick, .55 * Math.exp(-(u - P8.trip) * 3));
        if(u > P8.btn && u < P8.btn + 1.0) kick = Math.max(kick, .3 * Math.exp(-(u - P8.btn) * 3));
        if(u > P8.slide0 && u < P8.slide0 + 1.0) kick = Math.max(kick, .4 * Math.exp(-(u - P8.slide0) * 3));
        shake = u > P8.slide0 + .3 && u < P8.slide1;
    } else if(k === 11){
        fov = 72; roll = .03 * sn(u * .9);
    } else if(k === 12){
        fov = 71; roll = .04 * sn(u * 1.1 + 1);
    } else if(k === 9){
        fov = 72; roll = .035 * sn(u * 1.1); if(u > P9.fire[0] - .1 && u < P9.fire[0] + .5) kick = .2;
    } else if(k === 10){
        const rise = sn(clamp(u / 34, 0, 1) * Math.PI);
        fov = 72 + 6 * rise; roll = .045 * sn(u * .9);
        const pp0 = u - P10.pop0; if(pp0 > 0 && pp0 < 2.6) yOff = -1.5 * Math.exp(-pp0 * 1.4) * Math.cos(pp0 * 4.2) * (pp0 < .2 ? sm(pp0 / .2) : 1);   // ふうせんが ひとつ われて ぐらっと さがる
        if(pp0 > 0 && pp0 < .8) kick = Math.max(kick, .5 * Math.exp(-pp0 * 3));
    }
    return {psi, roll, fov, yOff, pitch, kick, shake};
}

// ---- セリフの よてい（場面の なかの びょう）----
export function plusEvents(R, at0){
    const at = (L, u, id) => at0(PHYS[L], u, id);
    const dr = R && R.dr | 0, out = ["d7l1", "d7r1", "d7c1"][dr], o2 = ["d7l2", "d7r2", "d7c2"][dr], o3 = ["d7l3", "d7r3", "d7c3"][dr];
    at(7, 2.4, "d7a"); at(7, 8.2, "d7b"); at(7, P7.hold0 + 1.2, "d7d"); at(7, P7.open + .5, out); at(7, P7.open + 3.1, o2); at(7, P7.open + 6.0, o3); at(7, 30.4, "d7e");
    at(8, 1.6, "d8a"); at(8, 4.4, "d8b"); at(8, P8.run0 + 2.4, "d8c"); at(8, 11.2, "d8d"); at(8, P8.btn - .6, "d8e"); at(8, P8.btn + 2.2, "d8f"); at(8, P8.trip + .2, "d8g"); at(8, P8.trip + 3.2, "d8h"); at(8, P8.bub + .4, "d8i"); at(8, P8.slide0 - .3, "d8j"); at(8, P8.slide0 + 2.3, "d8k");
    at(9, 1.4, "d9a"); at(9, 5.6, "d9b"); at(9, P9.fl0 + .6, "d9e"); at(9, P9.fl0 + 4.6, "d9c"); at(9, P9.fl0 + 7.4, "d9d"); at(9, 18.2, "d9f"); at(9, P9.fire[0] + .2, "d9g"); at(9, 29.6, "d9h");
    at(11, 2.2, "d11a"); at(11, 11.5, "d11b"); at(11, 22.5, "d11c"); at(12, 2.2, "d12a"); at(12, 11.5, "d12b"); at(12, 22.5, "d12c");
    at(10, 1.2, "d10a"); at(10, 5.2, "d10b"); at(10, 11.4, "d10c"); at(10, P10.pop0 + .2, "d10d"); at(10, 19.2, "d10e"); at(10, P10.umb + 1.2, "d10f"); at(10, P10.star + .4, "d10g"); at(10, 29.2, "d10h"); at(10, 31.6, "d10i");
}

// ---- 場面ごとの こうかおん・フラッシュ（FX[k]）----
export function plusFx(C){
    const {boom, flash, vib} = C, FX = {};
    FX[7] = (g, R, V, u, once) => {
        for(let q = 0; q < 8; q++) once("tile" + q, 3 + q * 1.6, () => g.sfx("tick"));
        once("dim", 8.0, () => g.sfx("chime"));
        for(let q = 0; q < 8; q++) once("sp" + q, P7.spot0 + q * .5, () => g.sfx("tick"));
        once("roll", P7.hold0 + 1.0, () => g.sfx("rumble"));
        once("pick", P7.pick, () => { g.sfx("sparkle"); g.sfx("chime"); boom(R, "これだ！"); });
        const dr = R.dr | 0;
        once("open", P7.open, () => { g.sfx("thunk"); g.sfx("whoosh"); });
        if(dr === 0) once("cat", P7.open + .5, () => { g.sfx("boing"); g.sfx("cheer"); boom(R, "ばあー！ モフゾー！"); flash(R, .3, "#ffd890"); vib([60, 30, 90]); });
        if(dr === 1) { once("mice", P7.open + .5, () => { g.sfx("cheer"); g.sfx("sparkle"); boom(R, "パーティーだ！"); flash(R, .22, "#ffe2a8"); }); once("mice2", P7.open + 2.2, () => g.sfx("pop")); }
        if(dr === 2) { once("fall", P7.open + .3, () => { g.sfx("sparkle"); g.sfx("chime"); g.sfx("lift"); boom(R, "だいせいかい！"); flash(R, .4, "#ffe27a"); vib([40, 30, 80]); }); once("fall2", P7.open + 2.0, () => g.sfx("sparkle")); }
        if(dr !== 2){ once("shut", P7.shut, () => { g.sfx("smash"); boom(R, "ばたん！ はずれ！"); flash(R, .25, "#e8d8ff"); });
            once("cen", P7.cen, () => { g.sfx("thunk"); g.sfx("whoosh"); }); once("cen2", P7.cen + .7, () => { g.sfx("sparkle"); g.sfx("chime"); boom(R, "ほんものは ここ！"); flash(R, .35, "#ffe27a"); }); }
        once("pass", P7.pass, () => { g.sfx("whoosh"); g.sfx("cheer"); flash(R, .3, "#fff0b0"); });
        once("clos", P7.pass + 2.0, () => g.sfx("plop"));
    };
    FX[8] = (g, R, V, u, once) => {
        once("in", .6, () => { g.sfx("whoosh"); });
        for(let q = 0; q < 8; q++) once("rg" + q, 1.6 + q * .8, () => g.sfx("tick"));
        once("cat", P8.run0, () => { g.sfx("boing"); });
        for(let q = 0; q < 14; q++) once("rn" + q, P8.run0 + 1.2 + q * 1.0, () => g.sfx("tick"));
        once("btn", P8.btn, () => { g.sfx("clack"); g.sfx("thunk"); boom(R, "ぽちっ！ ぐるぐるー！"); flash(R, .3, "#ffe2a8"); vib([50, 30, 80]); });
        once("acc", P8.btn + .5, () => g.sfx("whoosh")); once("acc2", P8.btn + 1.8, () => g.sfx("whoosh"));
        once("trip", P8.trip, () => { g.sfx("thunk"); g.sfx("crash"); boom(R, "ずでーん！"); flash(R, .5, "#ffd890"); vib([80, 40, 120]); });
        once("rev", P8.trip + 1.0, () => { g.sfx("whoosh"); g.sfx("rumble"); });
        once("bub", P8.bub, () => { g.sfx("sparkle"); g.sfx("chime"); });
        for(let q = 0; q < 4; q++) once("bb" + q, P8.bub + 1.4 + q * 1.4, () => g.sfx("plop"));
        once("pop", P8.pop, () => { g.sfx("pop"); g.sfx("sparkle"); boom(R, "ぱちん！"); });
        once("sl0", P8.slide0, () => { g.sfx("whoosh"); g.sfx("fall"); boom(R, "つるつるー！"); flash(R, .35, "#ffe2a8"); vib([60, 30, 100]); });
        for(let q = 0; q < 4; q++) once("sl" + q, P8.slide0 + 1.0 + q * 1.3, () => g.sfx("slide"));
        once("end", P8.slide1 + .6, () => { g.sfx("boing"); g.sfx("cheer"); });
    };
    FX[9] = (g, R, V, u, once) => {
        for(let q = 0; q < 10; q++) once("dr" + q, 2 + q * 1.8, () => g.sfx("tick"));
        for(let q = 0; q < 16; q++) once("dd" + q, P9.fl0 + q * .6, () => g.sfx(q % 4 === 0 ? "thunk" : "tick"));
        once("fl0", P9.fl0, () => { g.sfx("cheer"); g.sfx("sparkle"); boom(R, "ワッショイ！"); });
        P9.fire.forEach((t, i) => once("fw" + i, t, () => { g.sfx("smash"); g.sfx("sparkle"); if(i === 0 || i === 4) boom(R, i === 0 ? "どーん！ はなび！" : "ぱらぱら…！"); flash(R, .18, "#ffd890"); vib([40, 30, 60]); }));
        once("end", 33.0, () => g.sfx("chime"));
    };
    FX[10] = (g, R, V, u, once) => {
        once("up", .5, () => { g.sfx("lift"); g.sfx("sparkle"); });
        for(let q = 0; q < 10; q++) once("lf" + q, 2 + q * 1.5, () => g.sfx("lift"));
        once("sh0", 8.0, () => g.sfx("whoosh")); once("sh1", 19.0, () => g.sfx("whoosh"));
        once("pin", P10.pop0 - 1.2, () => g.sfx("tick"));
        once("pop", P10.pop0, () => { g.sfx("pop"); g.sfx("boing"); boom(R, "ぷすっ！ ぱん！"); flash(R, .25, "#ffe2a8"); vib([60, 30, 90]); });
        once("pop1", P10.pop1, () => { g.sfx("pop"); });
        once("umb", P10.umb, () => g.sfx("whoosh"));
        once("star", P10.star, () => { g.sfx("chime"); g.sfx("sparkle"); boom(R, "星キャッチ！"); flash(R, .3, "#ffe27a"); });
        once("dn", 29.0, () => g.sfx("lift")); once("end", 33.2, () => { g.sfx("plop"); g.sfx("chime"); });
    };
    // ---- 9（ろんり11）ほしぞらの トンネル／ろんり12 おかしの もりの みち ----
    FX[11] = (g, R, V, u, once) => { for(let q = 0; q < 3; q++) once("sh" + q, SHOOT[q], () => { g.sfx("sparkle"); if(q === 1) boom(R, "シュッ！"); }); once("tw", 9.0, () => g.sfx("chime")); };
    FX[12] = (g, R, V, u, once) => { for(let q = 0; q < 5; q++) once("pop" + q, 5 + q * 4.6, () => g.sfx(q % 2 ? "plop" : "boing")); once("fin", 24.0, () => { g.sfx("chime"); flash(R, .25, "#ffe0f0"); }); };
    const OUT = {}; for(const L of Object.keys(FX)) OUT[PHYS[L] || L] = FX[L];
    return OUT;
}

// ---- 場面ごとの かざり・しかけ（ゆれる もの・うごく もの）----
export function plusGags(C, k, g, R, D, V, T){
    const {pp, sAt, prog, RP, Cat, Mouse, stars, SPR} = C, u = V.u, sb = RP().sb[k], sl = RP().eb[k] - sb, sv = V.s, sea = R.csea || "winter";
    const lk = LG[k] || k;
    if(lk === 7) doors(C, g, R, D, V, T);
    else if(lk === 8) drum(C, g, R, D, V, T);
    else if(lk === 9) festival(C, g, R, D, V, T, sea);
    else if(lk === 10) sky(C, g, R, D, V, T, sea);
    else if(lk === 11) tunnel(C, g, R, D, V, T, SHOOT);
    else if(lk === 12) forest(C, g, R, D, V, T);
}

// 3つの とびら（0＝ねこ・1＝ねずみの パーティ・2＝ほんもの）の よこの ならび方（ジープの いる ところが 0）。 ほんものは いつも ジープの まえ。
//  まんなか／ひだりはし／みぎはし の 3つの かたち × ねこ・ねずみの いれかえ ＝ 6とおり（2026-12-20）
export const DOOR_LAYOUT = [[-9, 9, 0], [9, -9, 0], [9, 18, 0], [18, 9, 0], [-18, -9, 0], [-9, -18, 0]];
function doors(C, g, R, D, V, T){
    const {pp, sAt, Cat, Mouse, stars} = C, u = V.u, dr = R.dr | 0, sW = sAt(7, P7.hold0) + P7.ahead, face = (p) => p.yaw + Math.PI;
    const lats = DOOR_LAYOUT[R.dl | 0] || DOOR_LAYOUT[0], cols = ["#ff7a9a", "#ffb83a", "#5ab8ff"], rgb = [[1, .45, .6], [1, .75, .2], [.4, .72, 1]];
    // ゆかの タイルが ジープの まえで じゅんばんに ひかる
    { const base = Math.floor(V.s / 4) * 4; for(let q = -1; q < 7; q++){ const sP = base + q * 4; for(const sz of [-1, 0, 1]){ const p = pp(sP, sz * 3.4, .08), on = ((q + sz + Math.floor(T * 2)) % 3 + 3) % 3 === 0; glow(D, p.x, p.y, p.z, 2.4, 2.4, on ? [1, .8, .95] : [.7, .55, .9], on ? .5 : .16); } } }
    // かべ・わく・とびら
    const wl = []; for(let j = 0; j < 3; j++){ const a1 = Math.min(...lats) - 8.7 - 9 * j, a2 = Math.max(...lats) + 8.7 + 9 * j; if(Math.abs(a1) < 27) wl.push(a1); if(Math.abs(a2) < 27) wl.push(a2); }
    for(const lat of wl){ const p = pp(sW, lat, 0); D.push({m: "ch_dwallp", x: p.x, y: 0, z: p.z, yaw: face(p), sx: 1, sy: 1, sz: 1}); }
    let nb = 0; for(const o of R._nbOff || []){ const un = u + o * 1.2; nb = Math.max(nb, sm((un - (P7.pass - 5.5)) / 1.1) * (1 - sm((un - (P7.pass + 2.2)) / .8))); }   // ほかの 車の くるじかん（1びょう＝へやの ものさし 1.2）
    for(let i = 0; i < 3; i++){
        const lat = lats[i], pf = pp(sW, lat, 0), ph = pp(sW, lat - 3, 0);
        D.push({m: "ch_dframe", x: pf.x, y: 0, z: pf.z, yaw: face(pf)});
        let op = 0;
        if(i === dr){ const o = sm((u - P7.open) / 1.1), c = dr === 2 ? 0 : sm((u - P7.shut) / .5); op = 1.75 * o * (1 - c); }
        else if(i === 2 && dr !== 2){ op = 1.75 * sm((u - P7.cen) / 1.3); }   // はずれの あと：ほんものの とびら（まんなか）が ひらく
        if(i === 2 && nb > 0) op = Math.max(op, 1.75 * nb);   // まえ・うしろの 車が とおる ときも、ほんものの とびらが ひらく
        D.push({m: "ch_dleaf" + i, x: ph.x, y: 0, z: ph.z, yaw: face(ph) + op});
        // あかりの ランプ
        const lit = (i === 2 && nb > .05) || (u < P7.pick ? (u > P7.spot0 && Math.floor((u - P7.spot0) / .5) % 3 === i) : (i === dr || (dr !== 2 && i === 2 && u > P7.cen))), hi = u >= P7.pick && (i === dr || (dr !== 2 && i === 2 && u > P7.cen));
        glow(D, pf.x, 11.7, pf.z, 1.3 + (lit ? .6 : 0), 1.3 + (lit ? .6 : 0), rgb[i], lit ? .95 : .3);
        if(lit && u > P7.spot0 - .3 && (u < P7.shut + 1.5 || (i === 2 && dr !== 2))){ const pc = pp(sW - 3, lat, 0); glow(D, pc.x, 4.8, pc.z, 8, 10.5, rgb[i], (hi ? .3 : .22) + (hi ? .1 * sn(T * 9) : 0)); }   // スポットライト
    }
    // とびらの むこう
    const open0 = P7.open;
    if(dr === 0){   // ねこの おおきな かお：ばあー！
        const e = sm((u - open0 - .2) / .5) * (1 - sm((u - P7.shut + .2) / .6));
        if(e > .01){ const p = pp(sW + 2.8, lats[0], 0); Cat(D, p.x, -3.2 + 4.2 * e + Math.abs(sn(T * 7)) * .12, p.z, p.yaw + Math.PI, 1.55, false, [1, 1]); stars(D, p.x, 5.8, p.z, T, 6, 1.6, .5);
            for(let q = 0; q < 12; q++){ const a = q / 12 * TAU, tt = (u - open0) % 3; star(D, p.x + cs(a) * 1.4 * (tt + .4), 2.4 + sn(a) * 1.4 * (tt + .4) - tt * tt * .6, p.z + sn(a) * .6, .5, RAIN[q % 4], Math.max(0, 1 - tt / 2.6) * e); } }
    } else if(dr === 1){   // ねずみの パーティー
        const e = sm((u - open0 - .2) / .6) * (1 - sm((u - P7.shut - 2) / .6) * 0);   // パーティーは とびらの むこうに のこる
        if(e > .01){ const p = pp(sW + 4.2, lats[1], 0); D.push({m: "ch_table", x: p.x, y: 0, z: p.z, yaw: p.yaw, sx: .85 * e, sy: .85 * e, sz: .85 * e});
            for(let q = 0; q < 6; q++){ const a = q / 6 * TAU + T * .5, r = 3.4, m = pp(sW + 4.2 + cs(a) * r * .8, lats[1] + sn(a) * r, 0); Mouse(D, m.x, Math.abs(sn(T * 8 + q * 1.3)) * .55 * e, m.z, a + Math.PI, 1.05 * e); glow(D, m.x, 2.2 + Math.abs(sn(T * 8 + q)) * .6, m.z, .6, .6, RAIN[q % 4], .5 * e); }
            for(let q = 0; q < 30; q++){ const f = (T * .35 + q * .137) % 1, a = q * 2.1; star(D, p.x + cs(a) * 4, 8.5 - f * 8, p.z + sn(a) * 3.4, .34, RAIN[q % 4], .9 * e * sn(f * 3.14)); } }
    } else {   // チーズの たき（とびらの りょうがわ）：ジープは まんなかを とおる
        const e = sm((u - (dr === 2 ? open0 : P7.cen) - .1) / .8);   // だいせいかいは すぐ／はずれの ときは ほんものの とびらが ひらいてから
        if(e > .01) for(const sd of [-1, 1]){ const p = pp(sW + .5, sd * 2.5, 0), fl = 1 + .06 * sn(T * 11 + sd); D.push({m: "ch_fall", x: p.x, y: 0, z: p.z, yaw: face(p), sx: .3, sy: e * fl, sz: 1});
            for(let q = 0; q < 10; q++){ const f = (T * .9 + q * .17) % 1, pq = pp(sW + .5 + 1.4, sd * (2.5 + (q % 3 - 1) * .5), (1 - f) * 8.5 * e); glow(D, pq.x, pq.y, pq.z, .7, .7, [1, .9, .4], .7 * e); }
            glow(D, p.x, 1.4, p.z, 3.4, 2.4, [1, .9, .4], .3 * e); }
        if(e > .01) for(let q = 0; q < 20; q++){ const a = q * 2.4 + T * .6, r = 1.5 + (q % 4) * .7, p = pp(sW + 1.4 + (q % 5) - 2, cs(a) * r, 2 + sn(a * 1.3) * 2.2); star(D, p.x, p.y, p.z, .45, [1, .92, .4], .85 * e); }
    }
    // はずれの あと：まんなかの とびらから ひかりが あふれる
    if(dr !== 2 && u > P7.cen){ const e = sm((u - P7.cen) / 1.3), p = pp(sW + 1.8, 0, 4.4); glow(D, p.x, p.y, p.z, 9, 9.5, [1, .9, .5], .5 * e); for(let q = 0; q < 14; q++){ const a = q * 2.1 + T, r = 1.2 + (q % 3) * .9, pq = pp(sW + 1.6, cs(a) * r, 4.4 + sn(a) * 2.6); star(D, pq.x, pq.y, pq.z, .4, [1, .95, .55], .8 * e); } }
    // とおりぬける しゅんかん：ひかりの シャワー
    if(u > P7.pass - .5 && u < P7.pass + 2.6){ const e = 1 - (u - P7.pass + .5) / 3.1; for(let q = 0; q < 26; q++){ const a = q * 2.399, f = (T * 1.4 + q * .11) % 1, p = pp(V.s + 2 + f * 9, cs(a) * 4.4, 1 + sn(a * 1.7) * 3.4 + f * 3); star(D, p.x, p.y, p.z, .42, RAIN[q % 4], Math.max(0, e) * .9 * sn(f * 3.14)); } }
}

function drum(C, g, R, D, V, T){
    const {pp, sAt, RP, Cat, Mouse, stars} = C, u = V.u, sb = RP().sb[8], sl = RP().eb[8] - sb, sv = V.s, A = aRing(u);
    // わっか：ねじれながら まわる（ひとつずつ すこし ずれる）
    const per = TAU / 12;
    for(let i = 0; i < 20; i++){ const sI = sb + 2 + i * 4; if(sI < sv - 7 || sI > sv + 62 || sI > sb + sl - 1.5) continue;
        const ang = A + i * .18, ph = ((ang % per) + per) % per, f = Math.min(11, Math.floor(ph / per * 12)), p = pp(sI, 0, 0); D.push({m: "ch_ring_" + f, x: p.x, y: p.y, z: p.z, yaw: p.yaw}); }
    // ひかりの すじ（はやさに あわせて ながれる）
    { const sp = Math.abs(wRing(u)); for(let q = 0; q < 24; q++){ const ph = (T * (.5 + sp * .22) + q * .0417) % 1, a = q * 2.399 + A * .5, p = pp(sv + 1 + ph * 30, cs(a) * 5.6, 3.2 + sn(a) * 5.2); glow(D, p.x, p.y, p.z, .5 + sp * .12, .5 + sp * .12, RAIN[q % 4], .45 * sn(ph * 3.14)); } }
    // ねこ：トンネルの まんなかで はしる（ねこが はしると わっかが まわる）
    if(u > P8.run0 - .2){
        const appear = sm((u - P8.run0) / 2.0), tr = u - P8.trip;
        if(tr < 0){ const sc = sv + lerp(26, 13, appear), p = pp(sc, 0, 0), pace = clamp(wRing(u) / 3.4, .3, 1.2);
            D.push({m: "ch_mat", x: p.x, y: .01, z: p.z, yaw: p.yaw});
            Cat(D, p.x, Math.abs(sn(T * (9 + pace * 8))) * .26 * pace, p.z, p.yaw, .62, false, [1, 1 + .05 * sn(T * (9 + pace * 8) * 2)]);
            for(let q = 0; q < 6; q++) glow(D, p.x - sn(p.yaw) * (.8 + q * .4), .3 + q % 2 * .2, p.z - cs(p.yaw) * (.8 + q * .4), 1.0 + q * .15, .5, [1, .95, .8], .35 - q * .05);
        } else if(tr < 5.2){   // ころんで ごろごろ → めを まわす
            const t1 = clamp(tr / .9, 0, 1);
            const sc = sAt(8, P8.trip) + 13 + 1.6 * ease(t1), lat = 4.5 * ease(clamp(tr / 1.1, 0, 1)), p = pp(sc, lat, 0), spinA = t1 < 1 ? tr * 11 : 0;
            Cat(D, p.x, Math.abs(sn(tr * 9)) * (1 - t1) * 1.2, p.z, p.yaw + spinA, .62, false, t1 >= 1 ? [1.06, .92] : [1, 1]); if(t1 >= 1) stars(D, p.x, 1.7, p.z, T, 5, .7, .4);
        }
    }
    // ねずみと ボタン
    { const sB = sAt(8, P8.btn) + 3.2, pb = pp(sB, -4.0, 0), down = u > P8.btn && u < P8.btn + .5 ? .78 : 1, vis = u > 3;
        if(vis){ D.push({m: "ch_btn", x: pb.x, y: 0, z: pb.z, yaw: pb.yaw + Math.PI * .5, sx: 1.2, sy: 1.2 * down, sz: 1.2}); const hop = u > P8.btn - 3 && u < P8.btn + 1 ? Math.abs(sn(T * 9)) * .4 : .06; Mouse(D, pb.x - cs(pb.yaw) * 1.3, hop, pb.z + sn(pb.yaw) * 1.3, pb.yaw + 1.2, 1.15);
            if(u > P8.btn - .4 && u < P8.btn + 2) for(let q = 0; q < 10; q++){ const a = q / 10 * TAU, t = u - P8.btn + .4; star(D, pb.x + cs(a) * t * 3, 3.6 + sn(a) * t * 2, pb.z + sn(a) * t * 3, .5, [1, .5, .3], Math.max(0, 1 - t / 2)); } } }
    // シャボンだま（チーズの）：ぷかぷか → ひとつ ぱちん
    if(u > P8.bub - .5 && u < P8.slide0 + .5){ const e = sm((u - P8.bub + .5) / 1.2) * (1 - sm((u - P8.slide0 + .4) / 1.2));
        for(let q = 0; q < 16; q++){ const f = (T * .06 * (1 + q % 3 * .3) + q * .0625) % 1, p = pp(sv + 3 + f * 26 + (q % 3), cs(q * 2.1 + T * .3) * (2.2 + (q % 4) * .9), 1.2 + sn(q * 1.7 + T * 1.1) * .8 + (q % 5) * .7);
            if(q === 3 && u > P8.pop) continue; glow(D, p.x, p.y, p.z, 1.5 + (q % 3) * .4, 1.5 + (q % 3) * .4, [1, .93, .55], .38 * e); glow(D, p.x + .2, p.y + .25, p.z, .3, .3, [1, 1, 1], .8 * e); }
        if(u > P8.pop && u < P8.pop + 1.6){ const p = pp(sv + 5, 0, 2.4), t = u - P8.pop; for(let q = 0; q < 16; q++){ const a = q / 16 * TAU; star(D, p.x + cs(a) * t * 4, p.y + sn(a) * t * 3 - t * t, p.z + sn(a) * t * 3, .5, RAIN[q % 4], Math.max(0, 1 - t / 1.6)); } } }
    // すべりだい：まぶしい すじ
    if(u > P8.slide0 && u < P8.slide1 + 1.2){ const e = sm((u - P8.slide0) / .8) * (1 - sm((u - P8.slide1) / 1.2));
        for(let q = 0; q < 36; q++){ const f = (T * 2.6 + q * .0277) % 1, a = q * 2.399, p = pp(sv + 24 - f * 28, cs(a) * 4.4, 1.5 + sn(a) * 3.6); glow(D, p.x, p.y, p.z, .5, .5 + e * 1.4, [1, .95, .6], .55 * e); } }
}

function festival(C, g, R, D, V, T, sea){
    const {pp, sAt, Cat, Mouse, stars} = C, u = V.u, col = FLOAT_COL[sea] || [1, .8, .5], sX = sAt(11, 10.9) + 12.5, fw = FIREWORK[sea] || FIREWORK.winter;
    // ちょうちんの はたらき：ゆらゆら
    for(let i = 0; i < 12; i++){ const sP = V.s + 2 + i * 5, side = i % 2 ? 1 : -1, p = pp(sP, side * 10, 6.7 + sn(T * 2 + i) * .15); D.push({m: "ch_lan", x: p.x, y: p.y, z: p.z, yaw: T + i, sx: 1.2, sy: 1.2, sz: 1.2}); }
    // おみこし パレード（ジープの まえを よこぎる）
    const kinds = ["ch_floatA", "ch_floatB", "ch_floatC"];
    for(let i = 0; i < 3; i++){ const tt = u - (P9.fl0 + i * P9.gap), lat = 34 - tt * P9.speed; if(tt < 0 || lat < -34) continue;
        const p = pp(sX, lat, 0), th = p.yaw + Math.PI / 2, bob = Math.abs(sn(T * 6 + i)) * .18; D.push({m: kinds[i], x: p.x, y: bob, z: p.z, yaw: th});
        glow(D, p.x, 3.4, p.z, 7.5, 5, col, .2);
        const top = pp(sX, lat, 0);
        if(i === 0) Cat(D, top.x, 2.2 + bob + Math.abs(sn(T * 9)) * .5, top.z, th + sn(T * 5) * .6, .52, false);
        if(i === 1){ Mouse(D, top.x, 3.55 + bob + Math.abs(sn(T * 14)) * .22, top.z, th + Math.PI * .5, 1.05); }
        if(i === 2){ for(let q = 0; q < 4; q++){ const m = pp(sX, lat + (q - 1.5) * 1.1, 0); Mouse(D, m.x, 2.2 + bob + Math.abs(sn(T * 10 + q * 1.4)) * .3, m.z, th + Math.PI, .7); } }
        for(let q = 0; q < 16; q++){ const f = (T * .7 + q * .0625 + i * .31) % 1, a = q * 2.1 + i; star(D, top.x + cs(a) * 2.6, 3 + f * 6, top.z + sn(a) * 2.6, .36, RAIN[(q + i) % 4], .9 * sn(f * 3.14)); }
    }
    // まいあがる ちょうちんと コンフェティ（とおりの うえ）
    if(u > P9.fl0 - 1 && u < 31) for(let q = 0; q < 30; q++){ const f = (T * .22 + q * .0333) % 1, a = q * 2.4, p = pp(V.s + 4 + (q % 6) * 3, cs(a) * 7, 8 - f * 7.4); star(D, p.x, p.y, p.z, .3, RAIN[q % 4], .8 * sn(f * 3.14)); }
    // はなび（きせつの いろ）
    P9.fire.forEach((t0, i) => { const tt = u - t0; if(tt < 0 || tt > 3.2) return; const side = i % 2 ? 1 : -1, c0 = fw[i % 3], p = pp(V.s + 14 + (i % 3) * 3, side * (7 + (i % 3) * 3), 14 + (i % 2) * 2);
        if(tt < .6) glow(D, p.x, p.y - (.6 - tt) * 14, p.z, .5, 1.2, [1, .95, .7], .9);   // のぼる ひかり
        else { const t = tt - .6; for(let q = 0; q < 40; q++){ const a = q / 40 * TAU, r = t * (7 + (q % 3) * 1.8); star(D, p.x + cs(a) * r * .9, p.y + sn(a) * r * .9 - t * t * 1.4, p.z + sn(a * 3) * r * .5, .55, q % 3 === 0 ? [1, 1, 1] : c0, Math.max(0, 1 - t / 2.4)); } glow(D, p.x, p.y, p.z, 8 * Math.max(0, 1 - t * 1.4), 8 * Math.max(0, 1 - t * 1.4), c0, .5 * Math.max(0, 1 - t * 1.6)); } });
}

function sky(C, g, R, D, V, T, sea){
    const {pp, sAt, SPR, Cat, Mouse, stars, RP} = C, u = V.u, sv = V.s, yaw = V.yaw;
    // ジープを もちあげる ふうせん（あたまの うえ）：ひとつ われる
    for(let i = 0; i < 5; i++){ if(i === 2 && u > P10.pop0) continue; const a = i / 5 * TAU + .4, bob = sn(T * 1.3 + i) * .18, x = V.x + cs(a) * 1.5, z = V.z + sn(a) * 1.5; D.push(SPR({m: "ch_bal", x, y: V.y + 3.6 + bob + (i % 2) * .3, z, yaw: T * .3 + i, sx: 2.8, sy: 2.8, sz: 2.8}, "ch_bal" + (i % 3), "c")); }
    if(u > P10.pop0 && u < P10.pop0 + 1.6){ const t = u - P10.pop0, a = 2 / 5 * TAU + .4, x = V.x + cs(a) * 1.5, z = V.z + sn(a) * 1.5; for(let q = 0; q < 16; q++){ const b = q / 16 * TAU; star(D, x + cs(b) * t * 3.4, V.y + 4.8 + sn(b) * t * 2.6 - t * t * 2, z + sn(b) * t * 3.4, .5, RAIN[q % 4], Math.max(0, 1 - t / 1.6)); } }
    // そらの ふうせん（ならんで ただよう）
    for(let i = 0; i < 20; i++){ const sP = sv - 6 + i * 4.4 + sn(T * .3 + i) * 1.2, lat = (i % 2 ? 1 : -1) * (5 + (i * 7) % 8), y = 1.5 + (i * 5) % 9 + sn(T * .8 + i * 1.7) * .6, p = pp(sP, lat, y);
        if(u > P10.pop1 && u < P10.pop1 + 1.2 && i === 4) continue;
        D.push(SPR({m: "ch_bal", x: p.x, y: p.y, z: p.z, yaw: T * .4 + i, sx: 1.8 + (i % 3) * .3, sy: 1.8 + (i % 3) * .3, sz: 1.8 + (i % 3) * .3}, "ch_bal" + (i % 3), "c")); }
    // ねずみ（ふうせんの たばに のって ピンで つつく）
    if(u > 9 && u < P10.pop0 + 3){ const near = clamp((u - 9) / 4, 0, 1), p = pp(sv + lerp(24, 3.4, near), lerp(8, 2.6, near), 2.2 + sn(T * 1.4) * .4);
        for(let q = 0; q < 4; q++){ const b = pp(sv + lerp(24, 3.4, near) + (q - 1.5) * .6, lerp(8, 2.6, near) + (q % 2) * .6, 4.6 + q % 2 * .5 + sn(T + q) * .2); D.push(SPR({m: "ch_bal", x: b.x, y: b.y, z: b.z, yaw: T + q, sx: 2.1, sy: 2.1, sz: 2.1}, "ch_bal" + (q % 3), "c")); }
        Mouse(D, p.x, p.y, p.z, p.yaw + Math.PI * .8, 1.1); const stab = u > P10.pop0 - 1.4 && u < P10.pop0 + .2 ? 1 : 0;
        D.push({m: "ch_pin", x: p.x - cs(p.yaw) * .1, y: p.y + .9 + stab * .1, z: p.z, yaw: p.yaw + Math.PI * .8, rx: -.25, sx: 1.1, sy: 1.1, sz: 1.1}); }
    // かさの ねこ（ふわふわ おちて いく）
    if(u > P10.umb - .5 && u < P10.umb + 9){ const t = u - P10.umb, p = pp(sv + 8 + t * 1.4, 7 - t * .5 + sn(t * 1.2) * 1.4, 12 - t * 1.9); D.push({m: "ch_umb", x: p.x, y: p.y + 1.6, z: p.z, yaw: T * .5, rz: sn(t * 1.6) * .18, sx: 1.2, sy: 1.2, sz: 1.2}); Cat(D, p.x, p.y, p.z, p.yaw + Math.PI + sn(t * 2) * .4, .5, false); }
    // ながれぼし
    for(const t0 of [8.0, 19.0, 27.0]){ const t = u - t0; if(t < 0 || t > 1.4) continue; for(let q = 0; q < 8; q++){ const f = clamp(t - q * .03, 0, 1.4), p = pp(sv + 30 - f * 22, 10 - f * 5 + (t0 % 3) * 2, 26 - f * 10); star(D, p.x, p.y, p.z, .7 - q * .06, [1, .95, .7], Math.max(0, 1 - t / 1.4) * (1 - q / 9)); } }
    // おおきな ほし（ジープが とおると キャッチ！）
    { const t = u - P10.star; if(t > -4 && t < 3){ const caught = t > 0, p = pp(sv + (caught ? 0 : -t * 0 + 7 + (-t) * 1.8), caught ? 0 : 1.2 * sn(T * 2), 2.6 + (caught ? t * 1.6 : 0)), sc = caught ? Math.max(0, 1 - t / 1.8) : 1;
        if(sc > .02){ star(D, p.x, p.y, p.z, 2.2 * sc, [1, .93, .4], .95); glow(D, p.x, p.y, p.z, 5 * sc, 5 * sc, [1, .9, .5], .35); }
        if(caught && t < 2) for(let q = 0; q < 22; q++){ const a = q / 22 * TAU; star(D, V.x + cs(a) * t * 3.4, V.y + 2.5 + sn(a * 2) * t * 1.6, V.z + sn(a) * t * 3.4, .45, RAIN[q % 4], Math.max(0, 1 - t / 2)); } } }
    // ゆらゆら ひかる ほこり（くもの かけら）
    for(let q = 0; q < 26; q++){ const f = (T * .1 + q * .0385) % 1, a = q * 2.4, p = pp(sv + f * 30, cs(a) * 9, 1 + sn(a) * 7); glow(D, p.x, p.y, p.z, 1.6, .8, [1, 1, 1], .3 * sn(f * 3.14)); }
}

// ---- ほしぞらの トンネル：ながれぼしが よこぎる／ほしが またたく ----
function tunnel(C, g, R, D, V, T, SH){
    const {pp, sAt} = C, u = V.u;
    for(let q = 0; q < 3; q++){ const w = (u - SH[q]) / 2.2; if(w < 0 || w > 1) continue; const s0 = sAt(9, SH[q] + 1.1), p = pp(s0 + 8, (q % 2 ? 1 : -1) * 7 * (1 - w * 2), 4 + 6 * (1 - w));
        for(let j = 0; j < 7; j++){ const f = j / 7; glow(D, p.x + sn(p.yaw) * 0, p.y + f * 1.2, p.z, .9 - f * .6, .5 - f * .3, [1, .95, .7], .9 * (1 - f) * (1 - w * .5)); }
        star(D, p.x, p.y, p.z, .7, [1, 1, .8], .95); }
    for(let i = 0; i < 40; i++){ const f = (u * .12 + i * .0617) % 1, p = pp(V.s + 4 + f * 24, ((i * 37) % 13 - 6) * .9, 3.2 + (i * 53) % 7 * .7); star(D, p.x, p.y, p.z, .22 + (i % 3) * .08, i % 4 ? [1, .95, .8] : [.7, .9, 1], .4 + .5 * Math.abs(sn(T * 2 + i)) * sm(f * 4) * (1 - sm((f - .75) * 4))); }
}
// ---- おかしの もりの みち：ポンポン はねる キノコと、ふわふわ とぶ かし ----
function forest(C, g, R, D, V, T){
    const {pp} = C, u = V.u;
    for(let i = 0; i < 36; i++){ const f = (T * .08 + i * .0278) % 1, a = i * 2.399, p = pp(V.s + 1 + f * 22, ((i * 29) % 15 - 7) * .8, 6 - f * 5.5 + sn(a + T) * .3); glow(D, p.x, p.y, p.z, .32, .32, [[1, .6, .8], [.6, .85, 1], [.8, 1, .6], [1, .9, .5]][i % 4], .8 * sm(f * 5) * (1 - sm((f - .8) * 5))); }
    for(let q = 0; q < 5; q++){ const w = u - (5 + q * 4.6); if(w < 0 || w > 1.2) continue; const p = pp(V.s + 7 + q * 2.2, (q % 2 ? 1 : -1) * 5.5, 1.2 + 1.8 * sn(w / 1.2 * Math.PI));
        D.push({m: "ch_mush", x: p.x, y: p.y, z: p.z, yaw: p.yaw, sx: 1.6, sy: 1.6 + .5 * sn(w * 7), sz: 1.6});
        star(D, p.x, p.y + 1.6, p.z, .5, [1, .9, .5], .9 * (1 - w / 1.2)); }
}
