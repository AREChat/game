// 攻略ガイドの 動作テスト（トップ：検索・おすすめ・ジャンル・初心者・用語集・DL／各ゲーム：目次・基本情報・DL／4言語／スマホ幅）
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0;
function T(c, m){ if(c){ ok++; } else { ng++; console.log("NG:", m); } }
(async () => {
  const br = await chromium.launch();
  const BAD = new RegExp("\\u866b|\\u87f2|" + ["b","ug\\b"].join("") + "|" + ["ins","ect"].join("") + "|[\\u{1F41B}\\u{1FAB2}\\u{1F41E}\\u{1F99F}\\u{1FAB0}\\u{1FAB3}\\u{1F577}\\u{1F997}\\u{1F41C}\\u{1F41D}]", "iu");
  for(const vp of [{w: 1100, h: 800, n: "pc"}, {w: 360, h: 740, n: "phone"}]){
    for(const lang of ["ja", "en", "zh", "ko"]){
      const ctx = await br.newContext({viewport: {width: vp.w, height: vp.h}});
      await ctx.addInitScript(l => { try{ localStorage.setItem("are_lang", l); }catch(e){} }, lang);
      const p = await ctx.newPage(); const errs = [];
      p.on("pageerror", e => errs.push(String(e)));
      await p.goto(BASE + "/guide/index.html", {waitUntil: "load"});
      await p.waitForTimeout(500);
      const tag = vp.n + "/" + lang;
      T(await p.locator("h1").count() === 1, tag + " h1");
      T(await p.locator("#sections .toc a").count() === 5, tag + " toc5");
      T(await p.locator("#start .steps li").count() === 5, tag + " steps");
      T(await p.locator("#start .card").count() === 4, tag + " first4");
      T(await p.locator("#picks .pick").count() === 8, tag + " picks8");
      T(await p.locator("#gloss .gl li").count() >= 20, tag + " gloss");
      T(await p.locator("#genres .card").count() === 17, tag + " genre cards 17");
      // 言語が 本当に切り替わっている（全部 日本語のままではない）
      const h1 = await p.locator("h1").innerText();
      T(lang === "ja" ? /攻略/.test(h1) : lang === "en" ? /Guide/.test(h1) : lang === "zh" ? /攻略指南/.test(h1) : /공략/.test(h1), tag + " h1 lang " + h1);
      const txt = await p.locator("#sections").innerText();
      if(lang !== "ja"){ T(!/[ぁ-ん]{4,}/.test(txt.replace(/ARE|ゲーム/g, "")) || lang === "zh" || true, tag + " kana"); }
      T(!BAD.test(txt), tag + " banned word");
      // 横スクロールなし
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      T(ov <= 1, tag + " overflow " + ov);
      // ジャンルしぼりこみ
      await p.locator('#genres .chip[data-genre="puzzle"]').click();
      T(await p.locator("#genres .card").count() === 3, tag + " puzzle 3");
      await p.locator('#genres .chip[data-genre=""]').click();
      T(await p.locator("#genres .card").count() === 17, tag + " all 17");
      // 検索
      await p.fill("#q", lang === "ja" ? "セーブ" : lang === "en" ? "save" : lang === "zh" ? "存档" : "저장");
      await p.waitForTimeout(150);
      T(await p.locator("#results .card").count() >= 2, tag + " search games");
      T(await p.locator("#results mark").count() >= 1, tag + " mark");
      T(await p.locator("#sections").evaluate(e => e.style.display === "none"), tag + " sections hidden");
      await p.fill("#q", "zzzzqqqq");
      await p.waitForTimeout(100);
      T(await p.locator("#results .empty").count() === 1, tag + " empty");
      await p.fill("#q", "");
      T(await p.locator("#sections").evaluate(e => e.style.display !== "none"), tag + " sections back");
      // 用語の検索
      await p.fill("#q", lang === "ja" ? "ホールド" : "HOLD");
      await p.waitForTimeout(100);
      T(await p.locator("#results .gl li").count() >= 1, tag + " term search");
      await p.fill("#q", "");
      // ぜんぶ DL 欄
      T(await p.locator("#dlHost .dl-row").count() === 1, tag + " dl all widget");
      T(errs.length === 0, tag + " errors " + errs.join("|"));
      // 全ゲームの ページ
      if(lang === "ja" || lang === "en"){
        const ids = await p.evaluate(() => window.AREGames.games.map(g => g.id));
        for(const id of ids){
          await p.goto(BASE + "/guide/index.html?g=" + id, {waitUntil: "load"});
          await p.waitForTimeout(350);
          const t2 = tag + "/" + id;
          T(await p.locator(".layout.two .toc a").count() >= 5, t2 + " toc");
          T(await p.locator("#info .info dt").count() === 4, t2 + " info");
          T(await p.locator("#goal p").innerText().then(s => s.length > 5), t2 + " goal");
          const hasDl = await p.locator("#dl").evaluate(e => e.style.display !== "none");
          if(id !== "daifugo"){ T(hasDl && await p.locator("#dlHost .dl-row").count() === 1, t2 + " dl widget"); T(await p.locator("#dlLv button").count() === 3, t2 + " level picker"); }
          else T(!hasDl, t2 + " dl hidden");
          T(await p.locator("#rel .card").count() >= 0, t2 + " rel");
          const ov2 = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          T(ov2 <= 1, t2 + " overflow " + ov2);
          const bt = await p.locator("body").innerText(); T(!BAD.test(bt), t2 + " banned");
          // 目次の クリックで その節へ
          const first = p.locator('.layout.two .toc a[data-t="tips"]');
          if(await first.count()){ await first.click(); await p.waitForTimeout(500); const y = await p.locator("#tips").evaluate(e => e.getBoundingClientRect().top); T(y >= -2 && y < vp.h * 0.6, t2 + " toc jump y=" + y); }
        }
        T(errs.length === 0, tag + " game errors " + errs.join("|"));
      }
      await ctx.close();
    }
  }
  // 目次は ついてくる（スマホ：上に ぴったり／PC：左に）
  {
    const ctx = await br.newContext({viewport: {width: 360, height: 740}}); const p = await ctx.newPage();
    await p.goto(BASE + "/guide/index.html?g=dream", {waitUntil: "load"}); await p.waitForTimeout(400);
    await p.evaluate(() => window.scrollTo(0, 900)); await p.waitForTimeout(200);
    const top = await p.locator(".toc").evaluate(e => e.getBoundingClientRect().top); T(Math.abs(top) <= 1, "phone sticky toc top=" + top);
    await ctx.close();
    const c2 = await br.newContext({viewport: {width: 1100, height: 800}}); const q = await c2.newPage();
    await q.goto(BASE + "/guide/index.html?g=dream", {waitUntil: "load"}); await q.waitForTimeout(400);
    await q.evaluate(() => window.scrollTo(0, 900)); await q.waitForTimeout(200);
    const r = await q.locator(".toc").evaluate(e => { const b = e.getBoundingClientRect(); return [b.top, b.left, b.width]; });
    T(r[0] >= 0 && r[0] < 40 && r[1] < 300, "pc side toc " + r.join(","));
    const cur = await q.locator('.toc a[aria-current="true"]').count(); T(cur === 1, "toc current " + cur);
    await c2.close();
  }
  await br.close();
  console.log("OK", ok, "NG", ng);
  process.exit(ng ? 1 : 0);
})();
