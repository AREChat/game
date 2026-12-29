// ===== AI学園（やりすぎタウン）：4D シアター × ライド（約20ふん）=====
//  ものがたりは ユーザーの「AI学園」（2036年）。 のりものは 4D シートで、大きな スクリーンの へやを つぎつぎ めぐる。
//  そうこう（かぜ・ゆれ・タイムスリップ・がけの ダイブ・データ トンネル）→ スクリーンの まえで ゆっくり ものがたり、を くりかえす。
//  クライマックスは 「人間の 判断を 優先する」ボタン（がめんを タップ／Aキー。おしそびれても じどうで おされる）。 ぜんぶ オリジナル。 ひかりの ちかちかは ゆるやかに。
//  おわり（2026-12-22）：ごほうび → 主人公の 家 → ミライとの おわかれ（かんどう） → ひみつの 記録（ぞくっと する 種あかし）→ ご乗車 ありがとうございました。
import {TAU, clamp, lerp, ease, wrapPi, root, clearRoot, el, bodyOn, setBig, isTouch, fitFov} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlashSoft, WHO_OVR, WCOL} from "./df-voice.js";
import {ZONES} from "./df-data.js";
import {plan, pos, screenAt, ASK1, ASK2, ASK_WIN, SCR_T} from "./df-x-aigaku-plan.js";
import {buildModels, buildStage, PEOPLE, COL} from "./df-x-aigaku-art.js";
import {dropInit, speedLines, confetti} from "./df-x-dropfx.js";
import {fxDyn} from "./df-x-aigaku-fx.js";
import {endInit, endEvent, endUpdate} from "./df-x-aigaku-end.js";   // 2026-12-22：おわり（ミライとの おわかれ・ひみつの 記録）の 大きな 1まい
const NM = {shu: "主人公", sapo: "サポリン", mane: "マネボ", mirai: "ミライ", gen: "ジェニアス", kuro: "黒瀬先生", shira: "白崎", oto: "お父さん", manef: "マネボの父", ann: "アナウンサー"};
const NC = {shu: "#6ab8ff", sapo: "#ff9ad0", mane: "#ffd24a", mirai: "#7affd8", gen: "#ff6a8a", kuro: "#b8d8a0", shira: "#d8d8e8", oto: "#9ad8ff", manef: "#ffa050", ann: "#c8b8ff"};
const sn = Math.sin, cs = Math.cos;
const ENV = {
    gate: {fog: [.66, .62, .9], near: 90, far: 330, amb: [.7, .68, .82], light: [.5, .6, .5]},
    class: {fog: [.92, .88, .96], near: 90, far: 320, amb: [.9, .88, .95], light: [.6, .7, .5]},
    classmess: {fog: [.9, .84, .88], near: 90, far: 320, amb: [.9, .84, .88], light: [.6, .6, .5]},
    library: {fog: [.16, .1, .07], near: 70, far: 260, amb: [.62, .5, .4], light: [.5, .4, .3]},
    lab: {fog: [.04, .07, .17], near: 40, far: 190, amb: [.46, .56, .86], light: [.3, .5, .8]},
    warp: {fog: [.12, .04, .3], near: 40, far: 230, amb: [.62, .46, .95], light: [.5, .3, .9]},
    street: {fog: [.7, .82, .95], near: 160, far: 520, amb: [.86, .9, .98], light: [.6, .7, .6]},
    cliff: {fog: [.56, .76, 1], near: 160, far: 520, amb: [.8, .88, 1], light: [.6, .7, .6]},
    genius: {fog: [.05, .035, .11], near: 70, far: 260, amb: [.6, .5, .86], light: [.3, .2, .5]},
    tunnel: {fog: [.01, .05, .08], near: 40, far: 210, amb: [.3, .6, .66], light: [.2, .5, .5]},
    auth: {fog: [.02, .08, .13], near: 70, far: 270, amb: [.4, .66, .76], light: [.3, .6, .6]},
    victory: {fog: [.9, .96, 1], near: 100, far: 340, amb: [.96, .98, 1], light: [.7, .8, .6]},
    home: {fog: [.98, .72, .54], near: 90, far: 330, amb: [.95, .8, .66], light: [.8, .62, .42]},
    farewell: {fog: [.62, .54, .72], near: 70, far: 290, amb: [.72, .64, .84], light: [.5, .46, .72]},
    reveal: {fog: [.66, .8, .86], near: 90, far: 320, amb: [.78, .88, .94], light: [.5, .62, .72]}
};
// ふりつけ：[せりふの キー, ずらし(びょう・"e-1.2"＝せりふの おわり 1.2びょう まえ), しかけ, 引数]
const FX = [
    ["g2", .5, "word", "出発！"], ["g2", 2.2, "launch"],
    ["a2", .2, "word", "転校生 マネボ！"], ["a5", 1.0, "shake", .4], ["a6", .2, "word", "世の中 カネなんて！"], ["a6", .3, "shake", .6],
    ["b1", .3, "gust"], ["b2", .1, "boom", "投げ捨てろ！"], ["b4", .2, "shake", .7], ["b4", 1.4, "word", "学校が なくなる…！"],
    ["c3", .1, "sparkle"], ["c4", .2, "alarm", 1], ["c4", .3, "word", "サイバー攻撃！"], ["c4", .4, "shake", .8], ["c5", .1, "shake", .6], ["c6", "e-.4", "alarm", 0],
    ["d3", 1.5, "sparkle"], ["d5", "e-2.35", "count", 3], ["d5", "e-1.65", "count", 2], ["d5", "e-.95", "count", 1],
    ["e1", 0, "word", "2026年へ！"],
    ["e4", .2, "shake", .5], ["e5", .6, "shake", .4],
    ["f1", .2, "gust"], ["f2", .1, "gust"], ["f2", .3, "shake", .8], ["f3", .1, "shake", .5], ["f4", .1, "gust"], ["f5", "e-2.2", "count", 3], ["f5", "e-1.45", "count", 2], ["f5", "e-.7", "count", 1], ["f6", .15, "word", "ヒント！"], ["f6", .3, "boom", "おりゃー！"], ["f7", "e+.2", "dropwarn"],
    ["h4", .3, "alarm", 1], ["h4", .5, "word", "緊急ニュース！"], ["h4", "e-.3", "alarm", 0],
    ["i1", .2, "boom", "ジェニアス！"], ["i2", .2, "shake", .6], ["i6", .2, "gust"], ["i7", .2, "shake", .5], ["i9", .1, "alarm", 1], ["i9", "e-.2", "alarm", 0],
    ["j5", 1.2, "laugh"], ["j6", .3, "word", "ARE の 管理施設へ！"],
    ["k1", .1, "word", "アクセス 制限！"], ["k1", .2, "alarm", 1], ["k2", .1, "swerve"], ["k3", .2, "boom", "ヒヤリ！"], ["k3", "e-.1", "alarm", 0],
    ["l1", .2, "word", "最終認証"], ["l4", "e-.2", "ask", 1], ["l5", .1, "reject"], ["l12", "e-.2", "ask", 2], ["m1", .1, "success"],
    ["m2", .3, "sparkle"], ["m4", .2, "sparkle"], ["m7", .2, "sparkle"], ["m10", .6, "party"],
    // ---- おわり（2026-12-22）----
    ["p4", .2, "ping"],
    // ミライとの おわかれ：へんじが ない → しだいに ひかりが きえる → さいごの ことば → しずかに ひかりが のぼる
    ["s1", "e+1.3", "face", "dots"], ["s1", "e+1.3", "gauge", 90],
    ["s2", .4, "bgm", "aigaku_none"], ["s2", .6, "gauge", 70],
    ["s3", 0, "face", "line"], ["s3", 0, "hum"], ["s3", 0, "gauge", 52],
    ["s4", 0, "bgm", "aigaku_end"], ["s4", 0, "mus", .03], ["s4", .3, "gauge", 40],
    ["s5", 0, "gauge", 30], ["s5", 2, "mus", .14],
    ["s6", 0, "gauge", 20], ["s6", 4.2, "face", "linedim"],
    ["s7", 0, "gauge", 9], ["s7", "e-.8", "gauge", 0], ["s7", "e+.2", "face", "off"], ["s7", "e+.2", "powerdown"], ["s7", "e+.2", "mus", .08],
    ["s8", 0, "mus", .3], ["s9", 0, "mus", .42], ["s10", 0, "mus", .52],
    ["s11", 0, "memfade", 16], ["s11", "e+.5", "face", "last1"], ["s11", "e+.5", "gauge", 2], ["s11", "e+.5", "blip"], ["s11", "e+.5", "mus", .2],
    ["s12", 0, "face", "last2"], ["s13", 0, "face", "last3"], ["s14", 0, "face", "last4"], ["s14", 0, "mus", .36],
    ["s15", 0, "face", "on"], ["s15", 0, "mus", .5], ["s15", "e-.2", "face", "out"], ["s15", "e-.2", "gauge", 0], ["s15", "e-.2", "powerdown"], ["s15", "e-.2", "rise", 26], ["s15", "e+1.2", "mus", .16],
    ["s16", 0, "face", "off"], ["s16", 0, "mus", .1], ["s16", 2.2, "memory"],
    // ひみつの 記録：スキャン → ホログラムに かわる → ロボットだと わかる
    ["r2", .6, "scan"], ["r2", "e-1.0", "ret", "sapo"], ["r3", 0, "tag", "sapo"], ["r3", 0, "ping"],
    ["r7", .3, "ret", "hero"], ["r7", .6, "tag", "hero"], ["r7", .6, "ping"],
    ["r8", "e-1.7", "sim"], ["r8", "e-1.7", "holo", 1], ["r8", "e+.6", "holo", 0],
    ["r9", .1, "ret", "mirai"], ["r9", .4, "tag", "mirai"], ["r9", .4, "hum"],
    ["r10", .3, "board", "1,2,3"], ["r10", .3, "blip"], ["r11", 1.0, "mus", .16], ["r11", 0, "mirror"],
    ["r12", 3.4, "board", "4"], ["r12", 3.4, "ping"],
    ["n8", 0, "mus", .1], ["n8", 4.4, "ov", "off"], ["n8", 5.4, "end"]
];
let SAVE_OVR = null, SAVE_COL = null;
const ZENV = () => ZONES.ag_cur || (ZONES.ag_cur = JSON.parse(JSON.stringify(ENV.gate)));
function setEnv(k, dt){
    const E = ENV[k] || ENV.gate, Zc = ZENV(), f = dt === null ? 1 : 1 - Math.exp(-dt * .9);   // ばめんの いろの きりかえは ゆっくり（やく 2.5びょう）
    for(const key of ["fog", "amb", "light"]) for(let i = 0; i < 3; i++) Zc[key][i] += (E[key][i] - Zc[key][i]) * f;
    Zc.near += (E.near - Zc.near) * f; Zc.far += (E.far - Zc.far) * f;
}
function events(){
    const P = plan(), E = [];
    for(const z of P.Z) for(const l of z.lines) E.push({t: l.t, k: "v", l});
    for(const [key, off, kind, arg] of FX){
        let l = null; for(const z of P.Z){ l = z.lines.find((q) => q.k === key); if(l) break; } if(!l) continue;
        const t = typeof off === "string" ? l.t + l.dur + parseFloat(off.slice(1)) : l.t + off; E.push({t, k: kind, n: arg});
    }
    for(const z of P.Z){ if(z.id === "timeslip") E.push({t: z.t0 + .3, k: "warp"}); if(z.id === "tunnel") E.push({t: z.t0 + .3, k: "tunnelgo"}); if(z.id === "lab") E.push({t: z.t0 + .2, k: "drop"}); if(z.id === "farewell") E.push({t: z.t0 + 2.4, k: "ov", n: "mirai"}); if(z.id === "reveal") E.push({t: z.t0 + .2, k: "ov", n: "reveal"}); }
    return E.sort((a, b) => a.t - b.t);
}
const word = (R, text, sec) => { R.word = {text, until: R.t + (sec || 2.2)}; };
function fire(g, R, e){
    if(e.k === "v"){ const l = e.l; R.beat = {t: R.t, who: l.who}; speak(g, R, "aig_" + l.k, l.who, l.text, l.dur, false, {keep: true}); return; }
    const sh = (v) => { R.shake = Math.max(R.shake, v); };
    switch(e.k){
        case "word": word(R, e.n, 2.4); g.sfx("sparkle"); break;
        case "shake": sh(e.n); g.sfx("rumble"); break;
        case "gust": g.sfx("whoosh"); sh(.5); R.gust = R.t; break;
        case "boom": fxFlashSoft(.22, "#9ad8ff"); g.sfx("crash"); sh(.9); if(e.n) word(R, e.n, 1.8); R.vig = .4; R.vigC = "#101830"; break;
        case "sparkle": g.sfx("sparkle"); break;
        case "alarm": R.alarm = e.n ? 1 : 0; if(e.n) g.sfx("clue"); break;
        case "count": word(R, String(e.n), .9); g.sfx(e.n === 1 ? "gold" : "clue"); sh(.25 + (3 - e.n) * .12); break;
        case "launch": g.sfx("whoosh"); sh(.7); R.launch = R.t; break;
        case "warp": fxFlashSoft(.3, "#c8a8ff"); g.sfx("whoosh"); g.sfx("rumble"); word(R, "タイムスリップ！", 2.6); R.warp = 1; break;
        case "tunnelgo": g.sfx("whoosh"); R.tun = 1; break;
        case "dropwarn": g.sfx("rumble"); sh(.6); break;
        case "drop": g.sfx("whoosh"); sh(1); R.dropT = R.t; word(R, "うわぁぁぁ！", 2.4); R.vig = .55; R.vigC = "#bcd8ff"; confetti(R, ["💨", "✨"], 14, "burst"); break;
        case "laugh": g.sfx("cheer"); confetti(R, ["😆", "✨", "💡"], 20, "burst"); break;
        case "swerve": R.swerve = R.t; g.sfx("whoosh"); sh(.6); break;
        case "ask": R.ask = {n: e.n, t0: R.t, t1: R.t + ASK_WIN + .2, done: false, auto: R.t + 1.2 + (g.auto && g.auto.on ? 0 : 2.6)}; break;
        case "reject": R.alarm = 1; fxFlashSoft(.26, "#ff4a6a"); g.sfx("crash"); sh(.9); word(R, "認証を 拒否します", 2.4); R.vig = .6; R.vigC = "#3a0a1a"; setTimeout(() => { R.alarm = 0; }, 2600); break;
        case "success": fxFlashSoft(.3, "#8ad8ff"); g.sfx("gold"); g.sfx("whoosh"); sh(1); word(R, "世界が 動き出す！", 2.8); R.win = R.t; confetti(R, ["✨", "⭐", "💙"], 40, "burst"); break;
        case "party": g.sfx("cheer"); confetti(R, ["🎉", "🎊", "⭐", "✅"], 44, "burst"); break;
        case "ov": case "face": case "gauge": case "rise": case "scan": case "ret": case "tag": case "sim": case "board": case "holo": case "memory": case "mirror": endEvent(R, e.k, e.n); if(e.k === "scan") g.sfx("scan"); break;
        case "bgm": R.bgmO = e.n; break;
        case "mus": R.musO = e.n; break;
        case "ping": case "powerdown": case "blip": case "hum": g.sfx(e.k); break;
        case "memfade": R.memT0 = R.t; R.memDur = e.n || 16; break;
        case "end": word(R, "完", 4); g.sfx("ping"); break;
        default: break;
    }
}
function pressAsk(g, R, why){
    const a = R.ask; if(!a || a.done) return; a.done = true; R.pressed = (R.pressed || 0) + (why === "auto" ? 0 : 1);
    if(R.hud && R.hud.btn) R.hud.btn.style.display = "none";   // 2026-12-25：おした その コマから ボタンを 消す（大きな 字と 1コマだけ かさなって いた）
    g.sfx("gold"); fxFlashSoft(.2, "#8affd0"); R.shake = Math.max(R.shake, .5); R.push = R.t; word(R, "人間の 判断を 優先する！", 1.9); confetti(R, ["✅", "✨"], 16, "burst");
}
export const aigaku = {
    build(K){ buildModels(K); buildStage(K); },
    init(g, R, a){
        SCR_T.t = 0; const P = plan(); R.t = 0; R.v = 0; R.evi = 0; R.ev = events(); R.hud = {}; R.bgmO = null; R.musO = null; R.memT0 = undefined; R.holoK = 0; R.shake = 0; R.fin = 0; R.word = null; R.zl = ""; R.alarm = 0; R.ask = null; R.pressed = 0; R.vig = 0; R.vigC = "#000";
        SAVE_OVR = {}; SAVE_COL = {}; for(const k of Object.keys(NM)){ SAVE_OVR[k] = WHO_OVR[k]; SAVE_COL[k] = WCOL[k]; WHO_OVR[k] = NM[k]; WCOL[k] = NC[k]; }
        R.A.env = "ag_cur"; R.A.music = "aigaku"; R.A.bgm = "aigaku"; g.lookYaw = 0; g.lookPitch = 0; setEnv("gate", null);
        preloadVoices(P.Z.flatMap((z) => z.lines.map((l) => "aig_" + l.k)));
        bodyOn("aigaku", true); const r = root(); clearRoot(); const h = R.hud;
        h.big = el("div", "xbig", "", "top:20%;font-size:clamp(30px,9vw,84px);color:#bfe8ff;text-shadow:0 3px 8px #000"); h.stat = el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(12px,2.6vw,17px);line-height:1.3"); h.bar = el("div", "xbar", "<i></i>", "top:6px");
        h.vig = el("div", "xvig", "", "position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 42%,var(--vc,#000) 128%)");
        h.btn = el("button", "", "人間の 判断を 優先する", "position:fixed;left:50%;bottom:9%;transform:translateX(-50%);z-index:8;display:none;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;width:max-content;max-width:calc(100vw - 24px);min-width:min(220px,calc(100vw - 24px));min-height:56px;padding:14px 22px;border-radius:16px;border:3px solid #8affd0;background:rgba(10,40,60,.85);color:#fff;font:800 clamp(16px,4vw,26px) inherit;box-shadow:0 0 22px #46ffb8;cursor:pointer");
        h.btn.addEventListener("pointerdown", (ev) => { ev.preventDefault(); ev.stopPropagation(); pressAsk(g, R, "tap"); });
        for(const e of [h.big, h.stat, h.bar, h.vig, h.btn]) r.appendChild(e);
        dropInit(r, R);
        endInit(R, r);   // おわりの 大きな 1まい（さいしょは 見えない。 がぞうも ここで よみこむ）
        g.ui.toast("🎓 AI学園　4Dシートで 学園の 事件を たいけん！（約20分）　クライマックスで ボタンを 押そう", 4800);
    },
    update(g, R, dt, inp){
        const P = plan(), t = R.t, z = P.zAt(t), s = P.sAt(t), v = P.vAt(t); R.s = s; R.v = v; R.zone = z; R.frac = clamp(t / P.T, 0, 1); SCR_T.t = t;
        setEnv(z.env, dt); R.shake = Math.max(0, R.shake - dt * 1.5); R.vig = Math.max(0, (R.vig || 0) - dt * 1.6);
        { const h = R.hud, base = clamp((v - 10) / 14, 0, 1) * .3 + (R.alarm ? .22 + .08 * sn(t * 7.5) : 0), a = Math.min(.9, Math.max(base, R.vig)); if(h.vig){ h.vig.style.opacity = a < .02 ? "0" : a.toFixed(2); h.vig.style.setProperty("--vc", R.alarm && R.vig <= base ? "#a01028" : (R.vigC || "#000")); } }
        if(z.id !== R.zl){ R.zl = z.id; R.bgmO = null; R.musO = null; if(t > .5) g.ui.toast("🕒 " + z.clock + "　" + z.name, 2800); }
        while(R.evi < R.ev.length && t >= R.ev[R.evi].t){ fire(g, R, R.ev[R.evi]); R.evi++; }
        const a = R.ask; if(a){ const open = t < a.t1 && !a.done; R.hud.btn.style.display = open ? "block" : "none"; if(open && !a.pos){ a.pos = 1; const c = document.getElementById("dfCap"), cb = c ? parseFloat(getComputedStyle(c).bottom) : NaN, tp = isTouch() && innerHeight > innerWidth, b0 = tp ? 170 : innerHeight * .09; R.hud.btn.style.bottom = (isFinite(cb) && cb < b0 + 62 && cb + 98 > b0) ? Math.round(cb + 102) + "px" : tp ? "170px" : "9%"; }   /* 2026-12-25：スマホ たては、下の 操作ボタン（ぐるぐる・E・はしる・おりる）の 下に かくれて 押せなかった */   /* 2026-12-23：字幕（下から cb〜cb+98px の おび）に ボタンが かさなる とき（スマホ よこ）だけ 字幕の すぐ 上へ */
        if(open){ R.hud.btn.style.transform = "translateX(-50%) scale(" + (1 + .05 * sn(t * 8)).toFixed(3) + ")"; if(inp.act && t - a.t0 > .25) pressAsk(g, R, "key"); else if(t > a.auto) pressAsk(g, R, "auto"); } else if(!a.done){ pressAsk(g, R, "auto"); R.hud.btn.style.display = "none"; } if(a.done && t > a.t1) R.ask = null; }
        // ゾーンごとの ゆれ・かぜ
        const fastZ = z.id === "timeslip" || z.id === "tunnel", moving = t < z.tH || fastZ;
        if(moving && v > 8) R.shake = Math.max(R.shake, clamp((v - 8) / 40, 0, .42));
        speedLines(R, moving ? clamp((v - 7) / 12, 0, 1) * (z.id === "cliff" ? .6 : .95) : (z.id === "cliff" ? .35 : 0), z.id === "tunnel" ? "#7affd8" : z.id === "timeslip" ? "#e0c8ff" : "#ffffff");
        if(!R.fin && t >= P.T - .2){ R.fin = 1; R.finT = t; g.sv.coins += 20 + (R.pressed || 0) * 5; g.ui.toast("🎓 ご乗車 ありがとうございました！ おつかれさま！", 5000); }
        if(R.fin && t - R.finT > 2.6) g.endRide(true, true);
        R.A.bgm = R.bgmO || z.bgm || "aigaku";   // ばめんごとの きょく（おわりの 3つの ばめんだけ ちがう）
        const mus = R.musO != null ? R.musO : z.mus != null ? z.mus : clamp(.3 + v / 24 + (R.alarm ? .2 : 0), 0, 1);
        try{ g.hooks.ride && g.hooks.ride({v: clamp(v / 22, 0, 1), music: mus}); }catch(_e){}
        endUpdate(R, dt);
        capShow(R, g); updateHud(R, z);
    },
    camera(g, R){
        const P = plan(), t = R.t, s = R.s, z = R.zone || P.zAt(t), a = pos(s, 0), b = pos(s + 3, 0), c = pos(s + 8, 0), v = R.v;
        let yaw = Math.atan2(b.x - a.x, b.z - a.z); const yaw2 = Math.atan2(c.x - b.x, c.z - b.z), turn = wrapPi(yaw2 - yaw);
        let pit = a.pit * .9, roll = clamp(turn * v * .5, -.4, .4), fov = 72 + clamp(v / 24, 0, 1) * 26, sh = R.shake * .05 + clamp(v / 24, 0, 1) * .006;
        // スクリーンを みる：ひょうじの あいだ だけ、スクリーンの ほうへ むく（みちは まがっても スクリーンを みつづける）
        const yaw0 = yaw, pit0 = pit; let focus = 0; if(z.scr && !z.fast){ focus = ease((t - z.tH) / 1.6) * (1 - ease((t - (z.t1 - 1.5)) / 1.4)); const A = screenAt(z), dx = A.base.x - a.x, dz = A.base.z - a.z; yaw += wrapPi(Math.atan2(dx, dz) - yaw) * focus; pit += (clamp(Math.atan2(A.base.y + 13.2 - (a.y + 1.55), Math.hypot(dx, dz)), -.2, .3) - pit) * focus; fov -= 4 * focus; fov = lerp(fov, fitFov(fov, Math.hypot(dx, dz), 21), focus); }
        const lookY = yaw - yaw0, lookP = pit - pit0;   // スクリーンを 見る ぶんは 首だけ（座席は むけない）
        const eye = [a.x + sn(t * 27) * sh, a.y + 1.55 + sn(t * 23 + 1) * sh, a.z + cs(t * 29) * sh * .6], rt = [cs(a.yaw), -sn(a.yaw)];
        // 4D の ゆれ：ひょうじの あいだは ゆったり ゆれる（かんじる きもち）。 とくべつな ばめんの ゆれも ここに
        const hold = focus * (.45 + .25 * R.shake);
        roll += sn(t * .9) * .03 * hold + sn(t * 2.3) * .012 * hold; pit += sn(t * 1.1 + 1) * .014 * hold; eye[1] += sn(t * 1.7) * .1 * hold;
        if(z.id === "farewell" || z.id === "reveal"){ roll += sn(t * .5) * .012; pit += sn(t * .7 + 1) * .008; eye[1] += sn(t * .9) * .03; }   // おわりの 2つの ばめん：ほんの すこし ゆらぐ だけ
        if(R.launch !== undefined){ const u = t - R.launch; if(u > 0 && u < 2.2){ const e = Math.sin(clamp(u / .4, 0, 1) * 1.57) * Math.exp(-u * 1.6); pit += .22 * e; fov += 8 * e; } }
        // 場面ごとの ゆれは、場面の はじめと おわりで 少しずつ 強く／弱くする（さかいで 画角・傾きが 1コマで とんでいた：2026-12-30）
        const zk = ease(clamp((t - z.t0) / 1.4, 0, 1)) * (1 - ease(clamp((t - (z.t1 - 1.4)) / 1.4, 0, 1)));
        if(z.id === "timeslip"){ roll += (sn(t * .55) * .55 + sn(t * 1.7) * .1) * zk; fov += 14 * zk; eye[0] += rt[0] * sn(t * 1.3) * .6 * zk; eye[2] += rt[1] * sn(t * 1.3) * .6 * zk; }
        if(z.id === "tunnel"){ const sw = R.swerve !== undefined ? Math.max(0, 1 - Math.abs(t - R.swerve - 1.2) / 1.2) : 0, wv = (sn(t * .9) * 1.4 + sn(t * 2.1) * .5 + sw * 1.2 * sn(t * 4)) * zk; eye[0] += rt[0] * wv; eye[2] += rt[1] * wv; roll += wv * .09; fov += 12 * zk; }
        if(z.id === "cliff"){ const dl = ease(clamp((t - z.tH) / 1.2, 0, 1)); pit -= (.07 + .1 * dl + sn(t * .8) * .02) * zk; roll += sn(t * 1.3) * .025 * zk; if(R.gust !== undefined && t - R.gust < 1.2){ const k = Math.exp(-(t - R.gust) * 3); roll += .1 * k; yaw += .04 * k; } }
        if(R.dropT !== undefined){ const u = t - R.dropT; if(u > 0 && u < 3.2){ const e = Math.sin(clamp(u / .5, 0, 1) * 1.57) * Math.exp(-Math.max(0, u - .5) * 1.1); pit -= .15 * e; fov += 18 * e; roll += sn(u * 5) * .06 * e; eye[1] += .0; } }
        if(R.win !== undefined){ const u = t - R.win; if(u > 0 && u < 2.2) fov += 10 * Math.exp(-u * 1.8); }
        R.seatPose = {x: eye[0], y: eye[1], z: eye[2], yaw: yaw - lookY, pit: pit - lookP, roll};
        return {eye, yaw: yaw + g.lookYaw, pitch: pit + g.lookPitch, roll, fov};
    },
    dyn(g, R, D){
        const P = plan(), T = g.t, t = R.t, s = R.s, z = R.zone || P.zAt(t), cam = aigaku.camera(g, R).eye;
        const glow = (x, y, zz, w, c, a, k) => D.push({s: k || "glow", x, y, z: zz, w, h: w, c, a});
        const around = (n, rad, h0, hr, spd, w, c, a, k, up) => { for(let i = 0; i < n; i++){ const u = (T * spd + i * .2597) % 1, an = i * 2.39; glow(cam[0] + cs(an) * (2.2 + (i % 9) * rad / 9), cam[1] - h0 + (up ? u : 1 - u) * hr, cam[2] + sn(an) * (2.2 + (i % 9) * rad / 9), w + (i % 3) * .08, c, a * sn(u * 3.14), k); } };
        fxDyn(D, g, R, z, cam);   // 2026-12-21：ごうかな えんしゅつ（はなび・リング・サーチライト・ドローン…）
        for(const q of PEOPLE){ if(Math.abs(q.s - s) > 110) continue;
            if(q.bot){ D.push({m: q.m, x: q.x, y: q.y + Math.abs(sn(T * 2.2 + q.ph)) * .06, z: q.z, yaw: Math.atan2(cam[0] - q.x, cam[2] - q.z) + sn(T * 1.3 + q.ph) * .25, sx: q.sc, sy: q.sc, sz: q.sc}); continue; }
            const bob = Math.abs(sn(T * 2.6 + q.ph)) * .05; D.push({m: q.m, p: q.m, x: q.x, y: q.y + bob, z: q.z, yaw: Math.atan2(cam[0] - q.x, cam[2] - q.z), sx: q.sc, sy: q.sc, sz: q.sc}); }
        const id = z.id, hold = t >= z.tH, ph = (R.alarm ? .5 + .5 * sn(t * 7.5) : 0);
        if(id === "gate" || id === "transfer" || id === "chaos"){ around(26, 8, 1.4, 5, .07, .26, [1, .72, .84], .8, "star", false); }
        if(id === "chaos"){ for(let i = 0; i < 16; i++){ const u = ((T * .22 + i * .0625) % 1), ss = s + 4 + u * 56, lat = (i % 2 ? 1 : -1) * (3.4 + (i % 5) * 1.2), p = pos(ss, lat + sn(T * 2 + i) * 1.1), y = 2.2 + sn(u * 6.28 + i) * 1.2 + (i % 3) * .5;
            D.push({m: i % 3 === 0 ? "ag_plane" : "ag_book" + (i % 3), x: p.x, y: p.y + y, z: p.z, yaw: p.yaw + T * (1 + i % 3), rx: T * 1.6 + i, sx: 1.6, sy: 1.6, sz: 1.6}); } }
        if(id === "study" && R.alarm){ for(const sd of [-1, 1]) for(let i = 0; i < 4; i++){ const p = pos(s + 8 + i * 9, sd * 7.5); glow(p.x, p.y + 4.6, p.z, 3.4, [1, .15, .2], .25 + .55 * ph); } }
        if(id === "study" || id === "dad" || id === "lab" || id === "plan" || id === "auth" || id === "genius" || id === "tunnel") around(22, 9, 1.2, 5, .06, .22, id === "study" ? [1, .85, .5] : [.5, .9, 1], .7, "star", true);
        if(id === "dad" || id === "lab" || id === "plan" || id === "auth"){ for(let i = 0; i < 5; i++){ const sd = i % 2 ? 1 : -1, p = pos(s + 6 + i * 7, sd * (8.5 + sn(T * .4 + i) * .6)); D.push({m: "ag_panel", x: p.x, y: p.y + 2.4 + sn(T * .8 + i) * .2, z: p.z, yaw: p.yaw + (sd < 0 ? .5 : -.5), sx: 1.3, sy: 1.3, sz: 1.3}); } }
        if(id === "timeslip" || (z.id === "dad" && R.warp)){ for(let i = 0; i < 40; i++){ const u = (T * 1.4 + i * .0251) % 1, an = i * 2.3999 + T * .6, rr = 3 + (i % 7) * .55, p = pos(s + 4 + u * 70, 0); glow(p.x + cs(p.yaw) * cs(an) * rr, p.y + 2 + sn(an) * rr * .8, p.z - sn(p.yaw) * cs(an) * rr, .5 + u * 1.4, i % 2 ? [.8, .6, 1] : [.4, .9, 1], .9 * sn(u * 3.14), "star"); } }
        if(id === "cliff"){ around(34, 12, 2, 6, .55, .5, [1, 1, 1], .7, "glow", false); for(let i = 0; i < 8; i++){ const u = (T * .06 + i / 8) % 1, p = pos(s + 10 + u * 120, (i % 2 ? 1 : -1) * (16 + (i * 7) % 20)); glow(p.x, p.y - 6 - (i % 3) * 4, p.z, 18, [1, 1, 1], .35, "glow"); } }
        if(id === "tunnel"){ for(let i = 0; i < 30; i++){ const u = (T * 2.6 + i * .0333) % 1, p = pos(s + 4 + u * 90, 0), an = i * 2.4; glow(p.x + cs(p.yaw) * cs(an) * 3.6, p.y + 3 + sn(an) * 3.2, p.z - sn(p.yaw) * cs(an) * 3.6, .35, i % 3 ? [.3, 1, .8] : [1, .4, .5], .9 * sn(u * 3.14), "star"); }
            for(let k = 0; k < 3; k++){ const ss = z.sH + 26 + k * 40, d = ss - s; if(d > -4 && d < 90){ const p = pos(ss, 0), a2 = .35 + .3 * sn(T * 6 + k); for(let q = 0; q < 10; q++){ const lat = (q - 4.5) * 1.1; if(Math.abs(lat - (k % 2 ? -2.4 : 2.4)) > 1.7) glow(p.x + cs(p.yaw) * lat, p.y + 3, p.z - sn(p.yaw) * lat, 2.2, [1, .2, .3], a2, "glow"); } } } }
        if(id === "genius"){ const A = screenAt(z), pul = .5 + .5 * sn(T * 2.2); for(let i = 0; i < 4; i++){ const k = (T * .4 + i / 4) % 1; glow(A.base.x - A.f[0] * 1.2, A.base.y + 12, A.base.z - A.f[1] * 1.2, 22 + k * 40, i % 2 ? [1, .25, .4] : [.3, .6, 1], .22 * (1 - k) * (hold ? 1 : .3), "glow"); } glow(A.base.x - A.f[0], A.base.y + 12, A.base.z - A.f[1], 40, [.8, .2, .5], .08 + .06 * pul, "glow"); }
        if(id === "auth"){ const nt = P.Z[z.i + 1] ? P.Z[z.i + 1].turn : 40, q = pos(z.s1 - 10, -(nt > 0 ? -1 : 1) * 4.6), on = R.ask && !R.ask.done; glow(q.x, q.y + 2.1, q.z, 2.6 + (on ? 1.2 * sn(T * 8) : 0), [.3, 1, .7], on ? .9 : .4, "glow"); if(R.push !== undefined && t - R.push < 1.4){ const u = (t - R.push) / 1.4; glow(q.x, q.y + 2, q.z, 6 + u * 30, [.4, 1, .8], .5 * (1 - u), "glow"); } }
        if(R.win !== undefined && t - R.win < 4){ const u = (t - R.win) / 4, p = pos(s + 8, 0); for(let k = 0; k < 3; k++){ const r = ease(clamp(u * 1.4 - k * .12, 0, 1)) * 60; glow(p.x, p.y + 3, p.z, r + 4, [.5, .85, 1], .3 * (1 - u), "glow"); } }
        if(id === "victory"){ for(let b = 0; b < 4; b++){ const cyc = 3.4, u = ((T + b * .85) % cyc) / cyc, bi = Math.floor((T + b * .85) / cyc), r = ease(u) * 8, p = pos(Math.min(s + 24 + b * 7, P.path.total - 4), sn(bi * 7.3 + b * 2.1) * 14), cc = [[1, .4, .6], [.4, .8, 1], [1, .85, .3], [.6, 1, .6]][(bi + b) % 4];
            for(let i = 0; i < 14; i++){ const an = i / 14 * TAU; D.push({s: "star", x: p.x + cs(an) * r * .5, y: p.y + 14 + r * sn(an) - u * u * 3 + b, z: p.z + sn(an) * r * .5, w: .85 * (1 - u * .5), h: .85 * (1 - u * .5), c: cc, a: .95 * (1 - u * .7)}); } } }
    },
    hud(R){ const z = R.zone; return (z ? z.clock + "　" + z.name : "AI学園") + (R.v ? "　" + Math.round(R.v * 3.6) + " km/h" : ""); },
    end(g, R, ok){ SCR_T.t = -1; stopVoices(R); capHide(); try{ speedLines(R, 0); }catch(_e){} clearRoot(); bodyOn("aigaku", false); if(SAVE_OVR){ for(const k of Object.keys(SAVE_OVR)){ if(SAVE_OVR[k] === undefined) delete WHO_OVR[k]; else WHO_OVR[k] = SAVE_OVR[k]; if(SAVE_COL[k] === undefined) delete WCOL[k]; else WCOL[k] = SAVE_COL[k]; } SAVE_OVR = SAVE_COL = null; } }
};
function updateHud(R, z){
    const h = R.hud; if(!h.big) return; const P = plan(), w = R.word, hx = w && R.t < w.until;
    setBig(h.big, hx ? w.text : ""); h.big.style.opacity = hx ? 1 : 0;
    h.stat.innerHTML = "<div class='sc'>" + Math.round(R.v * 3.6) + "<small> km/h</small></div><small>🕒 " + z.clock + "</small><small>　🎓 " + z.name + "</small>";
    h.bar.firstChild.style.width = Math.round(R.t / P.T * 100) + "%";
}
