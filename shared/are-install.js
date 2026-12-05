/* アプリにする（ホーム画面に追加）: 設定ファイルをつなぎ、「📲 アプリにする」ボタンを出す。
   すでにアプリとして開いているときは、何も出さない。 */
(function(){
  "use strict";
  if(window.__areInstallInit) return; window.__areInstallInit = true;
  var cs = document.currentScript, SRC = cs && cs.src ? cs.src : location.href;
  var ROOT = new URL("../", SRC).href;
  try{
    if(!document.querySelector('link[rel="manifest"]')){
      var l = document.createElement("link"); l.rel = "manifest"; l.href = ROOT + "manifest.webmanifest"; document.head.appendChild(l);
    }
  }catch(_e){}
  var standalone = false;
  try{ standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || (window.matchMedia && matchMedia("(display-mode: fullscreen)").matches) || window.navigator.standalone === true; }catch(_e){}
  if(standalone) return;
  var rel = location.pathname.replace(ROOT.replace(location.origin, ""), "");
  // ボタンを出すのは、入口のページだけ（遊んでいる画面をじゃましない）
  if(!(rel === "" || rel === "index.html" || rel === "help.html" || /^(guide|home|about)\.html$/.test(rel))) {
    // 入口以外でも、ブラウザが「入れられます」と教えたときに、あとで入口から使えるよう取っておく
    window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); window.__areInstallEvt = e; });
    return;
  }
  var evt = null, btn = null;
  function show(){
    if(btn || !document.body) return;
    btn = document.createElement("button"); btn.type = "button"; btn.id = "areInstallBtn";
    btn.textContent = "📲 アプリにする"; btn.setAttribute("aria-label", "このサイトをアプリとしてホーム画面に追加する");
    btn.style.cssText = "position:fixed;left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));z-index:2147482000;padding:9px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:#2563eb;color:#fff;font:700 13px/1.2 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer";
    btn.addEventListener("click", function(){
      if(!evt) return;
      try{ evt.prompt(); evt.userChoice && evt.userChoice.then(function(){ evt = null; if(btn){ btn.remove(); btn = null; } }); }catch(_e){}
    });
    document.body.appendChild(btn);
  }
  window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); evt = e; window.__areInstallEvt = e; if(document.body) show(); else document.addEventListener("DOMContentLoaded", show); });
  window.addEventListener("appinstalled", function(){ evt = null; if(btn){ btn.remove(); btn = null; } });
  if(window.__areInstallEvt){ evt = window.__areInstallEvt; if(document.body) show(); else document.addEventListener("DOMContentLoaded", show); }
})();
