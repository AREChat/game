// ===== ヒーローコレクションRPG：おと（声・うた・BGM・こうかおん）=====
//  ・声は Kokoro で あらかじめ つくった 音声ファイル（男・女・赤ちゃん）。ない せりふは だまる。
//    ただし じぶんで うった くちぐせに 漢字や 英字が あるときは、端末の 読み上げの 声で 言う（2026-12-26）。
//  ・うたは「声の せりふ」を メロディーの ながさに あわせて ならべ、うしろで オリジナルの 伴奏を ならす。
//  ・BGM は 場面ごとの 曲ファイル（2026-12-26）。12/1〜25 は クリスマスの 曲。音は 大きめ（ひずまないよう リミッターつき）。
//    タイトル・島・ヒーローづくりは、Drive の game_bgm/game16 ＋ ドリーム・フロンティアの 曲（shared/are-bgm.js）を メインに ながす。
//    Drive の 曲が まだ 読めない とき（オフラインの 初回など）と、戦いの 場面は 下の TRACKS を つかう。
import {S} from "./hc-save.js";
import {periodOf, today} from "./hc-season.js";
import {SONG_FX, MELODY} from "./hc-data.js";
const L = window.HC_LINES, V = window.AREVoice;
let ctx = null, master = null, bgmGain = null, sfxGain = null, voiceGain = null, musicVol = null, duckGain = null, bgmTimer = 0, bgmMode = "", singUntil = 0;
const BOOST = 1.7;   // ぜんたいを 大きく（出口の リミッターで われを ふせぐ）
export function unlock(){
  try{
    if(!ctx){
      const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC();
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 4; lim.ratio.value = 20; lim.attack.value = .003; lim.release.value = .15; lim.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = BOOST; master.connect(lim);
      bgmGain = ctx.createGain(); sfxGain = ctx.createGain(); voiceGain = ctx.createGain(); musicVol = ctx.createGain(); duckGain = ctx.createGain();
      bgmGain.connect(master); sfxGain.connect(master); voiceGain.connect(master); duckGain.connect(musicVol); musicVol.connect(master);
      applyVol(); makeDecks(); setInterval(duckTick, 120);
    }
    if(ctx.state === "suspended") ctx.resume();
    primeDecks();
    const d = decks[cur]; if(d && d.url && d.a.paused && S.vol.bgm > 0 && !document.hidden) playDeck(d);   // まえに ならせなかった 曲は、さわった ときに もう一度
  }catch(_e){}
}
export const isReady = () => !!ctx && ctx.state === "running" && decks.length > 0 && decks.every((d) => d.primed || d.url);
export function applyVol(){
  if(!ctx) return; bgmGain.gain.value = S.vol.bgm * .5; musicVol.gain.value = S.vol.bgm; sfxGain.gain.value = S.vol.sfx; voiceGain.gain.value = S.vol.voice * 1.25;
  driveSync();
  const d = decks[cur]; if(d && d.url){ if(S.vol.bgm <= 0) d.a.pause(); else if(d.a.paused && !document.hidden) d.a.play().catch(() => {}); }
}
export function init(){
  try{ if(V) V.init({base: "voice/", moraBase: "../shared/voice-mora/", muted: () => !S.voiceOn || S.vol.voice <= 0}); }catch(_e){}
}
const VID = {m: "M0", f: "F0", b: "B0"};
export const vidOf = (h) => VID[h.voice] || "M0";
// 声を だす（せりふ そのまま）。 戻り値：ながし 始めたか
export function say(h, text, opt){ try{ if(!V || !S.voiceOn) return false; const ok = V.speak(text, "", Object.assign({vid: vidOf(h)}, opt || {})); routeVoice(); return ok; }catch(_e){ return false; } }
// Kokoro の 声の ファイルも 大きく なる 道を とおす（せっていの「こえ」の 大きさも きく）
function routeVoice(){
  if(!ctx || ctx.state !== "running" || !V) return;
  (V._els || []).forEach((e) => { if(e.__hc) return; e.__hc = 1; try{ ctx.createMediaElementSource(e).connect(voiceGain); }catch(_e){} });
}
export function sayCat(h, cat, i){ const a = L && L.SAY[cat]; if(!a) return ""; const t = a[(i === undefined ? Math.floor(Math.random() * a.length) : i) % a.length]; say(h, t); return t; }
export function catchText(h){ return h.catch >= 0 && L ? L.CATCH[h.catch] : (h.catchFree || ""); }
export function sayCatch(h){
  const t = catchText(h); if(!t) return "";
  if(h.catch >= 0){ say(h, t); return t; }
  // じゆうに 打った くちぐせ：ひらがな・カタカナだけなら ゲームの 声を 1音ずつ つなげる。漢字や 英字が まじる ときは 端末の 読み上げの 声で 言う
  stopVoice();
  const yomi = t.replace(/[！!？?、。〜～ 　]/g, "");
  let ok = false;
  try{ if(V && V.isKana(yomi.replace(/[ー・]/g, ""))){ ok = V.speak("\u0001", "", {vid: vidOf(h), name: "x", yomi}); routeVoice(); } }catch(_e){}
  if(!ok) speakDevice(h, t);
  return t;
}
// ---- 端末の 読み上げの 声（じぶんで うった 言葉 だけ）----
const SS = window.speechSynthesis || null;
let jaVoices = [];
function loadVoices(){ try{ jaVoices = SS.getVoices().filter((v) => /^ja([-_]|$)/i.test(v.lang)); }catch(_e){} }
if(SS){ loadVoices(); try{ SS.addEventListener("voiceschanged", loadVoices); }catch(_e){} }
const isFemName = (n) => /female|haruka|ayumi|nanami|kyoko|sayaka|o-ren|mizuki|shiori|mayu|google|女/i.test(n);
const isMaleName = (n) => !isFemName(n) && /male|ichiro|keita|otoya|hattori|daichi|naoki|男/i.test(n);
function speakDevice(h, text){
  try{
    if(!SS || !window.SpeechSynthesisUtterance || !S.voiceOn || S.vol.voice <= 0) return false;
    if(!jaVoices.length) loadVoices();
    const u = new window.SpeechSynthesisUtterance(text); u.lang = "ja-JP";
    const v = jaVoices.find((x) => (h.voice === "m" ? isMaleName : isFemName)(x.name)) || jaVoices[0]; if(v) u.voice = v;
    // 男・女・赤ちゃんの ちがいは 高さと 速さで（男の声が 端末に ないときは 低くする）
    u.pitch = h.voice === "m" ? (v && isMaleName(v.name) ? 1 : .55) : h.voice === "b" ? 1.9 : 1.2; u.rate = h.voice === "b" ? .95 : 1.05; u.volume = Math.min(1, S.vol.voice);
    SS.speak(u); return true;
  }catch(_e){ return false; }
}
export function stopVoice(){ try{ if(V) V.stop(); }catch(_e){} try{ if(SS) SS.cancel(); }catch(_e){} }
// ---- こうかおん ----
function tone(f, d, type, vol, at, glide){
  if(!ctx) return; const t = ctx.currentTime + (at || 0), o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if(glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, glide), t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .2, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + d + .05);
}
const N = (n) => 261.63 * Math.pow(2, n / 12), DEG = [0, 2, 4, 5, 7, 9, 11, 12];
export function sfx(name){
  unlock(); if(!ctx || S.vol.sfx <= 0) return;
  switch(name){
    case "tap": tone(660, .08, "triangle", .16); break;
    case "ok": tone(523, .09, "triangle", .18); tone(784, .14, "triangle", .18, .08); break;
    case "no": tone(220, .18, "square", .12, 0, 150); break;
    case "coin": tone(988, .08, "square", .1); tone(1318, .22, "square", .1, .07); break;
    case "hit": tone(180, .16, "sawtooth", .22, 0, 60); break;
    case "crit": tone(300, .1, "sawtooth", .22, 0, 90); tone(900, .25, "square", .12, .06, 200); break;
    case "heal": [0, 4, 7, 12].forEach((n, i) => tone(N(n + 12), .3, "sine", .14, i * .08)); break;
    case "magic": [0, 3, 7, 10, 14].forEach((n, i) => tone(N(n + 12), .22, "triangle", .1, i * .05)); break;
    case "win": [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(N(n + 7), .26, "triangle", .16, i * .12)); break;
    case "lose": [7, 5, 3, 0].forEach((n, i) => tone(N(n), .32, "sine", .15, i * .22)); break;
    case "level": [0, 4, 7, 12, 16, 19].forEach((n, i) => tone(N(n + 12), .22, "square", .08, i * .08)); break;
    case "pop": tone(500, .08, "sine", .14, 0, 900); break;
    case "join": [0, 7, 12, 16].forEach((n, i) => tone(N(n + 12), .24, "triangle", .15, i * .1)); break;
  }
}
// ---- BGM（場面ごとの 曲ファイル）----
//  ふだん：ARE QUEST の 曲（game/bgm）。 クリスマス（12/1〜25）：ドリーム・フロンティアの クリスマスの 曲（メロディのみ・歌なし）
const Q = "../game/bgm/", XM = "../dream-frontier/bgm/xmas/", DF = "../dream-frontier/bgm/";
const q = (...n) => n.map((x) => Q + x + ".mp3"), xm = (...n) => n.map((x) => XM + x + ".mp3"), df = (...n) => n.map((x) => DF + x + ".mp3");
export const TRACKS = {
  normal: {title: q("opening"), island: [...q("town", "field"), ...df("fm_classic", "orch/01"), ...q("sea"), ...df("fm_entrance", "orch/03"), ...q("save")], maker: q("opening", "save"), battle: q("mainbattle", "midboss"), boss: q("secretboss", "midboss"), final: q("lastboss"), castle: q("demoncastle"), story: q("cave"), temple: q("castle"), ending: q("ending")},
  xmas: {title: xm(33), island: xm(31, 34, 33, 39, 36), maker: xm(36, 32), battle: xm(31, 38), boss: xm(35, 38), final: xm(37, 35), castle: xm(39, 38), story: xm(32), temple: xm(37), ending: xm(32)}
};
const SYNTH_OF = {title: "island", island: "island", maker: "maker", battle: "battle", boss: "battle", final: "battle", castle: "battle", story: "island", temple: "maker", ending: "island"};
let decks = [], cur = 0, scene = "", sceneKey = "", list = [];
const bad = new Set();
function silentWav(){ const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0));
  w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true); b.fill(128, 44);
  return "data:audio/wav;base64," + btoa(String.fromCharCode.apply(null, b)); }
let SIL = "";
const playDeck = (d) => { try{ const p = d.a.play(); if(p && p.then) p.then(() => { d.primed = true; }, () => {}); else d.primed = true; }catch(_e){} };
// ゆびで さわった しゅんかんに、まだの プレーヤーを 1回 ならして おく（iPhone は これが ないと あとから 鳴らせない）
function primeDecks(){
  decks.forEach((d) => {
    if(d.primed || d.url || d.priming) return;
    d.priming = true;
    try{ d.a.src = SIL; const p = d.a.play(); if(p && p.then) p.then(() => { d.primed = true; d.priming = false; }, () => { d.priming = false; }); else { d.primed = true; d.priming = false; } }catch(_e){ d.priming = false; }
  });
}
function makeDecks(){
  SIL = silentWav();
  for(let i = 0; i < 2; i++){
    const a = new Audio(); a.preload = "auto"; a.setAttribute("playsinline", "");
    const g = ctx.createGain(); g.gain.value = 0; ctx.createMediaElementSource(a).connect(g); g.connect(duckGain);
    const d = {a, g, url: "", timer: 0, primed: false, priming: false};
    a.addEventListener("ended", () => { if(decks[cur] === d && d.url && list.length > 1) playTrack(list[(list.indexOf(d.url) + 1) % list.length]); });
    a.addEventListener("error", () => { if(decks[cur] === d && d.url){ bad.add(d.url); const ok = list.filter((u) => !bad.has(u)); if(ok.length) playTrack(ok[0]); else { d.url = ""; synthBgm(SYNTH_OF[scene] || "island"); } } });
    decks.push(d);
  }
}
function nextIndex(key, n){
  let m = {}; try{ m = JSON.parse(localStorage.getItem("g16_bgm_i") || "{}"); }catch(_e){}
  const i = ((m[key] === undefined ? -1 : m[key]) + 1) % n; m[key] = i; try{ localStorage.setItem("g16_bgm_i", JSON.stringify(m)); }catch(_e){} return i;
}
function fadeTo(d, v, sec){ const t = ctx.currentTime; d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(d.g.gain.value, t); d.g.gain.linearRampToValueAtTime(v, t + sec); }
function stopDeck(d){ fadeTo(d, 0, .7); clearTimeout(d.timer); d.timer = setTimeout(() => { d.a.pause(); d.url = ""; }, 750); }
function playTrack(url){
  stopSynth();
  const old = decks[cur]; if(old.url) stopDeck(old); else old.a.pause(); cur = 1 - cur;
  const d = decks[cur]; clearTimeout(d.timer); d.url = url; d.a.loop = list.length === 1; d.a.src = url;
  d.g.gain.cancelScheduledValues(ctx.currentTime); d.g.gain.value = 0; fadeTo(d, 1, .7);
  if(S.vol.bgm > 0 && !document.hidden) playDeck(d);
}
// 場面の 曲を ながす（場面が おなじ ときは そのまま）。""＝とめる
export function bgm(name){
  unlock(); if(!ctx) return;
  if(!name){ scene = ""; sceneKey = ""; list = []; decks.forEach((d) => { if(d.url) stopDeck(d); }); stopSynth(); driveSync(); return; }
  scene = name;
  const drive = driveSync();
  const set = periodOf(today()) === "xmas" ? "xmas" : "normal", key = (drive ? "drive:" : set + ":") + name;
  if(key === sceneKey) return;
  sceneKey = key;
  if(drive){ list = []; decks.forEach((d) => { if(d.url) stopDeck(d); }); stopSynth(); return; }
  list = (TRACKS[set][name] || TRACKS[set].island).filter((u) => !bad.has(u));
  if(!list.length){ synthBgm(SYNTH_OF[name] || "island"); return; }
  playTrack(list[nextIndex(key, list.length)]);
}
// 日付が かわった とき、おなじ 場面で 曲の 組を 選びなおす
export function refreshBgm(){ const n = scene; if(n){ sceneKey = ""; bgm(n); } }
export const nowPlaying = () => (decks[cur] && decks[cur].url) || "";
export function stopBgm(){ bgm(""); }
// 声・うたの あいだは BGM を 小さく
function duckTick(){
  if(!ctx) return; const sp = window.speechSynthesis;
  const singing = ctx.currentTime < singUntil, talking = (V && V._on) || (sp && sp.speaking);
  duck = talking ? .35 : 1;
  duckGain.gain.setTargetAtTime(singing ? .04 : duck, ctx.currentTime, .12);   // うたの あいだは ほぼ 消す
  // Drive の 曲が 読みこめた／使えなく なった ときは、いまの 場面の 曲を えらびなおす
  const drive = driveSync();
  if(scene && drive !== sceneKey.startsWith("drive:")){ const n = scene; sceneKey = ""; bgm(n); }
}
// ---- Drive の 曲（shared/are-bgm.js）----
const DRIVE_SCENES = {title: 1, island: 1, maker: 1};   // 戦い・物語の 場面は ゲームの 曲
const DRIVE_SEASON = {xmas: "christmas", yearend: "winter", newyear: "NewYear", winter: "winter", spring: "spring", summer: "summer", autumn: "autumn"};
let duck = 1;
try{ window.ARE_BGM_SEASON = () => DRIVE_SEASON[periodOf(today())] || ""; }catch(_e){}
let seasonSent = false;
function driveSync(){
  const B = window.AREBgm; if(!B || !B.vol || !ctx) return false;
  if(!seasonSent){ seasonSent = true; try{ B.setSeason(window.ARE_BGM_SEASON); }catch(_e){} }   // あとから 読みこまれた ときにも 季節を つたえる
  const singing = ctx.currentTime < singUntil;   // うたの あいだは とめる（iPhone は 音量を かえられない ため）
  const want = !singing && (!scene || !!DRIVE_SCENES[scene]) && periodOf(today()) !== "xmas" && S.vol.bgm > 0;
  try{ B.vol(S.vol.bgm * duck); B.hold(!want); return want && !!scene && B.owns(); }catch(_e){ return false; }
}
document.addEventListener("visibilitychange", () => {
  const d = decks[cur]; if(!d) return;
  if(document.hidden){ decks.forEach((x) => x.a.pause()); } else if(d.url && S.vol.bgm > 0){ d.a.play().catch(() => {}); }
});
// ---- 予備の BGM（曲ファイルが 読めない ときの オリジナル ループ）----
const BGM = {
  island: {bpm: 96, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], mel: [4, 7, 9, 7, 4, 2, 4, 0, 5, 9, 12, 9, 5, 4, 2, 0], wave: "triangle"},
  battle: {bpm: 144, chords: [[0, 3, 7], [8, 12, 15], [5, 8, 12], [7, 10, 14]], mel: [7, 7, 10, 7, 12, 10, 7, 3, 8, 8, 12, 8, 14, 12, 8, 3], wave: "square"},
  maker: {bpm: 108, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], mel: [7, 9, 12, 9, 7, 4, 7, 9, 9, 12, 14, 12, 9, 7, 4, 2], wave: "triangle"}
};
function synthBgm(mode){
  if(!ctx) return; if(bgmMode === mode) return; bgmMode = mode; clearInterval(bgmTimer); if(!mode || !BGM[mode]) return;
  const B = BGM[mode], beat = 60 / B.bpm; let step = 0, next = ctx.currentTime + .1;
  const play = () => {
    if(!ctx || S.vol.bgm <= 0) { next = ctx ? ctx.currentTime + .2 : 0; return; }
    while(next < ctx.currentTime + .6){
      const bar = Math.floor(step / 4) % B.chords.length, ch = B.chords[bar], i = step % 16;
      const t0 = next - ctx.currentTime;
      const mk = (f, d, type, v, at) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; const t = ctx.currentTime + at; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(bgmGain); o.start(t); o.stop(t + d + .05); };
      if(step % 4 === 0) ch.forEach((n) => mk(N(n - 12), beat * 3.6, "sine", .12, t0));
      mk(N(B.mel[i % B.mel.length] - 0), beat * .9, B.wave, .09, t0);
      if(step % 2 === 0) mk(N(ch[0] - 24), beat * .5, "sine", .16, t0);
      next += beat; step++;
    }
  };
  play(); bgmTimer = setInterval(play, 200);
}
function stopSynth(){ clearInterval(bgmTimer); bgmMode = ""; }
// ---- うた ----
const bufCache = new Map();
async function loadBuf(url){
  if(bufCache.has(url)) return bufCache.get(url);
  const p = fetch(url).then((r) => r.ok ? r.arrayBuffer() : Promise.reject()).then((ab) => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej))).catch(() => null);
  bufCache.set(url, p); return p;
}
let singGen = 0, singNodes = [];
export function stopSing(){ singGen++; singUntil = 0; singNodes.forEach((n) => { try{ n.stop(); }catch(_e){} }); singNodes = []; }
// h＝うたう ヒーロー、lines＝歌う 行の 数（なし＝ぜんぶ）。 onLine(i, text) で 歌詞を 出す。
const stopSingNodes = () => { singNodes.forEach((n) => { try{ n.stop(); }catch(_e){} }); singNodes = []; };
export async function sing(h, songId, o){
  unlock(); if(!ctx) return 0; o = o || {}; const gen = ++singGen;
  const song = L.SONGS.find((s) => s.id === songId) || L.SONGS[0], mel = MELODY[song.id], vid = vidOf(h);
  stopSingNodes(); const n = o.lines || song.lines.length, beat = 60 / (song.id === "s3" ? 78 : song.id === "s2" ? 108 : 100);
  const files = song.lines.slice(0, n).map((t) => { try{ return V.plan(t, "", {vid}).segs[0].f; }catch(_e){ return null; } });
  const bufs = await Promise.all(files.map((f) => f ? loadBuf("voice/" + f + ".mp3") : null));
  if(gen !== singGen) return 0;
  let t = ctx.currentTime + .25, total = 0; const t0 = t; const root = h.voice === "b" ? 12 : h.voice === "f" ? 7 : 0;
  for(let i = 0; i < n; i++){
    const notes = mel[i % mel.length], len = notes.reduce((a, x) => a + x[1], 0) * beat;
    // 声（メロディーの ながさに あわせて 少し のばす／ちぢめる）
    const b = bufs[i];
    if(b && S.voiceOn){ const src = ctx.createBufferSource(); src.buffer = b; src.playbackRate.value = clampRate(b.duration / Math.max(.4, len * .92)); src.connect(voiceGain); src.start(t); singNodes.push(src); }
    // メロディー
    let tt = t; notes.forEach(([d, bl]) => { const f = N(DEG[d % 8] + (d >= 7 ? 12 : 0) + 12 + root); const o2 = ctx.createOscillator(), g = ctx.createGain(); o2.type = "triangle"; o2.frequency.value = f; g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.1, tt + .03); g.gain.exponentialRampToValueAtTime(.0008, tt + bl * beat * .95); o2.connect(g); g.connect(bgmGain.gain.value > 0 ? bgmGain : sfxGain); o2.start(tt); o2.stop(tt + bl * beat); singNodes.push(o2); tt += bl * beat; });
    // 伴奏（4拍ごとに コード）
    for(let k = 0; k < Math.ceil(len / (beat * 2)); k++){ const base = N(DEG[(k % 2) ? 4 : 0] - 12 + root), o3 = ctx.createOscillator(), g3 = ctx.createGain(); o3.type = "sine"; o3.frequency.value = base; const st = t + k * beat * 2; g3.gain.setValueAtTime(0, st); g3.gain.linearRampToValueAtTime(.11, st + .03); g3.gain.exponentialRampToValueAtTime(.0008, st + beat * 1.9); o3.connect(g3); g3.connect(sfxGain); o3.start(st); o3.stop(st + beat * 2); singNodes.push(o3); }
    if(o.onLine) setTimeout(() => { if(gen === singGen) o.onLine(i, song.lines[i]); }, Math.max(0, (t - ctx.currentTime) * 1000));
    t += len + beat * .5; total = t - t0;
  }
  singUntil = t;
  if(o.onEnd) setTimeout(() => { if(gen === singGen) o.onEnd(); }, Math.max(0, (t - ctx.currentTime) * 1000));
  return total;
}
const clampRate = (r) => Math.max(.7, Math.min(1.5, r));
export const songName = (id) => SONG_FX[id] ? SONG_FX[id].n : ["", "", "", ""];
