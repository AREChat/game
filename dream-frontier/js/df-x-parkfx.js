// ===== 公園を あるくときの はでな 演出（入園口・エリアの レストラン・おもちゃ屋）2026-12-19 =====
//  ・ひかり（glow）と ほし（star）の えだけ。かたい ものは ない＝ぶつからない。 とおくでは ひかりの はしらだけ（かるく）。
//  ・ちかづくと「いらっしゃいませ！」の ひかりの ばくはつ と おと。 お店に はいる／かう ときも ばくはつ。
//  ・入園口：アーチの にじ・ちょうちんの チェイス・ゲートの サーチライトと はなび・ゲートを とおる ときの ファンファーレ。
//  ・おもちゃ屋：ふうせんが ぷかぷか／にじの わっか／ぽんっと はじける しかけ。
//  ・レストラン：えりあごとに ちがう（きのこの ほうし・ブルーの あわ・やりすぎの ほのお と はなび・スターの ながれぼし・ガーデンの みずしぶき）。
import {SHOPS} from "./df-x-shops.js"; import {EZ} from "./df-data.js";

const TAU = Math.PI * 2, sn = Math.sin, cs = Math.cos;
const hv = (i) => { let v = Math.imul(i + 1, 2654435761) >>> 0; v ^= v >>> 15; v = Math.imul(v, 2246822519) >>> 0; v ^= v >>> 13; return (v >>> 0) / 4294967296; };
const rainbow = (h, k) => { const q = (k == null ? 1 : k); return [(.55 + .45 * sn(h * TAU)) * q + (1 - q) * .8, (.55 + .45 * sn(h * TAU + 2.1)) * q + (1 - q) * .8, (.55 + .45 * sn(h * TAU + 4.2)) * q + (1 - q) * .8]; };
// 昼の あかるい そらでも 見えるように、ふつうは「ふつうの ぬり（add:false）」。ほんのり ひかる ハロだけ 足しこみ（add）。
const glow = (D, x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a, add: false});
const halo = (D, x, y, z, w, c, a) => D.push({s: "glow", x, y, z, w, h: w, c, a});
const star = (D, x, y, z, w, c, a) => D.push({s: "star", x, y, z, w, h: w, c, a, add: false});
const PAL = [[1, .45, .6], [1, .85, .3], [.4, .85, 1], [.55, 1, .55], [.8, .55, 1], [1, .6, .25]];

// えりあごとの いろ・ようす
const THEME = {
    resto_c: {col: [1, .8, .4], col2: [.5, .85, 1], say: "いらっしゃいませ〜！ ガーデン・テラスへ ようこそ！"},
    resto_g: {col: [.5, 1, .7], col2: [.75, .6, 1], say: "いらっしゃい！ きのこ しょくどうは ほかほか だよ〜！"},
    resto_l: {col: [.4, .8, 1], col2: [.8, 1, 1], say: "ようこそ！ ブルー・ダイナーは あちらへ どうぞ〜！"},
    resto_y: {col: [1, .5, .2], col2: [1, .9, .3], say: "いらっしゃい！！ やりすぎ しょくどうだ！ ドーン！"},
    resto_e: {col: [1, .9, .5], col2: [.6, .7, 1], say: "いらっしゃいませ。 スター・カフェは ほしぞらの したで…"},
    toy: {col: [1, .55, .8], col2: [.5, .9, 1], say: "ようこそ！ ドリーム・トイボックス！ ぽんっ！ おもちゃが いっぱい〜！"}
};
const FANCY = SHOPS.filter((s) => THEME[s.id]);

// ---- 見せ場の ばくはつ（イベント）：g._pfx に ためて、ここで えがく ----
export function pfxBurst(g, kind, x, z, opt){ (g._pfx || (g._pfx = [])).push(Object.assign({k: kind, x, z, t0: g.t, h: Math.random()}, opt || {})); if(g._pfx.length > 12) g._pfx.shift(); }
function drawBurst(D, e, T){
    const a = T - e.t0; if(a < 0 || a > 3.2) return false;
    const k = a / 3.2;
    if(e.k === "fw"){        // はなび：ほしが ひろがって、ちる
        const y0 = e.y || 12, n = 34, sp = e.r || 8;
        if(a < .5) glow(D, e.x, y0 * (a / .5) * .9, e.z, .6, [1, 1, .85], .9);
        else { const b = (a - .5) / 2.7, r = sp * (1 - Math.pow(1 - b, 2)); for(let i = 0; i < n; i++){ const th = i * 2.399, ph = ((i * 0.618) % 1) * Math.PI, rr = r * (.55 + .45 * ((i % 3) / 2));
            star(D, e.x + cs(th) * sn(ph) * rr, y0 + cs(ph) * rr - b * b * 3.2, e.z + sn(th) * sn(ph) * rr, .55 * (1 - b * .4), rainbow(e.h + i / n * .5), Math.max(0, 1 - b)); }
            halo(D, e.x, y0, e.z, 4 + 6 * (1 - b), rainbow(e.h), .35 * (1 - b)); }
    } else if(e.k === "coin"){ // コインの ふんすい
        for(let i = 0; i < 16; i++){ const th = i * 2.399, v = 2.2 + (i % 4) * .6, tt = a * .9, y = (e.y || 1) + v * tt * 3 - tt * tt * 5.5; if(y < 0) continue;
            star(D, e.x + cs(th) * tt * 2.2, y, e.z + sn(th) * tt * 2.2, .5, [1, .85, .25], 1 - k); }
    } else if(e.k === "pop"){  // ぽんっ！ きらきらと ひかりの わっか
        const r = 1 + a * 7;
        for(let i = 0; i < 24; i++){ const th = i / 24 * TAU; star(D, e.x + cs(th) * r, (e.y || 3) + sn(th * 3) * .6, e.z + sn(th) * r, .5, rainbow(e.h + i / 24), 1 - k); }
        for(let i = 0; i < 14; i++){ const th = i * 2.399 + e.h * 6, rr = a * (3 + (i % 4)), y = (e.y || 3) + a * (2 + i % 3) - a * a * 3; star(D, e.x + cs(th) * rr, y, e.z + sn(th) * rr, .42, PAL[i % PAL.length], 1 - k); }
        for(let i = 0; i < 16; i++){ const th = i * 2.399 + e.h * 5, rr = a * (2.2 + (i % 5) * .9), y = (e.y || 3) + a * (3.2 + i % 4) - a * a * 5.5; if(y > 0) D.push({m: "pf_c" + (i % 6), x: e.x + cs(th) * rr, y, z: e.z + sn(th) * rr, yaw: th + a * 7, rx: a * 9 + i, sx: 1.5, sy: 1.5, sz: 1.5}); }
        halo(D, e.x, e.y || 3, e.z, 3 + a * 6, e.c || [1, .9, .6], .55 * (1 - k));
    } else if(e.k === "gate"){ // 入園：ファンファーレの ひかりの シャワー
        for(let i = 0; i < 40; i++){ const lat = (hv(i) - .5) * 15, fall = ((a * 3.2 + hv(i + 90) * 8) % 8), y = 9 - fall; star(D, e.x + lat, y, e.z + (hv(i + 40) - .5) * 4, .55, rainbow(hv(i + 7)), 1 - k * .6); }
        for(let q = 0; q < 2; q++) glow(D, e.x + (q ? 7 : -7), 7, e.z, 5 + a * 3, PAL[(q * 2) % PAL.length], .5 * (1 - k));
    }
    return true;
}

// ---- 共通：お店の まえの ふぁさーど（プレイヤーの ほうを むく）----
function frontOf(sh, g){ const dx = g.x - sh.x, dz = g.z - sh.z, d = Math.hypot(dx, dz) || 1, fx = dx / d, fz = dz / d; return {fx, fz, lx: fz, lz: -fx, d}; }   // lx,lz：よこ（ひだり→みぎ）

function chaseFrame(D, sh, F, T, col, fast){
    // やねの ふちと よこの ふち：ぐるっと ひかりが ながれる チェイスライト（お店の 前 2.6m に 浮かせる）
    const bx = sh.x + F.fx * 2.6, bz = sh.z + F.fz * 2.6, W = 4.6, H = 8.8, N = 30, per = 2 * W + 2 * 2 * H * .6 + 0;
    const pts = []; for(let i = 0; i <= 10; i++) pts.push([-W + i * W * .2, H]); for(let i = 1; i <= 5; i++) pts.push([W, H - i * 1.4]); for(let i = 1; i <= 5; i++) pts.push([-W, H - i * 1.4]);
    pts.forEach((p, i) => { const on = ((i / pts.length - T * (fast ? .7 : .4)) % 1 + 1) % 1, a = .25 + .75 * Math.pow(Math.max(0, 1 - on * 2.6), 2) + .12 * sn(T * 5 + i), c = on < .38 ? col : rainbow(i / pts.length + T * .3, .6);
        D.push({m: "pf_l" + (i % 6), x: bx + F.lx * p[0], y: p[1], z: bz + F.lz * p[0], sx: .9 + (a > .7 ? .5 : 0), sy: .9 + (a > .7 ? .5 : 0), sz: .9 + (a > .7 ? .5 : 0)}); halo(D, bx + F.lx * p[0], p[1], bz + F.lz * p[0], 1.3 + (a > .7 ? .8 : 0), c, Math.min(1, a) * .7); });
}
function beam(D, sh, T, col, h0, kk){ // とおくからも めじるしに なる ひかりの はしら
    for(let i = 0; i < 9; i++){ const y = (h0 || 9) + i * 3.4; { const q = (.7 + .3 * sn(T * 2.4 + i * .8)); glow(D, sh.x, y, sh.z, 2.2 - i * .12, col, (.3 - i * .03) * q * kk); halo(D, sh.x, y, sh.z, 4.2 - i * .2, col, (.5 - i * .05) * q * kk); } }
}

// ---- レストランごとの とくべつな ようす ----
function restoFx(D, sh, F, T, near){
    const t = THEME[sh.id], x = sh.x, z = sh.z, c = t.col, c2 = t.col2;
    if(sh.id === "resto_g"){   // きのこの ほうし（ふわふわ のぼる）と ひかる ほたる
        for(let i = 0; i < 24; i++){ const ph = (T * .16 + i / 24) % 1, a = i * 2.399 + T * .3; glow(D, x + cs(a) * (2.5 + ph * 3), 1 + ph * 9, z + sn(a) * (2.5 + ph * 3), .5 + .2 * sn(T * 3 + i), i % 3 ? c : c2, sn(ph * 3.14) * .85); }
        for(let i = 0; i < 6; i++){ const a = T * (.5 + i * .07) + i * 1.05; glow(D, x + cs(a) * 4.6, 2.2 + sn(T * 1.3 + i) * 1.1, z + sn(a) * 4.6, .42, [1, 1, .6], .55 + .45 * sn(T * 6 + i * 2)); }
        halo(D, x, 3.4, z, 9, c, .3 + .1 * sn(T * 2));
    } else if(sh.id === "resto_l"){   // あわ（ぷくぷく のぼる）と なみの かがやき
        for(let i = 0; i < 26; i++){ const ph = (T * .2 + hv(i) + i / 26) % 1, a = i * 2.399; glow(D, x + cs(a) * (1.5 + hv(i + 5) * 4.4), .3 + ph * 11, z + sn(a) * (1.5 + hv(i + 5) * 4.4), .45 + hv(i + 9) * .55, i % 2 ? c2 : c, sn(ph * 3.14) * .75); }
        for(let i = 0; i < 12; i++){ const a = i / 12 * TAU + T * .9; glow(D, x + cs(a) * 5.6, .3 + (sn(a * 3 + T * 3) + 1) * .4, z + sn(a) * 5.6 * .6, .9, c, .35); }
    } else if(sh.id === "resto_y"){   // ほのおの ふきだし と はなび（やりすぎ）
        for(let s = -1; s <= 1; s += 2) for(let i = 0; i < 9; i++){ const ph = (T * 1.6 + i / 9 + (s > 0 ? .5 : 0)) % 1; glow(D, x + s * 4.4 + (hv(i + 3) - .5) * .8, .8 + ph * 7.5, z + 1.6, 1.8 * (1 - ph * .6), ph < .5 ? [1, .8, .25] : [1, .3, .1], (1 - ph) * .85); }
        for(let i = 0; i < 18; i++){ const a = i / 18 * TAU + T * 2.2; glow(D, x + cs(a) * 5.4, 9.2 + sn(a * 2 + T * 4) * .5, z + sn(a) * 2.2, .6, rainbow(i / 18 + T), .9); }
        // 4びょうごとに どーん！ はなび を 3つ
        for(let q = 0; q < 3; q++){ const P = 5, n = Math.floor((T - q * .5) / P), ph = (T - q * .5) - n * P; if(ph < 0 || ph > 3.1) continue; const e = {k: "fw", x: x + (hv(n * 3 + q) - .5) * 14, z: z + (hv(n * 3 + q + 1) - .5) * 5, y: 15 + hv(n + q) * 7, t0: T - ph, h: hv(n * 3 + q + 2), r: 9}; drawBurst(D, e, T); }
    } else if(sh.id === "resto_e"){   // ほしが めぐる／ながれぼし
        for(let i = 0; i < 16; i++){ const a = i / 16 * TAU + T * .6, r = 5.2 + (i % 3) * .8; star(D, x + cs(a) * r, 4 + sn(a * 2 + T) * 2.6 + (i % 4) * .6, z + sn(a) * r * .8, .5 + (i % 2) * .2, i % 2 ? c : c2, .5 + .4 * sn(T * 4 + i)); }
        { const P = 3.2, n = Math.floor(T / P), ph = (T - n * P) / P; if(ph < .55){ const b = ph / .55, sx = x - 12 + (hv(n) - .5) * 10, sy = 24 + hv(n + 1) * 8; for(let j = 0; j < 8; j++){ const bb = Math.max(0, b - j * .035); star(D, sx + bb * 26, sy - bb * 14, z + (hv(n + 2) - .5) * 12, .8 - j * .08, [1, 1, .9], (1 - j / 8) * (1 - b * .4)); } } }
    } else if(sh.id === "resto_c"){   // みずしぶきの アーチと ランタン
        for(let s = -1; s <= 1; s += 2) for(let i = 0; i < 12; i++){ const ph = (T * .8 + i / 12) % 1; glow(D, x + s * (1 + ph * 3.6), .6 + sn(ph * 3.14) * 4, z + F.fz * 2.4 * 0 + 2.2, .5, c2, .75 * sn(ph * 3.14)); }
        for(let i = 0; i < 7; i++){ const a = i / 7 * TAU + T * .4; glow(D, x + cs(a) * 4.8, 5.4 + sn(T * 2 + i) * .4, z + sn(a) * 2, .7, c, .7); }
    } else if(sh.id === "toy"){   // ふうせん・にじの わっか・ぽんっ！
        for(let i = 0; i < 11; i++){ const ph = (T * .07 + i / 11) % 1, bxx = x + (hv(i + 1) - .5) * 11 + sn(T * .9 + i * 1.7) * .8, by = 1.8 + ph * 14, bz = z + (hv(i + 20) - .5) * 4; D.push({m: "pf_b" + (i % 6), x: bxx, y: by, z: bz, yaw: T * .5 + i, rx: sn(T * 1.3 + i) * .08, sx: 1.25, sy: 1.25, sz: 1.25}); halo(D, bxx, by, bz, 2.6, PAL[i % PAL.length], .22); }
        for(let i = 0; i < 18; i++){ const a = i / 18 * TAU; const rx = cs(a) * 5.6, ry = 6 + sn(a) * 5.6; const c3 = rainbow(i / 18 - T * .5); glow(D, x + F.lx * rx + F.fx * 2.9, ry, z + F.lz * rx + F.fz * 2.9, .6, c3, .8); }   // お店の まえで ぐるぐる まわる にじの わっか（ぜんぶ ひかりの つぶ）
        { const P = 5.5, n = Math.floor(T / P), ph = T - n * P; if(ph < 3.2) drawBurst(D, {k: "pop", x: x + (hv(n) - .5) * 6, z: z + F.fz * 3, y: 4 + hv(n + 1) * 3, t0: T - ph, h: hv(n + 2)}, T); }
        for(let i = 0; i < 5; i++){ const ph = (T * 1.2 + i * .37) % 1, xx = -4 + i * 2 + ph * .6; const hop = Math.abs(sn((T * 2.2 + i * .7) * 3.14)); glow(D, x + F.lx * xx + F.fx * 3.4, .35 + hop * 1.1, z + F.lz * xx + F.fz * 3.4, .5, PAL[i % PAL.length], .8); }
    }
    if(near){   // ちかくでは ふくらむ スポットライト
        for(let q = 0; q < 2; q++){ const a = T * (q ? -.9 : .9) + q * 2, L = 12; for(let i = 0; i < 8; i++){ const r = 1.5 + i * 1.5; glow(D, x + cs(a) * r * .8, .5 + i * 1.4, z + sn(a) * r * .8 + F.fz * 2, .9 + i * .08, q ? c2 : c, .5 - i * .04); } }
    }
}

// ---- 入園口 ----
function gateFx(D, g, T, dist){
    const near = dist < 70, entry = !!g.entry;
    if(!near){   // とおくでは 2ほんの ひかりの はしら
        for(const x of [-6.2, 6.2]) for(let i = 0; i < 5; i++) glow(D, x, 8 + i * 4, EZ(54.6), 2.2, [1, .85, .4], .3 - i * .04);
        return;
    }
    // ① 開園口の アーチ：にじの アーチ（あたまの うえに ひかりの つぶが ぐるぐる）
    for(let i = 0; i < 26; i++){ const a = Math.PI * (i / 25), x = -cs(a) * 6.2, y = 6.2 + sn(a) * 3.6, on = (i / 26 + T * .5) % 1; glow(D, x, y, EZ(54.6), .7 + .3 * sn(T * 6 + i), rainbow(i / 26 - T * .35), .55 + .45 * (on < .3 ? 1 : .4)); }
    // ② よこの ちょうちん チェイス（アーチの はりの うえと した）
    for(let i = 0; i < 17; i++){ const x = -6 + i * .75, on = ((i / 17 - T * .8) % 1 + 1) % 1; glow(D, x, 3.05, EZ(54.1), .38, on < .2 ? [1, 1, .8] : rainbow(i / 17 + T * .4, .8), on < .2 ? 1 : .55); glow(D, x, 2.5, EZ(54.1), .3, rainbow(i / 17 - T * .4, .8), .4 + .4 * sn(T * 5 + i)); }
    // ③ ほしの シャワー（アーチの まんなかから ふる）
    for(let i = 0; i < 16; i++){ const ph = (T * .45 + i / 16) % 1, x = (hv(i + 11) - .5) * 9; star(D, x + sn(T + i) * .4, 6.5 - ph * 6, EZ(54.6) + (hv(i + 50) - .5) * 1.5, .42, rainbow(i / 16 + T * .2), sn(ph * 3.14) * .95); }
    // ④ チケットうりばの ネオン：ちかちか と はじける ほし
    for(const bx of [-9.2, -15.6]){ for(let i = 0; i < 12; i++){ const a = i / 12 * TAU + T * 1.4; glow(D, bx + cs(a) * 2.8, 4 + sn(a) * 2.6, EZ(56.6), .42, PAL[i % PAL.length], .45 + .45 * sn(T * 7 + i)); } star(D, bx, 6.8 + sn(T * 3) * .3, EZ(57.4), .9, [1, .9, .4], .75 + .25 * sn(T * 5)); }
    // ⑥ 入園まえは もっと にぎやか（入園ゲートの うえの はなび）
    {
      if(entry){ const P2 = 3.5, n2 = Math.floor((T + 1.7) / P2), ph2 = (T + 1.7) - n2 * P2; if(ph2 < 3.2) drawBurst(D, {k: "fw", x: (hv(n2 + 70) - .5) * 20, z: EZ(40 + hv(n2) * 10), y: 13 + hv(n2 + 3) * 6, t0: T - ph2, h: hv(n2 + 9), r: 7}, T); } }   // 入園まえは もっと にぎやか
    // ⑦ 荷物検査・ゲートの うえの かがやき
    for(const s of [-1, 1]){ glow(D, s * 9, 3.8, EZ(50), 3.6, [1, .8, .5], .1 + .05 * sn(T * 2)); glow(D, s * 9, 3.3, EZ(41), 3, [.7, 1, .8], .1 + .08 * sn(T * 2.3 + 1)); for(let i = 0; i < 6; i++){ const ph = (T * 1.1 + i / 6) % 1; glow(D, s * 4.3, .9 + .3 * sn(ph * 6), EZ(48.6 + ph * 3.8), .38, [1, .9, .4], .75); } }   // コンベアを ながれる ひかりの にもつ
}

// ---- ひろばの みなみの 「ゲートの もん」（z=30）：サーチライトと はなび ----
function castleFx(D, T){
    // ⑤ 入園ゲート（z=30）：ふたつの サーチライト と ひかりの なみ
    for(const s of [-1, 1]){ const a = sn(T * .8 + s) * .5; for(let i = 0; i < 11; i++){ const r = 1.5 + i * 2.1; glow(D, s * 7 + s * -a * r * .55, 10 + r * .95, 30 - r * .12, 1.2 + i * .12, [1, .95, .7], .5 - i * .04); } glow(D, s * 7, 10.4, 30, 1.6, rainbow(T * .3 + s), .9); }
    for(let i = 0; i < 20; i++){ const x = -8.4 + i * .88, on = ((i / 20 + T * .6) % 1); glow(D, x, 11.8 + .6 * sn(T * 3 + i), 29.4, .45, rainbow(on + .1), .35 + .55 * on); }
    // ⑥ ゲートの うえで はなび（7びょうごと）
    { const P = 7, n = Math.floor(T / P), ph = T - n * P; if(ph < 3.2) drawBurst(D, {k: "fw", x: (hv(n) - .5) * 14, z: 30, y: 15 + hv(n + 1) * 5, t0: T - ph, h: hv(n + 2), r: 8.5}, T); }
}

export const parkfx = {
    walkDyn(g, D){
        const T = g.t || 0, X = g.x, Z = g.z; if(!isFinite(X + Z)) return;
        // --- イベント（ばくはつ）---
        if(g._pfx){ g._pfx = g._pfx.filter((e) => T - e.t0 < 3.3 && T >= e.t0 - .2); for(const e of g._pfx) drawBurst(D, e, T); }
        // --- 入園口（z=30〜60 の あたり）---
        { const dist = Math.hypot(X - 0, Z - EZ(46)); if(dist < 120) gateFx(D, g, T, dist); }
        { const dc = Math.hypot(X, Z - 30); if(dc < 70) castleFx(D, T); }   // ひろばの みなみの もん
        // --- レストラン・おもちゃ屋 ---
        for(const sh of FANCY){
            const dx = X - sh.x, dz = Z - sh.z, d = Math.hypot(dx, dz), th = THEME[sh.id];
            if(d > 130) continue;
            if(d > 62){ beam(D, sh, T, th.col, 9, 1); continue; }   // とおくは ひかりの はしらだけ
            const F = frontOf(sh, g), near = d < 22;
            chaseFrame(D, sh, F, T, th.col, sh.id === "resto_y");
            beam(D, sh, T, th.col, 10.5, Math.max(.12, Math.min(1, (d - 12) / 34)));
            restoFx(D, sh, F, T, near);
            // ちかづいた しゅんかん：いらっしゃいませ！（1かい／ちかづくたびに／あまり つづけて ならさない）
            const key = "_pfxN_" + sh.id; if(d < 12.5 && !g[key] && !g.entry && !(g.ui && g.ui.el && g.ui.el.modal && g.ui.el.modal.classList && g.ui.el.modal.classList.contains("open"))){ g[key] = 1;
                if(T - (g._pfxGreetT || -99) > 14){ g._pfxGreetT = T; pfxBurst(g, "pop", sh.x + F.fx * 3.2, sh.z + F.fz * 3.2, {y: 3.4, c: th.col}); try{ g.sfx("chime"); g.ui.toast("✨ " + th.say, 2800); }catch(_e){} } }
            else if(d > 26) g[key] = 0;
        }
    }
};
