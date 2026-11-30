// ===== のりこみの 演出（2026-11-26）=====
// アトラクションごとに、「のりばの ようす」を はっきり 見せる。
//   ・s:"move" ＝ のりものは とまらずに ゆっくり うごきつづけている。うごく ゆかに あわせて「1、2の 3！」で のりこむ
//   ・s:"stop" ＝ のりものが 1だいずつ ゆっくり ちかづいて きて、のりばに ぴたっと とまる。とびらが ひらいて のりこみ、あんぜんバーが おりて、しゅっぱつ
// 1回目・2回目は ぜんぶ 見せて、3回目からは みじかい版（約3びょう）。E（または 画面の ⏩）で とばせる。Fn / Q で やめる（コインは へらない）。
// オートプレイ中は 演出を とばす。のりものの 中の ようす（ride）は ここでは かえない。

// ic：絵文字／veh：のりものの よびかた／tail：しゅっぱつ前の ひとこと
export const BOARD = {
    ghost:    {s: "move", ic: "🕯️", veh: "ゴンドラ", tail: "くらい おやしきへ ゆっくり すすむよ…"},
    fairy:    {s: "move", ic: "🧚", veh: "おとぎの のりもの", tail: "ひかりの もりへ しゅっぱつ！"},
    boat:     {s: "move", ic: "🏮", veh: "ランタンの ボート", tail: "ゆらゆら、みなもを すべりだすよ"},
    splash:   {s: "move", ic: "🐦", veh: "ことりの ボート", tail: "みずしぶきに ちゅうい！ ピヨが あんない するよ"},
    safari:   {s: "move", ic: "🦒", veh: "サファリ・カー", tail: "ふしぎな いきものたちに あいに いこう"},
    sky:      {s: "move", ic: "🚠", veh: "スカイ・ゴンドラ", tail: "そらの さんぽに しゅっぱつ！"},
    ship:     {s: "move", ic: "🚀", veh: "ムーンシップ", tail: "ふわっと ういて、つきの みちへ"},
    wheel:    {s: "move", ic: "🎡", veh: "ゴンドラ", tail: "ゆっくり ゆっくり、そらへ のぼるよ"},
    carousel: {s: "stop", ic: "🎠", veh: "おうま", tail: "おんがくに あわせて まわりだすよ"},
    balloon:  {s: "stop", ic: "🎈", veh: "バルーンの かご", tail: "ふわっと ういて いくよ"},
    drop:     {s: "stop", ic: "🗼", veh: "ドロップの せき", tail: "ゆっくり うえへ…（まんなかで ドキドキ！）"},
    swing:    {s: "stop", ic: "🪁", veh: "ブランコ", tail: "ゆるやかに まわりながら のぼるよ"},
    spinner:  {s: "stop", ic: "☕", veh: "カップ", tail: "ハンドルを まわして くるくる！"},
    mine:     {s: "stop", ic: "💎", veh: "トロッコ", tail: "クリスタルの どうくつへ ガタンゴトン！"},
    worldjet: {s: "stop", ic: "✈️", veh: "ジェット", tail: "せかいの そらへ テイクオフ！"},
    sweets:   {s: "stop", ic: "🍬", veh: "ブラスター・カー", tail: "あまい まちへ しゅっぱつ！"},
    aurora:   {s: "stop", ic: "🌌", veh: "ウイング", tail: "オーロラの そらを とぶよ"},
    shoot:    {s: "stop", ic: "⭐", veh: "シューティング・カー", tail: "まとを ねらって、よーい…！"},
    cosmo:    {s: "move", ic: "🛰️", veh: "コスモ・シャトル", tail: "ワープの じゅんび、いいかな？"},
    egg:      {s: "move", ic: "🥚", veh: "たまご がたの ふね", tail: "たまごを だいじに、しゅっぱつ！"},
    loop:     {s: "stop", ic: "🌀", veh: "ループの せき", tail: "ぐるりと まわる じゅんび、いいかな？"}
};
export const boardInfo = (a) => (a && BOARD[a.id]) || null;
export const BOARD_IDS = Object.keys(BOARD);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u);
const wrap = (d) => { while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI; return d; };

let cssDone = false;
function css(){
    if(cssDone) return; cssDone = true;
    const st = document.createElement("style"); st.id = "dfBoardCss";
    st.textContent =
        "#dfBoard{position:fixed;inset:0;z-index:7;pointer-events:none;font-family:inherit;overflow:hidden}" +
        "#dfBoard .bt{position:absolute;left:50%;top:9%;transform:translateX(-50%);background:rgba(32,24,80,.86);border:2px solid #ffd76a;border-radius:16px;padding:8px 20px;font-weight:900;font-size:clamp(15px,3.2vw,22px);color:#fff;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}" +
        "#dfBoard .bc{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);width:min(760px,92vw);text-align:center;background:rgba(255,250,240,.94);color:#2a1e50;border:3px solid #2a1e50;border-radius:18px;padding:12px 16px;font-weight:800;font-size:clamp(15px,3vw,21px);line-height:1.5;opacity:0;transition:opacity .25s}" +
        "#dfBoard .bc.on{opacity:1}" +
        "#dfBoard .bn{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) scale(1);font-weight:900;font-size:clamp(70px,18vw,150px);color:#fff;text-shadow:0 5px 0 #ff6a9a,0 0 26px #ffd76a;opacity:0}" +
        "#dfBoard .bn.pop{animation:dfbpop .6s ease-out}" +
        "@keyframes dfbpop{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}25%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}100%{opacity:0;transform:translate(-50%,-50%) scale(1)}}" +
        "#dfBoard .belt{position:absolute;left:-5%;right:-5%;bottom:0;height:20vh;opacity:0;transition:opacity .4s;transform:perspective(520px) rotateX(48deg);transform-origin:50% 100%;background:repeating-linear-gradient(90deg,#3a3358 0,#3a3358 46px,#4a4270 46px,#4a4270 48px),#3a3358;border-top:10px solid #ffd76a;box-shadow:inset 0 0 0 4px #1d1838}" +
        "#dfBoard .belt:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,215,106,.55) 0,rgba(255,215,106,.55) 14px,transparent 14px,transparent 96px);animation:dfbelt .55s linear infinite}" +
        "#dfBoard .belt.on{opacity:1}" +
        "@keyframes dfbelt{to{background-position:-96px 0}}" +
        "#dfBoard .bar{position:absolute;left:3%;right:3%;top:-14%;height:11vh;border-radius:30px;background:linear-gradient(#e8ecf8,#9aa3c4 55%,#6a7298);border:4px solid #3a3358;box-shadow:0 12px 20px rgba(0,0,0,.45);transition:top .55s cubic-bezier(.3,1.5,.5,1)}" +
        "#dfBoard .bar.down{top:66%}" +
        "#dfBoard .bar:after{content:'';position:absolute;left:50%;top:20%;width:18%;height:60%;transform:translateX(-50%);border-radius:14px;background:linear-gradient(#ffd76a,#e0a020)}" +
        "#dfBoard .dr{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#4a4270,#2b2550);transition:transform .9s cubic-bezier(.6,0,.3,1);opacity:.96}" +
        "#dfBoard .dl{left:0;border-right:6px solid #ffd76a}#dfBoard .dr2{right:0;border-left:6px solid #ffd76a;background:linear-gradient(270deg,#4a4270,#2b2550)}" +
        "#dfBoard .dl.open{transform:translateX(-100%)}#dfBoard .dr2.open{transform:translateX(100%)}" +
        "#dfBoard .wh{position:absolute;inset:0;background:#fff;opacity:1;transition:opacity .9s ease-out;pointer-events:none}#dfBoard .wh.off{opacity:0}" +
        "#dfBoard .bs{position:absolute;right:12px;bottom:25%;pointer-events:auto;cursor:pointer;background:rgba(32,24,80,.86);border:2px solid #fff;border-radius:14px;padding:6px 14px;font-weight:800;font-size:clamp(13px,2.8vw,17px);color:#fff}";
    document.head.appendChild(st);
}
const el = (cls, text) => { const d = document.createElement("div"); d.className = cls; if(text !== undefined) d.textContent = text; return d; };

// 1回ぶんの 演出
export class BoardScene{
    constructor(g, a, info, short){
        this.g = g; this.a = a; this.info = info; this.short = !!short; this.t = 0; this.done = false; this.k = 0; this.skipReq = false;
        this.yaw0 = g.yaw; const c = a.c || (a.board ? [a.board.x, a.board.z - 1] : null);
        this.faceYaw = c ? Math.atan2(c[0] - g.x, c[1] - g.z) : g.yaw;
        if(c && Math.hypot(c[0] - g.x, c[1] - g.z) < 2) this.faceYaw = g.yaw;           // ほとんど 同じ場所なら 向きは かえない
        css();
        const r = this.root = el(""); r.id = "dfBoard";
        this.title = el("bt", info.ic + "  " + a.n + "  の のりば");
        this.cap = el("bc"); this.num = el("bn");
        r.appendChild(this.title);
        if(info.s === "move"){ this.belt = el("belt"); r.appendChild(this.belt); }
        else{ this.dl = el("dr dl"); this.dr = el("dr dr2"); r.appendChild(this.dl); r.appendChild(this.dr); this.bar = el("bar"); r.appendChild(this.bar); }
        r.appendChild(this.num); r.appendChild(this.cap);
        this.skipBtn = el("bs", "⏩ とばす（E）"); this.skipBtn.addEventListener("click", () => { this.skipReq = true; });
        this.skipBtn.addEventListener("touchstart", (e) => { this.skipReq = true; e.preventDefault(); }, {passive: false});
        r.appendChild(this.skipBtn);
        document.body.appendChild(r); document.body.classList.add("boarding");
        // 時刻（びょう）ごとの できごと
        const v = info.veh, ev = [];
        if(info.s === "stop"){
            if(this.short) ev.push([.2, "say", v + "が ぴたっと とまったよ！"], [.3, "sfx", "bell"], [1.0, "doors"], [1.6, "say", "せきに すわって… バーが おりるよ"], [1.9, "seat"], [2.2, "bar"], [3.2, "say", info.tail], [3.9, "end"]);
            else ev.push([.2, "say", v + "が ゆっくり ちかづいて きたよ…"], [.4, "sfx", "bell"], [2.0, "say", "ぴたっ！ と のりばに とまったよ（1だいずつ とまるから あわてなくて だいじょうぶ）"], [2.0, "brake"], [3.0, "doors"], [3.1, "say", "とびらが ひらいた！ さあ、のりこもう"], [4.4, "say", "せきに すわって… あんぜんバーが おりるよ"], [4.6, "seat"], [4.9, "bar"], [6.0, "say", "「いってらっしゃい！」  " + info.tail], [7.1, "end"]);
        }else{
            if(this.short) ev.push([.2, "belt"], [.3, "say", v + "は とまらずに うごいているよ"], [1.2, "n", "1"], [1.8, "n", "2"], [2.4, "n", "3"], [2.9, "hop"], [3.3, "seat"], [3.5, "say", info.tail], [4.2, "end"]);
            else ev.push([.2, "belt"], [.3, "say", v + "は とまらずに ゆっくり うごきつづけているよ！"], [2.4, "say", "うごく ゆかに あわせて、あしもとを みて… 「1、2の 3！」で のりこもう"], [4.0, "n", "1"], [4.7, "n", "2"], [5.4, "n", "3"], [5.9, "hop"], [6.3, "seat"], [6.5, "say", "のれた！  " + info.tail], [7.6, "end"]);
        }
        this.ev = ev; this.endAt = ev[ev.length - 1][0];
    }
    say(t){ this.cap.textContent = t; this.cap.classList.add("on"); }
    fire(e){
        const [, k, x] = e;
        if(k === "say") this.say(x);
        else if(k === "sfx") this.g.sfx(x);
        else if(k === "belt"){ this.belt.classList.add("on"); this.g.sfx("belt"); }
        else if(k === "n"){ this.num.textContent = x; this.num.classList.remove("pop"); void this.num.offsetWidth; this.num.classList.add("pop"); this.g.sfx("ok"); }
        else if(k === "hop"){ this.hopAt = this.t; this.g.sfx("door"); }
        else if(k === "brake"){ this.brakeAt = this.t; this.g.sfx("door"); }
        else if(k === "doors"){ this.dl.classList.add("open"); this.dr.classList.add("open"); this.g.sfx("door"); }
        else if(k === "seat"){ this.seated = true; try{ this.g.ui.el.frame.className = "veh-" + (this.a.vehicle || this.a.kind || this.a.mode || ""); this.g.ui.el.frame.style.opacity = "1"; }catch(_e){} this.g.sfx("clack"); }
        else if(k === "bar"){ this.bar.classList.add("down"); setTimeout(() => this.g.sfx("clack"), 420); }
        else if(k === "end") this.done = true;
    }
    update(dt, canSkip){
        this.t += dt;
        while(this.k < this.ev.length && this.ev[this.k][0] <= this.t) this.fire(this.ev[this.k++]);
        if(canSkip && this.t > .7 && this.skipReq){ this.skipReq = false; this.done = true; }
        if(this.t > this.endAt + .2) this.done = true;
        return this.done;
    }
    // のりばの 中の カメラ（歩いていたときの 視点から、すこしだけ うごかす）
    camera(base){
        const t = this.t, c = {eye: base.eye.slice(), yaw: base.yaw, pitch: base.pitch, fov: base.fov};
        c.yaw = this.yaw0 + wrap(this.faceYaw - this.yaw0) * ease(clamp(t / 1.1, 0, 1));
        c.pitch = lerp(base.pitch, -.1, ease(clamp(t / 1.1, 0, 1)));
        if(this.info.s === "move"){
            const u = clamp((t - .3) / 5.6, 0, 1), fw = [Math.sin(c.yaw), Math.cos(c.yaw)], d = (this.short ? .35 : .55) * u * (this.short ? 3 : 6) * .6;
            c.eye[0] += fw[0] * d; c.eye[2] += fw[1] * d; c.eye[1] += Math.sin(t * 6.5) * .012 * clamp(t / .6, 0, 1);
            if(this.hopAt !== undefined){ const h = clamp((t - this.hopAt) / .5, 0, 1); c.eye[1] += Math.sin(h * Math.PI) * .28; c.pitch -= Math.sin(h * Math.PI) * .06; }
        }else if(this.brakeAt !== undefined){
            const h = t - this.brakeAt; if(h >= 0 && h < 1.2){ c.pitch += Math.sin(h * 9) * Math.exp(-h * 3.5) * .05; c.eye[1] += Math.sin(h * 9) * Math.exp(-h * 3.5) * .02; }
        }
        return c;
    }
    destroy(keepFrame){
        document.body.classList.remove("boarding");
        if(this.root.parentNode) this.root.parentNode.removeChild(this.root);
        if(!keepFrame){ try{ this.g.ui.el.frame.className = ""; this.g.ui.el.frame.style.opacity = ""; }catch(_e){} }
        else { try{ this.g.ui.el.frame.style.opacity = ""; }catch(_e){} }
    }
}

// ===== おりる ときの 演出（2026-11-29）=====
// どの アトラクションも「ゴール → のりばに もどる → ぴたっと とまる → バーが あがる／ドアが ひらく → おりる」の じゅんで おわる。
//   ・のりものが とちゅうの 変な ところで とまって、とつぜん のりばに ワープ する、を しない。
//   ・s:"move" ＝ うごく ゆかの のりば（ゆっくり すすみながら あしもとを みて おりる）／ s:"stop" ＝ ぴたっと とまって から おりる
//   ・ライドの なかに じぶんの 降り場が ある もの（own:true）は、でぐちから そとへ でる みじかい 場面だけ。
//   ・1・2回目は ぜんぶ、3回目から（と オートプレイ）は みじかい版。E / ⏩ で とばせる。
// BOARD に ない アトラクション（チーズいせき・カート・ジャンプ・ミラー・リズム）の ぶん
const DM_EXTRA = {
    cheese: {s: "stop", ic: "🧀", veh: "チーズ・ジープ", own: true, tail: "おたからの チーズ、また あいに きてね"},
    kart:   {s: "stop", ic: "🏁", veh: "ランナー・カート", tail: "ピットに もどって きたよ"},
    jump:   {s: "stop", ic: "☁️", veh: "ふわふわ ステージ", own: true, tail: "ゆっくり じめんに おりたよ"},
    maze:   {s: "stop", ic: "🪞", veh: "ミラーの とびら", own: true, tail: "でぐちの ひかりが まぶしいね"},
    rhythm: {s: "stop", ic: "🎵", veh: "ステージの エレベーター", own: true, tail: "ライブ、さいこうだったね！"}
};
// おりる ときの ひとこと（BOARD の tail は「しゅっぱつ」の ひとこと なので つかわない）／ステージから うごかない ゲームは「でぐち型」
const DM_TAIL = {carousel: "たのしかったね！ おうまさん、ありがとう", wheel: "いい けしきだったね！", balloon: "ふわふわ、いい きもちだったね", mine: "キラキラの どうくつ、すごかったね！", sky: "そらの さんぽ、さいこう！", drop: "ドキドキしたね！ あしが ふわふわ…",
    swing: "くるくる、たのしかった！", ghost: "こわかった？ また おいでね…ひひひ", boat: "ゆらゆら、いい きもちだったね", splash: "びしょぬれ？ かぜを ひかないでね！", shoot: "なんこ あたったかな？ ブースから おりるよ", safari: "どうぶつたち、またね！",
    fairy: "ひかりの もりの おはなし、おしまい", ship: "つきの みち、ありがとう！", spinner: "めが まわった〜！", cosmo: "ワープの たび、おつかれさま！", egg: "たまごが ぶじに とどいたね！", worldjet: "せかい いっしゅう、おつかれさま！", sweets: "あまい まちを ありがとう！",
    aurora: "オーロラの そら、また とぼうね", loop: "ぐるぐる、すごかったね！"};
const DM_OWN = {shoot: true, splash: true};
export const dismountInfo = (a) => { const b = BOARD[a.id] || DM_EXTRA[a.id] || {}; const o = Object.assign({s: "stop", ic: "🎢", veh: "のりもの"}, b); o.tail = DM_TAIL[a.id] || (DM_EXTRA[a.id] && DM_EXTRA[a.id].tail) || "ありがとう！"; if(DM_OWN[a.id]) o.own = true; return o; };
export const DM_IDS = Object.keys(BOARD).concat(Object.keys(DM_EXTRA));

// のりばへ はいって くる ほうこう（のりものが きた ほうから、のりばの 中心へ むかう）。かべ・みずうみ・まわりの たてものを さけて えらぶ
// ぶつかる ものの 一覧：かべ・たてもの（solids）と、かんばん・かざりの 絵（props）
export function obstacles(g){
    const W = g.world; if(W._dmObs) return W._dmObs;
    const o = W.solids.map((s) => ({x: s.x, z: s.z, r: s.r}));
    for(const p of (W.props || [])){ if(typeof p.x !== "number" || typeof p.z !== "number") continue; const r = p.w ? 1.2 : Math.max(.7, (p.h || 2) * .16); /* 横に ひろい 建物の 絵は うすい 板なので 半径は 小さく */ o.push({x: p.x, z: p.z, r}); }
    return W._dmObs = o;
}
function clearLine(g, bx, bz, ang, L){
    const W = g.world, dx = Math.sin(ang), dz = Math.cos(ang);
    for(const s of obstacles(g)) if(Math.hypot(bx - s.x, bz - s.z) < s.r + .3) return false;   // とまる ところ そのものが かんばん・たてものの 中なら だめ
    for(let i = 0; i <= 8; i++){
        const k = L * (1 - i / 8), x = bx - dx * k, z = bz - dz * k;
        if(x < W.bounds.x0 + 1 || x > W.bounds.x1 - 1 || z < W.bounds.z0 + 1 || z > W.bounds.z1 - 1) return false;
        if(x > -28 && x < 36 && z > 62.5 && z < 96) return false;
        for(const s of obstacles(g)){ const e = Math.hypot(x - s.x, z - s.z), eb = Math.hypot(bx - s.x, bz - s.z); if(e < Math.min(s.r + .55, eb - .02)) return false; }   // のりばの 中心が すでに ぎりぎりの ものは、それより ちかづかない
    }
    return true;
}
export const STOP_OFF = 2.4;   // のりばの かんばん（中心に ある）の てまえで とまる きょり
export function approachDir(g, a, L){
    // ang ＝ のりばで むいている むき（のりこみの ときと おなじ：アトラクションの ほうを むく）。のりものは その うしろ（かべの ない あいている がわ）から はいって きて、かんばんの てまえ（stop）で とまる
    const b = a.board, c = a.c || [b.x, b.z - 1];
    let base = Math.atan2(c[0] - b.x, c[1] - b.z); if(Math.hypot(c[0] - b.x, c[1] - b.z) < 2) base = Math.PI;
    for(const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8]){
        const ang = base + k * Math.PI / 8, sx = b.x - Math.sin(ang) * STOP_OFF, sz = b.z - Math.cos(ang) * STOP_OFF;
        if(clearLine(g, sx, sz, ang, L)) return {ang, L, stop: [sx, sz]};
    }
    return {ang: base, L: 0, stop: [b.x, b.z]};   // どの ほうこうも ふさがっている とき：うごかずに（その場で）ぴたっと とまった ことに する
}

export class DismountScene{
    // o: {ok:ほんとに ゴール したか, short:みじかい版}
    constructor(g, a, info, o){
        this.g = g; this.a = a; this.info = info; this.ok = !!o.ok; this.short = !!o.short; this.t = 0; this.done = false; this.k = 0; this.skipReq = false;
        const own = !!info.own, move = info.s === "move" && !own;
        let L0 = own ? 0 : (this.short ? 4.2 : 6.5);
        const ap = approachDir(g, a, L0);
        this.ang = ap.ang; this.L = ap.L; this.stop = ap.stop; this.own = own; this.move = move; this.outYaw = own ? ap.ang + Math.PI : ap.ang + Math.PI; if(own) this.ang = this.outYaw;
        this.Ta = this.L > 0 ? (this.short ? 2.2 : 4.0) : .01;      // のりばに はいって くる じかん（いきおいは だんだん おそく）
        css();
        const r = this.root = el(""); r.id = "dfBoard"; r.classList.add("dm");
        this.title = el("bt", info.ic + "  " + a.n + "  の のりば");
        this.cap = el("bc"); this.num = el("bn"); this.white = el("wh");
        r.appendChild(this.title);
        if(move){ this.belt = el("belt on"); r.appendChild(this.belt); }
        else if(!own){ this.bar = el("bar down"); r.appendChild(this.bar); }
        r.appendChild(this.white); r.appendChild(this.cap);
        this.skipBtn = el("bs", "⏩ とばす（E）"); this.skipBtn.addEventListener("click", () => { this.skipReq = true; });
        this.skipBtn.addEventListener("touchstart", (e) => { this.skipReq = true; e.preventDefault(); }, {passive: false});
        r.appendChild(this.skipBtn);
        document.body.appendChild(r); document.body.classList.add("boarding");
        // 絵：のりものの ふち（のりもの ごとの カバー）を 見せて、おりる ときに 消す
        try{ g.ui.el.frame.className = "veh-" + (a.vehicle || a.kind || a.mode || ""); g.ui.el.frame.style.opacity = "1"; }catch(_e){}
        const v = info.veh, Ta = this.Ta, ev = [[.02, "unwhite"]];
        if(own){
            ev.push([.3, "say", this.ok ? "でぐちから そとへ でるよ。 おつかれさま！" : "でぐちから そとへ でるよ"], [.4, "sfx", "door"], [1.4, "out"], [1.6, "say", info.tail], [2.9, "end"]);
        }else if(move){
            ev.push([.2, "say", this.ok ? "おつかれさま！ " + v + "が のりばに もどってきたよ" : v + "が のりばに もどるよ"], [.6, "sfx", "belt"], [Ta + .2, "say", "うごく ゆかに あわせて、あしもとを みて おりよう"], [Ta + 1.6, "hop"], [Ta + 1.7, "sfx", "door"], [Ta + 1.9, "out"], [Ta + 2.3, "say", info.tail], [Ta + 3.0, "end"]);
        }else{
            if(this.short) ev.push([.2, "say", this.ok ? "おつかれさま！ のりばに もどってきたよ" : "のりばに もどるよ"], [.5, "sfx", "bell"], [Ta - .1, "sfx", "door"], [Ta + .3, "say", v + "が ぴたっと とまったよ"], [Ta + .7, "barup"], [Ta + 1.5, "hop"], [Ta + 1.6, "sfx", "door"], [Ta + 1.8, "out"], [Ta + 2.6, "end"]);
            else ev.push([.2, "say", this.ok ? "おつかれさま！ " + v + "が ゆっくり のりばに もどってきたよ…" : v + "が ゆっくり のりばに もどるよ…"], [.5, "sfx", "bell"], [Ta - .2, "say", "ぴたっ…！ ぶじ とうちゃく！"], [Ta - .1, "sfx", "door"], [Ta + .8, "barup"], [Ta + 1.5, "say", "バーが あがったよ。 あしもとに ちゅうい して おりてね"], [Ta + 2.8, "hop"], [Ta + 2.9, "sfx", "door"], [Ta + 3.1, "out"], [Ta + 3.4, "say", info.tail], [Ta + 4.6, "end"]);
        }
        this.ev = ev; this.endAt = ev[ev.length - 1][0];
    }
    say(t){ this.cap.textContent = t; this.cap.classList.add("on"); }
    fire(e){
        const [, k, x] = e;
        if(k === "say") this.say(x);
        else if(k === "sfx") this.g.sfx(x);
        else if(k === "unwhite") this.white.classList.add("off");
        else if(k === "barup"){ if(this.bar) this.bar.classList.remove("down"); setTimeout(() => this.g.sfx("clack"), 300); }
        else if(k === "hop"){ this.hopAt = this.t; }
        else if(k === "out"){ this.out = true; try{ this.g.ui.el.frame.className = ""; this.g.ui.el.frame.style.opacity = ""; }catch(_e){} }
        else if(k === "end") this.done = true;
    }
    update(dt, canSkip){
        this.t += dt;
        while(this.k < this.ev.length && this.ev[this.k][0] <= this.t) this.fire(this.ev[this.k++]);
        if(canSkip && this.t > .5 && this.skipReq){ this.skipReq = false; this.done = true; }
        if(this.t > this.endAt + .2) this.done = true;
        return this.done;
    }
    // いま の のりものの いち（0 = はいって くる とちゅう … 1 = のりばの ぴたっと とまる いち）
    prog(){ const u = clamp(this.t / this.Ta, 0, 1); return 1 - (1 - u) * (1 - u); }
    camera(base){
        const g = this.g, b = {x: this.stop[0], z: this.stop[1]}, t = this.t, Ta = this.Ta, p = this.prog(), dx = Math.sin(this.ang), dz = Math.cos(this.ang);
        let k = this.L * (1 - p);
        if(this.move && t > Ta) k = -.45 * (t - Ta);                   // うごく ゆかは とまらず ゆっくり すすみつづける
        const c = {eye: [b.x - dx * k, g.eyeH, b.z - dz * k], yaw: this.ang, pitch: -.05, fov: g.fov};
        if(this.hopAt !== undefined){ const h = clamp((t - this.hopAt - .1) / .9, 0, 1); c.yaw = this.ang + Math.PI * ease(h); }   // おりたら うしろを むいて、でぐちの ほうへ
        const run = 1 - clamp(t / Ta, 0, 1);
        c.eye[1] += Math.sin(t * 7.3) * .016 * run;                        // のりものの ゆれ（とまるに つれて おさまる）
        if(t > Ta && !this.move){ const h = t - Ta; c.pitch += Math.sin(h * 9) * Math.exp(-h * 3.5) * .05; c.eye[1] += Math.sin(h * 9) * Math.exp(-h * 3.5) * .02; }
        if(this.hopAt !== undefined){ const h = clamp((t - this.hopAt) / .5, 0, 1); c.eye[1] += Math.sin(h * Math.PI) * .26; c.pitch -= Math.sin(h * Math.PI) * .05; }
        return c;
    }
    destroy(){
        document.body.classList.remove("boarding");
        if(this.root.parentNode) this.root.parentNode.removeChild(this.root);
        try{ this.g.ui.el.frame.className = ""; this.g.ui.el.frame.style.opacity = ""; }catch(_e){}
    }
}
