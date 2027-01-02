/*
 * ⚠ 消さないでください（DO NOT DELETE）
 * このファイルは GitHub から削除・移動・名前変更をしないでください。
 * 理由：全ゲームが読みこむ共通ファイルです（are-offline.js が じどうで 読みこみます）。
 * 消してしまったときは、git の履歴から戻せます（git log --diff-filter=D -- <このファイルのパス>）。
 */
"use strict";
/* ===== ゲームの BGM（Googleドライブ置き場）＝ 全ゲーム共通（2026-12-07）=====
 * 置き場所：マイドライブ ＞ chat保存 ＞ game_bgm ＞ ゲームごとの フォルダ（ファイルは あなたが 自分で おく）
 * 受け口　：AIbot の GAS の bgm.gs（?action=bgm&op=list ／ op=part）。 GAS の URL は ARE の pwa-config.json（are-pwa.js と おなじ）
 *
 * ・その ゲームの フォルダに 曲が あれば、その曲（何曲でも・名前の じゅんに つづけて）を ながす。なければ game_bgm 直下の 共通の曲。どちらも なければ 何もしない（いままでの BGM が そのまま）
 * ・オフライン：ネットに つながっている あいだに 曲を ブラウザ（IndexedDB）へ ほぞん。 電波が なくても ほぞんした 曲が ながれる（ほぞんの 状態は 🎶 ボタンの 中で 見られる）
 * ・曲を 入れかえたら（ドライブの 更新日が かわったら）、つぎに ネットに つながった ときに じどうで 入れかえる
 * ・GAS への 問い合わせは 少なく（一覧は 10分に 1回まで・曲は 1回 ほぞんしたら もう 取りに いかない）。 Supabase は つかわない
 * ・ドライブの BGM が ながれて いる あいだは、ゲームが もともと もっている BGM（くりかえしの 音楽ファイル／WebAudio の 自動演奏）を とめる。 ドライブの BGM を OFF に すると もとに もどる
 *
 * 使い方：are-offline.js が じどうで 読みこむ ので、ふつうは 何もしなくて いい。 window.AREBgm（owns / on / off / next / prev / state）
 *   <html data-bgm-drive="off"> … そのページでは つかわない（リズムゲームなど 音が ゲームの 一部の もの）
 */
(function(){
    if(window.AREBgm) return;
    var cs = document.currentScript, SRC = ""; try{ SRC = (cs && cs.src) || ""; }catch(_e){}
    var DS = (cs && cs.dataset) || {};
    try{ if(window.top !== window) return; }catch(_e){ return; }                                  // 窓の 中の 窓（iframe）では しない（二重に ならないように）
    try{ if(document.documentElement.getAttribute("data-bgm-drive") === "off") return; }catch(_e){}

    // ---------- どの ゲームか（フォルダ名 ＝ ゲームの 場所。 game2/quest2 → game2_quest2）----------
    var ROOT = ""; try{ ROOT = SRC ? new URL("../", SRC).href : ""; }catch(_e){}
    function gameKey(){
        if(window.ARE_BGM_KEY) return String(window.ARE_BGM_KEY);
        try{
            var rp = ROOT ? new URL(ROOT).pathname : "/", p = location.pathname;
            if(p.indexOf(rp) !== 0) return "";
            var rel = p.slice(rp.length).replace(/[^/]*$/, "").replace(/\/+$/, "");
            if(!rel || /^(genre|help|thumbs|desktop|img|shared|tools|guide)(\/|$)/.test(rel)) return "";
            var k = rel.split("/").join("_");
            return /^[A-Za-z0-9_\-]{1,40}$/.test(k) ? k : "";
        }catch(_e){ return ""; }
    }
    var KEY = gameKey();
    if(!KEY) return;
    // 音が ゲームの 一部で、BGM を かさねると こまる ゲーム（ポコポコ太鼓：曲に あわせて たたく）
    if(KEY === "game15" && !window.ARE_BGM_FORCE) return;

    // ---------- ことば ----------
    var LANG = "ja"; try{ var lg = localStorage.getItem("are_lang"); if(/^(ja|en|zh|ko)$/.test(lg)) LANG = lg; }catch(_e){}
    var TX = {
        title: {ja: "🎶 ゲームの BGM", en: "🎶 Game BGM", zh: "🎶 游戏BGM", ko: "🎶 게임 BGM"},
        btn: {ja: "BGM（ドライブの 曲）", en: "BGM (Drive tracks)", zh: "BGM（云端硬盘的曲目）", ko: "BGM (드라이브 곡)"},
        use: {ja: "この ゲームで ドライブの BGM を ながす", en: "Play Drive BGM in this game", zh: "在本游戏中播放云端硬盘BGM", ko: "이 게임에서 드라이브 BGM 재생"},
        vol: {ja: "おんりょう", en: "Volume", zh: "音量", ko: "음량"},
        now: {ja: "ながれている 曲", en: "Now playing", zh: "正在播放", ko: "재생 중"},
        none: {ja: "（まだ ながれていません：画面を タップすると はじまります）", en: "(Tap the screen to start)", zh: "（点击屏幕开始播放）", ko: "(화면을 탭하면 시작돼요)"},
        saved: {ja: "オフラインでも ながれます：{0} ／ {1} 曲 ほぞんずみ", en: "Plays offline too: {0} / {1} tracks saved", zh: "离线也能播放：已保存 {0} / {1} 首", ko: "오프라인에서도 재생돼요: {0} / {1}곡 저장됨"},
        dling: {ja: "ほぞん中… {0}（{1}%）", en: "Saving… {0} ({1}%)", zh: "正在保存… {0}（{1}%）", ko: "저장 중… {0} ({1}%)"},
        offlineWait: {ja: "電波が ありません。ほぞん ずみの 曲だけ ながします（つながったら のこりを ほぞん）", en: "You're offline. Only saved tracks play (the rest will be saved when you reconnect).", zh: "当前离线。仅播放已保存的曲目（联网后会保存其余曲目）。", ko: "오프라인이에요. 저장된 곡만 재생해요(연결되면 나머지를 저장해요)."},
        allBtn: {ja: "📥 ほかの ゲームの 曲も ぜんぶ ほぞん（オフライン用）", en: "📥 Save every game's tracks (for offline)", zh: "📥 保存所有游戏的曲目（离线用）", ko: "📥 모든 게임의 곡 저장(오프라인용)"},
        allDone: {ja: "✅ ぜんぶ ほぞんしました（{0} 曲・{1}）", en: "✅ All saved ({0} tracks · {1})", zh: "✅ 已全部保存（{0} 首・{1}）", ko: "✅ 모두 저장했어요({0}곡・{1})"},
        allFail: {ja: "ほぞんできなかった 曲が あります（電波が ある ところで もういちど）", en: "Some tracks could not be saved (try again with a connection).", zh: "部分曲目未能保存（请在有网络时重试）。", ko: "저장하지 못한 곡이 있어요(연결된 곳에서 다시 시도해 주세요)."},
        clr: {ja: "🗑 ほぞんした 曲を ぜんぶ けす", en: "🗑 Delete all saved tracks", zh: "🗑 删除所有已保存的曲目", ko: "🗑 저장한 곡 모두 삭제"},
        clrOk: {ja: "けしました。", en: "Deleted.", zh: "已删除。", ko: "삭제했어요."},
        close: {ja: "とじる", en: "Close", zh: "关闭", ko: "닫기"},
        prev: {ja: "まえの 曲", en: "Previous", zh: "上一首", ko: "이전 곡"},
        next: {ja: "つぎの 曲", en: "Next", zh: "下一首", ko: "다음 곡"},
        showNow: {ja: "いま ながれている 曲名を 画面に 小さく 出す", en: "Show the current track name on screen", zh: "在屏幕上小字显示当前曲名", ko: "현재 곡명을 화면에 작게 표시"},
        pp: {ja: "いちじ ていし／さいかい", en: "Pause / resume", zh: "暂停/继续", ko: "일시정지/재생"},
        seasonN: {ja: {spring: "🌸 春の 曲", summer: "🌻 夏の 曲", autumn: "🍁 秋の 曲", winter: "⛄ 冬の 曲", christmas: "🎄 クリスマスの 曲", NewYear: "🎍 お正月の 曲"}, en: {spring: "🌸 Spring", summer: "🌻 Summer", autumn: "🍁 Autumn", winter: "⛄ Winter", christmas: "🎄 Christmas", NewYear: "🎍 New Year"}, zh: {spring: "🌸 春季", summer: "🌻 夏季", autumn: "🍁 秋季", winter: "⛄ 冬季", christmas: "🎄 圣诞", NewYear: "🎍 新年"}, ko: {spring: "🌸 봄", summer: "🌻 여름", autumn: "🍁 가을", winter: "⛄ 겨울", christmas: "🎄 크리스마스", NewYear: "🎍 새해"}},
        common: {ja: "（共通の 曲）", en: "(shared tracks)", zh: "（通用曲目）", ko: "(공통 곡)"}
    };
    function tx(k, a){ var s = (TX[k] && (TX[k][LANG] || TX[k].ja)) || k; if(a) for(var i = 0; i < a.length; i++) s = s.split("{" + i + "}").join(a[i]); return s; }

    // ---------- GAS の URL ----------
    var CONFIG = window.ARE_BGM_URL ? "" : (window.ARE_PWA_CONFIG_URL || (location.hostname === "arechat.github.io" ? "https://arechat.github.io/ARE/pwa-config.json" : ""));
    var LSK = {on: "are_bgm_on", now: "are_bgm_now", vol: "are_bgm_vol", listAt: "are_bgm_listat", st: "are_bgm_st_" + KEY, played: "are_bgm_played_" + KEY, url: "are_bgm_url"};
    function lsGet(k){ try{ return localStorage.getItem(k); }catch(_e){ return null; } }
    function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(_e){} }
    function ssGet(k){ try{ return sessionStorage.getItem(k); }catch(_e){ return null; } }

    // ---------- IndexedDB（曲の ほぞん）。 つかえない ときは メモリだけ ----------
    var DBN = "are_bgm_v1", mem = {meta: {}, blob: {}}, dbp = null;
    function db(){
        if(dbp) return dbp;
        dbp = new Promise(function(res){
            try{
                var rq = indexedDB.open(DBN, 1);
                rq.onupgradeneeded = function(){ var d = rq.result; if(!d.objectStoreNames.contains("meta")) d.createObjectStore("meta"); if(!d.objectStoreNames.contains("blob")) d.createObjectStore("blob", {keyPath: "id"}); };
                rq.onsuccess = function(){ res(rq.result); };
                rq.onerror = rq.onblocked = function(){ res(null); };
            }catch(_e){ res(null); }
        });
        return dbp;
    }
    function tx2(store, mode, fn){
        return db().then(function(d){
            if(!d) return fn(null);
            return new Promise(function(res){
                try{ var t = d.transaction(store, mode), s = t.objectStore(store), out = fn(s); t.oncomplete = function(){ res(out && out.__r !== undefined ? out.__r : (out && out.result)); }; t.onerror = t.onabort = function(){ res(undefined); }; }
                catch(_e){ res(undefined); }
            });
        });
    }
    function idbGet(store, k){
        return db().then(function(d){
            if(!d) return mem[store][k];
            return new Promise(function(res){ try{ var rq = d.transaction(store, "readonly").objectStore(store).get(k); rq.onsuccess = function(){ res(rq.result); }; rq.onerror = function(){ res(undefined); }; }catch(_e){ res(undefined); } });
        });
    }
    function idbPut(store, k, v){
        return db().then(function(d){
            if(!d){ mem[store][store === "blob" ? v.id : k] = v; return true; }
            return new Promise(function(res){ try{ var t = d.transaction(store, "readwrite"), s = t.objectStore(store); if(store === "blob") s.put(v); else s.put(v, k); t.oncomplete = function(){ res(true); }; t.onerror = t.onabort = function(){ res(false); }; }catch(_e){ res(false); } });
        });
    }
    function idbDel(store, k){
        return db().then(function(d){
            if(!d){ delete mem[store][k]; return true; }
            return new Promise(function(res){ try{ var t = d.transaction(store, "readwrite"); t.objectStore(store).delete(k); t.oncomplete = function(){ res(true); }; t.onerror = t.onabort = function(){ res(false); }; }catch(_e){ res(false); } });
        });
    }
    function idbKeys(store){
        return db().then(function(d){
            if(!d) return Object.keys(mem[store]);
            return new Promise(function(res){ try{ var rq = d.transaction(store, "readonly").objectStore(store).getAllKeys(); rq.onsuccess = function(){ res(rq.result || []); }; rq.onerror = function(){ res([]); }; }catch(_e){ res([]); } });
        });
    }
    function idbClear(store){
        return db().then(function(d){
            if(!d){ mem[store] = {}; return true; }
            return new Promise(function(res){ try{ var t = d.transaction(store, "readwrite"); t.objectStore(store).clear(); t.oncomplete = function(){ res(true); }; t.onerror = t.onabort = function(){ res(false); }; }catch(_e){ res(false); } });
        });
    }

    // ---------- じょうたい ----------
    // ★ 2026-12-07：画面の ボタン・パネル（ながれている曲・音量・ON/OFF）は 出さない。 音量は つねに 最大、 ドライブの 曲は つねに ON。
    //    （テスト・調べもの用に、 localStorage の are_bgm_ui = 1 の ときだけ 前の パネルを 出せる）
    var UI = lsGet("are_bgm_ui") === "1";
    var S = {
        userOn: UI ? lsGet(LSK.on) !== "0" : true,
        vol: UI ? (function(){ var v = parseFloat(lsGet(LSK.vol)); return v >= 0 && v <= 1 ? v : 1; })() : 1,
        manifest: null,          // 一覧（GASの list の かえり）
        tracks: [],              // いま この ゲームで ながせる 曲（ほぞん ずみ）：{id, title, v, size}
        want: [],                // この ゲームの 曲（ほぞん まだ ふくむ）
        usingCommon: false, season: "", seasonUsed: "", scope: "",
        idx: 0, own: false, started: false, gesture: false, hidden: false,
        dl: null,                // {title, p}
        dlAll: null, dlMsg: "",
        a: null, curId: "", curUrl: "", bad: {}
    };
    var gasUrl = window.ARE_BGM_URL || "";

    // ---------- ゲームが もともと もっている BGM を とめる（くりかえしの 音声 ＝ BGM と みなす）----------
    var wanted = [];            // とめた（または ながそうと した）要素
    var ownPausing = false;
    var proto = window.HTMLMediaElement && HTMLMediaElement.prototype, origPlay = proto && proto.play, origPause = proto && proto.pause;
    function isHostBgm(el){ try{ if(el === S.a || el.hasAttribute("data-are-sfx") || el.tagName === "VIDEO") return false; if(el.hasAttribute("data-df-bgm")) return true; return el.loop === true && (el.tagName === "AUDIO" || !el.videoWidth); }catch(_e){ return false; } }
    if(proto && origPlay){
        proto.play = function(){
            if(S.own && isHostBgm(this)){ if(wanted.indexOf(this) < 0) wanted.push(this); try{ origPause.call(this); }catch(_e){} return Promise.resolve(); }
            return origPlay.apply(this, arguments);
        };
        proto.pause = function(){
            if(!ownPausing){ var i = wanted.indexOf(this); if(i >= 0) wanted.splice(i, 1); }
            return origPause.apply(this, arguments);
        };
    }
    function yieldHost(){
        ownPausing = true;
        try{
            var all = document.querySelectorAll("audio"); for(var i = 0; i < all.length; i++){ var el = all[i]; if(isHostBgm(el) && !el.paused){ if(wanted.indexOf(el) < 0) wanted.push(el); try{ origPause.call(el); }catch(_e){} } }
            for(var j = 0; j < wanted.length; j++){ try{ origPause.call(wanted[j]); }catch(_e){} }
        }catch(_e){}
        ownPausing = false;
    }
    function giveBackHost(){
        var w = wanted.slice(); wanted = [];
        for(var i = 0; i < w.length; i++){ try{ if(!w[i].ended && w[i].isConnected !== false || w[i].src){ var p = origPlay.call(w[i]); if(p && p.catch) p.catch(function(){}); } }catch(_e){} }
    }
    function hostMuted(){
        try{ if(lsGet("gk_mute") === "1") return true; if(lsGet("gfx_on") === "0") return true; }catch(_e){}
        return false;
    }
    function ownNow(){ return !!(S.userOn && S.tracks.length && !hostMuted() && !S.dead && !S.hold); }   // S.hold：ゲームが 固定の 曲を ながす あいだ（チーズいせき）は ドライブの 曲を とめる
    function refreshOwner(){
        var o = ownNow();
        if(o !== S.own){
            S.own = o;
            if(o){ yieldHost(); if(S.gesture) startPlay(); } else { pauseOwn(); giveBackHost(); }
            paintBtn();
        } else if(o){ yieldHost(); }
    }
    setInterval(function(){ if(S.tracks.length) refreshOwner(); }, 1000);

    // ---------- 再生 ----------
    function audio(){
        if(S.a) return S.a;
        var a = S.a = new Audio(); a.preload = "auto"; a.loop = false; a.setAttribute("playsinline", ""); a.setAttribute("data-are-bgm", "1");
        a.addEventListener("ended", function(){ nextTrack(); });
        a.addEventListener("error", function(){ if(S.curId){ S.bad[S.curId] = 1; } nextTrack(true); });
        return a;
    }
    function applyVol(){ if(S.a) S.a.volume = (UI ? Math.max(0, Math.min(1, S.vol)) : 1) * (S.hostVol === undefined ? 1 : S.hostVol); }
    function revoke(){ if(S.curUrl){ try{ URL.revokeObjectURL(S.curUrl); }catch(_e){} S.curUrl = ""; } }
    function loadTrack(i, seek){
        var list = S.tracks; if(!list.length) return Promise.resolve(false);
        i = ((i % list.length) + list.length) % list.length;
        var t = list[i];
        if(S.bad[t.id]){ var any = list.some(function(x){ return !S.bad[x.id]; }); if(!any){ S.dead = true; refreshOwner(); return Promise.resolve(false); } return loadTrack(i + 1, 0); }
        return idbGet("blob", t.id).then(function(rec){
            if(!rec || !rec.blob){ S.bad[t.id] = 1; return loadTrack(i + 1, 0); }
            var a = audio(); revoke();
            S.idx = i; S.curId = t.id; S.curUrl = URL.createObjectURL(rec.blob); a.src = S.curUrl; a.loop = list.length === 1; applyVol(); markPlayed(t.id);
            if(seek > 0){ try{ a.currentTime = seek; }catch(_e){} a.addEventListener("loadedmetadata", function f(){ a.removeEventListener("loadedmetadata", f); try{ a.currentTime = seek; }catch(_e){} }); }
            paintPanel();
            return true;
        });
    }
    // ---------- ランダム再生（2026-12-09 → 2026-12-20 作りなおし）：「つかった曲」を きおくして、ぜんぶ つかうまで 同じ曲を ながさない ----------
    //  ・「つかった曲」は localStorage に ほぞん（ページを きりかえても・アプリを とじても わすれない）。 ふるい 曲から じゅんに ならんだ 名前（id）の 一覧
    //  ・つぎの 曲は「まだ つかって いない 曲」から ランダム。 ぜんぶ つかったら 記録を まっさらに して（いま ながれている 曲だけ のこす）また はじめから
    //  ・いま ほぞん ずみの 曲が ぜんぶ つかい終わった けれど、まだ ほぞん中の 曲が のこって いる ときは、いちばん ふるく つかった 曲から ながす（ほぞんが すすめば あたらしい 曲を ながす）
    //  ・はじめの 1きょくも ランダム（いつも 1きょくめから ではない）
    S.hist = [];
    function playedGet(){ try{ var a = JSON.parse(lsGet(LSK.played) || "[]"); return Array.isArray(a) ? a.filter(function(x){ return typeof x === "string"; }) : []; }catch(_e){ return []; } }
    function playedSet(a){ lsSet(LSK.played, JSON.stringify(a.slice(-400))); }
    function markPlayed(id){ if(!id) return; var a = playedGet().filter(function(x){ return x !== id; }); a.push(id); playedSet(a); }
    function pickIdx(){
        var n = S.tracks.length; if(n < 2) return 0;
        var ok = function(i){ var t = S.tracks[i]; return !!t && !S.bad[t.id]; };
        var cand = []; for(var i = 0; i < n; i++) if(i !== S.idx && ok(i)) cand.push(i);
        if(!cand.length) return S.idx;
        var pl = playedGet(), at = {}; pl.forEach(function(id, k){ at[id] = k; });
        var fresh = cand.filter(function(i){ return !(S.tracks[i].id in at); });
        if(!fresh.length){
            var pending = S.want.some(function(t){ return !(t.id in at) && allowed(t) && !S.bad[t.id]; });     // まだ ほぞん中で ながせない 曲が ある
            if(pending){ cand.sort(function(a, b){ return at[S.tracks[a].id] - at[S.tracks[b].id]; }); return cand[0]; }
            var cur = S.tracks[S.idx]; playedSet(cur ? [cur.id] : []);       // ぜんぶ つかった：まっさらに もどす
            fresh = cand;
        }
        return fresh[Math.floor(Math.random() * fresh.length)];
    }
    var ready = null;          // さいしょの 曲の じゅんび（ゆびを さわった しゅんかんに すぐ play できるように）
    function prepare(){
        if(ready || !S.tracks.length) return ready;
        var st = null; try{ st = JSON.parse(ssGet(LSK.st) || "null"); }catch(_e){}
        if(!st){ try{ var ls = JSON.parse(lsGet(LSK.st) || "null"); if(ls && Date.now() - (ls.at || 0) < 30 * 60 * 1000) st = ls; }catch(_e){} }
        var i = 0, seek = 0; if(S.tracks.length > 1){ S.idx = -1; i = pickIdx(); S.idx = 0; } if(st && st.id){ var si = -1; for(var q = 0; q < S.tracks.length; q++) if(S.tracks[q].id === st.id){ si = q; break; } if(si >= 0){ i = si; seek = st.t || 0; } }
        ready = loadTrack(i, seek);
        return ready;
    }
    function startPlay(){
        if(!S.own || !S.tracks.length || document.hidden) return;
        if(S.paused) return;
        var a = S.a; var go = function(){ if(!S.own) return; var p; try{ p = audio().play(); }catch(_e){} S.started = true; if(p && p.catch) p.catch(function(){ S.started = false; }); };
        if(a && a.src) go(); else (prepare() || Promise.resolve()).then(go);
    }
    function pauseOwn(){ try{ if(S.a) S.a.pause(); }catch(_e){} S.started = false; }
    function nextTrack(failed){
        if(!S.tracks.length) return;
        if(S.tracks.length === 1 && !failed){ try{ S.a.currentTime = 0; S.a.play(); }catch(_e){} return; }
        S.hist.push(S.idx); if(S.hist.length > 50) S.hist.shift();
        loadTrack(pickIdx(), 0).then(function(ok){ if(ok && S.own && !S.paused){ var p = audio().play(); if(p && p.catch) p.catch(function(){}); } });
    }
    function prevTrack(){ if(!S.tracks.length) return; loadTrack(S.hist.length ? S.hist.pop() : S.idx - 1, 0).then(function(ok){ if(ok && S.own && !S.paused){ var p = audio().play(); if(p && p.catch) p.catch(function(){}); } }); }
    // 曲の いちを きおく（2026-12-20：ページを きりかえても 曲が あたまから に もどらない ように）。
    //  ・1びょうごと／ページを はなれる しゅんかん（pagehide・かくれた とき）に ほぞん。 sessionStorage（このタブ）と localStorage（べつの タブ・開きなおし。30ぷん いないだけ）の りょうほう
    function saveState(){ try{ if(S.a && S.curId && S.a.currentTime > 0){ var v = JSON.stringify({id: S.curId, i: S.idx, t: S.a.currentTime, at: Date.now()}); try{ sessionStorage.setItem(LSK.st, v); }catch(_e){} try{ localStorage.setItem(LSK.st, v); }catch(_e){} } }catch(_e){} }
    setInterval(function(){ if(S.a && !S.a.paused) saveState(); }, 1000);
    window.addEventListener("pagehide", saveState);
    document.addEventListener("visibilitychange", function(){
        S.hidden = document.hidden;
        if(document.hidden){ saveState(); pauseOwn(); } else if(S.own){ S.gesture = true; startPlay(); }
    });
    ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach(function(ev){
        window.addEventListener(ev, function(){
            if(!S.gesture){ S.gesture = true; }
            if(S.own && S.a && S.a.paused && !S.paused) startPlay();
            else if(S.own && !S.a && !S.paused) startPlay();
        }, {capture: true, passive: true});
    });

    // ---------- 一覧と ダウンロード ----------
    function online(){ try{ return navigator.onLine !== false; }catch(_e){ return true; } }
    function fmtB(n){ return n >= 1048576 ? (n / 1048576).toFixed(1) + "MB" : Math.max(1, Math.round(n / 1024)) + "KB"; }
    function getConfigUrl(){
        if(gasUrl) return Promise.resolve(gasUrl);
        var cached = lsGet(LSK.url);
        var net = CONFIG && online() ? fetch(CONFIG, {cache: "no-cache"}).then(function(r){ return r.json(); }).then(function(j){ var u = j && typeof j.url === "string" && /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_\-]+\/exec$/.test(j.url) ? j.url : ""; if(u){ gasUrl = u; lsSet(LSK.url, u); } return u; }).catch(function(){ return ""; }) : Promise.resolve("");
        return net.then(function(u){ if(u) return u; if(cached && /^https:\/\/script\.google\.com\//.test(cached)){ gasUrl = cached; return cached; } return ""; });
    }
    function timed(url, ms){
        var ctl = typeof AbortController === "function" ? new AbortController() : null, to = ctl ? setTimeout(function(){ try{ ctl.abort(); }catch(_e){} }, ms || 60000) : 0;
        return fetch(url, {cache: "no-store", signal: ctl ? ctl.signal : undefined}).then(function(r){ clearTimeout(to); if(!r.ok) throw new Error("http " + r.status); return r.json(); }, function(e){ clearTimeout(to); throw e; });
    }
    function fetchList(force){
        var last = parseInt(lsGet(LSK.listAt), 10) || 0, fresh = Date.now() - last < 600000;
        if(!force && fresh && S.manifest) return Promise.resolve(S.manifest);       // 10分に 1回まで
        if(!online()) return Promise.resolve(null);
        return getConfigUrl().then(function(u){
            if(!u) return null;
            return timed(u + "?action=bgm&op=list", 30000).then(function(j){
                if(!j || j.ok !== true || !j.games) return null;
                lsSet(LSK.listAt, String(Date.now()));
                return idbPut("meta", "manifest", {at: Date.now(), partBytes: j.partBytes, games: j.games}).then(function(){ return j; });
            }).catch(function(){ return null; });
        });
    }
    // きせつ別の 曲（フォルダ名 ＝ 「ゲーム名_spring／summer／autumn／winter」）。その きせつの 曲と、ゲーム専用の 曲（通年）を ならべて まぜる
    function mix(a, b){
        var out = [], i = 0, j = 0, n = a.length + b.length;
        for(var k = 0; k < n; k++){ if(i < a.length && (j >= b.length || (i + 0.5) / a.length <= (j + 0.5) / b.length)) out.push(a[i++]); else out.push(b[j++]); }
        return out;
    }
    // そのアトラクション せんようの 曲（2026-12-11）：ページの <html data-bgm-skip="曲名,曲名">（れい：ドリームフロンティアの index.html） に 書いた 名前の 曲は、
    //  ドライブの フォルダに 入って いても この ページでは ぜったいに ながさない（ゲームが じぶんで そのアトラクションの あいだだけ ながす）
    function skipWords(){
        var w = []; try{ w = String(document.documentElement.getAttribute("data-bgm-skip") || "").split(","); }catch(_e){}
        try{ if(window.ARE_BGM_SKIP) w = w.concat(window.ARE_BGM_SKIP); }catch(_e){}
        return w.map(function(x){ return String(x || "").trim().toLowerCase(); }).filter(function(x){ return !!x; });
    }
    function allowed(t){
        var ws = skipWords(); if(!ws.length) return true;
        var n = String((t && t.title) || "").toLowerCase();   // 「曲名.mp3」「02_曲名.mp3」「曲名 (1).mp3」も はずす（ほかの ことばの 一部は はずさない）
        return !ws.some(function(x){ var i = n.indexOf(x); while(i >= 0){ var a = n.charAt(i - 1), b = n.charAt(i + x.length); if(!/[a-z0-9]/.test(a) && !/[a-z0-9]/.test(b)) return true; i = n.indexOf(x, i + 1); } return false; });
    }
    function wantFor(man){
        var r = wantFor0(man); r.list = r.list.filter(allowed); return r;
    }
    function wantFor0(man){
        var g = (man && man.games) || {};
        var sea = S.season && g[KEY + "_" + S.season] && g[KEY + "_" + S.season].length ? g[KEY + "_" + S.season] : null;
        S.seasonUsed = sea ? S.season : "";
        // ドリーム・フロンティア と game17（AREBuild）：フォルダ bgm-classical の 曲は きせつに かかわらず いつも ながす（2026-12-20）。 いまの きせつの 曲（dream-frontier_<きせつ>）と bgm-classical から ランダム
        // scope === "season"（2026-12-20：ドリフロの のりものの なか）：いまの きせつの フォルダの 曲だけ（bgm-classical・通年の 曲は まぜない）。 きせつの フォルダが ないときは ふつうの 並び
        if(S.scope === "season" && sea) return {list: sea, common: false};
        // game16（ヒーローコレクションRPG）：メインは game16 の フォルダ。 あきないように ドリーム・フロンティアの 曲も まぜる（2026-12-26）。
        // ドリフロ本体の 歩くときと 同じ えらび方：bgm-classical ＋ いまの きせつの フォルダ（その フォルダが ないときだけ 通年の dream-frontier）。
        // 通年の フォルダの アトラクション せんようの 曲・クリスマスの 曲・春夏の 曲は 入れない（2027-01-02：お正月に クリスマスの 曲が まざって いた）。
        // クリスマス（12/1〜25）は ゲームの クリスマスの 曲を つかうので ドライブの 曲は ながさない
        if(KEY === "game16"){
            if(S.season === "christmas") return {list: [], common: false};
            var dfOnly = /^(cheeseq|cheeseride\d?|cheesepre|safariride|mars|jupiter|adventure-march-(jungle|iseki)|fm_(xmas|spring|summer))$|クシコス/i;
            var dfSea = S.season && g["dream-frontier_" + S.season] && g["dream-frontier_" + S.season].length ? g["dream-frontier_" + S.season] : null;
            var dfs = [].concat(g["bgm-classical"] || [], dfSea || (g["dream-frontier"] || []).filter(function(t){ return !dfOnly.test(String(t.title || "").replace(/\s*\(\d+\)\s*$/, "").trim()); }));
            var main = g.game16 || [], seen = {}; main.forEach(function(t){ seen[cleanTitle(t.title)] = 1; });   // 同じ 曲は game16 の フォルダの 方を 1回だけ
            dfs = dfs.filter(function(t){ var k = cleanTitle(t.title); if(seen[k]) return false; seen[k] = 1; return true; });
            return {list: mix(main, dfs), common: false};
        }
        var cl = (KEY === "dream-frontier" || KEY === "game17") && g["bgm-classical"] && g["bgm-classical"].length ? g["bgm-classical"] : null;
        if(cl) return {list: sea ? mix(sea, cl) : (g[KEY] && g[KEY].length ? mix(g[KEY], cl) : cl), common: false};
        if(sea) return {list: g[KEY] && g[KEY].length ? mix(sea, g[KEY]) : sea, common: false};
        if(g[KEY] && g[KEY].length) return {list: g[KEY], common: false};
        if(g._all && g._all.length) return {list: g._all, common: true};
        return {list: [], common: false};
    }
    function partB64(id, i, v){
        var tries = 0;
        function one(){
            return timed(gasUrl + "?action=bgm&op=part&id=" + encodeURIComponent(id) + "&i=" + i, 90000).then(function(j){
                if(!j || j.ok !== true || typeof j.b64 !== "string") throw new Error("bad part");
                if(v && j.v && j.v !== v) throw new Error("changed");
                return j.b64;
            }).catch(function(e){ if(++tries < 3 && online() && String(e && e.message) !== "changed"){ return new Promise(function(r){ setTimeout(r, 800 * tries); }).then(one); } throw e; });
        }
        return one();
    }
    function b64ToBytes(b64){ var bin = atob(b64), n = bin.length, u = new Uint8Array(n); for(var i = 0; i < n; i++) u[i] = bin.charCodeAt(i); return u; }
    var dlBusy = Promise.resolve();
    function downloadTrack(t, onP){
        // いまの 曲が すでに あれば 何もしない
        return idbGet("blob", t.id).then(function(rec){
            if(rec && rec.v === t.v && rec.blob) return true;
            if(!online() || !gasUrl) return false;
            var parts = [], n = Math.max(1, t.parts || 1), got = 0, ch = Promise.resolve();
            for(var i = 0; i < n; i++) (function(i){ ch = ch.then(function(){ return partB64(t.id, i, t.v).then(function(b){ var u = b64ToBytes(b); parts.push(u); got += u.length; if(onP) onP(Math.min(99, Math.round((i + 1) / n * 100))); }); }); })(i);
            return ch.then(function(){
                if(t.size && got !== t.size) throw new Error("size");
                var blob = new Blob(parts, {type: t.mime || "audio/mpeg"});
                try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(_e){}
                return idbPut("blob", t.id, {id: t.id, v: t.v, size: got, title: t.title, mime: t.mime, blob: blob});
            }).then(function(ok){ return !!ok; }).catch(function(){ return false; });
        });
    }
    // この ゲームの 曲を ほぞん（ひとつずつ。ほぞんできた 曲から ながせる ように する）
    function syncGame(){
        var w = wantFor(S.manifest); S.want = w.list; S.usingCommon = w.common;
        return Promise.all(w.list.map(function(t){ return idbGet("blob", t.id); })).then(function(recs){
            var tracks = []; w.list.forEach(function(t, i){ var r = recs[i]; if(r && r.v === t.v && r.blob) tracks.push(t); });
            setTracks(tracks);
            var todo = w.list.filter(function(t, i){ var r = recs[i]; return !(r && r.v === t.v && r.blob); });
            if(!todo.length || !online() || !gasUrl) return paintPanel();
            // 通信量を おさえたい 設定（Save-Data）のときは さいしょの 1曲だけ
            var saver = false; try{ saver = !!(navigator.connection && navigator.connection.saveData); }catch(_e){}
            if(saver && tracks.length) return paintPanel();
            for(var q = todo.length - 1; q > 0; q--){ var r2 = Math.floor(Math.random() * (q + 1)), tmp = todo[q]; todo[q] = todo[r2]; todo[r2] = tmp; }   // ほぞんの じゅんも ランダム（いつも おなじ 曲から ほぞん → 1曲めばかり ながれる のを ふせぐ）
            var chain = Promise.resolve();
            todo.forEach(function(t){ chain = chain.then(function(){ if(saver && S.tracks.length) return; S.dl = {title: t.title, p: 0}; paintPanel(); return downloadTrack(t, function(p){ S.dl = {title: t.title, p: p}; paintPanel(); }).then(function(ok){ if(ok){ return idbGet("blob", t.id).then(function(rec){ if(rec) addTrack(t); }); } }); }); });
            return chain.then(function(){ S.dl = null; paintPanel(); });
        });
    }
    // 1曲しか ほぞんできて いない あいだは くりかえす。 ふえたら すぐ くりかえしを やめて、つぎの 曲へ すすむ（2026-12-20：1曲めが ずっと ループする ふぐあいの しゅうせい）
    function fixLoop(){ try{ if(S.a) S.a.loop = S.tracks.length === 1; }catch(_e){} }
    function setTracks(list){
        var curId = S.curId; S.tracks = list.filter(allowed); S.dead = false; ready = null;
        if(curId){ var k = S.tracks.map(function(t){ return t.id; }).indexOf(curId); if(k >= 0) S.idx = k; }
        fixLoop(); refreshOwner(); paintBtn(); paintPanel();
    }
    function addTrack(t){
        if(!allowed(t)) return;
        if(S.tracks.some(function(x){ return x.id === t.id; })) return;
        // 元の 並びの じゅんに いれる
        var order = S.want.map(function(x){ return x.id; }), at = order.indexOf(t.id), pos = S.tracks.length;
        for(var i = 0; i < S.tracks.length; i++) if(order.indexOf(S.tracks[i].id) > at){ pos = i; break; }
        var cur = S.curId; S.tracks.splice(pos, 0, t); S.dead = false;
        if(cur){ var k = S.tracks.map(function(x){ return x.id; }).indexOf(cur); if(k >= 0) S.idx = k; }
        if(S.tracks.length === 1){ ready = null; }
        fixLoop(); refreshOwner(); paintBtn(); paintPanel();
    }
    // 一覧から きえた 曲・古くなった 曲を けす（ほかの ゲームの 分は のこす）
    function gc(){
        if(!S.manifest) return Promise.resolve();
        var keep = {}; Object.keys(S.manifest.games || {}).forEach(function(k){ S.manifest.games[k].forEach(function(t){ keep[t.id] = t.v; }); });
        return idbKeys("blob").then(function(ks){ return Promise.all(ks.map(function(id){ return idbGet("blob", id).then(function(r){ if(!(id in keep) || (r && r.v !== keep[id])) return idbDel("blob", id); }); })); });
    }
    // 全ゲームぶん ほぞん
    function saveAll(){
        if(S.dlAll) return;
        S.dlAll = {n: 0, of: 0}; S.dlMsg = ""; paintPanel();
        fetchList(true).then(function(j){
            if(j){ S.manifest = j; }
            var man = S.manifest; if(!man || !gasUrl){ S.dlAll = null; S.dlMsg = tx("allFail"); paintPanel(); return; }
            var all = []; Object.keys(man.games).forEach(function(k){ man.games[k].forEach(function(t){ all.push(t); }); });
            S.dlAll.of = all.length; var chain = Promise.resolve(), fail = 0, bytes = 0;
            all.forEach(function(t){ chain = chain.then(function(){ S.dl = {title: t.title, p: 0}; paintPanel(); return downloadTrack(t, function(p){ S.dl = {title: t.title, p: p}; paintPanel(); }).then(function(ok){ if(ok){ S.dlAll.n++; bytes += t.size || 0; } else fail++; }); }); });
            return chain.then(function(){ var d = S.dlAll; S.dlAll = null; S.dl = null; S.dlMsg = fail ? tx("allFail") : tx("allDone", [d.n, fmtB(bytes)]); return syncGame(); }).then(function(){ paintPanel(); });
        }).catch(function(){ S.dlAll = null; S.dl = null; S.dlMsg = tx("allFail"); paintPanel(); });
    }
    function clearAll(){
        pauseOwn(); revoke(); if(S.a){ try{ S.a.removeAttribute("src"); S.a.load(); }catch(_e){} } S.curId = ""; S.tracks = []; ready = null;
        idbClear("blob").then(function(){ S.dlMsg = tx("clrOk"); refreshOwner(); paintBtn(); paintPanel(); });
    }

    // ---------- ボタンと 小さな パネル ----------
    var btn = null, panel = null;
    function ensureCss(){
        if(document.getElementById("areBgmCss")) return;
        var s = document.createElement("style"); s.id = "areBgmCss";
        s.textContent =
            "#areBgmBtn{position:fixed;left:max(50px,calc(env(safe-area-inset-left) + 50px));bottom:max(6px,env(safe-area-inset-bottom));z-index:2147483100;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(20,24,40,.62);color:#fff;font-size:18px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation}" +
            "#areBgmBtn[data-off='1']{opacity:.6}#areBgmBtn:active{filter:brightness(1.3)}#areBgmBtn:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
            "#areBgmPanel{position:fixed;left:50%;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 48px);transform:translateX(-50%);z-index:2147483400;width:min(92vw,360px);box-sizing:border-box;background:rgba(18,22,40,.96);color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:14px;padding:12px 14px 14px;font:14px/1.5 system-ui,-apple-system,'Hiragino Sans','Noto Sans JP',sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5);max-height:80vh;overflow:auto}" +
            "#areBgmPanel h3{margin:0 0 6px;font-size:15px;display:flex;align-items:center;justify-content:space-between}" +
            "#areBgmPanel button{font:inherit;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);border-radius:10px;padding:8px 12px;min-height:40px;cursor:pointer;touch-action:manipulation}" +
            "#areBgmPanel button:active{background:rgba(255,255,255,.28)}#areBgmPanel button:disabled{opacity:.5}" +
            "#areBgmPanel .x{min-height:32px;padding:2px 10px}#areBgmPanel .row{display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap}" +
            "#areBgmPanel .now{font-weight:700;word-break:break-all}#areBgmPanel .sm{font-size:12px;opacity:.85}#areBgmPanel input[type=range]{flex:1;min-width:100px}" +
            "#areBgmPanel label{display:flex;gap:8px;align-items:center;cursor:pointer}#areBgmPanel input[type=checkbox]{width:20px;height:20px}" +
            "@media (prefers-reduced-motion:reduce){#areBgmBtn{transition:none}}";
        document.head.appendChild(s);
    }
    function paintBtn(){
        var show = UI && (S.tracks.length > 0 || (S.want && S.want.length > 0));
        if(!show){ if(btn){ btn.style.display = "none"; } return; }
        if(!document.body) return;
        ensureCss();
        if(!btn){
            btn = document.createElement("button"); btn.id = "areBgmBtn"; btn.type = "button"; btn.setAttribute("data-fl-block", "1");
            btn.addEventListener("click", function(e){ e.stopPropagation(); togglePanel(); });
            document.body.appendChild(btn);
            try{ if(window.AREFloat && AREFloat.FLOATERS && !AREFloat.FLOATERS.some(function(f){ return f.id === "areBgmBtn"; })){ AREFloat.FLOATERS.push({id: "areBgmBtn", slots: ["bl", "b2", "br", "bc", "tr", "tl", "lm", "rm", "tc", "t2"]}); } if(window.AREFloat) AREFloat.settle(); }catch(_e){}
        }
        btn.style.display = ""; btn.textContent = S.own && S.userOn ? "🎶" : "🔕"; btn.setAttribute("data-off", S.own && S.userOn ? "0" : "1");
        btn.title = btn.ariaLabel = tx("btn");
    }
    function trackTitle(){ var t = S.tracks[S.idx]; return t ? t.title : ""; }
    function paintPanel(){
        if(!panel) return;
        var saved = S.tracks.length, total = S.want.length || saved;
        var st = S.dlAll ? tx("dling", [S.dl ? S.dl.title : "", S.dl ? S.dl.p : 0]) + "（" + S.dlAll.n + "/" + S.dlAll.of + "）" : S.dl ? tx("dling", [S.dl.title, S.dl.p]) : tx("saved", [saved, total]);
        var h = "<h3><span>" + tx("title") + (S.usingCommon ? " <span class=sm>" + tx("common") + "</span>" : "") + (S.seasonUsed ? " <span class=sm>" + esc((TX.seasonN[LANG] || TX.seasonN.ja)[S.seasonUsed]) + "</span>" : "") + "</span><button class=x type=button data-a=close aria-label='" + tx("close") + "'>✕</button></h3>";
        h += "<div class=sm>" + tx("now") + "</div><div class=now>" + (S.own && S.a && !S.a.paused ? esc(trackTitle()) + " <span class=sm>(" + (S.idx + 1) + "/" + saved + ")</span>" : (S.own ? esc(trackTitle()) || tx("none") : "—")) + "</div>";
        h += "<div class=row><button type=button data-a=prev aria-label='" + tx("prev") + "' title='" + tx("prev") + "'>⏮</button><button type=button data-a=pp aria-label='" + tx("pp") + "' title='" + tx("pp") + "'>⏯</button><button type=button data-a=next aria-label='" + tx("next") + "' title='" + tx("next") + "'>⏭</button></div>";
        h += "<div class=row><label><input type=checkbox data-a=use" + (S.userOn ? " checked" : "") + "><span>" + tx("use") + "</span></label></div>";
        h += "<div class=row><label><input type=checkbox data-a=shownow" + (nowOn() ? " checked" : "") + "><span>" + tx("showNow") + "</span></label></div>";
        h += "<div class=row><span>🔈 " + tx("vol") + "</span><input type=range min=0 max=1 step=0.05 value=" + S.vol + " data-a=vol aria-label='" + tx("vol") + "'></div>";
        h += "<div class=sm>" + esc(st) + (!online() ? "<br>" + tx("offlineWait") : "") + "</div>";
        if(S.dlMsg) h += "<div class=sm>" + esc(S.dlMsg) + "</div>";
        h += "<div class=row><button type=button data-a=all" + (S.dlAll || !online() ? " disabled" : "") + ">" + tx("allBtn") + "</button></div>";
        h += "<div class=row><button type=button data-a=clr>" + tx("clr") + "</button></div>";
        // 入力中の スライダーを こわさない ため、スライダーを つかって いる あいだは 作りなおさない
        if(panel.__busy) return;
        panel.innerHTML = h;
    }
    function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); }
    function togglePanel(){
        if(panel){ closePanel(); return; }
        ensureCss();
        panel = document.createElement("div"); panel.id = "areBgmPanel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", tx("title"));
        panel.addEventListener("click", function(e){
            var b = e.target && e.target.closest ? e.target.closest("[data-a]") : null; if(!b) return; var act = b.getAttribute("data-a");
            if(act === "close") closePanel();
            else if(act === "next"){ S.paused = false; S.gesture = true; nextTrack(); }
            else if(act === "prev"){ S.paused = false; S.gesture = true; prevTrack(); }
            else if(act === "pp"){ S.gesture = true; if(S.a && !S.a.paused){ S.paused = true; pauseOwn(); } else { S.paused = false; startPlay(); } setTimeout(paintPanel, 60); }
            else if(act === "all") saveAll();
            else if(act === "clr") clearAll();
        });
        panel.addEventListener("change", function(e){
            var t = e.target; if(!t || !t.getAttribute) return; var a = t.getAttribute("data-a");
            if(a === "shownow"){ lsSet(LSK.now, t.checked ? "1" : "0"); nowTick(); }
            if(a === "use"){ S.userOn = !!t.checked; lsSet(LSK.on, S.userOn ? "1" : "0"); S.gesture = true; refreshOwner(); paintBtn(); }
        });
        panel.addEventListener("input", function(e){ var t = e.target; if(t && t.getAttribute && t.getAttribute("data-a") === "vol"){ S.vol = Math.max(0, Math.min(1, +t.value || 0)); lsSet(LSK.vol, String(S.vol)); applyVol(); } });
        panel.addEventListener("pointerdown", function(){ panel.__busy = true; }); panel.addEventListener("pointerup", function(){ setTimeout(function(){ if(panel){ panel.__busy = false; paintPanel(); } }, 400); });
        document.body.appendChild(panel); paintPanel();
        setTimeout(function(){ document.addEventListener("pointerdown", outside, true); }, 0);
    }
    function outside(e){ if(panel && !panel.contains(e.target) && e.target !== btn && !(btn && btn.contains(e.target))) closePanel(); }
    function closePanel(){ document.removeEventListener("pointerdown", outside, true); if(panel){ try{ panel.remove(); }catch(_e){} panel = null; } }
    window.addEventListener("keydown", function(e){ if(e.key === "Escape" && panel) closePanel(); }, true);
    window.addEventListener("online", function(){ if(inited) start(true); });
    window.addEventListener("offline", paintPanel);

    // ---------- はじまり ----------
    var inited = false;
    // きせつ：ゲームが window.ARE_BGM_SEASON = () => "spring"|"summer"|"autumn"|"winter" を 用意 すると、その きせつの フォルダの 曲を まぜる
    // 2026-12-21：christmas／NewYear（フォルダ dream-frontier_<なまえ>）も ふくむ
    function curSeason(){ try{ var f = window.ARE_BGM_SEASON, v = typeof f === "function" ? f() : f; return /^(spring|summer|autumn|winter|christmas|NewYear)$/.test(v) ? v : ""; }catch(_e){ return ""; } }
    function relist(){
        if(!inited || !S.manifest) return Promise.resolve();
        var before = (S.seasonUsed || "") + "|" + S.want.map(function(t){ return t.id; }).join(",");
        var w = wantFor(S.manifest), after = (S.seasonUsed || "") + "|" + w.list.map(function(t){ return t.id; }).join(",");
        if(before === after) return Promise.resolve();
        return syncGame().then(function(){
            // いまの 曲が あたらしい 並びに ないときは、あたらしい 並びから（まだ つかって いない 曲を）ランダムに えらんで ながす
            if(S.curId && !S.tracks.some(function(t){ return t.id === S.curId; })){
                var playing = S.own && S.a && !S.a.paused && !S.paused;
                S.curId = ""; ready = null; revoke();
                if(S.a){ try{ S.a.pause(); S.a.removeAttribute("src"); S.a.load(); }catch(_e){} }
                S.started = false; S.idx = -1; var pk = S.tracks.length > 1 ? pickIdx() : 0; S.idx = 0;
                if(playing && S.tracks.length) return loadTrack(pk, 0).then(function(ok){ if(ok && S.own){ var p = audio().play(); if(p && p.catch) p.catch(function(){}); S.started = true; } });
            }
        });
    }
    function applySeason(){
        var s = curSeason(); if(s === S.season) return Promise.resolve();
        S.season = s;
        return relist();
    }
    // ゲームが「いま どの 範囲の 曲を ながすか」を つたえる：scope("season") ＝ いまの きせつの フォルダの 曲だけ／scope("") ＝ ふつう
    function setScope(v){ v = v === "season" ? "season" : ""; if(S.scope === v) return Promise.resolve(); S.scope = v; return relist(); }
    window.addEventListener("are-dfdate", function(){ applySeason(); });
    setInterval(function(){ applySeason(); }, 60000);
    window.addEventListener("load", function(){ setTimeout(applySeason, 1500); });
    function start(refetch){
        inited = true; S.season = curSeason();
        return idbGet("meta", "manifest").then(function(m){
            if(m && !S.manifest) S.manifest = m;
            // まず ほぞん ずみの もので すぐ ながせる ように する（電波が なくても OK）
            return syncGame().then(function(){ return fetchList(!!refetch); }).then(function(j){
                if(j){ S.manifest = j; return gc().then(syncGame); }
            });
        }).then(function(){ paintBtn(); }).catch(function(){});
    }
    function boot(){ start(false); }
    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
    window.addEventListener("load", function(){ paintBtn(); });

    // ---------- いま ながれている 曲名を 画面の すみに 小さく 出す（2026-12-20。はじめから ON。邪魔に ならないよう ちいさく・うすく・タップは とおす） ----------
    //  ドライブの 曲（このファイルが ならす）は 曲名ファイルから ばんごう・ぶんだい を はずして ひょうじ。 ゲームが 自分で ならす 曲は AREBgm.setNow("曲名") で とどける
    var NOWEXT = "", nowEl = null, nowShown = "", nowAt = 0;
    function nowOn(){ return lsGet(LSK.now) !== "0"; }
    function cleanTitle(t){ return String(t || "").replace(/\.(mp3|m4a|ogg|wav)$/i, "").replace(/^\s*\d{1,3}\s*[_\-.\s]+/, "").replace(/\s*\(\d+\)\s*$/, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim(); }
    function nowCss(){
        if(document.getElementById("areBgmNowCss")) return;
        var s = document.createElement("style"); s.id = "areBgmNowCss";
        s.textContent = "#areBgmNow{position:fixed;left:50%;bottom:max(2px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;width:max-content;max-width:min(78vw,520px);box-sizing:border-box;padding:1px 10px;border-radius:9px;background:rgba(10,14,28,.34);color:#fff;font:11px/1.45 system-ui,-apple-system,'Hiragino Sans','Noto Sans JP',sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;user-select:none;-webkit-user-select:none;opacity:0;transition:opacity .6s;text-shadow:0 1px 2px rgba(0,0,0,.6)}#areBgmNow.are-fl-h{display:none!important}@media print{#areBgmNow{display:none}}";
        document.head.appendChild(s);
    }
    function nowText(){
        if(S.own && S.a && !S.a.paused){ var t = cleanTitle(trackTitle()); if(t) return t; }
        return S.own ? "" : NOWEXT;
    }
    function nowTick(){
        try{
            if(!document.body) return;
            var txt = nowOn() && !document.hidden ? nowText() : "";
            if(!txt){ if(nowEl) nowEl.style.display = "none"; nowShown = ""; return; }
            nowCss();
            if(!nowEl){
                nowEl = document.createElement("div"); nowEl.id = "areBgmNow"; nowEl.setAttribute("aria-hidden", "true"); document.body.appendChild(nowEl);
                // ほかの ボタン・ひょうじと かさならない ばしょへ じどうで うつる（どこにも 入らない ときは かくす。 are-dock.js の しくみ）
                try{ if(window.AREFloat && AREFloat.FLOATERS && !AREFloat.FLOATERS.some(function(f){ return f.id === "areBgmNow"; })){ AREFloat.FLOATERS.push({id: "areBgmNow", slots: ["bc", "tc", "bl", "br", "tl", "tr", "b2", "t2"], hide: true}); } }catch(_e){}
            }
            if(nowEl.style.display === "none"){ nowEl.style.display = ""; try{ if(window.AREFloat) AREFloat.settle(); }catch(_e){} }
            if(txt !== nowShown){ nowShown = txt; nowEl.textContent = "♪ " + txt; nowAt = Date.now(); try{ if(window.AREFloat) AREFloat.settle(); }catch(_e){} }
            nowEl.style.opacity = Date.now() - nowAt < 9000 ? "0.9" : "0.42";   // 曲が かわった ときは はっきり、9びょう たつと もっと うすく
        }catch(_e){}
    }
    setInterval(nowTick, 700);

    window.AREBgm = {
        key: KEY,
        setNow: function(t){ NOWEXT = String(t || ""); nowTick(); },
        owns: function(){ return S.own; },
        on: function(){ S.userOn = true; lsSet(LSK.on, "1"); S.gesture = true; refreshOwner(); },
        off: function(){ if(!UI) return; S.userOn = false; lsSet(LSK.on, "0"); refreshOwner(); },
        next: function(){ S.gesture = true; nextTrack(); },
        prev: function(){ S.gesture = true; prevTrack(); },
        scope: setScope,
        hold: function(v){ v = !!v; if(S.hold === v) return; S.hold = v; refreshOwner(); },
        vol: function(v){ v = Math.max(0, Math.min(1, +v || 0)); if(S.hostVol === v) return; S.hostVol = v; applyVol(); },   // ゲーム側の 音量（game16 の BGM の つまみ）
        random: function(){ if(!S.tracks.length || S.tracks.length < 2) return; S.hist.push(S.idx); var j = pickIdx(); S.gesture = true; loadTrack(j, 0).then(function(ok){ if(ok && S.own && !S.paused){ var p = audio().play(); if(p && p.catch) p.catch(function(){}); } }); },
        audio: function(){ return S.a; },
        _want: function(man){ return wantFor(man).list.map(function(t){ return t.title; }); },   // しらべる用（tools/df-bgm-cheese-only.js）
        setSeason: function(x){ window.ARE_BGM_SEASON = x; return applySeason(); },
        saveAll: saveAll, clear: clearAll, refresh: function(){ return start(true); },
        state: function(){ return {key: KEY, own: S.own, userOn: S.userOn, tracks: S.tracks.map(function(t){ return t.title; }), want: S.want.length, idx: S.idx, playing: !!(S.a && !S.a.paused), common: S.usingCommon, season: S.seasonUsed, dl: S.dl, dlAll: S.dlAll, hostMuted: hostMuted(), vol: S.vol, time: S.a ? S.a.currentTime : 0}; }
    };
})();
