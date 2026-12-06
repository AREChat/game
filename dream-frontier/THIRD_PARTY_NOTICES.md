# 第三者ライブラリ・素材の記録

| 名前 | 入手元 | 作者 | ライセンス | 必要な表記 | 確認日 | 状態 |
|---|---|---|---|---|---|---|
| three.js（`vendor/three/`） | npm レジストリ `three@0.160.0`（`tools/fetch-three.mjs` で 取得） | mrdoob and three.js authors | MIT | ライセンス文（`vendor/three/LICENSE`）を 同梱 | 取得時に `MANIFEST.json` に 記録 | **この リポジトリには 未同梱**（取得すると 追加されます） |

- 3Dモデルの 外部素材は **つかっていません**（BGM の 一部は 下の「あるくときの BGM」の フリー素材を つかっています）。テクスチャは 上の 画像、読みこめない ときの 代わりは コードで 描画（`js/textures.js`）、おとは WebAudio で 生成（`js/audio.js`）、モデルは プリミティブの 組み合わせです。
- 画像（`img/chara/*.webp` の 人物・どうぶつ・おばけ・ほしのこの 絵、`img/tex/*.webp` 地面・みち・水の 絵、`img/prop/*.webp` 木・花・岩・水晶などの 立て絵、`img/bld/*.webp` お店・ゲート・大きな たてものの 正面の 絵、`img/title.webp` タイトル背景、`../thumbs/dream.webp` 一覧カード）は、**制作者が ChatGPT で つくった オリジナル**です（制作者が 依頼文を 書き、できた絵を ゲーム用に 切りだし・変換しています）。外部の 画像素材は 入っていません。
- ゲームの 文章・キャラクター（理人・智司・赤音・舞華）・世界観は 制作者オリジナルの 物語に もとづきます。
- 参考にした 実在の テーマパークの アトラクションは「乗り物の 種類（メリーゴーランド・観覧車・コースター…）」の 一般的な アイデアだけで、名前・ロゴ・建物・キャラクター・音楽は つかっていません。

## チーズいせきの ドタバタ大ぼうけん（2026-11-26）
- **BGM**：制作者が 用意した 曲ファイル（`List123.mp3`）を 2つに 切りだして つかっています（`bgm/cheeseq.mp3` ＝ 0:00〜6:00、`bgm/cheeseride.mp3` ＝ 6:00〜さいごまで）。曲は フランツ・リスト作曲「ハンガリー狂詩曲 第2番」（作曲者の 著作権は きれています）。**ただし この ファイルは 1968年の 演奏の 録音（ベルリン・フィルハーモニー管弦楽団／ヘルベルト・フォン・カラヤン指揮、ドイツ・グラモフォン）で、録音そのものの 権利は 別に あります。**ひろく 公開する ときは、権利の かくにんが ひつようです（火星・木星の クラシック音源と 同じ あつかい）。
- **声（ガク・ミミ・ガイド・モフゾー・チュッピ・キャプテン・ロボクルー・ピコ・ゼルバ そうとく・ポンコ・ドスコ・ルル・ハカセ・ボン・ばあや・ジョー）**：音声合成ソフト **Kokoro**（Apache License 2.0、`kokoro-onnx`）で つくった 音声を、音の高さを かえて つかっています（`voice/cheese_*.mp3`＝チーズいせき、`voice/cs3_*.mp3`＝コスモクルーズ／ほしのたまご（100シーンの せりふ）、`voice/ann_*.mp3`＝ぜんアトラクションの アナウンス。セリフは `js/df-x-cheese-lines.js`・`js/df-x-cosmo-scenes.js`（`tools/cosmo_scenes_r*.py` から 自動生成）・`js/df-announce-lines.js`）。人の 声を 録音した ものでは ありません。
- キャラクター（ガク・ミミ・モフゾー・チュッピ）・お話・しかけは すべて 制作者の オリジナルです。

## あるくときの BGM（フリー素材・2026-12-06）
Suno などの 生成は つかわず、**パブリックドメイン／CC0 の 録音**を つないで（ラウドネスを そろえ、つなぎめを クロスフェードして）1つの ループ用 mp3 に しています（`bgm/fm_*.mp3`）。メニュー「🎼 BGM」で きりかえ（おまかせ＝きせつ／クラシック／エントランス／はる／なつ／クリスマス／いままでの曲）。
| 曲ファイル | 入っている 曲 | 入手元（Internet Archive） | ライセンス |
|---|---|---|---|
| `fm_classic.mp3` | ショパン：ノクターン Op.15-1、ワルツ Op.69-1、ワルツ Op.64-1 | Musopen「The Complete Chopin Collection」（`musopen-chopin`）／ Luke Faulkner 演奏（`MusopenChopinWaltzOp69no1`） | CC0 1.0／Public Domain Mark（Musopen） |
| `fm_spring.mp3` | ショパン：「春（Wiosna）」、ワルツ Op.70-1、マズルカ Op.7-4、ワルツ Op.34-3、即興曲 Op.29 | `musopen-chopin` | CC0 1.0（Musopen） |
| `fm_summer.mp3` | ドヴォルザーク：スラヴ舞曲 第8番、ドリーブ「バッカスの行進」、ショパン：タランテラ Op.43 | `SlavonicDanceNo.8Op.46`、`MarchAndProcessionOfBacchusFromsilvia`（アメリカ海軍バンド）／ `musopen-chopin` | Public Domain Mark（米国政府の 作品）／ CC0 1.0 |
| `fm_entrance.mp3` | ベルフォード「カーニバル」、「ダブル・イーグルの もとで」、「グランディオーソ行進曲」、「嵐と 日ざし」 | `WorldClassMarches`（アメリカ海軍バンド） | Public Domain Mark（米国政府の 作品） |
| `fm_xmas.mp3` | ジングル・ベル、We Wish You a Merry Christmas、Joy to the World、Go Tell It on the Mountain | `JingleBells_381`（アメリカ沿岸警備隊バンド）、`HappyHolidays_495`、`HolidayWishes`（アメリカ海軍バンド） | Public Domain Mark（米国政府の 作品） |
- 作曲者の 著作権は いずれも きれています。 録音は 上の とおり CC0／パブリックドメインとして 公開されている ものです（出典の ページで かくにん）。
