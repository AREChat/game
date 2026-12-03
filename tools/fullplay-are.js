// ARE QUEST（game/）の「通しプレイ」：タイトル → はじめから → 主人公（おまかせ）→ ラボ → 各時代 → ボス → エンディング まで
//   会話・選択・戦闘・ゲートは ゲーム本来の操作（ACT.*）で、マップは 歩いて（いちばん近い人・出入口・踏む場所へ）すすめる。
//   BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/fullplay-are.js [--fast] [--max=秒]
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
const MAXSEC = Number((process.argv.find((a) => a.startsWith("--max=")) || "--max=1500").slice(6));

const AUTOPLAY = String.raw`(function(){
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const st = {steps:0, talks:0, choices:0, battles:0, loses:0, maps:{}, eras:[], stuck:[], endAt:null, log:[]};
  let cnt = {}, fl = -1, lastEra = "", lastMove = null;
  const choiceUse = {};
  const fcount = () => Object.keys(G.S.f).length + (G.S.mem || []).filter(Boolean).length;
  function say(m){ st.log.push(m); if(st.log.length > 600) st.log.shift(); }
  function bfs(goals){
    const S = G.S, mp = curMap(), W = mp.rows[0].length, H = mp.rows.length;
    const key = (x, y) => x + "," + y, goalSet = new Set(goals.map((g) => key(g[0], g[1])));
    if(goalSet.has(key(S.x, S.y))) return {dist:0, dir:null, at:[S.x, S.y]};
    const seen = new Map(); seen.set(key(S.x, S.y), {d:0, first:null});
    const q = [[S.x, S.y]];
    for(let qi = 0; qi < q.length; qi++){
      const [x, y] = q[qi], cur = seen.get(key(x, y));
      for(const dn of ["up", "down", "left", "right"]){
        const d = DIRS[dn], nx = x + d[0], ny = y + d[1], k = key(nx, ny);
        if(nx < 0 || ny < 0 || nx >= W || ny >= H || seen.has(k)) continue;
        if(!walkable(nx, ny)) continue;
        const rec = {d:cur.d + 1, first:cur.first || dn}; seen.set(k, rec);
        if(goalSet.has(k)) return {dist:rec.d, dir:rec.first, at:[nx, ny]};
        q.push([nx, ny]);
      }
    }
    return null;
  }
  function targets(){
    const S = G.S, mp = curMap(), T = [];
    (mp.objs || []).forEach((o) => {
      if(o.k === "npc"){ if(objVisible(o)) T.push({k:"talk", x:o.x, y:o.y, id:"npc:" + o.id}); }
      else if(o.k === "step"){ if(RPG_EV[o.ev]) T.push({k:"step", x:o.x, y:o.y, id:"step:" + o.ev + "@" + o.x + "," + o.y}); }
      else if(o.k === "warp"){ if(!o.need || rpgCond(o.need)) T.push({k:"step", x:o.x, y:o.y, id:"warp:" + o.x + "," + o.y + ">" + o.to[0]}); }
      else if(o.k === "sign"){ T.push({k:"talk", x:o.x, y:o.y, id:"sign:" + o.x + "," + o.y}); }
      else if(o.k === "btn"){ if(!S.wh[o.id]) T.push({k:"step", x:o.x, y:o.y, id:"btn:" + o.id}); }
    });
    const tev = mp.tev || {};
    mp.rows.forEach((row, y) => { for(let x = 0; x < row.length; x++){ const ch = row[x], t = tev[ch]; if(!t || !RPG_EV[t[0]]) continue; if(t[0] === "gate_back") continue; T.push({k:(t[1] && walkable(x, y)) ? "step" : "talk", x, y, id:"tev:" + t[0] + "@" + x + "," + y}); } });
    return T;
  }
  function pickTarget(){
    const S = G.S, T = targets().filter((t) => (cnt[S.map + "|" + t.id] || 0) < 3);
    let best = null;
    for(const t of T){
      let goals;
      if(t.k === "step") goals = [[t.x, t.y]];
      else goals = [[t.x + 1, t.y], [t.x - 1, t.y], [t.x, t.y + 1], [t.x, t.y - 1]].filter((g) => walkable(g[0], g[1]) || (g[0] === S.x && g[1] === S.y));
      const r = bfs(goals); if(!r) continue;
      const score = (cnt[S.map + "|" + t.id] || 0) * 1000 + r.dist + (/^warp:/.test(t.id) ? 200 : 0);   // 出入口は あとまわし（先に 話す・調べる）
      if(!best || score < best.score) best = {t, r, score};
    }
    return best;
  }
  function nextEra(){
    const S = G.S; let e = eraList().find((x) => !S.f[x.done]);
    if(!e) e = null; return e;
  }
  async function mapStep(){
    const S = G.S;
    if(fcount() !== fl){ fl = fcount(); cnt = {}; }
    const pk = pickTarget();
    if(!pk){
      const e = nextEra();
      if(e && lastEra !== e.id + "@" + fcount()){ lastEra = e.id + "@" + fcount(); st.eras.push(e.id); say("ゲートで " + e.id + " へ"); ACT.era(e.id); await sleep(30); return true; }
      return false;
    }
    const {t, r} = pk; st.maps[S.map] = (st.maps[S.map] || 0) + 1;
    if(window.__trace){ st.log.push(S.map + " " + S.x + "," + S.y + " -> " + t.id + " d=" + r.dist + " c=" + (cnt[S.map + "|" + t.id] || 0)); if(st.log.length > 600) st.log.shift(); }
    if(r.dist === 0 && t.k === "step"){ cnt[S.map + "|" + t.id] = (cnt[S.map + "|" + t.id] || 0) + 1; moveOffAndOn(t); return true; }
    if(r.dist === 0 && t.k === "talk"){
      const dx = t.x - S.x, dy = t.y - S.y, dn = dx === 1 ? "right" : dx === -1 ? "left" : dy === 1 ? "down" : "up";
      S.dir = dn; cnt[S.map + "|" + t.id] = (cnt[S.map + "|" + t.id] || 0) + 1; st.talks++;
      const npc = npcAt(t.x, t.y); if(npc) talkTo(npc); else fieldAct();
      return true;
    }
    // 押しもどされた（さっきの一歩が 同じ場所に もどってきた）なら、その目的地の 回数を ふやす（ゲートの手前で ずっと 往復しないように）
    const sig = S.map + "@" + S.x + "," + S.y;
    if(lastMove && lastMove.sig === sig && lastMove.tid === t.id) cnt[S.map + "|" + t.id] = (cnt[S.map + "|" + t.id] || 0) + 1;
    lastMove = {sig, tid: t.id};
    const mk = S.map + "|" + t.id;      // 一歩あとで 別のマップに かわることが あるので、先に 名前を 控える
    S.px = S.x; S.py = S.y; moveStep(r.dir); st.steps++;
    if(t.k === "step" && r.dist === 1) cnt[mk] = (cnt[mk] || 0) + 1;   // 目の前の「踏む場所」へ 一歩（押しもどされても 1回と 数える）
    return true;
  }
  function moveOffAndOn(t){
    // すでに その マスに いるので、となりに 一歩 でて もどる（踏んだときの イベントを 起こす）
    for(const dn of ["up", "down", "left", "right"]){ const d = DIRS[dn]; if(walkable(G.S.x + d[0], G.S.y + d[1])){ moveStep(dn); const back = {up:"down", down:"up", left:"right", right:"left"}[dn]; if(G.mode === "map") moveStep(back); return; } }
  }
  async function loop(maxMs){
    const t0 = Date.now(); let idle = 0, lastSig = "";
    G.autoPref = true; G.S.cx.god = true; G.S.cx.onehit = true; G.set.speed = 2;
    while(Date.now() - t0 < maxMs){
      const m = G.mode;
      if(m === "end"){ st.endAt = Date.now() - t0; say("エンディング到達"); return "end"; }
      if(m === "talk"){ if(finishTyping()){} ACT.next(); }
      else if(m === "choice"){
        const ch = G.choices || [], k = ch.map((c) => c[0]).join("/");
        let bi = 0, bu = 1e9; ch.forEach((c, i) => { const u = choiceUse[k + "#" + i] || 0; if(u < bu){ bu = u; bi = i; } });
        choiceUse[k + "#" + bi] = (choiceUse[k + "#" + bi] || 0) + 1; st.choices++; ACT.choose(bi);
      }
      else if(m === "battle"){
        if(!G.auto){ G.autoPref = true; G.auto = true; scheduleAuto(); }
        if(!G.__bseen){ G.__bseen = true; st.battles++; }
        await sleep(40);
      }
      else if(m === "shop") ACT.shopclose();
      else if(m === "gate"){ ACT.gateclose(); }
      else if(m === "rename") ACT.renameok();
      else if(m === "menu") ACT.mclose();
      else if(m === "map"){
        G.__bseen = false;
        const ok = await mapStep();
        if(!ok){ st.stuck.push({map:G.S.map, f:fcount(), obj:(typeof tqObjective === "function" ? tqObjective() : "")}); return "stuck"; }
      }
      else if(m === "pack"){ st.packs = (st.packs || 0) + 1; ACT.pk("back"); }
      else if(m === "result"){ const b = [...document.querySelectorAll("button")].find((x) => /つぎ|もどる|とじる|OK/.test(x.textContent)) || document.querySelector("[data-a]"); if(b) b.click(); else await sleep(50); }
      else{
        // 想定外の画面：「もどる／とじる」を押す。なければ Escape、それも だめなら 先頭の ボタン
        const b = [...document.querySelectorAll("button")].find((x) => /^(もどる|とじる|閉じる|✕|×)/.test(x.textContent.trim()));
        if(b) b.click(); else { try{ handleKey("Escape", {preventDefault(){}}); }catch(e){} await sleep(50); }
        if(G.mode === m){ idle += 20; }
      }
      const sig = m + "|" + G.S.map + "|" + G.S.x + "," + G.S.y + "|" + fcount() + "|" + (G.say ? G.say.text : "");
      if(sig === lastSig){ idle++; if(idle > 400){ st.stuck.push({mode:m, map:G.S.map, say:G.say && G.say.text}); return "idle"; } } else { idle = 0; lastSig = sig; }
      if(m !== "battle") await sleep(0);
    }
    return "timeout";
  }
  window.__ap = {st, loop, sleep};
})()`;

(async () => {
  const br = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await br.newContext({viewport: {width: 1100, height: 760}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); localStorage.setItem("are_lang", "ja"); }catch(e){} });
  const p = await ctx.newPage(), errs = [];
  p.on("pageerror", (e) => errs.push("pageerror " + String(e).split("\n")[0]));
  p.on("console", (m) => { if(m.type() === "error" && !/Failed to load resource|favicon|net::ERR/.test(m.text())) errs.push("console " + m.text().slice(0, 140)); });
  p.on("dialog", (d) => d.dismiss().catch(() => {}));
  const t0 = Date.now();
  await p.goto(BASE + "/game/index.html", {waitUntil: "load", timeout: 60000}); await p.waitForTimeout(1500);
  await p.click("button.opt:has-text('はじめから')"); await p.waitForTimeout(500);
  await p.click("button:has-text('この枠ではじめる') >> nth=0"); await p.waitForTimeout(800);
  console.log("mode after slot:", await p.evaluate(() => G.mode));
  const q = await p.$("[data-a='pQuick']"); if(q){ await q.click(); await p.waitForTimeout(800); }
  console.log("mode after quick:", await p.evaluate(() => G.mode));
  if(process.env.TRACE) await p.evaluate("window.__trace=true");
  // 声（Kokoro）の 抜け調べ：ゲームが よもうとした せりふの うち、音声ファイルが 無かった ものを 集める
  await p.evaluate(() => { window.__vmiss = []; window.__vhit = 0; if(window.AREVoice){ AREVoice.onMiss = (x) => window.__vmiss.push(x); } });
  await p.evaluate(AUTOPLAY);
  let res = "", n = 0;
  while(Date.now() - t0 < MAXSEC * 1000){
    res = await p.evaluate((ms) => window.__ap.loop(ms), 60000);
    n++;
    const s = await p.evaluate(() => ({mode: G.mode, map: G.S.map, f: Object.keys(G.S.f).length, lv: G.S.lv, st: window.__ap.st}));
    console.log("t=" + Math.round((Date.now() - t0) / 1000) + "s", res, "mode=" + s.mode, "map=" + s.map, "flags=" + s.f, "Lv" + s.lv, "steps=" + s.st.steps, "talks=" + s.st.talks, "battles=" + s.st.battles, "eras=" + s.st.eras.join(">"));
    if(res !== "timeout") break;
  }
  const fin = await p.evaluate(() => ({mode: G.mode, obj: tqObjective(), flags: Object.keys(G.S.f), stuck: window.__ap.st.stuck.slice(-3), log: window.__ap.st.log.slice(-12), maps: window.__ap.st.maps}));
  console.log("RESULT", res, JSON.stringify(fin));
  try{ const v = await p.evaluate(() => ({hit: AREVoice.stats.hit, miss: AREVoice.stats.miss, m: (window.__vmiss || []).slice(0, 12), all: window.__vmiss || []})); if(process.env.VMISS) require('fs').writeFileSync(process.env.VMISS, JSON.stringify(v.all)); console.log("声：音声あり", v.hit, "／ 音声なし", v.miss, JSON.stringify(v.m)); }catch(_e){}
  await p.screenshot({path: "/tmp/fp/are-final.png"});
  console.log("エラー", errs.length, errs.slice(0, 5).join(" | "), "秒", Math.round((Date.now() - t0) / 1000));
  await br.close();
})();
