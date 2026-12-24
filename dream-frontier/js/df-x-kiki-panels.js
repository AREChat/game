// ===== 「危機一髪」：場面ごとの「資料の画面」（AI学園と おなじ しくみ。canvas に その場で かく）=====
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
function zori(x, px, py, c){ x.fillStyle = "#c8a070"; box(x, px - 30, py - 62, 60, 124, 28); x.fill(); x.fillStyle = "#eadbb4"; box(x, px - 24, py - 56, 48, 112, 22); x.fill(); line(x, [[px - 24, py + 8], [px, py - 34], [px + 24, py + 8]], c, 9); dot(x, px, py - 34, 7, c); }
function base(x, accent, title, sub){
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#16345a"); g.addColorStop(1, "#2a5a86"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for(let i = 0; i < 40; i++){ const px = (i * 197) % W, py = (i * 89) % H; line(x, [[px, py], [px - 4, py + 14]], "rgba(190,225,255,.22)", 2); }
    x.strokeStyle = accent; x.lineWidth = 6; box(x, 8, 8, W - 16, H - 16, 18); x.stroke();
    x.fillStyle = accent; box(x, 24, 22, W - 48, 58, 12); x.fill();
    text(x, title, 40, 62, 34, "#10243c", 900);
    if(sub) text(x, sub, W - 40, 60, 22, "#10243c", 700, "right");
}

const P = {
    welcome(x){ base(x, "#ffd24a", "「危機一髪」へ ようこそ", "4D シアター");
        text(x, "楽しい デートの 一日が", 320, 134, 30, "#ffffff", 900, "center"); text(x, "まさかの 大事件に なる 物語", 320, 176, 30, "#ffe9a0", 900, "center");
        for(let i = 0; i < 3; i++){ const px = 220 + i * 100; person(x, px, 290, 74, ["#8ac8f0", "#ffb0c8", "#ffd24a"][i]); }
        text(x, "風・雨・ゆれを 感じながら 追いかけよう", 320, 338, 22, "#d8ecff", 700, "center"); },
    plan(x){ base(x, "#8ad0ff", "今日の デートプラン", "8月の 土曜日");
        [["草履の お店", "#ff9a8a"], ["話題の 映画", "#c8a8ff"], ["プラネタリウム", "#8ac8ff"]].forEach(([s, c], i) => { const y = 102 + i * 62; dot(x, 84, y + 24, 24, c); text(x, String(i + 1), 84, y + 34, 28, "#10243c", 900, "center"); card(x, 130, y, 462, 48, "#1c3a5e", c); text(x, s, 150, y + 34, 28, "#ffffff", 900); if(i < 2) line(x, [[84, y + 50], [84, y + 60]], "#d8ecff", 5); });
        text(x, "「完璧なプランです！」…の はずが", 320, 334, 24, "#ffe9a0", 800, "center"); },
    friends(x){ base(x, "#ffb0c8", "今日の 三人", "駅前で 待ち合わせ");
        [["だいち", "いつも にこにこ", "#8ac8f0"], ["まひろ", "落ち着いた 人", "#ffb0c8"], ["あかり", "元気いっぱい", "#ffd24a"]].forEach(([n, d, c], i) => { const px = 122 + i * 198; card(x, px - 88, 100, 176, 210, "#1c3a5e", c); person(x, px, 222, 88, c); text(x, n, px, 262, 30, "#ffffff", 900, "center"); text(x, d, px, 294, 19, "#d8ecff", 700, "center"); });
        text(x, "波乱の 一日、はじまります", 320, 338, 22, "#ffe9a0", 800, "center"); },
    zori(x){ base(x, "#e8c890", "草履の お店", "手しごとの 一足");
        ["#d8453a", "#2a6ab8", "#2a8a5a", "#b060c0"].forEach((c, i) => zori(x, 120 + i * 132, 180, c));
        card(x, 70, 260, 500, 54, "#1c3a5e", "#e8c890"); text(x, "鼻緒の 色は、ひとつずつ ちがう", 320, 296, 26, "#ffffff", 900, "center");
        text(x, "サンダルのように 軽い ものも", 320, 340, 20, "#d8ecff", 700, "center"); },
    help(x){ base(x, "#ffa07a", "困って いる 人を 見たら", "大切な こと");
        [["周りの 大人に 声を かける", "#ffd24a"], ["あぶない ときは 通報する（110）", "#8ac8ff"], ["子どもの 虐待かも？ → 189", "#ff9ac8"], ["自分の 身も、ちゃんと 守る", "#8affc8"]].forEach(([s, c], i) => { const y = 98 + i * 58; dot(x, 70, y + 24, 16, c); card(x, 100, y, 496, 48, "#1c3a5e", c); text(x, s, 118, y + 33, 26, "#ffffff", 800); }); },
    towel(x){ base(x, "#8ac8ff", "ゲリラ豪雨！", "雨宿り");
        dot(x, 130, 160, 48, "#d8e4f4"); dot(x, 176, 148, 58, "#c8d4e8"); dot(x, 224, 166, 44, "#d8e4f4"); for(let i = 0; i < 9; i++) line(x, [[110 + i * 16, 222], [100 + i * 16, 262]], "#8ac8ff", 5);
        ["建物の 中へ", "川や 地下に 近づかない", "かみなりは 屋内で"].forEach((s, i) => { const y = 108 + i * 62; card(x, 292, y, 304, 48, "#1c3a5e", "#8ac8ff"); text(x, s, 444, y + 33, 24, "#ffffff", 900, "center"); });
        text(x, "タオルで ふいて、体を 冷やさないように", 320, 334, 22, "#ffe9a0", 800, "center"); },
    rescue(x){ base(x, "#ffd24a", "命の つな", "力を 合わせて");
        line(x, [[70, 150], [570, 150]], "#c8ccd8", 10); for(let i = 0; i < 9; i++) line(x, [[100 + i * 55, 150], [100 + i * 55, 112]], "#c8ccd8", 6);
        person(x, 420, 180, 70, "#8ac8f0"); person(x, 494, 158, 56, "#ffb0c8"); person(x, 552, 158, 56, "#ffd24a"); person(x, 372, 250, 52, "#ffd83a"); line(x, [[372, 206], [398, 162]], "#f4d4bc", 9);
        card(x, 48, 180, 272, 116, "#1c3a5e", "#ffd24a"); text(x, "「僕の 足を", 184, 226, 28, "#ffffff", 900, "center"); text(x, "押さえて ください！」", 184, 268, 26, "#ffffff", 900, "center");
        text(x, "一人の 勇気 ＋ 二人の 力", 320, 336, 26, "#ffe9a0", 900, "center"); },
    lock(x){ base(x, "#8affd0", "閉じた 扉", "4けたの 電子ロック");
        card(x, 220, 100, 200, 210, "#14202e", "#8affd0"); card(x, 244, 114, 152, 46, "#0a1a14", "#8affd0"); text(x, "？？？？", 320, 148, 28, "#8affd0", 900, "center");
        for(let r = 0; r < 4; r++) for(let k = 0; k < 3; k++) card(x, 250 + k * 50, 170 + r * 33, 40, 27, "#d8dce4");
        text(x, "脱出の 鍵は 三つの 嘘に あり", 320, 340, 24, "#ffe9a0", 900, "center"); },
    riddle(x){ base(x, "#c8a8ff", "三つの 嘘", "扉の メッセージ");
        ["1．水を 失いし 鳥", "2．時を 喰らいし 獣", "3．役目を 忘れし 太陽"].forEach((s, i) => { const y = 102 + i * 66; card(x, 56, y, 420, 54, "#1c2a52", "#c8a8ff"); text(x, s, 76, y + 37, 28, "#ffffff", 900); card(x, 496, y, 92, 54, "#2a3a6a", "#ffd24a"); text(x, "？", 542, y + 39, 34, "#ffd24a", 900, "center"); });
        text(x, "扉の すみには、チョークの「＋1」", 320, 338, 24, "#d8ecff", 800, "center"); },
    heroes(x){ base(x, "#ffe27a", "雨上がりの 屋上", "夕方");
        const C = ["#ff6a6a", "#ffa04a", "#ffe04a", "#6ad86a", "#5ac8ff", "#6a7aff", "#b070ff"]; C.forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.arc(320, 330, 230 - i * 12, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); });
        card(x, 80, 244, 480, 60, "#1c3a5e", "#ffe27a"); text(x, "女の子も 無事。 お手柄！", 320, 285, 30, "#ffffff", 900, "center");
        text(x, "次は、危ない まねを する 前に まず 通報を", 320, 340, 20, "#d8ecff", 700, "center"); },
    tea(x){ base(x, "#ffcc80", "帰り道", "午後5時すぎ");
        for(let i = 0; i < 3; i++){ const px = 200 + i * 120; x.fillStyle = "#f4f4f0"; box(x, px - 34, 150, 68, 84, 12); x.fill(); x.fillStyle = "#8ab86a"; box(x, px - 28, 158, 56, 18, 8); x.fill(); for(const k of [-1, 1]) line(x, [[px + k * 12, 142], [px + k * 20, 122], [px + k * 10, 104]], "rgba(255,255,255,.7)", 6); }
        card(x, 80, 256, 480, 54, "#1c3a5e", "#ffcc80"); text(x, "あたたかい お茶で ひと息", 320, 292, 28, "#ffffff", 900, "center");
        text(x, "草履は また 今度。 次は 晴れの 日に", 320, 340, 22, "#ffe9a0", 800, "center"); }
};
export const PANELS = Object.keys(P).map((k) => "kk_p_" + k);
export function registerPanels(){
    if(typeof document === "undefined") return;
    for(const k of Object.keys(P)){
        const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); if(!x) continue;
        P[k](x); registerProp("prop/kk_p_" + k, c);
    }
}
