// ドリームフロンティア：アトラクションを 更新（ハッシュが かわる）すると その ✓が はずれ、✓が ひとつでも はずれると 「むせいげん」が おわって 時短チケットに コインが いる
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0; const check = (c, m) => { if(c) ok++; else{ ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const hashes = await (async () => { const c = await browser.newContext({serviceWorkers: "block"}); const p = await c.newPage(); await p.goto(BASE + "/dream-frontier/js/df-attr-ver.js"); const t = await p.evaluate(() => document.body.innerText); await c.close(); return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); })();
  const HID = ["mine", "loop", "aurora", "worldjet", "sky"];   // ランダムコースターに 統合（スタンプなし）
  const ids = Object.keys(hashes).filter((i) => i !== "parade" && !HID.includes(i)); check(ids.length >= 10, "ハッシュが 10こ いじょう " + ids.length);   // パレードと 統合ずみは スタンプの かずに いれない   // パレードは スタンプの かずに いれない
  const run = async (save) => {
    const ctx = await browser.newContext({viewport: {width: 800, height: 520}, serviceWorkers: "block"});
    await ctx.addInitScript((s) => { try{ localStorage.setItem("are_gtips_off", "1"); if(s) localStorage.setItem("dreamFrontier_v1", JSON.stringify(s)); }catch(_e){} }, save);
    const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(BASE + "/dream-frontier/index.html");
    await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
    const r = await page.evaluate(() => { const G = window.__df.game; const c0 = G.sv.coins; const u = G.unlimited(); const cnt = G.count(); const hasTk = G.useTicket(); return {unl: u, cnt, coins0: c0, coins1: G.sv.coins, stamps: Object.keys(G.sv.stamps).length, hash: JSON.stringify(G.sv.stampHash || {})}; });
    check(errs.length === 0, "pageerror " + errs.slice(0, 2).join(" / ")); await ctx.close(); return r;
  };
  const stamps = Object.fromEntries(ids.map((i) => [i, true])), stampVer = Object.fromEntries(ids.map((i) => [i, 99]));
  // 1) ハッシュが ぜんぶ いまと おなじ ＋ ぜんぶ ✓ ＋ むせいげん → そのまま
  let r = await run({stamps, stampVer, stampHash: hashes, unl: true, done: true, coins: 5000, mig1: 1, mig2: 1, mig3: 1, mig5: 1});
  check(r.cnt === ids.length && r.unl === true, "更新なし：✓も むせいげんも そのまま " + JSON.stringify(r));
  check(r.coins1 === r.coins0, "更新なし：時短チケットは むりょう " + JSON.stringify(r));
  // 2) 1つだけ ハッシュが ちがう（＝そのアトラクションが 更新された）→ その ✓だけ はずれ、むせいげん おわり、チケットは 1000コイン
  const old = Object.assign({}, hashes, {cheese: "00000000"});
  r = await run({stamps, stampVer, stampHash: old, unl: true, done: true, coins: 5000, mig1: 1, mig2: 1, mig3: 1, mig5: 1});
  check(r.cnt === ids.length - 1, "1つ 更新：✓が 1つ はずれる " + JSON.stringify(r));
  check(r.unl === false, "1つ 更新：むせいげんが おわる " + JSON.stringify(r));
  check(r.coins0 - r.coins1 === 1000, "1つ 更新：時短チケットは 1000コイン " + JSON.stringify(r));
  check(JSON.parse(r.hash).cheese === hashes.cheese, "1つ 更新：ハッシュを おぼえなおす");
  // 3) はじめて（stampHash が ない）→ ぜんぶの ✓が はずれる
  r = await run({stamps, stampVer, unl: true, done: true, coins: 5000, mig1: 1, mig2: 1, mig3: 1, mig5: 1});
  check(r.cnt === 0 && r.unl === false, "ハッシュ なし：ぜんぶ はずれる " + JSON.stringify(r));
  await browser.close();
  console.log(ng ? ("NG " + ng + " ／ OK " + ok) : ("OK（" + ok + "）")); process.exit(ng ? 1 : 0);
})().catch((e) => { console.log("EXC", e); process.exit(2); });
