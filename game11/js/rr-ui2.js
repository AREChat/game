"use strict";
/* ルール・ルーレット：「こたえ（コツ）を みる」ボタン（タイトルと プレイ中）。ぶんしょうは rr-tips.js */
(function(){
    var RR = window.RR, GK = window.GK; if(!RR || !RR.TIPS || !GK) return;
    function $(id){ return document.getElementById(id); }
    var TX = {
        ja: {btn: "💡 こたえ・コツ", t: "こたえ・コツを みる", ans: "こたえ", how: "あそびかた", rules: "ルールの へんか", close: "とじる", now: "いま のってる", pat: "こたえ"},
        en: {btn: "💡 Answers & Tips", t: "Answers & Tips", ans: "Answer", how: "How to play", rules: "Rule twists", close: "Close", now: "Now playing", pat: "Answer"},
        zh: {btn: "💡 答案·窍门", t: "查看答案·窍门", ans: "答案", how: "玩法", rules: "规则变化", close: "关闭", now: "当前", pat: "答案"},
        ko: {btn: "💡 정답·요령", t: "정답·요령 보기", ans: "정답", how: "플레이 방법", rules: "규칙 변화", close: "닫기", now: "지금 플레이", pat: "정답"}
    };
    function tx(k){ var l = GK.lang(); return (TX[l] || TX.ja)[k]; }
    function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
    function L(o){ var l = GK.lang(); return (o && (o[l] || o.ja)) || ""; }
    var box = document.createElement("div"); box.className = "modal"; box.id = "mTips";
    box.innerHTML = '<div class="box" style="text-align:left;max-height:86vh;overflow:auto;width:min(94vw,520px)"><h2 id="tpT" style="font-size:20px"></h2><div id="tpBody"></div><div class="row" style="margin-top:10px;text-align:center"><button id="tpClose" type="button" class="big"></button></div></div>';
    document.body.appendChild(box);
    var st = document.createElement("style"); st.textContent = "#tpBody details{background:rgba(255,255,255,.08);border-radius:12px;margin:6px 0;padding:6px 10px}#tpBody summary{cursor:pointer;font-weight:800;font-size:15px}#tpBody details.cur{outline:2px solid #ffe36a}#tpBody p{margin:6px 0;font-size:13.5px;line-height:1.6}#tpBody h3{font-size:14px;margin:12px 0 4px;color:#ffe36a}#tpBody .pt{background:rgba(0,0,0,.25);border-radius:8px;padding:5px 8px;margin:4px 0;font-size:13px;line-height:1.55}#tpBody .pt b{color:#7dffb0}#bTips{margin-top:2px}#tipPill{cursor:pointer}";
    document.head.appendChild(st);
    function build(cur, mods){
        var h = '<h3>' + esc(tx("how") + " / " + tx("ans")) + '</h3>';
        RR.GAMES.forEach(function(g){
            var tp = RR.TIPS[g.id], arr = tp && (tp[GK.lang()] || tp.ja) || [];
            h += '<details' + (cur === g.id ? ' open class="cur"' : "") + '><summary>' + g.em + " " + esc(L(g.n)) + (cur === g.id ? " ◀ " + esc(tx("now")) : "") + '</summary><p>' + esc(L(g.how)) + '</p>' +
                arr.map(function(s, i){ return '<div class="pt"><b>' + esc(tx("pat")) + (arr.length > 1 ? " " + (i + 1) : "") + '</b>　' + esc(s) + '</div>'; }).join("") + '</details>';
        });
        h += '<h3>' + esc(tx("rules")) + '</h3>';
        Object.keys(RR.MODTIPS).forEach(function(id){
            var m = RR.MOD[id], on = mods && mods.indexOf(id) >= 0;
            h += '<details' + (on ? ' open class="cur"' : "") + '><summary>' + m.em + " " + esc(L(m.n)) + (on ? " ◀ " + esc(tx("now")) : "") + '</summary><p>' + esc(L(m.d)) + '</p><div class="pt">' + esc(L(RR.MODTIPS[id])) + '</div></details>';
        });
        return h;
    }
    function open(inPlay){
        var S = window.__rrState || {}, cur = null, mods = null;
        if(inPlay && S.run && S.run.cur){ cur = S.run.cur.g.id; mods = S.run.cur.mods; }
        $("tpT").textContent = tx("t"); $("tpBody").innerHTML = build(cur, mods); $("tpClose").textContent = tx("close");
        box.classList.add("on"); window.__rrPaused = true;
        var d = $("tpBody").querySelector("details.cur"); if(d) setTimeout(function(){ try{ d.scrollIntoView({block: "nearest"}); }catch(_e){} }, 30);
    }
    function close(){ box.classList.remove("on"); window.__rrPaused = false; }
    $("tpClose").onclick = close; box.addEventListener("click", function(e){ if(e.target === box) close(); });
    document.addEventListener("keydown", function(e){ if(box.classList.contains("on") && (e.key === "Escape" || e.code === "Escape")){ e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
    // タイトルの ボタン
    var menu = document.querySelector("#s-title .menu"), b = document.createElement("button"); b.id = "bTips"; b.type = "button"; if(menu) menu.appendChild(b);
    b.onclick = function(){ open(false); };
    // プレイ中の 💡（じかんは とまる）
    var top = $("top"), pill = document.createElement("button"); pill.id = "tipPill"; pill.type = "button"; pill.className = "pill"; pill.textContent = "💡"; pill.style.cssText = "border:0;font:inherit;color:inherit"; if(top) top.appendChild(pill);
    pill.onclick = function(){ open(true); };
    function paint(){ b.textContent = tx("btn"); pill.setAttribute("aria-label", tx("btn")); }
    paint(); setInterval(paint, 800);
    window.__rrTips = {open: open, close: close};
})();
