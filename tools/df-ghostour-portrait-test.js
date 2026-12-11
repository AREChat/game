// ゴースト・ギャラリー「おやしき ツアー」の だまし絵（どこから 見ても こっちを 見る 肖像画）を しらべる テスト（ブラウザ なしで うごく）。
//   node tools/df-ghostour-portrait-test.js
//   ① 絵（webp）が 3まい あって、 大きさが ゲームの 数字（PORTRAIT・SPRITE_H）と あう
//   ② 絵が かべに ぴったり：かべの うちがわ・かざりの ふち（ゆか 1.0m／てんじょう ちかく）・となりの がくぶち・しょくだいに かさならない
//   ③ ツアーの あいだ ずっと：カメラ（め）が 絵に ちかづきすぎない（すりぬけない）／黒目が 白目の そとに はみださない
//   ④ 黒目が のっている 人の ほうを むく（ひだりに いれば ひだり、 め の たかさが ひくければ した）。 まっ正面では まんなか
//   ⑤ 絵が よめた ときは、 その ばしょの いつもの がくぶち（立体）を 出さず、 絵と 目を D に 出す
"use strict";
const path = require("path"), fs = require("fs");
const JS = path.join(__dirname, "..", "dream-frontier", "js"), IMG = path.join(__dirname, "..", "dream-frontier", "img", "chara");
let ok = 0, ng = 0;
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: " + m); } }
// webp の よこ・たて（VP8 ／ VP8L ／ VP8X）
function webpSize(f){
    const b = fs.readFileSync(f); if(b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WEBP") return null;
    const k = b.toString("ascii", 12, 16);
    if(k === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if(k === "VP8L"){ const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
    if(k === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    return null;
}
// ブラウザの Image の かわり（すぐ よめた ことに する）
global.Image = class { set src(v){ this._s = v; this.naturalWidth = 1; this.naturalHeight = 1; setTimeout(() => this.onload && this.onload(), 0); } get src(){ return this._s; } };

(async () => {
    const TR = await import(path.join(JS, "df-x-ghostour.js")), SP = await import(path.join(JS, "df-sprites.js"));
    const Q = TR.PORTRAIT, PX = Q.px;
    // ① 絵の ファイル
    const want = {gh_portrait: [480, 600, Q.h], gh_eyew: [184, 212, 106 * PX], gh_eyep: [108, 108, 54 * PX]};
    for(const [n, [w, h, m]] of Object.entries(want)){
        const f = path.join(IMG, n + "_f.webp"), sz = fs.existsSync(f) ? webpSize(f) : null;
        check(sz && sz[0] === w && sz[1] === h, n + "_f.webp が " + w + "x" + h + "（いま " + (sz ? sz.join("x") : "なし") + "）");
        check(sz && fs.statSync(f).size < 60000, n + "_f.webp が 60KB より 小さい");
        check(SP.ONE.has(n), n + " は 1まい絵（ONE）");
        check(Math.abs(SP.SPRITE_H[n] * h / 256 - m) < .005, n + " の ゲームの 中の たかさ " + m.toFixed(3) + "m（SPRITE_H " + SP.SPRITE_H[n] + "）");
    }
    check(Math.abs(Q.w / Q.h - 480 / 600) < 1e-6, "絵の よこ・たての わりあい");
    // ② かべに ぴったり（へや1 ごせんぞの かいろう：かべの うちがわ 7.85m、 かざりの ふち 0.9〜1.0m と H-0.6m）
    const room = TR.ROOMS[Q.room], WALL = 8.1 - .25;
    check(Q.lr < WALL && WALL - Q.lr < .15, "絵が かべの すぐ まえ（かべから " + (WALL - Q.lr).toFixed(2) + "m）");
    check(Q.lr - Q.dp > 7.62, "黒目も がくぶちの ならび（7.62m）より かべがわ");
    check(Q.y0 > 1.0 && Q.y0 + Q.h < room.H - .6, "絵の たかさ " + Q.y0 + "〜" + (Q.y0 + Q.h) + "m が ゆかの かざり（1.0m）と てんじょうの かざり（" + (room.H - .6).toFixed(1) + "m）の あいだ");
    check(Math.abs(Q.lx - (2.6 + Q.i * 4.6)) < 1e-6, "絵は がくぶちの ならびの " + (Q.i + 1) + "ばんめ（lx " + Q.lx + "）");
    const x0 = Q.lx - Q.w / 2, x1 = Q.lx + Q.w / 2;
    check(x0 > 2.6 + (Q.i - 1) * 4.6 + 1.25 && x1 < 2.6 + (Q.i + 1) * 4.6 - 1.25, "となりの がくぶちに かさならない");
    check(x0 > 2.6 + (Q.i - 1) * 4.6 + 2.3 + .6 && x1 < 2.6 + Q.i * 4.6 + 2.3 - .6, "しょくだいに かさならない");
    // ③④ ツアーの あいだ
    const inEye = (ox, oy) => { let w = 0; for(let a = 0; a < Math.PI * 2; a += .05){ const x = ox / PX + 25 * Math.cos(a), y = oy / PX + 25 * Math.sin(a); w = Math.max(w, (x / 40) ** 2 + (y / 47) ** 2); } return w; };
    const b = TR.GT0[0] + Q.room * 34;   // へやの はじまり（へやの はば SP = 34m）
    for(const sea of ["normal", "halloween", "christmas"]){
        const P = TR.plan(sea); let near = 99, worst = 0, wrongX = 0, wrongY = 0, seen = 0;
        for(let t = 0; t <= P.total; t += .05){
            const rt = TR.route(sea, t); if(Math.abs(rt.n - Q.room) > 1) continue;
            const cam = [rt.x, 1.42 + rt.fy, rt.z], R = TR.portraitParts(b, cam);
            for(const d of R.D) near = Math.min(near, Math.hypot(d.x - cam[0], d.z - cam[2]));
            R.offs.forEach(([ox, oy, front], k) => {
                worst = Math.max(worst, inEye(ox, oy));
                const ex = b + Q.lx + Math.cos(Math.PI) * Q.eyes[k][0] * PX, ey = Q.y0 + Q.h / 2 - Q.eyes[k][1] * PX;
                // え の みぎ（ワールドの -x）がわに カメラが いれば 黒目も みぎ（ox > 0）
                const side = -(cam[0] - ex); if(Math.abs(side) > .5 && front > 0 && Math.sign(ox) !== Math.sign(side)) wrongX++;
                if(cam[1] < ey - .3 && !(oy < 0)) wrongY++;
                if(front > 0) seen++;
            });
        }
        check(near > 5, sea + "：め と 絵は いつも 5m より はなれて いる（いちばん ちかい " + near.toFixed(2) + "m）");
        check(worst <= 1.0001, sea + "：黒目が 白目から はみださない（" + worst.toFixed(3) + "）");
        check(wrongX === 0, sea + "：黒目が のっている 人の いる よこを むく（ちがう むき " + wrongX + "）");
        check(wrongY === 0, sea + "：め が ひくい ときは 黒目が した を むく（ちがう むき " + wrongY + "）");
        check(seen > 400, sea + "：絵の まえを とおる（" + seen + "）");
    }
    { // まっ正面・ななめから
        const ex = b + Q.lx - Q.eyes[0][0] * PX, ey = Q.y0 + Q.h / 2 - Q.eyes[0][1] * PX, ez = TR.GT0[1] + Q.lr;
        const f = TR.portraitParts(b, [ex, ey, ez - 6]).offs[0]; check(Math.hypot(f[0], f[1]) < 1e-6, "まっ正面では 黒目は まんなか");
        const L = TR.portraitParts(b, [ex + 5, ey, ez - 3]).offs[0], Rr = TR.portraitParts(b, [ex - 5, ey, ez - 3]).offs[0];
        check(L[0] < 0 && Rr[0] > 0 && Math.abs(L[0] + Rr[0]) < 1e-9, "ひだり・みぎ から 見ると 黒目が その ほうへ（" + (L[0] / PX).toFixed(1) + "px／" + (Rr[0] / PX).toFixed(1) + "px）");
        const U = TR.portraitParts(b, [ex, ey + 3, ez - 3]).offs[0]; check(U[1] > 0, "うえ から 見ると 黒目が うえへ");
    }
    // ⑤ dyn の なか
    await new Promise((r) => { for(const n of ["gh_portrait", "gh_eyew", "gh_eyep"]) SP.spriteReady(n); setTimeout(r, 20); });
    { const sea = "normal", P = TR.plan(sea), r1 = P.rooms[Q.room], t = (r1.t0 + r1.t1) / 2, R = {sea, pl: P, t, flicker: 0, pop: null, F: {}}, g = {t, lookYaw: 0, lookPitch: 0}, D = [];
      TR.ghostTour.dyn(g, R, D);
      const ps = D.filter((d) => d.p && /^gh_(portrait|eyew|eyep)$/.test(d.p));
      check(ps.filter((d) => d.p === "gh_portrait").length === 1 && ps.filter((d) => d.p === "gh_eyew").length === 2 && ps.filter((d) => d.p === "gh_eyep").length === 2, "絵 1まい・白目 2つ・黒目 2つ が 出る（" + ps.length + "）");
      check(ps.every((d) => d.fixed && d.ns && d.yaw === Math.PI), "絵は かべに そって 固定（カメラの ほうを むかない・かげ なし）");
      const fr = D.filter((d) => d.m === "gh_frame" && Math.abs(d.x - (b + Q.lx)) < .5 && Math.abs(d.z - (TR.GT0[1] + Q.lr)) < 1);
      check(fr.length === 0, "絵の ばしょに いつもの がくぶちは 出ない"); }
    console.log((ng ? "✗" : "✔") + " df-ghostour-portrait-test  OK " + ok + " / NG " + ng);
    process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
