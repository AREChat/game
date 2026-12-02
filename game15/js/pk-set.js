"use strict";
// ポコポコ太鼓：せってい（おぼえておく・プリセット・書き出し）。画面の 組み立ては pk.js から 呼ぶ。
(function(root){
    var KEY = "are_pk_settings_v2", PKEY = "are_pk_presets_v2";
    var DEF = {
        speed: 1, size: 1, offset: 0, strict: 1, kd1: "f", kd2: "j", kk1: "d", kk2: "k", swap: false, mod: 0, hid: 0, noFail: false, clearAt: 70, rate: 1,
        theme: 0, donC: 0, kaC: 0, hitX: .2, laneY: .5, laneS: 1, sCombo: true, sScore: true, sJudge: true, sFast: true, sBeat: true, sGauge: true, sMascot: true, fx: 2, calm: false, bgAnim: true, skin: 0,
        vMaster: .8, vMusic: .8, vSe: 1, sePack: 0, metro: false, music: true, vib: false, count: 3, name: ""
    };
    var NOTE_COLORS = [   // [赤の しるし, 青の しるし]
        {n: {ja: "ひょうじゅん（赤・青）", en: "Standard (red/blue)", zh: "标准（红·蓝）", ko: "표준(빨강·파랑)"}, d: ["#ee4b3a", "#37a2ee"]},
        {n: {ja: "見わけやすい（だいだい・水色）", en: "High contrast (orange/cyan)", zh: "高对比（橙·浅蓝）", ko: "구분하기 쉬운 색(주황·하늘색)"}, d: ["#ff8a1a", "#19d6e6"]},
        {n: {ja: "パステル", en: "Pastel", zh: "粉彩", ko: "파스텔"}, d: ["#ff8fa8", "#8fc8ff"]},
        {n: {ja: "ネオン", en: "Neon", zh: "霓虹", ko: "네온"}, d: ["#ff2a6a", "#2affc8"]},
        {n: {ja: "モノクロ（白・くろ）", en: "Mono (white/dark)", zh: "单色（白·黑）", ko: "흑백(흰색·검정)"}, d: ["#f4f4f4", "#505870"]},
        {n: {ja: "みどり・むらさき", en: "Green/purple", zh: "绿·紫", ko: "초록·보라"}, d: ["#7ae04a", "#a05aff"]}
    ];
    var THEMES = [
        {n: {ja: "よまつり", en: "Festival night", zh: "夜祭", ko: "밤 축제"}, top: "#241048", bot: "#6a2a7a", hill: ["#2a1450", "#3a1a5e"], glow: "#ffb84a", star: true},
        {n: {ja: "ゆうやけ", en: "Sunset", zh: "晚霞", ko: "노을"}, top: "#4a1a5a", bot: "#ff8a4a", hill: ["#5a2060", "#7a2a58"], glow: "#ffd27a", star: false},
        {n: {ja: "さくら", en: "Cherry blossom", zh: "樱花", ko: "벚꽃"}, top: "#5a2a6a", bot: "#ffb0d0", hill: ["#7a3a7a", "#9a4a88"], glow: "#ffd0e8", petals: true},
        {n: {ja: "うみ", en: "Ocean", zh: "海洋", ko: "바다"}, top: "#0a2a5a", bot: "#2aa8c8", hill: ["#0a3a6a", "#10507a"], glow: "#aaf0ff", wave: true},
        {n: {ja: "ほしぞら", en: "Starry sky", zh: "星空", ko: "별하늘"}, top: "#04041a", bot: "#2a1a6a", hill: ["#0a0a2a", "#14143a"], glow: "#aab8ff", star: true}
    ];
    var SKINS = [
        {n: {ja: "ぽこたん", en: "Pokotan", zh: "小波可", ko: "포코탄"}, body: "#d8402e", edge: "#8f2416", ext: "none"},
        {n: {ja: "ねこたいこ", en: "Cat drum", zh: "猫咪太鼓", ko: "고양이 북"}, body: "#f0932e", edge: "#9a5a14", ext: "cat"},
        {n: {ja: "おにたいこ", en: "Ogre drum", zh: "鬼怪太鼓", ko: "도깨비 북"}, body: "#3a7ae0", edge: "#1d3a8f", ext: "horn"},
        {n: {ja: "うさたいこ", en: "Bunny drum", zh: "兔兔太鼓", ko: "토끼 북"}, body: "#f070a8", edge: "#a02a68", ext: "bunny"},
        {n: {ja: "ほしたいこ", en: "Star drum", zh: "星星太鼓", ko: "별 북"}, body: "#f0c020", edge: "#a07a0a", ext: "star"}
    ];
    var SE_PACKS = [{ja: "ポコポコ", en: "Poko-poko", zh: "波可波可", ko: "포코포코"}, {ja: "もくぎょ", en: "Wood block", zh: "木鱼", ko: "목탁"}, {ja: "でんし", en: "Electro", zh: "电子音", ko: "전자음"}, {ja: "てびょうし", en: "Hand clap", zh: "拍手", ko: "박수"}, {ja: "ドラム", en: "Drum kit", zh: "鼓组", ko: "드럼"}];
    var cur = {}, listeners = [], k;
    function copy(o){ var r = {}, x; for(x in o) r[x] = o[x]; return r; }
    function load(){
        cur = copy(DEF);
        try{ var v = JSON.parse(localStorage.getItem(KEY) || "null"); if(v) for(k in DEF){ if(k in v && typeof v[k] === typeof DEF[k]) cur[k] = v[k]; } }catch(_e){}
        clamp(); return cur;
    }
    function num(v, a, b){ return Math.min(b, Math.max(a, +v || 0)); }
    function clamp(){
        cur.speed = num(cur.speed || 1, .5, 4); cur.size = num(cur.size || 1, .7, 1.5); cur.offset = num(cur.offset, -300, 300); cur.strict = Math.round(num(cur.strict, 0, 2));
        cur.clearAt = Math.round(num(cur.clearAt || 70, 40, 95)); cur.rate = num(cur.rate || 1, .5, 1.5); cur.hitX = num(cur.hitX || .2, .1, .4); cur.laneY = num(cur.laneY || .5, .3, .7); cur.laneS = num(cur.laneS || 1, .7, 1.4);
        cur.theme = Math.round(num(cur.theme, 0, THEMES.length - 1)); cur.donC = Math.round(num(cur.donC, 0, NOTE_COLORS.length - 1)); cur.kaC = Math.round(num(cur.kaC, 0, NOTE_COLORS.length - 1));
        cur.skin = Math.round(num(cur.skin, 0, SKINS.length - 1)); cur.sePack = Math.round(num(cur.sePack, 0, SE_PACKS.length - 1)); cur.fx = Math.round(num(cur.fx, 0, 2));
        cur.mod = Math.round(num(cur.mod, 0, 2)); cur.hid = Math.round(num(cur.hid, 0, 3)); cur.count = Math.round(num(cur.count, 0, 5));
        cur.vMaster = num(cur.vMaster, 0, 1); cur.vMusic = num(cur.vMusic, 0, 1); cur.vSe = num(cur.vSe, 0, 1); cur.name = String(cur.name || "").slice(0, 12);
        ["kd1", "kd2", "kk1", "kk2"].forEach(function(x){ cur[x] = String(cur[x] || DEF[x]).slice(0, 12); });
    }
    function save(){ clamp(); try{ localStorage.setItem(KEY, JSON.stringify(cur)); }catch(_e){} listeners.forEach(function(f){ try{ f(cur); }catch(_e){} }); }
    function set(key, v){ cur[key] = v; save(); }
    function reset(){ cur = copy(DEF); save(); }
    function presets(){ try{ var v = JSON.parse(localStorage.getItem(PKEY) || "[]"); return Array.isArray(v) ? v : []; }catch(_e){ return []; } }
    function savePreset(i, name){ var p = presets(); p[i] = {name: name || ("#" + (i + 1)), data: copy(cur)}; try{ localStorage.setItem(PKEY, JSON.stringify(p)); }catch(_e){} }
    function loadPreset(i){ var p = presets()[i]; if(!p || !p.data) return false; for(k in DEF){ if(k in p.data && typeof p.data[k] === typeof DEF[k]) cur[k] = p.data[k]; } save(); return true; }
    function exportJson(){ return JSON.stringify(cur); }
    function importJson(s){ try{ var v = JSON.parse(s); if(!v || typeof v !== "object") return false; for(k in DEF){ if(k in v && typeof v[k] === typeof DEF[k]) cur[k] = v[k]; } save(); return true; }catch(_e){ return false; } }
    // せってい画面の 部品（タブごとの いちらん）。type: range / sel / tog / key
    var L = function(ja, en, zh, ko){ return {ja: ja, en: en, zh: zh || en, ko: ko || en}; };
    var SCHEMA = [
        {tab: 0, k: "speed", type: "range", min: .5, max: 4, step: .1, fmt: "x", l: L("スクロールの はやさ", "Scroll speed", "滚动速度", "스크롤 속도"), h: L("大きいほど 音符が はやく流れます", "Higher = notes move faster", "数值越大，音符流动越快", "클수록 음표가 빨리 흘러요")},
        {tab: 0, k: "size", type: "range", min: .7, max: 1.5, step: .05, fmt: "x", l: L("音符の 大きさ", "Note size", "音符大小", "음표 크기")},
        {tab: 0, k: "offset", type: "range", min: -300, max: 300, step: 5, fmt: "ms", l: L("判定の ずれ調整", "Judgement offset", "判定偏差调整", "판정 오프셋"), h: L("＋：おそめに たたく人向け　−：はやめに たたく人向け（「はかる」で じどう設定）", "+ if you hit late, − if you hit early (use Calibrate)", "＋：适合偏晚敲击的人　−：适合偏早敲击的人（可用“校准”自动设置）", "＋: 늦게 치는 분께　−: 빨리 치는 분께(「측정」으로 자동 설정)")},
        {tab: 0, k: "strict", type: "sel", opts: [L("やさしい", "Lenient", "宽松", "쉬움"), L("ふつう", "Standard", "普通", "보통"), L("きびしい", "Strict", "严格", "엄격")], l: L("判定の きびしさ", "Judgement strictness", "判定严格度", "판정 엄격도")},
        {tab: 0, k: "clearAt", type: "range", min: 40, max: 95, step: 5, fmt: "%", l: L("クリアに ひつような 魂ゲージ", "Gauge needed to clear", "通关所需魂槽", "클리어에 필요한 혼 게이지")},
        {tab: 0, k: "noFail", type: "tog", l: L("ゲージが たりなくても 「クリア」に する（れんしゅう）", "Always count as cleared (practice)", "魂槽不足也算“通关”（练习用）", "게이지가 부족해도 「클리어」로 처리(연습용)")},
        {tab: 0, k: "rate", type: "range", min: .5, max: 1.5, step: .05, fmt: "x", l: L("曲の はやさ（れんしゅう）", "Song tempo (practice)", "曲速（练习用）", "곡 속도(연습용)"), h: L("0.5〜1.5ばい。変えると 記録は のこりません", "Records are not saved when changed", "0.5〜1.5倍。更改后不保存记录", "0.5~1.5배. 바꾸면 기록이 남지 않아요")},
        {tab: 0, k: "mod", type: "sel", opts: [L("なし", "Off", "关", "끔"), L("赤と青を ぎゃくに", "Swap red/blue", "红蓝互换", "빨강·파랑 뒤바꾸기"), L("ランダム", "Random", "随机", "랜덤")], l: L("音符の いれかえ", "Note modifier", "音符变换", "음표 바꾸기")},
        {tab: 0, k: "hid", type: "sel", opts: [L("なし", "Off", "关", "끔"), L("おくで きえる（サドゥン）", "Sudden", "远处消失（Sudden）", "멀리서 사라짐(서든)"), L("てまえで きえる（ヒドゥン）", "Hidden", "近处消失（Hidden）", "가까이서 사라짐(히든)"), L("りょうほう", "Both", "两者", "둘 다")], l: L("音符を かくす", "Hide notes", "隐藏音符", "음표 숨기기")},
        {tab: 0, k: "vib", type: "tog", l: L("たたくと ぶるっと する（スマホ）", "Vibrate on hit (mobile)", "敲击时震动（手机）", "두드리면 진동(스마트폰)")},
        {tab: 0, k: "count", type: "range", min: 0, max: 5, step: 1, fmt: "s", l: L("はじまる まえの カウント", "Count-in seconds", "开始前的倒数", "시작 전 카운트")},
        {tab: 1, k: "theme", type: "sel", opts: THEMES.map(function(x){ return x.n; }), l: L("はいけい", "Background", "背景", "배경")},
        {tab: 1, k: "skin", type: "sel", opts: SKINS.map(function(x){ return x.n; }), l: L("左上の あいぼう", "Mascot", "左上角的伙伴", "왼쪽 위 마스코트")},
        {tab: 1, k: "donC", type: "sel", opts: NOTE_COLORS.map(function(x){ return x.n; }), l: L("赤い音符の いろ", "Don note colour", "红色音符的颜色", "빨간 음표 색"), pair: 0},
        {tab: 1, k: "kaC", type: "sel", opts: NOTE_COLORS.map(function(x){ return x.n; }), l: L("青い音符の いろ", "Ka note colour", "蓝色音符的颜色", "파란 음표 색"), pair: 1},
        {tab: 1, k: "hitX", type: "range", min: .1, max: .4, step: .01, fmt: "%100", l: L("たたく まるの いち", "Hit circle position", "判定圈位置", "판정 원 위치")},
        {tab: 1, k: "laneY", type: "range", min: .3, max: .7, step: .01, fmt: "%100", l: L("レーンの たかさ", "Lane height", "轨道高度", "레인 높이")},
        {tab: 1, k: "laneS", type: "range", min: .7, max: 1.4, step: .05, fmt: "x", l: L("レーンの 太さ", "Lane thickness", "轨道粗细", "레인 굵기")},
        {tab: 1, k: "fx", type: "sel", opts: [L("なし", "None", "无", "없음"), L("すこし", "Low", "少许", "약간"), L("たっぷり", "High", "丰富", "듬뿍")], l: L("エフェクト", "Effects", "特效", "이펙트")},
        {tab: 1, k: "bgAnim", type: "tog", l: L("はいけいを うごかす", "Animated background", "背景动起来", "배경 움직이기")},
        {tab: 1, k: "calm", type: "tog", l: L("ゆれを おさえる（目に やさしい）", "Reduce motion", "减少晃动（护眼）", "흔들림 줄이기(눈에 편함)")},
        {tab: 1, k: "sMascot", type: "tog", l: L("あいぼうを 出す", "Show mascot", "显示伙伴", "마스코트 표시")},
        {tab: 1, k: "sGauge", type: "tog", l: L("魂ゲージを 出す", "Show soul gauge", "显示魂槽", "혼 게이지 표시")},
        {tab: 1, k: "sCombo", type: "tog", l: L("コンボを 出す", "Show combo", "显示连击", "콤보 표시")},
        {tab: 1, k: "sScore", type: "tog", l: L("スコアを 出す", "Show score", "显示分数", "점수 표시")},
        {tab: 1, k: "sJudge", type: "tog", l: L("判定（良・可・不可）を 出す", "Show judgement text", "显示判定（良·可·不可）", "판정(좋음·보통·놓침) 표시")},
        {tab: 1, k: "sFast", type: "tog", l: L("はやい／おそいを 出す", "Show early/late", "显示偏早／偏晚", "빠름/느림 표시")},
        {tab: 1, k: "sBeat", type: "tog", l: L("拍の せんを 出す", "Show beat lines", "显示节拍线", "박자선 표시")},
        {tab: 2, k: "vMaster", type: "range", min: 0, max: 1, step: .05, fmt: "%100", l: L("ぜんたいの 音量", "Master volume", "总音量", "전체 음량")},
        {tab: 2, k: "vMusic", type: "range", min: 0, max: 1, step: .05, fmt: "%100", l: L("曲の 音量", "Music volume", "音乐音量", "곡 음량")},
        {tab: 2, k: "vSe", type: "range", min: 0, max: 1, step: .05, fmt: "%100", l: L("たたく 音の 音量", "Hit sound volume", "敲击音音量", "두드리는 소리 음량")},
        {tab: 2, k: "sePack", type: "sel", opts: SE_PACKS, l: L("たたく 音の しゅるい", "Hit sound set", "敲击音种类", "두드리는 소리 종류"), test: true},
        {tab: 2, k: "music", type: "tog", l: L("曲を ならす（オフなら 譜面だけ）", "Play the music", "播放音乐（关闭则只显示谱面）", "곡 재생(끄면 악보만)")},
        {tab: 2, k: "metro", type: "tog", l: L("メトロノーム（拍の クリック）", "Metronome click", "节拍器（节拍点击声）", "메트로놈(박자 클릭)")},
        {tab: 3, k: "kd1", type: "key", l: L("赤（ドン）：ひだり", "Don (left)", "红（咚）：左", "빨강(동): 왼쪽")},
        {tab: 3, k: "kd2", type: "key", l: L("赤（ドン）：みぎ", "Don (right)", "红（咚）：右", "빨강(동): 오른쪽")},
        {tab: 3, k: "kk1", type: "key", l: L("青（カッ）：ひだり", "Ka (left)", "蓝（咔）：左", "파랑(캇): 왼쪽")},
        {tab: 3, k: "kk2", type: "key", l: L("青（カッ）：みぎ", "Ka (right)", "蓝（咔）：右", "파랑(캇): 오른쪽")}
    ];
    function fmt(def, v){ var f = def.fmt; if(f === "x") return v.toFixed(2).replace(/0$/, "") + "×"; if(f === "ms") return (v > 0 ? "+" : "") + v + "ms"; if(f === "%") return v + "%"; if(f === "%100") return Math.round(v * 100) + "%"; if(f === "s") return v + "s"; return String(v); }
    var api = {DEF: DEF, THEMES: THEMES, SKINS: SKINS, NOTE_COLORS: NOTE_COLORS, SE_PACKS: SE_PACKS, SCHEMA: SCHEMA, load: load, save: save, set: set, reset: reset, get: function(){ return cur; },
        presets: presets, savePreset: savePreset, loadPreset: loadPreset, exportJson: exportJson, importJson: importJson, fmt: fmt, onChange: function(f){ listeners.push(f); }};
    root.PKSet = api; load();
})(typeof window !== "undefined" ? window : globalThis);
