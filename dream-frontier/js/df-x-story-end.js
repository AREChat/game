// ===== ものがたりの 4D ライド（明示・危機一髪）の おわり：画面の まんなかの「大きな 1まい」 =====
//  AI学園（df-x-aigaku-end.js）と おなじ 作り：①かおの アップ（目や 表情が ゆっくり かわる・ゲージ・ひかりの つぶ）
//  ②おまけ（記録の 画面）：絵が スキャンされて、しるし・タグ・「記録」の 一覧が 出る。 ぜんぶ ゆっくり（ちらつき なし）。
import {clamp} from "./df-xlib.js";

const IMG = (n) => "img/prop/" + n + ".webp";
const CSS = `
.sto{position:fixed;left:50%;top:5vh;width:min(66vw,87vh);aspect-ratio:16/9;transform:translateX(-50%);opacity:0;display:none;pointer-events:none;z-index:4;font-family:inherit;container-type:inline-size}
.sto-frame{position:absolute;inset:0;border-radius:1.6vmin;overflow:hidden;background:#0a0716;box-shadow:0 0 0 .25vmin rgba(232,220,255,.6),0 0 5vmin rgba(170,140,255,.42),0 1.6vmin 5vmin rgba(0,0,0,.55);--sy:-5%}
.sto-frame>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform-origin:50% 50%;will-change:opacity,transform}
.sto-frame>img.f-cold{filter:grayscale(1) sepia(.8) hue-rotate(210deg) saturate(2.8) brightness(.95) contrast(1.18);-webkit-mask-image:linear-gradient(to bottom,#000 0,#000 calc(var(--sy) - 1.5%),transparent calc(var(--sy) + 1.5%));mask-image:linear-gradient(to bottom,#000 0,#000 calc(var(--sy) - 1.5%),transparent calc(var(--sy) + 1.5%))}
.sto-glow{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:0;background:radial-gradient(ellipse 30% 24% at 50% 46%,rgba(255,226,180,.55),rgba(255,226,180,0) 72%)}
.sto-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 58%,rgba(10,6,26,.5) 128%)}
.sto-grid{position:absolute;inset:0;pointer-events:none;opacity:0;background-image:linear-gradient(rgba(190,170,255,.17) 1px,transparent 1px),linear-gradient(90deg,rgba(190,170,255,.17) 1px,transparent 1px);background-size:4.2% 7.5%;-webkit-mask-image:linear-gradient(to bottom,#000 0,#000 calc(var(--sy) - 1.5%),transparent calc(var(--sy) + 1.5%));mask-image:linear-gradient(to bottom,#000 0,#000 calc(var(--sy) - 1.5%),transparent calc(var(--sy) + 1.5%))}
.sto-scan{position:absolute;left:0;right:0;top:var(--sy);height:.5%;min-height:2px;pointer-events:none;opacity:0;background:linear-gradient(90deg,rgba(200,180,255,0),rgba(236,226,255,.95),rgba(200,180,255,0));box-shadow:0 0 1.6vmin .5vmin rgba(180,150,255,.7)}
.sto-ret{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.sto-ret .rt{opacity:0;transition:opacity 1s;filter:drop-shadow(0 0 3px rgba(20,10,40,.95))}.sto-ret .rt.on{opacity:1}
.sto-ret .spin{transform-box:fill-box;transform-origin:center;animation:stoSpin 16s linear infinite}
@keyframes stoSpin{to{transform:rotate(360deg)}}
.sto-tag{position:absolute;padding:.5vmin 1.3vmin;border-radius:.8vmin;background:rgba(22,10,44,.82);border:.2vmin solid rgba(210,190,255,.85);color:#fbf6ff;font-weight:800;font-size:clamp(9px,2.75cqw,20px);letter-spacing:.04em;opacity:0;transform:translateY(6px);transition:opacity .9s,transform .9s;white-space:nowrap;box-shadow:0 0 1.4vmin rgba(180,150,255,.45)}
.sto-tag.on{opacity:1;transform:none}.sto-tag b{color:#ffdca0;margin-left:.6em}
.sto-gauge{position:absolute;left:3%;bottom:5%;display:flex;align-items:center;gap:1vmin;padding:.7vmin 1.5vmin;border-radius:99px;background:rgba(18,10,36,.76);border:.2vmin solid rgba(224,206,255,.7);color:#fbf6ff;font-weight:800;font-size:clamp(9px,2.6cqw,19px);opacity:0;transition:opacity 1s}
.sto-gauge.on{opacity:1}.sto-gauge .g-bar{width:22cqw;height:1.2cqw;min-height:4px;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden}
.sto-gauge .g-bar i{display:block;height:100%;width:100%;transform-origin:0 50%}
.sto-board{position:absolute;left:3%;right:3%;bottom:4%;padding:1.1vmin 1.6vmin;border-radius:1.2vmin;background:rgba(18,10,36,.86);border:.2vmin solid rgba(210,190,255,.8);font-size:clamp(9px,2.55cqw,19px);color:#fbf6ff;opacity:0;transition:opacity 1s}
.sto-board.on{opacity:1}
.sto-board .bh{color:#c8b8e8;font-weight:700;letter-spacing:.06em;padding-bottom:.25em;border-bottom:1px solid rgba(210,190,255,.35);margin-bottom:.2em}
.sto-board .br{display:grid;grid-template-columns:3.4em 7.6em 1fr 1fr;gap:.8em;align-items:center;padding:.14em 0;opacity:0;transform:translateX(-8px);transition:opacity .9s,transform .9s}
.sto-board .br.on{opacity:1;transform:none}.sto-board .br i{font-style:normal;color:#c8b8e8}.sto-board .br b{font-weight:900}.sto-board .br u{text-decoration:none;color:#ffdca0}
.sto-board .br span.q{color:#ffb0c8;animation:stoPulse 2.8s ease-in-out infinite}
@keyframes stoPulse{0%,100%{opacity:.5}50%{opacity:1}}
.sto-parts{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.sto-parts i{position:absolute;width:.55vmin;height:.55vmin;min-width:4px;min-height:4px;border-radius:50%;background:radial-gradient(circle,#fff 0,#f4e8ff 40%,rgba(200,170,255,0) 72%);box-shadow:0 0 1.2vmin .3vmin rgba(220,200,255,.75);opacity:0;animation:stoRise var(--du,4.6s) ease-out var(--de,0s) forwards}
@keyframes stoRise{0%{opacity:0;transform:translate(0,0) scale(.6)}18%{opacity:.95}100%{opacity:0;transform:translate(var(--dx,0),-34vmin) scale(1.2)}}
`;
// かおの ひょうじょう：[on, dots, line]の ふとうめいど、rate＝かわる はやさ、flick＝ゆるい ゆらぎ（AI学園と おなじ）
const FACE = {
    on: [1, 0, 0, 3.0, 0], dots: [0, 1, 0, 1.8, 0], line: [0, 0, 1, 1.6, .08], linedim: [0, 0, .5, .9, .1], off: [0, 0, 0, 1.0, 0],
    last1: [.4, 0, 0, 2.2, .06], last2: [.55, 0, 0, 2.2, .06], last3: [.7, 0, 0, 2.2, .08], last4: [.85, 0, 0, 2.0, 0], out: [0, 0, 0, .55, .05]
};
const ring = (k, x, y, r) => `<g class="rt r-${k}" transform="translate(${x} ${y})"><g class="spin"><circle r="${r}" fill="none" stroke="#f4ecff" stroke-width="3.5" stroke-dasharray="26 14"/></g><circle r="${r - 16}" fill="none" stroke="#c8a8ff" stroke-width="2" stroke-dasharray="6 9"/></g>`;

export function makeStoryEnd(cfg){
    const html = () => `<div class="sto-frame">
${["off", "line", "dots", "on"].map((n, i) => `<img class="f-${n}" src="${IMG(cfg.face[i])}" alt="">`).join("")}
<img class="f-pic" src="${IMG(cfg.pic)}" alt=""><img class="f-cold" src="${IMG(cfg.pic)}" alt="">
<div class="sto-glow"></div><div class="sto-grid"></div><div class="sto-scan"></div>
<svg class="sto-ret" viewBox="0 0 960 540" preserveAspectRatio="none">${cfg.retics.map((q) => ring(q.k, q.x, q.y, q.r || 70)).join("")}</svg>
${cfg.tags.map((q) => `<div class="sto-tag t-${q.k}" style="${q.style}">${q.html}</div>`).join("")}
<div class="sto-gauge"><span>${cfg.gauge.name}</span><div class="g-bar"><i style="background:${cfg.gauge.color}"></i></div><span class="g-num">${cfg.gauge.start}%</span></div>
<div class="sto-board"><div class="bh">${cfg.board.head}</div>${cfg.board.rows.map((r, i) => `<div class="br b${i + 1}"><i>${r[0]}</i><b>${r[1]}</b><u>${r[2]}</u><span${r[4] ? ' class="q"' : ""}>${r[3]}</span></div>`).join("")}</div>
<div class="sto-parts"></div><div class="sto-vig"></div></div>`;
    const $ = (E, c) => E.w.querySelector(c);
    function init(R, rootEl){
        if(!document.getElementById("stoCss")){ const st = document.createElement("style"); st.id = "stoCss"; st.textContent = CSS; document.head.appendChild(st); }
        const w = document.createElement("div"); w.className = "sto"; w.innerHTML = html(); rootEl.appendChild(w);
        const g0 = cfg.gauge.start;
        const E = R.E = {w, a: 0, aT: 0, mode: "", faceK: 0, picK: 0, fc: [1, 0, 0], ft: [1, 0, 0], fr: 3, flick: 0, gv: g0, gt: g0, zf: 1, zfT: 1, zp: 1, zpT: 1, holoK: 0, holoT: 0, scan: null};
        if(cfg.startFace){ const f = FACE[cfg.startFace]; E.fc = f.slice(0, 3); E.ft = f.slice(0, 3); }
        E.f = $(E, ".sto-frame"); E.im = {off: $(E, ".f-off"), line: $(E, ".f-line"), dots: $(E, ".f-dots"), on: $(E, ".f-on"), pic: $(E, ".f-pic"), cold: $(E, ".f-cold")};
        E.glow = $(E, ".sto-glow"); E.grid = $(E, ".sto-grid"); E.scanEl = $(E, ".sto-scan"); E.gauge = $(E, ".sto-gauge"); E.gnum = $(E, ".g-num"); E.gbar = $(E, ".g-bar i"); E.board = $(E, ".sto-board"); E.parts = $(E, ".sto-parts");
        R.holoK = 0;
    }
    function event(R, kind, arg){
        const E = R.E; if(!E) return;
        switch(kind){
            case "ov":
                if(arg === "face"){ E.mode = "face"; E.aT = 1; E.faceK = 1; E.picK = 0; E.zfT = 1.07; E.gauge.classList.add("on"); }
                else if(arg === "reveal"){ E.mode = "reveal"; E.aT = 1; E.zp = 1.22; E.zpT = 1; E.gauge.classList.remove("on"); }
                else{ E.mode = "off"; E.aT = 0; }
                break;
            case "face": { const f = FACE[arg]; if(f){ E.ft = [f[0], f[1], f[2]]; E.fr = f[3]; E.flick = f[4]; } break; }
            case "gauge": E.gt = +arg; break;
            case "holo": E.holoT = +arg; break;
            case "rise": { const n = arg || 18; for(let i = 0; i < n; i++){ const p = document.createElement("i"); p.style.cssText = "left:" + (38 + Math.random() * 26).toFixed(1) + "%;top:" + (46 + Math.random() * 14).toFixed(1) + "%;--dx:" + ((Math.random() - .5) * 14).toFixed(1) + "vmin;--du:" + (3.6 + Math.random() * 2.4).toFixed(1) + "s;--de:" + (Math.random() * 1.6).toFixed(2) + "s"; E.parts.appendChild(p); } break; }
            case "scan": E.scan = {t0: R.t}; break;
            case "ret": { const e = $(E, ".r-" + arg); if(e) e.classList.add("on"); break; }
            case "tag": { const e = $(E, ".t-" + arg); if(e) e.classList.add("on"); break; }
            case "board": { for(const k of (cfg.boardHide || [])){ const t = $(E, ".t-" + k); if(t) t.classList.remove("on"); } E.board.classList.add("on"); for(const n of String(arg).split(",")){ const e = $(E, ".b" + n); if(e) e.classList.add("on"); } break; }
            default: break;
        }
    }
    function update(R, dt){
        const E = R.E; if(!E) return; const t = R.t, ex = (rate) => 1 - Math.exp(-dt * rate);
        { const st = dt * .5; E.a += clamp(E.aT - E.a, -st, st); }
        const w = E.w; if(E.a <= .002){ if(w.style.display !== "none") w.style.display = "none"; } else { if(w.style.display !== "block") w.style.display = "block"; const ea = E.a * E.a * (3 - 2 * E.a); w.style.opacity = ea.toFixed(3); w.style.transform = "translateX(-50%) translateY(" + ((1 - ea) * 1.2).toFixed(2) + "vh)"; }
        E.faceK += clamp((E.mode === "face" ? 1 : 0) - E.faceK, -dt * .34, dt * .34); E.picK += clamp((E.mode === "reveal" ? 1 : 0) - E.picK, -dt * .3, dt * .3); E.zf += (E.zfT - E.zf) * ex(.05); E.zp += (E.zpT - E.zp) * ex(.45);
        for(let i = 0; i < 3; i++) E.fc[i] += (E.ft[i] - E.fc[i]) * ex(E.fr);
        const fl = E.flick ? 1 - E.flick * (.5 + .5 * Math.sin(t * 2.1)) * (.65 + .35 * Math.sin(t * 1.1 + 1)) : 1;
        const sm = (x) => x * x * (3 - 2 * x), fk = sm(clamp(E.faceK, 0, 1)), pk = sm(clamp(E.picK, 0, 1)), im = E.im;
        im.off.style.opacity = fk.toFixed(3); im.line.style.opacity = (E.fc[2] * fl * fk).toFixed(3); im.dots.style.opacity = (E.fc[1] * fl * fk).toFixed(3); im.on.style.opacity = (E.fc[0] * fl * fk).toFixed(3);
        E.glow.style.opacity = (fk * clamp((E.fc[0] * .8 + E.fc[1] * .5 + E.fc[2] * .38) * fl, 0, 1)).toFixed(3);
        const zs = "scale(" + E.zf.toFixed(4) + ")", zq = "scale(" + E.zp.toFixed(4) + ")"; im.off.style.transform = im.line.style.transform = im.dots.style.transform = im.on.style.transform = zs; im.pic.style.transform = im.cold.style.transform = zq;
        im.pic.style.opacity = pk.toFixed(3); im.cold.style.opacity = pk.toFixed(3);
        let sy = -5; if(E.scan){ sy = clamp((t - E.scan.t0) / 8.5, 0, 1) * 112 - 5; }
        E.f.style.setProperty("--sy", sy.toFixed(2) + "%");
        const scOn = E.scan && sy > -4 && sy < 106 ? 1 : 0; E.scanEl.style.opacity = (scOn * pk).toFixed(3); E.grid.style.opacity = (E.scan ? clamp((t - E.scan.t0) / 1.5, 0, 1) * .8 * pk : 0).toFixed(3);
        E.gv += (E.gt - E.gv) * ex(.8); const gv = Math.max(0, E.gv), shown = Math.round(gv); E.gnum.textContent = shown + "%"; E.gbar.style.transform = "scaleX(" + clamp(gv / 100, 0, 1).toFixed(3) + ")";
        E.holoK += (E.holoT - E.holoK) * ex(1.6); R.holoK = E.holoK;
    }
    return {init, event, update};
}
