// ===== ドリーム・フロンティア：起動 =====
//  描画エンジンの きめかた：  Three.js（vendor/three に 公式ファイルが あれば）→ だめなら 自作 WebGL2（外部ライブラリなし）
//  ?engine=gl2 で WebGL2 版を 強制 ／ ?engine=three で Three.js 版を 強制（失敗したら 理由を 表示）
import {DF} from "./config.js";
import {buildWorld} from "./df-world.js";
import {Game} from "./df-game.js";
import {UI} from "./ui.js";
import {Controls} from "./controls.js";
import {Snd} from "./audio.js";
import {ATTRACTIONS, SHOWN, STAMPS} from "./df-data.js";
import {STAGE_LAYERS} from "./df-stages.js"; import {INT_LAYERS} from "./df-x-shopint.js";
import {preloadTexImages} from "./textures.js";
import {preloadProps, loadLateProps} from "./df-props.js";
import {registerPanels} from "./df-x-aigaku-panels.js";
import {registerPanels as registerMeijiPanels} from "./df-x-meiji-panels.js";
import {registerPanels as registerKikiPanels} from "./df-x-kiki-panels.js";
import {registerPanels as registerShokuPanels} from "./df-x-shoku-panels.js";
import {registerPanels as registerDevilPanels} from "./df-x-devil-panels.js";
import {seasonFxInit} from "./df-x-seasonfx.js";

const $ = (id) => document.getElementById(id);
const info = window.__dfInfo = {backend: null, threeStatus: "未確認", tried: []};
const setLoad = (t) => { const e = $("loadMsg"); if(e) e.textContent = t; };
const params = new URLSearchParams(location.search);
if(window.__dfTouch || ("ontouchstart" in window) || navigator.maxTouchPoints > 0) document.body.classList.add("touch");

function freshCanvas(){ const old = $("view"), c = old.cloneNode(false); old.replaceWith(c); return c; }
async function pickBackend(world){
    const want = params.get("engine") || "auto"; let B = null;
    if(want !== "gl2"){
        setLoad("Three.js を さがしています…");
        try{
            const eng = await import("./engine.js"); info.tried = eng.source.tried; info.threeStatus = "読みこみ OK（r" + eng.source.revision + "）— ただし 動作確認は 実機でのみ";
            const m = await import("./backend-three.js"); B = await m.create($("view"), {}); B.setScene({layers: world.layers, models: world.models, props: world.props});
            info.backend = "Three.js r" + eng.source.revision;
        }catch(e){
            info.tried = (e && e.tried) || info.tried; info.threeStatus = "使えませんでした → WebGL2 版に きりかえ：" + ((e && e.message) || e); console.warn("[DF] Three.js 版を 使えません:", e);
            try{ const bad = $("view"); const gl = bad.getContext && null; }catch(_e){}
            B = null; freshCanvas();
        }
        if(!B && want === "three"){ throw new Error("Three.js 版を 強制しましたが 使えません：" + info.threeStatus); }
    } else info.threeStatus = "?engine=gl2 で WebGL2 版を 指定";
    if(!B){ setLoad("WebGL2 版で じゅんび中…"); const m = await import("./backend-gl2.js"); B = await m.create($("view"), {}); B.setScene({layers: world.layers, models: world.models, props: world.props}); info.backend = "WebGL2（自作・外部ライブラリなし）"; }
    return B;
}

async function main(){
    const ui = new UI(); ui.bind(); Snd.init(); setLoad("きや たてものの 絵を よみこんでいます…"); await Promise.all([preloadTexImages(6000), preloadProps(8000)]); try{ registerPanels(); registerMeijiPanels(); registerKikiPanels(); registerShokuPanels(); registerDevilPanels(); }catch(e){ console.warn(e); } try{ (await import("./df-panel-fix.js")).fixPanels(); }catch(e){ console.warn(e); }   /* 資料の画面の 見た目の 直し。読めなくても ゲームは 始まる */ const world = buildWorld(); const B = await pickBackend(world);
    const controls = new Controls($("view"), document.body);
    // 2026-12-31：マウスや 指で おした ボタンに 選択（フォーカス）が のこると、あとで Enter を おしたとき、ブラウザが そのボタンを もう一度 おしていた
    //  （▶ 自動を 止めたあと、Enter で 案内人に 話しかけると、また 自動が はじまる など）。クリックの あとは 選択を はずす（キーボードで おした時は detail が 0 なので そのまま）。
    addEventListener("click", (e) => { if(!e.detail) return; const b = e.target && e.target.closest && e.target.closest("button"); if(b) setTimeout(() => { if(document.activeElement === b) b.blur(); }, 0); }, true);
    const q = {levels: [["ひくい", .55], ["ふつう", .8], ["たかい", 1]], i: params.get("q") ? +params.get("q") : (matchMedia("(pointer:coarse)").matches ? 0 : 2)};
    let adapt = 1;   // 自動で 解像度を さげる 倍率（重いとき 0.5 まで）
    const resize = () => { const dpr = Math.max(1, window.devicePixelRatio || 1), qualityScale = q.levels[q.i][1] * adapt; B.resize(Math.floor(innerWidth), Math.floor(innerHeight), qualityScale * (B.name === "webgl2" ? Math.min(dpr, 2) : 1)); };
    addEventListener("resize", resize); resize();
    const inEmbed = window.parent !== window;
    const game = new Game(world, ui, {emit: (ev, d) => { if(inEmbed){ try{ parent.postMessage({source: "dream-frontier", ev, data: d}, "*"); }catch(e){} } }, sfx: (n) => Snd.sfx(n), zone: () => Snd.setBgm(game.bgmKey()), ride: (o) => Snd.ride(o), clack: (v, c) => Snd.clack(v, c), rideEnd: () => Snd.rideStop()});
    // ほかの端末の記録を 受け取った時（同じタブ）と、ほかのタブが 保存した時：手元の記録を 読み直す（df-game.js adoptSave）
    addEventListener("are-data-synced", (e) => { if(e.detail && e.detail.names && e.detail.names.indexOf(DF.saveKey) >= 0) game.adoptSave(); });
    addEventListener("storage", (e) => { if(e.key === DF.saveKey) game.adoptSave(); });
    $("engineTag").textContent = "描画: " + info.backend + "　v" + DF.version;
    window.__df = {game, B, ui, controls, info, world, att: ATTRACTIONS};
    // 2026-12-23：ハブ共通の ひとこと吹き出し（#areQuip・画面の 下はし）が、乗車中の「おりる」ボタンや 会話の 文字に かさなっていた（スマホ 390x844・320x568 で 確認）。DF では 自前の 通知（toast）で 出す。歩いているとき以外（乗る・乗車中・降りる・会話中・メニュー中）と、［E］の ひょうじが 出ているときは 出さない。
    window.__dfQuip = (text) => { if(game.mode !== "walk" || ui.busy() || ui.el.prompt.classList.contains("on")) return; ui.toast(text, 3600); };   // boot.js の AREQuip.onSay が ここへ つなぐ（読みこみ中は まだ ない＝出さない）
    try{ ui.el.stamps.textContent = game.count() + " / " + STAMPS.length; ui.el.coins.textContent = game.sv.coins + (game.unlimited() ? " ♾" : ""); }catch(_e){}   // よみこみ中も ほんとうの スタンプの かずを 出す（まえは「0 / 26」の ままだった・2026-12-13）
    const menuCb = {tp: () => openTp(), auto: () => toggleAuto(), stamps: () => ui.showStamps(game), waits: () => ui.showWaits(game), pystats: () => { if(window.DfStats) window.DfStats.showPanel(); }, help: () => ui.help(), snd: () => { Snd.setOn(!Snd.isOn()); ui.toast("おと：" + (Snd.isOn() ? "ON" : "OFF")); }, sndOn: () => Snd.isOn(), bgmStyleLabel: () => Snd.bgmStyleLabel(), bgms: () => { ui.toast("BGM：" + Snd.cycleBgmStyle()); }, bgmVolume: () => Snd.getVol(), seVolume: () => Snd.getSeVol(), setBgmVolume: (v) => Snd.setVol(v), setSeVolume: (v) => Snd.setSeVol(v), q: () => { q.i = (q.i + 1) % 3; resize(); ui.toast("がしつ：" + q.levels[q.i][0]); }, quality: () => q.levels[q.i][0], diag: () => window.__showDiag && window.__showDiag(), save: () => { game.save(); ui.toast("セーブしました"); }, reset: () => ui.choice("はじめから", "本当に はじめから やりなおしますか？", [["やめる", null], ["はじめから やりなおす", () => { game.reset(); location.reload(); }]]), engine: () => info.backend, back: inEmbed ? () => parent.postMessage({source: "dream-frontier", ev: "exit"}, "*") : null};
    // 瞬間移動（🌀／Tキー）・オートプレイ（▶／Pキー）
    const openTp = () => { if(!started) return; if(game.mode !== "walk"){ ui.toast("のりものを おりてから つかってね"); return; } if(ui.busy()) return; ui.showTeleport(game, (id) => game.teleport(id)); };
    const toggleAuto = () => { if(!started) return; if(ui.modal || ui.dlg) return; game.setAuto(!game.auto.on); };
    const bTp = $("bTp"), bAuto = $("bAuto");
    if(bTp) bTp.addEventListener("click", openTp);
    if(bAuto) bAuto.addEventListener("click", toggleAuto);
    addEventListener("keydown", (e) => { if(e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return; if(e.code === "KeyT") openTp(); else if(e.code === "KeyP") toggleAuto(); });
    addEventListener("keydown", (e) => { if(e.repeat || e.code !== "Delete" || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return; if(started && game.secretSkip()) e.preventDefault(); });   // 裏技（ヒントは ださない）
    controls.onTripleExit = () => { if(started) game.secretSkip(); };   // スマホ：「おりる」すばやく3回 ＝ Delete と おなじ
    window.__dfTp = openTp;
    seasonFxInit(game);
    let emaDt = .016, frames = 0, good = 0;
    let last = performance.now(), started = false, acc = 0, curStage = null, curShop = null, lastBgm = null;
    const syncStage = (sg) => { if(sg !== curStage){ if(curStage) for(const id of STAGE_LAYERS[curStage] || []) B.setHidden(id, true); if(sg) for(const id of STAGE_LAYERS[sg] || []) B.setHidden(id, false); curStage = sg; B.qOnly = !!(sg && (sg === "qline" || sg === "qya" || sg.indexOf("ql_") === 0)); if(B.showProps) B.showProps(!sg || sg === "qline" || sg === "qya" || sg === "aigaku" || sg === "meiji" || sg === "kiki" || sg === "shoku" || sg === "devil" || sg.indexOf("ql_") === 0); } };   // ステージの 見える・見えない の きりかえ（毎フレーム）。テスト用に window.__df.syncStage() でも よべる（コマ送りの テストでは rAF が まわらない ため）
    window.__df.syncStage = () => syncStage(game.stageName());
    // 2026-12-22：場面が かわる ときに 画面を 暗くしない。直前の 1コマを 重ねて、ゆっくり とかして 次の景色に する（ディゾルブ）。
    //  切りかえの 直前に（まだ 古い 世界の まま）最後の 1コマを もう一度 描いて 写しとる。
    let lastFa = null, xfT = -1e9; const xf = $("dfXf"), xfx = xf ? xf.getContext("2d") : null;
    window.__dfXfade = function(ms){
        if(!xf || !xfx || !lastFa) return false; const nowT = performance.now(); if(nowT - xfT < 120) return true; xfT = nowT;   // おなじ きりかえで 2回 よばれても 1回
        try{ B.frame(lastFa[0], lastFa[1], lastFa[2], lastFa[3]); const cv = $("view"); if(xf.width !== cv.width || xf.height !== cv.height){ xf.width = cv.width; xf.height = cv.height; } xfx.drawImage(cv, 0, 0); }catch(_e){ return false; }
        // 2027-01-01：⚙の「動きを へらす」「省エネ」は transition を 一瞬に するので、とかしが 急な 切りかえに なっていた。ここは 「!important」で 指定して 守る（色が うすく なるだけで、うごきは ない）
        xf.style.setProperty("transition", "none", "important"); xf.style.opacity = "1"; void xf.offsetWidth; xf.style.setProperty("transition", "opacity " + (ms || 900) + "ms ease-in-out", "important");
        requestAnimationFrame(() => requestAnimationFrame(() => { xf.style.opacity = "0"; })); return true;
    };
    // はじめての 案内・らいえん分析は DF の まど（ui.modal）では ないので、コントローラーでも とじられるように ここで あつかう
    const sideCard = () => { const t = $("areTips"); if(t && !t.hidden) return t.querySelector(".ok"); const p = $("pystatsPanel"); return p && p.style.display === "flex" ? p.querySelector("#pystatsClose") : null; };
    // 2026-12-30：スマホは、ほかの アプリに 切りかえた あとなどに 3Dの 表示（WebGL）が 失われる ことが ある。
    //  まえは 空色だけの 画面に なって 説明も なく、乗りものは 裏で 進みつづけた。自作 WebGL2 版は、表示が もどっても 空色のままだった。
    //  失われている あいだは ゲームを 止める。Three.js 版は もどれば そのまま つづき。3秒 もどらない時と、作り直せない時は「読み込み直す」を 出す。
    let gpuLost = false, gpuTimer = 0, gpuBox = null;
    const gpuNotice = () => {
        if(gpuBox) return;
        gpuBox = document.createElement("div"); gpuBox.id = "dfGpuLost"; gpuBox.setAttribute("role", "alertdialog");
        gpuBox.innerHTML = '<p><b>画面の 表示が 止まりました</b></p><p>下の ボタンで 読み込み直してね。<br>スタンプや おかねは のこります。</p><button type="button">読み込み直す</button>';
        document.body.appendChild(gpuBox); const rb = gpuBox.querySelector("button"); rb.onclick = () => location.reload(); rb.focus();
    };
    { const cv = $("view");
      cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); gpuLost = true; clearTimeout(gpuTimer); gpuTimer = setTimeout(gpuNotice, 3000); });
      cv.addEventListener("webglcontextrestored", () => { clearTimeout(gpuTimer); if(B.name === "webgl2"){ gpuNotice(); return; } gpuLost = false; if(gpuBox){ gpuBox.remove(); gpuBox = null; } }); }
    // 2026-12-31：⚙（共通せってい）・📅 ひづけ・📥 オフライン準備の まどは、ゲームの キーを 受け取らない。まえは 開いた まま メニューキー（コントローラーの ＋・B）を おすと、
    //  まどは 閉じずに、下の 乗りものを おりて しまった。開いて いる ときは、まどを とじる だけに する。
    const closeSidePanels = () => {
        let hit = false;
        const dp = $("dfDatePanel"); if(dp && dp.classList.contains("open")){ dp.classList.remove("open"); const db = $("dfDateBtn"); if(db) db.setAttribute("aria-expanded", "false"); hit = true; }
        const off = $("areOffPanel"); if(off){ const all = off.querySelectorAll("button"); if(all.length) all[all.length - 1].click(); if(off.isConnected) off.remove(); hit = true; }   // さいごの ボタン＝とじる（保存中なら 止める）
        const gx = document.querySelector('#arePanel [data-k="x"]'); if(gx){ gx.click(); hit = true; }
        return hit;
    };
    function frame(now){
        requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; if(gpuLost){ const i = controls.read(); if(gpuBox && i.act) location.reload(); return; } if(!started) { B.frame({eye: [0, 12, 40], yaw: Math.PI + Math.sin(now / 6000) * .5, pitch: -.12, fov: 65}, game.env(), game.dyn(now / 1000), now / 1000); return; }
        // 2026-12-25：スマホで「横向きに してね」の 画面が かぶさっている間は、ゲームを 進めない。まえは 下で 乗りものや プレーショーが 進みつづけ、見られない 場面が できた。
        //   向きを もどすと、止まった ところから つづく（last は 上で 更新するので、時間の 飛びは ない）。押した ボタンは ためない（読みすてる）。
        if(document.body.classList.contains("are-orient-bad")){ controls.read(); return; }
        let inp = controls.read(dt); controls.wantClickAct = !!(game.mode === "ride" && game.ride && (game.ride.a.kind === "shoot" || (game.ride.A && game.ride.A.shoot) || (controls.locked && game.ride.ask && !game.ride.ask.done)));   /* 2027-01-02：ドラマ型の「A・タップ」の ボタンは、マウスで見渡すの ロック中は おせないので、クリックを そのまま うけつける */
        { const sc = sideCard(); if(sc){ if(inp.act || inp.act2 || inp.esc || inp.back) sc.click(); inp = {mx: 0, my: 0, lx: 0, ly: 0}; } }
        if((inp.esc || inp.back) && closeSidePanels()){ inp.esc = false; inp.back = false; }
        if(inp.esc && game.mode === "ride" && game.auto.on && !ui.modal){ for(let i = 0; i < 40 && ui.dlg; i++) ui.advance(); }   // 2026-12-21：じどうで のっている ときも Insert（メニューキー）で おりられる（せりふの 表示中でも すぐ）
        if(ui.modal){ if(inp.esc || inp.act2 || inp.back) ui.close(); else if(ui.modal.nav) ui.modal.nav(inp); inp = {mx: 0, my: 0, lx: 0, ly: 0}; }
        else if(ui.dlg){ if(inp.act || inp.act2 || inp.esc || (controls.locked && inp.P && inp.P.LockClick)) ui.advance(); inp = {mx: 0, my: 0, lx: 0, ly: 0}; }   /* 2027-01-02：「マウスで見渡す」で ロック中は、会話の わくを クリックできないので、クリックでも 送る */
        else if(game.mode === "walk" && inp.esc){ ui.menu(game, menuCb); inp = {mx: 0, my: 0, lx: 0, ly: 0}; }
        game.update(dt, inp); ui.hud(game);
        { const si = game.inShop ? game.inShop.id : null; if(si !== curShop){ if(curShop) for(const id of INT_LAYERS[curShop] || []) B.setHidden(id, true); if(si) for(const id of INT_LAYERS[si] || []) B.setHidden(id, false); curShop = si; } }
        const sg = game.stageName(); syncStage(sg);
        { const rid = game.mode === "ride" && game.ride && game.ride.a ? game.ride.a.id : null; if(rid !== window.__dfRailId){ window.__dfRailId = rid; for(const k of ["mine", "sky"]) try{ B.setHidden("rail_" + k, rid !== k); }catch(_e){} } }   // マイン・スカイの レールは のっている あいだだけ 見せる（2026-12-20）
        if(window.__dfYarVis) window.__dfYarVis(B, sg);   // やりすぎアドベンチャーの もよう（3つ）の きりかえ
        if(sg === "cheese" && window.__dfRoomVis){ const rv = game.ride && game.ride.V; window.__dfRoomVis(B, rv && rv.k != null ? rv.k : -1); }   // のっている へや いがいは かくす（となりの みちが みえない）   // 新アトラクションの 舞台は のっている あいだだけ 見せる
        const bk = game.bgmKey(); if(bk !== lastBgm){ lastBgm = bk; Snd.setBgm(bk); } Snd.scopeTick && Snd.scopeTick();
        // 重い とき（40fps を 下回る）は 解像度を すこしずつ さげ、軽く なれば ゆっくり もどす（ラグの 自動ほせい・2026-12-09）。
        //  2026-12-22：resize は 描画バッファを からに するので、かならず 描く「まえ」に する（あとに すると その 1フレームが ぜんぶ 空いろの ちらつきに なる）
        if(!document.hidden && dt < .09){ emaDt = emaDt * .94 + dt * .06; frames++; if(frames % 90 === 0){ if(emaDt > .026 && adapt > .5){ adapt = Math.max(.5, adapt - .08); good = 0; resize(); } else if(emaDt < .0185){ if(++good >= 8 && adapt < 1){ adapt = Math.min(1, adapt + .04); good = 0; resize(); } } else good = 0; } }
        { let cam = game.camera(); if(lastFa && !Number.isFinite(cam.eye[0] + cam.eye[1] + cam.eye[2] + cam.yaw + cam.pitch)) cam = lastFa[0];   /* 2026-12-23：まれに 1コマだけ カメラが NaN に なっても 画面を 空に しない（前の コマの カメラを つかう） */
            const fa = [cam, game.env(), game.dyn(game.t), game.t]; B.frame(fa[0], fa[1], fa[2], fa[3]); lastFa = fa; }
        acc += dt; if(acc > 1){ acc = 0; window.__dfFps = Math.round(1 / Math.max(dt, .001)); }
    }
    requestAnimationFrame(frame);
    const btn = $("startBtn"); btn.style.display = "inline-block"; setTimeout(loadLateProps, 200); setLoad(game.count() ? "つづきから あそべます（" + game.count() + "/" + STAMPS.length + "）" : "じゅんび かんりょう！"); $("loadEngine").textContent = "えんじん：" + info.backend + (info.backend.indexOf("WebGL2") === 0 && info.threeStatus.indexOf("使えません") >= 0 ? "（Three.js は 使えなかったので 代わりに 自作 WebGL2 で うごいています）" : "");
    const go = () => { if(started) return; started = true; Snd.setBgm(game.bgmKey()); Snd.resume(); Snd.startBgm(); /* 曲を さきに 決めてから 音を ならしはじめる（ぎゃくだと はじめの 1回だけ つかわない 曲 town.mp3 を 読みこんでいた。2026-12-25） */ $("loading").classList.add("off"); window.__dfStarted = true; last = performance.now(); controls.read(); /* はじめるのに おした A・Enter は 会話を すすめない */ if(!game.sv.played && !game.count()) ui.say("ナビ", ["ようこそ、ドリーム・フロンティアへ！", ...(game.entry ? ["ここは パークの 入口。 まっすぐ すすんで「荷物検査」→「入園ゲート」の じゅんに とおろう。 ちかくに くると 出る ボタン（Eキー／タップ）で すすめるよ。"] : []), "パークには " + STAMPS.length + "この アトラクションが あるよ。ぜんぶ のって スタンプを あつめよう！", "ふわふわ ういている ほしが つぎの もくてきちへ あんないするよ。まずは 広場の みんなに はなしかけてみよう。"]); game.zone = null; };
    btn.onclick = go; addEventListener("keydown", (e) => { if(!started && (e.code === "Enter" || e.code === "Space")) go(); });
    if(params.get("auto") === "1") go();
    // ゲームパッド：Aボタン（下・右）か＋で「あそぶ！」
    let padHeld = false;
    const padStart = () => { if(started) return; try{ const down = [...((navigator.getGamepads && navigator.getGamepads()) || [])].some((gp) => gp && gp.connected && [0, 1, 9].some((i) => gp.buttons[i] && gp.buttons[i].pressed)); if(down && !padHeld){ const sc = sideCard(); if(sc) sc.click(); else { go(); return; } } padHeld = down; }catch(_e){} requestAnimationFrame(padStart); };
    padStart();
    if(window.__dfBootReady) window.__dfBootReady(); else window.__dfBoot = "ready";   // 8びょう すぎて 出ていた 診断画面も ここで けす
}
main().catch((e) => { console.error(e); window.__bootErrors && window.__bootErrors.push("起動エラー: " + (e && e.message)); setLoad("起動に しっぱいしました：" + ((e && e.message) || e)); const l = $("loadEngine"); if(l) l.textContent = "→ 画面の 「しんだん」ボタンで げんいんを しらべられます"; const b = $("diagBtn"); if(b) b.style.display = "inline-block"; setTimeout(() => window.__showDiag && window.__showDiag(), 400); });
