"use strict";
// ===== ひとこと発言（つっこみ・ぼやき・はげまし）100本×4言語（日本語・English・中文・한국어）=====
// このファイルは tools/py/gen_quips.py が tools/py/quips_data.py から つくります（直接 なおさない）。
// ネットが きれた／バッテリーが すくない／HP が ピンチ／3回つづけて ミス など、ときに あわせて ふきだしで ひとこと しゃべります。
//   じどうで：ネット切断・復帰／バッテリー少・ごく少・充電／ながく あそんだ（30・60・120分）／ぼーっと／ひさしぶり／夜・朝
//   ゲームから：AREQuip.say("hp") … カテゴリを 指定　／ AREQuip.miss() ・ hit() … ミス・せいかいを 数える（3連続・5連続で ツッコミ）
//               AREQuip.hp(いまのHP, さいだいHP) … ピンチに なった しゅんかんに「回復しないとー」／ clear() over() retry() save() best()
//   AREQuip.onSay = function(text, cat){} を 置くと、ゲームの キャラの ふきだしで 出せる（置くと、この 画面の ふきだしは 出さない）
//   AREQuip.off(true) … しゃべらない（localStorage are_quip_off=1 でも）
(function(){
    if(window.AREQuip) return;
    var Q = /*__QUIPS__*/{};
    var FORCE = {offline: 1, online: 1, battery2: 1, hp2: 1, miss3: 1, miss5: 1, clear: 1, best: 1, over: 1};
    var COOL = {offline: 30, online: 30, battery: 1200, battery2: 600, charging: 600, hp: 25, hp2: 25, miss3: 15, miss5: 15, streak: 30, clear: 20, over: 20, retry: 40, idle: 600, long30: 1e9, long60: 1e9, long120: 1e9, back: 300, night: 21600, morning: 86400, save: 60, best: 20};
    var last = {}, lastAny = 0, off = false, bubble = null, hideT = 0, wasOffline = false;
    function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(_e){} return null; }
    function lang(){ var l = ls("are_lang"); return /^(ja|en|zh|ko)$/.test(l) ? l : "ja"; }
    var LI = {ja: 0, en: 1, zh: 2, ko: 3};
    function now(){ return Date.now() / 1000; }
    function pick(cat, idx){
        var a = Q[cat]; if(!a || !a.length) return null;
        if(idx !== undefined && a[idx]) return a[idx][LI[lang()]];
        var k = "are_quip_last_" + cat, p = +ls(k) || -1, i = Math.floor(Math.random() * a.length);
        if(a.length > 1 && i === p) i = (i + 1 + Math.floor(Math.random() * (a.length - 1))) % a.length;
        ls(k, String(i)); return a[i][LI[lang()]];
    }
    // ボタンや 太鼓の 上に かぶらない 高さを えらぶ（いつもの 下 → もう少し上 → 上のほう → まん中 → いちばん下 の 順。どこも だめなら いつもの 場所）
    var SPOTS = [["bottom", "calc(max(8px,env(safe-area-inset-bottom)) + 74px)"], ["bottom", "calc(max(8px,env(safe-area-inset-bottom)) + 150px)"], ["top", "calc(max(6px,env(safe-area-inset-top)) + 90px)"], ["top", "44%"], ["bottom", "6px"]];
    function obstacles(){
        var out = [], els = document.querySelectorAll('button,a[href],input,select,textarea,[role="button"],[data-fl-block]');
        for(var i = 0; i < els.length; i++){
            var e = els[i]; if(e === bubble) continue;
            var r = e.getBoundingClientRect(); if(r.width < 2 || r.height < 2) continue;
            var cs = getComputedStyle(e); if(cs.visibility === "hidden" || +cs.opacity === 0) continue;
            if(r.width > innerWidth * .95 && r.height > innerHeight * .6) continue;
            var cx = r.left + r.width / 2, cy = r.top + r.height / 2, top = document.elementFromPoint(cx, cy);
            if(!top || !(top === e || e.contains(top) || top.contains(e))) continue;   // 上に 別の 画面が かぶって 見えていないものは 気にしない
            out.push(r);
        }
        return out;
    }
    function place(){
        try{
            var obs = obstacles(), i, k, b;
            for(i = 0; i < SPOTS.length; i++){
                bubble.style.top = bubble.style.bottom = "auto"; bubble.style[SPOTS[i][0]] = SPOTS[i][1];
                b = bubble.getBoundingClientRect();
                for(k = 0; k < obs.length; k++) if(obs[k].left < b.right && obs[k].right > b.left && obs[k].top < b.bottom && obs[k].bottom > b.top) break;
                if(k === obs.length) return;
            }
            bubble.style.top = "auto"; bubble.style.bottom = SPOTS[0][1];
        }catch(_e){}
    }
    function show(text, cat){
        if(typeof API.onSay === "function"){ try{ API.onSay(text, cat); return; }catch(_e){} }
        if(!document.body) return;
        if(!bubble){
            bubble = document.createElement("div"); bubble.id = "areQuip"; bubble.setAttribute("role", "status"); bubble.setAttribute("aria-live", "polite");
            bubble.style.cssText = "position:fixed;left:50%;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 74px);transform:translateX(-50%) translateY(8px);z-index:2147483100;max-width:min(86vw,420px);padding:8px 14px;border-radius:16px;background:rgba(20,22,48,.92);color:#fff;border:1px solid rgba(140,160,255,.7);font:700 14px/1.45 system-ui,sans-serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .25s,transform .25s;box-shadow:0 4px 14px rgba(0,0,0,.4)";
            document.body.appendChild(bubble);
        }
        bubble.textContent = "💬 " + text;
        // 画面の 切りかえ（結果の画面など）が おわってから 場所を えらんで 出す
        setTimeout(function(){ place(); bubble.style.opacity = "1"; bubble.style.transform = "translateX(-50%) translateY(0)"; }, 30);
        clearTimeout(hideT); hideT = setTimeout(function(){ bubble.style.opacity = "0"; bubble.style.transform = "translateX(-50%) translateY(8px)"; }, 3800 + Math.min(2500, text.length * 40));
    }
    function say(cat, opt){
        opt = opt || {}; if(off || ls("are_quip_off") === "1") return false;
        var t = now(), cd = opt.cool !== undefined ? opt.cool : (COOL[cat] || 30);
        if(!opt.force && last[cat] && t - last[cat] < cd) return false;
        if(!opt.force && !FORCE[cat] && t - lastAny < 12) return false;
        var s = pick(cat, opt.idx); if(!s) return false;
        last[cat] = t; lastAny = t; show(s, cat); return true;
    }
    // ---- ゲームから 使う ----
    var missN = 0, hitN = 0, hpWas = 1;
    var API = {
        say: say, Q: Q, count: function(){ var n = 0; for(var k in Q) n += Q[k].length; return n; }, cats: function(){ return Object.keys(Q); },
        off: function(v){ off = v !== false; },
        miss: function(){ hitN = 0; missN++; if(missN === 3) say("miss3"); else if(missN === 5){ say("miss5"); } else if(missN > 5 && missN % 5 === 0) say("miss5"); return missN; },
        hit: function(){ missN = 0; hitN++; if(hitN === 3 || (hitN > 3 && hitN % 5 === 0)) say("streak"); return hitN; },
        resetStreak: function(){ missN = 0; hitN = 0; },
        hp: function(cur, max){ var r = max > 0 ? cur / max : cur; if(r <= 0) { hpWas = r; return; } if(r <= 0.12 && hpWas > 0.12) say("hp2"); else if(r <= 0.3 && hpWas > 0.3) say("hp"); hpWas = r; },
        clear: function(){ say("clear"); }, over: function(){ say("over"); }, retry: function(){ say("retry"); }, save: function(){ say("save"); }, best: function(){ say("best"); }
    };
    window.AREQuip = API;
    // ---- じどうで ----
    function auto(){
        window.addEventListener("offline", function(){ wasOffline = true; say("offline", {force: true}); });
        window.addEventListener("online", function(){ if(wasOffline){ wasOffline = false; say("online", {force: true}); } });
        if(navigator.onLine === false){ wasOffline = true; setTimeout(function(){ say("offline"); }, 1500); }
        try{
            if(navigator.getBattery) navigator.getBattery().then(function(b){
                var firstCharge = b.charging;
                function lvl(){ if(b.charging) return; if(b.level <= 0.1) say("battery2"); else if(b.level <= 0.2) say("battery"); }
                setTimeout(lvl, 3000); b.addEventListener("levelchange", lvl);
                b.addEventListener("chargingchange", function(){ if(b.charging && !firstCharge) say("charging"); else if(!b.charging) lvl(); firstCharge = false; });
            }).catch(function(){});
        }catch(_e){}
        var t0 = +(function(){ try{ var v = sessionStorage.getItem("are_say_t0"); if(!v){ v = String(Date.now()); sessionStorage.setItem("are_say_t0", v); } return v; }catch(_e){ return Date.now(); } })();
        setInterval(function(){ var m = (Date.now() - t0) / 60000; if(m >= 120) say("long120"); else if(m >= 60) say("long60"); else if(m >= 30) say("long30"); }, 30000);
        var lastAct = Date.now(); ["pointerdown", "keydown", "touchstart"].forEach(function(ev){ addEventListener(ev, function(){ lastAct = Date.now(); }, {passive: true, capture: true}); });
        setInterval(function(){ if(!document.hidden && Date.now() - lastAct > 120000){ lastAct = Date.now(); say("idle"); } }, 15000);
        var hiddenAt = 0;
        document.addEventListener("visibilitychange", function(){ if(document.hidden) hiddenAt = Date.now(); else if(hiddenAt && Date.now() - hiddenAt > 300000){ say("back"); hiddenAt = 0; } });
        var h = new Date().getHours();
        setTimeout(function(){ if(h >= 0 && h < 5) say("night"); else if(h >= 5 && h < 9 && ls("are_quip_morning") !== new Date().toDateString()){ ls("are_quip_morning", new Date().toDateString()); say("morning"); } }, 6000);
    }
    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto); else auto();
})();
