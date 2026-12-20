// チーズいせき：きょく（cheeseride・4ふん＝30びょう×8エリア）に あわせた 「みせば」の えんしゅつ（2026-12-20）
//  1エリアに 4〜5こ。 じかんは きょくを かいせき（おとの つよさ・リズム）して きめた：[きょくの なかの びょう（エリアの あたまから）, しゅるい]
//  どの へやが きても おなじ（エリアの ばんめ＝きょくの ばんめ）。 ひかりは やさしく（ぜんめん フラッシュ なし・1びょうに 2かいより おおく ちかちか しない）
const sn = Math.sin, cs = Math.cos, PI = Math.PI;
const glow = (D, x, y, z, w, h, c, a) => D.push({s: "glow", x, y, z, w, h, c, a});
const star = (D, x, y, z, w, c, a) => D.push({s: "star", x, y, z, w, h: w, c, a});
const COL = [[1, .85, .3], [1, .55, .75], [.5, .85, 1], [.7, 1, .6], [1, .7, .35], [.85, .7, 1]];
// しゅるい：0 ひかりの わ／1 ほしの ふんすい／2 チーズの あめ／3 スポットライト／4 おんぷ（がめん）
const KIND = ["ring", "fount", "rain", "spot", "note"];
export const CUES = [
    [[5.8, 0], [10.2, 1], [15.6, 3], [22.2, 2], [27.3, 4]],
    [[3.1, 2], [10.9, 0], [15.4, 1], [19.4, 4], [25.4, 3]],
    [[1.7, 1], [5.9, 3], [13.2, 0], [18.6, 2], [28.2, 4]],
    [[1.2, 4], [9.0, 0], [16.0, 3], [21.8, 1], [26.3, 2]],
    [[2.0, 3], [10.4, 2], [15.5, 0], [21.2, 4], [24.9, 1]],
    [[5.7, 1], [10.6, 0], [14.3, 4], [22.9, 3]],
    [[2.0, 0], [5.6, 4], [18.2, 2], [22.5, 1], [26.5, 3]],
    [[5.9, 2], [15.7, 0], [19.7, 3], [24.4, 1], [27.8, 4]]
];
const DUR = {ring: 2.2, fount: 2.4, rain: 3.2, spot: 2.6, note: 2.6};
const rs = (n) => { const x = sn(n * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const reduced = () => { try{ return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(_e){ return false; } };
let notesEl = null;
function noteBurst(seed){
    if(reduced()) return;
    try{
        if(!notesEl){ notesEl = document.createElement("div"); notesEl.style.cssText = "position:fixed;left:0;right:0;bottom:0;height:60%;pointer-events:none;z-index:40;overflow:hidden"; document.body.appendChild(notesEl); }
        const ch = ["♪", "♫", "🧀", "⭐", "♪", "♬"];
        for(let i = 0; i < 7; i++){
            const e = document.createElement("div"), x = 8 + rs(seed + i) * 84, d = 1.8 + rs(seed + i * 3) * .9, sz = 26 + rs(seed + i * 5) * 22;
            e.textContent = ch[(seed + i) % ch.length];
            e.style.cssText = "position:absolute;left:" + x + "%;bottom:-8%;font-size:" + sz + "px;opacity:0;color:#fff4c0;text-shadow:0 0 8px #ffb84a,0 0 14px #ff8aa8;transition:transform " + d + "s ease-out,opacity " + d + "s ease-in-out;will-change:transform,opacity";
            notesEl.appendChild(e);
            requestAnimationFrame(() => requestAnimationFrame(() => { e.style.transform = "translateY(-" + (180 + rs(seed + i * 7) * 220) + "px) rotate(" + ((rs(seed + i * 9) - .5) * 50) + "deg)"; e.style.opacity = ".95"; setTimeout(() => { e.style.opacity = "0"; }, d * 520); }));
            setTimeout(() => { try{ e.remove(); }catch(_e){} }, d * 1000 + 200);
        }
    }catch(_e){}
}
// M＝きょくの なかの びょう（0〜240）。 おなじ cue は 1かいだけ おとを ならし、そのあいだ えんしゅつを だす
export function beatFx(g, R, D, V, T, M){
    const idx = Math.min(7, Math.max(0, Math.floor(M / 30))), list = CUES[idx], ur = M - idx * 30;
    if(!R._bf) R._bf = {};
    const fx = sn(V.yaw), fz = cs(V.yaw), rx = -cs(V.yaw), rz = sn(V.yaw);
    const P = (f, r, h) => [V.x + fx * f + rx * r, V.y + h, V.z + fz * f + rz * r];
    for(let j = 0; j < list.length; j++){
        const [t0, ki] = list[j], kind = KIND[ki], dur = DUR[kind], e = ur - t0;
        if(e < 0 || e > dur) continue;
        const key = idx + "_" + j, p = e / dur, env = sn(PI * Math.min(1, p)), seed = idx * 17 + j * 5;
        if(!R._bf[key]){ R._bf[key] = 1; try{ if(kind === "note"){ g.sfx("chime"); noteBurst(seed); } else if(kind === "ring") g.sfx("sparkle"); else if(kind === "fount") g.sfx("pop"); else if(kind === "spot") g.sfx("tick"); }catch(_e){} }
        const c0 = COL[(idx + j) % COL.length];
        if(kind === "ring"){
            for(let i = 0; i < 16; i++){ const a = i / 16 * 2 * PI + p * 1.2, rad = 1.6 + p * 6, q = P(2 + cs(a) * rad * .55, sn(a) * rad, 1.1 + p * 1.6 + .25 * sn(a * 3)); star(D, q[0], q[1], q[2], .55, COL[(i + idx) % COL.length], .9 * (1 - p) * env + .1 * (1 - p)); }
            const q = P(2, 0, 1.4); glow(D, q[0], q[1], q[2], 6 + p * 5, 6 + p * 5, c0, .22 * (1 - p));
        } else if(kind === "fount"){
            for(let i = 0; i < 20; i++){ const r0 = rs(seed + i), side = (i % 2 ? 1 : -1), r = side * (1 + r0 * 2.6), f = 2 + rs(seed + i * 3) * 5, tt = Math.max(0, e - r0 * .5), h = .5 + 5.2 * (tt / 1.5) * (1 - tt / 3.1), q = P(f, r, Math.max(.3, h)); if(tt > 0 && tt < 2.3) star(D, q[0], q[1], q[2], .5, COL[(i + idx) % COL.length], .95 * Math.min(1, (2.3 - tt) / .8)); }
        } else if(kind === "rain"){
            for(let i = 0; i < 24; i++){ const r0 = rs(seed + i), tt = (e * .55 + r0) % 1, q = P(-1 + rs(seed + i * 3) * 9, (rs(seed + i * 7) - .5) * 8, 6.2 - tt * 5.6); glow(D, q[0], q[1], q[2], .6, .6, [1, .84, .28], .85 * env); if(i % 3 === 0) star(D, q[0], q[1] + .2, q[2], .42, [1, .95, .6], .8 * env); }
        } else if(kind === "spot"){
            for(const sd of [-1, 1]){ const q = P(4 + sd * 1.5 * sn(p * PI * 2), sd * 4.6, 2.6 + .5 * sn(T * 2 + sd)); glow(D, q[0], q[1], q[2], 8, 11, COL[(idx + j + (sd > 0 ? 2 : 0)) % COL.length], .34 * env); }
            const q = P(10, 0, 3); glow(D, q[0], q[1], q[2], 10, 8, c0, .16 * env);
        }
    }
}
