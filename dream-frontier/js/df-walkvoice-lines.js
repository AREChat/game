// あるいている ときの 声（パレード・ミステリー・マナーの きんこ）。 tools/gen_walkvoice.py で 自動生成（せりふは tools/ann_extra.py の W）。
// PARADE[i] は パレードの はじまりから PARADE_K[i] びょうに 鳴らす。 PUZZLE[キー] は できごとの ときに 鳴らす。
export const PARADE_K = [1.2, 14, 28, 42, 56, 65.5];
export const PARADE = [{id: "ann_w_parade_p1", who: "lulu", tx: "パレードが はじまるよ！ ひろばに あつまって！", d: 2.42}, {id: "ann_w_parade_p2", who: "gf", tx: "ごらんください、ふわふわの ゆめの ふねが とおります。", d: 3.6}, {id: "ann_w_parade_p3", who: "bon", tx: "ぼくも いっしょに おどりたいワン！", d: 1.49}, {id: "ann_w_parade_p4", who: "hakase", tx: "ふむふむ、あの ひかりは ほしの かけらを つかって おるのじゃ。", d: 3.65}, {id: "ann_w_parade_p5", who: "baaya", tx: "きれいですねえ。 いつまでも みて いたいですよ。", d: 3.29}, {id: "ann_w_parade_p6", who: "gm", tx: "パレードは もうすぐ おしまい。 また あおうね！", d: 2.3}];
export const PUZZLE = {};   // （なぞとき アトラクションは さくじょ ずみ）
