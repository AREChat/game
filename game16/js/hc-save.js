// ===== ヒーローコレクションRPG：ぼうけんの きろく（この 端末の localStorage だけ）=====
import {PERS, CLASSES, POOL, FOODS, rngOf} from "./hc-data.js";
import {check, clean, isKid} from "./hc-ng.js";
const KEY = "g16_hero_collection_v1";
export const S = {v: 1, lang: 0, gold: 120, day: 1, heroes: [], island: [], party: [], bonds: {}, cleared: {}, dex: {foes: {}, heroes: {}}, foods: {onigiri: 3, cookie: 2}, news: [], stats: {battles: 0, wins: 0, songs: 0, talks: 0}, nextId: 1, tut: 0, vol: {bgm: 1, sfx: 1, voice: 1}, voiceOn: true, playSec: 0, birth: "", gifts: {}, noticeDay: ""};
export function load(){
  try{ const raw = localStorage.getItem(KEY); if(raw){ const o = JSON.parse(raw); if(o && o.v === 1){ Object.assign(S, o); S.vol = Object.assign({bgm: 1, sfx: 1, voice: 1}, o.vol || {}); } } }catch(_e){}
  if(!S.volMax){ ["bgm", "sfx", "voice"].forEach((k) => { if(S.vol[k] > 0) S.vol[k] = 1; }); S.volMax = 1; }   // 2026-12-26：はじめから 最大の 音量に（0＝けして いる ものは そのまま）
  return S;
}
let timer = 0;
export function save(){ clearTimeout(timer); timer = setTimeout(() => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(_e){} }, 250); }
// ほかの画面（チャットの AREShop）で 円を移したら、ここの持ち金も合わせる（古い数で上書きしない）
window.addEventListener("storage", (e) => { if(e.key !== KEY || !e.newValue) return; try{ const o = JSON.parse(e.newValue); if(o && typeof o.gold === "number"){ S.gold = o.gold; window.dispatchEvent(new Event("g16-gold")); } }catch(_e){} });
export function saveNow(){ clearTimeout(timer); try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(_e){} }
export function resetAll(){ try{ localStorage.removeItem(KEY); }catch(_e){} location.reload(); }
export const hero = (id) => S.heroes.find((h) => h.id === id);
export const lv = (h) => h.lv;
export const xpNeed = (l) => Math.round(12 + l * l * 3);
export const MAXLV = 30;
export function stats(h){
  const c = CLASSES[h.cls], p = PERS[h.pers].m, L = h.lv - 1, love = 1 + (h.love || 0) / 600;
  const g = (k) => (c.base[k] + c.gr[k] * L);
  return {
    hp: Math.round(g("hp") * (p.hp || 1) * love), sp: Math.round(g("sp")), atk: Math.round(g("atk") * (p.atk || 1) * love), mag: Math.round(g("mag") * (p.heal || 1) * love),
    def: Math.round(g("def") * (p.def || 1)), spd: Math.round(g("spd") * (p.spd || 1)), luck: p.luck || 1
  };
}
export function newHero(o){
  const id = "h" + (S.nextId++);
  const st = {id, birth: o.birth || "", name: clean(o.name, 8) || "ヒーロー", yomi: clean(o.yomi, 12), sex: o.sex || "n", voice: o.voice || "m", look: Object.assign({age: "a", hair: 0, hairC: 0, skin: 0, cloth: 0, clothT: 0, eyes: 0, acc: 0, irisC: "#3a8cf0"}, o.look || {}), pers: o.pers || 0, cls: o.cls || "hero", catch: o.catch === undefined ? 0 : o.catch, catchFree: o.catchFree || "", catchYomi: clean(o.catchYomi, 20), song: o.song || "s1", lv: o.lv || 1, xp: 0, hp: 1, sp: 1, love: o.love === undefined ? 40 : o.love, hunger: 70, fav: FOODS[Math.floor(Math.random() * FOODS.length)].id, joined: S.day};
  if(st.voice === "b") st.look.age = "b";
  const s = stats(st); st.hp = s.hp; st.sp = s.sp; return st;
}
export function addHero(h){ S.heroes.push(h); if(S.island.length < 12) S.island.push(h.id); S.dex.heroes[h.name] = 1; save(); return h; }
// なかま 候補（ずかんの 30人）から つくる（くせの ある ヒーロー）
export function fromPool(i, forceCls){
  const p = POOL[i], r = rngOf(9000 + i * 77), pick = (n) => Math.floor(r() * n);
  const classes = p[3] === "b" ? ["baby"] : ["hero", "mage", "guard", "healer", "singer"];
  const look = {age: p[3] === "b" ? "b" : (r() < .3 ? "k" : "a"), hair: pick(8), hairC: pick(10), skin: pick(6), cloth: pick(10), clothT: p[3] === "b" ? 5 : pick(5), eyes: pick(5), acc: r() < .4 ? 1 + pick(6) : 0, irisC: ["#3a8cf0", "#3ab86a", "#d8683a", "#8a4ae0"][pick(4)]};
  return newHero({name: p[0], yomi: p[1], sex: p[2], voice: p[3], look, pers: pick(6), cls: (forceCls && classes.includes(forceCls)) ? (pick(classes.length), forceCls) : classes[pick(classes.length)], catch: pick(24), song: "s" + (1 + pick(4)), love: 30 + pick(30)});
}
export const poolOwned = () => { const have = new Set(S.heroes.map((h) => h.name)); return POOL.map((p, i) => have.has(p[0]) ? i : -1).filter((i) => i >= 0); };
export const poolLeft = () => { const have = new Set(S.heroes.map((h) => h.name)); return POOL.map((p, i) => have.has(p[0]) ? -1 : i).filter((i) => i >= 0); };
export const bondKey = (a, b) => a < b ? a + "|" + b : b + "|" + a;
export const bond = (a, b) => S.bonds[bondKey(a, b)] || 0;
export function addBond(a, b, d){ const k = bondKey(a, b); S.bonds[k] = Math.max(0, Math.min(100, (S.bonds[k] || 20) + d)); save(); return S.bonds[k]; }
export function gainXp(h, n){
  const out = []; if(h.lv >= MAXLV) return out; h.xp += n;
  while(h.lv < MAXLV && h.xp >= xpNeed(h.lv)){ h.xp -= xpNeed(h.lv); h.lv++; const s = stats(h); h.hp = s.hp; h.sp = s.sp; out.push(h.lv); }
  return out;
}
export function addNews(txt){ S.news.unshift({d: S.day, t: txt}); if(S.news.length > 40) S.news.length = 40; save(); }
export {check as ngCheck, clean, isKid};
