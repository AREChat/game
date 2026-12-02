// ひとこと発言（shared/are-say.js 100本×4言語）の通しテスト（#152）。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/quip-e2e.js
// 見る点：
//   1. ぜんぶの ゲームページで AREQuip が 読みこまれ、100本・22カテゴリ（4言語がそろっている）
//   2. 4言語（are_lang）それぞれで、ふきだし(#areQuip)が 出て、その言語の 文字になっている（日本語に かな、英語に ASCII、中国語に 漢字で かな なし、韓国語に ハングル）
//   3. スマホ幅(390)でも、ふきだしが 画面の はば に おさまる（はみ出さない）
//   4. おなじ カテゴリを つづけて 呼んでも クールダウンで 連発しない／AREQuip.off(true) で しゃべらない
//   5. 状況わけ：miss() 3回で miss3・5回で miss5／hp(いま, 最大) が 30%以下で hp・12%以下で hp2
//   6. 各ゲームの ソースに「HP・ミス・クリア・ゲームオーバー」の 結線が ある（結線の 一覧が へらない）
"use strict";
const {chromium} = require("playwright");
const fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0;
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG:", m); } }
const ROOT = path.resolve(__dirname, "..");
const PAGES = ["game/index.html", "game2/index.html", "game2/quest2/index.html", "game2/quest3/index.html", "game4/starweaver/index.html", "game4/card/index.html", "game5/blocks/index.html", "game6/index.html", "game7/index.html", "game8/index.html", "game9/index.html", "game10/index.html", "game11/index.html", "game12/index.html", "game13/index.html", "game14/index.html", "game15/index.html", "dream-frontier/index.html", "index.html"];
const KANA = /[぀-ゟ゠-ヿ]/, HAN = /[一-鿿]/, HANGUL = /[가-힯]/, ASCII = /[A-Za-z]{3}/;
const LANGOK = {ja: (s) => KANA.test(s), en: (s) => ASCII.test(s) && !KANA.test(s) && !HANGUL.test(s), zh: (s) => HAN.test(s) && !KANA.test(s) && !HANGUL.test(s), ko: (s) => HANGUL.test(s)};
const LI = {ja: 0, en: 1, zh: 2, ko: 3};
// 結線の 一覧：このファイルに、この 呼び出しが ある
const WIRES = [
  ["game/battle.js", ["AREQuip.hp(", "AREQuip.over()", "AREQuip.clear()"]], ["game2/quest2/js/main.js", ["AREQuip.over()", "AREQuip.clear()"]], ["game2/quest2/js/battle.js", ["AREQuip.hp("]],
  ["game2/quest3/js/main.js", ["AREQuip.over()", "AREQuip.clear()"]], ["game2/quest3/js/battle.js", ["AREQuip.hp("]], ["game4/starweaver/game.js", ["AREQuip.hp(", "AREQuip.clear()"]],
  ["game4/card/js/main.js", ["AREQuip.hp(", "AREQuip.over()", "AREQuip.clear()", "AREQuip.retry()"]], ["game5/blocks/index.html", ["AREQuip.best()", "AREQuip.over()", "AREQuip.clear()", "AREQuip.retry()"]],
  ["game6/js/app.js", ["AREQuip.hit()", "AREQuip.clear()"]], ["game7/js/core.js", ["AREQuip.best()", "AREQuip.clear()", "AREQuip.over()", "AREQuip.retry()"]],
  ["game8/js/core.js", ["AREQuip.over()", "AREQuip.clear()", "AREQuip.retry()"]], ["game9/js/core.js", ["AREQuip.hp(", "AREQuip.over()", "AREQuip.clear()", "AREQuip.retry()"]], ["game9/js/br.js", ["AREQuip.hp(", "AREQuip.over()", "AREQuip.clear()"]],
  ["game10/js/game.js", ["AREQuip.best()", "AREQuip.clear()", "AREQuip.retry()"]], ["game12/js/us-ui.js", ["AREQuip.hp(", "AREQuip.over()", "AREQuip.clear()", "AREQuip.retry()"]],
  ["game13/js/ad-ui.js", ["AREQuip.best()", "AREQuip.clear()"]], ["game14/js/st-ui.js", ["AREQuip.best()", "AREQuip.clear()"]],
  ["game15/js/pk.js", ["AREQuip.hit()", "AREQuip.miss()", "AREQuip.best()", "AREQuip.over()", "AREQuip.clear()", "AREQuip.resetStreak()"]]
];

(async () => {
  for(const [f, calls] of WIRES){
    const src = fs.readFileSync(path.join(ROOT, f), "utf8");
    for(const c of calls) check(src.includes(c), "結線が ない：" + f + " に " + c);
  }
  const browser = await chromium.launch();
  for(const mobile of [false, true]){
    for(const rel of PAGES){
      for(const lang of ["ja", "en", "zh", "ko"]){
        if(lang !== "ja" && !["game15/index.html", "game12/index.html", "index.html"].includes(rel)) continue;   // 4言語は 一部の ページで じゅうぶん（全ページは ja）
        const ctx = await browser.newContext(mobile ? {viewport: {width: 390, height: 780}, isMobile: true, hasTouch: true, serviceWorkers: "block"} : {viewport: {width: 1100, height: 800}, serviceWorkers: "block"});
        await ctx.addInitScript((l) => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_lang", l); localStorage.removeItem("are_quip_off"); }catch(_e){} }, lang);
        const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e).split("\n")[0]));
        const tag = rel + "[" + lang + (mobile ? "·sp" : "·pc") + "]";
        try{
          await p.goto(BASE + "/" + rel, {waitUntil: "load", timeout: 40000}); await p.waitForTimeout(700);
          const info = await p.evaluate(() => window.AREQuip ? {n: window.AREQuip.count(), cats: window.AREQuip.cats().length} : null);
          check(!!info, tag + "：AREQuip が 読みこまれていない"); if(!info){ await ctx.close(); continue; }
          check(info.n === 100 && info.cats === 22, tag + "：100本・22カテゴリのはず（" + info.n + "・" + info.cats + "）");
          if(!mobile && rel === "index.html" && lang === "ja"){
            const all = await p.evaluate(() => { const o = []; for(const c of window.AREQuip.cats()){ window.AREQuip.Q[c].forEach((q, i) => o.push([c, i, q])); } return o; });
            for(const [c, i, q] of all) for(const l of ["ja", "en", "zh", "ko"]){ const s = q[LI[l]]; check(typeof s === "string" && s.trim().length > 0 && LANGOK[l](s), tag + "：" + c + "#" + i + " の " + l + " が その言語に なっていない「" + s + "」"); }
          }
          if(!mobile && lang === "ja"){
            const st = await p.evaluate(() => {
              const Q = window.AREQuip, seen = []; Q.onSay = (t, c) => seen.push(c);
              Q.off(false); Q.resetStreak(); const r = {};
              Q.hp(100, 100); Q.hp(30, 100); r.hp = seen.slice();
              Q.hp(100, 100); Q.hp(10, 100); r.hp2 = seen.slice();
              Q.miss(); Q.miss(); Q.miss(); r.miss3 = seen.slice();
              Q.miss(); Q.miss(); r.miss5 = seen.slice();
              Q.off(true); const n = seen.length; Q.say("clear", {force: true}); r.off = seen.length === n;
              Q.off(false); Q.onSay = null; return r;
            });
            check(st.miss3.includes("miss3"), tag + "：3れんぞく ミスで miss3 が 出ない " + JSON.stringify(st.miss3));
            check(st.miss5.includes("miss5"), tag + "：5れんぞく ミスで miss5 が 出ない " + JSON.stringify(st.miss5));
            check(st.hp.includes("hp") || st.hp.includes("hp2"), tag + "：HP 30% いかで hp が 出ない " + JSON.stringify(st.hp));
            check(st.hp2.includes("hp2"), tag + "：HP 12% いかで hp2 が 出ない " + JSON.stringify(st.hp2));
            check(st.off, tag + "：off(true) なのに しゃべった");
          }
          await p.evaluate(() => { window.AREQuip.off(false); window.AREQuip.say("offline", {force: true}); });
          await p.waitForTimeout(350);
          const b = await p.evaluate(() => { const e = document.getElementById("areQuip"); if(!e) return null; const r = e.getBoundingClientRect(); return {t: e.textContent, op: +getComputedStyle(e).opacity, l: r.left, r: r.right, w: innerWidth, bt: r.bottom, h: innerHeight}; });
          check(!!b && b.op > 0.5, tag + "：ふきだしが 出ない");
          if(b){ check(LANGOK[lang](b.t.replace("💬 ", "")), tag + "：ふきだしの 言語が ちがう「" + b.t + "」"); check(b.l >= -1 && b.r <= b.w + 1, tag + "：ふきだしが はみ出す " + Math.round(b.l) + "〜" + Math.round(b.r) + " / " + b.w); check(b.bt <= b.h + 1, tag + "：ふきだしが 画面の 下に はみ出す"); }
          const cd = await p.evaluate(() => { const Q = window.AREQuip; Q.say("miss3", {force: true}); return Q.say("miss3"); });
          check(cd === false, tag + "：同じカテゴリが クールダウンなしで 連発した");
          check(errs.length === 0, tag + "：ページの エラー " + errs.slice(0, 2).join(" | "));
        }catch(e){ check(false, tag + "：開けなかった " + String(e).split("\n")[0]); }
        await ctx.close();
      }
    }
  }
  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）"); process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
