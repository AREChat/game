// ===== 「危機一髪」の 時間わり（AI学園と おなじ 17の 場面・おなじ はやさ・おなじ まがり方） =====
import {makePlan} from "./df-x-story-plan.js";
import {KK_ZONES} from "./df-x-kiki-lines.js";
export const OX = -6500, OZ = 3200;              // ステージの げんてん（STAGES.kiki.at と おなじ。 ほかの ステージと かさならない とおい 場所）
// name＝ひょうじ名／env／clock／app＝そうこうの びょう／vapp＝はやさ／vhold＝ひょうじの ゆっくり／turn＝まがる 角度／dy＝たかさ／scr＝[まんなか, ひだり, みぎ]
export const ZC = {
    gate:     {name: "夏の 駅前", env: "gate", clock: "土曜日　午前11時", app: 4.2, vapp: 5, vhold: 1.3, turn: 0, scr: ["kk_t0", "kk_p_welcome", "kk_t1"]},
    transfer: {name: "待ち合わせ", env: "station", clock: "午前11時", app: 8.7, vapp: 12, vhold: 1.15, turn: 55, scr: ["kk_t1", "kk_t0", "kk_p_friends"]},
    chaos:    {name: "完璧な デートプラン", env: "shotengai", clock: "11時すぎ", app: 8.7, vapp: 13, vhold: 1.15, turn: -70, scr: ["kk_01", "kk_p_plan", "kk_p_friends"]},
    study:    {name: "草履の お店", env: "zori", clock: "お昼まえ", app: 8.7, vapp: 12, vhold: 1.1, turn: 80, scr: ["kk_02", "kk_p_zori", "kk_03"]},
    dad:      {name: "見て見ぬふりは しない", env: "alley", clock: "お昼", app: 8.2, vapp: 12, vhold: 1.1, turn: -60, scr: ["kk_03", "kk_p_help", "kk_04"]},
    timeslip: {name: "ゲリラ豪雨！", env: "storm", clock: "午後1時", app: 9.2, vapp: 24, vhold: 14, turn: 50, scr: null, fast: 1},
    street:   {name: "雨宿りの スーパー", env: "market", clock: "午後1時すぎ", app: 7.7, vapp: 11, vhold: 1.1, turn: 60, scr: ["kk_04", "kk_05", "kk_p_towel"]},
    cliff:    {name: "逃げる 犯人と 非常階段", env: "stairs", clock: "午後2時", app: 12.2, vapp: 12, vhold: .9, turn: -70, dy: 30, scr: null},
    lab:      {name: "ぶら下がる 女の子", env: "gutter", clock: "午後2時すぎ", app: 9.2, vapp: 22, vhold: 1.1, turn: 60, dy: -30, scr: ["kk_06", "kk_07", "kk_p_rescue"]},
    genius:   {name: "つかめ！", env: "gutter", clock: "午後2時すぎ", app: 7.7, vapp: 11, vhold: 1.0, turn: -60, scr: ["kk_07", "kk_08", "kk_p_rescue"]},
    plan:     {name: "閉じた 扉", env: "landing", clock: "午後3時", app: 8.2, vapp: 12, vhold: 1.1, turn: 70, scr: ["kk_08", "kk_p_lock", "kk_09"]},
    tunnel:   {name: "屋上への 階段", env: "stairwell", clock: "午後3時すぎ", app: 8.2, vapp: 22, vhold: 16, turn: -60, scr: null, fast: 1},
    auth:     {name: "三つの 嘘の 暗号", env: "roofdoor", clock: "午後4時", app: 7.2, vapp: 12, vhold: 1.0, turn: 50, scr: ["kk_09", "kk_p_riddle", "kk_t1"]},
    victory:  {name: "虹の 屋上", env: "rainbow", clock: "夕方", app: 7.2, vapp: 11, vhold: 1.0, turn: -60, scr: ["kk_10", "kk_p_heroes", "kk_09"]},
    home:     {name: "帰り道", env: "evening", clock: "午後5時すぎ", app: 6.5, vapp: 9, vhold: .6, turn: 35, scr: ["kk_11", "kk_t0", "kk_p_tea"], lead: 1.6, tail: 2.2, bgm: "kiki_end", mus: .62},
    farewell: {name: "夕焼けの 告白", env: "sunset", clock: "夕方", app: 4.5, vapp: 6, vhold: .22, turn: 0, scr: null, ov: "face", lead: 1.4, tail: 3.2, bgm: "kiki_end", mus: .6},
    reveal:   {name: "おまけ　一冊の 本", env: "reveal", clock: "夕方", app: 3.5, vapp: 4, vhold: .2, turn: 0, scr: null, ov: "reveal", lead: 1.4, tail: 3.2, bgm: "kiki_odd", mus: .4}
};
export const IMGS = ["kk_t0", "kk_t1"].concat(Array.from({length: 11}, (_, i) => "kk_" + String(i + 1).padStart(2, "0")));
export const FACES = ["kkm_off", "kkm_line", "kkm_dots", "kkm_on"];
export const P = makePlan({lines: KK_ZONES, ZC, OX, OZ, asks: ["j5", "m21"]});
