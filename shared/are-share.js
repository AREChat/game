/* ARE「結果シェアカード」― 結果を 1枚の画像（canvas）にして、スマホの共有メニュー（Web Share）で送れる。
 *  ・window.AREShare.card({title, main, sub, rank, kind, day, url})  … プレビューを ひらく（画像はこの端末の中で つくる。外へは送らない）
 *      title … 上の見出し  main … 大きく出す文字（例「12.3秒」）  sub … 小さい説明  rank … 順位など（あれば）
 *  ・共有できる端末は「シェア」ボタンで 画像つきで共有。できない端末は「保存」（PNG ダウンロード）と「リンクをコピー」。
 *  ・ことば：ja / en / zh / ko（are_lang）。ニックネーム・本名は 画像に 入れない。
 *  ・色は kind ごとに ちがう（daily=青むらさき、ほか=あおみどり）。ロゴ・キャラクターは つかわない（文字と図形だけ）。
 */
(function(){
  "use strict";
  if(window.AREShare) return;
  function lang(){ try{ var l = localStorage.getItem("are_lang"); if(/^(ja|en|zh|ko)$/.test(l)) return l; }catch(_e){} return "ja"; }
  var TX = {
    share: {ja: "📤 シェア", en: "📤 Share", zh: "📤 分享", ko: "📤 공유"},
    save: {ja: "💾 画像を保存", en: "💾 Save image", zh: "💾 保存图片", ko: "💾 이미지 저장"},
    copy: {ja: "🔗 リンクをコピー", en: "🔗 Copy link", zh: "🔗 复制链接", ko: "🔗 링크 복사"},
    copied: {ja: "コピーしました", en: "Copied", zh: "已复制", ko: "복사했어요"},
    close: {ja: "閉じる", en: "Close", zh: "关闭", ko: "닫기"},
    fail: {ja: "うまく 作れませんでした。", en: "Could not create the image.", zh: "生成图片失败。", ko: "이미지를 만들지 못했어요."},
    msg: {ja: "ARE GAMES で あそんだよ！ #AREGAMES", en: "I played ARE GAMES! #AREGAMES", zh: "我玩了 ARE GAMES！#AREGAMES", ko: "ARE GAMES 플레이했어요! #AREGAMES"},
    foot: {ja: "ARE GAMES で あそぼう", en: "Play ARE GAMES", zh: "来玩 ARE GAMES", ko: "ARE GAMES 하러 오세요"}
  };
  function tx(k){ var o = TX[k], l = lang(); return o ? (o[l] || o.en || o.ja) : k; }
  function el(tag, css, text){ var e = document.createElement(tag); if(css) e.style.cssText = css; if(text != null) e.textContent = text; return e; }
  var FONT = "system-ui,-apple-system,'Hiragino Kaku Gothic ProN','Yu Gothic','Noto Sans CJK JP','Noto Sans CJK SC','Noto Sans CJK KR',sans-serif";

  function fit(ctx, text, maxW, size, weight){
    var s = size; ctx.font = weight + " " + s + "px " + FONT;
    while(ctx.measureText(text).width > maxW && s > 20){ s -= 4; ctx.font = weight + " " + s + "px " + FONT; }
    return s;
  }
  function wrapLines(ctx, text, maxW){
    var out = [], line = "";
    Array.from(String(text || "")).forEach(function(ch){ if(ctx.measureText(line + ch).width > maxW && line){ out.push(line); line = ch; } else line += ch; });
    if(line) out.push(line);
    return out;
  }
  // 1080 x 1080 の カード（文字と図形だけ）
  function draw(o){
    var W = 1080, H = 1080, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var c = cv.getContext("2d"); if(!c) return null;
    var daily = o.kind === "daily";
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, daily ? "#1b2147" : "#0d3b4a"); g.addColorStop(1, daily ? "#5a2d91" : "#0b6e5f");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // かざり：やわらかい円
    c.globalAlpha = .12; c.fillStyle = "#ffffff";
    [[160, 180, 220], [940, 260, 150], [880, 900, 260], [120, 880, 120]].forEach(function(p){ c.beginPath(); c.arc(p[0], p[1], p[2], 0, Math.PI * 2); c.fill(); });
    c.globalAlpha = 1;
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 6; c.strokeRect(40, 40, W - 80, H - 80);
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    // 上：ロゴ文字
    c.fillStyle = "#ffe14d"; c.font = "800 44px " + FONT; c.fillText("ARE GAMES", W / 2, 130);
    // 見出し
    c.fillStyle = "#ffffff"; var ts = fit(c, o.title || "", W - 200, 76, "800"); c.fillText(o.title || "", W / 2, 260);
    // 日づけ
    if(o.day && /^\d{8}$/.test(o.day)){ c.fillStyle = "rgba(255,255,255,.75)"; c.font = "600 38px " + FONT; c.fillText(o.day.slice(0, 4) + "-" + o.day.slice(4, 6) + "-" + o.day.slice(6, 8), W / 2, 325); }
    // 大きい文字
    c.fillStyle = "#ffffff"; var ms = fit(c, o.main || "", W - 160, 260, "900");
    c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 24; c.fillText(o.main || "", W / 2, 600); c.shadowBlur = 0;
    // 順位
    var y = 690;
    if(o.rank){ c.fillStyle = "#ffe14d"; fit(c, o.rank, W - 200, 72, "800"); c.fillText(o.rank, W / 2, y); y += 90; }
    // 説明
    if(o.sub){ c.fillStyle = "rgba(255,255,255,.9)"; c.font = "600 44px " + FONT; wrapLines(c, o.sub, W - 200).slice(0, 3).forEach(function(l){ c.fillText(l, W / 2, y); y += 62; }); }
    // 下
    c.fillStyle = "rgba(255,255,255,.85)"; c.font = "700 40px " + FONT; c.fillText(tx("foot"), W / 2, H - 100);
    return cv;
  }
  function toBlob(cv){ return new Promise(function(res){ try{ cv.toBlob(function(b){ res(b); }, "image/png"); }catch(_e){ res(null); } }); }

  var box = null;
  function close(){ if(box){ try{ URL.revokeObjectURL(box.__url); }catch(_e){} box.remove(); box = null; } }
  function card(o){
    o = o || {}; if(box) close();
    var cv = draw(o);
    if(!cv){ alert(tx("fail")); return; }
    toBlob(cv).then(function(blob){
      if(!blob){ alert(tx("fail")); return; }
      var url = URL.createObjectURL(blob);
      box = el("div", "position:fixed;inset:0;z-index:2147483400;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box"); box.__url = url;
      box.id = "areShareBox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("data-i18n-skip", "");
      var inner = el("div", "max-width:420px;width:100%;max-height:96vh;overflow:auto;text-align:center;font:600 14px system-ui,sans-serif;color:#fff");
      var img = el("img", "width:100%;height:auto;border-radius:14px;display:block;box-shadow:0 10px 40px rgba(0,0,0,.6)"); img.src = url; img.alt = (o.title || "") + " " + (o.main || ""); inner.appendChild(img);
      var row = el("div", "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px");
      function b(label, fn, ghost){ var x = el("button", "border:0;border-radius:12px;padding:12px 16px;font:800 14px system-ui,sans-serif;cursor:pointer;touch-action:manipulation;color:#fff;background:" + (ghost ? "#3a4170" : "#3d5afe"), label); x.type = "button"; x.addEventListener("click", fn); row.appendChild(x); return x; }
      var file = null; try{ file = new File([blob], "are-result.png", {type: "image/png"}); }catch(_e){}
      var link = o.url || (location.origin && /^https?:/.test(location.protocol) ? location.origin + location.pathname.replace(/[^\/]*$/, "") : "https://arechat.github.io/game/");
      var canFile = !!(file && navigator.canShare && navigator.canShare({files: [file]}) && navigator.share);
      if(canFile || navigator.share){
        b(tx("share"), function(){
          var data = canFile ? {files: [file], text: tx("msg"), url: link} : {text: tx("msg"), url: link};
          Promise.resolve(navigator.share(data)).catch(function(){ /* とりやめ */ });
        });
      }
      b(tx("save"), function(){ var a = el("a"); a.href = url; a.download = "are-result.png"; document.body.appendChild(a); a.click(); a.remove(); }, true);
      var cp = b(tx("copy"), function(){
        var done = function(){ cp.textContent = tx("copied"); setTimeout(function(){ cp.textContent = tx("copy"); }, 1500); };
        try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(tx("msg") + " " + link).then(done, function(){}); return; } }catch(_e){}
        try{ var t = el("textarea", "position:fixed;left:-9999px"); t.value = tx("msg") + " " + link; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); done(); }catch(_e){}
      }, true);
      b(tx("close"), close, true);
      inner.appendChild(row); box.appendChild(inner); document.body.appendChild(box);
      box.addEventListener("click", function(e){ if(e.target === box) close(); });
    });
  }
  window.AREShare = {card: card, close: close, _draw: draw};
})();
