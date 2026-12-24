// ===== コスモクルーズの「きゃくしつ」と「だいがめん」の えんしゅつ（2026-12-16）=====
//  ・くらい きゃくしつ（てんじょうの ランプ・よこの ひかる すじ・うしろむきの おきゃくさんの シルエット・ポンコ／ドスコの ちいさな モニター）の わくの なかに、おおきな がめんが ある。
//  ・のりこむ まえ：かくのうこ（ロボの さぎょういん・とまっている ふね・ひかる ライト）の がめん → ハッチが しまる → カウントダウン → だいはっしん → ワープ。
//  ・シーンの あいだ：ワープの すじ（むらさき→しろ）。 おわり：うちゅうこうへ ちゃくりく → ロボたちが てを ふって おむかえ。
//  ぜんぶ この ゲームの オリジナル（かんたんな かたちの くみあわせ）。 むし・じつざいの ひと／ばしょ／さくひんの なまえ・え・おとは つかわない。
import {clamp, lerp, ease} from "./df-xlib.js";
const sn = Math.sin, cs = Math.cos, PI = Math.PI, TAU = Math.PI * 2;

// ---------- きゃくしつの わく（DOM）----------
const CSS_ID = "dfCabCss";
const CSS = [
    ".dfcab{position:absolute;inset:0;pointer-events:none;z-index:2;--dk:#04060d;--rim:rgba(130,160,255,.5);will-change:transform}",
    ".dfcab.off{display:none}",
    ".dfcab .win{position:absolute;left:3vw;right:3vw;top:7.5vh;bottom:18vh;border-radius:12px;border:3px solid #2b3a78;box-shadow:0 0 0 130vmax var(--dk),inset 0 0 46px rgba(80,120,255,.32),0 0 26px rgba(90,140,255,.38);transition:box-shadow .9s}",
    ".dfcab .ceil{position:absolute;left:0;right:0;top:0;height:7vh;background:linear-gradient(#0a0f22,#04060d);border-bottom:2px solid #1c2652}",
    ".dfcab .ceil i{position:absolute;top:1.1vh;width:2.6vw;height:1.2vh;border-radius:6px;background:#9ad8ff;box-shadow:0 0 10px #6ac8ff,0 0 24px #3a8aff;animation:dfCabBlink 3.2s ease-in-out infinite}",
    ".dfcab .ceil i:nth-child(2n){background:#ffc86a;box-shadow:0 0 10px #ffb040,0 0 24px #ff8a20;animation-delay:-1.1s}",
    ".dfcab .ceil b{position:absolute;left:50%;top:0;width:13vw;height:3.4vh;margin-left:-6.5vw;background:linear-gradient(#202a52,#121830);clip-path:polygon(0 0,100% 0,88% 100%,12% 100%);border-bottom:2px solid #3a4a8a}",
    ".dfcab .ceil b:after{content:'';position:absolute;left:30%;right:30%;bottom:2px;height:3px;background:#cfeaff;box-shadow:0 0 12px #8ac8ff}",
    "@keyframes dfCabBlink{0%,100%{opacity:.55}50%{opacity:1}}",
    ".dfcab .sd{position:absolute;top:7vh;bottom:0;width:3vw;background:linear-gradient(90deg,#070a18,#0e1430)}.dfcab .sd.l{left:0}.dfcab .sd.r{right:0;transform:scaleX(-1)}",
    ".dfcab .sd:before{content:'';position:absolute;left:.7vw;top:4vh;bottom:26vh;width:.35vw;background:repeating-linear-gradient(#cfeaff 0 3vh,transparent 3vh 4.4vh);box-shadow:0 0 8px #8ac8ff;border-radius:3px;opacity:.85}",
    ".dfcab .bot{position:absolute;left:0;right:0;bottom:0;height:18vh;background:linear-gradient(0deg,#03050b 0,#04060d 62%,rgba(4,6,13,0) 100%)}",
    ".dfcab svg.sil{position:absolute;left:0;bottom:0;width:100%;height:25vh}",
    ".dfcab svg.sil .p{fill:var(--sil,#05070f);stroke:var(--rim);stroke-width:2.2}",
    ".dfcab svg.sil .p2{opacity:.72}",
    ".dfcab svg.sil g.sw{animation:dfCabSw 5s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}",
    ".dfcab svg.sil g.sw2{animation-delay:-2s;animation-duration:6.5s}",
    "@keyframes dfCabSw{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.6deg)}}",
    ".dfcab.lit{--dk:#1d2447;--sil:#2a335e;--rim:rgba(190,210,255,.5)}",
    ".dfcab.lit .win{box-shadow:0 0 0 130vmax var(--dk),inset 0 0 46px rgba(255,255,255,.18),0 0 26px rgba(255,230,160,.4)}",
    ".dfcab .mon{position:absolute;bottom:8vh;width:12vmin;height:10.5vmin;border:2px solid #34447f;border-radius:9px;background:radial-gradient(#142050,#070b1c);overflow:hidden;box-shadow:0 0 10px rgba(80,120,255,.3);transition:border-color .2s,box-shadow .2s}",
    ".dfcab .mon.po{left:4.2vw}.dfcab .mon.do{right:4.2vw}",
    ".dfcab .mon.say{border-color:#ffe27a;box-shadow:0 0 18px #ffd24a,0 0 40px rgba(255,210,90,.6)}",
    ".dfcab .mon .f{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);transition:transform .15s}",
    ".dfcab .mon.say .f{animation:dfCabTalk .34s ease-in-out infinite}",
    "@keyframes dfCabTalk{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-56%) scale(1.07)}}",
    ".dfcab .mon.po .f{width:6.4vmin;height:6.4vmin;border-radius:50%;background:#8ee8d0;box-shadow:inset -3px -4px 0 rgba(0,0,0,.12)}",
    ".dfcab .mon.po .f:before,.dfcab .mon.po .f:after{content:'';position:absolute;top:38%;width:1.1vmin;height:1.5vmin;border-radius:50%;background:#1a2a3a}.dfcab .mon.po .f:before{left:26%}.dfcab .mon.po .f:after{right:26%}",
    ".dfcab .mon.po .a{position:absolute;left:50%;top:-1.8vmin;width:2px;height:1.9vmin;background:#c8a040;margin-left:-1px}.dfcab .mon.po .a:after{content:'';position:absolute;left:-.5vmin;top:-.9vmin;width:1.2vmin;height:1.2vmin;border-radius:50%;background:#ffd24a;box-shadow:0 0 6px #ffd24a}",
    ".dfcab .mon.do .f{width:6.8vmin;height:5.6vmin;border-radius:7px;background:#f08a3a;box-shadow:inset -3px -4px 0 rgba(0,0,0,.14)}",
    ".dfcab .mon.do .f:before{content:'';position:absolute;left:12%;right:12%;top:26%;height:26%;border-radius:4px;background:#10182a}",
    ".dfcab .mon.do .f:after{content:'';position:absolute;left:26%;top:33%;width:1vmin;height:1vmin;border-radius:50%;background:#ff7a3a;box-shadow:2.6vmin 0 #ff7a3a}",
    ".dfcab .mon .n{position:absolute;left:0;right:0;bottom:.2vmin;text-align:center;font:800 1.5vmin sans-serif;color:#9ab4ff;letter-spacing:.1em}",
    ".dfpre,.dfwarp{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}",
    ".dfwarp{opacity:0}",
    ".dfskip{position:fixed;right:12px;bottom:calc(18vh + 8px);pointer-events:auto;cursor:pointer;z-index:9;padding:5px 14px;border-radius:14px;border:2px solid #fff;background:rgba(32,24,80,.82);color:#fff;font-weight:800;font-size:clamp(12px,2.6vw,16px)}",
    ".dfcabbtn{position:fixed;right:12px;top:94px;pointer-events:auto;cursor:pointer;z-index:9;padding:3px 10px;border-radius:12px;border:2px solid rgba(255,255,255,.7);background:rgba(10,14,40,.62);color:#fff;font-weight:800;font-size:clamp(10px,2.3vw,13px)}",
    "@media (max-height:340px){.dfcabbtn{top:60px}}"
].join("");
export function ensureCabCss(){ if(document.getElementById(CSS_ID)) return; const s = document.createElement("style"); s.id = CSS_ID; s.textContent = CSS; document.head.appendChild(s); }

// うしろむきの おきゃくさんの シルエット（ひとの あたま・かた・ぼうし・みみの ついた フード・おさげ）
function silhouettes(){
    const P = (cx, by, k, kind, back) => {
        const h = 24 * k, w = 58 * k, hy = by - 60 * k - h; let s = "<g class='" + (back ? "p2 " : "") + (kind % 2 ? "sw" : "sw sw2") + "'>";
        s += "<path class='p' d='M" + (cx - w * 1.25) + "," + (by + 4) + " C" + (cx - w * 1.2) + "," + (by - 44 * k) + " " + (cx - w * .7) + "," + (by - 58 * k) + " " + cx + "," + (by - 58 * k) + " C" + (cx + w * .7) + "," + (by - 58 * k) + " " + (cx + w * 1.2) + "," + (by - 44 * k) + " " + (cx + w * 1.25) + "," + (by + 4) + " Z'/>";
        s += "<ellipse class='p' cx='" + cx + "' cy='" + (hy + h) + "' rx='" + h + "' ry='" + (h * 1.12) + "'/>";
        if(kind === 1) s += "<path class='p' d='M" + (cx - h * 1.5) + "," + (hy + h * .45) + " L" + (cx + h * 1.5) + "," + (hy + h * .45) + " L" + (cx + h * .8) + "," + (hy - h * .95) + " L" + (cx - h * .8) + "," + (hy - h * .95) + " Z'/>";   // ぼうし
        if(kind === 2){ s += "<path class='p' d='M" + (cx - h * .95) + "," + (hy + h * .2) + " L" + (cx - h * 1.1) + "," + (hy - h * 1.1) + " L" + (cx - h * .1) + "," + (hy - h * .3) + " Z'/><path class='p' d='M" + (cx + h * .95) + "," + (hy + h * .2) + " L" + (cx + h * 1.1) + "," + (hy - h * 1.1) + " L" + (cx + h * .1) + "," + (hy - h * .3) + " Z'/>"; }   // ねこみみ フード
        if(kind === 3) s += "<ellipse class='p' cx='" + (cx - h * 1.18) + "' cy='" + (hy + h * 1.5) + "' rx='" + (h * .3) + "' ry='" + (h * .75) + "'/><ellipse class='p' cx='" + (cx + h * 1.18) + "' cy='" + (hy + h * 1.5) + "' rx='" + (h * .3) + "' ry='" + (h * .75) + "'/>";   // おさげ
        return s + "</g>";
    };
    let s = "<svg class='sil' viewBox='0 0 1000 210' preserveAspectRatio='xMidYMax slice' xmlns='http://www.w3.org/2000/svg'>";
    [[150, 1.0, 0], [330, .85, 3], [500, .95, 1], [690, .8, 2], [860, 1.0, 0]].forEach((q) => { s += P(q[0], 215, q[1] * .92, q[2], true); });
    [[60, 1.0, 1], [240, 1.15, 0], [420, 1.0, 3], [600, 1.2, 2], [770, 1.05, 1], [940, 1.1, 0]].forEach((q, i) => { s += P(q[0], 222, q[1] * 1.0, q[2], false); void i; });
    return s + "</svg>";
}
export function cabinBuild(parent, on){
    ensureCabCss();
    const d = document.createElement("div"); d.className = "dfcab" + (on ? "" : " off");
    d.innerHTML = "<div class='win'></div><div class='ceil'><i style='left:8vw'></i><i style='left:19vw'></i><i style='left:31vw'></i><b></b><i style='left:62vw'></i><i style='left:74vw'></i><i style='left:86vw'></i></div><div class='sd l'></div><div class='sd r'></div><div class='bot'></div>" + silhouettes() +
        "<div class='mon po'><div class='f'><div class='a'></div></div><div class='n'>PONKO</div></div><div class='mon do'><div class='f'></div><div class='n'>DOSUKO</div></div>";
    parent.appendChild(d);
    return {el: d, sx: 0, sy: 0, amp: 0, po: d.querySelector(".mon.po"), dok: d.querySelector(".mon.do"), say: ""};
}
export function cabinShake(C, a){ if(C) C.amp = Math.max(C.amp || 0, a); }
export function cabinTick(C, t, dt, who){
    if(!C) return; C.amp = Math.max(0, (C.amp || 0) - dt * 1.7);
    const a = C.amp, x = a * 7 * sn(t * 47) + a * 3 * sn(t * 71), y = a * 6 * sn(t * 53 + 1) + a * 2.5 * sn(t * 89), r = a * .5 * sn(t * 39 + 2);
    C.el.style.transform = a > .01 ? "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + r.toFixed(2) + "deg)" : "";
    if(C.say !== who){ C.say = who; C.po.classList.toggle("say", who === "po"); C.dok.classList.toggle("say", who === "do"); }
}
export function cabinLit(C, on){ if(C) C.el.classList.toggle("lit", !!on); }
export function cabinShow(C, on){ if(C) C.el.classList.toggle("off", !on); }

// ---------- かくのうこ／うちゅうこうの がめん（canvas 2D）----------
//  s：{t, door(0〜1)＝まえの とびらが ひらく, scroll＝まえに すすんだ きょり, speed(0〜1), red(0〜1)＝けいほうの あかい ひかり, wave(0〜1)＝ロボが てを ふる, k＝ちゃくりくの しんこう(0〜1)}
const WORK = [[-1.7, 5.2, "#ffb04a", 0], [1.5, 6.4, "#4ad8ff", 1], [-.6, 8.4, "#ff7ab8", 2], [.7, 4.3, "#9aff6a", 3], [-2.0, 9.6, "#c8a0ff", 4], [2.0, 10.4, "#ffd24a", 5], [0, 12.2, "#7affd8", 6]];
const SHIPC = [["#d8ecff", "#ff6a5a"], ["#ffe2b0", "#4a8aff"], ["#c8f4de", "#ff9a3a"]];
export function drawHangar(c, W, H, s){
    const vx = W / 2, vy = H * .46, F = H * .98, P = (X, Y, Z) => [vx + X / Z * F, vy - Y / Z * F], t = s.t || 0, zf = 17, XW = 3.6, YC = 2.3, YF = -1.6;
    const poly = (pts, fill) => { c.beginPath(); pts.forEach((q, i) => { if(i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = fill; c.fill(); };
    c.fillStyle = "#070d20"; c.fillRect(0, 0, W, H);
    // おくの かべ と とびら
    poly([P(-XW, YF, zf), P(XW, YF, zf), P(XW, YC, zf), P(-XW, YC, zf)], "#18264e");
    const dw = 1.9, open = ease(s.door || 0), gap = dw * open;
    if(open > .001){   // とびらの むこう：うちゅう
        const a = P(-gap, YF, zf), b = P(gap, 1.9, zf); const g = c.createLinearGradient(0, b[1], 0, a[1]); g.addColorStop(0, "#1a1050"); g.addColorStop(1, "#7a5ad0");
        c.fillStyle = g; c.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]);
        c.save(); c.beginPath(); c.rect(a[0], b[1], b[0] - a[0], a[1] - b[1]); c.clip();
        for(let i = 0; i < 40; i++){ const x = a[0] + ((i * 37.7) % 100) / 100 * (b[0] - a[0]), y = b[1] + ((i * 61.3) % 100) / 100 * (a[1] - b[1]); c.fillStyle = "rgba(255,255,255," + (.4 + .4 * sn(t * 3 + i)) + ")"; c.fillRect(x, y, 1.6, 1.6); }
        const pc = P(.8, .4, zf), pr = F / zf * .9; const pg = c.createRadialGradient(pc[0] - pr * .3, pc[1] - pr * .3, pr * .1, pc[0], pc[1], pr); pg.addColorStop(0, "#ffe8c0"); pg.addColorStop(1, "#c05a9a"); c.fillStyle = pg; c.beginPath(); c.arc(pc[0], pc[1], pr, 0, TAU); c.fill();
        c.restore();
        c.fillStyle = "rgba(200,220,255," + .25 * open + ")"; c.fillRect(a[0] - 6, b[1], b[0] - a[0] + 12, a[1] - b[1]);
    }
    for(const sd of [-1, 1]){   // とびらの はんぶん（きいろ×くろの ふち）
        const x0 = sd * dw, x1 = sd * gap, p0 = P(Math.min(x0, x1), YF, zf), p1 = P(Math.max(x0, x1), 1.9, zf);
        if(open < .995){ c.fillStyle = "#3a4668"; c.fillRect(p0[0], p1[1], p1[0] - p0[0], p0[1] - p1[1]); const e = sd > 0 ? P(x1, 0, zf)[0] - 5 : P(x1, 0, zf)[0]; c.fillStyle = "#e8c030"; c.fillRect(e, p1[1], 5, p0[1] - p1[1]); for(let y = p1[1]; y < p0[1]; y += 14){ c.fillStyle = "#1a1a22"; c.fillRect(e, y, 5, 7); } }
    }
    // かべ（ひだり・みぎ）
    for(const sd of [-1, 1]){
        const w = c.createLinearGradient(vx + sd * W * .5, 0, vx, 0); w.addColorStop(0, "#0b1230"); w.addColorStop(1, "#22346a");
        poly([P(sd * XW, YF, .8), P(sd * XW, YC, .8), P(sd * XW, YC, zf), P(sd * XW, YF, zf)], w);
        for(let k = 0; k < 14; k++){ const z = .8 + (((k * 1.35 - (s.scroll || 0)) % 18.9) + 18.9) % 18.9; if(z > zf) continue; const a = P(sd * XW, YF, z), b = P(sd * XW, YC, z); c.strokeStyle = "rgba(90,120,220,.35)"; c.lineWidth = Math.max(1, 7 / z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
        for(const [y, col] of [[1.55, "rgba(120,220,255,.9)"], [-.2, "rgba(255,180,90,.75)"]]){ const a = P(sd * XW, y, .8), b = P(sd * XW, y, zf); c.strokeStyle = col; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 10; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.shadowBlur = 0; }
    }
    // てんじょう（ライトの おび）
    poly([P(-XW, YC, .8), P(XW, YC, .8), P(XW, YC, zf), P(-XW, YC, zf)], "#0a1128");
    for(let k = 0; k < 12; k++){
        const z = .9 + (((k * 1.6 - (s.scroll || 0)) % 19.2) + 19.2) % 19.2; if(z > zf) continue; const a = P(-1.5, YC, z), b = P(1.5, YC, z), d = P(1.5, YC, z + .55), e = P(-1.5, YC, z + .55), al = clamp(1.2 - z / zf, .15, 1);
        c.shadowColor = "#bfe6ff"; c.shadowBlur = 16; poly([a, b, d, e], "rgba(225,245,255," + al + ")"); c.shadowBlur = 0;
    }
    // ゆか
    const fg = c.createLinearGradient(0, vy, 0, H); fg.addColorStop(0, "#0e1636"); fg.addColorStop(1, "#202c5a");
    poly([P(-XW, YF, .8), P(XW, YF, .8), P(XW, YF, zf), P(-XW, YF, zf)], fg);
    c.lineWidth = 2;
    for(const [X, col] of [[-1.2, "#e8c030"], [1.2, "#e8c030"], [0, "rgba(120,220,255,.6)"]]){ c.strokeStyle = col; c.setLineDash(X === 0 ? [10, 12] : []); const a = P(X, YF, .8), b = P(X, YF, zf); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } c.setLineDash([]);
    for(let k = 0; k < 16; k++){ const z = .8 + (((k * 1.2 - (s.scroll || 0)) % 19.2) + 19.2) % 19.2; if(z > zf) continue; const a = P(-XW, YF, z), b = P(XW, YF, z); c.strokeStyle = "rgba(90,120,210,.28)"; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    // とまっている ふね（よこから）／ロボの さぎょういん
    const items = [];
    for(let j = 0; j < 3; j++) for(const sd of [-1, 1]){ const z = (((4.6 + j * 4.4 - (s.scroll || 0)) % 13.2) + 13.2) % 13.2 + 5.2; items.push({z, sh: 1, sd, j}); }
    for(const w of WORK){ const z = (((w[1] - (s.scroll || 0)) % 13.2) + 13.2) % 13.2 + 4.2; items.push({z, w}); }
    items.sort((a, b) => b.z - a.z);
    for(const it of items){
        if(it.sh){ const X = it.sd * 2.7, [p, q] = SHIPC[(it.j + (it.sd > 0 ? 1 : 0)) % 3], m = P(X, YF + .5, it.z), u = F / it.z * .6;
            c.fillStyle = p; c.beginPath(); c.ellipse(m[0], m[1], u * .95, u * .38, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(m[0], m[1] + u * .12, u * .95, u * .2, 0, 0, PI); c.fill();
            c.fillStyle = q; c.beginPath(); c.moveTo(m[0] - u * .75, m[1] - u * .05); c.lineTo(m[0] - u * 1.1, m[1] - u * .62); c.lineTo(m[0] - u * .4, m[1] - u * .25); c.closePath(); c.fill();
            c.fillStyle = "#79d8ff"; c.beginPath(); c.ellipse(m[0] + u * .45 * -it.sd, m[1] - u * .1, u * .26, u * .15, 0, 0, TAU); c.fill();
            const ll = .5 + .5 * sn(t * 2 + it.j); c.fillStyle = "rgba(255,255,255," + (.4 + .5 * ll) + ")"; c.beginPath(); c.arc(m[0] + u * .9 * it.sd, m[1], u * .05, 0, TAU); c.fill(); continue; }
        const [X0, , col, id] = it.w, X = X0 + .35 * sn(t * .5 + id * 2), g = P(X, YF, it.z), u = F / it.z, bw = u * .34, bh = u * .5, wv = (s.wave || 0) * sn(t * 7 + id);
        c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(g[0], g[1] + 1, bw * 1.1, u * .06, 0, 0, TAU); c.fill();
        c.fillStyle = "#cfd8f0"; c.beginPath(); c.arc(g[0] - bw * .55, g[1] - u * .06, u * .07, 0, TAU); c.arc(g[0] + bw * .55, g[1] - u * .06, u * .07, 0, TAU); c.fill();
        c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(g[0] - bw, g[1] - u * .06 - bh, bw * 2, bh, bw * .45) : c.rect(g[0] - bw, g[1] - u * .06 - bh, bw * 2, bh); c.fill();
        c.fillStyle = "#f4f8ff"; c.beginPath(); c.arc(g[0], g[1] - u * .06 - bh, bw * .78, PI, 0); c.fill();
        c.fillStyle = "#10182a"; c.beginPath(); c.arc(g[0] - bw * .28, g[1] - u * .06 - bh - bw * .1, bw * .13, 0, TAU); c.arc(g[0] + bw * .28, g[1] - u * .06 - bh - bw * .1, bw * .13, 0, TAU); c.fill();
        const lam = .5 + .5 * sn(t * 4 + id * 1.7); c.fillStyle = "rgba(255,230,120," + (.5 + .5 * lam) + ")"; c.beginPath(); c.arc(g[0], g[1] - u * .06 - bh - bw * .82, bw * .14, 0, TAU); c.fill();
        // うで（てを ふる／さぎょうちゅう）
        const ah = s.wave ? wv * .9 - 1.2 : .4 * sn(t * 3 + id); c.strokeStyle = "#8a96c0"; c.lineWidth = Math.max(2, u * .06); c.lineCap = "round"; c.beginPath(); c.moveTo(g[0] + bw, g[1] - u * .06 - bh * .55); c.lineTo(g[0] + bw + cs(ah) * u * .32, g[1] - u * .06 - bh * .55 + sn(ah) * u * .32); c.stroke();
        if(id === 0 && !s.wave){ const px = g[0] + bw + u * .3, py = g[1] - u * .06 - bh * .55 + u * .1; for(let i = 0; i < 7; i++){ const a = (t * 9 + i * 1.7) % TAU, l = u * (.05 + .1 * ((t * 13 + i) % 1)); c.strokeStyle = "rgba(255,226,120," + (.5 + .4 * sn(a * 3)) + ")"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(px, py); c.lineTo(px + cs(a) * l, py + sn(a) * l - l * .6); c.stroke(); } }
    }
    c.lineCap = "butt";
    // はっしんの スピードせん
    if((s.speed || 0) > .05){ const n = 46, sp = s.speed; for(let i = 0; i < n; i++){ const a = i * 2.399 + (i % 3) * .4, r0 = H * (.12 + ((i * 53) % 100) / 100 * .5), len = H * sp * (.3 + ((i * 29) % 100) / 100 * .9), ph = ((t * 2.4 + i * .137) % 1); const rr = r0 + len * ph * 2; c.strokeStyle = "rgba(200,225,255," + (.12 + .5 * sp * (1 - ph)) + ")"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(vx + cs(a) * rr, vy + sn(a) * rr * .7); c.lineTo(vx + cs(a) * (rr + len * .35), vy + sn(a) * (rr + len * .35) * .7); c.stroke(); } }
    // けいほう（あかい ひかり）
    if((s.red || 0) > .01){ const pu = .55 + .45 * sn(t * 9); c.fillStyle = "rgba(255,40,40," + (.2 * s.red * pu) + ")"; c.fillRect(0, 0, W, H); for(const sd of [-1, 1]){ const a = P(sd * XW, 1.55, 1.2); c.fillStyle = "rgba(255,70,50," + (.8 * s.red * pu) + ")"; c.shadowColor = "#ff4030"; c.shadowBlur = 24; c.beginPath(); c.arc(a[0], a[1], 12, 0, TAU); c.fill(); c.shadowBlur = 0; } }
    const vg = c.createRadialGradient(vx, vy, H * .35, vx, vy, H * 1.1); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.55)"); c.fillStyle = vg; c.fillRect(0, 0, W, H);
}
// ちゃくりく：うちゅうから うちゅうこうの ゲートへ ちかづく（k 0〜.7）→ かくのうこの なかへ（.7〜1：drawHangar に かさねる）
export function drawApproach(c, W, H, k, t){
    const vx = W / 2, vy = H * .5, Sc = 1 + 5.5 * k * k * k;
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#080a30"); sky.addColorStop(.6, "#3a2a7a"); sky.addColorStop(1, "#e07aa0"); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    for(let i = 0; i < 90; i++){ c.fillStyle = "rgba(255,255,255," + (.3 + .5 * sn(t * 2 + i)) + ")"; c.fillRect(((i * 97) % 1000) / 1000 * W, ((i * 53) % 600) / 1000 * H, 1.8, 1.8); }
    c.save(); c.translate(vx, vy * 1.1); c.scale(Sc, Sc); c.translate(-vx, -vy * 1.1);
    const pc = [W * .22, H * .2], pr = H * .16; const pg = c.createRadialGradient(pc[0] - pr * .3, pc[1] - pr * .3, pr * .1, pc[0], pc[1], pr); pg.addColorStop(0, "#fff0d0"); pg.addColorStop(1, "#8a5ad0"); c.fillStyle = pg; c.beginPath(); c.arc(pc[0], pc[1], pr, 0, TAU); c.fill();
    c.strokeStyle = "rgba(255,230,180,.7)"; c.lineWidth = 4; c.beginPath(); c.ellipse(pc[0], pc[1], pr * 1.7, pr * .35, -.35, 0, TAU); c.stroke();
    const hz = H * .72; c.fillStyle = "#1a1448"; c.fillRect(0, hz, W, H - hz);   // うちゅうこうの だいち
    for(let i = 0; i < 9; i++){ const x = W * (.06 + i * .11) + (i % 2) * 8, hh = H * (.07 + ((i * 37) % 10) / 100); c.fillStyle = "#241c5c"; c.beginPath(); c.arc(x, hz, hh * .8, PI, 0); c.fill(); c.fillStyle = "rgba(255,226,140,.9)"; for(let w = 0; w < 4; w++) c.fillRect(x - hh * .5 + w * hh * .3, hz - hh * .35, 3, 3); }
    for(const sd of [-1, 1]){ const x = vx + sd * W * .3, tw = H * .3; c.fillStyle = "#2a2068"; c.fillRect(x - 6, hz - tw, 12, tw); c.fillStyle = "rgba(255,90,90," + (.5 + .5 * sn(t * 4 + sd)) + ")"; c.shadowColor = "#ff4a4a"; c.shadowBlur = 12; c.beginPath(); c.arc(x, hz - tw, 6, 0, TAU); c.fill(); c.shadowBlur = 0; }
    for(let r = 0; r < 2; r++) for(let i = 0; i < 12; i++){ const z = ((i * .09 - t * .35) % 1 + 1) % 1, y = hz + (H - hz) * z * z, x = vx + (r ? 1 : -1) * (14 + z * z * W * .4); c.fillStyle = "rgba(160,235,255," + (.3 + .7 * z) + ")"; c.shadowColor = "#6ae0ff"; c.shadowBlur = 10; c.beginPath(); c.arc(x, y, 2 + 5 * z, 0, TAU); c.fill(); c.shadowBlur = 0; }
    const dw = W * .1, dh = H * .09; c.fillStyle = "#ffe8b0"; c.shadowColor = "#ffd24a"; c.shadowBlur = 30; c.fillRect(vx - dw, hz - dh, dw * 2, dh); c.shadowBlur = 0; c.fillStyle = "#e8c030"; c.fillRect(vx - dw - 3, hz - dh - 4, dw * 2 + 6, 4);
    c.restore();
}

// ---------- ワープの すじ（がめんの まんなかから ひろがる）----------
export function drawWarp(c, W, H, k, t, col){
    c.clearRect(0, 0, W, H); if(k <= .005) return; const vx = W / 2, vy = H * .47, R = Math.hypot(W, H) * .6, cc = col || [.7, .55, 1];
    const rgb = (a, m) => "rgba(" + [0, 1, 2].map((i) => Math.round(lerp(cc[i] * 255, 255, m))).join(",") + "," + a + ")";
    const bg = c.createRadialGradient(vx, vy, 0, vx, vy, R); bg.addColorStop(0, rgb(.78 * k, .55)); bg.addColorStop(.18, rgb(.7 * k, .25)); bg.addColorStop(1, "rgba(10,6,50," + (.82 * k) + ")"); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.lineCap = "round";
    for(let i = 0; i < 150; i++){
        const a = i * 2.399 + ((i * 13) % 7) * .05, ph = ((t * (1.1 + (i % 5) * .22) + i * .173) % 1), r0 = R * (.04 + .9 * ph * ph), len = R * (.04 + .5 * ph) * (.4 + k);
        const w = .5 + (i % 4) * .6 + ph * 2.2; c.lineWidth = w; const al = clamp(k * 1.6, 0, 1) * (.25 + .7 * ph); c.strokeStyle = i % 3 ? "rgba(255,255,255," + al + ")" : rgb(al, .2);
        c.beginPath(); c.moveTo(vx + cs(a) * r0, vy + sn(a) * r0 * .75); c.lineTo(vx + cs(a) * (r0 + len), vy + sn(a) * (r0 + len) * .75); c.stroke();
    }
    c.lineCap = "butt";
    const g2 = c.createRadialGradient(vx, vy, 0, vx, vy, R * .22 * (.4 + k)); g2.addColorStop(0, "rgba(226,232,255," + clamp(k * 1.3 - .2, 0, 1) * .5 + ")"); g2.addColorStop(1, "rgba(226,232,255,0)");   // 中央の 光は ひかえめ（まぶしくない ように 2026-12-25） c.fillStyle = g2; c.fillRect(0, 0, W, H);
}
