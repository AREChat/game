// ===== 待ち列の 仕掛け その2（2026-12-20）=====
//  どの アトラクションも「10ふん ならんでも あきない」ように、待ち列の 道ばたに ならぶ しかけを 30しゅるい いじょう ようい。
//  ・ならびかたは ならぶ たびに ランダム。 しかけの しゅるいは、1かいの 待ち列の なかで ぜったいに かぶらない（ふくろから ひとつずつ だす）。
//  ・となりあう しかけは 30m いじょう はなす ＋ おなじ なかま（そら／ひとの むれ／もじの クイズ）を つづけて 出さない。
//  ・ぜんぶ ひかりの つぶ（glow・star）と 箱・円柱・玉の かたち（オリジナル）。 虫・魚・鳥・うさぎは だしません。
import {fxFlashSoft} from "./df-voice.js";
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
const PAL = ["#ff7ab0", "#ffd24a", "#7affd8", "#9a8aff", "#7ad8ff", "#ffb060", "#a8ff7a", "#ff8a8a"].map(rgb);
const RAIN = ["#ff5a5a", "#ffa040", "#ffe85a", "#6aee7a", "#5ac8ff", "#6a7aff", "#c07aff"].map(rgb);
const WHITE = [1, .97, .88];
const paw = (QP, s, SH, lat) => { const c = QP.at(clamp(s, 0, QP.total - .01)), a = QP.at(clamp(s - .8, 0, QP.total - .01)), b = QP.at(clamp(s + .8, 0, QP.total - .01)), psi = Math.atan2(b[0] - a[0], b[2] - a[2]); return {x: SH + c[0] - Math.cos(psi) * lat, z: c[2] + Math.sin(psi) * lat, psi, h: c[1] || 0}; };

// ---- クイズ・なぞなぞ（ぜんぶ オリジナルの ひとこと）----
const QUIZ = [
    ["1ねんは ふつう なんにち？", "365にち！"], ["にじは なん しょくに わけて よぶ？", "7しょく！"], ["みずは なん℃で こおる？", "0℃！"], ["1しゅうかんは なんにち？", "7にち！"],
    ["1じかんは なんぷん？", "60ぷん！"], ["9 × 9 は？", "81！"], ["ゆきの けっしょうは なんかく？", "6かく（ろっかっけい）！"], ["ピアノの けんばんは ぜんぶで いくつ？", "88こ！"],
    ["サイコロの うらと おもてを たすと？", "7！"], ["1メートルは なん センチ？", "100センチ！"], ["ちきゅうは 1にちに 1かい なにを してる？", "じてん（じぶんで くるっと まわる）！"],
    ["すいそと さんそが くっつくと なにに なる？", "みず！"], ["2を 10かい かけると？", "1024！"], ["さんかくけいの かどは いくつ？", "3つ！"], ["つきの みちかけは ひとまわり なんにち くらい？", "30にち くらい！"],
    ["12 ÷ 4 は？", "3！"], ["1ねんは なんかげつ？", "12かげつ！"], ["えんぴつの しんの おもな ざいりょうは？", "こくえん（と つち）！"]];
const RIDDLE = [
    ["たべられない パンは？", "フライパン！"], ["ふゆに みんなが だいすきな、あったかい だいこうぶつ（ちゅうしょくの ものは）？", "こたつ！"], ["くるくる まわるのに どこにも いかない のりものは？", "メリーゴーランド！"],
    ["ドアに ついていて、にぎって まわす ものは？", "ドアノブ！"], ["いつも あたまに ひを ともしている ものは？", "ろうそく！"], ["かたちが かわる ふしぎな おおぞらの わたは？", "くも！"],
    ["きると なみだが でる やさいは？", "たまねぎ！"], ["のぼると いつも くだりの みちは？", "かいだん（のぼりの ときも）…うそ！ ほんとうは「すべりだい」！"], ["よるに なると かならず みんなの うえに ひろがる ものは？", "よぞら！"]];
const bag = (a, seed) => { let i = Math.floor(hash(seed) * a.length); return a[i % a.length]; };

// ---- モデル ----
export function fx2Models(K){
    const {box, cyl, sph} = K.h; let M;
    M = K.h.model("qf_sbody").prims; box(M, 0, 0, 0, 1.7, .5, 1.7, "#8a8aa0", 0); cyl(M, 0, .5, 0, .5, .7, 2.3, "#e8e0cc", 10); box(M, -.9, 1.8, 0, .4, .3, .4, "#e8e0cc", 0); box(M, .9, 1.8, 0, .4, .3, .4, "#e8e0cc", 0);
    M = K.h.model("qf_shead").prims; sph(M, 0, .5, 0, .6, "#f2ead8", 1, 8); box(M, 0, .5, .58, .14, .26, .2, "#e0d6bf", 0); box(M, -.22, .68, .55, .16, .1, .08, "#2a2a3a", 0); box(M, .22, .68, .55, .16, .1, .08, "#2a2a3a", 0);
    M = K.h.model("qf_sign").prims; cyl(M, 0, 0, 0, .07, .09, 2.8, "#3a2a1a", 6); box(M, 0, 1.8, 0, 2.4, 1.5, .16, "#6a5ac8", 0); box(M, 0, 1.82, .02, 2.1, 1.2, .16, "#fff4c8", 0);
    M = K.h.model("qf_cannon").prims; cyl(M, 0, 0, 0, .45, .5, .5, "#5a4a9a", 10); cyl(M, 0, .5, 0, .3, .42, 1.9, "#ff5a7a", 10); cyl(M, 0, 1.3, 0, .34, .34, .12, "#ffd24a", 10); cyl(M, 0, 2.3, 0, .36, .3, .12, "#ffd24a", 10);
    M = K.h.model("qf_ball").prims; sph(M, 0, 0, 0, .95, "#cfd8f0", 1, 10); for(let i = 0; i < 14; i++){ const a = i * 2.4, b = Math.acos(1 - 2 * (i + .5) / 14); box(M, Math.cos(a) * Math.sin(b) * .92, Math.cos(b) * .92, Math.sin(a) * Math.sin(b) * .92, .3, .3, .3, i % 2 ? "#ffffff" : "#9ab0ff", a); } cyl(M, 0, .9, 0, .03, .03, 1.2, "#aaaaaa", 4);
    M = K.h.model("qf_robot").prims; box(M, 0, .5, 0, .9, 1.1, .7, "#9ab0d8", 0); box(M, 0, .9, .36, .5, .4, .06, "#ffd24a", 0); box(M, 0, 1.0, 0, .8, .6, .7, "#c8d8f0", 0); box(M, -.18, 1.0, .36, .16, .16, .06, "#7affd8", 0); box(M, .18, 1.0, .36, .16, .16, .06, "#7affd8", 0); cyl(M, 0, 1.6, 0, .03, .03, .4, "#ffd24a", 4); sph(M, 0, 2.02, 0, .1, "#ff7ab0", 1, 5); box(M, -.62, .55, 0, .2, .9, .25, "#7a90b8", 0); box(M, .62, .55, 0, .2, .9, .25, "#7a90b8", 0); box(M, -.25, -.02, 0, .26, .5, .3, "#7a90b8", 0); box(M, .25, -.02, 0, .26, .5, .3, "#7a90b8", 0);
    M = K.h.model("qf_cam").prims; for(const a of [0, 2.1, 4.2]) box(M, Math.cos(a) * .35, .7, Math.sin(a) * .35, .06, 1.4, .06, "#2a2a3a", a); box(M, 0, 1.55, 0, .9, .55, .6, "#2a2a3a", 0); cyl(M, 0, 1.55, .45, .22, .22, .4, "#7ad8ff", 10); box(M, 0, 1.9, -.1, .3, .12, .3, "#ffd24a", 0);
    M = K.h.model("qf_doorf").prims; box(M, -1.15, 0, 0, .25, 3.8, .35, "#6a4a2a", 0); box(M, 1.15, 0, 0, .25, 3.8, .35, "#6a4a2a", 0); box(M, 0, 3.55, 0, 2.55, .3, .35, "#6a4a2a", 0); box(M, 0, 3.9, 0, 2.9, .12, .45, "#ffd24a", 0);
    M = K.h.model("qf_doorp").prims; box(M, .85, 0, 0, 1.7, 3.4, .12, "#c05a7a", 0); box(M, .85, 0, .07, 1.3, 2.8, .05, "#e0809a", 0); sph(M, 1.5, 1.7, .15, .1, "#ffd24a", 1, 5);
    M = K.h.model("qf_chest").prims; box(M, 0, 0, 0, 1.8, .9, 1.1, "#8a5a2a", 0); box(M, 0, 0, .56, 1.86, .9, .06, "#ffd24a", 0); box(M, -.7, 0, 0, .12, .92, 1.14, "#ffd24a", 0); box(M, .7, 0, 0, .12, .92, 1.14, "#ffd24a", 0);
    M = K.h.model("qf_lid").prims; box(M, 0, .1, .55, 1.84, .34, 1.14, "#9a6a34", 0); box(M, -.7, .1, .55, .12, .36, 1.16, "#ffd24a", 0); box(M, .7, .1, .55, .12, .36, 1.16, "#ffd24a", 0); sph(M, 0, .1, 1.12, .1, "#ffd24a", 1, 5);
    M = K.h.model("qf_plasma").prims; cyl(M, 0, 0, 0, .7, .9, .9, "#3a3a5a", 10); cyl(M, 0, .9, 0, .5, .7, .4, "#5a5a8a", 10); sph(M, 0, 1.9, 0, 1.0, "#6a5ac8", 1, 10);
}

// ---- しかけの 一ぱんの てすう ----
//  h：{D, g, R, F, q, T, u, sNow, QP, SH, now, age, P(off,lat), gl, st, M, C, burst, toast, sfx, flash}
const K2 = {};
const def = (id, o) => { K2[id] = Object.assign({grp: "x", rng: 18, trig: []}, o); };
const P7 = (j) => PAL[((j % PAL.length) + PAL.length) % PAL.length];

def("ringrun", {rng: 20, trig: [[-12, (h) => { h.toast("💍 ひかりの わっかの トンネルを くぐるよ！", 2200); h.sfx("whoosh"); }]], draw(h){
    for(let j = 0; j < 10; j++){ const off = -10 + j * 2.6, lit = clamp(1 - Math.abs(h.u - off) / 6, 0, 1), col = h.C(j + Math.floor(h.T * 3)), n = 14;
        for(let k = 0; k < n; k++){ const a = k / n * TAU, p = h.P(off, Math.cos(a) * 3.1); h.st(p.x, p.h + 2.5 + Math.sin(a) * 2.5, p.z, .3 + lit * .45, k % 4 === 0 ? WHITE : col, .22 + lit * .78); } } }});
def("lanterns", {rng: 20, trig: [[-14, (h) => { h.toast("🏮 ちょうちんが ふわふわ のぼっていくよ", 2200); h.sfx("sparkle"); }]], draw(h){
    for(let i = 0; i < 22; i++){ const off = -14 + hash(i + h.seed) * 30, lat = (i % 2 ? 1 : -1) * (3.2 + hash(i + 3) * 6), start = -14 + hash(i + 9) * 8, rise = Math.max(0, h.u - start), p = h.P(off, lat + Math.sin(h.T + i) * .5), y = .4 + rise * .5 + Math.sin(h.T * 2 + i) * .15;
        if(h.u < start - 2 || y > 16) continue; const a = clamp(1 - y / 16, 0, 1); h.gl(p.x, p.h + y, p.z, 1.3, [1, .6 + hash(i) * .3, .3], .55 * a + .15); h.st(p.x, p.h + y, p.z, .5, WHITE, .8 * a); } }});
def("confetti", {rng: 16, trig: [[0, (h) => { h.mark(); h.toast("🎊 ぱーん！ クラッカーが はじけたよ！", 2000); h.sfx("fan"); h.flash(.18, "#ffffff"); }]], draw(h){
    for(const sd of [-1, 1]){ const p = h.P(0, sd * 4.4); h.M("qf_cannon", p.x, p.h, p.z, 0);
        if(h.age >= 0 && h.age < 3.4){ for(let j = 0; j < 44; j++){ const a = hash(j + sd * 9) * TAU, v = 2.5 + hash(j * 3 + sd) * 5, up = 4 + hash(j * 5) * 6, t = h.age, wob = Math.sin(t * 6 + j) * .3;
            h.st(p.x - sd * v * Math.min(t, 1.6) * .75 + Math.cos(a) * .6 * t, p.h + 2.3 + up * t - 4.2 * t * t + wob, p.z + Math.sin(a) * v * .5 * t, .3, P7(j + (sd > 0 ? 3 : 0)), clamp(1.3 - t / 3.4, 0, 1)); } } } }});
def("springrow", {rng: 18, trig: [[-12, (h) => { h.toast("⬆ ぴょんぴょん ばねの みち！", 2000); h.sfx("boing"); }]], draw(h){
    for(let j = 0; j < 7; j++){ const off = -9 + j * 3, sd = j % 2 ? -1 : 1, p = h.P(off, sd * 3.0), lit = clamp(1 - Math.abs(h.u - off) / 5, 0, 1), pr = Math.abs(Math.sin(h.T * 9 + j)) * lit, top = .9 + pr * 1.7;
        h.M("qf_spring", p.x, p.h, p.z, 0, 1, 1.0 + pr * 5, 1); h.gl(p.x, p.h + top, p.z, 1.2 + lit, h.C(j), .6); h.st(p.x, p.h + top + .4, p.z, .45, WHITE, .5 + lit * .5);
        h.M("guest" + ((h.n + j) % 6), p.x, p.h + top, p.z, p.psi + (sd > 0 ? -1 : 1), 1, 1, 1, "guest" + ((h.n + j) % 6)); } }});
def("bubbles", {rng: 22, trig: [[-14, (h) => { h.toast("🫧 シャボンだまが ふわふわ とんでくるよ", 2200); h.sfx("pop"); }]], draw(h){
    const ped = h.P(-2, 4.8); h.M("qf_pole", ped.x, ped.h, ped.z, 0, 1, .55, 1); h.gl(ped.x, ped.h + 1.8, ped.z, 1.6, h.C(0), .5);
    for(let i = 0; i < 28; i++){ const ph = (h.T * (.12 + hash(i) * .08) + hash(i + 5)) % 1, off = -2 + ph * 14 + hash(i + 2) * 3, lat = lerp(4.8, -3, ph) + Math.sin(h.T + i) * .7, y = 1.6 + ph * 3.4 + Math.sin(h.T * 1.5 + i) * .4, p = h.P(off, lat), w = .55 + hash(i + 7) * .6;
        h.gl(p.x, p.h + y, p.z, w, h.C(i), .32 * Math.sin(ph * Math.PI)); h.st(p.x - w * .15, p.h + y + w * .15, p.z, w * .35, WHITE, .9 * Math.sin(ph * Math.PI)); } }});
def("statue", {grp: "crowd", rng: 16, trig: [[-1.5, (h) => { h.mark(); h.toast("🏛 どうぞうが こっちを みた！？ …きのせい かな？", 2400); h.sfx("thump"); }]], draw(h){
    const sd = h.side, p = h.P(0, sd * 5.2), cam = h.P(h.u, 0), toCam = Math.atan2(cam.x - p.x, cam.z - p.z), fw = p.psi, tn = clamp((h.u + 9) / 6, 0, 1), yaw = fw + (angD(toCam, fw)) * tn;
    h.M("qf_sbody", p.x, p.h, p.z, p.psi + sd * Math.PI / 2, 1.1, 1.1, 1.1); h.M("qf_shead", p.x, p.h + 2.7, p.z, yaw, 1.1, 1.1, 1.1); const ey = Math.abs(h.u) < 2.4 ? 1 : 0;
    if(ey){ h.gl(p.x + Math.sin(yaw) * .7, p.h + 3.35, p.z + Math.cos(yaw) * .7, 1.1, [1, .9, .4], .9); } h.gl(p.x, p.h + 1.5, p.z, 3.4, h.C(1), .18); }});
function angD(a, b){ let d = a - b; while(d > Math.PI) d -= TAU; while(d < -Math.PI) d += TAU; return d; }
def("quiz", {grp: "txt", rng: 16, init(q, seed){ q.qa = bag(QUIZ, seed); }, trig: [[-13, (h) => { h.toast("❓ クイズ！　" + h.q.qa[0], 3400); h.sfx("clack"); }], [6, (h) => { h.mark(); h.toast("⭕ こたえ：" + h.q.qa[1], 2600); h.sfx("bell"); }]], draw(h){
    const p = h.P(0, h.side * 4.6), shown = h.age >= 0; h.M("qf_sign", p.x, p.h, p.z, p.psi + h.side * -.9 + Math.PI); h.gl(p.x, p.h + 2.6, p.z, 3.4, shown ? [.5, 1, .6] : h.C(1), .35 + .15 * Math.sin(h.T * 4)); for(let j = 0; j < 4; j++){ const a = h.T * 2 + j * TAU / 4; h.st(p.x + Math.cos(a) * 1.8, p.h + 2.6 + Math.sin(a) * 1.0, p.z + Math.sin(a) * .4, .4, h.C(j), .85); } }});
def("riddle", {grp: "txt", rng: 16, init(q, seed){ q.qa = bag(RIDDLE, seed + 5); }, trig: [[-13, (h) => { h.toast("🧩 なぞなぞ！　" + h.q.qa[0], 3400); h.sfx("clack"); }], [6, (h) => { h.mark(); h.toast("💡 こたえ：" + h.q.qa[1], 2600); h.sfx("chime"); }]], draw(h){
    const p = h.P(0, h.side * 4.6), shown = h.age >= 0; h.M("qf_sign", p.x, p.h, p.z, p.psi + h.side * -.9 + Math.PI); h.gl(p.x, p.h + 2.6, p.z, 3.4, shown ? [1, .85, .4] : h.C(2), .35 + .15 * Math.sin(h.T * 3)); for(let j = 0; j < 5; j++){ const ph = (h.T * .5 + j / 5) % 1; h.st(p.x + Math.sin(j * 2.1) * 1.4, p.h + 3.4 + ph * 2.2, p.z, .36, h.C(j), Math.sin(ph * Math.PI)); } }});
def("aurora", {grp: "sky", sky: true, rng: 26, trig: [[-18, (h) => { h.toast("🌌 そらに オーロラが ひろがったよ", 2400); h.sfx("chime"); }]], draw(h){
    const fade = clamp(1 - Math.abs(h.u + 2) / 26, 0, 1); const cols = [[.3, 1, .6], [.2, .9, .8], [.6, .5, 1], [1, .5, .9], [.4, 1, .7]];
    for(let k = 0; k < 5; k++) for(let j = 0; j < 22; j++){ const off = -24 + j * 2.2, lat = Math.sin(j * .35 + h.T * .7 + k) * 10, y = 14 + k * 1.7 + Math.sin(h.T * .9 + j * .5 + k) * 1.4, p = h.P(off, lat); h.gl(p.x, p.h + y, p.z, 5.2, cols[k], (.14 + .1 * Math.sin(h.T * 1.3 + j + k * 2)) * fade); } }});
def("meteors", {grp: "sky", sky: true, rng: 24, trig: [[-14, (h) => { h.toast("☄ りゅうせいぐん！ ねがいごとを どうぞ", 2400); h.sfx("whoosh"); }]], draw(h){
    for(let k = 0; k < 10; k++){ const ph = (h.u + 16 - k * 2.6) / 9; if(ph < 0 || ph > 1) continue; const lat0 = (hash(k + h.seed) - .5) * 30, off0 = -6 + hash(k + 2) * 18;
        for(let j = 0; j < 7; j++){ const f = ph - j * .035; if(f < 0) continue; const p = h.P(off0 + f * 14, lat0 * (1 - f * .8)); h.st(p.x, p.h + 24 - f * 20, p.z, .95 - j * .1, [1, .96, .8], (1 - ph * .4) * (1 - j * .13)); } } }});
def("paradewalk", {grp: "crowd", rng: 28, trig: [[-18, (h) => { h.toast("🚶 むこうの みちを ならぶ 人たちが てを ふってるよ", 2400); h.sfx("cheer"); }]], draw(h){
    for(let j = 0; j < 6; j++){ const off = 24 - ((h.T * 1.8 + j * 2.3 + h.seed) % 56) + j * 0, p = h.P(off, 5.6 + (j % 2) * .9), hop = Math.abs(Math.sin(h.T * 6 + j * 1.3)) * .2;
        if(Math.abs(off - h.u) > 40) continue; h.M("guest" + ((h.n + j) % 6), p.x, p.h + hop, p.z, p.psi + Math.PI + Math.sin(h.T * 3 + j) * .4, 1, 1, 1, "guest" + ((h.n + j) % 6)); h.st(p.x, p.h + 2.1 + Math.abs(Math.sin(h.T * 6 + j)) * .5, p.z, .3, h.C(j), .8); } }});
def("wave", {grp: "crowd", rng: 18, trig: [[-14, (h) => { h.toast("🙌 ウェーブ！ みんなで ジャンプ！", 2000); h.sfx("cheer"); }]], draw(h){
    const front = h.u + 7; for(const sd of [-1, 1]) for(let j = 0; j < 10; j++){ const off = -13 + j * 2.9, p = h.P(off, sd * 5.4), up = clamp(1 - Math.abs(off - front) / 3.2, 0, 1), y = Math.sin(up * Math.PI) * 1.3, cam = h.P(h.u, 0), yaw = Math.atan2(cam.x - p.x, cam.z - p.z);
        h.M("guest" + ((h.n + j + (sd > 0 ? 1 : 3)) % 6), p.x, p.h + y, p.z, yaw, 1.05, 1.05, 1.05, "guest" + ((h.n + j + (sd > 0 ? 1 : 3)) % 6)); if(up > .1) h.st(p.x, p.h + y + 2.2, p.z, .35 + up * .3, h.C(j), up); } }});
def("jets", {rng: 18, trig: [[-14, (h) => { h.toast("⛲ ひかりの ふんすいの アーチを くぐるよ", 2200); h.sfx("sparkle"); }]], draw(h){
    for(const sd of [-1, 1]){ const b = h.P(0, sd * 5.2); h.M("qf_pole", b.x, b.h, b.z, 0, 1.4, .4, 1.4); for(let k = 0; k < 5; k++) for(let i = 0; i < 12; i++){ const ph = ((h.T * .8 + k * .2 + i * .045) % 1), lat = sd * 5.2 * (1 - 2 * ph), off = (k - 2) * 1.5 + Math.sin(h.T + k) * .3, y = 1.2 + 5.8 * 4 * ph * (1 - ph), p = h.P(off, lat);
        h.st(p.x, p.h + y, p.z, .38, h.C(k + i), .9 * Math.sin(ph * Math.PI * .98 + .05)); } } }});
def("disco", {rng: 16, trig: [[-12, (h) => { h.toast("🪩 ディスコタイム！ はっぴー！", 2000); h.sfx("fan"); }]], draw(h){
    const c = h.P(0, 0), sp = Math.floor(h.T * 4); h.M("qf_ball", c.x, c.h + 6.4, c.z, h.T * 1.6, 1.2, 1.2, 1.2);
    for(let r = 0; r < 7; r++) for(let k = 0; k < 3; k++){ const p = h.P(-9 + r * 3, (k - 1) * 2.6), on = hash(r * 7 + k * 3 + sp) > .45; h.gl(p.x, p.h + .06, p.z, 2.5, P7(r + k + sp), on ? .55 : .12); }
    for(let j = 0; j < 12; j++){ const a = h.T * 1.4 + j * TAU / 12, off = Math.cos(a) * 9, lat = Math.sin(a) * 7, p = h.P(off, lat); h.st(p.x, p.h + 1.2 + Math.sin(h.T * 3 + j) * .5, p.z, .45, h.C(j), .9); h.gl(p.x, p.h + 2.6, p.z, 1.0, h.C(j + 1), .35); } }});
def("robots", {grp: "crowd", rng: 16, trig: [[-12, (h) => { h.toast("🤖 ロボットバンドが えんそうちゅう！", 2200); h.sfx("start"); }]], draw(h){
    const sd = h.side; for(let j = 0; j < 3; j++){ const p = h.P(-3 + j * 3, sd * 5.8), y = Math.abs(Math.sin(h.T * 5 + j * 1.7)) * .35, cam = h.P(h.u, 0); h.M("qf_robot", p.x, p.h + y, p.z, Math.atan2(cam.x - p.x, cam.z - p.z) + Math.sin(h.T * 3 + j) * .35, 1.3, 1.3, 1.3);
        const ph = (h.T * .7 + j * .3) % 1; h.st(p.x + Math.sin(j * 3 + h.T) * .6, p.h + 3.3 + ph * 3, p.z, .5, h.C(j), Math.sin(ph * Math.PI)); h.gl(p.x, p.h + 1.4, p.z, 2.4, h.C(j + 1), .22); } }});
def("photo", {grp: "crowd", rng: 14, trig: [[-.5, (h) => { h.mark(); h.toast("📸 パシャ！ いい えがお！", 1800); h.sfx("shutter"); h.flash(.55, "#ffffff"); h.burst(h.P(0, 0), 3.2, 30); }]], draw(h){
    for(const sd of [-1, 1]){ const p = h.P(0, sd * 4.8); h.M("qf_cam", p.x, p.h, p.z, p.psi + sd * Math.PI / 2 * -1 + Math.PI); h.gl(p.x, p.h + 2.2, p.z, h.age >= 0 && h.age < .5 ? 5 : 1.0, [1, 1, 1], h.age >= 0 && h.age < .5 ? .9 : .35); }
    for(let j = 0; j < 16; j++){ const a = j / 16 * TAU, p = h.P(0, Math.cos(a) * 2.6); h.st(p.x, p.h + 2.6 + Math.sin(a) * 1.9, p.z, .3, h.C(j), .5 + .4 * Math.sin(h.T * 4 + j)); } }});
def("spots", {rng: 20, trig: [[-12, (h) => { h.toast("🔦 スポットライトが てらしてくれるよ", 2000); h.sfx("start"); }]], draw(h){
    for(let j = 0; j < 4; j++){ const sd = j % 2 ? -1 : 1, b = h.P(-9 + j * 6, sd * 7), col = h.C(j), sw = Math.sin(h.T * 1.1 + j * 1.9) * 4; for(let i = 0; i < 12; i++){ const f = i / 11, p = h.P(-9 + j * 6 + sw * f * .6, sd * (7 - 7 * f * .9 - Math.sin(h.T + j) * 1.2 * f)); h.gl(p.x, p.h + .8 + f * 7.5, p.z, 1.0 + f * .6, col, .45 - f * .2); } h.gl(b.x, b.h + .6, b.z, 1.6, col, .8);
        const pool = h.P(-9 + j * 6 + sw * .6, sd * (.7 + Math.sin(h.T + j) * 1.2)); h.gl(pool.x, pool.h + .06, pool.z, 4.4, col, .4); } }});
def("snow", {rng: 22, trig: [[-14, (h) => { h.toast("❄ ひかりの ゆきが ふってきたよ", 2200); h.sfx("chime"); }]], draw(h){
    const fade = clamp(1 - Math.abs(h.u) / 20, 0, 1); for(let i = 0; i < 64; i++){ const ph = (h.T * (.16 + hash(i) * .1) + hash(i + 4)) % 1, off = h.u - 14 + hash(i + 8) * 28, lat = (hash(i + 3) - .5) * 16 + Math.sin(h.T + i) * .6, p = h.P(off, lat);
        h.st(p.x, p.h + 9 * (1 - ph), p.z, .28 + hash(i + 1) * .2, [.85, .95, 1], fade * .9 * clamp(Math.sin(ph * Math.PI) * 2, 0, 1)); } }});
def("balloons", {rng: 16, trig: [[-3, (h) => { h.toast("🎈 ふうせんの アーチを くぐるよ", 1800); h.sfx("start"); }], [-1.4, (h) => h.sfx("pop")], [.2, (h) => h.sfx("pop")], [1.8, (h) => h.sfx("pop")], [3.4, (h) => { h.sfx("pop"); h.mark(); }]], draw(h){
    for(let j = 0; j < 13; j++){ const a = j / 12 * Math.PI, popU = -3.6 + j * .62, p = h.P(0, Math.cos(a) * 4.0), y = .8 + Math.sin(a) * 4.2 + Math.sin(h.T * 2 + j) * .12;
        if(h.u < popU) { h.M("ch_bal", p.x, p.h + y, p.z, h.T * .5 + j, 1.5, 1.5, 1.5); h.gl(p.x, p.h + y + .7, p.z, 1.4, P7(j), .3); } else { const t = (h.u - popU) / 3; if(t < 1) for(let i = 0; i < 8; i++){ const aa = i / 8 * TAU; h.st(p.x + Math.cos(aa) * t * 2.4, p.h + y + .7 + Math.sin(aa) * t * 2.4 - t * t * 2, p.z, .3, P7(j + i), 1 - t); } } } }});
def("rainbow", {grp: "sky", sky: true, rng: 22, trig: [[-12, (h) => { h.toast("🌈 にじの アーチを くぐるよ！", 2200); h.sfx("chime"); }]], draw(h){
    const fade = clamp(1 - Math.abs(h.u) / 18, 0, 1) * .95; for(let k = 0; k < 7; k++) for(let j = 0; j <= 20; j++){ const a = j / 20 * Math.PI, R = 6.2 + k * .55, p = h.P(0, Math.cos(a) * R); h.gl(p.x, p.h + Math.sin(a) * R * .85, p.z, .95, RAIN[k], .55 * fade); } }});
def("countdown", {grp: "txt", rng: 16, trig: [[-12, (h) => { h.toast("⏱ カウントダウン！ いくよー", 1500); h.sfx("tick"); }], [-9.5, (h) => h.sfx("tick")], [-5.5, (h) => h.sfx("tick")], [-1.5, (h) => h.sfx("tick")], [2.5, (h) => h.sfx("tick")], [6.5, (h) => { h.mark(); h.toast("🎉 ゴー！！", 1400); h.sfx("fan"); h.flash(.3, "#ffe9a0"); h.burst(h.P(8, 0), 4.2, 40); }]], draw(h){
    for(let j = 0; j < 5; j++){ const off = -10 + j * 4, lit = clamp(1 - Math.abs(h.u - off) / 3, 0, 1), p = h.P(off, 0), sc = 1.7 + lit * .7; h.M("ch_d" + (5 - j), p.x, p.h + 5.2, p.z, p.psi + Math.PI, sc, sc, sc * .6); h.gl(p.x, p.h + 5.5, p.z, 3 + lit * 2, h.C(j), .3 + lit * .5); } }});
def("drumpads", {rng: 14, trig: [[-10, (h) => { h.toast("🥁 リズムパッドを ふんで あそぼう！", 2000); }], [-8.4, (h) => h.sfx("ok")], [-4.4, (h) => h.sfx("coin")], [-.4, (h) => h.sfx("start")], [3.6, (h) => h.sfx("bell")], [7.6, (h) => h.sfx("gold")]], draw(h){
    for(let j = 0; j < 5; j++){ const off = -8 + j * 4, lit = clamp(1 - Math.abs(h.u - off - 1.3) / 2.2, 0, 1), p = h.P(off, 0); h.M("qf_pad", p.x, p.h + .03, p.z, h.T * .3, 1.0 + lit * .12, 1, 1.0 + lit * .12); h.gl(p.x, p.h + .3, p.z, 2.4 + lit * 2.6, h.C(j), .3 + lit * .6);
        if(lit > .1) for(let k = 0; k < 8; k++){ const a = k / 8 * TAU; h.st(p.x + Math.cos(a) * (1.4 + lit), p.h + .5 + lit * 1.5, p.z + Math.sin(a) * (1.4 + lit), .35, h.C(k), lit); } } }});
def("door", {grp: "crowd", rng: 14, trig: [[-8, (h) => { h.toast("🚪 とびらが ゆっくり ひらくよ…", 2000); h.sfx("door"); }], [0, (h) => { h.mark(); h.toast("✨ まぶしい！ ひかりが あふれたよ", 2000); h.sfx("chime"); h.flash(.3, "#ffffff"); }]], draw(h){
    const sd = h.side, p = h.P(0, sd * 6.2), open = clamp((h.u + 8) / 8, 0, 1) * 1.7, yaw = p.psi + sd * Math.PI / 2; h.M("qf_doorf", p.x, p.h, p.z, yaw); h.M("qf_doorp", p.x, p.h, p.z, yaw + (sd > 0 ? 1 : -1) * 0 + open * .0 + (sd > 0 ? open : -open), 1, 1, 1);
    h.gl(p.x, p.h + 1.8, p.z, 2.5 + open * 6, [1, .95, .7], .25 + open * .35); if(open > .6) for(let k = 0; k < 18; k++){ const ph = (h.T * .6 + k / 18) % 1, q2 = h.P(Math.sin(k * 2.7) * 1.2, sd * (6.2 - ph * 5)); h.st(q2.x, q2.h + .6 + hash(k) * 3, q2.z, .4, h.C(k), Math.sin(ph * Math.PI) * (open - .5)); } }});
def("lasers", {grp: "sky", sky: true, rng: 16, trig: [[-12, (h) => { h.toast("🔆 ひかりの あみが ゆらゆら…", 2000); h.sfx("warp"); }]], draw(h){
    for(let k = 0; k < 3; k++) for(let b = 0; b < 3; b++){ const off = -6 + k * 6, y0 = 3 + 2.5 * Math.sin(h.T * 1.3 + k + b * 2), y1 = 3 + 2.5 * Math.sin(h.T * 1.7 + k * 2 + b), col = [[1, .3, .4], [.3, 1, .9], [.6, 1, .3]][b];
        for(let i = 0; i <= 14; i++){ const f = i / 14, p = h.P(off + b * .5, lerp(-8, 8, f)); h.gl(p.x, p.h + lerp(y0, y1, f), p.z, .7, col, .55); } } }});
def("thanks", {grp: "txt", rng: 16, trig: [[-8, (h) => { h.mark(); const m = Math.max(0, Math.ceil(h.R.w * (1 - h.R.t / h.R.secs))); h.toast("💛 ならんでくれて ありがとう！ あと 約 " + m + " ふんだよ", 2800); h.sfx("cheer"); }]], draw(h){
    for(const sd of [-1, 1]) for(let i = 0; i < 18; i++){ const ph = (h.T * .45 + hash(i + sd) ) % 1, p = h.P(-6 + hash(i + 4) * 12, sd * (3 + hash(i + 7) * 3)); h.st(p.x, p.h + .4 + ph * 6, p.z, .4, h.C(i), Math.sin(ph * Math.PI) * .9); h.gl(p.x, p.h + .4 + ph * 6, p.z, .9, [1, .55, .75], Math.sin(ph * Math.PI) * .35); } }});
def("orbs", {rng: 18, trig: [[-12, (h) => { h.toast("⭐ ひかる たまを 5つ あつめよう！", 2000); h.sfx("sparkle"); }], [-4.6, (h) => { h.sfx("coin"); h.toast("⭐ 1/5", 900); h.burst(h.P(-4, 1.2), 1.8, 16); }], [-.6, (h) => { h.sfx("coin"); h.toast("⭐ 2/5", 900); h.burst(h.P(0, -1.2), 1.8, 16); }], [3.4, (h) => { h.sfx("coin"); h.toast("⭐ 3/5", 900); h.burst(h.P(4, 1.2), 1.8, 16); }], [7.4, (h) => { h.sfx("coin"); h.toast("⭐ 4/5", 900); h.burst(h.P(8, -1.2), 1.8, 16); }], [11.4, (h) => { h.sfx("gold"); h.toast("🎉 ぜんぶ あつめた！ すごい！", 1800); h.mark(); h.burst(h.P(12, 0), 2.6, 40); }]], draw(h){
    for(let j = 0; j < 5; j++){ const off = -4 + j * 4, lat = j % 2 ? -1.2 : 1.2; if(h.u > off - .4 + 0.0 && j >= 0 && h.u > off) continue; const p = h.P(off, lat), y = 1.8 + Math.sin(h.T * 3 + j) * .25; h.gl(p.x, p.h + y, p.z, 1.5, [1, .9, .4], .8); h.st(p.x, p.h + y, p.z, .75, WHITE, 1); } }});
def("floaters", {rng: 20, trig: [[-14, (h) => { h.toast("🫧 ぷかぷか… むじゅうりょく ゾーン！", 2200); h.sfx("boing"); }]], draw(h){
    for(let i = 0; i < 9; i++){ const off = -12 + hash(i + h.seed) * 26, lat = (hash(i + 3) - .5) * 12, p = h.P(off, lat), y = 2.2 + Math.sin(h.T * .7 + i) * 1.3; h.M("ch_bal", p.x, p.h + y, p.z, h.T * .8 + i, 1.4, 1.4, 1.4); h.gl(p.x, p.h + y + .7, p.z, 1.6, P7(i), .3); }
    for(let i = 0; i < 16; i++){ const p = h.P(-12 + hash(i + 11) * 26, (hash(i + 13) - .5) * 14); h.st(p.x, p.h + 1 + ((h.T * .3 + hash(i)) % 1) * 5, p.z, .36, h.C(i), .75); } }});
def("wind", {rng: 18, trig: [[-14, (h) => { h.toast("💨 かぜの トンネル！ ぴゅーっ", 2000); h.sfx("gale"); }]], draw(h){
    const fade = clamp(1 - Math.abs(h.u) / 17, 0, 1); for(let i = 0; i < 42; i++){ const lat = (hash(i) - .5) * 7, y = .4 + hash(i + 3) * 4, f = ((h.T * 1.8 + hash(i + 6)) % 1), off = h.u + 18 - f * 34;
        for(let k = 0; k < 3; k++){ const p = h.P(off + k * .8, lat); h.st(p.x, p.h + y, p.z, .28, [.85, .95, 1], fade * (1 - k * .3) * .8); } } }});
def("mist", {rng: 18, trig: [[-14, (h) => { h.toast("☁ ひんやり きりの ゾーン…", 2000); h.sfx("chime"); }]], draw(h){
    const fade = clamp(1 - Math.abs(h.u) / 16, 0, 1); for(let i = 0; i < 16; i++){ const off = -13 + hash(i + h.seed) * 26, lat = (hash(i + 3) - .5) * 11, p = h.P(off + Math.sin(h.T * .3 + i) * 1.5, lat); h.gl(p.x, p.h + .7 + Math.sin(h.T * .6 + i) * .3, p.z, 6, [.7, .82, 1], .2 * fade); }
    for(let i = 0; i < 8; i++){ const p = h.P(-10 + i * 2.8, Math.sin(h.T * .8 + i) * 3); h.gl(p.x, p.h + 1.4 + Math.sin(h.T + i) * .4, p.z, .9, P7(i), .5 * fade); } }});
def("starcarpet", {rng: 16, trig: [[-12, (h) => { h.toast("⭐ ほしの じゅうたん！ あしもとが きらきら", 2000); h.sfx("sparkle"); }]], draw(h){
    const cam = h.P(h.u, 0); for(let i = 0; i < 64; i++){ const p = h.P(-14 + hash(i) * 28, (hash(i + 5) - .5) * 8), d = Math.hypot(p.x - cam.x, p.z - cam.z), wv = Math.sin(d * .9 - h.T * 4) * .5 + .5; h.st(p.x, p.h + .08, p.z, .3 + wv * .3, h.C(i), clamp(.25 + wv * .75 - d * .015, 0, 1)); } }});
def("treasure", {grp: "crowd", rng: 14, trig: [[-1.2, (h) => { h.mark(); h.toast("🎁 たからばこが ひらいた！ ぴかーっ！", 2000); h.sfx("gold"); }]], draw(h){
    const sd = h.side, p = h.P(0, sd * 4.8), yaw = p.psi + sd * Math.PI / 2, ao = h.age >= 0 ? clamp(h.age / .7, 0, 1) : 0; h.M("qf_chest", p.x, p.h, p.z, yaw); h.M("qf_lid", p.x, p.h + .9, p.z, yaw, 1, 1, 1, null, -ao * 1.25);
    h.gl(p.x, p.h + .9, p.z, 1.6 + ao * 2, [1, .85, .3], .35 + ao * .45); if(ao > 0) for(let j = 0; j < 26; j++){ const t = (h.age + hash(j) * 1.3) % 2.2, a = hash(j + 3) * TAU; h.st(p.x + Math.cos(a) * t * 1.6, p.h + 1.2 + t * 4 - t * t * 2.6, p.z + Math.sin(a) * t * 1.6, .38, j % 3 ? [1, .85, .3] : WHITE, clamp(1 - t / 2.2, 0, 1)); } }});
def("plasma", {grp: "crowd", rng: 14, trig: [[-6, (h) => { h.toast("⚡ ビリビリ プラズマ！ ちかづくと のびるよ", 2000); h.sfx("warp"); }]], draw(h){
    const sd = h.side, p = h.P(0, sd * 5.2), cx = p.x, cy = p.h + 2.8, cz = p.z, near = clamp(1 - Math.abs(h.u) / 10, 0, 1), sp = Math.floor(h.T * 9); h.M("qf_plasma", p.x, p.h, p.z, 0); h.gl(cx, cy, cz, 3.6, [.6, .5, 1], .45 + .2 * Math.sin(h.T * 8));
    for(let k = 0; k < 7; k++){ const a = hash(k + sp * 3) * TAU, e = (hash(k + 4 + sp) - .3) * 1.3, len = (k === 0 ? 1.1 + near * 2 : 1) * 1.0, tx = Math.cos(a) * Math.cos(e), tz = Math.sin(a) * Math.cos(e), ty = Math.sin(e);
        for(let i = 1; i <= 6; i++){ const f = i / 6, j = (hash(i + k * 7 + sp) - .5) * .35; h.st(cx + (tx * f * 1.0 * len + j) * (k === 0 && near > .3 ? -sd * 2.6 * f : 1) , cy + (ty * f + j) * 1.0, cz + tz * f * len + j, .3, [.8, .75, 1], .9 - f * .2); } } }});
def("pin", {rng: 20, trig: [], draw(h){
    for(let j = -1; j <= 1; j++){ const sd = j % 2 ? -1 : 1, p = h.P(j * 8, sd * 4.8); h.M("qf_pole", p.x, p.h, p.z, 0); h.M("qf_blade", p.x, p.h + 3.2, p.z, h.T * (3 + (j + 2)) * sd); for(let k = 0; k < 4; k++){ const a = h.T * 3 * sd + k * TAU / 4; h.gl(p.x + Math.cos(a) * 1.2, p.h + 3.3, p.z + Math.sin(a) * 1.2, .5, h.C(k), .8); } } }, note: "かざぐるま"});
def("sprinkle", {rng: 14, trig: [[-10, (h) => { h.toast("✨ きらきら シャワー！", 1800); h.sfx("sparkle"); }]], draw(h){
    for(let i = 0; i < 40; i++){ const ph = (h.T * .7 + hash(i)) % 1, p = h.P(h.u - 4 + hash(i + 2) * 12, (hash(i + 5) - .5) * 9); h.st(p.x, p.h + 6.5 * (1 - ph), p.z, .32, h.C(i), clamp(Math.sin(ph * Math.PI) * 1.4, 0, 1)); } }});
def("kites", {grp: "sky", rng: 20, trig: [[-14, (h) => { h.toast("🪁 そらに たこが たくさん！", 2000); h.sfx("whoosh"); }]], draw(h){
    for(let i = 0; i < 6; i++){ const off = -12 + i * 4.4, lat = Math.sin(h.T * .5 + i * 1.3) * 7, y = 8 + Math.sin(h.T * .9 + i) * 1.6 + i % 3, p = h.P(off, lat); h.gl(p.x, p.h + y, p.z, 1.6, P7(i), .8); h.st(p.x, p.h + y, p.z, .9, WHITE, .8);
        for(let k = 1; k <= 6; k++){ const f = k / 7, q2 = h.P(off - f * 3, lat * (1 - f) * .8 + Math.sin(h.T + k + i) * .4); h.st(q2.x, q2.h + y * (1 - f) + .5, q2.z, .2, P7(i), .7 - f * .3); } } }});
def("lamps", {rng: 20, trig: [[-14, (h) => { h.toast("💡 ひとつずつ あかりが ともるよ", 2000); h.sfx("bell"); }]], draw(h){
    for(let j = 0; j < 8; j++){ const off = -12 + j * 3.4, sd = j % 2 ? -1 : 1, p = h.P(off, sd * 4), on = h.u > off - 6; h.M("qf_pole", p.x, p.h, p.z, 0, .9, .9, .9); h.gl(p.x, p.h + 3.1, p.z, on ? 3.2 : .6, [1, .88, .55], on ? .75 : .15); if(on) for(let k = 0; k < 3; k++) h.st(p.x + Math.sin(h.T * 3 + k + j) * .5, p.h + 3.3 + k * .5, p.z, .3, WHITE, .7); } }});
// ---- むかしから ある しかけ（ちょうどよい ひろさに ならべなおした もの）----
for(const k of ["gate", "pad", "jack", "dance", "search"]) def(k, {legacy: true, rng: 20, trig: []});
K2.dance.grp = "crowd"; K2.jack.grp = "crowd"; K2.search.grp = "sky"; K2.search.sky = true;

export const KIND_IDS = Object.keys(K2);
export const isNew2 = (k) => !!K2[k] && !K2[k].legacy;
export const isSky = (k) => !!(K2[k] && K2[k].sky);
export const rangeOf = (k) => K2[k] ? K2[k].rng : 20;

// ---- ならべる（ならぶ たびに ちがう）----
//  s0：この 待ち列の いちばん さいしょの みちのり／total：道の ぜんぶの ながさ。 しゅるいは ふくろから 1つずつ（かぶらない）
//  まっすぐな「ならびの みち」（〜hiMax）には ぜんぶの しゅるい、ホールの くねくね レーン（hallLo〜）には 「ホールでも あんぜんな」しかけだけ。 ホールの ぶんも あわせて、まち時間が みじかい（2〜3ふん）ときも あきない。
const HALL_OK = ["ringrun", "lanterns", "snow", "sprinkle", "mist", "starcarpet", "wind", "orbs", "thanks", "countdown", "balloons", "floaters", "quiz", "riddle", "lamps", "drumpads"];
const shuffle = (a) => { for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function planRange(out, lo, hi, pool, force, chL, step0, minGap){
    const rng = hi - lo; if(rng < 14) return;
    const n = Math.max(1, Math.min(force ? force.length : 99, Math.floor(rng / step0))), step = rng / n;
    let ids = force ? force.slice() : shuffle(pool.slice()), prevG = (out.length ? K2[out[out.length - 1].kind].grp : "");
    for(let i = 0; i < n; i++){
        if(!ids.length) break;
        let pick = -1; for(let k = 0; k < ids.length; k++){ const g = K2[ids[k]].grp; if(g === "x" || g !== prevG){ pick = k; break; } } if(pick < 0) pick = 0;
        const kind = ids.splice(pick, 1)[0];
        let s = lo + (i + .5) * step + (Math.random() - .5) * Math.min(5, step * .15);
        if(chL){ const d = s - Math.round(s / chL) * chL; if(Math.abs(d) < 5) s += d >= 0 ? 5 - d : -(5 + d); }   // エリアの 入口の アーチの まうえは さける
        if(out.length && s - out[out.length - 1].s < minGap) s = out[out.length - 1].s + minGap; if(s > hi + 6) break;
        prevG = K2[kind].grp; out.push({kind, s, n: out.length, side: Math.random() < .5 ? -1 : 1, seed: Math.floor(Math.random() * 9000) + 1, new2: !K2[kind].legacy});
    }
}
export function fx2Plan(QP, s0, total, hiMax, hallLo){
    const out = [], chL = total / 5, force = typeof window !== "undefined" && Array.isArray(window.__dfFxForce) ? window.__dfFxForce.filter((k) => K2[k]) : null;   // しけん用：しゅるいを きめうちする
    const hi = Math.min(total - 48, hiMax === undefined ? 1e9 : hiMax);
    planRange(out, s0 + 24, hi, KIND_IDS.filter((k) => !K2[k].hallOnly), force, chL, 34, 29);
    if(hallLo !== undefined && hallLo !== null && !force){
        const used = new Set(out.map((q) => q.kind)), pool = HALL_OK.filter((k) => K2[k] && !used.has(k));
        const lo = Math.max(s0 + 14, hallLo + 6, out.length ? out[out.length - 1].s + 30 : 0), hi2 = total - 30;
        planRange(out, lo, hi2, pool, null, 0, 32, 28);
    }
    return out;
}
export function fx2Init(q){ const o = K2[q.kind]; if(o && o.init) o.init(q, q.seed); }

// ---- はっどう（ちかづいた ときの ひとこと・おと）----
export function fx2Fire(h){
    const o = K2[h.q.kind]; if(!o || !o.trig.length) return;
    const F = h.F, q = h.q;
    for(let k = 0; k < o.trig.length; k++){ const key = q.i + "_" + k, u0 = o.trig[k][0]; if(F.f[key]) continue; if(h.sNow >= q.s + u0){ F.f[key] = 1; if(h.sNow < q.s + u0 + 12){ try{ o.trig[k][1](h); }catch(_e){} } } }
}
export function fx2Draw(h){ const o = K2[h.q.kind]; if(!o || !o.draw) return false; try{ o.draw(h); }catch(_e){ try{ console.warn("fx2-draw-error", h.q.kind, String(_e && _e.stack || _e).slice(0, 300)); }catch(_x){} o.draw = null; } return true; }
