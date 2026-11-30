"use strict";
/* ことばクラフト：ざいりょう（そざい）500しゅ
   「ざいりょう 25 × かたち 20 = 500」を、プログラムで つくる（ブロックの クラフトゲームの ように、いろいろな ざいりょうで いろいろな かたちが つくれる）。
   ・なまえは 日本語（ひらがな・カタカナ）・英語・韓国語。中国語（簡体字・繁体字）は つかわない。
   ・まだ つかっていない そざいには「なぞなぞ」の ヒントが 出る（ざいりょうの なぞ ＋ かたちの なぞ）。 */
(function(root){
    var P = function(ja, en, ko){ return {ja: ja, en: en, ko: ko}; };

    // ざいりょう：ja=なまえ（「の」で つなぐ） d=おもさ ×  f=すべりにくさ  r=はずみ  c=いろ  burn=もえる  melt=とける
    var MATS = [
        {id: "wood", n: P("き", "Wood", "나무"), d: 1, f: .6, r: .05, c: "#c98a4b", burn: 1, em: "🌲", q: P("もりの きから できた。もえやすい。", "Cut from a forest tree. It burns easily.", "숲의 나무로 만들었어요. 불에 잘 타요.")},
        {id: "stone", n: P("いし", "Stone", "돌"), d: 3.2, f: .65, r: .02, c: "#8d96a6", em: "🌑", q: P("かたくて おもい。かわの そこに ころがっている。", "Hard and heavy. It lies on a riverbed.", "단단하고 무거워요. 강바닥에 굴러다녀요.")},
        {id: "iron", n: P("てつ", "Iron", "철"), d: 4.4, f: .5, r: .03, c: "#6b7380", em: "⛓️", q: P("じしゃくに くっつく おもい かたまり。", "A heavy lump that sticks to magnets.", "자석에 붙는 무거운 덩어리예요.")},
        {id: "gold", n: P("きん", "Gold", "금"), d: 5.6, f: .45, r: .05, c: "#f4c542", em: "🥇", q: P("キラキラの きいろ。おうさまが すき。", "Shiny yellow. Kings love it.", "반짝이는 노란색. 왕이 좋아해요.")},
        {id: "silver", n: P("ぎん", "Silver", "은"), d: 4.8, f: .45, r: .05, c: "#d5dae6", em: "🥈", q: P("つきの いろに にた かがやき。", "A shine like the moon.", "달빛처럼 빛나요.")},
        {id: "copper", n: P("どう", "Copper", "구리"), d: 4.0, f: .5, r: .04, c: "#c8703c", em: "🔶", q: P("10えんだまの ざいりょう。あかっぽい。", "What a 10-yen coin is made of. Reddish.", "10엔 동전의 재료예요. 붉은빛이에요.")},
        {id: "glass", n: P("ガラス", "Glass", "유리"), d: 1.6, f: .12, r: .1, c: "#bfe9ff", em: "🔷", q: P("すきとおって、つるつる。まどに つかう。", "See-through and slippery. Used for windows.", "투명하고 미끄러워요. 창문에 써요.")},
        {id: "rubber", n: P("ゴム", "Rubber", "고무"), d: .9, f: 1.4, r: .92, c: "#3b3f4c", em: "⚫", q: P("ぽよんと はずむ。タイヤの もと。", "Bouncy. What tires are made of.", "통통 튀어요. 타이어의 재료예요.")},
        {id: "brick", n: P("れんが", "Brick", "벽돌"), d: 2.4, f: .8, r: .02, c: "#b4553d", em: "🧱", q: P("あかい かべを つくる、やいた つち。", "Baked clay that makes red walls.", "붉은 벽을 만드는 구운 흙이에요.")},
        {id: "mud", n: P("どろ", "Mud", "진흙"), d: 2.0, f: 3.5, r: 0, c: "#7a5a3a", em: "🍂", q: P("あめの あとの じめん。ぬるぬる くっつく。", "Wet ground after rain. Squishy and sticky.", "비 온 뒤의 땅이에요. 끈적끈적해요.")},
        {id: "sand", n: P("すな", "Sand", "모래"), d: 1.8, f: 2.2, r: 0, c: "#e8d49a", em: "🏖️", q: P("うみべに いっぱい。さらさら。", "Plenty at the beach. Soft and grainy.", "바닷가에 많아요. 보슬보슬해요.")},
        {id: "snow", n: P("ゆき", "Snow", "눈"), d: .5, f: .25, r: .05, c: "#f2f8ff", melt: 1, em: "❄️", q: P("ふゆに ふる しろい もの。とけやすい。", "White stuff in winter. It melts easily.", "겨울에 내리는 하얀 것이에요. 쉽게 녹아요.")},
        {id: "jelly", n: P("ゼリー", "Jelly", "젤리"), d: .7, f: .9, r: .75, c: "#ff8fb8", em: "🍮", q: P("ぷるぷる ゆれる おかし。", "A wobbly sweet.", "말랑말랑 흔들리는 과자예요.")},
        {id: "cotton", n: P("わた", "Cotton", "솜"), d: .12, f: 1.1, r: .1, c: "#fff6ea", burn: 1, em: "☁️", q: P("ふわふわ かるい。ふとんの なか。", "Fluffy and light. Inside a futon.", "폭신하고 가벼워요. 이불 속에 있어요.")},
        {id: "paper", n: P("かみ", "Paper", "종이"), d: .18, f: .7, r: .02, c: "#fffbe8", burn: 1, em: "📄", q: P("ノートに なる うすい もの。もえる。", "Thin stuff that becomes notebooks. It burns.", "공책이 되는 얇은 것이에요. 불에 타요.")},
        {id: "cloth", n: P("ぬの", "Cloth", "천"), d: .3, f: 1.2, r: .05, c: "#ff9b6b", burn: 1, em: "🧵", q: P("ふくに なる やわらかい もの。", "Soft stuff that clothes are made of.", "옷이 되는 부드러운 것이에요.")},
        {id: "clay", n: P("ねんど", "Clay", "점토"), d: 2.1, f: 2.6, r: 0, c: "#d9a38a", em: "🏺", q: P("こねて かたちを つくる つち。", "Earth you knead into shapes.", "주물러서 모양을 만드는 흙이에요.")},
        {id: "candy", n: P("あめ", "Candy", "사탕"), d: 1.3, f: .3, r: .3, c: "#ff6fa5", em: "🍬", q: P("あまくて ぺろぺろ なめる。", "Sweet to lick.", "달콤해서 핥아 먹어요.")},
        {id: "choco", n: P("チョコ", "Choco", "초콜릿"), d: 1.2, f: .6, r: .05, c: "#6b4226", melt: 1, em: "🍫", q: P("あまくて とけやすい、ちゃいろの おかし。", "A sweet brown treat that melts.", "달고 잘 녹는 갈색 과자예요.")},
        {id: "cheese", n: P("チーズ", "Cheese", "치즈"), d: 1.1, f: .8, r: .05, c: "#ffd45a", em: "🧀", q: P("あなの あいた きいろい たべもの。", "A yellow food full of holes.", "구멍이 뚫린 노란 음식이에요.")},
        {id: "crystal", n: P("クリスタル", "Crystal", "크리스탈"), d: 2.6, f: .2, r: .15, c: "#b48cff", em: "🔮", q: P("ほうせきの ように かがやく むらさき。", "A jewel-like purple glow.", "보석처럼 빛나는 보라색이에요.")},
        {id: "diamond", n: P("ダイヤ", "Diamond", "다이아"), d: 3.8, f: .1, r: .2, c: "#9de8ff", em: "💎", q: P("せかいで いちばん かたい ほうせき。", "The hardest jewel in the world.", "세상에서 가장 단단한 보석이에요.")},
        {id: "slime", n: P("スライム", "Slime", "슬라임"), d: .8, f: 6, r: .5, c: "#7ad86a", em: "🍏", q: P("ねばねば べったり くっつく みどり。", "Green goo that sticks to everything.", "끈적끈적 달라붙는 초록색이에요.")},
        {id: "bamboo", n: P("たけ", "Bamboo", "대나무"), d: .7, f: .55, r: .1, c: "#8ac26a", burn: 1, em: "🎋", q: P("パンダが たべる、ふしの ある まっすぐな くさ。", "Straight, jointed, and pandas eat it.", "판다가 먹는 마디 있는 곧은 풀이에요.")},
        {id: "moon", n: P("つき", "Moon", "달"), d: .4, f: .35, r: .35, c: "#fff0b8", em: "🌙", q: P("よるの そらの ひかる いし。かるい。", "A glowing rock in the night sky. Light.", "밤하늘에 빛나는 돌이에요. 가벼워요.")}
    ];

    // かたち：ja=なまえ w,h=おおきさ（箱） r=はんけい（まる） a0=はじめの かたむき  fixed=うごかない
    var FORMS = [
        {id: "block", n: P("ブロック", "Block", "블록"), s: "box", w: 58, h: 58, d: 1, q: P("しかくくて つみあげられる。", "Square and stackable.", "네모나서 쌓을 수 있어요.")},
        {id: "cube", n: P("キューブ", "Cube", "큐브"), s: "box", w: 32, h: 32, d: 1, q: P("ちいさな さいころの かたち。", "A tiny dice shape.", "작은 주사위 모양이에요.")},
        {id: "plate", n: P("いた", "Plate", "판"), s: "box", w: 150, h: 10, d: 1, q: P("うすくて ひらたい。はしの かわり。", "Thin and flat. Works like a bridge.", "얇고 평평해요. 다리 대신이에요.")},
        {id: "pole", n: P("ぼう", "Pole", "막대"), s: "box", w: 230, h: 9, d: 1, q: P("ほそくて とても ながい。", "Thin and very long.", "가늘고 아주 길어요.")},
        {id: "pillar", n: P("はしら", "Pillar", "기둥"), s: "box", w: 16, h: 124, d: 1, q: P("たてに ながい。たおれると おおきな おと。", "Tall and upright. It falls with a bang.", "세로로 길어요. 쓰러지면 쾅 소리가 나요.")},
        {id: "ball", n: P("ボール", "Ball", "공"), s: "circle", r: 22, d: 1, q: P("まるくて ころころ ころがる。", "Round and rolls away.", "동그랗고 데굴데굴 굴러요.")},
        {id: "bigball", n: P("おおだま", "Big Ball", "큰 공"), s: "circle", r: 40, d: 1, q: P("おおきな まるい かたまり。", "A big round lump.", "커다란 동그란 덩어리예요.")},
        {id: "bead", n: P("ビーズ", "Bead", "구슬"), s: "circle", r: 11, d: 1, q: P("つぶのように ちいさい まる。", "A grain-sized circle.", "알갱이처럼 작은 동그라미예요.")},
        {id: "tile", n: P("タイル", "Tile", "타일"), s: "box", w: 70, h: 8, d: 1, q: P("ゆかに しく うすい しかく。", "A thin square laid on the floor.", "바닥에 까는 얇은 네모예요.")},
        {id: "beam", n: P("ビーム", "Beam", "빔"), s: "box", w: 290, h: 16, d: 1, q: P("おおきな たてものを ささえる ながい ざい。", "A long piece that holds up big buildings.", "큰 건물을 받치는 긴 재료예요.")},
        {id: "domino", n: P("ドミノ", "Domino", "도미노"), s: "box", w: 14, h: 72, d: 1, q: P("ならべて たおすと つぎつぎ たおれる。", "Line them up; they fall one by one.", "줄 세워 쓰러뜨리면 차례로 넘어져요.")},
        {id: "step", n: P("ステップ", "Step", "계단"), s: "box", w: 96, h: 34, d: 1, q: P("かいだんの いちだん ぶん。", "One stair of a staircase.", "계단 한 칸이에요.")},
        {id: "slope", n: P("スロープ", "Slope", "경사로"), s: "box", w: 160, h: 12, fixed: 1, a0: -22, f: .1, d: 1, q: P("ななめの みち。すべりおりる。", "A tilted path to slide down.", "비스듬한 길이에요. 미끄러져 내려가요.")},
        {id: "crate", n: P("ばこ", "Crate", "상자"), s: "box", w: 92, h: 52, d: 1, q: P("ものを いれる ひろい はこ。", "A wide box for storing things.", "물건을 넣는 넓은 상자예요.")},
        {id: "brickf", n: P("かたまり", "Lump", "덩어리"), s: "box", w: 74, h: 30, d: 1, q: P("ずっしり よこながの かたまり。", "A heavy, wide lump.", "묵직한 가로로 긴 덩어리예요.")},
        {id: "pad", n: P("パッド", "Pad", "패드"), s: "box", w: 104, h: 22, d: 1, q: P("ふんで のる ひらたい クッション。", "A flat cushion you step on.", "밟고 올라서는 평평한 쿠션이에요.")},
        {id: "disc", n: P("えんばん", "Disc", "원반"), s: "circle", r: 30, d: .7, q: P("まるくて うすい、とばして あそぶ。", "Round and thin, thrown for fun.", "둥글고 얇아서 던지고 놀아요.")},
        {id: "egg", n: P("たまご", "Egg", "알"), s: "circle", r: 17, d: .9, q: P("われやすい まるい いのち。", "A fragile round beginning of life.", "깨지기 쉬운 동그란 생명이에요.")},
        {id: "ring", n: P("リング", "Ring", "링"), s: "circle", r: 26, d: .6, q: P("まんなかが からっぽの わ。", "A loop with an empty middle.", "가운데가 빈 고리예요.")},
        {id: "wedge", n: P("くさび", "Wedge", "쐐기"), s: "box", w: 120, h: 18, d: 1.1, a0: 12, f: .3, q: P("すきまに さしこむ ななめの かたまり。", "A slanted lump pushed into gaps.", "틈에 끼우는 비스듬한 덩어리예요.")}
    ];

    var G = .0014;     // もとの おもさ（密度）
    function build(){
        var out = [];
        MATS.forEach(function(m){
            FORMS.forEach(function(f){
                var t = {shape: f.s, density: +(G * m.d * f.d).toFixed(5), friction: +Math.max(0, Math.min(8, (f.f != null ? f.f : m.f))).toFixed(2), restitution: m.r, color: m.c};
                if(f.s === "circle") t.r = f.r; else { t.w = f.w; t.h = f.h; }
                if(f.fixed) t.fixed = 1;
                if(f.a0) t.a0 = f.a0;
                if(f.s === "box" && f.w >= 120 && !f.fixed) t.ramped = 1;
                if(m.burn) t.burn = 1;
                if(m.melt) t.melt = 1;
                if(m.id === "iron") t.metal = 1;
                out.push({id: m.id + "-" + f.id, emoji: m.em, mat: m.id, form: f.id, cat: m.id,
                    ja: [m.n.ja + "の" + f.n.ja], en: [m.n.en + " " + f.n.en, (m.n.en + f.n.en).toLowerCase()], ko: [m.n.ko + " " + f.n.ko], t: t});
            });
        });
        return out;
    }
    var NOUNS = build();
    var MMAP = {}, FMAP = {}; MATS.forEach(function(m){ MMAP[m.id] = m; }); FORMS.forEach(function(f){ FMAP[f.id] = f; });

    // とくべつな そざい（うごき・はたらきが ある もの）の なぞなぞ
    var SR = {
        plank: P("たにに わたして むこうぎしへ いける。", "Laid over a gap, you can cross to the far side.", "골짜기에 걸쳐 건너편으로 갈 수 있어요."),
        stick: P("ほそくて ながい。さきで つつけそう。", "Thin and long. You could poke with its tip.", "가늘고 길어요. 끝으로 콕콕 찌를 수 있어요."),
        log: P("もりの おおきな きを きった まるい もの。", "A round cut from a big forest tree.", "숲의 큰 나무를 잘라 둥근 것이에요."),
        stone: P("かわの そこで ころがる かたい まる。", "A hard round thing on a riverbed.", "강바닥의 단단한 동그라미예요."),
        rock: P("やまに ある、いしの おおきい やつ。", "A much bigger stone from the mountains.", "산에 있는 아주 큰 돌이에요."),
        box: P("つみあげて あそぶ しかくい いれもの。", "A square container for stacking.", "쌓아서 노는 네모난 그릇이에요."),
        iron: P("じしゃくが だいすき。おもい かたまり。", "Magnets adore it. A heavy lump.", "자석이 정말 좋아하는 무거운 덩어리예요."),
        ice: P("ふゆに できる すべりやすい かたまり。", "A winter lump that is very slippery.", "겨울에 생기는 아주 미끄러운 덩어리예요."),
        ramp: P("こうえんで すべって あそぶ ななめの いた。", "A tilted board you slide down in the park.", "공원에서 미끄러져 노는 비스듬한 판이에요."),
        spring: P("おすと ぐいっと はねかえす くるくる。", "Push it and it springs right back.", "누르면 쑥 튀어 오르는 빙글빙글이에요."),
        trampoline: P("のって ぴょんぴょん たかく とべる。", "Hop on it and jump up high.", "올라가서 폴짝폴짝 높이 뛰어요."),
        wind: P("めに みえないけど はっぱを ゆらす。", "You can't see it, but it shakes leaves.", "눈에 보이지 않지만 나뭇잎을 흔들어요."),
        fan: P("スイッチを いれると かぜを おくる きかい。", "A machine that blows air when switched on.", "스위치를 켜면 바람을 보내는 기계예요."),
        balloon: P("ひもを つけると そらへ ふわふわ のぼる。", "Tie a string and it floats into the sky.", "끈을 달면 하늘로 둥실 올라가요."),
        rocket: P("カウントダウンの あと、そらへ ビューン。", "After the countdown, it zooms into the sky.", "카운트다운 뒤 하늘로 슝 날아가요."),
        bomb: P("ひを つけると ドカーン！", "Light the fuse and BOOM!", "불을 붙이면 쾅!"),
        fire: P("あつくて ゆらゆら。きを もやしちゃう。", "Hot and flickering. It burns wood.", "뜨겁고 일렁여요. 나무를 태워요."),
        water: P("ごくごく のめる、うみや かわの もと。", "What seas and rivers are made of.", "바다와 강을 이루는 마실 수 있는 것이에요."),
        magnet: P("エヌきょくと エスきょく。てつを ひきよせる。", "Has N and S poles. Pulls iron in.", "N극과 S극이 있어요. 철을 끌어당겨요."),
        feather: P("とりの からだに はえて、とっても かるい。", "Grows on birds and weighs almost nothing.", "새의 몸에 나 있고 아주 가벼워요."),
        swing: P("こうえんで ゆらゆら こぐ。", "You pump it back and forth in the park.", "공원에서 앞뒤로 흔들며 타요."),
        seesaw: P("ふたりで のって、ぎったん ばっこん。", "Two ride it: up and down!", "둘이 타고 시소 오르락내리락!"),
        wheel: P("ころころ まわって くるまを はしらせる。", "Rolls round and makes cars go.", "데굴데굴 굴러 자동차를 달리게 해요."),
        cannon: P("たまを どーんと とばす おおきな つつ。", "A big tube that fires shots.", "포탄을 쾅 쏘는 커다란 통이에요."),
        float: P("うえも したも ない ひろい ところ。ふわふわ うかぶ。", "A wide place with no up or down. Things float.", "위도 아래도 없는 넓은 곳. 둥실 떠올라요."),
        glue: P("ぺたっと くっつける。", "Sticks things together.", "착 붙여요."),
        umbrella: P("あめの ひに ひらく。そらから おりるときも。", "Opened on rainy days, or to drift down from the sky.", "비 오는 날 펴요. 하늘에서 내려올 때도 써요."),
        bird: P("つばさで そらを とぶ いきもの。", "A creature that flies on wings.", "날개로 하늘을 나는 생물이에요."),
        ball: P("けって あそぶ まるい もの。", "A round thing you kick around.", "차며 노는 동그란 것이에요."),
        domino: P("ならべて たおすと つぎつぎ ばたばた。", "Line up, tip over, and they fall in a row.", "줄 세워 쓰러뜨리면 차례로 쓰러져요.")
    };

    /** なぞなぞ：ざいりょう ＋ かたち（まだ つかっていない そざいの ヒント） */
    function riddle(id, lang){
        var l = (lang === "en" || lang === "ko") ? lang : "ja";
        var head = {ja: "なぞなぞ：", en: "Riddle: ", ko: "수수께끼: "}[l], tail = {ja: "さて、なんでしょう？", en: "What could it be?", ko: "무엇일까요?"}[l];
        if(SR[id]) return head + SR[id][l] + " " + tail;
        var n = null; for(var i = 0; i < NOUNS.length; i++){ if(NOUNS[i].id === id){ n = NOUNS[i]; break; } }
        if(!n) return "";
        var m = MMAP[n.mat], f = FMAP[n.form];
        return head + m.q[l] + " " + f.q[l] + " " + tail;
    }
    root.WCMat = {nouns: NOUNS, mats: MATS, forms: FORMS, riddle: riddle, MMAP: MMAP, FMAP: FMAP};
    if(typeof module !== "undefined" && module.exports) module.exports = root.WCMat;
})(typeof window !== "undefined" ? window : globalThis);
