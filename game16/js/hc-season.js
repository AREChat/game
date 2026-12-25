// ===== ヒーローコレクションRPG：季節と行事（おしらせ・たんじょうび）=====
//  端末の 日付で きまる。テストの ときは window.__hcNow に 日付の 文字を 入れる。
//   12/1〜25 クリスマス ／ 12/26〜31 年末 ／ 1/1〜3 お正月 ／ 1/4〜2月末 冬 ／ 3〜5月 春 ／ 6〜8月 夏 ／ 9〜11月 秋
import {X} from "./hc-text.js";

export const today = () => { const o = window.__hcNow; return o ? new Date(o) : new Date(); };
export const ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export function periodOf(d){
  const m = d.getMonth() + 1, day = d.getDate();
  if(m === 12) return day <= 25 ? "xmas" : "yearend";
  if(m === 1) return day <= 3 ? "newyear" : "winter";
  if(m === 2) return "winter";
  return m <= 5 ? "spring" : m <= 8 ? "summer" : "autumn";
}

// ---------- 生年月日 ----------
export function parseBirth(s){
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); if(!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3], t = new Date(y, mo - 1, d);
  return (t.getFullYear() === y && t.getMonth() === mo - 1 && t.getDate() === d) ? {y, m: mo, d} : null;
}
export function isBirthday(s, now){
  const b = parseBirth(s); if(!b) return false; const m = now.getMonth() + 1, d = now.getDate();
  if(b.m === m && b.d === d) return true;
  return b.m === 2 && b.d === 29 && m === 2 && d === 28 && new Date(now.getFullYear(), 1, 29).getMonth() !== 1;   // 2月29日生まれは、うるう年で ない 年は 2月28日に おいわい
}
export function ageOn(s, now){
  const b = parseBirth(s); if(!b) return null; let a = now.getFullYear() - b.y;
  if(now.getMonth() + 1 < b.m || (now.getMonth() + 1 === b.m && now.getDate() < b.d)) a--;
  return a >= 0 ? a : null;
}
export const birthText = (s) => { const b = parseBirth(s); return b ? X(b.m + "月" + b.d + "日", b.m + "/" + b.d, b.m + "月" + b.d + "日", b.m + "월 " + b.d + "일") : ""; };

// ---------- 季節の 名前 ----------
export const PERIOD_NAME = {
  xmas: () => X("クリスマス", "Christmas", "圣诞节", "크리스마스"),
  yearend: () => X("年末", "Year-end", "年末", "연말"),
  newyear: () => X("お正月", "New Year", "新年", "새해"),
  winter: () => X("冬", "Winter", "冬天", "겨울"),
  spring: () => X("春", "Spring", "春天", "봄"),
  summer: () => X("夏", "Summer", "夏天", "여름"),
  autumn: () => X("秋", "Autumn", "秋天", "가을")
};
export function calendarRows(){
  return [
    ["🎄", X("12月1日〜25日", "Dec 1–25", "12月1日〜25日", "12월 1~25일"), PERIOD_NAME.xmas()],
    ["🎍", X("12月26日〜31日", "Dec 26–31", "12月26日〜31日", "12월 26~31일"), PERIOD_NAME.yearend()],
    ["🌅", X("1月1日〜3日", "Jan 1–3", "1月1日〜3日", "1월 1~3일"), PERIOD_NAME.newyear()],
    ["⛄", X("1月4日〜2月末", "Jan 4 – end of Feb", "1月4日〜2月底", "1월 4일~2월 말"), PERIOD_NAME.winter()],
    ["🌸", X("3月〜5月", "Mar–May", "3月〜5月", "3~5월"), PERIOD_NAME.spring()],
    ["🌻", X("6月〜8月", "Jun–Aug", "6月〜8月", "6~8월"), PERIOD_NAME.summer()],
    ["🍁", X("9月〜11月", "Sep–Nov", "9月〜11月", "9~11월"), PERIOD_NAME.autumn()]
  ];
}

// ---------- きょうの おしらせ ----------
//  gift があるものは、その 年に 1回だけ もらえる（key で おぼえる）
export function noticesFor(S, heroes, now){
  const m = now.getMonth() + 1, d = now.getDate(), y = now.getFullYear(), out = [];
  const bd = (id, name, birth, baby) => {
    if(!isBirthday(birth, now)) return;
    const a = ageOn(birth, now), age = a === null || baby ? "" : X("（" + a + "さい）", " (turning " + a + ")", "（" + a + "岁）", " (" + a + "살)");
    out.push({id: "bd-" + id, icon: "🎂", title: X("おたんじょうび おめでとう！", "Happy birthday!", "生日快乐！", "생일 축하해요!"),
      body: X(name + "の おたんじょうび だよ" + age + "！ みんなで おいわい しよう。", "It’s " + name + "’s birthday" + age + "! Let’s celebrate together.", "今天是" + name + "的生日" + age + "！大家一起庆祝吧。", "오늘은 " + name + "의 생일이에요" + age + "! 다 같이 축하해요."),
      gift: {key: "bd-" + id + "-" + y, coins: 200, food: "feast"}});
  };
  if(S.birth) bd("me", X("あなた", "your", "你", "당신"), S.birth, false);
  heroes.forEach((h) => bd(h.id, h.name, h.birth, h.voice === "b"));

  if(m === 12 && d <= 25){
    const eve = d === 24, day = d === 25;
    out.push({id: "xmas", icon: day ? "🎅" : "🎄",
      title: day ? X("メリークリスマス！", "Merry Christmas!", "圣诞快乐！", "메리 크리스마스!") : eve ? X("クリスマスイブの おしらせ", "Christmas Eve", "平安夜通知", "크리스마스이브 알림") : X("クリスマスの おしらせ", "Christmas news", "圣诞节通知", "크리스마스 알림"),
      body: day ? X("ヒーローたちと すてきな クリスマスを！ クリスマスの 曲は きょうまでだよ。", "Have a wonderful Christmas with your heroes! Today is the last day of the Christmas music.", "和英雄们度过美好的圣诞节吧！圣诞音乐到今天为止。", "히어로들과 멋진 크리스마스 보내요! 크리스마스 음악은 오늘까지예요.")
        : X((eve ? "こんやは クリスマスイブ。" : "") + "しまに クリスマスツリーと 雪が やってきたよ！ ヒーローたちは サンタぼうしで おいわい中。12月25日まで、音楽は クリスマスの 曲だよ。", (eve ? "It’s Christmas Eve. " : "") + "A Christmas tree and snow have come to the island! Heroes are wearing Santa hats. Christmas music plays until Dec 25.", (eve ? "今晚是平安夜。" : "") + "岛上来了圣诞树和雪！英雄们戴上了圣诞帽。圣诞音乐播放到12月25日。", (eve ? "오늘 밤은 크리스마스이브. " : "") + "섬에 크리스마스트리와 눈이 왔어요! 히어로들은 산타 모자를 썼어요. 12월 25일까지 크리스마스 음악이 나와요."),
      gift: {key: "xmas-" + y, coins: 100, food: "cake"}});
  }
  if(m === 12 && d >= 26){
    out.push({id: "yearend", icon: "🎍", title: X("年末年始の おしらせ", "Year-end & New Year news", "年末年初通知", "연말연시 알림"),
      body: X("しまは 年末の かざりつけ中！ 門松、ちょうちん、除夜の鐘、年越しそばの 屋台が 出たよ。1月1日〜3日は お正月の 景色に なって、お年玉も もらえるよ。", "The island is decorated for the year’s end: pine decorations, lanterns, a temple bell and a soba stall. From Jan 1–3 it turns into New Year scenery and you get New Year money!", "岛上正在布置年末装饰：门松、灯笼、除夕钟和荞麦面摊。1月1日〜3日会变成新年景色，还能收到压岁钱！", "섬은 연말 장식 중! 가도마쓰, 초롱, 제야의 종, 해넘이 메밀국수 포장마차가 나왔어요. 1월 1~3일은 새해 풍경이 되고 세뱃돈도 받아요.")});
  }
  if(m === 12 && d === 31){
    const st = S.stats || {};
    out.push({id: "lastday", icon: "🔔", title: X("今年の おわりの おしらせ", "Last day of the year", "今年最后一天", "올해의 마지막 날"),
      body: X(y + "年も きょうで おわり。1年間 ありがとう！ 年が かわったら 新年の おしらせが 出るよ。", y + " ends today. Thank you for a whole year! A New Year message appears when the date changes.", y + "年今天就结束了。感谢这一年！日期变化后会出现新年通知。", y + "년도 오늘로 끝이에요. 1년 동안 고마워요! 날짜가 바뀌면 새해 알림이 나와요."),
      stats: X("これまでの きろく：たたかい " + (st.battles | 0) + "回（勝ち " + (st.wins | 0) + "）・うた " + (st.songs | 0) + "回・おはなし " + (st.talks | 0) + "回・ヒーロー " + heroes.length + "人", "Your record: " + (st.battles | 0) + " battles (" + (st.wins | 0) + " wins), " + (st.songs | 0) + " songs, " + (st.talks | 0) + " chats, " + heroes.length + " heroes", "记录：战斗" + (st.battles | 0) + "次（胜" + (st.wins | 0) + "）・唱歌" + (st.songs | 0) + "次・聊天" + (st.talks | 0) + "次・英雄" + heroes.length + "位", "기록: 전투 " + (st.battles | 0) + "회(승리 " + (st.wins | 0) + ")·노래 " + (st.songs | 0) + "회·대화 " + (st.talks | 0) + "회·히어로 " + heroes.length + "명")});
  }
  if(m === 1 && d <= 3){
    out.push(d === 1 ? {id: "newyear", icon: "🌅", title: X("新年の おしらせ", "Happy New Year!", "新年通知", "새해 알림"),
        body: X("あけまして おめでとう！ " + y + "年も ヒーローたちと たのしい 1年に しよう。", "Happy New Year! Let’s make " + y + " a fun year with your heroes.", "新年快乐！" + y + "年也和英雄们开心度过吧。", "새해 복 많이 받아요! " + y + "년도 히어로들과 즐거운 한 해를!"),
        gift: {key: "ny-" + y, coins: 200}}
      : {id: "newyear", icon: "🎍", title: X("年末年始の おしらせ", "New Year news", "年末年初通知", "연말연시 알림"),
        body: X("お正月の しまを たのしんでね（1月3日まで）。初日の出、鳥居、凧、鏡もちが 出ているよ。", "Enjoy the New Year island until Jan 3: first sunrise, a torii gate, kites and mochi.", "享受新年的小岛吧（到1月3日）：第一缕日出、鸟居、风筝和镜饼。", "1월 3일까지 새해의 섬을 즐겨요: 첫 해돋이, 도리이, 연, 가가미모치."),
        gift: {key: "ny-" + y, coins: 200}});
  }
  return out;
}
