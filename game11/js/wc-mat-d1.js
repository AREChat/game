"use strict";
/* ことばクラフト：そざいデータ ①（つち・いし・こうぶつ・きんぞく・ほうせき・しょくぶつ・しぜん・そら）
   1行 = なまえ(ja/べつめい…)|English(/alt)|한국어(/alt)|えもじ|コード（ざいりょう1字＋かたち1字）[|~とくべつ]
   # の 行 = しゅるい（id|ja|en|ko|なぞなぞ ja|en|ko）  ・むしの ことば／ブランド名は つかわない */
(function(r){ (r.WCMatText = r.WCMatText || []).push(`
#earth|つち・すな|Earth & Sand|흙과 모래|じめんを つくる ざいりょう。|Material that makes up the ground.|땅을 이루는 재료예요.
つち/土|Soil|흙|🟫|Db
くろつち/黒土|Black Soil|검은 흙|⬛|Db
あかつち/赤土|Red Clay Soil|붉은 흙|🟥|Db
すな/砂|Sand|모래|🏖️|Dl
じゃり/砂利|Gravel|자갈|🪨|Ss
こいしじゃり|Pebbles|잔돌|🪨|So
どろ/泥|Mud|진흙|🟤|Tb
どろだんご|Mud Ball|진흙 경단|🟤|Do
ねんど/粘土|Clay|점토|🏺|Db
しっくい/漆喰|Plaster|회반죽|⬜|Mb
セメント|Cement|시멘트|🏗️|Mb
コンクリート|Concrete|콘크리트|🏢|MO
アスファルト|Asphalt|아스팔트|🛣️|Mq
れんが/煉瓦|Brick|벽돌|🧱|Mc
いしがき/石垣|Stone Wall|돌담|🧱|Sc
しきいし/敷石|Paving Stone|판석|⬜|Sh
いしだたみ/石畳|Cobblestone|포석|⬜|Sp
ひろいし|Flat Stone|납작한 돌|🪨|Sd
おもいし|Heavy Stone|무거운 돌|🪨|SO
いしころ|Small Rock|돌멩이|🪨|Ss
がんばん/岩盤|Bedrock|암반|⛰️|Sq
どだい/土台|Foundation|토대|🟫|Mq
つちのう/土のう|Sandbag|모래주머니|👝|Dc
すなどけい/砂時計|Hourglass|모래시계|⏳|Gy
すなば/砂場|Sandbox|모래놀이터|🏖️|Dq
#ore|こうぶつ|Minerals|광물|いしの なかま。ほりだして つかう。|A stone-like thing you dig up.|캐내서 쓰는 돌 종류예요.
てつこうせき/鉄鉱石|Iron Ore|철광석|🪨|Io
どうこうせき/銅鉱石|Copper Ore|구리 광석|🪨|Ao
せきたん/石炭|Coal|석탄|⬛|So
せきゆ/石油|Oil|석유|🛢️|Ty
いおう/硫黄|Sulfur|유황|🟨|Sn
しお/塩|Salt|소금|🧂|Dz
たいりせき/大理石|Marble|대리석|⬜|Sb
#metal|きんぞく|Metals|금속|ぴかぴか かたい ざいりょう。|Shiny, hard material.|반짝이고 단단한 재료예요.
どう/銅|Copper|구리|🟧|Ao
あえん/亜鉛|Zinc|아연|⬜|Ao
すず/錫|Tin|주석|⬜|Ao
なまり/鉛|Lead|납|⚫|AO
アルミ|Aluminum|알루미늄|🥫|Aq
はがね/鋼|Steel|강철|🔩|Ic
こうてつ/鋼鉄|Steel Plate|강판|⬛|Iq
しんちゅう/真鍮|Brass|황동|🟨|Ar
ブロンズ|Bronze|청동|🟤|Ar
てっぱん/鉄板|Iron Sheet|철판|⬛|Iq
どうぱん|Copper Plate|구리판|🟧|Aq
ワイヤー|Wire|와이어|➰|Ir
てっさ/鉄さ|Iron Chain|쇠사슬|⛓️|Ik
くさり/鎖|Chain|사슬|⛓️|Ik
かなあみ/金網|Wire Mesh|철망|🔲|Iq
てつくず|Iron Scrap|고철|🔩|In
ブリキ|Tin Plate|양철|🥫|Ip
かなぐ/金具|Metal Fitting|철물|🔩|Ik
#gem|ほうせき|Gems|보석|きらきら かがやく たからもの。|A sparkling treasure.|반짝이는 보물이에요.
ルビー|Ruby|루비|♦️|Yz
サファイア|Sapphire|사파이어|🔷|Yz
エメラルド|Emerald|에메랄드|💚|Yz
トパーズ|Topaz|토파즈|🔶|Yz
アメジスト|Amethyst|자수정|🟣|Yz
ガーネット|Garnet|가넷|🔴|Yz
パール/しんじゅ/真珠|Pearl|진주|⚪|Ys
ひすい/翡翠|Jade|비취|🟢|Yz
こはく/琥珀|Amber|호박|🟠|Yz
めのう/瑪瑙|Agate|마노|🟤|Yz
ゆびわ/指輪|Ring|반지|💍|Yg
ネックレス|Necklace|목걸이|📿|Ag
かんむり/王冠|Crown|왕관|👑|Ak
ティアラ|Tiara|티아라|👑|Ak
メダル|Medal Disc|메달 원반|🏅|Ad
コイン|Coin|동전|🪙|Ad
きんか/金貨|Gold Coin|금화|🪙|Ad
ぎんか/銀貨|Silver Coin|은화|🪙|Ad
たからもの/宝物|Treasure|보물|💎|YO
ガラスだま/ガラス玉|Glass Marble|유리구슬|🔮|Gs
ビーだま/ビー玉|Marble|구슬|🔮|Gs
すいしょう/水晶|Crystal Ball|수정구슬|🔮|GO
ダイヤ/ダイヤモンド|Diamond|다이아몬드|💎|Yz
#plant|しょくぶつ|Plants|식물|はたけや もりに はえている。|It grows in fields and forests.|밭이나 숲에서 자라요.
き/木|Tree|나무|🌳|Wt
まつ/松|Pine Tree|소나무|🌲|Wt
すぎ/杉|Cedar|삼나무|🌲|Wt
ひのき/檜|Cypress|편백|🌲|Wt
さくら/桜|Cherry Tree|벚나무|🌸|Wt
うめ/梅|Plum Tree|매화나무|🌸|Wt
やし/椰子|Palm Tree|야자나무|🌴|Wt
サボテン|Cactus|선인장|🌵|Vt
ひまわり/向日葵|Sunflower|해바라기|🌻|Vt
チューリップ|Tulip|튤립|🌷|Vy
バラ/薔薇|Rose|장미|🌹|Vy
たんぽぽ/蒲公英|Dandelion|민들레|🌼|Vy
はな/花|Flower|꽃|🌼|Vy
はっぱ/葉っぱ|Leaf|잎|🍃|Vh
おちば/落ち葉|Fallen Leaf|낙엽|🍂|Vh
もみじ/紅葉|Maple Leaf|단풍잎|🍁|Vh
くさ/草|Grass|풀|🌿|Vh
わら/藁|Straw|짚|🌾|Vh
むぎわら/麦わら|Wheat Straw|밀짚|🌾|Vh
いね/稲|Rice Plant|벼|🌾|Vt
たけ/竹|Bamboo|대나무|🎍|Wr
ささ/笹|Bamboo Grass|조릿대|🎋|Vh
つる/蔓|Vine|덩굴|🌱|Vr
つた/蔦|Ivy|담쟁이|🌿|Vr
こけ/苔|Moss|이끼|🟩|Vq
シダ|Fern|고사리|🌿|Vh
あし/葦|Reed|갈대|🌾|Vr
たね/種|Seed|씨앗|🌱|Vs
めばえ/芽生え|Sprout|새싹|🌱|Vs
なえ/苗|Seedling|모종|🌱|Vy
きのこ/茸|Mushroom|버섯|🍄|Vy
どんぐり/団栗|Acorn|도토리|🌰|Ws
まつぼっくり/松ぼっくり|Pine Cone|솔방울|🌰|Ws
くり/栗|Chestnut|밤|🌰|Ws
きりかぶ/切り株|Stump|그루터기|🪵|Wy
まきわり|Firewood|장작|🪵|Wr
おがくず|Sawdust|톱밥|🟫|Dn
こえだ/小枝|Twig|잔가지|🪵|Wr
えだ/枝|Branch|나뭇가지|🌿|Wr
みき/幹|Trunk|줄기|🪵|Wt
うえき/植木|Potted Tree|화분 나무|🪴|Vy
はちうえ/鉢植え|Flower Pot|화분|🪴|Mu
かれき/枯れ木|Dead Tree|고목|🪵|Wt
#nature|しぜん|Nature|자연|やまや うみの けしき。|Scenery of mountains and seas.|산과 바다의 풍경이에요.
やま/山|Mountain|산|⛰️|SO
もり/森|Forest|숲|🌲|Wt
はやし/林|Woods|수풀|🌳|Wt
のはら/野原|Field|들|🌿|Vq
さばく/砂漠|Desert|사막|🏜️|Dq
しま/島|Island|섬|🏝️|Dc
はま/浜|Beach|해변|🏖️|Dq
なみ/波|Wave|파도|🌊|Jc
しぶき/飛沫|Splash|물보라|💦|Jo
あわ/泡|Bubble|거품|🫧|Lo
しずく/雫|Drop|물방울|💧|Jo
つゆ/露|Dew|이슬|💧|Js
つらら/氷柱|Icicle|고드름|🧊|Et
ひょうざん/氷山|Iceberg|빙산|🧊|EO
ゆきだるま/雪だるま|Snowman|눈사람|⛄|No
ゆきだま/雪玉|Snowball|눈덩이|⚪|No
ゆき/雪|Snow|눈|❄️|Nb
みぞれ|Sleet|진눈깨비|🌨️|Ns
しも/霜|Frost|서리|❄️|Nh
ほら/洞窟|Cave|동굴|🕳️|Sq
あな/穴|Hole|구멍|🕳️|Lg
いずみ/泉|Spring Water|샘|⛲|Jc
#sky|そら・てんたい|Sky & Space|하늘과 우주|そらに うかぶ ものたち。|Things floating in the sky.|하늘에 떠 있는 것들이에요.
たいよう/太陽|Sun|태양|☀️|HO
つき/月|Moon|달|🌙|Lo
ほし/星|Star|별|⭐|Lo
りゅうせい/流れ星|Shooting Star|유성|🌠|Lo
すいせい/彗星|Comet|혜성|☄️|Lo
わくせい/惑星|Planet|행성|🪐|SO
ちきゅう/地球|Earth Globe|지구|🌍|SO
もくせい|Jupiter|목성|🪐|SO
かせい|Mars|화성|🔴|SO
きんせい|Venus|금성|🟡|So
どせい|Saturn|토성|🪐|SO
いんせき/隕石|Meteorite|운석|☄️|SO
ほしくず/星くず|Stardust|별가루|✨|Ls
キラキラ|Sparkle|반짝이|✨|Ls
にじ/虹|Rainbow|무지개|🌈|Lq
かみなり/雷|Lightning|번개|⚡|Lk
いなずま/稲妻|Thunderbolt|천둥번개|⚡|Lk
あまぐも|Rain Cloud|비구름|🌧️|Lq
わたぐも|Fluffy Cloud|뭉게구름|☁️|Lq
たいふう/台風|Typhoon|태풍|🌀|Lq
たつまき/竜巻|Tornado|토네이도|🌪️|Lt
オーロラ|Aurora|오로라|🌌|Lq
ぎんが/銀河|Galaxy|은하|🌌|Lq
うちゅうせん/宇宙船|Spaceship|우주선|🛸|Ac
`); })(typeof window !== "undefined" ? window : globalThis);
