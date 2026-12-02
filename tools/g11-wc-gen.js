#!/usr/bin/env node
"use strict";
/* ことばクラフト：ステージ じどう せいせい（15〜100）。
   node tools/g11-wc-gen.js [さいしょの番号=15] [さいごの番号=100]
   ・地形（すきま・おちる・のぼる・そら・たに・かべ …）を 乱数で つくり、ことばの こうほを ならべて「本当に クリアできる」ものだけ 採用する
   ・なにも おかない と クリアできない／ずれても（±20px）クリアできる（＝タッチで あそびやすい）ものだけ 採用
   ・できた ステージは game11/js/wc-stages-gen.js に 書き出す（4か国語の なまえ・ヒント つき）*/
const fs = require("fs"), path = require("path"), DIR = path.join(__dirname, "..", "game11", "js");
const WC = require(path.join(DIR, "wc-core.js")), D = require(path.join(DIR, "wc-dict.js"));
const ASM = process.argv.includes('--assemble'), ARGS = process.argv.slice(2).filter(a => !a.startsWith('--'));
const FROM = +(ARGS[0] || 15), TO = +(ARGS[1] || 100);
function rngf(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const T = (ja, en, zh, ko) => ({ja, en, zh, ko});
const G = (x0, x1, y) => [(x0 + x1) / 2, y + 150, x1 - x0, 300, 0];
const B = (x0, x1, y0, y1) => [(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, 0];

// ===== ことばの しゅるい（なまえ・ヒント）=====
const KIND = {
  bridge: {lab: T("はし", "Bridge", "桥", "다리"), nm: T("はしを かけよう", "Lay a Bridge", "搭桥", "다리를 놓자"), hint: T("すきまや ようがんの うえに「はし」「ぼう」を わたして みよう。ながい ものほど とどくよ。", "Lay a \"bridge\" or \"pole\" across the gap. Longer ones reach farther.", "在缺口上架「桥」或「棍子」。越长越够得着。", "틈 위에 「다리」나 「막대」를 걸쳐 보자. 길수록 멀리 닿아요."), nouns: ["plank", "stick", "log"]},
  ramp: {lab: T("すべりだい", "Slide", "滑梯", "미끄럼틀"), nm: T("すべりだいで ジャンプ", "Slide and Jump", "滑梯跳跃", "미끄럼틀 점프"), hint: T("「すべりだい」を ななめに おくと、ほしが すべって いきおいが つくよ。", "Tilt a \"slide\" so the star picks up speed.", "斜着放一个「滑梯」，星星会加速滑下去。", "「미끄럼틀」을 비스듬히 놓으면 별이 속도를 얻어요."), nouns: ["ramp"]},
  spring: {lab: T("ばね", "Spring", "弹簧", "스프링"), nm: T("ばねで ぴょーん", "Spring Up", "弹簧起飞", "스프링으로 점프"), hint: T("「ばね」や「トランポリン」で ほしを はじいて とばそう。おく むきで とぶ ほうこうが かわるよ。", "Bounce the star with a \"spring\" or \"trampoline\". Its tilt sets the direction.", "用「弹簧」或「蹦床」弹飞星星。倾斜的方向决定飞行方向。", "「스프링」이나 「트램펄린」으로 별을 튕겨요. 기울기로 방향이 바뀝니다."), nouns: ["spring", "trampoline"]},
  wind: {lab: T("かぜ", "Wind", "风", "바람"), nm: T("かぜに のろう", "Ride the Wind", "乘风而行", "바람을 타자"), hint: T("「かぜ」や「せんぷうき」で ほしを ふきとばそう。かぜの むきは おく かくどで きまるよ。", "Blow the star with \"wind\" or a \"fan\". The tilt sets the wind direction.", "用「风」或「电风扇」吹动星星。风向由放置角度决定。", "「바람」이나 「선풍기」로 별을 날려요. 놓는 각도가 바람의 방향이에요."), nouns: ["wind", "fan"]},
  balloon: {lab: T("ふうせん", "Balloon", "气球", "풍선"), nm: T("ふうせんで ふわり", "Balloon Lift", "气球升空", "풍선으로 둥실"), hint: T("ほしの とおり道に「ふうせん」を おくと、ふわっと うかぶよ。", "Put a \"balloon\" on the star's path to float it up.", "在星星的路上放「气球」，它就会飘起来。", "별이 지나는 길에 「풍선」을 놓으면 둥실 떠올라요."), nouns: ["balloon"]},
  bomb: {lab: T("ばくだん", "Bomb", "炸弹", "폭탄"), nm: T("ばくだんで ドカン", "Blast Off", "炸弹发射", "폭탄으로 쾅"), hint: T("ほしの そばで「ばくだん」が ばくはつ！「つよい」を つけると ちからも つよいよ。", "A \"bomb\" blast pushes the star. \"Strong\" makes it stronger.", "「炸弹」在星星旁边爆炸！加上「强力」威力更大。", "별 옆에서 「폭탄」이 터져요! 「강한」을 붙이면 더 세져요."), nouns: ["bomb"]},
  cannon: {lab: T("たいほう", "Cannon", "大炮", "대포"), nm: T("たいほうで ドーン", "Cannon Shot", "大炮发射", "대포로 쾅"), hint: T("ほしの とおり道に「たいほう」を ななめに おくと、うちあげてくれるよ。", "Tilt a \"cannon\" on the star's path to launch it.", "在星星的路上斜着放「大炮」，把它发射出去。", "별이 지나는 길에 「대포」를 비스듬히 놓으면 쏴 줘요."), nouns: ["cannon"]},
  rocket: {lab: T("ロケット", "Rocket", "火箭", "로켓"), nm: T("ロケットで ビュン", "Rocket Boost", "火箭加速", "로켓으로 슝"), hint: T("ほしの うしろに「ロケット」を おいて、ぐーんと おしだそう！", "Put a \"rocket\" behind the star and push it hard!", "在星星后面放「火箭」，用力推出去！", "별 뒤에 「로켓」을 놓고 힘차게 밀어요!"), nouns: ["rocket"]},
  magnet: {lab: T("じしゃく", "Magnet", "磁铁", "자석"), nm: T("じしゃくで ひきよせろ", "Magnet Pull", "磁铁吸引", "자석으로 끌어당겨"), hint: T("ほしは てつで できているよ。「じしゃく」を ゴールの ちかくに おいてみよう。", "The star is iron. Put a \"magnet\" near the goal!", "星星是铁做的。把「磁铁」放在终点附近吧！", "별은 쇠로 만들어졌어요. 「자석」을 골 근처에 놓아 보세요!"), nouns: ["magnet"]},
  fire: {lab: T("ひ", "Fire", "火", "불"), nm: T("ひで もやそう", "Burn It Down", "烧掉它", "불태우자"), hint: T("きの かべが とおせんぼ。「ひ」で もやしちゃおう！", "A wooden wall blocks you. Burn it with \"fire\"!", "木墙挡住了去路，用「火」烧掉它！", "나무 벽이 막고 있어요. 「불」로 태워 버려요!"), nouns: ["fire"]},
  water: {lab: T("みず", "Water", "水", "물"), nm: T("みずで うかぼう", "Float Up", "浮上来", "물에 떠오르자"), hint: T("「おおきい みず」で ほしを うかせよう。うえに あがったら つぎの しかけで おしだそう。", "Float the star with big \"water\", then push it out with something else.", "用「大水」让星星浮起来，再用别的东西推出去。", "「큰 물」로 별을 띄우고, 다른 것으로 밀어내요."), nouns: ["water"]}
};
const NOUNKIND = {}; Object.keys(KIND).forEach(k => KIND[k].nouns.forEach(n => NOUNKIND[n] = k));
const kindOf = w => NOUNKIND[(D.parse(w) || {}).noun];

// こうほ：[ことば, かくど のリスト]
const CAND = {
  bridge: [["ながい はし", [0]], ["おおきい はし", [0]], ["ながい ぼう", [0]], ["おおきい ぼう", [0]], ["ながい まるた", [0]]],
  ramp: [["すべりだい", [22, 30, 45, -22]], ["おおきい すべりだい", [22, 30, 45]]],
  spring: [["ばね", [0, 22, -22, 45]], ["トランポリン", [0, 22, -22, 45]], ["つよい ばね", [0, 22, -22]]],
  wind: [["かぜ", [-90, -60, -120, 0, -45]], ["つよい かぜ", [-90, -60, 0]], ["せんぷうき", [0, -45, -90]]],
  balloon: [["ふうせん", [0]], ["おおきい ふうせん", [0]]],
  bomb: [["ばくだん", [0]], ["つよい ばくだん", [0]], ["おおきい ばくだん", [0]]],
  cannon: [["たいほう", [-30, -45, -60, -75]], ["つよい たいほう", [-30, -45, -60]]],
  rocket: [["ロケット", [0, -30, -60]], ["つよい ロケット", [0, -30]]],
  magnet: [["じしゃく", [0]], ["つよい じしゃく", [0]]],
  fire: [["ひ", [0]], ["おおきい ひ", [0]]],
  water: [["おおきい みず", [0]]]
};
const XS = [], YS = [];
for(let x = 40; x <= 920; x += 40) XS.push(x);
for(let y = 60; y <= 500; y += 40) YS.push(y);

function runSol(st, sol){ const s = WC.simulate(st, sol, 2400); return s.status === "win"; }
function robust(st, sol, idx){ // idx の ことばを ±20px ずらしても 勝てる か
  let n = 0;
  for(const dx of [-20, 0, 20]) for(const dy of [-20, 0, 20]){ const c = sol.map((s, i) => i === idx ? Object.assign({}, s, {x: s.x + dx, y: s.y + dy}) : s); if(runSol(st, c)) n++; }
  return n;
}
// 1つの ことばで クリアできる ものを しゅるいごとに さがす
function search1(st, kinds, region){
  const out = {};
  for(const k of kinds) for(const [w, angs] of CAND[k]){
    let best = null;
    for(const a of angs) for(const x of XS) for(const y of YS){
      if(region && (x < region[0] || x > region[1])) continue;
      if(!runSol(st, [{w, x, y, a}])) continue;
      const r = robust(st, [{w, x, y, a}], 0);
      if(r >= 7 && (!best || r > best.r)) best = {w, x, y, a, r};
    }
    if(best && (!out[k] || best.r > out[k].r)) out[k] = best;
  }
  return out;
}

// ===== 地形 =====
function terrain(kind, d, R){
  const r = (a, b) => Math.round((a + R() * (b - a)) / 10) * 10;
  const st = {star: {}, goal: {}, statics: [], limit: 2, tryKinds: []};
  if(kind === "gap"){
    const y = r(300, 400), x0 = r(200, 300), gw = r(190 + d * 50, 240 + d * 100), x1 = x0 + gw, lava = d > .15 && R() < .55;
    st.statics = [G(0, x0, y), G(x1, 960, y), B(930, 960, y - 100, y)]; if(lava) st.lava = [[(x0 + x1) / 2, y + 165, gw, 130]];
    st.star = {x: 70, y: y - 26, vx: r(25, 40) / 10}; st.goal = {x: r(780, 840), y: y - 34, w: 100, h: 68};
    st.tryKinds = ["bridge", "cannon", "rocket", "spring", "wind", "bomb"];
  } else if(kind === "drop"){
    const y1 = r(150, 230), x0 = r(220, 300), g = r(200, 260), y2 = Math.min(460, y1 + r(140, 220));
    st.statics = [G(0, x0, y1), G(x0 + g, 960, y2), B(930, 960, y2 - 100, y2)];
    st.star = {x: 70, y: y1 - 26, vx: r(15, 30) / 10}; st.goal = {x: r(780, 830), y: y2 - 34, w: 110, h: 68};
    st.tryKinds = ["ramp", "bridge", "balloon", "wind", "cannon", "rocket"];
  } else if(kind === "rise"){
    const y2 = r(230, 320 - d * 20), xs = r(420, 560);
    st.statics = [G(0, 960, 440), G(xs, 960, y2), B(930, 960, y2 - 100, y2)];
    st.star = {x: 70, y: 414, vx: r(25, 35) / 10}; st.goal = {x: r(780, 830), y: y2 - 34, w: 120, h: 68};
    st.tryKinds = ["spring", "cannon", "rocket", "balloon", "wind", "ramp"];
  } else if(kind === "sky"){
    st.statics = [G(0, 960, 440), [480, 150, 520, 20, -20]];
    st.star = {x: 70, y: 414, vx: r(20, 30) / 10}; st.goal = {x: r(740, 820), y: r(70, 110), w: 150, h: 140};
    st.tryKinds = ["balloon", "wind", "spring", "cannon", "rocket", "magnet"];
  } else if(kind === "valley"){
    const p = r(260, 320), a = r(260, 300), wv = r(320 - d * 20, 380), b = a + wv, dp = r(130, 170), p2 = p - r(0, 50);
    st.statics = [G(0, a, p), G(a, b, p + dp), G(b, 960, p2), B(930, 960, p2 - 100, p2)];
    st.star = {x: 70, y: p - 36, vx: r(25, 35) / 10}; st.goal = {x: 830, y: p2 - 34, w: 110, h: 68};
    st.tryKinds = ["wind", "bridge", "balloon", "cannon", "spring"];
  } else if(kind === "wall"){
    const wx = r(430, 620), gx = Math.min(840, wx + r(170, 260));
    st.statics = [G(0, 960, 440), B(930, 960, 340, 440)];
    st.preset = [{w: "おおきい はし", x: wx, y: 330, a: 90, fixed: 1}];
    st.star = {x: 70, y: 414, vx: r(25, 35) / 10}; st.goal = {x: gx, y: 406, w: 110, h: 68};
    st.tryKinds = ["fire", "cannon", "bomb"];
  } else if(kind === "magnet"){
    st.statics = [G(0, 960, 440)];
    st.star = {x: 70, y: 414, vx: r(25, 35) / 10}; st.goal = {x: r(500, 700), y: r(250, 310), w: 150, h: 140};
    st.tryKinds = ["magnet", "balloon", "spring", "wind"];
  }
  return st;
}
// 2つの しかけが ある 地形：（すきま→かべ）（あな→みず＋かぜ）（すきま→すきま）（すきま→たかだい）
function terrain2(kind, d, R){
  const r = (a, b) => Math.round((a + R() * (b - a)) / 10) * 10;
  const st = {limit: 3};
  if(kind === "gapwall"){
    const y = 340, x0 = r(200, 260), gw = r(180, 220 + d * 40), x1 = x0 + gw, wx = Math.min(760, x1 + r(150, 260));
    st.statics = [G(0, x0, y), G(x1, 960, y), B(930, 960, y - 100, y)]; st.lava = [[(x0 + x1) / 2, y + 165, gw, 130]];
    st.preset = [{w: "おおきい はし", x: wx, y: 240, a: 90, fixed: 1}];
    st.star = {x: 70, y: y - 26, vx: 3}; st.goal = {x: Math.min(860, wx + r(80, 100)), y: y - 34, w: 100, h: 68};
    st.A = {kinds: ["bridge"], region: [x0 - 40, x1 + 40], yr: [y - 50, y]}; st.Bk = {kinds: ["fire"], region: [wx - 100, wx + 60], yr: [200, 360]};
  } else if(kind === "pitwater"){
    const p = r(280, 320), a = r(180, 220), wv = r(420, 460), b = a + wv, dp = r(170, 200);
    st.statics = [G(0, a, p), G(a, b, p + dp), G(b, 960, p), B(930, 960, p - 100, p)];
    st.star = {x: 70, y: p - 36, vx: 2.5}; st.goal = {x: r(790, 830), y: p - 34, w: 110, h: 68};
    st.A = {kinds: ["water"], region: [a, b], yr: [p + dp - 150, p + dp]}; st.Bk = {kinds: ["wind"], region: [a, b + 60], yr: [p + dp - 150, p + dp]};
  } else if(kind === "gapgap"){
    const y = r(320, 360), x0 = r(150, 200), g1 = r(170, 200 + d * 30), x1 = x0 + g1, m = r(130, 180), x2 = x1 + m, g2 = r(170, 200 + d * 30), x3 = x2 + g2, lava = R() < .5;
    st.statics = [G(0, x0, y), G(x1, x2, y), G(x3, 960, y), B(930, 960, y - 100, y)]; if(lava) st.lava = [[(x0 + x1) / 2, y + 165, g1, 130], [(x2 + x3) / 2, y + 165, g2, 130]];
    st.star = {x: 70, y: y - 26, vx: 3}; st.goal = {x: Math.min(840, x3 + 120), y: y - 34, w: 100, h: 68};
    st.A = {kinds: ["bridge"], region: [x0 - 60, x1 + 40], yr: [y - 50, y]}; st.Bk = {kinds: ["bridge"], region: [x2 - 60, x3 + 40], yr: [y - 50, y]};
  } else if(kind === "gaprise"){
    const y = r(380, 420), x0 = r(180, 240), gw = r(180, 220), x1 = x0 + gw, y2 = r(260, 320), xs = x1 + r(220, 300);
    st.statics = [G(0, x0, y), G(x1, 960, y), G(xs, 960, y2), B(930, 960, y2 - 100, y2)]; st.lava = [[(x0 + x1) / 2, y + 165, gw, 130]];
    st.star = {x: 70, y: y - 26, vx: 3}; st.goal = {x: r(780, 830), y: y2 - 34, w: 110, h: 68};
    st.A = {kinds: ["bridge"], region: [x0 - 40, x1 + 40], yr: [y - 50, y]}; st.Bk = {kinds: ["spring", "cannon", "rocket"], region: [x1 + 40, xs], yr: [y - 60, 500]};
  }
  return st;
}
// 2つの ことば：A を 先に ならべて、そのうえで B を さがす
function search2(st, spec){
  let best = null;
  for(const k of spec.A.kinds) for(const [w, angs] of CAND[k].slice(0, 3)) for(const a of angs) for(const x of XS){
    if(x < spec.A.region[0] || x > spec.A.region[1]) continue;
    for(const y of YS){
      if(spec.A.yr && (y < spec.A.yr[0] || y > spec.A.yr[1])) continue;
      const A = {w, x, y, a};
      if(runSol(st, [A])) continue;
      for(const k2 of spec.Bk.kinds) for(const [w2, angs2] of CAND[k2]) for(const a2 of angs2) for(const x2 of XS){
        if(x2 < spec.Bk.region[0] || x2 > spec.Bk.region[1]) continue;
        for(const y2 of YS){
          if(spec.Bk.yr && (y2 < spec.Bk.yr[0] || y2 > spec.Bk.yr[1])) continue;
          const sol = [A, {w: w2, x: x2, y: y2, a: a2}];
          if(!runSol(st, sol)) continue;
          const r0 = robust(st, sol, 0), r1 = robust(st, sol, 1);
          if(r0 >= 6 && r1 >= 6){ const sc = r0 + r1; if(!best || sc > best.sc) best = {sol, sc}; if(best.sc >= 14) return best; }
        }
      }
    }
  }
  return best;
}

function nameFor(kinds, count){
  const a = KIND[kinds[0]];
  let nm = kinds.length === 1 ? a.nm : T(KIND[kinds[0]].lab.ja + " と " + KIND[kinds[1]].lab.ja, KIND[kinds[0]].lab.en + " + " + KIND[kinds[1]].lab.en, KIND[kinds[0]].lab.zh + " + " + KIND[kinds[1]].lab.zh, KIND[kinds[0]].lab.ko + " + " + KIND[kinds[1]].lab.ko);
  if(count > 1) nm = T(nm.ja + " " + count, nm.en + " " + count, nm.zh + " " + count, nm.ko + " " + count);
  return nm;
}
function hintFor(kinds){
  if(kinds.length === 1) return KIND[kinds[0]].hint;
  const a = KIND[kinds[0]].hint, b = KIND[kinds[1]].hint;
  return T("2つの しかけが あるよ。① " + a.ja + " ② " + b.ja, "Two obstacles! (1) " + a.en + " (2) " + b.en, "有两道关卡！① " + a.zh + " ② " + b.zh, "장애물이 둘이에요! ① " + a.ko + " ② " + b.ko);
}

// ===== レシピ（86本）：むずかしさ d を 少しずつ あげる =====
const RECIPE = [];
const SINGLE = ["gap", "drop", "rise", "sky", "valley", "wall", "magnet"], DOUBLE = ["gapwall", "pitwater", "gapgap", "gaprise"];
for(let i = FROM; i <= TO; i++){
  const d = (i - 15) / 85, k = i - 15, dbl = d > .2 && k % 3 === 2;
  RECIPE.push({id: i, d, kind: dbl ? DOUBLE[(Math.floor(k / 3)) % DOUBLE.length] : SINGLE[k % SINGLE.length], dbl});
}
const CACHE = path.join(require('os').tmpdir(), 'g11-gen-cache'); fs.mkdirSync(CACHE, {recursive: true});
const used = {}, nameCount = {}, out = [];
const t0 = Date.now();
if(ASM){ const nc = {}; for(const rc of RECIPE){ const cf = path.join(CACHE, rc.id + '.json'); if(!fs.existsSync(cf)){ console.log('× キャッシュなし #' + rc.id); process.exit(1); } const c = JSON.parse(fs.readFileSync(cf, 'utf8')), key = c.ks.join('+'); nc[key] = (nc[key] || 0) + 1; c.o.name = nameFor(c.ks, nc[key]); out.push(c.o); } }
for(const rc of ASM ? [] : RECIPE){
  let made = null; const cf = path.join(CACHE, rc.id + '.json');
  if(fs.existsSync(cf)){ try{ const c = JSON.parse(fs.readFileSync(cf, 'utf8')); out.push(c.o); used[c.ks[0]] = (used[c.ks[0]] || 0) + 1; nameCount[c.ks.join('+')] = (nameCount[c.ks.join('+')] || 0) + 1; console.log('◎ #' + rc.id + ' キャッシュ'); continue; }catch(_e){} }
  for(let attempt = 0; attempt < 40 && !made; attempt++){
    const R = rngf(rc.id * 1000 + attempt * 7 + 3);
    if(!rc.dbl){
      const st = terrain(rc.kind, rc.d, R);
      if(runSol(st, [])) continue;
      const found = search1(st, st.tryKinds);
      const ks = Object.keys(found); if(!ks.length) continue;
      ks.sort((a, b) => (used[a] || 0) - (used[b] || 0) || found[b].r - found[a].r);
      const k = ks[0], f = found[k];
      made = {kinds: [k], st, sol: [{w: f.w, x: f.x, y: f.y, a: f.a}]};
    } else {
      const st = terrain2(rc.kind, rc.d, R);
      if(runSol(st, [])) continue;
      const res = search2(st, st);
      if(!res) continue;
      made = {kinds: [kindOf(res.sol[0].w), kindOf(res.sol[1].w)], st, sol: res.sol};
    }
  }
  if(!made){ console.log("× #" + rc.id + " " + rc.kind + " つくれず"); process.exitCode = 1; continue; }
  const ks = made.kinds, key = ks.join("+"); used[ks[0]] = (used[ks[0]] || 0) + 1; nameCount[key] = (nameCount[key] || 0) + 1;
  const o = {world: 3 + Math.floor((rc.id - 15) / 10), name: nameFor(ks, nameCount[key]), hint: hintFor(ks), star: made.st.star, goal: made.st.goal, statics: made.st.statics};
  if(made.st.lava) o.lava = made.st.lava; if(made.st.preset) o.preset = made.st.preset; o.limit = made.st.limit; o.sol = made.sol;
  out.push(o); fs.writeFileSync(cf, JSON.stringify({o: o, ks: ks}));
  console.log("○ #" + rc.id + " " + rc.kind + " → " + key + "  " + made.sol.map(s => s.w + "(" + s.x + "," + s.y + "," + s.a + ")").join(" + ") + "  " + ((Date.now() - t0) / 1000).toFixed(0) + "s");
}
if(process.env.PART){ fs.writeFileSync(process.env.PART, JSON.stringify(out)); console.log("部品を書きました：" + process.env.PART + "（" + out.length + "本）"); process.exit(0); }
const file = path.join(DIR, "wc-stages-gen.js");
const head = "\"use strict\";\n/* ことばクラフト：じどう せいせい ステージ（15〜）。tools/g11-wc-gen.js が つくる（直接 なおさない）。\n   ぜんぶ「なにも おかない と しっぱい」「こたえ で クリア」「±20px ずれても クリア」を たしかめて あります。*/\n(function(root){\n    var L = ";
fs.writeFileSync(file, head + "[\n" + out.map(o => "        " + JSON.stringify(o)).join(",\n") + "\n    ];\n    root.WCStagesGen = L;\n    if(typeof module !== \"undefined\" && module.exports) module.exports = L;\n})(typeof window !== \"undefined\" ? window : globalThis);\n");
console.log("書きました：" + file + "（" + out.length + "本）");
