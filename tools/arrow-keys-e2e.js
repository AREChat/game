// 全ゲームの「矢印キー」通しテスト：↑＝うえ ↓＝した ←＝ひだり →＝みぎ に ほんとうに 動くか。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/arrow-keys-e2e.js [ゲーム名 ...]
// やりかた：ブラウザで ほんもののキー（Playwright の keyboard）を 押して、
//   ・ふつうに動くゲーム：キャラ／カーソルの「画面での位置」または ゲームの座標が 期待どおり（↑＝画面の上へ…）に 変わるか
//   ・メニュー型のゲーム：↑↓ ←→ で 選びが 正しい向きに 動くか（↑＝ひとつ前、↓＝ひとつ後）
//   ・ゲームの 内部の 向き表と 関係なく、期待は このファイルの 中で 別に 決めている（食いちがいを 見つけるため）
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0, cur = "";
function check(c, m){ if(c) ok++; else{ ng++; console.log("NG: [" + cur + "] " + m); } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEYS = {up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight"};
const VEC = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};   // 画面の座標（右が +x、下が +y）

async function open(browser, path, opts){
  opts = opts || {};
  const ctx = await browser.newContext(Object.assign({viewport: {width: 1100, height: 800}, serviceWorkers: "block"}, opts.ctx || {}));
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); }catch(_e){} });
  const page = await ctx.newPage();
  const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + path);
  return {ctx, page, errs};
}
const done = (t) => check(t.errs.length === 0, "ページのエラー: " + t.errs.slice(0, 3).join(" | "));

const GAMES = {};

// ---------- 1. ARE（RPG・マップ移動）----------
GAMES["are-quest"] = async (browser) => {
  const t = await open(browser, "/game/index.html"); const p = t.page;
  await sleep(1200);
  await p.evaluate(() => {
    G.S = tqNewState({name: "テスト", sex: "m", month: 1, day: 1, zodiac: "capricorn", answers: [], pers: "brave"});
    tqHealAll(); G.scripts = []; G.b = null; G.slot = 0; enterGame("");
  });
  await sleep(300);
  check(await p.evaluate(() => G.mode) === "map", "マップ画面に なった");
  // 4方向 × 何歩か：期待の座標は このファイルの VEC（画面の向き）で 計算する。壁で 止まるときは 動かない（かわりに 向きだけ かわる）
  const moved = {up: 0, down: 0, left: 0, right: 0};
  for(let i = 0; i < 40; i++){
    const dir = ["up", "right", "down", "left"][(i * 7 + (i >> 2)) % 4];
    const before = await p.evaluate(() => ({x: G.S.x, y: G.S.y, map: G.S.map}));
    const can = await p.evaluate(([dx, dy]) => { const nx = G.S.x + dx, ny = G.S.y + dy; return {walk: !!walkable(nx, ny), npc: !!npcAt(nx, ny)}; }, VEC[dir]);
    await p.keyboard.press(KEYS[dir]); await sleep(190);
    const after = await p.evaluate(() => ({x: G.S.x, y: G.S.y, dir: G.S.dir, mode: G.mode, map: G.S.map}));
    if(after.map !== before.map || after.mode !== "map") break;   // 部屋が かわった／会話に はいった
    const ex = can.walk && !can.npc ? [before.x + VEC[dir][0], before.y + VEC[dir][1]] : [before.x, before.y];
    check(after.x === ex[0] && after.y === ex[1], KEYS[dir] + " で " + dir + " へ（" + before.x + "," + before.y + " → 期待 " + ex + " 実際 " + after.x + "," + after.y + "）");
    check(after.dir === dir, KEYS[dir] + " で 向きが " + dir + " に（実際 " + after.dir + "）");
    if(after.x !== before.x || after.y !== before.y) moved[dir]++;
  }
  for(const d of Object.keys(moved)) check(moved[d] >= 1, d + " へ 実際に 動いた回数が 0（テストが 空振り）：" + JSON.stringify(moved));
  done(t); await t.ctx.close();
};

// 画面の中の 1つの 要素（キャラ）の 位置を はかる共通の道具
const rectOf = (p, sel) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return {cx: r.left + r.width / 2, cy: r.top + r.height / 2}; }, sel);
// 4方向を ひとつずつ押して、キャラが 画面の 期待どおりの向きに 動くか
async function dom4(p, sel, press, label, wait, before, measure, eps){
  eps = eps || 3; measure = measure || ((q) => rectOf(q, sel));
  for(const dir of ["up", "right", "down", "left", "up", "left", "down", "right"]){
    if(before) await before(); await sleep(60);
    let a = await measure(p); await press(dir); await sleep(wait || 150); let b = await measure(p);
    if(before && a.cx === b.cx && a.cy === b.cy){ await before(); await sleep(100); a = await measure(p); await press(dir); await sleep(wait || 150); b = await measure(p); }   // 敵や出来事の窓に じゃまされたときは 閉じて もう1回
    const dx = b.cx - a.cx, dy = b.cy - a.cy;
    // 歩くと キャラが 少し ゆれる ことがあるので、「向きの 軸が 主で、ほかの軸は その半分より 小さい」で 見る
    const good = dir === "up" ? dy < -eps && Math.abs(dx) < -dy * 0.5 : dir === "down" ? dy > eps && Math.abs(dx) < dy * 0.5 : dir === "left" ? dx < -eps && Math.abs(dy) < -dx * 0.5 : dx > eps && Math.abs(dy) < dx * 0.5;
    check(good, label + "：" + dir + " で 画面の " + {up: "うえ", down: "した", left: "ひだり", right: "みぎ"}[dir] + " へ（動き dx=" + dx.toFixed(1) + " dy=" + dy.toFixed(1) + "）");
  }
}

// ---------- 3. 星紡ぎの旅人（マップを 歩く）----------
GAMES["starweaver"] = async (browser) => {
  const t = await open(browser, "/game4/starweaver/index.html"); const p = t.page;
  await sleep(800);
  await p.click("#titleStart"); await sleep(400);
  await p.evaluate(() => { const m = document.getElementById("modal"); if(m && !m.hidden) document.getElementById("modalClose").click(); });
  await sleep(300);
  // 歩くと 敵に会う ことがある：会ったら にげて とじてから 次へ
  const clearModal = async () => {
    for(let i = 0; i < 5; i++){
      const open = await p.evaluate(() => {
        const m = document.getElementById("modal"); if(!m || m.hidden) return false;
        const flee = Array.from(m.querySelectorAll("button")).find((b) => /逃げる|閉じる|OK|おわり/.test(b.textContent) && !b.disabled);
        if(flee) flee.click(); else { const c = document.getElementById("modalClose"); if(c) c.click(); }
        return true;
      });
      if(!open) return;
      await sleep(250);
    }
  };
  // キャラは ふわふわ 浮く アニメがあるので、画面の見かけの位置ではなく「置き場所（left=よこ、bottom=下からの高さ）」を はかる
  const pos = (q) => q.evaluate(() => { const t = document.getElementById("playerToken"); return {cx: parseFloat(t.style.left), cy: -parseFloat(t.style.bottom)}; });
  await dom4(p, "#playerToken", (d) => p.keyboard.press(KEYS[d]), "キー", 150, clearModal, pos, 1);
  // 画面の ↑←→↓ ボタンも 同じ向きか
  await dom4(p, "#playerToken", (d) => p.evaluate((x) => document.querySelector('[data-move="' + x + '"]').click(), d), "ボタン", 150, clearModal, pos, 1);
  done(t); await t.ctx.close();
};

(async () => {
  const want = process.argv.slice(2);
  const browser = await chromium.launch();
  for(const name of Object.keys(GAMES)){
    if(want.length && !want.includes(name)) continue;
    cur = name;
    try{ await GAMES[name](browser); }catch(e){ ng++; console.log("NG: [" + name + "] テストが 例外で 止まった: " + e.message.split("\n")[0]); }
  }
  await browser.close();
  console.log("\n" + (ng ? "NG " + ng + " 件 / " : "") + "OK（" + ok + " 項目）");
  process.exit(ng ? 1 : 0);
})();
