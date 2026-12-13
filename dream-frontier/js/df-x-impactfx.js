// ===== ぶつかる・ゆれる かわりの 演出（2026-12-09）=====
//  チーズいせき・コスモクルーズは カメラの うえしたの ゆれ・よこゆれ・ふるえを ぜんぶ やめた。
//  そのかわりに、できごとが おきた しゅんかんに「リング・ほしの はじけ・スピードせん・ふちの ひかり・もじ」と 効果音を かさねる。
//  かるく する ため：画面に のる 光の かずに 上限（いちどに 40こまで）。WAAPI（Element.animate）で うごかし、おわったら けす。
//  小さな 生きものの 絵文字は つかわない。
let root = null, live = 0;
const THEMES = {
    cheese: {parts: ["🧀", "✨", "⭐", "🪙", "💥", "🧀"], ring: "#ffd24a", edge: "255,210,74", text: ["ガタン！", "ドスン！", "ボヨヨン！", "ガクッ！"]},
    cosmo: {parts: ["⭐", "💫", "✨", "🌟", "☄️", "⭐"], ring: "#7ad8ff", edge: "122,216,255", text: ["ピカッ！", "ズドン！", "ビビッ！", "ギュン！"]}
};
function ensure(){
    if(root && root.isConnected) return root;
    root = document.createElement("div"); root.id = "dfImpact";
    root.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:hidden;z-index:35";
    document.body.appendChild(root); return root;
}
function add(el, keyframes, opt){
    const r = ensure(); if(live > 40){ return; }
    live++; r.appendChild(el);
    let a = null; try{ a = el.animate(keyframes, opt); }catch(_e){}
    const done = () => { live = Math.max(0, live - 1); try{ el.remove(); }catch(_e){} };
    if(a) a.onfinish = done; else setTimeout(done, (opt && opt.duration) || 800);
}
const css = (el, s) => { el.style.cssText = s; return el; };
function ring(col, s){
    const e = css(document.createElement("div"), "position:absolute;left:50%;top:50%;width:46vmin;height:46vmin;margin:-23vmin 0 0 -23vmin;border-radius:50%;border:" + Math.round(6 + 8 * s) + "px solid " + col + ";box-shadow:0 0 30px " + col + ",inset 0 0 30px " + col + ";opacity:0");
    add(e, [{transform: "scale(.15)", opacity: .95}, {transform: "scale(1.9)", opacity: 0}], {duration: 520 + 280 * s, easing: "cubic-bezier(.15,.7,.3,1)"});
}
function edge(rgb, a, ms){
    const e = css(document.createElement("div"), "position:absolute;inset:0;box-shadow:inset 0 0 90px 24px rgba(" + rgb + "," + a + ");opacity:0");
    add(e, [{opacity: 1}, {opacity: 0}], {duration: ms || 520, easing: "ease-out"});
}
function lines(dir, col){   // スピードせん：dir=0 よこ（まんなかから そと）／1 たて（うえから した）
    const e = css(document.createElement("div"), "position:absolute;inset:0;opacity:0;background:" + (dir ? "repeating-linear-gradient(90deg,transparent 0 5%," + col + " 0 6%,transparent 0 9%)" : "repeating-conic-gradient(from 0deg at 50% 50%," + col + " 0 1.2deg,transparent 0 9deg)") + ";-webkit-mask-image:radial-gradient(circle at 50% 50%,transparent 22%,#000 78%);mask-image:radial-gradient(circle at 50% 50%,transparent 22%,#000 78%)");
    add(e, dir ? [{opacity: 0, transform: "translateY(-18%)"}, {opacity: .55, offset: .25}, {opacity: 0, transform: "translateY(18%)"}] : [{opacity: .7, transform: "scale(.85)"}, {opacity: 0, transform: "scale(1.35)"}], {duration: dir ? 900 : 560, easing: "ease-out"});
}
function burst(th, n, speed){
    for(let i = 0; i < n; i++){
        const a = Math.random() * Math.PI * 2, d = (22 + Math.random() * 30) * speed, e = css(document.createElement("span"), "position:absolute;left:50%;top:50%;font-size:" + Math.round(22 + Math.random() * 26) + "px;line-height:1;opacity:0;will-change:transform");
        e.textContent = th.parts[(Math.random() * th.parts.length) | 0];
        const dx = Math.cos(a) * d, dy = Math.sin(a) * d * .75, rot = (Math.random() - .5) * 360;
        add(e, [{transform: "translate(-50%,-50%) scale(.3) rotate(0deg)", opacity: 1}, {transform: "translate(calc(-50% + " + dx + "vmin),calc(-50% + " + dy + "vmin)) scale(1.1) rotate(" + rot + "deg)", opacity: 1, offset: .55}, {transform: "translate(calc(-50% + " + dx * 1.15 + "vmin),calc(-50% + " + (dy * 1.15 + 6) + "vmin)) scale(.6) rotate(" + rot * 1.3 + "deg)", opacity: 0}], {duration: 700 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)"});
    }
}
function word(th, text){
    const e = css(document.createElement("div"), "position:absolute;left:50%;top:38%;font:900 clamp(30px,9vmin,84px) system-ui,'Hiragino Maru Gothic ProN',sans-serif;color:#fff;-webkit-text-stroke:3px #3a1d6e;paint-order:stroke fill;text-shadow:0 4px 0 #3a1d6e,0 0 24px " + th.ring + ";white-space:nowrap;opacity:0");
    e.textContent = text;
    const rot = (Math.random() - .5) * 16;
    add(e, [{transform: "translate(-50%,-50%) scale(.3) rotate(" + (rot - 10) + "deg)", opacity: 0}, {transform: "translate(-50%,-50%) scale(1.2) rotate(" + rot + "deg)", opacity: 1, offset: .25}, {transform: "translate(-50%,-50%) scale(1) rotate(" + rot + "deg)", opacity: 1, offset: .7}, {transform: "translate(-50%,-62%) scale(.9) rotate(" + rot + "deg)", opacity: 0}], {duration: 1100, easing: "ease-out"});
}
// kind：jolt／drop／spin／loop／hit／crash／boulder／lurch／whip／bank ・ theme：cheese／cosmo ・ g：ゲーム（効果音 g.sfx）
export function impactFx(g, theme, kind, o){
    try{
        const th = THEMES[theme] || THEMES.cheese, s = (o && o.s) || 1, sfx = (n) => { try{ g.sfx(n); }catch(_e){} }, withWord = !(o && o.noWord);
        switch(kind){
            case "jolt": ring(th.ring, s); burst(th, 7, .8); edge(th.edge, .55, 420); sfx("pop"); setTimeout(() => sfx("clack"), 60); if(withWord) word(th, th.text[(Math.random() * th.text.length) | 0]); break;
            case "drop": lines(1, "rgba(" + th.edge + ",.55)"); edge(th.edge, .6, 800); ring(th.ring, s); burst(th, 8, .9); sfx("whoosh"); setTimeout(() => sfx("sparkle"), 380); break;
            case "spin": case "loop": ring(th.ring, 1.2); setTimeout(() => ring("#ff9aca", 1), 160); setTimeout(() => ring("#9affc0", .8), 320); lines(0, "rgba(" + th.edge + ",.5)"); burst(th, 16, 1.2); edge("255,154,202", .5, 900); sfx("warp"); setTimeout(() => sfx("sparkle"), 300); break;
            case "boulder": case "crash": ring("#ff8a3d", 1.6); ring(th.ring, 1.2); lines(0, "rgba(255,200,120,.55)"); burst(th, 22, 1.5); edge("255,160,60", .75, 900); if(withWord) word(th, kind === "crash" ? "ガッシャーン！" : "ゴロゴロッ！"); setTimeout(() => sfx("boing"), 220); break;
            case "hit": ring(th.ring, .6); burst(th, 5, .7); edge(th.edge, .45, 360); sfx("sparkle"); break;
            default: ring(th.ring, .9); burst(th, 8, .9); edge(th.edge, .5, 480); lines(0, "rgba(" + th.edge + ",.4)"); sfx("pop"); break;
        }
    }catch(_e){}
}
