// ===== AI学園（やりすぎタウンの 4D ライド）の 時間わり・コース =====
//  ものがたりの 各場面（ゾーン）は「そうこう（はやい 走り）→ ひょうじ（ゆっくり すすみながら スクリーンを みる）」の 2だんかい。
//  せりふの ながさ（声の ファイル）から 時間を きめ、のりものの はやさを たしあげて 道を つくる（時間ベース：声と ずれない）。
import {makePath} from "./df-path.js";
import {clamp, lerp, ease} from "./df-xlib.js";
import {AG_ZONES} from "./df-x-aigaku-lines.js";
export const OX = -2600, OZ = -2600;           // ステージの げんてん（STAGES.aigaku.at と おなじ）
const DEG = Math.PI / 180;
// ゾーンの せってい：name＝ひょうじ名／env／clock／app＝そうこうの びょう／vapp＝そうこうの はやさ(m/s)／vhold＝ひょうじの ゆっくり／turn＝そうこうの あいだに まがる 角度(度・＋＝みぎ)／dy＝そうこうの あいだの たかさの かわり
//  scr＝[まんなか, ひだり, みぎ] の 絵／fast＝スクリーンを みせない ぶぶん／seq＝まんなかの スクリーンの 絵を、せりふの すすみに あわせて ゆっくり きりかえる（[せりふの なまえ, 絵]。0＝ばめんの はじめ）
export const ZC = {
    gate:     {name: "AI学園 校門", env: "gate", clock: "2036年", app: 4.2, vapp: 5, vhold: 1.3, turn: 0, scr: ["ag_t0c", "ag_p_welcome", "ag_t1"]},
    transfer: {name: "転校生 マネボ", env: "class", clock: "2036年4月", app: 8.7, vapp: 12, vhold: 1.15, turn: 55, scr: ["ag_01", "ag_02", "ag_p_student"], seq: [[0, "ag_s01"], ["a2", "ag_01"], ["a3", "ag_s02"], ["a5", "ag_s03"], ["a6", "ag_s04"]]},
    chaos:    {name: "崩壊する 授業", env: "classmess", clock: "2036年5月", app: 8.7, vapp: 13, vhold: 1.15, turn: -70, scr: ["ag_03", "ag_p_timetable", "ag_02"], seq: [[0, "ag_03"], ["b2", "ag_s07"], ["b3", "ag_s08"], ["b5", "ag_s05"]]},
    study:    {name: "ミライと 勉強 ／ サイバー攻撃", env: "library", clock: "2036年9月", app: 8.7, vapp: 12, vhold: 1.1, turn: 80, scr: ["ag_04", "ag_08", "ag_05"], seq: [[0, "ag_04"], ["c2", "ag_s10"], ["c4", "ag_s13"]]},
    dad:      {name: "お父さんの ラボ", env: "lab", clock: "2036年9月", app: 8.2, vapp: 12, vhold: 1.1, turn: -60, scr: ["ag_09", "ag_p_blueprint", "ag_08"], seq: [[0, "ag_09"], ["d1", "ag_s09"]]},
    timeslip: {name: "タイムスリップ！", env: "warp", clock: "2036年 → 2026年", app: 9.2, vapp: 24, vhold: 14, turn: 50, scr: null, fast: 1},
    street:   {name: "2026年の 駅前", env: "street", clock: "2026年9月19日", app: 7.7, vapp: 11, vhold: 1.1, turn: 60, scr: ["ag_06", "ag_07", "ag_p_records"], seq: [[0, "ag_s11"], ["e2b", "ag_06"], ["e3", "ag_s12"], ["e5b", "ag_s14"]]},
    cliff:    {name: "標高1500mの 崖", env: "cliff", clock: "2026年9月23日", app: 12.2, vapp: 12, vhold: .9, turn: -70, dy: 30, scr: null},
    lab:      {name: "ARE ラボ", env: "lab", clock: "2026年9月23日", app: 9.2, vapp: 22, vhold: 1.1, turn: 60, dy: -30, scr: ["ag_08", "ag_07", "ag_p_are"], seq: [[0, "ag_s15"], ["h1", "ag_08"], ["h2", "ag_s16"], ["h4", "ag_05"]]},
    genius:   {name: "ジェニアス 現れる", env: "genius", clock: "2036年9月14日", app: 7.7, vapp: 11, vhold: 1.0, turn: -60, scr: ["ag_10", "ag_p_news", "ag_05"], seq: [[0, "ag_s17"], ["i4", "ag_10"], ["i8", "ag_s06"]]},
    plan:     {name: "作戦会議", env: "lab", clock: "2036年9月14日", app: 8.2, vapp: 12, vhold: 1.1, turn: 70, scr: ["ag_07", "ag_09", "ag_p_route"]},
    tunnel:   {name: "ARE 管理施設へ", env: "tunnel", clock: "2036年9月14日", app: 8.2, vapp: 22, vhold: 16, turn: -60, scr: null, fast: 1},
    auth:     {name: "ARE 最終認証", env: "auth", clock: "2036年9月14日", app: 7.2, vapp: 12, vhold: 1.0, turn: 50, scr: ["ag_p_auth", "ag_10", "ag_p_verify"], seq: [[0, "ag_p_auth"], ["l3", "ag_s18"]]},
    victory:  {name: "AIが 人間に 戻る", env: "victory", clock: "2036年9月", app: 7.2, vapp: 11, vhold: 1.0, turn: -60, scr: ["ag_11", "ag_p_restore", "ag_01"]},
    // 2026-12-22：おわりを 3つの ばめんに（げんさく どおり）。 ov＝スクリーンの かわりに 画面の まんなかに 出す 「大きな 1まい」／lead・tail＝せりふの まえ・あとの 間／bgm＝この ばめんの 曲／mus＝曲の つよさ
    home:     {name: "主人公の 家", env: "home", clock: "2036年10月", app: 6.5, vapp: 9, vhold: .6, turn: 35, scr: ["ag_t1", "ag_11", "ag_p_lesson"], lead: 1.6, tail: 2.2, bgm: "aigaku_end", mus: .62},
    farewell: {name: "ミライとの おわかれ", env: "farewell", clock: "2036年10月", app: 4.5, vapp: 6, vhold: .22, turn: 0, scr: null, ov: "mirai", lead: 1.4, tail: 3.2, bgm: "aigaku_end", mus: .6},
    reveal:   {name: "おまけ　ひみつの 記録", env: "reveal", clock: "2036年", app: 3.5, vapp: 4, vhold: .2, turn: 0, scr: null, ov: "reveal", lead: 1.4, tail: 3.2, bgm: "aigaku_odd", mus: .4}
};
export const IMGS = ["ag_t0c", "ag_t1"].concat(Array.from({length: 11}, (_, i) => "ag_" + String(i + 1).padStart(2, "0")), Array.from({length: 20}, (_, i) => "ag_s" + String(i + 1).padStart(2, "0")));
export const SCR_T = {t: -1};   // スクリーンの 時計：ライドに のって いる あいだの びょう（のって いない ときは -1）
export function seqFade(seq, i){   // i ばんめの 絵の こさ（0＝みえない ～ 1）。 つぎの 絵が 1.4 びょう かけて うえに ふんわり 出る（ぱっと かわらない）
    const t = SCR_T.t, XF = 1.4; if(i && t < seq[i].t) return 0; if(i + 1 < seq.length && t >= seq[i + 1].t + XF) return 0; return i ? clamp((t - seq[i].t) / XF, 0, 1) : 1;
}
export const SCR_ANG = 44, SCR_DIST = 40, LEAD = 1.9, GAP = .6, TAIL = 2.7, ASK_WIN = 4.2;   // スクリーンまでの きょり／せりふの まえ／あいだ／あと／ボタンを おす 時間
export const ASK1 = "l4", ASK2 = "l12";   // この せりふの あと、ボタンを おす 時間を とる
let PL = null;
export function plan(){
    if(PL) return PL;
    const Z = [], ev = []; let t = 0;
    for(const z of AG_ZONES){
        const c = ZC[z.id], t0 = t, tH = t0 + c.app; let u = tH + (c.lead != null ? c.lead : LEAD), gap = GAP; const lines = [];
        for(const l of z.lines){ gap = l[4] != null ? l[4] : GAP; lines.push({k: l[0], who: l[1], text: l[2], dur: l[3], t: u, gap}); u += l[3] + gap; if(l[0] === ASK1 || l[0] === ASK2) u += ASK_WIN; }
        const t1 = u - gap + (c.tail != null ? c.tail : TAIL); Z.push(Object.assign({id: z.id, t0, tH, t1, lines, i: Z.length}, c)); t = t1;
    }
    const T = t, DT = .05, N = Math.ceil(T / DT) + 1, S = new Float32Array(N + 2), V = new Float32Array(N + 2);
    let v = 0.6, s = 0, zi = 0;
    for(let i = 0; i <= N + 1; i++){
        const tt = i * DT; while(zi < Z.length - 1 && tt >= Z[zi].t1) zi++;
        const z = Z[zi], nx = Z[zi + 1], intoH = tt - z.tH;
        let tg;
        if(z.fast) tg = z.vapp * (tt - z.t0 < z.app ? 1 : (z.vhold / z.vapp));
        else if(tt < z.tH) tg = (tt - z.t0 < z.app - 3.2) ? z.vapp : z.vhold;     // そうこう：さいごの 3びょうで ブレーキ
        else tg = z.vhold;
        if(nx && z.t1 - tt < 1.2 && !z.fast) tg = nx.vapp * .6;                   // つぎの そうこうへ かそく
        if(z.id === "reveal" && z.t1 - tt < 4) tg = .12;
        v += (tg - v) * (1 - Math.exp(-DT * (tg > v ? 1.5 : 1.7))); s += v * DT; S[i] = s; V[i] = v;
    }
    const sAt = (tt) => { const q = clamp(tt / DT, 0, N - 1), i = Math.floor(q); return lerp(S[i], S[i + 1], q - i); };
    const vAt = (tt) => { const q = clamp(tt / DT, 0, N - 1), i = Math.floor(q); return lerp(V[i], V[i + 1], q - i); };
    for(const z of Z){ z.s0 = sAt(z.t0); z.sH = sAt(z.tH); z.s1 = sAt(z.t1); }
    const total = sAt(T) + 70;
    // みち：ゾーンごとの まがり（そうこうの あいだだけ）と たかさ
    const yawAt = (q) => { let y = 0; for(const z of Z){ if(q <= z.s0) break; const u = clamp((q - z.s0) / Math.max(1, z.sH - z.s0), 0, 1); y += z.turn * DEG * ease(u); } return y; };
    const hAt = (q) => { let h = .35; for(const z of Z){ if(!z.dy || q <= z.s0) continue; const u = clamp((q - z.s0) / Math.max(1, z.sH - z.s0), 0, 1); h += z.dy * ease(z.dy < 0 ? clamp(u * 2.4, 0, 1) : u); } return h; };
    const pts = [[OX, OZ, .35]]; let x = 0, zz = 0;
    for(let q = 10; q <= total; q += 10){ const y = yawAt(q - 5); x += Math.sin(y) * 10; zz += Math.cos(y) * 10; pts.push([OX + x, OZ + zz, hAt(q)]); }
    const path = makePath(pts, false, 10);
    const zAt = (tt) => { for(let i = Z.length - 1; i >= 0; i--) if(tt >= Z[i].t0) return Z[i]; return Z[0]; };
    PL = {Z, T, sAt, vAt, zAt, path, total, S0: (id) => Z.find((z) => z.id === id)};
    return PL;
}
export function pos(s, lat){
    const P = plan().path, p = P.at(s), q = P.at(s + 1), yaw = Math.atan2(q[0] - p[0], q[2] - p[2]);
    return {x: p[0] + Math.cos(yaw) * (lat || 0), y: p[1], z: p[2] - Math.sin(yaw) * (lat || 0), yaw, pit: Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2]))};
}
// スクリーンの ばしょ（ひょうじの おわりの いち から まっすぐ SCR_DIST さき。 まんなか／ひだり／みぎ）
export function screenAt(z){
    const P = plan(), p = pos(z.sH, 0), e = pos(z.s1 - 8, 0), nx = P.Z[z.i + 1], tn = nx ? nx.turn : 40;
    const ang = e.yaw + (tn > 0 ? -1 : 1) * SCR_ANG * DEG;   // スクリーンは、つぎの まがりの はんたいがわ（のりものは スクリーンから はなれる ほうへ まがる）
    const fx = Math.sin(ang), fz = Math.cos(ang), rx = Math.cos(ang), rz = -Math.sin(ang);
    const base = {x: e.x + fx * SCR_DIST, z: e.z + fz * SCR_DIST, y: e.y};
    return {base, yaw: ang, f: [fx, fz], r: [rx, rz], p, e};
}
