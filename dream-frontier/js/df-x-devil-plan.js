// ===== 「デビルバイト」の 時間わり（AI学園と おなじ 17の 場面・おなじ はやさ・おなじ まがり方） =====
import {makePlan} from "./df-x-story-plan.js";
import {DB_ZONES} from "./df-x-devil-lines.js";
export const OX = -6500, OZ = 9600;              // ステージの げんてん（STAGES.devil.at と おなじ。 ほかの ステージと かさならない とおい 場所）
// name＝ひょうじ名／env／clock／app＝そうこうの びょう／vapp＝はやさ／vhold＝ひょうじの ゆっくり／turn＝まがる 角度／dy＝たかさ／scr＝[まんなか, ひだり, みぎ]
export const ZC = {
    gate:     {name: "あまい 話の 夜", env: "gate", clock: "夜の 街", app: 4.2, vapp: 5, vhold: 1.3, turn: 0, scr: ["db_t0", "db_p_welcome", "db_t1"]},
    transfer: {name: "残業の 会社", env: "office", clock: "夜 11時", app: 8.7, vapp: 12, vhold: 1.15, turn: 55, scr: ["db_t1", "db_01", "db_p_days"]},
    chaos:    {name: "金曜日の 電話", env: "friday", clock: "金曜日の 夜", app: 8.7, vapp: 13, vhold: 1.15, turn: -70, scr: ["db_02", "db_p_call", "db_01"]},
    study:    {name: "駅前の カフェ", env: "cafe", clock: "土曜日の 昼", app: 8.7, vapp: 12, vhold: 1.1, turn: 80, scr: ["db_03", "db_04", "db_p_cafe"]},
    dad:      {name: "日曜日の 朝", env: "morning", clock: "朝 8時", app: 8.2, vapp: 12, vhold: 1.1, turn: -60, scr: ["db_05", "db_p_sign", "db_06"]},
    timeslip: {name: "山道を 走る車", env: "forest", clock: "山の 中へ", app: 9.2, vapp: 24, vhold: 14, turn: 50, scr: null, fast: 1},
    street:   {name: "森の 奥の 洋館", env: "mansion", clock: "廃墟の 洋館", app: 7.7, vapp: 11, vhold: 1.1, turn: 60, scr: ["db_07", "db_08", "db_p_house"]},
    cliff:    {name: "吹き抜けの 階段", env: "stairs", clock: "二階へ", app: 12.2, vapp: 12, vhold: .9, turn: -70, dy: 30, scr: ["db_09", "db_p_next", "db_10"]},
    lab:      {name: "地下へ 続く 階段", env: "deep", clock: "下へ 下へ", app: 9.2, vapp: 22, vhold: 1.1, turn: 60, dy: -30, scr: ["db_10", "db_p_shock", "db_09"]},
    genius:   {name: "地下室", env: "cellar", clock: "しずくの 音", app: 7.7, vapp: 11, vhold: 1.0, turn: -60, scr: ["db_11", "db_p_bags", "db_12"]},
    plan:     {name: "健太の 告白", env: "cellar", clock: "地下室の 奥", app: 8.2, vapp: 12, vhold: 1.1, turn: 70, scr: ["db_12", "db_p_trap", "db_05"]},
    tunnel:   {name: "扉の 外へ", env: "run", clock: "森を 走る", app: 8.2, vapp: 22, vhold: 16, turn: -60, scr: null, fast: 1},
    auth:     {name: "森の 墓地", env: "grave", clock: "十字架の 列", app: 7.2, vapp: 12, vhold: 1.0, turn: 50, scr: ["db_14", "db_p_grave", "db_13"]},
    victory:  {name: "崖の ふち", env: "edge", clock: "サイレン", app: 7.2, vapp: 11, vhold: 1.0, turn: -60, scr: ["db_15", "db_p_call110", "db_13"]},
    home:     {name: "警察署", env: "police", clock: "数時間 後", app: 6.5, vapp: 9, vhold: .6, turn: 35, scr: ["db_16", "db_p_police", "db_t1"], lead: 1.6, tail: 2.2, bgm: "devil_end", mus: .62},
    farewell: {name: "一人の 部屋", env: "lonely", clock: "その 夜", app: 4.5, vapp: 6, vhold: .22, turn: 0, scr: null, ov: "face", lead: 1.4, tail: 3.2, bgm: "devil_end", mus: .6},
    reveal:   {name: "おまけ　知らない 番号", env: "reveal", clock: "次は ない", app: 3.5, vapp: 4, vhold: .2, turn: 0, scr: null, ov: "reveal", lead: 1.4, tail: 3.2, bgm: "devil_odd", mus: .4}
};
export const IMGS = ["db_t0", "db_t1"].concat(Array.from({length: 18}, (_, i) => "db_" + String(i + 1).padStart(2, "0")));
export const FACES = ["dbm_off", "dbm_line", "dbm_dots", "dbm_on"];
export const P = makePlan({lines: DB_ZONES, ZC, OX, OZ, asks: ["m18", "n13"], gap: .54});
