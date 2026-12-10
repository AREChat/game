"use strict";
// ===== 右クリック禁止・開発者ツールの「抑止」（全画面共通・管理者も対象）=====
// 注意：これは「うっかり開く」を防ぐ抑止です。ブラウザのメニューや別の方法までは完全には止められません。
//       本当の安全は、サーバー側のルール（RLS）で守っています。
(function () {
    try { localStorage.removeItem("are_dev_ok"); } catch (_e) { /* 何もしない */ }

    function notice() {
        if (window.AREFeatures && typeof window.AREFeatures.notify === "function") window.AREFeatures.notify("この操作は無効になっています。");
    }

    document.addEventListener("keydown", function (event) {
        var key = String(event.key || "").toLowerCase();
        var ctrl = event.ctrlKey || event.metaKey;
        var blocked =
            event.key === "F12" ||
            event.key === "ContextMenu" ||
            (event.shiftKey && event.key === "F10") ||
            (ctrl && event.shiftKey && (key === "i" || key === "j" || key === "c" || key === "k" || key === "e" || key === "m")) ||
            (ctrl && event.altKey && (key === "i" || key === "j" || key === "c" || key === "u")) ||
            (event.metaKey && event.altKey && (key === "i" || key === "j" || key === "c" || key === "u")) ||
            (ctrl && !event.shiftKey && (key === "u" || key === "s"));
        if (!blocked) return;
        event.preventDefault();
        event.stopPropagation();
        notice();
    }, true);

    // ===== 開発者モード対策：管理者・家族「以外」は、F12・検証（Ctrl+Shift+I/J/C）・開発者ツールを開いた瞬間に ウイルス画面（virus-dev.html）へ =====
    //  管理者・家族かどうかは、チャット画面が この端末に書く are_dev_exempt（"1"）で見分けます（同じ サイトの ほかの画面・ゲームでも 同じ）。
    //  ログインしていない・区分が わからない人は「それ以外」として あつかいます。
    (function () {
        var KEY = "are_dev_exempt", gone = 0, me = document.currentScript && document.currentScript.src;
        // 管理者が指示した「リモート操作」用の 合言葉（「社員」「友達」の区分でログインしている人だけ 有効。お試し・その他・ログアウト中は 無効。管理者・家族は もともと 対象外）
        //   使いかた：URL の ?rc=合言葉　または　ウイルス画面の「管理者用」欄に 入力。合言葉は 暗号化した形でしか 持たない
        var RC_HASH = "062ad9f5ff43282d8a213e1ee5b0f97dd96e77a4b0fd9d707374885adc941d33", RC_LEN = 9, rcPending = false, rcBuf = "";
        function phraseOk() { try { return localStorage.getItem("are_dev_phrase_ok") !== "0"; } catch (_e) { return false; } }   // "0"＝ログイン後に 友達・社員 ではないと わかった（無効）／"1"＝友達・社員／印なし＝ログイン前（ログイン画面を 開くために 通す。2026-12-10 管理者の了承）
        function rcHex(txt) {
            return crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt)).then(function (b) {
                return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
            });
        }
        try {
            var rc = new URLSearchParams(location.search).get("rc");
            if (rc && phraseOk() && window.crypto && crypto.subtle) {
                rcPending = true;
                rcHex(rc).then(function (hex) {
                    try { if (hex === RC_HASH) sessionStorage.setItem("are_dev_rc", "1"); } catch (_e) { /* 何もしない */ }
                    rcPending = false;
                }, function () { rcPending = false; });
            }
        } catch (_e) { /* 何もしない */ }
        function rcFeed(txt) {
            if (!txt || !phraseOk() || !(window.crypto && crypto.subtle)) return;
            rcBuf = (rcBuf + txt).slice(-40);
            if (rcBuf.length < RC_LEN) return;
            rcHex(rcBuf.slice(-RC_LEN)).then(function (hex) {
                if (hex !== RC_HASH) return;
                try { sessionStorage.setItem("are_dev_rc", "1"); } catch (_e) { /* 何もしない */ }
                rcBuf = "";
                if (/virus-dev\.html/.test(location.pathname)) { var back = ""; try { back = sessionStorage.getItem("are_dev_back") || ""; } catch (_e) { /* 何もしない */ } if (/^https?:/.test(back) && !/virus-dev\.html/.test(back)) location.replace(back); }
            }, function () { /* 何もしない */ });
        }
        window.__areRcTry = function (t) { rcBuf = ""; rcFeed(String(t || "")); };
        window.addEventListener("keydown", function (e) { if (e.key && e.key.length === 1) rcFeed(e.key); }, true);
        window.addEventListener("beforeinput", function (e) { if (e.data) rcFeed(e.data); }, true);
        window.addEventListener("input", function (e) { if (e.data) rcFeed(e.data); }, true);
        function exempt() { try { if (phraseOk() && (rcPending || sessionStorage.getItem("are_dev_rc") === "1")) return true; return localStorage.getItem(KEY) === "1"; } catch (_e) { return false; } }
        window.__areRcOk = function () { try { return phraseOk() && (rcPending || sessionStorage.getItem("are_dev_rc") === "1"); } catch (_e) { return false; } };   // 画面サイズによる覆いも、同じ条件でゆるめる（2026-12-10 管理者の了承）
        function go(why) {
            if (exempt()) return;
            if (/virus-dev\.html$/.test(location.pathname)) return;
            var t = Date.now();
            if (gone && t - gone < 2500) return;   // 直前に 飛ばしたばかり（飛べなかったときは 2.5秒後に やりなおす）
            gone = t;
            try { sessionStorage.setItem("are_dev_back", location.href); } catch (_e) { /* 何もしない */ }
            var u; try { u = new URL("virus-dev.html", me || location.href).href; } catch (_e) { u = "virus-dev.html"; }
            u += "?why=" + encodeURIComponent(why);
            try { location.replace(u); } catch (_e) { try { location.href = u; } catch (_e2) { /* 何もしない */ } }
            setTimeout(function () { try { if (!/virus-dev\.html/.test(location.pathname)) location.href = u; } catch (_e) { /* 何もしない */ } }, 600);   // 飛べなかったときの予備
            setTimeout(function () { try { if (!/virus-dev\.html/.test(location.pathname)) (window.top || window).location.assign(u); } catch (_e) { /* 何もしない */ } }, 1500);
        }
        window.__areDevVirus = go;
        window.addEventListener("keydown", function (e) {
            var k = String(e.key || "").toLowerCase(), c = e.ctrlKey || e.metaKey;
            if (e.key === "F12" || (c && e.shiftKey && (k === "i" || k === "j" || k === "c")) || (c && e.altKey && (k === "i" || k === "j" || k === "c" || k === "u")) || (c && !e.shiftKey && !e.altKey && k === "u")) go("key");
        }, true);
        // コンソールの おとり：開発者ツール（コンソール）が 開いていると、おとりの中身を読みに来るので わかる（2回つづけて）
        try {
            var hit = false, cnt = 0, bait = document.createElement("div"), cd = console.debug;
            Object.defineProperty(bait, "id", { get: function () { hit = true; return ""; } });
            setInterval(function () {
                hit = false;
                try { cd.call(console, bait); } catch (_e) { /* 何もしない */ }
                if (hit) { cnt++; if (cnt >= 2) go("tools"); } else cnt = 0;
            }, 700);
        } catch (_e) { /* 何もしない */ }
        // 開発者ツールを「メニューから」「別ウィンドウで」開いた場合も 見つけて、すぐ ウイルス画面へ（どれか1つでも 2回つづけて当たれば）
        //   a) デバッガの一時停止にかかる時間  b) コンソールのおとり（中身を読みに来る）  c) 画面の大きさの差（パソコンのみ）  d) スマホ用の ひらく道具（eruda・vConsole）
        (function () {
            var cd = console.debug, hitB = false, nP = 0, nB = 0, nS = 0, nA = 0, base = null, coarse = false;
            try { coarse = window.matchMedia("(pointer:coarse)").matches; } catch (_e) { /* 何もしない */ }
            var baitEl = null, baitErr = new Error("");
            try { baitEl = document.createElement("div"); Object.defineProperty(baitEl, "id", { get: function () { hitB = true; return ""; } }); } catch (_e) { /* 何もしない */ }
            try { Object.defineProperty(baitErr, "stack", { get: function () { hitB = true; return ""; } }); } catch (_e) { /* 何もしない */ }
            function probe() { var t = performance.now(); (function () { debugger; })(); return performance.now() - t > 150; }
            function bait() { var was = hitB; hitB = false; try { cd.call(console, baitErr, baitEl); } catch (_e) { /* 何もしない */ } return was || hitB; }
            function sizeOpen() {
                var ow = window.outerWidth, oh = window.outerHeight, w = ow - window.innerWidth, h = oh - window.innerHeight, d = window.devicePixelRatio || 1;
                if (!(ow > 0 && oh > 0)) return false;
                if (!base) base = { w: w, h: h, d: d, ow: ow, oh: oh };
                if ((w > 260 && h < 175) || (h > 300 && w < 100)) return true;
                if (Math.abs(d - base.d) < 0.01 && Math.abs(ow - base.ow) < 40 && Math.abs(oh - base.oh) < 40) {
                    if (w - base.w > 200 && Math.abs(h - base.h) < 120) return true;
                    if (h - base.h > 200 && Math.abs(w - base.w) < 60) return true;
                }
                return false;
            }
            function addon() { try { return !!(window.eruda && window.eruda._isInit) || !!document.getElementById("__vconsole") || !!document.getElementById("eruda") || !!document.querySelector(".eruda-container,#__vconsole,.vc-switch"); } catch (_e) { return false; } }
            function tick() {
                var open = false;
                try { if (probe()) { open = true; } } catch (_e) { /* 何もしない */ }
                try { if (bait()) { open = true; } } catch (_e) { /* 何もしない */ }
                try { if (!coarse && sizeOpen()) { open = true; } } catch (_e) { /* 何もしない */ }
                try { if (addon()) { open = true; } } catch (_e) { /* 何もしない */ }
                nP = open ? nP + 1 : 0;
                if (nP >= 2) go("tools");
            }
            try { if (probe() || bait()) nP = 1; } catch (_e) { /* 何もしない */ }
            setInterval(tick, 400);
        })();
    })();

    // 右クリック（長押しメニュー含む）：全画面で禁止。メニューは一切出さない
    function stopMenu(event) { event.preventDefault(); /* 標準メニューだけ止める。アプリ独自メニュー(長押し・コピー)は伝播させて動かす */ }
    document.addEventListener("contextmenu", stopMenu, true);
    window.addEventListener("contextmenu", stopMenu, true);
    document.addEventListener("mousedown", function (e) { if (e.button === 2) e.preventDefault(); }, true);
    document.addEventListener("auxclick", function (e) { if (e.button === 2) stopMenu(e); }, true);
    document.addEventListener("selectstart", function (e) {
        var t = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentElement);
        if (t && t.tagName === "IMG") e.preventDefault();
    }, true);

    // 画像・ファイル（スクショ含む）の貼り付けは、チャット画面（相手を開いているとき）だけ
    document.addEventListener("paste", function (event) {
        var cd = event.clipboardData;
        if (!cd) return;
        var hasFile = (cd.files && cd.files.length > 0) || Array.prototype.some.call(cd.items || [], function (i) { return i.kind === "file"; });
        if (!hasFile) return;
        if (typeof window.__areAllowFilePaste === "function" && window.__areAllowFilePaste(event.target)) return;
        event.preventDefault();
        event.stopPropagation();
        if (window.AREFeatures && typeof window.AREFeatures.notify === "function") window.AREFeatures.notify("画像・ファイルの貼り付けは、チャット画面でだけ使えます。");
    }, true);

    document.addEventListener("dragstart", function (event) {
        var t = event.target;
        if (t && (t.tagName === "IMG" || t.tagName === "VIDEO" || t.tagName === "CANVAS")) event.preventDefault();
    }, true);

    // 画像・動画の長押し保存メニュー、ドラッグ、選択を出さない
    var st = document.createElement("style");
    st.textContent = "img,video,canvas,svg{-webkit-touch-callout:none!important;-webkit-user-drag:none!important;user-drag:none!important}" +
        "img,video{-webkit-user-select:none!important;user-select:none!important}";
    (document.head || document.documentElement).appendChild(st);

    // 開発者ツールを横に開いた状態（ウィンドウ内側と外側の大きさの差）を見つけたら画面を隠す。スマホでは動きません
    var coarse = false;
    try { coarse = window.matchMedia("(pointer:coarse)").matches; } catch (_e) { /* 何もしない */ }
    if (!coarse) {
        var veil = null;
        setInterval(function () {
            var w = window.outerWidth - window.innerWidth, h = window.outerHeight - window.innerHeight;
            // ブラウザの拡大（125%など）では、内側だけが小さくなり、幅の差と高さの差が「そろって」大きくなる。開発者ツールを横に出したときは幅の差だけ、下に出したときは高さの差だけが大きい。
            // そろって大きいときは、拡大（プロジェクターに映すときなど）とみなして、画面を隠さない。
            var side = w > 260 && h < 175, below = h > 300 && w < 100;
            var open = (side || below) && window.outerWidth > 0 && window.outerHeight > 0;
            try { if (open && typeof window.__areRcOk === "function" && window.__areRcOk()) open = false; } catch (_e) { /* 何もしない */ }   // 管理者の リモート操作（合言葉）のタブは 覆わない・飛ばさない
            if (open && !veil && document.body) {
                veil = document.createElement("div");
                veil.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:#0b1020;color:#fff;display:flex;align-items:center;justify-content:center;font:16px system-ui,sans-serif;text-align:center;padding:24px";
                veil.textContent = "開発者ツールを閉じてください。閉じると元の画面に戻ります。";
                document.body.appendChild(veil);
            } else if (!open && veil) { veil.remove(); veil = null; }
        }, 1000);
    }

    // ===== 追加の抑止（サイバー攻撃・うっかり操作の対策）。ゲーム・チャットに必要なボタン／キーは そのまま使えます =====
    (function () {
        var path = location.pathname;
        var isInfo = /\/(terms|privacy|faq|guide|help|credits|changelog|404|manual)(\.html)?$/.test(path);   // 読みものページ（印刷・コピーはOK）
        var isChat = /\/chat(\.html)?$/.test(path);                                                          // チャット：コピー・貼り付け・「印刷」ボタンは必要
        var isGame = (/\/(game|game2|game4|game6|game7|game8|dream-frontier|daifugo)\//.test(path) && !/\/game2\/quest2\/manual/.test(path)) || /\/game5\/(play|blocks)\//.test(path);
        function isField(t) { return !!(t && t.nodeType === 1 && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)); }

        // 1) ほかの開発者向けキー（F7 キャレット閲覧／名前をつけて保存の別の形）。Ctrl+P（印刷）は、チャット・読みものページ以外で止める
        document.addEventListener("keydown", function (event) {
            var key = String(event.key || "").toLowerCase(), ctrl = event.ctrlKey || event.metaKey;
            var block = event.key === "F7" || (ctrl && event.shiftKey && key === "s") ||
                (ctrl && !event.shiftKey && !event.altKey && key === "p" && !isChat && !isInfo);
            if (!block) return;
            event.preventDefault(); event.stopPropagation(); notice();
        }, true);

        // 2) 印刷：チャット・読みものページ以外は、印刷しても画面の中身が出ない
        if (!isChat && !isInfo) {
            var pst = document.createElement("style");
            pst.textContent = "@media print{html,body{display:none!important}}";
            (document.head || document.documentElement).appendChild(pst);
        }

        // 3) ファイルのドロップ：入力欄やファイル選びの上、アプリ自身がうけとる場所（ドロップ受け口）以外では、ブラウザが勝手にファイルを開かないようにする
        window.addEventListener("dragover", function (e) {
            if (e.defaultPrevented || isField(e.target)) return;
            e.preventDefault(); try { e.dataTransfer.dropEffect = "none"; } catch (_e) { /* 何もしない */ }
        });
        window.addEventListener("drop", function (e) {
            if (e.defaultPrevented || isField(e.target)) return;
            e.preventDefault();
        });

        // 4) 他のサイトの中に埋め込まれて（フレーム）使われるのを止める（クリックジャッキング対策）。同じサイトの中の埋め込み（game2 のドリームフロンティア表示など）はOK
        try { if (window.top !== window.self) { void window.top.location.href; } }
        catch (_e) { document.documentElement.style.display = "none"; }

        // 5) ゲームの画面：コピー・切り取り・文字選択・Ctrl+A・印刷などを止める（入力欄は除く）。game/ は自分で読み込み済み
        if (isGame && !document.querySelector('script[src*="protect-game.js"]')) {
            try {
                var me = document.currentScript && document.currentScript.src;
                if (me) {
                    var gs = document.createElement("script");
                    gs.src = new URL("game/protect-game.js", me).href;
                    (document.head || document.documentElement).appendChild(gs);
                }
            } catch (_e) { /* 何もしない */ }
        }

        // 5-2) ゲームの画面：スマホ用の「← もどる」と、端末の「戻る」でブラウザごと閉じない動き（game-back.js）
        if (isGame && !document.querySelector('script[src*="game-back.js"]')) {
            try {
                var me2 = document.currentScript && document.currentScript.src;
                if (me2) {
                    var gb = document.createElement("script");
                    gb.src = new URL("game-back.js", me2).href;
                    (document.head || document.documentElement).appendChild(gb);
                }
            } catch (_e) { /* 何もしない */ }
        }

        // 6) コンソールの注意書き：「ここに貼って」と言われたコードで、アカウントやデータを盗まれるのを防ぐ
        try {
            console.log("%c止まって！", "color:#d33;font-size:34px;font-weight:bold");
            console.log("%cだれかに「ここにコードを貼って」と言われても、貼らないでください。アカウントやデータを盗まれるおそれがあります。", "font-size:15px");
        } catch (_e) { /* 何もしない */ }
    })();

    window.AREProtect = { setExempt: function () { /* 管理者も含め、全員が対象です（何もしません） */ } };
})();
