// ===== 「職業選択」：場面ごとの「資料の画面」（AI学園と おなじ しくみ。canvas に その場で かく）=====
//  物語の絵は 中央の画面などに 残し、横の画面には 場面の まとめを 出す。 虫・くもの巣のような もようは 使わない。
import {registerProp} from "./df-props.js";

const FONT = '"Hiragino Kaku Gothic ProN", "Noto Sans JP", "Noto Sans CJK JP", "Yu Gothic", Meiryo, sans-serif';
const W = 640, H = 360;

function box(x, l, t, w, h, r){ x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
function text(x, s, px, py, size, color, weight, align){ x.font = `${weight || 700} ${size}px ${FONT}`; x.fillStyle = color; x.textAlign = align || "left"; x.textBaseline = "alphabetic"; x.fillText(s, px, py); x.textAlign = "left"; }
function card(x, l, t, w, h, fill, line){ x.fillStyle = fill; box(x, l, t, w, h, 12); x.fill(); if(line){ x.strokeStyle = line; x.lineWidth = 3; x.stroke(); } }
function dot(x, px, py, r, c){ x.fillStyle = c; x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill(); }
function ring(x, px, py, r, c, lw){ x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.stroke(); }
function line(x, pts, c, lw, dash){ x.strokeStyle = c; x.lineWidth = lw; x.setLineDash(dash || []); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); x.setLineDash([]); }
function person(x, px, py, s, c){ dot(x, px, py - s * .72, s * .3, c); x.fillStyle = c; box(x, px - s * .45, py - s * .38, s * .9, s * .72, s * .3); x.fill(); }
function petal(x, px, py, r, a){ x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = "rgba(255,180,208,.75)"; x.beginPath(); x.ellipse(0, 0, r, r * .55, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
function base(x, accent, title, sub){
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#241c4a"); g.addColorStop(1, "#4a3a6a"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for(let i = 0; i < 34; i++) petal(x, (i * 197) % W, (i * 89) % H, 6, i);
    x.strokeStyle = accent; x.lineWidth = 6; box(x, 8, 8, W - 16, H - 16, 18); x.stroke();
    x.fillStyle = accent; box(x, 24, 22, W - 48, 58, 12); x.fill();
    text(x, title, 40, 62, 34, "#1c1438", 900);
    if(sub) text(x, sub, W - 40, 60, 22, "#1c1438", 700, "right");
}
const JOBS = [["エンジニア", "2か月", "#5ac8ff"], ["中学の 講師", "3か月", "#8ac8a0"], ["家電の 販売員", "1週間", "#ff8a5a"], ["ビルの 清掃", "皮膚炎", "#8affd0"], ["会社の 事務", "目のため", "#c8a8ff"]];

const P = {
    welcome(x){ base(x, "#ffb0d0", "「職業選択」へ ようこそ", "4D シアター");
        text(x, "仕事に つまずいた 若者が", 320, 134, 30, "#ffffff", 900, "center"); text(x, "「選択」を せまられる 物語", 320, 176, 30, "#ffe9a0", 900, "center");
        for(let i = 0; i < 5; i++){ const px = 144 + i * 88; card(x, px - 34, 208, 68, 84, "#2a2450", JOBS[i][2]); text(x, String(i + 1), px, 262, 34, "#ffffff", 900, "center"); }
        text(x, "五つの 仕事と、ひとつの 大きな 選択", 320, 336, 22, "#d8ecff", 700, "center"); },
    jobs(x){ base(x, "#8ad0ff", "一年で 五つの 仕事", "拓也の 記録");
        JOBS.forEach(([s, d, c], i) => { const y = 94 + i * 48; dot(x, 76, y + 20, 17, c); text(x, String(i + 1), 76, y + 28, 22, "#1c1438", 900, "center"); card(x, 112, y, 480, 40, "#2a2450", c); text(x, s, 130, y + 29, 24, "#ffffff", 900); text(x, d, 576, y + 29, 22, "#ffe9a0", 800, "right"); }); },
    it(x){ base(x, "#5ac8ff", "IT企業の エンジニア", "面接の 言葉は…");
        card(x, 56, 100, 250, 180, "#141c30", "#5ac8ff"); text(x, "面接では", 181, 134, 22, "#8ad0ff", 800, "center"); text(x, "土日休みで", 181, 186, 30, "#ffffff", 900, "center"); text(x, "安定した 生活", 181, 230, 30, "#ffffff", 900, "center");
        card(x, 334, 100, 250, 180, "#2a1620", "#ff6a6a"); text(x, "入社すると", 459, 134, 22, "#ff9a9a", 800, "center"); text(x, "深夜まで 残業", 459, 186, 28, "#ffffff", 900, "center"); text(x, "休日も 出勤", 459, 230, 28, "#ffffff", 900, "center");
        line(x, [[310, 190], [328, 190], [320, 180]], "#ffe9a0", 5); line(x, [[328, 190], [320, 200]], "#ffe9a0", 5);
        text(x, "言葉と 現実の 差に、気を つけよう", 320, 328, 22, "#ffe9a0", 800, "center"); },
    sleep(x){ base(x, "#ffd27a", "ねむる 時間が ない", "深夜");
        ring(x, 180, 204, 88, "#d8ecff", 7); for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; dot(x, 180 + Math.sin(a) * 70, 204 - Math.cos(a) * 70, 4, "#d8ecff"); } line(x, [[180, 204], [180, 150]], "#ffd27a", 8); line(x, [[180, 204], [218, 230]], "#ffffff", 5);
        text(x, "睡眠 3時間", 440, 160, 38, "#ffffff", 900, "center"); text(x, "体重 −5キロ", 440, 216, 34, "#ff9a9a", 900, "center"); text(x, "朝、体が 動かない", 440, 268, 26, "#d8ecff", 800, "center");
        text(x, "体と 心の サインを、見のがさないで", 320, 336, 22, "#ffe9a0", 800, "center"); },
    school(x){ base(x, "#8ac8a0", "中学校の 職員室", "新人の 先生");
        card(x, 56, 96, 330, 200, "#1e4a3a", "#c8a070"); text(x, "人に 感謝される 仕事…？", 221, 150, 24, "#ffffff", 900, "center"); line(x, [[90, 176], [352, 176]], "#8ac8a0", 3); text(x, "派閥・無視・かげ口", 221, 222, 26, "#ffe9a0", 900, "center"); text(x, "保護者からの 苦情", 221, 264, 26, "#ffe9a0", 900, "center");
        person(x, 448, 260, 80, "#8ac8f0"); person(x, 540, 232, 56, "#8a6a9a"); person(x, 588, 250, 56, "#c86a6a");
        text(x, "ひとりで かかえず、相談を", 320, 336, 24, "#d8ecff", 800, "center"); },
    store(x){ base(x, "#ff8a5a", "家電量販店の 販売員", "週末の 大セール");
        for(let i = 0; i < 3; i++){ const px = 76 + i * 112; card(x, px, 100, 96, 68, "#20242c", "#c8ccd8"); x.fillStyle = ["#5ab0e8", "#ffd24a", "#6ac860"][i]; x.fillRect(px + 10, 110, 76, 48); }
        text(x, "ポイント 10倍！", 320, 224, 40, "#ffe9a0", 900, "center");
        card(x, 70, 250, 500, 54, "#2a1620", "#ff8a5a"); text(x, "一日 8時間、大声を 出し続けた", 320, 286, 26, "#ffffff", 900, "center");
        text(x, "声の かれは、のどからの お知らせ", 320, 336, 22, "#d8ecff", 700, "center"); },
    clean(x){ base(x, "#8affd0", "オフィスビルの 清掃", "夜の しごと");
        ["#5ac8ff", "#ff8a5a", "#8aff8a"].forEach((c, i) => { const px = 96 + i * 74; x.fillStyle = c; box(x, px, 134, 52, 96, 10); x.fill(); x.fillStyle = "#f4f6fa"; x.fillRect(px + 16, 116, 20, 18); x.fillRect(px + 14, 170, 24, 24); });
        card(x, 320, 104, 276, 168, "#14302a", "#8affd0"); text(x, "手の 赤みと かゆみ", 458, 146, 24, "#ffffff", 900, "center"); text(x, "接触性皮膚炎", 458, 196, 30, "#ffe9a0", 900, "center"); text(x, "早めに 皮膚科へ", 458, 244, 24, "#d8ecff", 800, "center");
        text(x, "合う・合わないは、人それぞれ", 320, 324, 24, "#ffe9a0", 800, "center"); },
    eyes(x){ base(x, "#7ab8ff", "会社の 事務", "目が かすむ…");
        const E = [["山", 58], ["川", 44], ["空", 32], ["花", 22], ["本", 16]]; let px = 72; for(const [s, sz] of E){ text(x, s, px, 178, sz, "#ffffff", 900); px += sz + 34; }
        line(x, [[60, 204], [580, 204]], "#7ab8ff", 3);
        ["目を 休ませる 時間を つくる", "見えにくい ときは 眼科へ", "文字を 大きくする くふうも"].forEach((s, i) => { card(x, 96, 220 + i * 38, 448, 32, "#1c2a52", "#7ab8ff"); text(x, s, 320, 244 + i * 38, 21, "#ffffff", 800, "center"); }); },
    neet(x){ base(x, "#ff9ac8", "ある日の 一日", "ニート生活");
        [["12:00", "起きる"], ["13:00", "ゲーム"], ["19:00", "コンビニ弁当"], ["26:00", "ネット"]].forEach(([t, s], i) => { const y = 100 + i * 52; text(x, t, 140, y + 30, 26, "#ffe9a0", 900, "right"); dot(x, 170, y + 21, 10, "#ff9ac8"); if(i < 3) line(x, [[170, y + 32], [170, y + 62]], "#ff9ac8", 4); card(x, 200, y, 360, 42, "#2a2450", "#8affc8"); text(x, s, 220, y + 30, 24, "#ffffff", 900); });
        text(x, "でも、貯金は…", 320, 336, 22, "#ffb0b0", 800, "center"); },
    choice(x){ base(x, "#c8a8ff", "選択の 案内人の 紙", "制限時間 5分");
        card(x, 50, 100, 258, 190, "#1c2a52", "#5a8ae8"); text(x, "A", 179, 160, 56, "#8ab0ff", 900, "center"); text(x, "土日休みの 仕事を", 179, 214, 24, "#ffffff", 900, "center"); text(x, "一生 続ける", 179, 254, 26, "#ffffff", 900, "center");
        card(x, 332, 100, 258, 190, "#3a2418", "#ff9a4a"); text(x, "B", 461, 160, 56, "#ffb070", 900, "center"); text(x, "平日休みの 仕事を", 461, 214, 24, "#ffffff", 900, "center"); text(x, "一生 続ける", 461, 254, 26, "#ffffff", 900, "center");
        text(x, "途中で 変えられない・辞められない", 320, 330, 24, "#ffb0b0", 900, "center"); },
    monday(x){ base(x, "#ffe27a", "電光掲示板", "朝の オフィス");
        card(x, 60, 108, 520, 130, "#05080c", "#3a4a3a"); text(x, "2025年 11月10日", 320, 166, 42, "#ffb030", 900, "center"); text(x, "月曜日", 320, 218, 42, "#ffb030", 900, "center");
        card(x, 180, 258, 280, 50, "#2a2450", "#ffe27a"); text(x, "営業部　拓也", 320, 292, 28, "#ffffff", 900, "center");
        text(x, "選ばなかったら、だれかが 決める", 320, 338, 21, "#d8ecff", 700, "center"); },
    days(x){ base(x, "#ffcc80", "慣れていく 日々", "数か月後");
        ["朝、決まった 時間に 起きる", "電車に 乗る", "「おはようございます」と 言う", "わからない ことは 聞く"].forEach((s, i) => { const y = 98 + i * 54; card(x, 70, y, 500, 44, "#3a2a50", "#ffcc80"); ring(x, 100, y + 22, 12, "#ffe9a0", 3); line(x, [[94, y + 22], [99, y + 28], [108, y + 15]], "#8affc8", 4); text(x, s, 128, y + 31, 24, "#ffffff", 800); });
        text(x, "小さな「できた」が、力に なる", 320, 338, 22, "#ffe9a0", 800, "center"); }
};
export const PANELS = Object.keys(P).map((k) => "sk_p_" + k);
export function registerPanels(){
    if(typeof document === "undefined") return;
    for(const k of Object.keys(P)){
        const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); if(!x) continue;
        P[k](x); registerProp("prop/sk_p_" + k, c);
    }
}
