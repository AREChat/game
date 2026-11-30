"use strict";
/* ことばクラフト：そざいパレット（＋）／なぞなぞヒント／ほぞん（100こ・ログインなし）／かんりしゃへ とうこう／こたえを みる
   wc-ui.js が 作った window.__wc を つかう。 */
(function(){
    var X = null;
    function $(id){ return document.getElementById(id); }
    var TX = {
        ja: {pal: "そざい", search: "さがす", sp: "とくべつ", close: "とじる", hintT: "💡 ヒント（なぞなぞ）", used: "つかった ことが ある", unused: "まだ つかっていない", pick: "えらんで ならべよう",
            guess: "どれかな？", right: "せいかい！ ずかんに のったよ", wrong: "ざんねん…もういちど", saveT: "ほぞん・ひきつぎ", sv: "💾 ほぞん・ひらく", ld: "📂 ひらく", ps: "📮 とうこう", ans: "👁 こたえ",
            slotName: "なまえ", saveNew: "いまの ステージを ほぞん", saved: "ほぞんしたよ", full: "100こ いっぱいです。いらない ものを けしてね", load: "ひらく", del: "けす", empty: "まだ ありません",
            who: "あなたの なまえ（ほぞん用）", code: "ひきつぎコード", copy: "コピー", paste: "コードを はりつけて ひらく", copied: "コピーしたよ", bad: "コードが よめません", imp: "ひきつぐ",
            posted: "コードを コピーしました。ひらいた ページに はりつけて、かんりしゃに おくってね", post2: "とうこう用の ページを ひらきます",
            noPl: "まだ なにも ならべていません", slots: "ほぞん {n} / 100", mine: "（この ブラウザ）",
            ansT: "こたえ", ansNone: "このステージには こたえの 用意が ありません", ansPat: "パターン", ansTry: "この こたえを ならべてみる", ansWhy: "どうして？", ansAt: "「{w}」を {pos}に、むきは {ang}で おく",
            posL: "ひだり", posC: "まんなか", posR: "みぎ", posT: "うえ", posM: "なか", posB: "した", angs: ["→ みぎむき", "↘ みぎしたむき", "↓ したむき", "↙ ひだりしたむき", "← ひだりむき", "↖ ひだりうえむき", "↑ うえむき", "↗ みぎうえむき"],
            rr: "こたえ（コツ）", rrNone: "コツは ありません", closeAll: "とじる"},
        en: {pal: "Materials", search: "Search", sp: "Special", close: "Close", hintT: "💡 Hint (riddle)", used: "Used before", unused: "Not used yet", pick: "Pick one to place",
            guess: "Which one?", right: "Correct! Added to the book", wrong: "Not quite… try again", saveT: "Save & transfer", sv: "💾 Save / Open", ld: "📂 Open", ps: "📮 Submit", ans: "👁 Answer",
            slotName: "Name", saveNew: "Save this stage", saved: "Saved", full: "100 slots are full. Delete one first", load: "Open", del: "Delete", empty: "None yet",
            who: "Your name (for saves)", code: "Transfer code", copy: "Copy", paste: "Paste a code to open", copied: "Copied", bad: "Cannot read the code", imp: "Import",
            posted: "Code copied. Paste it into the page that opens to send it to the admin", post2: "Opening the submit page",
            noPl: "Nothing placed yet", slots: "Saved {n} / 100", mine: "(this browser)",
            ansT: "Answer", ansNone: "No answer is prepared for this stage", ansPat: "Pattern", ansTry: "Place this answer", ansWhy: "Why?", ansAt: "Place \"{w}\" {pos}, facing {ang}",
            posL: "on the left", posC: "in the middle", posR: "on the right", posT: "top", posM: "center", posB: "bottom", angs: ["→ right", "↘ down-right", "↓ down", "↙ down-left", "← left", "↖ up-left", "↑ up", "↗ up-right"],
            rr: "Answer (tips)", rrNone: "No tips", closeAll: "Close"},
        zh: {pal: "素材", search: "搜索", sp: "特别", close: "关闭", hintT: "💡 提示（谜语）", used: "用过", unused: "还没用过", pick: "选一个来放置",
            guess: "是哪个？", right: "答对了！已加入图鉴", wrong: "不对…再试一次", saveT: "保存·转移", sv: "💾 保存·打开", ld: "📂 打开", ps: "📮 投稿", ans: "👁 答案",
            slotName: "名称", saveNew: "保存当前关卡", saved: "已保存", full: "100 个已满，请先删除", load: "打开", del: "删除", empty: "还没有",
            who: "你的名字（保存用）", code: "转移代码", copy: "复制", paste: "粘贴代码打开", copied: "已复制", bad: "无法读取代码", imp: "导入",
            posted: "已复制代码。粘贴到打开的页面里，发送给管理员", post2: "正在打开投稿页面",
            noPl: "还没有放任何东西", slots: "已保存 {n} / 100", mine: "（此浏览器）",
            ansT: "答案", ansNone: "此关卡没有准备答案", ansPat: "方案", ansTry: "按这个答案摆放", ansWhy: "为什么？", ansAt: "把「{w}」放在{pos}，朝向{ang}",
            posL: "左边", posC: "中间", posR: "右边", posT: "上方", posM: "中部", posB: "下方", angs: ["→ 向右", "↘ 右下", "↓ 向下", "↙ 左下", "← 向左", "↖ 左上", "↑ 向上", "↗ 右上"],
            rr: "答案（诀窍）", rrNone: "没有诀窍", closeAll: "关闭"},
        ko: {pal: "소재", search: "검색", sp: "특별", close: "닫기", hintT: "💡 힌트(수수께끼)", used: "써 봤어요", unused: "아직 안 썼어요", pick: "골라서 놓아요",
            guess: "어느 것일까요?", right: "정답! 도감에 실렸어요", wrong: "아쉬워요…다시", saveT: "저장·이어하기", sv: "💾 저장·열기", ld: "📂 열기", ps: "📮 투고", ans: "👁 정답",
            slotName: "이름", saveNew: "지금 스테이지 저장", saved: "저장했어요", full: "100개가 가득 찼어요. 먼저 지워 주세요", load: "열기", del: "지우기", empty: "아직 없어요",
            who: "내 이름(저장용)", code: "이어하기 코드", copy: "복사", paste: "코드를 붙여넣어 열기", copied: "복사했어요", bad: "코드를 읽을 수 없어요", imp: "가져오기",
            posted: "코드를 복사했어요. 열린 페이지에 붙여넣어 관리자에게 보내세요", post2: "투고 페이지를 열어요",
            noPl: "아직 아무것도 놓지 않았어요", slots: "저장 {n} / 100", mine: "(이 브라우저)",
            ansT: "정답", ansNone: "이 스테이지는 정답이 준비되어 있지 않아요", ansPat: "패턴", ansTry: "이 정답대로 놓아 보기", ansWhy: "왜 그럴까요?", ansAt: "\"{w}\"을(를) {pos}에, 방향은 {ang}(으)로 놓아요",
            posL: "왼쪽", posC: "가운데", posR: "오른쪽", posT: "위", posM: "중간", posB: "아래", angs: ["→ 오른쪽", "↘ 오른쪽 아래", "↓ 아래", "↙ 왼쪽 아래", "← 왼쪽", "↖ 왼쪽 위", "↑ 위", "↗ 오른쪽 위"],
            rr: "정답(요령)", rrNone: "요령이 없어요", closeAll: "닫기"}
    };
    function tx(k, v){ var l = (window.GK && GK.lang && GK.lang()) || "ja"; var s = (TX[l] && TX[l][k] != null ? TX[l][k] : TX.ja[k]); if(typeof s === "string" && v){ Object.keys(v).forEach(function(n){ s = s.split("{" + n + "}").join(v[n]); }); } return s; }
    function lang(){ var l = GK.lang(); return l === "zh" ? "zh" : l; }
    function esc(s){ return X.esc(s); }

    // ===== なぞなぞ（ヒント）=====
    function riddleText(id){ var M = window.WCMat; var l = GK.lang(); return M ? M.riddle(id, l === "zh" ? "en" : l) : ""; }     // 中国語では 英語の なぞなぞ
    function choicesFor(id){
        // 正解 ＋ おなじ なかまの ダミー 2つ（ざいりょう/とくべつ）
        var D = X.D, n = D.NMAP[id], pool = D.NOUNS.filter(function(o){ return o.id !== id && o.cat === n.cat; });
        if(pool.length < 2) pool = D.NOUNS.filter(function(o){ return o.id !== id; });
        var h = 0; for(var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
        var a = pool[h % pool.length], b = pool[(h * 7 + 3) % pool.length]; if(b === a) b = pool[(h + 1) % pool.length];
        var arr = [n, a, b]; var r = h % 3; arr = arr.slice(r).concat(arr.slice(0, r));
        return arr;
    }
    function riddleOpen(id){
        var box = $("riddle"); if(!box) return; var n = X.D.NMAP[id]; if(!n) return;
        var ch = choicesFor(id);
        box.innerHTML = '<div class="rbox"><div class="rt">' + esc(tx("hintT")) + '</div><p>' + esc(riddleText(id)) + '</p><div class="rq">' + esc(tx("guess")) + '</div><div class="rc">' +
            ch.map(function(c){ return '<button type="button" data-g="' + c.id + '">' + c.emoji + " " + esc(X.NM(c)) + '</button>'; }).join("") + '</div><div class="rr" id="rres"></div><div class="rcl"><button type="button" data-rc="1">' + esc(tx("close")) + '</button></div></div>';
        box.dataset.id = id; box.classList.add("on");
    }
    function riddleClose(){ var b = $("riddle"); if(b){ b.classList.remove("on"); b.innerHTML = ""; } }
    document.addEventListener("click", function(e){
        var b = $("riddle"); if(!b || !b.classList.contains("on")) return;
        if(e.target.closest("[data-rc]") || e.target === b){ riddleClose(); return; }
        var g = e.target.closest("[data-g]"); if(!g) return;
        var id = b.dataset.id, res = $("rres");
        if(g.dataset.g === id){
            X.S.disc[id] = 1; X.save.set("disc", Object.keys(X.S.disc)); try{ X.buildZukan(); }catch(_e){}
            res.textContent = "⭕ " + tx("right"); res.className = "rr ok"; GK.sfx("coin");
            setTimeout(function(){ riddleClose(); if(window.WCPal) WCPal.refresh(); }, 900);
        }else{ res.textContent = "❌ " + tx("wrong"); res.className = "rr ng"; GK.sfx("ng"); g.disabled = true; }
    });

    // ===== そざいパレット =====
    var pal = {tab: "special", q: ""};
    function groups(){
        var D = X.D, M = window.WCMat, out = [{id: "special", name: tx("sp"), em: "⭐"}];
        (M ? M.mats : []).forEach(function(m){ var l = GK.lang(); out.push({id: m.id, name: (l === "zh" ? m.n.en : (m.n[l] || m.n.ja)), em: m.em}); });
        return out;
    }
    function palBuild(){
        var box = $("palette"); if(!box) return;
        var D = X.D, tabs = groups(), q = pal.q.trim().toLowerCase();
        var items = D.NOUNS.filter(function(n){
            if(q){ return [].concat(n.ja || [], n.en || [], n.ko || []).some(function(w){ return String(w).toLowerCase().indexOf(q) >= 0; }); }
            return n.cat === pal.tab;
        });
        var th = tabs.map(function(g){ return '<button type="button" class="tab' + (!q && g.id === pal.tab ? " on" : "") + '" data-tab="' + g.id + '">' + g.em + " " + esc(g.name) + '</button>'; }).join("");
        var tiles = items.map(function(n){
            var used = X.S.disc[n.id];
            return '<div class="pt' + (used ? "" : " new") + '"><button type="button" class="pb" data-w="' + esc(X.NM(n)) + '" data-n="' + n.id + '"><span class="e">' + n.emoji + '</span><small>' + esc(X.NM(n)) + '</small></button>' +
                (used ? "" : '<button type="button" class="hb" data-hint="' + n.id + '" title="' + esc(tx("hintT")) + '" aria-label="' + esc(tx("hintT")) + '">💡</button>') + '</div>';
        }).join("");
        box.innerHTML = '<div class="ph"><b>' + esc(tx("pal")) + '</b><input id="palQ" type="search" placeholder="' + esc(tx("search")) + '" value="' + esc(pal.q) + '" autocomplete="off"><button type="button" data-pc="1" class="pcl">✕</button></div>' +
            '<div class="tabs">' + th + '</div><div class="grid">' + tiles + '</div>';
    }
    var WCPal = {
        open: function(){ var b = $("palette"); if(!b) return; palBuild(); b.classList.add("on"); },
        close: function(){ var b = $("palette"); if(b) b.classList.remove("on"); X.variantClose(); },
        refresh: function(){ var b = $("palette"); if(b && b.classList.contains("on")) { var sc = b.querySelector(".grid"), top = sc ? sc.scrollTop : 0; palBuild(); var g2 = b.querySelector(".grid"); if(g2) g2.scrollTop = top; } }
    };
    window.WCPal = WCPal;
    document.addEventListener("click", function(e){
        var b = $("palette"); if(!b || !b.classList.contains("on")) return;
        if(e.target.closest("[data-pc]")){ WCPal.close(); return; }
        var tb = e.target.closest("[data-tab]"); if(tb){ pal.tab = tb.dataset.tab; pal.q = ""; palBuild(); GK.sfx("tap"); return; }
        var hb = e.target.closest("[data-hint]"); if(hb){ riddleOpen(hb.dataset.hint); GK.sfx("tap"); return; }
        if(e.target === b) WCPal.close();
    });
    document.addEventListener("input", function(e){ if(e.target && e.target.id === "palQ"){ pal.q = e.target.value; var pos = e.target.selectionStart; palBuild(); var i = $("palQ"); if(i){ i.focus(); try{ i.setSelectionRange(pos, pos); }catch(_e){} } } });
    document.addEventListener("keydown", function(e){ if(e.key === "Escape"){ var r = $("riddle"); if(r && r.classList.contains("on")){ riddleClose(); e.stopPropagation(); return; } var b = $("palette"); if(b && b.classList.contains("on")){ WCPal.close(); e.stopPropagation(); } } }, true);
    // 「パレットの そざい」を タッチ → ながい？みじかい？…（chipAsk は wc-ui.js が 受け持つ）
    document.addEventListener("click", function(e){
        var pb = e.target.closest("#palette .pb"); if(!pb) return; e.stopPropagation(); X.variantOpen(pb);
    }, true);
    // ずかんの ？ を おすと なぞなぞ
    document.addEventListener("click", function(e){ var c = e.target.closest("#zgrid .cardbtn"); if(!c || !c.dataset.id) return; if(!X.S.disc[c.dataset.id]) riddleOpen(c.dataset.id); });

    // ===== ほぞん（ログインなし：この ブラウザの 中。ログインして いれば 自動で ひきつがれる）=====
    var MAXSLOT = 100;
    function slots(){ var a = X.save.get("slots", []); return Array.isArray(a) ? a : []; }
    function putSlots(a){ X.save.set("slots", a.slice(0, MAXSLOT)); }
    function who(){ return X.save.get("who", ""); }
    function enc(pl, name, mk){ var o = {v: 1, n: String(name || "").slice(0, 24), pl: pl.map(function(p){ return [p.w, Math.round(p.x), Math.round(p.y), Math.round(p.a || 0), p.fixed ? 1 : 0]; })}; if(mk) o.mk = mk; var j = JSON.stringify(o); try{ return "WC1:" + btoa(unescape(encodeURIComponent(j))); }catch(_e){ return ""; } }
    function dec(code){
        try{ code = String(code || "").trim(); if(code.indexOf("WC1:") !== 0) return null; var o = JSON.parse(decodeURIComponent(escape(atob(code.slice(4)))));
            if(!o || !Array.isArray(o.pl)) return null; return {name: String(o.n || "").slice(0, 24), mk: cleanMk(o.mk), pl: o.pl.slice(0, 200).map(function(a){ return {w: String(a[0]).slice(0, 14), x: +a[1] || 0, y: +a[2] || 0, a: +a[3] || 0, fixed: a[4] ? 1 : 0}; })}; }catch(_e){ return null; }
    }
    function cleanMk(m){ try{ return window.WCMk ? window.WCMk.clean(m) : null; }catch(_e){ return null; } }
    function curMk(){ try{ return window.WCMk ? window.WCMk.get() : null; }catch(_e){ return null; } }
    function savesheet(){ var b = $("saveSheet"); if(!b) return; paintSave(); b.classList.add("on"); }
    function paintSave(){
        var b = $("saveSheet"), sl = slots(), n = sl.length;
        b.innerHTML = '<div class="sbox"><div class="ph"><b>' + esc(tx("saveT")) + '</b><span class="cnt">' + esc(tx("slots", {n: n})) + '</span><button type="button" data-sc="1" class="pcl">✕</button></div>' +
            '<div class="srow"><label>' + esc(tx("who")) + '</label><input id="svWho" maxlength="16" value="' + esc(who()) + '"></div>' +
            '<div class="srow"><input id="svName" maxlength="16" placeholder="' + esc(tx("slotName")) + '"><button type="button" class="big" data-sv="1">' + esc(tx("saveNew")) + '</button></div>' +
            '<div class="slist">' + (sl.length ? sl.map(function(s, i){ return '<div class="sl"><b>' + esc(s.name || ("#" + (i + 1))) + '</b><small>' + (s.pl ? s.pl.length : 0) + ' · ' + new Date(s.t || 0).toLocaleDateString() + '</small><span><button type="button" data-ld="' + i + '">' + esc(tx("load")) + '</button><button type="button" data-ps="' + i + '">📮</button><button type="button" data-dl="' + i + '" class="off">' + esc(tx("del")) + '</button></span></div>'; }).join("") : '<p class="sub">' + esc(tx("empty")) + '</p>') + '</div>' +
            '<div class="srow"><b>' + esc(tx("code")) + '</b></div><div class="srow"><textarea id="svCode" rows="2" placeholder="WC1:..."></textarea></div>' +
            '<div class="srow"><button type="button" data-cp="1">' + esc(tx("copy")) + '</button><button type="button" data-im="1">' + esc(tx("imp")) + '</button></div></div>';
    }
    function curPl(){ return (X.S.pl || []).map(function(p){ return {w: p.w, x: p.x, y: p.y, a: p.a || 0, fixed: p.fixed ? 1 : 0}; }); }
    function loadPl(pl, name, mk){
        if(!(X.S.scr === "play" && X.S.mode === "sand")) X.openStage(X.SANDBOX, "sand");
        if(window.WCMk) window.WCMk.set(mk || null);
        X.S.pl = []; X.rebuild();
        pl.forEach(function(p){ var q = {w: p.w, x: p.x, y: p.y, a: p.a || 0}; if(p.fixed) q.fixed = 1; X.WC.add(X.S.world, q); X.S.pl.push(q); try{ var r = X.D.make(p.w); if(r.noun) { X.S.disc[r.noun] = 1; } }catch(_e){} });
        X.save.set("disc", Object.keys(X.S.disc)); X.hud();
        if(name) X.toast(name, 1500);
    }
    function postCode(code){
        if(!code){ X.toast(tx("noPl")); return; }
        try{ navigator.clipboard && navigator.clipboard.writeText(code).catch(function(){}); }catch(_e){}
        X.toast(tx("posted"), 4200);
        var body = "【ことばクラフト：ステージ とうこう】\nなまえ: " + (who() || "-") + "\n\n```\n" + code + "\n```\n";
        if(code.length < 5500){ try{ window.open("https://github.com/arechat/ARE/issues/new?title=" + encodeURIComponent("ことばクラフト ステージ とうこう") + "&body=" + encodeURIComponent(body), "_blank", "noopener"); }catch(_e){} }
    }
    document.addEventListener("click", function(e){
        var b = $("saveSheet"); if(!b || !b.classList.contains("on")) return;
        if(e.target.closest("[data-sc]") || e.target === b){ b.classList.remove("on"); return; }
        var sl = slots();
        if(e.target.closest("[data-sv]")){
            var pl = curPl(), mk0 = curMk(); if(!pl.length && !mk0){ X.toast(tx("noPl")); return; }
            if(sl.length >= MAXSLOT){ X.toast(tx("full"), 2600); return; }
            var nm = ($("svName").value || "").trim() || ("#" + (sl.length + 1)); X.save.set("who", ($("svWho").value || "").trim());
            sl.unshift({id: "s" + Date.now().toString(36), name: nm, t: Date.now(), pl: pl, mk: mk0}); putSlots(sl); paintSave(); X.toast(tx("saved")); GK.sfx("coin"); return;
        }
        var ld = e.target.closest("[data-ld]"); if(ld){ var s = sl[+ld.dataset.ld]; if(s){ b.classList.remove("on"); loadPl(s.pl, s.name, s.mk); } return; }
        var dl = e.target.closest("[data-dl]"); if(dl){ sl.splice(+dl.dataset.dl, 1); putSlots(sl); paintSave(); return; }
        var ps = e.target.closest("[data-ps]"); if(ps){ var s2 = sl[+ps.dataset.ps]; if(s2) postCode(enc(s2.pl, s2.name, s2.mk)); return; }
        if(e.target.closest("[data-cp]")){ var c = enc(curPl(), ($("svName").value || "").trim(), curMk()); if(!c){ X.toast(tx("noPl")); return; } $("svCode").value = c; try{ navigator.clipboard && navigator.clipboard.writeText(c).catch(function(){}); }catch(_e){} X.toast(tx("copied")); return; }
        if(e.target.closest("[data-im]")){
            var d = dec($("svCode").value); if(!d){ X.toast(tx("bad")); return; }
            if(sl.length >= MAXSLOT){ X.toast(tx("full"), 2600); return; }
            sl.unshift({id: "s" + Date.now().toString(36), name: d.name || "import", t: Date.now(), pl: d.pl, mk: d.mk}); putSlots(sl); paintSave(); X.toast(tx("saved")); return;
        }
    });
    document.addEventListener("input", function(e){ if(e.target && e.target.id === "svWho") X.save.set("who", e.target.value.trim()); });

    // ===== こたえを みる（ステージ）=====
    function posWord(x, y){ var px = x < 320 ? tx("posL") : x < 640 ? tx("posC") : tx("posR"), py = y < 180 ? tx("posT") : y < 360 ? tx("posM") : tx("posB"); var l = GK.lang(); return l === "ja" ? px + "・" + py : px + " / " + py; }
    function angWord(a){ a = ((Math.round(a) % 360) + 360) % 360; var i = Math.round(a / 45) % 8; return tx("angs")[i]; }
    function nameOfWord(w){ var r = X.D.make(w); var nm = r.noun ? X.NM(r.noun) : w; var ms = (r.parse && r.parse.mods || []); return (ms.length ? (X.D.MMAP[ms[0]] ? (X.D.MMAP[ms[0]][GK.lang() === "zh" ? "en" : GK.lang()] || X.D.MMAP[ms[0]].ja)[0] + " " : "") : "") + nm; }
    function patterns(st){
        var out = [];
        if(st.sol && st.sol.length) out.push({sol: st.sol, main: 1});
        (window.WCAlts && window.WCAlts[st.id] || []).forEach(function(s){ out.push({sol: s}); });
        return out;
    }
    function ansOpen(){
        var st = X.S.stage, box = $("ansSheet"); if(!box || !st || X.S.mode === "sand") return;
        var pats = patterns(st);
        var html = '<div class="sbox"><div class="ph"><b>' + esc(tx("ansT")) + ' — ' + esc(X.L(st.name)) + '</b><button type="button" data-ac="1" class="pcl">✕</button></div>';
        if(!pats.length) html += '<p class="sub">' + esc(tx("ansNone")) + '</p>';
        pats.forEach(function(p, i){
            html += '<div class="apat"><h4>' + esc(tx("ansPat")) + ' ' + (i + 1) + '</h4><ol>' +
                p.sol.map(function(s){ return '<li>' + esc(tx("ansAt", {w: nameOfWord(s.w), pos: posWord(s.x, s.y), ang: angWord(s.a || 0)})) + (s.fixed ? "" : "") + '</li>'; }).join("") + '</ol>' +
                '<button type="button" data-at="' + i + '">' + esc(tx("ansTry")) + '</button></div>';
        });
        html += '<div class="awhy"><b>' + esc(tx("ansWhy")) + '</b><p>' + esc(X.L(st.hint)) + '</p></div></div>';
        box.innerHTML = html; box.classList.add("on"); box._pats = pats;
    }
    document.addEventListener("click", function(e){
        var b = $("ansSheet"); if(!b || !b.classList.contains("on")) return;
        if(e.target.closest("[data-ac]") || e.target === b){ b.classList.remove("on"); return; }
        var at = e.target.closest("[data-at]"); if(at){
            var p = b._pats[+at.dataset.at]; if(!p) return; b.classList.remove("on");
            X.S.pl = p.sol.map(function(s){ var q = {w: s.w, x: s.x, y: s.y, a: s.a || 0}; if(s.fixed) q.fixed = 1; return q; }); X.rebuild(); X.S.sel = -1; GK.sfx("pop");
            p.sol.forEach(function(s){ try{ var r = X.D.make(s.w); if(r.noun) X.S.disc[r.noun] = 1; }catch(_e){} });
        }
    });

    function start(x){
        X = x; window.__wcX = x;
        var bar = $("acts"), first = $("bHint");
        function mk(id, label, fn, cls){ if($(id)) return; var b = document.createElement("button"); b.type = "button"; b.id = id; b.className = cls || ""; b.textContent = label; b.addEventListener("click", function(){ GK.sfx("tap"); fn(); }); bar.insertBefore(b, first); return b; }
        mk("bAns", "", ansOpen); mk("bSave", "", savesheet); mk("bPost", "", function(){ postCode(enc(curPl(), "", curMk())); });
        function lab(){ $("bAns").textContent = tx("ans"); $("bSave").textContent = tx("sv"); $("bPost").textContent = tx("ps"); }
        lab();
        // 画面に よって ボタンを だしわけ（こたえ＝ステージ／ほぞん・ひらく・とうこう＝じゆうに つくる）
        setInterval(function(){ var sand = X.S.mode === "sand", play = X.S.scr === "play"; $("bAns").style.display = (play && !sand) ? "" : "none"; ["bSave", "bPost"].forEach(function(i){ $(i).style.display = (play && sand) ? "" : "none"; }); lab(); }, 400);
    }
    window.WCUI2 = {start: start, tx: tx, enc: enc, dec: dec, riddleOpen: riddleOpen};
    if(window.__wc) start(window.__wc);
})();
