#!/bin/sh
# PC上でロジックとデータを検証する(3DS実機ツールチェーン不要)
set -e
cd "$(dirname "$0")/.."
mkdir -p build_host
CFLAGS="-std=c99 -Wall -Wextra -Werror -Wno-unused-parameter -O1 -g"
# Update38: 名前を 漢字にする 辞書(namekanji)の 単体テスト(game.c非依存)
gcc $CFLAGS source/namekanji.c tests/test_namekanji.c -o build_host/test_namekanji
./build_host/test_namekanji
# Update15: 第8章のデータ(試験会場前広場・手がかり・判断)と台本の単体テスト(game.c非依存)
gcc $CFLAGS source/ch8data.c source/ch8script.c tests/test_ch8.c -o build_host/test_ch8
./build_host/test_ch8
# Update27: スカウト・格闘場・カジノ・タイピング・職業・呪文/特技(monster/skills)の単体テスト(game.c非依存)
gcc $CFLAGS source/monster.c source/skills.c source/data_world.c tests/test_monster.c -o build_host/test_monster
./build_host/test_monster
# Update23: こまったときのヘルプ・いまの目的(help)の単体テスト(game.c非依存)
gcc $CFLAGS source/help.c tests/test_help.c -o build_host/test_help
./build_host/test_help
# Update14: 画像・人と建物の見分け(sprites)の対応表の単体テスト(game.c非依存)
gcc $CFLAGS source/sprites.c source/ch7data.c tests/test_sprites.c -o build_host/test_sprites
./build_host/test_sprites
# Update13: 第7章のデータ(駅広場・手紙の手がかり・判断)と台本の単体テスト(game.c非依存)
gcc $CFLAGS source/ch7data.c source/ch7script.c tests/test_ch7.c -o build_host/test_ch7
./build_host/test_ch7
# Update12: 第6章のデータ(舞台・手がかり・暗記法の判定)と台本の単体テスト(game.c非依存)
gcc $CFLAGS source/ch6data.c source/ch6script.c tests/test_ch6.c -o build_host/test_ch6
./build_host/test_ch6
# Update11: 第5章のデータ(舞台・手がかり・立ち直りの判定)と台本の単体テスト(game.c非依存)
gcc $CFLAGS source/ch5data.c source/ch5script.c tests/test_ch5.c -o build_host/test_ch5
./build_host/test_ch5
# Update10: 第4章のデータ(マップ・手がかり・説得の判定)と台本の単体テスト(game.c非依存)
gcc $CFLAGS source/ch4data.c source/ch4script.c tests/test_ch4.c -o build_host/test_ch4
./build_host/test_ch4
# Update09: 第3章のスクリプト(推理シーン・クロモリへの引っ越し導入)の単体テスト(game.c非依存)
gcc $CFLAGS source/ch3script.c tests/test_ch3script.c -o build_host/test_ch3script
./build_host/test_ch3script
# Update08: 第3章のマップ・調査スポット・会話データの単体テスト(game.c非依存)
gcc $CFLAGS source/ch3data.c source/clue.c tests/test_ch3data.c -o build_host/test_ch3data
./build_host/test_ch3data
# Update07: 第3章の手がかりボード・第4章の名前記憶ミニゲームの単体テスト(game.c非依存)
gcc $CFLAGS source/clue.c source/namemem.c tests/test_clue_name.c -o build_host/test_clue_name
./build_host/test_clue_name
# Update06: 数あてマジック(ひらめきタイム)ロジックの単体テスト(game.c非依存)
gcc $CFLAGS source/puzzle.c tests/test_puzzle.c -o build_host/test_puzzle
./build_host/test_puzzle
# Update05: 経験値成長・エンカウント判定の単体テスト(game.c非依存)
gcc $CFLAGS source/growth.c source/encounter.c tests/test_growth_enc.c -o build_host/test_growth_enc
./build_host/test_growth_enc
# Update04: 装備セーブ変換・行動順ロジックの単体テスト(game.c非依存)
gcc $CFLAGS source/equip_save.c source/turn_order.c tests/test_equip_order.c -o build_host/test_equip_order
./build_host/test_equip_order
# Update03: 戦闘強化ロジックの単体テスト(game.c非依存)
gcc $CFLAGS source/battle_ai.c tests/test_battle.c -o build_host/test_battle
./build_host/test_battle
# Update02: shop/宿屋/装備ロジックの単体テスト(game.c非依存)
gcc $CFLAGS source/shop.c tests/test_shop.c -o build_host/test_shop
./build_host/test_shop
# Update31: チートコード100パターンの テスト(どの順番で なんど つかっても セーブが こわれない)
gcc $CFLAGS source/game.c source/namekanji.c source/help.c source/shop.c source/skills.c source/monster.c source/battle_ai.c source/cheat.c source/action.c source/data_action.c source/data_story.c source/data_world.c source/platform_host.c tests/test_cheat.c -o build_host/test_cheat
./build_host/test_cheat
# Update32: 2Dアクション(ビームさがしで ぜんぶの面が クリアできる・でたらめに おしても こわれない)
gcc $CFLAGS -O2 source/action.c source/data_action.c tests/test_action.c -o build_host/test_action
./build_host/test_action
# Update32: 第6章 三つのあかり(はい/いいえ/わからない 27とおり・エンディング9つ・星の記録・戦闘のやりなおし・文字の表示・でたらめ入力)
gcc $CFLAGS source/game.c source/namekanji.c source/help.c source/shop.c source/skills.c source/monster.c source/battle_ai.c source/cheat.c source/action.c source/data_action.c source/data_story.c source/data_world.c source/platform_host.c tests/test_story.c -o build_host/test_story
./build_host/test_story
# 本体テスト
gcc $CFLAGS \
 source/game.c source/namekanji.c source/help.c source/shop.c source/skills.c source/monster.c source/battle_ai.c source/cheat.c source/action.c source/data_action.c source/data_story.c source/data_world.c source/platform_host.c tests/test_main.c \
 -o build_host/test_game
./build_host/test_game
python3 tools/check_banned.py
# Update32: 3DSの本体フォントで 出ない 文字(文字化け)が ないか
python3 tools/check_glyphs.py
# Update35: 絵(gfx/)の 大きさ・中身(切りぬきミス)
python3 tools/check_assets.py
# Update16: データ監査(台本のはみ出し・NPC到達・ワープ先など)
gcc -std=c99 -Wall -Wextra -Wno-unused-parameter -O1 -g -Isource source/game.c source/namekanji.c source/help.c source/shop.c source/skills.c source/monster.c source/battle_ai.c source/cheat.c source/action.c source/data_action.c source/data_story.c source/data_world.c source/platform_host.c tools/audit_data.c -o build_host/audit_data
./build_host/audit_data
# Update53/54: お店・宿屋・メニュー・戦闘・ヘルプ・会話の 画面で 文字の 重なり・はみ出しが ないか
gcc -std=c99 -Wall -Wextra -Wno-unused-parameter -O2 -g -Isource source/game.c source/namekanji.c source/help.c source/shop.c source/skills.c source/monster.c source/battle_ai.c source/cheat.c source/action.c source/data_action.c source/data_story.c source/data_world.c tools/check_layout.c -o build_host/check_layout
./build_host/check_layout
# Update16: 通しプレイ(はじめ→第2章クリア)を乱数の種20通りで実行。1つでも失敗したらここで止まる
gcc -std=c99 -Wall -Wextra -Wno-unused-parameter -Wno-misleading-indentation -O1 -g -Isource source/game.c source/namekanji.c source/help.c source/shop.c source/skills.c source/monster.c source/battle_ai.c source/cheat.c source/action.c source/data_action.c source/data_story.c source/data_world.c source/platform_host.c tools/playtest.c -o build_host/playtest
for seed in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
  rm -f build_host/playtest_save.dat
  ./build_host/playtest build_host/playtest_save.dat $seed q < tools/scenario_ch1_2.txt > build_host/playtest_$seed.log || { echo "通しプレイ失敗(seed=$seed) build_host/playtest_$seed.log を見てください"; tail -20 build_host/playtest_$seed.log; exit 1; }
done
# Update27/32: 第4章おわり → 第5章(洞くつ・ボス)・町の施設・第6章(分岐27とおり)を 通しで あそぶ(乱数の種27通り)
for seed in $(seq 1 27); do
  rm -f build_host/playtest_save.dat
  ./build_host/playtest build_host/playtest_save.dat $seed q < tools/scenario_ch5.txt > build_host/playtest5_$seed.log || { echo "第5章の通しプレイ失敗(seed=$seed) build_host/playtest5_$seed.log を見てください"; tail -30 build_host/playtest5_$seed.log; exit 1; }
done
echo "通しプレイ: 20通りの乱数すべて合格 + 第5〜6章27通り合格"
# Update62: 全通しプレイ(はじめから→第6章の エンディングまで・旗の 書きかえ なし)を 27とおり
for seed in $(seq 0 26); do
  rm -f build_host/playtest_save.dat
  ./build_host/playtest build_host/playtest_save.dat $seed q < tools/scenario_full.txt > build_host/playtestF_$seed.log || { echo "全通しプレイ失敗(seed=$seed) build_host/playtestF_$seed.log を見てください"; tail -30 build_host/playtestF_$seed.log; exit 1; }
done
echo "全通しプレイ(はじめ→エンディング): 27通り合格"
