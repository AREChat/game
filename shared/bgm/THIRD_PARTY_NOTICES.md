# ゲームの BGM（`shared/bgm/gb_*.mp3`）の 出典と ライセンス（2026-12-06）

Suno などの 生成は つかわず、**パブリックドメイン／CC0 の 録音**を つないで（ラウドネスを そろえ、つなぎめを クロスフェードして）1つの ループ用 mp3 に しています（ffmpeg。モノラル 32kHz・48kbps）。
`shared/game-fx.js` が 読みこみます（BGM の なかった ゲーム：星紡ぎの旅人・GAME8・ループ・ラボ・ARE 前代未聞ラボ・AREUSO・20歳の冒険・人気者になろう）。

| 曲ファイル | 入っている 曲 | 入手元（Internet Archive の アイテム） | ライセンス |
|---|---|---|---|
| `gb_race.mp3` | ザンパ序曲（作曲：エロルド）／ザカテカス（行進曲）／ ダブル・イーグルの もとで（行進曲） | `Overtures`（アメリカ海軍バンド）／ `WorldClassMarches`（アメリカ海軍バンド） | Public Domain Mark（米国政府の 録音）。作曲者の 著作権は きれています |
| `gb_battle.mp3` | 魔女の 夜宴の 夢（ベルリオーズ「幻想交響曲」より）／ ショパン：幻想即興曲 Op.66、ポロネーズ 第6番「英雄」Op.53 | `Overtures`（アメリカ海軍バンド）／ `musopen-chopin`（Musopen） | Public Domain Mark ／ CC0 1.0 |
| `gb_puzzle.mp3` | ショパン：前奏曲 Op.28 の 第6・7・9・10・11・21・22・23番 | `musopen-chopin`（Musopen「The Complete Chopin Collection」） | CC0 1.0 |
| `gb_life.mp3` | ショパン：夜想曲 Op.9-2、Op.32-2 ／「グリーンスリーブス」（What Child Is This） | `musopen-chopin` ／ `WhatChildIsThis_710`（アメリカ陸軍野戦軍楽隊） | CC0 1.0 ／ Public Domain（米国政府の 録音） |
| `gb_stage.mp3` | ショパン：華麗なる大円舞曲 Op.18、ワルツ Op.64-1 ／ ベルフォード「カーニバル」／「嵐と 日ざし」 | `musopen-chopin` ／ `WorldClassMarches` | CC0 1.0 ／ Public Domain Mark |
| `gb_story.mp3` | ウェーバー：オベロン序曲 ／ ショパン：前奏曲 Op.28-15「雨だれ」、夜想曲 Op.48-1 | `LightCavalryOvertureAndOtherWarhorses`（アメリカ海軍バンド）／ `musopen-chopin` | Public Domain Mark ／ CC0 1.0 |

- 作曲者の 著作権は いずれも きれています。 録音は 上の とおり CC0／パブリックドメインとして 公開されている ものです（Internet Archive の 各アイテムの ページで かくにん。確認日 2026-12-06）。
- 効果音（ボタンの 音・クリア・ゲームオーバー など）は、ファイルを つかわず WebAudio で その場で 作っています。
