"use strict";
// ===== ARE 共通：設定(T023)・エラーの記録(T028)・アプリ化する案内(T033) =====
// すべて この端末の中だけで 動きます（サーバーには何も送りません）。
(function(){
  const KEY = "are_settings", ELOG = "are_errlog";
  const SELF = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;
  const lsGet = (k, d) => { try{ const v = localStorage.getItem(k); return v == null ? d : v; }catch(_e){ return d; } };
  const lsSet = (k, v) => { try{ localStorage.setItem(k, v); }catch(_e){} };
  let cfg = {big:false, calm:false, mute:false, hc:0, saver:false, vib:true, vol:2, brk:1, wake:true, ap:true, auto:true, mlook:false, dfd:0};
  try{ Object.assign(cfg, JSON.parse(lsGet(KEY, "{}"))); }catch(_e){}
  // ★ 音量は 「最大」に 固定（2026-12-07）：保存されていた「しずか／ふつう」も ここで 最大にもどし、 せってい画面には 音量の ボタンを 出さない
  cfg.vol = 2;
  // ★ 「個々の せっていは はじめから オン」：前から つかっている人にも 1回だけ、休けいのおしらせ・画面を つけたまま を オンにする（そのあと 自分で変えた分は そのまま）
  if(!cfg.dv){ cfg.dv = 1; if(!cfg.brk) cfg.brk = 1; cfg.wake = true; if(cfg.mlook == null) cfg.mlook = true; try{ localStorage.setItem(KEY, JSON.stringify(cfg)); }catch(_e){} }
  // ★ マウスを ドラッグしても 勝手に「みまわす」に ならない（2026-12-06）：「マウスで見渡す」は はじめから オフ。まえから つかっている人も 1回だけ オフに もどす（オンに したい人は ⚙ から）
  if((cfg.dv | 0) < 2){ cfg.dv = 2; cfg.mlook = false; try{ localStorage.setItem(KEY, JSON.stringify(cfg)); }catch(_e){} }
  const save = () => lsSet(KEY, JSON.stringify(cfg));
  window.AREsettings = {get: () => Object.assign({}, cfg),
    // ドリームフロンティアの「📅 ひづけ」ボタンから きせつを かえる（0=いまの ひづけ,1=はる,2=なつ,3=あき,4=ふゆ）。 ⚙の せっていと おなじ 設定
    setDfd: (n) => { cfg.dfd = ((n | 0) % 8 + 8) % 8; save(); try{ window.dispatchEvent(new CustomEvent("are-dfdate")); }catch(_e){} },
    text: (k) => t(k)};
  window.addEventListener("storage", (e) => { if(e.key === KEY){ try{ Object.assign(cfg, JSON.parse(e.newValue || "{}")); }catch(_e){} } });

  // ---- ことば（ja / en / zh / ko。がめんの ことばと おなじ localStorage "are_lang"）----
  const LANG = () => { const l = lsGet("are_lang", "ja"); return /^(ja|en|zh|ko)$/.test(l) ? l : "ja"; };
  const TX = {
    title: {ja: "⚙ 共通せってい", en: "⚙ Settings", zh: "⚙ 通用设置", ko: "⚙ 공통 설정"},
    on: {ja: "オン", en: "On", zh: "开", ko: "켜짐"}, off: {ja: "オフ", en: "Off", zh: "关", ko: "꺼짐"},
    big: {ja: "文字を大きく", en: "Larger text", zh: "放大文字", ko: "글자 크게"},
    calm: {ja: "動きを へらす", en: "Reduce motion", zh: "减少动效", ko: "움직임 줄이기"},
    mute: {ja: "音を 消す", en: "Mute sound", zh: "静音", ko: "소리 끄기"},
    hc: {ja: "色の見やすさ", en: "Color contrast", zh: "色彩对比", ko: "색 대비"},
    hcv: {ja: ["ふつう", "くっきり", "とてもくっきり"], en: ["Normal", "Strong", "Stronger"], zh: ["普通", "清晰", "非常清晰"], ko: ["보통", "선명", "아주 선명"]},
    saver: {ja: "省エネ・省データ", en: "Battery / data saver", zh: "省电·省流量", ko: "절전·데이터 절약"},
    vib: {ja: "ふるえ", en: "Vibration", zh: "震动", ko: "진동"},
    vol: {ja: "音の大きさ", en: "Volume", zh: "音量", ko: "음량"},
    volv: {ja: ["しずか", "ふつう", "最大"], en: ["Quiet", "Normal", "Max"], zh: ["安静", "普通", "最大"], ko: ["조용히", "보통", "최대"]},
    brk: {ja: "休けいの おしらせ", en: "Break reminder", zh: "休息提醒", ko: "휴식 알림"},
    brkv: {ja: ["なし", "30分ごと", "60分ごと"], en: ["Off", "Every 30 min", "Every 60 min"], zh: ["关闭", "每30分钟", "每60分钟"], ko: ["끔", "30분마다", "60분마다"]},
    brkMsg: {ja: "☕ 30分あそんだよ。ひとやすみ しよう！（目と手を休めてね）", en: "☕ Time for a short break! Rest your eyes and hands.", zh: "☕ 玩了一会儿啦，休息一下吧！（让眼睛和手歇歇）", ko: "☕ 잠깐 쉬어요! 눈과 손을 쉬게 해주세요."},
    mlook: {ja: "マウスで見渡す", en: "Look around with mouse", zh: "用鼠标环视", ko: "마우스로 둘러보기"},
    dfd: {ja: "📅 ひづけ（きせつ）", en: "📅 Date (season)", zh: "📅 日期（季节）", ko: "📅 날짜(계절)"},
    dfdv: {ja: ["いまの ひづけ", "はる", "なつ", "あき", "ふゆ（クリスマス）", "お正月", "ふゆ（1月）", "年末"], en: ["Today's date", "Spring", "Summer", "Autumn", "Winter (Christmas)", "New Year", "Winter (January)", "Year-end"], zh: ["今天的日期", "春", "夏", "秋", "冬（圣诞）", "新年", "冬（1月）", "年末"], ko: ["오늘 날짜", "봄", "여름", "가을", "겨울(크리스마스)", "새해", "겨울(1월)", "연말"]},
    dfdS: {ja: "のりものの えんしゅつが きせつで かわるよ（つぎに のるときから）", en: "Ride shows change with the season (from your next ride).", zh: "游乐设施的演出随季节变化（下次乘坐起生效）", ko: "탈것 연출이 계절마다 바뀌어요(다음 탑승부터)."},
    wake: {ja: "画面を つけたまま", en: "Keep screen on", zh: "保持亮屏", ko: "화면 켜두기"},
    auto: {ja: "ネットで じどう保存", en: "Auto-save when online", zh: "联网时自动保存", ko: "온라인 시 자동 저장"},
    ap: {ja: "ほかの画面で 音を とめる", en: "Pause sound when hidden", zh: "切到后台时静音", ko: "다른 화면일 때 소리 멈춤"},
    fs: {ja: "⛶ 全画面", en: "⛶ Fullscreen", zh: "⛶ 全屏", ko: "⛶ 전체화면"},
    play: {ja: "きょうの あそび時間", en: "Play time today", zh: "今天的游戏时间", ko: "오늘 플레이 시간"}, min: {ja: "分", en: " min", zh: "分钟", ko: "분"},
    off1: {ja: "オフライン準備", en: "Offline ready", zh: "离线准备", ko: "오프라인 준비"},
    off2: {ja: "いま 準備する", en: "Prepare now", zh: "现在准备", ko: "지금 준비"},
    off3: {ja: "（1分 ネットに つなげば、あとは オフラインで あそべます）", en: "(Stay online for a minute and the rest works offline.)", zh: "（联网1分钟后，其余可离线游玩）", ko: "(1분만 인터넷에 연결하면 나머지는 오프라인으로 즐길 수 있어요)"},
    inst: {ja: "アプリ化する", en: "Install as an app", zh: "安装为应用", ko: "앱으로 설치"},
    instB: {ja: "ホームに 追加する", en: "Add to home screen", zh: "添加到主屏幕", ko: "홈 화면에 추가"},
    instI: {ja: "Safariの「共有」→「ホーム画面に追加」で 入れられます。", en: "In Safari: Share → Add to Home Screen.", zh: "在 Safari 中：分享 → 添加到主屏幕。", ko: "Safari: 공유 → 홈 화면에 추가."},
    instA: {ja: "ブラウザのメニューの「インストール」または「ホーム画面に追加」で 入れられます。", en: "Use the browser menu: Install / Add to Home screen.", zh: "使用浏览器菜单：安装 / 添加到主屏幕。", ko: "브라우저 메뉴의 설치 / 홈 화면에 추가를 사용하세요."},
    sv: {ja: "セーブの お引っこし", en: "Move your save", zh: "转移存档", ko: "세이브 옮기기"},
    svS: {ja: "べつの 端末へ うつすときに つかいます。", en: "Use this to move to another device.", zh: "换设备时使用。", ko: "다른 기기로 옮길 때 사용합니다."},
    exp: {ja: "📤 書き出す", en: "📤 Export", zh: "📤 导出", ko: "📤 내보내기"}, imp: {ja: "📥 読み込む", en: "📥 Import", zh: "📥 导入", ko: "📥 불러오기"},
    expOk: {ja: "ファイルを 保存しました。", en: "Saved a file.", zh: "已保存文件。", ko: "파일을 저장했어요."}, expNo: {ja: "書き出せる セーブが ありません。", en: "No save to export.", zh: "没有可导出的存档。", ko: "내보낼 세이브가 없어요."},
    trouble: {ja: "うまく動かないとき", en: "If something is wrong", zh: "遇到问题时", ko: "문제가 생기면"},
    howto: {ja: "あそびかた", en: "How to play", zh: "玩法", ko: "플레이 방법"}, faq: {ja: "よくある質問", en: "FAQ", zh: "常见问题", ko: "자주 묻는 질문"}, ver: {ja: "版 ", en: "ver. ", zh: "版本 ", ko: "버전 "},
    errN: {ja: "エラーの記録：", en: "Error log: ", zh: "错误记录：", ko: "오류 기록: "}, errU: {ja: "件（この端末の中だけ）", en: " (stored on this device only)", zh: "条（仅保存在本设备）", ko: "건 (이 기기에만 저장)"},
    copy: {ja: "記録を コピー", en: "Copy log", zh: "复制记录", ko: "기록 복사"}, copied: {ja: "コピーしました", en: "Copied", zh: "已复制", ko: "복사됨"}, nocopy: {ja: "コピーできません", en: "Cannot copy", zh: "无法复制", ko: "복사할 수 없음"},
    issue: {ja: "GitHubで 報告", en: "Report on GitHub", zh: "在 GitHub 反馈", ko: "GitHub로 신고"}, clr: {ja: "記録を 消す", en: "Clear log", zh: "清除记录", ko: "기록 지우기"}, x: {ja: "とじる", en: "Close", zh: "关闭", ko: "닫기"}
  };
  const t = (k) => (TX[k] && (TX[k][LANG()] || TX[k].ja)) || k;

  // ---- 設定を 反映 ----
  const css = document.createElement("style");
  css.textContent =
    "body.are-calm *,body.are-calm *::before,body.are-calm *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}" +
    "body.are-big #msg,body.are-big #dlgText,body.are-big .dialog,body.are-big .card,body.are-big .meta,body.are-big #log,body.are-big .log,body.are-big .modal p{font-size:larger!important}" +
    "body.are-hc1{filter:contrast(1.25) saturate(1.1)}body.are-hc2{filter:contrast(1.35) saturate(1.5) brightness(1.05)}" +
    "#areGear{position:fixed;left:6px;bottom:6px;z-index:2147483000;width:34px;height:34px;min-width:0;min-height:0;border-radius:50%;border:1px solid #8fb4ff;background:rgba(10,18,60,.75);color:#fff;font-size:18px;line-height:1;padding:0;opacity:.55}" +
    "#areGear:hover,#areGear:focus{opacity:1}" +
    "#arePanel{box-sizing:border-box;max-height:calc(100vh - 62px);max-height:calc(100dvh - 62px);overflow:auto;position:fixed;left:6px;bottom:46px;z-index:2147483001;width:min(300px,calc(100vw - 20px));background:#0b1230;color:#eef1ff;border:1px solid #8fb4ff;border-radius:12px;padding:12px;font:14px/1.6 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#arePanel h3{margin:0 0 6px;font-size:15px;color:#ffd86b}#arePanel button{font:inherit;color:#fff;background:#1a2fa8;border:1px solid #8fb4ff;border-radius:8px;padding:4px 10px;margin:2px 4px 2px 0}" +
    "#arePanel .off{background:#2a3050}#arePanel small{opacity:.75;display:block}";
  document.head.appendChild(css);
  function apply(){
    const b = document.body; if(!b) return;
    b.classList.toggle("are-big", !!cfg.big); b.classList.toggle("are-calm", !!cfg.calm || !!cfg.saver);
    b.classList.remove("are-hc1", "are-hc2"); if(cfg.hc) b.classList.add("are-hc" + cfg.hc);
    document.querySelectorAll("img:not([loading])").forEach((i) => { i.loading = "lazy"; });
    try{ new Set([...document.querySelectorAll("audio,video"), ...live]).forEach(setMute); }catch(_e){}   // 画面に 置いていない 曲（new Audio）も いっしょに
    try{ if(typeof bnodes !== "undefined") bnodes.forEach((g) => { g.gain.value = outK(); }); }catch(_e){}   // プログラムで 鳴らす 効果音
    if(cfg.mute){ try{ window.AREVoice && AREVoice.stop(); }catch(_e){} }
  }
  // 音を消す：あとから鳴らす音にも 効くように
  //  2027-01-01：①プログラムで 鳴らす 効果音が 消えなかった ②遊びながら 消しても 曲が 鳴りつづけた ③消した まま 始めて 戻すと 曲だけ 消えた まま、を 直した。
  //  自分で 消した ものには しるし（__areMuted）を つけて、戻すときは それだけ 戻す（ゲームが じぶんで 消している 音は そのまま）
  const live = new Set();   // いま 鳴っている 曲（画面に 置いていない ものも 切りかえられるように）
  function setMute(m){
    try{
      if(cfg.mute){ if(!m.muted){ m.muted = true; m.__areMuted = 1; } }
      else if(m.__areMuted){ m.muted = false; m.__areMuted = 0; }
    }catch(_e){}
  }
  try{
    const op = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function(){ setMute(this); try{ live.add(this); if(!this.__areW){ this.__areW = 1; this.addEventListener("pause", () => { if(this.paused) live.delete(this); }); } }catch(_e){} try{ if(!this.__areB && typeof mediaHook === "function") mediaHook(this); }catch(_e){} return op.apply(this, arguments); };
  }catch(_e){}

  // 音量の 上限（「最大」は 1.0 まで。 さらに 下の 「音の ブースト」で 大きく する）
  try{
    const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "volume");
    if(d && d.set) Object.defineProperty(HTMLMediaElement.prototype, "volume", {get: d.get, set(v){ d.set.call(this, Math.min(Number(v) || 0, [.5, .8, 1][cfg.vol == null ? 2 : cfg.vol] || 1)); }, configurable:true});
  }catch(_e){}
  // ふるえ（バイブ）：ゲームから AREvib(ms) で よぶ。⚙でオフにできる
  window.AREvib = (ms) => { try{ if(cfg.vib && !cfg.saver && navigator.vibrate) navigator.vibrate(ms || 30); }catch(_e){} };
  // ---- 読み込み時間の きろく ----
  window.addEventListener("load", () => { setTimeout(() => { try{ const n = performance.getEntriesByType("navigation")[0]; if(n) lsSet("are_perf", JSON.stringify({p:location.pathname, ms:Math.round(n.loadEventEnd), t:new Date().toISOString().slice(0, 16)})); }catch(_e){} }, 0); });
  // ---- エラーの記録（この端末だけ・1日20件まで）----
  function today(){ return new Date().toISOString().slice(0, 10); }
  function logErr(msg, where){
    try{
      let L = JSON.parse(lsGet(ELOG, "[]")); if(!Array.isArray(L)) L = [];
      const d = today(), n = L.filter((x) => x.d === d).length; if(n >= 20) return;
      const m = String(msg || "").slice(0, 300), w = String(where || "").slice(0, 160);
      if(L.some((x) => x.m === m && x.w === w && x.d === d)) return;
      L.push({d, t:new Date().toISOString(), m, w, u:location.pathname}); lsSet(ELOG, JSON.stringify(L.slice(-50)));
    }catch(_e){}
  }
  window.addEventListener("error", (e) => logErr(e.message, (e.filename || "").split("/").slice(-2).join("/") + ":" + e.lineno));
  window.addEventListener("unhandledrejection", (e) => logErr("promise: " + (e.reason && e.reason.message || e.reason), ""));
  const errText = () => { let L = []; try{ L = JSON.parse(lsGet(ELOG, "[]")); }catch(_e){} return "ARE エラー記録\n端末: " + navigator.userAgent + "\n画面: " + innerWidth + "x" + innerHeight + "\n" + L.map((x) => x.t + " " + x.u + " " + x.m + " (" + x.w + ")").join("\n"); };

  // ---- アプリ化する ----
  let dip = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); dip = e; });


  // ---- セーブの 書き出し / 読み込み（ファイル）----
  function savePrefix(){
    const p = location.pathname;
    if(/\/game2\/quest3\//.test(p)) return ["areq3_"]; if(/\/game2\/quest2\//.test(p)) return ["areq2_"]; if(/\/game4\/starweaver\//.test(p)) return ["game6-"]; if(/\/game4\/card\//.test(p)) return ["areq4_"]; if(/\/game\/game\/|^\/game\/(index\.html)?$/.test(p)) return ["tq_save_", "tq_settings"];
    return [];
  }
  function exportSave(){
    const pre = savePrefix(), items = {};
    try{ for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(pre.some((x) => k.indexOf(x) === 0)) items[k] = localStorage.getItem(k); } }catch(_e){}
    if(!Object.keys(items).length) return false;
    const blob = new Blob([JSON.stringify({app:"ARE-save", ver:1, at:new Date().toISOString(), path:location.pathname, items})], {type:"application/json"});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ARE-save-" + (location.pathname.split("/").filter(Boolean).slice(-2, -1)[0] || "game") + ".json";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
  }
  function importSave(file, done){
    const pre = savePrefix(), r = new FileReader();
    r.onload = () => {
      try{
        const d = JSON.parse(String(r.result));
        if(!d || d.app !== "ARE-save" || !d.items || typeof d.items !== "object") return done("ARE のセーブファイルでは ありません。");
        const keys = Object.keys(d.items).filter((k) => pre.some((x) => k.indexOf(x) === 0) && typeof d.items[k] === "string");
        if(!keys.length) return done("このゲームの セーブが 入っていません。");
        for(const k of keys){ JSON.parse(d.items[k]); }   // こわれた データを はじく
        if(!confirm("いまの セーブを " + keys.length + "件 上書きします。よろしいですか？")) return done("やめました。");
        keys.forEach((k) => localStorage.setItem(k, d.items[k]));
        done("読み込みました。ページを 更新します…"); setTimeout(() => location.reload(), 800);
      }catch(_e){ done("読み込めませんでした（ファイルが こわれています）。"); }
    };
    r.onerror = () => done("ファイルを 読めませんでした。"); r.readAsText(file);
  }

  // 「あそびかた」「よくある質問」「版」の行き先。game サイト（arechat.github.io/game/…）は、リポジトリ名も game なので
  // 下の置きかえでは「/」になって 404 になる。game サイトでは ARE のページ(guide.html・faq.html・version.json)を使う。
  const base = () => {
    try{ if(/(^|\.)github\.io$/.test(location.hostname) && /^\/game\//.test(location.pathname)) return "https://arechat.github.io/ARE/"; }catch(_e){}
    return location.pathname.replace(/\/(game\d*|dream-frontier|download)\/.*$/, "/");
  };
  let VER = ""; try{ fetch(base() + "version.json", {cache:"no-cache"}).then((r) => r.ok ? r.json() : null).then((v) => { if(v) VER = v.version; }).catch(() => {}); }catch(_e){}
  // ---- きょうの あそび時間（この端末の中だけ・見えている あいだだけ かぞえる）----
  const PKEY = "are_playmin";
  function playMin(){ try{ const o = JSON.parse(lsGet(PKEY, "{}")); return Math.floor((o.d === today() ? o.s : 0) / 60); }catch(_e){ return 0; } }
  let acc = 0;
  setInterval(() => {
    if(document.hidden) return;
    acc += 5; try{ let o = JSON.parse(lsGet(PKEY, "{}")); if(!o || o.d !== today()) o = {d: today(), s: 0}; o.s += 5; lsSet(PKEY, JSON.stringify(o)); }catch(_e){}
    if(cfg.brk && acc >= cfg.brk * 30 * 60){ acc = 0; toast(t("brkMsg")); }
  }, 5000);
  function brkReset(){ acc = 0; }
  function toast(msg){
    try{
      const d = document.createElement("div"); d.setAttribute("role", "status"); d.textContent = msg;
      d.style.cssText = "position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:2147483002;max-width:min(92vw,420px);background:#143a2a;color:#eafff3;border:1px solid #6fe0a4;border-radius:12px;padding:10px 14px;font:700 14px/1.5 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.5);text-align:center";
      document.body.appendChild(d); setTimeout(() => { try{ d.remove(); }catch(_e){} }, 6000);
    }catch(_e){}
  }
  // ---- 画面を つけたまま（Wake Lock。対応していない ブラウザでは 何も しない）----
  let wl = null;
  async function wakeSync(){
    try{
      if(cfg.wake && !document.hidden && navigator.wakeLock && !wl){ wl = await navigator.wakeLock.request("screen"); wl.addEventListener("release", () => { wl = null; }); }
      else if(!cfg.wake && wl){ await wl.release(); wl = null; }
    }catch(_e){ wl = null; }
  }
  // ---- 音を 大きく（最大音量）：AudioContext の 出口に ゲイン＋リミッターを はさみ、 <audio> も おなじ 道に とおす ----
  //  「音の大きさ：最大」のとき BOOST ばい（ひずまないよう リミッターつき）。 iPhone／iPad は 本体の ボリュームに まかせる。
  const BOOST = [1, 1.25, 2.4];
  const boostK = () => BOOST[cfg.vol == null ? 2 : cfg.vol] || 1;
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const bnodes = [];
  const outK = () => cfg.mute ? 0 : (IOS ? 1 : boostK());   // 出口の 大きさ（「音を消す」は 0）
  function boostCtx(c){
    try{
      const gain = c.createGain(); gain.gain.value = outK();
      if(IOS) gain.connect(c.destination);   // iPhone／iPad は 大きくせず そのまま 通す（「音を消す」の ためだけに はさむ）
      else{
        const comp = c.createDynamicsCompressor();
        comp.threshold.value = -4; comp.knee.value = 3; comp.ratio.value = 20; comp.attack.value = .002; comp.release.value = .09;
        gain.connect(comp); comp.connect(c.destination);
      }
      Object.defineProperty(c, "destination", {get(){ return gain; }, configurable: true});
      c.__areGain = gain; bnodes.push(gain);
    }catch(_e){}
  }
  let mctx = null;
  // BGM（ゲームの 曲・ドライブの 曲）だけは、もとの ファイルが ちいさい（へいきん -22dB くらい）ので、さらに おおきく する（2026-12-11）。
  //  ぜんぶで 4ばい（+12dB）に なるように 上乗せして、コンプレッサーで 音われを ふせぐ。 iPhone／iPad でも BGM だけは おおきく する
  //  目印（data-df-bgm／data-are-bgm）の ある 曲に くわえて、ほかの ゲームの BGM も（ループする／45びょうより ながい 音声で、ボタン（controls）の ない <audio>）
  const isBgmEl = (el) => { try{ if(el.hasAttribute && (el.hasAttribute("data-df-bgm") || el.hasAttribute("data-are-bgm"))) return true; return el.tagName === "AUDIO" && !el.controls && (el.loop || el.duration > 45); }catch(_e){ return false; } };
  function mediaHook(el){
    const bgm = isBgmEl(el);
    if(el.__areB || (!bgm && (IOS || cfg.vol === 0))) return;
    try{
      const u = new URL(el.currentSrc || el.src || "", location.href); if(u.origin !== location.origin && u.protocol !== "blob:" && u.protocol !== "data:") return;
      const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
      if(!mctx) mctx = new AC();
      if(mctx.state !== "running"){ try{ mctx.resume(); }catch(_e){} if(mctx.state !== "running") return; }   // まだ 動いて いない あいだは ふつうの 道（あとで 動いたら つぎから）
      const src = mctx.createMediaElementSource(el);
      if(bgm){
        const x = mctx.createGain(); x.gain.value = 4 / (IOS ? 1 : (boostK() || 1));
        const k = mctx.createDynamicsCompressor(); k.threshold.value = -10; k.knee.value = 6; k.ratio.value = 8; k.attack.value = .003; k.release.value = .2;
        src.connect(x); x.connect(k); k.connect(mctx.destination);
      }else src.connect(mctx.destination);
      el.__areB = 1;
    }catch(_e){ el.__areB = 1; }
  }
  // ---- ほかの 画面に いる あいだは 音を とめる（AudioContext と メディア）----
  const ctxs = [];
  try{
    ["AudioContext", "webkitAudioContext"].forEach((nm) => {
      const C = window[nm]; if(!C || C.__are) return;
      const W = function(...a){ const c = new C(...a); ctxs.push(c); boostCtx(c); return c; };
      W.prototype = C.prototype; W.__are = 1; try{ Object.setPrototypeOf(W, C); }catch(_e){} window[nm] = W;
    });
  }catch(_e){}
  const held = [];
  document.addEventListener("visibilitychange", () => {
    if(cfg.ap){
      if(document.hidden){ ctxs.forEach((c) => { try{ if(c.state === "running"){ c.suspend(); held.push(c); } }catch(_e){} }); try{ document.querySelectorAll("audio,video").forEach((m) => { if(!m.paused){ m.pause(); m.__areHeld = 1; } }); }catch(_e){} }
      else{ while(held.length){ try{ held.pop().resume(); }catch(_e){} } try{ document.querySelectorAll("audio,video").forEach((m) => { if(m.__areHeld){ m.__areHeld = 0; m.play().catch(() => {}); } }); }catch(_e){} }
    }
    wakeSync();
  });
  // ---- 全画面 ----
  function fullscreen(){
    try{
      const el = document.documentElement, fe = document.fullscreenElement || document.webkitFullscreenElement;
      if(fe){ (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
      else{ const f = el.requestFullscreen || el.webkitRequestFullscreen; if(f){ const r = f.call(el); if(r && r.catch) r.catch(() => {}); } }
    }catch(_e){}
  }
  // ---- オフライン準備度（保存ずみの 画像・音の わりあい）----
  let offState = {pct: null};
  async function offCheck(){
    try{
      if(!("caches" in window)) return;
      const root = new URL("../", SELF).href;
      const r = await fetch(root + "precache.json", {cache: "no-cache"}); if(!r.ok) return; const d = await r.json();
      const c = await caches.open("are-media"), all = (d.image || []).concat(d.audio || []); if(!all.length) return;
      let have = 0, k = 0; const sample = all.length > 400 ? all.filter((_x, i) => i % Math.ceil(all.length / 400) === 0) : all;   // 多いときは 間引いて しらべる（はやく）
      await Promise.all([0, 1, 2, 3].map(async () => { while(k < sample.length){ const u = new URL(sample[k++], root).href; if(await c.match(u)) have++; } }));
      offState = {pct: Math.round(have * 100 / sample.length)};
    }catch(_e){}
  }
  window.addEventListener("load", () => { setTimeout(offCheck, 3000); setTimeout(wakeSync, 500); });

  // ---- 画面 ----
  function build(){
    if(!document.body || document.getElementById("areGear")) return;
    const g = document.createElement("button"); g.id = "areGear"; g.type = "button"; g.setAttribute("aria-label", "共通せってい"); g.textContent = "⚙"; document.body.appendChild(g);
    let p = null;
    const close = () => { if(p){ p.remove(); p = null; } };
    const paint = () => {
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
      let n = 0; try{ n = JSON.parse(lsGet(ELOG, "[]")).length; }catch(_e){}
      const tg = (k, v) => '<button type="button" data-k="' + k + '" class="' + (v ? "" : "off") + '">' + t(k) + "：" + (v ? t("on") : t("off")) + "</button>";
      const mn = playMin(), oc = offState;
      let nav = "";   // アトラクションに のっている あいだは「ホームへ／チャットへ」を ここに しまう（うっかり おさない ため）
      try{
        const dk = document.getElementById("areDock"); if(document.body.classList.contains("riding") || (dk && getComputedStyle(dk).display === "none")){
          ["areDockHome", "areDockChat"].forEach(id => { const a = document.getElementById(id); if(a && !a.hidden) nav += '<a href="' + a.getAttribute("href") + '" data-nav="' + id + '" style="display:inline-block;color:#fff;background:#1a2fa8;border:1px solid #8fb4ff;border-radius:8px;padding:4px 10px;margin:2px 4px 6px 0;text-decoration:none">' + a.innerHTML + "</a>"; });
        }
      }catch(_e){}
      p.innerHTML = "<h3>" + t("title") + "</h3>" + (nav ? "<div>" + nav + "</div>" : "") +
        tg("big", cfg.big) + tg("calm", cfg.calm) + tg("mute", cfg.mute) +
        '<button type="button" data-k="hc">' + t("hc") + "：" + t("hcv")[cfg.hc || 0] + "</button>" +
        tg("saver", cfg.saver) + tg("vib", cfg.vib) +
        '<button type="button" data-k="brk">' + t("brk") + "：" + t("brkv")[cfg.brk || 0] + "</button>" +
        (/dream-frontier/.test(location.pathname) ? '<button type="button" data-k="dfd">' + t("dfd") + "：" + t("dfdv")[cfg.dfd || 0] + "</button><small>" + t("dfdS") + "</small>" : "") +
        tg("wake", cfg.wake) + tg("mlook", cfg.mlook !== false) + tg("ap", cfg.ap) + tg("auto", cfg.auto) +
        '<button type="button" data-k="fs">' + t("fs") + "</button>" +
        "<small>" + t("play") + "：" + mn + t("min") + "</small>" +
        "<hr style='border-color:#334'><div><b>" + t("off1") + "：" + (oc.pct == null ? "…" : oc.pct + "%") + "</b>" + (oc.pct != null && oc.pct < 100 ? ' <button type="button" data-k="offgo">' + t("off2") + "</button>" : "") + "<small>" + t("off3") + "</small></div>" +
        "<hr style='border-color:#334'><div><b>" + t("inst") + "</b>" + (dip ? '<br><button type="button" data-k="inst">' + t("instB") + "</button>" : "<small>" + (ios ? t("instI") : t("instA")) + "</small>") + "</div>" +
        (savePrefix().length ? "<hr style='border-color:#334'><div><b>" + t("sv") + "</b><small>" + t("svS") + "</small><button type=\"button\" data-k=\"exp\">" + t("exp") + "</button><button type=\"button\" data-k=\"imp\">" + t("imp") + "</button><small id=\"areSaveMsg\"></small></div>" : "") + "<hr style='border-color:#334'><div><b>" + t("trouble") + "</b><small><a href=\"" + base() + "guide.html\" style=\"color:#9fd0ff\" target=\"_blank\" rel=\"noopener\">" + t("howto") + "</a>　<a href=\"" + base() + "faq.html\" style=\"color:#9fd0ff\" target=\"_blank\" rel=\"noopener\">" + t("faq") + "</a>　" + (VER ? t("ver") + VER : "") + "</small><small>" + t("errN") + n + t("errU") + "</small>" +
        '<button type="button" data-k="copy">' + t("copy") + '</button><button type="button" data-k="issue">' + t("issue") + '</button><button type="button" data-k="clr" class="off">' + t("clr") + "</button></div>" +
        '<div style="text-align:right"><button type="button" data-k="x" class="off">' + t("x") + "</button></div>";
    };
    g.addEventListener("click", () => { if(p){ close(); return; } p = document.createElement("div"); p.id = "arePanel"; document.body.appendChild(p); offCheck().then(() => { if(p) paint(); }); paint(); });
    document.addEventListener("click", (e) => {
      const k = e.target && e.target.dataset && e.target.dataset.k; if(!k || !p || !p.contains(e.target)) return;
      if(k === "mlook"){ cfg.mlook = cfg.mlook === false; save(); apply(); paint(); if(cfg.mlook === false){ try{ if(document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); }catch(_e){} } }
      else if(k === "big" || k === "calm" || k === "mute" || k === "saver" || k === "vib" || k === "wake" || k === "ap" || k === "auto"){ cfg[k] = !cfg[k]; save(); apply(); paint(); if(k === "wake") wakeSync(); }
      else if(k === "dfd"){ cfg.dfd = ((cfg.dfd || 0) + 1) % 8; save(); paint(); try{ window.dispatchEvent(new CustomEvent("are-dfdate")); }catch(_e){} }
      else if(k === "brk"){ cfg.brk = ((cfg.brk || 0) + 1) % 3; save(); brkReset(); paint(); }
      else if(k === "fs"){ fullscreen(); }
      else if(k === "offgo"){ if(window.areOfflinePanel) window.areOfflinePanel(); }
      else if(k === "hc"){ cfg.hc = ((cfg.hc || 0) + 1) % 3; save(); apply(); paint(); }
      else if(k === "x") close();
      else if(k === "inst" && dip){ dip.prompt(); dip = null; paint(); }
      else if(k === "copy"){ const log = errText(); (navigator.clipboard ? navigator.clipboard.writeText(log) : Promise.reject()).then(() => { e.target.textContent = t("copied"); }).catch(() => { e.target.textContent = t("nocopy"); }); }
      else if(k === "issue"){ const t = errText().slice(0, 1500); const a = document.createElement("a"); a.href = "https://github.com/arechat/ARE/issues/new?title=" + encodeURIComponent("不具合の報告 " + location.pathname) + "&body=" + encodeURIComponent(t); a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); }
      else if(k === "exp"){ const m = document.getElementById("areSaveMsg"); if(m) m.textContent = exportSave() ? t("expOk") : t("expNo"); }
      else if(k === "imp"){ const f = document.createElement("input"); f.type = "file"; f.accept = "application/json,.json"; f.onchange = () => { if(f.files[0]) importSave(f.files[0], (t) => { const m = document.getElementById("areSaveMsg"); if(m) m.textContent = t; }); }; f.click(); }
      else if(k === "clr"){ lsSet(ELOG, "[]"); paint(); }
    });
    apply();
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
  setTimeout(apply, 1500);
})();
