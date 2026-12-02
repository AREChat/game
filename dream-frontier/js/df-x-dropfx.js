// ライド共通の「きゅうこうかの はくりょく えんしゅつ」：スピード線・みずのカベ・かみふぶき／バースト・オンライド写真（ドロップの しゅんかんに パシャッ）。
//   ・バードスプラッシュ と チーズいせき が つかう。音は よびだしがわ（g.sfx）が ならす。DOM と CSS だけ（外部ライブラリなし）。
//   ・どの よびだしも 例外を 出さない（root が なくても そっと なにもしない）。
const CSS_ID = "dfdropfx-css";
function css(){
    if(document.getElementById(CSS_ID)) return;
    const st = document.createElement("style"); st.id = CSS_ID;
    st.textContent =
        "@keyframes dfspd{0%{transform:rotate(0deg) scale(1.12)}100%{transform:rotate(7deg) scale(1.12)}}" +
        "@keyframes dfwave{0%{transform:translateY(105%);opacity:.95}22%{transform:translateY(8%);opacity:.95}58%{transform:translateY(0%);opacity:.8}100%{transform:translateY(-6%);opacity:0}}" +
        "@keyframes dfvf{0%{transform:scale(1.5);opacity:0}25%{opacity:1}100%{transform:scale(1);opacity:0}}" +
        "@keyframes dfpop{0%{transform:translateY(40px) rotate(14deg) scale(.2);opacity:0}60%{transform:translateY(-6px) rotate(-5deg) scale(1.08);opacity:1}100%{transform:translateY(0) rotate(-3deg) scale(1);opacity:1}}" +
        "@keyframes dffall{0%{transform:translate(0,-12vh) rotate(0deg);opacity:0}10%{opacity:1}100%{transform:translate(var(--dx,0px),108vh) rotate(var(--rot,360deg));opacity:1}}" +
        "@keyframes dfburst{0%{transform:translate(0,0) scale(.3) rotate(0deg);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx,0px),var(--dy,0px)) scale(1.1) rotate(var(--rot,200deg));opacity:0}}" +
        "@keyframes dfring{0%{transform:translate(-50%,-50%) scale(.1);opacity:.9}100%{transform:translate(-50%,-50%) scale(3.4);opacity:0}}" +
        ".dfsl{position:absolute;inset:-14%;pointer-events:none;z-index:2;opacity:0;animation:dfspd .16s steps(2,end) infinite alternate;" +
        "background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,255,255,0) 0deg 2.4deg,var(--slc,rgba(255,255,255,.7)) 2.6deg 3.1deg,rgba(255,255,255,0) 3.3deg 7deg);" +
        "-webkit-mask-image:radial-gradient(circle at 50% 50%,transparent 24%,#000 78%);mask-image:radial-gradient(circle at 50% 50%,transparent 24%,#000 78%)}" +
        ".dfwv{position:absolute;left:-5%;right:-5%;bottom:-5%;height:112%;pointer-events:none;z-index:3;opacity:0;" +
        "background:radial-gradient(ellipse 60% 22% at 20% 8%,rgba(255,255,255,.95),transparent 70%),radial-gradient(ellipse 52% 20% at 74% 14%,rgba(255,255,255,.9),transparent 70%),linear-gradient(180deg,rgba(255,255,255,.88) 0%,var(--wvc,rgba(120,200,255,.75)) 26%,var(--wvc,rgba(60,150,230,.7)) 100%)}" +
        ".dfvf{position:absolute;inset:7%;pointer-events:none;z-index:5;opacity:0;border:0;" +
        "background:linear-gradient(#fff,#fff) left top/34px 5px no-repeat,linear-gradient(#fff,#fff) left top/5px 34px no-repeat,linear-gradient(#fff,#fff) right top/34px 5px no-repeat,linear-gradient(#fff,#fff) right top/5px 34px no-repeat," +
        "linear-gradient(#fff,#fff) left bottom/34px 5px no-repeat,linear-gradient(#fff,#fff) left bottom/5px 34px no-repeat,linear-gradient(#fff,#fff) right bottom/34px 5px no-repeat,linear-gradient(#fff,#fff) right bottom/5px 34px no-repeat;filter:drop-shadow(0 0 6px #000)}" +
        ".dfhb{position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;background:radial-gradient(ellipse at 50% 50%,rgba(255,40,70,0) 42%,rgba(255,30,60,.55) 78%,rgba(120,0,20,.85) 100%)}" +
        ".dfdp{position:absolute;right:3%;top:max(30%,236px);width:min(34vw,190px);padding:7px 7px 5px;background:#fff;border-radius:6px;box-shadow:0 8px 26px rgba(0,0,0,.55);opacity:0;display:none;pointer-events:none;z-index:4;text-align:center}" +
        ".dfpc{position:absolute;pointer-events:none;z-index:4;will-change:transform}" +
        ".dfrg{position:absolute;left:50%;top:56%;width:min(60vw,420px);aspect-ratio:1;border-radius:50%;border:6px solid rgba(255,255,255,.85);pointer-events:none;z-index:3;opacity:0}" +
        "@media (max-height:480px){.dfdp{top:max(34%,130px);width:min(24vw,150px)}}";
    document.head.appendChild(st);
}
// ライドの root に 4つの そうち（スピード線・みずのカベ・ファインダー・しゃしんカード）を つける。R.h.dfx に 入れる。
export function dropInit(r, R){
    try{
        css(); const mk = (c) => { const d = document.createElement("div"); d.className = c; r.appendChild(d); return d; };
        R.h = R.h || {}; R.h.dfx = {r, hb: mk("dfhb"), beat: 0, pulse: 0, sl: mk("dfsl"), wv: mk("dfwv"), vf: mk("dfvf"), dp: mk("dfdp"), rg: mk("dfrg"), kind: ""};
    }catch(_e){ /* なにも しない */ }
}
// スピード線：a＝0〜1（つよさ）、tint＝せんの いろ
export function speedLines(R, a, tint){
    const d = R && R.h && R.h.dfx; if(!d) return; a = Math.max(0, Math.min(1, a));
    d.sl.style.opacity = String(a < .02 ? 0 : a); if(tint) d.sl.style.setProperty("--slc", tint);
}
// みずの カベ（ドーン！と たかい しぶきが がめんを おおって ながれ おちる）
export function waveWall(R, color){
    const d = R && R.h && R.h.dfx; if(!d) return;
    if(color) d.wv.style.setProperty("--wvc", color);
    d.wv.style.animation = "none"; void d.wv.offsetWidth; d.wv.style.animation = "dfwave 1.9s cubic-bezier(.2,.8,.3,1) both";
    d.rg.style.animation = "none"; void d.rg.offsetWidth; d.rg.style.animation = "dfring 1.1s ease-out both"; d.rg.style.opacity = "1";
}
// ふってくる かみふぶき／ひろがる バースト
export function confetti(R, emojis, n, mode){
    const d = R && R.h && R.h.dfx; if(!d) return; const em = emojis && emojis.length ? emojis : ["🎉"];
    for(let i = 0; i < n; i++){
        const e = document.createElement("div"); e.className = "dfpc"; e.textContent = em[i % em.length];
        const dx = Math.random() * 160 - 80, sz = 18 + Math.random() * 26;
        if(mode === "burst"){ const a = Math.random() * 6.283, rr = 120 + Math.random() * 280; e.style.cssText = "left:50%;top:52%;font-size:" + sz + "px;--dx:" + Math.cos(a) * rr + "px;--dy:" + Math.sin(a) * rr * .7 + "px;--rot:" + (Math.random() * 500 - 250) + "deg;animation:dfburst " + (.9 + Math.random() * .9) + "s ease-out " + Math.random() * .15 + "s both"; }
        else e.style.cssText = "left:" + Math.random() * 100 + "%;top:0;font-size:" + sz + "px;--dx:" + dx + "px;--rot:" + (Math.random() * 720 - 360) + "deg;animation:dffall " + (2.4 + Math.random() * 2.2) + "s linear " + Math.random() * 1.2 + "s both";
        d.r.appendChild(e); setTimeout(() => { try{ e.remove(); }catch(_e){} }, 5600);
    }
}
const FACES = [["😱", "🤣"], ["😭", "😆"], ["🥶", "😝"], ["🤪", "😵"], ["😤", "😂"], ["🫨", "😎"], ["🙀", "🥳"], ["😮", "🤩"]];
const BGS = ["#ffe9a8", "#cfeaff", "#ffd3e2", "#d9ffd0", "#e6d8ff"];
// オンライド写真：パシャッ！ → しゃしんが ぽんっと でる（hold びょうごに すっと きえる）
//   opt：{title, sub, seed, hold, flash(color)}  flashFn は よびだしがわの fxFlash を わたす（なくても ok）
export function dropPhoto(R, opt){
    const d = R && R.h && R.h.dfx; if(!d) return; opt = opt || {};
    const seed = opt.seed | 0, f = FACES[seed % FACES.length], bg = BGS[seed % BGS.length];
    d.vf.style.animation = "none"; void d.vf.offsetWidth; d.vf.style.animation = "dfvf .6s ease-out both";
    if(opt.flashFn) opt.flashFn(.9, "#ffffff");
    const fs = "font-size:clamp(30px,8vw,54px);line-height:1;display:inline-block;margin:0 .05em;";
    d.dp.innerHTML = "<div style='background:" + bg + ";border-radius:4px;padding:9px 3px 5px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.7)'>" +
        "<span style='" + fs + "transform:rotate(-9deg)'>" + f[0] + "</span><span style='" + fs + "transform:rotate(8deg)'>" + f[1] + "</span></div>" +
        "<div style='margin-top:4px;font-weight:900;color:#222;font-size:clamp(10px,2.6vw,14px);line-height:1.3'>📸 " + String(opt.title || "") + "</div>" +
        (opt.sub ? "<div style='font-weight:800;color:#c0392b;font-size:clamp(10px,2.4vw,13px)'>" + String(opt.sub) + "</div>" : "");
    clearTimeout(d.dpT1); clearTimeout(d.dpT2);
    d.dpT1 = setTimeout(() => { d.dp.style.display = "block"; d.dp.style.transition = "none"; d.dp.style.animation = "none"; void d.dp.offsetWidth; d.dp.style.animation = "dfpop .55s cubic-bezier(.2,1.3,.4,1) both"; d.dp.style.opacity = "1"; }, 280);
    d.dpT2 = setTimeout(() => { d.dp.style.animation = "none"; d.dp.style.transition = "opacity .5s"; d.dp.style.opacity = "0"; setTimeout(() => { d.dp.style.display = "none"; }, 560); }, 280 + (opt.hold || 4200));
}
export function dropReset(R){
    const d = R && R.h && R.h.dfx; if(!d) return; clearTimeout(d.dpT1); clearTimeout(d.dpT2);
    d.sl.style.opacity = "0"; d.dp.style.display = "none"; d.dp.style.opacity = "0";
}

// しんぞうの ドキドキ：bpm（1ぶんあたり）に あわせて ふちが あかく ドクン・ドクン。onBeat は 1どうごとに よばれる（おと など）
export function heartbeat(R, dt, bpm, k, onBeat){
    const d = R && R.h && R.h.dfx; if(!d) return 0;
    d.beat += dt * bpm / 60; if(d.beat >= 1){ d.beat -= 1; d.pulse = 1; if(onBeat) onBeat(); }
    d.pulse = Math.max(0, d.pulse - dt * 4.2);
    const a = (k || 0) * (.18 + .82 * d.pulse * d.pulse); d.hb.style.opacity = a < .01 ? "0" : a.toFixed(3);
    return d.pulse;
}
