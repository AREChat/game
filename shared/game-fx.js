"use strict";
// ===== ゲームの BGM・効果音・演出（共通。2026-12-06）=====
// ・BGM のなかった ゲームに、フリー素材（パブリックドメイン／CC0 の 録音）の BGM と、効果音・アニメーション・演出を 足す。 いまある ゲームの コードは かえない。
// ・使い方：<script src="../shared/game-fx.js" data-theme="battle" data-title="AREUSO" data-emoji="⚔️"></script>  （are-dock.js の あと）
//     data-theme : race / battle / puzzle / life / stage / story（BGM の 種類。bgm/gb_<theme>.mp3）
//     data-bgm="off"   BGM を つけない（そのゲームが じぶんの 音楽を もっている とき）
//     data-click="off" ボタンの 「ピッ」を つけない ／ data-auto="off" クリア・ゲームオーバーの 自動の 音と 紙ふぶきを つけない
// ・BGM は 最初の タップ／キーで はじまる（ブラウザの きまり）。 右下などの 🔊 ボタンで ON/OFF。 ON/OFF と 音量は 全ゲームで 共通（localStorage）。
// ・効果音は WebAudio で その場で 作る（ファイルなし）。 ゲームから 鳴らすなら GFX.sfx("ok"|"ng"|"win"|"lose"|"coin"|"pop"|"click")。
// ・クリア／ゲームオーバーの 自動検知は「画面に 出た 文字」を 見る かんたんな しくみ（クリア・勝利・ゲームオーバー など）。 ゲームごとに 合わない ときは data-auto="off"。
// ・「動きを へらす」設定（prefers-reduced-motion）の 人には、紙ふぶき・入場アニメを 出さない。
(function(){
    if(window.GFX) return;
    var sc = document.currentScript, ds = (sc && sc.dataset) || {}, SRC = (sc && sc.src) || "";
    var THEMES = {
        race:   {file: "gb_race.mp3",   c1: "#1d4ed8", c2: "#f59e0b", emoji: "🏁", ja: "いくぞ！", en: "Go!", zh: "出发！", ko: "출발!"},
        battle: {file: "gb_battle.mp3", c1: "#7f1d1d", c2: "#f97316", emoji: "⚔️", ja: "たたかいの はじまり", en: "Let the battle begin", zh: "战斗开始", ko: "전투 시작"},
        puzzle: {file: "gb_puzzle.mp3", c1: "#0f766e", c2: "#38bdf8", emoji: "🧩", ja: "じっくり かんがえよう", en: "Think it through", zh: "慢慢思考", ko: "차분히 생각해요"},
        life:   {file: "gb_life.mp3",   c1: "#9d174d", c2: "#fbbf24", emoji: "🌙", ja: "ゆっくり いこう", en: "Take it easy", zh: "慢慢来", ko: "천천히 가요"},
        stage:  {file: "gb_stage.mp3",  c1: "#6d28d9", c2: "#f472b6", emoji: "🎪", ja: "ステージへ ようこそ", en: "Welcome to the stage", zh: "欢迎来到舞台", ko: "무대에 오신 걸 환영해요"},
        story:  {file: "gb_story.mp3",  c1: "#1e3a8a", c2: "#a78bfa", emoji: "⭐", ja: "ものがたりの はじまり", en: "A story begins", zh: "故事开始", ko: "이야기의 시작"}
    };
    var theme = THEMES[ds.theme] ? ds.theme : "stage", T = THEMES[theme];
    var K = {on: "gfx_on", vol: "gfx_vol", seen: "gfx_intro_"};
    var ls = function(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(_e){} return null; };
    var ss = function(k, v){ try{ if(v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); }catch(_e){} return null; };
    var lang = function(){ var l = ls("are_lang"); return /^(ja|en|zh|ko)$/.test(l) ? l : "ja"; };
    var reduced = false; try{ reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }catch(_e){}
    var TX = {
        ja: {on: "音：ON（タップで OFF）", off: "音：OFF（タップで ON）", tap: "画面を タップすると BGM が はじまります"},
        en: {on: "Sound: ON (tap to turn off)", off: "Sound: OFF (tap to turn on)", tap: "Tap the screen to start the music"},
        zh: {on: "声音：开（点击关闭）", off: "声音：关（点击开启）", tap: "点击屏幕开始播放音乐"},
        ko: {on: "소리: 켜짐(눌러서 끄기)", off: "소리: 꺼짐(눌러서 켜기)", tap: "화면을 누르면 음악이 시작돼요"}
    };
    var tx = function(k){ return (TX[lang()] || TX.ja)[k]; };
    var state = {on: ls(K.on) !== "0", vol: (function(){ var v = parseFloat(ls(K.vol)); return v >= 0 && v <= 1 ? v : 0.45; })(), started: false, audio: null, ac: null, master: null, hint: null};
    var bgmOn = ds.bgm !== "off", clickOn = ds.click !== "off", autoOn = ds.auto !== "off";

    // ---------- 効果音（WebAudio で その場で 作る）----------
    function ctx(){
        if(state.ac) return state.ac;
        try{ var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return null; state.ac = new AC(); state.master = state.ac.createGain(); state.master.gain.value = 0.5 * (state.vol || 0.45) / 0.45 * 0.9; state.master.connect(state.ac.destination); }catch(_e){ state.ac = null; }
        return state.ac;
    }
    function tone(f, t0, d, type, v, slideTo){
        var a = state.ac; if(!a || !state.master) return;
        var o = a.createOscillator(), g = a.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t0);
        if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + d);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v || 0.2, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(g); g.connect(state.master); o.start(t0); o.stop(t0 + d + 0.03);
    }
    var SFX = {
        click: function(t){ tone(880, t, 0.06, "square", 0.07); tone(1320, t + 0.02, 0.05, "square", 0.04); },
        pop:   function(t){ tone(520, t, 0.09, "sine", 0.16, 1040); },
        ok:    function(t){ tone(660, t, 0.1, "triangle", 0.18); tone(990, t + 0.09, 0.16, "triangle", 0.18); },
        ng:    function(t){ tone(220, t, 0.22, "sawtooth", 0.12, 140); },
        coin:  function(t){ tone(988, t, 0.07, "square", 0.1); tone(1319, t + 0.07, 0.25, "square", 0.1); },
        win:   function(t){ [523, 659, 784, 1047, 784, 1047].forEach(function(f, i){ tone(f, t + i * 0.11, i === 5 ? 0.5 : 0.14, "triangle", 0.2); }); },
        lose:  function(t){ [392, 330, 262, 196].forEach(function(f, i){ tone(f, t + i * 0.18, i === 3 ? 0.6 : 0.2, "sawtooth", 0.1); }); }
    };
    var lastSe = 0;
    function sfx(name){
        if(!state.on) return; var a = ctx(); if(!a) return;
        var now = Date.now(); if(name === "click" && now - lastSe < 45) return; lastSe = now;
        try{ if(a.state === "suspended") a.resume(); (SFX[name] || SFX.pop)(a.currentTime + 0.005); }catch(_e){}
    }

    // ---------- BGM ----------
    function bgmUrl(){ try{ return new URL("bgm/" + T.file, SRC).href; }catch(_e){ return "../shared/bgm/" + T.file; } }
    function applyVol(){ if(state.audio) state.audio.volume = state.on ? Math.max(0, Math.min(1, state.vol)) * 0.55 : 0; if(state.master) state.master.gain.value = state.on ? 0.9 * Math.max(0.2, state.vol / 0.45) : 0; }
    function startBgm(){
        if(!bgmOn || state.started || !state.on) return;
        state.started = true;
        try{
            var a = state.audio = new Audio(bgmUrl()); a.loop = true; a.preload = "auto"; a.setAttribute("playsinline", "");
            var key = "gfx_pos_" + theme, p = parseFloat(ss(key)); if(p > 0) a.currentTime = p;
            applyVol();
            var pr = a.play(); if(pr && pr.catch) pr.catch(function(){ state.started = false; showHint(); });
            setInterval(function(){ try{ if(state.audio && !state.audio.paused) ss(key, String(state.audio.currentTime)); }catch(_e){} }, 4000);
        }catch(_e){ state.started = false; }
    }
    function setOn(v){
        state.on = !!v; ls(K.on, state.on ? "1" : "0"); applyVol(); paintBtn();
        if(state.on){ if(state.audio){ try{ state.audio.play(); }catch(_e){} } else startBgm(); } else if(state.audio){ try{ state.audio.pause(); }catch(_e){} }
    }
    function setVol(v){ state.vol = Math.max(0, Math.min(1, +v || 0)); ls(K.vol, String(state.vol)); applyVol(); }
    document.addEventListener("visibilitychange", function(){ if(!state.audio) return; try{ if(document.hidden) state.audio.pause(); else if(state.on) state.audio.play().catch(function(){}); }catch(_e){} });
    function gesture(){
        removeHint(); if(state.on) startBgm();
        if(state.ac && state.ac.state === "suspended") try{ state.ac.resume(); }catch(_e){}
    }
    ["pointerdown", "keydown", "touchstart"].forEach(function(ev){ window.addEventListener(ev, gesture, {capture: true, passive: true}); });

    // ---------- 画面（ボタン・ヒント・入場・紙ふぶき・タップの波）----------
    var btn = null;
    function paintBtn(){ if(!btn) return; btn.textContent = state.on ? "🎵" : "🔇"; btn.title = btn.ariaLabel = state.on ? tx("on") : tx("off"); btn.setAttribute("aria-pressed", state.on ? "true" : "false"); }
    function css(){
        var s = document.createElement("style"); s.setAttribute("data-gfx", "1");
        s.textContent =
            "#gfxSnd{position:fixed;left:max(6px,env(safe-area-inset-left));bottom:max(6px,env(safe-area-inset-bottom));z-index:2147483100;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(20,24,40,.62);color:#fff;font:700 18px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;backdrop-filter:blur(4px);-webkit-tap-highlight-color:transparent;opacity:.82}" +
            "#gfxSnd:active{filter:brightness(1.3)}#gfxSnd:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
            "#gfxHint{position:fixed;left:50%;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 4px);transform:translateX(-50%);z-index:2147483100;background:rgba(20,24,40,.8);color:#fff;font:600 13px/1.4 system-ui,sans-serif;padding:7px 14px;border-radius:999px;pointer-events:none;max-width:90vw;text-align:center;animation:gfxHint .5s ease both}" +
            "@keyframes gfxHint{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}" +
            "#gfxIntro{position:fixed;inset:0;z-index:2147483300;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;font:800 clamp(22px,6vw,40px)/1.25 system-ui,sans-serif;text-align:center;pointer-events:none;background:linear-gradient(135deg," + T.c1 + "," + T.c2 + ");animation:gfxIntro 1.25s ease both}" +
            "#gfxIntro .e{font-size:clamp(46px,14vw,92px);animation:gfxPop .7s cubic-bezier(.2,1.6,.4,1) both}#gfxIntro .s{font-size:.42em;font-weight:600;opacity:.92}" +
            "@keyframes gfxIntro{0%{opacity:1}68%{opacity:1}100%{opacity:0;visibility:hidden}}@keyframes gfxPop{from{transform:scale(.2) rotate(-18deg);opacity:0}to{transform:none;opacity:1}}" +
            ".gfx-ripple{position:fixed;z-index:2147483000;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;border:2px solid " + T.c2 + ";pointer-events:none;animation:gfxRip .5s ease-out forwards}" +
            "@keyframes gfxRip{to{transform:scale(5);opacity:0}}" +
            "#gfxConf{position:fixed;inset:0;z-index:2147483200;pointer-events:none}" +
            ":where(button,[role=button],.btn,.button):active{filter:brightness(1.18)}" +
            "@media (prefers-reduced-motion:reduce){#gfxIntro,.gfx-ripple{display:none!important}}";
        document.head.appendChild(s);
    }
    function addBtn(){
        if(btn || !document.body) return;
        btn = document.createElement("button"); btn.id = "gfxSnd"; btn.type = "button"; btn.setAttribute("data-fl-block", "1"); paintBtn();
        btn.addEventListener("click", function(e){ e.stopPropagation(); setOn(!state.on); if(state.on) sfx("pop"); });
        document.body.appendChild(btn);
        try{ if(window.AREFloat && AREFloat.FLOATERS && !AREFloat.FLOATERS.some(function(f){ return f.id === "gfxSnd"; })){ AREFloat.FLOATERS.push({id: "gfxSnd", slots: ["bl", "br", "tr", "bc", "tl", "lm", "rm", "tc", "b2", "t2"]}); } if(window.AREFloat) AREFloat.settle(); }catch(_e){}
    }
    function showHint(){ if(!bgmOn || state.hint || !state.on || !document.body) return; var h = state.hint = document.createElement("div"); h.id = "gfxHint"; h.textContent = tx("tap"); document.body.appendChild(h); setTimeout(removeHint, 6000); }
    function removeHint(){ if(state.hint){ try{ state.hint.remove(); }catch(_e){} state.hint = null; } }
    function intro(){
        if(reduced || ss(K.seen + location.pathname)) return; ss(K.seen + location.pathname, "1");
        var t = (ds.title || document.title || "").split(/[｜|〜~\-–—]/)[0].replace(/^GAME\d+\s*/i, "").trim().slice(0, 22);
        var d = document.createElement("div"); d.id = "gfxIntro"; d.setAttribute("aria-hidden", "true");
        d.innerHTML = '<div class="e"></div><div class="t"></div><div class="s"></div>';
        d.querySelector(".e").textContent = ds.emoji || T.emoji; d.querySelector(".t").textContent = t; d.querySelector(".s").textContent = T[lang()] || T.ja;
        document.body.appendChild(d); setTimeout(function(){ try{ d.remove(); }catch(_e){} }, 1400);
    }
    function ripple(x, y){
        if(reduced) return; var r = document.createElement("div"); r.className = "gfx-ripple"; r.style.left = x + "px"; r.style.top = y + "px"; document.body.appendChild(r); setTimeout(function(){ try{ r.remove(); }catch(_e){} }, 560);
    }
    function confetti(){
        if(reduced || document.getElementById("gfxConf")) return;
        var cv = document.createElement("canvas"), W = cv.width = innerWidth, H = cv.height = innerHeight; cv.id = "gfxConf"; document.body.appendChild(cv);
        var c = cv.getContext("2d"), cols = [T.c1, T.c2, "#fde047", "#34d399", "#60a5fa", "#f472b6"], ps = [];
        for(var i = 0; i < 90; i++) ps.push({x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 3, r: 3 + Math.random() * 4, c: cols[i % cols.length], a: Math.random() * 6, va: (Math.random() - .5) * .4});
        var t0 = Date.now();
        (function f(){
            var t = Date.now() - t0; c.clearRect(0, 0, W, H);
            ps.forEach(function(p){ p.x += p.vx; p.y += p.vy; p.vy += .28; p.vx *= .99; p.a += p.va; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.globalAlpha = Math.max(0, 1 - t / 1800); c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); });
            if(t < 1800) requestAnimationFrame(f); else { try{ cv.remove(); }catch(_e){} }
        })();
    }

    // ---------- 自動の 音（ボタン・クリア・ゲームオーバー）----------
    var BTN_SEL = 'button,[role="button"],a.button,.btn,input[type="button"],input[type="submit"],summary';
    {
        document.addEventListener("pointerdown", function(e){
            try{
                var el = e.target && e.target.closest ? e.target.closest(BTN_SEL) : null;
                if(el && el.id === "gfxSnd") return;
                if(clickOn && el && !el.disabled) sfx("click");
                if(!reduced && (el || e.target === document.body || (e.target && /^(CANVAS)$/.test(e.target.tagName)))) ripple(e.clientX, e.clientY);
            }catch(_e){}
        }, {capture: true, passive: true});
    }
    var WIN_RE = /(ゲームクリア|ステージクリア|クリア[!！]|クリアしました|勝利|大成功|ゴール[!！]|優勝|YOU WIN|VICTORY|CLEAR(?:ED)?!?|成功しました|エンディング|通关|胜利|클리어|승리)/i;
    var LOSE_RE = /(ゲームオーバー|GAME ?OVER|敗北|やられた|しっぱい|失敗しました|もういちど|失败|游戏结束|패배|게임 오버)/i;
    var seenNodes = typeof WeakSet === "function" ? new WeakSet() : null, lastJ = 0, pending = false;
    function visible(e){ try{ if(!e.isConnected) return false; var r = e.getBoundingClientRect(); if(r.width < 20 || r.height < 12) return false; var s = getComputedStyle(e); return s.display !== "none" && s.visibility !== "hidden" && s.opacity !== "0"; }catch(_e){ return false; } }
    function judge(e){
        if(!e || e.nodeType !== 1 || e.id === "gfxIntro" || e.id === "gfxSnd" || e.id === "gfxHint" || e.id === "gfxConf" || e.className === "gfx-ripple") return;
        if(seenNodes && seenNodes.has(e)) return;
        var t = (e.innerText || "").slice(0, 300); if(!t || t.length > 280) return;
        var win = WIN_RE.test(t), lose = !win && LOSE_RE.test(t); if(!win && !lose) return;
        if(!visible(e)) return;
        if(Date.now() - lastJ < 3500) return;
        if(seenNodes) seenNodes.add(e);
        lastJ = Date.now(); if(win){ sfx("win"); confetti(); } else sfx("lose");
    }
    function watch(){
        if(!autoOn || !window.MutationObserver) return;
        var added = new Set(), touched = new Set();
        var mo = new MutationObserver(function(ms){
            for(var i = 0; i < ms.length; i++){
                var m = ms[i];
                if(m.type === "childList"){ m.addedNodes.forEach(function(n){ if(n.nodeType === 1 && added.size < 400) added.add(n); }); }
                else if(m.target && m.target.nodeType === 1 && touched.size < 400 && m.target.tagName !== "CANVAS") touched.add(m.target);
            }
            if(pending) return; pending = true;
            setTimeout(function(){
                pending = false; if(document.hidden){ added.clear(); touched.clear(); return; }
                var list = [], n = 0;
                added.forEach(function(e){ if(n++ < 60) list.push(e); }); touched.forEach(function(e){ if(n++ < 100) list.push(e); });
                added.clear(); touched.clear();
                list.forEach(function(e){
                    judge(e);
                    if(e.querySelectorAll){ var kids = e.querySelectorAll("div,section,p,h1,h2,h3,span"); for(var i = 0; i < kids.length && i < 30; i++) judge(kids[i]); }
                });
            }, 160);
        });
        mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class", "style"]});
    }

    function init(){
        css(); addBtn(); intro(); watch();
        if(bgmOn && state.on) setTimeout(function(){ if(!state.started) showHint(); }, 1500);
    }
    if(document.body) init(); else document.addEventListener("DOMContentLoaded", init);
    window.GFX = {theme: theme, sfx: sfx, confetti: confetti, setOn: setOn, setVolume: setVol, state: state, THEMES: THEMES, _judge: judge, WIN_RE: WIN_RE, LOSE_RE: LOSE_RE};
})();
