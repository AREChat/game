# 第三者ライブラリ・素材の記録

| 名前 | 入手元 | 作者 | ライセンス | 必要な表記 | 確認日 | 状態 |
|---|---|---|---|---|---|---|
| three.js（`vendor/three/`） | npm レジストリ `three@0.160.0`（`tools/fetch-three.mjs` で 取得） | mrdoob and three.js authors | MIT | ライセンス文（`vendor/three/LICENSE`）を 同梱 | 取得時に `MANIFEST.json` に 記録 | **この リポジトリには 未同梱**（取得すると 追加されます） |

- 3Dモデルの 外部素材は **つかっていません**（BGM の 一部は 下の「あるくときの BGM」の フリー素材を つかっています）。テクスチャは 上の 画像、読みこめない ときの 代わりは コードで 描画（`js/textures.js`）、おとは WebAudio で 生成（`js/audio.js`）、モデルは プリミティブの 組み合わせです。
- 画像（`img/chara/*.webp` の 人物・どうぶつ・おばけ・ほしのこの 絵、`img/tex/*.webp` 地面・みち・水の 絵、`img/prop/*.webp` 木・花・岩・水晶などの 立て絵、`img/bld/*.webp` お店・ゲート・大きな たてものの 正面の 絵、`img/title.webp` タイトル背景、`../thumbs/dream.webp` 一覧カード）は、**制作者が ChatGPT で つくった オリジナル**です（制作者が 依頼文を 書き、できた絵を ゲーム用に 切りだし・変換しています）。外部の 画像素材は 入っていません。
- ゲームの 文章・キャラクター（理人・智司・赤音・舞華）・世界観は 制作者オリジナルの 物語に もとづきます。
- 参考にした 実在の テーマパークの アトラクションは「乗り物の 種類（メリーゴーランド・観覧車・コースター…）」の 一般的な アイデアだけで、名前・ロゴ・建物・キャラクター・音楽は つかっていません。

## チーズいせきの ドタバタ大ぼうけん（2026-11-26）
- **BGM**（2026-12-20 に 入れかえ）：ライドの 曲は フランツ・リスト作曲「ハンガリー狂詩曲 第2番」（作曲者の 著作権は きれています）を、公開されている MIDI（楽譜データ）から 音源（MuseScore General サウンドフォント）で 鳴らして つくった 録音（`bgm/cheeseride.mp3`・4分）です。のりこみと フィナーレは その さいしょの 30びょう（`bgm/cheeseride0.mp3`・`bgm/cheeseride2.mp3`）。（2026-12-21：のりこみ・さいしょの チーズは 下の オリジナル曲「いせきの たんけん マーチ」に かわりました）まちれつは クシコス・ポスト（作曲：ヘルマン・ネッケ。制作者が 用意した 音源 `bgm/cheeseq.mp3` を ループ）。むかしの 1968年の 演奏録音（カラヤン指揮）は つかわなく なりました。
- **声（ガク・ミミ・ガイド・モフゾー・チュッピ・キャプテン・ロボクルー・ピコ・ゼルバ そうとく・ポンコ・ドスコ・ルル・ハカセ・ボン・ばあや・ジョー・しゃしょうさん）**：音声合成ソフト **Kokoro**（Apache License 2.0、`kokoro-onnx`）で つくった 音声を、音の高さを かえて つかっています（`voice/cheese_*.mp3`＝チーズいせき、`voice/cs3_*.mp3`＝コスモクルーズ／ほしのたまご（100シーンの せりふ）、`voice/ann_*.mp3`＝ぜんアトラクションの アナウンス。セリフは `js/df-x-cheese-lines.js`・`js/df-x-cosmo-scenes.js`（`tools/cosmo_scenes_r*.py` から 自動生成）・`js/df-announce-lines.js`）。人の 声を 録音した ものでは ありません。
- キャラクター（ガク・ミミ・モフゾー・チュッピ）・お話・しかけは すべて 制作者の オリジナルです。

## あるくときの BGM（フリー素材・2026-12-06）
Suno などの 生成は つかわず、**パブリックドメイン／CC0 の 録音**を つないで（ラウドネスを そろえ、つなぎめを クロスフェードして）1つの ループ用 mp3 に しています（`bgm/fm_*.mp3`）。メニュー「🎼 BGM」で きりかえ（おまかせ＝きせつ／クラシック／エントランス／はる／なつ／クリスマス／いままでの曲）。
| 曲ファイル | 入っている 曲 | 入手元（Internet Archive） | ライセンス |
|---|---|---|---|
| `fm_classic.mp3` | ショパン：ノクターン Op.15-1、ワルツ Op.69-1、ワルツ Op.64-1 | Musopen「The Complete Chopin Collection」（`musopen-chopin`）／ Luke Faulkner 演奏（`MusopenChopinWaltzOp69no1`） | CC0 1.0／Public Domain Mark（Musopen） |
| `fm_spring.mp3` | ショパン：「春（Wiosna）」、ワルツ Op.70-1、マズルカ Op.7-4、ワルツ Op.34-3、即興曲 Op.29 | `musopen-chopin` | CC0 1.0（Musopen） |
| `fm_summer.mp3` | ドヴォルザーク：スラヴ舞曲 第8番、ドリーブ「バッカスの行進」、ショパン：タランテラ Op.43 | `SlavonicDanceNo.8Op.46`、`MarchAndProcessionOfBacchusFromsilvia`（アメリカ海軍バンド）／ `musopen-chopin` | Public Domain Mark（米国政府の 作品）／ CC0 1.0 |
| `fm_entrance.mp3` | ベルフォード「カーニバル」、「ダブル・イーグルの もとで」、「グランディオーソ行進曲」、「嵐と 日ざし」 | `WorldClassMarches`（アメリカ海軍バンド） | Public Domain Mark（米国政府の 作品） |
- 作曲者の 著作権は いずれも きれています。 録音は 上の とおり CC0／パブリックドメインとして 公開されている ものです（出典の ページで かくにん）。

## クリスマス BGM（`bgm/xmas/01〜26.mp3`・2026-12-07）
ふゆ（クリスマス）の **おまかせ** で、（19を のぞく）29曲を（2026-12-13 からは 下の 31〜39も ふくめた のこりの 曲を） シャッフルで ながします（同じ曲が つづけて ならばない）。いずれも パブリックドメイン／CC0／CC BY の 録音です。**CC BY 3.0 の 曲（#1）は 作者の 表示が 必要**なので、下の 出典ページに 作者名と ライセンスが のっています。

| # | 作曲 | 曲名 | 演奏 | 長さ | ライセンス | 出典 |
|---|---|---|---|---|---|---|
| 1 | チャイコフスキー | くるみ割り人形 組曲 | オーケストラ | 12:41 | CC BY 3.0（表示が必要） | [TchaikovskyTheNutcrackerSuite](https://archive.org/details/TchaikovskyTheNutcrackerSuite) |
| 2 | チャイコフスキー | くるみ割り人形：トレパーク | 米海兵隊バンド | 1:15 | パブリックドメイン | [TrepakFromTheNutcracker](https://archive.org/details/TrepakFromTheNutcracker) |
| 3 | チャイコフスキー | くるみ割り人形：葦笛の踊り | オーケストラ | 1:48 | パブリックドメイン | [TchaikovskyDanceOfTheFlutes](https://archive.org/details/TchaikovskyDanceOfTheFlutes) |
| 4 | チャイコフスキー | くるみ割り人形：花のワルツ（1910年代の録音） | ビクター交響楽団 | 4:03 | パブリックドメイン | [loc-jukebox-59860-waltz-of-the-flowers](https://archive.org/details/loc-jukebox-59860-waltz-of-the-flowers) |
| 5 | ヘンデル | ハレルヤ・コーラス（メサイア） | 合唱とオーケストラ | 3:43 | パブリックドメイン | [HallelujahChorusMessiah](https://archive.org/details/HallelujahChorusMessiah) |
| 6 | バッハ | クリスマス・オラトリオ | オーケストラと合唱 | 9:37 | CC0（パブリックドメイン） | [JsBach-ChristmasOratorio](https://archive.org/details/JsBach-ChristmasOratorio) |
| 7 | バッハ | 主よ、人の望みの喜びよ | クリスマスの定番 | 2:53 | パブリックドメイン | [JesuJoyOfMansDesiring](https://archive.org/details/JesuJoyOfMansDesiring) |
| 8 | ヴィヴァルディ | 四季「冬」 | 米空軍バンド | 3:18 | パブリックドメイン | [TheFourSeasonsWinter](https://archive.org/details/TheFourSeasonsWinter) |
| 9 | グルーバー | きよしこの夜 | カナダ海軍ナデン・バンド | 3:17 | パブリックドメイン | [SilentNightByTheNadenBandOfMaritimeForcesPacificOfTheCanadianNavy](https://archive.org/details/SilentNightByTheNadenBandOfMaritimeForcesPacificOfTheCanadianNavy) |
| 10 | アダン | 聖しこの夜（オー・ホーリー・ナイト） | カナダ海軍ナデン・バンド | 4:47 | パブリックドメイン | [OHolyNightByTheNadenBandOfMaritimeForcesPacificOfTheCanadianNavy](https://archive.org/details/OHolyNightByTheNadenBandOfMaritimeForcesPacificOfTheCanadianNavy) |
| 11 | ピアポント | ジングル・ベル | 米海兵隊バンド | 1:43 | パブリックドメイン | [JingleBells_903](https://archive.org/details/JingleBells_903) |
| 12 | ヘンデル（編） | もろびとこぞりて | 米海兵隊バンド | 1:14 | パブリックドメイン | [JoyToTheWorld](https://archive.org/details/JoyToTheWorld) |
| 13 | イギリス民謡 | We Wish You a Merry Christmas | 米海兵隊バンド | 0:53 | パブリックドメイン | [WeWishYouAMerryChristmas_257](https://archive.org/details/WeWishYouAMerryChristmas_257) |
| 14 | アメリカ民謡 | まきばのひつじ（Away in a Manger） | 米海兵隊バンド | 2:39 | パブリックドメイン | [AwayInAManger](https://archive.org/details/AwayInAManger) |
| 15 | ドイツ民謡 | もみの木（O Tannenbaum） | 米海兵隊バンド | 1:17 | パブリックドメイン | [OChristmasTree_543](https://archive.org/details/OChristmasTree_543) |
| 16 | イギリス民謡 | 御子はいずこ（グリーンスリーブス） | 米陸軍フィールドバンド | 4:12 | パブリックドメイン | [WhatChildIsThis_710](https://archive.org/details/WhatChildIsThis_710) |
| 17 | ウェールズ民謡 | ひいらぎかざろう | 米空軍バンド | 2:31 | パブリックドメイン | [DeckTheHalls_163](https://archive.org/details/DeckTheHalls_163) |
| 18 | イギリス民謡 | 世の人忘るな（God Rest Ye Merry Gentlemen） | 米空軍ミッドアメリカ・バンド | 3:31 | パブリックドメイン | [GodRestYeMerryGentlemenByTheUsafBandOfMid-america](https://archive.org/details/GodRestYeMerryGentlemenByTheUsafBandOfMid-america) |
| 19 | レオントヴィチ | キャロル・オブ・ザ・ベルズ | 米空軍ミッドアメリカ・バンド | 1:23 | パブリックドメイン | [CarolOfBellsByTheUsafBandOfMid-america](https://archive.org/details/CarolOfBellsByTheUsafBandOfMid-america) |
| 20 | ベートーヴェン | 歓喜の歌（ジョイフル・ジョイフル）　※2026-12-19：バンド録音を けして、シンセで つくった メロディのみの 曲に 入れかえ | このプロジェクトの シンセ（tools/df_season_synth.py の winter40） | 2:32 | 作曲＝ベートーヴェン（パブリックドメイン）／音＝オリジナル | — |
| 21 | グノー | アヴェ・マリア | 古い録音 | 3:02 | パブリックドメイン | [GounodAveMaria](https://archive.org/details/GounodAveMaria) |
| 22 | ホプキンス | スター・オブ・ワンダー | カナダ海軍ナデン・バンド | 3:11 | パブリックドメイン | [StarOfWonderByTheNadenBandOfMaritimeForcesPacificOfTheCanadianNavy](https://archive.org/details/StarOfWonderByTheNadenBandOfMaritimeForcesPacificOfTheCanadianNavy) |
| 23 | 作曲者不詳 | メリー・スレイベルズ（1910年代の録音） | プリンス管弦楽団 | 2:36 | パブリックドメイン | [loc-jukebox-719211-merry-sleigh-bells](https://archive.org/details/loc-jukebox-719211-merry-sleigh-bells) |
| 24 | ウンベハウン（編） | クリスマス幻想曲（1910年代の録音） | プリンス管弦楽団 | 3:22 | パブリックドメイン | [loc-jukebox-647545-christmas-fantasy](https://archive.org/details/loc-jukebox-647545-christmas-fantasy) |
| 25 | カッペイ（編） | ユールタイド：クリスマス幻想曲（1910年代の録音） | アーサー・プライヤー楽団 | 3:56 | パブリックドメイン | [loc-jukebox-132080-yule-tide-a-christmas-fantasia](https://archive.org/details/loc-jukebox-132080-yule-tide-a-christmas-fantasia) |
| 26 | シュヴァトル（編） | 楽しいそりすべりパーティー（1910年代の録音） | プリンス管弦楽団 | 3:34 | パブリックドメイン | [loc-jukebox-647668-a-jolly-sleigh-ride-party](https://archive.org/details/loc-jukebox-647668-a-jolly-sleigh-ride-party) |

- **2026-12-16：#10（オー・ホーリー・ナイト）は、歌（歌詞）が 聞こえると いわれた ため けしました（`bgm/xmas/10.mp3` は ありません）。**かわりは 31〜39 などの メロディのみの 曲です。
- **2026-12-16：#9（きよしこの夜）・#22（スター・オブ・ワンダー）も、#10 と おなじ バンド録音で 歌の 心配が あるため けしました（ファイルも ありません）。**
- **2026-12-16（その後）：#9・#10・#22 は、録音では なく、シンセで つくった オリジナルの メロディのみの 曲（9＝ゆきの ひの ワルツ／10＝ゆきあかりの セレナード／22＝ふゆの よぞらの うた。ノイズ・歌なし）に 入れかえました。**
- #19（キャロル・オブ・ザ・ベルズ）は 小鳥の さえずりの ように 聞こえる ため、2026-12-10 に けしました（`bgm/xmas/19.mp3` は ありません）。古い `fm_xmas.mp3` も けしました（ドライブの 通年フォルダには のこっていますが、ゲームの `data-bgm-skip` で ぜったいに ながしません・2026-12-14）。
- #23 は 長さが たりなかった ため、プリンス管弦楽団「メリー・スレイベルズ」（1910年代の録音）に 差しかえました。
- **2026-12-13：歌・合唱の 曲と、ノイズが 大きい 曲を けしました（ファイルも ありません）。**歌・合唱＝#5・#6・#16（ソルジャーズ・コーラスの 合唱）・#21。ノイズが 大きい（1900〜1920年代の 古い 録音で、しずかな ところが シャー・パチパチ という 音で うまる）＝#4・#23〜#30。のこりの 曲で シャッフルします。#15 は さいごの 約2びょうに 声の ような 音が あったので、曲の おわり（74.6びょう）で きりました。

## 新しい クリスマス BGM（`bgm/xmas/31〜39.mp3`・2026-12-13）
けした 曲の かわりに 足した 9曲です。**録音では なく**、`tools/df_xmas_synth.py` が メロディと 和音を その場で 音に して（シンセ）作りました。そのため ノイズ・歌・小鳥の 声は はいっていません。メロディは どれも 作曲者の 著作権が きれた（パブリックドメイン の）伝統的な クリスマス曲で、編曲・音は この リポジトリの オリジナルです（リポジトリと 同じ ライセンス）。

| ファイル | 曲名 | 作曲・出どころ | 長さ |
|---|---|---|---|
| `xmas/31.mp3` | ジングル・ベル | J・ピアポント（1857年） | 3:36 |
| `xmas/32.mp3` | きよしこの夜 | F・グルーバー（1818年） | 2:52 |
| `xmas/33.mp3` | We Wish You a Merry Christmas | イギリス民謡 | 2:01 |
| `xmas/34.mp3` | ひいらぎかざろう | ウェールズ民謡 | 2:17 |
| `xmas/35.mp3` | もろびとこぞりて | L・メイソン 編（1839年） | 2:06 |
| `xmas/36.mp3` | 牧人ひつじを（The First Noel） | イギリス民謡 | 2:07 |
| `xmas/37.mp3` | 神の御子は今宵しも（O Come, All Ye Faithful） | J・F・ウェイド（18世紀） | 2:40 |
| `xmas/38.mp3` | 天には栄え（Hark! The Herald Angels Sing） | メンデルスゾーン（1840年） | 2:29 |
| `xmas/39.mp3` | 荒野の果てに（Angels We Have Heard on High） | フランス民謡 | 2:42 |

## ドライブの BGM（Google ドライブ game_bgm・2026-12-14 に メロディだけに 入れかえ）
`bgm/` には 入れていない、制作者の Google ドライブ（game_bgm）の 曲（`dream-frontier`＝通年・`dream-frontier_spring`・`_summer`・`_autumn`・`_winter`）です。
**2026-12-14：1910〜1920年代の 古い 録音（シャー・パチパチの ノイズが 大きい）と、歌・合唱の 入った 曲を、ぜんぶ ドライブの ゴミ箱へ うつし、かわりに「メロディだけ」の 新しい 曲を おなじ 数だけ 足しました。**
- ふゆ：歌・合唱・ノイズの 10曲（04・05・06・16・19・21・23〜26）を けして、31〜39（有名な クリスマス曲の シンセ演奏）と 40（歓喜の歌）を 足しました。
- はる・なつ・あき・通年：古い 録音 各20曲を けして、オリジナルの メロディ 各20曲（21〜40）を 足しました。
- 新しい 曲は 録音では なく、`tools/df_season_synth.py`（メロディを 自動で つくる `df_gen_tunes.py` と 一組）が 音を つくった ものです。ノイズ・歌・小鳥の 声は はいっていません。作曲は このプロジェクトの オリジナルなので、ちょさくけんの しばりは ありません。
- 制作者が 自分で ドライブに 入れた 曲（`fm_*.mp3`・`jupiter.mp3`・`mars.mp3`）は、そのまま です。

## オリジナルの 冒険マーチ 2曲（2026-12-21）
- `bgm/safariride.mp3`＝**「ジャングル・ジープ」**（1分42秒）：ふしぎサファリに のっている あいだだけ（ループ）。
- `bgm/cheesepre.mp3`＝**「いせきの たんけん マーチ」**（1分58秒）：チーズいせきの プレーショーの へやから、のりこみ・さいしょの チーズ（スタート）まで。
どちらも この リポジトリの ために 作曲した 曲で、既存の 映画音楽などの メロディには 似せていません。ドライブの おなじ 曲（`adventure-march-jungle.mp3`・`adventure-march-iseki.mp3`）は `data-bgm-skip` で ほかの 場所では ながしません。
`tools/bgm-src/march1.py`・`march2.py` が 楽譜（MIDI）を つくり、FluidSynth と 音源 **GeneralUser GS**（S. Christian Collins 作・音楽制作に 自由に つかえる ライセンス）で 音に しました。歌・ノイズは 入っていません。

## ジェット・ワールドツアーの BGM
`bgm/mars.mp3`・`bgm/jupiter.mp3` は **ランダムコースターの「ジェット・ワールドツアー」専用**です。ほかの アトラクション（チーズいせき を ふくむ）や、おまかせBGM では つかいません。

## チャイコフスキー・オーケストラ BGM（2026-12-10）
`bgm/xmas/27〜30.mp3`（チャイコフスキー）と `bgm/orch/01〜06.mp3`（有名なクラシック）。いずれも 作曲者の 著作権は きれていて、録音は 1930年より まえに 出された ものか、CC0／パブリックドメインとして 公開されている ものです（Internet Archive の 出典ページで かくにん）。音量を そろえ（−19 LUFS）、`orch/04` は ながいので さいしょの 約8分だけ（さいごは フェードアウト）にしています。

| ファイル | 作曲 | 曲名 | 演奏・録音 | ライセンス | 出典 |
|---|---|---|---|---|---|
| `orch/01.mp3` | ドヴォルザーク | 交響曲第9番「新世界より」第1楽章 | ストコフスキー指揮 フィラデルフィア管弦楽団（1927年） | CC0 | [DvorakSymphonyNo.9](https://archive.org/details/DvorakSymphonyNo.9) |
| `orch/02.mp3` | ドヴォルザーク | 交響曲第9番「新世界より」第4楽章 | 同上 | CC0 | 同上 |
| `orch/03.mp3` | サン＝サーンス | 死の舞踏 | フィラデルフィア交響楽団（1925年） | CC0 | [PhiladelphiaSymphonyOrchestra-DanseMacabre](https://archive.org/details/PhiladelphiaSymphonyOrchestra-DanseMacabre) |
| `orch/04.mp3` | ベートーヴェン | 交響曲第5番「運命」（さいしょの 約8分） | ワインガルトナー指揮 ロイヤル・フィル（1927年） | CC0 | [1927-symphony-5-beethoven-weingartner…](https://archive.org/details/1927-symphony-5-beethoven-weingartner-royal-phil-orch-col-m-48-8-sides) |
| `orch/05.mp3` | ロッシーニ | ウィリアム・テル序曲 | エジソン社の 録音（パブリックドメイン） | Public Domain | [WilliamTellOverture_414](https://archive.org/details/WilliamTellOverture_414) |
| `orch/06.mp3` | ヨハン・シュトラウス2世 | 美しく青きドナウ | ビクター管弦楽団（1906年） | Public Domain Mark | [loc-jukebox-119426-blue-danube-waltz](https://archive.org/details/loc-jukebox-119426-blue-danube-waltz) |
| `xmas/27.mp3` | チャイコフスキー | 眠れる森の美女：ワルツ | ロシア交響楽団（1911年） | Public Domain Mark | [loc-jukebox-762958-sleeping-beauty-waltz](https://archive.org/details/loc-jukebox-762958-sleeping-beauty-waltz) |
| `xmas/28.mp3` | チャイコフスキー | 行進曲（ミニアチュア） | ボストン交響楽団 ムック指揮（1917年） | Public Domain Mark | [loc-jukebox-26041-march-miniature](https://archive.org/details/loc-jukebox-26041-march-miniature) |
| `xmas/29.mp3` | チャイコフスキー | 1812年 序曲 | ビクター交響楽団（1923年） | Public Domain Mark | [loc-jukebox-62613-1812-overture](https://archive.org/details/loc-jukebox-62613-1812-overture) |
| `xmas/30.mp3` | チャイコフスキー | 1812年 序曲（べつの 録音） | ビクター交響楽団（1923年） | Public Domain Mark | [loc-jukebox-62599-1812-overture](https://archive.org/details/loc-jukebox-62599-1812-overture) |

- **2026-12-13：`orch/06.mp3`（1906年の 録音）と `xmas/27〜30.mp3` は、ノイズが 大きい ため けしました**（ファイルも ありません）。
- **2026-12-19：#20（歓喜の歌）は、バンド録音に 歌（歌詞）が 聞こえると いわれた ため、シンセで つくった メロディのみの 曲に 入れかえました（`bgm/xmas/20.mp3`）。** メロディは 歓喜の歌 のままで、歌・ノイズは 入っていません。
