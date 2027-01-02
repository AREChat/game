/* ===== ガード＆起動診断（クラシックscript：ES Modules が読めなくても動く）=====
   1) F12・右クリック・Ctrl+Shift+I/J/C・Ctrl+U を ふさぐ（かんたんな ぼうしだけ。完全には ふせげません）
      開発するときは URL に ?dev=1 を つける（localhost は じどうで ゆるす）
   2) 8びょう たっても ゲームが 始まらなければ「なにが 読めていないか」を 画面に だす */
(function(){
    var q = location.search, host = location.hostname;
    var dev = /[?&]dev=1/.test(q) || host === "localhost" || host === "127.0.0.1" || host === "";
    window.__dfDev = dev;
    // 2026-12-23：ハブ共通の ひとこと吹き出し（AREQuip・画面の 下はし）が、乗車中の「おりる」ボタンや 会話の 文字に かさなっていた。ゲームの 中では 吹き出しを 使わず、main.js が 入れる window.__dfQuip（歩いているときだけ 画面上の 通知で 出す）へ つなぐ。読みこみ中（__dfQuip が まだ ない）は 出さない。
    try{ if(window.AREQuip) window.AREQuip.onSay = function(text, cat){ if(typeof window.__dfQuip === "function") window.__dfQuip(text, cat); }; }catch(_e){}
    // 電波バッジ（📶 5G など）は、ドリーム・フロンティアでは 季節の おしらせ・のりものの 見出しや 上の バー・ライド名などの もじと かさならない ばしょへ よける（2026-12-13）
    //   ほかの ボタン（ホームへ など）の うごきは かえない。しくみは ../shared/are-dock.js の AREFloatAvoid
    //   ⚙（設定）ボタンも、のりものの 左うえの 表示（スピード・ならび時間など）の うえに のらない ばしょへ よける（スマホ たてで かさなっていた 2026-12-19）
    window.AREFloatAvoid = {areNetBadge: "#toast,#dfSeaBadge,#areaName,#prompt,#dlg,#rideName,#rideInfo,#dfCap,#hud .pill,#engineTag,.xh,.xbig,.xpill,.xmap", areGear: "#engineTag,.xh,.xpill,.xmap,#rideName,#rideInfo", areBgmNow: "#toast,#dfSeaBadge,#areaName,#prompt,#dlg,#rideName,#rideInfo,#hud .pill,.xh,.xbig,.xpill,.xmap,.sto"};   // 「♪ 〇〇の 曲」の ひょうじが 画面うえの 通知（toast）に かさなっていた（AI学園 横長スマホ：2026-12-23）;
    if(!dev){
        addEventListener("contextmenu", function(e){ e.preventDefault(); }, true);
        addEventListener("keydown", function(e){ var k = e.key, c = e.ctrlKey || e.metaKey; if(k === "F12" || (c && e.shiftKey && /^[ijcIJC]$/.test(k)) || (c && /^[uU]$/.test(k))){ e.preventDefault(); e.stopPropagation(); } }, true);
    }
    var errs = []; window.__bootErrors = errs; var bad = 0;   // bad＝はじまらない 原因に なりうる エラーの 数（プログラムの エラー・読めない <script>。字や 絵の 読みこみ失敗は 数えない）
    addEventListener("error", function(e){ var t = e.target; if(t && t !== window && (t.src || t.href)){ errs.push("読みこみ失敗: " + (t.src || t.href)); if(t.tagName === "SCRIPT") bad++; } else { errs.push((e.message || "error") + "  @" + String(e.filename || "").split("/").slice(-2).join("/") + ":" + (e.lineno || "")); bad++; } }, true);
    addEventListener("unhandledrejection", function(e){ errs.push("promise: " + ((e.reason && e.reason.message) || e.reason)); bad++; });
    // 古い js と 新しい js が まざって 起動できないとき（export が ない 等）は、控えを 消して 1回だけ 自動で 読みこみ直す（2026-12-19）
    function heal(msg){
        try{
            if(!/does not provide an export|Failed to fetch dynamically imported|Importing a module script failed|error loading dynamically imported/i.test(String(msg || ""))) return;
            if(window.__dfStarted || sessionStorage.getItem("dfHeal")) return; sessionStorage.setItem("dfHeal", "1");
            var jobs = [];
            if(navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){ return Promise.all(rs.map(function(r){ return r.unregister(); })); }));
            if(window.caches) jobs.push(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== "are-media"; }).map(function(k){ return caches.delete(k); })); }));
            Promise.all(jobs).catch(function(){}).then(function(){ location.reload(); });
        }catch(_e){}
    }
    addEventListener("error", function(e){ heal(e.message); });
    addEventListener("unhandledrejection", function(e){ heal(e.reason && e.reason.message); });
    var FILES = ["js/main.js", "js/config.js", "js/engine.js", "js/gl.js", "js/textures.js", "js/backend-gl2.js", "js/backend-three.js", "js/df-data.js", "js/df-path.js", "js/df-sprites.js", "js/df-world.js", "js/df-game.js", "js/ui.js", "js/controls.js", "js/audio.js", "css/style.css", "vendor/three/MANIFEST.json", "vendor/three/build/three.module.min.js"];
    window.__dfDiagFiles = FILES;
    function show(extra){
        if(window.__dfStarted && !extra) return; var old = document.getElementById("bootDiag"); if(old) old.remove();
        var d = document.createElement("div"); d.id = "bootDiag"; if(!extra) d.setAttribute("data-auto", "1");   // 8びょうで じどうで 出た ものの しるし
        d.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(5,8,40,.97);color:#fff;font:14px/1.6 sans-serif;padding:16px 16px 96px;overflow:auto";   // 下の 余白：右下や 下まん中の ボタン（ホームへ など）より 上まで スクロールできる ように
        var gl2 = false; try{ gl2 = !!document.createElement("canvas").getContext("webgl2"); }catch(_e){}
        d.innerHTML = "<style>#areTips,#areGear,#areOffFab{display:none!important}</style>" +   // 2026-12-26：診断画面の 上に「はじめての 案内」や ⚙・「オフライン準備」が 重なって 読めなかったので、診断画面が 出ている 間は かくす（閉じれば また 出る）
            "<h2 style='margin:0 0 8px'>診断（ドリーム・フロンティア）</h2><p>この画面を スクショ または 「コピー」で 送ってください。</p><pre id='bootLog' style='white-space:pre-wrap;overflow-wrap:anywhere;background:#000;padding:10px;border-radius:8px'></pre><button id='bootCopy' style='font:inherit;padding:6px 14px'>診断をコピー</button> <button onclick='location.reload()' style='font:inherit;padding:6px 14px'>再読み込み</button> <button id='bootClose' style='font:inherit;padding:6px 14px'>とじる</button>";
        document.body.appendChild(d);
        // 2026-12-26：公開の 直後は、配信の 控えの せいで 新しい ファイルと 古い ファイルが 数分 まざることが ある（実際に 起きた）。その ときは 待てば なおると 分かるように する
        if(errs.some(function(x){ return /does not provide an export/.test(x); })){ var w = document.createElement("p"); w.style.cssText = "background:#5a4a12;border-radius:8px;padding:10px"; w.textContent = "ゲームの 更新の とちゅうかも しれません。10分ほど まってから「再読み込み」を おしてください。"; d.insertBefore(w, document.getElementById("bootLog")); }
        var info = window.__dfInfo || {};
        var lines = ["URL: " + location.href, "WebGL2: " + (gl2 ? "OK" : "NG（この ブラウザ／端末では 3D が 使えません）"), "file:// で開いている: " + (location.protocol === "file:" ? "はい → NG（ローカルサーバーか GitHub Pages で 開いてください）" : "いいえ"),
            "描画エンジン: " + (info.backend || "（まだ 決まっていません）"), "Three.js: " + (info.threeStatus || "（未確認）"), "ブラウザ: " + navigator.userAgent, "", "【Three.js を 読みこむ 試み】"].concat(info.tried && info.tried.length ? info.tried.map(function(t){ return (t.ok ? "OK  " : "NG  ") + t.label + "  " + t.url + (t.error ? "\n      → " + t.error : ""); }) : ["（記録なし）"]).concat(["", "【コンソールの エラー】"]).concat(errs.length ? errs : ["（なし）"]).concat(["", "【ファイルの 確認】"]);
        var log = document.getElementById("bootLog"); log.textContent = lines.join("\n");
        document.getElementById("bootCopy").onclick = function(){ try{ navigator.clipboard.writeText(log.textContent); }catch(_e){} };
        document.getElementById("bootClose").onclick = function(){ d.remove(); };
        var base = location.href.replace(/[#?].*$/, "").replace(/[^\/]*$/, "");
        FILES.forEach(function(f){ fetch(base + f, {cache: "no-store"}).then(function(r){ lines.push((r.ok ? "OK  " : "NG  ") + r.status + "  " + f + (!r.ok && /three\.module|MANIFEST|backend-three/.test(f) ? "   ← Three.js 版の ファイル（無くても WebGL2 版で あそべます）" : "")); log.textContent = lines.join("\n"); }).catch(function(){ lines.push("NG  通信エラー  " + f); log.textContent = lines.join("\n"); }); });
    }
    // 「あそぶ！」を まだ 押していないだけの人（じゅんび かんりょう の タイトル画面）には 出さない。読みこみが おわっていない／失敗した ときだけ 出す
    //  2026-12-25：おそい 回線では ふつうに 読みこんでいるだけで 8びょうを こえて 診断画面が 出ていた（10Mbps で 約13びょう。確認の ファイルも もう一度 読みこんで さらに おそくなった）。
    //  8びょう すぎても、ファイルが 届きつづけている 間は 出さない。エラーが 出た／6びょう なにも 届かない／45びょう たった ときに 出す
    var got = 0, seen = false, prev = "", still = 0, t0 = Date.now();
    try{ new PerformanceObserver(function(l){ got += l.getEntries().length; }).observe({type: "resource", buffered: true}); seen = true; }catch(_e){}
    function watch(){
        if(window.__dfBoot === "ready" || window.__dfStarted) return;
        var m = document.getElementById("loadMsg"), now = got + "|" + (m ? m.textContent : "");
        still = now === prev ? still + 1 : 0; prev = now;
        var el = Date.now() - t0;
        if(el >= 8000 && (!seen || bad > 0 || still >= 3 || el >= 45000)){ if(!document.getElementById("bootDiag")) show(false); return; }
        setTimeout(watch, 2000);
    }
    setTimeout(watch, 2000);
    // よみこみが 8びょうより おそくても、じゅんび できたら じどうで 出た 診断画面は けす（2026-12-11）。
    //   「しんだん」ボタン・?diag=1・起動エラーで 出した ものは のこす
    window.__dfBootReady = function(){ window.__dfBoot = "ready"; var d = document.getElementById("bootDiag"); if(d && d.getAttribute("data-auto") === "1") d.remove(); };
    window.__showDiag = function(){ show(true); };
    if(/[?&]diag=1/.test(q)) addEventListener("load", function(){ setTimeout(function(){ show(true); }, 600); });
})();
