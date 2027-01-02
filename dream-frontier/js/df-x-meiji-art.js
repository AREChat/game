// ===== 「明示」の 絵：キャンパス・占い師・ゆがむ 教室・チョコの 谷 など（ぜんぶ この ゲームの オリジナル。虫は 出さない）=====
import {TAU} from "./df-xlib.js";
import {P, ZC, IMGS, FACES} from "./df-x-meiji-plan.js";
import {makeArt, mixc, ringTunnel} from "./df-x-story-art.js";
const {plan, pos, screenAt} = P;
export const COL = {
    gate: ["#d8e4f4", "#a8b8a0", "#ffe27a", "#9ad8ff"], transfer: ["#4a3a6a", "#6a5a78", "#c8a8ff", "#ffd27a"], chaos: ["#3a2a5a", "#2a2040", "#c8a8ff", "#ff9ac8"],
    study: ["#e8dcc8", "#a88a68", "#ffd27a", "#9ad8ff"], dad: ["#3a1a3a", "#1c0e1e", "#ff5a8a", "#ffd27a"], timeslip: ["#3a1a5a", "#1a0a2a", "#ff9ac8", "#c8a8ff"], street: ["#f0dcc0", "#b88a68", "#ffb060", "#ffe0a0"],
    cliff: ["#8a5a3a", "#6a3e28", "#ffd8a0", "#fff0d8"], lab: ["#c89878", "#8a6048", "#ffc890", "#ffe0c0"], genius: ["#1a1a34", "#101024", "#8ab0ff", "#c8a8ff"], plan: ["#e0a878", "#a87050", "#ffcc80", "#ff9a6a"],
    tunnel: ["#1a1438", "#0c0a20", "#c8a8ff", "#ffd27a"], auth: ["#241a44", "#140e2a", "#c8a8ff", "#ffd27a"], victory: ["#f4f0ff", "#d8d0f0", "#ffe27a", "#9ad8ff"], home: ["#e0ecf8", "#a8c0a0", "#ffe9a0", "#9ad8ff"], farewell: ["#8a7ab4", "#6e5e98", "#c8b8ff", "#ffd8a0"], reveal: ["#f4e4d0", "#c8a888", "#ffd27a", "#c8a8ff"]
};
export const ART = makeArt({P, id: "meiji", seed: 31417, imgs: IMGS.concat(FACES), memImgs: ["mj_01", "mj_02", "mj_03", "mj_04", "mj_05", "mj_06", "mj_07", "mj_08", "mj_09", "mj_10", "mj_11", "mj_t0"]});

export function buildModels(K){
    const {box, sph, cyl} = K.h;
    { const Q = K.h.model("mj_ura").prims;   // 占い師（ふかい むらさきの ローブと フード。 かおは やさしい）
      cyl(Q, 0, 0, 0, .26, .55, 1.05, "#1c1030", 12); cyl(Q, 0, .05, 0, .54, .58, .06, "#c8a050", 12); box(Q, 0, .25, .42, .1, .7, .04, "#c8a050");
      for(const sx of [-1, 1]){ cyl(Q, sx * .34, .45, .02, .07, .13, .55, "#241440", 8); sph(Q, sx * .34, .45, .12, .07, "#f4d8c4", 1, 6); }
      sph(Q, 0, 1.2, -.05, .3, "#241440", 1.08, 10); sph(Q, 0, 1.18, .07, .2, "#f4d8c4", 1.05, 9);
      box(Q, 0, 1.3, .2, .34, .07, .06, "#e8e0f8"); for(const sx of [-1, 1]){ box(Q, sx * .07, 1.19, .26, .05, .025, .02, "#3a2a5a"); box(Q, sx * .17, .98, .12, .07, .34, .07, "#e8e0f8"); }
      sph(Q, 0, 1.46, .1, .05, "#ffd27a", 1, 6); }
    ["#ffffff", "#f4ecff", "#fff4e4"].forEach((c, i) => { const Q = K.h.model("mj_bubble" + i).prims;   // ふきだし
      sph(Q, 0, 0, 0, .28, c, .68, 10); box(Q, -.14, -.26, 0, .09, .14, .05, c, 0, 0, -.5); for(let k = -1; k <= 1; k++) sph(Q, k * .11, 0, .27, .035, "#5a4a7a", 1, 5); });
    { const Q = K.h.model("mj_q").prims;   // はてなの カード
      box(Q, 0, -.3, 0, .46, .62, .04, "#2a1a4a"); box(Q, 0, -.27, .025, .4, .56, .01, "#f4ecff");
      box(Q, 0, .12, .035, .2, .06, .01, "#6a3aa8"); box(Q, .09, .0, .035, .06, .14, .01, "#6a3aa8"); box(Q, .03, -.05, .035, .12, .06, .01, "#6a3aa8"); box(Q, 0, -.13, .035, .06, .08, .01, "#6a3aa8"); box(Q, 0, -.23, .035, .06, .06, .01, "#6a3aa8"); }
    { const Q = K.h.model("mj_panel").prims;   // うかぶ 会話の 画面
      box(Q, 0, -.45, 0, 1.4, .9, .06, "#1a1030"); box(Q, 0, -.4, .035, 1.3, .8, .01, "#3a2a6a"); box(Q, -.22, .1, .05, .7, .08, .01, "#f4ecff"); box(Q, .18, -.08, .05, .72, .08, .01, "#ffb0d0"); box(Q, -.1, -.26, .05, .55, .08, .01, "#b0e0ff"); }
}
export function buildStage(K){
    const B = ART.base(K, COL, {floor: "#120c22", noGround: ["cliff"], noHall: ["cliff", "timeslip", "tunnel", "farewell", "reveal", "gate", "home"]});
    const {S, G, GL, CL, PL, R_, rnd, SS, bx, cy_, sp_, man, figure, ROOM, box, cyl, sph} = B;
    const tree = (s, lat, c1, c2) => { cy_(S, s, lat, 0, .22, .34, 3.6, "#7a5a3a", 6); sp_(S, s, lat, 4.8, 2.3, c1, .9, 9); sp_(S, s + .9, lat + .7, 5.7, 1.5, c2, .9, 8); };
    const bench = (s, lat) => { bx(S, s, lat, .5, .7, .12, 2.6, "#a87850"); bx(S, s, lat + (lat < 0 ? -.32 : .32), .62, .12, .8, 2.6, "#a87850"); bx(S, s, lat, 0, .5, .5, .2, "#4a3a2a"); };
    const lamp = (s, lat, c) => { cy_(S, s, lat, 0, .07, .1, 3.2, "#3a3050", 6); sp_(GL, s, lat, 3.45, .42, c, 1, 7); };
    // ---- キャンパス（朝／つぎの 朝）：れんがの 校舎と 時計台・いちょうの 木 ----
    const campus = (id, morning) => { const z = PL.S0(id);
        for(let s = z.s0 - 2; s < z.s1 + 10; s += 8) for(const sd of [-1, 1]){ tree(s, sd * 11.2, morning ? "#e8c84a" : "#9ac860", morning ? "#f4dc70" : "#b8e080"); if(((s / 8) | 0) % 2 === 0) bench(s + 3.5, sd * 7.4); }
        for(let s = z.s0 + 6; s < z.s1 + 6; s += 18) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 8) continue; bx(S, s, sd * 19, 0, 6, 9, 14, "#c87858"); bx(S, s, sd * 19, 9, 6.6, .8, 14.6, "#e8d8c0"); for(let r = 0; r < 3; r++) for(let k = -2; k <= 2; k++) bx(GL, s + k * 2.6, sd * 15.9, 1.4 + r * 2.6, .1, 1.4, 1.5, "#cfeaff"); }
        bx(S, z.sH - 4, -SS(z) * 14, 0, 4.4, 14, 4.4, "#b86848"); bx(S, z.sH - 4, -SS(z) * 14, 14, 5.2, 1.2, 5.2, "#e8d8c0"); sp_(GL, z.sH - 4, -SS(z) * 11.6, 11.5, 1.3, "#fff6d8", 1, 12); bx(S, z.sH - 4, -SS(z) * 11.5, 11.2, .2, 1.1, .2, "#3a2a2a");
        for(let i = 0; i < 8; i++) man(i + 2, z.s0 + 6 + i * 5.3, (i % 2 ? 1 : -1) * R_(5.6, 7.2)); };
    campus("gate", true); campus("home", false);
    { const z = PL.S0("gate"); for(const sd of [-1, 1]){ cy_(S, z.sH - 6, sd * 8.6, 0, .8, 1.0, 7, "#c87858", 10); sp_(GL, z.sH - 6, sd * 8.6, 7.5, .6, "#ffe27a", 1, 8); } bx(S, z.sH - 6, 0, 6.8, 18.6, 1.0, 1.2, "#e8d8c0"); bx(GL, z.sH - 6, 0, 6.6, 17, .12, .2, "#ffe27a"); }
    // ---- 占い師の 広場（むらさきの 布・古い 椅子・まるい テーブル）----
    const stall = (s, lat, facing) => { bx(S, s, lat, 0, 1.3, .9, 1.3, "#2a1440", facing); bx(S, s, lat, .9, 1.6, .06, 1.6, "#4a2a6a", facing); bx(GL, s, lat, .97, .5, .03, .5, "#c8a8ff", facing);
        const p = pos(s, lat), q = pos(s + 1.6, lat + (lat < 0 ? -.3 : .3)); box(S, q.x, q.y, q.z, 1.0, .55, .9, "#6a4228", q.yaw + facing); box(S, q.x, q.y + .55, q.z, 1.0, 1.2, .18, "#7a4a2a", q.yaw + facing);
        figure("mj_ura", s + 1.6, lat + (lat < 0 ? -.35 : .35), .35, 1.45); sph(S, p.x, p.y + 1.15, p.z, .22, "#d8ecff", 1, 10); sph(GL, p.x, p.y + 1.15, p.z, .34, "#a8c8ff", 1, 8); };
    for(const id of ["transfer", "chaos"]){ const z = PL.S0(id), {a, b} = ROOM(z), sd = -SS(z);
        stall(z.sH + 6, sd * 7.0, 0);
        for(let s = a; s < b + 8; s += 6.5){ const lat = sd * 13; cy_(S, s, lat, 0, .14, .18, 7.4, "#2a2040", 6); bx(S, s + 3.2, lat, 2.4, .12, 5, 6.4, id === "chaos" ? "#1c0e2e" : "#2a1844"); bx(GL, s + 3.2, lat - sd * .1, 7.3, .1, .14, 6.4, "#c8a8ff"); }
        for(let s = a + 2; s < b; s += 8) for(const q of [-1, 1]){ if(q === SS(z)) continue; lamp(s, q * 8.6, id === "chaos" ? "#c8a8ff" : "#ffd27a"); }
        if(id === "chaos") for(let i = 0; i < 10; i++){ const p = pos(a + rnd() * (b - a + 8), sd * R_(8.5, 12)); box(S, p.x, p.y + R_(1.5, 5), p.z, .46, .62, .04, "#f4ecff", p.yaw + R_(-.6, .6)); }
        if(id === "transfer") for(let i = 0; i < 3; i++) man(i + 1, z.sH + 2 + i * 1.3, sd * (5.2 + i * .1)); }
    // ---- 教室（笑う クラス）----
    { const z = PL.S0("study"), {a, b} = ROOM(z); let k = 0;
        for(const sd of [-1, 1]){ if(sd === SS(z)) continue; bx(S, (a + b) / 2, sd * 17, 0, .6, 11, b - a + 24, COL.study[0]); for(let s = a; s < b; s += 9){ bx(GL, s, sd * 16.6, 3, .12, 5.4, 6.4, "#d8f0ff"); } }
        for(let s = a + 2; s < b; s += 5.6) for(const lat of [-5.8, -9, -12.2, 5.8, 9, 12.2]){ const p = pos(s, lat); box(S, p.x, p.y + .7, p.z, 1.5, .1, .85, "#c8a070", p.yaw); for(const [dx, dz] of [[-.65, -.35], [.65, -.35], [-.65, .35], [.65, .35]]) cyl(S, p.x + Math.cos(p.yaw) * dx + Math.sin(p.yaw) * dz, p.y, p.z - Math.sin(p.yaw) * dx + Math.cos(p.yaw) * dz, .04, .05, .7, "#5a4a3a", 5);
            k++; if(k % 2 === 0) man(k, s + .9, lat + (lat < 0 ? -.8 : .8)); if(k % 3 === 0) sph(S, p.x, p.y + 2.6 + R_(0, .6), p.z, .34, "#ffffff", .65, 8); }
        bx(S, b + 2, 0, 3.6, 9, 3, .2, "#2a5a48"); bx(S, b + 2, 0, 3.4, 9.4, .2, .3, "#c8a070"); }
    // ---- 笑いが 刃物になる へや（とがった ひかりの 板。 ぶきでは ない）----
    { const z = PL.S0("dad"), {a, b} = ROOM(z);
        for(let s = a - 4; s < b + 8; s += 4.2) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 4) continue; const h = 4 + R_(0, 5), lat = sd * R_(9.5, 13), p = pos(s, lat); cyl(S, p.x, p.y, p.z, 0, .5, h, "#3a1a3a", 4); box(GL, p.x, p.y + .2, p.z, .08, h * .7, .08, rnd() < .5 ? "#ff5a8a" : "#ffd27a", p.yaw, 0, sd * .12); }
        for(let i = 0; i < 16; i++){ const p = pos(a + rnd() * (b - a), (rnd() < .5 ? -1 : 1) * R_(5.5, 8)); sph(S, p.x, p.y + R_(2.2, 4.8), p.z, .3, "#ffd0e0", .65, 8); }
        for(let i = 0; i < 6; i++) man(i, a + 3 + i * 4, (i % 2 ? 1 : -1) * R_(5.8, 7)); }
    // ---- 笑い声の うず／占い師の もとへの トンネル ----
    for(const id of ["timeslip", "tunnel"]) ringTunnel(B, pos, PL.S0(id), COL[id], id === "timeslip" ? "ring" : "frame");
    // ---- 甘い においの 中庭（屋台・パラソル・カップ）----
    { const z = PL.S0("street"), {a, b} = ROOM(z);
        bx(G, (a + b) / 2, 0, .04, 12, .04, b - a + 36, "#c8a078");
        for(let s = a - 6; s < b + 12; s += 9) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; const c = ["#ff9a8a", "#ffd27a", "#8ad0c0", "#c8a8ff"][((s / 9) | 0) & 3];
            bx(S, s, sd * 10.6, 0, 2.2, 1.2, 3.0, "#8a5a3a"); bx(S, s, sd * 10.6, 1.2, 2.4, .1, 3.2, "#f4e4c8"); cy_(S, s, sd * 10.6, 1.3, .08, .08, 2.4, "#f4f4f4", 6); cy_(S, s, sd * 10.6, 3.6, .1, 2.2, .9, c, 10);
            cy_(S, s - .8, sd * 10.2, 1.3, .24, .18, .36, "#f4f4ff", 8); cy_(S, s - .8, sd * 10.2, 1.62, .22, .22, .05, "#6a3e28", 8); cy_(S, s + .8, sd * 10.2, 1.3, .24, .18, .36, "#f4f4ff", 8); cy_(S, s + .8, sd * 10.2, 1.62, .22, .22, .05, "#6a3e28", 8); }
        for(let s = a; s < b + 6; s += 11) for(const sd of [-1, 1]) tree(s, sd * 15.5, "#7ab85a", "#9ad070");
        for(let i = 0; i < 9; i++) man(i + 3, a + 2 + i * 3.1, (i % 2 ? 1 : -1) * R_(5.6, 7.6)); }
    // ---- チョコの 谷（にげる。 高い ところ）----
    { const z = PL.S0("cliff"), Hc = pos(z.sH, 0).y, p0 = pos(z.sH + (z.s1 - z.sH) * .5, 0);
        cyl(S, p0.x, -2, p0.z, 19, 21, Hc + 1.4, "#6a3e28", 10); cyl(S, p0.x, Hc - 3, p0.z, 19.6, 19.6, 1.2, "#f4e4c8", 14);
        const sl = (s) => { const a = pos(s - 2.7, 0), b = pos(s + 2.7, 0); return {mid: (a.y + b.y) / 2, pit: Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z))}; };   // 2027-01-02：坂の 板と てすりは 坂の 向きに かたむける（水平の板が 乗り物を すり抜けていた）
        for(let s = z.s0 + 20; s < z.s1 + 6; s += 5){ const p = pos(s, 0); if(p.y < Hc - 6) continue; const k0 = sl(s), up = k0.mid - p.y, rx = -k0.pit; bx(S, s, 0, up - .44, 13, .4, 5.5, "#8a5a3a", 0, rx); for(const sd of [-1, 1]){ bx(S, s, sd * 6.3, up + .06, .7, .1, 5.2, "#fff0d8", 0, rx); } if(((s / 5) | 0) % 3 === 0) bx(S, s, 0, up - .03, 11, .05, .8, "#5a3422", 0, rx); }
        for(let s = z.sH - 24; s < z.s1 + 4; s += 5) for(const sd of [-1, 1]){ cy_(S, s, sd * 7.2, 0, .1, .12, 1.3, "#fff0d8", 6); sp_(S, s, sd * 7.2, 1.45, .22, "#ffd27a", 1, 6); }
        { const pp2 = []; for(let q = 0; q < PL.path.total; q += 10){ const t = pos(q, 0); pp2.push([t.x, t.z]); }
          for(let i = 0; i < 24; i++){ const a = i / 24 * TAU, r = 260 + R_(0, 90), px = p0.x + Math.cos(a) * r, pz = p0.z + Math.sin(a) * r, rb = 60 + R_(0, 40), hh = 190 + R_(0, 80); if(pp2.some((t) => Math.hypot(t[0] - px, t[1] - pz) < rb * .6 + 50)) continue;
            cyl(S, px, -150, pz, rb * .16, rb, hh, ["#6a3e28", "#7a4a30", "#5a3422"][i % 3], 7); cyl(S, px, -150 + hh, pz, 0, rb * .17, 12, "#fff0d8", 7); } }
        for(let i = 0; i < 36; i++){ const a = rnd() * TAU, r = 30 + rnd() * 130; sph(CL, p0.x + Math.cos(a) * r, Hc - 44 - rnd() * 24, p0.z + Math.sin(a) * r, 11 + rnd() * 13, "#fff4e4", .3, 7); } }
    // ---- 夕方の ろうか（あおの 「大丈夫？」）----
    { const z = PL.S0("lab"), {a, b} = ROOM(z);
        for(let s = a - 2; s < b + 10; s += 7) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 4) continue; bx(S, s, sd * 12, 0, .5, 8.4, 5.6, "#c89878"); bx(GL, s, sd * 11.7, 1.6, .1, 5.2, 4.2, "#ffb070"); bx(S, s, sd * 11.6, 1.5, .14, 5.4, .2, "#8a6048"); bx(S, s, sd * 11.6, 4.1, .14, .2, 4.4, "#8a6048"); }
        for(let s = a + 1; s < b + 6; s += 9) for(const sd of [-1, 1]){ bench(s, sd * 7.6); lamp(s + 4.5, sd * 6.4, "#ffcc80"); }
        for(const [s, lat] of [[z.sH + 9, -6.2], [z.sH + 10.2, -6.4], [z.sH + 16, 6.4]]) man(Math.floor(s), s, lat); }
    // ---- 夜の へや（つみかさなる もの・長い かげ）----
    { const z = PL.S0("genius"), {a, b} = ROOM(z);
        for(let s = a; s < b + 6; s += 5) for(const sd of [-1, 1]){ if(sd === SS(z)) continue; bx(S, s, sd * 10.4, 0, .8, 8 + (((s / 5) | 0) % 3) * 1.4, 3.4, "#181430"); bx(GL, s, sd * 9.9, 1.2, .08, 4 + (((s / 5) | 0) % 4) * 1.2, .5, "#8ab0ff"); bx(G, s, sd * 6.8, .03, 4.6, .03, 1.1, "#05040c"); }
        for(let i = 0; i < 4; i++){ const s = a + 4 + i * 8, sd = -SS(z); for(let k = 0; k <= i; k++) bx(S, s, sd * 7.6, k * .8, 1.4 - k * .14, .72, 1.4 - k * .14, ["#3a3a68", "#4a3a78", "#5a3a80", "#6a4a90"][k]); }
        for(let i = 0; i < 5; i++) man(i, a + 6 + i * 6, (i % 2 ? 1 : -1) * R_(5.6, 7)); }
    // ---- 放課後の 道（三人で）----
    { const z = PL.S0("plan"), {a, b} = ROOM(z);
        bx(G, (a + b) / 2, 0, .04, 11, .04, b - a + 34, "#c89068");
        for(let s = a - 4; s < b + 12; s += 7) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 6) continue; tree(s, sd * 10.4, "#e8904a", "#f4b070"); if(((s / 7) | 0) % 2) lamp(s + 3.5, sd * 7.2, "#ffcc80"); }
        for(let i = 0; i < 3; i++) man(i + 4, z.sH + 8 + i * .9, -SS(z) * (5.6 + i * .7)); }
    // ---- 明示の 間（占い師の へや）----
    { const z = PL.S0("auth"), {a, b} = ROOM(z), L = -SS(z) * 4.6;
        for(let s = a - 2; s < b + 10; s += 6) for(const sd of [-1, 1]){ if(sd === SS(z) && s > z.sH - 4) continue; cy_(S, s, sd * 11, 0, .55, .7, 9, "#2a1c50", 10); cy_(GL, s, sd * 11, 9.1, .8, .55, .24, "#c8a8ff", 10); bx(S, s + 3, sd * 12, 1.2, .14, 7, 4.6, "#1c0e30"); }
        for(let s = a; s < b; s += 6) bx(GL, s, 0, .03, 9, .02, .16, "#c8a8ff");
        bx(S, z.s1 - 10, L, 0, 4.6, 1.0, 3.2, "#2a1440"); bx(S, z.s1 - 10, L, 1.0, 5.0, .12, 3.6, "#4a2a6a"); cy_(S, z.s1 - 10, L, 1.1, .5, .7, .5, "#c8a050", 10); sp_(S, z.s1 - 10, L, 2.1, .62, "#d8ecff", 1, 12); sp_(GL, z.s1 - 10, L, 2.1, .95, "#a8a8ff", 1, 10);
        figure("mj_ura", z.s1 - 8, L - SS(z) * 2.6, .2, 2.0);
        for(let i = 0; i < 3; i++) man(i + 2, z.sH + 3 + i * 1.2, SS(z) * (-6.4 - i * .2)); }
    // ---- ひびわれた 空から ひかり（まっすぐな 光の はしら だけ）----
    { const z = PL.S0("victory"), {a, b} = ROOM(z);
        for(let s = a; s < b + 6; s += 7) for(const sd of [-1, 1]){ cy_(S, s, sd * 9.4, 0, .45, .55, 8, "#ffffff", 10); sp_(GL, s, sd * 9.4, 8.6, .8, "#ffe27a", 1, 8); bx(GL, s, sd * 6.2, .02, .3, .02, 5, "#9ad8ff"); }
        for(let i = 0; i < 14; i++){ const p = pos(a + i * 2.6, (i % 2 ? 1 : -1) * R_(12, 16)); cyl(GL, p.x, p.y, p.z, .12, .3, 16 + R_(0, 8), i % 3 ? "#fff4c8" : "#d8ecff", 6); } }
    // ---- こわさを 見つめる（おもいでの ろうか）----
    { const z = PL.S0("farewell"), {a, b} = ROOM(z), [, , c1, c2] = COL.farewell;
        for(let s = a - 2; s < b + 12; s += 7) for(const sd of [-1, 1]){ const q = pos(s, sd * 14.5); if(ART.nearScreen(q.x, q.z, 9)) continue; cy_(S, s, sd * 14.5, 0, .5, .6, 9, "#5a5088", 10); sp_(GL, s, sd * 14.5, 9.6, .8, c1, 1, 8); }
        for(let s = a - 2; s < b + 14; s += 4.2) for(const sd of [-1, 1]){ cy_(S, s, sd * 5.4, 0, .05, .06, .9, "#5a5070", 5); sp_(GL, s, sd * 5.4, 1.05, .26, c2, 1, 6); }
        bx(G, (a + b) / 2, 0, .05, 13, .04, b - a + 26, "#4a4272"); }
    // ---- おまけ：午後の キャンパス（また だれかが 声を かけられる）----
    { const z = PL.S0("reveal"), {a, b} = ROOM(z); ART.PYL.length = 0;
        for(let s = a - 2; s < b + 12; s += 9) for(const sd of [-1, 1]){ tree(s, sd * 11, "#9ac860", "#c8e080"); if(((s / 9) | 0) % 2 === 0) bench(s + 4, sd * 7.4); }
        stall(z.sH + 10, -7.2, 0); man(1, z.sH + 7.5, -6.4);
        for(let s = a - 2; s < b + 12; s += 6) for(const sd of [-1, 1]){ const p = pos(s, sd * 9.2); ART.PYL.push({x: p.x, y: p.y + 4.6, z: p.z}); }
        bx(G, (a + b) / 2, 0, .05, 18, .04, b - a + 26, "#d8bc98"); }
    return {PEOPLE: ART.PEOPLE};
}
