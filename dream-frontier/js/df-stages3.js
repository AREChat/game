// ===== ジェット・ワールドツアー 第3幕「土星」の ステージ（2026-12-23 追加）=====
//  氷の 輪の うえを すべるように とぶ、しずかな 約3ぷん。火星（はっしん・らせん）や 木星（おまつり・ダイブ）とは ぜんぜん ちがう「大きさを あじわう」場面。
//   ① 出発（ステーション）→ ② 氷の海（氷の かたまりが ならぶ 平原）→ ③ 輪の 波（なみの 丘）→ ④ 氷の 噴水の 月（エンケラドゥスふう）
//   → ⑤ オレンジの もやの 月（タイタンふう）→ ⑥ 土星の 正面へ 長い 下り → とうちゃく
//  ぜんぶ その場で 作る 形（画像なし）。虫は 出さない。明るさの きゅうな かわりめ・ぴかっ は つくらない（光は ゆっくり またたく だけ）。
import {SAT_TR} from "./df-data.js";
import {trackPath} from "./df-coaster.js";
import {frameAt} from "./df-stages2.js";

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const SAT = {G: null, P: null, vents: [], sea: [], done: false};   // G＝土星の ほんたい（ばしょと はんけい）

export function buildSaturn(K){
    const {mk, near, h, buildRails, station} = K, {model, box, cyl, sph, pln} = h;
    let sd = 777001; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };   // この ステージ せんようの 乱数（ほかの ステージの 景色を かえない）
    const L = mk("saturn", {tex: "ice", cloudA: .55, glowTint: [.9, .94, 1, 1]}), S = L.solid, G = L.ground, CL = L.cloud, GL = L.glow, tr = SAT_TR, M = tr.marks;
    const P = buildRails(L, tr, {rail: "#d8ecff", spine: "#5a6a92", pole: "#aab4d0", gateEvery: 62, gateCols: ["#8ad8ff", "#ffe9a0", "#c8b8ff", "#ffffff", "#9affd8"]});
    const T = P.total, frameP = (s) => frameAt(P, clamp(s, 0, T - 3));
    SAT.P = P; SAT.vents = []; SAT.titan = null; SAT.enc = null; SAT.crests = [];
    // ---- 土星の ほんたい の ばしょ：さいごの まっすぐ先（さいごに まっすぐ 向かって いく）----
    const E = P.at(T), eYaw = tr.end.yaw * Math.PI / 180, GX = E[0] + Math.sin(eYaw) * 1500, GZ = E[2] + Math.cos(eYaw) * 1500;
    SAT.G = {x: GX, y: 0, z: GZ, R: 760};
    // ---- 氷の 輪：たいらな 地面（ずっと おくまで）。土星の ほうへ たいして 垂直な しま もよう（まっすぐな すじ）----
    {
        let cx = 0, cz = 0, n = 0; for(let s = 0; s < T; s += 20){ const a = P.at(s); cx += a[0]; cz += a[2]; n++; } cx /= n; cz /= n;
        let ux = cx - GX, uz = cz - GZ; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;   // 土星から こちらへ（半径の むき）
        const tx = -uz, tz = ux, ry = Math.atan2(tx, tz), LEN = 7600;   // すじの ながい むき（半径に 垂直）
        const COLS = ["#f4f0e4", "#ebe4d0", "#f8f6ee", "#e4dcc6", "#efe9d9", "#f6f2e8", "#dfe6f0", "#ece6d6"];
        let d = -1200, i = 0;
        while(d < 4600){
            let w, c;
            if(i % 13 === 7){ w = 18 + rnd() * 26; c = "#8a7c66"; }   // すきま（ちょっと くらい すじ。でも 暗くしすぎない）
            else if(i % 5 === 3){ w = 4 + rnd() * 6; c = "#ffffff"; }   // 細い 光の すじ
            else { w = 30 + rnd() * 120; c = COLS[(rnd() * COLS.length) | 0]; }
            const mid = d + w / 2;
            pln(G, GX + ux * mid, 0, GZ + uz * mid, w, LEN, c, Math.max(1, w / 9), LEN / 9, ry);
            d += w; i++;
        }
    }
    // ---- ② 氷の海：氷の かたまり（ならぶ）・氷の とんがり・きらきら ----
    const ICE = ["#f6faff", "#e2eeff", "#d2e6fa", "#eef4ff", "#c6dcf4", "#ffffff"], SPK = ["#ffffff", "#bfeaff", "#e8f4ff", "#ffe9f4"];
    const clearTrack = (x, z, r) => near(tr, x, z) > r;
    // なめらかな 大きな 球（帯を かさねた 円すい台）：ふつうの sph は 角ばって 見えるので、大きな 月・星は これで つくる
    const bigBall = (PR, x, y, z, r, cols, N, seg) => {   // なめらかな 球（ほんたいは ひとつの 球、しまは うすい 帯を ほんの すこし 外がわに かぶせる）
        PR.push({t: "s", x, y, z, r, c: cols[0], sy: 1, seg: seg || 30, rings: 20});
        for(let i = 1; i < N; i += 2){ const e0 = -1 + 2 * i / N, e1 = -1 + 2 * (i + 1) / N, r0 = Math.sqrt(Math.max(0, 1 - e0 * e0)) * r * 1.006, r1 = Math.sqrt(Math.max(0, 1 - e1 * e1)) * r * 1.006; cyl(PR, x, y + e0 * r, z, r1, r0, (e1 - e0) * r, cols[i % cols.length], seg || 30); } };
    const scatter = (s0, s1, n, k0, k1, fn) => { for(let q = 0, made = 0; q < n * 3 && made < n; q++){ const s = lerp(s0, s1, rnd()), f = frameP(s), k = (rnd() < .5 ? -1 : 1) * (k0 + (k1 - k0) * Math.pow(rnd(), 1.5)), x = f.x + f.c * k, z = f.z - f.n * k; if(!fn(s, f, x, z, k)) continue; made++; } };
    scatter(M.glide + 40, M.ripple + 40, 560, 8, 150, (s, f, x, z) => { const r = .6 + rnd() * rnd() * 7.5; if(!clearTrack(x, z, r + 5)) return false; sph(S, x, r * .35, z, r, ICE[(rnd() * ICE.length) | 0], .78, 6); if(rnd() < .36) sph(GL, x + r * .3, r * .7, z, .1 + rnd() * .18, SPK[(rnd() * 4) | 0], 1, 4); return true; });
    scatter(M.glide + 60, M.ripple, 90, 14, 130, (s, f, x, z) => { const r = .8 + rnd() * 1.8, hh = 10 + rnd() * 30; if(!clearTrack(x, z, r + 8)) return false; cyl(S, x, 0, z, 0, r, hh, ICE[(rnd() * 4) | 0], 6); sph(GL, x, hh + .5, z, .5 + rnd() * .5, "#ffffff", 1, 5); return true; });
    // 氷の アーチ（線路が くぐる）：高さは 線路の 高さ ＋ 9m 以上
    for(const frac of [.22, .45, .72]){
        const s = M.glide + (M.ripple - M.glide) * frac, f = frameP(s), y0 = f.y, hh = Math.max(14, y0 + 9);
        for(const k of [-11, 11]) cyl(S, f.x + f.c * k, 0, f.z - f.n * k, 2.2, 3.4, hh, "#e8f2ff", 8);
        box(S, f.x, hh - .6, f.z, 28, 4, 6, "#f4f9ff", f.yaw); GL.push({t: "b", x: f.x, y: hh + 3.5, z: f.z, w: 28, h: .5, d: 6.4, c: "#9ad8ff", ry: f.yaw, rx: 0, rz: 0});
        for(let q = 0; q < 9; q++) sph(GL, f.x + f.c * (q - 4) * 3, hh - .8, f.z - f.n * (q - 4) * 3, .38, SPK[q % 4], 1, 5);
    }
    // ---- ③ 輪の 波：丘ごとに 左右へ ならぶ 氷の かべ（なみの 山）----
    {
        const crest = []; for(let s = M.ripple - 30; s < M.geyser - 30; s += 6){ const y = frameP(s).y, y0 = frameP(s - 40).y, y1 = frameP(s + 40).y; if(y > y0 + 3 && y > y1 + 3 && (!crest.length || s - crest[crest.length - 1] > 60)) crest.push(s); }
        SAT.crests = crest;
        for(const s of crest){ const f = frameP(s); for(const side of [-1, 1]) for(let q = 0; q < 3; q++){ const k = side * (20 + q * 26 + rnd() * 6), ss = s + (q - 1) * 4, g = frameP(ss), x = g.x + g.c * k, z = g.z - g.n * k, hh = 4 + f.y * .5 + rnd() * 5 - q * 1.2, ww = 7 + rnd() * 4;
            if(!clearTrack(x, z, 10)) continue; box(S, x, 0, z, ww, hh, 54 - q * 8, ICE[(rnd() * 4) | 0], g.yaw + (rnd() - .5) * .12); box(GL, x, hh, z, ww * .5, .35, 54 - q * 8 - 2, "#bfe4ff", g.yaw); } }
        scatter(M.ripple - 40, M.geyser - 20, 220, 8, 90, (s, f, x, z) => { const r = .5 + rnd() * rnd() * 5; if(!clearTrack(x, z, r + 5)) return false; sph(S, x, r * .35, z, r, ICE[(rnd() * ICE.length) | 0], .78, 6); if(rnd() < .4) sph(GL, x, r * .8, z, .12 + rnd() * .16, SPK[(rnd() * 4) | 0], 1, 4); return true; });
    }
    // ---- ④ 氷の 噴水の 月（エンケラドゥスふう）：まっしろな 月と、あなから ふきあがる 氷の つぶ ----
    {
        const sG = M.geyser, f = frameP(sG + 50), ex0 = f.x - f.c * 250, ez0 = f.z + f.n * 250, ey0 = 96, er = 80;
        bigBall(S, ex0, ey0, ez0, er, ["#f8fbff", "#eef5fc", "#e4eef9", "#f2f8ff"], 14, 28); GL.push({t: "s", x: ex0, y: ey0, z: ez0, r: er * 1.07, c: "#4a6e92", sy: 1, seg: 26, rings: 14});
        for(let q = 0; q < 9; q++){ const a = q * 2.4 + .5, e = (q % 5 - 2) * .32, cx2 = Math.cos(e), x = ex0 + Math.cos(a) * er * .98 * cx2, z = ez0 + Math.sin(a) * er * .98 * cx2; sph(S, x, ey0 + Math.sin(e) * er * .98, z, er * (.08 + (q % 3) * .03), "#c4d4e6", .45, 7); }
        SAT.enc = [ex0, ey0, ez0, er];   // エンケラドゥス：左がわ
        for(let q = 0; q < 10; q++){   // 噴水の あな（ちいさな 山）
            const s = sG + 6 + q * 33 + rnd() * 10, g = frameP(s), k = (q % 2 ? 1 : -1) * (13 + rnd() * 26), x = g.x + g.c * k, z = g.z - g.n * k; if(!clearTrack(x, z, 9)) continue;
            cyl(S, x, 0, z, 1.2, 4.6, 4.2, "#eaf2fb", 8); cyl(GL, x, 4.0, z, .14, .9, 70, "#7ab4d8", 8); SAT.vents.push({x, z, y: 4.4, ph: rnd() * 6, hh: 55 + rnd() * 50, sp: .8 + rnd() * .4}); }
        scatter(sG - 30, sG + 330, 200, 8, 100, (s, f2, x, z) => { const r = .5 + rnd() * rnd() * 4.5; if(!clearTrack(x, z, r + 5)) return false; sph(S, x, r * .35, z, r, ICE[(rnd() * ICE.length) | 0], .78, 6); return true; });
    }
    // ---- ⑤ オレンジの もやの 月（タイタンふう）：線路が ぐるりと まわりこむ（まがる 円の 中心に おく）----
    {
        const pa = frameP(M.titan + 90), pb = frameP(M.titan + 230), pc = frameP(M.titan + 370);   // 3点を とおる 円の 中心（まがりの 中心）
        const ax = pa.x, az = pa.z, bx = pb.x, bz = pb.z, cx2 = pc.x, cz2 = pc.z, dd = 2 * (ax * (bz - cz2) + bx * (cz2 - az) + cx2 * (az - bz));
        let x, z, rc = 160;
        if(Math.abs(dd) > 1e-6){ x = ((ax * ax + az * az) * (bz - cz2) + (bx * bx + bz * bz) * (cz2 - az) + (cx2 * cx2 + cz2 * cz2) * (az - bz)) / dd; z = ((ax * ax + az * az) * (cx2 - bx) + (bx * bx + bz * bz) * (ax - cx2) + (cx2 * cx2 + cz2 * cz2) * (bx - ax)) / dd; rc = Math.hypot(ax - x, az - z); }
        else { const f = frameP(M.titan + 230); x = f.x + f.c * 160; z = f.z - f.n * 160; }
        const r = clamp(rc * .34, 55, 90), y = r * 1.2;   // 円の まんなかに おく。線路までの きょりが 月の 半径の 3ばい ほど（まるい 月に みえる）
        bigBall(S, x, y, z, r, ["#f0b866", "#e8a24c", "#d98f3c", "#e6a850", "#f2c27a", "#dc9444", "#cf8638"], 18, 30);
        CL.push({t: "s", x, y, z, r: r * 1.08, c: "#f0a850", sy: 1, seg: 28, rings: 16}); GL.push({t: "s", x, y, z, r: r * 1.14, c: "#6a3a0a", sy: 1, seg: 28, rings: 16}); SAT.titan = [x, y, z, r];
        for(let q = 0; q < 40; q++){ const a = rnd() * TAU, d = r * (1.1 + rnd() * 1.5), hh = 2 + rnd() * 22, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if(near(tr, px, pz) < 20) continue; sph(CL, px, hh, pz, 18 + rnd() * 30, ["#f4b86a", "#e8a050", "#ffd08a"][q % 3], .34, 8); }   // もや（地面の ちかくを ただよう）
        scatter(M.titan - 80, M.finale + 40, 260, 9, 120, (s, f2, xx, zz) => { if(Math.hypot(xx - x, zz - z) < r * 1.25) return false; const rr = .5 + rnd() * rnd() * 5; if(!clearTrack(xx, zz, rr + 5)) return false; sph(S, xx, rr * .35, zz, rr, ICE[(rnd() * ICE.length) | 0], .78, 6); if(rnd() < .3) sph(GL, xx, rr * .8, zz, .13, SPK[(rnd() * 4) | 0], 1, 4); return true; });
    }
    // ---- ⑥ 土星の 正面へ：光の ならんだ みち（道の 両がわに 光の つぶ）・氷の かたまり ----
    {
        const sF = M.finale - 40; for(let s = sF; s < T - 6; s += 14){ const f = frameP(s), u = (s - sF) / (T - sF), col = u < .5 ? "#9ae0ff" : "#ffffff"; for(const k of [-9, 9]) sph(GL, f.x + f.c * k, f.y - 1.4, f.z - f.n * k, .55 + u * .3, col, 1, 5); }
        scatter(M.finale - 60, T, 240, 10, 120, (s, f, x, z) => { const r = .5 + rnd() * rnd() * 6, hx = x - GX, hz = z - GZ; if(Math.hypot(hx, hz) < 900) return false; if(!clearTrack(x, z, r + 5)) return false; sph(S, x, r * .35, z, r, ICE[(rnd() * ICE.length) | 0], .78, 6); if(rnd() < .4) sph(GL, x, r * .8, z, .12 + rnd() * .14, SPK[(rnd() * 4) | 0], 1, 4); return true; });
    }
    // ---- 出発ステーション と ゴールの ステーション ----
    { const a = P.at(14), b = P.at(16.4); station(L, a[0], a[1], a[2], Math.atan2(b[0] - a[0], b[2] - a[2]), "#8ad8ff", "#aab8d8");
      const e0 = P.at(T - 16), e1 = P.at(T - 13.6); station(L, e0[0], e0[1], e0[2], Math.atan2(e1[0] - e0[0], e1[2] - e0[2]), "#ffe9a0", "#aab8d8"); }
    // ---- 土星の ほんたい（モデル）：しまもよう（上から 下まで 帯）----
    { const m = model("satGlobe"), p = m.prims, N = 30, cols = ["#f4e2b0", "#e8c984", "#dcb878", "#f0d9a0", "#cfa266", "#ecd496", "#d8b27a", "#f6e6b8", "#c99a60", "#e6c88a", "#d6aa6c"];
      p.push({t: "s", x: 0, y: 0, z: 0, r: 1, c: "#ecd49a", sy: 1, seg: 40, rings: 28});
      for(let i = 0; i < N; i++){ const y0 = -1 + 2 * i / N, y1 = -1 + 2 * (i + 1) / N, r0 = Math.sqrt(Math.max(0, 1 - y0 * y0)) * 1.004, r1 = Math.sqrt(Math.max(0, 1 - y1 * y1)) * 1.004; cyl(p, 0, y0, 0, r1, r0, y1 - y0, cols[(i * 5 + 3) % cols.length], 40); } }
    SAT.done = true;
}

// ---- のっている あいだ だけ 出す「うごくもの」（カメラの まわり）----
export function dynSaturn(g, D, R, T){
    const cam = R.camOut; if(!cam || !SAT.G) return; const ex = cam.eye[0], ey = cam.eye[1], ez = cam.eye[2], M = R.A.track.marks, cs = R.S ? R.S.s : 0;
    // 土星（遠くの おおきな 星）：本当の むきと 角度の おおきさで、いつも 820m さきに おく
    { const G = SAT.G, dx = G.x - ex, dy = G.y - ey, dz = G.z - ez, dist = Math.hypot(dx, dy, dz), Dd = 820, k = Dd / dist; D.push({m: "satGlobe", x: ex + dx * k, y: ey + dy * k, z: ez + dz * k, sx: G.R * k, sy: G.R * k, sz: G.R * k, yaw: 0}); }
    // ほしぞら（ゆっくり またたく。ぴかっ とは しない）
    for(let i = 0; i < 110; i++){ const az = i * 2.399 + .6, el = .05 + ((i * 37) % 100) / 100 * 1.4, d = 900, w = 1.6 + (i % 4) * .6; D.push({s: "glow", x: ex + Math.cos(el) * Math.sin(az) * d, y: ey + Math.sin(el) * d, z: ez + Math.cos(el) * Math.cos(az) * d, w, h: w, c: [.88, .94, 1], a: .55 + .3 * Math.sin(T * .5 + i)}); }
    // 氷の ちり（カメラの まわりを ゆっくり ながれる）
    for(let i = 0; i < 46; i++){ const u = (T * .06 + i * .2171) % 1, an = i * 2.39, rr = 3 + (i % 9) * 2.2; D.push({s: "glow", x: ex + Math.cos(an) * rr + Math.sin(cam.yaw) * (u - .5) * 30, y: ey - 3 + ((i * 7) % 11) * .9 + Math.sin(T * .7 + i) * .4, z: ez + Math.sin(an) * rr + Math.cos(cam.yaw) * (u - .5) * 30, w: .22 + (i % 3) * .1, h: .22 + (i % 3) * .1, c: [.85, .95, 1], a: .5 + .3 * Math.sin(T * .9 + i * 1.3)}); }
    // 氷の 噴水（月の ふんすい）：あなから 氷の つぶが ふきあがって ふってくる
    if(cs > M.geyser - 140 && cs < M.titan + 60){
        const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
        for(const v of SAT.vents){ const dx = v.x - ex, dz = v.z - ez, dd = Math.hypot(dx, dz); if(dd > 230 || (dd > 40 && dx * fx + dz * fz < -dd * .35)) continue;   // とおい もの・うしろの ものは 出さない（かるく する）
            for(let q = 0; q < 18; q++){ const ph = ((T * .16 * v.sp + v.ph * .13 + q / 18) % 1), t = ph, hgt = v.hh * (1 - Math.pow(2 * t - 1, 2)) , spread = (t - .35) * 9 * (q % 2 ? 1 : -1) * (.4 + (q % 5) * .18);
                D.push({s: "glow", x: v.x + Math.cos(q * 1.9) * spread, y: v.y + hgt, z: v.z + Math.sin(q * 1.9) * spread, w: .9 + (q % 3) * .35, h: .9 + (q % 3) * .35, c: q % 4 ? [.8, .94, 1] : [1, 1, 1], a: .85 * Math.sin(Math.min(1, t * 4) * Math.PI / 2) * (1 - t * .5)}); } }
        // 線路の ちかくに ふってくる 氷の つぶ
        for(let i = 0; i < 36; i++){ const u = 1 - ((T * .13 + i * .1155) % 1), an = i * 2.1; D.push({s: "glow", x: ex + Math.cos(an) * (3 + (i % 7) * 1.8), y: ey - 2 + u * 15, z: ez + Math.sin(an) * (3 + (i % 7) * 1.8), w: .3, h: .3, c: [.9, .97, 1], a: .75 * Math.min(1, u * 3)}); }
    }
    // タイタンの もや（ゆっくり ゆれる）
    if(SAT.titan && cs > M.titan - 80 && cs < M.finale + 60){ const [x, y, z, r] = SAT.titan; for(let q = 0; q < 6; q++){ const a = q * 1.04 + T * .03; D.push({s: "glow", x: x + Math.cos(a) * r * 1.35, y: y - r * .1 + Math.sin(T * .2 + q) * 5, z: z + Math.sin(a) * r * 1.35, w: 80, h: 80, c: [1, .62, .26], a: .1}); } }
}
