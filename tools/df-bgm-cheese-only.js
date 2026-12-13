"use strict";
// ===== チーズいせきの 専用曲（cheeseq.mp3＝ならぶ間／cheeseride.mp3＝のっている間）が、ほかで ぜったいに ながれない ことを しらべる（2026-12-11）=====
// 使い方:  node tools/df-bgm-cheese-only.js      （ブラウザ なしで うごく。NG が 1つでも あれば 終了コード 1）
//  1. リポジトリの 中で 2曲の 名前を 書いて いい ファイルは 下の きまった ものだけ（ほかの ゲーム・ページ・エントランスから よばれない）
//  2. ドリームフロンティアの BGM（js/audio.js）を その場で うごかし、どの きせつ・どの BGM 設定・どの のりもの・園内でも
//     チーズいせき いがいでは 2曲が えらばれない／チーズいせきでは いつも おなじ 曲（ランダムに ならない）
//  3. ドライブの BGM（shared/are-bgm.js）：ドライブの フォルダに 2曲が 入って いても、ドリームフロンティアでは 一覧から はずれる
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), WORDS = /cheese(q|ride)/i, NAMES = ["cheeseq", "cheeseride"];
let ng = 0, ok = 0;
const check = (cond, msg) => { if(cond){ ok++; } else { ng++; console.log("NG: " + msg); } };

// ---------- 1. 名前を 書いて いい ファイル ----------
const ALLOW = new Set([
    "dream-frontier/bgm/cheeseq.mp3", "dream-frontier/bgm/cheeseride.mp3",   // 曲そのもの
    "dream-frontier/js/audio.js",              // 専用曲の きまり（OWN_BGM：チーズいせき だけ）
    "dream-frontier/js/df-game.js",            // bgmKey：のっている アトラクションの 曲
    "dream-frontier/js/df-x-cheese.js",        // チーズいせき 本体（ならぶ間 → のっている間）
    "dream-frontier/js/df-x-cheese-season.js", // チーズいせきの きせつ（ならぶ ばしょ cheeseq の 霧・明るさ）
    "dream-frontier/js/df-x-seasonfx.js",      // 同上（チーズいせきの ゾーン名）
    "dream-frontier/js/df-data.js",            // 同上（ゾーン cheeseq の 霧・明るさ）
    "dream-frontier/index.html",               // data-bgm-skip（ドライブの BGM から はずす）
    "dream-frontier/README.md", "dream-frontier/THIRD_PARTY_NOTICES.md",
    "precache.json", "precache-manifest.js",   // オフライン用の 一覧（自動で 作られる）
    "tools/df-bgm-own-e2e.js", "tools/df-bgm-cheese-only.js",
    "tools/df-bgm-abort-test.js"               // 曲の さいせいが とめられても ならなく ならない ことを しらべる（チーズいせきの 2曲で ためす）
]);
let files = [];
try{ files = cp.execFileSync("git", ["ls-files", "-z"], {cwd: ROOT, maxBuffer: 1 << 28}).toString("utf8").split("\0").filter(Boolean); }catch(_e){}
const TEXT = /\.(js|mjs|cjs|json|html|htm|css|md|txt|webmanifest|svg|yml|yaml|gs|sh|py|cpp|h|c)$/i;
for(const f of files){
    if(WORDS.test(path.basename(f)) && /\.(mp3|ogg|wav|m4a)$/i.test(f)) check(ALLOW.has(f), "2曲の ファイルが きまった 場所 いがいに ある: " + f);
    if(!TEXT.test(f) || ALLOW.has(f)) continue;
    let s = ""; try{ const st = fs.statSync(path.join(ROOT, f)); if(st.size > 8e6) continue; s = fs.readFileSync(path.join(ROOT, f), "utf8"); }catch(_e){ continue; }
    check(!WORDS.test(s), "チーズいせきの 専用曲の 名前が ほかの ファイルに ある: " + f);
}
check(files.length > 100, "git ls-files で ファイルを 読めた (" + files.length + ")");
const html = fs.readFileSync(path.join(ROOT, "dream-frontier/index.html"), "utf8");
const skipAttr = (html.match(/<html[^>]*data-bgm-skip="([^"]*)"/) || [])[1] || "";
for(const n of NAMES) check(skipAttr.split(",").map((x) => x.trim()).indexOf(n) >= 0, "dream-frontier/index.html の data-bgm-skip に " + n + " が ある");
const audioSrc = fs.readFileSync(path.join(ROOT, "dream-frontier/js/audio.js"), "utf8");
for(const v of ["RAND_POOL", "WALK_POOL"]){ const m = audioSrc.match(new RegExp("const " + v + " = [^;]*;")); check(!!m && !WORDS.test(m[0]), v + "（ランダム・歩く曲の ふくろ）に 2曲が 入って いない"); }
const rp = audioSrc.match(/const randPool = [\s\S]*?\};/); check(!!rp && !WORDS.test(rp[0]), "randPool（のりものの ランダム曲）に 2曲が 入って いない");
check(/OWN_BGM = \{[^}]*cheeseq: "cheese"[^}]*cheeseride: "cheese"/.test(audioSrc), "OWN_BGM で 2曲の 持ち主が チーズいせき (cheese)");

// ---------- 2. ドリームフロンティアの BGM を その場で うごかす ----------
async function runAudio(){
    const store = {}, settings = {dfd: 0}, held = [];
    class FakeAudio{ constructor(){ this.paused = true; this.volume = 0; this.currentTime = 0; } addEventListener(){} removeEventListener(){} play(){ this.paused = false; return Promise.resolve(); } pause(){ this.paused = true; } load(){} }
    Object.assign(globalThis, {
        window: globalThis, Audio: FakeAudio,
        localStorage: {getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; }},
        document: {hidden: false, addEventListener(){}, removeEventListener(){}, visibilityState: "visible"},
        AREsettings: {get: () => settings},
        AREBgm: {hold: (v) => held.push(!!v), owns: () => false}
    });
    if(!globalThis.addEventListener) globalThis.addEventListener = () => {};
    if(!globalThis.removeEventListener) globalThis.removeEventListener = () => {};
    const {Snd} = await import(require("url").pathToFileURL(path.join(ROOT, "dream-frontier/js/audio.js")).href);
    const game = {mode: "walk", ride: null};
    globalThis.__df = {game};
    const RIDES = ["wheel", "drop", "randcoaster", "mine", "loop", "aurora", "worldjet", "sky", "parade", "ghost", "splash", "safari", "ship", "cosmo", "sweets", "akane", "x"];
    const styles = Snd.bgmStyles();
    check(styles.length >= 7, "BGM の 設定が 読めた (" + styles.join(",") + ")");
    let tried = 0;
    for(let dfd = 0; dfd <= 4; dfd++){
        settings.dfd = dfd;
        for(const st of styles){
            Snd.setBgmStyle(st);
            // 園内（エントランス・歩く とき）
            game.mode = "walk"; game.ride = null;
            for(const raw of ["walk:center", "walk:grove", "walk:sky", "walk:lagoon", "walk:", "cheeseq", "cheeseride", "rand:cheese:a1"]){
                for(let i = 0; i < 4; i++){ Snd.setBgm(raw); tried++; check(NAMES.indexOf(Snd.currentKey()) < 0, "園内で " + Snd.currentKey() + " が えらばれた（" + raw + " / " + st + " / ひづけ" + dfd + "）"); }
            }
            // ほかの のりもの（ならぶ間・のっている間・ランダム）
            for(const id of RIDES){
                game.mode = "ride"; game.ride = {a: {id}};
                for(const raw of ["rand:" + id + ":" + dfd + st, "rand:" + id + ":z9", "cheeseq", "cheeseride", "walk:center"]){
                    Snd.setBgm(raw); tried++;
                    check(NAMES.indexOf(Snd.currentKey()) < 0, id + " で " + Snd.currentKey() + " が えらばれた（" + raw + " / " + st + " / ひづけ" + dfd + "）");
                }
            }
            // チーズいせき：いつも おなじ 曲（ならぶ間＝cheeseq／のっている間＝cheeseride）
            game.mode = "ride"; game.ride = {a: {id: "cheese"}};
            for(let i = 0; i < 3; i++){
                held.length = 0; Snd.setBgm("cheeseq"); check(Snd.currentKey() === "cheeseq", "チーズいせきの ならぶ間が cheeseq でない: " + Snd.currentKey() + "（" + st + " / ひづけ" + dfd + "）");
                check(held[held.length - 1] === true, "チーズいせきの ならぶ間に ドライブの BGM を とめて いない");
                Snd.setBgm("cheeseride"); check(Snd.currentKey() === "cheeseride", "チーズいせきの のっている間が cheeseride でない: " + Snd.currentKey() + "（" + st + " / ひづけ" + dfd + "）");
                check(held[held.length - 1] === true, "チーズいせきの のっている間に ドライブの BGM を とめて いない");
            }
            // おりたら もとに もどる
            game.mode = "walk"; game.ride = null; held.length = 0; Snd.setBgm("walk:center");
            check(NAMES.indexOf(Snd.currentKey()) < 0 && held[held.length - 1] === false, "チーズいせきを おりた あとも 専用曲が のこった: " + Snd.currentKey());
        }
    }
    check(tried > 1000, "ためした 回数 " + tried);
}

// ---------- 3. ドライブの BGM（全ゲーム共通）----------
function runDrive(){
    const src = fs.readFileSync(path.join(ROOT, "shared/are-bgm.js"), "utf8");
    const mk = (skip, pathname) => {
        const w = {};
        const store = {};
        Object.assign(w, {
            window: w, top: null, location: {pathname, href: "https://example.invalid" + pathname},
            localStorage: {getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; }},
            sessionStorage: {getItem: () => null, setItem(){}, removeItem(){}},
            navigator: {onLine: false}, addEventListener(){}, removeEventListener(){}, setInterval(){ return 0; }, setTimeout(){ return 0; }, clearTimeout(){}, clearInterval(){},
            Audio: class{ addEventListener(){} setAttribute(){} }, URL, Promise, JSON, Math, Date, String, Object, Array,
            document: {readyState: "loading", hidden: false, currentScript: {src: "https://example.invalid/shared/are-bgm.js", dataset: {}},
                documentElement: {getAttribute: (n) => (n === "data-bgm-skip" ? skip : null)}, addEventListener(){}, removeEventListener(){}, createElement(){ return {style: {}, setAttribute(){}, addEventListener(){}, appendChild(){}}; }, head: {appendChild(){}}, body: {appendChild(){}}, getElementById(){ return null; }}
        });
        w.top = w;
        vm.runInNewContext(src, w, {filename: "are-bgm.js"});
        return w.AREBgm;
    };
    const T = (title) => ({id: title, title, v: 1, size: 1});
    const man = {games: {
        "dream-frontier": [T("cheeseq.mp3"), T("fm_classic.mp3"), T("cheeseride.mp3"), T("cheeseque_town.mp3"), T("CheeseRide (1).mp3"), T("02_cheeseq.mp3")],
        "dream-frontier_winter": [T("cheeseq"), T("fm_xmas.mp3")],
        _all: [T("cheeseq.mp3"), T("town.mp3")]
    }};
    const df = mk(skipAttr, "/dream-frontier/index.html");
    check(!!(df && df._want), "ドライブの BGM（AREBgm）が 読みこめた");
    if(!df || !df._want) return;
    const got = df._want(man);
    check(got.length === 2 && got.indexOf("cheeseque_town.mp3") >= 0 && got.every((t) => !/cheese(q|ride)([^a-z]|$)/.test(t.toLowerCase())), "ドリームフロンティアの ドライブの 曲から 2曲が はずれる: " + JSON.stringify(got));
    check(df._want({games: {_all: man.games._all}}).every((t) => !WORDS.test(t)), "共通の 曲（game_bgm 直下）からも 2曲が はずれる");
    const other = mk("", "/game7/index.html");
    check(!!(other && other._want) && other._want({games: {game7: [T("a.mp3"), T("b.mp3")]}}).length === 2, "ほかの ゲームの ドライブの 曲は いままで どおり");
}

(async () => {
    try{ await runAudio(); }catch(e){ check(false, "audio.js を うごかせなかった: " + (e && e.stack || e)); }
    try{ runDrive(); }catch(e){ check(false, "are-bgm.js を うごかせなかった: " + (e && e.stack || e)); }
    console.log((ng ? "✖" : "✔") + " チーズいせきの 専用曲: OK " + ok + " / NG " + ng);
    process.exit(ng ? 1 : 0);
})();
