// ===== 画面（HUD・会話・メニュー）。DOM だけ。エンジンには ふれない =====
import {medalUrl, inkUrl, openAlbum} from "./df-album.js";
import {ATTRACTIONS, SHOWN, STAMPS, AREA_NAMES, closedOf, DESC_NOW} from "./df-data.js";
import {waitMinutes, hasQueue, dayCurve, history, mood, fmtDate, jokeNote, fmtWait, started, daysSince, OPEN_H, LAUNCH} from "./df-wait.js";
const $ = (id) => document.getElementById(id);
export class UI{
    constructor(){
        this.dlg = null; this.modal = null; this.kp = null; this.toastT = null; this.lastArea = "";
        this.el = {hud: $("hud"), area: $("areaName"), stamps: $("hudStamps"), coins: $("hudCoins"), obj: $("hudObj"), prompt: $("prompt"), toast: $("toast"), dlg: $("dlg"), dname: $("dlgName"), dtext: $("dlgText"), modal: $("modal"), ride: $("rideHud"), rideName: $("rideName"), rideInfo: $("rideInfo"), frame: $("vehicle"), fade: $("fade"), cross: $("cross"), gfx: $("gfx")}; this.gfxKey = "";
    }
    bind(){ this.el.dlg.addEventListener("click", () => this.advance()); this.el.dlg.addEventListener("touchend", (e) => { e.preventDefault(); this.advance(); }); }
    busy(){ return !!(this.dlg || this.modal); }
    toast(t, ms){ const e = this.el.toast; e.textContent = t; e.classList.add("on"); clearTimeout(this.toastT); this.toastT = setTimeout(() => e.classList.remove("on"), ms || 3400); }
    area(n){ const e = this.el.area; e.textContent = n; e.classList.remove("show"); void e.offsetWidth; e.classList.add("show"); }
    hud(g){
        this.el.stamps.textContent = g.count() + " / " + STAMPS.length; this.el.coins.textContent = g.sv.coins + "円" + (g.unlimited() ? " ♾" : "");
        const o = g.objective(); if(this._mqN === undefined){ try{ this._mqN = matchMedia("(max-width:500px), (orientation:landscape) and (max-height:520px)"); }catch(_e){ this._mqN = null; } }   // せまい 画面は 地区名を はぶいた みじかい ことば（320px で 幅51px の たてならびに つぶれていた：2026-12-23。390px の たて・背の ひくい 横向きでも「更新」の 下に かくれた：2027-01-02）
        this.el.obj.textContent = o ? "▶ " + ((this._mqN && this._mqN.matches && o.short) || o.text) : "";
        const n = g.near; this.el.prompt.textContent = (!this.busy() && n && g.mode === "walk") ? "［E］ " + n.label : ""; this.el.prompt.classList.toggle("on", !!this.el.prompt.textContent);
        const ba = $("bAuto"); if(ba){ const on = !!g.auto.on; if(ba.dataset.on !== (on ? "1" : "0")){ ba.dataset.on = on ? "1" : "0"; ba.classList.toggle("on", on); ba.textContent = on ? "⏸ 自動中" : "▶ 自動"; } }
        this.el.cross.style.display = g.mode === "ride" && (g.ride.a.kind === "shoot" || (g.ride.A && g.ride.A.shoot)) ? "block" : "none";
    }
    // 会話
    say(name, lines, done){ this.dlg = {name, lines: lines.slice(), i: 0, done}; this.el.dlg.classList.add("on"); this.show(); }
    show(){ const d = this.dlg; this.el.dname.textContent = d.name; this.el.dtext.textContent = d.lines[d.i] + (d.i < d.lines.length - 1 ? "  ▼" : "  ■"); }
    advance(){ const d = this.dlg; if(!d) return; if(++d.i >= d.lines.length){ this.el.dlg.classList.remove("on"); this.dlg = null; d.done && d.done(); } else this.show(); }
    // えらぶ まど（案内人：詳しく聞く／入る／やめる）。 opts＝[[ことば, することor null], …]
    choice(name, text, opts){
        this.modal = {}; const m = this.el.modal; try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(_e){}
        m.innerHTML = "<div class='card'><h2>" + name + "</h2><p>" + text + "</p><div class='row'>" + opts.map((o, i) => "<button type='button' data-ch='" + i + "'>" + o[0] + "</button>").join("") + "</div></div>"; m.classList.add("on");
        const bs = [...m.querySelectorAll("[data-ch]")]; bs.forEach((b) => b.onclick = () => { const f = opts[+b.dataset.ch][1]; this.close(); if(f) f(); });
        // キーボード・コントローラー：やじるし（スティック）で えらんで、けってい キーで おす
        let cur = 0, held = false; const paint = () => bs.forEach((b, i) => b.style.outline = i === cur ? "3px solid #ffd27a" : "none"); paint();
        // 2026-12-30：ボタンは 横に ならぶのに、キーボードの ← → だけ 効かなかった（A/D・W/S は 効いた）。ほかの まどと 同じように ← → でも えらべる。
        this.modal.nav = (inp) => { const K = inp.K || {}, mx = inp.mx + (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0); const d = Math.abs(mx) > .5 ? Math.sign(mx) : Math.abs(inp.my) > .5 ? -Math.sign(inp.my) : 0; if(d && !held){ cur = (cur + d + bs.length) % bs.length; paint(); } held = !!d; if(inp.act) bs[cur].click(); };
    }
    // モーダル（メニュー・スタンプ帳・証明書・キーパッド）
    open(html, onClose){ this.modal = {onClose}; this.el.modal.innerHTML = "<div class='card'>" + html + "<div class='row'><button id='mClose'>とじる</button></div></div>"; this.el.modal.classList.add("on"); $("mClose").onclick = () => this.close(); try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(_e){} this.modal.nav = this.padNav(this.modal); }
    // コントローラー・キーボードで まどを そうさする：十字キー／スティックで ボタンを えらぶ・A（E）で おす・右スティックか、はしまで 行くと よみすすむ（2026-12-26：まえは メニュー・お店・瞬間移動などで、コントローラーでは なにも えらべなかった）
    padNav(mo){
        const root = this.el.modal; let cur = null, held = "", next = 0;
        const list = () => [...root.querySelectorAll("button")].filter((b) => !b.disabled && b.getClientRects().length);
        const boxes = () => [...root.querySelectorAll(".card, .card *")].filter((e) => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY));
        const seen = (b) => { const r = b.getBoundingClientRect(), y = r.top + r.height / 2; if(y < 0 || y > innerHeight) return false; for(let n = b.parentElement; n && n !== root; n = n.parentElement){ if(!/auto|scroll/.test(getComputedStyle(n).overflowY)) continue; const c = n.getBoundingClientRect(); if(y < c.top || y > c.bottom) return false; } return true; };
        const keyOf = (b) => { const d = b.dataset; return d.buy || d.play || d.m || d.s || d.tp || d.k || b.id || ""; };
        const select = (b) => { if(cur) cur.classList.remove("padsel"); cur = b || null; if(cur){ cur.classList.add("padsel"); cur.scrollIntoView({block: "nearest"}); this.padKey = keyOf(cur); } };
        // さいしょに えらぶ ボタン。 お店は「とじる」（会話の A を つづけて おしても、買いものに ならないように）。 ほかは 見えている いちばん はじめの ボタン
        const first = () => { const L = list(); const same = this.padKey && L.find((b) => keyOf(b) === this.padKey); if(same) return same; const x = root.querySelector("#mClose"); if(root.querySelector(".shList")) return x; const V = L.filter(seen); return V.find((b) => b !== x) || V[0] || null; };
        const scroll = (dy) => { const b = boxes().reverse().find((e) => dy > 0 ? e.scrollTop + e.clientHeight < e.scrollHeight - 2 : e.scrollTop > 2); if(!b) return false; b.scrollTop += dy; return true; };
        const move = (d) => {
            const dx = d === "r" ? 1 : d === "l" ? -1 : 0, dy = d === "d" ? 1 : d === "u" ? -1 : 0, step = dy * Math.max(70, Math.round(innerHeight * .25));
            if(!cur){ const f = first(); if(f) select(f); else if(dy) scroll(step); return; }
            const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e12;
            for(const b of list()){ if(b === cur) continue; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, along = dx ? x * dx : y * dy, across = dx ? Math.abs(y) : Math.abs(x); if(along <= 4) continue; const s = along + across * 2.2; if(s < bs){ bs = s; best = b; } }
            if(best && seen(best)) select(best); else if(dy && scroll(step)){ if(best && seen(best)) select(best); } else if(best) select(best);
        };
        return (inp) => {
            if(this.modal !== mo) return;
            if(cur && !cur.isConnected) cur = null;
            if(inp.pad && !cur){ const f = first(); if(f) select(f); }
            if(inp.ry) scroll(Math.round(inp.ry * 16));
            const K = inp.K || {}, mx = inp.mx + (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0), my = inp.my;
            const d = Math.abs(my) > .5 && Math.abs(my) >= Math.abs(mx) ? (my > 0 ? "u" : "d") : Math.abs(mx) > .5 ? (mx > 0 ? "r" : "l") : "", now = performance.now();
            if(d && (d !== held || now > next)){ next = now + (d !== held ? 420 : 140); move(d); }
            held = d;
            if(inp.act){
                const ae = document.activeElement; if(K.Enter && ae && ae.tagName === "BUTTON" && root.contains(ae)) return;   // ブラウザが そのまま おす ので、二重に おさない
                if(!cur){ const f = first(); if(f) select(f); return; }
                if(!seen(cur)){ cur.scrollIntoView({block: "nearest"}); return; }
                cur.click();
            }
        };
    }
    close(){ if(!this.modal) return; const m = this.modal; this.modal = null; this.padKey = ""; this.el.modal.classList.remove("on"); this.el.modal.innerHTML = ""; m.onClose && m.onClose(); }
    // 手荷物けんさ（X線）：にもつが ベルトコンベアを ながれる。おわると けっかが でる（とじると つぎへ）
    xray(items, done){
        const list = items.map((it, i) => "<span class='xrItem' style='animation-delay:" + (i * .38).toFixed(2) + "s'>" + it.e + "</span>").join("");
        this.open("<h2>🎒 手荷物けんさ（X線）</h2><div class='xrScreen'>" + list + "<span class='xrScan'></span><div class='xrBelt'></div></div><p class='xrRes' id='xrRes'>スキャン中… ピッ… ピッ…</p>", done);
        const m = this.modal; setTimeout(() => { if(this.modal !== m) return; const r = $("xrRes"); if(r) r.textContent = items.map((it) => it.e + it.n).join("・") + "　——ぜんぶ OK！ あぶない ものは ありません。"; }, 1000 + items.length * 380 + 2600);
    }
    // 瞬間移動：行き先（すべてのアトラクションの 入口）を えらぶ
    showTeleport(g, go){
        const groups = {}; g.tpList().forEach((a) => { (groups[a.area] = groups[a.area] || []).push(a); });
        let h = "<h2>🌀 瞬間移動</h2><p class='hint'>行き先を選ぶと、そのアトラクションの入口まで一しゅんで とぶよ。（✓＝スタンプ ずみ）</p><div class='tp'>";
        Object.keys(AREA_NAMES).forEach((k) => {
            if(!groups[k]) return;
            h += "<h3>" + AREA_NAMES[k] + "</h3><div class='tpg'>" + groups[k].map((a) => "<button type='button' data-tp='" + a.id + "'>" + (closedOf(a) ? "🚧 " : (g.sv.stamps[a.id] ? "✓ " : "")) + a.n + (closedOf(a) ? "（" + closedOf(a).kind + "）" : "") + "</button>").join("") + "</div>";
        });
        this.open(h + "</div>");
        this.el.modal.querySelectorAll("[data-tp]").forEach((b) => b.onclick = () => { const id = b.dataset.tp; this.close(); go(id); });
    }
    showStamps(g){
        const STAMPIMG = {cheese: "cheese_stamp", cosmo: "cos_stamp"}, CARDIMG = {cheese: "cheese_card", cosmo: "cos_card"};
        const rows = SHOWN.filter((a) => a.kind !== "show").map((a) => "<li class='" + (g.sv.stamps[a.id] ? "got" : "") + "'><b>" + (medalUrl(a.id) ? "<img src='" + medalUrl(a.id) + "' alt='' style='height:2.1em;vertical-align:middle;" + (g.sv.stamps[a.id] ? "" : "filter:grayscale(1) opacity(.4)") + "'>" + (g.sv.stamps[a.id] && inkUrl(a.id) ? "<img src='" + inkUrl(a.id) + "' alt='' style='height:2.1em;vertical-align:middle;margin-left:2px'>" : "") : (g.sv.stamps[a.id] ? "🏅" : "⬜")) + " " + a.n + (closedOf(a) ? " 🚧 " + closedOf(a).text : "") + "</b><small>" + AREA_NAMES[a.area] + " ／ " + (DESC_NOW[a.id] || a.desc) + "</small>" + (CARDIMG[a.id] ? "<img src='img/bld/" + CARDIMG[a.id] + ".webp' alt='' style='width:100%;max-width:320px;border-radius:10px;margin-top:4px'>" : "") + "</li>").join("");
        this.open("<h2>スタンプちょう　" + g.count() + " / " + STAMPS.length + "</h2><ul class='stamps'>" + rows + "</ul><p class='hint'>全部そろえると「全制覇しょうめいしょ」が もらえるよ。</p><p><button id='dfAlbumBtn' class='btn'>📖 ずかんを開く</button></p>");
        { const bt = this.el.modal.querySelector("#dfAlbumBtn"); if(bt) bt.onclick = () => openAlbum(this, g); }
    }
    // まち時間ひょう：いまの まち時間・きょうの うごき・導入（2026-11-26）いらいの へいきん・あなたの きろく
    showWaits(g, sort){
        sort = sort || "wait"; const now = new Date(), ok = started(now), sv = g.sv.waits || {};
        const rows = SHOWN.filter((a) => hasQueue(a.id)).map((a) => ({a, w: waitMinutes(a.id, now), h: history(a.id, now), c: dayCurve(a.id, now), my: sv[a.id]}));
        if(sort === "name") rows.sort((x, y) => SHOWN.indexOf(x.a) - SHOWN.indexOf(y.a)); else if(sort === "me") rows.sort((x, y) => ((y.my && y.my.n) || 0) - ((x.my && x.my.n) || 0)); else rows.sort((x, y) => x.w - y.w);
        const avg = (arr) => arr.length ? Math.round(arr.reduce((t, v) => t + v, 0) / arr.length) : 0, nowAvg = avg(rows.map((r) => r.w)), allAvg = avg(rows.map((r) => r.h.avg)), days = daysSince(now) + 1;
        let mn = 0, ms = 0; for(const k in sv){ mn += sv[k].n; ms += sv[k].sum; }
        const bar = (c) => { const cur = Math.min(c.length - 1, Math.max(0, now.getHours() - OPEN_H)); return "<span class='wbar'>" + c.map((v, i) => "<i" + (i === cur ? " class='cur'" : "") + " style='height:" + (Math.min(7, Math.max(0, Math.floor(v / 6 * 7.99))) + 1) * 12.5 + "%'></i>").join("") + "</span>"; };   /* 文字の ▁▂▃ は 字の はばが 広く、ほかの 列が 1文字ずつに つぶれた（2026-12-31） */
        const best = rows.filter((r) => r.w >= 0).slice(0, 3).map((r) => r.a.n.replace(/・/g, "")).join("・");
        const tr = rows.map((r) => { const [m, col] = mood(r.w), my = r.my; return "<tr><td style='text-align:left'><b>" + r.a.n + "</b></td><td style='color:" + col + ";font-weight:900'>" + (r.w > 0 ? fmtWait(r.w) : "0") + "<br><small>" + m + (jokeNote(r.w) ? "<br>" + jokeNote(r.w) : "") + "</small></td><td>" + bar(r.c) + "</td><td>" + Math.round(r.h.avg) + "ふん<br><small>さいだい " + r.h.max + "</small></td><td>" + (my ? my.n + "かい<br><small>へいきん " + Math.round(my.sum / my.n) + "ふん／さいご " + my.last + "</small>" : "<small>まだ</small>") + "</td></tr>"; }).join("");
        const btn = (k, t) => "<button data-s='" + k + "' style='margin:2px;padding:4px 10px" + (sort === k ? ";outline:2px solid #ffd27a" : "") + "'>" + t + "</button>";
        this.open("<h2>⏱ まち時間ひょう</h2><p class='hint'>" + fmtDate(now) + (ok ? "" : "<br>（2026年11月26日から はじまります。今は まち時間は ありません）") + "</p>"
            + "<p style='margin:4px 0'><b>今公園ぜんたいの へいきん：" + nowAvg + "ふん</b>　／　導入（2026-11-26）いらい " + days + "日ぶんの へいきん：<b>" + allAvg + "ふん</b></p>"
            + "<p style='margin:4px 0'>今一番すいている：" + best + "　／　あなたの きろく：ならんだ " + mn + "かい、へいきん " + (mn ? Math.round(ms / mn) : 0) + "ふん</p>"
            + "<div>" + btn("wait", "まち時間の みじかい じゅん") + btn("name", "アトラクション じゅん") + btn("me", "あなたの きろく じゅん") + "</div>"
            + "<div style='max-height:46vh;overflow:auto'><table class='wtbl' style='border-collapse:collapse;font-size:clamp(11px,2.3vw,14px);text-align:center'><thead><tr><th style='text-align:left'>アトラクション</th><th>今</th><th>今日の うごき<br><small>" + OPEN_H + "じ→23じ</small></th><th>導入いらい<br><small>へいきん</small></th><th>あなたの きろく</th></tr></thead><tbody>" + tr + "</tbody></table></div>"
            + "<p class='hint'>アトラクションは 24時間やっています。まち時間は プレーショーの時間も ふくめて、にんきの アトラクションが 6分、普通が 3分（すいている ものは 2分）。平日の夜21じ〜朝9じと、土日の夜20じ〜朝8じは 1分15秒です。キューラインでは「時短チケット」で とばせます：ぜんぶの アトラクションを ☑（全制覇）すると つかえます。</p>");
        this.el.modal.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => this.showWaits(g, b.dataset.s));
    }
    cert(g){
        const name = (new URLSearchParams(location.search).get("name")) || "あなた"; const d = new Date(); const ds = d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日";
        this.open("<div class='cert'><div class='ct'>全制覇<span style='display:inline-block'>しょうめいしょ</span></div><p class='cn'>" + name.replace(/[<>&]/g, "") + " さま</p><p>ドリーム・フロンティアの アトラクション全部（" + STAMPS.length + "こ）を制覇しました。<br>ここに その ゆうきと すきな気持ちを たたえます。</p><p class='cd'>" + ds + "　ドリーム・フロンティア</p><div class='are'>A R E</div></div>", () => this.toast("噴水の上で「A R E」が かがやいている…"));
    }
    keypad(check){
        let v = ""; this.open("<h2>きんこ</h2><div id='kpv' class='kpv'>_ _ _</div><div class='kp'>" + [1, 2, 3, 4, 5, 6, 7, 8, 9, "←", 0, "OK"].map((k) => "<button data-k='" + k + "'>" + k + "</button>").join("") + "</div><p class='hint'>3けたの ばんごう。 やかたの てがかりを おもいだそう。</p>");
        const upd = () => { $("kpv").textContent = (v + "___").slice(0, 3).split("").join(" "); };
        this.el.modal.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { const k = b.dataset.k; if(k === "←") v = v.slice(0, -1); else if(k === "OK"){ if(v.length === 3){ const ok = check(v); if(ok){ this.close(); return; } else { v = ""; } } } else if(v.length < 3) v += k; upd(); });
    }
    menu(g, cb){
        this.open("<h2>メニュー</h2><div class='mn'><button data-m='stamps'>🏅 スタンプちょう</button><button data-m='waits'>⏱ まち時間ひょう</button>" + (cb.tp ? "<button data-m='tp'>🌀 瞬間移動</button><button data-m='auto'>" + (g.auto.on ? "⏸ 自動を 止める" : "▶ 自動で あそぶ") + "</button>" : "") + "<button data-m='pystats'>📊 らいえん分析（Python）</button><button data-m='help'>🎮 そうさ説明</button><button data-m='snd'>🔊 おと：" + (cb.sndOn() ? "ON" : "OFF") + "</button><button data-m='bgms'>🎼 BGM：" + cb.bgmStyleLabel() + "</button><button data-m='q'>🖼 がしつ：" + cb.quality() + "</button><button data-m='diag'>🛠 しんだん（おかしい時）</button><button data-m='save'>💾 セーブ</button><button data-m='reset'>🗑 はじめから</button>" + (cb.back ? "<button data-m='back'>↩ ARE QUEST 2 に もどる</button>" : "") + "</div><p class='hint'>ひょうじ中の えんじん：" + cb.engine() + "</p>");
        this.el.modal.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => { const m = b.dataset.m; this.close(); cb[m] && cb[m](); });
    }
    help(){ this.open("<h2>そうさ説明</h2><ul class='help'><li><b>T</b>（または 🌀ボタン）瞬間移動：行き先を選ぶと入口まで とぶ／<b>P</b>（または ▶ボタン）自動：歩いて つぎつぎ アトラクションに のってくれる</li><li>PC：<b>W A S D</b>（または ↑↓）いどう／<b>← →</b> 向きを かえる／<b>Shift</b> はしる</li><li>マウスで 見渡すとき：⚙ の「マウスで見渡す」を オン（はじめは オフ。オンに すると 画面の クリックで ロック）</li><li><b>E</b>（または Space）しらべる・乗る・話す・はっしゃ</li><li>のりもの中：<b>Fn</b>（または「おりる」ボタン）で おりる（パソコンで Fn が きかない時は <b>M</b> か <b>Insert</b>）／<b>← →</b> で まわりを見る（「マウスで見渡す」が オンなら マウスでも）</li><li>スカイ・ライナー（ランダムコースターで 出る）：<b>W</b> かそく ／<b>S</b> ブレーキ。</li><li><b>Fn / M</b> メニュー</li><li>スマホ：左の スティック いどう／画面ドラッグ視点／右の ボタン</li><li>コントローラー：左スティック いどう／右スティック 視点／<b>A</b> しらべる・乗る／<b>B</b> はしる／<b>X</b> おりる／<b>＋</b> メニュー。メニューや お店は 十字キーで えらんで <b>A</b>、<b>B</b> で とじる</li></ul>"); }
    // のりもの
    rideStart(a){ document.body.classList.add("riding"); this.el.ride.classList.add("on"); this.el.rideName.textContent = a.n; this.el.frame.className = "veh-" + (a.vehicle || a.kind || a.mode || ""); if(!this._quiet) this.dissolve(800); this.toast(a.n + "！  （" + (document.body.classList.contains("touch") ? "「おりる」／Fn" : "Fn か M キー") + " で降りる）", 2600); }
    rideSet(R, a){ if(R.xm){ this.el.rideInfo.textContent = R.xm.hud ? R.xm.hud(R) : ""; return; } if(a.kind === "coaster"){ this.el.rideInfo.textContent = R.hud || ""; this.gfx(R.gfx); return; } let s = ""; if(a.kind === "track") s = "スピード " + Math.round((R.v || 0) * 3.6) + " km/h" + (a.laps > 1 ? "　周 " + (R.lap + 1) + "/" + a.laps : ""); else if(a.kind === "shoot") s = "ヒット " + R.hits + "　のこり " + Math.max(0, Math.ceil(a.dur - R.t)) + "びょう"; else if(a.kind === "drop") s = R.t < 9 ? "じょうしょう中…" : "…"; else if(a.mode === "balloon" || a.mode === "horse") s = (R.lap1 ? "✓ 1しゅう たっせい" : "1しゅうまで " + Math.min(99, Math.round((R.ang || 0) / 6.2832 * 100)) + "%") + "　のこり " + Math.max(0, Math.ceil((R.lim || a.dur) - R.t)) + "びょう" + (a.mode === "balloon" ? "　W/S で たかさ" : ""); else s = "のこり " + Math.max(0, Math.ceil((a.dur || 0) - R.t)) + "びょう"; this.el.rideInfo.textContent = s; }
    // 画面の くろ（ふぇーど／G で まわりが くらくなる）
    gfx(o){ const e = this.el.gfx; if(!e) return; const f = o ? Math.round(o.fade * 50) / 50 : 0, v = o ? Math.round(o.vig * 50) / 50 : 0, k = f + "," + v; if(k === this.gfxKey) return; this.gfxKey = k;
        e.style.background = (f || v) ? "radial-gradient(ellipse at 50% 50%, rgba(0,0,0," + f + ") 0%, rgba(0,0,0," + f + ") " + Math.round(62 - v * 40) + "%, rgba(0,0,0," + Math.max(f, v) + ") 100%)" : "none"; }
    rideEnd(){ this.gfx(null); document.body.classList.remove("riding"); this.el.ride.classList.remove("on"); this.el.frame.className = ""; this.fade(); }
    fade(){ if(this._quiet) return; const f = this.el.fade; f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }
    dissolve(ms){ try{ return !!(window.__dfXfade && window.__dfXfade(ms)); }catch(_e){ return false; } }   // 2026-12-22：暗くしないで、直前の 景色が そのまま とけて 次の景色に なる（切りかえ用）
}
