// ===== AI学園 の 絵：コースの まわりの へや・ロボット・スクリーン（ぜんぶ この ゲームの オリジナル）=====
//  どの へやも「のりもの（みち）から 4m いじょう はなして」かざる（すりぬけ ぼうし）。 スクリーンは ひょうじの おわりの いちから 42m さき。
import {TAU, clamp, lerp, rng} from "./df-xlib.js";
import {plan, pos, screenAt, ZC, IMGS, SCR_DIST} from "./df-x-aigaku-plan.js";
// まんなかの スクリーンの きりかえ表：せりふの はじまる 0.5 びょう まえに かわる
const seqTimes = (z) => z.seq && z.seq.map(([k, img]) => { const l = k && z.lines.find((q) => q.k === k); return {img, t: l ? l.t - .5 : z.t0}; });
const mixc = (a, b, k) => { const f = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const p = f(a), q = f(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
// ゾーンごとの いろ：[かべ, ゆか, ひかり1, ひかり2]
export const COL = {
    gate: ["#c8b8e8", "#8a7ab8", "#ffe27a", "#ff9ac8"], transfer: ["#f4ead8", "#c8a878", "#ffb0d0", "#ffe9a0"], chaos: ["#e8dcc8", "#a88a68", "#ff9a6a", "#ffe27a"],
    study: ["#8a6a4a", "#5a3e2a", "#ffb860", "#7ad8ff"], dad: ["#2a3a6a", "#1a2448", "#46d8ff", "#8a9aff"], timeslip: ["#3a1a6a", "#1a0a3a", "#c88aff", "#46e6ff"], street: ["#b8c0d0", "#6a6e7a", "#ffe9a0", "#ffb06a"],
    cliff: ["#8a8a98", "#6a6a78", "#ffffff", "#9ad8ff"], lab: ["#2a3a6a", "#1a2448", "#46d8ff", "#8a9aff"], genius: ["#1a1030", "#10081c", "#ff4a6a", "#4ab8ff"], plan: ["#2a3a6a", "#1a2448", "#ffd24a", "#46d8ff"],
    tunnel: ["#102a3a", "#08141e", "#ff4a6a", "#46ffd8"], auth: ["#14304a", "#0c1c30", "#46ffb8", "#ffd24a"], victory: ["#e8f4ff", "#bcd8f0", "#ffe27a", "#7affd8"], home: ["#f6e8d8", "#c8a070", "#ffb878", "#ffe0a0"], farewell: ["#8a7ab4", "#6e5e98", "#a8d0ff", "#ffd8a0"], reveal: ["#e8f2f8", "#a8c8d8", "#6af0ff", "#9ad8ff"]
};
export function buildModels(K){
    const {box, sph, cyl} = K.h;
    { const P = K.h.model("ag_bot").prims;   // こがたの AIロボット（まえが +z）
      sph(P, 0, .34, 0, .25, "#f4f8ff", 1.05, 9); sph(P, 0, .74, 0, .22, "#ffffff", .95, 9); box(P, 0, .74, .17, .3, .14, .08, "#14224a"); box(P, -.07, .74, .215, .05, .06, .03, "#5ad8ff"); box(P, .07, .74, .215, .05, .06, .03, "#5ad8ff");
      for(const sx of [-1, 1]){ cyl(P, sx * .25, .66, 0, .035, .035, .1, "#46d8ff", 6); box(P, sx * .26, .3, 0, .06, .26, .1, "#dfe8ff", 0, 0, sx * .25); box(P, sx * .1, .02, 0, .1, .1, .22, "#c8d0e8"); } }
    { const P = K.h.model("ag_botL").prims;   // おおきな ミライ（ほんだいの ロボット）
      sph(P, 0, .5, 0, .45, "#f4f8ff", 1.05, 10); sph(P, 0, 1.2, 0, .42, "#ffffff", .95, 10); box(P, 0, 1.2, .32, .56, .26, .12, "#14224a"); box(P, -.14, 1.22, .39, .11, .07, .05, "#5ad8ff"); box(P, .14, 1.22, .39, .11, .07, .05, "#5ad8ff"); box(P, 0, 1.13, .39, .16, .035, .05, "#5ad8ff");
      for(const sx of [-1, 1]){ cyl(P, sx * .46, 1.1, 0, .06, .06, .2, "#46d8ff", 6); box(P, sx * .5, .45, 0, .1, .5, .16, "#dfe8ff", 0, 0, sx * .3); box(P, sx * .2, 0, 0, .2, .18, .4, "#c8d0e8"); } }
    ["#c84a4a", "#4a7ac8", "#3aa86a"].forEach((c, i) => { const P = K.h.model("ag_book" + i).prims; box(P, 0, 0, 0, .34, .06, .24, c); box(P, .01, .0, 0, .3, .05, .22, "#fff8e8"); box(P, -.16, 0, 0, .03, .07, .24, mixc(c, "#000000", .3)); });
    { const P = K.h.model("ag_plane").prims; box(P, 0, 0, 0, .05, .04, .5, "#ffffff"); box(P, -.12, .0, -.06, .26, .01, .28, "#f4f4ff", 0, 0, .25); box(P, .12, .0, -.06, .26, .01, .28, "#e8ecff", 0, 0, -.25); }
    { const P = K.h.model("ag_panel").prims; box(P, 0, 0, 0, 1.4, .9, .06, "#10183a"); box(P, 0, 0, .04, 1.3, .8, .02, "#3ac8ff"); box(P, -.3, .12, .06, .5, .06, .02, "#ffffff"); box(P, .2, -.1, .06, .6, .06, .02, "#c8f0ff"); }
}
let SCL = null;
export function screenList(){   // [{img, x, y, z, yaw, w, h}] ぜんぶの スクリーン（df-world が たてえに する）。 のりものの みちに ちかい ものは だけない（すりぬけ たいさく）
    if(SCL) return SCL;
    const out = [], P = plan(), pp = []; for(let s = 0; s < P.path.total; s += 2){ const q = pos(s, 0); pp.push([q.x, q.z]); }
    const clear = (x, z, yaw, w) => { const ex = Math.cos(yaw), ez = -Math.sin(yaw), h = w / 2 + 3, ax = x - ex * h, az = z - ez * h, dx = ex * 2 * h, dz = ez * 2 * h, L2 = dx * dx + dz * dz;
        for(const [px, pz] of pp){ let t = ((px - ax) * dx + (pz - az) * dz) / L2; t = Math.max(0, Math.min(1, t)); if(Math.hypot(px - ax - dx * t, pz - az - dz * t) < 9) return false; } return true; };
    for(const z of P.Z){ if(!z.scr) continue; const A = screenAt(z), yaw = A.yaw + Math.PI, [fx, fz] = A.f, [rx, rz] = A.r, y = A.base.y + 3.2;
        out.push({img: z.scr[0], x: A.base.x - fx * .45, y, z: A.base.z - fz * .45, yaw, w: 40, h: 22.5, zid: z.id, main: 1, f: A.f, seq: seqTimes(z)});
        for(const sd of [-1, 1]){ const yw = A.yaw + Math.PI - sd * .42, qx = A.base.x + rx * sd * 33 - fx * 7.45, qz = A.base.z + rz * sd * 33 - fz * 7.45; if(!clear(qx, qz, A.yaw - sd * .42, 21)) continue;
            out.push({img: z.scr[sd < 0 ? 1 : 2], x: qx, y: y + .5, z: qz, yaw: yw, w: 21, h: 11.8, zid: z.id, side: sd}); } }
    return SCL = out;
}
const nearScreen = (x, z, r) => { for(const sc of screenList()){ const ex = Math.cos(sc.yaw), ez = -Math.sin(sc.yaw), h = sc.w / 2 + 1, ax = sc.x - ex * h, az = sc.z - ez * h, dx = ex * 2 * h, dz = ez * 2 * h, L2 = dx * dx + dz * dz; let t = ((x - ax) * dx + (z - az) * dz) / L2; t = Math.max(0, Math.min(1, t)); if(Math.hypot(x - ax - dx * t, z - az - dz * t) < r) return true; } return false; };   // 大きな スクリーンの まわりには かざりを おかない
let MFL = null;
export function memoryFrames(){   // ミライとの おわかれの ろうかに ならぶ「おもいでの しゃしん」（あかりが ゆっくり きえていく）。 みちから 10m 以上 はなす
    if(MFL) return MFL;
    const z = plan().S0("farewell"), a = z.sH - 4, imgs = ["ag_s01", "ag_04", "ag_s10", "ag_06", "ag_s11", "ag_s15", "ag_s16", "ag_s14", "ag_s18", "ag_11", "ag_s07", "ag_t0c"], out = []; let k = 0;
    for(let i = 0; i < 6; i++) for(const sd of [-1, 1]){
        const s = a + i * 6.4 + (sd > 0 ? 3.2 : 0), p = pos(s, sd * 10.6), c = pos(s, 0), nx0 = c.x - p.x, nz0 = c.z - p.z, L = Math.hypot(nx0, nz0) || 1, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), ca = Math.cos(.95), sa = Math.sin(.95);
        const nx = nx0 / L * ca - fx * sa, nz = nz0 / L * ca - fz * sa;   // 正面は みちの ほうへ、すこし「おきゃくさんが きた ほう」へ むける
        if(nearScreen(p.x, p.z, 9)) continue;
        out.push({img: imgs[k % imgs.length], x: p.x, y: p.y + 1.3, z: p.z, w: 6.4, h: 3.6, yaw: Math.atan2(nx, nz), i: k++, sd, s});
    }
    return MFL = out;
}
export const PYL = [];   // ホログラムの エミッター（ひかる ところ）：[{x,y,z}]
export const propFiles = () => IMGS.map((n) => "prop/" + n);
export const PEOPLE = [];
export function buildStage(K){
    const {box, cyl, sph, pln} = K.h, L = K.mk("aigaku", {tex: "tile", cloudA: .7, glowTint: [.85, .85, .85, .85]}), S = L.solid, G = L.ground, GL = L.glow, CL = L.cloud;
    const PL = plan(), Z = PL.Z, rnd = rng(24601), R_ = (a, b) => a + rnd() * (b - a);
    const SS = (z) => { const nx = PL.Z[z.i + 1]; return (nx ? nx.turn : 40) > 0 ? -1 : 1; };   // スクリーンの ある がわ（ここは 見とおしを よくする ため、背の たかい ものを おかない）
    const bx = (Q, s, lat, y, w, h, d, c, dy, rx, rz) => { const p = pos(s, lat); box(Q, p.x, p.y + y, p.z, w, h, d, c, p.yaw + (dy || 0), rx || 0, rz || 0); };
    const cy_ = (Q, s, lat, y, rt, rb, h, c, sg) => { const p = pos(s, lat); cyl(Q, p.x, p.y + y, p.z, rt, rb, h, c, sg || 8); };
    const sp_ = (Q, s, lat, y, r, c, sy, sg) => { const p = pos(s, lat); sph(Q, p.x, p.y + y, p.z, r, c, sy || 1, sg || 7); };
    const man = (n, s, lat, sc) => { const p = pos(s, lat); PEOPLE.push({m: "guest" + (n % 6), x: p.x, y: p.y - .35, z: p.z, s, sc: sc || 1.25, ph: rnd() * TAU}); };
    const bot = (s, lat, y, sc, big) => { const p = pos(s, lat); PEOPLE.push({m: big ? "ag_botL" : "ag_bot", x: p.x, y: p.y + y - .35, z: p.z, s, sc: sc || 1.3, ph: rnd() * TAU, bot: 1, face: lat < 0 ? 1 : -1}); };
    // ---- ちめん：ぜんたいの おおきな いた ＋ ゾーンごとの いろの ゆか ----
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for(const q of PL.path.pts){ x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[2]); z1 = Math.max(z1, q[2]); }
    pln(G, (x0 + x1) / 2, -150, (z0 + z1) / 2, x1 - x0 + 1400, z1 - z0 + 1400, "#0c0e1c", 120, 120);   // いちばん したの ゆか（がけの したに ひろがる）
    for(const z of Z){ if(z.id === "cliff") continue; const c = z.id === "genius" ? "#2a1e48" : mixc(COL[z.id][1], "#000000", .35);
        for(let s = z.s0; s < z.s1 + 8; s += 12){ const p = pos(s, 0); if(p.y > 2) continue; pln(G, p.x, .02 + z.i * .0008, p.z, 40, 40, c, 6, 6); } }
    // ---- どの ゾーンも：そうこうの ろうか（かべと あかり。はしる はやさが わかるように）----
    for(const z of Z){ if(z.id === "cliff" || z.id === "timeslip" || z.id === "tunnel" || z.id === "farewell" || z.id === "reveal") continue; const [wc0, , c1, c2] = COL[z.id], wc = z.id === "genius" ? "#46327a" : wc0;   // 2026-12-22：おわりの 2つの ばめんは 空が ひらけた へや（ろうかの くらい てんじょうは なし）。2026-12-23：ジェニアスの ろうかは まっくらに 見えたので 紫を 明るく
        // まえの 場面の スクリーンは、この ろうかの はじめの ほうで かくれる（2026-12-24）ので、はじめは スクリーンがわの かべと てんじょうを あける
        const prev = z.i ? Z[z.i - 1] : null, ps = prev && prev.scr ? SS(prev) : 0;
        for(let s = z.s0 + 2; s < z.sH + 1; s += 6){ const p = pos(s, 0); if(p.y > 2) continue;
            for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 8) continue; if(sd === ps && s < z.s0 + 22) continue; bx(S, s, sd * 7.6, 0, .5, 6.2, 6.4, wc); bx(GL, s, sd * 7.3, 3.4, .1, .22, 5.6, c1); }
            if(ps && s < z.s0 + 16) continue;
            bx(S, s, 0, 6.3, 16, .5, 6.4, z.id === "genius" ? "#6a52a8" : mixc(wc, "#101018", .5)); bx(GL, s, 0, 6.0, 4, .12, .3, c2); } }
    // ---- スクリーン：うらがわの わくと、ふちの ひかり ----
    for(const sc of screenList()){ const z = PL.S0(sc.zid), c = COL[sc.zid][2], A = screenAt(z), w = sc.w, h = sc.h, hy = sc.yaw + Math.PI;
        const cx = sc.x + A.f[0] * .45, cz = sc.z + A.f[1] * .45, ex = Math.cos(hy), ez = -Math.sin(hy);
        box(S, cx, sc.y - .3, cz, w + 1.6, h + 1.2, .5, "#0a0c18", hy); box(S, cx, sc.y + h / 2 + .45, cz, w + 1.6, .22, .56, c, hy);
        box(GL, cx - Math.sin(hy) * -.3, sc.y - .5, cz - Math.cos(hy) * -.3, w + 1.8, .16, .1, c, hy); for(const sd of [-1, 1]) box(GL, cx + ex * sd * (w / 2 + .8), sc.y - .3, cz + ez * sd * (w / 2 + .8), .16, h + 1.2, .12, c, hy);
        if(sc.main){ for(const sd of [-1, 1]) cyl(S, cx + ex * sd * (w / 2 + 2.2), sc.y - 3.2, cz + ez * sd * (w / 2 + 2.2), .5, .7, h + 3.2, "#1c2040", 8); } }
    const ROOM = (z) => ({a: z.sH - 8, b: z.s1 - 6});
    const hides = (z, s, sd) => sd === SS(z) && s > z.sH - 16;   // スクリーンの 前に 背の 高い ものは 立てない（2026-12-24：絵が 見切れないように）
    // ---- 1 校門（のりば）：もんと さくらの 木 ----
    { const z = PL.S0("gate"); for(const sd of [-1, 1]){ cy_(S, z.sH - 6, sd * 8.5, 0, 1.0, 1.2, 9, "#e8e0f8", 10); sp_(GL, z.sH - 6, sd * 8.5, 9.4, .7, "#ffe27a", 1, 8); }
        bx(S, z.sH - 6, 0, 8.6, 19, 1.2, 1.4, "#b8a8e0"); bx(GL, z.sH - 6, 0, 8.3, 18, .12, .2, "#ffe27a");
        for(let s = z.s0 - 2; s < z.s1 + 4; s += 9) for(const sd of [-1, 1]){ if(sd === SS(z)){ bx(S, s, sd * 11, 0, 3.2, .35, 5.6, "#8a6a4a"); for(let i = 0; i < 6; i++) sp_(S, s - 2.2 + i * .9, sd * (10.6 + (i % 2) * .8), .62, .42, i % 3 ? "#f28ab8" : "#ffd0e4", .7, 7); continue; }
            cy_(S, s, sd * 12, 0, .3, .4, 4, "#7a5a3a", 6); sp_(S, s, sd * 12, 5.4, 2.6, "#ee86b0", .85, 9); sp_(S, s + .8, sd * 12.8, 6.2, 1.7, "#f6a6c6", .85, 8); } }
    // ---- 2・3 きょうしつ ----
    for(const id of ["transfer", "chaos"]){ const z = PL.S0(id), {a, b} = ROOM(z), mess = id === "chaos"; let k = 0;
        for(const sd of [-1, 1]){ if(sd === SS(z)) continue; bx(S, (a + b) / 2, sd * 17, 0, .6, 11, b - a + 24, COL[id][0]); for(let s = a; s < b; s += 9){ bx(GL, s, sd * 16.6, 3, .12, 5.4, 6.4, "#d8f0ff"); bx(GL, s, sd * 16.5, 3.2, .1, 4.8, 5.8, "#ffd0e4"); } }
        for(let s = a + 2; s < b; s += 5.6) for(const lat of [-5.8, -9, -12.2, 5.8, 9, 12.2]){ const tilt = mess ? R_(-.35, .35) : 0, p = pos(s + R_(-.4, .4) * (mess ? 3 : 0), lat + (mess ? R_(-.5, .5) : 0));
            box(S, p.x, p.y + .7, p.z, 1.5, .1, .85, "#c8a070", p.yaw, 0, tilt); for(const [dx, dz] of [[-.65, -.35], [.65, -.35], [-.65, .35], [.65, .35]]) cyl(S, p.x + Math.cos(p.yaw) * dx + Math.sin(p.yaw) * dz, p.y, p.z - Math.sin(p.yaw) * dx + Math.cos(p.yaw) * dz, .04, .05, .7, "#5a4a3a", 5);
            bot(s, lat, .75, 1.25, false); k++; if(k % 2 === 0) man(k, s + 1.4, lat + (lat < 0 ? -1.2 : 1.2)); }
        if(mess) for(let i = 0; i < 70; i++){ const p = pos(a + rnd() * (b - a), R_(-13, 13)); if(Math.abs(p.x - pos(a, 0).x) < 0) continue; const pp = pos(a + rnd() * (b - a), (rnd() < .5 ? -1 : 1) * R_(4.6, 14)); const m = K.h.model("ag_book" + (i % 3)); box(S, pp.x, pp.y + .04, pp.z, .34, .06, .24, ["#c84a4a", "#4a7ac8", "#3aa86a"][i % 3], R_(0, TAU)); }
        bx(GL, a + 2, 0, 6.0, 5, .1, .3, COL[id][3]); }
    // ---- 4 としょかん ＋ サイバー こうげき ----
    { const z = PL.S0("study"), {a, b} = ROOM(z);
        for(let s = a; s < b; s += 4.4) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 2) continue; bx(S, s, sd * 8.6, 0, .7, 7, 3.6, "#5a3e2a"); for(let r = 0; r < 5; r++) bx(S, s, sd * 8.2, .5 + r * 1.3, .12, .9, 3.3, ["#c84a4a", "#4a7ac8", "#e8c84a", "#3aa86a", "#a84ac8"][(Math.floor(s / 4.4) + r) % 5]); }
        for(let s = a + 3; s < b; s += 11) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 10) continue; /* スクリーンの 前に 街灯を 立てない */ cy_(S, s, sd * 6.2, 0, .06, .08, 3, "#3a3a3a", 5); sp_(GL, s, sd * 6.2, 3.3, .5, "#ffb860", .8, 6); }
        bx(S, z.sH + 8, -5.2, 0, 3.4, 1.0, 1.8, "#8a5a3a"); bx(S, z.sH + 8, -5.2, 1.0, 3.6, .12, 2, "#c8985a"); bot(z.sH + 8, -5.2, 1.12, 2.3, true); man(2, z.sH + 12, -6.4); man(4, z.sH + 12, 6.4);
        for(let i = 0; i < 8; i++) bx(GL, b - 8 + i * .8, (i % 2 ? 1 : -1) * 6.4, 5.6 - i * .15, .5, .5, .1, "#ff4a4a", 0, 0, .78); }
    // ---- 5 お父さんの ラボ／ARE ラボ／さくせんかいぎ／さいしゅうにんしょう：コンソールの へや ----
    for(const id of ["dad", "lab", "plan", "auth"]){ const z = PL.S0(id), {a, b} = ROOM(z), [wc, fc, c1, c2] = COL[id];
        for(let s = a; s < b; s += 6){ for(const sd of [-1, 1]){ bx(S, s, sd * 7, 0, 3, 1.1, 2, "#1c2848"); bx(GL, s, sd * 7, 1.12, 2.6, .06, 1.6, c1); if(hides(z, s, sd)) continue; bx(S, s + 2.2, sd * 10.6, 0, 1.3, 2.4, 1.3, "#222f55"); cy_(S, s + 2.2, sd * 10.6, 2.4, .1, .1, 3.2, "#3a4a7a", 6); sp_(GL, s + 2.2, sd * 10.6, 6.2, .55, c2, 1, 7); }
            bx(GL, s + 3, 0, .02, 5.5, .02, .3, c1); }
        for(let s = a + 2; s < b; s += 9){ const lat = (Math.floor(s / 9) % 2 ? -1 : 1) * 8.4; man(Math.floor(s), s, lat + (lat < 0 ? -4.4 : 4.4)); }
        if(id === "auth"){ const L = -SS(z) * 4.6; bx(S, z.s1 - 10, L, 0, 5.4, 1.4, 3.4, "#20325a"); bx(GL, z.s1 - 10, L, 1.42, 4.6, .08, 2.6, c1); cy_(S, z.s1 - 10, L, 1.4, .8, .9, .4, "#ffd24a", 14); sp_(GL, z.s1 - 10, L, 2.0, 1.2, c2, .5, 8); } }
    // ---- 6 サーバー（ジェニアス）----
    { const z = PL.S0("genius"), {a, b} = ROOM(z);
        for(let s = a; s < b + 6; s += 5) for(const sd of [-1, 1]){ if(sd === SS(z)) continue; bx(S, s, sd * 9.4, 0, 1.4, 7.4, 3.4, "#14102a"); for(let r = 0; r < 8; r++){ bx(GL, s, sd * 8.64, .6 + r * .85, .06, .14, 2.6, r % 3 ? "#4ab8ff" : "#ff4a6a"); } bx(S, s, sd * 12.8, 0, 1.4, 9, 3.4, "#0e0a1e"); }
        for(let i = 0; i < 6; i++) bx(GL, a + i * 7, 0, .03, 7, .02, .3, i % 2 ? "#ff4a6a" : "#4ab8ff"); }
    // ---- 7 2026年の 駅前 ----
    { const z = PL.S0("street"), {a, b} = ROOM(z), A = screenAt(z);
        bx(G, (a + b) / 2, 0, .03, 14, .04, b - a + 40, "#4a4e5a"); for(let s = a - 6; s < b + 10; s += 5) bx(G, s, 0, .05, .3, .03, 2.2, "#e8e8e8");
        for(let s = a - 10; s < b + 14; s += 11) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; const hh = 10 + R_(0, 14), w = 7 + R_(0, 4), c = ["#c8ccd8", "#d8c8b8", "#b8c8d8", "#d8d0e0"][((s / 11) | 0) % 4];
            bx(S, s, sd * (15 + w / 2), 0, w, hh, 8.6, c); for(let r = 0; r < Math.floor(hh / 3); r++) bx(GL, s, sd * (15 - .1), 2 + r * 3, .1, 1.3, 6.4, r % 2 ? "#ffe9a0" : "#9ad8ff"); }
        for(let s = a; s < b + 6; s += 8) for(const sd of [-1, 1]){ if(hides(z, s, sd)){ bx(S, s + 2, sd * 9.4, 0, 1.6, .45, 4.6, "#8a8a98"); for(let i = 0; i < 5; i++) sp_(S, s + .2 + i * .9, sd * 9.4, .72, .42, "#4aa84a", .8, 7); continue; }
            cy_(S, s, sd * 8.4, 0, .1, .14, 5.2, "#3a3f58", 6); sp_(GL, s, sd * 8.4, 5.5, .5, "#ffe9a0", 1, 6); cy_(S, s + 4, sd * 10.4, 0, .22, .3, 3, "#7a5a3a", 6); sp_(S, s + 4, sd * 10.4, 4.3, 2, "#4aa84a", .9, 8); }
        for(let i = 0; i < 9; i++) man(i + 1, a + 4 + i * 2.7, (i % 2 ? 1 : -1) * R_(5.6, 7.4)); }
    // ---- 8 山の がけ（そら の うえ）----
    { const z = PL.S0("cliff"), Hc = pos(z.sH, 0).y, p0 = pos(z.sH + (z.s1 - z.sH) * .5, 0);
        cyl(S, p0.x, -2, p0.z, 19, 19.5, Hc + 1.4, "#7a7a88", 10);   // とうの ような やま
        for(let s = z.s0 + 20; s < z.s1 + 6; s += 5){ const p = pos(s, 0); if(p.y < Hc - 6) continue; bx(S, s, 0, -.3 - (Hc - p.y) * 0, 14, .4, 5.4, "#a89c88"); for(const sd of [-1, 1]){ bx(S, s, sd * 6.6, .1, .7, .06, 5.0, "#ffd24a"); bx(GL, s, sd * 6.9, .12, .3, .06, 4.6, "#fff0a0"); } if(((s / 5) | 0) % 3 === 0) bx(S, s, 0, .1, 12, .05, .8, "#6a5a48"); }
        for(let s = z.sH - 24; s < z.s1 + 4; s += 5) for(const sd of [-1, 1]){ cy_(S, s, sd * 7.2, 0, .06, .08, 1.3, "#e8e8f0", 5); bx(S, s + 2.5, sd * 7.2, 1.15, .06, .06, 5, "#e8e8f0"); }
        for(let s = z.sH - 14; s < z.s1; s += 7) for(const sd of [-1, 1]) sph(S, pos(s, sd * 11).x, pos(s, 0).y - .2, pos(s, sd * 11).z, R_(1.6, 3), "#8a8a98", .6, 6);
        { const pp2 = []; for(let q = 0; q < PL.path.total; q += 10){ const t = pos(q, 0); pp2.push([t.x, t.z]); }
          for(let i = 0; i < 26; i++){ const a = i / 26 * TAU, r = 280 + R_(0, 90), px = p0.x + Math.cos(a) * r, pz = p0.z + Math.sin(a) * r, rb = 70 + R_(0, 40), hh = 200 + R_(0, 80); if(pp2.some((t) => Math.hypot(t[0] - px, t[1] - pz) < rb * .6 + 50)) continue;   // みちの ちかくには たてない（カメラが やまの なかに はいらない）
            cyl(S, px, -150, pz, 0, rb, hh, ["#6a7a98", "#7a88a8", "#5a6a88"][i % 3], 6); } }
        for(let i = 0; i < 40; i++){ const a = rnd() * TAU, r = 30 + rnd() * 140; sph(CL, p0.x + Math.cos(a) * r, Hc - 48 - rnd() * 24, p0.z + Math.sin(a) * r, 12 + rnd() * 14, "#f4f8ff", .3, 7); }
        for(let i = 0; i < 18; i++) sph(CL, pos(z.s1 + 6 + i * 4, R_(-12, 12)).x, pos(z.s1 + 6 + i * 4, 0).y - R_(16, 40) + (i % 2) * 6 - 6, pos(z.s1 + 6 + i * 4, R_(-12, 12)).z, R_(5, 10), "#f4f8ff", .4, 7); }
    // ---- 9 タイムスリップ・データ トンネル ----
    for(const id of ["timeslip", "tunnel"]){ const z = PL.S0(id), cs = COL[id];
        for(let s = z.s0 + 4, k = 0; s < z.s1 + 10; s += id === "timeslip" ? 3.4 : 7, k++){ const p = pos(s, 0), n = id === "timeslip" ? 14 : 4, R = id === "timeslip" ? 6.4 : 5.2;
            if(id === "timeslip"){ for(let i = 0; i < n; i++){ const an = i / n * TAU + k * .22, cx_ = Math.cos(an) * R, cy2 = 2.6 + Math.sin(an) * R; box(GL, p.x + Math.cos(p.yaw) * cx_, p.y + cy2, p.z - Math.sin(p.yaw) * cx_, 1.9, .5, .5, i % 2 ? cs[2] : cs[3], p.yaw, 0, an + Math.PI / 2); } }
            else { for(const [lat, y, w, h] of [[-R, 3, .35, 6.4], [R, 3, .35, 6.4], [0, 6.2, 10.7, .35], [0, -.15, 10.7, .3]]) bx(GL, s, lat, y, w, h, .4, k % 3 === 0 ? cs[2] : cs[3]); } } }
    // ---- 10 ごほうび：AIが もどる ホール ----
    { const z = PL.S0("victory"), {a, b} = ROOM(z), [wc, , c1, c2] = COL.victory;
      for(let s = a; s < b; s += 7) for(const sd of [-1, 1]){ if(hides(z, s, sd)){ bx(GL, s, sd * 6.2, .02, .3, .02, 5, c2); continue; } cy_(S, s, sd * 9, 0, .5, .6, 8, "#ffffff", 10); sp_(GL, s, sd * 9, 8.6, .9, c1, 1, 8); bx(GL, s, sd * 6.2, .02, .3, .02, 5, c2); }
      for(let i = 0; i < 12; i++){ const lat = (i % 2 ? 1 : -1) * R_(11, 15); if(hides(z, a + i * 2.2, lat < 0 ? -1 : 1)) continue; sp_(S, a + i * 2.2, lat, 5 + R_(0, 3), 1.3, ["#ff6a8a", "#6ab8ff", "#ffd24a", "#6ae0b8", "#c88aff"][i % 5], 1.25, 8); cy_(S, a + i * 2.2, lat, 0, .03, .03, 4.5, "#ffffff", 4); } }
    // ---- 11 おわり（2026-12-22）：主人公の 家（ゆうやけ）----
    { const z = PL.S0("home"), {a, b} = ROOM(z), [wc, fc, c1, c2] = COL.home;
      for(let s = a - 2; s < b + 14; s += 12) for(const sd of [-1, 1]){   // 大きな まど（ゆうやけ）
          { const q = pos(s, sd * 16.4); if(hides(z, s, sd) || nearScreen(q.x, q.z, 12)) continue; }
          bx(S, s, sd * 16.4, 0, .8, 10.4, 8, "#6a4a30"); bx(GL, s, sd * 15.9, 1.2, .1, 8, 6.4, "#ffa860"); bx(GL, s, sd * 15.85, 6.6, .1, 2.4, 6.4, "#ffd890");
          bx(S, s, sd * 15.8, 1.2, .2, 8, .3, "#6a4a30"); bx(S, s, sd * 15.8, 5.1, .2, .3, 6.6, "#6a4a30"); }
      for(let s = a + 2; s < b + 10; s += 10) for(const sd of [-1, 1]){ if(hides(z, s, sd)) continue; cy_(S, s, sd * 6.8, 0, .08, .1, 2.7, "#4a3a2a", 6); sp_(GL, s, sd * 6.8, 3.0, .55, "#ffcc80", .8, 7); }   // ランプ
      bx(G, (a + b) / 2, 0, .05, 11, .04, b - a + 26, "#b8784a");   // カーペット
      for(let s = a; s < b; s += 5.5) for(const sd of [-1, 1]){ const q = pos(s, sd * 10.4); if(nearScreen(q.x, q.z, 8)) continue; bx(S, s, sd * 10.4, 0, 1.8, .9, 1.4, "#a06a40"); bx(S, s, sd * 10.4, .9, 1.9, .12, 1.5, "#d89a60"); } }   // ソファ（かざり）
    // ---- 12 おわり：ミライとの おわかれ（おもいでの ろうか）----
    { const z = PL.S0("farewell"), {a, b} = ROOM(z), [wc, fc, c1, c2] = COL.farewell;
      for(let s = a - 2; s < b + 12; s += 7) for(const sd of [-1, 1]){ const q = pos(s, sd * 14.5); if(nearScreen(q.x, q.z, 9) || (sd === SS(PL.S0("home")) && s < z.s0 + 24)) continue; cy_(S, s, sd * 14.5, 0, .5, .6, 9, "#5a5088", 10); sp_(GL, s, sd * 14.5, 9.6, .8, c1, 1, 8); }
      for(let s = a - 2; s < b + 14; s += 4.2) for(const sd of [-1, 1]){ cy_(S, s, sd * 5.4, 0, .05, .06, .9, "#5a5070", 5); sp_(GL, s, sd * 5.4, 1.05, .26, c2, 1, 6); }   // ゆかの ちいさな あかり（みちしるべ）
      bx(G, (a + b) / 2, 0, .05, 13, .04, b - a + 26, "#4a4272"); }
    // ---- 13 おわり：おまけ（ホログラムの へや）----
    { const z = PL.S0("reveal"), {a, b} = ROOM(z), [wc, fc, c1, c2] = COL.reveal; PYL.length = 0;
      for(let s = a - 2; s < b + 12; s += 6) for(const sd of [-1, 1]){ cy_(S, s, sd * 9.2, 0, .28, .4, 5.4, "#f0f8ff", 10); cy_(GL, s, sd * 9.2, 5.4, .95, .5, .28, c1, 12); const p = pos(s, sd * 9.2); PYL.push({x: p.x, y: p.y + 5.9, z: p.z}); }
      for(let s = a - 2; s < b + 12; s += 4) bx(GL, s, 0, .03, 18.4, .02, .1, c2);
      for(const lat of [-8.6, -4.3, 0, 4.3, 8.6]) bx(GL, (a + b + 10) / 2, lat, .03, .1, .02, b - a + 16, c2);
      bx(G, (a + b) / 2, 0, .05, 22, .04, b - a + 26, "#a8c4d4"); }
    return {PEOPLE};
}
