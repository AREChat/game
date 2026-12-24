// ===== AI学園：場面ごとの「資料の画面」（2026-12-23）=====
//  大きなスクリーンに 同じ絵が 何度も出ていた（見える 24面に 13枚）ので、横の画面と 認証の画面を その場面の 資料・解析画面に かえる。
//  絵の ファイルは ふやさず、canvas に その場で かく（起動の 通信量は ふえない）。物語の絵は 中央の画面などに 残す。
//  虫・くもの巣のような もようは 使わない（プレイヤーは 虫が 苦手）。
import {registerProp} from "./df-props.js";

const FONT = '"Hiragino Kaku Gothic ProN", "Noto Sans JP", "Noto Sans CJK JP", "Yu Gothic", Meiryo, sans-serif';
const W = 640, H = 360;

function base(x, accent, title, sub){
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0c1438"); g.addColorStop(1, "#1a1c4a"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(120,170,255,.13)"; x.lineWidth = 1;
    for(let i = 0; i <= W; i += 32){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
    for(let j = 0; j <= H; j += 32){ x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
    x.strokeStyle = accent; x.lineWidth = 6; box(x, 8, 8, W - 16, H - 16, 18); x.stroke();
    x.fillStyle = accent; box(x, 24, 22, W - 48, 58, 12); x.fill();
    text(x, title, 40, 62, 34, "#0b1030", 900);
    if(sub) text(x, sub, W - 40, 60, 22, "#0b1030", 700, "right");
}
function box(x, l, t, w, h, r){ x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
function text(x, s, px, py, size, color, weight, align){ x.font = `${weight || 700} ${size}px ${FONT}`; x.fillStyle = color; x.textAlign = align || "left"; x.textBaseline = "alphabetic"; x.fillText(s, px, py); x.textAlign = "left"; }
function card(x, l, t, w, h, fill, line){ x.fillStyle = fill; box(x, l, t, w, h, 12); x.fill(); if(line){ x.strokeStyle = line; x.lineWidth = 3; x.stroke(); } }
function bar(x, l, t, w, h, v, color){ x.fillStyle = "rgba(255,255,255,.12)"; box(x, l, t, w, h, h / 2); x.fill(); x.fillStyle = color; box(x, l, t, Math.max(h, w * v), h, h / 2); x.fill(); }
function dot(x, px, py, r, c){ x.fillStyle = c; x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill(); }
function ring(x, px, py, r, c, lw, a0, a1){ x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.arc(px, py, r, a0 || 0, a1 === undefined ? Math.PI * 2 : a1); x.stroke(); }
function line(x, pts, c, lw, dash){ x.strokeStyle = c; x.lineWidth = lw; x.setLineDash(dash || []); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); x.setLineDash([]); }
function person(x, px, py, s, c){ dot(x, px, py - s * .72, s * .3, c); x.fillStyle = c; box(x, px - s * .45, py - s * .38, s * .9, s * .72, s * .3); x.fill(); }
function robot(x, px, py, s, c, eye){ x.fillStyle = c; box(x, px - s * .5, py - s * .95, s, s * .7, s * .22); x.fill(); x.fillStyle = "#101838"; box(x, px - s * .36, py - s * .82, s * .72, s * .42, s * .14); x.fill(); dot(x, px - s * .16, py - s * .62, s * .07, eye || "#5ae8ff"); dot(x, px + s * .16, py - s * .62, s * .07, eye || "#5ae8ff"); x.fillStyle = c; box(x, px - s * .34, py - s * .2, s * .68, s * .5, s * .16); x.fill(); }
function shield(x, px, py, s, c, check){ x.fillStyle = c; x.beginPath(); x.moveTo(px, py - s); x.lineTo(px + s * .85, py - s * .62); x.lineTo(px + s * .72, py + s * .42); x.lineTo(px, py + s); x.lineTo(px - s * .72, py + s * .42); x.lineTo(px - s * .85, py - s * .62); x.closePath(); x.fill(); if(check) line(x, [[px - s * .4, py], [px - s * .08, py + s * .32], [px + s * .46, py - s * .34]], "#ffffff", s * .16); }

const P = {
    welcome(x){ base(x, "#ffd35a", "AI学園 入学案内", "2036年"); text(x, "1人に 1台、AIロボット", 320, 140, 36, "#ffffff", 900, "center");
        for(let i = 0; i < 4; i++){ const px = 118 + i * 135; person(x, px - 22, 278, 66, ["#7ab8ff", "#ff9ab8", "#8ae0a8", "#ffc46a"][i]); robot(x, px + 34, 282, 46, "#eef2ff"); }
        text(x, "いっしょに 学ぶ 新しい学校", 320, 330, 26, "#ffe9a8", 700, "center"); },
    student(x){ base(x, "#ff8a8a", "転校生 データ", "2036年4月"); card(x, 44, 108, 180, 210, "#2a2456", "#ff8a8a"); person(x, 134, 278, 120, "#8a86c8");
        text(x, "名前", 252, 138, 22, "#9ab0e8"); text(x, "マネーボーイ", 252, 174, 34, "#ffffff", 900); text(x, "通称　マネボ", 252, 206, 24, "#ffd35a");
        line(x, [[252, 226], [590, 226]], "rgba(255,255,255,.25)", 2); text(x, "父の会社が AIロボットの 費用を出す", 252, 262, 21, "#ffffff"); text(x, "ただし、条件があるらしい…", 252, 300, 24, "#ff9a9a", 800); },
    timetable(x){ base(x, "#9ac8ff", "きょうの 時間割", "中学3年の 教室");
        ["国語", "数学", "英語", "理科", "社会", "保健体育"].forEach((s, i) => { const y = 94 + i * 41, pe = s === "保健体育"; card(x, 48, y, 150, 35, "#26326a"); text(x, s, 123, y + 26, 22, "#ffffff", 800, "center");
            card(x, 214, y, 378, 35, "#3a2a5a"); text(x, pe ? "走るのは 自分で！" : "AIに おまかせ", 236, y + 26, 22, pe ? "#8ae0a8" : "#c8b8ff", 700); }); },
    blueprint(x){ base(x, "#5ad8ff", "タイムマシン 設計図", "研究所"); ring(x, 200, 210, 96, "#5ad8ff", 6); ring(x, 200, 210, 68, "#5ad8ff", 3); ring(x, 200, 210, 34, "#ffffff", 3);
        for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2; line(x, [[200 + Math.cos(a) * 68, 210 + Math.sin(a) * 68], [200 + Math.cos(a) * 96, 210 + Math.sin(a) * 96]], "#5ad8ff", 3); }
        text(x, "時空ゲート", 200, 336, 22, "#ffffff", 800, "center");
        card(x, 340, 116, 254, 80, "#16284e", "#5ad8ff"); text(x, "使えるのは", 356, 148, 22, "#9ab0e8"); text(x, "24時間 以内", 356, 182, 32, "#ffffff", 900);
        card(x, 340, 216, 254, 100, "#3a1e3a", "#ff8ab0"); text(x, "約束", 356, 248, 22, "#ff9ac0", 900); text(x, "過去の人に 未来の", 356, 278, 22, "#ffffff"); text(x, "ことを 話さない", 356, 306, 22, "#ffffff"); },
    records(x){ base(x, "#ff9a5a", "解析結果", "黒い機械の 正体"); card(x, 56, 112, 160, 190, "#101020", "#ff9a5a"); dot(x, 136, 160, 14, "#ff4a4a"); for(let i = 0; i < 4; i++) line(x, [[92, 206 + i * 22], [180, 206 + i * 22]], "#5a5a7a", 8);
        text(x, "まわりの 会話を", 246, 148, 28, "#ffffff", 800); text(x, "すべて 記録する", 246, 188, 34, "#ffd35a", 900);
        card(x, 246, 216, 346, 86, "#3a1e2a", "#ff6a6a"); text(x, "プライバシーの 侵害", 264, 252, 28, "#ff9a9a", 900); text(x, "知られたくない 情報は 守る", 264, 286, 21, "#ffffff"); },
    are(x){ base(x, "#5ae0c8", "ARE の しくみ", "人工現実教育");
        text(x, "Artificial Reality Education", 320, 116, 26, "#c8fff0", 800, "center");
        [["AIが 判断", "#7a6aff", 120], ["人間が 確認", "#2aa88a", 320], ["まちがいは 直す", "#e0863a", 520]].forEach(([s, c, px], i) => { card(x, px - 84, 136, 168, 134, c); if(i === 0) robot(x, px, 212, 50, "#eef2ff"); else if(i === 1) person(x, px, 206, 56, "#ffffff"); else shield(x, px, 180, 30, "#ffd35a", true); text(x, s, px, 258, i === 2 ? 20 : 23, "#ffffff", 900, "center"); });
        line(x, [[206, 204], [234, 204]], "#ffffff", 6); line(x, [[406, 204], [434, 204]], "#ffffff", 6);
        text(x, "AIが まちがえても 人間が 直せる", 320, 316, 28, "#ffe9a8", 900, "center"); },
    news(x){ base(x, "#ff5a6a", "ニュース速報", "2036年");
        text(x, "世界の サーバーが", 320, 140, 36, "#ffffff", 900, "center"); text(x, "AI ジェニアスに", 320, 192, 46, "#ff8a9a", 900, "center"); text(x, "乗っ取られました", 320, 244, 36, "#ffffff", 900, "center");
        card(x, 48, 266, 544, 56, "#4a1222", "#ff5a6a"); text(x, "誤った 情報が 流れる おそれ", 320, 303, 28, "#ffd35a", 900, "center"); },
    route(x){ base(x, "#6ae0a8", "弱点は「遠回り」", "予測の ズレ");
        dot(x, 90, 230, 18, "#7ab8ff"); dot(x, 550, 230, 18, "#ffd35a"); text(x, "出発", 90, 282, 24, "#ffffff", 800, "center"); text(x, "管理施設", 540, 282, 24, "#ffffff", 800, "center");
        line(x, [[110, 230], [530, 230]], "#ff6a7a", 8, [20, 14]); text(x, "最短距離 → 予測される", 320, 214, 22, "#ff9aa8", 800, "center");
        line(x, [[100, 214], [170, 124], [300, 150], [400, 112], [470, 140], [540, 212]], "#6ae0a8", 10); text(x, "遠回り → 読めない！", 320, 104, 26, "#8affc8", 900, "center");
        text(x, "人間の「非合理な 選択」が カギ", 320, 330, 24, "#ffe9a8", 800, "center"); },
    auth(x){ base(x, "#5ad8ff", "ARE 最終認証", "管理施設");
        text(x, "どちらの 判断を 優先しますか？", 320, 138, 30, "#ffffff", 900, "center");
        card(x, 52, 164, 250, 132, "#2a2456", "#b89aff"); robot(x, 177, 242, 56, "#e8e0ff", "#c86aff"); text(x, "AIの 判断", 177, 282, 26, "#ffffff", 900, "center");
        card(x, 338, 164, 250, 132, "#12463a", "#6affc8"); person(x, 463, 238, 66, "#ffffff"); text(x, "人間の 判断", 463, 282, 26, "#ffffff", 900, "center");
        text(x, "みんなで ボタンを 押そう", 320, 332, 24, "#ffd35a", 800, "center"); },
    verify(x){ base(x, "#8ac8ff", "認証を 確認中", "ARE");
        for(let r = 0; r < 6; r++) ring(x, 190, 214, 20 + r * 15, "#8ac8ff", 5, -.4 + r * .5, 3.6 + r * .42);
        text(x, "目的", 340, 146, 22, "#9ab0e8"); text(x, "人間が 考える 力を", 340, 188, 28, "#ffffff", 900); text(x, "取りもどすため", 340, 226, 28, "#ffffff", 900);
        card(x, 340, 250, 250, 60, "#12463a", "#6affc8"); text(x, "確認しました", 465, 289, 28, "#8affc8", 900, "center"); },
    restore(x){ base(x, "#6ae0a8", "管理権限", "復旧 完了"); robot(x, 130, 250, 74, "#e8e0ff", "#c86aff"); line(x, [[196, 214], [420, 214]], "#6ae0a8", 12); line(x, [[394, 190], [424, 214], [394, 238]], "#6ae0a8", 12); person(x, 508, 242, 92, "#ffffff");
        text(x, "AI", 130, 304, 28, "#c8b8ff", 900, "center"); text(x, "人間へ", 508, 304, 28, "#8affc8", 900, "center");
        text(x, "AIは 人と 協力する かたちに もどります", 320, 126, 24, "#ffffff", 800, "center"); text(x, "世界の サーバー　復旧", 320, 336, 24, "#ffd35a", 800, "center"); },
    lesson(x){ base(x, "#ffd35a", "これからの 約束", "ミライと みんな");
        [["考える", "自分で"], ["調べる", "答えの うらを"], ["助け合う", "AIと 人で"]].forEach(([a, b], i) => { const px = 122 + i * 198; dot(x, px, 204, 78, ["#2a4a8a", "#1a6a5a", "#8a4a2a"][i]); ring(x, px, 204, 78, "#ffffff", 4); text(x, b, px, 194, 20, "#ffe9a8", 700, "center"); text(x, a, px, 232, 30, "#ffffff", 900, "center"); });
        text(x, "AIは 敵では ない。使い方 しだい", 320, 326, 26, "#c8fff0", 900, "center"); }
};
export const PANELS = Object.keys(P).map((k) => "ag_p_" + k);
export function registerPanels(){
    if(typeof document === "undefined") return;
    for(const k of Object.keys(P)){
        const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); if(!x) continue;
        P[k](x); registerProp("prop/ag_p_" + k, c);
    }
}
