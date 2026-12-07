// ドリームフロンティア：コイン／時短チケット／むせいげん のロジック テスト（2026-12-07）
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0; const check = (n, c, note) => { if(c) ok++; else { ng++; console.log("NG  " + n + " : " + JSON.stringify(note)); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 900, height: 600}}); await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html"); await page.click("#startBtn", {timeout: 60000}).catch(() => {}); await page.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const G = await import("/dream-frontier/js/df-game.js"), D = await import("/dream-frontier/js/df-data.js"), g = window.__df.game, o = {};
    g.ui.toast = () => {}; g.sfx = () => {};
    const ids = D.STAMPS; o.nStamps = ids.length;
    // 1) はじめの コイン／チケット
    g.sv.stamps = {}; g.sv.unl = false; g.sv.coins = 10000; o.def = G.TICKET_COST === 1000 && G.NEW_COIN === 10000;
    o.t1 = g.useTicket(); o.c1 = g.sv.coins;                       // 1000 ひかれる
    g.sv.coins = 999; o.t2 = g.useTicket(); o.c2 = g.sv.coins;     // たりない：つかえない・ひかれない
    g.sv.coins = 1000; o.t3 = g.useTicket(); o.c3 = g.sv.coins;    // ちょうど：つかえて 0
    o.t4 = g.useTicket(); o.c4 = g.sv.coins;                       // 0 では つかえない
    // 2) スタンプ：はじめての ☑ だけ +10000コイン
    g.sv.coins = 0; const first = ids[0]; o.s1 = g.stamp(first); o.cs1 = g.sv.coins; o.s2 = g.stamp(first); o.cs2 = g.sv.coins; o.cnt1 = g.count();
    // 3) むせいげん：ぜんぶ ☑ でも ふんすいへ いくまでは ふつう／grantUnlimited で 無料
    g.sv.stamps = {}; ids.forEach((id) => { g.sv.stamps[id] = true; }); g.sv.unl = false; g.sv.coins = 5;
    o.u0 = g.unlimited(); o.tu0 = g.useTicket(); o.cu0 = g.sv.coins;
    g.grantUnlimited(); o.u1 = g.unlimited(); o.tu1 = g.useTicket(); o.tu2 = g.useTicket(); o.cu1 = g.sv.coins; o.unlFlag = g.sv.unl === true && g.sv.done === true;
    // 4) ☑が ひとつ はずれたら むせいげん は おしまい
    delete g.sv.stamps[ids[3]]; o.u2 = g.unlimited(); g.sv.coins = 5; o.tu3 = g.useTicket(); o.cu3 = g.sv.coins;
    // 5) UI：むせいげん のとき ♾ が でる
    g.sv.stamps[ids[3]] = true; g.sv.unl = true; g.ui.update ? g.ui.update(g) : (g.ui.refresh && g.ui.refresh(g)); o.hud = document.querySelector("#coins, .coins, [data-coins]") ? document.querySelector("#coins, .coins, [data-coins]").textContent : "";
    // 6) マイグレーション
    const full = {}; ids.forEach((id) => { full[id] = true; });
    const VER = () => Object.assign({}, D.ATTR_VER);   // ふつうは ☑ を とった ときに バージョンも きろくされる
    const m1 = G.__migrate({stamps: Object.assign({}, full), stampVer: VER(), stampHash: Object.assign({}, (await import("/dream-frontier/js/df-attr-ver.js")).ATTR_HASH), done: true, coins: 1}); o.mig_unl = m1.unl;                           // ぜんぶ ☑・クリア済み → むせいげん
    const part = Object.assign({}, full); delete part[ids[1]]; const m2 = G.__migrate({stamps: part, stampVer: VER(), done: true, unl: true, coins: 1}); o.mig_part = m2.unl;   // 1つ はずれ → おしまい
    const lowV = {stamps: Object.assign({}, full), done: true, unl: true, mig5: 1, stampVer: Object.fromEntries(ids.map((id) => [id, 1])), coins: 1};
    const m3 = G.__migrate(lowV); o.mig_ver_removed = Object.keys(m3.stamps).length; o.mig_ver_unl = m3.unl;                           // バージョンが ふるい → ☑ が はずれ むせいげん おしまい
    // 7) ほぞん：リロードで のこる
    g.sv.stamps = Object.assign({}, full); g.sv.stampVer = VER(); g.sv.unl = true; g.sv.done = true; g.sv.coins = 4321; g.save(); o.key = D.DF ? D.DF.saveKey : "";
    return o;
  });
  check("0 チケット 1000／新アトラクション 10000", r.def, r);
  check("1 チケットで 1000コイン ひかれる", r.t1 === true && r.c1 === 9000, [r.t1, r.c1]);
  check("2 コインが たりないと つかえず、ひかれない", r.t2 === false && r.c2 === 999, [r.t2, r.c2]);
  check("3 ちょうど 1000 なら つかえて 0 になる", r.t3 === true && r.c3 === 0, [r.t3, r.c3]);
  check("4 0コインでは つかえない（マイナスに ならない）", r.t4 === false && r.c4 === 0, [r.t4, r.c4]);
  check("5 はじめての ☑ で +10000コイン", r.s1 !== false && r.cs1 === 10000, [r.s1, r.cs1]);
  check("6 同じ ☑ を もういちどは コインが ふえない", r.s2 === false && r.cs2 === 10000 && r.cnt1 === 1, [r.s2, r.cs2, r.cnt1]);
  check("7 ぜんぶ ☑ でも ふんすいへ いくまでは むせいげんでない（5コインでは つかえない）", r.u0 === false && r.tu0 === false && r.cu0 === 5, [r.u0, r.tu0, r.cu0]);
  check("8 むせいげん：チケットが ぜんぶ むりょう（コインは へらない）", r.u1 === true && r.tu1 === true && r.tu2 === true && r.cu1 === 5 && r.unlFlag, [r.u1, r.tu1, r.tu2, r.cu1, r.unlFlag]);
  check("9 ☑が ひとつ はずれたら むせいげん おしまい（ふつうに もどる）", r.u2 === false && r.tu3 === false && r.cu3 === 5, [r.u2, r.tu3, r.cu3]);
  check("10 全部 ☑・クリア済み → むせいげんに ひきつぐ", r.mig_unl === true, r.mig_unl);
  check("11 ☑が 1つ たりない → むせいげん なし", r.mig_part === false, r.mig_part);
  check("12 アトラクション更新（ATTR_VER）で ☑ が はずれ、むせいげん おしまい", r.mig_ver_removed < r.nStamps && r.mig_ver_unl === false, [r.mig_ver_removed, r.nStamps, r.mig_ver_unl]);
  // リロード後
  await page.reload(); await page.click("#startBtn", {timeout: 60000}).catch(() => {}); await page.waitForFunction(() => window.__df && window.__df.game, null, {timeout: 60000}); await page.waitForTimeout(1200);
  const r2 = await page.evaluate(async () => { const D = await import("/dream-frontier/js/df-data.js"); window.__ids = D.STAMPS; window.__total = D.STAMPS.length; const g = window.__df.game; return {unl: g.unlimited(), flag: g.sv.unl, n: g.count(), missing: (window.__ids || []).filter((id) => !g.sv.stamps[id]), total: window.__total, coins: g.sv.coins, hud: (document.body.innerText.match(/♾/) || [""])[0]}; });
  check("13 リロードしても むせいげん・コインが のこる", r2.unl === true && r2.coins === 4321, r2);
  check("14 むせいげんの ときは コイン表示に ♾ が つく", r2.hud === "♾", r2);
  check("15 JS エラーなし", errs.length === 0, errs.slice(0, 2));
  console.log(ng ? "NG " + ng + " ／ OK " + ok : "OK（" + ok + "）"); await browser.close(); process.exit(ng ? 1 : 0);
})();
