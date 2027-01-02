// ===== ゲームロジック（描画エンジンに よらない）=====
import {rideSeasonDyn, rideSideDyn} from "./df-x-seasonfx.js";
import {DF} from "./config.js";
import {bridgeOn, bridgeDyn, BRIDGE_IN_SEC, rideSeat, tunnelCovers} from "./df-x-station.js";
import {parkSeasonDyn} from "./df-x-park-season.js";   // のりば ⇔ のりもの の つなぎトンネル
import {DOCKS, veilTo, veilStep, envMix, wheelState, pushGondola} from "./df-x-dock.js";   // 歩いて 乗りこむ（ムーンシップ・観覧車）
import {TICKET_COST, yen} from "./df-xlib.js";
import {closedOf, GUIDES, ZONES, AREA_NAMES, GO, zoneAt, ATTRACTIONS, SHOWN, STAMPS, ATTR_VER, byId, QUARTET, BOAT_PTS, EZ} from "./df-data.js";
import {dfNow} from "./df-date.js";
const paradeNextText = (sec) => { const m = Math.ceil(sec / 60); return m >= 120 ? "あと " + Math.floor(m / 60) + "時間 " + (m % 60) + "ふんご" : m >= 60 ? "あと 1じかん " + (m % 60) + "ふんご" : "あと " + m + "ふんご"; };
import {ATTR_HASH} from "./df-attr-ver.js";   // 自動生成（tools/gen-attrver.js）：アトラクションを 更新すると ハッシュが かわる
import {waitMinutes, hasQueue, started as waitStarted, fmtWait} from "./df-wait.js";
import {aheadDyn, pathPose} from "./df-ahead.js";
import {yawOf, pitchOf} from "./df-path.js";
import {navRoute, gridRoute} from "./df-nav.js";
import {pathOf} from "./df-world.js";
import {coasterInit, coasterUpdate, coasterCamera, stageName, rideTotal} from "./df-ride.js";
import {annTick, annEnd, annHas} from "./df-announce.js";
import {ghostDyn} from "./df-ghost.js"; import {ghostPre} from "./df-x-ghostpre.js";
import {fxFlash} from "./df-voice.js";
import {wvTick, wvSay} from "./df-walkvoice.js";
import {stageDyn} from "./df-stages.js";
import {spriteReady} from "./df-sprites.js";
import {bootDfWasm} from "./df-wasm.js";
import {X} from "./df-extra.js";
import {BoardScene, boardInfo, DismountScene, dismountInfo} from "./df-board.js";
import {pfxBurst} from "./df-x-parkfx.js"; import {SHOPS, SHOP_R, KIND_LABEL, bagOf} from "./df-x-shops.js"; import {openShop} from "./df-shop-ui.js"; import {enterShop, exitShop, shopMove, shopScan, shopDyn, shopOut, INT as SHOPINT} from "./df-x-shopint.js";
// どうぶつ・おばけ・ほしのこ：絵（img/chara/<名前>_f|r|l|b.webp）が そろって いれば 絵で、なければ 今までの 手作りの 3D モデルで 出す
const SPRITE_MODELS = {giraffe: 0, elephant: 0, fluffy: 0, lion: 0, ghost: .3, starkid: 0};   // 値：絵の 足もとを ずらす 高さ（モデルの 原点が 足もとでは ないもの）
const WALK_FOG = {center: [42, 105], grove: [22, 76], lagoon: [32, 95], yarisugi: [34, 95]};   // あるく ときの きり（ちかく, とおく）。のりものの なかは そのまま

const lerpv = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
const CODE = "427";

// ---- 移動・当たり判定・シューティング判定の C++(WebAssembly) コア ----
// index.html が <script src="js/dreamfrontier.wasm.js"> で先に読みこみ、グローバルに
// DreamFrontierModule を置く。読みこみは非同期なので、まだ準備できていない間（または
// 失敗した時）は、Game.move() などが自動で 元のJS実装にフォールバックする。
// モジュールの instantiate 自体は js/df-wasm.js が 1回だけ行う（df-coaster.js とも共有）。
const DFW = {mod: null, ready: false, failed: false};
const SHOOTW = {mod: null, ready: false};
bootDfWasm().then((M) => {
    DFW.mod = M;
    DFW.resetSolids = M.cwrap("df_reset_solids", null, []);
    DFW.addSolid = M.cwrap("df_add_solid", "number", ["number", "number", "number"]);
    DFW.setBounds = M.cwrap("df_set_bounds", null, ["number", "number", "number", "number"]);
    DFW.move = M.cwrap("df_move", "number", ["number", "number", "number", "number"]);
    DFW.ready = true;
    SHOOTW.mod = M;
    SHOOTW.buf = M.cwrap("df_shoot_buf", "number", []);
    SHOOTW.pick = M.cwrap("df_shoot_pick", "number", ["number", "number", "number", "number", "number", "number", "number"]);
    SHOOTW.ready = true;
}, () => { DFW.failed = true; });
// セーブの ひっこし（2026-11-29）：むかしの「コスモ・クルーズ」は なくなり、「コスモクルーズ・ミッション」(cosmo2) が「コスモクルーズ」(cosmo) に なった。
//   スタンプは ミッションの ぶんを ひきつぎ、むかしの ぶんは けす。（mig1 で 1回だけ）
export const __migrate = (sv) => migrate(sv);
function migrate(sv){
    // アトラクションが 更新（ATTR_VER が ふえた）されたら、その ぶんの ✓（スタンプ）だけ はずす。あたらしく あそんでもらう ため
    { const SV = sv.stampVer || (sv.stampVer = {}); for(const id of Object.keys(ATTR_VER)){ if((SV[id] || 1) < ATTR_VER[id]){ if(sv.stamps && sv.stamps[id]) delete sv.stamps[id]; SV[id] = ATTR_VER[id]; } } }
    // 2026-12-07：アトラクションを 更新して 出すたびに（定義・専用コードの ハッシュが かわる）、その ぶんの ✓が じどうで はずれる。 ✓が ひとつでも はずれたら むせいげん は おしまい（時短チケットは コインが いる）
    { for(const m of ["stamps", "stampVer", "stampHash"]) if(sv[m]) for(const k of Object.keys(sv[m])) if(/^q_/.test(k)) delete sv[m][k]; }   // 2026-12-16：キューラインが「q_◯◯」というスタンプを ひろって いた ふぐあいの そうじ
    { const SH = sv.stampHash || (sv.stampHash = {}); for(const id of Object.keys(ATTR_HASH)){ if(SH[id] !== ATTR_HASH[id]){ if(sv.stamps && sv.stamps[id]) delete sv.stamps[id]; SH[id] = ATTR_HASH[id]; } } }
    { const all = STAMPS.every((id) => sv.stamps && sv.stamps[id]); if(!all) sv.unl = false; else if(!sv.mig5 && sv.done) sv.unl = true; sv.mig5 = 1; if(sv.unl === undefined) sv.unl = false; }   // 2026-12-06：☑が ひとつでも はずれたら むせいげん は おしまい
    if(!sv.mig3){   // 2026-11-30：「ほしのたまご」は「コスモクルーズ」に まとめた（スタンプ・きろくは ひきつぐ）
        sv.mig3 = 1; const st = sv.stamps || (sv.stamps = {}), hadEgg = !!st.egg || (sv.bd && sv.bd.egg > 0);
        if(st.egg) st.cosmo = true; delete st.egg;
        if(sv.bd){ if(sv.bd.egg !== undefined) sv.bd.cosmo = (sv.bd.cosmo || 0) + sv.bd.egg; delete sv.bd.egg; }
        if(sv.best_egg !== undefined){ sv.best_cosmo = Math.max(sv.best_cosmo || 0, sv.best_egg); } delete sv.best_egg; delete sv.tk_egg;
        if(hadEgg && typeof sv.cosPatSeen !== "string") sv.cosPatSeen = "0101"; // たまごとどけ（e3・e5 の うち e3/e5）は あそんだ ことに する
    }
    if(!sv.mig2){ sv.mig2 = 1; delete sv.cosmo2Seen; delete sv.cosmo2Last; delete sv.cosmo2All; }   // 2026-11-29：コスモクルーズが 100シーンの しくみに（むかしの 18パターンの きろくは けす）
    if(sv.mig1) return sv; sv.mig1 = 1;
    const st = sv.stamps || (sv.stamps = {});
    if(st.cosmo2) st.cosmo = st.cosmo2; else delete st.cosmo; delete st.cosmo2;
    if(sv.bd){ if(sv.bd.cosmo2 !== undefined) sv.bd.cosmo = sv.bd.cosmo2; else delete sv.bd.cosmo; delete sv.bd.cosmo2; }
    delete sv.cosmoLast; delete sv.cosmoSeen; delete sv.best_cosmo; delete sv.best_cosmo2; delete sv.tk_cosmo; delete sv.tk_cosmo2;
    return sv;
}
const DEF = () => ({stamps: {}, coins: 10000, unl: false, clues: {}, safeOpen: false, shoot: 0, played: 0, wish: 0, done: false, pos: [0, 24], yaw: Math.PI});
// 2026-12-26：保存データの 位置や お金が こわれていると、始まらずに 止まったり「null円」に なったので、読めない 値だけ はじめの 値に もどす（☑は そのまま）
function sane(sv){ const D = DEF(), num = (v) => typeof v === "number" && Number.isFinite(v); if(!(Array.isArray(sv.pos) && num(sv.pos[0]) && num(sv.pos[1]))){ sv.pos = D.pos; sv.yaw = D.yaw; } if(!num(sv.yaw)) sv.yaw = D.yaw; if(!num(sv.coins)) sv.coins = D.coins; if(!sv.stamps || typeof sv.stamps !== "object" || Array.isArray(sv.stamps)) sv.stamps = {}; return sv; }
export const NEW_COIN = 50000;   // ☑の ない アトラクションに はじめて のる（5万円）
export const FULL_BONUS = 50000;   // 待ち時間・プレーショー・乗り物を 自動（オート）でも スキップせずに ぜんぶ 楽しむ（5万円）
export {TICKET_COST};
// 2026-12-20：みずうみ（ブルー・ラグーン）の なかには はいれない。 ちょうど みずうみの なかに いる ときは、いちばん ちかい きしへ でる（桟橋〔さんばし〕の うえは あるける）
export const lakeIn = (x, z) => x > -28 && x < 36 && z > 60.4 && z < 96 && !(Math.abs(x) < 4.8 && z < 62.6);
export function lakeFix(ox, oz, x, z){ if(!lakeIn(x, z)) return [x, z]; if(lakeIn(ox, oz)){ const d = [[ox + 28, -1, 0], [36 - ox, 1, 0], [oz - 60.4, 0, -1], [96 - oz, 0, 1]].sort((a, b) => a[0] - b[0])[0]; return [d[1] ? (d[1] < 0 ? -28.4 : 36.4) : ox, d[2] ? (d[2] < 0 ? 60.0 : 96.4) : oz]; } if(!lakeIn(x, oz)) return [x, oz]; if(!lakeIn(ox, z)) return [ox, z]; return [ox, oz]; }
const jstDay = () => { try{ return new Date().toLocaleDateString("sv-SE", {timeZone: "Asia/Tokyo"}); }catch(_e){ return new Date().toISOString().slice(0, 10); } };
const ENTRY_TK = ["いらっしゃいませ！ チケットうりばへ ようこそ。", "今日は ドリーム・フロンティアの 1デー パスポートですね。 …はい、どうぞ！ ゲートで タッチして つかうから、なくさないでね。", "次は手荷物けんさです。 おくの テントへ すすんでください。 いってらっしゃい！"];
const ENTRY_BAG = ["かんぺきです！ 危ない物は一つも ありませんでした。", "…おや？ キラキラが いっぱい はいってる！ ——それは きみの わくわくだね。 OK！", "次は きんぞくたんちの ゲートへ どうぞ。"];
const ENTRY_DET = ["こちらの ゲートを ひとりずつ どうぞ。", "ピッ…！ ポケットに きんぞくは ないかな？ …大丈夫、OK！", "まっすぐ進んで、入園ゲートで チケットを タッチしてね。"];
const ENTRY_GATE = ["ようこそ ドリーム・フロンティアへ！ 今日の チケットを ゲートに タッチしてね。", "ピッ♪ チケット かくにん！ ゲートが ひらくよ。", "いってらっしゃい！ まずは真ん中の ふんすい広場へ。 ゆっくり あそんでね！"];
export class Game{
    constructor(world, ui, hooks){
        this.world = world; this.ui = ui; this.hooks = hooks || {};
        this.sv = this.load(); this.t = 0; this.mode = "walk"; this.x = this.sv.pos[0]; this.z = this.sv.pos[1]; this.yaw = this.sv.yaw; this.pitch = 0; this.fov = 70;
        this.eyeH = 1.65; this.bob = 0; this.ride = null; this.lookYaw = 0; this.lookPitch = 0; this.near = null; this.watch = 0; this.paths = {}; this.msgT = 0; this.shake = 0; this.fx = [];
        for(const a of ATTRACTIONS) if(a.kind === "track") { const p = pathOf(a); let pk = 0, py = -1; for(let i = 0; i < p.pts.length; i++) if(p.pts[i][1] > py){ py = p.pts[i][1]; pk = i; } p.peak = p.len[pk]; this.paths[a.id] = p; }
        this.guests = Array.from({length: 6}, (_, i) => ({m: "guest" + i, r: 5 + i * 1.7, a: i * 1.1, w: (i % 2 ? 1 : -1) * (.07 + i * .01), y: 0}));
        this.cut = null; this.entry = null;
        // 毎日さいしょは ゲートの そと から：荷物検査 → 入園ゲート → パークへ（2026-12-10）。きょう もう 入園ずみなら、ぜんかいの ばしょから つづき
        if(!(typeof window !== "undefined" && window.__dfNoEntry) && this.sv.entryDay !== jstDay()){ this.x = 1.3; this.z = EZ(60); this.yaw = 0; this.pitch = .15; this.entry = {st: 0}; }   /* 2027-01-02：まん中（x=0）から まっすぐ 歩くと、きんぞくたんちの まん中の はしらに 正面から ぶつかって 止まった。右の 通り道の 前から 始める */
        // 自動（じどうで アトラクションに のって、それを ながめる）の じょうたい
        this.auto = {on: false, tgt: null, wait: 0, t: 0, walkT: 0, stuck: 0, lastChk: 0, lastPos: [0, 0], side: 0, sideT: 0, last: null};
    }
    load(){ try{ const raw = localStorage.getItem(DF.saveKey); this._raw = raw; const j = JSON.parse(raw || "null"); if(j && j.stamps) return migrate(sane(Object.assign(DEF(), j))); }catch(e){} return migrate(DEF()); }   // はじめての ひとも「いまの かたち」の しるし（mig1〜5）を つける（つけないと、さいしょの リロードで コスモクルーズの ☑ などが きえる）
    save(){ if(this.inShop){ this.sv.pos = [this.inShop.ret[0], this.inShop.ret[1]]; this.sv.yaw = this.inShop.ret[2]; } else { this.sv.pos = [this.x, this.z]; this.sv.yaw = this.yaw; } try{ const cur = localStorage.getItem(DF.saveKey); if(this._raw !== undefined && cur !== this._raw){ this.adoptSave(); return; }   /* 2026-12-30：自分が 最後に 読み書きした 中身と ちがう＝ほかの所（バックアップの読み込みなど）が 書いた。上書きしない。2027-01-01：消された（cur が null）ときも 同じ。同じ端末で ほかの人に 切りかわると are-sync が 前の人の 記録を 消すのに、自動保存が 書きもどして、新しい人の 記録と サーバーに 混ざった */ const out = JSON.stringify(this.sv); localStorage.setItem(DF.saveKey, out); this._raw = out; }catch(e){} }
    reset(){ this.sv = DEF(); this.x = this.sv.pos[0]; this.z = this.sv.pos[1]; this.yaw = this.sv.yaw; this.save(); }
    // 2026-12-30：ほかの端末の記録（are-sync）や、ほかのタブの保存が 届いたら、手元の記録を 読み直す。まえは 古い記録を 持ったまま 10秒ごとの 自動保存で 上書きし、
    //   サーバーにも 古い方を 送っていた（受け取った スタンプや おかねが 消える）。今いる場所は 変えない。中身だけ 入れかえる（同じ 入れ物の まま）。
    adoptSave(){ try{ const raw = localStorage.getItem(DF.saveKey); if(raw !== null){ const j = JSON.parse(raw); if(!j || !j.stamps) return; } }catch(e){ return; } const next = this.load(), sv = this.sv; for(const k of Object.keys(sv)) delete sv[k]; Object.assign(sv, next); }
    count(){ return STAMPS.filter((s) => this.sv.stamps[s]).length; }
    // ---- コインと「時短チケット」（2026-12-06）----
    //  ふつうに のる：おかねは いらない。 ☑が ない（新）アトラクションに のると 5万円。 ぜんぶ スキップせずに 楽しむと 5万円。
    //  時短チケット（まち時間・かいせつの スキップ）：ぜんぶの アトラクションを ☑（全制覇）してから つかえる。 ぜんぶ ☑ → ふんすいで 100万円。
    //   スキップは アトラクションごとに「1かいめだけ 10万円」、2かいめ いこうは むりょう（sv.skipFree[id]）。 ☑が ひとつでも はずれると、また ぜんぶ ☑ するまで つかえない。
    unlimited(){ return !!this.sv.unl && this.count() >= STAMPS.length; }   // ♾：おみせが むりょう
    skipId(){ const a = this.ride && this.ride.a; return a ? (a.orig ? a.orig.id : a.id) : ""; }
    skipTag(){ if(this.count() < STAMPS.length) return "🔒 全部☑で"; const f = this.sv.skipFree || {}; return f[this.skipId()] ? "無料" : yen(TICKET_COST); }
    // 裏技：Delete で いまの 場面を とばす（むりょう・ひょうじなし）。 とばす ボタンが あれば それを おす。 なければ スキップの ようきゅうを たてる
    secretSkip(){
        if(this.mode !== "ride" || !this.ride) return false;
        let hit = false; this._free = true;
        try{ for(const e of document.querySelectorAll(".xsk, .dfskip, .bs")){ if(e.getClientRects().length && getComputedStyle(e).display !== "none"){ e.click(); hit = true; break; } } }catch(_e){} finally{ this._free = false; }
        // 2026-12-31：観覧車の ホームで 順番を 待つ 間は、時短ボタンが 隠れている（☑が そろう 前）と 何も 起きなかった（観覧車は skipReq を 見ない）
        if(!hit && this.ride.a && this.ride.a.id === "wheel" && this.ride.secs > 0 && (this.ride.ph === "walkOn" || this.ride.ph === "wait")){ this.ride.skipWait = true; hit = true; }
        if(!hit && !this.ride.skipReq){ this.ride.skipReq = true; hit = true; }
        return hit;
    }
    useTicket(can){ const r = this._useTicket(can); if(r && this._wk) this._wk.skip = true; if(r && !this._free) this.ticketPaid(); return r; }
    // 買った あとは、出ている 時短ボタンの ねだんを「無料」に する（2026-12-30：「🎫10万円」の ままで、また とられそうに 見えた）。
    //  アトラクション側の ファイルを かえると その ☑が はずれるので、ここ 1か所で 書きかえる
    ticketPaid(){ const R = this.ride; if(R && R.tk !== undefined){ R.tk = "無料"; if(R.h && R.h.skip) R.h.skip._lb = null; } try{ for(const e of document.querySelectorAll(".xsk")) if(e.textContent) e.textContent = e.textContent.replace(/🎫[^）]*）/, "🎫無料）"); }catch(_e){} }
    _useTicket(can){
        // can：「いま ほんとうに とばせるか」を かえす 関数。とばせない ときは おかねを へらさない（ゴールの ちょくぜんなど）
        if(typeof can === "function" && !can()){ this.ui.toast("ここは もう とばせないよ（お金は へらないよ）", 1800); return false; }
        if(this._free) return true;   // 裏技（Delete）：お金も ☑ も いらない。 画面には なにも ださない
        if(this.count() < STAMPS.length){ this.ui.toast("🔒 全部の アトラクションに乗って ☑を そろえると、時短チケットが つかえるよ（今 " + this.count() + " / " + STAMPS.length + "）", 3400); this.sfx("boo"); return false; }
        const id = this.skipId(), f = this.sv.skipFree || (this.sv.skipFree = {});
        if(f[id]){ this.ui.toast("🎫 時短チケット（このアトラクションは 2回目から無料）", 1600); this.sfx("ok"); return true; }
        if(this.sv.coins < TICKET_COST){ this.ui.toast("お金が たりないよ…（1回目の時短チケットは " + yen(TICKET_COST) + "）"); return false; }
        this.sv.coins -= TICKET_COST; f[id] = true; this.ui.toast("🎫 時短チケットを つかったよ（-" + yen(TICKET_COST) + "）　このアトラクションは 2回目から無料！", 2600); this.sfx("ok"); this.save(); return true;
    }
    grantUnlimited(){
        const first = !this.sv.unl; this.sv.unl = true; this.sv.done = true; if(first) this.sv.coins += 1000000; this.save(); this.ui.toast(first ? "🎉 全制覇！ 時短チケットが つかえるよ" : "♾ むせいげん！", 5200); this.sfx("stamp");
    }
    emit(ev, d){ try{ this.hooks.emit && this.hooks.emit(ev, d); }catch(e){} }

    // ---- 瞬間移動：すべてのアトラクションの 入口へ とぶ ----
    tpList(){ return SHOWN.filter((a) => a.board); }   // パレードへは とべない（2026-12-07）
    entranceYaw(a){
        if(a.archDir) return Math.atan2(a.archDir[0], a.archDir[1]);   // 入口の アーチが ある ところは、アーチを 正面に
        const p = this.standOf(a);
        try{
            if(a.c) return Math.atan2(a.c[0] - p[0], a.c[1] - p[1]);
            const pa = this.paths[a.id]; if(pa){ const P = pa.at(0), Q = pa.at(4); return yawOf(P, Q); }
        }catch(_e){}
        return Math.atan2(p[0], p[1]);   // パークの まんなかから そとへ むかう むき（アトラクションは そとがわに ある）
    }
    teleport(id){
        if(this.inShop) exitShop(this, true);
        if(this.entry) this.finishEntry(true);
        if(this.mode !== "walk" || this.ui.busy()){ this.ui.toast("いまは とべないよ（のりものを おりて、おはなしを おえてから）"); return false; }
        const a = byId(id); if(!a) return false;
        const p = this.standOf(a); this.x = p[0]; this.z = p[1]; this.yaw = this.entranceYaw(a); this.pitch = 0; this.bob = 0;
        if(a.archDir && !(typeof innerWidth === "number" && innerWidth < innerHeight)){ this.x -= a.archDir[0] * 3; this.z -= a.archDir[1] * 3; }   // 2027-01-02：着いた とたん、目の前が アーチの はしらに なる ところが あった（明示・危機一髪・職業選択・デビルバイト）。アーチを 正面に して、よこ画面は 3m 手前から かんばんを 見せる（［E］は とどく）。たて画面は かんばんが はみ出すので、そのままの 場所
        this._xb = null; this.tb = null;   // 2026-12-30：降りた直後の「出口小屋を 自動で 歩いて 出る」途中で とぶと、とんだ先でも 勝手に 歩き続けた（最大 約18m）。自動の 歩きと 小屋は ここで かたづける
        // 入口が たてもの・のりものの かべに すこし かさなる ところは、そとへ おしだす
        for(let k = 0; k < 2; k++) for(const s of this.world.solids){ const ex = this.x - s.x, ez = this.z - s.z, d = Math.hypot(ex, ez), m = s.r + .5; if(d < m && d > .0001){ this.x = s.x + ex / d * m; this.z = s.z + ez / d * m; } }
        this.auto.tgt = null; this.auto.wait = Math.max(this.auto.wait, 1.2); this._tp = id;   // 瞬間移動の すぐあとに オートを おしたら、この アトラクションに のる
        this.ui.fade(); this.sfx("fan");
        this.ui.toast("🌀 「" + a.n + "」の入口に とんだよ！" + (a.board ? "  ［E］で乗れるよ" : ""), 3200);
        this.save(); this.emit("teleport", {id}); return true;
    }

    // ---- オートプレイ：じどうで アトラクションに のってくれる。ながめて たのしもう ----
    setAuto(on){
        const A = this.auto; on = !!on; if(A.on === on) return;
        if(on && this.entry){ this.finishEntry(true); this.x = 0; this.z = EZ(36); this.yaw = 0; this.ui.toast("🎫 自動：入園ずみに したよ", 2600); }
        A.on = on; A.tgt = null; A.wait = 1.0; A.t = 0; A.side = 0; A.stuck = 0; if(!on && this.ride && this.ride.xm) this.ride.auto = false;
        if(!on && A.certPending){ A.certPending = false; setTimeout(() => { this.grantUnlimited(); this.ui.cert(this); this.emit("complete", {count: this.count()}); }, 1200); }   // とちゅうで とめたら、その場で しょうめいしょ
        this.ui.toast(on ? "▶ 自動：歩いて つぎつぎ アトラクションに のるよ。 うごかすと とまるよ（お金は いらないよ）" : "■ 自動を とめたよ", 3600);
        this.emit("auto", {on});
    }
    autoPick(){
        const A = this.auto, ok = SHOWN.filter((a) => a.board && a.kind !== "quest" && a.kind !== "show" && !closedOf(a));
        const tp = this._tp; this._tp = null; const skip = A.skip; A.skip = null;   // 瞬間移動の 直後（まだ その 入口の ちかく）なら、えらんだ アトラクションを さいしょに
        if(tp){ const t = ok.find((a) => a.id === tp); if(t && Math.hypot(t.board.x - this.x, t.board.z - this.z) < 12) return t; }
        if(A.certPending || (this.count() >= STAMPS.length && !this.sv.unl)) return {id: "__fountain", n: "ふんすい", fountain: true, board: {x: 0, z: 5.0, r: 1}};   // 全制覇：ふんすいで しょうめいしょ
        const un = ok.filter((a) => !this.sv.stamps[a.id] && a.id !== skip);
        if(un.length){   // まだ スタンプが ない ところを、ちかい じゅんに
            let best = null, bd = 1e9; for(const a of un){ const d = Math.hypot(a.board.x - this.x, a.board.z - this.z); if(d < bd){ bd = d; best = a; } } return best;
        }
        const pool = ok.filter((a) => !(A.last && A.last.id === a.id)); return pool[Math.floor(Math.random() * pool.length)] || ok[0] || null;
    }
    // 自動で あるく 道すじ：こまかい ます目（かべ・池を よける）。 みつからない ときは みち（ROADS）の 道すじ
    autoRoute(t){
        // 出口小屋が 出ている あいだは、その かべも よけて 道を さがす（まえは 小屋を つきぬける 道に なり、小屋の 奥の かべに ぶつかって 1分半ほど 止まった。2026-12-26）
        const W = this.world, b = t.board, hut = X.station && X.station.xbWalls ? X.station.xbWalls(this) : null;
        return gridRoute(this.x, this.z, b.x, b.z, W.solids, W.bounds, lakeIn, hut) || navRoute(this.x, this.z, b.x, b.z, W.solids) || [[b.x, b.z]];
    }
    // 全制覇のあと：ふんすいの まえで しょうめいしょを もらって、しばらくして また じどうで のりはじめる
    autoCert(){
        const A = this.auto; A.certPending = false; A.tgt = null; A.last = null; A.wait = 9999; const hold = A.t;
        this.yaw = Math.atan2(-this.x, -this.z); this.ui.toast("🎉 全部制覇！ 噴水の前で しょうめいしょを もらったよ", 3200); this.sfx("stamp");
        this.grantUnlimited(); this.ui.cert(this); const cm = this.ui.modal; this.emit("complete", {count: this.count()});
        // 7秒後に閉じるのは、ここで開いた証明書の窓だけ（自分で閉じてメニューなどを開いていたら、そのままにする。2026-12-26）
        setTimeout(() => { if(cm && this.ui.modal === cm) this.ui.close(); A.wait = 1.5; if(A.on) this.ui.toast("▶ 自動を つづけるよ", 2400); }, 7000);
    }
    // 射撃の じどうエイム（シューティング・アトラクション用）。うてる むきに なったら true
    autoShoot(dt, R){
        const a = R.a, ex = a.board.x, ey = 1.7, ez = a.board.z + 1.4; let best = null, bd = 1e9;
        for(const tg of R.targets){ if(tg.hit) continue; const d = Math.hypot(tg.x - ex, tg.z - ez); if(d < bd){ bd = d; best = tg; } }
        this.lookYaw = 0; this.lookPitch = 0; if(!best) return false;
        const wy = Math.atan2(best.x - ex, best.z - ez), wp = Math.atan2(best.y - ey, Math.hypot(best.x - ex, best.z - ez));
        let dy = wy - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const dp = wp - this.pitch;
        this.yaw += clamp(dy, -4 * dt, 4 * dt); this.pitch += clamp(dp, -3 * dt, 3 * dt);
        return Math.abs(dy) < .05 && Math.abs(dp) < .05;
    }
    autoDrive(dt, inp){
        const A = this.auto; A.t += dt;
        if(this.ui.busy()) return inp;
        if(this.mode === "ride"){
            const R = this.ride; if(!R || inp.esc || inp.act2) return inp;
            if(R.a.kind === "shoot") return Object.assign({}, inp, {act: this.autoShoot(dt, R), lx: 0, ly: 0});
            if(R.xm){ R.auto = true; return inp; }
            return inp;
        }
        if(this.mode !== "walk") return inp;
        // 人が うごかしたら、オートプレイを とめる
        if(A.t > 1.5 && (Math.abs(inp.mx) > .5 || Math.abs(inp.my) > .5 || inp.act)){ this.setAuto(false); return inp; }
        const still = Object.assign({}, inp, {mx: 0, my: 0, lx: 0, ly: 0, act: false, run: false});
        if(A.wait > 0){ A.wait -= dt; return still; }
        if(!A.tgt){
            A.tgt = this.autoPick(); A.walkT = 0; A.stuck = 0; A.side = 0; A.lastChk = 0; A.lastPos = [this.x, this.z];
            if(!A.tgt){ this.setAuto(false); return inp; }
            // 2026-12-24：瞬間移動は しない。 みちに そって あるいて いく（指示「絶対に瞬間移動しないこと」）
            A.route = this.autoRoute(A.tgt); A.ri = 0; A.redo = 0;
            this.ui.toast("🚶 次は「" + A.tgt.n + "」へ 歩いて いくよ", 2600); return still;
        }
        const a = A.tgt, b = a.board, dx = b.x - this.x, dz = b.z - this.z, d = Math.hypot(dx, dz);
        if(a.fountain && Math.hypot(this.x, this.z) < 5.1){ this.autoCert(); return still; }
        const atEnd = A.route && A.ri >= A.route.length - 1;
        if(!a.fountain && (d < Math.max(1.4, b.r * .55) || (atEnd && d < b.r + 1.5 && Math.hypot(A.route[A.route.length - 1][0] - this.x, A.route[A.route.length - 1][1] - this.z) < 1.2))){ A.tgt = null; A.last = a; this.board(a); if(this.mode !== "ride") A.wait = 1.5; return still; }   // 入口に ついたら のる
        A.walkT += dt; A.lastChk += dt;
        if(A.lastChk > .6){   // あるいても すすめない（かべ・たてもの）ときは、よこに よける。それでも だめなら 道を さがしなおす
            const moved = Math.hypot(this.x - A.lastPos[0], this.z - A.lastPos[1]); A.lastChk = 0; A.lastPos = [this.x, this.z];
            if(moved < .6) A.stuck += .6; else { A.stuck = 0; if(!A.sideT || A.sideT <= 0) A.side = 0; }
            if(A.stuck >= 1.2 && !A.side){ A.side = (Math.random() < .5 ? 1 : -1) * 1.25; A.sideT = 1.8; }
        }
        if(A.side){ A.sideT -= dt; if(A.sideT <= 0) A.side = 0; }
        if(A.stuck >= 4 && A.redo < 3){ A.redo++; A.stuck = 0; A.route = this.autoRoute(a); A.ri = 0; }   // すすめない ときは いまの ばしょから 道を さがしなおす
        if(A.stuck >= 6 || A.walkT > 150){   // どうしても いけない ときは、その のりものを あとに まわして つぎへ（瞬間移動は しない）
            A.tgt = null; A.last = a; A.skip = a.id; A.wait = .8; return still;
        }
        // みちあんない：つぎの ちゅうけいてんへ。ちかづいたら つぎへ（さいごは いりぐち）
        let wx = b.x, wz = b.z;
        if(A.route && A.route.length){
            while(A.ri < A.route.length - 1 && Math.hypot(A.route[A.ri][0] - this.x, A.route[A.ri][1] - this.z) < 1.1) A.ri++;
            wx = A.route[A.ri][0]; wz = A.route[A.ri][1];
            if(atEnd){ wx = b.x; wz = b.z; }
        }
        const want = Math.atan2(wx - this.x, wz - this.z) + A.side; let diff = want - this.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        this.yaw += clamp(diff, -3.2 * dt, 3.2 * dt);
        return Object.assign({}, inp, {mx: 0, my: Math.abs(diff) < .9 ? 1 : 0, lx: 0, ly: 0, run: d > 14, act: false});
    }

    // ---- 目標（ナビ）----
    objective(){
        const left = SHOWN.filter((a) => a.kind !== "show" && !this.sv.stamps[a.id] && !closedOf(a));   // パレードは カウントしない／工事中・改装中の ものは ナビに 出さない
        if(!left.length){
            // 証明書を もらった あと（むせいげん）は「もらおう」を 出しつづけない。前から もっている セーブも 同じ（2026-12-11）
            if(this.sv.unl) return {text: "全制覇 おめでとう！ すきな のりものを たのしもう", at: null};
            return {text: "全制覇！ 噴水の前で証明書を もらおう", at: [0, 0]};
        }
        let best = null, bd = 1e9; for(const a of left){ const pos = this.posOf(a); const d = Math.hypot(pos[0] - this.x, pos[1] - this.z); if(d < bd){ bd = d; best = {text: AREA_NAMES[a.area] + "の「" + a.n + "」に のろう", short: "「" + a.n + "」に のろう", at: pos}; } } return best;   // short：せまい 画面（360px いか）用（2026-12-23）
    }
    posOf(a){ if(a.board) return [a.board.x, a.board.z]; if(a.id === "parade") return [0, 17]; return [0, 0]; }
    // 瞬間移動・のりものを おりた ときに 立つ ばしょ：たてものの かべに 近すぎる のりばだけ、すこし 手前（のりばの 円の なか）に ずらす（かべが 画面いっぱいに ならない：2026-12-19）
    standOf(a){ return a.stand ? [a.stand.x, a.stand.z] : this.posOf(a); }
    // パレード：あさ10じ・ひる12じ・よる19じ（パソコン／スマホの 時計）。1かい 180びょう。g._paradeSec（テスト用）で じこくを おきかえられる
    paradeState(){
        const D = byId("parade"), PER = D.dur, now = dfNow(this), sec = this._paradeSec != null ? this._paradeSec : now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000;
        let next = 1e9;
        for(const [h, m] of D.times){ const s0 = h * 3600 + m * 60, k = sec - s0; if(k >= 0 && k < PER) return {on: true, k, left: PER - k}; next = Math.min(next, k < 0 ? -k : 86400 - k); }
        return {on: false, next};
    }

    // パレードの 山車（5だい・ながさ5.4×はば3）は、ひろばの わ（はんけい17）を ぐるっと まわる。たっている ひとの 体を とおりぬけて カメラが 山車の なかに はいらない ように、山車の かたちの そとへ おしだす（2026-12-19）
    paradePush(k, dt){
        const HU = 3.2, HV = 2.0;   // 山車の はんぶん（ながさ 2.7・はば 1.5）＋ プレイヤーの はんけい .38 ＋ すこし よゆう
        const x0 = this.x, z0 = this.z;
        for(let i = 0; i < 5; i++){
            const a = -(k * 1.5 / 17) - i * (TAU / 5), fx = Math.cos(a) * 17, fz = Math.sin(a) * 17, tx = Math.sin(a), tz = -Math.cos(a), nx = Math.cos(a), nz = Math.sin(a);
            const rx = this.x - fx, rz = this.z - fz, u = rx * tx + rz * tz, v = rx * nx + rz * nz;
            if(Math.abs(u) < HU && Math.abs(v) < HV){
                const du = HU - Math.abs(u), dv = HV - Math.abs(v);
                if(dv <= du){ const d = v < 0 ? -dv : dv; this.x += nx * d; this.z += nz * d; } else { const d = u < 0 ? -du : du; this.x += tx * d; this.z += tz * d; }
            }
        }
        // 2026-12-30：1コマで 動かす 量に 上限。はじまる しゅんかんに 通り道に いると、山車が 体の 上に 出て 1コマで 最大 約2m はじかれた（ぱっと 移る）。
        //  はじめの 1.5秒は ゆっくりめ（秒速6m）、そのあとは 走りこんでも もぐらない 速さ（秒速12m）で、するっと 外へ 出す。
        const ex = this.x - x0, ez = this.z - z0, el = Math.hypot(ex, ez), lim = (k < 1.5 ? 6 : 12) * (dt || 1 / 60);
        if(el > lim){ this.x = x0 + ex / el * lim; this.z = z0 + ez / el * lim; }
        if(el > 0){ const w = this.solidPush(this.x, this.z); this.x = w[0]; this.z = w[1]; }   // 2026-12-31：押し出した 先が 固定の 物の 中なら もどす
    }

    // 2026-12-30：はじまる しゅんかんに 通り道に いると、外へ 出る 約0.2秒の あいだ 山車の 内がわ（灰色の 面）が 画面いっぱいに 見えた。体が かさなっている 間は、その 山車の 形を 描かない。
    insideFloat(a){ const rx = this.x - Math.cos(a) * 17, rz = this.z - Math.sin(a) * 17; return Math.abs(rx * Math.sin(a) - rz * Math.cos(a)) < 2.9 && Math.abs(rx * Math.cos(a) + rz * Math.sin(a)) < 1.7; }

    // ---- 近くの もの ----
    scan(){
        if(this.inShop) return shopScan(this);
        let best = null, bd = 1e9; const cand = (id, label, x, z, r, kind, extra) => { const d = Math.hypot(x - this.x, z - this.z); if(d < r && d < bd){ bd = d; best = Object.assign({id, label, x, z, kind}, extra); } };
        if(this.entry){   // 入園の ながれ：チケット → 手荷物けんさ（X線）→ きんぞくたんち → 入園ゲート
            const st = this.entry.st;
            if(st === 0) cand("entry_tk", "🎫 チケットを うけとる", -6, EZ(57), 9, "entry", {st: 0}); else if(st === 1) cand("entry_bag", "🎒 手荷物けんさ（X線）を うける", 0, EZ(50), 6.5, "entry", {st: 1});
            else if(st === 2) cand("entry_det", "🚪 きんぞくたんちの ゲートを とおる", 0, EZ(45.5), 5.5, "entry", {st: 2}); else cand("entry_gate", "🎫 入園ゲートを とおる", 0, EZ(41), 5.5, "entry", {st: 3});
            this.near = best; return; }
        for(const a of SHOWN) if(a.board) cand(a.id, (closedOf(a) ? "🚧 " + a.n + "（" + closedOf(a).kind + "）" : (this.sv.stamps[a.id] ? "✓ " : "") + a.n + " に のる") + (waitStarted() && hasQueue(a.id) ? "（まち時間 " + fmtWait(waitMinutes(a.id)) + "）" : ""), a.board.x, a.board.z, a.board.r + .6, "ride", {a});
        for(const q of QUARTET){ const p = this.npcPos(q); cand(q.id, q.name + " と話す", p[0], p[1], 2.6, "npc", {q}); }
        for(const q of this.world.guides || []) cand("guide_" + q.id, "💬 案内人と話す", q.x, q.z, 2.6, "guide", {a: byId(q.id)});
        cand("info", "インフォメーション（スタンプちょう）", 0, -12, 5.2, "info");
        cand("fountain", "噴水に お金を なげる", 0, 0, 5.2, "fountain");
        for(const sh of SHOPS) cand("shop_" + sh.id, sh.icon + " " + sh.name + "（" + KIND_LABEL[sh.kind] + "）に はいる", sh.x, sh.z, SHOP_R, "shop", {s: sh});
        const ps = this.paradeState(); if(ps.on){ const a = Math.atan2(this.x, this.z), r = Math.hypot(this.x, this.z); if(Math.abs(r - 17) < 9) { /* パレードを 見ている */ } }
        this.near = best;
    }
    npcPos(q){ return q.at; }

    interact(){
        const n = this.near; if(!n || this.mode !== "walk") return;
        if(n.kind === "ride" || n.kind === "guide") return this.guide(n.a);
        if(n.kind === "entry") return this.entryStep(n.st);
        if(n.kind === "npc") return this.talk(n.q);
        if(n.kind === "shop") return SHOPINT[n.s.id] ? enterShop(this, n.s) : openShop(this, n.s);
        if(n.kind === "shopcounter") return openShop(this, n.s);
        if(n.kind === "shopexit") return exitShop(this);
        if(n.kind === "info") return this.ui.showStamps(this);
        if(n.kind === "fountain"){ if(this.count() >= STAMPS.length && !this.sv.unl){ this.grantUnlimited(); this.ui.cert(this); this.emit("complete", {count: this.count()}); return; } if(this.sv.coins <= 0) return this.ui.toast("コインが ないよ…"); this.sv.coins--; this.sv.wish++; this.ui.toast(["コインを ちゃぽん。 ねがいごと、ひとつ。", "きらきらっ！ ふんすいが すこし ひかった。", "ふんすいが 「A R E」と ささやいた きがする…"][this.sv.wish % 3]); this.fx.push({t: 0, x: 0, z: 0}); this.sfx("coin"); this.save(); return; }
    }
    // ---- 入口の 案内人：「詳しく聞く」「入る」「やめる」----（じどうプレイは これを 通らず、そのまま board する）
    guide(a){
        const G = GUIDES[a.id]; if(!G) return this.board(a);
        const hello = "こちらは「" + a.n + "」です。";
        const menu = () => this.ui.choice(G.name, hello, [
            ["詳しく聞く", () => this.ui.say(G.name, G.about, menu)],
            ["入る", () => this.board(a)],
            ["やめる", null]]);
        menu();
    }
    // ---- 入園（荷物検査 → 入園ゲート）----
    entryStep(st){
        const E = this.entry; if(!E || E.st !== st) return;
        if(st === 0) this.ui.say("チケットうりばの スタッフ", ENTRY_TK, () => { if(this.entry){ this.entry.st = 1; this.sfx("coin"); this.ui.toast("🎫 チケット ゲット！ つぎは おくの 手荷物けんさへ", 3200); } });
        else if(st === 1){ this.sfx("fan"); this.ui.xray(bagOf(jstDay()), () => { this.ui.say("手荷物けんさの スタッフ", ENTRY_BAG, () => { if(this.entry){ this.entry.st = 2; this.ui.toast("✅ 手荷物けんさ OK！ つぎは きんぞくたんちへ（すぐ そこ）", 3200); } }); }); }
        else if(st === 2) this.ui.say("きんぞくたんちの スタッフ", ENTRY_DET, () => { if(this.entry){ this.entry.st = 3; this.sfx("ok"); this.ui.toast("✅ きんぞくたんち OK！ つぎは 入園ゲートへ", 3200); } });
        else this.ui.say("ゲートの スタッフ", ENTRY_GATE, () => { this.sfx("stamp"); this.sfx("fan"); this.finishEntry(false); });
    }
    finishEntry(quiet){
        if(!this.entry) return; this.entry = null; this.sv.entryDay = jstDay(); this.save();
        if(!quiet){ this.ui.toast("🎺 開園口を とおって 入園！ ドリーム・フロンティアへ ようこそ！", 3600); try{ pfxBurst(this, "gate", 0, EZ(41), {}); this.sfx("cheer"); pfxBurst(this, "fw", -6, 30, {y: 15, h: .1, r: 8.5}); pfxBurst(this, "fw", 6, 30, {y: 17, h: .6, r: 8.5}); }catch(_e){} }
    }
    talk(q){ const L = q.lines; const i = (this.sv["tk_" + q.id] || 0); this.sv["tk_" + q.id] = i + 1; this.ui.say(q.name, [L[i % L.length]]); const ps = this.paradeState(); }

    // ---- スタンプ ----
    stamp(id){
        { const a0 = byId(id); if(a0 && a0.hidden) return false; }   // ランダムコースターの なかまは スタンプを ださない（ランダムコースターで 1こ）
        if(this.sv.stamps[id]) return false; this.sv.stamps[id] = true; (this.sv.stampVer || (this.sv.stampVer = {}))[id] = ATTR_VER[id] || 1; (this.sv.stampHash || (this.sv.stampHash = {}))[id] = ATTR_HASH[id] || ""; const a = byId(id); const c = this.count(); const coin = NEW_COIN; this.sv.coins += coin;
        /* 2026-12-21：☑は 1びょう のれば つく。「スタンプ ゲット」の ひょうじ・おとは だす 必要なし（しずかに つける） */ this.emit("stamp", {id, count: c, coins: this.sv.coins});
        try{ if(window.DfStats) window.DfStats.record({id, area: a ? a.area : "", coin, count: c}); }catch(_e){}
        if(c >= STAMPS.length && !this.sv.unl){   // 全制覇：ふんすいへ いくと「むせいげん」に なる
            this.ui.toast("🎉 全部 ☑！ 噴水の前へ行こう", 5200);
            if(this.auto.on) this.auto.certPending = true; }
        this.save(); return true;
    }

    // ---- のりもの ----
    // ランダムコースター：4つの コースターの どれかに ランダムで のる（のるまで ひみつ。おなじ ものが つづけて 出ない）
    boardRandom(a){
        const L = (a.pool || []).map((id) => byId(id)).filter((q) => q && !closedOf(q)); if(!L.length) return this.ui.say(a.n, ["🚧 今ランダムコースターは全部おやすみ中だよ。"]);
        let pick = (this._randPick && L.find((q) => q.id === this._randPick)) || L[Math.floor(Math.random() * L.length)];
        if(!this._randPick && L.length > 1 && this._lastRand === pick.id) pick = L[(L.indexOf(pick) + 1) % L.length];
        this._lastRand = pick.id; this._via = a; this._noQueue = true;
        this.ui.toast("🎲 ランダムコースター → 「" + pick.n + "」に けってい！", 3200);
        return this.board(pick);
    }
    board(a){
        this._xb = null; this.tb = null;   // 新しい のりものに むかう ときは 出口小屋と トンネルを かたづける
        { const cl = closedOf(a); if(cl){ this._via = null; this._noQueue = false; this.ui.say(a.n, ["🚧 " + cl.text + " だよ。", (cl.note || "ごめんね、今じゅんびちゅう。") + " 12月30日までに また あそべるように なるよ！ ほかの アトラクションへ いってみよう。"]); if(this.auto.on) this.auto.wait = 1.5; return; } }
        if(a.kind === "random"){ if(!this._noQueue && X.queue && X.queue.begin(this, a)) return; if(!this._noQueue) this._wk = null; this._noQueue = false; return this.boardRandom(a); }
        if(a.kind === "show"){ const ps = this.paradeState(); return this.ui.say("ドリーム・パレード", [ps.on ? "いま パレードの まっさいちゅう！ ひろばの ふんすいの ちかくで みていよう。" : "つぎの パレードは " + paradeNextText(ps.next) + "（あさ10じ・ひる12じ・よる19じ）。 ひろばで まっていよう！", "（ひろばの ふんすいの まわりを パレードが とおるよ）"]); }
        if(a.id === "ship" && !this._noQueue && this.mode === "walk" && X.dock.enter(this, a)) return;   // 2026-12-24：ムーンシップは 公園の 通路へ 歩いて 入る（待ち列も 通路つながり）
        if(a.id !== "wheel" && !this._noQueue && X.queue && X.queue.begin(this, a)) return; if(!this._noQueue) this._wk = null; this._noQueue = false;   // まち時間（キューライン）：2026-11-26 から。観覧車は ホームで 待つ
        if(this._stnSkip === a.id){ this._stnSkip = null; } else if(X.station && X.station.begin(this, a, "board", this._via)) return;   // 2026-12-21：のりば（あるいて のりこむ）。おわったら _stnSkip を たてて もういちど board
        const free = !!this.auto.on;   // 自動中は コインなしで のれる（おまかせ見物）
        // のりこみの 演出（動く床／1台ずつ停止）：2026-11-27 から。オートプレイ中・まち列から出たあとの 2回目は、ここで一度だけ 見せる
        if(false && !free && !this._noBoard && this.mode === "walk"){ const bi = boardInfo(a); if(bi){ this._noQueue = false; return this.startBoarding(a, bi); } }
        this._noBoard = false;
        this._tp = null; const R = {a, t: 0, s: 0, lap: 0, text: null, texts: {}, alt: .3, spd: 1, hits: 0, targets: [], fire: 0, spawn: 0, done: false, fade: 1, via: this._via || null}; this._via = null;
        if(a.kind === "coaster" && a.ext && a.ext.acts) R.after = rideTotal(a.ext) + BRIDGE_IN_SEC;   // 画面の「のこり秒」は、そのまま 続く 追加エリアも ふくめた 全体の 秒数（ユーザー指示：2026-12-24）
        this.sv.played++; this.ride = R; if(a.kind === "coaster") coasterInit(this, R); else if(DOCKS[a.id]){ R.xm = X.dock; R.A = {env: "dock", music: a.id, xm: true}; R.auto = !!this.auto.on; } else if(X[a.kind]){ R.xm = X[a.kind]; R.A = {stage: a.id, env: a.id, music: a.id, xm: true}; R.auto = !!this.auto.on; } else if(a.id === "ghost"){ R.xm = ghostPre; R.auto = !!this.auto.on; } this.mode = "ride"; this.lookYaw = 0; this.lookPitch = 0; this.pitch = 0; if(!DOCKS[a.id]) this.sfx("start");
        { const q = this.ui._quiet; if(DOCKS[a.id]) this.ui._quiet = true; try{ this.ui.rideStart(a); } finally{ this.ui._quiet = q; } } if(R.xm) R.xm.init(this, R, a); this.emit("ride", {id: a.id});   // 歩いて 乗る ところ（DOCKS）は 景色を きりかえない
        if(a.kind === "coaster") coasterUpdate(this, 0, {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0});   // 2026-12-22：のりばから 本編へ 世界を いれかえた さいしょの 1コマに 公園の のりば（g.x,g.z）が うつって フラッシュに なっていた → さいしょの カメラを ここで つくっておく
        if(a.kind === "shoot"){ this.yaw = 0; this.pitch = 0; }
    }
    // 2026-12-24：ムーンシップの 通路の 中。 待ち列が ある ときは そのまま 待ち列へ（おなじ 通路が つづく）、ない ときは そのまま 桟橋へ
    dockInside(a){
        const q = this.ui._quiet; this.ui._quiet = true;
        try{ this.endRide(false, true); this._qEntry = a.id; if(X.queue && X.queue.begin(this, a)) return; this._qEntry = null;
            this._noQueue = true; this._dockAt = DOCKS[a.id].sw; this.board(a); }
        finally{ this.ui._quiet = q; this._qEntry = null; }
    }
    // ---- のりこみの 演出 ----
    startBoarding(a, bi){
        const bd = this.sv.bd || (this.sv.bd = {}), n = bd[a.id] || 0; bd[a.id] = n + 1;
        this.mode = "board"; this.bdA = a; this.bd = new BoardScene(this, a, bi, n >= 2); this.lookYaw = 0; this.lookPitch = 0; this.save();
    }
    updateBoard(dt, inp){
        const B = this.bd; if(!B){ this.mode = "walk"; return; }
        if(inp.esc || inp.act2){ return this.cancelBoard(); }
        if(inp.act) B.skipReq = true;
        if(B.update(dt, true) || this.auto.on) this.finishBoard();
    }
    cancelBoard(){ this._via = null; if(this.bd){ this.bd.destroy(false); this.bd = null; } this.mode = "walk"; this.ui.toast("乗り場から もどったよ（お金は へってないよ）"); }
    finishBoard(){
        const a = this.bdA; if(this.bd){ this.bd.destroy(true); this.bd = null; } this.mode = "walk"; this._noBoard = true; this._noQueue = true;
        this.board(a);
        if(this.mode !== "ride"){ this._noBoard = false; try{ this.ui.el.frame.className = ""; this.ui.el.frame.style.opacity = ""; }catch(_e){} }
    }
    endRide(ok, quiet){
        // 2026-12-22：のりおわり／おりる ときに 画面を 濃紺に 暗くしない（0.8びょうの 暗転が 全アトラクションに のこっていた）。
        //  のりばの 中の きりかえ（_quiet）は 景色が つながって いるので そのまま。ほかは 直前の 景色を とかして つぎへ。
        const R0 = this.ride; if(!R0) return;
        // 2026-12-23：出口の通路に うつる まえの あかるさを おぼえて おき、すこしずつ かえる（いっしゅんで 暗くなった ように 見えない ように）
        if(this.mode === "ride") try{ this._envBefore = JSON.parse(JSON.stringify(this.env())); this._lkBefore = [this.lookYaw, this.lookPitch]; }catch(_e){ this._envBefore = null; }
        // 2026-12-24：雲を くぐる つづき（ムーンシップ・観覧車）は、トンネルなし（もやの 中で 景色が 入れかわる）。
        // 2026-12-25：もやは すき間が あり、下の 海が ぱっと 出たり 消えたり 見えたので、切りかえは 短い とけ（暗くしない）で つなぐ。
        if(ok && R0.a._ext && R0.back && R0.a.cloud){ this.resumeBack(R0.back); return; }
        if(ok && R0.a.ext && R0.a.ext.cloud && !R0.a._ext && !R0.extDone){ if(this.startExt(R0)) return; }
        // 2026-12-23：つづきが「もとの ライドへ もどる」形（チーズ）。 川の おわり → トンネル → ゴールの ホームへ もどって、おりて 出口列。
        if(ok && R0.a._ext && R0.back){
            if(X.station){ if(R0._tbIn === undefined){ R0._tbIn = this.t; R0._tbQuiet = quiet; this.tb = {k: "in", t0: this.t}; return; } if(this.t - R0._tbIn < BRIDGE_IN_SEC) return; }
            this.tb = null; this.resumeBack(R0.back); if(X.station) this.tb = {k: "out", t0: this.t, env0: this._envBefore, cam0: {pitch: .01, fov: 72}}; return;
        }
        // トンネルの 中で「おりる」：つづきは とばして、もとの ライドの ゴールから つづける
        if(ok && R0._noExt && R0.a.ext && R0.a.ext.back && !R0.extDone){ R0.extDone = true; delete R0._tbIn; delete R0._tbQuiet; this.tb = null; return; }
        // 2026-12-23：のりおわりが「つづき」の 新エリアへ（のりばには もどらない）。景色を いきなり かえず、トンネルへ 走りこんで、新しい 世界は トンネルの 出口から はじまる。
        if(ok && R0.a.ext && !R0.a._ext && !R0._noExt && !R0.extDone){
            if(X.station){ if(R0._tbIn === undefined){ R0._tbIn = this.t; R0._tbQuiet = quiet; this.tb = {k: "in", t0: this.t}; return; } if(this.t - R0._tbIn < BRIDGE_IN_SEC) return; }
            this.tb = null; if(this.startExt(R0)){ if(X.station) this.tb = {k: "out", t0: this.t, env0: this._envBefore, cam0: {pitch: .01, fov: 72}}; return; }
        }
        // 2026-12-23：ゴールしたら、すぐ 景色を かえないで、まず トンネルへ 走りこむ（そのあと のりばの トンネルから もどる）
        if(ok && R0.a.kind !== "queue" && !R0.a.hidden_ && X.station && bridgeOn(R0.a.id)){
            if(R0._tbIn === undefined){ R0._tbIn = this.t; R0._tbQuiet = quiet; this.tb = {k: "in", t0: this.t}; return; }
            if(this.t - R0._tbIn < BRIDGE_IN_SEC) return;
        }
        this.tb = null; const q0 = this.ui._quiet; if(!q0) this.ui.dissolve(900);
        this.ui._quiet = true; try{ return this.endRide0(ok, quiet); } finally{ this.ui._quiet = q0; }
    }
    // ---- つづきの 新エリア（2026-12-23）：どの のりものでも「ふつうの 本編が おわったあと」そのまま べつの せかい（約3ぷん）へ すすむ ----
    //  a.ext = {acts: [コースターの「幕」と おなじ かたち], bridge: "つなぎの せりふ"}。本編の 後始末（しずかに）→ 前の景色が とけて 新しい景色へ（暗くしない）→ 本編が おわるまでは スタンプ・おかねを 1回だけ。
    //  のりばには もどらず、おりたあと（Fn もふくむ）は ふつうの 出口へ。
    startExt(R0){
        const a = R0.a, E = a.ext; if(!E || !E.acts || !E.acts.length) return false;
        this.ui.dissolve(E.cloud ? 1200 : 1000);
        try{ if(R0.xm && R0.xm.end) R0.xm.end(this, R0, true); }catch(_e){}
        try{ annEnd(this, R0, a, true, true); }catch(_e){}
        const ea = Object.assign({}, a, {kind: "coaster", kind0: a.kind, acts: E.acts, _ext: true, ext: null, shoot: false, pass: 0, rank: null, eye: E.eye || a.eye || 1.3, vehicle: E.vehicle !== undefined ? E.vehicle : (a.vehicle || a.kind), stn: undefined, cloud: !!E.cloud});
        const R = {a: ea, t: 0, s: 0, lap: 0, text: null, texts: {}, alt: .3, spd: 1, hits: 0, targets: [], fire: 0, spawn: 0, done: false, fade: 1, via: R0.via || null, noAhead: true, got10: true, rt: 99, startId: R0.startId, back: E.back ? R0 : null, after: E.cloud && R0.xm && R0.xm.afterSec ? R0.xm.afterSec(R0) : 0};
        const q0 = this.ui._quiet; this.ui._quiet = true;
        try{ this.hooks.rideEnd && this.hooks.rideEnd(); this.ride = R; coasterInit(this, R); this.mode = "ride"; if(!E.cloud){ this.lookYaw = 0; this.lookPitch = 0; } this.pitch = 0;
            this.ui.el.rideName.textContent = ea.n; this.ui.el.frame.className = "veh-" + (ea.vehicle || ea.kind); this.ui.gfx(null);
            coasterUpdate(this, 0, {mx: 0, my: 0, lx: 0, ly: 0, act: 0, act2: 0, esc: 0, run: 0}); }
        finally{ this.ui._quiet = q0; }
        if(E.bridge) this.ui.toast(E.bridge, 4600);
        this.save();
        return true;
    }
    resumeBack(R0){
        const a = R0.a, cloud = !!(a.ext && a.ext.cloud), quit = !!(this.ride && this.ride.quit); this.ui.dissolve(cloud ? 1200 : 1000); this.hooks.rideEnd && this.hooks.rideEnd(); delete R0._tbIn; delete R0._tbQuiet; R0.extDone = true; if(quit) R0.quit = true;
        this.ride = R0; this.mode = "ride"; if(!cloud){ this.lookYaw = 0; this.lookPitch = 0; } this.pitch = 0;
        this.ui.el.rideName.textContent = a.n; this.ui.el.frame.className = "veh-" + (a.vehicle || a.kind); this.ui.gfx(null);
        R0.xm.resume(this, R0); this.save();
    }
    endRide0(ok, quiet){
        const R = this.ride; if(!R) return; const a = R.a; if(R.xm && R.xm.end) R.xm.end(this, R, ok); annEnd(this, R, a, ok); this.ride = null; this.mode = "walk"; this.ui.rideEnd(); this.hooks.rideEnd && this.hooks.rideEnd();
        const b = (R.via && R.via.board) || a.board; if(a.kind === "drop"){ this.x = a.board.x; this.z = a.board.z; } else { this.x = b.x; this.z = b.z; } if(a.stand && !(R.via && R.via.board)){ this.x = a.stand.x; this.z = a.stand.z; }
        this.yaw = Math.atan2(this.x - (a.c ? a.c[0] : this.x), this.z - (a.c ? a.c[1] : this.z)) || Math.PI; this.yaw = Math.PI; this.pitch = 0; this.lookYaw = this.lookPitch = 0;
        if(R.endPose){ this.x = R.endPose.x; this.z = R.endPose.z; this.yaw = R.endPose.yaw; }   // 歩いて おりた ところから そのまま（ぱっと 移らない）
        if(this.auto.on && a.kind !== "queue"){ if(ok){ this.auto.wait = 2.4; this.auto.tgt = null; } else this.setAuto(false); }   // おりたら つぎへ（じぶんで おりたときは オートを とめる）
        if(ok){
            { const W = this._wk; if(W && a.kind !== "queue" && W.q && !W.skip && W.id === ((R.via && R.via.id) || a.id)){ this._wk = null; this.sv.coins += FULL_BONUS; /* 2026-12-21：おかねの ひょうじは なし */ } }
            if(a.kind === "coaster"){
                if(a.pass){
                    const sc = R.score, rank = (a.rank || []).filter((q) => sc >= q).length, nm = ["", "ブロンズ", "シルバー", "ゴールド"][rank] || "";
                    this.sv["best_" + a.id] = Math.max(this.sv["best_" + a.id] || 0, sc);
                    if(sc >= a.pass){ this.ui.toast("スコア " + sc + "！ " + nm + "ランク！  （ヒット " + R.hits + "こ）", 4200); this.stamp(a.id); if(rank >= 3){ this.sv.coins += 40; this.ui.toast("ゴールドランク！"); } }
                    else this.ui.toast("スコア " + sc + "！ " + (this.sv.stamps[a.id] ? "もういちど ちょうせん して、ランクを あげよう！" : "あと " + (a.pass - sc) + "てんで ランクイン！"), 4800);
                } else this.stamp(a.id);
            }
            else if(a.kind === "shoot"){ this.sv.shoot = Math.max(this.sv.shoot, R.hits); if(R.hits >= 8){ this.ui.toast("ヒット " + R.hits + "こ！ すごい うで まえ！"); this.stamp(a.id); if(R.hits >= 14){ this.sv.coins += 50; this.ui.toast("ぜんぶ ちかく あてた！"); } } else this.ui.toast("ヒット " + R.hits + "こ…（8こ いじょうで スタンプ）"); }
            else this.stamp(a.id);
            if(R.via) this.stamp(R.via.id);   // ランダムコースターで のれたら、そのスタンプも もらえる
        } else if(!quiet) this.ui.toast("乗り物から おりた。");
        this.save();
        // 2026-12-21：ゴールしたら のりばに とまって おりて、出口列を あるいて そとへ（ワープなし）
        if(ok && a.kind !== "queue" && !a.hidden_ && X.station && X.station.begin(this, a, "exit", R.via)) return;
    }
    // ---- おりる ときの 演出（ゴール → のりばに もどる → とまる → バー あがる → おりる）：2026-11-29 ----
    startDismount(a, ok, R){
        if(!a || a.orig || a.kind === "queue" || !a.board || this.mode !== "walk") return;   // キューラインは 対象外
        const dm = this.sv.dm || (this.sv.dm = {}), n = dm[a.id] || 0; dm[a.id] = n + 1;
        const short = n >= 2 || !!this.auto.on || !ok;
        this.mode = "dismount"; this.dm = new DismountScene(this, a, dismountInfo(a), {ok, short}); this.dmA = a; this.lookYaw = 0; this.lookPitch = 0; this.pitch = 0;
    }
    updateDismount(dt, inp){
        const D = this.dm; if(!D){ this.mode = "walk"; return; }
        if(inp.esc || inp.act2 || inp.act) D.skipReq = true;
        if(D.update(dt, true)) this.finishDismount();
    }
    finishDismount(){
        const D = this.dm, a = this.dmA; if(D){ this.yaw = D.outYaw; D.destroy(); }
        this.dm = null; this.mode = "walk"; if(D){ this.x = D.stop[0]; this.z = D.stop[1]; } else { this.x = a.board.x; this.z = a.board.z; } this.pitch = 0; this.lookYaw = this.lookPitch = 0;
        try{ this.ui.el.frame.className = ""; this.ui.el.frame.style.opacity = ""; }catch(_e){}
        if(this.auto.on) this.auto.wait = Math.max(this.auto.wait || 0, 1.2);
        this.save();
    }

    // ---- いちフレーム ----
    update(dt, inp){
        { const lk = this.count() < STAMPS.length; if(this._skLk !== lk){ this._skLk = lk; try{ document.body.classList.toggle("dfSkipLock", lk); }catch(_e){} } }   // 全部☑までは 時短（スキップ）ボタンを 出さない
        if(this.entry && this.z > EZ(38.5)) this.finishEntry(true);   // テスト・ワープなどで すでに なかに いるときは 入園ずみ
        dt = Math.min(dt, .05); this.t += dt; if(this.auto.on) inp = this.autoDrive(dt, inp); this.scan();
        for(const g of this.guests) g.a += g.w * dt;
        for(const f of this.fx) f.t += dt; this.fx = this.fx.filter((f) => f.t < 2.5);
        if(this.mode === "walk" || this.mode === "talk"){
            this.yaw -= inp.lx; this.pitch = clamp(this.pitch - inp.ly, -1.2, 1.2);
            if(this.mode === "walk" && !this.ui.busy()){
                if(this._xb && X.station && X.station.xbStep){ const xw = X.station.xbStep(this, dt); if(xw){ inp = Object.assign({}, inp, {mx: 0, my: 0, act: 0}); this.move(xw[0], xw[1]); this.bob += dt * 8; } }   // 出口小屋を でるまで 出口列と おなじ はやさで あるく
                const sp = (inp.run ? 8.2 : 5.2) * dt, fw = [Math.sin(this.yaw), Math.cos(this.yaw)], rt = [-Math.cos(this.yaw), Math.sin(this.yaw)];
                let mx = (fw[0] * inp.my + rt[0] * inp.mx), mz = (fw[1] * inp.my + rt[1] * inp.mx); const l = Math.hypot(mx, mz); if(l > 1){ mx /= l; mz /= l; }
                this.move(mx * sp, mz * sp); if(l > .1) this.bob += dt * (inp.run ? 11 : 8); 
                if(inp.act) this.interact();
            }
            // パレードを 見る
            const ps = this.paradeState();
            if(ps.on) this.paradePush(ps.k, dt);   // 山車（だし）が ひとの からだを とおりぬけない
            this.watch = 0;   // パレードは スタンプに かぞえない
            wvTick(this); if(ps.on && !this._pshow){ this._pshow = true; this.ui.toast("🎉 ドリーム・パレードが はじまったよ！ 広場に あつまれ！"); this.sfx("fan"); } if(!ps.on) this._pshow = false;
            if(this.t - (this._sv || 0) > 10){ this._sv = this.t; this.save(); }
        } else if(this.mode === "ride") this.updateRide(dt, inp);
        else if(this.mode === "board") this.updateBoard(dt, inp);
        else if(this.mode === "dismount") this.updateDismount(dt, inp);
        veilStep(this, dt);   // 雲の もや（ムーンシップ・観覧車の つづき）
        // 別の 舞台（火星・木星・スイーツ・オーロラ）を 走っている 間は、パークの 地名（ファンタジー・グローブ など）を 出さない
        if(this.inShop && (this.mode !== "walk" || shopOut(this) || this.auto.on)) exitShop(this, true);   // てんそう・オートで そとへ でたら もどす
        if(!this.inShop && !(this.mode === "ride" && this.ride && this.ride.A && this.ride.A.stage)){
            const z = zoneAt(this.x, this.z); if(z !== this.zone){ this.zone = z; this.ui.area(AREA_NAMES[z]); this.hooks.zone && this.hooks.zone(z); }
        }
    }
    move(dx, dz){
        if(this.inShop) return shopMove(this, dx, dz);
        const oz = this.z; this.move0(dx, dz);
        if(this.entry){ const lim = EZ([54.0, 48, 46.4, 40.2][this.entry.st]); if(this.z > lim && oz <= lim) this.z = lim; }   // 入園まえは ゲートの なかへ すすめない
    }
    move0(dx, dz){
        if(DFW.ready && !lakeIn(this.x, this.z)){   // みずうみの なかに いる ときは wasm（池の中では うごけない）を つかわず、下の JS で あるく：2026-12-20
            if(!this._dfwSolidsLoaded){
                const W = this.world; DFW.resetSolids();
                for(const s of W.solids) DFW.addSolid(s.x, s.z, s.r);
                DFW.setBounds(W.bounds.x0, W.bounds.x1, W.bounds.z0, W.bounds.z1);
                this._dfwSolidsLoaded = true;
            }
            const ptr = DFW.move(this.x, this.z, dx, dz), F = DFW.mod.HEAPF32, idx = ptr / 4;
            let x = F[idx], z = F[idx + 1];
            // wasm の しょうがいぶつは 64こ まで（それ いじょうは おぼえられない）。ワールドには 300こ いじょう あるので、のこりを ここで 判定する（かべの すりぬけ たいさく 2026-12-09）
            { const S = this.world.solids, r = .38; if(S.length > 64){ for(let k = 0; k < 2; k++) for(let i = 64; i < S.length; i++){ const s = S[i], ex = x - s.x, ez = z - s.z, d = Math.hypot(ex, ez), m = s.r + r; if(d < m && d > .0001){ x = s.x + ex / d * m; z = s.z + ez / d * m; } } } }
            { const q = this.dynPush(x, z); if(q[0] !== x || q[1] !== z){ const w = this.solidPush(q[0], q[1]); x = w[0]; z = w[1]; } }
            { const f = lakeFix(this.x, this.z, x, z); x = f[0]; z = f[1]; }
            { const b = this.world.bounds; x = clamp(x, b.x0, b.x1); z = clamp(z, b.z0, b.z1); }   // 押し出された あとも 公園の はしを こえない（南の はしで 10cm こえられた：2026-12-31）
            this.x = x; this.z = z;
            return;
        }
        const W = this.world, r = .38; let x = this.x + dx, z = this.z + dz;
        for(let k = 0; k < 2; k++) for(const s of W.solids){ const ex = x - s.x, ez = z - s.z, d = Math.hypot(ex, ez), m = s.r + r; if(d < m && d > .0001){ x = s.x + ex / d * m; z = s.z + ez / d * m; } }
        { const q = this.dynPush(x, z); if(q[0] !== x || q[1] !== z){ const w = this.solidPush(q[0], q[1]); x = w[0]; z = w[1]; } }
        { const f = lakeFix(this.x, this.z, x, z); x = f[0]; z = f[1]; }   // みずうみには はいれない（なかに いたら きしへ）
        const b = W.bounds; x = clamp(x, b.x0, b.x1); z = clamp(z, b.z0, b.z1); this.x = x; this.z = z;
    }

    updateRide(dt, inp){
        if(this.ride._tbIn !== undefined){   // トンネルへ 走りこんでいる あいだは、のりものの 時間を すすめない
            if(inp.esc || inp.act2){ this.ride._tbIn = -1e9; this.ride._noExt = true; }   // ここで「おりる」と つづきへは 行かない
            if(this.t - this.ride._tbIn >= BRIDGE_IN_SEC) this.endRide(true, this.ride._tbQuiet);
            return;
        }
        const R = this.ride, a = R.a; R.t += dt; this.ui.rideSet && this.ui.rideSet(R, a); annTick(this, R, a);
        // のってから 10びょう たったら ☑（スタンプ）：ならんでいる じかん・ショーの まえの じゅんびは かぞえない
        if(!R.preshow && a.kind !== "queue" && (a.id !== "cheese" || R.boarded)){ R.rt = (R.rt || 0) + dt; if(R.rt >= 1 && !R.got10){ R.got10 = true; this.stamp(a.id); if(R.via) this.stamp(R.via.id); } }
        this.lookYaw = clamp(this.lookYaw - inp.lx, -1.5, 1.5); this.lookPitch = clamp(this.lookPitch - inp.ly, -.9, .9);
        // 2026-12-24：歩いて 乗る のりもの（ムーンシップ・観覧車）の「おりる」は、歩いて／飛んで もどる（ぱっと 移らない）
        if((inp.esc || inp.act2) && R.xm && R.xm.leave){ R.xm.leave(this, R); inp.esc = 0; inp.act2 = 0; }
        if(R.a.cloud && R.a._ext && R.back){   // 雲の むこうの つづき：おわりの 少し まえ／「おりる」で 雲に 入って から 帰る
            if(inp.esc || inp.act2){ R.quit = true; inp.esc = 0; inp.act2 = 0; this.ui.toast("雲の中へ戻ります…", 2000); }
            const left = R.D && R.D.tb ? R.D.tb.dur - R.ct : 99;
            if(R.quit){ veilTo(this, 1, .8, [.93, .94, 1]); if(this.veil.k > .97){ this.endRide(true); return; } }
            else if(R.ai === R.a.acts.length - 1 && left < 3.2) veilTo(this, 1, .34, [1, .95, .93]);
            else if(R.ct > .5) veilTo(this, 0, .34);
        }
        if((inp.esc || inp.act2) && R.a.stn === "exit"){ R.skipReq = true; inp.esc = 0; inp.act2 = 0; }   // 出口列：Fn・「おりる」は「とばす」
        if(inp.esc || inp.act2){ const wasQ = R.a.kind === "queue"; const r0 = this.endRide(false); if(wasQ && this.auto.on) this.setAuto(false); return r0; }   // キューを じぶんで やめたら オートも とめる（また すぐ ならびなおさない）
        if(R.xm){ const yaw0 = R.yaw, ph0 = R.ph; R.xm.update(this, R, dt, inp); this.shake = 0;
            // 2027-01-01：観覧車の ゴンドラへ 乗りこむ 後半は、歩く 向き（東）と いすの 向きが 引っぱり合い、とちゅうの 1コマで 約10度 ぱっと 回っていた。歩く 向きを 使わず、いすの 向き（df-x-dock.js の WH.yaw＝-60度）へ 少しずつ 回す。
            //  df-x-dock.js を 直すと 観覧車と ムーンシップの ☑が はずれるので、ここで ならす（つぎに df-x-dock.js の 中身を かえる 回で、そちらへ うつして ここから けす）
            if(this.ride === R && R.a.id === "wheel" && ph0 === "in" && (R.ph === "in" || R.ph === "depart") && R.w && R.s > R.w.total * .35){ const k = clamp((R.s - R.w.total * .35) / (R.w.total * .25), 0, 1), max = 2.2 * k * dt, d = ((-Math.PI / 3 - yaw0) % TAU + TAU + Math.PI) % TAU - Math.PI; R.yaw = yaw0 + clamp(d, -max, max); }
            return; }
        const free = (R.a.kind === "shoot") || !!(R.A && R.A.shoot);
        if(!free && !inp.looking){ this.lookYaw *= Math.pow(.4, dt); this.lookPitch *= Math.pow(.4, dt); }
        const ev = (list, frac) => { for(const e of list || []){ if(!R.texts[e.s] && frac >= e.s){ R.texts[e.s] = 1; if(!annHas(a.id, e.text)) this.ui.toast(e.text, 3200); /* 声と おなじ 文は 字幕で 出す（二重に 出さない） */ if(e.ev === "drop") this.shake = .6; if(e.ev === "splash"){ this.shake = 1; this.fxSplash = this.t; } if(e.ev === "climb" || e.ev === "drop" || e.ev === "splash") this.sfx(e.ev); } } };
        if(a.kind === "track"){
            const p = this.paths[a.id], tot = p.total; let v;
            const y0 = p.at(R.s)[1], sp = a.speed;
            if(sp.type === "const") v = sp.v; else { v = R.s < p.peak && R.lap === 0 || R.s < p.peak && R.lap > 0 ? 6.5 : Math.max(sp.vmin, Math.sqrt(2 * sp.g * Math.max(0, sp.h0 - y0))); }
            if(a.manual){ if(inp.my > .3) R.spd = Math.min(1.35, R.spd + dt * .6); else if(inp.my < -.3) R.spd = Math.max(.45, R.spd - dt * 1.2); else R.spd += (1 - R.spd) * dt * .8; v *= R.spd; }
            R.v = v; R.s += v * dt; const lapTot = a.closed ? tot : tot; let frac = (R.s + R.lap * tot) / (tot * a.laps);
            if(R.s >= tot){ if(a.closed && R.lap + 1 < a.laps){ R.lap++; R.s -= tot; R.texts = {}; } else { R.s = tot; R.done = true; } }
            frac = clamp((R.s + R.lap * tot) / (tot * a.laps), 0, 1);
            ev(a.events, frac); if(a.scares) for(const sc of a.scares){ if(!R.texts[sc.s] && frac >= sc.s - .02){ R.texts[sc.s] = 1; this.ui.toast(sc.text, 2600); this.sfx("boo"); fxFlash(.5, "#dfe9ff"); } }
            R.frac = frac; if(R.done || (a.closed && R.lap + 1 >= a.laps && R.s >= tot - .1)){ if(!R.fin){ R.fin = this.t; this.ui.toast("おつかれさま！ ぶじ到着！"); } if(this.t - R.fin > 1.2) this.endRide(true); }
        } else if(a.kind === "orbit"){
            // メリーゴーランド・バルーンは「1しゅう した」時点で たっせい（スタンプ）。オートプレイは 30びょう だけ まわって おりる
            const lapKind = a.mode === "horse" || a.mode === "balloon", lim = (lapKind && this.auto.on) ? Math.min(30, a.dur) : a.dur;
            R.frac = R.t / lim; R.lim = lim;
            if(lapKind){ R.ang = (R.ang || 0) + a.w * dt; if(!R.lap1 && R.ang >= TAU){ R.lap1 = true; const got = this.stamp(a.id); this.ui.toast("🔄 1しゅう したよ！" + (got ? "" : "（スタンプは もう もっているよ）") + "　このまま楽しんでも、Q・Fn で降りても いいよ", 3600); } }
            if(a.mode === "cup"){ R.spinV = lerpv(R.spinV === undefined ? 1 : R.spinV, 1.0 - inp.mx * 2.8, 1 - Math.pow(.15, dt)); R.spin = (R.spin || 0) + R.spinV * dt; } if(a.mode === "balloon"){ R.alt = clamp(R.alt + (inp.my > .3 ? 1 : inp.my < -.3 ? -1 : 0) * dt * .25, 0, 1); } if(R.t >= lim) this.endRide(true); }
        else if(a.kind === "coaster") coasterUpdate(this, dt, inp);
        else if(a.kind === "wheel"){ R.frac = R.t / a.dur; if(R.t > a.dur) this.endRide(true); }
        else if(a.kind === "drop"){ if(R.t > 16.2) this.endRide(true); else if(R.t > 9 && !R.texts[1]){ R.texts[1] = 1; this.ui.toast("てっぺんだ…！ いくよ…！", 2000); } else if(R.t > 11.6 && !R.texts[2]){ R.texts[2] = 1; this.shake = .7; this.sfx("drop"); } }
        else if(a.kind === "shoot"){
            R.fire = Math.max(0, R.fire - dt); R.spawn -= dt;
            if(R.spawn <= 0 && R.targets.length < 5){ R.spawn = .8 + Math.random() * .6; const dir = Math.random() < .5 ? -1 : 1; R.targets.push({x: (Math.random() - .5) * 28 + 18, y: .8 + Math.random() * 3, z: 68 + Math.random() * 24, vx: dir * (1 + Math.random() * 1.8), life: 7, hit: 0, a: Math.random() * 6}); }
            for(const tg of R.targets){ tg.life -= dt; tg.x += tg.vx * dt; if(tg.hit) tg.hit += dt; } R.targets = R.targets.filter((tg) => tg.life > 0 && tg.hit < .5);
            if(inp.act && R.fire <= 0){ R.fire = .28; this.sfx("shot"); const cy = this.yaw + this.lookYaw, cp = this.pitch + this.lookPitch; const dx = Math.sin(cy) * Math.cos(cp), dy = Math.sin(cp), dz = Math.cos(cy) * Math.cos(cp); const ex = a.board.x, ey = 1.7, ez = a.board.z + 1.4;
                let bestT = null;
                if(SHOOTW.ready){
                    const ptr = SHOOTW.buf(), F = SHOOTW.mod.HEAPF32, idx = ptr / 4;
                    for(let i = 0; i < R.targets.length; i++){ const tg = R.targets[i]; F[idx + i * 4] = tg.x; F[idx + i * 4 + 1] = tg.y; F[idx + i * 4 + 2] = tg.z; F[idx + i * 4 + 3] = tg.hit ? 1 : 0; }
                    const bi = SHOOTW.pick(R.targets.length, ex, ey, ez, dx, dy, dz);
                    if(bi >= 0) bestT = R.targets[bi];
                } else {
                    let bt = 1e9; for(const tg of R.targets){ if(tg.hit) continue; const wx = tg.x - ex, wy = tg.y - ey, wz = tg.z - ez; const tt = wx * dx + wy * dy + wz * dz; if(tt < 0) continue; const px = wx - dx * tt, py = wy - dy * tt, pz = wz - dz * tt; if(Math.hypot(px, py, pz) < 1.0 && tt < bt){ bt = tt; bestT = tg; } }
                }
                if(bestT){ bestT.hit = .001; R.hits++; this.sfx("hit"); } }
            if(R.t >= a.dur) this.endRide(true);
        }
        this.shake = Math.max(0, this.shake - dt * .9);
    }

    // ---- カメラ・せかい ----
    sfx(n){ this.hooks.sfx && this.hooks.sfx(n); }
    camera(){ const c = this.camera0(); if(this.tb && this.mode === "ride") this.tunnelCam(c); return c; }
    // つなぎトンネルの 前後で 視点の 上下・画角を なめらかに つなぐ（入る とき：まっすぐ 前へ ／ 出る とき：のりばの 見え方から）
    tunnelCam(c){
        const tb = this.tb, el = this.t - tb.t0;
        if(tb.k === "in"){ const k = ease(clamp(el / 1.5, 0, 1)); c.pitch = lerp(c.pitch, .01 + this.lookPitch, k); c.fov = lerp(c.fov, 72, k); if(c.roll) c.roll *= 1 - k; }
        else if(tb.cam0){ const k = ease(clamp(el / 1.4, 0, 1)); c.pitch = lerp(tb.cam0.pitch + this.lookPitch, c.pitch, k); c.fov = lerp(tb.cam0.fov, c.fov, k); if(c.roll) c.roll *= k; }
    }
    camera0(){
        const R = this.ride; let cam = {eye: [this.x, this.eyeH + Math.sin(this.bob) * .035, this.z], yaw: this.yaw, pitch: this.pitch, fov: this.fov};
        if(this.mode === "board" && this.bd) return this.bd.camera(cam);
        if(this.mode === "dismount" && this.dm) return this.dm.camera(cam);
        if(this.mode !== "ride" || !R) return cam; if(R.xm) return R.xm.camera(this, R); const a = R.a, t = R.t;
        const shake = this.shake ? (Math.random() - .5) * this.shake * .12 : 0;
        if(a.kind === "track"){ const p = this.paths[a.id], P = p.at(R.s), sA = a.closed ? R.s : Math.min(R.s, Math.max(0, p.total - 5.2)), PA = p.at(sA), Q = p.at(sA + 1.8), P2 = p.at(sA + 5); const yw = yawOf(PA, Q), pt = pitchOf(PA, P2) * .8;   /* おわりの 5m は さいごの むきを たもつ（ゴールで むきが ぐるっと 反転した：2026-12-19） */ cam = {eye: [P[0], P[1] + a.eye, P[2]], yaw: yw + this.lookYaw, pitch: pt + this.lookPitch + shake, fov: 72 + (R.v || 0) * .5}; if(a.id === "boat" || a.id === "safari" || a.id === "splash") cam.eye[1] += Math.sin(t * 1.7) * .03; }
        else if(a.kind === "orbit"){ const k = a.mode, w = a.w; if(k === "cup"){ const ph = t * w, [cx, cz] = a.c; cam = {eye: [cx + Math.sin(ph) * a.r, 2.3, cz + Math.cos(ph) * a.r], yaw: (R.spin || 0) + this.lookYaw, pitch: this.lookPitch - .06, fov: 78}; } else if(k === "horse"){ const ph = t * w; const [cx, cz] = a.c; cam = {eye: [cx + Math.sin(ph) * a.r, a.h0 + a.bob * Math.sin(t * 2.4) + 1.35, cz + Math.cos(ph) * a.r], yaw: ph + Math.PI / 2 + this.lookYaw, pitch: this.lookPitch - .05, fov: 72}; }
            else if(k === "balloon"){ const ph = t * w, h = lerp(a.h0, a.h1, R.alt); const [cx, cz] = a.c; cam = {eye: [cx + Math.sin(ph) * a.r, h + 1.6, cz + Math.cos(ph) * a.r], yaw: ph + Math.PI / 2 + this.lookYaw, pitch: this.lookPitch - .12, fov: 74}; }
            else { const f = t / a.dur, rise = ease(clamp(f / .25, 0, 1)) * (1 - ease(clamp((f - .85) / .15, 0, 1))); const r = lerp(a.r, a.r1, rise), w2 = lerp(a.w, a.w1, rise), ph = (this._sw = (this._sw || 0)), h = lerp(a.h0, a.h1, rise); this._sw = (t < .05 ? 0 : this._sw) + w2 * (1 / 60); const [cx, cz] = a.c; const phi = this.swPhase(t, a); cam = {eye: [cx + Math.sin(phi) * r, h - 3.2 + 1.2, cz + Math.cos(phi) * r], yaw: phi + Math.PI / 2 + this.lookYaw, pitch: this.lookPitch - .05 - rise * .1, fov: 76}; } }
        else if(a.kind === "wheel"){ const ang = this.wheelAng(t, a); const R0 = a.R; const gy = a.cy + Math.cos(ang) * R0, gz = a.c[1] + Math.sin(ang) * R0; cam = {eye: [a.c[0], gy - .7, gz], yaw: this.yaw + this.lookYaw, pitch: this.lookPitch - .08, fov: 72}; }
        else if(a.kind === "drop"){ const y = this.dropY(t, a); cam = {eye: [a.c[0] + 2.5, y + 1.3, a.c[1]], yaw: Math.PI / 2 + this.lookYaw, pitch: this.lookPitch - .05, fov: 76 + (t > 11.6 && t < 13.2 ? 10 : 0)}; cam.eye[1] += shake; }
        else if(a.kind === "coaster") cam = coasterCamera(this);
        else if(a.kind === "shoot"){ cam = {eye: [a.board.x, 1.7, a.board.z + 1.4], yaw: this.yaw + this.lookYaw, pitch: this.pitch + this.lookPitch, fov: 62}; }
        return cam;
    }
    swPhase(t, a){ // ぐるぐるの かく度（角速度が なめらかに かわるので 積分）
        let ph = 0, step = .05; for(let u = 0; u < t; u += step){ const f = u / a.dur, rise = ease(clamp(f / .25, 0, 1)) * (1 - ease(clamp((f - .85) / .15, 0, 1))); ph += lerp(a.w, a.w1, rise) * Math.min(step, t - u); } return ph;
    }
    wheelAng(t, a){ return Math.PI + t / a.dur * TAU; }
    dropY(t, a){ const H = a.H, y0 = a.y0; if(t < 2) return y0; if(t < 9) return lerp(y0, H, ease((t - 2) / 7)); if(t < 11.6) return H; const F = 1.6, hF = H - 6 - y0, g = 2 * hF / (F * F); if(t < 11.6 + F){ const u = t - 11.6; return H - .5 * g * u * u; } if(t < 14.4) return lerp(y0 + 6, y0, 1 - Math.pow(1 - (t - 11.6 - F) / 1.2, 2)); return y0; }
    env(){ if(this.inShop && SHOPINT[this.inShop.id]) return SHOPINT[this.inShop.id].env; let z = this.zone || "center"; if(this.mode === "ride"){ const r = this.ride, e = (r.A && r.A.env) || r.a.env; if(e) z = e; } let zz = ZONES[z] || ZONES.center; if(this.mode === "walk" && WALK_FOG[z]) zz = Object.assign({}, zz, {near: WALK_FOG[z][0], far: WALK_FOG[z][1]}); if(this.__seaTint && z !== "dock") zz = this.__seaTint(z, zz, this);
        const tb = this.tb; if(tb && tb.env0 && this.mode === "ride"){ const k = ease(clamp((this.t - tb.t0 - .4) / 1.6, 0, 1)); if(k < 1) zz = envMix(tb.env0, zz, k); }   // のりば（や 前の 世界）の 明るさから すこしずつ かわる
        const v = this.veil; if(v && v.k > .001) zz = envMix(zz, {fog: v.col, near: 1, far: 26, amb: zz.amb.map((c) => c + (1 - c) * .5), light: zz.light}, v.k);   // 雲の もや（2026-12-24）
        return zz; }   // あるいている ときは エリアごとに きりを つよめて、生けがきの むこうの 高い のりものを かくす（2026-12-19）
    stageName(){ return tunnelCovers(this) ? "tunnel" : stageName(this); }
    parkEnvAt(x, z){ const m = this.mode, zn = this.zone, r = this.ride, sh = this.inShop, vl = this.veil; try{ this.mode = "walk"; this.ride = null; this.inShop = null; this.veil = null; this.zone = zoneAt(x, z); return JSON.parse(JSON.stringify(this.env())); } finally{ this.mode = m; this.zone = zn; this.ride = r; this.inShop = sh; this.veil = vl; } }   // 2026-12-22：その ばしょの 公園の あかるさ（出口列の あかりを なめらかに あわせる ため）
    bgmKey(){ if(this.mode === "ride"){ const r = this.ride; if(r.a && r.a._ext && r.A && r.A.music) return r.A.music.indexOf("score:") === 0 ? r.A.music : "score:" + r.A.music;   /* つづきの 新エリア：その場で 鳴らす 専用の 曲（df-score.js） */ if(r.A && r.A.music === "cheeseseason") return "rand:csn:" + (r.startId || (r.startId = Math.random().toString(36).slice(2, 7)));   /* 2026-12-20：きせつの おまつり＝その きせつの 曲（ふゆ＝クリスマス／ドライブの ふゆの 曲）。ほかの のりものと おなじ しくみ */
            if(r.A && (r.A.music === "cheeseq" || r.A.music === "cheesepre" || /^cheeseride\d?$/.test(r.A.music))) return r.A.music; if(r.a && r.a.kind === "queue" && r.a.orig && r.a.orig.id === "cheese") return r.show && (r.autoShow || (r.walk != null && r.t >= r.walk - 2)) ? "cheesepre" : "cheeseq";   /* 2026-12-21：自動は さいしょから いせきの たんけん マーチ（クシコス・ポストは 手動の まちれつだけ） */   /* 2026-12-21：プレーショーの へやから のりこみ・さいしょの チーズまでは オリジナル曲「いせきの たんけん マーチ」（cheesepre） */   /* チーズいせきの キューライン：クシコス・ポストを ループ（2026-12-20） */
        if(r.a && r.a.kind === "queue") return "rand:q_" + (r.a.orig ? r.a.orig.id : "x") + ":" + (r.bq || 0) + ":" + (r.startId || (r.startId = Math.random().toString(36).slice(2, 7)));   // 待ち列の BGM：エリアが かわるたびに あたらしい きょく（さいだい 20ふん）
        if(r.a && r.a.id === "safari") return "safariride";   // ふしぎサファリ：のっている あいだは オリジナル曲「ジャングル・ジープ」（ループ・2026-12-21）
        if(r.a && r.a.id === "aigaku") return "score:" + ((r.A && r.A.bgm) || "aigaku");   // AI学園：その場で 鳴らす オリジナルの きょく
        if(r.a && r.a.id === "meiji") return "score:" + ((r.A && r.A.bgm) || "meiji");   // 「明示」：その場で 鳴らす オリジナルの きょく
        if(r.a && r.a.id === "kiki") return "score:" + ((r.A && r.A.bgm) || "kiki");   // 「危機一髪」：その場で 鳴らす オリジナルの きょく
        if(r.a && r.a.id === "shoku") return "score:" + ((r.A && r.A.bgm) || "shoku");   // 「職業選択」：その場で 鳴らす オリジナルの きょく
        if(r.a && r.a.id === "devil") return "score:" + ((r.A && r.A.bgm) || "devil");   // 「デビルバイト」：その場で 鳴らす オリジナルの きょく
        if(r.a && r.a.id === "yarisugi") return "score:yarisugi";   // やりすぎアドベンチャー：その場で 鳴らす オリジナルの きょく（df-score.js）
        if(r.a && r.a.id === "worldjet") return (r.A && (r.A.music === "saturn" ? "score:saturn" : r.A.music === "jupiter" ? "jupiter" : "mars")) || "mars";   // ジェット・ワールドツアー：火星（第1幕）・木星（第2幕）の 曲だけ（こてい）
        if(r.a && r.a.id === "cheese" && r.A && r.A.music) return r.A.music;   /* 2026-12-20：まちれつ（cheeseq）＝クシコス・ポストを ループ。のりこみ・フィナーレは cheeseride の さいしょの 30びょう */
        return "rand:" + (r.a ? r.a.id : "x") + ":" + (r.startId || (r.startId = Math.random().toString(36).slice(2, 7))); } return "walk:" + (this.zone || "center"); }

    // うごく もの（ゲスト・おばけ・4にん）は 見えている だけでなく ぶつかる（すりぬけ たいさく 2026-12-20）。 dyn() で まいフレーム つくりなおす
    // 山車・案内人などに 押された あと、固定の 物の 中へ 入っていたら もどす（2026-12-31：パレードの 山車に はさまれると 小物に 0.33m 入れた）
    solidPush(x, z){ const r = .38; for(let k = 0; k < 2; k++) for(const s of this.world.solids){ const ex = x - s.x, ez = z - s.z, d = Math.hypot(ex, ez), m = s.r + r; if(d < m && d > .0001){ x = s.x + ex / d * m; z = s.z + ez / d * m; } } return [x, z]; }
    dynPush(x, z){ const S = this.dynSol; if(S && S.length) for(let k = 0; k < 2; k++) for(const s of S){ const ex = x - s.x, ez = z - s.z, d = Math.hypot(ex, ez), m = s.r + .38; if(d < m && d > .0001){ x = s.x + ex / d * m; z = s.z + ez / d * m; } } return [x, z]; }
    dyn(t){ const D = this.dyn0(t); if(tunnelCovers(this)) D.length = 0; bridgeDyn(this, D); rideSeat(this, D); parkSeasonDyn(this, D, lakeIn); return D; }
    dyn0(t){
        if(this.inShop){ const D0 = []; shopDyn(this, D0); return D0; }
        const D = [], R = this.ride, riding = (id) => R && R.a.id === id; const T = this.t; const DS = this.dynSol = [];
        // とおくの ステージで のっている あいだは、ひろばの ゲスト・どうぶつ・のりものを だす ひつようが ない（ラグたいさく：2026-12-07）
        if(R && R.xm && this.mode === "ride" && this.stageName()){
            if(R.a.kind === "coaster") stageDyn(this, D); if(R.xm.dyn) R.xm.dyn(this, R, D); rideSeasonDyn(this, D);
            for(const d of D){ if(d.m && !d.p && SPRITE_MODELS[d.m] !== undefined && spriteReady(d.m)){ d.p = d.m; d.y = Math.max(0, (d.y || 0) + SPRITE_MODELS[d.m]); } }
            return D;
        }
        // 風車
        D.push({m: "windmill", x: -14 + 1.1, y: 9, z: -34, rx: T * 1.2});
        // ゲスト
        let wEye = null; if(this.mode === "ride" && this.ride && this.ride.a && this.ride.a.id === "wheel"){ const e = this.camPos(); wEye = [e[0], e[2]]; }   // かんらんしゃの ゴンドラの したを 通る ゲストは カメラに かぶるので かくす
        for(const g of this.guests){ let x = Math.cos(g.a) * g.r * 1.7, z = Math.sin(g.a) * g.r * 1.7 + 2; { const SS = this.world.solids; for(let k = 0; k < 2; k++) for(const s of SS){ const ex = x - s.x, ez = z - s.z, m = s.r + .55; if(Math.abs(ex) > m || Math.abs(ez) > m) continue; const d = Math.hypot(ex, ez); if(d < m && d > .0001){ x = s.x + ex / d * m; z = s.z + ez / d * m; } } }   /* 2026-12-21：まわる おきゃくさんが ふんすい・かんばんを すりぬけない */ const dir = g.w > 0 ? 1 : -1; if(wEye && Math.hypot(x - wEye[0], z - wEye[1]) < 4.5) continue; DS.push({x, z, r: .5}); D.push({m: g.m, p: g.m, x, y: 0, z, yaw: Math.atan2(-Math.sin(g.a) * dir, Math.cos(g.a) * dir) + (dir > 0 ? 0 : Math.PI) * 0}); }
        for(const k of Object.keys(X)) if(X[k].walkDyn && this.mode === "walk") X[k].walkDyn(this, D, ATTRACTIONS);   // 入口の ならび場など
        // 入口の 案内人
        for(const q of this.world.guides || []){ const G = GUIDES[q.id]; DS.push({x: q.x, z: q.z, r: .5}); D.push({m: /^guest/.test(G.img) ? G.img : "guest0", p: G.img, x: q.x, y: 0, z: q.z, yaw: Math.atan2(this.x - q.x, this.z - q.z)}); }
        // 4人
        for(const q of QUARTET){ DS.push({x: q.at[0], z: q.at[1], r: .5}); } for(const q of QUARTET) D.push({m: "npc_" + q.id, p: q.id, x: q.at[0], y: 0, z: q.at[1], yaw: Math.atan2(this.x - q.at[0], this.z - q.at[1]) });
        // ナビ
        const xb = this._xb, inXb = !!xb && (this.x - xb.x) * Math.sin(xb.yaw) + (this.z - xb.z) * Math.cos(xb.yaw) < 1 && Math.hypot(this.x - xb.x, this.z - xb.z) < 6;   // 出口小屋の 通路の 中（とびらの 1m 先まで）。2026-12-26：切りかわった しゅんかんに 星が 通路の 天井の 下へ ぱっと 出て、とがりが 羽の ように 見えたので、外へ 出るまで 出さない
        const ob = this.objective(); if(!inXb && ob && ob.at && this.mode === "walk" && Math.hypot(ob.at[0] - this.x, ob.at[1] - this.z) > 6){ const dx = ob.at[0] - this.x, dz = ob.at[1] - this.z, d = Math.hypot(dx, dz) || 1; const nx = this.x + dx / d * 2.4, nz = this.z + dz / d * 2.4; D.push({m: "navi", x: nx, y: (this.inShop || this.entry ? 1.9 : 2.65) + Math.sin(T * 3) * .12, z: nz, yaw: Math.atan2(this.x - nx, this.z - nz) + Math.sin(T * 2) * .55}); }   // 2026-12-26：星が 目の前の 看板の 名前に かぶって 読めなかったので、高く うかべる（店の 中と 入園の 手つづき中は そのまま）
        // かんらんしゃ
        { const a = byId("wheel"), W = wheelState(this, a); D.push({m: "wheel", x: a.c[0], y: a.cy, z: a.c[1], rx: W.ang}); for(let i = 0; i < 12; i++){ const g = W.ang + i / 12 * TAU, y = a.cy + Math.cos(g) * a.R, z = a.c[1] + Math.sin(g) * a.R; if(i === W.slot) pushGondola(D, a.c[0], y, z, 0, W.open); else D.push({m: "gondola", x: a.c[0], y, z}); } }
        // スターゲイザー・スカイフォール（とうの なかを うごく ゴンドラ）
        { const a = byId("drop"); const rd = riding("drop"); D.push({m: "platform", x: a.c[0], y: rd && R.tw ? R.tw.y : this.dropY(rd ? R.t : (T % 22), a), z: a.c[1]}); }
        // ゴースト
        if(riding("ghost")){ if(!R.xm){ const a = R.a; const frac = R.frac || 0; ghostDyn(this, R, D, T); for(const sc of a.scares) if(Math.abs(frac - sc.s) < .1){ const k = 1 - Math.abs(frac - sc.s) / .1; D.push({m: "gh_cute", x: sc.ghost[0] + Math.sin(T * 2) * .6, y: .3 + k * .6, z: sc.ghost[1], yaw: Math.atan2(this.camPos()[0] - sc.ghost[0], this.camPos()[2] - sc.ghost[1]), sx: .85, sy: .85, sz: .85}); } } }
        else { const a = byId("ghost"); for(let i = 0; i < 2; i++){ const gx = 79 + GO[0] + Math.sin(T * .5 + i * 3) * 6, gz = 28 + GO[1] + Math.cos(T * .4 + i * 2) * 6; DS.push({x: gx, z: gz, r: 1.05}); D.push({m: "ghost", x: gx, y: 1.6 + Math.sin(T + i) * .4, z: gz, yaw: T + i}); } }
        // （2026-12-20：パークの みちの そばに いた かざりの どうぶつ（キリン・ゾウ・ふわふわ・ライオン）は、じゃまなので なくした）
        // パレード
        { const ps = this.paradeState(); if(ps.on){ for(let i = 0; i < 5; i++){ const a = -(ps.k * 1.5 / 17) - i * (TAU / 5); if(!(this.mode === "walk" && this.insideFloat(a))) D.push({m: "float" + i, x: Math.cos(a) * 17, y: 0 + Math.sin(T * 3 + i) * .03, z: Math.sin(a) * 17, yaw: Math.atan2(Math.sin(a) * 1, -Math.cos(a)) + Math.PI / 2 * 0 + Math.PI}); for(let k = 0; k < 4; k++){ const aa = a + (k - 1.5) * .06; D.push({s: "star", x: Math.cos(aa) * 17, y: 3 + Math.sin(T * 4 + k + i) * 1.2 + k * .5, z: Math.sin(aa) * 17, w: .8, h: .8, c: [1, .9, .5], a: .9}); } } } }
        // ふんすいの スパークル
        for(let i = 0; i < 10; i++){ const u = (T * .8 + i / 10) % 1; D.push({s: "glow", x: Math.cos(i * 2.4) * u * 2.4, y: 1 + Math.sin(u * 3.14) * 3.4, z: Math.sin(i * 2.4) * u * 2.4, w: .5, h: .5, c: [.6, .85, 1], a: .8}); }
        for(const f of this.fx){ const k = f.t / 2.5; const letters = [["A", -1.4], ["R", 0], ["E", 1.4]]; for(let i = 0; i < 6; i++) D.push({s: "star", x: Math.cos(i + f.t * 3) * (.4 + k * 2), y: 1.5 + k * 4, z: Math.sin(i + f.t * 3) * (.4 + k * 2), w: .5, h: .5, c: [1, .9, .4], a: 1 - k}); }
        if(this.sv.done){ D.push({s: "are", x: 0, y: 6.6 + Math.sin(T) * .2, z: 0, w: 7, h: 2.6, c: [1, .95, .7], a: .95}); }
        // ムーンシップ：桟橋の 通路と 停まって いる 船（乗っている あいだは df-x-dock が えがく）
        X.dock.parkDyn(this, D);
        // ポップタウン・スピナー
        // 自分のりもの
        if(R && R.a.kind === "coaster") stageDyn(this, D);
        if(R && R.xm && R.xm.dyn) R.xm.dyn(this, R, D);
        if(R && this.mode === "ride" && R.a._ext && DOCKS[R.a.id]) X.dock.extDyn(this, R, D);   // 雲の むこうでも 自分の 船・ゴンドラの まま
        rideSeasonDyn(this, D);
        rideSideDyn(this, D);
        // 前を走る ほかの おきゃくさん（まち時間 5ふん いじょう。2026-12-10。かんらんしゃ・コスモ・タワーは のぞく）
        if(R && this.mode === "ride"){
            if(R.a.kind === "track" && this.paths[R.a.id] && !R.preshow && !R.xm){ const pa = this.paths[R.a.id]; aheadDyn(this, R, D, (off) => pathPose(pa, R.s + off, 1)); }   // 2026-12-25：船・ゴーストは R.s で うごかない（止まった 車を すりぬけて いた）
            else if(R.a.kind === "coaster" && R.D && R.S){ const ss = R.S.s; if(R._ps !== undefined && Math.abs(ss - R._ps) > 1e-4) R._pd = ss > R._ps ? 1 : -1; R._ps = ss; const d2 = R._pd || 1, pa = R.D.path; aheadDyn(this, R, D, (off) => pathPose(pa, ss + off * d2, d2)); }
        }
        // のりばに とまっている のりもの
        if(!riding("sweets")) D.push({m: "blastercar", x: -43.6, y: .9 + Math.sin(T * 1.6) * .12, z: 68, yaw: Math.PI / 2 + Math.sin(T * .5) * .08});
        for(const d of D){ if(d.m && !d.p && SPRITE_MODELS[d.m] !== undefined && spriteReady(d.m)){ d.p = d.m; d.y = Math.max(0, (d.y || 0) + SPRITE_MODELS[d.m]); } }
        return D;
    }
    camPos(){ return this.camera().eye; }
}
export {CODE};
