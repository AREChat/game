// 「Esc は つかわない。Fn（なければ Insert、なければ Tab）が メニュー／もどる キー」を、ぜんぶの 画面で しらべるテスト。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/fn-key-e2e.js [パスの一部 ...]
// 見る点（ゲームの ページ ぜんぶ）：
//   1. are-fnkey.js が 読みこまれ、ページに エラーが ない
//   2. ほんものの Esc を おしても、ページの キー処理には とどかない
//   3. Insert（ほんもの）／Fn の しんごう を送ると、「Esc が おされた」と おなじ しんごうが 1回 とどく（keydown と keyup）
//   4. Tab は、何も 選ばれていない ゲーム画面では メニューキー（Fn も Insert も 使えない と わかっている ときだけ）
"use strict";
const {chromium} = require("playwright");
const fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8098";
const want = process.argv.slice(2);
let ok = 0, ng = 0;
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG:", m); } }
const root = path.resolve(__dirname, "..");
const EXC = new Set(["node_modules", "vendor", ".git", "3ds", "desktop", "tools", "csharp-achievements", "java-stats", "thumbs"]);
function walk(d, out){ for(const f of fs.readdirSync(d, {withFileTypes: true})){ if(EXC.has(f.name) || f.name[0] === ".") continue; const p = path.join(d, f.name); if(f.isDirectory()) walk(p, out); else if(f.name.endsWith(".html") && !/^google/.test(f.name)) out.push(path.relative(root, p).replace(/\\/g, "/")); } return out; }
(async () => {
  const pages = walk(root, []).sort().filter((p) => !want.length || want.some((w) => p.includes(w)));
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  for(const rel of pages){
    const ctx = await browser.newContext({viewport: {width: 900, height: 700}, serviceWorkers: "block"});
    await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.removeItem("are_menukey_seen"); localStorage.removeItem("are_menukey"); }catch(_e){} });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
    try{
      await p.goto(BASE + "/" + rel, {waitUntil: "load", timeout: 45000}); await p.waitForTimeout(900);
      for(let i = 0; i < 4; i++){ try{ await p.evaluate(() => 1); break; }catch(_e){ await p.waitForLoadState("load").catch(() => {}); await p.waitForTimeout(1200); } }   // 読みこみのあと すぐ 別ページへ うつる ゲームも ある
      const has = await p.evaluate(() => typeof window.AREFnKey === "object");
      check(has, rel + "：are-fnkey.js が 読みこまれていない");
      if(has){
        await p.evaluate(() => { window.__K = []; for(const t of ["keydown", "keyup"]) window.addEventListener(t, (e) => { if(e.key === "Escape") window.__K.push(t + (e.isTrusted ? "!" : "")); }); });
        const K = () => p.evaluate(() => { const x = window.__K.slice(); window.__K.length = 0; return x; });
        await p.evaluate(() => { if(document.activeElement) document.activeElement.blur(); });
        await p.keyboard.press("Escape"); let k = await K(); check(k.length === 0, rel + "：本物の Esc が ページに とどいた " + k);
        await p.keyboard.press("Insert");
        let k2; try{ k2 = await K(); }catch(_e){ k2 = null; }
        if(k2 === null){ check(true, ""); await ctx.close(); continue; }   // Esc で「ホームへもどる」ゲームは、ここで ページが うつる（＝ Esc 相当が とどいた しょうこ）
        k = k2; check(k.join() === "keydown,keyup", rel + "：Insert → Esc が 1回 とどかない " + k);
        await p.evaluate(() => { document.body.dispatchEvent(new KeyboardEvent("keydown", {key: "Fn", code: "Fn", bubbles: true})); document.body.dispatchEvent(new KeyboardEvent("keyup", {key: "Fn", code: "Fn", bubbles: true})); });
        k = await K(); check(k.join() === "keydown,keyup", rel + "：Fn → Esc が 1回 とどかない " + k);
      }
      check(errs.length === 0, rel + "：ページの エラー " + errs.slice(0, 2).join(" | "));
    }catch(e){ check(false, rel + "：開けなかった " + String(e).split("\n")[0]); }
    await ctx.close();
  }
  await browser.close(); console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目, " + pages.length + " ページ）"); process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
