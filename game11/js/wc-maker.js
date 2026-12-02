"use strict";
/* ことばクラフト：じゆうに つくる の「ステージメーカー」（マリオメーカー ふう）
   ⭐スタート・🚩ゴール・🧱ゆか・◢ななめ・🔥ようがん を ならべて じぶんの ステージを つくり、ことばを おいて じぶんで クリア！
   ほぞん（100こ）・とうこう に ステージの かたち（mk）も いっしょに 入る。*/
(function(){
    var X = null, GK = window.GK; if(!GK) return;
    function $(id){ return document.getElementById(id); }
    var TX = {
        ja: {mk: "🛠 つくる", tools: ["⭐ スタート", "🚩 ゴール", "🧱 ゆか", "◢ ななめ", "🔥 ようがん", "🧽 けす", "↺ もどす"], hint: ["ここを タップして ⭐ を おく", "ここを タップして 🚩 を おく", "タップで ゆかを おく", "タップで ななめの ゆかを おく", "タップで ようがんを おく", "ちかくの ものを タップで けす", "ステージを さいしょの かたちに もどす"], win: "🎉 クリア！ 「💾」で ほぞん、「📮」で とどけよう", lose: "ミス！ もういちど", off: "とじる", on: "ツールを えらんで 画面を タップ！ ゴールまで ⭐ を とどけたら クリア！"},
        en: {mk: "🛠 Build", tools: ["⭐ Start", "🚩 Goal", "🧱 Floor", "◢ Slope", "🔥 Lava", "🧽 Erase", "↺ Reset"], hint: ["Tap to put ⭐ here", "Tap to put 🚩 here", "Tap to add a floor", "Tap to add a slope", "Tap to add lava", "Tap near an item to erase it", "Reset the stage to default"], win: "🎉 Clear! Save with 💾 or send with 📮", lose: "Missed! Try again", off: "Close", on: "Pick a tool and tap the screen. Bring ⭐ to 🚩 to clear!"},
        zh: {mk: "🛠 制作", tools: ["⭐ 起点", "🚩 终点", "🧱 地面", "◢ 斜坡", "🔥 熔岩", "🧽 擦除", "↺ 重置"], hint: ["点按此处放置⭐", "点按此处放置🚩", "点按添加地面", "点按添加斜坡", "点按添加熔岩", "点按附近物体擦除", "将关卡恢复初始"], win: "🎉 通关！用“💾”保存，用“📮”投稿", lose: "失败了！再来", off: "关闭", on: "选个工具再点画面。把⭐送到🚩就通关！"},
        ko: {mk: "🛠 만들기", tools: ["⭐ 시작", "🚩 골", "🧱 바닥", "◢ 경사", "🔥 용암", "🧽 지우기", "↺ 초기화"], hint: ["여기를 눌러 ⭐ 놓기", "여기를 눌러 🚩 놓기", "눌러서 바닥 놓기", "눌러서 경사 놓기", "눌러서 용암 놓기", "가까운 것을 눌러 지우기", "스테이지를 처음 모양으로"], win: "🎉 클리어! ‘💾’로 저장, ‘📮’로 보내기", lose: "실패! 다시", off: "닫기", on: "도구를 고르고 화면을 눌러요. ⭐를 🚩까지 보내면 클리어!"}
    };
    function tx(k){ var l = GK.lang(); return (TX[l] || TX.ja)[k]; }
    var tool = -1, DEF = null, extra = {statics: [], lava: []}, openBar = false;
    function def(){ if(!DEF){ var S0 = X.SANDBOX; DEF = {star: JSON.parse(JSON.stringify(S0.star)), goal: S0.goal, statics: S0.statics.slice(), lava: (S0.lava || []).slice()}; } return DEF; }
    function apply(){
        var S0 = X.SANDBOX, d = def();
        S0.statics = d.statics.concat(extra.statics.map(function(b){ return {x: b.x, y: b.y, w: b.w, h: b.h, a: b.a || 0}; }));
        S0.lava = d.lava.concat(extra.lava.map(function(l){ return [l.x, l.y, l.w, l.h]; }));
        if(extra.star) S0.star = {x: extra.star.x, y: extra.star.y, vx: 0}; else S0.star = JSON.parse(JSON.stringify(d.star));
        S0.goal = extra.goal ? {x: extra.goal.x, y: extra.goal.y, w: 110, h: 68} : d.goal;
    }
    function replay(){
        var keep = (X.S.pl || []).slice(); X.rebuild(); keep.forEach(function(p){ try{ X.WC.add(X.S.world, p); }catch(_e){} }); X.hud();
    }
    function num(v, a, b){ v = +v; return isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : a; }
    // ほぞん／よみこみ
    function get(){
        if(!extra.star && !extra.goal && !extra.statics.length && !extra.lava.length) return null;
        return {s: extra.star ? [extra.star.x, extra.star.y] : 0, g: extra.goal ? [extra.goal.x, extra.goal.y] : 0, b: extra.statics.map(function(b){ return [b.x, b.y, b.w, b.h, b.a || 0]; }), l: extra.lava.map(function(l){ return [l.x, l.y, l.w, l.h]; })};
    }
    function clean(m){
        if(!m || typeof m !== "object") return null;
        var o = {s: 0, g: 0, b: [], l: []};
        if(Array.isArray(m.s) && m.s.length >= 2) o.s = [num(m.s[0], 0, 960), num(m.s[1], 0, 540)];
        if(Array.isArray(m.g) && m.g.length >= 2) o.g = [num(m.g[0], 0, 960), num(m.g[1], 0, 540)];
        (Array.isArray(m.b) ? m.b : []).slice(0, 40).forEach(function(b){ if(Array.isArray(b) && b.length >= 4) o.b.push([num(b[0], -50, 1010), num(b[1], -50, 600), num(b[2], 20, 400), num(b[3], 10, 200), num(b[4] || 0, -90, 90)]); });
        (Array.isArray(m.l) ? m.l : []).slice(0, 40).forEach(function(l){ if(Array.isArray(l) && l.length >= 4) o.l.push([num(l[0], -50, 1010), num(l[1], -50, 600), num(l[2], 20, 400), num(l[3], 10, 200)]); });
        return (o.s || o.g || o.b.length || o.l.length) ? o : null;
    }
    function set(m){
        extra = {statics: [], lava: []}; var c = clean(m);
        if(c){
            if(c.s) extra.star = {x: c.s[0], y: c.s[1]}; if(c.g) extra.goal = {x: c.g[0], y: c.g[1]};
            c.b.forEach(function(b){ extra.statics.push({x: b[0], y: b[1], w: b[2], h: b[3], a: b[4]}); }); c.l.forEach(function(l){ extra.lava.push({x: l[0], y: l[1], w: l[2], h: l[3]}); });
        }
        if(X) apply();
    }
    window.WCMk = {get: get, set: set, clean: clean};
    // ツールバー
    var bar = document.createElement("div"); bar.id = "mkBar"; bar.innerHTML = "";
    var st = document.createElement("style"); st.textContent = "#mkBar{position:fixed;left:6px;top:50%;transform:translateY(-50%);z-index:70;display:none;flex-direction:column;flex-wrap:wrap;gap:5px;max-height:78vh}#mkBar.on{display:flex}#mkBar button{width:46px;height:46px;border-radius:12px;border:2px solid #8a8fff;background:rgba(30,32,100,.92);color:#fff;font-size:20px;line-height:1;padding:0}#mkBar button.sel{background:#ffd93d;color:#222;border-color:#fff}#mkBar button small{display:block;font-size:8px;margin-top:1px}#mkNote{position:fixed;left:60px;top:70px;z-index:70;background:rgba(0,0,0,.65);color:#fff;border-radius:10px;padding:5px 9px;font-size:12px;display:none;max-width:60vw}#mkNote.on{display:block}";
    document.head.appendChild(st); document.body.appendChild(bar);
    var note = document.createElement("div"); note.id = "mkNote"; document.body.appendChild(note);
    var EMO = ["⭐", "🚩", "🧱", "◢", "🔥", "🧽", "↺"];
    function paintBar(){
        var t = (TX[GK.lang()] || TX.ja).tools;
        bar.innerHTML = EMO.map(function(e, i){ return '<button type="button" data-t="' + i + '" class="' + (tool === i ? "sel" : "") + '" aria-label="' + t[i].replace(/"/g, "") + '" title="' + t[i].replace(/"/g, "") + '">' + e + '<small>' + t[i].replace(/^\S+\s/, "") + '</small></button>';
        }).join("");
    }
    bar.addEventListener("click", function(e){
        var b = e.target.closest("[data-t]"); if(!b) return; var i = +b.dataset.t; GK.sfx("tap");
        if(i === 6){ extra = {statics: [], lava: []}; apply(); replay(); tool = -1; paintBar(); return; }
        tool = tool === i ? -1 : i; paintBar(); say(tool >= 0 ? (TX[GK.lang()] || TX.ja).hint[tool] : "");
    });
    function say(s){ note.textContent = s; note.classList.toggle("on", !!s); clearTimeout(say._t); if(s) say._t = setTimeout(function(){ note.classList.remove("on"); }, 3000); }
    function nearest(x, y){
        var best = null, bd = 70;
        extra.statics.forEach(function(b, i){ var d = Math.hypot(b.x - x, b.y - y); if(d < bd){ bd = d; best = {k: "statics", i: i}; } });
        extra.lava.forEach(function(l, i){ var d = Math.hypot(l.x - x, l.y - y); if(d < bd){ bd = d; best = {k: "lava", i: i}; } });
        if(extra.goal && Math.hypot(extra.goal.x - x, extra.goal.y - y) < bd){ bd = Math.hypot(extra.goal.x - x, extra.goal.y - y); best = {k: "goal"}; }
        if(extra.star && Math.hypot(extra.star.x - x, extra.star.y - y) < bd){ best = {k: "star"}; }
        return best;
    }
    window.addEventListener("pointerdown", function(e){
        if(!X || tool < 0 || !(X.S.scr === "play" && X.S.mode === "sand")) return;
        var cv = $("cv"); if(!cv || e.target !== cv) return;
        e.preventDefault(); e.stopImmediatePropagation();
        var r = cv.getBoundingClientRect(), x = Math.round((e.clientX - r.left - X.S.ox) / X.S.scale / 10) * 10, y = Math.round((e.clientY - r.top - X.S.oy) / X.S.scale / 10) * 10;
        x = Math.max(20, Math.min(940, x)); y = Math.max(20, Math.min(520, y));
        if(tool === 0) extra.star = {x: x, y: y};
        else if(tool === 1) extra.goal = {x: x, y: y};
        else if(tool === 2){ if(extra.statics.length < 40) extra.statics.push({x: x, y: y, w: 160, h: 24, a: 0}); }
        else if(tool === 3){ if(extra.statics.length < 40) extra.statics.push({x: x, y: y, w: 160, h: 24, a: 22}); }
        else if(tool === 4){ if(extra.lava.length < 40) extra.lava.push({x: x, y: y, w: 160, h: 50}); }
        else if(tool === 5){ var n = nearest(x, y); if(n){ if(n.k === "goal") extra.goal = null; else if(n.k === "star") extra.star = null; else extra[n.k].splice(n.i, 1); } }
        GK.sfx("coin"); apply(); replay();
    }, true);
    // ⭐ の ばあい: 🛠 ボタンを 「アクション」バーに
    var wasBad = 0, doneT = 0;
    function tick(){
        if(!X) return;
        var sand = X.S.scr === "play" && X.S.mode === "sand";
        var mkb = $("bMk"); if(mkb){ mkb.style.display = sand ? "" : "none"; mkb.textContent = tx("mk"); }
        bar.classList.toggle("on", sand && openBar); if(!sand) say("");
        if(sand && X.S.world){
            var s = X.S.world.status;
            if(s === "win" && !doneT){ doneT = 1; X.toast(tx("win"), 4200); GK.sfx("win"); try{ GK.confetti(); }catch(_e){} setTimeout(function(){ doneT = 0; if(X.S.mode === "sand") replay(); }, 2200); }
            else if(s === "lose" && !wasBad){ wasBad = 1; X.toast(tx("lose"), 1200); setTimeout(function(){ wasBad = 0; if(X.S.mode === "sand") replay(); }, 900); }
        }
    }
    function start(x){
        X = x; apply();
        var acts = $("acts"), first = $("bHint");
        var b = document.createElement("button"); b.type = "button"; b.id = "bMk"; b.style.display = "none";
        b.addEventListener("click", function(){ openBar = !openBar; GK.sfx("tap"); paintBar(); if(openBar) say(tx("on")); else { tool = -1; say(""); } });
        if(acts) acts.insertBefore(b, first || null);
        paintBar(); setInterval(tick, 250);
    }
    window.WCMk.start = start;
    if(window.__wc) start(window.__wc);
})();
