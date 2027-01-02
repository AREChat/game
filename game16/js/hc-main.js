// ===== ヒーローコレクションRPG：はじまり・しまの くらし =====
import {S, load, save, saveNow, resetAll, hero, stats, newHero, addHero, fromPool, bond, addBond, addNews, poolLeft, ngCheck, isKid} from "./hc-save.js";
import {PERS, CLASSES, FOODS, STAGES, NEWS, SONG_FX} from "./hc-data.js";
import {X, nm, esc, fmt} from "./hc-text.js";
import {createWorld, setEmo} from "./hc-3d.js";
import * as A from "./hc-audio.js";
import * as R from "./hc-rpg.js";
import * as U from "./hc-ui.js";
import {today, ymd, periodOf, noticesFor, isBirthday} from "./hc-season.js";

const $ = (id) => document.getElementById(id);
const L = window.HC_LINES;
// 画面の 下半分が パネルの とき、せっていの ボタンは 右上の 空き（r3）にも にげられる ように（入力らんに かぶせない）
window.AREFloatSlots = Object.assign({}, window.AREFloatSlots, {areGear: ["bl", "br", "tl", "bc", "tr", "lm", "rm", "tc", "b2", "t2", "bh", "r3"]});
load(); A.init();
try{ const l = localStorage.getItem("are_lang"); const i = ["ja", "en", "zh", "ko"].indexOf(l); if(i >= 0 && !localStorage.getItem("g16_lang_set")) S.lang = i; }catch(_e){}
let W = null;
try{ W = createWorld($("cv")); }catch(err){ document.body.classList.add("nogl"); $("title").insertAdjacentHTML("beforeend", "<p class='warn'>WebGL が つかえません。 / WebGL is not available.</p>"); }
if(W){ R.bindWorld(W); U.ui.W = W; W.setSeason(periodOf(today())); }
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---------- ことば（がめんの かたい ぶぶん）----------
function paintStatic(){
  document.documentElement.lang = ["ja", "en", "zh", "ko"][S.lang];
  $("exitBtn").textContent = "← " + X("もどる", "Back", "返回", "返回"); $("lgBtn").textContent = ["日本語", "English", "中文", "한국어"][S.lang];
  $("tTitle1").textContent = X("ヒーロー", "Hero", "英雄", "히어로"); $("tTitle2").textContent = X("コレクション RPG", "Collection RPG", "收藏 RPG", "컬렉션 RPG");
  $("tSub").textContent = X("ヒーローを つくって、あつめて、そだてて、いっしょに ぼうけん！", "Create, collect and raise heroes — then go on an adventure together!", "创造、收集、培养英雄，一起去冒险！", "히어로를 만들고 모으고 키우며 함께 모험해요!");
  $("bStart").textContent = S.heroes.length ? "▶ " + X("つづきから", "Continue", "继续", "이어하기") : "▶ " + X("はじめる", "Start", "开始", "시작");
  $("bHelpT").textContent = "❓ " + X("あそびかた", "How to play", "玩法", "게임 방법"); $("bSetT").textContent = "⚙️ " + X("せってい", "Settings", "设置", "설정");
  $("bNoticeT").textContent = "📢 " + X("おしらせ", "News", "通知", "알림");
  $("tNote").textContent = X("絵と 名前は ARE の オリジナル。 こえは Kokoro（AI音声）。 わるい ことばは つかえません。", "Art and names are original to ARE. Voices by Kokoro (AI). Bad words are blocked.", "全部为ARE原创。声音由Kokoro（AI）制作。不当用语无法使用。", "모두 ARE 오리지널. 목소리는 Kokoro(AI). 나쁜 말은 쓸 수 없어요.");
  const nav = [["navHeroes", "🧑‍🤝‍🧑", X("ヒーロー", "Heroes", "英雄", "히어로")], ["navAdv", "⚔️", X("ぼうけん", "Adventure", "冒险", "모험")], ["navShop", "🛒", X("おみせ", "Shop", "商店", "상점")], ["navDex", "📖", X("ずかん", "Dex", "图鉴", "도감")], ["navNews", "📰", X("ニュース", "News", "新闻", "뉴스")], ["navMake", "✨", X("つくる", "Create", "创建", "만들기")]];
  nav.forEach(([id, e, t]) => { $(id).innerHTML = "<i>" + e + "</i><span>" + t + "</span>"; });
  paintTop();
}
function paintTop(){ S.day = 1 + Math.floor(S.playSec / 600); $("hGold").textContent = "💴 " + S.gold + "円"; $("hDay").textContent = "📅 " + S.day; $("hCount").textContent = "🧑 " + S.heroes.length + "/30"; }

// ---------- ふきだし ----------
const bubbles = new Map();
function bubble(id, text, ms, cls){
  const n = W && W.heroes.get(id); if(!n || !n.visible) return;
  let o = bubbles.get(id); if(!o){ o = {el: document.createElement("div"), until: 0}; $("bubbles").appendChild(o.el); bubbles.set(id, o); }
  o.el.className = "bubble " + (cls || ""); o.el.textContent = text; o.until = performance.now() + (ms || 2600);
}
function tickBubbles(){
  const now = performance.now();
  bubbles.forEach((o, id) => { const n = W.heroes.get(id); if(!n || !n.visible || now > o.until){ o.el.remove(); bubbles.delete(id); return; } const p = W.screenPos(n, 2.35 * (n.userData.sc || 1)); o.el.style.display = p.ok ? "" : "none"; o.el.style.transform = "translate(" + Math.round(p.x) + "px," + Math.round(p.y) + "px) translate(-50%,-100%)"; });
}
function say(h, cat, bubbleText, ms){
  const t = A.sayCat(h, cat); bubble(h.id, bubbleText || t, ms); W && W.talk(h.id, 2); return t;
}
function speakCatch(h){ const t = A.sayCatch(h); if(t) bubble(h.id, t, 2800); W && W.talk(h.id, 2); }

// ---------- しまの ようす ----------
function syncIsland(){
  if(!W) return;
  const want = new Set(S.island);
  W.heroes.forEach((n, id) => { if(id === "__maker") return; if(n.userData.home === "island" && !want.has(id)) W.removeHero(id); });
  S.island.forEach((id) => { const h = hero(id); if(h && !W.heroes.has(id)) W.addHero(h, "island"); });
  W.setHouses(S.island.length);
}
let simT = 0, nextTalk = 4, nextPair = 16, hungerSeen = {}, lastTalkAt = {};
function sim(dt){
  tickBubbles(); if(!W || W.mode !== "island" || U.isPanelOpen() || document.body.dataset.scr !== "island") return;
  S.playSec += dt; simT += dt;
  const hs = S.island.map(hero).filter(Boolean);
  hs.forEach((h) => { h.hunger = Math.max(0, h.hunger - dt * .12); const s = stats(h); if(h.hp < s.hp) h.hp = Math.min(s.hp, h.hp + dt * s.hp * .004); if(h.sp < s.sp) h.sp = Math.min(s.sp, h.sp + dt * .15); if(h.hunger < 22 && !hungerSeen[h.id]){ hungerSeen[h.id] = 1; say(h, "hungry", "🍙 " + L.SAY.hungry[0], 3200); addNews(fmt(nm(NEWS.hungry), {a: h.name})); } if(h.hunger > 40) hungerSeen[h.id] = 0; });
  if(simT > nextTalk && hs.length){ nextTalk = simT + 7 + Math.random() * 7; const h = pick(hs); const r = Math.random();
    if(r < .5) speakCatch(h); else say(h, pick(["greet", "happy", "laugh", "wow", "sleepy", "eat"].filter((c) => c !== "eat" || h.hunger < 60)), null, 2600); W.hop(h.id); }
  if(simT > nextPair && hs.length >= 2){ nextPair = simT + 22 + Math.random() * 14; pairEvent(hs); }
  if(Math.floor(S.playSec) % 10 === 0) paintTop();
}
async function pairEvent(hs){
  const a = pick(hs); let b2 = pick(hs.filter((x) => x.id !== a.id)); const na = W.heroes.get(a.id), nb = W.heroes.get(b2.id); if(!na || !nb) return;
  W.walkTo(a.id, nb.position.x + 1.3, nb.position.z); W.faceTo(b2.id, na.position.x, na.position.z); nb.userData.ai.talk = 0.01; nb.userData.ai.moving = false; nb.userData.ai.wait = 8;
  await W.wait(4.5); if(W.mode !== "island") return;
  W.faceTo(a.id, nb.position.x, nb.position.z);
  const bd = bond(a.id, b2.id), r = Math.random(), P = (h) => PERS[h.pers].id;
  let kind = "friend";
  if(bd >= 75 && r < .35) kind = "gift"; else if(bd < 35 && r < .45) kind = "fight"; else if(bd < 55 && r < .25 && S.news[0] && S.news[0].t.includes("…")) kind = "makeup";
  else if(r < .25) kind = "joke"; else if(r < .35) kind = "sing";
  const nws = NEWS[kind]; if(!nws) return;
  if(kind === "fight"){ addBond(a.id, b2.id, -7); setEmo(na, "a"); setEmo(nb, "a"); say(a, "angry"); await W.wait(2); say(b2, "sorry"); setEmo(na, "n"); setEmo(nb, "n"); }
  else if(kind === "makeup"){ addBond(a.id, b2.id, 12); say(a, "sorry"); await W.wait(1.8); say(b2, "makeup"); W.hop(a.id); W.hop(b2.id); }
  else if(kind === "gift"){ addBond(a.id, b2.id, 4); say(a, "gift", "🎁"); await W.wait(1.8); say(b2, "gift"); W.hop(b2.id); }
  else if(kind === "joke"){ addBond(a.id, b2.id, 4); say(a, "laugh"); await W.wait(1.6); say(b2, "laugh"); W.hop(a.id); W.hop(b2.id); }
  else if(kind === "sing"){ addBond(a.id, b2.id, 3); bubble(a.id, "♪ " + nm(SONG_FX[a.song].n), 4000); A.sing(a, a.song, {lines: 1, onLine: (i, t) => bubble(a.id, "♪ " + t, 3600)}); W.talk(a.id, 4); W.hop(a.id); }
  else { addBond(a.id, b2.id, 9); say(a, "friend"); await W.wait(1.8); say(b2, "happy"); W.hop(a.id); W.hop(b2.id); }
  addNews(fmt(nm(nws), {a: a.name, b: b2.name})); if(kind !== "sing") toast2(fmt(nm(nws), {a: a.name, b: b2.name}));
  save();
}
const toast2 = (t) => U.toast("📰 " + t, 3200);

// ---------- がめんの きりかえ ----------
function setScr(name){ document.body.dataset.scr = name; $("hud").hidden = name !== "island"; $("btl").hidden = name !== "battle"; $("title").hidden = name !== "title"; }
function enterIsland(){
  if(!W) return; U.closePanel(); setScr("island"); W.setMode("island"); syncIsland(); A.bgm("island"); paintTop(); paintStatic(); W.focus(null);
  const d = new Date().toDateString(); try{ if(localStorage.getItem("g16_daily") !== d){ localStorage.setItem("g16_daily", d); if(S.heroes.length){ S.gold += 30; U.toast("🎁 " + X("きょうの ボーナス +30円", "Daily bonus +30 yen", "今日奖励 +30日元", "오늘의 보너스 +30엔")); A.sfx("coin"); paintTop(); save(); } } }catch(_e){}
  setTimeout(() => showNotices(true), 250);
}

// ---------- 行事の おしらせ（クリスマス・年末年始・大みそか・元日・たんじょうび）----------
function showNotices(auto){
  const scr = document.body.dataset.scr; if(scr !== "title" && scr !== "island") return;
  if(auto && (U.isPanelOpen() || S.noticeDay === ymd(today()))) return;
  const list = noticesFor(S, S.heroes, today());
  if(auto && !list.length) return;
  S.gifts = S.gifts || {}; let got = false;
  list.forEach((n) => {
    const g = n.gift; if(!g || S.gifts[g.key]) return; S.gifts[g.key] = 1; got = true;
    const parts = []; if(g.coins){ S.gold += g.coins; parts.push("💴+" + g.coins + "円"); }
    if(g.food){ const f = FOODS.find((x) => x.id === g.food); if(f){ S.foods[f.id] = (S.foods[f.id] || 0) + 1; parts.push(f.e + nm(f.n) + " ×1"); } }
    n.got = X("プレゼント：", "Gift: ", "礼物：", "선물: ") + parts.join(" ");
  });
  if(list.length && S.noticeDay !== ymd(today())){ S.noticeDay = ymd(today()); list.forEach((n) => addNews("📢 " + n.title)); }
  save(); paintTop(); U.openNotice(list, auto); if(got) A.sfx("join");
}
// 日付が かわったら 景色と 曲を かえる（あそんだまま 年を こしても OK）。おしらせは 出せる 画面に なったら 出す
let dayNow = ymd(today());
setInterval(() => {
  const d = ymd(today());
  if(d !== dayNow){ dayNow = d; if(W) W.setSeason(periodOf(today())); A.refreshBgm(); }
  showNotices(true);
}, 15000);
function startGame(){
  if(!W){ U.toast(X("この 端末では 3D 表示が 使えません。", "3D is not available on this device.", "此设备无法显示3D。", "이 기기에서는 3D를 표시할 수 없어요.")); return; }   // WebGL が ない ときは タイトルに のこる（まっさらな 画面で 止まらない）
  A.unlock(); A.sfx("ok");
  if(!S.heroes.length){ setScr("maker"); $("title").hidden = true; startMakerFlow(null); }
  else enterIsland();
}
function startMakerFlow(editId){
  if(!W) return; setScr("maker"); $("hud").hidden = true; W.setMode("maker"); A.bgm("maker");
  U.startMaker(editId, (h) => { enterIsland(); if(h) setTimeout(() => { speakCatch(h); W.hop(h.id); }, 500); });
}
U.ui.actions.makerPreview = () => {
  if(!W) return; W.removeHero("__maker"); const mh = U.mk.h; const n = W.addHero({id: "__maker", look: JSON.parse(JSON.stringify(mh.look))}, "maker");
  n.userData.ai.moving = false; n.userData.ai.wait = 999; n.position.set(0, 0, 0); n.visible = W.mode === "maker"; n.rotation.y = .3; n.userData.keepEmo = "n";
};
function finishMaker(){
  const msg = U.validateMaker(); if(msg){ A.sfx("no"); U.paintMaker(msg); return; }
  const m = U.mk.h; let h;
  if(U.mk.editId){ h = hero(U.mk.editId); Object.assign(h, {birth: m.birth || "", name: m.name, yomi: m.yomi, sex: m.sex, voice: m.voice, look: m.look, pers: m.pers, cls: m.cls, catch: m.catch, catchFree: m.catchFree, catchYomi: m.catchYomi || "", song: m.song}); const s = stats(h); h.hp = Math.min(h.hp, s.hp); h.sp = Math.min(h.sp, s.sp); if(W) W.rebuildHero(h); }
  else {
    h = addHero(newHero(m)); W && W.removeHero("__maker");
    if(!S.party.length) S.party.push(h.id);
    if(S.heroes.length === 1){ [[12, "healer"], [24], [1, "guard"]].forEach((q) => { const p = fromPool(q[0], q[1]); addHero(p); }); S.heroes.slice(1, 4).forEach((x) => { if(S.party.length < 4) S.party.push(x.id); }); }
    addNews(fmt(X("{a}が しまに やってきた！", "{a} arrived on the island!", "{a}来到了岛上！", "{a}이(가) 섬에 왔어요!"), {a: h.name}));
  }
  W && W.removeHero("__maker"); A.sfx("join"); if(isBirthday(m.birth, today())) S.noticeDay = ""; save(); U.closePanel(); U.mk.onDone && U.mk.onDone(h);
  if(S.tut < 1){ S.tut = 1; const tip = () => { if(U.isPanelOpen()){ setTimeout(tip, 700); return; } U.toast(X("ヒーローを タップして みよう！ ぼうけんも できるよ", "Tap a hero! You can also go on adventures.", "点一下英雄吧！也可以去冒险", "히어로를 탭해 보세요! 모험도 떠날 수 있어요"), 4200, true); }; setTimeout(tip, 1200); }
}

// ---------- ぼうけん ----------
async function goAdventure(i){
  const pt = S.party.map(hero).filter(Boolean); if(!pt.length){ U.toast(X("パーティが いないよ", "No party!", "没有队伍！", "파티가 없어요!")); return; }
  U.closePanel(); U.hideTip(); setScr("battle"); A.sfx("ok");
  const res = await R.runStage(i, S.party.slice(0, 4), $("btl"));
  setScr("island"); W.setMode("island"); syncIsland(); A.bgm("island"); W.focus(null); paintTop();
  showResult(res, i);
}
function showResult(res, i){
  const st = STAGES[i]; let recruitH = null;
  if(res.recruit !== false && res.recruit !== undefined){ recruitH = fromPool(res.recruit); { const top = Math.max.apply(null, S.heroes.map((x) => x.lv)); if(recruitH.lv < top - 2){ recruitH.lv = Math.max(1, top - 2); const st2 = stats(recruitH); recruitH.hp = st2.hp; recruitH.sp = st2.sp; recruitH.xp = 0; } } addHero(recruitH); if(S.party.length < 4) S.party.push(recruitH.id); W.setHouses(S.island.length); syncIsland(); }
  const lines = [];
  lines.push("<div class='big'>" + (res.win ? "🎉 " + X("しょうり！", "Victory!", "胜利！", "승리!") : res.flee ? "🏃 " + X("にげきった", "Escaped", "逃脱了", "도망쳤다") : "😢 " + X("まけちゃった…", "Defeated…", "败北…", "패배…")) + "</div>");
  lines.push("<div class='meta'>" + esc(nm(st.n)) + "</div>");
  lines.push("<div>💴 +" + res.gold + "円　EXP +" + res.exp + "</div>");
  res.levels.forEach((l) => lines.push("<div class='lvup'>⬆️ " + esc(l.h.name) + " → Lv" + l.lv + "</div>"));
  if(recruitH){ lines.push("<div class='recruit'>🆕 " + fmt(X("{n}が なかまに なった！", "{n} joined you!", "{n}成为了伙伴！", "{n}이(가) 동료가 되었어요!"), {n: "<b>" + esc(recruitH.name) + "</b>"}) + " (" + nm(CLASSES[recruitH.cls].n) + ")</div>"); }
  U.openPanel(lines.join("") + '<div class="btnrow"><button type="button" class="btn" data-act="close">OK</button></div>');
  if(res.levels.length) A.sfx("level");
  if(recruitH){ A.sfx("join"); setTimeout(() => { A.sayCat(recruitH, "join", 0); }, 600); addNews(fmt(X("{n}が なかまに なった！", "{n} joined!", "{n}成为伙伴！", "{n}加入了！"), {n: recruitH.name})); }
  paintTop(); save();
}

// ---------- ボタンの うごき ----------
function feedPanel(id){
  const h = hero(id); const have = FOODS.filter((f) => S.foods[f.id] > 0);
  if(!have.length){ U.toast(X("たべものが ないよ。おみせで かおう！", "No food. Buy some at the shop!", "没有食物，去商店买吧！", "음식이 없어요. 상점에서 사세요!")); setTimeout(U.openShop, 400); return; }
  U.openPanel('<div class="hc-head"><b class="ttl">🍙 ' + esc(h.name) + "</b><button type='button' class='btn sub' data-act='card' data-id='" + id + "'>←</button></div><div class='list'>" + have.map((f) => '<div class="row2"><span class="fe">' + f.e + "</span><span class='rn'><b>" + nm(f.n) + "</b> ×" + S.foods[f.id] + (h.fav === f.id ? " ♥" : "") + "</span><button type='button' class='btn' data-act='eat' data-id='" + id + "' data-f='" + f.id + "'>" + X("あげる", "Give", "给予", "주기") + "</button></div>").join("") + "</div>");
}
const ACT = {
  close(){ U.closePanel(); if(W && W.mode === "island") W.focus(null); },
  card(e, d){ U.openHeroCard(d.id); },
  talk(e, d){ const h = hero(d.id); if(!h) return; const key = d.id; const now = performance.now(); if(!lastTalkAt[key] || now - lastTalkAt[key] > 15000){ h.love = Math.min(100, h.love + 1); lastTalkAt[key] = now; } S.stats.talks++; setEmo(W.heroes.get(h.id), "h"); setTimeout(() => W.heroes.get(h.id) && setEmo(W.heroes.get(h.id), "n"), 1500);
    const r = Math.random(); if(h.hunger < 25) say(h, "hungry"); else if(r < .45) speakCatch(h); else say(h, pick(["happy", "greet", "laugh", "friend", "wow"]));
    if(Math.random() < .12){ S.gold += 10; setTimeout(() => { U.toast("💴 " + X("お金を みつけたよ！ +10円", "Found money! +10 yen", "找到了钱！+10日元", "돈을 찾았어요! +10엔")); A.sfx("coin"); paintTop(); }, 900); } W.hop(h.id); save(); U.openHeroCard(d.id); },
  feed(e, d){ feedPanel(d.id); },
  eat(e, d){ const h = hero(d.id), f = FOODS.find((x) => x.id === d.f); if(!h || !f || !S.foods[f.id]) return; S.foods[f.id]--; const s = stats(h); h.hp = Math.min(s.hp, h.hp + s.hp * f.heal); h.hunger = Math.min(100, h.hunger + 35 + f.heal * 40); h.love = Math.min(100, h.love + f.love + (h.fav === f.id ? 6 : 0)); A.sfx("heal"); const n = W.heroes.get(h.id); if(n) setEmo(n, "h"); say(h, "eat"); setTimeout(() => { say(h, h.fav === f.id ? "happy" : "gift"); }, 1800); W.hop(h.id); save(); U.openHeroCard(d.id); U.toast((h.fav === f.id ? "♥ " : "") + f.e + " " + h.name + " " + X("おいしそう！", "yum!", "好吃！", "맛있어!")); },
  sing(e, d){ const h = hero(d.id); if(!h) return; U.closePanel(); W.focus(h.id); const n = W.heroes.get(h.id); if(n){ setEmo(n, "h"); } W.talk(h.id, 14); A.stopVoice(); bubble(h.id, "♪ " + nm(SONG_FX[h.song].n), 3000); A.sing(h, h.song, {onLine: (i, t) => { bubble(h.id, "♪ " + t, 4500, "song"); W.hop(h.id); }, onEnd: () => { if(n) setEmo(n, "n"); h.love = Math.min(100, h.love + 3); S.gold += 8; S.stats.songs++; paintTop(); U.toast("🎤 " + h.name + " ♪ +💴8円"); W.focus(null); save(); }}); },
  party(e, d){ const i = S.party.indexOf(d.id); if(i >= 0) S.party.splice(i, 1); else if(S.party.length >= 4){ U.toast(X("パーティは 4にんまで", "Up to 4 in a party", "队伍最多4人", "파티는 최대 4명")); A.sfx("no"); return; } else { S.party.push(d.id); A.sfx("ok"); } save(); U.openHeroCard(d.id); },
  island(e, d){ const i = S.island.indexOf(d.id); if(i >= 0){ S.island.splice(i, 1); } else if(S.island.length >= 12){ U.toast(X("しまには 12にんまで", "Max 12 on the island", "岛上最多12人", "섬에는 최대 12명")); return; } else S.island.push(d.id); syncIsland(); save(); U.openHeroCard(d.id); },
  edit(e, d){ startMakerFlow(d.id); },
  make(){ if(S.heroes.length >= 30){ U.toast(X("ヒーローは 30にんまで", "Up to 30 heroes", "最多30位英雄", "히어로는 최대 30명")); return; } startMakerFlow(null); },
  mk(e, d){
    U.readMakerInputs(); const h = U.mk.h, L2 = h.look;
    if(["hair", "eyes", "clothT", "acc", "hairC", "skin", "cloth"].includes(d.k)) L2[d.k] = +d.v;
    else if(d.k === "age") L2.age = d.v;
    else if(d.k === "pers") h.pers = +d.v;
    else if(d.k === "catch"){ h.catch = +d.v; h.catchFree = ""; h.catchYomi = ""; }
    else if(d.k === "catchfree"){ const v = U._catchInput || ""; const c = document.getElementById("mkCatch"); const val = c ? c.value : v; const ok = ngCheck(val, {kid: isKid(h)}); if(!val || !ok.ok){ U.paintMaker(ok.why === "kid" ? X("こどもや 赤ちゃんの キャラには、下ネタは つかえないよ", "Child and baby characters can’t use dirty words.", "儿童和婴儿角色不能使用下流话", "어린이·아기 캐릭터는 야한 말을 쓸 수 없어요") : X("その くちぐせは つかえません", "That catchphrase can’t be used.", "这个口头禅不能使用", "그 말버릇은 쓸 수 없어요")); A.sfx("no"); return; } h.catch = -1; h.catchFree = val.slice(0, 14); h.catchYomi = (U.mk._catchYomi || "").trim().slice(0, 20); }
    else h[d.k] = d.v;
    A.sfx("tap"); U.ui.actions.makerPreview(); U.paintMaker();
    if(d.k === "voice") A.say(h, L.SAY.greet[0]);
  },
  mkrand(){ U.readMakerInputs(); const h = U.mk.h, r = (n) => Math.floor(Math.random() * n); Object.assign(h.look, {hair: r(8), hairC: r(10), skin: r(6), cloth: r(10), clothT: r(5), eyes: r(5), acc: r(3) ? 0 : 1 + r(6)}); h.pers = r(6); h.catch = r(24); h.song = "s" + (1 + r(4)); A.sfx("pop"); U.ui.actions.makerPreview(); U.paintMaker(); },
  mkcancel(){ if(!S.heroes.length){ U.toast(X("さいしょの ヒーローを つくろう！", "Let’s make your first hero!", "先创建第一位英雄吧！", "첫 히어로를 만들어요!")); return; } W && W.removeHero("__maker"); enterIsland(); },
  mkvoice(){ U.readMakerInputs(); A.say(U.mk.h, pick(L.SAY.greet)); },
  mkcatch(){ U.readMakerInputs(); const h = U.mk.h; if(h.catch < 0){ const c = document.getElementById("mkCatch"); const r = c && ngCheck(c.value, {kid: isKid(h)}); if(c && !r.ok){ A.sfx("no"); return; } if(c) h.catchFree = c.value.slice(0, 14); h.catchYomi = (U.mk._catchYomi || "").trim().slice(0, 20);
      if(h.catchFree && !A.catchKana(h)){ U.toast(X("よみがなを ひらがなで いれると、声で 言うよ", "Add a kana reading to hear it.", "填入假名读音后就会说出声", "가나 읽기를 넣으면 소리로 말해요")); const y = document.getElementById("mkCatchYomi"); if(y) y.focus(); return; } } A.sayCatch(h); },
  mksong(){ U.readMakerInputs(); A.stopVoice(); A.sing(U.mk.h, U.mk.h.song, {lines: 1}); },
  mkdone(){ finishMaker(); },
  go(e, d){ goAdventure(+d.i); },
  buy(e, d){ const f = FOODS.find((x) => x.id === d.id); if(!f) return; if(S.gold < f.price){ U.toast(X("円が たりない", "Not enough yen", "日元不足", "엔이 부족해요")); A.sfx("no"); return; } S.gold -= f.price; S.foods[f.id] = (S.foods[f.id] || 0) + 1; A.sfx("coin"); save(); paintTop(); U.openShop(); },
  lang(e, d){ S.lang = +d.i; try{ localStorage.setItem("g16_lang_set", "1"); localStorage.setItem("are_lang", ["ja", "en", "zh", "ko"][S.lang]); }catch(_e){} paintStatic(); U.openSettings(); save(); },
  voiceT(){ S.voiceOn = !S.voiceOn; A.stopVoice(); U.openSettings(); save(); },
  help(){ U.openHelp(); },
  reset(){ if(confirm(X("ほんとうに ぜんぶ けして さいしょから やりなおしますか？", "Delete everything and start over?", "确定要删除全部并重新开始吗？", "정말 모두 지우고 처음부터 다시 할까요?"))) resetAll(); }
};
document.addEventListener("click", (ev) => {
  const t = ev.target.closest("[data-act]"); if(!t) return; A.unlock();
  const act = t.dataset.act; if(ACT[act]){ A.sfx(act === "close" ? "tap" : act === "mk" ? "" : "tap"); ACT[act](ev, t.dataset); }
});
// タイトルでは、はじめて さわった ときに 曲が はじまる（スマホは「ゆびを はなした」ときから 音が 出せる）
const TOUCHES = ["pointerup", "touchend", "click", "keydown"];
function firstTouch(ev){
  A.unlock();
  const t = ev.target && ev.target.closest ? ev.target.closest("#bStart") : null;   // 「はじめる」は すぐ しまの 曲に なる
  if(!t && document.body.dataset.scr === "title") A.bgm("title");
  if(A.isReady()) TOUCHES.forEach((k) => document.removeEventListener(k, firstTouch, true));
}
TOUCHES.forEach((k) => document.addEventListener(k, firstTouch, true));
// あなたの 生年月日（せってい）
document.addEventListener("change", (ev) => {
  const el = ev.target.closest && ev.target.closest('select[data-birth="me"]'); if(!el) return;
  U.ui.birthDraft = U.ui.birthDraft || U.birthParts(S.birth); U.ui.birthDraft[el.dataset.part] = el.value;
  const v = U.birthFrom(U.ui.birthDraft), msg = document.getElementById("birthMsg"); if(!msg) return;
  if(v === null){ const p = U.ui.birthDraft; msg.textContent = (p.y && p.m && p.d) ? U.birthNg() : X("年・月・日を ぜんぶ えらんでね", "Choose year, month and day.", "请选择年、月、日", "연·월·일을 모두 골라 주세요"); return; }
  S.birth = v; save(); msg.textContent = v ? "✅ " + X("とうろく しました！", "Saved!", "已登记！", "등록했어요!") : X("とうろくを 消しました", "Removed.", "已删除", "삭제했어요");
  if(v){ A.sfx("ok"); if(isBirthday(v, today())) S.noticeDay = ""; }   // きょうが たんじょうびなら おいわいを 出す
});
document.addEventListener("input", (ev) => { const r = ev.target.closest("[data-vol]"); if(r){ S.vol[r.dataset.vol] = +r.value; A.applyVol(); save(); } });
R.handleClick && document.addEventListener("click", R.handleClick);
$("bStart").onclick = startGame; $("bHelpT").onclick = () => U.openHelp(); $("bSetT").onclick = () => { U.ui.birthDraft = null; U.openSettings(); };
$("bNoticeT").onclick = () => { A.unlock(); showNotices(false); }; $("hNotice").onclick = () => { A.unlock(); showNotices(false); };
$("lgBtn").onclick = () => { S.lang = (S.lang + 1) % 4; try{ localStorage.setItem("g16_lang_set", "1"); localStorage.setItem("are_lang", ["ja", "en", "zh", "ko"][S.lang]); }catch(_e){} paintStatic(); save(); };
$("exitBtn").onclick = () => { if(U.isPanelOpen()){ ACT.close(); return; } if(document.body.dataset.scr === "island"){ saveNow(); A.bgm("title"); setScr("title"); paintStatic(); W && W.setMode("island"); return; } if(document.body.dataset.scr === "maker"){ ACT.mkcancel(); return; }
  try{ const bk = new URLSearchParams(location.search).get("back"); if(bk && /^https:\/\/arechat\.github\.io\//.test(bk)){ location.href = bk; return; } }catch(_e){} location.href = "../index.html"; };
$("navHeroes").onclick = () => { A.unlock(); U.openHeroList(); }; $("navAdv").onclick = () => { A.unlock(); U.openAdventure(); }; $("navShop").onclick = () => { A.unlock(); U.openShop(); };
$("navDex").onclick = () => { A.unlock(); U.openDex(); }; $("navNews").onclick = () => { A.unlock(); U.openNews(); }; $("navMake").onclick = () => { A.unlock(); ACT.make(); };
$("hSet").onclick = () => { A.unlock(); U.ui.birthDraft = null; U.openSettings(); };
if(W){
  W.onTap = (x, y) => { if(document.body.dataset.scr !== "island" || U.isPanelOpen()) return; A.unlock(); const id = W.pick(x, y); if(id){ const h = hero(id); W.focus(id); W.hop(id); U.openHeroCard(id); if(h) say(h, pick(["greet", "happy", "wow"])); } else W.focus(null); };
  W.onTick = sim;
  window.addEventListener("g16-gold", paintTop);   // チャットで 円を移した（hc-save.js）
  window.addEventListener("pagehide", saveNow); document.addEventListener("visibilitychange", () => { if(document.hidden){ saveNow(); A.stopVoice(); } });
  window.__hc = {S, W, ACT, U, R, A, enterIsland, startGame, hero, showNotices};
}
setScr("title"); paintStatic();
setTimeout(() => showNotices(true), 700);   // 行事の日は さいしょに おしらせ
document.querySelectorAll("[data-pad-first]").forEach(() => {});
