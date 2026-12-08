/* ARE GAMES「🏆 今日のチャレンジ」― 毎日かわる 暗算10問（みんな同じ問題）。ニックネームだけの ランキング。
 *  ・種は 日づけ（日本時間）。問題は 端末の中で つくる（通信が なくても あそべる）。ランキングは GAS（gas/daily-extra.gs）。
 *  ・1日1回・1台につき1回だけ のせられる。ニックネームは この端末に だけ 覚える。名前・連絡先は 送らない。
 *  ・点数 ＝ かかった時間 ＋ まちがい1回につき3秒。小さいほど 上位。
 *  ・GAS の URL は are-pwa.js が 読んでいる pwa-config.json（空のあいだは「ランキングは 準備中」。あそぶことは できる）
 *  ・どこからでも window.AREDaily.open() でひらける。ハブの #dailyBtn に 自動で つなぐ。
 *  ・おわったとき document に "are:daily-done" を 送る（れんぞく記録などが 聞ける）。シェアは window.AREShare があれば ボタンを出す。
 */
(function(){
  "use strict";
  if(window.AREDaily) return;
  var N = 10, MISS_MS = 3000;
  function lang(){ try{ var l = localStorage.getItem("are_lang"); if(/^(ja|en|zh|ko)$/.test(l)) return l; }catch(_e){} return "ja"; }
  var TX = {
    btn: {ja: "🏆 今日のチャレンジ", en: "🏆 Daily challenge", zh: "🏆 每日挑战", ko: "🏆 오늘의 챌린지"},
    title: {ja: "🏆 今日のチャレンジ", en: "🏆 Daily challenge", zh: "🏆 每日挑战", ko: "🏆 오늘의 챌린지"},
    sub: {ja: "暗算 {0} 問・みんな同じ問題。はやく 正確に！", en: "{0} mental-math questions, the same for everyone. Be fast and accurate!", zh: "{0} 道心算题，所有人题目相同。又快又准！", ko: "암산 {0}문제, 모두 같은 문제예요. 빠르고 정확하게!"},
    rule: {ja: "点数 ＝ かかった時間（秒）＋ まちがい1回につき3秒。小さいほど 上位です。1日1回だけ ランキングに のります。", en: "Score = time (sec) + 3 sec per mistake. Lower is better. You can enter the ranking once a day.", zh: "得分 = 用时（秒）+ 每错一次加 3 秒，越小越靠前。每天只能上榜一次。", ko: "점수 = 걸린 시간(초) + 틀릴 때마다 3초. 작을수록 높은 순위. 하루 한 번만 랭킹에 오를 수 있어요."},
    nick: {ja: "ニックネーム（1〜12文字・本名は書かないでね）", en: "Nickname (1-12 chars, no real name please)", zh: "昵称（1–12 个字，请勿填写真名）", ko: "닉네임 (1~12자, 실명은 쓰지 마세요)"},
    start: {ja: "スタート", en: "Start", zh: "开始", ko: "시작"},
    close: {ja: "閉じる", en: "Close", zh: "关闭", ko: "닫기"},
    q: {ja: "もんだい {0} / {1}", en: "Question {0} / {1}", zh: "第 {0} / {1} 题", ko: "문제 {0} / {1}"},
    miss: {ja: "まちがい", en: "Mistakes", zh: "错误", ko: "오답"},
    wrong: {ja: "ちがうよ！ もういちど", en: "Not quite! Try again", zh: "不对！再试一次", ko: "아니에요! 다시"},
    result: {ja: "けっか", en: "Result", zh: "结果", ko: "결과"},
    time: {ja: "かかった時間", en: "Time", zh: "用时", ko: "걸린 시간"},
    score: {ja: "点数", en: "Score", zh: "得分", ko: "점수"},
    rank: {ja: "いまの順位", en: "Rank now", zh: "当前排名", ko: "현재 순위"},
    total: {ja: "きょうの参加：{0} 人", en: "Players today: {0}", zh: "今日参与：{0} 人", ko: "오늘 참가: {0}명"},
    rankOf: {ja: "{0} 位 / {1} 人", en: "#{0} of {1}", zh: "第 {0} 名 / 共 {1} 人", ko: "{0}위 / {1}명"},
    board: {ja: "📋 きょうのランキング", en: "📋 Today's ranking", zh: "📋 今日排行榜", ko: "📋 오늘의 랭킹"},
    none: {ja: "まだ だれも のっていません。いちばん乗りを めざそう！", en: "Nobody yet. Be the first!", zh: "还没有人上榜，来当第一吧！", ko: "아직 아무도 없어요. 첫 번째가 되어 보세요!"},
    offline: {ja: "ランキングは 準備中（または つながりません）。あそぶことは できます。", en: "Ranking is not available now (being prepared or offline). You can still play.", zh: "排行榜暂不可用（准备中或无法连接），仍可游玩。", ko: "랭킹은 지금 사용할 수 없어요(준비 중 또는 연결 안 됨). 플레이는 가능해요."},
    done: {ja: "きょうは もう あそびました。また あした！", en: "You have played today. See you tomorrow!", zh: "今天已经玩过了，明天再来！", ko: "오늘은 이미 플레이했어요. 내일 또 만나요!"},
    sending: {ja: "ランキングに のせています…", en: "Posting to the ranking…", zh: "正在上传到排行榜…", ko: "랭킹에 올리는 중…"},
    posted: {ja: "ランキングに のりました！", en: "Posted to the ranking!", zh: "已上榜！", ko: "랭킹에 올랐어요!"},
    retry: {ja: "もういちど 送る", en: "Send again", zh: "重新发送", ko: "다시 보내기"},
    badNick: {ja: "そのニックネームは 使えません。ちがう名前にしてね。", en: "That nickname can't be used. Please pick another.", zh: "该昵称不可用，请换一个。", ko: "그 닉네임은 쓸 수 없어요. 다른 이름으로 해 주세요."},
    already: {ja: "この端末は きょう もう のっています。", en: "This device is already on today's ranking.", zh: "本设备今天已经上榜。", ko: "이 기기는 오늘 이미 랭킹에 올라 있어요."},
    wrongDay: {ja: "日づけが かわりました。いったん 閉じて ひらきなおしてください。", en: "The day has changed. Please close and reopen.", zh: "日期已变更，请关闭后重新打开。", ko: "날짜가 바뀌었어요. 닫았다가 다시 열어 주세요."},
    busy: {ja: "いま こみあっています。あとで もういちど。", en: "Busy right now. Please try again later.", zh: "现在比较拥挤，请稍后再试。", ko: "지금 혼잡합니다. 나중에 다시 시도해 주세요."},
    fail: {ja: "うまく 送れませんでした。", en: "Could not send.", zh: "发送失败。", ko: "보내지 못했어요."},
    share: {ja: "📤 シェアする", en: "📤 Share", zh: "📤 分享", ko: "📤 공유"},
    you: {ja: "あなた", en: "You", zh: "你", ko: "나"},
    sec: {ja: "秒", en: "s", zh: "秒", ko: "초"}
  };
  function tx(k){ var o = TX[k], l = lang(), s = o ? (o[l] || o.en || o.ja) : k, a = arguments; for(var i = 1; i < a.length; i++) s = s.split("{" + (i - 1) + "}").join(String(a[i])); return s; }
  function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(_e){} return null; }
  function jget(k){ try{ return JSON.parse(ls(k) || "null"); }catch(_e){ return null; } }
  function el(tag, css, text){ var e = document.createElement(tag); if(css) e.style.cssText = css; if(text != null) e.textContent = text; return e; }
  function secs(ms){ return (ms / 1000).toFixed(1); }

  // ---------- 今日の日づけ（日本時間）と 問題 ----------
  function today(){ return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, ""); }
  function seedOf(str){ var h = 1779033703 ^ str.length; for(var i = 0; i < str.length; i++){ h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return function(){ h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; }; }
  function rngOf(seed){ var s = seedOf(seed)(), a = s; return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function makeQuestions(seed){
    var r = rngOf(seed), ri = function(a, b){ return a + Math.floor(r() * (b - a + 1)); }, out = [];
    for(var i = 0; i < N; i++){
      var q;
      if(i < 3){ var a = ri(11, 89), b = ri(11, 89); q = {t: a + " + " + b, a: a + b}; }
      else if(i < 6){ var x = ri(31, 99), y = ri(11, x - 10); q = {t: x + " − " + y, a: x - y}; }
      else if(i < 8){ var m = ri(3, 9), n = ri(12, 19); q = {t: m + " × " + n, a: m * n}; }
      else if(i === 8){ var p = ri(101, 399), s = ri(21, 79); q = {t: p + " + " + s, a: p + s}; }
      else { var u = ri(4, 9), v = ri(6, 12), w = ri(3, Math.min(30, u * v - 3)); q = {t: u + " × " + v + " − " + w, a: u * v - w}; }
      out.push(q);
    }
    return out;
  }

  // ---------- 通信（are-pwa.js の GAS つなぎを つかう） ----------
  function gas(body){
    var api = window.AREPWA;
    if(!api || typeof api.gas !== "function") return Promise.reject(new Error("nourl"));
    return Promise.resolve(api.gas(Object.assign({action: "daily"}, body)));
  }
  function dev(){
    var d = ls("are_daily_dev");
    if(!d || !/^[A-Za-z0-9_-]{8,48}$/.test(d)){
      var a = ""; try{ var u = new Uint8Array(12); window.crypto.getRandomValues(u); for(var i = 0; i < u.length; i++) a += (u[i] % 36).toString(36); }catch(_e){ a = String(Math.random()).slice(2, 14); }
      d = "g" + a + Date.now().toString(36); ls("are_daily_dev", d);
    }
    return d;
  }

  // ---------- 画面 ----------
  var box = null, card = null, st = null, tick = 0;
  function close(){ if(tick){ clearInterval(tick); tick = 0; } if(box){ box.remove(); box = null; } window.removeEventListener("keydown", onKey, true); }
  function shell(){
    if(box) return;
    box = el("div", "position:fixed;inset:0;z-index:2147483300;background:rgba(5,8,25,.78);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;touch-action:manipulation");
    box.id = "areDailyBox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("data-i18n-skip", "");
    card = el("div", "background:linear-gradient(160deg,#1b2147,#10142e);color:#fff;border:1px solid #6b7cff;border-radius:16px;max-width:440px;width:100%;max-height:94vh;overflow:auto;padding:16px;box-sizing:border-box;font:500 14px/1.6 system-ui,-apple-system,'Hiragino Kaku Gothic ProN','Yu Gothic',sans-serif;box-shadow:0 14px 48px rgba(0,0,0,.55)");
    box.appendChild(card); document.body.appendChild(box);
    box.addEventListener("click", function(e){ if(e.target === box && !(st && st.playing)) close(); });
    window.addEventListener("keydown", onKey, true);
  }
  function btn(label, fn, kind){
    var b = el("button", "border:0;border-radius:12px;padding:12px 18px;font:800 15px system-ui,sans-serif;cursor:pointer;touch-action:manipulation;color:" + (kind === "ghost" ? "#dfe3ff" : "#fff") + ";background:" + (kind === "ghost" ? "#2a3160" : "#3d5afe"), label);
    b.type = "button"; b.addEventListener("click", fn); return b;
  }
  function head(){
    card.textContent = "";
    var h = el("div", "display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px");
    h.appendChild(el("div", "font:900 19px/1.3 system-ui,sans-serif", tx("title")));
    var x = el("button", "border:0;background:transparent;color:#cfd4ff;font-size:22px;cursor:pointer;padding:2px 8px", "✕"); x.type = "button"; x.setAttribute("aria-label", tx("close")); x.addEventListener("click", function(){ if(st && st.playing && !confirm("?")) return; close(); });
    h.appendChild(x); card.appendChild(h);
    var d = st.day; card.appendChild(el("div", "font-size:12px;color:#aab2ff;margin-bottom:8px", d.slice(0, 4) + "-" + d.slice(4, 6) + "-" + d.slice(6, 8)));
  }

  function boardView(into, mine){
    var wrap = el("div", "margin-top:12px"); into.appendChild(wrap);
    wrap.appendChild(el("div", "font:800 14px system-ui,sans-serif;margin-bottom:6px", tx("board")));
    var body = el("div", "font-size:13px;color:#cfd4ff", "…"); wrap.appendChild(body);
    gas({op: "board"}).then(function(r){
      if(!r || !r.ok) throw new Error("board");
      body.textContent = "";
      if(r.seed) st.seed = r.seed;
      if(!r.top || !r.top.length){ body.textContent = tx("none"); return; }
      var table = el("div", "display:grid;grid-template-columns:2.2em 1fr auto;gap:2px 8px;align-items:baseline");
      r.top.forEach(function(x, i){
        var me = mine && mine.nick === x.n && mine.score === x.s;
        var css = "padding:3px 6px;border-radius:6px;" + (me ? "background:#3d5afe55;" : "") + (i < 3 ? "font-weight:800;" : "");
        var medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : String(i + 1);
        table.appendChild(el("span", css + "text-align:center", medal));
        var nm = el("span", css + "overflow:hidden;text-overflow:ellipsis;white-space:nowrap", x.n); nm.setAttribute("data-i18n-skip", ""); table.appendChild(nm);
        table.appendChild(el("span", css + "font-variant-numeric:tabular-nums", secs(x.s) + tx("sec")));
      });
      body.appendChild(table);
      if(r.total > r.top.length) body.appendChild(el("div", "margin-top:4px;font-size:12px;color:#8f98e0", tx("total", r.total)));
    }).catch(function(){ body.textContent = tx("offline"); });
  }

  function intro(){
    head();
    var played = jget("are_daily_" + st.day);
    if(played){ return result(played, true); }
    card.appendChild(el("div", "margin-bottom:6px", tx("sub", N)));
    card.appendChild(el("div", "font-size:12.5px;color:#cfd4ff;margin-bottom:10px", tx("rule")));
    card.appendChild(el("div", "font-size:12.5px;margin-bottom:4px", tx("nick")));
    var inp = el("input", "width:100%;box-sizing:border-box;border:1px solid #6b7cff;border-radius:10px;padding:10px;font:inherit;font-size:16px;background:#fff;color:#111"); inp.type = "text"; inp.maxLength = 12; inp.autocomplete = "off"; inp.value = ls("are_daily_nick") || "";
    card.appendChild(inp);
    var msg = el("div", "min-height:1.4em;margin:6px 0;color:#ffb3b3;font-weight:700;font-size:13px"); card.appendChild(msg);
    var row = el("div", "display:flex;gap:8px;justify-content:flex-end;margin-top:6px");
    row.appendChild(btn(tx("close"), close, "ghost"));
    row.appendChild(btn(tx("start"), function(){
      var nk = inp.value.replace(/\s+/g, " ").trim();
      if(nk.length < 1 || nk.length > 12){ msg.textContent = tx("badNick"); return; }
      ls("are_daily_nick", nk); st.nick = nk; play();
    }));
    card.appendChild(row);
    boardView(card, null);
  }

  function play(){
    st.qs = makeQuestions(st.seed); st.i = 0; st.miss = 0; st.t0 = 0; st.buf = ""; st.playing = true;
    card.textContent = ""; question();
  }
  function question(){
    head();
    var q = st.qs[st.i];
    var top = el("div", "display:flex;justify-content:space-between;color:#aab2ff;font-size:13px"); card.appendChild(top);
    top.appendChild(el("span", "", tx("q", st.i + 1, N)));
    var clock = el("span", "font-variant-numeric:tabular-nums", "0.0" + tx("sec")); top.appendChild(clock);
    var m = el("div", "text-align:right;color:#ffb3b3;font-size:12px;min-height:1.2em", st.miss ? tx("miss") + " " + st.miss : ""); card.appendChild(m);
    var qt = el("div", "text-align:center;font:900 44px/1.3 ui-monospace,Menlo,Consolas,monospace;margin:8px 0;letter-spacing:.04em", q.t + " ="); qt.setAttribute("data-i18n-skip", ""); card.appendChild(qt);
    var disp = el("div", "text-align:center;font:900 38px/1.4 ui-monospace,Menlo,Consolas,monospace;min-height:1.5em;border-bottom:3px solid #6b7cff;margin:0 20% 10px;color:#ffe14d", st.buf || " "); disp.id = "areDailyAns"; disp.setAttribute("data-i18n-skip", ""); card.appendChild(disp);
    var note = el("div", "text-align:center;color:#ff9a9a;font-weight:800;min-height:1.4em;font-size:13px"); card.appendChild(note);
    var pad = el("div", "display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px");
    ["7", "8", "9", "4", "5", "6", "1", "2", "3", "⌫", "0", "OK"].forEach(function(k){
      var b = el("button", "min-height:58px;border:0;border-radius:12px;font:900 24px system-ui,sans-serif;cursor:pointer;touch-action:manipulation;color:#fff;background:" + (k === "OK" ? "#2e9d57" : k === "⌫" ? "#5a3030" : "#2a3160"), k);
      b.type = "button"; b.setAttribute("data-k", k); b.addEventListener("click", function(){ key(k); }); pad.appendChild(b);
    });
    card.appendChild(pad);
    st.ui = {disp: disp, note: note, m: m};
    if(st.t0 === 0){ st.t0 = performance.now(); }
    if(tick) clearInterval(tick);
    tick = setInterval(function(){ clock.textContent = secs(performance.now() - st.t0) + tx("sec"); }, 100);
  }
  function key(k){
    if(!st || !st.playing || !st.ui) return;
    if(k === "⌫"){ st.buf = st.buf.slice(0, -1); }
    else if(k === "OK"){ submitAnswer(); return; }
    else if(/^\d$/.test(k) && st.buf.length < 4){ st.buf += k; }
    st.ui.disp.textContent = st.buf || " ";
  }
  function submitAnswer(){
    if(!st.buf) return;
    var q = st.qs[st.i];
    if(parseInt(st.buf, 10) === q.a){
      st.i++; st.buf = "";
      if(st.i >= N){ finish(); return; }
      question();
    }else{
      st.miss++; st.buf = ""; st.ui.disp.textContent = " "; st.ui.note.textContent = tx("wrong"); st.ui.m.textContent = tx("miss") + " " + st.miss;
      try{ if(navigator.vibrate) navigator.vibrate(80); }catch(_e){}
    }
  }
  function onKey(e){
    if(!st || !st.playing) return;
    if(/^\d$/.test(e.key)){ key(e.key); e.preventDefault(); e.stopPropagation(); }
    else if(e.key === "Backspace"){ key("⌫"); e.preventDefault(); e.stopPropagation(); }
    else if(e.key === "Enter"){ key("OK"); e.preventDefault(); e.stopPropagation(); }
  }

  function finish(){
    if(tick){ clearInterval(tick); tick = 0; }
    st.playing = false;
    var ms = Math.round(performance.now() - st.t0);
    var rec = {ms: ms, miss: st.miss, score: ms + st.miss * MISS_MS, nick: st.nick, sent: false};
    ls("are_daily_" + st.day, JSON.stringify(rec));
    try{ document.dispatchEvent(new CustomEvent("are:daily-done", {detail: {day: st.day, ms: ms, miss: st.miss, score: rec.score}})); }catch(_e){}
    card.textContent = ""; result(rec, false);
  }
  function post(rec, status, then){
    status.textContent = tx("sending"); status.style.color = "#cfd4ff";
    gas({op: "submit", day: st.day, dev: dev(), nick: rec.nick, ms: rec.ms, miss: rec.miss}).then(function(r){
      if(r && r.ok){ rec.sent = true; rec.rank = r.rank; rec.total = r.total; ls("are_daily_" + st.day, JSON.stringify(rec)); status.textContent = tx("posted"); status.style.color = "#8dffb0"; then && then(); return; }
      var m = r && r.message;
      if(m === "already"){ rec.sent = true; ls("are_daily_" + st.day, JSON.stringify(rec)); }
      status.style.color = "#ffb3b3";
      status.textContent = m === "bad_nick" ? tx("badNick") : m === "already" ? tx("already") : m === "wrong_day" ? tx("wrongDay") : m === "busy" || m === "full" ? tx("busy") : tx("fail");
      then && then();
    }).catch(function(){ status.style.color = "#ffb3b3"; status.textContent = tx("offline"); then && then(); });
  }
  function result(rec, again){
    head();
    card.appendChild(el("div", "font:800 15px system-ui,sans-serif;margin-bottom:6px", tx("result") + (again ? "  —  " + tx("done") : "")));
    var g = el("div", "display:grid;grid-template-columns:1fr auto;gap:4px 12px;font-size:15px;background:#0b0f26;border-radius:10px;padding:10px 12px");
    function line(k, v){ g.appendChild(el("span", "color:#aab2ff", k)); g.appendChild(el("b", "font-variant-numeric:tabular-nums", v)); }
    line(tx("time"), secs(rec.ms) + tx("sec")); line(tx("miss"), String(rec.miss)); line(tx("score"), secs(rec.score) + tx("sec"));
    var rk = el("b", "font-variant-numeric:tabular-nums", rec.rank ? tx("rankOf", rec.rank, rec.total) : "—"); g.appendChild(el("span", "color:#aab2ff", tx("rank"))); g.appendChild(rk);
    card.appendChild(g);
    var status = el("div", "min-height:1.4em;margin:8px 0;font-weight:700;font-size:13px"); card.appendChild(status);
    var row = el("div", "display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"); card.appendChild(row);
    if(window.AREShare && typeof window.AREShare.card === "function"){
      row.appendChild(btn(tx("share"), function(){
        window.AREShare.card({kind: "daily", day: st.day, title: tx("title"), main: secs(rec.score) + tx("sec"), sub: tx("time") + " " + secs(rec.ms) + tx("sec") + " / " + tx("miss") + " " + rec.miss, rank: rec.rank ? tx("rankOf", rec.rank, rec.total) : ""});
      }, "ghost"));
    }
    var retryBtn = null;
    function setRetry(){
      if(retryBtn){ retryBtn.remove(); retryBtn = null; }
      if(!rec.sent){ retryBtn = btn(tx("retry"), function(){ post(rec, status, function(){ setRetry(); boardView2(); }); }, "ghost"); row.insertBefore(retryBtn, row.firstChild); }
    }
    row.appendChild(btn(tx("close"), close));
    var bw = el("div"); card.appendChild(bw);
    function boardView2(){ rk.textContent = rec.rank ? tx("rankOf", rec.rank, rec.total) : "—"; bw.textContent = ""; boardView(bw, rec); }
    if(!rec.sent){ post(rec, status, function(){ setRetry(); boardView2(); }); } else { boardView2(); }
  }

  function open(){
    if(box) return;
    st = {day: today(), seed: "ARE-" + today(), playing: false, nick: ls("are_daily_nick") || ""};
    shell(); intro();
  }
  function wire(){
    var b = document.getElementById("dailyBtn"); if(!b) return;
    b.textContent = tx("btn"); b.hidden = false; b.addEventListener("click", open);
  }
  window.AREDaily = {open: open, close: close, _makeQuestions: makeQuestions, _today: today};
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire, {once: true}); else wire();
})();
