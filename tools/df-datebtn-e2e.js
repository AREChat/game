// ドリーム・フロンティア：📅 ひづけボタン（ボタン設定の下）で きせつを かえられる
const {chromium} = require("playwright");
let ok = 0, ng = 0; const check = (n, c, note) => { if(c) ok++; else ng++; console.log((c ? "OK  " : "NG  ") + n + (c ? "" : " : " + (note || ""))); };
(async () => {
    const b = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]}), ctx = await b.newContext({viewport: {width: 1000, height: 600}}); await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(e){} }); const pg = await ctx.newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(String(e)));
    await pg.goto("http://localhost:8098/dream-frontier/index.html"); await pg.click("#startBtn", {timeout: 60000}).catch(() => {}); await pg.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await pg.waitForFunction(() => { const l = document.getElementById("loading"); return !l || getComputedStyle(l).display === "none" || +getComputedStyle(l).opacity === 0; }, null, {timeout: 60000}); await pg.waitForTimeout(800);
    const r = await pg.evaluate(() => { const a = document.querySelector("[data-are-padmap]").getBoundingClientRect(), d = document.getElementById("dfDateBtn"); if(!d) return null; const c = d.getBoundingClientRect(); return {padBottom: a.bottom, dateTop: c.top, left: c.left, text: d.textContent}; });
    check("1 ボタン設定の すぐ下に 日付ボタンが ある", r && r.dateTop >= r.padBottom - 1 && r.dateTop - r.padBottom < 14 && Math.abs(r.left - 6) < 2, r);
    check("2 ひづけと きせつが 出る（M/D ＋ きせつ）", r && /\d+\/\d+/.test(r.text) && /(はる|なつ|あき|ふゆ)/.test(r.text), r && r.text);
    await pg.click("#dfDateBtn"); await pg.waitForTimeout(200);
    check("3 おすと 5つの えらびかたが 出る", (await pg.locator("#dfDatePanel button").count()) === 5 && await pg.isVisible("#dfDatePanel"));
    for(const [i, sea, md] of [[4, "ふゆ", "12/15"], [1, "はる", "4/15"], [2, "なつ", "7/20"], [3, "あき", "10/20"]]){
        await pg.click("#dfDateBtn"); await pg.waitForTimeout(100); if(!(await pg.isVisible("#dfDatePanel"))) await pg.click("#dfDateBtn");
        await pg.locator("#dfDatePanel button").nth(i).click(); await pg.waitForTimeout(200);
        const s = await pg.evaluate(async () => { const d = await import("/dream-frontier/js/df-date.js"); return {dfd: window.AREsettings.get().dfd, season: d.dfSeason(null), txt: document.getElementById("dfDateBtn").textContent}; });
        check("4 " + sea + "：設定が かわり、ボタンの 表示も かわる", s.dfd === i && s.txt.includes(md) && s.txt.includes(sea), s);
        check("5 " + sea + "：dfSeason が そのきせつ", s.season === ["", "spring", "summer", "autumn", "winter"][i], s.season);
    }
    await pg.click("#dfDateBtn"); await pg.locator("#dfDatePanel button").nth(0).click(); await pg.waitForTimeout(200);
    check("6 いまの ひづけに もどせる", (await pg.evaluate(() => window.AREsettings.get().dfd)) === 0);
    await pg.reload(); await pg.click("#startBtn", {timeout: 60000}).catch(() => {}); await pg.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await pg.waitForTimeout(2500); await pg.click("#dfDateBtn"); await pg.locator("#dfDatePanel button").nth(4).click(); await pg.reload(); await pg.click("#startBtn", {timeout: 60000}).catch(() => {}); await pg.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await pg.waitForTimeout(2500);
    check("7 リロードしても のこる", (await pg.evaluate(() => window.AREsettings.get().dfd)) === 4 && (await pg.textContent("#dfDateBtn")).includes("ふゆ"));
    await pg.click("#dfDateBtn"); await pg.mouse.click(600, 400); await pg.waitForTimeout(150);
    check("8 ほかを おすと とじる", !(await pg.isVisible("#dfDatePanel")));
    await pg.screenshot({path: "/tmp/df_datebtn.png", clip: {x: 0, y: 0, width: 420, height: 260}});
    check("9 JS エラーなし", errs.length === 0, errs.slice(0, 2));
    await b.close(); console.log("\n" + ok + " / " + (ok + ng)); process.exit(ng ? 1 : 0);
})();
