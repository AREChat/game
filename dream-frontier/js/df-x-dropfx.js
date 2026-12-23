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
        "@keyframes dfpopbig{0%{transform:translate(-50%,-50%) scale(.1) rotate(160deg);opacity:0}55%{transform:translate(-50%,-50%) scale(1.22) rotate(-7deg);opacity:1}80%{transform:translate(-50%,-50%) scale(.97) rotate(2deg)}100%{transform:translate(-50%,-50%) scale(1.04) rotate(-3deg);opacity:1}}" +
        "@keyframes dfpop{0%{transform:translateY(40px) rotate(14deg) scale(.2);opacity:0}60%{transform:translateY(-6px) rotate(-5deg) scale(1.08);opacity:1}100%{transform:translateY(0) rotate(-3deg) scale(1);opacity:1}}" +
        "@keyframes dffall{0%{transform:translate(0,-12vh) rotate(0deg);opacity:0}10%{opacity:1}100%{transform:translate(var(--dx,0px),108vh) rotate(var(--rot,360deg));opacity:1}}" +
        "@keyframes dfburst{0%{transform:translate(0,0) scale(.3) rotate(0deg);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx,0px),var(--dy,0px)) scale(1.1) rotate(var(--rot,200deg));opacity:0}}" +
        "@keyframes dfring{0%{transform:translate(-50%,-50%) scale(.1);opacity:.9}100%{transform:translate(-50%,-50%) scale(3.4);opacity:0}}" +
        ".dfsl{position:absolute;inset:-14%;pointer-events:none;z-index:2;opacity:0;animation:dfspd .16s steps(2,end) infinite alternate;" +
        "background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,255,255,0) 0deg 2.4deg,var(--slc,rgba(255,255,255,.45)) 2.6deg 3.1deg,rgba(255,255,255,0) 3.3deg 7deg);" +
        "-webkit-mask-image:radial-gradient(circle at 50% 50%,transparent 24%,#000 78%);mask-image:radial-gradient(circle at 50% 50%,transparent 24%,#000 78%)}" +
        ".dfwv{position:absolute;left:-5%;right:-5%;bottom:-5%;height:112%;pointer-events:none;z-index:3;opacity:0;" +
        "background:radial-gradient(ellipse 60% 22% at 20% 8%,rgba(255,255,255,.95),transparent 70%),radial-gradient(ellipse 52% 20% at 74% 14%,rgba(255,255,255,.9),transparent 70%),linear-gradient(180deg,rgba(255,255,255,.88) 0%,var(--wvc,rgba(120,200,255,.75)) 26%,var(--wvc,rgba(60,150,230,.7)) 100%)}" +
        ".dfwv.soft{background:linear-gradient(180deg,rgba(150,210,255,.0) 0%,var(--wvc,rgba(90,170,235,.5)) 34%,var(--wvc,rgba(50,130,215,.55)) 100%)}" +
        ".dfvf{position:absolute;inset:7%;pointer-events:none;z-index:5;opacity:0;border:0;" +
        "background:linear-gradient(#fff,#fff) left top/34px 5px no-repeat,linear-gradient(#fff,#fff) left top/5px 34px no-repeat,linear-gradient(#fff,#fff) right top/34px 5px no-repeat,linear-gradient(#fff,#fff) right top/5px 34px no-repeat," +
        "linear-gradient(#fff,#fff) left bottom/34px 5px no-repeat,linear-gradient(#fff,#fff) left bottom/5px 34px no-repeat,linear-gradient(#fff,#fff) right bottom/34px 5px no-repeat,linear-gradient(#fff,#fff) right bottom/5px 34px no-repeat;filter:drop-shadow(0 0 6px #000)}" +
        ".dfhb{position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;background:radial-gradient(ellipse at 50% 50%,rgba(255,40,70,0) 42%,rgba(255,30,60,.55) 78%,rgba(120,0,20,.85) 100%)}" +
        ".dfdp{position:absolute;left:50%;top:46%;width:min(56vw,330px);padding:10px 10px 7px;background:#fff;border-radius:6px;box-shadow:0 14px 44px rgba(0,0,0,.7),0 0 60px rgba(255,255,255,.55);opacity:0;display:none;pointer-events:none;z-index:7;text-align:center;transform:translate(-50%,-50%) scale(.1) rotate(30deg)}" +
        "@keyframes dfstar{0%{transform:translate(-50%,-50%) scale(.2) rotate(0deg);opacity:1}60%{opacity:.9}100%{transform:translate(-50%,-50%) scale(3.2) rotate(40deg);opacity:0}}" +
        "@keyframes dfiris{0%{transform:scaleY(0)}35%{transform:scaleY(1)}100%{transform:scaleY(0)}}" +
        "@keyframes dfstrobe{0%{opacity:1}12%{opacity:.15}24%{opacity:1}40%{opacity:.25}56%{opacity:.95}100%{opacity:0}}" +
        ".dfsb{position:absolute;inset:0;pointer-events:none;z-index:6;opacity:0;background:#fff}" +
        ".dfst{position:absolute;left:50%;top:48%;width:min(120vw,900px);aspect-ratio:1;pointer-events:none;z-index:6;opacity:0;border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(255,255,255,.92) 7%,rgba(255,236,160,.5) 22%,transparent 62%),repeating-conic-gradient(from 0deg,rgba(255,255,255,.9) 0deg 1.4deg,transparent 1.6deg 15deg);-webkit-mask-image:radial-gradient(circle,#000 0,#000 40%,transparent 72%);mask-image:radial-gradient(circle,#000 0,#000 40%,transparent 72%)}" +
        ".dfir{position:absolute;left:0;right:0;height:50.5%;background:#000;pointer-events:none;z-index:8;transform:scaleY(0)}.dfir.t{top:0;transform-origin:top}.dfir.b{bottom:0;transform-origin:bottom}" +
        ".dfpc{position:absolute;pointer-events:none;z-index:4;will-change:transform}" +
        ".dfrg{position:absolute;left:50%;top:56%;width:min(60vw,420px);aspect-ratio:1;border-radius:50%;border:6px solid rgba(255,255,255,.85);pointer-events:none;z-index:3;opacity:0}" +
        "@media (max-height:480px){.dfdp{width:min(34vw,210px)}}";
    document.head.appendChild(st);
}
// ライドの root に 4つの そうち（スピード線・みずのカベ・ファインダー・しゃしんカード）を つける。R.h.dfx に 入れる。
export function dropInit(r, R){
    try{
        css(); const mk = (c) => { const d = document.createElement("div"); d.className = c; r.appendChild(d); return d; };
        R.h = R.h || {}; R.h.dfx = {r, hb: mk("dfhb"), beat: 0, pulse: 0, sl: mk("dfsl"), wv: mk("dfwv"), vf: mk("dfvf"), sb: mk("dfsb"), st: mk("dfst"), ir1: mk("dfir t"), ir2: mk("dfir b"), dp: mk("dfdp"), rg: mk("dfrg"), kind: ""};
    }catch(_e){ /* なにも しない */ }
}
// いろを rgba に（hex／rgb()／rgba()）。白に ちかい 色は すこし おさえ、こさは aMax まで（2026-12-23：まっしろ・こい 面や 線を 出さない）
function veil(c, aMax){
    const s = String(c || ""); let v = null, al = 1;
    if(s.charAt(0) === "#"){ let h = s.slice(1); if(h.length === 3) h = h.split("").map((x) => x + x).join(""); v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) || 0); }
    else { const m = s.match(/rgba?\(([^)]+)\)/); if(m){ const q = m[1].split(",").map(Number); v = q.slice(0, 3); if(q.length > 3) al = q[3]; } }
    if(!v) return s;
    if((v[0] + v[1] + v[2]) / 3 > 200) v = v.map((x) => Math.round(x * .88));
    return "rgba(" + v.join(",") + "," + Math.min(al, aMax) + ")";
}
// スピード線：a＝0〜1（つよさ）、tint＝せんの いろ
export function speedLines(R, a, tint){
    const d = R && R.h && R.h.dfx; if(!d) return; a = Math.max(0, Math.min(1, a));
    d.sl.style.opacity = String(a < .02 ? 0 : a); if(tint) d.sl.style.setProperty("--slc", veil(tint, .45));
}
// みずの カベ（ドーン！と たかい しぶきが がめんを おおって ながれ おちる）
export function waveWall(R, color, soft){
    const d = R && R.h && R.h.dfx; if(!d) return;
    d.wv.classList.toggle("soft", !!soft);   // soft＝まっしろ・まっくろに ならない やさしい みずのカベ（バードスプラッシュ用）
    if(color) d.wv.style.setProperty("--wvc", soft ? veil(color, .34) : color);   // 2026-12-23：soft は いつも すける（ふきつけで 画面が まっしろに ならない）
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
//   opt：{title, sub, seed, hold, faces, bg, sfx}
export function dropPhoto(R, opt){
    const d = R && R.h && R.h.dfx; if(!d) return; opt = opt || {};
    const seed = opt.seed | 0, f = opt.faces || FACES[seed % FACES.length], bg = opt.bg || BGS[seed % BGS.length];
    // 1) しゃしんの わくと わっかが ひろがる、2) しゃしんが どーんと まんなかに でて、すみへ とぶ
    // 2026-12-23：黒い シャッター・白い ストロボ・3れんの 白フラッシュ・ほしの ひかりは、どの アトラクションでも 出さない（点滅・暗転は 禁止）。シャッター音は そのまま
    d.vf.style.animation = "none"; void d.vf.offsetWidth; d.vf.style.animation = "dfvf .9s ease-out both";
    d.rg.style.animation = "none"; void d.rg.offsetWidth; d.rg.style.animation = "dfring 1.0s ease-out both"; d.rg.style.opacity = "1";
    if(opt.sfx){ opt.sfx(); setTimeout(() => { try{ opt.sfx(); }catch(_e){} }, 190); }
    const fs = "font-size:clamp(40px,12vw,76px);line-height:1;display:inline-block;margin:0 .05em;";
    d.dp.innerHTML = "<div style='background:" + bg + ";border-radius:4px;padding:12px 3px 7px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.7)'>" +
        "<span style='" + fs + "transform:rotate(-9deg)'>" + f[0] + "</span><span style='" + fs + "transform:rotate(8deg)'>" + f[1] + "</span></div>" +
        "<div style='margin-top:5px;font-weight:900;color:#222;font-size:clamp(12px,3.2vw,18px);line-height:1.3'>📸 " + String(opt.title || "") + "</div>" +
        (opt.sub ? "<div style='font-weight:800;color:#c0392b;font-size:clamp(11px,2.8vw,15px)'>" + String(opt.sub) + "</div>" : "");
    clearTimeout(d.dpT1); clearTimeout(d.dpT2); clearTimeout(d.dpT3);
    d.dpT1 = setTimeout(() => {   // どーんと まんなか（ぐるっと まわりながら ふくらむ）
        d.dp.style.display = "block"; d.dp.style.transition = "none"; d.dp.style.animation = "none"; void d.dp.offsetWidth;
        d.dp.style.left = "50%"; d.dp.style.top = "46%"; d.dp.style.transform = ""; d.dp.style.animation = "dfpopbig .75s cubic-bezier(.2,1.25,.4,1) both"; d.dp.style.opacity = "1";
    }, 360);
    d.dpT3 = setTimeout(() => {   // すみっこへ ちいさく とんでいく
        d.dp.style.animation = "none"; d.dp.style.transform = "translate(-50%,-50%) scale(1.04) rotate(-3deg)"; void d.dp.offsetWidth;
        d.dp.style.transition = "left .7s cubic-bezier(.5,0,.2,1),top .7s cubic-bezier(.5,0,.2,1),transform .7s cubic-bezier(.5,0,.2,1)";
        d.dp.style.left = "80%"; d.dp.style.top = "34%"; d.dp.style.transform = "translate(-50%,-50%) scale(.6) rotate(-4deg)";
    }, 360 + 2300);
    d.dpT2 = setTimeout(() => { d.dp.style.animation = "none"; d.dp.style.transition = "opacity .5s"; d.dp.style.opacity = "0"; setTimeout(() => { d.dp.style.display = "none"; }, 560); }, 360 + (opt.hold || 5600));
}
export function dropReset(R){
    const d = R && R.h && R.h.dfx; if(!d) return; clearTimeout(d.dpT1); clearTimeout(d.dpT2); clearTimeout(d.dpT3);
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
