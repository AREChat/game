// ===== ゴースト屋敷（ホール・ツアー・まえぶたい）の きせつ入れかえ（2026-12-21）=====
//  クリスマス・ハロウィンの 日いがいは「ふつう」だった ところに、 お正月・冬(1月)・春・夏・秋の かざりを 入れる。
//  かざりの モデルは df-x-season-decor.js。 おく ばしょは クリスマスの 木・プレゼント・ゆきだるまと おなじ（人や たてものと かさならない ばしょ）。
//  tree/gift/man：[モデル, おおきさの ばいりつ, あかりの たかさ]
import {dfPeriod} from "./df-date.js";
export const FEST = {
    yearend: {tree: ["sx_f_e1", .8, 1.2], gift: ["sx_f_e3", .65, .4], man: ["sx_f_e2", .85, .7], cols: [[1, .55, .25], [1, .85, .5]], flake: [1, .9, .75], fall: .8},
    newyear: {tree: ["sx_f_n1", 1.0, 1.3], gift: ["sx_f_n3", .9, .6], man: ["sx_f_n2", .9, .7], cols: [[1, .82, .3], [1, .36, .26]], flake: [1, .85, .4], fall: .6},
    winter: {tree: ["sx_f_w3", 1.1, 1.0], gift: ["sx_f_w3", .55, .5], man: ["sx_f_w1", .95, 1.0], cols: [[.72, .86, 1], [1, 1, 1]], flake: [1, 1, 1], fall: 1.0},
    spring: {tree: ["sx_f_s1", .5, 1.8], gift: ["sx_f_s3", .8, .8], man: ["sx_f_s2", .9, .6], cols: [[1, .72, .84], [1, .92, .96]], flake: [1, .72, .86], fall: .7},
    summer: {tree: ["sx_f_u3", .9, 2.0], gift: ["sx_f_u2", .6, .5], man: ["sx_f_u1", .9, 1.1], cols: [[1, .9, .42], [.42, .9, 1]], flake: [1, .95, .55], fall: -.25},
    autumn: {tree: ["sx_f_a1", .6, 1.8], gift: ["sx_f_a2", .7, .5], man: ["sx_f_a3", .8, .8], cols: [[1, .62, .26], [.96, .42, .2]], flake: [1, .62, .26], fall: .8}
};
// ふつうの きせつ（ゴースト屋敷で ハロウィン・クリスマスに ならない ひ）の ときだけ 返す
export const festPer = (g, sea) => (sea === "normal" && FEST[dfPeriod(g)]) ? dfPeriod(g) : null;
