// ===== ぜんぶの のりものの きせつの えんしゅつ（2026-12-06）=====
//  ・そらの いろ（きり・あかり）を きせつで ほんのり かえる（env() から seasonTint を よぶ）
//  ・がめんに きせつの ものが ひらひら：はる＝さくらの はなびら／なつ＝まぶしい ひかりの つぶ／あき＝おちば／ふゆ＝ゆき
//    ・うちゅうの のりもの（コスモ など）は ふわふわ ういた「ほしくず」（はる＝もも／なつ＝きん／あき＝だいだい／ふゆ＝みずいろ）
//  ・のりこむとき「きせつの ひとこと」を 1かい だす。 ひづけが せっていで かわって いる ときは 「📅」バッジも でる
//  ・チーズいせき・ゴースト・ギャラリーは それぞれ じぶんの きせつの えんしゅつが あるので、 ここでは なにも しない
//  ・⚙ せっていの「うごきを へらす」では ほとんど うごかさず、「省エネ」では だしません。 いきものは でません。
import {dfPeriod, dfMode, dfNow} from "./df-date.js";
import {LIGHT} from "./df-x-season-decor.js";
import {floorModels} from "./df-x-station-season.js";
import {SKY_PTS, MINE_PTS, BOAT_PTS, SPLASH_PTS, GHOST_PTS, SAFARI_PTS, SHIP_PTS, ROADS, ATTRACTIONS} from "./df-data.js";
export const SEAFX = {
    spring: {jp: "春", ic: "🌸", mul: [1.05, .99, 1.04], add: [.012, .0, .008], amb: [1.04, 1.0, 1.03], say: "🌸 春の えんしゅつ：さくらの はなびらが ひらひら まいおりるよ", cols: ["#ffc3d8", "#ffadc8", "#ffe0ea", "#ff9ec0"]},
    summer: {jp: "夏", ic: "🌻", mul: [1.06, 1.03, .92], add: [.018, .012, -.01], amb: [1.07, 1.04, .95], say: "🌻 夏の えんしゅつ：まぶしい おひさまの光が きらきら ゆれるよ", cols: ["#fff2a8", "#ffe070", "#ffffff", "#ffd24a"]},
    autumn: {jp: "秋", ic: "🍁", mul: [1.10, .96, .80], add: [.02, .0, -.02], amb: [1.08, .97, .84], say: "🍁 秋の えんしゅつ：あかや きいろの おちばが風に乗って まうよ", cols: ["#e8601a", "#d83a1a", "#f0b020", "#b8480a"]},
    winter: {jp: "冬", ic: "❄️", mul: [.95, 1.0, 1.10], add: [.0, .012, .035], amb: [.93, 1.0, 1.1], say: "❄️ 冬の えんしゅつ：しんしんと雪が ふって くるよ", cols: ["#ffffff", "#eaf6ff", "#cfe8ff", "#ffffff"]},
    christmas: {jp: "クリスマス", ic: "🎄", mul: [.97, .99, 1.07], add: [.01, .006, .028], amb: [.96, 1.0, 1.07], say: "🎄 クリスマスの えんしゅつ：雪と きらきらの ひかりが ふるよ", cols: ["#ffffff", "#eaf6ff", "#ffe9c0", "#ffffff"]},
    yearend: {jp: "年末", ic: "🔔", mul: [1.03, .96, 1.0], add: [.022, .002, .012], amb: [1.04, .97, .98], say: "🔔 年末の えんしゅつ：ちょうちんの あかりと 除夜の鐘で、今年を しめくくろう", cols: ["#ffffff", "#eaf6ff", "#ffd8a0", "#ffffff"]},
    newyear: {jp: "お正月", ic: "🎍", mul: [1.06, 1.0, .94], add: [.022, .004, -.006], amb: [1.05, 1.0, .95], say: "🎍 年始の えんしゅつ：門松と 金色の かみふぶきで 新年を お祝い！", cols: ["#ffd24a", "#ff4a3a", "#ffffff", "#ffb830"]}
};
const SNOWY = new Set(["winter", "christmas", "yearend"]);
const SPARK = {christmas: ["#ff5a5a", "#5aff8a", "#ffe27a", "#ffffff"], newyear: []};
const OWN = new Set(["cheese", "cheeseq", "ghost", "gh_pre", "gh_tour", "ghost_tour"]);      // じぶんの きせつが ある ゾーン
const SPACE = new Set(["space", "cosspace", "cos2cor", "ironbay", "cosbay", "mars", "jupiter", "saturn", "aurora", "aurora2", "skyx", "kaleido", "kagee", "wshow", "rewind", "kujira", "zerog", "koubou", "neon"]);   // うちゅう・おほしさま系
const ownRide = (id) => id === "cheese" || id === "ghost";
const scratch = {};
const clamp01 = (v) => v < 0 ? 0 : v > 1.6 ? 1.6 : v;
// env()：きせつの いろあいを のせた ゾーン（じぶんの きせつが ある ところは そのまま）
export function seasonTint(key, z, g){
    if(!z || OWN.has(key) || /^gh_|^ghost|^tower_cur$|^spl_cur$|^yar_dark$|^stn_in$/.test(key)) return z;   // ほかで まいフレーム かえて いる ものは さわらない
    const S = SEAFX[dfPeriod(g)], sp = SPACE.has(key) ? .45 : 1;
    const sc = scratch[key] || (scratch[key] = {o: {}, fog: [0, 0, 0], amb: [0, 0, 0]}), o = sc.o;
    Object.assign(o, z); o.fog = sc.fog; o.amb = sc.amb;
    for(let i = 0; i < 3; i++){ o.fog[i] = clamp01(z.fog[i] * (1 + (S.mul[i] - 1) * sp) + S.add[i] * sp); o.amb[i] = clamp01(z.amb[i] * (1 + (S.amb[i] - 1) * sp)); }
    return o;
}
// ---- がめんの ひらひら ----
let cv = null, cx = null, badge = null, P = [], W = 0, H = 0, lastT = 0, key = "", sayKey = "", g0 = null, vis = true;
const R = Math.random;
function cfg(){ try{ return (window.AREsettings && window.AREsettings.get()) || {}; }catch(_e){ return {}; } }
function mk(sea, space, init){
    const p = {x: R() * W, y: init ? R() * H : -12 - R() * 40, r: 0, a: R() * 6.28, va: (R() - .5) * 2, s: .6 + R() * .9, ph: R() * 6.28, c: SEAFX[sea].cols[Math.floor(R() * 4)]};
    if(space){ p.x = R() * W; p.y = R() * H; p.vx = (R() - .5) * 10; p.vy = -4 - R() * 8; p.life = R() * 6; p.s = .5 + R() * 1.3; return p; }
    if(SNOWY.has(sea)){ p.vy = 28 + R() * 40; p.vx = (R() - .5) * 14; p.s = 1 + R() * 1.6; }
    else if(sea === "newyear"){ p.vy = 24 + R() * 30; p.vx = (R() - .5) * 16; p.s = 1.1 + R() * 1.4; }
    else if(sea === "spring"){ p.vy = 22 + R() * 26; p.vx = 8 + R() * 18; p.s = 1 + R() * 1.2; }
    else if(sea === "autumn"){ p.vy = 26 + R() * 30; p.vx = 10 + R() * 22; p.s = 1.2 + R() * 1.5; }
    else { p.x = R() * W; p.y = init ? R() * H : R() * H; p.vx = 0; p.vy = -2 - R() * 5; p.life = R() * 6; p.s = .8 + R() * 1.8; }   // なつ：ひかりの つぶ
    return p;
}
function size(){ if(!cv) return; const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1); if(cv.width !== Math.round(w * d)){ cv.width = Math.round(w * d); cv.height = Math.round(h * d); } W = w; H = h; cx.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0); }
function shape(sea, p){
    cx.save(); cx.translate(p.x, p.y);
    if(sea === "spring"){ cx.rotate(p.a); cx.scale(1, .55 + .45 * Math.abs(Math.sin(p.ph))); cx.fillStyle = p.c; cx.beginPath(); cx.ellipse(0, 0, 5 * p.s, 3 * p.s, 0, 0, 6.283); cx.fill(); cx.fillStyle = "rgba(255,255,255,.5)"; cx.beginPath(); cx.ellipse(-1 * p.s, -.5 * p.s, 2.2 * p.s, 1.1 * p.s, 0, 0, 6.283); cx.fill(); }
    else if(sea === "autumn"){ cx.rotate(p.a); cx.scale(1, .5 + .5 * Math.abs(Math.sin(p.ph))); cx.fillStyle = p.c; cx.beginPath(); cx.moveTo(0, -6 * p.s); cx.lineTo(3.5 * p.s, -1 * p.s); cx.lineTo(6 * p.s, 0); cx.lineTo(3 * p.s, 3 * p.s); cx.lineTo(0, 7 * p.s); cx.lineTo(-3 * p.s, 3 * p.s); cx.lineTo(-6 * p.s, 0); cx.lineTo(-3.5 * p.s, -1 * p.s); cx.closePath(); cx.fill(); cx.strokeStyle = "rgba(90,40,10,.55)"; cx.lineWidth = .8; cx.beginPath(); cx.moveTo(0, -5 * p.s); cx.lineTo(0, 7 * p.s); cx.stroke(); }
    else if(SNOWY.has(sea)){ cx.fillStyle = p.c; cx.globalAlpha = .9; cx.beginPath(); cx.arc(0, 0, 1.6 * p.s, 0, 6.283); cx.fill(); }
    else if(sea === "newyear"){ cx.rotate(p.a); cx.scale(1, .45 + .55 * Math.abs(Math.sin(p.ph))); cx.fillStyle = p.c; cx.globalAlpha = .92; cx.fillRect(-2.6 * p.s, -1.6 * p.s, 5.2 * p.s, 3.2 * p.s); cx.fillStyle = "rgba(255,255,255,.45)"; cx.fillRect(-2.6 * p.s, -1.6 * p.s, 2.4 * p.s, 1.2 * p.s); }
    cx.restore();
}
function glow(sea, p, t){   // なつ・うちゅうの ひかりの つぶ
    const a = (.25 + .5 * Math.abs(Math.sin(p.ph + t * 1.3))) * (sea === "summer" ? .85 : .7), r = 6 * p.s;
    const gr = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, p.c); gr.addColorStop(1, "rgba(255,255,255,0)"); cx.globalAlpha = a; cx.fillStyle = gr; cx.beginPath(); cx.arc(p.x, p.y, r, 0, 6.283); cx.fill(); cx.globalAlpha = 1;
}
function ensure(){
    if(cv) return; cv = document.createElement("canvas"); cv.id = "dfSeaFx"; cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;display:none";
    const v = document.getElementById("view"); (v && v.parentNode ? v.parentNode : document.body).insertBefore(cv, v ? v.nextSibling : null); cx = cv.getContext("2d");
    badge = document.createElement("div"); badge.id = "dfSeaBadge"; badge.style.cssText = "position:fixed;left:6px;top:124px;z-index:5;pointer-events:none;font:700 12px/1 system-ui,sans-serif;color:#fff;background:rgba(20,30,60,.6);padding:4px 10px;border-radius:12px;display:none;white-space:nowrap";
    (document.body).appendChild(badge); addEventListener("resize", size); document.addEventListener("visibilitychange", () => { vis = !document.hidden; });
}
function curInfo(g){
    let id = null, env = g.zone || "center";
    if(g.mode === "ride" && g.ride){ id = g.ride.a && g.ride.a.id; const e = (g.ride.A && g.ride.A.env) || (g.ride.a && g.ride.a.env); if(e) env = e; }
    return {id, env};
}
function frame(now){
    requestAnimationFrame(frame); const g = g0; if(!g || !vis) return;
    const t = now / 1000, dt = Math.min(.1, t - lastT || .016); lastT = t;
    newYearMood(g, now);
    const c = cfg(), sea = dfPeriod(g), inf = curInfo(g), off = c.saver || g.inShop || inf.id && ownRide(inf.id) || OWN.has(inf.env);
    const mode = dfMode(g);
    if(badge){ const on = mode > 0 && g.mode !== "ride"; badge.style.display = on ? "block" : "none"; if(on) badge.textContent = "📅 " + SEAFX[sea].ic + " " + SEAFX[sea].jp + "の ひづけ（⚙ で もどせます）"; }
    // のりこむ ときの ひとこと
    if(g.mode === "ride" && g.ride && !off){ const k = (g.ride.a && g.ride.a.id) + ":" + sea; if(sayKey !== k && g.ride.a && g.ride.a.id){ sayKey = k; setTimeout(() => { try{ if(g.mode === "ride" && g.ui && g.ui.toast) g.ui.toast(SEAFX[sea].say, 3800); }catch(_e){} }, 1600); } }
    else if(g.mode !== "ride") sayKey = "";
    if(off || (g.mode !== "ride" && g.mode !== "walk" && g.mode !== "dismount")){ if(cv && cv.style.display !== "none") cv.style.display = "none"; return; }
    ensure(); if(cv.style.display === "none") cv.style.display = "block"; size();
    const space = SPACE.has(inf.env), calm = !!c.calm, want = calm ? 8 : (g.mode === "walk" ? 26 : (space ? 36 : 56)), k = sea + (space ? "s" : "");
    if(k !== key){ key = k; P = []; }
    while(P.length < want) P.push(mk(sea, space || sea === "summer", true)); if(P.length > want) P.length = want;
    cx.clearRect(0, 0, W, H);
    const wind = Math.sin(t * .4) * 10;
    for(const p of P){
        if(space || sea === "summer"){ p.x += (p.vx || 0) * dt; p.y += p.vy * dt; p.life += dt; if(p.y < -10 || p.x < -10 || p.x > W + 10){ Object.assign(p, mk(sea, true, true)); p.y = H + 8; } glow(sea, p, t); }
        else{ p.x += (p.vx + wind) * dt * (calm ? .3 : 1); p.y += p.vy * dt * (calm ? .3 : 1); p.a += p.va * dt; p.ph += dt * 2.2; if(!SNOWY.has(sea)) p.x += Math.sin(p.ph) * 12 * dt; if(p.y > H + 12 || p.x > W + 14 || p.x < -14){ Object.assign(p, mk(sea, false, false)); if(R() < .35) p.x = -8; } shape(sea, p); }
    }
    cx.globalAlpha = 1;
    if(sea === "christmas" && !space && !calm){   // クリスマス：あか・みどり・きんの ひかりの つぶが ゆっくり またたく（ゆっくり ゆれる だけ。 ちかちかは しない）
        for(let i = 0; i < 12; i++){ const px = (i * 97 + t * 6 * (1 + i % 3 * .3)) % W, py = ((i * 61) % H + Math.sin(t * .5 + i) * 14 + H) % H, c0 = SPARK.christmas[i % 4]; glow(sea, {x: px, y: py, c: c0, s: 1.3, ph: i * 1.7}, t); }
    }
    // なつ：うえから ひかりの おび
    if(sea === "summer" && !space && !calm){ const gr = cx.createLinearGradient(0, 0, W * .6, H * .5); gr.addColorStop(0, "rgba(255,244,190,.16)"); gr.addColorStop(1, "rgba(255,244,190,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, W, H); }
    if(SNOWY.has(sea) && !space){ const gr = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); gr.addColorStop(0, "rgba(220,240,255,0)"); gr.addColorStop(1, "rgba(220,240,255,.14)"); cx.fillStyle = gr; cx.fillRect(0, 0, W, H); }
}
// 年末・年始の ひとこと（1日1回）と 除夜の鐘（年末、パークを 歩いて いる とき ときどき）（2026-12-26）
let bellAt = 0, greetT = 0;
export function moodGreeting(g){
    const per = dfPeriod(g), d = dfNow(g);
    if(per === "yearend"){ const n = Math.round((new Date(d.getFullYear() + 1, 0, 1) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return "🔔 年末の ドリーム・フロンティア！ " + (n <= 1 ? "いよいよ 明日は " + (d.getFullYear() + 1) + "年！" : (d.getFullYear() + 1) + "年まで あと " + n + "日") + " よいお年を"; }
    if(per === "newyear") return "🎍 あけまして おめでとうございます！ " + d.getFullYear() + "年も よろしくね";
    return "";
}
function newYearMood(g, now){
    const walk = g.mode === "walk" && !g.entry && !g.inShop && g.ui && !g.ui.busy();
    if(!walk){ bellAt = Math.max(bellAt, now + 7000); greetT = 0; return; }
    const per = dfPeriod(g); if(per !== "yearend" && per !== "newyear") return;
    if(!greetT) greetT = now + 4500;
    else if(now > greetT){ greetT = Infinity; const k = per + ":" + dfNow(g).toDateString(); let seen = ""; try{ seen = sessionStorage.getItem("df_mood"); sessionStorage.setItem("df_mood", k); }catch(_e){} if(seen !== k){ g.ui.toast(moodGreeting(g), 4600); g.sfx(per === "newyear" ? "taiko" : "joya"); bellAt = now + 26000; } }
    if(per === "yearend" && now > bellAt){ bellAt = now + 24000; g.sfx("joya"); }
}
export function seasonFxInit(g){ g0 = g; g.__seaTint = seasonTint; requestAnimationFrame(frame); }

// ---- のっている あいだの 3D の きせつの ひかり（2026-12-21）----
//  せかいに ならんだ「ひかりの つぶ」の あみ（かくし 3D）。 のりものが すすむと うしろへ ながれて いくので、 おくゆきが でる。
//  かたい ものは だしません（ひかり だけ）。 ゆっくり またたく だけで、 ちかちかは しない。 省エネでは だしません。
const fr = (v) => v - Math.floor(v);
const hh = (a, b, c, d) => fr(Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + d * 19.3) * 43758.5453);
const SKIP_RIDE = new Set(["cheese", "ghost", "drop"]);
const FALL = {christmas: 1.0, yearend: .9, newyear: .6, winter: 1.1, spring: .8, summer: -.18, autumn: .9};
const WHITE = {christmas: [1, 1, 1], winter: [1, 1, 1], spring: [1, .95, .97], yearend: [1, .93, .82], newyear: [1, .96, .85], summer: [1, .98, .85], autumn: [1, .85, .6]};
export function rideSeasonDyn(g, D){
    const R = g.ride; if(!R || !R.a || g.mode !== "ride" || R.a.kind === "queue" || SKIP_RIDE.has(R.a.id)) return;
    const c = cfg(); if(c.saver) return;
    let eye; try{ eye = g.camera().eye; }catch(_e){ return; } if(!eye) return;
    const per = dfPeriod(g), LC = LIGHT[per], T = g.t, cell = 6.5, cy = 5, N = c.calm ? 10 : 30, fall = FALL[per], W = WHITE[per];
    const ix0 = Math.floor(eye[0] / cell), iz0 = Math.floor(eye[2] / cell), iy0 = Math.floor(eye[1] / cy); let n = 0;
    for(let dy = -2; dy <= 2 && n < N; dy++) for(let dx = -3; dx <= 3 && n < N; dx++) for(let dz = -3; dz <= 3 && n < N; dz++){
        const ix = ix0 + dx, iz = iz0 + dz, iy = iy0 + dy, h = hh(ix, iy, iz, 1); if(h > .2) continue;
        const ph = fr((hh(ix, iy, iz, 3)) - T * fall / cy), x = (ix + hh(ix, iy, iz, 2)) * cell + Math.sin(T * .6 + h * 40) * .7, y = (iy + ph) * cy, z = (iz + hh(ix, iy, iz, 4)) * cell + Math.cos(T * .5 + h * 30) * .7;
        const d = Math.hypot(x - eye[0], y - eye[1], z - eye[2]); if(d > 21 || d < 2.2) continue;
        const k = Math.min(1, (21 - d) / 7) * Math.min(1, (d - 2.2) / 2) * Math.min(1, ph * 6) * Math.min(1, (1 - ph) * 6);
        const col = hh(ix, iy, iz, 5) < .45 ? W : LC[Math.floor(hh(ix, iy, iz, 6) * LC.length)], sz = .38 + hh(ix, iy, iz, 7) * .5;
        D.push({s: "glow", x, y, z, w: sz, h: sz, c: col, a: k * (.4 + .3 * Math.sin(T * 1.3 + h * 90))}); n++;
    }
}

// ===== パークの なかを はしる のりもの（スカイ・ライナー／クリスタル・マイン／ムーンシップ）の みちばたの きせつの おきもの（2026-12-21）=====
//  どの おきものも、 もう ある 木・たてもの・かざり・みち・ほかの レールから はなれた ばしょだけ。 ライドが はじまる ときに 一度だけ さがす。
const RSLOT = {}, TRK = [SKY_PTS, MINE_PTS, BOAT_PTS, SPLASH_PTS, GHOST_PTS, SAFARI_PTS, SHIP_PTS];
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz; let t = L2 ? ((x - a[0]) * dx + (z - a[1]) * dz) / L2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
function rideSlots(g, id){
    if(RSLOT[id]) return RSLOT[id]; const pa = g.paths && g.paths[id], W = g.world; if(!pa || !W) return RSLOT[id] = [];
    const mine = pa.pts.filter((_, i) => i % 3 === 0), out = [];
    const blocked = (x, z) => {
        if(x < -108 || x > 108 || z < -120 || z > 102) return true;
        for(const r of ROADS){ if(segD(x, z, [r[0], r[1]], [r[2], r[3]]) < r[4] / 2 + 2.6) return true; }
        for(const T of TRK) for(let i = 0; i < T.length; i++) if(segD(x, z, T[i], T[(i + 1) % T.length]) < 6.5) return true;
        for(const q of mine) if(Math.hypot(q[0] - x, q[2] - z) < 6) return true;
        for(const q of W.solids) if(Math.hypot(x - q.x, z - q.z) < q.r + 2.4) return true;
        for(const q of W.props){ const r = Math.max((q.w || 0) / 2 * .8, (q.h || 0) * .3, .6) + 2.0; if(Math.abs(q.x - x) < r && Math.abs(q.z - z) < r && Math.hypot(q.x - x, q.z - z) < r) return true; }
        for(const a of ATTRACTIONS) if(a.board && Math.hypot(x - a.board.x, z - a.board.z) < (a.board.r || 3.6) + 5) return true;
        { const rr = Math.hypot(x, z - 2); for(let i = 0; i < 6; i++) if(Math.abs(rr - (5 + i * 1.7) * 1.7) < 3.2) return true; }   // まわる おきゃくさんの みちを よける
        for(const q of out) if(Math.hypot(q.x - x, q.z - z) < 5.5) return true;
        return false; };
    for(let s = 4, i = 0; s < pa.total && out.length < 140; s += 7, i++){ const P = pa.at(s), Q = pa.at(s + 1.5), yaw = Math.atan2(Q[0] - P[0], Q[2] - P[2]), sd0 = i % 2 ? -1 : 1;
        for(const sd of [sd0, -sd0]){ let ok = false; for(const lat of [6, 8, 10.5, 13]){ const x = P[0] + Math.cos(yaw) * sd * lat, z = P[2] - Math.sin(yaw) * sd * lat; if(blocked(x, z)) continue; out.push({x, z, yaw: (i * 1.9) % 6.28, s}); ok = true; break; } if(ok) break; } }
    return RSLOT[id] = out;
}
export function rideSideDyn(g, D){
    const R = g.ride; if(!R || !R.a || g.mode !== "ride" || R.xm || R.a.kind !== "track" || SKIP_RIDE.has(R.a.id)) return;
    const c = cfg(); if(c.saver) return; let eye; try{ eye = g.camera().eye; }catch(_e){ return; } if(!eye) return;
    const per = dfPeriod(g), FL = floorModels(per), LC = LIGHT[per], T = g.t, sl = rideSlots(g, R.a.id); let n = 0;
    for(let i = 0; i < sl.length && n < 26; i++){ const q = sl[i], d = Math.hypot(q.x - eye[0], q.z - eye[2]); if(d > 70) continue; n++; const sc = 1.15 + ((i * 7) % 5) * .05;
        D.push({m: FL[i % 3], x: q.x, y: 0, z: q.z, yaw: q.yaw, sx: sc, sy: sc, sz: sc}); if(d < 40) D.push({s: "glow", x: q.x, y: 1.4, z: q.z, w: 1.6, h: 1.6, c: LC[i % LC.length], a: .28 * (.75 + .25 * Math.sin(T * 2 + i))}); }
}
