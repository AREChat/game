/*
 * ⚠ 消さないでください（DO NOT DELETE）
 * このファイルは GitHub から削除・移動・名前変更をしないでください。
 * 理由：全ゲームが読みこむ共通ファイルです。
 * 消してしまったときは、git の履歴から戻せます（git log --diff-filter=D -- <このファイルのパス>）。
 */
/* ARE オフライン対応: サービスワーカー登録 / 右上の「Wi-Fi必須」表示 / オフライン用ダウンロード */
(function(){
  "use strict";
  var cs = document.currentScript, SRC = cs && cs.src ? cs.src : location.href;
  var ONLY_NET = !!(cs && cs.getAttribute("data-only") === "net");   // 電波の表示だけ（サービスワーカー・ダウンロードボタンは、ほかで やっているページ用）
  if(window.__areOffLoaded) return; window.__areOffLoaded = 1;
  var ROOT = new URL("../", SRC).href;
  var path = location.pathname, base = path.split("/").pop() || "index.html"; try{ base = decodeURIComponent(base); }catch(_e){}
  // ネットが ないと 動かない ページ（アカウント・チャット・管理・ウイルス図鑑など）
  var NEED = /^(chat|login|register|recovery|admin|virus)\.html$/.test(base) && path.indexOf(ROOT.replace(location.origin, "")) === 0 && path.replace(ROOT.replace(location.origin, ""), "").indexOf("/") < 0;
  var rootPath = ROOT.replace(location.origin, ""), rel = path.indexOf(rootPath) === 0 ? path.slice(rootPath.length) : path.replace(/^\//, "");
  var HUB = rel === "" || rel === "index.html" || rel === "login.html" || /^(game|game2|game3|game4|game5|game6|game7|dream-frontier|daifugo)\/(index\.html)?$/.test(rel);   // 入口・ゲームのタイトルだけ（ブロックなど あそぶ画面には 出さない）
  function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(_e){} return null; }

  // ---- アプリ化する（設定ファイルと「📲 アプリ化する」ボタン） ----
  try{ var ins = document.createElement("script"); ins.src = ROOT + "shared/are-install.js"; ins.async = true; (document.head || document.documentElement).appendChild(ins); }catch(_e){}
  // ---- おしらせ板・「新しい版があります」・パッド接続の表示・横向き（are-pwa.js）----
  try{ if(!window.AREPWA && !NEED){ var pw = document.createElement("script"); pw.src = ROOT + "shared/are-pwa.js"; pw.async = true; pw.dataset.app = "game"; if(HUB) pw.dataset.show = "1"; (document.head || document.documentElement).appendChild(pw); } }catch(_e){}
  // ---- ゲームの BGM（Googleドライブの game_bgm ＝ GAS の bgm.gs。オフラインでも ながす）（are-bgm.js）----
  try{ if(!window.AREBgm && !NEED){ var bg = document.createElement("script"); bg.src = ROOT + "shared/are-bgm.js"; bg.async = true; (document.head || document.documentElement).appendChild(bg); } }catch(_e){}

  // ---- サービスワーカー ----
  if(!ONLY_NET && "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")){
    window.addEventListener("load", function(){ try{ navigator.serviceWorker.register(ROOT + "sw.js", {scope: ROOT}).catch(function(){}); }catch(_e){} });
  }

  // ---- 右上の表示：電波（3G=弱い / 4G=ふつう / 5G=良い・Wi-Fi）＋ オフライン / Wi-Fi必須 ----
  // ・Network Information API（Chrome・Edge・Android）の type / effectiveType / downlink / rtt から決める
  //   Wi-Fi・有線＝5G ／ 速くて遅延が小さい＝5G ／ 遅い・遅延が大きい＝3G ／ それ以外＝4G
  // ・Safari・Firefox など API がない端末は、いま読み込んだファイルの速さ（Resource Timing）から同じ基準で決める（追加の通信なし）
  // ・iframe の中・ページの中の小さな窓では出さない（二重に出ないように）。localStorage "are-sig-hide"=1 で消せる。
  var badge = null, sigLv = 5, sigPrev = 0, sigEntries = 0;
  var SIGTX = {
    ja: {5: "電波：良好（Wi-Fiなど・高速）", 4: "電波：ふつう", 3: "電波：弱い（読み込みが遅くなります）"},
    en: {5: "Signal: good (Wi-Fi / fast)", 4: "Signal: normal", 3: "Signal: weak (loading may be slow)"},
    zh: {5: "信号：良好（Wi-Fi／高速）", 4: "信号：一般", 3: "信号：较弱（加载可能较慢）"},
    ko: {5: "신호: 좋음 (Wi-Fi·고속)", 4: "신호: 보통", 3: "신호: 약함 (로딩이 느릴 수 있어요)"}
  };
  var SIGWIFI = {ja: "Wi-Fi必須", en: "Wi-Fi required", zh: "需要 Wi-Fi", ko: "Wi-Fi 필수"};
  function sigLang(){ var l = ls("are_lang"); if(!/^(ja|en|zh|ko)$/.test(l || "")) l = "ja"; return SIGTX[l] ? l : "ja"; }   // ことばを えらんでいないときは 日本語（ほかの 共通部品と おなじ。ブラウザの 言語で 英語が まざらないように）
  function sigCalc(speed, rtt, kind){   // speed: Mbps（0=不明） / rtt: ms（0=不明） / kind: "wifi" など
    // Wi-Fi（有線）と わかるとき：3G には ぜったい しない（よほど 遅い ときだけ 4G）
    if(kind === "wifi" || kind === "ethernet") return (rtt >= 800 || (speed > 0 && speed < .5)) ? 4 : 5;
    if(rtt >= 400 || (speed > 0 && speed < 1.5)) return 3;
    if(speed >= 5 && (rtt === 0 || rtt <= 180)) return 5;
    if(speed === 0 && rtt === 0) return 4;
    return 4;
  }
  function sigPassive(){
    // Safari など 回線の 種類が とれない ブラウザ：まず Wi-Fi（5G）と みなす。 大きめの ファイルを 読みこんだ 速さが はっきり 遅い（ケータイ回線らしい）ときだけ 4G。
    try{
      var list = performance.getEntriesByType("resource"), mb = [], i;
      for(i = list.length - 1; i >= 0 && mb.length < 8; i--){
        var e = list[i], ms = e.responseEnd - e.responseStart;
        if(e.encodedBodySize > 60000 && e.transferSize > 0 && ms > 5) mb.push(e.encodedBodySize * 8 / ms / 1000);
      }
      if(mb.length < 2) return 5;   // まだ 測れない：Wi-Fi と みなす
      mb.sort(function(a, b){ return b - a; });
      return (mb[0] + mb[1]) / 2 >= 1.5 ? 5 : 4;
    }catch(_e){ return 5; }
  }
  // 2026-12-06 ルール：Wi-Fi（有線ふくむ）＝5G ／ Wi-Fi なしで SIM（ケータイ回線）＝4G ／ Wi-Fi も SIM も なし（かんぜんオフライン）＝3G
  //   ブラウザは SIM の ありなしを 直接は 知れないので、回線の 種類（type=cellular）や 回線情報から 「ケータイ回線」と 判断できた ときだけ 4G、 それ以外の つながっている 状態は 5G。
  function sigLevel(){
    if(navigator.onLine === false) return 3;
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if(c && (c.effectiveType || c.downlink || c.type)){
      var et = c.effectiveType || "", dl = +c.downlink || 0, rtt = +c.rtt || 0, ty = c.type || "";
      if(ty === "wifi" || ty === "ethernet") return 5;
      if(ty === "none") return 3;
      if(ty === "cellular" || c.saveData === true) return 4;
      if(et === "slow-2g" || et === "2g" || et === "3g") return 4;
      if(rtt >= 250 || (dl > 0 && dl < 1.5)) return 4;
      return 5;
    }
    return sigPassive();
  }
  function sigHidden(){ try{ if(window.top !== window) return true; }catch(_e){ return true; } return ls("are-sig-hide") === "1"; }
  var sigSlot = 0;
  function sigPlace(row, i){   // row: "top"|"bottom"。右はしから 左へ（バッジ1つぶん＋すきま）ずらしていく
    var w = badge.getBoundingClientRect().width || 48;
    badge.style.top = badge.style.bottom = badge.style.left = "auto";
    badge.style[row] = "max(6px,env(safe-area-inset-" + row + "))";
    badge.style.right = i === 0 ? "max(6px,env(safe-area-inset-right))" : (6 + i * (w + 6)) + "px";
  }
  function sigAvoid(){   // ゲームの ボタンなど（are-dock.js が ある ときは そちらに まかせる）と かさなったら 空いている ばしょへ うつる
    if(!badge || window.AREFloat) return;
    try{
      var els = document.querySelectorAll('button,a[href],input,select,textarea,summary,[role="button"],[data-fl-block]'), rects = [];
      for(var i = 0; i < els.length; i++){
        var e = els[i]; if(e === badge || badge.contains(e)) continue;
        var q = e.getBoundingClientRect(); if(q.width < 2 || q.height < 2) continue;
        var cs = getComputedStyle(e); if(cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) continue;
        rects.push(q);
      }
      var w = badge.getBoundingClientRect().width || 48, maxI = Math.max(1, Math.floor((window.innerWidth - 12) / (w + 6)));
      var rows = ["top", "bottom"], found = false;
      for(var r = 0; r < rows.length && !found; r++){
        for(var s = 0; s < maxI && !found; s++){
          sigPlace(rows[r], s);
          var b = badge.getBoundingClientRect(), hit = false;
          for(var k = 0; k < rects.length && !hit; k++){ var c = rects[k]; if(c.left < b.right + 2 && c.right > b.left - 2 && c.top < b.bottom + 2 && c.bottom > b.top - 2) hit = true; }
          if(!hit) found = true;
        }
      }
      if(!found) sigPlace("top", 0);   // どこも あいていない：右上（さわれない ひょうじなので じゃまには ならない）
    }catch(_e){}
  }
  var avoidT = 0;
  function sigAvoidSoon(){ if(avoidT) return; avoidT = setTimeout(function(){ avoidT = 0; sigAvoid(); }, 400); }   // 画面が 細かく 書きかわり 続けても 後回しに されない ように
  function sigChip(lv){
    var bg = lv >= 5 ? "#1b8a3a" : lv === 4 ? "#1565c0" : "#e65100", lit = lv >= 5 ? 4 : lv === 4 ? 3 : 2, s = "";
    for(var i = 1; i <= 4; i++) s += '<i style="display:inline-block;width:3px;height:' + (2 + i * 2) + 'px;margin-right:1px;border-radius:1px;background:#fff;opacity:' + (i <= lit ? 1 : 0.3) + '"></i>';
    return '<span class="areSig" data-lv="' + lv + '" style="display:inline-flex;align-items:flex-end;gap:3px;background:' + bg + ';color:#fff;border-radius:999px;padding:2px 7px 2px 6px;line-height:1.2"><span style="display:inline-flex;align-items:flex-end;height:10px">' + s + '</span><b style="font:800 11px/1 system-ui,sans-serif;letter-spacing:.2px">' + lv + 'G</b></span>';
  }
  function paint(){
    if(!document.body) return;
    var off = navigator.onLine === false;
    var inFrame = false; try{ inFrame = window.top !== window; }catch(_e){ inFrame = true; }
    if(inFrame || (sigHidden() && !(NEED && (off || sigLv < 4)))){ if(badge){ badge.remove(); badge = null; } return; }
    if(!badge){
      badge = document.createElement("div"); badge.id = "areNetBadge"; badge.setAttribute("role", "status");
      badge.style.cssText = "position:fixed;top:max(6px,env(safe-area-inset-top));right:max(6px,env(safe-area-inset-right));z-index:2147483000;pointer-events:none;font:700 12px/1.3 system-ui,sans-serif;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.35);max-width:70vw;display:flex;align-items:center;gap:6px";
      document.body.appendChild(badge);
    }
    // 表示は「アンテナ ＋ 5G / 4G / 3G」の どれか だけ。 3G の ときだけ、赤い 板に「3G」と「Wi-Fi必須」（どの ページでも）
    var lv = off ? 3 : sigLv;
    var chip = "", msg = "", html = "";
    badge.style.padding = ""; badge.style.boxShadow = "0 2px 8px rgba(0,0,0,.35)"; badge.style.flexDirection = ""; badge.style.borderRadius = "999px"; badge.style.gap = "6px";
    if(lv === 3){
      msg = SIGWIFI[sigLang()] || SIGWIFI.ja;
      badge.style.background = "linear-gradient(180deg,#d63a2c,#b01e18)"; badge.style.color = "#fff"; badge.style.padding = "4px 12px 5px"; badge.style.flexDirection = "column"; badge.style.borderRadius = "12px"; badge.style.gap = "2px"; badge.style.justifyContent = "center";
      html = '<span class="areSig areSig3" data-lv="3" style="display:inline-block;background:#ff7a1a;color:#fff;border-radius:999px;padding:1px 9px;font:800 12px/1.35 system-ui,sans-serif">3G</span><span class="areSigMsg" style="font:800 13px/1.25 system-ui,sans-serif;white-space:nowrap"></span>';
    }else{
      chip = sigHidden() ? "" : sigChip(lv);
      badge.style.background = "transparent"; badge.style.boxShadow = "none"; badge.style.padding = "0";
      html = chip;
    }
    if(badge.getAttribute("data-k") !== html + "|" + msg){
      badge.innerHTML = html; badge.setAttribute("data-k", html + "|" + msg);
      var m = badge.querySelector(".areSigMsg"); if(m) m.textContent = msg;
      badge.setAttribute("aria-live", msg ? "polite" : "off");
      sigAvoidSoon();
    }
    var t = sigHidden() ? "" : SIGTX[sigLang()][lv]; badge.title = t; badge.setAttribute("aria-label", (t ? t + (msg ? "／" : "") : "") + msg);
  }
  var sigRun = 0;
  function sigUpdate(){
    // ちらつき・一時的な おくれで「Wi-Fi なのに 3G・4G」と 出ないように：さがる ときは 3回つづけて、あがる ときは 2回つづけて 同じ結果の ときだけ 変える（さいしょの 1回は 3G にしない）
    var lv = sigLevel();
    if(!sigEntries){ if(lv === 3){ sigLv = 4; sigPrev = 3; sigRun = 1; } else { sigLv = lv; sigPrev = lv; sigRun = 0; } }
    else if(lv === sigLv){ sigPrev = lv; sigRun = 0; }
    else { if(lv === sigPrev) sigRun++; else { sigPrev = lv; sigRun = 1; } if(sigRun >= (lv > sigLv ? 2 : 3)){ sigLv = lv; sigRun = 0; } }
    sigEntries++; paint();
  }
  try{ var cn = navigator.connection; if(cn && cn.addEventListener) cn.addEventListener("change", function(){ sigUpdate(); setTimeout(sigUpdate, 4000); setTimeout(sigUpdate, 8000); }); }catch(_e){}
  window.addEventListener("resize", sigAvoidSoon); window.addEventListener("orientationchange", sigAvoidSoon);
  window.addEventListener("load", function(){ setTimeout(sigAvoid, 300); setTimeout(sigAvoid, 1500); });
  try{   // あとから 画面に 出てくる ボタン（ポイント・設定など）とも かさならないように
    new MutationObserver(function(ms){
      for(var i = 0; i < ms.length; i++){ var tg = ms[i].target; if(!badge || (tg && (tg === badge || badge.contains(tg)))) continue; sigAvoidSoon(); return; }
    }).observe(document.documentElement, {childList: true, subtree: true});
  }catch(_e){}
  setInterval(function(){ sigUpdate(); sigAvoid(); }, 15000);
  window.addEventListener("online", paint); window.addEventListener("offline", paint);

  // ---- ダウンロード（ゲームごと／ぜんぶ一括）----
  // 画像・音楽・声を、ブラウザの「are-media」に保存して、ネットがなくても遊べるようにします（ページ本体は サービスワーカーが 先に保存ずみ）。
  //   AREOffline.sizes(group, level) / status(group, level) / download(group, level, onProgress) / remove(group, level) / widget(el, group)
  //   group: ゲームの id（shared/games-registry.json の id）か "all"（ぜんぶ）／ level: "img"（画像）・"all"（＋音楽）・"full"（＋声）
  var running = false, cancel = false;
  var DLTX = {
    ja: {title: "📥 ダウンロード", lead: "Wi-Fi のあるところで保存すると、あとはネットがなくても遊べます。", lvImg: "画像だけ", lvAll: "画像＋音楽", lvFull: "ぜんぶ（声もふくむ）", dl: "ダウンロード", del: "保存を消す", stop: "やめる", all: "全ゲーム一括", thisGame: "このゲーム", saved: "保存ずみ", partial: "{n}%保存ずみ", none: "まだ保存していません", nothing: "このゲームは、ページを開くだけで保存されます（追加のファイルなし）", prog: "保存中… {d} / {t}", done: "✅ 保存できました。ネットがなくても遊べます。", fail: "保存できなかったものが {n} 件。もう一度押すと、つづきからやります。", quota: "端末の空き容量がたりません。", stopped: "とちゅうでやめました。もう一度押すと、つづきからやります。", already: "もう ぜんぶ保存ずみです。", cant: "いまはダウンロードできません（ネットを確認してね）。", deleted: "保存を消しました。", size: "約{s}", close: "とじる", confirmDel: "保存したファイルを消します。よろしいですか？", level: "ふくめるもの", free: "端末の空き：約{s}", extPlay: "このゲームは外のサイトにあるため、ここでは保存できません。", busy: "ほかのダウンロードが動いています。"},
    en: {title: "📥 Download", lead: "Save once on Wi-Fi and you can play without a connection.", lvImg: "Images only", lvAll: "Images + music", lvFull: "Everything (incl. voices)", dl: "Download", del: "Remove saved", stop: "Stop", all: "All games", thisGame: "This game", saved: "Saved", partial: "{n}% saved", none: "Not saved yet", nothing: "This game is saved just by opening its page (no extra files).", prog: "Saving… {d} / {t}", done: "✅ Saved. You can play offline.", fail: "{n} files could not be saved. Press again to continue.", quota: "Not enough free space on this device.", stopped: "Stopped. Press again to continue.", already: "Everything is already saved.", cant: "Cannot download now (check your connection).", deleted: "Saved files removed.", size: "about {s}", close: "Close", confirmDel: "Remove the saved files?", level: "Include", free: "Free space: about {s}", extPlay: "This game lives on another site, so it can't be saved here.", busy: "Another download is running."},
    zh: {title: "📥 下载", lead: "在有 Wi-Fi 的地方保存一次，之后没有网络也能玩。", lvImg: "仅图片", lvAll: "图片＋音乐", lvFull: "全部（含语音）", dl: "下载", del: "删除已保存", stop: "停止", all: "全部游戏一键下载", thisGame: "这个游戏", saved: "已保存", partial: "已保存{n}%", none: "尚未保存", nothing: "这个游戏只要打开页面就会保存（没有额外文件）", prog: "保存中… {d} / {t}", done: "✅ 保存完成，没有网络也能玩。", fail: "有 {n} 个文件没能保存。再按一次会接着保存。", quota: "设备的可用空间不足。", stopped: "已中途停止。再按一次会接着保存。", already: "已经全部保存了。", cant: "现在无法下载（请检查网络）。", deleted: "已删除保存的文件。", size: "约{s}", close: "关闭", confirmDel: "要删除已保存的文件吗？", level: "包含内容", free: "设备剩余空间：约{s}", extPlay: "这个游戏在其他网站上，无法在这里保存。", busy: "有其他下载正在进行。"},
    ko: {title: "📥 다운로드", lead: "Wi-Fi가 있는 곳에서 한 번 저장하면, 이후엔 인터넷 없이도 즐길 수 있어요.", lvImg: "이미지만", lvAll: "이미지＋음악", lvFull: "전부(음성 포함)", dl: "다운로드", del: "저장 지우기", stop: "중지", all: "모든 게임 한 번에", thisGame: "이 게임", saved: "저장됨", partial: "{n}% 저장됨", none: "아직 저장하지 않았어요", nothing: "이 게임은 페이지를 여는 것만으로 저장돼요(추가 파일 없음)", prog: "저장 중… {d} / {t}", done: "✅ 저장했어요. 인터넷 없이도 즐길 수 있어요.", fail: "저장하지 못한 파일이 {n}개 있어요. 다시 누르면 이어서 해요.", quota: "기기의 남은 용량이 부족해요.", stopped: "중간에 멈췄어요. 다시 누르면 이어서 해요.", already: "이미 전부 저장돼 있어요.", cant: "지금은 다운로드할 수 없어요(인터넷을 확인해 주세요).", deleted: "저장한 파일을 지웠어요.", size: "약 {s}", close: "닫기", confirmDel: "저장한 파일을 지울까요?", level: "포함할 것", free: "기기의 남은 용량: 약 {s}", extPlay: "이 게임은 다른 사이트에 있어서 여기서는 저장할 수 없어요.", busy: "다른 다운로드가 진행 중이에요."}
  };
  function dlT(k, o){ var l = sigLang(), s = (DLTX[l] && DLTX[l][k]) || DLTX.ja[k] || k; if(o) for(var x in o) s = s.split("{" + x + "}").join(String(o[x])); return s; }
  function fmt(n){ return n >= 1073741824 ? (n / 1073741824).toFixed(1) + "GB" : n >= 1048576 ? Math.max(1, Math.round(n / 1048576)) + "MB" : Math.max(1, Math.round(n / 1024)) + "KB"; }
  var dataP = null, voiceP = null, snapP = null;
  function loadList(){ if(!dataP) dataP = fetch(ROOT + "precache.json", {cache: "no-cache"}).then(function(r){ if(!r.ok) throw new Error("list"); return r.json(); }).catch(function(e){ dataP = null; throw e; }); return dataP; }
  function loadVoice(){ if(!voiceP) voiceP = fetch(ROOT + "precache-voice.json", {cache: "no-cache"}).then(function(r){ if(!r.ok) throw new Error("voice"); return r.json(); }).catch(function(e){ voiceP = null; throw e; }); return voiceP; }
  function ownerOf(d, f){ var best = "common", bl = 0, g = d.groups || {}; for(var id in g){ var ps = g[id].p || []; for(var i = 0; i < ps.length; i++) if(f.indexOf(ps[i]) === 0 && ps[i].length > bl){ best = id; bl = ps[i].length; } } return best; }
  function wanted(group, o){ return group === "all" || o === group || o === "common"; }
  // 保存する ファイルの 一覧（ROOT からの 相対パス）
  async function fileList(group, level){
    var d = await loadList(), out = [], i, f;
    var lists = [d.image]; if(level !== "img") lists.push(d.audio);
    if(level === "full"){ try{ lists.push((await loadVoice()).voice || []); }catch(_e){ throw new Error("voice"); } }
    for(var k = 0; k < lists.length; k++) for(i = 0; i < lists[k].length; i++){ f = lists[k][i]; if(wanted(group, ownerOf(d, f))) out.push(f); }
    var also = level !== "img" && d.groups && d.groups[group] && d.groups[group].also;   // ほかの 置き場所の 曲も つかう ゲーム（precache.json の also）
    if(also) for(i = 0; i < also.length; i++) if(out.indexOf(also[i]) < 0) out.push(also[i]);
    return out;
  }
  // 容量（バイト）：precache.json の groups から 足す（声の一覧は 読まない）
  async function sizes(group, level){
    var d = await loadList(), g = d.groups || {}, t = 0, n = 0;
    for(var id in g){ if(!wanted(group, id)) continue; var s = g[id].n || {}; t += (s.ib || 0) + (level !== "img" ? (s.ab || 0) : 0) + (level === "full" ? (s.vb || 0) : 0); n += (s.i || 0) + (level !== "img" ? (s.a || 0) : 0) + (level === "full" ? (s.v || 0) : 0); }
    if(level !== "img" && g[group] && g[group].also){ t += g[group].alsoB || 0; n += g[group].also.length; }
    return {bytes: t, files: n};
  }
  async function snapshot(fresh){
    if(snapP && !fresh) return snapP;
    snapP = (async function(){ var set = {}; try{ var c = await caches.open("are-media"), ks = await c.keys(); for(var i = 0; i < ks.length; i++) set[ks[i].url] = 1; }catch(_e){} return set; })();
    return snapP;
  }
  function abs(f){ return new URL(f, ROOT).href; }
  async function status(group, level){
    var set = await snapshot(), list = await fileList(group, level), have = 0;
    for(var i = 0; i < list.length; i++) if(set[abs(list[i])]) have++;
    return {have: have, total: list.length};
  }
  async function download(group, level, cb){
    if(running) return {state: "busy"};
    running = true; cancel = false; cb = cb || function(){};
    try{
      var list = await fileList(group, level), c = await caches.open("are-media"), set = await snapshot(true), todo = [], i;
      for(i = 0; i < list.length; i++){ var u = abs(list[i]); if(!set[u]) todo.push(u); }
      if(!todo.length){ running = false; cb({state: "already", done: 0, total: 0, fail: 0}); return {state: "already"}; }
      try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(_e){}
      var done = 0, fail = 0, k = 0, quota = false;
      async function worker(){
        while(k < todo.length && !cancel){
          var url = todo[k++];
          try{ var res = await fetch(url); if(res && res.status === 200) await c.put(url, res); else fail++; }
          catch(e){ fail++; if(e && e.name === "QuotaExceededError"){ quota = true; cancel = true; } }
          done++; cb({state: "run", done: done, total: todo.length, fail: fail});
        }
      }
      cb({state: "run", done: 0, total: todo.length, fail: 0});
      await Promise.all([worker(), worker(), worker(), worker()]);
      snapP = null;
      var st = quota ? "quota" : cancel ? "stopped" : fail ? "fail" : "done";
      if(st === "done" && group === "all"){ try{ var d = await loadList(); ls("are-off-done", d.v + ":" + (level === "img" ? "img" : "all")); if(level === "img" || level === "all" || level === "full") ls("are-off-auto", d.v); }catch(_e){} }
      running = false; cb({state: st, done: done, total: todo.length, fail: fail}); return {state: st, fail: fail};
    }catch(e){ running = false; snapP = null; cb({state: "cant", done: 0, total: 0, fail: 0}); return {state: "cant"}; }
  }
  async function remove(group, level){
    var list = await fileList(group, level), c = await caches.open("are-media"), n = 0;
    for(var i = 0; i < list.length; i++){ try{ if(await c.delete(abs(list[i]))) n++; }catch(_e){} }
    snapP = null;
    try{ var d = await loadList(); ls("are-off-auto", d.v); ls("are-off-done", ""); }catch(_e){}   // 消したあとに、じどう保存が 勝手に もどさないように
    return n;
  }
  function stopDl(){ cancel = true; }
  var LV = [["img", "lvImg"], ["all", "lvAll"], ["full", "lvFull"]];
  function level(){ var v = ls("are-dl-level"); return v === "img" || v === "all" || v === "full" ? v : "all"; }
  var dlCssDone = false;
  function dlCss(){
    if(dlCssDone) return; dlCssDone = true;
    var s = document.createElement("style");
    s.textContent = ".aredl{font:14px/1.6 system-ui,-apple-system,'Hiragino Kaku Gothic ProN',sans-serif;color:inherit}.aredl .dl-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.aredl .dl-info{flex:1 1 180px;min-width:0}.aredl .dl-st{font-size:12.5px;opacity:.85}.aredl button{font:700 14px system-ui,sans-serif;border:0;border-radius:10px;padding:9px 14px;cursor:pointer;background:#3d5afe;color:#fff;min-height:40px}.aredl button.sub{background:#37405f}.aredl button[disabled]{opacity:.5;cursor:default}.aredl progress{width:100%;height:10px;margin-top:6px}.aredl .dl-msg{min-height:1.4em;font-size:13px;margin-top:4px}.aredl button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}";
    (document.head || document.documentElement).appendChild(s);
  }
  // 1つの 行（ボタンと 進みぐあい）。group: ゲームの id か "all"。opts.noLevel=true なら ふくめる物の えらびは 出さない（上で 共通に えらぶとき）
  function widget(host, group, opts){
    opts = opts || {}; dlCss();
    host.classList.add("aredl"); host.textContent = "";
    var row = document.createElement("div"); row.className = "dl-row";
    var info = document.createElement("div"); info.className = "dl-info";
    var st = document.createElement("div"); st.className = "dl-st"; st.setAttribute("aria-live", "polite");
    info.appendChild(st);
    var bDl = document.createElement("button"); bDl.type = "button"; bDl.textContent = dlT("dl");
    var bDel = document.createElement("button"); bDel.type = "button"; bDel.className = "sub"; bDel.textContent = dlT("del");
    var bStop = document.createElement("button"); bStop.type = "button"; bStop.className = "sub"; bStop.textContent = dlT("stop"); bStop.hidden = true;
    row.append(info, bDl, bDel, bStop);
    var bar = document.createElement("progress"); bar.hidden = true;
    var msg = document.createElement("div"); msg.className = "dl-msg"; msg.setAttribute("role", "status");
    host.append(row, bar, msg);
    var lv = opts.level || level;
    async function refresh(){
      if(!("caches" in window)){ st.textContent = dlT("cant"); bDl.disabled = bDel.disabled = true; return; }
      try{
        var L = typeof lv === "function" ? lv() : lv, sz = await sizes(group, L), s = await status(group, L);
        if(!s.total){ st.textContent = dlT("nothing"); bDl.disabled = true; bDel.disabled = true; return; }
        var pct = Math.floor(s.have * 100 / s.total);
        st.textContent = dlT("size", {s: fmt(sz.bytes)}) + "　" + (s.have >= s.total ? "✅ " + dlT("saved") : s.have ? dlT("partial", {n: pct}) : dlT("none"));
        bDl.disabled = s.have >= s.total; bDel.disabled = !s.have;
      }catch(_e){ st.textContent = dlT("cant"); }
    }
    bDl.onclick = async function(){
      if(running){ msg.textContent = dlT("busy"); return; }
      bDl.disabled = true; bStop.hidden = false; bar.hidden = false; msg.textContent = "";
      var L = typeof lv === "function" ? lv() : lv;
      var r = await download(group, L, function(p){
        bar.max = p.total || 1; bar.value = p.done || 0;
        if(p.state === "run") msg.textContent = dlT("prog", {d: p.done, t: p.total});
        else msg.textContent = p.state === "fail" ? dlT("fail", {n: p.fail}) : dlT(p.state);
      });
      bStop.hidden = true; if(r.state !== "run") setTimeout(function(){ bar.hidden = true; }, 1200);
      await refresh();
      try{ host.dispatchEvent(new CustomEvent("aredl-change", {bubbles: true})); }catch(_e){}
    };
    bStop.onclick = stopDl;
    bDel.onclick = async function(){
      if(running) return;
      if(!window.confirm(dlT("confirmDel"))) return;
      bDel.disabled = true; var L = typeof lv === "function" ? lv() : lv; await remove(group, L); msg.textContent = dlT("deleted"); await refresh();
      try{ host.dispatchEvent(new CustomEvent("aredl-change", {bubbles: true})); }catch(_e){}
    };
    host.__refresh = refresh; refresh();
    document.addEventListener("aredl-change", function onc(){ if(!host.isConnected){ document.removeEventListener("aredl-change", onc); return; } refresh(); });   // ほかの行（まとめて／ゲームごと）が 変わったら こちらも 更新
    return {refresh: refresh};
  }
  // ふくめるもの（画像／＋音楽／ぜんぶ）の えらび。えらんだら host の 中の widget を 更新する
  function levelPicker(onChange){
    dlCss();
    var box = document.createElement("div"); box.className = "aredl"; box.setAttribute("role", "group"); box.setAttribute("aria-label", dlT("level"));
    box.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;align-items:center";
    var lab = document.createElement("span"); lab.textContent = dlT("level") + "："; lab.style.cssText = "font-size:13px;opacity:.9"; box.appendChild(lab);
    var bs = [];
    LV.forEach(function(p){
      var b = document.createElement("button"); b.type = "button"; b.textContent = dlT(p[1]); b.dataset.lv = p[0]; b.className = "sub";
      b.setAttribute("aria-pressed", p[0] === level() ? "true" : "false"); if(p[0] === level()) b.style.background = "#3d5afe";
      b.onclick = function(){ ls("are-dl-level", p[0]); bs.forEach(function(x){ var on = x.dataset.lv === p[0]; x.setAttribute("aria-pressed", on ? "true" : "false"); x.style.background = on ? "#3d5afe" : ""; }); if(onChange) onChange(p[0]); };
      bs.push(b); box.appendChild(b);
    });
    return box;
  }
  window.AREOffline = {sizes: sizes, status: status, download: download, remove: remove, stop: stopDl, widget: widget, levelPicker: levelPicker, level: level, fmt: fmt, t: dlT, isRunning: function(){ return running; }, refreshList: function(){ snapP = null; }};

  // ---- 右下の「オフライン準備」パネル：このゲームだけ／ぜんぶ ----
  var panel = null, opening = false;
  async function gameHere(){   // いま開いているページが どのゲームの 置き場所か（precache.json の groups の 前方一致）
    try{ var d = await loadList(), o = ownerOf(d, rel); return o === "common" ? "" : o; }catch(_e){ return ""; }
  }
  async function open(){
    if(panel){ panel.remove(); panel = null; return; }
    if(opening) return; opening = true;
    var hereP = gameHere(); await hereP; opening = false;
    if(panel) return;
    panel = document.createElement("div"); panel.id = "areOffPanel"; dlCss();
    panel.style.cssText = "position:fixed;left:50%;bottom:max(46px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483001;width:min(94vw,420px);max-height:80vh;overflow:auto;background:#10162e;color:#fff;border:1px solid #6b7cff;border-radius:14px;padding:14px;font:14px/1.6 system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.55)";
    var h = document.createElement("div"); h.style.cssText = "font-weight:800;margin-bottom:6px"; h.textContent = dlT("title");
    var p = document.createElement("div"); p.style.cssText = "font-size:12px;opacity:.9;margin-bottom:8px"; p.textContent = dlT("lead");
    panel.append(h, p);
    var hosts = [];
    var pick = levelPicker(function(){ hosts.forEach(function(x){ if(x.__refresh) x.__refresh(); }); });
    panel.appendChild(pick);
    function section(label, group){
      var t = document.createElement("div"); t.style.cssText = "font-weight:700;margin:12px 0 4px"; t.textContent = label;
      var host = document.createElement("div"); panel.append(t, host); hosts.push(host); widget(host, group);
    }
    var here = await hereP, G = window.AREGames, g = here && G && G.byId ? G.byId(here) : null;
    var gname = g && G.t ? G.t(g.name) : String(document.title || here).split("｜")[0].trim();
    if(here) section(dlT("thisGame") + "：" + gname, here);
    section(dlT("all"), "all");
    var link = document.createElement("a"); link.href = ROOT + "download/index.html"; link.textContent = "📥 " + dlT("all") + " →"; link.style.cssText = "display:block;margin-top:10px;color:#9db0ff;font-size:13px"; panel.appendChild(link);
    var b3 = btn(dlT("close"), function(){ stopDl(); if(panel){ panel.remove(); panel = null; } });
    b3.style.background = "#37405f"; panel.appendChild(b3); document.body.appendChild(panel);
  }
  function btn(t, fn){ var b = document.createElement("button"); b.type = "button"; b.textContent = t; b.style.cssText = "display:block;width:100%;margin:10px 0 0;padding:10px;border:0;border-radius:10px;background:#3d5afe;color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer"; b.onclick = fn; return b; }
  function fab(){
    if(!HUB || NEED || document.getElementById("areOffFab") || ls("are-off-hide") === "1" || !("caches" in window)) return;
    var b = document.createElement("button"); b.id = "areOffFab"; b.type = "button"; b.textContent = "📥 オフライン準備";
    b.style.cssText = "position:fixed;left:max(6px,env(safe-area-inset-left));bottom:max(6px,env(safe-area-inset-bottom));z-index:2147483000;padding:6px 12px;border:1px solid #6b7cff;border-radius:999px;background:rgba(16,22,46,.9);color:#fff;font:700 12px system-ui,sans-serif;cursor:pointer";
    b.onclick = open; document.body.appendChild(b);
    // ゲームの ボタン（⚙ 共通せってい・出す・パス など）の上に のらないよう、空いている角へ動かす。4つの角がぜんぶ ふさがっていたら かくす
    // （ふつうの ページでは、スクロールで ずらせる 本文には かまわず、画面に はりついた ボタンだけを よける）
    var CORNERS = [["left", "bottom"], ["right", "bottom"], ["right", "top"], ["left", "top"], ["center", "bottom"]], cur = 0, timer = 0;   // さいごは 下の まんなか（4つの角が ぜんぶ ふさがっているとき）
    function put(c){ b.style.left = b.style.right = b.style.top = b.style.bottom = "auto"; if(c[0] === "center") b.style.left = Math.max(0, (innerWidth - b.offsetWidth) / 2) + "px"; else b.style[c[0]] = "max(6px,env(safe-area-inset-" + c[0] + "))"; b.style[c[1]] = "max(6px,env(safe-area-inset-" + c[1] + "))"; }
    function pinned(e){ for(var n = e; n && n.nodeType === 1; n = n.parentElement){ var p = getComputedStyle(n).position; if(p === "fixed" || p === "sticky") return true; } return false; }
    function hits(){
      var r = b.getBoundingClientRect(), scrolls = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) > innerHeight + 24;
      // 2026-12-30：ゲームの 丸い そうさボタン（.tb）と 移動スティックも よける（よこ向きの スマホで「E」ボタンの 上に のっていた）。丸の ふちは 少しの 重なりなら よい
      var list = document.querySelectorAll('button,a[href],input,select,textarea,summary,[role="button"],#hud,#hudr,.tb,[data-fl-block]');
      for(var i = 0; i < list.length; i++){
        var e = list[i]; if(e === b || (panel && panel.contains(e))) continue;
        var q = e.getBoundingClientRect(), pad = e.classList.contains("tb") ? 8 : 2;
        if(q.width < 4 || q.height < 4 || q.left >= r.right - pad || q.right <= r.left + pad || q.top >= r.bottom - pad || q.bottom <= r.top + pad) continue;
        var cs = getComputedStyle(e);
        if(cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) continue;
        if(cs.pointerEvents === "none" && !/^hud/.test(e.id)) continue;
        if(scrolls && !pinned(e)) continue;
        return true;
      }
      return false;
    }
    function settle(){
      if(!b.isConnected){ clearInterval(timer); return; }
      b.style.display = ""; put(CORNERS[cur]);
      if(!hits()) return;
      for(var k = 1; k < CORNERS.length; k++){ var n = (cur + k) % CORNERS.length; put(CORNERS[n]); if(!hits()){ cur = n; return; } }
      put(CORNERS[cur]); b.style.display = "none";
    }
    setTimeout(settle, 400); timer = setInterval(settle, 1500);
    addEventListener("resize", settle); addEventListener("orientationchange", settle);
  }
  window.areOfflinePanel = open;

  // ---- ⚙ 共通せってい を ぜんぶの ゲームに（まだ 読みこまれていなければ いっしょに 読む）----
  function loadCommon(){
    if(NEED || window.AREsettings || document.getElementById("areCommonJs") || document.querySelector('script[src*="are-common.js"]')) return;
    var s = document.createElement("script"); s.id = "areCommonJs"; s.src = ROOT + "shared/are-common.js"; s.async = true; document.head.appendChild(s);
  }

  // ---- ネットに 1分 つながったら、のこりの 画像を じどうで 保存（音楽は 大きいので ボタンで）----
  // 省データ・モバイル回線・「ネットで じどう保存」オフ のときは しない。見えていない間は 止める。1回 おわれば 次の更新まで しない。
  var curV = "", AUTO_AFTER = 60000, autoStarted = false, onlineMs = 0, lastTick = Date.now();
  function autoOk(){
    var st = window.AREsettings ? window.AREsettings.get() : {}, cn = navigator.connection || {};
    if(st.auto === false || st.saver || cn.saveData || cn.type === "cellular" || /(^|-)2g$/.test(cn.effectiveType || "")) return false;
    return !NEED && !running && navigator.onLine !== false && !document.hidden && "caches" in window;
  }
  async function autoRun(){
    if(autoStarted) return; autoStarted = true;
    try{
      var data = await loadList(); curV = data.v;
      if(ls("are-off-auto") === data.v){ return; }
      var c = await caches.open("are-media"), todo = [];
      for(var i = 0; i < data.image.length; i++){ var u = new URL(data.image[i], ROOT).href; if(!(await c.match(u))) todo.push(u); }
      try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(_e){}
      var done = 0, fail = 0, k = 0, tip = null;
      function note(t){
        if(!tip){ tip = document.createElement("div"); tip.id = "areAutoSave"; tip.setAttribute("role", "status"); tip.style.cssText = "position:fixed;right:max(6px,env(safe-area-inset-right));top:max(34px,env(safe-area-inset-top));z-index:2147483000;pointer-events:none;font:700 11px/1.3 system-ui,sans-serif;padding:3px 9px;border-radius:999px;background:rgba(16,22,46,.85);color:#cfe;border:1px solid #6b7cff"; document.body.appendChild(tip); }
        tip.textContent = t;
      }
      async function worker(){
        while(k < todo.length){
          while(!autoOk()){ if(navigator.onLine === false && !document.hidden){} await new Promise(function(r){ setTimeout(r, 4000); }); if(k >= todo.length) return; }
          var url = todo[k++];
          try{ var res = await fetch(url); if(res && res.status === 200) await c.put(url, res); else fail++; }
          catch(e){ fail++; if(e && e.name === "QuotaExceededError"){ k = todo.length; } }
          done++; if(done % 20 === 0 || done === todo.length) note("📥 " + Math.round(done * 100 / todo.length) + "%");
        }
      }
      if(todo.length){ note("📥 0%"); await Promise.all([worker(), worker()]); }
      if(!fail) ls("are-off-auto", data.v);
      if(tip){ tip.textContent = fail ? "📥 " + fail + "!" : "📥 ✓"; setTimeout(function(){ try{ tip.remove(); }catch(_e){} }, 3500); }
    }catch(_e){}
    autoStarted = !!curV && ls("are-off-auto") === curV;   // おわったら もう 動かさない（しっぱい時は 次の読みこみで やりなおす）
  }
  setInterval(function(){
    var now = Date.now(), dt = now - lastTick; lastTick = now;
    if(autoStarted || dt > 5000) return;
    if(autoOk()) onlineMs += dt; else return;
    if(onlineMs >= AUTO_AFTER) autoRun();
  }, 1000);
  window.__areOffAuto = {state: function(){ return {autoStarted: autoStarted, onlineMs: onlineMs, ok: autoOk()}; }, kick: function(){ onlineMs = AUTO_AFTER; }};

  function init(){ sigUpdate(); if(ONLY_NET) return; fab(); loadCommon(); }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
