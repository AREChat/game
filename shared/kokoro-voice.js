"use strict";
// ===== ARE の声（Kokoro）：せりふを、先に Kokoro で つくっておいた 音声ファイルで 読み上げる =====
//   ・ブラウザの 標準の 読み上げ声は つかわない（声は ぜんぶ Kokoro）。音声ファイルが ない せりふは、声を 出さない（だまる）。
//   ・主人公の なまえは「よみがな」から 1音ずつ つなぐ（音も Kokoro でつくった 1音の ファイル）。
//   ・この ファイルは ブラウザと Node（音声づくりの 計画）の 両方で 使う。声の えらびかた・ファイル名の きめかたは、ここだけに 書く。
//   使いかた：AREVoice.init({base:"voice/", game:"q1", pr:(だれ)=>[高さ, 速さ]})  →  AREVoice.speak(せりふ, だれ, {name, yomi, sex})  ／  AREVoice.stop()
(function(root){
  // ---- Kokoro の声（kv＝Kokoro の声の名前、sp＝速さ、pit＝高さ（1が ふつう））----
  const VOICES = {
    M0: {kv: "jm_kumo", sp: 1.0, pit: 1.0}, M1: {kv: "jm_kumo", sp: 0.96, pit: 0.9}, M2: {kv: "jm_kumo", sp: 1.06, pit: 1.1}, M3: {kv: "jm_kumo", sp: 0.84, pit: 0.8},
    F0: {kv: "jf_alpha", sp: 1.0, pit: 1.0}, F1: {kv: "jf_tebukuro", sp: 1.0, pit: 1.0}, F2: {kv: "jf_gongitsune", sp: 1.0, pit: 1.0}, F3: {kv: "jf_nezumi", sp: 1.1, pit: 1.12}, F4: {kv: "jf_alpha", sp: 1.06, pit: 1.1},
    B0: {kv: "jf_nezumi", sp: 0.92, pit: 1.3},   // 赤ちゃん（ヒーローコレクションRPG）
    N0: {kv: "jf_tebukuro", sp: 0.98, pit: 0.96}   // ナレーション（だれの せりふでも ない 地の文）
  };
  const FEM_IDS = ["F0", "F1", "F2", "F4"], MAL_IDS = ["M0", "M1", "M2"];
  const hash32 = (s, seed) => { let h = (0x811c9dc5 ^ (seed || 0)) >>> 0; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
  const hex8 = (n) => ("00000000" + n.toString(16)).slice(-8);
  const fileOf = (vid, text) => { const k = vid + "\u0000" + text; return hex8(hash32(k, 0)) + hex8(hash32(k, 0x9e3779b9)); };

  // ---- だれの 声か ----
  const FEM_RE = /ミカ|女|ちゃん|さん$|お母|おかあ|母|姉|ママ|妹|ひめ|姫|娘|先輩女|少女|おばあ|婆|夫人|奥|嬢/, MAL_RE = /くん|君$|おじ|父|兄|パパ|弟|王$|博士|隊長|先生|じいさん|おやじ|少年|爺|将軍|社長|店長|殿/;
  function voiceFor(who, o){
    o = o || {}; who = String(who == null ? "" : who);
    if(o.vid && VOICES[o.vid]) return o.vid;
    if(who === "") return "N0";
    if(/^me(:|$)/.test(who)){ return (who === "me:f" || o.sex === "f") ? "F0" : "M0"; }
    if(who === "{name}" || who === "\u0001") return o.sex === "f" ? "F0" : "M0";   // 主人公（QUEST 2・3）
    const pr = o.pr;   // [高さ, 速さ]：ARE QUEST 1 の 声の設定（RPG_VOICES）から
    const h = hash32(who, 7);
    if(pr && typeof pr[0] === "number"){
      const p = pr[0];
      if(p <= 1.02){ return p <= 0.6 ? "M3" : p <= 0.82 ? "M1" : p >= 1.0 ? "M2" : "M0"; }
      return p >= 1.5 ? "F3" : FEM_IDS[h % FEM_IDS.length];
    }
    if(FEM_RE.test(who) && !MAL_RE.test(who)) return FEM_IDS[h % FEM_IDS.length];
    if(MAL_RE.test(who)) return MAL_IDS[h % MAL_IDS.length];
    return (h & 1) ? FEM_IDS[(h >>> 1) % FEM_IDS.length] : MAL_IDS[(h >>> 1) % MAL_IDS.length];
  }
  const famOf = (vid) => (vid[0] === "F" || vid[0] === "B" || vid === "N0") ? "f" : "m";   // 1音の 声の ファミリー（m＝男の声 f＝女の声）

  // ---- 読み上げる 文に ととのえる ----
  function norm(text){
    return String(text == null ? "" : text).replace(/\(ARE\)/g, "アレ").replace(/ARE/g, "アレ").replace(/\bHP\b/g, "エイチピー").replace(/\bMP\b/g, "エムピー").replace(/\bEXP\b/gi, "けいけんち")
      .replace(/\bLv\.?/gi, "レベル").replace(/\bBGM\b/g, "ビージーエム").replace(/\bG\b/g, "ゴールド").replace(/[「」『』（）()…♪★☆▼]|\p{Extended_Pictographic}|\uFE0F/gu, "、").replace(/\s+/g, "").replace(/、{2,}/g, "、")
      .replace(/(\d),(\d{3})/g, "$1$2").replace(/(\d)G(?![A-Za-z])/g, "$1ゴールド").replace(/AiReceiveEsports/gi, "アイレシーブイースポーツ").replace(/eスポーツ/g, "イースポーツ")
      .replace(/[A-Za-z]/g, (c) => LETTER[c.toUpperCase()] || "");
  }
  const LETTER = {A: "エー", B: "ビー", C: "シー", D: "ディー", E: "イー", F: "エフ", G: "ジー", H: "エイチ", I: "アイ", J: "ジェー", K: "ケー", L: "エル", M: "エム", N: "エヌ", O: "オー", P: "ピー", Q: "キュー", R: "アール", S: "エス", T: "ティー", U: "ユー", V: "ブイ", W: "ダブリュー", X: "エックス", Y: "ワイ", Z: "ゼット"};
  const speakable = (t) => /[^、。！？!?．.・ー〜~\-]/.test(t);

  // ---- 1音ずつ（なまえ用）----
  const KATA2HIRA = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const VOW_ROWS = {"あ": "あかさたなはまやらわがざだばぱぁゃ", "い": "いきしちにひみりぎじぢびぴぃ", "う": "うくすつぬふむゆるぐずづぶぷぅゅゔ", "え": "えけせてねへめれげぜでべぺぇ", "お": "おこそとのほもよろをごぞどぼぽぉょ"};
  const VOW = {}; Object.keys(VOW_ROWS).forEach((v) => { for(const c of VOW_ROWS[v]) VOW[c] = v; });
  const YOUON_BASE = "きしちにひみりぎじびぴ", SMALL_V = {"ぁ": "あ", "ぃ": "い", "ぅ": "う", "ぇ": "え", "ぉ": "お"};
  const BASIC = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ";
  const MORAE = (() => { const a = Array.from(BASIC); for(const b of YOUON_BASE) for(const y of "ゃゅょ") a.push(b + y); return a; })();   // 1音の 一覧（ファイルの 数）
  function morae(raw){   // なまえ → 1音の 並び（ひらがな）
    const s = Array.from(KATA2HIRA(String(raw || "").normalize("NFKC"))); const out = [];
    for(let i = 0; i < s.length; i++){
      let c = s[i]; if(c === "っ" || c === "・" || c === " " || c === "　") continue;
      if(c === "ー"){ const last = out[out.length - 1]; if(last){ const v = VOW[Array.from(last).pop()]; if(v) out.push(v); } continue; }
      if(c === "を") c = "お"; else if(c === "ゐ") c = "い"; else if(c === "ゑ") c = "え";
      if(SMALL_V[c]){ out.push(SMALL_V[c]); continue; }
      const n = s[i + 1]; if(n && "ゃゅょ".includes(n) && YOUON_BASE.includes(c)){ out.push(c + n); i++; continue; }
      if(c === "ゔ") c = "ぶ";
      if(MORAE.includes(c)) out.push(c);
    }
    return out;
  }
  const isKana = (s) => /^[ぁ-ゖァ-ヺー・]+$/.test(String(s || ""));

  // ---- 計画：せりふ → 「だれの声」＋「音声ファイルの 並び」----
  //   o.name ＝ 主人公の なまえ（ゲームの なか）／ o.yomi ＝ よみがな／ 作る側は なまえの かわりに \u0001 を 入れておく
  function plan(text, who, o){
    o = o || {}; const vid = voiceFor(who, o); const name = o.name ? String(o.name) : "";
    let parts = [String(text == null ? "" : text)]; const cut = (tok) => { if(!tok) return; const r = []; parts.forEach((p) => { if(typeof p !== "string"){ r.push(p); return; } const a = p.split(tok); a.forEach((x, i) => { if(i) r.push({name: 1}); r.push(x); }); }); parts = r; };
    cut("\u0001"); if(name) cut(name);
    const segs = [];
    parts.forEach((p) => { if(typeof p !== "string"){ segs.push({name: 1}); return; } const t = norm(p); if(speakable(t)) segs.push({t, f: fileOf(vid, t)}); });
    return {vid, segs, fam: famOf(vid)};
  }

  // ---- ブラウザでの 再生 ----
  const A = {VOICES, voiceFor, famOf, norm, plan, morae, isKana, fileOf, MORAE, version: 1, _have: null, _rev: {}, _base: "voice/", _moraBase: "voice/mora/", _gen: 0, _els: [], _o: {}, _on: false, stats: {hit: 0, miss: 0}, onMiss: null, muted: () => false};
  A.init = function(o){
    o = o || {}; A._base = o.base || "voice/"; A._moraBase = o.moraBase || (A._base + "mora/"); A._o = o; if(typeof o.muted === "function") A.muted = o.muted;
    A._ready = fetch(A._base + "manifest.json", {cache: "no-cache"}).then((r) => r.ok ? r.json() : {files: []}).catch(() => ({files: []})).then((m) => { A._have = new Set(m.files || []); A._rev = m.rev || {}; A._moraHave = new Set(m.morae || []); return A; });
    return A._ready;
  };
  A.has = (f) => !!(A._have && A._have.has(f));
  A.url = (f) => A._base + f + (A._rev[f] ? ".r" + A._rev[f] : "") + ".mp3";   // 作り直した 声は 名前が かわる（manifest.json の rev）
  A.speaking = () => A._on;
  const duck = (on) => { try{ if(root.AREDuck){ if(on && !A._dk){ A._dk = 1; root.AREDuck.on(); } else if(!on && A._dk){ A._dk = 0; root.AREDuck.off(); } } }catch(_e){} };   // ナレーション 7：BGM 3
  A.stop = function(){ A._gen++; A._on = false; duck(false); A._els.forEach((e) => { try{ e.onended = e.onerror = null; e.pause(); }catch(_e){} }); A._els = []; };
  // 声を だす。音声ファイルが 1つも なければ false（だまる）。
  A.speak = function(text, who, o){
    try{
      if(A.muted()) return false;
      o = Object.assign({}, A._o.ctx ? A._o.ctx() : {}, o || {}); if(A._o.pr && !o.pr) o.pr = A._o.pr(who);
      const p = plan(text, who, o); if(!p.segs.length) return false;
      A.stop(); const gen = A._gen; const urls = []; let miss = 0, hit = 0;
      const nm = morae(o.yomi || (isKana(o.name) ? o.name : ""));
      for(const s of p.segs){
        if(s.name){ nm.forEach((m) => { if(A._moraHave && A._moraHave.has(m)) urls.push(A._moraBase + p.fam + "/" + m + ".mp3"); }); continue; }
        if(A.has(s.f)){ urls.push(A.url(s.f)); hit++; } else { miss++; if(A.onMiss) try{ A.onMiss({text: s.t, who: String(who || ""), vid: p.vid, f: s.f}); }catch(_e){} }
      }
      A.stats.hit += hit; A.stats.miss += miss;
      if(!urls.length) return false;
      const rate = (o.rate > 0 && o.rate !== 1) ? o.rate : 1;   // 声の高さ（せってい）：高さと 速さが いっしょに かわる
      const els = urls.map((u) => { const e = new Audio(u); e.__voice = true; e.volume = 1; e.preload = "auto"; if(rate !== 1){ try{ e.preservesPitch = false; e.mozPreservesPitch = false; e.webkitPreservesPitch = false; e.playbackRate = rate; }catch(_e){} } return e; }); A._els = els; A._on = true; duck(true);
      let i = 0; const next = () => { if(gen !== A._gen) return; const e = els[i++]; if(!e){ A._on = false; duck(false); return; } e.onended = next; e.onerror = next; const pr = e.play(); if(pr && pr.catch) pr.catch(next); };
      next(); return true;
    }catch(_e){ return false; }
  };
  if(typeof module !== "undefined" && module.exports) module.exports = A;
  root.AREVoice = A;
})(typeof window !== "undefined" ? window : globalThis);
