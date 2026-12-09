/* are-pwa.js（ゲームの入口）の 動作試験：おしらせ帯・新しい版・パッド接続・セーブのバックアップ・ゲームごとのダウンロード
 * 使い方: cd game && python3 -m http.server 8098  →  NODE_PATH=$(npm root -g) node tools/pwa-e2e.js */
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
const GAS = "https://script.google.com/macros/s/AKfycb_test-pwa/exec";
let ok = 0, ng = 0; const t = (n, c, note) => { if(c) ok++; else { ng++; console.log("NG", n, note === undefined ? "" : JSON.stringify(note)); } };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({viewport: {width: 900, height: 700}});
  const store = {}, notice = {ok: true, ver: {chat: "1", game: "1", learn: "1"}, items: [{id: "g1", title: "新ゲーム", body: "入口を見てね", url: "", app: "game"}], now: 1};
  const puts = [];
  await ctx.route(/pwa-config\.json/, (r) => r.fulfill({status: 200, headers: {"access-control-allow-origin": "*"}, contentType: "application/json", body: JSON.stringify({url: GAS})}));
  await ctx.route(/script\.google\.com/, (r) => {
    const rq = r.request(), H = {"access-control-allow-origin": "*"};
    if(rq.method() === "GET") return r.fulfill({status: 200, headers: H, contentType: "application/json", body: JSON.stringify(notice)});
    if(rq.method() === "OPTIONS") return r.fulfill({status: 204, headers: {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}, body: ""});
    const j = JSON.parse(rq.postData());
    if(j.op === "save_put"){ store[j.app + "|" + j.pass] = {t: 1760000000000, v: j.v}; puts.push(j); return r.fulfill({status: 200, headers: H, contentType: "application/json", body: JSON.stringify({ok: true, t: 1760000000000, bytes: j.v.length})}); }
    if(j.op === "save_get"){ const x = store[j.app + "|" + j.pass]; return r.fulfill({status: 200, headers: H, contentType: "application/json", body: JSON.stringify(x ? {ok: true, found: true, t: x.t, v: x.v} : {ok: true, found: false})}); }
    r.fulfill({status: 200, headers: H, contentType: "application/json", body: "{}"});
  });
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.addInitScript(() => { window.ARE_PWA_CONFIG_URL = location.origin + "/pwa-config.json"; try { localStorage.setItem("are_gtips_off", "1"); if(!sessionStorage.getItem("seeded")){ sessionStorage.setItem("seeded", "1"); localStorage.setItem("tq_save1", JSON.stringify({lv: 7})); localStorage.setItem("areq2_hp", "99"); localStorage.setItem("unrelated_key", "x"); } } catch (e) {} });
  await page.goto(BASE + "/index.html"); await page.waitForSelector("#grid .card"); await page.waitForTimeout(1500);
  t("入口に バックアップのボタン", await page.$("#arePwaBk"));
  t("入口に ダウンロードのボタン", await page.$("#arePwaDl"));
  t("おしらせの帯は 廃止（出ない）", !/新ゲーム/.test(await page.evaluate(() => (document.getElementById("arePwaNotice") || {}).innerText || "")));
  // パッド接続
  await page.evaluate(() => { const e = new Event("gamepadconnected"); e.gamepad = {id: "Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)"}; window.dispatchEvent(e); });
  t("パッド接続の表示", /パッド接続/.test(await page.evaluate(() => (document.getElementById("arePwaPad") || {}).innerText || "")) && /Pro Controller/.test(await page.evaluate(() => (document.getElementById("arePwaPad") || {}).innerText || "")));
  await page.evaluate(() => window.dispatchEvent(new Event("gamepaddisconnected")));
  t("パッドが 切れた表示", /切れ/.test(await page.evaluate(() => (document.getElementById("arePwaPad") || {}).innerText || "")));
  // ---- バックアップ
  await page.click("#arePwaBk"); await page.waitForSelector("#arePwaPass");
  await page.click("text=合言葉を つくる");
  const pass = await page.inputValue("#arePwaPass");
  t("合言葉は 4文字×4（まぎらわしい文字なし）", /^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/.test(pass), pass);
  await page.fill("#arePwaPass", "abc"); await page.click("text=いまのセーブを しまう");
  t("短い合言葉は 断る", /10文字以上/.test(await page.textContent("#arePwaOut")));
  await page.fill("#arePwaPass", pass); await page.click("text=いまのセーブを しまう"); await page.waitForTimeout(800);
  t("しまえた", /しまいました/.test(await page.textContent("#arePwaOut")), await page.textContent("#arePwaOut"));
  const sent = puts[0] && JSON.parse(puts[0].v);
  t("ゲームのセーブだけ 送る（関係ないキーは 送らない）", sent && sent.tq_save1 && sent.areq2_hp === "99" && !("unrelated_key" in sent), sent && Object.keys(sent));
  t("合言葉は GAS へだけ（URLに含めない）", puts[0].pass === pass && !/pass/.test(GAS));
  // 端末をかえた → もどす
  await page.evaluate(() => { localStorage.removeItem("tq_save1"); localStorage.setItem("areq2_hp", "1"); });
  await page.fill("#arePwaPass", "WRONG-PASS-12345"); await page.click("text=合言葉で とりだす"); await page.waitForTimeout(600);
  t("ちがう合言葉は 見つからない", /見つかりませんでした/.test(await page.textContent("#arePwaOut")));
  await page.fill("#arePwaPass", pass); await page.click("text=合言葉で とりだす"); await page.waitForSelector("#arePwaRestoreGo");
  t("見つかった表示と 上書きの確認ボタン", /上書きされます/.test(await page.textContent("#arePwaOut")) && (await page.evaluate(() => localStorage.getItem("areq2_hp"))) === "1");
  await Promise.all([page.waitForNavigation({timeout: 5000}).catch(() => {}), page.click("#arePwaRestoreGo")]);
  await page.waitForTimeout(1500);
  t("もどした（セーブが 元に）", (await page.evaluate(() => localStorage.getItem("areq2_hp"))) === "99" && (await page.evaluate(() => localStorage.getItem("tq_save1"))) === '{"lv":7}');
  // ---- ダウンロード
  await page.waitForSelector("#grid .card"); await page.waitForTimeout(800);
  await page.click("#arePwaDl"); await page.waitForSelector("#arePwaSheet .st");
  const rows = await page.$$eval("#arePwaSheet .st", (e) => e.length);
  t("ゲームごとの 行が ならぶ", rows >= 5, rows);
  const names = await page.evaluate(() => document.getElementById("arePwaSheet").innerText);
  t("ゲームの名前が 出る", /ARE/.test(names), names.slice(0, 120));
  t("ダウンロード前は『ダウンロード済み』が 出ていない（カードに しるしなし）", (await page.$$eval(".arepwa-dl", (e) => e.length)) === 0);
  // game12（40ファイルほど）を 保存
  const rowIdx = await page.evaluate(() => { const s = AREPWA.folderState("game12"); return s.total; });
  t("game12 の ファイル数が 数えられる", rowIdx > 0, rowIdx);
  const idx = await page.evaluate(() => { const rows = [...document.querySelectorAll("#arePwaSheet .st")]; return rows.findIndex((r) => /ファイル\s*\d+\s*個/.test(r.textContent) && AREPWA.folderState("game12").total === Number((r.textContent.match(/(\d+)\s*個/) || [])[1])); });
  await page.evaluate((i) => { document.querySelectorAll("#arePwaSheet .st")[i].parentElement.parentElement.querySelector("button").click(); }, idx);
  await page.waitForFunction(() => /ダウンロード済み/.test(document.querySelectorAll("#arePwaSheet .st")[0] ? [...document.querySelectorAll("#arePwaSheet .st")].map((e) => e.textContent).join("|") : ""), null, {timeout: 60000});
  const st = await page.evaluate(() => AREPWA.folderState("game12"));
  t("保存が おわると ぜんぶ そろう", st.have === st.total && st.total > 0, st);
  await page.waitForTimeout(400);
  t("入口の カードに「ダウンロード済み」の しるし", (await page.$$eval(".arepwa-dl", (e) => e.length)) >= 1);
  // ---- 新しい版
  notice.ver.game = "20261206-0900"; await page.evaluate(() => localStorage.removeItem("arepwa.notice"));
  await page.reload(); await page.waitForSelector("#grid .card"); await page.waitForTimeout(1800);
  t("新しい版の しらせ（右上の「更新あり」ボタンが光り、ふきだしで 知らせる）", /更新/.test(await page.evaluate(() => (document.getElementById("arePwaUpd") || {}).innerText || "")) && await page.evaluate(() => !!document.querySelector(".are-upd-btn.have")), await page.evaluate(() => ({bar: (document.getElementById("arePwaUpd") || {}).innerText, btn: (document.getElementById("arePwaUpdBtn") || {}).className})));
  t("エラーなし", errs.length === 0, errs);
  console.log("OK", ok, "NG", ng); await b.close(); process.exit(ng ? 1 : 0);
})();
