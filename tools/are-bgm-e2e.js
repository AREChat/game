// ゲームの BGM（Googleドライブ ＝ GAS の bgm.gs）の ブラウザ試験。 偽の GAS で 動かす（2026-12-07）
//  1. ネットあり：一覧 → ほぞん → ながれる ／ 2. ゲーム自身の BGM が とまる ／ 3. オフライン（GAS に つながらない）でも ほぞんした 曲が ながれる
//  4. 曲の 入れかえ（v が かわる）／ 5. ぜんぶ けす ／ 6. パネル（⏮⏭／ON-OFF／おんりょう）／ 7. game15 は 使わない ／ 8. その ゲームの 曲が なければ ボタンなし
//  9. 英語 ／ 10. 共通の曲（_all） ／ 11. 手づくり BGM（game7 / gk.js）が とまる
const {chromium} = require("playwright");
const fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8098";
const DIR = process.env.BGMDIR || "/tmp/bgmtest";
const GAS = "https://script.google.com/macros/s/TESTID_abc123/exec";
let ng = 0, ok = 0; const check = (c, m) => { if(c){ ok++; } else { ng++; console.log("NG: " + m); } };
const A = fs.readFileSync(path.join(DIR, "a.mp3")), B = fs.readFileSync(path.join(DIR, "b.mp3"));
const half = Math.floor(B.length / 2);
const serverState = {vA: "v1", calls: {list: 0, part: 0}, offline: false, games: null};
function manifest(){
  const trackA = {id: "A".repeat(20) + "0001", title: "Alpha", v: serverState.vA, size: A.length, mime: "audio/mpeg", parts: 1};
  const trackB = {id: "B".repeat(20) + "0002", title: "Beta", v: "v1", size: B.length, mime: "audio/mpeg", parts: 2};
  const trackC = {id: "C".repeat(20) + "0003", title: "Common", v: "v1", size: A.length, mime: "audio/mpeg", parts: 1};
  return serverState.games || {game6: [trackA, trackB], game7: [trackA], _all: [trackC]};
}
function bytesFor(id, i){
  if(id.startsWith("A") || id.startsWith("C")) return i === 0 ? A : null;
  return i === 0 ? B.subarray(0, half) : i === 1 ? B.subarray(half) : null;
}
async function route(ctx){
  await ctx.route(GAS + "**", async (r) => {
    const u = new URL(r.request().url()), op = u.searchParams.get("op");
    const h = {"access-control-allow-origin": "*", "content-type": "application/json"};
    if(serverState.offline) return r.abort("internetdisconnected");
    if(op === "list"){ serverState.calls.list++; return r.fulfill({status: 200, headers: h, body: JSON.stringify({ok: true, partBytes: half + 10, games: manifest()})}); }
    if(op === "part"){
      serverState.calls.part++;
      const id = u.searchParams.get("id"), i = +u.searchParams.get("i"), b = bytesFor(id, i);
      if(!b) return r.fulfill({status: 200, headers: h, body: JSON.stringify({ok: false})});
      const v = id.startsWith("A") ? serverState.vA : "v1";
      return r.fulfill({status: 200, headers: h, body: JSON.stringify({ok: true, v, i, b64: Buffer.from(b).toString("base64")})});
    }
    return r.fulfill({status: 200, headers: h, body: "{}"});
  });
}
const initScript = (url, extra) => `window.ARE_BGM_URL = ${JSON.stringify(url)}; try{ if(!window.__noBgmUi) localStorage.setItem("are_bgm_ui", "1"); }catch(_e){} ${extra || ""}`;   // ふだんの 画面では パネルを 出さない（are_bgm_ui=1 の ときだけ 出る）。 テストは 出す
async function st(page){ return page.evaluate(() => window.AREBgm ? window.AREBgm.state() : null); }
async function waitTracks(page, n, ms){ try{ await page.waitForFunction((n) => window.AREBgm && window.AREBgm.state().tracks.length >= n, n, {timeout: ms || 15000}); }catch(_e){} }

(async () => {
  const browser = await chromium.launch({args: ["--autoplay-policy=no-user-gesture-required", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"]});
  const ctx = await browser.newContext({viewport: {width: 420, height: 800}, serviceWorkers: "block"});
  await route(ctx); await ctx.addInitScript(initScript(GAS));
  const errs = [];
  const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(String(e)));

  // ===== 1. ネットあり：ほぞん → ながれる =====
  await page.goto(BASE + "/game6/index.html"); await waitTracks(page, 2);
  let s = await st(page);
  check(!!s, "AREBgm が ある");
  check(s && s.key === "game6", "ゲームの キーは game6：" + (s && s.key));
  check(s && s.tracks.join("|") === "Alpha|Beta", "2曲 ほぞん：" + (s && s.tracks));
  check(serverState.calls.list === 1, "一覧は 1回：" + serverState.calls.list);
  check(serverState.calls.part === 3, "かたまり 3つ（A=1, B=2）：" + serverState.calls.part);
  check(s && s.own === true, "ドライブの BGM が ゲームの BGM に かわる");
  await page.mouse.click(200, 400); await page.waitForTimeout(1200);
  s = await st(page);
  check(s && s.playing === true, "ながれて いる：" + JSON.stringify(s && {p: s.playing, t: s.time}));
  // ほぞん された ファイルが 本物の 音声（ながさ 6秒 くらい）
  const dur = await page.evaluate(() => new Promise((res) => { const a = window.AREBgm.audio(); if(!a) return res(-1); if(a.duration) return res(a.duration); a.addEventListener("loadedmetadata", () => res(a.duration)); setTimeout(() => res(-2), 3000); }));
  check(dur > 5 && dur < 8, "ほぞんした 音の ながさ：" + dur);

  // ===== 2. ゲーム自身の BGM が とまる =====
  const host = await page.evaluate(() => Array.from(document.querySelectorAll("audio")).filter((a) => !a.hasAttribute("data-are-bgm") && a.loop && !a.paused).length);
  check(host === 0, "ゲームの くりかえし BGM は とまって いる：" + host);
  const hostMade = await page.evaluate(async () => { const a = new Audio(); a.loop = true; a.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAABErAAABAAgAZGF0YQAAAAA="; try{ await a.play(); }catch(_e){} return !a.paused; });
  check(hostMade === false, "あとから つくった くりかえし BGM も とめる");

  // ===== 6. パネル =====
  check(await page.locator("#areBgmBtn").count() === 1, "🎶 ボタンが ある");
  await page.click("#areBgmBtn"); await page.waitForTimeout(200);
  check(await page.locator("#areBgmPanel").count() === 1, "パネルが ひらく");
  const t1 = await page.locator("#areBgmPanel .now").innerText();
  await page.click("#areBgmPanel [data-a=next]"); await page.waitForTimeout(900);
  const t2 = await page.locator("#areBgmPanel .now").innerText();
  check(t1 !== t2 && /Beta|Alpha/.test(t2), "つぎの 曲：" + t1 + " → " + t2);
  await page.click("#areBgmPanel [data-a=prev]"); await page.waitForTimeout(900);
  const t3 = await page.locator("#areBgmPanel .now").innerText();
  check(t3 === t1 || /Alpha/.test(t3), "まえの 曲：" + t3);
  check(/2\s*[\/／]\s*2/.test(await page.locator("#areBgmPanel").innerText()), "「2 / 2 曲 ほぞんずみ」");
  await page.click("#areBgmPanel [data-a=pp]"); await page.waitForTimeout(300);
  check((await st(page)).playing === false, "いちじ ていし");
  await page.click("#areBgmPanel [data-a=pp]"); await page.waitForTimeout(700);
  check((await st(page)).playing === true, "さいかい");
  await page.evaluate(() => { const r = document.querySelector("#areBgmPanel [data-a=vol]"); r.value = "0.3"; r.dispatchEvent(new Event("input", {bubbles: true})); });
  check(Math.abs((await page.evaluate(() => window.AREBgm.audio().volume)) - 0.3) < 0.01, "おんりょう 0.3");
  check(await page.evaluate(() => localStorage.getItem("are_bgm_vol")) === "0.3", "おんりょうを おぼえる");
  // OFF
  await page.evaluate(() => { const c = document.querySelector("#areBgmPanel [data-a=use]"); c.checked = false; c.dispatchEvent(new Event("change", {bubbles: true})); });
  await page.waitForTimeout(300);
  s = await st(page);
  check(s.own === false && s.playing === false, "OFF で とまる");
  check(await page.evaluate(() => document.getElementById("areBgmBtn").textContent) === "🔕", "OFF の ボタンは 🔕");
  await page.evaluate(() => { const c = document.querySelector("#areBgmPanel [data-a=use]"); c.checked = true; c.dispatchEvent(new Event("change", {bubbles: true})); });
  await page.waitForTimeout(900);
  s = await st(page); check(s.own === true && s.playing === true, "ON で また ながれる");
  await page.keyboard.press("Insert"); await page.waitForTimeout(250);   // メニューキー（Insert）は 「Esc」として ゲームに とどく（are-fnkey.js）
  check(await page.locator("#areBgmPanel").count() === 0, "メニューキー（Esc 相当）で とじる");

  // ===== 3. オフライン（GAS に つながらない）でも ほぞんした 曲が ながれる =====
  serverState.offline = true; const callsBefore = JSON.stringify(serverState.calls);
  const off = await ctx.newPage(); off.on("pageerror", (e) => errs.push(String(e)));
  await off.addInitScript(() => { Object.defineProperty(navigator, "onLine", {get: () => false}); });
  await off.goto(BASE + "/game6/index.html"); await waitTracks(off, 2, 8000);
  s = await st(off);
  check(s && s.tracks.join("|") === "Alpha|Beta", "オフライン：ほぞんした 2曲が つかえる：" + (s && s.tracks));
  await off.mouse.click(200, 400); await off.waitForTimeout(1200);
  s = await st(off); check(s.playing === true && s.own === true, "オフライン：ながれる");
  check(JSON.stringify(serverState.calls) === callsBefore, "オフライン：GAS を よばない");
  await off.click("#areBgmBtn"); await off.waitForTimeout(200);
  check(/Offline|オフライン|電波/.test(await off.locator("#areBgmPanel").innerText()), "オフライン：パネルに せつめい");
  await off.close();
  // GAS が 落ちて いるだけ（onLine は true）でも おなじ
  const off2 = await ctx.newPage(); off2.on("pageerror", (e) => errs.push(String(e)));
  await off2.goto(BASE + "/game6/index.html"); await waitTracks(off2, 2, 8000);
  s = await st(off2); check(s && s.tracks.length === 2, "GAS が 失敗しても ほぞんした 曲で ながれる");
  await off2.close();
  serverState.offline = false;

  // ===== 4. 曲の 入れかえ =====
  serverState.vA = "v2"; const partsBefore = serverState.calls.part;
  await page.evaluate(() => { localStorage.removeItem("are_bgm_listat"); return window.AREBgm.refresh(); }); await page.waitForTimeout(2500);
  s = await st(page);
  check(serverState.calls.part === partsBefore + 1, "入れかえた 曲だけ とりなおす：" + (serverState.calls.part - partsBefore));
  check(s.tracks.join("|") === "Alpha|Beta", "入れかえ後も 2曲：" + s.tracks);
  // 10分 ルール：すぐ もういちど よんでも 一覧は 取りにいかない
  const listBefore = serverState.calls.list;
  await page.evaluate(() => { const p = new Promise((r) => setTimeout(r, 10)); return p; });
  const p2 = await ctx.newPage(); await p2.goto(BASE + "/game6/index.html"); await waitTracks(p2, 2); await p2.waitForTimeout(500);
  check(serverState.calls.list === listBefore, "一覧は 10分に 1回まで：" + (serverState.calls.list - listBefore));
  await p2.close();

  // ===== 5. ぜんぶ けす =====
  await page.evaluate(() => window.AREBgm.clear()); await page.waitForTimeout(600);
  s = await st(page);
  check(s.tracks.length === 0 && s.own === false, "ぜんぶ けす：" + JSON.stringify({t: s.tracks.length, own: s.own}));
  const blobs = await page.evaluate(() => new Promise((res) => { const rq = indexedDB.open("are_bgm_v1"); rq.onsuccess = () => { const c = rq.result.transaction("blob").objectStore("blob").count(); c.onsuccess = () => res(c.result); }; rq.onerror = () => res(-1); }));
  check(blobs === 0, "IndexedDB の 曲が 0：" + blobs);

  // ===== 8. その ゲームの 曲が なければ 共通の曲 ／ どちらも なければ ボタンなし =====
  serverState.games = {game7: manifest().game7}; serverState.vA = "v1";
  await page.evaluate(() => { localStorage.removeItem("are_bgm_listat"); });
  const p3 = await ctx.newPage(); p3.on("pageerror", (e) => errs.push(String(e)));
  await p3.goto(BASE + "/game6/index.html"); await p3.waitForTimeout(2500);
  s = await st(p3); check(s && s.tracks.length === 0 && s.want === 0, "game6 の 曲も 共通も なし");
  check(await p3.locator("#areBgmBtn:visible").count() === 0, "ボタンは 出ない");
  await p3.close();
  serverState.games = {game7: manifest().game7, _all: [{id: "C".repeat(20) + "0003", title: "Common", v: "v1", size: A.length, mime: "audio/mpeg", parts: 1}]};
  await page.evaluate(() => { localStorage.removeItem("are_bgm_listat"); });
  const p4 = await ctx.newPage(); p4.on("pageerror", (e) => errs.push(String(e)));
  await p4.goto(BASE + "/game6/index.html"); await waitTracks(p4, 1);
  s = await st(p4); check(s && s.common === true && s.tracks.join("|") === "Common", "共通の曲（_all）：" + JSON.stringify(s && {c: s.common, t: s.tracks}));
  await p4.close();

  // ===== 7. game15 は 使わない =====
  serverState.games = null; await page.evaluate(() => { localStorage.removeItem("are_bgm_listat"); });
  const p5 = await ctx.newPage(); p5.on("pageerror", (e) => errs.push(String(e)));
  await p5.goto(BASE + "/game15/index.html"); await p5.waitForTimeout(2000);
  check(await p5.evaluate(() => typeof window.AREBgm) === "undefined", "game15（リズム）は つかわない");
  await p5.close();

  // ===== 9. 英語 =====
  const p6 = await ctx.newPage(); await p6.addInitScript(() => { try{ localStorage.setItem("are_lang", "en"); }catch(_e){} });
  p6.on("pageerror", (e) => errs.push(String(e)));
  await p6.goto(BASE + "/game6/index.html"); await waitTracks(p6, 1);
  await p6.click("#areBgmBtn"); await p6.waitForTimeout(200);
  const en = await p6.locator("#areBgmPanel").innerText();
  check(/Game BGM/.test(en) && /Volume/.test(en), "英語の パネル：" + en.split("\n")[0]);
  await p6.close();

  // ===== 11. 手づくり BGM が とまる（game7 = core.js の bgmStep）=====
  const p7 = await ctx.newPage(); p7.on("pageerror", (e) => errs.push(String(e)));
  await p7.goto(BASE + "/game7/index.html"); await waitTracks(p7, 1);
  s = await st(p7); check(s && s.key === "game7" && s.own === true, "game7 でも ドライブの 曲：" + JSON.stringify(s && {k: s.key, o: s.own}));
  await p7.close();

  // ===== 13. gk.js の 自動演奏（game13）も とまる／OFF で もどる =====
  serverState.games = {game13: [{id: "A".repeat(20) + "0001", title: "Alpha", v: "v1", size: A.length, mime: "audio/mpeg", parts: 1}]};
  const p9 = await ctx.newPage(); p9.on("pageerror", (e) => errs.push(String(e)));
  await p9.addInitScript(() => { window.__osc = 0; const AC = window.AudioContext || window.webkitAudioContext; if(AC){ const o = AC.prototype.createOscillator; AC.prototype.createOscillator = function(){ window.__osc++; return o.apply(this, arguments); }; } });
  await p9.goto(BASE + "/game13/index.html"); await waitTracks(p9, 1);
  const hasGK = await p9.evaluate(() => typeof window.GK === "object" && typeof GK.bgm === "function");
  if(hasGK){
    await p9.mouse.click(200, 400); await p9.waitForTimeout(500);
    await p9.evaluate(() => { GK.bgm("calm"); window.__osc = 0; }); await p9.waitForTimeout(1500);
    const own = await p9.evaluate(() => window.__osc);
    check(own === 0, "ドライブの 曲が ながれて いる あいだ 手づくり BGM は 鳴らない：" + own);
    await p9.evaluate(() => { AREBgm.off(); window.__osc = 0; }); await p9.waitForTimeout(1800);
    const back = await p9.evaluate(() => window.__osc);
    check(back > 0, "OFF に すると 手づくり BGM が もどる：" + back);
  } else { check(false, "game13 に GK が ない"); }
  await p9.close();

  // ===== 11. きせつ別（ゲーム名_winter など）：きせつの 曲と ゲームの 曲を まぜる。ひづけを かえると すぐ きりかわる =====
  const prevGames = serverState.games;
  const mk = (c, n, t) => ({id: "C".repeat(20) + c, title: t, v: "v1", size: A.length, mime: "audio/mpeg", parts: 1});
  serverState.games = {game6: [{id: "A".repeat(20) + "0001", title: "Alpha", v: "v1", size: A.length, mime: "audio/mpeg", parts: 1}], game6_winter: [mk("0010", 0, "W1"), mk("0011", 0, "W2")], game6_spring: [mk("0020", 0, "S1")]};
  const p11 = await ctx.newPage(); p11.on("pageerror", (e) => errs.push(String(e)));
  await p11.addInitScript(() => { try{ localStorage.removeItem("are_bgm_listat"); }catch(_e){} window.__sea = "winter"; window.ARE_BGM_SEASON = () => window.__sea; });
  await p11.goto(BASE + "/game6/index.html"); await waitTracks(p11, 3);
  s = await st(p11);
  check(s && s.season === "winter", "冬：きせつが きまる：" + (s && s.season));
  check(s && s.tracks.join("|") === "W1|Alpha|W2", "冬の 曲と 通年の 曲が まざる（W1|Alpha|W2）：" + (s && s.tracks));
  await p11.evaluate(() => { window.__sea = "summer"; window.dispatchEvent(new CustomEvent("are-dfdate")); }); await p11.waitForTimeout(800);
  s = await st(p11);
  check(s && s.season === "" && s.tracks.join("|") === "Alpha", "夏（フォルダなし）は 通年の 曲だけ：" + JSON.stringify(s && {s: s.season, t: s.tracks}));
  await p11.evaluate(() => { window.__sea = "spring"; window.dispatchEvent(new CustomEvent("are-dfdate")); }); await waitTracks(p11, 2); await p11.waitForTimeout(800);
  s = await st(p11);
  check(s && s.season === "spring" && s.tracks.join("|") === "S1|Alpha", "春：S1|Alpha：" + JSON.stringify(s && {s: s.season, t: s.tracks}));
  await p11.evaluate(() => { window.__sea = "winter"; window.dispatchEvent(new CustomEvent("are-dfdate")); }); await p11.waitForTimeout(800);
  s = await st(p11);
  check(s && s.season === "winter" && s.tracks.join("|") === "W1|Alpha|W2", "冬に もどす（ほぞん ずみなので すぐ）：" + JSON.stringify(s && {s: s.season, t: s.tracks}));
  await p11.click("#areBgmBtn"); await p11.waitForTimeout(250);
  const ptxt = await p11.locator("#areBgmPanel").innerText(); check(/冬|Winter/.test(ptxt), "パネルに「冬の 曲」が 出る：" + ptxt.slice(0, 30));
  await p11.close();

  // ===== 11b. ドリーム・フロンティア：📅 ひづけ（AREsettings の dfd）を かえると きせつの 曲に なる =====
  serverState.games = {"dream-frontier": [{id: "A".repeat(20) + "0001", title: "Alpha", v: "v1", size: A.length, mime: "audio/mpeg", parts: 1}], "dream-frontier_winter": [mk("0010", 0, "W1")], "dream-frontier_summer": [mk("0030", 0, "N1")]};
  const pd = await ctx.newPage(); pd.on("pageerror", (e) => errs.push(String(e)));
  await pd.addInitScript(() => { try{ localStorage.removeItem("are_bgm_listat"); localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
  await pd.goto(BASE + "/dream-frontier/index.html");
  try{ await pd.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000}); }catch(_e){}
  await pd.evaluate(() => window.AREsettings.setDfd(4)); await waitTracks(pd, 2, 20000); await pd.waitForTimeout(500);
  s = await st(pd);
  check(s && s.key === "dream-frontier", "dream-frontier の キー：" + (s && s.key));
  check(s && s.season === "winter" && s.tracks.join("|") === "W1|Alpha", "📅 ふゆ：W1|Alpha：" + JSON.stringify(s && {s: s.season, t: s.tracks}));
  await pd.evaluate(() => window.AREsettings.setDfd(3)); await pd.waitForTimeout(1200);
  s = await st(pd); check(s && s.season === "" && s.tracks.join("|") === "Alpha", "📅 あき（フォルダなし）：Alpha：" + JSON.stringify(s && {s: s.season, t: s.tracks}));
  await pd.evaluate(() => window.AREsettings.setDfd(2)); await waitTracks(pd, 2, 20000); await pd.waitForTimeout(500);
  s = await st(pd); check(s && s.season === "summer" && s.tracks.join("|") === "N1|Alpha", "📅 なつ：N1|Alpha：" + JSON.stringify(s && {s: s.season, t: s.tracks}));
  await pd.close();
  serverState.games = prevGames;

  // ===== 11c. ふだんの 画面：ボタン・パネルは 出ない／音量は 最大／ドライブの 曲は つねに ON =====
  serverState.games = {game6: [{id: "A".repeat(20) + "0001", title: "Alpha", v: "v1", size: A.length, mime: "audio/mpeg", parts: 1}]};
  const pn = await ctx.newPage(); pn.on("pageerror", (e) => errs.push(String(e)));
  await pn.addInitScript(() => { window.__noBgmUi = 1; try{ localStorage.removeItem("are_bgm_ui"); localStorage.removeItem("are_bgm_listat"); localStorage.setItem("are_bgm_vol", "0.2"); localStorage.setItem("are_bgm_on", "0"); }catch(_e){} });
  await pn.goto(BASE + "/game6/index.html"); await waitTracks(pn, 1); await pn.waitForTimeout(800);
  s = await st(pn);
  check(s && s.tracks.length >= 1 && s.userOn === true, "ふだんの 画面：保存が OFF でも ドライブの 曲は ON：" + JSON.stringify(s && {t: s.tracks, on: s.userOn}));
  check((await pn.locator("#areBgmBtn").count()) === 0 || !(await pn.locator("#areBgmBtn").isVisible()), "ふだんの 画面：BGM ボタンを 出さない");
  check((await pn.locator("#areBgmPanel").count()) === 0, "ふだんの 画面：パネルを 出さない");
  await pn.close();

  // ===== 12. スマホの はば（ボタン・パネルが はみださない）=====
  serverState.games = {game6: [{id: "A".repeat(20) + "0001", title: "Alpha", v: "v1", size: A.length, mime: "audio/mpeg", parts: 1}]};
  const p8 = await ctx.newPage(); await p8.setViewportSize({width: 320, height: 640}); p8.on("pageerror", (e) => errs.push(String(e)));
  await p8.addInitScript(() => { try{ localStorage.removeItem("are_bgm_listat"); }catch(_e){} });
  await p8.goto(BASE + "/game6/index.html"); await waitTracks(p8, 1);
  await p8.click("#areBgmBtn"); await p8.waitForTimeout(200);
  const box = await p8.locator("#areBgmPanel").boundingBox();
  check(box && box.x >= 0 && box.x + box.width <= 320 && box.y >= 0, "320px で パネルが おさまる：" + JSON.stringify(box));
  const bb = await p8.locator("#areBgmBtn").boundingBox(); check(bb && bb.width >= 36 && bb.height >= 36, "ボタンは さわりやすい おおきさ：" + JSON.stringify(bb));
  await p8.close();

  const real = errs.filter((e) => !/ResizeObserver|Failed to fetch|NotAllowedError/.test(e));
  check(real.length === 0, "pageerror：" + real.slice(0, 3).join(" / "));
  await browser.close();
  console.log(ng ? ("NG " + ng + " 件 ／ OK " + ok) : ("OK（" + ok + "）"));
  process.exit(ng ? 1 : 0);
})().catch((e) => { console.log("EXC", e); process.exit(2); });
