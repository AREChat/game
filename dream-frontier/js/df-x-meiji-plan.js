// ===== 「明示」の 時間わり（AI学園と おなじ 17の 場面・おなじ はやさ・おなじ まがり方） =====
import {makePlan} from "./df-x-story-plan.js";
import {MJ_ZONES} from "./df-x-meiji-lines.js";
export const OX = -6500, OZ = 0;              // ステージの げんてん（STAGES.meiji.at と おなじ。 ほかの ステージと かさならない とおい 場所）
// name＝ひょうじ名／env／clock／app＝そうこうの びょう／vapp＝はやさ／vhold＝ひょうじの ゆっくり／turn＝まがる 角度／dy＝たかさ／scr＝[まんなか, ひだり, みぎ]
export const ZC = {
    gate:     {name: "朝の キャンパス", env: "gate", clock: "ある朝", app: 4.2, vapp: 5, vhold: 1.3, turn: 0, scr: ["mj_t0", "mj_p_welcome", "mj_t1"]},
    transfer: {name: "ふしぎな 占い師", env: "plaza", clock: "朝", app: 8.7, vapp: 12, vhold: 1.15, turn: 55, scr: ["mj_t1", "mj_t0", "mj_p_test"]},
    chaos:    {name: "ひとつだけの 質問", env: "fortune", clock: "朝", app: 8.7, vapp: 13, vhold: 1.15, turn: -70, scr: ["mj_01", "mj_p_test", "mj_p_answers"]},
    study:    {name: "ゆがみはじめる 教室", env: "classmess", clock: "その日の 午前", app: 8.7, vapp: 12, vhold: 1.1, turn: 80, scr: ["mj_02", "mj_p_rumor", "mj_03"]},
    dad:      {name: "刃物の ような 笑い", env: "sharp", clock: "その日の 午後", app: 8.2, vapp: 12, vhold: 1.1, turn: -60, scr: ["mj_03", "mj_p_line", "mj_02"]},
    timeslip: {name: "笑い声の うず！", env: "warp", clock: "数日後", app: 9.2, vapp: 24, vhold: 14, turn: 50, scr: null, fast: 1},
    street:   {name: "甘い におい", env: "court", clock: "数日後の 昼", app: 7.7, vapp: 11, vhold: 1.1, turn: 60, scr: ["mj_04", "mj_05", "mj_p_sweet"]},
    cliff:    {name: "にげる！ チョコの 谷", env: "choco", clock: "ある日", app: 12.2, vapp: 12, vhold: .9, turn: -70, dy: 30, scr: null},
    lab:      {name: "あおの 「大丈夫？」", env: "evening", clock: "ある日の 夕方", app: 9.2, vapp: 22, vhold: 1.1, turn: 60, dy: -30, scr: ["mj_07", "mj_08", "mj_p_listen"]},
    genius:   {name: "積み重なる もの", env: "night", clock: "ある日の 夜", app: 7.7, vapp: 11, vhold: 1.0, turn: -60, scr: ["mj_p_feelings", "mj_03", "mj_06"]},
    plan:     {name: "三人で もう一度", env: "dusk", clock: "ある日の 放課後", app: 8.2, vapp: 12, vhold: 1.1, turn: 70, scr: ["mj_06", "mj_p_route", "mj_05"]},
    tunnel:   {name: "占い師の もとへ", env: "tunnel", clock: "放課後", app: 8.2, vapp: 22, vhold: 16, turn: -60, scr: null, fast: 1},
    auth:     {name: "明示", env: "meiji", clock: "あの 場所", app: 7.2, vapp: 12, vhold: 1.0, turn: 50, scr: ["mj_09", "mj_p_meiji", "mj_t1"]},
    victory:  {name: "どっちも 怖いだけ", env: "victory", clock: "あの 場所", app: 7.2, vapp: 11, vhold: 1.0, turn: -60, scr: ["mj_10", "mj_p_fear", "mj_09"]},
    home:     {name: "いつもの 朝", env: "home", clock: "つぎの 朝", app: 6.5, vapp: 9, vhold: .6, turn: 35, scr: ["mj_11", "mj_t0", "mj_p_promise"], lead: 1.6, tail: 2.2, bgm: "meiji_end", mus: .62},
    farewell: {name: "こわさを 見つめる", env: "farewell", clock: "それから", app: 4.5, vapp: 6, vhold: .22, turn: 0, scr: null, ov: "face", lead: 1.4, tail: 3.2, bgm: "meiji_end", mus: .6},
    reveal:   {name: "おまけ　午後の キャンパス", env: "reveal", clock: "その日の 午後", app: 3.5, vapp: 4, vhold: .2, turn: 0, scr: null, ov: "reveal", lead: 1.4, tail: 3.2, bgm: "meiji_odd", mus: .4}
};
export const IMGS = ["mj_t0", "mj_t1"].concat(Array.from({length: 11}, (_, i) => "mj_" + String(i + 1).padStart(2, "0")));
export const FACES = ["mjm_off", "mjm_line", "mjm_dots", "mjm_on"];
export const P = makePlan({lines: MJ_ZONES, ZC, OX, OZ, asks: ["m4", "m12"]});
