// ===== お店の 画面（レストラン・おもちゃ屋）：カウンターで ちゅうもん → 食べる／買う → あそぶ =====
//   ・コインは 公園の コイン（スタンプで もらえる）。ごはんは なんども 食べられる。おもちゃ・おみやげは ひとつずつ（もっている ✓）。
//   ・ぜんぶの メニューを ためすと ボーナス 1000円（1どだけ）。
//   ・「きょうの おすすめ」は 2わり びき（にちじで かわる）。
import {KIND_LABEL, recOf, triedOf, todayPick, priceOf} from "./df-x-shops.js"; import {pfxBurst} from "./df-x-parkfx.js";
const day = () => { try{ return new Date().toLocaleDateString("sv-SE", {timeZone: "Asia/Tokyo"}); }catch(_e){ return new Date().toISOString().slice(0, 10); } };
const esc = (t) => String(t).replace(/[<>&"]/g, (c) => ({"<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;"})[c]);

export function openShop(g, s){
    g.sfx("fan"); try{ pfxBurst(g, "pop", s.x, s.z + 3, {y: 4, c: [1, .9, .6]}); pfxBurst(g, "fw", s.x, s.z, {y: 13, r: 7}); }catch(_e){}   // 入るときの ぱーん！
    g.ui.say(s.staff, [s.greet], () => { render(g, s, null); });
}

function render(g, s, msg){
    const ui = g.ui, sv = g.sv, d = day(), rec = recOf(sv, s), pick = todayPick(s, d), toy = s.kind === "toy" || s.kind === "goods";
    const tried = triedOf(sv, s), all = s.items.length;
    const rows = s.items.map((it) => {
        const n = rec[it.id] || 0, price = priceOf(s, it, d), sale = pick === it.id, own = toy && n > 0;
        const tag = sale ? "<span class='shTag'>⭐ きょうの おすすめ 2わりびき</span>" : "";
        const state = toy ? (own ? "<span class='shOwn'>✓ もっている</span>" : "") : (n ? "<span class='shOwn'>✓ たべた ×" + n + "</span>" : "");
        const btn = own ? "<button type='button' class='shBuy shPlay' data-play='" + it.id + "'>あそぶ</button>"
            : "<button type='button' class='shBuy' data-buy='" + it.id + "'" + (sv.coins < price && !g.unlimited() ? " disabled" : "") + ">" + (toy ? "かう" : "たべる") + "　" + (sale ? "<s>" + it.p + "</s> " : "") + price + "円</button>";
        return "<li class='shIt'><span class='shE'>" + it.e + "</span><div class='shT'><b>" + esc(it.n) + "</b>" + tag + state + "<small>" + esc(it.d) + "</small></div>" + btn + (own && !toy ? "" : "") + "</li>";
    }).join("");
    const m = msg ? "<div class='shMsg'><span class='shBig'>" + msg.e + "</span><div>" + esc(msg.t) + "</div>" + (msg.s ? "<small>" + esc(msg.s) + "</small>" : "") + "</div>" : "";
    ui.open("<h2>" + s.icon + " " + esc(s.name) + "</h2><p class='hint shSub'>" + KIND_LABEL[s.kind] + "　" + (toy ? "もっている" : "ためした") + " " + tried + " / " + all + "　／　💴 " + sv.coins + "円" + (g.unlimited() ? " ♾" : "") + "</p>" + m + "<ul class='shList'>" + rows + "</ul>");
    ui.el.modal.querySelectorAll("[data-buy]").forEach((b) => b.onclick = () => buy(g, s, b.dataset.buy));
    ui.el.modal.querySelectorAll("[data-play]").forEach((b) => b.onclick = () => play(g, s, b.dataset.play));
    const l = ui.el.modal.querySelector(".shList"); if(l && msg) l.scrollTop = 0;
}

function buy(g, s, id){
    const it = s.items.find((x) => x.id === id); if(!it) return; const sv = g.sv, d = day(), price = priceOf(s, it, d), rec = recOf(sv, s), toy = s.kind === "toy" || s.kind === "goods";
    if(toy && rec[id] > 0) return play(g, s, id);
    if(!g.unlimited() && sv.coins < price){ g.sfx("boo"); return render(g, s, {e: "💦", t: "コインが たりないよ…（" + price + "円）", s: "スタンプを あつめると コインが もらえるよ。"}); }
    if(!g.unlimited()) sv.coins -= price; const before = triedOf(sv, s); rec[id] = (rec[id] || 0) + 1; g.sfx("coin"); try{ pfxBurst(g, "coin", s.x, s.z + 3.4, {y: 1.2}); if(toy) pfxBurst(g, "pop", s.x, s.z + 3, {y: 4}); }catch(_e){}
    let bonus = ""; if(before < s.items.length && triedOf(sv, s) >= s.items.length){ const k = toy ? "goodsDone" : "mealsDone"; const done = (sv[k] || (sv[k] = {})); if(!done[s.id]){ done[s.id] = true; sv.coins += 1000; bonus = "🎉 「" + s.name + "」の メニューを ぜんぶ ためした！ ボーナス +1000円"; g.sfx("stamp"); } }
    g.save(); try{ g.emit && g.emit("shop", {shop: s.id, item: id, coins: sv.coins}); }catch(_e){}
    render(g, s, {e: it.e, t: toy ? "「" + it.n + "」を かったよ！" : "いただきます！　" + it.say, s: (toy ? it.say + "　" : "") + (bonus || "")});
}

function play(g, s, id){
    const it = s.items.find((x) => x.id === id); if(!it) return; g.sfx("ok"); render(g, s, {e: it.e, t: it.say});
}
