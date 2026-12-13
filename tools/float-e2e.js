// 「画面に はりついた ボタン」が ぜったいに かさならないか／ホームへ・チャットへ ボタンが あるか を、ぜんぶの ゲームで しらべるテスト。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/float-e2e.js [パスの一部 ...]
// 見る点：スマホ（たて・よこ・小さい）・タブレット・PC × 4言語 × オンライン／オフライン（ネットを 切った とき）× 最初の画面／あそぶ画面
//   1. 画面に はりついた（fixed）ボタンどうしが かさならない（オフラインの おしらせ・もどる・ホームへ・チャットへ・📊・⚙・🎮・⏸・タッチボタン など ぜんぶ）
//   2. 「🏠 ホームへ」ボタンが 見える（ゲームが じぶんで ホームへ を 出している ときは そっち）／「💬 チャットへ」は どの ゲームにも 出さない（2026-12-11）
//   3. ホームへ・チャットへ ボタンが 画面の 外に はみださない／タップできる 大きさ（スマホ 28px いじょう）／ホームへの リンク先が ゲーム一覧
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://game.test:8098";   // localhost だと「exe（アプリ）」と みなされるので、ブラウザ版（web）に なる 名前で 開く
const want = process.argv.slice(2);
let ok = 0, ng = 0;
function check(c, m){ if(c) ok++; else{ ng++; if(ng <= 400) console.log("NG:", m); } }
const PAGES = ["dream-frontier/index.html", "game/index.html", "game2/index.html", "game2/quest2/index.html", "game2/quest3/index.html", "game4/index.html", "game4/starweaver/index.html", "game4/card/index.html", "game5/index.html", "game5/blocks/index.html", "game5/play/index.html", "game6/index.html", "game7/index.html", "game8/index.html", "game9/index.html", "game10/index.html", "game11/index.html", "game12/index.html", "game13/index.html", "game14/index.html", "game15/index.html"];
const SIZES = [["スマホたて390x844", 390, 844, true], ["小さいスマホ320x568", 320, 568, true], ["スマホよこ844x390", 844, 390, true], ["小さいよこ568x320", 568, 320, true], ["タブレット820x1180", 820, 1180, true], ["PC1280x720", 1280, 720, false]];
const LANGS = ["ja", "en", "zh", "ko"];

// ページの 中で 「はりついた ボタン」を あつめて かさなりを しらべる
const PROBE = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(); if(r.width < 3 || r.height < 3) return false; const cs = getComputedStyle(e); if(cs.visibility === "hidden" || cs.display === "none" || +cs.opacity < .05) return false; if(r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return false; for(let n = e.parentElement; n && n.nodeType === 1; n = n.parentElement){ if(n.hidden) return false; const s = getComputedStyle(n); if(s.display === "none" || s.visibility === "hidden") return false; } return true; };
  const fixedOf = (e) => { for(let n = e; n && n.nodeType === 1; n = n.parentElement){ const p = getComputedStyle(n).position; if(p === "fixed") return n; } return null; };
  const label = (e) => (e.id ? "#" + e.id : e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.split(" ")[0] : "")) + "「" + String(e.textContent || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 12) + "」";
  const cands = [];
  document.querySelectorAll('button,a[href],input,select,summary,[role="button"],#areNetBadge,#areDock,.tb,.hud,#hud,#hudr').forEach((e) => {
    if(!vis(e)) return; const f = fixedOf(e); if(!f) return;
    if(f !== e && f.querySelector && !cands.some((c) => c.f === f)) { /* 箱ごと はりついている */ }
    const r = e.getBoundingClientRect(); if(r.width > innerWidth * .8 && r.height > innerHeight * .5) return;   // 画面ぜんたいの 大きな 枠は 対象外
    cands.push({e, f, r});
  });
  const out = [];
  for(let i = 0; i < cands.length; i++) for(let j = i + 1; j < cands.length; j++){
    const a = cands[i], b = cands[j]; if(a.e.contains(b.e) || b.e.contains(a.e)) continue;
    if(a.f === b.f && a.f !== a.e && a.f !== b.e) continue;                              // おなじ 箱の 中の ボタンどうしは 箱の つくりの もんだい（箱ごとの かさなりで 見る）
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if(w > 2 && h > 2) out.push(label(a.e) + " と " + label(b.e) + "（" + Math.round(w) + "×" + Math.round(h) + "）");
  }
  const home = document.getElementById("areDockHome"), chat = document.getElementById("areDockChat"), dock = document.getElementById("areDock");
  const info = (e) => { if(!e || e.hidden || !vis(e)) return null; const r = e.getBoundingClientRect(); return {l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, href: e.getAttribute("href")}; };
  // ゲーム自身の 「ホームへ／チャットへ」
  const own = (re) => Array.from(document.querySelectorAll('button,a,[role="button"]')).some((e) => !(dock && dock.contains(e)) && vis(e) && re.test(String(e.textContent || "").replace(/\s+/g, " ").trim()) && String(e.textContent).trim().length <= 22);
  return {over: out, home: info(home), chat: info(chat), ownHome: own(/(ホームへ|ゲーム一覧|ホーム|🏠|Home|主页|홈)/i), ownChat: own(/(チャットへ|チャット|💬|Chat|聊天|채팅)/i), vw: innerWidth, vh: innerHeight, nets: !!document.getElementById("areNetBadge"), dockHidden: !!dock && getComputedStyle(dock).display === "none", dockHome: home && !home.hidden ? home.getAttribute("href") : null, dockChat: !!chat && !chat.hidden};
};

(async () => {
  const pages = PAGES.filter((p) => !want.length || want.some((w) => p.includes(w)));
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--host-resolver-rules=MAP game.test 127.0.0.1"]});
  for(const rel of pages){
    for(const [sn, w, h, mobile] of SIZES){
      for(const lang of LANGS){
        // たくさん ありすぎるので、小さい画面は 4言語ぜんぶ／そのほかは ja・ko
        if(!/小さい|スマホ/.test(sn) && lang !== "ja" && lang !== "ko") continue;
        const ctx = await browser.newContext({viewport: {width: w, height: h}, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block"});
        await ctx.addInitScript((l) => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); localStorage.setItem("are_lang", l); }catch(_e){} }, lang);
        const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
        const tag = rel + " / " + sn + " / " + lang;
        try{
          await p.goto(BASE + "/" + rel, {waitUntil: "load", timeout: 45000}); await p.waitForTimeout(1200);
          for(let i = 0; i < 3; i++){ try{ await p.evaluate(() => 1); break; }catch(_e){ await p.waitForTimeout(1200); } }
          for(const state of ["online", "offline"]){
            if(state === "offline"){ await ctx.setOffline(true); await p.evaluate(() => window.dispatchEvent(new Event("offline"))); await p.waitForTimeout(500); }
            await p.evaluate(() => window.AREFloat && window.AREFloat.settle()); await p.waitForTimeout(200);
            const r = await p.evaluate(PROBE);
            const t2 = tag + " / " + state;
            check(r.over.length === 0, t2 + "：ボタンが かさなる " + r.over.slice(0, 3).join("、"));
            const web = true;
            if(r.dockHidden){   // ドックを かくす ゲーム／のりもの中：⚙ の せってい パネルの 中に ホームへ・チャットへ が ある
              await p.evaluate(() => { const g = document.getElementById("areGear"); if(g) g.click(); }); await p.waitForTimeout(300);
              const nv = await p.evaluate(() => Array.from(document.querySelectorAll("#arePanel [data-nav]")).map((a) => a.getAttribute("data-nav") + "|" + a.getAttribute("href")));
              await p.evaluate(() => { const g = document.getElementById("areGear"); if(g && document.getElementById("arePanel")) g.click(); }); await p.waitForTimeout(100);
              if(r.dockHome) check(nv.some((x) => /areDockHome\|.*index\.html/.test(x)), t2 + "：⚙パネルに ホームへ が ない " + nv.join(","));
              if(r.dockChat) check(nv.some((x) => /areDockChat/.test(x)), t2 + "：⚙パネルに チャットへ が ない");
              check(!!r.dockHome || r.ownHome, t2 + "：ホームへ の リンクが ない");
            } else {
            check(!!r.home || r.ownHome, t2 + "：ホームへ ボタンが 見えない");
            // 2026-12-04：チャットへは もどさない（「🏠 ホームへ」だけ いつでも 見える）。2026-12-11：ドリーム・フロンティアの チャットへ も なくした
            check(!r.chat, t2 + "：チャットへ ボタンが 出ている");
            }
            for(const [k, v] of [["ホームへ", r.home], ["チャットへ", r.chat]]){
              if(!v) continue;
              check(v.l >= -.5 && v.t >= -.5 && v.r <= r.vw + .5 && v.b <= r.vh + .5, t2 + "：" + k + " ボタンが 画面の 外に はみだす");
              check(v.h >= 26 && v.w >= 26, t2 + "：" + k + " ボタンが 小さすぎる（" + Math.round(v.w) + "×" + Math.round(v.h) + "）");
            }
            if(r.home) check(/index\.html/.test(r.home.href || ""), t2 + "：ホームへ の リンク先が おかしい " + r.home.href);
          }
          await ctx.setOffline(false);
        }catch(e){ check(false, tag + "：やぶれた " + String(e).split("\n")[0]); }
        check(errs.length === 0, tag + "：ページの エラー " + errs.slice(0, 2).join(" | "));
        await ctx.close();
      }
    }
  }
  await browser.close(); console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目, " + pages.length + " ページ）"); process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
