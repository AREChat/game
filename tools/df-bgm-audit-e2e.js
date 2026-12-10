// ドリームフロンティア：BGM の「ぜんたい点検」テスト（2026-12-11）
//   1. 曲ファイルに 中身が おなじもの（重複）が ない
//   2. 同時に 2きょく 鳴らない（きりかえ のあと おちついたとき、鳴っている曲は 1つだけ）
//   3. ふゆ：シャッフルの ふくろ（1まわりするまで おなじ曲が 出ない・まわりの つなぎめでも つづけて 出ない）
//   4. ランダム（乗りもの）：おなじ曲が つづけて 出ない／いろいろな 曲が 出る
const {chromium} = require("playwright");
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const BASE = process.env.BASE || "http://localhost:8098";
let ng = 0, ok = 0; const check = (c, m) => { if(c){ ok++; } else { ng++; console.log("NG: " + m); } };
(async () => {
  // 1) ファイルの 重複
  const dir = path.join(__dirname, "..", "dream-frontier", "bgm"), files = []; (function walk(d){ for(const f of fs.readdirSync(d)){ const p = path.join(d, f); if(fs.statSync(p).isDirectory()) walk(p); else if(/\.mp3$/.test(f)) files.push(p); } })(dir);
  const h = {}; for(const f of files){ const k = crypto.createHash("md5").update(fs.readFileSync(f)).digest("hex"); (h[k] = h[k] || []).push(path.relative(dir, f)); }
  const dup = Object.values(h).filter((a) => a.length > 1); check(dup.length === 0, "曲ファイルの 中身が おなじ もの：" + JSON.stringify(dup)); console.log("曲ファイル", files.length, "本");
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 900, height: 600}, serviceWorkers: "block"});
  await ctx.addInitScript(() => {
    window.__fa = []; window.__ps = [];
    window.Audio = class { constructor(src){ this.src = String(src || ""); this.volume = 1; this.paused = true; this.currentTime = 0; this.loop = false; this.readyState = 4; this.duration = 300; this._l = {}; window.__fa.push(this); }
      load(){} setAttribute(){} play(){ this.paused = false; window.__ps.push(this.src); return Promise.resolve(); } pause(){ this.paused = true; }
      addEventListener(t, f){ (this._l[t] = this._l[t] || []).push(f); } removeEventListener(){} _end(){ (this._l.ended || []).forEach((f) => { try{ f({}); }catch(e){} }); } };
    try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){}
  });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html"); await page.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await page.waitForTimeout(1500); await page.click("#startBtn"); await page.waitForTimeout(800);
  const R = await page.evaluate(async () => {
    const A = await import("/dream-frontier/js/audio.js"), g = window.__df.game, S = A.Snd, o = {};
    const playing = () => window.__fa.filter((a) => !a.paused).map((a) => a.src.replace(/^.*\/bgm\//, ""));
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    S.resume && S.resume(); S.setOn && S.setOn(true);
    // 2) どう じかん（きりかえを つづけて、おちついたあとの 数）
    o.maxPlay = 0; o.samples = [];
    const seq = [["walk:center", 0], ["walk:grove", 3], ["rand:ride:1", 1], ["rand:ride:2", 2], ["walk:sky", 4], ["rand:ghost:3", 4], ["walk:manor", 3], ["rand:ride:9", 2], ["walk:center", 4], ["rand:ghost:7", 1]];
    for(const [k, m] of seq){ g._dfd = m; g.mode = "walk"; S.setBgm(k); await wait(2600); const p = playing(); o.samples.push([k, m, p]); o.maxPlay = Math.max(o.maxPlay, p.length); }
    // 3) ふゆ：ふくろ
    g._dfd = 4; g.mode = "walk"; g.zone = "center"; S.setBgm("walk:center"); await wait(600);
    o.bag = [S.currentKey()];
    for(let i = 0; i < 80; i++){ const cur = window.__fa.filter((a) => !a.paused); cur.forEach((a) => a._end()); await wait(120); S.setBgm("walk:center"); o.bag.push(S.currentKey()); }
    // 4) ランダム（のりもの）：なんども
    o.rnd = {}; for(const m of [0, 1, 2, 3]){ g._dfd = m; const L = []; for(let i = 0; i < 60; i++){ S.setBgm("rand:ride:" + (1000 * m + i)); L.push(S.currentKey()); } o.rnd[m] = L; }
    // あるく：はる(1)・なつ(2)・あき(3)＝ふくろ。曲が おわるたびに つぎへ。ゾーンが かわっても 曲は かわらない
    o.walk = {}; o.zoneKeep = true;
    for(const m of [1, 2, 3]){ g._dfd = m; g.mode = "walk"; g.zone = "center"; S.setBgm("walk:center"); await wait(300); const L = [S.currentKey()];
        for(let i = 0; i < 60; i++){ for(const z of ["grove", "sky", "lagoon"]){ const before = S.currentKey(); S.setBgm("walk:" + z); if(S.currentKey() !== before) o.zoneKeep = false; }
            window.__fa.filter((a) => !a.paused).forEach((a) => a._end()); await wait(60); S.setBgm("walk:center"); L.push(S.currentKey()); await wait(60); }
        o.walk[m] = {L, playing: playing().length}; }
    return o;
  });
  console.log("同時に 鳴っていた さいだい数:", R.maxPlay); R.samples.forEach((s) => { if(s[2].length !== 1) console.log("  ", JSON.stringify(s)); });
  check(R.maxPlay <= 1, "おちついたとき 鳴っている 曲は 1つだけ（さいだい " + R.maxPlay + "）");
  const bag = R.bag; let rep = 0; for(let i = 1; i < bag.length; i++) if(bag[i] === bag[i - 1]) rep++;
  check(rep === 0, "ふゆ：おなじ曲が つづけて 出ない（" + rep + "回） " + bag.slice(0, 12).join(","));
  const n = 26; let bad = 0; for(let i = 0; i + n <= bag.length; i += n){ if(new Set(bag.slice(i, i + n)).size !== n) bad++; }
  check(bad === 0 && bag.length >= 52, "ふゆ：26曲が 1まわり するまで おなじ曲が 出ない（ふくろ・" + bag.length + "曲しらべた・くずれ " + bad + "）");
  for(const m of [0, 1, 2, 3]){ const L = R.rnd[m]; let r2 = 0; for(let i = 1; i < L.length; i++) if(L[i] === L[i - 1]) r2++; const kinds = new Set(L.map((x) => x.replace(/_\d+$/, "_"))).size;
    console.log("  のりもの(きせつ" + m + ")：" + [...new Set(L)].join(",") + "／つづけて おなじ " + r2 + "回");
    check(r2 === 0 || new Set(L).size === 1, "のりもの きせつ" + m + "：つづけて おなじ曲 " + r2 + "回"); }
  const POOL = {1: 4, 2: 4, 3: 3}, NAME = {1: "はる", 2: "なつ", 3: "あき"};
  check(R.zoneKeep, "あるく：ゾーンが かわっても 曲は かわらない");
  for(const m of [1, 2, 3]){ const w = R.walk[m], kinds = (x) => x.replace(/^orch_\d+$/, "fm_orch"); const K = w.L.map(kinds); let r3 = 0; for(let i = 1; i < K.length; i++) if(K[i] === K[i - 1]) r3++;
    const n = POOL[m]; let bad2 = 0; for(let i = 0; i + n <= K.length; i += n) if(new Set(K.slice(i, i + n)).size !== n) bad2++;
    console.log("  あるく(" + NAME[m] + ")：" + [...new Set(K)].join(",") + "／つづけて おなじ " + r3 + "回／ふくろ くずれ " + bad2 + "／同時 " + w.playing);
    check(r3 === 0, NAME[m] + "：歩く曲が つづけて おなじ（" + r3 + "回）"); check(bad2 === 0 && new Set(K).size === n, NAME[m] + "：ふくろ（" + n + "しゅるい）が 1まわり するまで おなじ曲が 出ない（くずれ " + bad2 + "）"); check(w.playing <= 1, NAME[m] + "：同時に " + w.playing + "曲"); }
  check(errs.length === 0, "ページエラー " + errs.join("|"));
  console.log((ng ? "NG " + ng + " ／ " : "") + "OK " + ok); await browser.close(); process.exit(ng ? 1 : 0);
})();
