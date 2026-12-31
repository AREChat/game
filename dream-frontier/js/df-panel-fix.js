// ===== 物語型の「資料の画面」の 文字の 重なりを 直す（2026-12-31）=====
//  df-x-devil-panels.js・df-x-kiki-panels.js は ☑（スタンプ）の 計算に 入る ファイルなので、直接 直すと 遊んだ人の ☑ が はずれる。
//  見た目だけの 直しなので、ここで 絵の 上から かき直す。 そのアトラクションの 中身を かえる 回では、元の ファイルに 移して ここから けす。
import {propImg} from "./df-props.js";

const FONT = '"Hiragino Kaku Gothic ProN", "Noto Sans JP", "Noto Sans CJK JP", "Yu Gothic", Meiryo, sans-serif';
const W = 640;
const ctxOf = (key) => { const c = propImg("prop/" + key); return c && c.getContext ? c.getContext("2d") : null; };

// 見出しの 帯を かき直す。題名が 長い ときは、右の 小さい 文字に 重ならない 大きさに する
function header(x, accent, ink, title, sub){
    x.save(); x.textBaseline = "alphabetic";
    x.fillStyle = accent; x.beginPath(); x.moveTo(36, 22); x.arcTo(W - 24, 22, W - 24, 80, 12); x.arcTo(W - 24, 80, 24, 80, 12); x.arcTo(24, 80, 24, 22, 12); x.arcTo(24, 22, W - 24, 22, 12); x.closePath(); x.fill();
    x.fillStyle = ink; x.font = `700 22px ${FONT}`; x.textAlign = "right"; x.fillText(sub, W - 40, 60);
    const room = W - 80 - x.measureText(sub).width - 20;
    let size = 34; x.font = `900 ${size}px ${FONT}`;
    while(size > 20 && x.measureText(title).width > room){ size--; x.font = `900 ${size}px ${FONT}`; }
    x.textAlign = "left"; x.fillText(title, 40, 62);
    x.restore();
}

export function fixPanels(){
    if(typeof document === "undefined") return;
    // デビルバイトの「ようこそ」：題名と「4D シアター」が 重なっていた
    const d = ctxOf("db_p_welcome"); if(d) header(d, "#8ab0ff", "#1c1438", "「デビルバイト」へ ようこそ", "4D シアター");
    // 危機一髪の「今日の 三人」：名前が 人の 絵に 重なり、うすい色の 上の 白い字が 読みにくかった → 名前に ふちどり
    const k = ctxOf("kk_p_friends");
    if(k){ k.save(); k.font = `900 30px ${FONT}`; k.textAlign = "center"; k.textBaseline = "alphabetic"; k.lineJoin = "round"; k.lineWidth = 9; k.strokeStyle = "#1c3a5e"; k.fillStyle = "#ffffff";
        ["だいち", "まひろ", "あかり"].forEach((n, i) => { const px = 122 + i * 198; k.strokeText(n, px, 262); k.fillText(n, px, 262); });
        k.restore(); }
}
