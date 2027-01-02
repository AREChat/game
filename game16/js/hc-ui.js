// ===== ヒーローコレクションRPG：がめん（パネル）=====
import {S, hero, stats, save, newHero, addHero, fromPool, poolOwned, poolLeft, bond, ngCheck, clean, xpNeed, addNews, isKid} from "./hc-save.js";
import {PERS, CLASSES, SKILLS, SONG_FX, FOODS, STAGES, ENEMIES, POOL, HAIRS, EYES, SKINS, HAIRC, CLOTHC, CLOTHS, ACCS, LANGS} from "./hc-data.js";
import {X, nm, esc, fmt} from "./hc-text.js";
import * as A from "./hc-audio.js";
import {today, parseBirth, birthText, ageOn, calendarRows, noticesFor, periodOf, PERIOD_NAME} from "./hc-season.js";

const $ = (id) => document.getElementById(id);
export const ui = {W: null, onChange: null, actions: {}};
let panelOpen = false;
export const isPanelOpen = () => panelOpen;
export function toast(msg, ms, tip){ const t = $("toast"); t.dataset.tip = tip ? "1" : ""; t.textContent = msg; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), ms || 2200); }
export function hideTip(){ const t = $("toast"); if(t && t.dataset.tip === "1") t.classList.remove("on"); }   // ヒントは ほかの 画面を ひらいたら けす
export function openPanel(html, cls, keep){ hideTip(); const p = $("panel"), bx = $("pbox"), top = bx.scrollTop; p.classList.toggle("mk", cls === "maker"); bx.className = "pbox " + (cls || ""); bx.innerHTML = html; p.hidden = false; panelOpen = true; bx.scrollTop = keep ? top : 0; }
export function closePanel(){ $("panel").hidden = true; panelOpen = false; A.stopSing(); A.stopVoice(); }
const b = (act, label, d, cls) => '<button type="button" class="btn ' + (cls || "") + '" data-act="' + act + '"' + (d ? " " + Object.keys(d).map((k) => "data-" + k + '="' + esc(d[k]) + '"').join(" ") : "") + ">" + label + "</button>";
const close = '<button type="button" class="btn sub" data-act="close">' + "✖" + "</button>";
const heartBar = (v) => '<span class="bar"><i style="width:' + Math.max(0, Math.min(100, v)) + '%"></i></span>';
export const sexName = (s) => s === "m" ? X("おとこのこ", "Boy", "男孩", "남자") : s === "f" ? X("おんなのこ", "Girl", "女孩", "여자") : X("ひみつ", "Secret", "保密", "비밀");
export const voiceName = (v) => v === "m" ? X("おとこの こえ", "Male voice", "男声", "남자 목소리") : v === "f" ? X("おんなの こえ", "Female voice", "女声", "여자 목소리") : X("あかちゃん", "Baby voice", "宝宝声", "아기 목소리");

// ---------- 生年月日（年・月・日を えらぶ）----------
function birthFields(pre, parts){
  const now = today().getFullYear(), opt = (v, label, sel) => '<option value="' + v + '"' + (String(sel) === String(v) ? " selected" : "") + ">" + label + "</option>";
  let y = opt("", X("年", "Year", "年", "년"), parts.y), m = opt("", X("月", "Month", "月", "월"), parts.m), d = opt("", X("日", "Day", "日", "일"), parts.d);
  for(let i = now; i >= 1920; i--) y += opt(i, i, parts.y);
  for(let i = 1; i <= 12; i++) m += opt(i, i, parts.m);
  for(let i = 1; i <= 31; i++) d += opt(i, i, parts.d);
  return '<div class="birth"><select data-birth="' + pre + '" data-part="y" aria-label="year">' + y + '</select><select data-birth="' + pre + '" data-part="m" aria-label="month">' + m + '</select><select data-birth="' + pre + '" data-part="d" aria-label="day">' + d + "</select></div>";
}
export const birthParts = (s) => { const b = parseBirth(s); return b ? {y: b.y, m: b.m, d: b.d} : {y: "", m: "", d: ""}; };
// 3つの 欄から 生年月日を 作る。"" ＝ 未登録、null ＝ まちがい（とちゅう・ない 日付・未来）
export function birthFrom(p){
  if(!p.y && !p.m && !p.d) return "";
  if(!p.y || !p.m || !p.d) return null;
  const s = p.y + "-" + String(p.m).padStart(2, "0") + "-" + String(p.d).padStart(2, "0");
  if(!parseBirth(s)) return null;
  const t = today(); return new Date(+p.y, p.m - 1, +p.d) > t ? null : s;
}
export const birthNg = () => X("生年月日は 年・月・日を 正しく えらんでね（えらばないなら 3つとも あけてね）", "Pick a real date for the birthday (or leave all three blank).", "请正确选择生日（不填请三项都留空）", "생년월일을 올바르게 골라 주세요(안 쓰려면 셋 다 비워 주세요)");

// ---------- ヒーロー ひとり の カード ----------
export function openHeroCard(id){
  const h = hero(id); if(!h) return; const s = stats(h), c = CLASSES[h.cls], inParty = S.party.includes(id);
  const cat = A.catchText(h), fav = FOODS.find((f) => f.id === h.fav);
  openPanel('<div class="hc-head"><span class="av">' + c.icon + "</span><div><b class='hn'>" + esc(h.name) + "</b><div class='meta'>" + nm(c.n) + " ／ Lv" + h.lv + " ／ " + nm(PERS[h.pers].n) + " ／ " + sexName(h.sex) + "</div></div>" + close + "</div>" +
    '<div class="meta">“' + esc(cat) + '”　♪ ' + nm(SONG_FX[h.song].n) + '</div>' +
    (parseBirth(h.birth) ? '<div class="meta">🎂 ' + birthText(h.birth) + X(" 生まれ", " born", " 出生", " 출생") + (h.voice !== "b" && ageOn(h.birth, today()) !== null ? X("（" + ageOn(h.birth, today()) + "さい）", " (" + ageOn(h.birth, today()) + ")", "（" + ageOn(h.birth, today()) + "岁）", " (" + ageOn(h.birth, today()) + "살)") : "") + "</div>" : "") +
    '<div class="grid2"><div>HP ' + Math.round(h.hp) + "/" + s.hp + heartBar(h.hp / s.hp * 100) + "</div><div>♥ " + Math.round(h.love) + heartBar(h.love) + "</div><div>" + X("おなか", "Belly", "肚子", "배") + " " + Math.round(h.hunger) + heartBar(h.hunger) + "</div><div>EXP " + h.xp + "/" + xpNeed(h.lv) + heartBar(h.xp / xpNeed(h.lv) * 100) + "</div></div>" +
    '<div class="meta">⚔️' + s.atk + " 🪄" + s.mag + " 🛡️" + s.def + " 💨" + s.spd + "　" + X("すきな たべもの", "Likes", "喜欢的食物", "좋아하는 음식") + "：" + (fav ? fav.e + nm(fav.n) : "") + "</div>" +
    '<div class="btnrow">' + b("talk", "💬 " + X("はなす", "Talk", "聊天", "대화"), {id}) + b("feed", "🍙 " + X("ごはん", "Feed", "喂食", "밥"), {id}) + b("sing", "🎤 " + X("うたって", "Sing", "唱歌", "노래"), {id}) + b("party", inParty ? "➖ " + X("パーティから はずす", "Remove from party", "移出队伍", "파티에서 빼기") : "➕ " + X("パーティに いれる", "Add to party", "加入队伍", "파티에 넣기"), {id}, inParty ? "on" : "") + b("island", S.island.includes(id) ? "🏠 " + X("おるすばん", "Rest at home", "回家休息", "집에서 쉬기") : "🏝️ " + X("しまに よぶ", "Call to island", "叫到岛上", "섬으로 부르기"), {id}, "sub") + b("edit", "✏️ " + X("かえる", "Edit", "修改", "바꾸기"), {id}, "sub") + "</div>");
}
// ---------- ヒーロー いちらん ----------
export function openHeroList(){
  const rows = S.heroes.map((h) => { const c = CLASSES[h.cls], on = S.island.includes(h.id), ip = S.party.includes(h.id); return '<button type="button" class="row" data-act="card" data-id="' + h.id + '"><span class="av">' + c.icon + '</span><span class="rn"><b>' + esc(h.name) + "</b> <small>Lv" + h.lv + " " + nm(c.n) + "</small></span><span class='tags'>" + (ip ? "⚔️" : "") + (on ? "🏝️" : "🏠") + "</span></button>"; }).join("");
  openPanel('<div class="hc-head"><b class="ttl">' + X("ヒーロー いちらん", "Heroes", "英雄列表", "히어로 목록") + " (" + S.heroes.length + "/30)</b>" + close + "</div>" + '<div class="meta">' + X("🏝️＝しまに いる ／ 🏠＝おるすばん ／ ⚔️＝パーティ", "🏝️ on island / 🏠 resting / ⚔️ in party", "🏝️在岛上 / 🏠休息 / ⚔️在队伍", "🏝️섬에 있음 / 🏠쉬는 중 / ⚔️파티") + "</div><div class='list'>" + rows + "</div>" + '<div class="btnrow">' + b("make", "✨ " + X("あたらしい ヒーローを つくる", "Create a hero", "创建新英雄", "새 히어로 만들기"), null, S.heroes.length >= 30 ? "dim" : "") + "</div>");
}
// ---------- ぼうけん（ステージ）----------
export function openAdventure(){
  const pt = S.party.map(hero).filter(Boolean);
  const partyHtml = pt.length ? pt.map((h) => '<span class="chip">' + CLASSES[h.cls].icon + esc(h.name) + " Lv" + h.lv + "</span>").join("") : "<span class='meta'>" + X("パーティが いません。ヒーローの カードから いれよう（さいだい 4にん）", "No party yet. Add heroes from their cards (max 4).", "还没有队伍。从英雄卡片加入（最多4人）", "파티가 없어요. 히어로 카드에서 넣어요 (최대 4명)") + "</span>";
  const list = STAGES.map((st, i) => { const open = i === 0 || S.cleared[i - 1]; const done = S.cleared[i]; return '<div class="stage' + (open ? "" : " lock") + '"><div class="sn">' + (done ? "✅ " : open ? "" : "🔒 ") + (i + 1) + ". " + esc(nm(st.n)) + "<small> ／ " + X("めやす", "Rec.", "推荐", "권장") + " Lv" + st.lv + "</small></div>" + b("go", X("しゅっぱつ！", "Go!", "出发！", "출발!"), {i}, open && pt.length ? "" : "dim") + "</div>"; }).join("");
  openPanel('<div class="hc-head"><b class="ttl">⚔️ ' + X("ぼうけんに でる", "Adventure", "冒险", "모험") + "</b>" + close + "</div>" + "<div class='meta'>" + X("ノイズを たおして なかまを ふやそう！ ボスを たおすと あたらしい ヒーローが なかまに なるよ", "Beat the Noise and gather heroes! Defeating a boss may bring a new hero.", "打倒噪音，集齐英雄！击败首领可能获得新英雄", "노이즈를 쓰러뜨리고 동료를 모아요! 보스를 쓰러뜨리면 새 히어로가 합류해요") + "</div><div class='party'>" + partyHtml + "</div>" + (pt.length < 3 && S.heroes.length > pt.length ? "<div class='meta warn2'>💡 " + X("パーティは 3〜4にんだと ずっと たたかいやすいよ！ ヒーローの カードから いれよう", "Parties of 3–4 heroes fight much better! Add heroes from their cards.", "3～4人的队伍战斗更轻松！从英雄卡片加入吧", "3~4명이 훨씬 싸우기 편해요! 히어로 카드에서 넣어요") + "</div>" : "") + list);
}
// ---------- おみせ ----------
export function openShop(){
  const rows = FOODS.map((f) => '<div class="row2"><span class="fe">' + f.e + "</span><span class='rn'><b>" + nm(f.n) + "</b> <small>" + X("もっている", "Have", "持有", "보유") + " " + (S.foods[f.id] || 0) + "</small></span>" + b("buy", "💴" + f.price + "円", {id: f.id}, S.gold >= f.price ? "" : "dim") + "</div>").join("");
  openPanel('<div class="hc-head"><b class="ttl">🛒 ' + X("ごはんの おみせ", "Food Shop", "美食商店", "음식 가게") + " 　💴 " + S.gold + "円</b>" + close + "</div>" + rows);
}
// ---------- ずかん ----------
export function openDex(){
  const owned = new Set(S.heroes.map((h) => h.name));
  const hh = POOL.map((p) => '<span class="dx' + (owned.has(p[0]) || S.dex.heroes[p[0]] ? "" : " off") + '">' + (p[3] === "b" ? "👶" : p[2] === "f" ? "👧" : p[2] === "m" ? "👦" : "🧒") + "<small>" + (owned.has(p[0]) || S.dex.heroes[p[0]] ? esc(p[0]) : "？？？") + "</small></span>").join("");
  const ff = Object.keys(ENEMIES).map((k) => '<span class="dx' + (S.dex.foes[k] ? "" : " off") + '"><small>' + (S.dex.foes[k] ? esc(nm(ENEMIES[k].n)) : "？？？") + "</small></span>").join("");
  openPanel('<div class="hc-head"><b class="ttl">📖 ' + X("ずかん", "Collection", "图鉴", "도감") + "</b>" + close + "</div>" + "<h4>" + X("ヒーロー", "Heroes", "英雄", "히어로") + " " + POOL.filter((p) => owned.has(p[0])).length + "/" + POOL.length + "</h4><div class='dxg'>" + hh + "</div><h4>" + X("ノイズの なかま", "Noise monsters", "噪音怪物", "노이즈 몬스터") + " " + Object.keys(S.dex.foes).length + "/" + Object.keys(ENEMIES).length + "</h4><div class='dxg'>" + ff + "</div><div class='meta'>" + X("ヒーローは ぼうけんで ボスを たおすと なかまに なるよ。 じぶんで つくった ヒーローは ずかんの わくには かぞえません。", "Defeat bosses to invite new heroes. Heroes you make yourself aren't counted in these slots.", "击败首领可邀请新英雄。自己创建的英雄不计入图鉴格子。", "보스를 쓰러뜨리면 새 히어로가 와요. 직접 만든 히어로는 칸에 포함되지 않아요.") + "</div>");
}
// ---------- きょうの おしらせ・行事の カレンダー ----------
export function openNotice(list, auto){
  const now = today(), list2 = list || noticesFor(S, S.heroes, now);
  const cards = list2.map((n) => '<div class="notice"><div class="ni">' + n.icon + '</div><div class="nt"><b>' + esc(n.title) + "</b><p>" + esc(n.body) + "</p>" + (n.stats ? '<p class="meta">' + esc(n.stats) + "</p>" : "") + (n.got ? '<p class="gift">🎁 ' + esc(n.got) + "</p>" : "") + "</div></div>").join("");
  const cal = "<h4>📅 " + X("行事の カレンダー", "Seasons", "活动日历", "행사 달력") + "</h4><div class='cal'>" + calendarRows().map((r) => "<div class='cr" + (r[2] === PERIOD_NAME[periodOf(now)]() ? " on" : "") + "'><span>" + r[0] + "</span><b>" + r[2] + "</b><small>" + r[1] + "</small></div>").join("") + "</div>";
  openPanel('<div class="hc-head"><b class="ttl">📢 ' + X("おしらせ", "News", "通知", "알림") + "</b>" + close + "</div>" + (cards || '<div class="meta">' + X("きょうの おしらせは ありません。いまは " + PERIOD_NAME[periodOf(now)]() + "の 景色だよ。", "No special news today. The island shows " + PERIOD_NAME[periodOf(now)]() + " scenery.", "今天没有特别通知。现在是" + PERIOD_NAME[periodOf(now)]() + "景色。", "오늘은 특별한 알림이 없어요. 지금은 " + PERIOD_NAME[periodOf(now)]() + " 풍경이에요.") + "</div>") + (auto ? "" : cal) + '<div class="btnrow">' + b("close", "OK") + "</div>" + (auto ? cal : ""), "noticeBox");
}
export function openNews(){
  openPanel('<div class="hc-head"><b class="ttl">📰 ' + X("ひろばニュース", "Plaza News", "广场新闻", "광장 뉴스") + "</b>" + close + "</div><div class='list'>" + (S.news.length ? S.news.map((n) => "<div class='news'><small>Day " + n.d + "</small> " + esc(n.t) + "</div>").join("") : "<div class='meta'>" + X("まだ ニュースは ありません", "No news yet.", "暂无新闻", "아직 뉴스가 없어요") + "</div>") + "</div>");
}
export function openHelp(){
  openPanel('<div class="hc-head"><b class="ttl">❓ ' + X("あそびかた", "How to play", "玩法", "게임 방법") + "</b>" + close + "</div>" +
    "<div class='help'><p>🏝️ " + X("しまの ヒーローを タップすると、はなす・ごはん・うたう・パーティに いれる が できるよ。ヒーローごとに こえ（おとこ・おんな・あかちゃん）・くちぐせ・せいかく・すきな うたが ちがうよ。", "Tap a hero on the island to talk, feed, sing or add to your party. Every hero has its own voice (male, female or baby), catchphrase, personality and favorite song.", "点击岛上的英雄可以聊天、喂食、唱歌、加入队伍。每位英雄都有自己的声音（男、女、宝宝）、口头禅、性格和喜欢的歌。", "섬의 히어로를 탭하면 대화·밥·노래·파티 편성을 할 수 있어요. 히어로마다 목소리(남·여·아기), 말버릇, 성격, 좋아하는 노래가 달라요.") + "</p>" +
    "<p>✨ " + X("「つくる」で じぶんだけの ヒーローを つくれるよ（なまえ・かお・ふく・せいべつ・こえ・くちぐせ・うた）。じぶんで うった くちぐせも 声で 言うよ。さべつの ことば・電話番号・URL・虫の ことばは だめ。", "Use “Create” to make your own hero (name, face, outfit, gender, voice, catchphrase, song). Your own catchphrase is spoken aloud. Slurs, phone numbers, URLs and bug words are blocked.", "用“创建”打造自己的英雄（名字、脸、服装、性别、声音、口头禅、歌曲）。自己输入的口头禅也会读出来。歧视用语、电话号码、网址和虫子词语不可用。", "‘만들기’로 나만의 히어로를 만들 수 있어요(이름·얼굴·옷·성별·목소리·말버릇·노래). 직접 쓴 말버릇도 소리 내어 말해요. 차별어·전화번호·URL·벌레 단어는 안 돼요.") + "</p>" +
    "<p>⚔️ " + X("「ぼうけん」で パーティ（4にんまで）を くんで ノイズと たたかおう。たたかう・とくぎ・うたう・ぼうぎょ・どうぐ・にげる。なかよしの ヒーローは きずなコンボが でるよ。ボスを たおすと あたらしい なかまが ふえる！", "Form a party (up to 4) in “Adventure” and fight the Noise: attack, skills, sing, guard, items, flee. Close friends can chain bond combos. Beating bosses brings new friends!", "在“冒险”中组队（最多4人）对抗噪音：攻击、技能、唱歌、防御、道具、逃跑。好友之间会触发羁绊连击。击败首领可获得新伙伴！", "‘모험’에서 파티(최대 4명)를 짜 노이즈와 싸워요. 공격·특기·노래·방어·도구·도망. 친한 친구는 우정 콤보가 나와요. 보스를 쓰러뜨리면 새 동료가 생겨요!") + "</p>" +
    "<p>🍙 " + X("ヒーローは おなかが すくよ。ごはんを あげると なかよしが あがって、たたかいでも つよくなる！", "Heroes get hungry. Feeding them raises friendship and makes them stronger in battle!", "英雄会肚子饿。喂食能增进好感，战斗中也会更强！", "히어로는 배가 고파져요. 밥을 주면 친밀도가 오르고 전투에서도 강해져요!") + "</p>" +
    "<p>📅 " + X("しまの 景色は 季節で かわるよ（クリスマス・年末・お正月・冬・春・夏・秋）。12月1日〜25日は クリスマスの 曲。行事の日は 📢おしらせ が出て、プレゼントや お年玉も もらえるよ。ヒーローや あなたの 生年月日を とうろくすると、たんじょうびに おいわいするよ。", "The island changes with the seasons. Christmas music plays Dec 1–25. On event days a 📢 notice appears with presents. Register birthdays to celebrate them.", "岛上景色随季节变化。12月1日〜25日播放圣诞音乐。活动日会出现📢通知并赠送礼物。登记生日后会为你庆祝。", "섬의 풍경은 계절에 따라 바뀌어요. 12월 1~25일은 크리스마스 음악. 행사 날에는 📢 알림과 선물이 있어요. 생일을 등록하면 축하해 줘요.") + "</p>" +
    "<p class='meta'>" + X("このゲームの 絵・名前・ことばは ぜんぶ ARE の オリジナルです。ほかの ゲームの 名前や 絵は つかっていません。音楽は ARE の 曲と、クリスマスは 昔からの クリスマスの 曲を ARE が 演奏した ものです。声は Kokoro（AI音声）で つくりました。", "All art, names and text are original to ARE. Music: ARE’s own tracks, plus traditional Christmas tunes performed by ARE. No characters or assets from other games are used. Voices are made with Kokoro (AI voice).", "画面、名字和文字均为ARE原创。音乐为ARE的曲目，圣诞节播放由ARE演奏的传统圣诞歌曲。未使用其他游戏的角色或素材。声音由Kokoro（AI语音）制作。", "그림·이름·글은 모두 ARE 오리지널이에요. 음악은 ARE의 곡과, 크리스마스에는 ARE가 연주한 옛 크리스마스 곡이에요. 다른 게임의 캐릭터·소재는 쓰지 않았어요. 목소리는 Kokoro(AI 음성)예요.") + "</p></div>");
}
export function openSettings(){
  if(!ui.birthDraft) ui.birthDraft = birthParts(S.birth);
  const sl = (k, label) => "<label class='sl'>" + label + ' <input type="range" min="0" max="1" step="0.05" value="' + S.vol[k] + '" data-vol="' + k + '"></label>';
  openPanel('<div class="hc-head"><b class="ttl">⚙️ ' + X("せってい", "Settings", "设置", "설정") + "</b>" + close + "</div>" + sl("bgm", "🎵 " + X("おんがく", "Music", "音乐", "음악")) + sl("sfx", "🔔 " + X("こうかおん", "Effects", "音效", "효과음")) + sl("voice", "🗣️ " + X("こえ", "Voice", "声音", "목소리")) +
    '<div class="fld"><label>🎂 ' + X("あなたの 生年月日（たんじょうびに おいわいするよ）", "Your birthday (we’ll celebrate it)", "你的出生日期（生日时会庆祝）", "나의 생년월일(생일에 축하해요)") + "</label>" + birthFields("me", ui.birthDraft) + '<div class="meta" id="birthMsg">' + (S.birth ? "✅ " + X("とうろくずみ：", "Saved: ", "已登记：", "등록됨: ") + birthText(S.birth) : X("まだ とうろく していません", "Not registered yet", "尚未登记", "아직 등록 전")) + "</div></div>" +
    '<div class="btnrow">' + b("voiceT", (S.voiceOn ? "🗣️ ON" : "🔇 OFF"), null, S.voiceOn ? "on" : "") + "</div><div class='btnrow'>" + LANGS.map((l, i) => b("lang", {ja: "日本語", en: "English", zh: "中文", ko: "한국어"}[l], {i}, S.lang === i ? "on" : "")).join("") + "</div>" +
    "<div class='btnrow'>" + b("help", "❓ " + X("あそびかた", "How to play", "玩法", "게임 방법"), null, "sub") + b("reset", "🗑️ " + X("さいしょから やりなおす", "Reset all data", "重新开始", "처음부터 다시"), null, "sub") + "</div><div class='meta'>" + X("データは この 端末の ブラウザにだけ ほぞん されます。", "Data is saved only in this browser on this device.", "数据仅保存在此设备的浏览器中。", "데이터는 이 기기의 브라우저에만 저장돼요.") + "</div>");
}
// ---------- ヒーローを つくる ----------
export const mk = {h: null, editId: null, onDone: null};
const sw = (arr, sel, key) => arr.map((c, i) => '<button type="button" class="swatch' + (i === sel ? " on" : "") + '" style="background:' + c + '" data-act="mk" data-k="' + key + '" data-v="' + i + '"></button>').join("");
const stepper = (key, label, val, n, names) => '<div class="fld"><label>' + label + '</label><div class="step">' + b("mk", "◀", {k: key, v: (val + n - 1) % n}, "sm") + "<span>" + (names ? nm(names[val]) : (val + 1) + "/" + n) + "</span>" + b("mk", "▶", {k: key, v: (val + 1) % n}, "sm") + "</div></div>";
export function startMaker(editId, onDone){
  mk.editId = editId || null; mk.onDone = onDone || null;
  if(editId){ const h = hero(editId); mk.h = JSON.parse(JSON.stringify(h)); }
  else { const r = (n) => Math.floor(Math.random() * n); mk.h = {id: "__maker", name: "", yomi: "", sex: "n", voice: "m", look: {age: "a", hair: r(8), hairC: r(10), skin: r(6), cloth: r(10), clothT: r(5), eyes: r(5), acc: 0, irisC: "#3a8cf0"}, pers: r(6), cls: "hero", catch: r(24), catchFree: "", catchYomi: "", song: "s" + (1 + r(4)), lv: 1, love: 40}; }
  mk.h.birthDraft = birthParts(mk.h.birth);
  ui.actions.makerPreview();
  paintMaker();
}
export function paintMaker(msg){
  const h = mk.h, L = h.look, baby = h.voice === "b";
  const classes = baby ? ["baby"] : ["hero", "mage", "guard", "healer", "singer"];
  if(baby){ h.cls = "baby"; L.age = "b"; } else { if(h.cls === "baby") h.cls = "hero"; if(L.age === "b") L.age = "a"; }
  const cat = h.catch >= 0 ? window.HC_LINES.CATCH[h.catch] : h.catchFree;
  openPanel('<div class="hc-head"><b class="ttl">✨ ' + (mk.editId ? X("ヒーローを かえる", "Edit hero", "修改英雄", "히어로 바꾸기") : X("ヒーローを つくる", "Create a hero", "创建英雄", "히어로 만들기")) + "</b>" + b("mkrand", "🎲", null, "sm") + b("mkcancel", "✖", null, "sub") + "</div>" +
    (msg ? '<div class="warn">' + esc(msg) + "</div>" : "") +
    '<div class="fld"><label>' + X("なまえ（8もじまで）", "Name (max 8)", "名字（最多8字）", "이름(최대 8자)") + '</label><input id="mkName" maxlength="8" value="' + esc(h.name) + '" autocomplete="off"></div>' +
    '<div class="fld"><label>' + X("よみがな（こえで よむ とき つかう）", "Reading in kana (used for the voice)", "假名读音（用于语音）", "읽는 법(가나, 음성용)") + '</label><input id="mkYomi" maxlength="12" value="' + esc(h.yomi) + '" placeholder="' + X("ひらがな", "hiragana", "平假名", "히라가나") + '" autocomplete="off"></div>' +
    '<div class="fld"><label>' + X("せいべつ", "Gender", "性别", "성별") + '</label><div class="seg">' + ["m", "f", "n"].map((s) => b("mk", sexName(s), {k: "sex", v: s}, h.sex === s ? "on" : "")).join("") + "</div></div>" +
    '<div class="fld"><label>' + X("こえ（Kokoro）", "Voice (Kokoro)", "声音（Kokoro）", "목소리(Kokoro)") + '</label><div class="seg">' + ["m", "f", "b"].map((v) => b("mk", voiceName(v), {k: "voice", v}, h.voice === v ? "on" : "")).join("") + b("mkvoice", "▶", null, "sm") + "</div></div>" +
    '<div class="fld"><label>🎂 ' + X("生年月日（えらばなくても OK）", "Birthday (optional)", "出生日期（可不填）", "생년월일(선택)") + "</label>" + birthFields("mk", h.birthDraft || birthParts(h.birth)) + "</div>" +
    stepper("hair", X("かみがた", "Hair style", "发型", "머리 모양"), L.hair, HAIRS) + '<div class="fld"><label>' + X("かみの いろ", "Hair color", "发色", "머리 색") + '</label><div class="sws">' + sw(HAIRC, L.hairC, "hairC") + "</div></div>" +
    '<div class="fld"><label>' + X("はだの いろ", "Skin", "肤色", "피부색") + '</label><div class="sws">' + sw(SKINS, L.skin, "skin") + "</div></div>" +
    stepper("eyes", X("め", "Eyes", "眼睛", "눈"), L.eyes, EYES) +
    stepper("clothT", X("ふく", "Outfit", "服装", "옷"), L.clothT, 6, CLOTHS) + '<div class="fld"><label>' + X("ふくの いろ", "Outfit color", "服装颜色", "옷 색") + '</label><div class="sws">' + sw(CLOTHC, L.cloth, "cloth") + "</div></div>" +
    stepper("acc", X("アクセサリー", "Accessory", "配饰", "액세서리"), L.acc, 7, ACCS) +
    (baby ? "" : '<div class="fld"><label>' + X("としごろ", "Age", "年龄", "나이") + '</label><div class="seg">' + [["k", X("こども", "Kid", "孩子", "어린이")], ["a", X("おとな", "Adult", "大人", "어른")]].map((a) => b("mk", a[1], {k: "age", v: a[0]}, L.age === a[0] ? "on" : "")).join("") + "</div></div>") +
    '<div class="fld"><label>' + X("せいかく", "Personality", "性格", "성격") + '</label><div class="seg wrap">' + PERS.map((p, i) => b("mk", nm(p.n), {k: "pers", v: i}, h.pers === i ? "on" : "")).join("") + "</div></div>" +
    '<div class="fld"><label>' + X("しょくぎょう（RPG）", "Class (RPG)", "职业（RPG）", "직업(RPG)") + '</label><div class="seg wrap">' + classes.map((c) => b("mk", CLASSES[c].icon + nm(CLASSES[c].n), {k: "cls", v: c}, h.cls === c ? "on" : "")).join("") + "</div></div>" +
    '<div class="fld"><label>' + X("くちぐせ", "Catchphrase", "口头禅", "말버릇") + ' <small>“' + esc(cat) + '”</small></label><div class="step">' + b("mk", "◀", {k: "catch", v: ((h.catch < 0 ? 0 : h.catch) + 23) % 24}, "sm") + "<span>" + (h.catch < 0 ? X("じぶんで うつ", "Custom", "自定义", "직접 입력") : (h.catch + 1) + "/24") + "</span>" + b("mk", "▶", {k: "catch", v: ((h.catch < 0 ? 0 : h.catch) + 1) % 24}, "sm") + b("mkcatch", "▶️", null, "sm") + "</div>" +
      '<div class="step"><input id="mkCatch" maxlength="14" placeholder="' + X("じぶんの くちぐせ（漢字も OK）", "Your own (any words)", "自己的口头禅（可用汉字）", "나만의 말버릇(자유롭게)") + '" value="' + esc(h.catch < 0 ? h.catchFree : "") + '">' + b("mk", "OK", {k: "catchfree", v: 1}, "sm") + "</div>" +
      '<div class="step"><input id="mkCatchYomi" maxlength="20" autocomplete="off" aria-label="' + X("くちぐせの よみがな", "Catchphrase reading", "口头禅读音", "말버릇 읽는 법") + '" placeholder="' + X("漢字や英語なら よみがな（声になる）", "Kana reading (for the voice)", "假名读音（用于语音）", "가나 읽기(음성용)") + '" value="' + esc(h.catch < 0 ? h.catchYomi || "" : "") + '"></div></div>' +
    '<div class="fld"><label>' + X("すきな うた", "Favorite song", "喜欢的歌", "좋아하는 노래") + '</label><div class="seg wrap">' + Object.keys(SONG_FX).map((k) => b("mk", SONG_FX[k].icon + nm(SONG_FX[k].n), {k: "song", v: k}, h.song === k ? "on" : "")).join("") + b("mksong", "▶", null, "sm") + "</div></div>" +
    '<div class="btnrow">' + b("mkdone", "✅ " + X("けってい！", "Done!", "完成！", "완료!")) + "</div>", "maker", !msg && mk._keep !== false);
}
export function readMakerInputs(){ const n = $("mkName"), y = $("mkYomi"), c = $("mkCatch"); if(n) mk.h.name = n.value; if(y) mk.h.yomi = y.value; if(c) mk._catchInput = c.value; const cy = $("mkCatchYomi"); if(cy) mk._catchYomi = cy.value; document.querySelectorAll('select[data-birth="mk"]').forEach((el) => { mk.h.birthDraft = mk.h.birthDraft || {}; mk.h.birthDraft[el.dataset.part] = el.value; }); }
export function validateMaker(){
  readMakerInputs(); const h = mk.h; h.name = clean(h.name, 8); h.yomi = clean(h.yomi, 12).replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  if(!h.name) return X("なまえを いれてね", "Please enter a name.", "请输入名字", "이름을 입력해 주세요");
  const birth = birthFrom(h.birthDraft || birthParts(h.birth)); if(birth === null) return birthNg(); h.birth = birth;
  const kid = {kid: isKid(h)}, kidNg = X("こどもや 赤ちゃんの キャラには、下ネタは つかえないよ", "Child and baby characters can’t use dirty words.", "儿童和婴儿角色不能使用下流话", "어린이·아기 캐릭터는 야한 말을 쓸 수 없어요");
  const r1 = ngCheck(h.name, kid); if(!r1.ok) return r1.why === "kid" ? kidNg : X("その なまえは つかえません。べつの なまえに してね", "That name can’t be used. Please pick another.", "这个名字不能使用，请换一个", "그 이름은 쓸 수 없어요. 다른 이름으로 해 주세요");
  if(h.yomi){ const r2 = ngCheck(h.yomi, kid); if(!r2.ok) return r2.why === "kid" ? kidNg : X("その よみがなは つかえません", "That reading can’t be used.", "这个读音不能使用", "그 읽는 법은 쓸 수 없어요"); }
  if(h.catch < 0){
    h.catchYomi = clean(h.catchYomi, 20).replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    if(h.catchYomi){ const r4 = ngCheck(h.catchYomi, kid); if(!r4.ok) return r4.why === "kid" ? kidNg : X("その くちぐせは つかえません", "That catchphrase can’t be used.", "这个口头禅不能使用", "그 말버릇은 쓸 수 없어요"); }
    if(h.catchYomi && !/^[ぁ-ゖー！!？?、。〜～・ ]*$/.test(h.catchYomi)) return X("くちぐせの よみがなは ひらがなで いれてね", "Catchphrase reading: kana only.", "口头禅读音请用假名", "말버릇 읽기는 가나로 써 주세요");
  }
  if(h.catch < 0){ const r3 = ngCheck(h.catchFree, kid); if(!h.catchFree || !r3.ok) return r3.why === "kid" ? kidNg : X("その くちぐせは つかえません", "That catchphrase can’t be used.", "这个口头禅不能使用", "그 말버릇은 쓸 수 없어요"); }
  if(!/^[ぁ-ゖー]*$/.test(h.yomi)) return X("よみがなは ひらがなで いれてね", "Reading: hiragana only.", "读音请用平假名", "읽는 법은 히라가나로 써 주세요");
  if(!h.yomi && /^[ぁ-ゖァ-ヺー]+$/.test(h.name)) h.yomi = h.name.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  return "";
}
