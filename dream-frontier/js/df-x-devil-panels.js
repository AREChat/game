// ===== 「デビルバイト」：場面ごとの「資料の画面」（AI学園と おなじ しくみ。canvas に その場で かく）=====
//  物語の絵は 中央の画面などに 残し、横の画面には 場面の まとめを 出す。 虫・くもの巣のような もようは 使わない。 血や けがの 絵も かかない。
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
function glint(x, px, py, r){ x.strokeStyle = "rgba(200,220,255,.55)"; x.lineWidth = 2; x.beginPath(); x.moveTo(px - r, py); x.lineTo(px + r, py); x.moveTo(px, py - r); x.lineTo(px, py + r); x.stroke(); }
function base(x, accent, title, sub){
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14162c"); g.addColorStop(1, "#342a44"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for(let i = 0; i < 22; i++) glint(x, (i * 197) % W, (i * 89) % H, 5);
    x.strokeStyle = accent; x.lineWidth = 6; box(x, 8, 8, W - 16, H - 16, 18); x.stroke();
    x.fillStyle = accent; box(x, 24, 22, W - 48, 58, 12); x.fill();
    text(x, title, 40, 62, 34, "#1c1438", 900);
    if(sub) text(x, sub, W - 40, 60, 22, "#1c1438", 700, "right");
}
const P = {
    welcome(x){ base(x, "#8ab0ff", "「デビルバイト」へ ようこそ", "4D シアター");
        text(x, "うますぎる 話の 裏に", 320, 150, 32, "#ffffff", 900, "center"); text(x, "ひそむ こわさの 物語", 320, 196, 32, "#ffd27a", 900, "center");
        card(x, 120, 232, 400, 60, "#2a1a26", "#ff8a8a"); text(x, "こわい 場面が あります", 320, 272, 28, "#ffb0b0", 900, "center");
        text(x, "苦しく なったら、途中で おりても 大丈夫", 320, 336, 22, "#d8ecff", 700, "center"); },
    days(x){ base(x, "#6ac8ff", "拓也の 毎日", "営業 5年目");
        [["7:30", "満員電車"], ["9:00", "営業の 数字"], ["23:00", "残業"], ["0:30", "コンビニの おにぎり"]].forEach(([t, s], i) => { const y = 98 + i * 54; card(x, 70, y, 500, 44, "#222a48", "#6ac8ff"); text(x, t, 150, y + 31, 24, "#ffe9a0", 900, "right"); text(x, s, 178, y + 31, 24, "#ffffff", 800); });
        text(x, "「もっと お金が あれば…」", 320, 338, 24, "#d8ecff", 800, "center"); },
    call(x){ base(x, "#ffd27a", "金曜日の 電話", "着信");
        ring(x, 150, 200, 70, "#8affc8", 6); person(x, 150, 232, 86, "#8ac8f0"); text(x, "健太", 150, 318, 26, "#ffffff", 900, "center");
        card(x, 270, 100, 320, 60, "#222a48", "#ffd27a"); text(x, "土日だけの バイト", 430, 139, 26, "#ffffff", 900, "center");
        card(x, 270, 176, 320, 60, "#3a2030", "#ff8a8a"); text(x, "日給 5万円！？", 430, 216, 30, "#ffb0b0", 900, "center");
        card(x, 270, 252, 320, 60, "#222a48", "#ffd27a"); text(x, "くわしくは 会ってから", 430, 291, 24, "#ffffff", 900, "center"); },
    cafe(x){ base(x, "#8ac8a0", "駅前の カフェ", "様子が おかしい…");
        ["顔色が 悪い", "目の 下の くま", "まわりを 気にする", "目が 泳ぐ"].forEach((s, i) => { const y = 98 + i * 54; card(x, 90, y, 460, 44, "#1e3a2e", "#8ac8a0"); dot(x, 122, y + 22, 9, "#ffe9a0"); text(x, s, 146, y + 31, 24, "#ffffff", 800); });
        text(x, "友だちの「いつもと ちがう」に 気づこう", 320, 338, 22, "#ffe9a0", 800, "center"); },
    sign(x){ base(x, "#ff8a8a", "こんな バイトの 話は 危ない", "合図");
        ["お給料が 高すぎる", "仕事の 中身を 言わない", "身分証の 写真を 送らせる", "今すぐ 決めろと 急がせる", "「途中で 帰るな」と 言う"].forEach((s, i) => { const y = 92 + i * 46; card(x, 70, y, 500, 38, "#3a1c28", "#ff8a8a"); text(x, "！", 100, y + 29, 26, "#ffe9a0", 900, "center"); text(x, s, 126, y + 28, 23, "#ffffff", 800); });
        text(x, "ひとつでも あれば、立ち止まる", 320, 338, 22, "#d8ecff", 800, "center"); },
    house(x){ base(x, "#c89a6a", "森の 奥の 洋館", "だれも いない はず");
        x.fillStyle = "#1c1a2a"; x.fillRect(180, 160, 280, 130); x.beginPath(); x.moveTo(160, 160); x.lineTo(320, 92); x.lineTo(480, 160); x.fill();
        for(const [px, py] of [[210, 184], [274, 184], [338, 184], [402, 184], [210, 236], [402, 236]]){ x.fillStyle = px === 338 ? "#ffd27a" : "#3a4468"; x.fillRect(px, py, 30, 36); }
        x.fillStyle = "#0c0a14"; x.fillRect(296, 230, 48, 60); line(x, [[344, 232], [362, 240], [362, 290]], "#8a6a48", 5);
        dot(x, 530, 116, 26, "#e8f0ff"); for(let i = 0; i < 9; i++){ const px = 40 + i * 70 + (i > 3 ? 60 : 0); x.fillStyle = "#14261e"; x.beginPath(); x.moveTo(px - 24, 300); x.lineTo(px, 200 + (i % 3) * 16); x.lineTo(px + 24, 300); x.fill(); }
        text(x, "知らない 場所へ 連れて いかれたら、危険", 320, 336, 22, "#ffe9a0", 800, "center"); },
    next(x){ const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a1014"); g.addColorStop(1, "#2a1a1e"); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.strokeStyle = "#6a3a3a"; x.lineWidth = 8; box(x, 12, 12, W - 24, H - 24, 12); x.stroke();
        text(x, "次は、", 320, 160, 64, "#e85a5a", 900, "center"); text(x, "お前の 番だ", 320, 250, 72, "#e85a5a", 900, "center");
        for(let i = 0; i < 12; i++) glint(x, 40 + (i * 53) % 580, 290 + (i % 3) * 18, 7); },
    shock(x){ base(x, "#8ab0ff", "健太の 顔が 変わった", "地下へ");
        person(x, 220, 280, 130, "#5a6a5a"); person(x, 430, 280, 130, "#8ac8f0");
        card(x, 250, 96, 300, 56, "#222a48", "#8ab0ff"); text(x, "「ごめんね、拓也」", 400, 133, 26, "#ffffff", 900, "center");
        text(x, "走って！ 逃げる ことを 一番に", 320, 336, 22, "#ffe9a0", 800, "center"); },
    bags(x){ base(x, "#c8d8e8", "地下室", "しずくの 音");
        for(const [px, py, r] of [[150, 250, 46], [222, 262, 38], [186, 200, 36], [430, 252, 44], [500, 262, 38], [466, 206, 34]]){ dot(x, px, py, r, "#20222c"); dot(x, px, py - r, r * .22, "#20222c"); ring(x, px, py, r, "#4a4e60", 3); }
        line(x, [[320, 92], [320, 148]], "#8a8a7a", 3); dot(x, 320, 160, 14, "#ffe2a0"); ring(x, 320, 160, 28, "rgba(255,226,160,.5)", 6);
        text(x, "ここは、何を する 場所なのか", 320, 336, 22, "#ffe9a0", 800, "center"); },
    trap(x){ base(x, "#ff9a7a", "ぬけられなく する 手口", "健太の 話");
        ["一度 お金を 受け取らせる", "「お前も 仲間だ」と 言う", "身分証や 住所を にぎる", "「家族が どうなるか」と 脅す"].forEach((s, i) => { const y = 98 + i * 52; card(x, 80, y, 480, 42, "#3a2430", "#ff9a7a"); text(x, String(i + 1), 110, y + 30, 26, "#ffe9a0", 900, "center"); text(x, s, 138, y + 29, 23, "#ffffff", 800); });
        text(x, "脅されても、警察は 守って くれる", 320, 338, 23, "#8affc8", 900, "center"); },
    grave(x){ base(x, "#a8c0e8", "森の 墓地", "十字架の 列");
        for(let i = 0; i < 6; i++){ const px = 104 + i * 86, py = 236 + (i % 2) * 14; x.fillStyle = i === 5 ? "#e8e0c8" : "#a89c88"; x.fillRect(px - 6, py - 66, 12, 76); x.fillRect(px - 24, py - 46, 48, 11); x.fillStyle = "#3a2c20"; x.beginPath(); x.ellipse(px, py + 16, 34, 11, 0, 0, Math.PI * 2); x.fill(); }
        text(x, "いちばん 端の ひとつは、まだ 空欄", 320, 320, 24, "#ffb0b0", 900, "center"); },
    call110(x){ base(x, "#8affc8", "困ったら、すぐ 相談", "おぼえて おこう");
        card(x, 60, 98, 250, 150, "#1c2a52", "#8ac8ff"); text(x, "危ない とき", 185, 138, 24, "#d8ecff", 800, "center"); text(x, "110番", 185, 208, 58, "#ffffff", 900, "center");
        card(x, 330, 98, 250, 150, "#1e3a2e", "#8affc8"); text(x, "不安・相談", 455, 138, 24, "#d8ecff", 800, "center"); text(x, "#9110", 455, 208, 58, "#ffffff", 900, "center");
        text(x, "家族や 信じられる 人にも 話そう", 320, 292, 26, "#ffe9a0", 900, "center"); text(x, "相談は、はずかしい ことでは ありません", 320, 336, 21, "#d8ecff", 700, "center"); },
    police(x){ base(x, "#6ac8ff", "警察署", "数時間 後");
        ["すぐに 断る・離れる", "メッセージは 消さずに 残す", "身分証を 送って しまっても 相談", "ひとりで かかえこまない"].forEach((s, i) => { const y = 98 + i * 54; card(x, 70, y, 500, 44, "#222a48", "#6ac8ff"); ring(x, 100, y + 22, 12, "#ffe9a0", 3); line(x, [[94, y + 22], [99, y + 28], [108, y + 15]], "#8affc8", 4); text(x, s, 128, y + 31, 24, "#ffffff", 800); });
        text(x, "最初の「おかしいな」で 引き返せる", 320, 338, 22, "#ffe9a0", 800, "center"); }
};
export const PANELS = Object.keys(P).map((k) => "db_p_" + k);
export function registerPanels(){
    if(typeof document === "undefined") return;
    for(const k of Object.keys(P)){
        const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); if(!x) continue;
        P[k](x); registerProp("prop/db_p_" + k, c);
    }
}
