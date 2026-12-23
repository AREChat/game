// ===== 「明示」：場面ごとの「資料の画面」（AI学園と おなじ しくみ。canvas に その場で かく）=====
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
function bubble(x, l, t, w, h, fill, ink, s, size){ card(x, l, t, w, h, fill); x.fillStyle = fill; x.beginPath(); x.moveTo(l + 28, t + h - 2); x.lineTo(l + 14, t + h + 18); x.lineTo(l + 52, t + h - 2); x.closePath(); x.fill(); text(x, s, l + w / 2, t + h / 2 + size * .36, size, ink, 800, "center"); }
function base(x, accent, title, sub){
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1c1036"); g.addColorStop(1, "#2a1a4e"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for(let i = 0; i < 34; i++){ const px = (i * 197) % W, py = (i * 89) % H; dot(x, px, py, 1.4 + (i % 3) * .5, "rgba(200,170,255,.28)"); }
    x.strokeStyle = accent; x.lineWidth = 6; box(x, 8, 8, W - 16, H - 16, 18); x.stroke();
    x.fillStyle = accent; box(x, 24, 22, W - 48, 58, 12); x.fill();
    text(x, title, 40, 62, 34, "#1c0e34", 900);
    if(sub) text(x, sub, W - 40, 60, 22, "#1c0e34", 700, "right");
}

const P = {
    welcome(x){ base(x, "#c8a8ff", "「明示」へ ようこそ", "4D シアター");
        text(x, "たった ひとつの 質問が", 320, 134, 30, "#ffffff", 900, "center"); text(x, "世界を 少しだけ ゆがめる 物語", 320, 176, 30, "#ffdca0", 900, "center");
        for(let i = 0; i < 3; i++){ const px = 200 + i * 120; person(x, px, 290, 74, ["#ffd35a", "#ff8a7a", "#8ac8ff"][i]); }
        text(x, "？", 320, 250, 60, "#c8a8ff", 900, "center"); text(x, "風・ゆれを 感じながら 追いかけよう", 320, 338, 22, "#c8f0ff", 700, "center"); },
    test(x){ base(x, "#ff9ac8", "心理テスト", "質問は 1つ");
        card(x, 46, 104, 548, 92, "#2a1c52", "#c8a8ff"); text(x, "Q.", 70, 162, 40, "#ffdca0", 900); text(x, "“めいじ”って、面白いと 思う？", 138, 160, 30, "#ffffff", 900);
        [["？？？", "#4a3a7a"], ["？？？", "#4a3a7a"], ["？？？", "#4a3a7a"]].forEach(([s, c], i) => { const l = 46 + i * 188; card(x, l, 218, 172, 66, c, "#c8a8ff"); text(x, s, l + 86, 262, 30, "#ffffff", 900, "center"); });
        text(x, "答えは、あなたの 自由", 320, 330, 24, "#c8f0ff", 800, "center"); },
    answers(x){ base(x, "#ffdca0", "三人の 答え", "朝の キャンパス");
        [["なぞひこ", "おいしい、かな。", "#7a5a10", "#ffd35a"], ["りゅうき", "面白いんじゃない？", "#6a2a2a", "#ff9a8a"], ["あお", "悲しい、かな。", "#1e3a6a", "#9ac8ff"]].forEach(([n, a, c, c2], i) => { const y = 100 + i * 70; card(x, 48, y, 160, 58, c, c2); text(x, n, 128, y + 39, 28, "#ffffff", 900, "center"); card(x, 224, y, 368, 58, "#2a1c52"); text(x, a, 244, y + 39, 28, "#ffffff", 800); });
        text(x, "同じ 質問でも、答えは ちがう", 320, 334, 24, "#c8f0ff", 800, "center"); },
    rumor(x){ base(x, "#ffa07a", "教室の 笑い声", "りゅうきに…");
        bubble(x, 44, 108, 250, 56, "#4a2a52", "#ffffff", "なんで 笑ってんの？", 24); bubble(x, 350, 128, 240, 56, "#5a2a3a", "#ffffff", "ウケるんだけど", 26);
        bubble(x, 120, 196, 270, 56, "#3a2a62", "#ffffff", "存在が 面白いよな", 26); bubble(x, 388, 224, 200, 56, "#4a2a52", "#ffffff", "あはは！", 30);
        text(x, "意味も 理由も なく、増えていく 笑い声", 320, 332, 24, "#ffdca0", 800, "center"); },
    line(x){ base(x, "#ff6a9a", "それは「いじり」？", "いいえ");
        card(x, 56, 108, 236, 96, "#3a2a5a", "#c8a8ff"); text(x, "いじり", 174, 168, 40, "#c8b8ff", 900, "center"); line(x, [[86, 154], [262, 154]], "#ff5a7a", 6);
        card(x, 348, 108, 236, 96, "#5a1a2e", "#ff6a9a"); text(x, "いじめ", 466, 168, 40, "#ffffff", 900, "center"); line(x, [[300, 156], [340, 156]], "#ffffff", 8); line(x, [[322, 138], [342, 156], [322, 174]], "#ffffff", 8);
        text(x, "やられた人が つらいと 感じたら", 320, 250, 28, "#ffffff", 900, "center"); text(x, "それは もう「冗談」では ない", 320, 292, 28, "#ffdca0", 900, "center");
        text(x, "やめる 勇気・話す 勇気", 320, 334, 24, "#8affc8", 800, "center"); },
    sweet(x){ base(x, "#ffb060", "甘い におい", "なぞひこに…");
        x.fillStyle = "#7a4a2a"; box(x, 60, 108, 150, 180, 14); x.fill(); for(let r = 0; r < 4; r++) for(let c = 0; c < 2; c++){ card(x, 72 + c * 66, 120 + r * 42, 58, 34, "#5a3018"); } x.fillStyle = "#e8b06a"; box(x, 60, 214, 150, 74, 10); x.fill(); text(x, "CHOCO?", 135, 260, 26, "#4a2410", 900, "center");
        text(x, "「ちょっとくらい いいだろ？」", 244, 148, 26, "#ffffff", 900); text(x, "のびてくる 手、集まる 目。", 244, 196, 24, "#ffdca0", 800);
        card(x, 236, 222, 356, 86, "#3a1e3a", "#ff8ab0"); text(x, "人の 体も 気持ちも", 252, 258, 24, "#ffffff", 800); text(x, "だれかの ものでは ない", 252, 292, 24, "#ff9ac0", 900); },
    listen(x){ base(x, "#8ac8ff", "あおの 聞き方", "夕方の ろうか");
        person(x, 118, 262, 96, "#8ac8ff"); bubble(x, 182, 104, 190, 56, "#2a3a6a", "#ffffff", "大丈夫？", 28); bubble(x, 196, 182, 190, 56, "#2a3a6a", "#ffffff", "痛い？", 30);
        card(x, 406, 104, 188, 190, "#1a2a52", "#8ac8ff"); ["否定しない", "怒らない", "急がない", "そばに いる"].forEach((s, i) => text(x, "・" + s, 424, 146 + i * 42, 24, "#ffffff", 800));
        text(x, "誰かの 痛みを、急いで 片づけない", 320, 334, 24, "#ffdca0", 900, "center"); },
    feelings(x){ base(x, "#a8b0ff", "積み重なる もの", "あおの 心");
        [["悲しみ", "#6a8aff", .92], ["理不尽", "#c86aff", .74], ["孤独", "#5a6ab8", .62], ["理解", "#ffd35a", .46]].forEach(([s, c, v], i) => { const y = 108 + i * 52; text(x, s, 60, y + 27, 28, "#ffffff", 900); x.fillStyle = "rgba(255,255,255,.12)"; box(x, 190, y, 390, 36, 18); x.fill(); x.fillStyle = c; box(x, 190, y, 390 * v, 36, 18); x.fill(); });
        text(x, "笑う人の 目にも、ゆれが ある", 320, 334, 24, "#c8f0ff", 800, "center"); },
    route(x){ base(x, "#6ae0a8", "三人で もう一度", "放課後");
        dot(x, 88, 236, 18, "#7ab8ff"); text(x, "教室", 88, 290, 26, "#ffffff", 800, "center"); dot(x, 552, 236, 18, "#c8a8ff"); text(x, "黒い 布の 場所", 536, 290, 24, "#ffffff", 800, "center");
        line(x, [[108, 236], [190, 190], [280, 224], [370, 170], [452, 210], [532, 236]], "#6ae0a8", 9, [18, 12]);
        for(let i = 0; i < 3; i++) person(x, 210 + i * 66, 174, 44, ["#ffd35a", "#ff8a7a", "#8ac8ff"][i]);
        text(x, "怒る 前に、聞いてみよう", 320, 334, 26, "#ffdca0", 900, "center"); },
    meiji(x){ base(x, "#c8a8ff", "明示", "答えが 世界に");
        text(x, "あなたの 答えを、そのまま 世界に 見せる", 320, 122, 28, "#ffffff", 900, "center");
        [["おいしい", "味わわれる 側", "#ffd35a"], ["面白い", "笑われる 側", "#ff9a8a"], ["悲しい", "？", "#9ac8ff"]].forEach(([a, b, c], i) => { const y = 140 + i * 58; card(x, 56, y, 200, 46, "#2a1c52", c); text(x, a, 156, y + 33, 28, "#ffffff", 900, "center"); line(x, [[272, y + 23], [352, y + 23]], c, 8); line(x, [[332, y + 8], [354, y + 23], [332, y + 38]], c, 8); card(x, 372, y, 212, 46, "#3a2a5a", c); text(x, b, 478, y + 33, 26, "#ffffff", 900, "center"); });
        text(x, "「あなたは、どう 感じた？」", 320, 340, 26, "#ffdca0", 900, "center"); },
    fear(x){ base(x, "#ffe27a", "どっちも、怖いだけ", "気づき");
        card(x, 48, 106, 252, 150, "#5a2a3a", "#ff9a8a"); text(x, "笑う 人", 174, 148, 30, "#ffffff", 900, "center"); text(x, "自分が 笑われるのが", 174, 198, 22, "#ffdca0", 800, "center"); text(x, "怖い", 174, 236, 34, "#ff9a8a", 900, "center");
        card(x, 340, 106, 252, 150, "#1e3a5a", "#9ac8ff"); text(x, "奪う 人", 466, 148, 30, "#ffffff", 900, "center"); text(x, "自分が 奪われるのが", 466, 198, 22, "#ffdca0", 800, "center"); text(x, "怖い", 466, 236, 34, "#9ac8ff", 900, "center");
        line(x, [[174, 270], [320, 300], [466, 270]], "#ffe27a", 7); text(x, "おなじ「怖さ」", 320, 338, 28, "#ffffff", 900, "center"); },
    promise(x){ base(x, "#8affc8", "これからの 約束", "いつもの 朝");
        [["笑う 前に", "考える", "#ff9a8a"], ["奪う 前に", "距離を 知る", "#9ac8ff"], ["さわる 前に", "ひと言 聞く", "#ffd35a"]].forEach(([a, b, c], i) => { const px = 122 + i * 198; dot(x, px, 196, 78, "#2a1c52"); ring(x, px, 196, 78, c, 6); text(x, a, px, 184, 22, "#ffffff", 800, "center"); text(x, b, px, 222, 24, c, 900, "center"); });
        text(x, "怖いときは、三人で 言おう", 320, 322, 28, "#ffe9a8", 900, "center"); }
};
export const PANELS = Object.keys(P).map((k) => "mj_p_" + k);
export function registerPanels(){
    if(typeof document === "undefined") return;
    for(const k of Object.keys(P)){
        const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); if(!x) continue;
        P[k](x); registerProp("prop/mj_p_" + k, c);
    }
}
