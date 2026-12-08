// 全ゲームの「タイトル → 各ボタン → 画面 → もどる」の流れを、ほんもののブラウザで 一つずつ たどる 通しテスト（#149）。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/flow-e2e.js [ゲームid ...] [--mobile] [--lang=en]
// 見る点：
//   1. タイトルの ボタンを ぜんぶ おす → 画面が かわる／とじる／ページが うつる のどれか（おしても 何も 起きない ボタンが ない）
//   2. おした先の 画面から「もどる」（もどる ボタン／Fn(Insert)／ポーズの「タイトルへ」）で タイトルへ もどれる（行きっぱなしに ならない）
//   3. 2かいめの ボタン（行った先の ボタン）も ぜんぶ おして、ページの エラーが 出ない／はみ出さない
//   4. スマホ幅(390)・パソコン幅(1100) の どちらでも、横に はみ出さない／ボタンが 画面の 外に 出ない
//   5. 言語（are_lang）を かえても 同じ（ゲームが その言語に 対応しているときだけ）
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
const args = process.argv.slice(2);
const MOBILE = args.includes("--mobile"), LANG = (args.find((a) => a.startsWith("--lang=")) || "").slice(7) || "ja";
const want = args.filter((a) => !a.startsWith("--"));
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }
const SCR = ".scr.on button, .scr.on [data-act], .scr.on a[href]";
// sel：タイトルで おす ものの セレクタ（なければ .scr.on の ボタン）／ probe：タイトルに いる あいだだけ 見える もの／skip：おさない ボタンの 文字
const GAMES = {
  game7: {path: "/game7/index.html", langs: ["ja"]}, game8: {path: "/game8/index.html", langs: ["ja"]}, game9: {path: "/game9/index.html", langs: ["ja"]},
  game10: {path: "/game10/index.html", langs: ["ja"]}, game12: {path: "/game12/index.html", langs: ["ja", "en", "zh", "ko"]}, game13: {path: "/game13/index.html", langs: ["ja", "en", "zh", "ko"]},
  game14: {path: "/game14/index.html", langs: ["ja", "en", "zh", "ko"]}, game15: {path: "/game15/index.html", langs: ["ja", "en", "zh", "ko"]},
  are: {path: "/game/index.html", langs: ["ja"], sel: "button.opt, #btnFs, #btnVoice, #btnBgm", probe: "button.opt", skip: /おわる|チート|全画面/},
  q23: {path: "/game2/index.html", langs: ["ja"], sel: "a.card, button.pad", probe: "a.card"},
  card: {path: "/game4/card/index.html", langs: ["ja"], sel: "#btnStart, #btnGuide", probe: "#btnStart", pre: async (p) => { await p.evaluate(() => { const c = document.getElementById("tutoClose"); if(c && c.offsetParent) c.click(); }); await sleep(300); }},
  blocks: {path: "/game5/blocks/index.html", langs: ["ja"], sel: ".role, .chip:not(#bgmBtn):not(#pauseBtn)", probe: "#pickErase"},
  mystery: {path: "/game6/index.html", langs: ["ja"], sel: "#goStart, #goStats, #goReset", probe: "#goStart", skip: /さいしょから/},
  game11: {path: "/game11/index.html", langs: ["ja", "en", "zh", "ko"], sel: "a.gc", probe: "a.gc"},
  dream: {path: "/dream-frontier/index.html", langs: ["ja"], sel: "#startBtn", probe: "#startBtn"},
  starweaver: {path: "/game4/starweaver/index.html", langs: ["ja"], sel: "#titleStart, #titleContinue", probe: "#titleStart", skip: /はじめから/}
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(browser, path, lang){
  const ctx = await browser.newContext(MOBILE ? {viewport: {width: 390, height: 780}, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: "block"} : {viewport: {width: 1100, height: 800}, serviceWorkers: "block"});
  await ctx.addInitScript((l) => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); localStorage.setItem("are_lang", l); }catch(_e){} }, lang);
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror " + String(e).split("\n")[0]));
  page.on("console", (m) => { if(m.type() === "error" && !/Failed to load resource|favicon|net::ERR/.test(m.text())) errs.push("console " + m.text().slice(0, 120)); });
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  await page.goto(BASE + path, {waitUntil: "load", timeout: 45000});
  await sleep(800);
  return {ctx, page, errs};
}
// いま見えている 画面の id・おせる ボタン・かさなって いる 層。sel の ボタンには data-fl に 番号を つける
const STATE = (sel) => {
  const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 4 && r.height > 4 && cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > .05; };
  const scr = document.querySelector(".scr.on"), sid = scr ? scr.id : "";
  document.querySelectorAll("[data-fl]").forEach((e) => e.removeAttribute("data-fl"));   // 前の画面で つけた 番号が のこって 見えない ボタンを おさないように
  const btns = Array.from(document.querySelectorAll(sel)).filter(vis).filter((b) => !b.disabled);
  btns.forEach((b, i) => b.setAttribute("data-fl", i));
  const layers = Array.from(document.body.querySelectorAll("*")).filter((e) => { const cs = getComputedStyle(e); if(cs.position !== "fixed" || (+cs.zIndex || 0) < 50) return false; const r = e.getBoundingClientRect(); return r.width > 140 && r.height > 90 && vis(e) && !/^(areQuip|areDock|areOff|toast|areGear|boot)/i.test(e.id || ""); }).map((e) => e.id || String(e.className).slice(0, 20) || ("L:" + (e.textContent || "").trim().slice(0, 14))).join(",");
  const modal = layers + "|" + Array.from(document.querySelectorAll('.modal.on, .modal.show, dialog[open], [role=dialog], #modal:not([hidden]), .overlay.on, .panel.on')).filter(vis).map((e) => e.id || e.className).join(",");
  const ov = Array.from(document.querySelectorAll('[id*="pause" i] button, [class*="pause" i] button, [id*="Pause"] button, .gki-modal.on button, .modal.on button')).filter(vis).map((b) => ({id: b.id || "", t: (b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 24)}));
  const cls = btns.map((b) => b.className + (b.getAttribute("aria-pressed") || "") + (b.getAttribute("aria-expanded") || "")).join(",");
  return {sid, url: location.pathname + location.search, modal, ov, cls, n: btns.length, text: (() => { const tx = (scr ? scr.innerText : document.body.innerText).replace(/\s+/g, " "); let h = 0; for(let i = 0; i < tx.length; i++) h = (h * 31 + tx.charCodeAt(i)) | 0; return tx.length + ":" + h; })(), cls0: btns.map((b) => b.className),
    btns: btns.map((b, i) => ({i, id: b.id || "", t: (b.innerText || b.getAttribute("aria-label") || b.title || "").replace(/\s+/g, " ").trim().slice(0, 24)}))};
};
const FIT = () => {
  const W = innerWidth, bad = [];
  if(document.documentElement.scrollWidth > W + 2) bad.push("横スクロール " + document.documentElement.scrollWidth + ">" + W);
  const scr = document.querySelector(".scr.on") || document.body;
  for(const b of scr.querySelectorAll("button")){ const r = b.getBoundingClientRect(), cs = getComputedStyle(b); if(r.width < 4 || cs.display === "none" || cs.visibility === "hidden") continue; if(r.left < -2 || r.right > W + 2) bad.push("ボタンが 横に はみ出す「" + (b.innerText || b.id).trim().slice(0, 12) + "」 " + Math.round(r.left) + "〜" + Math.round(r.right)); }
  return bad.slice(0, 3);
};
async function tapFl(page, i){
  const h = await page.$('[data-fl="' + i + '"]'); if(!h) return false;
  await h.scrollIntoViewIfNeeded().catch(() => {});
  try{ if(MOBILE) await h.tap({timeout: 3000}); else await h.click({timeout: 3000}); }catch(_e){ try{ await h.evaluate((e) => e.click()); }catch(_e2){ return false; } }
  return true;
}
const TITLERE = /えらびなお|タイトル|title|标题|標題|제목|ゲームを えらぶ|もどる|戻る|back|返回|돌아|メニュー|menu|やめる|quit/i;
const BACKRE = /えらびなお|×|もどる|戻る|back|返回|돌아|閉じる|とじる|close|关闭|닫기|やめる|せっていへ|OK|おわる|タイトル|Title|标题|제목/i;
async function clickOverlay(page, re){
  const loc = page.locator('[id*="pause" i] button:visible, [class*="pause" i] button:visible, .gki-modal.on button:visible, .modal.on button:visible');
  const n = await loc.count();
  for(let k = 0; k < n; k++){ const tx = (await loc.nth(k).innerText().catch(() => "")).replace(/\s+/g, " "); if(re.test(tx)){ try{ if(MOBILE) await loc.nth(k).tap({timeout: 2000}); else await loc.nth(k).click({timeout: 2000}); }catch(_e){ await loc.nth(k).evaluate((e) => e.click()).catch(() => {}); } return tx; } }
  return null;
}
const changed = (a, b) => a.sid !== b.sid || a.url !== b.url || a.modal !== b.modal || a.text !== b.text || a.cls !== b.cls;

const SNAP = new WeakMap();   // 最初の 保存データ（前の ボタンで できた セーブで タイトルの ボタンが ふえて ずれないように、毎回 もどす）
async function reload(page, g, ms){
  const snap = SNAP.get(page);
  if(snap) await page.evaluate((o) => { try{ localStorage.clear(); for(const k in o) localStorage.setItem(k, o[k]); }catch(_e){} }, snap).catch(() => {});
  await page.goto(BASE + g.path, {waitUntil: "load"}); await sleep(ms || 600);
  if(g.pre) await g.pre(page).catch(() => {});
}
async function flow(browser, name, g, lang){
  cur = name + (MOBILE ? "·sp" : "·pc") + "·" + lang;
  const sel = g.sel || SCR, anyBtn = g.sel ? "button, a.gc, a.card, [role=button]" : SCR;
  const atTitle = async (page, titleId) => g.probe ? await page.locator(g.probe).first().isVisible().catch(() => false) : (await page.evaluate(STATE, sel).catch(() => ({sid: "?"}))).sid === titleId;
  const t = await open(browser, g.path, lang);
  SNAP.set(t.page, await t.page.evaluate(() => { const o = {}; try{ for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); o[k] = localStorage.getItem(k); } }catch(_e){} return o; }));
  if(g.pre) await g.pre(t.page).catch(() => {});
  const s0 = await t.page.evaluate(STATE, sel);
  const titleId = s0.sid;
  if(!g.sel) check(!!s0.sid, "タイトルの 画面(.scr.on)が 見つからない");
  check(s0.n >= 1, "タイトルの ボタンが 見つからない（" + s0.n + "）"); if(!s0.n){ await t.ctx.close(); return; }
  if(MOBILE){ const f = await t.page.evaluate(FIT); check(f.length === 0, "タイトルが はみ出す " + f.join(" / ")); }
  const reach = [];
  for(let i = 0; i < s0.btns.length; i++){
    const bi = s0.btns[i]; if(/ほかのゲーム|他のゲーム|ホーム|home|exit|へ もどる/i.test(bi.t) && !bi.id) continue; if(g.skip && g.skip.test(bi.t)) continue; if(process.env.ONLY && bi.id !== process.env.ONLY) continue;
    await reload(t.page, g, 600);
    const a = await t.page.evaluate(STATE, sel);
    if(!await tapFl(t.page, i)){ check(false, "ボタン「" + bi.t + "」(" + bi.id + ") が おせない"); continue; }
    await sleep(700);
    let b; try{ b = await t.page.evaluate(STATE, sel); }catch(_e){ await sleep(900); b = await t.page.evaluate(STATE, sel).catch(() => null); }
    if(!b){ check(true, ""); continue; }   // ページが うつった（別ページへ）
    const label = "タイトルの「" + bi.t + "」(" + bi.id + ")";
    check(changed(a, b) || b.n !== a.n || /\bon\b|active|selected/.test(a.cls0[i] || ""), label + "：おしても 何も かわらない");
    reach.push(bi.t + "→" + (b.sid || b.url.split("/").slice(-2).join("/")));
    if(b.url !== a.url) continue;
    if(MOBILE){ const f = await t.page.evaluate(FIT); check(f.length === 0, label + " の先(" + b.sid + ")：" + f.join(" / ")); }
    // 2かいめ：行った先の ボタンを ぜんぶ おす（.scr の ゲームだけ）
    if(!g.sel && b.sid !== titleId){
      for(let j = 0; j < Math.min(b.btns.length, 14); j++){
        const bj = b.btns[j]; if(/ほかのゲーム|他のゲーム|ホーム|home|exit|へ もどる/i.test(bj.t) && !bj.id) continue;
        await reload(t.page, g, 450);
        await t.page.evaluate(STATE, sel);
        if(!await tapFl(t.page, i)) break; await sleep(550);
        const c0 = await t.page.evaluate(STATE, SCR).catch(() => null); if(!c0 || c0.sid !== b.sid) break;
        if(!await tapFl(t.page, j)) continue; await sleep(500);
        let c; try{ c = await t.page.evaluate(STATE, SCR); }catch(_e){ continue; }
        if(MOBILE){ const f = await t.page.evaluate(FIT); check(f.length === 0, label + " → 「" + bj.t + "」(" + b.sid + "→" + c.sid + ")：" + f.join(" / ")); }
      }
    }
    // もどる：もどるボタン／Fn(Insert)／ポーズの「タイトルへ」 で タイトルへ
    await reload(t.page, g, 500);
    await t.page.evaluate(STATE, sel);
    if(!await tapFl(t.page, i)) continue; await sleep(650);
    const m = await t.page.evaluate(STATE, anyBtn).catch(() => null); if(!m || m.url !== a.url) continue;
    if(await atTitle(t.page, titleId)) continue;
    let back = false;
    for(let k = 0; k < 4 && !back; k++){
      const mm = await t.page.evaluate(STATE, anyBtn).catch(() => null); if(!mm){ back = true; break; }
      if(await atTitle(t.page, titleId)){ back = true; break; }
      const bb = mm.btns.find((x) => x.t.length <= 12 && BACKRE.test(x.t) && !/おわる/.test(x.t)) || mm.btns.find((x) => BACKRE.test(x.t) && !/おわる/.test(x.t));   // 短い 「Back／もどる」を 先に（せつめい文の 中の back に ひっかからない）
      if(process.env.DEBUGBACK) console.log("  back-loop", k, mm.sid, JSON.stringify(mm.btns.map((x) => x.t)), bb && bb.t);
      if(bb){ await tapFl(t.page, bb.i); }
      else {
        if(!mm.ov.length){ await t.page.keyboard.press("Insert"); await sleep(450); }
        const again = await t.page.evaluate(STATE, anyBtn).catch(() => null);
        if(again && again.ov.length){ const hit = await clickOverlay(t.page, /タイトル|title|标题|제목|ゲームを えらぶ/i) || await clickOverlay(t.page, TITLERE) || await clickOverlay(t.page, /あきらめる|give up|放弃|포기/i); if(hit && /あきらめ|give up|放弃|포기/i.test(hit)){ await sleep(300); await clickOverlay(t.page, /^(はい|yes|是|예)$/i); } if(!hit) check(false, label + " の ポーズ画面に タイトルへ もどる ボタンが ない（" + again.ov.map((x) => x.t).join("/") + "）"); }
      }
      await sleep(500);
      if(!bb && !mm.ov.length && !g.sel){ const z = await t.page.evaluate(STATE, SCR).catch(() => null); if(z && z.sid === mm.sid && !z.btns.length){ for(let w = 0; w < 14; w++){ await sleep(500); const zz = await t.page.evaluate(STATE, SCR).catch(() => null); if(!zz || zz.sid !== mm.sid) break; } } }   // ルーレットなど じどうで すすむ 画面は まつ
    }
    const okBack = back || await atTitle(t.page, titleId) || !(await t.page.evaluate(() => 1).catch(() => 0));
    check(okBack, label + " の先(" + (m.sid || m.modal) + ")から タイトルへ もどれない");
  }
  check(t.errs.length === 0, "ページの エラー " + t.errs.slice(0, 3).join(" | "));
  if(process.env.VERBOSE) console.log("  ·", cur, reach.join("  "));
  await t.ctx.close();
}

(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const t0 = Date.now();
  for(const [name, g] of Object.entries(GAMES)){
    if(want.length && !want.includes(name)) continue;
    if(!g.langs.includes(LANG)) continue;
    try{ await flow(browser, name, g, LANG); }catch(e){ ng++; console.log("NG: [" + name + "] テストが 例外で 止まった: " + String(e.message).split("\n")[0]); }
  }
  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目, " + Math.round((Date.now() - t0) / 1000) + "秒）");
  process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
