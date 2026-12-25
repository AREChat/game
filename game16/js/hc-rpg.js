// ===== ヒーローコレクションRPG：バトル（ターン制）=====
import {S, hero, stats, gainXp, save, addBond, bond, poolLeft, addNews} from "./hc-save.js";
import {CLASSES, SKILLS, SONG_FX, ENEMIES, STAGES, FOODS, EXP_MUL} from "./hc-data.js";
import {X, nm, esc, fmt} from "./hc-text.js";
import * as A from "./hc-audio.js";
import {setEmo, T} from "./hc-3d.js";

let W = null, root = null;
export function bindWorld(w){ W = w; }
const rnd = (n) => Math.floor(Math.random() * n);
const sleep = (s) => W.wait(s);
const pick = (a) => a[rnd(a.length)];
let auto = false;
export const isAuto = () => auto;

function mkAlly(h, node){ const s = stats(h); return {h, node, hp: Math.max(1, Math.min(h.hp || s.hp, s.hp)), mhp: s.hp, sp: Math.min(h.sp || s.sp, s.sp), msp: s.sp, st: s, buff: {atk: 0, def: 0, regen: 0}, ko: false, guard: false, ally: true};
}
function mkFoe(d, node){ const id = d.id; return {id, d, node, hp: d.hp, mhp: d.hp, st: {atk: d.atk, def: d.def, spd: d.spd, mag: d.atk}, stun: 0, ko: false, buff: {atk: 0, def: 0, regen: 0}, ally: false}; }
const nameOf = (u) => u.ally ? u.h.name : nm(u.d.n);

// ---------- HUD ----------
function hud(){
  root.innerHTML = '<div class="b-top"><span id="bStage"></span><span id="bWave"></span><button type="button" id="bAuto" class="b-mini"></button></div><div id="bLog" class="b-log"></div><div id="bFoes"></div><div id="bCmd" class="b-cmd"></div><div id="bParty" class="b-party"></div><div id="bFloat"></div>';
}
function floatText(u, txt, cls){
  const sp = W.screenPos(u.node, u.ally ? 2.2 * (u.node.userData.sc || 1) : (u.node.userData.top || 2) + .3); if(!sp.ok) return;
  const el = document.createElement("div"); el.className = "b-fl " + (cls || ""); el.textContent = txt; el.style.left = sp.x + "px"; el.style.top = sp.y + "px"; document.getElementById("bFloat").appendChild(el); setTimeout(() => el.remove(), 1100);
}
let log = (t) => { const e = document.getElementById("bLog"); if(e) e.textContent = t; };
function paint(B){
  const pe = document.getElementById("bParty"); if(!pe) return;
  pe.innerHTML = B.party.map((a, i) => '<div class="b-card' + (a.ko ? " ko" : "") + (B.cur === i ? " cur" : "") + '"><b>' + CLASSES[a.h.cls].icon + " " + esc(a.h.name) + ' <small>Lv' + a.h.lv + '</small></b><div class="b-bar hp"><i style="width:' + Math.max(0, a.hp / a.mhp * 100) + '%"></i></div><small>HP ' + Math.max(0, Math.ceil(a.hp)) + "/" + a.mhp + ' ・ SP ' + Math.ceil(a.sp) + (a.buff.atk > 0 ? " ⚔️" : "") + (a.buff.def > 0 ? " 🛡️" : "") + (a.buff.regen > 0 ? " 💗" : "") + '</small></div>').join("");
  const fe = document.getElementById("bFoes"); if(!fe) return;
  fe.innerHTML = B.foes.map((f, i) => { const sp = W.screenPos(f.node, (f.node.userData.top || 2) + .1); return f.ko ? "" : '<div class="b-foe" style="left:' + sp.x + "px;top:" + sp.y + 'px"><span>' + esc(nm(f.d.n)) + (f.stun > 0 ? " 💤" : "") + '</span><div class="b-bar foe"><i style="width:' + Math.max(0, f.hp / f.mhp * 100) + '%"></i></div></div>'; }).join("");
}
function cmdPanel(html){ const c = document.getElementById("bCmd"); if(c) c.innerHTML = html; }
const btn = (act, label, d, cls) => '<button type="button" class="b-btn ' + (cls || "") + '" data-bact="' + act + '"' + (d ? " data-d='" + JSON.stringify(d).replace(/'/g, "&#39;") + "'" : "") + ">" + label + "</button>";
function waitBtn(){ return new Promise((res) => { waitBtn.res = res; }); }
export function handleClick(e){
  const b = e.target.closest("[data-bact]"); if(!b || !root || !root.contains(b)) return;
  A.sfx("tap");
  if(b.dataset.bact === "auto"){ auto = !auto; const t = document.getElementById("bAuto"); t.textContent = auto ? X("オート：ON", "Auto: ON", "自动：开", "오토: ON") : X("オート：OFF", "Auto: OFF", "自动：关", "오토: OFF"); t.classList.toggle("on", auto); if(auto && waitBtn.res){ const r = waitBtn.res; waitBtn.res = null; r({act: "auto"}); } return; }
  if(waitBtn.res){ const r = waitBtn.res; waitBtn.res = null; let d = {}; try{ d = JSON.parse(b.dataset.d || "{}"); }catch(_e){} r({act: b.dataset.bact, d}); }
}

// ---------- 行動 ----------
const dmgCalc = (u, pow, kind) => { const base = (kind === "mag" ? u.st.mag : u.st.atk) * (1 + .3 * (u.buff.atk > 0 ? 1 : 0) + (u.buff.atk2 ? .2 : 0)); return base * pow * (.92 + Math.random() * .16); };
const takeDmg = (t, raw, attacker) => { let d = raw - t.st.def * .55 * (1 + .5 * (t.buff.def > 0 ? 1 : 0)); if(t.guard) d *= .5; d = Math.max(1, Math.round(d)); return d; };
async function lunge(u, target){
  const n = u.node, b = n.userData.base ? n.userData.base.clone() : n.position.clone(), to = target.node.position.clone().lerp(b, .35);
  await W.tween(.16, (k) => { n.position.lerpVectors(b, to, k); }); return b;
}
async function back(u, b){ const n = u.node, f = n.position.clone(); await W.tween(.16, (k) => { n.position.lerpVectors(f, b, k); }); }
async function shake(u){ const n = u.node, x = n.position.x; await W.tween(.22, (k) => { n.position.x = x + Math.sin(k * 40) * .12 * (1 - k); }); n.position.x = x; }
function centerOf(u){ const p = u.node.position.clone(); p.y += (u.ally ? 1.4 : (u.node.userData.top || 1.5) * .6); return p; }
async function damage(B, src, t, amount, o){
  o = o || {}; t.hp -= amount; floatText(t, "-" + amount, o.crit ? "crit" : "dmg"); A.sfx(o.crit ? "crit" : "hit"); W.burst(centerOf(t), o.crit ? 0xffe27a : 0xffffff, o.crit ? 18 : 10, 3.5);
  if(t.ally){ setEmo(t.node, "s"); if(Math.random() < .5) A.sayCat(t.h, "hit"); setTimeout(() => { if(!t.ko) setEmo(t.node, "n"); }, 500); }
  await shake(t);
  if(t.hp <= 0) await knockout(B, t);
}
async function knockout(B, t){
  t.hp = 0; t.ko = true;
  if(t.ally){ setEmo(t.node, "s"); t.node.userData.fallen = true; const n = t.node; await W.tween(.4, (k) => { n.rotation.z = k * Math.PI / 2; n.position.y = k * .35; }); }
  else { const n = t.node; n.userData.dead = true; W.burst(centerOf(t), t.d.c, 22, 4); A.sfx("pop"); await W.tween(.4, (k) => { n.scale.setScalar(Math.max(.01, 1 - k)); n.position.y = k * .5; }); n.visible = false; }
}
async function heal(B, src, t, amount){ const before = t.hp; t.hp = Math.min(t.mhp, t.hp + amount); floatText(t, "+" + Math.round(t.hp - before), "heal"); W.burst(centerOf(t), 0x7affb0, 14, 2, 3); A.sfx("heal"); await sleep(.22); }
async function revive(B, t, frac){ t.ko = false; t.hp = Math.max(1, Math.round(t.mhp * frac)); const n = t.node; await W.tween(.35, (k) => { n.rotation.z = (1 - k) * Math.PI / 2; n.position.y = (1 - k) * .35; }); n.userData.fallen = false; setEmo(n, "h"); floatText(t, "REVIVE", "heal"); A.sfx("heal"); }

async function doAttack(B, u, t, pow, o){
  o = o || {}; const crit = Math.random() < (u.ally ? .06 * (u.st.luck || 1) : .05);
  if(u.ally && Math.random() < .5) A.sayCat(u.h, o.skill ? "skill" : "atk");
  const b = await lunge(u, t); let amount = takeDmg(t, dmgCalc(u, pow, o.st) * (crit ? 1.7 : 1), u); await damage(B, u, t, amount, {crit}); await back(u, b);
  if(u.ally && !t.ko && !o.noCombo){   // きずな コンボ：なかよしの なかまが いっしょに こうげき
    const i = B.party.indexOf(u); [B.party[i - 1], B.party[i + 1]].forEach(async (p) => { if(p && !p.ko && !t.ko && bond(u.h.id, p.h.id) >= 55 && Math.random() < .3){ floatText(p, X("きずなコンボ！", "Bond combo!", "羁绊连击！", "우정 콤보!"), "combo"); A.sayCat(p.h, "atk"); await damage(B, p, t, Math.max(1, Math.round(takeDmg(t, dmgCalc(p, .6)))), {}); } });
  }
}
async function useSkill(B, u, sk, tgt){
  u.sp -= sk.sp; if(u.ally) A.sayCat(u.h, "skill"); log(fmt(X("{n}の「{s}」！", "{n} uses {s}!", "{n}使用了「{s}」！", "{n}의 「{s}」!"), {n: nameOf(u), s: nm(sk.n)}));
  const foes = B.foes.filter((f) => !f.ko), allies = B.party.filter((a) => !a.ko), st = sk.st === "mag" ? "mag" : "atk";
  if(sk.kind === "dmg"){ const t = tgt && !tgt.ko ? tgt : pick(foes); if(t) await doAttack(B, u, t, sk.pow, {st, skill: 1, noCombo: 1}); }
  else if(sk.kind === "aoe"){ A.sfx("magic"); W.burst(new T.Vector3(0, 1.5, 0), 0xffe27a, 30, 5); for(const t of foes){ if(t.ko) continue; await damage(B, u, t, Math.max(1, Math.round(takeDmg(t, dmgCalc(u, sk.pow * .8, st)))), {}); } }
  else if(sk.kind === "heal"){ A.sfx("magic"); const t = tgt && tgt.ally && !tgt.ko ? tgt : allies.sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]; await heal(B, u, t, Math.round(u.st.mag * sk.pow * 2.2 + 8)); }
  else if(sk.kind === "healAll"){ for(const t of allies) await heal(B, u, t, Math.round(u.st.mag * sk.pow * 1.5 + 5)); }
  else if(sk.kind === "buff"){ A.sfx("magic"); allies.forEach((a) => { a.buff.atk = 3; floatText(a, "⚔️UP", "buff"); }); await sleep(.4); }
  else if(sk.kind === "guard"){ A.sfx("magic"); allies.forEach((a) => { a.buff.def = sk.pow >= 2 ? 4 : 3; floatText(a, "🛡️UP", "buff"); }); await sleep(.4); }
  else if(sk.kind === "regen"){ A.sfx("heal"); allies.forEach((a) => { a.buff.regen = 3; a.regen = Math.round(u.st.mag * .6); floatText(a, "💗", "heal"); }); await sleep(.4); }
  else if(sk.kind === "stun"){ A.sfx("magic"); foes.forEach((f) => { if(Math.random() < .75){ f.stun = 1; floatText(f, "💤", "buff"); } }); await sleep(.5); }
  else if(sk.kind === "revive"){ const t = B.party.find((a) => a.ko); if(t){ await revive(B, t, .5); } else { const t2 = allies.sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]; await heal(B, u, t2, Math.round(u.st.mag * 3)); } }
}
async function useSong(B, u){
  const fx = SONG_FX[u.h.song] || SONG_FX.s1, cost = u.h.cls === "singer" ? 3 : 5; u.sp -= cost;
  log("♪ " + nm(fx.n)); floatText(u, fx.icon + "♪", "buff"); W.hop(u.h.id);
  setEmo(u.node, "h"); u.node.userData.ai.talk = 5;
  A.stopVoice(); if(!(window.__hcSpeed > 1)) await A.sing(u.h, u.h.song, {lines: auto ? 1 : 2, onLine: (i, t) => log("♪ " + t)});
  const bonus = u.h.cls === "singer" ? 1.5 : 1, foes = B.foes.filter((f) => !f.ko), allies = B.party.filter((a) => !a.ko);
  await sleep(auto ? 1.6 : 5.5);
  if(fx.fx === "atk"){ allies.forEach((a) => { a.buff.atk = 3; floatText(a, "⚔️UP", "buff"); }); }
  else if(fx.fx === "atk2"){ allies.forEach((a) => { a.buff.atk = 4; a.buff.def = 3; floatText(a, "⚔️🛡️UP", "buff"); }); }
  else if(fx.fx === "sleep"){ foes.forEach((f) => { f.stun = 2; floatText(f, "💤", "buff"); }); for(const a of allies) await heal(B, u, a, Math.round(a.mhp * .08 * bonus)); }
  else if(fx.fx === "heal"){ for(const a of allies) await heal(B, u, a, Math.round(a.mhp * .22 * bonus)); }
  S.stats.songs++; u.node.userData.ai.talk = 0; setEmo(u.node, "n"); u.h.love = Math.min(100, (u.h.love || 0) + 1);
}
async function useFood(B, u, foodId, t){
  const f = FOODS.find((x) => x.id === foodId); if(!f || !S.foods[foodId]) return; S.foods[foodId]--; u.node.userData.ai.talk = 0;
  const amt = Math.round(t.mhp * f.heal) + 6; if(t.ko){ await revive(B, t, .3); } await heal(B, u, t, amt); A.sayCat(t.h, "eat"); setEmo(t.node, "h"); t.h.love = Math.min(100, (t.h.love || 0) + f.love / 2);
  if(t.h.fav === f.id){ floatText(t, "♥ " + X("だいすき！", "Fav!", "最爱！", "최애!"), "combo"); t.h.love = Math.min(100, t.h.love + 3); } setTimeout(() => setEmo(t.node, "n"), 700);
}
async function foeAct(B, f){
  if(f.stun > 0){ f.stun--; floatText(f, "💤", "buff"); await sleep(.3); return; }
  const targets = B.party.filter((a) => !a.ko); if(!targets.length) return; const t = pick(targets);
  const heavy = f.d.boss && Math.random() < .3; log(fmt(X("{n}の こうげき！", "{n} attacks!", "{n}发动攻击！", "{n}의 공격!"), {n: nameOf(f)}));
  if(f.d.boss && f.hp < f.mhp * .5 && Math.random() < .25){ for(const a of targets){ A.sfx("magic"); await damage(B, f, a, Math.max(1, Math.round(takeDmg(a, f.st.atk * .8 * (.9 + Math.random() * .2)))), {}); if(a.ko) A.sayCat(a.h, "lose"); } return; }
  const b = await lunge(f, t); const amount = takeDmg(t, f.st.atk * (heavy ? 1.6 : 1) * (.9 + Math.random() * .2)); await damage(B, f, t, amount, {crit: heavy}); await back(f, b);
}
// ---------- メニュー ----------
function skillsOf(u){ return (SKILLS[u.h.cls] || []).filter((s) => u.h.lv >= s.lv); }
async function chooseCommand(B, u, i){
  B.cur = i; paint(B); u.node.userData.keepEmo = "n";
  if(auto){ return autoPick(B, u); }
  const head = '<div class="b-title">' + esc(u.h.name) + X("、どうする？", ", what now?", "，怎么办？", ", 어떻게 할까?") + "</div>";
  for(;;){
    cmdPanel(head + '<div class="b-row">' + btn("atk", X("たたかう", "Attack", "攻击", "공격")) + btn("skill", X("とくぎ", "Skills", "技能", "특기")) + btn("sing", X("うたう ♪", "Sing ♪", "唱歌 ♪", "노래 ♪"), null, u.sp >= (u.h.cls === "singer" ? 3 : 5) ? "" : "dim") + btn("guard", X("ぼうぎょ", "Guard", "防御", "방어")) + btn("item", X("どうぐ", "Items", "道具", "도구")) + btn("flee", X("にげる", "Flee", "逃跑", "도망"), null, "sub") + "</div>");
    const r = await waitBtn(); if(r.act === "auto") return autoPick(B, u);
    if(r.act === "atk"){ const t = await chooseFoe(B); if(t) return {type: "atk", t}; }
    else if(r.act === "guard") return {type: "guard"};
    else if(r.act === "flee") return {type: "flee"};
    else if(r.act === "sing"){ if(u.sp < (u.h.cls === "singer" ? 3 : 5)){ A.sfx("no"); log(X("SPが たりない！", "Not enough SP!", "SP不足！", "SP가 부족해요!")); continue; } return {type: "sing"}; }
    else if(r.act === "skill"){
      const list = skillsOf(u);
      cmdPanel(head + '<div class="b-col">' + list.map((s) => btn("sk", nm(s.n) + ' <small>SP' + s.sp + "</small>", {id: s.id}, u.sp >= s.sp ? "" : "dim")).join("") + btn("back", X("もどる", "Back", "返回", "返回"), null, "sub") + "</div>");
      const r2 = await waitBtn(); if(r2.act === "auto") return autoPick(B, u); if(r2.act !== "sk") continue;
      const sk = list.find((s) => s.id === r2.d.id); if(!sk || u.sp < sk.sp){ A.sfx("no"); continue; }
      let t = null; if(sk.kind === "dmg"){ t = await chooseFoe(B); if(!t) continue; } else if(sk.kind === "heal"){ t = await chooseAlly(B, false); if(!t) continue; }
      return {type: "skill", sk, t};
    }
    else if(r.act === "item"){
      const have = FOODS.filter((f) => S.foods[f.id] > 0);
      if(!have.length){ log(X("たべものが ない！ おみせで かおう", "No food! Buy some at the shop.", "没有食物！去商店买吧", "음식이 없어요! 상점에서 사세요")); continue; }
      cmdPanel(head + '<div class="b-col">' + have.map((f) => btn("food", f.e + " " + nm(f.n) + " ×" + S.foods[f.id], {id: f.id})).join("") + btn("back", X("もどる", "Back", "返回", "返回"), null, "sub") + "</div>");
      const r2 = await waitBtn(); if(r2.act === "auto") return autoPick(B, u); if(r2.act !== "food") continue;
      const t = await chooseAlly(B, true); if(!t) continue; return {type: "food", id: r2.d.id, t};
    }
  }
}
async function chooseFoe(B){
  const foes = B.foes.filter((f) => !f.ko); if(foes.length === 1) return foes[0];
  cmdPanel('<div class="b-title">' + X("だれを ねらう？", "Target?", "攻击谁？", "누구를 노릴까?") + '</div><div class="b-col">' + foes.map((f) => btn("t", esc(nm(f.d.n)) + " <small>HP" + f.hp + "</small>", {i: B.foes.indexOf(f)})).join("") + btn("back", X("もどる", "Back", "返回", "返回"), null, "sub") + "</div>");
  const r = await waitBtn(); if(r.act === "auto") return pick(foes); return r.act === "t" ? B.foes[r.d.i] : null;
}
async function chooseAlly(B, incKo){
  const list = B.party.filter((a) => incKo || !a.ko);
  cmdPanel('<div class="b-title">' + X("だれに つかう？", "Who?", "对谁使用？", "누구에게?") + '</div><div class="b-col">' + list.map((a) => btn("t", esc(a.h.name) + " <small>HP" + Math.ceil(a.hp) + "/" + a.mhp + "</small>", {i: B.party.indexOf(a)})).join("") + btn("back", X("もどる", "Back", "返回", "返回"), null, "sub") + "</div>");
  const r = await waitBtn(); if(r.act === "auto") return list[0]; return r.act === "t" ? B.party[r.d.i] : null;
}
function autoPick(B, u){
  const foes = B.foes.filter((f) => !f.ko), sk = skillsOf(u).filter((s) => s.sp <= u.sp);
  const hurt = B.party.filter((a) => !a.ko).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0];
  if(hurt && hurt.hp / hurt.mhp < .45){ const hs = sk.find((s) => s.kind === "heal" || s.kind === "healAll"); if(hs) return {type: "skill", sk: hs, t: hurt}; const f = FOODS.find((x) => S.foods[x.id] > 0); if(f && Math.random() < .5) return {type: "food", id: f.id, t: hurt}; }
  const dead = B.party.find((a) => a.ko); const rs = sk.find((s) => s.kind === "revive"); if(dead && rs) return {type: "skill", sk: rs};
  if(u.sp >= 5 && Math.random() < .25 && B.turn % 3 === 1) return {type: "sing"};
  const best = sk.filter((s) => s.kind === "dmg" || s.kind === "aoe" || s.kind === "buff" || s.kind === "guard" || s.kind === "stun").sort((a, b) => b.sp - a.sp)[0];
  if(best && (best.kind !== "buff" || u.buff.atk <= 0) && (best.kind !== "guard" || u.buff.def <= 0) && Math.random() < .7) return {type: "skill", sk: best, t: pick(foes)};
  return {type: "atk", t: pick(foes)};
}
// ---------- 1 かい の たたかい ----------
const alive = (a) => a.filter((x) => !x.ko);
async function oneBattle(B, wave){
  B.turn = 0;
  log(X("てきが あらわれた！", "Enemies appear!", "敌人出现了！", "적이 나타났다!"));
  while(alive(B.party).length && alive(B.foes).length){
    B.turn++; paint(B);
    const plan = [];
    for(let i = 0; i < B.party.length; i++){ const u = B.party[i]; if(u.ko) continue; u.guard = false; const c = await chooseCommand(B, u, i); plan.push({u, c}); if(c.type === "flee") break; }
    B.cur = -1; cmdPanel(""); paint(B);
    if(plan.some((p) => p.c.type === "flee")){ if(Math.random() < .7){ log(X("うまく にげだした！", "Got away safely!", "成功逃跑了！", "무사히 도망쳤어요!")); A.sfx("tap"); return "flee"; } log(X("にげられなかった！", "Couldn't escape!", "没能逃走！", "도망치지 못했어요!")); plan.length = 0; }
    const order = [...plan.map((p) => ({u: p.u, c: p.c, s: p.u.st.spd + Math.random() * 3})), ...alive(B.foes).map((f) => ({u: f, c: {type: "foe"}, s: f.st.spd + Math.random() * 3}))].sort((a, b) => b.s - a.s);
    for(const o of order){
      if(!alive(B.party).length || !alive(B.foes).length) break;
      const u = o.u; if(u.ko) continue;
      if(!u.ally){ await foeAct(B, u); paint(B); continue; }
      const c = o.c;
      if(c.type === "guard"){ u.guard = true; floatText(u, "🛡️", "buff"); A.sayCat(u.h, "guard"); log(fmt(X("{n}は みを まもっている", "{n} guards.", "{n}正在防御", "{n}은(는) 방어 중"), {n: u.h.name})); u.sp = Math.min(u.msp, u.sp + 2); await sleep(.4); }
      else if(c.type === "atk"){ let t = c.t && !c.t.ko ? c.t : pick(alive(B.foes)); if(t){ log(fmt(X("{n}の こうげき！", "{n} attacks!", "{n}发起攻击！", "{n}의 공격!"), {n: u.h.name})); await doAttack(B, u, t, 1.0, {st: u.h.cls === "mage" || u.h.cls === "healer" ? "mag" : "atk"}); u.sp = Math.min(u.msp, u.sp + 1); } }
      else if(c.type === "skill"){ await useSkill(B, u, c.sk, c.t); }
      else if(c.type === "sing"){ await useSong(B, u); }
      else if(c.type === "food"){ await useFood(B, u, c.id, c.t); }
      paint(B);
    }
    // ターンの おわり：リジェネ・バフの ターン
    B.party.forEach((a) => { if(a.ko) return; if(a.buff.regen > 0){ a.hp = Math.min(a.mhp, a.hp + (a.regen || 5)); floatText(a, "+" + (a.regen || 5), "heal"); a.buff.regen--; } if(a.buff.atk > 0) a.buff.atk--; if(a.buff.def > 0) a.buff.def--; a.guard = false; });
    paint(B); await sleep(.15);
  }
  return alive(B.party).length ? "win" : "lose";
}
// ---------- ぼうけん ぜんたい ----------
export async function runStage(stageIdx, partyIds, rootEl){
  root = rootEl; hud(); auto = false;
  const stage = STAGES[stageIdx];
  document.getElementById("bStage").textContent = nm(stage.n);
  const hs = partyIds.map(hero).filter(Boolean);
  const res = {win: false, gold: 0, exp: 0, levels: [], recruit: false, flee: false};
  document.getElementById("bAuto").textContent = X("オート：OFF", "Auto: OFF", "自动：关", "오토: OFF"); document.getElementById("bAuto").dataset.bact = "auto";
  const battleBgm = stage.id === "st8" ? "castle" : "battle";   // ばめんの 曲
  W.battleClear(); W.setMode("battle"); A.bgm(battleBgm);
  let B = null; let won = true;
  for(let wi = 0; wi < stage.waves.length; wi++){
    document.getElementById("bWave").textContent = "WAVE " + (wi + 1) + "/" + stage.waves.length;
    const mu = stage.mul || {hp: 1, atk: 1}, defs = stage.waves[wi].map((id) => { const e = ENEMIES[id]; return Object.assign({id}, e, {hp: Math.round(e.hp * mu.hp), atk: Math.round(e.atk * mu.atk)}); });
    const bn = W.battleSetup(hs, defs, stage);
    if(!B){ B = {party: hs.map((h, i) => mkAlly(h, bn.party[i])), foes: [], turn: 0, cur: -1}; } else { B.party.forEach((a, i) => { a.node = bn.party[i]; a.node.userData.base = a.node.position.clone(); if(a.ko){ a.node.rotation.z = Math.PI / 2; a.node.position.y = .35; } }); }
    B.foes = defs.map((d, i) => { const f = mkFoe(d, bn.foes[i]); S.dex.foes[d.id] = 1; return f; });
    paint(B); await sleep(.4);
    if(defs[0].boss){ log(X("ボスが あらわれた！", "A boss appears!", "首领出现了！", "보스가 나타났다!")); A.sfx("crit"); A.bgm(defs[0].id === "boss_noise" ? "final" : "boss"); } else A.bgm(battleBgm);
    const r = await oneBattle(B, wi);
    if(r === "flee"){ res.flee = true; won = false; break; }
    if(r === "lose"){ won = false; break; }
    B.foes.forEach((f) => { res.exp += Math.round(f.d.exp * EXP_MUL); res.gold += f.d.gold; });
    if(wi < stage.waves.length - 1){
      B.party.forEach((a) => { if(!a.ko){ a.hp = Math.min(a.mhp, a.hp + Math.round(a.mhp * .18)); a.sp = Math.min(a.msp, a.sp + 3); } });
      log(X("つぎの てきが くる…", "More enemies are coming…", "下一批敌人来了…", "다음 적이 온다…")); await sleep(.6);
    }
  }
  res.win = won;
  const g = Math.round(res.gold * (won ? 1 : .4)), xp = Math.round(res.exp * (won ? 1 : .4));
  S.gold += g; res.gold = g; res.exp = xp;
  const live = B ? B.party : [];
  // ヒーローの けつか を もどす
  live.forEach((a) => { const h = a.h; h.hp = Math.max(1, Math.round(a.mhp * (a.ko ? .3 : Math.max(.3, a.hp / a.mhp)))); h.sp = Math.min(a.msp, Math.round(a.sp + 3)); });
  if(won){ const share = Math.max(1, Math.round(xp / Math.max(1, live.length))); live.forEach((a) => { const up = gainXp(a.h, share); if(up.length){ res.levels.push({h: a.h, lv: up[up.length - 1]}); } }); S.heroes.forEach((h2) => { if(!partyIds.includes(h2.id)) gainXp(h2, Math.round(share * .4)); }); S.stats.wins++; S.cleared[stageIdx] = Math.max(S.cleared[stageIdx] || 0, 1); const left = poolLeft(), first = !S.cleared["b" + stageIdx]; S.cleared["b" + stageIdx] = 1; if(left.length && (first || Math.random() < .18)) res.recruit = left[Math.floor(Math.random() * left.length)]; }
  else if(!res.flee){ live.forEach((a) => gainXp(a.h, Math.round(xp / Math.max(1, live.length) * .5))); }
  S.stats.battles++; save();
  A.sfx(won ? "win" : "lose");
  if(won){ const h = pick(hs); A.sayCat(h, "win"); hs.forEach((h2) => { setEmo(W.heroes.get(h2.id), "h"); W.hop(h2.id); }); } else if(!res.flee){ const h = pick(hs); A.sayCat(h, "lose"); }
  await sleep(1.1);
  const bn2 = W.bn; bn2.party.forEach((n) => { n.rotation.z = 0; n.position.y = 0; });
  W.battleClear(); hs.forEach((h) => { const n = W.heroes.get(h.id); if(n){ n.userData.fallen = false; setEmo(n, "n"); n.rotation.set(0, 0, 0); } });
  return res;
}
