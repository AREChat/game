/* ARE GAMES 攻略サイトの文章（4か国語：ja / en / zh / ko）。
   書いてあるのは、ゲームの中の「あそびかたの案内」と README に あることだけです（かってな うわさや、できないことは 書かない）。
   各ゲーム：goal＝めあて／ctl＝そうさ／tips＝こうりゃくの コツ／ex＝くふう・やりこみ。
   ふやすとき：GUIDE["ゲームid"] = {goal:T(...), ctl:[T(...)], tips:[T(...)], ex:[T(...)]} を 足すだけ。 */
(function(){
  "use strict";
  function T(ja, en, zh, ko){ return {ja: ja, en: en, zh: zh, ko: ko}; }
  var G = {};

  G["are-quest"] = {
    goal: T("過去へタイムスリップして、うばわれたメモリをとりもどす、王道ふうの2D RPGです。",
      "A classic-style 2D RPG: travel back in time and recover the stolen memories.",
      "穿越回过去，夺回被抢走的记忆的王道风格2D RPG。",
      "과거로 타임슬립해 빼앗긴 메모리를 되찾는 정통 스타일의 2D RPG예요."),
    ctl: [
      T("移動：矢印キー／画面のタップ　決定：Enter（コントローラーは A）", "Move: arrow keys / tap the screen. Confirm: Enter (A on a controller).", "移动：方向键/点按屏幕　确定：Enter（手柄为A）", "이동: 방향키/화면 탭　결정: Enter(컨트롤러는 A)"),
      T("「はじめから」で新しく、「つづきから」でセーブの続きを遊べます。", "“New game” starts fresh; “Continue” resumes your save.", "“从头开始”重新玩，“继续”从存档接着玩。", "‘처음부터’로 새로 시작, ‘이어하기’로 저장한 곳부터 이어서 해요.")
    ],
    tips: [
      T("セーブは3つ。大きな場面の前は、べつのスロットにも残しておくと、やり直したいときに安心です。", "There are 3 save slots. Keep a spare save in another slot before big scenes so you can redo them.", "存档位有3个。大场面之前在另一个存档位也留一份，想重来时更安心。", "저장 칸은 3개예요. 큰 장면 전에는 다른 칸에도 저장해 두면 다시 하고 싶을 때 안심이에요."),
      T("戦闘は「自動戦闘」と「自動レベル上げ」が使えます。強さが足りないと感じたら、まず自動でレベルを上げましょう。", "You can use auto-battle and auto-leveling. If you feel underpowered, let auto-leveling raise your level first.", "战斗可以使用“自动战斗”和“自动升级”。觉得实力不够时，先用自动升级。", "전투에는 ‘자동 전투’와 ‘자동 레벨업’을 쓸 수 있어요. 약하다 싶으면 먼저 자동으로 레벨을 올려요."),
      T("わからなくなったら、メニュー（ずかん・いらい など）を開くと、次の手がかりが見つかります。", "When you are stuck, open the menu (encyclopedia, requests, etc.) to find your next lead.", "不知道该做什么时，打开菜单（图鉴、委托等）就能找到下一步线索。", "막히면 메뉴(도감·의뢰 등)를 열어 보세요. 다음 단서를 찾을 수 있어요.")
    ],
    ex: [
      T("「あそびかた」ボタンに、くわしい説明があります。", "The “How to play” button has detailed explanations.", "“玩法”按钮里有详细说明。", "‘플레이 방법’ 버튼에 자세한 설명이 있어요.")
    ]
  };

  G["quest2-3"] = {
    goal: T("ARE QUEST 2・3：名前を入れて、物語を最後まで見とどけるRPGです。第2作から第3作へと、つづく旅をたのしめます。", "ARE QUEST 2 & 3: enter your name and follow the story to the end. The journey continues from the second game to the third.", "ARE QUEST 2・3：输入名字，把故事看到最后的RPG。从第2作到第3作，旅程不断延续。", "ARE QUEST 2·3: 이름을 입력하고 이야기를 끝까지 지켜보는 RPG예요. 2편에서 3편으로 여정이 이어져요."),
    ctl: [
      T("移動：WASD／矢印キー　決定：Space／Enter　スマホは画面のボタン", "Move: WASD / arrow keys. Confirm: Space / Enter. On phones, use the on-screen buttons.", "移动：WASD/方向键　确定：Space/Enter　手机使用屏幕按钮", "이동: WASD/방향키　결정: Space/Enter　스마트폰은 화면 버튼"),
      T("絵がさかさまに見えるときは「がめんの むき」を押します。", "If the picture looks upside down, press “Screen orientation”.", "画面上下颠倒时，请按“画面方向”。", "그림이 거꾸로 보이면 ‘화면 방향’을 눌러요.")
    ],
    tips: [
      T("「そうさの せつめい」を一度見ておくと、ボタンの使い方でまよいません。", "Read “Controls” once and you won't get lost on which button does what.", "先看一遍“操作说明”，就不会搞不清按钮用法。", "‘조작 설명’을 한 번 보면 버튼 사용법이 헷갈리지 않아요."),
      T("続きは「つづきから」。やめるときは、セーブしたかを確かめてから閉じましょう。", "Use “Continue” to resume. Check that you saved before closing.", "继续游戏请选“继续”。关闭前请确认已存档。", "이어서 하려면 ‘이어하기’. 닫기 전에 저장했는지 확인해요."),
      T("ドリーム・フロンティアは、このシリーズのサブストーリーとしても入口があり、単独でも遊べます。", "Dream Frontier can be entered as a side story of this series, and it can also be played on its own.", "梦想前线可以作为本系列的支线故事进入，也可以单独游玩。", "드림 프런티어는 이 시리즈의 서브 스토리로도, 단독으로도 즐길 수 있어요.")
    ],
    ex: []
  };

  G["starweaver"] = {
    goal: T("風の声にみちびかれて、星をつむぐ旅をするアドベンチャーです。", "An adventure where you follow the voice of the wind and weave stars.", "循着风之声，织就星辰的冒险游戏。", "바람의 목소리를 따라 별을 잇는 여행을 하는 어드벤처예요."),
    ctl: [
      T("移動：W A S D／矢印キー（スマホは画面の十字ボタン）", "Move: W A S D / arrow keys (on-screen D-pad on phones).", "移动：W A S D/方向键（手机为屏幕十字键）", "이동: W A S D/방향키(스마트폰은 화면 십자 버튼)"),
      T("「💬 話す」で風の声（ヒント）／光る場所で「調べる」", "“💬 Talk” gives the wind's hints; press “Investigate” at glowing spots.", "“💬 对话”可听风声（提示）；在发光处按“调查”。", "‘💬 말하기’로 바람의 소리(힌트), 빛나는 곳에서 ‘조사하기’")
    ],
    tips: [
      T("まよったら、まず「いまの目標」を見ます。次にやることが出ています。", "When lost, check “Current goal” first. It shows what to do next.", "迷茫时先看“当前目标”，上面写着下一步该做什么。", "막히면 먼저 ‘현재 목표’를 봐요. 다음에 할 일이 나와 있어요."),
      T("光る場所に近づいたら、かならず「調べる」を押してみましょう。", "Whenever you get close to a glowing place, try pressing “Investigate”.", "靠近发光的地方时，一定要按“调查”试试。", "빛나는 곳에 가까이 가면 꼭 ‘조사하기’를 눌러 봐요."),
      T("「保存」「読込」で、いつでも続きから遊べます。ひと区切りごとに保存しましょう。", "“Save” and “Load” let you continue any time. Save at every milestone.", "用“保存”“读取”随时可以接着玩。每个阶段都存一下吧。", "‘저장’·‘불러오기’로 언제든 이어서 할 수 있어요. 한 단계마다 저장해요.")
    ],
    ex: []
  };

  G["mystery"] = {
    goal: T("人の話（証言）から「だれが・いつ・なにを」を推理して、表のマスを正しく埋めると事件解決です。毎回ちがう事件・ちがう登場人物です。", "Deduce who, when and what from the testimonies and fill the table correctly to solve the case. Every case and cast is different.", "根据证词推理“谁、何时、做了什么”，把表格正确填满就破案。每次案件和人物都不同。", "증언에서 ‘누가·언제·무엇을’을 추리해 표를 올바르게 채우면 사건 해결이에요. 매번 다른 사건·다른 등장인물이에요."),
    ctl: [
      T("表のマスをタップ（クリック）して ○ を入れます。「✍ 本書き」と「✎ 下書き」を切りかえます。", "Tap (click) a cell to put a ○. Switch between “✍ Final” and “✎ Draft”.", "点按（点击）表格的格子填入○。可在“✍ 正式填写”和“✎ 草稿”之间切换。", "표의 칸을 탭(클릭)해 ○를 넣어요. ‘✍ 본 쓰기’와 ‘✎ 초안’을 전환해요.")
    ],
    tips: [
      T("まず証言の中から「ぜったいに言える」ものを探します。ひとつ決まると、同じ行・列は自動で ✕ になり、ほかのマスが決めやすくなります。", "Start with testimony you can be certain about. Once a cell is fixed, its row and column turn ✕ automatically, making the rest easier.", "先从证词里找“绝对确定”的信息。一格确定后，同行同列会自动变成✕，其他格子就更好定了。", "먼저 증언 중에서 ‘확실히 말할 수 있는 것’을 찾아요. 한 칸이 정해지면 같은 행·열은 자동으로 ✕가 되어 다른 칸을 정하기 쉬워져요."),
      T("自信がないときは「✎ 下書き」で ○？／✕？ をメモします。下書きは判定に関係ないので、まちがいは増えません。", "When unsure, jot ○? / ✕? in “✎ Draft”. Drafts do not count as answers, so they never add mistakes.", "没把握时用“✎ 草稿”记下○？/✕？。草稿不参与判定，不会增加错误。", "자신 없을 땐 ‘✎ 초안’에 ○？/✕？를 메모해요. 초안은 판정과 무관해서 실수가 늘지 않아요."),
      T("「本書き」は、タップした瞬間に正解かどうかが判定されます。まちがえたら正解のマスが表示されるので、そこから推理しなおせます。", "In “Final”, each tap is judged right away. After a mistake the correct cell is shown, so you can rethink from there.", "“正式填写”在点按的瞬间就会判定对错。填错后会显示正确格子，可以据此重新推理。", "‘본 쓰기’는 탭하는 순간 정답인지 판정돼요. 틀리면 정답 칸이 표시되니 거기서 다시 추리해요."),
      T("ひとつの証言だけで決めず、ほかの証言ともつきあわせて、ぜんぶに合う答えをさがしましょう。", "Do not decide from a single testimony; cross-check with the others and look for the answer that fits all of them.", "不要只凭一条证词下结论，要与其他证词对照，找出与所有证词都吻合的答案。", "하나의 증언만으로 정하지 말고 다른 증언과 맞춰 보며 모든 것에 맞는 답을 찾아요.")
    ],
    ex: [
      T("むずかしさを上げると、表が大きく（8×8）なります。まず4×4でコツをつかみましょう。", "Higher difficulty uses a bigger (8×8) table. Get the hang of it on 4×4 first.", "难度提高后表格会变大（8×8）。先在4×4上掌握窍门吧。", "난이도를 올리면 표가 커져요(8×8). 먼저 4×4로 요령을 익혀요.")
    ]
  };

  G["blocks"] = {
    goal: T("落ちものパズル。「けす役」はラインを消し、「じゃま役」はAIがラインを消すのをじゃまします。", "A falling-block puzzle. As the “clearer” you erase lines; as the “disruptor” you hinder the AI from erasing them.", "落下方块益智游戏。“消除者”负责消行，“捣乱者”负责阻止AI消行。", "떨어지는 블록 퍼즐이에요. ‘지우는 역’은 줄을 지우고, ‘방해 역’은 AI가 줄을 지우는 걸 방해해요."),
    ctl: [
      T("↓（または Enter／Space）で一気に下まで落とせます。C／Shift（HOLD）でパーツをとっておけます。", "↓ (or Enter / Space) drops the piece all the way. C / Shift (HOLD) stores a piece.", "↓（或Enter/Space）可一次落到底。C/Shift（HOLD）可暂存方块。", "↓(또는 Enter/Space)로 한 번에 끝까지 떨어뜨려요. C/Shift(HOLD)로 블록을 보관해요.")
    ],
    tips: [
      T("むずかしさは「やさしい・ふつう・むずかしい」から選べます。まずは「やさしい」で動きになれましょう。", "Pick Easy, Normal or Hard. Get used to the controls on Easy first.", "难度有“简单・普通・困难”。先在“简单”里熟悉操作。", "난이도는 ‘쉬움·보통·어려움’에서 골라요. 먼저 ‘쉬움’으로 익숙해져요."),
      T("使いにくいパーツは HOLD にとっておき、ぴったり合うときに出すと、すきまができません。", "Store awkward pieces with HOLD and bring them out when they fit perfectly, so no gaps are left.", "不好放的方块先HOLD住，等正好合适时再用，就不会留下空隙。", "쓰기 어려운 블록은 HOLD에 두었다가 딱 맞을 때 꺼내면 빈틈이 생기지 않아요."),
      T("積み上げる高さをできるだけ低く、まんなかを空けずに左右をそろえると、ラインが消しやすくなります。", "Keep the stack low and level on both sides without hollowing the middle; lines then clear more easily.", "尽量压低堆叠高度，不要掏空中间，左右保持齐平，就更容易消行。", "쌓는 높이를 낮게 하고, 가운데를 비우지 말고 좌우를 맞추면 줄이 더 잘 지워져요.")
    ],
    ex: []
  };

  G["game10"] = {
    goal: T("青いロボを動かして 🌀出口をめざす、タイムループ協力パズルです。", "A time-loop co-op puzzle: guide the blue robot to the 🌀 exit.", "操纵蓝色机器人前往🌀出口的时间循环协作解谜。", "파란 로봇을 움직여 🌀 출구를 향하는 타임루프 협력 퍼즐이에요."),
    ctl: [
      T("PC：矢印／WASD　Space＝まつ　Enter＝ぶんしん　R＝やりなおし。スマホは画面のボタン。", "PC: arrows / WASD. Space = wait, Enter = clone, R = retry. On phones, use the on-screen buttons.", "电脑：方向键/WASD　Space＝等待　Enter＝分身　R＝重来。手机使用屏幕按钮。", "PC: 방향키/WASD　Space＝기다리기　Enter＝분신　R＝다시 하기. 스마트폰은 화면 버튼.")
    ],
    tips: [
      T("トビラは、同じ色のボタンが「ぜんぶ」ふまれているあいだだけひらきます。", "A door stays open only while all buttons of the same color are pressed.", "门只有在同色按钮“全部”被踩住的期间才会打开。", "문은 같은 색 버튼이 ‘전부’ 눌려 있는 동안만 열려요."),
      T("ボタンの上に立って「ぶんしん」を押すと、いまの動きがゴーストになり、次のループでくりかえしてくれます。ゴーストにボタンをふませて、自分は先へ進みます。", "Stand on a button and press “Clone”: your moves become a ghost that repeats in the next loop. Let the ghost hold the button while you move on.", "站在按钮上按“分身”，当前动作会变成幽灵，在下一轮重复。让幽灵踩住按钮，自己往前走。", "버튼 위에 서서 ‘분신’을 누르면 지금의 움직임이 유령이 되어 다음 루프에서 반복해요. 유령이 버튼을 누르는 동안 자신은 앞으로 나아가요."),
      T("ぶんしんが少ないほど ★ がふえます。さいしょはクリア優先、あとで少ない数をねらいましょう。", "Fewer clones earn more ★. Clear first, then aim for fewer clones.", "分身越少★越多。先以通关为优先，之后再挑战更少的数量。", "분신이 적을수록 ★가 늘어요. 처음엔 클리어 우선, 나중에 적은 수에 도전해요."),
      T("まよったら 💡ヒントを使えます。", "Stuck? Use the 💡 hint.", "卡住了可以使用💡提示。", "막히면 💡 힌트를 쓸 수 있어요.")
    ],
    ex: []
  };

  G["game11"] = {
    goal: T("ARE 前代未聞ラボ：「ことばクラフト」と「ルール・ルーレット」の2本が入った、ふしぎなゲームのラボです。", "ARE Unheard-of Lab holds two curious games: Word Craft and Rule Roulette.", "ARE 前所未闻实验室：收录了“文字工坊”和“规则轮盘”两款奇妙游戏。", "ARE 전대미문 랩: ‘말 크래프트’와 ‘룰 룰렛’ 두 가지 신기한 게임이 들어 있어요."),
    ctl: [
      T("PC：矢印キー／WASD　スマホ：画面のボタン　コントローラーもOK。それぞれの「あそびかた」ボタンに説明があります。", "PC: arrow keys / WASD. Phone: on-screen buttons. Controllers work too. Each game has a “How to play” button.", "电脑：方向键/WASD　手机：屏幕按钮　也可用手柄。每个游戏都有“玩法”按钮。", "PC: 방향키/WASD　스마트폰: 화면 버튼　컨트롤러도 OK. 각 게임의 ‘플레이 방법’ 버튼에 설명이 있어요.")
    ],
    tips: [
      T("【ことばクラフト】目的は、⭐を右側の🚩ゴールへ届けることです。下の箱に「ことば」を打つと、それが「もの」になります（例：「はし」→橋、「かぜ」→風）。", "[Word Craft] Deliver the ⭐ to the 🚩 goal on the right. Type a word in the box below and it becomes a thing (e.g. “bridge” → a bridge, “wind” → wind).", "【文字工坊】目标是把⭐送到右侧的🚩终点。在下方的框里输入词语，它就会变成实物（例：“桥”→桥，“风”→风）。", "[말 크래프트] 목표는 ⭐를 오른쪽 🚩 골까지 보내는 거예요. 아래 칸에 말을 입력하면 그것이 물건이 돼요(예: ‘다리’→다리, ‘바람’→바람)."),
      T("【ことばクラフト】下の「はし」「かぜ」などのボタンをタップ → 長い？短い？などを選ぶと、ものが出ます。「＋」で ぜんぶの そざいが見られます。キーボードで打ちたい人は「⌨」から。", "[Word Craft] Tap a button like “bridge” or “wind” and pick a variant (long? short? normal?). “＋” opens every material. Use “⌨” if you want to type.", "【文字工坊】点按下方“桥”“风”等按钮，选择长/短/普通即可。“＋”可查看全部素材。想打字请点“⌨”。", "[말 크래프트] 아래의 ‘다리’ ‘바람’ 같은 버튼을 누르고 긴 것/짧은 것/보통을 고르세요. ‘＋’로 모든 재료를 볼 수 있어요. 직접 치려면 ‘⌨’."),
      T("【ことばクラフト】つくったものをタップして場所におき、「▶スタート」。わからないときは「💡」でヒント、「こたえを見る」で答えが見られます（答えが何通りもあるステージは、全パターンを説明します）。", "[Word Craft] Place what you made, then press “▶ Start”. Stuck? “💡” gives a hint and “See the answer” shows it — every pattern is explained when a stage has several.", "【文字工坊】把做好的东西放到位置上，再按“▶开始”。卡住了可用“💡”提示，或点“看答案”（有多种解法的关卡会逐一说明）。", "[말 크래프트] 만든 것을 놓고 ‘▶시작’. 막히면 ‘💡’ 힌트, ‘정답 보기’로 답을 볼 수 있어요(정답이 여러 개인 스테이지는 모든 패턴을 설명해요)."),
      T("【ことばクラフト】「じゆうに つくる」は 1000しゅるいの そざいで あそぶ サンドボックス。作ったステージは 100こまで 保存できて、ログインしなくても OK。「📮」で 管理者に とどけられます。まだ使っていない そざいは、なぞなぞヒントで あてよう。", "[Word Craft] “Sandbox” offers 1000 materials. Save up to 100 stages, no login needed, and send one to the admins with “📮”. Unused materials come with riddle hints — guess them!", "【文字工坊】“自由创造”有1000种素材。最多保存100个关卡，无需登录；点“📮”可投稿给管理员。没用过的素材有谜语提示，来猜一猜吧！", "[말 크래프트] ‘자유롭게 만들기’는 1000종의 재료로 노는 샌드박스예요. 로그인 없이 100개까지 저장하고, ‘📮’로 관리자에게 보낼 수 있어요. 아직 안 쓴 재료는 수수께끼 힌트로 맞혀 봐요."),
      T("【ルール・ルーレット】ルーレットが「ミニゲーム」と「ルールの変化」を決めます。1回は10秒ほど。クリアで得点、失敗で ❤ が1つ減り、なくなるとおしまいです。", "[Rule Roulette] The roulette picks a mini-game and a rule change. Each round takes about 10 seconds. Clear to score; each failure costs a ❤, and the game ends when they run out.", "【规则轮盘】轮盘决定“小游戏”和“规则变化”。每回合约10秒。通关得分，失败少一颗❤，用完就结束。", "[룰 룰렛] 룰렛이 ‘미니게임’과 ‘규칙 변화’를 정해요. 한 판은 10초쯤. 클리어하면 득점, 실패하면 ❤가 하나 줄고 다 없어지면 끝이에요."),
      T("【ルール・ルーレット】4ラウンドごとにごほうび（パーク）を1つ選べます。長く続けたいなら、守りのパークも考えて選びましょう。", "[Rule Roulette] Every 4 rounds you pick one perk. To last longer, consider defensive perks too.", "【规则轮盘】每4回合可选一个奖励（特技）。想坚持更久，也要考虑选防守类的特技。", "[룰 룰렛] 4라운드마다 보상(퍽)을 하나 고를 수 있어요. 오래 하고 싶다면 방어용 퍽도 생각해서 골라요.")
    ],
    ex: [
      T("ことばクラフトは 1000しゅるいの そざい・100ステージ。ことばの引き出しがふえるほど、ステージのとき方もふえます。", "Word Craft has 1000 materials and 100 stages. The more words you know, the more ways you have to solve a stage.", "文字工坊有1000种素材、100个关卡。会的词越多，通关的办法也越多。", "말 크래프트는 1000종의 재료·100스테이지예요. 아는 말이 늘수록 스테이지를 푸는 방법도 늘어요.")
    ]
  };

  G["card"] = {
    goal: T("デッキを選んでCPUと戦う、カードバトルです。", "A card battle against the CPU with the deck you choose.", "选择牌组与电脑对战的卡牌对战。", "덱을 골라 CPU와 싸우는 카드 배틀이에요."),
    ctl: [
      T("自分のターンにカードを出して、終わったら「ターン終了」を押します。", "Play cards on your turn, then press “End turn”.", "在自己的回合出牌，结束后按“结束回合”。", "내 턴에 카드를 내고, 끝나면 ‘턴 종료’를 눌러요.")
    ],
    tips: [
      T("相手を攻撃すると「AREだ！」の選択が出ることがあります。画面の指示にしたがいましょう。", "Attacking may bring up an “It's ARE!” choice. Follow the on-screen instructions.", "攻击对手时可能出现“就是ARE！”的选择，请按画面指示操作。", "상대를 공격하면 ‘ARE다!’ 선택이 나올 수 있어요. 화면 안내를 따라요."),
      T("まず「あそびかた」ボタンでルールを読むと、デッキ選びでまよいません。", "Read the rules via the “How to play” button first; deck choice becomes easier.", "先通过“玩法”按钮读一遍规则，选牌组时就不会迷茫。", "먼저 ‘플레이 방법’ 버튼으로 규칙을 읽으면 덱을 고를 때 헷갈리지 않아요."),
      T("カードを出しきってからターンを終えると、むだがありません。出せるカードが残っていないか、終える前に確認しましょう。", "Play out your cards before ending the turn so nothing is wasted. Check for playable cards before you finish.", "出完牌再结束回合就不会浪费。结束前确认是否还有能出的牌。", "카드를 다 낸 뒤에 턴을 끝내면 낭비가 없어요. 끝내기 전에 낼 수 있는 카드가 남았는지 확인해요.")
    ],
    ex: []
  };

  G["daifugo"] = {
    goal: T("みんなが知っているルールで遊べる大富豪。ルールを自由に変えられます。チャットのサイトの中で遊びます。", "Daifugo with familiar rules, and you can change the rules freely. It is played inside the chat site.", "可以用大家熟悉的规则玩的大富豪，规则也可以自由修改。在聊天网站内游玩。", "누구나 아는 규칙으로 즐기는 대부호예요. 규칙을 자유롭게 바꿀 수 있어요. 채팅 사이트 안에서 해요."),
    ctl: [
      T("ゲームパッドでの操作はありません。キーボードとタッチで遊びます。", "No controller support; play with keyboard or touch.", "不支持手柄，使用键盘和触屏游玩。", "게임패드는 지원하지 않아요. 키보드와 터치로 해요.")
    ],
    tips: [
      T("ルールがわからなければ、まず最初の説明をよんでから始めましょう。", "If you are unsure of the rules, read the introduction first.", "不熟悉规则的话，请先看开头的说明。", "규칙을 모르면 먼저 처음 설명을 읽고 시작해요."),
      T("ルールを変えると勝ち方も変わります。仲間うちのルールに合わせて設定しましょう。", "Changing the rules changes how you win. Set them to match your group's house rules.", "规则变了，获胜方法也会变。请按你们的规矩来设定。", "규칙을 바꾸면 이기는 법도 달라져요. 모임의 규칙에 맞춰 설정해요.")
    ],
    ex: []
  };

  G["game8"] = {
    goal: T("タイトルで「アクション」か「レース」を選ぶ、2つのモードのゲームです。", "Choose Action or Race on the title screen: two modes in one game.", "在标题画面选择“动作”或“竞速”的双模式游戏。", "타이틀에서 ‘액션’이나 ‘레이스’를 고르는 두 가지 모드의 게임이에요."),
    ctl: [
      T("スマホは画面のボタン、パソコンは矢印キー／WASD＋Space。", "Phone: on-screen buttons. PC: arrow keys / WASD + Space.", "手机用屏幕按钮，电脑用方向键/WASD＋Space。", "스마트폰은 화면 버튼, PC는 방향키/WASD＋Space.")
    ],
    tips: [
      T("【アクション】左右＋ジャンプで進みます。敵は上から踏むとたおせます。", "[Action] Move with left/right and jump. Stomp on enemies from above to defeat them.", "【动作】用左右＋跳跃前进。从上方踩踏敌人即可击败。", "[액션] 좌우＋점프로 나아가요. 적은 위에서 밟으면 쓰러뜨려요."),
      T("【レース】左右でハンドル操作、自動で前に進みます。コースの外に出ると遅くなるので、道の上を走りつづけましょう。", "[Race] Steer left and right; you move forward automatically. Leaving the track slows you down, so stay on the road.", "【竞速】左右控制方向盘，自动前进。冲出赛道会变慢，所以要一直保持在路面上。", "[레이스] 좌우로 핸들을 조작하면 자동으로 앞으로 나아가요. 코스 밖으로 나가면 느려지니 길 위를 계속 달려요."),
      T("カーブの手前で早めにハンドルを切ると、コースの外に出にくくなります。", "Steer a little early before curves to stay on the course.", "弯道前提早打方向，就不容易冲出赛道。", "커브 앞에서 일찍 핸들을 꺾으면 코스 밖으로 잘 나가지 않아요.")
    ],
    ex: []
  };

  G["game9"] = {
    goal: T("AREshoot：向かってくる食べものや調理道具をねらって撃つ「コース」と、島で最後の1人をめざす3Dサバイバル「バトルロワイヤル」の2本立てです。", "AREshoot has two modes: “Course”, a shooter where you aim at incoming food and cookware, and “Battle Royale”, a 3D survival where you aim to be the last one standing.", "AREshoot有两种模式：瞄准迎面而来的食物和厨具射击的“赛道”，以及在岛上争当最后一人的3D生存“大逃杀”。", "AREshoot는 다가오는 음식과 조리도구를 노려 쏘는 ‘코스’와, 섬에서 마지막 1명을 노리는 3D 서바이벌 ‘배틀로얄’ 두 가지예요."),
    ctl: [
      T("スマホ：左で移動・右で視点・ボタンで撃つ。パソコン：WASD＋マウス。", "Phone: left side moves, right side looks, button fires. PC: WASD + mouse.", "手机：左侧移动、右侧转视角、按钮射击。电脑：WASD＋鼠标。", "스마트폰: 왼쪽 이동·오른쪽 시점·버튼으로 발사. PC: WASD＋마우스.")
    ],
    tips: [
      T("【バトルロワイヤル】島に降りたら、まず武器を拾いましょう。拾った武器で戦います。", "[Battle Royale] After landing, pick up a weapon first and fight with what you find.", "【大逃杀】降落到岛上后先捡武器，用捡到的武器战斗。", "[배틀로얄] 섬에 내리면 먼저 무기를 주워요. 주운 무기로 싸워요."),
      T("【バトルロワイヤル】安全エリアはだんだんせばまります。外にいるとダメージを受けるので、早めに中へ移動しましょう。", "[Battle Royale] The safe zone shrinks over time. Staying outside hurts, so move inside early.", "【大逃杀】安全区会逐渐缩小。待在外面会受伤，所以要早点进入圈内。", "[배틀로얄] 안전 구역은 점점 좁아져요. 밖에 있으면 피해를 입으니 일찍 안으로 이동해요."),
      T("むずかしさは「やさしい・ふつう・むずかしい」から選べます。慣れるまでは「やさしい」で。", "Choose Easy, Normal or Hard. Stay on Easy until you are used to it.", "难度有“简单・普通・困难”。习惯之前先选“简单”。", "난이도는 ‘쉬움·보통·어려움’에서 골라요. 익숙해질 때까진 ‘쉬움’으로."),
      T("【コース】向かってくるものをよく見て、先にねらいを合わせておくと当てやすいです。", "[Course] Watch incoming targets and line up your aim early to hit them more easily.", "【赛道】看清迎面而来的目标，提前对准瞄准点会更容易命中。", "[코스] 다가오는 것을 잘 보고 미리 조준을 맞춰 두면 맞히기 쉬워요.")
    ],
    ex: []
  };

  G["game16"] = {
    goal: T("ヒーローコレクションRPG：3Dの島で、自分だけのヒーローを作って集め、パーティを組んで8つのステージを冒険するゲームです。", "Hero Collection RPG: create and collect your own heroes on a 3D island, form a party and adventure through 8 stages.", "英雄收藏RPG：在3D小岛上创造并收集自己的英雄，组成队伍挑战8个关卡。", "히어로 컬렉션 RPG: 3D 섬에서 나만의 히어로를 만들고 모아 파티를 짜 8개 스테이지를 모험해요."),
    ctl: [
      T("島：ヒーローをタップ／クリックで「はなす・ごはん・うたって・パーティ」。ドラッグで見まわし、2本指／ホイールでズーム。", "Island: tap/click a hero for Talk, Feed, Sing and Party. Drag to look around; pinch or use the wheel to zoom.", "小岛：点击英雄可进行聊天、喂食、唱歌、编队。拖动环视，双指/滚轮缩放。", "섬: 히어로를 탭/클릭하면 대화·식사·노래·파티. 드래그로 둘러보고 핀치/휠로 줌."),
      T("バトル：画面のボタンで「たたかう・とくぎ・うたう・ぼうぎょ・どうぐ・にげる」。「オート」で おまかせ。", "Battle: use the on-screen buttons — Attack, Skill, Sing, Guard, Item, Flee. “Auto” plays for you.", "战斗：用屏幕按钮选择攻击、特技、唱歌、防御、道具、逃跑。“自动”可自动战斗。", "전투: 화면 버튼으로 공격·특기·노래·방어·도구·도망. ‘오토’로 자동 진행."),
      T("プロコン：十字キー／左スティックでボタンを選び、Aで決定、Bでもどる、右スティックでスクロールします。", "Pro Controller: D-pad or left stick to pick a button, A to confirm, B to go back, right stick to scroll.", "Pro手柄：十字键/左摇杆选择按钮，A确认，B返回，右摇杆滚动。", "프로콘: 십자키/왼쪽 스틱으로 버튼 선택, A 결정, B 뒤로, 오른쪽 스틱으로 스크롤.")
    ],
    tips: [
      T("「つくる」で、名前・性別（男・女・ひみつ）・声（男／女／赤ちゃん）・口ぐせ・歌・性格・見た目を決められます。声は Kokoro の音声です。", "In “Make”, choose a name, gender (boy/girl/secret), voice (male/female/baby), catchphrase, song, personality and looks. Voices come from Kokoro.", "在“创造”中可决定名字、性别、声音（男/女/宝宝）、口头禅、歌曲、性格和外观。声音来自Kokoro。", "‘만들기’에서 이름·성별·목소리(남/여/아기)·말버릇·노래·성격·외모를 정해요. 목소리는 Kokoro예요."),
      T("ごはんをあげるとなかよしになります。なかよしのヒーロー同士は、バトルで「きずなコンボ」が出ます。", "Feeding heroes makes them friendlier. Close friends can land “Bond combos” in battle.", "喂食能增进感情。关系好的英雄在战斗中会触发“羁绊连击”。", "밥을 주면 친해져요. 친한 히어로끼리는 전투에서 ‘우정 콤보’가 나와요."),
      T("使えない言葉（NGワード）は名前・よみがな・口ぐせに入れられません。ステージのボスをたおすと、あたらしいヒーローが なかまになります。", "Banned words can't be used in names, readings or catchphrases. Defeating a stage boss recruits a new hero.", "禁用词不能用于名字、读音和口头禅。击败关卡首领会有新英雄加入。", "금칙어는 이름·읽기·말버릇에 쓸 수 없어요. 스테이지 보스를 쓰러뜨리면 새 히어로가 동료가 돼요.")
    ],
    ex: []
  };

  G["game17"] = {
    goal: T("AREBuild：3Dのフィールドでブロックを置いたり壊したりして家をつくる建築RPGです。かべとドアで囲んで部屋を完成させ、拠点レベルを上げましょう。", "AREBuild: a 3D building RPG where you place and break blocks to build a home. Enclose a space with walls and a door to complete a room and raise your base level.", "AREBuild：在3D场地中放置和破坏方块来盖房子的建造RPG。用墙和门围出空间完成房间，提升基地等级。", "AREBuild: 3D 필드에서 블록을 놓고 부수며 집을 짓는 건축 RPG예요. 벽과 문으로 둘러싸 방을 완성하고 거점 레벨을 올려 보세요."),
    ctl: [
      T("移動：W A S D（スマホは左下のスティック）。ジャンプ：スペース（スマホは「ジャンプ」ボタン）。", "Move: W A S D (on phones, the stick at bottom left). Jump: Space (the Jump button on phones).", "移动：W A S D（手机用左下角摇杆）。跳跃：空格键（手机用“跳跃”按钮）。", "이동: W A S D(스마트폰은 왼쪽 아래 스틱). 점프: 스페이스(스마트폰은 ‘점프’ 버튼)."),
      T("左クリックでブロックを置く、右クリックで壊す。マウスをドラッグするとカメラが回り、ホイールでズームします。スマホは「おく／こわす」ボタンで切りかえてタップ。", "Left-click to place a block, right-click to break it. Drag the mouse to rotate the camera and use the wheel to zoom. On phones, switch with the Place/Break button and tap.", "左键放置方块，右键破坏。拖动鼠标旋转视角，滚轮缩放。手机用“放置/破坏”按钮切换后点击。", "왼쪽 클릭으로 블록 놓기, 오른쪽 클릭으로 부수기. 마우스를 드래그하면 카메라가 돌고 휠로 확대/축소해요. 스마트폰은 ‘놓기/부수기’ 버튼으로 바꾸고 탭해요."),
      T("プロコン：左スティックで移動、右スティックでカーソル、Aでジャンプ、ZR／Bで置く・攻撃、ZL／Yで壊す、L／Rでカメラ、十字キー左右でブロック選び、Xでクラフト、＋で遊び方。", "Pro Controller: left stick to move, right stick for the cursor, A to jump, ZR/B to place or attack, ZL/Y to break, L/R to rotate the camera, D-pad left/right to pick a block, X for Craft, + for help.", "Pro手柄：左摇杆移动，右摇杆移动光标，A跳跃，ZR/B放置或攻击，ZL/Y破坏，L/R旋转镜头，十字键左右选择方块，X合成，+查看玩法。", "프로콘: 왼쪽 스틱으로 이동, 오른쪽 스틱으로 커서, A 점프, ZR/B 설치·공격, ZL/Y 부수기, L/R 카메라, 십자키 좌우로 블록 선택, X 제작, +로 도움말.")
    ],
    tips: [
      T("高さ2マス以上のかべとドアで、床のある空間を囲むと「部屋が完成した！」と表示され、拠点レベルと最大HPが上がります（屋根はなくてもOK）。", "Enclose a floored space with walls at least 2 blocks high and a door to see “Room complete!”. Your base level and max HP go up (a roof is optional).", "用至少2格高的墙和门围住带地板的空间，就会显示“房间完成！”，基地等级和最大HP提升（屋顶可有可无）。", "높이 2칸 이상의 벽과 문으로 바닥이 있는 공간을 둘러싸면 ‘방이 완성됐다!’가 표시되고, 거점 레벨과 최대 HP가 올라요(지붕은 없어도 돼요)."),
      T("スライムをクリックでこうげき。たおすと「スライムのかけら」が手に入ります。ぶつかられるとHPが減るので、近づきすぎないでね。", "Click a slime to attack it. Defeating one drops slime shards. Contact hurts, so keep your distance.", "点击史莱姆进行攻击，击败后获得“史莱姆碎片”。被撞到会损失HP，请保持距离。", "슬라임을 클릭해 공격해요. 쓰러뜨리면 ‘슬라임 조각’을 얻어요. 부딪히면 HP가 줄어드니 너무 가까이 가지 마세요."),
      T("「🔨 クラフト」（Cキー）で、ドア・たいまつ・レンガ・ガラス・ぷるぷるブロック・つよいつるぎを作れます。作ったブロックは下のバーに増えます。", "Use “🔨 Craft” (C key) to make doors, torches, bricks, glass, jelly blocks and a stronger sword. New blocks appear in the bar at the bottom.", "在“🔨 合成”（C键）中可制作门、火把、砖块、玻璃、果冻方块和强力剑。制作的方块会出现在下方栏中。", "‘🔨 제작’(C 키)에서 문·횃불·벽돌·유리·말랑 블록·강한 검을 만들 수 있어요. 만든 블록은 아래 바에 늘어나요.")
    ],
    ex: []
  };

  G["game15"] = {
    goal: T("ポコポコ太鼓：流れてくる音符に合わせて、たいこをたたくリズムゲームです。魂ゲージが旗（クリアライン）をこえたらクリア。", "Poko-Poko Drum is a rhythm game: hit the drum in time with incoming notes. Clear by pushing the soul gauge past the flag (clear line).", "咚咚太鼓：配合流动而来的音符敲鼓的节奏游戏。魂槽超过旗子（通关线）就算通关。", "포코포코 북: 흘러오는 음표에 맞춰 북을 치는 리듬 게임이에요. 혼 게이지가 깃발(클리어 라인)을 넘으면 클리어예요."),
    ctl: [
      T("🔴 赤い音符（ドン）：F・J キー　🔵 青い音符（カッ）：D・K キー", "🔴 Red note (Don): F / J keys. 🔵 Blue note (Ka): D / K keys.", "🔴 红色音符（咚）：F・J键　🔵 蓝色音符（咔）：D・K键", "🔴 빨간 음표(동): F·J 키　🔵 파란 음표(캇): D·K 키"),
      T("スマホは画面下のたいこをタッチ。ゲームパッドは A B X Y が赤、L R ZL ZR・十字が青。", "On phones, touch the drum at the bottom. On a gamepad, A B X Y are red; L R ZL ZR and the D-pad are blue.", "手机触摸屏幕下方的鼓。手柄的A B X Y为红，L R ZL ZR和十字键为蓝。", "스마트폰은 화면 아래의 북을 터치. 게임패드는 A B X Y가 빨강, L R ZL ZR·십자키가 파랑.")
    ],
    tips: [
      T("大きい音符は2倍の点です。🟡 連打は光っている間どちらでもたくさんたたき、🎈 風船は決まった回数たたくと割れてボーナスになります。", "Big notes score double. For 🟡 rolls, hit as fast as you can with either key while it glows; 🎈 balloons pop after a set number of hits for a bonus.", "大音符是2倍分数。🟡连打在发光期间用任意键多敲，🎈气球敲够次数就会破裂并获得奖励。", "큰 음표는 2배 점수예요. 🟡 연타는 빛나는 동안 어느 쪽이든 많이 치고, 🎈 풍선은 정해진 횟수를 치면 터져서 보너스가 돼요."),
      T("苦手な曲は「⚙ せってい」の「曲のはやさ」と「れんしゅう」で練習できます。", "For songs you find hard, use “Song speed” and “Practice” in “⚙ Settings”.", "不擅长的曲目可以在“⚙ 设置”的“曲速”和“练习”里练习。", "어려운 곡은 ‘⚙ 설정’의 ‘곡 속도’와 ‘연습’으로 연습할 수 있어요."),
      T("スクロールの速さ・色・音・キーなどは「⚙ せってい」で自由に変えられます。見やすい設定を見つけましょう。", "Scroll speed, colors, sounds and keys can all be changed in “⚙ Settings”. Find a setup that is easy to read.", "滚动速度、颜色、声音和按键等都可在“⚙ 设置”中自由更改。找到看着舒服的设置吧。", "스크롤 속도·색·소리·키 등을 ‘⚙ 설정’에서 자유롭게 바꿀 수 있어요. 보기 편한 설정을 찾아봐요.")
    ],
    ex: [
      T("「オート」や「れんしゅう」のモードもあります。曲えらびの画面でチェックしてみましょう。", "There are also Auto and Practice options. Check them on the song select screen.", "还有“自动”和“练习”模式。可以在选曲画面里勾选试试。", "‘오토’와 ‘연습’ 모드도 있어요. 곡 선택 화면에서 체크해 봐요.")
    ]
  };

  G["game12"] = {
    goal: T("AREUSO：ステージと武将を選んで、たくさんの敵（ノイズ）をたおす3Dアクションです。", "AREUSO is a 3D action game: pick a stage and a warlord, then defeat hordes of enemies (noise).", "AREUSO：选择关卡和武将，击败大量敌人（噪音）的3D动作游戏。", "AREUSO: 스테이지와 무장을 골라 많은 적(노이즈)을 쓰러뜨리는 3D 액션이에요."),
    ctl: [
      T("移動：左スティック／WASD／画面のドラッグ　Y＝弱こうげき　X＝強こうげき　B＝かいひ（一瞬むてき）", "Move: left stick / WASD / drag on screen. Y = light attack, X = heavy attack, B = dodge (brief invincibility).", "移动：左摇杆/WASD/屏幕拖动　Y＝轻攻击　X＝重攻击　B＝闪避（瞬间无敌）", "이동: 왼쪽 스틱/WASD/화면 드래그　Y＝약공격　X＝강공격　B＝회피(순간 무적)")
    ],
    tips: [
      T("赤い輪は攻撃の予告です。見えたらかいひ（B）でよけましょう。かいひは一瞬むてきです。", "A red ring warns of an incoming attack. Dodge (B) as soon as you see it; dodging gives brief invincibility.", "红圈是攻击的预告。看到后用闪避（B）躲开，闪避有瞬间无敌。", "붉은 원은 공격 예고예요. 보이면 회피(B)로 피해요. 회피는 순간 무적이에요."),
      T("たくさんたおすと「無双ゲージ」がたまります。ゲージがたまったら、囲まれたときの一発逆転に使いましょう。", "Defeating many foes fills the Musou gauge. Use it for a comeback when surrounded.", "击败大量敌人会积攒“无双槽”。槽满后在被包围时用来一举翻盘。", "많이 쓰러뜨리면 ‘무쌍 게이지’가 쌓여요. 포위당했을 때 한 방 역전에 써요."),
      T("弱こうげきでたくさんの敵をさばき、強こうげきは大きなすきをねらって当てると安全です。", "Use light attacks to handle crowds, and land heavy attacks when the enemy leaves a big opening.", "用轻攻击应对人群，重攻击在敌人露出大破绽时再打更安全。", "약공격으로 많은 적을 상대하고, 강공격은 큰 빈틈을 노려 맞히면 안전해요.")
    ],
    ex: []
  };

  G["dream"] = {
    goal: T("ドリーム・フロンティア：歩いてまわる一人称の3Dテーマパーク。10のアトラクションにのってスタンプを集め、全制覇をめざします。", "Dream Frontier: a first-person 3D theme park you walk around. Ride all 10 attractions, collect stamps and aim for a full clear.", "梦想前线：可以步行游览的第一人称3D主题乐园。乘坐10个游乐设施集齐印章，目标是全制霸。", "드림 프런티어: 걸어서 둘러보는 1인칭 3D 테마파크예요. 10개의 어트랙션을 타며 스탬프를 모아 전부 정복해 봐요."),
    ctl: [
      T("移動：W A S D（Shift ではしる）　視点：スマホは画面をドラッグ（マウスは ⚙「マウスで見渡す」をオンにするとドラッグで見渡せます）　しらべる・のる・はなす：E／Space／Enter", "Move: W A S D (Shift to run). Look: drag the screen on phones (with a mouse, turn on ⚙ “Look around with mouse” first). Interact, ride, talk: E / Space / Enter.", "移动：W A S D（按Shift奔跑）　视角：手机拖动屏幕（鼠标需先在⚙中开启“用鼠标环视”）　调查・乘坐・对话：E/Space/Enter", "이동: W A S D(Shift로 달리기)　시점: 스마트폰은 화면 드래그(마우스는 ⚙에서 ‘마우스로 둘러보기’를 켜면 돼요)　조사·탑승·대화: E/Space/Enter"),
      T("のりものからおりる：Q または Fn　メニュー：Fn／M。スマホは左のスティックと右の「E」ボタン。", "Get off a ride: Q or Fn. Menu: Fn / M. On phones: left stick and the right “E” button.", "下车：Q或Fn　菜单：Fn/M。手机使用左侧摇杆和右侧“E”按钮。", "탑승 해제: Q 또는 Fn　메뉴: Fn/M. 스마트폰은 왼쪽 스틱과 오른쪽 ‘E’ 버튼.")
    ],
    tips: [
      T("ふわふわういている ⭐（ナビ）が次の目的地へ案内してくれます。まよったらついていきましょう。", "The floating ⭐ navigator guides you to the next destination. Follow it when lost.", "漂浮着的⭐（导航）会带你前往下一个目的地。迷路时跟着它走。", "둥둥 떠 있는 ⭐(내비)가 다음 목적지로 안내해요. 헤매면 따라가요."),
      T("人気のアトラクションは待ち時間が6分、ふつうは3分です（プレーショー込み）。ふつうに乗るのにおかねはいりません。待ち時間・プレーショー・乗り物を1回もスキップせずに（自動も使わずに）楽しむと、5万円もらえます。「時短チケット」で待ち時間やかいせつをとばせます。ぜんぶのアトラクションを制覇（☑）しないと使えません。はじめは10000円、☑のないアトラクションにはじめて乗るたびに+5万円。ぜんぶ制覇するとふんすいの前で証明書と100万円をもらえます。時短チケットは、アトラクションごとに1回目だけ10万円、2回目からは無料です。", "Popular attractions have longer waits. Riding normally costs no coins, and enjoying the wait, pre-show and ride without skipping anything (or using auto mode) earns you 50,000 yen. A “Time-Saver Ticket” skips the wait or the narration, but only after you have completed every attraction (you then get 1,000,000 yen); it costs 100,000 yen the first time for each attraction and is free from the second time on. You start with 10000 coins and get +50,000 for every attraction you ride for the first time. Conquer them all, receive the certificate at the fountain, and tickets become unlimited.", "热门游乐设施等待时间较长。正常乘坐不需要金币。“省时券”（1000金币）可跳过等待或讲解。初始10000金币，每首次乘坐一个新设施+50000金币。全部制霸后在喷泉前领取证书，之后省时券无限使用。", "인기 어트랙션은 대기 시간이 길어요. 평소에 타는 데는 코인이 필요 없어요. ‘시간 단축 티켓’(1000코인)으로 대기나 해설을 건너뛸 수 있어요. 처음에 10000코인, 새 어트랙션을 처음 탈 때마다 +50000코인. 모두 정복하면 분수 앞에서 증명서를 받고, 그 뒤로 티켓은 무제한이에요."),
      T("「バードスプラッシュ」は7分間（420秒）の物語ライドです。3回の落下は、てすりをしっかりつかんで楽しみましょう。声と画面の字幕に注目すると物語がよくわかります。", "“Bird Splash” is a 7-minute (420 s) story ride with 3 drops. Enjoy the drops and follow the voices and subtitles to catch the story.", "“鸟儿飞溅”是时长7分钟（420秒）的故事型游乐设施，有3次落下。留意语音和字幕就能更好地了解故事。", "‘버드 스플래시’는 7분(420초)짜리 이야기 라이드로 낙하가 3번 있어요. 목소리와 자막에 주목하면 이야기를 잘 알 수 있어요.")
    ],
    ex: [
      T("うまく始まらないときは、診断画面が自動で出ます（読み込みが止まったときなど）。オフラインで遊びたいときは「オフライン準備」を先に押しましょう。", "If it does not start properly (for example, when loading stops), a diagnostic screen appears. To play offline, press “Offline prep” first.", "无法正常启动时（例如加载停住时），会自动出现诊断画面。想离线游玩，请先按“离线准备”。", "잘 시작되지 않을 때(로딩이 멈췄을 때 등)는 진단 화면이 자동으로 나와요. 오프라인으로 하려면 먼저 ‘오프라인 준비’를 눌러요."),
      T("10この スタンプをすべて集めると「全制覇しょうめいしょ」がもらえます。", "Collect all 10 stamps to receive the Full-Clear Certificate.", "集齐全部10个印章，就能获得“全制霸证明书”。", "10개의 스탬프를 모두 모으면 ‘전체 정복 증명서’를 받을 수 있어요.")
    ]
  };

  G["offline"] = {
    goal: T("OFFLINE PARADISE：1回30秒〜1分で遊べるミニゲームの詰め合わせ。電波がなくても遊べます。", "OFFLINE PARADISE is a bundle of mini-games that take 30 seconds to a minute each. It works without a connection.", "OFFLINE PARADISE：每局30秒到1分钟的小游戏合集，没有网络也能玩。", "OFFLINE PARADISE: 한 판 30초~1분의 미니게임 모음이에요. 전파가 없어도 즐길 수 있어요."),
    ctl: [
      T("スマホはタッチ、パソコンはキーボード、プロコンでも遊べます。", "Touch on phones, keyboard on PC, and Pro Controllers work too.", "手机触屏，电脑键盘，也可使用Pro手柄。", "스마트폰은 터치, PC는 키보드, 프로콘으로도 즐길 수 있어요.")
    ],
    tips: [
      T("「ルーレットではじめる」か「えらんであそぶ」で始めます。苦手なゲームは「えらんであそぶ」でくりかえし練習できます。", "Start with “Spin the roulette” or “Pick a game”. Use “Pick a game” to practice a game you find hard.", "可通过“转轮盘开始”或“选择游玩”开始。不擅长的游戏可以用“选择游玩”反复练习。", "‘룰렛으로 시작’이나 ‘골라서 하기’로 시작해요. 어려운 게임은 ‘골라서 하기’로 반복 연습할 수 있어요."),
      T("遊んだ分は 🪙 になり、ぜんぶのゲームで共通です。ここでためた 🪙 はほかのゲームでも使えます。", "What you play turns into 🪙, shared by all games. Coins earned here are usable in the other games too.", "玩的成果会变成🪙，所有游戏通用。在这里攒的🪙在其他游戏里也能用。", "플레이한 만큼 🪙가 쌓이고 모든 게임에서 공통이에요. 여기서 모은 🪙는 다른 게임에서도 쓸 수 있어요."),
      T("電車の中や移動中など、電波がないときのひまつぶしに向いています。", "Great for passing time on a train or anywhere without a signal.", "适合在电车里或移动途中没有信号时打发时间。", "전철 안이나 이동 중처럼 전파가 없을 때 시간 보내기에 좋아요.")
    ],
    ex: []
  };

  G["game13"] = {
    goal: T("20歳の冒険：1年＝52週を過ごす人生シム×アドベンチャーです。エンディングは27種類。20歳以上向けの場面があります。", "Adventure at Twenty: a life-sim adventure over 52 weeks (1 year), with 27 endings. It includes scenes for players aged 20 and over.", "二十岁的冒险：度过1年＝52周的人生模拟×冒险游戏。共有27种结局，含有面向20岁以上玩家的场景。", "스무 살의 모험: 1년＝52주를 보내는 인생 시뮬레이션×어드벤처예요. 엔딩은 27종류이고, 20세 이상 대상의 장면이 있어요."),
    ctl: [
      T("1週ごとに「平日」と「週末」の行動を1つずつ選びます。タップ／クリック、またはキーボード・コントローラーで選びます。", "Each week you pick one weekday action and one weekend action, by tap/click, keyboard or controller.", "每周各选一个“工作日”和“周末”的行动。可用点按/点击、键盘或手柄选择。", "한 주마다 ‘평일’과 ‘주말’ 행동을 하나씩 골라요. 탭/클릭 또는 키보드·컨트롤러로 선택해요.")
    ],
    tips: [
      T("はたらけばお金、勉強すれば知識、あそべば気力が回復します。どれかにかたよらず、バランスよく選びましょう。", "Work for money, study for knowledge, play to recover spirit. Avoid focusing on just one and keep a balance.", "工作赚钱，学习增加知识，玩耍恢复精力。不要偏重一方，要均衡地选择。", "일하면 돈, 공부하면 지식, 놀면 기력이 회복돼요. 한쪽으로 치우치지 말고 균형 있게 골라요."),
      T("体力・気力・健康が0にちかづくとピンチです。余裕がなくなる前に休みましょう。", "Stamina, spirit or health nearing 0 is dangerous. Rest before you run out of margin.", "体力、精力、健康接近0就危险了。在没有余力之前先休息。", "체력·기력·건강이 0에 가까워지면 위기예요. 여유가 없어지기 전에 쉬어요."),
      T("週の終わりに起きるできごとは、選んだ答えで物語が変わります。ちがう選択で遊ぶと別のエンディングに会えます。", "The event at the end of each week branches the story by your answer. Try different choices to reach other endings.", "每周结尾发生的事件会因所选回答而改变剧情。选择不同答案就能看到别的结局。", "주말에 일어나는 사건은 고른 답에 따라 이야기가 바뀌어요. 다른 선택으로 하면 다른 엔딩을 만날 수 있어요.")
    ],
    ex: [
      T("エンディングは27種類。全部をめざして、何度も遊んでみましょう。", "There are 27 endings. Replay to try to see them all.", "共有27种结局。目标是全部看到，多玩几次吧。", "엔딩은 27종류예요. 전부 보는 걸 목표로 여러 번 해 봐요.")
    ]
  };

  G["game14"] = {
    goal: T("人気者になろう：90日のあいだにファンをふやして「人気者」をめざす、育成ゲームです。20歳以上向けです。", "Become a Star: a training game where you gain fans over 90 days and aim to become a star. For players aged 20 and over.", "成为人气明星：在90天内增加粉丝、目标成为“人气明星”的养成游戏。面向20岁以上玩家。", "인기인이 되자: 90일 동안 팬을 늘려 ‘인기인’을 노리는 육성 게임이에요. 20세 이상 대상이에요."),
    ctl: [
      T("1日に3回、「チャレンジ（ミニゲーム）」「特訓」「おやすみ」から選びます。", "Three times a day, pick from Challenge (mini-game), Training or Rest.", "每天3次，从“挑战（小游戏）”“特训”“休息”中选择。", "하루 3번, ‘도전(미니게임)’·‘특훈’·‘휴식’ 중에서 골라요.")
    ],
    tips: [
      T("特訓で能力がのびると、ミニゲームがやさしくなります。さいしょのうちは特訓を多めにすると後が楽です。", "Training raises your skills and makes mini-games easier. Training more early on makes the rest easier.", "特训提升能力后，小游戏会变简单。前期多安排特训，后面会轻松。", "특훈으로 능력이 오르면 미니게임이 쉬워져요. 처음엔 특훈을 많이 하면 나중이 편해요."),
      T("元気がひくいときは休みましょう。無理をつづけず、おやすみをはさむのがコツです。", "Rest when your energy is low. Do not push on; slipping in a rest is the trick.", "精力低的时候要休息。不要硬撑，适时穿插休息才是窍门。", "기운이 낮을 땐 쉬어요. 무리하지 말고 휴식을 끼워 넣는 게 요령이에요."),
      T("チャレンジ（ミニゲーム）に挑戦してファンをふやします。特訓でのばした能力を生かせるミニゲームを選びましょう。", "Take on Challenges (mini-games) to gain fans. Pick the mini-games that make use of the skills you trained.", "通过挑战（小游戏）来增加粉丝。选择能发挥特训所提升能力的小游戏。", "도전(미니게임)에 도전해 팬을 늘려요. 특훈으로 키운 능력을 살릴 수 있는 미니게임을 골라요.")
    ],
    ex: []
  };

  window.AREGuide = G;
})();
