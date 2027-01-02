// ===== ライド中の「声」と「字幕」の 共通の しくみ（2026-11-27）=====
//  voice/<ファイル名>.mp3 を 鳴らして、画面の したに 字幕（だれが なにを いったか）を 出す。
//  コスモ・クルーズ・全アトラクションの アナウンスで つかう。声は すべて この ゲームの オリジナル（音声合成）。
import {Snd} from "./audio.js";
import {VREV} from "./df-voice-rev.js";
const BASE = new URL("../voice/", import.meta.url).href;
export const WHO = {gaku: "ガク", mimi: "ミミ", gf: "ガイドの お姉さん", gm: "ガイドの お兄さん", cat: "モフゾー", mouse: "チュッピ", cmd: "キャプテン・ポッド", gov: "ゼルバ そうとく", pico: "ピコ", bot: "ロボクルー", pilot: "パイロット", nav: "ナビ", bell: "かんそくいん", luna: "ルルナ", nar: "ナレーター", ghost: "ガイドの モコ", guest: "おきゃくさん", po: "ポンコ", do: "ドスコ", lulu: "ルル", hakase: "ハカセ", bon: "ボン", baaya: "ばあや", joe: "ジョー", hiro: "ヒロ", yuna: "ユウ", manami: "アカリ", mei: "マユミ", pri: "こうちょうせんせい", piyo: "ピヨ", obake: "お化けの こ", sc: "しゃしょうさん", mjnazo: "なぞひこ", mjryu: "りゅうき", mjao: "あお", mjura: "占い師", mjnar: "語り", mjfr: "友人", mjmob: "周りの 人", mjmobm: "周りの 人", kkdai: "だいち", kkmahi: "まひろ", kkaka: "あかり", kkdad: "お父さん", kkkid: "男の子", kkgirl: "女の子", kkthief: "犯人", kkann: "お店の 放送", kkpol: "警察官", kkmom: "お母さん", kknar: "語り", skt: "拓也", skboss: "上司", sklead: "先輩の 先生", skpar: "保護者", skmgr: "店長", skdoc: "お医者さん", skderm: "皮膚科の 先生", skeye: "眼科の 先生", skdad: "お父さん", skman: "案内人", skco: "同僚", sknar: "語り", dvt: "拓也", dvkt: "健太", dva: "男A", dvb: "男B", dvc: "男C", dvdet: "刑事", dvman: "選択の 案内人", dvnar: "語り"};
export const WHO_OVR = {};   // のりものごとに なまえを かえたい とき（バードスプラッシュの おはなし：アカリ→ほかの なまえ など）
export const WCOL = {gaku: "#6ab8ff", mimi: "#ff8ac0", gf: "#ffe27a", gm: "#9affc0", cat: "#ffb060", mouse: "#d8c0ff", cmd: "#ffd24a", gov: "#ff6a5a", pico: "#7affd8", bot: "#7affd8", pilot: "#9ad8ff", nav: "#ffffff", bell: "#ffd86a", luna: "#ffe27a", nar: "#c8b8ff", ghost: "#b8f0e0", guest: "#ff9ac0", po: "#ffc83a", do: "#b8a8ff", lulu: "#ff9ad0", hakase: "#b8d8a0", bon: "#9ad0ff", baaya: "#f0c8a0", joe: "#ffb050", hiro: "#6ab8ff", yuna: "#ff9ad0", manami: "#ffb0e8", mei: "#c8a8ff", pri: "#d8d8e8", piyo: "#7ad8ff", obake: "#d8f0ff", sc: "#ffc89a", mjnazo: "#ffd24a", mjryu: "#ff8a7a", mjao: "#8ac8ff", mjura: "#c8a8ff", mjnar: "#e8e4ff", mjfr: "#9ae89a", mjmob: "#ffb0d0", mjmobm: "#c8d4f0", kkdai: "#8ac8ff", kkmahi: "#ffb0c8", kkaka: "#ffd24a", kkdad: "#c8b8b0", kkkid: "#9ae8b0", kkgirl: "#ffe04a", kkthief: "#c0c0d0", kkann: "#b0e8ff", kkpol: "#7aa8ff", kkmom: "#f0b0d0", kknar: "#e8e4ff", skt: "#8ac8ff", skboss: "#c8b8a0", sklead: "#e0a0e0", skpar: "#ffa090", skmgr: "#ffc04a", skdoc: "#b0f0d0", skderm: "#b0f0e8", skeye: "#b0e0ff", skdad: "#c8d0b0", skman: "#ff7a9a", skco: "#ffe08a", sknar: "#e8e4ff", dvt: "#8ac8ff", dvkt: "#b8e8a8", dva: "#ff8a8a", dvb: "#ffb070", dvc: "#e088a0", dvdet: "#e8d8a0", dvman: "#c890ff", dvnar: "#e8e4ff"};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ===== 声の「1本道」（2026-11-29）=====
//  ・声は 同時に 1つだけ。話している最中に 次の せりふが 来たら、「じゅんばん待ち」に 入れて、おわってから 鳴らす
//    （これまでは 来たら すぐ 重ねて 鳴らしていた → 声が かさなって 聞こえた）
//  ・待ちすぎた せりふ（3.5びょう いじょう）は、もう 場面が すすんでいるので とばす。優先度（pri）が 高い せりふは、話している せりふを さえぎって すぐ 鳴らす
//  ・字幕は「声が ほんとうに 鳴りはじめた とき」に 出して、「声が おわった とき」に 消す（声の ファイルを 読みこむ 待ち時間で ずれない）。音が オフのときや 鳴らせないときは、せりふの ながさで すすむ
//  ・ライドの はじめに ぜんぶの 声を 先読みして おく（preloadVoices）→ 鳴りはじめが おそくならない
const MAX_WAIT = 3.5;                 // 待ち時間の 上限（ゲーム内の びょう）
const CH = {cur: null, q: [], cache: new Map(), log: []};
const vol = () => clamp(.7 + Snd.getSeVol() * .6, 0, 1);   // 声は いつも 大きく（さいだい 1.0）
const urlOf = (file) => BASE + file + (VREV[file] ? ".r" + VREV[file] : "") + ".mp3";

// 声の ファイルを 先に 読みこんで おく（files は "cosmo_b1" のような 名前の 並び）
export function preloadVoices(files){
    if(!Snd.isOn()) return;
    for(const f of files || []){
        const u = urlOf(f); if(CH.cache.has(u)) continue;
        if(vaOkNow()){ CH.cache.set(u, null); try{ fetch(u, {cache: "force-cache"}).catch(() => {}); }catch(_e){} continue; }   // 声専用 Audio を つかうとき：ネットの 先読みだけ（Audio は たくさん 作らない）
        try{ const a = new Audio(u); a.preload = "auto"; try{ a.load(); }catch(_e){} CH.cache.set(u, a); }catch(_e){}
    }
}
// ---- 声の「ぬけ道」ふさぎ（2026-12-16）----
//  iPhone など（WebKit）は、「さわった ときに はじめて 鳴らした Audio」しか、あとから 自動で 鳴らせない。
//  声は これまで せりふごとに 新しい Audio を 作っていたので、乗りものに 乗った 直後（さわって すぐ）の 1本目だけ 鳴り、
//  あとの せりふ（ゴースト・ギャラリーの ツアーなど）は 鳴らせず 無音に なっていた。
//  → 声専用の Audio を 1つだけ 作り、さいしょに さわった ときに「むおんを 1回 鳴らして」ロック解除。 以後は src を 入れかえて 使いまわす。
const mkAud = () => { try{ return (typeof Audio !== "undefined") ? new Audio() : null; }catch(_e){ return null; } };
const VA = mkAud();   // せりふ（1本道）用
const VB = mkAud();   // おわりの ひとこと など、1本道の そとで 鳴らす 声用
try{ if(VA) VA.__voice = true; if(VB) VB.__voice = true; }catch(_e){}   // 共通の BGM さげ（are-duck.js）に BGM と まちがえられない ための 目じるし
const VOK = new Map([[VA, false], [VB, false]]), VTRY = new Map();
let vaSilent = "";
function silentUrl(){
    if(vaSilent) return vaSilent;
    const n = 800, b = new Uint8Array(44 + n), w = (o, v, l) => { for(let i = 0; i < l; i++) b[o + i] = (v >>> (8 * i)) & 255; };
    [82, 73, 70, 70].forEach((c, i) => { b[i] = c; }); w(4, 36 + n, 4); [87, 65, 86, 69, 102, 109, 116, 32].forEach((c, i) => { b[8 + i] = c; }); w(16, 16, 4); w(20, 1, 2); w(22, 1, 2); w(24, 8000, 4); w(28, 8000, 4); w(32, 1, 2); w(34, 8, 2);
    [100, 97, 116, 97].forEach((c, i) => { b[36 + i] = c; }); w(40, n, 4); for(let i = 0; i < n; i++) b[44 + i] = 128;
    try{ vaSilent = URL.createObjectURL(new Blob([b], {type: "audio/wav"})); }catch(_e){ vaSilent = ""; }
    return vaSilent;
}
const inUse = (E) => (E === VA && CH.cur && CH.cur.a === VA) || (E === VB && EXTRA.has(VB));
function unlockOne(E){
    if(!E || VOK.get(E) || VTRY.get(E)) return;
    if(inUse(E)){ VOK.set(E, true); return; }
    const u = silentUrl(); if(!u) return;
    VTRY.set(E, true);
    const done = (ok) => { VTRY.set(E, false); if(ok) VOK.set(E, true); try{ if(!inUse(E)){ E.pause(); E.removeAttribute("src"); } }catch(_e){} };
    try{
        E.src = u; E.volume = 0;
        const pr = E.play();
        if(pr && pr.then) pr.then(() => done(true), () => done(false)); else done(true);
    }catch(_e){ VTRY.set(E, false); }
}
function unlockVoice(){ unlockOne(VA); unlockOne(VB); }
if(typeof document !== "undefined"){
    ["pointerdown", "touchstart", "touchend", "mousedown", "click", "keydown"].forEach((ev) => { try{ document.addEventListener(ev, unlockVoice, {capture: true, passive: true}); }catch(_e){} });
}
const vaOkNow = () => !!(VA && VOK.get(VA));
// 声の ひとこと（おわりの アナウンスなど）を 鳴らす：ロック解除ずみの 専用 Audio を つかう。 まだなら ふつうの Audio
export function playOneShot(url, volume){
    let au = null;
    try{
        if(VB && VOK.get(VB)){ au = VB; try{ au.pause(); }catch(_e){} au.src = url; try{ au.currentTime = 0; }catch(_e){} }
        else au = new Audio(url);
        au.volume = Math.max(0, Math.min(1, volume == null ? 1 : volume)); trackAudio(au);
        const pr = au.play(); if(pr && pr.catch) pr.catch(() => {});
    }catch(_e){}
    return au;
}
export function voiceUnlocked(){ return vaOkNow(); }
function audioFor(url){
    const hit = CH.cache.get(url);
    // 先読みした 1本を 1回だけ つかって、あとは 作りなおす（同じ Audio を 2か所から 鳴らさない）
    if(hit === null){ CH.cache.delete(url); return new Audio(url); }
    if(hit){ CH.cache.delete(url); try{ hit.currentTime = 0; }catch(_e){} return hit; }
    return new Audio(url);
}
function clearCap(it){ if(it && it.R && it.R.cap && it.cap === it.R.cap) it.R.cap.until = Math.min(it.R.cap.until, it.g.t + .25); }
function begin(it){
    CH.cur = it; it.t0 = it.g.t; it.playing = false; it.done = false;
    const R = it.R, g = it.g;
    if(!it.nocap){ R.cap = it.cap = {who: it.who, text: it.text, until: g.t + it.dur + .8, from: g.t}; }
    CH.log.push({file: it.file, at: g.t, dur: it.dur, wait: +(g.t - it.born).toFixed(2)});
    if(!Snd.isOn()){ it.silent = true; return; }
    try{
        let a;
        if(vaOkNow()){ a = VA; try{ a.pause(); }catch(_e){} a.src = urlOf(it.file); try{ a.currentTime = 0; }catch(_e){} }   // ロック解除ずみの 声専用 Audio を 使いまわす
        else a = audioFor(urlOf(it.file));
        it.a = a; a.volume = vol();
        a.onplaying = () => {   // 声が ほんとうに 鳴りはじめた：字幕の 長さを ここから かぞえなおす
            it.playing = true; it.tp = g.t;
            if(it.cap && R.cap === it.cap) it.cap.until = g.t + (isFinite(a.duration) && a.duration > 0 ? a.duration : it.dur) + .5;
        };
        a.onended = () => { it.ended = true; };
        a.onerror = () => { it.failed = true; };
        const pr = a.play(); if(pr && pr.catch) pr.catch(() => { it.failed = true; });
    }catch(_e){ it.failed = true; }
}
// 声が 鳴っている あいだ BGM を 4わりに さげる（ドライブの 曲・ゲームの 曲・シンセの どれも）。声が おわったら もとに もどす
const DUCK = 3 / 7;   // ナレーション 7：BGM 3（声が あるとき）。声が ないときは BGM 10（最大）
function duckSet(on){
    const els = [];
    try{ if(window.AREBgm && window.AREBgm.audio){ const e = window.AREBgm.audio(); if(e) els.push(e); } }catch(_e){}
    try{ if(window.__dfMusicEl){ const e = window.__dfMusicEl(); if(e && els.indexOf(e) < 0) els.push(e); } }catch(_e){}
    for(const el of els){
        try{
            if(on){ if(el.__dk === undefined || el.__dk === null) el.__dk = el.volume; el.volume = Math.max(0, Math.min(1, el.__dk * DUCK)); }
            else if(el.__dk !== undefined && el.__dk !== null){ el.volume = el.__dk; el.__dk = null; }
        }catch(_e){}
    }
    try{ if(window.__dfDuckBus) window.__dfDuckBus(on ? DUCK : 1); }catch(_e){}
}
let ducked = false;
function duckSync(){ const it = CH.cur, want = !!(it && !it.silent && !it.done && !it.ended && !it.failed); if(want !== ducked){ ducked = want; duckSet(want); } else if(want) duckSet(true); }
function finish(it){
    if(it.a){ try{ it.a.onplaying = it.a.onended = it.a.onerror = null; it.a.pause(); }catch(_e){} }
    it.done = true; if(CH.cur === it) CH.cur = null;
    duckSync();
}
// 毎フレーム（capShow から）：いま話している せりふが おわったか／つぎを 鳴らすか
export function voiceTick(g){
    const it = CH.cur;
    if(it){
        const age = g.t - it.t0;
        const over = it.silent ? age >= it.dur + .15                                          // 音なし：ながさで
                   : it.ended ? true                                                        // 声が おわった
                   : it.failed ? age >= it.dur + .15                                         // 鳴らせなかった：ながさで
                   : it.playing ? age >= (it.tp - it.t0) + (isFinite(it.a.duration) && it.a.duration > 0 ? it.a.duration : it.dur) + 1.2   // 鳴りはじめたのに 終わりが 来ない（保険）
                   : age >= it.dur + 2.5;                                                   // まだ 鳴りはじめない：待ちすぎ
        if(over){ clearCap(it); finish(it); }
    }
    while(!CH.cur && CH.q.length){
        const nx = CH.q.shift();
        if(g.t - nx.born > MAX_WAIT && !nx.keep) continue;   // 待ちすぎ：場面が すすんだので とばす
        nx.g = g; begin(nx);
    }
    duckSync();
}

// 1つの せりふを 鳴らす。R.cap に 字幕を ためる（かくモジュールが 画面に 出す）。ファイルが なくても 字幕だけは 出る
//  opt.pri：優先度（大きいほど さえぎる）／ opt.keep：待ちすぎても とばさない
export function speak(g, R, file, who, text, dur, nocap, opt){
    const it = {g, R, file, who, text, dur: dur || 3, nocap, born: g.t, pri: (opt && opt.pri) || 0, keep: !!(opt && opt.keep)};
    const cur = CH.cur;
    if(cur && it.pri > cur.pri){ clearCap(cur); finish(cur); CH.q = []; begin(it); return; }
    if(!cur && !CH.q.length){ begin(it); return; }
    CH.q.push(it);
    if(CH.q.length > 4) CH.q.shift();   // たまりすぎたら いちばん ふるい 1つを すてる
}
// 声の 1本道の そとで 鳴らす 「おわりの ひとこと」の Audio：つぎの ライドが はじまる とき（stopVoices）に とめる
const EXTRA = new Set();
export function trackAudio(au){ if(!au) return au; EXTRA.add(au); try{ au.onended = au.onerror = () => EXTRA.delete(au); }catch(_e){} return au; }
export function stopVoices(R){
    if(CH.cur){ clearCap(CH.cur); finish(CH.cur); }
    CH.q = [];
    for(const au of EXTRA){ try{ au.pause(); }catch(_e){} } EXTRA.clear();
    if(R) R.voices = [];
}
//  2026-12-25：画面を きりかえた（べつの アプリ・タブ）ときは、声も BGM と 同じように いったん とめて、もどったら つづきから。
//  パソコン・Android は 共通の しくみ（are-common.js）で とまるが、iPhone などでは 声を つかまえないので、声だけ しゃべりつづける おそれが あった。
//  共通の 設定「ほかの画面で 音を とめる」を 切っている 人は、そのまま 鳴らす。
let held = [];
//  2026-12-31：スマホで「横向きに してね」が 出ている 間も、声だけ 流れつづけた（ゲームは 止まるので、もどすと 話が 先に 進んで いた）。
//  別の アプリへ 切りかえた ときと 同じように 止めて、向きと 画面の 両方が もどったら つづきから。
const holdVoices = () => { for(const a of [CH.cur && CH.cur.a, ...EXTRA]) if(a && !a.paused && !a.ended){ try{ a.pause(); }catch(_e){} if(held.indexOf(a) < 0) held.push(a); } };
const releaseVoices = () => {
    if(document.hidden || (document.body && document.body.classList.contains("are-orient-bad"))) return;
    for(const a of held){
        const cur = CH.cur && CH.cur.a === a;
        if(a.ended || !(cur || EXTRA.has(a))) continue;
        try{ if(cur) CH.cur.failed = false; const pr = a.play(); if(pr && pr.catch) pr.catch(() => {}); }catch(_e){}
    }
    held = [];
};
if(typeof document !== "undefined" && document.addEventListener){
    document.addEventListener("visibilitychange", () => {
        if(!document.hidden){ releaseVoices(); return; }
        try{ if(window.AREsettings && window.AREsettings.get().ap === false) return; }catch(_e){}
        holdVoices();
    });
    addEventListener("are-orient", (e) => { if(e.detail && e.detail.ok === false) holdVoices(); else releaseVoices(); });
}
export function voiceState(){ return {cur: CH.cur ? CH.cur.file : null, queued: CH.q.map((x) => x.file), log: CH.log.slice(-200)}; }
export function voiceReset(){ stopVoices(); CH.cache.clear(); CH.log = []; }

// 字幕を 出す 画面の 部品（ride 中 1つだけ）
let capEl = null;
export function capShow(R, g){
    voiceTick(g);
    if(!capEl){
        capEl = document.createElement("div"); capEl.id = "dfCap";
        capEl.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:23%;width:min(92vw,720px);text-align:center;font-weight:800;font-size:clamp(15px,3.4vw,24px);line-height:1.4;color:#fff;text-shadow:0 2px 4px #000;pointer-events:none;z-index:6;font-family:inherit";
        document.body.appendChild(capEl);
    }
    const c = R && R.cap, on = c && g.t < c.until;
    const html = on ? "<span style='display:inline-block;padding:6px 14px;border-radius:14px;background:rgba(20,14,40,.72);border:2px solid " + (WCOL[c.who] || "#fff") + "'><b style='color:" + (WCOL[c.who] || "#fff") + "'>" + (WHO_OVR[c.who] || WHO[c.who] || "") + "</b>　" + c.text + "</span>" : "";
    if(capEl._h !== html){ capEl._h = html; capEl.innerHTML = html; }
}
export function capHide(){ if(capEl && capEl.parentNode) capEl.parentNode.removeChild(capEl); capEl = null; fxClear(); }

// ---- 画面の こうか：おおきな もじ（どのアトラクションでも つかえる）----
let boomEl = null, boomT = 0;
const mkEl = (css) => { const e = document.createElement("div"); e.style.cssText = css; document.body.appendChild(e); return e; };
// 2026-12-23：画面ぜんたいが ぱっと ひかる 演出は やめた（「フラッシュは しない」）。
//   よぶ がわは そのまま（ひかりの つぶ・音・ゆれ・文字の 演出は のこる）。
export function fxFlash(_a, _color){}
export function fxFlashSoft(_a, _color){}
// 2行に わける ときは、ことばの 切れ目（空白か、！？。… の うしろ）で わける。長い ほうの 行が いちばん 短く なる 場所を えらぶ
function boomSplit(str, cw){
    const ch = [...str]; let best = null, bw = Infinity;
    for(let i = 1; i < ch.length; i++){
        const sp = ch[i] === " " || ch[i] === "　", pun = /[！？!?。、…]/.test(ch[i - 1]) && !/[！？!?。、…]/.test(ch[i]);
        if(!sp && !pun) continue;
        const a = ch.slice(0, i).join("").trim(), b = ch.slice(i).join("").trim(); if(!a || !b) continue;
        const w = Math.max(cw(a), cw(b)); if(w < bw){ bw = w; best = [a, b]; }
    }
    return best;
}
export function fxBoom(text, secs){
    if(!boomEl) boomEl = mkEl("position:fixed;left:50%;top:34%;transform:translate(-50%,-50%) scale(.5);opacity:0;pointer-events:none;z-index:6;font-weight:900;font-size:clamp(30px,9vw,80px);color:#fff;white-space:nowrap;text-shadow:0 0 18px #46c8ff,0 5px 0 #2a5ad8,0 0 40px #ffd23a;font-family:inherit");
    boomEl.textContent = text;
    boomEl.style.top = (window.innerHeight <= 520 && window.innerWidth > window.innerHeight) ? "46%" : "34%";   // スマホ よこ：右がわの ひょうじ（階数・スコアなど y=114〜156）に かさなる ので すこし 下へ（2026-12-23、ドロップ 844x390 で 確認）
    // ながい ことばは 画面に おさまる 大きさに ちぢめる（はみだして 見切れていた：2026-12-19）。ぱっと ひろがる ぶん（×1.1）も 見こむ
    { const vw = window.innerWidth || 640, cw = (str) => [...str].reduce((a, ch) => a + (ch.charCodeAt(0) < 128 ? .58 : /\p{Extended_Pictographic}/u.test(ch) ? 1.3 : 1), 0), wch = cw(String(text)), base = Math.max(30, Math.min(80, vw * .09)), k = vw * .86 / 1.1 / 1.04;
        let fs = Math.min(base, k / Math.max(1, wch)), two = false, cut = null;
        if(fs < base * .6){ two = true; cut = boomSplit(String(text), cw); fs = Math.min(base, k / Math.max(1, cut ? Math.max(cw(cut[0]), cw(cut[1])) : Math.ceil(wch / 2))); }   // 1行で ちいさく なりすぎる ときは 2行に わける
        if(cut) boomEl.textContent = cut[0] + "\n" + cut[1];
        boomEl.style.fontSize = Math.max(14, fs).toFixed(1) + "px"; boomEl.style.whiteSpace = cut ? "pre-line" : two ? "normal" : "nowrap"; boomEl.style.width = two ? "86vw" : "auto"; boomEl.style.textAlign = "center"; boomEl.style.lineHeight = "1.15"; }
    boomEl.style.transition = "none"; boomEl.style.opacity = "1"; boomEl.style.transform = "translate(-50%,-50%) scale(.4)"; const my = ++boomT;
    setTimeout(() => { if(boomEl && my === boomT){ boomEl.style.transition = "transform .3s cubic-bezier(.2,1.6,.4,1)"; boomEl.style.transform = "translate(-50%,-50%) scale(1.1)"; } }, 40);
    setTimeout(() => { if(boomEl && my === boomT){ boomEl.style.transition = "opacity .5s"; boomEl.style.opacity = "0"; } }, (secs || 1.1) * 1000);
}
export function fxClear(){ if(boomEl && boomEl.parentNode) boomEl.parentNode.removeChild(boomEl); boomEl = null; }
