import {createScore} from "./df-score.js";
import {dfBgmPeriod} from "./df-date.js";
const PREF_KEY = "dreamFrontierSound_v1";
const SCALES = {town: [0, 2, 4, 7, 9, 12, 9, 7], cave: [0, 3, 7, 10, 12, 10, 7, 3], field: [0, 4, 7, 9, 12, 9, 7, 4], demoncastle: [0, 1, 4, 5, 7, 5, 4, 1], sea: [0, 2, 5, 7, 9, 7, 5, 2]};
const clamp = (v) => Math.max(0, Math.min(1, Number(v) || 0));
const prefs = (() => { try{ return JSON.parse(localStorage.getItem(PREF_KEY) || "{}"); }catch(_e){ return {}; } })();
let ac = null, bgmBus = null, seBus = null, unlocked = false, on = prefs.on !== false;
// 最大音量（2026-12-06）：はじめて この 版を ひらいた ときに、 BGM も 効果音も 声も 最大に（あとで スライダーで さげられる）
if(true){ prefs.vmax = 1; prefs.bgmVol = 1; prefs.seVol = 1; try{ localStorage.setItem(PREF_KEY, JSON.stringify({on: prefs.on !== false, bgmVol: 1, seVol: 1, vmax: 1})); }catch(_e){} }
let bgmVol = 1, seVol = 1;   // 音量は いつも 最大（2026-12-07）：スライダーは なし
// ===== 歩きまわる ときの BGM（フリー素材：Musopen CC0 ショパン・米海軍バンド（パブリックドメイン）。2026-12-06）=====
//  スタイル：おまかせ（きせつ）／クラシック／エントランス／はる／なつ／クリスマス／いままでの曲。 メニューで きりかえ。
const BGM_STYLES = ["auto", "classic", "orch", "entrance", "spring", "summer", "xmas", "old"];
const BGM_LABEL = {auto: "おまかせ（きせつ）", classic: "クラシック", orch: "オーケストラ", entrance: "エントランス", spring: "春", summer: "夏", xmas: "クリスマス", old: "いままでの曲"};
const WALK_OLD = {center: "town", grove: "cave", sky: "field", lagoon: "sea"};
let bgmStyle = BGM_STYLES.indexOf(prefs.bgmStyle) >= 0 ? prefs.bgmStyle : "auto", rawKey = "town";
// アトラクションの BGM：チーズいせき（ならぶ間・ライド）だけ 固定の 曲。 ほかの ぜんぶは「乗るたびに ランダム」（チーズの曲は ここに 入れない）
const RAND_POOL = ["fm_classic", "fm_entrance", "fm_spring", "fm_summer", "fm_xmas", "fm_orch"];
let randRaw = "", randPick = "", randLast = "";
// おばけやしき（id: ghost）の BGM：ふゆ＝クリスマスの 曲か チャイコフスキーだけ／ふゆ いがい＝有名な クラシック（オーケストラ・ショパン）だけ（2026-12-10）
// のりもの（と その ならぶ 場所）に いる あいだは、ドライブの BGM は「いまの きせつの フォルダ」の 曲だけ（ふゆ＝dream-frontier_winter だけ。bgm-classical は まぜない）（2026-12-20）。
//  チーズいせき と ランダムコースター（その ならぶ 場所・ランダムで えらばれた のりもの）は せんよう BGM／ふつうの 並びの まま
let scopeLast = "";
function rideSeasonOnly(){ try{ const g = window.__df && window.__df.game; if(!g) return scopeLast = "";
    const csn = () => { try{ const m = g.ride && g.ride.A && g.ride.A.music; return m === "cheeseseason"; }catch(_e){ return false; } };   // チーズいせきの きせつの おまつり（10・11こめ）だけ きせつの 曲
    const out = (id) => scopeLast = ((id === "cheese" && !csn()) || id === "randcoaster" || id === "__fountain" || !id) ? "" : "season";
    if(g.mode === "ride" && g.ride){ const r = g.ride, a = r.a || {}, id = a.kind === "queue" && a.orig ? a.orig.id : a.id; if(r.via && r.via.id === "randcoaster") return scopeLast = ""; return out(id); }
    // 自動モード：つぎに のる のりものが きまった ときから（乗る前から）その きせつの 曲だけ。 のりものの あいだ（つぎが きまる まえ）は そのまま
    if(g.auto && g.auto.on && g.mode === "walk"){ if(g.auto.tgt) return out(g.auto.tgt.id); return scopeLast; }
    return scopeLast = ""; }catch(_e){ return ""; } }
const isGhost = (raw) => typeof raw === "string" && raw.indexOf("rand:ghost:") === 0;
// きせつに あう 曲だけ：クリスマスは ふゆ だけ／はるの 曲は はる だけ／なつの 曲は なつ だけ（はるに クリスマスが ながれない）
// 2026-12-21：BGM の くぶん＝ christmas（12/1〜12/25）だけ クリスマスの 曲／12/26〜11/30 は ぜんぶ「ふつう」の 曲（えんしゅつの きせつは そのまま）
const xmasNow = () => { try{ return dfBgmPeriod(window.__df && window.__df.game) === "christmas"; }catch(_e){ return false; } };
const randPool = (ghost) => {
    // のりもの：クリスマスの あいだは クリスマスの 曲だけ（ランダム。おなじ 曲が つづけて 出ない）。 ほかは ふつうの 曲（ドライブでは その くぶんの フォルダ）
    // 火星・木星の 曲は ジェット・ワールドツアー ぞくよう（ほかでは つかわない）
    if(xmasNow()) return ["fm_xmas"];
    if(ghost) return ["fm_orch", "fm_classic"];
    return ["fm_classic", "fm_entrance", "fm_orch"]; };
// 2026-12-21：12/21 の 期間くぶんの 直しで けして しまった 曲リスト（PL・plName など）を もどす（これが ないと クリスマス・オーケストラ・バードスプラッシュの 曲を えらぶ ときに とまる）
// 1きょくずつ ながす 曲リスト（シャッフルの ふくろ：ぜんぶ 1まわり するまで おなじ 曲は 出ない。1きょく おわったら つぎの きょくへ）
//  xmas：bgm/xmas/01〜30.mp3 ＝ 有名クリスマス曲 ＋ チャイコフスキー（01〜03）／orch：bgm/orch/01〜05.mp3 ＝ 有名な オーケストラの クラシック
//  歌・合唱の 入った 曲は ながさない（5＝ハレルヤ・コーラス／6＝クリスマス・オラトリオ（合唱）／21＝アヴェ・マリア（歌））。 19＝キャロル・オブ・ザ・ベルズは 小鳥の さえずりの ように 聞こえる ため けした（2026-12-10）
//  2026-12-19：20（歓喜の歌）は バンド録音に 歌が 聞こえると いわれた ため、シンセの メロディのみ（歌・ノイズなし）に 入れかえた（bgm/xmas/20.mp3）
//  2026-12-16（その後）：9・10・22 は、シンセで つくった オリジナルの メロディのみの 曲（ノイズ・歌なし）に 入れかえた（tools/df_season_synth.py の df_gen_tunes）。 ふるい 録音は けしたまま
//  2026-12-16：9（きよしこの夜）・22（スター・オブ・ワンダー）も、同じ バンド録音で 歌の 心配が あるため けした（ファイルも ない）
//  2026-12-16：10（オー・ホーリー・ナイト）は 歌（歌詞）が 聞こえると いわれた ため けした。ファイルも ない（かわりは 31〜39 などの メロディのみの 曲）
//  2026-12-13：歌・合唱の 曲（5・6・16・21）と、ノイズ（古い 録音の シャー・パチパチ）が 大きい 曲（4・23〜30）を けした。ファイルも ない（NG_XMAS）。15は さいごの 1びょうに 声の ような 音が あったので、そこを きった
//  2026-12-13：けした 曲の かわりに、31〜39＝有名な クリスマス曲を シンセで えんそうした 新しい 曲（tools/df_xmas_synth.py で 作成。歌・ノイズ・小鳥の 声なし）
//  xmasg（冬の おばけやしき）：クリスマス・チャイコフスキーだけ → 8＝ヴィヴァルディ「冬」・20＝ベートーヴェン「歓喜の歌」も ぬく
export const XMAS_N = 39, ORCH_N = 5, SPL_N = 5;   // orch/06（1906年の 録音で ノイズが 大きい）は けした（2026-12-13）
export const NG_XMAS = [4, 5, 6, 16, 19, 21, 23, 24, 25, 26, 27, 28, 29, 30];   // ながさない（ファイルも ない）クリスマスの 曲：歌・合唱／ノイズが 大きい／小鳥の さえずりに きこえる
const ngSkip = (more) => Object.fromEntries(NG_XMAS.concat(more || []).map((n) => [n, 1]));
const PL = {
    xmas: {pre: "xmas", n: XMAS_N, skip: ngSkip(), cur: 0, last: 0, bag: []},
    xmasg: {pre: "xmas", n: XMAS_N, skip: ngSkip([8, 20]), cur: 0, last: 0, bag: []},
    orch: {pre: "orch", n: ORCH_N, skip: {}, cur: 0, last: 0, bag: []},
    spl: {pre: "spl", n: SPL_N, skip: {}, cur: 0, last: 0, bag: []}};   // バードスプラッシュ ぞくよう：bgm/spl/01〜05.mp3（メロディだけ・歌なし。ほかの アトラクション・歩く曲では ぜったいに ながさない）
const plOf = (pre, raw) => pre === "orch" ? PL.orch : pre === "spl" ? PL.spl : (isGhost(raw) ? PL.xmasg : PL.xmas);
const plName = (L) => {
    if(!L.cur){
        if(!L.bag.length){ L.bag = Array.from({length: L.n}, (_, i) => i + 1).filter((n) => !L.skip[n]); for(let i = L.bag.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [L.bag[i], L.bag[j]] = [L.bag[j], L.bag[i]]; } if(L.bag.length > 1 && L.bag[L.bag.length - 1] === L.last){ L.bag.unshift(L.bag.pop()); } }
        L.cur = L.bag.pop(); }
    return L.pre + "_" + String(L.cur).padStart(2, "0"); };
const plReset = (L) => { L.last = L.cur; L.cur = 0; };
const NORMAL_WALK = ["fm_classic", "fm_entrance", "fm_orch"];
const WALK_POOL = {xmas: ["fm_xmas", "fm_classic", "fm_entrance", "fm_orch"], normal: NORMAL_WALK};
const WB = {season: "", bag: [], cur: "", last: ""};
const seasonNow = () => xmasNow() ? "xmas" : "normal";
const walkShuffleOn = (raw) => bgmStyle === "auto" && typeof raw === "string" && raw.indexOf("walk:") === 0;
const walkPick = (season) => {
    const pool = WALK_POOL[season] || WALK_POOL.normal;
    if(WB.season !== season){ WB.season = season; WB.bag = []; WB.cur = ""; }
    if(!WB.cur){
        if(!WB.bag.length){ const bag = pool.slice(); for(let i = bag.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if(bag.length > 1 && bag[bag.length - 1] === WB.last) bag.unshift(bag.pop()); WB.bag = bag; }
        WB.cur = WB.bag.pop(); }
    return WB.cur; };
const walkReset = () => { WB.last = WB.cur; WB.cur = ""; };
// 専用曲は、そのアトラクションに乗って（ならんで）いるあいだだけ。ほかのアトラクション・園内・どんな設定でも 絶対に流さない（かならず 季節の曲にもどす）
//   cheeseq（まちれつ＝クシコス・ポスト・ループ）／cheeseride0／cheeseride／cheeseride2 … チーズいせきだけ（2026-12-20：cheeseride0・2 ＝ cheeseride の さいしょの 30びょう） ／ mars … ジェット・ワールドツアーの 火星の コースターだけ ／ jupiter … 木星の コースターだけ（ランダムコースターの中に出る）
const OWN_BGM = {cheeseq: "cheese", cheeseride: "cheese", mars: "worldjet", jupiter: "worldjet", safariride: "safari", cheesepre: "cheese"};   // safariride＝ふしぎサファリに のっている あいだだけ（2026-12-21）
   // cheeseride0＝のりこみ＋さいしょの チーズ（cheeseride の さいしょの 30びょう）／cheeseride＝ふつうの 7エリア（31びょう×7・4ふん）／cheeseride2＝フィナーレ（cheeseride の さいしょの 30びょう）（2026-12-20）。 cheeseseason＝きせつの 2エリア＝きせつげんていの 曲を ランダムで（このあと resolveKey0 で きめる）
function ownerNow(){ try{ const g = window.__df && window.__df.game; if(!(g && g.mode === "ride" && g.ride && g.ride.a)) return ""; const a = g.ride.a; return a.kind === "queue" && a.orig && a.orig.id === "cheese" ? "cheese" : a.id; }catch(_e){ return ""; } }   // チーズいせきの キューラインも「チーズいせき」あつかい（まちれつBGM）
// 火星の 曲は 火星の コースター（第1幕）だけ・木星の 曲は 木星の コースター（第2幕）だけ（2026-12-11）：ジェット・ワールドツアーの 中でも 入れかわらない
function jetActNow(){ try{ const A = window.__df.game.ride.A; return A && (A.id === "jupiter" || A.music === "jupiter") ? "jupiter" : "mars"; }catch(_e){ return "mars"; } }
function resolveKey(name){
    let k = resolveKey0(name);
    if(OWN_BGM[k] && OWN_BGM[k] !== ownerNow()) k = resolveKey0("walk:center");
    if((k === "mars" || k === "jupiter") && ownerNow() === "worldjet") k = jetActNow();
    if(/^spl_\d\d$/.test(k) && ownerNow() !== "splash") k = "spl_bag";   // 曲名を 直接 指定しても、バードスプラッシュいがいでは ながさない
    if(k === "spl_bag") return ownerNow() === "splash" ? plName(PL.spl) : resolveKey(resolveKey0("walk:center"));   // バードスプラッシュに のって いる あいだだけ
    return k === "fm_xmas" ? plName(plOf("xmas", name)) : k === "fm_orch" ? plName(PL.orch) : k;
}
function resolveKey0(name){
    if(name === "cheeseseason"){ walkReset(); return resolveKey0("walk:center"); }   // チーズいせき 10・11こめの へや：きせつげんてい（ふゆ＝クリスマス／はる・なつ・あき＝その きせつの 曲）の BGM を ライドごとに ランダムで
    if(typeof name === "string" && name.indexOf("rand:splash:") === 0){
        if(randRaw !== name){ randRaw = name; plReset(PL.spl); try{ if(window.AREBgm && window.AREBgm.random) window.AREBgm.random(); }catch(_e){} }
        return "spl_bag";
    }
    if(typeof name === "string" && name.indexOf("rand:") === 0){
        if(randRaw !== name){
            // ならぶ ばしょ（rand:q_<のりもの>:…）から そのまま のりもの本体（rand:<のりもの>:…）へ うつる とき（＝プレーショーの はじまり）は、曲を かえない（2026-12-20）。
            //  ドライブの 曲（AREBgm.random）も そのまま／のりものの 曲の きまりに あわない 曲だけ えらびなおす
            const qm = /^rand:q_([A-Za-z0-9]+):/.exec(randRaw), rm = /^rand:([A-Za-z0-9]+):/.exec(name), prev = randRaw;
            let auto0 = false; try{ auto0 = !!(window.__df && window.__df.game && window.__df.game.auto && window.__df.game.auto.on); }catch(_e){}
            const qn = /^rand:q_([A-Za-z0-9]+):/.exec(name);
            if(auto0 && qm && qn && qm[1] === qn[1] && randPick){ randRaw = name; return randPick; }   // 自動：ならぶ ばしょの なかの エリアが かわっても 曲は かえない（ショーまで ほんの すうびょうなので）
            if(qm && rm && qm[1] === rm[1] && randPick && randPool(isGhost(name)).indexOf(randPick) >= 0){
                randRaw = name;
                if(randPick === "fm_xmas"){ const l0 = plOf("xmas", prev), l1 = plOf("xmas", name); if(l0 !== l1){ if(l0.cur && !l1.skip[l0.cur]){ l1.cur = l0.cur; l1.bag = l1.bag.filter((n) => n !== l0.cur); } else plReset(l1); } }
                return randPick;
            }
        }
        // 自動モード：あるいていた 曲のまま プレーショー（待ち列の ショー）に はいる（曲を かえない・ドライブの 曲も そのまま）（2026-12-20）
        if(randRaw !== name && !randRaw && /^rand:q_/.test(name)){
            let auto = false; try{ auto = !!(window.__df && window.__df.game && window.__df.game.auto && window.__df.game.auto.on); }catch(_e){}
            const pk = /^xmas_\d+$/.test(key) ? "fm_xmas" : /^orch_\d+$/.test(key) ? "fm_orch" : /^fm_/.test(key) ? key : "";
            if(auto && pk && randPool(false).indexOf(pk) >= 0){ randRaw = name; randPick = pk; randLast = pk; return pk; }
            if(auto){ randRaw = name; const all = randPool(false), pool = all.filter((k) => k !== randLast); randPick = (pool.length ? pool : all)[Math.floor(Math.random() * (pool.length || all.length))]; randLast = randPick; if(randPick === "fm_xmas") plReset(plOf("xmas", name)); else if(randPick === "fm_orch") plReset(PL.orch); return randPick; }   // ドライブの 曲は かえない（AREBgm.random を よばない）
        }
        if(randRaw !== name){ randRaw = name; const all = randPool(isGhost(name)); let pool = all.filter((k) => k !== randLast); if(!pool.length) pool = all; randPick = pool[Math.floor(Math.random() * pool.length)]; randLast = randPick; if(randPick === "fm_xmas") plReset(plOf("xmas", name)); else if(randPick === "fm_orch") plReset(PL.orch); try{ if(window.AREBgm && window.AREBgm.random) window.AREBgm.random(); }catch(_e){} }
        return randPick;
    }
    if(typeof name !== "string" || name.indexOf("walk:") !== 0) return name;
    const zone = name.slice(5) || "center";
    if(bgmStyle === "old") return WALK_OLD[zone] || "town";
    if(bgmStyle !== "auto") return {classic: "fm_classic", entrance: "fm_entrance", spring: "fm_spring", summer: "fm_summer", xmas: "fm_xmas", orch: "fm_orch"}[bgmStyle];
    const season = seasonNow();
    return walkPick(season);
}
let bgmTimer = null, step = 0, key = "town", activeAudio = null, activeKey = "", pendingAudio = null, fadeToken = 0;
const tracks = {}, failedTracks = {}; let gapName = "";   // failedTracks：読めなかった 時刻。RETRY_MS たったら もう一度 読みに いく（2027-01-02：前は 一度 失敗すると 開き直すまで その曲が 鳴らなかった）
const RETRY_MS = 20000;
function markFailed(name){ failedTracks[name] = Date.now(); }
// 火星・木星（ジェット・ワールドツアー）だけは、本物のクラシック音源をこの自前フォルダから読む（他のエリアは従来どおりgame2/quest2/bgm/）
const LOCAL_BGM = {safariride: 1, cheesepre: 1, mars: 1, jupiter: 1, cheeseq: 1, cheeseride: 1, fm_classic: 1, fm_entrance: 1, fm_spring: 1, fm_summer: 1};   // チーズいせき：ならぶ間（0:00〜6:00）／ライド（6:00〜さいごまで）は、曲の 切りだし
const RESTART = {cheeseq: 1, cheeseride0: 1, cheeseride: 1, cheeseride2: 1};   // はじまるたびに あたまから
let keepPos = false, keepTimer = 0;   // 画面を はなれて もどった 直後だけ true：いま鳴らしていた 曲は あたまからに しない
// いま ながれている 曲名を 画面の すみに 小さく 出す（2026-12-20。ドライブの 曲は are-bgm.js が 出す。ここは ゲームが じぶんで ならす 曲）
const NOW_NAME = {safariride: "ジャングル・ジープ", cheesepre: "いせきの たんけん マーチ", cheeseq: "クシコス・ポスト", cheeseride0: "ハンガリー狂詩曲 第2番", cheeseride: "ハンガリー狂詩曲 第2番", cheeseride2: "ハンガリー狂詩曲 第2番", mars: "火星", jupiter: "木星", fm_classic: "クラシックの 曲", fm_entrance: "エントランスの 曲", fm_spring: "春の 曲", fm_summer: "夏の 曲", fm_xmas: "クリスマスの 曲", fm_orch: "オーケストラの クラシック"};
function nowName(k){
    if(!k) return "";
    if(NOW_NAME[k]) return NOW_NAME[k];
    let m = /^(xmas|orch|spl)_(\d\d)$/.exec(k);
    if(m) return (m[1] === "xmas" ? "クリスマスの 曲 " : m[1] === "orch" ? "オーケストラの クラシック " : "バードスプラッシュの 曲 ") + (+m[2]);
    if(k.indexOf("score:") === 0) return k === "score:yarisugi" ? "やりすぎアドベンチャーの 曲" : (k === "score:aigaku" || k.indexOf("score:aigaku_") === 0) ? "AI学園の 曲" : (k === "score:meiji" || k.indexOf("score:meiji_") === 0) ? "「明示」の 曲" : (k === "score:kiki" || k.indexOf("score:kiki_") === 0) ? "「危機一髪」の 曲" : (k === "score:shoku" || k.indexOf("score:shoku_") === 0) ? "「職業選択」の 曲" : (k === "score:devil" || k.indexOf("score:devil_") === 0) ? "「デビルバイト」の 曲" : k === "score:saturn" ? "土星の 曲" : k === "score:skyx" ? "虹の 鍵盤の 橋の 曲" : k === "score:kaleido" ? "水晶の 万華鏡の 曲" : k === "score:kagee" ? "影絵劇場の 曲" : k === "score:wshow" ? "噴水ショーの 曲" : k === "score:kawa" ? "チーズの 川の 曲" : k === "score:neon" ? "ネオン 都市の 曲" : k === "score:koubou" ? "お菓子 工房の 曲" : k === "score:zerog" ? "無重力の 部屋の 曲" : k === "score:kujira" ? "光の くじらの 曲" : k === "score:rewind" ? "さかさまの 一日の 曲" : k === "score:migra" ? "大移動の 曲" : "アトラクションの 曲";
    return "広場の曲";
}
const dfNow = (k) => { try{ if(window.AREBgm && window.AREBgm.setNow) window.AREBgm.setNow(nowName(k)); }catch(_e){} };
const hz = (n) => 261.63 * Math.pow(2, n / 12);
// ---- ぜんたいの 音の 大きさ（2026-12-20）----
// <audio>（BGM・声）は volume が 1 までなので、WebAudio の マスターに つなぎなおして BOOST ばい。 リミッターで われを ふせぐ。
// ほかの サイトの 音（CORS なし）は つなぐと 無音に なるので、おなじ サイトの もの（blob: も 含む）だけ。 ac が まだ うごいていない ときは そのまま（あとの 再生で つなぐ）。
const BOOST = (typeof window !== "undefined" && +window.__DF_BOOST) || 2.2;
let master = null, limiter = null;
const hooked = new WeakSet(); let nHooked = 0;
try{ window.__dfAudioDbg = () => ({boost: BOOST, state: ac && ac.state, hooked: nHooked, master: !!master}); }catch(_e){}
function hookEl(a){
    try{
        if(!a || hooked.has(a) || !ac || ac.state !== "running" || !master) return;
        const u = a.currentSrc || a.src || ""; if(!u) return;
        if(!/^(blob:|data:)/.test(u)){ const o = new URL(u, location.href); if(o.origin !== location.origin) { hooked.add(a); return; } }
        hooked.add(a); const src = ac.createMediaElementSource(a); src.connect(master); nHooked++;
    }catch(_e){}
}
try{
    if(typeof HTMLMediaElement !== "undefined" && !HTMLMediaElement.prototype.__dfBoost){
        const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.__dfBoost = 1;
        HTMLMediaElement.prototype.play = function(){ try{ if(this instanceof HTMLAudioElement){ hookEl(this); if(hooked.has(this) && ac && ac.state !== "running") ac.resume().catch(() => {}); } }catch(_e){} return pl.apply(this, arguments); };
    }
}catch(_e){}

function ensure(){
    if(ac) return ac;
    try{
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if(!AudioContextClass) return null;
        ac = new AudioContextClass();
        // 2026-12-20：ぜんぶの 音（BGM・声・こうかおん）を さらに 大きく：マスター（BOOST ばい）→ リミッター（われない ように おさえる）→ スピーカー
        master = ac.createGain(); master.gain.value = BOOST;
        limiter = ac.createDynamicsCompressor(); limiter.threshold.value = -3; limiter.knee.value = 0; limiter.ratio.value = 20; limiter.attack.value = .002; limiter.release.value = .12;
        master.connect(limiter); limiter.connect(ac.destination);
        bgmBus = ac.createGain(); bgmBus.gain.value = bgmVol; bgmBus.connect(master);
        seBus = ac.createGain(); seBus.gain.value = seVol; seBus.connect(master);
    }catch(_e){ ac = null; }
    return ac;
}

// 電話などの 割り込みの あと、音の しくみが "suspended"（iPhone では "interrupted"）の まま 止まって いる ことが ある。
// はじまった あとで 動いて いなければ、画面に もどった とき・次に 画面や キーに さわった ときに もう一度 動かす（2026-12-30）
function wake(){ if(!unlocked || !ac || ac.state === "running" || ac.state === "closed") return; try{ const pr = ac.resume(); if(pr && pr.catch) pr.catch(() => {}); }catch(_e){} }
const score = createScore({ac: () => (unlocked && on && !(window.AREBgm && window.AREBgm.owns && window.AREBgm.owns()) && ensure()) ? ac : null, bus: () => bgmBus});
let wind = null;
function ensureWind(){
    if(wind || !unlocked || !on || !ensure()) return wind;
    const n = ac.sampleRate * 2, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); let s = 987654; for(let i = 0; i < n; i++){ s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true; const fl = ac.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = 500; fl.Q.value = .6; const gn = ac.createGain(); gn.gain.value = 0;
    src.connect(fl); fl.connect(gn); gn.connect(seBus); src.start(); return wind = {src, fl, gn};
}
function burst(freq, dur, vol, q){
    if(!unlocked || !on || !ensure()) return; const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); for(let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ac.createBufferSource(); src.buffer = buf; const fl = ac.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = freq; fl.Q.value = q || 1.2; const gn = ac.createGain(); gn.gain.value = vol; src.connect(fl); fl.connect(gn); gn.connect(seBus); src.start();
}
function savePrefs(){ try{ localStorage.setItem(PREF_KEY, JSON.stringify({on, bgmVol, seVol, vmax: 1, bgmStyle})); }catch(_e){} }

function tone(f, d, type, v, when, bus){
    if(!unlocked || !on || !ensure()) return;
    const startAt = ac.currentTime + (when || 0), oscillator = ac.createOscillator(), gain = ac.createGain();
    oscillator.type = type || "sine"; oscillator.frequency.value = f;
    gain.gain.setValueAtTime(0, startAt); gain.gain.linearRampToValueAtTime(v || .2, startAt + .02); gain.gain.exponentialRampToValueAtTime(.0001, startAt + d);
    oscillator.connect(gain); gain.connect(bus === "bgm" ? bgmBus : seBus); oscillator.start(startAt); oscillator.stop(startAt + d + .05);
}

function stopSynthBgm(){ clearInterval(bgmTimer); bgmTimer = null; }

function startSynthBgm(){
    if(bgmTimer || !unlocked || !on || !ensure()) return;
    bgmTimer = setInterval(() => {
        const scale = SCALES[key] || SCALES.town, note = scale[step % scale.length];
        tone(hz(note - 12), .5, "sine", .07, 0, "bgm");
        if(step % 2 === 0) tone(hz(scale[(step * 3) % scale.length] + 12), .35, "triangle", .035, 0, "bgm");
        if(step % 8 === 0) tone(hz(scale[0] - 24), 1.4, "sine", .08, 0, "bgm");
        step++;
    }, 420);
}

function getTrack(name){
    if(failedTracks[name]){ if(Date.now() - failedTracks[name] < RETRY_MS) return null; delete failedTracks[name]; delete tracks[name]; }
    if(tracks[name]) return tracks[name];
    try{
        const isX = /^(xmas|orch|spl)_\d\d$/.test(name);
        const rel = isX ? ("../bgm/" + name.split("_")[0] + "/" + name.slice(name.indexOf("_") + 1) + ".mp3") : LOCAL_BGM[name] ? ("../bgm/" + name + ".mp3") : ("../../game2/quest2/bgm/" + name + ".mp3");
        const audio = new Audio(new URL(rel, import.meta.url).href);
        audio.loop = !isX; audio.setAttribute("data-df-bgm", "1");   // ドライブの BGM（are-bgm.js）が 鳴っている あいだは、この目印の 曲を すべて とめる（ループしない クリスマスの 曲が 重なっていた）
        if(isX) audio.addEventListener("ended", () => { try{ audio.currentTime = 0; }catch(_e){} plReset(plOf(name.split("_")[0] === "orch" ? "orch" : name.split("_")[0] === "spl" ? "spl" : "xmas", rawKey)); if(walkShuffleOn(rawKey)) walkReset(); if(key === name){ const k = resolveKey(rawKey); key = k; syncBgm(); } });
        else if(/^fm_/.test(name)) audio.addEventListener("ended", () => { try{ audio.currentTime = 0; }catch(_e){} if(key === name && walkShuffleOn(rawKey)){ walkReset(); const k = resolveKey(rawKey); key = k; syncBgm(); } });   // 歩く曲：おわったら つぎの 曲へ（ふだんの 長い曲は ループ） audio.preload = "auto"; audio.volume = 0;
        if(/^fm_/.test(name)){ let seeked = false; audio.addEventListener("loadedmetadata", () => { if(seeked) return; seeked = true; try{ const d = audio.duration; if(d > 180) audio.currentTime = Math.random() * (d - 120); }catch(_e){} }); }   // さいしょに ひらく ときは ランダムな 場所から（毎回 同じ 曲から はじまらない）
        audio.addEventListener("error", () => { markFailed(name); if(key === name){ activeAudio = null; activeKey = ""; startSynthBgm(); } });
        tracks[name] = audio;
        return audio;
    }catch(_e){ markFailed(name); return null; }
}

// いま鳴らしてよい曲（next と、うすれていく previous）いがいは、ぜんぶ止める。
// 切りかえの 途中で また 別の曲に かわると、うすれている 途中の 前の曲が 止まらずに 小さく 鳴りつづけ、
// 洞窟の曲と チーズいせきの List123 が 重なっていた（このアトラクションは List123 だけを 流す）
function silenceOthers(keepA, keepB){
    for(const name of Object.keys(tracks)){ const a = tracks[name]; if(a !== keepA && a !== keepB && !a.paused){ try{ a.pause(); }catch(_e){} a.volume = 0; } }
}
async function syncBgm(){
    if(!on){ dfNow(""); }
    if(!on || document.hidden){ fadeToken++; pendingAudio = null; if(activeAudio) activeAudio.pause(); stopSynthBgm(); score.stop(); return; }
    if(!unlocked) return;
    if(key.indexOf("score:") === 0){ dfNow(key); fadeToken++; pendingAudio = null; if(activeAudio){ activeAudio.pause(); activeAudio = null; activeKey = ""; } stopSynthBgm(); score.start(key.slice(6)); return; }
    score.stop();
    const requestKey = key, next = getTrack(requestKey);
    if(!next){ dfNow("synth"); startSynthBgm(); return; }
    if(/^fm_/.test(requestKey)) next.loop = !walkShuffleOn(rawKey);   // 歩くときは 1まわりで つぎの 曲へ／のりもの・せっていで えらんだ 曲は ループ
    if(next === activeAudio && !next.paused){ silenceOthers(next, null); next.volume = bgmVol; stopSynthBgm(); return; }
    if(next === activeAudio && gapName === requestKey && next.paused) return;   // チーズいせきの 1びょうの すきま：とめている あいだは あたまから ながしなおさない
    if(next === pendingAudio) return;
    gapName = "";
    lastSwitchAt = performance.now();
    const token = ++fadeToken, previous = activeAudio, previousVolume = previous ? previous.volume : 0, prevKey = activeKey;
    silenceOthers(next, previous);                                  // 前の前の曲が のこっていたら、ここで 止める
    const fadeMs = (RESTART[requestKey] || RESTART[prevKey]) ? 300 : 800;      // チーズいせきの 曲と ほかの曲は、ほとんど 重ねない
    pendingAudio = next; next.volume = 0; if(RESTART[requestKey] && !(keepPos && next === activeAudio)){ try{ next.currentTime = 0; }catch(_e){} }   // 2026-12-20：ブラウザを はなれて もどった ときは、同じ 曲を つづきから（あたまに もどさない）
    try{ await next.play(); }
    // AbortError＝さいせいが はじまる 前に 別の曲へ かわった だけ（曲は こわれて いない）。こわれた あつかいに すると、ページを ひらきなおすまで その曲が 二度と ならなかった（チーズいせき・2026-12-13）
    catch(error){ if(pendingAudio === next) pendingAudio = null; if(error && (error.name === "NotAllowedError" || error.name === "AbortError")) return; markFailed(requestKey); startSynthBgm(); return; }
    if(token !== fadeToken){ next.pause(); next.volume = 0; if(pendingAudio === next) pendingAudio = null; return; }
    pendingAudio = null; activeAudio = next; activeKey = key; dfNow(key); stopSynthBgm();
    const startedAt = performance.now();
    const fade = (now) => {
        if(token !== fadeToken) return;
        const progress = Math.max(0, Math.min(1, (now - startedAt) / fadeMs));   // 時刻が開始より わずかに前でも マイナスにしない（音量が範囲外になり エラーで 無音になるのを防ぐ）
        next.volume = bgmVol * progress;
        if(previous && previous !== next) previous.volume = previousVolume * (1 - progress);
        if(progress < 1) requestAnimationFrame(fade);
        else if(previous && previous !== next){ previous.pause(); previous.currentTime = 0; }
    };
    fade(startedAt);
}

// ===== 見はり（2026-12-09）：曲は かならず 1きょくだけ =====
//  ・うすれていく 前の曲は 切りかえの 1.5びょう いない だけ ゆるす。それ いがいで 2つ以上 鳴っていたら、いま 選ばれている 1つ いがいを 止める
//  ・ドライブの BGM（are-bgm.js）が 鳴らしている あいだは、ゲームの 曲は ぜんぶ 止める
let lastSwitchAt = 0;
setInterval(() => {
    try{
        if(performance.now() - lastSwitchAt < 1600) return;
        const owns = !!(window.AREBgm && window.AREBgm.owns && window.AREBgm.owns());
        for(const name of Object.keys(tracks)){ const a = tracks[name]; if(!a.paused && (owns || (a !== activeAudio && a !== pendingAudio))){ a.pause(); a.volume = 0; } }
        // 2026-12-20：チーズいせきの フィナーレで クシコス・ポストが ならなかった 対策。 切りかえの 途中で play() が 中断（AbortError）されると、そのまま 無音に なることが あった → 1びょうごとに「ならす はずの 曲」と くらべて、ちがえば ならしなおす。 フェードが 止まって 音量が 小さい ままに なっても もどす
        if(on && unlocked && !document.hidden && !owns && !pendingAudio && key.indexOf("score:") !== 0){
            const want = key.indexOf("rand:") === 0 ? null : getTrack(key);
            if(want && (want !== activeAudio || want.paused)) syncBgm();
            else if(activeAudio && !activeAudio.paused && activeAudio.volume < bgmVol - .02) activeAudio.volume = bgmVol;
        }
    }catch(_e){}
}, 1000);
// いま ながれている きょくの いち・ながさ（スカイフォールが「きょくに あわせて おちる」ために よむ）
try{ window.__dfMusicClock = () => (activeAudio && !activeAudio.paused && isFinite(activeAudio.duration) && activeAudio.duration > 30) ? {pos: activeAudio.currentTime, dur: activeAudio.duration} : null; }catch(_e){}
// 声（ナレーション）が 鳴っている あいだ、BGM を さげる（声が BGM に うもれないように。2026-12-15）
window.__dfMusicEl = () => activeAudio || null;
window.__dfDuckBus = (f) => { try{ if(bgmBus) bgmBus.gain.value = bgmVol * f; }catch(_e){} };
export const Snd = {
    init(){
        try{ window.addEventListener("are-dfdate", () => { const k = resolveKey(rawKey); if(k !== key){ key = k; syncBgm(); } }); }catch(_e){}
        if(seBus){ bgmBus.gain.value = bgmVol; seBus.gain.value = seVol; }
        document.addEventListener("visibilitychange", () => {
            if(document.hidden){ keepPos = true; clearTimeout(keepTimer); fadeToken++; pendingAudio = null; if(activeAudio) activeAudio.pause(); stopSynthBgm(); score.stop(); if(wind) wind.gn.gain.value = 0; }
            else{ wake(); syncBgm(); clearTimeout(keepTimer); keepTimer = setTimeout(() => { keepPos = false; }, 4000); }
        });
        for(const ev of ["pointerdown", "touchend", "keydown"]) addEventListener(ev, wake, {capture: true, passive: true});
    },
    resume(){ unlocked = true; if(ensure()) wake(); syncBgm(); },
    setOn(value){ on = !!value; savePrefs(); if(!on){ fadeToken++; pendingAudio = null; Object.values(tracks).forEach((audio) => { audio.pause(); audio.volume = 0; }); activeAudio = null; activeKey = ""; stopSynthBgm(); score.stop(); if(wind) wind.gn.gain.value = 0; } else syncBgm(); },
    isOn: () => on,
    setVol(value){ /* 音量は 最大に 固定 */ },
    getVol: () => bgmVol,
    setSeVol(value){ /* 音量は 最大に 固定 */ },
    getSeVol: () => seVol,
    // 1音だけ（鍵盤の 橋など）。midi の 番号。
    note(m){ const f = 440 * Math.pow(2, (m - 69) / 12); tone(f, .55, "triangle", .1); tone(f * 2, .3, "sine", .035); },
    sfx(name){
        const sounds = {
            coin: () => { tone(988, .12, "square", .12); tone(1319, .2, "square", .12, .08); },
            clue: () => tone(660, .25, "triangle", .2),
            ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, "triangle", .2, i * .09)),
            ng: () => tone(150, .3, "sawtooth", .15),
            stamp: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, .3, "triangle", .22, i * .1)),
            start: () => [392, 523, 659].forEach((f, i) => tone(f, .18, "square", .1, i * .08)),
            fan: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .22, "triangle", .2, i * .12)),
            climb: () => tone(120, .5, "square", .08),
            drop: () => { for(let i = 0; i < 12; i++) tone(900 - i * 60, .12, "sawtooth", .06, i * .05); },
            splash: () => tone(90, .6, "sawtooth", .2),
            boo: () => { tone(180, .6, "sawtooth", .1); tone(150, .8, "triangle", .1, .1); },
            shot: () => tone(1400, .08, "square", .1),
            hit: () => { tone(880, .12, "triangle", .2); tone(1320, .2, "triangle", .2, .06); },
            gold: () => [784, 988, 1319, 1568, 2093].forEach((f, i) => tone(f, .26, "triangle", .2, i * .06)),
            // のりこみ・演出（2026-11-27）
            bell: () => { tone(1568, .5, "sine", .16); tone(2093, .6, "sine", .1, .02); tone(1568, .5, "sine", .12, .32); },
            door: () => { tone(220, .35, "sawtooth", .07); tone(165, .5, "sawtooth", .06, .12); },
            clack: () => { tone(2300, .04, "square", .06); tone(110, .1, "square", .08, .02); },
            belt: () => [0, 1, 2, 3, 4, 5].forEach((i) => tone(95, .07, "square", .05, i * .11)),
            whoosh: () => { for(let i = 0; i < 10; i++) tone(300 + i * 90, .09, "sawtooth", .035, i * .035); },
            sparkle: () => [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, .18, "sine", .1, i * .06)),
            // 年末・年始（2026-12-26）：ゴーン（除夜の鐘）／ドン・ドン・シャン（太鼓と 鈴）
            joya: () => { burst(240, .22, .22, 1.4); tone(98, 5.2, "sine", .2); tone(98.8, 5.2, "sine", .12); tone(196.5, 3.8, "sine", .09); tone(263, 3.0, "sine", .06); tone(415, 1.8, "triangle", .03); },
            taiko: () => { [0, .32, .5].forEach((t, i) => { tone(72, .5, "sine", .42, t); tone(146, .14, "triangle", .16, t); }); for(let i = 0; i < 6; i++) tone(i % 2 ? 3520 : 3136, .24, "sine", .045, .75 + i * .07); },
            rumble: () => { tone(55, .9, "sawtooth", .14); tone(70, .8, "square", .06, .05); burst(120, .9, .22, .8); },
            warp: () => { for(let i = 0; i < 14; i++) tone(180 + i * i * 9, .1, "triangle", .07, i * .03); },
            alarm: () => [0, 1, 2, 3].forEach((i) => tone(i % 2 ? 660 : 880, .16, "square", .09, i * .18)),
            boing: () => { for(let i = 0; i < 6; i++) tone(260 + Math.sin(i * 1.3) * 140, .08, "sine", .14, i * .045); },
            pop: () => { tone(880, .06, "triangle", .16); tone(1320, .08, "triangle", .12, .04); },
            cheer: () => [523, 659, 784, 988, 1175].forEach((f, i) => tone(f, .22, "triangle", .14, i * .07)),
            crash: () => { burst(160, .8, .6, .7); burst(900, .4, .4, 1.1); tone(68, .9, "sawtooth", .28); tone(46, 1.1, "square", .2, .03); tone(1500, .1, "square", .1); [0, 1, 2, 3].forEach((i) => tone(300 - i * 50, .2, "sawtooth", .12, .18 + i * .08)); },
            // チーズ遺跡の 演出（2026-11-29）
            fall: () => { for(let i = 0; i < 22; i++) tone(1100 - i * 38, .16, "sine", .08, i * .07); },                                  // ひゅーーー（おちる）
            chime: () => [1319, 1760, 2349, 2637, 3136].forEach((f, i) => tone(f, .5, "sine", .1, i * .09)),                         // ひかりに つつまれる
            fire: () => { burst(300, 1.3, .5, .6); burst(900, .9, .25, 1.2); tone(90, 1.2, "sawtooth", .12); },                      // ボォーッ（ひを ふく）
            gale: () => { burst(600, 1.8, .22, .7); burst(1400, 1.4, .1, .9); },                                              // ビュオォッ（かざきりおと）
            roar: () => { tone(70, 1.3, "sawtooth", .22); tone(52, 1.5, "square", .14, .05); burst(220, 1.2, .3, .6); },      // グオォォ（おおきな いきものの ほえごえ）
            thump: () => { tone(58, .14, "sine", .3); tone(44, .2, "sine", .25, .14); },                                      // ドクン（しんぞう）
            boom: () => { burst(110, .55, .42, .7); tone(62, .5, "sine", .28); tone(93, .28, "triangle", .12); },          // ドンッ！（ようがんが ふき上がる。2026-12-26：呼んでいたのに 定義が なく 無音だった）
            slide: () => { for(let i = 0; i < 10; i++) tone(210 - i * 7, .22, "sine", .05, i * .1); burst(500, 1.0, .12, .8); },     // ずるずる（チーズの かわを すべる）
            shutter: () => { tone(3200, .03, "square", .1); tone(1800, .05, "square", .1, .05); burst(2500, .1, .2, 2); },           // パシャッ
            heart: () => { tone(56, .16, "sine", .4); tone(50, .22, "sine", .3, .17); },   // ドクン・ドクン（しんぞうの おと）
            thunk: () => { tone(90, .18, "square", .16); burst(300, .12, .2, 1); },
            whomp: () => { tone(60, .5, "sawtooth", .22); tone(40, .6, "square", .14, .02); burst(160, .4, .3, .8); },
            tick: () => tone(1800, .03, "square", .05),
            plop: () => { tone(500, .08, "sine", .14); tone(260, .14, "sine", .14, .06); },
            lift: () => [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => { tone(2300, .03, "square", .04, i * .13); tone(95, .06, "square", .05, i * .13 + .02); }),   // ガチャガチャ（のぼる）
            // AI学園・おわり（2026-12-22）：ミライの でんげん・ホログラム
            powerdown: () => { [988, 784, 659, 523, 392, 294, 196, 147].forEach((f, i) => tone(f, .55, "sine", .1 - i * .008, i * .22)); },   // すうっと 力が ぬけて いく
            blip: () => { tone(1568, .12, "sine", .1); tone(1175, .22, "sine", .08, .1); },   // ぴっ・ぴ
            hum: () => { tone(110, 1.6, "triangle", .06); tone(165, 1.3, "sine", .04, .05); },   // ミライの ちいさな うなり
            scan: () => { for(let i = 0; i < 16; i++) tone(700 + i * 90, .09, "sine", .05, i * .09); burst(3200, 1.4, .05, 2.4); },   // スキャンの おと
            ping: () => { tone(1976, .7, "sine", .09); tone(2960, .5, "sine", .04, .01); },   // ちりん
            smash: () => { burst(130, 1.0, .65, .6); burst(1200, .5, .45, 1.0); tone(60, 1.2, "sawtooth", .3); tone(40, 1.4, "square", .22, .04); [0, 1, 2, 3, 4, 5].forEach((i) => tone(900 + i * 220, .14, "triangle", .1, .25 + i * .05)); }
        };
        if(sounds[name]) sounds[name]();
    },
    // のりもの：かぜの おと・レールの おと・きょくの つよさ
    ride(o){ const w = ensureWind(); if(!w) return; const t = ac.currentTime, v = Math.max(0, Math.min(1, o.v || 0)); w.gn.gain.setTargetAtTime(Math.min(.45, v * v * .5 + .015), t, .15); w.fl.frequency.setTargetAtTime(340 + v * 2300, t, .2); score.setIntensity(o.music === undefined ? v : o.music); },
    rideStop(){ if(wind && ac) wind.gn.gain.setTargetAtTime(0, ac.currentTime, .12); score.setIntensity(0); },
    clack(v, chain){ if(chain){ tone(2300, .03, "square", .035); burst(1500, .03, .09, 2); } else { burst(700 + v * 500, .05, .06 + .1 * v, 1.4); tone(62, .08, "square", .05 * v); } },
    // バードスプラッシュの 専用曲も、ドライブの 曲より ゆうせん（のっている あいだだけ）
    scopeTick(){ try{ if(window.AREBgm && window.AREBgm.scope) window.AREBgm.scope(rideSeasonOnly()); }catch(_e){} },
    setBgm(name){ if(typeof name === "string" && name.indexOf("rand:") !== 0) randRaw = ""; rawKey = name; key = resolveKey(name); try{ if(window.AREBgm && window.AREBgm.scope) window.AREBgm.scope(rideSeasonOnly()); }catch(_e){} try{ if(window.AREBgm && window.AREBgm.hold) window.AREBgm.hold(name === "cheeseq" || name === "cheesepre" || /^cheeseride\d?$/.test(name) || /^spl_\d\d$/.test(key) || key === "mars" || key === "jupiter" || key === "safariride"); }catch(_e){} syncBgm(); },
    bgmStyle: () => bgmStyle,
    bgmStyleLabel: () => BGM_LABEL[bgmStyle],
    // チーズいせき：エリアごとの 30びょうの 曲（cheeseride1〜8）が おわったあと、1びょうの すきま（曲を とめて おく）
    bgmPre(name){ try{ const a = getTrack(name); if(a){ a.preload = "auto"; a.load(); } }catch(_e){} },   // つぎの エリアの 曲を さきに よみこむ
    bgmSync(name, pos){ try{ const a = tracks[name]; if(a && a === activeAudio && !a.paused && isFinite(a.duration) && pos >= 0 && pos < a.duration - .5 && Math.abs(a.currentTime - pos) > 1.5) a.currentTime = pos; }catch(_e){} },   // 4ふんの 曲を、ライドの じかんに あわせる（ずれたら よみなおす）
    bgmGap(name){ try{ const a = tracks[name]; if(a && a === activeAudio){ gapName = name; if(!a.paused) a.pause(); } }catch(_e){} },
    bgmStyles: () => BGM_STYLES.slice(),
    setBgmStyle(v){ if(BGM_STYLES.indexOf(v) < 0) return; bgmStyle = v; savePrefs(); const k = resolveKey(rawKey); if(k !== key){ key = k; syncBgm(); } },
    cycleBgmStyle(){ this.setBgmStyle(BGM_STYLES[(BGM_STYLES.indexOf(bgmStyle) + 1) % BGM_STYLES.length]); return BGM_LABEL[bgmStyle]; },
    currentKey: () => key,
    startBgm(){ syncBgm(); },
    stopBgm(){ fadeToken++; pendingAudio = null; if(activeAudio) activeAudio.pause(); stopSynthBgm(); score.stop(); },
    _score: score
};
