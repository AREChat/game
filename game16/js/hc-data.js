// ===== ヒーローコレクションRPG：データ（オリジナル）=====
// 文字は [日本語, English, 中文, 한국어]。 名前・絵・うた・ゲームの ルールは ぜんぶ ARE の オリジナルです。
export const LANGS = ["ja", "en", "zh", "ko"];
export const PERS = [
  {id: "genki", n: ["げんき", "Cheerful", "活泼", "활발"], m: {atk: 1.1, def: .95, spd: 1.05, luck: 1}, face: 0},
  {id: "calm", n: ["おだやか", "Calm", "温和", "온화"], m: {hp: 1.12, heal: 1.15, luck: 1}, face: 1},
  {id: "cool", n: ["クール", "Cool", "冷静", "쿨"], m: {atk: 1.05, spd: 1.12, luck: 1}, face: 2},
  {id: "sweet", n: ["あまえんぼう", "Sweet", "爱撒娇", "응석꾸러기"], m: {hp: .95, luck: 1.25}, face: 3},
  {id: "serious", n: ["まじめ", "Serious", "认真", "성실"], m: {def: 1.12, luck: 1}, face: 4},
  {id: "funny", n: ["おちゃめ", "Goofy", "调皮", "장난꾸러기"], m: {luck: 1.35, spd: 1.04}, face: 5}
];
// クラス（RPG の しょくぎょう）。 base＝レベル1の つよさ、gr＝1レベルごとの のびしろ
export const CLASSES = {
  hero: {n: ["ゆうしゃ", "Hero", "勇者", "용사"], base: {hp: 60, sp: 14, atk: 12, mag: 6, def: 7, spd: 8}, gr: {hp: 9, sp: 1.6, atk: 2.1, mag: .8, def: 1.2, spd: 1}, icon: "⚔️"},
  mage: {n: ["まほうつかい", "Mage", "魔法师", "마법사"], base: {hp: 44, sp: 26, atk: 6, mag: 13, def: 5, spd: 9}, gr: {hp: 6.5, sp: 3, atk: .8, mag: 2.3, def: .8, spd: 1.1}, icon: "🪄"},
  guard: {n: ["まもりて", "Guardian", "守护者", "수호자"], base: {hp: 78, sp: 12, atk: 9, mag: 4, def: 12, spd: 5}, gr: {hp: 11.5, sp: 1.3, atk: 1.4, mag: .5, def: 2, spd: .7}, icon: "🛡️"},
  healer: {n: ["いやしびと", "Healer", "治愈师", "치유사"], base: {hp: 48, sp: 24, atk: 5, mag: 11, def: 6, spd: 8}, gr: {hp: 7, sp: 2.8, atk: .7, mag: 2, def: 1, spd: 1}, icon: "💖"},
  singer: {n: ["うたいて", "Singer", "歌手", "가수"], base: {hp: 50, sp: 28, atk: 7, mag: 9, def: 6, spd: 11}, gr: {hp: 7.5, sp: 3.2, atk: 1, mag: 1.6, def: 1, spd: 1.4}, icon: "🎤"},
  baby: {n: ["あかちゃん", "Baby", "宝宝", "아기"], base: {hp: 42, sp: 20, atk: 6, mag: 9, def: 5, spd: 12}, gr: {hp: 7.4, sp: 2.2, atk: 1.25, mag: 1.9, def: 1.05, spd: 1.2}, icon: "🍼"}
};
// とくぎ：kind＝dmg(たんたい) aoe(ぜんたい) heal healAll buff(ぜんいん こうげき) guard(ぜんいん ぼうぎょ) regen stun revive
export const SKILLS = {
  hero: [
    {id: "h1", n: ["ひかりのけん", "Light Blade", "光之剑", "빛의 검"], lv: 1, sp: 3, kind: "dmg", pow: 1.7, st: "atk"},
    {id: "h2", n: ["いなずまスラッシュ", "Thunder Slash", "雷电斩", "번개 베기"], lv: 5, sp: 6, kind: "dmg", pow: 2.5, st: "atk"},
    {id: "h3", n: ["ヒーローフィニッシュ", "Hero Finish", "英雄终结", "히어로 피니시"], lv: 10, sp: 11, kind: "dmg", pow: 3.7, st: "atk"}
  ],
  mage: [
    {id: "m1", n: ["ほのおのたま", "Fire Orb", "火球", "불꽃 구슬"], lv: 1, sp: 3, kind: "dmg", pow: 1.7, st: "mag"},
    {id: "m2", n: ["きらめくあらし", "Sparkle Storm", "闪耀风暴", "반짝 폭풍"], lv: 5, sp: 8, kind: "aoe", pow: 1.3, st: "mag"},
    {id: "m3", n: ["ほしふり", "Starfall", "流星雨", "별똥별"], lv: 10, sp: 13, kind: "aoe", pow: 2.1, st: "mag"}
  ],
  guard: [
    {id: "g1", n: ["ひかりのたて", "Light Shield", "光之盾", "빛의 방패"], lv: 1, sp: 3, kind: "guard", pow: 1.4},
    {id: "g2", n: ["たてアタック", "Shield Bash", "盾击", "방패 치기"], lv: 5, sp: 5, kind: "dmg", pow: 2.1, st: "atk"},
    {id: "g3", n: ["まもりのかべ", "Wall of Care", "守护之墙", "수호의 벽"], lv: 10, sp: 10, kind: "guard", pow: 2.0}
  ],
  healer: [
    {id: "e1", n: ["ぽかぽか", "Warm Touch", "暖暖", "포근포근"], lv: 1, sp: 3, kind: "heal", pow: 2.0, st: "mag"},
    {id: "e2", n: ["ひろがる いやし", "Wide Heal", "广域治愈", "퍼지는 치유"], lv: 5, sp: 8, kind: "healAll", pow: 1.4, st: "mag"},
    {id: "e3", n: ["いのり", "Prayer", "祈祷", "기도"], lv: 10, sp: 14, kind: "revive", pow: 1.0, st: "mag"}
  ],
  singer: [
    {id: "s1", n: ["げんきのうた", "Pep Song", "元气之歌", "힘나는 노래"], lv: 1, sp: 3, kind: "buff", pow: 1.3},
    {id: "s2", n: ["いやしのうた", "Healing Song", "治愈之歌", "치유의 노래"], lv: 5, sp: 7, kind: "regen", pow: 1.0, st: "mag"},
    {id: "s3", n: ["ひびけ みんなの うた", "Echo of Friends", "友情回响", "친구들의 메아리"], lv: 10, sp: 12, kind: "aoe", pow: 1.9, st: "mag"}
  ],
  baby: [
    {id: "b1", n: ["なきごえ", "Wail", "大哭", "으앙"], lv: 1, sp: 4, kind: "stun", pow: 1},
    {id: "b2", n: ["きゃっきゃ！", "Giggle", "咯咯笑", "꺄르르"], lv: 1, sp: 3, kind: "healAll", pow: .8, st: "mag"},
    {id: "b3", n: ["はいはいアタック", "Crawl Crash", "爬爬冲撞", "아장아장 어택"], lv: 6, sp: 6, kind: "dmg", pow: 2.4, st: "atk"}
  ]
};
export const SONG_FX = {   // 「うたう」の こうか：s1 こうげき上昇／s2 つよい 上昇／s3 ねむり＋かいふく／s4 かいふく
  s1: {n: ["ひろばの あさ", "Morning in the Plaza", "广场的清晨", "광장의 아침"], fx: "atk", icon: "🌅"},
  s2: {n: ["ヒーローのうた", "Hero's Song", "英雄之歌", "히어로의 노래"], fx: "atk2", icon: "🦸"},
  s3: {n: ["ねむねむ ララバイ", "Sleepy Lullaby", "困困摇篮曲", "새근새근 자장가"], fx: "sleep", icon: "🌙"},
  s4: {n: ["おいしい マーチ", "Yummy March", "美味进行曲", "맛있는 행진곡"], fx: "heal", icon: "🍙"}
};
// メロディー：1行ごとに [ドレミの 番号（0=ド 1=レ … 7=1オクターブ上のド）, 長さ（拍）]。 ぜんぶ オリジナル。
export const MELODY = {
  s1: [[[4,1],[4,1],[5,1],[4,1],[2,1],[2,1],[4,2]], [[2,1],[2,1],[3,1],[2,1],[0,1],[0,1],[2,2]], [[4,1],[4,1],[5,1],[6,1],[7,1],[5,1],[4,2]], [[5,1],[4,1],[3,1],[2,1],[1,1],[2,1],[0,2]], [[7,1],[6,1],[5,2],[4,1],[5,1],[4,2]], [[2,1],[4,1],[5,1],[4,1],[2,1],[1,1],[0,3]]],
  s2: [[[0,1],[2,1],[4,1],[4,1],[5,1],[4,1],[2,2]], [[5,1],[5,1],[4,1],[2,1],[3,1],[2,1],[1,2]], [[0,1],[2,1],[4,1],[4,1],[5,1],[7,1],[4,2]], [[7,1],[6,1],[5,1],[4,1],[5,1],[4,1],[2,2]], [[4,1],[4,1],[5,1],[7,2],[7,1],[6,1],[5,2]], [[4,1],[5,1],[6,1],[7,1],[6,1],[4,1],[0,3]]],
  s3: [[[4,2],[2,1],[4,2],[2,1],[0,2]], [[2,2],[4,1],[5,2],[4,1],[2,2]], [[5,1],[4,1],[2,2],[5,1],[4,1],[2,2]], [[2,1],[2,1],[4,1],[2,1],[1,1],[0,2]], [[4,1],[4,1],[2,1],[2,1],[4,1],[4,1],[2,2]], [[5,2],[4,1],[2,1],[1,2],[0,2]]],
  s4: [[[0,1],[2,1],[4,1],[4,1],[2,1],[4,1],[5,2]], [[5,1],[4,1],[2,1],[4,1],[2,1],[1,1],[0,2]], [[2,1],[4,1],[5,1],[5,1],[4,1],[2,1],[4,2]], [[4,1],[5,1],[7,1],[7,1],[5,1],[4,1],[2,2]], [[5,1],[5,1],[4,1],[4,1],[2,1],[2,1],[1,2]], [[2,1],[4,1],[5,1],[4,1],[2,1],[1,1],[0,3]]]
};
export const EXP_MUL = 3;   // けいけんち ばいりつ（バランス調整用）
export const FOODS = [
  {id: "onigiri", e: "🍙", n: ["おにぎり", "Rice Ball", "饭团", "주먹밥"], price: 12, heal: .25, love: 4},
  {id: "cookie", e: "🍪", n: ["クッキー", "Cookie", "饼干", "쿠키"], price: 10, heal: .15, love: 5},
  {id: "milk", e: "🥛", n: ["ミルク", "Milk", "牛奶", "우유"], price: 8, heal: .15, love: 3},
  {id: "pudding", e: "🍮", n: ["プリン", "Pudding", "布丁", "푸딩"], price: 20, heal: .2, love: 8},
  {id: "fruit", e: "🍓", n: ["くだもの", "Fruit", "水果", "과일"], price: 16, heal: .3, love: 5},
  {id: "burger", e: "🍔", n: ["ハンバーガー", "Burger", "汉堡", "햄버거"], price: 30, heal: .5, love: 6},
  {id: "soup", e: "🍲", n: ["あったかスープ", "Warm Soup", "热汤", "따뜻한 수프"], price: 26, heal: .45, love: 6},
  {id: "cake", e: "🍰", n: ["ケーキ", "Cake", "蛋糕", "케이크"], price: 45, heal: .4, love: 12},
  {id: "feast", e: "🎂", n: ["ごちそう", "Feast", "大餐", "만찬"], price: 90, heal: 1, love: 20}
];
// ステージ（8つ）：waves＝どの てきが 出るか（最後が ボス）
export const STAGES = [
  {id: "st1", mul: {hp: 1.2, atk: 1.2}, n: ["はじまりの そうげん", "Starter Meadow", "起始草原", "시작의 초원"], c: 0x8fd96a, sky: 0x9fdcff, lv: 1, waves: [["pururu"], ["pururu", "kokoro"], ["kokoro", "pururu", "pururu"], ["boss_pudd"]]},
  {id: "st2", mul: {hp: 1.5, atk: 1.5}, n: ["ひなたの もり", "Sunny Woods", "向阳森林", "양지바른 숲"], c: 0x62c46a, sky: 0xb4e6ff, lv: 3, waves: [["kinoko", "pururu"], ["kinoko", "kinoko", "fuwari"], ["fuwari", "kokoro", "kinoko"], ["boss_kinoko"]]},
  {id: "st3", mul: {hp: 1.5, atk: 1.5}, n: ["きらきら ビーチ", "Sparkle Beach", "闪闪海滩", "반짝 해변"], c: 0xf2dc9a, sky: 0x9ad8ff, lv: 6, waves: [["pengu", "pururu"], ["pengu", "pengu", "kokoro"], ["bubble", "pengu", "bubble"], ["boss_pengu"]]},
  {id: "st4", mul: {hp: 1.4, atk: 1.4}, n: ["ごろごろ いわやま", "Rocky Hills", "滚滚岩山", "데굴데굴 바위산"], c: 0xb8aa98, sky: 0xcfe2f3, lv: 9, waves: [["iwagoro", "kokoro"], ["iwagoro", "iwagoro", "fuwari"], ["robo", "iwagoro", "robo"], ["boss_iwa"]]},
  {id: "st5", mul: {hp: 1.45, atk: 1.45}, n: ["ゆきの ひろば", "Snowy Square", "雪之广场", "눈의 광장"], c: 0xeaf6ff, sky: 0xc8e8ff, lv: 12, waves: [["yukidama", "pengu"], ["yukidama", "yukidama", "kokoro"], ["yukidama", "robo", "pengu"], ["boss_yuki"]]},
  {id: "st6", mul: {hp: 1.5, atk: 1.5}, n: ["ネオン シティ", "Neon City", "霓虹城市", "네온 시티"], c: 0x6a6f8f, sky: 0x37406e, lv: 16, waves: [["robo", "kage"], ["kage", "kage", "robo"], ["robo", "kage", "bubble", "kage"], ["boss_robo"]]},
  {id: "st7", mul: {hp: 1.5, atk: 1.5}, n: ["おほしさま そら", "Starry Sky", "星空", "별하늘"], c: 0xcdbfff, sky: 0x2c2a5e, lv: 20, waves: [["hoshi", "fuwari"], ["hoshi", "hoshi", "kage"], ["hoshi", "kage", "yukidama", "hoshi"], ["boss_tsuki"]]},
  {id: "st8", mul: {hp: 1.45, atk: 1.45}, n: ["ノイズの おしろ", "Noise Castle", "噪音城堡", "노이즈 성"], c: 0x8a6fb0, sky: 0x2a1a44, lv: 25, waves: [["kage", "robo", "hoshi"], ["kage", "kage", "dorako"], ["dorako", "hoshi", "dorako"], ["boss_noise"]]}
];
// てき：shape＝3Dの かたち、ぜんぶ やさしい かお（虫や 気持ち悪い ものは 出ません）
export const ENEMIES = {
  pururu: {n: ["ぷるる", "Puru∙ru", "噗噜噜", "푸루루"], shape: "blob", deco: "sprout", c: 0x7ad7ff, hp: 30, atk: 8, def: 3, spd: 6, exp: 8, gold: 6},
  kokoro: {n: ["ころりん", "Cororin", "咕噜噜", "콜로린"], shape: "orb", deco: "ears", c: 0xffa8c8, hp: 36, atk: 9, def: 4, spd: 8, exp: 10, gold: 7},
  kinoko: {n: ["きのこ もどき", "Shroomie", "蘑菇仔", "버섯돌이"], shape: "mushroom", c: 0xff8a6e, hp: 52, atk: 12, def: 6, spd: 5, exp: 14, gold: 10},
  fuwari: {n: ["ふわり", "Fuwari", "飘飘", "후와리"], shape: "cloud", c: 0xf4f4ff, hp: 44, atk: 11, def: 4, spd: 11, exp: 14, gold: 9},
  pengu: {n: ["ペンぼう", "Pengy", "企鹅仔", "펭이"], shape: "penguin", c: 0x3c4a78, hp: 58, atk: 13, def: 8, spd: 8, exp: 20, gold: 14},
  bubble: {n: ["あわあわ", "Bubbly", "泡泡", "뽀글이"], shape: "blob", deco: "bubbles", c: 0xb8f0ff, hp: 52, atk: 14, def: 5, spd: 12, exp: 20, gold: 13},
  iwagoro: {n: ["いわごろう", "Rockoro", "岩岩哥", "바위돌이"], shape: "rock", c: 0xa89a88, hp: 110, atk: 20, def: 14, spd: 3, exp: 32, gold: 22},
  robo: {n: ["ガラクタ ロボ", "Junk Bot", "废料机器人", "고철 로봇"], shape: "cube", c: 0x9aa8b8, hp: 92, atk: 22, def: 11, spd: 9, exp: 34, gold: 24},
  yukidama: {n: ["ゆきだま", "Snowball", "雪球", "눈덩이"], shape: "orb", deco: "winter", c: 0xeaf6ff, hp: 104, atk: 24, def: 10, spd: 10, exp: 38, gold: 26},
  kage: {n: ["かげぼうし", "Shadowy", "影子", "그림자"], shape: "ghost", c: 0x5a5280, hp: 120, atk: 28, def: 12, spd: 14, exp: 48, gold: 32},
  hoshi: {n: ["おほしさま", "Stary", "小星星", "별님"], shape: "star", c: 0xffe27a, hp: 136, atk: 30, def: 14, spd: 13, exp: 56, gold: 36},
  dorako: {n: ["ドラこ", "Little Drake", "小龙", "아기 용"], shape: "dragon", c: 0xff7a9a, hp: 170, atk: 36, def: 18, spd: 11, exp: 72, gold: 48},
  boss_pudd: {n: ["おおぷるる", "Great Pururu", "大噗噜噜", "큰 푸루루"], shape: "blob", deco: "crown", c: 0x4aa8ff, hp: 150, atk: 12, def: 6, spd: 7, exp: 70, gold: 60, boss: 1, s: 1.9},
  boss_kinoko: {n: ["きのこ だいおう", "Shroom King", "蘑菇大王", "버섯 대왕"], shape: "mushroom", c: 0xe85a4a, hp: 330, atk: 20, def: 10, spd: 7, exp: 120, gold: 100, boss: 1, s: 1.9},
  boss_pengu: {n: ["ビーチの ぬし", "Beach Boss", "海滩之主", "해변의 주인"], shape: "penguin", c: 0x2a8ad8, hp: 520, atk: 27, def: 14, spd: 8, exp: 190, gold: 150, boss: 1, s: 1.9},
  boss_iwa: {n: ["いわやまの ぬし", "Hill Giant", "岩山之主", "바위산의 주인"], shape: "rock", c: 0x86786a, hp: 780, atk: 35, def: 22, spd: 5, exp: 280, gold: 210, boss: 1, s: 2.2},
  boss_yuki: {n: ["ゆきの おうさま", "Snow King", "雪之王", "눈의 왕"], shape: "orb", deco: "snowking", c: 0xbfe6ff, hp: 1000, atk: 42, def: 20, spd: 10, exp: 380, gold: 280, boss: 1, s: 2.2},
  boss_robo: {n: ["ビッグ ロボ", "Big Bot", "巨型机器人", "빅 로봇"], shape: "cube", c: 0x7d8aa0, hp: 1350, atk: 50, def: 28, spd: 11, exp: 520, gold: 380, boss: 1, s: 2.2},
  boss_tsuki: {n: ["おつきさま", "Lady Moon", "月亮姬", "달님"], shape: "moon", c: 0xfff0b0, hp: 1700, atk: 58, def: 30, spd: 14, exp: 700, gold: 520, boss: 1, s: 2.2},
  boss_noise: {n: ["ノイズ キング", "Noise King", "噪音王", "노이즈 킹"], shape: "king", c: 0x8a3cff, hp: 2600, atk: 72, def: 36, spd: 15, exp: 1500, gold: 1000, boss: 1, s: 2.5}
};
export const HAIRS = 8, EYES = 5, SKINS = ["#ffe2c8", "#f7cba5", "#e8b184", "#c98e62", "#9a6a46", "#ffd9d4"];
export const HAIRC = ["#3a2a22", "#6b4226", "#c88a3a", "#f2d27a", "#d8543a", "#5a8cf0", "#4ec9a0", "#f08ac0", "#e8e8f0", "#7a4ae0"];
export const CLOTHC = ["#ff5a5a", "#ff9a3c", "#f2d03c", "#58c85a", "#3cb8e8", "#5a6af0", "#a85af0", "#f06aa8", "#f4f4f4", "#3a3a4a"];
export const CLOTHS = [["ヒーローマント", "Hero Cape", "英雄披风", "히어로 망토"], ["ふつうの ふく", "Casual", "休闲装", "평상복"], ["ローブ", "Robe", "长袍", "로브"], ["かるい よろい", "Light Armor", "轻甲", "가벼운 갑옷"], ["オーバーオール", "Overalls", "背带裤", "멜빵바지"], ["パジャマ", "Pajamas", "睡衣", "잠옷"]];
export const ACCS = [["なし", "None", "无", "없음"], ["めがね", "Glasses", "眼镜", "안경"], ["リボン", "Ribbon", "蝴蝶结", "리본"], ["ぼうし", "Cap", "帽子", "모자"], ["ヒーローマスク", "Hero Mask", "英雄面具", "히어로 마스크"], ["おうかん", "Crown", "王冠", "왕관"], ["マフラー", "Scarf", "围巾", "목도리"]];
// 島に よびたい ヒーロー 30人（なかま 候補）：[なまえ, よみ, せいべつ(m/f/n), 声(m/f/b)]
export const POOL = [
  ["タロウ","たろう","m","m"],["ケン","けん","m","m"],["ソラ","そら","n","m"],["リク","りく","m","m"],["ハル","はる","n","f"],["ユウ","ゆう","n","m"],["ダイ","だい","m","m"],["ミナト","みなと","m","m"],["カイ","かい","m","m"],["レン","れん","m","m"],["トモ","とも","n","f"],["ジン","じん","m","m"],
  ["ミオ","みお","f","f"],["サクラ","さくら","f","f"],["ヒナ","ひな","f","f"],["ココ","ここ","f","f"],["リン","りん","f","f"],["アオイ","あおい","n","f"],["ナナ","なな","f","f"],["ユイ","ゆい","f","f"],["ミライ","みらい","n","f"],["ノア","のあ","n","f"],["ホノカ","ほのか","f","f"],["ツバサ","つばさ","n","m"],
  ["ポポ","ぽぽ","n","b"],["モモ","もも","f","b"],["チビ","ちび","m","b"],["ララ","らら","f","b"],["ピコ","ぴこ","n","b"],["ぽんた","ぽんた","m","b"]
];
// ランダム イベントの ことば（ひろばニュース）
export const NEWS = {
  friend: ["{a}と{b}が なかよく なった！", "{a} and {b} became friends!", "{a}和{b}成为了好朋友！", "{a}와(과) {b}이(가) 친해졌어요!"],
  fight: ["{a}と{b}が ちょっと ケンカ…", "{a} and {b} had a little quarrel…", "{a}和{b}吵了一架…", "{a}와(과) {b}이(가) 다퉜어요…"],
  makeup: ["{a}と{b}が なかなおり！", "{a} and {b} made up!", "{a}和{b}和好了！", "{a}와(과) {b}이(가) 화해했어요!"],
  gift: ["{a}が {b}に プレゼントを あげた", "{a} gave {b} a present", "{a}送了{b}礼物", "{a}이(가) {b}에게 선물을 줬어요"],
  hungry: ["{a}は おなかが ぺこぺこ…", "{a} is starving…", "{a}肚子饿扁了…", "{a}은(는) 배가 고파요…"],
  sleepy: ["{a}は うとうと している", "{a} is feeling sleepy", "{a}昏昏欲睡", "{a}은(는) 꾸벅꾸벅 졸아요"],
  sing: ["{a}が ひろばで うたって いる！", "{a} is singing in the plaza!", "{a}正在广场唱歌！", "{a}이(가) 광장에서 노래해요!"],
  joke: ["{a}が おもしろい ことを 言った", "{a} said something funny", "{a}说了好笑的话", "{a}이(가) 웃긴 말을 했어요"]
};
export const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
