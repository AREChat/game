// ===== バードスプラッシュ（ことりの ボートで めぐる エスエヌエスの せかい）7ふん45びょうの ものがたり =====
//  ヒロと ユウ（ガイドは ひよこの ピヨ）が、チャットで にんきの フォロワーに なる ほうほうを アカリに おしえる おはなし。
//  とうこうの もり → チャレンジの ゆきやま → フォロワーの オアシス → いいねの うみ → アカリの おうち → のぼり①（ばくはつ！）→ よるの まち（じけん）
//   → しょうこの ほらあな → のぼり②（しんじつへ）→ ぜんこう しゅうかい → のぼり③（なかなおり・ビッグ・ドロップ）→ なかよしの おまつり → でぐち。
//  おちる はやさは「たかさ」から ほんとうに けいさんしている（9.8m → 50km/h、9.8m → 50km/h、22m → 75km/h）。1・2かいめの おちる ときは カウントなし（3かいめだけ「さん・にー・いち」）。
//  ・声は df-voice.js の 1本道（かさならない）／字幕つき／ぜんぶ オリジナル。なまえは ぜんぶ かな（ヒロ・ユウ・アカリ・マユミ）で よみまちがいが ない。むしは ひとつも でない。
//  ・「A／タップ：いいね」で ハートを おくれる（フォロワーが ふえる）。⏩で つぎの ばめんへ。
//  ・さいごの ステーションの まえで きねん しゃしん（フラッシュ → ポラロイド 100パターン）。
import {TAU, clamp, lerp, ease, root, clearRoot, el, bodyOn, lookTip} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlash, fxBoom, WHO_OVR} from "./df-voice.js";
import {SPLASH_LINES as LINES} from "./df-x-splash-lines.js";
import {BSTORY, BSTORY_N} from "./df-x-splash-story.js";
import {ZONES} from "./df-data.js";
import {SX, SZ, BASE, GRAV, XS, XE, SEC, LF, HILLS, DROPS, ALLF, NAMES, sec, secAt, lookAt, hAt, path, sOfX, xOfS, posAt, yawX, buildModels, buildStage} from "./df-x-splash-art.js";
import {pitchOf} from "./df-path.js";
import {aheadDyn} from "./df-ahead.js";
import {dropInit, speedLines, waveWall, confetti, dropPhoto, heartbeat} from "./df-x-dropfx.js";

export const TOTAL_T = 464;            // ライドの ながさ（びょう）＝7ふん45びょう（あたらしい 4エリアの ぶん ながく した）
const VL = 1.6, BOARD_HOLD = 16.5, X_BOAT0 = 4, X_END = XE - 4, FIN0 = sec("fin").x0, FIN1 = sec("fin").x0 + 61;   // おまつりの むらの まえは ゆっくり（うたと ナレーションが ならぶ ように）
let SIM = null, DOLLS = null;

// ---------- 1. はしりの シミュレーション（ゆっくり → のぼり → とまって → おちる → みずで ブレーキ）----------
function holds(){
    const f = sec("fin");
    return [{x: X_BOAT0, dur: BOARD_HOLD, name: "board"}, {x: LF[3].xt, dur: 2.2, name: "top3"}, {x: f.x0 + 60, dur: 13, name: "photo"}, {x: X_END, dur: 1.4, name: "end"}];
}
// フェイントの のぼり（HILLS）の てっぺん〜「おちる ところ」：カメラと ボートを 下向きに させない（のぼったら たいらな みちを すすむ ように みせる。2026-12-09）
//  ・まえは 7メートル さきを 見て カメラが かたむくので、てっぺんの おわりに 近づくと 水面を のぞきこむ ように ななめに おちて みえた
const inHillTop = () => false;   // フェイントは ぜんぶ なくした（たいらな みち）。2026-12-10
const inRamp = (x) => DROPS.some((n) => x >= LF[n].xl0 && x < LF[n].xd0);
const inDrop = (x) => DROPS.some((n) => x >= LF[n].xd0 && x < LF[n].xd1);
const inPool = (x) => DROPS.some((n) => x >= LF[n].xd1 && x < LF[n].xd1 + 14);
function ensure(){
    if(SIM) return SIM;
    const P = path(), DS = .25, NS = Math.ceil(P.total / DS) + 2, XA = new Float32Array(NS), SL = new Float32Array(NS);
    for(let i = 0; i < NS; i++){ const s = i * DS; XA[i] = xOfS(s); const a = P.at(Math.max(0, s - .4)), b = P.at(s + .4); SL[i] = (b[1] - a[1]) / Math.max(.01, Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1])); }
    const xOf = (s) => XA[Math.min(NS - 1, Math.max(0, Math.round(s / DS)))], slOf = (s) => SL[Math.min(NS - 1, Math.max(0, Math.round(s / DS)))];
    const H = holds().map((h) => Object.assign({s: sOfX(h.x)}, h)), sStart = H[0].s;
    const run = (vc, keep) => {
        const dt = .025, AD = .9, AA = .7; let t = 0, s = sStart, v = 0, hi = 0, left = 0, holding = false, lastKi = -1;
        const T = [], Sg = [], V = [], A = {holdStart: {}, holdEnd: {}, tx: {}, vmax: {}}, secT = {};
        let guard = 0, endT = -1, lastX = xOf(s);
        const mark = (nm, x) => { if(A.tx[nm] === undefined) A.tx[nm] = t; void x; };
        while(guard++ < 120000){
            const x = xOf(s);
            for(const sc of SEC) if(secT[sc.k] === undefined && x >= sc.x0 - .01) secT[sc.k] = t;
            for(const n of HILLS){ const f = LF[n]; if(x >= f.xl0) mark("hr" + n); if(x >= f.xl1) mark("hp" + n); if(x >= f.xd0) mark("hd" + n); }
            for(const n of [1, 2, 3]){ const f = LF[n]; if(x >= f.xl0) mark("ramp" + n); if(x >= f.xl1) mark("plat" + n); if(x >= f.xd0) mark("drop" + n); if(x >= f.xd1) mark("bot" + n); if(x >= f.xd0 && x < f.xd1) A.vmax["d" + n] = Math.max(A.vmax["d" + n] || 0, v); }
            { const ki = Math.round(t / dt); if(keep && ki % 2 === 0 && ki > lastKi){ lastKi = ki; T.push(ki * dt); Sg.push(s); V.push(v); } }
            if(holding){ left -= dt; t += dt; v = 0; if(left <= 0){ holding = false; A.holdEnd[H[hi].name] = t; if(H[hi].name === "end"){ endT = t; break; } hi++; } continue; }
            const h = H[hi]; if(h && h.s - s < .05 && v < .2){ s = h.s; holding = true; left = h.dur; v = 0; A.holdStart[h.name] = t; continue; }
            const dist = h ? h.s - s : 1e9;
            if(inDrop(x)){ v = Math.max(.35, v + (-slOf(s)) * GRAV * dt); }
            else if(inPool(x) && v > vc){ v = Math.max(vc, v - (v - vc) / 1.4 * dt - .02); }
            else {
                const vm = (inRamp(x) || (h && h.name.startsWith("top") && dist < 14)) ? VL : (x >= FIN0 && x < FIN1 ? vc * .5 : vc), vlim = Math.max(.14, Math.sqrt(2 * AD * Math.max(0, dist)));
                const vt = Math.min(vm, vlim);
                if(v < vt) v = Math.min(vt, v + AA * dt); else v = Math.max(vt, v - AD * 1.6 * dt);
            }
            s += v * dt; t += dt; lastX = x;
        }
        void lastX;
        return {t: endT > 0 ? endT : t, T, S: Sg, V, A, secT};
    };
    // ぜんぶで TOTAL_T びょうに なるよう、ゆうえいの はやさ vc を さがす
    let lo = .6, hi = 4.5; for(let k = 0; k < 28; k++){ const m = (lo + hi) / 2; if(run(m, false).t > TOTAL_T) lo = m; else hi = m; }
    const vc = (lo + hi) / 2, F = run(vc, true);
    SIM = {vc, total: F.t, T: Float32Array.from(F.T), S: Float32Array.from(F.S), V: Float32Array.from(F.V), A: F.A, secT: F.secT, H, sStart, sEnd: H[H.length - 1].s, xOf};
    return SIM;
}
function simAt(t){
    const Z = ensure(), n = Z.T.length; if(t <= 0) return {s: Z.S[0], v: Z.V[0]}; if(t >= Z.T[n - 1]) return {s: Z.S[n - 1], v: 0};
    const f = t / .05, i = Math.min(n - 2, f | 0), u = f - i; return {s: lerp(Z.S[i], Z.S[i + 1], u), v: lerp(Z.V[i], Z.V[i + 1], u)};
}
export const sim = () => { const Z = ensure(); return {vc: Z.vc, total: Z.total, A: Z.A, secT: Z.secT, vmax: Z.A.vmax}; };
export const speedAt = (t) => simAt(t).v;

// ---------- 2. 声の よてい（「どこを とおるか」で きまる じかんに なる）----------
//  ・声は 1本道なので、「グループ」ごとに まえの 声が おわってから つづけて ならべる（かさならない・まちすぎて とばされない）。
const secStart = (k) => ensure().secT[k];
function events(R){
    const Z = ensure(), A = Z.A, E = [], dur = (id) => LINES[id][2];
    const SN = R && R.sn ? R.sn : 4, ST = SN !== 4 && BSTORY[SN] ? BSTORY[SN].ids : null;   // 4わめ（アカリと マユミ）は これまでの せりふ
    let free = 0;   // いまの 声が おわる じかん
    const at = (t, id) => { t = Math.max(t, free + .3); E.push([t, id]); free = t + dur(id); return t; };
    const solo = (t, id) => { E.push([t, id]); free = Math.max(free, t + dur(id)); return t; };   // さけびごえ など「その ときに ぴったり」の 声（さえぎる）
    const grp = (t, ids) => { let r = 0; ids.forEach((id, i) => { const u = at(i === 0 ? t : 0, id); if(i === 0) r = u; }); return r; };
    const tx = (x) => { const s = sOfX(x), n = Z.S.length; let lo = 0, hi = n - 1; while(lo < hi - 1){ const m = (lo + hi) >> 1; if(Z.S[m] <= s) lo = m; else hi = m; } return Z.T[hi]; };
    const m0 = sec("meadow"), sn = sec("snow"), de = sec("desert"), se = sec("sea"), st = sec("story"), ch = sec("chase"), cv = sec("cave"), th = sec("thorn"), fi = sec("fin"), g = sec("gate");
    grp(.8, ["01", "02"]);
    grp(A.holdEnd.board + .3, ST ? ST.A.concat(["05"]) : ["03", "04", "05"]);   // 4わめいがいは、その日の おはなしの テーマを ヒロが つたえる（「フォロワーを ふやす」では なく）
    grp(tx(g.x0 + 8), ["06"]);
    grp(tx(m0.x0 + 3), ST ? ST.G : ["10", "11", "12"]);
    grp(tx(sn.x0 + 2), ["20", "21", "22"]);
    grp(tx(de.x0 + 2), ST ? ["30", "31", "g32", "33"] : ["30", "31", "32", "33"]);   // 32＝「この ほうほうは」は フォロワーの はなし。 ほかの おはなしでは ネットぜんぱんの やくそくに
    grp(tx(se.x0 + 2), ["40", "41", "43"]);
    grp(tx(st.x0 + 2), ST ? ST.B : ["50", "51", "52", "53"]);
    // のぼり①：アカリの とうこうが ひろがる → てっぺん → おちる（カウントなし）
    at(A.tx.plat1 - 2.6, "62");
    solo(A.tx.drop1 + .05, "63"); solo(A.tx.drop1 + .75, "64"); free = A.tx.drop1 + 1.7;
    at(A.tx.bot1 + .9, ST ? "g65" : "65");
    grp(tx(ch.x0 + 2), ST ? ST.C : ["70", "71", "72", "73", "74", "75", "76"]);
    grp(tx(cv.x0 + 2), ST ? ST.D : ["80", "81", "82", "83", "84", "85", "88", "89", "86", "87"]);
    // のぼり②（カウントなし）
    solo(A.tx.drop2 + .05, "93"); solo(A.tx.drop2 + .75, "94"); free = A.tx.drop2 + 1.7;
    at(A.tx.bot2 + .9, ST ? "g95" : "95");
    grp(tx(th.x0 + 2), ST ? ST.E : ["100", "101", "102", "103", "104", "105", "106", "107", "108", "109"]);
    // のぼり③：なかなおり → ビッグ・ドロップ（ここだけ「さん・にー・いち」）
    if(!ST) grp(A.tx.ramp3 + .5, ["110", "111", "112", "113", "114", "115"]); at(A.tx.plat3 - 1.5, ST ? "g116" : "116");
    // ここは カウントなし：てっぺんで ちょっと ためて、いっきに おちる
    solo(A.tx.drop3 + .05, "119"); solo(A.tx.drop3 + .6, "120"); free = A.tx.drop3 + 1.8;
    at(A.tx.bot3 + .7, "121"); at(0, "122");
    let t130; if(ST) t130 = grp(tx(fi.x0 + 2), ST.F); else { t130 = at(tx(fi.x0 + 2), "130"); at(0, "132"); at(0, "133"); }
    R && (R.t130 = t130);
    const ph = A.holdStart.photo; R && (R.phoT = ph);
    free = 0; solo(ph + .3, "134"); solo(ph + 4.8, "135"); const flash = ph + 4.8; R && (R.flashT = flash);   // さつえいは しない（おちた しゅんかんの しゃしんを みせる）
    solo(flash + 1.4, "136"); solo(flash + 3.1, "137");
    free = 0; at(A.holdEnd.photo + .4, "138");
    at(tx(XE - 34), "140");
    return E.sort((a, b) => a[0] - b[0]);
}
// ---------- 2b. 20わの おはなし（のるたびに じゅんばんに かわる）----------
//  あたらしい はなしが ひと まわり するまで 出やすい（まだ きいて いない ほう 4ばい）／まえと おなじ はなしは さける。 4わめ ＝ これまでの「アカリと マユミ」
export function pickBirdStory(g){
    if(g && g._splStory) return g._splStory | 0;
    const sv = g && g.sv ? g.sv : {}, seen = typeof sv.splSeen === "string" && sv.splSeen.length === BSTORY_N ? sv.splSeen : "0".repeat(BSTORY_N), last = sv.splLast | 0, pool = [];
    for(let n = 1; n <= BSTORY_N; n++){ if(n === last) continue; if(n !== 4 && !BSTORY[n]) continue; for(let k = 0; k < (seen[n - 1] === "1" ? 1 : 4); k++) pool.push(n); }
    const n = pool[Math.floor(Math.random() * pool.length)] || 4;
    if(g && g.sv){ g.sv.splSeen = seen.slice(0, n - 1) + "1" + seen.slice(n); g.sv.splLast = n; }
    return n;
}
// ゾーンの なまえ：4わめ いがいは アカリ・しょうこ・ぜんこう しゅうかい を はなしに あわせて かえる
function zn(R, k){ const n = R && R.sn, m = n && n !== 4 && BSTORY[n] ? BSTORY[n].names : null; if(m){ if(k === "story") return m.a + "の おうち"; if(k === "cave") return "たねあかしの ほらあな"; if(k === "thorn") return "なぞときの ひろま"; } return NAMES[k]; }
function setNames(n){ for(const k of Object.keys(WHO_OVR)) delete WHO_OVR[k]; const m = n !== 4 && BSTORY[n] ? BSTORY[n].names : null; if(m){ WHO_OVR.manami = m.a; WHO_OVR.mei = m.b; WHO_OVR.pri = m.p; } }
export const scheduleFor = (n) => events({sn: n}).map((e) => ({t: e[0], id: e[1], who: LINES[e[1]][0], dur: LINES[e[1]][2]}));
export const schedule = () => events(null).map((e) => ({t: e[0], id: e[1], who: LINES[e[1]][0], dur: LINES[e[1]][2]}));

// ---------- 3. しゃしん（ポラロイド）：かお 10 × わく 10 ＝ 100パターン ----------
const FACES = [["😆", "🤣"], ["😝", "😜"], ["🥶", "😱"], ["😎", "🤩"], ["😵‍💫", "🤪"], ["😂", "😍"], ["🙃", "🥳"], ["😲", "😆"], ["🤭", "😋"], ["🥴", "😄"]];
const FRAMES = [["#8ae0ff", "💦"], ["#ffe27a", "💬"], ["#ffb0e0", "❤️"], ["#c8ffb0", "🐦"], ["#d8c0ff", "📸"], ["#ffc08a", "🌈"], ["#ffffff", "⭐"], ["#9affd8", "👍"], ["#ff9a9a", "🎉"], ["#f0f0a0", "🐤"]];
const CAPS = ["ずぶぬれ！", "びしょびしょ！", "いいねが いっぱい！", "さいこうの かお", "かみが ぐしゃぐしゃ", "ふたりとも ニコニコ", "はい、ポーズ！ …スプラッシュ！", "めが まんまる", "いい しゃしんだ！", "ずっと ともだち"];
export function pickPhoto(g){ const last = g && g.sv ? (g.sv.splPho | 0) : -1; let id = Math.floor(Math.random() * 100); if(id === last) id = (id + 1 + Math.floor(Math.random() * 98)) % 100; if(g && g.sv) g.sv.splPho = id; return id; }
export const __photo = {pick: pickPhoto, FACES, FRAMES, CAPS};

// ---------- 4. そらの いろ（ゾーンごとに なめらかに かわる）----------
const ENV = {
    day: {fog: [.62, .84, .98], near: 46, far: 190, amb: [.8, .84, .92], light: [.4, .85, .45]},
    snow: {fog: [.86, .93, 1], near: 36, far: 150, amb: [.86, .9, 1], light: [.3, .85, .4]},
    desert: {fog: [1, .88, .62], near: 60, far: 230, amb: [.88, .8, .66], light: [.5, .8, .3]},
    sea: {fog: [.52, .88, .98], near: 60, far: 230, amb: [.74, .84, .94], light: [.3, .9, .4]},
    forest: {fog: [.34, .58, .42], near: 22, far: 110, amb: [.62, .78, .6], light: [.3, .8, .4]},
    cave: {fog: [.06, .04, .12], near: 4, far: 38, amb: [.6, .56, .78], light: [.2, .8, .3]},
    thorn: {fog: [.62, .78, .48], near: 36, far: 150, amb: [.78, .82, .6], light: [.4, .85, .4]},
    sky: {fog: [.56, .8, 1], near: 80, far: 330, amb: [.82, .86, .96], light: [.4, .9, .4]},
    dusk: {fog: [.98, .62, .5], near: 50, far: 220, amb: [.9, .74, .66], light: [.4, .6, .6]},
    night: {fog: [.12, .14, .34], near: 20, far: 120, amb: [.55, .6, .86], light: [.3, .6, .5]},
    hall: {fog: [.96, .9, .78], near: 40, far: 150, amb: [.9, .86, .78], light: [.4, .8, .5]},
    heart: {fog: [.98, .76, .86], near: 40, far: 190, amb: [.95, .84, .9], light: [.4, .8, .5]},      // いいねの トンネル（ももいろの ゆうぐれ）
    mint: {fog: [.74, .96, .9], near: 46, far: 200, amb: [.82, .92, .9], light: [.4, .85, .45]},      // スタンプの ひろば（ミントの そら）
    live: {fog: [.18, .1, .34], near: 22, far: 150, amb: [.6, .56, .88], light: [.3, .6, .5]},        // ほしぞらの ライブかい（むらさきの よぞら）
    gallery: {fog: [1, .9, .72], near: 40, far: 160, amb: [.95, .88, .76], light: [.4, .8, .5]}       // ひかりの フォト ギャラリー（あたたかい きんいろ）
};
function setEnv(R, k, dt){
    const E = ENV[k] || ENV.day, Z = ZONES.spl_cur || (ZONES.spl_cur = JSON.parse(JSON.stringify(ENV.day))), f = dt === null ? 1 : 1 - Math.exp(-dt * 1.3);
    for(const key of ["fog", "amb", "light"]) for(let i = 0; i < 3; i++) Z[key][i] += (E[key][i] - Z[key][i]) * f;
    Z.near += (E.near - Z.near) * f; Z.far += (E.far - Z.far) * f;
}

// ---------- 5. モジュール ----------
const pose = (s, lat) => { const P = path(), c = P.at(s), a = P.at(Math.max(0, s - 1)), b = P.at(s + 1), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), pit = Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2])); return {x: c[0] - Math.cos(yaw) * (lat || 0), y: c[1], z: c[2] + Math.sin(yaw) * (lat || 0), yaw, pit}; };
export const splash = {
    build(K){ ensure(); buildModels(K); const r = buildStage(K); DOLLS = r.DOLLS; },
    init(g, R, a){
        stopVoices(R);
        ensure(); R.t = 0; R.cap = null; R.flags = {}; R.sn = pickBirdStory(g); setNames(R.sn); R.ev = events(R); R.evi = 0; preloadVoices(Object.keys(LINES).filter((k) => !/^s\d\d_/.test(k)).concat(R.ev.map((e) => e[1]).filter((k) => /^s\d\d_/.test(k))).map((k) => "spl_" + k)); R.pho = pickPhoto(g); R.fin = 0; R.finT = 0; R.sec = ""; R.wet = 0; R.shake = 0; R.kind = {}; R.liftT = 0; R.skipReq = false; R.vNow = 0; R.xNow = X_BOAT0; R.maxV = 0; R.splashAt = [];
        R.A.env = "spl_cur"; R.A.music = "splash"; g.lookYaw = 0; g.lookPitch = 0; setEnv(R, "day", null);
        bodyOn("splash", true); const r = root(); clearRoot();
        R.h = {top: el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(12px,2.6vw,17px)"), hint: el("div", "xh xhint", "", "left:10px;bottom:max(9%,46px);font-size:clamp(11px,2.4vw,14px)"),
            skip: el("div", "xbtn xsk", "⏩ つぎへ（🎫" + (g.unlimited() ? "むりょう" : "1000") + "）", "right:12px;top:136px;width:auto;padding:6px 14px;font-size:clamp(13px,2.8vw,17px);height:auto")};
        { const tk = () => { if(!R.skipReq && g.useTicket(() => !R.fin && nextScene(R.t) > R.t && !(R.t >= ensure().A.holdStart.photo - .6 && R.t < ensure().A.holdEnd.photo + .6))) R.skipReq = true; }; R.h.skip.addEventListener("click", tk); R.h.skip.addEventListener("touchstart", (e) => { tk(); e.preventDefault(); }, {passive: false}); }
        R.h.fol = el("div", "xh xtop xfol", "", "left:10px;top:138px;font-size:clamp(12px,2.6vw,17px)");
        R.h.like = el("div", "xbtn xlk", "❤ いいね！", "right:12px;top:182px;width:auto;padding:6px 14px;font-size:clamp(13px,2.8vw,17px);height:auto;background:rgba(255,80,130,.82)");
        R.likes = 0; R.likeT = -9; R.hearts = []; R.fol = 0;
        { const lk = () => doLike(g, R); R.h.like.addEventListener("click", lk); R.h.like.addEventListener("touchstart", (e) => { lk(); e.preventDefault(); }, {passive: false}); }
        for(const k of ["top", "fol", "hint", "skip", "like"]) r.appendChild(R.h[k]);
        if(!document.getElementById("splheart-css")){ const st = document.createElement("style"); st.id = "splheart-css"; st.textContent = "@keyframes splheart{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx,0),-56vh) scale(1.4);opacity:0}}"; document.head.appendChild(st); }
        { const w = document.createElement("div"); w.style.cssText = "position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;opacity:0;z-index:3;background:radial-gradient(circle at 12% 18%,rgba(190,235,255,.55) 0 3%,transparent 3.4%),radial-gradient(circle at 78% 24%,rgba(190,235,255,.5) 0 4%,transparent 4.4%),radial-gradient(circle at 34% 62%,rgba(190,235,255,.5) 0 2.6%,transparent 3%),radial-gradient(circle at 88% 70%,rgba(190,235,255,.55) 0 3.6%,transparent 4%),radial-gradient(circle at 56% 40%,rgba(190,235,255,.4) 0 2.2%,transparent 2.6%),radial-gradient(circle at 20% 84%,rgba(190,235,255,.5) 0 3%,transparent 3.4%),linear-gradient(rgba(120,190,240,.18),rgba(120,190,240,.05))"; r.appendChild(w); R.h.wet = w; }
        dropInit(r, R); R.slA = 0; R.bpm = 72;
        { const ph = document.createElement("div"); ph.className = "splpho"; ph.style.cssText = "position:absolute;left:3%;top:calc(94px + 44px);width:min(42vw,240px);padding:8px 8px 6px;background:#fff;border-radius:6px;box-shadow:0 8px 26px rgba(0,0,0,.55);opacity:0;display:none;pointer-events:none;z-index:5;text-align:center"; r.appendChild(ph); R.h.photo = ph; R.phoShown = false; }
        g.ui.toast("🐦 バードスプラッシュ  チャットの せかいを めぐる 7ふん45びょうの ものがたり（おちるのは 3かい！）", 4200);
    },
    update(g, R, dt, inp){
        const Z = ensure(), t = R.t, T = g.t;
        // ---- スキップ（つぎの ばめんの はじまりへ）----
        if((inp.act || inp.act2) && !R.fin) doLike(g, R);   // E / Space / Enter / A ボタン：いいね！（ハートを おくる）
        if(R.skipReq && t >= Z.A.holdStart.photo - .6 && t < Z.A.holdEnd.photo + .6) R.skipReq = false;   // しゃしんの ばめんは とばさない
        if(R.skipReq && !R.fin){ R.skipReq = false; const nx = nextScene(t); if(nx > t){ stopVoices(R); R.t = nx; while(R.evi < R.ev.length && R.ev[R.evi][0] < R.t - .01) R.evi++; } return; }
        const q = simAt(t); R.sNow = q.s; R.vNow = q.v; R.xNow = xOfS(q.s); R.maxV = Math.max(R.maxV, q.v);
        // ---- 声 ----
        while(R.evi < R.ev.length && R.ev[R.evi][0] <= t){ const e = R.ev[R.evi++]; if(t - e[0] < 3.2) say(g, R, e[1]); }
        // ---- ばめんの なまえ ----
        const sc = secAt(R.xNow); if(sc.k !== R.sec){ R.sec = sc.k; if(t > 1) g.ui.toast("💦 " + zn(R, sc.k), 2400); }
        setEnv(R, lookAt(R.xNow), dt);
        // ---- こうか（おと・ゆれ・みず）----
        const A = Z.A;
        for(const n of [1, 2, 3]){
            const once = (k, at, fn) => { const key = k + n; if(!R.flags[key] && t >= at){ R.flags[key] = 1; if(t - at < 2.5) fn(); else if(k === "bot") R.splashAt.push({t: at, n, quiet: 1}); } };
            once("ramp", A.tx["ramp" + n], () => g.sfx("clack")); once("top", A.tx["plat" + n], () => { g.sfx("clack"); });
            once("drop", A.tx["drop" + n], () => { g.sfx("drop"); R.shake = .5; fxFlash(.06, "#e4f2ff"); fxBoom(n === 3 ? "ビッグ・ドロップ！" : "ドロップ！", 1.0); });
            if(n === 3) once("solved", A.tx.bot3 + 3.3, () => { g.sfx("cheer"); fxFlash(.08, "#ffeeb0"); fxBoom("🎉 事件解決！", 2.6); burstHearts(R, 24); confetti(R, ["🎉","🎊","✨","💖","⭐","🏆"], 56); });
            if(n === 3) once("shot", A.tx.drop3 + .75, () => { const kmh = Math.round(A.vmax["d3"] * 3.6), p = R.pho | 0; R.fallShot = {kmh}; g.sfx("shutter"); dropPhoto(R, {title: "ビッグ・ドロップ ショット！", sub: kmh + " km/h", faces: FACES[p % 10], bg: FRAMES[(p / 10 | 0) % 10][0], hold: 5200, soft: true, flashFn: fxFlash}); });
            once("bot", A.tx["bot" + n], () => { g.sfx("splash"); R.shake = 1; R.wet = 1; R.splashAt.push({t, n}); if(n !== 2) burstHearts(R, 16); fxFlash(.1, "#cfe8ff"); waveWall(R, undefined, true); confetti(R, ["💦","💧","🫧","✨"], n === 3 ? 34 : 22, "burst"); fxBoom(Math.round(A.vmax["d" + n] * 3.6) + " km/h！ " + (n === 3 ? "ばっしゃーん！" : "ざっぱーん！"), 1.6); });
        }
        { const Za = Z.A, inR = inRamp(R.xNow), inD = inDrop(R.xNow), top3 = t >= Za.holdStart.top3 - .2 && t < Za.tx.drop3; let prog = 0;
          for(const n of DROPS){ const f = LF[n]; if(R.xNow >= f.xl0 && R.xNow < f.xd0) prog = clamp((R.xNow - f.xl0) / (f.xl1 - f.xl0), 0, 1); }
          const tgt = inD ? 178 : top3 ? 168 : inR ? 98 + 62 * prog * prog : (R.fin ? 78 : 76), kk = inD ? .8 : top3 ? .9 : inR ? .15 + .55 * prog : (R.bpm > 90 ? .2 : 0);
          R.bpm += (tgt - R.bpm) * Math.min(1, dt * (tgt > R.bpm ? 2.4 : .8));
          heartbeat(R, dt, R.bpm, kk, () => { if(R.bpm > 92) g.sfx("heart"); });
          R.bpmShow = Math.round(R.bpm);
        }
        { const A2 = Z.A; if(!R.flags.fp && t >= A2.holdStart.photo + 1.0 && t < A2.holdEnd.photo){ R.flags.fp = 1; showPhoto(g, R); }
          if(R.phoShown && t >= A2.holdEnd.photo - .2){ R.phoShown = false; const ph = R.h.photo; ph.style.transition = "opacity .4s"; ph.style.opacity = "0"; } }
        { const inD = inDrop(R.xNow), tg = inD ? clamp(R.vNow / 11, .45, 1) : 0; R.slA += (tg - R.slA) * Math.min(1, dt * (inD ? 9 : 4)); speedLines(R, R.slA); }
        if(inRampNow(R.xNow) && t - R.liftT > 1.15){ R.liftT = t; g.sfx("climb"); }
        R.shake = Math.max(0, R.shake - dt * .8); R.wet = Math.max(0, R.wet - dt * .06);
        if(g.hooks && g.hooks.ride) g.hooks.ride({v: clamp(q.v / 18, 0, 1), music: clamp(q.v / 18, 0, 1)});
        // ---- ゴール ----
        if(t >= Z.total - .2 && !R.fin){ R.fin = 1; R.finT = t; { const bonus = Math.min(30, Math.floor(R.likes / 5)); g.sv.coins += 20 + bonus; g.ui.toast("🎉 ゴール！ ごらんいただき ありがとう！ +" + (20 + bonus) + "コイン　❤ " + R.likes + "こ", 4600); } g.sfx("gold"); }
        if(R.fin && t - R.finT > 2.0) g.endRide(true, true);
        // ---- がめん ----
        const h = R.h, set = (e, v) => { if(e._v !== v){ e._v = v; e.innerHTML = v; } };
        R.fol = Math.round(followers(R, t) + R.likes * 3);
        if(R.fol >= 10000 && !R.flags.k10){ R.flags.k10 = 1; g.sfx("cheer"); g.ui.toast("🎉 フォロワー 1まんにん とっぱ！", 3200); }
        set(h.top, "<span class='xpill'>🐦 " + zn(R, sc.k) + "　<b>" + Math.round(R.vNow * 3.6) + "</b> km/h</span>");
        set(h.fol, "<span class='xpill'>👥 フォロワー <b>" + R.fol.toLocaleString("en-US") + "</b>　❤ " + R.likes + "　💓 " + (R.bpmShow || 72) + "</span>");
        set(h.hint, "<span class='xpill'>" + lookTip().replace(/^　/, "") + (lookTip() ? "　" : "") + "A／タップ：❤いいね　⏩：つぎの ばめんへ</span>");
        h.like.style.display = R.fin ? "none" : ""; h.skip.style.display = (R.fin || nextScene(t) <= t || (t >= Z.A.holdStart.photo - .6 && t < Z.A.holdEnd.photo + .6)) ? "none" : "";   // ゴール・しゃしんの ばめんは とばせない
        h.wet.style.opacity = String(clamp(R.wet * 1.1, 0, .85));
        capShow(R, g);
    },
    camera(g, R){
        const Z = ensure(), q = R.sNow !== undefined ? {s: R.sNow, v: R.vNow} : simAt(R.t), P = path(), c = P.at(q.s), a = P.at(q.s + 2.4), b = P.at(q.s + 7), z = P.at(Math.max(0, q.s - 1.2));
        const yaw = Math.atan2(a[0] - z[0], a[2] - z[2]), T = g.t;
        let pit = Math.atan2(b[1] - c[1], Math.hypot(b[0] - c[0], b[2] - c[2])) * .86; if(inHillTop(xOfS(q.s))) pit = Math.max(pit, 0);
        const sh = R.shake || 0, v = q.v;
        const bob = Math.sin(T * 1.7) * .035 + Math.sin(T * 2.9) * .015, rock = Math.sin(T * 1.3) * .012 + (v > 9 ? Math.sin(T * 33) * .006 * (v / 20) : 0);
        const jx = sh * (Math.random() - .5) * .5, jy = sh * (Math.random() - .5) * .4;
        return {eye: [c[0] + jx * .3, c[1] + 1.28 + bob + jy * .3, c[2] + jx * .3], yaw: yaw + g.lookYaw, pitch: pit - .05 + g.lookPitch + sh * Math.sin(T * 38) * .03, fov: 72 + clamp(v / 20, 0, 1) * 13 + sh * 5 + (R.slA || 0) * 16, roll: rock + sh * .05 * Math.sin(T * 27) + (R.slA || 0) * .035 * Math.sin(T * 11)};
    },
    dyn(g, R, D){
        const Z = ensure(), T = g.t, t = R.t, q = R.sNow !== undefined ? {s: R.sNow, v: R.vNow} : simAt(t), xB = xOfS(q.s), cam = splash.camera(g, R).eye;
        // ---- ボート と ヒロ・ユウ ----
        let boatT = null;   // ボートの いちと かたむき（ピヨを あたまに ぴったり のせるのに つかう）
        { const p = pose(q.s + 1.25, 0), pit = inHillTop(xB) ? Math.max(p.pit, 0) : p.pit, bob = Math.sin(T * 1.7) * .02;
          D.push({m: "sp_log", x: p.x, y: p.y - .04 + bob, z: p.z, yaw: p.yaw, rx: -pit});
          boatT = {x: p.x, y: p.y - .04 + bob, z: p.z, yaw: p.yaw, pit};
          const f = [Math.sin(p.yaw) * Math.cos(pit), Math.sin(pit), Math.cos(p.yaw) * Math.cos(pit)], hap = R.flashT !== undefined && t > R.flashT && t < R.flashT + 9;
          for(const [m, lat, ph] of [["ch_boy", .5, 0], ["ch_girl", -.5, 1.7]]){
              const sx = p.x - Math.cos(p.yaw) * lat + f[0] * .35, sz = p.z + Math.sin(p.yaw) * lat + f[2] * .35, sy = p.y + .22 + f[1] * .35 + (hap ? Math.abs(Math.sin(T * 8 + ph)) * .12 : Math.sin(T * 2 + ph) * .01);
              D.push({m, x: sx, y: sy, z: sz, yaw: p.yaw + (hap ? Math.sin(T * 6 + ph) * .5 : (q.v > 9 ? 0 : Math.sin(T * 1.1 + ph) * .12)), rx: -pit, sx: .66, sy: .66, sz: .66}); } }
        // ---- ほかの おきゃくさんの ボート（まち時間 5ふん いじょう。30m まえ・60m まえ…）----
        aheadDyn(g, R, D, (off) => { const P0 = path(); if(q.s + off > (P0.total || 1e9) - 3 || q.s + off < 2) return null; const p2 = pose(q.s + off + 1.25, 0); return {x: p2.x, y: p2.y, z: p2.z, yaw: p2.yaw, pit: p2.pit}; }, {model: "sp_log", up: -.04});
        // ---- ピヨ（ボートの あたまに のって ガイド）----
        { const PIYO_F = 1.5, PIYO_U = .26;   // ピヨは ボートの ゆかの いちばん まえ（まえの てすりの てまえ）に ちょこんと。先頭の とりの あたまに うまらず、ちへいせんの うえに つきでない たかさ
          const sp = R.cap && R.cap.who === "piyo" && T < R.cap.until, bt = boatT;   // ひよこは とばない：ボートの あたまの くぼみに ちょこんと すわって（たかさ 1.32→1.0。みきれない ていど）、ゆれは ボートと いっしょ
          const f = [Math.sin(bt.yaw) * Math.cos(bt.pit), Math.sin(bt.pit), Math.cos(bt.yaw) * Math.cos(bt.pit)], u = [-Math.sin(bt.yaw) * Math.sin(bt.pit), Math.cos(bt.pit), -Math.cos(bt.yaw) * Math.sin(bt.pit)];
          D.push({m: "sp_piyo", x: bt.x + f[0] * PIYO_F + u[0] * PIYO_U, y: bt.y + f[1] * PIYO_F + u[1] * PIYO_U, z: bt.z + f[2] * PIYO_F + u[2] * PIYO_U, yaw: bt.yaw + (sp ? Math.sin(T * 5) * .35 : Math.sin(T * 1.2) * .15), rx: -bt.pit, sx: .5, sy: .5 * (sp ? 1 + Math.abs(Math.sin(T * 9)) * .06 : 1), sz: .5}); }
        // ---- にんぎょうたち ----
        const bx = cam[0], bz = cam[2];
        for(const d of DOLLS){
            if(Math.abs(d.x - xB) > 64) continue;
            let x = d.wx, y = d.y, yaw = d.yaw, face = true, sc = d.sc; const ph = d.ph;
            switch(d.an){
                case "bob": y += Math.abs(Math.sin(T * 2.2 + ph)) * .18; break;
                case "hop": y += Math.max(0, Math.sin(T * 3.4 + ph)) * .6; break;
                case "wave": y += Math.abs(Math.sin(T * 5 + ph)) * .1; yaw += 0; break;
                case "dance": y += Math.abs(Math.sin(T * 4 + ph)) * .22; break;
                case "slide": x += Math.sin(T * .7 + ph) * 3.2; y += .02; face = false; yaw = Math.PI / 2 * (Math.cos(T * .7 + ph) > 0 ? 1 : -1); break;
                case "jump": { const u = (T * .5 + ph / TAU) % 1; if(u < .5){ y = d.y + Math.sin(u * 2 * Math.PI / 2 * 2) * 3.2 + .0; } else y = -3; face = false; yaw = d.yaw; break; }
                default: break;
            }
            if(face){ const to = Math.atan2(bx - x, bz - d.wz); yaw = to + (d.an === "wave" || d.an === "dance" ? Math.sin(T * 6 + ph) * .3 : Math.sin(T * 1.4 + ph) * .1); }
            D.push({m: d.m, x, y, z: d.wz, yaw, sx: sc, sy: sc, sz: sc});
        }
        // ---- おはなしの なかま（アカリ・マユミ・こうちょうせんせい）----
        story(g, R, D, xB, T, t, cam);
        // ---- ゆき・みずしぶき・はなび ----
        particles(g, R, D, xB, T, t, cam);
    },
    hud(R){ return zn(R, R.sec) || "バードスプラッシュ"; },
    end(g, R, ok){ setNames(4); stopVoices(R); capHide(); clearRoot(); bodyOn("splash", false); }
};
function inRampNow(x){ return inRamp(x) && x < LF[3].xd0; }
function nextScene(t){ const Z = ensure(), A = Z.A, L = Object.values(Z.secT).concat([A.tx.drop1, A.tx.drop2, A.tx.drop3, A.holdStart.photo, Z.total - 20]).filter((v) => v > t + 1).sort((a, b) => a - b); return L.length ? L[0] : t; }
function say(g, R, id){ const L = LINES[id]; if(!L) return; speak(g, R, "spl_" + id, L[0], L[1], L[2], false, {keep: true, pri: (id === "63" || id === "64" || id === "93" || id === "94" || id === "119" || id === "120") ? 1 : 0}); }

function showPhoto(g, R){
    const f = FACES[R.pho % 10], fr = FRAMES[(R.pho / 10 | 0) % 10], ph = R.h.photo, F = R.fallShot || {kmh: Math.round((ensure().A.vmax.d3 || 0) * 3.6)};   // おちた しゅんかんに とれた しゃしん
    ph.style.background = "#fff"; ph.innerHTML = "<div style='background:" + fr[0] + ";border-radius:4px;padding:10px 4px 6px;position:relative'><div style='position:absolute;left:4px;top:2px;font-size:clamp(12px,min(3.4vw,4vh),22px)'>" + fr[1] + "</div><div style='position:absolute;right:4px;top:2px;font-size:clamp(12px,min(3.4vw,4vh),22px)'>" + fr[1] + "</div><div style='font-size:clamp(28px,min(10vw,11vh),64px);line-height:1.1;white-space:nowrap'>" + f[0] + f[1] + "</div><div style='font-size:clamp(9px,min(2.4vw,3vh),13px);color:#345;margin-top:2px'>ヒロ　ユウ</div></div><div style='font-size:clamp(11px,min(2.8vw,3.4vh),15px);color:#333;font-weight:800;padding-top:5px'>📸 おちた しゅんかんの しゃしん</div><div style='font-weight:800;color:#c0392b;font-size:clamp(10px,2.6vw,13px)'>" + F.kmh + " km/h！</div>";
    ph.style.display = ""; ph.style.transition = "none"; ph.style.opacity = "0"; ph.style.transform = "translateY(-24px) rotate(-5deg)";
    requestAnimationFrame(() => { ph.style.transition = "opacity .5s, transform .7s cubic-bezier(.2,1.4,.4,1)"; ph.style.opacity = "1"; ph.style.transform = "rotate(-3deg)"; }); R.phoShown = true; R.flags.photoShown = 1;
}
// ---------- おはなしの なかま（アカリ・マユミ・こうちょうせんせい・フォロワーの とう・ルーペ）----------
function story(g, R, D, xB, T, t, cam){
    const Zs = ensure().A, st = sec("story"), cv = sec("cave"), th = sec("thorn"), fi = sec("fin"), ds = sec("desert"), ch = sec("chase"), L1 = LF[1];
    const face = (p) => Math.atan2(cam[0] - p.x, cam[2] - p.z);
    const put = (m, x, lat, y, yawMode, sc, extra) => { const p = posAt(x, lat), yaw = yawMode === "boat" ? face(p) : yawMode === "path" ? p.yaw : yawMode; D.push(Object.assign({m, x: p.x, y, z: p.z, yaw, sx: sc, sy: sc, sz: sc}, extra || {})); };
    const who = R.cap && R.cap.who && T < R.cap.until ? R.cap.who : "";   // いま はなして いる ひと
    const talk = (w) => who === w ? Math.abs(Math.sin(T * 9)) * .14 : 0;
    // フォロワーの とう（ぐんぐん のびる）
    for(const [x, lat, h] of [[ds.x0 + 8, 6.6, 7], [ds.x0 + 18, -7.4, 10.5], [ds.x0 + 28, 7.2, 14]]){ if(xB > x - 40 && xB < x + 30){ const gr = ease(clamp((xB - (x - 30)) / 36, 0, 1)); put("sp_tower", x, lat, 0, "boat", 1, {sy: Math.max(.05, h * gr)}); put("sp_heartG", x, lat, h * gr + .1, "boat", 1.2 + .15 * Math.sin(T * 3)); } }
    if(xB > st.x0 - 10 && xB < L1.xl0){ put("sp_tower", st.x0 + 9, 6.6, 0, "boat", 1, {sy: 1.1}); put("sp_heartP", st.x0 + 9, 6.6, 1.2 + Math.sin(T * 2) * .08, "boat", .7); }
    // アカリ：おうちの まえ（てを ふる）→ よるの まちで ついて くる（たすけて！）
    if(xB > st.x0 - 8 && xB < L1.xl0 + 4) put("sp_mana", st.x0 + 17.4, 8.0, Math.abs(Math.sin(T * 3)) * .08 + talk("manami"), "boat", 1.25);
    if(xB > ch.x0 - 4 && xB < ch.x1 - 10) put("sp_mana", Math.max(ch.x0 + 9, xB + 5.5), 6.0, Math.abs(Math.sin(T * 2.4)) * .05 + talk("manami"), "boat", 1.25);
    // マユミ：ほらあなで まって いる → ついて くる
    if(xB > cv.x0 + 2 && xB < cv.x1 - 2){ put("sp_mei", Math.max(cv.x0 + 18, xB + 4.5), 5.6, Math.abs(Math.sin(T * 2.2)) * .05 + talk("mei"), "boat", 1.25);
        if(xB > cv.x0 + 24){ const lg = ease(clamp((xB - (cv.x0 + 24)) / 6, 0, 1)); put("sp_lens", xB + 9, -4.6, 1.6 + Math.sin(T * 1.6) * .25, T * .6, 1.2 * lg); } }
    // ぜんこう しゅうかい：ステージに こうちょうせんせい・アカリ・マユミ
    if(xB > th.x0 - 10 && xB < th.x1 + 12){ const sx = th.x0 + (th.x1 - th.x0) * .52, sy = 1.18;
        put("sp_pri", sx - 2.6, 10.4, sy + talk("pri"), "boat", 1.4);
        put("sp_mana", sx + 1.8, 10.4, sy + talk("manami"), "boat", 1.3); put("sp_mei", sx + 3.8, 10.4, sy + talk("mei"), "boat", 1.3); }
    // なかよしの おまつり：ステージで ダンス ＋ フォロワー 10000 の とう
    if(xB >= fi.x0 - 6 && xB < fi.x1 + 10){ const sx = fi.x0 + 12, sy = 1.15 + Math.abs(Math.sin(T * 4)) * .3;
        put("sp_mana", sx - 1.8, 11.5, sy, "boat", 1.3); put("sp_mei", sx + 1.8, 11.5, 1.15 + Math.abs(Math.sin(T * 4.4 + 1)) * .3, "boat", 1.3); put("sp_piyo", sx, 11.5, 1.15, "boat", 1.1, {sy: 1.1 * (1 + Math.abs(Math.sin(T * 5)) * .1)}); put("sp_pri", sx + 4.4, 11.5, 1.15 + Math.abs(Math.sin(T * 3.6 + 2)) * .22, "boat", 1.35);
        const gr = ease(clamp((t - (R.t130 || 0) + 2) / 10, 0, 1));
        for(let i = 0; i < 5; i++){ const h = (5 + i * 2.2) * gr; put("sp_tower", fi.x0 + 20 + i * 3.4, -11.2, 0, "boat", 1, {sy: Math.max(.05, h)}); put(i === 4 ? "sp_heartG" : "sp_heartP", fi.x0 + 20 + i * 3.4, -11.2, h + .1, "boat", 1.1 + .12 * Math.sin(T * 3 + i)); } }
}
export function followers(R, t){
    const Z = ensure(), A = Z.A, S = Z.secT, t130 = R && R.t130 !== undefined ? R.t130 : S.fin + 6;
    const K = [[0, 0], [S.meadow, 12], [S.snow, 140], [S.desert, 420], [S.sea, 1100], [S.story, 1500], [A.tx.drop1, 1700], [A.tx.bot1 + 1.2, 3900], [S.thorn, 4300], [A.tx.drop3, 4600], [A.tx.bot3 + 1.2, 8200], [t130, 9400], [t130 + 5.2, 10050], [t130 + 16, 10900], [Z.total, 12800]];
    for(let i = 1; i < K.length; i++) if(K[i][0] < K[i - 1][0] + .01) K[i][0] = K[i - 1][0] + .01;
    if(t <= K[0][0]) return K[0][1];
    for(let i = 1; i < K.length; i++) if(t <= K[i][0]){ const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * ease(u); }
    return K[K.length - 1][1];
}
// ❤ いいね：がめんの したから ハートが ふわっと のぼる
function heartPop(R, n){
    const r = root(); if(!r) return;
    for(let i = 0; i < n && R.hearts.length < 28; i++){
        const e = document.createElement("div"); e.textContent = ["❤️", "💖", "💗", "💕", "💝"][(Math.random() * 5) | 0];
        e.style.cssText = "position:absolute;left:" + (22 + Math.random() * 56) + "%;bottom:14%;font-size:" + (22 + Math.random() * 24) + "px;pointer-events:none;z-index:4;--dx:" + (Math.random() * 120 - 60) + "px;animation:splheart " + (1.3 + Math.random() * .9) + "s ease-out forwards";
        r.appendChild(e); R.hearts.push(e); setTimeout(() => { try{ e.remove(); }catch(_e){} R.hearts = R.hearts.filter((h) => h !== e); }, 2400);
    }
}
function burstHearts(R, n){ heartPop(R, n); }
function doLike(g, R){ if(R.fin || !R.h) return; const T = g.t; if(T - R.likeT < .09) return; R.likeT = T; R.likes++; g.sfx("pop"); heartPop(R, 1); }
function secStartOf(k){ return ensure().secT[k] || 0; }

// ---------- つぶつぶ（ゆき・みずしぶき・はなび・あわ）----------
function particles(g, R, D, xB, T, t, cam){
    const Z = ensure(), A = Z.A, k = secAt(xB).k;
    // ゆき（ゆきぐにの あいだ）
    if(k === "snow"){ for(let i = 0; i < 46; i++){ const u = (T * (.08 + (i % 5) * .012) + i * .137) % 1, a = i * 2.399; D.push({s: "glow", x: cam[0] + Math.cos(a) * (3 + (i % 9) * 1.6) + Math.sin(T * .8 + i) * .6, y: cam[1] + 6 - u * 9, z: cam[2] + Math.sin(a) * (3 + (i % 7) * 1.7), w: .16, h: .16, c: [1, 1, 1], a: .8 * Math.sin(u * Math.PI)}); } }
    // はなびら・ほし（もり・うみ・むらで ふわふわ）
    if(k === "meadow" || k === "story" || k === "sea" || k === "fin"){ for(let i = 0; i < 18; i++){ const u = (T * .06 + i * .171) % 1, a = i * 2.1; D.push({s: "glow", x: cam[0] + Math.cos(a) * (4 + (i % 6) * 2.2), y: cam[1] - 1 + Math.sin(u * 6.28 + i) * .8 + u * 2, z: cam[2] + Math.sin(a) * (4 + (i % 5) * 2.4), w: .2, h: .2, c: k === "sea" ? [.7, .95, 1] : [1, .78, .86], a: .55 * Math.sin(u * Math.PI)}); } }
    // あたらしい エリア：ハートが のぼる／スタンプの ひかり／ライブの ほし／フォトの きらきら
    if(k === "lift4"){ for(let i = 0; i < 20; i++){ const u = (T * (.07 + (i % 4) * .01) + i * .157) % 1, a = i * 2.399; D.push({s: "glow", x: cam[0] + Math.cos(a) * (3 + (i % 7) * 1.7), y: cam[1] - 1.2 + u * 9, z: cam[2] + Math.sin(a) * (3 + (i % 7) * 1.7), w: .5 + (i % 3) * .2, h: .5 + (i % 3) * .2, c: i % 2 ? [1, .45, .65] : [1, .75, .85], a: .85 * Math.sin(u * 3.14)}); } }
    if(k === "lift5"){ for(let i = 0; i < 18; i++){ const u = (T * .08 + i * .171) % 1, a = i * 2.1, cc = [[1, .5, .7], [.4, .8, 1], [1, .85, .3], [.5, 1, .7], [.8, .6, 1]][i % 5]; D.push({s: "star", x: cam[0] + Math.cos(a) * (3 + (i % 6) * 2.0), y: cam[1] + 5 - u * 7, z: cam[2] + Math.sin(a) * (3 + (i % 6) * 2.0), w: .45, h: .45, c: cc, a: .9 * Math.sin(u * 3.14)}); } }
    if(k === "lift6"){ for(let i = 0; i < 26; i++){ const tw = .5 + .5 * Math.sin(T * (1.4 + (i % 5) * .5) + i * 1.7), a = i * 2.399, cc = [[1, .4, .6], [.4, .8, 1], [.5, 1, .7], [1, .85, .3], [.8, .6, 1]][i % 5]; D.push({s: "star", x: cam[0] + Math.cos(a) * (4 + (i % 8) * 1.8), y: cam[1] + 2 + (i % 7) * 1.4, z: cam[2] + Math.sin(a) * (4 + (i % 8) * 1.8), w: .35 + tw * .3, h: .35 + tw * .3, c: cc, a: .5 + tw * .5}); } }
    if(k === "lift7"){ for(let i = 0; i < 16; i++){ const u = (T * .06 + i * .213) % 1, a = i * 2.2; D.push({s: "star", x: cam[0] + Math.cos(a) * (3 + (i % 6) * 2.0), y: cam[1] + 4 - u * 5, z: cam[2] + Math.sin(a) * (3 + (i % 6) * 2.0), w: .4, h: .4, c: [1, .92, .6], a: .8 * Math.sin(u * 3.14)}); } }
    // みずしぶき（おちて ぶつかった とき）
    for(const e of R.splashAt){ const τ = t - e.t; if(τ < 0 || τ > 3.2) continue; const f = LF[e.n], p = posAt(f.xd1 + 1.5, 0), pw = (f.up > 15) ? 1.5 : 1;
        for(let i = 0; i < 44; i++){ const ang = i * 2.399, sp = (2.6 + (i % 7) * .9) * pw, vx = Math.cos(ang) * sp * .7, vz = Math.sin(ang) * sp, vy = (4.4 + (i % 5) * 1.5) * pw; const x = p.x + vx * τ, z = p.z + vz * τ, y = BASE + vy * τ - 5 * τ * τ; if(y < BASE - .05) continue; D.push({s: "glow", x, y, z, w: .3 + (i % 3) * .08, h: .3 + (i % 3) * .08, c: [.78, .94, 1], a: clamp(1 - τ / 3.2, 0, 1) * .8}); } }
    // はなび（おまつりの むら ＋ しゃしん のとき）
    const fi = sec("fin"), ph = A.holdStart.photo;
    if(xB > fi.x0 - 4 || (t > ph - 3 && t < ph + 18)){ for(let b = 0; b < 4; b++){ const cyc = 3.4, u = ((T + b * 0.86) % cyc) / cyc, bi = Math.floor((T + b * .86) / cyc), r = ease(u) * 9, ox = Math.sin(bi * 7.3 + b * 2.1) * 14, oz = Math.cos(bi * 3.7 + b) * 10, cc = [[1, .5, .6], [1, .9, .4], [.5, .9, 1], [.7, 1, .6]][(bi + b) % 4];
        for(let i = 0; i < 16; i++){ const a = i / 16 * TAU; D.push({s: "star", x: cam[0] + 26 + ox + Math.cos(a) * r * .3, y: 16 + r * Math.sin(a) - u * u * 5 + b, z: cam[2] + oz + Math.sin(a * 1) * 0 + Math.cos(a) * r * .0 + Math.sin(a) * r * .0, w: .6, h: .6, c: cc, a: (1 - u) * .9}); } } }
}
export const __sim = () => ensure();
export const __events = () => events(null);
export const __dolls = () => DOLLS;
