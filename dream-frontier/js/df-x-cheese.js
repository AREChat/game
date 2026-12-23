// ===== チーズいせきの ドタバタ・ジープ（ならんで → のって → ぐるぐる 大ぼうけん）=====
//  ライバルだけど とても なかよしの 男の子「ガク」と 女の子「ミミ」の ジープに ご とうじょう！
//  いたずら ねこ「モフゾー」と ちゃっかり ねずみ「チュッピ」の ドタバタ おいかけっこの なかを ぬけて、おたからの チーズを めざそう。
//  ① キューライン（6ふん）：ならぶ へやを すこしずつ すすむ。BGM は 曲の 0:00〜6:00。  ② ライド（5ふん17びょう）：BGM は 曲の 6:00〜さいごまで。
//  E：（ならんでいる とき）みんなで かんせい！／（のって いる とき）← → か A D か スティックで ハンドルを じゆうに まわす（→ みぎまわり・← ひだりまわり）。 虫は ぜったい でてきません。キャラは ぜんぶ オリジナル。
import {TAU, clamp, lerp, ease, wrapPi, root, clearRoot, el, bodyOn, lookTip, TICKET_COST, yen} from "./df-xlib.js";
import {makePath} from "./df-path.js";
import {Snd} from "./audio.js";
import {LINES} from "./df-x-cheese-lines.js";
import {beatFx} from "./df-x-cheese-beat.js";
import {aheadDynTimed, behindDynTimed, aheadCount, behindCount, AHEAD_DT} from "./df-ahead.js";
import {waitMinutes, started, record, fmtWait} from "./df-wait.js";
import {spriteReady, spriteImage, SPRITE_H} from "./df-sprites.js";
import {SX, SZ, HALL, OUTQ, SCN, FIN, SIGN, queuePts, stationPt, RAIL_SKIP, buildModels, buildStage, buildPark, splitRooms, roomVisibility, layoutRooms, ORDER, ROOM_LAYERS} from "./df-x-cheese-art.js";
import {STAGE_LAYERS} from "./df-stages.js";
import {buildExit, xitPose, xitDyn, xitFx, XIT_END} from "./df-x-cheese-exit.js";
import {plusState, plusEvents, plusFx, plusGags, P7, P8, P9, P10, doorTilt, doorBump, DOOR_G} from "./df-x-cheese-plus.js";
import {LG} from "./df-x-cheese-plusart.js";
import {ZONES} from "./df-data.js";
import {vestDyn, VEST} from "./df-x-vest.js";
import {THEMES as QTH} from "./df-qthemes.js";
import {kitState, kitEvents, kitFx, kitGags, makeLinks, setLinks, exitBack, exitPsi} from "./df-x-cheese-kits.js";
import {propReady} from "./df-props.js";
import {dropInit, speedLines, confetti, dropPhoto, dropReset} from "./df-x-dropfx.js";
import {speak, stopVoices, voiceTick, preloadVoices, voiceState} from "./df-voice.js";
import {moodTick, pickRide, isNorm, variName, variKick, variFx, variDyn, VLINES, GIM, NR} from "./df-x-cheese-vari.js";
import {chSeason, seasonBuild, seasonInit, seasonDyn, seasonFx, SEA} from "./df-x-cheese-season.js";
import {TL, plan, at as chaosAt, fire as chaosFire, shout, CHEESE_SHOUT} from "./df-x-thrill.js";
import {impactFx} from "./df-x-impactfx.js";

export const QT = 360, BT = 7, RT = BT + SCN[0].dr + NR * 30 + 2 * 30 + SCN[FIN].dr, TOT = QT + RT;   // キュー・のりこみ・ライドの ながさ（びょう）。BGM の ながさに あわせている
export const BOARD = {x: -72, z: 56};
const VOICE = new URL("../voice/", import.meta.url).href;
const WHO = {gaku: "ガク", mimi: "ミミ", gf: "ガイドの お姉さん", gm: "ガイドの お兄さん", cat: "モフゾー", mouse: "チュッピ", gov: "せきぞう"};
const WCOL = {gaku: "#6ab8ff", mimi: "#ff8ac0", gf: "#ffe27a", gm: "#9affc0", cat: "#ffb060", mouse: "#d8c0ff", gov: "#e0c8a0"};
// 絵が そろって いれば 1枚絵、まだなら 手作りモデル（e：モデル用の 描画データ、off：モデルの 足もとの ずれ。"c" は 中心が 原点のもの）
const SPR = (e, name, off) => { if(!spriteReady(name)) return e; const ss = e.sy || 1; let y = e.y; if(off === "c"){ const im = spriteImage(name, "f").img; y -= SPRITE_H[name] * ss * im.naturalHeight / 256 / 2; } else y -= off * ss; return {m: e.m, p: name, x: e.x, y, z: e.z, yaw: e.yaw, ss}; };
const NMAX = 1;
let RP = null, QP = null;   // ライドの みち、キューの みち

// ---------- みち ----------
function ensure(){
    if(RP) return;
    const zb = HALL.zb, pts = [[stationPt()[0] + EXT, zb, 0], stationPt()], start = [];   // ステーションの うしろ（会場の なか）まで レールを のばす：のりこんだ ときに バックで さがれる
    const endI = [];
    // ならび（ORDER）が あれば その じゅんで ならべる：へやの でぐち と つぎの へやの いりぐちが ぴったり つながる（ならびが ない ときは もとの じゅんばん）
    const seq = ORDER || SCN.map((_, k) => k);
    seq.forEach((k) => { const sc = SCN[k]; if(k >= 14 && !ORDER) pts.push([sc.cx + 50, zb, 0]); start[k] = k === 0 ? 1 : pts.length - 1; if(k === 0) pts.push([sc.cx + 50, zb, 0]); for(const p of sc.pts) pts.push([sc.cx + p[0], zb + p[1], p[2]]); pts.push([sc.cx - 50, zb, 0]); endI[k] = pts.length - 1; });
    const P = makePath(pts.map((q) => [q[0] + SX, q[1] + SZ, q[2]]), false, 12), sb = [], eb = []; for(const k of seq){ sb[k] = P.len[start[k] * 12]; eb[k] = P.len[endI[k] * 12]; } sb[SCN.length] = P.total;
    // しかけの ために ゆっくり なる ところ（ホールド）を ならした ときの すすみぐあい
    const tab = SCN.map((sc, k) => { const N = 120, cum = [0], w = (tau) => { let v = 1; for(const [a, b] of sc.holds) v -= ease((tau - (a - .04)) / .04) * (1 - ease((tau - b) / .04)); for(const [a, b, m] of sc.boost || []) v *= 1 + (m - 1) * ease((tau - a) / .03) * (1 - ease((tau - b) / .03)); if(k === 0) v *= ease(tau / .08); if(k === FIN) v *= Math.max(.03, 1 - ease((tau - .88) / .12)); return Math.max(0, v); };   // boost：すすむ 速さを ばいに する（きゅうこうか）／さいごの 場面は でぐちの ステーションで ゆっくり とまる
        for(let i = 1; i <= N; i++) cum.push(cum[i - 1] + w((i - .5) / N)); const tot = cum[N]; return cum.map((c) => c / tot); });
    RP = {P, sb, eb, tab, total: 0};
    const q = queuePts().map((p) => [p[0] + SX, p[1] + SZ, p[2]]); QP = makePath(q, false, 10);
}
const prog = (k, tau) => { const T = RP.tab[k], f = clamp(tau, 0, 1) * 120, i = Math.min(119, f | 0); return lerp(T[i], T[i + 1], f - i); };
const hdg = (P, s, d) => { const a = P.at(Math.max(0, s - d)), b = P.at(Math.min(P.total - .01, s + d)); return Math.atan2(b[0] - a[0], b[2] - a[2]); };
function pp(s, lat, y){ const P = RP.P, c = P.at(s), yaw = hdg(P, s, .7); return {x: c[0] - Math.cos(yaw) * lat, y: c[1] + (y || 0), z: c[2] + Math.sin(yaw) * lat, yaw}; }
const qp = (s, lat) => { const P = QP, c = P.at(clamp(s, 0, P.total - .01)), yaw = hdg(P, clamp(s, 0, P.total - .01), .7); return {x: c[0] - Math.cos(yaw) * (lat || 0), z: c[2] + Math.sin(yaw) * (lat || 0), yaw}; };
const Q0 = 14;
const BWK = 9.5, BW_WALK = 6.8;   // 2026-12-21：のりばの とびらから あるいて ジープに のりこむ まで（びょう）
const EXT = 13, BUMP = 4.6, BK = 6.4, WR = 2.45, G0 = 4.6, WSS = 1.6;   // のばした きょり／バックで ぶつかる じこく／さがる きょり／チーズの はんけい・おおきさ
function qs(t){ ensure(); const N = 26, per = QT / N, k = Math.min(N, Math.floor(t / per)), u = (t - k * per) / per, f = (k + (k >= N ? 0 : ease(clamp((u - .25) / .6, 0, 1)))) / N; return Q0 + (QP.total - Q0) * f; }

// ---------- 音声・字幕 ----------
function say(g, R, id){
    const L = LINES[id]; if(!L) return;
    speak(g, R, "cheese_" + id, L[0], L[1], L[2]);   // 声は 共通の 1本道（df-voice.js）：かさねて 鳴らさない／字幕は 声に あわせる
}
const FACES = [["😝", "🤪"], ["🤪", "😜"], ["🥴", "😵‍💫"], ["😲", "🤭"], ["🤯", "😱"], ["😛", "😝"], ["🥳", "🤩"], ["😤", "😆"], ["🙃", "😂"], ["🤡", "👻"],
    ["😎", "🤓"], ["😋", "🥰"], ["😮", "😳"], ["🤠", "😇"], ["😜", "😏"], ["🥵", "🥶"], ["😴", "🤤"], ["😬", "😁"], ["🤩", "😍"], ["😭", "😹"]];   // ガクと ミミの 変顔 20パターン（2026-12-16：10→20）。 わく 10 × 20 ＝ 200パターン
const FRAMES = [["#ffe27a", "🧀"], ["#ffb0e0", "💖"], ["#a8e8ff", "⭐"], ["#c8ffb0", "🍀"], ["#ffc08a", "🔥"], ["#d8c0ff", "✨"], ["#ffffff", "🎈"], ["#ff9a9a", "🎉"], ["#9affd8", "🌈"], ["#f0f0a0", "👑"]];   // わく 10しゅるい ＝ 100パターン
// しゃしん：0〜99 は むかしと おなじ（変顔 0〜9 × わく 10）、100〜199 は あたらしい 変顔 10〜19 × わく 10。 ぜんぶで 200
const NPHOTO = 200, photoFace = (p) => FACES[(p % 10) + (p >= 100 ? 10 : 0)], photoFrame = (p) => FRAMES[((p % 100) / 10) | 0];
const REACT = [["pr0", "pr1"], ["pr2", "pr3"], ["pr0", "pr4"], ["pr2", "pr5"], ["pr1", "pr3"], ["pr0", "pr5"], ["pr6", "pr7"], ["pr8", "pr9"], ["pr6", "pr9"], ["pr8", "pr7"]];
const T8 = {fuse: 11.4, fire: 12.6, sp: 12.75, cat: 20.4, count: 23.4};       // フィナーレ：クラッカー・しゃしん
const flashAt8 = () => T8.count + ((LINES.s8q || [0, 0, 1.3])[2]) * .93;      // 「チーズ！」を いい おわる ころに フラッシュ
function events(R){
    const E = [[3, "q01"], [34, "q02"], [62, "q03"], [68, "q04"], [76, "q05"], [83, "q06"], [120, "q07"], [160, "q08"], [200, "q09"], [206, "q10"], [238, "q11"], [246, "q12"], [300, "q13"], [336, "q14"], [QT + .8, "b01"], [QT + 3.8, "b02"]];
    const at = (k, u, id) => { if(R && R.tS && R.tS[k] != null) E.push([QT + BT + R.tS[k] + u * SCN[k].dr / SCN[k].d, id]); };   // きょうの ライドに でない へやの セリフは いれない   // u：へやの ものさし（d）の びょう → ほんとうの じかんに なおす
    if(R && R.vr && R.ro) for(const k of R.ro) if(isNorm(k)) for(const [t, id] of VLINES) E.push([QT + BT + R.tS[k] + t, id + R.vr[k]]);   // へやごとの しかけの セリフ
    at(0, .1, "n1"); at(0, 2.9, "n2"); at(0, 5.3, "n3"); at(0, 7.6, "s1b"); at(0, 9.6, "s1a"); at(0, 14, "s1c"); at(0, 19, "s1d"); at(1, 3, "s2a"); at(2, 3, "s3p"); at(2, 8.2, "s3m"); at(2, 12.4, "s3a"); at(2, 19.4, "s3b");
    at(3, 3, "s4a"); at(3, 9.4, "s4m"); at(3, 14.6, "s4p"); at(3, 18.35, "s4b"); at(3, 19.7, "s4c"); at(3, 22.3, "s4d"); at(3, 25.2, "s4e"); at(3, 28.8, "ouch");
    at(4, 3, "s5a"); at(4, 15.6, "st" + ((R && R.st) | 0)); at(4, 21.1, REAC[statKind(R)][0]); at(4, 23.4, REAC[statKind(R)][1]); at(4, 26.7, "s5p"); at(4, 30.2, "s5b");
    at(5, 4, "s6u"); at(5, 13, "s6t"); at(5, 24.35, "s6a"); at(5, 33.9, "s6n");
    at(6, 3, "s7a"); at(6, 7.0, "s7c"); at(6, 12.4, "s7d"); at(6, 15.3, "s7e"); at(6, 17.7, "s7b"); at(6, 24.5, "s7f");
    const rc = REACT[((R && R.pho) || 0) % REACT.length], fl8 = flashAt8();
    const t1 = T8.count + (LINES.s8q || [0, 0, 1.3])[2] + .35, t2 = t1 + LINES[rc[0]][2] + .35, tc = Math.max(30.6, t2 + LINES[rc[1]][2] + .4);   // しゃしんの ばめんは なくなった：「ばんざーい」の あとに ふたりの ひとこと
    plusEvents(R, at); kitEvents(R, at);   // あたらしい へや（7〜12・14〜23）
    at(FIN, 3, "s8a"); at(FIN, 9.9, "s8k"); at(FIN, 15.8, "s8b"); at(FIN, T8.cat, "s8p"); at(FIN, T8.count, "s8q"); at(FIN, t1, rc[0]); at(FIN, t2, rc[1]); at(FIN, tc, "s8c"); at(FIN, 35.6, "fg" + ((R && R.fg) | 0)); at(FIN, 38.2, "fm" + ((R && R.fm) | 0)); E.push([TOT - 2.8, "end"]);   // 「やったー」「たのしかったー」「ごらんいただき…」が かさならない じかんに（ライドは TOT+3.3 まで）
    if(R && R.csea){ const ids = SEA[R.csea].ids; E.push([44, ids[0]], [142, ids[3]]); at(1, 12, ids[1]); at(2, 31, ids[2]); }   // きせつの ひとこと（おまち じかんと ライドの なか）
    return E.sort((a, b) => a[0] - b[0]);
}

export const schedule = (R) => { ensure(); return events(R).map((e) => ({t: e[0], id: e[1]})); };   // テスト用：セリフの 予定表（ライドじかん, せりふID）

// ---------- モジュール ----------
function arrive(g, R, t){ R.fin = 1; R.win = true; R.finT = t; R.thr = t; g.sv.coins += 30; g.ui.toast("🎉 ゴール！ おつかれさま！", 5200); g.sfx("gold"); }

// がめんの 部品（はじめと、「チーズの 川」から もどった ときに つくる）
function hud(g, R){
    const r = root(); clearRoot(); bodyOn("cheese", true);
    R.h = {top: el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(12px,2.6vw,17px)"), cap: el("div", "xh xcap", "", "left:50%;transform:translateX(-50%);bottom:19%;width:min(92vw,720px);text-align:center;font-size:clamp(15px,3.4vw,24px);line-height:1.4"),
        cross: el("div", "xh", "＋", "left:50%;top:50%;transform:translate(-50%,-50%);font-size:30px;opacity:.75"), hint: el("div", "xh xhint", "", "left:10px;bottom:max(9%,46px);font-size:clamp(11px,2.4vw,14px)"), skip: el("div", "xbtn xsk", "⏩ 次へ（🎫" + g.skipTag() + "）", "right:12px;top:136px;width:auto;padding:6px 14px;font-size:clamp(13px,2.8vw,17px);height:auto")};
    { const tk = () => { if(!R.skipReq && g.useTicket(() => R.t < QT - 1 && !R.fast)) R.skipReq = true; }; R.h.skip.addEventListener("click", tk); R.h.skip.addEventListener("touchstart", (e) => { tk(); e.preventDefault(); }, {passive: false}); }
    for(const k of ["top", "cap", "cross", "hint", "skip"]) r.appendChild(R.h[k]);
    R.h.cross.style.display = "none";
    { const ph = document.createElement("div"); ph.style.cssText = "position:absolute;left:3%;top:calc(12% + 46px);width:min(40vw,230px);padding:8px 8px 6px;background:#fff;border-radius:6px;box-shadow:0 8px 26px rgba(0,0,0,.55);opacity:0;display:none;pointer-events:none;z-index:4;text-align:center"; r.appendChild(ph); R.h.photo = ph; R.phoShown = false; }
    { const f = document.createElement("div"); f.style.cssText = "position:absolute;left:0;top:0;right:0;bottom:0;background:#fff8d8;opacity:0;pointer-events:none;z-index:3"; r.appendChild(f); R.h.flash = f;
      const b = document.createElement("div"); b.style.cssText = "position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) scale(.5);opacity:0;pointer-events:none;z-index:4;font-weight:900;font-size:clamp(34px,10vw,92px);color:#fff;white-space:nowrap;text-shadow:0 0 18px #ff8a1a,0 5px 0 #d63a2a,0 0 40px #ffd23a;letter-spacing:.04em"; r.appendChild(b); R.h.boom = b; }
    dropInit(r, R); R.slA = 0;
}

export const cheese = {
    build(K){ layoutRooms(null); RP = null; ensure(); RAIL_SKIP.length = 0; RAIL_SKIP.push([sAt(7, P7.hold0) - 2.6, sAt(7, P7.hold0) + DOOR_G.end + 2.6]); buildModels(K); const wz = wallZone(); buildStage(K, RP.P, {k: 1, s0: wz[0], s1: wz[1], sd: 1}); buildPark(K, BOARD); seasonBuild(K); splitRooms(K); buildExit(K, ROOM_LAYERS, STAGE_LAYERS); window.__dfRoomVis = (B, k) => roomVisibility(B, k < 0 ? 0 : k); },
    // 「チーズの 川」（つづきの 新エリア）から もどって、ゴール（ジープを おりて 出口列）の つづきを する
    resume(g, R){ bodyOn("cheese", true); hud(g, R); R.h.skip.style.display = "none"; R.h.cross.style.display = "none"; R.h.photo.style.display = "none"; R.phoShown = false; R.cap = null; arrive(g, R, R.t); },
    init(g, R, a){
        stopVoices(R); preloadVoices(Object.keys(LINES).map((k) => "cheese_" + k).concat(Object.keys(TL).filter((k) => /^j\d\d$/.test(k)).map((k) => "cheese_" + k)));   // まえの ライドの 声を とめて、この ライドの 声を 先読み
        seasonInit(g, R); R.steer = 0; R.steerIdle = 0; R.score = 0; R.hits = 0; window.__dfSteerArrows = true; R.cap = null; R.pho = pickPhoto(g); R.st = pickN(g, "_chSt", "chSt", 20); R.fg = pickN(g, "_chFg", "chFg", 20); R.fm = pickN(g, "_chFm", "chFm", 20); R.dr = 2; R.dc = pickN(g, "_chDc", "chDc", 3); R.dl = pickN(g, "_chDl", "chDl", 6); Object.assign(R, pickRide(g, SCN)); layoutRooms(R.ro); RP = null; ensure(); R.sb = RP.sb; R.lk = makeLinks(R.ro, g._chLk); setLinks(R.lk); /* きょうの ライド：ならび（R.ro）・へやごとの しかけ（R.vr）・じかん（R.tS） */ R.sdir = Math.random() < .5 ? -1 : 1; setStat(R); R.ev = events(R); R.evi = 0; R.cheerT = -99; R.boarded = false; R.fin = 0; R.win = false; R.V = null; R.thr = 0; R.autoT = 0; R.skipReq = false; R.fast = false; R.w0 = started() ? Math.max(0, waitMinutes("cheese")) : 25;
        R.qk = Math.min(1, QT / Math.max(1, R.w0 * 60));
        const noQ = R.w0 <= 0 || g._qDone; g._qDone = false;      // まち時間 0ふん ＝ だれも ならんでいない：キューラインは とばして、すぐ ジープに のれる
        R.A.music = noQ ? "cheesepre" : "cheeseq"; R.A.env = noQ ? "cheese" : "cheeseq"; g.lookYaw = 0; g.lookPitch = 0;
        hud(g, R); if(noQ) R.h.skip.style.display = "none";
        if(noQ){ R.vin = VIN_ON; g._qVestIn = false; R.t = QT - BWK - (R.vin ? VPRE : 0); R.bw = true; if(R.vin){ R.A.env = "cheese_in"; zoneIn(); } while(R.evi < R.ev.length && R.ev[R.evi][0] < QT - .5) R.evi++; g.ui.toast("🟢 チーズいせき  のりばへ はいって ジープに のりこもう", 3200); }
        else g.ui.toast("🧀 チーズいせき  今の まち時間約" + fmtWait(R.w0) + "（本当に その時間ならぶよ。⏩ で とばせるよ）", 4200);
        if(!noQ && R.w0 * 60 < QT - 1) R.t = Math.max(R.t, QT - R.w0 * 60);   // まち時間が QT（6ふん）より みじかい とき（よる・そうちょうの 1分15秒）：キューの うしろの ほうから はじめて、ひょうじの じかんだけ ならぶ
        if(R.auto && !noQ){ R.t = QT - .5; R.fast = true; }
    },
    update(g, R, dt, inp){
        if(R.t < QT && R.qk < 1 && !R.bw) R.t -= dt * (1 - R.qk);   // キューは まち時間ぴったり（20ふんなら 20ふん）：しんこうを おそくして、ひょうじの ぶんだけ ほんとうに まつ
        const t = R.t, T = g.t;
        voiceTick(g);   // 声の 1本道を すすめる（おわった せりふの 字幕を 消し、つぎを 鳴らす）
        if(R.skipReq && t < QT - 1){ R.skipReq = false; R.fast = true; R.t = QT - .01; return; }
        R.skipReq = false;
        // ---- イベント（セリフ）----
        while(R.evi < R.ev.length && R.ev[R.evi][0] <= t){ const e = R.ev[R.evi++]; if(t - e[0] < 3) say(g, R, e[1]); }
        // ---- じょうたい ----
        if(t < QT && R.bw){ R.A.music = "cheesepre"; R.A.env = R.vin ? zoneBlend(R, t) : "cheese"; if(!R.bwSfx && t > QT - BWK - (R.vin ? .9 : -.3)){ R.bwSfx = 1; g.sfx("door"); } if(!R.bwSit && t > QT - 1.4){ R.bwSit = 1; g.sfx("clack"); } }
        else if(t < QT){
            R.A.music = "cheeseq"; R.A.env = "cheeseq"; R.sq = qs(t);
            if(inp.act && t - R.cheerT > 1.2){ R.cheerT = t; g.sfx("fan"); g.ui.toast("🎉 みんなで歓声！", 1400); if(R.cap === null || T > R.cap.until) say(g, R, ["h1", "h2", "h3", "h4"][(R.hits++) % 4]); }
        } else {
            if(!R.boarded){ R.boarded = true; record(g.sv, "cheese", R.w0, R.fast); g.save(); g.ui.toast("🚙 ジープに のりこんだ！  ← → で ハンドルを まわせるよ！", 3800); g.sfx("start"); g.lookYaw = 0; g.lookPitch = 0; }
            R.V = rideState(R, t); R.A.music = musicFor(R.V.k, R); rideBgm(g, R, t); R.A.env = "cheese"; sceneFx(g, R, R.V); thrillTick(g, R, R.V); moodTick(ZONES, g, R, R.V.k, dt, SEA);
            { const Vn = R.V, yjn = Vn.yaw + Vn.psi + (Vn.lk || 0);   /* 部屋が かわる しゅんかんに、位置が とぶ／たかさが 26m ちがう（そらから）／むきが 180°ちがう（バックで）ときも くらく して つなぐ：ぱっと 切りかわって 見えていた 2026-12-19 */
    if(R.lastK !== undefined && R.lastK !== Vn.k && R.lastK >= 0){ const jmp = R.pv ? Math.hypot(Vn.x - R.pv[0], Vn.z - R.pv[1]) : 99, jy = R.pv ? Math.abs(Vn.y - R.pv[2]) : 0, jw = R.pv ? Math.abs(Math.atan2(Math.sin(yjn - R.pv[3]), Math.cos(yjn - R.pv[3]))) : 0; if(jmp > 9 || jy > 5 || jw > 1.2){ try{ g.ui.fade(); }catch(_e){} } }
    R.lastK = Vn.k; R.pv = [Vn.x, Vn.z, Vn.y, yjn]; }   // べつの へやへ ワープする とき（いちが とぶ）だけ くらく。まえに みえている エリアへ そのまま すすむ ときは くらく しない   // へやが かわる ところは ぱっと くらく（べつの へやへ ワープ）   // へやごとの くうきの いろ
            // ---- ハンドル（シューティングは なし）：← → ／ A D ／ スティックで じゆうに まわせる（→ みぎまわり・← ひだりまわり）----
            if(!R.fin) steerTick(R, dt, inp);
            if(t >= TOT && !R.fin){ if(R.a.ext && !R.extDone && !R._noExt){ g.endRide(true, true); return; }   /* 2026-12-23：ゴールの まえに「チーズの 川」へ。 もどってから おりる */ arrive(g, R, t); }
            if(R.fin){ const xs = t - R.finT; window.__dfSteerArrows = false; xitFx(g, R, xs); if(xs > XIT_END) g.endRide(true, true); }
        }
        // ---- がめん ----
        if(R.phoShown && R.h.photo && R.V && R.V.k === FIN && R.V.u > flashAt8() + 4.6){ R.phoShown = false; const ph = R.h.photo; ph.style.transition = "opacity .4s"; ph.style.opacity = "0"; }
        const h = R.h, set = (e, v) => { if(e._v !== v){ e._v = v; e.innerHTML = v; } };
        if(t < QT && R.bw){ set(h.top, "<span class='xpill'>🧀 チーズ遺跡　のりば</span>"); set(h.hint, "<span class='xpill'>🚶 ジープに のりこむよ" + lookTip() + "</span>"); }
        else if(t < QT){ const m = Math.max(0, Math.ceil(R.w0 * (1 - t / QT))); set(h.top, "<span class='xpill'>🧀 キューライン　あと約 <b>" + m + "</b> 分</span>"); set(h.hint, "<span class='xpill'>E：みんなで歓声！" + lookTip() + "</span>"); h.skip.style.display = ""; h.cross.style.display = "none"; }
        else { const k = R.V.k; set(h.top, "<span class='xpill'>🧀" + SEA[R.csea || "winter"].ic + " " + (R.V.k >= 0 ? hudName(R, k) : "出発！") + "</span>"); set(h.hint, R.fin ? "<span class='xpill'>🚶 出口へ あるいて いこう　" + lookTip().replace(/^　/, "") + "</span>" : "<span class='xpill'>← →：ハンドルを まわす" + lookTip() + "</span>"); h.skip.style.display = "none"; h.cross.style.display = "none"; }
        if(R.cap && T < R.cap.until) set(h.cap, "<span style='display:inline-block;padding:6px 14px;border-radius:14px;background:rgba(20,14,40,.72);border:2px solid " + WCOL[R.cap.who] + "'><b style='color:" + WCOL[R.cap.who] + "'>" + WHO[R.cap.who] + "</b>　" + R.cap.text + "</span>"); else set(h.cap, "");
    },
    camera(g, R){
        const t = R.t;
        if(t < QT && R.bw){ ensure(); const q = boardWalk(R, t); return {eye: [q[0], q[1], q[2]], yaw: q[3] + g.lookYaw * .6, pitch: q[4] + g.lookPitch * .6, fov: 72}; }
        if(t < QT){ ensure(); const s = R.sq !== undefined ? R.sq : qs(t), c = QP.at(clamp(s, 0, QP.total - .01)), yaw = hdg(QP, clamp(s, 0, QP.total - .01), 1.4), mv = qs(t + .15) - s > .002; return {eye: [c[0], 1.62 + (mv ? Math.sin(g.t * 9) * .03 : 0), c[2]], yaw: yaw + g.lookYaw, pitch: g.lookPitch * .8, fov: 72}; }
        if(R.fin && R.finT !== undefined){ const P = xitPose(t - R.finT); return {eye: [SX + SCN[FIN].cx + P.lx, P.y, SZ + HALL.zb + P.lz], yaw: P.yaw + g.lookYaw, pitch: g.lookPitch * .8 - .02, fov: 74}; }   /* 2026-12-21：ゴールの あとは ジープを おりて 出口の みちを あるく（ワープしない） */
        const V = R.V || rideState(R, t), yj = V.yaw + V.psi, ex = V.x - Math.sin(yj) * .45, ez = V.z - Math.cos(yj) * .45;
        const kk = V.kick || 0, jx = 0, jy = 0;   // うえしたの ガタガタは なし（かわりに 演出：df-x-impactfx.js）
        const lf = Math.min(1, Math.abs(V.lk || 0) / 2.4);   // うしろを むく ときは、ジープの うしろが じゃまに ならないよう すこし たかく して、したを のぞきこむ
        const C = R.cc || {roll: 0, pitch: 0, yaw: 0, dx: 0, dy: 0, fov: 0, shake: 0}, bs = R.bs || 0, sk = C.shake + bs, rxv = 0, rzv = 0, rj = 0;
        return {eye: [ex + jx + rxv + rj, V.y + 2.15 + lf * .9, ez + jx * .5 + rzv + rj], yaw: yj + (V.lk || 0) + g.lookYaw + C.yaw, pitch: V.pitch * .6 - .07 - lf * .13 + g.lookPitch + C.pitch, fov: V.fov + kk * 8 + (R.slA || 0) * 12 + C.fov + bs * 6, roll: (V.roll || 0) + C.roll};
    },
    dyn(g, R, D){   // 2026-12-21：きせつの おきものは、 おきゃくさん・どうぶつが ちかくに いる ときは だす まえに よける（すりぬけ ぼうし）
        const n0 = D.length; cheese.dyn0(g, R, D);
        const ppl = []; for(let i = 0; i < D.length; i++){ const d = D[i]; if(d.m && (/^(guest|npc_|ch_(bd|trick|mouse|cat))/.test(d.m) || d.p)) ppl.push(d); }
        for(let i = D.length - 1; i >= n0; i--){ const d = D[i]; if(!d.m || !/^(sx_f_|ch_s_)/.test(d.m)) continue; const r = (/x1|n1|s1|cherry|maple|pine/.test(d.m) ? 2.0 : 1.4) * (d.sx || 1) + .5; for(const q of ppl){ if(Math.abs(q.x - d.x) < r && Math.abs(q.z - d.z) < r && Math.hypot(q.x - d.x, q.z - d.z) < r){ D.splice(i, 1); break; } } }
    },
    dyn0(g, R, D){
        const T = g.t, t = R.t; ensure();
        if(R.fin && R.finT !== undefined) xitDyn(D, T, t - R.finT, {Cat, Mouse, cx: SCN[FIN].cx});
        if(t >= QT && R.V) seasonDyn(g, R, D, R.V, RP.P, hdg);
        if(t >= QT && R.V && isNorm(R.V.k) && R.ro){ const ix = R.ro.indexOf(R.V.k) - 1; if(ix >= 0) beatFx(g, R, D, Object.assign({}, R.V, {yaw: R.V.yaw + (R.V.psi || 0)}), T, ix * 30 + (t - QT - BT - R.tS[R.V.k])); }   // 曲に あわせた みせば（1エリア 4〜5こ）
        if(t >= QT && R.V){
            // ほかの おきゃくさんも「すこし さきの じかんの じぶん」と おなじ うごき（まわる・おちる・クラッカーで まわる）。 そらの へやでは ふうせんも つける。 まえ・うしろの りょうほう
            { const no = []; for(let q = 1; q <= aheadCount(R); q++) no.push(AHEAD_DT * q); for(let q = 1; q <= behindCount(R); q++) no.push(-AHEAD_DT * q); R._nbOff = no; }   /* 2026-12-20：まえ・うしろの 車の ぶんも、みっつの とびらを ひらく（とびらの かべで すりぬけて 見えた） */
            const stAt = (off) => { const tk = t + off; if(tk < QT + BT + .5 || tk > TOT - .5) return null; const sh = Object.create(R); sh.steer = 0; const V2 = rideState(sh, tk); if(V2.k < 0 || (V2.k === 0 && V2.u < 12)) return null; if(off !== 0 && (LG[V2.k] || V2.k) === 7 && V2.u > P7.pass - .8 && (LG[R.V.k] || R.V.k) !== 7) return null;   /* 2026-12-20：みっつの とびら：まえ・うしろの 車は、とびらの かべを すぎる ところで 見せない（とびらが とじている あいだに すりぬけて 見えた） */ if((LG[R.V.k] || R.V.k) === 9 && off !== 0){ const sX = sAt(11, 10.9) + 12.5; for(let i = 0; i < 3; i++){ const tt = R.V.u - (P9.fl0 + i * P9.gap), lat = 34 - tt * P9.speed; if(tt < -.5 || lat < -40) continue; const fp = pp(sX, Math.max(-40, Math.min(40, lat)), 0); if(Math.hypot(V2.x - fp.x, V2.z - fp.z) < 11) return null; } }   /* 2026-12-21：きせつの おまつり：パレードの ふねが よこぎる ところに いる ほかの おきゃくさんの 車は かくす（すりぬけて 見えた） */ return {x: V2.x, y: V2.y - .02, z: V2.z, yaw: V2.yaw + V2.psi, pit: slopeAt(V2.s) * Math.cos(V2.psi || 0), u: V2.u, sky: (LG[V2.k] || V2.k) === 10}; };
            const op = {model: "ch_jeep", deco: (D2, g2, p) => { if(p.sky) skyBalloons(D2, g2.t, p.x, p.y, p.z, p.u); }};
            aheadDynTimed(g, R, D, stAt, op); behindDynTimed(g, R, D, stAt, op);
        }
        const jeepAt = (V, yj, mdl) => { D.push({m: mdl || "ch_jeep", x: V.x, y: V.y - .02 + Math.sin(T * 12) * .015 * V.v, z: V.z, yaw: yj, rx: -slopeAt(V.s) * Math.cos(V.psi || 0)}); };
        const seat = (m, V, yj, side, spk) => { const fx = Math.sin(yj), fz = Math.cos(yj), rx = -Math.cos(yj), rz = Math.sin(yj), lx = side * .64, lz = .95, bob = spk ? Math.abs(Math.sin(T * 9)) * .08 : Math.sin(T * 3 + side) * .015;
            { const e = {m, x: V.x + fx * lz + rx * -lx, y: V.y + .6 + bob, z: V.z + fz * lz + rz * -lx, yaw: yj + (spk ? -side * .7 : Math.sin(T * 1.3 + side) * .15), sx: .75, sy: .75, sz: .75}, sn = m + "S"; D.push(spriteReady(sn) ? {m, p: sn, x: e.x, y: V.y + .78 + bob, z: e.z, yaw: e.yaw, ss: .75} : e); } };
        const spk = (w) => R.cap && T < R.cap.until && R.cap.who === w;
        if(t < QT && R.bw){
            const V0 = rideState(R, QT), yj0 = V0.yaw + V0.psi, st0 = pp(RP.sb[0], 0, 0);
            jeepAt({x: st0.x, y: st0.y, z: st0.z, v: 0}, st0.yaw); seat("ch_boy", V0, yj0, 1, false); seat("ch_girl", V0, yj0, -1, false);
            if(R.vin){ const tt = t - (QT - BWK), open = ease(clamp((tt + VPRE - .1) / 1.1, 0, 1)) * (1 - ease(clamp((tt - 3.4) / 1.4, 0, 1)) * .85); vestIn(D, T, open); }
            else { const open = ease(clamp((t - (QT - BWK) + .3) / 2.4, 0, 1)) * (1 - ease(clamp((t - (QT - BWK) - 3.4) / 1.4, 0, 1)) * .85) , wx = SX + BW_DOOR.x, wz = SZ + BW_DOOR.z + .1;   // とびらは ひらいて、あるいて はいった あと すこし しまる
              D.push({m: "qx_doorleaf", x: wx - 1.2, y: 0, z: wz, yaw: -open * 1.5, sx: 1.04, sy: 1, sz: 1}); D.push({m: "qx_doorleaf", x: wx + 1.2, y: 0, z: wz, yaw: Math.PI + open * 1.5, sx: 1.04, sy: 1, sz: 1}); }
            return;
        }
        if(t < QT){
            // ---- キュー会場：ならんでいる ひとたち ----
            const s = R.sq !== undefined ? R.sq : qs(t), cam = QP.at(clamp(s, 0, QP.total - .01)), mv = qs(t + .15) - s > .002, cheer = clamp(1 - (t - R.cheerT) / 1.1, 0, 1);
            for(let i = 0, off = -26; off < QP.total - Q0 + 6; i++, off += 2.3){
                const ahead = off > 2.2 && off < 6.8; if(ahead || Math.abs(off) < 1.6) continue;
                const sP = s + off; if(sP < 0 || sP > QP.total - 1.5) continue; const lat = ((i * 7) % 5 - 2) * .35, p = qp(sP, lat);
                if(Math.hypot(p.x - cam[0], p.z - cam[2]) > 40) continue;
                const m = "guest" + (i % 6), jump = cheer * Math.abs(Math.sin(T * 12 + i)) * .5, bob = mv ? Math.abs(Math.sin(T * 7 + i)) * .06 : Math.sin(T * 2 + i) * .015;
                D.push({m, p: m, x: p.x, y: bob + jump, z: p.z, yaw: p.yaw + (((i * 37) % 7) - 3) * .035});
            }
            // ガクと ミミ：まえで おしゃべり（ライバルだけど なかよし）
            for(const [w, off, side] of [["gaku", 3.6, 1], ["mimi", 5.0, -1]]){ const p = qp(Math.min(s + off, QP.total - 3 - (side > 0 ? 0 : 1.2)), 0), sp = spk(w); D.push(SPR({m: w === "gaku" ? "ch_boy" : "ch_girl", x: p.x, y: .43 + (sp ? Math.abs(Math.sin(T * 9)) * .1 : 0) + cheer * Math.abs(Math.sin(T * 12)) * .4, z: p.z, yaw: p.yaw + Math.PI + (sp ? .5 * side : 0) + (w === "mimi" ? .4 : -.4), sx: .85, sy: .85, sz: .85}, w === "gaku" ? "ch_boy" : "ch_girl", .5)); }
            // ごうかな かざり：まわる 金の チーズ・ゆれる ふうせん・チカチカ ひかる シャンデリア・ふわふわ キラキラ
            for(const z of [HALL.z0 - 6.4, HALL.zb + 6.2]) D.push({m: "ch_gcheese", x: SX + 24.2, y: 1.28, z: SZ + z, yaw: T * 1.3, sx: 1.4, sy: 1.4, sz: 1.4});
            // かべの コレクション ボード（ひがしの かべ 3まい・きたの かべ 2まい）：まだ ならんで いなかった チーズいせきの えを ぜんぶ あつめた 1まいえ。かべに ぴったり（カメラの ほうへ まわらない）
            for(const [k, wx, wz, wy] of [[3, 27.2, -202, -Math.PI / 2], [1, 27.2, -189, -Math.PI / 2], [4, 27.2, -176, -Math.PI / 2], [2, -9, -207.0, 0], [5, 9, -207.0, 0]]){ const bx = SX + wx, bz = SZ + wz; if(Math.hypot(bx - cam[0], bz - cam[2]) > 80) continue; const e = SPR({m: "ch_bd" + k, x: bx, y: 1.4, z: bz, yaw: wy, sy: 3.5556}, "ch_bd" + k, 0); if(e.p){ e.fixed = true; e.ns = true; D.push(e); } }
            for(let i = 0; i < 8; i++){ const sd = i % 2 ? -1 : 1, bob = Math.sin(T * 1.4 + i * 1.7); D.push(SPR({m: "ch_bal", x: SX + sd * 25.2, y: 6.3 + bob * .35, z: SZ + HALL.z0 - 4.5 + (i >> 1) * 9.3 + (i % 2) * 2, yaw: T * .6 + i, sx: 1.6, sy: 1.6, sz: 1.6}, "ch_bal" + (i % 3), "c")); }
            for(let q = 0; q < 3; q++) for(let a = 0; a < 8; a++){ const an = a / 8 * TAU; D.push({s: "glow", x: SX + Math.cos(an) * 2.1, y: 6.8, z: SZ + HALL.z0 + 2 + q * 9 + Math.sin(an) * 2.1, w: 1.3, h: 1.3, c: [1, .92, .6], a: .3 + .25 * Math.sin(T * 3.2 + a * 1.3 + q)}); }
            for(let i = 0; i < 20; i++){ const ph = (T * .11 + i * .137) % 1; D.push({s: "glow", x: SX - 25 + (i * 37) % 50, y: .8 + ph * 7.2, z: SZ + HALL.z0 - 6 + (i * 53) % 34, w: .45, h: .45, c: [1, .9, .55], a: Math.sin(ph * Math.PI) * .85}); }
            // のこり じかんの ひょうじ
            { const m = Math.max(0, Math.ceil(R.w0 * (1 - t / QT))), d1 = (m / 10) | 0, d0 = m % 10, zc = SZ + HALL.zb + 7.1; if(d1 > 0) D.push({m: "ch_d" + d1, x: SX + 1.15, y: 3.6, z: zc, yaw: Math.PI, sx: 1.8, sy: 1.8, sz: 1}); D.push({m: "ch_d" + d0, x: SX + (d1 > 0 ? -1.15 : 0), y: 3.6, z: zc, yaw: Math.PI, sx: 1.8, sy: 1.8, sz: 1});   // 看板は -z むき：見る人の みぎが -x。 十のくらいを +x（ひだり）に おく
                D.push({s: "glow", x: SX, y: 4.7, z: zc - .3, w: 7, h: 3.4, c: [1, .85, .3], a: .25}); }
            // ねこと ねずみの おいかけっこ（かべぎわを はしる）
            for(const [a, b, rev] of [[240, 256, 1], [284, 298, -1]]) if(t > a && t < b){ const u = (t - a) / (b - a), x = SX + (rev > 0 ? 25 - 50 * u : -25 + 50 * u), z = SZ + HALL.zb + 6.2, gal = Math.abs(Math.sin(T * 14)) * .25, face = rev > 0 ? -Math.PI / 2 : Math.PI / 2;
                D.push(SPR({m: "ch_mouse", x, y: gal, z, yaw: face, sx: 1.1, sy: 1.1, sz: 1.1}, "ch_mouse", 0)); const cu = clamp(u - .09 * rev, 0, 1), cx = SX + (rev > 0 ? 25 - 50 * cu : -25 + 50 * cu); D.push(SPR({m: "ch_cat", x: cx, y: gal, z, yaw: face, sx: .5, sy: .5, sz: .5}, "ch_cat", 0));
                for(let q = 0; q < 3; q++) D.push({s: "glow", x: cx - face * .4 * (q + 1) * -1, y: .5, z, w: 1.4, h: .7, c: [1, 1, 1], a: .3 - q * .08}); }
            // ステーションの ジープ
            const st = pp(RP.sb[0], 0, 0), yj = st.yaw; jeepAt({x: st.x, y: st.y, z: st.z, v: 0}, yj);
            if(cheer > 0) for(let q = 0; q < 14; q++){ const a = q / 14 * TAU + T, rr = 1.5 + (1 - cheer) * 4; D.push({s: "star", x: cam[0] + Math.sin(a) * rr + Math.sin(yawOf(QP, s)) * 3, y: 1.6 + (1 - cheer) * 3 + Math.sin(a * 3) * .5, z: cam[2] + Math.cos(a) * rr + Math.cos(yawOf(QP, s)) * 3, w: .5, h: .5, c: [1, .85, .4], a: cheer}); }
            return;
        }
        const V = R.V || rideState(R, t), yj = V.yaw + V.psi;
        // 2026-12-20：自分の のりもの（ジープ）は 最初から 最後まで 出さない（車体も 前の とっきも なし。レールの うえを はしっている 見え方に する）
        gags(g, R, D, V, T); boulderDraw(D, V, T);
    },
    hud(R){ return R.t < QT && R.bw ? "チーズ遺跡　のりば" : R.t < QT ? "キューライン　あと 約 " + Math.max(0, Math.ceil(R.w0 * (1 - R.t / QT))) + " ふん" : ""; },
    end(g, R, ok){ window.__dfSteerArrows = false; dropReset(R); clearRoot(); bodyOn("cheese", false); stopVoices(R); },
    // ---- 公園を あるいて いる ときの ならび場（ひとが ならんでいる ふんいき）----
    walkDyn(g, D){
        const T = g.t, dx = g.x - BOARD.x, dz = g.z - BOARD.z, dist = Math.hypot(dx, dz); if(dist > 140) return;
        if(dist < 15){ if(!cheese._near){ cheese._near = true; { const w = started() ? waitMinutes("cheese") : 6; g.ui.toast(w <= 0 ? "🧀 チーズいせきの ドタバタ大ぼうけん  今まち時間 0分！ すぐ乗れるよ" : "🧀 チーズいせきの ドタバタ大ぼうけん  今の まち時間約" + fmtWait(w), 3600); } } } else if(dist > 24) cheese._near = false;
        // 2026-12-20：「のる」を おす まえに ならんでいる 人は なくした（キューラインは のった しゅんかんから）
        // いせきの ゲートの うえの ねこと、あなから のぞく ねずみ
        if(!propReady("prop/cheese_gate")) D.push(SPR({m: "ch_cat", x: -95, y: 11.6, z: 62.8, yaw: Math.PI / 2 + Math.sin(T * 1.2) * .5, sx: .75, sy: .75 + Math.sin(T * 3) * .02, sz: .75}, "ch_cat", 0));
        { const u = (Math.sin(T * 1.1) + 1) / 2; D.push(SPR({m: "ch_mouse", x: -93.5, y: 0, z: 66.2 - u * 1.2, yaw: -Math.PI / 4, sx: 1.2, sy: 1.2, sz: 1.2}, "ch_mouse", 0)); }
    }
};

// BGM（2026-12-20）：まちれつ・のりこみ・さいしょの チーズ（0）・フィナーレ＝クシコス・ポスト（cheeseq。まちれつと おなじ 曲）／ふつうの エリア（8こ）＝cheeseride（4ふん・1きょく ぶっとおし）。 1エリア 30びょう×8 ＝ 240びょう ＝ 曲の ながさ ぴったり／11・12＝きせつの 曲（1きょく・ランダム）／フィナーレ＝cheeseride の さいしょの 30びょう
function hudName(R, k){ if(k === 0) return "スタート！ " + SCN[0].n; if(isNorm(k)) return (R.ro.indexOf(k)) + "/" + NR + " " + SCN[k].n + "・" + variName(R, k); if(k === FIN) return "フィナーレ"; return "きせつ " + (k - 10) + "/2 " + SCN[k].n; }
const musicFor = (k, R) => k === 11 || k === 12 ? "cheeseseason" : k === FIN ? "cheeseq" : k <= 0 ? "cheesepre" : "cheeseride";   // 2026-12-21：のりこみ・さいしょの チーズ（0）は cheesepre（プレーショーから つづく いせきの たんけん マーチ）   // 11・12＝きせつ
// 8エリアの あいだ、4ふんの 曲（cheeseride）を 1きょくで ながす（のこり・ずれは bgmSync で あわせる）。 エリアの おわりぎわ（29.3びょう）に こうかおん（つなぎ）だけ いれる
function rideBgm(g, R, t){
    try{
        const k = R.V.k; if(k === 0 && !R.bgP){ R.bgP = true; Snd.bgmPre("cheeseride"); }
        if(!isNorm(k)) return;
        const idx = R.ro.indexOf(k) - 1, ur = t - QT - BT - R.tS[k]; if(idx < 0) return;
        // 2026-12-21：cheeseride は ふつうに ながすだけ（エリアごとの シークや くぎりは しない）
        if(R.bgA !== idx){ R.bgA = idx; R.bgG = false; }
        if(ur >= 29.3 && !R.bgG){ R.bgG = true; g.sfx("whoosh"); setTimeout(() => { try{ g.sfx("sparkle"); }catch(_e){} }, 350); }
    }catch(_e){}
}
const yawOf = (P, s) => hdg(P, clamp(s, 0, P.total - .01), 1.2);
export const __photo = {pick: pickPhoto, FACES, FRAMES, REACT, flashAt: flashAt8, T8};   // テスト用：しゃしんの パターン
export const __rp = () => { ensure(); return RP; };   // テスト用：ライドの みち（RP）

// ---------- ハンドル ----------
//  → ／ D ／ スティックみぎ：みぎまわり（とけいまわり）、 ← ／ A ／ スティックひだり：ひだりまわり。 はなすと すこしずつ まえに もどる（とちゅうで はなしても OK）
export const STEER = {rate: 2.6, back: .55, idle: 1.4};
export function steerTick(R, dt, inp){
    const k = clamp((inp.ax || 0) + (inp.mx || 0), -1, 1), pre = R.steer || 0;
    if(Math.abs(k) > .05){ R.steerIdle = 0; R.steer = pre - k * STEER.rate * dt; }      // みぎ（→）で yaw が へる ＝ みぎまわり
    else { R.steerIdle = (R.steerIdle || 0) + dt; if(R.steerIdle > STEER.idle){ const tgt = Math.round(pre / TAU) * TAU, d = tgt - pre, st = STEER.back * dt; R.steer = Math.abs(d) <= st ? tgt : pre + Math.sign(d) * st; } }
    return R.steer;
}
// ---------- ライドの じょうたい ----------
const T2 = {crank: 9.0, sp1: 10.6, sp2: 16.6};
const T3 = {push: 17.7, fall0: 18.3, bot: 19.9, trk: 21.2, rise0: 22.8, rise1: 31.2};     // つりばし：ねずみが おす → おちる → ひかり・レールが でる → うかびあがる
let T4 = {fire0: 18.6, fire1: 21.6};                                                       // ひみつこうじょう：ほのおの せきぞう
const T6 = {w0: 17.8};
// ---- せきぞう 10パターン（2026-12-06）：「おろかものめー！ ○○○！」 のとおりに ほんとうに おこる ----
const STK = ["fire", "fire", "heat", "fire", "spin", "ice", "cheese", "ice", "spin", "cheese", "wind", "bubble", "star", "heat", "wind", "bubble", "star", "fire", "ice", "cheese"];     // st0〜st19 の しゅるい（10〜19：かぜ・シャボンだま・ほしくず を ついか）
const REAC = {fire: ["s5g", "s5m"], heat: ["rh1", "s5m"], spin: ["rs1", "rm2"], ice: ["ri1", "rm2"], cheese: ["rc1", "rc2"], wind: ["rw1", "rm3"], bubble: ["rb1", "rm4"], star: ["rt1", "rm5"]};
const PAL = {fire: [1, .35, .1], heat: [1, .15, .08], spin: [.72, .42, 1], ice: [.5, .85, 1], cheese: [1, .88, .3], wind: [.7, 1, .8], bubble: [.6, .9, 1], star: [1, .95, .55]};
const statKind = (R) => STK[(R && R.st) | 0] || "fire";
function setStat(R){ const n = (R.st | 0), d = LINES["st" + n][2]; T4.fire0 = 15.6 + (n === 0 ? 3.0 : Math.max(2.4, d - 1.9)); T4.fire1 = T4.fire0 + 3; }                                                                       // フォンデュ：ねこの おたまの うずまき
const yo3 = (u) => u < T3.fall0 ? 0 : u < T3.bot ? -9 * Math.pow((u - T3.fall0) / (T3.bot - T3.fall0), 2) : u < T3.rise0 ? -9 + .1 * Math.sin((u - T3.bot) * 3) : -9 * (1 - ease((u - T3.rise0) / (T3.rise1 - T3.rise0)));
// レールの のぼり・くだりの かたむき（のぼりが プラス）。ジープの タイヤが レールから うかない ように、車体も おなじだけ かたむける
function slopeAt(sv){ if(!(sv >= 0)) return 0; const P = RP.P, a = P.at(Math.max(0, sv - 1.2)), b = P.at(Math.min(P.total - .01, sv + 1.2)); return Math.atan2(b[1] - a[1], Math.max(.05, Math.hypot(b[0] - a[0], b[2] - a[2]))); }
// そらの へやで、のりものを もちあげる ふうせん（じぶんの ジープも ほかの のりものも おなじ）。 ひとつ われたら のこりも そのまま
function skyBalloons(D, T, x0, y0, z0, u){
    for(let i = 0; i < 5; i++){ if(i === 2 && u > P10.pop0) continue; const a = i / 5 * TAU + .4, bob = Math.sin(T * 1.3 + i) * .18, x = x0 + Math.cos(a) * 1.5, z = z0 + Math.sin(a) * 1.5; D.push(SPR({m: "ch_bal", x, y: y0 + 3.6 + bob + (i % 2) * .3, z, yaw: T * .3 + i, sx: 2.8, sy: 2.8, sz: 2.8}, "ch_bal" + (i % 3), "c")); }
}
// ---- 2026-12-21：のりばの とびらから あるいて ジープに のりこむ（ホールの とびらの あと ワープ しない）----
const angN = (a, b) => { let d = (b - a) % (2 * Math.PI); if(d > Math.PI) d -= 2 * Math.PI; if(d < -Math.PI) d += 2 * Math.PI; return a + d; };
export const BW_DOOR = {x: -35, z: HALL.zb - 7.3};
// 2026-12-22：ホールの とびら → つうろ → のりばの とびら → ジープ を 一度も きらずに あるく（つうろは まち列がわと おなじ もの）
const VIN_ON = true, VV = 2.7, VPRE = 4.25 / VV;       // つうろの なかから はじまる（とびらの 手前 4.25m）。 あるく はやさは まち列と おなじ
const VZ0 = () => SZ + BW_DOOR.z + .1 + .2 - VEST.len;   // つうろの はじ（ローカル x=0）の z
function zoneIn(){ const a = ZONES.cheeseq, b = ZONES.cheese; if(a && b) ZONES.cheese_in = JSON.parse(JSON.stringify(a)); }
function zoneBlend(R, t){ const a = ZONES.cheese_in, b = ZONES.cheese; if(!a || !b) return "cheese"; const k = clamp((t - (QT - BWK - VPRE)) / 3.2, 0, 1), e = k * k * (3 - 2 * k);
    const mix = (x, y) => typeof x === "number" && typeof y === "number" ? x + (y - x) * e : Array.isArray(x) && Array.isArray(y) ? x.map((v, i) => mix(v, y[i])) : y;
    if(!R.zc0){ R.zc0 = JSON.parse(JSON.stringify(a)); } for(const key of Object.keys(b)){ if(key in R.zc0) a[key] = mix(R.zc0[key], b[key]); else a[key] = b[key]; } return k >= 1 ? "cheese" : "cheese_in"; }
function vestIn(D, T, open){   // つうろ（+x むきの ものを +z むきに まわして おく）
    const ox = SX + BW_DOOR.x, z0 = VZ0(), c = Math.cos(-Math.PI / 2), PSI = -Math.PI / 2;
    vestDyn({push(o){ const dx = o.x, dz = o.z; const q = Object.assign({}, o, {x: ox - dz, z: z0 + dx}); if(o.m) q.yaw = (o.yaw || 0) + PSI; D.push(q); }}, T, 0, 0, QTH.cheese && QTH.cheese.acc, open, false);
}
function boardWalk(R, t){
    const V = rideState(R, QT), yj = V.yaw + V.psi, E = [V.x - Math.sin(yj) * .45, V.y + 2.15, V.z - Math.cos(yj) * .45];
    const d0 = [SX + BW_DOOR.x, SZ + BW_DOOR.z + .55], p1 = [d0[0], V.z - 3.4], D = [E[0] + .5, V.z - 2.3];   // とびら → ホームの はし → ジープの よこ
    const tt = t - (QT - BWK);
    if(R.vin && tt < 0) return [d0[0], 1.62 + Math.sin(t * 9) * .03, d0[1] - VV * (-tt), 0, -.04];   // つうろの なか（まち列の さいごと おなじ はやさ）
    const u = clamp(tt / BW_WALK, 0, 1), w = ease(u), st = clamp((t - (QT - BWK) - BW_WALK) / (BWK - BW_WALK), 0, 1);
    const L1 = Math.hypot(p1[0] - d0[0], p1[1] - d0[1]), L2 = Math.hypot(D[0] - p1[0], D[1] - p1[1]), yawT = angN(0, yj);
    let dist = w * (L1 + L2);
    if(R.vin){ const Lt = L1 + L2, Td = clamp(2 * (BW_WALK - Lt / VV), .8, 4.5), v = Lt / (BW_WALK - Td / 2), tw = clamp(tt, 0, BW_WALK); dist = tw < BW_WALK - Td ? v * tw : Lt - v * Math.pow(BW_WALK - tw, 2) / (2 * Td); }   // とびらを とおる ときの はやさから そのまま つづけて ゆっくり とまる
    let x, z, yaw = 0;
    if(dist < L1){ x = lerp(d0[0], p1[0], dist / L1); z = lerp(d0[1], p1[1], dist / L1); }
    else { const k = (dist - L1) / L2; x = lerp(p1[0], D[0], k); z = lerp(p1[1], D[1], k); yaw = lerp(0, yawT * .45, ease(k)); }
    const bob = .03 * Math.sin(t * 6.5) * (st > 0 ? 0 : 1);
    if(st > 0){ const e = ease(st); return [lerp(D[0], E[0], e), lerp(1.62, E[1], e) - .12 * Math.sin(e * Math.PI), lerp(D[1], E[2], e), lerp(yawT * .45, angN(yawT * .45, yj), e), lerp(0, V.pitch * .6 - .07, e) - .1 * Math.sin(e * Math.PI)]; }
    return [x, 1.62 + bob, z, yaw, R.vin ? -.04 * (1 - ease(clamp(tt / 1.6, 0, 1))) : 0];
}
function rideState(R, t){
    const rt = t - QT - BT; let k = -1, u = 0, tau = 0, s = RP.sb[0];
    if(rt >= 0){ k = FIN; for(const i of R.ro) if(rt < R.tS[i] + SCN[i].dr){ k = i; break; } const ur = Math.min(rt - R.tS[k], SCN[k].dr); u = ur * SCN[k].d / SCN[k].dr; tau = clamp(ur / SCN[k].dr, 0, 1); s = RP.sb[k] + (RP.eb[k] - RP.sb[k]) * prog(k, tau); }
    let bk = 0, lk = 0, kick = 0;
    if(k === 0){   // いきなり バックに はいって、うしろの おおきな チーズに ぶつかる → あわてて ぜんしんで にげる
        const D0 = BUMP - 1.0, tE = clamp((u - D0) / (SCN[0].d - D0), 0, 1); s = RP.sb[0] + (RP.eb[0] - RP.sb[0]) * prog(0, tE);
        bk = u < .9 ? 0 : u < BUMP ? Math.pow((u - .9) / (BUMP - .9), 2) : 1 - ease(clamp((u - BUMP) / 2.8, 0, 1)); s -= BK * bk;
        lk = Math.PI * ease(clamp((u - 3.0) / .9, 0, 1)) * (1 - ease(clamp((u - 7.8) / 1.0, 0, 1))) - .55 * Math.PI * ease(clamp((u - 11.5) / .9, 0, 1)) * (1 - ease(clamp((u - 14.6) / .9, 0, 1)));
        kick = u > BUMP ? Math.exp(-(u - BUMP) * 2.4) : 0; }
    const P = RP.P, c = P.at(s), yaw = hdg(P, s, 1.0), yaw2 = hdg(P, s + 2.5, 1.0); let pitch = Math.atan2(P.at(Math.min(P.total - .01, s + 1.5))[1] - P.at(Math.max(0, s - 1.5))[1], 3);
    const v = rt < 0 ? 0 : bk > 0 ? 1 : clamp((P.at(Math.min(P.total - .01, s + .4))[0] !== c[0] || P.at(Math.min(P.total - .01, s + .4))[2] !== c[2]) ? 1 : 0, 0, 1);
    let psi = 0, roll = 0, fov = 70, yOff = 0, shake = false;
    const sn = Math.sin, E = ease;
    switch(k){
        case 0: psi = 0; shake = u > 4 && u < 28; roll = 0; fov = 70 + 8 * clamp(sn(tau * Math.PI), 0, 1); break;
        case 1: psi = 0; break;
        case 2: { // ターンテーブルの まんなかで ねずみが ハンドルを まわす → ジープが くるくる（じぶんでは まわらない）
            const a1 = E((u - T2.sp1) / 3.2), a2 = E((u - T2.sp2) / 3.2);
            psi = 2 * Math.PI * (a1 + a2); roll = (a1 > 0 && a1 < 1 ? .16 * sn(a1 * Math.PI) : 0) + (a2 > 0 && a2 < 1 ? .16 * sn(a2 * Math.PI) : 0); fov = 74;
            shake = u > T2.crank && u < T2.crank + .7; break; }
        case 3: { // ねずみに どんっと おされて つりばしから おちる！ → ひかりに つつまれ、レールが ぱっと あらわれて ふわふわ うかびあがる
            const fall = u > T3.fall0 && u < T3.bot ? E((u - T3.fall0) / (T3.bot - T3.fall0)) : 0, rise = u > T3.rise0 && u < T3.rise1 ? sn(clamp((u - T3.rise0) / (T3.rise1 - T3.rise0), 0, 1) * Math.PI) : 0;
            psi = 0; yOff = yo3(u);
            roll = .2 * clamp((u - T3.push) / .4, 0, 1) * (1 - clamp((u - T3.fall0 - .3) / .8, 0, 1));
            pitch += .32 * fall - .1 * rise; fov = 72 + 16 * fall + 4 * rise;
            shake = (u > T3.fall0 && u < T3.bot + .7); if(u > T3.push && u < T3.push + 1.1) kick = Math.exp(-(u - T3.push) * 3.2); break; }
        case 4: { const jx = (u - PIT.uJ0) / (PIT.uJ1 - PIT.uJ0); if(jx > 0 && jx < 1) yOff = 1.7 * sn(jx * Math.PI); if(u > PIT.uJ0 - .1 && u < PIT.uJ0 + .5) kick = Math.max(kick, .3 * Math.exp(-(u - PIT.uJ0) * 3)); if(u > PIT.uJ1 && u < PIT.uJ1 + 1.1) kick = Math.max(kick, .75 * Math.exp(-(u - PIT.uJ1) * 3.2)); }
            psi = 0; const sk4 = statKind(R);
            if(sk4 === "spin"){ const sp = E(clamp((u - T4.fire0 - .1) / 2.6, 0, 1)); psi += (R.sdir || 1) * TAU * sp; roll += (R.sdir || 1) * .18 * sn(sp * Math.PI); }   // 「まわれ まわれ」：ひだり／みぎ どちらかに 1しゅう
            const hit4 = sk4 === "fire" || sk4 === "heat" || sk4 === "ice" || sk4 === "wind";
            if(hit4 && u > T4.fire0 && u < T4.fire1) kick = Math.max(kick, (sk4 === "ice" ? .15 : sk4 === "wind" ? .25 : .35) * (.6 + .4 * sn(u * (sk4 === "ice" ? 30 : sk4 === "wind" ? 9 : 14))));
            if(sk4 === "wind" && u > T4.fire0 - .2 && u < T4.fire1 + .8) roll += .12 * sn((u - T4.fire0) * 3.2) * (1 - clamp((u - T4.fire1) / .8, 0, 1));   // かぜで ぐらぐら
            shake = shake || (hit4 && u > T4.fire0 && u < T4.fire1); break;
        case 5: { // ぐるぐるは ねこ（ハンドルを うばう）と ねずみ（ハンマーで カキーン）が やる：じぶんでは まわらない
            const sp1 = 0, sp2 = E((u - (T5.hit + .1)) / 2.0), dv = clamp(-pitch * 2.2, 0, 1), plunge = clamp((u - T5.drop0) / 1.0, 0, 1) * (1 - clamp((u - T5.bot) / 1.5, 0, 1));
            psi = 2 * Math.PI * sp1 + 2 * Math.PI * sp2; roll = (sp1 > 0 && sp1 < 1 ? .18 * sn(sp1 * Math.PI) : 0) + (sp2 > 0 && sp2 < 1 ? .18 * sn(sp2 * Math.PI) : 0);
            fov = 72 + 20 * plunge + 8 * dv + (u > T5.top0 && u < T5.top1 ? 4 : 0);
            shake = (u > T5.drop0 && u < T5.bot + .6) || (u > T5.hit && u < T5.hit + 1.0);
            if(u > T5.hit && u < T5.hit + 1.6) kick = Math.max(kick, Math.exp(-(u - T5.hit) * 3));
            break; }
        case 6: { // レールが ない：チーズの ながれに のって ベルトコンベアみたいに すべる。ぐるぐるは ねこが おたまで かきまぜた うずまきのせい
            const w = E((u - T6.w0) / 3.0), sw = w > 0 && w < 1;
            psi = 2 * Math.PI * w; roll = (sw ? .2 * sn(w * Math.PI) : 0); fov = 72 + (sw ? 6 * sn(w * Math.PI) : 0);
            shake = sw; if(u > TR.rip - .05 && u < TR.rip + 1.0){ shake = true; kick = Math.max(kick, .9 * Math.exp(-Math.max(0, u - TR.rip) * 3)); fov += 5 * Math.exp(-Math.max(0, u - TR.rip) * 4); }   // いたに ぶつかった！ ガクン と ゆれる
            break; }
        case 14: case 15: case 16: case 17: case 18: case 19: case 20: case 21: case 22: case 23: { const q = kitState(k, u); psi = q.psi; roll = q.roll; fov = q.fov; pitch += q.pitch; yOff = q.yOff; kick = Math.max(kick, q.kick); shake = q.shake; break; }
        case 7: case 8: case 9: case 10: case 11: case 12: { const q = plusState(k, u, R); psi = q.psi; roll = q.roll; fov = q.fov; yOff = q.yOff; pitch += q.pitch; kick = Math.max(kick, q.kick); shake = q.shake; break; }   // あたらしい 4つの へや（df-x-cheese-plus.js）
        case FIN: { // クラッカーの はんどうで ジープが くるっと 1かい てん（ねこが ひを つけた）。しゃしんの ときは まえを むく
            const a = E((u - T8.sp) / 2.6);
            psi = 2 * Math.PI * a; roll = (a > 0 && a < 1 ? .2 * sn(a * Math.PI) : 0);
            shake = u > T8.fire && u < T8.fire + 1.0; if(u > T8.fire && u < T8.fire + 1.6) kick = Math.max(kick, Math.exp(-(u - T8.fire) * 2.6)); break; }
    }
    if(k === 0 && lk > .3) fov = Math.max(fov, 76);
    if(k >= 0 && k < 14) psi += exitPsi(k, u, SCN[k].d);   // つぎの へやが「バックで はいる」ときは、おわりで くるっと うしろむきに（つなぎめで とつぜん バックに ならない）
    psi += R.steer || 0;      // プレイヤーが まわした ハンドル（じゆうに なんしゅうでも）
    if(isNorm(k)) kick = Math.max(kick, variKick(u * SCN[k].dr / SCN[k].d));   // しかけの どっきりの ゆれ
    // 2026-12-21：三つの扉の ひろま：レールが えらばれた 扉の ほうへ かたむく。 ジープも レールに そって よこへ（まえ・うしろの 車も おなじ レール）
    let lat7 = 0, dy7 = 0;
    if(k >= 0 && (LG[k] || k) === 7){ const uO = R.V && R.V.k === k ? R.V.u : u, rr = s - sAt(k, P7.hold0), Lt = doorTilt(R, uO); lat7 = Lt * doorBump(rr); dy7 = -Math.atan(Lt * (doorBump(rr + .5) - doorBump(rr - .5))); }
    return {k, u, tau, s, x: c[0] - Math.cos(yaw) * lat7, y: c[1] + yOff, z: c[2] + Math.sin(yaw) * lat7, yaw: yaw + dy7, yaw2: yaw2 + dy7, pitch, psi, roll, fov, yOff, v, shake: shake || kick > .05, rt, lk, kick, bk, lat: lat7};
}

// ---------- 場面0：バックで ぶつかって、おおきな チーズに おいかけられる ----------
// チーズの いち（みちの s）。ぶつかるまでは うしろに とまっていて、ぶつかったら ころがって ジープを おいかける。さいごは ジープの よこを ぬけて、まえの ゲートに ぶつかる
function wheel0(V){
    const u = V.u, sb0 = RP.sb[0], sw0 = sb0 - BK - 1.6 - WR, crashS = RP.eb[0] - 7, sv = V.s;
    const gm = u < 9 ? G0 : lerp(G0, -16, ease((u - 9) / 13)), chase = sw0 + .5 * 3.6 * Math.pow(Math.max(0, u - BUMP - .6), 2);
    const sw = u <= BUMP + .6 ? sw0 : Math.max(sw0, Math.min(chase, sv - gm)), gap = sv - sw, lat = 4.4 * Math.exp(-Math.pow(gap / 8, 2)) * ease(clamp((u - 9) / 3, 0, 1));
    return {sw, gap, lat, crashS, sw0, rolling: u > BUMP + .6};
}
// ---------- インディ・ジョーンズ ふうの ドタバタ（2026-12-05）----------
//  ・場面ごとに「ガタン！ ぐらっ！ ストン！」の あばれ（df-x-thrill.js）＋ ガクと ミミの ひめい ＋ ホコリの フラッシュ
//  ・おおきな チーズの いわが ごろごろ おいかけて くる（場面1・4・6）。 ぎりぎりで よこを ごーっと ぬけていく
const CMIX = {lurch: 3, whip: 3, jolt: 4, bank: 2};      // 「ストンと したに おちる」ゆれは なし（おちるのは つりばしの 場面だけ）
const BOUL = {1: [3.5, 17], 4: [4, 16], 6: [3, 14.5]};      // 場面 → いわが おいかけて くる じかん（u びょう）
// ---- 会話に でてくる ことを ほんとうに おこす しかけ ----
const SPK = {u0: 19.6, uC: 21.4, end: 25.2};                 // 場面1：「とげとげの わなが でたわー！」 ゆかから とげが ぴょこぴょこ
const WB = {uL: 30.2, dt: 1.05, gap: .22};                    // 場面1：「かべが くずれるー！ ぬけろー！」 かべが ドミノみたいに たおれて くだける
const PIT = {uV: 7.4, uJ0: 8.9, uJ1: 10.7};                    // 場面4：「おとしあなだー！ ミミ、ジャンプ！」 おとしあなの うえを ジャンプ
const sAt = (k, u) => RP.sb[k] + (RP.eb[k] - RP.sb[k]) * prog(k, clamp(u / SCN[k].d, 0, 1));
function wallZone(){ ensure(); const s = sAt(1, WB.uL + 1.0); return [s - 7.4, s + 7.4, s]; }
const BOOMS = ["ガタガタッ！", "ドスン！", "ゴゴゴゴッ！", "ひゃあっ！", "ガクン！", "ぐらぐらっ！"];
function boulder(V){
    const w = BOUL[V.k]; if(!w || V.u < w[0] || V.u > w[1] + 2.2) return null; const ph = (V.u - w[0]) / (w[1] - w[0]);
    const gap = ph < .78 ? lerp(46, 6.5, ease(ph / .78)) : lerp(6.5, -30, ease((ph - .78) / .3)), lat = ph < .72 ? 0 : (V.k % 2 ? 1 : -1) * 4.8 * ease((ph - .72) / .2) * (1 - ease((ph - 1.0) / .12));
    return {gap, lat, ph, vis: clamp(1 - (ph - 1.05) / .12, 0, 1)};
}
function canSay(R, m){ const vs = voiceState(), nx = R.ev[R.evi]; return !vs.cur && !vs.queued.length && !(nx && nx[0] - R.t < (m || 2.8)) && R.boarded; }
function sayJ(g, R, id){ const L = TL[id]; if(L) speak(g, R, "cheese_" + id, L[0], L[1], L[2]); }
function thrillTick(g, R, V){
    const k = V.k; if(k < 0 || R.fin) return; R.ce = R.ce || {};
    if(!R.ce[k]){
        const d = SCN[k].d; let ev = plan(k * 53 + ((R.pho | 0) % 7) + 9, 3, k === FIN ? 11 : d - 3, 4.4, CMIX, 3);
        const bad = k === 0 ? [0, 18] : k === 1 ? [SPK.u0 - 1.5, WB.uL + 4] : k === 4 ? [PIT.uV - 1, PIT.uJ1 + 1.5] : k === 2 ? [T2.crank - 1, T2.sp2 + 3.6] : k === 3 ? [T3.push - 1.5, T3.rise0 + .5] : k === 5 ? [T5.drop0 - 2.5, T5.bot + 2] : k === 6 ? [TR.a - 1, TR.end + 1] : k === 7 ? [P7.hold0 - 1, P7.pass + 2] : k === 8 ? [P8.btn - 1, 40] : k === 11 ? [P9.fl0 - 1, 34] : k === 12 ? [P10.pop0 - 1.5, P10.pop1 + 2] : null;   // もともと しかけの ある ところは さける
        if(bad) ev = ev.filter((e) => e.t + e.d < bad[0] || e.t > bad[1]);
        R.ce[k] = ev;
    }
    R.cc = chaosAt(R.ce[k], V.u, true);
    const b = boulder(V); R.bs = b ? clamp(1 - (b.gap - 4) / 30, 0, 1) * (b.vis > .5 ? 1 : 0) * .9 : 0;
    chaosFire(R.ce[k], V.u, (e) => {
        const K = e.k; g.sfx(K === "drop" ? "whomp" : K === "jolt" ? "thunk" : "boing"); if(K === "drop") g.sfx("rumble");
        flash(R, K === "drop" ? .5 : .22, "#ffe2a8"); impactFx(g, "cheese", K, {noWord: ((e.id + k) % 2) === 0 || (R.h && R.h.boom && parseFloat(R.h.boom.style.opacity || "0") > .3)}); if(((e.id + k) % 2) === 0) boom(R, BOOMS[(e.id * 5 + k) % BOOMS.length]);
        try{ if(navigator.vibrate) navigator.vibrate(K === "drop" ? [80, 40, 120] : [40, 30, 60]); }catch(_e){}
        if(!canSay(R, 3)) return; const U = R.usedJ || (R.usedJ = new Set()), left = CHEESE_SHOUT[K].filter((i) => !U.has(i)); if(!left.length) return;   // おなじ せりふは 1回の ライドで 1どだけ
        const id = shout(left, U, Math.random); sayJ(g, R, id);
    });
    // いわ：ごろごろ の ひびき・おいついた ときの ひめい
    if(b){
        const X = R.sx || (R.sx = {}), kk = "bl" + k; if(!X[kk + "s"]){ X[kk + "s"] = 1; g.sfx("rumble"); impactFx(g, "cheese", "boulder", {noWord: true}); boom(R, "ゴロゴロゴロッ！"); flash(R, .3, "#ffd9a0"); const id = k === 1 ? "j03" : k === 4 ? "j08" : "j09"; if(canSay(R, 3.2) && !(R.usedJ || (R.usedJ = new Set())).has(id)){ R.usedJ.add(id); sayJ(g, R, id); } }
        for(let q = 0; q < 14; q++){ const at = BOUL[k][0] + q * .95; if(at < BOUL[k][1]) if(!X[kk + "r" + q] && V.u >= at){ X[kk + "r" + q] = 1; g.sfx("rumble"); } }
        if(b.ph > .78 && !X[kk + "p"]){ X[kk + "p"] = 1; g.sfx("whoosh"); g.sfx("smash"); flash(R, .6, "#fff0c0"); boom(R, "ぎりぎりセーフ！"); if(canSay(R, 2.6) && !(R.usedJ || (R.usedJ = new Set())).has("j04")){ R.usedJ.add("j04"); sayJ(g, R, "j04"); } }
    }
}
// ---- 場面1：とげとげの わな／くずれる かべ ----
//  ・とげ：ゆかの りょうがわから ぴょこぴょこ でてくる（ジープは まんなかを とおる）
//  ・かべ：みちの みぎがわの かべが ぐらぐら ゆれて、ドミノみたいに みちへ たおれて くだけ、がれきと ほこりが とびちる。ジープは その なかを つきぬける
function wallGags(D, V, T){
    const u = V.u, zc = wallZone()[2];
    // とげ
    { const sc = sAt(1, SPK.uC);
        for(let r = 0; r < 7; r++) for(const sd of [-1, 1]){
            const t0 = SPK.u0 + (6 - r) * .13 + (sd > 0 ? .05 : 0), up = clamp((u - t0) / .28, 0, 1), dn = clamp((u - (SPK.end + r * .08)) / .5, 0, 1); let h = ease(up) * (1 - ease(dn)); if(up > 0 && up < 1) h *= 1 + .25 * Math.sin(up * Math.PI);
            if(h < .02) continue; const p = pp(sc + (r - 3) * 2.5, sd * 2.3, 0); D.push({m: "ch_spike", x: p.x, y: p.y, z: p.z, yaw: p.yaw, sy: h, sx: 1, sz: 1});
            if(up > 0 && up < .6) D.push({s: "glow", x: p.x, y: p.y + .3, z: p.z, w: 1.4, h: .8, c: [1, .95, .7], a: .6 * (1 - up / .6)}); } }
    // かべ
    for(let i = 0; i < 4; i++){
        const si = zc - 7.4 + 1.85 + 3.7 * i, st = WB.uL - WB.dt + (i - 1.5) * WB.gap, tt = u - st, p = pp(si, 6.8, 0), th = p.yaw - Math.PI / 2;
        if(tt < WB.dt){
            let rx = 0; if(tt < 0){ if(tt > -1.5) rx = .03 * Math.sin(T * 38 + i * 2) * (1 + (-tt < 1 ? 1 : 0)); } else rx = -Math.PI / 2 * Math.pow(tt / WB.dt, 1.7);
            D.push({m: "ch_wslab", x: p.x, y: p.y, z: p.z, yaw: th, rx});
            if(tt > -1.6){ for(let q = 0; q < 3; q++){ const ph = (T * .9 + q * .33 + i * .17) % 1, f = pp(si + (q - 1) * 1.1, 6.2 - ph * .6, 5.4 - ph * 5.2); D.push({m: "ch_brick", x: f.x, y: f.y, z: f.z, yaw: T * 4 + q, rx: T * 5, sx: .35, sy: .35, sz: .35}); }   // ぱらぱら こまかい かけらが おちる
                const dh = pp(si, 6.2, 5.6); D.push({s: "glow", x: dh.x, y: dh.y, z: dh.z, w: 2.4 + (tt + 1.6) * 1.2, h: 1.6, c: [.9, .78, .55], a: .3}); }
            continue;
        }
        const tau = tt - WB.dt;                                // たおれて くだけた あと
        { const pc = pp(si, 3.8, .6); if(tau < 2.2){ const k = tau / 2.2; D.push({s: "glow", x: pc.x, y: pc.y + 1.2 + tau * 1.6, z: pc.z, w: 5 + tau * 9, h: 4 + tau * 5, c: [.92, .8, .58], a: .62 * (1 - k)}); D.push({s: "glow", x: pc.x, y: pc.y + 3, z: pc.z, w: 3 + tau * 5, h: 3 + tau * 4, c: [1, .95, .8], a: .4 * Math.max(0, 1 - tau / .8)}); } }
        for(let j = 0; j < 9; j++){
            const fw = (j % 5 - 2) * 1.0, l0 = 3.8 + ((j % 3) - 1) * 1.7, vl = (j % 2 ? -1 : 1) * (.9 + (j % 3) * .8), vy = 3.2 + (j % 4) * 1.5, ty = Math.min(tau, 1.9), keep = j < 5;
            let y = .55 + vy * ty - 4.6 * ty * ty; if(y < .35){ y = .35; } const rest = tau > 1.4 && y <= .36, lat = clamp(l0 + vl * Math.min(tau, 1.3) * (rest ? .5 : 1), 1.7, 8), sc = keep ? 1 : (tau < 1.8 ? 1 : Math.max(0, 1 - (tau - 1.8) / .6));
            if(sc <= 0) continue; const f = pp(si + fw + (tau < 1.4 ? fw * tau * .6 : fw * .84), lat, y - (rest ? 0 : 0)); D.push({m: "ch_brick", x: f.x, y: f.y, z: f.z, yaw: j * 1.3 + (rest ? 0 : T * 6), rx: rest ? 0 : T * 7, sx: 1.25 * sc, sy: 1.25 * sc, sz: 1.25 * sc});
        }
    }
}
// ---- 場面4：おとしあな（ジープは ジャンプで とびこえる）----
// ---- だまし絵 → びっくりばこ（場面6 フォンデュの かわ・2026-12-09）----
//  ひらけた みちの「えが かかれた いた」が まえに あらわれる → ジープが つっこむと ビリッ！ とやぶれて → びっくりばこが ビヨーン！ と とびだす
const TR = {a: 26.0, rip: 31.4, end: 33.2};   // 2026-12-20：場面6は「だまし絵」だけ（びっくりばこは フィナーレの クラッカーの まえへ）
const FJ = {a: 5.5, pop: 5.9, end: 9.3};          // フィナーレ：クラッカーの まえの びっくりばこ   // 場面6は 声が ずっと つづくので、字幕は 出さず「ふきだしの もじ・効果音・演出」だけで あらわす
const trickS = () => sAt(6, TR.rip) + .2;   // 2026-12-20：ジープの はなさきが いたに ふれた しゅんかんに やぶれる（まえは 1.1m てまえで きえて、すりぬけた ように 見えた）
function trickGag(D, V, T){
    const u = V.u; if(u < TR.a - 1 || u > TR.end + 1.2) return;
    const sB = trickS();
    if(u < TR.rip){   // だまし絵の いた：ふわっと あらわれて ゆらゆら（ゆれは しない・ひかりが ゆらぐ だけ）
        const k = ease(clamp((u - TR.a) / .7, 0, 1)), p = pp(sB, 0, 0), sc = 3.9 * k;
        D.push(SPR({m: "ch_trick", x: p.x, y: p.y + 2.3 * k, z: p.z, yaw: p.yaw, sx: 1, sy: sc / 1.656, sz: 1}, "ch_trick", "c"));
        if(k > .2) for(let q = 0; q < 6; q++){ const a = T * 1.4 + q / 6 * TAU; D.push({s: "star", x: p.x + Math.cos(a) * 4.4, y: p.y + 2.3 + Math.sin(a * 1.3) * 1.5, z: p.z + Math.sin(a) * 1.4, w: .45, h: .45, c: [1, .9, .5], a: .8 * k}); }
        return;
    }
    const tt = u - TR.rip;
    if(tt < 1.4) for(let i = 0; i < 16; i++){ const a = i / 16 * TAU + i, r = tt * (3 + (i % 4)), q = pp(sB, Math.cos(a) * r * .9, 1.6 + Math.sin(a * 2) * r * .5 - tt * tt * .6); D.push({s: i % 2 ? "star" : "glow", x: q.x, y: q.y, z: q.z, w: .5 + (i % 3) * .15, h: .5 + (i % 3) * .15, c: i % 3 === 0 ? [1, .85, .3] : i % 3 === 1 ? [.6, .85, 1] : [1, .6, .8], a: Math.max(0, 1 - tt / 1.4)}); }   // やぶれた かみ ふぶき
}
// びっくりばこ（フィナーレ・クラッカーの まえ）：はこの ふたが ぱかっ → ばねが ビヨーン！ → チーズおじさんが ぴょこぴょこ → ひっこむ
function jackGag(D, p, tt, dn, T){
    const sc = 1.3 * (1 - dn * .85), up = ease(clamp((tt - .25) / .5, 0, 1));
    const x = clamp((tt - .3) / 1.1, 0, 1), el = x <= 0 ? 0 : 1 - Math.exp(-5.2 * x) * Math.cos(x * 12.5), ext = (.15 + 1.75 * Math.max(0, el)) * (1 - dn * .9);
    D.push({m: "ch_jackbox", x: p.x, y: p.y, z: p.z, yaw: p.yaw + Math.PI, sx: sc, sy: sc, sz: sc});
    D.push({m: "ch_jackspring", x: p.x, y: p.y + .98 * sc, z: p.z, yaw: p.yaw, sx: sc, sy: sc * ext, sz: sc});
    const hy = p.y + .98 * sc + .96 * sc * ext + .72 * sc, wig = Math.sin(T * 6.5) * .14 * up * (1 - dn);
    D.push({m: "ch_jackhead", x: p.x + Math.cos(p.yaw) * wig * 3, y: hy, z: p.z - Math.sin(p.yaw) * wig * 3, yaw: p.yaw + Math.PI + wig * 1.6, sx: sc * 1.1, sy: sc * 1.1, sz: sc * 1.1});
    if(tt > 0 && tt < 1.4) for(let i = 0; i < 12; i++){ const a = i / 12 * TAU + i, r = tt * (2 + (i % 4)); D.push({s: i % 2 ? "star" : "glow", x: p.x + Math.cos(a) * r, y: p.y + 1.2 + Math.sin(a * 2) * r * .4 - tt * tt * .6, z: p.z + Math.sin(a) * r, w: .5, h: .5, c: i % 3 === 0 ? [1, .85, .3] : [1, .6, .8], a: Math.max(0, 1 - tt / 1.4)}); }
    if(up > .6 && dn < .8) for(let i = 0; i < 6; i++){ const a = T * 3 + i / 6 * TAU; D.push({s: "star", x: p.x + Math.cos(a) * 1.5 * sc, y: hy + .2 + Math.sin(a * 2) * .3, z: p.z + Math.sin(a) * 1.5 * sc, w: .4, h: .4, c: [1, .9, .4], a: 1}); }
}
function pitGag(D, V, T){
    const sc = sAt(4, (PIT.uJ0 + PIT.uJ1) / 2), p = pp(sc, 0, 0); D.push({m: "ch_pit", x: p.x, y: p.y, z: p.z, yaw: p.yaw - Math.PI / 2});
    const u = V.u; if(u > PIT.uV - 2 && u < PIT.uJ1 + 2){ for(let q = 0; q < 6; q++){ const ph = (T * .7 + q * .17) % 1, a = q / 6 * TAU, f = pp(sc + Math.sin(a) * 1.8, Math.cos(a) * 1.4, .4 + ph * 2.2); D.push({s: "glow", x: f.x, y: f.y, z: f.z, w: 1.2 + ph, h: 1.2 + ph, c: [.4, .3, .25], a: .35 * (1 - ph)}); } }   // あなから ふきあがる くらい けむり
    if(u > PIT.uJ0 && u < PIT.uJ1 + 1.2){ const tj = u - PIT.uJ1; if(tj > -.15 && tj < 1.2){ const f = pp(V.s - 1.2, 0, .3); D.push({s: "glow", x: f.x, y: f.y, z: f.z, w: 3 + tj * 6, h: 1.6, c: [.9, .8, .6], a: .5 * Math.max(0, 1 - tj / 1.1)}); } }   // ちゃくちの ほこり
}

function boulderDraw(D, V, T){
    const b = boulder(V); if(!b || b.vis <= 0) return; const sv = V.s, s = sv - b.gap, w = pp(s, b.lat, WR), sc = WSS * b.vis * 1.15;
    D.push(SPR({m: "ch_wheel", x: w.x, y: w.y + Math.abs(Math.sin(T * 9)) * .12, z: w.z, yaw: w.yaw, rx: s / WR, sx: sc * 1.4, sy: sc, sz: sc * 1.4}, "ch_wheel", "c"));
    D.push({s: "glow", x: w.x, y: w.y + 1.2, z: w.z, w: 8, h: 8, c: [1, .85, .3], a: .24 * b.vis});
    for(let i = 0; i < 9; i++){ const back = pp(s - 2.4 - i * 1.5, Math.sin(i * 2.3 + T * 5) * 1.6 + b.lat, .4 + ((T * 2.2 + i * .37) % 1) * 1.8), fd = 1 - i / 9; D.push({s: "glow", x: back.x, y: back.y, z: back.z, w: 1.8 + i * .4, h: 1.4 + i * .3, c: [.9, .78, .55], a: .42 * fd * b.vis}); }
}
// 画面ぜんたいの フラッシュ：まっしろは NG（2026-12-11）。つよさは さいだい .32、白っぽい 色は あたたかい 黄色に。
const SOFT_MAX = .32, whitish = (c) => { const m = String(c || "#fff8d8").replace("#", ""); const v = m.length === 3 ? m.split("").map((x) => parseInt(x + x, 16)) : [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16)); return (v[0] + v[1] + v[2]) / 3 > 215; };
function flash(R, a, c){ const f = R.h && R.h.flash; if(!f) return; a = Math.min(+a || 0, SOFT_MAX); if(whitish(c)) c = "#ffd890"; f.style.transition = "none"; f.style.background = c || "#ffd890"; f.style.opacity = String(a); setTimeout(() => { f.style.transition = "opacity .8s ease-out"; f.style.opacity = "0"; }, 60); }
function boom(R, text){ const b = R.h && R.h.boom; if(!b) return; try{ for(const w of document.querySelectorAll("#dfImpact > div")) if(w.textContent.trim()) w.style.visibility = "hidden"; }catch(_e){}
    /* ふきだしの もじが 2つ かさならない／ながい もじは はばに おさまる */ (b._t || []).forEach(clearTimeout); b.textContent = text; b.style.fontSize = "min(clamp(34px,10vw,92px)," + (74 / Math.max(8, text.length)).toFixed(2) + "vw)";   // ながい もじは がめんの はばに おさまるよう ちいさく（スマホの たて向きでも 切れない）
    b.style.transition = "none"; b.style.opacity = "1"; b.style.transform = "translate(-50%,-50%) scale(.4) rotate(-8deg)";
    b._t = [setTimeout(() => { b.style.transition = "transform .28s cubic-bezier(.2,1.6,.4,1)"; b.style.transform = "translate(-50%,-50%) scale(1.15) rotate(3deg)"; }, 40), setTimeout(() => { b.style.transition = "opacity .5s"; b.style.opacity = "0"; }, text.length <= 2 ? 520 : 1300)]; }
function scene0fx(g, R, V){
    const u = V.u, X = R.sx || (R.sx = {}), once = (k, at, fn) => { if(!X[k] && u >= at){ X[k] = 1; fn(); } };
    for(const a of [1.0, 1.9, 2.8, 3.7]) once("al" + a, a, () => g.sfx("alarm"));      // バックの ピーピー
    once("crash", BUMP, () => { g.sfx("crash"); impactFx(g, "cheese", "crash", {noWord: true}); flash(R, .95); boom(R, "ガッシャーン！"); try{ if(navigator.vibrate) navigator.vibrate([70, 40, 140]); }catch(_e){} });
    once("boing", BUMP + .45, () => g.sfx("boing"));
    for(let q = 0; q < 18; q++){ const at = BUMP + .6 + q * 1.15; if(at < 23.5) once("rb" + q, at, () => g.sfx("rumble")); }
    const W = wheel0(V);
    if(W.sw >= W.crashS) once("gate", u, () => { g.sfx("smash"); flash(R, .8); boom(R, "バッコーン！"); try{ if(navigator.vibrate) navigator.vibrate([90, 40, 180]); }catch(_e){} });
}

// ---------- 場面ごとの 効果音・フラッシュ（ガクと ミミの いる 場面の ひとつずつ）----------
const FX = {};
function sceneFx(g, R, V){
    { const u0 = V.u, X0 = R.sx || (R.sx = {}); if(V.k >= 0 && V.k < 14 && exitBack(V.k) && !X0[V.k + "_exb"] && u0 >= SCN[V.k].d - 3.6){ X0[V.k + "_exb"] = 1; g.sfx("whoosh"); boom(R, "次は バックで はいるよ！ くるっ！"); flash(R, .22, "#ffffff"); } }   // つぎの へやへ「うしろむきで」入ることを、さきに おしえる
    if(V.k === 0) return scene0fx(g, R, V);
    const u = V.u, X = R.sx || (R.sx = {}), once = (key, at, fn) => { const kk = V.k + "_" + key; if(!X[kk] && u >= at){ X[kk] = 1; fn(); } };
    dropFx(g, R, V, u, once);
    const f = FX[V.k]; if(f) f(g, R, V, u, once);
    if(V.k >= 0) variFx(VC, g, R, V, u * SCN[V.k].dr / SCN[V.k].d, once);   // へやごとの しかけ（100エリア）
    seasonFx(g, R, V, u, once);   // きせつの 「どーん」
}
// きゅうこうかの はくりょく（スピード線・パシャッと しゃしん・チーズの かけら）：場面3（つりばしから おちる）と 場面5（ずどーんと おちる）
function dropFx(g, R, V, u, once){
    const w = V.k === 3 ? [T3.fall0, T3.bot] : V.k === 5 ? [T5.drop0, T5.bot] : V.k === 8 ? [P8.slide0 + .3, P8.slide1] : null, on = w && u > w[0] && u < w[1];
    R.slA += ((on ? 1 : 0) - R.slA) * .22; speedLines(R, R.slA, "rgba(255,226,120,.8)");
    if(!w) return;
    // しゃしんは ライドで 1回だけ：さいごの おおきな 「ずどーん」の おちる しゅんかん（場面5）。 へんがお 100パターンの どれかが でる
    if(V.k === 5) once("shot", w[0] + 1.0, () => { const p = R.pho | 0, seen = (g.sv.chPhotos = (g.sv.chPhotos || []).filter((x) => x >= 0 && x < NPHOTO)), first = seen.indexOf(p) < 0; if(first) seen.push(p); g.save(); R.fallShot = {n: seen.length, first};   // ゴールで もういちど みせる
        dropPhoto(R, {title: "ずどーん！ へんがお ショット", sub: "🧀 へんがお " + seen.length + "/" + NPHOTO + (first ? "　🆕" : ""), faces: photoFace(p), bg: photoFrame(p)[0], hold: 5600, soft: true, flashFn: (a, c) => flash(R, a, c), sfx: () => g.sfx("shutter")}); });
    once("wv", w[1], () => { confetti(R, ["🧀", "✨", "🧀", "⭐"], 22, "burst"); });   // ほらあなの なか：みずの しぶきは ださない（バードスプラッシュの さいごの おちる ところだけ）
}
// 場面2（ターンテーブル）：ねずみが ハンドルを ガチャガチャ まわす → ジープが くるくる
FX[2] = (g, R, V, u, once) => {
    once("cr", T2.crank, () => { g.sfx("clack"); g.sfx("thunk"); boom(R, "ガチャン！"); });
    for(let q = 0; q < 10; q++) once("tk" + q, T2.crank + .7 + q * .85, () => g.sfx("tick"));
    for(const [k, a] of [["a", T2.sp1], ["b", T2.sp2]]){ once("w" + k, a + .3, () => g.sfx("whoosh")); once("v" + k, a + 1.7, () => g.sfx("whoosh")); }
    once("dn", T2.sp2 + 3.3, () => g.sfx("boing"));
    once("c1", T2.sp1 + .2, () => { g.sfx("sparkle"); boom(R, "ぎゅいーん！ ぐるぐる〜！"); flash(R, .22, "#ffb0e0"); confetti(R, ["⭐", "✨", "🌈", "🎉"], 18, "burst"); });
    once("c2", T2.sp2 + .2, () => { g.sfx("sparkle"); boom(R, "ぶんぶんぶ〜ん！"); flash(R, .22, "#a8e8ff"); confetti(R, ["🌟", "💫", "🎊", "✨"], 22, "burst"); });
    once("c3", T2.sp2 + 3.6, () => { g.sfx("sparkle"); boom(R, "きらきら☆フィニッシュ！"); confetti(R, ["🧀", "⭐", "🌈", "✨"], 24, "burst"); });
};
// 場面3（つりばし）：ねずみが どんっ → おちる → ひかりの レール → ふわふわ
FX[3] = (g, R, V, u, once) => {
    for(let q = 0; q < 5; q++) once("cr" + q, 1 + q * 2.6, () => g.sfx("tick"));
    once("push", T3.push, () => { g.sfx("thunk"); boom(R, "どんっ！"); flash(R, .3); try{ if(navigator.vibrate) navigator.vibrate([60, 30, 100]); }catch(_e){} });
    once("snap", T3.fall0 - .1, () => g.sfx("crash"));
    once("fall", T3.fall0, () => { g.sfx("fall"); });
    once("glow", T3.bot - .2, () => { g.sfx("sparkle"); flash(R, .5); });
    once("trk", T3.trk, () => { g.sfx("chime"); g.sfx("sparkle"); flash(R, .55); boom(R, "ぱあぁっ！"); });
    for(let q = 0; q < 6; q++) once("lf" + q, T3.rise0 + q * 1.3, () => g.sfx("lift"));
    once("top", T3.rise1, () => { g.sfx("chime"); });
};
// 場面1（かべの めいろ）：とげとげの わな → かべが くずれる
FX[1] = (g, R, V, u, once) => {
    once("sp0", SPK.u0 - .2, () => { sayJ(g, R, "j07"); });
    once("sp1", SPK.u0 + .05, () => { g.sfx("thunk"); g.sfx("boing"); boom(R, "ジャキーン！"); flash(R, .25, "#e8f0ff"); try{ if(navigator.vibrate) navigator.vibrate([40, 30, 60]); }catch(_e){} });
    once("sp2", SPK.end, () => g.sfx("plop"));
    const st0 = WB.uL - WB.dt - 1.5 * WB.gap;
    once("w0", st0 - 1.5, () => { g.sfx("rumble"); });
    once("w1", st0 - .55, () => { sayJ(g, R, "j12"); g.sfx("rumble"); boom(R, "ガラガラ…！"); });
    for(let i = 0; i < 4; i++) once("wl" + i, WB.uL - WB.dt + (i - 1.5) * WB.gap + WB.dt, () => { g.sfx(i % 2 ? "crash" : "smash"); if(i === 1){ flash(R, .7, "#fff0c8"); boom(R, "ドッシャーン！"); try{ if(navigator.vibrate) navigator.vibrate([90, 40, 160]); }catch(_e){} } });
    once("w2", WB.uL + 1.2, () => { g.sfx("whoosh"); g.sfx("rumble"); });
};
// 場面4（ひみつこうじょう）：ほのおを ふく せきぞう！
FX[4] = (g, R, V, u, once) => {
    once("pv", PIT.uV, () => sayJ(g, R, "j02"));
    once("pj", PIT.uJ0, () => { g.sfx("boing"); g.sfx("whoosh"); boom(R, "ジャンプ！"); });
    once("pl", PIT.uJ1, () => { g.sfx("thunk"); flash(R, .25, "#ffe2a8"); });
    const K = statKind(R), vib = (p) => { try{ if(navigator.vibrate) navigator.vibrate(p); }catch(_e){} };
    once("rum", T4.fire0 - 3.4, () => g.sfx("rumble")); once("gl", T4.fire0 - 1.3, () => { g.sfx("thunk"); g.sfx("boing"); });
    if(K === "fire" || K === "heat"){
        once("fire", T4.fire0, () => { g.sfx("fire"); boom(R, K === "heat" ? "あっつーい！" : "ゴォォォッ！"); flash(R, .55, K === "heat" ? "#ff7a3a" : "#ffe2a8"); vib([120, 40, 160]); });
        once("fire2", T4.fire0 + 1.4, () => { g.sfx("fire"); if(K === "heat") flash(R, .3, "#ff5a2a"); });
        if(K === "heat") once("fire3", T4.fire0 + 2.4, () => flash(R, .3, "#ff8a3a"));
    } else if(K === "ice"){
        once("fire", T4.fire0, () => { g.sfx("chime"); g.sfx("sparkle"); boom(R, "ピキーン！"); flash(R, .6, "#cfefff"); vib([60, 30, 60]); });
        once("ice2", T4.fire0 + 1.0, () => { g.sfx("sparkle"); flash(R, .3, "#bfe8ff"); }); once("ice3", T4.fire0 + 2.1, () => { g.sfx("chime"); flash(R, .25, "#bfe8ff"); });
    } else if(K === "spin"){
        once("fire", T4.fire0, () => { g.sfx("whoosh"); g.sfx("sparkle"); boom(R, "まわれ まわれ！"); flash(R, .4, "#e0c8ff"); });
        once("sp2", T4.fire0 + 1.0, () => g.sfx("whoosh")); once("sp3", T4.fire0 + 2.2, () => g.sfx("boing"));
    } else if(K === "wind"){
        once("fire", T4.fire0, () => { g.sfx("whoosh"); g.sfx("rumble"); boom(R, "ビュオォォッ！"); flash(R, .3, "#d8ffe8"); vib([60, 40, 100]); });
        once("w2", T4.fire0 + 1.0, () => g.sfx("whoosh")); once("w3", T4.fire0 + 2.0, () => { g.sfx("whoosh"); g.sfx("thunk"); });
    } else if(K === "bubble"){
        once("fire", T4.fire0, () => { g.sfx("sparkle"); g.sfx("plop"); boom(R, "ぷかぷか〜！"); flash(R, .3, "#cfefff"); vib([30, 30, 50]); });
        for(let q = 0; q < 5; q++) once("bp" + q, T4.fire0 + .5 + q * .55, () => g.sfx(q % 2 ? "plop" : "pop"));
    } else if(K === "star"){
        once("fire", T4.fire0, () => { g.sfx("chime"); g.sfx("sparkle"); boom(R, "キラキラキラ！"); flash(R, .4, "#fff4b0"); vib([40, 30, 70]); });
        once("st2", T4.fire0 + 1.0, () => g.sfx("sparkle")); once("st3", T4.fire0 + 2.0, () => g.sfx("chime"));
    } else {
        once("fire", T4.fire0, () => { g.sfx("sparkle"); g.sfx("boing"); g.sfx("chime"); boom(R, "ぽーん！ チーズ！"); flash(R, .5, "#fff0a0"); vib([40, 30, 80]); });
        once("ch2", T4.fire0 + .6, () => g.sfx("thunk")); once("ch3", T4.fire1 + 1.8, () => { g.sfx("plop"); g.sfx("sparkle"); });
    }
    once("end", T4.fire1 + .2, () => { g.sfx("plop"); });
};
// 場面6（フォンデュの かわ）：レールが ない。チーズの ながれに のって ぬるぬる すべる
FX[6] = (g, R, V, u, once) => {
    // だまし絵 → びっくりばこ
    once("tr0", TR.a, () => { g.sfx("sparkle"); g.sfx("chime"); boom(R, "あれっ？ 出口！？"); });
    once("tr1", TR.a + 3.0, () => { g.sfx("clue"); boom(R, "なんだか ぺったんこ…？"); });
    once("tr2", TR.rip - 1.6, () => { g.sfx("alarm"); });
    once("tr3", TR.rip, () => { g.sfx("crash"); g.sfx("pop"); impactFx(g, "cheese", "crash", {noWord: true}); flash(R, .85, "#ffffff"); boom(R, "ビリビリッ！ だまし絵だー！"); try{ if(navigator.vibrate) navigator.vibrate([50, 30, 90]); }catch(_e){} });
    once("tr4", TR.rip + .45, () => { g.sfx("boing"); g.sfx("whoosh"); });
    once("tr7", TR.rip + .9, () => { g.sfx("cheer"); g.sfx("sparkle"); boom(R, "いっぱい くわされた！"); });
    for(let q = 0; q < 14; q++) once("sl" + q, .6 + q * 2.4, () => g.sfx("slide"));
    for(let q = 0; q < 5; q++) once("pl" + q, 3 + q * 5.3, () => g.sfx("plop"));
    once("stir", T6.w0 - 2.4, () => { g.sfx("thunk"); g.sfx("rumble"); });
    once("w1", T6.w0 + .2, () => { g.sfx("whoosh"); g.sfx("slide"); }); once("w2", T6.w0 + 1.7, () => g.sfx("whoosh")); once("w3", T6.w0 + 3.2, () => g.sfx("boing"));
};
// 場面7（フィナーレ）：クラッカー！ → フォトスポットで フラッシュ しゃしん → でぐち
FX[FIN] = (g, R, V, u, once) => {
    once("jb0", FJ.pop, () => { g.sfx("boing"); g.sfx("sparkle"); impactFx(g, "cheese", "jolt", {noWord: true}); flash(R, .4, "#ffe27a"); boom(R, "びっくりばこ！ ビヨーン！"); });
    once("jb1", FJ.pop + 1.3, () => g.sfx("boing")); once("jb2", FJ.pop + 2.2, () => { g.sfx("cheer"); });
    once("jb3", FJ.end - .9, () => { g.sfx("plop"); g.sfx("pop"); });
    for(let q = 0; q < 5; q++) once("fz" + q, T8.fuse + q * .24, () => g.sfx("tick"));
    once("boom", T8.fire, () => { g.sfx("smash"); g.sfx("crash"); flash(R, .8); boom(R, "どかーん！"); try{ if(navigator.vibrate) navigator.vibrate([100, 40, 180]); }catch(_e){} });
    once("conf", T8.fire + .25, () => g.sfx("sparkle")); once("sp", T8.sp + .3, () => g.sfx("whoosh")); once("sp2", T8.sp + 1.6, () => g.sfx("whoosh"));
    const f8 = flashAt8();
    for(let q = 0; q < 3; q++) once("pc" + q, T8.count + .1 + q * .37, () => g.sfx("tick"));
    // （しゃしんは ライドで 1回だけ：さいごの おちる しゅんかん（場面5）。ここでは フラッシュも しゃしんも なし）
    once("fp", f8 - 1.2, () => showPhoto(g, R));      // おちた しゅんかんに とった しゃしんを ここで みせる（あたらしく とらない・フラッシュなし）
    once("fan", f8 + .5, () => g.sfx("fan"));
    once("stop", 41.6, () => g.sfx("chime"));
};
// N パターンから ランダム（前回と おなじ ものは さける）。テスト用に g._chSt などで きめうち できる
function pickN(g, over, key, N){
    if(g[over] != null) return g[over] | 0;
    const sv = g.sv || {}, last = sv[key] == null ? -1 : sv[key]; let n = Math.floor(Math.random() * N); if(n === last) n = (n + 1 + Math.floor(Math.random() * (N - 1))) % N; sv[key] = n; return n;
}
// ---- しゃしん（ポラロイド）：ガクと ミミの 変顔 10 × わく 10 ＝ 100パターン ----
function pickPhoto(g){
    const seen = new Set((g.sv && g.sv.chPhotos) || []), left = []; for(let i = 0; i < NPHOTO; i++) if(!seen.has(i)) left.push(i);
    const pool = left.length ? left : Array.from({length: NPHOTO}, (_, i) => i);
    return pool[Math.floor(Math.random() * pool.length)];
}
function showPhoto(g, R){
    const h = R.h && R.h.photo; if(!h || R.pho == null || !R.fallShot) return;      // 場面5で おちた しゅんかんに とれた しゃしんが あるときだけ
    const p = R.pho, [fa, fb] = photoFace(p), [bg, dec] = photoFrame(p), F = R.fallShot;
    const fs = "font-size:clamp(34px,10vw,64px);line-height:1;display:inline-block;margin:0 .06em;";
    h.innerHTML = "<div style='position:relative;background:" + bg + ";border-radius:4px;padding:12px 4px 8px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.7)'>" +
        "<span style='position:absolute;left:3px;top:0;font-size:18px'>" + dec + "</span><span style='position:absolute;right:3px;top:0;font-size:18px'>" + dec + "</span><span style='position:absolute;left:3px;bottom:0;font-size:18px'>" + dec + "</span><span style='position:absolute;right:3px;bottom:0;font-size:18px'>" + dec + "</span>" +
        "<span style='" + fs + "transform:rotate(-8deg)'>" + fa + "</span><span style='" + fs + "transform:rotate(7deg)'>" + fb + "</span></div>" +
        "<div style='margin-top:6px;font-weight:900;color:#333;font-size:clamp(11px,2.8vw,15px);line-height:1.3'>📸 ずどーん！ と おちた<br>しゅんかんの しゃしん</div>" +
        "<div style='font-weight:800;color:#c0392b;font-size:clamp(10px,2.6vw,13px)'>🧀 へんがお " + F.n + "/" + NPHOTO + (F.first ? " <b>NEW!</b>" : "") + "</div>";
    h.style.transition = "none"; h.style.opacity = "0"; h.style.transform = "rotate(14deg) scale(.15)"; h.style.display = "block"; void h.offsetWidth;   // いちど はじめの すがたを かくてい してから ぽんっと おおきく
    h.style.transition = "transform .5s cubic-bezier(.2,1.5,.4,1),opacity .2s"; h.style.opacity = "1"; h.style.transform = "rotate(" + ((p % 7) - 3) * 1.6 + "deg) scale(1)";
    R.phoShown = true;
}
// 場面5（トロッコ きゅうこうか）：のぼり → てっぺんで ひと休み → きゅうこうか → ねこが ハンドルを うばう（スピン）→ ねずみの ホームラン（スピン）→ ひかりの でぐち
const T5 = {top0: 20.9, top1: 24.0, drop0: 24.3, bot: 28.5, cat0: 29.7, cat1: 33.2, hit: 35.95};
FX[5] = (g, R, V, u, once) => {
    for(let q = 0; q < 19; q++) once("lf" + q, 2.5 + q * 1.02, () => g.sfx("lift"));          // チェーンで ひっぱりあげる ガチャガチャ
    once("top", T5.top0, () => { g.sfx("chime"); });
    once("pl", T5.drop0, () => { g.sfx("fall"); g.sfx("whomp"); flash(R, .35); });
    once("pl2", T5.drop0 + .5, () => g.sfx("rumble"));
    once("bt", T5.bot, () => { g.sfx("whomp"); g.sfx("rumble"); flash(R, .4); });
    once("hit", T5.hit, () => { g.sfx("thunk"); g.sfx("smash"); boom(R, "カキーン！"); flash(R, .75); try{ if(navigator.vibrate) navigator.vibrate([60, 30, 120]); }catch(_e){} });
    once("sp2", T5.hit + .2, () => g.sfx("whoosh")); once("sp2b", T5.hit + 1.1, () => g.sfx("whoosh"));
    once("out", 37.4, () => { g.sfx("sparkle"); g.sfx("chime"); flash(R, .6); });
};


// ---------- 各シーンの しかけ（ねこ・ねずみ・おじゃま）----------
const Cat = (D, x, y, z, yaw, sc, soot, sq) => D.push(SPR({m: soot ? "ch_cat_soot" : "ch_cat", x, y, z, yaw, sx: sc * (sq ? sq[0] : 1), sy: sc * (sq ? sq[1] : 1), sz: sc * (sq ? sq[0] : 1)}, soot ? "ch_cat_soot" : "ch_cat", 0));
const Mouse = (D, x, y, z, yaw, sc) => D.push(SPR({m: "ch_mouse", x, y, z, yaw, sx: sc, sy: sc, sz: sc}, "ch_mouse", 0));
// ---- ターンテーブルの コーヒーカップ（2026-12-17）：おきゃくさんを のせる／はでな ひかり ----
//  まち時間 0ふん＝1にん だけ。 まち時間が ながい ほど ふえて、30ふん いじょうで まんいん（8だい×2にん）。
const CUP_N = 8, CUP_R = 8.5, CUP_ORD = [0, 4, 2, 6, 1, 5, 3, 7];
const CUP_W = .95, CUP_SPIN = 3.2;   // コーヒーカップの まわる はやさ（ラジアン/びょう）：ずっと いっていで かえない。 むかしは「じかん×ばいりつ」で、もりあがる ところで かたむきが ひゃくラジアンも とんで ものすごい はやさに なっていた
function cupsDyn(D, R, T, u, c){
    const w = Math.max(0, R && R.w0 || 0), seats = CUP_N * 2, fill = w <= 0 ? 1 : Math.max(2, Math.min(seats, Math.round(2 + w / 9 * (seats - 2))));
    const spin1 = clamp((u - T2.sp1) / 3.2, 0, 1) * (1 - clamp((u - T2.sp1 - 3.2) / 1.6, 0, 1)), spin2 = clamp((u - T2.sp2) / 3.2, 0, 1) * (1 - clamp((u - T2.sp2 - 3.2) / 1.6, 0, 1)), hot = Math.max(spin1, spin2);
    const full = (u - T2.crank) > 0 ? 1 : .35;   // ハンドルを まわしてから ぐんと はげしく
    for(let i = 0; i < CUP_N; i++){
        const a = T * CUP_W + i / CUP_N * TAU, x = c[0] + Math.cos(a) * CUP_R, z = c[1] + Math.sin(a) * CUP_R, yaw = -a + T * CUP_SPIN, bob = Math.sin(T * 3 + i) * .12 * (.4 + hot) , tilt = Math.sin(T * 2.2 + i * 1.3) * (.05 + .16 * hot);
        D.push({m: "ch_cup", x, y: bob, z, yaw, rx: tilt, sx: 1.4, sy: 1.4, sz: 1.4});
        for(let sl = 0; sl < 2; sl++){
            const order = sl * CUP_N + CUP_ORD.indexOf(i); if(order >= fill) continue;
            const off = (sl ? .55 : -.55), lx = Math.cos(yaw) * off, lz = -Math.sin(yaw) * off, wave = Math.sin(T * 7 + order * 1.7);
            D.push({m: "guest" + ((order * 5 + 1) % 6), x: x + lx, y: .72 + bob + Math.max(0, wave) * .12 * (.5 + hot), z: z + lz, yaw: yaw + (order % 2 ? .6 : -.6) + wave * .25 * (.4 + hot), rx: tilt * .6, sx: .62, sy: .62, sz: .62});
        }
    }
    // はでな ひかり：ネオンの わ（くるくる いろが かわる）／ひかりの はしら／ らせんに まう ほし。 ぜんぶ 光の えだけ（かたい ものは ない＝ぶつからない）
    for(let i = 0; i < 36; i++){
        const an = i / 36 * TAU - T * 1.4, hue = (i / 36 + T * .45) % 1, col = [.55 + .45 * Math.sin(hue * TAU), .55 + .45 * Math.sin(hue * TAU + 2.1), .55 + .45 * Math.sin(hue * TAU + 4.2)], pulse = .5 + .45 * Math.sin(T * 7 + i * .7);
        D.push({s: "glow", x: c[0] + Math.cos(an) * 11, y: .5, z: c[1] + Math.sin(an) * 11, w: 1.2 + .7 * hot, h: 1.2 + .7 * hot, c: col, a: .5 + .5 * pulse});
    }
    for(let i = 0; i < 10; i++){
        const an = i / 10 * TAU + T * .5, hue = (i / 10 + T * .3) % 1, col = [.6 + .4 * Math.sin(hue * TAU), .6 + .4 * Math.sin(hue * TAU + 2.1), .6 + .4 * Math.sin(hue * TAU + 4.2)];
        for(let q = 0; q < 6; q++){ const yy = 1 + q * 1.5 + (T * 3 + i) % 1.5; D.push({s: "glow", x: c[0] + Math.cos(an) * 12.2, y: yy, z: c[1] + Math.sin(an) * 12.2, w: .9, h: .9, c: col, a: (1 - q / 6) * (.45 + .4 * hot)}); }
    }
    const ns = Math.round(10 + 34 * hot);
    for(let i = 0; i < ns; i++){ const ph = (T * .6 + i / ns) % 1, an = i * 2.4 + T * 1.6, rr = 2.5 + ph * 8; D.push({s: "star", x: c[0] + Math.cos(an) * rr, y: 3 + ph * 7, z: c[1] + Math.sin(an) * rr, w: .55, h: .55, c: [[1, .5, .8], [.4, .8, 1], [1, .9, .3], [.6, 1, .6]][i % 4], a: Math.sin(ph * Math.PI)}); }
}
const stars = (D, x, y, z, T, n, r, sz) => { for(let i = 0; i < n; i++){ const a = T * 3 + i / n * TAU; D.push({s: "star", x: x + Math.cos(a) * r, y: y + Math.sin(a * 2) * .15, z: z + Math.sin(a) * r, w: sz || .5, h: sz || .5, c: [1, .9, .4], a: 1}); } };
const PC = {pp, sAt, prog, RP: () => RP, Cat, Mouse, stars, SPR};   // df-x-cheese-plus.js に わたす どうぐ
const vib = (p) => { try{ if(navigator.vibrate) navigator.vibrate(p); }catch(_e){} };
Object.assign(FX, plusFx({boom, flash, vib})); Object.assign(FX, kitFx({boom, flash}));   // 7〜10 の こうかおん
const VC = {pp, boom, flash, vib: (p) => { try{ if(navigator.vibrate) navigator.vibrate(p); }catch(_e){} }};   // しかけ（df-x-cheese-vari.js）に わたす どうぐ
function gags(g, R, D, V, T){
    const k = V.k, u = V.u, sb = RP.sb[k], sl = RP.eb[k] - RP.sb[k], sv = V.s, tau = V.tau; if(k < 0) return;
    if(isNorm(k)) variDyn(VC, g, R, D, V, T, u * SCN[k].dr / SCN[k].d);
    if(k === 1) wallGags(D, V, T); else if(k === 4) pitGag(D, V, T); else if(k === 6) trickGag(D, V, T);
    if(k === 0){   // バックで おおきな チーズに ぶつかって、ころがる チーズに おいかけられる！
        const W = wheel0(V), crashS = W.crashS, sw = W.sw, gap = W.gap, e = Math.max(0, (sw - crashS) / 3.3), ub = u - BUMP;
        if(e <= 0){
            const w = pp(sw, W.lat, WR), wob = ub > 0 && ub < 2.2 ? 1 + .13 * Math.sin(ub * 24) * Math.exp(-ub * 2.2) : 1, big = WSS * wob * (1 + (W.rolling ? .035 * Math.sin(T * 10) : 0));
            D.push(SPR({m: "ch_wheel", x: w.x, y: w.y + (W.rolling ? Math.abs(Math.sin(T * 9)) * .12 : 0), z: w.z, yaw: w.yaw, rx: sw / WR, sx: big * 1.4, sy: big, sz: big * 1.4}, "ch_wheel", "c"));
            D.push({s: "glow", x: w.x, y: w.y + 1.2, z: w.z, w: 7.5, h: 7.5, c: [1, .85, .3], a: .22});   // ぼうっと ひかって、とおくからでも よく みえる
            Cat(D, w.x, w.y + WR * .98 * (WSS / 1.6) * 1 + Math.abs(Math.sin(T * 14)) * .15, w.z, w.yaw, .55, false);   // わっかの うえで あしを ばたばた
            if(W.rolling){ for(let i = 0; i < 7; i++){ const back = pp(sw - 2.2 - i * 1.5, Math.sin(i * 2.3 + T * 5) * 1.4, .4 + ((T * 2.2 + i * .37) % 1) * 1.6), fd = 1 - i / 7; D.push({s: "glow", x: back.x, y: back.y, z: back.z, w: 1.6 + i * .35, h: 1.3 + i * .3, c: [.9, .78, .55], a: .42 * fd}); } }   // ほこりの けむり
            if(ub > -.05 && ub < 1.6){ const bp = pp(W.sw0 + WR + .4, 0, 1.6);
                D.push({s: "glow", x: bp.x, y: bp.y, z: bp.z, w: 3 + ub * 16, h: 3 + ub * 16, c: [1, .95, .6], a: Math.max(0, .95 - ub / 1.6)});
                for(let i = 0; i < 14; i++){ const aa = i / 14 * TAU + .3, r = (ub + .05) * (4 + i % 3 * 2), ch = i % 2; D.push(ch ? {m: "ch_chunk", x: bp.x + Math.cos(aa) * r, y: bp.y + r * .6 - ub * ub * 3, z: bp.z + Math.sin(aa) * r, yaw: aa + T * 6, rx: T * 8, sx: 1.2, sy: 1.2, sz: 1.2} : {s: "star", x: bp.x + Math.cos(aa) * r * 1.2, y: bp.y + Math.sin(aa * 2) * r * .5 + .4, z: bp.z + Math.sin(aa) * r * 1.2, w: .9, h: .9, c: [[1, .5, .8], [.4, .8, 1], [1, .9, .3]][i % 3], a: Math.max(0, 1 - ub / 1.6)}); } }
            if(u > 14 && u < 26){ const q = pp(sv + 11, 3.6, 0); Mouse(D, q.x, Math.abs(Math.sin(T * 13)) * .25, q.z, q.yaw, 1.1); }
            if(u < BUMP){ const q = pp(Math.max(W.sw0 - 3, 0), 3.4, 0); Mouse(D, q.x, Math.abs(Math.sin(T * 7)) * .12, q.z, q.yaw + 2.2, 1.0); }   // うしろで ねずみが びっくり
        } else { const w = pp(crashS, 0, 1.8); if(e < 4){ D.push({s: "glow", x: w.x, y: w.y + 1, z: w.z, w: 5 + e * 14, h: 5 + e * 14, c: [1, .8, .3], a: Math.max(0, .95 - e / 1.6)}); for(let i = 0; i < 14; i++){ const a = i / 14 * TAU; D.push({m: "ch_chunk", x: w.x + Math.cos(a) * e * 5, y: w.y + 1 + e * 5 - e * e * 4, z: w.z + Math.sin(a) * e * 5, yaw: a + T * 4, rx: T * 6, sx: 1.8, sy: 1.8, sz: 1.8}); }
                for(let i = 0; i < 18; i++){ const a = i / 18 * TAU; D.push({s: "star", x: w.x + Math.cos(a) * e * 7, y: w.y + 1.5 + Math.sin(a * 3) * e * 2, z: w.z + Math.sin(a) * e * 7, w: .9, h: .9, c: [[1, .5, .8], [.4, .8, 1], [1, .9, .3]][i % 3], a: Math.max(0, 1 - e / 3)}); } }
            const c = pp(crashS - 2, 5.5, 0); Cat(D, c.x, 0, c.z, c.yaw + Math.PI * .6, .55, true); stars(D, c.x, 1.9, c.z, T, 4, .6); }
    } else if(k === 1){   // ねこの おおきな かおが あなから！
        for(let i = 0; i < 4; i++){ const side = i % 2 ? -1 : 1, f = .08 + i * .22, p = pp(sb + f * sl, side * lerp(6.6, 5.2, (Math.sin(T * 1.7 + i * 2) + 1) / 2), 1.2); Mouse(D, p.x, p.y, p.z, p.yaw + side * 1.4, 1.0); }
        if(u > 24){ const p = pp(sb + sl - 4, 0, 3.6), e = ease((u - 24) / 3); Cat(D, p.x, p.y - 2 * (1 - e), p.z, p.yaw + Math.PI, 1.9, false); }
        if(u > 18 && u < 24){ const p = pp(sv + 7, Math.sin(T * 3) * 2.2, 1.9), e = ease(Math.min(1, (u - 18) / 1.2)) * (1 - ease((u - 22.5) / 1.2)); D.push(SPR({m: "ch_paw", x: p.x, y: p.y, z: p.z, yaw: p.yaw + Math.PI, sx: 2.2 * e, sy: 2.2 * e, sz: 2.2 * e}, "ch_paw", "c")); }
    } else if(k === 2){   // ぐるぐる！ まんなかの おおきな ケーキ：てっぺんで ねこが めを まわし、ふもとで ねずみが ハンドルを まわす
        const c = [SX + SCN[2].cx, SZ + HALL.zb + 14]; D.push({m: "ch_merry", x: c[0], y: 0, z: c[1], yaw: T * .9});
        Cat(D, c[0], 5.4, c[1], T * 2.4, .55, false); stars(D, c[0], 7.4, c[1], T, 5, .8);
        cupsDyn(D, R, T, u, c);
        for(let i = 0; i < 36; i++){ const a = i / 36 * TAU + T * .4, r = 9 + (i % 4) * 5; D.push({s: "star", x: c[0] + Math.cos(a) * r, y: 3 + Math.sin(T + i) * 2 + (i % 5), z: c[1] + Math.sin(a) * r, w: .5, h: .5, c: [[1, .5, .8], [.4, .8, 1], [1, .9, .3]][i % 3], a: .8}); }
        { const mx = c[0] + 5.6, mz = c[1] - 2.4, cr = u < T2.crank ? 0 : (u - T2.crank) * (u > T2.sp2 + 3.4 ? .8 : 5.6), run = u > T2.crank && u < T2.sp2 + 3.4;   // ねずみの ハンドル：ガチャガチャ まわす
          D.push({m: "ch_crank", x: mx, y: 0, z: mz, yaw: cr, sx: 1.25, sy: 1.25, sz: 1.25});
          Mouse(D, mx + 1.7 * Math.cos(cr), (run ? Math.abs(Math.sin(T * 9)) * .18 : Math.abs(Math.sin(T * 3)) * .05), mz + 1.7 * Math.sin(cr), Math.atan2(c[0] - mx, c[1] - mz) + Math.PI, 1.2);
          if(run) stars(D, mx, 3.4, mz, T, 4, 1.0, .4); }
    } else if(k === 3){   // つりばし：ねずみが どんっ！ → おちる → ひかりに つつまれる → レールが ぱっと あらわれる → ふわふわ うかびあがる
        const sh = RP.sb[3] + sl * prog(3, .5), S3 = (uu) => sb + sl * prog(3, clamp(uu / SCN[3].d, 0, 1)), uAt = (sx) => { let lo = 0, hi = SCN[3].d; for(let i = 0; i < 9; i++){ const m = (lo + hi) / 2; if(S3(m) < sx) lo = m; else hi = m; } return hi; };
        for(let i = 0; i < 20; i++){ const sP = sb + 3 + i * (sl - 6) / 19, p = pp(sP, 0, -.1); let y = 0, rot = 0; if(u > T3.fall0 - .3){ const dd = Math.abs(sP - sh); if(dd < 9){ const e = Math.max(0, u - (T3.fall0 - .3) - dd * .06); y = -e * e * 9; rot = e * 2; } }
            if(y > -40) D.push({m: "ch_plank", x: p.x, y: p.y + y, z: p.z, yaw: p.yaw + Math.PI / 2, rx: rot * .5, sx: 1, sy: 1, sz: 1}); }
        { const cs = sh + 9, p = pp(cs, 0, 0), fall = u > T3.fall0 + .4 ? Math.pow(u - T3.fall0 - .4, 2) * 9 : 0; if(u < T3.fall0 + 8 && fall < 30) Cat(D, p.x, p.y - fall, p.z, p.yaw + Math.PI, .6, false, null); if(u > T3.fall0 - .1 && u < T3.fall0 + 1.4) stars(D, p.x, p.y + 1.8, p.z, T, 3, .5); }   // そらを はしって いたけど…
        { const p = pp(sb + .3 * sl, 3.4, 1.0); if(u < 12) Mouse(D, p.x, p.y + Math.abs(Math.sin(T * 3)) * .15, p.z, p.yaw + 1.2, 1.2); }
        // ねずみ：まえから はしって きて ボンネットに とびのり、どんっ！ と ジープを おす → うしろへ にげて わらう
        if(u > 14.2 && u < T3.rise1){
            const q = clamp((u - 14.4) / 3.0, 0, 1), onH = u >= T3.push - .35 && u < T3.push + .7, back = clamp((u - (T3.push + .7)) / 1.0, 0, 1);
            let ms = sv + lerp(13, 2.3, ease(q)), my = Math.abs(Math.sin(T * 12)) * .22 * (q < 1 ? 1 : 0), mlat = 0;
            if(onH){ ms = sv + 2.2; my = .85 + Math.sin((u - T3.push + .35) * 20) * .06; }
            if(back > 0){ ms = lerp(sv + 2.2, sh + 11, ease(back)); my = Math.sin(back * Math.PI) * 1.4; }
            if(u > T3.push + 1.7){ ms = sh + 11; my = Math.abs(Math.sin(T * 6)) * .3; }
            const p = pp(ms, mlat, my); Mouse(D, p.x, p.y, p.z, p.yaw + (back > 0 || u > T3.push + 1.7 ? Math.PI * .8 : Math.PI), 1.2);
            if(u > T3.push - .05 && u < T3.push + .6) for(let i = 0; i < 8; i++){ const a = i / 8 * TAU; D.push({s: "star", x: p.x + Math.cos(a) * (u - T3.push + .1) * 5, y: p.y + .8 + Math.sin(a) * (u - T3.push + .1) * 3, z: p.z + Math.sin(a) * (u - T3.push + .1) * 5, w: .8, h: .8, c: [1, .9, .4], a: .9}); } }
        // ひかりの つつみ（ジープを ほわっと つつむ）
        if(u > T3.bot - .5 && u < T3.rise1 + 1.4){ const I = clamp((u - (T3.bot - .5)) / .7, 0, 1) * (1 - clamp((u - T3.rise1) / 1.4, 0, 1));
            D.push({s: "glow", x: V.x, y: V.y + 1.2, z: V.z, w: 8.5, h: 6.5, c: [.7, .9, 1], a: .5 * I * (.8 + .2 * Math.sin(T * 6))});
            for(let i = 0; i < 18; i++){ const a = T * 2.4 + i / 18 * TAU, r = 2.4 + .4 * Math.sin(T * 3 + i); D.push({s: "glow", x: V.x + Math.cos(a) * r, y: V.y + .4 + ((T * .9 + i * .31) % 1) * 2.8, z: V.z + Math.sin(a) * r, w: .5, h: .5, c: [.85, .97, 1], a: .9 * I}); } }
        // ひかりの レール（ぱっと あらわれて、ジープが ふわふわ のぼる みちを しめす）
        if(u > T3.trk && u < T3.rise1 + 3.4){ const ap = clamp((u - T3.trk) / .8, 0, 1), fade = 1 - clamp((u - T3.rise1) / 3.2, 0, 1);
            for(let q = 0; q < 30; q++){ if(q / 30 > ap) break; const sx = sv - 3.5 + q * 1.4; if(sx < sb + .5 || sx > sb + sl - 1) continue; const yo = sx < sv ? V.yOff : yo3(Math.max(u, uAt(sx))), a = fade * (.55 + .45 * Math.sin(T * 7 - q * .8));
                for(const lat of [-.8, .8]){ const p = pp(sx, lat, yo - .12); if(p.y > 4.5) continue; D.push({s: "glow", x: p.x, y: p.y, z: p.z, w: 1.05, h: .5, c: [.55, .88, 1], a}); }
                if(q % 2 === 0){ const p = pp(sx, 0, yo - .2); if(p.y <= 4.5) D.push({s: "glow", x: p.x, y: p.y, z: p.z, w: 2.2, h: .32, c: [1, 1, 1], a: a * .6}); } } }
    } else if(k === 4){   // ねずみの ひみつこうじょう：ハンマーで ぺしゃんこ → ぽん！
        for(let i = 0; i < 4; i++){ const p = pp(sb + (.12 + i * .22) * sl, (i % 2 ? -1 : 1) * 4.6, 5); D.push({m: "ch_gear", x: p.x, y: p.y, z: p.z, yaw: p.yaw + Math.PI / 2, rx: T * (i % 2 ? -1 : 1) * .9, sx: 1.4, sy: 1.4, sz: 1.4}); }
        for(let i = 0; i < 3; i++){ const p = pp(sb + (.2 + i * .28) * sl, 0, 9.4); D.push({m: "ch_hammer", x: p.x, y: p.y, z: p.z, yaw: p.yaw, rx: Math.sin(T * 2 + i * 1.6) * .9, sx: 1.3, sy: 1.3, sz: 1.3}); }
        // しゃべる 石像（10パターン）：ほのお・あつさ・まわれ・こおり・きょだいチーズ。 いたずらネズミが あたまの うえで チーズを かかえて ひとり しゃべる
        { const hs = RP.sb[4] + sl * prog(4, .4), st = pp(hs + 11.5, -7.6, 0), yw = Math.atan2(V.x - st.x, V.z - st.z), fx = Math.sin(yw), fz = Math.cos(yw), f0 = T4.fire0, f1 = T4.fire1, K = statKind(R), pc = PAL[K];
            const warn = clamp((u - (f0 - 1.6)) / 1.2, 0, 1) * (1 - clamp((u - f1) / 1.2, 0, 1)), I = u > f0 && u < f1 ? Math.sin(clamp((u - f0) / (f1 - f0), 0, 1) * Math.PI) : 0, mx = st.x + fx * 2.1, mz = st.z + fz * 2.1, my = 6.7;
            D.push({m: "ch_statue", x: st.x, y: 0, z: st.z, yaw: yw, sx: 1, sy: 1, sz: 1});
            for(const sd of [-1, 1]) D.push({s: "glow", x: st.x + fx * 2.0 + fz * sd * .95, y: 8.25, z: st.z + fz * 2.0 - fx * sd * .95, w: .8 + warn * .9 + I * .6, h: .8 + warn * .9 + I * .6, c: pc, a: .45 + .5 * warn});   // 目が ひかる
            if(warn > 0) D.push({s: "glow", x: mx, y: my, z: mz, w: 1.4 + 2.6 * I, h: 1.2 + 2.4 * I, c: K === "ice" ? [.6, .9, 1] : K === "cheese" ? [1, .9, .35] : K === "spin" ? [.8, .5, 1] : [1, .55, .15], a: .35 + .55 * Math.max(warn * .5, I)});
            if((K === "fire" || K === "heat" || K === "ice") && I > .02){ const tx = V.x, ty = V.y + 1.6, tz = V.z, hot = K === "heat" ? 1.35 : 1, cold = K === "ice";
                for(let i = 0; i < (K === "heat" ? 72 : 56); i++){ const f = ((T * 1.7 + i * .0179 + (i % 7) * .13) % 1), sw = (.25 + f * 1.5), jx = Math.sin(i * 12.9 + T * 7) * sw, jy = Math.cos(i * 7.7 + T * 6) * sw * .8;
                    D.push({s: cold ? "star" : "glow", x: lerp(mx, tx, f * .97) + jx * fz, y: lerp(my, ty, f * .97) + jy + (cold ? -f * .4 : f * .6), z: lerp(mz, tz, f * .97) - jx * fx, w: (.5 + f * 2.4 * I) * hot * (cold ? .7 : 1), h: (.5 + f * 2.4 * I) * hot * (cold ? .7 : 1), c: cold ? [.62 + .38 * f, .92, 1] : K === "heat" ? [1, .55 - .5 * f, .12 - .1 * f] : [1, .85 - .6 * f, .25 - .2 * f], a: (1 - f * .45) * I * .8}); } }
            // あつさ：ジープの まわりが ゆらゆら あかく ひかる
            if(K === "heat" && I > .02) for(let i = 0; i < 18; i++){ const a = i / 18 * TAU + T * 1.3, r = 2.4 + Math.sin(T * 3 + i) * .6; D.push({s: "glow", x: V.x + Math.cos(a) * r, y: V.y + 1.2 + Math.sin(T * 4 + i * 2) * .9, z: V.z + Math.sin(a) * r, w: 1.6, h: 2.2, c: [1, .3, .1], a: .3 * I}); }
            // こおり：ゆきの けっしょうが ふりそそぎ、つららが にょきにょき。 ジープも うっすら 青く
            if(K === "ice" && u > f0 - .3 && u < f1 + 2.2){ const iu = clamp((u - f0 + .3) / 1.2, 0, 1) * (1 - clamp((u - f1 - .6) / 1.6, 0, 1));
                for(let i = 0; i < 40; i++){ const a = i * 2.399 + T * .35, r = 1.6 + (i * 37 % 7) * .6, ph = (T * .6 + i * .137) % 1; D.push({s: "star", x: V.x + Math.cos(a) * r, y: V.y + 5 - ph * 5, z: V.z + Math.sin(a) * r, w: .32 + (i % 3) * .1, h: .32 + (i % 3) * .1, c: [.85, .95, 1], a: iu * .9}); }
                for(let i = 0; i < 12; i++){ const q = pp(hs + 2 + i * 1.5, (i % 2 ? -1 : 1) * (2.6 + (i % 3) * .5), 0), g2 = ease(clamp((u - f0 - i * .12) / .5, 0, 1)) * (1 - clamp((u - f1 - .6) / 1.6, 0, 1)); if(g2 > .02) D.push({m: "ch_icicle", x: q.x, y: 7.2 - (1 - g2) * 2.8, z: q.z, yaw: i, sx: .9, sy: g2 * 1.6, sz: .9}); }
                D.push({s: "glow", x: V.x, y: V.y + 1.2, z: V.z, w: 5, h: 3, c: [.55, .85, 1], a: .26 * iu}); }
            // かぜ：みどりの かぜの すじと、ふきとばされる はっぱ・ほこり
            if(K === "wind" && u > f0 - .3 && u < f1 + 1.2){ const wu = clamp((u - f0 + .3) / .6, 0, 1) * (1 - clamp((u - f1 - .2) / 1.0, 0, 1));
                for(let i = 0; i < 46; i++){ const f = (T * 1.9 + i * .0217) % 1, a = i * 2.399, r = 1.2 + (i * 37 % 6) * .55; D.push({s: "glow", x: lerp(mx, V.x, f) + Math.cos(a) * r * f * fz, y: lerp(my, V.y + 1.6, f) + Math.sin(a * 1.3) * r * .5, z: lerp(mz, V.z, f) - Math.cos(a) * r * f * fx, w: .5 + f * 1.8, h: .22, c: [.7, 1, .8], a: .55 * wu * Math.sin(f * Math.PI)}); }
                for(let i = 0; i < 18; i++){ const f = (T * .8 + i * .0556) % 1, a = i * 2.1; D.push({s: "star", x: V.x + Math.cos(a) * 3 * (1 - f) - fx * (f * 6 - 3), y: V.y + .8 + Math.sin(a * 2) * 1.2 + f * 1.2, z: V.z + Math.sin(a) * 3 * (1 - f) - fz * (f * 6 - 3), w: .32, h: .32, c: i % 2 ? [.5, .9, .4] : [.9, .8, .4], a: .8 * wu}); } }
            // シャボンだま：ぷかぷか うかぶ にじいろの たま
            if(K === "bubble" && u > f0 - .3 && u < f1 + 2.6){ const bu = clamp((u - f0 + .3) / .8, 0, 1) * (1 - clamp((u - f1 - 1.0) / 1.6, 0, 1));
                for(let i = 0; i < 22; i++){ const f = (T * .22 + i * .0455) % 1, a = i * 2.399 + T * .3, r = 1.4 + (i % 5) * .5, sz = .7 + (i % 4) * .35; D.push({s: "glow", x: V.x + Math.cos(a) * r, y: V.y + .6 + f * 4.2, z: V.z + Math.sin(a) * r, w: sz, h: sz, c: [[.6, .9, 1], [1, .75, .95], [.8, 1, .75]][i % 3], a: .5 * bu * Math.sin(f * Math.PI)}); } }
            // ほしくず：きらきら ふりそそぐ ひかりの シャワー
            if(K === "star" && u > f0 - .3 && u < f1 + 2.0){ const tu = clamp((u - f0 + .3) / .6, 0, 1) * (1 - clamp((u - f1 - .6) / 1.4, 0, 1));
                for(let i = 0; i < 54; i++){ const a = i * 2.399, r = 1.0 + (i * 29 % 7) * .6, ph = (T * .7 + i * .137) % 1; D.push({s: "star", x: V.x + Math.cos(a) * r, y: V.y + 5.4 - ph * 5.6, z: V.z + Math.sin(a) * r, w: .34 + (i % 3) * .12, h: .34 + (i % 3) * .12, c: [[1, .95, .55], [.7, .9, 1], [1, .7, .9]][i % 3], a: .95 * tu}); } }
            // まわれ：にじいろの ほしが うずを まく
            if(K === "spin" && u > f0 - .2 && u < f1 + .6){ const su = clamp((u - f0 + .2) / .5, 0, 1) * (1 - clamp((u - f1) / .6, 0, 1));
                for(let i = 0; i < 48; i++){ const a = i / 48 * TAU * 3 + T * 4 * (R.sdir || 1), r = 1.2 + (i / 48) * 3.4; D.push({s: "star", x: V.x + Math.cos(a) * r, y: V.y + .6 + (i / 48) * 3.4, z: V.z + Math.sin(a) * r, w: .5, h: .5, c: [[1, .5, .8], [.5, .8, 1], [1, .9, .3]][i % 3], a: su * .9}); } }
            // チーズくれー：おおきな チーズが ゆかから ぽーん！（ひかりの たまと キラキラ）
            if(K === "cheese" && u > f0 - .1 && u < f1 + 3.4){ const cu = clamp((u - f0) / 1.2, 0, 1), out = clamp((u - f1 - 1.8) / 1.2, 0, 1), cp = pp(hs + 9, 5.6, 0), by = -4 + 6.4 * ease(cu) + Math.abs(Math.sin((u - f0) * 5)) * .5 * (1 - cu) - out * 3, sc = 3.4 * (1 - out);
                if(sc > .05){ D.push({m: "ch_gcheese", x: cp.x, y: by, z: cp.z, yaw: T * .8, sx: sc, sy: sc, sz: sc}); D.push({s: "glow", x: cp.x, y: by + 2.4, z: cp.z, w: 9, h: 9, c: [1, .88, .35], a: .32 * cu * (1 - out)});
                    for(let i = 0; i < 16; i++){ const a = i / 16 * TAU + T, r = 3.2 + Math.sin(T * 3 + i) * .5; D.push({s: "star", x: cp.x + Math.cos(a) * r, y: by + 1.6 + Math.sin(a * 2 + T * 2) * 1.2, z: cp.z + Math.sin(a) * r, w: .6, h: .6, c: [1, .92, .4], a: .85 * cu * (1 - out)}); } } }
            { const hop = I > .05 || (K === "cheese" && u > f0 && u < f1 + 1) ? Math.abs(Math.sin(T * 9)) * .7 : Math.abs(Math.sin(T * 3)) * .1; Mouse(D, st.x + fx * 1.0, 10.5 + hop, st.z + fz * 1.0, yw, 1.4); D.push({m: "ch_cheese", x: st.x + fx * 1.0 - fz * .7, y: 12.0 + hop, z: st.z + fz * 1.0 + fx * .7, yaw: T * 2, sx: 1.4, sy: 1.4, sz: 1.4}); } }
        { const hs = RP.sb[4] + sl * prog(4, .78), uu = u - 28.6, p = pp(hs + 7, uu > 4.4 ? 6 * ease(uu - 4.4) : 0, 0); let sq = [1, 1]; if(uu > 1.2 && uu < 3.2) sq = [1.7, .14]; else if(uu >= 3.2 && uu < 4.6){ const q = (uu - 3.2) / 1.4; sq = [1.7 - .7 * q, .14 + .86 * q + Math.sin(q * 9) * .18 * (1 - q)]; }
            if(uu > 0) Cat(D, p.x, p.y, p.z, p.yaw + Math.PI, .65, false, sq); if(uu > 1.2 && uu < 1.5){ D.push({m: "ch_pan", x: p.x, y: 2.2, z: p.z, yaw: p.yaw, sx: 1.6, sy: 1.6, sz: 1.6}); } if(uu > 3.2 && uu < 4.6) stars(D, p.x, 2.0, p.z, T, 5, .8); }
        { const p = pp(sb + .3 * sl, 5, .6); Mouse(D, p.x, p.y + Math.abs(Math.sin(T * 6)) * .1, p.z, p.yaw - 1.2, 1.2); }
    } else if(k === 5){   // トロッコ きゅうこうか：のぼる → てっぺん → きゅうこうか → ねこが ハンドルを うばう → ねずみの ホームラン
        const yj = V.yaw + V.psi, fwd = [Math.sin(yj), Math.cos(yj)], rgt = [-Math.cos(yj), Math.sin(yj)];
        // きゅうこうか：スピードせん（うしろへ ながれる ひかりの すじ）
        if(u > T5.drop0 - .3 && u < T5.bot + 1.4){ const I = Math.sin(clamp((u - T5.drop0 + .3) / (T5.bot - T5.drop0 + 1.7), 0, 1) * Math.PI);
            for(let i = 0; i < 26; i++){ const ph = (T * 2.2 + i * .173) % 1, a = i * 2.399, r = 2.2 + (i * 37 % 5) * .9, dd = 26 - ph * 30, lat = Math.cos(a) * r; D.push({s: "glow", x: V.x + Math.sin(V.yaw) * dd - Math.cos(V.yaw) * lat, y: V.y + 1.4 + Math.sin(a) * r * .7, z: V.z + Math.cos(V.yaw) * dd + Math.sin(V.yaw) * lat, w: .4 + .5 * I, h: .4 + .5 * I, c: [1, .95, .7], a: .85 * I}); } }
        // てっぺんの ひと休み：たかいところから ながめる キラキラ（ゆかの マグマの ひかり）
        if(u > T5.top0 - 1 && u < T5.top1 + 1) for(let i = 0; i < 18; i++){ const a = i * 2.1 + T * .4, r = 6 + (i * 13) % 14; D.push({s: "glow", x: V.x + Math.cos(a) * r, y: 2 + ((T * .7 + i * .21) % 1) * 9, z: V.z + Math.sin(a) * r, w: .5, h: .5, c: [1, .85, .4], a: .7 * Math.sin(((T * .7 + i * .21) % 1) * Math.PI)}); }
        // ねずみ：がけの いわの うえから ハンマーで カキーン！（ジープの よこ）
        { const sHit = RP.sb[5] + (RP.eb[5] - RP.sb[5]) * prog(5, T5.hit / SCN[5].d), ph = pp(sHit + .4, -3.9, 0), hit = u - T5.hit;
            if(u > 33.4){ D.push({m: "ch_gcheese", x: ph.x, y: ph.y + .1, z: ph.z, yaw: 0, sx: .9, sy: .55, sz: .9}); const raise = clamp((u - 34.2) / 1.4, 0, 1), swing = clamp((u - (T5.hit - .22)) / .22, 0, 1);
                const ang = hit < -.22 ? -1.7 * ease(raise) : lerp(-1.7, .8, swing) + (hit > .3 ? Math.sin(hit * 9) * Math.exp(-hit * 4) * .15 : 0);
                Mouse(D, ph.x, ph.y + .55 + Math.abs(Math.sin(T * 6)) * .06, ph.z, ph.yaw + Math.PI / 2 + .6, 1.1);
                D.push({m: "ch_hammer", x: ph.x - Math.cos(ph.yaw) * 0 + Math.sin(ph.yaw + Math.PI / 2) * .5, y: ph.y + 1.6, z: ph.z + Math.cos(ph.yaw + Math.PI / 2) * .5, yaw: ph.yaw, rx: ang, sx: 1.3, sy: 1.3, sz: 1.3});
                if(hit > 0 && hit < 1.2) for(let i = 0; i < 10; i++){ const a = i / 10 * TAU; D.push({s: "star", x: ph.x - Math.cos(ph.yaw) * 1.6 + Math.cos(a) * hit * 3, y: ph.y + 1.5 + Math.sin(a * 2) * hit * 1.6, z: ph.z + Math.sin(a) * hit * 3, w: .8 * (1 - hit / 1.2), h: .8 * (1 - hit / 1.2), c: [1, .9, .4], a: 1 - hit / 1.2}); } } }
    } else if(k === 6){   // チーズフォンデュの かわ：レールが ない！ ジープは ベルトコンベアみたいな ながれに のって ぬるぬる すべる。ねこが おたまで かきまぜると うずまきに！
        for(let i = 0; i < 44; i++){ const off = ((i * 1.43 + T * .8) % 62) - 12, sP = sv + off; if(sP < sb + 1 || sP > sb + sl - 1) continue; const fd = Math.max(0, Math.min(1, (off + 12) / 6, (50 - off) / 12));   // ジープと いっしょに すすむ ながれの しま
            for(const lat of [-3.2, 0, 3.2]){ const p = pp(sP, lat + Math.sin(i * 1.7) * .6, .24); D.push({s: "glow", x: p.x, y: p.y, z: p.z, w: 1.6, h: .36, c: [1, .95, .6], a: .4 * fd}); } }
        for(let i = 0; i < 18; i++){ const sP = sb + ((i * 5.7 + T * 1.1) % sl), p = pp(sP, ((i * 37) % 9 - 4.5), .1 + ((T * .6 + i * .37) % 3) * .6); D.push({s: "glow", x: p.x, y: p.y, z: p.z, w: .5 + (i % 3) * .2, h: .5 + (i % 3) * .2, c: [1, .85, .4], a: .55}); }
        { const hs = RP.sb[6] + sl * prog(6, .5), wc = pp(hs + 2.6, 0, .3), cc = pp(hs + 2.6, 5.4, .2), I = ease((u - (T6.w0 - 3.4)) / 2.6) * (1 - ease((u - (T6.w0 + 4.4)) / 2.2));
            if(I > .02){ for(let r = 0; r < 3; r++) for(let j = 0; j < 12; j++){ const a = T * (3.2 - r * .7) + j / 12 * TAU + r, rr = (1.6 + r * 1.5) * (.7 + .3 * I); D.push({s: "glow", x: wc.x + Math.cos(a) * rr, y: wc.y + .15, z: wc.z + Math.sin(a) * rr, w: 1.0, h: .4, c: [1, .85 - r * .1, .4], a: .6 * I}); } }
            if(u > T6.w0 - 4.5 && u < T6.w0 + 6.4){ const toward = Math.atan2(wc.x - cc.x, wc.z - cc.z), bob = Math.abs(Math.sin(T * 5)) * .12, st = Math.sin(T * 4.2) * .5;
                D.push({m: "ch_cheese", x: cc.x, y: .15 + Math.sin(T * 2) * .08, z: cc.z, yaw: T * .3, sx: 2.8, sy: 1.4, sz: 2.8});
                Cat(D, cc.x, .85 + bob, cc.z, toward, .55, false);
                D.push({m: "ch_ladle", x: cc.x + Math.sin(toward) * .7, y: 1.7, z: cc.z + Math.cos(toward) * .7, yaw: toward + st, rx: .55, sx: 1.2, sy: 1.2, sz: 1.2});
                if(I > .3) stars(D, cc.x, 2.6, cc.z, T, 4, .7); } }
        { const p = pp(sb + .3 * sl, 9, 1); Mouse(D, p.x, p.y, p.z, p.yaw - 1.4, 1.2); }
    } else if(k >= 14 && k <= 23){ kitGags(PC, k, g, R, D, V, T);
    } else if(k >= 7 && k <= 12){ plusGags(PC, k, g, R, D, V, T);   // あたらしい 4つの へや
    } else {   // フィナーレ：おまつり → ねこが クラッカー（ジープが くるっ）→ フォトスポットで フラッシュ しゃしん → でぐちの ステーション
        const base = [SX + SCN[FIN].cx - 44, SZ + HALL.zb - 17];   // おたからの やまの そば（レールの よこ）
        Cat(D, base[0] + 5, Math.abs(Math.sin(T * 5)) * .4, base[1] + 3, -Math.PI * .7, .8, false); Mouse(D, base[0] + 5, .6 + Math.abs(Math.sin(T * 5 + 1)) * .4, base[1] - 3, -Math.PI * .3, 1.6); D.push(SPR({m: "ch_wheel", x: base[0] + 5, y: 1.6, z: base[1], yaw: 0, rx: T, sx: .45, sy: .45, sz: .45}, "ch_wheel", "c"));
        for(let i = 0; i < 40; i++){ const a = (i * 53) % 100 / 100 * TAU, r = 3 + (i * 7) % 11; D.push({s: "star", x: V.x + Math.cos(a) * r, y: 11 - ((T * 1.4 + i * .73) % 11), z: V.z + Math.sin(a) * r - 4, w: .45, h: .45, c: [[1, .5, .8], [.4, .8, 1], [1, .9, .3], [.6, 1, .6]][i % 4], a: .9}); }
        for(let i = 0; i < 4; i++){ const e = (T * .5 + i * .27) % 1, a = i * 1.7, p = pp(sb + (.25 + i * .18) * sl, (i % 2 ? -1 : 1) * 10, 9 + Math.sin(a) * 2); for(let q = 0; q < 10; q++){ const b = q / 10 * TAU; D.push({s: "star", x: p.x + Math.cos(b) * e * 5, y: p.y + Math.sin(b) * e * 5, z: p.z, w: .8 * (1 - e), h: .8 * (1 - e), c: [[1, .6, .3], [.5, .8, 1], [1, .5, .8]][i % 3], a: 1 - e}); } }
        for(const sz of [-1, 1]) for(let i = 0; i < 6; i++){ const p = pp(sb + (.12 + i * .12) * sl, sz * 15 + sz * 0, 1.6 + (i % 2) * 1); const m = "guest" + ((i + (sz > 0 ? 3 : 0)) % 6); D.push({m, p: m, x: p.x, y: p.y + Math.abs(Math.sin(T * 5 + i * 1.3)) * .5, z: p.z, yaw: p.yaw + sz * Math.PI / 2}); }
        // ---- びっくりばこ（クラッカーの まえ）----
        if(u > FJ.a - .3 && u < FJ.end + 1.2){ const sJ = sb + sl * prog(FIN, (FJ.pop + 1.2) / SCN[FIN].d) + 9; jackGag(D, pp(sJ, 3.6, 0), u - FJ.pop, ease(clamp((u - (FJ.end - 1.3)) / 1.2, 0, 1)), T); }
        // ---- ねこの クラッカー：ひを つけて… どかーん！（はんどうで ジープが くるっと まわる）----
        { const sF = sb + sl * prog(FIN, T8.fire / SCN[FIN].d), jp = pp(sF, 0, 0), cn = pp(sF + 8.5, -5.4, 0), yw = Math.atan2(jp.x - cn.x, jp.z - cn.z), fx = Math.sin(yw), fz = Math.cos(yw), uf = u - T8.fire;
            if(u > T8.fuse - 2.2 && u < T8.fire + 6){
                const rc = uf > 0 ? Math.min(2.4, (1 - Math.exp(-uf * 5)) * 2.4) : 0;   // うしろへ はんどうで ずざざ
                D.push({m: "ch_cannon", x: cn.x - fx * rc, y: 0, z: cn.z - fz * rc, yaw: yw, sx: 1.3, sy: 1.3, sz: 1.3});
                Cat(D, cn.x - fx * (2.4 + rc * 1.3) + fz * 1.0, uf > 0 ? Math.max(0, .9 - uf * 1.2) + Math.abs(Math.sin(T * 14)) * .12 * (uf < 1.5 ? 1 : 0) : Math.abs(Math.sin(T * 9)) * .1, cn.z - fz * (2.4 + rc * 1.3) - fx * 1.0, yw, .55, uf > .2);
                if(u > T8.fuse && uf < 0) D.push({s: "glow", x: cn.x - fx * 1.2, y: 1.4 + Math.sin(T * 40) * .1, z: cn.z - fz * 1.2, w: .5 + Math.random() * .35, h: .5 + Math.random() * .35, c: [1, .7, .2], a: 1});
                if(uf > -.05 && uf < .4) D.push({s: "glow", x: cn.x + fx * 2.6, y: 2.2, z: cn.z + fz * 2.6, w: 6 * (1 - uf), h: 6 * (1 - uf), c: [1, .95, .6], a: .95 - uf * 1.5});
                if(uf > 0 && uf < 3) for(let i = 0; i < 90; i++){ const t = uf - i * .006; if(t < 0) continue; const sp = 7 + (i % 5) * 1.2, ox = Math.sin(i * 91.7) * 2.6, oy = Math.cos(i * 37.3) * 1.6;
                    D.push({s: "star", x: cn.x + fx * (2.6 + t * sp) + fz * ox * t, y: 2.4 + t * (5 + oy) - 4.4 * t * t, z: cn.z + fz * (2.6 + t * sp) - fx * ox * t, w: .5, h: .5, c: [[1, .5, .8], [.4, .8, 1], [1, .9, .3], [.6, 1, .6], [1, .6, .3]][i % 5], a: Math.max(0, 1 - t / 3)}); } } }
        // ---- ゴール前の おまつり：ねずみと おおきな チーズ（ここでは しゃしんを とらない。「おちた しゅんかんの しゃしん」を がめんに だすだけ）----
        { const sH = sb + sl * prog(FIN, .58), jp = pp(sH, 0, 0), f8 = flashAt8();
            if(u > 17 && u < f8 + 6.5){
                const rp = pp(sH + 7.0, 3.6, 0), fx = Math.sin(Math.atan2(jp.x - rp.x, jp.z - rp.z)), fz = Math.cos(Math.atan2(jp.x - rp.x, jp.z - rp.z)); Mouse(D, rp.x, Math.abs(Math.sin(T * 6)) * .16, rp.z, Math.atan2(jp.x - rp.x, jp.z - rp.z), 1.2); D.push({m: "ch_gcheese", x: rp.x + fz * .9, y: 1.5, z: rp.z - fx * .9, yaw: T * 1.8, sx: .9, sy: 1.3, sz: .9}); }
            // ステーションの スタッフ（ゴールの あと、ジープを むかえて てを ふる）
            if(u > 28) for(let i = 0; i < 4; i++){ const sx = -39 - i * 3.4, sz = (i % 2 ? -1 : 1) * 6.3, m = "guest" + ((i * 2 + 1) % 6), wx = SX + SCN[FIN].cx + sx, wz = SZ + HALL.zb + sz; D.push({m, p: m, x: wx, y: .5 + Math.abs(Math.sin(T * 5 + i * 1.7)) * .2, z: wz, yaw: (i % 2 ? Math.PI : 0) + Math.PI / 2 + (i % 2 ? -.15 : .15)}); } }
    }
}
export const __t4 = () => T4;   // テスト用
