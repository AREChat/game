// ドリームフロンティア：バードスプラッシュの 専用曲5きょく（bgm/spl/01〜05）のテスト（2026-12-11）
//   ① バードスプラッシュに のっている あいだだけ spl_01〜05 が ながれる ② ほかの アトラクション・あるきでは ぜったいに ながれない
//   ③ 1まわり するまで おなじ 曲は 出ない／つづけて おなじ 曲に ならない ④ 5つの mp3 が ある ⑤ 1きょく おわると つぎの きょくへ
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ng = 0, ok = 0; const check = (c, m) => { if(c){ ok++; } else { ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]});
  const ctx = await browser.newContext({viewport: {width: 900, height: 600}, serviceWorkers: "block"});
  await ctx.addInitScript(() => {   // ほんものの おとは ならさず、ながれている 曲を しらべる（にせの Audio）
    window.__fa = []; window.__ps = [];
    window.Audio = class { constructor(src){ this.src = String(src || ""); this.volume = 1; this.paused = true; this.currentTime = 0; this.loop = false; this.readyState = 4; this.duration = 300; this._l = {}; window.__fa.push(this); }
      load(){} setAttribute(){} play(){ this.paused = false; window.__ps.push(this.src); return Promise.resolve(); } pause(){ this.paused = true; }
      addEventListener(t, f){ (this._l[t] = this._l[t] || []).push(f); } removeEventListener(){} _end(){ (this._l.ended || []).forEach((f) => { try{ f({}); }catch(e){} }); } };
    try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){}
  });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html"); await page.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await page.waitForTimeout(1500); await page.click("#startBtn"); await page.waitForTimeout(800);
  const r = await page.evaluate(async () => {
    const A = await import("/dream-frontier/js/audio.js"), g = window.__df.game, S = A.Snd, atts = window.__df.att;
    const list = Array.isArray(atts) ? atts : Object.values(atts), spl = list.find((a) => a.id === "splash");
    const SP = /^spl_0[1-5]$/, o = {bad: [], seqs: [], tracksAlive: 0};
    for(const style of ["auto", "classic", "orch", "entrance", "spring", "summer", "xmas", "old"]){
      S.setBgmStyle(style);
      g.mode = "walk"; g.ride = null;
      for(const z of ["center", "grove", "sky", "lagoon"]){ S.setBgm("walk:" + z); if(SP.test(S.currentKey())) o.bad.push("walk/" + style + "/" + z); }
      for(const k of ["spl_01", "spl_03", "spl_bag"]){ S.setBgm(k); if(SP.test(S.currentKey()) || S.currentKey() === "spl_bag") o.bad.push("direct/" + style + "/" + k); }
      for(const a of list){ if(a.id === "splash") continue; g.mode = "ride"; g.ride = {a, A: {}, startId: "t"}; S.setBgm(g.bgmKey()); if(SP.test(S.currentKey())) o.bad.push(a.id + "/" + style); }
    }
    S.setBgmStyle("auto");
    // ドライブの 曲（AREBgm）を とめる（hold）のは、バードスプラッシュの 専用曲の ときだけ
    const holds = []; window.AREBgm = window.AREBgm || {}; window.AREBgm.hold = (v) => holds.push(v);
    g.mode = "walk"; g.ride = null; S.setBgm("walk:center"); o.holdWalk = holds[holds.length - 1];
    g.mode = "ride"; g.ride = {a: list.find((a) => a.id === "wheel"), A: {}, startId: "w"}; S.setBgm(g.bgmKey()); o.holdOther = holds[holds.length - 1];
    const wj = list.find((a) => a.id === "worldjet");
    g.mode = "ride"; g.ride = {a: wj, A: {music: "mars"}, startId: "m"}; S.setBgm(g.bgmKey()); o.holdMars = holds[holds.length - 1] && S.currentKey() === "mars";
    g.ride = {a: wj, A: {music: "jupiter"}, startId: "j"}; S.setBgm(g.bgmKey()); o.holdJup = holds[holds.length - 1] && S.currentKey() === "jupiter";
    g.mode = "walk"; g.ride = null; S.setBgm("mars"); o.holdMarsWalk = holds[holds.length - 1];
    // ② バードスプラッシュ：5きょくが 1まわり（ふくろ）
    g.mode = "ride"; g.ride = {a: spl, A: {music: "splash"}, startId: "s0"};
    const key = g.bgmKey(); o.key = key;
    S.setBgm(key); const first = S.currentKey(); o.first = first;
    o.okFirst = SP.test(first);
    // 「おわった」を 10かい（audio の ended を はっかさせる）→ 5きょくが 1まわりするまで おなじ 曲は 出ない
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)), playing = () => window.__fa.filter((a) => !a.paused).map((a) => a.src.replace(/^.*\/bgm\//, ""));
    S.resume && S.resume(); S.setOn && S.setOn(true); S.startBgm && S.startBgm(); await wait(600);
    const seq = [S.currentKey()]; o.maxPlay = 0, o.playing = [];
    for(let i = 0; i < 10; i++){
      const cur = window.__fa.find((a) => !a.paused && /\/bgm\/spl\//.test(a.src)); if(!cur){ o.noPlay = (o.noPlay || 0) + 1; break; }
      cur._end(); await wait(1300); seq.push(S.currentKey()); const pl = playing().filter((n) => /^spl\//.test(n)); o.maxPlay = Math.max(o.maxPlay, pl.length); o.playing.push(pl.join("+")); }
    o.seq = seq;
    // ③ のりなおし（べつの startId）でも きちんと ながれる
    for(let i = 0; i < 10; i++){ g.ride = {a: spl, A: {music: "splash"}, startId: "r" + i}; S.setBgm(g.bgmKey()); o.seqs.push(S.currentKey()); }
    o.holdSpl = holds[holds.length - 1];
    // ④ おりたら あるきの 曲に もどる
    g.mode = "walk"; g.ride = null; S.setBgm("walk:center"); o.after = S.currentKey();
    return o;
  });
  check(r.bad.length === 0, "専用曲が ほかで 流れた：" + r.bad.slice(0, 8).join(" | "));
  check(r.key && r.key.indexOf("rand:splash:") === 0, "ライド中の 曲の 指定 " + r.key);
  check(!r.noPlay, "曲が じっさいに ならされた");
  { const s1 = r.seq.slice(0, 5), s2 = r.seq.slice(5, 10); check(new Set(s1).size === 5 && s1.every((k) => /^spl_0[1-5]$/.test(k)), "さいしょの 5きょくは ぜんぶ ちがう（1まわり） " + s1.join(",")); check(new Set(s2).size === 5, "つぎの 5きょくも ぜんぶ ちがう " + s2.join(",")); check(r.seq[4] !== r.seq[5], "まわりの つなぎ目で おなじ 曲が つづかない " + r.seq.join(",")); }
  check(r.maxPlay <= 1, "いっぺんに 2きょく いじょう ならない " + r.maxPlay);
  check(r.okFirst, "のっている あいだ spl_01〜05 が ながれる " + r.first);
  check(r.seqs.every((k) => /^spl_0[1-5]$/.test(k)), "のりなおしでも spl の 曲 " + r.seqs.join(","));
  check(new Set(r.seqs).size >= 3, "のるたびに ちがう 曲から はじまる（10かいで 3しゅるい いじょう） " + r.seqs.join(","));
  check(r.holdSpl === true && r.holdWalk === false && r.holdOther === false, "ドライブの 曲を とめるのは スプラッシュの ときだけ " + [r.holdWalk, r.holdOther, r.holdSpl].join(","));
  check(r.holdMars === true && r.holdJup === true && r.holdMarsWalk === false, "火星・木星の 曲も ジェット・ワールドツアーの ときだけ ドライブの 曲を とめる " + [r.holdMars, r.holdJup, r.holdMarsWalk].join(","));
  check(!/^spl_/.test(r.after), "おりたら あるきの 曲 " + r.after);
  for(let i = 1; i <= 5; i++){ const f = String(i).padStart(2, "0"); const st = await page.evaluate(async (n) => { const x = await fetch("/dream-frontier/bgm/spl/" + n + ".mp3"); return x.status + ":" + (await x.arrayBuffer()).byteLength; }, f); const [s, n] = st.split(":").map(Number); check(s === 200 && n > 400000, "spl/" + f + ".mp3 が ある " + st); }
  check(errs.length === 0, "ページエラー " + errs.join("|"));
  console.log("seq", r.seq && r.seq.join(","), "| rides", r.seqs.join(","));
  await browser.close(); console.log(ng ? "NG " + ng : "OK " + ok); process.exit(ng ? 1 : 0);
})();
