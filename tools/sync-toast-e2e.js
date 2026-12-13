// 「つづき」を 受け取った ときの 帯：「読み込み直す」を やめて、右上の「更新」ボタンを 押してもらう（2026-12-13）
const {chromium} = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), MIME = {".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json"};
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if(f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, b) => { if(e){ r.writeHead(404); return r.end(); } r.writeHead(200, {"Content-Type": MIME[path.extname(f)] || "application/octet-stream"}); r.end(b); }); });
let ng = 0, ok = 0; const check = (c, m) => { if(c){ ok++; } else { ng++; console.log("NG: " + m); } };
(async () => {
  await new Promise((r) => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port;
  const browser = await chromium.launch(); const errs = [];
  for(const lang of ["ja", "en", "zh", "ko"]){
    const ctx = await browser.newContext(); await ctx.addInitScript((l) => { try{ localStorage.setItem("are_lang", l); localStorage.setItem("are_gs_off", "1"); }catch(_e){} }, lang);
    const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(base + "/game/index.html"); await page.waitForTimeout(1500);
    // ① 右上の更新ボタンが ある ページ：案内の文だけ（読み込み直すボタンなし）・更新ボタンが 光る
    const r1 = await page.evaluate(() => { window.AREDataSync.toast(); const d = document.getElementById("areSyncToast"), u = document.getElementById("arePwaUpdBtn"); return {has: !!d, btns: d ? [...d.querySelectorAll("button")].map((b) => b.textContent) : [], txt: d ? d.querySelector("span").textContent : "", upd: !!u, glow: !!(u && /have/.test(u.className))}; });
    check(r1.has && r1.upd, lang + " 帯と 更新ボタンが ある"); check(r1.btns.length === 1 && r1.btns[0] === "×", lang + " 帯の ボタンは ×だけ（読み込み直すを 出さない）：" + r1.btns);
    check(!/読み込み直す|読みこみなおす/.test(r1.txt), lang + " 「読み直す」の 文が ない"); check(r1.glow, lang + " 更新ボタンが 光る");
    if(lang === "ja") check(/右上の「更新」ボタン/.test(r1.txt), "ja 更新ボタンを 押す 案内：" + r1.txt);
    // ② 更新ボタンの ない ページ：同じ「更新」を 帯に 出す
    const r2 = await page.evaluate(() => { const u = document.getElementById("arePwaUpdBtn"); if(u) u.remove(); window.AREDataSync.toast(); const d = document.getElementById("areSyncToast"); return d ? [...d.querySelectorAll("button")].map((b) => b.textContent) : null; });
    check(r2 && r2.length === 2 && /更新|Update|업데이트/.test(r2[0]) && !/読み込み直す/.test(r2[0]), lang + " 更新ボタンが ない ページ：帯の「更新」：" + r2);
    await ctx.close();
  }
  check(errs.length === 0, "pageerror " + errs.slice(0, 3).join(" / "));
  console.log(ng ? "NG " + ng + " 件 / OK（" + ok + " 項目）" : "OK（" + ok + " 項目）"); await browser.close(); srv.close(); process.exit(ng ? 1 : 0);
})();
