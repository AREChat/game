// ===== 職業選択の さいごの かお：眉・目・口を 1枚の 線画で 描き、少しずつ 変える =====
//  2027-01-02：いままでは 表情ちがいの 絵を 重ねて 切り替えていたので、きゅうに 変わり、眉が 2本に 見えていた。
//  下地の 絵（skmb_*）は 顔・めがね・鼻・ほっぺだけ。眉・目・口は ここで 1つだけ 描き、数字を 少しずつ 動かす。
//  mood：0＝しょんぼり（line）→ 1＝まっすぐ（dots）→ 2＝えがお（on）。off／out は 目を しずかに とじる。
import {clamp} from "./df-xlib.js";

const MOOD = {line: 0, linedim: 0, dots: 1, on: 2, last1: 2, last2: 2, last3: 2, last4: 2};
const SEC = {line: 3, dots: 3, on: 5, off: 3, out: 3};
const lerp = (a, b, k) => a + (b - a) * k;
const at = (m, v0, v1, v2) => m <= 1 ? lerp(v0, v1, m) : lerp(v1, v2, m - 1);
const ease = (p) => p * p * (3 - 2 * p);
const rgb = (a, b, k) => "rgb(" + [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], k))).join(",") + ")";

// ある 瞬間の かお（左がわの 座標。右は 左右を ひっくり返す）。o＝目の あき具合 0〜1
export function faceShape(m, closeK){
    const o = at(m, 0, .55, 1) * (1 - closeK);
    const brow = [at(m, 374, 375, 371), at(m, 245, 230, 226), at(m, 440, 441, 444), at(m, 234, 225, 221)];
    const mouth = [at(m, 453, 456, 440), at(m, 507, 504, 520), at(m, 397, 389, 383), at(m, 376, 388, 424)];
    let y0, yc;
    if(o <= .55){ const u = o / .55; y0 = lerp(290, 284, u); yc = lerp(310, 283, u); }
    else{ const u = (o - .55) / .45; y0 = lerp(284, 264, u); yc = lerp(283, 238, u); }
    const up = clamp((o - .55) / .45, 0, 1);
    return {o, brow, mouth, y0, yc, irisY: lerp(297, 293, up), irisR: lerp(18, 21, up), lidA: clamp(1 - (o - .55) / .3, 0, 1)};
}

const uid = "skf";
const eye = (s) => {
    const cx = s ? 552 : 408;
    return `<clipPath id="${uid}c${s}"><path class="c${s}"/></clipPath>
<g class="e${s}" clip-path="url(#${uid}c${s})"><ellipse cx="${cx}" cy="290" rx="30" ry="31" fill="#fff"/><circle class="i${s}" cx="${cx}" fill="#5a3322"/><circle class="p${s}" cx="${cx}" fill="#1a0b05"/><circle class="h${s}" cx="${cx + 7}" r="7" fill="#fff"/><circle class="q${s}" cx="${cx - 6}" r="3" fill="#fff"/></g>
<path class="l${s}" fill="none" stroke-width="8" stroke-linecap="round"/><path class="b${s}" fill="none" stroke-width="11" stroke-linecap="round"/>`;
};
const SVG = `<svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;transform-origin:50% 50%;opacity:0">
${eye(0)}${eye(1)}<path class="mo" fill="none" stroke="#9a4d48" stroke-width="8" stroke-linecap="round"/></svg>`;

export function faceFx(END){
    function init(R, rootEl){
        END.init(R, rootEl);
        const E = R.E, frame = E.w.querySelector(".sto-frame"), box = document.createElement("div");
        box.innerHTML = SVG;
        const svg = box.firstElementChild; frame.insertBefore(svg, frame.querySelector(".f-pic"));
        const q = (c) => svg.querySelector("." + c);
        E.fx = {svg, els: [0, 1].map((s) => ({clip: q("c" + s), eye: q("e" + s), iris: q("i" + s), pup: q("p" + s), h: q("h" + s), h2: q("q" + s), lid: q("l" + s), brow: q("b" + s)})), mouth: q("mo"),
            m: 0, mA: 0, mB: 0, k: 0, kA: 0, kB: 0, t0: -99, dur: 3};
    }
    function event(R, kind, arg){
        END.event(R, kind, arg);
        const E = R.E; if(!E || !E.fx || kind !== "face") return;
        const F = E.fx, closing = arg === "off" || arg === "out";
        F.mA = F.m; F.kA = F.k; F.mB = closing ? F.m : (MOOD[arg] != null ? MOOD[arg] : F.m); F.kB = closing ? 1 : 0; F.t0 = R.t; F.dur = SEC[arg] || 3;
        E.flick = 0; E.fr = Math.min(E.fr, 1);      // 明るさも ゆっくり（ちらつき なし）
    }
    function update(R, dt){
        END.update(R, dt);
        const E = R.E; if(!E || !E.fx) return;
        const F = E.fx, p = ease(clamp((R.t - F.t0) / F.dur, 0, 1)); F.m = lerp(F.mA, F.mB, p); F.k = lerp(F.kA, F.kB, p);
        const sm = (x) => x * x * (3 - 2 * x), fk = sm(clamp(E.faceK, 0, 1)), L = clamp(E.fc[0] + E.fc[1] + E.fc[2], 0, 1), m = F.m;
        // 下地の 絵は、いまの mood に 合わせて まぜる（まざる とちゅうで 暗くならないように、上の 絵から 順に 割合を 決める）
        const wl = clamp(1 - m, 0, 1), wd = m <= 1 ? m : 2 - m, wo = clamp(m - 1, 0, 1), aO = L * wo, aD = aO < .999 ? clamp(L * wd / (1 - aO), 0, 1) : 0, aL = (1 - aO) * (1 - aD) > .001 ? clamp(L * wl / ((1 - aO) * (1 - aD)), 0, 1) : 0;
        E.im.on.style.opacity = (aO * fk).toFixed(3); E.im.dots.style.opacity = (aD * fk).toFixed(3); E.im.line.style.opacity = (aL * fk).toFixed(3);
        const S = faceShape(m, F.k);
        F.svg.style.opacity = fk.toFixed(3); F.svg.style.transform = "scale(" + E.zf.toFixed(4) + ")";
        const lidCol = rgb([20, 10, 12], [38, 20, 14], L), browCol = rgb([47, 32, 28], [70, 50, 44], clamp(m - 1, 0, 1));
        F.els.forEach((el, s) => {
            const X = (x) => s ? 960 - x : x;
            el.clip.setAttribute("d", "M" + X(365) + " " + S.y0.toFixed(1) + "Q" + X(409) + " " + S.yc.toFixed(1) + " " + X(453) + " " + S.y0.toFixed(1) + "L" + X(453) + " 345L" + X(365) + " 345Z");
            el.eye.setAttribute("opacity", (clamp(S.o / .2, 0, 1) * L).toFixed(3));
            el.iris.setAttribute("cy", S.irisY.toFixed(1)); el.iris.setAttribute("r", S.irisR.toFixed(1)); el.pup.setAttribute("cy", S.irisY.toFixed(1)); el.pup.setAttribute("r", (S.irisR / 2).toFixed(1));
            el.h.setAttribute("cy", (S.irisY - 9).toFixed(1)); el.h2.setAttribute("cy", (S.irisY + 8).toFixed(1));
            el.lid.setAttribute("d", "M" + X(373) + " " + S.y0.toFixed(1) + "Q" + X(409) + " " + S.yc.toFixed(1) + " " + X(445) + " " + S.y0.toFixed(1));
            el.lid.setAttribute("stroke", lidCol); el.lid.setAttribute("opacity", S.lidA.toFixed(3));
            el.brow.setAttribute("d", "M" + X(S.brow[0]).toFixed(1) + " " + S.brow[1].toFixed(1) + "L" + X(S.brow[2]).toFixed(1) + " " + S.brow[3].toFixed(1));
            el.brow.setAttribute("stroke", browCol); el.brow.setAttribute("opacity", L.toFixed(3));
        });
        F.mouth.setAttribute("d", "M" + S.mouth[0].toFixed(1) + " " + S.mouth[2].toFixed(1) + "Q480 " + S.mouth[3].toFixed(1) + " " + S.mouth[1].toFixed(1) + " " + S.mouth[2].toFixed(1));
        F.mouth.setAttribute("opacity", L.toFixed(3));
    }
    return {init, event, update};
}
