// 推理ゲーム（game6）の しくみ テスト：3話化・4×4＝3パターン／8×8＝2パターン・1つ完成で クリア・まちがえたら 正解を表示・3連続ミスで ツッコミ。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/g6-e2e.js
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0;
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG:", m); } }

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({viewport: {width: 1100, height: 800}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/game6/index.html"); await page.waitForFunction(() => window.__g6 && window.__g6.G, null, {timeout: 60000});
  await page.waitForTimeout(600);

  // 1) 章・話の かず／表の大きさ／パターン数
  const meta = await page.evaluate(() => { const g = window.__g6; return {nch: g.S.CH.length, ch: g.S.CH.map((c) => [c.n, c.m, c.items.length]), eps: g.plan.eps.map((r) => r.length), order: g.plan.eps.map((r) => r.map((e) => !!e.order))}; });
  check(meta.nch === 20, "章の数 " + meta.nch);
  check(meta.ch.every((x) => x[2] === 3), "各章 3話");
  check(meta.eps.every((n) => n === 3), "plan も 各章 3話");
  check(meta.ch.every((x) => (x[0] === 4 && x[1] === 3) || (x[0] === 8 && x[1] === 2)), "表は 4×4（3パターン）か 8×8（2パターン）だけ: " + JSON.stringify(meta.ch));
  check(meta.ch.filter((x) => x[0] === 4).length > 0 && meta.ch.filter((x) => x[0] === 8).length > 0, "4×4 も 8×8 も ある");

  // 2) ぜんぶの 話で パズルを 作って、パターン数・クリア条件・まちがい処理 を しらべる
  let made = 0, slow = 0;
  for(let c = 0; c < 20; c++) for(let e = 0; e < 3; e++){
    for(const ch of ["yes", "no", "unk"]){
      const t0 = Date.now();
      const r = await page.evaluate(({c, e, ch}) => {
        const g = window.__g6; g.startPuzzle(c, e, ch, {d: 0, r: ""});
        const P = g.P, out = {n: P.n, m: P.m, blocks: P.blocks.map((b) => b.key), lines: P.lines.length, people: new Set(P.people).size};
        // クリア前は complete でない／1つの表だけ ぜんぶ ○ にすると クリア
        out.beforeComplete = g.isComplete();
        // 1ばんめの表を 正解の マスだけで うめる（どれか1つで クリア）
        const b = P.blocks[ch === "yes" ? 0 : ch === "no" ? P.blocks.length - 1 : Math.floor(P.blocks.length / 2)];
        let last = null, wrongNow = 0;
        for(let i = 0; i < P.n; i++){
          for(let j = 0; j < P.n; j++) if(g.truthCell(b.R, b.C, i, j)){
            const cell = P.marks[b.key][i][j]; if(cell.s === 1) break;
            last = g.placeOk(b.key, i, j); if(last.r !== "ok") wrongNow++;
            break;
          }
          if(g.isComplete()) break;
        }
        out.afterComplete = g.isComplete(); out.wrongNow = wrongNow; out.mist = P.mist;
        // 正解のマスだけで、じゅんじょ よく うめていくと 他の表の ○ も 矛盾しない（○の まちがいが ない）
        out.badOk = 0; P.blocks.forEach((bb) => { for(let i = 0; i < P.n; i++) for(let j = 0; j < P.n; j++){ const x = P.marks[bb.key][i][j]; if(x.s === 1 && !g.truthCell(bb.R, bb.C, i, j)) out.badOk++; if(x.s === 2 && g.truthCell(bb.R, bb.C, i, j)) out.badOk++; } });
        return out;
      }, {c, e, ch});
      made++; if(Date.now() - t0 > 4000) slow++;
      const tag = "第" + (c + 1) + "章" + (e + 1) + "話/" + ch;
      check(r.n === (r.m === 3 ? 4 : 8), tag + " 表の大きさ " + r.n + " と パターン " + r.m + " が あわない");
      check(r.blocks.length === r.m, tag + " パターン数 " + r.blocks.length);
      check(r.people === r.n, tag + " 人の名前が かぶっている");
      check(!r.beforeComplete, tag + " はじめから クリアに なっている");
      check(r.afterComplete, tag + " 1つの表を うめても クリアに ならない");
      check(r.wrongNow === 0 && r.mist === 0, tag + " 正解の マスが まちがい あつかい");
      check(r.badOk === 0, tag + " ○／✕ に まちがいが ある（" + r.badOk + "）");
    }
  }
  console.log("パズル " + made + " こ つくった／4びょう こえた " + slow + " こ");
  check(slow <= 3, "生成が おそい");

  // 3) 画面で：まちがえると 正解の マスが 出る／3連続で 「適当にやり過ぎじゃ」／クリアまで
  await page.evaluate(() => { const g = window.__g6; g.startPuzzle(2, 0, "yes", {d: 0, r: ""}); });
  await page.waitForSelector("#blk .cl"); await page.waitForTimeout(300);
  const info = await page.evaluate(() => { const g = window.__g6, P = g.P; return {n: P.n, tabs: document.querySelectorAll("#tabs .tab").length, blk: P.blk, prog: document.getElementById("progTxt").textContent, truthRow0: Array.from({length: P.n}, (_, j) => j).find((j) => g.truthCell(0, 1, 0, j))}; });
  check(info.n === 4 && info.tabs === 3, "画面のタブ数 " + info.tabs + "（4×4 は 3）");
  check(/1つ完成でクリア/.test(info.prog), "メーターの せつめい: " + info.prog);
  // ここから 8×8（2パターン）の話で しらべる（4×4 は 3回まちがえると ほぼ 完成して しまうため）
  await page.evaluate(() => { window.__g6.startPuzzle(5, 0, "yes", {d: 0, r: ""}); });
  await page.waitForSelector("#blk .cl"); await page.waitForTimeout(300);
  const info8 = await page.evaluate(() => { const g = window.__g6, P = g.P; return {n: P.n, tabs: document.querySelectorAll("#tabs .tab").length, truthRow0: Array.from({length: P.n}, (_, j) => j).find((j) => g.truthCell(0, 1, 0, j))}; });
  check(info8.n === 8 && info8.tabs === 2, "8×8 の タブ数 " + info8.tabs + "（2）");
  info.n = 8; info.truthRow0 = info8.truthRow0;
  // 行0で まちがいの マスを 1回おす
  const wrongJ = (info.truthRow0 + 1) % info.n;
  await page.click('#blk .cl[data-i="0"][data-j="' + wrongJ + '"]');
  await page.waitForTimeout(900);
  const afterWrong = await page.evaluate(({tj}) => { const P = window.__g6.P; return {mist: P.mist, trueCell: P.marks[P.blk][0][tj].s, toast: document.getElementById("toast").textContent, cls: document.querySelector('#blk .cl[data-i="0"][data-j="' + tj + '"]').className, run: P.run}; }, {tj: info.truthRow0});
  check(afterWrong.mist === 1, "まちがい 1 回: " + afterWrong.mist);
  check(afterWrong.trueCell === 1, "正解の マスに ○ が 出ていない");
  check(/ok/.test(afterWrong.cls), "正解マスの 見た目が ○ に なっていない: " + afterWrong.cls);
  check(/正解は/.test(afterWrong.toast), "メッセージに 正解が 出ていない: " + afterWrong.toast);
  // つづけて 2回まちがい → 3連続で ツッコミ（まだ ✕ に なっていない まちがいマスを さがして おす）
  for(let r = 1; r <= 2; r++){
    const cell = await page.evaluate(() => { const g = window.__g6, P = g.P; for(let i = 0; i < P.n; i++) for(let j = 0; j < P.n; j++) if(P.marks[P.blk][i][j].s === 0 && !g.truthCell(0, +P.blk.split("_")[1], i, j)) return [i, j]; return null; });
    if(!cell){ console.log("  (まちがいマスが もう ない)"); break; }
    await page.click('#blk .cl[data-i="' + cell[0] + '"][data-j="' + cell[1] + '"]'); await page.waitForTimeout(800);
  }
  const quip = await page.evaluate(() => { const q = document.getElementById("areQuip"); return {txt: q ? q.textContent : "", op: q ? q.style.opacity : "", run: window.__g6.P.run}; });
  console.log("  3連続のあと：run=" + quip.run + " ふきだし「" + quip.txt + "」");
  check(quip.run >= 3, "連続ミスの かぞえ " + quip.run);
  check(/適当にやり過ぎじゃ/.test(quip.txt) && quip.op === "1", "3連続で ツッコミが 出ない: " + quip.txt);
  // 正解で run が 0 に もどる
  await page.evaluate(() => { const g = window.__g6, P = g.P; for(let i = 0; i < P.n; i++) for(let j = 0; j < P.n; j++) if(g.truthCell(0, 1, i, j) && P.marks[P.blk][i][j].s === 0){ document.querySelector('#blk .cl[data-i="' + i + '"][data-j="' + j + '"]').click(); return; } });
  await page.waitForTimeout(300);
  const run2 = await page.evaluate(() => window.__g6.P.run);
  check(run2 === 0, "正解のあと 連続ミスが 0 に もどらない: " + run2);
  // のこりの 行を 正解で うめる → クリア画面（犯人あて）
  await page.evaluate(() => { const g = window.__g6, P = g.P; const b = P.blocks[0]; for(let i = 0; i < P.n; i++) for(let j = 0; j < P.n; j++) if(g.truthCell(b.R, b.C, i, j) && P.marks[b.key][i][j].s === 0){ P.blk = b.key; } });
  await page.evaluate(() => { const g = window.__g6, P = g.P; P.blk = "0_1"; });
  for(let i = 0; i < 8; i++){
    await page.evaluate(() => { const g = window.__g6, P = g.P; if(P.done) return; const b = P.blocks.find((q) => q.key === "0_1"); document.querySelectorAll("#tabs .tab").forEach((t) => { if(t.dataset.k === "0_1") t.click(); }); for(let r = 0; r < P.n; r++) for(let j = 0; j < P.n; j++) if(g.truthCell(b.R, b.C, r, j) && P.marks[b.key][r][j].s === 0){ const bt = document.querySelector('#blk .cl[data-i="' + r + '"][data-j="' + j + '"]'); if(bt){ bt.click(); return; } } });
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(2600);
  const luck = await page.evaluate(() => ({txt: document.getElementById("app").textContent.slice(0, 60), done: window.__g6.P.done}));
  check(luck.done, "1つの表を うめても クリア画面に ならない");
  check(/犯人当てクイズ/.test(luck.txt), "犯人当て画面に ならない: " + luck.txt);

  // 4) ひとこと（4言語）：3連続ミスの ことば
  for(const [lang, re] of [["ja", /適当にやり過ぎじゃ/], ["en", /too casual/], ["zh", /太随便/], ["ko", /너무 대충/]]){
    const p2 = await ctx.newPage(); await p2.addInitScript((l) => { try{ localStorage.setItem("are_lang", l); localStorage.removeItem("are_quip_off"); }catch(_e){} }, lang);
    await p2.goto(BASE + "/game6/index.html"); await p2.waitForFunction(() => window.AREQuip && window.__g6, null, {timeout: 30000});
    await p2.evaluate(() => window.AREQuip.say("miss3", {force: true, idx: 0})); await p2.waitForTimeout(200);
    const t = await p2.evaluate(() => (document.getElementById("areQuip") || {}).textContent || "");
    check(re.test(t), lang + " ツッコミ: " + t); await p2.close();
  }

  // 5) セーブの ひきつぎ：古い 5話 きろく（e=3,4）が あっても こわれない／章が ひらく
  const cnt = await page.evaluate(() => { const g = window.__g6; const sv = g.save; sv.cleared = {"0-0": {s: 3}, "0-1": {s: 3}, "0-2": {s: 2}, "0-3": {s: 1}, "0-4": {s: 1}}; g.screenChapters(); return document.querySelectorAll(".chcard").length + "/" + document.querySelectorAll(".chcard.done").length + "/" + document.querySelectorAll(".chcard.lock").length;  });
  console.log("  章カード/完了/ロック/文：" + cnt);
  check(/^20\/1\//.test(cnt), "第1章が 3話で 完了に ならない: " + cnt);
  check(!errs.length, "エラー: " + errs.slice(0, 3).join(" | "));
  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）");
  process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
