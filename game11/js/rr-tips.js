"use strict";
/* ルール・ルーレット：「こたえ（コツ）を みる」の ぶんしょう（ミニゲーム24本・ルール12こ ×4か国語）
   RR.TIPS[ゲームid] = {ja:[パターン…], en:[…], zh:[…], ko:[…]}   RR.MODTIPS[ルールid] = {ja:"…", …}
   ・かならず クリアできる 「こたえ」（やり方）を、何通りか ある ものは ぜんぶ 書く。 */
(function(root){
    var RR = root.RR || (typeof require !== "undefined" ? require("./rr-core.js") : null); if(!RR) return;
    function P(ja, en, zh, ko){ return {ja: ja, en: en, zh: zh, ko: ko}; }
    var TIPS = RR.TIPS = {};
    TIPS.tap = P(["まとは きえる まえに、ちいさくなって いく ものから タップ。ぜんぶ ちかくの ものを あわてず じゅんばんに！", "まとの まんなかを ねらうより、「まとの うえ」ならどこでも OK。ゆびを はなさず ぽんぽん タップしよう。"],
        ["Tap the target that is shrinking fastest first, then work through the rest calmly.", "You do not need the exact center — anywhere on a target counts. Tap rhythmically."],
        ["先点缩得最快的靶子，再冷静地依次点其他的。", "不用瞄准正中心，点在靶子上任何位置都算。有节奏地连点。"],
        ["가장 빨리 작아지는 과녁부터 누르고 나머지는 차분히 차례대로!", "정중앙이 아니어도 과녁 위면 어디든 OK. 리듬 있게 톡톡!"]);
    TIPS.dodge = P(["いちばん したに ちかい かべの すきまへ むかう。ひとつ さきの すきまも ちらっと みておこう。", "すきまが ひろい ほう（となりと つながって いる ところ）を えらぶと、よこに うごく きょりが みじかく すむよ。"],
        ["Head for the gap in the wall closest to you, and glance at the next gap too.", "Choose the gap that lines up with the next one so you only move a little sideways."],
        ["朝离你最近那堵墙的缺口走，同时瞄一眼下一个缺口。", "选和下一个缺口连得上的缺口，横向移动的距离就会更短。"],
        ["가장 가까운 벽의 틈으로 가고, 다음 틈도 슬쩍 봐 두세요.", "다음 틈과 이어지는 틈을 고르면 옆으로 움직일 거리가 짧아져요."]);
    TIPS.catch = P(["かごを フルーツの したへ。💣が おちて くる ところは さけて、かごを よこに ずらすだけ。", "いちどに たくさん おちて きたら、したに ちかい ものから 1つずつ。"],
        ["Slide the basket under a fruit and step aside from every 💣.", "When many things fall at once, take the lowest ones first, one at a time."],
        ["把篮子移到水果下面，遇到💣就横着躲开。", "同时掉下很多时，先接最低的，一个一个来。"],
        ["바구니를 과일 아래로! 💣이 떨어지는 곳은 옆으로 피해요.", "한꺼번에 떨어지면 가장 아래에 있는 것부터 하나씩."]);
    TIPS.timing = P(["バーが みどりの ゾーンに はいる すこし まえに タップ。ゆびが うごく ぶん、ちょっと はやめが ちょうど いい。", "3かい ぜんぶ ぴったりでなくても OK。ゾーンの まんなかを めざして、リズムで おぼえよう。"],
        ["Tap a hair before the bar enters the green zone — your finger needs a moment.", "You do not need perfection: aim for the middle of the zone and learn the rhythm."],
        ["在指示条进入绿色区域的稍早一点点点按，手指需要一点反应时间。", "不必每次都完美，瞄准区域中央，记住节奏。"],
        ["바가 초록 구간에 들어가기 조금 전에 터치! 손가락 반응 시간이 있으니까요.", "완벽하지 않아도 돼요. 구간 한가운데를 노리며 리듬을 익혀요."]);
    TIPS.count = P(["ひだりと みぎで 「ちらばって いる ほう」より「ぎゅっと あつまって いる ほう」を 見ると かぞえやすい。", "ぜんぶ かぞえなくて OK。ぱっと みて おおきな かたまりの ほうを えらぼう。"],
        ["Count the clumps, not the dots — a tight cluster is easier to judge than a scattered one.", "No need to count everything: pick the side that looks bigger at a glance."],
        ["数“团块”比数一个个点更容易——集中的比分散的好判断。", "不用全数完，一眼看上去更大的一边就是答案。"],
        ["흩어진 점보다 뭉쳐 있는 덩어리를 보면 세기 쉬워요.", "전부 셀 필요 없이 한눈에 더 커 보이는 쪽을 고르세요."]);
    TIPS.color = P(["うえの いろを ことばで となえながら さがす（あか！ あお！）。にている いろは、あかるさの ちがいを みよう。"],
        ["Say the top color out loud in your head (red! blue!) while you search. For similar shades, compare brightness."],
        ["一边在心里念上方的颜色（红！蓝！）一边找。相近的颜色就比较亮度。"],
        ["위의 색을 속으로 외치며(빨강! 파랑!) 찾아요. 비슷한 색은 밝기를 비교하세요."]);
    TIPS.odd = P(["ぜんぶを くらべずに、よこと たての 「ならび」を ざっと みる。むきや いろが ちがう ひとつが うかびあがるよ。", "めが つかれたら、いちど まばたき。ちがう ものは かならず 1こ だけ あるよ！"],
        ["Skim rows and columns instead of comparing every piece; the odd one in direction or color pops out.", "If your eyes tire, blink once — there is always exactly one odd item."],
        ["不要逐个比较，整行整列扫一眼，方向或颜色不同的那个会跳出来。", "眼睛花了就眨一下眼——必定有且只有一个不同的。"],
        ["하나하나 비교하지 말고 가로세로 줄을 훑어보면 방향이나 색이 다른 하나가 튀어 보여요.", "눈이 아프면 한 번 깜빡! 다른 것은 반드시 하나 있어요."]);
    TIPS.memory = P(["ひかった じゅんばんを 「1・2・3…」と こえに だして かぞえる。ばしょの かたちで おぼえても OK（Z の かたち、など）。", "ながく なって きたら、さいしょの 3つ・つぎの 3つ、と くぎって おぼえよう。"],
        ["Count the flashes aloud (1, 2, 3…), or remember the shape the path makes (like a Z).", "For long sequences, chunk them into groups of three."],
        ["边出声数“1、2、3……”边记，或者记路线的形状（比如一个Z）。", "序列变长后，每三个分成一组来记。"],
        ["번쩍인 순서를 ‘1, 2, 3…’ 소리 내어 세거나 경로 모양(Z자 등)으로 기억해요.", "길어지면 3개씩 끊어서 외우세요."]);
    TIPS.jump = P(["しょうがいぶつが ゆびの ちょっと てまえに きた とき タップ。はやすぎると おりる ときに ぶつかるよ。", "ひくい ものは ちいさく、ながい ものは はやめに ジャンプ。2れんぞくは 1かいの ジャンプで こせる ことも！"],
        ["Tap when the obstacle is just in front of you — too early and you land on it.", "Jump a little earlier for long obstacles; sometimes one jump clears two close ones."],
        ["障碍物到你面前一点点时点按。太早的话落地会撞上。", "遇到长的障碍要稍早跳；有时一跳就能越过相邻的两个。"],
        ["장애물이 바로 앞에 왔을 때 터치! 너무 빠르면 내려올 때 부딪혀요.", "긴 장애물은 조금 일찍 점프. 붙어 있는 둘을 한 번에 넘을 수도 있어요."]);
    TIPS.shoot = P(["いちばん したに ちかい ブロックから ねらう。ちゃんと ねらうより、たくさん うつ ほうが つよい！", "まんなかの ブロックに あてて、ほかの ブロックも まきこもう。"],
        ["Shoot the blocks nearest the bottom first. Volume beats precision.", "Aim at the middle of the cluster to hit its neighbors too."],
        ["先打离底部最近的方块。多打比瞄准更有效！", "瞄准方块群中间，顺便打到旁边的。"],
        ["가장 아래에 가까운 블록부터! 정확함보다 많이 쏘는 게 강해요.", "무리의 한가운데를 맞혀 주변 블록도 함께 없애요."]);
    TIPS.stack = P(["いちばん うえの ブロックの まうえで タップ。すこしくらい ずれても、つぎで とりかえせる。", "ずれが おおきい ときは、つぎの ブロックを わざと はんたいがわに ずらして ならそう。"],
        ["Tap when the moving block is right above the tower. Small slips can be fixed next time.", "If you slipped to one side, drop the next one slightly on the other side to even it out."],
        ["在移动方块正好位于塔顶上方时点按。小偏差下一块还能补回来。", "偏向一侧后，下一块故意偏向另一侧来找平。"],
        ["움직이는 블록이 탑 바로 위에 왔을 때 터치! 조금 어긋나도 다음에 만회할 수 있어요.", "한쪽으로 쏠렸다면 다음 블록은 반대쪽으로 살짝 놓아 균형을 맞춰요."]);
    TIPS.balloon = P(["おおきい ふうせんより、うえへ のぼって いく ものを さきに！ にげられた かずを みながら。", "ちかくの ふうせん どうしを つづけて タップ。ゆびの いどうは すくなく。"],
        ["Pop the balloons that are about to float away before the big ones.", "Chain nearby balloons so your finger moves less."],
        ["先戳快要飞走的气球，再戳大的。", "连续点相邻的气球，减少手指的移动。"],
        ["큰 풍선보다 곧 날아갈 풍선부터! 놓친 개수를 세어 보세요.", "가까운 풍선끼리 이어서 터뜨리면 손가락 이동이 줄어요."]);
    TIPS.balance = P(["ボールが かたむいた ほうの 「はんたい」へ ゆびを うごかす。ちょっとずつ、こまめに。", "まんなかに もどして ボールを いちばん まんなかで ゆらさない のが こつ。"],
        ["Move your finger opposite to where the ball is rolling — small, frequent moves.", "Bring it back to the middle so the ball settles near the center."],
        ["球往哪边滚，手指就往反方向动——小幅、勤快地调整。", "把球带回中间，让它在正中央附近稳住。"],
        ["공이 기운 쪽의 반대로 손가락을 움직여요. 조금씩 자주!", "공을 한가운데로 돌려놓고 중앙에서 흔들리게 하는 게 요령이에요."]);
    TIPS.flame = P(["いちばん おおきい ひを さきに けす。ちいさい ひは あとで OK。", "ひが ふえすぎる まえに、ちいさい うちに こまめに タップ しておくのも ひとつの てだて。"],
        ["Put out the biggest flame first; small ones can wait.", "Alternatively, tap tiny flames early before they multiply."],
        ["先扑灭最大的火，小火可以晚点处理。", "也可以趁火还小、没变多时就勤快地点掉。"],
        ["가장 큰 불부터 끄세요. 작은 불은 나중에!", "불이 늘기 전에 작을 때 자주 눌러 두는 방법도 있어요."]);
    TIPS.rhythm = P(["「おと」が せんに かさなる しゅんかんを みる。めを つぶって おとだけで あわせても OK。", "さいしょの 1かいを みおくって、リズムを つかんでから あてよう。"],
        ["Watch the moment the note meets the line; closing your eyes and using the sound works too.", "Let the first note pass, catch the rhythm, then hit the rest."],
        ["看音符与线重合的瞬间；闭上眼睛只听声音也可以。", "先放过第一次，抓住节奏后再去命中。"],
        ["음표가 선과 겹치는 순간을 봐요. 눈을 감고 소리만으로 맞춰도 OK!", "첫 번째는 흘려보내고 리듬을 잡은 뒤 맞혀 봐요."]);
    TIPS.slice = P(["ゆびを ながく すべらせて、ならんだ フルーツを いっぺんに きる。💣の ところだけ ゆびを あげて とばそう。", "💣の ちかくは いちど ゆびを はなして、フルーツだけ きる。"],
        ["Swipe long and slice several fruits in one stroke. Lift your finger over any 💣.", "Release near a 💣 and swipe again past it."],
        ["长长地划过去，一次切多个水果。遇到💣就抬手跳过。", "靠近💣时先松手，再从后面划过。"],
        ["길게 쓸어서 과일을 한 번에 여러 개 잘라요. 💣 위에서는 손가락을 떼세요.", "💣 근처에서는 한번 떼었다가 지나서 다시 쓸어요."]);
    TIPS.star = P(["⭐の とんがりを さがす。まるい ものや しかくい ものに まぎれても、とんがりは めだつ。", "うごきを おいかけず、いちどに ぜんたいを ぼんやり みる と みつかりやすい。"],
        ["Look for the pointy tips of ⭐ — they stand out among round and square shapes.", "Do not chase one shape; look at the whole screen softly."],
        ["找⭐的尖角——在圆形和方形里很显眼。", "不要追着某一个图形，放松地看整个画面更容易发现。"],
        ["⭐의 뾰족한 끝을 찾아요. 둥글거나 네모난 것 사이에서 눈에 띄어요.", "하나를 쫓지 말고 화면 전체를 멍하니 보면 더 잘 보여요."]);
    TIPS.reel = P(["マークが ゆっくり まわる ときを ねらう。まんなかに くる 1つまえで タップする くらいが ちょうど いい。", "ひとつずつ ちがう マークを おぼえて、さきに おぼえた ものから あてよう。"],
        ["Aim while the symbols slow down; tapping one step early is about right.", "Learn the symbol order and hit the ones you remember first."],
        ["趁图案转得慢时下手；在它到中间前一格点按最合适。", "记住图案顺序，先命中记得住的那些。"],
        ["마크가 느리게 돌 때를 노려요. 가운데 오기 한 칸 전에 터치하면 딱 맞아요.", "마크 순서를 외워 두고 외운 것부터 맞혀요."]);
    TIPS.react = P(["あかの あいだは ゆびを うかせて まつ。あおに なる しゅんかんを みて、すぐ タップ。", "「はやすぎ」は しっぱいなので、おちついて。ブザーの ような おとが きこえたら それが あいず。"],
        ["Keep your finger hovering during red; tap the moment it turns blue.", "Tapping early fails, so stay calm. A cue sound also tells you when."],
        ["红灯时手指悬着等，一变蓝立刻点按。", "太早会失败，请保持冷静。听到提示音也是信号。"],
        ["빨강인 동안은 손가락을 띄우고 기다리다가 파랑이 되는 순간 바로 터치!", "너무 빠르면 실패니 침착하게. 신호음이 들리면 그것도 신호예요."]);
    TIPS.math = P(["くりあがりの ない けいさんから かんがえる。こたえの ひとの くらいだけ みて けしていく と はやい。", "じぶんで こたえを だして から えらぶ。えらぶ ボタンの ならびは まいかい ちがうよ。"],
        ["Check the ones digit first — it eliminates wrong choices fast.", "Work out the answer yourself before looking at the buttons; their order changes every time."],
        ["先看个位数，能很快排除错误选项。", "先自己算出答案再看按钮，按钮顺序每次都不同。"],
        ["일의 자리부터 보면 오답을 빨리 지울 수 있어요.", "먼저 스스로 답을 구한 뒤 버튼을 보세요. 버튼 순서는 매번 달라요."]);
    TIPS.path = P(["ゆびを ゆっくり、みちの まんなかを おうように なぞる。さきを みすぎず、すこし さきの カーブに あわせる。", "はみだしそうに なったら、いったん とまる。うごかしすぎないのが こつ。"],
        ["Trace the center of the road slowly, matching the curve a little ahead of you.", "If you drift, stop for a moment. Moving less is the trick."],
        ["慢慢描着路的中线，配合前方一点点的弯道。", "快要出界时先停一下，少动就是诀窍。"],
        ["길의 한가운데를 천천히 따라가며 조금 앞의 커브에 맞추세요.", "벗어날 것 같으면 잠깐 멈춰요. 덜 움직이는 게 요령!"]);
    TIPS.coins = P(["おばけから いちばん とおい コインを むすぶ みちを えらぶ。おばけの うしろを とおれば あんぜん。", "おばけが ちかづいたら、まっすぐ にげずに コーナーで ぐるっと まわりこもう。"],
        ["Plan a route through coins far from the ghost; behind the ghost is safe.", "When the ghost closes in, loop around a corner instead of running straight."],
        ["规划一条穿过离幽灵最远金币的路线；绕到幽灵身后最安全。", "幽灵逼近时别直线逃跑，绕个弯子。"],
        ["유령에게서 가장 먼 코인을 잇는 길을 고르세요. 유령 뒤쪽이 안전해요.", "유령이 다가오면 직선으로 도망가지 말고 모퉁이를 돌아 피해요."]);
    TIPS.pairs = P(["さいしょの 2まいは ぜんぶ ちがう カードを めくって、ばしょを おぼえる。2かいめから あてて いける。", "とくに めだつ えがらから おぼえる。めくった カードの ばしょを こえに だして おぼえよう。"],
        ["Flip cards that you have not seen to learn their positions; matches get easier from the second pass.", "Memorize the most distinctive pictures first and say each position aloud."],
        ["先翻没见过的牌记住位置，第二轮开始就好配了。", "先记最有特点的图案，并出声念出位置。"],
        ["처음엔 못 본 카드를 뒤집어 위치를 외우세요. 두 번째부터는 맞추기 쉬워져요.", "눈에 띄는 그림부터 외우고 위치를 소리 내어 말해요."]);
    TIPS.breakout = P(["ボールが おちる ばしょの したに パドルを さきまわり。ボールの かどに あてると かくどを かえられる。", "かべに あたって もどって くる ボールを まつ。むりに おいかけず、まんなかで まつ のが あんぜん。"],
        ["Get the paddle under where the ball will land; hitting with the edge changes the angle.", "Wait near the middle instead of chasing — it is safer."],
        ["把挡板提前移到球的落点下方；用边缘击球可以改变角度。", "别硬追，在中间等着更安全。"],
        ["공이 떨어질 곳 아래에 패들을 먼저 가져다 놓아요. 가장자리로 치면 각도가 바뀌어요.", "무리해서 쫓지 말고 가운데서 기다리는 게 안전해요."]);

    // ===== ルール（12）=====
    var MT = RR.MODTIPS = {};
    MT.mirror = P("ひだりみぎが ぎゃく。ゆびを うごかす まえに「はんたい！」と ひとこと となえよう。", "Left and right are swapped. Say \"opposite!\" before you move.", "左右反了。动手前先默念一句“反的！”。", "좌우가 반대예요. 움직이기 전에 ‘반대!’라고 한마디 해요.");
    MT.invert = P("うえしたも ひだりみぎも ぎゃく。ゆっくり ゆびを うごかして、くせに なるまで ならそう。", "Everything is reversed. Move slowly until it feels natural.", "上下左右全反。慢慢动手指，适应后再提速。", "위아래, 좌우 모두 반대예요. 천천히 움직여 익숙해져요.");
    MT.upside = P("がめんが さかさま。えが さかさまでも、さわる ばしょは ふつうの ままの ことが おおいよ。", "The screen is upside down; look at the picture first, then move.", "画面颠倒了。先看清图像再动手。", "화면이 거꾸로예요. 그림을 먼저 보고 움직여요.");
    MT.dark = P("まわりが くらい。ゆびを ゆっくり うごかして、ひかりで さがす。ゆびを うごかしながら ぜんたいを みわたそう。", "Only around your finger is lit. Sweep slowly and scan.", "只有手指周围有光。慢慢移动手指扫视。", "손가락 주변만 보여요. 천천히 쓸면서 훑어봐요.");
    MT.shake = P("がめんが ゆれる。ゆれる はばを かんがえて、まんなかを ねらう。", "The screen wobbles. Aim for the middle of the sway.", "画面在晃动。瞄准晃动范围的中间。", "화면이 흔들려요. 흔들림의 중앙을 노려요.");
    MT.spin = P("がめんが まわる。まわる むきを みて、ゆびを その さきに おく。", "The screen rotates. Place your finger where things are heading.", "画面在旋转。把手指放在目标将要到达的位置。", "화면이 돌아요. 목표가 갈 곳에 손가락을 놓아요.");
    MT.zoom = P("がめんが おおきい。まわりが みえにくいので、はしを しっかり みておこう。", "The screen is zoomed. Edges are harder to see, so check them first.", "画面放大了，周围看不清，先确认边缘。", "화면이 확대돼요. 가장자리가 안 보이니 먼저 확인해요.");
    MT.fast = P("ぜんぶが はやい。さきを よんで ゆびを さきに うごかす。", "Everything is faster. Move your finger ahead of the action.", "一切都变快了。预判并提前移动手指。", "모든 게 빨라요. 앞을 읽고 손가락을 먼저 움직여요.");
    MT.slow = P("ぜんぶが ゆっくり。あせらず ていねいに。ただし じかんは かわらないよ。", "Everything is slow — be careful, but the clock still runs.", "一切变慢了。别急，仔细做，但时间不会变。", "모든 게 느려요. 서두르지 말되 시간은 그대로예요.");
    MT.big = P("まとが おおきい。チャンス！ ぜんぶ おおきく ねらって OK。", "Targets are huge — go big!", "目标变大了，大胆去点！", "과녁이 커졌어요. 크게 노려요!");
    MT.tiny = P("まとが ちいさい。ゆびを ゆっくり うごかして ていねいに まんなかを ねらう。", "Targets are tiny: move slowly and aim at the middle.", "目标变小了，慢慢移动，瞄准中心。", "과녁이 작아요. 천천히 움직여 한가운데를 노려요.");
    MT.hurry = P("じかんが 70%。さいしょの 1かいを いそいで、のこりは おちついて。", "Only 70% of the time: rush the first action, then stay calm.", "时间只剩70%：第一下抓紧，之后冷静。", "시간이 70%예요. 첫 동작을 서두르고 나머지는 침착하게.");
})(typeof window !== "undefined" ? window : globalThis);
