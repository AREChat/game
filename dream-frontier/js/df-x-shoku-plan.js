// ===== 「職業選択」の 時間わり（AI学園と おなじ 17の 場面・おなじ はやさ・おなじ まがり方） =====
import {makePlan} from "./df-x-story-plan.js";
import {SK_ZONES} from "./df-x-shoku-lines.js";
export const OX = -6500, OZ = 6400;              // ステージの げんてん（STAGES.shoku.at と おなじ。 ほかの ステージと かさならない とおい 場所）
// name＝ひょうじ名／env／clock／app＝そうこうの びょう／vapp＝はやさ／vhold＝ひょうじの ゆっくり／turn＝まがる 角度／dy＝たかさ／scr＝[まんなか, ひだり, みぎ]
export const ZC = {
    gate:     {name: "春の 夜", env: "gate", clock: "春の 夜", app: 4.2, vapp: 5, vhold: 1.3, turn: 0, scr: ["sk_t0", "sk_p_welcome", "sk_t1"]},
    transfer: {name: "一人暮らしの 部屋", env: "room", clock: "夜の 部屋", app: 8.7, vapp: 12, vhold: 1.15, turn: 55, scr: ["sk_t1", "sk_t0", "sk_p_jobs"]},
    chaos:    {name: "IT企業の エンジニア", env: "office", clock: "一年前の 春", app: 8.7, vapp: 13, vhold: 1.15, turn: -70, scr: ["sk_01", "sk_p_it", "sk_02"]},
    study:    {name: "終電と 始発", env: "night", clock: "深夜", app: 8.7, vapp: 12, vhold: 1.1, turn: 80, scr: ["sk_02", "sk_03", "sk_p_sleep"]},
    dad:      {name: "中学校の 職員室", env: "school", clock: "放課後", app: 8.2, vapp: 12, vhold: 1.1, turn: -60, scr: ["sk_04", "sk_p_school", "sk_05"]},
    timeslip: {name: "苦情の 嵐", env: "storm", clock: "電話が 鳴る", app: 9.2, vapp: 24, vhold: 14, turn: 50, scr: null, fast: 1},
    street:   {name: "家電量販店", env: "store", clock: "週末", app: 7.7, vapp: 11, vhold: 1.1, turn: 60, scr: ["sk_06", "sk_07", "sk_p_store"]},
    cliff:    {name: "大セールの 吹き抜け", env: "sale", clock: "大セール", app: 12.2, vapp: 12, vhold: .9, turn: -70, dy: 30, scr: null},
    lab:      {name: "夜の ビル清掃", env: "clean", clock: "夜", app: 9.2, vapp: 22, vhold: 1.1, turn: 60, dy: -30, scr: ["sk_08", "sk_09", "sk_p_clean"]},
    genius:   {name: "事務の 机", env: "desk", clock: "昼の 事務所", app: 7.7, vapp: 11, vhold: 1.0, turn: -60, scr: ["sk_10", "sk_p_eyes", "sk_11"]},
    plan:     {name: "ニート生活", env: "lazy", clock: "昼すぎ", app: 8.2, vapp: 12, vhold: 1.1, turn: 70, scr: ["sk_12", "sk_p_neet", "sk_t1"]},
    tunnel:   {name: "残高と 電話", env: "coins", clock: "月末", app: 8.2, vapp: 22, vhold: 16, turn: -60, scr: null, fast: 1},
    auth:     {name: "選択の 時", env: "choice", clock: "真夜中", app: 7.2, vapp: 12, vhold: 1.0, turn: 50, scr: ["sk_13", "sk_p_choice", "sk_14"]},
    victory:  {name: "月曜日の オフィス", env: "morning", clock: "2025年11月10日（月）", app: 7.2, vapp: 11, vhold: 1.0, turn: -60, scr: ["sk_15", "sk_p_monday", "sk_16"]},
    home:     {name: "慣れていく 日々", env: "evening", clock: "数か月後", app: 6.5, vapp: 9, vhold: .6, turn: 35, scr: ["sk_17", "sk_t0", "sk_p_days"], lead: 1.6, tail: 2.2, bgm: "shoku_end", mus: .62},
    farewell: {name: "一年後の 帰り道", env: "sunset", clock: "一年後", app: 4.5, vapp: 6, vhold: .22, turn: 0, scr: null, ov: "face", lead: 1.4, tail: 3.2, bgm: "shoku_end", mus: .6},
    reveal:   {name: "おまけ　五つの 仕事の 記録", env: "reveal", clock: "一年後", app: 3.5, vapp: 4, vhold: .2, turn: 0, scr: null, ov: "reveal", lead: 1.4, tail: 3.2, bgm: "shoku_odd", mus: .4}
};
export const IMGS = ["sk_t0", "sk_t1"].concat(Array.from({length: 17}, (_, i) => "sk_" + String(i + 1).padStart(2, "0")), "sk_18b");   // sk_18b＝黒板を 中学むけに 描き直した（名前を かえて、まえの 版を 保存した 人にも とどく）
export const FACES = ["skmb_off", "skmb_line", "skmb_dots", "skmb_on"];   // 眉・目・口の ない 下地（df-x-shoku-face.js が 描く）
export const P = makePlan({lines: SK_ZONES, ZC, OX, OZ, asks: ["m23", "n15"], gap: .48});   // せりふが 多いので、間を すこし みじかく（のりもの時間を AI学園と そろえる）
