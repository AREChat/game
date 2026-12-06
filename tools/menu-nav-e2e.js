// ARE QUEST 2・3 のタイトルメニュー：「他のゲームへ」1つだけ／アプリ化する表記
const { chromium } = require("playwright"); const BASE = (process.env.BASE || "http://localhost:8098").replace("//localhost", "//game.test");
let ok = 0, ng = 0; const t = (n, c, x) => { if(c) ok++; else { ng++; console.log("NG", n, x || ""); } };
(async () => {
  const b = await chromium.launch({ args: ["--host-resolver-rules=MAP game.test 127.0.0.1"] }); const ctx = await b.newContext({ viewport: { width: 420, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  for(const [name, url] of [["quest2", "/game2/quest2/index.html"], ["quest3", "/game2/quest3/index.html"]]){
    await p.goto(BASE + url); await p.waitForTimeout(2500);
    const btns = await p.$$eval("#title button", (e) => e.map((x) => x.textContent.trim()));
    t(name + " メニューが出る", btns.length >= 4, btns);
    t(name + " 『他のゲームへ』が1つだけ", btns.filter((x) => /他のゲームへ/.test(x)).length === 1, btns);
    t(name + " 個別の『〜へ』ボタンが無い", !btns.some((x) => /QUEST.*へ|CARD へ|推理ゲームへ|ドリームフロンティアへ/.test(x)), btns);
    await p.evaluate(() => [...document.querySelectorAll("#title button")].find((x) => /他のゲームへ/.test(x.textContent)).click()); await p.waitForTimeout(800);
    const links = await p.$$eval("a", (e) => e.map((x) => x.textContent.trim()).filter(Boolean));
    t(name + " 押すと共通の一覧（ゲーム名）が出る", links.some((x) => /ドリーム.?フロンティア/.test(x)) && links.length >= 10, links);
  }
  await p.goto(BASE + "/game/index.html"); await p.waitForTimeout(2500);
  const html = await p.content(); t("game: 古い『アプリとして インストール』が無い", !/アプリとして インストール/.test(html));
  t("ページエラーなし", errs.length === 0, errs);
  await b.close(); console.log(ok + " OK / " + ng + " NG"); process.exit(ng ? 1 : 0);
})();
