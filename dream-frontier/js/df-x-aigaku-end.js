// ===== AI学園・おわり（2026-12-22）：画面の まんなかに 出す「大きな 1まい」の えんしゅつ =====
//  ・ミライとの おわかれ：ミライの かおの アップ。 目の ひかりが、ゆっくり きえていく（のこり 電力の ゲージ・さいごの ほほえみ・ひかりの つぶ）。
//  ・おまけ（ひみつの 記録）：げんさくの 絵が スキャンされて ホログラムに かわり、「登録番号」の 一覧で 種あかしを する。
//  ぜんぶ 絵の ふわっとした ふえーど・ゆっくりした うごき。 ぱっと ひかる／まっくらに なる 演出は しない（ちらつきは ゆるやか・弱く）。
import {clamp, ease} from "./df-xlib.js";

const IMG = (n) => "img/prop/" + n + ".webp";
const CSS = `
.age{position:fixed;left:50%;top:5vh;width:min(66vw,87vh);aspect-ratio:16/9;transform:translateX(-50%);opacity:0;display:none;pointer-events:none;z-index:4;font-family:inherit;container-type:inline-size}
.age-frame{position:absolute;inset:0;border-radius:1.6vmin;overflow:hidden;background:#070c1a;box-shadow:0 0 0 .25vmin rgba(200,236,255,.6),0 0 5vmin rgba(120,205,255,.42),0 1.6vmin 5vmin rgba(0,0,0,.55);--sy:-5%}
.age-frame>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform-origin:50% 50%;will-change:opacity,transform}
.age-frame>img.f-cold{filter:grayscale(1) sepia(.85) hue-rotate(158deg) saturate(3.4) brightness(.92) contrast(1.22);-webkit-mask-image:linear-gradient(to bottom,#000 0,#000 calc(var(--sy) - 1.5%),transparent calc(var(--sy) + 1.5%));mask-image:linear-gradient(to bottom,#000 0,#000 calc(var(--sy) - 1.5%),transparent calc(var(--sy) + 1.5%))}
.age-glow{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:0;background:radial-gradient(ellipse 25% 18% at 51% 55%,rgba(110,225,255,.6),rgba(110,225,255,0) 72%)}
.age-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 58%,rgba(6,8,26,.5) 128%)}
.age-grid{position:absolute;inset:0;pointer-events:none;opacity:0;background-image:linear-gradient(rgba(130,255,255,.17) 1px,transparent 1px),linear-gradient(90deg,rgba(130,255,255,.17) 1px,transparent 1px),repeating-linear-gradient(to bottom,rgba(0,24,44,.2) 0 1px,transparent 1px 3px);background-size:4.2% 7.5%,4.2% 7.5%,100% 3px;-webkit-mask-image:linear-gradient(to bottom,#000 0,#000 calc(var(--sy) - 1.5%),transparent calc(var(--sy) + 1.5%));mask-image:linear-gradient(to bottom,#000 0,#000 calc(var(--sy) - 1.5%),transparent calc(var(--sy) + 1.5%))}
.age-scan{position:absolute;left:0;right:0;top:var(--sy);height:.5%;min-height:2px;pointer-events:none;opacity:0;background:linear-gradient(90deg,rgba(120,255,255,0),rgba(190,255,255,.95),rgba(120,255,255,0));box-shadow:0 0 1.6vmin .5vmin rgba(110,240,255,.7)}
.age-ret{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.age-ret .rt{opacity:0;transition:opacity 1s;filter:drop-shadow(0 0 3px rgba(0,20,40,.95))}.age-ret .rt.on{opacity:1}
.age-ret .spin{transform-box:fill-box;transform-origin:center;animation:ageSpin 16s linear infinite}
.age-ret .spin2{transform-box:fill-box;transform-origin:center;animation:ageSpin 22s linear infinite reverse}
@keyframes ageSpin{to{transform:rotate(360deg)}}
.age-tag{position:absolute;padding:.5vmin 1.3vmin;border-radius:.8vmin;background:rgba(4,22,40,.8);border:.2vmin solid rgba(120,240,255,.85);color:#eaffff;font-weight:800;font-size:clamp(9px,2.75cqw,20px);letter-spacing:.04em;opacity:0;transform:translateY(6px);transition:opacity .9s,transform .9s;white-space:nowrap;box-shadow:0 0 1.4vmin rgba(100,230,255,.45)}
.age-tag.on{opacity:1;transform:none}.age-tag b{color:#7ff0ff;margin-left:.6em}.age-tag.st b{color:#b4bfcc}
.age-gauge{position:absolute;left:3%;bottom:5%;display:flex;align-items:center;gap:1vmin;padding:.7vmin 1.5vmin;border-radius:99px;background:rgba(6,14,34,.74);border:.2vmin solid rgba(160,230,255,.7);color:#e8fbff;font-weight:800;font-size:clamp(9px,2.6cqw,19px);opacity:0;transition:opacity 1s,color 1.2s,border-color 1.2s}
.age-gauge.on{opacity:1}.age-gauge .g-bar{width:22cqw;height:1.2cqw;min-height:4px;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden}
.age-gauge .g-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#6af0ff,#b8ffe8);transform-origin:0 50%}
.age-gauge.dead{color:#9aa6b6;border-color:rgba(150,160,180,.6)}
.age-board{position:absolute;left:3%;right:3%;bottom:4%;padding:1.1vmin 1.6vmin;border-radius:1.2vmin;background:rgba(4,16,32,.84);border:.2vmin solid rgba(120,240,255,.8);font-size:clamp(9px,2.55cqw,19px);color:#e8fbff;opacity:0;transition:opacity 1s}
.age-board.on{opacity:1}
.age-board.mini{left:20%;right:20%;bottom:3%}.age-board.mini .bh,.age-board.mini .br:not(.b4){display:none}
.age-board .bh{color:#7ab8c8;font-weight:700;letter-spacing:.06em;padding-bottom:.25em;border-bottom:1px solid rgba(120,240,255,.35);margin-bottom:.2em}
.age-board .br{display:grid;grid-template-columns:3.4em 7.6em 5.6em 1fr;gap:.8em;align-items:center;padding:.16em 0;opacity:0;transform:translateX(-8px);transition:opacity .9s,transform .9s}
.age-board .br.on{opacity:1;transform:none}.age-board .br i{font-style:normal;color:#7ab8c8}.age-board .br b{font-weight:900}.age-board .br u{text-decoration:none;color:#7affc8}.age-board .br u.dead{color:#9aa6b6}
.age-board .br span.q{color:#ff9aa8;animation:agePulse 2.8s ease-in-out infinite}
@keyframes agePulse{0%,100%{opacity:.5}50%{opacity:1}}
.age-parts{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.age-parts i{position:absolute;width:.55vmin;height:.55vmin;min-width:4px;min-height:4px;border-radius:50%;background:radial-gradient(circle,#fff 0,#c8f2ff 40%,rgba(120,210,255,0) 72%);box-shadow:0 0 1.2vmin .3vmin rgba(150,225,255,.75);opacity:0;animation:ageRise var(--du,4.6s) ease-out var(--de,0s) forwards}
@keyframes ageRise{0%{opacity:0;transform:translate(0,0) scale(.6)}18%{opacity:.95}100%{opacity:0;transform:translate(var(--dx,0),-34vmin) scale(1.2)}}
.age-sim .f-cold{animation:ageShim 3.4s ease-in-out}
@keyframes ageShim{0%,100%{transform:translateX(0)}18%{transform:translateX(-.5%)}38%{transform:translateX(.4%)}58%{transform:translateX(-.3%)}78%{transform:translateX(.2%)}}
`;
// かおの ひょうじょう：[on, dots, line]＝めの そうの ふとうめいど、rate＝かわる はやさ、flick＝ゆるい ゆらぎ
const FACE = {
    on: [1, 0, 0, 3.0, 0], dots: [0, 1, 0, 1.8, 0], line: [0, 0, 1, 1.6, .16], linedim: [0, 0, .42, .9, .2], off: [0, 0, 0, 1.0, 0],
    last1: [.4, 0, 0, 2.2, .12], last2: [.5, 0, 0, 2.2, .12], last3: [.36, 0, 0, 2.2, .18], last4: [.66, 0, 0, 2.0, 0], out: [0, 0, 0, .55, .1]
};
const HTML = `<div class="age-frame">
<img class="f-off" src="${IMG("agm_off")}" alt=""><img class="f-line" src="${IMG("agm_line")}" alt=""><img class="f-dots" src="${IMG("agm_dots")}" alt=""><img class="f-on" src="${IMG("agm_on")}" alt="">
<img class="f-pic" src="${IMG("ag_04")}" alt=""><img class="f-cold" src="${IMG("ag_04")}" alt=""><img class="f-mem" src="${IMG("ag_s19")}" alt=""><img class="f-mir" src="${IMG("ag_s20")}" alt="">
<div class="age-glow"></div><div class="age-grid"></div><div class="age-scan"></div>
<svg class="age-ret" viewBox="0 0 960 540" preserveAspectRatio="none">
 <g class="rt r-hero" transform="translate(310 168)"><line x1="-46" y1="-50" x2="-98" y2="-100" stroke="#eaffff" stroke-opacity=".8" stroke-width="2"/><g class="spin"><circle r="70" fill="none" stroke="#eaffff" stroke-width="3.5" stroke-dasharray="26 14"/></g><g class="spin2"><circle r="54" fill="none" stroke="#7ff0ff" stroke-width="2" stroke-dasharray="6 9"/></g><path d="M-80 -56v-24h24M80 -56v-24h-24M-80 56v24h24M80 56v24h-24" fill="none" stroke="#ffffff" stroke-width="3.5"/></g>
 <g class="rt r-sapo" transform="translate(722 165)"><line x1="10" y1="-68" x2="18" y2="-104" stroke="#eaffff" stroke-opacity=".8" stroke-width="2"/><g class="spin"><circle r="70" fill="none" stroke="#eaffff" stroke-width="3.5" stroke-dasharray="26 14"/></g><g class="spin2"><circle r="54" fill="none" stroke="#7ff0ff" stroke-width="2" stroke-dasharray="6 9"/></g><path d="M-80 -56v-24h24M80 -56v-24h-24M-80 56v24h24M80 56v24h-24" fill="none" stroke="#ffffff" stroke-width="3.5"/></g>
 <g class="rt r-mirai" transform="translate(510 215)"><line x1="0" y1="84" x2="-6" y2="122" stroke="#dfe6ee" stroke-opacity=".8" stroke-width="2"/><g class="spin"><circle r="84" fill="none" stroke="#dfe6ee" stroke-width="3.5" stroke-dasharray="26 14"/></g><g class="spin2"><circle r="66" fill="none" stroke="#a8b4c2" stroke-width="2" stroke-dasharray="6 9"/></g><path d="M-96 -66v-24h24M96 -66v-24h-24M-96 66v24h24M96 66v24h-24" fill="none" stroke="#f2f6fa" stroke-width="3.5"/></g>
</svg>
<div class="age-tag t-hero" style="left:3%;top:6%">主人公<b>AIロボット</b></div>
<div class="age-tag t-sapo" style="right:3%;top:5%">サポリン<b>AIロボット</b></div>
<div class="age-tag t-mirai st" style="left:34%;top:62%">ミライ<b>AIロボット（停止中）</b></div>
<div class="age-gauge"><span>ミライ</span><span class="g-lab">稼働率</span><div class="g-bar"><i></i></div><span class="g-num">100%</span></div>
<div class="age-board"><div class="bh">ひみつの 記録　登録番号 ／ 名前 ／ 状態 ／ 停止予定</div>
 <div class="br b1"><i>0001</i><b>主人公</b><u>稼働中</u><span class="q">？？？</span></div>
 <div class="br b2"><i>0002</i><b>サポリン</b><u>稼働中</u><span class="q">？？？</span></div>
 <div class="br b3"><i>0003</i><b>ミライ</b><u class="dead">停止</u><span>2036年10月</span></div>
 <div class="br b4"><i>0004</i><b>あなた</b><u>稼働中</u><span class="q">？？？</span></div></div>
<div class="age-parts"></div><div class="age-vig"></div></div>`;
const $ = (E, c) => E.w.querySelector(c);

export function endInit(R, rootEl){
    if(!document.getElementById("ageCss")){ const st = document.createElement("style"); st.id = "ageCss"; st.textContent = CSS; document.head.appendChild(st); }
    const w = document.createElement("div"); w.className = "age"; w.innerHTML = HTML; rootEl.appendChild(w);
    const E = R.E = {w, a: 0, aT: 0, mode: "", faceK: 0, picK: 0, fc: [1, 0, 0], ft: [1, 0, 0], fr: 3, flick: 0, gv: 100, gt: 100, zf: 1, zfT: 1, zp: 1, zpT: 1, holoK: 0, holoT: 0, scan: null, sim: null, dead: false};
    E.f = $(E, ".age-frame"); E.im = {off: $(E, ".f-off"), line: $(E, ".f-line"), dots: $(E, ".f-dots"), on: $(E, ".f-on"), pic: $(E, ".f-pic"), cold: $(E, ".f-cold"), mem: $(E, ".f-mem"), mir: $(E, ".f-mir")}; E.mem = 0; E.memK = 0; E.mir = 0; E.mirK = 0;
    E.glow = $(E, ".age-glow"); E.grid = $(E, ".age-grid"); E.scanEl = $(E, ".age-scan"); E.gauge = $(E, ".age-gauge"); E.gnum = $(E, ".g-num"); E.glab = $(E, ".g-lab"); E.gbar = $(E, ".g-bar i"); E.board = $(E, ".age-board"); E.parts = $(E, ".age-parts");
    R.holoK = 0;
    return E;
}
export function endClear(){ const s = document.getElementById("ageCss"); if(s && s.parentNode) s.parentNode.removeChild(s); }
const tagOf = (E, n) => $(E, ".t-" + n), retOf = (E, n) => $(E, ".r-" + n), rowOf = (E, n) => $(E, ".b" + n);
export function endEvent(R, kind, arg){
    const E = R.E; if(!E) return;
    switch(kind){
        case "ov":
            if(arg === "mirai"){ E.mode = "mirai"; E.aT = 1; E.faceK = 1; E.picK = 0; E.zfT = 1.07; E.gauge.classList.add("on"); }
            else if(arg === "reveal"){ E.mode = "reveal"; E.aT = 1; E.zp = 1.22; E.zpT = 1; E.gauge.classList.remove("on"); }   // ミライの アップから、ゆっくり ひいて 3人の 絵へ
            else{ E.mode = "off"; E.aT = 0; }
            break;
        case "memory": E.mem = 1; break;   // ミライの あかりが きえた あと、夕日の へやの 絵を ふんわり
        case "mirror": E.mir = 1; for(const e of E.w.querySelectorAll(".age-tag.on, .age-ret .rt.on, .age-board.on")) e.classList.remove("on"); break;   // さいごに 鏡の 絵（しるしと 表は ゆっくり きえる）
        case "face": { const f = FACE[arg]; if(f){ E.ft = [f[0], f[1], f[2]]; E.fr = f[3]; E.flick = f[4]; } break; }
        case "gauge": E.gt = +arg; break;
        case "holo": E.holoT = +arg; break;
        case "rise": { const n = arg || 18; for(let i = 0; i < n; i++){ const p = document.createElement("i"); p.style.cssText = "left:" + (40 + Math.random() * 24).toFixed(1) + "%;top:" + (46 + Math.random() * 14).toFixed(1) + "%;--dx:" + ((Math.random() - .5) * 14).toFixed(1) + "vmin;--du:" + (3.6 + Math.random() * 2.4).toFixed(1) + "s;--de:" + (Math.random() * 1.6).toFixed(2) + "s"; E.parts.appendChild(p); } break; }
        case "scan": E.scan = {t0: R.t}; break;
        case "ret": { const e = retOf(E, arg); if(e) e.classList.add("on"); break; }
        case "tag": { const e = tagOf(E, arg); if(e) e.classList.add("on"); break; }
        case "sim": E.sim = {t0: R.t}; E.f.classList.add("age-sim"); break;
        case "board": { const m = tagOf(E, "mirai"); if(m) m.classList.remove("on"); } if(E.mir) E.board.classList.add("mini"); E.board.classList.add("on"); for(const n of String(arg).split(",")){ const e = rowOf(E, n); if(e) e.classList.add("on"); } break;
        default: break;
    }
}
export function endUpdate(R, dt){
    const E = R.E; if(!E) return; const t = R.t, ex = (rate) => 1 - Math.exp(-dt * rate);
    { const st = dt * .5; E.a += clamp(E.aT - E.a, -st, st); }   // 2びょうで ふんわり（一定の はやさで ふやす → 下で なめらかな カーブに）
    const w = E.w; if(E.a <= .002){ if(w.style.display !== "none") w.style.display = "none"; } else { if(w.style.display !== "block") w.style.display = "block"; const ea = E.a * E.a * (3 - 2 * E.a); w.style.opacity = ea.toFixed(3); w.style.transform = "translateX(-50%) translateY(" + ((1 - ea) * 1.2).toFixed(2) + "vh)"; }
    // 絵の きりかえ（ミライの アップ → げんさくの 絵：ゆっくり ひいていく）
    E.faceK += clamp((E.mode === "mirai" ? 1 : 0) - E.faceK, -dt * .34, dt * .34); E.picK += clamp((E.mode === "reveal" ? 1 : 0) - E.picK, -dt * .3, dt * .3); E.zf += (E.zfT - E.zf) * ex(.05); E.zp += (E.zpT - E.zp) * ex(.45);   // ミライの アップ → 3人の 絵：3びょう かけて ゆっくり ひきながら きりかえる
    // かおの めの ひかり
    for(let i = 0; i < 3; i++) E.fc[i] += (E.ft[i] - E.fc[i]) * ex(E.fr);
    const fl = E.flick ? 1 - E.flick * (.5 + .5 * Math.sin(t * 4.1)) * (.65 + .35 * Math.sin(t * 1.9 + 1)) : 1;
    const sm = (x) => x * x * (3 - 2 * x), fk = sm(clamp(E.faceK, 0, 1)), pk = sm(clamp(E.picK, 0, 1)), im = E.im;
    im.off.style.opacity = fk.toFixed(3); im.line.style.opacity = (E.fc[2] * fl * fk).toFixed(3); im.dots.style.opacity = (E.fc[1] * fl * fk).toFixed(3); im.on.style.opacity = (E.fc[0] * fl * fk).toFixed(3);
    E.glow.style.opacity = (fk * clamp((E.fc[0] * .8 + E.fc[1] * .5 + E.fc[2] * .38) * fl, 0, 1)).toFixed(3);
    const zs = "scale(" + E.zf.toFixed(4) + ")", zq = "scale(" + E.zp.toFixed(4) + ")"; im.off.style.transform = im.line.style.transform = im.dots.style.transform = im.on.style.transform = zs; im.pic.style.transform = im.cold.style.transform = zq;
    im.pic.style.opacity = pk.toFixed(3); im.cold.style.opacity = pk.toFixed(3);
    E.memK += clamp((E.mem && E.mode === "mirai" ? 1 : 0) - E.memK, -dt * .4, dt * .4); E.mirK += clamp((E.mir && E.mode === "reveal" ? 1 : 0) - E.mirK, -dt * .35, dt * .35);
    const mk = sm(clamp(E.memK, 0, 1)), rk = sm(clamp(E.mirK, 0, 1)); im.mem.style.opacity = mk.toFixed(3); im.mir.style.opacity = rk.toFixed(3);
    im.mem.style.transform = "scale(" + (1 + .05 * mk).toFixed(4) + ")"; im.mir.style.transform = "scale(" + (1 + .04 * rk).toFixed(4) + ")";
    if(mk > 0) E.glow.style.opacity = (parseFloat(E.glow.style.opacity || 0) * (1 - mk)).toFixed(3);
    // スキャン（うえから したへ）／ホログラムの もよう
    let sy = -5; if(E.scan){ sy = clamp((t - E.scan.t0) / 8.5, 0, 1) * 112 - 5; }
    E.f.style.setProperty("--sy", sy.toFixed(2) + "%");
    const scOn = E.scan && sy > -4 && sy < 106 ? 1 : 0; E.scanEl.style.opacity = (scOn * pk * (1 - rk)).toFixed(3); E.grid.style.opacity = (E.scan ? clamp((t - E.scan.t0) / 1.5, 0, 1) * .85 * pk * (1 - rk) : 0).toFixed(3);
    if(E.sim && t - E.sim.t0 > 4){ E.f.classList.remove("age-sim"); E.sim = null; }
    // ミライの のこり 電力
    E.gv += (E.gt - E.gv) * ex(.8); const gv = Math.max(0, E.gv), shown = Math.round(gv); E.gnum.textContent = shown + "%"; E.gbar.style.transform = "scaleX(" + clamp(gv / 100, 0, 1).toFixed(3) + ")";
    const dead = E.gt <= 0 && gv < .6; if(dead !== E.dead){ E.dead = dead; E.gauge.classList.toggle("dead", dead); E.glab.textContent = dead ? "停止" : "稼働率"; if(dead) E.gnum.textContent = "0%"; }
    // 3D へ わたす（ホログラムの ことばの ところで、へやの ひかりが ゆるく ゆらぐ）
    E.holoK += (E.holoT - E.holoK) * ex(1.6); R.holoK = E.holoK;
}
