// ===== ドリーム・フロンティア：📅 ひづけボタン（2026-12-07）=====
//  「🎮 ボタン設定」の すぐ下に、 いまの ひづけ（きせつ）を 出す。 おすと、 いまの ひづけ・はる・なつ・あき・ふゆ を えらべる。
//  ⚙ せっていの「ひづけ」と おなじ 設定（AREsettings の dfd）。 えらぶと、 つぎに のる のりものから そのきせつの えんしゅつ・BGM に なる。
import {dfNow, dfSeason, dfMode, dfBgmPeriod, dfPeriod} from "./df-date.js";
const S = () => window.AREsettings;
// ドライブの BGM（are-bgm.js）に 「いまの きせつ」を 教える（フォルダ dream-frontier_spring／summer／autumn／winter の 曲を まぜる）。 ひづけを かえると are-dfdate で すぐ きりかわる
try{ window.ARE_BGM_SEASON = () => dfBgmPeriod(null); }catch(_e){}   // 2026-12-21：christmas（12/1〜12/25）／""（12/26〜11/30＝ふつうの 曲）
const NAME = {spring: ["春", "Spring", "春", "봄"], summer: ["夏", "Summer", "夏", "여름"], autumn: ["秋", "Autumn", "秋", "가을"], winter: ["冬", "Winter", "冬", "겨울"]};
const LI = () => { try{ const l = localStorage.getItem("are_lang") || "ja"; const i = ["ja", "en", "zh", "ko"].indexOf(l); return i < 0 ? 0 : i; }catch(_e){ return 0; } };
const ICON = {spring: "🌸", summer: "🌻", autumn: "🍁", winter: "⛄"};
const PIC = {christmas: "🎄", yearend: "🔔", newyear: "🎍", winter: "⛄", spring: "🌸", summer: "🌻", autumn: "🍁"};
function label(){
    const d = dfNow(null), sea = dfSeason(null), m = dfMode(null);
    const per = dfPeriod(null), nm = per === "christmas" ? ["クリスマス", "Christmas", "圣诞", "크리스마스"] : per === "yearend" ? ["年末", "Year-end", "年末", "연말"] : per === "newyear" ? ["お正月", "New Year", "新年", "새해"] : NAME[sea];
    const base = PIC[per] + " " + (d.getMonth() + 1) + "/" + d.getDate() + " " + nm[LI()];
    return m ? base : base;
}
function build(){
    if(document.getElementById("dfDateBtn")) return;
    const st = document.createElement("style");
    st.textContent = "#dfDateBtn{position:fixed;left:6px;top:90px;z-index:6;font-size:12px;padding:5px 9px;border-radius:8px;border:1px solid #888;background:rgba(10,16,40,.7);color:#fff;cursor:pointer;font-family:inherit}" +
        "@media(max-width:300px){#dfDateBtn{font-size:11px;padding:5px 6px}}" +
        "#dfDatePanel{position:fixed;left:6px;top:122px;z-index:11;display:none;flex-direction:column;gap:4px;padding:8px;border-radius:10px;border:1px solid #888;background:rgba(10,16,40,.92);color:#fff;font-size:13px;min-width:150px}" +
        "#dfDatePanel.open{display:flex}" +
        // 2026-12-30：横向きの スマホ（高さ 390px など）では、8こ 並ぶ 下の 2〜4こが 画面の 外に 出て、まん中の 3こは 歩く スティックの 下に かくれて 押せなかった。背の 低い 画面は 2列に する（z-index は スティックの 10 より 前へ）。
        "@media(max-height:520px){#dfDatePanel{margin-left:env(safe-area-inset-left,0px)}#dfDatePanel.open{display:grid;grid-template-columns:repeat(2,auto)}#dfDatePanel button{white-space:nowrap}}" +
        "#dfDatePanel button{font:inherit;text-align:left;padding:7px 10px;border-radius:8px;border:1px solid #556;background:rgba(255,255,255,.08);color:#fff;cursor:pointer}#dfDatePanel button.on{border-color:#ffd86b;background:rgba(255,216,107,.22);font-weight:700}";
    document.head.appendChild(st);
    const b = document.createElement("button"); b.type = "button"; b.id = "dfDateBtn"; b.setAttribute("aria-haspopup", "true"); b.setAttribute("aria-expanded", "false"); b.setAttribute("data-fl-block", "1");
    const p = document.createElement("div"); p.id = "dfDatePanel"; p.setAttribute("role", "menu"); p.setAttribute("data-fl-block", "1");
    document.body.appendChild(b); document.body.appendChild(p);
    const names = () => { const a = (S() && S().text) ? S().text("dfdv") : null; return Array.isArray(a) ? a : ["今の ひづけ", "春", "夏", "秋", "冬（クリスマス）", "お正月", "冬（1月）", "年末"]; };
    const REPD = ["", "4/15", "7/20", "10/20", "12/15", "1/1", "1/15", "12/28"];
    const paint = () => {
        b.textContent = "📅 " + label();
        const cur = dfMode(null), nm = names();
        p.innerHTML = ""; nm.forEach((n, i) => { const x = document.createElement("button"); x.type = "button"; x.textContent = (i ? ["", "🌸 ", "🌻 ", "🍁 ", "🎄 ", "🎍 ", "⛄ ", "🔔 "][i] : "📅 ") + n + (i ? " " + REPD[i] : ""); x.setAttribute("role", "menuitemradio"); x.setAttribute("aria-checked", i === cur ? "true" : "false"); if(i === cur) x.className = "on"; x.addEventListener("click", (e) => { e.stopPropagation(); if(S() && S().setDfd) S().setDfd(i); paint(); close(); try{ if(window.__df && window.__df.ui && window.__df.ui.toast) window.__df.ui.toast("📅 " + label()); }catch(_e){} }); p.appendChild(x); });
    };
    const close = () => { p.classList.remove("open"); b.setAttribute("aria-expanded", "false"); };
    b.addEventListener("click", (e) => { e.stopPropagation(); const show = !p.classList.contains("open"); paint(); p.classList.toggle("open", show); b.setAttribute("aria-expanded", show ? "true" : "false"); });
    document.addEventListener("click", (e) => { if(!p.contains(e.target) && e.target !== b) close(); });
    window.addEventListener("are-dfdate", paint); paint();
    setInterval(() => { b.textContent = "📅 " + label(); }, 60000);
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
