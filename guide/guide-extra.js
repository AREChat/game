/* ARE GAMES 攻略ガイド：トップページ用の まとめ（4か国語：ja / en / zh / ko）
   ・PICKS＝おすすめ（場面ごと）／ START＝はじめての人の入口／ GLOSS＝用語集／ BASICS＝ゲーム共通の基本
   書いてあるのは、ゲームの中の案内・説明・README にあることだけです（かってな うわさや、できないことは 書かない）。
   ふやすとき：PICKS・GLOSS に 1つ 足すだけ（games は ゲームid の配列）。 */
(function(){
  "use strict";
  function T(ja, en, zh, ko){ return {ja: ja, en: en, zh: zh, ko: ko}; }

  var PICKS = [
    {id: "story", emoji: "📖", name: T("じっくり物語を楽しみたい", "Settle in for a story", "想慢慢享受剧情", "차분히 이야기를 즐기고 싶어요"),
      games: ["are-quest", "quest2-3", "starweaver"],
      why: T("セーブをしながら最後まで見とどけるゲームです。「ARE」→「ARE QUEST 2・3」→「星紡ぎの旅人」の順がおすすめです。",
        "Games you save as you go and see through to the end. The suggested order is “ARE” → “ARE QUEST 2 & 3” → “Star Weaver”.",
        "边存档边把故事看到最后的游戏。推荐顺序：“ARE”→“ARE QUEST 2・3”→“织星旅人”。",
        "저장하면서 끝까지 즐기는 게임이에요. “ARE” → “ARE QUEST 2·3” → “별을 잇는 나그네” 순서를 추천해요.")},
    {id: "short", emoji: "⏱️", name: T("すきま時間に", "In a spare minute", "利用碎片时间", "짬짬이 시간에"),
      games: ["offline", "game11"],
      why: T("OFFLINE PARADISE は1回30秒〜1分で遊べます。ルール・ルーレットは1回が10秒ほどです。",
        "OFFLINE PARADISE plays in 30 seconds to 1 minute per round, and Rule Roulette is about 10 seconds per round.",
        "OFFLINE PARADISE 每局30秒~1分钟，规则轮盘每局约10秒。",
        "OFFLINE PARADISE는 1판 30초~1분, 룰 룰렛은 1판 10초쯤이에요.")},
    {id: "brain", emoji: "🧠", name: T("あたまを使いたい", "Use your head", "想动动脑筋", "머리를 쓰고 싶어요"),
      games: ["mystery", "blocks", "game10", "game11"],
      why: T("推理・落ちもの・タイムループ・ことばのパズルがそろっています。むずかしさを選べるものは、まず やさしいほうから。",
        "Deduction, falling blocks, time-loop and word puzzles. Where you can pick a difficulty, start with the easy one.",
        "有推理、落物、时间循环和文字谜题。可选难度的游戏，建议先从简单的开始。",
        "추리, 낙하 퍼즐, 타임루프, 단어 퍼즐이 있어요. 난이도를 고를 수 있으면 쉬운 것부터 해보세요.")},
    {id: "action", emoji: "⚡", name: T("体を動かして スカッと", "Fast and exciting", "想痛快地操作", "시원하게 몸을 움직이고 싶어요"),
      games: ["game12", "game9", "game15", "game8"],
      why: T("3Dアクション・シューティング・リズム・レースなど、反射神経と手ごたえを楽しむゲームです。",
        "3D action, shooting, rhythm and racing. Games for quick reflexes and a satisfying feel.",
        "3D动作、射击、节奏、竞速等，享受反应与手感的游戏。",
        "3D 액션, 슈팅, 리듬, 레이스 등 반사신경과 손맛을 즐기는 게임이에요.")},
    {id: "card", emoji: "🃏", name: T("カードで遊びたい", "Play cards", "想玩纸牌", "카드로 놀고 싶어요"),
      games: ["card", "daifugo"],
      why: T("デッキを選んでCPUと戦う「ARE CARD」と、ルールを自由に変えられる「大富豪」があります。",
        "“ARE CARD” (pick a deck and fight the CPU) and “Daifugo”, where you can freely change the rules.",
        "有选牌组对战CPU的“ARE CARD”，和可以自由修改规则的“大富豪”。",
        "덱을 골라 CPU와 싸우는 “ARE CARD”와 규칙을 자유롭게 바꾸는 “대부호”가 있어요.")},
    {id: "park", emoji: "🎡", name: T("歩いてまわるテーマパーク", "Stroll a theme park", "漫步游览主题乐园", "걸어서 도는 테마파크"),
      games: ["dream"],
      why: T("15のアトラクションにのってスタンプを集め、全制覇をめざします。",
        "Ride 15 attractions, collect stamps and aim to clear them all.",
        "乘坐15个游乐项目收集印章，目标是全部制霸。",
        "15개 어트랙션을 타며 스탬프를 모아 전부 정복해 보세요.")},
    {id: "life", emoji: "🌱", name: T("人生・育成をやってみたい", "Life and training sims", "想玩人生・养成", "인생·육성을 해보고 싶어요"),
      games: ["game13", "game14"],
      why: T("1年＝52週を過ごす「20歳の冒険」と、90日でファンをふやす「人気者になろう」です。どちらも20歳以上向けです。",
        "“Adventure at Twenty” (spend 52 weeks) and “Become a Star” (grow your fans in 90 days). Both are for ages 20+.",
        "度过1年＝52周的“二十岁的冒险”，和90天内增加粉丝的“成为人气明星”。两者均面向20岁以上。",
        "1년=52주를 보내는 “스무 살의 모험”과 90일 동안 팬을 늘리는 “인기인이 되자”예요. 둘 다 20세 이상용이에요.")},
    {id: "nosignal", emoji: "📴", name: T("電波がなくても遊びたい", "Play without a signal", "没有信号也想玩", "신호가 없어도 놀고 싶어요"),
      games: ["offline", "dream"],
      why: T("OFFLINE PARADISE は電波がなくても遊べます。そのほかのゲームも、各ページの「ダウンロード」で あらかじめ端末に保存できます。",
        "OFFLINE PARADISE plays without a signal. Other games can be saved to your device beforehand with the download box on each page.",
        "OFFLINE PARADISE 没有信号也能玩。其他游戏也可以用各页面的“下载”提前保存到设备中。",
        "OFFLINE PARADISE는 신호가 없어도 즐길 수 있어요. 다른 게임도 각 페이지의 “다운로드”로 미리 기기에 저장할 수 있어요.")}
  ];

  /* はじめての人：さいしょの1本（それぞれ、ゲームの中の案内にある「まずは〜」） */
  var FIRST = [
    {game: "are-quest", why: T("RPGなら、まずここから。セーブは3つ、自動戦闘と自動レベル上げが使えます。", "For RPGs, start here. 3 save slots, with auto-battle and auto-leveling.", "想玩RPG就从这里开始。3个存档位，可用自动战斗和自动升级。", "RPG라면 여기부터. 저장 3칸, 자동 전투와 자동 레벨업을 쓸 수 있어요.")},
    {game: "offline", why: T("1回30秒〜1分。「ルーレットではじめる」か「えらんであそぶ」で始められます。", "30 seconds to 1 minute a round. Start with “Roulette” or “Pick a game”.", "每局30秒~1分钟。可以从“轮盘开始”或“选择游戏”开始。", "1판 30초~1분. “룰렛으로 시작”이나 “골라서 하기”로 시작해요.")},
    {game: "blocks", why: T("むずかしさは「やさしい・ふつう・むずかしい」から。まずは「やさしい」で動きになれましょう。", "Pick Easy, Normal or Hard. Get used to the controls on Easy first.", "难度可选“简单・普通・困难”。先用“简单”熟悉操作。", "난이도는 쉬움·보통·어려움 중에서. 먼저 “쉬움”으로 익혀 보세요.")},
    {game: "mystery", why: T("むずかしさを上げると表が8×8になります。まず4×4でコツをつかみましょう。", "A higher difficulty makes the grid 8×8. Learn the knack on 4×4 first.", "提高难度后表格会变成8×8。先用4×4掌握窍门。", "난이도를 올리면 표가 8×8이 돼요. 먼저 4×4로 요령을 익혀요.")}
  ];

  /* はじめの手順（どのゲームでも共通で言えること） */
  var STEPS = [
    {t: T("ゲームをえらぶ", "Pick a game", "选择游戏", "게임 고르기"),
     d: T("「おすすめ」か「ジャンル」から気になるゲームを見つけて、そのゲームのページをひらきます。ページの上の「このゲームで遊ぶ」で始められます。",
       "Find a game you like in “Picks” or “Genres” and open its page. Start it with “Play this game” at the top.",
       "从“推荐”或“类型”中找到感兴趣的游戏并打开它的页面，点页面上方的“玩这个游戏”即可开始。",
       "“추천”이나 “장르”에서 마음에 드는 게임을 찾아 페이지를 열어요. 위의 “이 게임 하기”로 시작해요.")},
    {t: T("あそびかたを見る", "Check how to play", "查看玩法", "플레이 방법 보기"),
     d: T("各ゲームのページに、そうさ・コツ・やりこみがあります。ゲームの中の「あそびかた」ボタンや、「はじめての案内をもういちど見る」も使えます。",
       "Each game page lists controls, tips and extras. You can also use the in-game “How to play” button and “Show the first-time guide again”.",
       "各游戏页面都有操作、窍门和进阶玩法。也可以使用游戏内的“玩法”按钮和“再看一次首次玩法说明”。",
       "각 게임 페이지에 조작, 요령, 도전 요소가 있어요. 게임 안의 “플레이 방법” 버튼과 “처음 안내 다시 보기”도 쓸 수 있어요.")},
    {t: T("こまめにセーブ", "Save often", "经常存档", "자주 저장하기"),
     d: T("RPGのゲームは、こまめにセーブしましょう。ほかのゲームに切りかえるときも、先にセーブします。",
       "Save often in the RPGs, and save before switching to another game.",
       "RPG类游戏请经常存档，切换到其他游戏前也请先存档。",
       "RPG 게임은 자주 저장해요. 다른 게임으로 바꾸기 전에도 먼저 저장해요.")},
    {t: T("好みの操作にする", "Set the controls you like", "调成顺手的操作", "취향대로 조작 설정"),
     d: T("ゲームパッド・キーボード・タッチで遊べます。ボタンは「🎮」から自由に変えられます。",
       "Play with a gamepad, keyboard or touch. Rebind the buttons from the “🎮” menu.",
       "可用手柄、键盘或触屏游玩。按键可在“🎮”中自由修改。",
       "게임패드, 키보드, 터치로 즐길 수 있어요. 버튼은 “🎮”에서 자유롭게 바꿀 수 있어요.")},
    {t: T("電波がないときのために", "Prepare for no signal", "为没有信号时做准备", "신호가 없을 때를 위해"),
     d: T("ゲームのページの「ダウンロード」で、画像や音を端末に保存できます。この一覧ページの下の「ぜんぶ」から まとめて保存もできます。",
       "Use the download box on a game page to save its images and sounds to your device. You can also save everything from “All games” at the bottom of this index.",
       "在游戏页面的“下载”中可以把图片和声音保存到设备。也可以用本目录页下方的“全部”一次保存。",
       "게임 페이지의 “다운로드”로 이미지와 소리를 기기에 저장할 수 있어요. 이 목록 아래의 “전체”로 한꺼번에 저장할 수도 있어요.")}
  ];

  /* 用語集（ゲームの中の案内にあることだけ。games＝その ことばが 出る ゲームid） */
  var GLOSS = [
    {k: T("セーブスロット", "Save slot", "存档位", "저장 칸"), games: ["are-quest"],
     d: T("セーブを入れておく場所。「ARE」には3つあり、大きな場面の前は べつのスロットにも残しておくと やり直しやすくなります。", "A place to keep a save. “ARE” has 3; keeping an extra save in another slot before a big scene makes retrying easy.", "存放存档的位置。“ARE”有3个，大场景前在别的位置也留一份存档，想重来时更安心。", "저장을 넣어 두는 칸이에요. “ARE”에는 3칸이 있고, 큰 장면 전에 다른 칸에도 남겨 두면 다시 하기 편해요.")},
    {k: T("自動戦闘・自動レベル上げ", "Auto-battle / auto-leveling", "自动战斗・自动升级", "자동 전투·자동 레벨업"), games: ["are-quest"],
     d: T("「ARE」の戦闘で使える機能。強さが足りないと感じたら、まず自動でレベルを上げましょう。", "Features you can use in battles in “ARE”. If you feel too weak, level up automatically first.", "“ARE”战斗中可用的功能。觉得实力不足时，先用自动升级。", "“ARE”의 전투에서 쓸 수 있는 기능이에요. 약하다고 느끼면 먼저 자동으로 레벨을 올려요.")},
    {k: T("HOLD（ホールド）", "HOLD", "HOLD（暂存）", "HOLD(홀드)"), games: ["blocks"],
     d: T("C／Shift で、使いにくいパーツをとっておく機能。ぴったり合うときに出すと、すきまができません。", "Press C / Shift to set a hard-to-place piece aside and bring it out when it fits, so no gaps form.", "按 C／Shift 可暂存不好放的方块，在合适时再取出，就不会留下空隙。", "C／Shift로 쓰기 어려운 블록을 보관해 두는 기능이에요. 딱 맞을 때 꺼내면 빈틈이 생기지 않아요.")},
    {k: T("けす役・じゃま役", "Clearer / Blocker", "消除方・干扰方", "지우는 역·방해 역"), games: ["blocks"],
     d: T("「けす役」はラインを消し、「じゃま役」はAIがラインを消すのをじゃまします。", "The “Clearer” clears lines; the “Blocker” keeps the AI from clearing lines.", "“消除方”负责消行，“干扰方”负责妨碍AI消行。", "“지우는 역”은 줄을 지우고, “방해 역”은 AI가 줄을 지우는 것을 방해해요.")},
    {k: T("ぶんしん（ゴースト）", "Clone (ghost)", "分身（幽灵）", "분신(고스트)"), games: ["game10"],
     d: T("ボタンの上に立って「ぶんしん」を押すと、いまの動きがゴーストになり、次のループでくりかえしてくれます。ぶんしんが少ないほど ★ がふえます。", "Stand on a button and press Clone: your moves become a ghost that repeats them in the next loop. The fewer clones, the more ★.", "站在按钮上按“分身”，当前的动作会变成幽灵，在下一轮循环中重复。分身越少，★ 越多。", "버튼 위에 서서 “분신”을 누르면 지금의 움직임이 고스트가 되어 다음 루프에서 되풀이해요. 분신이 적을수록 ★이 늘어요.")},
    {k: T("ヒント 💡", "Hint 💡", "提示 💡", "힌트 💡"), games: ["game10", "game11"],
     d: T("まよったときに使える機能です。「ことばクラフト」では「こたえを見る」で答えも見られます。", "A feature to use when you are stuck. In Word Craft you can also view the answer with “Show answer”.", "卡关时可以使用的功能。“文字工坊”中还可用“查看答案”看到答案。", "막혔을 때 쓸 수 있는 기능이에요. “말 크래프트”에서는 “정답 보기”로 답도 볼 수 있어요.")},
    {k: T("ことばクラフト", "Word Craft", "文字工坊", "말 크래프트"), games: ["game11"],
     d: T("下の箱に「ことば」を打つと、それが「もの」になります。ものを使って ⭐ を右側の 🚩 ゴールへ届けます。", "Type a word in the box below and it becomes an object. Use objects to bring the ⭐ to the 🚩 goal on the right.", "在下方的框里输入“词语”，它就会变成“物体”。用物体把 ⭐ 送到右侧的 🚩 终点。", "아래 상자에 말을 입력하면 그게 물건이 돼요. 물건으로 ⭐을 오른쪽 🚩 골로 보내요.")},
    {k: T("パーク", "Perk", "特典（Perk）", "퍼크"), games: ["game11"],
     d: T("「ルール・ルーレット」で4ラウンドごとに1つ選べるごほうびです。", "A reward you can pick one of every 4 rounds in Rule Roulette.", "在“规则轮盘”中每4回合可选一个的奖励。", "“룰 룰렛”에서 4라운드마다 하나 고를 수 있는 보상이에요.")},
    {k: T("本書き・下書き", "Final / Draft marks", "正式填写・草稿", "본 입력·초안"), games: ["mystery"],
     d: T("「本書き」はタップした瞬間に正解かどうかが判定されます。「下書き」は ○？／✕？ のメモで、判定に関係ありません。", "A final mark is judged right away. Draft marks (○? / ✕?) are notes and do not affect judging.", "“正式填写”在点击的瞬间判定对错。“草稿”是 ○？／✕？ 的备忘，不影响判定。", "“본 입력”은 누르는 순간 정답 여부가 판정돼요. “초안”은 ○？／✕？ 메모로 판정과 관계없어요.")},
    {k: T("証言", "Testimony", "证词", "증언"), games: ["mystery"],
     d: T("人の話のこと。「だれが・いつ・なにを」を推理する手がかりです。ひとつだけで決めず、ほかの証言とも つきあわせます。", "What people say, the clues for deducing who, when and what. Do not decide from one; cross-check with the others.", "人物的话，是推理“谁・何时・做了什么”的线索。不要只凭一条决定，要与其他证词对照。", "사람들의 이야기예요. “누가·언제·무엇을”을 추리하는 단서예요. 하나만으로 정하지 말고 다른 증언과 맞춰 봐요.")},
    {k: T("魂ゲージ・旗", "Soul gauge / flag", "魂槽・旗", "혼 게이지·깃발"), games: ["game15"],
     d: T("ポコポコ太鼓で、魂ゲージが旗（クリアライン）をこえたらクリアです。", "In Poko-Poko Drum, you clear the song when the soul gauge passes the flag (clear line).", "在咚咚太鼓中，魂槽超过旗（通关线）即通关。", "포코포코 북에서 혼 게이지가 깃발(클리어 라인)을 넘으면 클리어예요.")},
    {k: T("連打・風船", "Rapid hit / Balloon", "连打・气球", "연타·풍선"), games: ["game15"],
     d: T("🟡 連打は光っている間どちらでもたくさんたたきます。🎈 風船は決まった回数たたくと割れてボーナスになります。", "For a 🟡 rapid hit, tap either side as much as you can while it glows. A 🎈 balloon pops after a set number of hits for a bonus.", "🟡 连打是在发光期间用任意一侧拼命敲。🎈 气球敲够规定次数会破裂并获得奖励。", "🟡 연타는 빛나는 동안 어느 쪽이든 많이 쳐요. 🎈 풍선은 정해진 횟수를 치면 터져서 보너스가 돼요.")},
    {k: T("ノイズ・無双ゲージ", "Noise / Musou gauge", "噪音・无双量表", "노이즈·무쌍 게이지"), games: ["game12"],
     d: T("AREUSO の敵は「ノイズ」です。たくさんたおすと「無双ゲージ」がたまり、囲まれたときの一発逆転に使えます。", "Enemies in AREUSO are “Noise”. Defeat many to fill the Musou gauge, a comeback tool when surrounded.", "AREUSO 的敌人是“噪音”。击败很多敌人会积攒“无双量表”，被包围时可用来一举翻盘。", "AREUSO의 적은 “노이즈”예요. 많이 쓰러뜨리면 “무쌍 게이지”가 차고, 둘러싸였을 때 역전에 쓸 수 있어요.")},
    {k: T("かいひ", "Dodge", "闪避", "회피"), games: ["game12"],
     d: T("B ボタン。一瞬むてきになります。赤い輪（攻撃の予告）が見えたら使いましょう。", "The B button. You are invincible for a moment. Use it when you see a red ring (an attack warning).", "B 键。会有一瞬间的无敌。看到红圈（攻击预告）时使用。", "B 버튼. 잠깐 무적이 돼요. 빨간 고리(공격 예고)가 보이면 써요.")},
    {k: T("安全エリア", "Safe zone", "安全区", "안전 구역"), games: ["game9"],
     d: T("バトルロワイヤルで、だんだんせばまるエリア。外にいるとダメージを受けるので、早めに中へ移動します。", "The area that gradually shrinks in Battle Royale. You take damage outside it, so move in early.", "大逃杀中逐渐缩小的区域。在区域外会受到伤害，所以要早点进入区域内。", "배틀로얄에서 점점 좁아지는 구역이에요. 밖에 있으면 피해를 받으니 일찍 안으로 이동해요.")},
    {k: T("ターン終了", "End turn", "结束回合", "턴 종료"), games: ["card"],
     d: T("自分のターンにカードを出したら「ターン終了」を押します。出せるカードが残っていないか、終える前に確認しましょう。", "Press End Turn after playing your cards. Check you have no playable cards left before you end.", "在自己的回合出完牌后按“结束回合”。结束前请确认没有可出的牌。", "내 차례에 카드를 낸 뒤 “턴 종료”를 눌러요. 끝내기 전에 낼 수 있는 카드가 남았는지 확인해요.")},
    {k: T("ナビ ⭐", "Navi ⭐", "导航 ⭐", "내비 ⭐"), games: ["dream"],
     d: T("ふわふわういている ⭐。次の目的地へ案内してくれます。", "The floating ⭐ that guides you to the next destination.", "飘浮着的 ⭐，会带你前往下一个目的地。", "둥실 떠 있는 ⭐. 다음 목적지로 안내해 줘요.")},
    {k: T("時短チケット", "Time-Saver Ticket", "省时券", "시간 단축 티켓"), games: ["dream"],
     d: T("ふつうに乗るのにコインはいりません。1000コインで、待ち時間やかいせつをとばせます（はじめは10000コイン、新しいアトラクションで+10000）。全制覇のあとはむせいげん。", "Riding costs nothing. 1000 coins skips the wait or narration (start with 10000, +10000 per new attraction). After conquering everything it is unlimited.", "正常乘坐不需要金币。1000金币可跳过等待或讲解（初始10000，每个新设施+10000）。全制霸后无限使用。", "평소 타는 데는 코인이 필요 없어요. 1000코인으로 대기나 해설을 건너뛰어요(처음 10000, 새 어트랙션마다 +10000). 전체 정복 후에는 무제한이에요.")},
    {k: T("スタンプ・全制覇しょうめいしょ", "Stamps / completion certificate", "印章・全制霸证明书", "스탬프·전체 정복 증명서"), games: ["dream"],
     d: T("27この スタンプをすべて集めると「全制覇しょうめいしょ」がもらえます。", "Collect all 27 stamps to receive the completion certificate.", "集齐27个印章后，可获得“全制霸证明书”。", "27개 스탬프를 모두 모으면 “전체 정복 증명서”를 받아요.")},
    {k: T("🪙（コイン）", "🪙 Coins", "🪙（硬币）", "🪙(코인)"), games: ["offline"],
     d: T("OFFLINE PARADISE で遊んだ分たまります。ぜんぶのゲームで共通で、ほかのゲームでも使えます。", "Earned by playing OFFLINE PARADISE. They are shared across all games and can be used in the others too.", "在 OFFLINE PARADISE 中游玩即可获得。全部游戏通用，也能在其他游戏中使用。", "OFFLINE PARADISE에서 놀면 쌓여요. 모든 게임 공통이라 다른 게임에서도 쓸 수 있어요.")},
    {k: T("特訓", "Training", "特训", "특훈"), games: ["game14"],
     d: T("能力をのばす行動。のびると、ミニゲームがやさしくなります。", "An action that raises your skills; as they grow, the mini-games get easier.", "提升能力的行动。能力提升后，小游戏会变简单。", "능력을 키우는 행동이에요. 능력이 늘면 미니게임이 쉬워져요.")},
    {k: T("エンディング（27種類）", "Endings (27)", "结局（27种）", "엔딩(27종)"), games: ["game13"],
     d: T("「20歳の冒険」には27種類のエンディングがあります。ちがう選択で遊ぶと別のエンディングに会えます。", "“Adventure at Twenty” has 27 endings. Make different choices to see different ones.", "“二十岁的冒险”共有27种结局。做出不同选择就能看到别的结局。", "“스무 살의 모험”에는 엔딩이 27종 있어요. 다른 선택을 하면 다른 엔딩을 만나요.")},
    {k: T("ダウンロード（オフライン用）", "Download (for offline)", "下载（离线用）", "다운로드(오프라인용)"), games: ["dream"],
     d: T("画像や音を端末に保存しておく機能。電波がなくても遊びやすくなります。ドリーム・フロンティアは「オフライン準備」を先に押します。", "Saves images and sounds to your device so play is easier without a signal. In Dream Frontier, press “Offline setup” first.", "把图片和声音保存到设备的功能，没有信号时也更容易游玩。梦想前线请先按“离线准备”。", "이미지와 소리를 기기에 저장해 두는 기능이에요. 신호가 없어도 즐기기 쉬워져요. 드림 프런티어는 “오프라인 준비”를 먼저 눌러요.")}
  ];

  window.AREGuideExtra = {PICKS: PICKS, FIRST: FIRST, STEPS: STEPS, GLOSS: GLOSS};
})();
