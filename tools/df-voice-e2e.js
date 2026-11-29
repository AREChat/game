// ドリーム・フロンティアの「声の 1本道」（df-voice.js）の テスト：声が かさならない／字幕が 声と ずれない。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-voice-e2e.js
// やりかた：ブラウザの Audio を「にせもの」に すりかえて、鳴りはじめ／おわり／しっぱい を テストから 自由に 起こす。
//   ・同時に 鳴っている 声は いつも 1つ以下か（かさならない）
//   ・字幕は 声が 鳴りはじめてから 声が おわるまで か（読みこみ待ちで ずれない）
//   ・音オフ／ファイルなし／再生しっぱい／とちゅうで ライドが おわる でも ハマらないか
//   ・ライドごとの セリフの 予定表（cheese）が、ながさで かさなっていないか
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }
const eq = (a, b, m) => check(JSON.stringify(a) === JSON.stringify(b), m + "（期待 " + JSON.stringify(b) + " 実際 " + JSON.stringify(a) + "）");

const FAKE = () => {
  window.__au = [];                       // つくられた にせ Audio ぜんぶ
  window.__playingNow = () => window.__au.filter((a) => a.__playing).length;
  window.__maxPlaying = 0;
  window.Audio = class {
    constructor(u){ this.src = u; this.volume = 1; this.currentTime = 0; this.duration = NaN; this.paused = true; this.preload = ""; this.__playing = false; this.__loads = 0; this.__plays = 0; window.__au.push(this); }
    load(){ this.__loads++; }
    play(){
      this.__plays++; this.paused = false;
      if(window.__failPlay){ return Promise.reject(new Error("blocked")); }
      this.__pending = true; return Promise.resolve();
    }
    pause(){ this.paused = true; this.__playing = false; this.__pending = false; }
    // テストから：声が ほんとうに 鳴りはじめた／おわった／エラー
    __start(d){ if(!this.__pending) return; this.__pending = false; this.__playing = true; this.duration = d; window.__maxPlaying = Math.max(window.__maxPlaying, window.__playingNow()); if(this.onplaying) this.onplaying(); }
    __end(){ this.__playing = false; if(this.onended) this.onended(); }
    __err(){ this.__playing = false; if(this.onerror) this.onerror(); }
    addEventListener(){} removeEventListener(){}
  };
};

async function fresh(browser, extra){
  const ctx = await browser.newContext({viewport: {width: 900, height: 700}, serviceWorkers: "block"});
  await ctx.addInitScript(FAKE);
  if(extra) await ctx.addInitScript(extra);
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForTimeout(300);
  await page.evaluate(async () => {
    const m = await import("/dream-frontier/js/df-voice.js"), a = await import("/dream-frontier/js/audio.js");
    window.V = m; window.Snd = a.Snd; m.voiceReset(); a.Snd.setOn(true);
  });
  return {ctx, page, errs};
}
const mk = (page) => page.evaluate(() => { window.R = {cap: null, voices: []}; window.G = {t: 0}; return true; });

(async () => {
  const browser = await chromium.launch();

  // ===== 1. ひとつだけ 話す =====
  cur = "ひとつ";
  {
    const t = await fresh(browser), p = t.page; await mk(p);
    await p.evaluate(() => { V.speak(G, R, "cheese_q01", "gf", "テスト1", 3); });
    let s = await p.evaluate(() => ({st: V.voiceState(), cap: R.cap && {who: R.cap.who, text: R.cap.text}, n: __au.length, url: __au[0] && __au[0].src, plays: __au[0] && __au[0].__plays}));
    eq(s.st.cur, "cheese_q01", "すぐ はじまる"); eq(s.cap, {who: "gf", text: "テスト1"}, "字幕が でる");
    check(/\/dream-frontier\/voice\/cheese_q01\.mp3$/.test(s.url), "声の URL: " + s.url); eq(s.plays, 1, "play は 1回");
    // 鳴りはじめる まえは 字幕の ながさ＝せりふの ながさ + 0.8
    let u0 = await p.evaluate(() => R.cap.until); check(Math.abs(u0 - 3.8) < .01, "鳴りはじめる まえの 字幕の 終わり 3.8: " + u0);
    // 読みこみに 1.7びょう かかってから 鳴った → 字幕は そこから 数えなおす
    await p.evaluate(() => { G.t = 1.7; V.voiceTick(G); __au[0].__start(2.5); });
    let u1 = await p.evaluate(() => R.cap.until); check(Math.abs(u1 - (1.7 + 2.5 + .5)) < .01, "鳴りはじめてから 字幕を 数えなおす 4.7: " + u1);
    // 字幕は 声の さいちゅう ずっと 出ている（鳴りはじめ + 2.5 の すこし まえまで）
    await p.evaluate(() => { G.t = 4.1; V.voiceTick(G); });
    check(await p.evaluate(() => G.t < R.cap.until && V.voiceState().cur === "cheese_q01"), "声の 途中は 字幕が 出たまま");
    // 声が おわる → すぐ 字幕を 消しはじめる（0.25びょう いない）
    await p.evaluate(() => { G.t = 4.2; __au[0].__end(); V.voiceTick(G); });
    s = await p.evaluate(() => ({cur: V.voiceState().cur, until: R.cap.until}));
    eq(s.cur, null, "おわったら 空く"); check(s.until <= 4.2 + .26, "声が おわったら 字幕も すぐ 消える: " + s.until);
    check(await p.evaluate(() => !__au[0].__playing && __au[0].paused), "おわった 声は とまっている");
    check(t.errs.length === 0, "エラー: " + t.errs.join("|")); await t.ctx.close();
  }

  // ===== 2. かさならない（待ちの じゅんばん）=====
  cur = "じゅんばん";
  {
    const t = await fresh(browser), p = t.page; await mk(p);
    await p.evaluate(() => { V.speak(G, R, "a", "gaku", "A", 3); V.speak(G, R, "b", "mimi", "B", 3); V.speak(G, R, "c", "cat", "C", 3); });
    eq(await p.evaluate(() => V.voiceState().queued), ["b", "c"], "あとの 2つは 待ち");
    eq(await p.evaluate(() => __au.map((a) => a.src.split("/").pop())), ["a.mp3"], "Audio は a だけ つくった（かさねて 鳴らさない）");
    await p.evaluate(() => { G.t = .2; __au[0].__start(2.0); });
    // a が 鳴っている あいだに tick しても b は はじまらない
    for(const tt of [.5, 1, 1.5, 2.1]) await p.evaluate((x) => { G.t = x; V.voiceTick(G); }, tt);
    eq(await p.evaluate(() => V.voiceState().cur), "a", "a が 話している間は a のまま");
    check(await p.evaluate(() => __playingNow() === 1), "同時に 鳴っているのは 1つ");
    check(await p.evaluate(() => R.cap.text === "A"), "字幕も A のまま（B は まだ 出さない）");
    await p.evaluate(() => { G.t = 2.3; __au[0].__end(); V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "b", "a が おわったら b");
    check(await p.evaluate(() => R.cap.text === "B" && R.cap.who === "mimi"), "字幕が B に かわる");
    check(await p.evaluate(() => __au.length === 2 && __au[0].paused && !__au[0].__playing), "a は とまり、Audio は 2つめだけ");
    await p.evaluate(() => { G.t = 2.4; __au[1].__start(1.0); G.t = 3.5; __au[1].__end(); V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "c", "つぎは c（じゅんばんどおり）");
    await p.evaluate(() => { G.t = 3.6; __au[2].__start(1.0); G.t = 4.7; __au[2].__end(); V.voiceTick(G); });
    eq(await p.evaluate(() => [V.voiceState().cur, V.voiceState().queued]), [null, []], "ぜんぶ おわって 空");
    check(await p.evaluate(() => __maxPlaying) === 1, "さいだい同時再生 1: " + await p.evaluate(() => __maxPlaying));
    check(t.errs.length === 0, "エラー: " + t.errs.join("|")); await t.ctx.close();
  }

  // ===== 3. 待ちすぎた せりふは とばす／keep は とばさない／たまりすぎ =====
  cur = "待ちすぎ";
  {
    const t = await fresh(browser), p = t.page; await mk(p);
    await p.evaluate(() => { V.speak(G, R, "a", "gaku", "A", 8); V.speak(G, R, "old", "mimi", "古い", 2); V.speak(G, R, "keep", "cat", "残す", 2, false, {keep: true}); });
    await p.evaluate(() => { G.t = .1; __au[0].__start(8); G.t = 5; V.voiceTick(G); });   // 5びょう あとに a が おわった
    await p.evaluate(() => { G.t = 8.2; __au[0].__end(); V.voiceTick(G); });
    // old は 8.2 - 0 > 3.5 で とばされ、keep は のこる
    eq(await p.evaluate(() => V.voiceState().cur), "keep", "待ちすぎの old は とばし、keep は 鳴らす");
    // たまりすぎ（最大 4）
    await p.evaluate(() => { V.voiceReset(); G.t = 0; V.speak(G, R, "x0", "gaku", "0", 3); for(let i = 1; i <= 7; i++) V.speak(G, R, "x" + i, "gaku", String(i), 3); });
    eq(await p.evaluate(() => V.voiceState().queued), ["x4", "x5", "x6", "x7"], "待ちは 最大 4（ふるい ものから すてる）");
    check(t.errs.length === 0, "エラー: " + t.errs.join("|")); await t.ctx.close();
  }

  // ===== 4. 優先度（さえぎる）=====
  cur = "さえぎる";
  {
    const t = await fresh(browser), p = t.page; await mk(p);
    await p.evaluate(() => { V.speak(G, R, "a", "gaku", "A", 5); V.speak(G, R, "b", "mimi", "B", 2); G.t = .1; __au[0].__start(5); V.speak(G, R, "urgent", "cmd", "緊急", 2, false, {pri: 5}); });
    const s = await p.evaluate(() => ({cur: V.voiceState().cur, q: V.voiceState().queued, a0: __au[0].paused && !__au[0].__playing, text: R.cap.text, n: __au.length}));
    eq(s.cur, "urgent", "pri が 高いと さえぎる"); eq(s.q, [], "待ちは クリア"); check(s.a0, "さえぎられた 声は とまる"); eq(s.text, "緊急", "字幕も 緊急"); eq(s.n, 2, "Audio は 2つ");
    // おなじ pri では さえぎらない
    await p.evaluate(() => { V.speak(G, R, "z", "gaku", "Z", 1, false, {pri: 5}); });
    eq(await p.evaluate(() => V.voiceState().cur), "urgent", "おなじ pri は さえぎらない");
    check(t.errs.length === 0, "エラー: " + t.errs.join("|")); await t.ctx.close();
  }

  // ===== 5. 音オフ：Audio を つくらず、字幕は ながさで すすむ =====
  cur = "音オフ";
  {
    const t = await fresh(browser), p = t.page; await mk(p);
    await p.evaluate(() => { Snd.setOn(false); V.speak(G, R, "a", "gaku", "A", 2); V.speak(G, R, "b", "mimi", "B", 2); });
    eq(await p.evaluate(() => __au.length), 0, "Audio を つくらない");
    check(await p.evaluate(() => R.cap.text === "A"), "字幕は 出る");
    await p.evaluate(() => { G.t = 1.5; V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "a", "ながさの 途中は a");
    await p.evaluate(() => { G.t = 2.2; V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "b", "ながさが すぎたら b");
    await p.evaluate(() => { G.t = 4.5; V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), null, "b も おわる");
    // 音を もどすと また 鳴る
    await p.evaluate(() => { Snd.setOn(true); V.speak(G, R, "c", "gaku", "C", 2); });
    eq(await p.evaluate(() => __au.length), 1, "音を もどすと Audio を つくる");
    check(t.errs.length === 0, "エラー: " + t.errs.join("|")); await t.ctx.close();
  }

  // ===== 6. 再生しっぱい（自動再生ブロック／ファイルなし）でも ハマらない =====
  cur = "しっぱい";
  {
    const t = await fresh(browser, () => { window.__failPlay = true; }), p = t.page; await mk(p);
    await p.evaluate(() => { V.speak(G, R, "a", "gaku", "A", 2); V.speak(G, R, "b", "mimi", "B", 2); });
    await p.waitForTimeout(50);   // play() の reject は マイクロタスクで 来る
    check(await p.evaluate(() => R.cap.text === "A"), "しっぱいしても 字幕は 出る");
    await p.evaluate(() => { G.t = 1; V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "a", "ながさ までは a");
    await p.evaluate(() => { G.t = 2.3; V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "b", "ながさが すぎたら つぎへ（ハマらない）");
    // onerror（ファイルが ない）
    await p.evaluate(() => { window.__failPlay = false; V.voiceReset(); G.t = 10; V.speak(G, R, "nofile", "gaku", "N", 2); __au[__au.length - 1].__err(); V.speak(G, R, "after", "mimi", "後", 2); G.t = 12.3; V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "after", "onerror でも ながさで つぎへ");
    // 鳴りはじめない まま（読みこみが 終わらない）→ ながさ + 2.5 で あきらめる
    await p.evaluate(() => { V.voiceReset(); G.t = 20; V.speak(G, R, "stuck", "gaku", "S", 2); G.t = 21.5; V.speak(G, R, "next", "mimi", "次", 2); G.t = 22.4; V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "stuck", "まだ あきらめない（22.4）");
    await p.evaluate(() => { G.t = 24.6; V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "next", "ながさ+2.5 を すぎたら あきらめて つぎへ");
    // 鳴りはじめたのに おわりが 来ない → ほけん
    await p.evaluate(() => { V.voiceReset(); G.t = 30; V.speak(G, R, "long", "gaku", "L", 2); G.t = 30.1; __au[__au.length - 1].__start(2); V.speak(G, R, "n2", "mimi", "2", 2); G.t = 33.2; V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "long", "ほけん まえ（33.2）");
    await p.evaluate(() => { G.t = 33.5; V.voiceTick(G); });
    eq(await p.evaluate(() => V.voiceState().cur), "n2", "おわりが 来なくても ほけんで つぎへ");
    check(t.errs.length === 0, "エラー: " + t.errs.join("|")); await t.ctx.close();
  }

  // ===== 7. stopVoices（ライドを やめた／つぎの ライド）=====
  cur = "stop";
  {
    const t = await fresh(browser), p = t.page; await mk(p);
    await p.evaluate(() => { V.speak(G, R, "a", "gaku", "A", 5); V.speak(G, R, "b", "mimi", "B", 2); G.t = .2; __au[0].__start(5); R.voices = [1, 2]; V.stopVoices(R); });
    const s = await p.evaluate(() => ({st: V.voiceState(), paused: __au[0].paused, pl: __au[0].__playing, v: R.voices.length, until: R.cap.until}));
    eq(s.st.cur, null, "止まる"); eq(s.st.queued, [], "待ちも 空"); check(s.paused && !s.pl, "声が とまる"); eq(s.v, 0, "R.voices も 空"); check(s.until <= .2 + .26, "字幕も 消える: " + s.until);
    // 止めたあと、古い 声の onended が 来ても なにも おこらない
    await p.evaluate(() => { __au[0].__end(); V.speak(G, R, "c", "gaku", "C", 2); });
    eq(await p.evaluate(() => V.voiceState().cur), "c", "止めたあとの 新しい せりふは ふつうに 鳴る");
    check(await p.evaluate(() => { __au[0].__start(1); return __playingNow(); }) <= 1, "止めた 声が 生き返らない");
    check(t.errs.length === 0, "エラー: " + t.errs.join("|")); await t.ctx.close();
  }

  // ===== 8. 先読み（preloadVoices）=====
  cur = "先読み";
  {
    const t = await fresh(browser), p = t.page; await mk(p);
    await p.evaluate(() => { V.preloadVoices(["p1", "p2", "p1"]); });
    eq(await p.evaluate(() => __au.map((a) => a.src.split("/").pop() + ":" + a.__loads)), ["p1.mp3:1", "p2.mp3:1"], "重複せず 1本ずつ 読みこむ");
    await p.evaluate(() => { V.speak(G, R, "p1", "gaku", "P", 2); });
    eq(await p.evaluate(() => __au.length), 2, "先読みした Audio を つかう（作りなおさない）");
    await p.evaluate(() => { G.t = 3; V.voiceTick(G); __au[0].__start(1); __au[0].__end(); V.voiceTick(G); V.speak(G, R, "p1", "gaku", "P again", 2); });
    eq(await p.evaluate(() => __au.length), 3, "2回めは あたらしく つくる（同じ Audio を 2回 使わない）");
    await p.evaluate(() => { Snd.setOn(false); V.voiceReset(); V.preloadVoices(["q1"]); });
    eq(await p.evaluate(() => __au.length), 3, "音オフの ときは 先読みしない");
    check(t.errs.length === 0, "エラー: " + t.errs.join("|")); await t.ctx.close();
  }

  // ===== 9. 字幕の 画面部品（capShow / capHide）=====
  cur = "字幕DOM";
  {
    const t = await fresh(browser), p = t.page; await mk(p);
    await p.evaluate(() => { V.speak(G, R, "a", "mimi", "こんにちは", 2); V.capShow(R, G); });
    let h = await p.evaluate(() => (document.getElementById("dfCap") || {}).textContent);
    check(h && h.indexOf("ミミ") >= 0 && h.indexOf("こんにちは") >= 0, "字幕に 名前と せりふ: " + h);
    await p.evaluate(() => { G.t = 1; __au[0].__start(1.2); V.capShow(R, G); });
    check(await p.evaluate(() => document.getElementById("dfCap").textContent.indexOf("こんにちは") >= 0), "声の 途中は 出ている");
    await p.evaluate(() => { G.t = 2.2; __au[0].__end(); V.capShow(R, G); });
    check(await p.evaluate(() => document.getElementById("dfCap").textContent.indexOf("こんにちは") >= 0), "おわった しゅんかんは まだ 0.25びょう だけ 残る");
    await p.evaluate(() => { G.t = 2.5; V.capShow(R, G); });
    check(await p.evaluate(() => document.getElementById("dfCap").textContent === ""), "声が おわって 0.3びょう あとには 字幕が 消える");
    await p.evaluate(() => V.capHide());
    check(await p.evaluate(() => !document.getElementById("dfCap")), "capHide で 部品を 消す");
    check(t.errs.length === 0, "エラー: " + t.errs.join("|")); await t.ctx.close();
  }

  // ===== 10. チーズいせき：セリフの 予定表が ながさで かさなっていないか =====
  cur = "予定表";
  {
    const t = await fresh(browser), p = t.page;
    const r = await p.evaluate(async () => {
      const m = await import("/dream-frontier/js/df-x-cheese.js"), l = await import("/dream-frontier/js/df-x-cheese-lines.js");
      return {ev: m.schedule(), L: l.LINES, TOT: m.TOT, QT: m.QT};
    });
    const ev = r.ev.slice().sort((a, b) => a.t - b.t); let n = 0;
    for(let i = 0; i < ev.length; i++){
      const L = r.L[ev[i].id]; check(!!L, "せりふ表に ない: " + ev[i].id); if(!L) continue;
      if(i + 1 < ev.length){ const over = ev[i].t + L[2] - ev[i + 1].t; if(over > .05){ n++; console.log("NG: [予定表] 重なり " + ev[i].id + "@" + ev[i].t.toFixed(1) + "（" + L[2] + "びょう）→ " + ev[i + 1].id + "@" + ev[i + 1].t.toFixed(1) + "  食いこみ " + over.toFixed(2)); ng++; } }
      check(ev[i].t + L[2] <= r.TOT + 3.2, "ライドの おわり（TOT+3.2）を こえる: " + ev[i].id);
    }
    check(ev.length > 30, "予定の 数: " + ev.length);
    check(t.errs.length === 0, "エラー: " + t.errs.join("|")); await t.ctx.close();
  }

  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）");
  process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
