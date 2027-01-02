"use strict";
// ===== ゲームの「ホームへ」ボタン ＋ 画面に はりついた ボタンが かさならない ように する しくみ（2026-11-29）=====
// ・「🏠 ホームへ」＝ゲームの ホーム（ゲーム一覧）へ。（2026-12-04：いつでも見える ボタンに もどした。2026-12-11：ドリーム・フロンティアの「💬 チャットへ」も なくした）
//   ゲームが じぶんで 同じ ボタン（「ホームへ」など）を 出して いるときは、だぶらないよう 出さない。
// ・「オフライン」の おしらせ・📊・⚙・← もどる・この ホーム ボタンなど、あとから 画面に 出る ボタンは、
//   ゲームの ボタン（⏸・🎮・音・ことば・タッチの ボタンなど）や おたがいと ぜったいに かさならない ように、空いている ばしょへ じどうで うつる。
//   うつる ばしょが なければ、字を 小さく／アイコンだけに して 入れる。それでも だめなら その おしらせだけ 小さな ●に する。
// ・使い方：<script src="…/shared/are-dock.js"></script>（are-mode.js・are-fnkey.js の あと）。window.AREFloat.settle() で すぐ やりなおし。
(function(){
    if(window.AREFloat) return;
    var SRC = ""; try{ SRC = (document.currentScript && document.currentScript.src) || ""; }catch(_e){}
    var BASE = SRC.replace(/shared\/are-dock\.js.*$/, "");
    function lang(){ try{ var l = localStorage.getItem("are_lang"); return /^(ja|en|zh|ko)$/.test(l) ? l : "ja"; }catch(_e){ return "ja"; } }
    var TX = {
        ja: {home: "ホームへ", homeT: "ゲームのホーム（ゲーム一覧）へ"},
        en: {home: "Home", homeT: "Back to the games home"},
        zh: {home: "主页", homeT: "返回游戏主页"},
        ko: {home: "홈", homeT: "게임 홈으로"}
    };
    function mode(){ try{ return window.AREMode ? window.AREMode.mode : (/^https?:$/.test(location.protocol) && !/^(127\.0\.0\.1|localhost)$/.test(location.hostname) ? "web" : "exe"); }catch(_e){ return "web"; } }
    function chatUrl(){ try{ if(window.AREMode && window.AREMode.chatUrl) return window.AREMode.chatUrl; }catch(_e){} return "https://arechat.github.io/ARE/login.html"; }
    function homeUrl(){
        var base = BASE || "../";
        if(mode() === "web"){ try{ return base + "index.html?back=" + encodeURIComponent(chatUrl()); }catch(_e){} }
        return base + "index.html";
    }
    // ホーム（ゲーム一覧）・ジャンル・ヘルプの ページでは 出さない（そこには もともと もどる リンクが ある）
    function isHub(){
        try{
            var root = new URL(BASE || "../", location.href).pathname, p = location.pathname;
            return p === root || p === root + "index.html" || p === root + "help.html" || p.indexOf(root + "genre/") === 0;
        }catch(_e){ return false; }
    }

    // ---------- ボタンの 置き場（かたちを そろえる）----------
    var css = "#areDock{position:fixed;z-index:2147483200;display:flex;gap:4px;font:700 13px/1 system-ui,sans-serif;pointer-events:none}" +
        "#areDock a{pointer-events:auto;display:inline-flex;align-items:center;gap:4px;min-height:34px;padding:0 11px;border-radius:17px;border:1px solid rgba(255,255,255,.55);background:rgba(10,10,20,.66);color:#fff;text-decoration:none;white-space:nowrap;touch-action:manipulation;-webkit-tap-highlight-color:transparent}" +
        "body.riding #areDock{display:none!important}#areDock a:active{background:rgba(60,70,140,.85)}#areDock a[hidden]{display:none}" +
        "#areDock.are-fl-c a{min-height:28px;padding:0 8px;font-size:11px;border-radius:14px}" +
        "#areDock.are-fl-i a span{display:none}#areDock.are-fl-i a{min-width:30px;min-height:30px;padding:0 6px;justify-content:center;font-size:15px}" +
        ".are-fl-c#areNetBadge,.are-fl-c#areGameBackBtn,.are-fl-c#areOffFab{font-size:10px!important;padding:3px 7px!important;min-width:0!important;height:auto!important;min-height:0!important}" +
        ".are-fl-i#areNetBadge{font-size:0!important;width:22px;height:22px;padding:0!important;display:flex;align-items:center;justify-content:center;overflow:hidden;max-width:none!important}.are-fl-i#areNetBadge:before{content:'📶';font-size:13px}" +
        ".are-fl-i#areGameBackBtn{min-width:30px!important;width:30px;padding:0!important;font-size:0!important}.are-fl-i#areGameBackBtn:before{content:'←';font-size:15px}" +
        ".are-fl-c#arefp-btn,.are-fl-c#areGear{width:30px!important;height:30px!important;font-size:15px!important}.are-fl-i#arefp-btn,.are-fl-i#areGear{width:24px!important;height:24px!important;font-size:12px!important}" +
        ".are-fl-x{width:12px!important;height:12px!important;min-width:0!important;min-height:0!important;padding:0!important;font-size:0!important;border-radius:50%!important;overflow:hidden!important}.are-fl-x:before,.are-fl-x:after{display:none!important}" +
        "#areStudyLink.are-fl-h{display:none!important}" +
        "@media(max-width:420px){#areDock a{padding:0 9px;font-size:12px}}";
    var dock = null, started = false;
    function makeDock(){
        if(dock || !document.body || isHub()) return;
        var st = document.createElement("style"); st.id = "areDockCss"; st.textContent = css; document.head.appendChild(st);
        dock = document.createElement("div"); dock.id = "areDock"; dock.setAttribute("data-are-float", "1");
        var t = TX[lang()];
        function a(id, ico, txt, href, title){ var e = document.createElement("a"); e.id = id; e.href = href; e.title = title; e.setAttribute("aria-label", title); e.innerHTML = '<b aria-hidden="true">' + ico + "</b><span>" + txt + "</span>"; return e; }
        var h = a("areDockHome", "🏠", t.home, homeUrl(), t.homeT);   // 「💬 チャットへ」は 出さない（2026-12-11）
        h.addEventListener("click", function(){ try{ if(window.tqAutoSave) window.tqAutoSave(); }catch(_e){} });
        dock.appendChild(h); document.body.appendChild(dock);
    }

    // ---------- 見えているか／ゲームが じぶんで 持っている ボタンか ----------
    function vis(e){
        if(!e || !e.getBoundingClientRect) return false;
        var r = e.getBoundingClientRect(); if(r.width < 2 || r.height < 2) return false;
        var cs = getComputedStyle(e); if(cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) return false;
        if(r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return false;
        for(var n = e.parentElement; n && n.nodeType === 1; n = n.parentElement){ if(n.hidden) return false; var s = getComputedStyle(n); if(s.display === "none" || s.visibility === "hidden") return false; }
        return true;
    }
    function pinned(e){ for(var n = e; n && n.nodeType === 1; n = n.parentElement){ var p = getComputedStyle(n).position; if(p === "fixed" || p === "sticky") return true; } return false; }
    // 見えている 部分だけの 四角（スクロールする パネルの 中で かくれた ボタンは「場所ふさぎ」に しない：2027-01-02 game16 の つくる画面）
    function seen(e){
        var r = e.getBoundingClientRect(), box = {l: r.left, t: r.top, r: r.right, b: r.bottom}, pos = getComputedStyle(e).position;
        for(var n = e.parentElement; n && n !== document.body && n !== document.documentElement && pos !== "fixed"; n = n.parentElement){
            var s = getComputedStyle(n);
            if(s.overflowX !== "visible" || s.overflowY !== "visible"){
                var c = n.getBoundingClientRect();
                box.l = Math.max(box.l, c.left); box.t = Math.max(box.t, c.top); box.r = Math.min(box.r, c.right); box.b = Math.min(box.b, c.bottom);
                if(box.r - box.l < 2 || box.b - box.t < 2) return null;
            }
            pos = s.position;
        }
        return box;
    }
    var HOME_RE = /(ホームへ|ゲーム一覧|ホーム|🏠|Home|主页|홈|All games)/i;
    function ownHas(re, own){
        var list = document.querySelectorAll('button,a,[role="button"]');
        for(var i = 0; i < list.length; i++){
            var e = list[i]; if(dock && dock.contains(e)) continue;
            var t = String(e.textContent || e.value || "").replace(/\s+/g, " ").trim();
            if(!t || t.length > 22 || !re.test(t)) continue;
            if(/^(もどる|← ?もどる)$/.test(t)) continue;
            if(vis(e)) return true;
        }
        return false;
    }
    function updateDock(){
        if(!dock) return;
        var h = dock.querySelector("#areDockHome");
        var showHome = !ownHas(HOME_RE);   // どの ゲームも「🏠 ホームへ」だけ（チャットへは 出さない）
        h.hidden = !showHome;
        dock.style.display = showHome ? "flex" : "none";
    }

    // ---------- かさならない ように 動かす ----------
    var SLOTS = {
        tl: function(s){ s.left = "max(6px,env(safe-area-inset-left))"; s.top = "max(6px,env(safe-area-inset-top))"; },
        tr: function(s){ s.right = "max(6px,env(safe-area-inset-right))"; s.top = "max(6px,env(safe-area-inset-top))"; },
        bl: function(s){ s.left = "max(6px,env(safe-area-inset-left))"; s.bottom = "max(6px,env(safe-area-inset-bottom))"; },
        br: function(s){ s.right = "max(6px,env(safe-area-inset-right))"; s.bottom = "max(6px,env(safe-area-inset-bottom))"; },
        tc: function(s){ s.left = "50%"; s.top = "max(6px,env(safe-area-inset-top))"; s.transform = "translateX(-50%)"; },
        bc: function(s){ s.left = "50%"; s.bottom = "max(6px,env(safe-area-inset-bottom))"; s.transform = "translateX(-50%)"; },
        t2: function(s){ s.left = "max(6px,env(safe-area-inset-left))"; s.top = "calc(max(6px,env(safe-area-inset-top)) + 42px)"; },
        b2: function(s){ s.left = "max(6px,env(safe-area-inset-left))"; s.bottom = "calc(max(6px,env(safe-area-inset-bottom)) + 42px)"; },
        lm: function(s){ s.left = "max(6px,env(safe-area-inset-left))"; s.top = "50%"; s.transform = "translateY(-50%)"; },
        rm: function(s){ s.right = "max(6px,env(safe-area-inset-right))"; s.top = "50%"; s.transform = "translateY(-50%)"; },
        bh: function(s){ s.left = "calc(max(6px,env(safe-area-inset-left)) + 104px)"; s.bottom = "max(6px,env(safe-area-inset-bottom))"; },   // 「ホームへ」の 右どなり（2026-12-30）
        bh2: function(s){ s.left = "calc(max(6px,env(safe-area-inset-left)) + 144px)"; s.bottom = "max(6px,env(safe-area-inset-bottom))"; },
        r3: function(s){ s.right = "max(6px,env(safe-area-inset-right))"; s.top = "calc(max(6px,env(safe-area-inset-top)) + 92px)"; }   // 上の バーの すぐ下の 右（ゲームが AREFloatSlots で えらぶ ときだけ 使う）
    };
    // 動かして よい ボタン（上から 大事な じゅん）と、ほしい 場所の じゅん
    var FLOATERS = [
        {id: "areDock", slots: ["tl", "bl", "tc", "bc", "t2", "b2", "tr", "br", "lm", "rm"]},
        {id: "areGameBackBtn", slots: ["tl", "bl", "t2", "b2", "tc", "bc", "tr", "br", "lm", "rm"]},
        {id: "areNetBadge", slots: ["tr", "tc", "br", "bc", "tl", "bl", "rm", "lm", "t2", "b2", "bh2"]},
        {id: "areAutoSave", slots: ["tr", "br", "bc", "tc", "t2", "b2", "bl", "tl", "rm", "lm"]},   // オフライン用の じどうほぞんの「📥 ○%」も ボタンに かぶせない
        {id: "arefp-btn", slots: ["br", "bl", "tr", "bc", "tl", "rm", "lm", "tc", "b2", "t2"]},
        {id: "areGear", slots: ["bl", "br", "tl", "bc", "tr", "lm", "rm", "tc", "b2", "t2", "bh"]},   // bh：とても 小さい よこ画面で「ホームへ」の 下に かくれないように
        // 学習サイトへの ちいさな リンク：いちばん あとまわし。どこにも 入らない ときは かくす（ゲームの ボタンの じゃまを しない）
        {id: "areStudyLink", slots: ["br", "bl", "bc", "tr", "tl", "tc"], hide: true}
    ];
    var LEVELS = ["", "are-fl-c", "are-fl-i", "are-fl-x"];   // ふつう → ちいさい → アイコンだけ → ●
    var timer = 0, running = false, sig = "";
    function rectOf(e){ var r = e.getBoundingClientRect(); return {l: r.left, t: r.top, r: r.right, b: r.bottom}; }
    function hit(a, b, pad){ pad = pad || 0; return Math.min(a.r, b.r) - Math.max(a.l, b.l) > pad && Math.min(a.b, b.b) - Math.max(a.t, b.t) > pad; }
    function obstacleList(movable){
        var scrolls = Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0) > innerHeight + 24, out = [];
        var list = document.querySelectorAll('button,a[href],input,select,textarea,summary,[role="button"],#hud,#hudr,.tb,.hud,#barTitle,[data-fl-block],.xhint,#dfCap');
        for(var i = 0; i < list.length; i++){
            var e = list[i]; if(movable.indexOf(e) >= 0) continue;
            if(movable.some(function(m){ return m.contains(e); })) continue;
            if(!vis(e)) continue;
            if(scrolls && !pinned(e)) continue;                                  // スクロールで ずれる 本文の ボタンは 気にしない（はりついた ものだけ よける）
            var r = seen(e); if(!r || (r.r - r.l > innerWidth * .9 && r.b - r.t > innerHeight * .5)) continue;   // 画面ぜんたいを おおう 大きな 枠は 対象外
            out.push(r);
        }
        return out;
    }
    // ページが「この ボタンは これらの ひょうじも よける」を 足せる しくみ（2026-12-13）
    //   例：window.AREFloatAvoid = {areNetBadge: "#toast,.xh"}（ドリーム・フロンティアの 電波バッジだけ、季節の おしらせ・のりものの 見出しなどを よける）
    //   ふつうの ページでは 何も かわらない。もじの ある ひょうじ だけを よける（もじの ない かざりは 気にしない）
    function extraObs(id){
        var sel = "", out = []; try{ sel = (window.AREFloatAvoid || {})[id] || ""; }catch(_e){}
        if(!sel) return out;
        var list; try{ list = document.querySelectorAll(sel); }catch(_e){ return out; }
        for(var i = 0; i < list.length; i++){
            var e = list[i]; if(!vis(e) || !String(e.textContent || "").trim()) continue;
            var r = rectOf(e);
            if(e.classList && e.classList.contains("xbig")){ try{ var rg = document.createRange(); rg.selectNodeContents(e); var q = rg.getBoundingClientRect(); r = {l: q.left, t: q.top, r: q.right, b: q.bottom}; }catch(_e){} }   // よこいっぱいの はこ → もじの ところだけ
            if(r.r - r.l > innerWidth * .9 && r.b - r.t > innerHeight * .45) continue;
            out.push(r);
        }
        return out;
    }
    function settle(){
        if(running || !document.body) return; running = true;
        try{
            updateDock();
            var els = []; FLOATERS.forEach(function(f){ var e = document.getElementById(f.id); if(e && f.hide) e.classList.remove("are-fl-h"); if(e && vis0(e)) els.push({f: f, e: e}); });
            var movable = els.map(function(x){ return x.e; });
            var obs = obstacleList(movable), placed = [];
            // 動きの アニメ（transition）が あると、動きの 途中の 場所を 測って しまう ので、測る あいだは 止める（2027-01-02 game14：音ボタンが 電波の しるしに かさなった）
            var kept = els.map(function(x){ var v = [x.e.style.getPropertyValue("transition"), x.e.style.getPropertyPriority("transition")]; x.e.style.setProperty("transition", "none", "important"); return v; });
            // いまの かたち（ようす）が まえと 同じなら、うごかさない（ちらつき防止）… まずは 全部 もとの かたちに もどして はかる
            els.forEach(function(x){ clearPlace(x.e); });
            els.forEach(function(x){
                var done = false, ex = extraObs(x.f.id);
                for(var lv = 0; lv < LEVELS.length && !done; lv++){
                    if(x.f.hide && lv > 0){ x.e.classList.add("are-fl-h"); placed.push({l: -9, t: -9, r: -9, b: -9}); x.e.setAttribute("data-fl", "hidden"); done = true; break; }
                    setLevel(x.e, lv);
                    var slots = (window.AREFloatSlots || {})[x.f.id] || x.f.slots;   // ゲームが 場面ごとに ほしい 場所の じゅんを 足せる
                    for(var k = 0; k < slots.length && !done; k++){
                        placeAt(x.e, slots[k]);
                        var r = rectOf(x.e);
                        if(r.l < -.5 || r.t < -.5 || r.r > innerWidth + .5 || r.b > innerHeight + .5) continue;
                        var bad = false;
                        for(var i = 0; i < obs.length && !bad; i++) if(hit(r, obs[i], 1)) bad = true;
                        for(var m = 0; m < ex.length && !bad; m++) if(hit(r, ex[m], 0)) bad = true;
                        for(var j = 0; j < placed.length && !bad; j++) if(hit(r, placed[j], 0)) bad = true;
                        if(!bad){ placed.push(r); done = true; x.e.setAttribute("data-fl", slots[k] + "/" + lv); }
                    }
                }
                if(!done){   // どこにも 入らない（ありえない はずだが）：いちばん ちいさい ●を すみに
                    setLevel(x.e, 3); placeAt(x.e, "bl"); placed.push(rectOf(x.e)); x.e.setAttribute("data-fl", "force");
                }
            });
            els.forEach(function(x, i){ void x.e.offsetWidth; if(kept[i][0]) x.e.style.setProperty("transition", kept[i][0], kept[i][1]); else x.e.style.removeProperty("transition"); });
        }catch(_e){}
        running = false;
    }
    function vis0(e){ var cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden"; }
    function clearPlace(e){ ["left", "right", "top", "bottom", "transform"].forEach(function(p){ e.style.setProperty(p, p === "transform" ? "none" : "auto", "important"); }); }
    function setLevel(e, lv){ LEVELS.forEach(function(c){ if(c) e.classList.remove(c); }); if(lv > 0){ e.classList.add(LEVELS[lv]); if(lv >= 2) e.classList.add("are-fl-c"); } }
    function placeAt(e, slot){ clearPlace(e); var s = {}; SLOTS[slot](s); for(var k in s) e.style.setProperty(k, s[k], "important"); }

    function schedule(){ clearTimeout(timer); timer = setTimeout(settle, 120); }
    function start(){
        if(started) return; started = true;
        makeDock(); settle();
        window.addEventListener("resize", schedule); window.addEventListener("orientationchange", schedule);
        try{
            new MutationObserver(function(recs){
                for(var i = 0; i < recs.length; i++){   // 自分が うごかした ボタンの 変化では やりなおさない（むげんループ 防止）
                    var t = recs[i].target; if(t && t.nodeType === 1 && (t.closest ? t.closest("#areDock,#areNetBadge,#areAutoSave,#areGameBackBtn,#arefp-btn,#areGear,#areStudyLink,#gfxSnd") : null)) continue;
                    schedule(); return;
                }
            }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden"]});
        }catch(_e){}
        setInterval(settle, 900);
    }
    window.AREFloat = {settle: settle, start: start, FLOATERS: FLOATERS};
    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
